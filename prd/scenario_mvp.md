# MVP Scenario Definition

This document defines one concrete MVP scenario to anchor architecture decisions and avoid abstract scope creep.

## Scenario Name
"Small Town, 10 Agents, 24h"

## Goal
Demonstrate an end-to-end episode that is:
- runnable (start -> tick -> finish)
- observable (timeline + agent inspector)
- intervenable (pause/step + approve/deny + inject safe event)
- replayable (event log -> reconstruct episode)

## World Model (MVP)

### World Type
- Social-graph-first world (not a full physics/grid world).
- Locations are discrete nodes: `home`, `cafe`, `park`, `office`, `market`.

### Time
- Tick size: 5 minutes.
- Episode length: 24 hours (288 ticks).

### Entities
- `Agent` (10)
- `Location` (5)
- Optional: `Resource` (money/energy) as simple scalar attributes.

### Allowed Actions (MVP)
- `move(to_location)`
- `speak(to_agent | channel, content)`
- `work(hours)`
- `buy(item)`
- `rest(minutes)`
- `reflect()` (internal; produces memory write)

### World Events (MVP)
- `agent_moved`
- `message_sent`
- `work_completed`
- `purchase_made`
- `rest_completed`
- `life_event_triggered` (major events)

## Agents (MVP)

### Count
- 10 agents.

### Agent Profiles
Each agent has:
- name
- traits (3-5 adjectives)
- role (e.g., barista, engineer, student)
- goals (short-term + long-term)
- starting relationships (optional; 0-2 initial ties)

Example profile (template):
- name: "A"
- traits: curious, cautious, helpful
- role: market vendor
- goals:
  - short: meet 1 new person today
  - long: save money to open a small shop

## Major Life Events (MVP)

Major events are world-authored (or operator-injected) triggers that change context.

Event list:
- `job_offer(agent_id)`
- `argument(agent_a, agent_b)`
- `unexpected_rain()` (environmental)
- `community_meeting(location, time)`

## Operator (God) Intervention Plan

### Controls to Demonstrate
1) Pause/resume
2) Step 1 tick / step N ticks
3) Approve/deny queue (for at least one agent)
4) Inject safe event
5) Change an agent budget/permission mid-episode

### Intervention Script (Minimal)
- At tick ~40: enable approve/deny for agent 3.
- At tick ~60: deny one action; observe alternative behavior.
- At tick ~100: inject `unexpected_rain()`.
- At tick ~160: inject `community_meeting()`.

## Success Criteria (Pass/Fail)

### Functional
- Episode runs 288 ticks and terminates cleanly.
- Operator can pause/step and inspect at least one agent's observation and retrieved memories.
- Operator intervention produces `InterventionEvent` entries.
- Replay reconstructs the same world-event sequence given recorded inputs.

### Observable
- Timeline shows events in tick order.
- Agent inspector can show: last observation, last retrieval set, last action decision record.

### Pass/Fail
- PASS: A reviewer can replay the episode and explain at least one non-trivial agent decision using the trace.
- FAIL: Intervention is not logged, replay diverges, or agent decisions cannot be traced to captured inputs.
