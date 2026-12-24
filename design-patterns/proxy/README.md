# Proxy

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Stand in for another object to control access, lazy-load, or add cross-cutting checks. |
| **Also known as** | Surrogate |

## Summary

A caller needs the same contract as a real subject (file exporter, payment adapter, document store), but construction is expensive, access must be gated, or remote I/O should wait until first use. A proxy implements that contract, intercepts calls, then forwards to the real subject. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer framework middleware, gates, and HTTP clients with interceptors when those already own the check — do not invent a Proxy class for every policy.

## Use when

- Creating the real subject is expensive and often unused on a given path.
- Access must be checked, rate-limited, or audited at the object boundary.
- You need a local stand-in for a remote or out-of-process service.
- Lazy connect / lazy open must be transparent to callers.

## Avoid when

- You only want to add behavior layers around an always-present object — [Decorator](../decorator/) may fit better.
- You are translating an incompatible API — [Adapter](../adapter/).
- Framework middleware, policies, or gates already cover the check.
- A plain function wrapper at the composition root is enough.

## Problem and solution

### Problem and forces

A document workspace offers “Open attachment.” Opening the real binary store spins a network client, decrypts a vault handle, and allocates buffers. Most list views never open anything. Elsewhere, a payment adapter must refuse charges unless the caller passed an authorization token. Forces:

- Callers should keep talking to one stable interface (`DocumentBlob`, `PaymentPort`).
- Real construction and remote I/O should wait until needed.
- Access control and audit must happen *before* the real subject runs — not scattered in every screen.

### Naive approach and why it fails

Construct the real subject in every controller, or sprinkle `if (!authorized) return` beside every call. Lazy-loading becomes copy-pasted null checks. Authz drifts between call sites. Tests either boot real vaults or miss the gate. Changing the access rule means hunting every `open()` / `charge()`.

### Solution

Introduce a **proxy** that implements the same subject interface. Callers depend only on that interface. The proxy decides when to create or reach the real subject, may enforce authz/caching/logging, then forwards. Virtual (lazy), protection, remote, and smart-reference variants differ in *why* they intercept — not in the shape.

### Analogy (original)

A research archive keeps rare film reels in a climate vault. Readers never walk into the vault. They hand a request slip to a clerk at the counter. The clerk checks the badge, logs the pull, and only then walks the aisle to fetch the reel. The clerk is the proxy: same “give me reel X” conversation as the vault itself, with access and laziness in between.

### Structure

| Participant | Role |
|-------------|------|
| Subject | Shared interface (`DocumentBlob`, `PaymentPort`) |
| RealSubject | Expensive or remote implementation |
| Proxy | Same interface; controls access / lifetime / forwarding |
| Client | Depends on Subject; unaware which concrete runs |

```mermaid
classDiagram
  class DocumentBlob {
    <<interface>>
    +open(id) bytes
  }
  class VaultDocumentBlob
  class LazyAuthDocumentProxy {
    -real DocumentBlob
    -token
    +open(id) bytes
  }
  class WorkspaceScreen
  DocumentBlob <|.. VaultDocumentBlob
  DocumentBlob <|.. LazyAuthDocumentProxy
  LazyAuthDocumentProxy --> VaultDocumentBlob : creates/forwards
  WorkspaceScreen --> DocumentBlob : uses
```

## Applicability

### Signals

- Real subject construction appears in constructors of screens that often never call it.
- The same authz/audit preamble is duplicated before every method of one collaborator.
- Remote clients are created “just in case” on every request.
- Tests need a stand-in that records access attempts without opening vaults or payment rails.

### Anti-signals

- The object is cheap and always used — wrapping it only adds noise.
- You need many orthogonal wrappers (logging + metrics + retry) around an always-live object — consider Decorator or middleware.
- The APIs differ and need translation — that is Adapter, not Proxy.
- Laravel policies/gates, HTTP middleware, or API gateway rules already enforce the same check.
- A single `lazy()` helper or promise at the composition root already delays construction.

