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
