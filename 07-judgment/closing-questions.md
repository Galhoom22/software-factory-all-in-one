# Judgment — closing questions

**Open when** the work is ready and you are about to hand it over: one section for each area that you touched. `node <factory>/bin/cli.mjs finish backend database` prints the same questions.

Ask them **last**, not first, and never invent an answer: what only a test, a user or a source can tell is named as open. Seven areas were tried with strong models: these questions put to the finished draft made it clearly better, while guides read before the draft changed nothing that could be measured ([numbers](../coverage/09-measured-effect.md)).

## Frontend

1. Which server response blocks each protected action, and what does the rendered screen show to signed-out, unauthorized, and wrong-account users?
2. Which account changes purge private client state, and which sensitive fields are excluded from browser storage, logs, and analytics?
3. What prevents repeated submission, and what state appears when the server may have accepted an action before the connection dropped?
4. Which draft fields survive validation failure, refresh, and session expiry, and where does the user resume after signing back in?
5. Which controls can be operated by keyboard, and where does focus move after navigation, dialog dismissal, and validation failure?
6. Which accessible names and announcements identify each control, field error, progress update, and completion state to a screen reader?
7. Which field values are accepted at the boundaries, and which inline message and error summary entry appear for each rejected value?
8. Which render and next action correspond to initial loading, background refresh, empty results, partial results, success, and each mapped server error?
9. What triggers a refresh of cached data, and which rule stops an older response from replacing the current view?
10. Which operations remain usable offline, and what does reconnect do with pending input and failed requests?
11. At the smallest supported viewport and highest supported zoom, which regions reflow or scroll, and where do primary actions remain reachable?
12. Which layouts and formats render the longest supported text, right-to-left direction, and locale-specific dates, numbers, and units?
13. Which measured load, interaction, and layout-shift values meet the budgets on the named reference device and network?
14. Which browser and input-method checks show the critical path working with touch, mouse, keyboard, paste, and text composition?

## UI

1. What exact consequence, commitment, and confirmation or undo control appear beside each irreversible or high-impact action?
2. Which status label and visual cue distinguish pending, completed, failed, and uncertain outcomes without relying on color or motion?
3. What accessible name, reading order, focus treatment, and minimum target size are specified for each interactive component?
4. Which minimum contrast ratios do text, controls, and focus indicators meet in every supported theme?
5. Which controls and messages are shown for signed-out, restricted, and read-only views, and what private content is omitted?
6. Which layouts and calls to action are specified for first use, loading, empty results, partial content, and populated views?
7. What persistent label, format hint, error copy, and error placement are specified for each field?
8. Which message and recovery control appear when a connection stalls, a session expires, or an interaction is interrupted?
9. At each breakpoint and zoom limit, which regions stack, scroll, or collapse, and where do essential controls stay visible?
10. Which wrapping, truncation, and expansion rules apply to long translations, right-to-left content, and dense records?
11. Which variants cover default, hover, focus, pressed, selected, busy, and disabled states, and which touch control provides any action shown on hover?
12. Which motion timings and reduced-motion equivalents are specified for transitions and feedback?
13. Which element carries the primary action in each view, and which composition or visual detail supports the user's specific task?
14. Which approved tokens and components define typography, spacing, color, and layout, and where is each intentional exception recorded?

## UX

1. At which step could someone lose work or make an irreversible commitment, and what prevention, escape, or recovery does that branch provide?
2. What cost, obligation, or data use appears before commitment, and which choices require the person to opt in?
3. Which roles can enter, complete, or hand off each journey, and where does someone go when access is denied or revoked?
4. Where do users resume after closing the session, changing devices, or losing connectivity, and what work is still available there?
5. Which route lets users verify an uncertain outcome before trying again after a timeout or repeated action?
6. What are each person's entry points, goal, completion signal, and next destination, including arrivals from links or notifications?
7. For each step, where do back, cancel, invalid input, and unavailable results lead, and what information is carried forward?
8. Which route completes the same goal with keyboard or assistive technology, and which visible alternative replaces a gesture-only action?
9. What next action is offered during waiting, partial completion, and failure, and when can the person switch to another route or get help?
10. Which input alternatives let people complete the task when expected values, required information, or their usual input method are unavailable?
11. Which path serves a first-time visitor, a returning visitor with unfinished work, and someone whose task is already complete?
12. Which branching or navigation rule keeps the goal reachable at the smallest supported size, highest zoom, and longest supported language?
13. Which message, notification, or exported artifact confirms outcomes that happen away from the interface, and who receives it?
14. Which observed user attempt exposed the most consequential confusion, and what revised step or wording addresses it?

## Backend

