# Mediator

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Route colleague communication through a hub to cut N-to-N coupling. |
| **Also known as** | Intermediary, Controller (UI sense — informal) |

## Summary

Many colleagues (editor panes, notification channels, payment and export services) must coordinate without each importing all others. A Mediator hub owns the interaction rules. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a small application service or framework events when a full hub would be heavier than the graph it replaces.

## Use when

- Colleague objects form a dense web of direct calls that changes often.
- Interaction rules belong in one place (dialog flow, multi-pane editor, multi-channel notify orchestration).
- Adding a colleague should not force edits to every other colleague.

## Avoid when

- Two objects talking is enough — a direct call or small function wins.
- You only need broadcast “state changed” fan-out — that is Observer / events.
- A god-object Mediator would centralize *all* business logic instead of interaction routing.

## Problem and solution

### Problem and forces

A document editor has a toolbar, outline pane, preview, and autosave status. Or a notification subsystem must coordinate email, push, and in-app inbox when a payment succeeds. Forces collide:

- Colleagues must react to each other without each holding references to all peers.
- Interaction rules (when to refresh preview, when to suppress duplicate mail) change more often than colleague internals.
- Tests should fake the hub or one colleague without standing up the whole mesh.

### Naive approach and why it fails

Wire every colleague to every other: toolbar calls preview and outline; outline calls preview and autosave; payment adapter calls three notifiers that call each other for dedupe. The graph becomes N². Adding a cache warm-up step edits five constructors. Cycles appear. Unit tests need the whole clique.

### Solution

Introduce a Mediator that colleagues notify with coarse events (“selection changed,” “payment captured”). The Mediator decides which colleagues to update and in what order. Colleagues know only the Mediator (or a narrow port), not each other. Interaction policy lives in one type.

### Analogy (original)

A live studio control room: camera ops, captioner, and playlist desk never shout cues at each other. Each presses a talkback button to the director’s desk. The director decides who goes live next and who stays muted. The director’s desk is the Mediator — it owns the interaction rules, not the craft of framing or captioning.

### Structure

| Participant | Role |
|-------------|------|
| Mediator | Interface for colleague notifications / routing API |
| ConcreteMediator | Encodes interaction rules; holds colleague references |
| Colleague | UI pane, notifier, export service — talks only via mediator |
| ConcreteColleague | Specific participant that sends/receives through the hub |

```mermaid
classDiagram
  class Mediator {
    <<interface>>
    +notify(sender, event)
  }
  class EditorHub
  class Toolbar
  class PreviewPane
  class Autosave
  Mediator <|.. EditorHub
  EditorHub --> Toolbar
  EditorHub --> PreviewPane
  EditorHub --> Autosave
  Toolbar --> Mediator : notify
  PreviewPane --> Mediator : notify
  Autosave --> Mediator : notify
```

## Applicability

### Signals

- Colleague-to-colleague call graphs are dense or cyclic.
- Interaction policy changes independently of colleague internals.
- Adding a participant currently forces edits across many peers.

### Anti-signals

- Only two collaborators — a direct method call is clearer.
- You need many independent listeners for “something happened” with no central choreography — Observer / EventEmitter / framework events fit better.
- The proposed Mediator would own domain rules *and* persistence *and* UI — that is a god object, not a hub.
- An application service already orchestrates the flow without peer wiring.

### Simpler alternative first

1. Direct calls between two objects.
2. A plain orchestrator function / application service that calls colleagues in order.
3. Framework events (Laravel events/listeners, Node `EventEmitter`) for fan-out without choreography.

Promote to Mediator when peers must stay ignorant of each other *and* the routing rules are non-trivial and centralized.

### Framework-native equivalents

| Platform | Nearby feature | Honesty note |
|----------|----------------|--------------|
| Laravel | Events + listeners; sometimes a single Action/Service class | Events are closer to **Observer** (publish/subscribe). A Mediator is explicit choreography: “when A, then B then C.” Do not rename every EventDispatcher a Mediator. |
| Node | `EventEmitter`, small orchestrator modules | Same split: emit/listen ≠ mediated dialog flow. Use an orchestrator object when order and veto rules matter. |
| UI kits | Form/dialog controllers | A dialog controller often *is* a Mediator for child widgets — use that shape without extra ceremony. |

Honest claim: middleware is Chain of Responsibility; jobs are Command; events are usually Observer. Mediator earns its name when colleagues communicate *through* a hub that encodes interaction policy.

## Implementation

### Steps

