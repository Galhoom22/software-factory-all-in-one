# Judgment — Change sizing and delivery routes

**Last checked:** 2026-12-05.

Match planning depth to **scope and stakes**, not to ceremony. Start on the **smallest safe route**. Size work by **user-visible capability**, not by horizontal layers.

Absorbs (do **not** vendor their ticket tree, installer, or named agents): [BMad Method — How it works / Why it works this way](https://docs.bmad-method.org/) (right-sized routes, one story one capability, review depth by stakes, human marks done), checked 2026-12-05.

## Problem this prevents

- Running full PRD/UX/architecture theater for a one-file fix.
- Splitting AI work into tiny layer tickets (migration / API / form) that hide end-to-end behavior and exhaust reviewers.
- Letting automation mark work “Done” before a human verified the outcome.
- Letting brownfield recon describe how the code *ought* to work for a desired feature instead of how it *does* work.

## Routes (pick the smallest that fits)

| You have | Route | Planning depth |
|----------|-------|----------------|
| One self-contained change or tiny app, low stakes | **Quick build** | Straight to implement + verify; no new epic/PRD unless risk demands it |
| Several connected stories, one clear outcome, moderate stakes | **Capability slice** | Thin epic/story acceptance; skip formal UX/arch docs if already agreed |
| Multi-capability product work, shared contracts, regulated/high stakes, or many stakeholders | **Full depth** | Clarify → plan (requirements, UX as needed, architecture) → build → learn |

**Stakes override size.** A small change to a regulated money/PII path may need formal review; a large hobby project may keep planning light. Pair with SF-08 proportional depth ([`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md)).

## Size the work

1. **Size before detailed planning.** Blast radius of the change first; team size and calendar estimates second.
2. **One story = one complete capability** a person can see and verify end to end. Prefer a few substantial stories over many horizontal micro-tickets.
3. **Internal coding steps stay inside the build plan** (migrations, endpoints, views, tests) — not as separate board tickets that fragment the behavior.
4. **Keep later epics thin until inception.** Agree scope and boundaries before investing in edge-case detail for work that is still weeks away.
5. **If a request mixes two independent goals**, split the second out instead of shipping half-wired placeholders.
6. **Length alone is no reason to split.** Split when the pieces are separate outcomes, when a later piece needs the earlier one in real use first, or when no single reviewer could judge the whole. Use the fewest pieces that each prove something.
7. **Detail only the next piece.** Keep the later ones as a short list that says what the earlier work must show first. Tickets written far ahead describe a product that has since changed (points 6 and 7: Archon's [triage policy](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/workflows/sdlc/.shared/policy/triage.md), MIT, checked 2026-12-22, original wording).

## Human marks Done

Automated or agent builds stop at **built** (code + checks + local proof). Only a human (or automation the owner explicitly directed) marks tracker/day items **Done** after verifying the outcome. An owner's start cue for the day pipeline is that direction: the agent then closes items itself, after independent review, merge and post-merge verification ([`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md)). Unattended loops must not invent their own backlog or skip missing decisions — halt and report. Pairs with [`verification-engineering.md`](verification-engineering.md) (author ≠ judge).

## Review depth follows stakes

Every code change: human code-review bar, risk-matched tests, and a reviewer other than the builder (AI PR reviewer or separate session) before merge. High-risk / production-impacting changes get a deeper independent pass ([`adversarial-pr-review.md`](adversarial-pr-review.md)). Epic/actor completion warrants a short retrospective against original goals ([`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) lesson capture).

## Goal-blind brownfield recon

When researching an existing codebase before changing it: report what the code **does** at a cited commit (paths, behavior, history), without recommendations steered by the desired feature. Knowing the feature goal during recon biases the report toward how the system “should” work. Decide changes after the factual report. Pairs with [`competitor-recon.md`](competitor-recon.md) (evidence discipline) and product architecture docs.

## Forbid

| Do not | Why |
|--------|-----|
| Mandate a parallel ticket-tree SoT beside the product’s tracker | Product Jira/Notion/git remain SoT |
| Force full-depth planning on every quick build | Proportional depth is the professionalism win |
| Mark Done from builder narrative alone | Author ≠ judge |

## Related homes

- [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`02-DELIVERY.md`](../02-DELIVERY.md) · [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) · [`verification-engineering.md`](verification-engineering.md) · [`software-factory.md`](software-factory.md)
