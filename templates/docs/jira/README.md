# Jira handoff (planning → tracker)

One folder per actor under `docs/jira/<actor>/`. Do not invent other actors early.

| Folder | Meaning |
|--------|---------|
| `current-actor/` (example; rename to `<actor>/`) | Current actor import pack — see [`current-actor/README.md`](current-actor/README.md) § Implementation-ready Story card checklist *(update the link path to `<actor>/README.md` when renaming)* |
| *(later)* | Next actor when delivery loop reaches it |

Per actor: `README.md`, `SPRINTS.md`, `ESTIMATES.json`, `feature-screen-map.json`, `backlog.csv` ([columns](current-actor/README.md#backlogcsv-columns)), and `SCREEN_MAP.md` + `OWNERS.md`, both written from the other files. The agent writes them; a product with a large backlog may keep a small script for it.

Prefer **separate Frontend and Backend Stories** (assignee per owner), not shared umbrellas with nested Sub-tasks for both people. Owner boards are filters on assignee/component, not a second hierarchy.

When a live Atlassian site is connected, document the mirror contract in `docs/jira/SYNC.md` and keep tracker keys in `jira-key-map.json`.

**Implementation repos:** keep a short `docs/JIRA.md` in each FE/BE repo that mirrors this actor’s locked start/end, daily hours, sprint labels, and Story map. When the planning calendar changes, update those files in the same session as the tracker — do not leave a half-patched table (old sprint rows with rewritten dates).

**Optional daily checklist:** if the team uses an external daily page (Notion or similar), keep separate FE/BE lanes, link each day to the matching tracker issue keys, treat the tracker as status SoT, and rebaseline those day→issue links in the same session as calendar moves.
