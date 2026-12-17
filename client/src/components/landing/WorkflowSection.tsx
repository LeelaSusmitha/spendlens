import { SectionHeader } from '../ui/SectionHeader';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Describe your AI workload',
    description:
      'Enter your current model, approximate request volume, and what the prompt accomplishes—such as support triage, document parsing, or code synthesis.',
    artifact: 'Input: Natural-language workload summary',
  },
  {
    number: '02',
    title: 'Extract & validate parameters',
    description:
      'The Express backend calls Groq to structure task category, estimated input/output token shapes, and traffic frequency, validated strictly with Zod schemas.',
    artifact: 'Output: Typed workload profile',
  },
  {
    number: '03',
    title: 'Compare tiers & project savings',
    description:
      'Evaluate suitable lower-cost alternatives against your baseline model and review projected monthly and annual spend differences.',
    artifact: 'Output: Side-by-side cost breakdown',
  },
];

export function WorkflowSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-charcoal-border bg-charcoal py-20 text-canvas sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="How It Works"
          title="Three structured steps from prompt description to savings clarity."
          description="Every calculation separates unstructured intake from deterministic cost arithmetic so engineering teams can audit every assumption."
          tone="dark"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.number}
              className="flex flex-col justify-between rounded-xl border border-charcoal-border bg-charcoal-soft p-6"
            >
              <div>
                <span className="inline-flex rounded-md border border-accent-emerald/30 bg-accent-emerald/10 px-2.5 py-1 font-mono text-xs font-semibold text-accent-emerald">
                  Step {step.number}
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-canvas">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{step.description}</p>
              </div>

              <div className="mt-6 border-t border-charcoal-border pt-4">
                <p className="font-mono text-xs text-slate-400">{step.artifact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
