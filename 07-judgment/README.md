# 07 — Judgment only (absorb outside methods)

When a useful external method appears (Spec Kit, enterprise design courses, engineering-agent kits, design-skill packs), **do not** install it as a second source of truth inside the planning repository.

## Router — open a guide only when its trigger applies

This table is the only list of judgment guides. Hub documents link the slot, not every guide. **Always on** guides apply to every change; open the others only when their trigger is true.

| Open when … | Guide | Plugs into |
|-------------|-------|------------|
| **Always on** — any change you are about to call done; proving a fix, planting a fault, or chasing a flaky or intermittent failure | [`verification-engineering.md`](verification-engineering.md) | 08 closeout · 04 § Verification |
| **Always on** — long sessions, large outputs, handoffs, a fresh chat | [`context-window.md`](context-window.md) | 08 context hygiene |
| **Always on** — an ask that could lower professionalism, break law or ethics, or add unmanaged High risk | [`compliance-ethics-risk.md`](compliance-ethics-risk.md) | Candor · product COMPLIANCE |
| **Always on** — writing or changing code in any language (clean code, SOLID, separation of concerns, object-oriented design, testability, maintainability, scalability, concurrency, secure coding) | [`code-quality.md`](code-quality.md) → the [`code-quality/`](../code-quality/README.md) packs its rules name | 08 build and review · technologies `quality.md` |
| Building or changing software, before the first line: what binds you and where you are free, and what nobody says but everybody expects | [`build-card.md`](build-card.md) | code-quality · 08 build |
| Making something that people look at (a page, a look, an identity) that must be original and not generic | [`creative-direction.md`](creative-direction.md) | 03 prototype · DESIGN.md · ANTI-SLOP |
| Choosing whether, what or for whom to build, a price or a way; **or** the factory has no guide for the subject (research, competitors, options, recommendation) | [`research-and-decide.md`](research-and-decide.md) | 01-STEPS Phase 0 · DECISIONS |
| The product resembles another one; its name, logo or look; a file, font, picture or package from outside; before every launch | [`ownership.md`](ownership.md) | COMPLIANCE § 7 · competitor-recon · packages |
| Building or changing a feature that comes back in many products (payments, sign-in, roles, chat, uploads, notifications, search, shop, booking, import, dashboard, screens and others): its numbered checklist, before you plan and again before you say done | [`feature-checklists.md`](feature-checklists.md) → one to three lists | build-card § 5 · `docs/TODO.md` |
| Work in the frontend, UI, UX, backend, database, business or product is ready and you are about to hand it over | [`closing-questions.md`](closing-questions.md), only the sections of your areas | build-card § 5 |
| Several patterns exist for one job and it is unclear which to copy; a clean-up, technical-debt or dead-code audit is asked for; an agent repeats a mistake that existing code taught it | [`codebase-health.md`](codebase-health.md) | code-quality · diff-guards · change-sizing |
| Agent just produced code, tests, or docs — second pass before present/commit/merge (AI failure modes, test bloat, docs-as-claims) | [`diff-guards.md`](diff-guards.md) | code-quality · human-code-review · verification-engineering |
| Code was written or changed | [`human-code-review.md`](human-code-review.md) | 08 review |
| Deciding whether a PR may merge, working it through reviewer/bot rounds, or needing a two-model debate before merge (high stakes / contested findings); **or** a plan that is expensive to get wrong has to be attacked before anybody builds it | [`adversarial-pr-review.md`](adversarial-pr-review.md) | 08 closeout · human-code-review · review-failover |
| Automated AI PR review failover is used (CodeRabbit primary → Claude Code fallback) | [`review-failover.md`](review-failover.md) | 09-CI-CD · templates/implementation/ |
| Non-trivial library or framework API on the pinned stack | [`context7-docs.md`](context7-docs.md) | 08 build · technology packs |
| Planning a product from `my-project-requirements.md` (classify its business domains before the SRS), **or** a change touches an invariant of the product's recorded domain (a balance, stock, a health record, a tenant boundary) | [`business-domains.md`](business-domains.md) → at most 1–3 [`business-domains/`](../business-domains/README.md) packs | 00-USAGE step 3 · 01-STEPS step 1 · product DECISIONS |
| The requirements name a launch market, country or audience, a market is added, **or** a change adds data collection, messaging, payments, AI decisions, user content or an age group | [`markets.md`](markets.md) (market-fit, legal and ethics checks; warns when an idea does not fit or is not allowed) → at most 1–3 [`markets/`](../markets/README.md) packs | 00-USAGE step 3 · 01-STEPS steps 1 and 8 · product BRD, COMPLIANCE, DECISIONS |
| Choosing or changing a stack | [`stack-selection.md`](stack-selection.md) | 00-USAGE step 3 · 01-STEPS |
| Studying competitors or claiming parity | [`competitor-recon.md`](competitor-recon.md) | 01-STEPS Phase 0 |
| Writing architecture docs or a lasting decision | [`sad-adr.md`](sad-adr.md) | Product DECISIONS · SRS |
| Planning an AI feature (RAG, agents, evals) | [`ai-system-design.md`](ai-system-design.md) | Product docs/AI.md · SRS |
| Setting up team seats, goals or task checkout; **or** an ask that is a company job (product, analysis, UX/UI, architecture, frontend, backend, DevOps, QA, security, growth, support, finance & legal) | [`studio-company.md`](studio-company.md) → [`company/`](../company/README.md) role playbook | Product STUDIO_ORG · 08 seats · 01 planning |
| Moving work through intake → review → done with several agents | [`software-factory.md`](software-factory.md) | 08 pipeline · STUDIO_ORG |
| Editing `AGENTS.md`, always-on rules, or harvesting project caveats into agent instructions | [`lean-agent-instructions.md`](lean-agent-instructions.md) | templates/AGENTS · context-window |
| Choosing how much planning a change needs (quick build vs capability slice vs full depth), sizing stories, splitting an epic, or brownfield recon before a change | [`change-sizing.md`](change-sizing.md) | 08 proportional · 02-DELIVERY · 04 FEATURE_SDLC |
| Absorbing an outside agent-skills pack or workflow, or writing or reviewing a skill | [`agent-skills.md`](agent-skills.md) | The rule below |
| A freelance listing is handed over (a project on a freelance marketplace), or a client proposal or client delivery is asked for | [`freelance.md`](freelance.md) → the [`freelance/platforms/`](../freelance/platforms/README.md) pack when the work came from a marketplace, and one [`freelance/projects/`](../freelance/projects/README.md) pack | Bid decision · proposal · delivery · harvest into the kit |
| Designing or changing an HTTP API, or tools an AI agent calls (an MCP server) | [`api-design.md`](api-design.md) | API_CONTRACT · 08 API gate |
| An API must work in CI, staging and production, not only locally | [`api-readiness.md`](api-readiness.md) | 08 API gate · 09-CI-CD |
| Humans need Postman / Insomnia / Apidog import packs for the HTTP API | [`api-clients.md`](api-clients.md) | API_CONTRACT · impl `docs/api-clients/` · 08 |
| Frontend ↔ backend ↔ service contracts change (fields, headers, events, auth) | [`cross-surface-compatibility.md`](cross-surface-compatibility.md) | 08 · product SIBLING |
| Connecting any external partner (payments, email, maps, webhooks, Firebase, Firestore, FCM, …) | [`integration-engineering.md`](integration-engineering.md) | 08 integration gate |
| Model, prompt, RAG, agent or eval code paths, or an assistant that remembers between sessions | [`ai-engineering.md`](ai-engineering.md) | 08 AI gate · product docs/AI.md |
| Money moves (checkout, billing, refunds, payment webhooks), **or** a product that already takes money has to be checked | [`payments.md`](payments.md) → plan or audit in [`templates/docs/PAYMENTS.md`](../templates/docs/PAYMENTS.md) | Product SECURITY · 08 |
| Something gets a price: a first list, a plan, a discount, another country, or nobody buys | [`pricing.md`](pricing.md) | requirements · DECISIONS · BRD |
| Choosing a payment gateway, adding a market or currency, or a person asks which gateway fits a country | [`payment-gateways.md`](payment-gateways.md) | Product DECISIONS · SRS §2 · finance & legal |
| Scarce capacity is reserved (bookings, appointments, seats) | [`booking.md`](booking.md) | SRS · 08 |
| Consequential side effects, high-risk boundaries, retries after timeouts | [`enterprise-system-design.md`](enterprise-system-design.md) | 08 high-stakes · 04 risk |
| A new or changed trust boundary (auth, roles, uploads, webhooks, personal data, AI tools) | [`threat-modeling.md`](threat-modeling.md) | 04 Threat modeling module · product SECURITY |
| Adding or editing a CI workflow (`.github/workflows/`, reusable workflows, actions) | [`ci-hardening.md`](ci-hardening.md) | 09-CI-CD principles · structure gate |
| A production incident, near-miss, or the first production environment | [`incident-response.md`](incident-response.md) | Product DEPLOYMENT rollback · 06-LESSONS |
| The product stores, processes or transmits personal, financial, health or confidential data; or a data leak is suspected | [`data-protection.md`](data-protection.md) | Product SECURITY § Data Protection and Breach Response · BRD § Risks |
| Rotating session/auth signing secrets (`APP_KEY`, cookie salts, JWT HMAC, remember-me keys) — schedule, incident, or first env bring-up | [`session-secret-rotation.md`](session-secret-rotation.md) | data-protection · threat-modeling · product SECURITY CR / AU |
| Standing up a test, integration or staging server (especially a free host), or putting an app behind HTTPS on a new machine | [`test-environments.md`](test-environments.md) | 09 Phase B · product DEPLOYMENT · DOCKER |
| Hot paths: loops over growing data, search or ranking, batch jobs | [`dsa-performance.md`](dsa-performance.md) | 04 Performance module · 08 |
| Moving application settings between environments or sites (not schema, not content dumps, not secrets) | [`config-migration.md`](config-migration.md) | database-engineering · test-environments · ecommerce-retail |
| Schema, migration or backfill changes, writes two requests can race on, new queries on growing tables | [`database-engineering.md`](database-engineering.md) | Backend TESTING · 08 |
| Adding an abstraction or a named design pattern | [`design-patterns.md`](design-patterns.md) | 04 design · review |
| Choosing a distributed / cloud architecture pattern | [`architecture-patterns.md`](architecture-patterns.md) | ARCHITECTURE · ADR · day design |
| Sketching large-scale system design (capacity, edge, data), or deciding how much to build now and what to leave for later (growth, load, over- or under-engineering) | [`system-design.md`](system-design.md) | ARCHITECTURE · ADR · day design |
| Shipping or changing a product UI/content language (locale) | [`languages.md`](languages.md) | DESIGN · i18n · day design |
| Building a non-trivial capability that a package might already provide | [`packages.md`](packages.md) | 04 design · product DECISIONS |
| Designing, reviewing or shipping a command-line tool (exit codes, streams, help, secrets, semver), or a CLI / MCP tool whose caller is an AI agent | [`cli-tools.md`](cli-tools.md) | 09-CI-CD · library-publishing · technologies |
| Publishing a library or SDK to a registry (semver, changelog, provenance, tarball hygiene) — not consuming packages | [`library-publishing.md`](library-publishing.md) | packages · 09-CI-CD · ci-hardening |
| Adding or changing WebSockets, SSE or similar live push channels | [`realtime.md`](realtime.md) | api-design · threat-modeling · cross-surface |
| Building or changing ETL / batch pipelines (idempotent jobs, schema contracts, PII, DLQ) | [`data-pipelines.md`](data-pipelines.md) | database-engineering · data-protection · 09-CI-CD |
| Choosing native desktop vs Electron/Tauri (or similar hybrid); signing stays on desktop-release | [`desktop-native.md`](desktop-native.md) | stack-selection · desktop-release · technologies/{electron,tauri}/ |
| Browser end-to-end tests in a frontend repository | [`playwright-e2e.md`](playwright-e2e.md) | Frontend TESTING · 09-CI-CD |
| A screen must get **measurably** better: the owner says it looks wrong and one critique → polish pass did not settle it, a launch screen has a stated quality bar, a redesign must prove it is better, or a design council or hill-climb is asked for | [`design-hill-climb.md`](design-hill-climb.md) | 03 Screen Workflow · ux-ui-designer playbook · verification-engineering |
| A diagram, illustration, SVG, canvas or WebGL visual, or an interactive explainer must show how a system, rule or algorithm works (docs, article, landing page, onboarding, handout) | [`explanatory-figures.md`](explanatory-figures.md) | 03 Landing Page · ux-ui-designer playbook · verification-engineering |
| Pictures that show or sell the product: page hero, share card, app-store screenshots, product photos, AI-made pictures | [`product-images.md`](product-images.md) | creative-direction · ownership · growth-marketer |
| A film for the product: launch, demo, tutorial, store preview, social clip, or an app that renders videos | [`product-video.md`](product-video.md) | `scripts/watch.mjs` · technologies/remotion/ · languages |
| Preparing, signing, automating or troubleshooting a mobile app release (iOS App Store / TestFlight, Google Play, Flutter or React Native / Expo) | [`mobile-release.md`](mobile-release.md) | 09-CI-CD · technologies/{swiftui,android,flutter,react-native}/ |
| Packaging, signing, notarizing or shipping a hybrid desktop app (Electron / Tauri) | [`desktop-release.md`](desktop-release.md) | 09-CI-CD · technologies/{electron,tauri}/ |
| Public marketing or legal pages (search and AI answers) | [`seo-geo.md`](seo-geo.md) | Product SEO docs · 08 SEO gate |
| Handing work to a separate implementer agent | [`delegation.md`](delegation.md) | 08 delegation gate |
| Changing the factory itself (packs, guides, atlas, templates) | [`playbook-freshness.md`](playbook-freshness.md) | CONTRIBUTING · structure gate |

