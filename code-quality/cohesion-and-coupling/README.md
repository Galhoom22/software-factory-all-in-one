# Cohesion, coupling, DRY, KISS and YAGNI

| | |
|--|--|
| **Topic** | Cohesion, coupling, DRY, KISS, YAGNI |
| **Intent** | Things that change together live together; modules know as little about each other as possible. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

- **High cohesion:** everything in a module serves the same purpose and changes for the same reasons.
- **Low coupling:** a module depends on few others, through narrow, stable interfaces, and knows nothing of their internals (Law of Demeter: talk to your direct collaborators, not their collaborators).
- **DRY:** every piece of *knowledge* (a rule, a formula, a constant) has one authoritative home. Similar-looking code that will change for different reasons is not duplication.
- **KISS:** the simplest design that works on the real edge cases.
- **YAGNI:** do not build capabilities, options or extension points before a real need.
- Kent Beck's four rules of simple design, in priority order: passes the tests, reveals intention, no duplication, fewest elements.

## Why it matters

Coupling is what makes a small change ripple across the codebase; low cohesion is what makes a module impossible to name or own. Speculative generality is paid for in every read and every change, even if the future never comes.

## Best practices

1. **Group by change** — put code that changes together in one module, even if it spans layers inside that module.
2. **Depend on stable things** — interfaces and domain types change less than implementations.
3. **One home for each rule** — tax rates, limits and formulas live once; everything else calls it.
4. **Rule of three** — tolerate a second copy; extract the shared abstraction on the third, when the shape is known.
5. **Hide data structures** — expose behaviour and intent, not internal collections to be mutated by callers.
6. **Delete before adding** — a smaller codebase is cheaper to understand.
7. **Choose boring solutions** — standard library, platform features and the codebase's existing helpers first.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| `utils`/`helpers`/`common` dumping grounds | Low cohesion; everything depends on them | Move each helper to the module that owns its concept |
| Train wrecks (`order.customer.address.city.name`) | Coupled to a whole object graph | Ask the direct collaborator: `order.shippingCity()` |
| Premature shared abstraction of two similar snippets | Wrong abstraction is costlier than duplication | Wait for the third case; inline back if it stops fitting |
| Copy-pasted business rule | Fix one copy, miss the others | One authoritative function or constant |
| Configuration options nobody asked for | Combinatorial testing burden | Remove; add when a user needs it |
| Global mutable singletons for shared state | Hidden coupling, flaky tests | Inject the dependency; keep state owned |

## Example

```ts
// before: caller digs through the graph and duplicates the VAT rule
const vat = cart.lines.reduce((s, l) => s + l.product.price.amount * l.qty, 0) * 0.14;

// after: the cart owns its totals; the tax rule has one home
const vat = taxPolicy.vatFor(cart.subtotal(), cart.market);
```

## Review checklist

- [ ] New code lives in the module that owns its concept.
- [ ] No business rule or constant is duplicated.
- [ ] No reach-through chains into other objects' internals.
- [ ] No option, hook or abstraction without a current user.

## Relations

- [`separation-of-concerns/`](../separation-of-concerns/README.md) · [`object-oriented-design/`](../object-oriented-design/README.md) · [`07-judgment/packages.md`](../../07-judgment/packages.md).

## Sources

| Source | Checked |
|--------|---------|
| Kent Beck's rules of simple design — https://martinfowler.com/bliki/BeckDesignRules.html | 2026-11-30 |
| YAGNI — https://martinfowler.com/bliki/Yagni.html | 2026-11-30 |
| Tell, don't ask — https://martinfowler.com/bliki/TellDontAsk.html | 2026-11-30 |
