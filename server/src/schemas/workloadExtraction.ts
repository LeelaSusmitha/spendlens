import { PROVIDER_IDS, TASK_TYPE_VALUES, type ProviderId, type TaskType } from '@spendlens/shared';
import { z } from 'zod';

export { PROVIDER_IDS, TASK_TYPE_VALUES, type ProviderId, type TaskType };
export const TASK_TYPES = TASK_TYPE_VALUES;

export const extractWorkloadRequestSchema = z
  .object({
    description: z
      .string({ required_error: 'Workload description is required.' })
      .trim()
      .min(10, 'Please enter at least 10 characters describing your AI workload.')
      .max(2000, 'Workload description must be 2,000 characters or fewer.'),
  })
  .strict();

export const analyzeWorkloadRequestSchema = z
  .object({
    providerId: z.enum(PROVIDER_IDS),
    modelId: z.string().trim().min(1).max(120),
    taskType: z.enum(TASK_TYPE_VALUES),
    monthlyRequests: z.number().int().positive().max(1_000_000_000_000),
    avgInputTokens: z.number().int().nonnegative().max(10_000_000),
    avgOutputTokens: z.number().int().nonnegative().max(10_000_000),
    description: z.string().trim().max(2000).optional(),
  })
  .strict();

export const aiExtractionPayloadSchema = z
  .object({
    providerId: z.enum(PROVIDER_IDS).nullable(),
    modelId: z.string().trim().min(1).max(120).nullable(),
    taskType: z.enum(TASK_TYPE_VALUES).nullable(),
    monthlyRequests: z.number().int().positive().max(1_000_000_000_000).nullable(),
    avgInputTokens: z.number().int().nonnegative().max(10_000_000).nullable(),
    avgOutputTokens: z.number().int().nonnegative().max(10_000_000).nullable(),
    summary: z.string().trim().max(500).nullable().optional(),
    ambiguousFields: z.array(z.string().trim().min(1).max(60)).max(10).default([]),
    notes: z.array(z.string().trim().min(1).max(240)).max(10).default([]),
  })
  .strict();

export type AiExtractionPayload = z.infer<typeof aiExtractionPayloadSchema>;

export interface WorkloadExtractionResult {
  extracted: {
    providerId: ProviderId | null;
    modelId: string | null;
    taskType: TaskType | null;
    monthlyRequests: number | null;
    avgInputTokens: number | null;
    avgOutputTokens: number | null;
    summary: string | null;
  };
  missingFields: string[];
  ambiguousFields: string[];
  notes: string[];
}
