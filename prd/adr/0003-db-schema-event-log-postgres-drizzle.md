# ADR 0003: Database Schema (Event Log + Supporting Tables)

## Status
Accepted

## Context
The platform must be replayable and auditable. This strongly implies an append-only authoritative event log.

We also need:
- Efficient timeline queries.
- Efficient audit/intervention queries.
- Agent inspection (observation/retrieval/decision chain).

## Decision
Adopt a Postgres schema centered on an append-only `events` table with:
- per-episode monotonic `sequence_id`
- `tick`, `type`, `agent_id`, `operator_id`
- `correlation_id` (+ optional `causation_id`)
- `payload` as jsonb

Add supporting tables:
- `worlds`, `episodes`, `agents`
- `snapshots` (optional optimization)
- `memories`, `memory_retrievals`
- `approval_queue_items`

TypeScript schema lives in `db/schema.ts`.
Design details live in `prd/db_schema.md`.

## Options Considered

### Option A: Single events table + jsonb payload (chosen)
Pros:
- Minimal schema friction; supports evolution via event versioning.
- Replay and audit are straightforward.
Cons:
- Some queries require JSON parsing or derived projections.

### Option B: Strongly typed tables per event type
Pros:
- Faster queries, stronger constraints.
Cons:
- Schema evolution is expensive and brittle for agent systems.

## Tradeoffs
- We bias toward correctness, auditability, and evolution.
- We accept that some high-level analytics should be computed via projections.

## Consequences
- All features must emit authoritative events to `events`.
- Migrations should be additive; avoid rewriting authoritative history.

## Revisit Triggers
- If event volume grows beyond what Postgres can handle for timeline queries without partitioning.
- If JSONB query patterns become the dominant bottleneck.
