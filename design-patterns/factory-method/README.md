# Factory Method

| | |
|--|--|
| **Family** | Creational |
| **Intent** | Defer the choice of which concrete product to construct to a replaceable creator hook. |
| **Also known as** | Virtual Constructor |

## Summary

A stable workflow needs *some* product that shares a contract (a notification sender, an export writer, a cache store). The workflow must not hard-code `new ConcreteThing`. Factory Method isolates that construction decision in one overridable step. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a plain function, map, or the framework container when that already solves the pain.

## Use when

- A shared algorithm (dispatch, export, persist) must stay fixed while the concrete collaborator changes by product line, tenant, or environment.
- Adding a new product type should not force edits inside every workflow that consumes the product.
- Tests need a seam that returns a fake product without rewriting the workflow body.

## Avoid when

- Only one concrete product exists for the foreseeable product horizon.
- A lookup table from config key → instance already covers every variant.
- The framework container or a service provider already binds the interface to the right implementation.

## Problem and solution

### Problem and forces

A workflow owns a fixed sequence: validate input, build a payload, send it, record an audit row. Somewhere in that sequence it needs a collaborator that varies — email versus SMS for notifications, CSV versus PDF for file export. Forces collide:

- Keep the workflow text stable so reviewers can trust one path.
- Let each product line introduce its own sender or writer without forking the workflow.
- Keep construction decisions testable without spinning real channels or file systems.

### Naive approach and why it fails

Scatter `new EmailSender()` or `new CsvWriter()` inside the workflow, or grow a giant `switch` on a channel string. Every new channel edits the same method. Tests either hit real infrastructure or copy the switch into fixtures. Coupling spreads: changing construction rules means touching business orchestration.

### Solution

Name a product interface the workflow already understands (`Notifier`, `ExportWriter`). Give the workflow (or a small creator type) a single factory method — `createNotifier()`, `createWriter()` — that returns that interface. Concrete creators override or supply the method and return the matching product. Clients call the workflow; they never name concrete products.

### Analogy (original)

Think of a document editor’s “Share” action. The editor always: gather selection → wrap as a message → deliver → confirm. *How* delivery happens (inbox push, email digest, webhook) is a separate plug. Factory Method is the plug socket on the Share action: the action asks “give me a deliverer,” and each product edition wires a different deliverer into that socket.

### Structure

| Participant | Role |
|-------------|------|
| Product | Contract the workflow depends on (`Notifier`, `ExportWriter`) |
| ConcreteProduct | Real collaborator (`EmailNotifier`, `CsvWriter`) |
| Creator | Declares `createProduct()` and runs the stable workflow |
| ConcreteCreator | Implements `createProduct()` for one product family or edition |

```mermaid
classDiagram
  class Notifier {
    <<interface>>
    +send(message)
  }
  class EmailNotifier
  class SmsNotifier
  class NotificationDispatch {
    +run(message)
    #createNotifier()* Notifier
  }
  class EmailDispatch
  class SmsDispatch
  Notifier <|.. EmailNotifier
  Notifier <|.. SmsNotifier
  NotificationDispatch <|-- EmailDispatch
  NotificationDispatch <|-- SmsDispatch
  NotificationDispatch ..> Notifier : uses
  EmailDispatch ..> EmailNotifier : creates
  SmsDispatch ..> SmsNotifier : creates
```

## Applicability

### Signals

- Several modules construct the same family of collaborators with duplicated `new` / constructor branches.
- A workflow method mixes orchestration with product selection (`if channel === "sms"` then construct).
- Feature flags or tenant editions must swap the product without editing the workflow body.
- Unit tests need a fake product while keeping the real dispatch path under test.

### Anti-signals

- There is only one notifier, writer, or store planned for this product for the next release cycle.
- Config already maps a string key to a pre-bound instance in the container; adding Factory Method would duplicate that map.
- “Creator” subclasses would each contain only a one-line `return new X` with no shared workflow worth inheriting.
- Call sites already receive the collaborator through constructor injection; inventing a factory method adds a second construction story.
- The team wants the pattern name on a PR for optics, not because construction sprawl is measurable.

### Simpler alternative first

1. **Inject the interface** at the call site (constructor or function argument). If one binding per process is enough, stop.
2. **Config map / registry**: `writers["csv"] = new CsvWriter()` resolved once at composition root.
3. **Framework container binding**: bind `Notifier` → `EmailNotifier` in a service provider; resolve where needed.

Adopt Factory Method only when those fail — typically because the *same class* must both own a shared algorithm *and* vary which product that algorithm uses across subclasses or plugged creators.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Factory Method |
|----------|-------------------|--------------------------------------|
| Laravel | Service container + service providers; contextual binding | Laravel’s container already resolves interfaces to concretes. Bind `Notifier::class` in a provider; inject into jobs/controllers. Middleware pipelines solve *request* variation, not product construction — use middleware when the pain is HTTP pipeline stages ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP (without framework) | Constructor injection + a composition root | Keep `new` at the edge; do not sprinkle Factory Method through domain services ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Factory *function* or module export map; middleware only for HTTP | A plain `createNotifier(kind)` function is enough for most apps. Use Express/Connect-style middleware when varying request handling, not when choosing an export writer. Prefer EventEmitter when the pain is fan-out of events, not construction ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual, Laravel 12/13 service container docs): the container is the default place to decide *which* implementation backs an interface for a request or job — not a hand-rolled Singleton or a Creator hierarchy for every binding.

## Implementation

### Steps

