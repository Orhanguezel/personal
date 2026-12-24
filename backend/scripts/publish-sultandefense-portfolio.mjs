import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/sultandefense/assets');
const envText = await readFile('.env', 'utf8');
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (!match || process.env[match[1]]) continue;
  let value = match[2].trim();
  if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
  process.env[match[1]] = value;
}

async function request(url, init = {}) {
  const response = await fetch(`${base}${url}`, { ...init, headers: { 'Accept-Language': 'tr', ...(init.headers || {}) } });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(`${init.method || 'GET'} ${url}: ${response.status} ${text.slice(0, 500)}`);
  return data;
}

const auth = await request('/auth/token', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ grant_type: 'password', email: process.env.ADMIN_EMAIL || process.env.SEED_ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD }),
});
const token = auth.access_token || auth.data?.access_token;
if (!token) throw new Error('Yonetici erisim anahtari alinamadi.');
const authorization = { Authorization: `Bearer ${token}` };
const response = await request('/projects?limit=100');
const projects = Array.isArray(response) ? response : (response.items || response.data || []);
const slug = 'sultan-defense-cok-dilli-b2b-savunma-tedarik-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://www.sultandefense.com');
const content = '<h2>Uluslararasi savunma tedarigi icin dijital merkez</h2><p><strong>Sultan Defense</strong>, savunma ve taktik ekipman kategorilerini uluslararasi B2B alicilara sunan cok dilli katalog ve teklif platformudur.</p><h2>Dinamik urun katalogu</h2><p>Balistik koruma, komuta elektronigi, saha destek, deniz sistemleri, guc sistemleri ve taktik tekstil dahil on ana kategori; urun galerileri ve teknik bilgilerle yonetilebilir yapida sunulur.</p><h2>RFQ ve ihracat sureci</h2><p>Alicilar urun grubu, miktar, hedef ulke ve teknik gereksinimleri ayrintili teklif formuyla iletir. EUC, ihracat uyumu, fabrika kabul ve lojistik koordinasyon icerikleri satin alma surecini destekler.</p><h2>Cok dilli B2B deneyim</h2><p>Ingilizce, Almanca, Rusca ve Arapca sayfalar; yerellesmis rotalar, metadata ve arama motoru altyapisiyla farkli pazarlara hizmet verir.</p><h2>Teknik teslim</h2><p>Next.js 16, React 19, TypeScript, Fastify, Bun, Drizzle ORM ve MySQL ile gelistirilen platform; yonetim paneli, medya altyapisi, teknik SEO, HTTPS ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'B2B / Savunma Sanayii', client_name: 'Sultan Defense Ltd., Co.',
  featured_image: '/uploads/portfolio/sultandefense/01-home.png',
  featured_image_alt: 'Sultan Defense cok dilli savunma tedarik platformu',
  website_url: 'https://www.sultandefense.com/en', demo_url: 'https://www.sultandefense.com/en',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Cok Dilli B2B Katalog', 'SEO ve Sunucu Kurulumu'],
  techs: ['Next.js 16', 'React 19', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'next-intl'],
  title: 'Sultan Defense - Cok Dilli B2B Savunma Tedarik Platformu', slug,
  summary: 'Savunma urun katalogu, ihracat uyumu ve detayli RFQ akisini uluslararasi alicilar icin birlestiren cok dilli B2B platformu.',
  content,
  meta_title: 'Sultan Defense B2B Tedarik Platformu | GZL Teknoloji',
  meta_description: 'Cok dilli savunma urun katalogu, ihracat uyumu, tedarik yetkinlikleri ve RFQ teklif akisini birlestiren B2B platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Sultan Defense ana sayfa', 'Uluslararasi B2B savunma tedarik platformu'],
  ['02-products.png', 'Sultan Defense urun katalogu', 'On ana savunma ve saha destek urun kategorisi'],
  ['03-product-detail.png', 'Sultan Defense urun detayi', 'Balistik koruma urun galerisi ve teknik kapsam'],
  ['04-capabilities.png', 'Sultan Defense yetkinlikleri', 'Tedarik, ihracat uyumu ve lojistik koordinasyonu'],
  ['05-request-quote.png', 'Sultan Defense teklif formu', 'Uluslararasi alicilar icin ayrintili RFQ akisi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/sultandefense/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/sultandefense');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'sultandefense-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
