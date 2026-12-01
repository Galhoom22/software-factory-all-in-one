# Functions

| | |
|--|--|
| **Topic** | Functions |
| **Intent** | Small functions that do one thing at one level of abstraction, with honest signatures. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

A function does one thing, does it completely, and does nothing else. Its body stays at one level of abstraction (orchestration or detail, not both), its signature tells the whole truth (inputs, outputs, errors), and it has no hidden side effects. Separate commands (change state) from queries (return information).

## Why it matters

Small, single-purpose functions are easy to name, test, reuse and replace. Long functions that mix levels hide bugs in the middle, cannot be tested in parts and force every reader to hold everything in their head.

## Best practices

1. **One reason to exist** — if you need "and" to describe it, split it.
2. **Guard clauses and early returns** instead of deep nesting; the happy path reads straight down.
3. **Few parameters** — zero to three; group related ones into a named object; avoid boolean flags that switch behaviour (split into two functions).
4. **Pure where possible** — same input, same output, no I/O; push I/O to the edges and keep logic pure in the middle.
5. **Command-query separation** — a function either changes state or answers a question.
6. **Return, do not mutate arguments** — outputs come back through the return value.
7. **Extract till it reads** — extract a block into a well-named function when the name explains more than the code.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| A 200-line function with sections separated by comments | Untestable middle, hidden coupling | Extract each section into a named function |
| Boolean flag parameters (`save(user, true)`) | Callers cannot read intent; two behaviours in one | Two functions: `saveDraft`, `publish` |
| Hidden side effects (a "check" that also writes) | Surprises and race conditions | Separate the query from the command |
| Output parameters | Readers miss the change | Return a value or a result object |
| Mixing levels (`validate → SQL string → email send`) | Hard to read and change | Orchestrator calls named steps |
| Deep nesting of conditions | Logic errors in rarely hit branches | Guard clauses; polymorphism for type switches |

## Example

```ts
// before
async function handle(order: Order, notify: boolean) {
  if (order) { if (order.items.length > 0) { /* 40 lines: price, tax, save, email */ } }
}

// after
async function placeOrder(order: Order): Promise<PlacedOrder> {
  if (order.items.length === 0) throw new EmptyOrderError(order.id);
  const priced = priceOrder(order);          // pure
  const saved = await orders.save(priced);   // I/O at the edge
  return saved;
}
// notification is a separate subscriber to the "order placed" event
```

## Review checklist

- [ ] Each new function can be named without "and".
- [ ] No boolean flag switches behaviour; parameters are three or fewer or grouped.
- [ ] Queries do not change state; commands say so in their name.
- [ ] Nesting is shallow; error and edge cases return early.

## Relations

- [`naming/`](../naming/README.md) · [`error-handling/`](../error-handling/README.md) · [`immutability-and-state/`](../immutability-and-state/README.md) · [`code-smells-and-refactoring/`](../code-smells-and-refactoring/README.md) (Long Function, Extract Function).

## Sources

| Source | Checked |
|--------|---------|
| Refactoring catalog (Extract Function, Change Function Declaration) — https://refactoring.com/catalog/ | 2026-11-30 |
| What to look for in a code review (complexity) — https://google.github.io/eng-practices/review/reviewer/looking-for.html | 2026-11-30 |
