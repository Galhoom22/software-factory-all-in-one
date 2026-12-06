# Done evidence — sample closeout (showcase)

Illustrates **Honest Done** for one implementation day on Actor 1, using [`08-IMPLEMENTATION-DAY.md`](../../../08-IMPLEMENTATION-DAY.md) and [`09-CI-CD.md`](../../../09-CI-CD.md). All URLs and SHAs below are **fictional placeholders** — replace with real evidence in a product.

## Day context

| Field | Sample |
|-------|--------|
| Actor | Workspace Admin |
| Must-finish | Invite teammate (see [`../01-planning-outputs/FEATURE-SDLC-SAMPLE.md`](../01-planning-outputs/FEATURE-SDLC-SAMPLE.md)) |
| Repos | backend + frontend (fictional) |
| Profile | Standard |

## Criterion → evidence

| Criterion | Evidence |
|-----------|----------|
| Acceptance tests green | Backend `php artisan test --filter=Invite` exit 0; frontend `vitest` + e2e invite flow pass |
| CI on PR | GitHub Actions run `https://github.com/example/northwind-desk-backend/actions/runs/000000` (replace) — all required checks green |
| Independent review | CodeRabbit/CLI or alternate SF-44 path — no unresolved blocking findings |
| Human code-review bar | Self-review checklist recorded in PR body (readability, pinned framework syntax) |
| Merged to `main` | Merge commit `abcdef0` (replace); `main` CI green run `000001` |
| CD / smoke | Phase A: skip staging deploy honestly if Forge hooks missing — noted in day summary |
| Security page checklist | Members + Invite screens: authz, CSRF/Origin, no secrets in client, fictional fixtures only |
| API readiness | Contract paths match `API_CONTRACT.md`; local HTTP invite create/accept verified |
| Tracker | Story moved Done only after post-merge verification |
| Cross-surface | FE forbidden state matches BE 403 shape |

## Security checklist (excerpt)

- [x] Invite and accept require authentication.
- [x] Role gate: Agent cannot create invites.
- [x] Tokens not logged; not placed in query strings on durable links when avoidable.
- [x] No real personal data in branch under review.
- [x] Tenant scope enforced on revoke/list.

## Edge cases covered

| Case | Result |
|------|--------|
| Duplicate member email | 409 + UI message |
| Expired token | Recoverable error + request new invite |
| Mail provider timeout | Invite row exists; resend available; no silent success |
| Revoke then accept | Accept fails closed |

## What was not claimed

- Business outcome (“NPS up”) — separate from Done.
- Production traffic metrics — not required for feature Done.
- Actor 2 completeness — still sequenced.

## Day summary line (Pareto-ready)

Shipped invite create/accept/revoke with RBAC and dual-tenant tests; CI green on PR and `main`; review clean; CD skipped honestly (Phase A). Next: ticket assign UI wiring against the same tenant scope tests.
