# Maintainability

| | |
|--|--|
| **Topic** | Maintainability |
| **Intent** | Consistency, small dependencies, versioned contracts and a codebase the next person can own. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Maintainability is how cheaply and safely someone else can understand, change, test and reuse the code. ISO/IEC 25010 breaks it into modularity, reusability, analysability, modifiability and testability. In practice it comes from consistency (the codebase looks like one person wrote it), few and current dependencies, explicit versioned contracts, automation that catches regressions, and knowledge written where the code lives.

## Why it matters

Most of a product's cost is spent after the first release. A codebase that only its author understands becomes a risk the day that person is away.

## Best practices

1. **Follow the existing conventions** — structure, naming, error style, test layout; change a convention only deliberately, everywhere, with a decision record.
2. **Automate the boring checks** — formatter, linter, type checker, tests and dependency audit on every change.
3. **Few, maintained dependencies** — add one only when it earns its cost ([`07-judgment/packages.md`](../../07-judgment/packages.md)); pin versions with a lockfile; update regularly in small batches.
4. **Versioned contracts** — public APIs, events and packages follow Semantic Versioning; breaking changes get a new major version and a migration note.
5. **Modular boundaries** — each module has a small public interface and an owner; internal changes do not leak.
6. **Decisions recorded** — non-obvious choices in the decision log, linked from the code when helpful.
7. **Make the next change easy** — clear seams where change is likely, nothing speculative elsewhere.
8. **Delete unused code, flags and dependencies** promptly.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Each feature in a different style | Every file needs relearning | Follow and enforce the house style |
| Dependency for a few lines | Upgrade and security burden | Standard library or a few clear lines |
| Dependencies years out of date | Painful forced upgrades, vulnerabilities | Scheduled small updates with tests |
| Breaking an API without a version change | Consumers break silently | Semantic Versioning and deprecation periods |
| Feature flags never removed | Dead branches multiply | Remove the flag once the rollout ends |
| Tribal knowledge | Bus-factor risk | README per module, decision records, runbooks |

## Example

```text
before: utils.ts imported by 40 files, three date libraries, no lockfile, API v1 changed in place
after:  date helpers moved into the module that owns scheduling, one date library pinned in the lockfile,
        API change shipped as v2 with a deprecation header on v1 and a migration note
```

## Review checklist

- [ ] The change follows the codebase's conventions.
- [ ] New dependencies are justified, maintained and pinned.
- [ ] Public contract changes are versioned and documented.
- [ ] Unused code, flags and dependencies removed.

## Relations

- [`comments-and-documentation/`](../comments-and-documentation/README.md) · [`cohesion-and-coupling/`](../cohesion-and-coupling/README.md) · [`07-judgment/sad-adr.md`](../../07-judgment/sad-adr.md) · [`technologies/`](../../technologies/README.md) (version slices and stop-using lists).

## Sources

| Source | Checked |
|--------|---------|
| ISO/IEC 25010 product quality model (maintainability) — https://iso25000.com/index.php/en/iso-25000-standards/iso-25010 | 2026-11-30 |
| Semantic Versioning 2.0.0 — https://semver.org/ | 2026-11-30 |
