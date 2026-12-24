import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/karbonkompozit/assets');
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
const slug = 'karbonkompozit-ctp-karbon-fiber-b2b-katalog-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://karbonkompozit.com.tr');
const content = '<h2>Kompozit uretim yetkinligini dijital katalogla birlestirme</h2><p><strong>Karbonkompozit</strong>, karbon fiber, CTP ve cam elyaf urunlerini endustriyel alicilara teknik kapsam ve proje bazli teklif akisiyla sunan B2B platformudur.</p><h2>Urun ve sektor katalogu</h2><p>Savunma sanayii, belediye, lunapark, peyzaj ve ozel uretim kategorileri; urun galerileri, malzeme bilgisi ve kullanim alanlariyla yonetilebilir yapida sunulur.</p><h2>Endustriyel cozumler</h2><p>Malzeme secimi, muhendislik, prototipleme ve seri uretim yetkinlikleri sektor bazli cozum sayfalarinda anlatilir.</p><h2>Proje bazli teklif akisi</h2><p>Alicilar malzeme tipi, olcu, adet, termin ve uygulama kosullarina gore urun, servis, muhendislik veya yedek parca talebi olusturabilir.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Fastify, Bun, Drizzle ORM ve MySQL ile gelistirilen sistem; cok dilli arayuz, ayri veritabani, yonetim paneli, teknik SEO ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'B2B / Endustriyel Uretim', client_name: 'MOE Karbonkompozit',
  featured_image: '/uploads/portfolio/karbonkompozit/01-home.png',
  featured_image_alt: 'Karbonkompozit CTP ve karbon fiber B2B platformu',
  website_url: 'https://www.karbonkompozit.com.tr/tr', demo_url: 'https://www.karbonkompozit.com.tr/tr',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Cok Dilli B2B Katalog', 'Teklif ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'next-intl'],
  title: 'Karbonkompozit - CTP ve Karbon Fiber B2B Katalog Platformu', slug,
  summary: 'Kompozit urun katalogu, endustriyel cozumler, teknik urun anlatimi ve proje bazli teklif akisini birlestiren cok dilli B2B platformu.',
  content,
  meta_title: 'Karbonkompozit B2B Katalog Platformu | GZL Teknoloji',
  meta_description: 'Karbon fiber ve CTP urun katalogu, endustriyel cozumler, muhendislik ve proje bazli teklif akisini birlestiren B2B platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Karbonkompozit ana sayfa', 'Karbon fiber, CTP ve cam elyaf kompozit cozumleri'],
  ['02-products.png', 'Karbonkompozit urun katalogu', 'Endustriyel kompozit urunleri ve teknik katalog'],
  ['03-product-detail.png', 'Savunma sanayii kompozit parcalari', 'Urun galerisi, teknik kapsam ve uygulama alanlari'],
  ['04-solutions.png', 'Karbonkompozit uygulama cozumleri', 'Sektor bazli malzeme ve uretim yetkinlikleri'],
  ['05-offer.png', 'Karbonkompozit teklif talebi', 'Urun, muhendislik, servis ve yedek parca teklif akisi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/karbonkompozit/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/karbonkompozit');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'karbonkompozit-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
