# Kotlin Multiplatform — technology pack

**Pinned slice for new work in this pack:** **Kotlin Multiplatform Gradle plugin 2.2.x** (expect/actual; share **logic** by default) — [Expected and actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html) · [Compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html). Docs checked **2026-12-05**.  
**Official home:** [Kotlin Multiplatform](https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html) · [Connect to platform APIs](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-connect-to-apis.html) · [Recommended structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html) · [Compose Multiplatform](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-create-first-app.html)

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
| [`kmp-2.2/`](kmp-2.2/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Language craft lives in [`kotlin/`](../kotlin/README.md). Align the KMP plugin version with the product's Kotlin pin when newer than 2.2.x — re-check the [compatibility table](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html) this session.
- Native Android UI still uses [`android/`](../android/README.md); Apple UI uses [`swiftui/`](../swiftui/README.md) / [`uikit/`](../uikit/README.md) unless an ADR chooses Compose Multiplatform.

## Related

- Language: [`kotlin/`](../kotlin/README.md)
- Android UI: [`android/`](../android/README.md)
- Stack selection before forcing KMP: [`07-judgment/stack-selection.md`](../../07-judgment/stack-selection.md)
