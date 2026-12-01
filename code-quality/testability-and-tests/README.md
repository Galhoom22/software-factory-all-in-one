# Testability and tests

| | |
|--|--|
| **Topic** | Testability and tests |
| **Intent** | Code designed to be tested, and tests that prove behaviour without freezing implementation. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Testable code has its dependencies at the edges (injected, not constructed inside), its logic in pure functions or objects, and its side effects behind ports. Tests describe **behaviour** through public interfaces, one reason to fail each, fast and deterministic. Most tests are small and fast (unit), fewer exercise real integrations, and a handful walk critical user journeys end to end (the test pyramid). Every behaviour change or bug fix comes with a test that fails without the change.

## Why it matters

Untestable code is changed by guessing. Tests that mirror implementation details break on every refactor and stop being trusted. Flaky tests train the team to ignore red builds.

## Best practices

1. **Test the contract, not the internals** — inputs, outputs, state transitions, emitted events, errors.
2. **Arrange, act, assert** — one behaviour per test; the name states it (`refunds_are_capped_at_the_captured_amount`).
3. **Fakes at the ports** — in-memory repositories and fake gateways for unit tests; real database and sandbox services in integration tests.
4. **Deterministic** — inject time, randomness and IDs; no sleeps; no order dependence between tests.
5. **Cover by risk** — money, authorisation, data loss, concurrency and parsing get edge-case and property-based tests; trivial getters get none.
6. **Prove the test** — watch it fail without the fix before trusting it.
7. **Test data builders** — readable fixtures with sensible defaults, overriding only what the test is about.
8. **Fast suite in CI on every change**; slower suites on a schedule or before release.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Mocking everything, asserting calls | Tests pass while behaviour is broken; break on refactor | Assert outcomes; fake only at ports |
| Tests that never failed | False confidence | Run once without the fix |
| Hidden `new Service()` inside logic | Cannot substitute dependencies | Constructor or parameter injection |
| Sleeping to wait for async work | Slow and flaky | Await the result or poll with a timeout |
| Shared mutable fixtures across tests | Order-dependent failures | Fresh data per test |
| Coverage targets chased with trivial tests | Effort without safety | Risk-based test plan |

## Example

```ts
// before: untestable — creates its own clock and gateway
function isTrialOver(user: User) { return Date.now() > user.trialEndsAt; }

// after: the clock is injected; the test controls time
const isTrialOver = (user: User, now: Instant) => now.isAfter(user.trialEndsAt);

test("trial is over one millisecond after it ends", () => {
  const user = aUser({ trialEndsAt: instant("2030-01-01T00:00:00Z") });
  expect(isTrialOver(user, instant("2030-01-01T00:00:00.001Z"))).toBe(true);
});
```

## Review checklist

- [ ] New behaviour and bug fixes: a test fails without the change and passes with it; refactors keep existing tests green.
- [ ] Tests assert behaviour through public interfaces.
- [ ] No test depends on real time, order or shared state; unit tests use no network (integration tests may reach their own database and sandbox services).
- [ ] High-risk paths have edge-case tests.

## Relations

- [`07-judgment/verification-engineering.md`](../../07-judgment/verification-engineering.md) · [`07-judgment/playwright-e2e.md`](../../07-judgment/playwright-e2e.md) · [`immutability-and-state/`](../immutability-and-state/README.md) · [`solid/`](../solid/README.md) (dependency inversion).

## Sources

| Source | Checked |
|--------|---------|
| The Practical Test Pyramid — https://www.martinfowler.com/articles/practical-test-pyramid.html | 2026-11-30 |
| What to look for in a code review (tests) — https://google.github.io/eng-practices/review/reviewer/looking-for.html | 2026-11-30 |
