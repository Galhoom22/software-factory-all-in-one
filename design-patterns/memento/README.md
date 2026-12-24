# Memento

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Capture and restore an object's internal state without breaking encapsulation. |
| **Also known as** | Token / snapshot |

## Summary

A form wizard, checkout draft, or export-job runner needs rollback: restore prior internals without exposing private fields to the UI or caretaker. Memento lets the originator export an opaque snapshot the caretaker stores, then hand it back for restore. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer command objects with inverse actions, framework form state, or bounded event logs when those already give safe rollback.

## Use when

- Undo/redo, draft rollback, or mid-wizard “back” must restore private state.
- State to save is encapsulated and must not leak to the caretaker or UI layer.
- Snapshot history is scoped and bounded (depth limit, session lifetime).

## Avoid when

- A public DTO copy is enough because fields are already part of the API.
- You need full audit/event sourcing — that is a different design.
- Unbounded snapshots would exhaust memory.
- Command/undo stack with explicit inverses already covers the product.

## Problem and solution

### Problem and forces

A multi-step checkout computes tax, discount eligibility, and fraud-score hints inside a `CheckoutDraft` object. The customer may back out of card entry and return to the address step. An export job similarly checkpoints progress so a failed PDF pass can resume without re-reading every source row. Forces:

- Private fields (eligibility rules, partial hashes, cursor offsets) must stay hidden from the UI and job runner.
- Rollback must restore *exactly* the prior internal state — not a guess rebuilt from public props.
- History depth must stay bounded so drafts and jobs do not exhaust memory.

### Naive approach and why it fails

Expose getters for every private field and let the UI deep-copy a DTO. Encapsulation dies; future internal fields require UI updates. Or serialize the whole object to JSON in the controller — caretakers learn secrets, and restore becomes a second public constructor. Or keep a giant undo stack of full clones with no opacity and no depth cap.

### Solution

The **originator** (`CheckoutDraft`, `ExportJob`) creates a **memento**: an opaque token only it can interpret. A **caretaker** (wizard controller, job runner) stores and returns mementos without reading their insides. Restore asks the originator to rehydrate from the token. Narrow the memento’s public API to nothing useful for outsiders (or use language features that hide fields).

### Analogy (original)

A hotel front desk keeps guest folio adjustments in a sealed pouch clipped to the room key sleeve. Night auditors may stack pouches chronologically when a guest disputes a charge, but they do not open them — only the property management system that sealed the pouch can unfold it and restore the folio line. The pouch is the memento; the desk drawer is the caretaker.

### Structure

| Participant | Role |
|-------------|------|
| Originator | Creates/restores mementos from private state |
| Memento | Opaque snapshot; narrow or empty public API |
| Caretaker | Stores history; never inspects memento contents |
| Client | Asks caretaker to undo/redo; talks to originator for edits |

```mermaid
classDiagram
  class CheckoutDraft {
    -taxRules
    -fraudHints
    +editAddress()
    +save() Memento
    +restore(Memento)
  }
  class CheckoutMemento {
    <<opaque>>
  }
  class WizardCaretaker {
    -history stack
    +push(Memento)
    +undo() Memento
  }
  class CheckoutScreen
  CheckoutDraft ..> CheckoutMemento : creates
  CheckoutDraft ..> CheckoutMemento : restores
  WizardCaretaker --> CheckoutMemento : stores
  CheckoutScreen --> CheckoutDraft
  CheckoutScreen --> WizardCaretaker
```

## Applicability

### Signals

- Undo/back must restore private fields the UI should never display.
- Deep-copying public props loses internal cursors, caches, or eligibility flags.
- Multiple modules started reading “just one more” private field to implement rollback.
- Export or payment drafts need checkpoints with a hard history limit.

### Anti-signals

- All meaningful state is already a public DTO — a plain copy/stack suffices.
- You need a durable audit log of every change for compliance — prefer events.
- History would be unbounded (every keystroke forever) without a product decision on depth.
- Command objects with explicit `undo()` already invert each action cleanly.
- Framework form libraries already snapshot field values for the wizard you are building.

### Simpler alternative first

