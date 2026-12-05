# Kotlin Multiplatform — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`kmp-2.2/`](kmp-2.2/README.md); Kotlin craft lives in [`kotlin/quality.md`](../kotlin/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | KMP shape |
|------|-----------|
| Names reveal intent | `commonMain` APIs named for domain actions; expect names match actual |
| Functions do one thing | Shared pure logic separate from platform adapters |
| Trust boundaries are explicit | Platform secrets stay in platform source sets / secure storage |
| Errors are part of the design | Shared Result/exception types the UI can show |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Shared logic module + native UI | Shared UI by default without an ADR |
| Interfaces + expect factories | Expect classes for every bridge |
| Intermediate source sets (`iosMain`) for shared Apple actuals | Duplicating the same actual in every Apple target |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). expect/actual is the language mechanism; DI for platform deps when the product already uses DI ([expect/actual docs](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)).

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — every expect has matching actuals; Compose Multiplatform gated by ADR.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check KMP + compatibility table this session.
