# Decisions — Software Factory All-in-One

Why the kit is shaped the way it is. Lightweight ADRs in the same format the kit asks products to use ([`templates/docs/DECISIONS.md`](templates/docs/DECISIONS.md)). Cite them as `SF-NN`; the structure gate fails on any cited ID that is not defined here. Never edit an accepted decision — add a new one that supersedes it. Every decision has its row in the index below; the integrity gate compares both.

Product repositories keep their own log (`docs/DECISIONS.md`, IDs `D-NN`); kit decisions never use that prefix.

## Index

| ID | Decision | Status |
|----|----------|--------|
| SF-01 | Planning lives in its own repository; implementation repositories are separate | Accepted; SF-77 says how many |
| SF-02 | No MVP delivery mode — one actor at a time, to production quality | Accepted |
| SF-03 | One rulebook: `AGENTS.md`; harness files are thin pointers | Accepted |
| SF-04 | Outside methods are absorbed as judgment, never as a second constitution | Accepted |
| SF-05 | Stack follows the product's requirements; technology packs stay current | Accepted |
| SF-06 | Framework-native first; packages only when they earn their cost | Accepted |
| SF-07 | Candor: refuse what lowers professionalism or breaks law, ethics or risk limits | Accepted |
| SF-08 | Proportional rigor: the always-on core stays, depth scales with risk | Accepted |
| SF-09 | Truth lives in files, not chat: context hygiene and file-anchored teaching | Accepted |
| SF-10 | Specialist concerns are judgment gates that plug into the day pipeline | Accepted |
| SF-11 | Excellence ratchet with an honest coverage atlas | Accepted |
| SF-12 | Studio seats and a software-factory line with independent review | Accepted |
| SF-13 | Competitor recon is clean-room | Accepted |
| SF-14 | Forever generic, public, contributions upstream; vendored copies are read-only | Accepted |
| SF-15 | Gates are zero-dependency, check-only and probe-tested | Accepted |
| SF-16 | Releases follow SemVer from a vendored copy's point of view; tags never move | Accepted |
| SF-17 | API client import packs derived from the contract | Accepted |
| SF-18 | On-demand GoF design-pattern library | Accepted |
| SF-19 | Public kit discoverability (SEO + GEO craft on the OSS home) | Accepted |
| SF-20 | On-demand software architecture patterns library | Accepted |
| SF-21 | English-only documentation language (kit) | Accepted |
| SF-22 | On-demand system design library | Accepted |
| SF-23 | On-demand human-language (locale) craft library | Accepted |
| SF-24 | On-demand company role playbooks | Accepted |
| SF-25 | One file per library pack | Accepted |
| SF-26 | Best-home placement and reachability | Accepted |
| SF-27 | The reader is the AI agent | Accepted |
| SF-28 | First-contact tour | Accepted |
| SF-29 | Most important actor first, UI-only prototype in one run, planning kept separate | Accepted |
| SF-30 | Advise, adapt, and run each ask to the end | Accepted |
| SF-31 | Progress the person can feel | Accepted |
| SF-32 | Motivation lives in the conversation; artifacts stay professional | Accepted |
| SF-33 | Payment gateways are chosen by market, from dated, verified facts | Accepted |
| SF-34 | Business domains are classified early and loaded on demand | Accepted |
| SF-35 | Every launch market gets a fit, legal and ethics check with a plain warning | Accepted |
| SF-36 | One always-on, stack-neutral code-quality bar with on-demand topic packs | Accepted |
| SF-37 | Nothing enters the kit without a trusted, relevant and current source | Accepted |
| SF-38 | Data protection by design, a breach playbook and a full risk register | Accepted |
| SF-39 | An actor is one complete scope, never split into phases | Accepted |
| SF-40 | Freelance client projects: one workflow, platform packs and project-kind packs that grow with every listing | Accepted |
| SF-41 | Everything in the kit stays inside the hosting platform's policies | Accepted |
| SF-42 | Professionalism is a one-way ratchet | Accepted |
| SF-43 | Autonomous CodeRabbit-to-Claude review failover fails closed and binds every verdict to head SHA | Accepted |
| SF-44 | Review never stalls: failover keeps quality | Accepted |
| SF-45 | Finished branches are deleted when their purpose is done | Accepted |
| SF-46 | Finished PRs close and the repo stays clean | Accepted |
| SF-47 | Absorb BMAD Method craft as lean instructions + change sizing (judgment only) | Accepted |
| SF-48 | Absorb review-skills debate + babysit craft (judgment only) | Accepted |
| SF-49 | Delete owner-handed absorb source folders before Done | Accepted |
| SF-50 | Deepen agent-delegation judgment from delegate-skills (judgment only) | Accepted |
| SF-51 | Absorb migratestore craft as application configuration migration (judgment only) | Accepted |
| SF-52 | Absorb guard-skills craft as reactive diff guards (judgment only) | Accepted |
| SF-53 | Absorb salt-shaker craft as session-secret rotation (judgment only) | Accepted |
| SF-54 | Deepen Arabic pack with mixed Arabic–Latin bidi display craft | Accepted |
| SF-55 | Deepen AI engineering with live/record/replay and locale-eval craft | Accepted |
| SF-56 | Zero-dependency kit CLI preferred over raw seed invocations | Accepted |
| SF-57 | Local MCP server for on-demand factory routing | Accepted |
| SF-58 | Routing manifest and entry-file token budgets | Accepted |
| SF-59 | Kit npm releases use Trusted Publishing (OIDC) | Accepted |
| SF-60 | Engineering Execution Hub template and durable hub delegation | Accepted |
| SF-61 | The Engineer is a role that can rotate between AI tools | Accepted |
| SF-62 | Ideas come in, expression stays original, and a gate proves it | Accepted |
| SF-63 | Existing code is evidence, not authority, and an audit never fixes | Accepted |
| SF-64 | Routing is measured in the words people use, and a weak match says so | Accepted |
| SF-84 | A finished web product is tried by a command, as every kind of person | Accepted |
| SF-86 | Every kind of feature has a numbered checklist that the agent walks by itself | Accepted |
| SF-85 | The questions that lift a result come last, from a command | Accepted |
| SF-83 | Nothing stands twice, nothing leaves unseen, and two gates hold it | Accepted |
| SF-82 | Money is designed by shape, priced by evidence, and attacked on paper first | Accepted |
| SF-81 | A document changes with what it describes, and a gate proves it | Accepted |
| SF-80 | A product is allowed to resemble another, never to copy it, and a gate keeps the papers | Accepted |
| SF-79 | The factory makes an agent stronger: few pages, red lines, and an open field | Accepted |
| SF-78 | The product has one to-do list, and only it says "finished" | Accepted |
| SF-77 | The application is one codebase until a requirement splits it | Accepted |
| SF-76 | The caller says what a task means; the words only add to it | Accepted |
| SF-75 | Where a value is refused, the gate names the way that works | Accepted |
| SF-74 | A template for a tool is proved on the real tool, beside the stand-ins | Accepted |
| SF-73 | A release is announced once it can be fetched, not once it was accepted | Accepted |
| SF-72 | A pushed tag makes the whole release, and its page comes last | Accepted; SF-73 adds the wait for npm |
| SF-71 | A secret is refused by the place it stands in, where a scanner cannot recognise it | Accepted |
| SF-69 | A template that reads a standard is proved with the standard's own tests | Accepted |
| SF-70 | The router judges each wish alone, and says "no guide needed" only of a shape it can read to the end | Accepted |
| SF-68 | A gate that judges another tool's file accepts a few plain shapes and refuses the rest | Accepted |
| SF-67 | The owner agrees once before an agent posts on the public factory | Accepted |
| SF-66 | A handed-over source folder is deleted only when it is proved to be a copy | Accepted |
| SF-65 | The kit is the engine: where its library ends, the agent researches and the method still drives | Accepted |

## Decisions

### SF-01 Planning lives in its own repository

- **Status:** Accepted
- **Context:** Mixing plans, prototypes and production code in one repository blurs what is decided versus built.
- **Decision:** A product's planning repository holds requirements, specs, contracts, standards and a mock-only prototype; frontend, backend and other implementation code live in their own repositories ([`00-USAGE.md`](00-USAGE.md)).
- **Consequences:** ✅ Clear source of truth for requirements. ❌ Two or more repositories to keep in step (the API contract is the only shared interface).

### SF-02 No MVP delivery mode

- **Status:** Accepted
- **Context:** "MVP first" became a standing excuse to ship stubbed screens and weakened rules.
- **Decision:** Work one actor at a time; design, prototype and implement that actor to production quality, then move to the next. Deferring other actors is sequencing, not permission to half-finish ([`02-DELIVERY.md`](02-DELIVERY.md)). Product CI enforces it with `scripts/check-delivery.mjs`.
- **Consequences:** ✅ Nothing ships half-done. ❌ The first actor takes longer to reach users.

### SF-03 One rulebook

- **Status:** Accepted
- **Context:** Every agent harness wants its own instruction file; parallel rulebooks drift and contradict.
- **Decision:** The product's `AGENTS.md` (with `docs/AGENT_START.md`) is the only full rulebook. `CLAUDE.md`, `GEMINI.md`, Copilot, Windsurf, Cursor and Codex files are thin pointers to it; product CI checks them (`scripts/check-agents.mjs`). Harness packs in [`agents/`](agents/README.md) teach how to drive a harness, never new rules.
- **Consequences:** ✅ One place to change a rule. ❌ Harness-specific tricks must be written as craft, not policy.

### SF-04 Outside methods are absorbed as judgment

- **Status:** Accepted
- **Context:** Courses, agent kits and design-skill packs each arrive with their own "constitution".
- **Decision:** Map useful ideas onto existing documents and record what was adopted and forbidden in a short judgment guide ([`07-judgment/README.md`](07-judgment/README.md)); never install a second source of truth.
- **Consequences:** ✅ The kit stays coherent as it grows. ❌ Absorbing a method takes editorial work.

### SF-05 Stack follows the product; packs stay current

- **Status:** Accepted
- **Context:** Agents default to fashionable stacks and to stale API knowledge from training data.
- **Decision:** There is no universal stack: advise from each product's requirements and pin the choice in its DECISIONS and SRS ([`07-judgment/stack-selection.md`](07-judgment/stack-selection.md)). [`technologies/`](technologies/README.md) packs teach craft after the pin; before non-trivial code agents re-check official docs or Context7 for the pinned line ([`07-judgment/context7-docs.md`](07-judgment/context7-docs.md)), and when the owner names a stack the matching pack is refreshed the same session. A pack never upgrades a product's pin silently.
- **Consequences:** ✅ Modern, verified craft. ❌ Packs need regular re-verification ([`07-judgment/playbook-freshness.md`](07-judgment/playbook-freshness.md)).

### SF-06 Framework-native first; packages when they earn it

- **Status:** Accepted
- **Context:** Reinventing non-trivial capabilities is costly; adding a dependency for a few lines is worse.
- **Decision:** Prefer what the platform or framework already provides, then a verified package for non-trivial work, never a package for a trivial helper ([`07-judgment/packages.md`](07-judgment/packages.md)).
- **Consequences:** ✅ Less custom code, fewer surprises. ❌ Every package choice needs a short verification.

### SF-07 Candor

- **Status:** Accepted
- **Context:** Agents tend to comply with any request, including ones that weaken security, compliance or professionalism.
- **Decision:** When a request would lower professionalism, weaken a working workflow, break law or ethics, or create unmanaged High risk, say no, explain why and offer a safer alternative or a skip ([`07-judgment/compliance-ethics-risk.md`](07-judgment/compliance-ethics-risk.md)).
- **Consequences:** ✅ Rails hold under pressure. ❌ Some requests take an extra round of discussion.

### SF-08 Proportional rigor

