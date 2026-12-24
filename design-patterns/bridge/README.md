# Bridge

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Split a lasting abstraction from its replaceable implementations so each hierarchy can grow without multiplying subclasses. |
| **Also known as** | Handle/Body |

## Summary

Notification *kinds* (alert, digest, receipt) and delivery *channels* (email, push, webhook) both change. Bridge keeps those two axes independent: high-level operations depend on a channel implementor, not on a matrix of subclasses. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer Strategy or a plain channel interface when only one axis varies.

## Use when

- Two independent dimensions of variation would otherwise explode into `AlertEmail`, `AlertPush`, `DigestEmail`, …
- Abstraction-level APIs (compose message, schedule, retry) must stay stable while transport changes.
- Teams or modules own the "what" and the "how" separately.

## Avoid when

- Only the channel (or only the message kind) varies — use Strategy or a map.
- You merely need to wrap one foreign SDK once ([Adapter](../adapter/README.md)).
- A single concrete pipeline is enough for the product horizon.

## Problem and solution

### Problem and forces

A notification module defines rich operations: build payload, apply quiet hours, enqueue. Delivery must work over email, push, and webhook — each with its own client and retry rules. Forces: avoid an N×M subclass grid, let new channels land without editing every notification kind, keep kind-level logic free of transport details.

### Naive approach and why it fails

Subclass per combination (`AlertEmailSender`, `DigestPushSender`, …) or embed `if (channel)` inside every kind. Fails when a new channel forces edits across every kind class, and when tests cannot swap transport without subclassing the kind.

### Solution

Define a refined Abstraction (notification kinds) that holds a reference to an Implementor (channel). Abstractions call `implementor.dispatch(envelope)`. Concrete channels implement that port. Both hierarchies extend independently.

### Analogy (original)

A classroom lesson plan (abstraction) lists activities and timing. The delivery medium — live board, recorded video, or printed worksheet — is chosen separately (implementor). Teachers rewrite plans without rewriting media tooling, and media teams ship a new format without rewriting every lesson.

### Structure

| Participant | Role |
|-------------|------|
| Abstraction | High-level API; holds Implementor |
| RefinedAbstraction | Specialized high-level behavior |
| Implementor | Low-level operations port |
| ConcreteImplementor | One transport or engine |

```mermaid
classDiagram
  class Notification {
    <<abstraction>>
    #channel Channel
    +send()
  }
  class AlertNotification
  class DigestNotification
  class Channel {
    <<interface>>
    +dispatch(envelope)
  }
  class EmailChannel
  class PushChannel
  Notification <|-- AlertNotification
  Notification <|-- DigestNotification
  Notification --> Channel
  EmailChannel ..|> Channel
  PushChannel ..|> Channel
```

## Applicability

### Signals

- Two axes of change (e.g. notification kind × delivery channel, export schema × storage sink) produce a combinatorial subclass list.
- High-level workflow code should not import transport SDKs.
- You expect new implementations *and* new abstractions over the same product life.

### Anti-signals

- Only one axis varies — prefer Strategy or a config → handler map.
- You are adapting one existing foreign class to a port ([Adapter](../adapter/README.md)), not designing dual hierarchies.
- The "implementor" is really a one-shot SDK wrapper with no second abstraction hierarchy.
- Framework middleware or jobs already separate "what to do" from "how to deliver."

### Simpler alternative first

1. One `Channel` interface + inject into a single notification service (Strategy-shaped).
2. A registry `Record<ChannelName, Dispatcher>` with plain functions.
3. Queue a job that already encapsulates transport (Laravel notification channels) before inventing dual class trees.

### Framework-native equivalents

- **Laravel Notifications:** mail / database / broadcast channels already separate message construction from delivery. Prefer that over a hand-rolled Bridge unless you truly need a second abstraction hierarchy. See [`technologies/laravel/`](../../technologies/laravel/README.md).
- **PHP:** composition of a channel interface into a notifier class is often enough without naming it Bridge. See [`technologies/php/`](../../technologies/php/README.md).
- **Node:** pluggable transport modules behind a `dispatch(envelope)` function; avoid dual prototype chains unless both sides grow. See [`technologies/javascript/`](../../technologies/javascript/README.md).

