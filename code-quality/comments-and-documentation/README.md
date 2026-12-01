# Comments, documentation and formatting

| | |
|--|--|
| **Topic** | Comments, documentation, formatting |
| **Intent** | Comments explain why, contracts are documented, layout is consistent and automatic. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Code says **what** and **how**; comments say **why** (the business reason, the constraint, the trade-off, the link to a decision). Public contracts (exported functions, API endpoints, modules) carry documentation of inputs, outputs, errors and side effects. Layout is decided by a formatter, not by people.

## Why it matters

Comments that repeat code go stale and lie. Missing "why" comments make the next person undo a deliberate choice. Inconsistent formatting turns every diff into noise and every review into a style debate.

## Best practices

1. **Comment the why** — "Retries 3 times because the provider drops the first call after idle (see the decision log entry)".
2. **Document contracts** — doc comments on exported functions and types: purpose, parameters, return, thrown errors, side effects.
3. **Mark known limits** with a searchable form, e.g. `shortcut: <limit>, <when to upgrade>`, never a vague `TODO`.
4. **Delete dead and commented-out code** — version control remembers it.
5. **Formatter and linter in CI** with the project's configuration; no manual style rules in review.
6. **Keep a module README** when a folder has rules a newcomer must know (boundaries, how to add a new case).
7. **Order code for reading** — public first, helpers below, related functions close together.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| `// increment i` style comments | Noise; trains readers to skip comments | Delete; improve names instead |
| Comments explaining confusing code | The code stays confusing | Rename and extract so the comment is not needed |
| Commented-out blocks "just in case" | Clutter, false search hits | Delete; history keeps it |
| Stale doc comments after a change | Callers are misled | Update docs in the same change; review checks it |
| Style debates in review | Wasted time, inconsistent code | Formatter and linter decide |
| Bare `TODO` without owner or reason | Never done, never understood | Ticket reference or `shortcut:` with the limit |

## Example

```ts
// before
// loop over users
for (const u of us) { if (u.d < n - 2592000000) del(u); }

// after
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // privacy policy: inactive accounts kept 30 days
for (const user of users) {
  if (user.lastActiveAt < now - RETENTION_MS) await deleteInactiveAccount(user);
}
```

## Review checklist

- [ ] Every comment explains a why that the code cannot.
- [ ] Exported contracts are documented and match the code.
- [ ] No commented-out code or bare TODOs added.
- [ ] Formatter and linter pass without new suppressions.

## Relations

- [`naming/`](../naming/README.md) · [`maintainability/`](../maintainability/README.md) · [`07-judgment/sad-adr.md`](../../07-judgment/sad-adr.md) (decisions comments can link).

## Sources

| Source | Checked |
|--------|---------|
| What to look for in a code review (comments, style, documentation) — https://google.github.io/eng-practices/review/reviewer/looking-for.html | 2026-11-30 |
