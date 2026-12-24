# Visitor

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Add operations over an object structure without changing the element types. |
| **Also known as** | Double dispatch |

## Summary

A document outline, export AST, or notification template tree stays stable while new operations keep appearing (lint, metrics, serialize, accessibility scan). Visitor moves each operation into its own visitor type; elements only expose a narrow `accept`. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer plain functions over a closed set of variants, pattern matching, or Iterator + external helpers when the structure still changes often.

## Use when

- Object structure is stable; operations change more often than element types.
- Element classes must stay free of every new algorithm’s dependencies.
- You need typed per-element behavior without a growing `switch` on type tags in one module.

## Avoid when

- Structure changes more often than operations — every new element breaks all visitors.
- A simple Iterator plus functions is enough.
- Language pattern matching / algebraic data types already cover variants cleanly.
- You only have one operation forever — put it on the elements.

## Problem and solution

### Problem and forces

An export pipeline builds a stable tree: `SectionNode`, `TableNode`, `ImageNode`. Product asks for lint, word-count metrics, PDF serialize, and an accessibility scan — each quarter adds another pass. Forces:

- Element classes should not accumulate dependencies on every new tool (PDF SDK, a11y rules, metrics stores).
- Each operation needs typed behavior per node kind — not one generic “handle any node” blob.
- Adding a *new operation* should avoid editing every node class; adding a *new node kind* is rare and accepted as costly.

### Naive approach and why it fails

Stuff `lint()`, `metrics()`, `toPdf()`, `a11y()` onto every node. Classes bloat; unrelated SDKs leak into the domain model. Or grow a central `switch (node.type)` module that every operation edits — merge conflicts and missed cases. Or reflection-based “handlers” that fail silently when a new type appears.

### Solution

Give elements a single `accept(Visitor)` that calls back `visitor.visitSection(this)` / `visitTable(this)` / …. Each **visitor** implements one operation across all element types. New operations become new visitor classes. The structure’s `accept` methods stay small and stable.

### Analogy (original)

A freight terminal parks sealed crates of fixed shapes (tube, flat pallet, refrigerated box). Different inspectors walk the same yard with different clipboards: weight audit, temperature compliance, customs tariff. Each crate type only knows how to open its latch for an inspector (`accept`); the clipboard (visitor) carries the procedure. New clipboards appear often; new crate shapes almost never do.

### Structure

| Participant | Role |
|-------------|------|
| Visitor | Declares `visitX` for each element type |
| ConcreteVisitor | One operation (lint, metrics, serialize) |
| Element | Declares `accept(Visitor)` |
| ConcreteElement | Implements `accept` by calling the matching `visit*` |
| ObjectStructure | Document/export tree that enumerates elements |

```mermaid
classDiagram
  class ExportVisitor {
    <<interface>>
    +visitSection(SectionNode)
    +visitTable(TableNode)
    +visitImage(ImageNode)
  }
  class LintVisitor
  class MetricsVisitor
  class ExportNode {
    <<interface>>
    +accept(ExportVisitor)
  }
  class SectionNode
  class TableNode
  class ImageNode
  ExportVisitor <|.. LintVisitor
  ExportVisitor <|.. MetricsVisitor
  ExportNode <|.. SectionNode
  ExportNode <|.. TableNode
  ExportNode <|.. ImageNode
  SectionNode ..> ExportVisitor : accept calls visitSection
```

## Applicability

### Signals

- Multiple algorithms walk the same stable tree with different per-type logic.
- Element classes keep gaining methods that pull in foreign SDKs.
- A shared `switch (type)` module grows with every new operation and breaks often.
- Product roadmap adds operations faster than new node kinds.

### Anti-signals

- New node types land every sprint — Visitor forces edits across all visitors.
- Only one operation exists and will remain alone.
- Pattern matching on a closed union already expresses the variants clearly.
- Iterator + external pure functions cover the need without double dispatch.
- Elements are framework models you cannot add `accept` to (prefer external pattern matching).

### Simpler alternative first

1. **Methods on elements** when there is one operation and dependencies are light.
2. **Iterator + functions** that take a discriminated union / type tag.
3. **Pattern matching** (TS unions, PHP `match`) over a closed set of variants.
4. **Serializer libraries** for “to JSON/XML” instead of a hand-rolled SerializeVisitor.

