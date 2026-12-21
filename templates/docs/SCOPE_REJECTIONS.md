# Scope and rejections (REJ-xx)

Stable IDs for **out of scope**, **deferred**, and **won-forever** decisions. Agents must be able to answer a scope question from **this file alone**.

Cross-links: `requirements.md` (deferred / governing rules) · `docs/DECISIONS.md` · actor packs under `docs/actors/`.

## How to use

- Assign `REJ-01`, `REJ-02`, … once; never reuse an ID for a different meaning.
- **Won-forever** needs an explicit owner decision (and usually a DECISIONS entry) before it can be reopened.
- **Deferred** may move into a later actor or release when the owner promotes it — update this file in the same commit.
- **Won-forever means never, not "not yet".** Sort every non-goal copied from a spec: anything merely postponed is **deferred**. A deferred item filed as won-forever blocks the release that promotes it; a won-forever item filed as deferred invites drift.
- **Seed it, do not ask for it.** The agent proposes five to seven won-forever rows from the requirements — things a reasonable person would plausibly ask for — and the owner strikes the wrong ones. Fewer than five usually means the list is too thin to stop a well-argued, easy request that is really drift. Source: [mission template](https://github.com/coleam00/ai-software-factory/blob/main/template/MISSION.md) (MIT), checked 2026-12-21.

## Register

| ID | Status | Summary | Why | Reopen requires |
|----|--------|---------|-----|-----------------|
| REJ-01 | won-forever / deferred | {{SHORT_BAN}} | {{REASON}} | Owner + new decision / ADR |
| REJ-02 | deferred | {{SHORT_ITEM}} | Sequencing / market | Owner promotion into current actor |

Add rows as the product learns what it is **not**.
