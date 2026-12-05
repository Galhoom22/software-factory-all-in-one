# SwiftData — technology pack

**Pinned slice for new work in this pack:** **SwiftData** (`@Model`, relationships, `@Query`, versioned schemas) — [SwiftData](https://developer.apple.com/documentation/swiftdata). Docs checked **2026-12-05**.  
**Official home:** [SwiftData](https://developer.apple.com/documentation/swiftdata) · [Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches) · [VersionedSchema](https://developer.apple.com/documentation/swiftdata/versionedschema) · [Adopting inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)

**Context7:** `/websites/developer_apple_swiftdata` (verified this session).

## When to open this pack

- Modeling and persisting Apple-app data with **SwiftData**.
- Wiring `@Query`, `modelContainer`, relationships, and schema migrations.
- Deciding whether **inheritance** belongs in the model (usually no for shared props alone).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated Apple URLs (dated) |
| [`best-practices.md`](best-practices.md) | Models, queries, migrations |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in SwiftData form |
| [`swiftdata-1/`](swiftdata-1/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- UI data flow still follows [`swiftui/`](../swiftui/README.md). This pack is persistence and schema craft.
- CloudKit / sync entitlements are product ADR territory — do not invent sync without a pin.

## Related

- SwiftUI: [`swiftui/`](../swiftui/README.md)
- UIKit interop: [`uikit/`](../uikit/README.md)
- Language: [`swift/`](../swift/README.md)
