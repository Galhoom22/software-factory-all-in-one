#!/bin/sh
# Copy to: <backend-repo>/docker/scan-image.sh   (CI job `docker-image` runs it on the runner, after the build)
# usage: docker save app:ci | sh docker/scan-image.sh     (needs gitleaks on PATH)
# Docker 25 or newer has to save the image: https://docs.docker.com/engine/release-notes/25.0/ (checked 2026-12-25).
# Whoever can pull an image can read all of it. This looks where smoke-image.sh, which runs inside as the runtime user,
# cannot: into every layer, with the files that a later one deletes, into the home folder of root, and into the variables
# and build arguments. The libraries of the operating system and installed packages are left out: they bring public
# certificates and examples of their own. A false alarm of the scanner ends with "gitleaks:allow" on its line, in the code
# where a review sees it.
set -eu

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/image" "$work/parts"
tar -xf - -C "$work/image"

layers=0
for blob in "$work"/image/blobs/sha256/*; do
  part="$work/parts/$(basename "$blob")"
  gzip -cdf "$blob" > "$part" # -f passes on what is not compressed
  if [ "$(head -c 1 "$part" | tr -d '\0')" = "{" ]; then # the settings of the image: variables, arguments, commands
    mv "$part" "$part.json"
    continue
  fi
  # A layer that cannot be opened (another compression) must not count as clean.
  tar -tf - < "$part" > "$part.names" 2> /dev/null || { echo "scan-image: a layer cannot be read: $(basename "$blob")" >&2; exit 1; }
  mv "$part" "$part.tar"
  layers=$((layers + 1))
done
[ "$layers" -gt 0 ] || { echo "scan-image: no layer found; is this what \"docker save\" writes?" >&2; exit 1; }

system='(usr/)?lib[^/]*/|usr/(local/)?include/|usr/src/php\.tar\.xz(!|$)|var/cache/apk/'
packages='([^/!]+/)*(vendor|node_modules)/'

# By name, because a short password has nothing that a scanner could recognise. The same names as in smoke-image.sh.
files='\.env|\.env\.[^/!]*|auth\.json|\.npmrc|\.netrc|\.pgpass|\.git-credentials|[^/!]*\.(p8|p12|pfx|ppk|jks|keystore)|id_(rsa|dsa|ecdsa|ed25519)'
secrets=$(cat "$work"/parts/*.names | sed 's|^\./||' \
  | grep -Ei "(^|/)($files|[^/]*\.(pem|key))$" \
  | grep -Ev "(^|/)\.env\.example$|^$packages|^($system).*\.(pem|key)$|^(etc/(pki|ssl[^/]*)|usr/share|usr/local/(lib|share))/.*\.pem$" | sort -u || true)
if [ -n "$secrets" ]; then
  echo "scan-image: these are in a layer of the image, even if a later one deletes them: $secrets" >&2
  exit 1
fi

# Variables and build arguments by name as well, for the same reason, and an address with a password in it. The commands
# of a RUN are left to the scanner. Only the name is shown.
name='[A-Z0-9_]*(TOKEN|SECRET|PASSWORD|PASSWD|PASSPHRASE|CREDENTIALS?|(API|ACCESS|PRIVATE|SECRET|SIGNING|ENCRYPTION|APP|LICENSE)_?KEY|SECRET_KEY_BASE)'
variables=$(cat "$work"/parts/*.json | sed -E 's@"/bin/sh -c #\(nop\) +@"@g; s/\\\\//g; s/\\"//g; s# /[a-z/]*sh [^"]*"#"#g' \
  | grep -oiE "\"$name=[^\"]|\"((ENV|ARG) ([^\"]* )?|(RUN )?\|[0-9]+ ([^\"]* )?)?($name=[^\" ]|[A-Z0-9_]+=[a-z][a-z0-9+.-]*://[^/:@\" ]*:[^/@\" ]+@)" \
  | sed -E 's/^"?(.* )?([A-Za-z0-9_]+)=.*$/\2/' | sort -u || true)
if [ -n "$variables" ]; then
  echo "scan-image: these variables or build arguments hold a value that everyone who pulls the image can read: $variables" >&2
  exit 1
fi

# By content. GPG_KEYS is how the official PHP and Python images name the public keys of their releases.
cat > "$work/gitleaks.toml" << EOF
[extend]
useDefault = true
[[allowlists]]
paths = ['''^[^!]*!(\./)?($system|$packages)''']
# The same names inside an archive, at any depth. A key in text form is known by its content there.
[[rules]]
id = "secret-file"
description = "A file that holds secrets by its name"
path = '''(?i)^[^!]*![^!]*!(.*[/!])?($files)$'''
[[rules.allowlists]]
paths = ['''(^|[/!])(\.env\.example$|(vendor|node_modules)/)''']
[[allowlists]]
regexTarget = "match"
regexes = ['''GPG_KEYS?=[0-9A-F ]+''']
EOF
rm "$work"/parts/*.names
# A layer is an archive itself, so 5 looks into archives of a layer down to the fourth inside another.
gitleaks dir "$work/parts" --config "$work/gitleaks.toml" --max-archive-depth 5 --redact --verbose --no-banner --no-color --log-level warn 2> "$work/log" || {
  cat "$work/log" >&2
  echo "scan-image: the image holds what looks like a secret (above). Give it to the container when it starts, or to the build with \"RUN --mount=type=secret\", and replace it: whoever pulled the image has it" >&2
  exit 1
}
# Of an archive that lies deeper gitleaks only warns. It says nothing of one that is damaged or has a password.
deeper=$(grep 'exceeds max archive depth' "$work/log" | sed 's/^[^!]*!//' | grep -Ev "^(\./)?($system|$packages)" || true)
if [ -n "$deeper" ]; then
  echo "scan-image: archives inside archives, too deep to look into; leave them out of the image: $deeper" >&2
  exit 1
fi

echo "scan-image: ok: no secret in $layers layers, the variables and the build arguments"
