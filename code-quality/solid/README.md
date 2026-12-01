# SOLID principles

| | |
|--|--|
| **Topic** | SOLID principles |
| **Intent** | Five dependency and responsibility rules that keep modules changeable, applied when they earn their keep. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

- **S — Single responsibility:** a module has one reason to change, meaning one actor or concern it serves.
- **O — Open/closed:** add new behaviour by adding code (a new case, a new implementation) rather than editing stable, tested code, *where the codebase already varies that way*.
- **L — Liskov substitution:** a subtype or implementation honours every promise of the type it replaces: same preconditions or weaker, same postconditions or stronger, no new surprises.
- **I — Interface segregation:** callers depend on small interfaces that hold only what they use.
- **D — Dependency inversion:** business rules depend on abstractions they own (a `PaymentPort`), and infrastructure implements them; dependencies point inward toward policy.

## Why it matters

These rules keep a change in one place, let you test business logic without infrastructure, and let you replace a vendor or a database without rewriting the core. Misapplied, they produce interface-per-class bureaucracy that is harder to read than the problem.

## Best practices

1. **Start concrete**; introduce an interface at a real seam: an external system, a second implementation, or a test that needs a fake.
2. **Group by reason to change** — separate pricing rules from invoice rendering because different people change them.
3. **Ports owned by the core** — the domain defines `NotificationSender`; adapters for email or SMS live outside.
4. **Check substitution with tests** — the same contract test runs against every implementation.
5. **Narrow parameters** — take the smallest interface (`Readable` not `FileSystem`).
6. **Composition root** — wire implementations in one place (framework container or a startup module), not throughout the code.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| An interface for every class with one implementation | Indirection with no benefit | Concrete class until a second need exists |
| "Single responsibility" read as "one function per class" | Fragmented, unreadable code | One reason to change, not one method |
| Subclasses that throw "not supported" | Breaks callers (LSP violation) | Smaller interfaces; composition |
| Fat interfaces (`Repository` with 30 methods) | Callers coupled to what they do not use | Split by caller need |
| Core code importing the ORM, HTTP client or framework | Untestable, vendor lock-in | Port in the core, adapter outside |
| Editing a stable switch for every new type | Regression risk in tested code | Polymorphism or a registry when the cases keep growing |

## Example

```ts
// before: the use case knows the vendor
class Checkout { async pay(o: Order) { await new VendorSdk(KEY).charge(o.total); } }

// after: the core owns the port; the adapter implements it
interface PaymentPort { charge(orderId: string, amount: Money): Promise<ChargeResult>; }
class Checkout {
  constructor(private readonly payments: PaymentPort) {}
  pay(order: Order) { return this.payments.charge(order.id, order.total); }
}
class VendorPaymentAdapter implements PaymentPort { /* SDK calls live only here */ }
```

## Review checklist

- [ ] Each new module has one reason to change.
- [ ] New interfaces sit at a real seam and have a reason recorded.
- [ ] Implementations pass the same contract tests.
- [ ] Core logic imports no infrastructure.

## Relations

- [`separation-of-concerns/`](../separation-of-concerns/README.md) · [`object-oriented-design/`](../object-oriented-design/README.md) · [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) (Adapter, Strategy).

## Sources

| Source | Checked |
|--------|---------|
| Kent Beck's rules of simple design (fewest elements) — https://martinfowler.com/bliki/BeckDesignRules.html | 2026-11-30 |

Classic sources (not fetched; the author's article page refused the connection): Robert C. Martin, "The Principles of OOD" and *Clean Architecture*; Barbara Liskov and Jeannette Wing, "A Behavioral Notion of Subtyping" (1994).
