# Changelog

Notable changes to Software Factory All-in-One. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/) as defined for this kit in [`CONTRIBUTING.md`](CONTRIBUTING.md) § Releasing. If you vendor the kit, read this file before and after `seed.mjs --update`.

## [Unreleased]

## [4.16.0] - 2027-01-02

### Added

- **Numbered checklists for kinds of features (SF-86):** payments, sign-in, access, notifications, uploads, search, shop, user content, import and export, background jobs, dashboards, languages, UI and UX, personal data, chat, booking, AI and integrations. Each point says what must hold, the usual mistake and the proof. The router names the fitting ones by itself, `sfaio checklist payments` prints one, and `--into=docs/checklists/payments.md` writes it as the product's own list (`07-judgment/feature-checklists.md`).
- `check-todo.mjs --done payments` is the only "done" for a feature: it fails and names the open points until each one is proved or has its reason.
- `check-todo.mjs` reads `docs/checklists/`: which point is next, which are open, and no ticked step over an open list. For a feature without its list it names the command.
- `check-payments.mjs`, a merge gate for code that takes money: keys in code, `*` origins, floating money, a signature over a re-written body, card fields, a `catch` that hides an error, and thirteen attacks that need a test. In the CI templates of both sides.

- The payments checklist was measured, and the result stands in `coverage/09-measured-effect.md`: no gain that can be told from chance when a model walks it once over one file. Its worth is the gate and the proofs, not the reading.

### Changed

- The payments checklist has 33 points in place of 11: idempotency keys with the hash of the request, rounding and splitting, the audit record, what happens to jobs that failed for good, test and live keys that never meet, errors that are never swallowed, a key that is born with the click, and which errors may be tried again.
- `templates/docs/SECURITY.md` WH-08 to WH-16, `API_CONTRACT.md` (how long an idempotency key lives and what another body gets), `PAYMENTS.md` (six more sequences), `backend/TESTING.md`.
- The closing questions are numbered.

### Removed

The short lists with boxes at the end of four guides. Each point stands in the numbered list that took their place, with its usual mistake and its proof:

- `07-judgment/ai-engineering.md`, `07-judgment/booking.md` and `07-judgment/integration-engineering.md`: "Professional bar", now "Checklist: ai", "Checklist: booking" and "Checklist: integrations" with 18, 17 and 17 points. That the day summary names the evidence still stands in their day workflow.
- `07-judgment/realtime.md`: "Checklist" with 8 points, now "Checklist: chat" with 17.
- `07-judgment/payments.md`: the row "Changing one thing" of its first table now leads to the 33 numbered points.

### Fixed

- Three places disagreed: static analysis was "later" in one and "every pull request" in another; a payment confirmed by the server's own question was allowed in one and not in another; 409 was final in one and "try again" in another.

## [4.15.0] - 2026-12-31

### Added

- `sfaio finish <area>`: the questions to ask of finished work just before you hand it over, for frontend, UI, UX, backend, database, business and product (`07-judgment/closing-questions.md`, SF-85). In a blind test two strong models met 71 % of the hidden checks with them, 64 % after a plain second look and 56 % without.
- `coverage/09-measured-effect.md`: the test of seven areas, also what did not help. Guides read before the draft changed nothing that can be told from chance.

### Changed

- The router's answer and § 5 of the build card end with the closing questions.
- `technologies/fastapi/`: FastAPI 0.170.9, one memory fix.

## [4.14.3] - 2026-12-31

### Changed

- The pricing guide sends you to the people who are missing from a study of complaints before you write the gap down, and names one public place that shows reviews by country.
- `technologies/sveltekit/`: SvelteKit 3.7.1 and Svelte 5.64.0, neither with a breaking change.

### Fixed

- The two payment guides disagreed about providers without idempotency keys: one demanded a key on every call. Both now say what protects you when there is none.
- The sample text for a refused card said "Nothing was charged", which is not known while another try can still go through, and the one for an unclear answer now says "Don't pay again".

## [4.14.2] - 2026-12-31

### Changed

- A release stops while the code scan of `main` has an open alert (`publish-npm.yml`).

### Fixed

- The two alerts of the code scanner on `trial` are settled. They were about three fixed words, so nobody was at risk. 4.14.1 had changed another place and said that it settled them.

## [4.14.1] - 2026-12-31

### Fixed

- `trial` repeats a request with its values as values and no longer builds program text from them, which the code scanner had reported.

## [4.14.0] - 2026-12-31

**Your product is tried like a stranger would try it, before a stranger does.** `seed.mjs --update` refreshes the vendored kit; your own files stay as they are. Worth taking over by hand: the new step of `templates/docs/TODO.md` for the trial.

### Added

- `trial http://localhost:3000 --as="Anna=…" --forms`: uses a running web product as a stranger and as each kind of person and says what is wrong: dead links, script errors, unfinished text, who can open whose pages, forms that break or are taken twice, and what stays open after signing out (SF-84). `check-trial.mjs` proves it on planted faults.
- The trial ends with a question: who loses if this stays exactly as it was asked? In a blind test a small model then built what harms nobody in 19 of 24 unwise requests instead of 6, and left harmless ones alone ([`coverage/09-measured-effect.md`](coverage/09-measured-effect.md)). The build card asks it too.

### Changed

- The to-do list of a product has a step for this trial.

### Fixed

- `look` and `watch` wait up to a minute to remove the browser's folder: on a busy Windows a browser that was ended keeps its files for many seconds.

## [4.13.0] - 2026-12-31

**Films, pictures and the first users, and nothing said twice.** `seed.mjs --update` refreshes the vendored kit; your own files stay as they are. Worth taking over by hand: the new steps of `templates/docs/TODO.md` for pictures, the film, support and the launch.

### Added

- [`07-judgment/product-video.md`](07-judgment/product-video.md) and [`07-judgment/product-images.md`](07-judgment/product-images.md): films and pictures that show what a product does, from the first line of the brief to the store, the share card and the law on AI-made pictures.
- `watch film.mp4 sheet.png`: an agent sees its film in one picture and hears how loud it is, where it is empty, frozen or silent, whether it flashes dangerously, and whether it starts late on the web.
- [`technologies/remotion/`](technologies/remotion/README.md): the pack for films made from React, with its licence first.
- The growth playbook leads from nobody to the first hundred users: by name, by hand, one place a day, with the house rules and the law on reviews. The to-do list of a product now has steps for rivals and price, pictures, film, launch and support.
- [`languages/arabic/`](languages/arabic/README.md#letters-in-motion): how to move Arabic text without breaking its letters.
- [`coverage/09-measured-effect.md`](coverage/09-measured-effect.md): plans for a film rose from 47 to 85 of 100 with the guides, judged blind; reviews found half as many faults again.
- `check-duplicates.mjs`: no text stands in two documents, and `--new <draft or folder>` shows what the kit already says before you add to it (SF-83).
- `check-ratchet.mjs`: nothing leaves the kit without a reason (SF-42, SF-83).

### Changed

- `look` takes `--scale=3` for a sharp picture and `--screen` for the screen alone (app stores and films want exact pixels), and opens `page.html?lang=ar`.
- `look` shows the beginning of a right-to-left page that is too wide. It showed the overhanging end, often an empty picture.
- More than 200 texts stood in two documents or more, some in 44. Each has one home now, and packs are shorter and say only what is their own. A second reading for the same meaning in other words joined seven more.

### Removed

- `agents/`: the section on the MCP server, three times the same; it is in `mcp/README.md`.
- `languages/`: "Stack pointer" and "Contract notes", five times the same; `languages/README.md` holds what every locale pack shares.
- `architecture-patterns/`: five rows that stood word for word in about forty patterns and said nothing about any of them ("Client / producer: initiates work or reads"); the source with its date is in `architecture-patterns/README.md`.
- `technologies/csharp/quality.md`, `technologies/javascript/quality.md`, `technologies/kotlin/quality.md`, `technologies/rust/quality.md`, `technologies/swift/quality.md`: the rows on the campsite rule and on naming the problem before a pattern; `code-quality/` and `07-judgment/design-patterns.md` hold them for every language.
- `technologies/kotlin/kotlin-2.4/`, `technologies/kotlin-multiplatform/kmp-2.2/`, `technologies/rust/rust-1.100/`: rows that stand in the current slice of the same pack, to which the old slice links.
- `07-judgment/architecture-patterns.md`, `07-judgment/design-patterns.md`, `07-judgment/system-design.md`: the seven steps, the decision record and the rules for opening packs, three times the same; they are in `07-judgment/sad-adr.md` § Choose a pattern or a structure.
- `07-judgment/diff-guards.md`: six rows that said in other words what `07-judgment/code-quality.md` asks of every change.
- `07-judgment/agent-skills.md`, `07-judgment/api-clients.md`: one sentence each, now a link to `lean-agent-instructions.md` and `api-design.md`.
- `technologies/kotlin/kotlin-2.4/stop-using.md`: its two lists stand in the 2.5 slice under "Removed or an error since 2.4" and "Deprecated since 2.4".

## [4.12.0] - 2026-12-31

**Money, from the first idea to the refund.** `seed.mjs --update` refreshes the vendored kit; your own files stay as they are. Worth taking over by hand: when your product takes money, copy `templates/docs/PAYMENTS.md` to `docs/`. For a product that already runs, begin with its column "Today" and with § Audit what already runs in `payments.md`.

### Added

- [`07-judgment/pricing.md`](07-judgment/pricing.md): what makes people angry about paying, a market table that is true, the sum that sets the floor, a list that is read in one look, and what the numbers after launch mean (SF-82).
- [`templates/docs/PAYMENTS.md`](templates/docs/PAYMENTS.md): a payment plan with the decisions, the questions for others, the states and twenty bad sequences already in it. The same table audits a product that already takes money.
- [`07-judgment/adversarial-pr-review.md`](07-judgment/adversarial-pr-review.md) § Attack a plan before it is built.
- Egypt: the licence for job platforms and who may be charged for a placement, read in the official gazette.

### Changed

- [`07-judgment/payments.md`](07-judgment/payments.md) now teaches the design: four records, a table shape that makes a double payment harmless, "unclear" as a state, what the buyer sees, the card network's rules for renewals, plan changes proved by a small model, disputes, restore, the questions for a provider, and an audit in twelve rows.
- [`07-judgment/payment-gateways.md`](07-judgment/payment-gateways.md): what a merchant of record forbids comes before its fee; Lemon Squeezy closes on 31 March 2027.
- The UX/UI playbook has the five-second test for screens where people are tense.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) § Prove the difference: a new guide is merged only after the same task with it and without it shows a clear difference.
- [`coverage/09-measured-effect.md`](coverage/09-measured-effect.md): what the two money guides changed. A small model found almost twice as many payment faults, a strong one only two more of 29.
- Gulf: the Saudi rule for contracts that renew by themselves. Electron, FastAPI and Symfony packs are on the latest releases.

## [4.11.0] - 2026-12-30

This update adds checks for specific forms of document drift and for ownership, plus guidance for design and decisions. `seed.mjs --update` refreshes the vendored kit. Your own files stay as they are; take these over by hand, each number as one change:

1. **Document freshness.** In planning, copy `templates/scripts/check-current.mjs` to `scripts/check-current.mjs` and add that path to `scripts/required-files.txt`. Add the “Documents still say the truth” step from `templates/.github/workflows/ci.yml`. In each code repository, copy the same script and add that step from its frontend or backend CI template. Each workflow needs checkout with `fetch-depth: 0` and the pinned Node setup before its first Node check. Copy “Keeping Documents Current” from `templates/AGENTS.template.md` and the `Changes` and `Retires` lines from `templates/docs/DECISIONS.md` into the planning documents. Only after that, take the new versions of `templates/scripts/check-agents.mjs` and `templates/codex/scripts/stop-check.mjs` (to `.codex/scripts/`), which expect the script, and the changed lines of `templates/docs/AGENT_START.md` and `templates/docs/TODO.md`.
2. **Ownership.** In each code repository, copy `templates/implementation/scripts/check-ownership.mjs` to `scripts/check-ownership.mjs` and `templates/implementation/OWNERSHIP.md` to `docs/OWNERSHIP.md` with the “Ownership and licences” step from its CI template. Use the pinned Node setup before that step and copy rows `IP-01` to `IP-05` from `templates/docs/COMPLIANCE.md` into the compliance document. Run the ownership check with `--launch` before going live.
3. **Freedom:** copy the section "Red lines, defaults, freedom" and the new values of `--work` (`design`, `decision`) from `templates/AGENTS.template.md`. In each code repository take the whole difference of `templates/implementation/AGENTS.template.md`: besides that section it names both new checks, says what to do with a guide that does not fit, and forbids taking somebody else's expression.

**Measured with and without the factory** ([`coverage/09-measured-effect.md`](coverage/09-measured-effect.md)): on an exam that nobody tuned to, programs met 93.9 % of the expectations that nobody had stated, against 86.1 % without a factory and 86.1 % with 4.10.0. Decision papers held more evidence in two of three questions. Whole products built from a rough idea scored the same as without the factory, and the runs cost more.

### Added

- [`07-judgment/build-card.md`](07-judgment/build-card.md): the one page before building. Think first, three kinds of rules, what nobody says and everybody expects, the right size, break it before you say done. It also says what a rough idea needs, and forbids refusals and paperwork that nobody asked for (SF-79).
- [`07-judgment/creative-direction.md`](07-judgment/creative-direction.md): name your autopilot and leave it, find the idea where the subject meets the visitor, look twice, and check the limits last.
- [`07-judgment/research-and-decide.md`](07-judgment/research-and-decide.md): why, what and how; real competitors with prices; a calculation; one recommendation with the cheapest test. It is also the way when the factory has no guide.
- [`07-judgment/ownership.md`](07-judgment/ownership.md), the register `docs/OWNERSHIP.md` and [`check-ownership.mjs`](templates/implementation/scripts/check-ownership.mjs): what the law protects and what is free, a clean way to learn from a rival, and a gate over pictures, fonts, packages, notices and names (SF-80).
- [`check-current.mjs`](templates/scripts/check-current.mjs) for every repository: names that are gone, superseded decisions, decisions that did not reach their documents, words that a decision retired, and documents older than what they describe (SF-81).
- `sfaio look`: a page picture up to 12,000 px tall, including signed-in pages, using the Chrome, Edge, Chromium or Brave that is already installed.
- [`07-judgment/system-design.md`](07-judgment/system-design.md) § Before you draw: why, what, how.

### Changed

- The route for building software reads the build card instead of the working-day document, about 4,000 tokens instead of 12,000. The working day of a team repository has its own route. `check-token-budget.mjs` limits what every route may make mandatory.
- The router knows `--work=design` and `--work=decision`.

## [4.10.0] - 2026-12-29

**The agent knows what is done, what is now and what is next, and a green result hides less.** A new product starts with a numbered to-do list as long as its requirements ask for, and only that list may say "finished". Seeded repositories stay green. What you may take over by hand:

1. **The to-do list, the one worth doing in every product:** copy `templates/docs/TODO.md` to `docs/`, and `templates/scripts/check-todo.mjs`, `product-state.mjs`, `check-delivery.mjs` and `check-planning-entry.mjs` to `scripts/`. Add the first two scripts, `docs/TODO.md` and `project-ui/PRE-DELIVERY-UX.md` to `scripts/required-files.txt`, the step "To-do list" of `templates/.github/workflows/ci.yml` to your CI, and the section "The to-do list" of `templates/AGENTS.template.md` to your `AGENTS.md`. With Codex, copy the two hook scripts of `templates/codex/scripts/` too. Then ask your agent to write the list, with what is finished already ticked and proved.
2. **Products with an AI that remembers between sessions:** add row `LM-09` of `templates/docs/SECURITY.md` to your `docs/SECURITY.md`, and run the five tests.
3. **Engineering hub:** copy `TEMPLATES/STATUS.md`, `TEMPLATES/review.md`, `TEMPLATES/run-report.md` and `ENGINEER-PROTOCOL.md` again. An open task gets its `Request` line at its next review.
4. **FastAPI:** a product that offers `app.mcp()` checks today that the server asks for a token, and that each tool checks what its caller may do.

### Added

