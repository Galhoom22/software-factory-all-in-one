# Android with Compose 1.13 — stop using these

Sources: [Compose November '26 release](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release), [Architecture recommendations](https://developer.android.com/topic/architecture/recommendations), [Behavior changes: Android 16](https://developer.android.com/about/versions/16/behavior-changes-16).

**Rule for agents:** do not introduce the left column in new code. When touching old code, migrate in the same change if cheap.

| Stop using | Use instead |
|------------|-------------|
| Compose Material 2 (`androidx.compose.material`) | Material 3 |
| Value-based `BasicTextField` / Material 2 `TextField`, `VisualTransformation` | State-based text fields (`TextFieldState`) |
| `constraintlayout-compose` (ConstraintLayout and MotionLayout in Compose, deprecated) | Compose layouts (`Row`, `Column`, `Box`, custom `Layout`) |
| `Modifier.onFocusedBoundsChanged` (now has no effect) | `Modifier.onFocusChanged` to react to focus; for bounds or scrolling into view, the replacement that [Compose 1.13](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release) names |
| Overriding `onBackPressed` or handling `KEYCODE_BACK` | Predictive-back APIs; on Android 16 with target 36 the old path is not called |
| `windowOptOutEdgeToEdgeEnforcement` | Edge-to-edge with insets; the opt-out is disabled for target 36 on Android 16 |
| Locking orientation or resizability for tablets and foldables | Adaptive layouts; the lock is ignored on 600 dp+ displays for target 36 |
| `AndroidViewModel` and `Context` in ViewModels | `ViewModel`; move the dependency to the UI or data layer |
| `collectAsState()` for UI state from a ViewModel | `collectAsStateWithLifecycle()` |
| One-off events sent from the ViewModel to the UI (channels for navigation or snackbars) | Handle the event in the ViewModel and update state |
| Setting individual Compose library versions | The Compose BOM |
| The `kotlin-android` plugin (`org.jetbrains.kotlin.android`) | AGP 9's [built-in Kotlin](https://developer.android.com/build/migrate-to-built-in-kotlin); direct integration is deprecated since Kotlin 2.5.0 |
