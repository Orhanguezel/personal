#!/usr/bin/env node
// Denenen sürümün sayfalarını açar; canlı port verilmişse aynı sayfaları canlıyla karşılaştırır.
//   node yayin-karsilastir.mjs frontend|admin_panel|studio <alan adı> <dil> <canlı port ya da 0> <denenen port> <route-slugs.json>
import { readFileSync } from 'node:fs';
import http from 'node:http';

const [kind, host, locale, livePort, trialPort, slugFile] = process.argv.slice(2);
const slugs = JSON.parse(readFileSync(slugFile, 'utf8'));
const agent = new http.Agent({ keepAlive: true, maxSockets: 4 });
const ERRORS = /Application error|Internal Server Error|clientReferenceManifest|Failed to load external module/;

function get(port, path) {
  return new Promise((resolve, reject) => {
    const headers = { host, 'x-forwarded-proto': 'https', cookie: 'mh_access_token=saglik-kontrolu' };
    const req = http.get({ host: '127.0.0.1', port, path, headers, agent, timeout: 30000 }, (res) => {
      const parts = [];
      res.on('data', (part) => parts.push(part));
      res.on('end', () => {
        const body = Buffer.concat(parts).toString('utf8');
        const location = String(res.headers.location || '').replace(/^https?:\/\/[^/]+/, '');
        resolve({ status: res.statusCode, location, body });
      });
    });
    req.on('timeout', () => req.destroy(new Error('zaman aşımı')));
    req.on('error', reject);
  });
}
const pick = (body, pattern) => (body.match(pattern)?.[1] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const summary = ({ status, location, body }) => ({
  durum: status,
  yönlendirme: location,
  başlık: pick(body, /<title[^>]*>([^<]*)/),
  asılAdres: pick(body, /<link rel="canonical" href="([^"]*)"/),
  h1: pick(body, /<h1[^>]*>([\s\S]*?)<\/h1>/),
});

async function ready() {
  for (let turn = 0; turn < 45; turn += 1) {
    try { return await get(trialPort, `/${locale}`); } catch { await new Promise((done) => setTimeout(done, 1000)); }
  }
  throw new Error(`${trialPort} portu yanıt vermiyor`);
}
const page = (route) => `/${locale}/${slugs[route]?.[locale] ?? route}`;
const required = {
  frontend: [`/${locale}`, page('blog'), page('services'), page('work'), page('contact')],
  admin_panel: ['/auth/login', '/admin/dashboard', '/admin/site-settings', '/admin/custompage', '/admin/products'],
  studio: [page('sites')],
}[kind];

await ready();
const paths = new Set(required);
if (kind === 'frontend') {
  paths.add(page('cart'));
  const map = await get(trialPort, '/sitemap.xml');
  const found = [...map.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  if (!found.length) throw new Error('site haritası boş');
  if (livePort !== '0') {
    const live = [...(await get(livePort, '/sitemap.xml')).body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
    const missing = live.filter((path) => !found.includes(path));
    if (missing.length) throw new Error(`site haritasında eksik: ${missing.slice(0, 5).join(', ')}`);
    found.forEach((path) => paths.add(path));
  }
}
const problems = [];
const queue = [...paths];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let path = queue.shift(); path; path = queue.shift()) {
    try {
      const response = await get(trialPort, path);
      const now = summary(response);
      if (response.status >= 500 || (response.status === 200 && ERRORS.test(pick(response.body, /<body[^>]*>([\s\S]*)<\/body>/)))) problems.push(`${path}: hata sayfası (${response.status})`);
      if (kind !== 'studio' && required.includes(path) && response.status !== 200) problems.push(`${path}: ${response.status}`);
      if (kind === 'studio' && !now.yönlendirme.includes('bolum=siteler')) problems.push(`${path}: giriş yönlendirmesi yok (${response.status})`);
      if (path === required[0] && response.status === 200) {
        const script = response.body.match(/src="(\/_next\/static\/[^"?]+\.js)/)?.[1];
        if (!script || (await get(trialPort, script)).status !== 200) problems.push(`${path}: betik dosyası açılmıyor`);
      }
      if (livePort !== '0') {
        const before = summary(await get(livePort, path));
        for (const key of Object.keys(now)) if (now[key] !== before[key]) problems.push(`${path} ${key}: "${before[key]}" → "${now[key]}"`);
      }
    } catch (error) { problems.push(`${path}: ${error.message}`); }
  }
}));
agent.destroy();
if (problems.length) {
  process.stderr.write(`${problems.slice(0, 20).join('\n')}\n${problems.length} sorun\n`);
  process.exit(1);
}
process.stdout.write(`  ${host} ${kind}: ${paths.size} sayfa ${livePort === '0' ? 'açılıyor' : 'canlıyla aynı'}\n`);
