# Builder

| | |
|--|--|
| **Family** | Creational |
| **Intent** | Assemble a complex object step by step, keeping construction separate from the final representation. |
| **Also known as** | — |

## Summary

When a value needs many optional parts, ordered steps, or alternate representations (report document, export package, HTTP request with headers/body/auth), Builder gathers those steps behind a clear API and produces the finished object at the end. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a constructor with defaults, an options object, or a plain fluent helper when the object is still simple.

## Use when

- Construction has multiple steps that can run in different combinations.
- The same construction process should yield different representations (JSON export vs ZIP package).
- Telescoping constructors or huge options bags make call sites unreadable or error-prone.

## Avoid when

- The object has a few fields with sensible defaults — use a constructor or options struct.
- You only want a fluent API for optics; behavior is a single assignment list.
- [Prototype](../prototype/) cloning an existing template already yields the right object cheaper.

## Problem and solution

### Problem and forces

File export and document assembly often need a header, optional sections, attachments, and a footer — not every export wants every section, and order matters for correctness. Forces:

- Call sites should not pass ten nullable arguments.
- Invalid partial objects must not escape (export without required header).
- The same steps might render as different formats (structured JSON vs archived files).

### Naive approach and why it fails

Telescoping constructors (`new Export(a)`, `new Export(a,b)`, …) or a god constructor with a dozen optionals. Callers skip required steps silently. Changing format duplicates the whole construction block. Mutable “set everything then hope” objects leak half-built state into workers.

### Solution

Introduce a **builder** that exposes intentional steps (`withHeader`, `addSection`, `attachFile`, `build`). Optionally a **director** encodes a standard recipe (weekly report). The builder validates on `build()` and returns an immutable (or clearly finished) product. Different builder implementations can emit different representations while sharing the director’s recipe.

### Analogy (original)

Building a file-export package is like packing a shipping crate with a checklist: label first, then items, then seal. You do not throw everything through one overloaded doorway. The checklist (director) can stay the same while the crate type (builder) changes — flat folder versus compressed archive — as long as each step has a place on the checklist.

### Structure

| Participant | Role |
|-------------|------|
| Product | Finished object (`ExportPackage`, `HttpRequest`) |
| Builder | Step API + `build()` |
| ConcreteBuilder | Accumulates state; may target one representation |
| Director (optional) | Runs a fixed sequence of steps on a builder |
| Client | Chooses builder (and director); receives the product |

```mermaid
classDiagram
  class ExportBuilder {
    <<interface>>
    +withHeader(title)
    +addSection(name, body)
    +attach(path)
    +build() ExportPackage
  }
  class JsonExportBuilder
  class ZipExportBuilder
  class WeeklyReportDirector {
    +compose(builder)
  }
  class ExportPackage
  class Client
  ExportBuilder <|.. JsonExportBuilder
  ExportBuilder <|.. ZipExportBuilder
  WeeklyReportDirector --> ExportBuilder
  JsonExportBuilder ..> ExportPackage : builds
  ZipExportBuilder ..> ExportPackage : builds
  Client --> WeeklyReportDirector
  Client --> ExportBuilder
```

## Applicability

### Signals

- Constructors take many optional parameters; callers routinely pass `null` / omit keys incorrectly.
- Construction must enforce ordering (auth before body, header before sections).
- The same recipe should produce more than one representation.
- Half-built objects are reaching queues or caches and failing late.

### Anti-signals

- Three or fewer fields with defaults — an options object or named parameters is enough.
- “Fluent setters” that never validate and return `this` only for chain style.
- The object is a simple DTO filled from a form request / JSON schema already validated at the boundary.
- You need many copies of a finished template — prefer [Prototype](../prototype/) clone.
- HTTP middleware already composes the pipeline; a Builder for middleware order duplicates the framework.

### Simpler alternative first

1. **Options object / named args** with defaults and one validation function.
2. **Static factory** on the product for the common happy path (`ExportPackage::weeklyReport(...)`).
3. **Framework request builders** where they exist (HTTP client fluent APIs) — use the library’s builder instead of inventing a parallel one.

Adopt Builder when step combinations multiply and validation must happen at `build()`, or when directors share recipes across representations.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Builder |
|----------|-------------------|--------------------------------|
| Laravel | Form Requests + DTOs; HTTP client fluent API; Mail/Notification message builders | Validation belongs in Form Requests. Outbound HTTP already has a fluent client. Mailables assemble messages without a custom GoF builder ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | Constructor promotion + readonly DTOs; `array` shape validated once | Keep builders for genuine multi-step domain packages ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Options objects; stream pipeline for byte assembly; middleware for HTTP stages | Use `pipeline` / streams when assembling byte output. Express middleware composes request handling — not a substitute for building a domain export package, and not a reason to invent Builder for routing ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): Laravel’s service container wires dependencies; it does not replace a domain Builder for multi-step export assembly. Prefer container injection of a finished builder/director, not a Singleton builder.

## Implementation

### Steps

