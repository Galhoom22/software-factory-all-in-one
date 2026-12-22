# Kotlin Multiplatform 2.2 — version slice (previous line)

> New work uses [`kmp-2.5/`](../kmp-2.5/README.md). The Android target advice here is reversed from 2.5 on. Open this slice only for a product still pinned to 2.2.

**Release line:** Kotlin Multiplatform Gradle plugin **2.2.x** — [plugins.gradle.org 2.2.0](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.multiplatform/2.2.0)  
**Docs:** [expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) · [compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)  
**Checked:** 2026-12-05

**Also note:** 2.3 introduced the first deprecation warning for `androidTarget`, and 2.5 made it unconditional; re-check the compatibility table for a product pinned between them.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on KMP 2.2.x |
| [`stop-using.md`](stop-using.md) | Removed / anti-patterns — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing KMP code: open this slice **and** re-check JetBrains KMP docs + the compatibility table. The product SRS/ADR owns the Kotlin/KMP and Compose Multiplatform pins.
