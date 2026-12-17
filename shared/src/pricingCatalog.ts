import type {
  ModelPricingEntry,
  ProviderId,
  ProviderMetadata,
  TaskType,
  TaskTypeOption,
} from './types.js';

export const VERIFIED_PRICING_DATE = '2026-12-16';

export const TASK_TYPE_OPTIONS: TaskTypeOption[] = [
  {
    value: 'customer_support',
    label: 'Customer support',
    hint: 'Helpdesk replies, ticket triage, and conversational FAQ flows',
    eligibleTiers: ['flagship', 'mid-tier', 'small'],
  },
  {
    value: 'code_generation',
    label: 'Code generation',
    hint: 'Code synthesis, refactoring, review, and test authoring',
    eligibleTiers: ['flagship', 'mid-tier'],
  },
  {
    value: 'content_generation',
    label: 'Content generation',
    hint: 'Drafting copy, marketing assets, and structured articles',
    eligibleTiers: ['flagship', 'mid-tier', 'small'],
  },
  {
    value: 'summarization',
    label: 'Summarization',
    hint: 'Condensing transcripts, threads, and long documents',
    eligibleTiers: ['flagship', 'mid-tier', 'small'],
  },
  {
    value: 'data_extraction',
    label: 'Data extraction',
    hint: 'Parsing unstructured text into typed JSON or fields',
    eligibleTiers: ['flagship', 'mid-tier', 'small'],
  },
  {
    value: 'research_and_reasoning',
    label: 'Research and reasoning',
    hint: 'Multi-step synthesis, analysis, and complex decision support',
    eligibleTiers: ['flagship', 'mid-tier'],
  },
  {
    value: 'other',
    label: 'Other',
    hint: 'Custom or mixed-purpose LLM workloads',
    eligibleTiers: ['flagship', 'mid-tier', 'small'],
  },
];

export const PROVIDER_CATALOG: ProviderMetadata[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    shortDescription: 'GPT-6 API models',
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Standard API tier used as comparison basis (up to 272K input tokens). Extended context (>272K), regional endpoints (+10% uplift), Background (30-40% off), Batch/Flex (~50% off), and Priority (up to 2x) alter rates.',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    shortDescription: 'Claude 5.5 and 5.2 API models',
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Standard API tier used as comparison basis. Batch API offers 50% off; US-only regional inference adds a 1.1x multiplier; prompt caching reduces cache read cost.',
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini',
    shortDescription: 'Gemini 4, 3.8, and 3.5 Developer API models',
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Standard paid tier used as comparison basis. Output pricing includes internal thinking/reasoning tokens. Flex and Batch plans offer discounted rates on eligible models.',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    shortDescription: 'Mistral 4 and Ministral 3 models',
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Global standard inference pricing used as comparison basis. Regional endpoints add +10%; batch processing offers ~50% discount.',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortDescription: 'DeepSeek V4 Pro and V4.1 Flash models',
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Standard Peak cache-miss pricing used as conservative baseline. Off-Peak hours (outside 01:00-04:00 and 06:00-10:00 UTC Mon-Fri, excluding Chinese public holidays) receive a 50% discount.',
  },
  {
    id: 'groq',
    name: 'Groq',
    shortDescription: 'Hosted open-weight LPU inference',
    pricingSourceUrl: 'https://console.groq.com/docs/models',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    pricingNotes:
      'Groq hosted inference pricing only (separate from model developer direct APIs). Enterprise Contact-Sales models store null pricing and are excluded from automated recommendations.',
  },
];

