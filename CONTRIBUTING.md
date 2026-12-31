# Contributing to Software Factory All-in-One

Thanks for helping raise the craft. This repository is **forever generic**: practices that help any team ship software with AI agents — never one product's private details. Agents also follow [`AGENTS.md`](AGENTS.md); this file is the procedure for humans and agents alike.

## Hard rule (enforced)

CI runs `node scripts/check-forever-generic.mjs` on every push and pull request. It blocks structural leakage — mailboxes, secret-shaped tokens, private page URLs, absolute user paths — not every possible private name, so review still matters. If structural private leakage (a mailbox, a secret, a private page URL, an absolute user path) ever slips in once:

1. Remove it in the same change.
2. Add a rule to [`scripts/forever-generic-denylist.json`](scripts/forever-generic-denylist.json) so that *shape* cannot return.

Names of private products, people or organisations cannot be listed in a public denylist; maintainers block them with a private one before publishing (see § Maintainers).

**An agent working in a product asks its owner once** before the first pull request here, because this repository is public and the pull request carries the owner's account name (SF-67). The product's `docs/OWNER_STANDING.md` keeps the answer.

## Sources and evidence (SF-37)

Nothing enters the kit on memory or on a guess. Every fact you add (a version, an API, a default, a law, a figure, a best practice, a common mistake) must be correct, and a source must prove it.

A source counts only when it passes all three tests:

1. **Trusted.** Use the highest tier that covers the fact:
   - **Tier 1, primary:** the official documentation, specification, release notes or source repository of the technology; a standards body (W3C, WHATWG, IETF, ISO, Ecma); the official text of a law, or its regulator or government publisher.
   - **Tier 2, recognised publisher:** an established statistics or research publisher, or a peer-reviewed paper, only for facts that no tier 1 source covers.
   - **Never evidence:** personal or company blogs on third-party platforms, forums and Q&A sites, social media, video, tutorials and content farms, AI-generated answers, and search-engine summaries. They may point you to a source; they never stand as one.
2. **Relevant.** It states the exact claim, for the version, platform or country the text is about, not a neighbouring one.
3. **Current.** It is the latest edition: not marked deprecated, archived, legacy or superseded, and not the page of an older version line. When a trusted source is outdated, find its current replacement; if none confirms the fact, leave the fact out.

Read the source in the same session, then cite it next to the claim or in the file's `## Sources` or `official-refs.md` with a `YYYY-MM-DD` check date. When sources disagree, the higher tier wins; when a fact cannot be confirmed, leave it out or write it as an open question. `check-structure` rejects links to hosts on the never-evidence list ([`scripts/untrusted-source-hosts.json`](scripts/untrusted-source-hosts.json)); review checks the rest.

## Hosting-platform policies (SF-41)

The kit lives on GitHub and is public, so everything it contains must also stay inside GitHub's policies. Breaking them can get content removed, a repository disabled or an account suspended, which would stop the kit for every product that uses it. Before you add anything, check it against the current policy pages ([Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies), [Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service), [DMCA takedown policy](https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy), [trademark policy](https://docs.github.com/en/site-policy/content-removal-policies/github-trademark-policy); checked 2026-12-02). The kit never contains:

1. **Content you have no right to publish.** Text, images or code copied from a book, course, paid document, website or another repository whose licence does not allow it. Write original prose, quote briefly with the source named, and link instead of copying (Terms of Service § D.3 and § D.6, DMCA policy).
2. **Personal data.** Anyone's private email, phone number, address, identity or bank number, medical data or credentials, or any detail that identifies a private person, even if it is public elsewhere (doxxing and privacy policy). This includes clients, freelancers and users in examples; use generic roles and fictional `example` values.
3. **Secrets.** Tokens, keys, passwords or certificates, real or placeholder-shaped; `check-forever-generic` blocks the known shapes.
4. **Misleading use of a name or brand.** Naming a technology, platform, standard or national system to describe it is fine; implying affiliation, endorsement or that the kit speaks for it is not, and the kit never uses GitHub's or another owner's logo (impersonation and trademark policies).
5. **Harmful tooling or instructions.** Malware, exploit code aimed at systems you are not authorised to test, attack infrastructure, ways around licence keys or access controls, or scraping and bulk automation against a service whose terms forbid it (Acceptable Use Policies § 3–5, § 7).
6. **Abuse of the platform.** Spam, fake engagement (automated stars, follows or reviews), crypto mining or other non-project work in Actions, and bulk activity that strains GitHub's service (Acceptable Use Policies § 4 and § 9). Workflows run only the kit's own checks and releases.
7. **Unlawful, deceptive or abusive content.** Anything that promotes unlawful activity, defames, deceives in a way that can harm the public (for example false health or security claims), harasses, discriminates, threatens or is sexually obscene.

