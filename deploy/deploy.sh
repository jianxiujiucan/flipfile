#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR=/opt/flipfile/app
LOCK_FILE=/opt/flipfile/deploy.lock
LOG_FILE=/opt/flipfile/deploy.log

exec 9>"$LOCK_FILE"
flock -n 9 || {
  echo "$(date -Is) another deployment is already running" >>"$LOG_FILE"
  exit 0
}

{
  echo "$(date -Is) deployment started"
  cd "$APP_DIR"
  git fetch --prune origin master
  git reset --hard origin/master
  git clean -fd -e .env

  npm --prefix client ci
  npm --prefix server ci
  VITE_BASE_PATH=/flipfile/ npm --prefix client run build
  npm --prefix server run build

  sudo /usr/bin/systemctl restart flipfile
  sudo /usr/bin/systemctl is-active --quiet flipfile
  curl --fail --silent --show-error http://127.0.0.1:3003/api/health
  echo
  echo "$(date -Is) deployment finished: $(git rev-parse --short HEAD)"
} >>"$LOG_FILE" 2>&1
