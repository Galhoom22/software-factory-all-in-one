# Dart — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`dart-3.14/`](dart-3.14/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in Dart form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and [Effective Dart: Design](https://dart.dev/effective-dart/design).

| Rule | Dart shape |
|------|------------|
| Names reveal intent | Effective Dart naming; no abbreviations or prefix letters |
| Functions do one thing | Small functions; `=>` for simple members; early returns |
| Make illegal states unrepresentable | `sealed` families + exhaustive `switch`; non-nullable by default |
| Comments explain **why** | `///` doc comments on public API; no narrating comments |
| Errors are part of the design | `on`-typed catches, `rethrow`, `Exception` for recoverable failures; no swallowed errors |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Packages with a small public API in `lib/` and internals in `lib/src/` | Importing another package's `src` |
| Immutable value types (`final` fields, primary constructors with `final` parameters — `var` ones declare mutable fields — and records) | Mutable shared state passed around |
| The `lints` / `flutter_lints` set as the first review | Ignoring analyzer warnings |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Language features first: named and optional parameters instead of builders, sealed classes and patterns instead of visitor ladders, extension methods instead of utility classes.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — Effective Dart followed, analyzer clean, `dart format` applied.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the [SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md) for the pinned release this session.
