# Separation of concerns

| | |
|--|--|
| **Topic** | Separation of concerns |
| **Intent** | Business rules apart from transport, persistence, UI and framework glue; modules hide their decisions. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Each part of the code deals with one concern, so you can reason about it, test it and change it without the others. Split the system along the decisions most likely to change (a database, a vendor, a pricing rule, a screen layout) and hide each decision behind a module boundary (information hiding). The usual layers: **interface** (HTTP, CLI, UI, messages) → **application** (use cases, orchestration, transactions) → **domain** (rules and invariants) ← **infrastructure** (database, external services) implementing ports the inner layers own.

## Why it matters

When rules live in controllers, views and SQL at once, every change is a search, every bug has copies, and nothing can be tested without a running stack. Clear boundaries make the core testable in milliseconds and keep framework upgrades local.

## Best practices

1. **Thin edges** — controllers and handlers parse, authorise, call one use case and map the result; no business rules.
2. **Use cases name the business action** — `PlaceOrder`, `ApproveExpense`; they own the transaction boundary.
3. **Domain without frameworks** — rules are plain code over domain types.
4. **Modules by feature, layers inside** — a modular monolith groups code by business capability (`billing/`, `catalog/`), each with its own layers and a small public interface.
5. **Talk across modules through public interfaces or events**, never by reaching into another module's tables or internals.
6. **UI split into presentation and state** — components render; state and data access live in hooks, stores or services.
7. **Cross-cutting concerns once** — authentication, logging, transactions and error mapping in middleware or framework hooks, not repeated in each function.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Fat controllers with pricing, SQL and email | Untestable, duplicated rules | Move rules into a use case and domain objects |
| Business rules in database triggers or views only | Hidden, hard to test and version | Rules in code; database enforces constraints and invariants |
| UI components that fetch, transform and decide | Hard to reuse and test | Container/state layer plus presentational components |
| Modules reading each other's tables | Hidden coupling; refactors break others | Public module API or events |
| Layers for their own sake (five pass-through classes) | Ceremony without separation | Merge pass-through layers; keep real boundaries |
| Framework types (`Request`) passed deep into the core | Core tied to transport | Map to plain inputs at the edge |

## Example

```ts
// before: controller does everything
app.post("/orders", async (req, res) => {
  const total = req.body.items.reduce((s, i) => s + i.price * i.qty, 0) * 1.14;
  await db.query("INSERT INTO orders ...", [total]);
  await mailer.send(req.user.email, "Thanks");
  res.json({ total });
});

// after: edge → use case → domain → ports
app.post("/orders", async (req, res) => {
  const input = parsePlaceOrder(req.body);              // validation at the edge
  const result = await placeOrder.execute(req.user.id, input);
  res.status(201).json(toOrderResponse(result));
});
```

## Review checklist

- [ ] Edges contain no business rules.
- [ ] Domain code imports no framework, ORM or HTTP types.
- [ ] Cross-module access goes through a public interface or event.
- [ ] Every new layer separates a real concern.

## Relations

- [`solid/`](../solid/README.md) · [`cohesion-and-coupling/`](../cohesion-and-coupling/README.md) · [`07-judgment/enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md) · [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) (one module per sub-domain).

## Sources

| Source | Checked |
|--------|---------|
| Edsger W. Dijkstra, EWD447 "On the role of scientific thought" (origin of "separation of concerns") — https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html | 2026-11-30 |

Classic source (not fetched; publisher pages refused the check): David L. Parnas, "On the Criteria to Be Used in Decomposing Systems into Modules", *Communications of the ACM*, 1972 (information hiding).
