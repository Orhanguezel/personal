# AGENTS.md - guezelwebdesign

## Sunucuda derleme yasak

- Yayin yalniz `scripts/deploy-yerel.sh` ile: isci bilgisayarda derler, sunucuda yan portta dener, gecer, sorun olursa geri doner.
- Sunucuda yasak: `bun run build`, `next build`, `tsc`, `bun test`, Playwright, lighthouse, elle dosya degisikligi.
- Push yayin degildir; kalite kapisi `yerel-ci.json` ile isci bilgisayarda calisir.
- Ayrinti: `CLAUDE.md` > "Sunucu ve yayin".
