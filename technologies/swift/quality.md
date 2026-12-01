# Swift — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Stack-specific syntax lives in [`best-practices.md`](best-practices.md) and [`swift-6.4/`](swift-6.4/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in Swift form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and the [API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/).

| Rule | Swift shape |
|------|-------------|
| Names reveal intent | Role-based names, grammatical call sites, `isEmpty`-style booleans, `make…` factories |
| Functions do one thing | One function ≈ one behaviour; `guard` early exits over nested `if` |
| Small focused units | Small types; extensions grouped by conformance (`extension Order: Codable`) |
| Comments explain **why** | Doc comments with a one-sentence summary on public API; no narrating comments |
| Errors are part of the design | Thrown errors (typed where the set is closed); no empty `catch`, no `try!` on input |
| Campsite rule | Leave the file clearer than you found it — only touch what the task needs |

## 2. Clean / modular architecture (Swift modules)

| Prefer | Avoid |
|--------|-------|
| Swift packages or targets with clear boundaries (domain vs UI vs networking) | One app target holding every layer |
| `internal` by default, `public` only for a module's real API | Making everything `public` "to be safe" |
| Value types for domain data; actors for shared mutable state | Singletons with unguarded mutable properties |
| The compiler's data-race checks as the first correctness layer | `@unchecked Sendable`, `nonisolated(unsafe)` or `@preconcurrency` to silence errors without a guard ([Common compiler errors](https://www.swift.org/migration/documentation/swift-6-concurrency-migration-guide/commonproblems)) |
| Frameworks the product already chose (SwiftUI, SwiftData, Vapor) | A second architecture style for one screen |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md).

| Do | Don't |
|----|-------|
| Language features first: protocols with extensions, enums with associated values, default arguments | Java-style Builder or Factory ladders the language already removes |
| A protocol when there are two real conformances or a test double needs it | A protocol for every type "for testability" |
| Composition of small value types | Deep class inheritance |

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — idiomatic Swift per the API Design Guidelines, Swift 6 mode warnings addressed, no new unchecked escapes.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read https://www.swift.org/documentation/ (and Context7 once its ID is recorded) this session.
