# Java — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`java-25/`](java-25/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and the fundamentals of the [Secure Coding Guidelines](https://www.oracle.com/java/technologies/javase/seccodeguide.html).

| Rule | Java shape |
|------|------------|
| Names reveal intent | Domain names for types and methods; no `Manager` / `Helper` grab-bags |
| Functions do one thing | Small methods; guard clauses; no flag parameters |
| Make illegal states unrepresentable | Records, sealed interfaces and exhaustive `switch` |
| Immutability by default | Immutable value types; defensive copies of mutable values (Guidelines 6-1, 6-2) |
| Errors are part of the design | Specific exceptions; no sensitive data in messages (2-1) |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Packages by feature with package-private internals | Packages by layer with everything public |
| Constructor injection of collaborators | Static singletons with mutable state |
| Final features of the pinned LTS | Preview APIs in production code |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Modern Java removes much classic boilerplate: records instead of hand-written value classes, sealed types and pattern matching instead of visitor hierarchies, lambdas instead of single-method strategy classes.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — secure-coding guidelines checked for input, injection, serialization and logging.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the JDK release page for the pinned line this session.