export const MODEL_CATALOG: ModelPricingEntry[] = [
  // OpenAI
  {
    id: 'gpt-6.3-astra',
    providerId: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-6.3 Astra',
    apiModelId: 'gpt-6.3-astra',
    tier: 'flagship',
    inputPricePerMillion: 8.0,
    outputPricePerMillion: 40.0,
    cachedInputPricePerMillion: 0.4,
    contextWindowTokens: 1_050_000,
    maxInputTokens: 922_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Short-context Standard rate ($8.00/$40.00 <= 272K input tokens); >272K input tokens bill the entire request at Long-context ($16.00/$60.00). Cache write: $10.00 (30m) / $20.00 (12h).',
    pricingConditionWarning:
      'Base rate applies only up to 272,000 input tokens; above 272,000 input tokens, Long-context rates ($16.00/$60.00) apply to the entire request. Fast mode is 2x; Batch is 50% of Standard.',
    conditionalInputTier: {
      thresholdInputTokens: 272_000,
      inputPricePerMillion: 16.0,
      outputPricePerMillion: 60.0,
      cachedInputPricePerMillion: 0.8,
      label: 'Long context (>272,000 input tokens)',
      appliesToEntireRequest: true,
    },
  },
  {
    id: 'gpt-6.2-sol',
    providerId: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-6.2 Sol',
    apiModelId: 'gpt-6.2-sol',
    tier: 'mid-tier',
    inputPricePerMillion: 2.0,
    outputPricePerMillion: 10.0,
    cachedInputPricePerMillion: 0.1,
    contextWindowTokens: 1_050_000,
    maxInputTokens: 922_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Short-context Standard rate ($2.00/$10.00 <= 272K input tokens); >272K input tokens bill the full request at $4.00/$15.00 (2x input & cache, 1.5x output). Batch/Flex: 50% off; Fast: 2x; Ultrafast: 3x.',
    pricingConditionWarning:
      'Base rate applies only up to 272,000 input tokens; prompts above 272,000 input tokens bill Long-context ($4.00/$15.00). Background completion windows, Batch, Fast, and Ultrafast carry separate multipliers.',
    conditionalInputTier: {
      thresholdInputTokens: 272_000,
      inputPricePerMillion: 4.0,
      outputPricePerMillion: 15.0,
      cachedInputPricePerMillion: 0.2,
      label: 'Long context (>272,000 input tokens)',
      appliesToEntireRequest: true,
    },
  },
  {
    id: 'gpt-6.1-terra',
    providerId: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-6.1 Terra',
    apiModelId: 'gpt-6.1-terra',
    tier: 'mid-tier',
    inputPricePerMillion: 1.0,
    outputPricePerMillion: 5.0,
    cachedInputPricePerMillion: 0.05,
    contextWindowTokens: 1_050_000,
    maxInputTokens: 922_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Short-context Standard rate ($1.00/$5.00 <= 272K input tokens); >272K input tokens bill $2.00/$7.50 (2x input & cache, 1.5x output). Regional endpoints add +10%.',
    pricingConditionWarning:
      'Base rate applies only up to 272,000 input tokens; prompts above 272,000 input tokens bill Long-context ($2.00/$7.50). Regional endpoints add 10%.',
    conditionalInputTier: {
      thresholdInputTokens: 272_000,
      inputPricePerMillion: 2.0,
      outputPricePerMillion: 7.5,
      cachedInputPricePerMillion: 0.1,
      label: 'Long context (>272,000 input tokens)',
      appliesToEntireRequest: true,
    },
  },
  {
    id: 'gpt-6-luna',
    providerId: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-6 Luna',
    apiModelId: 'gpt-6-luna',
    tier: 'small',
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    contextWindowTokens: 1_050_000,
    maxInputTokens: 922_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Short-context Standard rate ($0.10/$0.50 <= 272K input tokens); >272K input tokens bill $0.20/$0.75 (2x input & cache, 1.5x output). EU data residency & regional add +10%.',
    pricingConditionWarning:
      'Base rate applies only up to 272,000 input tokens; prompts above 272,000 input tokens bill Long-context ($0.20/$0.75). EU data residency/regional endpoints add 10%.',
    conditionalInputTier: {
      thresholdInputTokens: 272_000,
      inputPricePerMillion: 0.2,
      outputPricePerMillion: 0.75,
      cachedInputPricePerMillion: 0.02,
      label: 'Long context (>272,000 input tokens)',
      appliesToEntireRequest: true,
    },
  },

  // Anthropic
  {
    id: 'claude-fable-5-2',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude Fable 5.2',
    apiModelId: 'claude-fable-5-2',
    tier: 'flagship',
    inputPricePerMillion: 8.0,
    outputPricePerMillion: 40.0,
    cachedInputPricePerMillion: 0.2,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard API pricing. Cache write: $10.00 (5m) / $16.00 (1h); Batch API offers 50% discount.',
  },
  {
    id: 'claude-opus-5-5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude Opus 5.5',
    apiModelId: 'claude-opus-5-5',
    tier: 'flagship',
    inputPricePerMillion: 4.0,
    outputPricePerMillion: 20.0,
    cachedInputPricePerMillion: 0.2,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard API pricing. Cache write: $5.00 (5m) / $8.00 (1h); US-only inference adds 1.1x multiplier.',
  },
  {
    id: 'claude-sonnet-5-5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude Sonnet 5.5',
    apiModelId: 'claude-sonnet-5-5',
    tier: 'mid-tier',
    inputPricePerMillion: 2.0,
    outputPricePerMillion: 10.0,
    cachedInputPricePerMillion: 0.1,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard API pricing. Cache write: $2.50 (5m) / $4.00 (1h); Batch API beta supports up to 300K output.',
  },
  {
    id: 'claude-haiku-5-5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude Haiku 5.5',
    apiModelId: 'claude-haiku-5-5',
    tier: 'small',
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 128_000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Base rate for prompts <= 100K input tokens (cache write $0.125/$0.20). Prompts > 100K tokens bill $0.50 input / $2.50 output / $0.05 cache read.',
    pricingConditionWarning:
      'Base rate ($0.10/$0.50) applies only to prompts up to 100,000 input tokens; prompts exceeding 100,000 input tokens bill $0.50 input / $2.50 output ($0.05 cache hit).',
    conditionalInputTier: {
      thresholdInputTokens: 100_000,
      inputPricePerMillion: 0.5,
      outputPricePerMillion: 2.5,
      cachedInputPricePerMillion: 0.05,
      label: 'Extended prompt tier (>100,000 input tokens)',
      appliesToEntireRequest: true,
    },
  },

  // Google Gemini
  {
    id: 'gemini-4-carbon',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    name: 'Gemini 4 Carbon',
    apiModelId: 'gemini-4-carbon',
    tier: 'flagship',
    inputPricePerMillion: 4.0,
    outputPricePerMillion: 20.0,
    cachedInputPricePerMillion: 0.2,
    contextWindowTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard paid tier (implicit caching only; output includes thinking tokens). Unified 1M pool: 65,536 default sync output / up to 1,048,576 long decode.',
    pricingConditionWarning:
      'Standard Paid Tier rate includes thinking tokens in output billing. Long decode above 65,536 output tokens (up to 1,048,576) requires long-decode mode.',
  },
  {
    id: 'gemini-4-neon',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    name: 'Gemini 4 Neon',
    apiModelId: 'gemini-4-neon',
    tier: 'mid-tier',
    inputPricePerMillion: 3.0,
    outputPricePerMillion: 15.0,
    cachedInputPricePerMillion: 0.15,
    contextWindowTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard paid plan ($3.00/$15.00; output includes thinking tokens; Flex/Batch plans are 50% lower). Implicit caching only; unified 1M pool (65,536 default sync / up to 1,048,576 long decode).',
    pricingConditionWarning:
      'Standard Paid Tier rate ($3.00/$15.00) includes thinking tokens in output billing. Long decode above 65,536 tokens (up to 1,048,576) requires explicit long-decode usage.',
  },
  {
    id: 'gemini-4-hydrogen',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    name: 'Gemini 4 Hydrogen',
    apiModelId: 'gemini-4-hydrogen',
    tier: 'mid-tier',
    inputPricePerMillion: 1.5,
    outputPricePerMillion: 7.5,
    cachedInputPricePerMillion: 0.075,
    contextWindowTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Standard paid plan ($1.50/$7.50; output includes thinking tokens; Flex/Batch plans are 50% lower at $0.75/$3.75). Implicit caching only ($0.075/1M); unified 1M pool (65,536 default sync / up to 1,048,576 long decode).',
    pricingConditionWarning:
      'Standard Paid Tier rate ($1.50/$7.50) applies to synchronous API traffic; Batch/Flex are 50% lower and output rate includes thinking tokens.',
  },
  {
    id: 'gemini-3.8-flash',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    name: 'Gemini 3.8 Flash',
    apiModelId: 'gemini-3.8-flash',
    tier: 'small',
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 3.75,
    cachedInputPricePerMillion: 0.075,
    contextWindowTokens: 1_048_576,
    maxOutputTokens: 65_536,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Introductory paid rate ($0.75/$3.75; cache storage $0.50/1M/hr) valid through 2026-12-31; scheduled increase on 2027-01-01 to $1.50/$7.50 ($0.15 cache read, $1.00/1M/hr storage).',
    pricingConditionWarning:
      'Introductory Standard Paid rate ($0.75/$3.75) expires after 2026-12-31 and rises to $1.50/$7.50 starting 2027-01-01.',
    scheduledPriceChange: {
      effectiveDate: '2027-01-01',
      inputPricePerMillion: 1.5,
      outputPricePerMillion: 7.5,
      cachedInputPricePerMillion: 0.15,
      note: 'Introductory Gemini 3.8 Flash pricing ends 2026-12-31.',
    },
  },
  {
    id: 'gemini-3.5-flash-lite',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    name: 'Gemini 3.5 Flash-Lite',
    apiModelId: 'gemini-3.5-flash-lite',
    tier: 'small',
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 2.5,
    cachedInputPricePerMillion: 0.03,
    contextWindowTokens: 1_048_576,
    maxOutputTokens: 65_536,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes: 'Standard paid tier; output includes thinking tokens; cache storage $1.00/1M/hr.',
  },

  // Mistral
  {
    id: 'mistral-large-4-0',
    providerId: 'mistral',
    providerName: 'Mistral',
    name: 'Mistral Large 4',
    apiModelId: 'mistral-large-4-0',
    aliasIds: ['mistral-large'],
    tier: 'flagship',
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: null,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Global standard inference rate (Mistral Large 4); regional endpoints add +10%, batch ~50% off.',
  },
  {
    id: 'mistral-small-4-0-26-03',
    providerId: 'mistral',
    providerName: 'Mistral',
    name: 'Mistral Small 4',
    apiModelId: 'mistral-small-4-0-26-03',
    aliasIds: ['mistral-small-latest', 'mistral-small-2603'],
    tier: 'mid-tier',
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: null,
    contextWindowTokens: 262_144,
    maxOutputTokens: null,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Global standard inference rate (256K = 262,144 tokens; pinned ID mistral-small-4-0-26-03, alias mistral-small-latest). Regional endpoints add +10%.',
    pricingConditionWarning:
      'Global Standard rate ($0.15/$0.60); regional processing adds 10% and official documentation does not publish a separate max output token cap.',
  },
  {
    id: 'ministral-3-8b-25-12',
    providerId: 'mistral',
    providerName: 'Mistral',
    name: 'Ministral 3 (8B)',
    apiModelId: 'ministral-3-8b-25-12',
    aliasIds: ['ministral-8b-latest', 'ministral-8b-2512'],
    tier: 'small',
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.15,
    cachedInputPricePerMillion: null,
    contextWindowTokens: 262_144,
    maxOutputTokens: null,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Global standard inference rate (256K = 262,144 tokens; pinned ID ministral-3-8b-25-12, alias ministral-8b-latest).',
  },
  {
    id: 'ministral-3-3b-25-12',
    providerId: 'mistral',
    providerName: 'Mistral',
    name: 'Ministral 3 (3B)',
    apiModelId: 'ministral-3-3b-25-12',
    aliasIds: ['ministral-3b-latest', 'ministral-3b-2512'],
    tier: 'small',
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    cachedInputPricePerMillion: null,
    contextWindowTokens: 262_144,
    maxOutputTokens: null,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Global standard inference rate (256K = 262,144 tokens; pinned ID ministral-3-3b-25-12, alias ministral-3b-latest).',
  },

  // DeepSeek
  {
    id: 'deepseek-v4-pro',
    providerId: 'deepseek',
    providerName: 'DeepSeek',
    name: 'DeepSeek-V4-Pro',
    apiModelId: 'deepseek-v4-pro',
    tier: 'flagship',
    inputPricePerMillion: 1.32,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.044,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 384_000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Peak cache-miss standard rate used ($1.32/$3.96; cache hit $0.044). Off-Peak hours (50% off) are $0.66 input / $1.98 output / $0.022 cache hit.',
    pricingConditionWarning:
      'Time-of-day conditional pricing: Peak rate ($1.32/$3.96) applies 01:00-04:00 & 06:00-10:00 UTC Mon-Fri (excluding Chinese public holidays); Off-Peak windows bill 50% lower ($0.66/$1.98).',
  },
  {
    id: 'deepseek-flash',
    providerId: 'deepseek',
    providerName: 'DeepSeek',
    name: 'DeepSeek-V4.1-Flash',
    apiModelId: 'deepseek-flash',
    tier: 'small',
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    contextWindowTokens: 1_000_000,
    maxOutputTokens: 384_000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Peak cache-miss standard rate used ($0.30/$1.20; cache hit $0.006). Off-Peak hours (50% off) are $0.15 input / $0.60 output / $0.003 cache hit.',
    pricingConditionWarning:
      'Time-of-day conditional pricing: Peak rate ($0.30/$1.20) applies 01:00-04:00 & 06:00-10:00 UTC Mon-Fri (excluding Chinese public holidays); Off-Peak windows bill 50% lower ($0.15/$0.60).',
  },

  // Groq (hosted open-weight inference)
  {
    id: 'openai/gpt-oss-120b',
    providerId: 'groq',
    providerName: 'Groq',
    name: 'OpenAI GPT-OSS 120B (Groq)',
    apiModelId: 'openai/gpt-oss-120b',
    tier: 'mid-tier',
    inputPricePerMillion: 0.33,
    outputPricePerMillion: 0.71,
    cachedInputPricePerMillion: 0.165,
    contextWindowTokens: 131_072,
    maxOutputTokens: 65_536,
    pricingSourceUrl: 'https://console.groq.com/docs/models',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Groq hosted inference pricing ($0.33/$0.71 on-demand; distinct from OpenAI direct API). Cached input rate is 50% off ($0.165/1M) per Groq Prompt Caching docs; Batch is 25% off ($0.248/$0.533).',
    pricingConditionWarning:
      'Groq-hosted on-demand rate; Batch is 25% lower and 50% cached input discount ($0.165/1M) applies only to exact prefix cache hits.',
  },
  {
    id: 'openai/gpt-oss-20b',
    providerId: 'groq',
    providerName: 'Groq',
    name: 'OpenAI GPT-OSS 20B (Groq)',
    apiModelId: 'openai/gpt-oss-20b',
    tier: 'small',
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.36,
    cachedInputPricePerMillion: 0.085,
    contextWindowTokens: 131_072,
    maxOutputTokens: 65_536,
    pricingSourceUrl: 'https://console.groq.com/docs/models',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'available',
    pricingNotes:
      'Groq hosted inference pricing ($0.17/$0.36 on-demand; distinct from OpenAI direct API). Cached input rate is 50% off ($0.085/1M) per Groq Prompt Caching docs; Batch is 25% off.',
    pricingConditionWarning:
      'Groq-hosted on-demand rate; Batch is 25% lower and 50% cached input discount ($0.085/1M) applies only to exact prefix cache hits.',
  },
  {
    id: 'llama-3.3-70b-versatile',
    providerId: 'groq',
    providerName: 'Groq',
    name: 'Llama 3.3 70B Versatile (Groq)',
    apiModelId: 'llama-3.3-70b-versatile',
    tier: 'mid-tier',
    inputPricePerMillion: null,
    outputPricePerMillion: null,
    cachedInputPricePerMillion: null,
    contextWindowTokens: 131_072,
    maxOutputTokens: 32_768,
    pricingSourceUrl: 'https://console.groq.com/docs/models',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'contact_sales',
    pricingNotes:
      'Listed as Contact Sales / Enterprise on Groq production catalog; pay-as-you-go token pricing unavailable (stored as null).',
  },
  {
    id: 'llama-3.1-8b-instant',
    providerId: 'groq',
    providerName: 'Groq',
    name: 'Llama 3.1 8B Instant (Groq)',
    apiModelId: 'llama-3.1-8b-instant',
    tier: 'small',
    inputPricePerMillion: null,
    outputPricePerMillion: null,
    cachedInputPricePerMillion: null,
    contextWindowTokens: 131_072,
    maxOutputTokens: 131_072,
    pricingSourceUrl: 'https://console.groq.com/docs/models',
    lastVerifiedDate: VERIFIED_PRICING_DATE,
    availabilityStatus: 'contact_sales',
    pricingNotes:
      'Listed as Contact Sales / Enterprise on Groq production catalog; pay-as-you-go token pricing unavailable (stored as null).',
  },
];

