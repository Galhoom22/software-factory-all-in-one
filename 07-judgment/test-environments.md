# Judgment — test and staging servers (free or throwaway hosts)

Use this before you stand up a server for integration testing or staging, especially on a free tier. The expensive mistakes here are all discovered late: a host that cannot run the stack, sign-in that works on `localhost` and fails on the server, a certificate that never arrives, or a database port left open to the internet. Settle each one here first.

**When this applies:** choosing a host for a test, integration or staging environment; putting an app behind HTTPS on a new machine; connecting a frontend to an API that runs somewhere other than the developer's machine. Production hosting is a product decision recorded in the product's `docs/DEPLOYMENT.md` and `DECISIONS`; this guide never overrides it.

**Pairs with:** [`09-CI-CD.md`](../09-CI-CD.md) (Phase B starts once a host is up) · product `docs/DEPLOYMENT.md` and `docs/DOCKER.md` · [`threat-modeling.md`](threat-modeling.md) · [`verification-engineering.md`](verification-engineering.md).

---

## 1. Choose the host from the stack's needs

List what the stack must run **before** comparing hosts: every long-running process (web, queue worker, scheduler), the database and the extensions it needs, the heaviest binary and its memory (a headless browser for PDF export is often the biggest), persistent storage, and the CPU architecture the images support.

Then check each candidate's free tier **on its official page, the same day**; free terms change several times a year, and blog posts lag. A candidate is out if it fails any row:

| Disqualifier | Why it breaks a test environment |
|--------------|----------------------------------|
| Sleeps when idle | Queue workers and schedulers stop; the first request after a pause takes a minute and looks like a bug |
| No free background worker | Queued jobs (mail, exports, AI calls) never run |
| Database expires or is deleted after a fixed period | Test data and migrations vanish mid-integration |
| Less memory than the heaviest process needs | Crashes that only happen on the server |
| Trial only (hours or days) | Not an environment; a demo |

A free **virtual machine** that runs the product's own Compose stack usually beats a free platform-as-a-service for a multi-process stack: same images as local, every process stays up. The price is that you own the firewall, TLS, updates and the provider's limits (idle reclamation, capacity errors, card verification at signup). State those limits to the owner before signup, not after.

**Provider notes (checked 2026-11-29; re-check on the official page before relying on them):**

| Provider | What its free offer really is |
|----------|-------------------------------|
| Oracle Cloud Infrastructure | Always Free ARM compute (currently 2 OCPU / 12 GB in total) in the home region only; idle VMs may be reclaimed (§ 6). |
| Google Cloud | One always-free `e2-micro` VM a month, only in three US regions, with 30 GB of standard disk: small, and far from non-US users. Cloud Run's free monthly allowance fits stateless HTTP, but under its default request-based billing the CPU is cut off once a response is sent, so a queue worker or other background work stalls; workers need instance-based billing, which is billed differently. |
| AWS | Accounts created since 15 July 2025 get up to USD 200 of credits, part of them only for finished tasks, and a free plan that ends after six months or when the credits are used up, whichever comes first ([AWS](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html), checked 2026-12-25): a **trial**, not an always-free host, and one that can stop on any day. Every public IPv4 address is billed by the hour, idle Elastic IPs included (§ 6). |
| Framework-native platforms | Managed hosts built for one framework (for example Laravel Cloud for Laravel) remove the server work entirely; judge them in the stack's [`technologies/`](../technologies/README.md) pack (Laravel: [`technologies/laravel/best-practices.md`](../technologies/laravel/best-practices.md) § 9). |

Record the choice and its limits in the product's `docs/DEPLOYMENT.md`. Test environments hold **fictional data only** and no real payment, AI or OAuth secrets.

## 2. Provision the machine

Choices made in the signup and create-instance wizards are hard to undo; settle them deliberately.

