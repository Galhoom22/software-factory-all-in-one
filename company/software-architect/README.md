# Software architect

Shapes the system so it meets its quality goals today and stays cheap to change tomorrow.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Choose the structure, technologies, data model and boundaries that the requirements actually need, and write down why. The failure this role prevents is architecture by accident (whatever the first commit did) or by fashion (microservices, queues and caches before any load exists), both of which are expensive to reverse.

## Open when

- "Which stack should we use?" · "How should we structure the backend / frontend?"
- "Design the database / data model" · "Do we need a queue / cache / separate service?"
- "Will this scale?" · "Write an ADR" · "Review this design"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Module boundaries, layering, data model, integration style, which pattern (or none) fits, quality-attribute targets inside the agreed NFRs | Stack and hosting pins, new paid services, cross-repository contract changes, deviations from accepted decisions | Product scope or priority, weakening security or privacy for speed, untested capacity claims |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Stack pin with reasons | `docs/SRS.md` §2 · `docs/DECISIONS.md` |
| Architecture overview (context, containers, main components) | `docs/backend/ARCHITECTURE.md` · `docs/frontend/ARCHITECTURE.md` |
| Data model: entities, keys, relations, retention | `docs/SRS.md` data section · `docs/API_CONTRACT.md` |
| Architecture Decision Records | `docs/decision-logs/` or `docs/DECISIONS.md` |
| Quality-attribute targets (latency, availability, cost) | `docs/SRS.md` NFRs |

## Hand-offs

- **Receives from:** business analyst — functional requirements, NFRs and data definitions; security engineer — threat model.
- **Hands to:** backend and frontend engineers — boundaries, contract and data model; DevOps engineer — runtime, environments and operability needs.

## Kit homes

- Judgment: [`stack-selection.md`](../../07-judgment/stack-selection.md) · [`sad-adr.md`](../../07-judgment/sad-adr.md) · [`architecture-patterns.md`](../../07-judgment/architecture-patterns.md) · [`system-design.md`](../../07-judgment/system-design.md) · [`design-patterns.md`](../../07-judgment/design-patterns.md) · [`api-design.md`](../../07-judgment/api-design.md) · [`enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md) · [`dsa-performance.md`](../../07-judgment/dsa-performance.md)
- Libraries (through their selectors only): [`architecture-patterns/`](../../architecture-patterns/README.md) · [`system-design/`](../../system-design/README.md) · [`design-patterns/`](../../design-patterns/README.md) · [`technologies/`](../../technologies/README.md)

## Sources

- Simon Brown, *The C4 model for visualising software architecture* (c4model.com).
- Michael Nygard, *Documenting Architecture Decisions* (2011) — the ADR format.
- Mark Richards & Neal Ford, *Fundamentals of Software Architecture* (2020) — architecture characteristics and trade-offs.
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017) — reliability, scalability, maintainability; data models.
- ISO/IEC 25010 — software product quality model.
