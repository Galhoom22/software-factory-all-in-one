# SwiftData 1 — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Subclassing every model that has a `name` | Bloated hierarchy; wrong tool ([Inheritance](https://developer.apple.com/documentation/swiftdata/adopting-inheritance-in-swiftdata)) | Protocol or shared value types — not inheritance |
| Cascade delete missing on owned children | Orphans remain after parent delete | `@Relationship(deleteRule: .cascade, inverse: …)` |
| `@Transient` without a default on a non-optional | Materialization fails on fetch ([Transient](https://developer.apple.com/documentation/swiftdata/transient())) | Default value or make it optional |
| Changing models in place across App Store versions | Migration failures / data loss | Versioned schemas and a migration plan |
| No `modelContainer` on the app / scene | Queries have no store | Attach the container at the root |
