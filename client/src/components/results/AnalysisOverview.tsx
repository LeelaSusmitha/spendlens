import { AlertCircle, ExternalLink, TrendingDown } from 'lucide-react';
import { VERIFIED_PRICING_DATE, type WorkloadAnalysisResult } from '../../data/modelCatalog';
import { formatUsd } from '../../utils/formatCurrency';
import { CandidateList } from './CandidateList';
import { CostBreakdownCard } from './CostBreakdownCard';
import { CostComparisonChart } from './CostComparisonChart';

interface AnalysisOverviewProps {
  analysis: WorkloadAnalysisResult;
}

export function AnalysisOverview({ analysis }: AnalysisOverviewProps) {
  if (analysis.status !== 'ok' || !analysis.currentCost || !analysis.currentModel) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold">
              Standard Token Pricing Unavailable for Selected Model
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed">
              {analysis.reason ?? analysis.noAlternativesReason}
            </p>
            {analysis.currentModel && (
              <p className="mt-3 text-xs">
                Official source:{' '}
                <a
                  href={analysis.currentModel.pricingSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium underline"
                >
                  {analysis.currentModel.pricingSourceUrl}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>{' '}
                (verified {analysis.currentModel.lastVerifiedDate})
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  const topCandidate = analysis.candidates[0] ?? null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <p className="text-xs font-medium text-ink-muted">Current Monthly Spend</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-charcoal">
            {formatUsd(analysis.currentCost.monthlyTotalCostUsd)}
          </p>
          <p className="mt-1.5 text-xs text-ink-subtle">
            Input: {formatUsd(analysis.currentCost.monthlyInputCostUsd)} &bull; Output:{' '}
            {formatUsd(analysis.currentCost.monthlyOutputCostUsd)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <p className="text-xs font-medium text-ink-muted">Projected Annual Spend</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-charcoal">
            {formatUsd(analysis.currentCost.annualProjectedCostUsd)}
          </p>
          <p className="mt-1.5 text-xs text-ink-subtle">Calculated as monthly total &times; 12</p>
        </div>

        <div className="rounded-2xl border border-charcoal-border bg-charcoal p-6 text-canvas shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-300">Top Candidate Savings</p>
            <TrendingDown className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
          </div>
          {topCandidate ? (
            <>
              <p className="mt-2 font-mono text-3xl font-semibold text-accent-emerald">
                {formatUsd(topCandidate.monthlySavingsUsd)}/mo
              </p>
              <p className="mt-1.5 text-xs text-slate-300">
                {formatUsd(topCandidate.annualSavingsUsd)}/yr (
                {topCandidate.savingsPercentage.toFixed(2)}% off) with {topCandidate.model.name}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-200">
                No lower-cost tier
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Already on the lowest-cost eligible option
              </p>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <CostBreakdownCard
            model={analysis.currentModel}
            cost={analysis.currentCost}
            appliedRates={analysis.appliedCurrentRates}
            pricingConditions={analysis.pricingConditions}
            contextCompatibility={analysis.contextCompatibility}
          />
        </div>
        <div className="lg:col-span-6">
          <CostComparisonChart
            currentModel={analysis.currentModel}
            currentCost={analysis.currentCost}
            candidates={analysis.candidates}
          />
        </div>
      </div>

      <CandidateList
        currentProviderId={analysis.currentModel.providerId}
        candidates={analysis.candidates}
        noAlternativesReason={analysis.noAlternativesReason}
      />

      <section
        aria-labelledby="pricing-verification-heading"
        className="rounded-2xl border border-border bg-canvas-subtle/70 p-5 text-xs text-ink-muted"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="pricing-verification-heading" className="text-sm font-semibold text-charcoal">
              Pricing Source &amp; Verification
            </h2>
            <p className="mt-1">
              Default comparison uses standard paid API token rates verified on{' '}
              <span className="font-mono font-medium text-charcoal">{VERIFIED_PRICING_DATE}</span>.
            </p>
          </div>
          <a
            href={analysis.currentModel.pricingSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-charcoal hover:bg-canvas"
          >
            Official {analysis.currentModel.providerName} Pricing Docs
            <ExternalLink className="h-3.5 w-3.5 text-accent-dark" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