- One to-do list for each product (SF-78): [`templates/docs/TODO.md`](templates/docs/TODO.md) holds every step to the finished product, written right after the requirements are read, each with the guide to read for it. [`templates/scripts/check-todo.mjs`](templates/scripts/check-todo.mjs) names the step to do now and the ones after it, opens every session, and refuses a tick without a proof, a step that vanished or was swapped for an easier one, and a feature or an actor that the list forgot. "Are we finished?" is answered by its `--done`, which also says no while a milestone is open or after `my-project-requirements.md` changed. The rule is in [`EXCELLENCE.md`](EXCELLENCE.md#only-the-list-says-finished).
- [`07-judgment/system-design.md`](07-judgment/system-design.md) § The right size: what is built now, what only gets room, and what stays out until a named sign calls for it, with numbers and a proof under load. The to-do list has a step for each.
- The router understands "are we done?", "what is left?" and "continue", and in any language when the agent says `--work=status`.
- [`07-judgment/ai-engineering.md`](07-judgment/ai-engineering.md) § Memory that outlives a session: who may read and write it, what may enter, how it ends, and five tests from "stored as meant" to "is used". Until now the router did not even name this guide for "add long-term memory to the support agent"; it does now, and a test keeps it so.
- [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) § Lesson capture: lost time that no defect explains, at most three points, reported and not repaired. When one returns it becomes a proposal; a procedure that sessions keep rebuilding becomes a script.
- [`07-judgment/software-factory.md`](07-judgment/software-factory.md) § Outcome metrics: how to find the step that costs the time or the money before changing anything.
- [`07-judgment/context-window.md`](07-judgment/context-window.md): measure what loads before the first word.

### Changed

- Delegated work is judged against the original request, not only against the brief ([`07-judgment/delegation.md`](07-judgment/delegation.md)). The engineering hub keeps the owner's own words in `STATUS.md`, and the review reads them again.
- The judge reads acceptance criteria as they stand on the base commit; a change that rewords its own criteria needs a separate decision ([`07-judgment/verification-engineering.md`](07-judgment/verification-engineering.md)).
- The FastAPI pack describes 0.170 instead of 0.168: route guards do not protect the tools of `app.mcp()`, and a `HEAD` request now runs the `GET` handler.

The questions behind the first points came from Kamran Ahmed's roadmap.sh newsletters, read as a summary. What the kit already covered (misleading examples in the code, planted faults that a check must catch, protected rule files) stays as it was.

## [4.9.0] - 2026-12-26

**Proof on outside services, progressive web apps, and a project shape that fits the project.** Seeded repositories stay green. What you may take over by hand:

1. **API clients:** copy `generate-api-clients.mjs` again and run it. The Postman pack then names the status of every answer; without that, Apidog calls a correct `201` a failure.
2. **Review failover:** copy `review-failover.yml`, `review-failover-publish.yml` and `scripts/review-failover.mjs` again. Until then the fallback reviewer never starts: GitHub refuses its sign-in to git.
3. **Small products:** if one codebase holds your application, one guide in `docs/app/` may replace `docs/frontend/` and `docs/backend/` (`02-DELIVERY.md` § Repositories).

What ran for real on 2026-12-26: the staging and production deploy templates on Render (a broken health check, a made-up hook, a swapped hook, an old run and a commit without green CI were all refused), the review failover with a live reviewer (a hidden bug rejected, a clean change passed, and on a real rate limit it took over), the generated API pack in Apidog, and the PWA starter in Chrome. Not proved: the import into the Postman and Insomnia applications themselves; their packs ran earlier in the command-line runners of both.

### Added

- [`technologies/pwa/`](technologies/pwa/README.md): progressive web apps — manifest, installing, service worker, updates that keep typed text, sign-out, storage, push, stores and tests. Every claim was compared with the official pages by a second reader.
- [`templates/implementation/pwa/`](templates/implementation/pwa/README.md): a starter without a dependency, with an offline page, updates that a person accepts, and an emergency switch. It stores nothing but the offline page, fetched as a stranger sees it, so nothing private can outlive a sign-out. [`scripts/prove-pwa.mjs`](scripts/prove-pwa.mjs) runs it in a real Chrome, in CI too; that found two faults that the unit tests had passed.
- The application is one codebase until a requirement splits it (SF-77): how to choose between one codebase, two apps in one repository, and a separate frontend and backend; and how to work in two plain folders without a hosting service.

### Changed

- The generated Postman pack holds the documented statuses as saved answers, a success first.
- The Apidog guide describes what the real application does, step by step, with what it ignores: the cookie switch of a webhook.

### Fixed

- The fallback reviewer of `review-failover.yml` starts: it signed in to git in a way that GitHub refuses, and then reported a missing token. It now answers in a fixed shape, so a clean review passes whatever its wording. A pull request can no longer hide changed code from it by calling the file binary, and a review started by hand no longer leaves a failed publisher behind.
- A deploy whose version never appears says that the hook may belong to another service.
- A seeded repository no longer has to keep a frontend guide and a backend guide: the list of required files says how one guide takes their place.

## [4.8.0] - 2026-12-26

**The router asks what a task means, and fresh eyes read the guides.** Seeded repositories stay green: `--update` does not touch the rulebooks that they copied. What you may take over by hand:

1. **Planning:** copy the section "First step of every task: route it" from `templates/AGENTS.template.md` and `templates/docs/AGENT_START.md` into your `AGENTS.md` and `docs/AGENT_START.md`.
2. **Implementation repositories:** start their `AGENTS.md` from `templates/implementation/AGENTS.template.md`, or add its first section to the one you have. An agent there sees no rule of the planning repository unless that file names it.
3. **Scripts that read the output of `route`:** the instruction and "Paths start at" now come before the list of paths.

### Added

- `factory_route_task` and `route` take `work` and `touches`: what kind of work the task is, and whether it touches access, money or people (SF-76). On 65 sensitive tasks that nobody had tuned for, the safeguards were named for 65; by words alone it had been 30. Without the two answers the reply first asks for them, when the words leave them open.
- `templates/implementation/AGENTS.template.md`: a short rulebook for a frontend or backend repository, which routes every task before anything else.
- The route gives the real path of the product's own documents, such as `docs/SECURITY.md`, also from another repository of the product.
- Law tables. Europe: Data Act rules for leaving a cloud service, UK rules on complaints, statistics cookies, pay-later and crypto-assets, marking of generated content. United States: the federal act on renewing subscriptions, total prices for lodging and tickets, automated decisions in California and Colorado, bulk sensitive data, stablecoins. Gulf: the Saudi consumer law of 2026, Oman's e-invoicing, deadlines to appoint a provider in the UAE. India: age 18, three hours for a takedown, registration before the first one-time code. Egypt: the media licence and children on social media.

### Fixed

- Every judgment guide, technology pack, language pack, market pack and business domain that no audit had read was checked against official sources. The corrections that can break a product:
  - **Fintech:** a customer is identified before the account can move any money, not only above a limit.
  - **Health:** FHIR in the release that the partner names, usually R4, not simply the newest.
  - **Logistics:** events are ordered by the sequence number of the session, never by the clock of the device; two tables said the opposite of the text.
  - **Database:** a new column is filled before the code reads it, and an interrupted concurrent index is found and dropped.
  - **Secrets:** the old key never comes back after an incident.
  - **Android:** every signing key fingerprint is registered, three under hybrid signing.
  - **iOS:** the scene life cycle and a launch screen, without which an app built with the iOS 27 SDK does not start or is refused; also for React Native.
  - **Laravel for Go and Rust:** a write can run twice after a lost connection since v0.5.0.
  - **Livewire 4:** `wire:model.live.blur`; the pack named a form that sends nothing.
  - **.NET MAUI 10:** support ends on 2027-05-11, long before that of .NET 10.
  - **Accessibility:** no violation at the product's WCAG level, because axe rates some of them only "moderate".
  - **Arabic:** one isolate around a whole Latin phrase, with its direction set; one around each word turns the phrase around.
- `07-judgment/change-sizing.md` let ordinary code merge without a second reader. Every code change has a reviewer other than the builder, as the other guides say.
- `07-judgment/ai-system-design.md` named "tools" as a part of the lethal trifecta. The part is untrusted content.

## [4.7.0] - 2026-12-25

**The gates see what they passed over.** Seeded repositories stay green: `--update` does not touch the scripts that they copied. When you take the new ones:

1. **Planning:** copy `check-scope.mjs` and `workflow-steps.mjs` together. The scope gate can refuse code that lies outside `project-ui/`: move a script of the planning repository to `scripts/`, a sample to `docs/`, and an application to a repository of its own. A test, lint or build script that holds a variable in double quotes no longer counts: write the value out. `check-delivery.mjs` can refuse a sentence that leaves work out for an MVP: finish that work for the actor in focus, or write that it belongs to another actor.
2. **API clients:** copy `check-api-clients.mjs` and `generate-api-clients.mjs` together, and write a path parameter as `{orders}`, not `:orders`.

### Added

- `templates/scripts/check-scope.mjs` finds application code that has no manifest beside it, such as `src/server.ts` or `api/index.php` alone. Code in `scripts/`, `docs/`, the engineering hub and the folders of editors and agents passes, and so do the settings of a tool at the root.
- `templates/scripts/check-delivery.mjs` finds the MVP excuse in other words: "For the MVP, skip the error states.", "they can wait until after the MVP". It reads `requirements.md` for it too. A sentence that forbids it, or a list under "Never:", passes.

### Fixed

- `scripts/check-content-integrity.mjs` took a link in other capitals (`delivery.md` for `DELIVERY.md`) on Windows and macOS, though it is dead on GitHub. It now names the real file.
- `generate-api-clients.mjs` took the path `/api/v1/:orders`, and `check-api-clients.mjs` then blamed the generated files. Both refuse it now, and the generator shows `{orders}`.
- `generate-api-clients.mjs` did not see two equal elements of a list when their numbers have the same gap (`v[0][5]` and `v[1][5]`), so an example that breaks `uniqueItems` passed.
- `workflow-steps.mjs` counted a script whose arguments stand in a variable inside double quotes (`vitest run "$MODE"`), which may hold `--version`.
- `check-scope.mjs` did not say that the checks are split between events when another check was missing as well.
- `check-planning-entry.mjs` took `<!--` inside a code block, or between double backticks, for the start of a comment, and could call a written entry file empty.

## [4.6.0] - 2026-12-25

**The last known gaps in the secret checks are closed.** Seeded repositories stay green: `--update` does not touch the scripts that an API repository copied. When you take the new ones:

1. **API clients:** copy `check-api-clients.mjs` and `generate-api-clients.mjs` together. The check can refuse an inventory that the older one took. Write `"@secret"` in place of the key that it names, generate again, and replace the key if it was real, because git keeps it.
2. **Image:** `scan-image.sh` can refuse an image for a password in a label, in `CMD`, `ENTRYPOINT` or `HEALTHCHECK`, or in a variable such as `BASIC_AUTH=user:password` or `DBPASS`. Let the command read it when it starts (`$DB_PASSWORD`, a file), and replace it if you published the image.

### Added

- `"@secret"` as the value of a header or a query in the API inventory (SF-75): it becomes an empty variable in Postman, where it is marked as a secret, in Insomnia and in Apidog. Until now an API key had no place there but the file that goes into git.
- `templates/implementation/scripts/check-api-clients.mjs` refuses a key or a token that stands in a header or a query of the inventory, such as `X-Api-Key` or `access_token`. Page tokens, signatures and numbers of tokens pass.
- `templates/implementation/docker/scan-image.sh` looks into the labels, the start command and the health check of an image, and finds `BASIC_AUTH=user:password`, `NEO4J_AUTH=user/password` and passwords named without an underscore (`DBPASS`).

### Fixed

- `scan-image.sh` said that the image holds a secret when gitleaks had not run at all. It now says that nobody looked, and still fails.
- `scan-image.sh` stopped with "the archives of a layer cannot be read" at a JAR that is a second name (a hard link) of a file with another ending. It is opened now.
- `check-api-clients.mjs` took a filled `dbpass` or `basicAuth` in an environment file.
- FastAPI pack: the newest release is 0.168.5, faster and with the same advice.

## [4.5.0] - 2026-12-25

**The image templates are proved on real images.** Seeded repositories stay green: `--update` does not touch the scripts that a planning or an API repository copied. When you take `docker/smoke-image.sh` again, it can refuse an image that the older one passed: install the extension that it names in the Dockerfile. It was missing before, too.

### Added

- `scripts/prove-image.mjs` and a job in Factory CI (SF-74): builds small images on the official PHP image and runs `smoke-image.sh`, `scan-image.sh` and `entrypoint.sh` on them, also with package volumes that outlive a rebuild. Until now only stand-ins played Docker, PHP and Composer.
- The router brings the safeguards for more everyday words about children, health notes, tips, logged requests and the screening of applicants ("let kids under 13 create profiles", "use an LLM to screen job applicants").

### Fixed

- `templates/implementation/docker/smoke-image.sh` passed an image that lacks an extension when a package brings a polyfill for it, because `composer check-platform-reqs` calls that a success. A new Laravel application on `php:8.6-cli-alpine`, which has no `mbstring`, passed and then stopped at the first function that the polyfill does not have.
- `templates/implementation/docker/scan-image.sh` called an image clean whose secret lay in a JAR, a `.tgz` or another archive whose ending gitleaks does not know, because gitleaks passes over those without a word. They are opened now. An archive that has to stay closed, such as a renamed one, is named at the end; the libraries inside a JAR are not. It also called a harmless setting of every JDK (`jdk.tls.keyLimits`) a secret, so no Java image passed. The script now names variables that end in `_PASS` or `_PWD` (`DB_PASS`, `MYSQL_PWD`). A secret that it finds now was in the published image before: replace it.
- `templates/implementation/scripts/check-api-clients.mjs` took a filled `smtp_pass` or `smtpPass` in an environment file.
- `templates/scripts/workflow-steps.mjs` counted `vitest run --passWithNoTests` as testing, which is green without a single test. When you take it again, remove that flag from the test script of the prototype.
- `templates/implementation/docker/entrypoint.sh` named `composer install` as the first way to renew old packages. With an anonymous volume, as this kit recommends, that changed nothing, and in a named one it works only as root. The message now says which way is for which volume.

## [4.4.1] - 2026-12-25

### Fixed

- The release page of 4.4.0 stood on GitHub some minutes before npm handed out that version, because npm works on a new version after it has accepted it. `publish-npm.yml` now waits for npm before it makes the page, and `check-seed.mjs` runs that job with npm and GitHub played by stand-ins (SF-73).

## [4.4.0] - 2026-12-25

**The first ten minutes work without help, and one pushed tag makes a whole release.** Seeded repositories stay green, and nothing has to be done after an update.

### Added

- `publish-npm.yml` makes the release page on GitHub itself, after npm has the version (SF-72). It was made by hand: too early in one documented way, easy to forget in the other. `check-structure.mjs` keeps the order, and each right in a job of its own.
- README, `00-USAGE.md` and `llms.txt` say what to do when Windows PowerShell refuses `npx` because "running scripts is disabled", which is how Windows is set by default: type `npx.cmd`.

### Changed

- `init` ends with numbered steps, one on each line and ready to copy, in place of one long sentence.
- `doctor` calls a new repository healthy as long as planning has not begun and every document is as the seed wrote it. It said FAIL and listed about a hundred places. A lost or changed file still fails there, and once there is an idea in `my-project-requirements.md` the open product facts fail as before, with a word on who fills them in.
- `init` refuses a Node.js older than 20.12 before it writes anything, and says how to get a newer one. npm only warned.
- README: the quick start stands on the first screen and is four steps long; before, it came after a hundred lines. The npm description says the same as the one on GitHub.

### Fixed

- README explained a placeholder `{{PRODUCT_NAME}}` that no template holds; it is `{{PRODUCT}}`. `check-structure.mjs` now compares the names.

## [4.3.0] - 2026-12-25

**Secrets are found where a scanner does not see them.** Seeded repositories stay green: `--update` does not touch the scripts that an API repository copied. When you take the new ones:

1. **Image:** `backend-ci.yml` runs `docker/scan-image.sh`, so copy both. It needs Docker 25 or newer (GitHub's runners have it). A secret that it finds in a layer is in the image that you published as well: replace it, then give it to the build with `RUN --mount=type=secret` or to the container when it starts.
2. **API clients:** `check-api-clients.mjs` can refuse an environment file that the older one took. Empty the value that it names, and replace that secret if it was real, because git keeps it.

### Added

- `templates/implementation/docker/scan-image.sh` and a step in `backend-ci.yml` (SF-71): looks for secrets in every layer of the image, also in files that a later layer deletes, in archives and in the home folder of root, in the variables and in the build arguments. Tried on the official PHP (Alpine and Debian) and Node images: no false alarm.

### Changed

- `templates/implementation/scripts/check-api-clients.mjs` (SF-71): refuses a filled variable that is named like a secret, or that Postman marks as one, in every environment file of Postman, Insomnia and Apidog, those of your own and those in subfolders included. It also refuses an environment that would send a sign-in over `http://` to a host outside your network, and the token of a person on a request marked `public`.
- `.github/workflows/publish-npm.yml`: the gates run in a job without a right to publish. Only the job after it can publish to npm, and it runs no script of the kit.
- `templates/gitignore.template` and `docker/smoke-image.sh` know more files that hold secrets: `.p8`, `.ppk`, `.jks` and `.keystore` keys, `id_dsa`, `id_ecdsa`, `.netrc`, `.pgpass` and `.git-credentials`; `.gitignore` now also `auth.json`. The smoke test no longer minds capitals (`PUSH.P12`).

### Fixed

- `templates/implementation/scripts/generate-api-clients.mjs` accepted `{{to{{id}}ken}}`, which Postman turns into the token of the person who signed in once `id` is empty.
- `check-api-clients.mjs` missed a token on a webhook when its variable was written with other spaces than at the sign-in.

## [4.2.0] - 2026-12-25

**The router understands a task with several wishes, and no longer calls a risky correction routine.** Nothing changes in a seeded repository: this is about what `factory_route_task` and `route "<task>"` answer.

### Changed

- `mcp/server.mjs` (SF-70): a task is split into its wishes, and each is judged alone. "Update the readme and add a search bar", "fix the search and deploy it" and "translate the login page and add password reset" now bring every route that they need; before, one wish could switch off the route of another. In a task about a prototype, a wish belongs to the prototype unless it names a part of the real product.
- "Routine: no guide needed" is said only of a few plain shapes, read to their last word ("fix a typo in the footer"). It was said of every correction without a listed word, also of a typo in an authorization header, a redirect link, a cron schedule or a cancellation text.

### Fixed

- In a task that lists several things ("add Stripe checkout, an AI chat bot, Arabic and table booking") the guides of the last ones were left out. Each keeps its best guide now, and a guide about money, access or personal data is never cut for want of room.
- "Let strangers in" is about access, "publish the new version" is CI/CD work, and "when a customer signs in, show the last order" is a feature to build.

## [4.1.0] - 2026-12-25

**The API client template is proved, not guessed.** Its generator reads a JSON Schema as the standard does, and the standard's own test suite checks that on every change. Seeded repositories stay green: `--update` does not touch the scripts that an API repository copied. When you take `generate-api-clients.mjs` again, it can refuse a `schema` that the older one took: write out what stands behind a `$ref`, name every field in `properties` where `unevaluatedProperties` stood, with `"additionalProperties": false` beside them (that word does not see the fields inside an `allOf`), and correct a word that it calls unknown. The message names the place and what to write.

### Added

- `scripts/prove-json-schema.mjs` and a job in Factory CI (SF-69): the generator runs on all 1,402 cases for JSON Schema 2020-12 of the official suite. It takes 605 good examples, refuses 379 wrong ones, and turns the other 418 away with a reason, because they use a word or a number that it does not compare.

### Changed

- `templates/implementation/scripts/generate-api-clients.mjs`: a word in a `schema` that it does not compare is refused with its place and what to write in its stead. Before, `$ref` to another file, `unevaluatedProperties`, `nullable` and misspelt words such as `requried` were passed over, so a wrong example went through. A word with a value of the wrong kind (`"minimum": "1"`, `"type": "strng"`) is refused too, because no client could read that description.
- In a form with a `schema`, two fields for one place (`tags[]` beside `tags[0]`, `user` beside `user[name]`) are refused; one of the two was lost without a word.

### Fixed

- The generator refused correct examples: a text with a variable (`"{{orderId}}"`) beside a `pattern` or a `minLength`, a file to upload beside a length, and `-0` where the schema says `0`. Of a variable and of a file, it now compares only the type.
- It refused a form with fields under IDs (`qty[42]`) beside an object, and it rounded long numbers of a form before it compared them.
- Postman left out the body of a GET or a HEAD request; the collection now tells it to send that body. A number that no JSON reader can hold (`1e400`) is refused; it went out as `null`.
- It accepted wrong ones: two fitting choices of `oneOf` when a field was called `format`, and a missing partner in `dependentRequired` whose name is empty.

## [4.0.0] - 2026-12-24

**The gates stop guessing.** The two checks that ask "does CI really run this?" accept one plain shape of workflow and explain whatever they refuse. A product whose CI still has the template's steps stays green. It is a major version ([SF-16](DECISIONS.md#sf-16-releases-and-immutable-tags)) because `doctor` can turn red for a product that runs a gate in another shape. What to do after the update:

1. **Prototype CI:** when you take `scripts/check-scope.mjs` again, take `scripts/workflow-steps.mjs` with it; neither works with the older version of the other. The prototype steps of the template's `ci.yml` pass as they are. Steps of your own count when the workflow starts on every push or every pull request that touches `project-ui/` (a branch filter has to name `main` or `master`), the job and the step carry no condition, the step names its folder in `working-directory`, and its script is one plain command on each line. A matrix, a called workflow, `cd project-ui`, `--prefix project-ui`, `&&`, arguments behind a script's name (`npm test -- --run`), task runners such as `turbo` and `paths-ignore` counted before and no longer do; the message names the file and what to change.
2. **Doctor:** it reads the workflows by the same rule, so it fails for a gate that your CI runs in another shape, such as a job with a matrix, and says why. Give that gate a step of its own, as in the template.

### Added

- `technologies/rust/rust-1.101/`: the slice for Rust 1.101, released on 2026-12-24. New advice: `trim-paths` takes most of the build machine's paths out of a shipped binary, and `std::vec::from_elem` is on its way out. The 1.100 slice stays, marked as the previous line.

### Changed

- `templates/scripts/workflow-steps.mjs` and `check-scope.mjs` (SF-68): instead of working out what GitHub does with a workflow, they accept the shape they can judge for certain. An unknown case is now refused with its reason; before, it could pass as checked. A paths filter has to let all of `project-ui/` through, so no list of files is compared any more. A script counts by the program it starts (`"test": "eslint ."` tests nothing), and one that joins its commands with anything but `&&` counts for nothing.
- `doctor`: when no workflow runs a gate, it says what stands in the way. A gate that runs only its `--self-test` no longer counts as run.

### Fixed

- `check-scope.mjs` added up checks that no single event brings: tests on a pull request and the build on a push. One of the two events now has to bring all four. It also took a workflow for `develop` alone for one that guards the default branch, and a job that checks out another `ref` for one that tests the change.
- `check-scope.mjs` and `doctor` passed a step in which `npm test && npm run build` stood above another command. The shell goes on after such a line, so failing tests left the step green. They also passed `set +e` or `exit 0` before the checks, a shell of one's own without a stop at failures, and PowerShell, which reports only the last command.
- `templates/scripts/check-planning-entry.mjs`: a comment that nothing closes hides its text up to the end of the file, so an entry file with only `<!-- your idea` in it says nothing yet. The gate took it for an idea.

## [3.0.0] - 2026-12-24

**The kit works like an engine.** Agents find the right guide when they ask in plain words, at a fraction of the reading, and where the library ends they research the subject and work it by the same method. The `npx` commands work the way people type them, refuse what they do not understand, and never carry private files along. It is a major version ([SF-16](DECISIONS.md#sf-16-releases-and-immutable-tags)) because two checks below can turn a green product red. What such a product does after the update:

1. **Decision index:** add a row for every entry that `check-content-integrity.mjs` names. The check reads the table whose header says "Decision", "Title" or "Summary".
2. **Actor in focus:** the milestones in `docs/DELIVERY.md` § 5 Progress show it: it is the first actor whose "implemented" is not reached. Take a mark such as "(current actor)" out of that table, and replace each other place that names the actor (`README.md`, `requirements.md`, `docs/AGENT_START.md`, `.codex/`, `PRD.md`, `SRS.md`, `STUDIO_ORG.md`) with a link to that section. The same number for two decisions fails too. The gate reads every document under `docs/` except the decision records, the lessons, the actor folders and the Jira cards, and all of `docs/DELIVERY.md` too. Then take `scripts/check-delivery.mjs` from the template again, because `--update` does not touch product files.
3. **Your own scripts:** the CLI and `seed.mjs` now stop at an option they do not know. Write `--harness=<slug>` with the equals sign. `--in-place` means the folder you are in, so it takes no folder name: go there first, or use `update <dir>`. `prove-test.mjs` calls a test proven only when an assertion it recognises failed, whatever `--expect` names; to prove a new module, commit an empty version of it first and pass that commit as the base.
4. **Deploy workflows:** when you take the new `deploy-production.yml` or the staging job, add the variable `DEPLOY_COMMIT_PARAM` (the deploy hook's parameter for the commit; the file names it for Render and Forge) and limit the `production` environment to `main`. The health endpoint must answer `{"status": "ok", "commit": "<sha>"}` with the running build's own full commit.
5. **Requirement owners:** when you take the template's `ci.yml` again, take `scripts/check-srs-owners.mjs` with it.
6. **Reply language and required files:** when you take `scripts/check-agents.mjs` again, take `scripts/required-files.txt` with it (put the documents of your own CI loop there and delete the loop), remove the reply language from `docs/OWNER_STANDING.md` (`AGENTS.md` sets it) and add the line of the template's `docs/AGENT_START.md` that sends every agent to that file.
7. **Rule IDs:** the data rules of `docs/COMPLIANCE.md` are now `PD-01` to `PD-04`, because `docs/SECURITY.md` has its own `DP-01` to `DP-04`. Rename them in your copy and in the documents that cite them.
8. **Backend CI:** `backend-ci.yml` runs the tests a second time on the production database engine. When you take it, name your engine and version there, and add the job to the `needs` of a staging deploy. In a new `docker/smoke-image.sh`, write the command that tries your riskiest program after `probe=`, or `none`; until then it stops.
9. **Start of a session:** when you take `scripts/check-planning-entry.mjs`, take the "Requirements-driven activation" section of the template's `AGENTS.md` with it, and put the line that the script prints into `requirements.md`.
10. **Payments:** compare `docs/SECURITY.md` WH-03 and `docs/backend/TESTING.md` with the templates: one payment grants once, even when two different events describe it.
11. **Milestones:** when you take `scripts/check-delivery.mjs` again, write each status in `docs/DELIVERY.md` § 5 as "Reached", or "Not reached" with a note if you like, and give every reached one its evidence, the proof alone with no words beside it: a link named after what it opens, a number such as #12 or v1.0.0, the path of a file in that repository or a date as 2026-01-31. The table needs "Requirements agreed", "Production live" and three rows for each actor ("Buyer — UI approved", "— implemented", "— integration-tested"), each with exactly that name and a remark in a column of its own, and nothing is reached before what it builds on; the actors stand in the order of their turns. The three rows of an actor stand directly below each other, in that order: above "Production live", or below it for one who joined after the first release, whose work starts once production is live. Struck-through text counts as gone, a file that proves something lies inside the repository, and each column stands there once.
12. **API clients:** when you take `check-api-clients.mjs` again, the generator must write `openapi/openapi.json`, and every client you keep must hold every request of the inventory. Take a client your team does not use out of `generatedGlobs`. Every environment must give the address of every request, and the same path in each: an address is the host alone. The kit now ships the generator too (`templates/implementation/scripts/generate-api-clients.mjs`); keep your own if it passes. The check no longer writes into your files, so a generator of your own takes `--out <folder>` and writes there. The description names the type of every body as the clients send it, a request marked `webhook` goes out without cookies and sign-in (a path that speaks of a webhook says `true` or `false`), an example that does not fit the `schema` beside it is refused, and a file that the generator does not write leaves the folder; an environment of your own may stay.
13. **Hub history:** when you take `scripts/check-hub.mjs` again, take the `HUB_BASE` line and the `concurrency` block of the template's `ci.yml` with it, so that a push of several commits is read whole. The newest run report of a task that is IMPLEMENTED, in REVIEW or DONE must claim IMPLEMENTED and say what was checked and which criteria are met, and every row under "Done" in its `progress.md` is `[x]`; the newest review of a DONE task names what was read and the newest run report (`RUN-02`). Claim and verdict are one word, as in the template. Every field of a `STATUS.md` stands there once and says something, and a BLOCKED task names its blocker. A task finished before the upgrade passes as it is, and the gate's last line names it when its records say less; once its state, progress or records change, it is judged like any other. Then add a new record where an old one says less; never edit it.
14. **Prototype CI:** when you take `scripts/check-scope.mjs` again, take `scripts/workflow-steps.mjs` with it; a `project-ui/` with a `package.json` needs its lockfile, and workflows that install, test, lint and build it on every pull request or push, whichever of its files changed: a `paths` filter must let all of them through. The program that runs counts, so an `npm run` needs its script in that `package.json`.
15. **Sharing with the public factory:** copy the line of that name from the template's `docs/OWNER_STANDING.md` into yours and write the owner's answer there (SF-67).

### Added

- `templates/implementation/scripts/generate-api-clients.mjs`: the Insomnia export is as ready to run as the Postman collection. It stores the token of a login and sets the CSRF token, and its requests stand in the order of the inventory. Both packs were run against a strict test server, with newman and with Insomnia's own runner.
- Laws that came into force since the market packs were written. `markets/europe/README.md`: the online withdrawal function that shops owe EU consumers since 19 June 2026, the UK subscription rules of 1 January 2027, the dates of the Cyber Resilience Act and the new Product Liability Directive, what an online offer of goods must show, the new credit, platform-work and health-record rules, the resilience act for financial firms, and the end of duty-free small parcels (also in `markets/united-states/README.md`). `markets/gulf-gcc/README.md`: the UAE's child digital safety law and its e-invoicing dates. `markets/united-states/README.md`: the 48-hour removal of intimate images, and the dates of the children's privacy and age-signal rules. `markets/egypt/README.md`: the data-protection regulations and the end of their grace period.
- Release rules that changed, each at its guide. `07-judgment/mobile-release.md`: Android's developer verification, Apple's 27 SDKs from April 2027. `07-judgment/desktop-release.md`: 460 days for a signing certificate. `templates/docs/backend/DEPLOYMENT.md`: certificates that renew on their own, because their longest life falls to 100 and then 47 days. `07-judgment/seo-geo.md`: Google shows no FAQ results any more.
- `mcp/server.mjs` (SF-64): `factory_route_task` finds guides by the words people use ("add login", "write unit tests", "a REST API in Go") and says whether the match is strong or weak. `factory_get_guide` opens every guide, pack, template and script the guides link to (not CI files and the index itself), a folder through its README, and a single section on request. The server tells the client how to start, and that its tools only read. A clear task gets the one or two guides it needs and is no longer sent to `ARCHITECTURE.md` and the router first, about 10,000 tokens less. Stages of work bring the documents that `ARCHITECTURE.md` § 1 says to always read, taken from that table when the index is built, so the two cannot disagree. A task whose words speak of money, access or personal data brings the product's own `docs/SECURITY.md` and `docs/COMPLIANCE.md`, whatever else it is about; words can miss such a task, so every answer also says when to follow that row by meaning. A task given in a company role ("as a product manager, …") brings that role's card and playbook.
- `mcp/server.mjs` speaks MCP 2026-07-28, which has no handshake, beside the four versions that open with `initialize`. `07-judgment/api-design.md` says what that means for a product's own server.
- `scripts/list-stale-pins.mjs` also watches the MCP version that the kit's server speaks, and the runtimes, the database and the actions that its workflows use. `backend-ci.yml` moved to PHP 8.6 and PostgreSQL 19 with it. `07-judgment/api-clients.md` says why the hub stays on OpenAPI 3.1 while 3.2 is out.
- `DECISIONS.md` SF-67: an agent asks the owner once before it opens a pull request on the public factory. Until now the templates told it to do so without asking.
- `DECISIONS.md` SF-66: a source folder handed over for absorption is deleted only after a check that it is a copy; an original stays and the agent asks. `07-judgment/README.md` Rule § 5 is its home.
- `factory_route_task` and `route`: every answer now ends with `also_if`, the routes that the words of the task did not bring, each with the condition that makes it necessary. In a trial with 60 everyday requests that its rules had never seen, words alone brought the right route for 28; the agent knows what a task means, so it decides the rest, and a safeguard is never missing without a word.
- `templates/implementation/scripts/generate-api-clients.mjs`: writes the OpenAPI 3.1 file, the Postman collection and environment, the Insomnia export and the Apidog variables from one `inventory.json`, for cookie sessions, bearer tokens or no sign-in. Until now a product had to write this script itself. `templates/docs/api-clients/inventory.example.json` shows a cookie-session API, the README beside it explains every field, and the example files beside it are the script's own output (`openapi.template.yaml` is now `openapi.template.json`).
- `07-judgment/api-clients.md`: a table of which client can run which sign-in. The guide promised for Insomnia what only the Postman pack does.
- `ARCHITECTURE.md` § 1: a row for designing or changing a prototype screen, and the router follows it.
- `ARCHITECTURE.md` § 1 (SF-65): what an agent does when the kit has no guide for a subject. It says so, researches official sources, works by the same stages and gates, records what it learned, and proposes it upstream.
- `bin/cli.mjs`: `update --in-place` (or `update` alone) refreshes the kit in the repository you are in. `route "<task>"` prints the documents to open for a task, `mcp` starts the MCP server from npm, and `version` prints the version.
- `.github/workflows/ci.yml`: the commands, the npm package, seeding and updating are also tested on Windows with Node 20.12, the oldest version the kit supports (`package.json`).
- `scripts/check-content-integrity.mjs`: a file whose line breaks are written twice (CR CR LF) fails in the kit and warns in a product. Git treats such a file as binary and hides its changes from review.
- `templates/scripts/check-srs-owners.mjs`: every requirement names its owner. It reads tables as GitHub does; the shell line it replaces missed a row written without spaces or outer pipes.
- `scripts/check-seed.mjs` runs its independent parts side by side, and one alone by name.
- `scripts/check-cli.mjs`: more than 100 everyday tasks must reach their guide, tasks without a guide must say so, every linked document must open, and the CLI, the seeder and the index builder must refuse options they do not know.
- `scripts/check-structure.mjs`: `package.json` and the newest release in this file carry the same version.
- `07-judgment/codebase-health.md` (SF-63): which pattern to follow when the code shows several, a read-only audit that proves each finding and changes nothing, limits for a clean-up, and how to find the example behind a repeated mistake. `05-PROMPTS.md` § Audits has the ready request; `07-judgment/code-quality.md` and `08-IMPLEMENTATION-DAY.md` § Lesson capture link to it.
- `templates/project-ui/PRE-DELIVERY-UX.md` and `03-PROTOTYPE.md`: a box that scrolls on its own, down or sideways, takes keyboard focus, has a name and is never hidden from screen readers, with a unit test that checks it.
- `templates/implementation/github-actions/backend-ci.yml` and `frontend-ci.yml`: the secret scan of the whole history (until now a sentence in their README asked you to add it), a dependency audit, and a step that fails unless `.github/dependabot.yml` has a weekly entry for the repository's own packages that is not switched off and does not ignore every update.
- `templates/docs/backend/TESTING.md`, `templates/docs/frontend/TESTING.md`, `templates/docs/SECURITY.md` IV-03 and `06-LESSONS.md`: every sentence a screen or email says about a feature gets a test, every way in is tried the hard way, one test breaks every field and ID of every endpoint, text one person types shows as typed in another person's email or page, and a request that overlaps a password change never wins.
- `technologies/laravel/laravel-13/common-mistakes.md`: Markdown in mail, letter case in addresses on PostgreSQL, and expired signed links.
- `templates/docs/backend/TESTING.md`, `templates/docs/SECURITY.md` AU-05 and `06-LESSONS.md`: outside services tested switched off, waiting messages checked again when they leave, emails read as delivered, a deletion proved by searching for the data, and emailed links that change nothing until a button is pressed.
- `technologies/laravel/laravel-13/common-mistakes.md`: the framework's unqueued account emails, a reset request that treats known and unknown addresses alike when the queue fails, a queue for urgent links, late emails, new data in a queued class, and reset tokens after an account deletion.
- `languages/arabic/README.md`: direction marks for emails and other apps you do not control.
- `scripts/check-content-integrity.mjs`: the index of a `DECISIONS.md` lists every entry, and nothing else. After an update, a product whose index misses rows fails this gate; add the rows from the entries' headings.
- `templates/docs/frontend/TESTING.md` and `06-LESSONS.md`: a test holds the approved sentence for each promise about consent, personal data, deletion, refunds and prices, in every language. `07-judgment/languages.md`: these sentences are read in every language side by side, against the rule.
- `templates/implementation/docker/entrypoint.sh`, with its proof in `smoke-image.sh`, `templates/docs/DOCKER.md` and `06-LESSONS.md`: the application refuses to start on packages from another lock file.
- `templates/docs/jira/current-actor/README.md`: the columns of `backlog.csv` with an example, how to import it so that Stories stay under their Epics, and the format of the two JSON files. `01-STEPS.md` step 22 writes the pack; until now an agent had to guess all of it.

### Fixed

- `markets/india/README.md` and the freelance pack on gambling payments called online games with stakes a matter for each state. A national law bans them, their advertising and their payments since 1 May 2026, and both say so now. The pack also has the dates of the data-protection rules, and `07-judgment/payment-gateways.md` the limits of the 2026 e-mandate framework.
- `bin/cli.mjs` and `scripts/seed.mjs` ignored an unknown option and ran for real: `init <dir> --dryrun` seeded, `update <dir> --dryrun` replaced the kit, and `init --harness cursor <dir>` seeded a folder named `cursor`. They now stop and change nothing.
- `mcp/server.mjs`: `factory_check_gate` returned the opening lines of six stage files as if they were a gate, and left the Definition of Done out of stage 04. It returns the real criteria, or says that the document is a reference.
- **Privacy:** `scripts/seed.mjs` copied every file beside the kit into the new product, a local `.env` included. It now copies only the files on the kit's own list (`scripts/kit-files.txt`, which the package ships and a gate keeps exact). The list carries the number of files and a fingerprint of each, so a list that was cut short is refused, and so is one that names a key, a log or a `.env` file. `init --in-place` stops and moves nothing when a file of yours lies inside a kit folder.
- **Release safety:** `.github/workflows/publish-npm.yml` could publish from a branch when started by hand. It now publishes only from the tag that matches `package.json`, on a commit of `main`.
- `mcp/server.mjs`: a link inside the kit that leads out of it is refused, and `factory_check_gate` refuses a stage that does not exist and says which track each check belongs to.
- `templates/implementation/scripts/prove-test.mjs` called a test proven when it only failed to load. It now needs a failed assertion in the runner's own words; `--expect` can only ask for more, and a crash or a missing file is not one. The assertion must be the changed test's own: one that the passing run prints too, or that fails without the changed test as well, proves nothing, and the verdict quotes the one it counts. On Windows it changed arguments such as `login|refund`, and gave files back with other line endings. Both arrive unchanged now, and no patch file stays behind. `--self-test` runs 44 real runner outputs through it.
- `templates/scripts/check-delivery.mjs` missed "the current actor is Buyer" and a name behind the link to the progress table. It also read only nine of the instruction files; it now reads those of every agent.
- `templates/docs/SECURITY.md`, `templates/docs/COMPLIANCE.md`, `07-judgment/payments.md` and `payment-gateways.md`: one rule for card entry. The provider's hosted page is the default, and embedded fields need a recorded decision.
- `scripts/release-npm.mjs` asked for a changelog that its own gate and `npm version` refuse, and pushed every local tag. It now raises the version, runs the gates, makes one commit and pushes that commit with that one tag.
- `templates/implementation/scripts/review-failover.test.mjs` failed once installed in a repository's `scripts/` folder.
- **Production deploys:** `templates/implementation/github-actions/deploy-production.yml` ran from any branch and called the host before it read its own settings. It now needs `main`, a green CI run of that commit and complete settings first, and tells the host which commit to deploy, so a newer one that nobody checked cannot ship in its place. Both deploy workflows took the commit anywhere in the health answer for success; they now need HTTP 200, a healthy status and the running commit itself.
- **Staging deploys:** `ci-with-staging-deploy.yml` waited for the tests but not for the image check, checked its settings too late, and left the host to pick the commit. Both CI templates now cancel older runs on pull requests only, because a run on `main` may be deploying.
- `templates/implementation/docker/entrypoint.sh` guarded `php artisan` only. It now stops every command on foreign packages except the `composer` commands that repair them and an open shell. A shell that is given something to run (`sh -c "php artisan …"`) and `composer run` are stopped too; `smoke-image.sh` proves it.
- `bin/cli.mjs` `doctor` called a product healthy that had lost `docs/SECURITY.md` or did not ignore `.env`. It now checks every document the product's CI requires, and asks git about `.env`, one that git already tracks included, and says so when it has no git to ask. It finds a missing script that the product's CI runs, and names the files of the vendored kit that were changed or lost, its file list included. It only reads the folder: before, it ran two scripts that lay in it. A folder in a document's place does not count.
- `scripts/seed.mjs` replaced a complete kit with an incomplete copy and called it an update. It now refuses a copy with missing files and leaves the installed kit alone. It also deleted a file of yours that lay inside the kit folder: it now moves such files to a folder of their own beside the kit (`.software-factory-all-in-one.kept-…/yours`) and says so, a `node_modules` folder, links, copies of kit files under a name of your own and kit files you had changed included. It compares the installed kit with the fingerprints of everything ever published, each at its place (`scripts/published-files.txt`), so neither a name nor a content alone proves that a file is the kit's. Your change inside a kit file is kept there too, also when you rebuilt the kit's own list after it, and `doctor` names it. Git ignores the folder with your files, so a log or a key that it did not see before the update stays unseen. It does not touch a kit folder that is a git repository of its own or that no seeded product surrounds. A file you committed inside a kit folder stops `init --in-place` like any other file of yours.
- Two updates of one product at the same moment could take the kit folder from each other. The second one now stops, says so and changes nothing, and Ctrl-C lets a running update finish instead of leaving half a kit.
- `init --in-place` ran whatever `scripts/seed.mjs` the folder held. It now uses the kit's own seeder, which first checks that the folder is a clone of the template, and puts everything back when a step fails.
- `templates/docs/AGENT_START.md` did not send agents to `docs/OWNER_STANDING.md`, and that file fixed the reply language to English whatever the product chose. `scripts/check-agents.mjs` checks both.
- `templates/README.md` asked for the current and the next actor, a second home beside `docs/DELIVERY.md` § 5. It now lists the actors in no order. `templates/requirements.md`, `business-domains/README.md` and the showcase still made an integration test hold back the next actor; the owner sets its time (`02-DELIVERY.md`).
- `templates/scripts/check-scope.mjs` missed an application more than four folders deep, one with only a `package.json`, one in a folder called `project-ui` elsewhere, and every Python, Flutter, .NET, Swift, Deno and Elixir project. `check-srs-owners.mjs` missed a requirement cut down to its ID, or whose ID is a link with emphasis in it.
- `check-delivery.mjs`, `check-planning-entry.mjs`, `check-agents.mjs` and `verify-codex-cli.mjs` of the template accepted a setting that only a comment or another key mentioned. They read the setting itself.
- `bin/cli.mjs` `doctor` could start a `git.exe` that lay in the folder it examines (Windows looks there first), or a program that the repository's git settings name. It can do neither now.
- `templates/implementation/scripts/review-failover.mjs` ignored an option it did not know (`--dryrun` reviewed for real), wrote a stray number into redacted text, and turned a passed review into a blocked one when its result came as a single object.
- `templates/implementation/scripts/prove-test.mjs` took the log line of a crashed Go test, or an error that only quotes the word AssertionError, for a failed assertion, and did not know most failures of testify.
- `templates/implementation/scripts/check-api-clients.mjs` asked for a `Content-Type` that Postman must write itself on a file upload.
- `templates/implementation/docker/entrypoint.sh` still refused the application after `composer install` had repaired the packages. It does not take packages for its own that Composer was told to install elsewhere.
- The weekly-update check of `backend-ci.yml` and `frontend-ci.yml` accepted an update file whose `allow` list names one package only.
- `templates/implementation/scripts/check-api-clients.mjs` called the packs current when the generator wrote nothing or left a request out, and wanted a `Content-Type` that Postman writes itself for a URL-encoded form. `backend-ci.yml` skipped that check once the inventory was gone.
- `templates/scripts/check-srs-owners.mjs` missed a requirement whose ID stands in another column than the first. `check-delivery.mjs` accepted a reached milestone without evidence. `check-agents.mjs` missed a second reply language behind "respond", "answer" or "use".
- `templates/scripts/check-hub.mjs` accepted a `DONE` task without a run report or an approving review, two tasks with one number, and two rows for one task.
- `templates/scripts/check-hub.mjs` compared a push to `main` only with the commit before its last one, so a review edited earlier in the same push went unseen; `ci.yml` now says where the push started and lets no newer push cancel the check.
- `templates/scripts/check-delivery.mjs` accepted production live before anything was implemented, a table without an actor, a second "Production live" row, and any words as evidence. It now reads the table as GitHub shows it, and evidence is the proof alone.
- `templates/implementation/scripts/check-api-clients.mjs` refused the kit's own Postman example, accepted a request whose address no environment gives, and took any request with `/webhooks/` in its query for a webhook. It also overlooked a collection that nobody generates any more, a body whose type is not the one of the description, a webhook that takes the session or a sign-in along, and a path such as `/api/%2e%2e/x`, which every client changes.
- `doctor` listed double braces of other tools and of the product's own mail texts as "not written yet".
- `doctor` stayed quiet when no workflow ran the product's gates or their step was switched off, and trusted ignore rules that only one computer has (`.git/info/exclude`).
- `factory_check_gate` left out the loop of `02-DELIVERY.md`, the principles of `09-CI-CD.md` and most of `08-IMPLEMENTATION-DAY.md`. Each stage now names its sections, and a missing one is an error.
- `check-lessons.mjs` accepted a mistake record whose sections were empty, and `check-planning-entry.mjs` called an untouched template a document that is present.
- `backend-ci.yml` skipped an image file outside `docker/Dockerfile` without a word, and `smoke-image.sh` said that the riskiest program works while that check was a comment.
- `check-hub.mjs` refused a record that came with an ordinary merge, and missed one that was added and deleted within the first push. It took a quoted verdict for the verdict, and read a state, a task row or a verdict out of a comment or code block that was never closed.
- `check-api-clients.mjs` overwrote changes in the generated files before it reported them, and took files with Windows line ends for stale.
- `review-failover.yml` loaded its review plugin from whatever the marketplace held that day, beside the sign-in token. It is now one fixed commit.
- `check-srs-owners.mjs` took an owner that is struck through (with `~~` or a tag such as `<del>`) for an owner, and missed two IDs in one cell. `check-hub.mjs` counted struck-through words of a record as well, and a field that says only "none yet".
- `mcp/server.mjs` answered a call without a task as if no guide matched, and an unknown tool as a result of that tool. Both are errors that say what is missing.
- `factory_route_task` took "change the color of the checkout button" for a change of payments, "change the text on the login page" for one of access, and "fix a typo and deploy" for a spelling fix. It sent "add a search bar" nowhere, and "add a refund button" missed the guides for building.
- The router answered plain wishes ("add a wishlist", "can you let customers export their orders") as if it knew no route, sent an estimate through the whole implementation day, and took words that stand in dozens of titles ("pack", "judgment") for a match. It now also knows more everyday names, among them ranking on Google, a chat bot, a 500 error and a declined card.
- Settings of the user's own git broke two scripts: `prove-test.mjs` could not take a fix back under `diff.external`, `diff.noprefix` or coloured output, nor a renamed file at all, and the self-tests failed where commits are signed or global hooks run. Started from a git hook, those tests can no longer reach the repository of that hook.
- A new product's start page listed seven of the eleven checks its CI runs, so work that was called done could still fail there. It lists all of them, and the structure check compares the two.
- `01-STEPS.md` step 7, its prompt and its lesson told every product to price in US dollars only, which the packs of Egypt, the Gulf and India name as a mistake. Now a price stands in the currency that the market's pack names, the buyer pays exactly what was shown, and each price has a review date.
- `templates/docs/API_CONTRACT.md` listed error codes without saying what an error looks like, and had no rule for lists, repeated requests, lost updates, input limits or caching, although `07-judgment/api-design.md` says to pin them there. It has them now, and `templates/docs/SRS.md` has a response-time and a recovery target.
- `05-PROMPTS.md`: the prompt for the start of a chat made the agent read the whole kit and all documents, against `ARCHITECTURE.md` § 1. It now loads the task's own row. The day prompt no longer repeats the pipeline that it names, and three prompts that would have edited the read-only kit are gone.
- `08-IMPLEMENTATION-DAY.md` listed four duties, such as running the golden set after a prompt change, under "Pause only when". They stand on their own now, so no agent stops for them.
- Four pages sent the agent to a section that does not exist. The structure check now compares every "`file.md` § Heading" with the headings of that file.
- The task hub contradicted itself in five places: who may write a verdict, who starts a run, when a Worker stops, when it may edit planning files, and a report section the protocol asks for and the template lacked.
- `doctor` and `init` did not recognise a product's Claude Code file, took another tool's folder for Trae's, and did not know Tongyi Lingma and OpenCode.
- `check-hub.mjs` reads a task title or step that holds an escaped `\|`.
- The checks a planning repository gets no longer raise false alarms in GitHub's code scanning: a removed HTML comment leaves a space, so what stood around it never joins.
- The section of 2.31.0 had been lost from this file, and the pages of four releases on GitHub showed garbage: `>` in Windows PowerShell writes UTF-16. `scripts/release-notes.mjs` now writes the file itself, and the structure check misses no section that has a link.
- `README.md` and `llms.txt` did not name the India market pack, and 14 rows of the coverage atlas lacked their last cell. Two checks see both.
- `templates/implementation/scripts/review-failover.mjs` did not black out GitHub's current workflow tokens (`ghs_<app id>_<JWT>`) in what it logs and posts, and `finalize-fallback` took a missing exit code for success. The option `blockSeverities`, which never had an effect, is gone: every finding blocks, as before.
- `templates/implementation/github-actions/review-failover.yml` took a text of several lines for a commit when one of the lines was one.
- The README and `00-USAGE.md` did not say that the commands need Node.js 20.12 or newer and Git.
- `check-forever-generic.mjs` skipped a file that it could not read, every text saved as UTF-16 and any folder called `dist`, and knew only older shapes of keys. It now stops at an unreadable file, reads the rest, and also knows npm, AWS, Google, Stripe and newer AI provider keys, private key blocks, more mailbox providers and macOS and Linux user paths. `check-content-integrity.mjs` reports a text file that is not UTF-8 instead of skipping it.
- `check-hub.mjs` read nothing of a history whose list of files is longer than one megabyte, and passed: a deleted review in it went unseen. It reads the whole list now, and a git command that fails stops the check.
- `check-hub.mjs` accepted an empty run report, a finished task with open rows, and a wrong task number in `TASKS.md`. The product's `.gitignore` left key files open and hid `.env.example`.
- "I want to build a dog walking app" did not reach the planning steps.
- `templates/scripts/check-planning-entry.mjs` refused an idea of one sentence, although `00-USAGE.md` says that an incomplete one is fine. Only a file without words fails now.
- `templates/implementation/docker/smoke-image.sh` said that an image holds no secrets after it had looked for `.env` alone. It now also finds `.env.production`, key files, `auth.json` and `.npmrc`, and says what it looked for.
- `scripts/release-npm.mjs` left a release without its page on GitHub and did not say so. Its last lines are now the two commands that create it.
- The router answered a spelling mistake on a payment page with the whole security reading, and brought unrelated guides because of words such as "core", "help" and "writes".
- `doctor` called a product healthy that had lost its CI workflow, a Codex hook or a file of the execution hub, or whose `.gitignore` left `.env.production` open. A test now removes every file outside `required-files.txt` and expects the product's gates to pass.
- `factory_check_gate` left the planning, backend, frontend and delivery requirements out of stage 09.
- The router called an ordinary search box an SEO task. Words that every application uses no longer make a match, and a weak answer brings at most three guesses. A tool named in a task ("Grok", "Copilot") brings its page. The test against agent pages in ordinary tasks compared a list with half a path, so it could never fail.
- `ARCHITECTURE.md` § 1 said to pick one route, while money and access rules join any other. It now says so, as the router does.
- `09-CI-CD.md` and the planning `ci.yml` started the prototype's CI steps with a folder that exists from day one. They start with its `package.json` and lockfile, and `scripts/check-scope.mjs` fails while a prototype that runs has no step in any workflow.
- Eight links showed another path than the one they open. `check-content-integrity.mjs` now refuses that in the kit.
- The kit's own tests say when git or npm is missing, instead of blaming the code under test.
- `bin/cli.mjs` `init --harness=<slug>` took any word and did nothing with it. It now names the page of that tool, and refuses one the kit has no page for.
- An agent reread the whole planning method at the start of every session of a planned product. `scripts/check-planning-entry.mjs` now says whether `my-project-requirements.md` changed since `requirements.md` was reconciled with it, and when it did not, the agent starts with your task.
- `templates/.github/workflows/ci.yml` left the repository token on the runner's disk. The structure gate now refuses that in every workflow of the kit.
- `09-CI-CD.md` and `backend-ci.yml` tested on SQLite only, against the kit's own lesson and testing guide. The new job also proves that the tests really used the production engine.
- The day pipeline asked for one pull request whatever the day held, against the kit's own sizing rule; separate outcomes now get one each at closeout. Four documents told every implementer never to commit, also in hub mode, where the Worker commits each row.
- The hub's rules left an owner with one tool, or with every Worker's quota used up, without a way on. The Engineer may now take the Worker seat with the owner's go-ahead, and somebody else reviews.
- The backend CI's production-database job says what to do while no test uses the database, as in a new Laravel project. The kit's own CI has room for a slow Windows runner.
- **Privacy:** `seed.mjs` refuses a kit whose own files were changed, because text written into a template would travel into every new product. `factory_get_guide` opens and lists only the kit's own files, not one that somebody keeps beside them.
- `templates/implementation/scripts/prove-test.mjs` took any message of a failing Go test, such as "database unavailable", for a failed assertion. It now needs a comparison of two values.
- `doctor` missed files that only a gate of the product asks for. The product now has one list, `templates/scripts/required-files.txt`, which `check-agents.mjs` and `doctor` read; the loop in `ci.yml` is gone.
- `check-delivery.mjs` accepted a `docs/DELIVERY.md` without its progress table, the one home of the actor in focus. `check-agents.mjs` accepted "Hindi or English" where `AGENTS.md` says Hindi.
- The router sent a defect in a mockup to the whole implementation day, and any task that named the planning repository to five planning documents. `also_if` now names the two prototype routes as well.
- `07-judgment/realtime.md` left out the `Origin` check of a WebSocket handshake; `07-judgment/database-engineering.md` stored future appointments as UTC instants, which move when a country changes its clock rules; `07-judgment/booking.md` did not say what happens to money captured after a hold has expired.
- `review-failover.mjs` gave up when Windows refused a lock name that was still being deleted. It now waits for it until the deadline, and a timeout names its cause.
- The kit's own tests retry a cleanup that Windows refuses for a moment, and a failing test shows the end of its output, where a test runner names the failure.
- The seeded `AGENTS.md` told an agent to do only what was asked and also to repair whatever it met. Repairs now stay inside what the task touches; anything else is recorded for the owner. Breach-notice duties per market have one home, `docs/COMPLIANCE.md` PD-04.
- `check-delivery.mjs` failed while an agent kept a second checkout under `.claude/worktrees/`.
- `factory_check_gate` left the secret scan and the foundations of the first production release out of stage 09.
- `scripts/check-structure.mjs` wrote a test folder into the kit, which could fail another gate that ran at the same time.
- `templates/.github/workflows/ci.yml` called gitleaks by a command that it has deprecated since v8.19.
- `09-CI-CD.md` called the dependency audit and the secret scan optional, against the templates and the testing guides. Both are merge gates.
- A misspelled option of `check-originality.mjs`, `check-content-integrity.mjs`, `check-lessons.mjs`, `list-stale-pins.mjs` or `check-hub.mjs` was ignored, so `--agianst` reported a comparison that never ran. Each now stops.
- `init` into a path that is a file ended in a stack trace, and a seed that failed halfway left its files behind. It now says what is wrong and takes back what it wrote.
- `07-judgment/payments.md`, `templates/docs/SECURITY.md` WH-03 and `templates/docs/backend/TESTING.md`: a grant is keyed to the payment, not only to the event, because a provider can send two events for one payment.
- `mcp/server.mjs` cut a long file off with no way to read the rest. `factory_get_guide` now gives a file or a section in parts, each naming the `from_line` of the next.
- `npm test`, `npm publish` and `.github/workflows/publish-npm.yml` ran fewer gates than CI. All three now run `scripts/verify.mjs`, which runs every gate.
- `templates/LICENSE.template` pointed to a notices file that a new product does not have.
- `CONTRIBUTING.md` § Releasing wrote the release notes into the package folder, where npm would have shipped them.
- `bin/cli.mjs` `doctor` looked for placeholders in two files. It now reads every product document and names each place.
- `01-STEPS.md` step 24 and `templates/docs/DELIVERY.md`: they put the integration test before the next actor, against `02-DELIVERY.md`. All three now say that the owner sets its time and that it never holds back the next actor.
- `technologies/laravel/` and `technologies/php-laravel-compositions.md`: Laravel 13 supports PHP 8.6.
- `scripts/seed.mjs --update` on Windows: a folder in use for a moment is tried again, and one that stays in use gives a clear message instead of a stack trace.
- `07-judgment/competitor-recon.md`, `templates/docs/competitor-recon.md` and `review-failover.test.mjs` had their line breaks written twice.
- `scripts/release-npm.mjs` could not start npm on Windows and stopped without a word. It works there, and refuses a version that has no notes in this file.
- `docs/STUDIO_ORG.md` was filled by no step, and `00-USAGE.md` gave it to the person, whose only input is the requirements file. The agent fills it in `01-STEPS.md` step 5.
- `07-judgment/` cited a personal site, two blogs, a vendor's marketing guide and two vendor articles, against SF-37. Primary sources stand there now (Anthropic, Google, NIST). Ten guides did not say when their sources were read; they do now, with each licence, and `scripts/check-structure.mjs` asks for the date.
- `templates/docs/TESTSPRITE.md` and both owners' guidelines used commands that the tool no longer has and named upload files the kit never shipped. The setup is now the current command line, step by step, and the tests are planned from the documents a product already has.
- The search checklists asked for a `robots.txt` that matches the allow-list, which hides a private page's `noindex` from the crawler, and called JSON-LD as a script's text child safe, which React 18 breaks. Both say what works now, and how to prove it on the served page.
- `06-LESSONS.md` said that npm never publishes a `.gitignore`. It leaves out the nested ones and renames the root one on install.

### Changed

- `templates/docs/SECURITY.md` SC-03 and `06-LESSONS.md`: update alerts alone are not enough, because they can learn of an advisory weeks late.
- `03-PROTOTYPE.md` and `06-LESSONS.md`: the screen audit covers every screen a batch touched, or all of them when a shared component changed, never a sample; a false alarm is fixed the day it appears.
- `templates/docs/SECURITY.md` AU-03: timing and failures reveal an account as well as words do. `07-judgment/integration-engineering.md`: attempts minutes apart, and one test with the partner unreachable.
- `technologies/dart/`: Dart 3.14.5 of 2026-12-22, a hardening release. `technologies/sveltekit/`: SvelteKit 3.7.0 of 2026-12-22, with no breaking change.
- `07-judgment/verification-engineering.md` § Fail closed: a quoted result comes from this run, and the state of something others change is read again right before it is written down.
- `scripts/check-content-integrity.mjs`: tables and code blocks inside list items are read as GitHub reads them. Files that git ignores are skipped, and a link to one, or to a folder that holds nothing else, is broken. A broken table or link in a saved hub review or evidence file only warns, because nobody may edit it; a tool's pasted view of a file still fails. `--artifacts-only` now prints every fault that it lets pass.
- `DECISIONS.md`: the index lists every decision again (SF-17 to SF-62 were missing).
- `scripts/check-content-integrity.mjs`: a table or link shown as code inside a list item is skipped, an ignored folder that is a repository of its own is ignored whole, and a decision index may be indented, linked or written without outer pipes.
- `templates/scripts/check-delivery.mjs`: a line such as "Actor in focus: Buyer" fails too, and only the progress section may name an actor, not a top-level section after it.
- `templates/implementation/github-actions/backend-ci.yml` and `frontend-ci.yml`: the weekly update file may name the root folder with `directories` as well as `directory`.
- `templates/docs/backend/TESTING.md`: the malformed-input sweep calls each endpoint as the caller it is for, signed out included, and an email is checked for a date, a count or a name only where it shows one. `templates/project-ui/PRE-DELIVERY-UX.md`: only a decorative picture is hidden from screen readers.
- `templates/docs/`: paths to implementation templates start at the kit's folder, where a seeded product has them.
- `templates/`: seven files of a new product (`README.md`, `codex/config.toml`, `codex/scripts/session-start.mjs`, `docs/AGENT_START.md`, `PRD.md`, `SRS.md` and `STUDIO_ORG.md`) no longer name the actor in focus; they link to `docs/DELIVERY.md` § 5 Progress. `templates/scripts/check-delivery.mjs` fails a file that names it again anywhere but in that table, and `scripts/check-seed.mjs` tries this on a product in use. The table says who is in focus: the first actor that is not implemented yet. `02-DELIVERY.md` records the choice of the first actor there too, and no longer in `requirements.md`. Lesson in `06-LESSONS.md`.

## [2.55.0] - 2026-12-22

### Added

- `07-judgment/explanatory-figures.md`: when a diagram, illustration or interactive explainer is worth making, the cheapest form that works, how to design it around one true claim, its motion and accessibility rules, and how to step through a transition frame by frame. Wired into the router and the UX/UI designer role.
- `07-judgment/verification-engineering.md`: a check reads the artifact itself, not a description that can shrink until it passes.
- `templates/project-ui/PRE-DELIVERY-UX.md`: automatic motion over five seconds needs a visible pause control; one name and one color per status; a "needs you" count holds only what the person can act on.
- `07-judgment/software-factory.md`: what belongs in the owner's queue and how each entry is written; every change to the factory carries a prediction, a sample size and a verdict.
- `07-judgment/verification-engineering.md` § Calibrate: faults hidden from earlier layers, kinds of fault to plant, inconclusive timings, and defects the change did not cause.
- `07-judgment/adversarial-pr-review.md`: how an agent decides a merge, fact by fact, and how review rounds converge.
- `07-judgment/human-code-review.md` § Look at what the diff does not show: the other side of each kind of change, and why two copies that must agree are a finding.
- `07-judgment/diff-guards.md`: a request for a test names the regression it prevents; wording is not pinned. `07-judgment/change-sizing.md`: when to split work, and detailing only the next piece.
- `07-judgment/ai-engineering.md`: typed fields between steps, and calibrating an AI judge on both agreement and catch rate. `code-quality/error-handling/`: no retry decisions from error wording.
- `07-judgment/software-factory.md` rule 12: five outcomes for a defect found beside the work. `07-judgment/delegation.md`: agents on a shared machine stop only what they started.
- `scripts/list-stale-pins.mjs`: compares every pinned technology version with its official registry. Run it before a release; its offline self-test is part of `check-cli.mjs`. `07-judgment/playbook-freshness.md` § When a pack is behind says what to do with the result.
- New version slices: `kotlin-2.5/`, `kmp-2.5/` and `react-native-0.89/`. The previous slices stay, marked with who should still use them.
- `07-judgment/incident-response.md`: monitoring never breaks what it watches. `07-judgment/database-engineering.md`: timestamped migration names, merged migrations never edited. `07-judgment/delegation.md`: a suspected cause is labelled unproven.

### Changed

- Technology packs moved to the official releases of 2026-12-22: Alpine.js 3.17.6, Android (Compose BOM 2026.12.00, AGP 9.4.1), Angular 22.3.4, Django 6.1.4, Electron 45.8.2, FastAPI 0.168.4, Flutter 3.50.4, Go 1.27.5, Kotlin 2.5.0, Next.js 16.5.3, Node.js 26.15.1, Python 3.15.3, Rust 1.100.1, Spring Boot 4.2.1, SvelteKit 3.6.0, Swift 6.4.4, Symfony 8.2.2, Tauri 2.13.1, TypeScript 7.1.2 and Vue 3.5.48. Each move carries the new features worth using and the behaviour changes that can break an upgrade.
- **If you link to a slice folder:** `typescript-7.0/` is now `typescript-7.1/`, and `fastapi-0.165/` is now `fastapi-0.168/`.
- Agent packs: Cursor is now Grok Build and Windsurf is now Devin Desktop; both keep reading the project files you already have. Gemini CLI now serves organization accounts only, and personal Google accounts use Antigravity. On npm, OpenCode 2 is `@opencode/cli`; the old package name still installs version 1.
- `markets/europe/`: the AI Act ban on "nudification" tools, in force since 2 December 2026, and the new dates for high-risk rules. `markets/egypt/` and `markets/gulf-gcc/` use the 2027 country reports.
- `technologies/dotnet/`: .NET 10 and .NET 11 lose support on the same day, so support length is no longer a reason to choose between them.

### Fixed

- `mcp/server.mjs`: a technology is found by its product name ("ASP.NET Core") as well as its folder name, and the verb in "how to react to an incident" no longer opens the React pack.
- Eight dead links to MDN, Azure and Filament pages, and official pages that moved to a new address (Inertia.js, OWASP, Kotlin Multiplatform, Codex).
- `scripts/build-manifest.mjs`: the wording of the router rows in `07-judgment/README.md` never reached task routing, because the parser did not accept links. All rows are read now, filler words are dropped, a guide without a readable row fails the build, and "readme" no longer matches every pack.
- `mcp/server.mjs`: a technology named in the task ranks above everyday words, so its pack is no longer pushed out of the answer. `scripts/check-cli.mjs` checks every technology pack except Go, whose name is also a verb.

## [2.54.0] - 2026-12-21

### Added

- `06-LESSONS.md`: "A per-period limit is only proven by crossing the period". The seeded backend `TESTING.md` gains the matching test rule.
- `06-LESSONS.md`: "Matching catalogs do not prove the keys exist". `07-judgment/languages.md` now checks the keys the code requests as well as the catalogs.
- `06-LESSONS.md`: "An allowed empty answer becomes the only answer". `07-judgment/ai-engineering.md` requires an entry per input item, and a live check fails on an empty result.
- `06-LESSONS.md`: "An unknown flag must never mean go", for scripts that publish, delete or deploy.

### Fixed

- `scripts/release-npm.mjs` refuses extra arguments and npm's own `--dry-run`. Both used to release for real. `check-cli.mjs` covers it.

## [2.53.0] - 2026-12-21

### Added

- [SF-62](DECISIONS.md#sf-62-ideas-come-in-expression-stays-original-and-a-gate-proves-it): `scripts/check-originality.mjs` runs in CI and fails on third-party licence notices, credits that say outside text was copied or adapted, and assets without provenance. `--against <folders>` catches verbatim sentences from a source being absorbed. CONTRIBUTING gains licence classes and intake steps.
- `06-LESSONS.md`: "Absorbed text is rewritten, and a gate proves it before publishing" ([SF-62](DECISIONS.md#sf-62-ideas-come-in-expression-stays-original-and-a-gate-proves-it)).

### Changed

- Show how to test a rule across tasks with independent scenarios, verify fresh evidence for each result and recover stalled work without duplicating side effects.
- Calibrate running-app checks (revision binding, baseline / fault / wrong-revision runs, per-layer planted defects) and fail closed on empty answers, unwired checks and borrowed defaults.
- Let agents propose and build against undecided product values while the merge is held, stop on irreversible decisions, make holds states rather than comments, protect governance paths and handle hosting plans without branch protection. Seed the scope register with won-forever rows the owner strikes.
- Design CLI and MCP tools for AI agents by measured cost to a valid result: familiar notation, transcript-driven aliases, a CI token budget, silent-when-clean feedback and automatic rollback. Test documented examples against the published package, measure a new check's false positives before it gates and use differential oracles for rewrites.

### Fixed

- The seeded `templates/cursor-rules/ponytail.mdc` repeated an MIT project's wording without its licence notice; it is rewritten in original words with every rule kept. Products that seeded it can copy the new file. The design hill-climb scoring scale and reply shape are reworded independently of their source.
- `check-originality.mjs`: catches copies inside blockquotes, credits written as reference links, upper-case `.SVG` assets and new notices in allowlisted files (the allowlist now holds complete lines). It fails on unreadable or missing folders and accepts a source folder placed inside the kit.
- `templates/cursor-rules/ponytail.mdc`: rewritten in an independent structure as well as independent words; every rule kept.
- Guides: agent tools return the data that was asked for and contain irreversible effects instead of promising rollback (`cli-tools.md`); checksums, not version strings, prove the tested artifact (`library-publishing.md`); design stays ask-first (`software-factory.md` rule 11); tested empty states and valid empty settings are allowed (`verification-engineering.md`); a product-aware originality command (`07-judgment/README.md` rule 6); no quotes from CC BY, unlicensed or paid sources (`CONTRIBUTING.md`).

## [2.52.1] - 2026-12-19

### Changed

- Clarify how to resolve ambiguous terms, track dependent decisions across sessions and hand off testable work.
- Add examples for intermittent failure diagnosis, behavior-driven test selection, evaluating layers and reviewing requirements separately from engineering standards. Exercise both planning and debugging routes in CLI checks.

## [2.52.0] - 2026-12-19

### Added

- Updated Dart and Flutter stable versions, strict analysis, adaptive layouts, lifecycle tests and Firebase failure cases. Added cross-platform mobile selection and Kotlin Multiplatform migration checks.
- [FlutterFire delivery checks](technologies/flutter/best-practices.md#6-flutterfire) cover platform gaps, guest upgrades, Firestore access and media limits, messaging and Hosting. The Flutter pack also covers painted interfaces and release evidence.

## [2.51.2] - 2026-12-18

### Fixed

- Align seeded Git safety rules with [SF-45](DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done) and [SF-46](DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean). The structure check tests removal of each safeguard, including the requirement that all work has landed, and either decision link. Existing products can copy the corrected Git safety and cleanup rules from `templates/AGENTS.template.md` and `templates/docs/OWNER_STANDING.md`. Updating the vendored kit leaves product files untouched.

## [2.51.1] - 2026-12-18

### Fixed

- Correct the obsolete removal date for `check-playbook-freshness.mjs`. The alias still runs `check-structure.mjs` (SF-16).
- Refresh the backend workflow pin to [setup-php 2.41.0](https://github.com/shivammathur/setup-php/releases/tag/2.41.0) and align prototype and CI commands on [Impeccable 4.13.16](https://www.npmjs.com/package/impeccable/v/4.13.16) (stable releases checked 2026-12-18).
- Distinguish optional planning work from files required by seeded CI. Keep the full required list intact.
- Run seeded checks in all four product states, including the hub self-test, hub validation and SRS owner check. Verify required paths are files and run the vendored integrity script.
- Reject nested seed targets whose names start with two dots. Only an actual parent directory component crosses the kit boundary.
- Protect unrelated files and directories at the vendored path from `seed.mjs --update`. The seed smoke test checks both refusal and a valid refresh.

## [2.51.0] - 2026-12-18

### Added

- Engineer rotation ([SF-61](DECISIONS.md#sf-61-the-engineer-is-a-role-that-can-rotate-between-ai-tools)): `templates/engineering-execution-hub/HANDOVER.md` holds the live state for the next Engineer. The hub README and the Engineer protocol template read it at startup, update it at the end of every session, and hand it over when the owner moves the Engineer role to another AI tool. `07-judgment/delegation.md` § Durable hub mode teaches the rotation: the role is assigned by the owner, nothing lasting stays in one tool's private memory, and one tool-neutral handbook is pointed to from every installed tool's global instructions.

## [2.50.0] - 2026-12-16

### Added

- Lessons (Frontend E2E): retries must not hide flaky tests (`failOnFlakyTests` on CI; a flake fix needs a named root cause and repeated full-suite runs with flakes fatal), and axe's one-shot `document-title` rule races client-side navigations (one shared helper keeps every rule on and re-runs only a `document-title` failure after a web-first title wait).
- `07-judgment/playwright-e2e.md`: matching Adopt rows (sourced from playwright.dev, checked 2026-12-16), a Forbid row and two checklist items; `templates/docs/frontend/TESTING.md` names both in the suggested layout.

## [2.49.1] - 2026-12-16

### Fixed

- Coverage atlas: `coverage/README.md` listed the technologies domain at 89% over "~28" rows, but `06-technologies.md` states ~88% and its 88 started packs average 88.1%; the row now reads 89 rows at 88%. The craft-home overall (equal weight of the domains 01–06 averages) is therefore ~89%, not ~90%, in `coverage/README.md`, `coverage/07-software-surfaces.md` and the kit `README.md` (badge and two summary lines).

### Added

- `check-structure.mjs`: each atlas domain cell must equal the average its domain file states (several sub-averages: their rounded mean), and the craft-home overall, with its four copies in the atlas and the kit README, must equal the rounded mean of those cells.

## [2.49.0] - 2026-12-16

### Fixed

- **The MCP server now works with real MCP clients.** It framed messages with `Content-Length` headers, but the MCP stdio transport is one JSON-RPC message per line, so Claude Code, Cursor and Codex got no answer unless the undocumented `--ndjson` flag was passed. It now speaks newline-delimited JSON only, answers a parse error or an invalid request (`null`, no `jsonrpc: "2.0"`, no `method`, a bad `id`) with a JSON-RPC error and keeps serving (MCP types a response id as `string | number`, never `null`: when the request id cannot be recovered, the error omits `id` under 2025-11-25, where it is optional, and earlier revisions, where it is required, get a stderr note instead of a reply that would break their schema), never replies to a notification, accepts JSON-RPC batches as the `2025-03-26` revision requires, echoes the client's protocol version when it supports it (`2025-11-25`, `2025-06-18`, `2025-03-26`, `2024-11-05`) and otherwise answers its latest, and reports the kit's real version from `package.json` instead of a hard-coded `2.38.0`. `check-cli.mjs` now drives the server with spec framing and asserts the negotiation, the version, batches and malformed input. No client configuration changes.
- `sfaio init --in-place <dir>` ignored `<dir>` and ran the seed script of the CLI's own kit copy, so it would convert that copy (an npm cache or another clone) instead of the named template clone. It now runs the named clone's own `scripts/seed.mjs` and refuses a folder without one; `check-seed.mjs` covers it.
- The workflow-injection gate decodes quoted YAML scalars before scanning, so `run: 'echo "${{ format(''{{{0}}}'', github.event.issue.title) }}"'` is flagged (backlog K4).
- `templates/implementation/github-actions/review-failover.yml`: `anthropics/claude-code-action` moved from v1.0.294 to v1.0.298 (SHA verified against the release tag on 2026-12-16).
- `technologies/README.md`: the hand-written slug list named a `postgresql` pack that does not exist and missed `csharp`, `dotnet`, `kotlin`, `rust` and `typescript`; the naming rules now state the pattern and point at the gated pack tree.
- `technologies/_pack-template/` shipped only its README, so copying it (as `technologies/README.md` says to) gave an invalid pack. It now ships every required file with placeholders (`slug-version/` holds the slice files), and `check-structure.mjs` fails if the template ever lacks a file a pack needs.
- `06-LESSONS.md`: two lessons filed under Windows moved to Working With AI Agents, the embedding-model lesson moved to Implementation, and two near-duplicate pairs (AI paths; Pareto 20%) merged into one lesson each.

### Changed

- Deploy hook secrets in `09-CI-CD.md` and the implementation workflow templates are host-neutral: `DEPLOY_HOOK_STAGING` and `DEPLOY_HOOK_PRODUCTION` (were `FORGE_DEPLOY_HOOK_*`). Products that copied the old names keep working; rename the secret and the workflow reference together if you want the new names.
- The day loop and CD docs say "error tracker (e.g. Sentry)" instead of naming one vendor as the default.
- Template placeholders all use `{{UPPER_SNAKE}}` (`[Product]`, `{{MONTH YEAR}}`, `{{YES/NO}}`, `{{SCREEN IDS}}` and others were renamed), and `API_CONTRACT.md`'s example path uses `{{RESOURCE}}`, so one search for `{{UPPER_SNAKE}}` finds every blank to fill (`doctor` runs that search on the product's `AGENTS.md` and `README.md`; API-client variables such as `{{baseUrl}}` stay lowercase by design). Products already seeded are untouched.

### Added

- `check-structure.mjs`: one SHA per action across the kit's own and template workflows (Dependabot only bumps the kit's own, so a bump now fails CI until every copy moves); template placeholders must be `{{UPPER_SNAKE}}`; the AI-agent atlas fails a harness section placed anywhere below Cross-cutting (before or after Rollup), where the rollup silently left it out.
- `check-requirements-activation.mjs`: a self-test that every needle list belongs to a required file (SF-15).
- `06-LESSONS.md`: test a protocol with the spec's framing, not your own; a CLI must act on the argument it accepts; dependency bots update only the files they watch.

## [2.48.2] - 2026-12-15

### Fixed

- Products seeded from npm (`npx software-factory-all-in-one init`) had no `.gitignore`, so `.env` files were not ignored: npm never publishes a file named `.gitignore`. The template is now `templates/gitignore.template` and seeding writes it as `.gitignore`; the vendored kit gets its own `.gitignore` back instead of `.npmignore`, so `doctor`'s structure check passes. `doctor` fails a product with no `.gitignore` and says how to fix it; if you seeded from npm before 2.48.2, first update the vendored kit (`npx software-factory-all-in-one@latest update <product-repo>`, which brings the template), then copy `software-factory-all-in-one/templates/gitignore.template` to `.gitignore`.
- `check-cli.mjs` fails when `npm pack` would drop a tracked file; `check-seed.mjs` asserts the seeded `.gitignore` ignores `.env`.
- CodeQL findings: the changelog link check escapes the whole version name in its pattern; the `prove-test.mjs` template quotes Windows arguments by the argv parsing rules (backslashes before a quote and at the end are doubled), so a path ending in `\` stays one argument.
- `technologies/dotnet/official-refs.md` no longer promises packs "later" (ASP.NET Core has its pack); `agents/` no longer cites a size rule that `ARCHITECTURE.md` § 5 does not contain.

### Changed

- `SECURITY.md`: the latest npm release and `main` are supported; older releases update with `npx software-factory-all-in-one@latest update`.
- `README.md`: a live CI status badge.

### Added

- `06-LESSONS.md`: npm never publishes a file named `.gitignore`.

## [2.48.1] - 2026-12-15

### Added

- `06-LESSONS.md`: "recent account payments have failed" can mean the free Actions minutes ran out. Read the billing usage API first, then keep CI inside the allowance with path-filtered heavy jobs, a prose-only skip and a Docker layer cache.

## [2.48.0] - 2026-12-15

### Added

- `07-judgment/design-hill-climb.md`: measured UI improvement. Deterministic gates run first; independent image-capable judges from another model family score agreed criteria; a double baseline sets the noise floor; a change is kept only when a strict majority prefers it in a blind A/B comparison and no score falls past the noise, otherwise it is reverted. Pauses after two lost rounds, stops at a bar of 9 or after four rounds, needs zero new paid spend by default and no personal data in screenshots. The router, `03-PROTOTYPE.md` § Screen Workflow and the UX/UI designer playbook trigger it when a screen must get measurably better.

### Changed

- `templates/engineering-execution-hub/WORKER-PROTOCOL.md`: parked work is reverted on the working branch, never reset or force-pushed; `BLOCKED` wins over `HANDOFF` when any row is parked; the Startup and Run stop conditions remain valid stops.

## [2.47.0] - 2026-12-15

### Added

- `06-LESSONS.md`: retarget a stacked pull request before its base branch is deleted (a deleted base closes the child PR).
- `06-LESSONS.md`: a SQLite test suite hides PostgreSQL semantics (case-sensitive `LIKE`, strict casts); match with `LOWER(column) LIKE`, skip placeholder lookups, assert query shape, run CI on the production engine.

### Changed

- `templates/engineering-execution-hub/WORKER-PROTOCOL.md`: a Worker never stops early. Open choices are decided by the task's sources and recorded; a failing row is parked on a `wip/` branch while the run continues; the Worker self-reviews its diff against production before reporting. `wip/` branches are authorized by the protocol, rows that depend on a parked row wait, parked work is resumed, waiting for a check a row requires is allowed, an existing test is updated only when the behaviour it asserts changes, and a business fact no source gives parks its row instead of being invented. Only a hard-rule conflict or missing access stops a run.
- `02-DELIVERY.md`: the owner sets the time of integration testing (after one actor, several or all); it no longer gates the next actor. An actor is done when it is built, verified by checks, CI and review, merged and closed in the tracker; production still waits for integration testing. The integration-test card is tracked apart from the actor's list and does not count against done.

## [2.46.1] - 2026-12-14

### Changed

- `scripts/check-content-integrity.mjs` rule `elided-view-marker` now catches any tool's counted elision marker (`[<tool name>: omitted N line(s)]` or `[<tool name>: N line(s) elided]`) instead of one tool's, and ordinary notes such as `[Note: omitted for brevity]` stay valid, so a correct seeded repository stays green (patch); `templates/implementation/scripts/review-failover.test.mjs` checks the same generic marker.
- `06-LESSONS.md` (skills and MCP servers on today's stables): no single tool named; the rebuild hint is generic.

## [2.46.0] - 2026-12-14

### Added

- `07-judgment/ai-engineering.md` § Structured output on hosted open models: forbid empty answers in the schema; an output-token cap on every agent with a test that checks it; JSON arrays (never numbered lines) for item-by-item transforms; code copies factual fields and restores dropped items, while the model rewrites prose only; shaping happens before admission and only removes model text or restores source text; each validator relaxation ships with its attack test; a live probe of every AI feature in each locale before a journey is called ready; free-tier quotas treated as a test budget. Professional-bar checklist line added.
- `06-LESSONS.md` (Implementation): AI that is green on fakes is not live-ready, with its prevention.
- `07-judgment/test-environments.md` § 5 step 12: a tunnelling client on a developer machine can be quarantined by endpoint protection; install from the vendor, check the signature, and put the owner's narrow-exclusion step in the runbook, never disabling the antivirus.
- `06-LESSONS.md` (Git, CI, and Tooling): a document that says CI runs a check must point at the CI step that runs it.

### Changed

- `07-judgment/ai-engineering.md` (free-tier quota row): the daily allocation is per provider account, so the live acceptance run gets an account nothing else uses (or a paid tier with a spend cap) and one cheap call before it starts; pricing source added.

## [2.45.1] - 2026-12-11

### Added

- `06-LESSONS.md` (Git, CI, and Tooling): a Worker must push only to the branch the instructions name, never the default branch; the default branch requires a pull request (branch protection, or a CI step that flags a direct push where the plan lacks protection).

### Changed

- `templates/engineering-execution-hub/WORKER-PROTOCOL.md` rule 3: Workers push to each repository only on the branch the instructions name for it, never the default branch; progress ticks and run reports go on the named planning-repository branch, and a Worker with no named branch stops and reports in its session output.
- `06-LESSONS.md` ("A review finding is a claim…"): an absence claim in your own review needs the whole unfiltered block, never a filtered search.

## [2.45.0] - 2026-12-11

### Added

- `technologies/laravel-go/` with the `laravel-go-0.x/` slice: Laravel for Go (beta, Go 1.27 or later) — install and CLI, configuration and `env.Require`, structure (feature-package middleware, registered listeners and jobs), `r.Validate` instead of hand-read input, the request context and safe background work, middleware order and host and proxy trust, parameterised queries, encrypted columns and key rotation, tests, the production release gate, and the official upgrade procedure (version-matched `docs/upgrade.md` applied oldest first). Sourced from the laravel.com/go/docs pages listed in its `official-refs.md` (checked 2026-12-11).
- `technologies/README.md` § Beta packs and graduation: a generic protocol for any pack whose vendor labels its pinned line beta or preview (a stable 0.x channel is not beta). Stack selection may recommend a beta only with the risk named in the ADR. Each session that opens the pack checks its stable-release signal. Graduation then runs in one pull request: a new stable slice, every rule re-verified, the not-yet-distilled topics closed security-first, the stable contract recorded, and the beta slice kept as the upgrade guide. Rule 2 and the coverage cheat sheet point to it, and both new packs name their stable signal and the topics they still have to distill.
- `technologies/laravel-rust/` with the `laravel-rust-0.x/` slice: Laravel for Rust (beta, Rust 1.99 or later, on Axum and Tokio) — the same topics in Rust form, including `mod`-line registration, one body extractor last, `#[validate(...)]` access declarations, `laravel::task::spawn` over `tokio::spawn`, runtime-checked `db::query!`, request limits and the release-build deploy. Sourced from the laravel.com/rust/docs pages listed in its `official-refs.md`, plus the Cargo dependency reference for exact pins (checked 2026-12-11).

### Changed

- `README.md` (48 technology packs), `technologies/README.md`, `coverage/06-technologies.md`: both packs listed, with a cheat-sheet row for pasted laravel.com/go or /rust docs; the `go/`, `rust/` and `laravel/` packs link to them.
- `07-judgment/session-secret-rotation.md` rule 11: a listed previous key keeps old cookies and data valid, so it is for planned rotations only. A compromised key is removed at once and stored data is re-encrypted in a separate job, and several instances roll out in two phases. Rule 9's old-cookie check applies once the old key is removed.

### Fixed

- Routing (`mcp/server.mjs` `factory_route_task`): triggers now match at word starts, and short triggers (four letters or fewer) only as whole words. Triggers that start with punctuation, such as `.net`, still match after a short prefix ("asp.net", "vb.net") but not inside a domain name ("api.example.net"). The built-in keyword rules (implementation day, planning, CI/CD, compliance) match whole words with their real inflections ("debug", "cicd", "deployment"), not longer words ("dayjs", "planet"). Before, `cap` fired inside "capture", `ios` inside "scenarios", and `ci` inside "specific". `scripts/build-manifest.mjs` also drops common words (`and`, `for`, `the`, `with`, `from`, `into`, `this`, `will`, `what`, `each`, `when`, `see`) from title and router triggers. `check-cli` asserts the reproduced queries in both directions and fails if the router itself errors. An edition pack (`laravel-go` beside `laravel`) records its `parent` and the triggers it shares with it, adds its slug and title phrase, and scores only when a trigger the parent lacks also matches, so a plain Laravel task keeps the Laravel pack and no edition crowds it out.

## [2.44.0] - 2026-12-10

### Added

- `07-judgment/ai-engineering.md` § Provider defaults that break the rules above: four checks on each AI provider's official pages, recorded in product `docs/AI.md`. Sourced from the Gemini API deprecations, Interactions overview, ephemeral-token and terms pages (checked 2026-12-10); the Pins checklist item and the professional bar point to it:
  - Each pinned model's earliest shutdown date and notice channel, checked on a schedule; an announced provider reroute of a pinned ID, retired or not, is a model swap, so re-pin to an evaluated model before its date.
  - Data terms checked for the tier and billing state actually called, because unpaid and paid tiers of one API differ; real data only while the qualifying status is confirmed, failing closed otherwise.
  - Server-side storage that is on by default.
  - Device-direct AI sessions off by default; one ships only after a threat model covers extracted tokens, skipped redaction, uncapped spend, skipped output admission and billing lapses.

### Changed

- `templates/docs/AI.md`: § 1 checks data terms per tier and fails closed when qualifying status cannot be confirmed; the § 3 table gains `Tier called` and `Stored by default` columns; § 6 gains a pinned-model table (model ID, task, earliest shutdown date, announced reroute, notice channel) and treats an announced reroute as a swap; § 8 keeps the provider key off clients and allows a device-direct session only after a threat model and decision.
- `templates/docs/SECURITY.md`: `LM-07` adds shutdown dates, scheduled notice checks and re-pinning before an announced reroute; new `LM-08`: the provider key never reaches a client, and a device-direct AI session ships only after a threat model and decision.
- `technologies/nextjs/nextjs-16/stop-using.md`: the backend-only AI rule names the threat-model gate for device-direct sessions.

## [2.43.0] - 2026-12-10

### Added

- `07-judgment/api-design.md` § Agent-facing tools (MCP servers): task-shaped tools, prefixed unique names, descriptions that describe only their own tool, bounded paginated output with `outputSchema`, tool failures returned with `isError: true` and a next step, honest annotations that are never a security control, `Origin` checks and localhost binding for Streamable HTTP, stdout kept for protocol messages on stdio, and a 10-question read-only agent eval before release. Sourced from the MCP 2025-11-25 specification and schema, checked 2026-12-10. The router trigger now names MCP servers, and the agent-skills trigger now covers writing or reviewing a skill. Write-heavy servers are also evaluated against a sandbox or fake.
- `07-judgment/agent-skills.md` § Outcome-led skill authorship: the Agent Skills specification's shape rules for `name`, `description` and `SKILL.md` size, and proving a skill before shipping it. That means a behaviour eval against a baseline with assertions that discriminate, a trigger eval with near-miss negatives where the description is chosen on held-out queries, and fixes that generalize.
- `ARCHITECTURE.md` § 5: a cold-reader check for new or heavily rewritten guides and packs. A fresh agent session gets only the document and the questions an agent on that route would bring, and the author fixes every wrong answer and gap until a fresh reader finds nothing new.

## [2.42.1] - 2026-12-10

### Changed

- `actions/setup-node` moves from v7.1.0 to v7.2.0 (SHA `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`, the `v7.2.0` tag on `actions/setup-node`, checked 2026-12-10) in the kit's own workflows (`ci.yml`, `publish-npm.yml`), the seeded `templates/.github/workflows/ci.yml` and the implementation skeletons (`backend-ci.yml`, `frontend-ci.yml`, `review-failover.yml`, `review-failover-publish.yml`). Products that copied a skeleton: bump your own pin the same way, or let Dependabot do it.

## [2.42.0] - 2026-12-08

### Added

- `technologies/wordpress/` (WordPress 7.2 slice) and `technologies/shopify-themes/` (dated 2026 slice): block, child and classic themes, `theme.json` version 3 (with the version 2 migration defaults), block API version 3 after an iframe test and the Interactivity API, the security APIs (validate, sanitize, escape late, capabilities with nonces, `wpdb::prepare()`), plugin and theme directory rules, WPCS; Shopify theme architecture, the Skeleton theme and CLI workflow, Theme Check, settings and locales, `render` over the deprecated `include`, the Theme Store's measurable performance and accessibility bars, and why checkout is not theme work. Every rule cites its official page, checked 2026-12-08. Technology packs 44 → 46.
- `freelance/projects/cms-site-and-theme/`: client sites and stores on WordPress or Shopify — the questions that change the price, a first plan with effort, ready skeletons, best practices, common mistakes, an acceptance checklist with measured bars, and the proposal angle. Freelance project packs 5 → 6.

### Changed

- `06-LESSONS.md`: a review finding is a claim to check against its primary source before applying; a security recipe that keeps growing under review is replaced by the named threats plus a deferral to the established API or a dedicated security review.

## [2.41.1] - 2026-12-08

### Fixed

- `scripts/check-structure.mjs`: the workflow-injection gate now scans each whole `${{ … }}` expression lazily, so attacker context nested inside an expression (for example `format('{0}', github.event.issue.title)`) cannot hide behind a `}`.
- `scripts/check-structure.mjs`: attacker context now covers `workflow_run` events, `pull_request.head.repo.default_branch`, and `toJSON(github.event…)` inside script bodies.
- `scripts/check-structure.mjs`: untrusted-input matching is restricted to attacker-controlled paths, so maintainer-set fields like `pull_request.base.ref` and `issue.labels[*].name` are no longer flagged.
- `templates/scripts/check-hub.mjs`: append-only history now collects record paths from `git log --full-history --name-only`, so a review or run report added and then deleted on the same branch is reported.
- `templates/scripts/check-hub.mjs`: change counting uses `--full-history`, so a record edited on a side branch and restored before the merge is still reported.
- `templates/engineering-execution-hub/README.md`: `delegation.md` references now use product coordinates (`software-factory-all-in-one/07-judgment/delegation.md`).

## [2.41.0] - 2026-12-08

### Added

- Engineering Execution Hub template (`templates/engineering-execution-hub/`) seeded into products, with the `scripts/check-hub.mjs` shape + append-only-history gate wired into seeded CI.
- Durable hub mode in `07-judgment/delegation.md`: cost-tiered Engineer/Worker delegation, `progress.md` relay, and the Worker-commits-per-row land-boundary variant.
- OpenCode agent harness pack (`agents/opencode/`) with verified config, permissions and `AGENTS.md` discovery docs.
- SF-60 decision record.

### Fixed

- `scripts/check-hub.mjs`: `tasks/` root files (e.g. `README.md`) no longer read as deleted task folders; append-only history now also covers records first added on the branch; empty `progress.md` and empty `reviews/`/`evidence/` are rejected.
- Hub template: first task copies record READMEs from `TEMPLATES/`; Engineer moves `READY` → `IN PROGRESS` when issuing a run; merge authority aligned with durable hub mode.
- Seeded `docs/OWNER_STANDING.md`: delegation hard rule excepts hub-mode Worker row commits.
- OpenCode pack: `--archived` qualified as V2.2.6+, V1 ≥ 1.1.1 path-scoped `permission.edit` documented, `progress.md` glob breadth caveated; coverage row marks project permissions optional.

## [2.40.1] - 2026-12-07

**Codex Stop hook:** the template hook prints the JSON current Codex CLI requires.

### Fixed

- `templates/codex/scripts/stop-check.mjs` printed plain text, which current Codex CLI rejects for the Stop event ("invalid stop hook JSON output"). It now prints JSON: `{"continue": true}` when checks pass, `decision: "block"` once when a check fails, then a `systemMessage` warning. `templates/scripts/verify-codex-cli.mjs` now fails CI when either Codex hook prints anything but JSON.

## [2.40.0] - 2026-12-06

**Maintainer release automation:** GitHub Actions Trusted Publishing (OIDC) to npm.

### Added

- [`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml): on `v*` tags / `workflow_dispatch`, run forever-generic + content-integrity + seed + dry-run, then `npm publish --provenance --access public` (no `NPM_TOKEN`).
- `npm run release:patch|minor|major` → `scripts/release-npm.mjs` (public kit git root only).
- SF-59 Trusted Publishing decision; CONTRIBUTING releasing steps updated.

## [2.39.3] - 2026-12-06

**npm-only install docs:** drop legacy `npx github:` install paths from user-facing quick starts.

### Changed

- README, `00-USAGE`, `llms.txt`, and CLI help use `npx software-factory-all-in-one@latest init|update|doctor` only (no GitHub specifier).
- README badge row adds the live npm version shield.

## [2.39.2] - 2026-12-06

**Docs + release alignment:** npm is the preferred install path; GitHub tag/release and maintainer release steps match.

### Changed

- README, `00-USAGE`, `llms.txt`, CLI header, and FAQ prefer `npx software-factory-all-in-one@latest` (GitHub `npx` remains a fallback).
- SF-56 decision text records the live npm package; CONTRIBUTING releasing adds the npm publish + verify step.
- Coverage surfaces row notes the kit is published on npm.

## [2.39.1] - 2026-12-06

**Publish hygiene:** first npm release follow-up after `2.39.0` cleared staged review.

### Changed

- CLI help shows `npx software-factory-all-in-one@latest` as the primary install path (GitHub `npx` remains as fallback).
- `package.json` `bin` paths normalized (`bin/cli.mjs` without `./`) for npm publish validation.

### Fixed

- Normalize `bin/cli.mjs` and `mcp/server.mjs` to LF so Unix shebangs stay valid after Windows edits.

## [2.39.0] - 2026-12-06

**Examples:** end-to-end planning showcase for visitors and agents.

### Added

- **End-to-end showcase** (`examples/end-to-end-showcase/`): fictional Northwind Desk — requirements → BRD/architecture/actor-loop/feature SDLC → Done evidence, plus a lazy-load token audit; linked from root README and `llms.txt`.

## [2.38.0] - 2026-12-05

**Developer experience:** zero-dependency CLI, local MCP router, routing manifest and entry token budgets.

### Added

- **CLI (`bin/cli.mjs`):** `init` / `update` / `doctor` wrapping `scripts/seed.mjs`; bins `software-factory-all-in-one` and `sfaio`; publish-ready `package.json` (GitHub `npx` path first; npm registry later) (SF-56).
- **MCP server (`mcp/server.mjs`):** tools `factory_route_task`, `factory_get_guide`, `factory_check_gate` + harness config snippets (SF-57).
- **Routing manifest + budgets:** `routing-manifest.json` via `scripts/build-manifest.mjs`; `scripts/check-token-budget.mjs`; Load-on-Demand Budget in `ARCHITECTURE.md` (SF-58).

### Changed

- Preferred install path documents the CLI; raw `node scripts/seed.mjs` remains supported.

## [2.37.0] - 2026-12-05

**System design:** absorb five-page cheat-sheet craft into existing packs.

### Added

- **System-design five-page absorb:** practice rules on scaling/caching/async/consistency/CAP/SQL-NoSQL/availability/latency packs + README topic map → packs (owner-handed cheat sheet as topic map only; Azure Cache-Aside / Queue-Based Load Leveling / Well-Architected scale guidance cited; circuit breaker reached via architecture-patterns selector). Screenshots not vendored.

## [2.36.0] - 2026-12-05

**Coverage gap closures:** agent drive packs, mobile framework packs, surface judgment guides, extension test harness.

### Added

- **Agent drive packs:** Google Antigravity (App/CLI/IDE/SDK), Trae (rules + AGENTS.md import), Tongyi Lingma / Qoder CN (`.lingma/rules`) from official docs (2026-12-05).
- **Mobile framework packs:** UIKit, SwiftData, Android Room 3.0.3, WorkManager 2.12.0, .NET MAUI 10, Kotlin Multiplatform 2.2.
- **Judgment guides:** `cli-tools`, `library-publishing`, `realtime`, `data-pipelines`, `desktop-native` (guides **51 → 56**).
- **WebExtensions test harness:** `technologies/webextensions/test-harness.md`.

### Changed

- Coverage: Antigravity **42→75**, Trae **38→72**, Lingma **36→70**; harness breadth **~53%→~60%**. Mobile iOS/Android/cross **70–72→82–84**; extensions **70→78**; CLI **50→72**; libraries **45→68**; desktop-native **18→48**; realtime **22→52**; data pipelines **10→42**; industry-surface breadth **~41%→~50%**. Technology packs **38→44**. Closable agent/mobile/extension/judgment gaps marked Done or evidence-gated Partial; games/OS/AR/web3 remain intentional exclusions.

## [2.35.0] - 2026-12-05

**Coverage gap closures:** WebExtensions store checklists, hybrid desktop release, India market pack.

### Added

- **WebExtensions store submission checklists:** `technologies/webextensions/store-submission.md` — Chrome Web Store, Firefox AMO, Edge Add-ons, Safari App Store / Developer ID notarization gates from official docs (2026-12-05). Surfaces browser-extensions **62 → 70**; gaps row Partial.
- **Hybrid desktop release judgment:** `07-judgment/desktop-release.md` — Authenticode, macOS notarize/staple, Linux package signing, update verify (Electron + Tauri official docs, 2026-12-05). Surfaces desktop-hybrid **62 → 72**; gaps row Partial.
- **India market pack:** `markets/india/` — UPI-first, DPDP Act 2023, state-subject gambling/betting (PIB + India Code), RBI payment rails; markets coverage **78 → 84**. Industry-surface breadth **~40% → ~41%**; judgment guides **50 → 51**.

## [2.34.0] - 2026-12-05

**Freelance + payments:** licensed gambling payment integration; high-risk MCC gate.

### Added

- **Project kind `licensed-gambling-payment-integration`:** evidence gate (licence + written provider MCC approval); webhook-first wallet credit; refuse category misrepresentation; anonymised Freelancer harvest.
- **`payment-gateways.md` decision rule 8** + mistake/checklist: high-risk/restricted categories need written underwriting before integrate.
- **`freelance.md` bid-or-not row** for regulated merchant category without approval. Indexes: 2 platforms, 5 project kinds. Coverage freelance row **78 → 82**.

## [2.33.0] - 2026-12-05

**Freelance project kind:** multi-tenant HRMS SaaS (Freelancer harvest).

### Added

- **Project kind `multi-tenant-hrms-saas`:** tenant-safe HR milestone craft; links `saas-b2b` + `erp-enterprise` (no DIY payroll tax); skip/renegotiate toy fixed budgets; anonymised Freelancer harvest. Freelancer platform pack notes non-USD listing currencies. Indexes: 2 platforms, 4 project kinds. Coverage freelance row **72 → 78**.

## [2.32.0] - 2026-12-05

**Freelance:** Freelancer.com platform pack + software-startup ops/partner project kind.

### Added

- **Platform `freelancer`:** Freelancer.com fees (client 3%/$3, freelancer 10%/$5, hourly Milestone timing), Milestone Payments, off-platform penalty, bid checklist from official Fees and Charges + User Agreement; listing-page gates marked as observations.
- **Project kind `software-startup-ops-partner`:** bounded weekly ops/PM/light-BD retainers framed as "business partner"; duty/hours/pay questions; Milestone-backed stipend; anonymised Freelancer harvest. Indexes: 2 platforms, 3 project kinds. Coverage freelance row **65 → 72**.

## [2.31.0] - 2026-12-05

**Freelance project kind:** Next.js / React frontend platform UI (Mostaql harvest).

### Added

- **Project kind `nextjs-react-frontend-platform`:** design-system-first App Router UI for new platforms (home, browse, profiles, forms); API stubs; SEO/performance; recurring-cycle scoping; anonymised Mostaql listing harvest. Index count 2. Mostaql platform pack notes recurring contracts and cycle-scoped proposals.

## [2.30.1] - 2026-12-05

**Implementation-day keep-working clarifications:** planning-write grant + multi-day quota slices.

### Fixed

- **Keep working until Done (quota + seat boundary):** `08-IMPLEMENTATION-DAY.md` — writing missing planning surfaces requires planning-repository write permission (otherwise handoff/stop); multi-day Stories start as finishable day slices; defer slices that fit a fresh session but not remaining budget.

## [2.30.0] - 2026-12-05

**AI engineering deepen:** live/record/replay provider modes, schema dual-use, injectable clocks, locale evals.

### Changed

- **AI engineering deepen ([SF-55](DECISIONS.md#sf-55-deepen-ai-engineering-with-liverecordreplay-and-locale-eval-craft)):** `07-judgment/ai-engineering.md` — live/record/replay with request-hash fixtures and missing-recording fail-closed; one schema for types/validate/strict output; code-made proposals; injectable clock; locale/dialect golden evals with human spot-check. Wired AI template, Arabic checklist, verification-engineering. Inspired by [amElnagdy/curaloom-hackathon](https://github.com/amElnagdy/curaloom-hackathon); app not vendored.

## [2.29.0] - 2026-12-05

**Arabic–Latin bidi display craft:** how mixed lines stay readable without Trojan Source confusion.

### Changed

- **Arabic pack deepen ([SF-54](DECISIONS.md#sf-54-deepen-arabic-pack-with-mixed-arabiclatin-bidi-display-craft)):** `languages/arabic/README.md` § Mixed Arabic–Latin display (bidi) — display-layer isolates, Latin/code isolation, markdown/code cleanliness, idempotent passes; wired from `languages.md` and `agent-skills.md`; optional Claude Code plugin cite. Inspired by [amElnagdy/claude-arabic-bidi](https://github.com/amElnagdy/claude-arabic-bidi); plugin not vendored.

## [2.28.0] - 2026-12-05

**Session-secret rotation judgment:** rotate auth/cookie/JWT signing secrets with audit and known logout impact.

### Added

- **Session / auth signing-secret rotation ([SF-53](DECISIONS.md#sf-53-absorb-salt-shaker-craft-as-session-secret-rotation-judgment-only)):** `07-judgment/session-secret-rotation.md` — inventory signing secrets, manual + optional schedule, logout blast radius, audit without plaintext, local CSPRNG fallback, non-default config path, post-rotate smoke. Wired from router, data-protection, threat-modeling, SECURITY template. Inspired by [amElnagdy/salt-shaker](https://github.com/amElnagdy/salt-shaker); plugin not vendored.

## [2.27.0] - 2026-12-05

**Reactive diff guards:** second-pass AI-output checks for code, tests, and docs before they ship.

### Added

- **Reactive diff guards ([SF-52](DECISIONS.md#sf-52-absorb-guard-skills-craft-as-reactive-diff-guards-judgment-only)):** `07-judgment/diff-guards.md` — second pass before present/commit (guard/live/review modes), AI failure-mode table, test-bloat rules, docs-as-claims verification. Inspired by [amElnagdy/guard-skills](https://github.com/amElnagdy/guard-skills); skill trees not vendored; WP/Woo overlays optional only.

## [2.26.0] - 2026-12-05

**Configuration migration judgment:** move application settings between environments without dumping content or secrets.

### Added

- **Application configuration migration ([SF-51](DECISIONS.md#sf-51-absorb-migratestore-craft-as-application-configuration-migration-judgment-only)):** `07-judgment/config-migration.md` — four lanes (schema / configuration / content / secrets), allowlisted settings packages, dependency fail-closed, dirty-target policy for ID-bearing graphs, authz/CSRF/temp cleanup, post-import proof. Inspired by [amElnagdy/migratestore](https://github.com/amElnagdy/migratestore); plugin not vendored.

## [2.25.0] - 2026-12-05

**Agent delegation deepen:** brief shape, implementer sweep, multi-task queues, fleet consent — still judgment only.

### Added

- **Agent delegation deepen ([SF-50](DECISIONS.md#sf-50-deepen-agent-delegation-judgment-from-delegate-skills-judgment-only)):** `07-judgment/delegation.md` — brief shape (task / verification_loop / action_safety / report), implementer bar, implementer sweep, multi-task queues + progress file, fleet setup consent (3–5 lanes, approve-before-write). Re-verified from [amElnagdy/delegate-skills](https://github.com/amElnagdy/delegate-skills); still no required install / no vendored `*-delegate` trees.

## [2.24.1] - 2026-12-05

**Absorb cleanup:** owner-handed local source folders are wiped before Done — never left untracked.

### Added

- **Delete owner-handed absorb source folders ([SF-49](DECISIONS.md#sf-49-delete-owner-handed-absorb-source-folders-before-done)):** `07-judgment/README.md` Rule § 5 + OWNER_STANDING template — after mining a local folder into the kit, completely wipe that tree in the same session before Done; never leave it untracked.

## [2.24.0] - 2026-12-05

**Adversarial PR review:** two-model debate + babysit loop as forever-generic judgment — without a second review SoT.

### Added

- **Adversarial PR review ([SF-48](DECISIONS.md#sf-48-absorb-review-skills-debate--babysit-craft-judgment-only)):** `07-judgment/adversarial-pr-review.md` — two-model debate (find → challenge → final call), contested vs agreed findings, P0/P1/P2 by consequence, one review per head SHA, sanitize disposable reviewer checkouts, babysit loop (verify before believe; every thread answered; publish before reply), harvest inline + top-level surfaces. Wired from human-code-review, `08`, `09`, router, coverage. Optional [amElnagdy/review-skills](https://github.com/amElnagdy/review-skills); not a second SoT.

## [2.23.0] - 2026-12-05

**BMAD Method craft as judgment:** lean always-on agent instructions, change sizing routes, outcome-led skills — without a second SoT.

### Added

- **BMAD Method craft as judgment ([SF-47](DECISIONS.md#sf-47-absorb-bmad-method-craft-as-lean-instructions--change-sizing-judgment-only)):** `07-judgment/lean-agent-instructions.md` (earn-a-place always-on rules), `07-judgment/change-sizing.md` (smallest safe route, one capability, human marks Done, goal-blind brownfield recon), deepen `agent-skills.md` (outcome-led skill authorship) and `context-window.md` (long-document shard / contents-list guidance). Router, coverage, `08`, AGENTS template wired. Does **not** vendor BMad installer, ticket tree, or personas.

## [2.22.0] - 2026-12-05

**Finished PR cleanup / clean repo:** when a PR's purpose is fully done, close finished work — only the default branch plus unfinished open work remain.

### Added

- **Finished PR cleanup / clean repo ([SF-46](DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean)):** when a PR's purpose is fully done (merged or superseded), close finished work and delete its head branch — remote stays default-branch + unfinished work only; always move forward. Wired in `08-IMPLEMENTATION-DAY.md` closeout, `agents/README.md`, Claude Code / Cursor / OpenAI Codex packs, and the OWNER_STANDING template.

## [2.21.0] - 2026-12-05

**Finished branch cleanup:** when a branch's purpose is fully done, delete it immediately — only the default branch remains.

### Added

- **Finished branch cleanup ([SF-45](DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)):** when a branch's purpose is fully done (PR merged/superseded + default-branch CI green), delete it immediately remote and local — only the default branch remains. Wired in `08-IMPLEMENTATION-DAY.md` closeout, `agents/README.md`, Claude Code / Cursor / OpenAI Codex packs, and the OWNER_STANDING template § Git and remotes.

## [2.20.0] - 2026-12-05

**Review never stalls:** session agents fail over immediately when the primary AI reviewer is unavailable — quality stays; delivery does not idle-wait.

### Added

- **Review never stalls ([SF-44](DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality)):** when CodeRabbit or any primary AI reviewer is rate-limited, skipped, failed, timed out, or unavailable — or when closeout would stall on a pending review with no usable verdict — session agents fail over immediately to another independent review of equal rigor (automated failover, CLI/IDE, Claude `/code-review:code-review`, separate agent session, or human bar with evidence) and continue. CI automated failover keeps its bounded poll windows. Wired in `07-judgment/review-failover.md` § 0, `08-IMPLEMENTATION-DAY.md`, `09-CI-CD.md`, `agents/README.md`, Claude Code / Cursor / OpenAI Codex packs, and the OWNER_STANDING template.

### Changed

- Clarify SF-44 vs automated failover: CI keeps bounded CodeRabbit poll windows; session agents never idle-wait and may start alternate review while a required failover check is pending/`BLOCKED` (merge still gated).

## [2.19.0] - 2026-12-05

**Mobile store release judgment** plus **autonomous PR review failover** (CodeRabbit → Claude Code), with failover hardening from the PR 97 review cycle.

### Added

- `07-judgment/mobile-release.md`: mobile release engineering judgment for native iOS, native Android, Flutter and React Native / Expo — covering Apple Bundle ID/signing/certificates/profiles, Xcode build/archive/upload, TestFlight internal/external testing (including App Review on the first build of each version submitted for external testing) and 7-day phased release; Android `applicationId`/Play App Signing/upload-key reset, AAB + `bundletool` local validation, Google Play testing tracks (including the 12-tester, 14-continuous-day closed-testing requirement for personal accounts created after 2023-11-13), manual staged rollouts and Android vitals; cross-platform vs native responsibility boundaries and OTA update policy limits; CI signing and credential security; four-category pre-/post-release quality gates with explicit human approvals; and forward-only mobile failure recovery. Verified directly against 37 Tier-1 official sources (`2026-12-04`). Wired from `07-judgment/README.md`, `09-CI-CD.md`, and `technologies/{swiftui,android,flutter,react-native}/README.md`. No migration required for existing seeded repositories.
- Autonomous CodeRabbit → Claude Code PR review failover ([`07-judgment/review-failover.md`](07-judgment/review-failover.md), [SF-43](DECISIONS.md#sf-43-autonomous-coderabbit-to-claude-review-failover-fails-closed-and-binds-every-verdict-to-head-sha)):
  - Dependency-free orchestrator [`templates/implementation/scripts/review-failover.mjs`](templates/implementation/scripts/review-failover.mjs) with deterministic mocked unit and HTTP CLI tests ([`review-failover.test.mjs`](templates/implementation/scripts/review-failover.test.mjs), 26/26 pass, Scenario G in `scripts/check-seed.mjs`).
  - Privilege-separated GitHub Actions failover workflows [`templates/implementation/github-actions/review-failover.yml`](templates/implementation/github-actions/review-failover.yml) (`prepare` → read-only `evaluate` on `trusted_ref` → read-only `claude_fallback` on `head_sha` with `CLAUDE_CODE_OAUTH_TOKEN` and `pull-requests: read` only → `handoff`, plus `review-failover-publish.yml` (`workflow_run`-triggered trusted publisher on the default branch owning `statuses: write` and PR comments without `CLAUDE_CODE_OAUTH_TOKEN`)), pinned to `anthropics/claude-code-action@v1` (`8691f69327002595490e21392d8cf8d0308763df`), `actions/upload-artifact@v7.0.2`, and `actions/download-artifact@v8.0.2`, running official Anthropic plugin `code-review@claude-plugins-official` (`/code-review:code-review`) with read-only tool enforcement, SHA-bound idempotency, and fail-closed `BLOCKED` merge gating when both providers are unavailable or Claude usage is exhausted.
- Deepened `agents/claude-code/README.md` with official plugin invocation, `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`), and `--bare` OAuth caveats (checked 2026-12-04).
- `scripts/check-seed.mjs` Scenario H: tests `templates/implementation/scripts/check-api-clients.mjs` end-to-end (missing `inventory.json`, clean OpenAPI + Postman cookie-session generation, stale drift failure, and unrunnable missing `Origin`/XSRF failure).
- `templates/docs/DEPLOYMENT.md` § 10 **Observability and Error Tracking** and `templates/docs/SECURITY.md` `LG-03`: environment-only DSNs (empty in git), PII/header/body scrubbing + safe session replay, private CI-only source maps with release SHA tagging, and Phase B+ post-deploy inbox checks.
- `templates/docs/STUDIO_ORG.md` § **Repository map (multi-repo studios)** and `templates/docs/jira/current-actor/README.md` § **Implementation-ready Story card checklist** (linked from `templates/docs/jira/README.md`, supporting pre-import stable planning IDs and explicit `N/A` for single-surface Stories).
- `templates/.github/workflows/ci.yml`: runs `software-factory-all-in-one/scripts/check-content-integrity.mjs --root . --product` in seeded planning repositories (matching `ARCHITECTURE.md` § 6 and `09-CI-CD.md` § Planning repository CI) and fails closed if `software-factory-all-in-one/` exists without required gate scripts.

### Changed

- Coverage: Mobile — iOS native `55 → 70%`, Mobile — Android native `58 → 72%`, Mobile — cross-platform `55 → 70%`, equal-weight industry-surface breadth `~38% → ~40%`; `07-judgment/mobile-release.md` scored honestly at ⚠️ `80%` pending live store-ship validation; Mobile surface backlog row in `coverage/05-gaps-and-upgrades.md` stays ⚠️ Partial while UIKit/SwiftData, Room/WorkManager and .NET MAUI/KMP packs remain open; judgment guides `43 → 44`.
- `templates/AGENTS.template.md`, `templates/docs/AGENT_START.md`, and `llms.txt`: direct every session to the task routes in `ARCHITECTURE.md` § 1, resolving the v1.0.0 onboarding limitation.
- `04-FEATURE_SDLC.md` § Bug-fix procedure and `08-IMPLEMENTATION-DAY.md`: document root-cause tracing, caller checks, and negative-test proof before fixing defects; `03-PROTOTYPE.md` clarifies product-owned prototype check scripts.
- `templates/docs/OWNER_STANDING.md`, `templates/docs/BRD.md`, and `templates/docs/PRD.md`: remove residual template gaps (`check-lessons` gate alignment, risk register completeness, DoR overlap check).
- `coverage/`: full audit (`2026-12-04`) refreshing domains `01` (`91%`), `02` (`89%`), `03` (`88%`), `04` (`91%`, corrected row count `54`), weighted craft-home coverage (`~90%`), scoring autonomous PR review failover honestly at ⚠️ `~82%` pending live Claude OAuth + PR smoke verification, and closing observability, studio repo-map, and Jira genericity backlog items in `coverage/05-gaps-and-upgrades.md`.

### Fixed

- Review failover keeps a newer verified CodeRabbit completion over an older failure, keeps an empty changes-requested review, republishes a cached pass when the findings changed, and reconciles a former head on that commit's own publish lock, including when publication is blocked, so a newer pending status is not overwritten. `--test-path` lists every changed test and fixture, including default locations. Delegation can restore a tracked file that is absent from the working tree. Prototype bug fixes follow the feature bug-fix steps and lesson capture. A missing error inbox is not a Done blocker before tracking is live. Deleting a repository updates the studio map. Hidden sanitized verdict artifacts are uploaded. Cookie-session packs accept an XSRF pre-request that reads the cookie and sets the header without a literal `pm.request.headers` expression.
- Review failover refuses a lock SHA that differs from the evaluated SHA, diffs the merge base of the pinned commits, uploads a sanitized Claude verdict instead of the raw transcript, and closes shared-head, marker, and dead-owner lock races (`templates/implementation/scripts/review-failover.mjs`, both failover workflows, 26/26 tests).
- Review findings on v2.18.0: all three `npm audit` commands in the kit pass `--include=dev` so an `NODE_ENV=production` or `omit` setting cannot hide the build toolchain; the CI-runtime lesson compares `node --version` with `.nvmrc` where one exists, because `engine-strict` alone does not; the Docker-drift lesson states that the template's runtime-binary browser check ships commented out and the product must enable it; and the queue-dispatch lesson reads a database queue through the transaction's own connection (or uses a non-transactional queue) and proves the test fails when after-commit dispatch is removed.
- Delegation briefs treat their paths and expected values as part of the change: the Brief step in `07-judgment/delegation.md` now verifies input/existing paths exist in the working tree (and Git when tracked) and new output paths are absent from both Git and the working tree while their parent directories exist, sends temporary output to a scratchpad outside the repository, computes expected values from the real files, and checks that `git status --porcelain --untracked-files=all` lists only change-list paths at handoff (reserving an empty status for after the orchestrator lands); new lesson in `06-LESSONS.md` ("A brief is executed literally, so its paths are part of the change").
- Hardened `templates/.github/workflows/ci.yml` (`gitleaks` Linux tarball SHA-256 checksum check matching `v8.30.1` and fail-closed checks when vendored kit scripts are missing), `templates/implementation/github-actions/backend-ci.yml` (Node `26`), and `review-failover.yml` (split 4-job trusted-base/artifact isolation, canonical positive integer PR validation in `prepare`, explicit Step-1 skip overrides without `--comment` in read-only `claude_fallback`, 30s `fetch` timeout, Node `26`, `same_repo` fork guard on both `pull_request` and `workflow_dispatch`, `RECOVER_BLOCKED` on `workflow_dispatch` reruns, and documented non-Merge-Queue + required-check bypass constraints).
- Hardened `review-failover.mjs` across full PR inspection, parser safety, and idempotency: verified CodeRabbit check-run `app` and commit-status `creator` publisher checks, queued check timeout fallback to numeric `headCommitMs`, `"No files to review"` routed to `SKIPPED_UNREVIEWED`, pinned GitHub API origin+path boundaries (`isSameGitHubApiTarget`), bounded GET retries and timeouts, trusted failover marker author validation, strict single-pass brace-stack + RFC-8259 newline reset JSON scanner with latest-position preference across mixed fenced/unfenced JSON, execution-only quota/auth regex matching, fail-closed `BLOCKED` whenever any declared structured finding fails file/SHA validation, shared-head non-draft open PR status aggregation, `--defer-publish` + `statusOnly: true` duplicate commit-status reconciliation preserving detailed PR review comments, live `headSha` drift abort before publication, and `pollExhausted` fallback resilience against runner clock skew (all covered in `review-failover.test.mjs`, 20/20 pass).

## [2.18.0] - 2026-12-02

**Every mistake becomes an enforced, tested lesson**: mistake records need a root cause, a prevention and an automated verification (new `check-lessons` gate), and the prototype dependency audit covers the whole toolchain.

### Added

- `scripts/check-lessons.mjs`: a mistake record in `docs/learning-from-mistakes/` fails unless it has **Root cause**, **Prevention** and **Automated verification** sections, and when it quotes a `06-LESSONS.md` title that no longer exists (with or without a `#section` anchor); with a self-test. It checks headings only: review still confirms each section names a real prevention and a real check. It runs in kit CI (starter records), the product CI template and the seed smoke test. Vendored copies: `seed.mjs --update` refreshes only the kit folder, so add the template's "Mistake records gate" step (`node software-factory-all-in-one/scripts/check-lessons.mjs`) to the product's `.github/workflows/ci.yml`, and first add `## Prevention` and `## Automated verification` sections to any existing record that lacks them, or the gate fails. Headings inside code fences do not count, and the step fails when the vendored kit has no checker.
- `06-LESSONS.md`: a mistake record is finished only with its automated check; a prevention shipped in a template must also guard the repository that wrote it; a dependency audit that skips dev dependencies misses the toolchain; and, in the AI-review lesson, zero findings is not a review when the reviewer never started.

### Changed

- The learning-from-mistakes record template gains **Automated verification** (test the failure case; "none possible" only with the reason), and its four starter records that lacked one gain a **Prevention** section too. `08-IMPLEMENTATION-DAY.md` § Lesson capture names both and the gate.
- The prototype dependency audit covers the full tree: `npm audit --audit-level=high` replaces `--omit=dev` in `03-PROTOTYPE.md`, the planning CI template and the `project-ui` README template. Migration: change the same command in your CI and pull request template.

## [2.17.0] - 2026-12-02

**Freelance client projects** (SF-40), **everything inside the hosting platform's policies** (SF-41) and **professionalism as a one-way ratchet** (SF-42).

### Added

- `07-judgment/freelance.md` (SF-40): the workflow from a freelance listing to a delivery faster than the client asked — anonymised intake, a kit check that fills each gap in its best home, a bid-or-not table, the proposal structure, delivery at the kit's engineering bar with synthetic data only, and a harvest step that updates the packs and releases the kit after every listing. Router row and an `ARCHITECTURE.md` § 1 route added. Judgment guides 41 → 42.
- `freelance/` library with two indexes and templates: `platforms/` (first pack: an Arabic-language marketplace — how a project runs, what the listing page shows about the proposal form and its rules, proposal practices, a pre-send checklist, and the official pages to read before the first bid; its official fee and account pages could not be read, so the pack states no fee or account rule, and single-listing observations are marked as such) and `projects/` (first pack: integrating an existing medical system with Saudi Arabia's national health-insurance exchange — the real work behind the wording, questions that change the price, a step plan with effort, building blocks such as one mutual-TLS gateway client, a durable message log, idempotent resend and a polling worker, best practices, common mistakes and an acceptance checklist, from the exchange's official FHIR implementation guide). `check-structure` enforces both pack shapes; `seed.mjs` `KIT_TOP` gains `freelance`.
- `CONTRIBUTING.md` § Hosting-platform policies (SF-41): seven things the kit never contains — content without the right to publish it, personal data, secrets, misleading name or logo use, harmful tooling or scraping against a service's terms, platform abuse, and unlawful, deceptive or abusive content — each tied to GitHub's current policy pages. The kit's `AGENTS.md` hard rule 8 and the pull request template carry it.
- `EXCELLENCE.md` § Ratchet protocol (SF-42): professionalism only rises or stays the same — nothing is removed or loosened unless the same change replaces it with something at least as strong; corrections count as gains; a regression found later is restored first. Kit `AGENTS.md` hard rule 9 and a pull request template item carry it.
- `06-LESSONS.md`: a new feature's rules repeated a check that already existed. `templates/docs/PRD.md` § 9 Definition of Ready gains the prevention: a feature names the existing features it sits next to, and its rules repeat none of theirs. Products seeded earlier add the line by hand.
- `DECISIONS.md`: SF-40, SF-41, SF-42.

### Changed

- `ARCHITECTURE.md` § 5 states what `check-structure` proves for pack sources exactly: a `YYYY-MM-DD` date in the Sources section, not a date on every row.
- `check-structure`'s English-only checks now catch Arabic script in every Arabic block of the Basic Multilingual Plane (base, supplement, extended-A and -B, and both presentation-form blocks), with a self-test; before, presentation-form text slipped through.

### Fixed

- The new freelance packs, before release, from two rounds of AI review checked against the official implementation guide: claims answered with errors are corrected and resubmitted rather than cancelled, a retry may return `queued` or the latest stored response, working days are compared with the client's calendar days, the test-data rule cites the page that states it, single-listing observations are marked as such, direct-client work skips the platform steps, and pack updates happen only in the kit's own repository.

## [2.16.0] - 2026-12-01

**An actor is one complete scope, never phases** (SF-39), **every fact sourced, trusted and current** (SF-37), **data protection by design with a breach playbook and a full risk register** (SF-38), and **nineteen new technology packs** across mobile, desktop, browser extensions, back end and web front end.

### Added

- `02-DELIVERY.md` § An actor is one complete scope, never phases (SF-39): before an actor's design run the agent gathers everything the actor will ever do from every part of the requirements, presents it as one task list with a count for the person to confirm, and tracks all of it up front with no phase epics, releases or labels; the next actor starts only at 100%. The requirements template replaces "Deferred Scope (Later Actors and Phases)" and "Future Roadmap — Phase 2" with **Later Actors** and **Ideas Not Yet Assigned**, the README template's roadmap becomes an actors table, the Jira pack template requires the complete list up front, and the template `check-delivery` fails a requirements file that splits work into phases (with a self-test). `DECISIONS.md`: SF-39; `06-LESSONS.md`: an actor split into phases looks finished when it is not.
- `CONTRIBUTING.md` § Sources and evidence (SF-37): every fact added to the kit is proved by a trusted (tier 1 primary, tier 2 recognised publisher), relevant and current source read in the same session and cited with a check date; blogs on third-party platforms, forums, social media, tutorials and AI answers are never evidence. `AGENTS.md` hard rule 7, an `EXCELLENCE.md` dimension and the technology pack template carry it.
- `check-structure`: fails a kit Markdown link to a host in `scripts/untrusted-source-hosts.json`, with a self-test.
- `DECISIONS.md`: SF-37.
- `07-judgment/data-protection.md` (SF-38): leak prevention by design (inventory and minimisation, encryption with separate keys, secrets, object-level and tenant authorisation, configuration, supply chain, log hygiene, detection, tested offline or immutable backups) and a breach playbook (confirm and start the clock, preserve evidence in minutes, contain, assess risk to people, notify per market — GDPR 72 hours and the individual-notice exceptions — recover, learn) with a register of every breach. Sourced from NIST SP 800-61 Rev. 3, NIST CSF 2.0, EDPB Guidelines 9/2022, the OWASP Top 10:2025 and cheat sheets, and CISA. Router row added; `incident-response.md` and `threat-modeling.md` link it.
- `07-judgment/compliance-ethics-risk.md` § The product risk register (SF-38): risk appetite, ten categories including positive risk, one likelihood × impact scale, owner-only acceptance of High risk, and an owner, proof and review date per risk, aligned with CSF 2.0 GOVERN.
- `templates/docs/SECURITY.md` § 15 Data Protection and Breach Response (DP-01 to DP-09) and a pre-launch checklist line; the old § 15–16 become § 16–17. `templates/docs/BRD.md` § 11 Risks is now a register. Products seeded earlier add both by hand.
- `DECISIONS.md`: SF-38. Judgment guides 40 → 41.
- `technologies/swift/` (Swift 6.4 slice): Swift 6 language mode, approachable concurrency (`-default-isolation MainActor`, `nonisolated(nonsending)`, `@concurrent`), typed throws, the API Design Guidelines and Swift Testing, from swift.org and Apple documentation.
- `technologies/swiftui/` (27 SDK slice): Observation data flow, `NavigationStack` / `NavigationSplitView`, the June 2026 SwiftUI additions, HIG typography and right-to-left, accessibility, privacy manifests and App Review readiness.
- `technologies/android/` (Compose 1.13 slice): Google's architecture recommendations with their recommendation levels, Compose state, effects, performance and stability, target API 36 behaviours on Android 16, R8 and profiles, security, and the AGP pin that satisfies both compileSdk 37.1 and Kotlin 2.4.21.
- `technologies/dart/` (3.14 slice): Effective Dart with its DO / DON'T / PREFER / AVOID levels, the core, recommended and `flutter_lints` sets, class modifiers and patterns, and the SDK-constraint gating of dot shorthands, private named parameters and primary constructors.
- `technologies/flutter/` (3.50 slice): the Flutter team's architecture recommendations with their levels, performance and accessibility baselines, testing, security updates on stable only, the move to `material_ui` / `cupertino_ui`, and the 3.44–3.50 deprecations with their replacements.
- `technologies/react-native/` (0.88 slice, Expo SDK 58): framework-first start, New Architecture and Strict TypeScript API, performance and `FlatList` tuning, secure storage, deep links and PKCE, SSL-pinning expiry, accessibility props, and the 0.87 removals and 0.88 deprecations. Read from the official docs source repository where reactnative.dev did not load.
- `technologies/electron/` (45 slice): the official 20-item security checklist, process model and validated IPC through `contextBridge`, fuses, the performance checklist, signing, notarisation and updates, and the 45.0 breaking changes (asynchronous `safeStorage`).
- `technologies/tauri/` (2 slice): the frontend–core trust boundary, explicit capabilities and permissions, the isolation pattern, CSP, async commands, development-server and supply-chain threats, signed updates, and the v1 allowlist migration. Read from the official docs source repository where v2.tauri.app did not load.
- `technologies/webextensions/` (Manifest V3 slice): service-worker lifecycle limits, no remotely hosted code, `declarativeNetRequest`, minimal and optional permissions, CSP, content-script message trust, the cross-browser `background` and `browser.*` rules for Chrome, Firefox and Safari, and Chrome Web Store policy.
- `technologies/python/` (3.15 slice): `pyproject.toml`, virtual environments, PEP 8, typing with deferred annotations, asyncio debug mode, logging, the standard library's security considerations, 3.15 lazy imports and UTF-8 default, and 3.14 template strings.
- `technologies/go/` (1.27 slice): Effective Go and the Code Review Comments, wrapped errors, `context`, consumer-side interfaces, goroutine lifetimes, `govulncheck`, fuzzing and the race detector, generic methods and `encoding/json/v2`.
- `technologies/nodejs/` (26 LTS slice): the LTS-only production rule and the annual cycle from Node.js 27, the event loop, the official threat list and its mitigations, the permission model's limits, type stripping, `node:test`, and the 26.0.0 removals and deprecations.
- `technologies/java/` (25 LTS slice): Oracle's LTS roadmap, final-only features from JDK 16 to 25, the Secure Coding Guidelines for Java SE, and notes on JDK 26 and 27.
- `technologies/django/` (6.1 slice): the official deployment checklist, security topics including user uploads, ORM optimisation and fetch modes, async limits, the Tasks framework's production caveat, and the 6.1 email deprecations.
- `technologies/fastapi/` (0.165 slice): `async def` versus threadpooled `def`, dependencies with `Annotated`, output models as a security filter, Argon2 hashing and expiring JWTs, CORS credentials, request size limits, and the 0.x breaking changes.
- `technologies/spring-boot/` (4.2 slice): Java 17–27 and Spring Framework 7.1 requirements, Actuator exposure and value sanitising, the development-only generated user, constructor injection, virtual threads and test slices.
- `technologies/angular/` (22 slice): the official style guide, signals and `computed()`, zoneless change detection as the default since v21, `@for` with `track`, Signal Forms, sanitisation with CSP and Trusted Types, and the 12-month major cycle with 24 months of support.
- `technologies/sveltekit/` (SvelteKit 3 with Svelte 5): runes and `$effect` as an escape hatch, server versus universal `load`, form actions with progressive enhancement, `$app/env/private` and `.server` modules, CSRF `trustedOrigins` and CSP, adapters, and the v3 migration (configuration in Vite, `#lib`, `$app/state`).
- `technologies/aspnet-core/` (10 slice): the official performance rules (no sync-over-async, `IHttpClientFactory`, request-scoped `HttpContext`), built-in Minimal API validation, Problem Details, secrets outside the app, HTTPS, rate limiting and OpenAPI 3.1. The .NET pack points web work to it.

### Changed

- Coverage: iOS native 8 → 55 %, Android native 20 → 58 %, cross-platform mobile 16 → 55 %, hybrid desktop 26 → 62 %, browser extensions 12 → 62 %, web apps 85 → 88 %, HTTP APIs 88 → 92 %, CLI and developer tools 36 → 50 %, ML 40 → 45 %, industry-surface breadth ~27 → ~38 %, studio default ~83 → ~86 %; technology packs 19 → 38. The Kotlin pack points Android work to the new pack.

- `06-LESSONS.md`: an AI reviewer's green check is not "no findings" (automated merges count its inline comments and the findings its review summaries list, and hold while any remain), holds them while the review was skipped or rate-limited, and gates that match URLs match them case-insensitively and ignore a terminal DNS dot.

### Fixed

- `07-judgment/context-window.md` cites the primary source for the memory-pointer pattern instead of a third-party blog post.
- The new technology packs, before release: over 100 AI-review findings, each checked against the official page and fixed, mostly missing conditions on advice that is only safe in some cases (zoneless migration, server-side XSRF, `UseRateLimiter`, `check --deploy --fail-level WARNING`, bulk writes skipping `save()`, direct `Response` objects skipping FastAPI's output filter, Starlette's credentialed wildcard CORS, `./...` for Go checks, `-P` versus `-I`, scoped values and executors, records and JPA entities, SvelteKit 3 `#lib` and `src/env`, Chrome's `devtools_page` namespace gap).

## [2.15.0] - 2026-12-01

**Business domains classified early and loaded on demand** (SF-34), **every launch market checked for fit, law and ethics with a plain warning** (SF-35), and **one always-on, stack-neutral code-quality bar** (SF-36).

### Added

- `07-judgment/code-quality.md` (always on): a priority order (correct, secure, readable, simple, changeable, fast enough) mapped to ISO/IEC 25010, sixteen core rules each linking a pack, a before-you-write procedure, a self-review checklist, a forbid table and an honest limit on what a bar can prove.
- `code-quality/`: sixteen single-file packs (naming; functions; comments, documentation and formatting; error handling; SOLID; separation of concerns; cohesion, coupling, DRY, KISS, YAGNI; object-oriented design; immutability and state; testability and tests; code smells and refactoring; maintainability; scalability and performance; concurrency; secure coding; logging, observability and configuration) and a `_pack-template/`. Each pack holds the principle, why it matters, best practices, common mistakes with fixes, a before/after example, a review checklist, relations and dated sources.
- `check-structure`: the `code-quality/` pack shape, and for `code-quality.md` its sections, its Always on router row and its links from `08-IMPLEMENTATION-DAY.md`, `human-code-review.md`, `technologies/README.md` and `ARCHITECTURE.md`.
- `DECISIONS.md`: SF-36.
- `07-judgment/markets.md`: the market selector. Three mandatory checks per launch market: market fit (Go, Adapt or No-go), legal (each capability Allowed, Licensed, Restricted or Prohibited; Prohibited is never designed around) and ethics; target-audience segments; a fixed plain warning shape; a method for markets without a pack; a record block for `requirements.md`, BRD, COMPLIANCE and DECISIONS; worked scenarios. Dated with **Last checked**.
- `markets/`: an on-demand library with four packs (Egypt, the Gulf countries, the United States, Europe including the UK and Switzerland) and a `_pack-template/`. Each pack holds a dated snapshot, target audience, language and culture, payments and pricing, laws by area with their authorities, restricted and licensed activities, infrastructure, ideas that fail there, best practices, common mistakes, a launch readiness checklist and sources.
- `check-structure`: the `markets/` pack shape, and for `markets.md` the date line, the three checks, the warning shape, the no-workaround rule and its links from `00-USAGE.md`, `01-STEPS.md`, `ARCHITECTURE.md` and `compliance-ethics-risk.md`, plus the template's Market line.
- `DECISIONS.md`: SF-35.
- `07-judgment/business-domains.md`: the selector. Two axes: strategic classification of each sub-domain (Core, Supporting, Generic) with its build-vs-buy and engineering-depth rules, and industry verticals matched from requirement keywords. A mandatory planning procedure, a record block for the product's `requirements.md` and DECISIONS, confusion pairs and worked scenarios.
- `business-domains/`: an on-demand library with nine packs (fintech and banking, e-commerce and retail, health and medical, logistics and supply chain, ERP and enterprise, education technology, telecom and media, property and travel, business SaaS) and a `_pack-template/`. Each pack holds the typical classification, core entities, critical workflows and invariants, compliance and security traps, scaling and concurrency bottlenecks, never do / must do, best practices, common mistakes with their cost and prevention, a production readiness checklist, architecture defaults, kit homes and dated sources.
- `check-structure`: the pack shape for `business-domains/` (one file, required sections, dated sources, index ↔ folders, English-only), and the links from `00-USAGE.md`, `01-STEPS.md` and `ARCHITECTURE.md` plus the template's Domain line.
- `DECISIONS.md`: SF-34.

### Changed

- `00-USAGE.md` step 3 and `01-STEPS.md` step 1: classify the business domains and check every launch market before the stack and the features; `01-STEPS.md` step 8 starts legal research from the market packs.
- `templates/requirements.md` § 1: a **Domain** line (verticals, Core, Supporting, Generic) and a **Market** line (markets, verdicts, audience). Products seeded earlier can add both by hand; nothing breaks without them.
- `07-judgment/compliance-ethics-risk.md`: Markets first now classifies each capability per market and links `markets.md`.
- `08-IMPLEMENTATION-DAY.md`, `07-judgment/human-code-review.md` and `technologies/README.md` apply and cite the code-quality bar; `technologies/README.md` no longer points to clean-code rules outside the kit. `templates/cursor-rules/clean-code.mdc` links the full reference; `seed.mjs --update` does not touch product files, so seeded products add that link to their `.cursor/rules/clean-code.mdc` by hand.
- `ARCHITECTURE.md` routes, areas and the § 5 table, the `07-judgment/README.md` router, `README.md`, `llms.txt`, `scripts/seed.mjs` (`KIT_TOP`) and the coverage atlas list the new guides and libraries. Judgment guides: 37 → 40.

## [2.14.0] - 2026-11-30

**Deploys verified by the serving commit, quieter AI review, bounded request schemas, and a translation workflow.** Lessons from a large open-source monorepo's CI, API and review setup, kept generic.

### Added

- `09-CI-CD.md` § Principles 8: a deploy is done when the new version is serving. Deploys are serialized per environment without cancelling a running one, required configuration is checked before touching the host, and the running build must be the commit just deployed with no service rolled back or paused, because hosts and orchestrators can report success after an automatic rollback or as soon as a deploy is queued.
- `09-CI-CD.md` § Principles 9: dependency updates grouped by what must move together, noisy packages weekly, runtime versions read from the project's own pin file, and auto-merge only for update types a required check exercises.
- `07-judgment/human-code-review.md` § Instructing an AI reviewer: problems only and silence as approval, severity order, precise missing-test and outdated-test rules with what not to flag, and a light test-quality check.
- `07-judgment/api-design.md` wire conventions: **Bounded inputs**, with one test that walks every route schema and fails on an unbounded field (ReDoS and oversized payloads).
- `07-judgment/languages.md` § Translation workflow: one source locale, other catalogs only through the translation path, CI checks every catalog's keys, placeholders and build, and messages stay whole.
- `technologies/typescript/best-practices.md`: detect unused files, exports and dependencies in CI.
- `check-structure`: keeps principle 8, the verified deploy template, the translation workflow and the AI reviewer section.

### Changed

- `templates/implementation/github-actions/deploy-production.yml` and `ci-with-staging-deploy.yml`: `concurrency` without cancelling, a guard that stops when the branch has moved past this run's commit, bounded hook and health requests, and a step that waits up to five minutes for the health endpoint to return the deployed commit. Products adopting the template add a `PRODUCTION_HEALTH_URL` (or `STAGING_HEALTH_URL`) repository variable and a health response that includes the build's commit.
- `templates/docs/SECURITY.md` CR-01: roll out HSTS with a short `max-age` first, raise it to at least a year with `includeSubDomains`, and add `preload` last.

## [2.13.0] - 2026-11-30

**Payment gateways chosen by market** (SF-33).

### Added

- `07-judgment/payment-gateways.md`: how the agent advises on a gateway (the seven questions that decide it, one recommendation with its reason and an alternative, recorded in the product's decision log); decision rules (the merchant's entity country first, the market's own payment method before more cards, one gateway across launch markets, a merchant of record for worldwide digital sales, licensed providers only, one narrow payment port); a market map for Egypt, Saudi Arabia, the United Arab Emirates, Kuwait, Qatar, Bahrain, Oman, the rest of the Arab world, Europe and the United Kingdom (including the iDEAL to Wero migration), the United States and Canada, India (UPI and the e-mandate rules), East and Southeast Asia, Australia, Latin America, Africa, Turkey and Pakistan; common mistakes; best practices; and a checklist. Provider facts carry a **Last checked** date and must be verified on official pages before use.
- `check-structure`: keeps the guide's date line, deciding sections and verify rule, and its link from `payments.md`.
- `DECISIONS.md`: SF-33.

### Changed

- `07-judgment/README.md` router, `ARCHITECTURE.md`, `04-FEATURE_SDLC.md`, `07-judgment/payments.md`, the finance & legal role card and the coverage atlas link the new guide. Judgment guides: 36 → 37.

## [2.12.0] - 2026-11-30

**Motivation lives in the conversation; artifacts stay professional** (SF-32).

### Added

- `EXCELLENCE.md` § Progress the person can feel: progress lines, level-up lines and emoji appear only in the agent's replies to the person. Everything written into a repository or tool stays plain production language: planning documents, prototype screens and copy, code, comments, tests, commits, pull requests, release notes, tracker items and day pages. The `docs/DELIVERY.md` progress table is a neutral status record.
- `check-structure`: fails when level-up output (`Level up:`) appears in any text file under `templates/`, with a self-probe. Navigation emoji and game-like features a product's own requirements call for stay allowed.
- `DECISIONS.md`: SF-32, which supersedes SF-31's emoji clause.

### Changed

- `templates/AGENTS.template.md`: "Show progress, in your replies only."

## [2.11.0] - 2026-11-30

**Most important actor first, a UI-only prototype built in one run, planning kept separate, the full lifecycle through production, an agent that advises at the person's level and runs each ask to the end, and progress the person can feel** (SF-29, SF-30, SF-31).

### Added

- `02-DELIVERY.md`:
  - **Choose the first actor:** the one the system cannot work without, named to the person with its reason and a recommended default.
  - **Design the actor's UI in one run:** blocking questions are asked before the run; the agent builds every screen and state through the full UX bar without stopping for partial approvals, then hands the whole actor over once.
  - **Repositories: planning is always separate:** 2 repositories for one application, 3 for a separate frontend and backend.
  - **The whole lifecycle:** each actor is integration-tested end to end on a test server before the next actor starts (loop step 5). **Going to production** happens once every actor has passed: choose and record the production host (never the test server by default), finish the foundations, and release with owner approval. **After production:** verify, operate, measure outcomes, and send every fix or new feature back through the same loop.
- `01-STEPS.md` step 24: close the actor, then the next one, then production.
- `EXCELLENCE.md` § Advise, adapt, and run each ask to the end (SF-30). The factory works like an operating system for building software:
  - At every step the agent recommends, gives the reason and one alternative, then follows the person's choice. It refuses only what Candor refuses: a red line, a weakened working workflow, or lower professionalism.
  - A newcomer gets a clear recommendation in plain words; a technical person gets a discussion of the trade-offs.
  - Questions that change the work are asked up front. Each ask is carried out completely, without partial check-ins, and reported once.
  - The kit `AGENTS.md` and the product AGENTS template link it, and `check-structure` enforces it.
- `EXCELLENCE.md` § Progress the person can feel (SF-31): light, professional gamification.
  - Milestones are the levels: requirements agreed, three per actor, and production live. They are kept in the product's new `docs/DELIVERY.md` § 5 Progress table and count only with evidence.
  - Every report carries one progress line; each milestone gets one short level-up line.
  - At most one emoji per message. No points, XP, badges or streaks.
  - The tour now tells the person they always see how far along they are.
- Template `scripts/check-delivery.mjs`: the product `docs/DELIVERY.md` must keep the new rules, the vendored `02-DELIVERY.md` must keep the five sections (including Going to production and After production), and `project-ui/README.md` must state UI and UX only.
- `DECISIONS.md`: SF-29, SF-30, SF-31.

### Changed

- `03-PROTOTYPE.md`: the prototype is **UI and UX only, with strictly no logic**. Look, copy, design and navigation are 100% production, so every button, link and menu goes where the product will, and every flow can be walked. Interaction a screen visibly does stays, including client-side form validation. A business rule's outcome is a mock state, never code that computes it. The prototype is never treated as the real project, and work continues until it matches production. Calls to a real API are forbidden; Track B's local mock server is the one allowed endpoint.
- The loop in `02-DELIVERY.md` and in the templates `docs/DELIVERY.md`, `project-ui/README.md`, `AGENTS.template.md` and `cursor-rules/project-ui-design.mdc` now carries these rules. A backend-only product runs the same one-run loop on its API explorer.

### Upgrading

- `seed.mjs --update` replaces only the vendored kit, so an existing product keeps its own `scripts/check-delivery.mjs` and stays green. To adopt the new gate, copy the template script and add the new rules to `docs/DELIVERY.md` and `project-ui/README.md` in the same change.

## [2.10.0] - 2026-11-30

**What the first browser integration taught.** Wiring a real single-page-app origin to a green cookie-auth API found six gaps that server-side tests had missed. Each one now has a generic prevention.

### Added

- `templates/docs/backend/TESTING.md` safety net:
  - **Browser origin:** a credentialed preflight from the SPA origin, with exposed headers, and an unlisted origin never echoed back.
  - **Side effects:** emails, notifications and jobs asserted with their expected count, never "at least once".
  - **Locales:** one framework message in each non-default locale, in that language.
  - **Contract variants:** a passing test for every accepted request variant, and the contract error for each error variant.
- `technologies/laravel/laravel-13/common-mistakes.md`: an unpublished `config/cors.php`, an unexposed `Content-Disposition`, a hand-registered `Registered` listener that sends two emails, locale folders missing framework files, and `Password::reset()` statuses that reveal unknown emails. Official refs for CORS, email verification and localization were checked 2026-11-30.
- `06-LESSONS.md`: the first real browser integration finds what server-side tests cannot.

### Changed

- `07-judgment/test-environments.md`: a frontend on a platform's shared domain (`*.vercel.app`, `*.netlify.app`) gets one origin through the platform's rewrites. CORS alone never fixes it.
- `07-judgment/api-clients.md`: example bodies follow the contract's current field names, and are checked against the request schema where the generator can.

## [2.9.0] - 2026-11-30

**First-contact tour** (SF-28). The first thing the factory shows a person new to it is a five-step, one-minute tour: what it is, what they do, what the agent does, why the result can be trusted, and that they stay in charge, ending with their first move.

### Added

- `EXCELLENCE.md` § First contact: the tour: when to show it (first reply to a new person, before anything else; again on request; never blocking requirements-driven planning), how (English by default, under about 200 words, one optional technical line), and the script.
- `templates/docs/OWNER_STANDING.md` § Factory tour: the status line that makes a seeded product show the tour once per person.
- `check-structure`: the tour section keeps five steps, the status section exists, and `AGENTS.md`, `00-USAGE.md` and `templates/AGENTS.template.md` link the tour.
- `DECISIONS.md`: SF-28.

### Changed

- `AGENTS.md`, `templates/AGENTS.template.md`, `00-USAGE.md`: link the tour.

## [2.8.0] - 2026-11-30

**Database engineering and API wire conventions.** Gaps found by comparing a stack-agnostic backend-engineering notes collection (topic map from the roadmap.sh backend, SQL, PostgreSQL, API design, API security and performance roadmaps) with the kit; distilled in original prose against primary sources (RFCs, OWASP, PostgreSQL and MySQL docs). Topics the kit already owns (CI hardening, system design, architecture patterns, threat modeling, DSA) were left as they are.

### Added

- `07-judgment/database-engineering.md`: constraints as invariants, expand/contract migrations with lock checks and batched backfills, default isolation per engine and lost-update fixes, deadlock and serialization retries, index and plan evidence, connection-pool arithmetic. Router and atlas rows.
- `07-judgment/api-design.md` § Wire conventions: RFC 9457 Problem Details, keyset pagination with a maximum page size, `ETag` / `If-Match` against lost updates, `no-store` for personal data, `429` with `Retry-After`, `202` for long work, `Deprecation` (RFC 9745) and `Sunset` (RFC 8594), credentials never in query strings, writable-field allowlists (OWASP API3:2023); sources section.
- `templates/docs/backend/TESTING.md`: concurrent-write and migration rows in the safety net; a pre-launch load-test bar.

### Changed

- `company/security-engineer/playbook.md`: OWASP minimum Argon2id and bcrypt settings, mass assignment, server-side request forgery.
- `company/devops-engineer/playbook.md`: graceful shutdown on `SIGTERM`, with a quality-bar line.
- `company/backend-engineer/`: links the database guide from the role card and the query step.

## [2.7.0] - 2026-11-29

**Cognitive load, comp fidelity and release foundations.** Distilled from Impeccable 4.12.0 (Apache-2.0) in original prose.

### Added

- `templates/project-ui/PRE-DELIVERY-UX.md`:
  - **Cognitive load:** one primary action per view, no more than about four things weighed at once, decision context kept on screen, plain terms, consistent actions.
  - **Frames and sanity:** compare the build against an approved comp side by side at the comp's width instead of trusting that a recreation matches.
- `09-CI-CD.md` § Foundations before the first production release: not-found page, app icons, share image, error tracking, reversible migrations, no giant files, a README that runs, real packages.

### Changed

- `03-PROTOTYPE.md`: the Impeccable detector example pins `impeccable@4.12.0`, and the Impeccable row names its `foundations` command.
- `templates/.github/workflows/ci.yml`: the commented detector step pins `impeccable@4.12.0`.
- `company/ux-ui-designer/README.md`: source added.

## [2.6.0] - 2026-11-29

**Forms, navigation and the WCAG 2.2 gaps.** The pre-delivery checklist now covers how forms fail and recover, how navigation keeps state, how data and charts stay readable, and the WCAG 2.2 criteria teams most often miss. Distilled from UI UX Pro Max (MIT) in original prose.

### Added

- `templates/project-ui/PRE-DELIVERY-UX.md`:
  - **Accessibility and focus:** the 24×24 CSS px target floor, 3:1 non-text contrast, focus not hidden by sticky UI, drag alternatives, paste-friendly sign-in, icon semantics, dialog focus, a separate dark-theme contrast check.
  - **Forms and feedback:** keep input after a failed submit, no premature validation, linked inline errors plus an error summary, submit not pre-disabled, forgiving formats, an unsaved-changes guard, no repeat entry, persistent errors.
  - **Navigation and state:** a URL per key screen, back restores state, current location marked, focus on route change, consistent help, unavailable destinations explained.
  - **Data, tables and charts:** locale formatting and tabular figures, text and table alternatives, loading, empty and error states.

### Changed

- `03-PROTOTYPE.md` § Design Skills: the UI UX Pro Max row points to the distilled checklist and says its search results never overrule product docs.
- `templates/project-ui/PRE-DELIVERY-UX.md`: the defect-log and screen-index lines are back under **Frames and sanity**, where the 2.5.0 speed block had displaced them.
- `company/ux-ui-designer/README.md`: source added.

## [2.5.1] - 2026-11-29

**Added value only.** The placement ladder now opens with the bar every addition must clear.

### Changed

- `ARCHITECTURE.md` § 5: an addition must make the kit more professional; material mined from an outside source enters only where it fills a real gap, in original prose with the source cited, and a source with nothing worth adding adds nothing.

## [2.5.0] - 2026-11-29

**Copy and layout taste, distilled.** The project-ui templates now name the copy habits that make a page read as model-written, each with its replacement, and the prototype checklist adds real-browser widths and a speed budget for public pages. Distilled from Taste Skill 2.5.1 (MIT) in original prose.

### Added

- `templates/project-ui/ANTI-SLOP.md`: a **Copy tells** table (each model-written habit with the move that replaces it, plus the over-correction warning) and five visual tells: captions under pictures, carousels and timed tabs, effects on non-technical subjects, uneven content edges, visual slots that never draw.
- `templates/project-ui/PRE-DELIVERY-UX.md`: real-browser screenshots at 1440, 1024, 768 and 390 plus a 320 overflow walk, and a **Speed and weight** block for public pages (image sizing and loading, fonts, layout shift, composite-only motion).
- `03-PROTOTYPE.md` § Landing Page: first-screen and heading/button copy rules, one idea per section, equal content edges.
- `company/ux-ui-designer/`: two anti-patterns (generic copy, judging from memory) and the source.

### Changed

- `03-PROTOTYPE.md` § Design Skills: the Taste skill row now names its current single skill and limits it to public marketing pages, under `DESIGN.md`.

## [2.4.0] - 2026-11-29

**Google Cloud, AWS and Laravel Cloud.** The test-environments guide now covers the three largest clouds side by side, and the Laravel pack says when Laravel Cloud fits. Distilled from each provider's official documentation.

### Added

- `07-judgment/test-environments.md` § 1, provider notes:
  - OCI Always Free ARM, home region only;
  - Google Cloud's always-free `e2-micro` exists only in three US regions;
  - Cloud Run's default request-based billing cuts CPU after the response, so background workers stall;
  - AWS accounts since 15 July 2025 get credits and a six-month free plan, a trial rather than an always-free host;
  - framework-native platforms are judged in the stack's pack.
- § 6 rows, written provider-neutrally with OCI, Google Cloud and AWS names:
  - **Machine identity:** OIDC federation to an AWS IAM role or Google Workload Identity Federation, trust scoped to one repository and branch, one identity per pipeline, no Editor role on default identities.
  - **Public IPv4:** AWS bills every address hourly, idle Elastic IPs included.
  - **Secrets:** provider secret managers with pinned versions, and a `0600` env file as the VM floor.
- `technologies/laravel/best-practices.md` § 9, judging Laravel Cloud:
  - a paid entry plan, so set the spending limit;
  - hibernation wakes for requests and scheduled tasks but not queued jobs;
  - build commands run without root, so check headless browsers, binaries and database extensions first;
  - preview environments per pull request for frontend integration;
  - keep the exit path working.
  - Six dated official references.

### Changed

- § 6 identity row: no root access keys, several MFA devices, and a daily administrator in AWS IAM Identity Center.
- § 6 cost row: alerts only notify; the hard-stop options are AWS budget actions and Google spend caps, and Google's scripted "disable billing" stops every service in the project.
- § 6 metadata row: AWS can make IMDSv2 the account default.
- § 6 network row: Google's `default` network allows SSH, RDP and ICMP from anywhere, so delete those rules or use a custom-mode network.
- § 6 SSH row: AWS Session Manager and Google IAP (`35.235.240.0/20`) next to OCI Bastion.
- The atlas row is 88.

## [2.3.0] - 2026-11-29

**Operate the cloud account and host safely.** `07-judgment/test-environments.md` gains § 6, distilled from the Oracle Cloud Infrastructure documentation and written so it maps onto any major provider.

### Added

- `07-judgment/test-environments.md` § 6, a table of provider-recommended operations:
  - **Account:** no daily work as the root or tenancy administrator (a named least-privilege user with MFA, few administrators); one container per environment (compartment, account, project, resource group); a budget with actual and forecast alerts as a tripwire (alerts are evaluated daily).
  - **Host:** instance metadata v2 only; per-instance network rule groups over subnet lists; SSH limited to operator addresses or a bastion service, keys only; boot-volume backup policies plus a database dump and one proven restore; scheduled OS security updates.
  - **Limits:** service limits read by scope, and the exact Always Free idle-reclaim thresholds.
- Two anti-patterns (working as the account administrator; "free tier cannot cost money"); the Day workflow hook runs § 6 before a host is shared.

### Changed

- § 2: ephemeral public IPs survive a stop but are deleted on terminate; reserve one when DNS or allow-lists must not change. The atlas row is 85.

## [2.2.0] - 2026-11-29

**Test and staging servers.** A new judgment guide captures what a first free-host bring-up teaches, so the next product avoids the late surprises.

### Added

- `07-judgment/test-environments.md`, routed from `07-judgment/README.md`:
  - **§ 1** choose a host from the stack's processes and memory, with free-tier disqualifiers (sleeps when idle, no worker, database expiry, too little memory, trial only);
  - **§ 2** provision the machine (personal vs company account, home region chosen on purpose because it cannot change, standard TOTP MFA, standard LTS image matching the CPU, another availability domain on "out of capacity", public subnet routed to an internet gateway with a real public IPv4) and prove the CPU architecture (`linux/arm64` images, distribution browser packages, multi-arch `buildx` when one image serves both, first build plus binary smoke);
  - **§ 3** certificate-safe names (shared wildcard-DNS services off the Public Suffix List share one rate limit; IP certificates need the short-lived profile);
  - **§ 4** cookie-based SPA auth topology (shared registrable domain, one-origin path routing for tests, credentialed CORS with named origins for split subdomains, trusted proxies);
  - **§ 5** an eleven-step bring-up checklist (SSH key permissions with `chmod 400` and the Windows `icacls` fix, two firewalls (cloud rules plus the OS `iptables` reject rules, persisted), official engine install with the `docker` group, read-only deploy keys or fine-grained one-repository expiring tokens, a server-only Compose override with `!override` / `!reset` proven by `docker compose config`, env precedence, ACLs, no default seeded users on public hosts, per-process smoke, mail catcher on loopback, written update procedure).
- `06-LESSONS.md`: cookie auth that works on localhost proves nothing about the server.

### Changed

- `09-CI-CD.md` Phase B and the DevOps role card link the guide; the coverage atlas gains a row; README guide counts are 35.

## [2.1.1] - 2026-11-29

The image-drift lesson now sits where the mistake is made: when an agent adds a package, and when it writes backend CI.

### Changed

- `07-judgment/packages.md` § Verification checklist: **Runtime image** row. Every extension, system binary or font a new package needs (transitive ones included, e.g. `ext-sockets` for a headless-browser client) goes into the container image in the same PR, proven by CI's image build and smoke.
- `09-CI-CD.md` § Backend: a repo that ships a container image runs a separate `docker-image` build-and-smoke job, because the test job's setup action has extensions the image may lack.
- `06-LESSONS.md` § Green CI does not mean the image builds links the new checklist row.

## [2.1.0] - 2026-11-29

**The reader is the AI agent** (SF-27). The kit now says outright that it is written for AI agents, not people: a person, technical or not, works through their agent, which reads the factory, acts, and explains the result in the person's words. Seeded repositories that were green stay green.

### Added

- `EXCELLENCE.md` § Who reads this factory: the single home of the rule. Authors write every document as instructions to an agent; the agent serving a person makes the calls the factory already settles, never hands the person a kit path to read, explains in their words and asks only questions that change the work, each with a recommended default; only the `README.md` landing and `00-USAGE.md` address a person.
- `ARCHITECTURE.md` § 4 rule 10 (written for the agent reader) and the § 5 weak-agent test hold authors to it.
- `scripts/check-structure.mjs`: the section must exist and `AGENTS.md`, `ARCHITECTURE.md`, `README.md`, `00-USAGE.md` and `templates/AGENTS.template.md` must link it (self-probe; proven red when the template link is removed).

### Changed

- Kit `AGENTS.md` opens by telling the agent it is the kit's reader. `templates/AGENTS.template.md` § Communication: you read the factory, the owner does not; the owner may not be technical.
- `README.md` § Who this is for and `00-USAGE.md` tell a person they never have to read the kit; `EXCELLENCE.md` speaks of software people build through their AI agents, not "human + AI teams".

### Migration (vendored copies)

1. From a fresh clone of the v2.1.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. Add the "You read the factory; the owner does not" bullet from `templates/AGENTS.template.md` § Communication to your `AGENTS.md`.

## [2.0.0] - 2026-11-29

**One file per library pack**, a **company of role playbooks** the agent picks up by itself, every new test proven to fail without its fix, required checks that fail closed, and a hard cap on the human review queue. Every design-pattern, architecture-pattern, system-design and language pack is now a single `README.md`, so an agent learns a pattern or a locale in one read; about 10,000 lines of text that repeated in every pack (identical `implementation.md` / `trade-offs.md`, including code sketches that did nothing) are gone, and what they shared lives once in each library README. Major because the pack shape changed (SF-25); otherwise seeded repositories that were green stay green.

### Changed

- `design-patterns/` (22 packs) and `languages/` (5 packs): each pack's six files merged into one `README.md`, content kept verbatim under fixed sections (design patterns: § Use when, § Avoid when, § Problem and solution, § Applicability, § Implementation, § Trade-offs, § Relations, § Sources; languages: § UI / UX, § Frontend, § Backend / API, § Data and search, § Pitfalls, § Sources). Locale characters in examples are now `code` spans.
- `architecture-patterns/` (44 packs) and `system-design/` (24 packs): one `README.md` each with the pattern-specific content (problem and forces, naive approach, solution, analogy, structure, use / avoid, simpler alternative first, platform-native first, relations, sources). The cross-pack method — steps, risk-boundary tests, costs, misuse and the review checklist — is written once in each library README § Applying a pack.
- All four `_pack-template/` folders are single-file templates.
- `scripts/check-structure.mjs`: one shared pack gate replaces four copies — exactly one `README.md` per pack, required sections, Checked dates in Sources, index ↔ folders, English outside code spans for locales — with a self-probe on a broken fixture (the old probes only checked that a file they never wrote was missing).
- `ARCHITECTURE.md` § 3 and § 5, `languages/README.md`, `07-judgment/languages.md` and `07-judgment/architecture-patterns.md` point at sections instead of sub-files.

### Added

- `company/` (SF-24): twelve role playbooks — product manager, business analyst, UX/UI designer, software architect, frontend, backend, DevOps, QA, security, growth, customer success, finance & legal. Each role has a `README.md` card (mission, open-when, decides / proposes / never decides, outputs in product coordinates, hand-offs, kit homes, sources) and a `playbook.md` (method, quality bar, anti-patterns, questions that open the work), plus `_pack-template/`. Selected by the ask through `07-judgment/studio-company.md` § Role playbooks; routed from `07-judgment/README.md`, `ARCHITECTURE.md` § 1, `templates/AGENTS.template.md` § Company roles and `templates/docs/STUDIO_ORG.md`. `scripts/check-structure.mjs` enforces roles table ↔ folders, the required sections and English-only, with a self-probe. Finance & legal output is a draft for qualified professional review.
- Best-home placement (SF-26): `ARCHITECTURE.md` § 5 opens with a placement ladder (existing owner → lesson with Prevention → method stage → judgment guide with a router trigger → library pack → template) and a weak-agent test, so any agent adding to the kit puts each thing where agents on the matching route already look; `AGENTS.md` hard rule 3 and `CONTRIBUTING.md` step 4 point there. `scripts/check-structure.mjs` fails any kit document not reachable by links from `AGENTS.md` or `README.md` (self-probe on a planted orphan). It found the twelve role playbooks unreachable; every role card now links its `playbook.md`.
- `templates/implementation/scripts/prove-test.mjs`: negative-test proof. Runs the focused test with the fix (it must pass, so a missing or broken command can never read as proof), reverses the non-test part of `<base>...HEAD`, requires the test to **fail**, and restores the tree (also on error or Ctrl+C, which yields no verdict); refuses a dirty tree, untracked files included. Cross-platform (quotes arguments for the Windows shell). Exercised by `scripts/check-seed.mjs` scenario F: PROVEN, FAILED for a vacuous test, MISCONFIGURED for a broken command, dirty-tree and untracked-file refusal, restore.
- `07-judgment/verification-engineering.md`: verification budget; § Checks the judge runs that no gate makes (prove the test, existing tests are load-bearing, read the diff cold, scope + criterion literally, reject when uncertain, a critic lens for load-bearing changes, fixed verdict block); § Fail closed (a required check that cannot run is red, quote the verdict, a green scheduled run is not a done task, never silently truncate); § Migrations: name the oracle first. Two checklist items.
- `07-judgment/software-factory.md`: rules 9–13 (review-queue back-pressure, autonomy tracks consequence + tier-bleed, silence means stop, discovery and repair are separate runs, hooks are a guardrail while branch protection is the boundary) and § Constraint tuning (tighten fast, repeated reviewer catch → deterministic check, loosen only on a named run of evidence, never-loosen list).
- `04-FEATURE_SDLC.md`: design gate asks for the three least-confident decisions, what is deliberately not done, a tracer slice 0 and a migration oracle; verification gate requires new tests proven to fail without the fix.
- `06-LESSONS.md`: three lessons with preventions; `07-judgment/delegation.md` review step links the proof.

- `07-judgment/human-code-review.md`: review axes for essential vs accidental complexity (state, options, knowledge duplication), error handling that surfaces failures, and tests at the public seam; two checklist items.
- `07-judgment/incident-response.md` § Before the incident (observability readiness): actionable alerts, RED / USE, tail latency and fan-out, structured logs with a propagated request id, tracing across process boundaries, a known performance baseline, stoppable releases.
- `07-judgment/architecture-patterns.md`: forbid rows for splitting services before the modular monolith hurts, one stack per team, and mandated migrations. `07-judgment/ci-hardening.md`: toolchain trust (official installers or pinned digests). `07-judgment/software-factory.md`: WIP limits and pull; delivery outputs vs product outcomes and vanity metrics.
- `02-DELIVERY.md`: experiments to learn are not cut-down products. `templates/docs/backend/TESTING.md` principle 7: a new behavior is the reason for a test; fake only the boundary you own.

Distilled (judgment only) from [addyosmani/factory](https://github.com/addyosmani/factory) (MIT; its installer, routines and labels are not vendored) and from classic engineering works cited in each guide (Moseley & Marks, Armstrong, Cooper, Beck, Sridharan, Fowler, Ranney, Anderson, Perri, Thompson).

### Migration (vendored copies)

1. From a fresh clone of the v2.0.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. If your docs link to a pack sub-file (for example `…/circuit-breaker/implementation.md` or `…/arabic/data-and-search.md`), point the link at the pack's `README.md` (sections: `#implementation`, `#data-and-search`, …). If you added your own multi-file pack to a vendored copy (not recommended — packs belong upstream), merge it into one `README.md` with the library's sections from `_pack-template/`.
3. Add the **Company roles** section from `templates/AGENTS.template.md` to your `AGENTS.md` so agents open `software-factory-all-in-one/company/` by themselves; optionally the role-playbooks sentence in `docs/STUDIO_ORG.md` and principle 7 in `docs/backend/TESTING.md`.
4. Optional, implementation repos: copy `templates/implementation/scripts/prove-test.mjs` to `scripts/` and run it at review time (`node scripts/prove-test.mjs <base-sha> -- <focused test command>`).

## [1.6.0] - 2026-11-28

Every mistake becomes a lesson **with an enforced prevention**, captured automatically in any session; and the local Docker image is built and smoked in CI so it cannot drift from the lockfile. Seeded repositories that were green stay green.

### Added

- `templates/implementation/github-actions/backend-ci.yml` job `docker-image` (its steps skip until `docker/Dockerfile` exists): builds the image and runs `docker/smoke-image.sh`.
- `scripts/check-structure.mjs` fails on `hashFiles()` in a job-level `if` (GitHub rejects such a workflow; it is allowed only in step conditions). Self-tested, and proven on a planted probe workflow.
- `templates/implementation/docker/smoke-image.sh`: fails when `.env`, `tests/` or dev dependencies are inside the image or `composer check-platform-reqs --no-dev` fails; slot for the riskiest runtime binary. Verified on a real image, both passing and with a planted `.env`.
- `templates/docs/learning-from-mistakes/docker-image-drift-from-lockfile.md` and a `06-LESSONS.md` bullet: green CI does not mean the image builds.
- `templates/docs/DOCKER.md` rules + checklist: Dockerfile-specific ignore file name (`docker/Dockerfile.dockerignore`), image mirrors the lockfile, anonymous volumes for dependencies under a bind mount with `-V`, writable home for non-root runtime users, `--user root` for one-off writers of host files plus writable dirs on native Linux (UID mismatch); `templates/docs/backend/DOCKER.md` per-extension line.

### Changed

- Lesson capture (`08-IMPLEMENTATION-DAY.md` § Lesson capture and closeout step 9, `templates/docs/learning-from-mistakes/README.md`, `templates/docs/OWNER_STANDING.md`, `templates/AGENTS.template.md`, `06-LESSONS.md`): triggers on **every** mistake in **any** session (not only day closeout), lands in the factory rather than being proposed, and each lesson carries a **Prevention** (gate, test, checklist or template fix). The learning-from-mistakes template gains a `## Prevention` section.
- `templates/docs/DOCKER.md` no longer tells you to interpolate `${APP_KEY}` with `--env-file`: Compose reads `.env` next to the compose file, and a blank real env var beats the mounted `.env`. Do not set app secrets in Compose.

### Migration (vendored copies)

1. From a fresh clone of the v1.6.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. `--update` replaces only the vendored kit, not your product files. Update the lesson-capture wording by hand where you kept the template text, without overwriting product-specific content: `AGENTS.md` (the learning-from-mistakes line, now from `templates/AGENTS.template.md`), `docs/OWNER_STANDING.md` § Automatic factory improvement (first bullet), and `docs/learning-from-mistakes/README.md` (§ When to write, the `## Prevention` template section, § Promote to the factory).
3. Implementation repos with a `docker/Dockerfile`: copy `templates/implementation/docker/smoke-image.sh` to `docker/` and add the `docker-image` job; rename `docker/.dockerignore` to `docker/Dockerfile.dockerignore` if you build with `-f docker/Dockerfile`; drop `APP_KEY: ${APP_KEY}` only from services that mount the app `.env` (otherwise that mapping is the key's only source — give it another before removing it).

## [1.5.0] - 2026-11-28

API client packs are runnable on import: import → local environment → Send works, auth flow included, with a gate that enforces it. Seeded repositories that were green stay green.

### Added

- `07-judgment/api-clients.md` § Runnable on import, plus adopt rule 9: import → local env → Send works, auth flow included. The server owns `Accept` (JSON on API paths before routing, so guests get a JSON 401 instead of an HTML error or a login redirect); spec and packs own `Content-Type`; packs send `Origin`/`Referer` from `frontendUrl` and fetch the CSRF token in a request-level pre-request script; stateful-domain lists include the frontend port. New forbid row and two common mistakes.
- `templates/implementation/scripts/check-api-clients.mjs` fails when a Postman request with a body lacks `Content-Type` and, with `inventory.auth = "cookie-session"`, when a session request lacks `Origin` or an unsafe one lacks the CSRF pre-request. It walks nested folders and ignores disabled headers and scripts.

### Changed

- Apidog imports the **Postman pack** for running (OpenAPI cannot carry scripts); OpenAPI stays the reviewable description. Insomnia is documented as not a verified runnable client for cookie sessions (its Postman import lists `request`-object operations as a limitation). `frontendUrl` must be an origin, with port, in the server's stateful-domains list. Postman/Insomnia/Apidog templates gain `frontendUrl`, `Origin`/`Referer`, and the CSRF pre-request on the login sample. One-line lesson in `06-LESSONS.md`.

### Migration (vendored copies)

1. From a fresh clone of the v1.5.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. Optional: add `"auth": "cookie-session"` to `docs/api-clients/inventory.json` if your product uses cookie sessions, regenerate, and copy the updated `check-api-clients.mjs`. Existing green repositories stay green until they opt in, apart from the generic `Content-Type`-on-body check.

## [1.4.1] - 2026-11-28

### Added

- Docker Compose / Laravel local trap: `templates/docs/learning-from-mistakes/laravel-serve-strips-compose-env.md` — default `artisan serve` strips Compose `DB_HOST` so a mounted host `.env` (`127.0.0.1`) wins inside the container; HTTP fails while CLI looks fine. Fix: `serve --no-reload` on the Compose API command/CMD. Wired into `templates/docs/DOCKER.md`, `templates/docs/backend/DOCKER.md`, and `06-LESSONS.md`.

### Migration (vendored copies)

1. From a fresh clone of the v1.4.1 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. No product-file edits required for green CI. Optional: copy the new learning-from-mistakes sample and Docker checklist lines into implementation Docker docs if you maintain them by hand.

## [1.4.0] - 2026-11-28

Security depth: threat modeling, CI workflow hardening, incident response and vet-before-install for outside agent skills, with a structure gate that enforces the mechanical parts on the kit's own workflows and text. Plus the Kotlin 2.4 pack. Seeded repositories that were green stay green.

### Added

- `technologies/kotlin/` — Kotlin 2.4 pack (K2-only compiler; 2.4 Stable features, deprecations and removals from the 2.4 compatibility guide; Gradle/AGP support range) from [kotlinlang.org/docs](https://kotlinlang.org/docs/home.html).
- `07-judgment/threat-modeling.md` — four questions per changed trust boundary, STRIDE only where plausible, one abuse-case test per kept threat, depth by risk; wired into the FEATURE_SDLC threat-modeling module.
- `07-judgment/ci-hardening.md` — GitHub Actions threat model: trigger trust matrix, `${{ }}` script injection and the `env:` fix, least-privilege `permissions:`, lockfile or SHA pins, `persist-credentials`, secrets, OIDC, checksum-verified tool downloads, self-hosted runners, severity scale; checked against GitHub's current secure-use reference.
- `07-judgment/incident-response.md` — mitigate first, evidence timeline, postmortem triggers, blameless fishbone → 5 whys, typed Detect / Mitigate / Prevent actions, postmortem skeleton for implementation repositories.
- `07-judgment/agent-skills.md` § Vetting before you install — hidden directives, invisible or bidi text, excessive agency, tool shadowing, silent exfiltration, unpinned fetches, encoded payloads (OWASP LLM Top 10 mapping).
- `08-IMPLEMENTATION-DAY.md` gate 12 (security boundary: threat model + workflow edits); one-line lessons in `06-LESSONS.md`; three prompts in `05-PROMPTS.md`; router rows and an adopt/forbid row for community agent collections in `07-judgment/README.md` and `templates/docs/JUDGMENT.md`.
- `scripts/check-structure.mjs` — every kit and template workflow that defines jobs declares a top-level `permissions:`, declares no `pull_request_target` trigger under `on:`, and never interpolates an attacker-controllable context (issue/PR/comment/review text, `head_ref`, commit messages) inside a `run:` or `script:` value (dot or `['index']` access; block, quoted or plain values, including expressions split across lines and comment lines); kit text files (`.md`, `.mdc`, scripts, YAML, JSON, …) contain none of U+200B–U+200F, U+061C, U+2060, U+FEFF, U+202A–U+202E, U+2066–U+2069. Both checks are self-tested.

### Changed

- Kit CI and the backend/frontend workflow skeletons check out with `persist-credentials: false` (none of those jobs push). Implementation repositories that copied the skeletons can add the same two lines.
- `09-CI-CD.md` principle 5 names GitHub's workflow-dependency lockfile as the stronger option where adopted, and links the hardening checklist.
- `templates/docs/DEPLOYMENT.md` § Rollback and Recovery links the incident-response guide.
- `templates/docs/COMPLIANCE.md` adds DP-04 (breach-notice recipients, deadlines and sender per market) and a matching pre-launch checklist line, so the incident guide's legal step has a home.

### Migration (vendored copies)

1. From a fresh clone of the v1.4.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. No product-file edits are required for green CI. Optional: add `persist-credentials: false` to the checkout step of implementation workflows that never push, and run the `ci-hardening.md` checklist over your own `.github/workflows/`. Products already past launch: add a DP-04 row to `docs/COMPLIANCE.md` by hand (`seed.mjs --update` never touches product files).

## [1.3.0] - 2026-11-28

On-demand craft libraries and English-only kit docs: architecture patterns, system design, human-language locale packs, TypeScript 7.0, API-client templates, and public discoverability. Seeded repositories that were green stay green.

### Added

- `technologies/typescript/` — TypeScript 7.0 pack (Handbook + TSConfig + 6.0/7.0 defaults; side-by-side TS 6 for API tools) from [typescriptlang.org/docs](https://www.typescriptlang.org/docs/).
- `languages/` — on-demand locale craft library (Arabic, English, German, French, Spanish) with `07-judgment/languages.md` selector (SF-23); English-only instruction prose.
- `scripts/check-structure.mjs` — language-pack gate (six files, Sources dates, index ↔ folders, no Arabic script in pack README).
- `system-design/` — on-demand large-scale system design library (24 packs; primer topic–inspired; original English prose) with `07-judgment/system-design.md` selector (SF-22).
- `scripts/check-structure.mjs` — system-design pack gate (six files, Sources Checked dates, index ↔ folders).
- `architecture-patterns/` — on-demand cloud/distributed architecture library (44 packs; Azure Architecture Center catalog–inspired; original prose) with `07-judgment/architecture-patterns.md` selector (SF-20).
- `scripts/check-structure.mjs` — architecture-pattern pack gate (six files, Sources Checked dates, index ↔ folders) parallel to design-patterns.
- **SF-21 English-only kit documentation:** remove non-English SEO aliases; README / `llms.txt` / standing state that all factory instructions stay English (including future language/i18n craft folders).
- Public kit discoverability (SF-19): README direct answer + English aliases (software-factory / software-factory-all-in-one), who-for table, FAQ for search/AI prompts; optional root [`llms.txt`](llms.txt) (explicitly not a Google Search requirement). Judgment cross-link in [`07-judgment/seo-geo.md`](07-judgment/seo-geo.md).
- Always-current API clients: OpenAPI 3.1 as machine hub ([openapis.org](https://www.openapis.org/) / [Swagger](https://swagger.io/)), regenerate from day one, CI drift + optional framework route parity, day gate in `08-IMPLEMENTATION-DAY.md` (SF-17).
- Judgment + templates for HTTP API client packs: Postman Collection v2.1, Insomnia export, and Apidog-via-OpenAPI under `templates/docs/api-clients/`, with guide [`07-judgment/api-clients.md`](07-judgment/api-clients.md) (SF-17). One inventory → many clients; contract stays SoT.

### Changed

- `languages/arabic/` — deeper Arabic text craft: display-vs-index normalization (alef/yeh/teh-marbuta, tatweel, tashkeel), digits policy, no Latin transliteration in product storage, when to use a verified Arabic NLP package; judgment selector rows updated. Distilled from CAMeL Lab / CAMeL Tools concepts (not vendored).

### Migration (vendored copies)

1. From a fresh clone of the v1.3.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. No product-file edits are required for green CI. Open new on-demand libraries only through their judgment selectors (`architecture-patterns`, `system-design`, `languages`) when a change earns them.
3. If the product uses TypeScript, open `technologies/typescript/` and keep the product `typescript` pin under SRS/ADR (do not silent-bump).

## [1.2.0] - 2026-11-27

Supply-chain pinning is now enforced: every action in the kit's CI and in the workflow templates is pinned to a commit SHA (container actions to an image digest), and the structure gate fails on any that is not. Seeded repositories that were green stay green.

### Added

- `scripts/check-structure.mjs` fails when a workflow under `.github/workflows/` or `templates/**/github-actions/` uses an action that is not pinned to a full commit SHA with a version comment (commented-out steps included); container actions (`docker://`) must pin an image digest (`@sha256:…`); only local `./` actions are exempt.

### Fixed

- The implementation workflow skeletons (`templates/implementation/github-actions/backend-ci.yml`, `frontend-ci.yml`) used `@v4` / `@v2` tags although their README and the kit CI require SHA pins. They now pin the releases verified on 2026-11-27: `actions/checkout` v7.0.1, `actions/setup-node` v7.1.0, `actions/upload-artifact` v7.0.2, `shivammathur/setup-php` 2.40.0. Implementation repositories that copied the old skeletons: pin your own workflows the same way; the new majors need a current runner (fine on GitHub-hosted runners; update self-hosted ones first).
- The pin check reads `uses:` only where it is a key: text inside a block scalar (a `run: |` script or heredoc) is ignored, quoted keys (`"uses":`) and quoted values are understood.

## [1.1.1] - 2026-11-27

Review rules are consistent: an AI pull request reviewer is optional, and every review slot still needs a reviewer other than the builder. Seeded repositories that were green stay green; the entry below ends with a manual wording update for existing repositories.

### Changed

- An AI pull request reviewer is optional everywhere, as 1.0.0 decided: the closeout order, review checklists, lessons and seat tables in `01`, `04`, `05`, `06`, `08`, `09`, seven judgment guides (`human-code-review`, `verification-engineering`, `agent-skills`, `studio-company`, `software-factory`, `delegation`, `api-readiness`), the atlas and the `OWNER_STANDING` / `STUDIO_ORG` templates say "AI PR reviewer if used" instead of making CodeRabbit a fixed step. CodeRabbit stays the worked example and its templates are unchanged. Wherever a review slot named CodeRabbit, it now requires a reviewer other than the builder (a human, a separate agent session or an AI PR reviewer), so CI alone never counts as independent review (SF-12). Every existing repository, including those that use CodeRabbit (its Free plan may post no GitHub review, so the old "CI + CodeRabbit" wording can leave CI alone), should edit the closeout and "independent review" lines of their `docs/OWNER_STANDING.md` and the reviewer rows of `docs/STUDIO_ORG.md` by hand to match the templates, because `seed.mjs --update` never touches product files.

## [1.1.0] - 2026-11-27

The structure gate now computes the facts that had drifted by hand (the decision range, the atlas breadth rollups, every gate list), and generic text no longer carries one product's choices. Seeded repositories that were green stay green.

### Added

- `templates/AGENTS.template.md` § Git Safety: never paste or write back a tool's compressed or elided view of a file, and check the staged line counts for deletions you did not intend. The kit's own `AGENTS.md` already had this rule; seeded repositories now get it too. Existing repositories: add the bullet to your `AGENTS.md`, because `seed.mjs --update` never overwrites it.
- `scripts/check-structure.mjs` checks every range that describes the whole decision log (it starts at `SF-01`; separators `…`, `...`, `..`, `–`, `—`, `-`, `to`, `through`) against the newest decision in `DECISIONS.md`. Sub-ranges such as `SF-03 to SF-05` are not checked; released `CHANGELOG.md` entries keep the range they shipped with.
- `scripts/check-structure.mjs` also requires the pull request template to name every gate.
- `scripts/check-structure.mjs` recomputes the equal-weight breadth rollups in `coverage/07-software-surfaces.md` and `coverage/08-ai-agents.md` from their rows (a scorecard % that is not a bold whole number fails, and the surfaces file must state how many rows it scores) and checks each copy it lists: the rollup line in that file, two lines in `coverage/README.md` and the surfaces figure in `README.md`. Other atlas text points at the rollup instead of repeating the number.

### Changed

- Forever generic: method docs (`01`, `03`, `05`, `08`) say "every interface language" (and "every text direction in scope") instead of assuming two, and the prompts no longer fix the reply language or name a preferred harness; technology packs (Alpine.js, Livewire, the PHP compositions map) no longer state one product's frontend as fact; `07-judgment/dsa-performance.md` no longer points at a person's study set; a non-English example was removed from `technologies/README.md`. No version facts changed, so no pack's Checked dates moved.
- The language switch (and the UI guard rule for it) is required only when a product has more than one interface language: `03-PROTOTYPE.md`, and the templates `requirements.md`, `docs/SRS.md` NFR-04, `cursor-rules/project-ui-design.mdc`, the Copilot `project-ui` instructions and the PR template (`AGENTS.template.md` already said so). Existing repositories with several languages need no change.

### Fixed

- `README.md` named the decision log `SF-01 … SF-15` after `SF-16` was added.
- The pull request template listed four of the five gates (no `check-seed.mjs`) and made two of them conditional; it now lists all five, as `CONTRIBUTING.md` requires.
- Atlas arithmetic: industry-surface breadth is ~25% (the 21 rows average 25.4; the scorecard said ~27% while the same file said ~25%) and AI-agent harness breadth is ~53% (the 16 rows average 53.3; it said ~58%). No row was re-scored.
- Small corrections: `09-CI-CD.md` "Two layers" heads a three-layer table; `06-LESSONS.md`, `05-PROMPTS.md`, `03-PROTOTYPE.md` and `01-STEPS.md` named `PROTOTYPE.md`, `PROMPTS.md` and `STEPS.md` without their numbers (now `03-`, `05-`, `01-`); a typo in `08-IMPLEMENTATION-DAY.md`; a stray character at the end of `coverage/07-software-surfaces.md`; two gate scripts still called the kit "the playbook" in their comments; `technologies/php-laravel-compositions.md` listed the Next.js pack as a gap although it exists.

### Known limitations (still open from 1.0.0)

- Product entry files (`templates/AGENTS.template.md`, `templates/docs/AGENT_START.md`, `llms.txt`) do not yet point agents at the task routes in `ARCHITECTURE.md` § 1.
- Hub documents (`08`, `04`, `01`) link guides directly as well as through the judgment router.
- There is no written bug-fix procedure yet, and a few script names in `03-PROTOTYPE.md` refer to files a product creates itself.

### Migration (vendored copies)

1. From a fresh clone of the v1.1.0 release: `node scripts/seed.mjs --update <your-planning-repo>`.
2. Add the elided-view bullet to your `AGENTS.md` § Git Safety by hand (`seed.mjs --update` never touches product files).
3. Only if your product has a single interface language: take the conditional language-switch wording into your `requirements.md`, `docs/SRS.md` (NFR-04), `.cursor/rules/project-ui-design.mdc`, `.github/instructions/project-ui.instructions.md` and `.github/pull_request_template.md` from the matching files under `software-factory-all-in-one/templates/`.

## [1.0.0] - 2026-11-26

First stable release: the structure, paths, template mapping and gates below are what MINOR and PATCH releases keep working for vendored copies.

### Added

- `scripts/seed.mjs` — seed a planning repository from a clone, `--in-place` after "Use this template", or `--update` a vendored copy; never overwrites existing files.
- `scripts/check-seed.mjs` — smoke test: fresh, activated, in-place and updated seeds pass their own gates.
- `scripts/check-content-integrity.mjs` — no tool artifacts written back, tables GitHub can render, links and anchors that resolve (`--product`, `--artifacts-only`).
- `scripts/check-structure.mjs` — renamed from `check-playbook-freshness.mjs` (the old name remains as a deprecated alias until 2.0.0); adds router ↔ guides, computed README facts, cited-decision and `KIT_TOP` checks.
- `ARCHITECTURE.md` (task routes, which instruction wins, owners), `DECISIONS.md` (SF-01 … SF-15), kit `AGENTS.md` and `CLAUDE.md`, `.gitignore`, `.gitattributes`, this changelog.

### Changed

- Templates use `{{UI_LANGUAGES}}`, `{{ICON_LIBRARY}}`, `{{REPLY_LANGUAGE}}` and `{{DOCS_LANGUAGE}}` instead of one product's choices; template links are written in product coordinates.
- A vendored copy is read-only; improvements go upstream as pull requests.
- README counts are computed from the tree; percentages live only in the coverage atlas.
- Kit decisions are cited as `SF-NN` (defined in `DECISIONS.md`) instead of private decision IDs.
- `07-judgment/README.md` is a trigger → guide → slot router and the only list of guides; hub documents link slots instead of every guide.
- `08-IMPLEMENTATION-DAY.md` has one tool-agnostic review section; an AI PR reviewer is optional and configured per product.
- `CONTRIBUTING.md` owns the change procedure (ratchet, gates, contributing from a product, maintainer publishing); `EXCELLENCE.md` keeps the dimensions.
- Agent harness packs are one `README.md` each (98 files became 14); the shared quality bar and session habits live once in `agents/README.md`.
- The kit calls itself the factory (or the kit) everywhere; "playbook" wording is retired. File names stay stable — `07-judgment/playbook-freshness.md` keeps its path.

### Fixed

- The product CODEOWNERS template protects `/software-factory-all-in-one/` (it pointed at a stale `/playbook/` path).
- Content damaged by tool write-back restored (coverage atlas, `04-FEATURE_SDLC.md`, `EXCELLENCE.md`, judgment tables).
- A freshly seeded repository passes its own CI before the prototype exists; `check-planning-entry.mjs` no longer depends on the checkout folder name; `check-agents.mjs` no longer requires replies in English.

### Removed

- The kit-root copy of `check-planning-entry.mjs` (seeded repositories run their own `scripts/check-planning-entry.mjs`).

### Deprecated

- `scripts/check-playbook-freshness.mjs` — use `scripts/check-structure.mjs`; the old name is removed in 2.0.0.

### Known limitations (planned for 1.1.0)

- Product entry files (`templates/AGENTS.template.md`, `templates/docs/AGENT_START.md`, `llms.txt`) do not yet point agents at the task routes in `ARCHITECTURE.md` § 1.
- Hub documents (`08`, `04`, `01`) link guides directly as well as through the judgment router.
- There is no written bug-fix procedure yet, and a few script names in `03-PROTOTYPE.md` refer to files a product creates itself.

### Migration (vendored copies)

1. From a fresh clone of the kit: `node scripts/seed.mjs --update <your-planning-repo>`.
2. In your CI, call `software-factory-all-in-one/scripts/check-structure.mjs` (the old `check-playbook-freshness.mjs` name keeps working until 2.0.0).
3. Compare the fixed `templates/scripts/check-scope.mjs`, `check-planning-entry.mjs` and `check-agents.mjs` with your `scripts/` copies and merge the fixes (keep any checks your product added), then fill the new language and icon placeholders.

## Before versioning — atlas history

Kept verbatim from the coverage atlas, newest first.

| Date (UTC) | Change |
|------------|--------|
| 2026-11-26 | `scripts/seed.mjs` (clone / `--in-place` / `--update`) + `scripts/check-seed.mjs` smoke test; templates green on day one; template links in product coordinates; planning-entry gate no longer depends on the folder name. |
| 2026-11-26 | Structure gate `check-structure.mjs` (renamed from `check-playbook-freshness.mjs`; shim kept one release): judgment index and README counts/percentages are computed and checked. |
| 2026-11-26 | Content-integrity gate (`check-content-integrity.mjs`); restored coverage files and FEATURE_SDLC/EXCELLENCE/judgment tables damaged by tool write-back. |
| 2026-11-25 | Factory.com Software Factory absorb (routing, outcome metrics, trust/control) into `07-judgment/software-factory.md`; coverage ~93%. |
| 2026-11-23 | SF-11: AI agent harness atlas (`08-ai-agents`) + `agents/` packs (US + China + Antigravity). |
| 2026-11-23 | SF-11: Always-Current playbook freshness closeout + `check-playbook-freshness.mjs` CI gate. |
| 2026-11-23 | SF-05: Rust 1.100 + edition 2024 technologies pack from doc.rust-lang.org/stable. |
| 2026-11-23 | SF-11: software industry surfaces atlas (`07-software-surfaces`) — % per surface + language map; two-numbers rule vs 01–06 professionalism. |
| 2026-11-21 | SF-12: Software Factory + multi-agent line paired with studio seats. |
| 2026-11-23 | SF-10: integration engineering judgment (any partner boundary) in day workflow. |
| 2026-11-23 | SF-10: AI engineering judgment (det/prob seam, evals, admission) in day workflow. |
| 2026-11-23 | SF-10: agent delegation judgment (brief → review → land; implementer never commits). |
| 2026-11-23 | SF-05: C# 14 (.NET 10) technologies pack from learn.microsoft.com/dotnet/csharp. |
| 2026-11-23 | SF-05: .NET 10 LTS technologies pack from learn.microsoft.com/dotnet. |
| 2026-11-23 | SF-05: Next.js 16 technologies pack from nextjs.org/docs; npm 16.4.x. |
| 2026-11-23 | SF-05: React 19 technologies pack from react.dev; npm 19.3.x. |
| 2026-11-23 | SF-10: verification engineering judgment (criteria→evidence; author≠judge) in day workflow. |
| 2026-11-23 | SF-05: Context7 / current-docs day gate (pinned-line freshness; day evidence). |
| 2026-11-23 | SF-10: human code-review bar (readability, modern syntax, best practices) in day workflow; CodeRabbit assists. |
| 2026-11-23 | SF-09: Pareto 20% file-anchored (paths, structure, connections) for ChatGPT code-reading growth. |
| 2026-11-23 | SF-10: enterprise system-design judgment (six questions, practice levels, verification-dominant) absorbed; course tree not vendored. |
| 2026-11-23 | SF-11: playbook purpose explicit — single reference for agent speed×quality (vibe + professional products). |
| 2026-11-23 | SF-10: API design judgment (consumer-first REST craft) absorbed from course; design bar in API readiness gate. |
| 2026-11-23 | SF-10: cross-surface compatibility day gate (sibling read / owned-seat write; monorepo+split+services). |
| 2026-11-21 | SF-13: competitor recon / clean-room parity (replica-skill judgment). |
| 2026-11-21 | SF-12: studio-as-company (Paperclip judgment) + STUDIO_ORG + optional CLI. |
| 2026-11-21 | SF-11: EXCELLENCE.md north star + ratchet for every future playbook upgrade. |
| 2026-11-21 | SF-09: context-window hygiene (memory pointers, handoff, mid-day checkpoint ≠ owner go). |
| 2026-11-21 | SF-08: proportional day pipeline (flexible rigor; always-on core). |
| 2026-11-21 | SF-10: booking/reservations judgment + day gate. |
| 2026-11-21 | SF-07: compliance/ethics/risk judgment + candor safer-scenario; day check. |
| 2026-11-21 | SF-07 candor: refuse/advise when an add would lower professionalism. |
| 2026-11-21 | SF-10: SEO + GEO judgment + templates + day gate; dual sync. |
| 2026-11-21 | Symfony 8 pack (SF-05) from symfony.com/doc. |
| 2026-11-21 | Vue 3 pack (SF-05) from vuejs.org/guide/introduction. |
| 2026-11-21 | Inertia.js 3 pack (SF-05) from inertiajs.com/docs/v3/getting-started. |
| 2026-11-21 | CSS Snapshot 2026 pack (SF-05) from MDN Web/CSS. |
| 2026-11-21 | HTML Living Standard pack (SF-05) from MDN Web/HTML. |
| 2026-11-21 | JavaScript / ES2026 pack (SF-05) from MDN Web/JavaScript. |
| 2026-11-21 | Laravel 13 pack (SF-05). |
| 2026-11-21 | Technologies library + PHP 8.6 pack (SF-05). |
| 2026-11-21 | API readiness gate absorbed (SF-10); workflows ~91%. |
| 2026-11-21 | Created coverage atlas; first full inventory + scoring; wired into playbook README / prompts / lessons / OWNER_STANDING template. |

[Unreleased]: https://github.com/Galhoom22/software-factory-all-in-one/compare/v4.16.0...HEAD
[4.16.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.16.0
[4.15.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.15.0
[4.14.3]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.14.3
[4.14.2]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.14.2
[4.14.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.14.1
[4.14.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.14.0
[4.13.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.13.0
[4.12.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.12.0
[4.11.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.11.0
[4.10.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.10.0
[4.9.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.9.0
[4.8.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.8.0
[4.7.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.7.0
[4.6.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.6.0
[4.5.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.5.0
[4.4.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.4.1
[4.4.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.4.0
[4.3.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.3.0
[4.2.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.2.0
[4.1.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.1.0
[4.0.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v4.0.0
[3.0.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v3.0.0
[2.55.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.55.0
[2.54.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.54.0
[2.53.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.53.0
[2.52.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.52.1
[2.52.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.52.0
[2.51.2]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.51.2
[2.51.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.51.1
[2.51.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.51.0
[2.50.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.50.0
[2.49.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.49.1
[2.49.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.49.0
[2.48.2]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.48.2
[2.48.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.48.1
[2.48.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.48.0
[2.47.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.47.0
[2.46.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.46.1
[2.46.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.46.0
[2.45.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.45.1
[2.45.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.45.0
[2.44.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.44.0
[2.43.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.43.0
[2.42.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.42.1
[2.42.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.42.0
[2.41.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.41.1
[2.41.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.41.0
[2.40.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.40.1
[2.40.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.40.0
[2.39.3]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.39.3
[2.39.2]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.39.2
[2.39.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.39.1
[2.39.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.39.0
[2.38.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.38.0
[2.37.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.37.0
[2.36.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.36.0
[2.35.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.35.0
[2.34.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.34.0
[2.33.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.33.0
[2.32.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.32.0
[2.31.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.31.0
[2.30.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.30.1
[2.30.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.30.0
[2.29.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.29.0
[2.28.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.28.0
[2.27.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.27.0
[2.26.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.26.0
[2.25.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.25.0
[2.24.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.24.1
[2.24.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.24.0
[2.23.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.23.0
[2.22.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.22.0
[2.21.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.21.0
[2.20.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.20.0
[2.19.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.19.0
[2.18.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.18.0
[2.17.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.17.0
[2.16.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.16.0
[2.15.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.15.0
[2.14.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.14.0
[2.13.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.13.0
[2.12.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.12.0
[2.11.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.11.0
[2.10.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.10.0
[2.9.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.9.0
[2.8.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.8.0
[2.7.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.7.0
[2.6.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.6.0
[2.5.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.5.1
[2.5.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.5.0
[2.4.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.4.0
[2.3.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.3.0
[2.2.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.2.0
[2.1.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.1.1
[2.1.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.1.0
[2.0.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v2.0.0
[1.6.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.6.0
[1.5.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.5.0
[1.4.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.4.1
[1.4.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.4.0
[1.3.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.3.0
[1.2.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.2.0
[1.1.1]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.1.1
[1.1.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.1.0
[1.0.0]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/v1.0.0
