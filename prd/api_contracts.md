# API Contracts (Web-first, Tech-agnostic)

This document defines the API surface required to implement the Web operator console.

It is tech-agnostic:
- Transport may be REST + WebSocket/SSE.
- Persistence/event store choice is deferred.

Contracts must align with:
- `prd/architecture_contracts.md`
- `prd/event_model.md`
- `prd/operators_playbook.md`

## 0. Conventions

### 0.1 Auth

MVP roles:
- `viewer`, `operator`, `admin` (see `prd/operators_playbook.md`).

Auth mechanism is out of scope; endpoints specify required role.

### 0.2 IDs and Correlation

All endpoints must preserve:
- `episode_id`
- `tick`
- `correlation_id`

Recommendation:
- Support `causation_id` in addition to `correlation_id` for precise chains.

### 0.3 Response Shape

All responses should be JSON.
Errors should include:
- `error_code`
- `message`
- `correlation_id` (if known)

## 1. Episodes

### 1.1 List Episodes
`GET /api/episodes`

Role: viewer+

Query params (MVP):
- `status` (optional)
- `limit`, `cursor` (optional)

Returns:
- list of `{episode_id, world_id, scenario_name, status, current_tick, created_at}`

### 1.2 Get Episode
`GET /api/episodes/:episode_id`

Role: viewer+

Returns:
- `{episode_id, world_id, scenario_name, status, seed, current_tick, config_ref}`

### 1.3 Start Episode (from scenario)
`POST /api/episodes`

Role: admin

Body:
```json
{
  "scenario_name": "small-town-10-agents-24h",
  "seed": "optional",
  "overrides": {}
}
```

Returns:
- `{episode_id}`

## 2. Live Streaming

### 2.1 Episode Event Stream

Option A: SSE
`GET /api/episodes/:episode_id/stream`

Option B: WebSocket
`WS /api/episodes/:episode_id/stream`

Role: viewer+

Events:
- authoritative events (`world_event`, `action_envelope`, `intervention_event`)
- optional derived view events

Minimum event payload:
```json
{
  "sequence_id": 123,
  "tick": 120,
  "type": "world_event.v1",
  "agent_id": "a_1",
  "correlation_id": "c_...",
  "payload": {}
}
```

## 3. Timeline Query

### 3.1 Query Events
`GET /api/episodes/:episode_id/events`

Role: viewer+

Query params:
- `from_tick`, `to_tick`
- `agent_id` (optional)
- `event_type` (optional)
- `limit`, `cursor` (optional)

Returns:
- ordered events by `sequence_id` ascending.

## 4. Agent Inspection

### 4.1 Agent Snapshot at Tick
`GET /api/episodes/:episode_id/agents/:agent_id/snapshot`

Role: viewer+

Query params:
- `tick`

Returns (MVP):
```json
{
  "episode_id": "e_...",
  "tick": 120,
  "agent_id": "a_1",
  "observation": {"type": "observation.v1", "...": "..."},
  "memory_retrieve": {"type": "memory_retrieve.v1", "...": "..."},
  "action_envelope": {"type": "action_envelope.v1", "...": "..."},
  "linked_world_events": [{"type": "world_event.v1", "...": "..."}]
}
```

## 5. Controls (Pause/Step/Resume)

All control actions must emit `InterventionEvent` with mandatory `reason`.

### 5.1 Pause
`POST /api/episodes/:episode_id/control/pause`

Role: operator+

Body:
```json
{"reason": "..."}
```

### 5.2 Resume
`POST /api/episodes/:episode_id/control/resume`

Role: operator+

Body:
```json
{"reason": "..."}
```

### 5.3 Step
`POST /api/episodes/:episode_id/control/step`

Role: operator+

Body:
```json
{"ticks": 1, "reason": "..."}
```

## 6. Approval Queue

### 6.1 List Pending Items
`GET /api/episodes/:episode_id/approval_queue`

Role: operator+

Returns:
- list of pending items (see `prd/operators_playbook.md`).

### 6.2 Approve
`POST /api/episodes/:episode_id/approval_queue/:item_id/approve`

Role: operator+

Body:
```json
{"reason": "..."}
```

### 6.3 Deny
`POST /api/episodes/:episode_id/approval_queue/:item_id/deny`

Role: operator+

Body:
```json
{"reason": "..."}
```

### 6.4 Override
`POST /api/episodes/:episode_id/approval_queue/:item_id/override`

Role: operator+

Body:
```json
{
  "reason": "...",
  "override_action": {"type": "move", "payload": {"to": "park"}}
}
```

## 7. Safe Interventions

### 7.1 Inject Safe Event
`POST /api/episodes/:episode_id/interventions/inject_event`

Role: operator+

Body:
```json
{
  "reason": "...",
  "event": {"type": "unexpected_rain.v1", "payload": {}}
}
```

### 7.2 Set Agent Budgets
`POST /api/episodes/:episode_id/interventions/set_agent_budget`

Role: admin

Body:
```json
{
  "reason": "...",
  "agent_id": "a_1",
  "budgets": {"tokens_per_tick": 2000, "tool_calls_per_tick": 3, "max_latency_ms": 1500}
}
```

### 7.3 Set Agent Permissions
`POST /api/episodes/:episode_id/interventions/set_agent_permissions`

Role: admin

Body:
```json
{
  "reason": "...",
  "agent_id": "a_1",
  "permissions": {"requires_approval": true, "tools": {"allow": ["memory.*"], "deny": ["network.*"]}}
}
```

## 8. Audit

### 8.1 Query Interventions
`GET /api/audit/interventions`

Role: viewer+

Query params:
- `episode_id` (optional)
- `operator_id` (optional)
- `agent_id` (optional)
- `from_tick`, `to_tick` (optional)
- `limit`, `cursor` (optional)

Returns:
- ordered interventions with who/when/what/why.

## 9. Replay

### 9.1 Start Replay
`POST /api/episodes/:episode_id/replay`

Role: operator+

Body:
```json
{"reason": "..."}
```

### 9.2 Replay Status
`GET /api/episodes/:episode_id/replay/status`

Role: viewer+

Returns:
- `{status: "running|pass|fail", first_divergence_sequence_id: 123, details: "..."}`
