import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/gzltemizlik/assets');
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
const slug = 'gzl-temizlik';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://gzltemizlik.com');
const content = '<h2>Temizlik ve apartman yonetimi tek platformda</h2><p><strong>GZL Temizlik</strong>, kurumsal hizmet sitesini teklif toplama, kullanici girisi, apartman ve site yonetimi ile operasyon paneli altyapisiyla birlestiren canli bir hizmet platformudur.</p><h2>Hizmet vitrini ve teklif akisi</h2><p>Ev, ofis, apartman, insaat sonrasi ve periyodik temizlik hizmetleri ayri sayfalarda sunulur. Kullanici ihtiyacini secerek iletisim ve teklif formu uzerinden talebini dogrudan firmaya aktarabilir.</p><h2>Apartman ve sakin deneyimi</h2><p>Apartman yonetimi bolumu bina operasyonunu, sakin iletisimini ve hizmet sureclerini dijital kanala tasir. Uyelik ve giris altyapisi, kullaniciya ozel portal akislari icin guvenli erisim saglar.</p><h2>Operasyon altyapisi</h2><p>Yonetim tarafinda musteri ve mulk kayitlari, personel, atama, is takvimi, gorevler, dokumanlar ve finans akislari tek panelde yonetilebilecek sekilde kurgulandi. Portfoyde gercek ticari veri iceren panel ekranlari yerine guvenli halka acik urun ekranlari kullanildi.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Redux Toolkit, Fastify, Drizzle ORM ve MySQL ile gelistirilen sistem; responsive tasarim, medya yonetimi, e-posta bildirimleri, JWT kimlik dogrulama, teknik SEO ve canli sunucu kurulumunu kapsar.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'Hizmet Platformu / Apartman Yonetimi', client_name: 'GZL Temizlik',
  featured_image: '/uploads/portfolio/gzltemizlik/01-home.png',
  featured_image_alt: 'GZL Temizlik hizmet ve apartman yonetimi platformu ana sayfasi',
  website_url: 'https://gzltemizlik.com', demo_url: 'https://gzltemizlik.com/apartman-yonetimi',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Teklif ve Portal Akislari', 'Operasyon Paneli ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Redux Toolkit', 'Fastify', 'Drizzle ORM', 'MySQL', 'Cloudinary'],
  title: 'GZL Temizlik - Temizlik ve Apartman Yönetimi Platformu', slug,
  summary: 'Kurumsal hizmet vitrini, teklif toplama, kullanici portali ve apartman operasyon altyapisini tek sistemde birlestiren canli hizmet platformu.',
  content,
  meta_title: 'GZL Temizlik ve Apartman Yönetimi Platformu | GZL Teknoloji',
  meta_description: 'Temizlik hizmetleri, teklif toplama, kullanici portali ve apartman operasyon altyapisini birlestiren GZL Temizlik vaka calismasi.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'GZL Temizlik ana sayfa', 'Temizlik ve apartman yonetimi hizmet vitrini'],
  ['02-apartment.png', 'GZL Temizlik apartman yonetimi', 'Apartman ve site yonetimi hizmet akisi'],
  ['03-services.png', 'GZL Temizlik hizmet katalogu', 'Hizmetlerin kart yapisinda sunuldugu katalog'],
  ['04-offer.png', 'GZL Temizlik teklif formu', 'Hizmet secimli hizli teklif ve iletisim akisi'],
  ['06-login.png', 'GZL Temizlik kullanici girisi', 'Portal icin guvenli kullanici giris ekrani'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/gzltemizlik/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/gzltemizlik');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'gzltemizlik-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
