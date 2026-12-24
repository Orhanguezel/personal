import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/geoserra/assets');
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
const slug = 'geoserra-yapay-zeka-aramalari-icin-geo-seo-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://geoserra.com');
const content = '<h2>Yapay zeka aramalarinda gorunurluk olcumu</h2><p><strong>GeoSerra</strong>, web sitelerinin Google AI Overviews, ChatGPT, Perplexity ve benzeri cevap motorlarinda bulunabilirlik ve alintilanabilirlik durumunu inceleyen canli bir GEO ve teknik SEO analiz platformudur.</p><h2>Aciklanabilir analiz modeli</h2><p>Tek bir puan gostermek yerine AI gorunurlugu, marka otoritesi, icerik kalitesi, teknik temel, semantik isaretleme ve tarayici erisimi gibi basliklari ayri ayri inceler. Her bulgu, neden onemli oldugu ve nasil duzeltilecegiyle birlikte sunulur.</p><h2>Rapor ve aksiyon plani</h2><p>Kullanicilar alan adlarini analiz ederek onceliklendirilmis iyilestirme maddelerine ulasir. Ucretli paketlerde PDF rapor, yeniden analiz ve daha kapsamli denetimler sunulur.</p><h2>SaaS urun altyapisi</h2><p>Uyelik, Google ile giris, cok dilli arayuz, para birimi secimi, paket ve odeme akislari ayni urun deneyiminde birlestirildi. Responsive arayuz, teknik SEO, yapilandirilmis veri ve canli sunucu kurulumu dahil olarak yayindadir.</p><h2>Teknik teslim</h2><p>Next.js, TypeScript, Fastify, MySQL, Python, Lighthouse ve Playwright tabanli analiz hatti; web tarama, puanlama, raporlama ve PDF uretimini uctan uca yonetir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'SaaS / GEO ve SEO Analizi', client_name: 'GeoSerra',
  featured_image: '/uploads/portfolio/geoserra/01-home.png',
  featured_image_alt: 'GeoSerra yapay zeka arama gorunurlugu analiz platformu ana sayfasi',
  website_url: 'https://geoserra.com', demo_url: 'https://geoserra.com/analyze',
  services: ['UI/UX', 'SaaS Gelistirme', 'GEO ve Teknik SEO Analizi', 'Raporlama ve Sunucu Kurulumu'],
  techs: ['Next.js', 'TypeScript', 'Fastify', 'MySQL', 'Python', 'Lighthouse', 'Playwright'],
  title: 'GeoSerra - Yapay Zekâ Aramaları İçin GEO ve SEO Platformu', slug,
  summary: 'Web sitelerinin yapay zeka aramalarindaki gorunurlugunu teknik, icerik ve otorite boyutlariyla analiz eden; oncelikli aksiyon plani uretebilen SaaS platformu.',
  content,
  meta_title: 'GeoSerra GEO Analiz Platformu | GZL Teknoloji',
  meta_description: 'AI aramalarinda gorunurluk, teknik SEO, semantik veri, tarayici erisimi ve aksiyon plani sunan GeoSerra SaaS platformu vaka calismasi.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'GeoSerra ana sayfa', 'AI aramalarindaki gorunurlugu olcmeye yonelik urun vitrini'],
  ['02-analyze.png', 'GeoSerra analiz formu', 'Alan adi ve e-posta ile baslatilan GEO ve SEO analizi'],
  ['04-pricing.png', 'GeoSerra fiyatlandirma', 'Analiz kapsamlarina gore SaaS paketleri'],
  ['05-about.png', 'GeoSerra hakkimizda', 'Urunun AI gorunurlugu problemi ve olcum yaklasimi'],
  ['06-login.png', 'GeoSerra giris ekrani', 'Google veya e-posta ile guvenli hesap girisi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/geoserra/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/geoserra');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'geoserra-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
