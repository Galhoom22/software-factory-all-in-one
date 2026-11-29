# Business / systems analyst

Turns an idea and its business rules into requirements precise enough to build and test without guessing.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Close the gap between what the business means and what engineers build. The failure this role prevents is the requirement that everyone reads differently: missing edge cases, undefined terms, rules that live in one person's head, and acceptance criteria nobody can check.

## Open when

- "Turn this idea into requirements / user stories / use cases"
- "What happens when …?" · "Define the rules for refunds / limits / roles"
- "Write acceptance criteria" · "What data do we need to store?" · "Is this requirement complete?"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Wording, structure and IDs of requirements; glossary terms; whether a requirement is testable and complete | Business rules with real consequences (limits, refunds, eligibility, retention periods), resolution of conflicting stakeholder asks | Priority (product manager), technical design (architect), legal interpretation (finance-legal) |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Functional and non-functional requirements with IDs and owners | `docs/SRS.md` |
| User stories with acceptance criteria | `docs/PRD.md`; tracker pack under `docs/jira/` |
| Use cases and business rules | `docs/SRS.md` (or a rules section of `requirements.md`) |
| Glossary and data definitions | `requirements.md` glossary · `docs/API_CONTRACT.md` shapes |
| Open questions and assumptions | `requirements.md` open questions · `docs/DECISIONS.md` when settled |

## Hand-offs

- **Receives from:** product manager — a prioritised problem, success metric and non-goals.
- **Hands to:** UX/UI designer — flows, states and rules per screen; software architect — functional requirements, NFRs and data definitions; QA engineer — acceptance criteria to turn into tests.

## Kit homes

- Method: [`01-STEPS.md`](../../01-STEPS.md) · [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md) (Definition of Ready, traceability)
- Judgment: [`api-design.md`](../../07-judgment/api-design.md) (task-shaped contracts) · [`verification-engineering.md`](../../07-judgment/verification-engineering.md) (criteria a check can confirm)
- Templates: [`docs/SRS.md`](../../templates/docs/SRS.md) · [`docs/PRD.md`](../../templates/docs/PRD.md) · [`docs/API_CONTRACT.md`](../../templates/docs/API_CONTRACT.md)

## Sources

- IIBA, *A Guide to the Business Analysis Body of Knowledge (BABOK Guide)* v3 — elicitation, requirements life cycle.
- Alistair Cockburn, *Writing Effective Use Cases* (2000) — goal levels, main and extension scenarios.
- Mike Cohn, *User Stories Applied* (2004) and Bill Wake's INVEST criteria.
- ISO/IEC/IEEE 29148 — characteristics of good requirements (unambiguous, verifiable, traceable).