- **Status:** Accepted
- **Context:** Full ceremony on a small internal tool wastes time; light process on a payments flow is dangerous.
- **Decision:** The day pipeline keeps an always-on core (scope, evidence, security, closeout) and scales the other gates with product size and risk ([`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) § Proportional day pipeline).
- **Consequences:** ✅ Rigor where it matters. ❌ Agents must state which depth applies and why.

### SF-09 Truth lives in files, not chat

- **Status:** Accepted
- **Context:** Long sessions lose decisions to context limits; chat memory is not evidence.
- **Decision:** Keep decisions, progress and handoffs in repository files with memory pointers; start fresh chats from a written handoff; teach by pointing at paths, structure and connections ([`07-judgment/context-window.md`](07-judgment/context-window.md)).
- **Consequences:** ✅ Work survives context resets. ❌ Writing handoffs takes discipline.

### SF-10 Specialist concerns are judgment gates

- **Status:** Accepted
- **Context:** API readiness, API design, verification, code review, integrations, AI paths, delegation, booking, payments, SEO and cross-surface compatibility each need specialist depth — but only when they apply.
- **Decision:** Each lives in one judgment guide with an explicit trigger and plugs into a named slot of the day pipeline or feature SDLC. Agents open a guide only when its trigger applies ([`07-judgment/README.md`](07-judgment/README.md)). Testing stays risk-matched and split by owner.
- **Consequences:** ✅ Depth on demand without bloating every task. ❌ Triggers must be kept accurate.

### SF-11 Excellence ratchet and honest atlas

- **Status:** Accepted
- **Context:** A growing kit tends towards duplicate homes, vanity numbers and stale claims.
- **Decision:** Every change to the kit must raise at least one excellence dimension without lowering another ([`EXCELLENCE.md`](EXCELLENCE.md)), consult the coverage atlas first, deepen an existing home rather than add a parallel one, and update the atlas in the same change ([`coverage/README.md`](coverage/README.md)). Percentages are self-assessment, owned only by the atlas.
- **Consequences:** ✅ Growth without sprawl. ❌ Every change carries a small bookkeeping cost.

### SF-12 Studio seats and the factory line

- **Status:** Accepted
- **Context:** Several humans and agents working at once need clear ownership and an independent check.
- **Decision:** Model the team as seats with one owner each and atomic checkout; move work through intake → triage → plan → build → independent review → done with evidence; a builder never approves its own work ([`07-judgment/studio-company.md`](07-judgment/studio-company.md), [`07-judgment/software-factory.md`](07-judgment/software-factory.md)).
- **Consequences:** ✅ No silent self-approval. ❌ Small teams must still name a reviewer.

### SF-13 Clean-room competitor recon

- **Status:** Accepted
- **Context:** Matching competitors invites copying their assets, text or reviews.
- **Decision:** Recon produces an evidence-linked screen/flow/feature matrix and must-have parity list; never copy assets, text or reviews ([`07-judgment/competitor-recon.md`](07-judgment/competitor-recon.md)).
- **Consequences:** ✅ Parity without infringement. ❌ Recon takes longer than cloning.

### SF-14 Forever generic, public, contributions upstream

- **Status:** Accepted
- **Context:** The kit is public and reused by any team; product details, people, tracker keys or private URLs would leak, and product-shaped defaults would mislead other teams.
- **Decision:** The kit is generic at three layers: identifiers (CI gate `scripts/check-forever-generic.mjs`), defaults (placeholders such as `{{UI_LANGUAGES}}`, never one product's choices) and history (no private names in commits). A vendored copy inside a product repository is read-only; improvements go upstream as a pull request ([`CONTRIBUTING.md`](CONTRIBUTING.md)).
- **Consequences:** ✅ Safe to use as a public template. ❌ Product-specific lessons need rewriting before they can land here.

### SF-15 Gates are zero-dependency, check-only and probe-tested

- **Status:** Accepted
- **Context:** Tool output written back into files once replaced real content with elision markers; numbers drifted; templates broke only after instantiation.
- **Decision:** Kit gates are plain Node scripts without dependencies that never rewrite files and carry self-tests (probes): content integrity, structure (facts computed from the tree), forever-generic, requirements activation and the seed smoke test ([`ARCHITECTURE.md`](ARCHITECTURE.md) § Gates).
- **Consequences:** ✅ Regressions fail CI before they merge. ❌ New conventions need a matching check.

### SF-16 Releases and immutable tags

- **Status:** Accepted
- **Context:** Products vendor the kit and need a stable version to pin, read and upgrade from; `main` can carry unreleased changes.
- **Decision:** Releases are GitHub releases tagged `vX.Y.Z`, with notes taken from `CHANGELOG.md`. MAJOR when a seeded repository that was green can turn red or a referenced path moves; MINOR for additions that keep seeded repositories green; PATCH for fixes. Tags are never moved or deleted ([`CONTRIBUTING.md`](CONTRIBUTING.md) § Releasing).
- **Consequences:** ✅ Products pin a release and upgrade deliberately with `seed.mjs --update` from a release checkout. ❌ Removing a deprecated path waits for the next MAJOR.

### SF-17 API client import packs derived from the contract

- **Status:** Accepted
- **Context:** Teams need Postman, Insomnia, or Apidog to verify APIs by hand, but three hand-edited collections drift from the contract and can hide secrets.
- **Decision:** Ship `docs/api-clients/` with one inventory → **OpenAPI 3.1 hub** (JSON; a YAML copy is optional) derived from `API_CONTRACT`, then generate Postman v2.1 (which Apidog imports too) and an Insomnia export; the kit ships the generator. Bootstrap on the **first** API Story; regenerate in the **same** change as every route edit; CI drift + route-parity gate so packs stay always-current mid-build (not only at ship). Judgment: [`07-judgment/api-clients.md`](07-judgment/api-clients.md); templates: [`templates/docs/api-clients/`](templates/docs/api-clients/README.md). Collections complement Feature tests; they never replace them or become a second SoT.
- **Consequences:** ✅ One-click human verify. ✅ Same regenerate path for every tool. ❌ Inventory must stay matched to the contract on every API change.

### SF-18 On-demand GoF design-pattern library

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** The judgment guide told agents not to dump a pattern encyclopedia into the repo, which left no shared, forever-generic reference when a consequential abstraction needed a named shape — and made “no pattern” harder to argue with evidence.
- **Decision:** Ship `design-patterns/` as an **on-demand** library (one folder per classic GoF pattern in the 22-pattern catalog). Agents open it **only** through [`07-judgment/design-patterns.md`](07-judgment/design-patterns.md) (selector first, then 1–3 candidate folders). Pattern-for-show stays forbidden; the no-pattern baseline is mandatory in every Pattern Decision Record. The library is never pasted into products.
- **Consequences:** ✅ Shared language and refuse-with-evidence. ❌ Maintain 22 packs + structure gate; risk of agents opening the whole tree if the selector is skipped.
- **Related:** SF-14, SF-15, [`design-patterns/README.md`](design-patterns/README.md), [`07-judgment/design-patterns.md`](07-judgment/design-patterns.md).

### SF-19 Public kit discoverability (SEO + GEO craft on the OSS home)

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** The public GitHub home must be findable for queries like software-factory and software-factory-all-in-one, and citeable by AI answer surfaces — without keyword spam, fake authority, or treating `llms.txt` as a Google Search requirement.
- **Decision:** Maintain the kit README with a direct answer, honest aliases, who-for/not-for, and FAQ; ship optional root [`llms.txt`](llms.txt) for systems that read it; keep GitHub description/topics aligned; follow [`07-judgment/seo-geo.md`](07-judgment/seo-geo.md) and Google Search Central (SEO starter + AI optimization guides). Ranking and citation counts are not Done gates.
- **Consequences:** ✅ Clear identity for search and AI grounding. ❌ Maintain FAQ/aliases when the kit name or spine changes.
- **Related:** SF-10, [`README.md`](README.md), [`llms.txt`](llms.txt), [`07-judgment/seo-geo.md`](07-judgment/seo-geo.md).

### SF-20 On-demand software architecture patterns library

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** GoF `design-patterns/` covers in-process shapes. Distributed/cloud topology still had no forever-generic, selector-gated reference — agents either invented ad-hoc names or cargo-culted vendor samples.
- **Decision:** Ship `architecture-patterns/` as an **on-demand** library (one folder per Azure Architecture Center cloud design pattern in the current catalog). Agents open it **only** through [`07-judgment/architecture-patterns.md`](07-judgment/architecture-patterns.md) (selector first, then 1–3 candidate folders). **Chosen: none (baseline)** remains mandatory. Prose is original and cloud-agnostic; Microsoft Learn is the catalog source of truth for names/slugs, not copy-paste content. The library is never pasted into products.
- **Consequences:** ✅ Shared distributed vocabulary and refuse-with-evidence. ❌ Maintain ~44 packs + structure gate; risk of opening the whole tree if the selector is skipped.
- **Related:** SF-18, SF-15, [`architecture-patterns/README.md`](architecture-patterns/README.md), [`07-judgment/architecture-patterns.md`](07-judgment/architecture-patterns.md).

### SF-21 English-only documentation language (kit)

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** Non-English aliases (including Arabic SEO phrases) and mixed-language instruction text reduce agent reliability. Owners may chat in any language; the kit and repository documentation agents load must stay one language. Future language/i18n craft folders must still instruct in English.
- **Decision:** **English is the permanent documentation and instruction language** of Software Factory All-in-One (README, spine, judgment, templates, agents packs, technology packs, design/architecture pattern packs, coverage, examples). Do **not** add non-English aliases, FAQs, or guidance into the kit. Discoverability aliases are English only (`software-factory`, software factory, `software-factory-all-in-one`). Product repositories may still ship bilingual **product UI** locales; that is product content, not kit instruction language. This supersedes the non-English alias practice described under SF-19.
- **Consequences:** ✅ One language for AI agents and reviewers. ❌ Non-English marketing aliases for the kit are out of scope.
- **Related:** SF-19, [`README.md`](README.md), [`llms.txt`](llms.txt), [`AGENTS.md`](AGENTS.md).

### SF-22 On-demand system design library

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** Architecture-patterns name cloud topologies; GoF covers in-process shapes. Teams still lacked a forever-generic, selector-gated reference for **system design method**, fundamentals (CAP, latency, caching, LB/CDN), and worked exercises — and risked vendoring third-party primer trees into the kit.
- **Decision:** Ship `system-design/` as an **on-demand** library (concept + exercise packs). Agents open it **only** through [`07-judgment/system-design.md`](07-judgment/system-design.md) (selector first, then 1–3 folders). **Chosen: none (baseline)** remains mandatory. Prose is original and English-only (SF-21); [https://github.com/donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) inspired the topic catalog, not copy-paste content. The library is never pasted into products. Upstream primer checkouts used for absorb are deleted after extraction — they are not part of the kit.
- **Consequences:** ✅ Shared design vocabulary and refuse-with-evidence. ❌ Maintain packs + structure gate; risk of interview cargo-cult if the selector is skipped.
- **Related:** SF-18, SF-20, SF-21, [`system-design/README.md`](system-design/README.md), [`07-judgment/system-design.md`](07-judgment/system-design.md).

### SF-23 On-demand human-language (locale) craft library

- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** Products ship multiple human languages (UI/UX, FE, API messages, collation/search). Agents lacked forever-generic, selector-gated locale craft and risked writing non-English instructions into the kit or treating English layout rules as universal.
- **Decision:** Ship `languages/` as an **on-demand** library (one folder per human language / locale family). Starter set: Arabic (`ar`), English (`en`), German (`de`), French (`fr`), Spanish (`es`). Agents open packs **only** through [`07-judgment/languages.md`](07-judgment/languages.md). **All pack prose is English** (SF-21) — guidance *about* the locale, never kit docs *in* that language. Add further locales with `_pack-template/` when a product earns them. Never paste packs into products.
- **Consequences:** ✅ Consistent multilingual craft. ❌ Maintain packs + structure gate (including English-only README check).
- **Related:** SF-21, [`languages/README.md`](languages/README.md), [`07-judgment/languages.md`](07-judgment/languages.md).

### SF-24 On-demand company role playbooks

- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Owners ask agents for work that belongs to a company job (prioritise a backlog, write use cases, design a flow, threat-model a feature, plan a launch, draft a refund policy). Without a role playbook, agents answer as generic coders: they skip the questions a senior in that job asks, cross decision boundaries (marketing waiving security, support promising features) and leave outputs in chat.
- **Decision:** Ship `company/` as an **on-demand** library: one folder per role with a `README.md` card (mission, open-when, decides / proposes / never decides, outputs in product coordinates, hand-offs, kit homes, sources) and a `playbook.md` (method, quality bar, anti-patterns, questions that open the work). Starter set: product manager, business analyst, UX/UI designer, software architect, frontend, backend, DevOps, QA, security, growth, customer success, finance & legal. Agents open roles **only** through [`07-judgment/studio-company.md`](07-judgment/studio-company.md) § Role playbooks, one role (two at most) per ask. Cards **link** existing judgment guides and templates instead of restating them. A role adds rigor, never authority; finance & legal output is a draft for qualified professional review.
- **Consequences:** ✅ Agents act like seniors in each job and hand off with written outputs. ❌ Twelve playbooks to keep current + a structure gate (roles table ↔ folders, required sections, English-only).
- **Related:** SF-12, SF-21, [`company/README.md`](company/README.md), [`07-judgment/studio-company.md`](07-judgment/studio-company.md).

### SF-25 One file per library pack

- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** Library packs (design patterns, architecture patterns, system design, languages) were split into six files each. An agent needed six reads to learn one pattern or locale, and in the architecture and system-design catalogs `implementation.md` and `trade-offs.md` were the same text in every pack with only the name changed (including code sketches that did nothing): about 78 % of their lines repeated across packs, so the reader paid for noise and could mistake it for pattern-specific advice.
- **Decision:** Every pack is **one `README.md`** with fixed sections per library (SF-18, SF-20, SF-22, SF-23 keep their selectors and rules; this changes only the pack shape). Pack-specific content is kept verbatim. Text that was identical across packs moves **once** into the library README (§ Applying a pack). `check-structure` enforces one file per pack, the required sections and Checked dates, with a self-probe; locale script is allowed only inside `code` examples. Technology and harness packs keep their shapes (their files are distinct and referenced by name).
- **Consequences:** ✅ One read per pattern or locale; ~10,000 fewer lines of repeated text; boilerplate can no longer pose as advice. ❌ Breaking for vendored copies that added their own multi-file packs or link to pack sub-files (MAJOR release with migration steps).
- **Related:** SF-15, SF-18, SF-20, SF-22, SF-23.

### SF-26 Best-home placement and reachability

- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** The kit is only as useful as what an agent actually reaches. A weaker model follows links from its entry point and does not search, so knowledge in the wrong place, or in a file no link leads to, is lost to it. A link-graph probe found all twelve company role playbooks unreachable: the cards never linked `playbook.md`, so an agent stopped at the card and missed the method, quality bar and questions.
- **Decision:** Every addition goes to its single best home, chosen with the placement ladder in [`ARCHITECTURE.md`](ARCHITECTURE.md) § 5 (existing owner → lesson with Prevention → method stage → judgment guide with a router trigger → library pack → template), and must pass the weak-agent test (reached from the § 1 route in at most three links, says when to use it, says each thing once). `check-structure` fails any kit document not reachable by links from `AGENTS.md` or `README.md`, with a self-probe; `templates/` (product coordinates, proven by `check-seed`) and the harness-loaded root `CLAUDE.md` are exempt.
- **Consequences:** ✅ Any agent, strong or weak, finds what was added along the route it already takes; orphaned files fail CI instead of rotting. ❌ Every new document needs a link from its owner before it can land.
- **Related:** SF-07, SF-14, SF-15, SF-24, SF-25.

### SF-27 The reader is the AI agent

- **Date:** 2026-11-29
- **Status:** Accepted
- **Context:** People use the factory through their AI agent; they do not read it. Nothing said so, and parts of the kit addressed "teams" or a human reader, so authors wrote persuasion for people and agents could hand a person a kit path instead of doing the work. A non-technical owner then gets jargon or homework instead of results.
- **Decision:** [`EXCELLENCE.md`](EXCELLENCE.md) § Who reads this factory is the single home of the rule: the kit is written for AI agents; the agent reads it, acts, and explains in the person's words, technical or not, asking only questions that change the work, each with a recommended default. Only the `README.md` landing and `00-USAGE.md` address a person, and only to hand the kit to an agent. `ARCHITECTURE.md` § 4 rule 10 and the § 5 weak-agent test hold authors to it; the kit `AGENTS.md`, `ARCHITECTURE.md`, `README.md`, `00-USAGE.md` and `templates/AGENTS.template.md` link it, enforced by `check-structure` with a self-probe.
- **Consequences:** ✅ Any agent, even a weak one, knows it is the reader and owes the person decisions and plain explanations, not file paths. ❌ Human-oriented prose outside the two entry pages is a defect to rewrite as agent instructions.
- **Related:** SF-07, SF-24, SF-26.

### SF-28 First-contact tour

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** SF-27 makes the agent the kit's reader, but a person meeting the factory for the first time still had no picture of what it is, what it does for them or what to do first. A technical user guesses; a non-technical user is lost before the first question.
- **Decision:** [`EXCELLENCE.md`](EXCELLENCE.md) § First contact: the tour is the single home of a five-step, roughly one-minute tour, in English by default, that the agent shows before anything else in its first reply to a person new to the factory, and again on request. It covers only what changes how the person works with the agent and never names its selection method. Seeded products record it in `docs/OWNER_STANDING.md` § Factory tour so it is shown once per person, not every session. The kit `AGENTS.md`, `00-USAGE.md` and `templates/AGENTS.template.md` link it, enforced by `check-structure`.
- **Consequences:** ✅ Every person, technical or not, starts knowing what the factory is, why to trust it and their first move. ❌ The tour must stay short: growing it past five steps or about 200 words is a defect.
- **Related:** SF-07, SF-27.

### SF-29 Most important actor first, UI-only prototype in one run, planning kept separate

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** The actor loop (SF-02) said "pick one actor" but not which one, so an agent could start with a minor actor whose screens depend on another actor's data. Agents also stopped after every screen to ask for approval, which fragments the owner's review, and prototypes drifted toward real logic that belongs in implementation. How many repositories implementation needs was implicit.
- **Decision:** [`02-DELIVERY.md`](02-DELIVERY.md) owns five rules. First, start with the most important actor, the one the system cannot work without, and name it with its reason. Second, ask every blocking question before the design run, then build that actor's whole UI in one run without partial approvals and hand it over once. Third, `project-ui/` is UI and UX only: production look, copy and full navigation (every button goes where the product will), no business logic, and never treated as the real project; the agent keeps working until it matches production ([`03-PROTOTYPE.md`](03-PROTOTYPE.md)). Fourth, planning always stays separate from implementation: 2 repositories for one application, 3 for a separate frontend and backend. Fifth, each actor is integration-tested on a test server before the next starts; production follows only when every actor has passed, on a host chosen for production; after production the system is verified, operated and measured, and every change re-enters the same loop. The product `docs/DELIVERY.md`, `project-ui/README.md` and `AGENTS.md` templates carry the rules, and the template `check-delivery.mjs` fails when they are removed.
- **Consequences:** ✅ Every product starts where the system starts, the owner reviews a whole actor at once, and the prototype stays a picture to plan from. ❌ A design run can be long. Progress notes are allowed, but stopping early is only for a red line or a question that truly could not have been asked before the run.
- **Related:** SF-02, SF-07, SF-28.

### SF-30 Advise, adapt, and run each ask to the end

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** SF-27 made the agent the kit's reader, but did not say how it should advise. Agents either imposed the factory's choice as the only right one, or kept returning to the person for small approvals, and spoke the same way to a beginner and to an engineer. The owner wants the factory to behave like an operating system: say what you want, and it gets done.
- **Decision:** [`EXCELLENCE.md`](EXCELLENCE.md) § Advise, adapt, and run each ask to the end is the single home. The agent advises at every step with a recommendation, its reason and one alternative, then follows the person's choice, refusing only what Candor refuses (SF-07): a red line, a weakened working workflow, or lower professionalism. It adapts its depth: a clear recommendation for a newcomer, a discussion of trade-offs with a technical person, recorded in the product's decision log. It asks the questions that change the work before starting, carries the ask out completely without partial approvals, and reports once. The kit `AGENTS.md` and `templates/AGENTS.template.md` link it, enforced by `check-structure`.
- **Consequences:** ✅ Any person, technical or not, gets guidance at their level and finished work, not a stream of check-ins. ❌ Questions must be asked up front, so the agent has to think through a whole run before starting it.
- **Related:** SF-07, SF-27, SF-28, SF-29.

### SF-31 Progress the person can feel

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** Building a product through the actor loop takes weeks, and people, technical or not, lose momentum when they cannot see how far they have come. Full gamification (points, XP, badges, streaks) would make a professional tool feel like a toy and reward activity instead of results.
- **Decision:** [`EXCELLENCE.md`](EXCELLENCE.md) § Progress the person can feel is the single home. The product's `docs/DELIVERY.md` § Progress table holds the milestones: requirements agreed, three per actor (UI approved, implemented, integration-tested), and production live. A milestone counts only with evidence. Every report carries one progress line with the share of milestones reached and the next step. Reaching a milestone gets one short level-up line. At most one emoji per message, none in code or commits, and in documents only where their own style rule calls for them. Points, XP, badges, streaks, leaderboards, exaggerated praise and guilt are forbidden. `check-structure` keeps the section and the template table.
- **Consequences:** ✅ The person sees real, honest progress and a reason to continue, in a tone that stays professional. ❌ The table must be kept current, and a milestone without evidence does not count, however close it is.
- **Related:** SF-27, SF-29, SF-30.

### SF-32 Motivation lives in the conversation; artifacts stay professional

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** SF-31 added progress lines, level-up lines and sparing emoji. It did not say clearly where they may appear, so an agent could carry the same tone into planning documents, code, commits or tracker items. That would make a production repository read like a game.
- **Decision:** Supersedes SF-31's emoji clause. Motivation (progress lines, level-up lines, emoji, encouragement) appears only in the agent's replies to the person. Every artifact is written in plain, serious production language: planning documents, the prototype's screens and copy, code, comments, tests, commits, pull requests, release notes, tracker items and day pages. The product `docs/DELIVERY.md` § Progress table stays a neutral status record. The only emoji in documents are markers that a document's own format defines, such as the product README's heading wayfinding or this log's consequence markers. Game-like features that a product's own requirements call for are product content, not project-status motivation. The home is [`EXCELLENCE.md`](EXCELLENCE.md) § Progress the person can feel. `check-structure` fails when level-up output (`Level up:`) appears in any text file under `templates/`.
- **Consequences:** ✅ The person gets the motivation in conversation, and every repository stays production-grade. ❌ Agents must switch register between the chat and what they write, and the gate catches only the obvious slips.
- **Related:** SF-27, SF-31.

### SF-33 Payment gateways are chosen by market, from dated, verified facts

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** [`07-judgment/payments.md`](07-judgment/payments.md) covered how money code behaves, but not which gateway to choose. The first question people ask is "which gateway works in my country?", and the most expensive mistake is building against a gateway that does not onboard the merchant's country, or launching without the payment method a market expects (a national debit scheme, a wallet, an instant-payment rail, cash codes). Answering needs provider names, which change every year.
- **Decision:** [`07-judgment/payment-gateways.md`](07-judgment/payment-gateways.md) is the single home for gateway choice. It holds the questions that decide the gateway, entity-country-first decision rules (including when to use a merchant of record), a market map from Egypt and the Gulf to Europe, the Americas, Asia and Africa, common mistakes, best practices and a checklist. Provider names are allowed there as dated market facts: the guide carries a **Last checked** date, the agent verifies a provider on its official coverage page and the regulator's licensed list before recommending it, and fees are never quoted from the guide. `check-structure` keeps the date line, the deciding sections, the verify rule and the link from `payments.md`.
- **Consequences:** ✅ Any person gets a concrete recommendation for their market, with the reason and an alternative, and avoids the onboarding and local-method traps. ❌ The market map goes stale unless agents refresh it when they find a changed fact, and the gate cannot check the facts themselves.
- **Related:** SF-05, SF-07, SF-30.

### SF-34 Business domains are classified early and loaded on demand

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** The kit taught how to build software well but not what each kind of business demands. An agent planning a wallet, a clinic app or a warehouse tool fell back on generic web craft and missed the domain's own rules: a ledger that must balance, health data that must stay isolated, stock two buyers grab at once, a tenant boundary that must never leak. It also spent the same engineering depth everywhere, building commodity pieces by hand while under-engineering the part the product competes on.
- **Decision:** [`07-judgment/business-domains.md`](07-judgment/business-domains.md) is the selector and the single home of the method. In planning, before the SRS, the agent classifies the product on two axes: each sub-domain as Core, Supporting or Generic (Domain-Driven Design strategic classification, which sets build-vs-buy and engineering depth), and the industry verticals it belongs to, matched from the requirements' keywords. It then opens at most 1–3 packs from the on-demand `business-domains/` library and distils them into the product's own documents with the product's own IDs; packs are never pasted or linked as requirements. Each pack is one file with fixed sections: typical classification, core entities, critical workflows and invariants, compliance and security traps, scaling and concurrency bottlenecks, never do / must do, best practices, common mistakes with their cost and prevention, a production readiness checklist, architecture defaults, kit homes and dated sources. Packs name regulatory regimes; the agent verifies current text on official pages, and legal output stays a draft for a qualified professional. Starter set: fintech and banking, e-commerce and retail, health and medical, logistics and supply chain, ERP and enterprise, education technology, telecom and media, property and travel, business SaaS. The product records the result as the Domain line in `requirements.md` § 1. `00-USAGE.md`, `01-STEPS.md` step 1, `ARCHITECTURE.md` § 1 and the router link it; `check-structure` enforces the pack shape and that wiring.
- **Consequences:** ✅ Every product starts from its business's real rules and spends depth where it competes, and the readiness checklist gives each actor's integration test domain-specific evidence. ❌ Nine packs to keep current, regulation in them goes stale unless agents re-verify on each use, and verticals outside the starter set still need a new pack.
- **Related:** SF-04, SF-06, SF-18, SF-20, SF-21, SF-22, SF-25, SF-26.

### SF-35 Every launch market gets a fit, legal and ethics check with a plain warning

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** The kit knew how to build software and which payment gateway fits a country, but not whether an idea suits the people of a market or is allowed under its laws. Agents assumed one country's habits (cards, monthly subscriptions, English) everywhere, treated a region such as the Gulf or Europe as one legal system, and could plan a feature that is a licensed business in one country and a crime in the next, without warning the person until late or at all.
- **Decision:** [`07-judgment/markets.md`](07-judgment/markets.md) is the single home of the method. For every launch market the agent runs three mandatory checks: **market fit** (demand, ability to pay, payment rails, trust, language and culture, devices, channels, operations, competition) with a Go, Adapt or No-go verdict; **legal**, classifying every capability Allowed, Licensed, Restricted or Prohibited under that country's laws, where Prohibited is a No-go the agent never designs around and Licensed is a blocking question; and **ethics**, which applies even where the law allows the idea. It writes 1–3 target-audience segments per market, warns the person early in a fixed plain shape that names the law or factor and what would work instead, and records the result as the Market line in `requirements.md` § 1 and in BRD, COMPLIANCE and DECISIONS. The on-demand `markets/` library holds one file per market (starter set: Egypt, the Gulf countries, the United States, Europe) with fixed sections: a dated snapshot, target audience, language and culture, payments and pricing, laws by area, restricted and licensed activities, infrastructure, ideas that fail there, best practices, common mistakes, a launch checklist, kit homes and sources; a method covers markets without a pack. Facts carry a Last checked date, are verified on official sources before entering a product, and legal output stays a draft for a qualified lawyer. Providers stay in [`payment-gateways.md`](07-judgment/payment-gateways.md) (SF-33). `00-USAGE.md`, `01-STEPS.md` steps 1 and 8, `ARCHITECTURE.md`, the router and [`compliance-ethics-risk.md`](07-judgment/compliance-ethics-risk.md) link it; `check-structure` enforces the date line, the three checks, the warning shape, the no-workaround rule, the pack shape and the wiring.
- **Consequences:** ✅ The person learns early, in plain words, when an idea will fail or break the law in a market, with a safer path, and every product starts from its audience's real habits. ❌ Laws and market facts go stale fast and must be re-verified on each use; the gate checks structure, not legal accuracy; markets outside the starter set still need a pack or the generic method.
- **Related:** SF-07, SF-21, SF-27, SF-30, SF-33, SF-34.

### SF-36 One always-on, stack-neutral code-quality bar with on-demand topic packs

- **Date:** 2026-11-30
- **Status:** Accepted
- **Context:** The kit held clean-code rules only in each technology pack's `quality.md` and pointed to "always-on clean-code rules" that lived outside the kit, on one owner's machine. A product seeded from the public kit, or a stack without a pack, therefore had no shared definition of quality: no priority order, no checklist before calling code done, and no reference for SOLID, separation of concerns, object-oriented design, testability, concurrency or secure coding. Reviews argued from taste instead of citing a rule.
- **Decision:** [`07-judgment/code-quality.md`](07-judgment/code-quality.md) is the single, always-on home of the stack-neutral bar: a priority order (correct, secure, readable, simple, changeable, fast enough) mapped to ISO/IEC 25010, sixteen core rules, a before-you-write procedure, a self-review checklist, a forbid table and an honest limit (no reference makes code defect-free; tests, review and CI prove it). Each core rule links one pack in the on-demand `code-quality/` library (naming, functions, comments and documentation, error handling, SOLID, separation of concerns, cohesion and coupling, object-oriented design, immutability and state, testability and tests, code smells and refactoring, maintainability, scalability and performance, concurrency, secure coding, logging and configuration), each one file with principle, why it matters, best practices, common mistakes with fixes, a before/after example, a review checklist, relations and dated sources. Technology packs keep the stack form and win on syntax; this guide wins on principle. The router lists it as Always on; `08-IMPLEMENTATION-DAY.md`, `human-code-review.md`, `technologies/README.md`, `ARCHITECTURE.md` and the product's `clean-code.mdc` template link it; `check-structure` enforces the pack shape, the sections and the wiring.
- **Consequences:** ✅ Every agent, on any stack, writes and reviews code against the same explicit bar and cites a named rule. ❌ Sixteen packs to keep current; the bar raises the floor but cannot replace tests and independent review.
- **Related:** SF-05, SF-06, SF-08, SF-12, SF-21, SF-25, SF-26.

### SF-37 Nothing enters the kit without a trusted, relevant and current source

- **Date:** 2026-12-01
- **Status:** Accepted
- **Context:** Agents write the kit, and agents recall versions, APIs, laws and figures from memory, from a search engine's summary or from the first blog that answers. A wrong fact in the kit is then repeated by every agent in every product that vendors it. Review of the business-domain, market and code-quality libraries found exactly that: a figure that did not match its source, licensed routes filed as prohibited, and a citation to a third-party blog platform. Per-library gates already required dated sources, but nothing said which sources count.
- **Decision:** [`CONTRIBUTING.md`](CONTRIBUTING.md) § Sources and evidence is the single home of the rule. Every fact added to the kit must be correct and proved by a source that is **trusted** (tier 1: official documentation, specifications, release notes, source repositories, standards bodies, the law's official text or its regulator; tier 2: an established statistics or research publisher or a peer-reviewed paper, only where tier 1 is silent; blogs on third-party platforms, forums, Q&A sites, social media, video, tutorials, content farms, AI answers and search summaries are never evidence), **relevant** (it states the exact claim for the version, platform or country in question) and **current** (the latest edition, not deprecated, archived, legacy, superseded or an older version line; an outdated trusted source is replaced by its current one, and a fact no current trusted source confirms is left out). The agent reads the source in the same session and cites it next to the claim or in the file's sources with a check date. `check-structure` fails any kit Markdown link to a host in [`scripts/untrusted-source-hosts.json`](scripts/untrusted-source-hosts.json); the kit's `AGENTS.md` lists the rule among its hard rules and `EXCELLENCE.md` among the dimensions of best.
- **Consequences:** ✅ What an agent reads in the kit can be traced to a current primary source, and weak sources cannot slip in by link. ❌ Slower additions; the gate catches known weak hosts only, so relevance and currency still rest on the author and on review.
- **Related:** SF-05, SF-07, SF-14, SF-21, SF-27.

### SF-38 Data protection by design, a breach playbook and a full risk register

- **Date:** 2026-12-01
- **Status:** Accepted
- **Context:** Security in the kit was strong on red lines and threat modeling, and incident response was strong on outages, but a data breach got one line, and risk management was a four-step loop with no register. Products could launch with no data inventory, no decided breach roles, no known notification deadline and no way to prove that risks outside security (vendors, money, AI, delivery) were owned. A breach is measured in hours: the GDPR gives 72 hours from awareness to notify the authority.
- **Decision:** [`07-judgment/data-protection.md`](07-judgment/data-protection.md) is the single home for preventing leaks by design (data inventory and minimisation, encryption in transit and at rest with separate keys, secrets management, object-level and tenant authorisation, configuration, supply chain, log hygiene, detection, tested offline or immutable backups) and for responding to a breach (confirm and start the clock, contain, preserve evidence, assess the risk to people, notify the authority and the people affected by the market's rules, recover, learn) and documenting every breach, sourced from NIST SP 800-61 Rev. 3, NIST CSF 2.0, the EDPB breach-notification guidelines, the OWASP Top 10:2025 and cheat sheets, and CISA. [`compliance-ethics-risk.md`](07-judgment/compliance-ethics-risk.md) gains § The product risk register: risk appetite, ten categories including positive risk, cause → event → consequence wording, one likelihood × impact scale, treatment with owner-only acceptance of High risk, an owner, a proof and a review date per risk, aligned with CSF 2.0 GOVERN. The product templates carry them: SECURITY § 15 (DP-01 to DP-09) and BRD § 11 Risks as a register. The router, `incident-response.md` and `threat-modeling.md` link the new home.
- **Consequences:** ✅ Every product decides breach roles, deadlines and processor duties before launch, keeps leak paths closed by default, and owns every category of risk with evidence. ❌ More pre-launch work; notification law differs by market and must still be checked on the official text and by a qualified lawyer.
- **Related:** SF-07, SF-08, SF-35, SF-37.

### SF-39 An actor is one complete scope, never split into phases

- **Date:** 2026-12-01
- **Status:** Accepted
- **Context:** A product built its most important actor through the actor loop, but its requirements kept a roadmap of "Phase 2", "Phase 3" and "Phase 4" items, most of which belonged to that same actor. The owner believed the actor was finished and moved on, then found three phases of it still unplanned. The kit's own requirements template invited this, with a "Deferred Scope (Later Actors and Phases)" section and a "Future Roadmap — Phase 2" heading.
- **Decision:** An actor's scope is everything it will ever do in the product, gathered from every part of the requirements before its design run, presented to the person as one complete task list with a count, confirmed, and tracked up front as one scope with no phase epics, releases or labels. The next actor starts only when every task on that list is designed, implemented, integration-tested and verified. Later needs join the same actor's list. Home: [`02-DELIVERY.md`](02-DELIVERY.md) § An actor is one complete scope, never phases. The requirements template now lists later **actors**, not phases, and parks unassigned ideas until each is given to an actor or rejected; the template `check-delivery` fails a requirements file that splits work into phases.
- **Consequences:** ✅ "This actor is done" means done from start to end, and a time plan for an actor is a plan for all of it. ❌ An actor's first design run is larger, and every roadmap idea needs an owner decision about which actor it belongs to.
- **Related:** SF-02, SF-07, SF-29.

### SF-40 Freelance client projects: one workflow, platform packs and project-kind packs that grow with every listing

- **Date:** 2026-12-02
- **Status:** Accepted
- **Context:** The kit knew how to plan and build a product, but not how to win and deliver a client project from a freelance marketplace, where the client posts the brief with a budget and a duration and many freelancers bid on it. Each new listing started from zero: the agent re-learned the platform's rules, missed the real risk behind the listing's wording, quoted without the third party's official documentation, and nothing learnt carried over to the next similar project.
- **Decision:** [`07-judgment/freelance.md`](07-judgment/freelance.md) owns the workflow: intake (an anonymised Listings seen row and the brief's gaps), classify and check the kit (every part of the work has a kit home; gaps are filled in their best home by ARCHITECTURE § 5), bid or not, the proposal, delivery faster than asked at the kit's full engineering bar, and harvest (every listing updates the packs, then the kit is released). The on-demand [`freelance/`](freelance/README.md) library holds two indexes: `platforms/` (one pack per marketplace, starting with an Arabic-language one) and `projects/` (one pack per kind of client project, starting with a national health-insurance exchange integration), each with fixed sections checked by `check-structure`. Platforms, standards and national systems are named, as technology packs name their stack; clients, freelancers, listing links and verbatim proposals never enter the kit. Platform facts come from the platform's official pages, and a fact those pages do not state is written as not verified.
- **Consequences:** ✅ The second listing of a kind starts from a ready plan, estimate, question list, building blocks and acceptance checklist, and the proposal names the risk competitors miss. ❌ Platform fees and rules change and some platforms refuse automated reading, so packs must be re-checked by hand before quoting; estimates are judgment until projects calibrate them.
- **Related:** SF-14, SF-21, SF-26, SF-27, SF-37, SF-41.

### SF-41 Everything in the kit stays inside the hosting platform's policies

- **Date:** 2026-12-02
- **Status:** Accepted
- **Context:** The kit is public on GitHub and products vendor it. A single violation of GitHub's policies (copied copyrighted material, a person's private data, a leaked secret, misleading use of a brand, attack tooling, or abusive automation) can get content taken down, the repository disabled or the account suspended, which would stop the kit for everyone. The forever-generic gate covered secrets and private identifiers, but nothing stated the platform's wider rules.
- **Decision:** [`CONTRIBUTING.md`](CONTRIBUTING.md) § Hosting-platform policies is the single home: seven things the kit never contains (content without the right to publish it, personal data, secrets, misleading name or logo use, harmful tooling or scraping against a service's terms, platform abuse such as spam, fake engagement or non-project Actions work, and unlawful, deceptive or abusive content), each tied to the current GitHub policy page with a check date. The kit's `AGENTS.md` lists it as hard rule 8, the pull request template carries it as a checklist item, and near-the-line content is left out with a reason.
- **Consequences:** ✅ The kit's home stays safe, and every contribution is checked against the platform's rules by both author and reviewer. ❌ Most items need judgment rather than a gate; policies change and must be re-read when the rule is applied.
- **Related:** SF-14, SF-37.

### SF-42 Professionalism is a one-way ratchet

- **Date:** 2026-12-02
- **Status:** Accepted
- **Context:** SF-11 already required every change to raise one excellence dimension without lowering another, but the rule lived only in `EXCELLENCE.md` and the decision log. Agents trimming text, merging documents, answering review findings or absorbing material a person handed over could still drop a check, a probe or a sourced fact as a side effect, and the loss would surface only when a later product repeated the mistake. The owner set the rule plainly: the kit's professionalism, efficiency and strength either rise or stay the same; they never fall.
- **Decision:** Every change has two acceptable outcomes: the kit becomes stronger, or the change is not made. Nothing is removed or loosened (a gate, probe, rule, checklist item, section, source or fact) unless the same change puts in place something at least as strong and the pull request names both; corrections of wrong or overstated content count as gains; a regression found after release is restored before any new addition. Home: [`EXCELLENCE.md`](EXCELLENCE.md) § Ratchet protocol. The kit's `AGENTS.md` lists it as hard rule 9, and the pull request template carries it as a checklist item. Refines SF-11.
- **Consequences:** ✅ The kit can only grow stronger, and every deletion is justified in review. ❌ Judgment, not a gate, decides what "at least as strong" means; reviewers must read deletions, not only additions.
- **Related:** SF-07, SF-11.

### SF-43 Autonomous CodeRabbit-to-Claude review failover fails closed and binds every verdict to head SHA

- **Date:** 2026-12-04
- **Status:** Accepted
- **Context:** When CodeRabbit hits an hourly rate limit or fails on a pull request, it frequently completes its GitHub check run as `neutral` (or commit status `success` with `Review rate limited`), leaving the code unreviewed unless someone runs a manual slash command. Naive retries hammer exhausted quotas, unguarded plugin invocations can skip new commits if Claude already commented on an earlier SHA, and running Claude with default `agent` permissions or `--bare` either opens source-edit capability or breaks `CLAUDE_CODE_OAUTH_TOKEN` subscription auth.
- **Decision:** [`07-judgment/review-failover.md`](07-judgment/review-failover.md), [`templates/implementation/scripts/review-failover.mjs`](templates/implementation/scripts/review-failover.mjs) (plus its deterministic test suite wired into `scripts/check-seed.mjs`), and [`templates/implementation/github-actions/review-failover.yml`](templates/implementation/github-actions/review-failover.yml) establish one modular failover orchestrator: CodeRabbit stays primary; Claude Code with the official `code-review@claude-plugins-official` plugin (`/code-review:code-review`) runs automatically as a strict read-only secondary reviewer (`--permission-mode dontAsk`, mutating tools and `git`/`gh pr merge` disallowed, `CLAUDE_CODE_OAUTH_TOKEN` subscription auth with `ANTHROPIC_API_KEY` forbidden and `--bare` omitted) only on confirmed primary rate limit, failure, cancellation, unreviewed skip, or timeout. Every verdict and finding binds to the exact PR `head_sha` with SHA-keyed idempotency markers; quota exhaustion, auth failure, plugin errors, or invalid output fail closed (`BLOCKED` check `failure`), never reporting false review success. Fork PRs never reach fallback secrets (`ubuntu-latest` same-repo guard + `allow_fork_prs: false`).
- **Consequences:** ✅ Pull requests receive independent review automatically across CodeRabbit rate limits and outages without manual intervention, paid API keys, or weakened branch protection. ❌ Live end-to-end execution requires `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`), the official Claude GitHub App, and available subscription quota.
- **Related:** SF-08, SF-11, SF-15, SF-37, SF-42.

### SF-44 Review never stalls: failover keeps quality

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Primary AI PR reviewers (for example CodeRabbit on GitHub) often rate-limit or stay pending. Idle-waiting for a quota window stalls delivery; skipping review lowers professionalism.
- **Decision:** When the primary AI reviewer is rate-limited, skipped, failed, timed out, or otherwise unavailable — or when a **session agent** would otherwise stall closeout waiting on a pending review with no usable verdict — agents **must not idle-wait**. They immediately run the next independent review path of equal rigor — product automated failover when configured ([SF-43](#sf-43-autonomous-coderabbit-to-claude-review-failover-fails-closed-and-binds-every-verdict-to-head-sha) / [`07-judgment/review-failover.md`](07-judgment/review-failover.md)), CodeRabbit CLI/IDE, Claude Code `/code-review:code-review` (read-only), a separate agent session as non-builder reviewer, or the human code-review bar with recorded evidence — fix **blocking** findings, record where the alternate review ran, and continue merge/sync/release. The **automated** evaluator in CI still uses its bounded poll windows (`startTimeoutMs` / `completionTimeoutMs`) before invoking Claude — that machine wait is not session idle-wait ([`07-judgment/review-failover.md`](07-judgment/review-failover.md) § 2). Quality never drops: CI remains a hard gate; no merge without independent review evidence. Applies to every harness (Claude Code CLI, OpenCode CLI, Cursor, Codex, and peers). Method: [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) § Review in this pipeline · [`agents/README.md`](agents/README.md) shared habits.
- **Consequences:** ✅ Work keeps moving across reviewer outages without weakening the review bar. ❌ Alternate review evidence must be recorded; "skip review to go faster" stays forbidden ([SF-42](#sf-42-professionalism-is-a-one-way-ratchet)).
- **Related:** SF-08, SF-12, SF-42, SF-43.

### SF-45 Finished branches are deleted when their purpose is done

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** After a branch's goal lands on the default branch, leaving the feature branch around creates noise and false “active work” signals for every harness.
- **Decision:** A feature branch exists only while its purpose is unfinished. When that purpose is **fully** done — pull request merged (or superseded/closed because the work landed elsewhere) **and** default-branch CI is green — agents delete the branch immediately (remote + local + worktrees) without being asked and continue on the default branch. Do not delete early. Tags, releases, and files still need an explicit owner ask. Method: [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) closeout · [`agents/README.md`](agents/README.md) shared habits · OWNER_STANDING template § Git and remotes.
- **Consequences:** ✅ Repositories stay default-branch-centric after finished work. ❌ Open-PR and still-needed unmerged branches stay.
- **Related:** SF-08, SF-12, SF-16, SF-44.

### SF-46 Finished PRs close and the repo stays clean

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** A merged or superseded pull request that stays "open", or a finished head branch that stays on the remote, makes the repository look unfinished and stalls forward motion.
- **Decision:** A pull request exists only while its purpose is unfinished. When that purpose is **fully** done — merged, or closed because a newer PR superseded it / the work landed elsewhere — agents complete cleanup the same session: the PR is not left hanging open, its head branch is deleted ([SF-45](#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)), and the remote shows only the default branch plus open work that still has purpose. Always move forward ([SF-42](#sf-42-professionalism-is-a-one-way-ratchet)). Method: [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) closeout · [`agents/README.md`](agents/README.md) · OWNER_STANDING template § Git and remotes · [`CONTRIBUTING.md`](CONTRIBUTING.md) § Releasing (cut a SemVer release only after the change is stable on default-branch CI).
- **Consequences:** ✅ Clean remotes; finished work does not linger. ❌ Do not close active unfinished PRs to "look clean."
- **Related:** SF-16, SF-42, SF-44, SF-45.

### SF-47 Absorb BMAD Method craft as lean instructions + change sizing (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [BMad Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT) ships strong practices for right-sized delivery routes, lean always-on agent instructions, outcome-led skills, and long-document preparation. Installing it as a second SoT would fork the factory.
- **Decision:** Absorb the useful craft as forever-generic judgment: [`07-judgment/lean-agent-instructions.md`](07-judgment/lean-agent-instructions.md), [`07-judgment/change-sizing.md`](07-judgment/change-sizing.md), deepen [`agent-skills.md`](07-judgment/agent-skills.md) and [`context-window.md`](07-judgment/context-window.md). Do **not** vendor BMad’s installer, ticket tree, named specialist agents, Founder/Creative modules, or facilitation product. Product trackers and this kit remain SoT.
- **Consequences:** ✅ Professionalism rises on agent instruction hygiene and delivery routing without ceremony lock-in. ❌ Agents must not paste BMad module trees into planning repos.
- **Related:** SF-08, SF-09, SF-26, SF-42.

### SF-58 Routing manifest and entry-file token budgets

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Dozens of judgment guides and packs invite agents to bulk-read directories and bloat context. Human routing in ARCHITECTURE already existed; machines and CI needed a checkable index and hard ceilings on the entry files agents always open.
- **Decision:** Maintain `routing-manifest.json` for routable surfaces only (method `00`–`09`, judgment guides, technology/market/domain/company/agent packs, pattern libraries), built by `scripts/build-manifest.mjs` and verified in CI. Enforce token budgets on `AGENTS.md`, `ARCHITECTURE.md`, `00-USAGE.md` and `CLAUDE.md` via `scripts/check-token-budget.mjs`. Agents follow the Load-on-Demand Budget in `ARCHITECTURE.md` (route → few packs → summarize before the next step).
- **Consequences:** ✅ Progressive disclosure stays enforceable. ❌ Authors must rebuild the manifest when adding a routable pack; entry files cannot grow without raising the budget deliberately.
- **Related:** SF-09, SF-15, SF-27, SF-56, SF-57.

### SF-57 Local MCP server for on-demand factory routing

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Agents that dump whole kit folders waste tokens. A small local MCP surface lets harnesses ask for paths and one guide at a time without a second constitution.
- **Decision:** Ship a zero-dependency stdio MCP server at `mcp/server.mjs` with tools `factory_route_task`, `factory_get_guide` and `factory_check_gate`. Config snippets live in harness packs. The server is optional; `ARCHITECTURE.md` remains the text router when MCP is off.
- **Consequences:** ✅ Machine progressive disclosure. ❌ Harnesses must point `command`/`args` at the vendored or kit `mcp/server.mjs`.
- **Related:** SF-03, SF-27, SF-56, SF-58.

### SF-86 Every kind of feature has a numbered checklist that the agent walks by itself

- **Date:** 2027-01-02
- **Status:** Accepted; carries SF-78 from the product down to each feature, and SF-85 from areas to features
- **Context:** Payments, sign-in, chat or uploads come back in nearly every product, and each time the person had to say again what such a feature needs. The factory had good guides, and a payment guide that named most dangers, but no numbered list for most features, nothing that handed a list over without being asked, and nothing that noticed when a point stayed open.
- **Decision:** A kind of feature has one numbered list: what must hold, the usual mistake, the proof. It lives in the guide of its subject, or in [`07-judgment/feature-checklists.md`](07-judgment/feature-checklists.md), whose table names them all with the words that call for them. The router names the fitting lists for every task that builds something. `checklist <feature>` prints one, and `--into=docs/checklists/<name>.md` writes it as the product's own list with the marks of `docs/TODO.md`. `check-todo.mjs` names the next open point and refuses a ticked step over an open list; `--done <feature>` answers whether the feature is finished, and no agent says so before it does. For payments, where a mistake costs somebody's money, `check-payments.mjs` also stops the merge.
- **Rejected:** one file with all lists (an agent would read eighteen to use one), a list without proofs (ticked from memory), and lists that replace thinking: a point that does not fit is marked ➖ with its reason, and a feature without a list gets one by the questions in the same file.
- **Consequences:** ✅ The person names a feature and nothing else. ✅ Anybody who opens the project sees what is done, now and later, for the product and for each feature. ❌ Every list has to be kept current, and a list is a floor, not a guarantee. What it changed when it was measured stands in [`coverage/09-measured-effect.md`](coverage/09-measured-effect.md).
- **Related:** SF-61, SF-78, SF-84, SF-85.

### SF-85 The questions that lift a result come last, from a command

- **Date:** 2026-12-31
- **Status:** Accepted; extends SF-84 from web products to seven areas of work
- **Context:** The factory's aim is a result that is far better with it, in every area. A blind test of seven areas found that guides read before the draft moved nothing. `trial` had already shown that the same words work in the last lines before the report.
- **Decision:** `finish <area>` prints short questions for frontend, UI, UX, backend, database, business and product, to be asked of the finished work. They live once, in `07-judgment/closing-questions.md`. The router's answer to every matched task and § 5 of the build card send you there at the end.
- **Rejected:** more guide text (no effect), and the claim "better in every area": business did not gain over a plain second look, and small models hardly gained at all.
- **Consequences:** ✅ Strong models met 71 % of the hidden checks in place of 56 %. ❌ A second pass costs time, and running programs were not part of the test.
- **Related:** SF-79, SF-84.

### SF-84 A finished web product is tried by a command, as every kind of person

- **Date:** 2026-12-31
- **Status:** Accepted; gives § 5 of the build card a tool
- **Context:** The measurement of whole products showed no gain from the guides. A new look at the stored products explains part of it: agents called them finished although one refused its own set-up form, two stored a repeated request twice, and one kept a session alive after signing out. The build card already says all of that. Words did not make anybody start the program and try it.
- **Decision:** `trial` opens the running product in the installed browser as a stranger and as each person named, walks the pages, compares who can open what, sends the forms with wrong and repeated input, and looks again after signing out. It reports what a program can see and says that the main task still has to be done by hand. Its last lines ask who would lose if the product stayed as it was asked for, because a small model answered that question there and read past it in the guide. `check-trial.mjs` runs it against a product with planted faults and against the same product without them, where it must stay silent.
- **Rejected:** a test library as a dependency (the kit has none), and a verdict of its own on who may see what: it lists the pages and asks, because only the product's owner knows.
- **Consequences:** ✅ Faults show before a person meets them. ❌ It writes test entries, so it belongs on data that may be spoilt, and it sees only web products.
- **Related:** SF-79, SF-83.

### SF-83 Nothing stands twice, nothing leaves unseen, and two gates hold it

- **Date:** 2026-12-31
- **Status:** Accepted; gives SF-42 and the rule "one home per fact" their gates
- **Context:** Both rules rested on the care of whoever wrote. A first measurement found 292 sentences that stood in two documents or more, with 1,031 copies. 39 of the 44 architecture packs held the same "Structure" section, which said nothing about the pattern. Four technologies kept the folder of the previous version as a near copy of the new one, so a correction reached only one of the two. Nobody had seen it, because each document reads well alone.
- **Decision:** `check-duplicates.mjs` fails when a sentence or table row of nine words or more stands in two documents, also with a word changed. With `--new` it compares a draft or a whole source folder with the kit before anything is written. `check-ratchet.mjs` compares the kit with the branch it came from and fails when a file, a heading, a checklist line or a source is gone and the changelog does not say why. The folder of a previous version holds only what differs.
- **Rejected:** a list of allowed repetitions (it grows, and nobody reads it) and a gate on similar meaning (a word count cannot judge it: `--new` shows the closest passages and the author decides).
- **Consequences:** ✅ Every addition meets the whole kit first, whoever adds it. ❌ A shared rule is one link away instead of on the page; a pack has to say so where it matters.
- **Related:** SF-11, SF-42, SF-62.

### SF-82 Money is designed by shape, priced by evidence, and attacked on paper first

- **Date:** 2026-12-31
- **Status:** Accepted; deepens SF-79 for one subject
- **Context:** The payment guide said what to forbid (no card data, no plan from a thank-you page) and left the design to the agent: what is one purchase, what happens to a second payment, what a timeout means, how to look at a product that already takes money. For the price itself there was no guide, only a line in several role packs. A full payment plan for a real product, read in several rounds by independent reviewers, showed which questions come back every time.
- **Decision:** `payments.md` names the properties that must hold and one proven way to each, with an audit for products that already run. `templates/docs/PAYMENTS.md` starts the plan with every decision, question and bad sequence already listed. `pricing.md` is new. `adversarial-pr-review.md` also covers a plan before its code. All of them say what must be true and leave the way open.
- **Rejected:** a ready payment library (it would fit one provider and one stack), a longer list of prohibitions (it names mistakes and teaches no design), and a fixed number of review rounds.
- **Consequences:** ✅ An agent starts with the hard questions instead of meeting them in production. ❌ The payment guide is about three times as long; it is opened only when money moves.
- **Related:** SF-13, SF-79.


### SF-81 A document changes with what it describes, and a gate proves it

- **Date:** 2026-12-30
- **Status:** Accepted; adds a gate to the rule "keep documents current"
- **Context:** An owner had heard that Markdown files harm AI agents because nobody updates them, and that only the code should count as truth. The first half is measured: stale references are common ([`lean-agent-instructions.md`](07-judgment/lean-agent-instructions.md)). The conclusion does not follow. Code cannot say why, what was rejected or what is still to come, and an agent without that guesses. The kit had the rule, and nothing that noticed when it was broken.
- **Decision:** Code says what happens, documents say what was decided and why, and a disagreement is a fault of one of them that is settled in the same change. A decision lists the documents it changes and the words it retires, and `scripts/check-current.mjs` runs in the CI of the planning repository and of every code repository. It refuses a name that is gone, a sentence that leans on a superseded decision, a new decision that did not reach its documents, a word that a decision retired, and a document older than the part it says it describes. Outside facts with a date to check them again only warn.
- **Evidence:** on its first run in a real planning repository with more than 160 decisions it named four places that were out of date, two of them about payments, and one in a code repository; the scenarios are in `check-seed.mjs` part `current`.
- **Limits, said openly:** it finds names, numbers of decisions and dates. Whether a sentence is still right, somebody who reads it says.
- **Rejected:** documents generated from the code (they repeat what the code shows and leave out the why), an age limit for every file (old is not wrong), and a language model as the gate (it answers differently each time).
- **Consequences:** ✅ A decision cannot stay in one file while five others say the opposite. ❌ A new decision takes a line more, and history needs its mark.
- **Related:** SF-26, SF-78, SF-79.

### SF-80 A product is allowed to resemble another, never to copy it, and a gate keeps the papers

- **Date:** 2026-12-30
- **Status:** Accepted; carries the originality of SF-62 from the kit into the products built with it
- **Context:** An owner asked what happens when their software does the same as somebody else's. The kit guarded its own text (SF-62) and had the clean-room rails of `competitor-recon.md`, but a product had one line about licences and nothing that checked it.
- **Decision:** [`07-judgment/ownership.md`](07-judgment/ownership.md) says what the law protects (expression, names, looks, designs, patented methods) and what it leaves free (ideas and functions), from the primary sources. Each code repository keeps `docs/OWNERSHIP.md`, and `check-ownership.mjs` compares it with the files in CI: a work without a source, licence and proof, a package that asks for more than a notice, somebody else's notice, a rival's name. `--launch` also wants the name, the look, the contributors and the notices cleared. The to-do list has a step for it before building and one before launch.
- **Limits, said openly:** a script reads files; whether two screens are too alike, a person judges, and the last word on a name, a patent or a claim has a lawyer. The gate never says "legally safe".
- **Rejected:** a promise of immunity (nobody can give it), an automatic comparison of screenshots (it measures pixels, the law asks what a customer confuses), and a ban on LGPL or MPL packages (they are fine when their conditions are met, so the owner records the decision).
- **Consequences:** ✅ A complaint meets dated papers. ❌ One more file, and a line for each picture folder and each special licence.
- **Related:** SF-41, SF-62, SF-78.

### SF-79 The factory makes an agent stronger: few pages, red lines, and an open field

- **Date:** 2026-12-30
- **Status:** Accepted; narrows what a route may make mandatory (SF-58)
- **Context:** An owner asked for proof that the factory lifts an agent and does not fence it in. Studies had shown that more instructions are not better: repository instruction files raised cost by over 20 % without raising success on average ([Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988)), while curated guides raised pass rates by 16.6 points overall, and comprehensive prose alone hardly at all ([SkillsBench](https://arxiv.org/abs/2602.12670); both checked 2026-12-30). The kit's own test showed where it was weak: a one-line repair made an agent read about 12,000 tokens, a creative page got process documents and no word about design, and no document said what an agent is free to do.
- **Decision:** (1) Every rule is one of three kinds, and every agent is told so: **red lines** are never crossed, **defaults** give way to a better idea with one line of reason, and the **open field** (idea, solution, look, words) belongs to the agent. What the person asked for wins over every habit of the kit. (2) One page, [`build-card.md`](07-judgment/build-card.md), leads the building of software; the document for a team's working day is read on a working day. (3) Pages that people look at start from [`creative-direction.md`](07-judgment/creative-direction.md), which makes an agent name its autopilot and leave it, and puts the limits last. (4) Choices, and subjects without a guide, go through [`research-and-decide.md`](07-judgment/research-and-decide.md): search first, competitors, numbers, one recommendation. (5) An agent gets eyes: `sfaio look` ([`scripts/look.mjs`](scripts/look.mjs)) photographs a whole page with the browser that is already installed. (6) `check-token-budget.mjs` limits what each route makes mandatory, so a new document has to push another one out.
- **Proof:** the measured effect, with its method and its limits, is in [`coverage/09-measured-effect.md`](coverage/09-measured-effect.md).
- **Rejected:** more bans on "generic design" (a first draft that began with limits made the pages tamer than no guide at all; a second that pushed for effect was judged more original and less useful; the third starts from what the visitor finds hard), a house style (every product would look like the factory), and one long always-loaded rulebook.
- **Consequences:** ✅ Less to read and more room. ❌ An agent on a small task no longer meets the lessons of the working-day document unless it closes a working day.
- **Related:** SF-27, SF-42, SF-58, SF-64, SF-65, SF-76.

### SF-78 The product has one to-do list, and only it says "finished"

- **Date:** 2026-12-29
- **Status:** Accepted; adds the single steps below the milestones of SF-31
- **Context:** An owner reported the gap: the factory holds a great deal of guidance, but nothing made an agent turn it into steps for this product, or able to say what is done, what is on and what is left. `docs/DELIVERY.md` § 5 has five to a few dozen milestones, too coarse to work from, and "are we done?" routed to no document at all. The failure is known: in Anthropic's work on long-running agents a later session "would look around, see that progress had been made, and declare the job done", and a list of features with a state, written first and read at every start, was the remedy ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), checked 2026-12-29; the method only, the wording and the script are the kit's own).
- **Decision:** Every planning repository has `docs/TODO.md`, written right after the entry file is read and as long as the requirements need. It is a numbered list in fixed parts (requirements, law, security, architecture, one part per actor, launch, after launch), and each open step names what to read for it. `scripts/check-todo.mjs` prints what is done, the step to do now and the ones after it, and runs in CI and at the start of a session. It refuses a tick without a proof, a step done before an open one above it, a step or part that vanished in any commit of the change, a step closed under other words than it had when the change started, an actor without a part, a PRD feature without its step "built, tested and reviewed", and a list that is still the pattern once the requirements are written. `--done` prints **FINISHED** only when every step and every milestone has its proof and the plan follows `my-project-requirements.md` as it stands now. The steps are named in the order of the work, so an actor of the first release that was added late still comes before the launch. What a proof is, which milestones are reached and whether the entry file changed is read in one place, `scripts/product-state.mjs`, for every script. The router knows the question through `work: status`, so it is understood in any language.
- **Proof:** `check-seed.mjs` writes a list into a seeded repository, breaks it in each of these ways and expects the refusal; `check-cli.mjs` holds the routing.
- **Rejected:** a JSON file (the source found that a model tampers less with it, but the person cannot read it; the comparison with the last commit covers the case), a fixed list for every product (it pads a small one and starves a large one), the tracker alone (a new product has none yet, and a chat without access to it knows nothing), and a check that forces the ticks to be true (a script can see that a proof is there, not what it proves; that stays with the reviewer, who has to read the proofs before anybody says "finished"), a mark for "in work" (the first open step is the one in work, and one that is put aside waits), and a fixed order between the parts (security and architecture move side by side; the milestones hold the order that matters).
- **Consequences:** ✅ Any session, tool or model can say where the product stands. ❌ One more file to keep current with each step. An existing product writes its list once, by hand.
- **Related:** SF-27, SF-30, SF-31, SF-32, SF-58, SF-76.

### SF-77 The application is one codebase until a requirement splits it

- **Date:** 2026-12-26
- **Status:** Accepted; refines SF-01, which stays true: planning is always separate
- **Context:** [`02-DELIVERY.md`](02-DELIVERY.md) had a table of two or three repositories, but not how to choose between them, while the README, the rulebook template and step 22 simply spoke of "separate frontend and backend repositories". A trial with one codebase showed more: `scripts/required-files.txt` demanded a frontend guide and a backend guide, and CI failed without either. A person who wanted a small booking page was led to three repositories, two pipelines and a contract with themselves.
- **Decision:** One codebase is the default. It is split only for a reason that stands in the agreed scope: a second client of the same API, or different people who release each side. Sides that only have to run apart are two apps in one repository. [`02-DELIVERY.md`](02-DELIVERY.md) § Repositories is the single home, with the middle form (two apps in one repository) and with two plain folders for a product that goes to no hosting service. One guide, `docs/app/`, may take the place of the two folders, and the product's own list of required files says so. The agent tells the person the shape and its reason, and records what would change it.
- **Proof:** `check-seed.mjs` turns a seeded repository into one codebase with one guide; its gates and `doctor` accept it.
- **Rejected:** always splitting ("ready for later" is paid for every day, and a clean module boundary keeps the later split cheap), never splitting (a mobile app or a partner in the first scope needs a real API from the start), a score of points for complexity (false precision; one named reason decides), and a question to the person each time (the requirements answer it; the person can object to the recommendation).
- **Consequences:** ✅ The paperwork fits the product, and the quality bar does not move. ❌ The document templates still ship as two folders, so an agent merges them by hand for one codebase.
- **Related:** SF-01, SF-08, SF-29.

### SF-76 The caller says what a task means; the words only add to it

- **Date:** 2026-12-25
- **Status:** Accepted; the measurement uses invented tasks and one small model
- **Context:** The router matched words, and its lists had grown with every audit. Two sets of 130 everyday tasks each, written by somebody who had not seen those lists, showed the limit: of 65 tasks that touch access, money or a person, 4.7.0 named the security and compliance documents for 27 in the first set and 30 in the second. "Let the night porter open any room" is a question of access, and none of its words says so. The next list would have missed the next sentence. A small model that worked on sample applications also skipped the route in a planning repository, and mostly left the documents marked `always` unopened.
- **Decision:** `factory_route_task` and `route` take two answers that the caller knows and a word list cannot: `work` (what kind of work it is) and `touches` (access, money, people or none). They bring the routes and the matching guide by themselves. What the words find is added, and nothing that the caller says removes a safeguard. When the answers are missing and the words leave them open, the reply begins with that question. The rulebook of a planning repository, and a new one for implementation repositories (`templates/implementation/AGENTS.template.md`), make the route the first step of every task. The reply says what to do before it lists the paths, and gives the real path of the product's own documents.
- **Proof:** the same small model gave the two answers for all 260 tasks. The safeguards were then named for 64 of 65 and 65 of 65; the second set was never read while the change was made. Of 65 harmless tasks, 10 and 12 also got them (before: 6 and 8), which costs a few pages of reading. In seven sessions on sample applications it routed every task, and opened the security and compliance documents in all six that needed them.
- **Rejected:** more words (each list fits the tasks it was written from), a model inside the kit (a key, a cost and a network for what the calling model already knows), and refusing to answer without the two values (older clients and people at a shell would get nothing).
- **Consequences:** ✅ A sentence that nobody foresaw gets its safeguards. ❌ A caller that states `none` wrongly is corrected only by the words, as before.
- **Related:** SF-57, SF-58, SF-64, SF-70.

### SF-75 Where a value is refused, the gate names the way that works

- **Date:** 2026-12-25
- **Status:** Accepted; of the clients, only Postman can mark a variable as a secret, so in the others it is only empty
- **Context:** SF-71 refuses a secret by the place it stands in, but some places were left out: a header or a query of the API inventory, and in an image the labels, the start command, the health check and a `user:password` pair. The inventory had no way to say "a key goes here": `{{apiKey}}` is a variable only when the generator knows it, and arrives as plain text otherwise. A gate that refused the key alone would have asked for something that nobody could write.
- **Decision:** `check-api-clients.mjs` refuses a literal value in every header and query of the inventory that is named like a secret, and `generate-api-clients.mjs` takes `"@secret"` there: an empty variable, marked as a secret, in every client. `scan-image.sh` reads labels and commands by the same names as variables. What a command reads when it runs (`$DB_PASSWORD`, a path, `--password-file`) and a switch (`--no-password`) pass. When gitleaks ends without having looked, the script says that, and not that the image holds a secret.
- **Rejected:** any `{{name}}` as a variable (a misspelt `{{ordreId}}` would then become an empty variable without a word), a parser for shell commands (a dependency on the runner, for the few forms that people write), and values judged by how random they look (short passwords are what the scanner misses already).
- **Consequences:** ✅ Each refusal has a way out that the generated clients can run. ❌ A key in an example body is still up to the scanner and the review, and so are an option without a telling name (`mysql -pvalue`) and a `user:password` pair in base64.
- **Related:** SF-69, SF-71, SF-74.

### SF-74 A template for a tool is proved on the real tool, beside the stand-ins

- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** `check-seed.mjs` ran the image templates with stand-ins for Docker, PHP and Composer, and all its cases passed. The first real image, of a new Laravel application on the official PHP 8.6 image, showed two faults within the hour. The smoke test passed an image without `mbstring`, because Composer counts a polyfill as the extension. And the first repair that `entrypoint.sh` named could not work with the anonymous volumes that this kit recommends.
- **Decision:** `scripts/prove-image.mjs` builds small images on the official PHP image, pinned by digest, and runs the three scripts on them: complete, incomplete and leaking images, and packages in volumes that outlive a rebuild. It then follows the advice of `entrypoint.sh` to see that it works. Factory CI runs it on every change. The stand-ins stay: they are quick, need no network and cover many more cases.
- **Rejected:** only the real tool (minutes in place of seconds, and no answer on a computer without Docker), and a complete Laravel application in CI (a large download that changes from day to day, for the same three scripts).
- **Consequences:** ✅ What the stand-ins assume of the tools is checked against the tools. ❌ The digests in the script are raised by hand, and Factory CI has one more job.
- **Related:** SF-69, SF-71.

### SF-73 A release is announced once it can be fetched, not once it was accepted

- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** 4.4.0 was the first release made the way of SF-72. npm accepted the version, and the release page was up nine seconds later, but npm works on a new version for some minutes before it hands it out. In that time the page announced something that nobody could install.
- **Decision:** The job `release-page` first asks npm for the version, as a user's computer would, for up to 20 minutes, and makes no page without that answer. `check-seed.mjs` runs the job in a real shell with stand-ins for npm and GitHub.
- **Rejected:** a fixed pause (too short on a slow day, wasted on a fast one).
- **Consequences:** ✅ What SF-72 promises is true. ❌ A release takes some minutes longer, and when npm needs more than 20, someone has to press "Re-run failed jobs".
- **Related:** SF-59, SF-72.

### SF-72 A pushed tag makes the whole release, and its page comes last

- **Date:** 2026-12-25
- **Status:** Accepted; SF-73 adds the wait for npm
- **Context:** A release has two public halves, the npm version and the release page with its notes. The page was made by hand. In one documented way it came first and announced a version that npm did not have yet, and that it would never have if a gate then failed. In the other way it came last, and an independent audit found that it could simply be forgotten.
- **Decision:** The only step by hand is the tag. `publish-npm.yml` then runs `verify` (every gate, and the notes from `CHANGELOG.md`), `publish` (npm) and `release-page` (GitHub), each after the one before. Missing notes stop it before npm. Each right sits in one job: `id-token: write` in `publish`, `contents: write` in `release-page`, and neither runs a script of the kit. `check-structure.mjs` holds all of this in place.
- **Rejected:** publishing when a release page is created (the page would still come first), and one job that does everything (the npm identity and the right to write to the repository would sit beside the kit's scripts).
- **Consequences:** ✅ Whoever sees a release page can install that version, and no release lacks its page. ❌ The page is signed by `github-actions[bot]`, not by a person, and a day without GitHub Actions needs the way by hand ([`CONTRIBUTING.md`](CONTRIBUTING.md) § Releasing).
- **Related:** SF-16, SF-59, SF-71.

### SF-71 A secret is refused by the place it stands in, where a scanner cannot recognise it

- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** The templates run a secret scanner over the whole history. A scanner knows secrets by their look and by a telling name right beside them. Tried on planted ones, it missed a Laravel token (`12|…`) in every client file, and an API key and a password in a Postman environment, where the name and the value stand in two fields. The image check ran inside the container as its runtime user, so it saw no file that a later layer deletes, nothing in the home folder of root, and no variable or build argument.
- **Decision:** Where a file has a known shape, the gate goes by the place. `check-api-clients.mjs` refuses any value in a variable that is named like a secret or marked as one, in every environment file. `docker/scan-image.sh` takes the saved image apart and refuses files with the names of secrets in every layer, and filled variables and build arguments with such names; the scanner reads the contents. A message names the place and never the value. A layer that cannot be opened, and an archive nested too deep to look into, count as a failure.
- **Rejected:** more patterns for how tokens look (the next provider is always missing), scanning the running container (it shows the last state only), and a second scanner as a dependency (gitleaks is there already, pinned by its SHA-256).
- **Consequences:** ✅ A short or unknown secret is found by its place. ❌ A harmless variable with such a name (`tokenCount`; in an image, a placeholder like `APP_KEY=none`) has to be renamed, left empty or set only for the one command that needs it. A real key in an example body or under an unusual file name is still up to the scanner and the review, and nothing reports an archive inside the image that is damaged or has a password.
- **Related:** SF-42, SF-59, SF-68.

### SF-70 The router judges each wish alone, and says "no guide needed" only of a shape it can read to the end

- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** `factory_route_task` read a whole task with one set of patterns. In a task with several wishes, a word of one switched off the route of another: "update the readme and add a search bar" brought no implementation day. The answer "routine" (no guide needed) was given to every small correction except a list of dangerous words, so a word that nobody had listed was harmless: a typo in the "authorization header" or the "cron schedule" needed no guide. Four independent audits each found another such word, and each repair added it to the list.
- **Decision:** The router splits a task into its wishes, judges each alone and joins the routes; what is sensitive only when the wishes are read together stays sensitive. Each thing that a wish lists keeps its best guide, and no guide about money, access or personal data is cut for want of room. "Routine" is the rule of SF-68: a few plain shapes, read to the last word, that name a known holder of text (a page, a label, a message). Every other word leads to the usual answer.
- **Rejected:** a language model inside the router (a dependency, a cost and data leaving the machine for a tool that has to work offline), and a longer list of dangerous words (the next word is always missing).
- **Consequences:** ✅ An unknown word costs the agent a little reading, never a safeguard. ❌ A correction told in an unusual way is sent to the general router although it needs no guide.
- **Related:** SF-58, SF-64, SF-65, SF-68.

### SF-69 A template that reads a standard is proved with the standard's own tests

- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** The API client template compares each example request with the JSON Schema beside it. Four independent audits each found another case that it read wrongly, and each repair added a case. Tried on the official JSON Schema suite, it passed over many words without saying so: an example that broke `$ref` or `unevaluatedProperties` went through.
- **Decision:** The generator compares every word that limits a value and refuses any other word with its reason (the rule of SF-68). It decides in three ways: fits, breaks, or cannot be known from the inventory (a file, a variable, a form field that reads as two kinds), and refuses only a certain break. `scripts/prove-json-schema.mjs` runs it on every 2020-12 case of the official suite, in Factory CI, on a pinned commit. When the kit reads another standard that has an official suite, it is proved the same way.
- **Rejected:** a validator as a dependency (an API repository in PHP, Go or Python would need an npm install before its gate, and forms and variables would still need code of their own), and comparing fewer words (a renamed field inside a `oneOf` would go through again).
- **Consequences:** ✅ The standard's own cases decide what is right, no longer the next audit. ❌ A schema has to be written out, without references, and a recursive one stops at `{}`.
- **Related:** SF-42, SF-68.

### SF-68 A gate that judges another tool's file accepts a few plain shapes and refuses the rest

- **Date:** 2026-12-24
- **Status:** Accepted
- **Context:** `check-scope.mjs` and `doctor` ask whether a workflow really runs a check. Their reader imitated GitHub: matrices, called workflows, variables, subshells, path patterns. Four independent audits each found another case that it read wrongly, and a case read wrongly let an unchecked prototype pass.
- **Decision:** The reader (`templates/scripts/workflow-steps.mjs`) counts only what stands in one plain shape, the shape of the template's `ci.yml`. Everything else counts as not run, and the message names the file, the reason and the accepted shape. So a gap in the reader costs a product one clear edit and never hides a missing check. The same rule holds for every later gate that reads a file whose real reader is another program.
- **Rejected:** one more case per finding (no end to it), a full YAML and shell parser (a dependency in every product, and it still would not know what GitHub does with the result), and asking GitHub itself (needs a token and a pushed commit).
- **Consequences:** ✅ Less code, and an unknown case is refused by design. ❌ A workflow that works in another shape has to be rewritten before it counts. The gate finds a CI that was left unfinished. It knows the program that a script starts, not each of its options, and it does not ask whether a job would succeed, because a job that fails shows itself. What a tool's own settings switch off, what somebody else's action does to the code, and an author who deceives the gate on purpose, are matters for review.
- **Related:** SF-42.

### SF-67 The owner agrees once before an agent posts on the public factory

- **Date:** 2026-12-24
- **Status:** Accepted
- **Context:** [SF-14](#sf-14-forever-generic-public-contributions-upstream) sends improvements upstream as a pull request, and the templates told every product's agent to do so without asking. The factory repository is public. A pull request there carries the account name of the owner, who may work on something that nobody should know about yet.
- **Decision:** Before the first pull request to the factory, the agent asks the product's owner once, in plain words. The answer stands in the product's `docs/OWNER_STANDING.md`. A yes covers every later pull request, so the pipeline stays automatic. Without a yes, the generic lesson stays in the product's own record and the work goes on.
- **Rejected:** asking each time (the pipeline would wait for an answer every day), and never sending anything (the next product would repeat the mistake).
- **Consequences:** ✅ Nothing appears in public under a person's name without their knowledge. ❌ An owner who does not answer keeps the lesson to one product.
- **Related:** SF-14, SF-41, SF-42.

### SF-66 A handed-over source folder is deleted only when it is proved to be a copy

- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** [SF-49](#sf-49-delete-owner-handed-absorb-source-folders-before-done) deletes a folder handed over for absorption, so that no clone or extract stays behind. It did not say how the agent knows that the folder is a clone. The same words also covered a person's only copy, against the rule that files are deleted only when the person asks.
- **Decision:** SF-49 stands, with a check before it. The agent looks inside: git status, unpushed commits, files that exist nowhere else. A copy that the agent made, or one that can be fetched again (a clone without local work, an extracted archive whose archive remains), is deleted in the same session. Anything else stays, uncommitted, and the agent names it and asks. The home of the rule is [`07-judgment/README.md`](07-judgment/README.md) Rule § 5; the other places point to it.
- **Rejected:** always asking (the clean-up that SF-49 wants would wait for an answer each time), and always deleting (a lost original does not come back).
- **Consequences:** ✅ The workspace stays clean and no original is lost. ❌ A folder that cannot be judged costs one question.
- **Related:** SF-42, SF-49, SF-62.

### SF-65 The kit is the engine, not the limit

- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** The kit cannot hold every technology, industry and partner. For a missing technology or market pack it said what to do; for any other subject it said nothing, so an agent could stop, refuse, or answer from memory. The person expects the factory to drive any request to a professional result.
- **Decision:** One rule in [`ARCHITECTURE.md`](ARCHITECTURE.md#when-the-kit-has-no-guide-for-it-hard--sf-65) § 1: name the gap in one line, research it on official and current sources in the same session, work it through the same stages, gates and proof, record it in the product, and propose it upstream when it will recur. The router's weak answer and the seeded `AGENTS.md` point to it.
- **Rejected:** filling the kit in advance with thin packs for everything (they go stale and cost attention), and letting the agent use whatever it finds without the source rules (SF-37) or the vetting of new packages and tools.
- **Consequences:** ✅ A gap in the library no longer ends the work, and its result meets the same bar. ❌ Research costs time in the first session; the record in the product spares the next one.
- **Related:** SF-05, SF-30, SF-37, SF-64.

### SF-64 Routing is measured in the words people use, and a weak match says so

- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** The task router (SF-57) matches words from titles and router rows. Its checks asked for packs and guides mostly by name, so they passed while everyday requests found nothing: "write unit tests", "add login", "add an AI chat feature" and every task in Go. Of 65 such requests, 22 reached a fitting guide. An empty answer also looked like "the kit has no guide for this". The guide tool refused files that the guides themselves link to, and the gate tool returned the opening lines of six of the ten stage files as if they were a gate.
- **Decision:** `ASKED_AS` in `scripts/build-manifest.mjs` is the one home for the everyday words of a guide; they go into the manifest as `asked_as` and outrank a word that a title happens to share. Every route says `match: strong` or `weak`, and a weak one sends the agent to the router table to choose by meaning. `factory_get_guide` opens every document a routed guide links to, a folder through its README, and one section on request. `factory_check_gate` returns real criteria, or says that the document is a reference. The server tells the client how to start, and that its tools only read. `scripts/check-cli.mjs` holds everyday tasks, tasks that need no guide, and every link.
- **Rejected:** embeddings or a model call inside the server (a dependency, a cost and an answer nobody can test offline), adding the words to guide titles or router rows (titles are read by people, and longer ones already misrouted tasks), and returning the whole router on a weak match (about 4,000 tokens in every unclear call).
- **Consequences:** ✅ An agent that asks in plain words arrives, and knows when it has not. ❌ Word lists never cover every wording: on 30 fresh tasks the first list found 17, and the corrected one 27. When a task misses, add its words to `ASKED_AS` and the task to the check.
- **Related:** SF-15, SF-57, SF-58.

### SF-63 Existing code is evidence, not authority, and an audit never fixes

- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** Agents copy the code they read. The kit said to write "the way the surrounding code does", and had no answer when that code does one job in several ways, no safe method to look for debt, and no step that finds the example behind a mistake that keeps coming back. A longer instruction does not help while the wrong example stays in the repository.
- **Decision:** [`07-judgment/codebase-health.md`](07-judgment/codebase-health.md) is the home. A written decision, an enforced rule and the pinned version's documentation outrank the most common pattern. An audit is read-only, asked for, as narrow as the question, and reports only what it can prove. The owner chooses what is fixed, and each fix is its own task that keeps behavior and weakens no test. A repeated mistake is traced to the source that taught it.
- **Rejected:** a register of approved patterns (a second home that goes stale; the decision log, linters and tests already hold them), debt scores (false precision), audits on a timer (cost without a question), a new CI gate that guesses whether a test was weakened (diff-guards and review already look for it), and a separate report template (one table in the guide is enough).
- **Consequences:** ✅ Agents can explain which example they followed. ✅ Finding debt cannot turn into an unapproved rewrite. ❌ Proving that code is dead or a difference is accidental takes judgment, so some findings stay "unproven".
- **Related:** SF-18, SF-37, SF-42.

### SF-62 Ideas come in, expression stays original, and a gate proves it

- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** The kit grows by absorbing many outside sources: repositories, skills, books and new tools. SF-41 forbade content without the right to publish it, but left the check to judgment. An audit found an always-on rule template that repeated an MIT project's wording sentence for sentence without its licence notice, and a judgment guide whose rubric was credited as "adapted from" another project's templates. Either can lead to a takedown notice against the public repository, and every vendored copy would inherit the problem.
- **Decision:** Every absorption takes ideas and methods only and writes them in original words, so the kit's text is the kit's own. Sources are credited as method, with their licence and a check date. Copyleft, unlicensed or paid sources give ideas only, never text, code, tables or examples. `scripts/check-originality.mjs` runs in CI. It fails on a third-party copyright or licence notice, on a credit line saying outside text was adapted or copied, and on an image, font or binary without a provenance entry in `scripts/originality-allowlist.json`. Before committing an absorption, run it with `--against <source folders>`: it fails on any kit sentence of 70 or more characters found verbatim in the source. When a finding is real, replace the material with an original of at least the same strength (SF-42), never only delete it. The licence classes and the intake steps are in [`CONTRIBUTING.md`](CONTRIBUTING.md#absorbing-outside-sources-sf-62).
- **Consequences:** ✅ The two audit findings were rewritten in original words at full strength, and future absorptions are checked mechanically before review. ❌ Verbatim detection needs the source on disk and catches copying only at sentence level, so a close paraphrase still needs the reviewer's judgment.
- **Related:** SF-04, SF-14, SF-15, SF-37, SF-41, SF-42, SF-49.

### SF-61 The Engineer is a role that can rotate between AI tools

- **Date:** 2026-12-18
- **Status:** Accepted
- **Context:** SF-60's hub assumes one paid Engineer tool for good. Owners switch AI subscriptions as the strongest tool changes, so the Engineer role moves between products, and each tool keeps its own private memory that the next tool cannot read. Without a handover, every switch starts cold and the owner re-explains the method.
- **Decision:** Treat the Engineer as a role. The owner's statement or one roster file assigns it, and no rule names a product as the permanent Engineer. Seed `templates/engineering-execution-hub/HANDOVER.md` (live state for the next Engineer). The Engineer protocol template reads it at startup and updates it at the end of every session. `07-judgment/delegation.md` § Durable hub mode teaches the rotation: nothing lasting lives only in one tool's private memory, and the outgoing Engineer writes the handover on its last day. The incoming Engineer verifies the handover against git and the tracker before continuing. `check-hub.mjs` does not yet require `HANDOVER.md`, so existing seeded hubs stay green.
- **Consequences:** ✅ Any tool can take the Engineer role in its first session without the owner re-teaching the method. ❌ The handover is only as good as the outgoing Engineer's last update, so the incoming one must verify it against git and the tracker.
- **Related:** SF-27, SF-42, SF-60.

### SF-60 Engineering Execution Hub template and durable hub delegation

- **Date:** 2026-12-08
- **Status:** Accepted
- **Context:** Work that outlives one session or one free CLI's usage limit needs a resumable Engineer→Worker loop: a task folder any Worker can pick up, append-only review/run history, and a gate that keeps it honest. Delegation judgment existed, but the kit had no seeded hub, no hub gate, and no multi-Worker relay craft.
- **Decision:** Seed `engineering-execution-hub/` (README, Engineer/Worker protocols, lifecycle, task index, templates) into every product via `templates/engineering-execution-hub/`; enforce shape and append-only history with `templates/scripts/check-hub.mjs` in seeded CI; teach cost-tiered, durable multi-Worker delegation in `07-judgment/delegation.md` § Durable hub mode (Worker commits per `progress.md` row on a feature branch — the one exception to "relay never commits"); ship an OpenCode harness pack for Worker CLIs.
- **Consequences:** ✅ New products get a ready hub and gate; Workers hand off through `progress.md` across interchangeable free CLIs. ❌ Hub files use product coordinates only — the kit stays forever-generic (no product names, tracker keys, or machine-specific tool requirements).
- **Related:** SF-14, SF-37, SF-44, SF-45.

### SF-59 Kit npm releases use Trusted Publishing (OIDC)

- **Status:** Accepted
- **Context:** Manual `npm publish` with Passkey works but blocks unattended tag releases and encourages long-lived tokens. npm Trusted Publishing (OIDC) from GitHub Actions removes publish tokens and can attach provenance ([Trusted publishers](https://docs.npmjs.com/trusted-publishers), npm CLI ≥ 11.5.1, Node ≥ 22.14).
- **Decision:** Publish this kit from [`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml) on `v*` tags (and `workflow_dispatch`) with `id-token: write`, pre-publish gates, dry-run, then `npm publish --provenance --access public`. Bind once on npmjs.com to `Galhoom22/software-factory-all-in-one` → `publish-npm.yml`. Prefer that path over `NPM_TOKEN`. `npm run release:patch|minor|major` is for a public-kit git root only.
- **Consequences:** ✅ Tag → CI publish without secrets in GitHub. ❌ Maintainer must keep the Trusted Publisher binding valid (first publish within two days of creating it); tag version must match `package.json`.
- **Related:** SF-16, SF-56.

### SF-56 Zero-dependency kit CLI preferred over raw seed invocations

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Seeding required cloning the kit and remembering `node scripts/seed.mjs` flags. That friction slowed first contact and invited wrong paths.
- **Decision:** Prefer the zero-dependency CLI (`bin/cli.mjs`, bins `software-factory-all-in-one` and `sfaio`) for `init`, `update` and `doctor`. It wraps `scripts/seed.mjs` — seed remains the single copy engine and stays supported. The package is published on the public npm registry as `software-factory-all-in-one` (first live release `2.39.0`). Preferred install is `npx software-factory-all-in-one@latest` (init/update/doctor). Cloning the GitHub tree or running `node bin/cli.mjs` / `node scripts/seed.mjs` remains supported for maintainers and offline work. Registry publishes must stay on the same SemVer/CHANGELOG as GitHub tags (SF-16).
- **Consequences:** ✅ npm is the default install path; GitHub remains the source repo. ❌ Registry version, GitHub tag, and CHANGELOG section must move together.
- **Related:** SF-14, SF-15, SF-16, SF-28.

### SF-55 Deepen AI engineering with live/record/replay and locale-eval craft

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/curaloom-hackathon](https://github.com/amElnagdy/curaloom-hackathon) shows strong forever-generic AI demo craft: one provider layer with live/record/replay, request-hash fixtures, schema-as-strict-output, injectable clocks, code-made proposals, and Arabic locale golden evals with human spot-check. The factory already taught det/prob seams and golden sets but lacked these operational patterns.
- **Decision:** Deepen [`07-judgment/ai-engineering.md`](07-judgment/ai-engineering.md) with those practices; wire AI template, Arabic pack checklist, and verification-engineering. Do **not** vendor the hackathon app, Muse configs, or fixture dumps.
- **Consequences:** ✅ Offline-replayable AI demos/CI and clearer locale evals. ❌ Agents must not paste CuraLoom domain or Meta-only wiring into the kit.
- **Related:** SF-42, SF-49, SF-54.

### SF-54 Deepen Arabic pack with mixed Arabic–Latin bidi display craft

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/claude-arabic-bidi](https://github.com/amElnagdy/claude-arabic-bidi) (MIT) fixes Claude Code **drawing** of mixed Arabic/English markdown with Unicode isolates. The Arabic language pack already named "bidi isolation" as a pitfall but lacked how-to rules, and Trojan Source scanning could be confused with intentional display isolation.
- **Decision:** Deepen [`languages/arabic/README.md`](languages/arabic/README.md) § Mixed Arabic–Latin display (bidi); wire [`07-judgment/languages.md`](07-judgment/languages.md), [`07-judgment/agent-skills.md`](07-judgment/agent-skills.md) (display ≠ Trojan Source), and an optional Claude Code plugin row. Do **not** vendor the plugin or commit bidi control characters into kit files.
- **Consequences:** ✅ Clear bilingual display craft without weakening Trojan Source gates. ❌ Agents must not persist display isolates in APIs/DB or kit SoT.
- **Related:** SF-21, SF-23, SF-42, SF-49.

### SF-53 Absorb salt-shaker craft as session-secret rotation (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/salt-shaker](https://github.com/amElnagdy/salt-shaker) (GPLv2) rotates WordPress auth/cookie salts on a schedule or on demand, with an audit trail and local CSPRNG fallback. The factory already covered generic secrets and mobile signing keys, but lacked forever-generic judgment for **session/auth signing-secret** rotation (blast radius, audit without plaintext, optional cadence).
- **Decision:** Add [`07-judgment/session-secret-rotation.md`](07-judgment/session-secret-rotation.md). Wire from the judgment router, `data-protection`, `threat-modeling`, SECURITY template (AU-04 / CR-03), and coverage. Do **not** vendor the plugin or Freemius trees.
- **Consequences:** ✅ Operators know logout impact and keep rotation evidence. ❌ Agents must not treat TLS/payment/mobile signing keys as session salts.
- **Related:** SF-04, SF-42, SF-49, SF-51.

### SF-52 Absorb guard-skills craft as reactive diff guards (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/guard-skills](https://github.com/amElnagdy/guard-skills) (MIT) provides second-pass skills for AI-generated code, tests, and docs (clean-code / test / docs guards, plus WP/Woo overlays). The factory already had Clean Code and human-review bars, but lacked a named reactive gate for AI-typical failure modes and docs-as-claims verification.
- **Decision:** Add [`07-judgment/diff-guards.md`](07-judgment/diff-guards.md) (guard/live/review modes; AI failure-mode table; test rules; docs-as-claims). Wire from the judgment router, `code-quality`, `human-code-review`, `verification-engineering`, `08`, and coverage. Do **not** vendor skill trees or require Skills CLI. WP/Woo overlays stay optional/stack-specific — not kit SoT.
- **Consequences:** ✅ Stronger pre-merge AI-output checks. ❌ Agents must not replace CI or human bar with guard theater alone.
- **Related:** SF-04, SF-10, SF-36, SF-48, SF-50, SF-51.

### SF-51 Absorb migratestore craft as application configuration migration (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/migratestore](https://github.com/amElnagdy/migratestore) (GPLv2) is a WooCommerce plugin that exports/imports store **settings** (not catalog/orders) between sites. The factory had schema migration judgment and host bring-up judgment, but no forever-generic guide for moving application configuration safely between environments.
- **Decision:** Add [`07-judgment/config-migration.md`](07-judgment/config-migration.md) (four lanes, allowlisted packages, fail-closed deps, dirty-target policy, authz/CSRF/temp cleanup, post-import proof). Wire from the judgment router, database-engineering Related, ecommerce-retail kit homes, and coverage. Do **not** vendor the plugin or WooCommerce option lists.
- **Consequences:** ✅ Safer staging↔prod / site-clone settings moves. ❌ Agents must not treat DB dumps as “settings migration.”
- **Related:** SF-04, SF-10, SF-49, SF-50.

### SF-50 Deepen agent-delegation judgment from delegate-skills (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Owner handed a local [amElnagdy/delegate-skills](https://github.com/amElnagdy/delegate-skills) checkout again after SF-10 already landed the core brief → review → land loop. A re-read found professionalism-raising gaps still thin in [`07-judgment/delegation.md`](07-judgment/delegation.md): brief shape, implementer sweep, multi-task queues, implementer bar, and fleet-setup consent rules.
- **Decision:** Deepen `delegation.md` with those forever-generic practices. Do **not** vendor `*-delegate` trees, `relay.mjs`, or require Skills CLI install. Optional local use of upstream remains a harness experiment.
- **Consequences:** ✅ Stronger orchestrator briefs and review without a second OS. ❌ Agents must still skip CLI catalogs and Windows-only flag tables.
- **Related:** SF-04, SF-10, SF-47, SF-48, SF-49.

### SF-49 Delete owner-handed absorb source folders before Done

- **Date:** 2026-12-05
- **Status:** Accepted; SF-66 puts a check before the deletion
- **Context:** Owners often drop a local checkout, zip extract, or `@path` folder for agents to mine into the kit. After distillation, leaving that tree untracked clutters the workspace and risks accidental commit. The product standing rule already required deletion (2026-11-29); agents still left folders behind after absorb sessions.
- **Decision:** When absorbing from an owner-handed **local folder**, completely delete that folder tree in the same session before the Done reply (recursive wipe after merge/sync/release, or immediately when nothing was worth adding). Never commit it; never leave it untracked. Judgment home: [`07-judgment/README.md`](07-judgment/README.md) Rule § 5. Product standing: `docs/OWNER_STANDING.md` § Automatic playbook improvement.
- **Consequences:** ✅ Workspace stays clean after every absorb. ❌ Agents must not “save for later” the source tree inside the repo.
- **Related:** SF-04, SF-14, SF-42, SF-47, SF-48.

### SF-48 Absorb review-skills debate + babysit craft (judgment only)

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** [amElnagdy/review-skills](https://github.com/amElnagdy/review-skills) (MIT) documents a strong two-model debate review and a PR babysit loop (verify, fix, publish, reply, resolve) with checkout sanitization and SHA-bound idempotency. Installing it as required tooling would fork the factory’s review SoT.
- **Decision:** Absorb the craft as forever-generic judgment in [`07-judgment/adversarial-pr-review.md`](07-judgment/adversarial-pr-review.md), wired from human-code-review, `08`, `09`, and the judgment router. Optional use of the upstream skills is allowed; product CodeRabbit / failover / human bar remain the default closeout path. Do **not** mandate `npx skills add` or delegate-skills as kit dependencies.
- **Consequences:** ✅ Higher-rigor review option without a second constitution. ❌ Agents must not replace CI or human bar with debate theater alone.
- **Related:** SF-12, SF-43, SF-44, SF-47.
