# SwiftData 1 — use these

Prefer unless the product ADR pins otherwise.

| Prefer | Why / source |
|--------|--------------|
| `@Model` on persistent classes | Required for SwiftData persistence ([Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches)) |
| `@Attribute(.unique)` for domain keys | Enforces uniqueness ([same](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches)) |
| `@Relationship(deleteRule: .cascade, inverse: …)` for owned collections | Correct delete semantics ([Relationships](https://developer.apple.com/documentation/swiftdata/defining-data-relationships-with-enumerations-and-model-classes)) |
| `@Transient` for ephemeral UI/runtime flags | Keeps them out of the store ([Transient](https://developer.apple.com/documentation/swiftdata/transient())) |
| `modelContainer` + `@Query` | App wiring and live fetches ([ModelContainer](https://developer.apple.com/documentation/swiftdata/modelcontainer)) |
| `VersionedSchema` + `SchemaMigrationPlan` when models change across releases | Ordered migrations ([VersionedSchema](https://developer.apple.com/documentation/swiftdata/versionedschema)) |
| Protocols / flat models for shared fields | Inheritance only for true is-a hierarchies ([Inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)) |
