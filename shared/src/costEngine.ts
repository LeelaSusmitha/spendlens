import {
  findModelByProviderAndId,
  getEligibleTiersForTask,
  MODEL_CATALOG,
} from './pricingCatalog.js';
import type { ModelPricingEntry, ProviderId, TaskType } from './types.js';

/**
 * 1 USD = 10^12 picodollars.
 * Scaling per-1M-token USD prices by 10^6 yields exact integer picodollar cost
 * per token: (tokens * priceMicrosPerMillion) picodollars.
 */
const PRICE_MICRO_SCALE = 6;
const PICODOLLAR_SCALE = 12;

export interface WorkloadCostInput {
  providerId: ProviderId;
  modelId: string;
  taskType: TaskType;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  description?: string;
}

export interface CostBreakdown {
  monthlyInputTokens: string;
  monthlyOutputTokens: string;
  monthlyInputCostExact: string;
  monthlyOutputCostExact: string;
  monthlyTotalCostExact: string;
  annualProjectedCostExact: string;
  monthlyInputCostUsd: number;
  monthlyOutputCostUsd: number;
  monthlyTotalCostUsd: number;
  annualProjectedCostUsd: number;
}

export interface EffectiveModelRates {
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion: number | null;
  tierLabel: string | null;
  isConditionalTierApplied: boolean;
  conditions: string[];
}

export interface CandidateRecommendation {
  model: ModelPricingEntry;
  cost: CostBreakdown;
  appliedRates?: EffectiveModelRates;
  monthlySavingsExact: string;
  annualSavingsExact: string;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  savingsPercentage: number;
  recommendationLabel: string;
}

export interface ContextCompatibility {
  requiredContextTokens: number;
  requiredOutputTokens: number;
  isContextCompatible: boolean;
  warning: string | null;
}

export interface WorkloadAnalysisResult {
  status: 'ok' | 'pricing_unavailable' | 'invalid_model';
  reason: string | null;
  workload: WorkloadCostInput;
  currentModel: ModelPricingEntry | null;
  currentCost: CostBreakdown | null;
  appliedCurrentRates?: EffectiveModelRates | null;
  pricingConditions?: string[];
  contextCompatibility: ContextCompatibility | null;
  candidates: CandidateRecommendation[];
  noAlternativesReason: string | null;
  exclusionSummary: {
    missingPricing: number;
    unavailableOrRetired: number;
    contextIncompatible: number;
    tierIneligible: number;
    notCheaper: number;
  };
}

