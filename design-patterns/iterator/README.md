# Iterator

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Traverse a collection without exposing its internal structure. |
| **Also known as** | Cursor |

## Summary

Clients need “next item” over export rows, cache keys, or document blocks without caring whether storage is an array, tree, or lazy query. Iterator hides that structure behind a uniform cursor. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer language `for…of` / `foreach` and native iterators or streams before inventing a custom cursor hierarchy.

## Use when

- Multiple traversal styles (forward, filtered, nested) must work without leaking storage layout.
- The same client code must walk different collection implementations.
- You need lazy traversal (large file export, paged cache scan) without loading everything.

## Avoid when

- A simple array/`foreach` is the only access pattern forever.
- The language or framework already exposes `Iterable` / `IteratorAggregate` / async iterables you can use directly.
- You are inventing Iterator to wrap one array with no alternate structure.

## Problem and solution

### Problem and forces

A file-export job must walk rows; a cache warmer must walk keys; a document editor must walk blocks. Forces collide:

- Client loops should not hard-code array indexes, SQL cursors, or tree recursion.
- Storage may change (in-memory list → paged query → nested sections) without rewriting exporters.
- Traversal may be lazy — loading every row into RAM is not acceptable.

### Naive approach and why it fails

Pass raw arrays everywhere and use `for (i…)` or reach into private trees with recursive helpers copied into each consumer. Every new collection shape edits every consumer. Encapsulation breaks: exporters know about `blocks[i].children`. Large exports OOM because someone called `->all()` first.

### Solution

Define an Iterator with `hasNext`/`next` (or language-native `Symbol.iterator` / `Iterator`). Collections implement a factory (`createIterator` / `getIterator`) that returns a cursor over their private structure. Clients depend only on the iterator contract. Multiple iterator types can offer different walks (flat, depth-first, filtered) without exposing storage.

### Analogy (original)

A warehouse pick list should not require opening every crate’s lid yourself. You get a handheld scanner that beeps “next SKU” until the route ends. Whether stock sits on shelves, pallets, or overflow cages is the warehouse’s problem — the scanner is the Iterator.

### Structure

| Participant | Role |
|-------------|------|
| Iterator | Cursor API (`next`, `hasNext` / native iterable protocol) |
| ConcreteIterator | Knows position inside one collection implementation |
| Aggregate / Collection | Holds items; creates iterators |
| ConcreteAggregate | Specific store (row page, cache namespace, document tree) |
| Client | Consumes items through the iterator only |

```mermaid
classDiagram
  class Iterator {
    <<interface>>
    +hasNext() bool
    +next() Item
  }
  class RowPageIterator
  class DocumentBlockIterator
  class Aggregate {
    <<interface>>
    +createIterator() Iterator
  }
  class ExportSource
  class DocumentModel
  Iterator <|.. RowPageIterator
  Iterator <|.. DocumentBlockIterator
  Aggregate <|.. ExportSource
  Aggregate <|.. DocumentModel
  ExportSource ..> RowPageIterator : creates
  DocumentModel ..> DocumentBlockIterator : creates
```

## Applicability

### Signals

- Clients must traverse without knowing storage layout (array vs tree vs paged query).
- More than one traversal style is required over the same structure.
- Lazy / streaming access is required for volume (export, cache scan).

### Anti-signals

- A single in-memory list with `foreach` forever.
- Building a custom Iterator class around one array “for OOP completeness.”
- The platform already gives `Iterable`, generators, or streams that meet the need.
- You actually need random access by index — a cursor that only walks forward will fight you.

### Simpler alternative first

1. Native `for…of` / `foreach` over an array or `Traversable`.
2. A generator / `yield` function that hides paging.
3. Framework/ORM cursors or Node streams for large exports.

Only add a GoF-shaped Iterator hierarchy when multiple collection types or traversal policies must share one client loop and native protocols are not enough.

### Framework-native equivalents

| Platform | What already behaves like an Iterator | Honesty note |
|----------|---------------------------------------|--------------|
| PHP / Laravel | `Iterator`, `IteratorAggregate`, generators; Eloquent `lazy()` / `cursor()` | Prefer these. A custom Aggregate interface is rarely needed on top of `Traversable`. |
| Node | `Symbol.iterator`, async iterators, `Readable` streams | Streams cover file export pipelines; do not invent a parallel cursor API without a reason. |
| Both | Language `map`/`filter` on small collections | Enough when data already fits in memory. |

