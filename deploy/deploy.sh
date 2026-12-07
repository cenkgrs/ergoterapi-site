#!/usr/bin/env bash
# Sunucuda GitHub Actions tarafından çalıştırılır:  bash ~/ergoterapi/deploy.sh <imaj:etiket>
# 1) ortak proxy'yi hazırlar  2) veriyi yedekler  3) yeni sürümü açar
# 4) sağlık kontrolü başarısızsa önceki sürüme geri döner.
set -euo pipefail
cd "$(dirname "$0")"
NEW="${1:?imaj etiketi gerekli}"
PROXY="$HOME/proxy"

log() { printf '\n==> %s\n' "$*"; }

docker network inspect web >/dev/null 2>&1 || docker network create web >/dev/null

log "Proxy (Caddy) hazırlanıyor"
mkdir -p "$PROXY/sites"
[ -f "$PROXY/compose.yml" ] || cp proxy/compose.yml "$PROXY/compose.yml"
[ -f "$PROXY/Caddyfile" ] || cp proxy/Caddyfile "$PROXY/Caddyfile"
cp proxy/sites/ergoterapi.caddy "$PROXY/sites/ergoterapi.caddy"
docker compose -f "$PROXY/compose.yml" up -d

log "Yeni imaj indiriliyor: $NEW"
docker pull -q "$NEW"

PREV="$(cat .image 2>/dev/null || true)"

if docker volume inspect ergoterapi_data >/dev/null 2>&1; then
  log "Veri yedekleniyor"
  mkdir -p backups
  docker run --rm --user root --entrypoint tar \
    -v ergoterapi_data:/data:ro -v "$PWD/backups":/b "$NEW" \
    czf "/b/data-$(date +%Y%m%d-%H%M%S).tgz" -C /data .
  ls -1t backups/data-*.tgz | tail -n +21 | xargs -r rm -f --
fi

up() { IMAGE="$1" docker compose up -d --remove-orphans; }
healthy() {
  for _ in $(seq 1 45); do
    if docker exec ergoterapi node -e "fetch('http://127.0.0.1:4321/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}

log "Sürüm açılıyor"
up "$NEW"
if healthy; then
  echo "$NEW" > .image
  docker exec caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || docker restart caddy >/dev/null
  log "Yayında: $NEW"
  # Bu projenin eski imajlarını temizle (mevcut ve bir öncekini tut)
  docker images --format '{{.Repository}}:{{.Tag}}' "${NEW%:*}" | grep -vxF -e "$NEW" -e "${PREV:-yok}" | xargs -r docker rmi >/dev/null 2>&1 || true
  docker image prune -f >/dev/null
else
  docker logs --tail 80 ergoterapi || true
  if [ -n "$PREV" ]; then
    log "Sağlık kontrolü başarısız, önceki sürüme dönülüyor: $PREV"
    up "$PREV"
  fi
  exit 1
fi
