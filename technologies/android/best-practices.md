# Android (Jetpack Compose) — best practices (modern baseline)

Defaults for agents writing **Android** apps under this pack, with the [`kotlin/`](../kotlin/README.md) pack. "Strongly recommended" and "Recommended" below are Google's own levels from the [Architecture recommendations](https://developer.android.com/topic/architecture/recommendations). Version notes live in [`android-compose-1.13/`](android-compose-1.13/README.md).

## 1. Architecture

- **Layers** (strongly recommended): a data layer that holds most business logic and exposes data through **repositories**, even with one data source, and a UI layer built with Compose. UI code (composables, ViewModels) never talks to a data source such as a database, DataStore, location or network provider directly.
- Add a **domain layer** of use cases only when business logic is reused across ViewModels or a ViewModel grows too complex (recommended in big apps).
- **Unidirectional data flow** (strongly recommended): ViewModels expose UI state and receive actions as method calls. Process an event in the ViewModel and turn its result into state; do not send one-off events from the ViewModel to the UI.
- **ViewModels** at screen level only (strongly recommended), independent of the Android lifecycle: no `Activity`, `Context` or `Resources` references, and the plain `ViewModel` class rather than `AndroidViewModel` (recommended). Reusable components use plain state-holder classes.
- Expose one `uiState` as a `StateFlow`, built with `stateIn(…, WhileSubscribed(5000), …)` (recommended), and collect it with **`collectAsStateWithLifecycle`** (strongly recommended).
- Use coroutines and flows between layers, a **single activity**, and Navigation 3 for multi-screen apps (strongly recommended).
- **Dependency injection** with constructor injection (strongly recommended); Hilt for apps with several ViewModel screens, WorkManager or back-stack-scoped ViewModels, manual injection for simple apps (recommended).

## 2. Compose state and effects

- Hoist state to the caller to keep composables stateless and reusable; keep `remember` for values that must survive recomposition and `rememberSaveable` for values that must survive configuration change and process death ([State and Jetpack Compose](https://developer.android.com/develop/ui/compose/state)).
- Run suspend work tied to a composable in `LaunchedEffect` with the right keys, clean up in `DisposableEffect`, and use `rememberUpdatedState` for a value an effect reads without restarting ([Side-effects](https://developer.android.com/develop/ui/compose/side-effects)).
- Use lifecycle-aware effects (`LifecycleStartEffect`, `LifecycleResumeEffect`) instead of overriding `Activity` callbacks such as `onResume` (strongly recommended).

## 3. Compose performance

Source: [Compose performance best practices](https://developer.android.com/develop/ui/compose/performance/bestpractices) and [Stability](https://developer.android.com/develop/ui/compose/performance/stability).

- Wrap expensive calculations in `remember` so they do not rerun on every recomposition.
- Give lazy list items stable **keys** (and content types), so a moved item is moved instead of every item being recomposed.
- When the input changes more often than the result needs to (for example scroll position → "show button"), use `computedStateOf` (new in [Compose 1.13](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release)); keep `derivedStateOf` for heavy calculations that need caching, and for every such case on an older Compose. Combining two states needs neither, unless the result changes less often than they do.
- Defer state reads to the phase that needs them (lambda modifiers such as `offset { }`), and never write to state that was already read in the same composition (backwards writes).
- Prefer stable, immutable parameter types. Strong skipping is on by default from Kotlin 2.0.20, but allocating new unstable instances on every recomposition still defeats skipping.

## 4. Release readiness

- Target API **36** for Play ([target API requirement](https://developer.android.com/google/play/requirements/target-sdk)). With target 36 on Android 16: edge-to-edge can no longer be opted out of, predictive back system animations are on and `onBackPressed` is no longer called, and orientation, resizability and aspect-ratio restrictions are ignored on displays 600 dp wide or more ([Behavior changes: Android 16](https://developer.android.com/about/versions/16/behavior-changes-16)). Build adaptive layouts and handle insets.
- Enable **R8** in full mode, ship **Baseline and Startup Profiles**, and guard performance with **Macrobenchmark** (all strongly recommended).

## 5. Security and privacy

Source: [Security best practices](https://developer.android.com/guide/practices/security).

- Keep private data in internal storage; mark components and content providers `android:exported="false"` unless other apps must use them.
- Use HTTPS for all production traffic; an endpoint that only offers HTTP is fixed or replaced before the app uses it, because cleartext lets anyone on the network read or change the data.
- Never commit API keys to source control; keep them out of the codebase with a Gradle secrets plugin, use separate keys per environment, and store keys on the device with the Android Keystore. A key compiled into the app can be recovered by decompiling it, so treat it as public and protect the API server side.
- Do not log personal data, and limit logging in production builds; on-device logs are shared.

## 6. Testing

- At minimum: unit tests for ViewModels (including flows) and the data layer, and UI navigation tests in CI; prefer fakes to mocks; assert on a `StateFlow`'s `value` (all strongly recommended, [Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)).