1. **Command with inverse** — store operations, not state, when each edit has a clear undo.
2. **Public immutable snapshot DTO** — when nothing private must be hidden.
3. **Framework form/wizard state** — session-backed step data without a custom memento type.
4. **Bounded event list** — rebuild state by replay when auditability matters more than opacity.

Adopt Memento when encapsulation of the originator is the non-negotiable force.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Memento |
|----------|-------------------|--------------------------------|
| Laravel | Session flash / validated form requests; job middleware + stored job payload versions | Do not invent Memento for HTTP form “back” if session step data already holds the public fields ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | Value objects + explicit snapshot methods returning opaque classes in the same package | Keep memento classes package-private where the language allows ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | Immutable state trees (copy-on-write) for UI; redo stacks of patches | For UI-only state, an immutable store often beats classical Memento. Reserve Memento for domain objects with true private fields ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual): Memento earns its keep when the caretaker must be forbidden from reading internals — if the caretaker already owns all fields, you have a plain history stack, not Memento.

## Implementation

### Steps

1. Identify the **originator** whose private state must round-trip (`CheckoutDraft`, `ExportJob`).
2. Define a **memento** type with no useful public getters (or nest it so only the originator can read fields).
3. Add `save(): Memento` and `restore(Memento): void` on the originator only.
4. Give the **caretaker** a bounded stack (max depth). Push after successful edits; pop on undo.
5. Ensure caretakers never branch on memento internals — only store/return tokens.
6. Test: edit → save → edit → restore returns private fields to the saved values; caretaker code cannot read those fields.
7. Decide serialization: in-memory only vs sealed encrypted blob for durable jobs.

### Pseudocode

```text
class CheckoutDraft:
  private taxRules, fraudHints, address
  method editAddress(a): address = a
  method save() -> Memento:
    return Memento(taxRules, fraudHints, address)
  method restore(m: Memento):
    (taxRules, fraudHints, address) = m.unpackFor(this)

class WizardCaretaker:
  history = []  // max 20
  method checkpoint(draft):
    history.push(draft.save())
    trim()
  method undo(draft):
    if history empty: return
    draft.restore(history.pop())

// UI never opens Memento
```

### TypeScript sketch (illustration)

```ts
/** Opaque to caretakers — fields are module-private. */
class CheckoutMemento {
  constructor(
    readonly taxRules: string,
    readonly fraudHints: string,
    readonly address: string,
  ) {}
}

class CheckoutDraft {
  #taxRules = "default";
  #fraudHints = "";
  #address = "";

  editAddress(address: string): void {
    this.#address = address;
  }

  /** Illustration only — production code would not expose secrets. */
  debugFraudHints(): string {
    return this.#fraudHints;
  }

  setFraudHintsForDemo(value: string): void {
    this.#fraudHints = value;
  }

  save(): CheckoutMemento {
    return new CheckoutMemento(this.#taxRules, this.#fraudHints, this.#address);
  }

  restore(memento: CheckoutMemento): void {
    this.#taxRules = memento.taxRules;
    this.#fraudHints = memento.fraudHints;
    this.#address = memento.address;
  }
}

class WizardCaretaker {
  private readonly history: CheckoutMemento[] = [];
  constructor(private readonly maxDepth: number) {}

  checkpoint(draft: CheckoutDraft): void {
    this.history.push(draft.save());
    while (this.history.length > this.maxDepth) this.history.shift();
  }

  undo(draft: CheckoutDraft): boolean {
    const m = this.history.pop();
    if (!m) return false;
    draft.restore(m);
    return true;
  }
}
```

### PHP sketch (illustration)

