# Kotlin Multiplatform — best practices (modern baseline)

Sources: [expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html), [platform APIs](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-connect-to-apis.html), [recommended structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html), [compatibility](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html).

## 1. Share logic, not UI (default)

- Put UI- and platform-independent business logic in `commonMain` (or a dedicated `sharedLogic` module) ([recommended structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html)).
- Keep **native UI** (Jetpack Compose / SwiftUI / UIKit) unless the product ADR explicitly adopts **Compose Multiplatform** shared UI.

## 2. expect / actual

- Declare `expect` in common code with **no implementation**; provide matching `actual` in every required platform source set, **same package** ([expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)).
- Prefer common interfaces + expect factory functions over expect classes for ordinary cases; expect classes are Beta and need `-Xexpect-actual-classes` when used ([same](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)).

## 3. Plugin 2.2 breaking defaults

- Use `androidTarget { … }` — the old `android` target DSL was **removed** in Kotlin Multiplatform plugin 2.2.0 ([compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)).

## 4. Compose Multiplatform

- Only with a written ADR. Treat shared UI as a product decision, not the KMP default ([Compose Multiplatform](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-create-first-app.html)).
