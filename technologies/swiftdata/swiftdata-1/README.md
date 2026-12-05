# SwiftData 1 — version slice

**Release line:** SwiftData (Apple framework; pack slice **1**) — [SwiftData](https://developer.apple.com/documentation/swiftdata)  
**Docs:** [Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches) · [VersionedSchema](https://developer.apple.com/documentation/swiftdata/versionedschema) · [Inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)  
**Checked:** 2026-12-05

When Apple ships a schema/API break that needs a new baseline, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on current SwiftData |
| [`stop-using.md`](stop-using.md) | Anti-patterns — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing SwiftData code: open this slice **and** re-check the Apple pages above. The product SRS/ADR owns deployment and sync pins.
