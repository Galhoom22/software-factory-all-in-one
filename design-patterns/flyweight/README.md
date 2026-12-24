# Flyweight

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Share fine-grained immutable intrinsic state across many similar objects. |
| **Also known as** | Cache of immutable shards |

## Summary

A document canvas, notification template renderer, or export layout may instantiate thousands of nearly identical style, glyph, or token objects. Flyweight keeps the heavy immutable bits in a shared pool and leaves only per-use extrinsic data (position, selection, locale overlay) outside. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a plain map/cache of immutable values, or the platform’s existing cache store, when that already removes the duplicate payloads.

## Use when

- Huge numbers of similar objects differ mainly by position, selection, or call-site context.
- Intrinsic state is immutable and identical across many uses.
- Memory pressure is measured (profiler / heap snapshot), not imagined.

## Avoid when

- Object counts are small — clarity beats sharing.
- “Shared” state must mutate per user or per request — that is not Flyweight.
- A normal cache of DTOs or interned strings already solves reuse.
- The team wants a pattern name without a measured duplication problem.

## Problem and solution

### Problem and forces

A document editor paints a long outline: each glyph carries font face, weight, size, color token, and kerning table references. A notification renderer stamps the same badge artwork onto thousands of rows. Forces collide:

- Memory must stay bounded when item counts climb into the tens or hundreds of thousands.
- Drawing and layout code still needs per-item coordinates, selection highlights, and locale overlays.
- Intrinsic style data must stay identical and safe to share — no accidental cross-item mutation.

### Naive approach and why it fails

`new Style(...)` (or a fat glyph object) per character or row. The heap fills with duplicate font descriptors and color tables. Profiling shows megabytes of identical blobs. Copying “for safety” makes mutation bugs rarer but wastes even more memory. Caching whole mutable objects without freezing intrinsic fields creates silent cross-talk when one caller mutates a “shared” style.

### Solution

Split state into **intrinsic** (shared, immutable, keyed) and **extrinsic** (passed in at use time: `x`, `y`, selection flag, overlay). A small factory or pool returns the same flyweight instance for a given intrinsic key. Context objects hold extrinsic data plus a reference to the shared flyweight. Operations accept extrinsic arguments; they never store them inside the shared object.

### Analogy (original)

A print shop keeps one rubber stamp per stock phrase (“PAID”, “DRAFT”, “CONFIDENTIAL”). The stamp face is the intrinsic art. When a clerk stamps a form, they choose *where* on the page and *which date* to write beside the imprint — that placement and date are extrinsic. Nobody mills a unique stamp block for every form on the shelf.

### Structure

| Participant | Role |
|-------------|------|
| Flyweight | Holds intrinsic state; accepts extrinsic args in operations |
| FlyweightFactory / pool | Reuses flyweights by intrinsic key |
| Context | Holds extrinsic state and a flyweight reference |
| Client | Supplies extrinsic data at use time; never mutates intrinsic fields |

```mermaid
classDiagram
  class StyleFlyweight {
    <<immutable>>
    +draw(x, y, ch, selected)
  }
  class StyleFactory {
    +shared(key) StyleFlyweight
  }
  class GlyphContext {
    +x
    +y
    +ch
    +selected
  }
  class DocumentCanvas {
    +paint(page)
  }
  StyleFactory --> StyleFlyweight : pools
  GlyphContext --> StyleFlyweight : references
  DocumentCanvas --> StyleFactory : obtains
  DocumentCanvas --> GlyphContext : iterates
```

## Applicability

### Signals

- Heap snapshots show thousands of identical immutable blobs (font descriptors, icon bitmaps, style tokens).
- A renderer or exporter constructs the same value object on every loop iteration.
- Profiling attributes memory growth to object *count*, not to unique content diversity.
- Multiple contexts need the same intrinsic payload with different coordinates or overlays.

### Anti-signals

- Item counts stay in the low hundreds and memory is not a measured concern.
- Style or token objects must change per user session — sharing would corrupt neighbors.
- A string interner, immutable DTO cache, or CDN/edge asset cache already removes the duplicate payload.
- The proposed “factory” would key on the full extrinsic state, defeating sharing.
- Call sites already pass plain value objects by value with negligible cost.

### Simpler alternative first

