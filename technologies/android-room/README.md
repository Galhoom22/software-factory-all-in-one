# Android Room — technology pack

**Pinned slice for new work in this pack:** **Room 3.0.3** (`androidx.room3:room3-*:3.0.3`, package `androidx.room3`). Stable line **3.0.x**; the release page also lists **3.1.0-rc01** (2026-12-18) — no 3.1 pre-release (alpha, beta or rc) in production without an ADR. Docs checked **2026-12-05**, releases **2026-12-25**.  
**Official home:** [Save data with Room](https://developer.android.com/training/data-storage/room) · [Room 3.0 releases](https://developer.android.com/jetpack/androidx/releases/room3) · [Migrate Room databases](https://developer.android.com/training/data-storage/room/migrating-db-versions) · [Async DAO queries](https://developer.android.com/training/data-storage/room/async-queries) · [Migrate 2.x → 3.0](https://developer.android.com/training/data-storage/room/migration-2-to-3)

**Context7:** not connected in the session that created this pack; resolve "Room" / "androidx.room3" on first use and record the ID upstream. Prefer `?hl=en` on developer.android.com.

## When to open this pack

- Persisting structured on-device data with **Jetpack Room 3** in a native Android (or KMP) app, together with the [`kotlin/`](../kotlin/README.md) language pack and usually [`android/`](../android/README.md).
- Choosing `@Database` / `@Entity` / `@Dao`, KSP, migrations, and coroutine/Flow query shapes.
- Avoiding main-thread queries, destructive production migrations, and multi-instance DB mistakes.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated developer.android.com URLs (dated) |
| [`best-practices.md`](best-practices.md) | Room 3 defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Room form |
| [`room-3.0/`](room-3.0/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Artifacts are **`androidx.room3:room3-runtime`** + **`room3-compiler`** (KSP). Room 2.x (`androidx.room`) remains a separate line; new work prefers Room 3 unless an ADR pins 2.x.
- Pair with Kotlin (coroutines / Flow). Room 3 requires **KSP** and Kotlin code generation ([releases](https://developer.android.com/jetpack/androidx/releases/room3), [guide](https://developer.android.com/training/data-storage/room)).
- Schema export / Room Gradle Plugin (`androidx.room3`) when you need auto-migrations or migration tests ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)).

## Related

- Language: [`kotlin/`](../kotlin/README.md)
- App shell / Compose: [`android/`](../android/README.md)
- Guaranteed background sync that may write through Room: [`android-workmanager/`](../android-workmanager/README.md)
- Stack selection: [`07-judgment/stack-selection.md`](../../07-judgment/stack-selection.md)
