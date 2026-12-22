# Android (Jetpack Compose) — technology pack

**Pinned slice for new work in this pack:** **Jetpack Compose 1.13** via BOM **2026.12.00** (Compose 1.13.1; needs Kotlin 2.2 or newer and compileSdk 37.1 — [Compose November '26 release](https://developer.android.com/blog/posts/jetpack-compose-november-2026-release)), Android Gradle Plugin **9.4.1** with Kotlin **2.5.0** and Gradle **9.6.0 or newer, up to 9.8.1** (compileSdk 37.1 needs AGP 9.3.1 or newer and 37.2 needs 9.4.0 — [AGP and API levels](https://developer.android.com/build/releases/about-agp); Kotlin 2.5.0 fully supports AGP up to 9.4.1 — [Kotlin Gradle compatibility](https://kotlinlang.org/docs/gradle-configure-project.html); AGP 9.5 is newer but outside Kotlin's supported range until a newer Kotlin release covers it), and a **target API of 36** or higher, which Google Play has required for new apps and updates since 2026-08-31 ([target API requirement](https://developer.android.com/google/play/requirements/target-sdk)). BOM, AGP, Kotlin and Play pages checked **2026-12-22**; other docs **2026-12-01**.  
**Official home:** [Guide to app architecture](https://developer.android.com/topic/architecture) · [Architecture recommendations](https://developer.android.com/topic/architecture/recommendations) · [Jetpack Compose](https://developer.android.com/develop/ui/compose) · [Behavior changes: Android 16](https://developer.android.com/about/versions/16/behavior-changes-16) · [Security best practices](https://developer.android.com/guide/practices/security)

**Context7:** not connected in the session that created this pack; resolve "Jetpack Compose" / "Android" on first use and record the ID upstream. developer.android.com localises by request language — read it with `?hl=en` so quotes match the English source.

## When to open this pack

- Building or reviewing a **native Android app** with Jetpack Compose, together with the [`kotlin/`](../kotlin/README.md) language pack.
- Choosing the recommended architecture (data and UI layers, ViewModels, unidirectional data flow) and current Compose APIs.
- Preparing a release for Google Play: target API, edge-to-edge, predictive back, large screens, R8, API keys.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated developer.android.com URLs (dated) |
| [`best-practices.md`](best-practices.md) | Architecture, Compose and release defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Android form |
| [`android-compose-1.13/`](android-compose-1.13/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **Four separate pins:** `compileSdk` (APIs you can call), `targetSdk` (behaviours you opt into; Play sets the minimum), `minSdk` (oldest device), and the Compose BOM. Raising `targetSdk` turns on new behaviours, so it is a tested change, not a one-line bump.
- The Kotlin compiler range for AGP lives in the [`kotlin/`](../kotlin/README.md) pack; satisfy both the Kotlin and AGP tables.
- Do not rewrite a working View-based app to Compose without an ADR; Compose and Views interoperate.

## Related

- Language: [`kotlin/`](../kotlin/README.md)
- Shared multiplatform logic: [`kotlin-multiplatform/`](../kotlin-multiplatform/README.md)
- Local database: [`android-room/`](../android-room/README.md) (Room 3.0.x)
- Guaranteed background work: [`android-workmanager/`](../android-workmanager/README.md) (WorkManager 2.12)
- Mobile delivery and stores: [`09-CI-CD.md`](../../09-CI-CD.md)
- Security red lines: the product's `SECURITY.md` and [`code-quality/secure-coding/`](../../code-quality/secure-coding/README.md)
- Mobile release pipeline (Play App Signing, AAB, Play Console tracks): [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
