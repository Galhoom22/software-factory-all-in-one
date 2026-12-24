# Factory freshness — always current (hard)

**Purpose:** the Software Factory must stay a **living, up-to-date** reference. Stale packs, stale %, stale version pins, or a vendored copy edited in place instead of improved upstream are professionalism failures — not “fine for later.”

**Pairs with:** [`EXCELLENCE.md`](../EXCELLENCE.md) ratchet · [`coverage/`](../coverage/README.md) · [`technologies/README.md`](../technologies/README.md) (SF-05) · Context7 ([`context7-docs.md`](context7-docs.md), SF-05) · upstream pull requests (SF-14).

---

## Hard rule

**After every change that touches the factory** (method, judgment, `templates/`, `technologies/`, `coverage/`, scripts, examples) **and** whenever the owner adds/edits a practice, stack, surface, or lasting workflow:

1. Leave the factory **current as of this session** — not “mostly right.”
2. Finish the **Always-Current closeout** below **before** claiming Done / ending the session.
3. Run the structure gate — `node scripts/check-structure.mjs` from the factory repository, or `node software-factory-all-in-one/scripts/check-structure.mjs` from a product repository. Fix failures in the same change.
4. Land the change through a pull request to the factory repository; a vendored copy is never edited in place (SF-14) — the only exception is a maintainer's designated source copy ([`AGENTS.md`](../AGENTS.md)).

Candor still wins: if an ask would *lower* bar or freeze outdated advice as “done,” refuse (SF-07).

---

## Always-Current closeout (same session)

Agents run this checklist whenever the rule fires. Skip a line only with an explicit **N/A + why**.

| # | Check | Done looks like |
|---|--------|-----------------|
| 1 | **Excellence** | At least one dimension up; none down ([`EXCELLENCE.md`](../EXCELLENCE.md)) |
| 2 | **Atlas** | Matching `coverage/` row(s) and **%** updated; surfaces file if industry/language changed ([`07-software-surfaces.md`](../coverage/07-software-surfaces.md)) |
| 3 | **No orphans** | Counts, file maps, pack tables, and cross-links match what exists (no “Next slot empty” lies; no missing pack rows) |
| 4 | **Official freshness** | For every **touched** `technologies/<slug>/`: re-open official docs and/or Context7 **this session**; set `official-refs.md` **Checked** dates to today; bump pin only with evidence. `node scripts/list-stale-pins.mjs`, from the factory repository, lists the packs whose pin is behind the official registry, and what the kit's own code and workflows use in an older version (MCP, runtimes, database, actions) |
| 5 | **Owner-names / URL paste** | If the owner named a stack or pasted docs: refresh/create pack same session (SF-05) — no “we’ll update later” |
| 6 | **Templates** | If the practice belongs in seed templates, update `templates/` the same change (generic only) |
| 7 | **Prompts / lessons** | One-line wire in `05-PROMPTS` / `06-LESSONS` when agents must discover the rule |
| 8 | **Structural gate** | `node software-factory-all-in-one/scripts/check-structure.mjs` exits 0 |
| 9 | **Upstream** | Pull request opened against the factory repository and its status recorded in the handoff; vendored copies are refreshed with `seed.mjs --update` after it merges (SF-14) |
| 10 | **Trail** | Lasting bar → product `DECISIONS` + `OWNER_STANDING` changelog when this product hosts the factory copy |

**Memory is not evidence of “latest.”** Training cut and old chat do not count as a freshness check.

### When a pack is behind

1. Read the official release notes and the upgrade guide from the pinned version to the new one. The number is the easy part; the advice is what misleads.
2. Search the pack for rules the new version reverses, not only for the old number. A slice can tell agents to avoid exactly what the next version requires.
3. If the pack says to add a slice for a new line, or products are likely to stay on the old one, keep the old slice and mark it as the previous line. Otherwise rename or edit the slice in place.
4. Check what the rest of the stack accepts before moving the default. A framework's stable release can sit behind its core library, and a linter can lag behind the compiler.
5. Look at the final address of every official link. A redirect to another domain often means the product was renamed, sold or withdrawn, and then the whole pack needs a new reading.

---

## What “current” means (honest)

| Layer | Current means |
|-------|----------------|
| Method / judgment | Text matches how agents must work **today**; no superseded MVP/day-loop advice left standing |
| Technologies packs | Pin + edition/line match **today’s stable** official docs for that pack; Checked dates honest |
| Market packs | Every line still holds **and** a search found no newer law for the market since the last check. Checking the lines that stand there never finds a law that is missing |
| Coverage % | Reflects files that exist **now**; two-numbers rule (craft vs industry) intact |
| Templates | Seed a new planning repo without teaching abandoned procedures |
| Upstream | The change is merged in the factory repository; vendored copies are refreshed with `seed.mjs --update` |

Not required every session: re-audit **every** pack on earth. Required: never leave **touched** homes stale, and never invent “current” without an official/Context7 check.

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| Edit a pack, leave old Checked dates | Re-check official docs; stamp today |
| Add a stack, skip `coverage/` + surfaces language row | Update both in the same change |
| “CI green later” after factory edit | Run freshness script before push |
| Editing a vendored copy in place | Propose the change upstream (SF-14); refresh copies with `seed.mjs --update` |
| Claim huge professionalism gain with no ratchet evidence | Cite dimension + checklist rows completed |

---

## Related

- Technologies auto-refresh: [`technologies/README.md`](../technologies/README.md) § Owner names a stack  
- Coverage protocol: [`coverage/README.md`](../coverage/README.md)  
- Day Context7 gate: [`context7-docs.md`](context7-docs.md)  
- Structural check: [`../scripts/check-structure.mjs`](../scripts/check-structure.mjs)
- Pin check (needs the network; run before a release): [`../scripts/list-stale-pins.mjs`](../scripts/list-stale-pins.mjs)
