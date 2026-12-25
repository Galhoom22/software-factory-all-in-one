# Kotlin Multiplatform 2.5 — stop using these

Sources: [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html), [expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html), [recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| `androidTarget { … }` (deprecated for every AGP version since 2.5.0) | `android { … }` from `com.android.kotlin.multiplatform.library` |
| `androidLibrary { … }` (deprecated since AGP 9.1) | `android { … }` |
| `com.android.application` inside a multiplatform module | A separate Android app module |
| `macosX64`, `tvosX64`, `watchosX64`, `watchosArm32` targets (errors in 2.5) | The arm64 targets |
| `androidNative*` targets (deprecated in 2.5) | Plan a move; removal is expected during 2.5–2.6 |
| `swiftExport { }` | `export { swift { } }` (Swift export is Beta) |
| `expect` declarations that include implementations | Empty expect + platform actuals |
| expect/actual in different packages | Same package on every side |
| expect classes for simple bridges | Interfaces + expect factories (classes are Beta) |
| Shared Compose Multiplatform UI without an ADR | Shared logic + native UI |
| `jvm { withJava() }` (phased out on the `jvm` target) | Plain `jvm()`: its Java source sets exist by default since 2.1.20. Move Java files from `src/main/java` and `src/test/java` to `src/jvmMain/java` and `src/jvmTest/java`, or they are left out ([compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)) |
| Target presets APIs (removed since 2.2) | Target DSL functions (`jvm()`, `iosSimulatorArm64()`, …) |
