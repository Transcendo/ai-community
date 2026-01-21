# Tech Stack Selection Criteria (Doc-first)

Tech stack selection happens after PRD + architecture contracts.

## 1) Selection Principles
- Prefer boring, well-supported components.
- Optimize for replayability + observability + developer velocity.
- Avoid premature distributed complexity in MVP.

MVP constraint:
- Web operator console is required for MVP (Discord/Steam are explicitly out of MVP scope).

## 2) Criteria

### Must-Haves
- Can store an append-only event log.
- Supports replay and querying by `episode_id`, `tick`, `agent_id`.
- Supports correlation IDs and structured logs.
- Has a clear story for sandboxing tool execution.

### Scored Criteria (0-5)
- Developer velocity
- Operational complexity
- Cost
- Observability tooling ecosystem
- Data model evolution (schema versioning)
- Local dev ergonomics

## 3) Component Options to Evaluate

### Simulation Runtime Language
- Python: fast iteration, rich agent ecosystem.
- TypeScript/Node: good for full-stack, typed events.
- Go: strong concurrency/perf, more upfront engineering.

### Event Log Storage
- PostgreSQL append-only table (MVP-friendly)
- EventStoreDB (purpose-built)

### Event Bus
- In-process pub/sub (MVP)
- Redis Streams / NATS (lightweight)
- Kafka (heavyweight, later)

### Vector / Memory Store
- Postgres + pgvector
- Dedicated vector DB (later)

### Operator Console
- Web UI + WebSocket/SSE

## 4) Decision Artifacts
- ADR required for each major component.
- Each ADR must list: options, tradeoffs, rationale, revisit triggers.
