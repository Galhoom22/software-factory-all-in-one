# Strategy

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Encapsulate interchangeable algorithms behind one contract so clients can swap them without rewriting callers. |
| **Also known as** | Policy |

## Summary

Export formats, cache eviction policies, and payment-provider selection are algorithms that share a shape but differ in guts. Strategy makes that shape a contract and lets the context hold one algorithm at a time. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a plain function map or injected callable before a class hierarchy.

## Use when

- Several algorithms are true alternatives for the same problem (CSV vs PDF export, LRU vs TTL eviction).
- Callers must pick or swap the algorithm without editing the orchestration that uses it.
- Tests need to substitute a cheap algorithm at the same seam.

## Avoid when

- Only one algorithm exists for the product horizon.
- A `Record<string, Fn>` or container binding already swaps implementations cleanly.
- Variation is a lifecycle mode of the object itself — that is closer to State.

## Problem and solution

### Problem and forces

An exporter, cache, or checkout flow must run *an* algorithm that varies: file export as CSV or PDF; cache eviction by LRU or TTL; charge via provider A or B behind one payment port. Forces collide:

- Keep orchestration (validate → run → audit) stable.
- Add a new algorithm without editing that orchestration.
- Select the algorithm from config, tenant, or caller preference.

### Naive approach and why it fails

Embed `if format === "pdf"` / `switch (provider)` inside the exporter or checkout. Every new format or provider edits the same method. Tests drag every branch. Shared setup code duplicates across arms.

### Solution

Define a strategy interface for the varying step (`ExportFormat.write`, `EvictionPolicy.selectKey`, `PaymentProvider.charge`). The context holds one strategy and delegates. Composition root or caller supplies the concrete strategy. Algorithms stay interchangeable; clients depend only on the interface.

### Analogy (original)

A file-export job always: gather rows → transform → write bytes → store. Writing bytes is the strategy: CSV writer, PDF writer, or spreadsheet writer. The job never opens a `switch` on format; it asks the current writer to emit.

### Structure

| Participant | Role |
|-------------|------|
| Strategy | Common algorithm contract |
| ConcreteStrategy | One algorithm implementation |
| Context | Holds a strategy; runs the stable flow |

```mermaid
classDiagram
  class ExportJob {
    -format ExportFormat
    +run(rows)
    +setFormat(format)
  }
  class ExportFormat {
    <<interface>>
    +write(rows) bytes
  }
  class CsvFormat
  class PdfFormat
  ExportJob --> ExportFormat
  ExportFormat <|.. CsvFormat
  ExportFormat <|.. PdfFormat
```

## Applicability

### Signals

- Multiple algorithms solve the same problem and are selected by config, tenant, or user choice.
- Orchestration methods contain format/provider/policy switches that keep growing.
- You need to unit-test the flow with a no-op or fake algorithm.
- Algorithms are peer alternatives, not lifecycle modes of one object.

### Anti-signals

- One algorithm forever; a single function is enough.
- “Strategies” differ only by a constant — pass the constant instead.
- Variation is the object’s own status machine (use State).
- You need undo/queue/logging of *requests* as objects (consider Command).
- Class-per-strategy would wrap a one-liner better expressed as a function in a map.

### Simpler alternative first

1. **Plain functions** in a map: `formats.csv = writeCsv; formats.pdf = writePdf; run(formats[key], rows)`.
2. **Inject one callable / interface** at the composition root with no hierarchy.
3. **Container binding** keyed by config for process-wide choice.

Adopt Strategy types when algorithms share a non-trivial contract, need polymorphic injection, or must carry their own collaborators.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Strategy classes |
|----------|-------------------|----------------------------------------|
| Any JS/TS | Function map or injected `(input) => output` | Closures *are* strategies; interfaces are optional until shared shape grows ([`technologies/javascript/`](../../technologies/javascript/)). |
| Laravel | Interface + container binding; conditional contextual binding | Bind `ExportFormat::class` to `CsvFormat` or `PdfFormat` from config. Prefer this over hand-rolled registries in domain code ([`technologies/laravel/`](../../technologies/laravel/)). |
| HTTP | Middleware only for cross-cutting request stages | Middleware is not a substitute for choosing an export or payment algorithm. |
| Cache | Config-selected store driver (framework cache manager) | Use the platform’s cache driver switch before inventing eviction Strategy types. |

Verified claim: in modern PHP/JS, a function or container-bound interface usually delivers Strategy’s benefit with less ceremony than a deep ConcreteStrategy hierarchy.

## Implementation

### Steps

