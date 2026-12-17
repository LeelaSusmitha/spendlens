import type { SupabaseClient } from '@supabase/supabase-js';
import { DatabaseOperationError, logSupabaseError } from '../config/supabase.js';
import type { CreateLeadInput } from '../schemas/persistence.js';

export interface LeadRow {
  id: string;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  role: string | null;
  monthly_ai_spend: string | null;
  message: string | null;
}

export interface LeadRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  company: string | null;
  role: string | null;
  monthlyAiSpend: string | null;
  message: string | null;
}

export interface LeadRepository {
  create(input: CreateLeadInput): Promise<LeadRecord>;
}

const SELECT_COLUMNS = 'id, created_at, name, email, company, role, monthly_ai_spend, message';

function mapLeadRow(row: LeadRow): LeadRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    email: row.email,
    company: row.company,
    role: row.role,
    monthlyAiSpend: row.monthly_ai_spend,
    message: row.message,
  };
}

export function createSupabaseLeadRepository(supabase: SupabaseClient): LeadRepository {
  return {
    async create(input: CreateLeadInput): Promise<LeadRecord> {
      const { data, error } = await supabase
        .from('leads')
        .insert({
          name: input.name,
          email: input.email,
          company: input.company ?? null,
          role: input.role ?? null,
          monthly_ai_spend: input.monthlyAiSpend ?? null,
          message: input.message ?? null,
        })
        .select(SELECT_COLUMNS)
        .single();

      if (error || !data) {
        logSupabaseError('leads.insert', error);
        throw new DatabaseOperationError('Unable to submit lead.');
      }

      return mapLeadRow(data as LeadRow);
    },
  };
}
