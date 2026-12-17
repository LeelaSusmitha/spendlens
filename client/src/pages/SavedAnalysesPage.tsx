import { AlertCircle, ArrowRight, Globe, Loader2, Lock, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { getTaskTypeLabel } from '../data/modelCatalog';
import {
  listSavedAnalyses,
  WorkloadApiError,
  type SavedAnalysisRecord,
} from '../services/workloadApi';
import { formatUsd } from '../utils/formatCurrency';

export function SavedAnalysesPage() {
  const [analyses, setAnalyses] = useState<SavedAnalysisRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalyses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await listSavedAnalyses();
      setAnalyses(items);
    } catch (err) {
      if (err instanceof WorkloadApiError) {
        setError(err.message);
      } else {
        setError('Unable to load saved analyses right now.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalyses();
  }, [loadAnalyses]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="text-xs font-semibold tracking-widest text-accent-dark uppercase">
                Saved Runs
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                Saved Workload Analyses
              </h1>
              <p className="mt-1.5 text-sm text-ink-muted">
                Review previously persisted LLM cost calculations and open individual reports.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void loadAnalyses()}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-canvas-subtle disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh
              </button>
              <Link
                to="/analyzer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
              >
                New Analysis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8">
            {isLoading ? (
              <div
                role="status"
                className="flex items-center justify-center gap-2.5 rounded-2xl border border-border bg-surface py-16 text-sm text-ink-muted"
              >
                <Loader2 className="h-5 w-5 animate-spin text-accent-dark" aria-hidden="true" />
                <span>Loading saved analyses...</span>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-semibold">Unable to load saved analyses</h2>
                    <p className="mt-1 text-xs leading-relaxed">{error}</p>
                    <button
                      type="button"
                      onClick={() => void loadAnalyses()}
                      className="mt-3 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-900 hover:bg-red-100"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            ) : analyses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
                <h2 className="text-base font-semibold text-charcoal">No saved analyses yet</h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
                  Run a workload optimization check on the analyzer and save the result to see it
                  listed here.
                </p>
                <Link
                  to="/analyzer"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
                >
                  Open Cost Analyzer
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {analyses.map((item) => {
                  const currentCost = item.results.currentCost;
                  const topCandidate = item.results.candidates[0] ?? null;
                  const modelName = item.results.currentModel?.name ?? item.workload.modelId;
                  const providerName =
                    item.results.currentModel?.providerName ?? item.workload.providerId;
                  const taskLabel =
                    getTaskTypeLabel(item.workload.taskType) ?? item.workload.taskType;

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs transition-colors hover:border-accent/40"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              item.isPublic
                                ? 'border-accent/30 bg-accent/10 text-accent-dark'
                                : 'border-border bg-canvas text-ink-muted'
                            }`}
                          >
                            {item.isPublic ? (
                              <>
                                <Globe className="h-3 w-3" aria-hidden="true" />
                                Public
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                Private
                              </>
                            )}
                          </span>
                          <time
                            dateTime={item.createdAt}
                            className="font-mono text-xs text-ink-subtle"
                          >
                            {new Date(item.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </time>
                        </div>

                        <h2 className="mt-3 text-lg font-semibold text-charcoal">{item.title}</h2>
                        <p className="mt-1 text-xs text-ink-muted">
                          {providerName} {modelName} &bull; {taskLabel} &bull;{' '}
                          {item.workload.monthlyRequests.toLocaleString('en-US')} req/mo
                        </p>

                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/80 pt-4 text-xs">
                          <div>
                            <dt className="text-ink-subtle">Monthly Spend</dt>
                            <dd className="mt-0.5 font-mono text-sm font-semibold text-charcoal">
                              {currentCost
                                ? formatUsd(currentCost.monthlyTotalCostUsd)
                                : 'Pricing unavailable'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-ink-subtle">Top Candidate Savings</dt>
                            <dd className="mt-0.5 font-mono text-sm font-semibold text-accent-dark">
                              {topCandidate
                                ? `${formatUsd(topCandidate.monthlySavingsUsd)}/mo`
                                : 'None'}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
                        <Link
                          to={`/saved/${item.id}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-dark hover:underline"
                        >
                          Open Analysis
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>

                        {item.isPublic && item.shareToken && (
                          <Link
                            to={`/shared/${item.shareToken}`}
                            className="text-xs font-medium text-ink-muted hover:text-charcoal hover:underline"
                          >
                            Shared view
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