- **Account type:** an individual or personal account unless the business needs company invoicing. A company account can ask for registration documents and stall signup.
- **Home region:** many providers pin free-tier compute to the home region and never let you change it. Pick the region closest to the team and to the product's planned production region, and check that it offers the free shape.
- **MFA:** use a standard TOTP authenticator (any app that reads `otpauth://` QR codes), not a vendor-only app, and store the recovery codes with the owner.
- **OS image:** the standard LTS image of a mainstream distribution, not a "minimal" variant that strips tools the bring-up needs. Match the image to the shape's CPU (an `aarch64` image for an ARM shape).
- **Out of capacity:** free ARM shapes are often exhausted in one availability domain. Retry in another (`AD-1`, `AD-2`, `AD-3`), or later; do not change region for it.
- **Network:** the instance sits in a **public** subnet whose route table sends `0.0.0.0/0` to an **internet gateway**, and its network interface really has a public IPv4. Some wizards leave the public-IP toggle off until the network exists, so verify it on the instance page. Know the address type: on major providers an **ephemeral** public IP survives a stop but is deleted when the instance is terminated, while a **reserved** one lives until you delete it. Reserve one when DNS or allow-lists must not change.

### Prove the CPU architecture

Free VMs are often ARM64 (`aarch64`). For each image in the stack, confirm a `linux/arm64` variant is published (databases with extensions, mail catchers and language runtimes included). Install browsers and other binaries from the distribution's packages when the vendor ships only an amd64 `.deb`. Build on the target machine, or build multi-arch (`docker buildx build --platform linux/amd64,linux/arm64`) when one image must serve both, and treat the first build plus a smoke of the riskiest binary as the proof; "it should work" is not evidence.

## 3. A name and a certificate

- ACME certificates need a hostname (or an IP certificate, below). Free "IP inside the hostname" DNS services that are **not** on the [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat) share one weekly certificate rate limit across every user of the service, so issuance fails unpredictably. Prefer a dynamic-DNS provider that **is** on the list (each name gets its own quota) or a domain the product owns. Check the list file itself; do not trust a blog post.
- Let's Encrypt issues short-lived IP-address certificates (general availability since January 2026), but the ACME client must request the short-lived profile. Verify your proxy supports it before planning around it.
- Use a reverse proxy with automatic HTTPS on the host, keep the app's own ports bound to `127.0.0.1`, and send `X-Robots-Tag: noindex` from any non-production host.

## 4. Decide the browser auth topology before deploying

Cookie-based SPA authentication (for example Laravel Sanctum) has rules that `localhost` hides, because `localhost:3000` and `localhost:8000` are the same site:

- **The SPA and the API must share a registrable domain.** When the SPA reads the CSRF cookie with `document.cookie`, it can only read cookies of its own domain, so a frontend running on a developer's machine **cannot** sign in to a remote API.
- **Simplest test topology: one origin.** The proxy routes the API's path prefixes (for example `/api/*`, the CSRF-cookie route, the health route) to the API and everything else to the frontend. Cookies stay host-only, no CORS is needed, and the frontend's API base URL is the same origin. Check that no frontend route collides with an API prefix first. When the frontend runs on a hosting platform's shared domain (for example `*.vercel.app` or `*.netlify.app`, both public suffixes, so no cookie can span them and the API), get the same one-origin shape from the platform's rewrites: the frontend host proxies the API prefixes to the test API, and the API lists the platform hostname as a stateful domain. CORS settings alone never fix this.
- **Split subdomains (the usual production shape)** need all of: explicit CORS with credentials allowed and the frontend origin **named** (framework defaults often send `*` with credentials off, which browsers reject for credentialed requests), a session cookie domain set to the shared parent, `Secure` cookies, and the frontend host in the stateful-domains list.
- Behind a proxy or CDN, configure trusted proxies so the app knows the request arrived over HTTPS.

Find these before the first integration day: an integration that works locally proves nothing about cookies across hosts.

## 5. Bring-up checklist

