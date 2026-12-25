# WorkManager 2.12 — common mistakes

## Wrong tool

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Using WorkManager for “fire at 9:00 sharp” reminders | Work is batched / deferred; not exact | AlarmManager for exact alarms ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)) |
| Using WorkManager for every `viewModelScope.launch` | Overhead and persistence nobody asked for | Coroutines for in-process async (same page) |

## Scheduling

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Enqueuing the same periodic job on every cold start without uniqueness | Duplicate workers | `enqueueUniquePeriodicWork` + `KEEP`, or `UPDATE` when the request itself changed (a run that is going on keeps the old constraints, the next one has the new ones); `REPLACE` is deprecated, and restarting on purpose is `CANCEL_AND_REENQUEUE` ([policies](https://developer.android.com/reference/androidx/work/ExistingPeriodicWorkPolicy), [manage work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work)) |
| Periodic period under 15 minutes | Request rejected or silently floored | Respect `MIN_PERIODIC_INTERVAL_MILLIS` ([define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| Ignoring constraints for network uploads | Runs on metered / low battery poorly | `Constraints` + `NetworkType` (same page) |
| Always `Result.failure()` on transient errors | No retry | `Result.retry()` + backoff criteria ([getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started), [define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| Always `Result.retry()` on permanent errors | Infinite backoff loop | `Result.failure()` for terminal cases |

## Implementation / tests

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Blocking I/O on `Dispatchers.Default` in `CoroutineWorker` | Contends with CPU work | `withContext(Dispatchers.IO)` ([CoroutineWorker](https://developer.android.com/develop/background-work/background-tasks/persistent/threading/coroutineworker)) |
| Expedited work without `getForegroundInfo` on older platforms | Crashes when a foreground service notification is required | Implement foreground info APIs ([define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| No `work-testing` for critical workers | Regressions only show on devices | `WorkManagerTestInitHelper` / `TestListenableWorkerBuilder` ([integration testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)) |
| Pinning below API 24 with WorkManager 2.12 | Dependency / minSdk mismatch | 2.12.0 requires `minSdk` 24 ([releases](https://developer.android.com/jetpack/androidx/releases/work)) |
