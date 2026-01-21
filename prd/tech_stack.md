# Tech Stack (MVP: Web-first)

This file records the selected MVP tech stack to unblock implementation. It complements `prd/tech_stack_criteria.md`.

## MVP Target
- Web operator console (single tenant/internal first).
- Postgres-backed append-only event log with replay.
- Real-time updates to the UI via SSE or WebSocket.

## Selected Stack (MVP)

### Language / Runtime
- TypeScript + Node.js

Rationale:
- Matches Drizzle ORM and enables a single language across web UI + server.

### Web Framework
- Next.js (App Router)

Rationale:
- Web-first console; strong full-stack ergonomics.
- Easy route handlers for APIs; SSR/SPA flexibility.

### Database
- PostgreSQL

Rationale:
- Strong JSONB support for event payloads.
- Indexing and query flexibility for timeline/audit.

### ORM / Migrations
- Drizzle ORM + drizzle-kit

Rationale:
- Strong TypeScript typing, explicit schema.
- Good fit for an event-log-first schema.

### Real-time Transport
- SSE for event stream (default)
- WebSocket optional (later)

Rationale:
- SSE is simpler for one-way server->client event streams.

### Auth (MVP)
- Minimal role-based auth (viewer/operator/admin)

Rationale:
- Required for safe interventions and audit.
- Can start with a single shared admin for MVP.

## Deferred
- Discord integration
- Steam client
- Kafka / heavy event bus
- Multi-tenant RBAC
