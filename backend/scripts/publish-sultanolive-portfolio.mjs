import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/sultanolive/assets');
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
const slug = 'sultan-olive-cok-dilli-zeytin-zeytinyagi-b2b-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://www.sultanolive.com');
const content = '<h2>Zeytin ve zeytinyagi ihracati icin dijital vitrin</h2><p><strong>Sultan Olive</strong>, sofralik zeytin, zeytinyagi ve gurme urunleri uluslararasi alicilarla bulusturan cok dilli B2B katalog ve teklif platformudur.</p><h2>Dinamik urun katalogu</h2><p>Urun gruplari, ambalaj secenekleri, urun galerileri ve tedarik bilgileri yonetilebilir bir katalog yapisinda sunulur. Perakende, HoReCa, distribütor ve private label alicilarina ayni platformdan hitap edilir.</p><h2>Uretim ve marka anlatimi</h2><p>Zeytinliklerden yag cikarma teknolojisine kadar uretim sureci, gercek gorseller ve ihracat odakli kurumsal icerikle anlatilir.</p><h2>DDP teklif ve private label akisi</h2><p>Alicilar urun tipi, miktar, hedef ulke ve teknik gereksinimlerini ayrintili RFQ formuyla iletir. Private label ve teslimat beklentileri teklif surecine dahil edilir.</p><h2>Teknik teslim</h2><p>Next.js 16, React 19, TypeScript, Fastify, Bun, Drizzle ORM ve MySQL ile gelistirilen platform; cok dilli arayuz, yonetim paneli, teknik SEO, HTTPS ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'B2B / Gida Ihracati', client_name: 'Sultan Olive',
  featured_image: '/uploads/portfolio/sultanolive/01-home.png',
  featured_image_alt: 'Sultan Olive cok dilli zeytin ve zeytinyagi platformu',
  website_url: 'https://www.sultanolive.com/en', demo_url: 'https://www.sultanolive.com/en',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Cok Dilli Ihracat Katalogu', 'SEO ve Sunucu Kurulumu'],
  techs: ['Next.js 16', 'React 19', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'next-intl'],
  title: 'Sultan Olive - Cok Dilli Zeytin ve Zeytinyagi B2B Platformu', slug,
  summary: 'Zeytin, zeytinyagi ve gurme urun katalogunu private label, uretim anlatimi ve DDP teklif akisi ile birlestiren cok dilli B2B platformu.',
  content,
  meta_title: 'Sultan Olive B2B Ihracat Platformu | GZL Teknoloji',
  meta_description: 'Cok dilli zeytin ve zeytinyagi katalogu, private label, uretim anlatimi ve DDP teklif akisini birlestiren B2B platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Sultan Olive ana sayfa', 'Premium zeytinyagi urunleri ve marka vitrini'],
  ['02-products.png', 'Sultan Olive urun katalogu', 'Zeytinyagi, sofralik zeytin ve gurme urun gruplari'],
  ['03-product-detail.png', 'Sultan Olive urun detayi', 'Sofralik zeytin urun anlatimi ve ambalaj bilgileri'],
  ['04-production.png', 'Sultan Olive uretim sureci', 'Zeytinden son urune kontrollu uretim anlatimi'],
  ['05-request-quote.png', 'Sultan Olive DDP teklif formu', 'Uluslararasi alicilar icin RFQ ve private label akisi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/sultanolive/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/sultanolive');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'sultanolive-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
