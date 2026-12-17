# Architecture

## Overview

SpendLens is structured as a TypeScript monorepo separating shared domain/pricing logic (`shared/`), the browser SPA (`client/`), and the Express API server (`server/`).

## Boundaries & Responsibilities

- **Shared Package (`shared/`, `@spendlens/shared`)**: Single source of truth for provider/model pricing metadata (`MODEL_CATALOG`, `PROVIDER_CATALOG`, `TASK_TYPE_OPTIONS`), decimal-safe `BigInt` cost calculations (`calculateWorkloadCost`), and recommendation filtering (`analyzeWorkload`). Contains zero secrets and zero Node/browser runtime dependencies.
- **Frontend (`client/`, `@spendlens/client`)**: React + Vite SPA using Tailwind CSS, React Router, Recharts, and Lucide React.
  - `/` — Landing page
  - `/analyzer` — AI-assisted & structured workload intake form with Zod validation
  - `/analyzer/results` — Cost breakdown, Recharts comparison chart, candidate savings, Save/Share card (`POST /api/analyses`), and Lead Capture form (`POST /api/leads`)
  - `/saved` — Saved analyses directory (`GET /api/analyses`)
  - `/saved/:id` — Individual saved analysis detail view (`GET /api/analyses/:id`)
  - `/shared/:shareToken` — Read-only public share view (`GET /api/analyses/shared/:shareToken`)
  - Never holds private API keys (`GROQ_API_KEY`, `SUPABASE_SECRET_KEY`) or performs direct database/LLM provider calls.
- **Backend (`server/`, `@spendlens/server`)**: Express.js API server written in TypeScript with Zod validation and `@supabase/supabase-js`.
  - Validates required startup credentials (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`) in [env.ts](file:///C:/Users/dilee/OneDrive/Desktop/spendlens/server/src/config/env.ts) and instantiates a backend-only Supabase admin client (`persistSession: false`) in [supabase.ts](file:///C:/Users/dilee/OneDrive/Desktop/spendlens/server/src/config/supabase.ts).
  - `GET /health` — Service liveness probe
  - `GET /api/catalog` — Serves the verified provider, model, and task catalog
  - `POST /api/workloads/extract` — Server-only Groq SDK extraction from natural-language descriptions (16 KB JSON limit, strict Zod validation)
  - `POST /api/workloads/analyze` — Validates workload parameters and executes deterministic cost & candidate analysis
  - `POST /api/analyses` — Validates workload, recomputes results server-side, generates a cryptographic `share_token`, and persists to `saved_analyses`
  - `GET /api/analyses` — Lists recent saved analyses from `saved_analyses`
  - `GET /api/analyses/:id` — Retrieves a saved analysis by UUID
  - `GET /api/analyses/shared/:shareToken` — Retrieves a shared analysis only when `is_public = true`
  - `POST /api/leads` — Validates and persists lead submissions to `leads`
- **Database (Supabase PostgreSQL)**: Privileged operations occur exclusively through the Express backend repository layer ([analysisRepository.ts](file:///C:/Users/dilee/OneDrive/Desktop/spendlens/server/src/repositories/analysisRepository.ts), [leadRepository.ts](file:///C:/Users/dilee/OneDrive/Desktop/spendlens/server/src/repositories/leadRepository.ts)) against `saved_analyses` and `leads`, without permissive public RLS policies.
- **CI (`.github/workflows/ci.yml`)**: Runs formatting checks, linting, typechecking, tests, and production builds across workspaces.
