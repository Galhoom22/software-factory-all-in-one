# Kotlin Multiplatform 2.2 — use these

For the KMP plugin **2.2.x**, unless the product ADR pins otherwise. Everything in [`../kmp-2.5/use-these.md`](../kmp-2.5/use-these.md) holds here too, except the Android target, the separate app module, Apple silicon hosts and the SwiftPM import. The Android target is the opposite here:

| Prefer | Why / source |
|--------|--------------|
| `androidTarget { … }` | Replaces removed `android` DSL in 2.2.0 ([compatibility](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)) |
