# Logging, observability and configuration

| | |
|--|--|
| **Topic** | Logging, observability, configuration |
| **Intent** | Structured, useful, privacy-safe logs and configuration that lives outside the code. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Code tells operators what it is doing through structured logs, metrics and traces that answer "what happened, to which request, and why" without exposing personal data or secrets. Configuration that differs between environments (URLs, credentials, limits, feature flags) lives outside the code, is validated at startup, and never changes behaviour silently.

## Why it matters

Without useful signals, incidents are debugged by guessing. Logs full of personal data become a breach of their own. Configuration baked into code forces rebuilds and causes production to run with test settings.

## Best practices

1. **Structured logs** (key–value or JSON) with a level, a message, a request or correlation ID and the relevant domain IDs.
2. **Log events, not noise** — state changes, decisions, failures and external calls; not every function entry.
3. **Levels mean something** — error needs action, warning is unusual but handled, info is a business event, debug is off in production.
4. **Never log secrets or personal data** — tokens, passwords, card data, health data, full request bodies; mask or omit.
5. **Metrics for health** — rates, errors and durations on the critical paths; alerts on symptoms users feel.
6. **Configuration from the environment or a config service**, typed and validated at startup; the app refuses to start on missing or invalid values.
7. **Safe defaults** — debug off, strict security settings on, unless explicitly configured.
8. **Feature flags with an owner and an end date.**

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| `console.log` strings without context | Impossible to search or correlate | Structured logger with correlation IDs |
| Logging full request and response bodies | Personal data and secrets in logs | Allow-listed fields; masking |
| Errors logged at info, or everything at error | Alerts ignored | Consistent level policy |
| Configuration hard-coded per environment | Wrong settings in production | Environment configuration validated at startup |
| Missing configuration discovered at runtime | Late failures in production | Fail fast on startup |
| Flags that never die | Dead code paths | Owner and removal date per flag |

## Example

```ts
// before
console.log("payment failed " + JSON.stringify(req.body));

// after
logger.warn("payment.declined", {
  requestId: ctx.requestId, orderId: order.id, provider: "card", reason: toDeclineCode(result.reason),
});                                                // allow-listed code only: no card data, no personal data
const config = AppConfig.parse(process.env);        // typed, validated at startup; throws on missing values
```

## Review checklist

- [ ] New logs are structured, levelled and carry a correlation ID.
- [ ] No secrets or personal data reach logs, metrics or traces.
- [ ] New configuration is read from the environment and validated at startup.
- [ ] New flags have an owner and a removal date.

## Relations

- [`error-handling/`](../error-handling/README.md) · [`secure-coding/`](../secure-coding/README.md) · [`07-judgment/incident-response.md`](../../07-judgment/incident-response.md) · [`07-judgment/test-environments.md`](../../07-judgment/test-environments.md).

## Sources

| Source | Checked |
|--------|---------|
| OWASP Logging Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | 2026-11-30 |
| Twelve-Factor App, store config in the environment — https://12factor.net/config | 2026-11-30 |
