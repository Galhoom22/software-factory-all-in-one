# Kotlin Multiplatform 2.5 — version slice

**Release line:** Kotlin Multiplatform Gradle plugin **2.5.0** (same version as Kotlin, 2026-12-02)  
**Supported tools:** Gradle **8.14–9.8.1**, AGP **8.8.2–9.4.1**, Xcode **27.0** — [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)  
**Docs:** [expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) · [What's new in Kotlin 2.5](https://kotlinlang.org/docs/whatsnew25.html) · [Android library plugin](https://developer.android.com/kotlin/multiplatform/plugin)  
**Checked:** 2026-12-22

**Also note:** the Android target changed direction since 2.2. The name `android { }` is back and belongs to Google's plugin; `androidTarget { }` is now the deprecated one. Advice, samples and tutorials written for 2.2 say the opposite. When the next line ships, add a slice instead of editing this one in place. A product still pinned to 2.2 opens [`kmp-2.2/`](../kmp-2.2/README.md).

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on KMP 2.5 |
| [`stop-using.md`](stop-using.md) | Removed / anti-patterns — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Moving from `androidTarget` to `android`

1. Update to AGP 9.0–9.4.1 and a matching Gradle.
2. Move the Android app entry point (activities, manifest, application plugin) into its own module that depends on the shared module. AGP 9 does not allow both in one module.
3. In the shared module, replace `com.android.library` with `com.android.kotlin.multiplatform.library`.
4. Rename `androidTarget { }` to `android { }` and move its SDK settings into that block.
5. Move the sources: `src/main` to `src/androidMain`; `src/test` and `src/androidUnitTest` to `src/androidHostTest`; `src/androidTest` and `src/androidInstrumentedTest` to `src/androidDeviceTest`. Rename the same test source sets in the build file.
6. Switch on what the module uses, because the new plugin leaves it off: `withHostTest { }`, `withDeviceTest { }`, `androidResources { enable = true }`, `withJava()`, all inside the `android { }` block (not on `jvm { }`). It has no build types or flavors, so variant-specific code goes to a separate Android library module.
7. Build and test every target, not only Android, and compare the number of Android tests with the number before the move. Zero tests run also shows green.

Sources: [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html), [recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html), [Android library plugin](https://developer.android.com/kotlin/multiplatform/plugin).

## Agent rule

Before writing KMP code: open this slice **and** re-check JetBrains KMP docs + the compatibility table. The product SRS/ADR owns the Kotlin/KMP and Compose Multiplatform pins.
