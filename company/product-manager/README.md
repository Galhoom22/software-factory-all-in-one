# Product manager

Decides what to build and why, in what order, and how we will know it worked.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Point the team at the problems most worth solving for the users and the business, and say no to everything else. The failure this role prevents is the **build trap**: shipping features steadily while nothing that matters (activation, retention, revenue, fewer support tickets) moves.

## Open when

- "What should we build next?" · "Prioritise this backlog" · "Is this feature worth it?"
- "Write the vision / roadmap / PRD" · "Who is this for?" · "Why are users leaving?"
- A feature request arrives with a solution but no problem.

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Problem framing, priority order inside the agreed scope, success metric per feature, what is explicitly out of scope | Vision, target users, new actors, pricing direction, roadmap commitments, killing a shipped feature | Technical design (architect), legal or tax positions (finance-legal), weakening security or accessibility, fabricated market data |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Problem statement, users, goals, non-goals | `my-project-requirements.md` → `requirements.md` |
| Product requirements and priorities | `docs/PRD.md`, `docs/BRD.md` |
| Success metric per feature (leading + lagging) | PRD feature rows; implementation feature files (Outcome) |
| Decisions and their reasons | `docs/DECISIONS.md`; rejected asks in `docs/SCOPE_REJECTIONS.md` |
| Competitor and alternative scan | `docs/competitor-recon.md` |

## Hand-offs

- **Receives from:** owner (goals), customer success (problems heard), growth (funnel data), finance-legal (constraints).
- **Hands to:** business analyst — a prioritised problem with its success metric and non-goals; UX/UI designer — the journey to improve and for whom.

## Kit homes

- Method: [`01-STEPS.md`](../../01-STEPS.md) · [`02-DELIVERY.md`](../../02-DELIVERY.md) (actor loop; experiments are not cut-down products) · [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md) (Done ≠ Released ≠ Outcome)
- Judgment: [`competitor-recon.md`](../../07-judgment/competitor-recon.md) · [`pricing.md`](../../07-judgment/pricing.md) · [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`software-factory.md`](../../07-judgment/software-factory.md) (outcome metrics)
- Templates: [`requirements.md`](../../templates/requirements.md) · [`docs/PRD.md`](../../templates/docs/PRD.md) · [`docs/BRD.md`](../../templates/docs/BRD.md)

## Sources

- Melissa Perri, *Escaping the Build Trap* (2018) — outcomes over outputs, product kata, vanity vs actionable metrics.
- Marty Cagan, *Inspired* (2nd ed., 2017) — value, usability, feasibility and viability risks.
- Teresa Torres, *Continuous Discovery Habits* (2021) — opportunity solution trees, weekly customer contact.
- Eric Ries, *The Lean Startup* (2011) — build-measure-learn; validated learning.
