# Code smells and refactoring

| | |
|--|--|
| **Topic** | Code smells and refactoring |
| **Intent** | Recognise the surface signs of deeper problems and fix them in small, safe, test-covered steps. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

A code smell is a surface sign that usually points to a deeper design problem. Refactoring changes the structure of code without changing its behaviour, in small steps, each one leaving the tests green. Refactor the code you are touching for the task (the campsite rule), separately from behaviour changes, and stop when the smell is gone.

## Why it matters

Smells compound: a long function attracts more lines, a duplicated rule drifts, a feature-envious method spreads coupling. Small, continuous refactoring keeps the cost of change flat; big-bang rewrites rarely finish.

## Best practices

1. **Tests first** — refactor only code covered by tests; add characterisation tests when coverage is missing.
2. **Tiny steps** — rename, extract, move, inline; run the tests after each.
3. **Separate commits** — a refactoring commit has no behaviour change; reviewers can read each kind alone.
4. **Use the tools** — the IDE's automated refactorings are safer than hand edits.
5. **Refactor toward the task** — make the change easy, then make the easy change.
6. **Know when to stop** — the smell is gone and the code is clear; do not polish unrelated code.

## Common mistakes

| Smell (what you see) | Usual cause | Refactoring |
|----------------------|-------------|-------------|
| Long function | Several responsibilities | Extract Function; Split Phase |
| Large class / god object | Too many reasons to change | Extract Class; move methods to their data |
| Long parameter list | Missing concept | Introduce Parameter Object |
| Duplicated code | One rule in several places | Extract Function; Pull Up Method |
| Feature envy (a method using another object's data) | Behaviour in the wrong place | Move Function |
| Primitive obsession | Missing value objects | Replace Primitive with Object |
| Repeated switches on type | Missing polymorphism | Replace Conditional with Polymorphism |
| Shotgun surgery (one change, many files) | Concept scattered | Move Function; Combine Functions into Class |
| Divergent change (one file changes for many reasons) | Mixed responsibilities | Split by reason to change |
| Speculative generality | Built for an imagined future | Inline and delete unused hooks |
| Message chains | Reach-through coupling | Hide Delegate |
| Comments explaining confusing code | Unclear names and structure | Rename; Extract Function |
| Mixing refactoring and features in one commit | Reviewers cannot see behaviour changes | Separate commits |
| Big-bang rewrite | Rarely finishes; loses edge cases | Strangle incrementally behind tests |

## Example

```ts
// before: feature envy and a long parameter list
function shippingCost(weightKg: number, country: string, express: boolean, insured: boolean) { /* … */ }

// after: a parameter object that owns the calculation
class Shipment {
  constructor(readonly weight: Weight, readonly destination: Country, readonly options: ShippingOptions) {}
  cost(rates: RateTable): Money { return rates.priceFor(this); }
}
```

## Review checklist

- [ ] Touched code has no new or remaining obvious smell.
- [ ] Refactoring commits contain no behaviour change.
- [ ] Tests cover the refactored code and stayed green at each step.
- [ ] No refactoring outside the task's area.

## Relations

- [`functions/`](../functions/README.md) · [`object-oriented-design/`](../object-oriented-design/README.md) · [`cohesion-and-coupling/`](../cohesion-and-coupling/README.md) · [`architecture-patterns/strangler-fig/`](../../architecture-patterns/strangler-fig/README.md) (incremental replacement).

## Sources

| Source | Checked |
|--------|---------|
| Refactoring catalog — https://refactoring.com/catalog/ | 2026-11-30 |
| Code smell — https://martinfowler.com/bliki/CodeSmell.html | 2026-11-30 |
