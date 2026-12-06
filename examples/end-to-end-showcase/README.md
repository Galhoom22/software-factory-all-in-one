# End-to-end showcase — Northwind Desk

**What this is:** a forever-generic walkthrough of how a one-page requirements file becomes production-grade planning — then an implementation-ready feature and an honest Done report — **without** dumping the whole factory into context.

**What this is not:** a live product, a seeded Git repo, or permission to skip forever-generic rules. Brand and people are fictional.

## Journey (factory pipeline)

```text
00-input/my-project-requirements.md
        │  activation signal (00-USAGE)
        ▼
Routing (ARCHITECTURE §1 / optional MCP factory_route_task)
        │  Load-on-Demand Budget — never bulk-read pack trees
        ▼
01-planning-outputs/
   BRD-PRD-SUMMARY.md          ← business + market/compliance gates
   ARCHITECTURE-AND-DB.md      ← tenancy, ERD, threats
   ACTOR-LOOP-PLAN.md          ← Actor 1 complete scope (no MVP stubs)
   FEATURE-SDLC-SAMPLE.md      ← one Standard-profile feature for FE/BE
        ▼
02-verification-proof/
   DONE-EVIDENCE.md            ← criterion→evidence closeout (08 + 09)
```

| Stage | Method home | Showcase artifact |
|-------|-------------|-------------------|
| Input | [`00-USAGE.md`](../../00-USAGE.md) | [`00-input/my-project-requirements.md`](00-input/my-project-requirements.md) |
| Business / product | [`01-STEPS.md`](../../01-STEPS.md) | [`01-planning-outputs/BRD-PRD-SUMMARY.md`](01-planning-outputs/BRD-PRD-SUMMARY.md) |
| Architecture | Judgment + stack packs | [`01-planning-outputs/ARCHITECTURE-AND-DB.md`](01-planning-outputs/ARCHITECTURE-AND-DB.md) |
| Steps / delivery | [`01-STEPS.md`](../../01-STEPS.md), [`02-DELIVERY.md`](../../02-DELIVERY.md) | [`01-planning-outputs/ACTOR-LOOP-PLAN.md`](01-planning-outputs/ACTOR-LOOP-PLAN.md) |
| Prototype rails | [`03-PROTOTYPE.md`](../../03-PROTOTYPE.md) | Named inside Actor-loop plan (screens list) |
| Feature bridge | [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md) | [`01-planning-outputs/FEATURE-SDLC-SAMPLE.md`](01-planning-outputs/FEATURE-SDLC-SAMPLE.md) |
| Honest Done | [`08-IMPLEMENTATION-DAY.md`](../../08-IMPLEMENTATION-DAY.md), [`09-CI-CD.md`](../../09-CI-CD.md) | [`02-verification-proof/DONE-EVIDENCE.md`](02-verification-proof/DONE-EVIDENCE.md) |

## Token and efficiency audit (lazy loading)

Estimates use ~chars/4 (same idea as [`routing-manifest.json`](../../routing-manifest.json)). **Opened** = files an agent should load for that stage. **Left closed** = entire trees not bulk-read.

| Stage | Opened (exact paths) | ~Tokens | Left closed |
|-------|----------------------|--------:|-------------|
| Activate + route | `00-USAGE.md`, `ARCHITECTURE.md` §1, `07-judgment/README.md` (router only) | ~9k | `technologies/**`, `company/**`, all other harnesses |
| Domain + market | `07-judgment/business-domains.md`, `business-domains/saas-b2b/README.md`, `07-judgment/markets.md`, `markets/united-states/README.md` | ~6k | Other verticals/markets |
| Compliance / pay | `07-judgment/compliance-ethics-risk.md`, `07-judgment/payments.md` | ~4k | Unrelated guides |
| Stack advise | `07-judgment/stack-selection.md`, then `technologies/nextjs/README.md` + `technologies/laravel/README.md` (after pin) | ~5k | All other stacks |
| Delivery / prototype | `02-DELIVERY.md`, `03-PROTOTYPE.md` | ~5k | `08` until implement |
| Feature SDLC | `04-FEATURE_SDLC.md`, `07-judgment/code-quality.md` | ~4k | Comprehensive modules not needed |
| Day closeout | `08-IMPLEMENTATION-DAY.md`, `09-CI-CD.md`, `07-judgment/api-readiness.md` | ~6k | Planning-only `01`/`03` |

**Per-turn ceiling:** route → method doc → **≤2–3 packs** → summarize into planning docs → unload ([`ARCHITECTURE.md`](../../ARCHITECTURE.md) Load-on-Demand Budget). Optional: [`mcp/server.mjs`](../../mcp/server.mjs) `factory_route_task`.

**Rough total if stages run sequentially with unload:** on the order of **~15–25k tokens of kit context in flight at once**, not the sum of the whole repository.

## Folder map

```text
examples/end-to-end-showcase/
  README.md                 ← you are here
  00-input/
    my-project-requirements.md
  01-planning-outputs/
    BRD-PRD-SUMMARY.md
    ARCHITECTURE-AND-DB.md
    ACTOR-LOOP-PLAN.md
    FEATURE-SDLC-SAMPLE.md
  02-verification-proof/
    DONE-EVIDENCE.md
```

## How to reuse

1. Seed a private planning repo ([`00-USAGE.md`](../../00-USAGE.md) / CLI `sfaio init`).
2. Replace root `my-project-requirements.md` with *your* product (start from this showcase input or [`../my-project-requirements.example.md`](../my-project-requirements.example.md)).
3. Let the agent run the factory; compare its outputs to `01-planning-outputs/` for shape — not for copying Northwind facts into the kit.
4. Never paste product names into `software-factory-all-in-one/` method docs (forever generic).
