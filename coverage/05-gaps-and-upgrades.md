# Coverage — gaps, intentional exclusions, upgrade backlog

**North star:** upgrades exist to ratchet toward [`EXCELLENCE.md`](../EXCELLENCE.md) — prefer closing ⚠️ / low-% rows over inventing parallel domains. One prompt never finishes the dream.
Honest weak spots. **Intentional exclusions are not defects.** Upgrade only when professionalism rises for the *next* product.

Scoring of a gap uses the same rubric as [`README.md`](README.md): how covered the capability is **inside the factory today**.

---

Recently closed: kit CLI + MCP + routing manifest / token budgets (v2.38.0, SF-56/57/58); everyday-word routing, the route for subjects without a guide, and `update --in-place` (v3.0.0, SF-64/65).

## Intentional exclusions (do not “fix” by dumping product stuff here)

| Topic | Factory % | Why excluded | Where it lives instead |
|-------|------------|--------------|------------------------|
| Notion day-page / calendar URLs | **0** | Product- and calendar-specific | Product `docs/OWNER_STANDING.md` |
| Tracker project keys (for example `ABC-123`) | **0** | Product board | Product `docs/jira/**` + board rules |
| Full Spec Kit tree in planning | **0** | Second constitution forbidden | Impl repos; judgment in `07-judgment` |
| `docs/features/**` in planning | **0** | Evidence belongs with code | Impl `docs/features/` per `04-FEATURE_SDLC` |
| Runnable Next.js app under `templates/project-ui` | **35** | Templates stay light; copy from a finished planning product | Method `03-PROTOTYPE` + optional reference product |
| Games / game-engine products | **3** | Outside studio default until a real product needs Unity/Godot/Unreal | Add pack only with owner + official engine docs |
| Operating systems / kernels / drivers | **1** | Outside studio default | Do not fake coverage |
| AR / VR / spatial / wearables | **2** | Outside studio default | Add on product demand |
| Blockchain / web3 clients | **5** | High-risk; compliance may refuse | Pack only with owner + counsel path |
| Host secrets / Forge tokens | **0** | Security | Host env + product DEPLOYMENT |

---

## Real thin spots (upgrade candidates)

Prioritize by **leverage × risk**. Re-score the matching atlas row when you deepen.

