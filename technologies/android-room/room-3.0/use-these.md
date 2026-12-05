# Room 3.0 — use these

Prefer on Room **3.0.3** unless the product ADR pins older Room 2.x.

## Setup and API surface

| Prefer | Why / source |
|--------|--------------|
| `androidx.room3:room3-runtime:3.0.3` + `ksp("…:room3-compiler:3.0.3")` | Current stable Room 3 line ([releases](https://developer.android.com/jetpack/androidx/releases/room3), [guide](https://developer.android.com/training/data-storage/room)) |
| Package `androidx.room3` | Room 3 home; separate from Room 2 `androidx.room` ([2.x → 3.0](https://developer.android.com/training/data-storage/room/migration-2-to-3)) |
| `@Database` + `@Entity` + `@Dao` | Primary components ([guide](https://developer.android.com/training/data-storage/room)) |
| KSP for the compiler | Required for Room 3 ([releases](https://developer.android.com/jetpack/androidx/releases/room3)) |
| Room Gradle Plugin `androidx.room3` + `schemaDirectory` when exporting schemas | Reproducible schema export for auto-migrations ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions), [releases](https://developer.android.com/jetpack/androidx/releases/room3)) |

## Runtime shape

| Prefer | Why / source |
|--------|--------------|
| `suspend` one-shot DAO methods; `Flow` for observable reads | Async APIs; no main-thread queries ([async queries](https://developer.android.com/training/data-storage/room/async-queries)) |
| Singleton `RoomDatabase` per process | Official guidance ([guide](https://developer.android.com/training/data-storage/room)) |
| `enableMultiInstanceInvalidation()` for multi-process | Cross-process invalidation ([guide](https://developer.android.com/training/data-storage/room)) |
| `setDriver(AndroidSQLiteDriver())` (or the driver your target needs) on the builder | Current Android sample path ([guide](https://developer.android.com/training/data-storage/room)) |
| `@AutoMigration` / manual `Migration` + tests via `room3-testing` | Preserve user data ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)) |
| Repositories over DAOs at the UI boundary | Architecture layering ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) |
