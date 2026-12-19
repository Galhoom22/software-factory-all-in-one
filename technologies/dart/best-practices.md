# Dart — best practices (modern baseline)

Defaults for agents writing **Dart** under this pack. Grounded in [Effective Dart](https://dart.dev/effective-dart) (its DO / DON'T / PREFER / AVOID / CONSIDER levels are kept below), the [language docs](https://dart.dev/language) and the [SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md). Version notes live in [`dart-3.14/`](dart-3.14/README.md).

## 1. Toolchain and lints

- **DO** format with `dart format` ([Style](https://dart.dev/effective-dart/style)).
- Enable at least the **core** lint set, which pub.dev uses when scoring packages; better, the **recommended** set; in Flutter code, the **`flutter_lints`** set, which builds on it ([Linter rules](https://dart.dev/tools/linter-rules)).
- Turn on the `discarded_futures` and `unawaited_futures` lints so un-awaited futures are visible ([async-await](https://dart.dev/libraries/async/async-await)).
- Upgrade the SDK constraint with the `dart migrate` command-line tool added for automated SDK version upgrades ([What's new](https://dart.dev/resources/whats-new)), and apply automated API migrations with `dart fix`.

## 2. Naming and layout ([Style](https://dart.dev/effective-dart/style))

- **DO** name types and extensions `UpperCamelCase`; packages, directories, files and import prefixes `lowercase_with_underscores`; everything else, including constants, `lowerCamelCase`.
- **DO** capitalise acronyms longer than two letters like words (`HttpRequest`); **DON'T** use prefix letters or a leading underscore on identifiers that are not private.
- **PREFER** wildcards (`_`) for unused callback parameters.
- **DO** place `dart:` imports first, then `package:` imports, then relative imports; **DON'T** import another package's `src` directory; **PREFER** relative imports within `lib`.
- **DO** use curly braces for all flow-control statements.

## 3. Usage ([Usage](https://dart.dev/effective-dart/usage))

- **DON'T** initialise variables to `null` explicitly; **CONSIDER** type promotion or null-check patterns to use nullable values; **AVOID** `late` when you need to check whether it is initialised, and **DON'T** use `late` where an initialiser list will do.
- **DO** use collection literals, `isEmpty` instead of `.length == 0`, `whereType()` to filter by type; **AVOID** `cast()` and `Iterable.forEach()` with a function literal.
- **DO** use tear-offs instead of lambdas that only forward; **DON'T** use `new` or redundant `const`.
- **PREFER** `final` fields for read-only properties; **DON'T** wrap a field in a getter and setter for no reason; **AVOID** storing what you can calculate.
- **DO** use initialising formals and, on Dart 3.13+, **primary constructors** for simple classes (`class Point(var int x, var int y);`) ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)).

## 4. Types and modelling

- Rely on **sound null safety**: non-nullable by default, `T?` only where absence is real ([Understanding null safety](https://dart.dev/null-safety/understanding-null-safety)).
- Use **class modifiers** to state intent: `sealed` for a closed family the compiler can check for exhaustive `switch`, `final` to forbid subtyping outside the library, `base` to forbid implementing outside it, `interface` to forbid extending it ([Class modifiers](https://dart.dev/language/class-modifiers)).
- Use **patterns** and records for destructuring and exhaustive matching over sealed types ([Patterns](https://dart.dev/language/patterns)).

## 5. Errors and async

- **AVOID** `catch` without an `on` clause, and **DON'T** discard errors from one; **DO** use `rethrow` ([Usage](https://dart.dev/effective-dart/usage)).
- **DO** throw objects implementing `Error` only for programming errors, and **DON'T** catch `Error` or its subtypes; recoverable failures are `Exception`s.
- **PREFER** `async`/`await` over raw futures; **DON'T** mark a function `async` when it has no effect; **AVOID** `Completer` directly.

## 6. Boundary and lifecycle tests

From the [Dart documentation](https://dart.dev/docs), checked 2026-12-19.

- Enable [strict analysis](https://dart.dev/tools/analysis) for new code (`strict-casts`, `strict-inference`, `strict-raw-types`). Validate decoded data before creating typed models. Test missing, null and wrong-type fields separately. Keep malformed input distinguishable from an empty result.
- Give each [stream subscription](https://dart.dev/tools/linter-rules/cancel_subscriptions) one owner. Cancel before replacing it and on teardown. In a test, switch sources, emit from both and assert that only the new source changes state.
- For [asynchronous work](https://dart.dev/language/async), decide which operations must finish in order. Delay the first operation in a test and verify the completion signal and error path before publishing success.
