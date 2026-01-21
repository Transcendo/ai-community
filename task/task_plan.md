# Task Plan: AI Truman World（文档优先 / 分层构建）

本 task plan 采取文档优先：research -> PRD -> architecture -> tech stack selection -> MVP -> iteration。

## 成功标准（Pass/Fail）

### Functional（文档）
- PRD 具备：角色画像、用户旅程、功能域、数据模型、NFRs、指标、风险、待定问题。
- Task plan 具备：分阶段任务、验收标准、证据要求、关键依赖关系。

### Observable（可观测）
- 文档存于仓库、可版本管理、可通过 diff review。
- 每个里程碑具备客观验收标准。

### Pass/Fail
- PASS：新加入的贡献者仅阅读 PRD + task plan 即可理解下一步要构建什么。
- FAIL：缺少模块边界、缺少操作员工作流、缺少 replay/audit 的硬性要求。

## Phase 0：调研与对齐

### 0.1 调研（架构与先例）
- 收集参考模式：Generative Agents loop（observation/retrieval/planning/reflection）、event-sourced simulation、多 Agent 编排框架。
- 产出：`prd/references.md`（links + takeaways）。

**Acceptance**
- At least 10 relevant references with 1-3 bullet takeaways each.

**Evidence**
- `prd/references.md` exists and is non-empty.

### 0.3 Delivery Surface Strategy (Web-first)
- Decide the product delivery surfaces and sequence.

**Acceptance**
- ADR written and stored in repo.
- Rollout roadmap stored in repo.

**Evidence**
- `prd/adr/0001-delivery-surface-web-discord-steam.md` exists.
- `prd/rollout_roadmap.md` exists.

### 0.2 MVP 场景定义
- 定义 1 个 MVP 场景（world + agents + duration + interventions）。

**Acceptance**
- Scenario can be expressed as config: agents count, environment constraints, key events, operator intervention checklist.

**Evidence**
- `prd/scenario_mvp.md` exists.

## Phase 1：PRD v1

### 1.1 PRD 初稿
- 编写 PRD：范围、角色、旅程、功能需求、NFRs、指标、风险、待定问题。

**Acceptance**
- Covers operator console and intervention semantics explicitly.
- Includes replayability as first-class requirement.

**Evidence**
- `prd/PRD_AI_Truman_World.md` exists.

### 1.2 Review Loop
- 内部评审，收集评论并修订。

**Acceptance**
- All open review comments are either resolved or tracked as follow-up tasks.

**Evidence**
- `prd/decisions.md` or ADR entries for major decisions.

## Phase 2：架构设计（Tech-agnostic）

### 2.1 Domain Contracts
- Define stable contracts:
  - `WorldState`, `Tick`, `Observation`, `ActionEnvelope`, `WorldEvent`, `InterventionEvent`, `MemoryWrite/Read`.

**Acceptance**
- Each contract has schema + invariants.

**Evidence**
- `prd/architecture_contracts.md` exists.

### 2.2 Event Taxonomy & Replay Rules
- Define authoritative vs derived events; ordering guarantees; snapshot strategy.

**Acceptance**
- Replay semantics documented (what is deterministic, what is recorded).

**Evidence**
- `prd/event_model.md` exists.

### 2.3 Safety Model
- Tool sandbox, permissions, budgets, audit requirements.

**Acceptance**
- Default-deny tool access specified.

**Evidence**
- `prd/safety_model.md` exists.

### 2.4 Web Console IA (Web-first)
- Define pages, routes/deep-links, and core UI components for operator workflows.

**Acceptance**
- Covers Timeline, Agent Inspector, Approval Queue, Interventions, Replay, Audit.
- Includes deep-link scheme (episode/tick/agent).

**Evidence**
- `prd/web_console_ia.md` exists.

### 2.5 API Contracts (Web-first)
- Define tech-agnostic API contracts to support the Web console.

**Acceptance**
- Includes endpoints/streaming for episode list, events timeline, agent snapshot, controls, approval queue, interventions, audit, replay.
- Requires operator reason for interventions.

**Evidence**
- `prd/api_contracts.md` exists.

### 2.6 System Architecture (Web-first)
- Define module boundaries, data flow, and replay boundaries.

**Acceptance**
- Clear separation: Web console, API server, simulation engine, agent runtime, persistence.
- Replay mode explicitly defined.

**Evidence**
- `prd/system_architecture.md` exists.