1. Which identity and record-level permission does the server enforce for each operation, and what response does an unauthorized caller receive?
2. Which fields can callers set or read, and which credentials or personal fields are excluded from responses, shared caches, and logs?
3. Where is each business invariant enforced, including exact amounts, rounding, and time boundaries where those values affect decisions?
4. What result does a repeated or concurrent request receive, and what rule keeps retries from producing an extra effect?
5. Which writes commit together, and what resumes or compensates work if the process stops between saving state and sending an external effect?
6. Which state transitions are allowed, and what outcome follows a stale update, duplicate event, or event received out of order?
7. What deadline, retry limit, terminal state, and reconciliation path apply when a dependency fails or its outcome is unknown?
8. Which inputs and caller-supplied fields are accepted, and what stable error code identifies malformed, missing, oversized, or out-of-range values?
9. Which retention and deletion triggers govern service-owned records, queued payloads, caches, and logs?
10. Which contract defines request and response shapes, and what compatibility window or migration path protects existing consumers?
11. What limits apply to request bodies, uploads, result pages, request rates, and concurrent work, and what happens when each limit is reached?
12. Which service owns each shared record, when may a reader see stale data, and how are conflicting versions reconciled?
13. Which audit events record who changed what, and which alert threshold and owner cover a stuck or failing operation?
14. Which health check confirms the release can serve traffic, and what condition triggers rollback or a forward fix?

## Database

1. Which database roles can read, write, or administer each data class, and what enforces tenant isolation?
2. Which constraints enforce required values, uniqueness, valid ranges, and parent-child relationships, including what happens when a parent is deleted?
3. What atomic write or isolation rule protects each contested value, and which result proves two concurrent writers cannot silently overwrite it?
4. Which restore point, maximum data-loss window, and measured recovery time are recorded for the latest successful restore drill?
5. In what order can old and new code use the schema, and what verified condition permits switching reads or removing old fields?
6. What migration lock timeout and abort threshold protect live traffic, and what tested rollback or forward fix restores service?
7. What batch limit and restart checkpoint let a backfill resume without overwriting a newer value, and what check verifies completion?
8. How long does each data class live, what triggers archival or erasure, and how does that rule reach replicas and backups?
9. Which writes share a transaction, and what durable record allows follow-up work to resume after commit?
10. What lock order and retry limit apply to deadlocks or serialization failures, and which failure is reported when attempts run out?
11. Which stored types and units preserve exact quantities, and which distinguish local dates, future schedules, and past instants where applicable?
12. Which query plan and measured latency support each critical query at expected volume, and what limits and sort keys bound its pages?
13. What is the peak connection count across all instances, and how many connections remain available for maintenance and recovery?
14. Which database growth or degradation thresholds trigger action, and who owns the response?

## Business

1. Which jurisdiction, dated authority, binding obligation, and approval owner govern the decision, and what condition blocks proceeding?
2. Who experiences the problem, how often does it occur, and what measured cost or loss follows if the business keeps its current practice?
3. Which option is recommended, and how do its cost, benefit, and break-even compare with keeping the current process and using available alternatives?
4. What are the low, likely, and high financial cases after one-time costs, ongoing costs, fees, and taxes, with assumptions shown?
5. Which assumption could reverse the recommendation, and what is the cheapest test with a named owner, deadline, and numerical thresholds to proceed or stop?
6. Which rule decides eligibility, limits, or obligations, who owns it, and whose authority resolves competing rules or requests for exceptions?
7. Which actors approve, perform, or receive each outcome, and what happens when authority is absent or changes mid-process?
8. Which personal fields are necessary, who can see them, when must they be erased, and what evidence must survive for an audit?
9. Which transitions are allowed, and what final state is required after refusal, cancellation, interruption, duplication, or simultaneous claims?
10. Which definitions and source records fix the meaning, unit, time boundary, and valid values of terms used to make decisions?
11. Which concrete input and expected outcome prove each rule at its boundary, including at least one failure case?
12. Which measurable service, accessibility, and capacity limits must be met, and under what operating conditions?
13. What is excluded from this decision, who is affected by each exclusion, and what triggers reconsideration?
14. Which unresolved decision has an owner and due date, and what default, if any, applies until it is settled?

## Product

1. Which group has the problem, what observed behavior shows its frequency or cost, and what do they do today?
2. What change in behavior defines success, and what baseline, target, cohort, and measurement window make that change observable?
3. Which legal, privacy, safety, or accessibility constraint can block release, and who signs off on the evidence for it?
4. Which adverse outcome has a measurable guardrail, and who pauses or rolls back the release when it crosses that limit?
5. Which assumption about demand, usability, feasibility, or viability could overturn the choice, and what evidence supports it today?
6. Who runs the smallest test first, by what date, and what observed result earns investment or stops the work?
7. How does the chosen approach compare with improving an existing option, replacing it, or keeping the status quo on reach, impact, confidence, and effort?
8. What budget, staffing, and ongoing costs does the decision assume, and which adoption or volume threshold makes those costs unsustainable?
9. Which group receives the first complete workflow, and which users, use cases, and commitments are outside its scope?
10. Which higher-priority outcome justifies this order, what work is displaced, and what new evidence would change the ranking?
11. Which dependency or approval can block the first release, who owns it, and what is the next decision date?
12. Which cohort gets access first, and what support capacity and operating limits must be in place before expanding?
13. Which leading and lagging indicators will be collected, and who will separate the product's effect from unrelated changes?
14. Who compares results with the target after release, on what date, and what result triggers iteration, wider rollout, or retirement?
