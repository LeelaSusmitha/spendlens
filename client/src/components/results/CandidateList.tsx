import { ExternalLink, Info, TrendingDown } from 'lucide-react';
import { useState } from 'react';
import type { CandidateRecommendation, ProviderId } from '../../data/modelCatalog';
import {
  formatContextWindow,
  formatRatePerMillion,
  formatTierLabel,
  formatUsd,
} from '../../utils/formatCurrency';

interface CandidateListProps {
  currentProviderId: ProviderId;
  candidates: CandidateRecommendation[];
  noAlternativesReason: string | null;
}

export function CandidateList({
  currentProviderId,
  candidates,
  noAlternativesReason,
}: CandidateListProps) {
  const [providerFilter, setProviderFilter] = useState<'all' | 'same'>('all');

  const visibleCandidates =
    providerFilter === 'same'
      ? candidates.filter((item) => item.model.providerId === currentProviderId)
      : candidates;

  return (
    <section
      aria-labelledby="recommended-alternatives-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2
            id="recommended-alternatives-heading"
            className="text-base font-semibold text-charcoal"
          >
            Recommended Lower-Cost Candidates
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Cost-based candidates filtered by availability, verified pricing, task tier, and context
            window
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter candidate providers"
          className="inline-flex rounded-lg border border-border bg-canvas p-1 text-xs"
        >
          <button
            type="button"
            onClick={() => setProviderFilter('all')}
            aria-pressed={providerFilter === 'all'}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              providerFilter === 'all'
                ? 'bg-charcoal text-canvas'
                : 'text-ink-muted hover:text-charcoal'
            }`}
          >
            All providers ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setProviderFilter('same')}
            aria-pressed={providerFilter === 'same'}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              providerFilter === 'same'
                ? 'bg-charcoal text-canvas'
                : 'text-ink-muted hover:text-charcoal'
            }`}
          >
            Same provider only
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-canvas p-3.5 text-xs text-ink-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
        <p>
          These recommendations are{' '}
          <span className="font-medium text-charcoal">cost-based candidates</span> only, not
          guaranteed quality-equivalent replacements. Evaluate output accuracy, latency, and
          tool-calling behavior on your prompts before migrating traffic.
        </p>
      </div>

      {visibleCandidates.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-canvas px-5 py-8 text-center">
          <p className="text-sm font-medium text-charcoal">No lower-cost alternatives found</p>
          <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-ink-muted">
            {providerFilter === 'same' && candidates.length > 0
              ? 'No lower-cost candidate exists within the selected provider under the current task tier and context constraints. Switch to "All providers" to view cross-provider candidates.'
              : (noAlternativesReason ??
                'No active, verified model in the catalog lowers monthly cost while meeting your workload constraints.')}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3.5">
          {visibleCandidates.map((candidate) => (
            <article
              key={`${candidate.model.providerId}:${candidate.model.id}`}
              className="rounded-xl border border-border bg-canvas p-4 transition-colors hover:border-accent/40 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-charcoal px-2 py-0.5 text-[11px] font-medium text-canvas">
                      {candidate.model.providerName}
                    </span>
                    <h3 className="text-base font-semibold text-charcoal">
                      {candidate.model.name}
                    </h3>
                    <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      {formatTierLabel(candidate.model.tier)}
                    </span>
                    <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                      {formatContextWindow(candidate.model.contextWindowTokens)}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-ink-subtle">
                    {candidate.model.apiModelId} &bull;{' '}
                    {formatRatePerMillion(
                      candidate.appliedRates?.inputPricePerMillion ??
                        candidate.model.inputPricePerMillion
                    )}{' '}
                    in /{' '}
                    {formatRatePerMillion(
                      candidate.appliedRates?.outputPricePerMillion ??
                        candidate.model.outputPricePerMillion
                    )}{' '}
                    out per 1M
                    {candidate.appliedRates?.tierLabel
                      ? ` (${candidate.appliedRates.tierLabel})`
                      : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 rounded-lg border border-accent/25 bg-accent/10 px-3 py-1.5 text-accent-dark">
                  <TrendingDown className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono text-sm font-semibold">
                    {candidate.savingsPercentage.toFixed(2)}% lower cost
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border/80 pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-ink-subtle">Alternative Monthly Cost</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-charcoal">
                    {formatUsd(candidate.cost.monthlyTotalCostUsd)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-subtle">Monthly Savings</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-accent-dark">
                    {formatUsd(candidate.monthlySavingsUsd)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-subtle">Annual Savings</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-accent-dark">
                    {formatUsd(candidate.annualSavingsUsd)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-subtle">
                <span>{candidate.model.pricingNotes}</span>
                <a
                  href={candidate.model.pricingSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-accent-dark hover:underline"
                >
                  Source ({candidate.model.lastVerifiedDate})
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
