import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/promats-web/assets');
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
const slug = 'promats-otomotiv-urunleri-web-platformu';
let project = projects.find((item) => item.slug === slug);
const content = '<h2>Premium otomotiv urunlerinin dijital vitrini</h2><p><strong>Promats</strong> icin urun serilerini, uretim yetkinligini ve kurumsal marka anlatimini tek, hizli ve mobil uyumlu platformda birlestirdik.</p><h2>Dinamik urun katalogu</h2><p>Urun serileri, renk secenekleri ve detay icerikleri yonetilebilir veri yapisindan sunulur. Ziyaretci urun ailesinden detay sayfasina kesintisiz ilerler.</p><h2>Cok dilli kurumsal yapi</h2><p>Turkce ve Ingilizce icerik, yerellesmis sayfa adresleri ve arama motoru metadata alanlariyla ihracat odakli marka iletisimini destekler.</p><h2>Teklif ve iletisim akisi</h2><p>Iletisim ve urun odakli talep formlari yonetim altyapisina baglidir. Web icerikleri Paspas ERP ile ortak yonetim merkezinden guncellenebilir.</p><h2>Teknik teslim</h2><p>Next.js, React, TypeScript, Fastify, MySQL ve Bun ile gelistirilen platform; performans, SEO, mobil uyumluluk, HTTPS ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'Kurumsal Web / Otomotiv', client_name: 'Promats',
  featured_image: '/uploads/portfolio/promats/01-anasayfa.png',
  featured_image_alt: 'Promats premium otomotiv paspaslari web sitesi',
  website_url: 'https://promats.com.tr/tr', demo_url: 'https://promats.com.tr/tr',
  services: ['UI/UX', 'Full-Stack Gelistirme', 'Cok Dilli Web', 'SEO ve Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'MySQL', 'Drizzle ORM', 'Bun'],
  title: 'Promats - Cok Dilli Otomotiv Urunleri Web Platformu', slug,
  summary: 'Premium otomotiv paspaslari icin urun serileri, uretim anlatimi ve teklif akisini birlestiren cok dilli kurumsal web platformu.',
  content,
  meta_title: 'Promats Otomotiv Web Platformu | GZL Teknoloji',
  meta_description: 'Promats icin dinamik urun katalogu, cok dilli icerik, teklif akisi ve yonetim entegrasyonuyla gelistirilen otomotiv web platformu.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-anasayfa.png', 'Promats ana sayfa', 'Premium otomotiv paspaslari canli ana sayfa'],
  ['02-urunler.png', 'Promats urun serileri', 'Araca ozel paspas serileri ve urun gamı'],
  ['03-urun-detay.png', 'Promats Maximum serisi', 'Urun ozellikleri ve renk secenekleri'],
  ['04-uretim.png', 'Promats uretim sayfasi', 'Formulden nihai urune uretim sureci'],
  ['05-iletisim.png', 'Promats iletisim formu', 'Urun ve teklif talepleri icin iletisim akisi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) {
    await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
  }
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/promats/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/promats');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'promats-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
