# Abstract Factory

| | |
|--|--|
| **Family** | Creational |
| **Intent** | Create families of related products that must stay consistent without naming their concrete classes. |
| **Also known as** | Kit |

## Summary

When a client needs several collaborators that belong together (a payment charge client *and* its webhook verifier; a notify sender *and* its template renderer for the same channel family), Abstract Factory supplies one factory object that builds the whole matching set. Open this folder only after [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) names it. Prefer Factory Method, a map, or container bindings when you only need one product.

## Use when

- Products come in **compatible families** and mixing across families is a bug (sandbox charge client with live webhook verifier).
- Switching family (provider, channel suite, export theme) must happen in one place.
- Clients should depend only on product interfaces, never on `new Stripe*` / `new Paypal*` style names.

## Avoid when

- Only one product type varies; use [Factory Method](../factory-method/) or injection.
- Families are imaginary (“maybe we’ll need X”) with a single real provider today.
- The container already binds each interface independently and cross-family mixing is impossible by process config.

## Problem and solution

### Problem and forces

Checkout, notification suites, and file-export themes often need **more than one** collaborator, and those collaborators must agree on protocol, credentials, and message shape. Forces:

- Clients (checkout service, outbox worker) should not import concrete provider SDKs.
- Mixing products from different families causes subtle production failures.
- Adding a new provider should add one factory, not edit every `new` site.

### Naive approach and why it fails

Construct each collaborator independently: `new ProviderAChargeClient()`, `new ProviderBWebhookVerifier()`. Or use separate Factory Methods that can be configured to disagree. Tests pass with mixed fakes that could never coexist in production. A new provider means hunting every construction site.

### Solution

Define product interfaces for each role (`ChargeClient`, `WebhookVerifier`, `RefundClient`). Define an **abstract factory** interface with one creation method per role. Each concrete factory returns a complete, matching set for one family. Clients receive the factory (or the products it built at the composition root) and never name concrete products.

### Analogy (original)

A payment-provider adapter is like a sealed toolkit drawer. One drawer holds “sandbox charge client + sandbox webhook verifier + sandbox refund client.” Another drawer holds the live set. The checkout desk asks for *a drawer*, not three unrelated tools from different drawers. Abstract Factory is the rule that you only ever open one drawer at a time.

### Structure

| Participant | Role |
|-------------|------|
| AbstractProductA/B | Role contracts (`ChargeClient`, `WebhookVerifier`) |
| ConcreteProductA1/B1… | Family members that work together |
| AbstractFactory | Declares `createChargeClient()`, `createWebhookVerifier()`, … |
| ConcreteFactory | Returns one complete family |
| Client | Uses products through interfaces; holds a factory or injected products |

```mermaid
classDiagram
  class ChargeClient {
    <<interface>>
    +charge(amount)
  }
  class WebhookVerifier {
    <<interface>>
    +verify(payload)
  }
  class PaymentToolkit {
    <<interface>>
    +createChargeClient() ChargeClient
    +createWebhookVerifier() WebhookVerifier
  }
  class SandboxToolkit
  class LiveToolkit
  class SandboxCharge
  class SandboxVerifier
  class LiveCharge
  class LiveVerifier
  class Checkout
  ChargeClient <|.. SandboxCharge
  ChargeClient <|.. LiveCharge
  WebhookVerifier <|.. SandboxVerifier
  WebhookVerifier <|.. LiveVerifier
  PaymentToolkit <|.. SandboxToolkit
  PaymentToolkit <|.. LiveToolkit
  SandboxToolkit ..> SandboxCharge : creates
  SandboxToolkit ..> SandboxVerifier : creates
  LiveToolkit ..> LiveCharge : creates
  LiveToolkit ..> LiveVerifier : creates
  Checkout --> PaymentToolkit
  Checkout --> ChargeClient
  Checkout --> WebhookVerifier
```

## Applicability

### Signals

- Two or more product roles must always share the same provider, environment, or theme.
- Bugs appear when someone wires “family A client” with “family B verifier.”
- Switching provider/environment is a single operational decision, not N independent ones.
- Client code imports multiple concrete SDK types that always change together.

### Anti-signals

