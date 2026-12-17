import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';
import { UpstreamAiError } from './services/workloadExtractor.js';

describe('SpendLens API server', () => {
  const baseApp = createApp({ clientOrigin: 'http://localhost:5173' });

  it('responds with ok on GET /health', async () => {
    const response = await request(baseApp).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'spendlens-api',
    });
  });

  it('normalizes trailing slashes and supports multiple CORS origins for deployment', async () => {
    const env = parseEnv({
      NODE_ENV: 'production',
      PORT: '10000',
      CLIENT_ORIGIN: 'https://spendlens.vercel.app/, http://localhost:5173/',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SECRET_KEY: 'sb_secret_test',
    });

    expect(env.CLIENT_ORIGIN).toEqual(['https://spendlens.vercel.app', 'http://localhost:5173']);

    const deployedApp = createApp({ clientOrigin: env.CLIENT_ORIGIN });
    const allowedRes = await request(deployedApp)
      .get('/health')
      .set('Origin', 'https://spendlens.vercel.app');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://spendlens.vercel.app');

    const blockedRes = await request(deployedApp)
      .get('/health')
      .set('Origin', 'https://evil.example.com');
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('responds with 404 on unknown routes', async () => {
    const response = await request(baseApp).get('/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not found' });
  });

  describe('POST /api/workloads/extract', () => {
    it('validates missing or too-short workload description', async () => {
      const emptyResponse = await request(baseApp).post('/api/workloads/extract').send({});
      expect(emptyResponse.status).toBe(400);
      expect(emptyResponse.body.error).toBe('VALIDATION_ERROR');

      const shortResponse = await request(baseApp)
        .post('/api/workloads/extract')
        .send({ description: 'short' });
      expect(shortResponse.status).toBe(400);
      expect(shortResponse.body.error).toBe('VALIDATION_ERROR');

      const unknownFieldResponse = await request(baseApp)
        .post('/api/workloads/extract')
        .send({ description: 'Customer support bot with 10000 requests', extra: 'nope' });
      expect(unknownFieldResponse.status).toBe(400);
      expect(unknownFieldResponse.body.error).toBe('VALIDATION_ERROR');
    });

    it('rejects oversized descriptions beyond 2000 characters', async () => {
      const response = await request(baseApp)
        .post('/api/workloads/extract')
        .send({ description: 'a'.repeat(2001) });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });

    it('returns 503 with clear configuration message when GROQ_API_KEY is missing', async () => {
      const response = await request(baseApp).post('/api/workloads/extract').send({
        description:
          'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.',
      });

      expect(response.status).toBe(503);
      expect(response.body.error).toBe('AI_EXTRACTION_UNAVAILABLE');
      expect(response.body.message).toContain('GROQ_API_KEY');
    });

    it('returns 502 when AI returns non-JSON content', async () => {
      const appWithBrokenJson = createApp({
        clientOrigin: 'http://localhost:5173',
        groqClient: {
          extractJson: async () => 'Sure! Here is your data: not valid json',
        },
      });

      const response = await request(appWithBrokenJson).post('/api/workloads/extract').send({
        description:
          'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.',
      });

      expect(response.status).toBe(502);
      expect(response.body.error).toBe('INVALID_AI_RESPONSE');
    });

    it('returns 502 when AI JSON fails Zod schema validation', async () => {
      const appWithInvalidSchema = createApp({
        clientOrigin: 'http://localhost:5173',
        groqClient: {
          extractJson: async () =>
            JSON.stringify({
              providerId: 'unknown-provider',
              modelId: 'gpt-4o',
              taskType: 'customer_support',
              monthlyRequests: -10,
              avgInputTokens: 1500.5,
              avgOutputTokens: 500,
              ambiguousFields: [],
              notes: [],
            }),
        },
      });

      const response = await request(appWithInvalidSchema).post('/api/workloads/extract').send({
        description:
          'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.',
      });

      expect(response.status).toBe(502);
      expect(response.body.error).toBe('INVALID_AI_RESPONSE');
    });

    it('returns 502 without leaking secrets when Groq upstream fails', async () => {
      const appWithUpstreamError = createApp({
        clientOrigin: 'http://localhost:5173',
        groqClient: {
          extractJson: async () => {
            throw new UpstreamAiError();
          },
        },
      });

      const response = await request(appWithUpstreamError).post('/api/workloads/extract').send({
        description:
          'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.',
      });

      expect(response.status).toBe(502);
      expect(response.body.error).toBe('AI_UPSTREAM_ERROR');
      expect(JSON.stringify(response.body)).not.toContain('gsk_');
    });

    it('returns validated extraction result and reports missing fields without inventing them', async () => {
      const appWithValidAi = createApp({
        clientOrigin: 'http://localhost:5173',
        groqClient: {
          extractJson: async () =>
            JSON.stringify({
              providerId: null,
              modelId: null,
              taskType: 'customer_support',
              monthlyRequests: 100000,
              avgInputTokens: 1500,
              avgOutputTokens: 500,
              summary: 'Customer support chatbot',
              ambiguousFields: ['providerId'],
              notes: ['No specific LLM provider was named.'],
            }),
        },
      });

      const response = await request(appWithValidAi).post('/api/workloads/extract').send({
        description:
          'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        extracted: {
          providerId: null,
          modelId: null,
          taskType: 'customer_support',
          monthlyRequests: 100000,
          avgInputTokens: 1500,
          avgOutputTokens: 500,
          summary: 'Customer support chatbot',
        },
        missingFields: ['providerId', 'modelId'],
        ambiguousFields: ['providerId'],
        notes: ['No specific LLM provider was named.'],
      });
    });
  });

  describe('GET /api/catalog and POST /api/workloads/analyze', () => {
    it('serves the verified provider, model, and task catalog on GET /api/catalog', async () => {
      const response = await request(baseApp).get('/api/catalog');

      expect(response.status).toBe(200);
      expect(response.body.providers).toHaveLength(6);
      expect(response.body.models.length).toBeGreaterThan(10);
      expect(response.body.taskTypes).toHaveLength(7);
    });

    it('validates and calculates workload costs on POST /api/workloads/analyze', async () => {
      const response = await request(baseApp).post('/api/workloads/analyze').send({
        providerId: 'openai',
        modelId: 'gpt-6.2-sol',
        taskType: 'customer_support',
        monthlyRequests: 100000,
        avgInputTokens: 1000,
        avgOutputTokens: 500,
      });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body.currentCost.monthlyTotalCostUsd).toBe(700);
      expect(response.body.currentCost.annualProjectedCostUsd).toBe(8400);
      expect(response.body.candidates.length).toBeGreaterThan(0);
    });

    it('rejects invalid numeric inputs or unknown models on POST /api/workloads/analyze', async () => {
      const invalidNumeric = await request(baseApp).post('/api/workloads/analyze').send({
        providerId: 'openai',
        modelId: 'gpt-6.2-sol',
        taskType: 'customer_support',
        monthlyRequests: 0,
        avgInputTokens: -1,
        avgOutputTokens: 500,
      });
      expect(invalidNumeric.status).toBe(400);
      expect(invalidNumeric.body.error).toBe('VALIDATION_ERROR');

      const unknownModel = await request(baseApp).post('/api/workloads/analyze').send({
        providerId: 'openai',
        modelId: 'retired-unknown-model',
        taskType: 'customer_support',
        monthlyRequests: 1000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
      });
      expect(unknownModel.status).toBe(400);
      expect(unknownModel.body.error).toBe('INVALID_MODEL');
    });
  });
});