| Priority | Capability | Today % | Target % | Suggested upgrade (smallest complete) | Status |
|----------|------------|---------|----------|----------------------------------------|--------|
| P0 | **Coverage atlas itself** | was 0 | **100** | This folder + agent protocol + prompts/lessons | ✅ Done 2026-11-21 |
| P1 | **AI agent harness atlas + agents/** | was thin | **living** | `08-ai-agents.md` + `agents/` packs (SF-11) | ✅ Done 2026-11-23 |
| P1 | **Software industry surfaces atlas** | was 0 | **living** | `07-software-surfaces.md` + language map + two-numbers rule | ✅ Done 2026-11-23 |
| P0 | **API readiness in day loop** | was ~55 | **88** | `07-judgment/api-readiness.md` + `08`/`09` + BE TESTING/DEPLOYMENT | ✅ Done 2026-11-21 |
| P0 | **Technologies library + PHP 8.6** | was 0 | **85** (PHP slice) | `technologies/` + php-8.6 pack from php.net | ✅ Done 2026-11-21 |
| P0 | **Tech pack quality bar + auto latest-docs** | was thin | **92** | `quality.md` + hard agent protocol (SF-05) | ✅ Done 2026-11-21 |
| P0 | **Laravel 13 pack** | was 0 | **88** | `technologies/laravel/` from laravel.com/docs/13.x | ✅ Done 2026-11-21 |
| P2 | Next.js pack | **92** | **92** | `technologies/nextjs/` (SF-05) | ✅ Done 2026-11-23 |
| P1 | Consult-before-add agent habit | was ~40 | **95** | Wire atlas into README, `05-PROMPTS`, `06-LESSONS`, OWNER_STANDING | ✅ Done 2026-11-21 |
| P1 | Rust language pack | **88** | **88** | `technologies/rust/` from doc.rust-lang.org/stable (SF-05) | ✅ Done 2026-11-23 |
| P2 | Antigravity deepen + discovery pointer | **75** | **75** | Official Antigravity docs → App/CLI/IDE/SDK drive pack (Project + AGENTS.md discovery) | ✅ Done 2026-12-05 |
| P2 | Trae / Lingma deepen from official docs | **70–72** | **70** | Official Trae rules + Lingma `.lingma/rules` recipes | ✅ Done 2026-12-05 |
| P1 | TypeScript pack | **88** | **88** | `technologies/typescript/` from typescriptlang.org | ✅ Done 2026-11-28 |
| P1 | Mobile surface: UIKit, SwiftData, Room, WorkManager, .NET MAUI, KMP packs landed 2026-12-05; live store-ship lessons still open | **82–84** | **85** | Fold live store-ship lessons when the first mobile product ships | ⚠️ Partial (evidence-gated) |
| P2 | Browser extensions: MV3 pack + store checklists + `test-harness.md` landed 2026-12-05; live store-ship lessons still open | **78** | **78** | Fold live store-ship lessons when a product publishes | ⚠️ Partial (evidence-gated) |
| P2 | Hybrid desktop: Electron/Tauri packs + `desktop-release.md` landed; live ship lessons still open | **72** | **80** | Fold live ship lessons; optional Wails/Neutralino packs later | ⚠️ Partial (evidence-gated) |
| P2 | TestSprite rails depth | **78** | **88** | Method ceiling until a product ships TestSprite for real — then fold lessons into templates + `06-LESSONS` | ⚠️ Open (evidence-gated) |
| P1 | Security depth beyond red lines (threat model, CI workflow security, incidents, outside-skill vetting) | was 30–55 | **85–90** | `07-judgment/threat-modeling`, `ci-hardening`, `incident-response`, `agent-skills` § Vetting + structure gate | ✅ Done 2026-11-28 |
| P2 | Observability (error-tracking) method in templates | **85** | **85** | `templates/docs/DEPLOYMENT.md` § 10 + `templates/docs/SECURITY.md` `LG-03`: empty DSN in git, PII/header scrubbing, private source maps, Phase B+ inbox glance | ✅ Done 2026-12-04 |
| P3 | Studio repo-map practice in seed | **80** | **80** | `templates/docs/STUDIO_ORG.md` § Repository map: generic multi-repo Mermaid diagram policy (no private org URLs) | ✅ Done 2026-12-04 |
| P3 | Jira/tracker pack genericity | **90** | **90** | `templates/docs/jira/current-actor/README.md` § Implementation-ready Story card checklist (CSV/sync scripts stay product-side) | ✅ Done 2026-12-04 |
| P4 | Full prototype starter in templates | **35** | **70** | Optional: publish a *generic* `project-ui` minimal kit **without** product screens — only if copy-from-finished-product friction stays high | ❌ Deferred (Ponytail) |
| P4 | Auto % validator script | **50** | **50** | `check-structure.mjs` recomputes the two equal-weight breadth rollups (both had drifted from their rows: surfaces ~27% → ~25%, harnesses ~58% → ~53%); row %s and domain averages stay judgment | ✅ Done 2026-11-27 |

---

## Workflow professionalism improvements landed with this atlas (2026-11-21)

| Change | Why it raises professionalism |
|--------|-------------------------------|
| `software-factory-all-in-one/coverage/**` inventory + % | Agents stop duplicating practices; upgrades target thin spots |
| Agent protocol in coverage README | Owner asks become: check → report status/% → skip/deepen/add |
| Prompt in `05-PROMPTS.md` | Copy-paste path for “is this already in the template?” |
| Lesson in `06-LESSONS.md` | Next product inherits the habit |
| OWNER_STANDING template bullet | Seeded products get the consult-before-add rule |
| Factory README link | Discoverable from the entry page |

---

## How to process an owner “add X” using gaps

1. Find X in domain files `01`–`04`.
2. If missing, check this file’s **intentional exclusions** — maybe it must stay product-side.
3. If it is a **real thin spot**, prefer upgrading the listed home over a new parallel file.
4. After the change: update the row %, this backlog status, and `coverage/README` scorecard date.
5. Land the change through a pull request to the factory repository.

---

## Snapshot — where professionalism is already high (do not rebuild)

These are **not** gaps; listed so agents do not reinvent them:

- Actor-loop / no MVP (`02`, `DELIVERY`) — **~98%**
- Implementation day closeout + progressive CI/CD (`08`, `09`) — **~95%**
- Requirements activation + CI entry gates (`00`, scripts) — **~95%**
- Multi-harness discovery with one `AGENTS` rulebook — **~93%**
- Feature SDLC evidence rules — **~93%**
- Automatic lesson capture + forever-generic upstream contributions — **~93%**
