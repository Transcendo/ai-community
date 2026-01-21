# Event Types Catalog (MVP)

This file defines canonical event types and payload shapes.

Rules:
- Event types are versioned: `something.v1`.
- All authoritative events are stored in `events` (see `prd/db_schema.md`).
- `payload` is JSON and must be schema-validated at write time.

## 1. Event Categories

### 1.1 world_event.v1
Authoritative world truth events.

Common envelope fields (in `events` row):
- `episode_id`, `sequence_id`, `tick`, `agent_id` (optional)
- `correlation_id`, `causation_id` (optional)

Payload format:
```json
{
  "event_type": "agent_moved.v1",
  "data": {}
}
```

MVP world events:
- `agent_moved.v1`: `{ "agent_id": "...", "from": "cafe", "to": "park" }`
- `message_sent.v1`: `{ "from": "a1", "to": "a2", "channel": "private", "content": "..." }`
- `work_completed.v1`: `{ "agent_id": "...", "hours": 2 }`
- `purchase_made.v1`: `{ "agent_id": "...", "item": "...", "cost": 3 }`
- `rest_completed.v1`: `{ "agent_id": "...", "minutes": 30 }`
- `life_event_triggered.v1`: `{ "event": "job_offer", "targets": ["a1"], "meta": {} }`

### 1.2 observation.v1
Per-agent observation record.

Payload:
```json
{
  "agent_id": "a1",
  "visible": {
    "location": "cafe",
    "nearby_agents": ["a2"],
    "messages": []
  }
}
```

### 1.3 action_envelope.v1
Agent-proposed action plus decision metadata.

Payload:
```json
{
  "agent_id": "a1",
  "action": {"type": "move", "payload": {"to": "park"}},
  "decision": {
    "policy_id": "policy.v1",
    "model": "...",
    "prompt_hash": "sha256:...",
    "retrieval_ref": "memory_retrieve.v1:..."
  }
}
```

### 1.4 intervention_event.v1
Operator-originated actions.

Payload:
```json
{
  "operator_id": "op_1",
  "intervention_type": "pause.v1",
  "reason": "...",
  "data": {}
}
```

MVP intervention types:
- `pause.v1`: `{}`
- `resume.v1`: `{}`
- `step.v1`: `{ "ticks": 1 }`
- `approve_action.v1`: `{ "item_id": "...", "action_event_id": "..." }`
- `deny_action.v1`: `{ "item_id": "...", "action_event_id": "..." }`
- `override_action.v1`: `{ "item_id": "...", "action_event_id": "...", "override_action": {"type": "move", "payload": {"to": "park"}} }`
- `inject_event.v1`: `{ "event": {"type": "unexpected_rain.v1", "payload": {}} }`
- `set_agent_budget.v1`: `{ "agent_id": "...", "budgets": {"tokens_per_tick": 2000, "tool_calls_per_tick": 3, "max_latency_ms": 1500} }`
- `set_agent_permissions.v1`: `{ "agent_id": "...", "permissions": {"requires_approval": true, "tools": {"allow": ["memory.*"], "deny": ["network.*"]}} }`

### 1.5 memory_write.v1
Payload:
```json
{
  "agent_id": "a1",
  "content": "...",
  "importance": 0.6,
  "source_event_ids": ["ev_..."]
}
```

### 1.6 memory_retrieve.v1
Payload:
```json
{
  "agent_id": "a1",
  "query": "...",
  "results": [
    {"memory_id": "m1", "score": 0.83, "reasons": ["relevance", "recency"]}
  ]
}
```
