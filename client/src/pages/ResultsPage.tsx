import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { AnalysisOverview } from '../components/results/AnalysisOverview';
import { LeadCaptureCard } from '../components/results/LeadCaptureCard';
import { SaveAnalysisCard } from '../components/results/SaveAnalysisCard';
import {
  getTaskTypeLabel,
  type WorkloadAnalysisResult,
  type WorkloadCostInput,
} from '../data/modelCatalog';
import type { WorkloadFormInput } from '../schemas/workloadSchema';

export interface ResultsNavigationState {
  workload: WorkloadCostInput;
  analysis: WorkloadAnalysisResult;
  formValues: WorkloadFormInput;
}

const STORAGE_KEY = 'spendlens:lastAnalysis';

function loadResultsState(locationState: unknown): ResultsNavigationState | null {
  if (
    typeof locationState === 'object' &&
    locationState !== null &&
    'analysis' in locationState &&
    'workload' in locationState
  ) {
    return locationState as ResultsNavigationState;
  }

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ResultsNavigationState;
    if (parsed && parsed.analysis && parsed.workload) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

export function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = loadResultsState(location.state);

  if (!state) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-xs">
            <h1 className="text-xl font-semibold text-charcoal">No Workload Analysis Loaded</h1>
            <p className="mt-2 text-sm text-ink-muted">
              Configure and submit a workload on the analyzer page to view cost calculations and
              model recommendations.
            </p>
            <Link
              to="/analyzer"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go to Workload Analyzer
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { analysis, workload, formValues } = state;
  const taskLabel = getTaskTypeLabel(workload.taskType) ?? workload.taskType;
  const defaultTitle = analysis.currentModel
    ? `${analysis.currentModel.providerName} ${analysis.currentModel.name} Analysis`
    : 'SpendLens Workload Analysis';

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="text-xs font-semibold tracking-widest text-accent-dark uppercase">
                Cost Optimization Results
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                {analysis.currentModel
                  ? `${analysis.currentModel.providerName} ${analysis.currentModel.name}`
                  : 'Workload Cost Analysis'}
              </h1>
              <p className="mt-1.5 text-sm text-ink-muted">
                {workload.monthlyRequests.toLocaleString('en-US')} monthly requests &bull;{' '}
                {workload.avgInputTokens.toLocaleString('en-US')} input /{' '}
                {workload.avgOutputTokens.toLocaleString('en-US')} output tokens &bull; {taskLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/saved"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-canvas-subtle"
              >
                Saved Analyses
              </Link>
              <button
                type="button"
                onClick={() => navigate('/analyzer', { state: { formValues } })}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-canvas-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Edit Workload
              </button>
            </div>
          </div>

          <div className="mt-8 space-y-8">
            <AnalysisOverview analysis={analysis} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SaveAnalysisCard workload={workload} defaultTitle={defaultTitle} />
              </div>
              <div className="lg:col-span-7">
                <LeadCaptureCard />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
