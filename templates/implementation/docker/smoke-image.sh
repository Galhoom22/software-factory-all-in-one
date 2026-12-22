#!/bin/sh
# Copy to: <backend-repo>/docker/smoke-image.sh   (CI job `docker-image` runs it inside the built image)
# Proves the image, not the CI runner: no baked secrets or dev files, every locked platform
# requirement present, and the riskiest runtime binary working as the runtime user.
set -eu

APP_DIR="${APP_DIR:-/app}"

# A Dockerfile-specific ignore file (docker/Dockerfile.dockerignore) must keep these out.
for leaked in .env tests vendor/phpunit node_modules; do
  if [ -e "$APP_DIR/$leaked" ]; then
    echo "smoke-image: $APP_DIR/$leaked must not be in the image" >&2
    exit 1
  fi
done

# PHP: fails on any ext-* the lockfile needs (including transitive packages). Swap for your stack's equivalent.
composer check-platform-reqs --no-dev --no-interaction

# Riskiest runtime binary, run as the image's runtime user. Example for a headless-browser PDF export:
#   php docker/smoke-pdf.php
# Delete this comment block once your product's check is in place.

# entrypoint.sh starts the application on the image's own packages and on no others.
# Delete this part only when no Compose service mounts the code over the image.
entrypoint=/usr/local/bin/entrypoint.sh
sh "$entrypoint" php artisan --version
refuses_packages() {
  if sh "$entrypoint" php artisan; then
    echo "smoke-image: the application started on packages $1" >&2
    exit 1
  fi
}
cd "$(mktemp -d)"
mkdir vendor
touch artisan
cp "$APP_DIR/composer.lock" .
refuses_packages "of unknown origin"
echo '{}' > vendor/installed-from.lock
refuses_packages "from another composer.lock"

echo "smoke-image: ok"