## Rule

1. **Map** the useful ideas onto documents you already keep (`requirements.md`, BRD/PRD/SRS, `docs/API_CONTRACT.md`, ADRs / `DECISIONS.md`, actor UI packs, CI).
2. **Write** a short judgment note (this folder or `docs/JUDGMENT.md` in the product repo) that names what was adopted and what is forbidden.
3. **Converge** at the end of a slice: fix drift in the canonical file; do not add a parallel `specs/` or `constitution.md` tree.
4. Upstream material stays **human reading only** unless the owner explicitly names that tool as the process for a **new implementation** repository.
5. **Leave no source copy behind (SF-49, SF-66).** Look inside first (git status, unpushed commits, files that exist nowhere else). A copy you made, or one that can be fetched again (a clone without local work, an extract whose archive remains), is deleted completely in the same session before Done: after merge/sync/release, or at once when nothing was absorbed. Anything else may be the owner's original: never delete it unasked; name it and ask. Never commit either.
6. **Original words only (SF-62).** Take ideas, never text or code. Before committing, compare the text you wrote with the source and rewrite every verbatim hit: for kit changes run `node scripts/check-originality.mjs --against <source folder>` from the kit; for a product's own documents run `ORIGINALITY_ROOT=<product docs folder> node software-factory-all-in-one/scripts/check-originality.mjs --against <source folder>` from the product root ([`CONTRIBUTING.md`](../CONTRIBUTING.md#absorbing-outside-sources-sf-62)).

