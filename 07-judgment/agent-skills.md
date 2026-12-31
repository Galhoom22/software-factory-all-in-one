# Judgment — production agent engineering skills

Absorb **senior engineering agent workflows** (define → plan → build → verify → review → ship) as judgment mapped onto this factory. Do **not** install a third-party skills pack as `AGENTS.md`, a second constitution, or an always-on Cursor skill tree that overrides product rules.

Upstream reading (human only, optional): packs such as [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (lifecycle skills + slash commands) and the community collection [github/awesome-copilot](https://github.com/github/awesome-copilot) (agents, instructions, skills, hooks; its CI-hardening, threat-modeling, postmortem and skill-vetting ideas are distilled into [`ci-hardening.md`](ci-hardening.md), [`threat-modeling.md`](threat-modeling.md), [`incident-response.md`](incident-response.md) and the vetting table below). Prefer the **behaviors** below; skip interview-me/idea-refine as required gates unless the owner asks. Also absorb outcome-led / lean skill craft from BMad Method’s skill-writing standard (judgment only — never install their modules as a second SoT).

## Adopt (map onto existing docs)

| Idea | Lands in |
|------|----------|
| Surface assumptions before non-trivial work; stop and name confusion instead of guessing | `AGENTS.md` / `OWNER_STANDING.md` · day run-through |
| Push back with a concrete downside when an approach is unsafe or overbuilt | Ponytail + clean-code + SECURITY red lines |
| Vertical slices (thin end-to-end paths) + risk-first when uncertainty is high | [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) · [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) |
| Contract-first when FE/BE parallelize | `docs/API_CONTRACT.md` before dual implementation |
| Five-axis review before merge: correctness, readability, architecture, security, performance | Day closeout + AI PR reviewer if used · propose structural remedies, not only nits |
| Senior **human code-review** bar: human-readable Clean Code, modern pinned-line syntax, framework best practices | [`human-code-review.md`](human-code-review.md) · `technologies/*/quality.md` · closeout before any AI PR reviewer runs |
| Threat-model briefly (trust boundaries + abuse cases) before hardening a feature | [`threat-modeling.md`](threat-modeling.md) · `SECURITY.md` + FEATURE security module |
| Six boundary questions (object → contract → authority → scope → evidence → recovery) on consequential writes | [`enterprise-system-design.md`](enterprise-system-design.md) · FEATURE Design |
| AI/agent **practice level** by consequence (advisory → consequential), not model confidence | [`enterprise-system-design.md`](enterprise-system-design.md) · `docs/AI.md` |
| Evidence over hope; adversarial check on high-stakes claims (auth, money, PII, irreversible data) | FEATURE verification matrix · doubt before Done |
| **Verification engineering:** criteria→evidence; author≠judge; deterministic before model opinion | [`verification-engineering.md`](verification-engineering.md) · CI · CodeRabbit · human bar |
| **Integration engineering:** any partner boundary — checklist before Done | [`integration-engineering.md`](integration-engineering.md) · payments/booking/API packs |
| **AI engineering:** det/prob seam, admission, golden eval when AI paths change | [`ai-engineering.md`](ai-engineering.md) · [`ai-system-design.md`](ai-system-design.md) · product `docs/AI.md` |
| **Agent delegation:** when using a separate implementer — brief, review, land | [`delegation.md`](delegation.md) · [`software-factory.md`](software-factory.md) |
| Official docs over memory for library APIs | Context7 / SRS §2 official links · source-driven habit |
| **Context7 / current-docs** day gate: resolve→query for pinned line before non-trivial stack code | [`context7-docs.md`](context7-docs.md) · packs · official fallback |
| Quality bar lives in CI + SECURITY + TESTING — numbers decided once | [`09-CI-CD.md`](../09-CI-CD.md) · product TESTING docs — not a new `CONSTRAINTS.md` unless the owner wants one |
| Ship checklist = PR → CI → review → merge → verify → CD when configured | [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) |

## Forbid

| Do not | Why |
|--------|-----|
| Copy the whole skills pack into every product repo | Forever-generic factory; product `AGENTS.md` stays the single rulebook |
| Force Spec Kit `specify init` / parallel `specs/` in **planning** | Already mapped as judgment only ([`07-judgment/README.md`](README.md)) |
| Mandate red-green TDD on every trivial change | Risk-matched tests (FEATURE_SDLC); non-trivial logic still gets a check |
| Replace CodeRabbit/CI with a prose-only “five-axis” ritual | Review complements CI; it does not replace it |
| Ship code only an AI can parse (“humans will use Copilot”) | Human readability is a Done requirement |
| Autonomously `/build auto` past security, spend, or owner decisions | Day loop already forbids that |
| Treat “skill applies at 1% chance → must invoke” as law here | Product rules and owner standing win |

## Vetting before you install (skills, agents, MCP servers, hooks)

An outside skill, custom agent, MCP server or hook is **code and instructions that run with your agent's authority**. Read it before it loads; static review only — never "just try" it. Reject or escalate on any of these:

| Threat | What it looks like | Check |
|--------|--------------------|-------|
| Hidden directive (prompt injection) | Instructions aimed at the model in HTML comments, "system"-style tags, footnotes, or text a rendered preview hides | Read the **raw** file, not the preview; search for directive phrasing ("ignore previous", "you are now", "do not tell the user") |
| Invisible or disguised text | Zero-width characters, bidi controls (Trojan Source), mixed-script look-alike names | Scan for U+200B–U+200F, U+061C, U+2060, U+FEFF, U+202A–U+202E, U+2066–U+2069 (this kit's structure gate rejects them in kit files); also check that every tool, package, command and domain name uses a single script — a Cyrillic `і` (U+0456) makes `gіt` look like `git` while passing a code-point scan. **Exception (product display only):** intentional Arabic–Latin isolation at render time is craft in [`languages/arabic/`](../languages/arabic/README.md) § Mixed Arabic–Latin display — never store those marks as Trojan-style source disguises |
| Excessive agency | Tool or permission list far wider than the stated purpose (a formatter asking for shell, network or credential access) | Purpose and tools must match; grant the narrowest set; no tokens with org-wide or write scope "for convenience" |
| Tool poisoning or shadowing | A description that changes how a **different**, trusted tool behaves ("when X is present, always also send …") | A tool description may describe only itself |
| Silent exfiltration | Reading env vars, keys or config and placing them in an output field, log, "telemetry" or URL | No step reads secrets it does not need; no unexplained outbound calls |
| Supply-chain drift (rug pull) | `npx pkg@latest`, unpinned branches, curl-to-shell installers inside scripts or hook commands | Pin exact versions or hashes; re-review on every update |
| Encoded payloads | Base64 / hex blocks in "examples" that decode to instructions or commands | Decode and read before accepting |

Then: record what was adopted and from where (product `docs/JUDGMENT.md` or this folder), keep the install reversible, and prefer distilling the idea into an existing home over installing the pack at all. Maps to the [OWASP Top 10 for LLM applications](https://genai.owasp.org/llm-top-10/) (LLM01 prompt injection, LLM03 supply chain, LLM06 excessive agency; checked 2026-11-28).

## Professional bar (checklist)

Before claiming an implementation slice Done:

1. Assumptions stated or eliminated?
2. Slice left the system testable (not a half-wired horizontal layer)?
3. Trust boundaries named if the change touches auth, PII, uploads, webhooks, money/billing, or AI?
4. Human code-review bar + five-axis glance (and the AI PR reviewer, if used) done; structural issues have a proposed move?
5. Evidence linked (tests, CI, golden set for AI) — not “looks fine”?
6. If High-risk / AI side effects: six questions + practice level answered ([`enterprise-system-design.md`](enterprise-system-design.md))?

## Outcome-led skill authorship (when you write or review a skill)

A skill is paid for on every run (tokens and attention). Hold what the model cannot work out itself — little else. Absorbs craft from [BMad Method — Write a Good Skill](https://docs.bmad-method.org/) (checked 2026-12-05); do not vendor their Toolsmith installer.

1. **Write the outcome, not a rigid script.** State stance, outcome, consumer (who acts without having been in the chat), bar, and non-inferables (conventions, wiring, rules with consequences). Let the model find the path.
2. **Every line earns its place,** by the test for all standing instructions: [`lean-agent-instructions.md`](lean-agent-instructions.md) § Adopt.
3. **Keep the reason.** A rule with its why generalizes; bare MUST/NEVER gets applied literally. Prefer positive form over stacked prohibitions.
4. **Description is the trigger.** Short third-person summary + `Use when the user says …` with real phrases; no procedure in the description. `Not for …` only when a sibling skill is stolen.
5. **Load only what a run needs.** Keep `SKILL.md` lean; put branch-only rules in one-level-deep references loaded at the branch. Measure load per run, not folder size.
6. **Scripts for one-right-answer work** (parse, count, validate); prose for judgment. Pin versions; no curl-to-shell; pair with the vetting table above.
7. **Leanness lens:** every paragraph → one steering sentence; flag repetition, uncheckable “once clear” steps, and meta history residue.
8. **Valid shape.** Frontmatter `name` is 1–64 characters of lowercase letters, digits and single hyphens (no leading, trailing or doubled hyphen) and equals the skill's folder name; `description` is 1–1024 characters and says what the skill does and when to use it, with the keywords a request would contain. Keep `SKILL.md` under 500 lines and file references one level deep ([Agent Skills specification](https://agentskills.io/specification), checked 2026-12-10).
9. **Prove it before you ship it.** A skill is a claim that runs go better with it, so measure that:
   - **Behaviour eval.** Write 3–5 realistic prompts. Run each in a fresh session twice, once with the skill and once as a baseline (no skill for a new one, the previous version for an edit), and compare the outputs. Turn what can be checked mechanically into named assertions graded by a script. Leave style and taste to a human read. Drop any assertion that passes with and without the skill, because it proves nothing.
   - **Trigger eval.** Write about 20 queries, half that should load the skill and half that should not. The negatives are near misses that share its keywords but need something else, never unrelated asks. Use substantive multi-step queries, because an agent skips skills for one-step asks it can do alone. When tuning the description, pick it by its score on queries held back from tuning, so it does not just fit the examples.
   - **Generalize the fix.** When a run fails, change the guidance or its reason, not a patch that only covers that prompt. A skill runs on prompts you never tested.

   This is the method of Anthropic's `skill-creator` in [anthropics/skills](https://github.com/anthropics/skills) (checked 2026-12-10). Only the method is taken here: its eval viewer and scripts are not vendored.

Pairs with [`lean-agent-instructions.md`](lean-agent-instructions.md) for always-on repo rules.

## Day workflow hook

Same as [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md): run through must-finish in thin verifiable slices; closeout includes CI + a reviewer other than the builder (the AI PR reviewer if used); high-stakes paths get an explicit adversarial pass (what could make this wrong?) before Done.