export function scaleDecimalToBigInt(value: number, decimals: number): bigint {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid non-negative decimal number: ${String(value)}`);
  }

  const fixed = value.toFixed(decimals);
  const [wholePart, fracPart = ''] = fixed.split('.');
  const paddedFrac = fracPart.padEnd(decimals, '0').slice(0, decimals);
  return BigInt(`${wholePart}${paddedFrac}`);
}

export function formatScaledBigInt(amount: bigint, scale: number): string {
  const isNegative = amount < 0n;
  const abs = isNegative ? -amount : amount;
  const digits = abs.toString().padStart(scale + 1, '0');
  const whole = digits.slice(0, digits.length - scale);
  const fracRaw = digits.slice(digits.length - scale);
  const fracTrimmed = fracRaw.replace(/0+$/, '');
  const prefix = isNegative ? '-' : '';
  return fracTrimmed.length > 0 ? `${prefix}${whole}.${fracTrimmed}` : `${prefix}${whole}`;
}

function validateWorkloadCounts(workload: {
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
}): void {
  if (!Number.isInteger(workload.monthlyRequests) || workload.monthlyRequests < 1) {
    throw new Error('monthlyRequests must be a positive integer.');
  }
  if (!Number.isInteger(workload.avgInputTokens) || workload.avgInputTokens < 0) {
    throw new Error('avgInputTokens must be a non-negative integer.');
  }
  if (!Number.isInteger(workload.avgOutputTokens) || workload.avgOutputTokens < 0) {
    throw new Error('avgOutputTokens must be a non-negative integer.');
  }
}

interface InternalCostResult {
  breakdown: CostBreakdown;
  appliedRates: EffectiveModelRates;
  monthlyTotalPicodollars: bigint;
  annualTotalPicodollars: bigint;
}

export function resolveEffectiveRates(
  model: ModelPricingEntry,
  avgInputTokens: number
): EffectiveModelRates | null {
  if (
    model.availabilityStatus !== 'available' ||
    model.inputPricePerMillion === null ||
    model.outputPricePerMillion === null
  ) {
    return null;
  }

  const conditions: string[] = [];
  if (model.pricingConditionWarning) {
    conditions.push(model.pricingConditionWarning);
  }
  if (model.scheduledPriceChange) {
    conditions.push(
      `Scheduled update (${model.scheduledPriceChange.effectiveDate}): ${model.scheduledPriceChange.note}`
    );
  }

  if (
    model.conditionalInputTier &&
    avgInputTokens > model.conditionalInputTier.thresholdInputTokens
  ) {
    const tier = model.conditionalInputTier;
    conditions.unshift(
      `${tier.label} applies (${avgInputTokens.toLocaleString('en-US')} avg input tokens > ${tier.thresholdInputTokens.toLocaleString('en-US')}): billing $${tier.inputPricePerMillion}/1M input and $${tier.outputPricePerMillion}/1M output.`
    );
    return {
      inputPricePerMillion: tier.inputPricePerMillion,
      outputPricePerMillion: tier.outputPricePerMillion,
      cachedInputPricePerMillion: tier.cachedInputPricePerMillion,
      tierLabel: tier.label,
      isConditionalTierApplied: true,
      conditions,
    };
  }

  return {
    inputPricePerMillion: model.inputPricePerMillion,
    outputPricePerMillion: model.outputPricePerMillion,
    cachedInputPricePerMillion: model.cachedInputPricePerMillion,
    tierLabel: null,
    isConditionalTierApplied: false,
    conditions,
  };
}

function computeModelCostInternal(
  workload: {
    monthlyRequests: number;
    avgInputTokens: number;
    avgOutputTokens: number;
  },
  model: ModelPricingEntry
): InternalCostResult | null {
  validateWorkloadCounts(workload);

  const appliedRates = resolveEffectiveRates(model, workload.avgInputTokens);
  if (!appliedRates) {
    return null;
  }

  const requests = BigInt(workload.monthlyRequests);
  const avgInput = BigInt(workload.avgInputTokens);
  const avgOutput = BigInt(workload.avgOutputTokens);

  const monthlyInputTokens = requests * avgInput;
  const monthlyOutputTokens = requests * avgOutput;

  const inputPriceMicros = scaleDecimalToBigInt(
    appliedRates.inputPricePerMillion,
    PRICE_MICRO_SCALE
  );
  const outputPriceMicros = scaleDecimalToBigInt(
    appliedRates.outputPricePerMillion,
    PRICE_MICRO_SCALE
  );

  const monthlyInputPicodollars = monthlyInputTokens * inputPriceMicros;
  const monthlyOutputPicodollars = monthlyOutputTokens * outputPriceMicros;
  const monthlyTotalPicodollars = monthlyInputPicodollars + monthlyOutputPicodollars;
  const annualTotalPicodollars = monthlyTotalPicodollars * 12n;

  const monthlyInputCostExact = formatScaledBigInt(monthlyInputPicodollars, PICODOLLAR_SCALE);
  const monthlyOutputCostExact = formatScaledBigInt(monthlyOutputPicodollars, PICODOLLAR_SCALE);
  const monthlyTotalCostExact = formatScaledBigInt(monthlyTotalPicodollars, PICODOLLAR_SCALE);
  const annualProjectedCostExact = formatScaledBigInt(annualTotalPicodollars, PICODOLLAR_SCALE);

  return {
    monthlyTotalPicodollars,
    annualTotalPicodollars,
    appliedRates,
    breakdown: {
      monthlyInputTokens: monthlyInputTokens.toString(),
      monthlyOutputTokens: monthlyOutputTokens.toString(),
      monthlyInputCostExact,
      monthlyOutputCostExact,
      monthlyTotalCostExact,
      annualProjectedCostExact,
      monthlyInputCostUsd: Number(monthlyInputCostExact),
      monthlyOutputCostUsd: Number(monthlyOutputCostExact),
      monthlyTotalCostUsd: Number(monthlyTotalCostExact),
      annualProjectedCostUsd: Number(annualProjectedCostExact),
    },
  };
}

export function calculateWorkloadCost(
  workload: {
    monthlyRequests: number;
    avgInputTokens: number;
    avgOutputTokens: number;
  },
  model: ModelPricingEntry
): CostBreakdown | null {
  return computeModelCostInternal(workload, model)?.breakdown ?? null;
}

function checkContextCompatibility(
  model: ModelPricingEntry,
  avgInputTokens: number,
  avgOutputTokens: number
): ContextCompatibility {
  const requiredContextTokens = avgInputTokens + avgOutputTokens;

  if (model.contextWindowTokens === null) {
    return {
      requiredContextTokens,
      requiredOutputTokens: avgOutputTokens,
      isContextCompatible: false,
      warning: `${model.name} does not have a verified context window limit.`,
    };
  }

  if (requiredContextTokens > model.contextWindowTokens) {
    return {
      requiredContextTokens,
      requiredOutputTokens: avgOutputTokens,
      isContextCompatible: false,
      warning: `Combined per-request footprint (${requiredContextTokens.toLocaleString()} tokens) exceeds ${model.name}'s ${model.contextWindowTokens.toLocaleString()}-token context window.`,
    };
  }

  if (
    model.maxInputTokens !== undefined &&
    model.maxInputTokens !== null &&
    avgInputTokens > model.maxInputTokens
  ) {
    return {
      requiredContextTokens,
      requiredOutputTokens: avgOutputTokens,
      isContextCompatible: false,
      warning: `Average input tokens (${avgInputTokens.toLocaleString()}) exceed ${model.name}'s ${model.maxInputTokens.toLocaleString()}-token maximum input limit.`,
    };
  }

  if (model.maxOutputTokens !== null && avgOutputTokens > model.maxOutputTokens) {
    return {
      requiredContextTokens,
      requiredOutputTokens: avgOutputTokens,
      isContextCompatible: false,
      warning: `Average output tokens (${avgOutputTokens.toLocaleString()}) exceed ${model.name}'s ${model.maxOutputTokens.toLocaleString()}-token output limit.`,
    };
  }

  return {
    requiredContextTokens,
    requiredOutputTokens: avgOutputTokens,
    isContextCompatible: true,
    warning: null,
  };
}

