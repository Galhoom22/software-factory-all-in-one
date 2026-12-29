# How to use this Software Factory

**One principle:** create `my-project-requirements.md`. The AI Agent owns the planning process.

You do **not** need to learn the internal folder layout, pick templates by hand, or tell the agent “start planning.” The requirements file **is** the instruction to begin.

**You never have to read this kit.** It is written for your AI agent, which reads it, does the work and explains in plain words what it did and what it needs from you, whether you are technical or not. Talk to your agent; this page is the only one written for you ([`EXCELLENCE.md`](EXCELLENCE.md#who-reads-this-factory)). The first time you talk to it, your agent opens with a one-minute tour of what the factory is and how it helps you ([`EXCELLENCE.md`](EXCELLENCE.md#first-contact-the-tour)).

## Why bother (speed × quality)

AI agents are fast by default. **Quality** only stays high when requirements, rails, contracts, stack craft, day loops, and lessons live in **one** loadable reference — this factory (vendored read-only in your repository, maintained upstream). Use it for hands-off agent coding and for professional products alike. North star: [`EXCELLENCE.md`](EXCELLENCE.md) § Why this factory exists.

## What this is

A reusable **project-planning engine** for a **planning repository** (requirements, specs, architecture, contracts, prototype, backlog) — **not** the place for production application code.

After planning is ready enough, you create separate **implementation** repositories (frontend, backend, mobile, infra, …) and build there.

## What you need before starting

- [Node.js](https://nodejs.org/) 20.12 or newer (it brings `npx`) and [Git](https://git-scm.com/). Not sure? Ask your agent to check and install them.
- **Windows PowerShell says that "running scripts is disabled on this system"?** That is how Windows is set by default ([Microsoft](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies), checked 2026-12-25). Type `npx.cmd` instead of `npx`; no setting has to change.
- A GitHub account (private repos recommended). Without one, two local folders work too ([`02-DELIVERY.md`](02-DELIVERY.md) § Repositories).
- An AI coding agent that can read this repo (Cursor, Codex, Claude, …).
- Your product idea in any language (incomplete is fine).

## Step 1 — Create a Planning Repository

1. Seed a private planning repository — pick one:
   - **CLI (preferred, SF-56):** `npx software-factory-all-in-one@latest init ../<product>-planning` (bins `software-factory-all-in-one` / `sfaio`; later, inside that repository: `npx software-factory-all-in-one@latest update --in-place` and `npx software-factory-all-in-one@latest doctor`; from a clone: `node bin/cli.mjs init …`)
   - **Raw seed (supported):** `node scripts/seed.mjs ../<product>-planning`
   - **GitHub template:** **Use this template** (private), clone, then inside the clone `npx software-factory-all-in-one@latest init --in-place` (or `node scripts/seed.mjs --in-place`)
   The first two create a folder, not yet a repository: run `git init -b main` in it. They end with the steps that are left, one on each line. Your idea will be in this repository, so its online copy has to be **private**.
2. The seed vendors the kit into `software-factory-all-in-one/` (read-only — improve it upstream with a pull request) and instantiates `templates/` at the root: `AGENTS.template.md` → `AGENTS.md`, `LICENSE.template` → `LICENSE`, `cursor-rules/` → `.cursor/rules/`, `codex/` → `.codex/`, `agent-discovery/` pointers → root. It never overwrites an existing file. `templates/implementation/` stays in the kit for your implementation repositories.
3. The seeded checks (`.github/workflows/ci.yml`) are green before you write any requirements; `update --in-place` (or `node scripts/seed.mjs --update <repo>`) refreshes only the vendored kit. The update refuses to replace a link, a file or a directory missing the kit markers (`ARCHITECTURE.md` and `scripts/seed.mjs`). `doctor` checks that nothing is lost, changed or unsafe. Before planning begins it calls a new repository healthy; from then on it lists every placeholder still open with its line, and fails on the product facts among them.
4. Open the repo in your AI agent from the git root. Follow the Load-on-Demand Budget in [`ARCHITECTURE.md`](ARCHITECTURE.md) (or kit MCP — [`mcp/README.md`](mcp/README.md)).

This repo is the **planning workspace** only.

## Step 2 — Provide project requirements (your only required input)

Create **one file at the repository root**:

```text
my-project-requirements.md
```

Put in it whatever you know: vision, goals, users, features, constraints, markets, languages, stack preferences, out-of-scope notes. Incomplete is OK.

Copy and adapt the example: [`examples/my-project-requirements.example.md`](examples/my-project-requirements.example.md). For a full fictional journey (requirements → planning outputs → Done evidence), see [`examples/end-to-end-showcase/`](examples/end-to-end-showcase/README.md).

**Stack is not assumed:** there is no universal default stack. From your requirements the agent must **advise** (options + recommendation + architecture/patterns fit) using [`07-judgment/stack-selection.md`](07-judgment/stack-selection.md), then pin the lasting choice in `DECISIONS.md` + SRS. [`technologies/`](technologies/README.md) packs are for writing well **after** that pin — not for picking by fashion.

**Do not** delete or empty this file after the agent starts. The agent must **not overwrite** it. It is your human entry point; the agent derives the formal `requirements.md` and other planning docs from it.

## Step 3 — Automatic AI Agent activation

Whenever the agent starts or inspects the repo and finds root `my-project-requirements.md`, that file is the **activation signal**.

The agent must automatically:

1. Read the whole file, ask every blocking question at once, and write `docs/TODO.md`: the numbered list of every step to the finished product, as long as your requirements need ([`EXCELLENCE.md`](EXCELLENCE.md#only-the-list-says-finished)).
2. Inspect this factory (`00-USAGE`, `01-STEPS`, `02-DELIVERY`, templates, …).
3. Apply the **80/20** rule: smallest complete planning set for this project’s complexity.
4. **Classify the business domains** ([`07-judgment/business-domains.md`](07-judgment/business-domains.md)), so the plan carries the rules and common mistakes of your industry.
5. **Check every launch market** ([`07-judgment/markets.md`](07-judgment/markets.md)) for fit, law and ethics, and tell you plainly and early if the idea does not fit a market or is not allowed there, with what would work instead.
6. **Advise and pin the stack** from requirements ([`07-judgment/stack-selection.md`](07-judgment/stack-selection.md)): constraints that bite → 2–3 options → one recommendation → specify language/frameworks/FE↔BE join/packages → architecture + earned patterns → ADR + SRS pin. Never claim one stack fits every product.
7. Fill placeholders, instantiate templates, and run [`01-STEPS.md`](01-STEPS.md) in order (adapted to what the product needs).
8. Produce a usable planning workspace (formal `requirements.md`, shared docs, agent rules, CI, prototype when UI exists, CI/CD phase A by default — see [`09-CI-CD.md`](09-CI-CD.md)).
9. Ask nothing that is not **blocking**; record assumptions otherwise.
10. Keep the factory **generic** — never paste product names into `software-factory-all-in-one/` method docs.

No separate “initialize” command is required. If the file is **absent**, the agent must **not** assume a new-project bootstrap was requested.

## What the agent may produce (examples, not a mandatory checklist)

Vision and scope · formal requirements · BRD/PRD/SRS · architecture and ADRs · security/compliance · API contract · FE/BE guides · testing and CI/CD strategy · backlog/roadmap · prototype · agent rules · implementation handoff.

Skip anything the project does not need. Prefer links over duplication.

## Planning vs implementation

| Repository | Role |
|------------|------|
| **Planning** (this pattern) | Requirements, specs, contracts, standards, prototype mocks, backlog wording |
| **Implementation** (one application repo or folder; more only when a requirement asks for it, [`02-DELIVERY.md`](02-DELIVERY.md) § Repositories) | The real application code |

The agent prepares boundaries and handoff; it does **not** mix production app code into the planning repo, and does **not** create implementation repos unless you authorize that.

## When requirements change

Edit `my-project-requirements.md` again. On the next session the agent reconciles: update derived docs, preserve decisions unless the new text justifies revisiting them, and list what is still incomplete. Do not duplicate whole documents from scratch.

## After planning is ready

1. Review the formal `requirements.md` and key docs with the agent.
2. Create the application's repository or folder when you choose. The agent proposes the shape from your requirements: one codebase for a simple product, a separate frontend and backend only for a stated reason.
3. Use [`04-FEATURE_SDLC.md`](04-FEATURE_SDLC.md) and [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) in those repos for feature and day delivery.
4. CI/CD stays **progressive** (Phase A = CI only until host hooks exist) — [`09-CI-CD.md`](09-CI-CD.md).

## Quick checklist for a new user

- [ ] Empty planning repo created  
- [ ] Factory method + `templates/` seeded at root  
- [ ] `my-project-requirements.md` written at root  
- [ ] Agent opened on the repo (it should start from that file)  
- [ ] Review generated planning docs; answer only blocking questions  
- [ ] Later: create implementation repos and build  

**Provide the requirements file. The AI Agent handles the planning process.**

## Studio org seats

While planning, your agent fills `docs/STUDIO_ORG.md` (company seats, goals, exclusive checkout, factory line) from what you told it. Methods: [`07-judgment/studio-company.md`](07-judgment/studio-company.md) + [`07-judgment/software-factory.md`](07-judgment/software-factory.md).

## Excellence trajectory

This factory improves forever via [`EXCELLENCE.md`](EXCELLENCE.md) (north star + ratchet) and [`coverage/`](coverage/README.md). New products inherit the latest bar; they do not freeze a “finished” template.

## Automation (CI)

Planning CI runs these without a manual step:

- `software-factory-all-in-one/scripts/check-requirements-activation.mjs` — factory still wires activation.
- `scripts/check-todo.mjs` — the to-do list `docs/TODO.md`: a proof behind every ticked step, no step lost, no feature of `docs/PRD.md` and no actor of `docs/DELIVERY.md` forgotten. It also prints what is done and what comes next; ask your agent "are we finished?" at any time.
- `scripts/check-planning-entry.mjs` — if `my-project-requirements.md` exists, agent rules must be wired; prints derived-doc progress, and whether the entry file changed since `requirements.md` was reconciled with it (when it did not, an agent goes straight to its task). If the file is absent, the check skips.

This kit's own CI runs `scripts/check-seed.mjs`, which seeds the templates into temporary repositories (fresh, activated, in-place, updated) and runs exactly these product checks, so a template change that would break a new repository fails before it merges.