### Absorbing outside sources (SF-62)

The kit takes **ideas, never expression**. Read the source, decide what it teaches, and write that in your own words and structure, so every line in the kit is the kit's own. Credit the source as method, with its licence and a check date, next to the claim.

| Source | What may enter the kit |
|--------|------------------------|
| Permissive licence (MIT, Apache-2.0, BSD, ISC) | Ideas in original words. Keeping its text or code would also require its licence notice, so the kit rewrites instead. |
| Copyleft (GPL, AGPL, LGPL, MPL) | Ideas only. No text, code, tables or examples. |
| CC BY / CC BY-SA documents | Ideas in original words. No quoted text. |
| No licence, paid course, book, private or company document | Ideas and a link only. No excerpts or quotes. |
| Logos, screenshots, images, fonts | Never, unless the kit made them; each kit asset needs a provenance entry. |

Intake steps for any folder or clone handed over for absorption:

1. Compare first: `node scripts/check-duplicates.mjs --new <source folder>` names, for each part of the source, the closest passages of the kit and the words the kit never uses. Read those passages and sort every idea into one of three: the kit has it (leave it out), the kit has it weaker (deepen that passage), the kit lacks it (add it).
2. Write the additions in original words in their best home ([`ARCHITECTURE.md`](ARCHITECTURE.md) § 5).
3. Run `node scripts/check-originality.mjs --against <source folder>...`. It fails on any kit sentence of 70+ characters found verbatim in the source. Rewrite every hit; never allowlist one.
4. Run the normal gates (`check-originality.mjs` without `--against` runs in CI) and say in the pull request which sources were absorbed and under which licence.
5. Delete the source folder once you have checked that it is only a copy ([`07-judgment/README.md`](07-judgment/README.md) Rule § 5, SF-49, SF-66).

When an audit finds something the kit may not publish, replace it with an original of at least the same strength in the same change (SF-42); deleting alone is not enough.

When a contribution is near any of these lines, leave it out and explain why, or ask the maintainer. A gate cannot judge most of these, so the author checks every item and the reviewer checks again; the checklist is in [`.github/pull_request_template.md`](.github/pull_request_template.md).

## What belongs here

- Reusable method docs, judgment guides, technology and agent packs, templates and self-checks
- Lessons that prevent real rework, trust or security mistakes for the next product
- Fixes that raise clarity, correctness or professionalism

## What does not belong here

- Product names, people, tracker keys (for example `ABC-123`), private page URLs or organisation-only secrets
- Repository names of a private product
- One product's choices presented as defaults — use `{{PLACEHOLDERS}}`
- Bar-lowering shortcuts, vanity numbers, or a second home for a practice that already has one
- Real personal data or personal mailboxes

Product-specific details belong in that product's own planning repository (`docs/OWNER_STANDING.md`, its DECISIONS, its boards).

## Changing the factory

Run this before inventing or "improving" a practice. The dimensions it must raise are defined in [`EXCELLENCE.md`](EXCELLENCE.md).

