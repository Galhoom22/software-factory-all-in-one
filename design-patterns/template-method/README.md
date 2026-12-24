# Template Method

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Fix an algorithm’s skeleton in one place and let subclasses (or hooks) fill in selected steps. |
| **Also known as** | — |

## Summary

File export, notification delivery, and HTTP-adjacent pipelines often share the same ordered steps with a few variable parts. Template Method owns the order once and defers those parts. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer Strategy (composition) or middleware pipelines when inheritance would only add noise.

## Use when

- Several flows share the same step order and invariants, differing only in named steps.
- Changing the order in one place must update every variant.
- Subclasses should not be allowed to skip mandatory steps (validation, audit).

## Avoid when

- Variants need different step orders — that is not a shared skeleton.
- You only need to swap one whole policy — Strategy or a function is enough.
- Inheritance is unavailable or unwanted; use a skeleton function with injected hooks instead.

## Problem and solution

### Problem and forces

Multiple exporters or notifiers share a ritual: authorize → gather → transform → deliver → audit. Most steps are identical; a few differ (how to transform, how to deliver). Forces collide:

- Keep the ritual order and mandatory steps impossible to skip.
- Allow variants without copy-pasting the ritual.
- Avoid letting subclasses reorder or drop compliance steps.

### Naive approach and why it fails

Copy the whole ritual into `CsvExport` and `PdfExport`, or pass boolean flags through one mega-method. Order drifts between copies. A forgotten audit in one variant becomes a compliance bug. Flags explode into nested conditionals.

### Solution

Put the ritual in a final (or well-guarded) template method on a base type. Declare protected hooks / abstract steps for the variable parts. Concrete classes implement only those steps. The template method calls hooks in the fixed order.

### Analogy (original)

HTTP middleware stacks fix *when* cross-cutting work runs around a handler. Template Method is the same idea inside one inheritance line: the base `export()` always runs validate → build → write → audit; subclasses only supply `build()` and `write()`. The order is not negotiable.

### Structure

| Participant | Role |
|-------------|------|
| AbstractClass | Defines `templateMethod()` and abstract/hook steps |
| ConcreteClass | Implements the deferred steps |

```mermaid
classDiagram
  class ExportRecipe {
    +export()* final
    #validate()
    #build()* 
    #write()* 
    #audit()
  }
  class CsvExport
  class PdfExport
  ExportRecipe <|-- CsvExport
  ExportRecipe <|-- PdfExport
  note for ExportRecipe "export calls validate build write audit"
```

## Applicability

### Signals

- Several classes duplicate the same multi-step ritual with small differences.
- Mandatory steps (authz, audit, metrics) must run for every variant.
- Reviewers keep finding skipped steps in copy-pasted flows.
- The step *order* is a product rule, not an accident.

### Anti-signals

- Variants need different orders or optional middle stages freely composed — prefer Strategy pieces or a pipeline.
- Only one step varies and a Strategy/callback for that step is enough.
- Base class would know too many subclass details (fragile base class).
- Team rejects inheritance; use a plain function skeleton with injected hooks.
- You are forcing unrelated flows into one base to “reuse” a method name.

### Simpler alternative first

1. **One function with injected hooks:** `export({ build, write })` calling validate → build → write → audit.
2. **Strategy for the one varying step**; keep the ritual as ordinary procedural code.
3. **Middleware / pipeline** when stages are independently composable (HTTP).

Adopt classic Template Method inheritance when the skeleton must be sealed against reordering and variants naturally form a type family.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Template Method |
|----------|-------------------|----------------------------------------|
| Laravel | Jobs/actions with shared base carefully; middleware for HTTP; form request pipelines | Prefer middleware for request stages. For domain export, a single action class with injected strategies often beats deep AbstractExport trees ([`technologies/laravel/`](../../technologies/laravel/)). |
| Node | Middleware pipelines; higher-order functions wrapping hooks | Express/Connect middleware is the platform Template-ish pipeline for HTTP. For domain code, prefer `runExport({ build, write })` ([`technologies/javascript/`](../../technologies/javascript/)). |
| Notifications | Channel drivers + a shared sender routine | Shared send routine + channel Strategy often wins over AbstractNotifier subclasses. |

Honest claim: sealed skeletons are valuable; inheritance is optional. Prefer hook injection unless a type hierarchy already exists.

## Implementation

### Steps

