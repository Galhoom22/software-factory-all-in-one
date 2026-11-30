# Backend engineer — playbook

## Method

1. **Start from the contract and the rule.** Confirm the request, response and error shapes in the planning contract and the business rule's ID. If they disagree with what you need, change the contract first.
2. **Write the failing feature test first** at the HTTP or use-case seam: the success case, the validation failure, the unauthenticated call, and **another user's resource ID** (object-level authorization).
3. **Validate at the boundary, decide in the domain.** Request validation rejects bad input early; the domain enforces invariants; the database enforces keys, uniqueness and references as the last line.
4. **Make every write safe to repeat.** Accept an idempotency key or a natural unique key for anything that charges, sends, books or creates; a retry must return the first result, not a second side effect.
5. **Use transactions for one consistent change,** and dispatch jobs, emails and webhooks **after** the commit, never inside it.
6. **Treat every external call as unreliable:** timeout, bounded retry with backoff only for safe operations, circuit breaking for repeated failure, and a recorded external reference; verify incoming webhooks by signature and deduplicate by event ID.
7. **Look at the queries and the schema change.** Index what you filter and sort by, avoid N+1 loads, paginate every list, check the plan of anything on a hot path, guard read-modify-write races, and ship migrations expand-first ([`database-engineering.md`](../../07-judgment/database-engineering.md)).
8. **Log for the next incident:** structured, with a request ID, no secrets or personal data; map unexpected errors to a generic response and keep the detail in logs.

## Quality bar

- [ ] Responses match the contract exactly, including error shapes and status codes
- [ ] Tests cover success, validation, unauthenticated, forbidden and foreign-ID cases
- [ ] Every money, booking, email or creation path is idempotent and tested with a duplicate request
- [ ] Side effects run after commit; webhooks are signature-checked and deduplicated
- [ ] Every external call has a timeout and a defined failure response
- [ ] Lists are paginated; hot queries are indexed; no N+1 in the touched paths
- [ ] No secrets in code or logs; personal data minimised and never sent to external AI unless stripped and permitted

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Check only that the user is logged in | Check that this user owns or may act on this record |
| Retry a payment or email call blindly | Use idempotency keys and retry only safe operations |
| Dispatch a job inside the transaction | Dispatch after commit |
| Return stack traces or SQL errors to clients | Return the contract's error shape; log the detail |
| Load a whole table to filter in code | Filter, paginate and index in the database |
| Change response shapes "a little" without the contract | Change the planning contract first, then both sides |

## Questions that open the work

- What happens if this request arrives twice, or two users do it at the same moment?
- Who must not be able to call this, and what proves it in a test?
- What does the user see when the partner (payment, email, AI) is slow, down or returns nonsense?
- Which data here is personal, how long do we keep it, and can it leave our systems?
- What is the largest realistic list or file this endpoint will handle?
- How do we undo this change in production if the migration goes wrong?
