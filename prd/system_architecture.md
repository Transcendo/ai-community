# System Architecture (Web-first MVP)

This document describes the end-to-end system architecture and module boundaries.

Core principle:
- Authoritative truth is an append-only event log.
- Everything else is either a command producer (agents/operators) or a projection consumer (web UI, reports).

## 1. Components

### 1.1 Web Operator Console
- Reads: timeline, agent snapshots, audit views, replay status.
- Writes: control actions, approvals/denials/overrides, safe interventions.
- Receives real-time updates via SSE/WS.

### 1.2 API Server (Web-first)
- Implements endpoints in `prd/api_contracts.md`.
- Enforces roles (viewer/operator/admin).
- Validates all operator actions.
- Writes authoritative `events` records.

### 1.3 Simulation Engine
- Advances the episode tick-by-tick.
- Consumes:
  - approved actions
  - interventions
- Produces:
  - world events
  - observations
- Must be replayable (no hidden state outside event log + optional snapshots).

### 1.4 Agent Runtime
- For each agent at each tick:
  - receives observation
  - performs memory retrieval
  - decides an action envelope
- Writes decision artifacts to the event log.
- Must obey budgets and tool sandbox.

### 1.5 Persistence

Authoritative:
- Postgres `events` table.

Supporting:
- `episodes`, `agents`, `memories`, `memory_retrievals`, `approval_queue_items`.
- `snapshots` optional optimization.

## 2. Data Flow (Live)

1) Tick T starts
2) Simulation collects pending inputs for tick T:
- operator interventions
- approved actions
3) Simulation applies inputs -> emits `world_event` records
4) Simulation computes observations for tick T (or T+1; pick one and keep consistent)
5) Agent runtime consumes observations -> writes:
- memory retrieval records
- action envelopes (queued if approval required)
6) Operator may approve/deny/override queued actions
7) Repeat

## 3. Replay Mode

Replay is a deterministic re-execution that:
- consumes authoritative event log
- does not call LLMs or external tools
- can verify divergence and produce the first differing `sequence_id`

## 4. Module Boundaries

Hard boundaries:
- Simulation engine is the only component allowed to mutate world truth.
- Operator actions go through validators and are recorded as authoritative events.
- Agent runtime cannot mutate world directly; it proposes actions.

## 5. Scaling Notes (Post-MVP)

- Multi-world concurrency: shard by `episode_id`.
- Heavy analytics: build projections instead of querying JSONB repeatedly.
- If timeline query becomes expensive: partition events by episode or time.
