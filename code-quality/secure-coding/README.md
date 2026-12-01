# Secure coding

| | |
|--|--|
| **Topic** | Secure coding |
| **Intent** | Validated input, encoded output, parameterised queries, least privilege and no secrets in code. |

Open when [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) names this pack for the change. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Principle

Treat every input from outside the trust boundary (users, files, other services, AI output, webhooks) as hostile until validated. Keep data and code apart: parameterise queries and commands, encode output for its context. Check authorisation on the server for every action and every object. Grant the least privilege, keep secrets out of code and logs, and use the framework's security features instead of hand-made ones.

## Why it matters

Injection, broken access control and leaked secrets remain the most common causes of breaches. A single missing check on one endpoint exposes every customer.

## Best practices

1. **Validate by allow-list** — types, lengths, ranges, formats and allowed values with a schema at the boundary; bound sizes.
2. **Parameterised queries and safe APIs** — never build SQL, shell commands or file paths from strings with user input.
3. **Context-aware output encoding** — the template engine's auto-escaping for HTML; safe serialisers for JSON; no raw HTML from users.
4. **Authorise every object** — check ownership or tenant on each read and write, not only at the route ("can this user act on this record?").
5. **Framework security first** — built-in authentication, CSRF protection, password hashing, session handling and crypto libraries; never home-made crypto.
6. **Secrets in a secret store or environment**, rotated, never committed or logged.
7. **Least privilege** — database users, cloud roles, API tokens and service accounts limited to what they need.
8. **Dependencies audited** — lockfile, vulnerability scanning in CI, prompt updates for critical issues.
9. **Treat AI output as untrusted input** — validate before it reaches a query, a command, a file or another user.

## Common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| String-built SQL or shell commands | Injection | Parameters and safe APIs |
| Authorisation only in the UI or route | Insecure direct object references | Object-level checks on the server |
| Secrets in code, config files in git, or logs | Credential theft | Secret store; scanning in CI |
| Rendering user HTML or markdown unsanitised | Cross-site scripting | Escape or sanitise with a maintained library |
| Mass assignment of request bodies | Users set fields they should not | Explicit allow-list of writable fields |
| Custom crypto or password hashing | Weak protection | The platform's vetted primitives |
| Detailed errors to clients | Information disclosure | Safe error contract; details in logs |

## Example

```ts
// before
const rows = await db.query(`SELECT * FROM invoices WHERE id = ${req.params.id}`);
res.json(rows[0]);

// after
const id = InvoiceId.parse(req.params.id);                        // validate
const invoice = await invoices.findForTenant(id, req.user.tenantId); // parameterised, tenant scope
if (!invoice || !canRead(req.user, invoice)) throw new NotFoundError(); // object-level check; same response for missing and forbidden
res.json(toInvoiceResponse(invoice));                             // allow-listed fields only
```

## Review checklist

- [ ] All external input validated at the boundary with bounds.
- [ ] No string-built queries, commands or paths.
- [ ] Object-level authorisation on every read and write.
- [ ] No secrets or personal data in code, commits or logs.

## Relations

- [`07-judgment/threat-modeling.md`](../../07-judgment/threat-modeling.md) · [`error-handling/`](../error-handling/README.md) · [`logging-and-configuration/`](../logging-and-configuration/README.md) · [`07-judgment/ai-engineering.md`](../../07-judgment/ai-engineering.md).

## Sources

| Source | Checked |
|--------|---------|
| OWASP Top 10 Proactive Controls — https://owasp.org/www-project-proactive-controls/ | 2026-11-30 |
| OWASP Logging Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | 2026-11-30 |
