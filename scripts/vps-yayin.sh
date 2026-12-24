#!/usr/bin/env bash
# deploy-yerel.sh tarafından sunucuda koşar: paketleri kurar, yeni sürümü yan portta canlıyla karşılaştırır, geçer; sorun olursa geri döner.
#   vps-yayin.sh yayin|--yalniz-dene|--geri <commit>
export LC_ALL=C
set -Eeuo pipefail
umask 022
MODE="$1" SHA="$2"
BASE=/var/www/vps-guezel STAGE=/var/www/vps-guezel/.yayin RUNTIME=/opt/guezelweb/runtime BUN=/opt/guezelweb/bin/bun
STUDIOS=/srv/musteri-bulma-platform/brand-studios OWNER=guezelweb
exec 9>/run/lock/guezelwebdesign-yayin.lock
flock -n 9 || { echo "Başka bir yayın sürüyor" >&2; exit 1; }
cd "$BASE"

targets=(gwd-frontend gzl-frontend gwd-admin_panel gzl-admin_panel gwd-studio gzl-studio)
tree_dir() { case "$1" in gwd-*) echo guezelwebdesign ;; gzl-*) echo gzlteknoloji-site ;; esac; }
unit_of() { case "$1" in *-frontend) echo "guezel-$1" ;; *-admin_panel) echo "guezel-${1%%-*}-admin" ;; *-studio) echo "musteri-bulma-brand-studio@${1%%-*}" ;; esac; }
# Canlı yer: site ve panel kendi dizini, düzenleyici sürüm bağlantısı.
live_of() { case "$1" in *-studio) echo "$STUDIOS/${1%%-*}/current" ;; *) echo "$BASE/$(tree_dir "$1")/${1#*-}" ;; esac; }
next_of() { case "$1" in *-studio) echo "$STUDIOS/${1%%-*}/current.yeni" ;; *) echo "$(live_of "$1").yeni" ;; esac; }
prev_of() { case "$1" in *-studio) echo "$STUDIOS/${1%%-*}/previous" ;; *) echo "$(live_of "$1").onceki" ;; esac; }
port_of() { case "$1" in *-studio) sed -n 's/^PORT=//p' "/etc/musteri-bulma-platform/studio-${1%%-*}.env" ;; *) systemctl show -p ExecStart --value "$(unit_of "$1")" | grep -oE -- '-p [0-9]+' | head -n 1 | cut -c4- ;; esac; }
setting() { systemctl show -p Environment --value "guezel-${1%%-*}-frontend" | tr ' ' '\n' | sed -n "s/^$2=//p"; }
compare() { # hedef, canlı port, denenen port
  local site locale host
  site="$(setting "$1" NEXT_PUBLIC_SITE_URL)" locale="$(setting "$1" NEXT_PUBLIC_DEFAULT_LOCALE)" host="${site#https://}"
  [ "${1#*-}" != admin_panel ] || host="panel.${host#www.}"
  /usr/bin/node "$STAGE/scripts/yayin-karsilastir.mjs" "${1#*-}" "$host" "$locale" "$2" "$3" "$BASE/$(tree_dir "$1")/frontend/i18n/route-slugs.json"
}
swap() { mv --exchange --no-copy -T "$1" "$2"; }
restart_all() { local t; for t in "${targets[@]}"; do systemctl restart "$(unit_of "$t")"; done; }
healthy() { local t port; for t in "${targets[@]}"; do port="$(port_of "$t")"; compare "$t" 0 "$port" || return 1; done; }

if [ "$MODE" = --geri ]; then
  for t in "${targets[@]}"; do [ -e "$(prev_of "$t")" ] || { echo "Önceki yayın yok: $t" >&2; exit 1; }; done
  for t in "${targets[@]}"; do swap "$(prev_of "$t")" "$(live_of "$t")"; done
  restart_all
  healthy
  rm -rf -- "$STAGE"
  echo "Önceki yayına dönüldü"
  exit 0
fi

echo "· paketler kuruluyor"
declare -A modules
for app in frontend admin_panel; do
  src="$STAGE/runtime/$app"
  key="$(cat "$src/package.json" "$src/bun.lock" | sha256sum | cut -c1-12)"
  dir="$RUNTIME/$app-$key"
  if [ ! -e "$dir/.tamam" ]; then
    rm -rf -- "$dir"; mkdir -p "$dir"
    cp "$src/package.json" "$src/bun.lock" "$dir/"
    (cd "$dir" && nice "$BUN" install --frozen-lockfile --production --ignore-scripts >"$STAGE/$app-paket.log" 2>&1) || { tail -n 25 "$STAGE/$app-paket.log" >&2; exit 1; }
    /usr/bin/node "$STAGE/scripts/runtime-versions.mjs" "$dir" "$src/runtime-versions.json"
    touch "$dir/.tamam"
  fi
  modules[$app]="$dir"
done

