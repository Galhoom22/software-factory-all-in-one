# State

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Move state-specific behavior into objects so a context can change behavior when its mode changes. |
| **Also known as** | Objects for States |

## Summary

A context object (payment intent, document lock, cache entry lifecycle) behaves differently in each mode. State puts each mode’s rules in its own type and lets the context delegate. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a plain enum + small functions, or a workflow/state-machine library, when that already removes the pain.

## Use when

- The same public operations mean different things depending on an explicit lifecycle mode.
- Mode-specific rules are branching into large `switch`/`if` trees that edit the same methods every time a mode is added.
- Transitions themselves need clear ownership (which modes may follow which).

## Avoid when

- There are only one or two modes with trivial branches.
- Modes do not change *behavior* — they only label data for display.
- Strategy fits better: the algorithm is chosen by the caller, not by the object’s internal lifecycle.

## Problem and solution

### Problem and forces

An object has a lifecycle: a payment may be `draft`, `authorized`, `captured`, or `failed`; a document may be `editing`, `review`, or `locked`. The same method names (`submit`, `cancel`, `export`) must obey different rules per mode. Forces collide:

- Keep invalid transitions impossible or loudly rejected.
- Avoid one class that grows a combinatorial `switch` on mode.
- Make each mode’s rules reviewable in isolation.

### Naive approach and why it fails

Store a string/enum `status` and branch in every method: `if status === "captured" throw`. Every new status edits every method. Invalid transitions hide in missing `else` arms. Tests must cover the full cross-product inside one class.

### Solution

Introduce a `State` interface with the operations the context exposes. Each concrete state implements those operations for one mode and may ask the context to move to another state. The context holds the current state object and forwards calls. Behavior appears to change class when the state object is replaced.

### Analogy (original)

A payment-provider adapter wraps a charge that moves through authorization modes. While `authorized`, `capture()` talks to the provider; while `draft`, `capture()` is rejected; while `captured`, `capture()` is idempotent no-op. Each mode is a small object the adapter swaps in — not a longer `switch` inside one god method.

### Structure

| Participant | Role |
|-------------|------|
| Context | Public API; holds current state; may expose `transitionTo` |
| State | Interface for mode-specific operations |
| ConcreteState | Rules + allowed transitions for one mode |

```mermaid
classDiagram
  class PaymentIntent {
    -state State
    +capture()
    +cancel()
    +transitionTo(state)
  }
  class State {
    <<interface>>
    +capture(ctx)
    +cancel(ctx)
  }
  class DraftState
  class AuthorizedState
  class CapturedState
  PaymentIntent --> State
  State <|.. DraftState
  State <|.. AuthorizedState
  State <|.. CapturedState
  DraftState ..> PaymentIntent : transitionTo
  AuthorizedState ..> PaymentIntent : transitionTo
```

## Applicability

### Signals

- Lifecycle methods are dominated by `switch (status)` or stacked `if (status === ...)`.
- Adding a mode forces edits across many methods of the same class.
- Invalid transitions are a real product risk (double capture, edit after lock).
- Each mode has several related behaviors, not a single flag check.

### Anti-signals

- Status is display-only; behavior does not change.
- Two modes with one-line differences — an enum + guard is enough.
- The “state” is really a pluggable algorithm chosen by the caller (that is Strategy).
- You need durable workflows across processes — prefer a workflow engine / job state table, not in-memory State objects alone.
- Concrete state classes would each be empty stubs with identical methods.

### Simpler alternative first

1. **Enum + early-return guards** in one class for small lifecycles.
2. **Transition table** (`from, event → to`) data driving a thin executor.
3. **Workflow / state-machine library** when transitions must be audited and persisted.

Adopt State objects when mode-specific behavior is large enough that co-locating it with the mode beats a growing switch.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces State |
|----------|-------------------|--------------------------------|
| Laravel | Model casts + domain services; queues/jobs for async lifecycle; avoid stuffing switches in Eloquent models | Persist status as data; run transitions in an explicit service. Events can notify after transition ([`technologies/laravel/`](../../technologies/laravel/)). |
| Node / JavaScript | Finite-state machine libraries or a plain transition map; Express middleware only for HTTP stages | Middleware is for request pipelines, not domain lifecycle modes ([`technologies/javascript/`](../../technologies/javascript/)). |
| Cache / document editor | Explicit status field + service methods | Start simple; extract State types only when branch weight justifies it. |

Honest claim: most products store status as a column and enforce transitions in one service. GoF State is for when that service’s branching becomes the maintainability problem.

