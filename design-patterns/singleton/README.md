# Singleton

| | |
|--|--|
| **Family** | Creational |
| **Intent** | Ensure a class has only one instance and provide a global access point to it. |
| **Also known as** | — |

## Summary

**Singleton is usually the wrong default.** Modern applications already have a composition root — Laravel’s service container, a Node bootstrap module, a PHP entrypoint — that can bind one instance and inject it. Hand-rolled `getInstance()` hides dependencies, freezes tests, and creates process-wide mutable state. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it *and* you have rejected container-scoped injection. Prefer explicit injection of a single shared instance.

## Use when

- A rare runtime constraint truly requires one instance *and* the framework cannot own that lifetime (legacy embed, constrained extension host).
- You are documenting an existing Singleton you must shrink or remove.
- A process-wide identity gate is mandated by a low-level driver API you do not control — still wrap it behind an injected port.

## Avoid when

- You want “easy global access” to a cache, logger, config, or DB handle — **use the container / explicit injection instead.**
- Tests need per-test doubles — Singleton fights that.
- Request-scoped or tenant-scoped state is involved (one instance per process is the wrong lifetime).
- Any alternative in [§ applicability](#applicability) still works.

## Problem and solution

### Problem and forces

Some collaborators are expensive or must coordinate process-wide state: an in-memory cache façade, a connection pool wrapper, a feature-flag snapshot. Forces:

- Call sites want a short path to “the” instance.
- Accidental second instances would duplicate connections or diverge cache views.
- **Counter-force (dominant today):** tests, multi-tenant apps, and frameworks already provide controlled single-instance binding without global statics.

### Naive approach and why it fails

`Cache::getInstance()` / static `$instance` with private constructors. Every module reaches into the global. Tests cannot isolate; parallel requests share mutable state; lifetimes are “until process death.” Hidden coupling makes refactors scary. In PHP, static Singletons also interact badly with long-running workers if state is not reset.

### Solution (classical)

Restrict construction, keep one static instance, expose `getInstance()`. **Solution preferred in this kit:** do **not** use classical Singleton. Bind the class **once** in the framework container (or bootstrap) and **inject** it. If you must document classical Singleton for literacy or legacy removal, treat `getInstance()` as a debt seam to delete.

### Analogy (original)

A cache store is like a single shared whiteboard in a control room. You do need one whiteboard for that room — but you do not give every hallway a magical portal that summons “the” whiteboard by shouting its name. You put the whiteboard in the room (composition root) and hand people a marker (injection). Classical Singleton is the magical portal; the container is the room.

### Structure

| Participant | Role |
|-------------|------|
| Singleton (classical) | Private ctor; static `getInstance()` |
| Client | Calls `getInstance()` (undesirable coupling) |
| Preferred: Container | Binds one instance; injects into clients |
| Preferred: Client | Depends on interface via constructor |

```mermaid
classDiagram
  class CacheStore {
    <<interface>>
    +get(key)
    +set(key, value)
  }
  class InMemoryCache
  class ServiceContainer {
    +bindSingleton(CacheStore)
    +get(CacheStore) CacheStore
  }
  class ReportWorker
  class ClassicalCacheSingleton {
    -instance
    +getInstance()$ ClassicalCacheSingleton
  }
  CacheStore <|.. InMemoryCache
  ServiceContainer --> InMemoryCache : binds once
  ReportWorker --> CacheStore : injected
  note for ClassicalCacheSingleton "Avoid: static global access"
```

## Applicability

### Signals

- A legacy codebase already uses `getInstance()` and you need a removal map.
- An external driver API literally crashes if two instances exist, and the framework cannot wrap lifetime.
- You are writing literacy docs so agents recognize the pattern and **refuse** it as a default.

### Anti-signals

- “I need the cache / logger / config everywhere” — inject or use the framework’s facades/helpers that are already container-backed.
- Request or tenant isolation is required — a process Singleton is the wrong scope.
- Tests must swap fakes — static Singletons block that unless you add reset hooks (another smell).
- You are about to add Singleton “for consistency” to a new module — stop.
- Parallelism / multiple workers each need their own state — Singleton lies about safety.

### Simpler alternative first

1. **Framework container singleton / scoped binding** (preferred default).
2. **Constructor injection** of an interface; bind once at the composition root.
3. **Module-level `const` / exported instance** in JS created in bootstrap and passed down — still better than `getInstance()` if tests can rewire the module.
4. **Parameterized factory** if “one instance” was only needed to carry config.

Classical Singleton ranks **last**.

### Framework-native equivalents

| Platform | Prefer this first | Why it replaces Singleton |
|----------|-------------------|---------------------------|
| Laravel | Service container singleton bindings; service providers; facades that resolve from the container | `$this->app->singleton(CacheStore::class, ...)` (Laravel 12/13 container docs, conceptual) gives one instance **per container** with test rebinding. Middleware shares request state via the pipeline, not via statics ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | Composer-loaded composition root; avoid static `$instance` | Static Singletons complicate PHPUnit and Octane/FrankenPHP-style long workers ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Export a factory; bind in bootstrap; inject into routers | Module cache can act like an accidental Singleton — prefer explicit injection. Use EventEmitter instances per subsystem, not one global emitter. HTTP middleware closures receive `req`/`res` — do not hang process globals for request data ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual, Laravel service container): the container is the supported “one instance” mechanism; classical Singleton duplicates it with worse testability.

