# Chain of Responsibility

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Pass a request along a handler pipeline until one (or each) handles it. |
| **Also known as** | Chain of Command (loosely; prefer the GoF name) |

## Summary

A request needs ordered, replaceable processing steps — auth check, rate limit, payload sanitize, then the real action. Chain of Responsibility links handlers so the sender never hard-wires who runs next. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer framework middleware or a plain function pipeline when that already removes the pain.

## Use when

- Several independent handlers may process, enrich, or short-circuit the same request.
- Handler order matters and must stay configurable without editing the sender.
- New handlers should plug in without rewriting existing handlers’ bodies.

## Avoid when

- A single function or fixed two-step call already covers every case on the product horizon.
- Every request must run *all* steps and you only need wrapping (see Decorator) rather than “who handles.”
- The platform’s middleware / pipeline API already owns ordering and short-circuit rules.

## Problem and solution

### Problem and forces

An inbound request (HTTP call, queued notification, export job kickoff) must pass through several optional gates: authenticate, throttle, strip PII, choose a channel, then deliver. Forces collide:

- The entry point must stay thin — it should not name every gate.
- Gates must be reorderable and individually testable.
- A gate may stop the chain (reject) or pass the request onward; callers must not care which concrete gate decides.

### Naive approach and why it fails

Nest conditionals inside one controller or service: `if (!auth) …; if (rateLimited) …; if (needsSanitize) …; send()`. Adding a new gate edits the same method. Order becomes tribal knowledge in comments. Tests either exercise the whole nest or duplicate branches in fixtures. Coupling grows: every gate knows about the others because they share one procedural body.

### Solution

Give each gate the same handler contract: accept a request (and optionally a `next` continuation). Link handlers into a chain (or register them in an ordered pipeline that *behaves* as a chain). The sender hands the request to the head. Each handler either handles/short-circuits or forwards. Clients depend only on the head’s interface, not on the cast of handlers.

### Analogy (original)

A payment-provider adapter’s inbound webhook hits a desk with stacked trays: verify signature → map provider codes → idempotency check → apply credit. Each tray worker either stamps “done / reject” or slides the envelope to the next tray. The webhook entry never lists the workers; it only drops the envelope on the first tray.

### Structure

| Participant | Role |
|-------------|------|
| Handler | Contract: handle request, optionally forward |
| ConcreteHandler | One gate (auth, throttle, sanitize, deliver) |
| Client / Sender | Builds or obtains the chain head and submits the request |
| Request | The payload moving along the chain |

```mermaid
classDiagram
  class Handler {
    <<interface>>
    +setNext(handler) Handler
    +handle(request) Result
  }
  class AuthHandler
  class ThrottleHandler
  class DeliverHandler
  class Client
  Handler <|.. AuthHandler
  Handler <|.. ThrottleHandler
  Handler <|.. DeliverHandler
  AuthHandler --> ThrottleHandler : next
  ThrottleHandler --> DeliverHandler : next
  Client --> Handler : submits to head
```

## Applicability

### Signals

- Multiple independent processors may accept, enrich, reject, or forward the same request.
- Order of processors is a product rule, not an accident of call nesting.
- Adding a processor should not force edits inside sibling processors.

### Anti-signals

- Only one processing step exists (or will exist) for this path.
- You need every wrapper to always run around a core object (logging + caching + metrics) — that is usually Decorator, not “who handles.”
- A flat ordered list of functions (`pipe(req, [a, b, c])`) already reads clearly and needs no object graph.
- The framework middleware / HTTP kernel already owns registration, order, and short-circuit.

### Simpler alternative first

1. One function that calls helpers in order.
2. An array of `(request) => request | stop` functions reduced left-to-right.
3. Framework middleware (Laravel HTTP middleware / Express-style `next`) — verify it covers order and termination before inventing a Handler class hierarchy.

Prove those fail (unreadable nest, untestable gates, or missing short-circuit) before adopting a GoF-shaped chain.

### Framework-native equivalents

| Platform | What already behaves like a chain | Honesty note |
|----------|-----------------------------------|--------------|
| Laravel | HTTP middleware stack; `Pipeline` for arbitrary pipes | Prefer middleware for HTTP. A custom `Handler` hierarchy on top of middleware is usually noise. |
| Node (Express / Connect style) | `(req, res, next)` middleware | Same idea: ordered list + `next()`. Do not re-implement unless you leave that stack. |
| Node (generic) | A small `compose(middlewares)` function | Enough for non-HTTP pipelines (notification filters, export pre-checks). |

Claim only what the platform documents: middleware *is* Chain of Responsibility for request pipelines. Queue job middleware (Laravel) is a related pipeline, not a free pass to invent parallel Handler trees.

## Implementation

### Steps

