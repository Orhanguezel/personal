// Local stand-in for the content API and the order service: live public content plus the packages of one offer file.
//   node tests/package-feed.mjs ../backend/scripts/shared-content/offers/osgb/offer.json
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const origin = process.env.PACKAGE_FEED_ORIGIN || 'https://gzlteknoloji.com';
const offer = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { group } = offer.product.details.package;
const plans = offer.plans.map(({ i18n, ...plan }) => ({ ...plan, id: plan.code, is_active: true, country_offer_available: true,
  ...i18n.find(row => row.locale === 'tr') }));
const screens = offer.product.details.screens.map(({ title, text }) => ({ title, text, src: '/media/shared/products/osgb-1600x900.webp' }));
const cache = new Map();

async function live(path, language) {
  const key = path + ' ' + language;
  if (!cache.has(key)) cache.set(key, fetch(origin + path, { headers: { accept: 'application/json', 'accept-language': language } })
    .then(async response => ({ status: response.status, body: await response.text() })));
  return cache.get(key);
}

function overlay(value) {
  if (Array.isArray(value)) return value.map(overlay);
  if (Array.isArray(value?.items)) return { ...value, items: value.items.map(overlay) };
  if (value?.id !== offer.product.id || value.locale !== 'tr') return value;
  return { ...value, description: offer.product.description, specifications: { ...value.specifications,
    demo_url: offer.product.demo_url || 'https://demo.example.invalid', details: JSON.stringify({ ...offer.product.details, screens }) } };
}

function serve(port, change) {
  createServer(async (request, response) => {
    try {
      const { status, body } = await live(request.url, request.headers['accept-language'] || 'tr');
      const data = status === 200 ? JSON.stringify(change(JSON.parse(body))) : body;
      response.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }).end(data);
    } catch { response.writeHead(502).end(); }
  }).listen(port, '127.0.0.1');
}

serve(Number(process.env.PACKAGE_CONTENT_PORT || 18897), overlay);
serve(Number(process.env.PACKAGE_FEED_PORT || 18896), feed => !Array.isArray(feed.items) ? feed : { ...feed, plans: [...feed.plans, ...plans],
  groups: [...feed.groups, { key: group, codes: plans.map(row => row.code), projects: [] }],
  items: [...feed.items, ...plans.map(plan => ({ id: 'paket-' + plan.code, code: plan.code, templateId: null, unit: plan.price_unit,
    title: plan.title + (plan.price_unit === 'month' ? ' · 1 ay' : ' · kurulum'), priceMinor: Math.round(Number(plan.price_amount) * 100), currency: plan.currency, note: '', features: plan.features }))] });