1. **SSH key permissions on the operator's machine.** OpenSSH refuses a private key others can read (`UNPROTECTED PRIVATE KEY FILE`, then `Permission denied (publickey)`). On Linux or macOS run `chmod 400 id_ed25519.key`. On Windows, remove inherited access and grant only the current user:

   ```powershell
   icacls .\id_ed25519.key /inheritance:r
   icacls .\id_ed25519.key /grant:r "$($env:USERNAME):(R)"
   ```

   Then connect with `ssh -i .\id_ed25519.key ubuntu@203.0.113.10`.
2. **Two firewalls.** Open the ports in the cloud's network rules (security list or network security group) **and** in the operating system's firewall. Some cloud images ship `iptables` rules that `REJECT` everything but SSH even when the cloud rules allow 80 and 443. Insert the accept rule ahead of the reject and persist it (`iptables-persistent`); do not stack a second firewall tool on top of the image's rules.
3. **Container engine from the official repository,** your user in the `docker` group (`sudo usermod -aG docker "$USER"`), then log in again.
4. **Private repositories: a per-repository, read-only deploy key** first. If that is not possible, a fine-grained token limited to one repository, read-only and with an expiry date. Never a classic or admin token, and never a token inside a remote URL or committed file.
5. **Never edit the local Compose file for the server.** Layer a server-only override that is not committed: staging environment values, a random database password in a `0600` env file, ports bound to `127.0.0.1` or not published. Compose **appends** port lists across files, so a plain override adds ports instead of replacing them; use `!override` (replace) or `!reset []` (remove). Prove the result with `docker compose config` before starting anything.
6. **Real environment variables beat the `.env` file** in most frameworks' dotenv loaders, so keep only the app key in the server's `.env` and put environment values in the override.
7. **Grant the container's user access with ACLs,** never world-writable permissions.
8. **Migrate, then seed reference data only.** No default users with well-known passwords on a public host; register fictional accounts through the product.
9. **Smoke every process before calling it up:** health endpoint, worker log, database extensions, and the heaviest binary actually doing its job (render one PDF).
10. **Development mail catchers stay on `127.0.0.1`;** reach them through an SSH tunnel.
11. **Write the update procedure** (pull, rebuild with renewed dependency volumes, migrate) into the product's `docs/DEPLOYMENT.md`.
12. **A tunnel on a developer's machine** (a test backend reached through a tunnelling client): endpoint protection can block the client and move it to quarantine as a potentially unwanted application, which happened to a tunnelling client in a first-hand integration run. Install the client from its vendor, check its signature, and put the owner's step for a wrongly blocked file (one narrow exclusion for that file, per the antivirus vendor's documentation) in the runbook. Never disable the antivirus, and never let an agent change its settings. Source: Microsoft Learn, [Detect and block potentially unwanted applications](https://learn.microsoft.com/en-us/defender-endpoint/detect-block-potentially-unwanted-apps-microsoft-defender-antivirus) (checked 2026-12-14).

## 6. Operate the cloud account and host safely

A test host is still a public machine on an account that can spend money. Each item below is the providers' own recommendation, with the names used by Oracle Cloud Infrastructure (OCI), Google Cloud (GCP) and AWS; Azure has the same concepts.

| Area | Do | Why |
|------|----|-----|
| **Identity** | Never work as the account's root or tenancy administrator day to day, and never create access keys for it. Give root MFA (AWS allows several devices; register more than one). Do daily work as a named, least-privilege user (AWS: an administrative user in IAM Identity Center with temporary credentials), MFA for every human, and as few administrators as possible. | A leaked daily credential should not own the whole account. |
| **Machine identity** | Pipelines and workloads get **short-lived federated credentials**, not stored keys: GitHub Actions OIDC to an AWS IAM role or to GCP Workload Identity Federation, with the trust limited to one repository and branch, and one dedicated identity per pipeline. Don't hand broad roles to default identities (GCP: no Editor role, don't rely on the default compute service account). Workflow side: [`ci-hardening.md`](ci-hardening.md). | A long-lived key in a CI secret is the most common way cloud accounts leak. |
| **Organisation** | Put each environment's resources in its own container (an OCI *compartment*, an AWS account, a GCP project, an Azure resource group), for example a sandbox for tests. | Policies, budgets and clean-up then apply to one environment, not everything. |
| **Cost guard** | Create a budget with alerts on actual **and** forecast spend at a low threshold, even on a free tier. Alerts only notify: OCI evaluates them once a day, and GCP states that an alerts-only budget does not cap spending. For a hard stop, use the provider's enforcement where it exists (AWS budget actions can apply a deny policy or stop EC2 instances; GCP spend caps pause supported services), knowing that GCP's scripted "disable billing" shuts down every service in the project, free tier included. | Free-tier mistakes (a paid shape, an extra volume, a load balancer, an idle public IP) surface as a bill a month later. |
| **Public IPv4** | Release addresses you don't use. AWS bills every public IPv4 address hourly (USD 0.005 at the time of writing), idle Elastic IPs included; its free tier covers only in-use addresses. | Idle addresses are a silent recurring cost. |
| **Instance metadata** | Allow metadata service **v2 only** once nothing on the instance uses v1. AWS can make it the account-wide default per region for new instances. | v1 is the classic path for stealing instance credentials through server-side request forgery. |
| **Network rules** | Start from closed. GCP's `default` network ships rules that allow SSH, RDP and ICMP from `0.0.0.0/0`; delete them or use a custom-mode network. Prefer per-instance rule groups (OCI network security groups, AWS security groups) over subnet-wide lists where the provider recommends them. | A default network is a convenience for demos, not a security posture. |
| **SSH exposure** | Do not leave port 22 open to `0.0.0.0/0`. Use the provider's identity-checked access path: AWS Systems Manager Session Manager (no inbound port, no bastion, no SSH keys; sessions logged), GCP Identity-Aware Proxy TCP forwarding (allow port 22 only from `35.235.240.0/20`), or OCI Bastion (time-limited sessions from allow-listed IPs, free). Otherwise allow only the operators' addresses. Keys only, never passwords. | Port 22 open to the internet is scanned within minutes. |
| **Secrets** | On managed platforms, keep secrets in the provider's secret manager and grant read access to the one runtime identity that needs them; GCP recommends Secret Manager over plain environment variables for Cloud Run and, if injected as variables, pinning a version instead of `latest`. On a single VM, a `0600` env file outside the repository is the floor. | Secrets in plain configuration end up in logs, screenshots and support tickets. |
| **Backups** | Assign a backup policy to the boot volume (or put data on a separate volume with its own policy) and dump the database to object storage. Policy backups expire; manual ones are kept until deleted. Restore once to prove it. | A free VM can be reclaimed or broken; an untested backup is a hope. |
| **Patching** | Schedule OS security updates (the distribution's automatic security updates or the provider's patch service, such as OCI OS Management Hub) with a reboot window, and rebuild images when base images change. | Providers recommend applying updates periodically; a forgotten test box becomes the weakest host you own. |
| **Limits** | Read the service limits and note each one's scope (per availability domain, region or account) before "out of capacity" or "limit exceeded" stops a bring-up. On OCI Always Free, a VM counts as idle and may be reclaimed when, over 7 days, its 95th-percentile CPU, its network use and (ARM shapes) its memory use all stay under 20%. | Plan for the limit instead of discovering it. |

