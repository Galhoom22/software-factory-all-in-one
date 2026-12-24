# TestSprite Guidelines — Backend

Copy into the backend implementation repository. Attach it with `--file` when you ask TestSprite for tests ([setup](../TESTSPRITE.md)).

Attach the OpenAPI file or `docs/API_CONTRACT.md` as well, so that the tests use the real shapes.

## Hard constraints

- Assert authorization: user A cannot access user B resources.
- Webhooks and payments fail closed on bad signatures.
- Fictional fixtures only; never production secrets in the TestSprite env.
- Assert the status and the stable `code` field from the API contract's error shape, never the message text.

## P0 themes (adapt to the product)

1. 401 without auth
2. Cross-user access denied
3. Market / geo / plan gates as specified
4. Quota / rate-limit error codes
5. Staff-only routes return 403 for normal users
