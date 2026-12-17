import type { SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';
import { isPublishableSupabaseKey, logSupabaseError } from './config/supabase.js';
import {
  createSupabaseAnalysisRepository,
  type SavedAnalysisRow,
} from './repositories/analysisRepository.js';
import { createSupabaseLeadRepository, type LeadRow } from './repositories/leadRepository.js';

const VALID_WORKLOAD = {
  providerId: 'openai' as const,
  modelId: 'gpt-6.2-sol',
  taskType: 'customer_support' as const,
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
};

function createMockSupabaseForAnalyses(handlers: {
  insertResult?: { data: SavedAnalysisRow | null; error: { message: string } | null };
  listResult?: { data: SavedAnalysisRow[] | null; error: { message: string } | null };
  singleResult?: { data: SavedAnalysisRow | null; error: { message: string } | null };
}) {
  const eqCalls: Array<[string, unknown]> = [];

  const selectChain = {
    order: vi.fn().mockReturnValue({
      limit: vi.fn().mockResolvedValue(handlers.listResult ?? { data: [], error: null }),
    }),
    eq: vi.fn((col: string, val: unknown) => {
      eqCalls.push([col, val]);
      return {
        eq: vi.fn((col2: string, val2: unknown) => {
          eqCalls.push([col2, val2]);
          return {
            maybeSingle: vi
              .fn()
              .mockResolvedValue(handlers.singleResult ?? { data: null, error: null }),
          };
        }),
        maybeSingle: vi
          .fn()
          .mockResolvedValue(handlers.singleResult ?? { data: null, error: null }),
      };
    }),
  };

  const from = vi.fn().mockReturnValue({
    insert: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue(handlers.insertResult ?? { data: null, error: null }),
      }),
    }),
    select: vi.fn().mockReturnValue(selectChain),
  });

  return {
    client: { from } as unknown as SupabaseClient,
    eqCalls,
    from,
  };
}

function createMockSupabaseForLeads(insertResult: {
  data: LeadRow | null;
  error: { message: string } | null;
}) {
  const from = vi.fn().mockReturnValue({
    insert: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue(insertResult),
      }),
    }),
  });

  return {
    client: { from } as unknown as SupabaseClient,
    from,
  };
}

describe('Environment validation (parseEnv)', () => {
  it('throws a clear startup error when required Supabase env vars are missing', () => {
    expect(() => parseEnv({})).toThrow(/SUPABASE_URL is required/i);
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'https://example.supabase.co',
      })
    ).toThrow(/SUPABASE_SECRET_KEY is required/i);
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'not-a-url',
        SUPABASE_SECRET_KEY: 'sb_secret_test',
      })
    ).toThrow(/SUPABASE_URL must be a valid URL/i);
  });

  it('parses valid environment configuration cleanly', () => {
    const env = parseEnv({
      NODE_ENV: 'test',
      PORT: '4000',
      CLIENT_ORIGIN: 'http://localhost:5173',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SECRET_KEY: 'sb_secret_test_value',
    });

    expect(env.SUPABASE_URL).toBe('https://example.supabase.co');
    expect(env.SUPABASE_SECRET_KEY).toBe('sb_secret_test_value');
    expect(env.GROQ_API_KEY).toBeUndefined();
  });

  it('detects publishable Supabase keys and gates diagnostic logging by NODE_ENV', () => {
    expect(isPublishableSupabaseKey('sb_publishable_abc123')).toBe(true);
    expect(isPublishableSupabaseKey('sb_secret_abc123')).toBe(false);

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const originalEnv = process.env.NODE_ENV;

    process.env.NODE_ENV = 'development';
    logSupabaseError('saved_analyses.insert', {
      code: '22P02',
      message: 'invalid input syntax for type uuid',
      details: null,
      hint: null,
    });
    expect(errSpy).toHaveBeenCalledWith('[Supabase:saved_analyses.insert]', {
      code: '22P02',
      message: 'invalid input syntax for type uuid',
      details: null,
      hint: null,
    });

    errSpy.mockClear();
    process.env.NODE_ENV = 'production';
    logSupabaseError('saved_analyses.insert', {
      code: '42501',
      message: 'new row violates row-level security policy',
    });
    expect(errSpy).not.toHaveBeenCalled();

    process.env.NODE_ENV = originalEnv;
    errSpy.mockRestore();
  });
});

