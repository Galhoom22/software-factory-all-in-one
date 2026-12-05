# Android WorkManager — best practices (modern baseline)

Defaults for agents writing **WorkManager 2.12** under this pack, with [`kotlin/`](../kotlin/README.md). Version notes live in [`workmanager-2.12/`](workmanager-2.12/README.md).

## 1. When WorkManager is the right tool

Sources: [Task scheduling](https://developer.android.com/topic/libraries/architecture/workmanager), [background processing](https://developer.android.com/guide/background).

- Use WorkManager for **deferrable work that must run reliably** even if the user leaves the screen, the app process dies, or the device reboots (uploads, sync, analytics batches).
- Do **not** use it for exact-alarm UX (calendar reminders) — prefer **AlarmManager** for precise alarms. Do not use it for short in-process async that can die with the process — prefer **coroutines**.

## 2. Workers and results

Sources: [Getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started), [CoroutineWorker](https://developer.android.com/develop/background-work/background-tasks/persistent/threading/coroutineworker).

- Define work with **`Worker`** (`doWork()` on WorkManager’s background executor) or, for Kotlin, **`CoroutineWorker`** (suspending `doWork()`, default `Dispatchers.Default`; use `Dispatchers.IO` for I/O).
- Return **`Result.success()`**, **`Result.failure()`**, or **`Result.retry()`** (retry follows backoff policy).

## 3. Requests, constraints, uniqueness

Sources: [Define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work), [Managing work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work).

- Schedule with **`OneTimeWorkRequest`** or **`PeriodicWorkRequest`** (minimum period **15 minutes**).
- Attach **`Constraints`** (network type, charging, battery/storage not low, device idle) so work runs under good conditions.
- Avoid duplicate enqueues with **`enqueueUniqueWork`** / **`enqueueUniquePeriodicWork`** and an explicit `ExistingWorkPolicy` / `ExistingPeriodicWorkPolicy`.

## 4. Testing

Source: [Integration tests](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing).

- Add **`androidx.work:work-testing`** (`androidTestImplementation`). Initialize with **`WorkManagerTestInitHelper`** and a **`SynchronousExecutor`**; use **`TestDriver`** for constraints / delays / periodic ticks. Prefer **`TestListenableWorkerBuilder`** for unit-testing `CoroutineWorker` logic.
