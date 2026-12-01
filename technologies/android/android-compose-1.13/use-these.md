# Android with Compose 1.13 — use these

Prefer on Compose **1.13** and target API **36** unless the product ADR pins older.

## Architecture and state

| Prefer | Why / source |
|--------|--------------|
| Repositories in a data layer; Compose UI layer; optional domain layer | Strongly recommended layering ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) |
| Screen-level `ViewModel` exposing `uiState: StateFlow` via `stateIn(…, WhileSubscribed(5000), …)` | Recommended UI state shape (same page) |
| `collectAsStateWithLifecycle()` | Lifecycle-aware collection, strongly recommended (same page) |
| `LifecycleStartEffect` / `LifecycleResumeEffect` | Lifecycle work without overriding `Activity` callbacks (same page) |
| Navigation 3 in a single activity | Strongly recommended for multi-screen apps (same page) |
| Hilt or manual constructor injection | Dependency injection recommendation (same page) |
| `rememberSaveable` for UI state that must survive recreation | Survives activity and process recreation ([State](https://developer.android.com/develop/ui/compose/state)) |

## Compose APIs

| Prefer | Why / source |
|--------|--------------|
| The Compose BOM for every Compose dependency | One version for a tested set of stable libraries ([Compose BOM](https://developer.android.com/develop/ui/compose/bom)) |
| Material 3 (1.5.0) | Material 2 is deprecated and no longer actively maintained ([release post](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release)) |
| State-based `BasicTextField` and Material 3 `TextField` / `OutlinedTextField` with `TextFieldState` | Value-based `BasicTextField`, Material 2 `TextField` and `VisualTransformation` are deprecated; Material 3's value-based overloads are not deprecated yet in 1.5.0, but migration is recommended (same post) |
| Lazy list `key` and `contentType` | Moves instead of full recomposition ([performance best practices](https://developer.android.com/develop/ui/compose/performance/bestpractices)) |
| Lambda modifiers (`offset { }`) for fast-changing state | Defers the read to layout or draw (same page) |
| Stable, immutable parameter types | Skipping works best with stable parameters ([Stability](https://developer.android.com/develop/ui/compose/performance/stability)) |

## Release

| Prefer | Why / source |
|--------|--------------|
| `targetSdk = 36`, edge-to-edge with inset handling, predictive-back APIs | Required or enforced on Android 16 ([Behavior changes: Android 16](https://developer.android.com/about/versions/16/behavior-changes-16)) |
| Layouts that adapt to any window size and orientation | Restrictions are ignored on screens 600 dp wide or more (same page) |
| R8 full mode, Baseline and Startup Profiles, Macrobenchmark | Strongly recommended performance set ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) |
