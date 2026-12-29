# Delivery Method — Actor Loop

**Status:** Mandatory.  
**Audience:** every human and AI agent in this planning repository.

Copy and adapt from the factory’s [`02-DELIVERY.md`](../software-factory-all-in-one/02-DELIVERY.md). Keep the hard rules below.

## 1. There is no MVP delivery mode

Do not build “an MVP first, then the real product.” Do not omit, stub, or weaken screens, copy, pricing, or rules for the **actor in focus**.

## 2. The only loop

1. **Plan here** — pick the next actor. The first one is the **most important actor**: the one the system cannot work without. Name it and why, then go straight to its UI.
2. **Discuss** — settle business and product rules for that actor, and ask every blocking question now.
3. **Design production-ready in `project-ui/`, UI and UX only** — every screen, state, and rule at the same bar as production (millimetre-accurate), clickable and navigable end to end, with no logic. Build the whole actor's UI in one run, **without stopping** for partial approvals, then hand it over once for review. **Production bar:** millimetre-accurate to what ships.
4. **Implement elsewhere** — after the UI is approved, the implementation repositories finish that actor from it.
5. **Integration-test when the owner calls it** — after this actor, after several, or after all of them: the actor's whole flow on a test server, frontend and backend together, with fictional data. It never holds back step 6. The test server never decides where production runs.
6. **Return here once step 4 is done** — open the next actor and repeat until every actor is done.

**Then production:** once every actor is implemented and has passed its integration test, choose and record the production host, finish the production foundations, and release with owner approval. **After production:** verify, operate, measure outcomes, and send every fix or new feature back through this same loop (`software-factory-all-in-one/02-DELIVERY.md` § Going to production, § After production).

**Repositories:** this planning repository always stays separate from the application. The application is **one codebase** (2 repositories in all, or 2 local folders) until a requirement in the agreed scope splits it. Sides that need different languages or must run apart, with the same people releasing them, are two apps in that one repository. A second client of the same API, or different people releasing each side, makes 3: planning, frontend, backend. The chosen shape, its reason and what would change it are recorded in `docs/DECISIONS.md` (`software-factory-all-in-one/02-DELIVERY.md` § Repositories).

## 3. Production bar

If a prototype screen would not ship as drawn, fix it here before implementation.

## 4. Sequencing vs incompleteness

Deferred lists and other actors wait their turn. That never means the current actor ships incomplete.

## 5. Progress

The agent keeps this table current and reports progress from it (`software-factory-all-in-one/EXCELLENCE.md` § Progress the person can feel). A milestone counts only when its evidence exists: write **Reached** and, under Evidence, the proof alone, with no words beside it: a link that opens and is named after what it opens (`[PR 12](https://…)`, `[report](reports/x.md)`), a number such as `#12`, `backend#53` or `v1.0.0`, the path of a file from the root of this repository, or the date of the approval (`2026-01-31`). Until then it is **Not reached**, with a note if you like. A milestone keeps its exact name from the table below, with the actor's name in front; a remark goes into a column of its own. Take back a milestone by writing **Not reached** again: what is struck through does not count. `scripts/check-delivery.mjs` refuses a milestone without its evidence, and one that is reached before the milestones it builds on: an actor's UI needs the requirements, the implementation needs that UI, the integration test needs that implementation, the next actor's UI needs this actor's implementation, and production needs every row above it. The script checks the form: that a proof stands there and that a file it names exists. Whether it proves the milestone is for the person who reviews the change. Add the same three rows for each actor once the actors are known, directly below each other and in this order, the actors in the order of their turns: above "Production live" for an actor of the first release, below it for one who joins later, whose work starts after that release.

| # | Milestone | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Requirements agreed | Not reached | |
| 2 | Actor 1 — UI approved | Not reached | |
| 3 | Actor 1 — implemented | Not reached | |
| 4 | Actor 1 — integration-tested on the test server | Not reached | |
| 5 | Production live | Not reached | |

Progress = milestones reached ÷ all milestones. The single steps between them are in [`TODO.md`](TODO.md); each actor here has a part there, `Actor: <name>`, with the same name.

The **actor in focus** is the first one whose *implemented* milestone is not reached. An integration test that waits for the owner's call keeps no actor in focus.
