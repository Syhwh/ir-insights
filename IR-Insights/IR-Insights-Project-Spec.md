# IR Insights — Senior Full Stack Portfolio Project

**Purpose:** A deliberately scoped MERN project designed to generate *senior-level signal* for the Svitla Systems Senior Full Stack Developer role (client: AI-driven Investor Relations Ops platform). This is not a bigger CRUD app — every feature here forces an architectural decision a mid-level developer would not make, and every decision is documented so it reads as senior in an interview.

**The one-line pitch for your interview:** *"A multi-tenant investor-relations dashboard with strict tenant isolation, real-time investor-activity streaming, and a scheduled market-data ingestion pipeline — built to demonstrate how I think about isolation, reliability, and scale in a permissioned-data SaaS."*

---

## 1. Why this project (map to the JD)

| JD requirement | How this project proves it |
|---|---|
| "Lead development of major software components, systems, and features" | Multi-tenant core, real-time layer, and ingestion worker are three distinct subsystems |
| "Comfortable working without routine supervision" | Full ownership: design → test → CI → containerize → document |
| "Technical planning and implementation-level design" | Architecture Decision Records (ADRs) + a "scale to 100x" doc |
| "Ensure software is well-documented" | README, ADRs, API docs, inline rationale |
| "Unit testing in accordance with established standards" | Testing pyramid: unit + integration + one e2e |
| "Mentor and coach the team" | PR templates + a written code-review philosophy doc |
| Domain: permissioned investor data, IR analytics | Tenant isolation + RBAC + shareholder-concentration analytics |

The domain is fintech-adjacent and compliance-sensitive. That means **security and correctness beat visual polish**. Build accordingly.

---

## 2. Scope discipline (read this first)

The single biggest mistake at this level is building wide and shallow. **Depth over breadth.** Better to ship four subsystems that are genuinely production-grade than twelve half-features.

**In scope (the senior slice):**
1. Multi-tenancy with enforced tenant isolation
2. Role-based access control (server-enforced)
3. Real-time investor-activity feed (SSE or WebSockets)
4. Scheduled market-data ingestion worker (idempotent upserts)
5. One hard analytics feature: shareholder-concentration aggregation
6. Full engineering hygiene: TypeScript, tests, CI, Docker, observability, docs

