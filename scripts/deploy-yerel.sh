#!/usr/bin/env bash
# deploy-yerel.sh — derlemeyi secili isci bilgisayarda yapar (lola-site-derle), sunucuya yalniz hazir ciktiyi gonderir.
#
# Neden (2026-10-01, hepsihal ile ayni kural): vps-guezel sunucusu 1 vCPU / 3.9 GB RAM ve
# 7 canli siteyi tasiyor. Sunucuda next build dakikalarca tam CPU yiyor, build boyunca
# tum siteler yavasliyor. CI'in deploy isi de sunucuda `rm -rf .next && bun run build`
# yapiyordu (build suresince site kapali). Sunucuda derleme artik yasak:
# /etc/vps-guezel-derleme-yasak + scripts/derleme-kilidi.mjs.
#
# Akis:
#   1. origin/main'in commit'i derlenir (calisma agacindaki commit'lenmemis is girmez).
#   2. Her kurulum (gwd, gzl) icin sunucunun .env dosyalari okunur; NEXT_PUBLIC_* derlemeye
#      gomulur ve marka verisi (public/ui, config/brand.generated.json) o kurulumun
#      API'sinden uretilir. Ayni cikti iki siteye GONDERILMEZ. Derlemeler paralel yurur.
#   3. Cikti sunucuda `.next-upload-<sha>` dizinine rsync'lenir.
#   4. Sunucuda yalniz gecis: .next -> .next.prev, upload -> .next, pm2 restart,
#      saglik kontrolu. Basarisizsa .next.prev'e geri doner.
#
# Kullanim (DEPLOY_HOST sunucunun ssh adidir, her cagrida verilir):
#   bash scripts/deploy-yerel.sh                          # frontend, iki kurulum
#   APPS="frontend admin_panel backend" bash scripts/deploy-yerel.sh
#   TREES=gwd bash scripts/deploy-yerel.sh                # yalniz guezelwebdesign.com
#   BUILD_ONLY=1 bash scripts/deploy-yerel.sh             # yalniz derleme, sunucu degismez
#   STAGE_DIR=~/tmp/gwd BUILD_ONLY=1 ... ardindan STAGE_DIR=~/tmp/gwd DEPLOY_ONLY=1 ...  # iki asamali
export LC_ALL=C
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
VPS_ROOT="$(dirname "$REPO")"
HOST="${DEPLOY_HOST:?DEPLOY_HOST gerekli (ssh adi)}"
BASE="${DEPLOY_BASE:-/var/www/vps-guezel}"
APPS="${APPS:-frontend}"
TREES="${TREES:-gwd gzl}"

