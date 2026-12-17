import { Calculator, Cpu, FileText } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

const CAPABILITIES = [
  {
    icon: FileText,
    title: 'Natural-Language Workload Extraction',
    description:
      'Describe your endpoint, prompt format, and traffic expectations in plain English. SpendLens extracts structured parameters on the server so teams can model usage quickly.',
  },
  {
    icon: Cpu,
    title: 'Suitability-First Model Discovery',
    description:
      'Avoid running expensive frontier reasoning models on routine classification, extraction, or routing jobs. Compare alternative tiers aligned to your task complexity.',
  },
  {
    icon: Calculator,
    title: 'Monthly & Annual Cost Modeling',
    description:
      'Inspect input and output token spend across candidate models side by side, projecting both monthly run-rate and annualized savings from verified provider rates.',
  },
];

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="border-b border-border bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Capabilities"
          title="Built to turn opaque token usage into clear model decisions."
          description="Instead of guessing whether a smaller model fits your workload or maintaining fragile spreadsheets, SpendLens structures the evaluation from intake to spend projection."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col rounded-xl border border-border bg-canvas p-6 transition-colors hover:border-accent/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent-dark">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
