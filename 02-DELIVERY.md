# Delivery Method — Actor Loop (Planning Repositories)

**Mandatory** for every product started from this factory. Product-specific copy lives in that repo’s `docs/DELIVERY.md`; this file is the reusable method.

## There is no MVP delivery mode

Do not build “an MVP first, then the real product.” Do not omit, stub, or weaken screens, copy, pricing, or rules for the **actor in focus** by citing MVP, phase 1, or “good enough for now.”

Deferred features and other actors wait their turn. That is **sequencing**, not permission to half-finish the current actor.

When you need to learn whether something is worth building, run an **experiment** (interviews, a clickable prototype, a concierge or "Wizard of Oz" test) with an end date and a question it answers; do not ship a cut-down product and call it learning. Building to learn and building to earn are different jobs (Melissa Perri, *Escaping the Build Trap*). The prototype step exists for the first.

## The only loop

1. **Plan** in the planning repository: pick one actor, the most important one first, and gather its **complete** scope as one confirmed task list, never split into phases (both below).
2. **Discuss** business and product until rules are written. Ask every blocking question for this actor **now**, each with a recommended default, so the design run below never has to stop.
3. **Design production-ready in `project-ui/`, UI and UX only:** every screen, state, email, and rule for that actor at the **same bar as production** (millimetre-accurate), clickable and navigable end to end, with no logic behind it ([`03-PROTOTYPE.md`](03-PROTOTYPE.md) § Rules for Both Tracks). Run it to the end in one go (below), then hand the whole actor's UI to the person for review.
4. **Implement** that actor, once the person approves its UI, in the implementation repositories (below) until done and correct, built from that approved UI.
5. **Integration-test when the owner calls it** (below), end to end on a test server: frontend and backend (or the one application) deployed together and walked through every flow of the actor with fictional data ([`07-judgment/test-environments.md`](07-judgment/test-environments.md), [`07-judgment/api-readiness.md`](07-judgment/api-readiness.md)). The test server is for testing only; it does not decide where production runs.
6. **Return** to the planning repository for the next actor once step 4 is done. Repeat until every actor is done, then go to production (below).

**The owner sets the time of integration testing.** Step 5 runs when the owner says so: after the first actor, after several, or after every actor. It never holds back step 6. An actor is done when every task on its list is built, its checks and CI are green, its review passed, it is merged and it is closed in the tracker. Its integration-test card is tracked apart from that list: it stays open until the owner's call, does not count against the actor being done, and blocks nothing else. Unit, feature and contract tests, CI and review are never deferred. A missing test environment (tunnel, test server, vendor quota) blocks only the integration test.

Before step 1 the person has seen the first-contact tour and the planning phases have turned their requirements into agreed rules ([`01-STEPS.md`](01-STEPS.md)); the loop starts once the system's shape is agreed.

## Choose the first actor

Start with the **most important actor**: the one the system cannot work without, whose data and actions every other actor depends on (for example the person who creates what the others act on). When two actors seem equal, take the one closer to the product's reason to exist and to its first paying or core user. Name it to the person in one plain line with the reason and a recommended default ("We start with X because nothing else works until X can …; OK?"), record the choice and its reason in `docs/DECISIONS.md`, and give the actor its rows in `docs/DELIVERY.md` § 5 Progress. That table alone shows who is in focus, by the rule under it; every other file links to it. Then gather the actor's complete scope in `requirements.md` (next section) and move to its UI. Every other actor waits its turn.

## An actor is one complete scope, never phases

An actor is finished only when **everything** it will ever do in the product is finished. Its work is never split into "phase 1", "phase 2" or a roadmap of later releases; a product that did so believed its first actor was done while three later phases of the same actor were still unplanned (SF-39).

