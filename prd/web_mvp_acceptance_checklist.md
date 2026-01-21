# Web MVP Acceptance Checklist

This is the operator-driven manual acceptance script for Web-first MVP.

It is a concrete version of the walkthrough in `prd/operators_playbook.md` and aligns with `prd/evaluation_plan.md`.

## Preconditions
- Scenario exists: `prd/scenario_mvp.md`
- Web console IA exists: `prd/web_console_ia.md`
- API contracts exist: `prd/api_contracts.md`

## Checklist

1) Episodes page
- Can list episodes.
- Can open an episode.

2) Episode Viewer
- Timeline loads and updates.
- Filters work: tick range, agent, event type.
- Clicking an event focuses inspector.

3) Inspector
- Shows Observation.
- Shows MemoryRetrieve.
- Shows ActionEnvelope.decision.
- Shows linked WorldEvent via correlation.

4) Controls
- Pause/resume/step work.
- Each control action requires a reason.
- Each control action results in an `intervention_event.v1` entry in timeline.

5) Approval Queue
- Enable approval mode for agent 3.
- A pending item appears.
- Deny one action.
- Confirm no world event corresponding to denied action is applied.

6) Safe Interventions
- Inject `unexpected_rain.v1`.
- Inject `community_meeting.v1`.
- Confirm both appear as interventions in timeline.

7) Replay
- Start replay.
- Replay status becomes pass.
- If fail, UI shows first divergence sequence id.

## Pass/Fail
- PASS if Gates A-D in `prd/evaluation_plan.md` pass.
- FAIL otherwise.
