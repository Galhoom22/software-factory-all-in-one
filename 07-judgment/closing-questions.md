# Judgment — closing questions

**Open when** the work is ready and you are about to hand it over: one section for each area that you touched. `node <factory>/bin/cli.mjs finish backend database` prints the same questions.

Ask them **last**, not first, and never invent an answer: what only a test, a user or a source can tell is named as open. Seven areas were tried with strong models: these questions put to the finished draft made it clearly better, while guides read before the draft changed nothing that could be measured ([numbers](../coverage/09-measured-effect.md)).

## Frontend

- Which server response blocks each protected action, and what does the rendered screen show to signed-out, unauthorized, and wrong-account users?
- Which account changes purge private client state, and which sensitive fields are excluded from browser storage, logs, and analytics?
- What prevents repeated submission, and what state appears when the server may have accepted an action before the connection dropped?
- Which draft fields survive validation failure, refresh, and session expiry, and where does the user resume after signing back in?
- Which controls can be operated by keyboard, and where does focus move after navigation, dialog dismissal, and validation failure?
- Which accessible names and announcements identify each control, field error, progress update, and completion state to a screen reader?
- Which field values are accepted at the boundaries, and which inline message and error summary entry appear for each rejected value?
- Which render and next action correspond to initial loading, background refresh, empty results, partial results, success, and each mapped server error?
- What triggers a refresh of cached data, and which rule stops an older response from replacing the current view?
- Which operations remain usable offline, and what does reconnect do with pending input and failed requests?
- At the smallest supported viewport and highest supported zoom, which regions reflow or scroll, and where do primary actions remain reachable?
- Which layouts and formats render the longest supported text, right-to-left direction, and locale-specific dates, numbers, and units?
- Which measured load, interaction, and layout-shift values meet the budgets on the named reference device and network?
- Which browser and input-method checks show the critical path working with touch, mouse, keyboard, paste, and text composition?

## UI

- What exact consequence, commitment, and confirmation or undo control appear beside each irreversible or high-impact action?
- Which status label and visual cue distinguish pending, completed, failed, and uncertain outcomes without relying on color or motion?
- What accessible name, reading order, focus treatment, and minimum target size are specified for each interactive component?
- Which minimum contrast ratios do text, controls, and focus indicators meet in every supported theme?
- Which controls and messages are shown for signed-out, restricted, and read-only views, and what private content is omitted?
- Which layouts and calls to action are specified for first use, loading, empty results, partial content, and populated views?
- What persistent label, format hint, error copy, and error placement are specified for each field?
- Which message and recovery control appear when a connection stalls, a session expires, or an interaction is interrupted?
- At each breakpoint and zoom limit, which regions stack, scroll, or collapse, and where do essential controls stay visible?
- Which wrapping, truncation, and expansion rules apply to long translations, right-to-left content, and dense records?
- Which variants cover default, hover, focus, pressed, selected, busy, and disabled states, and which touch control provides any action shown on hover?
- Which motion timings and reduced-motion equivalents are specified for transitions and feedback?
- Which element carries the primary action in each view, and which composition or visual detail supports the user's specific task?
- Which approved tokens and components define typography, spacing, color, and layout, and where is each intentional exception recorded?

## UX

- At which step could someone lose work or make an irreversible commitment, and what prevention, escape, or recovery does that branch provide?
- What cost, obligation, or data use appears before commitment, and which choices require the person to opt in?
- Which roles can enter, complete, or hand off each journey, and where does someone go when access is denied or revoked?
- Where do users resume after closing the session, changing devices, or losing connectivity, and what work is still available there?
- Which route lets users verify an uncertain outcome before trying again after a timeout or repeated action?
- What are each person's entry points, goal, completion signal, and next destination, including arrivals from links or notifications?
- For each step, where do back, cancel, invalid input, and unavailable results lead, and what information is carried forward?
- Which route completes the same goal with keyboard or assistive technology, and which visible alternative replaces a gesture-only action?
- What next action is offered during waiting, partial completion, and failure, and when can the person switch to another route or get help?
- Which input alternatives let people complete the task when expected values, required information, or their usual input method are unavailable?
- Which path serves a first-time visitor, a returning visitor with unfinished work, and someone whose task is already complete?
- Which branching or navigation rule keeps the goal reachable at the smallest supported size, highest zoom, and longest supported language?
- Which message, notification, or exported artifact confirms outcomes that happen away from the interface, and who receives it?
- Which observed user attempt exposed the most consequential confusion, and what revised step or wording addresses it?

## Backend

