# CLAUDE.md - guezelwebdesign

## Scope

This repository is the guezelwebdesign monorepo. It is not related to the Ensotek/Karbonkompozit project.

## Components

- `frontend`: public Next.js site
- `admin_panel`: Next.js admin panel
- `backend`: Bun/Fastify API
- `../packages/shared-backend`: shared backend modules and schemas used by `backend`

## Guardrails

- Do not commit secrets or real production `.env` values.
- Do not deploy from Codex source-prep tasks unless the user explicitly asks to override the current brief.
- **Sunucuda derleme YASAK.** Yayin yalniz `scripts/deploy-yerel.sh` ile (asagida).
- After every Next.js source change, verify both `bun run build` and `bun run start` locally for the touched app.

## Local Ports

- Backend: `8044`
- Frontend: `3044`
- Admin panel: `3045`


## Deploy — marka verisi ONCE uretilir (KESIN)

`frontend/public/ui/*.json` ve `frontend/config/brand.generated.json` **git'te
tutulan ama URETILEN** dosyalardir ve icerikleri **guezelwebdesign** kurulumuna
aittir. Kaynak agaci gzlteknoloji-site'a kopyalanip dogrudan `bun run build`
calistirilirsa, gzlteknoloji.com **Guezel Web Design markasiyla** yayina girer.

**2026-08-28'de tam olarak bu oldu:** gzlteknoloji.com'un header/footer/iletisim
bolumleri "Guezel Web Design", Alman telefonu ve Grevenbroich adresini gosteriyordu.
Meta isletme dogrulamasi bu yuzden reddedildi ("Resmi isletme adinizin internet
sitesinde yer almasi gerekir").

`scripts/deploy-yerel.sh` bunu her kurulum icin ayri yapar: calisan hizmetin acik
ayarlarini okur, `API_BASE=<o kurulumun API'si> bun run build:deploy` ile isci
bilgisayarda derler, ciktiyi o kuruluma gonderir. Ayni `.next` iki siteye gitmez.

Uretici, `company_brand.legal` blogu yoksa uyarir — footer kunyesi o kurulumda
basilmaz. Gorunur resmi unvan Meta dogrulamasi ve TTK m.39 icin zorunludur.

## Sunucu ve yayin (2026-12-24)

Iki kurulum da `vps-musteri-bulma` sunucusunda, systemd ile calisir (PM2 yok):
`guezel-{gwd,gzl}-{frontend,admin,backend}` ve `musteri-bulma-brand-studio@{gwd,gzl}`
(site duzenleyicisi; ayni `frontend` kodunun `/_site-editor` onekiyle ayri derlemesi).

- **Yayin yalniz:** `LOLA_ARAC=<arac> DEPLOY_HOST=vps-musteri-bulma bash scripts/deploy-yerel.sh`.
  origin/main'i isci bilgisayarda derler; sunucuda paketleri `/opt/guezelweb/runtime/<uygulama>-<kilit>`
  altina kurar, yan portta canliyla karsilastirir, site + panel + duzenleyiciyi birlikte gecirir.
  Sorun olursa hepsi geri doner. `--yalniz-dene` canliyi degistirmez.
- Uygulamalar ayni Next paketini paylasir; ayri ayri yayinlanmaz, sunucuda elle paket kurulmaz.
- `runtime-versions.json` kilitteki surumlerle ayni olmali; derleme ve kurulum bunu denetler.
- Bu betik API'yi (`backend`) yayinlamaz.
- **Sunucuda yasak:** `bun run build`, `next build`, `tsc`, `bun test`, Playwright, lighthouse, elle dosya degisikligi.
- **Push yayin degildir.** Kalite kapisi (lint/tsc/build) `yerel-ci.json` ile isci bilgisayarda calisir.
- Sunucuda calisan surum: `<uygulama dizini>/REVISION`. Yalniz canli surum tutulur; eskiye o commit yeniden yayinlanarak donulur (K-007).
- **Entegrasyon uclari (2026-10-01):** `/api/v1/integrations/tanitio` (Tanitio yalniz gzlteknoloji.com'u
  okur; anahtar yalniz gzl `.env`'inde, gwd'de BOS — onceden iki sitede ayni anahtar vardi) ve
  `/api/v1/integrations/gzl-crm` — 2026-10-01'de ACIK yalniz guezelwebdesign'da (anahtar gwd
  backend `.env` `GZL_CRM_CONTENT_API_KEY` = CRM `.env` `GZL_WEBSITE_CONTENT_API_KEY`; gzl'de tanimsiz → 503).
  Yazma yalniz CRM'de elle `npm run website:project:create` ile; tablo iki canli DB'de kurulu. Tanitio kiraci metinleri `site_settings.tanitio_content_source`'tan
  gelir (gzl seed 054); ayar yoksa notr yanit.
