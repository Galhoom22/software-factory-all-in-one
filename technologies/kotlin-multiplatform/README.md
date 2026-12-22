# Kotlin Multiplatform — technology pack

**Pinned slice for new work in this pack:** **Kotlin Multiplatform Gradle plugin 2.5.x** (expect/actual; share **logic** by default) — [Expected and actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) · [Compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html). Compatibility, structure and expect/actual pages checked **2026-12-22**.  
**Official home:** [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) · [Connect to platform APIs](https://kotlinlang.org/docs/multiplatform/multiplatform-connect-to-apis.html) · [Recommended structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html) · [Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-new-project.html)

**Context7:** `/jetbrains/kotlin-multiplatform-dev-docs` (verified this session).

## When to open this pack

- Sharing **business logic** across Android / iOS (and other targets) with Kotlin Multiplatform.
- Writing **expect/actual** bridges to platform APIs.
- Deciding whether **Compose Multiplatform** shared UI is in scope (requires an ADR — not the default).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated JetBrains / kotlinlang URLs (dated) |
| [`best-practices.md`](best-practices.md) | Shared logic, expect/actual, UI sharing policy |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in KMP form |
| [`kmp-2.5/`](kmp-2.5/README.md) | Current version slice: use / stop / common mistakes, and the `androidTarget` → `android` move |
| [`kmp-2.2/`](kmp-2.2/README.md) | Previous slice, kept for products still pinned to 2.2 |

## Product vs pack

- Language craft lives in [`kotlin/`](../kotlin/README.md). The KMP plugin version is the product's Kotlin version — re-check the [compatibility table](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html) this session.
- Native Android UI still uses [`android/`](../android/README.md); Apple UI uses [`swiftui/`](../swiftui/README.md) / [`uikit/`](../uikit/README.md) unless an ADR chooses Compose Multiplatform.

## Related

- Language: [`kotlin/`](../kotlin/README.md)
- Android UI: [`android/`](../android/README.md)
- Stack selection before forcing KMP: [`07-judgment/stack-selection.md`](../../07-judgment/stack-selection.md)
