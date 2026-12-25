# SwiftData — best practices (modern baseline)

Sources: [Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches), [Relationships](https://developer.apple.com/documentation/swiftdata/defining-data-relationships-with-enumerations-and-model-classes), [Transient](https://developer.apple.com/documentation/swiftdata/transient()), [ModelContainer](https://developer.apple.com/documentation/swiftdata/modelcontainer), [Inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata).

## 1. Models

- Mark persistent types with `@Model`.
- Enforce uniqueness with `@Attribute(.unique)` when the domain requires it ([Preserving model data](https://developer.apple.com/documentation/swiftdata/preserving-your-apps-model-data-across-launches)).
- Declare relationships with `@Relationship` — set `deleteRule: .cascade` and `inverse` when deleting the owner should remove children ([Relationships](https://developer.apple.com/documentation/swiftdata/defining-data-relationships-with-enumerations-and-model-classes)).
- Mark non-persisted runtime state with `@Transient` and give it a default unless optional ([Transient](https://developer.apple.com/documentation/swiftdata/transient())).

## 2. Container and queries

- Provide a `modelContainer` (SwiftUI modifier or explicit `ModelContainer`) with a schema; pass a `SchemaMigrationPlan` when the schema evolves ([ModelContainer](https://developer.apple.com/documentation/swiftdata/modelcontainer)).
- Drive lists with `@Query` in SwiftUI views.

## 3. Schema evolution

- Capture each released schema as a `VersionedSchema`; order stages in a `SchemaMigrationPlan` ([VersionedSchema](https://developer.apple.com/documentation/swiftdata/versionedschema)).

## 4. Inheritance

- Use inheritance only for a real **is-a** hierarchy you both deep- and shallow-query, and only when the deployment target is iOS 26 or later ([inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)); below that, use flat models with an enum or a relationship.
- **Do not** inherit just to share properties like `name` or dates — prefer protocols or flatter models ([Adopting inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)).
