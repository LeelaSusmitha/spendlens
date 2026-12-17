import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const PIPELINE_STAGES = [
  {
    step: '01',
    label: 'Workload Input',
    detail: 'Plain-language prompt & traffic description',
    status: 'Natural language',
  },
  {
    step: '02',
    label: 'Backend Extraction',
    detail: 'Structured task type, context size & volume',
    status: 'Zod-validated',
  },
  {
    step: '03',
    label: 'Tier Matching',
    detail: 'Map task requirements to suitable model tiers',
    status: 'Task-aligned',
  },
  {
    step: '04',
    label: 'Spend Projection',
    detail: 'Monthly & annual cost delta against current setup',
    status: 'Transparent math',
  },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-canvas">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1 text-xs font-medium text-accent-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-emerald" aria-hidden="true" />
              LLM API Cost Optimizer
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl lg:leading-[1.12]">
              Right-size your AI stack before token bills compound.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              SpendLens helps developers, startups, and engineering teams analyze LLM API usage,
              discover suitable lower-cost model tiers, and model monthly and annual savings without
              guesswork.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/analyzer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Open Cost Analyzer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-5 py-3 text-sm font-medium text-charcoal transition-colors hover:bg-canvas-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                See How It Works
              </a>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-charcoal">Plain-English Intake</dt>
                  <dd className="mt-0.5 text-xs text-ink-muted">
                    Extract workload specs via backend AI
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-charcoal">Tier-Aware Routing</dt>
                  <dd className="mt-0.5 text-xs text-ink-muted">
                    Match complexity to fit-for-purpose models
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-charcoal">Verified Pricing Only</dt>
                  <dd className="mt-0.5 text-xs text-ink-muted">Auditable provider rate tables</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-charcoal-border bg-charcoal p-6 text-canvas shadow-lg sm:p-8">
              <div className="flex items-center justify-between border-b border-charcoal-border pb-4">
                <div>
                  <p className="text-xs font-medium tracking-wider text-accent-emerald uppercase">
                    Optimization Pipeline
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-200">
                    Workload Analysis Architecture
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-charcoal-border bg-charcoal-soft px-2.5 py-1 font-mono text-xs text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" aria-hidden="true" />
                  Server-side
                </span>
              </div>

              <ol className="mt-6 space-y-3.5">
                {PIPELINE_STAGES.map((stage) => (
                  <li
                    key={stage.step}
                    className="flex items-start justify-between gap-4 rounded-xl border border-charcoal-border bg-charcoal-soft px-4 py-3.5"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-accent-emerald">
                        {stage.step}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-canvas">{stage.label}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                          {stage.detail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-charcoal-border bg-charcoal px-2 py-1 font-mono text-[11px] text-slate-300">
                      {stage.status}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex items-center justify-between border-t border-charcoal-border pt-4 text-xs text-slate-400">
                <span>Outputs: Monthly &amp; annual spend comparison</span>
                <span className="font-mono text-accent-emerald">No client API keys</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
