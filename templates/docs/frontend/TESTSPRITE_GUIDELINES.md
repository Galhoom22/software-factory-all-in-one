# TestSprite Guidelines — Frontend

Copy into the frontend implementation repository. Attach it with `--file` when you ask TestSprite for tests ([setup](../TESTSPRITE.md)).

## Hard constraints

- Fictional data only; no real personal documents or emails.
- Password fixtures meet the product minimum length.
- Do not skip consent, auth redirects, or destructive confirms.
- Prefer critical journeys from `TESTING.md` (P0) over exhaustive UI coverage.

## P0 themes (adapt to the product)

1. Unauthenticated → sign-in redirect
2. Sign-in success / failure
3. Core create → review / confirm flow
4. Plan or quota limit messaging when applicable
5. Export / delete confirmations

## Plans

Ask for one journey at a time, in plain words: the action and what the person must see afterwards. Read the proposed steps (`testsprite status --wait --steps`) before `testsprite apply`: a step that only checks that a page opened proves nothing.
