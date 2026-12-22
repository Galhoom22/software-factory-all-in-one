#!/bin/sh
# Copy to: <backend-repo>/docker/entrypoint.sh   (when a Compose service mounts the code over the image)
# Compose mounts the code, but the packages sit in a volume that outlives a rebuild. New code on old
# packages fails like a bug in the code, so the application refuses to start on them.
#
# In the Dockerfile, right after the packages are installed:
#   RUN cp composer.lock vendor/installed-from.lock
# and in the final stage:
#   COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
#   ENTRYPOINT ["sh", "/usr/local/bin/entrypoint.sh"]
#
# Laravel on the official PHP image. Swap the command, the lock file and the last line for your stack's.
set -eu

if [ "${1:-} ${2:-}" = "php artisan" ] && ! cmp -s composer.lock vendor/installed-from.lock; then
  echo "The packages in vendor/ were not installed from this composer.lock." >&2
  echo "Renew them: run your usual \"docker compose … up -d\" with --build --force-recreate -V added." >&2
  exit 1
fi

exec docker-php-entrypoint "$@"
