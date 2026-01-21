# Simulation Engine Spec (MVP)

This document specifies the simulation engine behavior precisely enough to implement and test.

## 1. Tick Semantics

- Time is discrete. Each episode runs from tick 0 to tick `max_ticks - 1`.
- A tick is the atomic unit for applying actions and emitting world events.

## 2. Tick Processing Order (MVP)

For tick T:
1) Load inputs for tick T:
   - operator interventions scheduled at tick T
   - approved actions targeting tick T
2) Validate inputs:
   - intervention validators (type allowlist, schema)
   - action validators (allowed action types, payload constraints)
3) Apply inputs to derived world state
4) Emit `world_event.v1` events that represent the effects
5) Produce per-agent observations for tick T
6) Persist optional snapshot (configurable)

## 3. Invariants

- Every emitted world event must be attributable to an input (action or intervention) via `correlation_id`.
- Operator interventions cannot mutate raw state directly (MVP).
- Validation failures must not crash the episode; they produce an error event (can be derived or authoritative per design).

## 4. World Model (MVP)

Aligned with `prd/scenario_mvp.md`.

State includes:
- agent location
- optional energy/money scalars
- messages (as events; optionally a projection)

## 5. Output Requirements

- Events must be written with monotonic `sequence_id`.
- Observations must respect visibility rules.
