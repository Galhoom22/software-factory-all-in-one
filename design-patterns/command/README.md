# Command

| | |
|--|--|
| **Family** | Behavioral |
| **Intent** | Turn a request into an object so you can queue, log, undo, or retry it. |
| **Also known as** | Action, Transaction (informal) |

## Summary

Package “do this work” as a first-class object: export this file, charge this payment adapter, undo this document edit. Invokers queue or run commands without knowing receivers’ internals. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer framework jobs / queued messages when they already give you the object boundary.

## Use when

- You must queue, schedule, retry, or audit an action separately from the code that decides to run it.
- Undo / redo or macro recording needs a stored representation of past actions.
- The same action must be triggered from UI, API, and a worker with one implementation.

## Avoid when

- Calling a method once is enough — no queue, undo, or replay.
- A plain function (or Strategy) already swaps algorithms without needing an object for history.
- The framework job / message class already *is* your Command and a second hierarchy would duplicate it.

## Problem and solution

### Problem and forces

UI buttons, HTTP endpoints, and cron ticks all want the same side effect: start a file export, push a notification, call a payment-provider adapter. Forces collide:

- The *decision* to act (button click, webhook) must stay separate from *how* the act runs (sync, queued, retried).
- Some domains need undo (document editor) or replay (failed export).
- Auditing and idempotency need a stable description of “what was requested,” not a buried method call.

### Naive approach and why it fails

Call `exporter.run()`, `notifier.send()`, or `adapter.charge()` directly from every entry point. Queuing means copy-pasting argument lists into ad-hoc job payloads. Undo becomes “reverse engineer what the last call did.” Adding retry or logging edits every call site. The request itself has no identity.

### Solution

Represent each request as a Command object with an `execute()` (and optionally `undo()`). An Invoker (button, controller, worker) holds and runs commands without knowing receivers. Receivers (export service, notifier, editor document, payment adapter) perform the real work. History stacks store commands for undo/redo or audit.

### Analogy (original)

A document editor’s toolbar does not rewrite the document. It drops a slip — “bold selection,” “insert table,” “export PDF” — into an outbox. A runner later executes slips in order; an undo shelf keeps prior slips so the editor can reverse them. The slip *is* the Command: portable, loggable, reversible.

### Structure

| Participant | Role |
|-------------|------|
| Command | Interface: `execute` (optional `undo`) |
| ConcreteCommand | Binds a receiver + arguments; performs one action |
| Invoker | Stores / queues / triggers commands (UI, worker, scheduler) |
| Receiver | Domain object that knows how to do the work |
| Client | Creates concrete commands and assigns them to invokers |

```mermaid
classDiagram
  class Command {
    <<interface>>
    +execute()
    +undo()
  }
  class ExportPdfCommand
  class UndoableEditCommand
  class Invoker {
    +submit(cmd)
    +runNext()
  }
  class ExportService
  class DocumentModel
  Command <|.. ExportPdfCommand
  Command <|.. UndoableEditCommand
  Invoker --> Command
  ExportPdfCommand --> ExportService : receiver
  UndoableEditCommand --> DocumentModel : receiver
```

## Applicability

### Signals

- The same action must be queued, retried, audited, or undone independently of the caller.
- Multiple entry points must trigger one implementation without duplicating argument packing.
- You need a history of requests (macros, undo stack, outbox).

### Anti-signals

- One synchronous call with no queue, undo, or replay requirement.
- You only need to swap algorithms at runtime — that is Strategy, not a request object.
- Framework jobs / messages already serialize the work unit and you would duplicate their shape.
- “Command” naming for every service method with no invoker/history benefit (pattern-for-show).

### Simpler alternative first

1. Direct method call on the receiver.
2. A plain function or Strategy for interchangeable algorithms.
3. Framework job / queued message (Laravel `ShouldQueue` job, Node worker message) — verify retry, delay, and payload rules before a second Command layer.

Adopt GoF Command when you need invoker/history semantics the job class does not already provide (especially in-process undo for a document editor).

### Framework-native equivalents

| Platform | What already behaves like a Command | Honesty note |
|----------|-------------------------------------|--------------|
| Laravel | Queued Jobs, `Bus::chain`, Artisan commands | A Job *is* a serialized command for async work. Do not wrap every Job in another Command interface unless undo/macros need an in-process model. |
| Node | Bull/Bee-style job payloads; simple `{ type, payload }` handlers | Same: the message *is* the command. EventEmitter is closer to Observer than Command. |
| HTTP | Controller action calling an application service | Enough when sync-only; promote to Job/Command when queue or undo appears. |

Be honest: “we use Laravel jobs” satisfies Command’s *queue* force. It does not automatically give you document-editor undo — that still needs an explicit undoable command or Memento.

