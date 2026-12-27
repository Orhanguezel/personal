#!/usr/bin/env bash
# Build the site and test the package pages against live public content plus one offer file.
export LC_ALL=C.UTF-8
set -euo pipefail
cd "$(dirname "$0")/.."
bun install --frozen-lockfile
export NEXT_PUBLIC_API_URL=http://127.0.0.1:18897/api/v1 NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:18897/api/v1
export NEXT_PUBLIC_SITE_URL=https://gzlteknoloji.com NEXT_PUBLIC_DEFAULT_LOCALE=tr NEXT_PUBLIC_MEDIA_URL=https://gzlteknoloji.com
export PLAYWRIGHT_CHANNEL=chrome UPLOADS_PROXY_ORIGIN=https://gzlteknoloji.com PLAYWRIGHT_BASE_URL=http://127.0.0.1:3054
export WEBSITE_OFFER_API=http://127.0.0.1:18896
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
node tests/package-feed.mjs ../backend/scripts/shared-content/offers/osgb/offer.json & sleep 1
bun run build
bun x next start -H 127.0.0.1 -p 3054 & 
for _ in $(seq 60); do curl -fs -o /dev/null http://127.0.0.1:3054/tr/urunler && break; sleep 1; done
bun x playwright test tests/product-packages.spec.ts --project=chromium-desktop --reporter=line --retries=0 || failed=1
bun x playwright screenshot --channel=chrome --viewport-size=1366,900 --full-page --wait-for-timeout=2500 http://127.0.0.1:3054/tr/urunler/osgb-isletme-yonetim-sistemi test-results/urun.png
bun x playwright screenshot --channel=chrome --viewport-size=390,844 --full-page --wait-for-timeout=2500 http://127.0.0.1:3054/tr/urunler/osgb-isletme-yonetim-sistemi test-results/urun-mobil.png
bun x playwright screenshot --channel=chrome --viewport-size=1366,900 --full-page --wait-for-timeout=2500 http://127.0.0.1:3054/tr/paketler test-results/paketler.png
bun x playwright screenshot --channel=chrome --viewport-size=1366,900 --full-page --wait-for-timeout=2500 http://127.0.0.1:3054/tr/urunler test-results/urunler.png
exit "${failed:-0}"
