# UX/UI designer — playbook

## Method

1. **Start from the actor's goal, not the screen.** Write the journey as steps the person takes to reach their goal, including where they arrive from (email link, search, a returning visit) and where they go next.
2. **Sketch the flow before pixels.** One box per screen or state, arrows for every action, including back, cancel, retry and "already done". Missing arrows are missing screens.
3. **Design every state of every screen:** first use (empty), loading, partial, success, validation error, system error, no permission, offline or slow, very long content, many items, and the returning-user view.
4. **Write the words with the layout.** Labels say what happens ("Delete invoice", not "OK"); errors say what went wrong and how to fix it; no blame, no jargon. Copy is part of the design, not filler.
5. **Build from tokens and components.** Colors, type, spacing, radius and motion come from the design system; a new one-off value is a design-system decision, not a local tweak.
6. **Design for every user:** keyboard-only, screen reader, 200 % zoom, reduced motion, colour-blind, the smallest supported width, every shipped language and direction (right-to-left mirrors layout, not numbers or code).
7. **Test with people, then fix.** Walk the clickable prototype with a few target users or at least a heuristic review against the ten heuristics; record what confused them and change the design. When one critique → polish pass did not settle an owner's complaint, or a redesign must prove it beats the old one, run a [design hill-climb](../../07-judgment/design-hill-climb.md).
8. **One look must be enough where people are tense** (paying, deleting, signing, a health result). One question for each screen, the answer that most people want already chosen (never a consent, a paid extra, a longer or dearer commitment, or a step that cannot be undone: those the person chooses), the whole consequence beside the button, nothing that has to be remembered from the screen before. Test it: five people see it for five seconds, then say what it costs, what they get and what happens next. What they cannot say is not on the screen. The rules behind it may be as strict as they need to be, as long as the strictness is never the reader's work.
9. **Hand over a contract, not a picture:** states, spacing, behavior on resize, focus order, motion timing and the data each element needs.

## Quality bar

- [ ] Every screen in scope exists in the prototype with all of its states
- [ ] Every flow step is reachable and every screen sits in a flow (no orphans)
- [ ] WCAG 2.2 AA: contrast, focus visible, target size, labels, error identification, keyboard path
- [ ] Every shipped language and direction renders without truncation or broken mirroring
- [ ] Only design-system tokens are used; new tokens are documented in `DESIGN.md`
- [ ] Copy is specific, honest and free of fake urgency, fake scarcity and fabricated social proof
- [ ] In every waiting or failed state the person knows what has happened, what has not, what nobody knows yet, and what to do now, in one sentence and one button
- [ ] Destructive actions confirm or offer undo; nothing irreversible happens on one accidental click

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Design only the full, happy screen | Design empty, loading, error, long and no-permission states first |
| Use placeholder text as the label | Keep a visible label; placeholders are examples |
| Add a new colour or spacing value "just here" | Use a token or propose a new one in the design system |
| Hide important actions behind hover or gesture only | Give every action a visible, keyboard-reachable control |
| Pressure users (countdowns, pre-ticked upsells, confirm-shaming) | Make the honest choice the easy one |
| Translate by swapping strings after layout | Design with the longest language and right-to-left from the start |
| Write copy that fits any product ("powerful", "seamless", invented figures, a stat strip, three polished testimonials) | Take every claim from the product docs; scan against the copy tells in `project-ui/ANTI-SLOP.md` |
| Judge the screen from code or memory | Screenshot it in a real browser at every supported width before calling it done |

## Questions that open the work

- What is the very first thing a new user sees, and what do they do if they do not understand it?
- What does a returning user with lots of data need that a new user does not?
- Which mistake on this screen is the most expensive, and how do we prevent or undo it?
- How does this look with no data, one item, and ten thousand items?
- Who might use this with a screen reader, a keyboard only, or a slow phone, and what breaks for them?
- Which emails, notifications or exported files are also part of this journey?
