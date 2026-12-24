#!/usr/bin/env bash
# İki kurulumun (gwd, gzl) sitesini, panelini ve site düzenleyicisini GitHub main'inden birlikte yayınlar.
# Derleme işçi bilgisayarda yapılır; sunucu yalnız paketleri kurar, yan portta dener, geçer. Sorun olursa hepsi geri döner.
#   DEPLOY_HOST=<ssh adı> bash scripts/deploy-yerel.sh                 derler, dener, yayınlar
#   DEPLOY_HOST=<ssh adı> bash scripts/deploy-yerel.sh --yalniz-dene   derler, sunucuda yan portta dener, canlı değişmez
#   DEPLOY_HOST=<ssh adı> bash scripts/deploy-yerel.sh --geri          bir önceki yayına döner
# Üçü aynı Next paketini paylaştığı için ayrı ayrı yayınlanmaz. Marka verisi (public/ui, llms, config/brand.generated.json)
# her kurulumun kendi API'sinden üretilir; bir kurulumun çıktısı ötekine gitmez. API (backend): ../packages/yayin/arka-uc.sh guezelwebdesign.
export LC_ALL=C
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
HOST="${DEPLOY_HOST:?DEPLOY_HOST gerekli (ssh adı)}"
BASE=/var/www/vps-guezel
MODE="${1:-yayin}"
case "$MODE" in yayin|--yalniz-dene|--geri) ;; *) echo "Bilinmeyen seçenek: $MODE" >&2; exit 64 ;; esac
[[ "$HOST" =~ ^[A-Za-z0-9][A-Za-z0-9_.-]*$ ]] || { echo "Geçersiz sunucu adı" >&2; exit 64; }
gate() { "$REPO/../../calisma-plani/yayin-kapisi" "${LOLA_ARAC:?LOLA_ARAC gerekli}" "$HOST" >/dev/null; }
remote() { ssh -o BatchMode=yes -o ConnectTimeout=15 -o ServerAliveInterval=30 "$HOST" "$@"; }
tree_dir() { case "$1" in gwd) echo guezelwebdesign ;; gzl) echo gzlteknoloji-site ;; esac; }

gate
git -C "$REPO" fetch -q origin main
SHA="$(git -C "$REPO" rev-parse --verify origin/main)"
work="$(mktemp -d "$HOME/tmp/gwd-yayin.XXXXXX")"
trap 'rm -rf -- "${work:?}"' EXIT
stage="$BASE/.yayin"
run_on_server() {
  remote "mkdir -p $stage"
  git -C "$REPO" archive "$SHA" scripts frontend/i18n/route-slugs.json | remote "tar -x --no-same-owner -C $stage"
  # Dosyadan koşar: standart girdiden okunsaydı içindeki bir komut betiğin kalanını yutabilirdi.
  remote "bash $stage/scripts/vps-yayin.sh $MODE $SHA </dev/null"
}
if [ "$MODE" = --geri ]; then run_on_server; exit; fi

live="$(remote "cat $BASE/guezelwebdesign/frontend/REVISION 2>/dev/null || true")"
[ -z "$live" ] || git -C "$REPO" merge-base --is-ancestor "$live" "$SHA" || { echo "Canlı sürüm main'de değil: $live" >&2; exit 1; }

