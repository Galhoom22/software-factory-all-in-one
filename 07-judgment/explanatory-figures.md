# Judgment — explanatory figures (show how something works)

A figure earns its place when it makes a reader understand a mechanism faster than a paragraph would. This guide decides whether a figure is needed and which form it takes, then sets the bar for a crafted or interactive one: true numbers, one clear idea, working controls, and proof that it holds up in motion.

**When this applies:** a doc, article, landing page, onboarding step or handout must explain how a system, rule, algorithm or device works; someone asks for a diagram, an illustration, an interactive explainer, or an SVG, canvas or WebGL visual.

**When it does not apply:**

- a chart of data: follow the tables and charts checks in the product's `PRE-DELIVERY-UX.md`;
- a picture of the product's own interface: use a real screenshot ([`03-PROTOTYPE.md`](../03-PROTOTYPE.md) § Landing Page). An invented screen is never an illustration;
- decoration. If the page explains just as well with the figure removed, remove it.

## Pick the cheapest form that explains it

Stop at the first row that does the job. Every row below costs more to build, check and maintain than the one above it.

| Form | Choose it when | Avoid it when |
|------|----------------|---------------|
| A sentence, a list or a table | The idea is a rule, a comparison or a short sequence | The reader must picture parts acting on each other |
| Mermaid in the repository | Engineers read it, and it changes with the code | It must sell or teach on a public page |
| One still SVG | One moment shows the idea | The idea is a change over time or a cause and its effect |
| Interactive SVG | The reader learns by changing one input and watching the result | A looped demo would teach the same thing |
| A shader or 3D layer on top of the SVG | The subject itself is light, fire, fluid or rotation in depth | It only makes the figure look expensive |

Name the size with the form: a small figure is one mechanism and one control. When a request needs several mechanisms or real 3D, offer the smaller version that keeps the core idea, say what the larger one adds, and let the person choose. Get a rough version open in the browser early and deepen it from there.

## Design it before drawing

1. **Write the claim.** One sentence the reader should be able to say afterwards. Two claims are two figures.
2. **Collect the truth.** The real limits, sizes, rates and thresholds, from the code or the product docs. A number nobody can source stays out.
3. **Find the picture.** For a public or teaching figure, prefer a familiar physical thing whose own working matches the idea: a turnstile for a rate limit, a coat check for a claim ticket, a lock with a key for an exact match. Test it with this sentence: "when ___ moves, it means ___". If a blank stays empty, or the object suggests something false, use a plain diagram instead.
4. **List the parts and the job of each.** A part with no job goes. A stack of unnamed slabs explains nothing, however well it is shaded.
5. **Choose the one thing to watch.** Give it the only accent and keep everything else quiet. Never let color be the only difference between two states.
6. **Keep words out of the artwork.** Title, hint, live value and legend are HTML around the figure, so translation, zoom and screen readers work and each language changes text only. Never flip a physical object, a clock or a number for a right-to-left language; reverse a left-to-right sequence only when its reading order carries the meaning.
7. **Borrow finish, never the object.** A reference sets the level of care. Its composition, artwork and logos stay out ([`CONTRIBUTING.md`](../CONTRIBUTING.md) § Absorbing outside sources).

## Build it

- **One model drives everything.** Put the numbers and rules in a small pure module with its own unit test. Position, live value, caption and accessible text all read from that model at the same instant. A label that says "full" beside a gauge still climbing is a false figure.
- **Compute still geometry once**, at build time or on the server, and send finished paths. The client moves only what moves, by writing attributes on existing elements, not by re-rendering the tree each frame.
- **Order what overlaps by real depth.** When a part passes both in front of and behind another, split it into two pieces. If two parts truly intersect, change the shape; never nudge the drawing order until one screenshot looks right.
- **Every line ends on something:** an edge, another line or a dot. A texture ends at a real edge or fades out.
- **Use elapsed time, never a fixed step per frame.** Screens refresh at different rates, and browsers pause `requestAnimationFrame` in background tabs, so cap the first step after a return or the figure jumps.
- **Stop the loop** when everything has settled and when the figure is off screen. One `IntersectionObserver` callback can deliver several entries: act on the newest, or a figure that left and came back stays frozen.
- **A shader is an extra layer, never the figure.** The SVG must explain the idea alone. Handle a missing WebGL context and `webglcontextlost`, limit the canvas resolution, and draw only while the effect is active. Fade every effect to zero before its boundary and before the canvas edge. Design it on the theme that ships: a glow made for a dark page turns to mud on white.