- **Gather the whole scope first.** Before the design run, read every place the requirements mention this actor: current scope, roadmap, phases, "later", "future" and notes. Sort each item: it belongs to **this actor** (it joins this actor's scope now), to **another actor** (it waits in that actor's scope), or to **nobody yet** (an idea the person rejects or parks in `notes.md` with a dated decision). A roadmap phase or a "later" list never holds work for the actor in focus.
- **Present the full task list and get it confirmed.** Show the person every task for the actor from start to end: screens and states, emails, rules, integrations, settings and data rights. Group the tasks, give the count, and ask once whether anything is missing. The confirmed list is the actor's definition of done.
- **Track it as one scope.** Create every task on the confirmed list up front in the tracker (Jira or similar), under the actor. Never add a "phase 2" epic, release or label for the same actor. A time plan ("finish in one month") is set against the whole list, so its end date means the actor is finished from start to end.
- **100% before the next actor.** The next actor's turn starts only when every task on the list is designed, implemented and verified (checks, CI and review green, merged, closed in the tracker). Integration testing runs when the owner schedules it and is not a gate for the next actor. Never call or report an actor done while any of its tasks sits in a later phase, a backlog or a roadmap.
- **A need found later** joins the same actor's list as a task, with a recorded decision; it never opens a phase of that actor.

## Design the actor's UI in one run

Once the actor and its blocking questions are settled, build **all** of that actor's UI without returning to the person after each screen or small piece: every screen and state, every interface language and theme, and every link between screens (each button and menu goes where the product will go), through the full screen workflow ([`03-PROTOTYPE.md`](03-PROTOTYPE.md) § Screen Workflow) and the pre-delivery UX checklist ([`PRE-DELIVERY-UX.md`](templates/project-ui/PRE-DELIVERY-UX.md)), until its UI and UX are exactly what will ship. A backend-only product runs the same loop on its API explorer and its checks instead ([`03-PROTOTYPE.md`](03-PROTOTYPE.md) § Track B). Progress notes are fine; requests for partial approval are not. Stop early only for a red line (compliance, security, an unmanaged High risk) or a question that truly blocks the work and could not have been asked in step 2. When the actor's UI is complete and its checks pass, tell the person once: what was built, how to open and walk it, and what to decide. Their approval opens implementation; their changes go back into the same run.

## Repositories: planning is always separate

The planning repository holds the plan, its planning and CI scripts, and `project-ui/` (the only application-like code allowed there, UI and UX only); it never holds the real application. How many places the application itself takes is a decision for each product: **one codebase, until a requirement splits it**. Nobody has to separate the frontend from the backend. Start at the first row, and go down only for a reason that you can quote from the requirements:

| Shape of the application | Repositories | Take it when |
|--------------------------|--------------|--------------|
| **One codebase** (the default) | **2**: planning + application | The product's own screens are the only client: a site, an internal tool, a shop, a booking or dashboard app. One full-stack framework, or a server that renders its pages |
| **Two apps in one repository**, a folder each | **2**: planning + application | The two sides need different languages or frameworks, or have to be hosted, secured or scaled apart, but the same people change and release them together |
| **Separate frontend and backend** | **3**: planning + frontend + backend | At least one holds in the agreed scope: a second client uses the same API (a mobile app, a partner, a public API), or different people or teams own and release each side |
| **More services** | Planning + one per deployable that has its own owner and release cycle | A measured problem or a hard requirement that the rows above cannot meet ([`07-judgment/architecture-patterns.md`](07-judgment/architecture-patterns.md) § Forbid) |

- **"Maybe later" is not a reason.** Each split adds a pipeline, a deploy, a set of secrets and a contract to keep in step, and turns one feature into two pull requests. Inside one codebase, keep the business rules in modules that the screens call through a clear interface; a later split is then a move, not a rewrite.
- **The other mistake costs as much.** When a row's reason is true today, take that row now. A mobile app in the first scope needs a real API from the first day.
- **Smaller shape, same bar.** Security, tests, accessibility and the actor loop do not shrink with the number of repositories. Only the paperwork does. With one codebase:
  - One guide, `docs/app/` (`README.md`, `ARCHITECTURE.md`, `TESTING.md`, `DEPLOYMENT.md`), takes the place of `docs/frontend/` and `docs/backend/`; search and Docker stay in the shared `docs/SEO.md` and `docs/DOCKER.md`. Put its four files into `scripts/required-files.txt` instead of the lines of the two folders. Move what applies into them, delete the two folders, and let the integrity check list each link to change, `AGENTS.md` included.
  - One `AGENTS.md`, one pipeline and one deploy; no `docs/SIBLING.md`.
  - The API contract holds only what something outside the codebase calls, and says so when that is nothing. The Owner of a requirement names the side of the codebase it lives in.