1. **Immutable value + map cache**: `Map<key, Style>` filled once; no class hierarchy.
2. **Platform cache store**: Redis/APCu/Laravel cache for *serialized* shared templates when the cost is I/O, not in-process object headers.
3. **Intern primitives**: language string interning / const tables for repeated tokens.
4. **Columnar / SoA layout**: store arrays of `x[]`, `y[]`, `styleKey[]` instead of object-per-glyph when the hot path is a tight loop.

Adopt Flyweight only when object-header duplication is real and extrinsic/intrinsic split is clean.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Flyweight |
|----------|-------------------|----------------------------------|
| Laravel | Cache store for shared templates; collections of value objects; avoid inventing pools inside HTTP middleware | Middleware varies the *request pipeline*, not glyph memory. Bind a style registry once in a provider if needed ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | `spl_object_id` awareness; prefer arrays of scalars for huge canvases; APCu for cross-request immutable payloads | PHP object headers are relatively heavy — sometimes a plain array of keys beats a Flyweight class graph ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Module-level `Map` of frozen objects; `Object.freeze`; avoid global mutable caches | A frozen object in a `Map` is the usual Flyweight. HTTP middleware should not own glyph pools. Prefer EventEmitter for fan-out, not for memory sharing ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): Flyweight pays off when intrinsic payload size × duplicate count dominates; for tiny keys, a `Map` of strings is enough without naming the pattern.

## Implementation

### Steps

1. List every field on the repeated object. Mark each as **intrinsic** (same across many uses, immutable) or **extrinsic** (varies per use).
2. Extract intrinsic fields into a flyweight type. Freeze them (readonly / `Object.freeze` / no setters).
3. Build a factory or pool keyed by a stable intrinsic key (font+weight+size, template id, badge id).
4. Move extrinsic fields to context objects or method parameters (`x`, `y`, `selected`).
5. Replace `new Style(...)` in hot loops with `factory.shared(key)`.
6. Add a test that two contexts with the same key receive the same instance and that drawing with different extrinsic args does not mutate shared state.
7. Bound the pool if keys can grow without limit (LRU or explicit clear on document close).

### Pseudocode

```text
factory = StyleFactory()

for glyph in page.glyphs:
  style = factory.shared(glyph.styleKey)   // intrinsic reuse
  style.draw(glyph.x, glyph.y, glyph.ch, glyph.selected)  // extrinsic in

// factory.shared(key):
//   if pool missing key: pool[key] = Style.fromKey(key)  // immutable
//   return pool[key]
```

### TypeScript sketch (illustration)

```ts
type StyleKey = string;

/** Intrinsic only — never stores x/y/selection. */
class StyleFlyweight {
  constructor(
    private readonly font: string,
    private readonly weight: number,
  ) {
    Object.freeze(this);
  }

  draw(x: number, y: number, ch: string, selected: boolean): string {
    const mark = selected ? "*" : "";
    return `${this.font}:${this.weight}${mark}@${x},${y}:${ch}`;
  }
}

class StyleFactory {
  private readonly pool = new Map<StyleKey, StyleFlyweight>();

  shared(key: StyleKey): StyleFlyweight {
    let style = this.pool.get(key);
    if (!style) {
      const [font, weightRaw] = key.split("@");
      style = new StyleFlyweight(font, Number(weightRaw));
      this.pool.set(key, style);
    }
    return style;
  }

  get size(): number {
    return this.pool.size;
  }
}

interface GlyphContext {
  styleKey: StyleKey;
  x: number;
  y: number;
  ch: string;
  selected: boolean;
}

function paintPage(factory: StyleFactory, glyphs: GlyphContext[]): string[] {
  return glyphs.map((g) =>
    factory.shared(g.styleKey).draw(g.x, g.y, g.ch, g.selected),
  );
}
```

### PHP sketch (illustration)

