import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LandingCta() {
  return (
    <section className="bg-canvas py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-charcoal-border bg-charcoal px-6 py-10 text-canvas sm:px-10 sm:py-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-accent-emerald uppercase">
              Ready to Optimize
            </p>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-canvas sm:text-3xl">
              Audit your LLM workloads with clear unit economics.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Continue to the SpendLens workspace shell or review the workflow steps before
              connecting your pricing and workload extraction modules.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              to="/analyzer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
            >
              Open Analyzer Workspace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
