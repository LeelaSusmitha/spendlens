import { z } from 'zod';
import {
  findModelByProviderAndId,
  PROVIDER_IDS,
  TASK_TYPE_VALUES,
  type ProviderId,
  type TaskType,
} from '../data/modelCatalog';

export interface WorkloadFormInput {
  providerId: string;
  modelId: string;
  taskType: string;
  monthlyRequests: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  description: string;
}

export interface ValidatedWorkloadData {
  providerId: ProviderId;
  modelId: string;
  taskType: TaskType;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  description: string;
}

export type WorkloadFieldKey = keyof WorkloadFormInput;
export type WorkloadFieldErrors = Partial<Record<WorkloadFieldKey, string>>;

function parseIntegerInput(
  fieldLabel: string,
  options: { min: number; max: number; positiveMessage?: string }
) {
  return z.string().transform((value, ctx) => {
    const trimmed = value.trim();
    if (trimmed === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldLabel} is required.`,
      });
      return z.NEVER;
    }

    if (!/^-?\d+$/.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldLabel} must be a whole number without decimals or symbols.`,
      });
      return z.NEVER;
    }

    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldLabel} is outside the supported integer range.`,
      });
      return z.NEVER;
    }

    if (parsed < options.min) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.positiveMessage ?? `${fieldLabel} must be ${options.min} or greater.`,
      });
      return z.NEVER;
    }

    if (parsed > options.max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldLabel} must be ${options.max.toLocaleString()} or fewer.`,
      });
      return z.NEVER;
    }

    return parsed;
  });
}

export const workloadFormSchema = z
  .object({
    providerId: z
      .string()
      .trim()
      .refine((value): value is ProviderId => (PROVIDER_IDS as readonly string[]).includes(value), {
        message: 'Please select a provider.',
      }),
    modelId: z.string().trim().min(1, 'Please select a model.'),
    taskType: z
      .string()
      .trim()
      .refine(
        (value): value is TaskType => (TASK_TYPE_VALUES as readonly string[]).includes(value),
        {
          message: 'Please select a task type.',
        }
      ),
    monthlyRequests: parseIntegerInput('Monthly request volume', {
      min: 1,
      max: 1_000_000_000_000,
      positiveMessage: 'Monthly request volume must be a positive integer (at least 1).',
    }),
    avgInputTokens: parseIntegerInput('Average input tokens', {
      min: 0,
      max: 10_000_000,
      positiveMessage: 'Average input tokens must be a non-negative integer (0 or greater).',
    }),
    avgOutputTokens: parseIntegerInput('Average output tokens', {
      min: 0,
      max: 10_000_000,
      positiveMessage: 'Average output tokens must be a non-negative integer (0 or greater).',
    }),
    description: z
      .string()
      .trim()
      .max(2000, 'Workload description must be 2,000 characters or fewer.'),
  })
  .superRefine((data, ctx) => {
    if (
      data.providerId &&
      data.modelId &&
      !findModelByProviderAndId(data.providerId, data.modelId)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['modelId'],
        message: 'Please select a valid model for the chosen provider.',
      });
    }
  });

export function validateWorkloadForm(values: WorkloadFormInput): {
  success: boolean;
  data: ValidatedWorkloadData | null;
  errors: WorkloadFieldErrors;
} {
  const result = workloadFormSchema.safeParse(values);

  if (result.success) {
    return {
      success: true,
      data: result.data,
      errors: {},
    };
  }

  const errors: WorkloadFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as WorkloadFieldKey | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return {
    success: false,
    data: null,
    errors,
  };
}