trials=()
finish() { # denemeleri kapatır, geçilmemiş hazırlığı siler
  local t release
  for t in "${trials[@]}"; do systemctl stop "$t" 2>/dev/null || true; done
  for t in "${targets[@]}"; do
    if [ -L "$(next_of "$t")" ]; then release="$(readlink -f "$(next_of "$t")")"; rm -rf -- "${release:?}"; fi
    rm -rf -- "$(next_of "$t")"
  done
}
trap finish EXIT
for t in "${targets[@]}"; do
  new="$STAGE/$t" live="$(live_of "$t")" next="$(next_of "$t")"
  if [ "${t#*-}" = admin_panel ]; then app=admin_panel; else app=frontend; fi
  [ -s "$new/.next/BUILD_ID" ] || { echo "Hazır çıktı yok: $t" >&2; exit 1; }
  ln -s "${modules[$app]}/node_modules" "$new/node_modules"
  /usr/bin/node "$STAGE/scripts/next-externals-bagla.mjs" "$new/.next" "${modules[$app]}" >/dev/null
  printf '%s\n' "$SHA" > "$new/REVISION"
  # Açık sekmeler önceki sürümün parçalarını ister; yalnız son 35 günün parçaları taşınır.
  rsync -a --ignore-existing "$live/.next/static/" "$new/.next/static/"
  find "$new/.next/static" -type f -mtime +35 -delete
  if [ "$app" = admin_panel ]; then for f in .env .env.production.local; do if [ -e "$live/$f" ]; then cp -p "$live/$f" "$new/$f"; fi; done; fi
  rm -rf -- "$next"
  if [ "${t#*-}" = studio ]; then
    ln -s "$BASE/$(tree_dir "$t")/frontend/public" "$new/public"
    release="$STUDIOS/${t%%-*}/releases/$(cat "$new/.next/BUILD_ID")"
    [ ! -e "$release" ] || { echo "Bu düzenleyici sürümü zaten var: $release" >&2; exit 1; }
    mv -T "$new" "$release"; ln -s "$release" "$next"; new="$release"
  else
    mv -T "$new" "$next"; new="$next"; chmod --reference="$live" "$new"
  fi
  chown -R -h "$OWNER:$OWNER" "$new"
done

echo "· yan portta canlıyla karşılaştırılıyor"
port=19440
for t in "${targets[@]}"; do
  port=$((port + 1)); unit="guezel-deneme-$t"
  options=(-p "WorkingDirectory=$(readlink -f "$(next_of "$t")")" -p PrivateTmp=yes -p NoNewPrivileges=yes -p MemoryMax=700M --uid="$OWNER" --gid="$OWNER")
  for entry in $(systemctl show -p Environment --value "$(unit_of "$t")"); do options+=(--setenv="$entry"); done
  if [ "${t#*-}" = studio ]; then options+=(-p "EnvironmentFile=/etc/musteri-bulma-platform/studio-${t%%-*}.env"); fi
  systemctl reset-failed "$unit" 2>/dev/null || true
  systemd-run -q --collect --unit="$unit" "${options[@]}" /usr/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$port"
  trials+=("$unit")
  compare "$t" "$(port_of "$t")" "$port" || { journalctl -u "$unit" -n 25 --no-pager -o cat >&2; echo "Deneme geçmedi, canlı değişmedi: $t" >&2; exit 1; }
  systemctl stop "$unit"
done
if [ "$MODE" = --yalniz-dene ]; then finish; trap - EXIT; cd /; rm -rf -- "$STAGE"; echo "Yalnız denendi, canlı değişmedi: $SHA"; exit 0; fi

# Değiş tokuş kendi tersidir: geri dönüş aynı çiftleri yeniden değiştirir.
swapped=()
roll_back() {
  local code=$? t
  trap - EXIT ERR
  echo "Yayın tamamlanamadı, önceki sürüme dönülüyor" >&2
  for t in "${swapped[@]}"; do swap "$(next_of "$t")" "$(live_of "$t")"; done
  restart_all || true
  healthy || echo "Önceki sürüm yanıt vermiyor, hemen bakılmalı" >&2
  finish
  exit "$code"
}
echo "· geçiş"
trap roll_back EXIT
for t in "${targets[@]}"; do swap "$(next_of "$t")" "$(live_of "$t")"; swapped+=("$t"); done
restart_all
healthy
trap - EXIT

# Canlı ve bir önceki sürüm kalır, daha eskisi silinir.
for t in "${targets[@]}"; do rm -rf -- "$(prev_of "$t")"; mv -T "$(next_of "$t")" "$(prev_of "$t")"; done
for tree in gwd gzl; do
  for release in "$STUDIOS/$tree"/releases/*; do
    case "$release" in "$(readlink -f "$STUDIOS/$tree/current")"|"$(readlink -f "$STUDIOS/$tree/previous")") ;; *) rm -rf -- "$release" ;; esac
  done
done
used="$(for t in "${targets[@]}"; do readlink -f "$(live_of "$t")/node_modules" "$(prev_of "$t")/node_modules" "$(prev_of "$t")/node_modules/next"; done)"
for dir in "$RUNTIME"/frontend* "$RUNTIME"/admin_panel-*; do
  [ -d "$dir" ] || continue
  grep -qF -- "$dir/" <<<"$used" || rm -rf -- "$dir"
done
cd /; rm -rf -- "$STAGE"
echo "Yayında: $SHA"
