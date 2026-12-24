# Jira pack — {{CURRENT_ACTOR}}

| File | Role |
|------|------|
| `backlog.csv` | Every Epic and Story with its full card text: what is imported, and the wording the board is kept in step with (columns below) |
| `feature-screen-map.json` | Feature → prototype screens: `{ "F-01": [{ "screen": "A01", "path": "/sign-up", "states": ["A01-validation"] }] }` |
| `SCREEN_MAP.md` / `OWNERS.md` | Tables to read, written from the other files: each Story with its screens, each owner with their Stories and days |
| `SPRINTS.md` | Actor calendar, capacity, pull order, exit checks |
| `ESTIMATES.json` | Working days and sprint of each Story, by its `Work item ID`: `{ "2": { "days": 1.5, "sprint": "S1" } }` |

## Sprint model (fill from DECISIONS)

| Rule | Value |
|------|--------|
| Implementation start → end | **YYYY-MM-DD → YYYY-MM-DD** (this actor only) |
| Daily focus budget | **N hours/day** |
| Sprint length / count | … |
| Capacity / developer | … |

The backlog holds the actor's **complete** confirmed task list from start to end, created up front: no "phase 2" epic, release or label for this actor, so the calendar's end date means the actor is finished (software-factory-all-in-one/02-DELIVERY.md § An actor is one complete scope, never phases, SF-39).

Keep FE/BE as separate owner Stories (not one shared umbrella) with a `Component` column. Regenerate when screens change. When the calendar moves, rebaseline the live board, implementation-repo calendar docs, and any day→issue daily checklist in the same session.

## `backlog.csv` columns

| Column | Holds |
|--------|-------|
| `Work item ID` | A number of its own for each row (1, 2, 3 …); it stays the same when the file is written again |
| `Work type` | `Epic` or `Story` |
| `Parent` | For a Story, the `Work item ID` of its Epic; empty for an Epic |
| `Summary` | One line. The only column Jira requires |
| `Description` | The whole card (§ Implementation-ready Story card checklist) |
| `Component` | `Frontend` or `Backend` |
| `Labels` | One label per column; repeat the header for each: `sprint-S1`, and `csv-<Work item ID>`, by which a card on the board is found again |

```text
Work item ID,Work type,Parent,Summary,Description,Component,Labels,Labels
1,Epic,,F-01 Sign-up,"Goal: a buyer opens an account",,,csv-1
2,Story,1,Sign-up endpoint,"Goal: …
Acceptance criteria: …",Backend,sprint-S1,csv-2
```

- An Epic stands above its Stories, and no header holds punctuation. A text with a comma, a line break or a quotation mark stands in double quotes, with each quotation mark inside it doubled. An empty cell keeps its comma.
- Import it as an administrator: Settings → System → External system import → CSV, and map `Work item ID` and `Parent` to the fields of those names. The "Import work items from CSV" action of a board's search page cannot link Stories to Epics.
- Atlassian advises at most 1,500 work items per file. Import two or three rows first and look at the cards.
- The import runs once. From then on change this file first, then the cards it names by their `csv-` label; a second import would create every card twice.

Sources: [Import data from a CSV file](https://support.atlassian.com/jira-cloud-administration/docs/import-data-from-a-csv-file/) and [Keep work parent-child relationships during CSV import](https://support.atlassian.com/jira/kb/keep-issue-parent-child-mapping-during-csv-import-to-jira-cloud/), checked 2026-12-24. Another tracker (GitHub Issues, Linear) takes the same rows and the same card text through its own import, command line or API.

## Implementation-ready Story card checklist

Every Story exported or synced to the tracker must be self-contained for a fresh implementation session — never a bare one-line title:

1. **Feature & user story goal:** link the `F-xx` feature in `docs/PRD.md`, the actor goal (`As a ... I want ... so that ...`), and the product goal (`docs/STUDIO_ORG.md`).
2. **Observable acceptance criteria:** happy path, validation/error states, authorization checks, and edge cases from `docs/SRS.md` (`FR-xx` / `NFR-xx`).
3. **Single explicit owner:** `Component` (`Frontend` or `Backend`), single assignee, sprint label, and working-days duration from `ESTIMATES.json`.
4. **Shared contract & pairing:** record `docs/API_CONTRACT.md` endpoints/schemas and the paired FE/BE Story key independently — use stable planning IDs (for example the CSV's `Work item ID`) before initial tracker import and add created tracker keys afterward, mark the contract `N/A` (with brief note) only when the Story has no API surface, and mark the paired Story `N/A` (with brief note) when no FE/BE counterpart exists (for example, a backend-only webhook Story still records its contract while marking pairing `N/A`), plus deploy/merge dependency order.
5. **Prototype & key UI states:** screen IDs, routes, key states (empty/loading/error/RTL/bilingual), and local preview path from `feature-screen-map.json` — or `N/A` (with brief note) for Stories without a UI surface (backend-only, CI configuration, infrastructure, and docs-only Stories alike).
6. **Definition of Done & planning sources:** tests, security/compliance gates (`docs/SECURITY.md`, `docs/COMPLIANCE.md`), owner `TESTING.md` bar, and exact planning source paths.
