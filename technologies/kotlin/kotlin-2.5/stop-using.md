# Kotlin 2.5 — stop using these

Sources: [Compatibility guide for 2.5](https://kotlinlang.org/docs/compatibility-guide-25.html), [What's new in 2.5](https://kotlinlang.org/docs/whatsnew25.html), [Coding conventions](https://kotlinlang.org/docs/coding-conventions.html), [Idioms](https://kotlinlang.org/docs/idioms.html), [K2 migration guide](https://kotlinlang.org/docs/k2-compiler-migration-guide.html).

**Rule for agents:** do not introduce the left column in new code. When touching old code, prefer migrating in the same change if cheap.

## Removed or now an error in 2.5

| Stop using | Use instead |
|------------|-------------|
| JDK 8 or 11 to run the compiler | JDK 17+ (toolchains can still target older bytecode) |
| `-language-version=2.0` / `2.1` (2.2 now warns) | The default language version |
| Intel Macs as build hosts for Apple targets; `macosX64`, `tvosX64`, `watchosX64`, `watchosArm32` | Apple silicon hosts and arm64 targets |
| `is` / `as` checks and bounds that violate a type parameter's upper bound | Types that satisfy the bound; these compiled before and could fail at run time |
| Passing a Java collection marked `@Unmodifiable` where a mutable one is expected | A mutable copy |
| Named call `StringBuilder.append(obj = x)` | `append(x)` |
| Klibs built by a compiler older than 1.6.0 | A rebuilt or newer library version |

## Deprecated in 2.5 — ban in new code

| Stop using | Use instead |
|------------|-------------|
| The `kotlin-android` plugin | AGP 9's built-in Kotlin |
| `androidTarget { }` beside `com.android.library` or `com.android.application` in multiplatform modules | Google's `com.android.kotlin.multiplatform.library` plugin and `android { }` ([`kotlin-multiplatform/`](../../kotlin-multiplatform/README.md)) |
| Android NDK targets (`androidNative*`) | Plan a move; removal is expected during 2.5–2.6 |

## Removed or an error since 2.4

| Stop using | Use instead |
|------------|-------------|
| K1 compiler / `-language-version=1.9` | K2 (the only compiler); migrate per the K2 guide |
| Array literals (`[a, b]`) outside annotations | `listOf(...)` / `arrayOf(...)` |
| `inline` on enum entries | Plain enum entries |
| `operator getValue()`/`setValue()` with the wrong parameter count | The delegate signatures from the docs |
| `init` block in an anonymous object that initializes a property before its declaration | Declare the property first |
| Deprecated Kotlin Gradle plugin APIs and legacy Kotlin/JS compiler types | Current KGP DSL ([Gradle configure](https://kotlinlang.org/docs/gradle-configure-project.html)) |
| Compose compiler options `enableStrongSkippingMode`, `stabilityConfigurationFile` (old form) | Current Compose compiler Gradle options |
| Maven `KotlinScriptMojo` | A Gradle/Maven task that runs the script explicitly |

## Deprecated since 2.4 — ban in new code

| Stop using | Use instead |
|------------|-------------|
| `readLine()` | `readln()` / `readlnOrNull()` |
| `javaClass` property references | `::class.java` / `obj.javaClass` call |
| `AbstractCoroutineContextKey` and related APIs | Current `kotlinx.coroutines` context APIs |

## Java-in-Kotlin habits

| Stop using | Use instead |
|------------|-------------|
| `!!` to silence the compiler | Model nullability; `?:` with a clear fallback or `requireNotNull` with a message |
| `lateinit var` for values available at construction | Constructor `val` |
| Getter/setter boilerplate and Java-style builders | Properties, default + named arguments |
| Overload ladders in new code | Default arguments — but never replace overloads in an already-published API: JVM callers break with `NoSuchMethodError`; keep the existing signatures per the [backward-compatibility guidelines](https://kotlinlang.org/docs/api-guidelines-backward-compatibility.html). Java callers see only the full signature of a function with default arguments: add `@JvmOverloads` to a new Java-facing concrete function or constructor; an abstract or interface method keeps explicit overloads, because `@JvmOverloads` "can't be used on abstract methods, including methods defined in interfaces" ([Java interop](https://kotlinlang.org/docs/java-to-kotlin-interop.html)) |
| `GlobalScope.launch` | A scope tied to a lifecycle (structured concurrency) |
| Mutable collections in public APIs | Read-only interfaces |
| Raw `String`/`Long` IDs across layers | `@JvmInline value class` |
| `_items` + `items` backing-property pairs that only narrow the type (greenfield) | Explicit backing fields (Stable since 2.4); keep the pair where explicit fields are not allowed — a custom getter, a `var`, an `open` or delegated property, or a compile-time constant ([limitations](https://kotlinlang.org/docs/properties.html)) |
| Experimental flags in product builds without an ADR | Stable features only |

## Never as product constitution

| Stop | Why |
|------|-----|
| “Always Kotlin” for every product | [`stack-selection.md`](../../../07-judgment/stack-selection.md) |
| Bumping Kotlin / Gradle / AGP mid-Story without ADR | Product DECISIONS / SRS pin |
| Copying random blog “Kotlin tips” into AGENTS | This pack + kotlinlang.org |
