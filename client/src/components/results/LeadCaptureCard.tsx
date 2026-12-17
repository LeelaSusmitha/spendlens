import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  validateLeadForm,
  type LeadFieldErrors,
  type LeadFormInput,
} from '../../schemas/persistenceSchema';
import { submitLead, WorkloadApiError, type LeadRecord } from '../../services/workloadApi';
import { FormField } from '../ui/FormField';

const INITIAL_LEAD_VALUES: LeadFormInput = {
  name: '',
  email: '',
  company: '',
  role: '',
  monthlyAiSpend: '',
  message: '',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle focus:border-accent focus:bg-surface focus:outline-none';

export function LeadCaptureCard() {
  const [values, setValues] = useState<LeadFormInput>(INITIAL_LEAD_VALUES);
  const [errors, setErrors] = useState<LeadFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<LeadRecord | null>(null);

  function updateField<K extends keyof LeadFormInput>(field: K, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setApiError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError(null);

    const validation = validateLeadForm(values);
    if (!validation.success || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const lead = await submitLead(validation.data);
      setSubmittedLead(lead);
      setValues(INITIAL_LEAD_VALUES);
    } catch (error) {
      if (error instanceof WorkloadApiError) {
        setApiError(error.message);
      } else {
        setApiError('Unable to submit your request right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="lead-capture-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="border-b border-border pb-4">
        <h2 id="lead-capture-heading" className="text-base font-semibold text-charcoal">
          Request an Architecture &amp; Cost Review
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Share your contact details for prompt evaluation guidance or custom model routing advice.
        </p>
      </div>

      {submittedLead ? (
        <div
          role="status"
          className="mt-5 rounded-xl border border-accent/30 bg-accent/8 p-4 text-xs text-charcoal"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
            <div>
              <p className="font-semibold">Request submitted</p>
              <p className="mt-1 leading-relaxed text-ink-muted">
                Thank you, <span className="font-medium text-charcoal">{submittedLead.name}</span>.
                Your details were recorded for{' '}
                <span className="font-mono text-charcoal">{submittedLead.email}</span>.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedLead(null)}
                className="mt-3 text-xs font-medium text-accent-dark underline-offset-2 hover:underline"
              >
                Submit another request
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="lead-name" label="Full name" required error={errors.name}>
              <input
                id="lead-name"
                type="text"
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Priya Nair"
                aria-invalid={Boolean(errors.name)}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField id="lead-email" label="Work email" required error={errors.email}>
              <input
                id="lead-email"
                type="email"
                value={values.email}
                onChange={(event) => updateField('email', event.target.value)}
                placeholder="priya@company.com"
                aria-invalid={Boolean(errors.email)}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField id="lead-company" label="Company" error={errors.company}>
              <input
                id="lead-company"
                type="text"
                value={values.company}
                onChange={(event) => updateField('company', event.target.value)}
                placeholder="Acme AI"
                aria-invalid={Boolean(errors.company)}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField id="lead-role" label="Role" error={errors.role}>
              <input
                id="lead-role"
                type="text"
                value={values.role}
                onChange={(event) => updateField('role', event.target.value)}
                placeholder="Engineering Lead"
                aria-invalid={Boolean(errors.role)}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField id="lead-spend" label="Monthly AI spend" error={errors.monthlyAiSpend}>
              <input
                id="lead-spend"
                type="text"
                value={values.monthlyAiSpend}
                onChange={(event) => updateField('monthlyAiSpend', event.target.value)}
                placeholder="e.g. $5,000"
                aria-invalid={Boolean(errors.monthlyAiSpend)}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>

          <FormField id="lead-message" label="Project notes" error={errors.message}>
            <textarea
              id="lead-message"
              rows={2}
              value={values.message}
              onChange={(event) => updateField('message', event.target.value)}
              placeholder="Share latency goals, evaluation criteria, or migration timeline..."
              aria-invalid={Boolean(errors.message)}
              className={INPUT_CLASS}
            />
          </FormField>

          {apiError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <p>{apiError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                Submit Request
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}
