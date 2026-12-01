# Swift 6.4 — stop using these

Sources: [Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency), [Common compiler errors](https://www.swift.org/migration/documentation/swift-6-concurrency-migration-guide/commonproblems), [Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest), [Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/).

**Rule for agents:** do not introduce the left column in new code. When touching old code, migrate in the same change if cheap.

| Stop using | Use instead |
|------------|-------------|
| Nested completion handlers for new async APIs | `async` functions; wrap a legacy callback API once with a checked continuation |
| `DispatchQueue` and locks to protect state shared between tasks | An `actor`, or main-actor isolation for UI state; where access must stay synchronous, a scoped `Mutex` (iOS, iPadOS, tvOS 18 and macOS 15 or later — [Mutex](https://developer.apple.com/documentation/synchronization/mutex)), or an existing lock on older deployment targets |
| Mutable `var` globals and statics | `let`, actor isolation (`@MainActor`), or a type that owns the state |
| `nonisolated(unsafe)` without a lock or queue that really guards every access | Fix the isolation; the escape is only for state guarded outside the compiler's view |
| `@unchecked Sendable` to silence an error | Make the type sendable (value semantics, immutability, actor) |
| `@preconcurrency` as a permanent setting | A staged step while a dependency migrates, with a note to remove it |
| `Task.detached` as the default way to start work | `Task { }` (inherits actor, priority and task-local values) or structured concurrency |
| `XCTestCase` subclasses for new tests | Swift Testing suites (`struct` with `@Test` functions) |
| `XCTestExpectation` and `wait(for:)` | `await` directly; `confirmation` only when its body spans the event delivery, otherwise a continuation or an awaited operation that covers it |
| The unsafe-flagged `RawSpan` loading functions | The safe loading API of SE-0525 |
| Parentheses around optional opaque or existential types, `(some P)?` | `some P?` (SE-0521) |
