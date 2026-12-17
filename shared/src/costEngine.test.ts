import { describe, expect, it } from 'vitest';
import {
  analyzeWorkload,
  calculateWorkloadCost,
  findModelByProviderAndId,
  MODEL_CATALOG,
  type ModelPricingEntry,
} from './index.js';

describe('Deterministic cost calculations', () => {
  it('calculates input cost, output cost, combined monthly cost, and annual projection accurately', () => {
    const model = findModelByProviderAndId('openai', 'gpt-6.3-astra')!;
    // 100,000 req * 1,500 in = 150M input tokens * $8/1M = $1,200.00
    // 100,000 req * 500 out = 50M output tokens * $40/1M = $2,000.00
    // Total = $3,200.00/mo, $38,400.00/yr
    const breakdown = calculateWorkloadCost(
      {
        monthlyRequests: 100_000,
        avgInputTokens: 1_500,
        avgOutputTokens: 500,
      },
      model
    );

    expect(breakdown).toEqual({
      monthlyInputTokens: '150000000',
      monthlyOutputTokens: '50000000',
      monthlyInputCostExact: '1200',
      monthlyOutputCostExact: '2000',
      monthlyTotalCostExact: '3200',
      annualProjectedCostExact: '38400',
      monthlyInputCostUsd: 1200,
      monthlyOutputCostUsd: 2000,
      monthlyTotalCostUsd: 3200,
      annualProjectedCostUsd: 38400,
    });
  });

  it('handles zero output tokens without errors', () => {
    const model = findModelByProviderAndId('openai', 'gpt-6-luna')!;
    // 2,000,000 req * 300 in = 600M * $0.10/1M = $60.00; 0 output = $0.00
    const breakdown = calculateWorkloadCost(
      {
        monthlyRequests: 2_000_000,
        avgInputTokens: 300,
        avgOutputTokens: 0,
      },
      model
    );

    expect(breakdown).toEqual({
      monthlyInputTokens: '600000000',
      monthlyOutputTokens: '0',
      monthlyInputCostExact: '60',
      monthlyOutputCostExact: '0',
      monthlyTotalCostExact: '60',
      annualProjectedCostExact: '720',
      monthlyInputCostUsd: 60,
      monthlyOutputCostUsd: 0,
      monthlyTotalCostUsd: 60,
      annualProjectedCostUsd: 720,
    });
  });

  it('handles large token volumes and avoids floating-point rounding drift', () => {
    const deepseekFlash = findModelByProviderAndId('deepseek', 'deepseek-flash')!;
    // 100,000,000 req * 10,000 in = 1T tokens = 1,000,000M * $0.30 = $300,000
    // 100,000,000 req * 2,000 out = 200B tokens = 200,000M * $1.20 = $240,000
    const largeResult = calculateWorkloadCost(
      {
        monthlyRequests: 100_000_000,
        avgInputTokens: 10_000,
        avgOutputTokens: 2_000,
      },
      deepseekFlash
    );

    expect(largeResult?.monthlyInputTokens).toBe('1000000000000');
    expect(largeResult?.monthlyOutputTokens).toBe('200000000000');
    expect(largeResult?.monthlyTotalCostUsd).toBe(540_000);
    expect(largeResult?.annualProjectedCostUsd).toBe(6_480_000);

    // Classic 0.1 + 0.2 IEEE-754 drift test: $0.10/1M in + $0.20/1M out for 1M tokens each
    const customModel: ModelPricingEntry = {
      ...deepseekFlash,
      id: 'decimal-test',
      inputPricePerMillion: 0.1,
      outputPricePerMillion: 0.2,
    };
    const decimalResult = calculateWorkloadCost(
      {
        monthlyRequests: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 1_000,
      },
      customModel
    );

    expect(decimalResult?.monthlyTotalCostExact).toBe('0.3');
    expect(decimalResult?.monthlyTotalCostUsd).toBe(0.3);
  });

  it('returns null for models with missing/contact-sales pricing', () => {
    const groqLlama = findModelByProviderAndId('groq', 'llama-3.3-70b-versatile')!;
    expect(groqLlama.inputPricePerMillion).toBeNull();
    expect(groqLlama.outputPricePerMillion).toBeNull();

    const result = calculateWorkloadCost(
      {
        monthlyRequests: 10_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 250,
      },
      groqLlama
    );
    expect(result).toBeNull();

    const analysis = analyzeWorkload({
      providerId: 'groq',
      modelId: 'llama-3.3-70b-versatile',
      taskType: 'customer_support',
      monthlyRequests: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 250,
    });
    expect(analysis.status).toBe('pricing_unavailable');
    expect(analysis.currentCost).toBeNull();
    expect(analysis.candidates).toEqual([]);
  });
});

