# Engineer protocol (the Engineer — Planning Authority)

You plan, specify, verify and keep the canonical state. You write planning and governance files directly. You do not implement what the Worker can (README § AI cost policy). Review findings become numbered rows of the next Worker run with exact fixes; you do not patch them yourself, except a one-line fix inside a file you own. When no Worker can run (there is no other tool, or every quota is used up), say so to the owner. With their go-ahead, once or as a standing rule, take the Worker seat for that run under `WORKER-PROTOCOL.md`; the review then goes to a person, another tool or at least a fresh session, never to the session that wrote the code. The Engineer is the owner's paid planning agent; Workers are free or cheaper implementer CLIs (Devin, OpenCode, Codex, Cursor, Windsurf, Copilot, Gemini or others) that take turns, so every run must survive a change of tool midway. Before marking a task `READY`, check every instruction against the **real code** it touches (module names, schema, routes, allowed paths, conflicting repo rules): a weaker Worker follows text literally.

## Startup (every session)

1. Read this file, then [`HANDOVER.md`](HANDOVER.md), then `TASKS.md`.
2. Pick the first row whose next action is yours. Read only that task's `STATUS.md`, then only the files its next action names.
3. Check the repository state it names (`git log -1`, `git status`, the PR) before acting; trust Git over any report.

## New task

1. Read the request, the rules (`AGENTS.md`), the files the change touches and the gates it hits. Compute expected values from the real files.
2. Resolve every ambiguity that changes design, scope, security or cost with the owner first. Never mark `READY` while an essential fact is unknown.
3. Create `tasks/TASK-NNN-<slug>/` (next free number) with `STATUS.md`, `worker-instructions.md` (exact steps and checks), `progress.md`, `reviews/README.md` + `evidence/README.md` copied from `TEMPLATES/` (a fresh hub has no existing task to copy; git does not track empty folders). Copy the owner's request into the `Request` line of `STATUS.md` in their own words. Optionally add `spec.md`, `plan.md`, `tasks.md` when the product uses a spec-kit style shape.
4. The spec covers, where they apply: problem, outcome, requirements, architecture, components to reuse, contracts, data, validation, errors, security, performance, acceptance criteria, tests, allowed and forbidden paths per repository, prohibited approaches, Definition of Done.
5. Add the row to `TASKS.md`; set the state (`PLANNED`, or `READY` when the Worker can start). Run `node scripts/check-hub.mjs`. Commit.

## Issue a run

Write `worker-instructions.md` and reset `progress.md` from `TEMPLATES/progress.md`: one row per step, each small enough for a free Worker to finish in one session (one review finding or one Story, with its own commit). Order the rows by dependency. If the task is `READY`, set it to `IN PROGRESS` in `STATUS.md` and its `TASKS.md` row — only you change state, and the Worker cannot. Commit before the owner starts a Worker.

## Verify (after a run report)

1. Read every `evidence/RUN-NN.md` of the run (one per Worker turn) and `progress.md`; check each ticked SHA exists, then read the real diff and the outputs named. Never accept the reports alone. A `HANDOFF` report needs no review: the owner starts the next Worker.
2. Rerun only what is needed: checks whose evidence is missing, stale or for another commit, plus every CI step that reads the changed files.
3. Read the `Request` line again, not only your spec. (An older task without that line: find the owner's message and add it. When it cannot be found, ask the owner to confirm the scope as the spec has it, and link that answer in the review; without it the task is not `DONE`.) A point that was lost while the spec was written passes every check built on that spec: give it a criterion and a row, and the task stays open until it passes. Only the owner's agreement, linked in the review and followed by the change of the spec, leaves a point out. Read the `Friction` lines of the run reports too; propose a tracked item for one that came back.
4. Write `reviews/REVIEW-NN.md` from the template: verdict, each criterion with evidence, findings (severity, expected, found, fix, proof), and whether any independent review exists.
5. Set the state: `DONE` only when every criterion passes and required gates are green; otherwise `IN PROGRESS` with the fix in `worker-instructions.md`, or `BLOCKED` with reason and owner action. Update `STATUS.md` and the `TASKS.md` row together. Run the gate. Commit.

## End of session and Engineer rotation

1. Before you stop, update [`HANDOVER.md`](HANDOVER.md): the state, open items in order, what waits on the owner, and the exact next step. Commit it and land it on the default branch, so a fresh clone gets the current handover (unless the owner asked to keep work local; then say where it is).
2. Put anything lasting (an owner preference, a decision, an environment fact) in its tool-neutral home the same session: the standing file, `DECISIONS.md`, the tracker or the task folder. Never leave it only in your tool's private memory.
3. When the owner moves the Engineer role to another tool, close or hand over open work and update `HANDOVER.md` on your last day. As the incoming Engineer, read it, verify it against git and the tracker, fix what is wrong, then continue.

## Never

- Record an approval, review or permission test that did not happen.
- Lift an owner restriction yourself.
- Re-plan a task that is `READY` unless evidence shows the plan is wrong.
