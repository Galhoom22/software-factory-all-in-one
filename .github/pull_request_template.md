## What and why

<!-- What does this change improve for any team using the kit? Link EXCELLENCE / coverage / method doc if relevant. -->

## Forever-generic checklist

- [ ] No product names, people, tracker keys, day-page URLs, secrets, or real personal data
- [ ] Inside GitHub's policies (`CONTRIBUTING.md` § Hosting-platform policies, SF-41): we have the right to publish every line, no personal data or secrets, no misleading name or logo use, no harmful tooling, no platform abuse; absorbed sources rewritten in original words and `check-originality.mjs --against <source>` passed (SF-62)
- [ ] Nothing gets weaker (SF-42): every removed or loosened gate, rule, check, section, source or fact is replaced in this change by something at least as strong, or is a correction (a wrong or overstated claim, or a fact no current trusted source confirms), and is named here
- [ ] Deepens an existing home when coverage is already strong (see `coverage/`)
- [ ] Raises professionalism (clarity, correctness, safety) — not vanity
- [ ] Ran every gate CI runs: `check-forever-generic.mjs`, `check-originality.mjs`, `check-duplicates.mjs`, `check-ratchet.mjs`, `check-content-integrity.mjs`, `check-routing-manifest.mjs`, `check-token-budget.mjs`, `check-cli.mjs`, `check-trial.mjs`, `check-structure.mjs`, `check-requirements-activation.mjs`, `check-seed.mjs`, `check-lessons.mjs` (commands in `CONTRIBUTING.md`)
- [ ] Reviewed net deletions in the diff (no tool output or elided view written back)
- [ ] Updated `coverage/` % or atlas row when coverage changed
- [ ] Added a `CHANGELOG.md` line under `[Unreleased]` (with migration steps if vendored copies must act)

## Test plan

- [ ] Describe how a reader can verify the change (file to open, check to run)