Honest claim: Iterator is already baked into modern languages. The pack matters when you design *collection types* that must expose controlled traversal — not when wrapping `string[]`.

## Implementation

### Steps

1. Identify the item type clients need (export row, cache key, document block).
2. Prefer the language iterable protocol; add an explicit Iterator interface only if clients cannot use it.
3. Keep position and structure knowledge inside the ConcreteIterator / generator.
4. Expose `createIterator` / `getIterator` on the collection — never leak internal arrays.
5. Test that clients receive items in the promised order without touching private fields.

### Pseudocode

```text
source = ExportSource(query)
for item in source.createIterator():
  writer.write(item)
```

### TypeScript sketch (illustration)

```ts
interface Row { id: string; payload: string }

class ExportSource {
  constructor(private pages: Row[][]) {}
  *[Symbol.iterator](): Iterator<Row> {
    for (const page of this.pages) {
      for (const row of page) yield row;
    }
  }
}

function writeExport(source: ExportSource, write: (r: Row) => void) {
  for (const row of source) write(row);
}
```

### PHP sketch (illustration)

```php
/** @implements \IteratorAggregate<int, array{id:string,payload:string}> */
final class ExportSource implements \IteratorAggregate {
    /** @param list<list<array{id:string,payload:string}>> $pages */
    public function __construct(private array $pages) {}

    public function getIterator(): \Traversable {
        foreach ($this->pages as $page) {
            foreach ($page as $row) {
                yield $row;
            }
        }
    }
}

function writeExport(ExportSource $source, callable $write): void {
    foreach ($source as $row) {
        $write($row);
    }
}
```

### Testing at the risk boundary

- Assert order and completeness for a multi-page fixture.
- Assert clients never receive the internal `pages` structure (type/API surface).
- For streams, assert backpressure / chunking behavior if that is the risk.

### Refactor toward / away

- **Toward:** consumers indexing into private trees; duplicated recursive walkers; `->all()` before export.
- **Away:** delete custom Iterator types when a generator or native `foreach` is enough.

## Trade-offs

### Pros

- Clients stay ignorant of storage layout and paging.
- Multiple traversal policies can coexist on one structure.
- Lazy walks keep large exports and cache scans within memory budgets.

### Cons

- Custom Iterator hierarchies add types when native iterables suffice.
- Concurrent mutation of the collection during iteration needs clear rules.
- Random access patterns fit arrays better than cursors.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Low with generators; higher with full Aggregate/Iterator classes |
| Indirection | One hop through the cursor |
| Performance | Lazy I/O helps; per-item object allocation can hurt hot loops |
| Testability | Easy with fixture collections |

### Common misuse

- Iterator-for-show over a single array.
- Exposing `getInternalList()` “just for the iterator” and letting clients use it anyway.
- Ignoring language protocols (`Traversable`, `Symbol.iterator`) to reinvent them.

### Review checklist

1. Is encapsulation of structure a real force?
2. Native iterable / generator / stream tried first?
3. Client loops use only the iterator surface?
4. Lazy path tested for multi-page / chunked data?
5. Mutation-during-iteration policy stated or avoided?
6. Exit path: collapse to `foreach` when one collection shape remains?
7. Names reveal the walk (`DocumentBlockIterator`), not `Helper`?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Composite](../composite/README.md) | Do you need a *uniform tree of parts* (Composite), or a *cursor that walks* a structure without exposing it (Iterator)? Trees often use both: Composite for structure, Iterator for traversal. |
| [Visitor](../visitor/README.md) | Are you *walking* to pull items, or *dispatching an operation* into each element type? Pull items → Iterator; add operations across types without changing elements → Visitor. |
| Generator / stream | Does the language feature already hide structure? If yes, you already have the pattern’s benefit — no extra classes. |

### Combines with

- **Composite:** iterate a document’s nested blocks.
- **Factory Method:** collection creates the right ConcreteIterator.
- **Memento:** rare — snapshot iteration position if walks are resumable.

### Alternatives

- Native `foreach` / `for…of`.
- Generators and ORM/query cursors.
- Streams for byte/row pipelines (file export).
- No pattern when one array is enough.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/iterator | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
