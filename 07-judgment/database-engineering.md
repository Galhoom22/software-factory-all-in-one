# Judgment — database engineering (schema, migrations, transactions, indexes)

**When this applies:** a change adds or alters tables, columns, constraints or indexes; writes a migration or a data backfill; adds a write that two requests can race on; or adds a query on a path that grows with data. Read-only copy or UI changes with no data access: mark **N/A**.

Pairs with:

- [`dsa-performance.md`](dsa-performance.md) — name `n` and the query class first; this guide says how to make the database do it well
- [`api-design.md`](api-design.md) § Wire conventions — list pagination and lost-update protection at the HTTP edge
- [`enterprise-system-design.md`](enterprise-system-design.md) — side effects, retries after timeouts
- The pinned [`technologies/`](../technologies/README.md) pack — the ORM's own migration and query idioms

## Problem this prevents

Code that passes every test on a small, single-user database and then fails in production: a migration that locks a large table for minutes, a counter that loses updates when two requests arrive together, a deadlock nobody retries, a list that scans the whole table, a pool that exhausts the database's connections at the first scale-out, and money stored as a float.

## Schema: let the database guard the invariants

| Practice | Pass when |
|----------|-----------|
| **Constraints are the last line** | Every rule the database can express is declared: `NOT NULL`, `UNIQUE`, foreign keys, `CHECK`. Application validation runs first; the constraint still catches the race the application missed. |
| **"Only one" is a unique constraint** | One active subscription, one booking per slot, one email per account: a unique index (a partial one when only some rows count), never a "check then insert" in code. |
| **Index the referencing side of a foreign key** | Joins and cascading deletes stay fast. PostgreSQL does not create this index automatically. |
| **Money is exact** | Integer minor units or a fixed-point decimal column with the currency stored beside it. Never a binary float. |
| **Time is an instant** | Store what has happened as a UTC instant (a time-zone-aware type where the engine has one); convert to local time only for display. An appointment in the future is a promise in local time: store its local date and time with the IANA zone (`Europe/Berlin`, never `+01:00`) and compute the instant from them, because governments change offsets. A birthday or a due date is a plain date without a zone. |
| **Deletion matches the retention rule** | Soft delete only when the product needs undo or audit; personal data still has a hard-delete path for erasure requests. A soft-deleted table that must stay unique needs a partial unique index over live rows. |

## Migrations: every change survives the previous release

