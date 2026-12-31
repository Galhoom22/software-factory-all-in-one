# Judgment — Lean always-on agent instructions

**Last checked:** 2026-12-05.

Keep repository instruction files (`AGENTS.md`, harness pointers, always-on rules) **small, verified, and behavior-changing**. Bloated always-loaded prose burns tokens every session and buries the rules that prevent real mistakes.

Absorbs (do **not** vendor their installer, ticket tree, or named agents): [BMad Method — Theory of Project Context](https://docs.bmad-method.org/) (project-context craft), checked 2026-12-05.

## Problem this prevents

Long “helpful” `AGENTS.md` files that restate the repo map, framework tours, and language defaults. Agents pay for every line on every turn; critical policy gets diluted; summaries of source code drift while the code stays current.

## Adopt

1. **Earn every always-loaded line.** A line belongs in `AGENTS.md` (or an always-on rule) only when removing it would change what the agent does on ordinary tasks — or when rediscovering the fact late is expensive (a silent wrong path, a compliance miss, a known pitfall). Cut what a capable model already knows; when you cannot name the wrong action that a line prevents, it goes.
2. **Prefer live source over prose maps.** Agents read code more accurately than paraphrases of modules, stacks, or folder tours. Do not paste architecture tours into always-on instructions.
3. **Pointers need observable triggers.** If a rule points to another file, name a concrete trigger (path, file type, named task) — not “when complex” or “before first edit.”
4. **Two contexts, two homes.** Implementation caveats (commands, frozen paths, observed pitfalls) live in the code repo’s always-on block and stay short. Planning rationale (rejected options, long domain goals) lives in planning docs / decisions / tickets — not loaded on every tiny coding session.
5. **Working rules stay.** Do not delete a pitfall or policy just because failures stopped appearing; a working rule erases its own evidence. Retire a line only when the guarded thing is gone, a tool/CI check enforces it, or a human explicitly retires it.
6. **Extra context is a cost.** Adding lines is never free. Prefer Refresh/Audit habits: re-check caveats against the live repo; end audits same size or smaller.

## What earns a place (examples)

| Keep | Why |
|------|-----|
| Command caveats config does not reveal | Wrong entry script, tests that need a service, CI-only typecheck |
| Policy code cannot express | Frozen paths, generated files, branch/commit rules, compliance |
| Conventions that differ from language defaults | Agents follow common defaults unless told |
| Observed pitfalls with evidence | Lessons, recurring fixes, maintainer catches |
| Cross-component rules | Invisible from the single file being edited |
| Prohibition + permitted alternative | “Do not X; use Y” beats vague advice |

## What is left out

| Leave out | Why |
|-----------|-----|
| What the code already says | Source is fresher than summaries |
| Repo structure / file maps | Layouts rot; agents can list directories |
| Overview / tour documents | Behavior change ≠ introduction |
| Language and framework defaults | Models already know them |
| Interesting-but-unused facts | Curiosity ≠ mistake prevention |
| Style rules a formatter/linter/CI already enforces | Delete the prose once the check lands |
| History narration and aspirational state | Git + tickets own those |

## Neither code nor documents alone

"Let the code be the only truth" is half right. Code shows what happens. It cannot show that a behaviour is a mistake, what was rejected, what the law asks, or what comes next. Documents hold that, and mislead as soon as they are old. So keep both, and keep them together ([SF-81](../DECISIONS.md#sf-81-a-document-changes-with-what-it-describes-and-a-gate-proves-it)):

- **A fact has one home.** What a test, a type or a command shows is not written down again.
- **A decision is not taken before its documents say it.** Each new entry of the decision log lists what it changes.
- **A gate looks for what people forget:** [`check-current.mjs`](../templates/scripts/check-current.mjs) in every repository, for names that are gone, superseded decisions, and documents older than what they describe.
- **History is marked as history,** so that nobody takes it for the present.

How common the fault is: a study of 356 repositories with instruction files for AI tools found stale references in 23 % of them, and the authors call that a first signal, since a third of the sample they checked by hand was no clear fault ([Context Rot](https://arxiv.org/abs/2606.09090)). Of the most popular projects on GitHub, 28.9 % had an outdated reference in their documentation ([Tan, Wagner and Treude](https://arxiv.org/abs/2212.01479); both checked 2026-12-30). The gate uses their idea, a name that was there and is gone, and asks more: it also follows decisions.

## Forbid

| Do not | Why |
|--------|-----|
| Dump a methodology’s full agent personas into `AGENTS.md` | Product/factory rulebooks stay the single SoT |
| Grow always-on instructions to “be thorough” | Dilution is a professionalism failure |
| Replace CI/hooks with more prose | Prefer mechanical enforcement, then delete the line |

## Day / closeout hook

When editing `AGENTS.md`, harness rules, or always-on skills: apply the earn-a-place test; record why a new line stays; prefer a CI/check over a paragraph. Pairs with [`context-window.md`](context-window.md), [`agent-skills.md`](agent-skills.md), templates `AGENTS.template.md`.

## Related homes

- [`context-window.md`](context-window.md) · [`agent-skills.md`](agent-skills.md) · [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`templates/AGENTS.template.md`](../templates/AGENTS.template.md)
