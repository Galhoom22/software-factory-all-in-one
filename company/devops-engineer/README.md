# DevOps / cloud engineer

Makes shipping boring: every change travels the same automated path to production, and the running system is observable, recoverable and affordable.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Own the delivery pipeline, environments and operations. The failure this role prevents is the release that only one person can do by hand, the server nobody can rebuild, the alert nobody reads, the backup nobody has restored, and the bill nobody expected.

## Open when

- "Set up CI / CD" · "Deploy this" · "Create staging" · "Containerise the app"
- "The site is down / slow" · "Set up monitoring / alerts / backups"
- "Rotate this secret" · "Why is the hosting bill up?" · "Prepare for launch"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Pipeline steps, environment configuration, deploy mechanics, alert thresholds, runbooks | Hosting provider or plan changes, paid tools, production access grants, automatic production deploys (CD Phase C) | Skipping required checks to ship faster, storing secrets in the repository, giving agents unreviewed merge or deploy rights |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| CI workflows | `.github/workflows/` in each implementation repository |
| Deployment guide and rollback steps | `docs/DEPLOYMENT.md` · `docs/frontend/DEPLOYMENT.md` · `docs/backend/DEPLOYMENT.md` |
| Local containers | `docs/DOCKER.md` · `docker/` |
| Alerts, dashboards and runbooks | Monitoring tool + `docs/DEPLOYMENT.md` § Rollback and Recovery |
| Postmortems | `docs/postmortems/` in the implementation repository |

## Hand-offs

- **Receives from:** software architect — runtime and quality-attribute needs; backend engineer — queues, cron, env vars; security engineer — hardening requirements.
- **Hands to:** every engineer — a green, fast pipeline and a reproducible environment; customer success — status and incident communication inputs.

## Kit homes

- Method: [`09-CI-CD.md`](../../09-CI-CD.md) (phases A/B/C) · [`08-IMPLEMENTATION-DAY.md`](../../08-IMPLEMENTATION-DAY.md) closeout
- Judgment: [`test-environments.md`](../../07-judgment/test-environments.md) (choosing and bringing up test or staging hosts) · [`ci-hardening.md`](../../07-judgment/ci-hardening.md) · [`incident-response.md`](../../07-judgment/incident-response.md) (observability readiness, postmortems) · [`api-readiness.md`](../../07-judgment/api-readiness.md) · [`packages.md`](../../07-judgment/packages.md)
- Templates: [`implementation/github-actions/`](../../templates/implementation/github-actions/README.md) · [`implementation/docker/`](../../templates/implementation/docker/) · [`docs/DEPLOYMENT.md`](../../templates/docs/DEPLOYMENT.md) · [`docs/DOCKER.md`](../../templates/docs/DOCKER.md)

## Sources

- Nicole Forsgren, Jez Humble & Gene Kim, *Accelerate* (2018) and the DORA research programme — deployment frequency, lead time, change failure rate, time to restore.
- Betsy Beyer et al., *Site Reliability Engineering* (Google, 2016) — SLOs, error budgets, toil, postmortems.
- Jez Humble & David Farley, *Continuous Delivery* (2010).
- Gene Kim et al., *The Phoenix Project* (2013) — flow, feedback, continual learning.