- Only one product role changes; other collaborators are shared infrastructure — use [Factory Method](../factory-method/) or injection.
- “Families” are speculative; production has one provider and no second toolkit on the roadmap.
- Each interface is already bound once in the container for the whole process, and config cannot mix them.
- You are inventing parallel product interfaces just so a factory can return them — YAGNI.
- A single facade over one SDK would remove the pain without a factory hierarchy.

### Simpler alternative first

1. **Inject each interface** at the composition root with bindings that share the same config object.
2. **One Factory Method / function** if only a single product varies.
3. **Provider module** that exports a struct/record of collaborators built together — without an abstract factory interface — when you have exactly one family today and might add a second later.

Graduate to Abstract Factory when multiple families are real *and* clients must swap the whole set through one abstraction.

### Framework-native equivalents

| Platform | Prefer this first | Why it often replaces Abstract Factory |
|----------|-------------------|----------------------------------------|
| Laravel | Service providers that bind a *group* of interfaces from one config; contextual binding | Register `ChargeClient` and `WebhookVerifier` in the same provider reading `config/payments.php`. The container is the toolkit. Avoid a DIY Abstract Factory unless multiple toolkits must be selectable per request ([`technologies/laravel/`](../../technologies/laravel/)). |
| PHP | Composition-root module returning an array/DTO of collaborators | Keep family assembly at the edge ([`technologies/php/`](../../technologies/php/)). |
| Node / JavaScript | A factory module `createPaymentToolkit(env)` returning `{ charge, verify }` | Plain object as the family. Use middleware only for HTTP concerns; EventEmitter for fan-out — neither replaces a payment toolkit ([`technologies/javascript/`](../../technologies/javascript/)). |

Verified claim (conceptual, Laravel service container / providers): providers are the supported place to group related bindings; middleware is for HTTP pipeline stages, not for constructing payment SDK families.

## Implementation

### Steps

1. List product **roles** that must stay consistent (charge, verify, refund). Write a narrow interface per role.
2. Confirm at least **two real families** (sandbox/live, provider A/B). If only one, stop and use a module that builds the set.
3. Declare `PaymentToolkit` (abstract factory) with one `create…` method per role.
4. Implement one concrete toolkit per family; each method returns products that share credentials and protocol.
5. At the composition root, choose **one** toolkit from config/env. Prefer injecting the products into clients rather than the toolkit, unless clients must create products lazily.
6. Test with a fake toolkit that returns recording fakes — assert the client never crosses families.

### Pseudocode

```text
interface ChargeClient: charge(amount)
interface WebhookVerifier: verify(payload)

interface PaymentToolkit:
  createChargeClient() -> ChargeClient
  createWebhookVerifier() -> WebhookVerifier

class SandboxToolkit implements PaymentToolkit:
  createChargeClient() -> SandboxCharge
  createWebhookVerifier() -> SandboxVerifier

class LiveToolkit implements PaymentToolkit:
  createChargeClient() -> LiveCharge
  createWebhookVerifier() -> LiveVerifier

// composition root
toolkit = config.env == "live" ? LiveToolkit() : SandboxToolkit()
checkout = Checkout(toolkit.createChargeClient(), toolkit.createWebhookVerifier())
```

### TypeScript sketch (illustration)

```ts
interface ChargeClient {
  charge(cents: number): Promise<string>;
}
interface WebhookVerifier {
  verify(raw: string): boolean;
}
interface PaymentToolkit {
  createChargeClient(): ChargeClient;
  createWebhookVerifier(): WebhookVerifier;
}

class SandboxToolkit implements PaymentToolkit {
  createChargeClient(): ChargeClient {
    return { charge: async (cents) => `sandbox:${cents}` };
  }
  createWebhookVerifier(): WebhookVerifier {
    return { verify: (raw) => raw.startsWith("sandbox:") };
  }
}

function wireCheckout(toolkit: PaymentToolkit) {
  return {
    charge: toolkit.createChargeClient(),
    verify: toolkit.createWebhookVerifier(),
  };
}
```

### PHP sketch (illustration)

