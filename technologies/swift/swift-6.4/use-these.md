# Swift 6.4 — use these

Prefer on **Swift 6.4.x** unless the product ADR pins older.

## Language and concurrency

| Prefer | Why / source |
|--------|--------------|
| Swift 6 language mode on new targets | Data-race safety becomes compile-time errors, per target ([Migrating to Swift 6](https://www.swift.org/migration/documentation/migrationguide/)) |
| `async`/`await`, `async let`, task groups | Structured concurrency with automatic cancellation propagation ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)) |
| `-default-isolation MainActor` for app targets whose code is mostly UI | Main-thread code without `@MainActor` on every type ([Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)) |
| `@concurrent` on async functions that must run off the caller's actor (heavy decoding, image work) | Explicit, readable intent ([compiler documentation](https://docs.swift.org/compiler/documentation/diagnostics/nonisolated-nonsending-by-default)) |
| Async calls inside `defer` (SE-0493) | Cleanup that needs `await` is awaited and runs to completion ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| `withTaskCancellationShield` (SE-0504) around cleanup | Cleanup is not cut short by the task's cancellation ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| Typed throws `throws(E)` for closed error sets | Callers handle a known type; no allocation for embedded code ([Error handling](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling)) |
| `some Rocket?` / `any Rocket?` without parentheses (SE-0521) | Simpler optional opaque and existential types ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| Module selectors `Module::Type` (SE-0491) | Disambiguate same-named types from two modules ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| `@diagnose` (SE-0522) and the manifest's `.treatWarning(…)` | Source-level and package-level warning control instead of blanket suppression ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/), [Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)) |

## Memory and performance

| Prefer | Why / source |
|--------|--------------|
| `Span` / `RawSpan` and `InlineArray` (`[40 of Sprite]`) for contiguous memory | Safe, compile-time-checked access instead of unsafe pointers ([Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)) |
| The safe `RawSpan` loading API (SE-0525) | Replaces the unsafe-flagged loading functions ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| Opt-in strict memory safety for security-critical modules | Flags every unsafe construct; opt-in because most projects do not need it ([Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)) |

## Libraries and tooling

| Prefer | Why / source |
|--------|--------------|
| Swift Testing (`@Test`, `#expect`, `#require`, `confirmation`) | Modern, parallel-by-default tests ([Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest)) |
| `Subprocess` 1.0 for running child processes | Structured, async process API ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| `@Observable` with the fine-grained tracking of SE-0506 | Continuous, precise change notifications ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
| SBOM generation from SwiftPM (SE-0509, SPDX or CycloneDX) | Supply-chain evidence for releases ([Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)) |
