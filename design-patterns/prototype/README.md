# Prototype

| | |
|--|--|
| **Family** | Creational |
| **Intent** | Copy a configured instance without depending on its concrete class. |
| **Also known as** | Clone |

## Summary

When building the same document-editor preset or cache entry shape repeatedly is expensive or leaks private fields, let the object clone itself through a shared contract. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer structured clone, a copy helper, or a plain factory with public fields when the type is known and simple.

## Use when

- Clients receive values only through an interface but must duplicate them.
- Many presets differ only by field configuration, not by behavior subclasses.
- Construction needs private state the caller cannot read.

## Avoid when

- A plain object literal or factory with public fields is enough.
- Deep graphs with cycles make cloning unsafe without a dedicated plan.
- You only need undo history — consider Memento instead.

## Problem and solution

### Problem and forces

File-export templates and notification digests often start from a rich base configuration. Callers that re-enter every field couple to concrete classes and cannot copy private caches inside the instance.

### Naive approach and why it fails

Serialize to JSON and parse again, or expose setters for every field. Fails on private state, functions, and identity-sensitive resources.

### Solution

Declare a clone operation on the product contract. Each concrete type copies itself (and decides shallow vs deep rules). Optional registry holds named prototypes for common presets.

### Analogy (original)

A print shop keeps one calibrated press setup sheet. New jobs photocopy that sheet and tweak ink density — they do not rebuild calibration from blank paper each time.

### Structure

| Participant | Role |
|-------------|------|
| Prototype | Declares clone() |
| ConcretePrototype | Implements clone for its fields |
| Client | Asks for copies without knowing the class |
| Registry (optional) | Named catalog of ready prototypes |

```mermaid
classDiagram
  class Prototype {
    <<interface>>
    +clone() Prototype
  }
  class ConcretePreset
  class Client
  Client --> Prototype
  ConcretePreset ..|> Prototype
```

## Applicability

### Signals

- Spawning instances re-parses or rebuilds the same expensive structure repeatedly.
- Users/workflows start from named templates that differ mainly in nested content.
- A registry of example instances is easier than a switch of constructors.
- Independent copies are required; shared references have already caused bugs.

### Anti-signals

- Objects hold sockets, file handles, or ORM identity — cloning semantics are unclear or unsafe.
- A cheap builder/options path already produces instances fast enough.
- Shallow copy would share mutable nested state you cannot afford to share, and deep copy is not designed.
- You are using Prototype only to avoid writing a constructor.
- Cache *entries* need TTL/eviction policies — that is a cache store problem, not a GoF Prototype (though clone-on-read can appear at the edge).

### Simpler alternative first

1. **Immutable templates + copy-on-write fields** (spread/`with` records).
2. **Builder / static factory** from template id when construction is cheap.
3. **Language clone helpers** (`structuredClone` in modern JS, PHP clone + `__clone`) used carefully for value objects — without a registry pattern.

Adopt Prototype when the prototype *carries* the variation (type + nested data) and clone cost beats rebuild cost.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Prototype |
|----------|-------------------|----------------------------------|
| Laravel | View/mail Markdown templates; Eloquent `replicate()` for models when appropriate | Blade/mail templates are the product’s document prototypes — do not reinvent. `replicate()` is a model-level clone for Eloquent rows; know its relation caveats ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | `clone` + `__clone` for value objects; avoid cloning services from the container | Never clone container-managed services; clone values only ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | `structuredClone` for data graphs; module-level template objects copied with spreads | Prefer structured clone for plain data. Streams and EventEmitter instances are not prototypes — do not clone live emitters; create new ones ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): Laravel’s container should inject a `TemplateRegistry` service (scoped as needed); do not make the registry a hand-rolled Singleton. Middleware clones nothing — it decorates the HTTP cycle.

## Implementation

### Steps

1. Decide **copy depth**: which nested objects are values (deep) vs shared flyweights (shallow intentionally).
2. Add `clone(): Self` (or copy constructor) on the prototype interface; implement `__clone` / structured copy accordingly.
3. Ensure clones break identity (new ids, cleared audit fields) where the domain requires it.
4. Optionally register named prototypes in a registry loaded at composition root.
5. Clients call `registry.spawn("meeting-notes")` or `template.clone()`, then mutate the copy.
6. Tests: mutate clone, assert prototype unchanged; assert nested independence for deep fields.

### Pseudocode

