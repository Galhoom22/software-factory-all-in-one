# Progress — TASK-NNN run N

Handoff between Workers. The Engineer writes one row per step when issuing a run (previous runs live in git history and `evidence/`). A Worker ticks a row right after that step's commit is pushed; the next Worker, whichever tool it is, starts at the first unticked row.

| # | Step | Done | Commit | Worker |
|---|------|------|--------|--------|
| 1 | <one finding or one Story, as `worker-instructions.md` names it> | [ ] | | |
