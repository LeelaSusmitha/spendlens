export const PROVIDER_IDS = [
  'openai',
  'anthropic',
  'google-gemini',
  'mistral',
  'deepseek',
  'groq',
] as const;

export type ProviderId = (typeof PROVIDER_IDS)[number];

export const TASK_TYPE_VALUES = [
  'customer_support',
  'code_generation',
  'content_generation',
  'summarization',
  'data_extraction',
  'research_and_reasoning',
  'other',
] as const;

export type TaskType = (typeof TASK_TYPE_VALUES)[number];

export type ModelTier = 'flagship' | 'mid-tier' | 'small';

export type ModelAvailabilityStatus = 'available' | 'contact_sales' | 'retired' | 'unavailable';

export interface ScheduledPriceChange {
  effectiveDate: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion: number | null;
  note: string;
}

export interface ConditionalInputTier {
  thresholdInputTokens: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion: number | null;
  label: string;
  appliesToEntireRequest: boolean;
}

export interface ModelPricingEntry {
  id: string;
  providerId: ProviderId;
  providerName: string;
  name: string;
  apiModelId: string;
  aliasIds?: string[];
  tier: ModelTier;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  cachedInputPricePerMillion: number | null;
  contextWindowTokens: number | null;
  maxInputTokens?: number | null;
  maxOutputTokens: number | null;
  pricingSourceUrl: string;
  lastVerifiedDate: string;
  availabilityStatus: ModelAvailabilityStatus;
  pricingNotes: string;
  pricingConditionWarning?: string;
  conditionalInputTier?: ConditionalInputTier;
  scheduledPriceChange?: ScheduledPriceChange;
}

export interface ProviderMetadata {
  id: ProviderId;
  name: string;
  shortDescription: string;
  pricingSourceUrl: string;
  lastVerifiedDate: string;
  pricingNotes: string;
}

export interface TaskTypeOption {
  value: TaskType;
  label: string;
  hint: string;
  eligibleTiers: ModelTier[];
}
