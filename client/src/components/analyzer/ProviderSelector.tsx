import { Check } from 'lucide-react';
import { getModelsForProvider, PROVIDER_CATALOG, type ProviderId } from '../../data/modelCatalog';

interface ProviderSelectorProps {
  selectedProviderId: string;
  onSelect: (providerId: ProviderId) => void;
  error?: string;
}

export function ProviderSelector({ selectedProviderId, onSelect, error }: ProviderSelectorProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span id="provider-selector-label" className="block text-sm font-medium text-charcoal">
          Provider
          <span className="ml-1 text-accent-dark" aria-hidden="true">
            *
          </span>
        </span>
        <span className="text-xs text-ink-subtle">Select one of 6 supported providers</span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="provider-selector-label"
        aria-describedby={error ? 'provider-selector-error' : undefined}
        className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {PROVIDER_CATALOG.map((provider) => {
          const isSelected = selectedProviderId === provider.id;
          const modelCount = getModelsForProvider(provider.id).length;

          return (
            <button
              key={provider.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(provider.id)}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected
                  ? 'border-accent bg-accent/8 ring-1 ring-accent'
                  : 'border-border bg-canvas hover:border-slate-300 hover:bg-surface'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div>
                  <span className="block text-sm font-semibold text-charcoal">{provider.name}</span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {provider.shortDescription}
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

              <span className="mt-3 inline-flex font-mono text-[11px] text-ink-subtle">
                {modelCount} models configured
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p
          id="provider-selector-error"
          role="alert"
          className="mt-2 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
