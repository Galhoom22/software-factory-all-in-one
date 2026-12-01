# Swift 6.4 — common mistakes

## Concurrency

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Silencing Swift 6 errors with `@unchecked Sendable` or `nonisolated(unsafe)` | The data race the compiler found ships to production | Fix the root cause; most errors trace back to a few shared-state patterns ([Common compiler errors](https://www.swift.org/migration/documentation/swift-6-concurrency-migration-guide/commonproblems)) |
| Assuming a nonisolated async function always leaves the actor | Under `NonisolatedNonsendingByDefault` it runs on the caller's actor, so heavy work blocks the main actor | Mark work that must leave with `@concurrent` ([compiler documentation](https://docs.swift.org/compiler/documentation/diagnostics/nonisolated-nonsending-by-default)) |
| Ignoring cancellation in long loops | A cancelled screen keeps downloading or computing | Call `Task.checkCancellation()` or read `Task.isCancelled` and clean up ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)) |
| Using `Task.detached` to "get off the main thread" | Loses priority and task-local values; work escapes the structure that would cancel it | `@concurrent` functions, `async let` or task groups |
| Reading `Task.isCancelled` (static) from outside the task | Reports the caller's task, not the one you meant | Use the task instance's `isCancelled` ([Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency)) |

## Errors

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| `try!` on input, files or network | Crashes the app on the first bad value | `do`/`catch` or propagate with `throws` ([Error handling](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling)) |
| `try?` that hides a failure the user should see | Silent data loss or an empty screen with no reason | Catch and map to a user-facing state |
| Typed throws on every API | Callers lose flexibility; adding a case breaks them | Typed throws only for closed error sets; `throws` elsewhere |

## Testing

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Swift Testing tests that share global state | Flaky results, because suites run in parallel by default | Remove the shared state; or put every test that shares it in one `.serialized` suite (marking separate suites does not stop them running at the same time); or disable parallelisation for the run ([Parallelization](https://developer.apple.com/documentation/testing/parallelization)) |
| `#expect` where the rest of the test needs the value | The test continues with a nil or invalid value and fails confusingly | `try #require(…)` to stop at the precondition |
| A `confirmation` with no lower bound on its expected count | The library cannot tell when the condition is met | Give the range a lower bound ([Migrating a test from XCTest](https://developer.apple.com/documentation/testing/migratingfromxctest)) |

## API design

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Names that echo the type (`stringValue: String`, `userArray`) | Call sites say nothing about the role | Name by role ([API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/)) |
| Ambiguous overloads (`append(_:)` for an element and a sequence) | Wrong overload picked, unreadable call sites | Name the second one explicitly, `append(contentsOf:)` |