```php
final class StyleFlyweight
{
    public function __construct(
        private readonly string $font,
        private readonly int $weight,
    ) {}

    public function draw(int $x, int $y, string $ch, bool $selected): string
    {
        $mark = $selected ? '*' : '';

        return "{$this->font}:{$this->weight}{$mark}@{$x},{$y}:{$ch}";
    }
}

final class StyleFactory
{
    /** @var array<string, StyleFlyweight> */
    private array $pool = [];

    public function shared(string $key): StyleFlyweight
    {
        if (! isset($this->pool[$key])) {
            [$font, $weight] = explode('@', $key, 2);
            $this->pool[$key] = new StyleFlyweight($font, (int) $weight);
        }

        return $this->pool[$key];
    }

    public function size(): int
    {
        return count($this->pool);
    }
}

/** @param list<array{styleKey: string, x: int, y: int, ch: string, selected: bool}> $glyphs */
function paintPage(StyleFactory $factory, array $glyphs): array
{
    $out = [];
    foreach ($glyphs as $g) {
        $out[] = $factory->shared($g['styleKey'])->draw(
            $g['x'],
            $g['y'],
            $g['ch'],
            $g['selected'],
        );
    }

    return $out;
}
```

### Testing at the risk boundary

- Risk: accidental mutation of shared intrinsic state; pool unbounded growth; wrong key → false sharing.
- Assert `factory.shared("body@400") === factory.shared("body@400")` (same reference).
- Assert two draw calls with different `(x,y)` leave the flyweight unchanged (no stored extrinsic).
- Assert distinct keys yield distinct instances.
- Cap or clear the pool in a test that inserts many unique keys and expects eviction/clear behavior if you added one.

### Refactor toward / away

- **Toward:** profiler proves duplicate immutable payloads; loop allocates the same style thousands of times; memory budget fails under large documents.
- **Away:** when document sizes shrink or styles diversify so every key is unique (pool helps nothing); collapse to plain immutable values or a simple `Map` without naming Flyweight; delete the factory if a single style covers the product.

## Trade-offs

### Pros

- Cuts memory when intrinsic payloads are heavy and heavily duplicated.
- Keeps drawing/layout APIs honest: extrinsic data stays at the call site.
- Pools make reuse visible and reviewable (one factory, one key scheme).
- Plays well with immutable value objects once the split is clear.

### Cons

- Readers must track two places for “the style”: pool + context.
- Key design is easy to get wrong (too coarse → false sharing; too fine → no reuse).
- Unbounded pools become a leak under open-ended keys.
- Overkill for small canvases — adds ceremony without measured gain.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Extra factory + context types |
| Indirection | Hot path goes through `shared(key)` |
| Performance | Fewer allocations; possible map-lookup cost vs raw fields |
| Testability | Improves when immutability is enforced; worsen if pool is global |

### Common misuse

- Storing extrinsic fields inside the shared flyweight.
- Using Flyweight as a synonym for “any cache.”
- Sharing mutable objects and calling it Flyweight.
- Introducing a pool before a profiler shows duplication.
- Process-global pools that leak across requests in long-running PHP workers.

### Review checklist

1. Is intrinsic vs extrinsic documented field-by-field?
2. Are flyweights immutable (no setters, frozen, readonly)?
3. Was a plain `Map` / cache tried before a full pattern write-up?
4. Is the pool bounded or cleared with document/request lifetime?
5. Do tests prove same-key identity and no extrinsic leakage?
6. Would columnar arrays or string interning be simpler?
7. Is there an exit path (delete factory) if counts drop?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| Ordinary cache / memoization | Are you caching *results of computation*, or *sharing immutable intrinsic state* of many fine-grained objects? |
| [Singleton](../singleton/) | Do you need **one** process-wide instance, or **many shared shards** keyed by intrinsic data? Prefer neither global static — use a scoped pool. |
| [Composite](../composite/) | Is the pain tree structure of parts, or memory of repeated leaf state? |
| [Proxy](../proxy/) | Are you controlling *access/laziness* to a subject, or *sharing* identical intrinsic data? |
| Object pool (reusable mutable workers) | Are instances reset and reused for *capacity*, or shared immutably for *identity of content*? |

### Combines with

- **Composite:** leaf nodes in a document tree often hold flyweight references for style.
- **Factory Method / simple factory:** the pool’s `shared(key)` is a specialized factory.
- **State (careful):** only if “state” objects are immutable and extrinsic context is separate — otherwise do not share.

### Alternatives

- Plain `Map` of frozen value objects at the composition root.
- Framework cache for serialized templates ([`technologies/laravel/`](../../technologies/laravel/)).
- Arrays of scalars / structure-of-arrays for huge canvases ([`technologies/php/`](../../technologies/php/), [`technologies/javascript/`](../../technologies/javascript/)).
- No pattern: one style object injected when diversity is tiny.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/flyweight | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
