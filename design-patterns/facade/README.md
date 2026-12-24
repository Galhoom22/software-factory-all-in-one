# Facade

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Offer a short, coarse API that hides a tangle of collaborating subsystems. |
| **Also known as** | — |

## Summary

File export may need template load, data query, formatter, storage upload, and notification. Clients should call `exportReport(id)` once — not wire five services. Facade is that coarse entry. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a single application service or use-case class when the team already structures code that way — name the pattern only when the simplification is the point.

## Use when

- Call sites repeatedly orchestrate the same multi-step dance across modules.
- You want a stable entry for a messy subsystem without exposing its types.
- Onboarding cost to "just run export" is too high.

## Avoid when

- You are only translating one foreign interface ([Adapter](../adapter/README.md)).
- The façade becomes a god object that owns all business rules.
- A single service method already exists and naming it "Facade" adds nothing.

## Problem and solution

### Problem and forces

Exporting a report touches a template registry, a query service, a CSV/PDF formatter, an object-storage client, and a notifier. Controllers and jobs copy the same six-line sequence. Forces: one entry point, hide subsystem types from UI/API layers, keep subsystems independently testable.

### Naive approach and why it fails

Every caller constructs and sequences the collaborators. Fails when the sequence gains a step (virus scan, retention tag) — every caller must change — and when UI tests must mock five types.

### Solution

A Facade owns the collaborators (or receives them) and exposes `export(reportId, format)`. Internally it runs the sequence. Callers depend only on the Facade.

### Analogy (original)

A hotel concierge takes "dinner for two at eight." Behind the desk they coordinate reservations, transport, and kitchen notes. Guests never learn each department's ticket system.

### Structure

| Participant | Role |
|-------------|------|
| Facade | Coarse API; orchestrates subsystems |
| Subsystem classes | Fine-grained collaborators |
| Client | Calls Facade only |

```mermaid
classDiagram
  class Client
  class ExportFacade {
    +export(reportId, format) path
  }
  class TemplateRegistry
  class ReportQuery
  class Formatter
  class ObjectStorage
  class Notifier
  Client --> ExportFacade
  ExportFacade --> TemplateRegistry
  ExportFacade --> ReportQuery
  ExportFacade --> Formatter
  ExportFacade --> ObjectStorage
  ExportFacade --> Notifier
```

## Applicability

### Signals

- The same multi-service sequence appears in several controllers, jobs, or CLI commands.
- New contributors cannot complete a workflow without learning five modules.
- Tests of the entrypoint should mock one collaborator graph, not every leaf.

### Anti-signals

- Only one foreign type needs reshaping ([Adapter](../adapter/README.md)).
- You want dual hierarchies of abstraction vs implementation ([Bridge](../bridge/README.md)).
- The proposed façade would absorb all domain rules and become a dump.
- A use-case / application service class already is the entry — renaming it "Facade" is theater.

### Simpler alternative first

1. One application-service method in the existing layering.
2. A queued job that encapsulates the sequence.
3. A private helper in the only caller, if there is truly one call site.

### Framework-native equivalents

- **Laravel:** Actions, Jobs, and service classes are the usual façade shape; prefer them over a pattern-named class. HTTP Kernel middleware is not a subsystem façade. See [`technologies/laravel/`](../../technologies/laravel/README.md).
- **PHP:** a final orchestrator class in the application layer is enough. See [`technologies/php/`](../../technologies/php/README.md).
- **Node:** a use-case module exporting one function often beats a Facade class. See [`technologies/javascript/`](../../technologies/javascript/README.md).

## Implementation

### Steps

1. List the repeated orchestration steps and their collaborators.
2. Create a Facade with one method per coarse workflow.
3. Inject subsystems; do not hide newable singletons inside if tests need fakes.
4. Keep business decisions in domain services when possible; Facade sequences.
5. Test the Facade with fakes asserting call order and failure short-circuit.

### Pseudocode

```text
facade.export(id, "csv")
  template = templates.get(id)
  rows = query.fetch(id)
  bytes = formatter.toCsv(template, rows)
  path = storage.put(bytes)
  notifier.done(id, path)
  return path
```

### TypeScript sketch (illustration)

```ts
class ExportFacade {
  constructor(
    private query: { fetch(id: string): string[] },
    private formatter: { toCsv(rows: string[]): string },
    private storage: { put(body: string): string },
  ) {}
  export(reportId: string): string {
    const rows = this.query.fetch(reportId);
    const body = this.formatter.toCsv(rows);
    return this.storage.put(body);
  }
}
```

### PHP sketch (illustration)

```php
final class ExportFacade {
    public function __construct(
        private ReportQuery $query,
        private Formatter $formatter,
        private ObjectStorage $storage,
    ) {}
    public function export(string $reportId): string {
        $rows = $this->query->fetch($reportId);
        $body = $this->formatter->toCsv($rows);
        return $this->storage->put($body);
    }
}
```

### Testing at the risk boundary

Fake query/formatter/storage. Assert `export` calls them in order and returns the storage path. Assert that when query throws, storage is never called.

### Refactor toward / away

- **Toward:** from duplicated sequences across entrypoints.
- **Away:** inline into one use-case when only a single caller remains, or split if the façade grows multiple unrelated workflows.

## Trade-offs

### Pros

- Call sites shrink to one coarse method.
- Subsystem churn stays behind the façade.
- Onboarding and testing at the edge get simpler.

### Cons

- Risk of a god orchestrator that owns too much policy.
- Can hide important failure modes if errors are over-swallowed.
- Overuse creates an anemic "Manager" layer with no clear domain home.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Extra type at the edge |
| Indirection | One hop to real work |
| Performance | Negligible |
| Testability | Improves at the edge; keep subsystem unit tests |

### Common misuse

Facade that is really an Adapter. Facade that reimplements domain logic instead of sequencing. Multiple façades that each wrap everything "just in case."

### Review checklist

1. Is there a repeated multi-step sequence?
2. Was a single use-case / job enough?
3. Does the façade sequence rather than own deep policy?
4. Subsystems still independently testable?
5. Failure short-circuit covered by a test?
6. Adapter vs Facade deciding question answered?
7. Exit path if only one caller remains?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Adapter](../adapter/README.md) | Are you reshaping *one* foreign API, or hiding a *cluster* of collaborators behind a coarse workflow? |
| [Bridge](../bridge/README.md) | Are you simplifying client access to subsystems, or splitting abstraction from implementation so both hierarchies grow? |
| [Mediator](../mediator/README.md) | Do colleagues stay unaware of each other through ongoing interaction, or do clients just need a one-shot coarse entry? |

### Combines with

- **Adapter:** façade calls adapters for each vendor.
- **Factory Method:** façade asks a factory for formatters.
- **Proxy:** expose the façade behind an authorized proxy.

### Alternatives

Application service / Action / Job; private helper for a single call site; modular monolith module API.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/facade | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
