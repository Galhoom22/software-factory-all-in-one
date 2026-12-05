# SwiftData 1 — stop using these

Sources: [Inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata), [Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches), [Transient](https://developer.apple.com/documentation/swiftdata/transient()), [VersionedSchema](https://developer.apple.com/documentation/swiftdata/versionedschema).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| Inheritance only to share `name` / dates / similar props | Protocol conformance or flatter models |
| Relationships without an inverse / delete rule when ownership is clear | `@Relationship` with `inverse` and an explicit delete rule |
| Persisting download flags and other ephemeral state | `@Transient` |
| Shipping model property renames with no versioned schema | `VersionedSchema` + `SchemaMigrationPlan` |
| Force-unwrapping container creation | Handle `ModelContainer` init errors |