1. Write the shared ritual once. Mark it non-overridable if the language allows (`final`).
2. Identify steps that truly vary; make those abstract or overridable hooks.
3. Keep invariant steps private/final on the base (validate, audit).
4. Implement only hooks in concrete classes.
5. Prefer hook injection (`build`, `write` callables) if inheritance is not earning its keep.
6. Test the skeleton with a test subclass/hooks that record call order.

### Pseudocode

```text
abstract class ExportRecipe:
  final method export(input):
    this.validate(input)
    artifact = this.build(input)   // hook
    this.write(artifact)           // hook
    this.audit(input)

  abstract method build(input)
  abstract method write(artifact)

class CsvExport extends ExportRecipe:
  method build...
  method write...
```

### TypeScript sketch (illustration)

```ts
abstract class ExportRecipe {
  export(rows: string[]): void {
    this.validate(rows);
    const artifact = this.build(rows);
    this.write(artifact);
    this.audit();
  }
  protected validate(rows: string[]): void {
    if (!rows.length) throw new Error("empty");
  }
  protected abstract build(rows: string[]): string;
  protected abstract write(artifact: string): void;
  protected audit(): void {
    /* metrics */
  }
}

class CsvExport extends ExportRecipe {
  protected build(rows: string[]): string {
    return rows.join("\n");
  }
  protected write(artifact: string): void {
    console.info(artifact);
  }
}
```

### PHP sketch (illustration)

```php
abstract class ExportRecipe
{
    final public function export(array $rows): void
    {
        $this->validate($rows);
        $this->write($this->build($rows));
        $this->audit();
    }

    private function validate(array $rows): void
    {
        if ($rows === []) {
            throw new InvalidArgumentException('empty');
        }
    }

    abstract protected function build(array $rows): string;

    abstract protected function write(string $artifact): void;

    private function audit(): void {}
}
```

### Testing at the risk boundary

- Risk: subclass skips audit/validate by overriding `export`, or hook order breaks.
- Prefer `final` on the template method; test call order via recording hooks.
- Do not retest invariant steps in every concrete class — test them once against the base with a stub subclass.

### Refactor toward / away

- **Toward:** duplicated rituals; compliance steps skipped in some copies; fragile flag parameters.
- **Away:** replace inheritance with `runExport({ build, write })` when the hierarchy is shallow; use Strategy when the whole middle section is one replaceable policy.

## Trade-offs

### Pros

- One sealed order for mandatory steps.
- Variants implement only what differs.
- Compliance/audit hooks stay centralized.
- Call-order tests are straightforward.

### Cons

- Inheritance couples variants to the base.
- Hook proliferation creates fragile base classes.
- Harder to compose steps out of order when product needs change.
- Easy to overuse when Strategy hooks would suffice.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Abstract base + concrete subclasses |
| Indirection | Behavior split across template and hooks |
| Performance | Negligible |
| Testability | Good for order; watch override holes |

### Common misuse

- Leaving `export` overridable so subclasses delete audit.
- Abstract bases shared by unrelated flows.
- Using Template Method where a middleware pipeline is the real need.
- Ten tiny hooks instead of one Strategy for a cohesive varying block.

### Review checklist

1. Is the step order a real invariant?
2. Was hook-injection or Strategy tried first?
3. Is the template method sealed/`final`?
4. Do concrete classes override only intended hooks?
5. Is there a test that locks call order?
6. Would a pipeline compose better for optional stages?
7. Exit path to a plain function skeleton if the hierarchy dies?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Strategy](../strategy/README.md) | Do you replace a **whole algorithm** by injection, or keep a **fixed skeleton** and override steps? Whole algorithm → Strategy. Fixed skeleton → Template Method. |
| [Factory Method](../factory-method/README.md) | Is the deferred step *constructing a product*, or an arbitrary ritual step? Construction hook → Factory Method (often inside a Template Method). |
| Middleware / Chain | Are stages independently composable around a request, or a sealed inheritance skeleton? |

### Combines with

- **Factory Method:** a template step that creates a collaborator.
- **Strategy:** inject strategies into hooks when steps need runtime swap without new subclasses.
- **Observer:** audit hook publishes domain events.

### Alternatives

- Skeleton function with injected hooks (often best).
- Strategy for a single varying block.
- HTTP middleware pipeline for request/response stages.
- State when the “variant” is a lifecycle mode, not a recipe subclass.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/template-method | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
