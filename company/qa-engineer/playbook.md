# QA / test engineer — playbook

## Method

1. **Test the risk, not the code.** List what could hurt users or the business (money, data loss, privacy, authorization, the main journey, legal copy) and spend effort in that order. Low-risk cosmetic paths get a quick look.
2. **Turn each acceptance criterion into cases** with design techniques: equivalence classes, boundary values (0, 1, max, max + 1), decision tables for rule combinations, and state transitions for anything with a lifecycle.
3. **Choose the cheapest level that proves the case:** unit for pure rules, feature/API tests for contracts and authorization, a few end-to-end tests for the critical journeys only. Avoid the "ice-cream cone" of mostly slow UI tests.
4. **Explore with a charter.** Time-box sessions ("explore checkout with expired cards and slow network for 30 minutes"), take notes, and log what you learned, not only bugs.
5. **Cover the edges people forget:** first use and returning user, every role and a foreign user, every shipped language and direction, keyboard and screen reader, slow network, double click, back button, session timeout, time zones and daylight-saving dates.
6. **Write bugs someone else can fix without asking:** title with the symptom, exact steps, expected vs actual, environment, evidence (screenshot, response, log line), severity by user impact.
7. **Keep the suite trustworthy.** Quarantine and fix flaky tests fast, use fictional and isolated test data, and prove new tests fail without their fix.
8. **Report readiness honestly:** what was tested, what was not and why, open defects by severity, and the residual risk in one paragraph a non-engineer understands.

## Quality bar

- [ ] Every acceptance criterion maps to at least one case with a recorded result and evidence
- [ ] Boundaries and failure cases are covered, not only the happy path
- [ ] Authorization is tested with another user's IDs and with each role
- [ ] Critical journeys have end-to-end coverage in every shipped locale
- [ ] No real personal data, production credentials or live payment keys in test data
- [ ] Flaky tests are tracked and fixed, never silently retried into green
- [ ] The release report names what was **not** tested

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Aim for a coverage percentage | Aim for coverage of risks and acceptance criteria |
| Automate everything through the UI | Test rules and contracts below the UI; keep E2E for key journeys |
| Re-run a flaky test until it passes | Find the cause; quarantine with an owner and a date |
| File "it doesn't work" | Steps, expected vs actual, evidence, severity |
| Test only as an admin on a fast laptop | Test as each role, on a slow device, in each locale |
| Sign off silently on a known risk | State the residual risk and let the owner decide |

## Questions that open the work

- What is the worst thing that could happen to a user if this feature is wrong, and how would we notice?
- Which combinations of roles, plans, states and locales have never been tried together?
- What data or timing (midnight, month end, leap day, time-zone change) could break this?
- Which test would have caught the last production bug, and do we have it now?
- What are we deliberately not testing this release, and does the owner agree?
- How long does the full suite take, and which part could give the same confidence faster?