Adopt Visitor when the stable-structure / volatile-operations trade-off is explicit and accepted.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Visitor |
|----------|-------------------|--------------------------------|
| Laravel | Blade/components for view concerns; collection `map` over DTOs; pipeline classes for export stages | Do not Visitor-walk Eloquent models for every report — project to a stable DTO tree first ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | `match` on enums / class strings for small closed sets | Prefer `match` until the operation set grows and element APIs must stay thin ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Discriminated unions + `switch`/`never` exhaustiveness; AST visitor libs only when you own an AST | TypeScript exhaustiveness checking often beats inventing Visitor classes for small unions ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): Visitor trades easy new *operations* for painful new *element types* — if both change, pick another design.

## Implementation

### Steps

1. Freeze the element taxonomy you will support (`Section`, `Table`, `Image`). List them in the Visitor interface.
2. Add `accept(visitor)` on each element; inside, call the matching `visit*` with `this`.
3. Implement one ConcreteVisitor for the first real operation (lint or metrics) — not a speculative base.
4. Drive traversal from the structure root (recursive `accept` on children, or an explicit walker).
5. Add further visitors as new operations appear; avoid editing element classes for those.
6. When a new element type is unavoidable, update the Visitor interface and **every** concrete visitor — treat that as a breaking change.
7. Test each visitor with a small fixture tree; assert per-node outcomes and exhaustiveness.

### Pseudocode

```text
interface ExportVisitor:
  visitSection(SectionNode)
  visitTable(TableNode)
  visitImage(ImageNode)

interface ExportNode:
  accept(ExportVisitor)

class SectionNode:
  children
  method accept(v):
    v.visitSection(this)
    for c in children: c.accept(v)

class LintVisitor:
  issues = []
  method visitSection(n): ...
  method visitTable(n): ...
  method visitImage(n): ...

root.accept(new LintVisitor())
```

### TypeScript sketch (illustration)

```ts
interface ExportVisitor {
  visitSection(node: SectionNode): void;
  visitTable(node: TableNode): void;
  visitImage(node: ImageNode): void;
}

interface ExportNode {
  accept(visitor: ExportVisitor): void;
}

class SectionNode implements ExportNode {
  constructor(
    readonly title: string,
    readonly children: ExportNode[] = [],
  ) {}
  accept(visitor: ExportVisitor): void {
    visitor.visitSection(this);
    for (const child of this.children) child.accept(visitor);
  }
}

class TableNode implements ExportNode {
  constructor(readonly rows: number) {}
  accept(visitor: ExportVisitor): void {
    visitor.visitTable(this);
  }
}

class ImageNode implements ExportNode {
  constructor(readonly alt: string) {}
  accept(visitor: ExportVisitor): void {
    visitor.visitImage(this);
  }
}

class MetricsVisitor implements ExportVisitor {
  sections = 0;
  tables = 0;
  imagesMissingAlt = 0;

  visitSection(): void {
    this.sections += 1;
  }
  visitTable(): void {
    this.tables += 1;
  }
  visitImage(node: ImageNode): void {
    if (!node.alt.trim()) this.imagesMissingAlt += 1;
  }
}

function measure(root: ExportNode): MetricsVisitor {
  const visitor = new MetricsVisitor();
  root.accept(visitor);
  return visitor;
}
```

### PHP sketch (illustration)

