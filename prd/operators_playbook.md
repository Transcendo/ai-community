# Operator Playbook (God Mode)

This document defines precise operator workflows and semantics for "god mode".

Goal: eliminate ambiguity before implementation by specifying what the operator can do, what the system does, and what must be recorded for replay/audit.

## 0. Scope (MVP)

Covered:
- Pause/resume/step
- Agent action approval queue (approve/deny/override)
- Safe interventions (inject event, adjust budget/permissions)
- Operator annotations
- Replay expectations and audit requirements

Not covered (MVP):
- Raw world-state editing
- Multi-operator concurrency and complex RBAC
- Undo/rollback for arbitrary actions beyond replay-based analysis

## 1. Operator Roles (MVP)

### 1.1 Roles
- `viewer`: read-only (watch, inspect, replay)
- `operator`: can intervene (pause/step, approve/deny, inject safe event)
- `admin`: can change permissions/budgets and manage scenarios (may be same as operator in MVP)

### 1.2 Permissions Matrix

| Capability | viewer | operator | admin |
| --- | --- | --- | --- |
| Watch timeline | yes | yes | yes |
| Inspect agent (obs/retrieval/decision) | yes | yes | yes |
| Pause/resume/step | no | yes | yes |
| Approve/deny action | no | yes | yes |
| Override action | no | yes | yes |
| Inject safe event | no | yes | yes |
| Change agent budgets/permissions | no | no | yes |
| Create/edit scenario templates | no | no | yes |

## 2. Operator Surfaces (UI/API)

### 2.1 Timeline
Required filters (MVP):
- by `tick` range
- by `agent_id`
- by `event_type`

Required columns (MVP):
- `sequence_id` (monotonic within episode)
- `tick`
- `type`
- `agent_id` (if applicable)
- `correlation_id`

### 2.2 Agent Inspector
Must display (MVP):
- last `Observation`
- last `MemoryRetrieve` result set
- last `ActionEnvelope.decision` record
- last applied `WorldEvent` linked via `correlation_id`

## 3. Control Semantics

### 3.1 Pause/Resume/Step

Definitions:
- `pause`: simulation stops advancing ticks; no new agent decisions are executed.
- `resume`: simulation continues tick progression.
- `step(1)`: execute exactly one tick worth of processing and then re-pause.
- `step(n)`: execute exactly `n` ticks worth of processing and then re-pause.

Requirements:
- `pause` and `step` must be idempotent.
- Operator actions must be serialized and recorded as interventions.

Audit:
- Each control action emits `InterventionEvent`:
  - `pause.v1`, `resume.v1`, `step.v1`

### 3.2 Action Approval Queue

#### 3.2.1 When a Queue Is Used
An agent enters approval mode when:
- `permissions.requires_approval == true` for that agent (see `prd/architecture_contracts.md`).

In approval mode:
- Agent may propose actions, but the world does not apply them until approved.

#### 3.2.2 Queue Item Contract (Conceptual)

Each queued item corresponds to one `ActionEnvelope`.
Fields (minimum):
- `episode_id`, `tick`, `agent_id`
- `action_envelope_id` (or `event_id` if stored as authoritative record)
- `action` (type + payload)
- `decision` (policy_id, model, prompt_hash, retrieval_ref)
- `status`: `pending | approved | denied | overridden | expired`
- `created_at`

#### 3.2.3 Approval Decisions

Decision types:
- `approve`: apply the queued action as-is.
- `deny`: do not apply; the simulation should either (a) let the agent propose another action, or (b) apply a default no-op policy.
- `override`: replace the action with an operator-provided action.

Default behavior (MVP):
- If denied, the agent receives an observation that the action was denied, and may propose a new action next tick.

Timeouts:
- If an item stays `pending` beyond `approval_timeout_ticks` (default: 2 ticks), mark as `expired` and apply a safe fallback.
- Safe fallback (MVP default): `no_op`.

Audit:
- Every decision emits `InterventionEvent`:
  - `approve_action.v1`
  - `deny_action.v1`
  - `override_action.v1`
Each includes:
- `operator_id`
- reference to the original queued action (`action_envelope_id`)
- reason (free text)

### 3.3 Safe Interventions

MVP intervention primitives (explicit allowlist):
- `inject_event`: inject one of the predefined safe world events (e.g., `unexpected_rain.v1`, `community_meeting.v1`).
- `set_agent_budget`: update budgets for an agent.
- `set_agent_permissions`: update permissions for an agent.

Rules:
- No raw state edits.
- Each intervention must pass validators (type, schema, allowed range).

Audit:
- Each emits `InterventionEvent` with `reason` mandatory.

## 4. Replay and Audit Guarantees (Operator Actions)

### 4.1 Replay Contract

Replay must be able to reproduce outcomes given recorded authoritative inputs.

Therefore, all operator actions must be recorded as authoritative events:
- control plane: pause/resume/step
- approval queue decisions
- safe interventions

Replay mode must:
- disable external calls (LLM, tools, network)
- reuse recorded outputs (decisions/tool outputs) as needed

### 4.2 Audit Views

Minimum audit queries:
- list all interventions by operator_id
- list all interventions for agent_id
- list all approvals/denials/overrides

Required fields in audit record:
- who: `operator_id`
- when: `tick`, `sequence_id`, timestamp
- what: intervention type + payload
- why: `reason`

## 5. MVP Walkthrough Checklist (From Scenario)

This ties to `prd/scenario_mvp.md` so an operator can run a consistent demo.

1) Start episode and run until tick ~40
- Verify timeline is updating.

2) Enable approval queue for agent 3
- Emit `set_agent_permissions` intervention.

3) Deny one proposed action for agent 3 around tick ~60
- Confirm deny generates `deny_action.v1`.
- Confirm the world does not apply the denied action.

4) Inject `unexpected_rain.v1` at tick ~100
- Confirm intervention appears in timeline and influences subsequent observations.

5) Inject `community_meeting.v1` at tick ~160
- Confirm multiple agents react and communicate.

6) Replay
- Confirm replay includes all interventions and yields identical world-event sequence.

## 6. Open Questions (Operator Semantics)

- When an action is denied, should the agent retry in the same tick or next tick? (MVP default: next tick)
- Should overrides be allowed to violate agent permissions, or must they also be validated by the same world rules? (Recommended: validate through world rules)
- Do we need an "approval required" mode at tool-level in addition to action-level for MVP? (Recommended: action-level only for MVP)
