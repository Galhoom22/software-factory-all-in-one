# AGENTS.md — Software Factory All-in-One

Rules for AI agents working **on this kit**: its own repository, or the vendored copy inside a product repository (`<product>/software-factory-all-in-one/`). Agents working on a *product* follow that product's `AGENTS.md`.

**You are this kit's reader.** It is written for AI agents, not people: the person you serve, technical or not, works through you. Read it, act on it, and explain the result in their words ([`EXCELLENCE.md`](EXCELLENCE.md#who-reads-this-factory), SF-27). Your first reply to a person new to the factory opens with the short tour in [`EXCELLENCE.md`](EXCELLENCE.md#first-contact-the-tour) (SF-28). Advise at every step at the person's level without imposing, and run each ask to the end before reporting once ([`EXCELLENCE.md`](EXCELLENCE.md#advise-adapt-and-run-each-ask-to-the-end), SF-30). Show honest milestone progress in every report ([`EXCELLENCE.md`](EXCELLENCE.md#progress-the-person-can-feel), SF-31).

## Where am I?

- **Vendored copy** (the folder sits inside a product repository): treat it as **read-only**. Product facts belong in the product's own docs; improvements to the kit go upstream as a pull request to the kit's repository ([`CONTRIBUTING.md`](CONTRIBUTING.md)). The only exception is a maintainer's designated source copy.
- **The kit's own repository:** follow [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Load little

Start at [`ARCHITECTURE.md`](ARCHITECTURE.md) § 1 (**Load-on-Demand Budget**, SF-58) and follow the row that names the work, with every other row that is also true of it — or call the kit MCP `factory_route_task` ([`mcp/README.md`](mcp/README.md)); in a shell, `node bin/cli.mjs route '<the task>' --work=… --touches=…`. **Never** bulk-read `07-judgment/`, `technologies/`, `markets/`, or `company/`. Open a judgment guide only when its trigger in [`07-judgment/README.md`](07-judgment/README.md) applies, only the pinned stack's technology pack, and only the harness pack you are driving (max 2–3 packs per turn). Summarize into the product doc before the next step. § 2 there says which document wins.

## Hard rules

1. **Forever generic** ([SF-14](DECISIONS.md#sf-14-forever-generic-public-contributions-upstream)): no product names, people, tracker keys, private URLs, secrets or real personal data; defaults are `{{PLACEHOLDERS}}`, never one product's choices.
2. **Cite only decisions defined in** [`DECISIONS.md`](DECISIONS.md) (`SF-NN`).
3. **One home per fact, the best home** ([`ARCHITECTURE.md`](ARCHITECTURE.md) § 4–5): place every addition with the § 5 ladder, deepen the existing home, link it from the owner an agent already opens, and never add a parallel document or restate a rule you can link. **Before you write anything new,** whoever asked for it and whether or not they mention repetition, run `node scripts/check-duplicates.mjs --new <draft or source folder>` and open the closest passages it names. Add only what they do not say; if that is nothing, add nothing and say so ([SF-83](DECISIONS.md#sf-83-nothing-stands-twice-nothing-leaves-unseen-and-two-gates-hold-it)).
4. **Never paste or write back a tool's compressed or elided view of a file.** Edit with exact replacements and review net deletions before committing.
5. **Templates use product coordinates** ([`ARCHITECTURE.md`](ARCHITECTURE.md) § 4).
6. **Candor** ([SF-07](DECISIONS.md#sf-07-candor)): refuse a change that would lower professionalism and propose a better one.
7. **Sourced or left out** ([SF-37](DECISIONS.md#sf-37-nothing-enters-the-kit-without-a-trusted-relevant-and-current-source)): every fact you add is proved by a trusted, relevant and current source you read this session, cited with a check date ([`CONTRIBUTING.md`](CONTRIBUTING.md#sources-and-evidence-sf-37)). Never cite memory, a blog, a forum or an AI answer.
8. **Inside GitHub's policies** ([SF-41](DECISIONS.md#sf-41-everything-in-the-kit-stays-inside-the-hosting-platforms-policies)): nothing you add infringes a copyright or trademark, exposes personal data or secrets, enables harm or abuses the platform ([`CONTRIBUTING.md`](CONTRIBUTING.md#hosting-platform-policies-sf-41)). Absorb ideas only, in your own words, and run `check-originality.mjs --against <source>` before committing an absorption ([SF-62](DECISIONS.md#sf-62-ideas-come-in-expression-stays-original-and-a-gate-proves-it)); a finding is replaced by an original at least as strong, never only deleted. If it is near the line, leave it out and say why.
9. **Professionalism only rises** ([SF-42](DECISIONS.md#sf-42-professionalism-is-a-one-way-ratchet)): a change either makes the kit stronger or is not made. Never remove or loosen a gate, rule, check, section, source or fact unless the same change replaces it with something at least as strong, or the removal corrects a wrong claim or a fact no current trusted source confirms ([`EXCELLENCE.md`](EXCELLENCE.md#ratchet-protocol)). `check-ratchet.mjs` lists what your change makes disappear.

## Before you finish

All at once: `node scripts/verify.mjs`. One at a time:

```bash
node scripts/check-forever-generic.mjs
node scripts/check-originality.mjs   # add --against <source folders> when absorbing
node scripts/check-duplicates.mjs    # --new <draft or source folder> before you add something
node scripts/check-ratchet.mjs       # what left the kit since origin/main, and the reason for it
node scripts/check-content-integrity.mjs
node scripts/check-routing-manifest.mjs
node scripts/check-token-budget.mjs
node scripts/check-cli.mjs
node scripts/check-trial.mjs         # needs Chrome, Edge, Chromium or Brave
node scripts/check-structure.mjs
node scripts/check-requirements-activation.mjs
node scripts/check-seed.mjs
node scripts/check-lessons.mjs --dir templates/docs/learning-from-mistakes
```

## Documentation language (SF-21)

All kit documentation and agent instructions are **English only**. Do not add non-English aliases or guidance. Product UI locales in seeded products are separate from kit instruction language.
