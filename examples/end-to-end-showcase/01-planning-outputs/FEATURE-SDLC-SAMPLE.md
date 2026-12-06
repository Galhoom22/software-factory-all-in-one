# Feature SDLC sample — Invite teammate (showcase)

Follows [`04-FEATURE_SDLC.md`](../../../04-FEATURE_SDLC.md). Lives in an **implementation** repo as `docs/features/…` in a real product; shown here as the planning→build bridge.

## 1. Identity

| Field | Value |
|-------|-------|
| Feature | Invite teammate to workspace |
| Actor | Workspace Admin (Owner/Admin roles) |
| Planning refs | Actor-loop items 9–11; API invite resources |
| Repos | `northwind-desk-frontend`, `northwind-desk-backend` (fictional names) |

## 2. Profile selection

| Field | Value |
|-------|-------|
| Profile | **Standard** (default) |
| Justification | Cross-cutting FE/BE, email side-effect, RBAC — not first payment webhook |
| Critical risks | Invite token leak; privilege escalation; cross-tenant invite |
| Safeguards | Signed single-use tokens; role allow-list; workspace membership check |
| Reassessment trigger | If invites grant Owner by default → raise to Comprehensive |

## 3. Requirements (acceptance)

**As an** Owner or Admin **I want to** invite a person by email **so that** they can join my workspace with Agent or Admin role.

1. Given I am Owner/Admin, when I submit a valid email + role Agent|Admin, then an invite is created and a mail is queued.
2. Given the invite token is valid and unused, when the invitee accepts while signed in **as the invited email** (account must own that address, or a documented Owner-approved transfer flow), then a membership row exists and the token is consumed. A different signed-in account must fail closed (403/409) — cover with a cross-account accept test.
3. Given I am Agent, when I open invite UI or `POST /invites`, then I receive 403 and see the forbidden state.
4. Given email belongs to an existing member, when I invite again, then the API returns a clear conflict — no duplicate membership.
5. Tokens expire (e.g. 7 days); expired accept returns a recoverable error screen.

## 4. Design notes

- UI: Invite form on Members page; pending invites list; resend/revoke.
- API: `POST /workspaces/{id}/invites`, `POST /invites/{token}/accept`, `DELETE /invites/{id}`.
- Mail: transactional template; no marketing copy in invite body.
- Idempotency: resend rotates token; revoke deletes pending row.

## 5. Failure analysis (excerpt)

| Failure | Control | Verification |
|---------|---------|--------------|
| Token in server logs | Redact tokens in logs | Log review / lint rule |
| Cross-tenant accept | Token bound to `workspace_id` | Dual-tenant test |
| Mail provider down | Queue + retry; user-visible “queued” | Failure injection test |

## 6. Verification plan

| Requirement | Method | Evidence (sample) |
|-------------|--------|-------------------|
| AC1 create invite | API feature test | `InviteTest::test_admin_can_invite` |
| AC2 accept + identity bind | API + FE e2e; cross-account accept fails | CI run URL (fictional) `#1234` |
| AC3 forbidden | API + UI state | `InviteTest::test_agent_forbidden` |
| AC4 conflict | API | `InviteTest::test_duplicate_member` |
| AC5 expiry | API time-travel / frozen clock | `InviteTest::test_expired_token` |

## 7. Definition of Done (feature)

- [ ] ACs above green in CI on the feature branch and on `main` after merge.
- [ ] Human code-review bar + independent AI review when configured ([`08-IMPLEMENTATION-DAY.md`](../../../08-IMPLEMENTATION-DAY.md)).
- [ ] No secrets or real emails in fixtures — use `alex@example.test`.
- [ ] SECURITY every-page checklist for Members / Invite screens.
- [ ] Planning tracker item closed with links to PR + CI — not “LGTM” alone.

## 8. Out of scope for this feature

- SAML/SSO provisioning.
- Bulk CSV invite.
- End Client invites (Actor 2).
