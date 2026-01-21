# Safety and Governance Model

This document defines a baseline safety posture for a multi-agent simulation where a human can intervene ("god mode").

## 1) Threat Model (MVP)

### Actors
- Agent (untrusted by default; may attempt to use tools in unintended ways)
- Operator (trusted but can make mistakes)
- External dependencies (LLM provider, tool APIs)

### Primary Risks
- Prompt injection through messages, world content, or operator inputs.
- Data leakage (PII, secrets) via logs, memory, or UI.
- Unauthorized tool use (network/file access).
- Non-reproducible runs (cannot debug or evaluate changes).
- Operator interventions breaking world invariants.

## 2) Default Controls

### 2.1 Tool Sandbox (Default-Deny)
- Tools are allowlisted per agent.
- No direct filesystem or network access unless explicitly allowed.
- Timeouts, rate limits, token budgets enforced per tick.

### 2.2 Input and Prompt Injection Defenses
- Treat all in-world text as untrusted.
- Tool gateway must not execute arbitrary code from agent text.
- Operator UI inputs must be validated and normalized.

### 2.3 Audit Logging
- All operator actions produce `InterventionEvent` with operator_id and reason.
- Event log is append-only.

### 2.4 Reproducibility
- Record: scenario seed, model IDs, prompt hashes, tool outputs, retrieval outputs.
- Replay mode forbids external calls.

### 2.5 World Invariants
- Interventions go through validators.
- MVP forbids raw state edits; only safe primitives (inject event, adjust budget, approve/deny action).

## 3) Data Governance

### Retention
- Define retention for:
  - authoritative event log
  - telemetry
  - operator annotations

### Privacy
- Decide whether full prompts are stored; if stored, consider encryption and access controls.
- Provide redaction pipeline for PII in logs.

## 4) Safety Acceptance Criteria (Docs)

- Default-deny tool policy is documented.
- Replay rules explicitly forbid external calls.
- Every intervention is auditable.
