# .NET MAUI — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`maui-10/`](maui-10/README.md); C# / .NET craft live in [`csharp/quality.md`](../csharp/quality.md) and [`dotnet/quality.md`](../dotnet/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | MAUI shape |
|------|------------|
| Names reveal intent | Pages and ViewModels named for the screen; publish properties named for the platform |
| Functions do one thing | UI binding thin; domain logic outside handlers |
| Trust boundaries are explicit | Signing secrets never committed; validate inputs at the edge |
| Errors are part of the design | Publish failures fail the pipeline loudly |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Single-project MAUI with clear platform folders | Copy-paste per-platform apps without shared core |
| Platform publish settings conditioned on TFM + Release | One csproj blob that signs every configuration |
| Store-required package formats (AAB / IPA / MSIX as chosen) | Shipping debug artifacts |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). MVVM only when the codebase already uses it or the screen complexity earns it.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — publish commands and secret handling reviewed.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check Microsoft Learn MAUI publish pages this session.