## Day workflow hook

When a day's must-finish includes standing up or changing a test host: run § 1 and § 4 at planning time, § 5 during the work, § 6 before the host is shared with anyone, and report each smoke result as evidence. A host that is up but unsmoked is not done.

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| Pick the most popular free tier, then discover it sleeps and has no worker | List the stack's processes and memory first (§ 1) |
| Open 80 and 443 in the cloud console only, then debug the app for an hour | Open them in the OS firewall too, and test from outside before blaming the app (§ 5 step 2) |
| Accept the wizard's default region, or switch region on "out of capacity" | Choose the home region on purpose; retry another availability domain (§ 2) |
| Reuse the local Compose file with its `0.0.0.0` ports on a public host | Server-only override with `!override` / `!reset` and `127.0.0.1` bindings |
| Point a local frontend at a remote cookie-auth API and debug "CORS" for a day | One origin for the test, or shared-parent subdomains with credentialed CORS |
| A free shared wildcard-DNS name for HTTPS | A name on the Public Suffix List, or the product's own domain |
| Run the default seeder on a public test host | Seed reference data only |
| A classic or admin token in the server's git config | Read-only deploy key per repository (or a fine-grained, one-repository, read-only, expiring token) |
| Do everything as the cloud account's administrator | A named least-privilege user with MFA; administrators kept few (§ 6) |
| "It's the free tier, nothing can cost money" | A budget with alerts at a low threshold (§ 6) |

