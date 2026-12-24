# Actor-loop plan — Actor 1 Workspace Admin (showcase)

Method: [`02-DELIVERY.md`](../../../02-DELIVERY.md). **There is no MVP delivery mode.** End Client waits. Every Admin screen below ships at production fidelity in `project-ui/` before implementation.

## Why Actor 1 first

Nothing else works until a tenant exists, seats are paid, and staff can triage tickets. End Client tickets have nowhere to land without Admin queues and RBAC.

## Confirmed scope (complete list — not a phase)

Presented once to the owner and confirmed. Count: **20** deliverables.

### Auth and account

1. Sign-up / sign-in / sign-out (email-password).
2. Password reset request + confirm.
3. Session expiry and re-auth messaging.
4. Account settings (name, email change with verify).
5. Data export request + download when ready.
6. Account delete (with workspace ownership checks).

### Workspace and RBAC

7. Create workspace (first-run empty → success).
8. Workspace switcher (multi-membership).
9. Invite member by email; accept invite.
10. Change role (Owner/Admin/Agent); revoke membership.
11. Forbidden state when role lacks permission.
12. Notification defaults (email on assign / status change) — configure and persist per workspace.

### Tickets and queues

13. Queue list/create/rename.
14. Ticket list (filters: status, assignee, queue) + empty/loading/error.
15. Ticket detail: assign, status, internal note, client-visible reply.
16. Create ticket (Admin-originated).

### Billing

17. Plan / seats overview; start hosted checkout.
18. Return URL success/cancel; webhook-driven seat entitlement (no client trust).
19. Invoice/receipt list (provider-hosted or metadata links only).

### Workspace lifecycle

20. Delete workspace (Owner only; confirm; cascade tenant data per retention rules) — distinct from account delete when the user owns multiple workspaces.

## Prototype rails ([`03-PROTOTYPE.md`](../../../03-PROTOTYPE.md))

| Rule | Applied |
|------|---------|
| Production-faithful UI | Every screen above in `project-ui/` — millimetre-accurate |
| No backend | Mocks shaped like the future API contract |
| No real PII | Fictional names only |
| Bilingual later | English first for Actor 1; RTL pack when locales ship — do not stub Admin |
| States | Empty / loading / error / forbidden on interactive surfaces |

## Acceptance criteria (Actor 1 planning → implement)

- [ ] Tracker contains **all 20** items under Actor 1 — no “phase 2 Admin” epic.
- [ ] `project-ui/` navigable end-to-end for Admin happy path + key failure paths.
- [ ] API contract lists tenant-scoped resources; security checklist run per screen.
- [ ] Hosted checkout + webhook entitlement described; card PAN never in our schema.
- [ ] Actor 1's *implemented* milestone reached **only** with evidence of the design, FE and BE work; its *integration-tested* milestone when the owner has called the test and it passed ([`02-DELIVERY.md`](../../../02-DELIVERY.md) milestones).

## Explicitly not stubbed

| Temptation | Refusal |
|------------|---------|
| “Skip billing UI until later” | Billing screens are in the confirmed list — ship them for Admin |
| “Hard-code one queue” | Queue CRUD is in scope |
| “Agent role later” | RBAC matrix is in scope |
| “Export is nice-to-have” | Data rights are mandatory for PII |

## Next actor (sequenced)

**End Client** starts only when every checkbox above is verified in implementation. Client-visible message visibility was designed so Actor 2 can attach without rewriting Admin.
