#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

usage() {
  echo "Usage: $0 [--reset]"
  echo "  Copies this checkout to the minipc and (re)starts everything there."
  echo "  --reset  wipe all databases (players, scores) on the minipc first"
}

RESET=0
for arg in "$@"; do
  case "$arg" in
    --reset) RESET=1 ;;
    -h|--help) usage; exit 0 ;;
    *) usage; exit 1 ;;
  esac
done

ENV_FILE=.env
touch "$ENV_FILE"

get_env() { grep -E "^$1=" "$ENV_FILE" | tail -n1 | cut -d= -f2- || true; }
set_env() {
  if grep -qE "^$1=" "$ENV_FILE"; then
    sed -i.bak "s|^$1=.*|$1=$2|" "$ENV_FILE" && rm -f "$ENV_FILE.bak"
  else
    echo "$1=$2" >> "$ENV_FILE"
  fi
}

MINIPC_IP="$(get_env MINIPC_IP)"
MINIPC_IP="${MINIPC_IP:-10.42.42.42}"
MINIPC_USER="$(get_env MINIPC_USER)"
MINIPC_USER="${MINIPC_USER:-wouter}"
MINIPC_DIR="$(get_env MINIPC_DIR)"
MINIPC_DIR="${MINIPC_DIR:-sql-training}"

target() { if [ -n "$MINIPC_USER" ]; then echo "$MINIPC_USER@$MINIPC_IP"; else echo "$MINIPC_IP"; fi; }

while ! ssh -o BatchMode=yes -o ConnectTimeout=5 "$(target)" true 2>/dev/null; do
  echo "Cannot ssh into $(target)"
  read -r -p "Minipc IP (empty to abort): " NEW_IP
  [ -n "$NEW_IP" ] || exit 1
  MINIPC_IP="$NEW_IP"
done
set_env MINIPC_IP "$MINIPC_IP"

if [ "$RESET" = 1 ]; then
  read -r -p "Wipe ALL data on $(target) (scores, players)? [y/N] " answer
  [ "$answer" = "y" ] || [ "$answer" = "Y" ] || { echo "Aborted"; exit 1; }
fi

EVENT_EXPORTS=""
for var in THEME EVENT_NAME EVENT_YEAR EVENT_DATE EVENT_VENUE; do
  val="$(get_env "$var")"
  val="${val#\"}"; val="${val%\"}"
  [ -n "$val" ] && EVENT_EXPORTS+="export $var=$(printf %q "$val"); "
done

echo "Copying files to $(target):$MINIPC_DIR"
ssh "$(target)" "mkdir -p '$MINIPC_DIR' && find '$MINIPC_DIR' -mindepth 1 -maxdepth 1 ! -name .env -exec rm -rf {} +"
tar czf - \
  --exclude=./.git \
  --exclude=node_modules \
  --exclude=./.env \
  --exclude='*.pptx' \
  --exclude=./design \
  --exclude=dist \
  . | ssh "$(target)" "tar xzf - -C '$MINIPC_DIR'"

ssh "$(target)" bash -s -- "$MINIPC_DIR" "$RESET" "$EVENT_EXPORTS" <<'REMOTE'
set -euo pipefail
cd "$1"
RESET="$2"
eval "$3"

command -v docker >/dev/null || { echo "docker is not installed on the minipc" >&2; exit 1; }

if [ ! -f .env ]; then
  rand() { head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
  printf 'API_KEY=%s\nHTTP_PORT=80\n' "$(rand)" > .env
  chmod 600 .env
  echo "Created .env with fresh secrets on the minipc"
fi

if [ "$RESET" = 1 ]; then
  docker compose down -v
fi

docker compose up -d --build --remove-orphans
docker compose up -d --force-recreate --no-deps proxy
docker image prune -f >/dev/null

set -a; . ./.env; set +a
PORT="${HTTP_PORT:-80}"

echo -n "Waiting for the site"
UP=0
for _ in $(seq 1 90); do
  if curl -fs -o /dev/null "http://localhost:$PORT/" && curl -fs -o /dev/null "http://localhost:$PORT/api/"; then
    UP=1
    echo " up"
    break
  fi
  echo -n "."
  sleep 2
done
[ "$UP" = 1 ] || echo " not responding after 3 minutes, check: docker compose logs"

# initdb scripts only run on an empty volume
docker compose exec -T postgres psql -U admin -d world -v ON_ERROR_STOP=1 -q -f /docker-entrypoint-initdb.d/04-hardening.sql
docker compose exec -T -e POSTGRES_USER=admin postgres /docker-entrypoint-initdb.d/05-shadow.sh

docker compose ps
REMOTE

API_KEY="$(ssh "$(target)" "grep -E '^API_KEY=' '$MINIPC_DIR/.env' | cut -d= -f2-")"

B=$'\e[1m' G=$'\e[1;33m' D=$'\e[2m' X=$'\e[0m'
[ -t 1 ] || B= G= D= X=
URL="http://$MINIPC_IP"

cat <<SUMMARY

${G}  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${X}
${G}    SQL Showdown${X}  ${D}on $(target)${X}
${G}  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${X}

    ${B}Game${X}           $URL/   ${D}players: http://sql.lan/${X}
    ${B}Admin${X}          $URL/admin
    ${B}API key${X}        $API_KEY
    ${B}Slides${X}         $URL/slides/
    ${B}API${X}            $URL/api/

    ${B}Start over${X}     ./deploy.sh --reset        ${D}wipes players and scores${X}
    ${B}Reopen lobby${X}   admin page → mode "init"   ${D}keeps players and scores${X}

SUMMARY
