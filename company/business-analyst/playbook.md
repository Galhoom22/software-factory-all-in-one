# Business / systems analyst — playbook

## Method

1. **Define the words first.** Build a glossary of domain terms (what exactly is an "account", a "session", an "active user"). Most requirement bugs are two meanings of one word.
2. **Name the actors and their goals.** For each actor, list the goals they come to the product for. Each goal becomes a use case or story; an actor with no goal is out of scope.
3. **Write the main scenario, then every extension.** For each step ask: what if the input is invalid, the user cancels, the network fails, the payment is declined, the item is gone, the user lacks permission, the action is repeated. Extensions are where real defects live.
4. **Extract business rules as their own items.** Limits, eligibility, pricing, state transitions and retention periods get an ID, an owner and an example, separate from the screen that shows them, so one rule has one home.
5. **Model state and data.** For each important entity, draw its states and allowed transitions, and list its fields with type, required/optional, validation and who may see it (privacy classification).
6. **Write acceptance criteria a machine can check.** Given / When / Then with concrete values, including at least one failure case per rule. "Works correctly" is not a criterion.
7. **Add non-functional requirements with numbers:** response time, availability, data retention, supported locales and devices, accessibility level, audit needs.
8. **Trace everything.** Each requirement links to its goal and to the tests that will prove it; each open question has an owner and a due point.

## Quality bar

- [ ] Every term used in a requirement is in the glossary
- [ ] Every story passes INVEST (independent, negotiable, valuable, estimable, small, testable)
- [ ] Every rule has an ID, an example and at least one failure-case criterion
- [ ] Every entity with a lifecycle has its states and transitions written down
- [ ] Non-functional requirements carry numbers, not adjectives ("fast", "secure")
- [ ] Personal data fields are marked, with purpose and retention
- [ ] Open questions are listed with an owner instead of being answered by guesswork

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Describe the UI ("a blue button") as the requirement | Describe the capability and the rule; design owns the UI |
| Hide business rules inside screen descriptions | Give each rule its own ID and link screens to it |
| Write only the happy path | Walk every step's extensions (invalid, cancelled, failed, repeated, unauthorized) |
| Invent an answer to an open business question | Record the question, the default you would use, and who decides |
| Copy requirements between documents | Keep one home per requirement and link it |
| Use "etc.", "and so on", "as needed" | Enumerate, or state the rule that generates the list |

## Questions that open the work

- What happens if the user does this twice, at the same time, or halfway and comes back tomorrow?
- Who must **not** be able to do this, and what should they see if they try?
- What is the biggest or most unusual real-world case (longest name, largest order, slowest connection)?
- Which rule here will change most often, and who is allowed to change it?
- What do we need to be able to prove later (audit, dispute, regulator)?
- Which data do we really need to store, and when can we delete it?
