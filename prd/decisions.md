# Decisions Log

This file captures decisions that are too small for ADRs but should still be recorded.

## 2026-01-21
- Web-first MVP only; Discord/Steam deferred.
- Event log is authoritative source of truth.
- Replay is a hard gate for MVP.

## Open Decisions
- Finalize whether denied actions can be retried in same tick vs next tick (default: next tick).
- Choose whether observations are emitted at tick T or T+1 (must be consistent).
