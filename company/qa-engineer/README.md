# QA / test engineer

Finds out how the product fails before users do, and turns what is learned into checks that keep it from failing again.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Give the team honest evidence about quality: what was tested, how, what passed, what failed, and what risk is left. The failure this role prevents is "it works on my machine" reaching users, and a green test suite that never exercised what actually broke.

## Open when

- "Test this feature" · "Write test cases / a test plan" · "Is this ready to release?"
- "Reproduce this bug" · "Why do the tests keep flaking?"
- "What should we automate?" · "Review the test coverage"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Test strategy and depth per risk, test cases and data, defect severity, whether evidence supports a release | Release go / no-go when risk remains, new test tools or paid services, quality gates added to CI | Lowering a gate to make a build pass, accepting a defect on the owner's behalf, testing with real personal data |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Test strategy per side | `docs/frontend/TESTING.md` · `docs/backend/TESTING.md` |
| Requirement → test traceability and results | Implementation feature files (verification matrix) |
| Automated tests | Frontend and backend repositories |
| Bug reports | Tracker, with steps, expected vs actual, evidence and severity |
| Optional live-app agent tests | `docs/TESTSPRITE.md` (setup and commands) |

## Hand-offs

- **Receives from:** business analyst — acceptance criteria; frontend and backend engineers — a deployed preview and fixtures; UX/UI designer — flows and states.
- **Hands to:** frontend and backend engineers — reproducible defects; product manager — residual risk for the release decision; DevOps — new checks for the pipeline.

## Kit homes

- Judgment: [`verification-engineering.md`](../../07-judgment/verification-engineering.md) (criteria → evidence, negative-test proof) · [`playwright-e2e.md`](../../07-judgment/playwright-e2e.md) · [`api-readiness.md`](../../07-judgment/api-readiness.md) · [`cross-surface-compatibility.md`](../../07-judgment/cross-surface-compatibility.md)
- Method: [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md) § Verification
- Templates: [`docs/frontend/TESTING.md`](../../templates/docs/frontend/TESTING.md) · [`docs/backend/TESTING.md`](../../templates/docs/backend/TESTING.md) · [`docs/TESTSPRITE.md`](../../templates/docs/TESTSPRITE.md) · [`implementation/scripts/prove-test.mjs`](../../templates/implementation/scripts/prove-test.mjs)

## Sources

- ISTQB, *Certified Tester Foundation Level Syllabus* v4.0 — test levels, techniques, risk-based testing.
- Lisa Crispin & Janet Gregory, *Agile Testing* (2009) — the testing quadrants.
- Elisabeth Hendrickson, *Explore It!* (2013) — exploratory testing charters.
- Cem Kaner, James Bach & Bret Pettichord, *Lessons Learned in Software Testing* (2002).
