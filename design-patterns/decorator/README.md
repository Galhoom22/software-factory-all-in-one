# Decorator

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Attach additional behavior to an object dynamically by wrapping it with the same interface. |
| **Also known as** | Wrapper |

## Summary

HTTP handlers, cache stores, and notification senders often need optional extras — logging, compression, retries — without subclass explosion. Decorator wraps a component that shares its interface and forwards calls after/before extra work. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer framework middleware stacks when they already compose that pipeline.

## Use when

- Behavior must be stacked in combinations the client chooses at runtime or composition root.
- Subclassing every mix (`CachedLoggedSender`, …) would explode.
- The wrapped object's public contract stays unchanged.

## Avoid when

- Framework middleware / pipeline already composes the cross-cutting concerns.
- You need to change the interface to match a foreign API ([Adapter](../adapter/README.md)).
- You need access control or lazy init for the *same* interface with a stand-in ([Proxy](../proxy/README.md)) as the primary goal.

## Problem and solution

### Problem and forces

A cache `Store` supports `get`/`set`. Product needs optional metrics, gzip of values, and audit logging — in different combinations per environment. Forces: keep `Store` interface stable, stack features without an inheritance matrix, enable/disable layers at the composition root.

### Naive approach and why it fails

Subclass every combination, or bolt flags into one "god store" (`if ($this->log) …`). Fails when combinations grow and when tests cannot isolate a single concern.

### Solution

Each Decorator implements `Store`, holds an inner `Store`, and adds one concern before/after forwarding. Compose `new AuditStore(new GzipStore(new MemoryStore()))`.

### Analogy (original)

A courier pouch can gain a waterproof sleeve, then a tracking sticker, then a signature sleeve. Each sleeve wraps the same pouch opening — the recipient still opens "a pouch," unaware how many sleeves were added.

### Structure

| Participant | Role |
|-------------|------|
| Component | Shared interface |
| ConcreteComponent | Core behavior |
| Decorator | Implements Component; wraps another Component |
| ConcreteDecorator | Adds one concern |

```mermaid
classDiagram
  class Store {
    <<interface>>
    +get(key) value
    +set(key, value)
  }
  class MemoryStore
  class StoreDecorator {
    #inner Store
  }
  class AuditStore
  class GzipStore
  MemoryStore ..|> Store
  StoreDecorator ..|> Store
  StoreDecorator --> Store : inner
  AuditStore --|> StoreDecorator
  GzipStore --|> StoreDecorator
```

## Applicability

### Signals

- Cross-cutting extras must combine freely around one core object.
- Subclass matrix or boolean flags inside the core class are growing.
- Callers should keep using the same interface after wrapping.

### Anti-signals

- Laravel / Express / Node HTTP middleware already owns the pipeline — do not invent a parallel Decorator tree for HTTP.
- The wrapper changes method names or payloads for a foreign SDK ([Adapter](../adapter/README.md)).
- The wrapper's main job is access control, lazy creation, or remote stand-in ([Proxy](../proxy/README.md)).
- One optional behavior forever — a single subclass or a hook callback is enough.

### Simpler alternative first

1. A higher-order function `withAudit(store)`.
2. Middleware / pipeline provided by the framework.
3. One optional collaborator injected into the core class.

### Framework-native equivalents

- **Laravel HTTP middleware / job middleware:** prefer the framework stack for request and job pipelines over DIY Decorator. See [`technologies/laravel/`](../../technologies/laravel/README.md).
- **PHP:** stream filters and middleware-style callables often replace class Decorators. See [`technologies/php/`](../../technologies/php/README.md).
- **Node:** Connect/Express-style middleware and stream `.pipe()` compose layers natively. See [`technologies/javascript/`](../../technologies/javascript/README.md).

## Implementation

### Steps

1. Freeze the Component interface.
2. Implement the concrete core with no optional concerns.
3. Add one Decorator class per concern; forward every method.
4. Assemble the chain at the composition root (order matters).
5. Test each Decorator with a recording fake inner Component.

### Pseudocode

```text
store = Audit(Gzip(Memory()))
store.set(key, value)
  -> Audit logs
  -> Gzip compresses
  -> Memory writes
```

### TypeScript sketch (illustration)

```ts
interface Store {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
}
class MemoryStore implements Store {
  private data = new Map<string, string>();
  get(k: string) { return this.data.get(k); }
  set(k: string, v: string) { this.data.set(k, v); }
}
class AuditStore implements Store {
  constructor(private inner: Store, private log: (m: string) => void) {}
  get(k: string) { this.log(`get ${k}`); return this.inner.get(k); }
  set(k: string, v: string) { this.log(`set ${k}`); this.inner.set(k, v); }
}
```

### PHP sketch (illustration)

```php
interface Store {
    public function get(string $key): ?string;
    public function set(string $key, string $value): void;
}
final class MemoryStore implements Store {
    /** @var array<string, string> */
    private array $data = [];
    public function get(string $key): ?string { return $this->data[$key] ?? null; }
    public function set(string $key, string $value): void { $this->data[$key] = $value; }
}
final class AuditStore implements Store {
    /** @param callable(string): void $log */
    public function __construct(private Store $inner, private $log) {}
    public function get(string $key): ?string {
        ($this->log)("get $key");
        return $this->inner->get($key);
    }
    public function set(string $key, string $value): void {
        ($this->log)("set $key");
        $this->inner->set($key, $value);
    }
}
```

### Testing at the risk boundary

Fake inner Store records calls. Assert `AuditStore.set` logs then forwards once with the same key/value. Do not test the whole production chain in that unit.

### Refactor toward / away

- **Toward:** from flag-ridden cores or combinatorial subclasses.
- **Away:** unwrap when a concern moves into framework middleware or disappears.

## Trade-offs

### Pros

- Stack behaviors without modifying the core class.
- Order of wrapping is explicit at the composition root.
- Each concern stays in its own type and test.

### Cons

- Long wrapper chains obscure the runtime object.
- Identity (`===` / reference equality) breaks across wrappers.
- Easy to forget forwarding a new interface method.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | One class per concern |
| Indirection | Deep call stacks |
| Performance | Extra hops; usually fine |
| Testability | Strong per layer |

### Common misuse

DIY Decorators that duplicate HTTP middleware. Mixing Adapter responsibilities into a Decorator. Decorators that skip forwarding some methods silently.

### Review checklist

1. Same interface in and out?
2. Framework middleware already available?
3. One concern per Decorator class?
4. Forwarding complete for every method?
5. Layer test with fake inner?
6. Proxy vs Decorator deciding question answered?
7. Composition order documented?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Proxy](../proxy/README.md) | Is the wrapper's primary job *adding optional behavior*, or *controlling access / lifetime / location* of the real subject? |
| [Adapter](../adapter/README.md) | Does the wrapper keep the *same* interface, or translate to a *different* one? |
| [Composite](../composite/README.md) | Is structure a *linear wrap* of one child, or a *tree* of many children? |
| Chain of Responsibility | Do you always forward to an inner component, or might a handler stop the chain without a fixed wrappee? |

### Combines with

- **Proxy:** outermost Proxy for auth, inner Decorators for metrics.
- **Strategy:** Decorator may choose a Strategy for compression algorithm.
- **Facade:** façade returns an already-decorated graph to clients.

### Alternatives

Framework middleware; higher-order functions; subclass for a single permanent extra; aspect hooks if the platform provides them.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/decorator | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