## Implementation

### Steps

1. **Stop.** Ask whether the container or composition root can bind one instance. If yes, skip classical Singleton.
2. If documenting or removing legacy: locate all `getInstance()` call sites; introduce an interface; inject it.
3. Bind the implementation once at bootstrap (`singleton` in Laravel, manual `let instance` in Node bootstrap).
4. Replace call sites with constructor/property injection.
5. Delete static `$instance` / `getInstance()`; add a test that boots two clients with different fakes.
6. Only if a true external constraint remains: isolate classical Singleton behind an adapter that *you* inject — do not spread `getInstance()`.

### Pseudocode

Preferred:

```text
# composition root / provider
container.singleton(CacheStore, InMemoryCache)

class ReportWorker:
  ctor(cache: CacheStore)
  method run():
    cache.get("report")

worker = container.get(ReportWorker)
```

Classical (avoid — literacy / removal target only):

```text
class ClassicalCache:
  static instance = null
  private ctor()
  static getInstance():
    if instance == null: instance = new ClassicalCache()
    return instance
```

### TypeScript sketch (illustration)

```ts
// Preferred: inject a shared instance created once at bootstrap.
export interface CacheStore {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
}

export class InMemoryCache implements CacheStore {
  private readonly data = new Map<string, string>();
  get(key: string) {
    return this.data.get(key);
  }
  set(key: string, value: string) {
    this.data.set(key, value);
  }
}

export class ReportWorker {
  constructor(private readonly cache: CacheStore) {}
  warm(key: string, value: string) {
    this.cache.set(key, value);
  }
  read(key: string): string | undefined {
    return this.cache.get(key);
  }
}

// bootstrap.ts — one instance, no getInstance()
const cache = new InMemoryCache();
export const worker = new ReportWorker(cache);

// tests: new ReportWorker(new FakeCache()) — no static reset required
```

### PHP sketch (illustration)

