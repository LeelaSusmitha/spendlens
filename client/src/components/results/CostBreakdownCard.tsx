import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type {
  ContextCompatibility,
  CostBreakdown,
  EffectiveModelRates,
  ModelPricingEntry,
} from '../../data/modelCatalog';
import { formatRatePerMillion, formatUsd } from '../../utils/formatCurrency';

interface CostBreakdownCardProps {
  model: ModelPricingEntry;
  cost: CostBreakdown;
  appliedRates?: EffectiveModelRates | null;
  pricingConditions?: string[];
  contextCompatibility: ContextCompatibility | null;
}

export function CostBreakdownCard({
  model,
  cost,
  appliedRates,
  pricingConditions,
  contextCompatibility,
}: CostBreakdownCardProps) {
  const inputTokensNum = Number(cost.monthlyInputTokens);
  const outputTokensNum = Number(cost.monthlyOutputTokens);
  const effectiveInputRate = appliedRates?.inputPricePerMillion ?? model.inputPricePerMillion;
  const effectiveOutputRate = appliedRates?.outputPricePerMillion ?? model.outputPricePerMillion;
  const conditionsToShow =
    pricingConditions && pricingConditions.length > 0
      ? pricingConditions
      : (appliedRates?.conditions ??
        (model.pricingConditionWarning ? [model.pricingConditionWarning] : []));

  return (
    <section
      aria-labelledby="cost-breakdown-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 id="cost-breakdown-heading" className="text-base font-semibold text-charcoal">
            Input / Output Cost Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Deterministic calculation for {model.providerName} {model.name} (
            <span className="font-mono">{model.apiModelId}</span>)
          </p>
        </div>
        <span className="rounded-md border border-border bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted">
          Verified {model.lastVerifiedDate}
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-ink-subtle">
              <th className="pb-2.5 font-medium">Component</th>
              <th className="pb-2.5 font-medium">Monthly Tokens</th>
              <th className="pb-2.5 font-medium">Rate / 1M</th>
              <th className="pb-2.5 text-right font-medium">Monthly Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            <tr>
              <td className="py-3 font-medium text-charcoal">Input tokens</td>
              <td className="py-3 font-mono text-ink-muted">
                {inputTokensNum.toLocaleString('en-US')}
              </td>
              <td className="py-3 font-mono text-ink-muted">
                {formatRatePerMillion(effectiveInputRate)}
              </td>
              <td className="py-3 text-right font-mono font-medium text-charcoal">
                {formatUsd(cost.monthlyInputCostUsd)}
              </td>
            </tr>
            <tr>
              <td className="py-3 font-medium text-charcoal">Output tokens</td>
              <td className="py-3 font-mono text-ink-muted">
                {outputTokensNum.toLocaleString('en-US')}
              </td>
              <td className="py-3 font-mono text-ink-muted">
                {formatRatePerMillion(effectiveOutputRate)}
              </td>
              <td className="py-3 text-right font-mono font-medium text-charcoal">
                {formatUsd(cost.monthlyOutputCostUsd)}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-t border-border bg-canvas/70">
              <td className="px-2 py-3 font-semibold text-charcoal" colSpan={3}>
                Total Monthly Cost
              </td>
              <td className="px-2 py-3 text-right font-mono font-semibold text-charcoal">
                {formatUsd(cost.monthlyTotalCostUsd)}
              </td>
            </tr>
            <tr>
              <td className="px-2 pt-3 font-semibold text-charcoal" colSpan={3}>
                Projected Annual Cost (Monthly &times; 12)
              </td>
              <td className="px-2 pt-3 text-right font-mono font-semibold text-accent-dark">
                {formatUsd(cost.annualProjectedCostUsd)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {contextCompatibility && (
        <div
          className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            contextCompatibility.isContextCompatible
              ? 'border-accent/25 bg-accent/8 text-charcoal'
              : 'border-amber-300 bg-amber-50 text-amber-900'
          }`}
        >
          {contextCompatibility.isContextCompatible ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          )}
          <div>
            {contextCompatibility.isContextCompatible ? (
              <p>
                Per-request footprint (
                <span className="font-mono font-medium">
                  {contextCompatibility.requiredContextTokens.toLocaleString('en-US')} tokens
                </span>
                ) fits within {model.name}&apos;s{' '}
                <span className="font-mono font-medium">
                  {model.contextWindowTokens?.toLocaleString('en-US')}-token
                </span>{' '}
                context window.
              </p>
            ) : (
              <p>{contextCompatibility.warning}</p>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2 text-xs text-ink-muted">
        {appliedRates?.tierLabel && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 font-medium text-amber-900">
            Applied pricing tier: {appliedRates.tierLabel}
          </p>
        )}
        <p>
          <span className="font-medium text-charcoal">Pricing notes:</span> {model.pricingNotes}
        </p>
        {conditionsToShow.length > 0 && (
          <div className="rounded-lg border border-border bg-canvas px-3 py-2">
            <p className="font-medium text-charcoal">Conditional &amp; non-universal terms:</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {conditionsToShow.map((condition) => (
                <li key={condition}>{condition}</li>
              ))}
            </ul>
          </div>
        )}
        {model.scheduledPriceChange && (
          <p className="font-medium text-amber-800">
            Scheduled update ({model.scheduledPriceChange.effectiveDate}):{' '}
            {model.scheduledPriceChange.note}
          </p>
        )}
      </div>
    </section>
  );
}