1. **North star** — does the change move at least one excellence dimension up without moving another down?
2. **Atlas first** — consult [`coverage/`](coverage/README.md) (✅ / ⚠️ / ❌ + %); deepen the existing home when it is strong. Then compare the draft itself: `node scripts/check-duplicates.mjs --new <draft>`.
3. **Candor** — if the change would lower professionalism, refuse and propose a safer alternative ([SF-07](DECISIONS.md#sf-07-candor)).
4. **Smallest complete, best home** — the least new surface that fully works; no parallel constitutions; one home per fact, chosen with the placement ladder and weak-agent test in [`ARCHITECTURE.md`](ARCHITECTURE.md) § 5.
5. **Wire it** — method, prompts, lessons, day loop or CI as needed, so agents actually use it.
6. **Measure** — for a new or rewritten guide, the same task with and without it (§ Prove the difference); update the atlas row or % in the same change, and add a line under `## [Unreleased]` in [`CHANGELOG.md`](CHANGELOG.md) (with migration steps when vendored copies must act).
7. **Always-Current** — finish the freshness closeout in [`07-judgment/playbook-freshness.md`](07-judgment/playbook-freshness.md) and re-verify official docs for every pack you touched.
8. **Leave a trail** — a lasting change to how the kit works gets a decision in [`DECISIONS.md`](DECISIONS.md).

**The bar for all eight steps** is the ratchet in [`EXCELLENCE.md`](EXCELLENCE.md#ratchet-protocol): stronger, or not made.

### Prove the difference

Good advice that changes nothing is reading that costs. If an agent does as well without a guide, the guide has no reason to exist.

1. Give the same agent the same task with the guide and without it, three times or more for each, in fresh sessions.
2. Use a task whose result can be counted: planted faults, needs that nobody stated, checks written before the first run.
3. Judge the results without knowing which is which, best by somebody who wrote neither the guide nor the test, and never tune the guide to the test.
4. No clear difference: sharpen the guide and prove it on a fresh task, or leave it out. Often a step that makes the agent *run and look at* its work changes more than another page of advice.
5. The result is the only measure. A guide that forbids ideas is the wrong guide; the red lines of law, safety, privacy and other people's money stay.
6. **What must not be missed is asked at its moment, not only written on a page.** A question inside a guide was read past; the same question as the last lines of a command was answered. Give it to a command or a gate that the agent uses at that step.
7. Write the numbers into [`coverage/09-measured-effect.md`](coverage/09-measured-effect.md), the disappointing ones too.

### Cold-reader check

The author already knows the context, so only a reader without it finds the gaps.

1. Write 3–5 questions that an agent on that route would bring to the document.
2. Give a fresh agent session only the document and one question at a time. Then ask what was ambiguous, what the document assumes the reader already knows, and what contradicts itself.
3. Fix every wrong answer and every gap it names, and repeat until a fresh reader answers correctly and finds nothing new.

The method is the reader-testing stage of `doc-coauthoring` in [anthropics/skills](https://github.com/anthropics/skills) (checked 2026-12-10).

## How to contribute

1. Fork and branch from `main`.
2. Keep changes small and complete (callers, checks, atlas, changelog). Edit with exact replacements; never paste a tool's compressed or elided view of a file back into it, and review net deletions in your diff before committing.
3. Run every gate with `node scripts/verify.mjs` (the same as `npm test`), or one at a time — CI runs the same ones on your pull request:

   ```bash
   git add <your files>                 # by name: what git tracks is what the kit ships
   node scripts/build-manifest.mjs      # rebuilds routing-manifest.json and the two records from it, after every change
   git add routing-manifest.json scripts/kit-files.txt scripts/published-files.txt
   node scripts/check-forever-generic.mjs
   node scripts/check-originality.mjs
   node scripts/check-duplicates.mjs
   node scripts/check-ratchet.mjs
   node scripts/check-content-integrity.mjs
   node scripts/check-routing-manifest.mjs
   node scripts/check-token-budget.mjs
   node scripts/check-cli.mjs
   node scripts/check-trial.mjs
   node scripts/check-structure.mjs
   node scripts/check-requirements-activation.mjs
   node scripts/check-seed.mjs
   node scripts/check-lessons.mjs --dir templates/docs/learning-from-mistakes
   ```

   After a change to `templates/implementation/scripts/generate-api-clients.mjs`, also run `node scripts/prove-json-schema.mjs <clone of json-schema-org/JSON-Schema-Test-Suite>` (SF-69). After a change in `templates/implementation/docker/`, run `node scripts/prove-image.mjs`, which needs Docker and gitleaks (SF-74). After a change in `templates/implementation/pwa/`, run `node scripts/prove-pwa.mjs <folder with playwright-core>`, which needs Google Chrome (SF-74).

4. Open a pull request that says **why** the change raises professionalism.

## From a product repository

A vendored copy (`<product>/software-factory-all-in-one/`) is read-only. To improve the factory from a product:

1. Write the change generically in a checkout of the factory repository — never in the vendored copy — and open a pull request.
2. If the product needs the change before it merges, record the gap in the product (for example in `docs/OWNER_STANDING.md` or a decision note).
3. After it merges, refresh the product from a fresh checkout: `node <factory-checkout>/scripts/seed.mjs --update <product-repo>`, then read [`CHANGELOG.md`](CHANGELOG.md) for migration steps.

## Maintainers

A maintainer may develop the factory inside a private planning repository as its designated source copy. Publishing from it must run every gate plus a private product, person and organisation denylist on the files **and** on the publish message; refuse when the public repository has changes that are not back-ported yet; go through a pull request that public CI checks before it merges; and publish exactly the source tree, with nothing injected. Never force-push.

## Public discoverability (maintainers)

When changing the kit’s public identity (name, one-line pitch, FAQ, topics):

1. Keep [`README.md`](README.md) people-first: direct answer, honest aliases, FAQ — no keyword spam or fake rankings (SF-19).
2. Keep [`llms.txt`](llms.txt) in sync as an **optional** map for AI systems that read it; do not claim it affects Google Search ([Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).
3. Align the GitHub repository description and topics with the README (no private product names).
4. Judgment: [`07-judgment/seo-geo.md`](07-judgment/seo-geo.md).

## Releasing (maintainers)

Versions follow [Semantic Versioning](https://semver.org/), read from a vendored copy's point of view ([SF-16](DECISIONS.md#sf-16-releases-and-immutable-tags)):

| Bump | When |
|------|------|
| **MAJOR** | A seeded repository that was green can turn red, or a path products reference (a file, a script, the template mapping) moves or disappears |
| **MINOR** | New guides, packs, templates or gates that keep seeded repositories green |
| **PATCH** | Fixes and clarifications |

1. Run `node scripts/list-stale-pins.mjs` and settle every pack it calls BEHIND first ([`07-judgment/playbook-freshness.md`](07-judgment/playbook-freshness.md) § When a pack is behind). It asks the official registries, so it is not a merge gate.
2. Set `version` in [`package.json`](package.json), move the `## [Unreleased]` entries under `## [X.Y.Z] - YYYY-MM-DD` in [`CHANGELOG.md`](CHANGELOG.md) and update the link references at the bottom: add `[X.Y.Z]: https://github.com/Galhoom22/software-factory-all-in-one/releases/tag/vX.Y.Z` and point `[Unreleased]` at `https://github.com/Galhoom22/software-factory-all-in-one/compare/vX.Y.Z...HEAD` (the structure gate checks all of it). Then run `node scripts/build-manifest.mjs`: with nothing left under `[Unreleased]`, it puts every file of the release on record in `scripts/published-files.txt`, which is how the next update tells the kit's files from a person's (`check-routing-manifest.mjs` fails until it did).
3. Merge, and wait for Factory CI and the code scan on `main`. The release refuses to run while an alert is open there.
4. Tag the CI-verified merge, and nothing else (SF-72): `gh api repos/Galhoom22/software-factory-all-in-one/git/refs -f ref=refs/tags/vX.Y.Z -f sha=<main-sha>` with the full SHA. It needs no clone, and no name or mailbox of yours goes into the tag. Do not make the release page yourself: it would announce a version that npm does not have yet.
5. **The tag makes the release:** it runs [`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml), three jobs in a row. `verify` refuses any ref but the tag that matches `package.json` on a commit of `main`, runs every gate (`scripts/verify.mjs`) and takes the notes from the changelog; it may not publish. `publish` holds the npm identity (Trusted Publishing, OIDC, no long-lived `NPM_TOKEN`), does `npm publish --dry-run`, then `npm publish --provenance --access public`. `release-page` waits until npm hands out the version, which takes some minutes (SF-73), and makes the page on GitHub with those notes. The last two run no script of the kit. After a failure that is not the kit's fault, use "Re-run failed jobs": the jobs that passed keep their results ([GitHub](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs), checked 2026-12-25). Confirm that `npm view software-factory-all-in-one version` says `X.Y.Z`, that `npx software-factory-all-in-one@X.Y.Z --help` works outside the kit tree, and that the release page shows the notes. By hand, when Actions cannot run: `npm publish --access public --auth-type=web` (Passkey/2FA) from the tagged commit, then `node scripts/release-notes.mjs X.Y.Z ../notes-X.Y.Z.md` (the script writes the file itself, outside the package, because `>` in Windows PowerShell saves UTF-16) and, once `npm view software-factory-all-in-one@X.Y.Z version` answers, `gh release create vX.Y.Z --verify-tag --title "vX.Y.Z" --notes-file ../notes-X.Y.Z.md`.
6. **One-time npm binding:** on npmjs.com → package **software-factory-all-in-one** → Settings → Trusted Publisher → GitHub Actions: Organization/user `Galhoom22`, Repository `software-factory-all-in-one`, Workflow filename `publish-npm.yml` (filename only). Allow `npm publish`. First successful OIDC publish must land within two days of creating the binding ([Trusted publishers](https://docs.npmjs.com/trusted-publishers)).
7. From a **public kit clone** (git root = this package), you may instead run `npm run release:patch` / `release:minor` / `release:major` (`scripts/release-npm.mjs`) in place of steps 2 to 4. On an up-to-date `main` whose last commit has a green Factory CI, write the CHANGELOG section and links of the new version first, leave them uncommitted and leave `package.json` alone. The script raises the version, runs `npm test` on the result, commits both files, tags that commit and pushes the commit and that one tag together, which triggers the same workflow: every gate again on the tagged commit, npm, then the release page. It refuses a version without notes, a tag that exists and any other uncommitted change, and a failed gate leaves nothing behind. Do **not** run those scripts from a nested planning checkout (they refuse when `.git` is missing beside `package.json`).
8. Tags are never moved or deleted; a bad release is fixed by the next PATCH release.

## Conduct and security

- [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) — Contributor Covenant 2.1
- [`SECURITY.md`](SECURITY.md) — report vulnerabilities privately
- Prefer the issue forms (bug / idea / question) over blank issues

## License

By contributing, you agree your work is licensed under the MIT License in [`LICENSE`](LICENSE).