describe('Supabase repositories (mocked client)', () => {
  const baseRow: SavedAnalysisRow = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    created_at: '2026-12-15T14:00:00.000Z',
    updated_at: '2026-12-15T14:00:00.000Z',
    title: 'Support Bot Analysis',
    workload: VALID_WORKLOAD,
    results: {
      status: 'ok',
      reason: null,
      workload: VALID_WORKLOAD,
      currentModel: null,
      currentCost: null,
      contextCompatibility: null,
      candidates: [],
      noAlternativesReason: null,
      exclusionSummary: {
        missingPricing: 0,
        unavailableOrRetired: 0,
        contextIncompatible: 0,
        tierIneligible: 0,
        notCheaper: 0,
      },
    },
    share_token: '990e8400-e29b-41d4-a716-446655440000',
    is_public: true,
  };

  it('inserts, lists, and queries public shared analyses with is_public = true', async () => {
    const mock = createMockSupabaseForAnalyses({
      insertResult: { data: baseRow, error: null },
      listResult: { data: [baseRow], error: null },
      singleResult: { data: baseRow, error: null },
    });

    const repo = createSupabaseAnalysisRepository(mock.client);

    const created = await repo.create({
      title: baseRow.title,
      workload: VALID_WORKLOAD,
      results: baseRow.results,
      shareToken: baseRow.share_token,
      isPublic: true,
    });
    expect(created.id).toBe(baseRow.id);
    expect(created.shareToken).toBe('990e8400-e29b-41d4-a716-446655440000');

    const recent = await repo.listRecent(10);
    expect(recent).toHaveLength(1);

    const shared = await repo.findPublicByShareToken('990e8400-e29b-41d4-a716-446655440000');
    expect(shared?.id).toBe(baseRow.id);
    expect(mock.eqCalls).toContainEqual(['share_token', '990e8400-e29b-41d4-a716-446655440000']);
    expect(mock.eqCalls).toContainEqual(['is_public', true]);
  });

  it('masks shareToken when is_public is false and blocks public lookup', async () => {
    const privateRow: SavedAnalysisRow = {
      ...baseRow,
      is_public: false,
    };

    const mock = createMockSupabaseForAnalyses({
      singleResult: { data: privateRow, error: null },
    });
    const repo = createSupabaseAnalysisRepository(mock.client);

    const byId = await repo.findById(privateRow.id);
    expect(byId?.shareToken).toBeNull();

    const shared = await repo.findPublicByShareToken(privateRow.share_token);
    expect(shared).toBeNull();
  });

  it('wraps Supabase query errors safely without leaking raw DB details', async () => {
    const mock = createMockSupabaseForAnalyses({
      insertResult: {
        data: null,
        error: { message: 'postgres://secret-internal-host:5432 failed' },
      },
    });
    const repo = createSupabaseAnalysisRepository(mock.client);

    await expect(
      repo.create({
        title: 'Test',
        workload: VALID_WORKLOAD,
        results: baseRow.results,
        shareToken: 'token_12345678',
        isPublic: false,
      })
    ).rejects.toThrow('Unable to save analysis.');
  });

  it('inserts leads and wraps lead DB errors safely', async () => {
    const leadRow: LeadRow = {
      id: '660e8400-e29b-41d4-a716-446655440000',
      created_at: '2026-12-15T14:05:00.000Z',
      name: 'Priya Nair',
      email: 'priya@example.com',
      company: 'Acme AI',
      role: 'CTO',
      monthly_ai_spend: '$5,000',
      message: 'Looking to optimize support inference costs.',
    };

    const okMock = createMockSupabaseForLeads({ data: leadRow, error: null });
    const okRepo = createSupabaseLeadRepository(okMock.client);
    const created = await okRepo.create({
      name: 'Priya Nair',
      email: 'priya@example.com',
      company: 'Acme AI',
      role: 'CTO',
      monthlyAiSpend: '$5,000',
      message: 'Looking to optimize support inference costs.',
    });
    expect(created.id).toBe(leadRow.id);
    expect(created.monthlyAiSpend).toBe('$5,000');

    const errMock = createMockSupabaseForLeads({
      data: null,
      error: { message: 'relation leads permission denied for key sb_secret_leaked' },
    });
    const errRepo = createSupabaseLeadRepository(errMock.client);
    await expect(
      errRepo.create({ name: 'Priya Nair', email: 'priya@example.com' })
    ).rejects.toThrow('Unable to submit lead.');
  });
});

