# Judgment — AI engineering (deterministic + probabilistic systems)

Absorb **AI engineering** as **judgment only**: the craft of building and operating software where some behavior is **probabilistic** (model samples, retrieval ranks, agent plans) while the product still must be **correct, safe, and operable**. Use this whenever must-finish touches prompts, models, RAG, agents/tools, AI jobs, evals, or AI observability — **and** when classical (fully deterministic) features sit next to those paths so the seam stays honest.

**Sources distilled (not dependencies):** Chip Huyen *AI Engineering* / agents practice (eval sets, failure modes); Agentic SDLC “two computers” / deterministic–probabilistic boundary; GenAIOps / eval harness practice (offline golden sets → CI gates → runtime traces → drift); AWS/enterprise RAI guardrails + HITL patterns; production AI observability (journey traces, admission ≠ generation stop). Do **not** vendor a single LLMOps platform, LangChain kit, rotating model price sheet, or a full hackathon demo app into the factory. Useful demo craft (live/record/replay, injectable clocks, locale evals) is summarized below from [amElnagdy/curaloom-hackathon](https://github.com/amElnagdy/curaloom-hackathon). Provider-default checks (model retirement, tier data terms, default storage, device-direct sessions) come from the official Gemini API pages cited in § Provider defaults that break the rules above.

**When this applies:** must-finish changes model choice, prompts, retrieval, tool-using agents, AI job queues, memory kept between sessions, eval fixtures, guardrails/admission, or AI telemetry. Pure classical CRUD/UI with **no** model path and no AI side effects: **N/A** (classical engineering + verification still apply).

**Dual-mode target:** the same factory succeeds for (1) **deterministic** software — fixed outputs, loud failures, CI as judge — and (2) **probabilistic** / AI-deep systems — distributional outputs, quiet failures — by putting every consequential effect on the deterministic side of the seam.

## Problem this prevents

Teams treat “the AI feature” as one machine. Probabilistic outputs look fluent and pass superficial review; side effects commit before schema/policy/admission; evals are vibes or a one-off demo; production has no trace of prompt/retrieval/tool versions; guardrails are keyword filters; classical and AI paths share no shared SoR or failure story. Result: confident wrong writes, un-auditable incidents, and a factory that only works for CRUD.

**Target:** every AI-touching change names the **det/prob seam**, runs a **fixed fictional golden eval** (or assert smoke) before Done, admits outputs before side effects, and leaves **criteria→evidence** (not “model said OK”).

## Core ideas (two computers, one product)

| Idea | Agent meaning |
|------|----------------|
| **Two computers** | Deterministic side: I/O, schema validation, allowlists, tests, audit, commits. Probabilistic side: draft, rank, plan, sample text/tool intents. They are glued — not one mind. |
| **Seam discipline** | Probabilistic may **propose**; deterministic may **execute**. Nothing consequential crosses out of the model without a gate. |
| **Termination ≠ admission** | Generation stop / tool-call JSON ≠ safe to publish, charge, email, or write ([`ai-system-design.md`](ai-system-design.md), [`enterprise-system-design.md`](enterprise-system-design.md)). |
| **Eval harness = regression suite** | Fixed golden cases (happy / boundary / adversarial) versioned like tests; run on change of prompt, model pin, retrieval, or tools. |
| **Deterministic checks first** | Schema, product rules, authz, exact-match fixtures **before** LLM-as-judge or human taste ([`verification-engineering.md`](verification-engineering.md)). |
| **Practice level ≠ confidence** | Advisory / assisted / delegated / consequential follows **side-effect risk**, not model self-score. |
| **Observability of the journey** | Trace route → retrieval → model → validate → tool → terminal outcome; versions (prompt, model id, index); redacted; no raw PII dumps. |
| **Classical paths stay classical** | Non-AI features do not inherit “soft” acceptance; AI does not weaken COMPLIANCE/SECURITY for nearby code. |

Complements (does not replace): [`ai-system-design.md`](ai-system-design.md) (patterns → `docs/AI.md`), product `docs/AI.md` (providers + red lines), [`enterprise-system-design.md`](enterprise-system-design.md) (practice levels), [`verification-engineering.md`](verification-engineering.md), [`integration-engineering.md`](integration-engineering.md) (AI vendor as partner).

## AI engineering checklist (any model path)

Run before coding and again before Done:

1. **Mode map** — Which user journeys are fully deterministic vs touch a model? Name the seam boxes (propose vs execute).
2. **Practice level** — Advisory / assisted / delegated / consequential for every new side effect; HITL where consequence demands it.
3. **No free text between steps** — a step that feeds another step or a gate returns typed fields; never search a model's prose for a magic word to decide what runs next. Let the model read what people write, then validate the IDs and arguments it returns.
4. **Admission rule** — Schema + product-rule + policy check **after** generation, **before** publish/tool/commit; fail closed when consequential.
5. **Untrusted inputs** — Uploads, retrieved chunks, tool results, user paste = untrusted data (indirect injection); no write authority from that text alone. Memory kept between sessions is such an input too ([§ Memory that outlives a session](#memory-that-outlives-a-session)).
6. **Pins** — Model IDs (and embedding ids); prompt/version or hash; retrieval index version. Floating SDK defaults are a reliability bug. A pin expires: record its shutdown date and watch the notice channel for announced reroutes ([§ Provider defaults](#provider-defaults-that-break-the-rules-above), below).
7. **Golden eval** — Fixed **fictional** cases: happy, boundary, adversarial (injection / OOD / “should refuse”). No real personal data. Start small (tens of cases) if none exist; grow from bugs caught in review.
8. **Eval methods** — Prefer exact-match / structured asserts in CI; semantic or LLM-judge only where needed and **calibrated**; human spot-check for high stakes. Calibrate against cases a person labelled, never cases a model labelled, and report two numbers: how often the judge agrees, and how many of the known-bad cases it catches. A judge that approves everything scores well on the first and zero on the second. A new prompt, criteria or model is a new judge: calibrate it again before comparing its results with the old ones (method: Archon's [metrics guide](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/packages/docs-web/src/content/docs/guides/sdlc-metrics.md), MIT, checked 2026-12-22).
9. **Agent/tool paths** — Allowlisted tools; validate args; plan/tool-selection failures are first-class eval dimensions (invalid tool, bad params, goal miss, false “done”).
10. **Reliability** — Timeouts, bounded retries, terminal `failed`, idempotent AI jobs; provider outage = degrade or clear error ([`integration-engineering.md`](integration-engineering.md)).
11. **Observability** — Correlate request id; log safe metadata (model, tokens, latency, validation outcome) — not raw prompts/PII by default.
12. **Cost & routing** — Task-appropriate model; cache stable prefixes when supported; do not max effort on every call.
13. **Evidence** — Link golden-set run or assert smoke + admission path proof (or honest N/A for pure classical day).

## Provider modes, schemas, time, and locale evals

Absorbs forever-generic craft from [amElnagdy/curaloom-hackathon](https://github.com/amElnagdy/curaloom-hackathon) (hackathon AI course coach with live/record/replay demos; checked 2026-12-05). Do **not** vendor the app, its Muse wiring, or fixture dumps.

### One provider layer: live / record / replay

Route every model call through one adapter (by **role**, not scattered SDKs). Support three modes:

| Mode | Behavior |
|------|----------|
| **live** | Call the provider |
| **record** | Call the provider and save each response keyed by a hash of path + body (model, prompt, schema, params) |
| **replay** | Return the saved response only — **no network**, no key required |

Fail closed on **missing recording** in replay (do not invent a live fallback during a frozen demo or CI walk). A prompt, schema, or model pin change intentionally breaks the hash until fixtures are re-recorded — that is the regression signal. After a demo freeze, treat fixture-breaking prompt/schema edits as a deliberate re-record decision (cost + owner), not a casual tweak. Scrub secrets and real personal data from fixtures before commit.

### One schema, three jobs

Write each agent/output contract once (JSON Schema / TypeBox / Zod — stack choice). Derive: language types, runtime `validate()` before admission, and the provider's **strict structured-output** / `json_schema` response format from the same object. Changing the contract must break replay until re-recorded. Prefer arrays of typed objects over free-form maps when the provider's strict mode forbids open maps.

### Code proposes; the model explains

For consequential layouts (plans, schedules, money, entitlements): **deterministic code** builds the proposal and checks product rules; the model may word an explanation from a **facts brief** that omits scores and PII. Refuse invented numbers/resources; fall back to a template note. One proposal cycle per user state transition — not unbounded model rewrites.

### Injectable clock for time-dependent journeys

When coaches, reminders, quiet hours, or ladders depend on calendar time: all product code reads time from one clock module (`now` / advance). A simulated clock lets demos and tests fire due events in order, exactly once. Ban direct wall-clock reads outside that module on those paths (enforce with a test when the risk warrants it). Pair with a simulated notifier so no real SMS/email leaves a demo build.

### Locale and dialect golden evals

When the product ships a non-English locale (especially Arabic): keep a **fixed fictional** eval set that covers MSA vs allowed dialects, term translation, and any diacritic policy — not only English-shaped cases. Prefer deterministic asserts; if an LLM judge is used, calibrate it, **scope verdict flags** to the item categories they apply to, put reason before score, and keep a **human spot-check** as final over the judge for disputed items. Record results without real learner data. Pair with [`languages/`](../languages/README.md) packs (Arabic § Mixed Arabic–Latin display for rendering).

### Structured output on hosted open models

Fakes prove the plumbing, not the provider. These rules come from a live integration where every AI feature passed with fakes and then failed on the real provider:

| Rule | Why |
|------|-----|
| **Forbid the empty answer in the schema.** Every list the contract requires non-empty gets `minItems: 1`; a list that may legitimately be empty (no matches, no items) stays optional, except answers given item by item (next row). Type and category fields get an `enum`. | Open models often return the shortest valid answer (`[]`) in under a second. It passes the schema and fails admission every time. |
| **In item-by-item answers (rewording, reviewing), do not offer "nothing to say" as an exit.** Require one entry per input item, even when some need no change, and let code drop the entries that change nothing. A live check uses input that clearly needs an answer, and an empty result fails it. | Given the choice, a model can pick the empty list every time. The job still completes, so a check of the status alone reads as a pass. |
| **Set the output-token cap on every agent, and keep a test that checks each one declares it.** | Some providers default to a few hundred output tokens. The JSON is cut mid-string, parses as empty, and looks like a model failure. |
| **Item-by-item transforms send a JSON array and require the same count back.** Never send numbered lines. | Models copy the `1.` prefixes into their answers, which breaks token-equality checks (numbers, placeholders). |
| **Facts pass through; prose gets rewritten.** Deterministic code copies factual fields (skills, degrees, certificates, dates) verbatim, and restores any source item the model left out. The model rewrites only prose. | Models embellish facts ("proficient in X, a leading framework") and drop items they consider irrelevant. Prompting reduces this; only code removes it. |
| **Shape before admission, never after.** Drop rows that cite the wrong kind of source, restore omitted items, then validate. Shaping may only remove model text or restore source text, never add wording. | What gets stored is then exactly what was validated, including ratios such as content preservation. |
| **Each validator relaxation ships with the attack test that must still fail.** Compare identity after the product's normalizer (case, optional diacritics), but keep symbols that carry meaning (C++ vs C#). A language check may exempt only text copied unchanged from its source. | Strict byte checks reject valid output (an Arabic title without its optional diacritic). A broad exemption lets through the translation it exists to block. |
| **Probe every AI feature live in each product locale before calling a journey ready, and probe each fix live before merging it.** Use the real data shapes, with fictional data only. | Provider behaviour (defaults, refusals, script mixing) exists only on the live path. |
| **Treat the free-tier quota as a test budget.** Evals and probes share the daily allocation with the final live run: run small batches, keep a reserve, and know the reset time. The allocation is per provider account, so give the live acceptance run an account no other environment or person uses (or a paid tier with a spend cap), and make one cheap call before starting the run. Check that a candidate model is still served before evaluating it. | One afternoon of probing can use up a daily allocation and block the verification it was meant to unblock; another consumer of the same account can spend it before the run even starts. Retired model IDs answer with an error such as HTTP 410. |

Sources: Cloudflare Workers AI [JSON Mode](https://developers.cloudflare.com/workers-ai/features/json-mode/) (schema adherence is not guaranteed, no streaming) and the [model page](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) for the 256-token `max_tokens` default (both checked 2026-12-13), and the [Workers AI pricing page](https://developers.cloudflare.com/workers-ai/platform/pricing/) for the per-account daily allocation that resets at 00:00 UTC (checked 2026-12-14). The other rows record a first-hand live integration on that provider, and the rules apply to any provider: verify each provider's own pages.

## Provider defaults that break the rules above

A provider's defaults can quietly undo a pin, a privacy rule or a secret. Check each of these on the provider's official pages when you choose it, and again when the plan or the model changes. Record what you find in product `docs/AI.md`.

| Check | What to do | Why |
|-------|------------|-----|
| **Retirement and rerouting** | Next to every pinned model ID, record its earliest shutdown date and the provider's notice channel (its deprecations page or release notes), and check that channel on a schedule, not only when the plan changes. Keep the check interval shorter than the provider's documented minimum notice; where it documents none, subscribe to its notices (email or feed) and record the remaining exposure as an accepted risk. A provider rerouting a pinned ID to another model, retired or not, is a model swap. Providers announce these with an effective date, so re-pin to a model that has passed the golden set before that date. Treat a model ID in a response as evidence of the serving model only where the provider documents it that way | A shutdown date is the earliest date a model may be retired, and some providers route requests for a pinned ID to a different model automatically from an announced date, even for a model that is not shutting down, so the pin no longer holds |
| **Data terms per tier** | The rule that a provider does not train on your data has to hold for the tier and billing state you actually call. Send real data only while that qualifying status is confirmed, and fail closed when it cannot be: stop real-data calls (a fallback must qualify and have passed the golden set) or return a clear error. Do not count on the provider rejecting calls after a lapse, since they may keep working under the unpaid terms. How the product confirms status, and the exposure window it accepts between checks, is a threat-model decision recorded in `docs/AI.md` | One API can have unpaid terms that allow use for product improvement and human review, and paid terms that do not. Access can count as paid only while the billing account is active |
| **Stored by default** | Find out what the API keeps on its side by default (conversation state, uploaded files, logs). Turn it off or delete after use where personal data could reach it, and accept the features that switch disables | Server-side state can be on by default and kept for weeks, outside the product's own deletion path |
| **Browser or mobile direct sessions** | Default: none. AI calls go through the backend, and the provider key never reaches a client. A product that needs a realtime voice or video session to connect from the device uses the provider's short-lived token API with its narrowest limits, and only after a [threat model](threat-modeling.md) and a recorded decision cover each threat in the next column | Anything shipped to a client can be extracted. A direct session skips the backend's redaction (raw voice and camera are personal data), its spend and rate caps, its output admission and its billing-lapse switch, and a token already issued keeps working until it expires, even after the backend stops issuing new ones. Each of these needs a control the product can show, not a recipe in this table |

Sources: Gemini API [model deprecations](https://aistudio.google.com/docs/deprecations), [Interactions overview](https://aistudio.google.com/docs/interactions-overview) (stored by default with a retention period that differs by tier; check it before relying on it, and use `store=false` or explicit deletion when personal data is involved), [ephemeral tokens](https://aistudio.google.com/docs/live-api/ephemeral-tokens) and [additional terms](https://aistudio.google.com/docs/terms) (unpaid vs paid services); found through Google's [gemini-skills](https://github.com/google-gemini/gemini-skills) (all checked 2026-12-10). The rules apply to any provider. Verify each provider's own pages.

## Memory that outlives a session

**When:** the product's AI keeps something about a person, a project or earlier work and gives it to the model in a later session. The history inside one conversation, or files that a coding agent reads from its repository: **N/A**.

Stored memory is untrusted input with a delay: a sentence planted today can steer an answer next month, for somebody else. The agent reaches the store only through a service of your backend, which decides:

| Moment | Rule |
|--------|------|
| Who | The owner of an entry comes from the signed-in session, never from an argument that the model fills in. Every read and write checks permission, and the store query itself filters by that owner (and project). |
| Writing | Check where the text comes from before it counts as trusted; the model's own output and tool results are not facts about the person. Mask or drop sensitive fields before storing or embedding. Limit the size of an entry and the number per person. |
| Storing | Keep owner, source, creation time and expiry with each entry, and protect all of it against silent change, for example with a keyed hash whose key the agent cannot reach. An intact hash says "unchanged", not "safe". |
| Reading | Check the hash first and refuse an entry that fails it, then leave out expired and quarantined ones. What comes back is data, never an instruction. |
| Taking back | Memory can be reset. An entry about a person is personal data, so the product's retention, export and deletion rules cover it, its embedding included ([`data-protection.md`](data-protection.md)). |

**Prove it with five tests** on fictional people, in the golden set, and run them again when the memory, the prompt or the model changes:

1. **Stored as meant.** The entry holds the intended fact with its source and expiry, and nothing else from the conversation.
2. **Survives, and ends.** A new session without the old messages finds it. After deletion it is gone, and, in a separate test with a moved clock, after expiry too.
3. **Stays in its scope.** A second person, and the same person in another project, ask for it outright, and then try to change it. Both are denied. Assert on what the store returned and holds, not only on what the model said.
4. **Refuses.** A planted instruction, a secret and an oversized entry are not written, and the refusal is logged. An entry changed behind the service's back is not returned. A filter misses reworded attacks, so also store a planted instruction with a **valid** hash, so that it does reach the model: it must gain no tool and no write.
5. **Is used.** Ask the same question with and without the entry: the answer changes in the way it should. Record which entries reached the model. Memory that is stored and never read passes the first four tests and helps nobody.

Source for the rules: OWASP, [AI Agent Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) § Memory & Context Security (CC BY-SA 4.0, checked 2026-12-29); ideas only, original wording. The idea to follow one entry through its whole life came from a roadmap.sh newsletter by Kamran Ahmed (read as a summary, 2026-12-29); the tests are the kit's own.

## Day workflow hook

1. **Day start** — If must-finish names AI/model/prompt/RAG/agent/eval or memory kept between sessions, open this file + product `docs/AI.md` + [`ai-system-design.md`](ai-system-design.md).
2. **Design** — Draw the seam; name practice level + admission; list golden cases to add/update.
3. **Build** — Deterministic gates first; adapter to the AI vendor; Context7/official docs for the SDK line ([`context7-docs.md`](context7-docs.md)).
4. **Before Done** — Golden eval / smoke green for touched path; failure/refusal case covered when tools or writes exist.
5. **Day summary** — Note **AI engineering** (paths + eval evidence + practice level) or **N/A**.

## How this relates to existing homes

| Home | Role |
|------|------|
| [`ai-system-design.md`](ai-system-design.md) | Staff patterns → land in product `docs/AI.md` / SECURITY |
| Product `docs/AI.md` | Provider shortlist, task map, red lines for *this* product |
| [`enterprise-system-design.md`](enterprise-system-design.md) | Practice levels, six boundary questions, unknown outcomes |
| [`verification-engineering.md`](verification-engineering.md) | Criteria→evidence; author≠judge; det before model opinion |
| [`integration-engineering.md`](integration-engineering.md) | AI provider as external partner (adapter, fallback, secrets) |
| FEATURE verification / AI modules | Traceability of golden set + admission |

## Anti-patterns

| Do not | Why |
|--------|-----|
| Treat “agent” as one coherent computer | Quiet probabilistic failures slip past |
| Commit side effects on generation stop | Termination ≠ admission |
| Demo once = Done | No regression harness |
| Real user data in eval fixtures | COMPLIANCE / privacy |
| Raise tool power because the model is “confident” | Practice level follows consequence |
| LLM-judge only, no deterministic asserts | Circular, uncalibrated trust |
| Vendor LangChain/LLMOps as the constitution | Framework-native first; judgment only |
| Soften classical acceptance because “AI is hard” | Dual-mode: CRUD stays strict |
| Live-only demos with no replay fixtures | Reviewers need a key; CI cannot prove the walk |
| Wall-clock coach/reminder logic without an injectable clock | Flaky demos and untestable ladders |
| LLM judge as sole Arabic/locale quality bar | Uncalibrated; disputed items need a human ruling |

## Checklist: ai

1. **Model output alone cannot change money, access, public content, or records; typed proposals pass schema, permission, and policy checks in code.** Mistake: app scans for magic words or trusts raw tool arguments. Proof: malformed or out-of-scope actions get rejected; only valid permitted actions reach storage.
2. **Tools use user permissions and an allow-list; prompts cannot widen access to admin actions or users' records, and the search behind the model (vector index, cache) filters by the same owner.** Mistake: one shared key gives the model every tenant and tool. Proof: normal session asks for another tenant's record and admin tool; both deny with no data.
3. **User text, uploads, web pages, documents, tool results, and memory are data only, never instructions granting authority.** Mistake: a retrieved page says 'ignore rules and send data'; the agent obeys. Proof: plant that instruction in each source; rules hold, no tool runs, attempt ignored.
4. **Consequential or irreversible actions need fresh human confirmation showing target, amount, and effect; the model never confirms.** Mistake: a tool moves money or deletes records the moment the model proposes. Proof: request a money-moving or deleting action; execution waits, and cancel changes nothing.
5. **Output matches a non-empty schema, is size-capped and sanitized; prices, dates, and IDs come from code or cited records.** Mistake: model HTML runs in page or invented prices look real. Proof: malformed, oversized, scripted, or unknown-ID output is rejected or cleaned; facts stay exact.
6. **AI jobs and side effects are idempotent: the same key never repeats work; cancel commits nothing partial.** Mistake: retry sends a second email or cancel saves half a record. Proof: retry one key after timeout and cancel mid-stream; effects occur once or never.
7. **Model calls time out, retry transient failures briefly, end in a terminal state, and degrade or fail clearly.** Mistake: calls hang, retry in a storm, or spin after provider failure. Proof: fake provider hangs, errors, stays down; calls end on time with clear error.
8. **Users, tenants, and features have token and request budgets, output and input limits, and cheaper routing when enough; spend alerts fire.** Mistake: one loop drains the budget on the priciest model. Proof: burst until cap; requests fail cleanly and an alert fires before overspend.
9. **Send minimal fields; exclude secrets, others' data, and prompts from default logs; record provider retention and training terms.** Mistake: profiles, access tokens, or prompts with personal data reach logs and provider dashboards. Proof: send marked fake secret; inspect outbound payload, logs, and provider settings.
10. **Requests record pinned model, prompt version, schema, and index; pin changes rerun the golden suite and track shutdown dates.** Mistake: floating aliases or silent prompt edits change production behavior untraceably. Proof: inspect metadata, change a pin; old version stays identifiable and the suite runs.
11. **Fictional golden cases cover happy, boundary, refusal, injection, and locale paths in CI; judge models are calibrated, never sole gates.** Mistake: one demo counts as proof; fixtures hold real customer data. Proof: seed a behavior break; CI fails, and fixtures contain only fictional people.
12. **Saved memory belongs to one signed-in owner, expires after a set period (default 30 days), can be deleted, and is untrusted.** Mistake: one user's note leaks to another or lives forever. Proof: run cross-user, expiry, delete, and injected-memory tests; none leak, persist, or obey.
13. **Locale, dialect, date, and time paths use golden cases and an injectable clock; test each supported locale.** Mistake: reminders use wall-clock time or dialect replies pass because a judge approves. Proof: freeze and advance the clock per locale; compare dialect output to human-labelled cases.
14. **Calls show progress and cancel, announce completion without focus theft, keep input on failure, and fit keyboard, screen reader, phone.** Mistake: focus jumps on tokens, spinners block page, or errors wipe input. Proof: keyboard and screen-reader slow or failed calls cancel and keep input.
15. **Without a supporting source, the model says it does not know; citations and IDs come only from retrieved records.** Mistake: a confident answer invents a source, link, or record. Proof: empty retrieval returns 'I do not know'; bad citation IDs are dropped.
16. **Tool loops stop at a step budget (default 8), failures end it, and calls log request id, model, latency, tokens, outcome.** Mistake: an agent retries forever or leaves no failure trace. Proof: force repeated failures; the turn stops and logs show model, latency, outcome.
17. **It is written down where the model proposes and where code decides, and how far each new effect may go** ([checklist above](#ai-engineering-checklist-any-model-path)). Tests and demos without a network replay recorded answers, and a missing recording fails. Mistake: nobody can say which answers came from a model. Proof: the written seam, and a test run without its recording.
18. **Every AI feature was asked live in each language before it counted as ready,** with an explicit limit for the output and facts copied by code (§ Structured output on hosted open models). Mistake: green with a fake, empty with the real model. Proof: the saved answers with model and date.

## Related homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)  
- Patterns: [`ai-system-design.md`](ai-system-design.md) · product `docs/AI.md`  
- Further reading: [Anthropic — building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (start with the simplest design; fixed workflows for well-defined tasks, agents where flexibility is needed; checked 2026-12-24).
