# Business Requirements Document (BRD) — {{PRODUCT}}

> ⚠️ **Planning only.** This repository is for product planning only. It is **not** the implementation repository.

| Field | Value |
|-------|-------|
| Document | Business Requirements Document |
| Product | {{PRODUCT}} |
| Status | Draft |
| Source of truth | [`requirements.md`](../requirements.md) |
| Related | [`PRD.md`](PRD.md), [`SRS.md`](SRS.md) |

---

## 1. Purpose

This document defines **why** the product exists: the business problem, objectives, users, and how success is measured.

## 2. Business Problem

- One line per problem (requirements.md §2).

## 3. Business Objectives

| ID | Objective | Measure |
|----|-----------|---------|
| BO-01 | {{OBJECTIVE}} | {{MEASURE}} |

## 4. Target Users

| Segment | Need |
|---------|------|
| {{SEGMENT}} | {{NEED}} |

## 5. Stakeholders

| Stakeholder | Interest |
|-------------|----------|
| Product owner | Scope, priorities, pricing |
| Frontend developer | Screens, UX, accessibility |
| Backend developer | Data, API, security, integrations |

## 6. Business Requirements

<!-- Every BR must be covered by a PRD feature and appear in SRS §10 Traceability (the prototype test checks it). -->

| ID | Requirement |
|----|-------------|
| BR-01 | {{REQUIREMENT}} |

## 7. Scope

- **In scope now:** the whole scope of the actor that `docs/DELIVERY.md` § 5 Progress shows in focus: [`requirements.md`](../requirements.md) § 7 (Current Actor Scope).
- **Later actors & unassigned ideas:** [`requirements.md`](../requirements.md) § 8 (Later Actors) and § 12 (Ideas Not Yet Assigned) — sequencing only; never split the current actor into phases.

## 8. Competitive Positioning

| Alternative | Gap we fill |
|-------------|-------------|
| {{COMPETITOR}} | {{GAP}} |

## 9. Success Metrics

| Metric | Target |
|--------|--------|
| {{METRIC}} | {{TARGET}} |

## 10. Assumptions and Constraints

- Team: {{TEAM}}

## 11. Risks

Method: factory [`07-judgment/compliance-ethics-risk.md`](../software-factory-all-in-one/07-judgment/compliance-ethics-risk.md#the-product-risk-register-every-product-kept-current) § The product risk register. Default scale when the product has none of its own: score = likelihood (1–5) × impact (1–5); High ≥ 15, Medium 6–14, Low ≤ 5. Accepting a High risk needs a dated owner decision in DECISIONS.

**Risk appetite:** {{WHAT_THIS_PRODUCT_WILL_NOT_ACCEPT}}

| ID | Category | Risk (cause → event → consequence) | L | I | Score | Treatment | Owner | Proof | Review | Status |
|----|----------|-------------------------------------|---|---|-------|-----------|-------|-------|--------|--------|
| R-01 | {{CATEGORY}} | {{RISK}} | {{L}} | {{I}} | {{SCORE}} | {{AVOID_REDUCE_SHARE_ACCEPT}} | {{OWNER}} | {{PROOF}} | {{REVIEW_DATE}} | {{OPEN_OR_CLOSED}} |
