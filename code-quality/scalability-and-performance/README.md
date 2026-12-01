# Scalability and performance in code

| | |
|--|--|
| **Topic** | Scalability and performance in code |
| **Intent** | Code that keeps working as data and traffic grow: bounded work, no queries in loops, stateless handlers, measured optimisation. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Write code whose cost grows gently with data and users: know the complexity of every loop over growing data, bound every input and result, keep request handlers stateless so more instances can be added, and move slow work off the request path. Optimise only what a measurement shows is slow, against a stated budget.

## Why it matters

Code that works on ten rows fails on a million: an N+1 query, an unbounded list or a quadratic loop turns into timeouts and outages exactly when the product succeeds. Guesswork optimisation, meanwhile, adds complexity where it does not matter.

## Best practices

1. **No queries or remote calls inside loops** — batch, join or prefetch (eager loading).
2. **Bound everything** — paginate lists (keyset pagination for large tables), cap request sizes and batch sizes, set timeouts on every remote call.
3. **Right data structure** — a map or set for lookups instead of nested scans; know the Big-O of the hot path.
4. **Index the queries you write** and check the plan for new queries on growing tables.
5. **Stateless request handling** — sessions and files in shared stores, not process memory, so instances scale out.
6. **Async for slow or spiky work** — emails, exports, reports, third-party calls in background jobs with retries.
7. **Cache with an invalidation plan** — what, where, for how long, and how it is refreshed; never cache personal data in shared caches without scoping.
8. **Measure first** — profile, trace or load-test against the budget; keep the benchmark as a regression check.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| N+1 queries in list endpoints | Latency grows with rows | Eager-load or batch query |
| `SELECT *` and loading whole tables into memory | Memory blow-ups | Select needed columns; stream or paginate |
| Nested loops over two growing lists | Quadratic time | Index one side in a map |
| Remote calls without timeouts | One slow dependency hangs everything | Timeouts, retries with backoff, circuit breaking |
| In-memory sessions or uploads on one instance | Cannot scale out; data lost on restart | Shared session store and object storage |
| Caching without invalidation | Stale or wrong data | Explicit time-to-live and invalidation on write |
| Micro-optimising unmeasured code | Complexity without gain | Profile, then fix the top hotspot |

## Example

```ts
// before: N+1 — one query per order
for (const order of await orders.recent()) order.customer = await customers.byId(order.customerId);

// after: one batched query, bounded page
const page = await orders.recent({ limit: 50, after: cursor });
const byId = await customers.byIds(page.items.map(o => o.customerId));   // returns a Map
const view = page.items.map(o => ({ ...o, customer: byId.get(o.customerId) }));
```

## Review checklist

- [ ] No query or remote call inside a loop over growing data.
- [ ] Every list endpoint is paginated and every input bounded.
- [ ] Remote calls have timeouts; slow work runs in the background.
- [ ] Any optimisation is backed by a measurement.

## Relations

- [`07-judgment/dsa-performance.md`](../../07-judgment/dsa-performance.md) · [`07-judgment/database-engineering.md`](../../07-judgment/database-engineering.md) · [`07-judgment/system-design.md`](../../07-judgment/system-design.md) · [`concurrency/`](../concurrency/README.md).

## Sources

| Source | Checked |
|--------|---------|
| ISO/IEC 25010 product quality model (performance efficiency) — https://iso25000.com/index.php/en/iso-25000-standards/iso-25010 | 2026-11-30 |
| Twelve-Factor App (stateless processes, backing services) — https://12factor.net/config | 2026-11-30 |