1. Name the **product** interface the workflow already needs (`Notifier`, `ExportWriter`). List operations the workflow calls — nothing else.
2. Extract the stable workflow into a creator type (or keep it as a function that receives a `createProduct` hook). Remove all `new ConcreteProduct` from that body.
3. Add `createProduct()` (or the hook) as the only place that returns a product. Start with one concrete creator.
4. Add further concrete creators only when a second product is real — not speculative.
5. Wire creators at the composition root (container, module bootstrap). Clients call `run`, never `createProduct` directly, unless they *are* the composition root.
6. Add one test that substitutes a fake product through the factory hook and asserts workflow outcomes.

### Pseudocode

```text
abstract class NotificationDispatch:
  method run(message):
    notifier = this.createNotifier()   // factory method
    notifier.send(message)
    this.audit(message)

  abstract method createNotifier() -> Notifier

class EmailDispatch extends NotificationDispatch:
  method createNotifier() -> EmailNotifier

class SmsDispatch extends NotificationDispatch:
  method createNotifier() -> SmsNotifier

// composition root
dispatch = pickDispatchFor(tenant)
dispatch.run(message)
```

Functional form (often smaller):

```text
function run(message, createNotifier):
  createNotifier().send(message)
  audit(message)
```

### TypeScript sketch (illustration)

```ts
interface Notifier {
  send(body: string): void;
}

abstract class NotificationDispatch {
  run(body: string): void {
    this.createNotifier().send(body);
  }
  protected abstract createNotifier(): Notifier;
}

class EmailDispatch extends NotificationDispatch {
  protected createNotifier(): Notifier {
    return { send: (body) => console.info("email", body) };
  }
}

// test seam without subclassing:
function runWith(
  body: string,
  createNotifier: () => Notifier,
): void {
  createNotifier().send(body);
}
```

### PHP sketch (illustration)

```php
interface Notifier
{
    public function send(string $body): void;
}

abstract class NotificationDispatch
{
    public function run(string $body): void
    {
        $this->createNotifier()->send($body);
    }

    abstract protected function createNotifier(): Notifier;
}

final class EmailDispatch extends NotificationDispatch
{
    protected function createNotifier(): Notifier
    {
        return new class implements Notifier {
            public function send(string $body): void
            {
                // deliver via mailer adapter
            }
        };
    }
}
```

### Testing at the risk boundary

- Risk: wrong product constructed, or workflow skips send when construction fails.
- Inject a recording fake via a concrete test creator or a `createNotifier` callback.
- Assert `send` was called once with the expected body; do not assert on concrete class names unless the contract requires them.
- Keep infrastructure (SMTP, SMS API) behind the product interface — never in the factory-method unit test.

### Refactor toward / away

- **Toward:** duplicated construction switches inside several workflows; shared steps with diverging products; painful fakes because `new` is buried.
- **Away:** collapse to constructor injection when only one product remains; replace Creator subclasses with a container binding or a one-line factory function when there is no shared algorithm worth inheriting.

## Trade-offs

### Pros

- Workflow code stays free of concrete product types.
- New products plug in by adding a creator (or hook implementation), not by editing every call site of the algorithm.
- Tests substitute fakes at one named seam.
- Makes the construction decision explicit and reviewable.

### Cons

- Creator hierarchies can mirror product hierarchies and grow noisy.
- Readers must jump from workflow to `createProduct` to see what really runs.
- Easy to invent subclasses when a map or container binding would suffice.
- Inheritance-based form couples creators to a base class; the hook/function form is usually lighter.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Extra types: Product, Creator, Concrete* |
| Indirection | Harder “go to implementation” for `send` |
| Performance | Negligible for typical I/O-bound collaborators |
| Testability | Improves when the seam is the only construction path |

### Common misuse

- Naming every `new` wrapper a “Factory” when it returns only one hard-coded type forever.
- Using Factory Method instead of the framework container for process-wide bindings.
- Building a Creator per trivial DTO.
- Hiding side effects (network, disk) inside `createProduct` without documenting them.

### Review checklist

1. Is there a shared workflow that truly must own product construction?
2. Was constructor injection or a config map tried first?
3. Does the product interface match what the workflow calls — no fat API?
4. Is construction reachable only through the factory method / hook?
5. Does at least one test fake the product at that seam?
6. Would Laravel/Node container or middleware already cover this case?
7. Is there an exit path (collapse to injection) if variants shrink to one?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Abstract Factory](../abstract-factory/) | Do you need **one** product for a workflow, or a **matching set** of products that must stay consistent together? |
| [Builder](../builder/) | Is the pain *which type* to construct, or *how to assemble many optional parts* of one object? |
| Simple factory function / map | Do you need subclassing (or a hook owned by the algorithm), or just a lookup at the composition root? |
| Strategy | Are you swapping an *algorithm step*, or swapping *what gets constructed* before a fixed algorithm runs? |

### Combines with

- **Template Method:** the creator’s `run` is often a template; `createProduct` is the hook step.
- **Strategy:** after construction, the product may itself be a strategy object.
- **Dependency injection:** concrete creators are often resolved once by the container, then reused.

### Alternatives

- No pattern: inject `Notifier` directly.
- Framework container binding ([`technologies/laravel/`](../../technologies/laravel/)).
- Plain factory function or registry map ([`technologies/javascript/`](../../technologies/javascript/)).
- [Abstract Factory](../abstract-factory/) when families of related products must be created together.
- [Builder](../builder/) when one product needs stepwise assembly with many optional fields.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/factory-method | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