1. **Expand, migrate, contract.** Add the new column or table first (nullable; a default only where no old value has to be copied, because a default looks like a filled row). Deploy code that writes both and still reads the **old** one. Once no older instance runs, backfill only rows that are still empty, reading and writing in one statement, so that a value written meanwhile is never replaced by an older one. Then check that no row is missing and that both shapes agree. Only then deploy code that reads the new one, and remove the old shape in a **later** release. Code that reads the new shape before the backfill is done shows every old row as empty. Old code must keep working against the new schema during the deploy.
2. **Know what locks.** Before running DDL on a table that matters, check in the engine's documentation, for the pinned version, whether the statement rewrites the table or holds an exclusive lock. Build indexes on live tables with the engine's non-blocking form (for example PostgreSQL `CREATE INDEX CONCURRENTLY`, which cannot run inside a transaction, so the migration must opt out of the tool's wrapper transaction).
3. **Fail fast instead of queueing.** Set a short lock timeout for the migration session, so a blocked DDL statement gives up instead of stalling every query queued behind it, and retry it at a quieter time. In PostgreSQL a `CREATE INDEX CONCURRENTLY` that failed leaves an `INVALID` index behind, which costs every write, serves no query and may go on enforcing uniqueness: drop it (`DROP INDEX CONCURRENTLY`) before the retry, and check that the finished index is valid ([PostgreSQL, CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html), checked 2026-12-25).
4. **Backfill in batches.** Update a bounded number of rows per transaction, keyed by primary key, resumable and idempotent; never one statement over the whole table in the deploy step.
5. **Write the way back.** Each migration has a tested rollback or a written forward fix. A migration that destroys data (drop, narrowing type, lossy transform) needs a backup point and owner approval ([`company/backend-engineer`](../company/backend-engineer/README.md) proposes, the owner decides).
6. **Name migrations by timestamp, and never edit one that has merged.** Two branches that both create number 42 collide or run in an unintended order; a UTC timestamp to the second makes that unlikely. A database that already ran a file will not run it again, so a correction is a new migration.
7. **Run migrations in CI** against a clean database on every PR, so a migration that only works on one developer's machine fails before merge.

## Transactions and concurrency

| Practice | Pass when |
|----------|-----------|
| **Short transactions** | A transaction covers one consistent change and nothing else: no HTTP calls, AI calls, emails or user waits inside it. Side effects dispatch after commit. |
| **Know the default isolation** | PostgreSQL, SQL Server and Oracle default to Read Committed; MySQL InnoDB defaults to Repeatable Read. Name the level a racy path relies on instead of assuming "transactions make it safe." |
| **No lost updates** | A read-modify-write that two requests can run at once uses one of: an atomic update (`UPDATE … SET stock = stock - 1 WHERE id = ? AND stock > 0`, then check the affected row count), a row lock (`SELECT … FOR UPDATE`), an optimistic version column checked in the `WHERE` clause, or a unique constraint. Prove it with a test that runs the two writes concurrently or simulates the interleaving. |
| **Consistent lock order** | Code that locks several rows locks them in one order (for example by primary key), so two transactions cannot wait on each other. |
| **Retry what the database tells you to** | Deadlocks and serialization failures (SQLSTATE `40P01`, `40001`) are retried for the whole transaction, a bounded number of times, and only when the transaction's side effects are idempotent. |

## Queries and indexes

- **Index for the query you run.** A composite index serves equality columns first, then the range or sort column; it is used from its leftmost column. An index that also holds the selected columns (covering) avoids reading the table.
- **Read the plan on realistic data.** Check the plan of every new query on a hot path against a dataset of production-like size; a plan from ten rows proves nothing. `EXPLAIN ANALYZE` executes the statement, so wrap writes in a transaction you roll back.
- **Every list is bounded.** No unpaginated list endpoint and no unbounded `SELECT *`; deep lists use keyset pagination ([`api-design.md`](api-design.md) § Wire conventions).
- **Know the SQL your ORM sends.** Eager-load relations a loop will touch (no N+1), and drop to a query builder or SQL for reports and hot paths the ORM expresses badly.
- **Watch the slow-query log** (or the engine's statement statistics) after launch, and treat a new entry on a hot path as a defect.

## Connections

Size the pool end to end: `instances × worker processes × pool size per process` stays below the database's connection limit minus headroom for migrations, admin and replicas. Autoscaling and serverless functions multiply the left side; put a pooler (PgBouncer, a managed proxy or the platform's equivalent) in front when the arithmetic does not fit, and check that the pooler's mode supports what the driver uses (session state, prepared statements, advisory locks).

## Professional bar (checklist)

Before Done on a Story that touches the data layer:

- [ ] Invariants are declared as constraints; "only one" rules are unique indexes
- [ ] The migration is expand-first, backward compatible with the running release, lock impact checked, rollback or forward fix written
- [ ] Backfills are batched, resumable and idempotent
- [ ] Racy writes use an atomic update, lock, version check or unique constraint, with a concurrency test
- [ ] Transactions hold no external calls; side effects run after commit
- [ ] New hot-path queries have an index and a plan checked on realistic data; lists are paginated
- [ ] Pool arithmetic fits the database limit at the planned instance count

## Day workflow hook

When must-finish touches schema, migrations or concurrent writes: open this file with the backend `TESTING.md`, apply the bar before writing the migration, and cite the evidence (plan output, concurrency test, rollback note) in the day summary, or **N/A — no data-layer change**.

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Check for a duplicate in code, then insert | Declare a unique constraint and handle the violation |
| Rename or drop a column in the same release as the code change | Expand, migrate, contract across releases |
| Hold a transaction open across a partner or AI call | Commit, then call; reconcile with an outbox or job if both must happen |
| Store money as `float` / `double` | Integer minor units or fixed-point decimal plus currency |
| Trust a query plan from a seed of ten rows | Check it on production-sized fictional data |
| Raise the pool size until errors stop | Do the connection arithmetic; add a pooler |

## Related

- Application **settings** between environments (not DDL): [`config-migration.md`](config-migration.md)

## Sources (checked 2026-11-30)

- PostgreSQL documentation — [Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html), [`CREATE INDEX` — building indexes concurrently](https://www.postgresql.org/docs/current/sql-createindex.html), [Using `EXPLAIN`](https://www.postgresql.org/docs/current/using-explain.html), [Error codes](https://www.postgresql.org/docs/current/errcodes-appendix.html).
- MySQL documentation — [InnoDB transaction isolation levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html).
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017), ch. 7 — weak isolation, lost updates, write skew.
- roadmap.sh [SQL](https://roadmap.sh/sql), [PostgreSQL](https://roadmap.sh/postgresql-dba) and [Backend Performance](https://roadmap.sh/backend-performance-best-practices) roadmaps — topic map only.
