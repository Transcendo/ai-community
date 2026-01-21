# References (AI Truman World)

This file collects external references used to shape the product/architecture. Each entry includes short takeaways so it stays actionable.

## Generative Agents / Agent Memory

1) Park et al. (2023) - Generative Agents: Interactive Simulacra of Human Behavior
- https://arxiv.org/abs/2304.03442
- Takeaways:
  - Agent loop: observation -> memory retrieval -> planning -> action, with periodic reflection.
  - Memory retrieval scoring combines recency, importance, and relevance.
  - Emergent social behavior can appear from simple seed prompts, but costs and non-determinism are real.

2) Official implementation (reference system design)
- https://github.com/joonspk-research/generative_agents
- Takeaways:
  - Practical concerns: replaying runs, scenario seeding, and surfacing agent state for debugging.

## Multi-Agent Orchestration Frameworks (Patterns)

1) LangGraph - Multi-agent workflows
- https://blog.langchain.com/langgraph-multi-agent-workflows
- Takeaways:
  - Graph/state-machine representation makes cyclic multi-agent flows explicit.
  - Useful for deterministic backbone and audit-friendly routing.

2) LangGraph docs - Multi-agent how-to
- https://langchain-ai.github.io/langgraph/how-tos/multi_agent/
- Takeaways:
  - Message-passing / super-step style execution; state transitions are explicit.

3) Microsoft AutoGen - Group Chat pattern
- https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html
- Takeaways:
  - Multi-agent turn-taking managed by a chat manager; good for discussion-style collaboration.
  - Needs additional structure for production replay/debug.

## Event-Driven / Event Sourcing (Replayability)

1) Akka docs - Event Sourcing concepts (snapshots + replay)
- https://doc.akka.io/guide/concepts/event-sourcing.html
- Takeaways:
  - Append-only event journal as source of truth.
  - Snapshots are an optimization; replay is a debugging and recovery primitive.

2) Event-driven multi-agent patterns (choreography/orchestration, CQRS)
- https://www.confluent.io/blog/event-driven-multi-agent-systems/
- Takeaways:
  - Pub/sub decouples components (agents, UI, persistence, analytics).
  - CQRS helps separate authoritative write path from query/read models.

## God Mode UI / Operator Experience

1) God mode UX (RTS-inspired)
- https://medium.com/sadasant/god-mode-ux-why-your-next-interface-will-look-more-like-starcraft-than-slack-12498eb274d4
- Takeaways:
  - Operator UI benefits from map/timeline + inspector + command queue patterns.
  - "Observability is UX" for agent systems.
