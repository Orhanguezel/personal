import { readFile } from 'node:fs/promises';

const base = process.env.PORTFOLIO_API_BASE || 'http://127.0.0.1:8102/api';
const envText = await readFile('.env', 'utf8');
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (!match || process.env[match[1]]) continue;
  let value = match[2].trim();
  if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
  process.env[match[1]] = value;
}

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
  body: JSON.stringify({
    grant_type: 'password',
    email: process.env.ADMIN_EMAIL || process.env.SEED_ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD,
  }),
});
const token = auth.access_token || auth.data?.access_token;
if (!token) throw new Error('Yonetici erisim anahtari alinamadi.');
const authorization = { Authorization: `Bearer ${token}` };
const response = await request('/projects?limit=100');
const projects = Array.isArray(response) ? response : (response.items || response.data || []);
const slug = 'trackpulse-web-analitik-donusum-izleme-platformu';
const project = projects.find((item) => item.slug === slug);
if (!project) throw new Error(`Proje bulunamadi: ${slug}`);

await request(`/admin/projects/${project.id}`, {
  method: 'PATCH',
  headers: { ...authorization, 'Content-Type': 'application/json' },
  body: JSON.stringify({ locale: 'tr', is_published: false, is_featured: false }),
});

console.log(JSON.stringify({ ok: true, projectId: project.id, slug, is_published: false }));
