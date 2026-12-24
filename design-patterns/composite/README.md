# Composite

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Treat individual objects and nested groups uniformly so clients walk a tree with one operation. |
| **Also known as** | Object Tree |

## Summary

A document editor holds paragraphs, tables, and sections that contain more nodes. Clients need `render()`, `export()`, or `wordCount()` on any node without caring whether it is a leaf or a group. Composite gives leaves and containers the same component interface. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a flat list or the framework's nested collection API when nesting is shallow or rare.

## Use when

- The domain is naturally a tree (document outline, nested export folders, notification recipient groups).
- Clients must run the same operation on leaves and on whole subtrees.
- Nesting depth is open-ended, not a fixed two-level list.

## Avoid when

- Structure is a flat array with an optional parent id used only for display.
- Eloquent / ORM relations already model the tree and you would duplicate them.
- You only need to wrap one object with extra behavior ([Decorator](../decorator/README.md)).

## Problem and solution

### Problem and forces

A document model mixes text runs, images, and sections that contain other nodes. Export and word-count must work on a single paragraph or an entire chapter. Forces: one client API for "any node," recursive structure, leave leaf code free of child-management details.

### Naive approach and why it fails

Separate types with `if (node instanceof Section)` everywhere, or force clients to recurse manually. Fails when a new node kind appears and every walker gains another branch; clients leak tree knowledge.

### Solution

Define a Component interface with the shared operations. Leaves implement them directly. Composites store children as Components and forward operations (often aggregating results). Clients depend only on Component.

### Analogy (original)

A playlist can be one track or a folder of playlists. Hitting "total duration" on either yields a number: a track returns its length; a folder sums its children. The stereo UI never asks "is this a folder?"

### Structure

| Participant | Role |
|-------------|------|
| Component | Common operations for leaves and composites |
| Leaf | No children; does the real work |
| Composite | Holds children; delegates / aggregates |
| Client | Talks only to Component |

```mermaid
classDiagram
  class DocNode {
    <<interface>>
    +wordCount() int
    +export(writer)
  }
  class Paragraph
  class ImageBlock
  class Section {
    -children DocNode[]
    +add(child)
  }
  Paragraph ..|> DocNode
  ImageBlock ..|> DocNode
  Section ..|> DocNode
  Section --> DocNode : children
```

## Applicability

### Signals

- Domain data is a recursive tree; clients need the same operation at every level.
- Walkers duplicate `instanceof` / type-tag switches for container vs leaf.
- Nesting depth is not bounded to one parent/child level.

### Anti-signals

- A flat list (or pagination) is enough; nesting is only a UI indent.
- You already have ORM nested relations / nested set columns and would reinvent them as objects in memory.
- The "tree" is really a pipeline of wrappers with one child each ([Decorator](../decorator/README.md)).
- Framework collections or streams already fold/map what you need.

### Simpler alternative first

1. Flat array + `parentId` and one recursive pure function.
2. JSON/tree library fold without a Component interface.
3. For persistence trees: Eloquent `children()` / adjacency list — do **not** invent Composite on top unless the in-memory domain truly needs uniform ops.

### Framework-native equivalents

- **Laravel / Eloquent:** recursive relationships and collection `map`/`sum` often replace a DIY Composite for persisted trees. Invent Composite only for a rich in-memory document graph. See [`technologies/laravel/`](../../technologies/laravel/README.md).
- **PHP:** `RecursiveIterator` / generators can walk structures without a full GoF Composite. See [`technologies/php/`](../../technologies/php/README.md).
- **Node:** nested plain objects + recursive functions; streams compose pipelines (not trees of domain nodes). See [`technologies/javascript/`](../../technologies/javascript/README.md).

## Implementation

### Steps

1. Name the Component operations every node must support.
2. Implement Leaves with no child APIs (or throw if you keep a uniform `add` — prefer skinny leaf interfaces when possible).
3. Implement Composite with child storage and aggregation.
4. Keep clients unaware of concrete leaf vs section types.
5. Test aggregation on a small fixed tree (section → paragraphs).

### Pseudocode

```text
section.add(paragraphA)
section.add(paragraphB)
total = section.wordCount()
  -> sum(child.wordCount() for child in children)
```

### TypeScript sketch (illustration)

```ts
interface DocNode {
  wordCount(): number;
}
class Paragraph implements DocNode {
  constructor(private text: string) {}
  wordCount() {
    return this.text.trim() ? this.text.trim().split(/\s+/).length : 0;
  }
}
class Section implements DocNode {
  private children: DocNode[] = [];
  add(child: DocNode) {
    this.children.push(child);
  }
  wordCount() {
    return this.children.reduce((n, c) => n + c.wordCount(), 0);
  }
}
```

### PHP sketch (illustration)

```php
interface DocNode {
    public function wordCount(): int;
}
final class Paragraph implements DocNode {
    public function __construct(private string $text) {}
    public function wordCount(): int {
        $t = trim($this->text);
        return $t === '' ? 0 : count(preg_split('/\s+/', $t) ?: []);
    }
}
final class Section implements DocNode {
    /** @var list<DocNode> */
    private array $children = [];
    public function add(DocNode $child): void { $this->children[] = $child; }
    public function wordCount(): int {
        $n = 0;
        foreach ($this->children as $c) { $n += $c->wordCount(); }
        return $n;
    }
}
```

### Testing at the risk boundary

Build `Section(Paragraph("one two"), Paragraph("three"))` and assert `wordCount() === 3`. Assert an empty section returns 0. That locks the aggregation contract.

### Refactor toward / away

- **Toward:** from type switches and duplicated recursion in exporters.
- **Away:** flatten to an array + one helper when nesting disappears from the product.

## Trade-offs

### Pros

- Clients treat leaf and group the same; recursion stays inside the tree.
- New leaf types plug into existing composites without walker rewrites.
- Natural fit for document and outline domains.

### Cons

- Uniform interface can force meaningless operations on leaves (`addChild` on a paragraph).
- Overly deep trees hurt clarity and stack depth.
- Harder to enforce "only sections may nest" without type narrowing.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Component + leaf + composite types |
| Indirection | Recursive dispatch |
| Performance | Deep trees; measure if huge |
| Testability | Good with small fixture trees |

### Common misuse

Building Composite for a flat list. Mirroring Eloquent relations as Composite "for purity." Using Composite when Decorator (linear wrapping) is the real shape.

### Review checklist

1. Is the domain a true open-ended tree?
2. Was a flat list + recursive function tried?
3. Are leaf APIs free of bogus child methods where possible?
4. Aggregation behavior covered by a small fixture test?
5. ORM/framework tree already enough?
6. Confused with Decorator?
7. Depth limits or cycle guards considered?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Decorator](../decorator/README.md) | Do you have a *branching tree* of many children, or a *linear chain* that wraps one component to add behavior? |
| [Flyweight](../flyweight/README.md) | Are you sharing *intrinsic* state across many nodes, or modeling *part-whole* structure? |
| Iterator | Do clients need a uniform *operation* on the tree, or only a way to *traverse* it? |

### Combines with

- **Iterator / Visitor:** external walkers over the component tree.
- **Decorator:** wrap a leaf to add caching of `wordCount` without changing the tree shape.
- **Builder:** assemble a document tree step by step.

### Alternatives

Flat list + recursion; nested DTOs; ORM recursive relations; filesystem-like path APIs.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/composite | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
