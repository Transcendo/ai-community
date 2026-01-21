# PRD: AI - \"Chu Men De Shi Jie\" (AI Truman World)

## 0. 背景 / 问题定义
我们希望构建一个 "AI 社区"：每个 Agent 被视为一个独立的 "人"，可以交流、成长、出生，并经历一系列人生大事（相遇、冲突、迁徙、职业变化等）。人类在这个沙盒里扮演 "楚门的世界" 的上帝：观察每个 Agent 的一生，并在需要时对其人生进行干预。

核心产品挑战：当 Agent 具备自治能力、世界持续演化时，如果系统不可回放（replay）、不可观测（observability）、不可治理（governance），就无法解释行为、评估改进、也无法安全地进行干预。

## 1. 目标 / 非目标

### 1.1 目标
- 提供一个可运行多 Agent 的沙盒世界（按 time steps / ticks / episodes 推进）。
- Agent 能够：感知（observation）、决策（policy）、行动（action）、交流（message）、记忆（memory）、并在长周期中演化。
- 人类操作员（上帝）能够：
  - 观察（时间线、实体/Agent 状态、因果链路）
  - 干预（暂停/单步、注入事件、审批/拒绝/覆盖 Agent 行动、调整预算/权限）
  - 审计（全量事件日志、回放）
- 平台可扩展：可插拔的 Agent 策略、世界规则、记忆系统与 UI 工具。

### 1.2 非目标（MVP 阶段）
- 追求 "人类级" 逼真度或完整社会仿真。
- 多世界互相影响/联动（cross-world interactions）。
- 面向大众用户的生产级产品发布（MVP 可先用于内部/原型）。
- 训练基础大模型。

## 2. 范围定义

### 2.1 关键概念
- **World / Episode**：一次独立的沙盒运行单元；Episode 必须可回放。
- **Tick / Step**：仿真推进的离散时间单位。
- **Observation**：Agent 在某个 tick 可见的信息（受可见性规则约束）。
- **Action**：Agent 输出的对世界的影响请求。
- **World Event**：世界层的权威事实记录（append-only）。
- **Intervention**：操作员触发的控制/干预事件。
- **Memory**：Agent 私有记忆（episodic + semantic + working），用于决策但不应直接改变世界权威真相。

### 2.2 指导性架构原则
权威事实以 append-only 事件日志为源（actions + world events + interventions）。世界状态从事件回放推导，snapshot 仅作为性能优化。

### 2.3 PRD 依赖文档（Doc-first）
本 PRD 不是孤立文档。以下文件共同定义 MVP 边界、可回放语义与可验证的合同（contracts）：
- MVP 场景（验收锚点）：`prd/scenario_mvp.md`
- 架构合同（schema/invariants）：`prd/architecture_contracts.md`
- 事件模型与回放语义：`prd/event_model.md`
- 安全与治理基线：`prd/safety_model.md`
- 技术栈选型标准（仅定义标准，不做选型）：`prd/tech_stack_criteria.md`
- 操作员语义（审批队列/干预原语/回放审计）：`prd/operators_playbook.md`
- 评估与验收计划（指标/门禁/episode report）：`prd/evaluation_plan.md`
- Web 控制台 IA（页面/路由/交互）：`prd/web_console_ia.md`
- API 合同（Web-first，tech-agnostic）：`prd/api_contracts.md`
- 系统架构（模块边界/数据流/回放）：`prd/system_architecture.md`
- 事件类型目录（MVP）：`prd/event_types.md`
- 仿真引擎规范（MVP）：`prd/simulation_engine_spec.md`
- Agent Runtime 规范（MVP）：`prd/agent_runtime_spec.md`
- 记忆规范（MVP）：`prd/memory_spec.md`
- 回放规范（MVP）：`prd/replay_spec.md`
- Web MVP 验收清单：`prd/web_mvp_acceptance_checklist.md`

## 3. 角色画像（Personas）

1) **操作员（上帝）**
- 需求：实时观看、理解 Agent 为什么这么做、并能安全干预。
- 关键能力：时间线、暂停/单步、干预工具、审计日志、回放、指标面板。

2) **研究者 / 设计者**
- 需求：对比不同 Agent 策略或世界规则对结果的影响。
- 关键能力：场景配置、实验运行、评估指标、可复现性。

3) **工程师（平台开发者）**
- 需求：扩展模块（世界规则、记忆、Agent runtime、UI）。
- 关键能力：清晰边界、测试与回放工具、事件/数据 schema 版本化。

## 4. 关键用户旅程（User Journeys）

### 4.1 运行一次 Episode
1. 操作员选择场景模板（world config + 初始 agents + seed）。
2. 系统启动 episode 并开始 tick。
3. 操作员观看时间线与 Agent 状态变化。
4. 操作员暂停，查看某个 Agent 的 last observation / memory retrieval，再继续运行。

