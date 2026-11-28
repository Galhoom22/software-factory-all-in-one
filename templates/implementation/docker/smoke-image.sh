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

echo "smoke-image: ok"
