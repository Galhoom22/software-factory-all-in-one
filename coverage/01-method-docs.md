# Coverage — method docs (`00`–`09` + judgment)

Legend: ✅ / ⚠️ / ❌ · % per [`README.md`](README.md) rubric. Paths are under `software-factory-all-in-one/`.

---

## Numbered method files

| ✅ | Capability | Path | % | What “covered” means | Gaps / upgrade notes |
|----|------------|------|---|----------------------|----------------------|
| ✅ | Factory entry + layout | `README.md` | **95** | Numbered layout, when to use, seed steps, placeholders, keeping current | Point newcomers to `coverage/` (done 2026-11-21) |
| ✅ | Requirements-driven usage | `00-USAGE.md` | **95** | Entry file activates planning; 80/20; planning vs impl; CI automation pointers | — |
| ✅ | Ordered planning steps | `01-STEPS.md` | **93** | Phase 0→N with outputs + Done; wires prompts/lessons | Keep steps aligned when templates grow |
| ✅ | Actor-loop delivery (no MVP) | `02-DELIVERY.md` | **98** | Production-complete per actor; wiring so agents cannot forget; one to-do list per product with a proof behind each finished step (SF-78) | — |
| ✅ | Prototype / API explorer | `03-PROTOTYPE.md` | **90** | UI stack fidelity, design skills, states, every interface language and text direction, anti-slop | No full app scaffold inside method (by design) |
| ✅ | Feature-level SDLC | `04-FEATURE_SDLC.md` | **93** | Decomposition, profiles, evidence, gates, Done/Released/Outcome, bug-fix procedure | Feature files live in **impl** repos only |
| ✅ | Ready agent prompts | `05-PROMPTS.md` | **90** | Activation, phases, audits, day/start cues | Coverage-check prompt added 2026-11-21 |
| ✅ | Process lessons | `06-LESSONS.md` | **92** | Scope, payments, docs, tracker, design, BE API, Playwright, agents, Windows | Grows via automatic capture; avoid duplicates |
| ✅ | Judgment pack index | `07-judgment/README.md` | **95** | Absorb outside methods; never second constitution | — |
| ✅ | Implementation day pipeline | `08-IMPLEMENTATION-DAY.md` | **97** | Run-through, closeout, optional AI PR reviewer, **file-anchored Pareto**, handoff, lesson capture, friction of green days | — |
| ✅ | CI/CD progressive phases | `09-CI-CD.md` | **95** | Phase A/B/C, planning + impl CI, CD rules (deploys verified by the serving commit, grouped dependency updates), agent checklist | Host-specific secrets stay in product DEPLOYMENT |

**Domain average (method core): ~93%**

---

## Judgment modules (`07-judgment/`)

