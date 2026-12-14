#!/usr/bin/env bash
#
# Build a disposable Statamic site with this checkout installed, serve it on localhost and run the
# proofreading browser test against it. The site, the editor account and its password exist only for
# the run. CI runs this on every pull request (docs/DECISIONS.md).
#
# Needs: PHP, Composer, jq, curl, `composer install` and `npm ci` in this checkout, and the Playwright
# Chromium browser (`npx playwright install chromium`).
#
# Usage: bash scripts/browser-test.sh
#
# Verified on the `ubuntu-24.04` runner. Windows and macOS are not yet measured.

set -euo pipefail

addon=$(pwd)
work=$(mktemp -d)
site="$work/site"
server=''

cleanup() {
    status=$?
    if [ -n "$server" ]; then kill "$server" 2>/dev/null || true; fi
    if [ "$status" -ne 0 ]; then
        echo '--- server output ---'
        tail -n 50 "$work/server.log" 2>/dev/null || true
        echo '--- application log ---'
        tail -n 100 "$site/storage/logs/laravel.log" 2>/dev/null || true
    fi
    rm -rf "$work"
    exit "$status"
}
trap cleanup EXIT

# Stop before building anything if something already answers on the port: the test would send the
# editor's password to it.
port=8000
if curl --silent --output /dev/null "http://127.0.0.1:$port/"; then
    echo "Port $port on 127.0.0.1 is already in use." >&2
    exit 1
fi

# The same statamic/cms release this checkout is locked to, so a new Statamic release cannot change the
# result. The site skeleton and the other packages resolve afresh on each run.
cms=$(jq -r '.["packages"][] | select(.name == "statamic/cms") | .version' composer.lock)
cms=${cms#v}

composer create-project statamic/statamic "$site" --no-install --no-scripts --no-interaction
cd "$site"
composer config repositories.addon path "$addon"
# The advisories the add-on's own composer.json accepts would otherwise block the pinned release
composer config audit.block-insecure false
cp .env.example .env
composer require "statamic/cms:$cms" 'uams-web/aether-proofreading:@dev' --with-all-dependencies --no-interaction --no-progress

php artisan key:generate --no-interaction
php artisan vendor:publish --tag=aether-proofreading --force

# One collection with two Bard fields: the first opted in, the second left at the default
mkdir -p content/collections/proof resources/blueprints/collections/proof
printf 'title: Proof\n' > content/collections/proof.yaml
cat > resources/blueprints/collections/proof/proof.yaml <<'YAML'
title: Proof
tabs:
  main:
    sections:
      -
        fields:
          -
            handle: title
            field:
              type: text
              required: true
          -
            handle: checked
            field:
              type: bard
              aether_proofreading: true
          -
            handle: unchecked
            field:
              type: bard
YAML
cat > content/collections/proof/proof-entry.md <<'MARKDOWN'
---
id: proof-entry
title: 'Proof entry'
---
MARKDOWN

# A throwaway editor whose password is generated for this run
email='editor@example.test'
password=$(php -r 'echo bin2hex(random_bytes(16));')
mkdir -p users
printf 'name: Editor\nsuper: true\npassword: %s\n' "$password" > "users/$email.yaml"
php please stache:clear

PHP_CLI_SERVER_WORKERS=4 php artisan serve --host=127.0.0.1 --port="$port" --no-reload > "$work/server.log" 2>&1 &
server=$!
curl --silent --show-error --fail --retry 30 --retry-delay 1 --retry-connrefused \
    --output /dev/null "http://127.0.0.1:$port/cp/auth/login"

cd "$addon"
PROOFREADING_TEST_ENTRY="http://127.0.0.1:$port/cp/collections/proof/entries/proof-entry" \
PROOFREADING_TEST_EMAIL="$email" \
PROOFREADING_TEST_PASSWORD="$password" \
    npm run test:browser
