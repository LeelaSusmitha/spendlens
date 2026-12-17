import { AlertCircle, ArrowLeft, ArrowUpRight, Globe, Loader2, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { AnalysisOverview } from '../components/results/AnalysisOverview';
import { getTaskTypeLabel } from '../data/modelCatalog';
import type { WorkloadFormInput } from '../schemas/workloadSchema';
import {
  getSavedAnalysisById,
  WorkloadApiError,
  type SavedAnalysisRecord,
} from '../services/workloadApi';

export function SavedAnalysisDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [record, setRecord] = useState<SavedAnalysisRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    if (!id) {
      setIsLoading(false);
      setError({ status: 400, message: 'Analysis ID is missing.' });
      return;
    }

    setIsLoading(true);
    setError(null);

    getSavedAnalysisById(id)
      .then((analysis) => {
        if (!active) return;
        setRecord(analysis);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof WorkloadApiError) {
          setError({ status: err.status, message: err.message });
        } else {
          setError({ status: 500, message: 'Unable to load the requested analysis.' });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  function handleReopenInAnalyzer(saved: SavedAnalysisRecord) {
    const formValues: WorkloadFormInput = {
      providerId: saved.workload.providerId,
      modelId: saved.workload.modelId,
      taskType: saved.workload.taskType,
      monthlyRequests: String(saved.workload.monthlyRequests),
      avgInputTokens: String(saved.workload.avgInputTokens),
      avgOutputTokens: String(saved.workload.avgOutputTokens),
      description: saved.workload.description ?? '',
    };
    navigate('/analyzer', { state: { formValues } });
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2.5 rounded-2xl border border-border bg-surface py-16 text-sm text-ink-muted"
            >
              <Loader2 className="h-5 w-5 animate-spin text-accent-dark" aria-hidden="true" />
              <span>Loading saved analysis...</span>
            </div>
          ) : error || !record ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-xs"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-amber-700" aria-hidden="true" />
              <h1 className="mt-4 text-xl font-semibold text-charcoal">
                {error?.status === 404 ? 'Saved Analysis Not Found' : 'Unable to Load Analysis'}
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                {error?.message ?? 'The requested saved analysis could not be retrieved.'}
              </p>
              <Link
                to="/saved"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-sm font-medium text-canvas hover:bg-charcoal-soft"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Saved Analyses
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        record.isPublic
                          ? 'border-accent/30 bg-accent/10 text-accent-dark'
                          : 'border-border bg-surface text-ink-muted'
                      }`}
                    >
                      {record.isPublic ? (
                        <>
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          Publicly Shared
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Private
                        </>
                      )}
                    </span>
                    <span className="font-mono text-xs text-ink-subtle">
                      Saved {new Date(record.createdAt).toLocaleDateString('en-US')}
                    </span>
                  </div>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                    {record.title}
                  </h1>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {record.workload.monthlyRequests.toLocaleString('en-US')} monthly requests
                    &bull; {record.workload.avgInputTokens.toLocaleString('en-US')} input /{' '}
                    {record.workload.avgOutputTokens.toLocaleString('en-US')} output tokens &bull;{' '}
                    {getTaskTypeLabel(record.workload.taskType) ?? record.workload.taskType}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/saved"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-charcoal hover:bg-canvas-subtle"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    All Saved
                  </Link>
                  {record.isPublic && record.shareToken && (
                    <Link
                      to={`/shared/${record.shareToken}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent-dark hover:bg-accent/15"
                    >
                      Public Link
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleReopenInAnalyzer(record)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
                  >
                    Open in Analyzer
                  </button>
                </div>
              </div>

              <AnalysisOverview analysis={record.results} />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