### 2.7 Event Types Catalog
- Define canonical MVP event types and payload shapes.

**Acceptance**
- Covers world events, observations, action envelopes, interventions, memory events.
- Versioning rules included.

**Evidence**
- `prd/event_types.md` exists.

### 2.8 Simulation Engine Spec
- Define tick semantics, processing order, and invariants.

**Acceptance**
- Tick order is unambiguous.
- Invariants are testable.

**Evidence**
- `prd/simulation_engine_spec.md` exists.

### 2.9 Agent Runtime Spec
- Define decision loop, budgets/sandbox, and recording requirements.

**Acceptance**
- Output artifacts required for replay/explainability are listed.

**Evidence**
- `prd/agent_runtime_spec.md` exists.

### 2.10 Memory Spec
- Define memory write/retrieve rules for MVP.

**Acceptance**
- Source-event referencing rule is explicit.

**Evidence**
- `prd/memory_spec.md` exists.

### 2.11 Replay Spec
- Define replay and divergence detection.

**Acceptance**
- First divergence definition is explicit.

**Evidence**
- `prd/replay_spec.md` exists.

### 2.12 Web MVP Acceptance Checklist
- Define the manual acceptance checklist for the Web console.

**Acceptance**
- Maps to evaluation gates.

**Evidence**
- `prd/web_mvp_acceptance_checklist.md` exists.

## Phase 3：技术栈选型（文档之后）

### 3.1 Selection Criteria
- Criteria: developer velocity, observability, reproducibility, cost, scalability.

**Acceptance**
- Criteria is explicit and measurable.

**Evidence**
- `prd/tech_stack_criteria.md` exists.

### 3.3 Tech Stack Decisions (Web-first)
- Record final MVP tech stack choices.

**Acceptance**
- Stack recorded in a single file.
- ADR created for the selection.

**Evidence**
- `prd/tech_stack.md` exists.
- `prd/adr/0002-tech-stack-mvp-web-nextjs-postgres-drizzle.md` exists.

### 3.4 DB Schema (Postgres + Drizzle)
- Define the database schema and deliver Drizzle table definitions.

**Acceptance**
- Event log and supporting tables are defined.
- Indexing strategy documented.

**Evidence**
- `prd/db_schema.md` exists.
- `db/schema.ts` exists.
- `prd/adr/0003-db-schema-event-log-postgres-drizzle.md` exists.

### 3.2 ADRs
- Pick:
  - simulation runtime language
  - persistence (event log + snapshots)
  - message bus
  - UI stack
  - LLM provider/abstraction

**Acceptance**
- Each choice has ADR: options, tradeoffs, why chosen.

**Evidence**
- `prd/adr/` contains ADR markdown files.

## Phase 4：MVP 实现（single world）

### 4.1 Simulation Core (MVP)
- Implement tick loop, action validation, world state transitions, event emission.

**Acceptance**
- Can run an episode end-to-end and produce event log.

**Evidence**
- CLI or API run produces log file/DB entries; replay produces identical world-event sequence.

### 4.2 Agent Runtime (MVP)
- Implement agent runner with budgets/timeouts and tool gateway.

**Acceptance**
- Agents cannot call disallowed tools; budget overruns do not crash world.

**Evidence**
- Integration test logs showing denied tool call + graceful handling.

### 4.3 Minimal Memory (MVP)
- Episodic store referencing world event IDs; retrieval by recency+relevance.

**Acceptance**
- Memory retrieval is recorded (what was retrieved and why).

**Evidence**
- Trace shows retrieval set for each decision.

### 4.4 Operator Console (MVP)
- Timeline view, pause/resume/step, inject safe event, approve/deny queue.

**Acceptance**
- All operator actions are captured as `InterventionEvent`.

**Evidence**
- Replay includes interventions and yields same outcome.

## Phase 5：V1（工程化与治理）
- Multi-world scheduling and isolation.
- Stronger invariants and rule engine.
- Observability dashboards + episode reports.
- Memory upgrades: summaries/reflections, entity profiles, ACLs.

## Phase 6：V2（实验平台化）
- Reproducible experiments: A/B policies, parameter sweeps, evaluation harness.
- Advanced memory governance to prevent contamination.
- Scaling and storage compaction.

## 验证清单（Docs）
- PRD includes explicit operator intervention workflows.
- Task plan includes acceptance criteria + evidence for each major milestone.
- Replay/audit requirements are explicit and non-optional.
- Safety model includes sandbox + permissions + budgets.
