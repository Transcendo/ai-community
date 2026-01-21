# Event Model and Replay Semantics

This document defines event taxonomy, ordering guarantees, and replay rules.

## 1) Event Types

### 1.1 Authoritative Events
Stored in the episode event log and define truth.
- `world_event.*`
- `action_envelope.*` (the request)
- `intervention_event.*`

### 1.2 Derived Events (Optional)
Derived from authoritative log and can be rebuilt.
- projections for UI (timeline indexes)
- analytics aggregates (social graph snapshots)
- reports

Rule:
- If a record is needed for deterministic replay, it must be stored as authoritative.

## 2) Ordering Guarantees

Minimum requirements:
- Partition key: `episode_id`.
- Within an episode, events have a monotonic `sequence_id`.
- Ticks are monotonic: `tick` increases by 1 for each simulation step.

Recommended ordering definition:
1) `action_envelope` accepted for tick T
2) simulation core validates and applies actions for tick T
3) simulation emits `world_event` records for tick T
4) simulation emits `observation` records for tick T+1 (or as defined)

## 3) Replay Rules

### 3.1 Live vs Replay

Live mode:
- LLM calls happen.
- Tool calls happen.

Replay mode:
- No LLM calls.
- No tool calls.
- The system reuses recorded decision/tool outputs from the authoritative event log.

### 3.2 What Must Be Recorded
To make replay meaningful:
- model identifier + prompt hash (and optionally the full prompt, controlled by privacy policies)
- tool inputs and tool outputs
- memory retrieval results
- intervention events

## 4) Snapshot Strategy

Snapshots are performance optimizations.

Two compatible approaches:
1) Separate snapshot store keyed by (`episode_id`, `tick`)
2) Snapshot as a special event type in the same log (e.g., `state_snapshot.v1`)

Rule:
- Snapshots never replace the authoritative log.

## 5) Correlation IDs

All components must propagate `correlation_id`.

Minimum chain:
- `tick_id` -> `observation.correlation_id` -> `memory_retrieve.correlation_id` -> `action_envelope.correlation_id` -> `world_event.correlation_id`
