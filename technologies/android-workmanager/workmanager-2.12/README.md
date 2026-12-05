# WorkManager 2.12 — version slice

**WorkManager:** **2.12.0** — artifacts `androidx.work:work-runtime` / `work-runtime-ktx` / `work-testing` (and optional `work-multiprocess`, `work-rxjava2`, experimental `work-analytics`) — [releases](https://developer.android.com/jetpack/androidx/releases/work) (stable **2.12.0**, latest update **2026-09-23**; `minSdk` **24**; `compileSdk` **33+**).  
**Guide setup:** [Getting started](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started) pins the same version string.  
**Checked:** 2026-12-05

When a newer **2.12.x** patch or **2.13** stable ships, bump the pin and dated refs; add a new slice folder when the line changes enough to need separate use/stop lists.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on WorkManager 2.12.0 |
| [`stop-using.md`](stop-using.md) | Deprecated / wrong-tool — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing WorkManager code: open this slice **and** re-read the [WorkManager release notes](https://developer.android.com/jetpack/androidx/releases/work) for the product's pin. Pair with [`kotlin/`](../../kotlin/README.md). Confirm the job is **deferrable guaranteed work**, not an exact alarm or in-process coroutine ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)).
