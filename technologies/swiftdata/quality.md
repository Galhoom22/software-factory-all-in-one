# SwiftData — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`swiftdata-1/`](swiftdata-1/README.md); Swift craft lives in [`swift/quality.md`](../swift/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | SwiftData shape |
|------|-----------------|
| Names reveal intent | Model types named for the domain entity; relationships named for ownership |
| Functions do one thing | Mutations stay small; migrations isolated in stages |
| Trust boundaries are explicit | Validate before insert; never persist secrets in cleartext models |
| Errors are part of the design | Container / migration failures are handled, not force-unwrapped away |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Flat `@Model` types + relationships | Inheritance only to share a few fields |
| Versioned schemas before shipping model changes | Silent property renames with no migration plan |
| `@Query` / context at the UI boundary | Business rules buried only inside model macros |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Versioned schema + migration plan is the platform pattern for evolution; add others only when earned.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — unique constraints, delete rules, and migration stages reviewed.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check SwiftData pages this session.
