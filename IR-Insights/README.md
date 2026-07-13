# IR Insights

Multi-tenant investor-relations dashboard — **monorepo scaffold (Milestone 0)**.

This repo is the running-empty-system foundation described in
[`IR-Insights-Project-Spec.md`](./IR-Insights-Project-Spec.md). Infrastructure,
tooling, security hardening, and wiring are in place; **domain subsystems
(auth/tenancy, ingestion, real-time feed, analytics) are intentionally not
implemented** — that's the build work.

## Stack

| Layer      | Choice |
|------------|--------|
| Monorepo   | pnpm workspaces + Turborepo, TypeScript (strict) |
| Client     | React 19 + Vite, Tailwind CSS v4, shadcn/ui, Recharts, TanStack Query + axios |
| Server     | Node + Express, Mongoose, Zod, pino — helmet/CORS/rate-limit/compression, graceful shutdown, `/health` + `/ready` |
| Shared     | `@ir-insights/shared` — API + DTO contracts shared by client and server |
| Database   | MongoDB (local via Docker Compose) |
| Tooling    | ESLint (flat), Prettier, Vitest + Supertest, GitHub Actions CI, multi-stage Dockerfile |

## Layout

```
apps/
  client/   React 19 SPA (Vite, Tailwind v4, shadcn/ui, Recharts)
  server/   Express API (security, logging, health, Mongo connection)
packages/
  shared/   Shared TypeScript types/contracts
docker-compose.yml   Local Mongo (+ optional containerized API)
.github/workflows    lint -> typecheck -> test -> build
```

## Prerequisites

- Node >= 20 (22 recommended)
- pnpm >= 11 (`corepack enable`)
- Docker (for local MongoDB)

## Getting started

```bash
# 1. install
pnpm install

# 2. env files
cp .env.example .env                     # docker-compose (Mongo creds)
cp apps/server/.env.example apps/server/.env
cp apps/client/.env.example apps/client/.env

# 3. start Mongo
pnpm db:up

# 4. run everything (shared watch + API + client) in parallel
pnpm dev
```

- Client -> http://localhost:5173
- API -> http://localhost:4000 (`/health`, `/ready`, `/api`)

The client header shows a live API status dot driven by a TanStack Query call to
`/health` — green means the whole chain (client -> axios -> API -> Mongo) is wired.

### Everything in Docker

```bash
docker compose --profile full up    # Mongo + containerized API
```

## Scripts (root)

| Command           | What |
|-------------------|------|
| `pnpm dev`        | Turbo: shared watch + server + client |
| `pnpm build`      | Build all packages |
| `pnpm typecheck`  | Typecheck all |
| `pnpm lint`       | ESLint all |
| `pnpm test`       | Vitest (server) |
| `pnpm db:up` / `db:down` / `db:logs` | Local Mongo lifecycle |

## What's scaffolded vs. developer work

**In place:** monorepo + build graph, strict TS, Express with production
middleware (security headers, CORS, rate limiting, compression, structured JSON
logging with request-ids, central typed error handling, graceful shutdown),
Mongo connection lifecycle + readiness probe, shared contract package, React app
wired to component library + charts + server-state layer, CI, Docker.

**Not built (the spec's four subsystems):** JWT auth, tenant isolation +
auto-scoping repository layer, RBAC, market-data ingestion worker, real-time
activity feed (SSE + reconnect replay), shareholder-concentration analytics, and
the accompanying tests/ADRs/threat-model/scaling docs. See the spec for the
milestone plan.
