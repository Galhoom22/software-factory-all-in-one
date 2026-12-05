# Jira pack — {{CURRENT_ACTOR}}

| File | Role |
|------|------|
| `backlog.csv` | Import / sync wording |
| `feature-screen-map.json` | Feature → prototype screen IDs/paths |
| `SCREEN_MAP.md` / `OWNERS.md` | Generated tables |
| `SPRINTS.md` | Actor calendar, capacity, pull order, exit checks |
| `ESTIMATES.json` | Exact working-days Duration + sprint membership per Story |

## Sprint model (fill from DECISIONS)

| Rule | Value |
|------|--------|
| Implementation start → end | **YYYY-MM-DD → YYYY-MM-DD** (this actor only) |
| Daily focus budget | **N hours/day** |
| Sprint length / count | … |
| Capacity / developer | … |

The backlog holds the actor's **complete** confirmed task list from start to end, created up front: no "phase 2" epic, release or label for this actor, so the calendar's end date means the actor is finished (software-factory-all-in-one/02-DELIVERY.md § An actor is one complete scope, never phases, SF-39).

Keep FE/BE as separate owner Stories (not one shared umbrella) with a `Component` column. Regenerate when screens change. When the calendar moves, rebaseline the live board, implementation-repo calendar docs, and any day→issue daily checklist in the same session.

## Implementation-ready Story card checklist

Every Story exported or synced to the tracker must be self-contained for a fresh implementation session — never a bare one-line title:

1. **Feature & user story goal:** link the `F-xx` feature in `docs/PRD.md`, the actor goal (`As a ... I want ... so that ...`), and the product goal (`docs/STUDIO_ORG.md`).
2. **Observable acceptance criteria:** happy path, validation/error states, authorization checks, and edge cases from `docs/SRS.md` (`FR-xx` / `NFR-xx`).
3. **Single explicit owner:** `Component` (`Frontend` or `Backend`), single assignee, sprint label, and working-days duration from `ESTIMATES.json`.
4. **Shared contract & pairing:** record `docs/API_CONTRACT.md` endpoints/schemas and the paired FE/BE Story key independently — use stable planning IDs (for example CSV `Issue ID`) before initial tracker import and add created tracker keys afterward, mark the contract `N/A` (with brief note) only when the Story has no API surface, and mark the paired Story `N/A` (with brief note) when no FE/BE counterpart exists (for example, a backend-only webhook Story still records its contract while marking pairing `N/A`), plus deploy/merge dependency order.
5. **Prototype & key UI states:** screen IDs, routes, key states (empty/loading/error/RTL/bilingual), and local preview path from `feature-screen-map.json` — or `N/A` (with brief note) for Stories without a UI surface (backend-only, CI configuration, infrastructure, and docs-only Stories alike).
6. **Definition of Done & planning sources:** tests, security/compliance gates (`docs/SECURITY.md`, `docs/COMPLIANCE.md`), owner `TESTING.md` bar, and exact planning source paths.
