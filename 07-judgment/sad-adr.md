# Judgment — SAD / ADR best practices, glossary and decisions

Absorb **Solution Architecture Document** and **Architecture Decision Record** craft without inventing a second architecture bible next to BRD / PRD / SRS / FE·BE `ARCHITECTURE.md`.

Upstream reading (human only, optional): SAD+ADR template packs that use C4 + Mermaid (e.g. community “SAD best practices” repos). Prefer [C4 Model](https://c4model.com/) and [MADR](https://adr.github.io/madr/) as stable references.

## Adopt (map onto existing docs)

| Idea | Lands in |
|------|----------|
| One lasting decision = one immutable record; supersede, never rewrite | `docs/DECISIONS.md` |
| Context → options → decision → consequences (✅/❌) | Every D-xx entry |
| Optional impact sections only when the decision earns them (architecture / data / security / performance / deps / deploy) | `DECISIONS.md` entry shape |
| Link related decisions | Index + **Related** on each entry |
| Progressive views: landscape → context → containers → (components only if needed) | `docs/frontend/ARCHITECTURE.md`, `docs/backend/ARCHITECTURE.md` |
| Mermaid (incl. C4) in-repo so GitHub renders without extra tools | Architecture docs + decision impact when a diagram changes |
| Light forks stay out of the ADR log | `docs/decision-logs/` |
| Evidence-driven ADRs: name verification class (local / contractual / concurrent / consequential) and recovery | [`enterprise-system-design.md`](enterprise-system-design.md) · FEATURE Verification |
| Workload trade-offs across reliability / security / cost / ops / performance when the whole deployable changes | ADR + ARCHITECTURE (cloud-agnostic Well-Architected lens) |

## Choose a pattern or a structure

The same seven steps lead to a code pattern ([`design-patterns.md`](design-patterns.md)), a cloud pattern ([`architecture-patterns.md`](architecture-patterns.md)) and a large-scale structure ([`system-design.md`](system-design.md)). Each of those guides names its own forces, baselines and families.

1. **Problem:** one sentence. What hurts or costs too much today?
2. **Forces:** what must stay true.
3. **Baseline:** no pattern at all, or what the framework or platform already has. Enough? Then stop: "none (baseline)" is a valid result and often the right one.
4. **Family:** which kind of pain is it?
5. **Candidates:** one to three rows of the guide's table.
6. **Packs:** open only those folders, never the whole library, and never paste one into a product.
7. **Choose,** and write it down (the Pattern or Architecture Decision Record) before the change is merged:

```text
Decision
Problem:         <one sentence>
Forces:          <what must stay true>
Numbers:         <peak requests, storage, bandwidth; or N/A and why>
Baseline:        <none, or the framework's or platform's own> — sufficient? yes/no, why
Candidates:      <A> — rejected because … ; <B> — rejected because …
Chosen:          <X> — solves <problem> by <mechanism>, or none (baseline)
Costs accepted:  <indirection, operation, lag, learning, …>
Exit path:       <how to remove it if it proves wrong>
Evidence:        <the test or measurement at the risky place>
```

## Resolve design questions

**Within a session.** Read the relevant requirements, decisions and code first. Check an ambiguous term against two concrete cases. If “active” can mean either signed in or entitled to use a service, ask what happens to a signed-in user whose entitlement expired. Group only independent unanswered questions, give a recommendation and defer dependent questions until their premise is settled. Continue unrelated work.

Record the agreed meaning immediately in the existing domain vocabulary, scoped to the context where it applies. Put observable behavior in acceptance criteria. If current code disagrees, record the mismatch for resolution. For discretionary ADRs, look for a costly reversal, a rationale future readers would miss and a genuine choice between alternatives. Keep mandatory decision records regardless.

**Across sessions.** When the outcome is clear but the route remains uncertain, use the existing planning backlog. Give each unresolved decision a question, prerequisites, evidence needed and a link to the answer once settled. Keep a research result or prototype distinct from approval. For example, “Can the provider revoke access offline?” needs evidence before deciding “How long may cached access last?” The implementation task then tests expiry at the agreed boundary.

Resume by checking the evidence and selecting an unblocked question. If every question waits on another, identify the circular assumption and resolve it with evidence or an owner decision. Revisit dependent answers when a premise changes. Supersede accepted records. Hand off once the remaining items describe work with testable outcomes. A decision alone never closes the work it authorizes.

Method sources checked 2026-12-19: [question sequencing](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/grilling/SKILL.md), [domain vocabulary](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/domain-modeling/SKILL.md), [multi-session decisions](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/wayfinder/SKILL.md).

## Forbid

| Do not | Why |
|--------|-----|
| Require a full standalone `SAD.md` that rewrites BRD/PRD/SRS/SECURITY | One home per fact; documents drift |
| Copy Uber/ride-share examples or multi-language template trees into the factory | Forever-generic; noise |
| Force microservices C4 examples onto a modular monolith | Architecture must match the product’s DECISIONS |
| Put every small choice in `DECISIONS.md` | Use `decision-logs/` or skip |
| Edit an **Accepted** entry’s decision text | Add D-xx and mark the old one Superseded |

## Professional bar (checklist)

When writing or reviewing architecture / decisions:

1. Can a new engineer see **why** this option beat the alternatives?
2. Are trade-offs honest (at least one real ❌)?
3. Does a consequential decision say what happens to security, data, or deploy — or explicitly say “none”?
4. Do FE and BE architecture docs show **context** (actors + externals) and **containers** (deployable pieces) before deep folder trees?
5. Is there still only one place for stack versions (SRS §2) and one place for API shapes (`API_CONTRACT.md`)?
6. For consequential boundaries: can you answer the six questions ([`enterprise-system-design.md`](enterprise-system-design.md))?

## Day workflow hook

When a day’s must-finish changes stack boundaries, ownership of a deployable, or a lasting trade-off: add or supersede a `DECISIONS.md` entry **in the same session** before closeout — see [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md).

When the ADR is about **queues, gateways, multi-region, sagas, or strangler slices**, choose with [`architecture-patterns.md`](architecture-patterns.md) (SF-20) and cite the chosen pack (or none).

Large-scale capacity/topology ADRs: also run [`system-design.md`](system-design.md) (SF-22).