echo "==> Derleme ($SHA)"
# Derlemeye gömülen açık değerler çalışan hizmetin kendi ayarından okunur; başka değer alınmaz.
public_env() { # kurulum, frontend|studio
  local raw
  if [ "$2" = studio ]; then raw="$(remote "cat /etc/musteri-bulma-platform/studio-$1.env")"
  else raw="$(remote "systemctl show -p Environment --value guezel-$1-frontend" | tr ' ' '\n')"; fi
  grep -E '^(NEXT_PUBLIC_[A-Z_]+|UPLOADS_PROXY_ORIGIN|WEBSITE_SITE_EDITOR_ASSET_PREFIX)=[A-Za-z0-9:/._-]*$' <<<"$raw"
}
value() { sed -n "s/^$2=//p" <<<"$1"; }
build_front() { # kurulum, frontend|studio
  local tree="$1" kind="$2" env site port copy command
  env="$(public_env "$tree" "$kind")"
  site="$(value "$env" NEXT_PUBLIC_SITE_URL)"
  port="$(public_env "$tree" frontend | sed -n 's/^UPLOADS_PROXY_ORIGIN=.*://p')"
  [[ "$site" == https://* && "$port" =~ ^[0-9]+$ ]] || { echo "$tree $kind: site adresi ya da API portu okunamadı" >&2; return 1; }
  if [ "$kind" = studio ]; then [ -n "$(value "$env" WEBSITE_SITE_EDITOR_ASSET_PREFIX)" ] || { echo "$tree: düzenleyici dosya öneki yok" >&2; return 1; }; fi
  copy="$work/kaynak-$tree-$kind"
  git clone -q --shared --no-checkout "$REPO" "$copy"
  git -C "$copy" checkout -q --detach "$SHA"
  git -C "$copy" remote set-url origin "$(git -C "$REPO" remote get-url origin)"
  command="set -e; export NODE_ENV=production API_BASE=$site/api/v1 $(tr '\n' ' ' <<<"$env")
    node ../scripts/runtime-versions.mjs . runtime-versions.json
    bun run build:deploy
    mkdir .next/uretilen; cp -R public/ui public/llms.txt public/llms-full.txt .next/uretilen/; rm -rf .next/cache"
  (cd "$copy/frontend" && NODE_ENV=production lola-derle --env NODE_ENV --genel "$port=$site" --getir frontend/.next -- "$command")
  local out="$work/paket/$tree-$kind"
  mkdir -p "$out"
  [ -s "$copy/frontend/.next/BUILD_ID" ] && [ -s "$copy/frontend/.next/uretilen/llms.txt" ] && [ -s "$copy/frontend/.next/uretilen/ui/tr.json" ] ||
    { echo "$tree $kind: derleme eksik" >&2; return 1; }
  mv "$copy/frontend/.next" "$out/.next"
  cp -R "$copy/frontend"/{i18n,next.config.mjs,package.json,runtime-versions.json} "$out/"
  if [ "$kind" = frontend ]; then
    cp -R "$copy/frontend/public" "$out/public"; rm -rf "$out/public/ui"
    cp -R "$out/.next/uretilen/." "$out/public/"
  fi
  rm -rf -- "$out/.next/uretilen" "${copy:?}"
}
build_admin() { # kurulum
  local tree="$1" origin out="$work/paket/$1-admin_panel"
  origin="$(public_env "$tree" frontend | sed -n 's/^UPLOADS_PROXY_ORIGIN=//p')"
  [ -n "$origin" ] || { echo "$tree: API adresi okunamadı" >&2; return 1; }
  (cd "$REPO" && YALNIZ_DERLE=1 DERLEME_KOPYASI="$work/panel-$tree" lola-site-derle "$HOST" "$BASE/$(tree_dir "$tree")" "$SHA" admin_panel/.next .next-yeni \
    --kapali "${origin##*:}" -- "set -e; export UPLOADS_PROXY_ORIGIN=$origin; node ../scripts/runtime-versions.mjs . runtime-versions.json; bun run build")
  mkdir -p "$out"
  mv "$work/panel-$tree/admin_panel/.next" "$out/.next"
  git -C "$REPO" archive "$SHA:admin_panel" next.config.mjs package.json runtime-versions.json | tar -x -C "$out"
}
mkdir -p "$work/paket/runtime/frontend" "$work/paket/runtime/admin_panel"
jobs=()
for tree in gwd gzl; do
  for kind in frontend studio; do build_front "$tree" "$kind" & jobs+=($!); done
  build_admin "$tree" & jobs+=($!)
done
failed=0; for job in "${jobs[@]}"; do wait "$job" || failed=1; done
[ "$failed" = 0 ] || { echo "Derleme başarısız, sunucu değişmedi" >&2; exit 1; }
for app in frontend admin_panel; do git -C "$REPO" archive "$SHA:$app" package.json bun.lock runtime-versions.json | tar -x -C "$work/paket/runtime/$app"; done

echo "==> Aktarım ve deneme"
gate
remote "rm -rf -- $stage && mkdir -p $stage"
rsync -az -e 'ssh -o BatchMode=yes -o ConnectTimeout=15' "$work/paket/" "$HOST:$stage/"
gate
run_on_server
