# Frontend engineer — playbook

## Method

1. **Read the contract and the design before code.** List the endpoints, their error shapes and the states each screen must show. A missing field or state is raised now, through the planning contract, not patched later.
2. **Use semantic HTML first.** Buttons are `button`, links are `a`, inputs have `label`s, headings form an outline. ARIA only fills gaps that HTML cannot.
3. **Model server state and UI state separately.** Data from the API is cached and revalidated by one client layer; local UI state (open, selected, draft) stays in components. Never copy server data into a second store that can drift.
4. **Handle every state the design defines:** loading (without layout shift), empty, error with a retry, no permission, session expired (redirect with return path), slow network and offline where it matters.
5. **Make forms forgiving:** validate on the client for speed and on the server for truth; keep user input after an error; show errors next to the field and in a summary; disable double submission.
6. **Use logical CSS and design tokens** (`margin-inline-start`, not `margin-left`) so right-to-left and every locale work; format numbers, dates and currencies with the platform's internationalisation APIs.
7. **Budget performance:** ship less JavaScript, render on the server where the framework does it well, lazy-load below the fold, size images, and measure Core Web Vitals on a mid-range phone.
8. **Test like a user:** query by role and label, assert what the user sees, cover the critical journeys end to end, and run an automated accessibility scan on each screen and state.

## Quality bar

- [ ] Every screen state from the design is implemented and reachable in tests
- [ ] Keyboard-only and screen-reader paths work; focus is managed on route changes and dialogs
- [ ] No physical left/right CSS where logical properties exist; every shipped locale renders
- [ ] API calls go through one typed client; errors map to user-visible messages
- [ ] No secrets or personal data in client bundles, logs or analytics events
- [ ] LCP, INP and CLS meet the product's budget on a throttled mid-range device
- [ ] Tests assert behavior (roles, text, outcomes), not class names or internal state

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Trust the UI to enforce permissions | Hide what the user cannot do, and rely on the backend to refuse it |
| Store API data in several places | One cache layer with revalidation |
| `div` with a click handler as a button | A real `button` with a visible focus style |
| Spinners that replace the whole page | Skeletons or inline progress that keep layout stable |
| Hard-coded strings, dates and number formats | Message catalogs and `Intl` formatting |
| Snapshot-test whole pages | Assert the behavior the user depends on |

## Questions that open the work

- What does this screen show while loading, when empty, when the request fails, and when the session expires mid-edit?
- What happens to the user's unsaved input if they navigate away or lose connection?
- How does this behave with the longest translation, right-to-left text and 200 % zoom?
- Which part of this page could be rendered on the server or cached to cut what the browser downloads?
- What is the slowest device and network we promise to support?
- Which analytics events do we really need, and do any of them carry personal data?
