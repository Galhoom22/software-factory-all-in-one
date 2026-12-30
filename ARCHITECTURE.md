# Architecture — Software Factory All-in-One

How the kit is organised, which document wins when two apply, and how to load only what a task needs. The kit lives either in its own repository or vendored inside a product repository as `software-factory-all-in-one/` (created by [`scripts/seed.mjs`](scripts/seed.mjs)).

## 1. Load only what the task needs

Never read the whole kit. Pick the one row that names the work, and add every other row that is also true of the task: a payment feature is *implement* **and** *security- or money-sensitive*, and so is "let the night nurse read the charts", though no word of it says so. Read the **always** column of each, and open the rest only when its condition is true. Judgment guides are opened through the trigger table in [`07-judgment/README.md`](07-judgment/README.md) (the router); open only the technology pack of the pinned stack and only the harness pack you are driving.

### Load-on-Demand Budget (hard — SF-58)

Agents **never** bulk-read `07-judgment/`, `technologies/`, `markets/`, `company/`, or other pack trees. Prefer [`mcp/server.mjs`](mcp/server.mjs) `factory_route_task` when MCP is configured; otherwise follow this file.

1. **Route (≤ ~1.5k tokens of attention):** read this section's matching row, with any other row that is also true of the task — or call `factory_route_task` (in a shell `bin/cli.mjs route '<the task>'`) and say with `work` and `touches` what the task means (SF-76) — and stop. Do not open the atlas or every pack README.
2. **Load few files:** open the active method doc (`00`–`09`) plus **at most 2–3** matched packs/guides from the router or `routing-manifest.json`. Stay under a tight per-turn context ceiling; if you need more, unload and re-route.
3. **Summarize before the next step:** write lasting state into the product planning doc (or handoff), then unload pack context before the next actor or stage.

Machine index: [`routing-manifest.json`](routing-manifest.json) (built by [`scripts/build-manifest.mjs`](scripts/build-manifest.mjs)). Entry-file ceilings: [`scripts/check-token-budget.mjs`](scripts/check-token-budget.mjs).

