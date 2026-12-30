import { expect, test } from 'bun:test';
import { byKind, requiredLocales } from '../src/modules/shared-content/definitions';
import { DraftError, contentHash, parseCommand } from '../src/modules/tanitio-drafts/contract';
import type { Article } from '../src/modules/tanitio-drafts/contract';
import { publishDue, runCommand } from '../src/modules/tanitio-drafts/service';
import type { Store } from '../src/modules/tanitio-drafts/service';
import type { Client, Writer } from '../src/modules/tanitio-drafts/store';

const origin = 'https://site.example';
const now = Date.parse('2027-01-01T09:00:00Z');
const later = '2027-01-02T09:00:00.000Z';
const german: Client = { site: 'gwd', locales: ['de', 'en'], authorId: 'author' };
const turkish: Client = { site: 'gzl', locales: ['tr'], authorId: 'author' };
const checks = { topicComplete: true, whoHowWhy: true, sourceVerified: true, humanReview: true };
const text = { slug: 'erste-seite', title: 'Erste Seite', html: '<p>Ein Absatz mit Inhalt.</p>' };
const complete = { ...text, seoDescription: 'Kurz erklärt.', coverAlt: 'Titelbild' };

/** Same operations as the database store, kept in a list. */
function memory(...articles: Article[]) {
  const find = (client: Client, slug: string) =>
    articles.filter((a) => a.slug === slug && client.locales.includes(a.locale)).sort((a, b) => +a.live - +b.live)[0] ?? null;
  const store: Store = {
    readOne: async (client, slug) => find(client, slug),
    listSlugs: async (client, status) => ({
      items: articles.filter((a) => client.locales.includes(a.locale) && !a.live && (status === 'scheduled') === !!a.publishAt)
        .map((a) => ({ slug: a.slug, updatedAt: a.updatedAt })),
      more: false,
    }),
    change: async (client, slug, _requestId, work) => work(find(client, slug), {
      save: async (input, html, current, cover) => {
        const article = current ?? article0(input.slug, input.locale, `id-${articles.length}`);
        if (!current) articles.push(article);
        Object.assign(article, { title: input.title, html, cover: cover?.url ?? article.cover });
        for (const key of ['excerpt', 'category', 'seoTitle', 'seoDescription', 'coverAlt'] as const) article[key] = input[key] ?? article[key];
        return article.id;
      },
      review: async (article, hash) => void Object.assign(article, { reviewedHash: hash, reviewedAt: new Date(now).toISOString() }),
      schedule: async (article, publishAt) => void (article.publishAt = publishAt),
    } satisfies Writer),
    dueArticles: async (time) => articles.filter((a) => !a.live && a.publishAt && a.publishAt <= time),
    publishArticle: async ({ slug, locale }, time, ready) => {
      const article = articles.find((a) => a.slug === slug && a.locale === locale);
      if (!article?.publishAt || article.live || article.publishAt > time) return 'skipped';
      const approved = ready(article);
      Object.assign(article, approved ? { live: true, publishedAt: article.publishAt, publishAt: null } : { publishAt: null });
      return approved ? 'published' : 'refused';
    },
  };
  const run = (client: Client, action: string, data: object, cover: string | null = null) =>
    runCommand(store, parseCommand({ [action]: JSON.stringify(data) }), { client, origin, requestId: 'test', cover: cover ? { url: cover } : null, now });
  return { articles, store, run };
}
const article0 = (slug: string, locale: string, id = 'live'): Article => ({
  id, locale, slug, title: 'Text', html: '<p>Text im Bestand.</p>', excerpt: null, seoTitle: null, seoDescription: null, category: null,
  cover: null, coverAlt: null, live: false, publishedAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  revision: 1, reviewedHash: null, reviewedAt: null, publishAt: null,
});
const code = async (work: Promise<unknown>) => work.then(() => 'ok', (error: unknown) => {
  if (error instanceof DraftError) return `${error.statusCode} ${error.message}`;
  throw error;
});

test('taslak, okuma onayı, zamanlama ve yayın aynı metin üzerinden ilerler', async () => {
  const { run, store, articles } = memory();
  expect(await run(german, 'draft', complete, '/media/shared/blog/a.webp')).toMatchObject({ slug: 'erste-seite', status: 'draft' });
  expect(articles[0]).toMatchObject({ locale: 'de', live: false });
  expect(await run(german, 'list', { status: 'draft' })).toMatchObject({ items: [{ slug: 'erste-seite' }], more: false });
  expect(await code(run(german, 'schedule', { slug: text.slug, publishAt: later }))).toBe('422 onay_gerekli');

  const read = await run(german, 'read', { slug: text.slug }) as { contentHash: string };
  expect(read).toMatchObject({ status: 'draft', publishAt: null, coverUrl: `${origin}/media/shared/blog/a.webp`, review: null });
  expect(await run(german, 'review', { slug: text.slug, contentHash: read.contentHash, checks })).toMatchObject({ reviewed: true, missing: [] });
  expect(await run(german, 'schedule', { slug: text.slug, publishAt: later })).toMatchObject({ status: 'scheduled', publishAt: later });
  expect(await run(german, 'status', { slug: text.slug })).toMatchObject({ status: 'scheduled', publishAt: later });
  expect(await code(run(german, 'draft', complete))).toBe('409 yazi_taslak_degil');

  expect(await publishDue(store, '2027-01-02T08:59:59.000Z')).toEqual([]);
  expect(await publishDue(store, later)).toEqual([{ slug: text.slug, result: 'published' }]);
  expect(await run(german, 'status', { slug: text.slug })).toMatchObject({ status: 'published', publishAt: later });
  for (const [action, data] of [
    ['review', { slug: text.slug, contentHash: read.contentHash, checks }], ['schedule', { slug: text.slug, publishAt: null }],
  ] as const) expect(await code(run(german, action, data))).toBe('409 yazi_yayinda');
});

