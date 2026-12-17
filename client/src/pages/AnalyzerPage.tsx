import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AiIntakePanel } from '../components/analyzer/AiIntakePanel';
import { WorkloadForm } from '../components/analyzer/WorkloadForm';
import { WorkloadSummaryPanel } from '../components/analyzer/WorkloadSummaryPanel';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { analyzeWorkload, matchExtractedModelId, type ProviderId } from '../data/modelCatalog';
import {
  validateWorkloadForm,
  type WorkloadFieldErrors,
  type WorkloadFormInput,
} from '../schemas/workloadSchema';
import type { WorkloadExtractionResponse } from '../services/workloadApi';
import type { ResultsNavigationState } from './ResultsPage';

const INITIAL_VALUES: WorkloadFormInput = {
  providerId: '',
  modelId: '',
  taskType: '',
  monthlyRequests: '',
  avgInputTokens: '',
  avgOutputTokens: '',
  description: '',
};

const STORAGE_KEY = 'spendlens:lastAnalysis';

function getInitialValues(locationState: unknown): WorkloadFormInput {
  if (
    typeof locationState === 'object' &&
    locationState !== null &&
    'formValues' in locationState
  ) {
    const candidate = (locationState as { formValues?: WorkloadFormInput }).formValues;
    if (candidate) {
      return candidate;
    }
  }
  return INITIAL_VALUES;
}

export function AnalyzerPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState<WorkloadFormInput>(() => getInitialValues(location.state));
  const [errors, setErrors] = useState<WorkloadFieldErrors>({});
  const formRef = useRef<HTMLFormElement | null>(null);

  function handleFieldChange<K extends keyof WorkloadFormInput>(
    field: K,
    value: WorkloadFormInput[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSelectProvider(providerId: ProviderId) {
    setValues((prev) => ({
      ...prev,
      providerId,
      modelId: prev.providerId === providerId ? prev.modelId : '',
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.providerId;
      delete next.modelId;
      return next;
    });
  }

  function handleExtracted(result: WorkloadExtractionResponse, rawDescription: string) {
    const { extracted } = result;
    setValues((prev) => {
      const nextProvider = extracted.providerId ?? prev.providerId;
      let nextModel = prev.providerId === nextProvider ? prev.modelId : '';
      if (extracted.providerId && extracted.modelId) {
        nextModel = matchExtractedModelId(extracted.providerId, extracted.modelId) ?? '';
      }

      return {
        providerId: nextProvider,
        modelId: nextModel,
        taskType: extracted.taskType ?? prev.taskType,
        monthlyRequests:
          extracted.monthlyRequests !== null
            ? String(extracted.monthlyRequests)
            : prev.monthlyRequests,
        avgInputTokens:
          extracted.avgInputTokens !== null
            ? String(extracted.avgInputTokens)
            : prev.avgInputTokens,
        avgOutputTokens:
          extracted.avgOutputTokens !== null
            ? String(extracted.avgOutputTokens)
            : prev.avgOutputTokens,
        description: extracted.summary ?? rawDescription,
      };
    });
    setErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateWorkloadForm(values);

    if (!validation.success || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const analysis = analyzeWorkload(validation.data);
    const navState: ResultsNavigationState = {
      workload: validation.data,
      analysis,
      formValues: values,
    };

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(navState));
    } catch {
      // Ignore storage quota or restricted-mode errors
    }

    navigate('/analyzer/results', { state: navState });
  }

  function handleEditClick() {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const firstInteractive = formRef.current?.querySelector<HTMLElement>('button, select, input');
    firstInteractive?.focus();
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#analyzer-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas focus:outline-2 focus:outline-accent"
      >
        Skip to workload analyzer
      </a>

      <Navbar />

      <main id="analyzer-main" className="flex-1 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-border pb-6">
            <p className="text-xs font-semibold tracking-widest text-accent-dark uppercase">
              Workload Analyzer
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
              Configure &amp; Validate Your LLM Workload
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Describe your AI workload in plain English or fill in the structured parameters below
              to calculate monthly and annual spend and discover lower-cost candidates.
            </p>
          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              <AiIntakePanel onExtracted={handleExtracted} />
              <WorkloadForm
                values={values}
                errors={errors}
                formRef={formRef}
                onChange={handleFieldChange}
                onSelectProvider={handleSelectProvider}
                onSubmit={handleSubmit}
              />
            </div>

            <div className="lg:col-span-4">
              <WorkloadSummaryPanel values={values} onEdit={handleEditClick} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
