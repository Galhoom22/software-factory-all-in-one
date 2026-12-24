# Observer

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Let many dependents react when one subject’s interesting state changes, without the subject naming those dependents. |
| **Also known as** | Publish-Subscribe (when the channel is named; still the same one-to-many idea) |

## Summary

A subject owns state that several side effects care about — refresh a document preview, invalidate cache entries, enqueue a notification. Observer keeps the subject free of hard-coded fan-out lists: dependents subscribe, the subject notifies. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer Laravel events/Eloquent observers or Node `EventEmitter` when they already remove the pain.

## Use when

- One object’s change must reach an open-ended set of reactions without editing the subject each time a reaction is added.
- Reactions must register and unregister at runtime (feature flags, per-request listeners, plugin hooks).
- Tests need to assert that a change was published without running every real side effect.

## Avoid when

- Only one caller cares about the change and a direct method call is clearer.
- The framework event bus or `EventEmitter` already covers subscribe/notify for this surface.
- You need a guarantee that every listener finished successfully before the subject continues — Observer is usually fire-and-forget unless you add that contract yourself.

## Problem and solution

### Problem and forces

A core object changes — a document buffer after an edit, a cache entry after a write, a payment status after capture. Several reactions must run: refresh a preview pane, drop related cache keys, send a notification. Forces collide:

- Keep the core object focused on its own state rules.
- Allow new reactions without opening and editing the core object.
- Keep reactions independently testable and removable.

### Naive approach and why it fails

Hard-code every reaction inside the mutator: `save()` calls `preview.refresh()`, `cache.forget(...)`, `mailer.notify(...)`. Each new reaction edits the same method. Tests pull in every side effect. Optional reactions require flags inside the core path. Coupling becomes a permanent fan-out list owned by the wrong type.

### Solution

Give the subject a small subscription API (`attach` / `detach` / `notify`, or framework equivalents). Observers implement a narrow update hook. When state that matters changes, the subject notifies attached observers; each observer decides what to do. The subject never imports concrete reaction classes.

### Analogy (original)

In a document editor, the text buffer is the subject. The outline pane, the dirty-flag indicator, and a “notify collaborators” hook are observers. Typing updates the buffer once; interested panes subscribe and refresh themselves. The buffer does not know the outline’s layout code.

### Structure

| Participant | Role |
|-------------|------|
| Subject | Holds attach/detach/notify; owns the interesting state |
| Observer | Narrow update interface |
| ConcreteSubject | Stores state; notifies after change |
| ConcreteObserver | Reacts (cache invalidation, notification, UI refresh) |

```mermaid
classDiagram
  class Subject {
    <<interface>>
    +attach(observer)
    +detach(observer)
    +notify()
  }
  class Observer {
    <<interface>>
    +update(subject)
  }
  class DocumentBuffer {
    +insert(text)
    +getText()
  }
  class CacheInvalidator
  class CollabNotifier
  Subject <|.. DocumentBuffer
  Observer <|.. CacheInvalidator
  Observer <|.. CollabNotifier
  DocumentBuffer --> Observer : notifies
  CacheInvalidator ..> DocumentBuffer : reads
  CollabNotifier ..> DocumentBuffer : reads
```

## Applicability

### Signals

- A mutator method lists several unrelated side effects that grow every sprint.
- Plugins or modules need to react to the same change without editing the core type.
- You need runtime subscribe/unsubscribe (per session, per request, feature-flagged).
- Tests want to record “was notified” without running mail, HTTP, or disk.

### Anti-signals

- Exactly one consumer will ever care; a direct call is clearer and safer.
- Ordering and transactional success across all reactions are hard requirements and Observer’s default notify loop cannot promise them.
- The “observers” only exist to hide a circular dependency you should break with a third module instead.
- You are reinventing Laravel’s event dispatcher or Node’s `EventEmitter` in application code.
- Fan-out is really a pipeline of stages that must each transform the payload — that is closer to Chain of Responsibility or middleware.

### Simpler alternative first

1. **Direct call** to one collaborator injected into the subject.
2. **Framework events**: dispatch a domain event; register listeners at the composition root.
3. **Callback list** of plain functions if you need lightweight fan-out without types.

Adopt a hand-rolled Observer hierarchy only when those fail — typically a domain subject that must stay framework-agnostic *and* support dynamic attach/detach with a shared update contract.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Observer |
|----------|-------------------|--------------------------------|
| Laravel | `Event::dispatch` / event classes + listeners; Eloquent model observers (`Model::observe`, `ObservedBy`) | Laravel’s dispatcher is the productized Observer for app-wide reactions. Eloquent observers cover model lifecycle hooks without a custom Subject type ([`technologies/laravel/`](../../technologies/laravel/)). |
| Node / JavaScript | `EventEmitter` (`on` / `once` / `emit` / `removeListener`) | Built-in one-to-many notification. Prefer it over a custom Observer class for process-local events ([`technologies/javascript/`](../../technologies/javascript/)). |
| HTTP | Middleware / request lifecycle hooks | Use middleware when the pain is request/response stages, not domain-state fan-out. |

