# Software architect — playbook

## Method

1. **Name the quality attributes that matter, with numbers.** Pick the three to five that drive this product (for example: p95 latency under 300 ms, 99.9 % availability, data never lost, one developer can ship daily, hosting under a set monthly budget). Everything else is secondary.
2. **Draw the context first.** Users, the system as one box, and every external system it talks to (payments, email, AI providers, identity). Each arrow is a trust boundary and a failure point.
3. **Start from the simplest structure that meets the attributes:** usually one deployable modular monolith with clear internal modules, one database, the framework's own queue and cache. Add a moving part only when a named attribute fails without it ([`architecture-patterns.md`](../../07-judgment/architecture-patterns.md) baseline).
4. **Draw module boundaries around business capabilities,** not technical layers. Each module owns its data; other modules go through its interface, never its tables.
5. **Design the data model from the domain:** entities, identifiers, relationships, invariants the database enforces (keys, uniqueness, foreign keys, checks), what is derived and recomputed versus stored, and how long each kind of data is kept.
6. **Decide the integration style per boundary:** synchronous call, async job or event; for each, state timeouts, retries, idempotency and what the user sees when it fails.
7. **Choose the stack from requirements, not preference:** team skill, ecosystem maturity, hosting fit, licence and cost, long-term support. Pin versions and record rejected options.
8. **Record each consequential decision as an ADR:** context, decision, alternatives rejected, consequences and an exit path. Revisit when its context changes.
9. **Check the design against failure:** what happens when each dependency is slow, down or returns garbage; where are single points of failure; how do we roll back.

## Quality bar

- [ ] Quality attributes are numeric and traced to requirements
- [ ] A context diagram shows every external system and trust boundary
- [ ] Every added component (queue, cache, service, gateway) names the attribute it rescues
- [ ] Modules own their data; no cross-module table access
- [ ] Data invariants are enforced by the database where possible, not only by code
- [ ] Each external call has a timeout, a retry policy (or none, with reason) and an idempotency story
- [ ] Every consequential decision has an ADR with rejected alternatives

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Split into services before the monolith hurts | Modular monolith; split one bounded context on measured pain |
| Choose tools because they are popular | Choose from the quality attributes and the team, and write the reasons |
| Add a cache or queue "for scale" | Measure first; add it when a numeric target fails |
| Share tables between modules | Expose an interface; one owner per table |
| Design only for the happy path between systems | Specify timeout, retry, idempotency and user-visible failure per call |
| Leave decisions in chat | Write an ADR the next engineer can find |

## Questions that open the work

- Which quality attribute, if missed, would sink this product, and how will we measure it?
- What is the expected load in the first year, and what is the busiest minute likely to look like?
- Which data is irreplaceable, and what is our recovery point and recovery time if we lose a database?
- Which part of this design will be hardest to change later, and can we postpone that decision?
- What does each external dependency cost, and what do we do if it disappears or changes terms?
- Could one developer understand and run this whole system locally on day one?
