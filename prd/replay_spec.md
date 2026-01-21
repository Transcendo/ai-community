# Replay Spec (MVP)

This document defines how replay should work and how divergence is detected.

## 1. Live vs Replay

Live:
- Agents may call LLM/tools.
- Tool outputs must be recorded if needed for deterministic replay.

Replay:
- No external calls (LLM/tools/network).
- Use recorded artifacts.

## 2. Determinism Contract

Replay is deterministic given:
- initial scenario configuration (world + agents + seed)
- authoritative event log

## 3. Divergence Detection

Replay comparison is based on authoritative `events` ordered by `(episode_id, sequence_id)`.

First divergence definition:
- the smallest `sequence_id` where either:
  - event `type` differs
  - or payload differs (strict JSON equality in MVP)

Output:
- `first_divergence_sequence_id`
- a brief diff summary