| Task | Always read | Read when it applies | Leave closed |
|------|-------------|----------------------|--------------|
| Plan a new product (requirements → plan) | [`00-USAGE`](00-USAGE.md) → [`01-STEPS`](01-STEPS.md) → [`02-DELIVERY`](02-DELIVERY.md) · [`business-domains`](07-judgment/business-domains.md) selector to classify the product's domains, then at most 1–3 [`business-domains/<vertical>/`](business-domains/README.md) packs · [`markets`](07-judgment/markets.md) selector for the market-fit, legal and ethics checks per launch market, then the matching [`markets/<market>/`](markets/README.md) packs | [`03-PROTOTYPE`](03-PROTOTYPE.md) for a UI or API explorer · [`stack-selection`](07-judgment/stack-selection.md) before pinning a stack · router rows whose trigger matches · [`templates/`](templates/README.md) while instantiating | `technologies/` until a stack is pinned · `agents/` except your harness · `04`, `08` (implementation) · `coverage/` |
| Design or change a screen in the `project-ui/` prototype (planning repository) | [`03-PROTOTYPE`](03-PROTOTYPE.md) | The product's `project-ui/` design documents · [`ux-ui-designer`](company/ux-ui-designer/README.md) · the row for security and money when the screen touches either | `08` · `09` · `technologies/` until a stack is pinned |
| Fix a bug in an existing `project-ui/` prototype (planning repository) | [`04-FEATURE_SDLC`](04-FEATURE_SDLC.md#5-implementation) § 5 Bug-fix procedure (all four steps) and [`08-IMPLEMENTATION-DAY`](08-IMPLEMENTATION-DAY.md#lesson-capture) Lesson capture only | Product prototype design docs when the defect is visual | The rest of [`08-IMPLEMENTATION-DAY`](08-IMPLEMENTATION-DAY.md), including the implementation-day pipeline · `technologies/` · `09` |
| Implement a feature, fix a bug or refactor (the code of an application) | [`build-card`](07-judgment/build-card.md) (one page) · [`code-quality`](07-judgment/code-quality.md) (open the [`code-quality/<topic>/`](code-quality/README.md) packs its rules name) | [`04-FEATURE_SDLC`](04-FEATURE_SDLC.md) for feature decomposition · router rows for the concerns the change touches (API, security, integration, AI, payments, …) · `technologies/<pinned-stack>/` · the [`business-domains/<vertical>/`](business-domains/README.md) pack when the change touches an invariant of the product's recorded domain · [`markets`](07-judgment/markets.md) § 2 when it adds data collection, messaging, payments, AI decisions, user content or an age group · through its selector, then at most 1–3 folders: [`design-patterns`](07-judgment/design-patterns.md) for a consequential abstraction, [`architecture-patterns`](07-judgment/architecture-patterns.md) for distributed topology, [`system-design`](07-judgment/system-design.md) for large-scale design, [`languages`](07-judgment/languages.md) for locales · [`09-CI-CD`](09-CI-CD.md) for pipeline work · [`06-LESSONS`](06-LESSONS.md) when the change resembles a past mistake | Other stacks' packs · `01` · `03` · `coverage/` · whole pack trees · packs that the change does not touch |
| Run or close out a work day in a team repository | [`08-IMPLEMENTATION-DAY`](08-IMPLEMENTATION-DAY.md) · the documents of the row above | — | `01` · `03` · `coverage/` |
| Make something that people look at, outside `project-ui/` | [`creative-direction`](07-judgment/creative-direction.md) | [`ux-ui-designer`](company/ux-ui-designer/README.md) · [`seo-geo`](07-judgment/seo-geo.md) · [`languages`](07-judgment/languages.md) | `08` · `coverage/` |
| Decide or research (worth it, for whom, price, technology) | [`research-and-decide`](07-judgment/research-and-decide.md) | [`competitor-recon`](07-judgment/competitor-recon.md) · [`markets`](07-judgment/markets.md) · [`stack-selection`](07-judgment/stack-selection.md) | `04` · `08` |
| Security- or money-sensitive change: it decides who can see, do or enter something, or touches an amount or anything about a person | Product `docs/SECURITY.md` and `docs/COMPLIANCE.md` · [`compliance-ethics-risk`](07-judgment/compliance-ethics-risk.md) · [`markets` § 2](07-judgment/markets.md#2-legal-check-mandatory-per-launch-market) for each launch market, then [§ 3](07-judgment/markets.md#3-ethics-check-always-even-where-the-law-allows-it) | [`payments`](07-judgment/payments.md) · [`payment-gateways`](07-judgment/payment-gateways.md) · [`booking`](07-judgment/booking.md) · [`integration-engineering`](07-judgment/integration-engineering.md) · [`ai-engineering`](07-judgment/ai-engineering.md) · [`enterprise-system-design`](07-judgment/enterprise-system-design.md) | Guides whose trigger does not apply |
| Say how far a product is | Product `docs/TODO.md` · [`EXCELLENCE`](EXCELLENCE.md#only-the-list-says-finished) | — | — |
| Set up or change CI/CD | [`09-CI-CD`](09-CI-CD.md) | [`templates/implementation/github-actions/`](templates/implementation/github-actions/README.md) · [`api-readiness`](07-judgment/api-readiness.md) | Method docs for planning |
| Do the work of a company role (product, analysis, UX/UI, architecture, frontend, backend, DevOps, QA, security, growth, support, finance & legal) | [`studio-company` § Role playbooks](07-judgment/studio-company.md#role-playbooks-selector-for-company) → the one matching [`company/<role>/`](company/README.md) card + playbook | A second role when the ask spans two · the kit homes the card links | Every other role folder |
| Bid on or deliver a freelance client project from a listing | [`freelance`](07-judgment/freelance.md) (intake, kit check, bid or not, proposal, delivery, harvest) → the listing's [`freelance/platforms/<platform>/`](freelance/platforms/README.md) and [`freelance/projects/<kind>/`](freelance/projects/README.md) packs | The kit homes the project-kind pack links · `technologies/<client-stack>/` · [`integration-engineering`](07-judgment/integration-engineering.md) for any external partner | Other platforms' and kinds' packs · product planning docs (`01`, `03`) |
| Drive a specific agent or IDE | The product's `AGENTS.md` · [`agents/<harness>/`](agents/README.md) | — | Every other harness pack |
| Change the factory itself | [`CONTRIBUTING`](CONTRIBUTING.md) → this file → [`coverage/README`](coverage/README.md) | [`EXCELLENCE`](EXCELLENCE.md) · [`DECISIONS`](DECISIONS.md) · the index of the area you touch | Areas you are not changing |

### When the kit has no guide for it (hard — SF-65)

The kit is the engine, not the limit. Its method, gates and evidence drive every task, also one that its library does not cover. A missing guide or pack is never a reason to stop, to refuse or to answer from memory:

1. **Say it in one line, then go on.** "The factory has no guide for X; I am checking official sources"
2. **Research it now** with [`research-and-decide`](07-judgment/research-and-decide.md): the vendor's own documentation (also through Context7), the standard, the regulator, real alternatives and competitors. [`CONTRIBUTING`](CONTRIBUTING.md#sources-and-evidence-sf-37) says what counts as a source; money, law, security and data need two.
3. **Work it through the same method:** the stage's document and gate, the [`build-card`](07-judgment/build-card.md) and the [`code-quality`](07-judgment/code-quality.md) bar, tests and the same proof of Done. A new package, service or tool also passes [`packages`](07-judgment/packages.md) or [`agent-skills`](07-judgment/agent-skills.md) § Vetting, and anything paid needs the person's yes.
4. **Keep what you learned** in the product: the choice in `docs/DECISIONS.md`, the facts with links and check date in `docs/REFERENCES.md`.
5. **Give it back** when the next product would need it too: propose the guide or pack upstream (§ 5), with the owner's one yes to public pull requests (SF-67).

Without web access, say which facts are unverified and build nothing on them that is hard to undo.

## 2. Which instruction wins

1. **Inside a product repository:** the product's `AGENTS.md` (its single rulebook) → the product's own docs (`requirements.md`, then SRS / PRD / BRD, `SECURITY`, `COMPLIANCE`, `DECISIONS`) → this kit (method docs → judgment guides → packs) → harness packs, which are craft only. The kit never overrides a product decision; propose an ADR in the product instead.
2. **Inside the kit:** method docs (`00`–`09`) define the process and its gate slots; judgment guides define what a gate checks; packs define stack and harness craft. The owner listed in § 3 is the source of truth for its subject; if two kit documents disagree, that is a bug — fix it or open an issue.
3. **Wording:** *must*, *never* and *hard rule* are mandatory; *prefer*, *consider*, *optional* and *when earned* are guidance. Anything in [`examples/`](examples/) or written as "e.g." is an illustration, never a requirement. Coverage percentages are self-assessment, not promises. Only decisions defined in [`DECISIONS.md`](DECISIONS.md) may be cited.

## 3. Areas and owners

| Area | Single source of truth for | Never contains | Index |
|------|----------------------------|----------------|-------|
| Root files | Overview and counts ([`README`](README.md)), agent rules for the kit ([`AGENTS`](AGENTS.md)), structure and routes (this file), how to change the kit ([`CONTRIBUTING`](CONTRIBUTING.md)), why it is shaped this way ([`DECISIONS`](DECISIONS.md)), what changed ([`CHANGELOG`](CHANGELOG.md)), the north star ([`EXCELLENCE`](EXCELLENCE.md)) | Product facts; private workflow | — |
| Method `00`–`09` | The delivery process and the slots where gates plug in | Lists of every guide or pack; vendor tools as mandatory steps | [`README`](README.md) map |
| [`07-judgment/`](07-judgment/README.md) | One guide per specialist concern and its trigger | Second constitutions; product facts | Router table (the only list of guides) |
| [`technologies/`](technologies/README.md) | Craft for one stack and version line | Which stack a product uses; product version pins | Pack table + shared protocol |
| [`design-patterns/`](design-patterns/README.md) | On-demand GoF pattern packs, one file each (problem, applicability, implementation, trade-offs, relations) | Selection logic (lives in judgment); product architecture | Index table |
| [`languages/`](languages/README.md) | On-demand human-language / locale craft (UI/UX, FE, API, data) — English instructions only | Selection logic (lives in judgment); product i18n | Index table |
| [`system-design/`](system-design/README.md) | On-demand large-scale system design packs (fundamentals + exercises; primer-inspired, original prose) | Selection logic (lives in judgment); capacity/topology sketches | Index table |
| [`architecture-patterns/`](architecture-patterns/README.md) | On-demand cloud/distributed architecture packs (Azure catalog–inspired, original prose) | Selection logic (lives in judgment); product cloud topology | Index table |
| [`business-domains/`](business-domains/README.md) | On-demand industry-vertical packs: entities, invariants, regulation traps, bottlenecks, best practices, common mistakes, readiness checklist — English, original prose | Selection logic and strategic (Core / Supporting / Generic) classification (live in judgment); product facts; binding legal advice | Index table |
| [`code-quality/`](code-quality/README.md) | On-demand, stack-neutral code-quality packs (naming, functions, errors, SOLID, separation of concerns, OOD, state, tests, refactoring, maintainability, scalability, concurrency, secure coding, logging and configuration) — English, original prose | The always-on bar and routing (live in `07-judgment/code-quality.md`); stack syntax (lives in `technologies/<slug>/quality.md`); product facts | Index table |
| [`markets/`](markets/README.md) | On-demand launch-market packs: audience, culture, payments, laws by area, restricted and licensed activities, ideas that fail, best practices, common mistakes, launch checklist — English, dated, original prose | Selection logic and the fit, legal and ethics checks (live in judgment); payment providers (live in `payment-gateways`); product facts; binding legal advice | Index table |
| [`company/`](company/README.md) | On-demand role playbooks: how a senior in each company job works (card + playbook) — English, original prose | Selection logic (lives in `studio-company`); product facts; binding legal or tax advice | Roles table |
| [`freelance/`](freelance/README.md) | On-demand freelance packs: one per marketplace (`platforms/`) and one per kind of client project (`projects/`) — English, dated official sources, platforms and national systems named | The workflow (lives in `07-judgment/freelance.md`); client or freelancer names, listing links or verbatim proposals; general craft that has its own home | Two index tables |
| [`agents/`](agents/README.md) | How to drive one harness well | Rules (the product's `AGENTS.md` owns those) | Pack table + shared quality bar |
| [`templates/`](templates/README.md) | The product seed | Kit-relative links; one product's defaults; private workflow | `seed.mjs` mapping |
| [`coverage/`](coverage/README.md) | Self-assessment; the only home of percentages | Rules | Scorecard |
| [`scripts/`](scripts/) + `.github/` | Gates, seeding, CI | Content | § 6 |
| [`examples/`](examples/), [`assets/`](assets/README.md) | Illustrations | Real data | — |

## 4. Rules that keep the kit maintainable

1. **One owner per fact.** Counts are computed from the tree; percentages live only in the atlas; the guide list lives only in the router; each pack list lives only in its index; reasons live only in `DECISIONS.md`. Everything else links.
2. **Two path systems.** Kit files link in kit coordinates. Files under `templates/` are written in **product coordinates** — the paths they will have after seeding — and reach the kit only through `software-factory-all-in-one/…`, a name that never changes. Nothing links outside the checked root.
3. **Method links the router, not every guide.** A hub document names the gate slot and links the router; only always-on guides are linked directly.
4. **Observers never drive.** No rule depends on a coverage percentage.
5. **Self-contained.** Every link and cited ID resolves inside the kit.
6. **Vendored copies are read-only.** Products change the kit only upstream, through a pull request.
7. **Generic at three layers.** Identifiers are gated in CI, defaults are placeholders, history stays clean ([SF-14](DECISIONS.md#sf-14-forever-generic-public-contributions-upstream)).
8. **Tooling is check-only.** Gates are zero-dependency Node scripts with self-tests; nothing rewrites documents automatically ([SF-15](DECISIONS.md#sf-15-gates-are-zero-dependency-check-only-and-probe-tested)).
9. **Reachable from the entry point.** Every kit document is reached by links from `AGENTS.md` or `README.md` through the route, router, index or card that owns it; a file no link leads to does not exist for an agent ([SF-26](DECISIONS.md#sf-26-best-home-placement-and-reachability)).
10. **Written for the agent reader.** Every document is instructions to an AI agent: when to use it, the action, the exact path, the bar. Only the [`README.md`](README.md) landing and [`00-USAGE.md`](00-USAGE.md) speak to a person, and only to hand the kit to an agent ([`EXCELLENCE.md`](EXCELLENCE.md#who-reads-this-factory), [SF-27](DECISIONS.md#sf-27-the-reader-is-the-ai-agent)).

## 5. Adding something

Every addition goes to its **single best home**: the place an agent on the matching § 1 route already opens, so even a weak model finds it without searching. Walk this ladder top to bottom and stop at the first match ([SF-26](DECISIONS.md#sf-26-best-home-placement-and-reachability)):

1. **It sharpens a fact that already has an owner** (§ 3) → edit that owner in place. This is the usual answer; never start a second document on the same subject.
2. **It came from a mistake** → a lesson in [`06-LESSONS.md`](06-LESSONS.md) with its Prevention, plus the enforced fix (a gate, test or template) in the home that owns it.
3. **It is a step every product or day must take** → the method doc (`00`–`09`) that owns that stage, as a gate slot that links the router.
4. **It is a specialist concern that applies only sometimes** → a guide in [`07-judgment/`](07-judgment/README.md) with one router row whose trigger says when to open it.
5. **It is on-demand craft for one stack, pattern, locale, role or harness** → a pack in that library (table below), listed in its index.
6. **Every product must carry it** → a template file in product coordinates.

**Added value only.** Before the ladder, check that the addition makes the kit more professional than it already is. Material mined from an outside source (a skill, repository, course or article) enters only where it fills a real gap in the home that owns the subject, in original prose with the source cited, never vendored wholesale. If nothing in the source clears that bar, add nothing and say why; an empty result is a valid outcome.

Then pass the **weak-agent test** before committing: the § 1 route row for the task reaches it in at most three links; its trigger or first lines say when to use it; it is written as instructions to an agent (§ 4 rule 10); it says each thing once and links the rest. `check-structure` fails any document no link reaches. For a new guide or pack, or a heavily rewritten one, also run a **cold-reader check**. Write 3–5 questions an agent on that route would bring to the document. Give a fresh agent session only the document and one question at a time, then ask it what was ambiguous, what the document assumes the reader already knows, and what contradicts itself. Fix every wrong answer and every gap it names, and repeat until a fresh reader answers correctly and finds nothing new. The author already knows the context, so only a reader without it finds the gaps (the reader-testing stage of `doc-coauthoring` in [anthropics/skills](https://github.com/anthropics/skills), checked 2026-12-10).

| To add | Touch | Proven by |
|--------|-------|-----------|
| A judgment guide | The guide + one router row (+ an atlas row) | `check-structure` (router ↔ files) |
| A technology pack or a new major version | Copy [`technologies/_pack-template/`](technologies/_pack-template/README.md), or add a `<slug>-<version>/` slice next to the old one; one pack-table row | `check-structure` (pack shape, dated official refs) |
| A design-pattern pack | Copy [`design-patterns/_pack-template/`](design-patterns/_pack-template/README.md); one index-table row; original prose only | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders — SF-25) |
| A language (locale) pack | Copy [`languages/_pack-template/`](languages/_pack-template/README.md); one index-table row; English-only prose | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders, locale script only inside `code` examples) |
| A system-design pack | Copy [`system-design/_pack-template/`](system-design/_pack-template/README.md); one index-table row; original prose only | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders) |
| An architecture-pattern pack | Copy [`architecture-patterns/_pack-template/`](architecture-patterns/_pack-template/README.md); one index-table row; original prose only | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders) |
| A business-domain (vertical) pack | Copy [`business-domains/_pack-template/`](business-domains/_pack-template/README.md); one index-table row and one signals row in [`07-judgment/business-domains.md`](07-judgment/business-domains.md); English, original prose, no company or brand names | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders, English-only) |
| A code-quality pack | Copy [`code-quality/_pack-template/`](code-quality/_pack-template/README.md); one index-table row and one core-bar line in [`07-judgment/code-quality.md`](07-judgment/code-quality.md); English, original prose, stack-neutral examples | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders, English-only) |
| A market pack | Copy [`markets/_pack-template/`](markets/_pack-template/README.md); one index-table row and one row in [`07-judgment/markets.md`](07-judgment/markets.md) § Which pack; English, dated facts, verified official sources, no company or brand names | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders, English-only) |
| A freelance platform or project-kind pack | Copy [`freelance/platforms/_pack-template/`](freelance/platforms/_pack-template/README.md) or [`freelance/projects/_pack-template/`](freelance/projects/_pack-template/README.md); one index-table row; English, dated official sources, no client or freelancer names | `check-structure` (one `README.md` per pack, required sections, a YYYY-MM-DD date in Sources, index ↔ folders, English-only) |
| A company role | Copy [`company/_pack-template/`](company/_pack-template/README.md); one roles-table row; English, original prose | `check-structure` (two files, required sections, roles table ↔ folders, English-only) |
| An agent harness | One `agents/<slug>/README.md` from [`agents/_pack-template/`](agents/_pack-template/README.md) | `check-structure` |
| A method doc | The next free number (`10-…`); never renumber existing docs | `check-content-integrity` |
| A template file | Write it in product coordinates; add it to the template CI list only if every product must have it | `check-seed` |
| A gate | A zero-dependency script with probes, run in CI and named in CONTRIBUTING, AGENTS, this file and the PR template | Its own probes + `check-structure` (gate lists) |
| A new top-level entry | Also add it to `KIT_TOP` in `scripts/seed.mjs` | `check-structure` |
| A release | Move the `[Unreleased]` entries under a version heading in [`CHANGELOG.md`](CHANGELOG.md), then tag ([`CONTRIBUTING.md`](CONTRIBUTING.md) § Releasing) | `check-structure` (CHANGELOG format) |

## 6. Gates

| Script | Proves | Runs in |
|--------|--------|---------|
| [`check-forever-generic.mjs`](scripts/check-forever-generic.mjs) | No mailboxes, secret-shaped tokens, private page URLs or user paths, in any text file of the kit | Kit CI, maintainer sync |
| [`check-originality.mjs`](scripts/check-originality.mjs) | No third-party licence notices or "copied / adapted from" credits; every image, font or binary has provenance; with `--against <folders>`, no sentence copied verbatim from a source being absorbed (SF-62) | Kit CI, npm publish, absorptions |
| [`check-content-integrity.mjs`](scripts/check-content-integrity.mjs) | No tool artifacts written back; tables render on GitHub; links and anchors resolve; a decision log's index is complete; no line break is written twice; a link shows the path it opens | Kit CI, maintainer sync, seeded repos (`--product`) |
| [`check-routing-manifest.mjs`](scripts/check-routing-manifest.mjs) | `routing-manifest.json` matches a fresh build; every indexed path exists (SF-58) | Kit CI |
| [`check-token-budget.mjs`](scripts/check-token-budget.mjs) | Core entry files stay under Load-on-Demand token ceilings (SF-58) | Kit CI |
| [`check-cli.mjs`](scripts/check-cli.mjs) | CLI help/init dry-run/doctor, and unknown options refused before anything is written; the MCP server over spec stdio framing (one JSON message per line), version negotiation, `tools/list`, routing by name and by everyday words, every linked document opens; a rehearsed release and a complete npm tarball (SF-56 / SF-57 / SF-64) | Kit CI |
| [`check-structure.mjs`](scripts/check-structure.mjs) | Packs well-formed; every kit document reachable by links from `AGENTS.md` or `README.md`; router lists every guide; README facts match the tree; cited decisions and decision ranges match the log; every gate is wired into CI and named in each gate list; equal-weight atlas rollups equal the mean of their rows, domain averages match their files and the craft-home overall matches its domains; `package.json` and the newest release share one version; every workflow action is pinned to a commit SHA (container actions to an image digest), one SHA per action across kit and template workflows; template placeholders are `{{UPPER_SNAKE}}`; `KIT_TOP` exact; CHANGELOG release format | Kit CI, seeded repos |
| [`check-requirements-activation.mjs`](scripts/check-requirements-activation.mjs) | The requirements-driven activation path is wired | Kit CI, seeded repos |
| [`check-seed.mjs`](scripts/check-seed.mjs) | A seeded repository passes its own gates — fresh, activated, in place, updated | Kit CI, maintainer sync |
| [`check-lessons.mjs`](scripts/check-lessons.mjs) | Every mistake record has Root cause, Prevention and Automated verification headings (outside code fences; review checks their contents), and its quoted `06-LESSONS.md` title still exists | Kit CI (starter records), seeded repos |

[`verify.mjs`](scripts/verify.mjs) runs them all in one command (`npm test`); npm publishing and releases use the same one.

## 7. Known limits

- **Team shape.** Templates ship frontend and backend seats (`docs/frontend/`, `docs/backend/`, SRS owners FE / BE / Both); a product with one codebase merges them ([`02-DELIVERY.md`](02-DELIVERY.md) § Repositories). Mobile, desktop, data and infrastructure surfaces are thinner — see [`coverage/07-software-surfaces.md`](coverage/07-software-surfaces.md).
- **Self-assessed coverage.** Atlas percentages are judgment; treat them as orientation.
- **Markdown edge cases.** The integrity gate covers the table and link failures seen in practice, not every CommonMark corner.
