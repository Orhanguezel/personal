import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/woody/assets');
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
const slug = 'woody-cok-dilli-egitim-dijital-icerik-platformu';
let project = projects.find((item) => item.slug === slug || item.website_url === 'https://woodyvearkadaslari.com');
const content = '<h2>Okul oncesi Ingilizce icin butunlesik platform</h2><p><strong>Woody ve Arkadaslari</strong>, fiziksel egitim setlerini dijital icerik, ogretmen gelisimi, magaza ve aile odakli programlarla ayni deneyimde birlestirir.</p><h2>Magaza ve egitim setleri</h2><p>Okul, ev ve ozel ders serileri kategori, seviye ve urun sayfalariyla sunulur. Urun icerigi ve arama motoru verisi yonetim panelinden guncellenebilir.</p><h2>Dijital icerik kutuphanesi</h2><p>Storyland, Movieland, Musicland ve kutuphane bolumleri cocuklarin farkli medya turleriyle Ingilizce ogrenmesini destekler.</p><h2>Woody Academy ve icerik merkezi</h2><p>Ogretmen akademisi, Cambridge sertifika sureci ve gelisim programlarini anlatir; blog ise egitimcilere ve ailelere duzenli kaynak sunar.</p><h2>Cok dilli teknik altyapi</h2><p>Next.js 16, React 19, TypeScript, Fastify, Bun ve MySQL ile gelistirilen platform; on dilde yerellesmis rotalar, SSR/SSG, JSON-LD, llms.txt, yonetim paneli ve canli sunucu kurulumu dahil olarak yayindadir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'Egitim Teknolojisi', client_name: 'Mina Yayinevi',
  featured_image: '/uploads/portfolio/woody/01-home.png',
  featured_image_alt: 'Woody ve Arkadaslari cok dilli egitim platformu',
  website_url: 'https://woodyvearkadaslari.com/tr', demo_url: 'https://woodyvearkadaslari.com/tr',
  services: ['Frontend ve Backend Gelistirme', 'Cok Dilli Platform', 'GEO ve Teknik SEO', 'Yonetim Paneli'],
  techs: ['Next.js 16', 'React 19', 'TypeScript', 'Fastify', 'Bun', 'Drizzle ORM', 'MySQL', 'next-intl'],
  title: 'Woody ve Arkadaslari - Cok Dilli Egitim ve Dijital Icerik Platformu', slug,
  summary: 'Okul oncesi Ingilizce setleri, dijital kutuphane, ogretmen akademisi, magaza ve blogu on dilde birlestiren egitim platformu.',
  content,
  meta_title: 'Woody Cok Dilli Egitim Platformu | GZL Teknoloji',
  meta_description: 'Okul oncesi Ingilizce urunleri, dijital icerik kutuphanesi, Woody Academy, magaza ve blogu on dilde birlestiren platform.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-home.png', 'Woody ana sayfa', 'Okul oncesi Ingilizce egitim dunyasi'],
  ['02-store.png', 'Woody Store', 'Okul, ev ve ozel ders egitim setleri'],
  ['03-digital-content.png', 'Woody Digital', 'Storyland, Movieland, Musicland ve dijital kutuphane'],
  ['04-academy.png', 'Woody Academy', 'Ogretmen gelisimi ve Cambridge sertifika sureci'],
  ['05-blog.png', 'Woody Blog', 'Egitimciler ve aileler icin icerik merkezi'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/woody/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/woody');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'woody-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
