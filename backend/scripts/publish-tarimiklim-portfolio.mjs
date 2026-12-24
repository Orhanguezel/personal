import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/tarimiklim/assets');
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
const slug = 'tarim-iklim-tarimsal-hava-don-riski-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://tarimiklim.com');
const content = '<h2>Tarimsal hava verisinden erken uyariya</h2><p><strong>Tarim Iklim</strong>, konuma dayali hava tahminini zirai risk baglaminda yorumlayarak ureticinin don, yagis, sicaklik ve nem degisimlerine daha erken hazirlanmasini saglar.</p><h2>Yedi gunluk tahmin ve don risk skoru</h2><p>Sehir ve konum bazli tahminlerde minimum ve maksimum sicaklik, yagis, nem ve ruzgar verileri birlikte sunulur. Don riski 0-100 skoruyla ve tarimsal aciklamayla degerlendirilir.</p><h2>API ve gomulebilir widget</h2><p>Ik­lim verisi REST API ve markaya ozel widgetlarla diger tarim urunlerine aktarilir. Bu yapi sera, fide, tarla ve karar destek uygulamalarina ortak bir veri katmani saglar.</p><h2>Otomasyon ve bildirim</h2><p>Zamanlanmis veri guncelleme, BullMQ/Redis isleri ve Telegram bildirim altyapisi kritik hava degisimlerini operasyonel uyariya donusturur.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Fastify, Bun, Drizzle ORM, MySQL, BullMQ ve Redis ile gelistirilen platform; cok dilli arayuz, API, yonetim altyapisi ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'SaaS / Tarim Verisi', client_name: 'Tarim Iklim',
  featured_image: '/uploads/portfolio/tarimiklim/01-anasayfa.png',
  featured_image_alt: 'Tarim Iklim tarimsal hava ve don riski platformu',
  website_url: 'https://tarimiklim.com/tr', demo_url: 'https://tarimiklim.com/tr',
  services: ['Urun Tasarimi', 'Full-Stack Gelistirme', 'Hava Verisi Entegrasyonu', 'API ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'BullMQ', 'Redis'],
  title: 'Tarim Iklim - Tarimsal Hava ve Don Riski Platformu', slug,
  summary: 'Konuma dayali hava tahmini, zirai don risk skoru, erken uyari ve diger tarim urunleri icin API/widget hizmeti sunan iklim platformu.',
  content,
  meta_title: 'Tarim Iklim Hava ve Don Riski Platformu | GZL Teknoloji',
  meta_description: 'Yedi gunluk tarimsal hava tahmini, zirai don risk skoru, erken uyari, API ve widget hizmetlerini birlestiren iklim platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-anasayfa.png', 'Tarim Iklim ana sayfa', 'Tarimsal hava verisi ve erken don riski uyarisi'],
  ['02-hava-durumu.png', 'Antalya tarimsal hava tahmini', 'Yedi gunluk sicaklik, yagis, nem, ruzgar ve don riski'],
  ['03-don-uyarisi.png', 'Tarim Iklim don uyarisi', 'Konum bazli zirai don riski sorgulama'],
  ['04-antalya-don-riski.png', 'Antalya zirai don riski', 'Sehir bazli risk skoru ve tarimsal aciklama'],
  ['05-moduller-api.png', 'Tarim Iklim veri katmani', 'API, widget ve ortak tarim ekosistemi modulleri'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/tarimiklim/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/tarimiklim');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'tarimiklim-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
