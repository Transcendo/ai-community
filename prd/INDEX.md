# PRD Index (Table of Contents)

This is the canonical index of docs in `prd/`.

## Core Product Docs
- `prd/PRD_AI_Truman_World.md`: product requirements (requirements IDs + traceability).
- `prd/scenario_mvp.md`: the concrete MVP scenario used for acceptance.
- `prd/rollout_roadmap.md`: delivery surface roadmap (Web-first; others deferred).

## Architecture and Contracts
- `prd/system_architecture.md`: system components + data flow + replay boundaries.
- `prd/architecture_contracts.md`: domain contracts (WorldState/Tick/Observation/etc).
- `prd/event_model.md`: authoritative vs derived events, ordering, replay rules.
- `prd/event_types.md`: canonical event type catalog + payload shapes.

## Operator + Web
- `prd/operators_playbook.md`: god-mode semantics (approval queue, interventions).
- `prd/web_console_ia.md`: Web console information architecture.
- `prd/api_contracts.md`: API contracts required by the Web console.
- `prd/web_mvp_acceptance_checklist.md`: manual acceptance script.

## Memory / Runtime
- `prd/agent_runtime_spec.md`: agent runtime loop + budgets + recording.
- `prd/memory_spec.md`: memory write/retrieve rules.
- `prd/simulation_engine_spec.md`: tick semantics and invariants.
- `prd/replay_spec.md`: replay and divergence detection.

## Evaluation
- `prd/evaluation_plan.md`: gates, metrics taxonomy, episode report template.

## Tech and Data
- `prd/tech_stack_criteria.md`: selection criteria.
- `prd/tech_stack.md`: selected MVP stack (Web-first).
- `prd/db_schema.md`: Postgres schema design.
- `db/schema.ts`: Drizzle ORM schema definition.

## References and Decisions
- `prd/references.md`: external references + takeaways.
- `prd/decisions.md`: decision log for non-ADR decisions.
- `prd/adr/`: architecture decision records.
