# Learning from mistakes

Hard-won **engineering** lessons so the same non-obvious bug is not paid for twice.

Use this folder in the **planning** repo (prototype / docs bugs) and copy the same pattern into each **implementation** repo (API / app bugs). Planning-process lessons stay in `software-factory-all-in-one/06-LESSONS.md`. **UI visual defects** go in `project-ui/DESIGN-ERRORS.md` (fix same turn + append).

## When to write

Automatically, the same session, whenever a mistake surfaces — no owner ask ([`08-IMPLEMENTATION-DAY.md`](../../software-factory-all-in-one/08-IMPLEMENTATION-DAY.md) § Lesson capture):

- A defect, failed build or check, or wrong assumption was found (by you, CI, a reviewer or a teammate), or
- The owner had to intervene to crack a stuck bug, or
- A hunt ended in a root cause or discovery others will hit (queue-after-commit, CI language pin, image drifting from the lockfile, …)

Capture every real root cause. If an entry already covers it, deepen that entry instead of adding a new one. Skip only typos and pure noise.

## Naming

`docs/learning-from-mistakes/<kebab-problem>.md`

## Template

```markdown
# <Problem in one line>

**Date:** YYYY-MM-DD · **Area:** <domain / file>

## Symptom

What looked wrong.

## Root cause

The non-obvious truth.

## Resolution

What fixed it (credit owner guidance if that unblocked it).

## Lesson

Transferable rule for next time.

## Prevention

The gate, test, checklist line or template change that now stops it recurring (link it), and the kit lesson it feeds as `software-factory-all-in-one/06-LESSONS.md` ("<exact lesson title>").

## Automated verification

The test or CI check that fails if the prevention is removed or broken — name it, and test the failure case, not only the passing one. Write "none possible" with the reason when the cause is outside the repository (a provider outage), and say how the process stays safe meanwhile.
```

CI runs `node software-factory-all-in-one/scripts/check-lessons.mjs`: it fails a record without the **Root cause**, **Prevention** or **Automated verification** section, or one whose quoted `06-LESSONS.md` title no longer exists. Documentation alone does not stop a mistake from returning; the verification is what does.

## Promote to the factory (same session — automatic)

The factory is public. Once the owner has said yes to sharing (`docs/OWNER_STANDING.md` § Factory stays generic and read-only; asked once), agents promote **without waiting for the owner**, the same session, whenever the **Lesson** would help the **next** product:

1. Add one bullet to the matching section of the factory's `06-LESSONS.md` (forever-generic — no product names, people, or ticket keys) **and** put the **Prevention** in its natural home: a gate or self-test in a template script, a CI job in the CI templates, a checklist line in TESTING / SECURITY / DOCKER, or a fixed template. Work in a checkout of the factory repository (or the maintainer's source copy), never in a vendored copy.
2. Ship it as a pull request to the factory repository the same session; with the maintainer's standing approval it goes on through sync and release.
3. Leave the detailed story in this folder; the factory keeps the rule and the prevention, not the story.
4. **Do not promote** typos, or a rule `06-LESSONS.md` already holds — deepen that bullet instead.

Starter examples (generic): [`seed-workflow-drift.md`](seed-workflow-drift.md), [`queue-dispatch-before-commit.md`](queue-dispatch-before-commit.md), [`ci-runtime-mismatched-lockfile.md`](ci-runtime-mismatched-lockfile.md), [`ai-suggestions-must-not-mutate-source.md`](ai-suggestions-must-not-mutate-source.md), [`laravel-serve-strips-compose-env.md`](laravel-serve-strips-compose-env.md), [`docker-image-drift-from-lockfile.md`](docker-image-drift-from-lockfile.md).

## Recall

Before declaring a hard bug unsolvable, scan this folder, the sibling implementation repo’s `docs/learning-from-mistakes/`, `software-factory-all-in-one/06-LESSONS.md` § Implementation, and `project-ui/DESIGN-ERRORS.md`.
