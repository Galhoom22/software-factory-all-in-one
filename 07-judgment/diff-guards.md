# Judgment — reactive diff guards (AI output before it ships)

**Last checked:** 2026-12-05.

After an agent (or human+agent) **produces** code, tests, or docs, run a focused **second pass on the diff** before present / commit / merge. Strongest as a **reactive** gate; use live-while-writing only when explicitly invoked.

Absorbs forever-generic craft from [amElnagdy/guard-skills](https://github.com/amElnagdy/guard-skills) (MIT: clean-code / test / docs guards; checked 2026-12-05). Do **not** vendor the Skills CLI package or platform skill trees. Optional local install is a harness experiment.

Pairs with [`code-quality.md`](code-quality.md) (always-on Clean Code), [`human-code-review.md`](human-code-review.md) (senior readability bar), [`verification-engineering.md`](verification-engineering.md) (author ≠ judge), [`delegation.md`](delegation.md) (implementer sweep).

## Problem this prevents

First-pass AI output looks productive and ships systematic defects: swallowed errors, hallucinated APIs, mock-heavy tests that assert internals, and docs that name symbols that do not exist. Generic clean-code rules catch some of this; they miss the **AI-typical** layer and the habit of skipping a second pass when the first pass “worked.”

**Target:** every non-trivial change gets a surface-matched guard pass with evidence — or an honest N/A.

## When to open this guide

- You just wrote, edited, or refactored production code, tests, or technical docs
- Closeout before present/commit/merge on an agent-built slice
- Reviewing a PR that is mostly AI-authored

**N/A:** factual Q&A, pure architecture talk, running CI, marketing prose.

## Modes

| Mode | When | Behavior |
|------|------|----------|
| **Guard-pass** (default) | After the work exists | Check the diff; **fix** violations before presenting |
| **Live** | User invoked the guard before writing | Apply the same rules while writing; still self-check before delivery |
| **Review** | User asks for audit / critique only | Findings report with file:line + fix; do not edit unless asked |

Project `AGENTS.md` / TESTING / docs style win on conflict. Linters and test runners stay mechanical; this guide is judgment.

## Pick the surface

| Diff mostly changes | Guard for | Then also |
|---------------------|-----------|-----------|
| Production code | **AI failure modes** below + [`code-quality.md`](code-quality.md) | Platform overlay if the stack has one |
| Tests | **Test rules** below + [`verification-engineering.md`](verification-engineering.md) | code-quality if helpers hold real logic |
| README / API docs / docstrings / changelog / samples | **Docs-as-claims** below | — |

## AI failure modes (production code)

Scan the touched production diff for these **before** calling it done. Classic Clean Code / SOLID still apply via [`code-quality.md`](code-quality.md); this list is the AI-typical layer.

| # | Pattern | Rule |
|---|---------|------|
| 1 | Broad catch → null/empty “success” | Catch only recoverable types; never hide outages as empty data |
| 2 | Null/type guards for impossible cases | Trust typed contracts **inside** the boundary; validate at trust boundaries |
| 3 | Premature Factory/Strategy/DI | No interface/factory until a **second** concrete user exists, except a port or adapter that keeps an outside vendor, or a required contract or access check, at the boundary |
| 4 | Comment / docstring pollution | No paraphrase comments; no scaffolding “Step 1…”; delete commented-out code |
| 5 | Copy-paste duplication | Reuse or parametrize; do not fork near-identical blocks |
| 6 | Hallucinated APIs / packages | Every import and call must exist on the **pinned** line (pack / official docs / Context7) |
| 7 | Generic names (`data`, `result`, `helper`, `manager`) | Intention-revealing domain names |
| 8 | Long multi-job functions | One thing, one level; early returns |
| 9 | Parameter explosion / boolean flags | Split or introduce a small typed options object only when earned |
| 10 | Style drift from neighbors | Match the file’s casing, imports, error idiom |
| 11 | Dead code / unused imports / half-impl | Delete or finish; no TODOs that leave broken paths callable |
| 12 | Mock/fallback “success” in production | No silent degraded success on real-work paths |
| 13 | Plausible-but-wrong logic | Re-read against the brief/spec; prefer a failing test over vibes |
| 14 | Speculative config / options | YAGNI — no knobs for hypothetical futures |
| 15 | New dependency for a few lines | Prefer stdlib / platform / already installed ([`packages.md`](packages.md)) |

**Refactor vs correctness:** if the ask is “make it cleaner,” do not change observable behavior unless labelled as a separate finding. If the ask is “find bugs,” behavior fixes are in scope.

## Test rules (generated or changed tests)

1. **Behavior, not implementation** — assert returns and observable side effects; do not assert internal helpers were called (unless that call **is** the boundary under test).
2. **Mocks only at system boundaries** — network, DB, filesystem, clock/random, third-party SDKs, LLM APIs. Do not mock your own state objects to force a “unit.”
3. **Assert the response handling** — when you mock a boundary, assert what the caller does with the result; avoid match-anything matchers for money/IDs you built in the test.
4. **Parametrize, don’t copy** — near-duplicate bodies that differ by one value become one table-driven test.
5. **Each test catches a distinct bug** — if you cannot name the bug no other test catches, delete it.
6. **Do not re-test the framework** — assert product logic, not that the runner or assertion library works.
7. **Sacred production regressions** — do not weaken, skip, or delete a regression that protects a shipped bug without an explicit replace that still fails without the fix.
8. **A request for a test names its price and its prize.** State the behavior at risk, a realistic edit that would break it while today's tests stay green, and the smallest test that would catch it. "Line 40 is not covered" is not a finding. One factory reviewed 78 of its findings and saw that 44 were test requests that cost rounds and protected little ([Archon test policy](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/factory/policy/tests.md), MIT, checked 2026-12-22). Never relax this for money, permissions, secrets or data loss: a gap there is always a finding.
9. **Do not pin wording.** A test on the exact text of a log line or message breaks on every edit and guards no behavior. Assert the error code, the state or the effect. Text that a law, a contract or another program depends on is the exception.
10. **Project TESTING docs win** — FE/BE TESTING + risk-matched depth ([`verification-engineering.md`](verification-engineering.md)).

## Docs-as-claims

Documentation is a list of **checkable claims** about the codebase. AI prose often documents how APIs *usually* look.

1. Extract claims: symbols, flags, endpoints, config keys, paths, versions, behavioral sentences.
2. Verify each against the definition site (grep the definition, not a usage), route table, CLI `--help`, or schema — **read**, do not recall.
3. Every code sample must resolve imports and match real signatures; no local-only paths or real credentials.
4. Document **actual** behavior; if code and older docs disagree, flag the disagreement — do not silently invent.
5. No unverifiable performance / “production-ready” claims without a repo source (benchmark, CI matrix, changelog).
6. A code change that alters documented behavior **owes** a docs change in the same slice.

When you cannot verify (private dependency, unreachable service): say so, downgrade the claim, never fluent-guess.

## Platform overlays (optional)

WordPress / WooCommerce shipping checks (escaping, nonces+capabilities, prepared SQL, HPOS-safe orders, money formatting) are **stack-specific**. Load them only when the product uses that stack: WordPress from [`technologies/wordpress/`](../technologies/wordpress/README.md); WooCommerce has no pack yet, so check its official documentation or use an optional local guard install, vetted first ([`agent-skills.md`](agent-skills.md)). Do not treat WP/Woo skill trees as the factory SoT.

## Day workflow hook

1. Finish the first implementation / test / docs pass.
2. Open this guide; pick the surface; run guard-pass (or review mode if asked).
3. Fix blockers; re-run project gates; then human-code-review bar and CI as usual.

## Anti-patterns

| Do not | Why |
|--------|-----|
| Skip the second pass because “tests passed” | AI declares success while defects remain |
| Vendor guard-skills as AGENTS | Second constitution; use this judgment |
| Score “% cleaner” without a baseline | Invented metrics |
| Platform-guard a non-WP/Woo repo | Wrong overlay |
| Weaken regressions to make green | Hides the bug the suite exists for |

## Professional bar (checklist)

- [ ] Surface chosen (code / tests / docs) and mode clear — or N/A
- [ ] AI failure modes scanned on production diffs; classic Clean Code still applied
- [ ] New/changed tests obey mock/behavior/parametrize rules
- [ ] Doc claims verified against definition sites; samples honest
- [ ] Blocking findings fixed before present/commit/merge

## Related homes

- [`code-quality.md`](code-quality.md) · [`human-code-review.md`](human-code-review.md) · [`verification-engineering.md`](verification-engineering.md) · [`packages.md`](packages.md) · [`context7-docs.md`](context7-docs.md) · [`delegation.md`](delegation.md)
- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md)
- Upstream (optional): [amElnagdy/guard-skills](https://github.com/amElnagdy/guard-skills)