```php
interface ChargeClient
{
    public function charge(int $cents): string;
}

interface WebhookVerifier
{
    public function verify(string $raw): bool;
}

interface PaymentToolkit
{
    public function createChargeClient(): ChargeClient;
    public function createWebhookVerifier(): WebhookVerifier;
}

final class SandboxToolkit implements PaymentToolkit
{
    public function createChargeClient(): ChargeClient
    {
        return new class implements ChargeClient {
            public function charge(int $cents): string
            {
                return "sandbox:{$cents}";
            }
        };
    }

    public function createWebhookVerifier(): WebhookVerifier
    {
        return new class implements WebhookVerifier {
            public function verify(string $raw): bool
            {
                return str_starts_with($raw, 'sandbox:');
            }
        };
    }
}
```

### Testing at the risk boundary

- Risk: client uses mismatched family members; or toolkit methods return products that disagree on credentials.
- Provide a `FakeToolkit` whose products share an in-memory ledger.
- Assert checkout/refund flows succeed with one toolkit and fail closed when verify rejects foreign payloads.
- Do not call real payment networks in unit tests.

### Refactor toward / away

- **Toward:** repeated “construct A and B together” blocks; environment bugs from mixed SDKs; clients importing multiple concrete providers.
- **Away:** if only one family remains, delete the abstract factory interface and keep a single `createPaymentToolkit()` module or container provider. If only one role varies, demote to [Factory Method](../factory-method/).

## Trade-offs

### Pros

- Enforces family consistency at the type/composition boundary.
- Clients stay free of concrete provider types.
- Swapping environment or vendor is one decision at the root.
- Fake toolkits give honest integration-style unit tests.

### Cons

- New product **role** forces edits to the abstract factory and every concrete factory.
- Easy to over-grow the toolkit interface (“god factory”).
- More types than a single module export for one-family apps.
- Indirection obscures which SDK method actually runs.

### Costs

| Cost | Notes |
|------|-------|
| Complexity | N roles × M families of types |
| Change cost | Adding a role touches all factories |
| Performance | Negligible vs network I/O of payment/notify |
| Testability | Strong when fakes are family-consistent |

### Common misuse

- Abstract Factory for a single product (use Factory Method / injection).
- One factory method that returns a struct of concretes *and* also exposes each concrete type to clients — leaking the family.
- Building factories for UI themes when CSS variables or a design-token map suffice.
- Using Singleton “toolkit holders” instead of container bindings.

### Review checklist

1. Are there ≥2 product roles that must stay consistent?
2. Are ≥2 families real (not speculative)?
3. Was a single composition-root module tried first?
4. Does the abstract factory API stay narrow (roles only)?
5. Do clients avoid importing concrete product classes?
6. Is there a fake toolkit used in tests?
7. Is the exit path documented (collapse to one module / Factory Method)?

## Relations

### Confused with

| Other | Deciding question |
|-------|-------------------|
| [Factory Method](../factory-method/) | Do you create **one** product for a workflow, or a **set of related products** that must match? |
| [Builder](../builder/) | Are you choosing a **family of types**, or **assembling many optional fields** on one object? |
| Facade | Are you *creating* a consistent set of objects, or *simplifying calls* into an existing subsystem? |
| Dependency injection container | Can the container’s provider bind the whole set once, without a runtime-swappable factory type? |

### Combines with

- **Factory Method:** each `createX` on the abstract factory is often implemented as a factory method inside the concrete toolkit.
- **Singleton (avoid):** teams sometimes wrap the toolkit as a process global — prefer container scope instead ([`singleton`](../singleton/)).
- **Adapter:** concrete products are frequently adapters over vendor SDKs.

### Alternatives

- Composition-root module returning `{ charge, verify }` for a single family.
- Laravel service provider group bindings ([`technologies/laravel/`](../../technologies/laravel/)).
- [Factory Method](../factory-method/) when only one role varies.
- [Builder](../builder/) when the pain is stepwise construction of one complex value.

## Sources

| Source | Checked |
|--------|---------|
| https://refactoring.guru/design-patterns/abstract-factory | 2026-11-28 |
| Gamma, Helm, Johnson, Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software.* Addison-Wesley, 1994. | 2026-11-28 |