### 4.2 安全干预
1. 操作员看到 Agent A 准备执行高风险 action。
2. 操作员为该 Agent 打开 "行动需审批" 规则。
3. 系统将 action 放入队列；操作员审批/拒绝/覆盖。
4. 全部干预以事件形式进入同一事件日志，可回放。

### 4.3 排障与回放
1. 研究者观察到异常行为。
2. 从事件日志回放该 episode。
3. 逐链路查看：observation -> memory retrieval -> policy decision -> action -> world update。
4. 调整策略或世界规则并重新运行。

## 5. 功能需求

### 5.0 需求编号约定（可追踪）
为避免“描述性 PRD”无法落地，MVP 的需求使用编号，后续实现与测试/验收必须引用这些编号。
- `FR-*`：功能需求（Functional Requirements）
- `NFR-*`：非功能需求（Non-Functional Requirements）
- `GOV-*`：治理/安全需求（Governance/Safety）
- `OBS-*`：可观测性/评估需求（Observability/Evaluation）

### 5.1 仿真核心（World Engine）
- FR-ENG-001：离散时间推进：`pause` / `resume` / `step(n)` / `reset`。
- FR-ENG-002：校验 action 后更新世界状态，并输出权威 world events。
- FR-ENG-003：按可见性规则为每个 Agent 生成 observation。
- FR-ENG-004：支持回放：从事件日志重建状态（可选 snapshot 加速）。

**验收（MVP）**
- 单次 episode 能跑完整；在已记录输入下，回放得到同样的 world-event 序列。

### 5.2 Agent Runtime（Policy + Sandbox）
- FR-AGT-001：Agent 消费 observation 与（可选）memory retrieval 结果。
- FR-AGT-002：Agent 产出 action；必须受预算约束（timeouts / token limits / tool allowlist）。
- FR-AGT-003：policy 输出与 tool calls 必须记录为事件以便可追踪。

**参考模式**：observation -> retrieve -> plan -> act -> reflect（Generative Agents 风格）。

### 5.3 Agent 生命周期
- FR-LIFE-001：创建/出生：profile（name, traits, goals）、初始记忆、权限。
- FR-LIFE-002：成长/演化：按时间推进的 milestones；可选 "死亡"/退休。
- FR-LIFE-003：人生大事作为一等事件（meeting/conflict/job/move 等）。

### 5.4 交流系统
- FR-COMM-001：Agent 间通信必须通过世界中介（actions/events），禁止隐蔽直连 backchannel。
- FR-COMM-002：消息可见性规则：public/private/group。
- FR-COMM-003：会话/线程模型可审计可回放。

### 5.5 记忆系统
- FR-MEM-001：Memory 写入必须引用 ground-truth event IDs（避免幻觉事实变成权威真相）。
- FR-MEM-002：Retrieval 组合评分：
  - recency
  - importance
  - relevance（embedding 相似度）
- FR-MEM-003：支持 episodic store + summaries/reflections（高阶反思）。

### 5.6 操作员控制台（God Mode）
- FR-OPS-001：实时 timeline：world events + agent actions。
- FR-OPS-002：单个 Agent 视角可查看：
  - last observation
  - last memory retrieval set
  - last decision/action
- FR-OPS-003：控制平面：
  - pause/resume/step
  - 注入事件（safe primitives）
  - 覆盖 action / 审批队列
  - 调整 budgets/permissions
- FR-OPS-004：审计平面：
  - 全量 event log（按 agent/entity/time 过滤）
  - replay 控制

补充说明（MVP 语义，以文档为准）：
- 审批队列、pause/step、inject safe event 等具体语义见 `prd/operators_playbook.md`。

### 5.7 治理 / 安全
- GOV-001：Tool sandbox：默认禁止访问网络/文件，除非显式授权。
- GOV-002：Tool gateway 与 UI 输入需要防 prompt injection。
- GOV-003：操作员干预必须审计（who/when/why）。
- GOV-004：可复现：记录 seeds、模型版本、prompt 模板、tool outputs。

### 5.8 可观测性与评估
- OBS-001：Correlation IDs 串联：tick -> observation -> retrieval -> decision -> action -> world event。
- OBS-002：内建指标：action latency、tool error rate、intervention frequency、memory retrieval hit-rate。
- OBS-003：Episode 报告：关键事件、异常点、总结。

## 6. 数据模型（概念层）

### 6.1 Entities
- `World`（id, config, seed, created_at）
- `Episode`（world_id, run_id, start/end, status）
- `Agent`（id, profile, permissions, budgets）
- `Entity`（id, type, attributes）

### 6.2 Event Log（Append-only）
- `ActionEnvelope`（agent_id, tick, action_type, payload, correlation_id）
- `WorldEvent`（tick, event_type, payload, visibility_scope, correlation_id）
- `InterventionEvent`（operator_id, tick, type, payload, correlation_id）
- `TelemetryEvent`（可选；可与权威事件分库存储）

## 7. 非功能需求（NFRs）