Verified claim (Laravel 13 events / Eloquent docs; Node.js `events` module): prefer the platform bus for application reactions; keep a custom Subject only when the domain object itself must own subscription semantics independent of the framework.

## Implementation

### Steps

1. Name the **subject** and the state change that outsiders care about (document text, cache key, payment status).
2. Define a narrow `Observer` update hook — pass the subject or a small event payload, not the whole world.
3. Add attach/detach (or use the framework bus) on the subject. Notify only after the state write succeeds.
4. Move each side effect into its own observer/listener. Delete hard-coded calls from the mutator.
5. Register observers at the composition root (or via Laravel discovery / `EventEmitter.on`).
6. Add one test that attaches a recording observer and asserts notify after a change.

### Pseudocode

```text
class DocumentBuffer:
  observers = []
  method attach(o): observers.add(o)
  method detach(o): observers.remove(o)
  method notify():
    for o in observers: o.update(this)
  method insert(text):
    this.text += text
    this.notify()

class CacheInvalidator:
  method update(buffer):
    cache.forget(keysFor(buffer))
```

### TypeScript sketch (illustration)

```ts
interface Observer {
  update(subject: DocumentBuffer): void;
}

class DocumentBuffer {
  private text = "";
  private observers: Observer[] = [];
  attach(o: Observer): void {
    this.observers.push(o);
  }
  insert(chunk: string): void {
    this.text += chunk;
    for (const o of this.observers) o.update(this);
  }
  getText(): string {
    return this.text;
  }
}

const cacheDrop: Observer = {
  update(buf) {
    console.info("invalidate", buf.getText().length);
  },
};
```

### PHP sketch (illustration)

```php
interface Observer
{
    public function update(DocumentBuffer $subject): void;
}

final class DocumentBuffer
{
    /** @var list<Observer> */
    private array $observers = [];
    private string $text = '';

    public function attach(Observer $o): void
    {
        $this->observers[] = $o;
    }

    public function insert(string $chunk): void
    {
        $this->text .= $chunk;
        foreach ($this->observers as $o) {
            $o->update($this);
        }
    }

    public function getText(): string
    {
        return $this->text;
    }
}
```

### Testing at the risk boundary

- Risk: silent miss (forgot notify) or duplicate notify on nested updates.
- Attach a recording fake; assert it ran once after `insert`.
- Prefer framework event fakes (`Event::fake`, spy on `EventEmitter`) when using platform buses.
- Do not assert on concrete observer class lists inside the subject — assert on observable outcomes.

### Refactor toward / away

- **Toward:** mutators that accumulate unrelated side effects; plugins that cannot hook changes without editing core.
- **Away:** collapse to a direct call when only one reaction remains; replace custom Subject with Laravel events or `EventEmitter` when the app already lives on that platform.

## Trade-offs

### Pros

- Subject stays free of concrete reaction types.
- New reactions register without editing the core mutator.
- Runtime attach/detach supports plugins and per-request hooks.
- Tests can record notifications at a single seam.

### Cons

- Update order is easy to get wrong; observers may depend on each other accidentally.
- Cascading notifies can cause surprising re-entrancy.
- Debugging “who reacted?” needs logging or a bus with introspection.
- Pushing rich payloads couples observers to subject internals.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Subscription list + lifecycle rules |
| Indirection | Harder to see all effects of a write |
| Performance | O(n) notify; fine until n is large or work is heavy — then queue |
| Testability | Improves with recording observers; worsens if notify is hidden |

### Common misuse

- Using Observer as a global event soup with no named events or ownership.
- Notifying before the state write is durable (listeners see lies).
- Observers that mutate the subject and re-enter `notify` without a guard.
- Reimplementing Laravel’s dispatcher or Node `EventEmitter` for no isolation reason.

### Review checklist

1. Is fan-out real (multiple independent reactions), not one call dressed up?
2. Was a direct call or framework event bus tried first?
3. Does notify run only after successful state change?
4. Is the observer interface narrow (event or subject query), not a kitchen sink?
5. Is there a test that proves notification without real I/O?
6. Are detach / unsubscribe paths defined where leaks matter?
7. Would middleware or a job queue be the honest place for heavy work?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Mediator](../mediator/README.md) | Do peers need a hub to talk *to each other*, or does one subject only broadcast “I changed”? |
| [Chain of Responsibility](../chain-of-responsibility/README.md) | Must exactly one handler consume the request along a line, or should every subscriber react? |
| Event bus / pub-sub | Do you need a named channel across modules (bus), or a subject-owned subscription list? |

### Combines with

- **State / document editor:** state transitions publish events observers use for cache and notifications.
- **Command:** completed commands notify observers for audit or UI refresh.
- Framework listeners often *are* the Observer implementation — keep domain events small and let the bus fan out.

### Alternatives

- Direct collaborator call (one reaction).
- Laravel events / Eloquent observers; Node `EventEmitter`.
- Explicit callback parameter for a single optional hook.
- Queue/job dispatch when reactions must be durable and async.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/observer | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
