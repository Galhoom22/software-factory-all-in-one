# Education technology

| | |
|--|--|
| **Vertical** | Education technology (learning management systems, online course marketplaces, school management, tutoring, language learning, corporate training, live classrooms) |
| **Typical sub-domains** | Catalog and enrolment, content delivery, assessments, grading and feedback, progress tracking, certificates, live sessions, cohorts and classes, parents and guardians |
| **Intent** | Deliver learning, assess it fairly and record progress truthfully, with extra care for minors' data. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Learning experience (practice loop, adaptivity, feedback) | Core | Almost always the differentiator |
| Assessment and grading | Core or Supporting | Certification or exam integrity is the promise |
| Progress and analytics | Supporting | Outcome reporting is sold to institutions |
| Video hosting and streaming | Generic | Rarely; adopt a video platform |
| Live classroom (video calls) | Generic | Rarely; adopt a real-time video provider |
| Enrolment and payments | Supporting / Generic | — |

## Core entities

- **Course, module, lesson, activity** — versioned content; a learner's progress points to the version they took.
- **Enrolment** — learner, course version, cohort or class, start and end dates, access source (purchase, institution seat, invitation).
- **Assessment and item** — questions with type, answer key, scoring rule and the item version; banks of items for randomised forms.
- **Attempt and response** — one learner's try: start time, time limit, responses, score, grader, status; immutable once submitted.
- **Progress record** — completion per activity derived from evidence (watched to the end, passed, submitted), not from a button click alone.
- **Certificate** — issued for a rule (passed with a minimum score), with a verification code and the course version.
- **Guardian link** — which adult may see or consent for which minor.

## Critical workflows and invariants

1. **Attempt lifecycle** — `started → in_progress → submitted → graded` (or `expired`); the server enforces the time limit, the number of attempts and that submitted answers never change; autosave avoids lost work on disconnect.
2. **Grading** — automatic grading is deterministic and re-runnable when a key is corrected; manual grading records the grader and rubric; regrades keep history.
3. **Progress** — completion is recomputed from evidence; content updates never silently erase earned progress.
4. **Certificates** — issued once per rule met, revocable with a reason, verifiable by a public code that reveals only what the learner allows.
5. **Live sessions** — scheduling across time zones stored in UTC with the session's own zone; attendance recorded from the provider's events, not trust.
6. **Offline and low bandwidth** — downloadable lessons and queued submissions synced idempotently.

## Compliance and security traps

- **Minors' data** — products for children need verifiable parental consent and strict limits on collection and advertising under rules such as COPPA in the United States and the age-of-consent provisions of GDPR in the EU; schools add student-record rules such as FERPA. Decide the age range early; it is a blocking question. Verify each market's current text.
- **No behavioural advertising or selling of student data**; analytics minimised and contractually covered.
- **Exam integrity** — answer keys never sent to the client before submission; questions and options randomised server-side; rate-limit answer checking; time limits enforced on the server. Proctoring tools that record video or screens are invasive: require explicit consent, a stated retention and an alternative path.
- **Content rights** — paid videos are delivered with signed, expiring URLs; studio-grade DRM (through the browser's Encrypted Media Extensions) only when content licences require it.
- **Accessibility** — learning content and assessments must meet WCAG 2.2 AA; captions and transcripts for video; extra time settings for learners who need them.

## Scaling and concurrency bottlenecks

- **Exam start spikes** — a whole class starts at once. Default: pre-generate attempt forms, keep the start endpoint small, autosave with throttling, and load-test the start-and-submit path.
- **Video** — never serve video from the application server; adaptive streaming from a video platform or CDN.
- **Progress writes** — frequent heartbeat events from players; batch and debounce them, store final completion facts.
- **Live classes** — the real-time media provider carries the load; your system handles only rooms, tokens and attendance.

## Never do / must do

| Never | Must |
|-------|------|
| Ship answer keys or correct flags to the browser before submission | Grade on the server; reveal answers by rule after submission |
| Trust the client's timer | Server-side start time, limit and deadline |
| Mark complete on a button click alone when evidence is required | Completion from evidence rules per activity |
| Collect children's data before parental consent | Consent flow first, minimal data, no advertising |
| Edit a submitted attempt | Regrade as a new, logged version |
| Serve paid video as a permanent public URL | Signed, expiring URLs through a video platform |

## Best practices

1. **Design around the learning loop** — explain, practise, get feedback, retry; short lessons with frequent low-stakes checks beat long videos.
2. **Progress learners can trust** — show what is done, what is next and why; never inflate completion numbers to look engaging.
3. **Accessible and multilingual from the start** — captions, transcripts, keyboard-operable quizzes, adjustable time, readable on a phone and on slow networks.
4. **Teachers and admins are users too** — fast grading views, bulk enrolment, clear reports per class and learner.
5. **Item quality** — review new questions, track item difficulty and discrimination from attempt data, retire weak items.
6. **Honest motivation** — reminders and streaks only where they help learning, with easy opt-out; no dark patterns aimed at children.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Answers or correct flags in the page source | Every assessment is compromised | Server-side grading; answers revealed after submission |
| Client-side timers | Unlimited exam time | Server-enforced deadlines |
| Content edits that reset learners' progress | Lost trust and support load | Versioned content; progress tied to versions |
| Video served from the app server | Outages on the first busy evening | Video platform with adaptive streaming |
| Children's sign-up without parental consent | Regulatory penalties | Age gate and consent flow designed first |
| Completion counted on page open | Meaningless certificates | Evidence rules per activity |

## Production readiness checklist

- [ ] Age range decided; consent and data rules for minors recorded and verified.
- [ ] Assessment security test: no answers reachable before submission; time limit enforced on the server.
- [ ] Exam-start load test for the largest class size.
- [ ] Captions and transcripts on all video; WCAG 2.2 AA checks on lessons and quizzes.
- [ ] Certificates verifiable and revocable.

## Architecture defaults

- **Modular monolith with one relational database**: catalog, enrolment, delivery, assessment and progress as modules; assessment owns its own tables and grading code.
- Adopt a video platform and a real-time video provider; integrate with institutions' platforms through LTI 1.3 when selling to schools or universities.
- Background jobs for grading recomputation, certificate issuing and reports.

## Kit homes

- [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`threat-modeling.md`](../../07-judgment/threat-modeling.md).
- [`languages.md`](../../07-judgment/languages.md) — multilingual content and right-to-left learning material.
- [`telecom-media/`](../telecom-media/README.md) — streaming depth when video is a large share of the product.
- [`ai-engineering.md`](../../07-judgment/ai-engineering.md) — AI tutors and automatic feedback.

## Sources

| Source | Checked |
|--------|---------|
| FTC Children's Online Privacy Protection Rule — https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa | 2026-11-30 |
| FERPA (34 CFR Part 99) — https://studentprivacy.ed.gov/ferpa | 2026-11-30 |
| WCAG 2.2 — https://www.w3.org/TR/WCAG22/ | 2026-11-30 |
| LTI (current version 1.3) — https://www.1edtech.org/standards/lti | 2026-11-30 |
| Encrypted Media Extensions — https://www.w3.org/TR/encrypted-media/ | 2026-11-30 |