```php
interface ExportVisitor
{
    public function visitSection(SectionNode $node): void;

    public function visitTable(TableNode $node): void;

    public function visitImage(ImageNode $node): void;
}

interface ExportNode
{
    public function accept(ExportVisitor $visitor): void;
}

final class SectionNode implements ExportNode
{
    /** @param list<ExportNode> $children */
    public function __construct(
        public readonly string $title,
        public readonly array $children = [],
    ) {}

    public function accept(ExportVisitor $visitor): void
    {
        $visitor->visitSection($this);
        foreach ($this->children as $child) {
            $child->accept($visitor);
        }
    }
}

final class TableNode implements ExportNode
{
    public function __construct(public readonly int $rows) {}

    public function accept(ExportVisitor $visitor): void
    {
        $visitor->visitTable($this);
    }
}

final class ImageNode implements ExportNode
{
    public function __construct(public readonly string $alt) {}

    public function accept(ExportVisitor $visitor): void
    {
        $visitor->visitImage($this);
    }
}

final class MetricsVisitor implements ExportVisitor
{
    public int $sections = 0;
    public int $tables = 0;
    public int $imagesMissingAlt = 0;

    public function visitSection(SectionNode $node): void
    {
        $this->sections++;
    }

    public function visitTable(TableNode $node): void
    {
        $this->tables++;
    }

    public function visitImage(ImageNode $node): void
    {
        if (trim($node->alt) === '') {
            $this->imagesMissingAlt++;
        }
    }
}
```

### Testing at the risk boundary

- Risk: missed `visit*` for a new element; visitors mutating shared tree unexpectedly; traversal skipping children.
- Build a fixture tree covering every element type; assert metrics/lint outputs.
- When adding an element type, fail compilation/tests until every visitor implements the new method.
- Keep PDF SDKs behind the SerializeVisitor — unit-test with a recording visitor first.

### Refactor toward / away

- **Toward:** element classes drowning in unrelated operations; repeated type switches; stable AST/export tree with growing tool passes.
- **Away:** collapse to methods on elements when only one operation remains; switch to discriminated unions + `match`/`never` when the set is small and closed; delete Visitor if a library already walks the format.

## Trade-offs

### Pros

- New operations plug in as new classes without editing every element.
- Keeps element types thin and free of tool SDKs.
- Per-type methods stay explicit and reviewable.
- Encourages a stable, documented object structure.

### Cons

- New element types break every visitor — high cost when structure churns.
- Double dispatch is harder to navigate than a single method call.
- Visitors often accumulate mutable scratch state that needs reset rules.
- Cyclic dependencies between visitor and element packages if poorly modularized.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Visitor interface + N elements + M visitors |
| Indirection | Call path: accept → visit* |
| Performance | Usually fine; watch allocation of many short-lived visitors |
| Testability | Strong with fixture trees; weak if visitors depend on heavy SDKs |

### Common misuse

- Applying Visitor when both structure and operations change weekly.
- One “god visitor” that performs unrelated lint + serialize + metrics.
- Using Visitor instead of a serializer library for trivial JSON dumps.
- Forgetting to recurse into children — silent incomplete walks.
- Visitors that mutate the tree without documenting side effects.

### Review checklist

1. Is the element taxonomy actually stable for the next product horizon?
2. Was Iterator + functions or pattern matching tried first?
3. Does each visitor implement exactly one operation?
4. Are new element types treated as breaking changes across visitors?
5. Do tests cover every element type in a fixture tree?
6. Are SDK dependencies confined to the relevant visitor?
7. Is there an exit path (methods on nodes / union match) if operations shrink?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| Iterator | Do you need **typed per-element algorithms**, or only **linear traversal** access? |
| [Strategy](../strategy/) | Are you swapping **one algorithm step** for a context, or running **many typed visits** over a structure? |
| Interpreter | Are you evaluating a **language/grammar**, or applying **external operations** to a structure? |
| Pattern matching / `match` | Is a **closed union** small enough that exhaustiveness checking beats a Visitor hierarchy? |
| [Composite](../composite/) | Composite shapes the tree; Visitor *operates* on it — often combined, not rivals. |

### Combines with

- **Composite:** classic pairing — composite supplies the structure, visitors supply operations.
- **Interpreter:** some interpreters use visitor-style walks; keep naming honest.
- **Command:** a visitor may emit commands rather than mutating immediately.

### Alternatives

- Discriminated unions + exhaustive `switch`/`match` ([`technologies/javascript/`](../../technologies/javascript/), [`technologies/php/`](../../technologies/php/)).
- Iterator + pure functions over DTOs.
- Methods on elements when operations are few and stable.
- Existing AST/tooling visitors for well-known formats — do not reinvent.
- Laravel pipelines / collection maps for linear DTO processing ([`technologies/laravel/`](../../technologies/laravel/)).

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/visitor | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
