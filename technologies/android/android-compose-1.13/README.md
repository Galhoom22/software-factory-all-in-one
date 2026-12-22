# Android with Compose 1.13 — version slice

**Compose:** **1.13** across the core modules, Material 3 **1.5.0**, BOM `androidx.compose:compose-bom:2026.12.00` (maps to **1.13.1**) — [BOM mapping](https://developer.android.com/develop/ui/compose/bom/bom-mapping) · [1.13 release post](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release)  
**Requires:** Kotlin **2.2** or newer and compileSdk **37.1** (release post). compileSdk 37.1 needs AGP **9.3.1** or newer and 37.2 needs **9.4.0** ([AGP and API levels](https://developer.android.com/build/releases/about-agp)), and Kotlin **2.5.0** fully supports AGP up to **9.4.1** and Gradle up to **9.8.1** ([Kotlin Gradle compatibility](https://kotlinlang.org/docs/gradle-configure-project.html)), so pin **AGP 9.4.1 with Kotlin 2.5.0 and Gradle 9.6.0–9.8.1**, on JDK 17 or newer. A product staying on Kotlin 2.4.21 keeps AGP 9.3.1. Use AGP's [built-in Kotlin](https://developer.android.com/build/migrate-to-built-in-kotlin), not the `kotlin-android` plugin. **Declare the Kotlin version yourself:** AGP 9.0–9.5 falls back to Kotlin 2.2.10 when no Kotlin plugin is declared, so put `org.jetbrains.kotlin.plugin.compose` at 2.5.0 in the top-level build file, or `org.jetbrains.kotlin:kotlin-gradle-plugin:2.5.0` on the build classpath. `kotlin-kapt` does not work with built-in Kotlin: use KSP, or `com.android.legacy-kapt` until you can. AGP **9.5** is the newest stable ([AGP release notes](https://developer.android.com/build/releases/gradle-plugin)); move to it when a Kotlin release lists it as supported, re-checking both tables.  
**Play minimum:** target API **36** for new apps and updates since 2026-08-31 ([target API requirement](https://developer.android.com/google/play/requirements/target-sdk))  
**Checked:** 2026-12-22 (versions and Play minimum)

**Also note:** take every Compose library version from the BOM, which maps to stable versions of the Compose libraries ([Compose BOM](https://developer.android.com/develop/ui/compose/bom)); dependencies the BOM does not cover, such as `lifecycle-runtime-compose` and Navigation 3, still need explicit version pins (in the version catalog). When the next Compose line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Compose 1.13 / target API 36 |
| [`stop-using.md`](stop-using.md) | Deprecated / legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Android code: open this slice **and** re-read the Compose release notes and the Play target API page for the product's pins. The product SRS/ADR owns `compileSdk`, `targetSdk`, `minSdk`, the BOM, AGP and Kotlin.
