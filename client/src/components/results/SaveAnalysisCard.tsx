import {
  AlertCircle,
  BookmarkCheck,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { WorkloadCostInput } from '../../data/modelCatalog';
import { saveAnalysisFormSchema } from '../../schemas/persistenceSchema';
import {
  saveAnalysis,
  WorkloadApiError,
  type SavedAnalysisRecord,
} from '../../services/workloadApi';
import { FormField } from '../ui/FormField';

interface SaveAnalysisCardProps {
  workload: WorkloadCostInput;
  defaultTitle: string;
}

export function SaveAnalysisCard({ workload, defaultTitle }: SaveAnalysisCardProps) {
  const [title, setTitle] = useState(defaultTitle);
  const [isPublic, setIsPublic] = useState(false);
  const [titleError, setTitleError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedAnalysisRecord | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError(null);
    setCopied(false);

    const parsed = saveAnalysisFormSchema.safeParse({ title, isPublic });
    if (!parsed.success) {
      setTitleError(parsed.error.issues[0]?.message ?? 'Invalid title.');
      return;
    }

    setTitleError(undefined);
    setIsSaving(true);

    try {
      const record = await saveAnalysis({
        title: parsed.data.title || undefined,
        workload,
        isPublic: parsed.data.isPublic,
      });
      setSavedRecord(record);
    } catch (error) {
      setSavedRecord(null);
      if (error instanceof WorkloadApiError) {
        setApiError(error.message);
      } else {
        setApiError('Unable to save analysis right now. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  }

  const shareUrl =
    savedRecord && savedRecord.isPublic && savedRecord.shareToken
      ? `${window.location.origin}/shared/${savedRecord.shareToken}`
      : null;

  async function handleCopyLink() {
    if (!shareUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="save-analysis-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 id="save-analysis-heading" className="text-base font-semibold text-charcoal">
            Save &amp; Share Analysis
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Persist this workload and cost breakdown via the SpendLens backend.
          </p>
        </div>

        <Link
          to="/saved"
          className="text-xs font-medium text-accent-dark underline-offset-2 hover:underline"
        >
          View Saved Analyses
        </Link>
      </div>

      <form onSubmit={handleSave} className="mt-5 space-y-4">
        <FormField
          id="save-analysis-title"
          label="Analysis title"
          hint="Optional label to identify this run in your saved analyses list."
          error={titleError}
        >
          <input
            id="save-analysis-title"
            type="text"
            maxLength={160}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleError(undefined);
            }}
            placeholder={defaultTitle}
            aria-invalid={Boolean(titleError)}
            className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-charcoal placeholder:text-ink-subtle focus:border-accent focus:bg-surface focus:outline-none"
          />
        </FormField>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-canvas p-3.5 transition-colors hover:border-slate-300">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-accent"
          />
          <span className="text-xs leading-relaxed">
            <span className="flex items-center gap-1.5 font-semibold text-charcoal">
              {isPublic ? (
                <Globe className="h-3.5 w-3.5 text-accent-dark" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              )}
              Make this analysis publicly shareable
            </span>
            <span className="mt-0.5 block text-ink-muted">
              Leave unchecked to keep private. Only public analyses generate a shareable
              `/shared/...` link.
            </span>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            aria-busy={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-charcoal-soft disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving Analysis...
              </>
            ) : (
              <>
                <BookmarkCheck className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                Save Analysis
              </>
            )}
          </button>
        </div>
      </form>

      {apiError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">Failed to save analysis</p>
            <p className="mt-0.5">{apiError}</p>
          </div>
        </div>
      )}

      {savedRecord && (
        <div
          role="status"
          className="mt-4 space-y-3 rounded-xl border border-accent/30 bg-accent/8 p-4 text-xs text-charcoal"
        >
          <div className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Analysis saved: <span className="font-mono">{savedRecord.title}</span>
              </p>
              <p className="mt-0.5 text-ink-muted">
                {shareUrl
                  ? 'Public sharing is enabled. Anyone with this link can view the read-only snapshot.'
                  : 'Saved privately. Public sharing is disabled for this analysis.'}
              </p>
            </div>
          </div>

          {shareUrl && savedRecord.shareToken && (
            <div className="space-y-2 border-t border-accent/20 pt-3">
              <label htmlFor="generated-share-url" className="block font-medium text-charcoal">
                Public share link
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="generated-share-url"
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-charcoal"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 font-medium text-charcoal hover:bg-canvas-subtle"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-accent-dark" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy link
                    </>
                  )}
                </button>
              </div>
              <Link
                to={`/shared/${savedRecord.shareToken}`}
                className="inline-flex items-center gap-1 font-medium text-accent-dark hover:underline"
              >
                Open public shared view
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
