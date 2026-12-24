# TestSprite — Agentic Testing Setup

> ⚠️ **Planning only.** TestSprite runs against the **implementation** apps (staging or local), not this planning repository. It does **not** replace in-repo unit/feature/E2E tests.

> Product: [TestSprite](https://www.testsprite.com/). Commands below follow its [CLI documentation](https://docs.testsprite.com/cli/reference/command-reference) (CLI 0.17 pages, checked 2026-12-24). The CLI changes often: run `testsprite <command> --help` before the first use.

| Field | Value |
|-------|-------|
| Document | TestSprite setup |
| Status | Draft (use when the team subscribes) |
| Related | frontend/backend `TESTING.md`, `API_CONTRACT.md`, `SECURITY.md` |

## How we use it

| Surface | Project type | Attach when planning (`--file`) | Copy into implementation repo |
|---------|--------------|--------|-------------------------------|
| Frontend | `frontend` | The actor's `screens.md` and `flow.md` from `docs/actors/` | `docs/frontend/TESTSPRITE_GUIDELINES.md` |
| Backend | `backend` | The OpenAPI file, or `docs/API_CONTRACT.md` | `docs/backend/TESTSPRITE_GUIDELINES.md` |

These documents already exist, so there is no second product brief to write and keep in step.

Keep FE and BE in **separate** TestSprite projects. Prefer staging with **fictional** fixtures only. Store API keys in env — never commit them.

## Install checklist (when you subscribe)

1. The owner creates the account and an API key, and agrees to the cost: runs spend credits (`testsprite usage` shows the balance).
2. `npm install -g @testsprite/testsprite-cli`, then `testsprite setup` and `testsprite auth status`.
3. Create one project per surface: `testsprite project create --type frontend --name "<name>"`, and the same with `--type backend`.
4. Give each its staging address: `testsprite project env create <project-id> --name staging --url <staging-url>`. A backend address must be reachable from the internet.
5. Store a fictional test account on the frontend environment (`--sign-in account --username <user> --password-file <file>`), and a test credential on the backend one (`--auth bearer --credential-file <file>`). Keep both files out of git.
6. Ask for tests: `testsprite plan "<behavior to prove>" --project <project-id> --file <document> --steps`. Read the proposed steps against the guidelines, then `testsprite apply`, or `testsprite reject "<what to change>"`. A run card starts a run when applied, so read the card first.
7. Run them: `testsprite run --project <project-id> --env staging --wait`. Exit code 0 is a pass; 1 is a failed or blocked test.
8. Optional: `testsprite ci init github --project <project-id> --env staging` writes a pull-request workflow. Pin its actions to commit SHAs like every other workflow here.

## Keeping docs current

When a journey or the API contract changes, plan again with the changed document attached (`--file`), and review the added, changed and removed tests before you apply them.
