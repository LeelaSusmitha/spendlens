import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-charcoal-border bg-charcoal text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-charcoal-soft text-accent-emerald ring-1 ring-charcoal-border">
                <svg
                  width="15"
                  height="15"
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
              <span className="text-sm font-semibold tracking-tight text-canvas">SpendLens</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              LLM API cost analysis and model tier optimization for developers, startups, and
              engineering teams.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-canvas uppercase">
                Product
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#capabilities"
                    className="text-slate-400 transition-colors hover:text-canvas"
                  >
                    Capabilities
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="text-slate-400 transition-colors hover:text-canvas"
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <Link
                    to="/analyzer"
                    className="text-slate-400 transition-colors hover:text-canvas"
                  >
                    Cost Analyzer
                  </Link>
                </li>
                <li>
                  <Link to="/saved" className="text-slate-400 transition-colors hover:text-canvas">
                    Saved Analyses
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-canvas uppercase">
                Engineering
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#architecture"
                    className="text-slate-400 transition-colors hover:text-canvas"
                  >
                    Architecture
                  </a>
                </li>
                <li>
                  <a href="#faq" className="text-slate-400 transition-colors hover:text-canvas">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-charcoal-border pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} SpendLens. All rights reserved.</p>
          <p>Server-side AI extraction &bull; Verified provider pricing architecture</p>
        </div>
      </div>
    </footer>
  );
}
