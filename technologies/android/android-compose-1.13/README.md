# Android with Compose 1.13 — version slice

**Compose:** **1.13** across the core modules, Material 3 **1.5.0**, BOM `androidx.compose:compose-bom:2026.11.01` (2026-11-18) — [release post](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release)  
**Requires:** Kotlin **2.2** or newer and compileSdk **37.1** (same post). compileSdk 37.1 needs AGP **9.3.1** or newer ([AGP and API levels](https://developer.android.com/build/releases/about-agp)), and Kotlin **2.4.21** fully supports AGP up to **9.3.1** ([Kotlin Gradle compatibility](https://kotlinlang.org/docs/gradle-configure-project.html)), so pin **AGP 9.3.1 with Kotlin 2.4.21**. AGP **9.5** is the newest stable ([AGP release notes](https://developer.android.com/build/releases/gradle-plugin)); move to it when a Kotlin release lists it as supported, re-checking both tables.  
**Play minimum:** target API **36** for new apps and updates since 2026-08-31 ([target API requirement](https://developer.android.com/google/play/requirements/target-sdk))  
**Checked:** 2026-12-01

**Also note:** take every Compose library version from the BOM, which maps to stable versions of the Compose libraries ([Compose BOM](https://developer.android.com/develop/ui/compose/bom)); dependencies the BOM does not cover, such as `lifecycle-runtime-compose` and Navigation 3, still need explicit version pins (in the version catalog). When the next Compose line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Compose 1.13 / target API 36 |
| [`stop-using.md`](stop-using.md) | Deprecated / legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Android code: open this slice **and** re-read the Compose release notes and the Play target API page for the product's pins. The product SRS/ADR owns `compileSdk`, `targetSdk`, `minSdk`, the BOM, AGP and Kotlin.
