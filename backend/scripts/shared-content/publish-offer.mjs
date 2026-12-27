// Publish a product page and its packages through the shared-content writer API.
//   node backend/scripts/shared-content/publish-offer.mjs <offer directory> [--apply]
// Without --apply it only reads and lists the changes. CONTENT_API, CONTENT_ADMIN_EMAIL and
// CONTENT_ADMIN_PASSWORD come from the environment. A second run with the same file changes nothing.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const LOCALES = ['tr', 'en', 'de'];

export function same(left, right) {
  const norm = value => typeof value === 'string' ? value.trim() : value ?? null;
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left) && Array.isArray(right) && left.length === right.length &&
      left.every((value, index) => same(value, right[index]));
  }
  return norm(left) === norm(right);
}

export function planChanged(live, plan) {
  if (!live || !live.is_active) return true;
  if (['price_unit', 'currency', 'display_order'].some(key => !same(live[key], plan[key]))) return true;
  if (Number(live.price_amount) !== Number(plan.price_amount)) return true;
  return plan.i18n.some(row => {
    const current = (live.i18n ?? []).find(entry => entry.locale === row.locale);
    return !current || ['badge', 'title', 'description', 'features', 'cta_label'].some(key => !same(current[key], row[key]));
  });
}

/** Screens name a file next to the offer. The page needs the uploaded address instead. */
export function pageDetails(details, uploaded) {
  return { ...details, screens: details.screens.map(({ file, title, text }) => {
    if (!uploaded[file]) throw Error('missing_screen ' + file);
    return { src: uploaded[file], title, text };
  }) };
}

export async function publishOffer({ directory, api, login, apply, fetcher = fetch, log = console.log }) {
  const offer = JSON.parse(await readFile(join(directory, 'offer.json'), 'utf8'));
  let token = '';
  async function call(method, path, { body, form, headers } = {}) {
    if (method !== 'GET' && path !== '/auth/token' && !apply) throw Error('write_without_apply');
    const response = await fetcher(api + path, { method, redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { accept: 'application/json', 'accept-language': 'tr', ...(token && { authorization: 'Bearer ' + token }),
        ...(body && { 'content-type': 'application/json' }), ...headers },
      body: form ?? (body && JSON.stringify(body)) });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw Error(`${method} ${path} ${response.status} ${data?.error?.message ?? data?.message ?? ''}`);
    return data;
  }
  const key = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 48);
  token = (await call('POST', '/auth/token', { body: { grant_type: 'password', ...login } })).access_token;
  if (!token) throw Error('login_failed');

  const entry = (kind, id) => call('GET', `/admin/shared-content/entries/${kind}/${id}`);
  async function release(kind, id) {
    const { revision, published_revision: live, state } = await entry(kind, id);
    if (state === 'published' && live === revision) return;
    const body = { expected_revision: Number(revision) };
    for (const locale of LOCALES) await call('POST', `/admin/shared-content/entries/${kind}/${id}/approve`, { body: { ...body, locale } });
    await call('POST', `/admin/shared-content/entries/${kind}/${id}/publish`, { body });
    log(`yayında ${kind} ${id} r${revision}`);
  }

  // Prices first: the page offers a module only once its plan can be ordered.
  const plans = await call('GET', '/admin/pricing/plans');
  const list = Array.isArray(plans) ? plans : plans.items ?? plans.data ?? [];
  for (const plan of offer.plans) {
    const live = list.find(row => row.code === plan.code);
    const changed = planChanged(live, plan);
    log(`${plan.code}: ${!live ? 'yeni' : changed ? 'değişecek' : 'aynı'}`);
    if (!apply) continue;
    let id = live?.id;
    const body = { ...plan, is_active: true };
    if (!id) id = (await call('POST', '/admin/pricing/plans', { body, headers: { 'idempotency-key': key([plan, 'create']) } })).id;
    else if (changed) await call('PATCH', '/admin/pricing/plans/' + id, { body, headers: { 'if-match': String((await entry('pricing', id)).revision) } });
    const current = await entry('pricing', id);
    const price = { price_amount: plan.price_amount, price_unit: plan.price_unit, currency: plan.currency };
    const sale = (current.offers ?? []).find(row => row.site_id === offer.site);
    if (!sale || Object.entries(price).some(([name, value]) => String(sale.offer[name]) !== value)) {
      await call('PUT', `/admin/shared-content/entries/pricing/${id}/offers/${offer.site}`, {
        body: { offer: price, expected_revision: Number(current.revision), expected_offer_revision: Number(sale?.revision ?? 0) } });
    }
    await release('pricing', id);
  }

  const { id, locale, demo_url: demo, description, details } = offer.product;
  const product = await call('GET', `/admin/products/${id}?locale=${locale}`);
  const uploaded = {};
  for (const { file } of details.screens) {
    const data = await readFile(join(directory, file));
    if (!apply) { uploaded[file] = '/media/' + file; continue; }
    const form = new FormData();
    form.append('bucket', 'media');
    form.append('folder', 'products');
    form.append('file', new Blob([data], { type: 'image/webp' }), file);
    const url = (await call('POST', '/admin/storage/assets', { form })).url;
    uploaded[file] = new URL(url, api).pathname;
  }
  const specifications = { ...Object.fromEntries(Object.entries(product.specifications ?? {})
    .filter(([, value]) => value != null).map(([name, value]) => [name, typeof value === 'string' ? value : JSON.stringify(value)])),
    demo_url: demo, details: JSON.stringify(pageDetails(details, uploaded)) };
  const pageChanged = !same(product.description, description) || !same(product.specifications?.demo_url ?? '', demo) ||
    product.specifications?.details !== specifications.details;
  log(`ürün sayfası: ${pageChanged ? 'değişecek' : 'aynı'}`);
  if (!apply) return;
  if (pageChanged) await call('PATCH', '/admin/products/' + id, { body: { locale, description, specifications },
    headers: { 'if-match': String((await entry('products', id)).revision) } });
  await release('products', id);
}

if (process.argv[1] && import.meta.url === new URL('file://' + resolve(process.argv[1])).href) {
  const need = name => process.env[name] || (() => { throw Error(name + ' gerekli'); })();
  await publishOffer({ directory: resolve(process.argv[2] ?? ''), api: need('CONTENT_API').replace(/\/$/, ''),
    login: { email: need('CONTENT_ADMIN_EMAIL'), password: need('CONTENT_ADMIN_PASSWORD') }, apply: process.argv.includes('--apply') });
}