1. Name the request type and the outcome (continue / stop / result).
2. Define the smallest handler contract (`handle` + optional `next`).
3. Implement one concrete handler per real gate; keep each under a few lines of decision logic.
4. Assemble the chain (or register middleware) in one composition root — not inside handlers.
5. Cover short-circuit and happy-path with focused tests at the chain head.

### Pseudocode

```text
head = auth.then(throttle).then(deliver)
client.submit(request) -> head.handle(request)
  auth: if fail -> stop; else next.handle(request)
  throttle: if limited -> stop; else next.handle(request)
  deliver: send notification / write export / call payment adapter
```

### TypeScript sketch (illustration)

```ts
type Result = { ok: true } | { ok: false; reason: string };
type Handler = (req: { userId: string }, next: () => Result) => Result;

const auth: Handler = (req, next) =>
  req.userId ? next() : { ok: false, reason: "unauthenticated" };

const throttle: Handler = (_req, next) => next(); // stub: real limiter here

const deliver: Handler = (_req, _next) => ({ ok: true });

function chain(handlers: Handler[]): (req: { userId: string }) => Result {
  const run = (i: number, req: { userId: string }): Result =>
    i >= handlers.length ? { ok: true } : handlers[i](req, () => run(i + 1, req));
  return (req) => run(0, req);
}

const handle = chain([auth, throttle, deliver]);
```

### PHP sketch (illustration)

```php
interface Handler {
    public function setNext(?Handler $next): Handler;
    /** @param array{userId:string} $request */
    public function handle(array $request): array;
}

abstract class BaseHandler implements Handler {
    private ?Handler $next = null;
    public function setNext(?Handler $next): Handler { $this->next = $next; return $next ?? $this; }
    protected function forward(array $request): array {
        return $this->next?->handle($request) ?? ['ok' => true];
    }
}

final class AuthHandler extends BaseHandler {
    public function handle(array $request): array {
        return ($request['userId'] ?? '') === ''
            ? ['ok' => false, 'reason' => 'unauthenticated']
            : $this->forward($request);
    }
}
```

### Testing at the risk boundary

- Assert an early handler stops the chain (later handlers never run — spy or counter).
- Assert a valid request reaches the terminal handler.
- Prefer fakes for side-effecting terminals (notifier, payment adapter, export writer).

### Refactor toward / away

- **Toward:** nested `if` gates in one service; duplicated pre-checks across controllers.
- **Away:** collapse to a function list or framework middleware when the custom Handler types add no rule the platform lacks.

## Trade-offs

### Pros

- Sender stays decoupled from which gate handles or rejects a request.
- New gates plug in at the composition root without editing sibling handlers.
- Each handler is a small, independently testable unit.

### Cons

- Debugging “who stopped the request?” needs logging or a trace id across the chain.
- Guaranteeing *exactly one* handler can be awkward if several could claim the request.
- Easy to grow a long opaque pipeline that hides business rules.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Handler types + wiring at the composition root |
| Indirection | Jump-to-definition hops through `next` / middleware |
| Performance | Usually cheap; watch N I/O-bound gates on hot paths |
| Testability | Improves per gate; integration tests still need the assembled chain |

### Common misuse

- Rebuilding Laravel/Express middleware as a custom Handler tree “for purity.”
- Putting unrelated business logic in every handler so the chain becomes a distributed god object.
- Using a chain when a single Strategy or function would suffice.

### Review checklist

1. Problem named as ordered optional gates / short-circuit?
2. Function list or framework middleware tried first?
3. Composition root owns order — handlers do not construct siblings?
4. Short-circuit and success paths tested?
5. No product-specific names leaked into forever-generic sketches?
6. Exit path: collapse to middleware or a pipe of functions when custom types stop earning keep?
7. Names reveal the gate (`AuthHandler`), not `Helper` / `Manager`?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Decorator](../decorator/README.md) | Do you need *ordered optional handlers that may stop the request*, or *stacked wrappers that always add behavior around the same core object*? If every layer must run and the object identity stays “one service,” prefer Decorator (or middleware that always calls `next`). If any step may refuse and skip the rest, prefer Chain. |
| [Proxy](../proxy/README.md) | Is the stand-in controlling access to *one* real subject, or are you routing among *many peer processors*? Proxy = one surrogate; Chain = pipeline of peers. |
| Pipeline / middleware (framework) | Does the platform already register ordered gates? If yes, use it — naming your classes “Chain of Responsibility” adds no behavior. |

### Combines with

- **Command:** each handler may enqueue a Command instead of doing work inline.
- **Decorator:** a terminal handler’s collaborator can itself be a decorated notifier or cache store.
- **Template Method:** rare — a base handler can fix “log → decide → forward” while subclasses supply the decide step; prefer composition first.

### Alternatives

- Ordered array of functions / `Pipeline` (simplest).
- Framework HTTP or job middleware.
- Single Strategy when only the *algorithm* varies, not a sequence of gates.
- No pattern: one clear function with early returns.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/chain-of-responsibility | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
