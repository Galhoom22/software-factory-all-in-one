# Flutter 3.50 — stop using these

Sources: [Breaking changes](https://docs.flutter.dev/release/breaking-changes) (3.44–3.50 entries), [material_ui migration](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui), [Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations), [Performance best practices](https://docs.flutter.dev/perf/best-practices).

**Rule for agents:** do not introduce the left column in new code. When touching old code, migrate in the same change if cheap.

| Stop using | Use instead |
|------------|-------------|
| `package:flutter/material.dart` and `package:flutter/cupertino.dart` (deprecated in 3.50) | `package:material_ui` and `package:cupertino_ui`; keep the SDK import only where a dependency still exposes, accepts or returns SDK types such as `ColorScheme` or `TextTheme` in its public API — the compatibility bridge cannot resolve that type mismatch — and record the exception until the dependency migrates; a file that passes such a value to a standalone API keeps the SDK import as well ([migration guide](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui)) |
| Importing `flutter_localizations` alongside `material_ui` / `cupertino_ui` without resolving the clash | It still exports deprecated `GlobalMaterialLocalizations` / `GlobalCupertinoLocalizations`; resolve the ambiguous import as the migration guide shows |
| `describeEnum` ([removed in 3.47](https://docs.flutter.dev/release/breaking-changes/remove-describeEnum)) | The `name` getter on `Enum` |
| `onReorder` on reorderable lists ([deprecated in 3.44](https://docs.flutter.dev/release/breaking-changes/deprecate-onreorder-callback)) | `onReorderItem`, with a more intuitive `newIndex` |
| `TextInputConnection.setStyle` ([deprecated in 3.44](https://docs.flutter.dev/release/breaking-changes/deprecate-text-input-connection-set-style)) | `TextInputConnection.updateStyle` |
| `cacheExtent` / `cacheExtentStyle` on scrolling widgets ([deprecated in 3.44](https://docs.flutter.dev/release/breaking-changes/scroll-cache-extent)) | `scrollCacheExtent` |
| Locking orientation or resizability for large Android screens | Adaptive layouts; the restrictions are ignored on Android 17 |
| Business logic inside widgets | ViewModels and repositories |
| `Column()` / `ListView()` with a long concrete list of children | `ListView.builder` and other lazy builders |
| `Opacity` around an image | Apply the opacity to the image itself |