- Which identity and record-level permission does the server enforce for each operation, and what response does an unauthorized caller receive?
- Which fields can callers set or read, and which credentials or personal fields are excluded from responses, shared caches, and logs?
- Where is each business invariant enforced, including exact amounts, rounding, and time boundaries where those values affect decisions?
- What result does a repeated or concurrent request receive, and what rule keeps retries from producing an extra effect?
- Which writes commit together, and what resumes or compensates work if the process stops between saving state and sending an external effect?
- Which state transitions are allowed, and what outcome follows a stale update, duplicate event, or event received out of order?
- What deadline, retry limit, terminal state, and reconciliation path apply when a dependency fails or its outcome is unknown?
- Which inputs and caller-supplied fields are accepted, and what stable error code identifies malformed, missing, oversized, or out-of-range values?
- Which retention and deletion triggers govern service-owned records, queued payloads, caches, and logs?
- Which contract defines request and response shapes, and what compatibility window or migration path protects existing consumers?
- What limits apply to request bodies, uploads, result pages, request rates, and concurrent work, and what happens when each limit is reached?
- Which service owns each shared record, when may a reader see stale data, and how are conflicting versions reconciled?
- Which audit events record who changed what, and which alert threshold and owner cover a stuck or failing operation?
- Which health check confirms the release can serve traffic, and what condition triggers rollback or a forward fix?

## Database

- Which database roles can read, write, or administer each data class, and what enforces tenant isolation?
- Which constraints enforce required values, uniqueness, valid ranges, and parent-child relationships, including what happens when a parent is deleted?
- What atomic write or isolation rule protects each contested value, and which result proves two concurrent writers cannot silently overwrite it?
- Which restore point, maximum data-loss window, and measured recovery time are recorded for the latest successful restore drill?
- In what order can old and new code use the schema, and what verified condition permits switching reads or removing old fields?
- What migration lock timeout and abort threshold protect live traffic, and what tested rollback or forward fix restores service?
- What batch limit and restart checkpoint let a backfill resume without overwriting a newer value, and what check verifies completion?
- How long does each data class live, what triggers archival or erasure, and how does that rule reach replicas and backups?
- Which writes share a transaction, and what durable record allows follow-up work to resume after commit?
- What lock order and retry limit apply to deadlocks or serialization failures, and which failure is reported when attempts run out?
- Which stored types and units preserve exact quantities, and which distinguish local dates, future schedules, and past instants where applicable?
- Which query plan and measured latency support each critical query at expected volume, and what limits and sort keys bound its pages?
- What is the peak connection count across all instances, and how many connections remain available for maintenance and recovery?
- Which database growth or degradation thresholds trigger action, and who owns the response?

## Business

- Which jurisdiction, dated authority, binding obligation, and approval owner govern the decision, and what condition blocks proceeding?
- Who experiences the problem, how often does it occur, and what measured cost or loss follows if the business keeps its current practice?
- Which option is recommended, and how do its cost, benefit, and break-even compare with keeping the current process and using available alternatives?
- What are the low, likely, and high financial cases after one-time costs, ongoing costs, fees, and taxes, with assumptions shown?
- Which assumption could reverse the recommendation, and what is the cheapest test with a named owner, deadline, and numerical thresholds to proceed or stop?
- Which rule decides eligibility, limits, or obligations, who owns it, and whose authority resolves competing rules or requests for exceptions?
- Which actors approve, perform, or receive each outcome, and what happens when authority is absent or changes mid-process?
- Which personal fields are necessary, who can see them, when must they be erased, and what evidence must survive for an audit?
- Which transitions are allowed, and what final state is required after refusal, cancellation, interruption, duplication, or simultaneous claims?
- Which definitions and source records fix the meaning, unit, time boundary, and valid values of terms used to make decisions?
- Which concrete input and expected outcome prove each rule at its boundary, including at least one failure case?
- Which measurable service, accessibility, and capacity limits must be met, and under what operating conditions?
- What is excluded from this decision, who is affected by each exclusion, and what triggers reconsideration?
- Which unresolved decision has an owner and due date, and what default, if any, applies until it is settled?

## Product

- Which group has the problem, what observed behavior shows its frequency or cost, and what do they do today?
- What change in behavior defines success, and what baseline, target, cohort, and measurement window make that change observable?
- Which legal, privacy, safety, or accessibility constraint can block release, and who signs off on the evidence for it?
- Which adverse outcome has a measurable guardrail, and who pauses or rolls back the release when it crosses that limit?
- Which assumption about demand, usability, feasibility, or viability could overturn the choice, and what evidence supports it today?
- Who runs the smallest test first, by what date, and what observed result earns investment or stops the work?
- How does the chosen approach compare with improving an existing option, replacing it, or keeping the status quo on reach, impact, confidence, and effort?
- What budget, staffing, and ongoing costs does the decision assume, and which adoption or volume threshold makes those costs unsustainable?
- Which group receives the first complete workflow, and which users, use cases, and commitments are outside its scope?
- Which higher-priority outcome justifies this order, what work is displaced, and what new evidence would change the ranking?
- Which dependency or approval can block the first release, who owns it, and what is the next decision date?
- Which cohort gets access first, and what support capacity and operating limits must be in place before expanding?
- Which leading and lagging indicators will be collected, and who will separate the product's effect from unrelated changes?
- Who compares results with the target after release, on what date, and what result triggers iteration, wider rollout, or retirement?
