import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  extractWorkloadDetails,
  WorkloadApiError,
  type WorkloadExtractionResponse,
} from '../../services/workloadApi';

const EXAMPLE_PROMPT =
  'We run a customer support chatbot with 100,000 monthly requests, averaging 1,500 input tokens and 500 output tokens.';

const FIELD_LABELS: Record<string, string> = {
  providerId: 'Provider',
  modelId: 'Model',
  taskType: 'Task type',
  monthlyRequests: 'Monthly request volume',
  avgInputTokens: 'Average input tokens',
  avgOutputTokens: 'Average output tokens',
};

interface AiIntakePanelProps {
  onExtracted: (result: WorkloadExtractionResponse, rawDescription: string) => void;
}

export function AiIntakePanel({ onExtracted }: AiIntakePanelProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState<{ code: string; message: string } | null>(null);
  const [lastResult, setLastResult] = useState<WorkloadExtractionResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = prompt.trim();
    if (trimmed.length < 10) {
      setErrorState({
        code: 'CLIENT_VALIDATION',
        message: 'Please enter at least 10 characters describing your AI workload.',
      });
      return;
    }

    setIsLoading(true);
    setErrorState(null);

    try {
      const result = await extractWorkloadDetails(trimmed);
      setLastResult(result);
      onExtracted(result, trimmed);
    } catch (error) {
      setLastResult(null);
      if (error instanceof WorkloadApiError) {
        setErrorState({ code: error.code, message: error.message });
      } else {
        setErrorState({
          code: 'UNKNOWN_ERROR',
          message: 'Unable to extract workload details right now. You can fill the form manually.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="ai-intake-heading"
      className="rounded-2xl border border-charcoal-border bg-charcoal p-6 text-canvas shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-accent-emerald/30 bg-accent-emerald/10 px-2.5 py-0.5 text-[11px] font-medium text-accent-emerald">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            AI-Powered Intake (Backend Groq)
          </div>
          <h2 id="ai-intake-heading" className="mt-2.5 text-lg font-semibold text-canvas">
            Describe your workload in plain English
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            SpendLens extracts structured parameters on the server without inventing missing values.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPrompt(EXAMPLE_PROMPT);
            setErrorState(null);
          }}
          className="rounded-lg border border-charcoal-border bg-charcoal-soft px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
        >
          Load example
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="ai-workload-input" className="sr-only">
            Natural-language workload description
          </label>
          <textarea
            id="ai-workload-input"
            rows={3}
            maxLength={2000}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={EXAMPLE_PROMPT}
            className="w-full rounded-xl border border-charcoal-border bg-charcoal-soft px-4 py-3 text-sm text-canvas placeholder:text-slate-400 focus:border-accent-emerald focus:outline-none"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Processed exclusively on the Express backend</span>
            <span className="font-mono">{prompt.length}/2000</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Extracting...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Extract workload details
              </>
            )}
          </button>
        </div>
      </form>

      {errorState && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-950/50 p-3.5 text-xs text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <div>
            <p className="font-semibold text-amber-200">
              {errorState.code === 'AI_EXTRACTION_UNAVAILABLE'
                ? 'Backend AI extraction is not configured'
                : 'Extraction could not complete'}
            </p>
            <p className="mt-0.5 leading-relaxed">{errorState.message}</p>
          </div>
        </div>
      )}

      {lastResult && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-accent-emerald/30 bg-charcoal-soft p-3.5 text-xs text-slate-200"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="font-medium text-canvas">
                Extracted details applied to the configuration form below.
              </p>

              {(lastResult.missingFields.length > 0 || lastResult.ambiguousFields.length > 0) && (
                <p className="text-slate-300">
                  Please confirm or complete:{' '}
                  <span className="font-medium text-amber-200">
                    {Array.from(
                      new Set([...lastResult.missingFields, ...lastResult.ambiguousFields])
                    )
                      .map((field) => FIELD_LABELS[field] ?? field)
                      .join(', ')}
                  </span>
                  .
                </p>
              )}

              {lastResult.notes.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-4 text-slate-300">
                  {lastResult.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
