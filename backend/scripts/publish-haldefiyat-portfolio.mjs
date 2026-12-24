import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/haldefiyat/assets');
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
const slug = 'haldefiyat-canli-tarim-fiyatlari-piyasa-analiz-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://haldefiyat.com');
const content = '<h2>Tarim piyasasinda veriye dayali karar</h2><p><strong>HalDeFiyat</strong>, Turkiye genelindeki hal ve piyasa fiyatlarini tek ekranda toplayarak ciftci, tuccar ve sektor profesyonellerine guncel karar destegi sunar.</p><h2>Otomatik veri toplama ve normalizasyon</h2><p>Farkli kaynaklardan gelen urun, hal ve sehir verileri zamanlanmis islerle toplanir, standartlastirilir ve tarihsel seri olarak saklanir. Platform diger tarim uygulamalarina da REST API ile veri saglar.</p><h2>Fiyat takibi ve analiz</h2><p>Urun detaylarinda guncel ortalama, en dusuk ve en yuksek fiyatlar ile 7, 30 ve 90 gunluk trendler izlenir. Karsilastirma araci birden fazla urun veya hali ayni grafikte degerlendirir.</p><h2>Harita, alarm ve piyasa icerigi</h2><p>Turkiye fiyat haritasi iller arasindaki farki gorsellestirir. Fiyat alarmlari, ilanlar, firma dizini ve duzenli piyasa analizleri veri platformunu operasyonel bir tarim merkezine donusturur.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Fastify, Bun, Drizzle ORM ve MySQL ile gelistirilen sistem; yonetim paneli, SEO, otomatik veri isleme, API ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'SaaS / Tarim Verisi', client_name: 'HalDeFiyat',
  featured_image: '/uploads/portfolio/haldefiyat/01-anasayfa.png',
  featured_image_alt: 'HalDeFiyat canli tarim fiyatlari platformu',
  website_url: 'https://haldefiyat.com', demo_url: 'https://haldefiyat.com',
  services: ['Urun Tasarimi', 'Full-Stack Gelistirme', 'Veri Otomasyonu', 'API ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL'],
  title: 'HalDeFiyat - Canli Tarim Fiyatlari ve Piyasa Analiz Platformu', slug,
  summary: 'Hal ve piyasa verilerini otomatik toplayan; fiyat takibi, trend analizi, karsilastirma, harita ve alarm sunan tarim veri platformu.',
  content,
  meta_title: 'HalDeFiyat Tarim Fiyatlari Platformu | GZL Teknoloji',
  meta_description: 'Gunluk hal fiyatlari, urun trendleri, fiyat karsilastirma, Turkiye haritasi ve veri APIlerini birlestiren tarim piyasa analiz platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-anasayfa.png', 'HalDeFiyat ana sayfa', 'Turkiye gunluk sebze ve meyve fiyatlari'],
  ['02-fiyatlar.png', 'HalDeFiyat fiyat listesi', 'Urun ve sehir bazli guncel fiyat arama ve filtreleme'],
  ['03-urun-trend.png', 'HalDeFiyat urun trendi', 'Domates fiyatlarinin tarihsel trend analizi'],
  ['04-karsilastirma.png', 'HalDeFiyat karsilastirma', 'Urun ve hal fiyatlarini ayni grafikte karsilastirma'],
  ['05-hal-haritasi.png', 'HalDeFiyat Turkiye haritasi', 'Il bazli fiyat endeksi ve hal piyasa haritasi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/haldefiyat/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/haldefiyat');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'haldefiyat-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
