# Adapter

| | |
|--|--|
| **Family** | Structural |
| **Intent** | Translate one interface into another so existing clients can use a foreign collaborator without changing their call sites. |
| **Also known as** | Wrapper |

## Summary

A payment checkout, notification dispatcher, or export pipeline already speaks a stable port. A third-party SDK speaks a different shape. Adapter is a thin translator between those two shapes. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer a one-line mapping function or the framework's HTTP client wrapper when that already removes the pain.

## Use when

- Client code owns a useful interface you will not rewrite, and a foreign API does not match it.
- Several call sites would otherwise grow `if (provider === …)` conversion branches.
- You must swap or add a provider without teaching every caller its raw SDK types.

## Avoid when

- You control both sides and can rename the foreign API to match the port once.
- The "mismatch" is one field rename that a mapper function handles in place.
- You are building a whole subsystem façade (see [Facade](../facade/README.md)), not a shape translator.

## Problem and solution

### Problem and forces

Checkout (or notification dispatch, or file export) depends on a `PaymentGateway` port: `charge(amount, currency, idempotencyKey)`. The new provider's SDK exposes `createTransaction({ cents, isoCurrency, requestId })` and returns a different status vocabulary. Forces: keep the domain port stable, isolate SDK churn, keep tests free of vendor types, avoid scattering conversion logic.

### Naive approach and why it fails

Call the SDK directly from every use case, or sprinkle `toVendorPayload` helpers next to each call. Fails when a second provider arrives, when the SDK renames fields, or when tests must mock three different foreign shapes instead of one port.

### Solution

Introduce an Adapter that implements the domain port and holds the foreign client. Each port method maps arguments in, maps results (and errors) out. Clients keep depending only on the port.

### Analogy (original)

A newsroom style desk accepts submissions only as a one-page brief. A freelance photographer delivers RAW files with EXIF dumps. An assignment editor (the adapter) turns each delivery into the brief form so every desk editor keeps the same intake ritual.

### Structure

| Participant | Role |
|-------------|------|
| Client | Calls the Target port |
| Target | Domain interface the client already knows |
| Adaptee | Foreign class or SDK with an incompatible API |
| Adapter | Implements Target; translates to/from Adaptee |

```mermaid
classDiagram
  class Client
  class PaymentGateway {
    <<interface>>
    +charge(amount, currency, key) Result
  }
  class VendorSdk {
    +createTransaction(payload) VendorStatus
  }
  class VendorPaymentAdapter {
    -sdk VendorSdk
    +charge(amount, currency, key) Result
  }
  Client --> PaymentGateway
  VendorPaymentAdapter ..|> PaymentGateway
  VendorPaymentAdapter --> VendorSdk
```

## Applicability

### Signals

- A stable domain port exists; a foreign library does not match its method names, argument shapes, or error model.
- Conversion code is duplicated beside more than one call site.
- Tests want one fake for the port, not vendor SDK stubs.

### Anti-signals

- Both APIs are under your control and you can align them with a rename or shared DTO.
- The mismatch is a single field transform used once — a private helper is enough.
- Callers need a simplified *workflow* over many subsystems (that is [Facade](../facade/README.md), not Adapter).
- You plan to wrap the same object to add behavior while keeping the same interface ([Decorator](../decorator/README.md)).

### Simpler alternative first

1. Change the foreign call site once with an inline map (no new type).
2. A pure `toPortResult(vendorResponse)` function next to the use case.
3. Framework HTTP client + typed response DTO (no Adapter class).

Only add an Adapter type when the translation will be reused or when you need a replaceable binding.

### Framework-native equivalents

- **Laravel:** bind a `PaymentGateway` interface in a service provider to a concrete adapter that wraps an HTTP client or SDK. Prefer the container over a hand-rolled registry. See [`technologies/laravel/`](../../technologies/laravel/README.md). Do **not** invent an Adapter to replace Eloquent model casting or Form Request validation — those already map shapes at the boundary.
- **PHP:** a final class implementing your interface and composing the SDK is enough; avoid abstract "BaseAdapter" hierarchies. See [`technologies/php/`](../../technologies/php/README.md).
- **Node / JavaScript:** a thin module exporting functions that match the port, wrapping the SDK, often beats a class hierarchy. Middleware that *transforms requests* is not Adapter — that is pipeline decoration. See [`technologies/javascript/`](../../technologies/javascript/README.md).

## Implementation

### Steps

