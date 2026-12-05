# Room 3.0 — common mistakes

## Setup

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Mixing Room 2 and Room 3 packages in one module without a plan | Duplicate types, broken generation | One line per ADR; prefer Room 3 for new work ([2.x → 3.0](https://developer.android.com/training/data-storage/room/migration-2-to-3)) |
| Using KAPT for Room 3 | Unsupported / incomplete generation | Add KSP + `room3-compiler` ([releases](https://developer.android.com/jetpack/androidx/releases/room3)) |
| Skipping schema export when using `@AutoMigration` | Auto-migrations fail at compile or runtime | Room Gradle Plugin `schemaDirectory` or `room.schemaLocation`; commit JSON ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)) |

## Runtime

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Querying Room on the main thread | Crash / blocked UI | `suspend` / `Flow` DAOs ([async queries](https://developer.android.com/training/data-storage/room/async-queries)) |
| New database builder per screen | Memory / lock / consistency bugs | Singleton per process ([guide](https://developer.android.com/training/data-storage/room)) |
| Multi-process writes without invalidation | Stale caches across processes | `enableMultiInstanceInvalidation()` ([guide](https://developer.android.com/training/data-storage/room)) |
| Bumping `@Database(version)` without a migration | `IllegalStateException` or wiped data if destructive fallback is on | Add `@AutoMigration` / `Migration`; test with `room3-testing` ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)) |
| Shipping `fallbackToDestructiveMigration()` to production | User data permanently deleted on schema change | Migrations only for production data paths (same page) |
| UI talking to DAOs directly | Untestable, duplicated logic | Repository in the data layer ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) |