```php
final class CheckoutMemento
{
    public function __construct(
        private readonly string $taxRules,
        private readonly string $fraudHints,
        private readonly string $address,
    ) {}

    /** @return array{0: string, 1: string, 2: string} */
    public function unpackFor(CheckoutDraft $draft): array
    {
        // shortcut: trust boundary is same package; widen encapsulation with friends if language allows
        unset($draft);

        return [$this->taxRules, $this->fraudHints, $this->address];
    }
}

final class CheckoutDraft
{
    private string $taxRules = 'default';
    private string $fraudHints = '';
    private string $address = '';

    public function editAddress(string $address): void
    {
        $this->address = $address;
    }

    public function save(): CheckoutMemento
    {
        return new CheckoutMemento($this->taxRules, $this->fraudHints, $this->address);
    }

    public function restore(CheckoutMemento $memento): void
    {
        [$this->taxRules, $this->fraudHints, $this->address] = $memento->unpackFor($this);
    }
}

final class WizardCaretaker
{
    /** @var list<CheckoutMemento> */
    private array $history = [];

    public function __construct(private readonly int $maxDepth) {}

    public function checkpoint(CheckoutDraft $draft): void
    {
        $this->history[] = $draft->save();
        while (count($this->history) > $this->maxDepth) {
            array_shift($this->history);
        }
    }

    public function undo(CheckoutDraft $draft): bool
    {
        $memento = array_pop($this->history);
        if ($memento === null) {
            return false;
        }
        $draft->restore($memento);

        return true;
    }
}
```

### Testing at the risk boundary

- Risk: caretaker peeking; unbounded history; restore from foreign/corrupt tokens; leaking PII in serialized mementos.
- Assert undo restores private fields after intervening edits.
- Assert caretaker types do not call getters on memento contents (static review / package visibility).
- Assert depth cap drops oldest entries.
- If durable: assert serialization is sealed and restore rejects tampered payloads.

### Refactor toward / away

- **Toward:** UI or job runner started depending on private fields to implement back/undo; checkpoints need opacity; clones of public DTOs lose internal cursors.
- **Away:** switch to command inverses when each edit is reversible; collapse to public snapshot DTOs when encapsulation is no longer required; use event sourcing when audit is the product requirement.

## Trade-offs

### Pros

- Preserves encapsulation while enabling undo/checkpoint.
- Caretaker stays dumb — easy to bound history.
- Originator owns the only interpret path for snapshots.
- Works for in-memory wizards and durable sealed tokens alike.

### Cons

- Large mementos multiply memory with history depth.
- Language support for true opacity varies (PHP visibility weaker than nested classes).
- Easy to accidentally widen memento APIs “for debugging.”
- Not a substitute for audit logs or event sourcing.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Originator + Memento + Caretaker |
| Memory | O(depth × state size) |
| Performance | Copy cost on each checkpoint |
| Testability | Good when opacity is enforced; fragile if mementos are public bags |

### Common misuse

- Public getters on every memento field (defeats the pattern).
- Unbounded undo stacks for hot keystroke paths.
- Using Memento as a general persistence format without sealing.
- Sharing one memento across originator types.
- Storing secrets in cleartext mementos inside sessions or logs.

### Review checklist

1. Can the caretaker usefully read memento internals? If yes, fix opacity.
2. Is history depth capped and product-agreed?
3. Was Command/inverse or framework form state tried first?
4. Do tests cover restore after intervening mutations?
5. Are serialized mementos sealed when durable?
6. Does restore reject foreign or corrupt tokens?
7. Is there an exit path if undo is dropped from the product?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| Command (with undo) | Do you store **state snapshots**, or **operations with inverses**? Prefer Command when each edit inverts cleanly. |
| Event sourcing | Do you need a **durable audit of changes**, or an **opaque rollback token** for a live object? |
| Serialization / DTO copy | Is the consumer allowed to **read every field**, or must fields stay **private** to the originator? |
| [Prototype](../prototype/) | Are you cloning to create a **new independent object**, or snapshotting to **restore the same instance** later? |
| [State](../state/) | Are you swapping **behavior modes**, or saving/restoring **data**? |

### Combines with

- **Command:** caretaker may store commands *or* mementos; avoid storing both for the same edit without a clear rule.
- **Iterator:** rarely — do not expose memento collections as traversable field bags.
- **Persistence adapter:** sealed mementos written to a job store for export resume.

### Alternatives

- Command stack with `undo()` per edit.
- Framework session / form step state ([`technologies/laravel/`](../../technologies/laravel/)).
- Immutable UI state + patches ([`technologies/javascript/`](../../technologies/javascript/)).
- Event log + rebuild when compliance requires history of changes.
- No pattern: single “Cancel” that discards the in-memory draft without history.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/memento | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