## Implementation

### Steps

1. Name the action and its arguments (export format, payment intent id, edit range).
2. Define `Command` with `execute` (add `undo` only if the product needs it).
3. Put side effects on a Receiver; keep the ConcreteCommand thin (bind + delegate).
4. Give Invokers one way to submit (button map, queue push, in-memory stack).
5. Test execute (and undo) with a fake receiver — assert calls, not slogans.

### Pseudocode

```text
cmd = ExportPdfCommand(exportService, docId, options)
invoker.submit(cmd)   // UI or HTTP
worker.runNext()      // or sync invoker.execute(cmd)
cmd.execute() -> exportService.renderPdf(docId, options)
```

### TypeScript sketch (illustration)

```ts
interface Command { execute(): void; undo?(): void }

class ExportService {
  renderPdf(docId: string) { /* file export */ }
}

class ExportPdfCommand implements Command {
  constructor(private receiver: ExportService, private docId: string) {}
  execute() { this.receiver.renderPdf(this.docId); }
}

class Invoker {
  private queue: Command[] = [];
  submit(cmd: Command) { this.queue.push(cmd); }
  runNext() { this.queue.shift()?.execute(); }
}

const invoker = new Invoker();
invoker.submit(new ExportPdfCommand(new ExportService(), "doc-1"));
invoker.runNext();
```

### PHP sketch (illustration)

```php
interface Command { public function execute(): void; }

final class ExportService {
    public function renderPdf(string $docId): void { /* file export */ }
}

final class ExportPdfCommand implements Command {
    public function __construct(
        private ExportService $receiver,
        private string $docId,
    ) {}
    public function execute(): void { $this->receiver->renderPdf($this->docId); }
}

final class Invoker {
    /** @var list<Command> */
    private array $queue = [];
    public function submit(Command $cmd): void { $this->queue[] = $cmd; }
    public function runNext(): void {
        $cmd = array_shift($this->queue);
        $cmd?->execute();
    }
}
```

### Testing at the risk boundary

- Fake the receiver; assert `execute` issues the expected call with bound args.
- For undoable edits, assert `undo` restores prior document state (or pair with Memento).
- For queued paths, assert the job/message payload matches the command’s intent — do not retest the broker.

### Refactor toward / away

- **Toward:** duplicated call sites packing the same args; ad-hoc undo flags; untestable controllers doing work inline.
- **Away:** delete the Command types when only one sync call remains and jobs are unused; keep the Job if async is the real need.

## Trade-offs

### Pros

- Invokers stay free of receiver details; actions become portable objects.
- Queue, retry, audit, and undo share one representation of “what to do.”
- Tests inject fake receivers without spinning UI or brokers.

### Cons

- Many small classes if every button becomes a ConcreteCommand.
- Undo needs careful design (or Memento) — `undo()` stubs lie.
- Parallel Command + Job hierarchies duplicate the same payload shape.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | Command types + invoker + receivers |
| Indirection | Stack traces jump through `execute` |
| Performance | Negligible in-process; queue latency dominates async |
| Testability | Strong at the command/receiver seam |

### Common misuse

- Naming every service method a “Command” with no invoker or history.
- Wrapping Laravel Jobs in another Command interface for ceremony.
- Confusing Command with Strategy (see relations).

### Review checklist

1. Is there a real queue / undo / replay / multi-entry force?
2. Was a direct call or Strategy tried first?
3. Does a framework Job already cover the async case?
4. Is the ConcreteCommand thin (bind + delegate)?
5. Fake receiver used in at least one test?
6. Undo either real or omitted — no empty `undo()` for show?
7. Exit path: collapse to Job or direct call when history vanishes?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Strategy](../strategy/README.md) | Are you packaging a *request to perform later* (queue, undo, audit), or *swapping how a step computes a result right now*? If the object’s job is to be stored/replayed, choose Command. If the object’s job is to be selected as the current algorithm, choose Strategy. |
| [Memento](../memento/README.md) | Do you store *what to do* (action + args) or *what the state was* (opaque snapshot)? Undo via reverse actions → Command; undo via restore snapshot → Memento (often together). |
| Application service / use-case class | Is there an Invoker and optional history, or just a named method? A use-case without queue/undo is not Command. |

### Combines with

- **Memento:** Command executes; Memento captures document state for reliable undo.
- **Composite:** macro commands that run a list of child commands.
- **Chain of Responsibility:** a handler enqueues a Command instead of doing I/O inline.

### Alternatives

- Direct receiver call (simplest).
- Strategy for interchangeable algorithms without history.
- Framework Job / message as the sole command shape for async work.
- No pattern when a single sync function suffices.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/command | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