1. List colleagues and the events they must exchange (not their full APIs).
2. Define a narrow Mediator port (`notify(sender, event)` or typed methods).
3. Move peer-to-peer calls into the ConcreteMediator; colleagues call only the port.
4. Keep domain work inside colleagues — the hub routes, it does not become the domain model.
5. Test hub policy with fake colleagues; test colleagues with a fake mediator.

### Pseudocode

```text
toolbar.onClick(Bold) -> mediator.notify(toolbar, SelectionStyleChanged)
mediator -> preview.refresh(style)
mediator -> autosave.markDirty()
```

### TypeScript sketch (illustration)

```ts
type Event = { type: "selectionChanged" } | { type: "exportRequested" };

interface Mediator {
  notify(sender: object, event: Event): void;
}

class EditorHub implements Mediator {
  constructor(
    private preview: { refresh(): void },
    private autosave: { markDirty(): void },
    private exporter: { enqueue(): void },
  ) {}
  notify(sender: object, event: Event) {
    if (event.type === "selectionChanged") {
      this.preview.refresh();
      this.autosave.markDirty();
    } else if (event.type === "exportRequested") {
      this.exporter.enqueue();
    }
  }
}

class Toolbar {
  constructor(private hub: Mediator) {}
  bold() { this.hub.notify(this, { type: "selectionChanged" }); }
}
```

### PHP sketch (illustration)

```php
interface Mediator {
    /** @param object $sender */
    public function notify(object $sender, string $event): void;
}

final class EditorHub implements Mediator {
    public function __construct(
        private PreviewPane $preview,
        private Autosave $autosave,
        private ExportQueue $exporter,
    ) {}
    public function notify(object $sender, string $event): void {
        if ($event === 'selectionChanged') {
            $this->preview->refresh();
            $this->autosave->markDirty();
        } elseif ($event === 'exportRequested') {
            $this->exporter->enqueue();
        }
    }
}

final class Toolbar {
    public function __construct(private Mediator $hub) {}
    public function bold(): void { $this->hub->notify($this, 'selectionChanged'); }
}
```

### Testing at the risk boundary

- Hub: given event X, assert colleagues Y and Z were called (fakes/spies).
- Colleague: assert it only calls `mediator.notify` with the expected event.
- Reject tests that require the full UI graph to prove routing.

### Refactor toward / away

- **Toward:** N-to-N imports among panes/services; duplicated “after payment notify everyone” scripts.
- **Away:** replace with a short orchestrator function or events when the hub shrinks to linear fan-out with no policy.

## Trade-offs

### Pros

- Colleagues stay decoupled; interaction policy has one home.
- Adding a participant edits the hub, not every peer.
- Hub and colleagues test in isolation with fakes.

### Cons

- ConcreteMediator can bloat into a god object if it absorbs domain logic.
- Indirect flow is harder to read than a straight-line orchestrator for simple cases.
- Overusing Mediator for pure fan-out duplicates Observer/events poorly.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Hub + colleague ports |
| Indirection | Behavior lives in `notify` branches |
| Performance | Usually fine; watch chatty notify storms |
| Testability | Strong if the hub stays a pure router |

### Common misuse

- “Mediator” that is really an EventEmitter rename.
- Stuffing validation, persistence, and UI into the hub.
- Introducing a hub for two classes that called each other once.

### Review checklist

1. Was the peer graph actually dense or cyclic?
2. Direct call / orchestrator function / events tried first?
3. Does the hub only route, or has it stolen domain work?
4. Colleagues lack imports of other colleagues?
5. Hub policy covered by fake-colleague tests?
6. Observer/events chosen instead when only fan-out is needed?
7. Exit path: shrink to an application service when policy simplifies?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Observer](../observer/README.md) | Do subjects *broadcast* state changes to unknown listeners (Observer), or does a *hub own choreography* among known colleagues (Mediator)? If listeners register freely and the subject ignores who they are, choose Observer. If A must trigger B then C with veto/order rules and peers must not know each other, choose Mediator. |
| [Facade](../facade/README.md) | Is the object a *narrow API over a subsystem for outsiders*, or a *router among internal peers*? Outsiders → Facade; peer dialog → Mediator. |
| Application service | Is the orchestrator called from the outside as a use-case, with no colleague callbacks into it? That may be enough without the Mediator name. |

### Combines with

- **Observer:** hub subscribes to external events, then mediates internal colleagues.
- **Command:** hub turns UI intents into Commands for undoable editor actions.
- **Memento:** hub triggers save/restore of document snapshots around mediated flows.

### Alternatives

- Direct calls (two colleagues).
- Linear application service / orchestrator function.
- Framework events / EventEmitter (Observer-shaped fan-out).
- No pattern when one module already owns the flow.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/mediator | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
