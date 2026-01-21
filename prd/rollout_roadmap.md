# Rollout Roadmap: Web-first (Discord/Steam deferred)

This file preserves the delivery surface roadmap so it stays visible outside of the ADR.

Current priority:
- Web is the only in-scope delivery surface for MVP.
- Discord and Steam are explicitly deferred until after Web MVP gates pass.

## Phase A: Web (Primary Console)

Objective:
- Make the system runnable, observable, intervenable, replayable.

Deliverables (docs already define semantics):
- Timeline UI with filters (`tick`, `agent_id`, `event_type`).
- Agent Inspector (Observation, MemoryRetrieve, Decision, linked WorldEvent via correlation).
- Control plane: pause/resume/step.
- Approval queue: approve/deny/override.
- Safe interventions: inject event, set budgets/permissions.
- Audit views: interventions by operator and by agent.
- Replay workflow.

Exit criteria:
- Gates A-D in `prd/evaluation_plan.md` pass for the MVP scenario.

## Phase B: Discord (Community Entry) [Deferred]

Objective:
- Provide a social surface and low-friction entry without compromising observability/governance.

Discord scope (planned, not MVP):
- Trigger: start an episode from a named scenario.
- Subscribe: daily/periodic summaries and major event alerts.
- Lightweight inspect: link to a Web deep-link (episode/tick/agent).
- Optional: limited interventions gated by roles (prefer approval-based).

Exit criteria:
- Discord commands map cleanly onto the same APIs/events used by Web.
- All Discord-triggered actions are auditable as operator interventions.

## Phase C: Steam (Consumer Distribution) [Deferred]

Objective:
- Deliver an immersive, game-like experience once the platform is stable.

Steam scope (initial):
- Rich visualization (2D/3D optional), watch/replay episodes.
- Intervention UX aligned with the operator semantics.
- Content moderation and compliance plan.

Exit criteria:
- Stable core APIs and replay semantics.
- Proven cost controls and safety posture.
- Moderation/compliance readiness.