### Simpler alternative first

1. **Framework middleware / gates / policies** for HTTP and request-scoped authz.
2. **Deferred binding** in the container (`lazy` / factory closure) without a named Proxy type.
3. **Decorator** when the real object always exists and you only add behavior.
4. **Adapter** when the foreign API shape does not match your port.

Adopt Proxy when callers must keep the *same* interface and interception belongs at the object boundary (especially non-HTTP subjects: file vaults, sockets, payment SDKs).

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Proxy |
|----------|-------------------|------------------------------|
| Laravel | Middleware, policies/gates, `lazy()` container bindings, HTTP client middleware | Request authz and pipeline checks belong in middleware/policies — not a hand-rolled Proxy per controller ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | Closure factories at the composition root; stream wrappers only when fitting the stream model | Avoid Proxy classes that merely hide `new` ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Express/Connect middleware; fetch/axios interceptors; lazy `import()` | Middleware ≠ invent Proxy for every route guard. Use Proxy when a domain port must stay sync-shaped while delaying I/O ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): if the only “proxy” work is HTTP auth or logging, the framework pipeline is the supported place — naming GoF Proxy there usually duplicates middleware.

## Implementation

### Steps

1. Name the **Subject** interface the client already calls (`DocumentBlob.open`, `PaymentPort.charge`).
2. Keep or extract the **RealSubject** that does the real I/O.
3. Add a **Proxy** implementing the same interface. Decide the variant: lazy create, protection (authz), remote forward, or caching.
4. Inject the proxy where clients expected the subject. Do not let clients reach the real subject.
5. Forward after the check; fail closed on authz; create the real subject once for lazy variants.
6. Test the gate and the lazy path with a recording fake — do not hit real vaults in unit tests.

### Pseudocode

```text
interface DocumentBlob:
  open(id) -> bytes

class VaultDocumentBlob implements DocumentBlob:
  method open(id): return vault.read(id)

class LazyAuthDocumentProxy implements DocumentBlob:
  field real = null
  field token
  method open(id):
    if not token.allows("document.read"): throw Forbidden
    if real == null: real = new VaultDocumentBlob(config)
    audit("open", id)
    return real.open(id)

// composition root
blob = new LazyAuthDocumentProxy(token, config)
screen = new WorkspaceScreen(blob)
```

### TypeScript sketch (illustration)

```ts
interface DocumentBlob {
  open(id: string): Uint8Array;
}

class VaultDocumentBlob implements DocumentBlob {
  constructor(private readonly endpoint: string) {}
  open(id: string): Uint8Array {
    // expensive remote read — omitted
    return new TextEncoder().encode(`${this.endpoint}:${id}`);
  }
}

class LazyAuthDocumentProxy implements DocumentBlob {
  private real: DocumentBlob | null = null;

  constructor(
    private readonly token: { allows(action: string): boolean },
    private readonly endpoint: string,
    private readonly audit: (event: string, id: string) => void,
  ) {}

  open(id: string): Uint8Array {
    if (!this.token.allows("document.read")) {
      throw new Error("forbidden");
    }
    if (!this.real) {
      this.real = new VaultDocumentBlob(this.endpoint);
    }
    this.audit("open", id);
    return this.real.open(id);
  }
}

// test seam: inject a fake RealSubject via a test double proxy or subclass
```

### PHP sketch (illustration)

```php
interface DocumentBlob
{
    public function open(string $id): string;
}

final class VaultDocumentBlob implements DocumentBlob
{
    public function __construct(private readonly string $endpoint) {}

    public function open(string $id): string
    {
        // expensive remote read — omitted
        return "{$this->endpoint}:{$id}";
    }
}

final class LazyAuthDocumentProxy implements DocumentBlob
{
    private ?DocumentBlob $real = null;

    /** @param callable(string, string): void $audit */
    public function __construct(
        private readonly object $token,
        private readonly string $endpoint,
        private readonly mixed $audit,
    ) {}

    public function open(string $id): string
    {
        if (! $this->token->allows('document.read')) {
            throw new RuntimeException('forbidden');
        }

        $this->real ??= new VaultDocumentBlob($this->endpoint);
        ($this->audit)('open', $id);

        return $this->real->open($id);
    }
}
```

