# Architecture Contracts (Tech-agnostic)

This document defines stable domain contracts and invariants. These contracts are intentionally language-agnostic so tech stack selection can happen later.

## Versioning
- All schemas and events are versioned: `type.v1`, `type.v2`.
- Backward compatibility rules are explicit; migrations should be tracked as ADRs.

## Core Identifiers
- `world_id`: stable identity of a world template/config.
- `episode_id`: unique run instance.
- `tick_id`: logical time step within an episode.
- `event_id`: unique event record (append-only).
- `correlation_id`: traces a chain (tick -> obs -> retrieval -> decision -> action -> world event).

## 1) WorldConfig

Minimal shape:

```json
{
  "world_id": "w_...",
  "name": "Small Town",
  "seed": "optional-string-or-int",
  "tick_ms": 300000,
  "max_ticks": 288,
  "locations": ["home", "cafe", "park", "office", "market"],
  "rules": {
    "visibility": "location_scoped",
    "action_deadline_ms": 2000
  }
}
```

Invariants:
- `tick_ms > 0` and `max_ticks > 0`.

## 2) AgentProfile

```json
{
  "agent_id": "a_...",
  "name": "Alice",
  "traits": ["curious", "cautious"],
  "role": "market_vendor",
  "goals": {
    "short": ["meet 1 new person"],
    "long": ["open a small shop"]
  }
}
```

## 3) Permissions and Budgets

### Permissions
```json
{
  "tools": {
    "allow": ["memory.write", "memory.retrieve"],
    "deny": ["network.*", "filesystem.*"]
  },
  "actions": {
    "allow": ["move", "speak", "rest"],
    "deny": []
  },
  "requires_approval": false
}
```

### Budgets
```json
{
  "tokens_per_tick": 2000,
  "tool_calls_per_tick": 3,
  "max_latency_ms": 1500
}
```

Invariants:
- Default deny for tools if unspecified.
- Budget overruns must not crash the episode; they produce events.

## 4) WorldState

World state is derived from events.

```json
{
  "episode_id": "e_...",
  "tick": 120,
  "entities": {
    "agents": {
      "a_1": {"location": "cafe", "energy": 0.7, "money": 42},
      "a_2": {"location": "park", "energy": 0.5, "money": 10}
    }
  }
}
```

## 5) Observation

Observation is bounded by visibility.

```json
{
  "type": "observation.v1",
  "episode_id": "e_...",
  "tick": 120,
  "agent_id": "a_1",
  "visible": {
    "location": "cafe",
    "nearby_agents": ["a_3"],
    "messages": [{"from": "a_3", "content": "hi"}]
  },
  "correlation_id": "c_..."
}
```

## 6) ActionEnvelope

```json
{
  "type": "action_envelope.v1",
  "episode_id": "e_...",
  "tick": 120,
  "agent_id": "a_1",
  "action": {"type": "move", "payload": {"to": "park"}},
  "decision": {
    "policy_id": "policy.v1",
    "model": "gpt-4o-mini",
    "prompt_hash": "sha256:...",
    "retrieval_ref": "retrieval.v1:r_..."
  },
  "correlation_id": "c_..."
}
```

Invariants:
- All actions must be attributable to a decision record.
- `prompt_hash` and tool outputs should be recorded for replay/forensics.

## 7) WorldEvent

```json
{
  "type": "world_event.v1",
  "event_id": "ev_...",
  "episode_id": "e_...",
  "tick": 120,
  "event": {"type": "agent_moved.v1", "payload": {"agent_id": "a_1", "to": "park"}},
  "visibility": {"scope": "public"},
  "correlation_id": "c_..."
}
```

## 8) InterventionEvent

```json
{
  "type": "intervention_event.v1",
  "event_id": "iv_...",
  "episode_id": "e_...",
  "tick": 120,
  "operator_id": "op_...",
  "intervention": {"type": "inject_event", "payload": {"event_type": "unexpected_rain.v1"}},
  "reason": "demo",
  "correlation_id": "c_..."
}
```

Invariants:
- Interventions must go through validators (no raw state mutation in MVP).

## 9) Memory Contracts

### MemoryWrite
```json
{
  "type": "memory_write.v1",
  "episode_id": "e_...",
  "agent_id": "a_1",
  "tick": 120,
  "source_event_ids": ["ev_..."],
  "content": "I met Bob at the cafe and felt optimistic.",
  "importance": 0.6,
  "correlation_id": "c_..."
}
```

Rule:
- Memory writes must reference `source_event_ids` to prevent hallucinated facts from becoming "truth".

### MemoryRetrieve
```json
{
  "type": "memory_retrieve.v1",
  "episode_id": "e_...",
  "agent_id": "a_1",
  "tick": 120,
  "query": "Who do I know at the cafe?",
  "results": [
    {"memory_id": "m_1", "score": 0.83, "reasons": ["relevance", "recency"]}
  ],
  "correlation_id": "c_..."
}
```
