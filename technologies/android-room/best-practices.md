# Android Room — best practices (modern baseline)

Defaults for agents writing **Room 3** under this pack, with [`kotlin/`](../kotlin/README.md). Version notes live in [`room-3.0/`](room-3.0/README.md).

## 1. Components

Sources: [Save data with Room](https://developer.android.com/training/data-storage/room), [Room 3.0 releases](https://developer.android.com/jetpack/androidx/releases/room3).

- Use the three Room pieces: **`@Entity`** tables, **`@Dao`** accessors, and an abstract **`@Database`** class that extends `RoomDatabase` and exposes DAOs.
- Pin **`androidx.room3:room3-runtime:3.0.3`** and process with **`ksp("androidx.room3:room3-compiler:3.0.3")`**. Room 3 requires **KSP** (no KAPT / Java annotationProcessor path for new Room 3 work).
- Import **`androidx.room3.*`**, not `androidx.room.*`.

## 2. Threading and queries

Source: [Async DAO queries](https://developer.android.com/training/data-storage/room/async-queries), [guide](https://developer.android.com/training/data-storage/room).

- Room does **not** allow database access on the main thread. One-shot DAO APIs are **`suspend`**; observable reads return **`Flow`** (or registered converters for Rx / LiveData).
- Prefer Kotlin coroutines / Flow in the data layer; keep repositories between UI and DAOs ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)).

## 3. Database instances

Source: [Save data with Room](https://developer.android.com/training/data-storage/room).

- **One `RoomDatabase` instance per process** (singleton). Building Room is expensive; do not open a new builder per screen.
- Multi-process apps: call **`enableMultiInstanceInvalidation()`** on the builder so invalidation propagates across process instances of the same file.
- On Android, set a driver (e.g. **`AndroidSQLiteDriver()`**) via `setDriver` as shown in the current guide.

## 4. Migrations

Source: [Migrate your Room database](https://developer.android.com/training/data-storage/room/migrating-db-versions).

- Ship **tested** auto-migrations (`@AutoMigration`) and/or manual `Migration` paths; export schemas (Room Gradle Plugin `schemaDirectory` or `room.schemaLocation`) into version control.
- Do **not** use `fallbackToDestructiveMigration()` (or destructive variants) in **production** builds that must keep user data — those APIs permanently delete table data when a path is missing. Prefer real migrations; reserve destructive fallbacks for debug-only or ADR-approved wipe scenarios.

## 5. Testing

- Use **`androidx.room3:room3-testing`** and `MigrationTestHelper` for migration tests ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)).