```text
interface DocumentPrototype:
  clone() -> DocumentPrototype

class MeetingNotesTemplate implements DocumentPrototype:
  title, blocks[]
  method clone():
    copy = new MeetingNotesTemplate()
    copy.title = this.title
    copy.blocks = deepCopy(this.blocks)
    return copy

class TemplateRegistry:
  map name -> DocumentPrototype
  method spawn(name):
    return this.map[name].clone()

doc = registry.spawn("meeting-notes")
doc.title = "Kickoff"
```

### TypeScript sketch (illustration)

```ts
interface DocPrototype {
  clone(): DocPrototype;
  title: string;
}

class MeetingNotes implements DocPrototype {
  constructor(
    public title: string,
    public blocks: string[],
  ) {}
  clone(): MeetingNotes {
    return new MeetingNotes(this.title, [...this.blocks]);
  }
}

class TemplateRegistry {
  private readonly map = new Map<string, DocPrototype>();
  register(name: string, proto: DocPrototype): void {
    this.map.set(name, proto);
  }
  spawn(name: string): DocPrototype {
    const proto = this.map.get(name);
    if (!proto) throw new Error(`unknown ${name}`);
    return proto.clone();
  }
}
```

### PHP sketch (illustration)

```php
interface DocPrototype
{
    public function clone(): self;
}

final class MeetingNotes implements DocPrototype
{
    /** @param list<string> $blocks */
    public function __construct(
        public string $title,
        public array $blocks,
    ) {}

    public function clone(): self
    {
        return new self($this->title, $this->blocks);
    }
}

final class TemplateRegistry
{
    /** @var array<string, DocPrototype> */
    private array $map = [];

    public function register(string $name, DocPrototype $proto): void
    {
        $this->map[$name] = $proto;
    }

    public function spawn(string $name): DocPrototype
    {
        return ($this->map[$name] ?? throw new InvalidArgumentException($name))->clone();
    }
}
```

### Testing at the risk boundary

- Risk: accidental shared mutable nested state; registry returning the master instance.
- Assert `spawn` ≠ registered instance (object identity).
- Mutate `clone.blocks`; assert prototype blocks unchanged.
- Cover unknown template names (hard fail).
- Skip I/O: register in-memory prototypes in tests.

### Refactor toward / away

- **Toward:** repeated rebuild from disk/builder for near-identical documents; reference bugs from shared templates.
- **Away:** if templates shrink to a few fields, use a factory function or [Builder](../builder/) recipe; if copies are pure data, prefer language structured clone without a registry type.

## Trade-offs

### Pros

- Avoids repeating expensive construction.
- New variants can be introduced as data (registered instances) without new subclasses.
- Clients depend on `clone()` / registry, not concrete constructors.
- Natural fit for document editors and template galleries.

### Cons

- Deep-copy rules are easy to get wrong.
- Circular graphs and identity fields need explicit policy.
- Debugging “where did this instance come from?” is harder than a constructor call.
- Prototype registries can become hidden global state if not injected.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Clone semantics + optional registry |
| Memory | Holding masters + copies |
| Performance | Clone vs rebuild — measure for large trees |
| Testability | Strong if identity/independence asserts exist |

### Common misuse

- Cloning service objects from a DI container.
- Shallow copy of nested mutable arrays presented as safe templates.
- JSON serialize/deserialize as a silent “clone” that drops types.
- Singleton registry accessible from everywhere instead of injection.

### Review checklist

1. Is rebuild cost or constructor sprawl proven?
2. Is copy depth documented and tested?
3. Do clones get new identity where required?
4. Is the registry injected (not a global Singleton)?
5. Were Builder / options alternatives considered?
6. Are non-cloneable resources excluded from the graph?
7. Exit path if templates become simple data factories?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Builder](../builder/) | Do you **clone a finished template**, or **run a multi-step recipe** that may not have a master instance? |
| [Factory Method](../factory-method/) | Does the example instance *carry* what to create, or does a creator method decide the type? |
| Flyweight | Are you sharing **immutable intrinsic state** across many contexts, or **copying** a template into independent instances? |
| Cache store | Is the goal reuse of *computed results* with eviction, or *spawn independent editable copies*? |

### Combines with

- **Registry / map:** named prototypes for a document editor gallery.
- **Memento:** sometimes stores snapshots that can be cloned into restore points — keep the concerns separate.
- **Composite:** document trees clone recursively.

### Alternatives

- [Builder](../builder/) when assembly steps matter more than a master copy.
- Language `structuredClone` / `clone` for plain values ([`technologies/javascript/`](../../technologies/javascript/), [`technologies/php/`](../../technologies/php/)).
- Laravel mail/view templates or Eloquent `replicate()` when those already match the need ([`technologies/laravel/`](../../technologies/laravel/)).
- Factory function returning fresh DTOs.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/prototype | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
