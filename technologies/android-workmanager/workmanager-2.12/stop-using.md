# WorkManager 2.12 — stop using these

Sources: [Task scheduling](https://developer.android.com/topic/libraries/architecture/workmanager), [Define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work), [Managing work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work), [releases](https://developer.android.com/jetpack/androidx/releases/work).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| WorkManager for exact-time alarms / calendar-style UX | **AlarmManager** (exact alarms wake from Doze; WorkManager is for deferrable reliable work) ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)) |
| WorkManager for UI-scoped async that may die with the process | Kotlin **coroutines** (same page) |
| `FirebaseJobDispatcher` / `GcmNetworkManager` | WorkManager ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)) |
| Repeated plain `enqueue()` of the same recurring job | Unique work / unique periodic work ([manage work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work)) |
| Periodic intervals under 15 minutes | Minimum period is 15 minutes ([define work](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)) |
| Assuming immediate / exact clock execution | Constraints + system batching; initial delay is a minimum, not a wall-clock guarantee (same page) |
| Shipping workers without `work-testing` coverage when the job owns data integrity | `work-testing` + `TestDriver` / worker builders ([integration testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)) |
