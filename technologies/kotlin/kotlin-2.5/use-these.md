# Kotlin 2.5 — use these

Prefer on **Kotlin 2.5.x** unless the product ADR pins older.

## Prefer for greenfield

| Prefer | Why / source |
|--------|----------------|
| Kotlin Gradle plugin **2.5.x** pinned in a version catalog | [Releases](https://kotlinlang.org/docs/releases.html) |
| **JDK 17+** on every machine that compiles Kotlin | [Compatibility guide](https://kotlinlang.org/docs/compatibility-guide-25.html) |
| Gradle and AGP inside the KGP table: 2.5.0 → Gradle **8.14–9.8.1**, AGP **8.8.2–9.4.1**. Also meet AGP's own Gradle minimum. | [Gradle configure](https://kotlinlang.org/docs/gradle-configure-project.html) |
| `jvmToolchain(N)` for a reproducible JDK | [Gradle configure](https://kotlinlang.org/docs/gradle-configure-project.html) |
| Non-null types by default; `?.` / `?:` / smart casts | [Null safety](https://kotlinlang.org/docs/null-safety.html) |
| `val`, read-only `List`/`Set`/`Map` | [Coding conventions](https://kotlinlang.org/docs/coding-conventions.html) |
| `data class`, `sealed` + exhaustive `when`, `@JvmInline value class` for IDs | [Data](https://kotlinlang.org/docs/data-classes.html) · [Sealed](https://kotlinlang.org/docs/sealed-classes.html) · [Value classes](https://kotlinlang.org/docs/inline-classes.html) |
| Default + named arguments instead of overloads/builders | [Idioms](https://kotlinlang.org/docs/idioms.html) |
| Coroutines with structured concurrency; `Flow` for streams | [Coroutines](https://kotlinlang.org/docs/coroutines-overview.html) |
| `kotlinx.serialization` for JSON on Kotlin-first code | [Serialization](https://kotlinlang.org/docs/serialization.html) |
| `explicitApi()` + KDoc for published libraries | [Library guidelines](https://kotlinlang.org/docs/api-guidelines-introduction.html) · [KDoc](https://kotlinlang.org/docs/kotlin-doc.html) |
| `readln()` / `readlnOrNull()` for console input | `readLine()` has been deprecated since 2.4 ([compatibility guide](https://kotlinlang.org/docs/compatibility-guide-24.html)) |
| AGP 9's built-in Kotlin on Android, without the `kotlin-android` plugin, and with the Kotlin version declared | AGP 9.0–9.5 uses Kotlin 2.2.10 unless a Kotlin plugin is declared at 2.5.0. Direct AGP integration is deprecated for every AGP version since 2.5.0 ([What's new](https://kotlinlang.org/docs/whatsnew25.html), [migration](https://developer.android.com/build/migrate-to-built-in-kotlin)) |

## Newly Stable in 2.5 — fine to use

| Feature | Notes |
|---------|-------|
| **Name-based destructuring** | `(val name, val age) = person` matches by property name, so reordering properties cannot swap values. Use it for data classes. `[val key, val value]` is the explicit positional form for pairs and map entries. The short `val (a, b)` is still positional by default ([Destructuring](https://kotlinlang.org/docs/destructuring-declarations.html)). |
| **Unused return value checker** | On by default in `check` mode: it warns when the result of a marked function is ignored. Move a mature codebase to `full` with `returnValueCheckerMode`, and use `returnValueCheckerModeForTests` if tests need a softer mode; both properties still need `@OptIn(ExperimentalKotlinGradlePluginApi::class)` ([Checker](https://kotlinlang.org/docs/unused-return-value-checker.html)). |
| **Improved compile-time constants** | No flag needed any more. |
| **`@IntroducedAt`** | Published libraries: generates the older overloads when you add an optional parameter, so callers compiled against the previous version keep working. |
| **Kotlin/Wasm** | Production-ready. JavaScript interop, the component model and `@WasmImport` / `@WasmExport` are still evolving. |
| `kotlin.math.TAU`, `KCallable.container` | Small helpers: drop hand-written `2 * PI` and casts to internal reflection classes. |

Stable since 2.4 and still the default choice: **context parameters** for genuine ambient dependencies ([docs](https://kotlinlang.org/docs/context-parameters.html)), **explicit backing fields** in place of most `_items` / `items` pairs, the **`@all`** annotation target, and **`kotlin.uuid.Uuid`**.

## Not Stable — ADR before use

| Feature | Status and switch |
|---------|-------------------|
| Full value classes (several properties, no identity) | Experimental, `-Xfull-value-classes` |
| Companion blocks and companion extensions | Experimental ([What's new](https://kotlinlang.org/docs/whatsnew25.html)) |
| `onTrue()` / `onFalse()` / `ifOrNull()`, `CodePoint` text APIs | Experimental, opt-in annotation |
| Collection literals, explicit context arguments | Not on the 2.5 stable list; still behind their flags |
| `.kar` publication format for multiplatform libraries | Experimental to publish; every project can already consume it |
| Swift export, SwiftPM import | Beta; the entry point moved from `swiftExport {}` to `export { swift {} }` |

## Platform notes (2.5)

| Target | Note |
|--------|------|
| JVM | Java 28 bytecode supported |
| Native | Built for **Xcode 27**. Apple targets need an **Apple silicon** host. `watchosArm32`, `macosX64`, `tvosX64` and `watchosX64` are errors; Android NDK targets are deprecated |
| JS | `es2020` target available; the default Node.js is 24.22.1, which drops root certificates caught in a security incident, so prefer the new default to an older pinned one |
| Gradle | Try kapt's `DIRECT` stubs only with an ADR; prefer KSP where the processor supports it |
