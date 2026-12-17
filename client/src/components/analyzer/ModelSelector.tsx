import { Check, Info } from 'lucide-react';
import { getModelsForProvider, getProviderById } from '../../data/modelCatalog';
import {
  formatContextWindow,
  formatRatePerMillion,
  formatTierLabel,
} from '../../utils/formatCurrency';

interface ModelSelectorProps {
  selectedProviderId: string;
  selectedModelId: string;
  onSelect: (modelId: string) => void;
  error?: string;
}

export function ModelSelector({
  selectedProviderId,
  selectedModelId,
  onSelect,
  error,
}: ModelSelectorProps) {
  const provider = getProviderById(selectedProviderId);
  const models = getModelsForProvider(selectedProviderId);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span id="model-selector-label" className="block text-sm font-medium text-charcoal">
          Model
          <span className="ml-1 text-accent-dark" aria-hidden="true">
            *
          </span>
        </span>
        {provider && (
          <a
            href={provider.pricingSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-accent-dark underline-offset-2 hover:underline"
          >
            Official pricing source (verified {provider.lastVerifiedDate})
          </a>
        )}
      </div>

      {!provider ? (
        <div
          id="model-selector-empty"
          className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-dashed border-border bg-canvas px-4 py-5 text-sm text-ink-muted"
        >
          <Info className="h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
          <span>Select a provider above to view its configured models.</span>
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-labelledby="model-selector-label"
          aria-describedby={error ? 'model-selector-error' : undefined}
          className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {models.map((model) => {
            const isSelected = selectedModelId === model.id;
            const hasVerifiedPrice =
              model.availabilityStatus === 'available' &&
              model.inputPricePerMillion !== null &&
              model.outputPricePerMillion !== null;

            return (
              <button
                key={model.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelect(model.id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? 'border-accent bg-accent/8 ring-1 ring-accent'
                    : 'border-border bg-canvas hover:border-slate-300 hover:bg-surface'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div>
                    <span className="block text-sm font-semibold text-charcoal">{model.name}</span>
                    <span className="mt-0.5 block font-mono text-xs text-ink-subtle">
                      {model.apiModelId}
                    </span>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-accent bg-accent text-white'
                        : 'border-border bg-surface text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-charcoal">
                    {formatTierLabel(model.tier)}
                  </span>
                  <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                    {formatContextWindow(model.contextWindowTokens)}
                  </span>
                  {hasVerifiedPrice ? (
                    <span className="rounded-md border border-accent/25 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-medium text-accent-dark">
                      {formatRatePerMillion(model.inputPricePerMillion)} in ·{' '}
                      {formatRatePerMillion(model.outputPricePerMillion)} out / 1M
                    </span>
                  ) : (
                    <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                      Contact Sales (Pricing unavailable)
                    </span>
                  )}
                </div>

                <p className="mt-2 text-[11px] leading-relaxed text-ink-subtle">
                  {model.pricingNotes}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p id="model-selector-error" role="alert" className="mt-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