tree_dir()  { case "$1" in gwd) echo guezelwebdesign ;; gzl) echo gzlteknoloji-site ;; *) echo "bilinmeyen kurulum: $1" >&2; exit 1 ;; esac; }
api_base()  { case "$1" in gwd) echo https://www.guezelwebdesign.com/api/v1 ;; gzl) echo https://gzlteknoloji.com/api/v1 ;; esac; }
pm2_name()  {
  local p; case "$1" in gwd) p=guezelwebdesign ;; gzl) p=gzlteknoloji ;; esac
  case "$2" in frontend) echo "$p-frontend" ;; admin_panel) echo "$p-admin-panel" ;; backend) echo "$p-backend" ;; esac
}
# Bosluklu liste: hepsi 200 donmeli. Blog, harici paket (isomorphic-dompurify) kullanir.
health_url() {
  case "$1:$2" in
    gwd:frontend) echo "http://127.0.0.1:3044/de http://127.0.0.1:3044/de/blog" ;;
    gzl:frontend) echo "http://127.0.0.1:3120/tr http://127.0.0.1:3120/tr/blog" ;;
    # Panel proxy'si yalniz cerezin VARLIGINA bakar (veri tarayicida cekilir): sahte cerezle
    # korumali sayfalarin sunucu render'i sinanir, gercek kimlik bilgisi gerekmez.
    # /auth/login tek basina yetmez — 2026-09'da panel haftalarca 500 verdi.
    gwd:admin_panel) p=3045 ;& gzl:admin_panel) p=${p:-3121}
      echo "http://127.0.0.1:$p/auth/login http://127.0.0.1:$p/admin/dashboard http://127.0.0.1:$p/admin/site-settings http://127.0.0.1:$p/admin/custompage http://127.0.0.1:$p/admin/products" ;;
    # Backend: /health DB'ye gitmez; veritabani sorgulayan acik uclar da 200 donmeli
    # (sema seed'den gelir, yeni kod eksik kolon sorgularsa yalniz o uc 500 verir).
    # URL'de `&` YOK: liste uzak kabukta tirnaksiz acilir.
    gwd:backend) p=8044 ;& gzl:backend) p=${p:-8102}
      echo "http://127.0.0.1:$p/api/v1/health http://127.0.0.1:$p/api/v1/site_settings/site_favicon http://127.0.0.1:$p/api/v1/custom-pages?module_key=blog http://127.0.0.1:$p/api/v1/services?limit=1 http://127.0.0.1:$p/api/v1/projects?limit=1" ;;
  esac
  if [ "$2" = backend ] && [ "${SHARED_CONTENT:-1}" = 1 ]; then
    case "$1" in gwd) echo "http://127.0.0.1:8044/api/v1/content/health" ;; gzl) echo "http://127.0.0.1:8102/api/v1/content/health" ;; esac
  fi
}

DEPLOY_REF="${DEPLOY_REF:-origin/main}"
if [ "$DEPLOY_REF" = origin/main ]; then git -C "$REPO" fetch --quiet origin main; fi
SHA="$(git -C "$REPO" rev-parse --verify "$DEPLOY_REF^{commit}")"
echo "==> [1/4] yayimlanacak: $SHA"
[ -n "${BUILD_ONLY:-}" ] || "$REPO/../../calisma-plani/yayin-kapisi" "${LOLA_ARAC:?LOLA_ARAC gerekli}"
[ -z "${DEPLOY_ONLY:-}" ] || : "${STAGE_DIR:?DEPLOY_ONLY icin STAGE_DIR gerekli}"
if [ -n "${STAGE_DIR:-}" ]; then
  mkdir -p "$STAGE_DIR"; STAGE="$(realpath "$STAGE_DIR")"
  case "$STAGE" in "$HOME"/tmp/?*) ;; *) echo "HATA: STAGE_DIR ~/tmp altinda olmali" >&2; exit 1 ;; esac
else
  STAGE="$(mktemp -d "$HOME/tmp/gwd-yayin.XXXXXX")"
fi
BACKEND_BUILD=
cleanup() {
  if [ -z "${STAGE_DIR:-}" ]; then rm -rf -- "$STAGE"; fi
  if [ -n "$BACKEND_BUILD" ]; then rm -rf -- "$BACKEND_BUILD"; fi
}
trap cleanup EXIT
if [ -z "${DEPLOY_ONLY:-}" ]; then
rm -rf -- "$STAGE/kaynak" "$STAGE/backend" "$STAGE/gwd" "$STAGE/gzl" "$STAGE/source-sha"
mkdir -p "$STAGE/kaynak"
git -C "$REPO" archive "$SHA" | tar -x -C "$STAGE/kaynak"

