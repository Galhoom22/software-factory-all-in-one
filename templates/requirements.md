# {{PRODUCT}} — Product Requirements

> ⚠️ **Planning only.** This repository is for product planning only. It is **not** the implementation repository and contains no application code — only a non-functional, mock-data prototype in `project-ui/`.

> 💡 Idea: {{ONE_LINE}}

<!-- When these requirements follow from my-project-requirements.md, the line that `node scripts/check-planning-entry.mjs` prints goes here. -->

<!-- Write every point as one line that starts with its kind, as the lines below do (User:, System:, Rule:, Problem:, …). One fact per line. -->

---

## 1. Product Overview

- Idea: What the product does, in a few lines, following the user's path through it.
- Domain: Verticals {{VERTICALS}} · Core: {{CORE_SUBDOMAIN}} (why it differentiates) · Supporting: {{SUPPORTING_SUBDOMAINS}} · Generic: {{GENERIC_SUBDOMAINS}} (adopted, not built) — classified with [`business-domains.md`](software-factory-all-in-one/07-judgment/business-domains.md).
- Market: {{MARKETS}} · Verdict per market: Go / Adapt (changes) / No-go (reason) · Audience: {{AUDIENCE_SEGMENTS}} — checked with [`markets.md`](software-factory-all-in-one/07-judgment/markets.md); laws and licences live in `docs/COMPLIANCE.md`.

## 2. The Problem We Solve

- Problem: One line per real problem the target users have today.

## 3. Product Core

- User: The central objects the user creates and works with.
- System: What the system guarantees about them.

## 4. Value Proposition and Pricing

- Product: Why this product instead of the alternatives.
- Plan: Each plan with its price, or "defined later".
- Rule: Pricing and payment rules (regions, currencies, renewal, refunds).

## 5. Core Product Flow

### Step 1 — {{FIRST_STEP}}

- User: What the user does.
- System: What the system does in response.

## 6. Features

<!-- One subsection per feature. Copy this block. -->

### {{FEATURE_NAME}}

- User: What the user can do.
- System: What the system does.
- Rule: Limits, validations, and edge cases.

## 7. Current Actor Scope

> **Delivery:** There is no MVP delivery mode. This section is the actor in focus, designed to production quality (`docs/DELIVERY.md`). It holds the actor's **complete** scope, everything it will ever do in the product, as one confirmed task list; no part of it waits in a phase (software-factory-all-in-one/02-DELIVERY.md § An actor is one complete scope, never phases).

### Mandatory Requirements

- User: Everything this actor will ever be able to do in the product, not only at launch.

## 8. Later Actors

- Actor: Each later actor, in the order of their turns, with its own complete scope when its turn comes.
- Rule: Work moves to the next actor only when every task of the current actor is designed, implemented and verified. Integration testing runs when the owner calls it and holds back no actor (`docs/DELIVERY.md`).

## 9. Product Differentiators

- Differentiator: What competitors do not do.

## 10. User Experience Principles

- Principle: The fewest possible steps, with a clear goal for each step.
- Principle: The interface is available in {{UI_LANGUAGES}}, with a language switch on every screen when there is more than one.

## 11. Security and Privacy Principles

- Principle: Collect only the data the product needs.
- Principle: Every page and feature follows `docs/SECURITY.md` and `docs/COMPLIANCE.md`.

## 12. Ideas Not Yet Assigned

- Idea: Each idea that no actor owns yet. Before the next actor's turn, the person gives every idea to an actor (it joins that actor's scope) or rejects it; never group ideas into phases.

## 13. Product Metrics

- Metric: How we know users get value (activation, completion, return rate).

## 14. Implementation Priorities (Current Actor)

### Priority 1 — Foundation

- Priority: Build order for the current actor.

## 15. Product Boundaries

- Product: What we are.
- Product is not: What we are not, yet.

## 16. One-Sentence Product Definition

- Definition: {{ONE_LINE}}

## 17. Governing Product Rules

<!-- The few rules no change may break without the owner's explicit approval. CI checks that this section exists. -->

- Rule: **There is no MVP delivery mode.** Deliver one actor at a time to production-ready completeness (`docs/DELIVERY.md`): plan here → prototype millimetre-accurate → implement in FE/BE → return for the next actor.
- Rule: {{RULE}}
