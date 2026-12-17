# Tests

## Test Stack

- **Shared Engine (`shared/`)**: Vitest (`node` environment).
- **Frontend (`client/`)**: Vitest + React Testing Library + `@testing-library/jest-dom` (`jsdom` environment).
- **Backend (`server/`)**: Vitest + Supertest (with mocked Groq and Supabase clients — no live database or external API required).

## Commands

```bash
npm run test          # Run all workspace tests (shared, client, server)
npm run test:shared   # Run pricing & cost engine unit tests
npm run test:client   # Run frontend component & route tests
npm run test:server   # Run backend API & persistence tests
```

## Coverage Summary

- `shared/src/costEngine.test.ts` (10 tests):
  - Input cost, output cost, combined monthly cost, and annual projection
  - Zero output tokens
  - Large token volumes (1T+ tokens) and decimal precision (`0.1 + 0.2`)
  - Missing / `contact_sales` (`null`) pricing handling
  - Invalid and retired model rejection
  - Context-window incompatibility filtering and oversized workload warnings
  - Cheaper alternative calculation, savings percentage, and costlier alternative rejection
  - Empty candidate list with explanation when no eligible lower-cost tier exists
  - Catalog audit invariants (official URLs, verification date, no zero-price placeholders, and verified model/context/cache corrections)
- `client/src/App.test.tsx` (5 tests):
  - Landing page landmarks, sections, accessible FAQ accordion, mobile navigation, and navigation to `/analyzer`
- `client/src/pages/AnalyzerPage.test.tsx` (8 tests):
  - 6-provider selection, provider-specific model filtering & reset, required & numeric Zod validation, navigation to `/analyzer/results` with deterministic cost breakdown & edit-back flow, Contact-Sales unavailable pricing view, missing `GROQ_API_KEY` error handling, and AI extraction form population
- `client/src/pages/PersistencePages.test.tsx` (5 tests):
  - Saving private vs. public analyses (`POST /api/analyses`) and displaying share URL only when `shareToken` is returned
  - Save API failure handling
  - Listing saved analyses (`GET /api/analyses`) with empty state and opening an individual saved analysis (`GET /api/analyses/:id`)
  - Public shared analysis view and private/not-found handling (`GET /api/analyses/shared/:shareToken`)
  - Lead capture validation and submission (`POST /api/leads`)
- `server/src/app.test.ts` (12 tests):
  - `/health`, `/api/catalog`, `/api/workloads/extract`, `/api/workloads/analyze`, and 404 routes
- `server/src/persistence.test.ts` (10 tests):
  - Startup env validation (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`)
  - Mocked `saved_analyses` repository (create, list, findById, findPublicByShareToken with `is_public = true`, private `shareToken` masking, and error wrapping)
  - Mocked `leads` repository (create and error wrapping)
  - Supertest integration for `POST /api/analyses`, `GET /api/analyses`, `GET /api/analyses/:id`, `GET /api/analyses/shared/:shareToken`, `POST /api/leads`, invalid input (`400`), safe DB failures (`500`), and unconfigured DB (`503`)
