# Dart 3.14 — stop using these

Sources: [Effective Dart: Usage](https://dart.dev/effective-dart/usage), [Effective Dart: Style](https://dart.dev/effective-dart/style), [SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md), [What's new](https://dart.dev/resources/whats-new).

**Rule for agents:** do not introduce the left column in new code. When touching old code, migrate in the same change if cheap.

| Stop using | Use instead |
|------------|-------------|
| `new` at constructor invocations and redundant `const` | Omit them (a `new(...)` constructor declaration stays — [Constructors](https://dart.dev/language/constructors)) |
| Explicit `= null` initialisers and `null` default values | Leave them out |
| `late` fields you need to test for initialisation | A nullable field, or initialise in the initialiser list |
| `.length == 0` | `isEmpty` / `isNotEmpty` |
| `List.from()` when the type does not change | `toList()` |
| `cast()` to filter a mixed collection | `whereType()` only when dropping mismatched elements is intended; use a correctly typed collection, or `cast<T>().toList()` / `List<T>.from(...)` with the intended type `T` when every element must be checked up front, because `cast()` alone throws only when an invalid element is accessed ([Iterable.cast](https://api.dart.dev/dart-core/Iterable/cast.html)) |
| `Iterable.forEach()` with a function literal | A `for`-in loop |
| A lambda that only forwards its arguments | A tear-off |
| `catch (e)` with no `on` clause that swallows the error | `on SpecificException catch (e)`, and `rethrow` |
| Catching `Error` (for example `TypeError`) | Fix the programming error |
| Raw `Future.then` chains | `async` / `await` |
| `dart:mirrors` (marked deprecated) | Code generation or explicit code |
| Legacy web libraries (`dart:html`, `dart:js`) | `package:web` and `dart:js_interop`; the `--no-deprecated-js-interop` flag finds remaining uses |
| Experimental synchronous isolate execution | Unshipped in 3.14 — normal isolate APIs |
