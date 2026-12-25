# Android with Compose 1.13 — common mistakes

## Architecture

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Composables or ViewModels reading the database or network directly | Logic duplicated, untestable, inconsistent data | Repositories in the data layer ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) |
| Holding an `Activity` or `Context` in a ViewModel | Leaks and crashes after configuration change | Keep ViewModels lifecycle-independent (same page) |
| ViewModels inside reusable components | Wrong scoping, components that cannot be reused | Screen-level ViewModels; plain state holders below (same page) |
| Collecting flows without lifecycle awareness | Work continues in the background, wasting battery | `collectAsStateWithLifecycle()` (same page) |

## Compose

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Expensive work directly in a composable | Runs on every recomposition | `remember` it, or move it to the ViewModel ([performance best practices](https://developer.android.com/develop/ui/compose/performance/bestpractices)) |
| Lazy list items without keys | Moving one item recomposes every item | `key = { it.id }` (same page) |
| `derivedStateOf` to combine two states | Pure overhead | Plain computation; `computedStateOf` when the input changes more often than the output, `derivedStateOf` when the calculation is heavy ([Compose 1.13](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release), [Side-effects](https://developer.android.com/develop/ui/compose/side-effects)) |
| Reading fast-changing state (scroll) high in the tree | Large parts of the UI recompose every frame | Defer the read with lambda modifiers ([performance best practices](https://developer.android.com/develop/ui/compose/performance/bestpractices)) |
| Writing to state after reading it in the same composition | Infinite recomposition | Avoid backwards writes (same page) |
| `remember` for state that must survive rotation or process death | The user loses input | `rememberSaveable` ([State](https://developer.android.com/develop/ui/compose/state)) |
| Effects with the wrong keys | Effects that never restart, or restart on every recomposition | Key on the values the effect depends on; `rememberUpdatedState` for the rest ([Side-effects](https://developer.android.com/develop/ui/compose/side-effects)) |

## Release and security

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Bumping AGP to the newest release without checking the Kotlin table | Deprecation warnings or features that do not work, because the Kotlin Gradle plugin does not fully support that AGP | Keep AGP inside both the [minimum AGP per API level](https://developer.android.com/build/releases/about-agp) and the [Kotlin compatibility](https://kotlinlang.org/docs/gradle-configure-project.html) tables |
| Raising `targetSdk` to 36 without testing | Edge-to-edge overlaps, broken back handling, stretched tablet layouts | Work through [Behavior changes: Android 16](https://developer.android.com/about/versions/16/behavior-changes-16) before the bump |
| Missing the Play target API deadline | New apps and updates are refused | Track the [target API requirement](https://developer.android.com/google/play/requirements/target-sdk) |
| API keys committed to the repository or trusted in the APK | Leaked keys, abuse and bills | Secrets plugin, per-environment keys, server-side protection ([Security best practices](https://developer.android.com/guide/practices/security)) |
| Exported components or providers by default | Other apps read or trigger them | `android:exported="false"` unless needed (same page) |
| Logging personal data | Other apps with log access can read it | No PII in logs; minimal logging in release builds (same page) |