### 7.1 可回放性
- NFR-REPLAY-001：必须支持从 event log 回放；snapshot 仅优化。
- NFR-REPLAY-002：回放模式禁止外部调用（LLM/tool/network），必须复用已记录结果（详见 `prd/event_model.md`）。

### 7.2 可解释/可排障
- NFR-DBG-001：每个 agent action 都能通过已捕获输入解释（obs + retrieval + decision record）。

### 7.3 安全
- NFR-SAFE-001：Tool 默认拒绝；按 Agent allowlist。
- NFR-SAFE-002：操作员行为也必须校验（MVP 禁止直接改 raw state）。

### 7.4 性能与成本
- NFR-PERF-001：per-agent budgets（tokens/time/tool calls）防爆。
- NFR-PERF-002：当每 tick 行动过多时要有 backpressure。

### 7.5 可扩展
- NFR-EXT-001：世界规则、策略、记忆策略可插拔。

## 8. 需求追踪矩阵（MVP）

### 8.1 PRD -> 场景验收映射
MVP 场景定义见 `prd/scenario_mvp.md`。下表用于保证“能验收”。

| 需求编号 | 场景覆盖点 | 通过标准（摘要） |
| --- | --- | --- |
| FR-ENG-001 | Operator controls | 支持 pause/step；能单步推进 |
| FR-ENG-004 / NFR-REPLAY-001 | Replay | event log 回放得到同样 world-event 序列 |
| FR-OPS-003 / FR-OPS-004 | Intervention script | 干预产生 InterventionEvent 且可回放 |
| OBS-001 / NFR-DBG-001 | Inspector | 可追溯一条非平凡决策（obs->retrieval->decision->event） |
| GOV-001 / NFR-SAFE-001 | Tool sandbox | 未授权工具/能力不可使用（默认拒绝） |

### 8.2 PRD -> 合同（Contracts）映射
合同定义见 `prd/architecture_contracts.md`。实现与测试必须对齐这些对象与不变量。

| 需求编号 | 关键合同对象 | 备注 |
| --- | --- | --- |
| FR-ENG-002 | `ActionEnvelope`, `WorldEvent` | action 校验后产出权威事件 |
| FR-ENG-003 | `Observation` | observation 必须受可见性约束 |
| FR-AGT-003 / OBS-001 | `ActionEnvelope.decision`, `correlation_id` | 决策可追踪且可回放 |
| FR-MEM-001 | `MemoryWrite.source_event_ids` | 防止幻觉事实污染长期记忆 |
| GOV-003 | `InterventionEvent` | who/when/why 可审计 |

## 9. 指标（产品 + 系统）
- 逼真度代理指标：互动密度、社交网络演化、叙事一致性。
- 稳定性：crash-free runs、replay success rate。
- 运维：cost per episode、latency per tick、intervention frequency。
- 安全：policy violations、disallowed tool attempts。

注：指标定义、门禁（pass/fail）与 episode report 模板以 `prd/evaluation_plan.md` 为准。

## 10. 风险
- LLM 与 tool 输出的不确定性破坏 replay fidelity。
- 记忆污染：幻觉事实被长期保存。
- Observation 设计：过于全知 vs 过于盲目。
- 干预语义：人工改动破坏世界不变量。
- 多 Agent 长周期导致成本/延迟爆炸。

## 11. 里程碑（Doc-first）
1) PRD v1（本文件）+ task plan
2) MVP 场景定义（`prd/scenario_mvp.md`）
3) Architecture spec（contracts + event model + safety baseline）：`prd/architecture_contracts.md`、`prd/event_model.md`、`prd/safety_model.md`
4) 技术栈选型（criteria + ADRs）：`prd/tech_stack_criteria.md`、`prd/adr/*`
5) MVP：single world、可回放日志、1-5 agents、最小操作员控制台
6) V1：multi-world、安全治理、增强可观测性、记忆升级

## 12. 待定问题（Open Questions）
- MVP 场景已初步定义（见 `prd/scenario_mvp.md`）。还需要确认 10 个 Agent 的初始 profile：固定一组（便于对比实验）还是随机生成？
- major life events 的来源：按脚本注入（operator/world）还是由世界规则触发？
- 世界仿真需要多真实？（grid world / social graph / hybrid）
- 记忆系统先做文本还是需要多模态？
- 操作员权限模型：单上帝还是多角色（viewer/moderator/admin）？
- 规模预期：episodes/day、agents/episode、episode 时长？

## 附录：参考资料（起点）
- Park et al., 2023: Generative Agents（memory + reflection + planning loop）: https://arxiv.org/abs/2304.03442
- Official implementation: https://github.com/joonspk-research/generative_agents
- LangGraph multi-agent workflows: https://blog.langchain.com/langgraph-multi-agent-workflows
- AutoGen group chat pattern: https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html
- Event sourcing（snapshots/replay）: https://doc.akka.io/guide/concepts/event-sourcing.html
