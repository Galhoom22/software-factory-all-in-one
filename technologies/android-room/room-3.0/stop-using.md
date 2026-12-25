# Room 3.0 — stop using these

Sources: [Room 3.0 releases](https://developer.android.com/jetpack/androidx/releases/room3), [Migrate 2.x → 3.0](https://developer.android.com/training/data-storage/room/migration-2-to-3), [Migrate your Room database](https://developer.android.com/training/data-storage/room/migrating-db-versions), [Async DAO queries](https://developer.android.com/training/data-storage/room/async-queries).

**Rule for agents:** do not introduce the left column in new Room 3 code. When touching old Room 2 code, migrate toward Room 3 only with an ADR and the official migration guide.

| Stop using | Use instead |
|------------|-------------|
| `androidx.room:*` artifacts / `import androidx.room.*` for new work | `androidx.room3:*` / `androidx.room3.*` |
| KAPT or Java `annotationProcessor` for Room 3 | **KSP** (`room3-compiler`) |
| SupportSQLite-centric APIs without `room3-sqlite-wrapper` | Room 3 SQLiteDriver path ([releases](https://developer.android.com/jetpack/androidx/releases/room3)) |
| Blocking / main-thread DAO calls | `suspend` / `Flow` (or registered async converters) |
| `fallbackToDestructiveMigration()` in production that must keep data | Real auto/manual migrations + tests ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)) |
| Multiple `RoomDatabase` instances for the same file in one process | One singleton per process ([guide](https://developer.android.com/training/data-storage/room)) |
| Multi-process app without `enableMultiInstanceInvalidation()` | Enable multi-instance invalidation ([guide](https://developer.android.com/training/data-storage/room)) |
| Any Room 3.1 pre-release (alpha, beta, rc) in production without ADR | Stay on stable **3.0.3** until 3.1 is stable and pinned |
