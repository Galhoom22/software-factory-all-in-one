# Kotlin Multiplatform — best practices (modern baseline)

Sources: [expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html), [platform APIs](https://kotlinlang.org/docs/multiplatform/multiplatform-connect-to-apis.html), [recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html), [compatibility](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html).

## 1. Share logic, not UI (default)

- Put UI- and platform-independent business logic in `commonMain` (or a dedicated `sharedLogic` module) ([recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)).
- Keep **native UI** (Jetpack Compose / SwiftUI / UIKit) unless the product ADR explicitly adopts **Compose Multiplatform** shared UI.

## 2. expect / actual

- Declare `expect` in common code with **no implementation**; provide matching `actual` in every required platform source set, **same package** ([expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)).
- Prefer common interfaces + expect factory functions over expect classes for ordinary cases; expect classes are Beta and need `-Xexpect-actual-classes` when used ([same](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)).

## 3. Android target

- On the current line use Google's `com.android.kotlin.multiplatform.library` plugin with `android { … }`. `androidTarget { … }` is deprecated for every AGP version since 2.5.0 ([compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html), [plugin](https://developer.android.com/kotlin/multiplatform/plugin)).
- Only a product still pinned to 2.2 needs the opposite: there the old `android` block was removed and `androidTarget` replaced it ([`kmp-2.2/`](kmp-2.2/README.md)).
- With AGP 9 or newer, keep the Android app entry point in its own module ([structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)).

## 4. Compose Multiplatform

- Only with a written ADR. Treat shared UI as a product decision, not the KMP default ([Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-new-project.html)).

## 5. Starting or migrating

[Get started](https://kotlinlang.org/docs/multiplatform/get-started.html) and linked guidance checked 2026-12-19. Apply these steps across versions. Section 3 depends on the pinned line.

1. **Choose a boundary.** For an existing app, capture its behavior in tests and extract one independent capability first. For a new app, compare sharing data access alone, business logic with native screens, or UI with Compose Multiplatform. Record why, the native escape path and [mobile acceptance tests](../../07-judgment/mobile-release.md).
2. **Build every target early.** Pin a compatible combination of Kotlin plugin, Gradle, Android Gradle plugin and Xcode from the [compatibility table](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html). Record host and SDK versions. Launch the minimal app per target before adding dependencies.
3. **Check dependency placement.** A library in a [source set](https://kotlinlang.org/docs/multiplatform/multiplatform-discover-project.html) must support all its targets. Put shared Apple behavior in an appropriate intermediate set. Keep platform-only calls behind narrow interfaces.
4. **Prove behavior twice.** Put business invariants in [commonTest](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html). Run them on each required target, then exercise real platform adapters and UI. Compare migrated behavior with the original before removing the previous implementation.