1. Define the **product** shape and what “complete” means (required header, ≥1 section, etc.).
2. Design builder steps that match real domain verbs — not one setter per field unless fields are independent.
3. Implement `build()` to validate invariants and return a finished product; reset or discard the builder afterward.
4. Add a director only when two or more call sites share the same recipe.
5. If multiple representations exist, give each a concrete builder sharing the director.
6. Test: valid recipes produce products; missing required steps fail at `build()`; directors call the expected step sequence on a fake builder.

### Pseudocode

```text
interface ExportBuilder:
  withHeader(title)
  addSection(name, body)
  attach(path)
  build() -> ExportPackage

class JsonExportBuilder implements ExportBuilder:
  // accumulate; build() -> ExportPackage as JSON document

class WeeklyReportDirector:
  method compose(builder):
    builder.withHeader("Weekly")
    builder.addSection("summary", ...)
    builder.addSection("metrics", ...)
    return builder.build()

product = WeeklyReportDirector().compose(JsonExportBuilder())
```

### TypeScript sketch (illustration)

```ts
type ExportPackage = { header: string; sections: string[] };

class ExportBuilder {
  private header?: string;
  private sections: string[] = [];

  withHeader(title: string): this {
    this.header = title;
    return this;
  }
  addSection(body: string): this {
    this.sections.push(body);
    return this;
  }
  build(): ExportPackage {
    if (!this.header) throw new Error("header required");
    return { header: this.header, sections: [...this.sections] };
  }
}

function weeklyReport(b: ExportBuilder): ExportPackage {
  return b.withHeader("Weekly").addSection("summary").build();
}
```

### PHP sketch (illustration)

```php
final class ExportPackage
{
    /** @param list<string> $sections */
    public function __construct(
        public readonly string $header,
        public readonly array $sections,
    ) {}
}

final class ExportBuilder
{
    private ?string $header = null;
    /** @var list<string> */
    private array $sections = [];

    public function withHeader(string $title): self
    {
        $this->header = $title;
        return $this;
    }

    public function addSection(string $body): self
    {
        $this->sections[] = $body;
        return $this;
    }

    public function build(): ExportPackage
    {
        if ($this->header === null) {
            throw new InvalidArgumentException('header required');
        }
        return new ExportPackage($this->header, $this->sections);
    }
}
```

### Testing at the risk boundary

- Risk: invalid packages escape; required steps skipped; mutable builder reused after `build()` corrupting later products.
- Assert `build()` throws without header; assert weekly director yields expected section count.
- Use a recording builder to verify director step order when order is load-bearing.
- Do not hit the real filesystem in unit tests — attach paths can be faked.

### Refactor toward / away

- **Toward:** telescoping constructors; duplicated assembly blocks; format-specific copy-paste of the same steps.
- **Away:** collapse to a static factory or options object when steps stabilize to one recipe and one representation; switch to [Prototype](../prototype/) when new instances are mostly clones of a filled template.

## Trade-offs

### Pros

- Call sites read as a sequence of intentions, not a bag of nulls.
- Invariants concentrate in `build()`.
- Directors reuse recipes; concrete builders vary representation.
- Half-built state stays private to the builder.

### Cons

- More types than a small options DTO.
- Fluent APIs can hide side effects if steps do I/O early.
- Directors can become dumping grounds for unrelated recipes.
- Parallel builders drift unless covered by shared tests.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Builder (+ optional Director) + Product |
| Allocation | Temporary builder state per construction |
| Performance | Usually fine; watch giant in-memory section buffers |
| Testability | Good when `build()` is the validation gate |

### Common misuse

- Fluent setters with no validation branded as Builder.
- Builder that immediately writes to disk on each step (hard to test; prefer build-then-persist).
- Using Builder where [Abstract Factory](../abstract-factory/) is needed (family of types, not steps).
- Process-wide Singleton builder holding leftover state between requests.

### Review checklist

1. Are construction steps truly multi-combinatorial or multi-representation?
2. Was an options object / static factory tried first?
3. Does `build()` enforce invariants before returning?
4. Is builder state discarded or reset after `build()`?
5. Is a director justified by ≥2 call sites sharing a recipe?
6. Are framework HTTP/mail helpers already sufficient?
7. Clear exit path if the product shrinks to a simple DTO?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Factory Method](../factory-method/) | Is the pain *which concrete type*, or *how to assemble many parts* of one value? |
| [Abstract Factory](../abstract-factory/) | Do you need a **family of related objects**, or **stepwise construction** of one product? |
| [Prototype](../prototype/) | Is it cheaper to **clone a finished template** than to run the full build recipe again? |
| Fluent options helper | Do you need validation-at-build and/or multiple representations, or only chaining for style? |

### Combines with

- **Composite:** products that are document trees often use Builder to assemble nodes.
- **Factory Method:** `build()` may return through a factory when representation type varies.
- **Memento:** rare — snapshots of builder state mid-wizard; usually overkill.

### Alternatives

- Options object + validator.
- Framework mail/HTTP fluent APIs ([`technologies/laravel/`](../../technologies/laravel/), [`technologies/javascript/`](../../technologies/javascript/)).
- [Prototype](../prototype/) for template cloning in a document editor.
- [Abstract Factory](../abstract-factory/) for provider toolkits.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/builder | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
