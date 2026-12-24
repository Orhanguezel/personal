import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/tanitio/assets');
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
  body: JSON.stringify({ grant_type: 'password', email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
});
const token = auth.access_token || auth.data?.access_token;
if (!token) throw new Error('Yonetici erisim anahtari alinamadi.');
const authorization = { Authorization: `Bearer ${token}` };
const response = await request('/projects?limit=100');
const projects = Array.isArray(response) ? response : (response.items || response.data || []);
const slug = 'tanitio-pazarlama-operasyon-platformu';
let project = projects.find((item) => item.slug === slug);
const content = '<h2>Pazarlama operasyonlarının tek merkezde yönetimi</h2><p><strong>Tanitio</strong>; sosyal yayın, reklam, analitik, arama görünürlüğü ve rakip istihbaratını çoklu marka yapısında birleştiren AI destekli pazarlama operasyon platformudur.</p><h2>İçerik ve kanal yönetimi</h2><p>İçerik planlama, takvim, zamanlanmış yayın ve platform bağlantıları tenant bazlı çalışır. Facebook, Instagram, LinkedIn, X, YouTube ve Telegram akışları aynı operasyon bağlamında yönetilir.</p><h2>Analitik ve rakip istihbaratı</h2><p>GA4, Google Ads, Search Console ve Tag Manager verileri tek çalışma alanında izlenir. Rakip içerik, reklam ve hareketleri kanıtlarıyla birlikte değerlendirilir.</p><h2>Kontrollü AI operasyonu</h2><p>AI önerileri doğrudan canlıya uygulanmaz. Her değişiklik taslak, doğrulama, dry-run ve açık kullanıcı onayı adımlarından geçer; sonuç audit iziyle saklanır.</p><h2>Teknik teslim</h2><p>Next.js 16, React 19, TypeScript, Fastify, Drizzle ORM, MySQL ve Bun ile geliştirilen çok kiracılı SaaS; canlı site, ayrı yönetim paneli, API, zamanlanmış görevler ve üretim kurulumu dahil olarak çalışmaktadır.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? Math.max(0, ...projects.map((item) => Number(item.display_order) || 0)) + 10,
  category: 'SaaS / Pazarlama Teknolojisi', client_name: 'Tanitio',
  featured_image: '/uploads/portfolio/tanitio/01-tanitio-canli-landing.png',
  featured_image_alt: 'Tanitio AI destekli pazarlama operasyon platformu',
  website_url: 'https://tanitio.com', demo_url: 'https://tanitio.com',
  services: ['Ürün Tasarımı', 'Full-Stack Geliştirme', 'API Entegrasyonları', 'Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'Fastify', 'MySQL', 'Drizzle ORM', 'Bun'],
  title: 'Tanitio — AI Destekli Pazarlama Operasyon Platformu', slug,
  summary: 'Sosyal yayın, reklam, analitik ve rakip istihbaratını çoklu marka yapısında birleştiren, onay kontrollü AI destekli SaaS platformu.',
  content,
  meta_title: 'Tanitio Pazarlama Operasyon Platformu | GZL Teknoloji',
  meta_description: 'Sosyal medya, reklam, analitik, rakip istihbaratı ve onay kontrollü AI operasyonlarını tek panelde birleştiren çok kiracılı SaaS.',
};
project = await request(project ? `/admin/projects/${project.id}` : '/admin/projects', {
  method: project ? 'PATCH' : 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
const projectId = project.id || project.data?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');
const imageFiles = [
  ['01-tanitio-canli-landing.png', 'Tanitio canlı ürün sitesi', 'AI destekli pazarlama operasyon merkezinin canlı ürün anlatımı'],
  ['02-operasyon-katmanlari.png', 'Tanitio operasyon katmanları', 'Yayın, ölçüm, analiz ve uygulama iş akışı'],
  ['03-rakip-istihbarati.png', 'Tanitio rakip istihbaratı', 'Rakip içerik ve hareketlerini kanıtlarıyla izleme'],
  ['04-entegrasyon-nehri.png', 'Tanitio entegrasyonları', 'Sosyal, reklam ve ölçüm kanallarını birleştiren veri akışı'],
  ['05-ai-onayli-degisiklik.png', 'Tanitio kontrollü AI operasyonu', 'Dry-run, kullanıcı onayı ve audit iziyle güvenli değişiklik süreci'],
];
const existing = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
for (const image of (Array.isArray(existing) ? existing : [])) {
  if (!imageFiles.some(([file]) => String(image.image_url || '').endsWith(`/${file}`))) {
    await request(`/admin/projects/${projectId}/images/${image.id}`, { method: 'DELETE', headers: authorization });
  }
}
let attached = 0;
for (const [fileName, alt, caption] of imageFiles) {
  const publicUrl = `/uploads/portfolio/tanitio/${fileName}`;
  const found = (Array.isArray(existing) ? existing : []).find((image) => String(image.image_url || '').endsWith(`/${fileName}`));
  if (found) {
    await request(`/admin/projects/${projectId}/images/${found.id}`, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media'); form.append('folder', 'portfolio/tanitio');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'tanitio-live-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  await request(`/admin/projects/${projectId}/images`, { method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicUrl, display_order: attached++, is_active: true, alt, caption }) });
}
console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
