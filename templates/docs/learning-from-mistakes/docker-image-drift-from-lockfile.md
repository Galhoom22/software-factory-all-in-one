# Local Docker image drifted from the lockfile (and baked the host `.env`)

**Date:** YYYY-MM-DD · **Area:** Docker Compose / CI · **Context:** a teammate's first full-stack run after pulling `main`

## Symptom

`docker compose -f docker/compose.yaml up --build` failed at `composer install`: a newly added package (a headless-browser client) required `ext-sockets`, which the image lacked. CI had been green for days.

## Root cause

1. The feature PR added the dependency to `composer.lock` but not its extension, browser binary or fonts to `docker/Dockerfile`.
2. CI installed PHP with a setup action (sockets on by default) and a browser with another action. It never built the image, so nothing compared the image to the lockfile.
3. Found while fixing it: with `-f docker/Dockerfile` and a parent build context, `docker/.dockerignore` is **not read** (only a root `.dockerignore` or `docker/Dockerfile.dockerignore`). `COPY . .` had baked the host `.env` (secrets), `tests/` and host `vendor/` into the image.
4. The runtime user (`www-data`) had no writable home, so the browser's crash reporter could not start.
5. Compose set `APP_KEY: ${APP_KEY}`, interpolated from a `.env` next to the compose file (absent → blank), and the blank real env var beat the mounted `.env`. The repo bind mount also hid the image's `vendor/` (missing on a frontend dev's host, or caching dev-only providers).

## Resolution

- Dockerfile: the extension, the browser and fonts, the browser path env, a writable home for the runtime user.
- Renamed the ignore file to `docker/Dockerfile.dockerignore`.
- Compose: no app-secret interpolation; anonymous volumes for `vendor/` and the framework cache; documented `up -d --build -V`.
- CI job `docker-image`: build the image, then `docker/smoke-image.sh`.

## Lesson

A dependency that needs a language extension or system binary is only done when the image has it, and only CI building the image proves that. Test the ignore file and the runtime user as part of the same smoke.

## Prevention

- `software-factory-all-in-one/templates/implementation/github-actions/backend-ci.yml` job `docker-image` (build + smoke).
- `docker/smoke-image.sh` (from `software-factory-all-in-one/templates/implementation/docker/smoke-image.sh`) fails on: `/app/.env`, `tests/` or dev dependencies inside the image; `composer check-platform-reqs --no-dev`; an extension that only a polyfill stands in for, which that command accepts; the browser not rendering as the runtime user.
- `docker/scan-image.sh` (from `software-factory-all-in-one/templates/implementation/docker/scan-image.sh`) fails on a secret in any layer, also one that a later layer deletes, and in the variables and build arguments, which the smoke inside the container cannot see.
- `docker/entrypoint.sh` (from `software-factory-all-in-one/templates/implementation/docker/entrypoint.sh`) refuses to start the application on packages from another lock file, because a later upgrade left out the documented `-V`. The smoke proves the refusal.
- Only the product knows its riskiest executable, so the template's `smoke-image.sh` stops until `probe=` names the command that tries it, or says `none`. Its last line tells which checks ran.
- [`../DOCKER.md`](../DOCKER.md) § Rules + Checklist.

## Automated verification

The `docker-image` CI job builds the image and runs `docker/smoke-image.sh`, which exits non-zero on each failure listed under Prevention; make `docker-image` a required status check in the branch rule so a drifting image cannot merge. The browser check is the exception the product must finish: the template leaves it commented out, so the job covers every Prevention failure only after the product implements that check for its own runtime binary.
