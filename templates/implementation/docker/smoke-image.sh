#!/bin/sh
# Copy to: <backend-repo>/docker/smoke-image.sh   (CI job `docker-image` runs it inside the built image)
# Checks the image, not the CI runner: no dev files and none of the files that hold secrets by their name (scan-image.sh
# beside it looks into the layers, the variables and the contents), every locked platform
# requirement present, the riskiest runtime program (probe, below) working as the runtime user,
# and no start on packages from another lock file. The last line says which of these ran.
set -eu

# The command that tries the program most likely to be missing or broken in the image, run as the image's
# runtime user: probe="php docker/smoke-pdf.php" for a headless browser that makes PDF files.
# An image without such a program says so: probe=none
probe=

APP_DIR="${APP_DIR:-/app}"

# A Dockerfile-specific ignore file (docker/Dockerfile.dockerignore) must keep these out.
for leaked in .git tests vendor/phpunit node_modules; do
  if [ -e "$APP_DIR/$leaked" ]; then
    echo "smoke-image: $APP_DIR/$leaked must not be in the image" >&2
    exit 1
  fi
done
# The packages in vendor/ bring public certificates and examples of their own.
secrets=$(find "$APP_DIR" -path "$APP_DIR/vendor" -prune -o \( -iname .env -o -iname '.env.*' ! -name .env.example -o -iname auth.json -o -iname .npmrc -o -iname .netrc -o -iname .pgpass -o -iname .git-credentials \
  -o -iname '*.pem' -o -iname '*.key' -o -iname '*.p8' -o -iname '*.p12' -o -iname '*.pfx' -o -iname '*.ppk' -o -iname '*.jks' -o -iname '*.keystore' -o -iname id_rsa -o -iname id_dsa -o -iname id_ecdsa -o -iname id_ed25519 \) -print)
if [ -n "$secrets" ]; then
  echo "smoke-image: these must not be in the image: $secrets" >&2
  exit 1
fi

# PHP: fails on any ext-* the lockfile needs (including transitive packages). Swap for your stack's equivalent.
requirements=$(composer check-platform-reqs --no-dev --no-interaction) || { echo "$requirements"; exit 1; }
echo "$requirements"
# Composer is content with a polyfill, which brings only some functions of an extension: the application fails at the first other one.
for extension in $(echo "$requirements" | sed -n 's/^ext-\([^ ]*\) .*provided by.*/\1/p'); do
  # shellcheck disable=SC2016 # $argv belongs to PHP
  php -r 'exit(extension_loaded($argv[1]) ? 0 : 1);' "$extension" || { echo "smoke-image: the extension $extension is missing; a package only imitates a part of it. Install it in the Dockerfile" >&2; exit 1; }
done

case "$probe" in
  "") echo "smoke-image: set probe= at the top of docker/smoke-image.sh to the command that tries your riskiest program, or to none" >&2; exit 1 ;;
  none) tried="no program to try (probe=none)" ;;
  *) sh -c "$probe" || { echo "smoke-image: \"$probe\" failed" >&2; exit 1; }
    tried="\"$probe\" works" ;;
esac

# entrypoint.sh starts the application on the image's own packages and on no others.
# Delete this part only when no Compose service mounts the code over the image.
entrypoint=/usr/local/bin/entrypoint.sh
sh "$entrypoint" php artisan --version
refuses_packages() {
  for command in "php artisan" "php-fpm -v" "php -v" "sh -c true" "composer run smoke" "composer --no-interaction run smoke"; do
    # Both count: a refusal that only prints its message and then starts is none.
    # shellcheck disable=SC2086 # each word is one argument
    if said=$(sh "$entrypoint" $command 2>&1); then refused=no; else refused=yes; fi
    case "$refused $said" in
      "yes "*"not installed from this composer.lock"*) ;;
      *) echo "smoke-image: \"$command\" started on packages $1" >&2; exit 1 ;;
    esac
  done
  # The way out must stay open: these repair the packages.
  sh "$entrypoint" composer --version > /dev/null
}
cd "$(mktemp -d)"
mkdir vendor
touch artisan
cp "$APP_DIR/composer.lock" .
refuses_packages "of unknown origin"
echo '{}' > vendor/installed-from.lock
refuses_packages "from another composer.lock"

echo "smoke-image: ok: no .env, key or dev files in $APP_DIR, platform requirements met, $tried, no start on foreign packages"
