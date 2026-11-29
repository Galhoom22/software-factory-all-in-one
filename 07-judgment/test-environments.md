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
- **Simplest test topology: one origin.** The proxy routes the API's path prefixes (for example `/api/*`, the CSRF-cookie route, the health route) to the API and everything else to the frontend. Cookies stay host-only, no CORS is needed, and the frontend's API base URL is the same origin. Check that no frontend route collides with an API prefix first.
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

## 6. Operate the cloud account and host safely

A test host is still a public machine on an account that can spend money. Each item below is a provider's own recommendation; the names are from Oracle Cloud Infrastructure (OCI), and every major provider has the equivalent.

| Area | Do | Why |
|------|----|-----|
| **Identity** | Never work as the account's root or tenancy administrator day to day. Create a named user in a group with least-privilege policies, turn on MFA for every human user, and keep the administrator group as small as possible. | A leaked daily credential should not own the whole account. |
| **Organisation** | Put each environment's resources in its own container (an OCI *compartment*, an AWS account, a GCP project, an Azure resource group), for example a sandbox for tests. | Policies, budgets and clean-up then apply to one environment, not everything. |
| **Cost guard** | Create a budget with alerts on actual **and** forecast spend at a low threshold, even on a free tier. OCI evaluates budget alerts once every 24 hours, so a budget is a tripwire, not a hard stop. | Free-tier mistakes (a paid shape, an extra volume, a load balancer) surface as a bill a month later. |
| **Instance metadata** | Allow metadata service **v2 only** once nothing on the instance uses v1. | v1 is the classic path for stealing instance credentials through server-side request forgery. |
| **Network rules** | Prefer per-instance rule groups (OCI network security groups) over subnet-wide security lists where the provider recommends them. | Rules follow the instance, and the subnet stays closed by default. |
| **SSH exposure** | Our recommendation: do not leave port 22 open to `0.0.0.0/0`. Allow only the operators' addresses, or use the provider's bastion or session service (OCI Bastion gives time-limited SSH sessions from allow-listed IPs and is free). Keys only, never passwords. | Port 22 open to the internet is scanned within minutes. |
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

## Sources (checked 2026-11-29)

- Laravel 13 — [Sanctum SPA authentication](https://laravel.com/docs/13.x/sanctum) (shared top-level domain, `supports_credentials`, session cookie domain, `XSRF-TOKEN`).
- Docker — [Compose merge rules](https://docs.docker.com/reference/compose-file/merge/) (port lists append; `!reset`, `!override`) · [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
- Let's Encrypt — [Rate limits](https://letsencrypt.org/docs/rate-limits/) (per registered domain, via the Public Suffix List) · [Short-lived and IP certificates GA](https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability).
- [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat) · [Caddy install](https://caddyserver.com/docs/install).
- Oracle Cloud Infrastructure documentation ([home](https://docs.oracle.com/en-us/iaas/Content/home.htm)): [tenancy administrators and compartments](https://docs.oracle.com/en-us/iaas/Content/Security/Reference/iam_security_topic-IAM_Tenancy_and_Compartments.htm) · [securing compute](https://docs.oracle.com/en-us/iaas/Content/Security/Reference/compute_security.htm) (least privilege, IMDSv2, updates) · [budgets](https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/budgetsoverview.htm) · [instance metadata](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/gettingmetadata.htm) · [security rules: NSGs vs security lists](https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/securityrules.htm) · [Bastion](https://docs.oracle.com/en-us/iaas/Content/Bastion/Concepts/bastionoverview.htm) · [public IPs](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/managingpublicIPs.htm) · [volume backup policies](https://docs.oracle.com/en-us/iaas/Content/Block/Tasks/schedulingvolumebackups.htm) · [OS Management Hub updates](https://docs.oracle.com/en-us/iaas/osmh/doc/updates.htm) · [service limits](https://docs.oracle.com/en-us/iaas/Content/General/Concepts/servicelimits.htm) · [Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
