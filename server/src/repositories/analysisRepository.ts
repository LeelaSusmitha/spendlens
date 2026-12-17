import type { WorkloadAnalysisResult, WorkloadCostInput } from '@spendlens/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DatabaseOperationError, logSupabaseError } from '../config/supabase.js';

export interface SavedAnalysisRow {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  workload: WorkloadCostInput;
  results: WorkloadAnalysisResult;
  share_token: string;
  is_public: boolean;
}

export interface SavedAnalysisRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  workload: WorkloadCostInput;
  results: WorkloadAnalysisResult;
  shareToken: string | null;
  isPublic: boolean;
}

export interface CreateAnalysisRecordInput {
  title: string;
  workload: WorkloadCostInput;
  results: WorkloadAnalysisResult;
  shareToken: string;
  isPublic: boolean;
}

export interface AnalysisRepository {
  create(input: CreateAnalysisRecordInput): Promise<SavedAnalysisRecord>;
  listRecent(limit: number): Promise<SavedAnalysisRecord[]>;
  findById(id: string): Promise<SavedAnalysisRecord | null>;
  findPublicByShareToken(shareToken: string): Promise<SavedAnalysisRecord | null>;
}

const SELECT_COLUMNS =
  'id, created_at, updated_at, title, workload, results, share_token, is_public';

function mapAnalysisRow(row: SavedAnalysisRow): SavedAnalysisRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    title: row.title,
    workload: row.workload,
    results: row.results,
    shareToken: row.is_public ? row.share_token : null,
    isPublic: row.is_public,
  };
}

export function createSupabaseAnalysisRepository(supabase: SupabaseClient): AnalysisRepository {
  return {
    async create(input: CreateAnalysisRecordInput): Promise<SavedAnalysisRecord> {
      const { data, error } = await supabase
        .from('saved_analyses')
        .insert({
          title: input.title,
          workload: input.workload,
          results: input.results,
          share_token: input.shareToken,
          is_public: input.isPublic,
        })
        .select(SELECT_COLUMNS)
        .single();

      if (error || !data) {
        logSupabaseError('saved_analyses.insert', error);
        throw new DatabaseOperationError('Unable to save analysis.');
      }

      return mapAnalysisRow(data as SavedAnalysisRow);
    },

    async listRecent(limit: number): Promise<SavedAnalysisRecord[]> {
      const { data, error } = await supabase
        .from('saved_analyses')
        .select(SELECT_COLUMNS)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error || !Array.isArray(data)) {
        logSupabaseError('saved_analyses.listRecent', error);
        throw new DatabaseOperationError('Unable to retrieve saved analyses.');
      }

      return (data as SavedAnalysisRow[]).map(mapAnalysisRow);
    },

    async findById(id: string): Promise<SavedAnalysisRecord | null> {
      const { data, error } = await supabase
        .from('saved_analyses')
        .select(SELECT_COLUMNS)
        .eq('id', id)
        .maybeSingle();

      if (error) {
        logSupabaseError('saved_analyses.findById', error);
        throw new DatabaseOperationError('Unable to retrieve analysis.');
      }

      return data ? mapAnalysisRow(data as SavedAnalysisRow) : null;
    },

    async findPublicByShareToken(shareToken: string): Promise<SavedAnalysisRecord | null> {
      const { data, error } = await supabase
        .from('saved_analyses')
        .select(SELECT_COLUMNS)
        .eq('share_token', shareToken)
        .eq('is_public', true)
        .maybeSingle();

      if (error) {
        logSupabaseError('saved_analyses.findPublicByShareToken', error);
        throw new DatabaseOperationError('Unable to retrieve shared analysis.');
      }

      if (!data) {
        return null;
      }

      const row = data as SavedAnalysisRow;
      if (!row.is_public) {
        return null;
      }

      return mapAnalysisRow(row);
    },
  };
}
