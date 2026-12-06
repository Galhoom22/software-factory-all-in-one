# My project requirements — Northwind Desk

Fictional sample for the Software Factory end-to-end showcase. Not a real product. Copy the *shape* into your own `my-project-requirements.md`; replace every fact.

## Working title

Northwind Desk

## One-sentence vision

A multi-tenant B2B helpdesk where a workspace admin runs the queue and paying client users open and track tickets — with hosted subscriptions, not invented payment rails.

## Problem

Small agencies lose ticket history across email threads. Clients cannot see status without pinging a human. Admins cannot enforce seat limits or roles without a spreadsheet.

## Who it is for

- **Actor 1 (now): Workspace Admin** — creates the workspace, invites staff, configures brands/queues, manages billing seats, sees all tickets for that tenant.
- **Actor 2 (later): End Client** — opens tickets, replies, sees status for tickets they own. Waits until Actor 1 is finished end to end (actor loop — no MVP stubs for Admin).

## Markets and languages

- Launch market: United States (pilot), then one Gulf market if compliance clears.
- UI languages: English first; Arabic RTL planned after Actor 1 is live (do not stub Admin screens for “later locale”).

## Core flow (as I imagine it today)

1. Admin signs up / signs in.
2. Creates a workspace (tenant) and picks a plan.
3. Invites teammates; assigns Admin / Agent roles.
4. Configures at least one queue and notification defaults.
5. Creates or receives tickets; assigns; resolves; closes.
6. Manages subscription (upgrade seats, download invoice PDF from the host).
7. Exports tenant data; deletes account when leaving.

## Must-have features (Actor 1 — Workspace Admin)

- Email/password auth; optional Google OAuth only if cheap and privacy-reviewed.
- Workspace create; tenant isolation (no cross-tenant ticket reads).
- Roles: Owner, Admin, Agent (RBAC on every API and screen).
- Ticket list/detail: create, assign, status changes, internal notes vs client-visible replies.
- Seat-aware subscription via a hosted checkout provider (no card data on our servers).
- Account settings, sign-out, data export, account/workspace delete.
- Empty, loading, error, and forbidden states for every Admin screen.
- Audit log of role changes and billing events (tenant-scoped).

## Nice-to-have / later (not Actor 1)

- End Client portal (Actor 2).
- Mobile apps.
- SLA timers and automation rules.
- Marketplace of canned reply packs.

## Constraints and preferences

- Stack hint only: Next.js frontend + Laravel API — agent must still advise from [`07-judgment/stack-selection.md`](../../../07-judgment/stack-selection.md) and pin in product `DECISIONS.md`.
- Hosted checkout only; no raw card PAN storage.
- No real personal data in prototypes or fixtures — fictional names only.
- Private implementation repos; planning repo private.
- Actor loop: finish Workspace Admin completely before starting End Client.

## Out of scope for now

- On-prem install.
- White-label reseller program.
- Telephony / call-center CTI.
- Selling marketplace templates to strangers.

## Open questions / unknowns

- Exact list prices (record assumptions; do not invent competitor prices as fact).
- Whether SSO (SAML) is needed for pilot — recommended default: no for Actor 1.
- Data residency: recommended default US region for pilot.

## Anything else

Keep planning docs English. I maintain only this requirements file; the agent builds the rest of the planning repository from the factory. Prove Done with evidence, not vibes.
