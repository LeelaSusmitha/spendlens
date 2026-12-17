import { z } from 'zod';

const optionalTrimmed = (maxLength: number, label: string) =>
  z.string().trim().max(maxLength, `${label} must be ${maxLength} characters or fewer.`);

export interface LeadFormInput {
  name: string;
  email: string;
  company: string;
  role: string;
  monthlyAiSpend: string;
  message: string;
}

export type LeadFieldKey = keyof LeadFormInput;
export type LeadFieldErrors = Partial<Record<LeadFieldKey, string>>;

export const saveAnalysisFormSchema = z.object({
  title: z.string().trim().max(160, 'Analysis title must be 160 characters or fewer.'),
  isPublic: z.boolean(),
});

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(254, 'Email must be 254 characters or fewer.'),
  company: optionalTrimmed(120, 'Company'),
  role: optionalTrimmed(120, 'Role'),
  monthlyAiSpend: optionalTrimmed(80, 'Monthly AI spend'),
  message: optionalTrimmed(2000, 'Message'),
});

export function validateLeadForm(values: LeadFormInput): {
  success: boolean;
  data: {
    name: string;
    email: string;
    company?: string;
    role?: string;
    monthlyAiSpend?: string;
    message?: string;
  } | null;
  errors: LeadFieldErrors;
} {
  const parsed = leadFormSchema.safeParse(values);
  if (parsed.success) {
    return {
      success: true,
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company || undefined,
        role: parsed.data.role || undefined,
        monthlyAiSpend: parsed.data.monthlyAiSpend || undefined,
        message: parsed.data.message || undefined,
      },
      errors: {},
    };
  }

  const errors: LeadFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as LeadFieldKey | undefined;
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
