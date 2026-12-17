import { analyzeWorkload } from '@spendlens/shared';
import { randomUUID } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { DatabaseOperationError } from '../config/supabase.js';
import type { AnalysisRepository } from '../repositories/analysisRepository.js';
import {
  analysisIdParamSchema,
  listAnalysesQuerySchema,
  saveAnalysisRequestSchema,
  shareTokenParamSchema,
} from '../schemas/persistence.js';

function handleRepositoryError(res: Response, error: unknown): void {
  if (error instanceof DatabaseOperationError) {
    res.status(500).json({
      error: 'DATABASE_ERROR',
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred while processing the request.',
  });
}

export function createAnalysisRouter(repository: AnalysisRepository | null): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    if (!repository) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database persistence is not configured on the server.',
      });
      return;
    }

    const parsed = saveAnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: firstIssue?.message ?? 'Invalid analysis payload.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const results = analyzeWorkload(parsed.data.workload);
    if (results.status === 'invalid_model' || !results.currentModel) {
      res.status(400).json({
        error: 'INVALID_MODEL',
        message: results.reason ?? 'Selected model is invalid or unavailable.',
      });
      return;
    }

    const defaultTitle = `${results.currentModel.providerName} ${results.currentModel.name} Analysis`;
    const shareToken = randomUUID();

    try {
      const analysis = await repository.create({
        title: parsed.data.title ?? defaultTitle,
        workload: parsed.data.workload,
        results,
        shareToken,
        isPublic: parsed.data.isPublic,
      });

      res.status(201).json({ analysis });
    } catch (error) {
      handleRepositoryError(res, error);
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    if (!repository) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database persistence is not configured on the server.',
      });
      return;
    }

    const parsedQuery = listAnalysesQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Query parameter "limit" must be an integer between 1 and 50.',
      });
      return;
    }

    try {
      const analyses = await repository.listRecent(parsedQuery.data.limit);
      res.status(200).json({ analyses });
    } catch (error) {
      handleRepositoryError(res, error);
    }
  });

  // Must remain registered before '/:id' so 'shared' is not matched as an analysis ID.
  router.get('/shared/:shareToken', async (req: Request, res: Response) => {
    if (!repository) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database persistence is not configured on the server.',
      });
      return;
    }

    const parsedToken = shareTokenParamSchema.safeParse(req.params.shareToken);
    if (!parsedToken.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: parsedToken.error.issues[0]?.message ?? 'Invalid share token.',
      });
      return;
    }

    try {
      const analysis = await repository.findPublicByShareToken(parsedToken.data);
      if (!analysis || !analysis.isPublic) {
        res.status(404).json({
          error: 'NOT_FOUND',
          message: 'Shared analysis not found or is not public.',
        });
        return;
      }

      res.status(200).json({ analysis });
    } catch (error) {
      handleRepositoryError(res, error);
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    if (!repository) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database persistence is not configured on the server.',
      });
      return;
    }

    const parsedId = analysisIdParamSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: parsedId.error.issues[0]?.message ?? 'Invalid analysis ID.',
      });
      return;
    }

    try {
      const analysis = await repository.findById(parsedId.data);
      if (!analysis) {
        res.status(404).json({
          error: 'NOT_FOUND',
          message: 'Analysis not found.',
        });
        return;
      }

      res.status(200).json({ analysis });
    } catch (error) {
      handleRepositoryError(res, error);
    }
  });

  return router;
}