function computeSavingsPercentage(
  currentPicodollars: bigint,
  candidatePicodollars: bigint
): number {
  if (currentPicodollars <= 0n) {
    return 0;
  }
  const savingsPicodollars = currentPicodollars - candidatePicodollars;
  // Scale by 10,000 for 2 decimal places (basis points of percentage)
  const scaledPct = (savingsPicodollars * 10_000n) / currentPicodollars;
  return Number(scaledPct) / 100;
}

export function analyzeWorkload(
  workload: WorkloadCostInput,
  catalog: ModelPricingEntry[] = MODEL_CATALOG
): WorkloadAnalysisResult {
  validateWorkloadCounts(workload);

  const currentModel =
    catalog.find(
      (model) => model.providerId === workload.providerId && model.id === workload.modelId
    ) ??
    findModelByProviderAndId(workload.providerId, workload.modelId) ??
    null;

  const emptySummary = {
    missingPricing: 0,
    unavailableOrRetired: 0,
    contextIncompatible: 0,
    tierIneligible: 0,
    notCheaper: 0,
  };

  if (!currentModel) {
    return {
      status: 'invalid_model',
      reason: `Model "${workload.modelId}" under provider "${workload.providerId}" is not in the active catalog.`,
      workload,
      currentModel: null,
      currentCost: null,
      contextCompatibility: null,
      candidates: [],
      noAlternativesReason: 'Select a valid active model before running cost comparisons.',
      exclusionSummary: emptySummary,
    };
  }

  const contextCompatibility = checkContextCompatibility(
    currentModel,
    workload.avgInputTokens,
    workload.avgOutputTokens
  );

  if (
    currentModel.availabilityStatus === 'retired' ||
    currentModel.availabilityStatus === 'unavailable'
  ) {
    return {
      status: 'invalid_model',
      reason: `${currentModel.name} is ${currentModel.availabilityStatus} and cannot be used for active cost comparisons.`,
      workload,
      currentModel,
      currentCost: null,
      contextCompatibility,
      candidates: [],
      noAlternativesReason:
        'The selected model is retired or unavailable. Choose an active model from the catalog.',
      exclusionSummary: emptySummary,
    };
  }

  const currentCostResult = computeModelCostInternal(workload, currentModel);
  if (!currentCostResult) {
    return {
      status: 'pricing_unavailable',
      reason: `Standard paid API pricing is unavailable for ${currentModel.name} (${currentModel.pricingNotes}).`,
      workload,
      currentModel,
      currentCost: null,
      contextCompatibility,
      candidates: [],
      noAlternativesReason:
        'Current model pricing is contact-sales-only or unverified, so deterministic baseline savings cannot be computed.',
      exclusionSummary: emptySummary,
    };
  }

  const eligibleTiers = getEligibleTiersForTask(workload.taskType);
  const exclusionSummary = { ...emptySummary };
  const candidates: CandidateRecommendation[] = [];

  for (const candidate of catalog) {
    if (candidate.providerId === currentModel.providerId && candidate.id === currentModel.id) {
      continue;
    }

    if (
      candidate.availabilityStatus === 'retired' ||
      candidate.availabilityStatus === 'unavailable'
    ) {
      exclusionSummary.unavailableOrRetired += 1;
      continue;
    }

    if (
      candidate.availabilityStatus === 'contact_sales' ||
      candidate.inputPricePerMillion === null ||
      candidate.outputPricePerMillion === null
    ) {
      exclusionSummary.missingPricing += 1;
      continue;
    }

    if (!eligibleTiers.includes(candidate.tier)) {
      exclusionSummary.tierIneligible += 1;
      continue;
    }

    const candidateCompatibility = checkContextCompatibility(
      candidate,
      workload.avgInputTokens,
      workload.avgOutputTokens
    );
    if (!candidateCompatibility.isContextCompatible) {
      exclusionSummary.contextIncompatible += 1;
      continue;
    }

    const candidateCostResult = computeModelCostInternal(workload, candidate);
    if (!candidateCostResult) {
      exclusionSummary.missingPricing += 1;
      continue;
    }

    if (candidateCostResult.monthlyTotalPicodollars >= currentCostResult.monthlyTotalPicodollars) {
      exclusionSummary.notCheaper += 1;
      continue;
    }

    const monthlySavingsPicodollars =
      currentCostResult.monthlyTotalPicodollars - candidateCostResult.monthlyTotalPicodollars;
    const annualSavingsPicodollars = monthlySavingsPicodollars * 12n;

    const monthlySavingsExact = formatScaledBigInt(monthlySavingsPicodollars, PICODOLLAR_SCALE);
    const annualSavingsExact = formatScaledBigInt(annualSavingsPicodollars, PICODOLLAR_SCALE);

    candidates.push({
      model: candidate,
      cost: candidateCostResult.breakdown,
      appliedRates: candidateCostResult.appliedRates,
      monthlySavingsExact,
      annualSavingsExact,
      monthlySavingsUsd: Number(monthlySavingsExact),
      annualSavingsUsd: Number(annualSavingsExact),
      savingsPercentage: computeSavingsPercentage(
        currentCostResult.monthlyTotalPicodollars,
        candidateCostResult.monthlyTotalPicodollars
      ),
      recommendationLabel:
        'Cost-based candidate — evaluate output quality on your prompts before switching.',
    });
  }

  candidates.sort((a, b) => {
    const costDiff = a.cost.monthlyTotalCostUsd - b.cost.monthlyTotalCostUsd;
    if (costDiff !== 0) {
      return costDiff;
    }
    return a.model.name.localeCompare(b.model.name);
  });

  let noAlternativesReason: string | null = null;
  if (candidates.length === 0) {
    if (currentCostResult.monthlyTotalPicodollars === 0n) {
      noAlternativesReason =
        'Monthly total cost is $0.00 because both token volume and output tokens produce zero billable spend.';
    } else if (exclusionSummary.contextIncompatible > 0 && exclusionSummary.notCheaper === 0) {
      noAlternativesReason =
        'No active, priced alternative model meets the required context window and task tier constraints at a lower cost.';
    } else {
      noAlternativesReason =
        'No eligible verified model in the catalog has a lower monthly cost for your task tier and context window.';
    }
  }

  return {
    status: 'ok',
    reason: null,
    workload,
    currentModel,
    currentCost: currentCostResult.breakdown,
    appliedCurrentRates: currentCostResult.appliedRates,
    pricingConditions: currentCostResult.appliedRates.conditions,
    contextCompatibility,
    candidates,
    noAlternativesReason,
    exclusionSummary,
  };
}
