#!/usr/bin/env bash
# Build the German site with the analytics seed applied and test consent, the lead event and withdrawal.
export LC_ALL=C.UTF-8
set -euo pipefail
cd "$(dirname "$0")/.."
bun install --frozen-lockfile
export NEXT_PUBLIC_API_URL=http://127.0.0.1:18898/api/v1 NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:18898/api/v1
export NEXT_PUBLIC_SITE_URL=https://www.guezelwebdesign.com NEXT_PUBLIC_DEFAULT_LOCALE=de NEXT_PUBLIC_MEDIA_URL=https://www.guezelwebdesign.com
export PLAYWRIGHT_CHANNEL=chrome UPLOADS_PROXY_ORIGIN=https://www.guezelwebdesign.com PLAYWRIGHT_BASE_URL=http://127.0.0.1:3055
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
node tests/analytics-feed.mjs ../backend/src/db/seed/content/gwd/905_gwd_google_analytics.sql & sleep 1
bun run build
bun x next start -H 127.0.0.1 -p 3055 &
for _ in $(seq 60); do curl -fs -o /dev/null http://127.0.0.1:3055/de && break; sleep 1; done
bun x playwright test tests/analytics-direct.spec.ts --project=chromium-desktop --reporter=line --retries=0
