import { ArrowRight } from 'lucide-react';
import type { FormEvent, RefObject } from 'react';
import { TASK_TYPE_OPTIONS, type ProviderId } from '../../data/modelCatalog';
import type { WorkloadFieldErrors, WorkloadFormInput } from '../../schemas/workloadSchema';
import { FormField } from '../ui/FormField';
import { ModelSelector } from './ModelSelector';
import { ProviderSelector } from './ProviderSelector';

interface WorkloadFormProps {
  values: WorkloadFormInput;
  errors: WorkloadFieldErrors;
  formRef?: RefObject<HTMLFormElement | null>;
  onChange: <K extends keyof WorkloadFormInput>(field: K, value: WorkloadFormInput[K]) => void;
  onSelectProvider: (providerId: ProviderId) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none';

export function WorkloadForm({
  values,
  errors,
  formRef,
  onChange,
  onSelectProvider,
  onSubmit,
}: WorkloadFormProps) {
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="workload-config-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
    >
      <div className="border-b border-border pb-4">
        <h2 id="workload-config-heading" className="text-lg font-semibold text-charcoal">
          Workload Configuration
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Specify your current provider, model, task profile, and monthly token volume.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <ProviderSelector
          selectedProviderId={values.providerId}
          onSelect={onSelectProvider}
          error={errors.providerId}
        />

        <ModelSelector
          selectedProviderId={values.providerId}
          selectedModelId={values.modelId}
          onSelect={(modelId) => onChange('modelId', modelId)}
          error={errors.modelId}
        />

        <FormField
          id="task-type-select"
          label="Task type"
          required
          hint="Used to evaluate whether lighter model tiers fit the complexity of your workload."
          error={errors.taskType}
        >
          <select
            id="task-type-select"
            value={values.taskType}
            onChange={(event) => onChange('taskType', event.target.value)}
            aria-invalid={Boolean(errors.taskType)}
            aria-describedby={errors.taskType ? 'task-type-select-error' : 'task-type-select-hint'}
            className={INPUT_CLASS}
          >
            <option value="">Select a task type</option>
            {TASK_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <FormField
            id="monthly-requests-input"
            label="Monthly request volume"
            required
            hint="Positive whole number"
            error={errors.monthlyRequests}
          >
            <input
              id="monthly-requests-input"
              type="text"
              inputMode="numeric"
              value={values.monthlyRequests}
              onChange={(event) => onChange('monthlyRequests', event.target.value)}
              placeholder="e.g. 100000"
              aria-invalid={Boolean(errors.monthlyRequests)}
              aria-describedby={
                errors.monthlyRequests
                  ? 'monthly-requests-input-error'
                  : 'monthly-requests-input-hint'
              }
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            id="avg-input-tokens-input"
            label="Avg input tokens / req"
            required
            hint="Non-negative integer"
            error={errors.avgInputTokens}
          >
            <input
              id="avg-input-tokens-input"
              type="text"
              inputMode="numeric"
              value={values.avgInputTokens}
              onChange={(event) => onChange('avgInputTokens', event.target.value)}
              placeholder="e.g. 1500"
              aria-invalid={Boolean(errors.avgInputTokens)}
              aria-describedby={
                errors.avgInputTokens
                  ? 'avg-input-tokens-input-error'
                  : 'avg-input-tokens-input-hint'
              }
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            id="avg-output-tokens-input"
            label="Avg output tokens / req"
            required
            hint="Non-negative integer"
            error={errors.avgOutputTokens}
          >
            <input
              id="avg-output-tokens-input"
              type="text"
              inputMode="numeric"
              value={values.avgOutputTokens}
              onChange={(event) => onChange('avgOutputTokens', event.target.value)}
              placeholder="e.g. 500"
              aria-invalid={Boolean(errors.avgOutputTokens)}
              aria-describedby={
                errors.avgOutputTokens
                  ? 'avg-output-tokens-input-error'
                  : 'avg-output-tokens-input-hint'
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <FormField
          id="workload-description-input"
          label="Workload description"
          hint="Optional context about latency targets, structured JSON needs, or quality requirements."
          error={errors.description}
        >
          <textarea
            id="workload-description-input"
            rows={3}
            maxLength={2000}
            value={values.description}
            onChange={(event) => onChange('description', event.target.value)}
            placeholder="Describe prompt behavior, context length expectations, or edge cases..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description
                ? 'workload-description-input-error'
                : 'workload-description-input-hint'
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-xs text-ink-muted">
          All fields are validated locally with Zod before preparing optimization analysis.
        </p>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Analyze My Workload
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
