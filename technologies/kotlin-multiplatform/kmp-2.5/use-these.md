# Kotlin Multiplatform 2.5 — use these

Prefer on KMP plugin **2.5.x** unless the product ADR pins otherwise.

| Prefer | Why / source |
|--------|--------------|
| Shared **business logic** in `commonMain` / `sharedLogic` | Official structure ([recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)) |
| Native UI per platform by default | Share logic tutorial path; UI sharing is optional |
| `expect` / `actual` in the **same package**, actuals for every required target | Compiler rules ([expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)) |
| Common interfaces + expect factory functions | Simpler than expect classes for ordinary bridges ([same](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)) |
| `com.android.kotlin.multiplatform.library` with `android { … }` | Google's plugin for the Android target; needs AGP 8.12 or newer for the `android` block ([plugin](https://developer.android.com/kotlin/multiplatform/plugin)) |
| The Android app in its own module, depending on the shared module | Required with AGP 9 or newer ([structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)) |
| Apple silicon build hosts with Xcode 27 | Intel Macs are no longer a supported host ([What's new](https://kotlinlang.org/docs/whatsnew25.html)) |
| SwiftPM import for iOS SDKs (Beta), with an ADR | Uses Apple's own package format instead of a hand-written bridge (same page) |
| Compose Multiplatform **only with an ADR** | Explicit product choice ([Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-new-project.html)) |
