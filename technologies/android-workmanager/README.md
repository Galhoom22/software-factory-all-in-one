# Android WorkManager — technology pack

**Pinned slice for new work in this pack:** **WorkManager 2.12.0** (`androidx.work:work-*:2.12.0`). Docs checked **2026-12-05**.  
**Official home:** [Task scheduling / WorkManager](https://developer.android.com/topic/libraries/architecture/workmanager) · [WorkManager releases](https://developer.android.com/jetpack/androidx/releases/work) · [Getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started) · [Define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) · [Manage work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work) · [Integration testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)

**Context7:** not connected in the session that created this pack; resolve "WorkManager" / "androidx.work" on first use and record the ID upstream. Prefer `?hl=en` on developer.android.com.

## When to open this pack

- Scheduling **deferrable, guaranteed** background work that must survive process death and reboots (sync, upload, cleanup), together with [`kotlin/`](../kotlin/README.md) and usually [`android/`](../android/README.md).
- Choosing `Worker` / `CoroutineWorker`, `OneTimeWorkRequest` / `PeriodicWorkRequest`, constraints, unique work, and `Result` outcomes.
- Choosing **not** to use WorkManager for exact-alarm UX or short-lived in-process work.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated developer.android.com URLs (dated) |
| [`best-practices.md`](best-practices.md) | WorkManager defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in WorkManager form |
| [`workmanager-2.12/`](workmanager-2.12/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Kotlin and Java apps depend on **`androidx.work:work-runtime:2.12.0`**, which holds `CoroutineWorker`; `work-runtime-ktx` has been empty since 2.9.0. Tests: **`androidx.work:work-testing`** ([releases](https://developer.android.com/jetpack/androidx/releases/work), [getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)).
- WorkManager **2.12.0** raises `minSdk` to **API 24** and needs `compileSdk` **33+** ([releases](https://developer.android.com/jetpack/androidx/releases/work)).
- Exact alarms / calendar-style UX → **AlarmManager**, not WorkManager ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)).

## Related

- Language: [`kotlin/`](../kotlin/README.md)
- App shell / Compose: [`android/`](../android/README.md)
- Local persistence often paired with sync workers: [`android-room/`](../android-room/README.md)
- Stack selection: [`07-judgment/stack-selection.md`](../../07-judgment/stack-selection.md)
