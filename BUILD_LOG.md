# Build Log

## Phase 0 — Monorepo & Environment Initialization

- **Date**: 2026-12-11
- **Completed**:
  - Initialized npm workspace monorepo (`client/`, `server/`, `docs/`, `.github/workflows/`).
  - Configured TypeScript, ESLint (flat config), Prettier, and GitHub Actions CI.
  - Added `.env.example` files for client and server without real secrets.

## Phase 1 — SpendLens Landing Page

- **Date**: 2026-12-15
- **Completed**:
  - Implemented dark charcoal & off-white visual system with teal/emerald accents.
  - Built modular landing sections (`Navbar`, `HeroSection`, `CapabilitiesSection`, `WorkflowSection`, `ArchitectureSection`, `FaqSection`, `LandingCta`, `Footer`).

## Phase 2 — Workload Analyzer & AI Intake

- **Date**: 2026-12-15
- **Completed**:
  - Built `/analyzer` with selectable provider/model cards, 7 task types, Zod integer validation, and live workload summary panel.
  - Implemented server-only `POST /api/workloads/extract` using `groq-sdk` with strict Zod validation and safe missing-key (`503`) handling.

## Phase 3 — Verified Pricing Catalog & Deterministic Cost Engine

- **Date**: 2026-12-15
- **Completed**:
  - Verified official API pricing as of `2026-12-15` across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
  - Created `@spendlens/shared` workspace (`shared/`) as the single source of truth for model catalog, decimal-safe `BigInt` picodollar cost math, and context/tier/cost candidate filtering.
  - Added `GET /api/catalog` and `POST /api/workloads/analyze` endpoints on the backend.
  - Connected `/analyzer` to `/analyzer/results` with KPI summary cards, input/output breakdown table, Recharts stacked bar chart, candidate filtering, and pricing source metadata.

## Phase 4 — Supabase Backend Integration

- **Date**: 2026-12-15
- **Completed**:
  - Updated startup environment validation (`server/src/config/env.ts`) to require `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
  - Added reusable server-only Supabase admin client (`server/src/config/supabase.ts`) and repository layers for `saved_analyses` and `leads`.
  - Implemented `POST /api/analyses`, `GET /api/analyses`, `GET /api/analyses/:id`, `GET /api/analyses/shared/:shareToken` (enforcing `is_public = true`), and `POST /api/leads` with Zod validation and safe error handling.
  - Added mocked Supabase unit & Supertest integration tests in `server/src/persistence.test.ts`.

## Phase 5 — Frontend Persistence, Saved Analyses, Public Sharing & Lead Capture

- **Date**: 2026-12-15
- **Completed**:
  - Extended `client/src/services/workloadApi.ts` with typed helpers for saving, listing, loading by ID, loading public shares, and submitting leads.
  - Added `SaveAnalysisCard` and `LeadCaptureCard` on `/analyzer/results` alongside shared `AnalysisOverview`.
  - Added `/saved` (`SavedAnalysesPage`), `/saved/:id` (`SavedAnalysisDetailPage`), and `/shared/:shareToken` (`SharedAnalysisPage`) routes with loading, empty, error, and private/not-found states.
  - Added mocked frontend tests in `client/src/pages/PersistencePages.test.tsx`.

## Pre-Deployment Pricing Catalog Audit

- **Date**: 2026-12-16
- **Completed**:
  - Audited all 6 providers and model entries against official documentation (`PRICING_SOURCES.md`, `MODEL_TIERS.md`, `shared/src/pricingCatalog.ts`).
  - Removed `gpt-5.4` (not actively featured on OpenAI's active GPT-6 pricing matrix).
  - Corrected Mistral Small 4 and Ministral 3 (8B/3B) context windows (`256,000` -> `262,144`), and added verified Groq cached input rates (`openai/gpt-oss-120b`: `$0.17`, `openai/gpt-oss-20b`: `$0.09`).
  - Expanded pricing notes for cache writes, OpenAI >272K long-context rates & regional uplifts, Anthropic Haiku 5.5 >100K tiers, Google Gemini 4 Flex/Standard plans & unified 1M pools, and scheduled Gemini 3.8 Flash rate change (`2027-01-01`).
