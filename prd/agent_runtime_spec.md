# Agent Runtime Spec (MVP)

This document defines how agent decisions are produced and recorded.

## 1. Inputs

At each tick T, for each agent:
- the current `Observation` payload
- optional memory retrieval results
- the agent profile (traits/goals)
- budgets/permissions

## 2. Outputs

The agent runtime must write:
- `memory_retrieve.v1` record (for traceability)
- `action_envelope.v1` record

If `permissions.requires_approval == true`:
- action is queued (see `approval_queue_items`)
- world does not apply it until approved

## 3. Budgets and Sandbox

Budgets (enforced per tick):
- token budget
- tool calls budget
- latency budget

Sandbox defaults:
- deny network/filesystem tools unless explicitly allowed

Budget violations:
- must be recorded (event or telemetry)
- must not crash the episode

## 4. Decision Recording

`action_envelope.v1` must include:
- `policy_id`
- model identifier
- prompt hash
- retrieval reference

This is required for replay and for Gate C (explainability) in `prd/evaluation_plan.md`.
