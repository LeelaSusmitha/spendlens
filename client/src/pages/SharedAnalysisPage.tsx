import { ArrowRight, Globe, Loader2, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { AnalysisOverview } from '../components/results/AnalysisOverview';
import { getTaskTypeLabel } from '../data/modelCatalog';
import {
  getSharedAnalysisByToken,
  WorkloadApiError,
  type SavedAnalysisRecord,
} from '../services/workloadApi';

export function SharedAnalysisPage() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [record, setRecord] = useState<SavedAnalysisRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    if (!shareToken) {
      setIsLoading(false);
      setError({ status: 400, message: 'Share token is missing.' });
      return;
    }

    setIsLoading(true);
    setError(null);

    getSharedAnalysisByToken(shareToken)
      .then((analysis) => {
        if (!active) return;
        setRecord(analysis);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof WorkloadApiError) {
          setError({ status: err.status, message: err.message });
        } else {
          setError({ status: 500, message: 'Unable to load shared analysis right now.' });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shareToken]);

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
              <span>Loading shared analysis...</span>
            </div>
          ) : error || !record ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-xs"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-canvas text-ink-muted">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="mt-4 text-xl font-semibold text-charcoal">
                Shared Analysis Unavailable
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {error?.status === 404 || error?.status === 400
                  ? 'This share link does not exist or the analysis is marked private.'
                  : (error?.message ?? 'Unable to load this shared analysis.')}
              </p>
              <Link
                to="/analyzer"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
              >
                Analyze Your Workload
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-dark">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    Public Shared Analysis
                  </div>
                  <h1 className="mt-3 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                    {record.title}
                  </h1>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {record.workload.monthlyRequests.toLocaleString('en-US')} monthly requests
                    &bull; {record.workload.avgInputTokens.toLocaleString('en-US')} input /{' '}
                    {record.workload.avgOutputTokens.toLocaleString('en-US')} output tokens &bull;{' '}
                    {getTaskTypeLabel(record.workload.taskType) ?? record.workload.taskType}
                  </p>
                </div>

                <Link
                  to="/analyzer"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
                >
                  Analyze Your Own Workload
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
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
