# Immutability and state

| | |
|--|--|
| **Topic** | Immutability and state |
| **Intent** | Minimal, explicit, mostly immutable state with mutation in few, obvious places. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Keep as little state as possible, make it explicit, and change it in as few places as possible. Values are immutable by default; updates produce new values. Derived data is computed, not stored twice. Where state must change (an entity, a UI store, a cache), one owner changes it through named operations, and everything else reads.

## Why it matters

Shared mutable state is the root of the hardest bugs: values changed from afar, stale copies, race conditions and tests that pass alone and fail together. Immutable data is safe to share, cache and reason about.

## Best practices

1. **Immutable by default** — `const`, `readonly`, frozen records, immutable collections; copy-on-write updates.
2. **Single source of truth** — store the minimum; derive totals, counts and flags when read (memoise if measured slow).
3. **One owner per piece of mutable state** — a store, an aggregate or a service; others call its operations.
4. **Explicit state machines** for lifecycles (`draft → submitted → approved`), not loose booleans that can contradict each other.
5. **No hidden global state** — inject clocks, random sources, configuration and current user so tests control them.
6. **Pure functions for transformations**; side effects at the edges.
7. **Frontend state by kind** — server data in a fetching cache, UI state local to components, URL state in the URL, global state only when truly global.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Several booleans for one lifecycle (`isPaid`, `isShipped`, `isCancelled`) | Impossible combinations appear | One status with allowed transitions |
| Storing derived values that drift (`total` next to `lines`) | Inconsistent data | Compute on read, or update in the same transaction with a check |
| Mutating function arguments | Callers surprised | Return a new value |
| Module-level mutable variables | Cross-request leaks, flaky tests | Scoped state or injected dependency |
| Copying server data into a global store and editing it | Stale, conflicting copies | Server cache as the source; mutations through the API |
| Calling `Date.now()` or random deep in logic | Untestable, nondeterministic | Inject a clock or generator |

## Example

```ts
// before
function applyDiscount(cart: Cart, pct: number) { cart.total = cart.total * (1 - pct); return cart; }

// after
function withDiscount(cart: Cart, discount: Percentage): Cart {
  return { ...cart, discount };            // total is derived: subtotal minus discount
}
const total = (cart: Cart) => cart.discount.applyTo(subtotal(cart));
```

## Review checklist

- [ ] New state has one owner and named operations.
- [ ] No derived value is stored without a consistency guarantee.
- [ ] Lifecycles are explicit states, not boolean combinations.
- [ ] Time, randomness and configuration are injected.

## Relations

- [`concurrency/`](../concurrency/README.md) · [`object-oriented-design/`](../object-oriented-design/README.md) · [`testability-and-tests/`](../testability-and-tests/README.md).

## Sources

| Source | Checked |
|--------|---------|
| Kent Beck's rules of simple design — https://martinfowler.com/bliki/BeckDesignRules.html | 2026-11-30 |
| Refactoring catalog (Change Reference to Value, Replace Derived Variable with Query) — https://refactoring.com/catalog/ | 2026-11-30 |
