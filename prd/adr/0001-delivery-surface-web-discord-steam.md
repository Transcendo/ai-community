# ADR 0001: Delivery Surface Strategy (Web -> Discord -> Steam)

## Status
Accepted

## Context
The product vision is an "AI Truman World":
- A replayable, observable, governable multi-agent simulation (event log as source of truth).
- A human operator ("god") can observe and intervene.

We need a delivery surface (where users interact) that supports:
- Deep observability and replay workflows (timeline, filters, inspection, correlation chain).
- Safe interventions with audit.
- Fast iteration while the platform is still changing.

We also want a credible long-term distribution path to reach broader audiences.

## Decision
Adopt a staged delivery strategy:
1) Web-first as the primary operator console and the canonical UI for replay/inspection/intervention.
2) Discord second as a community entry point (trigger runs, subscribe to summaries, lightweight interventions) that links back to the Web console for deep inspection.
3) Steam later as the consumer-grade, game-like distribution surface once the platform foundations (replay, governance, cost controls) are proven.

## Options Considered

### Option A: Discord-first
Pros:
- Fast distribution and community growth.
- Low friction interaction via chat.
Cons:
- Hard to build rich observability/replay UX inside Discord.
- Governance/permissions/audit become harder earlier.

### Option B: Web-first (chosen)
Pros:
- Best surface for timelines, replay, inspection, and governance.
- Fast iteration without heavy platform constraints.
Cons:
- Slower community growth without an attached social surface.

### Option C: Steam-first
Pros:
- Strong consumer distribution and simulation-game user base.
Cons:
- High engineering and operational overhead too early.
- Slower iteration and higher content/compliance risk.

## Tradeoffs
- We optimize for platform correctness and debuggability first (Web), then growth and social distribution (Discord), then immersion/monetization (Steam).
- Discord is treated as an integration/entry layer, not the canonical source of truth for simulation state.

## Consequences
Immediate:
- MVP UI requirements prioritize a Web operator console (timeline + inspector + intervention queue).
- Discord scope is constrained to notifications + commands + links to Web.

Medium-term:
- We will design APIs/events so both Web and Discord can consume the same event stream.
- We will define operator permission levels and audit semantics compatible with both surfaces.

Long-term:
- If Steam becomes a target, we will treat it as a client that consumes the same core simulation APIs and replay logs.

## Revisit Triggers
- If Web fails to support required real-time interaction patterns (latency/UX constraints).
- If Discord-only usage becomes the dominant mode and we cannot convert users to Web for deep inspection.
- If a game-like experience becomes necessary earlier (e.g., stakeholder requires immersive world view).
- If compliance/content moderation requirements force a different distribution path.