**Explicitly OUT of scope (say so in the README — knowing what to cut is senior signal):**
- Payment/billing
- Email/notification delivery infrastructure
- Fancy design system / pixel-perfect UI
- OAuth social login (use email/password + JWT; note you'd use an IdP in prod)
- Mobile

---

## 3. Domain model

The domain: public companies have **investors** (institutions/funds) who hold **positions** (shares) that change over time. IR teams watch this to understand their shareholder base.

**Core entities:**

- **Organization (tenant)** — a public company customer. The isolation boundary. Everything belongs to exactly one org.
- **User** — belongs to one org, has a role (`IR_ADMIN`, `ANALYST`, `READ_ONLY`).
- **Investor** — an institution (e.g., "Vanguard Group"). Global reference data, *not* tenant-scoped (real IR platforms share market reference data), but which investors are *relevant* is scoped per org.
- **Position** — investor X holds N shares of org Y as of date D. Tenant-scoped by org Y.
- **OwnershipChange** — an append-only event: position delta for (investor, org, date). This is your time-series.
- **ActivityEvent** — the thing that streams in real time: "Investor X increased position by 2%", "Meeting requested", "New institutional holder detected."

**Deliberate modeling tension (be ready to defend this):** Positions and ownership changes are relational/time-series data living in a document store. This is the *exact* tradeoff the interviewer will probe. Your ADR must state: Mongo chosen for developer velocity, flexible activity payloads, and org-scoped document locality; and that at scale you would move `OwnershipChange` time-series into Postgres (or a columnar/time-series store) because concentration analytics are aggregation-heavy and relational.

---

## 4. Architecture

```
┌─────────────┐     ┌──────────────────────────────┐
│  React SPA  │◄───►│  Express API (TypeScript)    │
│  (Vite/TS)  │ SSE │  - auth + tenant middleware  │
└─────────────┘     │  - RBAC guards               │
                    │  - domain routes             │
                    │  - /health, structured logs  │
                    └───────┬──────────────┬───────┘
                            │              │
                    ┌───────▼──────┐  ┌────▼─────────┐
                    │   MongoDB    │  │ Redis        │
                    │ (org-scoped) │  │ (pub/sub for │
                    └───────▲──────┘  │  SSE fan-out,│
                            │         │  cache)      │
                    ┌───────┴──────┐  └──────────────┘
                    │ Ingestion    │
                    │ Worker       │
                    │ (cron, mock  │
                    │  market feed)│
                    └──────────────┘
```

**Why Redis is here (senior signal):** SSE with a single Node process is easy; SSE across multiple instances requires a shared pub/sub bus so an event ingested on instance A reaches a client connected to instance B. Including Redis shows you're thinking beyond a single process. It also backs your concentration-analytics cache. If you want to keep infra minimal, you may stub this with an in-process EventEmitter — **but then you must write in the ADR why that doesn't scale horizontally.** That sentence is worth more than the Redis setup.

**Stack:**
- **Frontend:** React 18/19 + TypeScript + Vite, React Query for server state, minimal component lib (or hand-rolled — UI is not the point)
- **Backend:** Node + Express + TypeScript, Zod for input validation, Mongoose or the Mongo driver
- **DB:** MongoDB
- **Cache/PubSub:** Redis (or documented in-process fallback)
- **Worker:** Node process with `node-cron` or BullMQ
- **Tests:** Vitest/Jest, Supertest, one Playwright e2e
- **CI:** GitHub Actions
- **Container:** Docker + docker-compose for local orchestration

---

## 5. The four subsystems (build in this order)

### Subsystem 1 — Multi-tenancy + RBAC (the foundation)

This is the highest-signal part. Get it right and defensible.

**Requirements:**
- Every domain document carries an `orgId`.
- A **tenant middleware** resolves `orgId` from the authenticated JWT (never from a request body or query param — state this explicitly).
- A **repository/data-access layer** that *automatically* injects `orgId` into every query. No route handler should be able to issue an unscoped query. This is the key architectural move: isolation enforced structurally, not by remembering to add a filter each time.
- RBAC guards: middleware that checks role against a permission map. `READ_ONLY` cannot mutate; `ANALYST` can annotate; `IR_ADMIN` can manage users.
- Authorization enforced **server-side**. The UI hides buttons for UX, but the server rejects unauthorized calls regardless.

**Senior signal to document:** Write a short "Tenant Isolation Threat Model" — enumerate every path where cross-tenant leakage could happen (IDOR via guessable IDs, an unscoped aggregation, a populated reference pulling another org's data, a cache key missing orgId) and how each is closed. This document alone will impress in a security-sensitive domain.

**Acceptance test (must exist):** An integration test where user in Org A requests a Position belonging to Org B by its raw ID and receives 404 (not 403 — don't leak existence).

---

### Subsystem 2 — Real-time investor-activity feed

**Requirements:**
- Server pushes `ActivityEvent`s to connected clients scoped to their org.
- Use **SSE** (recommended for this one-directional feed — simpler than WebSockets, auto-reconnect, works over HTTP/2) *or* WebSockets. Pick one and defend the choice in an ADR.
- Fan-out via Redis pub/sub so it works with >1 API instance.
- Client shows a live-updating activity stream with optimistic reconnect handling.

**Survive-a-restart requirement (senior signal):** When a client reconnects after a dropped connection, it must not miss events. Implement a `Last-Event-ID` cursor: on reconnect, the client sends the last event id it saw, and the server replays missed events from a short-retention buffer (a capped Mongo collection or a Redis stream). Handling the reconnect gap is exactly what separates a senior real-time implementation from a demo.

**Acceptance test:** Simulate a disconnect, ingest 3 events during the gap, reconnect with `Last-Event-ID`, assert all 3 are delivered.

---

### Subsystem 3 — Market-data ingestion worker

**Requirements:**
- A scheduled worker (cron every N minutes) that pulls from a **mock market-data source** (a local JSON generator or a fixture file that mutates — no external API needed).
- Normalizes raw feed → `Position` / `OwnershipChange` upserts.
- **Idempotent**: re-running the same feed window produces no duplicates. Key on `(investorId, orgId, effectiveDate)`.
- Emits `ActivityEvent`s when it detects meaningful changes (e.g., position delta > threshold, new holder).
- Handles a poison record gracefully — one bad row doesn't kill the batch; it's logged and quarantined.

**Senior signal to document:** Note idempotency strategy, how you'd handle backpressure if the feed outpaced processing (queue + concurrency limit), and at-least-once vs exactly-once semantics. A paragraph on "what happens if the worker crashes mid-batch" is high value.

**Acceptance test:** Run the ingestion twice on the same fixture; assert document count and ownership-change count are unchanged after the second run.

---

### Subsystem 4 — Shareholder-concentration analytics

The "one hard domain feature." Forces an aggregation pipeline and a caching decision.

**Requirements:**
- Endpoint: given an org, return top holders, concentration metrics (e.g., % of float held by top 10, a Herfindahl-style concentration index), and holder-count trend over time.
- Implemented as a Mongo aggregation pipeline (`$match` scoped to org → `$group` → `$sort` → `$facet` for parallel metrics).
- **Cached** in Redis with an explicit invalidation strategy: cache key includes `orgId`, TTL-based, and invalidated when ingestion writes new positions for that org. Discuss the staleness tradeoff.

**Senior signal to document:** This is where you say "at scale, this aggregation on hot paths is why I'd move the time-series to Postgres/a warehouse and precompute rollups." Connect the modeling tension from §3 to a concrete performance concern here.

**Acceptance test:** Seed a known holding distribution, assert the concentration index matches a hand-computed value.

---

## 6. Engineering hygiene (the stuff that signals seniority quietly)

- **TypeScript everywhere**, strict mode. No `any` without a comment justifying it.
- **Input validation** at the boundary with Zod; never trust client input, especially not `orgId`.
- **Testing pyramid:**
  - Unit: pure logic (concentration math, feed normalization, permission map)
  - Integration: Supertest against a real test Mongo (use `mongodb-memory-server` or a disposable container) — this is where tenant-isolation tests live
  - E2E: one Playwright happy path (log in → see activity feed update → view concentration)
- **Observability:** structured JSON logging (pino), a `/health` and `/ready` endpoint, request-id propagation, and one deliberately traced slow path (the analytics query) with timing logs.
- **CI (GitHub Actions):** `lint → typecheck → test → build` on every PR. Include the badge in the README.
- **Docker:** multi-stage Dockerfile + docker-compose spinning up API, worker, Mongo, Redis. `docker-compose up` should give a working system — this "clone and run" experience is itself senior signal.
- **Secrets:** `.env.example`, nothing real committed.
- **Error handling:** a central error middleware, typed error classes, no leaking stack traces to clients.

---

## 7. Documentation deliverables (do NOT skip — this is the differentiator)

A mid-level dev ships code. A senior ships code *plus the reasoning*. Include:

1. **README** — what it is, architecture diagram, how to run, what's intentionally out of scope, and a "senior signal map" (what each part demonstrates).
2. **ADR folder** (`/docs/adr/`) — short Architecture Decision Records:
   - ADR-001: Why Mongo (and when I'd reach for Postgres)
   - ADR-002: SSE vs WebSockets for the activity feed
   - ADR-003: How tenant isolation is enforced structurally
   - ADR-004: Caching + invalidation strategy for analytics
3. **Tenant Isolation Threat Model** (`/docs/security.md`)
4. **"Scaling to 100x" doc** (`/docs/scaling.md`) — the single most senior artifact. Where do things break at 100x traffic/data? Concrete bottlenecks (the analytics aggregation, SSE connection count, ingestion throughput) and concrete fixes (read replicas, precomputed rollups, connection sharding, moving time-series to Postgres/warehouse, CDC).
5. **Code Review Philosophy** (`/docs/code-review.md`) — how you review to *teach*, mapping to the JD's "mentor and coach" requirement. This turns a code artifact into leadership evidence.

---

## 8. Milestone plan

Build iteratively; each milestone should leave `main` deployable.

**Milestone 0 — Skeleton (foundation)**
- Repo, TS config, Docker-compose (Mongo + Redis + API), CI pipeline green, `/health` endpoint, README stub. *Ship a running empty system first.*

**Milestone 1 — Auth + tenancy + RBAC**
- JWT auth, tenant middleware, auto-scoping repository layer, RBAC guards, the cross-tenant 404 integration test. *This is the most important milestone — do not rush it.*

**Milestone 2 — Domain + ingestion**
- Entities, mock feed, idempotent ingestion worker, the double-run idempotency test.

**Milestone 3 — Real-time feed**
- SSE/WebSocket layer, Redis fan-out, `Last-Event-ID` replay, reconnect test, live UI stream.

**Milestone 4 — Analytics**
- Concentration aggregation pipeline, Redis cache + invalidation, the hand-computed-value test.

**Milestone 5 — Polish + docs**
- E2E test, all ADRs, threat model, scaling doc, code-review doc, README final, observability pass.

If time is short, a defensible cut is Milestones 0–3 plus the docs, and describe Milestone 4 as "designed but not built" in the README (with the ADR still written). **Knowing what to cut and saying so is senior behavior.**

---

## 9. How to present it in the interview

Rehearse a 3-minute walkthrough:
1. **The pitch** (§ top) — one sentence.
2. **The hardest decision** — pick tenant isolation OR the modeling tension. Explain the tradeoff, not just the choice.
3. **Where it breaks at scale** — show you've thought past the demo (point at `scaling.md`).
4. **What you'd do differently / next** — self-critique is senior signal.

The interviewer should walk away thinking: *"This person makes deliberate tradeoffs, thinks about isolation and scale in a data-sensitive domain, tests the things that matter, and can teach."* That is exactly the JD.

---

## 10. Anti-patterns to avoid (these read as mid-level)

- Wide feature set, shallow everything.
- Authorization done only in the UI.
- `orgId` accepted from the request body/query.
- No tests, or only tests of trivial getters.
- A README that's just install steps with no reasoning.
- Real-time feed that breaks on reconnect and pretends that's fine.
- Ingestion that duplicates on re-run.
- Claiming "production-ready" with no observability, health checks, or error handling.
- No statement of what was intentionally left out.
