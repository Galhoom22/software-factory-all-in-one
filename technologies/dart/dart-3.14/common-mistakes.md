# Dart 3.14 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Using primary constructors or dot shorthands with an older SDK lower bound | Compile errors for anyone on the declared minimum | Raise `environment: sdk:` to the release that added the feature, in an ADR ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)) |
| A future that is never awaited | Errors vanish and work runs out of order | Enable `discarded_futures` / `unawaited_futures`; `await` it whenever later work depends on it finishing; pass only intentional background work to [`unawaited()`](https://api.dart.dev/dart-async/unawaited.html), and give that future an error handler first, because `unawaited()` neither waits nor handles errors ([async-await](https://dart.dev/libraries/async/async-await)) |
| `!` on values that can really be null | Runtime null errors, which sound null safety was meant to prevent | Type promotion or null-check patterns ([Usage](https://dart.dev/effective-dart/usage)) |
| `late` as a way to silence the analyzer | `LateInitializationError` at runtime | Initialise in the constructor or make the field nullable |
| A non-`sealed` base for a closed set of states | A missing case compiles silently | `sealed` + exhaustive `switch` ([Class modifiers](https://dart.dev/language/class-modifiers)) |
| Public mutable fields on value classes | Changes from anywhere, broken equality | `final` fields; copy methods for changes |
| Bare `catch` that logs and continues | Data loss hidden from the user | Catch specific exceptions, show or rethrow ([Usage](https://dart.dev/effective-dart/usage)) |
| Importing `package:other/src/...` | Breaks when the other package changes internals | Import the package's public library ([Style](https://dart.dev/effective-dart/style)) |
| Bumping to 3.14 without reading its breaking library changes | SIMD and isolate code behaves differently | Read the 3.14.0 changelog section first |
| Treating decoded dynamic data as a typed model | An implicit cast fails at runtime | Enable [strict casts](https://dart.dev/tools/analysis) and check the shape at the boundary |
| Starting dependent writes inside an async callback passed to a synchronous loop helper | Completion can be reported before writes finish | Use a regular loop with [await](https://dart.dev/language/async) for sequential writes |
| Overwriting a subscription without cancelling it | Old events update new state | [Cancel the previous subscription](https://dart.dev/tools/linter-rules/cancel_subscriptions) and test teardown even when the lint passes |

See [boundary and lifecycle tests](../best-practices.md#6-boundary-and-lifecycle-tests) for regression cases. Sources checked 2026-12-19.
