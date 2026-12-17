import { Router, type Request, type Response } from 'express';
import { DatabaseOperationError } from '../config/supabase.js';
import type { LeadRepository } from '../repositories/leadRepository.js';
import { createLeadRequestSchema } from '../schemas/persistence.js';

export function createLeadRouter(repository: LeadRepository | null): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    if (!repository) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Lead submission service is not configured on the server.',
      });
      return;
    }

    const parsed = createLeadRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: firstIssue?.message ?? 'Invalid lead submission payload.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    try {
      const lead = await repository.create(parsed.data);
      res.status(201).json({ lead });
    } catch (error) {
      if (error instanceof DatabaseOperationError) {
        res.status(500).json({
          error: 'DATABASE_ERROR',
          message: error.message,
        });
        return;
      }

      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred while submitting lead details.',
      });
    }
  });

  return router;
}
