# Android WorkManager — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax and defaults live in [`best-practices.md`](best-practices.md) and [`workmanager-2.12/`](workmanager-2.12/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in WorkManager form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | WorkManager shape |
|------|-------------------|
| Names reveal intent | Worker class names state the job (`UploadLogsWorker`); unique work names are stable product keys |
| Functions do one thing | `doWork` orchestrates one unit of work; heavy logic stays in use cases / repositories |
| One source of truth | Unique work name + policy; do not enqueue the same job ad hoc from many call sites |
| Errors are part of the design | Distinguish `failure` (terminal) vs `retry` (transient); set backoff deliberately |
| Campsite rule | Touch only the workers/requests the task needs; cancel obsolete unique work when replacing flows |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| WorkManager for deferrable guaranteed work ([overview](https://developer.android.com/topic/libraries/architecture/workmanager)) | WorkManager for exact-time UX alarms or fire-and-forget UI coroutines |
| `CoroutineWorker` + `work-runtime-ktx` in Kotlin apps ([CoroutineWorker](https://developer.android.com/develop/background-work/background-tasks/persistent/threading/coroutineworker)) | Blocking network on the main thread inside a Worker |
| Constraints + unique work ([define](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work), [manage](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work)) | Blind `enqueue` loops that duplicate jobs |
| `work-testing` for instrumentation / worker tests ([testing](https://developer.android.com/develop/background-work/background-tasks/testing/persistent/integration-testing)) | Untested workers that only “worked on my phone” |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Chaining (`beginWith` / `then`) and unique work are product features of the API — use them when the problem is duplicate scheduling or ordered steps, not as ceremony.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — correct API choice vs AlarmManager/coroutines, unique names for recurring jobs, constraints for network/battery, tests with `work-testing` where workers carry product risk.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read [WorkManager releases](https://developer.android.com/jetpack/androidx/releases/work) this session.
