# Error handling

| | |
|--|--|
| **Topic** | Error handling |
| **Intent** | Failures are designed: fail fast at boundaries, never swallow, return errors callers can act on. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Every operation that can fail has a designed failure path. Validate at the trust boundary and reject bad input immediately; inside the core, use the language's error mechanism consistently (exceptions or typed results) with domain-specific error types; handle an error only where you can do something about it, and otherwise let it propagate with context. Never lose an error silently.

## Why it matters

Swallowed errors turn into corrupt data and incidents found weeks later. Vague errors make support and debugging slow. Leaking internals in error messages exposes the system to attackers.

## Best practices

1. **Validate at the edge** — request bodies, files, messages and environment are checked once on entry, with clear messages.
2. **Domain error types** — `InsufficientBalanceError`, `ReservationExpiredError`, each mapped once to the API's error contract (for example Problem Details and a stable `code`).
3. **Add context when rethrowing** — what was being done and with which ID, keeping the original cause.
4. **Clean up reliably** — `finally`, `using` or equivalent for files, locks, connections and transactions.
5. **Distinguish expected from unexpected** — expected business outcomes are results; programmer errors and broken invariants crash loudly.
6. **Fail safe** — on doubt about authorisation or money, deny or stop, never continue.
7. **Retry only idempotent operations**, with backoff and a limit ([`concurrency/`](../concurrency/README.md)).
8. **Users see helpful, safe messages**; logs keep the technical detail without personal data.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Empty `catch` or `catch → log → continue` | Silent data loss | Handle meaningfully or rethrow with context |
| Returning `null` or `-1` for failure | Callers forget the check; crashes far away | Typed result or a thrown domain error |
| Catching the generic base error everywhere | Hides programmer bugs | Catch the specific types you can handle |
| Stack traces or SQL in API responses | Information disclosure | Map to a safe error contract; log the detail |
| Validation scattered through the core | Missed checks, duplicated rules | Validate once at the boundary; core trusts typed input |
| Matching the words of a vendor's error message to decide on a retry or a fallback | The vendor rewords it and behavior changes silently | Use the status, error code or typed error; treat an unrecognised error as unknown and keep the original for the log |
| Error codes as strings invented per endpoint | Clients cannot rely on them | One error-code list in the API contract |

## Example

```ts
// before
try { await charge(order); } catch (e) { console.log(e); }
markPaid(order);

// after
try {
  // stable key: a retry after a failed markPaid returns the first charge instead of charging again
  await payments.charge(order.id, order.total, { idempotencyKey: `order-${order.id}-charge` });
} catch (error) {
  if (error instanceof CardDeclinedError) return { status: "declined", reason: error.reason };
  throw new PaymentFailedError(`charge failed for order ${order.id}`, { cause: error });
}
await orders.markPaid(order.id);
```

## Review checklist

- [ ] No empty or log-and-continue catch blocks.
- [ ] Inputs validated at the boundary with clear messages.
- [ ] Errors carry context and the original cause; API errors use the contract's codes.
- [ ] Resources are released on every path; no internals leak to users.

## Relations

- [`secure-coding/`](../secure-coding/README.md) · [`logging-and-configuration/`](../logging-and-configuration/README.md) · [`07-judgment/api-design.md`](../../07-judgment/api-design.md) (error contract).

## Sources

| Source | Checked |
|--------|---------|
| OWASP Top 10 Proactive Controls (handle all errors and exceptions) — https://owasp.org/www-project-proactive-controls/ | 2026-11-30 |
| OWASP Logging Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | 2026-11-30 |
