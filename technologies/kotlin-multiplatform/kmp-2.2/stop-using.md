# Kotlin Multiplatform 2.2 — stop using these

Everything in [`../kmp-2.5/stop-using.md`](../kmp-2.5/stop-using.md) holds here too, except every row on `androidTarget`, `androidLibrary`, removed or deprecated targets, `swiftExport` and `withJava()`, which describe later versions.

| Stop using | Use instead |
|------------|-------------|
| `android { … }` target DSL in KMP (removed in 2.2.0) | `androidTarget { … }` |