export function getProviderById(providerId: string): ProviderMetadata | undefined {
  return PROVIDER_CATALOG.find((provider) => provider.id === providerId);
}

export function getModelsForProvider(providerId: string): ModelPricingEntry[] {
  return MODEL_CATALOG.filter((model) => model.providerId === providerId);
}

export function findModelById(modelId: string): ModelPricingEntry | undefined {
  return MODEL_CATALOG.find((model) => model.id === modelId || model.aliasIds?.includes(modelId));
}

export function findModelByProviderAndId(
  providerId: string,
  modelId: string
): ModelPricingEntry | undefined {
  return MODEL_CATALOG.find(
    (model) =>
      model.providerId === providerId && (model.id === modelId || model.aliasIds?.includes(modelId))
  );
}

export function getTaskTypeOption(taskType: string): TaskTypeOption | undefined {
  return TASK_TYPE_OPTIONS.find((option) => option.value === taskType);
}

export function getTaskTypeLabel(taskType: string): string | undefined {
  return getTaskTypeOption(taskType)?.label;
}

export function getEligibleTiersForTask(taskType: TaskType): ModelPricingEntry['tier'][] {
  return getTaskTypeOption(taskType)?.eligibleTiers ?? ['flagship', 'mid-tier', 'small'];
}

export function matchExtractedModelId(providerId: ProviderId, rawModelId: string): string | null {
  const normalized = rawModelId.trim().toLowerCase();
  const models = getModelsForProvider(providerId);

  const match = models.find(
    (model) =>
      model.id.toLowerCase() === normalized ||
      model.apiModelId.toLowerCase() === normalized ||
      model.name.toLowerCase() === normalized ||
      Boolean(model.aliasIds?.some((alias) => alias.toLowerCase() === normalized))
  );

  return match?.id ?? null;
}
