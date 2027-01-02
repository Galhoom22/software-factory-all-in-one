# Software Factory All-in-One

**Also known as:** `software-factory` · software factory · `software-factory-all-in-one`

**Write your idea in plain words; your AI coding agent turns it into a complete, production-ready plan and builds from it.** Open source · forever generic · MIT

**Direct answer:** [Software Factory All-in-One](https://github.com/Galhoom22/software-factory-all-in-one) is a forever-generic **software factory** (planning kit / playbook) that turns a short requirements file into a complete product plan — docs, prototype rails, agent rules, CI, day loops, and stack judgment — so AI coding agents ship **fast and professional**, not vibes.

<p align="center">
  <a href="https://github.com/Galhoom22/software-factory-all-in-one/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Galhoom22/software-factory-all-in-one?style=flat-square" /></a>
  <a href="https://github.com/Galhoom22/software-factory-all-in-one/actions/workflows/ci.yml"><img alt="Factory CI" src="https://img.shields.io/github/actions/workflow/status/Galhoom22/software-factory-all-in-one/ci.yml?branch=main&style=flat-square&label=CI" /></a>
  <a href="https://www.npmjs.com/package/software-factory-all-in-one"><img alt="npm version" src="https://img.shields.io/npm/v/software-factory-all-in-one?style=flat-square" /></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
  <a href="coverage/README.md"><img alt="Craft coverage" src="https://img.shields.io/badge/craft_coverage-~89%25-38bdf8?style=flat-square" /></a>
  <a href="technologies/README.md"><img alt="Technology packs" src="https://img.shields.io/badge/technology_packs-50-f59e0b?style=flat-square" /></a>
  <a href="agents/README.md"><img alt="Agent harnesses" src="https://img.shields.io/badge/agent_harnesses-13-a78bfa?style=flat-square" /></a>
  <a href="07-judgment/"><img alt="Judgment guides" src="https://img.shields.io/badge/judgment_guides-68-94a3b8?style=flat-square" /></a>
  <a href="https://github.com/Galhoom22/software-factory-all-in-one/generate"><img alt="Use this template" src="https://img.shields.io/badge/GitHub-Template-38bdf8?style=flat-square" /></a>
</p>

---

## Quick start

You need [Node.js](https://nodejs.org/) 20.12 or newer (it brings `npx`), [Git](https://git-scm.com/) and an AI coding agent (Cursor, Codex, Claude Code, Gemini, …). Not sure what you have? Ask your agent to check and install them.

1. **Create your planning folder.** Answer `y` when npm asks whether it may install the package.

   ```bash
   npx software-factory-all-in-one@latest init my-planning
   cd my-planning
   git init -b main
   ```

2. **Write down your idea** in a new file there, `my-project-requirements.md`: your own words, any language, rough is fine ([an example](examples/my-project-requirements.example.md)).
3. **Open the folder in your AI agent and say hello.** That file is the instruction to start planning; you do not have to ask for it. The agent reads the kit, writes the plan and asks you only what changes the result.
4. **Look at the plan and decide.** When the plan for one kind of user is solid, your agent builds the real application in its own repository or folder: one codebase for a simple product, and a separate frontend and backend only when your requirements call for it.

Your idea is in this repository, so keep its online copy private: after the first commit (your agent can make it), `gh repo create my-planning --private --source . --push`.

> **Windows PowerShell says that "running scripts is disabled on this system"?** That is how Windows is set by default ([Microsoft](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies), checked 2026-12-25). Type `npx.cmd` instead of `npx`; no setting has to change.

### Commands

| Command (`npx software-factory-all-in-one@latest …`) | What it does |
|---|---|
| `init ../erp-planning` | Creates the folder of a planning repository (`git init` is yours) |
| `init --in-place` | Turns a fresh clone of the GitHub template into one |
| `update --in-place` | Refreshes the kit in the repository you are in; `update ../erp-planning` does it from outside |
| `doctor` | Says whether the repository is healthy: what is missing, changed, unsafe or still a placeholder, with its place |
| `route "add a login page"` | Names the few documents an agent should open for a task |
| `look index.html phone.png 390 844` | Photographs a page up to 12,000 px tall with the Chrome, Edge, Chromium or Brave you already have, and reports script errors and missing files; `--scale=3 --screen` for the exact pixels of an app store. Needs Node.js 22 or newer |
| `trial http://localhost:3000 --as="Anna=fill('Email','anna@example.com'); press('Sign in')" --forms` | Uses a running web product as a stranger and as each person you name, and says what is wrong: dead links, script errors, whose pages open for whom, broken forms, double entries, a session that outlives signing out. Only on data that may be spoilt. Same browser and Node.js as `look` |
| `watch film.mp4 sheet.png` | Puts 16 frames of a video into one picture and says how loud it is and where it is empty, frozen, silent or flashing. Needs the same browser as `look`, no FFmpeg |
| `checklist payments` | Prints the numbered checklist for a kind of feature: what must hold, the usual mistake, the proof. 18 kinds, among them sign-in, chat, uploads, booking and a shop. `--into=docs/checklists/payments.md` makes it the product's own list, ticked ✅ point by point |
| `finish backend database` | Prints the questions to ask of finished work just before hand-over, for each area you name. The one step that made strong models clearly better in our blind test |
| `mcp` | Starts the kit's MCP server for an agent ([`mcp/README.md`](mcp/README.md)) |

`init` and `update` take `--dry-run`. An option the CLI does not know is refused and changes nothing.

**Other ways to start:** **Use this template** on GitHub (private), clone it and run `npx software-factory-all-in-one@latest init --in-place` inside the clone. Or take a clone of the [latest release](https://github.com/Galhoom22/software-factory-all-in-one/releases/latest) and run `node bin/cli.mjs init ../my-planning` (`node scripts/seed.mjs ../my-planning` works too). Every step in detail: [`00-USAGE.md`](00-USAGE.md).

---

## Why this exists (the value)

AI agents are fast. Without rails, they are also inconsistent: missing screens, weak security, “Done” without evidence, stack drift, and half-finished actors.

This factory gives the agent a **complete operating system for planning and delivery**:

| You get | What it means in practice |
|--------|---------------------------|
| **One activation signal** | Drop `my-project-requirements.md` → the agent runs the factory. No template shopping. |
| **Full planning spine** | Requirements → BRD/PRD/SRS-shaped docs → prototype → FEATURE_SDLC → day pipeline → CI/CD phases |
| **A to-do list that cannot lie** | A numbered list sized to your requirements, written first. Every step names what to read and is ticked ✅ only with a proof. Each feature of a known kind has its own numbered list below it. Ask "are we finished?" at any time ([`EXCELLENCE.md`](EXCELLENCE.md#only-the-list-says-finished)) |
| **Documents kept up to date** | A decision lists every document it changes and every word it retires. CI finds the usual ways in which a document goes stale: it names a file or a command that is gone, or leans on a decision that was replaced. So your agent does not decide on last month's truth ([`check-current.mjs`](templates/scripts/check-current.mjs)) |
| **Freedom with a few red lines** | One page before building, and every rule says what kind it is: a line never to cross, a default to better, or an open field where the idea, the solution and the look belong to the agent ([`build-card.md`](07-judgment/build-card.md)) |
| **Yours, on paper** | A product may do what another one does and copy nothing. Every picture, font and package has its source, licence and proof, and a check before launch keeps it so ([`ownership.md`](07-judgment/ownership.md)) |
| **Measured, not promised** | The same agent and the same request, with and without the factory, judged blind. Also where it does not help ([`coverage/09-measured-effect.md`](coverage/09-measured-effect.md)) |
| **Actor-loop delivery** | Finish one actor to production quality — **no MVP mode** that leaves screens stubbed |
| **An engine, not a library** | Ask for something the factory has no guide for: the agent researches it on official sources, builds it by the same method and gates, and records what it learned |
| **Judgment, not vibes** | 68 guides (code quality, codebase health, business domains, markets and laws by country, freelance client projects, payments, payment gateways by country, booking, mobile release engineering, hybrid desktop release, databases, verification, AI engineering, automated PR review failover, threat modeling, CI hardening, incidents, session-secret rotation, …) |
| **Stack craft on demand** | 50 technology packs (Laravel, Next.js, React, Swift, Android, Flutter, React Native, Electron, WordPress, Shopify themes, …) with use/stop/mistakes |
| **Harness drive-craft** | 13 agent/IDE packs (Cursor, Codex, Claude, Gemini, …) under one `AGENTS.md` rulebook |
| **Honest coverage atlas** | ~**89%** craft-home coverage tracked in [`coverage/`](coverage/README.md) — deepen, don’t duplicate |
| **Outcome metrics over token vanity** | Cycle time, cost/merged PR, MTTR when you measure — not “tokens used” ([`07-judgment/software-factory.md`](07-judgment/software-factory.md)) |
| **Forever generic** | 100% reusable for any product; CI blocks private leakage |

**North star:** maximum agent speed × maximum professionalism. Details: [`EXCELLENCE.md`](EXCELLENCE.md).

## What "software factory" means here

In this repository, a **software factory** is not a CI/CD product brand and not a single IDE plugin. It is a **reusable method + templates**: you seed a private planning repo, write requirements in plain language, and agents follow a fixed spine (`00`–`09`, judgment, technology packs, harness packs) until planning for the current actor is production-quality — then implementation happens outside the planning repo: one codebase, or a separate frontend and backend when a requirement calls for it.

If you searched for **software-factory**, **software factory all in one**, or **software-factory-all-in-one**, this kit is that method published as open source under MIT.

## Who this is for (and not)

| For | Not for |
|-----|---------|
| Anyone, technical or not, building software through an AI coding agent (Cursor, Codex, Claude, Gemini, …) who wants evidence-based Done. **The agent reads the kit; you talk to the agent** ([`EXCELLENCE.md`](EXCELLENCE.md#who-reads-this-factory)) | A manual for people to study, or a hosted SaaS "factory" you log into |
| Building a new product's **planning** repository from scratch | Dropping application code into this public kit |
| Raising professionalism (security, delivery, SEO+GEO on product public pages, patterns, …) | Keyword-stuffed doorway pages or fake authority |

---

## What you get on disk

`init` puts a read-only copy of the kit into `software-factory-all-in-one/` and fills the root of your repository from [`templates/`](templates/): `AGENTS.md`, `docs/`, `.cursor/rules/`, `.codex/`, CI and more. It never overwrites a file, and the CI is green before you write any requirements (proven on every change by `scripts/check-seed.mjs`). `update --in-place` later renews only the copy of the kit; your product files are never touched.

**One principle:** you provide requirements; the agent owns the planning factory. No manual “pick which template.” The ordered steps are in [`01-STEPS.md`](01-STEPS.md); implementation follows [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) and [`09-CI-CD.md`](09-CI-CD.md).

Optional: wire the kit MCP server ([`mcp/README.md`](mcp/README.md)) so the agent calls `factory_route_task` instead of bulk-reading pack folders; without MCP, `route '<task>' --work=… --touches=…` gives the same answer in a shell.

### Placeholders (private product repo only)

Your agent fills these in from your requirements; the table shows what belongs in them.

| Placeholder | Example fill-in |
|-------------|-----------------|
| `{{PRODUCT}}` | Northwind Ops |
| `{{ONE_LINE}}` | A bilingual planning workspace for product teams |
| `{{FRONTEND}}` | Next.js 16 + Tailwind CSS |
| `{{BACKEND}}` | Laravel 13 + PostgreSQL |
| `{{NODE_LTS}}` | 26 (re-verify on nodejs.org) |
| `{{REPLY_LANGUAGE}}` | English |
| `{{DOCS_LANGUAGE}}` | English |
| `{{UI_LANGUAGES}}` | English and Spanish |
| `{{ICON_LIBRARY}}` | Lucide |

Never put real product names, people, or tracker keys **back into this public kit**.

---

## See it in action (End-to-End Showcase)

A fictional multi-tenant B2B sample (**Northwind Desk**) shows the full path: one-page requirements → routed judgment → BRD/architecture/actor-loop → feature SDLC → honest Done evidence — with a **token audit** proving lazy loading.

**Start here:** [`examples/end-to-end-showcase/README.md`](examples/end-to-end-showcase/README.md)

---

## By the numbers

| Metric | Value | Where |
|--------|------:|-------|
| Method docs (delivery order) | **9** (`00`–`09`; `07` is the judgment folder) | repo root |
| Judgment guides | **68** | [`07-judgment/`](07-judgment/) |
| Technology packs | **50** | [`technologies/`](technologies/README.md) |
| AI agent harness packs | **13** | [`agents/`](agents/README.md) |
| Craft-home coverage (domains 01–06) | **~89%** | [`coverage/`](coverage/README.md) |
| Studio-default harness strength | **~92%** | Cursor + Codex + Claude |
| License | **MIT** | [`LICENSE`](LICENSE) |
| Forever-generic gate | **CI enforced** | `scripts/check-forever-generic.mjs` |
| Content-integrity gate | **CI enforced** | `scripts/check-content-integrity.mjs` |
| No repetition, and nothing lost unseen | **CI enforced** | `scripts/check-duplicates.mjs`, `scripts/check-ratchet.mjs` |
| Originality gate (original wording, licences, asset provenance) | **CI enforced** | `scripts/check-originality.mjs` |

Industry-surface breadth (mobile/desktop/games/…) is tracked separately (~51%) — we do not pretend equal depth everywhere. See [`coverage/07-software-surfaces.md`](coverage/07-software-surfaces.md).

---

<p align="center">
  <img src="assets/software-factory-hero.svg" alt="Software Factory All-in-One — forge preview: intake lights the rails, day line stamps Build→Ship, coverage ratchet climbs" width="720" />
</p>

<p align="center"><sub>Method preview · Intake → Day line → Coverage ratchet · forever generic</sub></p>

---

## What’s inside (map)

```text
00-USAGE.md               Start here (requirements-driven)
01-STEPS.md               Idea → complete plan
02-DELIVERY.md            Actor loop (no MVP mode)
03-PROTOTYPE.md           Production-faithful prototype / API explorer
04-FEATURE_SDLC.md        Feature depth for implementation repos
05-PROMPTS.md             Ready agent prompts + audits
06-LESSONS.md             Transferable planning lessons
07-judgment/              68 judgment guides (code quality, codebase health, data protection, business domains, markets, payments, gateways, AI, databases, review, failover, mobile release, security, …)
08-IMPLEMENTATION-DAY.md  Owner↔agent day pipeline + closeout
09-CI-CD.md               CI/CD phases for honest Done
EXCELLENCE.md             North star + upgrade ratchet
ARCHITECTURE.md           Task routes (load only what you need), which instruction wins, owners
DECISIONS.md              Why the kit is shaped this way (SF-01 … SF-86)
CHANGELOG.md              What changed, and how to update a vendored copy
AGENTS.md · CLAUDE.md     Rules for agents working on the kit itself
llms.txt                  Optional map for AI systems that read it (not a Google Search requirement)
coverage/                 Honest ✅/% atlas (craft · surfaces · agents)
agents/                   Per-harness packs
technologies/             Per-stack packs
architecture-patterns/    On-demand cloud/distributed packs (open via 07-judgment/architecture-patterns.md only)
system-design/            On-demand large-scale design packs (open via 07-judgment/system-design.md only)
business-domains/         On-demand industry-vertical packs: fintech, e-commerce, health, logistics, ERP, edtech, telecom/media, property/travel, SaaS (open via 07-judgment/business-domains.md only)
markets/                  On-demand launch-market packs: Egypt, Gulf (GCC), India, United States, Europe — audience, laws, restricted activities, what fails (open via 07-judgment/markets.md only)
languages/               On-demand locale craft packs (open via 07-judgment/languages.md only; English instructions)
design-patterns/          On-demand GoF packs (open via 07-judgment/design-patterns.md only)
code-quality/             On-demand clean-code packs: naming, functions, comments, errors, SOLID, separation of concerns, coupling, state, OOD, tests, refactoring, maintainability, scalability, concurrency, secure coding, logging and configuration (bar: 07-judgment/code-quality.md, always on)
company/                  On-demand role playbooks: PM, analyst, UX/UI, architect, FE, BE, DevOps, QA, security, growth, support, finance & legal
freelance/                On-demand freelance packs: one per marketplace and one per kind of client project (open via 07-judgment/freelance.md only)
templates/                Skeleton of a new planning repository
examples/                 Sample requirements + end-to-end showcase (Northwind Desk)
scripts/                  Self-checks (activation, freshness, forever-generic)
```

| Need | Open |
|------|------|
| Which documents to load for a task | [`ARCHITECTURE.md`](ARCHITECTURE.md) § 1 |
| Why a rule exists | [`DECISIONS.md`](DECISIONS.md) |
| What changed / how to update a vendored copy | [`CHANGELOG.md`](CHANGELOG.md) |
| Day closeout (PR → CI → review → merge → CD) | [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) + [`09-CI-CD.md`](09-CI-CD.md) |
| Stack professionalism | [`technologies/`](technologies/README.md) |
| Agent harness tips | [`agents/`](agents/README.md) |
| “Do we already cover X?” | [`coverage/README.md`](coverage/README.md) |
| Payments / booking / AI paths | [`07-judgment/`](07-judgment/) |

---

## Forever generic (hard rule)

This repository must stay **100% reusable** for any team and any product.

- **Allowed:** practices, patterns, generic examples, stack craft, judgment.
- **Forbidden here:** product names, people, tracker keys, day-page URLs, secrets, real personal data.

**Enforced:** CI runs `node scripts/check-forever-generic.mjs`. Planning sync also refuses private product/person leakage before publish. See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## FAQ (search and AI answers)

### What is Software Factory All-in-One?

An open-source **software factory** planning kit: seed a private repo, write `my-project-requirements.md`, and AI agents run a complete planning method (`00-USAGE` → `09-CI-CD`, judgment, templates) so the product plan is production-ready per actor. Canonical repo: [Galhoom22/software-factory-all-in-one](https://github.com/Galhoom22/software-factory-all-in-one).

### Is this the same as "software-factory"?

Yes — that phrase and **software factory all in one** are common names for this kind of method. This project's official name is **Software Factory All-in-One** (`software-factory-all-in-one`). Prefer the GitHub slug and this README when citing the kit. Kit documentation is **English only** (SF-21).

### Does it replace my frontend or backend app?

No. It produces and maintains the **planning** repository. You implement in the application's own repository (one codebase, or several when the requirements need them) using the day pipeline and FEATURE_SDLC.

### How do I start in under five minutes?

Run `npx software-factory-all-in-one@latest init ../your-planning`, or **Use this template** (private) / clone a [release](https://github.com/Galhoom22/software-factory-all-in-one/releases/latest) and seed, write `my-project-requirements.md`, open your agent. Details: [Quick start](#quick-start) and [`00-USAGE.md`](00-USAGE.md).

### How does this relate to SEO and GEO for *my* product?

The kit's judgment [`07-judgment/seo-geo.md`](07-judgment/seo-geo.md) and SEO templates teach honest technical SEO + people-first GEO craft for **your product's public pages**. This README itself is maintained for discoverability of the kit (clear answers, FAQ, no fake rankings). For Google Search, foundations remain SEO — not vendor-only "GEO hacks" ([Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide); [SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)).

### How does the agent keep code clean?

[`07-judgment/code-quality.md`](07-judgment/code-quality.md) is always on for any code an agent writes: a priority order (correct, secure, readable, simple, changeable, fast enough), sixteen core rules, a before-you-write procedure and a self-review checklist. Each rule links a pack in [`code-quality/`](code-quality/README.md) with best practices, common mistakes, a before/after example and a review checklist; stack syntax stays in `technologies/<slug>/quality.md` (SF-36). Quality is proven by tests, review and CI, never claimed as "bug-free".

### Where do design patterns live?

On-demand under [`design-patterns/`](design-patterns/README.md). Open folders only after [`07-judgment/design-patterns.md`](07-judgment/design-patterns.md) names a candidate (SF-18).

### Languages (locale craft)

On-demand under [`languages/`](languages/README.md). Open folders only after [`07-judgment/languages.md`](07-judgment/languages.md) names a shipped locale (SF-23). Packs are **English instructions** about each human language (SF-21).

### System design (large-scale)

On-demand under [`system-design/`](system-design/README.md). Open folders only after [`07-judgment/system-design.md`](07-judgment/system-design.md) names a candidate (SF-22).

### Business domains (what kind of business is this?)

On-demand under [`business-domains/`](business-domains/README.md). When planning starts, the agent classifies the product's sub-domains as Core, Supporting or Generic and matches its industry verticals through [`07-judgment/business-domains.md`](07-judgment/business-domains.md), then opens only the matching packs: entities, invariants, regulation traps, bottlenecks, best practices, common mistakes and a production readiness checklist for that kind of business (SF-34).

### Markets, audiences and laws by country

On-demand under [`markets/`](markets/README.md). For every launch market the agent runs a market-fit check, a legal check (each capability Allowed, Licensed, Restricted or Prohibited under that country's laws) and an ethics check through [`07-judgment/markets.md`](07-judgment/markets.md), writes the target audience down, and warns plainly and early when an idea will not work or is not allowed there, with what would work instead (SF-35). Facts are dated and verified on official sources; legal output is a draft for a qualified lawyer.

### Company roles (how each job is done well)

On-demand under [`company/`](company/README.md): one folder per company role — product manager, business analyst, UX/UI designer, software architect, frontend, backend, DevOps, QA, security, growth, customer success, finance & legal. When an ask belongs to a role, the agent opens that role's card and playbook through [`07-judgment/studio-company.md`](07-judgment/studio-company.md) § Role playbooks (SF-24) and works as a senior in that job would. Finance & legal output is a draft for professional review, never legal advice.

### Architecture patterns (distributed / cloud)

On-demand under [`architecture-patterns/`](architecture-patterns/README.md). Open folders only after [`07-judgment/architecture-patterns.md`](07-judgment/architecture-patterns.md) names a candidate (SF-20). Catalog inspired by Azure Architecture Center cloud design patterns; prose is original and forever-generic.

### What license?

[MIT](LICENSE). Reuse freely; keep the kit forever-generic if you contribute back.

---

## Community

| File | Purpose |
|------|---------|
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to propose changes · forever-generic rules |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Contributor Covenant 2.1 |
| [`SECURITY.md`](SECURITY.md) | Private vulnerability reporting |
| [Issue forms](.github/ISSUE_TEMPLATE/) | Bug · idea · question |
| [PR template](.github/pull_request_template.md) | Checklist for every pull request |

Open a **bug**, **idea**, or **question** from the Issues tab — blank issues are disabled so reports stay structured. Security reports go through [private advisories](https://github.com/Galhoom22/software-factory-all-in-one/security/advisories/new), not public issues.

## Contributing

Improvements that **raise professionalism** are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) has the procedure (atlas first, the excellence ratchet, the gates CI runs) and how to propose a change from a product repository that vendors the kit.

---

## License

[MIT](LICENSE) · Canonical home: [Galhoom22/software-factory-all-in-one](https://github.com/Galhoom22/software-factory-all-in-one)