## Implementation

### Steps

1. List the two variation axes; confirm both will grow.
2. Extract Implementor operations the abstraction truly needs (usually a narrow port).
3. Move transport code into ConcreteImplementors.
4. Keep refined abstractions focused on domain sequencing; inject Implementor via constructor.
5. Test abstractions with a fake Implementor; test each ConcreteImplementor in isolation.

### Pseudocode

```text
alert = new AlertNotification(emailChannel)
alert.send(user, payload)
  -> envelope = alert.compose(user, payload)
  -> channel.dispatch(envelope)
```

### TypeScript sketch (illustration)

```ts
interface Channel {
  dispatch(envelope: { to: string; body: string }): void;
}
class EmailChannel implements Channel {
  dispatch(e: { to: string; body: string }) {
    /* SMTP send */
  }
}
abstract class Notification {
  constructor(protected channel: Channel) {}
  abstract compose(to: string, data: string): { to: string; body: string };
  send(to: string, data: string) {
    this.channel.dispatch(this.compose(to, data));
  }
}
class AlertNotification extends Notification {
  compose(to: string, data: string) {
    return { to, body: `ALERT: ${data}` };
  }
}
```

### PHP sketch (illustration)

```php
interface Channel {
    /** @param array{to: string, body: string} $envelope */
    public function dispatch(array $envelope): void;
}
final class EmailChannel implements Channel {
    public function dispatch(array $envelope): void { /* SMTP */ }
}
abstract class Notification {
    public function __construct(protected Channel $channel) {}
    /** @return array{to: string, body: string} */
    abstract protected function compose(string $to, string $data): array;
    public function send(string $to, string $data): void {
        $this->channel->dispatch($this->compose($to, $data));
    }
}
final class AlertNotification extends Notification {
    protected function compose(string $to, string $data): array {
        return ['to' => $to, 'body' => 'ALERT: '.$data];
    }
}
```

### Testing at the risk boundary

Fake `Channel` records envelopes. Assert `AlertNotification` prefixes the body and calls `dispatch` once. Separately assert `EmailChannel` builds the expected transport call — do not couple those tests.

### Refactor toward / away

- **Toward:** from an N×M subclass matrix or `switch (channel)` inside every kind.
- **Away:** collapse to one service + Strategy when the abstraction hierarchy stops growing.

## Trade-offs

### Pros

- Axes of change stay independent; no combinatorial subclass grid.
- Abstractions test against a narrow Implementor fake.
- New channels land without editing refined abstractions.

### Cons

- Two hierarchies to learn; easy to over-split early.
- Abstraction may grow a "god" API that every Implementor must satisfy.
- Looks like Adapter to reviewers if only one concrete Implementor exists.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Dual trees and wiring |
| Indirection | Runtime hop Abstraction → Implementor |
| Performance | Negligible |
| Testability | Strong if ports stay narrow |

### Common misuse

Naming every composition "Bridge." Using Bridge when Adapter (one foreign type) or Strategy (one varying algorithm) would do. Widening Implementor until it mirrors the entire SDK.

### Review checklist

1. Are there truly two independent variation axes?
2. Was Strategy / single interface tried first?
3. Is Implementor a narrow port, not a kitchen-sink SDK mirror?
4. Does each hierarchy have a clear owner or reason to grow?
5. Fake Implementor used in abstraction tests?
6. Could this be Laravel notification channels instead?
7. Exit plan if one axis freezes?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Adapter](../adapter/README.md) | Are you reshaping one *existing* foreign API, or intentionally designing *two hierarchies* that both will grow? |
| [Facade](../facade/README.md) | Are you simplifying a subsystem cluster for clients, or decoupling abstraction from implementation *inside* your design? |
| Strategy | Does only the algorithm/channel vary under a fixed caller, or do high-level types also form a hierarchy? |

### Combines with

- **Abstract Factory:** create matching Implementor families for a product line.
- **Adapter:** ConcreteImplementor may wrap a vendor SDK via Adapter.
- **Decorator:** wrap a Channel Implementor to add logging without touching abstractions.

### Alternatives

Single `Channel` Strategy; config registry; framework notification channels; merge hierarchies when one axis is dead.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/bridge | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