## Motion and access

| Rule | Why |
|------|-----|
| Motion that starts by itself, runs longer than five seconds and sits beside other content has a visible control to pause, stop or hide it. Stopping on hover alone does not count | WCAG 2.2.2 (A) |
| Nothing flashes more than three times in one second | WCAG 2.3.1 (A) |
| Under `prefers-reduced-motion: reduce`, show one representative still that still answers input | The figure keeps explaining |
| Prefer a native range input and buttons beside the figure to a custom slider role on the artwork | The ARIA slider pattern warns that some touch screen readers cannot operate custom sliders |
| Anything done by dragging also works with a tap or a click | WCAG 2.5.7 (AA) |
| Give a short text alternative that names the figure, and a longer one that states what it shows | W3C guidance for complex images |
| Announce a change of state ("queue full"), never a value that ticks every frame, in a polite live region that exists before it is filled | A stream of numbers makes a screen reader unusable |
| When the reader acts during an automatic demo, the demo stops and their action starts from the state on screen | A demo that resets and a toggle that flips cancel each other out |

## Prove it

Scripts first, eyes second, and never the builder's opinion alone ([`verification-engineering.md`](verification-engineering.md)).

1. **Model test:** the numbers match the source at the limits, at zero and just past each threshold.
2. **State matrix:** 390 px and desktop, every theme, every language and direction, reduced motion on, WebGL off, first load, mid-motion, at rest. No console errors and no sideways scroll.
3. **Step through every transition.** One screenshot cannot show a jump. With Playwright, call `page.clock.install()` before the page loads, pause it, then repeat `page.clock.runFor(16)` across the change, read the moving value after every step and compare neighbors, with a screenshot every few steps for the eye. Longer steps hide a jump that lasts one frame. It controls script-driven motion only: CSS animations keep running on real time, so pause those through `document.getAnimations()` and set `currentTime`. Finish with one run at real speed.
4. **Prove the check can fail.** Plant one jump in a copy and confirm the step comparison catches it.
5. **Interrupt it.** Reverse halfway, press a control during the demo, switch tabs and return, scroll away and back.
6. **Look at 4× zoom** where parts meet, where lines end and where text sits in a window, with the longest value showing.
7. **Ask someone who did not build it**, a person or a separate agent, what the figure says. If the answer is not the claim from step 1 of the design, the figure failed, however good it looks. When the look itself is in dispute, run a [design hill-climb](design-hill-climb.md).

## Forbid

| Do not | Do instead |
|--------|------------|
| Invent a number because the gauge needs one | Show the relation without a figure, or find the real value |
| Start with the rendering technology | Start with the claim and climb the table only when a row fails |
| Hide the explanation behind hover | Make the resting state explain the idea; interaction deepens it |
| Pull in a 3D engine for one figure | SVG first; a dependency needs the [`packages.md`](packages.md) check |
| Ship a figure nobody will update | Name the file or rule it depicts beside its model, and update both in one change. For a map of a real system, add a check that fails when the map names a part that is gone or misses one that exists |

## Sources

- Method credit, original wording and no code taken: [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80) (MIT, checked 2026-12-22): the object as the explanation, one model behind every number, measured drawing order, slowed transitions and a planted fault for each check. It is an installable agent skill with a full isometric drawing kit. To use it, vet and pin it first ([`agent-skills.md`](agent-skills.md) § Vetting): its browser scripts turn off Chrome's sandbox on Linux, and its optional publish step sends figures to a public gallery and reads the agent's session log for time and token counts.
- Official pages, checked 2026-12-22: WCAG 2.2 [2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), [2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) and [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) · [ARIA slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) · [complex images](https://www.w3.org/WAI/tutorials/images/complex/) · MDN [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/IntersectionObserver), [live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) and [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) · [Playwright clock](https://playwright.dev/docs/clock).
- The frame-stepping recipe was run on Playwright 1.65.0 on 2026-12-22: with 16 ms steps a smooth move changed by at most 1.6 px and a planted one-frame jump by 61.6 px, while 48 ms steps missed that jump. A CSS animation ignored the clock.
