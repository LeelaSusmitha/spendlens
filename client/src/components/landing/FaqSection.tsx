import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../ui/SectionHeader';

const FAQ_ITEMS = [
  {
    question: 'How does SpendLens analyze my LLM workload?',
    answer:
      'You describe your use case, prompt characteristics, and request volume in plain language. The backend extracts structured workload attributes via Groq, validates them with Zod, and matches them against appropriate model tiers.',
  },
  {
    question: 'Are API keys or workload prompts exposed in the browser?',
    answer:
      'No. All Groq API calls and Supabase PostgreSQL reads and writes occur exclusively on the Express backend. The React client only communicates with SpendLens API endpoints.',
  },
  {
    question: 'Where do model pricing rates come from?',
    answer:
      'SpendLens uses verified provider pricing tables documented in the project pricing registry rather than hardcoded guesses, keeping monthly and annual savings calculations auditable.',
  },
  {
    question: 'What is available in the current milestone?',
    answer:
      'The monorepo workspace and SpendLens landing page are live. The interactive workload analyzer, database schema, and model pricing comparison engine will be rolled out incrementally in upcoming milestones.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-b border-border bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="FAQ"
          title="Common questions about SpendLens"
          description="Clear answers on how workload extraction, pricing verification, and server-side security work."
          align="center"
        />

        <div className="mt-12 divide-y divide-border rounded-xl border border-border bg-canvas">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-trigger-${index}`;

            return (
              <div key={item.question}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-charcoal transition-colors hover:bg-canvas-subtle/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-accent-dark' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-6 pb-5 text-sm leading-relaxed text-ink-muted"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
