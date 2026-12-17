import type {
  ProviderId,
  TaskType,
  WorkloadAnalysisResult,
  WorkloadCostInput,
} from '../data/modelCatalog';

export interface WorkloadExtractionResponse {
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

export interface SaveAnalysisPayload {
  title?: string;
  workload: WorkloadCostInput;
  isPublic: boolean;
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

export interface CreateLeadPayload {
  name: string;
  email: string;
  company?: string;
  role?: string;
  monthlyAiSpend?: string;
  message?: string;
}

export class WorkloadApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'WorkloadApiError';
    this.code = code;
    this.status = status;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(
  /\/+$/,
  ''
);

async function requestJson<T>(
  path: string,
  init: RequestInit,
  fallbackErrorMessage: string
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new WorkloadApiError(
      'Unable to connect to the SpendLens backend API. Verify the server is running.',
      'NETWORK_ERROR',
      0
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorPayload =
      typeof body === 'object' && body !== null
        ? (body as { error?: string; message?: string })
        : {};
    throw new WorkloadApiError(
      errorPayload.message ?? fallbackErrorMessage,
      errorPayload.error ?? 'API_ERROR',
      response.status
    );
  }

  return body as T;
}

export function extractWorkloadDetails(description: string): Promise<WorkloadExtractionResponse> {
  return requestJson<WorkloadExtractionResponse>(
    '/api/workloads/extract',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description }),
    },
    'Workload extraction request failed.'
  );
}

export async function saveAnalysis(payload: SaveAnalysisPayload): Promise<SavedAnalysisRecord> {
  const response = await requestJson<{ analysis: SavedAnalysisRecord }>(
    '/api/analyses',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    'Failed to save workload analysis.'
  );

  return response.analysis;
}

export async function listSavedAnalyses(limit = 20): Promise<SavedAnalysisRecord[]> {
  const response = await requestJson<{ analyses: SavedAnalysisRecord[] }>(
    `/api/analyses?limit=${encodeURIComponent(String(limit))}`,
    { method: 'GET' },
    'Failed to load saved analyses.'
  );

  return response.analyses;
}

export async function getSavedAnalysisById(id: string): Promise<SavedAnalysisRecord> {
  const response = await requestJson<{ analysis: SavedAnalysisRecord }>(
    `/api/analyses/${encodeURIComponent(id)}`,
    { method: 'GET' },
    'Failed to load saved analysis.'
  );

  return response.analysis;
}

export async function getSharedAnalysisByToken(shareToken: string): Promise<SavedAnalysisRecord> {
  const response = await requestJson<{ analysis: SavedAnalysisRecord }>(
    `/api/analyses/shared/${encodeURIComponent(shareToken)}`,
    { method: 'GET' },
    'Shared analysis could not be loaded.'
  );

  return response.analysis;
}

export async function submitLead(payload: CreateLeadPayload): Promise<LeadRecord> {
  const response = await requestJson<{ lead: LeadRecord }>(
    '/api/leads',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    'Failed to submit lead details.'
  );

  return response.lead;
}
