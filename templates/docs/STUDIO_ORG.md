# Studio org chart (company seats)

Fill this once per product studio. Treat the planning + FE/BE work as a **small company**: every seat has a job, one manager, and clear checkout rules. Method: factory [`07-judgment/studio-company.md`](../software-factory-all-in-one/07-judgment/studio-company.md) (Paperclip patterns absorbed as judgment — not a second OS).

## Company goal

| Field | Value |
|-------|--------|
| Product | {{PRODUCT}} |
| North-star goal (measurable) | {{COMPANY_GOAL}} |
| Actor in focus | See [`DELIVERY.md`](DELIVERY.md) § 5 Progress: the first one with an open milestone |

Every implementation day and Story must stay traceable to this goal (goal ancestry).

## Seats

| Seat | Person / agent | Reports to | Job (one line) | Checkout (owns) |
|------|----------------|------------|----------------|-----------------|
| Board / Owner | {{OWNER_NAME}} | — | Goals, Candor, strategy, tool/role hires, budgets | Consequential approvals |
| Planning | Agent in planning repo | Board | Requirements, prototype, Jira pack, factory sync | Planning stages |
| Backend engineer | {{BE_NAME}} (+ BE day agent) | Board | API Stories to production quality | BE calendar day / Story |
| Frontend engineer | {{FE_NAME}} (+ FE day agent) | Board | UI Stories to production quality | FE calendar day / Story |
| Reviewer | CI + a non-builder reviewer (human, separate agent session or AI PR reviewer) | Board | Merge evidence; not product ownership | PR review only |

Add rows when the studio grows (design, QA, ops). Each new seat needs a **manager**, a **job**, and **checkout scope** — no anonymous agent tabs. How each job is done well (decision rights, outputs, hand-offs, method) lives in the role playbooks under [`software-factory-all-in-one/company/`](../software-factory-all-in-one/company/README.md); one person or agent may hold several roles.

## Operating rules (always)

1. **One checkout** — one active agent session owns a given day/Story slice; no competing chats on the same must-finish.

2. **Goal on the ticket** — day page / Story states product + actor goal in one line.

3. **Delegation down, escalation up** — FE/BE agents escalate blockers to the owner; they do not invent parallel product directions.

4. **Board approvals** — new always-on tools, stack pins, bar-lowering asks, or new seats need owner decision (Candor applies).

5. **Routines** — implementation days follow factory `08-IMPLEMENTATION-DAY.md`; planning follows actor-loop delivery.

## Repository map (multi-repo studios)

When the studio keeps a dedicated multi-repository map (for example a private `repo-map` atlas):

- Add or update one Mermaid diagram per product showing every active repository (planning, frontend, backend, shared services, public kit syncs) and update the map index in the same session whenever a product starts or a repository is created, renamed, transferred, archived, split, or deleted.
- Keep private organization names and URLs in the product's [`DECISIONS.md`](DECISIONS.md) and [`OWNER_STANDING.md`](OWNER_STANDING.md), never in vendored generic factory files.

## Software Factory line (how work moves)

Method: factory [`07-judgment/software-factory.md`](../software-factory-all-in-one/07-judgment/software-factory.md). Seats above are **who**; stages below are **how**.

| Stage | Owner seat (default) | Evidence |
|-------|----------------------|----------|
| Intake | Board / tracker | Work item exists |
| Triage | Checked-out day agent | Scope, risk, stop-or-go |
| Plan | Day agent (+ Board if High risk) | Acceptance criteria |
| Build | Day agent (exclusive checkout) | Diff + local tests |
| Independent review | CI + a non-builder reviewer (human, separate agent session or AI PR reviewer) | Green checks / review |
| Release decision | Board policy + closeout | Merge / hold / revise |
| Done | Day agent closes tracker | Outcome met, not only PR |

Skip stages honestly for tiny work (proportional). Never skip independent review on money/PII/security paths.

## Optional multi-agent control plane

Paperclip (or similar) may be used **only** if the owner explicitly opts in. It does **not** replace this file, Jira, Notion, or GitHub as sources of truth by default.
