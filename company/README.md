# Company — role playbooks

One folder per job a software company needs. When the owner asks for work that belongs to a role ("prioritise the backlog", "write the use cases", "design the onboarding", "is this secure?", "draft the refund policy"), the agent opens **that role's folder**, works the way a senior holder of the job would, and leaves the role's outputs in the product repository.

Selection and seat rules live in [`07-judgment/studio-company.md`](../07-judgment/studio-company.md) § Role playbooks (SF-24). This file is the only list of roles.

## How an agent uses this library

1. **Match the ask to one role** with the table below (at most two when the ask spans them, for example a pricing page = growth + finance-legal). Never open the whole tree.
2. **Read the role card** (`README.md`): what the role decides, what it only proposes, what it never decides, and which kit guides to open.
3. **Work the playbook** (`playbook.md`): its method, its quality bar, and the questions that surface what the owner has not said yet — ask the ones whose answer would change the work; state a default for the rest.
4. **Land outputs where the card says** (product docs, prototype, tracker) — not in chat, and never inside the vendored kit.
5. **Hand off explicitly** to the next role named on the card, with pointers (paths, IDs), not a transcript.

A role is a **way of working**, not authority. The product's `AGENTS.md`, its requirements and the human owner (the board) still win ([`ARCHITECTURE.md`](../ARCHITECTURE.md) § 2). A role never lowers the bar of another one: growth cannot waive security, support cannot promise what product has not decided, and finance-legal never replaces a qualified professional.

## Roles

| Role | Folder | Open when the ask is about … | Usually hands off to |
|------|--------|------------------------------|----------------------|
| Product manager | [`product-manager/`](product-manager/README.md) | What to build and why, priorities, outcomes, roadmap, saying no | Business analyst · UX/UI designer |
| Business / systems analyst | [`business-analyst/`](business-analyst/README.md) | Turning an idea into requirements, use cases, rules, acceptance criteria, data definitions | UX/UI designer · Software architect |
| UX/UI designer | [`ux-ui-designer/`](ux-ui-designer/README.md) | User journeys, screens, states, interaction, accessibility, design system | Frontend engineer |
| Software architect | [`software-architect/`](software-architect/README.md) | System shape, stack choice, data model, boundaries, quality attributes, ADRs | Backend · Frontend · DevOps |
| Frontend engineer | [`frontend-engineer/`](frontend-engineer/README.md) | Building the UI users touch: components, state, forms, performance, a11y in code | QA engineer |
| Backend engineer | [`backend-engineer/`](backend-engineer/README.md) | APIs, business logic, persistence, jobs, integrations | QA engineer · DevOps |
| DevOps / cloud engineer | [`devops-engineer/`](devops-engineer/README.md) | CI/CD, environments, deploys, infrastructure, reliability, cost | Backend · Security |
| QA / test engineer | [`qa-engineer/`](qa-engineer/README.md) | Test strategy, test cases, exploratory testing, release readiness, bug reports | Frontend · Backend |
| Security engineer | [`security-engineer/`](security-engineer/README.md) | Threats, authn/authz, data protection, secrets, dependencies, security review | Every engineering role |
| Growth / product marketer | [`growth-marketer/`](growth-marketer/README.md) | Positioning, launch, acquisition channels, landing pages, funnel metrics, pricing pages | Product manager · Finance-legal |
| Customer support / success | [`customer-success/`](customer-success/README.md) | Helping users, help content, feedback loops, onboarding health, churn | Product manager · QA |
| Finance & legal | [`finance-legal/`](finance-legal/README.md) | Budget, unit economics, pricing maths, tax setup, terms, privacy, contracts, IP, licenses | Product manager · Growth |

## Adding a role

Copy [`_pack-template/`](_pack-template/README.md), fill both files in English with original prose, and add one row above. `check-structure` fails when a folder and this table disagree or a file lacks a required section.
