# Kotlin Multiplatform 2.2 — stop using these

Sources: [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html), [expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html), [recommended structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| `android { … }` target DSL in KMP (removed in 2.2.0) | `androidTarget { … }` |
| `expect` declarations that include implementations | Empty expect + platform actuals |
| expect/actual in different packages | Same package on every side |
| expect classes for simple bridges | Interfaces + expect factories (classes are Beta) |
| Shared Compose Multiplatform UI without an ADR | Shared logic + native UI |
| Target presets APIs (removed in 2.2) | Target DSL functions (`jvm()`, `iosSimulatorArm64()`, …) |
