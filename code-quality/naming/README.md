# Naming

| | |
|--|--|
| **Topic** | Naming |
| **Intent** | Names that reveal intent in the domain's own words, so code reads like a sentence. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

A name answers why the thing exists, what it does and how it is used, without a comment. Use the product's ubiquitous language (the words in `requirements.md`), keep one word per concept across the codebase, and make the name's length match its scope: short for a three-line loop variable, descriptive for anything exported.

## Why it matters

Code is read far more often than it is written. Every unclear name costs each future reader a detour into the implementation, and a misleading name causes bugs because people trust it.

## Best practices

1. **Domain words first** — `invoice`, `tenant`, `reservation`, not `data`, `item`, `obj`, `info`, `manager`.
2. **Functions are verbs, values are nouns** — `calculateRefund()`, `refundAmount`; booleans read as questions: `isExpired`, `hasAccess`, `canRetry`.
3. **One concept, one word** — choose `fetch`, `get` or `load` and use it everywhere for the same meaning.
4. **Units and types in the name when not in the type** — `timeoutMs`, `priceMinor`, `createdAtUtc`.
5. **No encodings** — no Hungarian prefixes, no `I` or `Impl` noise unless the language's convention demands it.
6. **Pronounceable and searchable** — avoid single letters and magic numbers outside tiny scopes; name the constant: `MAX_LOGIN_ATTEMPTS`.
7. **Rename when meaning changes** — a name that no longer fits is a bug waiting; your editor's rename refactoring makes it cheap.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Generic names (`data`, `handle`, `process`, `util`) | Say nothing; attract unrelated code | Name the domain thing and the action |
| Lying names (`getUser` that also creates one) | Callers trust it and break | Rename to what it does, or split it |
| Negated booleans (`isNotDisabled`) | Double negatives cause logic errors | Positive form: `isEnabled` |
| Abbreviations (`usrCnt`, `calcTtl`) | Every reader decodes again | Full words: `userCount`, `calculateTotal` |
| Same word for two concepts (`account` = login and ledger account) | Silent confusion across modules | Distinct words per bounded context |
| Type in the name that the type already shows (`userList: User[]`) | Noise that goes stale | `users` |

## Example

```ts
// before
function proc(d: any[], f: boolean) { return d.filter(x => f ? x.s === 1 : true); }

// after
function activeSubscriptions(subscriptions: Subscription[]): Subscription[] {
  return subscriptions.filter(s => s.status === "active"); // no flag: callers that want all pass the list on
}
```

## Review checklist

- [ ] Every new name is understandable without reading its implementation.
- [ ] Names use the product's domain words and match existing names for the same concept.
- [ ] Booleans read as yes/no questions; units are explicit.
- [ ] No name lies about side effects.

## Relations

- [`functions/`](../functions/README.md) — a function hard to name usually does two things.
- [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) — bounded contexts and their words.

## Sources

| Source | Checked |
|--------|---------|
| What to look for in a code review (naming) — https://google.github.io/eng-practices/review/reviewer/looking-for.html | 2026-11-30 |
| Kent Beck's rules of simple design ("reveals intention") — https://martinfowler.com/bliki/BeckDesignRules.html | 2026-11-30 |