describe('Analyses and Leads HTTP endpoints', () => {
  it('saves, lists, retrieves by ID, and retrieves public shared analyses', async () => {
    const stored: SavedAnalysisRow[] = [];

    const app = createApp({
      clientOrigin: 'http://localhost:5173',
      analysisRepository: {
        create: async (input) => {
          const id = '550e8400-e29b-41d4-a716-446655440001';
          const row: SavedAnalysisRow = {
            id,
            created_at: '2026-12-15T14:10:00.000Z',
            updated_at: '2026-12-15T14:10:00.000Z',
            title: input.title,
            workload: input.workload,
            results: input.results,
            share_token: input.shareToken,
            is_public: input.isPublic,
          };
          stored.push(row);
          return {
            id: row.id,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            title: row.title,
            workload: row.workload,
            results: row.results,
            shareToken: row.is_public ? row.share_token : null,
            isPublic: row.is_public,
          };
        },
        listRecent: async (limit) =>
          stored.slice(0, limit).map((row) => ({
            id: row.id,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            title: row.title,
            workload: row.workload,
            results: row.results,
            shareToken: row.is_public ? row.share_token : null,
            isPublic: row.is_public,
          })),
        findById: async (id) => {
          const row = stored.find((item) => item.id === id);
          if (!row) return null;
          return {
            id: row.id,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            title: row.title,
            workload: row.workload,
            results: row.results,
            shareToken: row.is_public ? row.share_token : null,
            isPublic: row.is_public,
          };
        },
        findPublicByShareToken: async (token) => {
          const row = stored.find((item) => item.share_token === token && item.is_public);
          if (!row) return null;
          return {
            id: row.id,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            title: row.title,
            workload: row.workload,
            results: row.results,
            shareToken: row.share_token,
            isPublic: row.is_public,
          };
        },
      },
    });

    const savePublic = await request(app).post('/api/analyses').send({
      title: 'Support Optimization',
      workload: VALID_WORKLOAD,
      isPublic: true,
    });
    expect(savePublic.status).toBe(201);
    expect(savePublic.body.analysis.title).toBe('Support Optimization');
    expect(savePublic.body.analysis.results.currentCost.monthlyTotalCostUsd).toBe(700);
    expect(savePublic.body.analysis.shareToken).toBeTruthy();

    const shareToken = savePublic.body.analysis.shareToken as string;
    expect(shareToken).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    const analysisId = savePublic.body.analysis.id as string;

    const listRes = await request(app).get('/api/analyses?limit=10');
    expect(listRes.status).toBe(200);
    expect(listRes.body.analyses).toHaveLength(1);

    const byIdRes = await request(app).get(`/api/analyses/${analysisId}`);
    expect(byIdRes.status).toBe(200);
    expect(byIdRes.body.analysis.id).toBe(analysisId);

    const sharedRes = await request(app).get(`/api/analyses/shared/${shareToken}`);
    expect(sharedRes.status).toBe(200);
    expect(sharedRes.body.analysis.shareToken).toBe(shareToken);

    // Private analysis must NOT be accessible via shared endpoint
    const savePrivate = await request(app).post('/api/analyses').send({
      workload: VALID_WORKLOAD,
      isPublic: false,
    });
    expect(savePrivate.status).toBe(201);
    expect(savePrivate.body.analysis.shareToken).toBeNull();
    const privateToken = stored[1].share_token;

    const privateSharedRes = await request(app).get(`/api/analyses/shared/${privateToken}`);
    expect(privateSharedRes.status).toBe(404);
  });

  it('rejects invalid analysis inputs, invalid IDs/tokens, and invalid leads', async () => {
    const app = createApp({
      clientOrigin: 'http://localhost:5173',
      analysisRepository: {
        create: vi.fn(),
        listRecent: vi.fn(),
        findById: vi.fn().mockResolvedValue(null),
        findPublicByShareToken: vi.fn().mockResolvedValue(null),
      },
      leadRepository: {
        create: vi.fn(),
      },
    });

    const badAnalysis = await request(app)
      .post('/api/analyses')
      .send({
        workload: { ...VALID_WORKLOAD, monthlyRequests: -5 },
      });
    expect(badAnalysis.status).toBe(400);
    expect(badAnalysis.body.error).toBe('VALIDATION_ERROR');

    const badModel = await request(app)
      .post('/api/analyses')
      .send({
        workload: { ...VALID_WORKLOAD, modelId: 'retired-nonexistent' },
      });
    expect(badModel.status).toBe(400);
    expect(badModel.body.error).toBe('INVALID_MODEL');

    const badLimit = await request(app).get('/api/analyses?limit=100');
    expect(badLimit.status).toBe(400);

    const badId = await request(app).get('/api/analyses/not-a-uuid');
    expect(badId.status).toBe(400);

    const badToken = await request(app).get('/api/analyses/shared/short');
    expect(badToken.status).toBe(400);

    const nonUuidToken = await request(app).get('/api/analyses/shared/not_a_uuid_token_123');
    expect(nonUuidToken.status).toBe(400);
    expect(nonUuidToken.body.error).toBe('VALIDATION_ERROR');

    const badLead = await request(app).post('/api/leads').send({
      name: 'A',
      email: 'invalid-email',
    });
    expect(badLead.status).toBe(400);
    expect(badLead.body.error).toBe('VALIDATION_ERROR');
  });

  it('submits valid leads and returns safe 500 errors on database failure', async () => {
    const leadMock = createMockSupabaseForLeads({
      data: {
        id: '770e8400-e29b-41d4-a716-446655440000',
        created_at: '2026-12-15T14:15:00.000Z',
        name: 'Aarav Mehta',
        email: 'aarav@startup.io',
        company: 'Startup IO',
        role: 'VP Engineering',
        monthly_ai_spend: '$12,000',
        message: 'Interested in team audit',
      },
      error: null,
    });

    const failingAnalysisMock = createMockSupabaseForAnalyses({
      insertResult: {
        data: null,
        error: { message: 'internal supabase connection string sb_secret_xyz' },
      },
    });

    const app = createApp({
      clientOrigin: 'http://localhost:5173',
      leadRepository: createSupabaseLeadRepository(leadMock.client),
      analysisRepository: createSupabaseAnalysisRepository(failingAnalysisMock.client),
    });

    const leadRes = await request(app).post('/api/leads').send({
      name: 'Aarav Mehta',
      email: 'aarav@startup.io',
      company: 'Startup IO',
      role: 'VP Engineering',
      monthlyAiSpend: '$12,000',
      message: 'Interested in team audit',
    });
    expect(leadRes.status).toBe(201);
    expect(leadRes.body.lead.email).toBe('aarav@startup.io');

    const failSaveRes = await request(app).post('/api/analyses').send({
      workload: VALID_WORKLOAD,
    });
    expect(failSaveRes.status).toBe(500);
    expect(failSaveRes.body.error).toBe('DATABASE_ERROR');
    expect(JSON.stringify(failSaveRes.body)).not.toContain('sb_secret');
    expect(JSON.stringify(failSaveRes.body)).not.toContain('internal supabase');
  });

  it('returns 503 DATABASE_UNAVAILABLE when database repositories are not configured', async () => {
    const appWithoutDb = createApp({ clientOrigin: 'http://localhost:5173' });

    const analysesRes = await request(appWithoutDb).get('/api/analyses');
    expect(analysesRes.status).toBe(503);
    expect(analysesRes.body.error).toBe('DATABASE_UNAVAILABLE');

    const leadsRes = await request(appWithoutDb).post('/api/leads').send({
      name: 'Test User',
      email: 'test@example.com',
    });
    expect(leadsRes.status).toBe(503);
    expect(leadsRes.body.error).toBe('DATABASE_UNAVAILABLE');
  });
});
