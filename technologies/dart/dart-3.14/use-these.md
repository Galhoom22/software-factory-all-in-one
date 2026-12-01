# Dart 3.14 — use these

Prefer on **Dart 3.14.x** unless the product's SDK constraint pins older. Each feature needs the SDK lower bound shown.

| Prefer | Needs | Why / source |
|--------|-------|--------------|
| Primary constructors: `class Point(var int x, var int y);` | `sdk: '^3.13.0'` | Declares the constructor and fields in the header; same semantics, less code ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)) |
| Private named parameters (`{required this._x}`) | `sdk: '^3.12.0'` | Initialise private fields from named parameters ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)) |
| Dot shorthands (`.center` where the type is known) | `sdk: '^3.10.0'` | Omit the type name on static members when the context type is clear ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)) |
| `sealed` classes + exhaustive `switch` with patterns | Dart 3 | The compiler reports a missing case ([Class modifiers](https://dart.dev/language/class-modifiers), [Patterns](https://dart.dev/language/patterns)) |
| `final`, `base`, `interface` class modifiers | Dart 3 | State what outside libraries may extend or implement ([Class modifiers](https://dart.dev/language/class-modifiers)) |
| Records for small multi-value returns | Dart 3 | No throwaway classes; destructure with patterns ([Patterns](https://dart.dev/language/patterns)) |
| Wildcard `_` for unused callback parameters | Language version 3.7 ([Variables](https://dart.dev/language/variables)) | Effective Dart style ([Style](https://dart.dev/effective-dart/style)) |
| `lints` recommended set (`flutter_lints` in Flutter) | — | Dart team's curated rules ([Linter rules](https://dart.dev/tools/linter-rules)) |
| `dart migrate` for SDK version upgrades of packages already on Dart 3.0 or later ([dart migrate](https://dart.dev/tools/dart-migrate)), `dart fix --apply` for API migrations | — | Automated, reviewable upgrades ([What's new](https://dart.dev/resources/whats-new)) |
