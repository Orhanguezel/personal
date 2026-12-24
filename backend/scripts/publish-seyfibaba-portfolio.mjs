import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/seyfibaba/assets');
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
const slug = 'seyfibaba-cok-saticili-e-ticaret-pazaryeri-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://seyfibaba.com');
const content = '<h2>Turkiye odakli cok saticili pazaryeri</h2><p><strong>Seyfibaba</strong>, kuafor ekipmani ve kozmetik urunlerini cok saticili bir katalog, odeme ve siparis altyapisinda birlestiren e-ticaret platformudur.</p><h2>Urun ve kategori deneyimi</h2><p>Binlerce urun kategori, filtre, arama, karsilastirma ve detay sayfalariyla sunulur. Sepet, favori, siparis ve kargo takip akislari ayni musteri deneyiminde calisir.</p><h2>Satici ve pazar yeri altyapisi</h2><p>Satici kaydi, KYC, toplu urun aktarimi, stok uyarilari ve satici paneli pazar yerinin operasyon katmanini olusturur.</p><h2>Odeme ve AI entegrasyonlari</h2><p>Iyzico alt uye isyeri modeli komisyon bolusturmeyi destekler. OpenAI, Claude ve Groq entegrasyonlari urun basligi, aciklamasi ve SEO icerigi uretilmesine yardim eder.</p><h2>Teknik teslim</h2><p>Next.js 15, React, Laravel 10, MySQL ve Redux Toolkit ile gelistirilen platform; SMS OTP, Pusher bildirimleri, admin/satici panelleri, teknik SEO, HTTPS ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'E-Ticaret / Pazaryeri', client_name: 'Seyfibaba',
  featured_image: '/uploads/portfolio/seyfibaba/01-home.png',
  featured_image_alt: 'Seyfibaba cok saticili e-ticaret pazaryeri',
  website_url: 'https://seyfibaba.com', demo_url: 'https://seyfibaba.com',
  services: ['Frontend ve Backend Gelistirme', 'Pazaryeri ve Odeme Entegrasyonu', 'AI Entegrasyonu', 'Yonetim ve Satici Paneli'],
  techs: ['Next.js 15', 'React', 'Laravel 10', 'PHP', 'MySQL', 'Redux Toolkit', 'Iyzico', 'Pusher'],
  title: 'Seyfibaba - Cok Saticili E-Ticaret ve Pazaryeri Platformu', slug,
  summary: 'Cok saticili urun katalogu, Iyzico alt uye isyeri odemesi, satici kaydi ve AI destekli urun icerigini birlestiren pazaryeri.',
  content,
  meta_title: 'Seyfibaba Cok Saticili Pazaryeri | GZL Teknoloji',
  meta_description: 'Cok saticili e-ticaret, Iyzico pazar yeri odemesi, satici KYC, siparis yonetimi ve AI urun icerik altyapisini birlestiren platform.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Seyfibaba ana sayfa', 'Kuafor ekipmani ve kozmetik odakli pazaryeri'],
  ['02-products.png', 'Seyfibaba urun katalogu', 'Kategori, filtre ve siralamali cok saticili katalog'],
  ['03-product-detail.png', 'Seyfibaba urun detayi', 'Urun bilgisi, fiyat, adet ve sepete ekleme akisi'],
  ['04-category.png', 'Seyfibaba kategori sayfasi', 'Kuafor ekipmanlari kategori ve urun kesfi'],
  ['05-seller-signup.png', 'Seyfibaba satici kaydi', 'Firma ve yetkili bilgileriyle pazar yerine katilim'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/seyfibaba/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/seyfibaba');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'seyfibaba-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
