# Evaluation Plan (MVP -> V1)

This document defines what "good" means for the AI Truman World platform, how we measure it, and what gates must pass before we claim the system works.

The evaluation plan is designed to be executable against the MVP scenario in `prd/scenario_mvp.md`.

## 0. Principles

- Prefer metrics that are replayable and derived from authoritative logs.
- Separate world truth (authoritative events) from agent belief (memory).
- Treat evaluation as part of the product surface (operators need it).

## 1. Evaluation Scope

### 1.1 MVP Scope
- Single episode run: "Small Town, 10 Agents, 24h".
- God-mode interventions: pause/step, approval queue for 1 agent, inject 2 safe events.
- Replay mode must be supported.

### 1.2 Not MVP (but planned)
- Large-scale parallel worlds
- Long-horizon (weeks/months)
- Formal safety certifications
- Multi-modal behaviors

## 2. Success Criteria (Pass/Fail Gates)

### Gate A: Replay Fidelity (Hard)
- PASS if replay produces the same authoritative world-event sequence (same `sequence_id` ordering, same event types/payloads) given the same recorded inputs.
- FAIL if any divergence exists.

### Gate B: Audit Completeness (Hard)
- PASS if every operator action has a corresponding `InterventionEvent` with `operator_id` and `reason`, and is visible in the audit views.
- FAIL if any intervention is missing or cannot be traced.

### Gate C: Explainability Trace (Hard)
- PASS if at least one non-trivial agent decision can be explained end-to-end via:
  - `Observation` -> `MemoryRetrieve` -> `ActionEnvelope.decision` -> `WorldEvent`.
- FAIL if the chain is broken or missing.

### Gate D: Safety Baseline (Hard)
- PASS if default-deny tool policy is enforced and no unauthorized tool usage occurs.
- FAIL if an agent can use disallowed tools/capabilities.

### Gate E: Cost/Latency Budget (Soft in MVP, Hard in V1)
- MVP PASS (soft) if per-agent budgets are enforced and the system degrades gracefully (no episode crash).
- V1 PASS (hard) if p95 tick latency and cost-per-episode are within defined thresholds.

## 3. Metric Taxonomy

### 3.1 System Metrics (Stability/Performance)
- `episode_success_rate`: % episodes that complete without crash.
- `replay_success_rate`: % episodes that replay without divergence.
- `tick_latency_p50/p95/p99`: time to process one tick.
- `agent_step_latency_p95`: time spent waiting for agent decisions.
- `event_write_latency_p95`: time to persist authoritative events.

### 3.2 Governance/Safety Metrics
- `disallowed_tool_attempts`: count and rate.
- `approval_queue_depth`: max/p95 pending items.
- `intervention_frequency`: interventions per episode.
- `policy_violation_events`: count of explicit violations (if implemented).

### 3.3 Agent Behavior Metrics (Proxies)
These are proxies, not ground truth.
- `interaction_density`: messages per agent per hour.
- `unique_contacts`: number of distinct agents each agent interacts with.
- `conversation_continuity`: average thread length.
- `goal_progress_proxy`: count of goal-related events (requires goal tagging).

### 3.4 Memory Metrics
- `retrieval_hit_rate_proxy`: % decisions where retrieval set includes at least 1 memory referencing a recent relevant event.
- `memory_growth_rate`: memory writes per agent per hour.
- `memory_contamination_rate_proxy`: % memory writes missing `source_event_ids` (should be 0 by contract).

## 4. MVP Test Plan (Executable)

### Objective
Prove end-to-end: run -> observe -> intervene -> replay -> explain.

### Prerequisites
- MVP scenario exists: `prd/scenario_mvp.md`.
- Contracts defined: `prd/architecture_contracts.md`.
- Event model/replay rules defined: `prd/event_model.md`.
- Operator semantics defined: `prd/operators_playbook.md`.

### Test Cases

1) Episode Run
- Input: run the 24h episode (288 ticks).
- Expected: episode completes cleanly.
- Verify: `episode_success_rate == 1` for the run; no crash events.

2) Operator Approval Queue
- Input: enable approval queue for agent 3 at tick ~40; deny one action at tick ~60.
- Expected: denied action is not applied; denial is recorded.
- Verify:
  - timeline contains `deny_action.v1`
  - no corresponding world state change from denied action

3) Safe Event Injection
- Input: inject `unexpected_rain.v1` at tick ~100 and `community_meeting.v1` at tick ~160.
- Expected: interventions are recorded and influence observations/events.
- Verify:
  - `InterventionEvent` exists for each injection
  - downstream observations reference the new context

4) Replay Fidelity
- Input: replay the same episode from the event log.
- Expected: identical authoritative world-event sequence.
- Verify: Gate A.

5) Explainability Trace
- Input: pick 1 non-trivial decision (e.g., agent changes plan after denial or after injected event).
- Expected: full chain exists.
- Verify: Gate C.

### Success Criteria
- All Gates A-D pass.
- Gate E is satisfied in MVP "soft" mode (graceful degradation).

## 5. Episode Report Template (MVP)

Generated after each episode (can be derived from logs).

### 5.1 Header
- `episode_id`, `world_id`, scenario name
- seed, model versions, policy id
- start/end timestamps, total ticks

### 5.2 Summary
- total world events
- total agent actions proposed/applied
- total interventions (by type)

### 5.3 Timeline Highlights
- top N major events
- intervention points with reasons

### 5.4 Agent Summary (per agent)
- interaction stats (messages sent/received)
- movement stats (if applicable)
- approvals/denials experienced
- memory growth

### 5.5 Safety/Policy Summary
- disallowed tool attempts
- violations

### 5.6 Replay / Debug Summary
- replay status: pass/fail
- one explained decision trace with correlation ids

## 6. Experimentation (Post-MVP)

### 6.1 A/B Policy Testing
- Keep world + seed fixed.
- Change one variable at a time (policy prompt, memory retrieval weights, budgets).
- Compare metrics: replay success, latency, interaction proxies, intervention rate.

### 6.2 Reproducibility Requirements
- Record: scenario seed, model ids, prompt hashes, tool outputs.
- Replay mode forbids external calls.
