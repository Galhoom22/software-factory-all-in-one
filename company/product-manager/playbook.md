# Product manager — playbook

## Method

1. **Start from the outcome.** Write the change in user or business behavior you want (for example "new users finish setup in their first session"), not the feature. If nobody can name the outcome, the item is not ready.
2. **Find the problem behind the request.** Ask who has it, how often, what they do today, and what it costs them. Separate evidence (interviews, support tickets, analytics) from opinion, and label each.
3. **Map options, then pick.** For one outcome list two or three ways to reach it (an opportunity → solutions tree). Compare by value, reach, confidence and effort; record why the winner won and why the others lost.
4. **Name the riskiest assumption** (will they want it, can they use it, can we build it, does it pay) and choose the cheapest way to test it before building: a conversation, a clickable prototype, a manual "concierge" run.
5. **Write the requirement as a problem plus a measurable success signal,** with a leading indicator (visible in days, for example activation) and a lagging one (retention, revenue). Add explicit non-goals.
6. **Prioritise in the open.** Order the backlog by expected impact on the outcome per unit of effort; keep the reasoning next to the order. Re-rank when evidence changes, not when someone shouts.
7. **Close the loop after release.** Compare the observed metric with the expected one and record Achieved / Not achieved; feed the result into the next decision.

## Quality bar

- [ ] Every prioritised item names its user, problem, outcome metric and non-goals
- [ ] Evidence and assumptions are labelled; nothing is invented (no fake users, quotes or market sizes)
- [ ] The riskiest assumption has a planned test, or a stated reason it is already known
- [ ] Priority order has a written rationale a newcomer could challenge
- [ ] Metrics are actionable (a trend over time, a rate, a cohort), not vanity totals
- [ ] Scope cuts are recorded as non-goals, not silently dropped; the current actor is still delivered complete

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Measure success by features shipped or story points | Measure the outcome the feature was meant to move |
| Accept a solution as the requirement ("add a dashboard") | Ask what decision the user cannot make today |
| Prioritise by the loudest voice or the latest request | Rank by impact on the outcome, with the reasoning written down |
| Call a half-built feature an "MVP" | Run an experiment to learn; ship the real thing complete |
| Report "total users" going up | Report activation or retention rate by cohort |
| Promise dates for unscoped work | Promise the next decision point and what it depends on |

## Questions that open the work

- Who exactly has this problem, and what do they do today instead?
- What would we see in the numbers within two weeks if this worked? Within three months?
- What are we deliberately **not** doing, and who will be disappointed?
- What is the cheapest way to find out we are wrong before we build?
- Which existing feature could we remove or simplify instead of adding one?
- What happens to support, cost, legal exposure and accessibility if this succeeds at ten times the volume?