## Implementation

### Steps

1. List modes and the operations that differ per mode. Drop operations that are identical everywhere.
2. Define a `State` interface with those operations, taking the context when transitions are needed.
3. Move each mode’s branches into a concrete state. Context methods become one-line delegates.
4. Decide who owns transitions: context methods, or state objects calling `context.transitionTo(...)`.
5. Persist status at the composition/DB edge if the lifecycle outlives the request.
6. Test illegal transitions and one happy path per mode.

### Pseudocode

```text
class PaymentIntent:
  state = DraftState()
  method capture(): state.capture(this)
  method transitionTo(s): this.state = s

class DraftState:
  method capture(ctx): reject("authorize first")

class AuthorizedState:
  method capture(ctx):
    provider.capture(ctx.id)
    ctx.transitionTo(CapturedState())
```

### TypeScript sketch (illustration)

```ts
interface State {
  capture(ctx: PaymentIntent): void;
}

class PaymentIntent {
  constructor(private state: State) {}
  capture(): void {
    this.state.capture(this);
  }
  transitionTo(state: State): void {
    this.state = state;
  }
}

class AuthorizedState implements State {
  capture(ctx: PaymentIntent): void {
    // call payment-provider adapter, then:
    ctx.transitionTo(new CapturedState());
  }
}

class CapturedState implements State {
  capture(): void {
    /* idempotent */
  }
}
```

### PHP sketch (illustration)

```php
interface State
{
    public function capture(PaymentIntent $ctx): void;
}

final class PaymentIntent
{
    public function __construct(private State $state) {}

    public function capture(): void
    {
        $this->state->capture($this);
    }

    public function transitionTo(State $state): void
    {
        $this->state = $state;
    }
}

final class AuthorizedState implements State
{
    public function capture(PaymentIntent $ctx): void
    {
        $ctx->transitionTo(new CapturedState());
    }
}
```

### Testing at the risk boundary

- Risk: illegal transition succeeds, or legal transition leaves the wrong mode.
- Drive the context through events; assert resulting state type or persisted status.
- Fake the payment-provider adapter; assert it was called only from allowed modes.
- Cover idempotent re-entry for terminal modes (double capture).

### Refactor toward / away

- **Toward:** exploding status switches; duplicated transition guards; modes with multi-method rule sets.
- **Away:** collapse to enum + guards when modes shrink; replace with a persisted transition table when the machine must survive deploys and be audited centrally.

## Trade-offs

### Pros

- Mode rules live with the mode, not in a shared switch.
- Invalid transitions can be rejected locally in the wrong state.
- New modes add a type instead of editing every method (when the interface holds).
- Context public API stays stable while behavior shifts.

### Cons

- More types; readers must chase the current state object.
- Shared data between states tempts fat contexts or back-door getters.
- Transition graphs can become implicit spaghetti across state classes.
- Overkill for labels that barely change behavior.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | One class per mode + interface |
| Indirection | Behavior is not in the context body |
| Performance | Extra virtual calls — rarely the bottleneck |
| Testability | Improves per-mode tests; needs transition coverage |

### Common misuse

- State objects that only wrap an enum with no real behavior split.
- Letting every state mutate unrelated context fields freely.
- Confusing State with Strategy (caller-picked algorithm vs lifecycle mode).
- In-memory State for multi-server workflows without persistence.

### Review checklist

1. Do modes change *behavior*, not just labels?
2. Was enum + guard / transition table tried first?
3. Is the State interface limited to operations that actually vary?
4. Are illegal transitions tested?
5. Is persistence of status explicit at the edge?
6. Could Strategy or a plain function map solve this with less ceremony?
7. Is there an exit path back to a simpler enum when modes collapse?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Strategy](../strategy/README.md) | Does the object’s *internal lifecycle* choose the behavior, or does the *caller* inject an interchangeable algorithm? |
| [Template Method](../template-method/README.md) | Is the variation a fixed skeleton with deferred steps, or a whole mode object swapped over time? |
| Workflow engine | Must transitions survive process restarts and be audited centrally? |

### Combines with

- **Observer:** publish an event after `transitionTo` for cache invalidation or notifications.
- **Singleton caution:** do not make state objects global; keep them owned by the context instance.
- Payment-provider adapters often sit behind State’s `capture` implementations.

### Alternatives

- Enum + guarded methods.
- Data-driven transition table.
- Strategy when the caller selects the algorithm independently of lifecycle.
- Framework job/workflow status fields for durable async processes.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/state | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
