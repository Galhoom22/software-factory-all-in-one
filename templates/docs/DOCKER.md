# Docker — {{PRODUCT}}

> Planning only. Copy FE/BE docker skeletons into **implementation** repositories. Do not invent a second production host here unless DECISIONS says so.

| Field | Value |
|-------|-------|
| Related | `docs/frontend/DOCKER.md`, `docs/backend/DOCKER.md`, `docs/DEPLOYMENT.md` |

## Decision

- **Local:** Docker Compose for shared services (database, mail catcher, optional app processes).
- **Production:** keep the chosen hosting path (often managed VPS / PaaS) unless a decision moves production onto containers.

## Rules

- No secrets in images or Compose files. A file that a later step deletes, an `ARG`, an `ENV`, a `LABEL` and a password in `CMD` stay readable in the image: give a build its secret with [`RUN --mount=type=secret`](https://docs.docker.com/build/building/secrets/) and the application when it starts. CI looks into every layer (template: `software-factory-all-in-one/templates/implementation/docker/scan-image.sh`).
- Pin runtime images to the SRS version lines.
- Fictional data only in local volumes.
- Backend owns the data-plane Compose; frontend points at it.
- **Two audiences for DB host:** host PHP / Herd uses `DB_HOST=127.0.0.1` in the mounted `.env`; Compose services set `DB_HOST` to the database **service name** in `environment:` (do not `env_file:` the host `.env` into those services — it fights overrides). Document both; never “fix” Docker by rewriting the host file to the Compose hostname.
- **Laravel API in Compose:** run `php artisan serve … --no-reload` (Compose `command:` and/or image `CMD`). Default `serve` clears Compose env for the PHP child so the mounted `.env` wins and HTTP talks to `127.0.0.1` inside the container. Details: [`learning-from-mistakes/laravel-serve-strips-compose-env.md`](learning-from-mistakes/laravel-serve-strips-compose-env.md).
- **Do not interpolate app secrets in Compose when the service mounts the app `.env`** (`APP_KEY: ${APP_KEY}`): Compose reads `.env` next to the compose file (or the shell), so the value is often blank, and a blank real env var beats the mounted `.env`. Let the app read the key from the mounted `.env`. A service with no mounted `.env` needs another key source before you drop the mapping.
- **Ignore file name follows the Dockerfile:** with `-f docker/Dockerfile` and a parent context, only a root `.dockerignore` or `docker/Dockerfile.dockerignore` is read; a plain `docker/.dockerignore` is silently ignored and `COPY . .` bakes the host `.env` (secrets), tests and host dependencies into the image.
- **The image mirrors the lockfile.** Every dependency that needs a language extension or system binary (sockets, a headless browser, fonts) lands in the Dockerfile in the same PR. CI that installs the runtime with a setup action never sees this; CI must **build the image and smoke it** (template job `docker-image` in `software-factory-all-in-one/templates/implementation/github-actions/backend-ci.yml`).
- **Bind mounts hide image dependencies:** mounting the repo over the app dir hides the image's installed packages (missing on a teammate's host, or caching dev-only providers). Put the dependency and framework-cache dirs on anonymous volumes and bring the stack up with `-V` (`--renew-anon-volumes`) after a rebuild. Without the flag, `up` takes the packages over from the previous container ([Compose reference](https://docs.docker.com/reference/cli/docker/compose/up/), checked 2026-12-22), and new code runs on them without a sign. A written step is not enough: the build puts a copy of the lock file among the packages, so the copy stays with them in the volume, and the entrypoint refuses to start the application when the mounted code has another one (template: `software-factory-all-in-one/templates/implementation/docker/entrypoint.sh`). Rebuild **every** service that has its own `build:` (API and worker): rebuilding only one leaves the other running new code on old dependencies.
- **Non-root runtime users need a writable home** when the app launches a browser or similar tool (crash reporters, profiles). Create and chown it in the image.
- **Non-root containers over a bind mount cannot write host-owned files on native Linux** (UID mismatch): run one-off writers of host files (key generation) with `--user root`, and document making writable dirs (logs, sessions) writable. Docker Desktop hides this, so test the documented steps on Linux or say they are unverified there.
- After recreate, smoke a **DB-backed HTTP** route (not only `docker exec … artisan config:show`). Details: [`learning-from-mistakes/docker-image-drift-from-lockfile.md`](learning-from-mistakes/docker-image-drift-from-lockfile.md).

## Checklist

- [ ] Both developers can start the local stack from the implementation repos
- [ ] Production deploy docs still match the accepted hosting decision
- [ ] Compose API process keeps service-name DB host under HTTP (Laravel: `--no-reload` or equivalent)
- [ ] CI builds the image and its smoke proves: no `.env`/tests/dev dependencies inside, every locked platform requirement present (PHP: `composer check-platform-reqs --no-dev`, and no polyfill in place of an extension), and the riskiest runtime binary works as the runtime user
- [ ] CI scans every layer, the variables, the build arguments, the labels and the start command of the image for secrets (`docker/scan-image.sh`)
- [ ] When Compose mounts the code: the application refuses to start on packages from another lock file. The image smoke proves the check itself; each Compose service that runs the application must also keep the image's entrypoint, so try one start of each on an old package volume
- [ ] A teammate with no host runtime can follow the documented commands from a clean clone