## Adopt vs forbid (default)

| Adopt | Forbid |
|-------|--------|
| Explore cheaply before expensive build | Vendoring a full course or agent kit as AGENTS |
| Clarify only load-bearing unknowns in one batch | `specify init` / second constitution in planning |
| Verify before claiming done (observation > hope) | Design-system generators that override `DESIGN.md` |
| Six boundary questions on consequential writes | Microservices / cloud labs that fight the chosen architecture |
| Converge checklist after a docs/UI pass | Installing competing UI “taste” packs as always-on authority |
| AI production patterns (injection architecture, golden-set eval, pin models, RAG triad) | Dumping interview banks / price tables / LangChain trees into the repo |
| SAD/ADR craft (options, consequences, optional impacts, C4 progressive views) | Standalone SAD that duplicates BRD/PRD/SRS; microservices examples forced onto a modular monolith |
| Agent lifecycle skills (assumptions, vertical slices, five-axis review, threat boundaries) | Vendoring a full skills pack as AGENTS / always-on override of product rules |
| Payment-provider agent guidance (hosted checkout, webhook entitlement, sandboxes, modern Intent APIs) | Dumping full Connect/Issuing/Tax catalogs or making agentic commerce required scope |
| Playwright E2E (user-facing locators, web-first asserts, mocked PR CI, axe, traces on retry) | Exhaustive E2E of every screen on every PR; live backend required for CI; trace-on-every-test |
| GoF-style design patterns (problem → naive → blueprint; composition; shared language) | Pattern encyclopedia in-repo; Factory/Observer on three-line fixes; Singleton as default global |
| Community agent collections (workflow hardening, four-question threat model, blameless postmortem, vet-before-install for skills/MCP/hooks) | Bulk-installing hundreds of agents/instructions; vendor-specific (cloud, low-code) packs as default craft; persona "beast modes" as authority |

Product templates: [`templates/docs/JUDGMENT.md`](../templates/docs/JUDGMENT.md).

Prototype craft checklists distilled from external skills (checklist only): `project-ui/PRE-DELIVERY-UX.md`, `project-ui/ANTI-SLOP.md`.
