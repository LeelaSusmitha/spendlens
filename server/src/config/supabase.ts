import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  secretKey: string;
}

export interface SupabaseErrorShape {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

export class DatabaseOperationError extends Error {
  constructor(message = 'Database operation failed.') {
    super(message);
    this.name = 'DatabaseOperationError';
  }
}

export function isPublishableSupabaseKey(key: string): boolean {
  return key.trim().startsWith('sb_publishable_');
}

export function logSupabaseError(operation: string, error: SupabaseErrorShape | null): void {
  if (!error || process.env.NODE_ENV === 'production') {
    return;
  }

  console.error(`[Supabase:${operation}]`, {
    code: error.code ?? 'UNKNOWN',
    message: error.message ?? 'Unknown database error',
    details: error.details ?? null,
    hint: error.hint ?? null,
  });
}

export function createSupabaseAdminClient(config: SupabaseConfig): SupabaseClient {
  if (isPublishableSupabaseKey(config.secretKey) && process.env.NODE_ENV !== 'production') {
    console.warn(
      '[SpendLens:Supabase] SUPABASE_SECRET_KEY uses an sb_publishable_ prefix instead of a privileged sb_secret_ key. RLS-protected inserts will fail until replaced.'
    );
  }

  return createClient(config.url, config.secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
