import { Database, Lock, Scale } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

const GUARANTEES = [
  {
    icon: Lock,
    title: 'Backend-Only AI & Secrets',
    description:
      'All Groq API requests and Supabase database operations stay inside the Node.js and Express backend. API keys never touch the client bundle.',
  },
  {
    icon: Scale,
    title: 'Auditable Pricing Sources',
    description:
      'Model comparisons rely on documented, verified provider pricing tables rather than hardcoded guesses or synthetic benchmark claims.',
  },
  {
    icon: Database,
    title: 'Typed Request Boundaries',
    description:
      'TypeScript across client and server paired with Zod schema validation keeps workload extraction payloads predictable and safe.',
  },
];

const BOUNDARY_LAYERS = [
  {
    layer: 'Client (React + Vite)',
    responsibility: 'Workload intake UI, routing & spend visualizations',
    constraint: 'Zero private keys',
  },
  {
    layer: 'API Server (Express + Zod)',
    responsibility: 'Schema validation, deterministic cost math & orchestration',
    constraint: 'Strict boundary',
  },
  {
    layer: 'Groq & Supabase (PostgreSQL)',
    responsibility: 'Workload parameter extraction & persistent pricing/run records',
    constraint: 'Server-only access',
  },
];

export function ArchitectureSection() {
  return (
    <section id="architecture" className="border-b border-border bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="Architecture"
              title="Designed with clean boundaries and verifiable numbers."
              description="Cost optimization tools only earn trust when engineering teams can inspect how inputs are parsed and where pricing data originates."
            />

            <div className="mt-8 space-y-5">
              {GUARANTEES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent-dark">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-charcoal">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="text-sm font-semibold text-charcoal">System Separation Model</h3>
                <span className="rounded-md bg-canvas-subtle px-2.5 py-1 font-mono text-xs text-ink-muted">
                  TypeScript Monorepo
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {BOUNDARY_LAYERS.map((node, index) => (
                  <div key={node.layer}>
                    <div className="rounded-xl border border-border bg-canvas p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-charcoal">{node.layer}</p>
                        <span className="rounded-md border border-accent/25 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-medium text-accent-dark">
                          {node.constraint}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {node.responsibility}
                      </p>
                    </div>
                    {index < BOUNDARY_LAYERS.length - 1 && (
                      <div className="my-1.5 flex justify-center" aria-hidden="true">
                        <span className="h-4 w-px bg-border" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
