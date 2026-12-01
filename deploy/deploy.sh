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
  # systemctl 返回 active 时 Node 可能尚未监听端口，等待健康检查通过。
  for attempt in {1..30}; do
    if curl --fail --silent http://127.0.0.1:3003/api/health; then
      break
    fi
    if [[ "$attempt" -eq 30 ]]; then
      echo "health check failed after 30 seconds" >&2
      sudo /usr/bin/systemctl status flipfile --no-pager >&2 || true
      exit 1
    fi
    sleep 1
  done
  echo
  echo "$(date -Is) deployment finished: $(git rev-parse --short HEAD)"
} >>"$LOG_FILE" 2>&1