test('okunduktan sonra değişen metin onaylanmaz ve yayınlanmaz', async () => {
  const { run, store, articles } = memory();
  await run(german, 'draft', complete, '/media/shared/blog/a.webp');
  const hash = contentHash(articles[0]!);
  await run(german, 'draft', { ...complete, html: '<p>Ein ganz anderer Absatz.</p>' });
  expect(await code(run(german, 'review', { slug: text.slug, contentHash: hash, checks }))).toBe('409 icerik_degisti');

  await run(german, 'review', { slug: text.slug, contentHash: contentHash(articles[0]!), checks });
  await run(german, 'schedule', { slug: text.slug, publishAt: later });
  articles[0]!.title = 'Im Verwaltungsbereich geändert';
  expect(await publishDue(store, later)).toEqual([{ slug: text.slug, result: 'refused' }]);
  expect(articles[0]).toMatchObject({ live: false, publishAt: null });
});

test('eksik kapak, açıklama ve taslak notu yayını durdurur', async () => {
  const { run, articles } = memory();
  await run(turkish, 'draft', { ...text, html: '<p>&gt; TASLAK — yayın öncesi onay gerekir.</p>' });
  const review = { slug: text.slug, contentHash: contentHash(articles[0]!), checks };
  expect(await run(turkish, 'review', review)).toMatchObject({ missing: ['kapak_eksik', 'meta_aciklama', 'yer_tutucu'] });
  expect(await code(run(turkish, 'schedule', { slug: text.slug, publishAt: later }))).toBe('422 kalite_kapisi');
});

test('marka yalnız kendi dillerini görür ve yazar', async () => {
  const { run, articles } = memory({ ...article0('ortak-adres', 'tr'), live: true });
  expect(await code(run(german, 'read', { slug: 'ortak-adres' }))).toBe('404 yazi_bulunamadi');
  expect(await code(run(turkish, 'draft', { ...text, slug: 'ortak-adres' }))).toBe('409 yazi_taslak_degil');
  expect(await code(run(turkish, 'draft', { ...text, locale: 'de' }))).toBe('422 dil_desteklenmiyor');
  await run(german, 'draft', { ...text, locale: 'en' });
  expect(articles[1]).toMatchObject({ locale: 'en' });
  await run(german, 'draft', { ...text, title: 'Yeni başlık' });
  expect(articles).toHaveLength(2);
  expect(articles[1]).toMatchObject({ locale: 'en', title: 'Yeni başlık' });
  expect(await code(run(german, 'draft', { ...text, locale: 'de' }))).toBe('409 blog_adresi_zaten_var');
});

test('site içi bağlantı okurken tam adres olur, kaydedilince eski hâline döner', async () => {
  const { run, articles } = memory();
  await run(german, 'draft', { ...text, html: `<p><a href="${origin}/de/kontakt">Kontakt</a> <a href="https://andere.example/x">x</a></p>` });
  expect(articles[0]!.html).toBe('<p><a href="/de/kontakt">Kontakt</a> <a href="https://andere.example/x">x</a></p>');
  expect(await run(german, 'read', { slug: text.slug })).toMatchObject({
    html: `<p><a href="${origin}/de/kontakt">Kontakt</a> <a href="https://andere.example/x">x</a></p>`,
  });
});

test('sözleşme dışı istek reddedilir', async () => {
  const { run } = memory();
  for (const html of ['<script>x</script> metin', '<p onclick="x()">metin</p>', '<a href="javascript:x">metin</a>', '<h1>Başlık</h1>'])
    expect(await code((async () => run(german, 'draft', { ...text, html }))())).toBe('422 gecersiz_istek');
  for (const fields of [{}, { drop: '{}' }, { status: '{' }, { status: '{"slug":"a-b"}', read: '{"slug":"a-b"}' }, { constructor: '{}' }])
    expect(() => parseCommand(fields as Record<string, string>)).toThrow('gecersiz_istek');
  expect(() => parseCommand({ review: JSON.stringify({ slug: 'a-b', contentHash: 'a'.repeat(64), checks: { ...checks, humanReview: false } }) })).toThrow('onay_eksik');
  for (const publishAt of ['2026-12-31T09:00:00Z', '2027-06-01T09:00:00Z'])
    expect(await code(run(german, 'schedule', { slug: text.slug, publishAt }))).toBe('404 yazi_bulunamadi');
  const { run: again } = memory(article0(text.slug, 'de'));
  for (const publishAt of ['2026-12-31T09:00:00Z', '2027-06-01T09:00:00Z', 'yarın'])
    expect(await code((async () => again(german, 'schedule', { slug: text.slug, publishAt }))())).toBe('422 gecersiz_yayin_zamani');
});

test('blog tek dille yayınlanır, öteki içerikler üç dil ister', () => {
  expect(requiredLocales(byKind.get('blog')!, ['tr'])).toEqual(['tr']);
  expect(requiredLocales(byKind.get('services')!, ['tr'])).toEqual(['tr', 'de', 'en']);
});