describe('Model comparison and recommendation engine', () => {
  it('rejects invalid or retired models', () => {
    const unknownAnalysis = analyzeWorkload({
      providerId: 'openai',
      modelId: 'non-existent-model',
      taskType: 'customer_support',
      monthlyRequests: 10_000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
    });
    expect(unknownAnalysis.status).toBe('invalid_model');
    expect(unknownAnalysis.currentCost).toBeNull();

    const customCatalog: ModelPricingEntry[] = [
      {
        ...findModelByProviderAndId('openai', 'gpt-6.2-sol')!,
        id: 'retired-model',
        availabilityStatus: 'retired',
      },
      findModelByProviderAndId('openai', 'gpt-6-luna')!,
    ];

    const retiredSelected = analyzeWorkload(
      {
        providerId: 'openai',
        modelId: 'retired-model',
        taskType: 'customer_support',
        monthlyRequests: 10_000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
      },
      customCatalog
    );
    expect(retiredSelected.status).toBe('invalid_model');
    expect(retiredSelected.candidates).toEqual([]);

    // Ensure retired models are also never recommended as candidates
    const activeSelected = analyzeWorkload(
      {
        providerId: 'openai',
        modelId: 'gpt-6-luna',
        taskType: 'customer_support',
        monthlyRequests: 10_000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
      },
      [
        findModelByProviderAndId('openai', 'gpt-6-luna')!,
        {
          ...findModelByProviderAndId('openai', 'gpt-6-luna')!,
          id: 'retired-cheaper',
          inputPricePerMillion: 0.01,
          outputPricePerMillion: 0.01,
          availabilityStatus: 'retired',
        },
      ]
    );
    expect(activeSelected.candidates).toEqual([]);
    expect(activeSelected.exclusionSummary.unavailableOrRetired).toBe(1);
  });

  it('excludes context-window incompatible models and flags incompatible workloads', () => {
    // 200,000 + 10,000 = 210,000 tokens exceeds Groq 131,072 context window
    const analysis = analyzeWorkload({
      providerId: 'openai',
      modelId: 'gpt-6.3-astra',
      taskType: 'summarization',
      monthlyRequests: 1_000,
      avgInputTokens: 200_000,
      avgOutputTokens: 10_000,
    });

    expect(analysis.status).toBe('ok');
    expect(analysis.contextCompatibility?.isContextCompatible).toBe(true);
    expect(analysis.exclusionSummary.contextIncompatible).toBeGreaterThanOrEqual(2);
    expect(analysis.candidates.some((c) => c.model.providerId === 'groq')).toBe(false);

    // Workload exceeding 1.05M context window flags current model compatibility warning
    const oversizedAnalysis = analyzeWorkload({
      providerId: 'openai',
      modelId: 'gpt-6.3-astra',
      taskType: 'summarization',
      monthlyRequests: 100,
      avgInputTokens: 1_000_000,
      avgOutputTokens: 100_000,
    });
    expect(oversizedAnalysis.contextCompatibility?.isContextCompatible).toBe(false);
    expect(oversizedAnalysis.candidates).toEqual([]);
  });

  it('calculates cheaper alternatives, savings percentage, and rejects costlier models', () => {
    // gpt-6.2-sol ($2.00 / $10.00): 100,000 req * 1,000 in (100M) + 500 out (50M)
    // Current: 100 * $2 + 50 * $10 = $700.00/mo
    // gpt-6-luna ($0.10 / $0.50): 100 * $0.10 + 50 * $0.50 = $35.00/mo
    // Savings: $665.00/mo, $7,980.00/yr, 95.00%
    const analysis = analyzeWorkload({
      providerId: 'openai',
      modelId: 'gpt-6.2-sol',
      taskType: 'customer_support',
      monthlyRequests: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
    });

    expect(analysis.status).toBe('ok');
    expect(analysis.currentCost?.monthlyTotalCostUsd).toBe(700);
    expect(analysis.exclusionSummary.notCheaper).toBeGreaterThan(0);

    const lunaCandidate = analysis.candidates.find((c) => c.model.id === 'gpt-6-luna');
    expect(lunaCandidate).toBeDefined();
    expect(lunaCandidate?.cost.monthlyTotalCostUsd).toBe(35);
    expect(lunaCandidate?.monthlySavingsUsd).toBe(665);
    expect(lunaCandidate?.annualSavingsUsd).toBe(7980);
    expect(lunaCandidate?.savingsPercentage).toBe(95);

    // Every recommended candidate must strictly cost less than current monthly spend
    for (const candidate of analysis.candidates) {
      expect(candidate.cost.monthlyTotalCostUsd).toBeLessThan(700);
      expect(candidate.monthlySavingsUsd).toBeGreaterThan(0);
    }

    // More expensive model (gpt-6.3-astra) must never be recommended
    expect(analysis.candidates.some((c) => c.model.id === 'gpt-6.3-astra')).toBe(false);
  });

  it('returns empty candidates with clear explanation when no eligible alternative exists', () => {
    // mistral-small-latest ($0.15 / $0.60, mid-tier) is the cheapest flagship/mid-tier model;
    // small-tier models are excluded for research_and_reasoning.
    const analysis = analyzeWorkload(
      {
        providerId: 'mistral',
        modelId: 'mistral-small-latest',
        taskType: 'research_and_reasoning',
        monthlyRequests: 10_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 500,
      },
      MODEL_CATALOG
    );

    expect(analysis.status).toBe('ok');
    expect(analysis.candidates).toEqual([]);
    expect(analysis.noAlternativesReason).toBeTruthy();
    expect(analysis.exclusionSummary.tierIneligible).toBeGreaterThan(0);
  });
});

