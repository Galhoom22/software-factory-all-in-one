# Android Room — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax and defaults live in [`best-practices.md`](best-practices.md) and [`room-3.0/`](room-3.0/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in Room form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Room shape |
|------|------------|
| Names reveal intent | Entity names match tables; DAO methods read as queries (`loadUserById`, `insertAll`) |
| Functions do one thing | Thin DAOs; business rules in repositories / use cases, not in `@Query` strings alone |
| One source of truth | Schema version + exported JSON; entities are the compile-time schema |
| Errors are part of the design | Missing migration fails loudly; never hide data loss behind silent destructive fallback in production |
| Campsite rule | Touch only the entities/DAOs/migrations the task needs; leave schema export current |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Room behind a repository in the data layer ([Architecture recommendations](https://developer.android.com/topic/architecture/recommendations)) | ViewModels or composables calling DAOs directly |
| `suspend` / `Flow` DAO APIs ([async queries](https://developer.android.com/training/data-storage/room/async-queries)) | Blocking calls on the main thread |
| Singleton DB per process; multi-process invalidation when needed ([guide](https://developer.android.com/training/data-storage/room)) | New `Room.databaseBuilder` per feature |
| Explicit migrations + schema export ([migrating versions](https://developer.android.com/training/data-storage/room/migrating-db-versions)) | Production `fallbackToDestructiveMigration` |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Singleton for the database instance is an official guidance case ([guide](https://developer.android.com/training/data-storage/room)); do not invent repositories-of-repositories or extra ORMs around Room.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — KSP + `androidx.room3`, no main-thread DB, migrations for version bumps, schema files committed when auto-migrating.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read [Room 3.0 releases](https://developer.android.com/jetpack/androidx/releases/room3) this session.