1. Extract the varying algorithm into a named contract (method signatures only).
2. Move each existing branch into a concrete strategy or plain function.
3. Give the context a field/parameter for the strategy; delete the switch.
4. Wire selection at the composition root (config key → strategy).
5. Keep strategy objects free of unrelated orchestration.
6. Test the context with a recording fake strategy; test each real strategy in isolation.

### Pseudocode

```text
interface ExportFormat:
  method write(rows) -> bytes

class ExportJob:
  format: ExportFormat
  method run(rows):
    validate(rows)
    bytes = format.write(rows)
    store(bytes)

// composition
job.format = formats[config.export]
job.run(rows)
```

### TypeScript sketch (illustration)

```ts
type ExportFormat = { write(rows: string[]): Uint8Array };

const csv: ExportFormat = {
  write(rows) {
    return new TextEncoder().encode(rows.join("\n"));
  },
};

class ExportJob {
  constructor(private format: ExportFormat) {}
  run(rows: string[]): Uint8Array {
    return this.format.write(rows);
  }
}

// simpler alternative — function map, no classes:
const formats: Record<string, ExportFormat> = { csv };
```

### PHP sketch (illustration)

```php
interface ExportFormat
{
    /** @param list<string> $rows */
    public function write(array $rows): string;
}

final class CsvFormat implements ExportFormat
{
    public function write(array $rows): string
    {
        return implode("\n", $rows);
    }
}

final class ExportJob
{
    public function __construct(private ExportFormat $format) {}

    /** @param list<string> $rows */
    public function run(array $rows): string
    {
        return $this->format->write($rows);
    }
}
```

### Testing at the risk boundary

- Risk: wrong strategy selected, or context ignores the injected strategy.
- Inject a fake that records calls; assert `run` delegates once.
- Selection tests belong at the composition root (config → instance), not inside every strategy.
- Do not hit real payment providers or disk in strategy unit tests — use the payment-provider adapter seam.

### Refactor toward / away

- **Toward:** growing format/provider switches; duplicated algorithm setup; hard-to-fake branches.
- **Away:** collapse to one function when variants die; prefer a function map when ConcreteStrategy classes stay one-liners.

## Trade-offs

### Pros

- Algorithms become interchangeable without editing callers.
- Selection moves to composition/config where it belongs.
- Each algorithm can be tested alone.
- Encourages a narrow shared contract.

### Cons

- Readers must know which strategy is bound to understand runtime behavior.
- Interface design pressure: one fat strategy interface invites unused methods.
- Class explosion when a map of functions would do.
- Easy to confuse with State or Template Method.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Interface + N implementations (or N functions) |
| Indirection | Jump to concrete algorithm at runtime |
| Performance | Negligible for I/O-bound work |
| Testability | Strong if injection is the only path |

### Common misuse

- Strategy-per-constant (boolean flags wrapped as types).
- Putting orchestration and I/O policy into every strategy instead of the context.
- Using Strategy where the object’s lifecycle should own the change (State).
- Naming every injected dependency a “Strategy” for review optics.

### Review checklist

1. Are the variants true peer algorithms for one problem?
2. Was a function map / single injected callable tried first?
3. Is the strategy interface narrow and honest?
4. Is selection at the composition root, not buried mid-flow?
5. Does a test prove the context delegates to the injected strategy?
6. Could State or Template Method fit the deciding questions better?
7. Exit path if only one algorithm remains?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [State](../state/README.md) | Does **internal lifecycle mode** pick the next behavior, or does an **external choice** inject an interchangeable algorithm? If the object must behave differently because it *is* authorized vs captured, use State. If the caller/config picks CSV vs PDF, use Strategy. |
| [Template Method](../template-method/README.md) | Is variation a few **steps inside a fixed skeleton** owned by a base type, or a **whole algorithm** replaced behind a contract? Skeleton + hooks → Template Method. Replaceable complete policy → Strategy (composition). |
| [Command](../command/README.md) | Are you packaging a **request** to queue, log, undo, or schedule, or packaging an **algorithm/policy** the context calls immediately? Request-as-object → Command. Interchangeable policy → Strategy. |

### Combines with

- **Factory Method / container:** create or resolve the strategy at the edge.
- **Adapter:** payment-provider Strategy often wraps vendor SDKs behind one port.
- **Context object** may also use Observer to announce which strategy ran.

### Alternatives

- Plain function map keyed by config.
- Single injected callable.
- Template Method when the shared skeleton dominates and only steps vary.
- State when behavior follows a lifecycle, not a caller-selected policy.
- Command when you need undo/queue semantics for requests.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/strategy | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
