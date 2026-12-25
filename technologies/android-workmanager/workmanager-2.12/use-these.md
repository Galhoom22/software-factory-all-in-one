# WorkManager 2.12 — use these

Prefer on WorkManager **2.12.0** unless the product ADR pins older.

## Setup

| Prefer | Why / source |
|--------|--------------|
| `androidx.work:work-runtime:2.12.0` | Coroutines support included; the `-ktx` artifact is empty ([releases](https://developer.android.com/jetpack/androidx/releases/work), [getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)) |
| `androidTestImplementation("androidx.work:work-testing:2.12.0")` | Official test helpers ([integration testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)) |

## API surface

| Prefer | Why / source |
|--------|--------------|
| `Worker` or `CoroutineWorker` | Unit of work ([getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started), [CoroutineWorker](https://developer.android.com/develop/background-work/background-tasks/persistent/threading/coroutineworker)) |
| `OneTimeWorkRequest` / `PeriodicWorkRequest` | Schedule shape ([define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| `Constraints.Builder` (network, charging, battery/storage, idle) | Run under good conditions (same page) |
| `Result.success()` / `failure()` / `retry()` | Explicit outcomes ([getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)) |
| `enqueueUniqueWork` / `enqueueUniquePeriodicWork` + policy | Prevent duplicate schedules ([manage work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work)) |
| `setBackoffCriteria` when returning `retry()` | Controlled retries ([define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| `WorkManagerTestInitHelper` + `SynchronousExecutor` / `TestDriver` | Deterministic instrumentation tests ([integration testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)) |
| `TestListenableWorkerBuilder` for `CoroutineWorker` unit tests | Recommended for CoroutineWorker (same page) |
