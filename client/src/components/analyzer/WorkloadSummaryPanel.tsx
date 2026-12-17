import { Calculator, Pencil } from 'lucide-react';
import {
  findModelByProviderAndId,
  getProviderById,
  getTaskTypeLabel,
} from '../../data/modelCatalog';
import type { WorkloadFormInput } from '../../schemas/workloadSchema';
import { formatRatePerMillion } from '../../utils/formatCurrency';

interface WorkloadSummaryPanelProps {
  values: WorkloadFormInput;
  onEdit: () => void;
}

function formatWholeNumber(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return 'Not set';
  }
  return Number(trimmed).toLocaleString('en-US');
}

export function WorkloadSummaryPanel({ values, onEdit }: WorkloadSummaryPanelProps) {
  const provider = getProviderById(values.providerId);
  const model = values.providerId
    ? findModelByProviderAndId(values.providerId, values.modelId)
    : undefined;
  const taskLabel = getTaskTypeLabel(values.taskType);

  const summaryRows = [
    { label: 'Selected provider', value: provider?.name ?? 'Not selected' },
    { label: 'Selected model', value: model?.name ?? 'Not selected' },
    { label: 'Task type', value: taskLabel ?? 'Not selected' },
    { label: 'Monthly requests', value: formatWholeNumber(values.monthlyRequests) },
    { label: 'Input tokens / req', value: formatWholeNumber(values.avgInputTokens) },
    { label: 'Output tokens / req', value: formatWholeNumber(values.avgOutputTokens) },
  ];

  return (
    <aside aria-labelledby="workload-summary-heading" className="space-y-5 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 id="workload-summary-heading" className="text-base font-semibold text-charcoal">
              Workload Summary
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">Review your configured inputs</p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-canvas-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Pencil className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            Edit
          </button>
        </div>

        <dl className="mt-4 divide-y divide-border/80">
          {summaryRows.map((row) => {
            const isMissing = row.value === 'Not selected' || row.value === 'Not set';
            return (
              <div key={row.label} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="text-ink-muted">{row.label}</dt>
                <dd
                  className={`font-medium ${
                    isMissing ? 'text-ink-subtle' : 'font-mono text-charcoal'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>

        {model && (
          <div className="mt-4 rounded-xl border border-border bg-canvas p-3.5 text-xs">
            <p className="font-medium text-charcoal">Verified Model Rate</p>
            {model.inputPricePerMillion !== null && model.outputPricePerMillion !== null ? (
              <p className="mt-1 font-mono text-ink-muted">
                {formatRatePerMillion(model.inputPricePerMillion)} / 1M input &bull;{' '}
                {formatRatePerMillion(model.outputPricePerMillion)} / 1M output
              </p>
            ) : (
              <p className="mt-1 text-amber-800">
                Contact Sales / enterprise pricing only (automated cost calculation unavailable).
              </p>
            )}
          </div>
        )}

        {values.description.trim() && (
          <div className="mt-4 rounded-xl border border-border bg-canvas p-3.5">
            <p className="text-xs font-medium text-charcoal">Workload description</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {values.description.trim()}
            </p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-canvas-subtle/60 p-5 text-xs leading-relaxed text-ink-muted">
        <div className="flex items-start gap-2.5">
          <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
          <p>
            Click <span className="font-medium text-charcoal">Analyze My Workload</span> to compute
            exact monthly/annual spend from verified official rates and discover lower-cost
            candidates.
          </p>
        </div>
      </div>
    </aside>
  );
}
