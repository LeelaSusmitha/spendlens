import { z } from 'zod';

const optionalNonEmptyString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().min(1).optional()
);

const requiredNonEmptyUrl = (name: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : ''),
    z.string().min(1, `${name} is required.`).url(`${name} must be a valid URL.`)
  );

const requiredNonEmptySecret = (name: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : ''),
    z.string().min(1, `${name} is required.`)
  );

const parsedOriginsSchema = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() !== '' ? value : 'http://localhost:5173'),
  z.string().transform((raw, ctx) => {
    const entries = raw
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0);

    if (entries.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'CLIENT_ORIGIN must contain at least one valid http/https URL.',
      });
      return z.NEVER;
    }

    const normalized: string[] = [];
    for (const entry of entries) {
      try {
        const parsedUrl = new URL(entry);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          throw new Error('Unsupported protocol');
        }
        normalized.push(parsedUrl.origin);
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `CLIENT_ORIGIN contains invalid URL: ${entry}`,
        });
        return z.NEVER;
      }
    }

    return normalized.length === 1 ? normalized[0] : normalized;
  })
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_ORIGIN: parsedOriginsSchema,
  SUPABASE_URL: requiredNonEmptyUrl('SUPABASE_URL'),
  SUPABASE_SECRET_KEY: requiredNonEmptySecret('SUPABASE_SECRET_KEY'),
  GROQ_API_KEY: optionalNonEmptyString,
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(
      `Startup environment validation failed (${details}). Ensure required variables are configured in server/.env.`
    );
  }

  return parsed.data;
}