- **A repository can be a plain folder.** If the product does not go to a hosting service such as GitHub, put as many folders side by side as the table gives repositories, usually `<product>-planning/` and `<product>-app/`, with a local `git init` in each (it costs nothing, sends nothing out and keeps every earlier version). Without hosted CI and pull requests, run every step of `.github/workflows/ci.yml` locally before each commit that finishes a stage, with the environment variable `HUB_BASE` set to the last commit that passed (`main`, while you work on a branch), because the hub check otherwise looks for `origin/main`. Let somebody who did not write the change, or a fresh agent session, review the diff before it reaches `main`. Whatever the rules say about pushing waits until there is a remote. One copy on one disk is no backup: ask the person where the second copy goes.

Tell the person the shape and its reason in one or two sentences, record both in `docs/DECISIONS.md` with what would change the choice, and do it before the first implementation repository is created ([`01-STEPS.md`](01-STEPS.md) step 22). Look at it again only when one of those reasons comes true.

## Going to production

Go live once **every** actor has passed the loop: built, integration-tested on the test server, and verified 100% against its rules. Then:

1. **Choose the production host** from the product's needs and record it in `docs/DECISIONS.md` ([`07-judgment/stack-selection.md`](07-judgment/stack-selection.md)); never promote the test server by default.
2. **Finish the foundations** teams most often ship without ([`09-CI-CD.md`](09-CI-CD.md) § Foundations before the first production release) and turn on production delivery (§ Progressive activation, Phase C).
3. **Release with the owner's approval** through the production workflow, then smoke-test production with fictional data (§ API readiness by environment).

## After production

Going live starts the system's working life; it does not end the loop.

- **Verify** in the first days: production smoke, error tracking, the alerts and runbooks, and a backup restore ([`07-judgment/incident-response.md`](07-judgment/incident-response.md) § Before the incident).
- **Operate:** incidents are mitigated first and then reviewed blamelessly; every lesson gets its prevention ([`06-LESSONS.md`](06-LESSONS.md)).
- **Measure:** check each released feature's expected outcome against what is observed ([`04-FEATURE_SDLC.md`](04-FEATURE_SDLC.md) § 9 Release & operations; Done, Released and Outcome Achieved are separate milestones).
- **Keep improving through the same loop:** every fix, change or new feature starts here in planning, is implemented, is integration-tested on the test server, and ships to production as a small reversible release. A change that affects what a person sees or does gets its UI in `project-ui/` and the person's approval first; a change with no UI impact (a backend fix, a performance or security patch) goes straight to implementation with its tests, recorded in planning. An urgent production fix follows [`07-judgment/incident-response.md`](07-judgment/incident-response.md) and is written back here afterwards.

## Production bar

If a prototype screen would not ship as drawn, fix it in planning before implementation. No second, weaker UI for “later.”

## Wire it so agents cannot forget

In every new planning repository:

| Artifact | Requirement |
|----------|-------------|
| `docs/DELIVERY.md` | Product copy of this method |
| `AGENTS.md` | Points at `docs/DELIVERY.md`; states there is no MVP delivery mode; documents Codex / Cursor / Claude |
| `.cursor/rules/delivery.mdc` | `alwaysApply: true` |
| `.codex/` | Codex `config.toml` developer_instructions + SessionStart/Stop hooks (template: `templates/codex/`) so OpenAI Codex does not miss Cursor-only rules |
| `docs/AGENT_START.md` + harness pointers | Short onboarding for any AI; thin `CLAUDE.md` / `GEMINI.md` / Copilot / Windsurf / `llms.txt` files that all point at `AGENTS.md` (never fork a second rulebook) |
| Decision log | A lasting decision that records the actor loop |
| CI | Run `scripts/check-delivery.mjs` and `scripts/check-agents.mjs` (or the template equivalents) so removing the method or discovery wiring, or naming the actor in focus outside its one home (`docs/DELIVERY.md` § Progress), fails the build |

## Related

- [`01-STEPS.md`](01-STEPS.md) — when to design screens vs implement
- [`03-PROTOTYPE.md`](03-PROTOTYPE.md) — prototype fidelity
- [`04-FEATURE_SDLC.md`](04-FEATURE_SDLC.md) — implementation repos after planning is ready for an actor
- [`06-LESSONS.md`](06-LESSONS.md) — do not reopen incomplete-actor mistakes
