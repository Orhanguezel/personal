import assert from 'node:assert/strict';
import test from 'node:test';
import { repaired, repairPosts } from './repair-post-html.mjs';

const broken = '{"html":"<table class="table"><td>a</td></table><pre>bir\\niki \\"üç\\"</pre>"}';
const html = '<table class="table"><td>a</td></table><pre>bir\niki "üç"</pre>';

test('only a broken wrapper is repaired and its text is kept', () => {
  assert.deepEqual(JSON.parse(repaired(broken)), { html });
  for (const fine of [repaired(broken), '<p class="x">düz</p>', '', null]) assert.equal(repaired(fine), null);
});

function writer(posts) {
  const writes = [], entries = Object.fromEntries(posts.map(post => [post.id, { revision: 1, published_revision: 1, state: 'published', approved: new Set() }]));
  const fetcher = async (url, init) => {
    const { pathname, searchParams } = new URL(url), path = pathname.replace('/api', ''), body = init.body && JSON.parse(init.body);
    if (path === '/auth/token') return Response.json({ access_token: 'x' });
    if (path === '/admin/custom-pages') return Response.json(posts.map(post => {
      const locale = post.content[searchParams.get('locale')] ? searchParams.get('locale') : 'tr';
      return { id: post.id, slug: post.id, locale, content: post.content[locale] };
    }));
    if (init.method !== 'GET') writes.push(init.method + ' ' + path);
    const id = path.match(/(?:custom-pages|entries\/blog)\/([^/]+)/)[1], row = entries[id];
    if (init.method === 'PATCH') {
      assert.equal(init.headers['if-match'], String(row.revision));
      assert.deepEqual(Object.keys(body).sort(), ['content', 'locale']);
      posts.find(post => post.id === id).content[body.locale] = body.content;
      Object.assign(row, { revision: row.revision + 1, state: 'draft' }); row.approved.clear();
    }
    if (path.endsWith('/approve')) row.approved.add(body.locale);
    if (path.endsWith('/publish')) { assert.equal(row.approved.size, 3); Object.assign(row, { state: 'published', published_revision: row.revision }); }
    return Response.json(row);
  };
  return { fetcher, writes, entries };
}
const run = (api, apply) => repairPosts({ api: 'https://site.test/api', login: {}, apply, fetcher: api.fetcher, log: () => {} });

test('a dry run writes nothing, the repair is published and repeating it changes nothing', async () => {
  const posts = [{ id: 'a', content: { tr: broken, de: broken, en: '<p>ok</p>' } }, { id: 'b', content: { tr: '<p>ok</p>' } },
    { id: 'c', content: { tr: broken } }];
  const api = writer(posts);
  api.entries.c.revision = 2; // has an unpublished draft
  await run(api, false);
  assert.deepEqual(api.writes, []);
  await run(api, true);
  assert.equal(JSON.parse(posts[0].content.tr).html, html);
  assert.equal(posts[2].content.tr, broken);
  assert.deepEqual([api.entries.a.published_revision, api.entries.a.state], [3, 'published']);
  assert.ok(api.writes.every(write => write.includes('/a')));
  const count = api.writes.length;
  await run(api, true);
  assert.equal(api.writes.length, count);
});
