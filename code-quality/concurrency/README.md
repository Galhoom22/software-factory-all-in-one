# Concurrency

| | |
|--|--|
| **Topic** | Concurrency |
| **Intent** | No check-then-act races, idempotent retries, atomic invariants, safe async code. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Assume every request, job and message can run twice and at the same time as another. An invariant that spans a read and a write must be enforced atomically (a conditional update, a lock, a unique constraint, a transaction at the right isolation level). Every operation that can be retried is idempotent. Async code awaits what it starts, handles every rejection and never shares mutable state without coordination.

## Why it matters

Races do not show up in development and appear under load as double charges, oversold stock, duplicate emails and corrupted counters. They are expensive to reproduce and to clean up.

## Best practices

1. **Atomic conditional writes** — `UPDATE … WHERE available >= :n` and check the affected row count; or lock the row inside the transaction.
2. **Database constraints as the last line** — unique and check constraints catch what code missed.
3. **Idempotency keys** for client retries and message handlers; store the first result and return it again.
4. **Optimistic concurrency** for user edits — a version column or `If-Match`; reject stale writes with a clear conflict.
5. **Outbox for "save and publish"** — write the event in the same transaction as the state; publish afterwards.
6. **Await and handle** — no floating promises; use structured concurrency (`Promise.all` with error handling, cancellation, timeouts).
7. **Keep critical sections small** — lock only the minimum, never across network calls.
8. **Test concurrency** — run the same operation in parallel in a test and assert the invariant.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Read, check, then write in separate steps | Lost updates, oversells, double spends | Conditional update or row lock in one transaction |
| Retrying non-idempotent calls | Duplicate charges and messages | Idempotency keys; dedupe on the consumer |
| Publishing an event before the transaction commits | Consumers see state that rolled back | Outbox pattern |
| Unawaited promises | Lost errors, work after the response | Await or hand to a job queue explicitly |
| Global locks or long transactions | Throughput collapses | Row-level or keyed locks; short transactions |
| "It never happens in tests" | Production races | Parallel tests and load tests on hot paths |

## Example

```ts
// before: race — two requests both see one seat left
const event = await events.find(id);
if (event.seatsLeft > 0) await events.update(id, { seatsLeft: event.seatsLeft - 1 });

// after: atomic and checked
const updated = await db.execute(
  "UPDATE events SET seats_left = seats_left - 1 WHERE id = $1 AND seats_left > 0", [id]);
if (updated.rowCount === 0) throw new SoldOutError(id);
```

## Review checklist

- [ ] No read-check-write sequence on shared data outside an atomic operation.
- [ ] Retried operations are idempotent.
- [ ] Events that consumers depend on leave through an outbox (or an equivalent durable mechanism); after-commit publishing alone is only for events that may be lost.
- [ ] Every started async operation is awaited, handled or explicitly queued.

## Relations

- [`07-judgment/database-engineering.md`](../../07-judgment/database-engineering.md) · [`07-judgment/enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md) · [`07-judgment/booking.md`](../../07-judgment/booking.md) · [`immutability-and-state/`](../immutability-and-state/README.md).

## Sources

| Source | Checked |
|--------|---------|
| HTTP Semantics, RFC 9110 (conditional requests, `If-Match`) — https://www.rfc-editor.org/rfc/rfc9110 | 2026-11-30 |
