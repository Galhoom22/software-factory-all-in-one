# Judgment — Codebase health (existing code as context, read-only debt audits)

**Last checked:** 2026-12-23.

An agent reads the repository before it writes, and it tends to repeat what it reads. Old, inconsistent or half-finished code therefore works like an instruction, even when no document says so. This guide has three uses: choose the right pattern when the code shows several, find what misleads agents without changing anything, and stop a mistake that keeps coming back.

**Evidence for the problem:** in a study of seven code models and eight Python libraries, the models used the deprecated API in 69.7% to 90.0% of the usable completions when the surrounding code came from functions that had used it, and in 9.0% to 17.8% when it came from up-to-date functions ([Wang et al., *LLMs Meet Library Evolution*, table III](https://arxiv.org/html/2406.09834v3), checked 2026-12-23). It measured completion, not agents that can search and run tests, so take the risk from it, not the numbers.

**Not here:** the bar for new code → [`code-quality.md`](code-quality.md). The second pass on your own diff → [`diff-guards.md`](diff-guards.md). How to refactor step by step → [`code-smells-and-refactoring/`](../code-quality/code-smells-and-refactoring/README.md). Documents and rules that agents load → [`lean-agent-instructions.md`](lean-agent-instructions.md).

## 1. Several patterns for one job: which do I follow?

Existing code is evidence of what was done, not proof of what is right. When the codebase does one job in more than one way, decide with the first line that gives an answer:

1. A decision record, the product's `AGENTS.md`, or its security, contract or architecture documents name the way.
2. A linter, type rule, architecture test or CI check that runs today enforces it.
3. The framework's documentation for the **pinned** version recommends it, and calls the other one deprecated ([`context7-docs.md`](context7-docs.md)).
4. The code that changed most recently **on purpose** uses it: a commit or pull request says why the old way was left.
5. Nothing answers. Follow the module you are in, or the nearest similar module when yours is new or mixed, and say in the pull request that several ways exist.

When two sources on the same line disagree, the product's `AGENTS.md` comes first ([`ARCHITECTURE.md`](../ARCHITECTURE.md) § 2). Between two decisions, the newer accepted one wins. If neither is clearly newer, ask the owner.

How often a pattern appears is not on the list: the older way is often the most common one.

Before you call a difference an inconsistency, look for its reason: a public contract, another runtime, a performance need, a migration in progress. A difference whose reason still holds stays. Write the reason next to it if nobody did, when that file is already part of your task.

Never add another way, unless the owner or line 1 asks for it. Name the file or rule you followed in the pull request, so the reviewer can check the choice.

## 2. Read-only audit

**When:** the owner asks for one, or approves it after you suggest it. Suggest it when a mistake came back (§ 4), a major dependency upgrade or a deprecation is planned, or the same review comment appears again. It is its own task: never part of a feature or a bug fix, and never on a timer that nobody asked for.

**How wide:** the smallest that answers the question.

| Width | Covers | Use when |
|-------|--------|----------|
| Touched | The files of one change, what they import and what calls them | A review comment repeats |
| Pattern | One pattern across the repository | A mistake came back, or an API is deprecated |
| Whole | The repository, module by module | The owner asked for it |

**It changes nothing.** Use read-only mode if the tool has one. Start from a clean tree. If the tree has changes that are not committed, audit a fresh clone, because the status looks the same when a changed file changes again. If those changes are what you have to audit, copy them into the clone and commit them there first. Note `git rev-parse HEAD` and `git status --porcelain` before and after: `HEAD` must be the same, and the status empty both times. Tests, linters and dependency reports may run, but only in a mode that rewrites no tracked file and touches no shared database or service. The report goes into the reply or the tracker, not into the repository.

**Look first for what an agent would copy:** two ways to do one job, deprecated calls, disabled tests, copied business rules, abstractions with one user, dead code, and comments, examples or rules that contradict the code. Then the rest.

**Proof before a finding:**

| Suspicion | A text search is not enough. Also check |
|-----------|------------------------------------------|
| Dead code | Routes, container bindings, events, queued jobs, scheduled commands, reflection, names built from strings, configuration, templates, migrations, public packages and other repositories that call it |
| Deprecated call | The documentation or changelog of the pinned version, with the replacement it names |
| Duplicate rule | Both copies must change for the same reason. Two similar lines with different reasons are not duplicates |
| Unneeded abstraction | Its callers, and whether it holds a policy ([`code-quality.md`](code-quality.md) § Before you write) |
| Misleading document or rule | The code or test that shows the opposite, and which of the two the decision log supports |

What you cannot prove is reported as **unproven**, with the check that would settle it, or a note that nobody here can run one. It is never fixed on suspicion.

**One row for each finding:**

| Field | Content |
|-------|---------|
| Where | File and line, and how many places in all |
| What and proof | What it is, and the command, document or test that shows it |
| Copied by agents? | Likely or unlikely, with an example if it already happened |
| Change | The smallest fix, and the example to follow |
| Severity | In the product's own words, or High, Medium or Low by the harm if nothing changes |
| Risk | What the fix could break, and which test would notice |
| Size | Files touched, and whether it can be undone alone |

Merge findings with one cause, and only point to those the tracker already holds, with any new proof. Order by harm to users first, then by how likely agents are to copy them, then the smallest fix first. Do not invent scores. An audit that finds nothing worth doing says so.

## 3. Fixing a finding

A finding is a proposal. Only the owner, or a standing rule of the product, turns it into work; "clean up the code" approves an audit, not a rewrite. Each approved finding is one task in the product's normal flow ([`change-sizing.md`](change-sizing.md)).

1. **Baseline.** Run the checks first and write down what already fails. If no test covers the behavior you must keep, add one that passes on the old code. Behavior that is itself wrong gets no such test: it is step 3.
2. **One finding, one pull request** that can be reverted alone. Behavior stays the same.
3. **A bug you meet is a separate task.** Do not fix it silently inside a clean-up, and do not write its wrong result into a new test as if it were right.
4. **The same checks after,** compared with the baseline. A test that must change to pass usually means that behavior changed: stop, and make it a separate decision. Only a test that names a moved or renamed internal part may follow the move, with the same assertions.
5. **Someone else judges it** ([`verification-engineering.md`](verification-engineering.md)).

**Not allowed inside a clean-up,** unless the owner approved that exact change: a new layer, pattern or dependency; a public API, schema or business rule; renaming or formatting beyond the finding; removing compatibility. **Never,** whoever asks: deleting, skipping or loosening a test, a check or an error report to make a clean-up pass.

## 4. A mistake that came back

The second time the same mistake appears in a repository, whichever agent made it, a longer instruction is rarely the answer. Find what taught it:

1. Which file, document, template or rule did the agent read before it wrote the wrong version? Search the repository for the same call, structure or sentence. If you find no source, say so and go on with step 3.
2. Fix that source, or ask for approval when it lies outside the task. While the wrong example stays, agents keep finding it.
3. Suggest a **pattern** audit (§ 2) for the other places.
4. Add a check that fails on the next one, and prove it: bring the mistake back in your working copy, see the check fail, and undo it. Write a rule in prose only when no check can see the mistake.
5. Record it ([`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md#lesson-capture) § Lesson capture), and name the source that misled in the root cause, or say that none was found.

## Ask for an audit

The ready request is in [`05-PROMPTS.md`](../05-PROMPTS.md#audits) § Audits.

## Checklist

- [ ] The pattern I followed has a reason from § 1, and the pull request names the example.
- [ ] An audit left `HEAD` as it was and the tree clean.
- [ ] Every finding has proof, or is marked unproven.
- [ ] No fix started without approval, and none mixed a bug fix with a clean-up.
- [ ] No test or check became weaker.
- [ ] For a mistake that came back, the misleading source is fixed or reported, and a check stops the next one where a check can see it.
