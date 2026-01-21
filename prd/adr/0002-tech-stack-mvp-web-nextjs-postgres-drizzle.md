# ADR 0002: MVP Tech Stack (Web-first, Next.js + Postgres + Drizzle)

## Status
Accepted

## Context
We decided Web is the only in-scope delivery surface for MVP (see ADR 0001).

The MVP requires:
- A Web operator console (timeline, inspector, interventions, replay).
- A Postgres-backed append-only event log.
- Real-time server -> client event streaming.

## Decision
Select the following MVP stack:
- Web: Next.js (App Router)
- Server runtime: Node.js + TypeScript
- DB: PostgreSQL
- ORM/migrations: Drizzle ORM + drizzle-kit
- Real-time stream: SSE (default), WebSocket optional

## Options Considered

### Option A: Next.js full stack (chosen)
Pros:
- Single language across UI + API.
- Fast iteration and deployment.
- Easy API routes and streaming.
Cons:
- Requires careful handling for long-running streams and serverless environments.

### Option B: Separate server (Fastify/Nest) + separate web app
Pros:
- Clear separation and long-lived connections are simpler.
Cons:
- More moving parts early.

### Option C: Python backend + React
Pros:
- Strong agent ecosystem.
Cons:
- Splits languages; conflicts with Drizzle/TS-first schema.

## Tradeoffs
- We accept some operational constraints to keep MVP iteration fast and web-first.
- If streaming constraints become problematic, we can split the server later without changing the data model.

## Consequences
- DB schema will be authored in Drizzle and versioned in repo.
- API contracts in `prd/api_contracts.md` will be implemented in Next route handlers.

## Revisit Triggers
- If SSE/WebSocket stability under load is unacceptable.
- If the simulation runtime needs heavy compute isolation and cannot co-exist with the web server.
- If we need multi-world scaling earlier than expected.
