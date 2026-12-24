# Task lifecycle

Only the Engineer changes a task's state, in `STATUS.md` and its `TASKS.md` row together. The Worker reports a claim in its run report; the claim is not a state. `HANDOFF` (one free Worker stopped, rows of `progress.md` are left for the next) keeps the task `IN PROGRESS`.

| State | Meaning | Entered when |
|-------|---------|--------------|
| `PLANNED` | Task exists; not yet executable (missing fact, decision or dependency) | The Engineer creates it |
| `READY` | Spec, acceptance criteria and worker instructions complete; Worker may start | The Engineer has resolved every essential question |
| `IN PROGRESS` | Worker is executing, or must redo work after a failed check or review | The Engineer issues a run; or returns the task after a defect |
| `IMPLEMENTED` | Worker reported completion with evidence | The Engineer records the run report's claim |
| `REVIEW` | The Engineer is verifying the diff and evidence against the spec | The Engineer starts verification |
| `DONE` | Every acceptance criterion verified, required gates green | The Engineer only, from a review that says so |
| `BLOCKED` | Cannot proceed; `STATUS.md` names the reason, the owner of the next action and the action | Anyone stops; the Engineer records it |

    PLANNED → READY → IN PROGRESS → IMPLEMENTED → REVIEW → DONE
                          ↑                          │
                          └──── failed check or ─────┘
                                 review finding
    Any state → BLOCKED → back to the state it left once resolved

Rules: missing evidence is not completion; a scope change needs an updated spec and the owner's authorization; every run adds `evidence/RUN-NN.md` and every verification adds `reviews/REVIEW-NN.md`, and neither is edited after saving. CI enforces both. From `IMPLEMENTED` on, the newest run report claims `IMPLEMENTED`, says which checks ran and which criteria are met, and every step in the table of `progress.md` is ticked `[x]`. A `DONE` task also has a newest review with the verdict `APPROVED` that names what was read and the newest run report: a run after an approval needs a review of its own. Claim and verdict are the one word of the template, once. The gate sees that these are written; whether they are true is what the review is for.