| ✅ | Capability | Path | % | Absorbed as | Gaps / upgrade notes |
|----|------------|------|---|-------------|----------------------|
| ✅ | Spec Kit / ESD / ATLAS style | `07-judgment/README.md` | **90** | Map onto existing docs; forbid second SoT | Spec Kit lives in **impl** repos |
| ✅ | DSA / performance on hot paths | `07-judgment/dsa-performance.md` | **90** | `n`, Big-O, structure, edges; TLE mindset | Wire into day Done (already in `08`) |
| ✅ | Cross-surface compatibility | `07-judgment/cross-surface-compatibility.md` | **90** | Read sibling; write owned seat; contract-first; day gate | — |
| ✅ | API design (consumer-first) | `07-judgment/api-design.md` | **90** | Resource naming; method semantics; docs=agreement; no HATEOAS/Digest mandate; wire conventions (Problem Details, keyset lists, `If-Match`, `429`, deprecation headers, writable-field allowlist) | — |
| ✅ | Application configuration migration | `07-judgment/config-migration.md` | **88** | Settings packages between envs/sites; allowlist import; secrets/content out; dirty-target policy for ID graphs | Inspired by migratestore craft; not Woo-specific |
| ✅ | Database engineering | `07-judgment/database-engineering.md` | **88** | Constraints as invariants; expand/contract migrations with lock checks and batched backfills; isolation defaults and lost-update fixes; index and plan evidence; pool arithmetic | Grows with the first production migration lessons |
| ✅ | API readiness across environments | `07-judgment/api-readiness.md` | **88** | Contract + local + CI + staging/prod smoke by phase | Wired into `08`/`09`/BE TESTING |
| ✅ | SEO + GEO (public pages) | `07-judgment/seo-geo.md` + `08` + SEO templates | **88** | Dual tech + citeable craft; day gate when indexable URLs change | — |
| ✅ | Pictures for a product | `07-judgment/product-images.md` | **85** | Job, set, files, alt text, AI pictures; store and share sizes with their pages | Sizes change: read the page on the day |
| ✅ | A video for a product | `07-judgment/product-video.md` + `scripts/watch.mjs` | **85** | Brief, script, tool, frames, sound, places, law; the agent watches the result | The browser must be able to play the file |
| ✅ | The first hundred users | `company/growth-marketer/playbook.md` | **85** | By name, by hand, one place a day; house rules and the law on reviews | — |
| ✅ | Compliance / ethics / risk | `07-judgment/compliance-ethics-risk.md` | **88** | IEEE ethics + risk treat cycle; candor safer scenario | — |
| ✅ | Requirements-driven stack selection | `07-judgment/stack-selection.md` | **90** | Advise from requirements; no universal stack; pin via ADR/SRS | Wired into `00-USAGE` + `technologies/` |
| ✅ | Packages over reinvention | `07-judgment/packages.md` | **90** | Non-trivial → verified package; trivial → house/stdlib | Wired into standing + engineering-standards |
| ✅ | Business domains (strategic classification + industry verticals) | `07-judgment/business-domains.md` + `business-domains/` | **80** | Core / Supporting / Generic sets build-vs-buy and depth; keyword → vertical table; nine single-file packs (entities, invariants, regulation traps, bottlenecks, never/must, best practices, common mistakes, readiness checklist); wired into `00-USAGE`, `01-STEPS` step 1 and the requirements template | Not yet battle-tested on a product; regulation re-verified on each use; verticals outside the nine (insurance, government, games economies, agriculture, energy) still missing |
| ✅ | Markets, audiences and laws by country | `07-judgment/markets.md` + `markets/` | **84** | Market-fit (Go / Adapt / No-go), legal (Allowed / Licensed / Restricted / Prohibited per capability and country) and ethics checks; audience segments; plain warning shape; five dated packs (Egypt, Gulf, United States, Europe, **India**) with laws by area, restricted activities, ideas that fail, best practices, common mistakes and launch checklists; a method for unpacked markets | Legal facts partly unverified where official sites refused automated checks; no packs yet for the Levant, North Africa beyond Egypt, Turkey, East/SE Asia beyond India, Latin America or Sub-Saharan Africa; re-verify on each use |
| ✅ | Code quality (clean code, SOLID, separation of concerns, OOD, testability, maintainability, scalability, concurrency, secure coding) | `07-judgment/code-quality.md` + `code-quality/` | **86** | Always-on stack-neutral bar with priority order and self-review checklist; sixteen topic packs with best practices, common mistakes, before/after examples and review checklists; wired into the day pipeline, human review, technologies and the product clean-code rule | Examples are TypeScript-style only; technology packs' `quality.md` files not yet cross-linked to individual topics |
| ✅ | Design patterns | `07-judgment/design-patterns.md` | **85** | Problem → naive → enhance; composition first | Not a pattern catalog dump |
| ✅ | Adversarial PR review (debate + babysit) | `07-judgment/adversarial-pr-review.md` | **88** | Two-model debate; verify-before-believe; publish-then-reply; sanitize reviewer checkouts | Optional review-skills upstream |
| ✅ | Reactive diff guards (AI output) | `07-judgment/diff-guards.md` | **90** | Second pass before present/commit: AI failure modes, test rules, docs-as-claims; optional platform overlays | Optional guard-skills upstream; WP/Woo not SoT |
| ✅ | Human code review (senior bar) | `07-judgment/human-code-review.md` | **93** | Readability; modern pinned-line syntax; pack best practices; CodeRabbit assists; instructions that keep an AI reviewer to actionable findings | — |
| ⚠️ | Autonomous AI PR review failover | `07-judgment/review-failover.md` | **82** | CodeRabbit primary → official Claude Code plugin (`code-review@claude-plugins-official`) fallback on rate limit/failure/timeout; fail-closed `BLOCKED` gate; SHA binding & OAuth security | Mocked CLI/HTTP suite passes (26/26); live Claude OAuth + PR smoke run pending |
| ✅ | Context7 / current library docs | `07-judgment/context7-docs.md` | **93** | This-session Context7/official for pinned lines; day evidence | — |
| ✅ | Verification engineering | `07-judgment/verification-engineering.md` | **94** | Criteria→evidence; author≠judge; layers; risk-matched | — |
| ✅ | Integration engineering | `07-judgment/integration-engineering.md` | **93** | Any partner: interfaces, contract, adapter, idempotency, fallback | — |
| ✅ | AI engineering | `07-judgment/ai-engineering.md` | **94** | Det/prob seam, admission, golden eval, practice level; dual-mode classical+AI; live/record/replay, injectable clock, locale evals, memory between sessions with five tests | — |
| ✅ | Agent delegation | `07-judgment/delegation.md` | **94** | Orchestrator→implementer: brief shape, gates, implementer sweep, multi-task queues, result checked against the original request, fleet consent; never vendor skill trees | — |
| ✅ | Lean always-on agent instructions | `07-judgment/lean-agent-instructions.md` | **90** | Earn-a-place; no bloated AGENTS maps; trigger pointers | — |
| ✅ | Codebase health (existing code as context, read-only debt audit) | `07-judgment/codebase-health.md` | **85** | Which pattern to follow when several exist; proof before a finding; audit apart from fix; repeated mistake traced to its source | Grows with the first product audit |
| ✅ | Change sizing / delivery routes | `07-judgment/change-sizing.md` | **90** | Smallest safe route; one capability; human marks Done; goal-blind recon | — |
| ✅ | Agent skills operating bar | `07-judgment/agent-skills.md` | **90** | Assumptions, thin slices, five-axis review; vet-before-install table (hidden directives, invisible text, excess agency, unpinned fetches) | Not a vendored skills OS |
| ✅ | Threat modeling | `07-judgment/threat-modeling.md` + FEATURE module + `08` gate 12 | **88** | Four questions; STRIDE per touched boundary; abuse-case tests; depth by risk | — |
| ✅ | CI workflow hardening | `07-judgment/ci-hardening.md` + `09` + structure gate | **90** | Trigger trust, `${{ }}` injection, least privilege, pins/lockfile, OIDC, runners | Gate enforces the mechanical subset on kit + template workflows |
| ✅ | Incident response / postmortems | `07-judgment/incident-response.md` + DEPLOYMENT template link | **85** | Mitigate first; blameless; fishbone → 5 whys; typed actions; skeleton | Grows with the first product incident lessons |
| ✅ | Data protection and breach response | `07-judgment/data-protection.md` + SECURITY template DP-01–DP-09 | **88** | Leak prevention by design; breach playbook with GDPR 72-hour and individual-notice rules (EDPB); breach register; NIST SP 800-61r3 | — |
| ✅ | Session / auth signing-secret rotation | `07-judgment/session-secret-rotation.md` + SECURITY template AU-04 / CR-03 | **88** | Manual + optional schedule; logout blast radius; audit without plaintext; local CSPRNG fallback; non-default config path | Inspired by salt-shaker craft; plugin not vendored |
| ✅ | Risk management (all categories) | `07-judgment/compliance-ethics-risk.md` § The product risk register + BRD § Risks | **85** | CSF 2.0 GOVERN outcomes; appetite, ten categories, one scoring method, owner, proof, review | — |
| ✅ | Test and staging servers | `07-judgment/test-environments.md` + `09` Phase B + DevOps role | **88** | Host choice from stack needs with OCI / Google Cloud / AWS free-offer notes, ARM proof, PSL-aware TLS names, cookie-auth topology, bring-up checklist, cloud account and host operations (root and machine identity, budgets and hard stops, public IPv4 cost, IMDSv2, default networks, SSH via session services, secrets, backups, patching, limits); Laravel Cloud fit in the Laravel pack | Grows with the first staging and production bring-ups |
| ✅ | Payments / providers | `07-judgment/payments.md`, `07-judgment/pricing.md`, `templates/docs/PAYMENTS.md` | **88** | Design by table shape, unclear state, renewals, audit of a running product, price floor | Pair with SECURITY/COMPLIANCE templates |
| ✅ | Payment gateways by market | `07-judgment/payment-gateways.md` | **85** | Seven deciding questions; entity-country-first rules; market map for Egypt, Saudi Arabia, the UAE, the rest of the GCC and Arab world, Europe and the UK, North America, India, Asia, Latin America and Africa; common mistakes; a dated, verify-before-recommending rule | Re-check provider coverage on each use; add markets as products reach them |
| ✅ | Booking / reservations | `07-judgment/booking.md` | **88** | Holds, recheck, idempotency, inventory; pair payments | — |
| ⚠️ | Mobile release engineering (iOS / Android / cross-platform) | `07-judgment/mobile-release.md` | **80** | iOS signing/TestFlight/phased release, Android Play App Signing/AAB/tracks/staged rollouts, Flutter & RN/Expo native boundaries, signing security, 4-class release gates, forward-only failure recovery | Verified on official docs (`2026-12-04`); not yet battle-tested on a live studio store ship |
| ✅ | Hybrid desktop release (Electron / Tauri) | `07-judgment/desktop-release.md` | **78** | Windows Authenticode, macOS Developer ID + notarize/staple, Linux package signing, update signature verify, CI secrets | Verified on official Electron/Tauri/Apple docs (`2026-12-05`); not yet battle-tested on a live studio desktop ship |
| ✅ | Context window hygiene | `07-judgment/context-window.md` | **90** | Pointers; fresh chat; SF-09 | — |
| ✅ | Playwright E2E | `07-judgment/playwright-e2e.md` | **88** | Short critical list, locators, CI traces | FE TESTING template holds product rules |
| ✅ | Explanatory figures | `07-judgment/explanatory-figures.md` | **80** | Cheapest-form ladder; claim, truth and object before drawing; one model behind every number; motion and access rules; frame-stepped transitions | Recipe proven on a test page; no product figure shipped with it yet |
| ✅ | SAD / ADR | `07-judgment/sad-adr.md` | **90** | DECISIONS.md + C4 in ARCHITECTURE; no second SAD | — |
| ✅ | Enterprise system design | `07-judgment/enterprise-system-design.md` | **90** | Six questions; practice levels; verification-dominant; output admission | — |
| ✅ | AI system design | `07-judgment/ai-system-design.md` | **86** | Golden set, untrusted text, model pins | Product `docs/AI.md` holds provider shortlist |

