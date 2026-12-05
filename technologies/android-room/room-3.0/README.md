# Room 3.0 — version slice

**Room:** **3.0.3** — artifacts `androidx.room3:room3-runtime` / `androidx.room3:room3-compiler` (KSP), package `androidx.room3` — [Room 3.0 releases](https://developer.android.com/jetpack/androidx/releases/room3) (stable table checked **2026-12-05**; **3.0.3** released **2026-09-09**; page latest update **2026-11-18** also lists **3.1.0-alpha04**).  
**Guide setup:** same pin on [Save data with Room](https://developer.android.com/training/data-storage/room) (last updated **2026-12-04** UTC).  
**Requires:** Kotlin + **KSP**; coroutine-based DAO APIs ([releases](https://developer.android.com/jetpack/androidx/releases/room3), [2.x → 3.0 migration](https://developer.android.com/training/data-storage/room/migration-2-to-3)).  
**Checked:** 2026-12-05

When a newer **3.0.x** patch or a stable **3.1** ships, bump the pin and dated refs; add a new slice folder only when the major/minor line changes enough to need separate use/stop lists.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Room 3.0.3 |
| [`stop-using.md`](stop-using.md) | Deprecated / legacy — ban in new Room 3 code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Room code: open this slice **and** re-read the [Room 3.0 release notes](https://developer.android.com/jetpack/androidx/releases/room3) for the product's pin. Pair with [`kotlin/`](../../kotlin/README.md). The product SRS/ADR owns whether Room 3 or a legacy Room 2 pin applies.
