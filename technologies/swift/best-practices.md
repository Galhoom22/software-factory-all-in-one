# Swift — best practices (modern baseline)

Defaults for agents writing **Swift** under this pack. Grounded in the [API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/), [The Swift Programming Language](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/), [Migrating to Swift 6](https://www.swift.org/migration/documentation/migrationguide/) and [Swift Testing](https://developer.apple.com/documentation/testing). Version-specific notes live in [`swift-6.4/`](swift-6.4/README.md).

## 1. Toolchain and project shape

- Build with **Swift Package Manager** for packages and shared modules; on Apple platforms the toolchain is the one bundled with the product's pinned Xcode ([Xcode 27.3 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_3-release-notes)).
- Use the **Swift 6 language mode** for new targets: it makes data-race safety checks that were optional required. It is opt-in per target, and modules in older modes interoperate with migrated ones ([Migrating to Swift 6](https://www.swift.org/migration/documentation/migrationguide/)).
- Control warnings in the package manifest rather than by hiding them: `.treatAllWarnings(as: .error)` or `.treatWarning("DeprecatedDeclaration", as: .warning)` ([Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)).
- Default gate set: build with warnings visible, `swift test` (or the Xcode test plan), and the formatter or linter the product pins.

## 2. Naming and API shape

- **Clarity at the point of use** is the first goal, and clarity beats brevity ([API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/)).
- Name by **role**, not type; include the words needed to avoid ambiguity and omit needless ones; avoid abbreviations.
- Methods without side effects read as nouns (`distance(to:)`), methods with side effects as imperative verbs (`sort()`); mutating and non-mutating pairs use `sort()` / `sorted()` or `formUnion` / `union`.
- Boolean properties read as assertions (`isEmpty`); factory methods start with `make`.
- Argument labels: omit the first label when the call reads as a grammatical phrase, label prepositional phrases, and label all other arguments. Put defaulted parameters at the end.
- Write a documentation comment for every public declaration, beginning with a one-sentence summary, and document the complexity of any computed property that is not O(1).

## 3. Types and values

- Prefer **value types** (`struct`, `enum`) for data; use a `class` when identity or shared mutable state is the point, and an `actor` when that shared state crosses concurrency domains ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)).
- Prefer `let` over `var`; keep mutable state narrow and owned by one type.
- Model closed sets with `enum` and exhaustive `switch`; model absence with optionals, never sentinel values.

## 4. Errors

- Throw errors for recoverable failures and handle them with `do`/`catch`; `try?` only when the failure truly does not matter, `try!` only when failure is impossible by construction ([Error handling](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling)).
- Use **typed throws** (`throws(ParseError)`) where callers must handle a closed set of errors, in embedded code that cannot allocate, or in generic code that only propagates a closure's errors. Plain `throws` (`throws(any Error)`) stays the default for most APIs.

## 5. Concurrency (Swift 6 data-race safety)

- Prefer **async/await** over completion handlers, and structured concurrency over unstructured tasks: `async let` for a fixed number of parallel calls, task groups for a dynamic number ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)).
- `Task { }` inherits the current actor, priority and task-local values; `Task.detached` inherits none of them. Reach for `Task.detached` only when that independence is the requirement.
- **Cancellation is cooperative:** long work calls `Task.checkCancellation()` or reads `Task.isCancelled` and cleans up; use `withTaskCancellationHandler` when you need immediate notice.
- Put UI state on the **main actor**. App targets may isolate code to the main actor by default with `-default-isolation MainActor` ([Swift 6.2 Released](https://www.swift.org/blog/swift-6.2-released/)).
- Know where async functions run: with the `NonisolatedNonsendingByDefault` upcoming feature (Swift 6.2+), a nonisolated async function runs on the caller's actor, and `@concurrent` marks a function that must leave it ([compiler documentation](https://docs.swift.org/compiler/documentation/diagnostics/nonisolated-nonsending-by-default)).
- Make types that cross domains **`Sendable`**: value types with sendable stored properties are implicitly sendable when not public; public types declare it ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)).
- Fix the root cause of a global-state error: make it a `let`, isolate it to an actor such as `@MainActor`, or, only when a lock or queue really guards every access, `nonisolated(unsafe)` ([Common compiler errors](https://www.swift.org/migration/documentation/swift-6-concurrency-migration-guide/commonproblems)).

## 6. Testing

- Write new tests with **Swift Testing**: `@Test` functions in `struct` suites, `#expect` for checks and `#require` to stop the test when a precondition fails ([Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest)).
- Await async code directly in tests. A `confirmation` does not block or wait: the event must be confirmed before its body returns, so use it only when that body spans the delivery of the event; when a callback can arrive later, await an operation that covers the delivery or bridge it with a continuation ([Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest)).
- Swift Testing runs tests **in parallel** by default. `.serialized` serialises only the tests and sub-suites inside the suite it marks, not that suite relative to other suites, so tests that share state must sit in one serialised suite, stop sharing the state, or run with parallelisation disabled (`swift test --no-parallel`) ([Parallelization](https://developer.apple.com/documentation/testing/parallelization)).
- Since Swift 6.4, `#expect` works inside XCTests and `XCTAssert` inside Swift Testing tests, so migration can be gradual. A failed `XCTAssert` there fails the test only in `complete` mode, the default from `swift-tools-version` 6.4; with an older tools version it is just a warning, so set `SWIFT_TESTING_XCTEST_INTEROP_MODE=complete` in CI ([Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest), [Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)).
