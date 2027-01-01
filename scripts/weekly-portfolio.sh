#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C
cd "$(dirname "$0")/.."
root=$PWD
plan=${LOLA_CALISMA_PLANI:-"$root/../../calisma-plani"}
name=weekly-portfolio-sync
unitdir=${XDG_CONFIG_HOME:-"$HOME/.config"}/systemd/user
mode=${1:-check}
tool=${LOLA_ARAC:?LOLA_ARAC required}
units() {
  cat > "$1/$name.timer" <<TIMER
[Unit]
Description=Weekly portfolio update

[Timer]
OnCalendar=Mon *-*-* 06:00:00 UTC
Persistent=true

[Install]
WantedBy=timers.target
TIMER
  cat > "$1/$name.service" <<SERVICE
[Unit]
Description=Generate approved portfolio seeds

[Service]
Type=oneshot
WorkingDirectory=$root
Environment="PATH=$(dirname "$(command -v node)"):%h/.local/bin:/usr/local/bin:/usr/bin:/bin"
Environment=LOLA_ARAC=$tool
Environment="LOLA_CALISMA_PLANI=$(realpath "$plan")"
ExecStart=/bin/bash scripts/weekly-portfolio.sh run
TimeoutStartSec=8min
UMask=0077
SERVICE
}
case "$mode" in
  install|verify|test)
    stage=$(mktemp -d "$HOME/tmp/portfolio-units.XXXXXXXX")
    trap 'rm -rf -- "$stage"' EXIT
    units "$stage"
    systemd-analyze --user verify "$stage/$name.service" "$stage/$name.timer"
    if [[ "$mode" == test ]]; then exit 0; fi
    if [[ "$mode" == install ]]; then
      "$plan/yayin-kapisi" "$tool" yerel >/dev/null
      [[ $(git rev-parse HEAD) == "$(git rev-parse origin/main)" && -z $(git status --porcelain) ]]
      install -d "$unitdir"
      install -m 644 "$stage/$name.service" "$stage/$name.timer" "$unitdir/"
      systemctl --user daemon-reload
      systemctl --user enable --now "$name.timer"
    fi
    for ext in service timer; do cmp "$stage/$name.$ext" "$unitdir/$name.$ext"; done
    systemctl --user is-active "$name.timer"
    ;;
  run)
    export LOLA_OTURUM="${INVOCATION_ID:-weekly-$$}" GIT_TERMINAL_PROMPT=0 TMPDIR="$HOME/tmp"
    lock=("$plan/kilit" yazici "${root##*/}")
    "${lock[@]}" al "$tool" 'Weekly portfolio update' >/dev/null
    trap '"${lock[@]}" birak "$tool" "Weekly portfolio exit $?" >/dev/null' EXIT
    [[ $(git branch --show-current) == main && -z $(git status --porcelain) ]]
    git fetch -q origin main
    [[ $(git rev-parse HEAD) == "$(git rev-parse origin/main)" ]]
    node --test backend/scripts/portfolio-public.test.mjs
    AUTO_COMMIT=1 AUTO_PUSH=1 node backend/scripts/weekly-portfolio-sync.mjs
    ;;
  check) TMPDIR="$HOME/tmp" node backend/scripts/weekly-portfolio-sync.mjs --check ;;
  *) exit 64 ;;
esac
