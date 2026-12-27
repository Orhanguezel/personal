import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { publishOffer } from './publish-offer.mjs';

const directory = join(dirname(fileURLToPath(import.meta.url)), 'offers/osgb');
const offer = JSON.parse(await readFile(join(directory, 'offer.json'), 'utf8'));

// A small stand-in for the writer API that enforces its revision and approval rules.
function writer() {
  const entries = new Map(), plans = [], writes = [];
  const add = (kind, id) => entries.set(kind + '/' + id, { revision: 1, published_revision: null, state: 'draft', offers: [], approved: new Set() });
  const product = { id: offer.product.id, description: 'eski', specifications: { cta: 'Teklif al', demo_url: null, features: ['a', 'b'] } };
  add('products', product.id);
  const touch = (kind, id, init) => {
    const row = entries.get(kind + '/' + id);
    assert.equal(init.headers['if-match'], String(row.revision));
    row.revision += 1; row.approved.clear();
  };
  const fetcher = async (url, init) => {
    const path = new URL(url).pathname.replace('/api', ''), body = init.body && !(init.body instanceof FormData) ? JSON.parse(init.body) : null;
    if (path === '/auth/token') return Response.json({ access_token: 'x' });
    if (init.method !== 'GET') writes.push(init.method + ' ' + path);
    if (path === '/admin/storage/assets') return Response.json({ url: 'https://site.test/media/shared/' + init.body.get('file').name });
    if (path === '/admin/pricing/plans') {
      if (init.method === 'GET') return Response.json(plans);
      assert.match(init.headers['idempotency-key'], /^[\w-]{16,128}$/);
      const row = { ...body, id: 'plan-' + body.code }; plans.push(row); add('pricing', row.id);
      return Response.json(row, { status: 201 });
    }
    if (path.startsWith('/admin/pricing/plans/')) { const id = path.split('/').pop(); touch('pricing', id, init);
      Object.assign(plans.find(row => row.id === id), body); return Response.json({}); }
    if (path.startsWith('/admin/products/')) {
      if (init.method === 'GET') return Response.json(product);
      assert.ok(Object.values(body.specifications).every(value => typeof value === 'string'));
      touch('products', product.id, init); Object.assign(product, body); return Response.json(product);
    }
    const [, kind, id, action, site] = path.match(/entries\/([^/]+)\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?/);
    const row = entries.get(kind + '/' + id);
    if (action) assert.equal(body.expected_revision, row.revision);
    if (action === 'approve') row.approved.add(body.locale);
    if (action === 'publish') { assert.equal(row.approved.size, 3); Object.assign(row, { state: 'published', published_revision: row.revision }); }
    if (action === 'offers') {
      const old = row.offers.find(entry => entry.site_id === site);
      assert.equal(body.expected_offer_revision, old?.revision ?? 0);
      row.offers = [{ site_id: site, offer: body.offer, revision: (old?.revision ?? 0) + 1 }];
    }
    return Response.json(row);
  };
  return { fetcher, writes, plans, product, entries };
}

const run = (api, apply, log = () => {}) => publishOffer({ directory, api: 'https://site.test/api', login: { email: 'a', password: 'b' }, apply, fetcher: api.fetcher, log });

test('a dry run writes nothing, publishing is complete and repeating it changes nothing', async () => {
  const api = writer();
  await run(api, false);
  assert.deepEqual(api.writes, []);
  await run(api, true);
  assert.deepEqual(api.plans.map(row => row.code), offer.plans.map(row => row.code));
  assert.ok([...api.entries.values()].every(row => row.state === 'published' && row.published_revision === row.revision));
  assert.deepEqual(api.entries.get('pricing/plan-osgb-operasyon').offers[0].offer, { price_amount: '60000.00', price_unit: 'setup', currency: 'TRY' });
  assert.equal(api.product.specifications.features, '["a","b"]');
  assert.equal(JSON.parse(api.product.specifications.details).package.base, 'osgb-operasyon');
  const count = api.writes.length;
  await run(api, true);
  assert.deepEqual(api.writes.slice(count).filter(row => row !== 'POST /admin/storage/assets'), []);
});

test('a changed price is corrected in the plan and in the country offer', async () => {
  const api = writer();
  await run(api, true);
  api.plans[0].price_amount = '1.00';
  api.entries.get('pricing/plan-osgb-operasyon').offers[0].offer = { price_amount: '1.00', price_unit: 'setup', currency: 'TRY' };
  await run(api, true);
  assert.equal(api.plans[0].price_amount, '60000.00');
  assert.equal(api.entries.get('pricing/plan-osgb-operasyon').offers[0].offer.price_amount, '60000.00');
});
