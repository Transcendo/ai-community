# Database Schema (Postgres + Drizzle)

This document defines the MVP database schema and indexing strategy.

Source of truth for TypeScript schema code:
- `db/schema.ts`

The schema is designed to satisfy:
- Timeline queries (`GET /api/episodes/:episode_id/events`)
- Audit queries (`GET /api/audit/interventions`)
- Agent inspection snapshots
- Replay fidelity gates in `prd/evaluation_plan.md`

## 1. Core Tables

### 1.1 worlds
Stores world templates/configurations.

Key columns:
- `id` (uuid)
- `name`
- `config` (jsonb)
- `created_at`

### 1.2 episodes
Stores episode run metadata.

Key columns:
- `id` (uuid)
- `world_id` (fk)
- `scenario_name`
- `seed`
- `status` (created/running/paused/completed/failed/replaying)
- `current_tick`, `max_ticks`
- `created_at`, `updated_at`

Query patterns:
- list recent episodes
- show episode status and tick

### 1.3 agents
Stores agent metadata scoped to an episode.

Key columns:
- `id` (uuid)
- `episode_id` (fk)
- `name`
- `role`
- `traits` (jsonb string array)
- `goals` (jsonb)
- `created_at`

## 2. Authoritative Event Log

### 2.1 events

Append-only event log.

Key columns:
- `id` (uuid primary key)
- `episode_id` (fk)
- `sequence_id` (bigserial; monotonic within episode)
- `tick` (int)
- `type` (text; versioned, e.g. `world_event.v1`, `intervention_event.v1`)
- `agent_id` (nullable fk to agents)
- `operator_id` (nullable; for interventions)
- `correlation_id` (uuid)
- `causation_id` (uuid nullable)
- `payload` (jsonb)
- `created_at` (timestamptz)

Indexes (MVP):
- unique `(episode_id, sequence_id)`
- `(episode_id, tick)`
- `(episode_id, agent_id)`
- `(episode_id, type)`
- `(episode_id, correlation_id)`
- `(episode_id, operator_id)` for audit

Notes:
- Replay consumes authoritative events only.
- Derived projections can be rebuilt; do not treat them as authoritative.

### 2.2 snapshots (optional for MVP)

Stores point-in-time derived world state for fast loads.

Key columns:
- `episode_id`
- `tick`
- `state` (jsonb)
- `created_at`

Primary key:
- `(episode_id, tick)`

## 3. Memory Tables (MVP)

We record memory operations to support inspection.

### 3.1 memories
- `id` (uuid)
- `episode_id` (fk)
- `agent_id` (fk)
- `tick`
- `content` (text)
- `importance` (real)
- `source_event_ids` (jsonb; array of uuid strings)
- `created_at`

### 3.2 memory_retrievals
- `id` (uuid)
- `episode_id` (fk)
- `agent_id` (fk)
- `tick`
- `query` (text)
- `results` (jsonb)
- `created_at`

## 4. Approval Queue (Operator)

### 4.1 approval_queue_items

Queue item references one proposed action.

Key columns:
- `id` (uuid)
- `episode_id` (fk)
- `tick`
- `agent_id` (fk)
- `action_event_id` (fk to `events.id`) - the original action envelope event
- `status` (pending/approved/denied/overridden/expired)
- `decision_reason` (text)
- `decided_by_operator_id` (uuid nullable)
- `override_action` (jsonb nullable)
- `created_at`, `decided_at`

Note:
- The authoritative record of approvals/denials/overrides must still be emitted to `events` as `intervention_event.*`.

## 5. Schema Code and Migrations

- Drizzle schema code lives in `db/schema.ts`.
- Migration strategy:
  - Use schema versioning in event `type` names.
  - Avoid destructive migrations for authoritative logs; prefer additive columns and new event versions.
