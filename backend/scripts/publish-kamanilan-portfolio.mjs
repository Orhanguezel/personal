import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/kamanilan/assets');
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
const slug = 'kamanilan-yerel-ilan-ve-pazaryeri-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://www.kamanilan.com');
const content = '<h2>Kaman icin yerel dijital pazar</h2><p><strong>Kaman Ilan</strong>, Kaman ve Kirsehir cevresindeki uretici, esnaf ve bireysel kullanicilari tek bir yerel ilan platformunda bulusturur. Kaman cevizi ve yeni mahsul urunlerinden emlak, arac, is ve hizmet ilanlarina kadar bolgesel ticareti dijital vitrine tasir.</p><h2>Ilan kesfi ve kategori yapisi</h2><p>Kullanicilar kategori, konum ve anahtar kelimeyle ilan arayabilir; yeni ve one cikan ilanlari filtreleyebilir, favorilerine ekleyebilir ve ilan sahibiyle dogrudan iletisime gecebilir.</p><h2>Guvenli ilan ve magaza akisi</h2><p>Uyelik, sosyal giris, ilan olusturma, medya yukleme, magaza profili ve gercek sahip dogrulamasi ayni akista calisir. Yonetim paneli ilan, kullanici, kategori, reklam, duyuru ve icerik kontrollerini merkezilestirir.</p><h2>Yerel marka ve icerik</h2><p>Kaman cevizinin cografi isaret ve hasat donemi anlatimi; haber, duyuru ve kurumsal sayfalarla birlikte bolgenin dijital kimligini destekler.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Fastify, Bun, Drizzle ORM ve MySQL ile gelistirilen platform; Cloudinary medya, bildirim, e-posta, Google OAuth ve Iyzico odeme altyapilarini kapsar. Responsive vitrin, yonetim paneli, teknik SEO ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'Pazaryeri / Yerel Ilan', client_name: 'Kaman Ilan',
  featured_image: '/uploads/portfolio/kamanilan/01-home.png',
  featured_image_alt: 'Kaman Ilan yerel ilan ve pazaryeri platformu ana sayfasi',
  website_url: 'https://www.kamanilan.com', demo_url: 'https://www.kamanilan.com',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Ilan ve Magaza Yonetimi', 'Odeme ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'Cloudinary', 'Iyzico'],
  title: 'Kamanİlan - Yerel İlan ve Pazaryeri Platformu', slug,
  summary: 'Kaman ve Kirsehir icin kategori, konum, magaza, uyelik ve ilan yonetimini birlestiren; yerel uretici ve alicilari bulusturan dijital pazaryeri.',
  content,
  meta_title: 'Kamanİlan Yerel İlan Platformu | GZL Teknoloji',
  meta_description: 'Kaman ve Kirsehir icin kategori, konum, magaza, uyelik, ilan ve yonetim panelini birlestiren yerel dijital pazaryeri vaka calismasi.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Kaman Ilan ana sayfa', 'Kaman cevizi ve yeni hasat ilanlari icin yerel vitrin'],
  ['02-listings.png', 'Kaman Ilan ilan listesi', 'Kategori, konum ve siralama filtreli ilan kesfi'],
  ['04-post.png', 'Kaman Ilan giris akisi', 'Ilan verme oncesi guvenli uyelik ve sosyal giris'],
  ['05-about.png', 'Kaman Ilan hakkimizda', 'Yerel ticaret ve Kaman markasi odakli kurumsal anlatim'],
  ['06-contact.png', 'Kaman Ilan iletisim', 'Yerel kullanicilar icin iletisim ve destek formu'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/kamanilan/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/kamanilan');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'kamanilan-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
