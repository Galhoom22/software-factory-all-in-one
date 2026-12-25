# Backend Docker — {{PRODUCT}}

Owner: BE. See `docs/DOCKER.md`.

- Compose: database (+ extensions), mail catcher, API, queue worker.
- Pin database and runtime to SRS §2.
- Production stays on the accepted host unless DECISIONS change.
- Host / Herd: `DB_HOST=127.0.0.1` in `.env`. Compose `api` / `queue`: `DB_HOST=<postgres-service>` via Compose `environment:` (not by editing the host `.env` for Docker).
- PHP extensions: every locked `ext-*` requirement (check `composer.lock`, including transitive packages) must be available in the image. Install only what is missing, with the right method: bundled ones via `docker-php-ext-install`, PECL ones (for example `redis`) via `pecl install` + `docker-php-ext-enable`; some are already enabled in the official image, but not the same ones in each: `php -m` shows `mbstring` in `php:8.5-cli-bookworm` and not in `php:8.6-cli-alpine` (checked 2026-12-25). The image smoke runs `composer check-platform-reqs --no-dev` as the final check and refuses a polyfill in place of an extension, which Composer accepts, so a missing one fails CI, not a teammate's build. Rules: [`../DOCKER.md`](../DOCKER.md) § Rules.
- If the API uses Laravel `artisan serve` in the container, set Compose `command` (and image `CMD`) to include `--no-reload` so Compose env reaches HTTP workers. Symptom of the miss: CLI DB OK, HTTP `Connection refused` to `127.0.0.1:5432`. See [`../learning-from-mistakes/laravel-serve-strips-compose-env.md`](../learning-from-mistakes/laravel-serve-strips-compose-env.md).
