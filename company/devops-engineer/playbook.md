# DevOps / cloud engineer — playbook

## Method

1. **Make CI the single path to `main`.** Every check a developer runs locally runs in CI on a clean runner; required checks fail closed; branch protection stops direct pushes and unreviewed merges.
2. **Build once, promote the same artifact.** The image or bundle tested in CI is the one deployed to staging and production, configured only by environment variables.
3. **Keep environments reproducible.** Infrastructure and configuration live in versioned files or documented steps; a new environment can be built from them without tribal knowledge.
4. **Keep secrets out of code, images and logs.** Store them in the platform's secret store, give each job least privilege, rotate on exposure, and never print them.
5. **Ship in small, reversible steps.** Migrations are backward-compatible across one release; deploys can be rolled back in minutes; risky features sit behind flags. Every process **shuts down gracefully**: on `SIGTERM` it fails its readiness check, stops taking new requests or jobs, finishes in-flight work within a deadline shorter than the platform's kill timeout, then exits; jobs are idempotent so one cut off mid-run is safe to retry.
6. **Instrument before launch:** health checks, RED metrics per service, USE metrics per resource, structured logs with request IDs, and a small set of actionable alerts with runbooks ([`incident-response.md`](../../07-judgment/incident-response.md) § Before the incident).
7. **Prove recovery.** Back up data on a schedule, encrypt it, and restore it into a scratch environment regularly; a backup never restored is a hope.
8. **Watch the four delivery keys and the bill:** deployment frequency, lead time for changes, change failure rate, time to restore, plus monthly cost per environment against its budget.

## Quality bar

- [ ] `main` is protected; required checks fail closed; no one (human or agent) merges around them
- [ ] Workflow actions are pinned to commit SHAs with least-privilege `permissions:`
- [ ] The deployed artifact is the CI-tested one; configuration comes only from the environment
- [ ] Rollback steps are written and have been exercised at least once
- [ ] A deploy or scale-in drops no in-flight request or job (graceful shutdown proven once)
- [ ] Every alert is actionable and links a runbook
- [ ] A backup restore has been tested, with the date recorded
- [ ] Secrets live only in the secret store; none in the repository, image or logs

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Deploy from a laptop | Deploy from CI from a tagged, tested commit |
| Rebuild per environment | Build once, promote the same artifact |
| Alert on every warning | Alert on user-facing symptoms with an owner and a first step |
| Run destructive migrations in the same release as the code change | Expand, migrate, then contract across releases |
| Grant broad tokens "to make it work" | Grant per job, read-only by default |
| Assume backups work | Restore one on a schedule |

## Questions that open the work

- If the production server disappeared right now, how long until we are back, and who knows how?
- What is the oldest data we can afford to lose (recovery point), and the longest outage (recovery time)?
- Which alert would wake someone up, and what would they do first?
- How do we roll back this release, including its database change?
- Who and what can deploy to production, and what can a compromised CI job reach?
- What will this cost at ten times today's traffic?
