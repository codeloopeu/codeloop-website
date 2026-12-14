#!/usr/bin/env bash
# Builds the site in Docker, lints the PHP files and runs the Playwright tests against dist/.
# Usage: e2e/run.sh [playwright test arguments], e.g. e2e/run.sh --update-snapshots
# The report lands in e2e/playwright-report, new or updated baselines in e2e/tests/*-snapshots.
set -euo pipefail

cd "$(dirname "$0")/.."
image=codeloop-e2e
container=codeloop-e2e-run

playwright_version=$(sed -nE 's/.*"@playwright\/test": *"([^"]+)".*/\1/p' e2e/package.json)
docker build --platform linux/amd64 --build-arg PLAYWRIGHT_VERSION="$playwright_version" -f e2e/Dockerfile -t "$image" .

docker rm -f "$container" >/dev/null 2>&1 || true
status=0
docker run --platform linux/amd64 --ipc=host --name "$container" "$image" pnpm exec playwright test "$@" || status=$?

rm -rf e2e/playwright-report e2e/test-results
docker cp "$container:/e2e/playwright-report" e2e/ >/dev/null 2>&1 || true
docker cp "$container:/e2e/test-results" e2e/ >/dev/null 2>&1 || true

tmp=$(mktemp -d)
docker cp "$container:/e2e/tests" "$tmp/" >/dev/null
for dir in "$tmp"/tests/*-snapshots; do
    [ -d "$dir" ] && cp -R "$dir" e2e/tests/
done
rm -rf "$tmp"
docker rm "$container" >/dev/null

exit "$status"
