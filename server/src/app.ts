import { MODEL_CATALOG, PROVIDER_CATALOG, TASK_TYPE_OPTIONS } from '@spendlens/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { createSupabaseAdminClient } from './config/supabase.js';
import {
  createSupabaseAnalysisRepository,
  type AnalysisRepository,
} from './repositories/analysisRepository.js';
import {
  createSupabaseLeadRepository,
  type LeadRepository,
} from './repositories/leadRepository.js';
import { createAnalysisRouter } from './routes/analysisRoutes.js';
import { createLeadRouter } from './routes/leadRoutes.js';
import { createWorkloadRouter } from './routes/workloadRoutes.js';
import {
  createWorkloadExtractor,
  type GroqCompletionClient,
  type WorkloadExtractor,
} from './services/workloadExtractor.js';

export interface AppConfig {
  clientOrigin: string | string[];
  groqApiKey?: string;
  groqClient?: GroqCompletionClient;
  workloadExtractor?: WorkloadExtractor;
  supabaseUrl?: string;
  supabaseSecretKey?: string;
  supabaseClient?: SupabaseClient;
  analysisRepository?: AnalysisRepository;
  leadRepository?: LeadRepository;
}

function normalizeOrigins(clientOrigin: string | string[]): string | string[] {
  const clean = (value: string) => value.trim().replace(/\/+$/, '');
  return Array.isArray(clientOrigin) ? clientOrigin.map(clean) : clean(clientOrigin);
}

export function createApp(config: AppConfig): Express {
  const app = express();

  app.use(
    cors({
      origin: normalizeOrigins(config.clientOrigin),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '16kb' }));

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
      res.status(400).json({
        error: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      });
      return;
    }

    if (
      typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      res.status(413).json({
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the 16 KB limit.',
      });
      return;
    }

    next(err);
  });

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'spendlens-api',
    });
  });

  const workloadExtractor =
    config.workloadExtractor ??
    createWorkloadExtractor({
      groqApiKey: config.groqApiKey,
      client: config.groqClient,
    });

  const supabaseClient =
    config.supabaseClient ??
    (config.supabaseUrl && config.supabaseSecretKey
      ? createSupabaseAdminClient({
          url: config.supabaseUrl,
          secretKey: config.supabaseSecretKey,
        })
      : null);

  const analysisRepository =
    config.analysisRepository ??
    (supabaseClient ? createSupabaseAnalysisRepository(supabaseClient) : null);

  const leadRepository =
    config.leadRepository ?? (supabaseClient ? createSupabaseLeadRepository(supabaseClient) : null);

  app.get('/api/catalog', (_req: Request, res: Response) => {
    res.status(200).json({
      providers: PROVIDER_CATALOG,
      models: MODEL_CATALOG,
      taskTypes: TASK_TYPE_OPTIONS,
    });
  });

  app.use('/api/workloads', createWorkloadRouter(workloadExtractor));
  app.use('/api/analyses', createAnalysisRouter(analysisRepository));
  app.use('/api/leads', createLeadRouter(leadRepository));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
