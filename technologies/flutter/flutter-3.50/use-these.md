# Flutter 3.50 — use these

Prefer on Flutter **3.50.x** unless the product ADR pins older.

| Prefer | Why / source |
|--------|--------------|
| `package:material_ui` and `package:cupertino_ui` | The design libraries now ship as standalone packages with their own release cycle; migrate with `dart fix --apply --code=migrate_design_widgets` ([migration guide](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui)) |
| Built-in Kotlin support in the Android Gradle files, for apps and plugins that already apply the Kotlin Gradle Plugin | Needs Android Gradle Plugin 9 or later and migrated plugins; the move is the path to AGP 9 ([built-in Kotlin migration](https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin), [for app developers](https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers)) |
| Data and UI layers, repositories, MVVM, unidirectional data flow, immutable models | The Flutter team's strongly recommended architecture ([recommendations](https://docs.flutter.dev/app-architecture/recommendations)) |
| `go_router` for navigation; `provider` for dependency injection | Recommended by the same page |
| Commands for UI events | Standardises how the UI sends events to the data layer (same page) |
| Builder constructors for long lists and grids | Only visible children are built ([performance](https://docs.flutter.dev/perf/best-practices)) |
| `Semantics` for custom widgets; 4.5:1 contrast; 48 × 48 logical-pixel tap targets | Accessibility baseline ([Accessibility](https://docs.flutter.dev/ui/accessibility), [Assistive technologies](https://docs.flutter.dev/ui/accessibility/assistive-technologies)) |
| `flutter_lints` | The Flutter team's lint set ([Dart linter rules](https://dart.dev/tools/linter-rules)) |
| `dart fix --apply` after each upgrade | Applies the data-driven migrations each release publishes ([breaking changes](https://docs.flutter.dev/release/breaking-changes)) |