describe('Verified pricing catalog audit invariants', () => {
  it('ensures every catalog entry has official source metadata, verified date, and valid pricing rules', () => {
    expect(MODEL_CATALOG).toHaveLength(23);

    const seenKeys = new Set<string>();

    for (const model of MODEL_CATALOG) {
      const uniqueKey = `${model.providerId}:${model.id}`;
      expect(seenKeys.has(uniqueKey)).toBe(false);
      seenKeys.add(uniqueKey);

      expect(model.apiModelId.trim().length).toBeGreaterThan(0);
      expect(model.pricingSourceUrl).toMatch(/^https:\/\//);
      expect(model.lastVerifiedDate).toBe('2026-12-16');

      if (model.availabilityStatus === 'available') {
        expect(model.inputPricePerMillion).not.toBeNull();
        expect(model.outputPricePerMillion).not.toBeNull();
        expect(model.inputPricePerMillion!).toBeGreaterThan(0);
        expect(model.outputPricePerMillion!).toBeGreaterThan(0);
        expect(model.contextWindowTokens).not.toBeNull();
      } else {
        expect(model.inputPricePerMillion).toBeNull();
        expect(model.outputPricePerMillion).toBeNull();
      }
    }
  });

  it('reflects post-audit corrections for Gemini, Mistral, OpenAI, and Groq entries', () => {
    expect(findModelByProviderAndId('openai', 'gpt-5.4')).toBeUndefined();
    expect(findModelByProviderAndId('mistral', 'mistral-large-latest')).toBeUndefined();

    const mistralLarge = findModelByProviderAndId('mistral', 'mistral-large-4-0');
    expect(mistralLarge?.apiModelId).toBe('mistral-large-4-0');
    expect(findModelByProviderAndId('mistral', 'mistral-large')?.id).toBe('mistral-large-4-0');

    expect(
      findModelByProviderAndId('mistral', 'mistral-small-4-0-26-03')?.contextWindowTokens
    ).toBe(262_144);
    expect(findModelByProviderAndId('mistral', 'mistral-small-latest')?.id).toBe(
      'mistral-small-4-0-26-03'
    );
    expect(findModelByProviderAndId('mistral', 'ministral-3-8b-25-12')?.contextWindowTokens).toBe(
      262_144
    );
    expect(findModelByProviderAndId('mistral', 'ministral-3-3b-25-12')?.contextWindowTokens).toBe(
      262_144
    );

    const hydrogen = findModelByProviderAndId('google-gemini', 'gemini-4-hydrogen');
    expect(hydrogen?.inputPricePerMillion).toBe(1.5);
    expect(hydrogen?.outputPricePerMillion).toBe(7.5);
    expect(hydrogen?.cachedInputPricePerMillion).toBe(0.075);

    const neon = findModelByProviderAndId('google-gemini', 'gemini-4-neon');
    expect(neon?.inputPricePerMillion).toBe(3.0);
    expect(neon?.outputPricePerMillion).toBe(15.0);
    expect(neon?.cachedInputPricePerMillion).toBe(0.15);

    expect(
      findModelByProviderAndId('groq', 'openai/gpt-oss-120b')?.cachedInputPricePerMillion
    ).toBe(0.165);
    expect(findModelByProviderAndId('groq', 'openai/gpt-oss-20b')?.cachedInputPricePerMillion).toBe(
      0.085
    );
  });

  it('applies conditional prompt-length pricing tiers and max input limits accurately', () => {
    // Anthropic Claude Haiku 5.5 crosses 100K input tokens -> $0.50 / $2.50 instead of $0.10 / $0.50
    // 1,000 req * 120,000 in = 120M * $0.50 = $60; 1,000 req * 10,000 out = 10M * $2.50 = $25 => $85/mo
    const haikuLong = analyzeWorkload({
      providerId: 'anthropic',
      modelId: 'claude-haiku-5-5',
      taskType: 'summarization',
      monthlyRequests: 1_000,
      avgInputTokens: 120_000,
      avgOutputTokens: 10_000,
    });
    expect(haikuLong.currentCost?.monthlyTotalCostUsd).toBe(85);
    expect(haikuLong.appliedCurrentRates?.isConditionalTierApplied).toBe(true);
    expect(haikuLong.appliedCurrentRates?.inputPricePerMillion).toBe(0.5);
    expect(haikuLong.appliedCurrentRates?.outputPricePerMillion).toBe(2.5);
    expect(haikuLong.pricingConditions?.length).toBeGreaterThan(0);

    // OpenAI GPT-6.3 Astra crosses 272K input tokens -> Long-context $16 / $60
    // 100 req * 300,000 in = 30M * $16 = $480; 100 req * 10,000 out = 1M * $60 = $60 => $540/mo
    const astraLong = analyzeWorkload({
      providerId: 'openai',
      modelId: 'gpt-6.3-astra',
      taskType: 'research_and_reasoning',
      monthlyRequests: 100,
      avgInputTokens: 300_000,
      avgOutputTokens: 10_000,
    });
    expect(astraLong.currentCost?.monthlyTotalCostUsd).toBe(540);
    expect(astraLong.appliedCurrentRates?.isConditionalTierApplied).toBe(true);
    expect(astraLong.appliedCurrentRates?.inputPricePerMillion).toBe(16);
    expect(astraLong.appliedCurrentRates?.outputPricePerMillion).toBe(60);

    // OpenAI maxInputTokens is 922,000 even though contextWindowTokens is 1,050,000
    const overMaxInput = analyzeWorkload({
      providerId: 'openai',
      modelId: 'gpt-6.3-astra',
      taskType: 'research_and_reasoning',
      monthlyRequests: 10,
      avgInputTokens: 950_000,
      avgOutputTokens: 5_000,
    });
    expect(overMaxInput.contextCompatibility?.isContextCompatible).toBe(false);
    expect(overMaxInput.contextCompatibility?.warning).toContain('922,000');

    // DeepSeek surfaces time-of-day Peak vs Off-Peak warning explicitly
    const deepseekPeak = analyzeWorkload({
      providerId: 'deepseek',
      modelId: 'deepseek-flash',
      taskType: 'summarization',
      monthlyRequests: 1_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
    });
    expect(deepseekPeak.pricingConditions?.some((note) => note.includes('Off-Peak'))).toBe(true);
  });
});
