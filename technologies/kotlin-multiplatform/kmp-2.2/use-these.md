# Kotlin Multiplatform 2.2 — use these

Prefer on KMP plugin **2.2.x** unless the product ADR pins otherwise.

| Prefer | Why / source |
|--------|--------------|
| Shared **business logic** in `commonMain` / `sharedLogic` | Official structure ([recommended structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html)) |
| Native UI per platform by default | Share logic tutorial path; UI sharing is optional |
| `expect` / `actual` in the **same package**, actuals for every required target | Compiler rules ([expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)) |
| Common interfaces + expect factory functions | Simpler than expect classes for ordinary bridges ([same](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)) |
| `androidTarget { … }` | Replaces removed `android` DSL in 2.2.0 ([compatibility](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)) |
| Compose Multiplatform **only with an ADR** | Explicit product choice ([Compose Multiplatform](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-create-first-app.html)) |