1. Freeze the Target port the domain already uses (or extract it from duplicated call sites).
2. Identify Adaptee methods and the exact field/status mapping.
3. Implement one Adapter per foreign system; inject the Adaptee.
4. Map errors into domain failure types at the Adapter boundary — never leak SDK exceptions raw to use cases.
5. Bind Target → Adapter in the composition root; cover the mapping with one focused test.

### Pseudocode

```text
client.charge(amount, currency, key)
  -> adapter.charge(...)
       payload = mapToVendor(amount, currency, key)
       vendorStatus = adaptee.createTransaction(payload)
       return mapToDomain(vendorStatus)
```

### TypeScript sketch (illustration)

```ts
interface PaymentGateway {
  charge(amount: number, currency: string, key: string): { ok: boolean; id?: string };
}
class VendorSdk {
  createTransaction(p: { cents: number; iso: string; requestId: string }) {
    return { state: "SETTLED", txn: "v-1" };
  }
}
class VendorPaymentAdapter implements PaymentGateway {
  constructor(private sdk: VendorSdk) {}
  charge(amount: number, currency: string, key: string) {
    const r = this.sdk.createTransaction({
      cents: Math.round(amount * 100),
      iso: currency,
      requestId: key,
    });
    return { ok: r.state === "SETTLED", id: r.txn };
  }
}
```

### PHP sketch (illustration)

```php
interface PaymentGateway {
    /** @return array{ok: bool, id?: string} */
    public function charge(float $amount, string $currency, string $key): array;
}
final class VendorSdk {
    /** @return array{state: string, txn: string} */
    public function createTransaction(array $payload): array {
        return ['state' => 'SETTLED', 'txn' => 'v-1'];
    }
}
final class VendorPaymentAdapter implements PaymentGateway {
    public function __construct(private VendorSdk $sdk) {}
    public function charge(float $amount, string $currency, string $key): array {
        $r = $this->sdk->createTransaction([
            'cents' => (int) round($amount * 100),
            'iso' => $currency,
            'requestId' => $key,
        ]);
        return ['ok' => $r['state'] === 'SETTLED', 'id' => $r['txn']];
    }
}
```

### Testing at the risk boundary

Unit-test the Adapter with a fake Adaptee: assert cents conversion, idempotency key passthrough, and that unknown vendor states become `{ ok: false }` (or your domain failure). Do not hit the real network in that test.

### Refactor toward / away

- **Toward:** from duplicated SDK calls and inline maps in multiple use cases.
- **Away:** delete the Adapter when the vendor is removed or when the port is rewritten to match a single remaining SDK.

## Trade-offs

### Pros

- Domain code stays free of vendor types and rename churn.
- New providers plug in as new Adapter classes behind the same port.
- Tests fake one Target interface.

### Cons

- Extra type and mapping layer to maintain when the SDK changes.
- Easy to smuggle business rules into the Adapter (it should only translate).
- Two-way "round trip" adapters can hide lossy conversions.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | One class per foreign system |
| Indirection | Jump through Adapter to see the real call |
| Performance | Negligible mapping cost |
| Testability | Improves when the seam is the port |

### Common misuse

Calling every wrapper an "Adapter" when it actually orchestrates workflows (Facade), adds caching (Proxy/Decorator), or selects algorithms (Strategy). Building a deep Adapter inheritance tree instead of one final class per vendor.

### Review checklist

1. Is the Target a real domain port the client already needs?
2. Does the Adapter only translate shape/status — no business policy?
3. Was a plain mapper function tried first?
4. Are vendor exceptions mapped at this boundary?
5. Is there one focused mapping test with a fake Adaptee?
6. Could Facade or Decorator be the real pain?
7. Will deleting a vendor delete this Adapter cleanly?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Decorator](../decorator/README.md) | Are you *changing the interface* to match a client, or *keeping the same interface* while adding behavior? |
| [Proxy](../proxy/README.md) | Is the wrapper's job access control / laziness / caching for the *same* interface, or reshaping a *foreign* API? |
| [Facade](../facade/README.md) | Are you translating one collaborator's shape, or hiding a *cluster* of subsystems behind a coarse API? |
| [Bridge](../bridge/README.md) | Are you fixing a one-time mismatch with an existing foreign type, or deliberately splitting abstraction from implementation so *both* can vary? |

### Combines with

- **Factory Method / DI container:** choose which Adapter to bind at startup.
- **Facade:** a façade may internally use Adapters to talk to each vendor.
- **Proxy:** put caching or rate limits on the Target; keep Adapter as the innermost translation.

### Alternatives

Inline mapper; rewrite the client to the vendor API (when you own only one integration); shared DTO library when both teams cooperate; framework HTTP client with typed responses.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/adapter | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