echo "==> [2/4] derleme (isci bilgisayar)"
build() { # kurulum, uygulama
  local t="$1" app="$2" port=8044 command
  [ "$t" = gzl ] && port=8102
  command="set -e; export UPLOADS_PROXY_ORIGIN=http://127.0.0.1:$port; node ../scripts/runtime-versions.mjs . runtime-versions.json"
  if [ "$app" = frontend ]; then
    # public/ui kuruluma ozeldir ve derlemede uretilir; derlemenin icinde geri gelir, asagida ayrilir.
    command="$command; API_BASE=$(api_base "$t") NEXT_PUBLIC_SHARED_CONTENT=${SHARED_CONTENT:-1} bun run build:deploy; cp -R public/ui .next/uretilen-ui"
  else
    command="$command; bun run build"
  fi
  command="$command; node -p 'require(\"next/package.json\").version' > .next/next-version"
  (cd "$REPO" && YALNIZ_DERLE=1 DERLEME_KOPYASI="$STAGE/$t" \
    lola-site-derle "$HOST" "$BASE/$(tree_dir "$t")" "$SHA" "$app/.next" .next-yeni --kapali "$port" -- "$command")
}
if [[ " $APPS " == *" backend "* ]]; then
  # Paketleme hafiftir ve monorepo'daki ortak paketin kaynagini ister: burada, bir kez yapilir, iki kuruluma da gider.
  # Bagimliliklar pakete girmez; surumleri asagida sunucuda denetlenir.
  BACKEND_BUILD="$(mktemp -d "$VPS_ROOT/.build-gwd.XXXXXX")"
  git clone -q --shared --no-checkout "$REPO" "$BACKEND_BUILD"
  git -C "$BACKEND_BUILD" checkout -q --detach "$SHA"
  (cd "$BACKEND_BUILD/backend" && bun run build:immutable)
  mkdir -p "$STAGE/backend"; mv "$BACKEND_BUILD/backend/dist" "$STAGE/backend/dist"
  [ -s "$STAGE/backend/dist/index.js" ] || { echo "HATA: backend ciktisi eksik" >&2; exit 1; }
  grep -q "$SHA" "$STAGE/backend/dist/content-build.json" || { echo "HATA: backend paketinde surum kaydi yok" >&2; exit 1; }
  echo "    backend derlendi"
fi
jobs=()
for app in $APPS; do
  [ "$app" = backend ] && continue
  for t in $TREES; do build "$t" "$app" & jobs+=($!); done
done
failed=0; for job in "${jobs[@]}"; do wait "$job" || failed=1; done
[ "$failed" = 0 ] || { echo "HATA: derleme basarisiz, sunucu degismedi" >&2; exit 1; }
for app in $APPS; do
  [ "$app" = backend ] && continue
  for t in $TREES; do
    out="$STAGE/$t/$app"
    [ -d "$STAGE/kaynak/$app/public" ] && cp -R "$STAGE/kaynak/$app/public" "$out/public"
    if [ "$app" = frontend ]; then
      [ -n "$(ls -A "$out/.next/uretilen-ui")" ] || { echo "HATA: $t marka verisi uretilmedi" >&2; exit 1; }
      rm -rf "$out/public/ui"; mv "$out/.next/uretilen-ui" "$out/public/ui"
    fi
    echo "    $t $app derlendi"
  done
done

printf '%s\n' "$SHA" > "$STAGE/source-sha"
fi
[ "$(cat "$STAGE/source-sha")" = "$SHA" ] || { echo "HATA: hazir paket SHA farkli" >&2; exit 1; }
if [ -n "${BUILD_ONLY:-}" ]; then echo "OK yalniz derlendi, sunucu degismedi: $SHA${STAGE_DIR:+ ($STAGE)}"; exit 0; fi

echo "==> [3/4] sunucuya gonderiliyor"
ssh "$HOST" "df -h /"
scp -q "$REPO/scripts/runtime-versions.mjs" "$HOST:/tmp/guezel-runtime-versions.mjs"
for t in $TREES; do
  td="$(tree_dir "$t")"
  for app in $APPS; do
    scp -q "$STAGE/kaynak/$app/runtime-versions.json" "$HOST:/tmp/$t-$app-runtime-versions.json"
    ssh "$HOST" "/home/orhan/.local/node22/bin/node /tmp/guezel-runtime-versions.mjs $BASE/$td/$app /tmp/$t-$app-runtime-versions.json"
  done
