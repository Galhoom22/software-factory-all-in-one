# Android (Jetpack Compose) — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax and defaults live in [`best-practices.md`](best-practices.md) and [`android-compose-1.13/`](android-compose-1.13/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in Android form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and the naming section of the [Architecture recommendations](https://developer.android.com/topic/architecture/recommendations).

| Rule | Android shape |
|------|---------------|
| Names reveal intent | Verb phrases for methods (`makePayment()`), noun phrases for properties, `get{Model}Stream()` for flows, meaningful implementation names (`OfflineFirstNewsRepository`, `Default…` only as a last resort) |
| Functions do one thing | Small composables; one screen composable that takes state and lambdas, with stateless children |
| One source of truth | State hoisted to one owner; the ViewModel's `uiState` for screen state |
| Errors are part of the design | Loading, empty, error and content states in `uiState`; failures reach the user |
| Campsite rule | Touch only what the task needs; leave it clearer |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Data layer with repositories; UI layer with Compose; domain layer only when earned | Composables or ViewModels calling Room, Retrofit or DataStore directly |
| Feature modules (a feature's screens and ViewModels) that depend on data modules (repositories, data sources, models) ([Common modularization patterns](https://developer.android.com/topic/modularization/patterns)) | One `app` module holding every screen and data source |
| Constructor injection (Hilt or manual) | Service locators and singletons with mutable state |
| One activity, Navigation 3 | An activity per screen |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The recommended architecture already defines repositories, state holders and UDF; add a pattern only when a real problem needs it, not a use case per repository call.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — recommended architecture followed, `collectAsStateWithLifecycle` used, no lifecycle types in ViewModels, lint clean.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the Compose release notes and the [target API requirement](https://developer.android.com/google/play/requirements/target-sdk) this session.
