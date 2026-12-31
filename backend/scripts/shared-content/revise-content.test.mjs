import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { reviseContent, sameText } from './revise-content.mjs';

const directory = await mkdtemp(join(tmpdir(), 'revise-'));
test.after(() => rm(directory, { recursive: true, force: true }));
await writeFile(join(directory, 'a.json'), '{ "html": "<p>yeni</p>" }\n');
await writeFile(join(directory, 'changes.json'), JSON.stringify({
  entries: [
    { kind: 'services', id: 's', revision: 4, texts: { tr: { name: 'Yeni', content: { file: 'a.json' } } } },
    { kind: 'projects', id: 'p', revision: 1, parent: { client_name: 'B' }, texts: { de: { title: 'B' } }, images: [{ id: 'i', locale: 'tr', alt: 'B' }] },
  ],
  withdraw: [{ kind: 'blog', id: 'old' }],
}));

function writer() {
  const rows = { s: { tr: { name: 'Eski', content: '{"html":"<p>eski</p>"}' } }, p: { tr: { client_name: 'A' }, de: { client_name: 'A', title: 'A' } } };
  const image = { id: 'i', alt: 'A' }, writes = [];
  const entries = { s: { revision: 4 }, p: { revision: 1 }, old: { revision: 2 } };
  for (const row of Object.values(entries)) Object.assign(row, { state: 'published', published_revision: row.revision });
  const fetcher = async (url, init) => {
    const { pathname, searchParams } = new URL(url), path = pathname.replace('/api', ''), body = init.body && JSON.parse(init.body);
    if (path === '/auth/token') return Response.json({ access_token: 'x' });
    const found = path.match(/^\/admin\/(?:shared-content\/entries\/\w+|\w+)\/(\w+)/), id = found[1], entry = entries[id];
    if (init.method !== 'GET') writes.push(`${init.method} ${path}`);
    if (init.method === 'PATCH') {
      assert.equal(init.headers['if-match'], String(entry.revision));
      const { locale, ...fields } = body;
      if (path.includes('/images/')) Object.assign(image, fields);
      else for (const [name, value] of Object.entries(fields)) for (const row of name === 'client_name' ? Object.values(rows[id]) : [rows[id][locale]]) row[name] = value;
      Object.assign(entry, { revision: entry.revision + 1, state: 'draft' });
    }
    if (path.endsWith('/publish')) Object.assign(entry, { state: 'published', published_revision: entry.revision });
    if (path.endsWith('/withdraw')) { assert.equal(body.expected_revision, entry.revision); entry.state = 'withdrawn'; }
    if (path.endsWith('/images')) return Response.json([image]);
    return Response.json(path.includes('/shared-content/') ? entry : rows[id][searchParams.get('locale') ?? 'tr']);
  };
  return { rows, image, writes, entries, run: apply => reviseContent({ directory, api: 'https://site.test/api', login: {}, apply, fetcher, log: () => {} }) };
}

test('a dry run writes nothing; the change is published once and repeating it changes nothing', async () => {
  const api = writer();
  await api.run(false);
  assert.deepEqual(api.writes, []);
  await api.run(true);
  assert.equal(JSON.parse(api.rows.s.tr.content).html, '<p>yeni</p>');
  assert.deepEqual([api.rows.p.tr.client_name, api.rows.p.de.title, api.image.alt], ['B', 'B', 'B']);
  assert.deepEqual([api.entries.s.published_revision, api.entries.p.published_revision, api.entries.old.state], [5, 4, 'withdrawn']);
  const count = api.writes.length;
  await api.run(true);
  assert.equal(api.writes.length, count);
});

test('a text edited after the review stops the run before the first write', async () => {
  const api = writer();
  Object.assign(api.entries.p, { revision: 2, published_revision: 2 });
  await assert.rejects(api.run(true), /changed_since_review projects p r2/);
  assert.deepEqual(api.writes, []);
});

test('text and parsed content compare equal', () => {
  assert.ok(sameText({ html: 'a' }, '{ "html": "a" }'));
  assert.ok(!sameText('{"html":"b"}', '{ "html": "a" }'));
});

test('the prepared texts carry no internal notes or raw markup', async () => {
  const folder = new URL('./revisions/2026-12-31-gzl-metinleri/', import.meta.url);
  const { entries } = JSON.parse(await readFile(new URL('changes.json', folder), 'utf8'));
  for (const { texts } of entries) for (const { content } of Object.values(texts ?? {})) if (content?.file) {
    const text = await readFile(new URL(content.file, folder), 'utf8');
    assert.doesNotMatch(text, /DOGRULA|dayanak|_seed\.sql|bionluk\/|\]\(\/|`|Paspas ERP|sera otomasyon/i, content.file);
    if (content.file.endsWith('.json')) JSON.parse(text);
  }
});
