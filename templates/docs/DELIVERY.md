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
5. **Integration-test** — the actor's whole flow on a test server, frontend and backend together, with fictional data. The test server never decides where production runs.
6. **Return here** — open the next actor and repeat until every actor is done.

**Then production:** once every actor has passed the loop, choose and record the production host, finish the production foundations, and release with owner approval. **After production:** verify, operate, measure outcomes, and send every fix or new feature back through this same loop (`software-factory-all-in-one/02-DELIVERY.md` § Going to production, § After production).

**Repositories:** this planning repository always stays separate from implementation: 2 repositories for one application, 3 for a separate frontend and backend. The chosen shape is recorded in `docs/DECISIONS.md`.

## 3. Production bar

If a prototype screen would not ship as drawn, fix it here before implementation.

## 4. Sequencing vs incompleteness

Deferred lists and other actors wait their turn. That never means the current actor ships incomplete.

## 5. Progress

The agent keeps this table current and reports progress from it (`software-factory-all-in-one/EXCELLENCE.md` § Progress the person can feel). A milestone counts only when its evidence exists. Add three rows for each actor once the actors are known.

| # | Milestone | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Requirements agreed | Not reached | |
| 2 | Actor 1 — UI approved | Not reached | |
| 3 | Actor 1 — implemented | Not reached | |
| 4 | Actor 1 — integration-tested on the test server | Not reached | |
| 5 | Production live | Not reached | |

Progress = milestones reached ÷ all milestones.

The **actor in focus** is the first one whose *implemented* milestone is not reached. An integration test that waits for the owner's call keeps no actor in focus.
