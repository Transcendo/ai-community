# Web Operator Console: Information Architecture (MVP)

This document specifies the Web-first operator console structure and user flows.

It is intentionally implementation-agnostic (no framework assumptions). It should be readable by product, design, and engineering.

## 0. Goals

- Provide a canonical surface for observing, intervening, and replaying episodes.
- Make the system debuggable: expose correlation chains and decision context.
- Keep MVP scope tight: support the scenario in `prd/scenario_mvp.md` and the operator semantics in `prd/operators_playbook.md`.

## 1. Primary Navigation (MVP)

Top-level pages:

1) Episodes
- Browse and open an episode.
- Start a new episode from a scenario (admin only in MVP).

2) Episode Viewer
- Timeline (events)
- Agent inspector
- Controls (pause/step/resume)
- Approval queue (if enabled)
- Intervention panel

3) Replay
- Replay controls
- Compare (optional in MVP; can be a basic "replay status" view)

4) Audit
- Query interventions by operator/agent/time

## 2. Routes / Deep Links (MVP)

Route format is illustrative.

- `/episodes`
- `/episodes/:episode_id`
- `/episodes/:episode_id?tick=:t`
- `/episodes/:episode_id/agents/:agent_id`
- `/episodes/:episode_id/agents/:agent_id?tick=:t`
- `/episodes/:episode_id/replay`
- `/audit?episode_id=:episode_id&agent_id=:agent_id&operator_id=:operator_id`

Deep link rules:
- Any Discord/notification integrations (future) must link to these.
- Deep links must be stable across releases.

## 3. Episode Viewer Layout

### 3.1 Regions

1) Header
- Episode metadata: `episode_id`, scenario name, seed, status (live/paused/replay).
- Current tick indicator.

2) Left: Timeline
- Filter bar: tick range, event type, agent.
- Table/list of events with `sequence_id`, `tick`, `type`, `agent_id`, `correlation_id`.

3) Right: Inspector
- Tabs:
  - Agent
  - Decision Trace
  - Memory
  - Interventions

4) Bottom: Control Bar
- Pause/resume
- Step 1 / step N
- Replay controls (navigate to replay page or inline)

### 3.2 Core Interactions

Timeline -> Inspector
- Clicking an event focuses the inspector on:
  - the related agent (if any)
  - the selected tick
  - the correlation chain

Inspector -> Timeline
- Selecting an agent highlights events for that agent.

## 4. Components and Requirements

### 4.1 Timeline (Events)

Must support:
- Filtering: tick range, event type, agent.
- Sorting: default by `sequence_id` ascending.
- Selecting an event to drive inspection.

Must display (columns):
- `sequence_id`
- `tick`
- `type`
- `agent_id` (if applicable)
- `correlation_id`

### 4.2 Agent Inspector

Must display (for a selected agent at a selected tick):
- last `Observation`
- last `MemoryRetrieve` result set
- last `ActionEnvelope.decision` record
- linked `WorldEvent` (via correlation)

MVP minimum: show raw JSON with light formatting.

### 4.3 Approval Queue

Shows pending action envelopes when `permissions.requires_approval == true`.

Queue item actions:
- Approve
- Deny
- Override (with operator-specified replacement action)

Must show:
- action type + payload
- decision summary (policy_id, model, prompt_hash)
- correlation_id
- status

### 4.4 Intervention Panel

MVP intervention primitives:
- pause/resume/step (control)
- inject safe event
- set agent budgets/permissions (admin only)

Each intervention must require:
- operator reason (free text)

### 4.5 Replay View

MVP:
- start replay from event log
- show replay status (pass/fail)
- show divergence details if fail (at least first differing `sequence_id`)

## 5. Web MVP UX Acceptance Criteria

Aligned with `prd/evaluation_plan.md` Gates A-D.

- Operator can run the walkthrough in `prd/operators_playbook.md` using only the Web console.
- A reviewer can deep-link to a specific tick and agent and see the decision chain.
