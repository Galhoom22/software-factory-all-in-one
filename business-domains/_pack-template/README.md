# {{VERTICAL}}

| | |
|--|--|
| **Vertical** | {{VERTICAL}} |
| **Typical sub-domains** | {{SUB_DOMAINS}} |
| **Intent** | One sentence: what this pack stops an agent from getting wrong |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| {{SUB_DOMAIN}} | Core · Supporting · Generic | The product competes on it |

## Core entities

- **Entity** — what it is, the one field that is easy to model wrong.

## Critical workflows and invariants

1. **Workflow** — the states it moves through and the invariant that must hold at every step.

## Compliance and security traps

- **Regime or threat** — what it requires in product terms; verify current text on the official page.

## Scaling and concurrency bottlenecks

- **Hot spot** — what races or melts first, and the default fix.

## Never do / must do

| Never | Must |
|-------|------|
| The tempting shortcut | The rule that replaces it |

## Best practices

1. **Practice** — what the strongest teams in this vertical do, and why it pays.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| What teams actually get wrong | The incident, loss or rework it causes | The test, rule or design that stops it |

## Production readiness checklist

- [ ] A check that must be true before a product in this vertical goes live.

## Architecture defaults

- The baseline (usually a modular monolith with one relational database) and the one or two forces that justify more.

## Kit homes

- Existing guides and packs to open instead of restating them here.

## Sources

| Source | Checked |
|--------|---------|
| Official page | YYYY-MM-DD |
