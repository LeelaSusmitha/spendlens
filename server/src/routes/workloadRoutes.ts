import { analyzeWorkload } from '@spendlens/shared';
import { Router, type Request, type Response } from 'express';
import {
  analyzeWorkloadRequestSchema,
  extractWorkloadRequestSchema,
} from '../schemas/workloadExtraction.js';
import {
  InvalidAiResponseError,
  MissingGroqConfigError,
  UpstreamAiError,
  type WorkloadExtractor,
} from '../services/workloadExtractor.js';

export function createWorkloadRouter(extractWorkload: WorkloadExtractor): Router {
  const router = Router();

  router.post('/extract', async (req: Request, res: Response) => {
    const parsed = extractWorkloadRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: firstIssue?.message ?? 'Invalid workload extraction request.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    try {
      const result = await extractWorkload(parsed.data.description);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof MissingGroqConfigError) {
        res.status(503).json({
          error: 'AI_EXTRACTION_UNAVAILABLE',
          message:
            'GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY to server/.env to enable AI workload extraction, or complete the form manually.',
        });
        return;
      }

      if (error instanceof InvalidAiResponseError) {
        res.status(502).json({
          error: 'INVALID_AI_RESPONSE',
          message:
            'The AI extractor returned an invalid or unverified structure. Please enter your workload fields manually.',
        });
        return;
      }

      if (error instanceof UpstreamAiError) {
        res.status(502).json({
          error: 'AI_UPSTREAM_ERROR',
          message:
            'The AI extraction service could not complete your request right now. Please try again or fill the form manually.',
        });
        return;
      }

      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred while processing the workload extraction.',
      });
    }
  });

  router.post('/analyze', (req: Request, res: Response) => {
    const parsed = analyzeWorkloadRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: firstIssue?.message ?? 'Invalid workload analysis request.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const analysis = analyzeWorkload(parsed.data);
    if (analysis.status === 'invalid_model') {
      res.status(400).json({
        error: 'INVALID_MODEL',
        message: analysis.reason ?? 'Selected model is invalid or unavailable.',
        analysis,
      });
      return;
    }

    res.status(200).json(analysis);
  });

  return router;
}
