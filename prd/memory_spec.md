# Memory Spec (MVP)

This document defines memory write/retrieve behavior.

## 1. Memory Types (MVP)

- Episodic: raw observations and key events (stored as `memories`).
- Semantic/procedural: deferred to V1.

## 2. Write Rules

- Every memory write must reference ground-truth `source_event_ids`.
- Memory content is plain text.
- `importance` is a float 0..1.

## 3. Retrieve Rules

Retrieval scoring (MVP):
- `score = w_r * recency + w_i * importance + w_rel * relevance`

Defaults (MVP):
- `w_r = 0.3`
- `w_i = 0.2`
- `w_rel = 0.5`

Relevance (MVP):
- May start as keyword matching on memory content.
- Upgrade to embeddings/pgvector in V1.

The retrieval result set must be recorded (`memory_retrievals` + `memory_retrieve.v1` events).
