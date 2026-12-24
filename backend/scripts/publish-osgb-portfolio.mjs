import { readFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const imageDir = process.env.PORTFOLIO_IMAGE_DIR || path.resolve('../docs/projects/osgb/assets');

async function loadEnv(file) {
  const text = await readFile(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match || process.env[match[1]]) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

await loadEnv(path.resolve('.env'));

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error('ADMIN_EMAIL ve ADMIN_PASSWORD gerekli.');

async function request(url, init = {}) {
  const response = await fetch(`${base}${url}`, {
    ...init,
    headers: { 'Accept-Language': 'tr', ...(init.headers || {}) },
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(`${init.method || 'GET'} ${url}: ${response.status} ${text.slice(0, 500)}`);
  return data;
}

const auth = await request('/auth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ grant_type: 'password', email, password }),
});
const token = auth.access_token || auth.token || auth.data?.access_token;
if (!token) throw new Error('Yonetici erisim anahtari alinamadi.');
const authorization = { Authorization: `Bearer ${token}` };

const projects = await request('/projects?limit=100');
const list = Array.isArray(projects) ? projects : (projects.items || projects.data || []);
const slug = 'aktif-osgb-yonetim-platformu';
let project = list.find((item) => item.slug === slug);

const content = '<h2>OSGB operasyonlarının tek merkezden yönetimi</h2><p><strong>Aktif OSGB</strong> için firma, çalışan, atama, saha ziyareti, sağlık, evrak, teklif ve finans süreçlerini aynı veri modeli üzerinde birleştiren uçtan uca bir yönetim platformu geliştirdik.</p><h2>İSG-KATİP ve saha süreçleri</h2><p>İSG-KATİP dökümleri tekrar yüklenebilen ve yalnızca farkları uygulayan mutabakat akışıyla işlenir. Ziyaret planları uzman, hekim, firma ve dönem bazında takip edilir; saha kapanışlarında delil ve evrak ilişkisi korunur.</p><h2>Sağlık, evrak ve operasyon modülleri</h2><p>Süreli belgeler, sağlık taramaları, hekim işlemleri, görevler, teklifler, tahsilatlar ve personel süreçleri rol bazlı yetkilendirmeyle yönetilir. Dashboard, geciken işleri ve operasyon sinyallerini yöneticilere tek görünümde sunar.</p><h2>Teknik teslim ve canlıya alma</h2><p>Next.js, React, TypeScript ve MySQL ile geliştirilen sistem; API, kurumsal web sitesi, yönetim paneli, Nginx, HTTPS, bildirim ve üretim kurulumu dahil olarak teslim edildi.</p><h2>Öne çıkan kazanımlar</h2><ul><li>Dağınık Excel ve dosya süreçlerinin tek panelde birleşmesi</li><li>Mükerrer kayıt oluşturmayan İSG-KATİP mutabakatı</li><li>Firma, çalışan, atama ve ziyaret verilerinin ilişkili takibi</li><li>Rol bazlı, denetlenebilir çalışma ortamı</li><li>Kurumsal web sitesiyle bütünleşik içerik yönetimi</li></ul><h2>Sık sorulan sorular</h2><h3>Sistem hangi ekipler için geliştirildi?</h3><p>Yönetici, iş güvenliği uzmanı, işyeri hekimi, sağlık personeli, satış ve operasyon ekipleri için.</p><h3>Excel aktarımı destekleniyor mu?</h3><p>Evet. İSG-KATİP ve operasyon verileri kontrollü içe aktarma akışlarıyla işlenir.</p>';
const payload = {
  locale: 'tr', is_published: true, is_featured: true,
  display_order: project?.display_order ?? (Math.max(0, ...list.map((item) => Number(item.display_order) || 0)) + 10),
  category: 'SaaS / Yönetim Yazılımı', client_name: 'Aktif OSGB',
  featured_image: '/uploads/portfolio/osgb/01-aktif-osgb-web.png',
  featured_image_alt: 'Aktif OSGB kurumsal web sitesi ve iş sağlığı güvenliği hizmetleri',
  website_url: 'https://aktifosgb.org', demo_url: 'https://osgb.tech',
  services: ['Analiz', 'UI/UX', 'Full-Stack Geliştirme', 'Sunucu Kurulumu'],
  techs: ['Next.js', 'React', 'TypeScript', 'MySQL', 'Nginx'],
  title: 'Aktif OSGB — İş Sağlığı ve Güvenliği Yönetim Platformu', slug,
  summary: 'Firma, İSG-KATİP, saha, sağlık, evrak, teklif ve finans süreçlerini tek panelde birleştiren uçtan uca OSGB yönetim yazılımı.',
  content,
  meta_title: 'Aktif OSGB Yönetim Yazılımı | GZL Teknoloji',
  meta_description: 'İSG-KATİP, saha ziyaretleri, sağlık, evrak, teklif ve finans süreçlerini tek panelde birleştiren OSGB yönetim platformu.',
};

if (!project) {
  project = await request('/admin/projects', {
    method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
} else {
  project = await request(`/admin/projects/${project.id}`, {
    method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
}
const projectId = project.id || project.data?.id || list.find((item) => item.slug === slug)?.id;
if (!projectId) throw new Error('Proje kimligi alinamadi.');

const imageFiles = [
  ['01-aktif-osgb-web.png', 'Aktif OSGB kurumsal web sitesi', 'Aktif OSGB kurumsal web sitesi ve hizmet tanıtımı'],
];

let attached = 0;
const existingImages = await request(`/admin/projects/${projectId}/images`, { headers: authorization });
const desiredFiles = new Set(imageFiles.map(([fileName]) => fileName));
for (const image of (Array.isArray(existingImages) ? existingImages : [])) {
  const fileName = String(image.image_url || '').split('/').pop();
  if (fileName && !desiredFiles.has(fileName)) {
    await request(`/admin/projects/${projectId}/images/${image.id}`, {
      method: 'DELETE', headers: authorization,
    });
  }
}
for (const [fileName, alt, caption] of imageFiles) {
  const publicImageUrl = `/uploads/portfolio/osgb/${fileName}`;
  const existingImage = (Array.isArray(existingImages) ? existingImages : []).find((image) =>
    String(image.image_url || '').endsWith(`/${fileName}`),
  );
  if (existingImage) {
    await request(`/admin/projects/${projectId}/images/${existingImage.id}`, {
      method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: 'tr', image_url: publicImageUrl, display_order: attached, is_active: true, alt, caption }),
    });
    attached += 1;
    continue;
  }
  const form = new FormData();
  form.append('file', Bun.file(path.join(imageDir, fileName)), fileName);
  form.append('bucket', 'media');
  form.append('folder', 'portfolio/osgb');
  form.append('metadata', JSON.stringify({ alt, caption, source: 'osgb-portfolio' }));
  const asset = await request('/admin/storage/assets', { method: 'POST', headers: authorization, body: form });
  const assetId = asset.id || asset.data?.id;
  if (!assetId) throw new Error(`${fileName} icin depolama yaniti eksik.`);
  await request(`/admin/projects/${projectId}/images`, {
    method: 'POST', headers: { ...authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({ locale: 'tr', asset_id: assetId, image_url: publicImageUrl, display_order: attached, is_active: true, alt, caption }),
  });
  attached += 1;
}

console.log(JSON.stringify({ ok: true, projectId, slug, attached }));
