# Queue job ran before the DB commit

**Date:** YYYY-MM-DD · **Area:** async jobs / actions

## Symptom

A job stayed `queued` or failed with “model not found” even though the HTTP request returned `202` and the row existed afterward in the database.

## Root cause

`dispatch()` ran inside the same database transaction that inserted the job’s target row. With a sync (or very fast) queue, the worker started **before commit**, so the select saw no row.

## Resolution

Keep creates inside the transaction; **dispatch only after commit** (framework `afterCommit` on the job/bus, or dispatch outside the transaction).

## Lesson

Any “insert then queue work that loads that insert” flow needs after-commit dispatch. Applies to embeddings, imports, AI suggestion sets, and mail that references new records.

## Prevention

Jobs that load a row created in the same request are dispatched after commit (the framework's after-commit option on the job or the queue connection). Kit lesson: `software-factory-all-in-one/06-LESSONS.md` ("Dispatch queue work after the DB commit").

## Automated verification

A feature test uses a real queue connection (for example the database driver), runs the create action inside a transaction, and asserts no job is queued before the commit and the job is queued after it; it fails if dispatch moves back inside the transaction. A database queue must be read through that transaction's own connection (or the test uses a non-transactional queue): a second connection cannot see the uncommitted insert, so an early dispatch stays invisible and the test passes after the regression. Confirm the check is real by removing the after-commit dispatch and watching the test fail. A faked queue cannot test this: it records a job the moment it is dispatched, after-commit jobs included (Laravel 12.x `QueueFake::push`, checked 2026-12-03). A synchronous-driver test alone is not enough: the job runs in the same process on the transaction's connection, sees the uncommitted row and passes after the regression.