### Testing at the risk boundary

- Risk: authz bypass; eager construction defeating laziness; double-create races; silent forward without audit.
- Assert forbidden tokens never call the real subject (recording fake / spy).
- Assert first successful `open` constructs once; second call reuses the same real instance.
- Assert audit receives the id on allowed paths.
- Keep vault/payment SDKs out of the unit test — inject a fake RealSubject behind a testable proxy constructor if needed.

### Refactor toward / away

- **Toward:** duplicated authz before one port; constructors paying for unused remote clients; need a local façade over a remote API with the same methods.
- **Away:** move HTTP checks into middleware/policies; replace lazy Proxy with container `lazy()` binding; switch to Decorator when the subject is always live and you only add behavior; delete the proxy when the real subject became cheap.

## Trade-offs

### Pros

- Callers keep one interface; interception stays in one type.
- Lazy creation avoids paying for unused heavy subjects.
- Protection and audit can fail closed before real I/O.
- Tests substitute a proxy or spy at the subject seam.

### Cons

- Extra type and lifetime logic to maintain.
- Readers must check whether a dependency is real or surrogate.
- Easy to pile unrelated concerns into one “god proxy.”
- Caching proxies risk stale reads without explicit invalidation rules.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Subject + Real + Proxy |
| Indirection | Harder “go to implementation” |
| Performance | Helps when laziness skips work; hurts if every call pays a thick preamble |
| Testability | Improves when RealSubject is injectable behind the proxy |

### Common misuse

- Naming every wrapper a Proxy when it changes the API (that is Adapter) or only stacks behavior (Decorator).
- Reimplementing framework middleware as domain Proxy classes for HTTP-only checks.
- Creating the real subject in the proxy constructor — defeating lazy intent.
- Soft-failing authz (logging and continuing) instead of failing closed.
- Using Proxy to hide Singleton-style globals.

### Review checklist

1. Do Proxy and RealSubject share the exact Subject interface?
2. Was middleware/gate/policy tried for HTTP concerns first?
3. Is construction of RealSubject deferred until first need (if lazy)?
4. Does authz fail closed with a test proving the real subject was not touched?
5. Is audit/cache policy documented and bounded?
6. Would Decorator or Adapter be the clearer name?
7. Is there an exit path (inject RealSubject directly) when laziness is no longer needed?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Decorator](../decorator/) | Is the real object **always present** and you only add behavior, or do you **control access/lifetime** (lazy, protect, remote)? |
| [Adapter](../adapter/) | Are the interfaces **the same**, or are you **translating** an incompatible API? |
| [Facade](../facade/) | Are you simplifying a **subsystem of many types**, or standing in for **one** subject with the same contract? |
| Framework middleware | Is the pain **HTTP/request pipeline** stages, or a **domain object** boundary? Prefer middleware for the former. |
| [Flyweight](../flyweight/) | Are you sharing immutable state, or controlling access to a subject? |

### Combines with

- **Adapter inside Proxy:** rare — prefer adapting at the composition root, then proxying the adapted port.
- **Remote Proxy + retry/circuit policy:** keep network policy in one place; do not scatter SDK calls.
- **Dependency injection:** bind `DocumentBlob` → `LazyAuthDocumentProxy` in the container.

### Alternatives

- Laravel middleware, policies, gates ([`technologies/laravel/`](../../technologies/laravel/)).
- Container lazy/factory bindings ([`technologies/php/`](../../technologies/php/)).
- HTTP client interceptors / Express middleware ([`technologies/javascript/`](../../technologies/javascript/)).
- [Decorator](../decorator/) for additive behavior on a live object.
- [Adapter](../adapter/) for foreign API shapes.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/proxy | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
