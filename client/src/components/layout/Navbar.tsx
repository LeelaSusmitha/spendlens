import { ArrowRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'FAQ', href: '#faq' },
];

export function BrandMark() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      aria-label="SpendLens home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal text-accent-emerald ring-1 ring-charcoal-border">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="stroke-current"
        >
          <circle cx="11" cy="11" r="6.5" strokeWidth="2" />
          <path d="M16 16L20.5 20.5" strokeWidth="2" strokeLinecap="round" />
          <path d="M8.5 11H13.5" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-base font-semibold tracking-tight text-charcoal">SpendLens</span>
    </Link>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandMark />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-charcoal focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/saved"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Saved Analyses
          </Link>
          <a
            href="#how-it-works"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Workflow
          </a>
          <Link
            to="/analyzer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-4 py-2 text-sm font-medium text-canvas transition-colors hover:bg-charcoal-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Open Analyzer
            <ArrowRight className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-border bg-surface p-2 text-charcoal transition-colors hover:bg-canvas-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-canvas-subtle hover:text-charcoal"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/saved"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-canvas-subtle hover:text-charcoal"
            >
              Saved Analyses
            </Link>
            <Link
              to="/analyzer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-charcoal px-4 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-charcoal-soft"
            >
              Open Analyzer
              <ArrowRight className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