**Domain average (judgment): ~88%**

---

## Supporting folders (method side)

| ✅ | Capability | Path | % | Notes |
|----|------------|------|---|-------|
| ✅ | Entry requirements example | `examples/my-project-requirements.example.md` | **90** | Copyable activation sample |
| ✅ | Factory self-check scripts | `scripts/check-requirements-activation.mjs`, `scripts/check-seed.mjs` (runs the seeded `check-planning-entry.mjs`) | **92** | CI + local |
| ✅ | Seed + smoke test | `scripts/seed.mjs`, `scripts/check-seed.mjs` | **92** | Fresh / activated / in-place / updated products (including hub and requirement owners) plus Scenarios F–H (`prove-test`, `review-failover`, `check-api-clients`); seeded repos pass their own gates on every change |
| ✅ | Factory CI workflow | `.github/workflows/ci.yml` | **90** | Every gate + seed smoke test on each push and pull request |
| ✅ | Content-integrity gate | `scripts/check-content-integrity.mjs` | **90** | Tool-artifact markers, GitHub table shape, links/anchors (also a link in other capitals), decision index; kit + planning CI |
| ✅ | Excellence north star | `EXCELLENCE.md` | **95** | Ratchet + **why** (speed×quality single reference; vibe + professional) |
| ✅ | Studio as a company | `07-judgment/studio-company.md` + `templates/docs/STUDIO_ORG.md` | **90** | Org seats; Paperclip judgment |
| ✅ | Competitor recon / clean-room | `07-judgment/competitor-recon.md` | **88** | Matrix + evidence gaps; no clone OS |
| ✅ | Software Factory + multi-agent | `07-judgment/software-factory.md` | **93** | Stages + independent review + Factory.com absorb (routing, outcomes, control), finding where time and money go; pairs with seats |
| ✅ | Coverage atlas (this folder) | `coverage/` | **100** | Inventory + %; update on every practice change |

---

## Agent decision cheat-sheet

| If owner asks to add… | Check these rows first | Prefer |
|-----------------------|------------------------|--------|
| New “delivery mode” / MVP shortcut | `02-DELIVERY`, `08` | **Refuse** — deepen actor-loop wording instead |
| New day-closeout step | `08`, `09`, `04-workflows` | Extend `08`/`09` once; update coverage % |
| New outside methodology (Spec Kit, ESD…) | `07-judgment/*` | Judgment map only; no second constitution |
| New lesson from a bug | `06-LESSONS` + learning-from-mistakes templates | One bullet + sync if quality bar met |
