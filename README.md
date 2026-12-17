# SpendLens

SpendLens is an LLM API Cost Optimizer that helps developers, startups, and engineering teams analyze their AI API spending, discover suitable lower-cost models, and calculate potential monthly and annual savings.

## Monorepo Structure

```text
spendlens/
  shared/             # Shared verified pricing catalog & deterministic BigInt cost engine
  client/             # React + TypeScript + Vite + Tailwind CSS frontend
  server/             # Node.js + Express + TypeScript + Zod backend
  docs/               # Additional technical & product documentation
  .github/workflows/  # CI pipeline configuration
  vercel.json         # Vercel SPA build and client-side routing config
  render.yaml         # Render backend web service config
```

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm

### Environment Setup

Copy the example environment files and fill in your credentials locally (never commit `.env` files):

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Required environment variable names:

- **Frontend (`client/.env` / Vercel)**
  - `VITE_API_BASE_URL` — Public backend API base URL (e.g. `http://localhost:4000` locally or your deployed Render URL)
- **Backend (`server/.env` / Render — keep secrets server-side only)**
  - `NODE_ENV` — `development` or `production`
  - `PORT` — Server listen port (`4000` locally; injected automatically by Render)
  - `CLIENT_ORIGIN` — Allowed frontend origin(s), single URL or comma-separated (e.g. `http://localhost:5173` locally or `https://your-app.vercel.app`)
  - `SUPABASE_URL` — Supabase project URL
  - `SUPABASE_SECRET_KEY` — Supabase server secret key (`sb_secret_...`)
  - `GROQ_API_KEY` — Groq API key for natural-language workload extraction

### Install Dependencies

```bash
npm install
```

### Development Commands

```bash
# Start both frontend and backend in development mode
npm run dev

# Start frontend only (Vite)
npm run dev:client

# Start backend only (Express + tsx watch)
npm run dev:server
```

### Production Build & Start Commands

```bash
# Build all workspaces (shared -> server -> client)
npm run build

# Build and start backend in production
npm run build:server
npm run start:server

# Build frontend for static hosting
npm run build:client
```

### Quality & Verification Commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```