done
# Yerelde derleyen Next ile sunucuda calistiran Next ayni olmali; .next surumler arasi tasinmaz.
for t in $TREES; do
  td="$(tree_dir "$t")"
  for app in $APPS; do
    [ "$app" = backend ] && continue
    lv="$(cat "$STAGE/$t/$app/.next/next-version")"
    rv="$(ssh "$HOST" "cd $BASE/$td/$app && node -p 'require(\"next/package.json\").version'")"
    [ "$lv" = "$rv" ] || { echo "HATA: $t $app Next surumu farkli (yerel $lv, sunucu $rv)" >&2; exit 1; }
  done
done
RS=(rsync -a --compress --delete)
for t in $TREES; do
  td="$(tree_dir "$t")"
  for app in $APPS; do
    dir="$BASE/$td/$app"
    if [ "$app" = backend ]; then
      # Preserve legacy runtime tools in the candidate; the new entry is an immutable bundle.
      # rsync replaces files atomically, so hard-linked rollback files remain intact.
      ssh "$HOST" "set -e; cd $dir; if [ ! -e .dist-upload-$SHA ]; then cp -al dist .dist-upload-$SHA; fi"
      rsync -a --compress "$STAGE/backend/dist/" "$HOST:$dir/.dist-upload-$SHA/"
    else
      "${RS[@]}" "$STAGE/$t/$app/.next/" "$HOST:$dir/.next-upload-$SHA/"
      # public --delete OLMADAN: sunucuda yuklenmis dosyalar (uploads) durur.
      [ -d "$STAGE/$t/$app/public" ] && rsync -a --compress "$STAGE/$t/$app/public/" "$HOST:$dir/public/"
      rsync -a "$STAGE/kaynak/$app/package.json" "$STAGE/kaynak/$app"/next.config.* "$HOST:$dir/"
    fi
  done
done

scp -q "$REPO/scripts/next-externals-bagla.mjs" "$HOST:/tmp/next-externals-bagla.mjs"

echo "==> [4/4] yayin gecisi (derlemesiz)"
for t in $TREES; do
  td="$(tree_dir "$t")"
  for app in $APPS; do
    dir="$BASE/$td/$app"; name="$(pm2_name "$t" "$app")"; url="$(health_url "$t" "$app")"; url="${url//$'\n'/ }"
    health_host=www.guezelwebdesign.com; [ "$t" = gzl ] && health_host=gzlteknoloji.com
    if [ "$app" = admin_panel ]; then health_host="panel.${health_host#www.}"; fi
    if [ "$app" = backend ]; then cur=dist; up=".dist-upload-$SHA"; else cur=.next; up=".next-upload-$SHA"; fi
    ssh "$HOST" "set -e; cd $dir
      # Harici paket symlink'leri yerel makineyi gosterir; gecisten ONCE sunucuya bagla.
      if [ $app != backend ]; then node /tmp/next-externals-bagla.mjs $up . ; fi
      sudo -n rm -rf $cur.prev $cur.failed
      [ -e $cur ] && mv $cur $cur.prev
      mv $up $cur
      pm2 restart $name --update-env >/dev/null
      ok=0
      for i in \$(seq 1 60); do
        ok=1
        for u in $url; do
          r=\$(curl -s --max-time 20 -H 'Host: $health_host' -b mh_access_token=saglik-kontrolu -w '\\n%{http_code}' \$u || true)
          c=\$(printf '%s' \"\$r\" | tail -1)
          [ \"\$c\" = 200 ] || { ok=0; bad=\"\$u \$c\"; break; }
          # 200 donup hata sayfasi basan render'lari da yakala.
          if printf '%s' \"\$r\" | grep -qE 'Application error|Internal Server Error|clientReferenceManifest'; then
            ok=0; bad=\"\$u hata-sayfasi\"; break
          fi
        done
        [ \$ok = 1 ] && echo \"    $name OK (\${i}s)\" && exit 0
        sleep 1
      done
      echo \"HATA: $name saglik kontrolu gecmedi (\$bad) — geri aliniyor\" >&2
      mv $cur $cur.failed; mv $cur.prev $cur
      pm2 restart $name --update-env >/dev/null
      exit 1"
  done
done
ssh "$HOST" "pm2 save >/dev/null"
echo "OK yayinlandi: $SHA"
