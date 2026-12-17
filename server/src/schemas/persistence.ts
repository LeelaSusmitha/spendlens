import { z } from 'zod';
import { analyzeWorkloadRequestSchema } from './workloadExtraction.js';

const optionalTrimmedString = (maxLength: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(maxLength).optional()
  );

export const saveAnalysisRequestSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty.').max(160).optional(),
    workload: analyzeWorkloadRequestSchema,
    isPublic: z.boolean().optional().default(false),
  })
  .strict();

export const analysisIdParamSchema = z.string().uuid('Analysis ID must be a valid UUID.');

export const shareTokenParamSchema = z.string().trim().uuid('Share token must be a valid UUID.');

export const listAnalysesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createLeadRequestSchema = z
  .object({
    name: z
      .string({ required_error: 'Name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(120, 'Name must be 120 characters or fewer.'),
    email: z
      .string({ required_error: 'Email is required.' })
      .trim()
      .email('Please provide a valid email address.')
      .max(254, 'Email must be 254 characters or fewer.'),
    company: optionalTrimmedString(120),
    role: optionalTrimmedString(120),
    monthlyAiSpend: optionalTrimmedString(80),
    message: optionalTrimmedString(2000),
  })
  .strict();

export type SaveAnalysisInput = z.infer<typeof saveAnalysisRequestSchema>;
export type CreateLeadInput = z.infer<typeof createLeadRequestSchema>;