```php
interface CacheStore
{
    public function get(string $key): ?string;

    public function set(string $key, string $value): void;
}

final class InMemoryCache implements CacheStore
{
    /** @var array<string, string> */
    private array $data = [];

    public function get(string $key): ?string
    {
        return $this->data[$key] ?? null;
    }

    public function set(string $key, string $value): void
    {
        $this->data[$key] = $value;
    }
}

// In a Laravel provider (preferred):
// $this->app->singleton(CacheStore::class, InMemoryCache::class);

final class ReportWorker
{
    public function __construct(private CacheStore $cache) {}

    public function warm(string $key, string $value): void
    {
        $this->cache->set($key, $value);
    }

    public function read(string $key): ?string
    {
        return $this->cache->get($key);
    }
}

/*
 * Classical form — do not add to new code. Removal target only:
 *
 * final class ClassicalCache {
 *     private static ?self $instance = null;
 *     private function __construct() {}
 *     public static function getInstance(): self {
 *         return self::$instance ??= new self();
 *     }
 * }
 */
```

### Testing at the risk boundary

- Risk: hidden global state leaking across tests; double-initialization in workers; request data stuck in a process Singleton.
- Prefer tests that bind a fresh fake `CacheStore` per test via the container.
- If classical Singleton remains temporarily, require a `resetForTests()` and treat it as debt — assert it is unused in new code.
- Never rely on test order.
- Assert two workers with different injected caches do not share state.

### Refactor toward / away

- **Toward (classical):** almost never for new code. Only when wrapping an immovable external single-instance driver.
- **Away (always preferred):** static `getInstance()` → interface → container singleton binding → constructor injection. Delete the static path when call sites are gone.

## Trade-offs

### Pros

- Guarantees one instance when no container exists (rare greenfield today).
- Simple to explain as a literacy concept.
- Can wrap stubborn external drivers that forbid multiple instances.

### Cons

- **Global mutable state** and hidden dependencies.
- Hard to test, mock, and parallelize.
- Wrong lifetime for request/tenant scopes.
- Duplicates what frameworks already provide.
- Encourages procedural “reach in from anywhere” design.
- Long-running PHP/Node workers keep stale state across jobs unless carefully reset.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Low syntax cost; high coupling cost |
| Lifetime bugs | State survives across jobs/requests in workers |
| Performance | Irrelevant vs the design damage |
| Testability | Poor unless reset hooks exist (smell) |

### Common misuse

- Default pattern for cache, logger, DB, config, “managers.”
- Singleton + [Abstract Factory](../abstract-factory/) “toolkit holder.”
- Multiton maps of Singletons pretending to be a container.
- Using Singleton to skip learning the framework’s DI.
- Storing request/tenant data on a process Singleton.

### Review checklist

1. Was the framework container / composition root tried first?
2. Can the collaborator be constructor-injected instead?
3. Is the lifetime truly process-wide and safe for workers?
4. Can tests bind a fake without static reset hooks?
5. Are new call sites forbidden from using `getInstance()`?
6. Is there a deletion plan for any classical Singleton left?
7. Would a scoped binding (request/tenant) be more correct?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| Framework container / DI | Do you need a **static global accessor**, or **one managed instance injected** where it is used? Prefer the container. |
| [Factory Method](../factory-method/) | Are you controlling *how many* instances exist globally, or *which subtype* a workflow constructs? |
| [Abstract Factory](../abstract-factory/) | Is the pain family consistency of products, or process-wide uniqueness of one service? |
| Module export (JS) | Is the module cache an accidental single instance you can still rewire in tests, or a hard `getInstance()` seal? |
| [Flyweight](../flyweight/) | Do you need **one** process object, or **many shared immutable shards** keyed by content? |

### Combines with

- **Almost nothing cleanly.** Pairing Singleton with factories, builders, or observers usually spreads globals.
- Acceptable transitional pair: Singleton adapter behind an injected port while deleting call sites.

### Alternatives

- Laravel `$app->singleton()` / service providers ([`technologies/laravel/`](../../technologies/laravel/)).
- Constructor injection at a PHP composition root ([`technologies/php/`](../../technologies/php/)).
- Bootstrap-created instance passed into routers/services ([`technologies/javascript/`](../../technologies/javascript/)).
- Scoped bindings when “one per request” is the real need — not classical Singleton.
- No pattern: pass the collaborator as a function argument.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/singleton | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
