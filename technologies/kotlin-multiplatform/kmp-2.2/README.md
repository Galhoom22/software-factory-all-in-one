# Kotlin Multiplatform 2.2 — version slice

**Release line:** Kotlin Multiplatform Gradle plugin **2.2.x** — [plugins.gradle.org 2.2.0](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.multiplatform/2.2.0)  
**Docs:** [expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html) · [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)  
**Checked:** 2026-12-05

**Also note:** Newer Kotlin/KMP lines (e.g. 2.4.x with the [`kotlin/`](../../kotlin/README.md) pack) may be the product pin — re-check the compatibility table before coding. When the factory needs a newer baseline slice, add it instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on KMP 2.2.x |
| [`stop-using.md`](stop-using.md) | Removed / anti-patterns — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing KMP code: open this slice **and** re-check JetBrains KMP docs + the compatibility table. The product SRS/ADR owns the Kotlin/KMP and Compose Multiplatform pins.
