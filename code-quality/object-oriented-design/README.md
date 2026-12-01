# Object-oriented design

| | |
|--|--|
| **Topic** | Object-oriented design |
| **Intent** | Objects that protect their invariants: encapsulation, composition, tell-don't-ask, value objects, polymorphism. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

An object bundles data with the behaviour that keeps it valid. It never exposes a state that breaks its rules: construction validates, methods move it from one valid state to another, and callers **tell** it what to do instead of pulling its data out to decide for it. Prefer **composition** (an object has collaborators) over **inheritance** (an object is a kind of another), and use **polymorphism** to replace growing type switches.

## Why it matters

When rules live outside the data, every caller re-implements them and some get it wrong. Deep inheritance trees break when a base class changes. Anaemic models (data bags plus "service" classes full of rules) scatter the domain across the codebase.

## Best practices

1. **Make invalid states unrepresentable** — constructors and factories validate; no public setters for fields with rules.
2. **Value objects for domain values** — `Money`, `EmailAddress`, `DateRange`, `Quantity`: immutable, compared by value, validated once.
3. **Entities have identity and lifecycle methods** — `order.cancel(reason)` enforces allowed transitions.
4. **Tell, don't ask** — `account.withdraw(amount)` instead of `if (account.balance >= amount) account.balance -= amount`.
5. **Composition over inheritance** — inherit only for true "is-a" with a shared contract; otherwise hold a collaborator.
6. **Polymorphism for varying behaviour** — a `ShippingMethod` interface with implementations instead of `switch (method)` in five places.
7. **Small public surface** — private by default; expose intent-revealing methods, not internals.
8. **Aggregates guard consistency** — changes to a cluster of objects go through its root.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Getters and setters for every field | No encapsulation; rules leak to callers | Behaviour methods that enforce rules |
| Primitive obsession (`string email`, `number price`) | Validation repeated or forgotten | Value objects |
| Deep inheritance for code reuse | Fragile base class, surprising overrides | Composition and small interfaces |
| Same `switch` on a type in many places | Every new type edits many files | Polymorphism or a strategy registry |
| God objects (`UserManager` doing everything) | Impossible to change safely | Split by responsibility |
| Anaemic domain plus fat services | Rules scattered and duplicated | Move rules onto the objects that own the data |

## Example

```ts
// before
if (subscription.status === "active" && subscription.seats > used) subscription.seats -= 1;

// after
class Subscription {
  private constructor(private status: Status, private seats: number, private used: number) {}
  assignSeat(): void {
    if (this.status !== "active") throw new InactiveSubscriptionError();
    if (this.used >= this.seats) throw new NoSeatsLeftError();
    this.used += 1;
  }
}
```

## Review checklist

- [ ] Objects validate on creation and cannot be put into an invalid state.
- [ ] Domain values with rules are value objects.
- [ ] Callers tell objects what to do rather than deciding from their data.
- [ ] Inheritance is used only for true substitutable "is-a" relations.

## Relations

- [`solid/`](../solid/README.md) · [`immutability-and-state/`](../immutability-and-state/README.md) · [`design-patterns/`](../../design-patterns/README.md) · [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) (Core domain models).

## Sources

| Source | Checked |
|--------|---------|
| Tell, don't ask — https://martinfowler.com/bliki/TellDontAsk.html | 2026-11-30 |
| Refactoring catalog (Replace Conditional with Polymorphism, Replace Primitive with Object) — https://refactoring.com/catalog/ | 2026-11-30 |
| Eric Evans, *Domain-Driven Design Reference* (entities, value objects, aggregates) — https://www.domainlanguage.com/ddd/reference/ | 2026-11-30 |
