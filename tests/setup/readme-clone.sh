#!/usr/bin/env bash
# Follows "Como rodar" of README.md in a new clone of HEAD, and looks for the sample courts in the API and in the app.
# The commands are the ones of the README, run as they are written. Only the environment differs: ports, Docker project
# and the origin of the clone, so it runs beside the development environment and touches nothing of it.
set -euo pipefail

MAX_COMMANDS=5
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
WORK=$(mktemp -d "${TMPDIR:-/tmp}/quadrativa-readme.XXXXXX")
LOG=$WORK/dev.log
DEV_PID=

export COMPOSE_PROJECT_NAME="quadrativa-readme-$$"
export POSTGRES_PORT=15632 API_PORT=18380 WEB_PORT=15473
export DATABASE_URL="postgres://quadrativa:quadrativa@localhost:$POSTGRES_PORT/quadrativa"
export VITE_API_URL="http://localhost:$API_PORT" CORS_ORIGINS="http://localhost:$WEB_PORT"

fail() {
  echo "✗ $1" >&2
  exit 1
}

# The process and everything it started, children first. pnpm does not pass a signal on to its script.
tree() {
  local child
  for child in $(pgrep -P "$1" || true); do tree "$child"; done
  echo "$1"
}

cleanup() {
  local status=$?
  trap - EXIT INT TERM
  set +e
  if [ -n "$DEV_PID" ]; then
    kill $(tree "$DEV_PID") 2>/dev/null
    wait "$DEV_PID" 2>/dev/null
  fi
  if [ "$status" -ne 0 ] && [ -s "$LOG" ]; then tail -n 30 "$LOG" >&2; fi
  if [ -f "$ROOT/docker-compose.yml" ]; then
    docker compose --file "$ROOT/docker-compose.yml" down --volumes --timeout 1 >/dev/null 2>&1
  fi
  rm -rf "$WORK"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# The first bash block of the section, one command per line.
COMMANDS=$(git -C "$ROOT" show HEAD:README.md |
  awk '/^## /{section = $0 == "## Como rodar"} /^```/{if (inside) exit; inside = section && $0 == "```bash"; next} inside && NF')
COUNT=$(printf '%s' "$COMMANDS" | grep -c '' || true)
[ "$COUNT" -gt 0 ] || fail "nenhum comando em \"Como rodar\" do README.md"
[ "$COUNT" -le "$MAX_COMMANDS" ] || fail "$COUNT comandos no README.md; o limite é $MAX_COMMANDS"
case $COMMANDS in *'&&'* | *';'* | *'|'*) fail "cada linha do README.md leva um comando só" ;; esac

# `git clone <address of the README>` brings the local HEAD, which may not have been pushed.
URL=$(printf '%s\n' "$COMMANDS" | awk '$1 == "git" && $2 == "clone" {print $3}')
[ -n "$URL" ] || fail "o README.md não começa por git clone"
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0="url.$ROOT.insteadOf" GIT_CONFIG_VALUE_0="$URL"

cd "$WORK"
STEP=0
while IFS= read -r COMMAND <&3; do
  STEP=$((STEP + 1))
  echo "[$STEP/$COUNT] $COMMAND"
  if [ "$STEP" -lt "$COUNT" ]; then
    eval "$COMMAND" >"$LOG" 2>&1 </dev/null || fail "o comando falhou: $COMMAND"
  else
    # The last one keeps running: it is the app.
    eval "$COMMAND" >"$LOG" 2>&1 </dev/null &
    DEV_PID=$!
  fi
done 3<<<"$COMMANDS"
[ "$(git rev-parse HEAD)" = "$(git -C "$ROOT" rev-parse HEAD)" ] || fail "o clone não está no HEAD"

for _ in $(seq 60); do
  kill -0 "$DEV_PID" 2>/dev/null || fail "o último comando terminou sozinho"
  if curl -fs "$VITE_API_URL/health" >/dev/null 2>&1 && curl -fs "$CORS_ORIGINS" >/dev/null 2>&1; then break; fi
  sleep 0.5
done

# The clone has Playwright installed, and the browser is the one `pnpm check` already uses.
node --input-type=module <<'JS'
import { chromium, expect } from '@playwright/test';

const { VITE_API_URL: api, CORS_ORIGINS: web } = process.env;
const get = async (path) => (await (await fetch(`${api}${path}`)).json()).data;
const [pilot] = await get('/cities');
const courts = await get(`/cities/${pilot.id}/courts`);
expect(courts).toHaveLength(5);

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(web);
  const cards = page.getByRole('list', { name: 'Quadras' }).getByRole('listitem');
  await expect(cards).toHaveCount(courts.length, { timeout: 20_000 });
  for (const [index, { name }] of courts.entries()) await expect(cards.nth(index)).toContainText(name);
} finally {
  await browser.close();
}
console.log(`✓ ${courts.length} quadras de ${pilot.name} na API e no app`);
JS
echo "✓ FND-05.9 do clone ao app em $COUNT comandos"