## Sources (checked 2026-11-30)

- Laravel 13 — [Sanctum SPA authentication](https://laravel.com/docs/13.x/sanctum) (shared top-level domain, `supports_credentials`, session cookie domain, `XSRF-TOKEN`).
- Docker — [Compose merge rules](https://docs.docker.com/reference/compose-file/merge/) (port lists append; `!reset`, `!override`) · [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
- Let's Encrypt — [Rate limits](https://letsencrypt.org/docs/rate-limits/) (per registered domain, via the Public Suffix List) · [Short-lived and IP certificates GA](https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability).
- [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat) · [Caddy install](https://caddyserver.com/docs/install).
- Oracle Cloud Infrastructure documentation ([home](https://docs.oracle.com/en-us/iaas/Content/home.htm)): [tenancy administrators and compartments](https://docs.oracle.com/en-us/iaas/Content/Security/Reference/iam_security_topic-IAM_Tenancy_and_Compartments.htm) · [securing compute](https://docs.oracle.com/en-us/iaas/Content/Security/Reference/compute_security.htm) (least privilege, IMDSv2, updates) · [budgets](https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/budgetsoverview.htm) · [instance metadata](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/gettingmetadata.htm) · [security rules: NSGs vs security lists](https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/securityrules.htm) · [Bastion](https://docs.oracle.com/en-us/iaas/Content/Bastion/Concepts/bastionoverview.htm) · [public IPs](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/managingpublicIPs.htm) · [volume backup policies](https://docs.oracle.com/en-us/iaas/Content/Block/Tasks/schedulingvolumebackups.htm) · [OS Management Hub updates](https://docs.oracle.com/en-us/iaas/osmh/doc/updates.htm) · [service limits](https://docs.oracle.com/en-us/iaas/Content/General/Concepts/servicelimits.htm) · [Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
- Google Cloud documentation: [free features](https://docs.cloud.google.com/free/docs/free-cloud-features) · [Cloud Run billing settings](https://docs.cloud.google.com/run/docs/configuring/billing-settings) · [budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets) · [disable billing with notifications](https://docs.cloud.google.com/billing/docs/how-to/disable-billing-with-notifications) · [spend caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps) · [service accounts](https://docs.cloud.google.com/iam/docs/best-practices-service-accounts) · [Workload Identity Federation with pipelines](https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines) · [IAP TCP forwarding](https://docs.cloud.google.com/iap/docs/using-tcp-forwarding) · [SSH network access](https://docs.cloud.google.com/compute/docs/connect/ssh-best-practices/network-access) · [VPC firewall rules](https://docs.cloud.google.com/firewall/docs/firewalls) · [Cloud Run secrets](https://docs.cloud.google.com/run/docs/configuring/services/secrets).
- AWS documentation: [root user best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html) · [IAM security best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) · [OIDC role for GitHub](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html) · [Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html) · [IMDS defaults for new instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html) · [Elastic IP addresses](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html) · [VPC pricing (public IPv4)](https://aws.amazon.com/vpc/pricing/) · [budget actions](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-controls.html) · [EBS pricing (free-tier credits)](https://aws.amazon.com/ebs/pricing/).
