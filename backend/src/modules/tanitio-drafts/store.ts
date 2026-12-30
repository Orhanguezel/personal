import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { workspaceSchema } from '../shared-content/config';
import { byKind } from '../shared-content/definitions';
import { publish, readAggregate, saveRevision, transaction } from '../shared-content/repository';
import { getContentPool } from '../shared-content/routing';
import type { Article, DraftInput } from './contract';

export type Client = { site: 'gwd' | 'gzl'; locales: string[]; authorId: string | null };
type Reader = Pick<PoolConnection, 'query'>;
export type Cover = { url: string };

const ACTOR = 'tanitio';
const blog = byKind.get('blog')!;
const table = (name: string) => '`' + workspaceSchema + '`.`' + name + '`';
const toSql = (iso: string) => iso.slice(0, 23).replace('T', ' ');
const toIso = (value: string | null) => (value ? value.replace(' ', 'T') + 'Z' : null);
const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value : null);

// Columns of the shared workspace mix two collations; identifiers are compared as bytes.
const FROM = ` FROM ${table('custom_pages_i18n')} i
  JOIN ${table('custom_pages')} p ON p.id=i.page_id AND p.module_key='blog'
  JOIN ${table('content_entries')} e ON e.kind='blog' AND BINARY e.entity_id=BINARY p.id AND e.state NOT IN ('withdrawn','deleted')
  LEFT JOIN ${table('content_drafting')} w ON BINARY w.entity_id=BINARY p.id AND BINARY w.locale=BINARY i.locale`;
const FIELDS = `SELECT p.id, p.created_at, p.featured_image, p.alt, i.locale, i.slug, i.title, i.content, i.summary, i.excerpt,
  i.category, i.meta_title, i.meta_description, i.featured_image_alt, GREATEST(p.updated_at,i.updated_at) AS updated_at,
  e.revision, e.published_revision, w.reviewed_hash, w.reviewed_at, w.publish_at`;

const html = (content: string) => {
  try {
    const parsed = JSON.parse(content) as { html?: unknown } | null;
    if (typeof parsed?.html === 'string') return parsed.html;
  } catch { /* Plain HTML is the usual form. */ }
  return content;
};

const toArticle = (row: RowDataPacket): Article => ({
  id: row.id, locale: row.locale, slug: row.slug, title: row.title, html: html(row.content ?? ''),
  excerpt: text(row.summary) ?? text(row.excerpt), seoTitle: text(row.meta_title), seoDescription: text(row.meta_description),
  category: text(row.category), cover: text(row.featured_image), coverAlt: text(row.featured_image_alt) ?? text(row.alt),
  live: row.published_revision !== null, publishedAt: toIso(row.created_at)!, updatedAt: toIso(row.updated_at)!,
  revision: Number(row.revision), reviewedHash: row.reviewed_hash, reviewedAt: toIso(row.reviewed_at), publishAt: toIso(row.publish_at),
});

async function find(c: Reader, locales: string[], slug: string, lock: boolean): Promise<Article | null> {
  // A slug may exist in two languages. The unpublished one is the article being worked on.
  const [rows] = await c.query<RowDataPacket[]>(
    `${FIELDS}${FROM} WHERE i.slug=? AND i.locale IN (?) ORDER BY e.published_revision IS NOT NULL, i.locale LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [slug, locales],
  );
  return rows[0] ? toArticle(rows[0]) : null;
}

export async function clientByToken(tokenHash: string): Promise<Client | null> {
  const [rows] = await getContentPool().query<RowDataPacket[]>(
    `SELECT site_id, locales, author_id FROM ${table('content_drafting_clients')} WHERE token_hash=?`, [tokenHash]);
  const row = rows[0];
  if (!row) return null;
  const locales = (typeof row.locales === 'string' ? JSON.parse(row.locales) : row.locales) as string[];
  return { site: row.site_id, locales, authorId: row.author_id };
}

export const readOne = (client: Client, slug: string) => find(getContentPool(), client.locales, slug, false);

export async function listSlugs(client: Client, status: 'draft' | 'scheduled') {
  const [rows] = await getContentPool().query<RowDataPacket[]>(
    `SELECT i.slug, GREATEST(p.updated_at,i.updated_at) AS updated_at${FROM}
     WHERE i.locale IN (?) AND e.published_revision IS NULL AND w.publish_at IS ${status === 'scheduled' ? 'NOT ' : ''}NULL
     ORDER BY ${status === 'scheduled' ? 'w.publish_at' : 'updated_at DESC'}, i.slug LIMIT 201`,
    [client.locales],
  );
  return { items: rows.slice(0, 200).map((row) => ({ slug: String(row.slug), updatedAt: toIso(row.updated_at) })), more: rows.length > 200 };
}

/** Runs one change on a locked article; `work` decides, the operations below only store. */
export function change<T>(client: Client, slug: string, requestId: string, work: (article: Article | null, write: Writer) => Promise<T>) {
  return transaction(async (c) => work(await find(c, client.locales, slug, true), writer(c, client, requestId)));
}

export type Writer = ReturnType<typeof writer>;
function writer(c: PoolConnection, client: Client, requestId: string) {
  return {
    async save(input: DraftInput & { locale: string }, content: string, current: Article | null, cover: Cover | null) {
      const id = current?.id ?? randomUUID();
      const now = toSql(new Date().toISOString());
      const before = current ? await readAggregate(c, blog, id) : undefined;
      if (!current) {
        await c.query(
          `INSERT INTO ${table('custom_pages')} (id,module_key,is_published,display_order,order_num,author_id,created_at,updated_at)
           VALUES (?,'blog',0,0,0,?,?,?)`, [id, client.authorId, now, now]);
        await c.query(
          `INSERT INTO ${table('custom_pages_i18n')} (id,page_id,locale,slug,title,content,created_at,updated_at) VALUES (?,?,?,?,'','',?,?)`,
          [randomUUID(), id, input.locale, input.slug, now, now]);
      }
      // A field that was not sent keeps the stored value.
      await c.query(
        `UPDATE ${table('custom_pages_i18n')} SET title=?, content=?, category=COALESCE(?,category), summary=COALESCE(?,summary),
           meta_title=COALESCE(?,meta_title), meta_description=COALESCE(?,meta_description),
           featured_image_alt=COALESCE(?,featured_image_alt), updated_at=? WHERE page_id=? AND locale=?`,
        [input.title, content, input.category ?? null, input.excerpt ?? null, input.seoTitle ?? null, input.seoDescription ?? null,
          input.coverAlt ?? null, now, id, input.locale]);
      if (cover) await c.query(`UPDATE ${table('custom_pages')} SET featured_image=?, updated_at=? WHERE id=?`, [cover.url, now, id]);
      await saveRevision(c, blog, id, ACTOR, requestId, before);
      return id;
    },
    async review(article: Article, hash: string, note: string | undefined) {
      await c.query(
        `INSERT INTO ${table('content_drafting')} (entity_id,locale,reviewed_hash,reviewed_at,editor_note) VALUES (?,?,?,?,?)
         ON DUPLICATE KEY UPDATE reviewed_hash=VALUES(reviewed_hash), reviewed_at=VALUES(reviewed_at), editor_note=COALESCE(VALUES(editor_note),editor_note)`,
        [article.id, article.locale, hash, toSql(new Date().toISOString()), note ?? null]);
      await c.query(
        `INSERT INTO ${table('content_translation_states')} (kind,entity_id,locale,source_revision,status) VALUES ('blog',?,?,?,'approved')
         ON DUPLICATE KEY UPDATE status=VALUES(status), source_revision=VALUES(source_revision)`,
        [article.id, article.locale, article.revision]);
      await audit(c, article, 'approve-translation', requestId, { locale: article.locale });
    },
    async schedule(article: Article, publishAt: string | null) {
      await c.query(`UPDATE ${table('content_drafting')} SET publish_at=? WHERE entity_id=? AND locale=?`,
        [publishAt && toSql(publishAt), article.id, article.locale]);
      await audit(c, article, publishAt ? 'schedule' : 'unschedule', requestId, { locale: article.locale, publishAt });
    },
  };
}

async function audit(c: PoolConnection, article: Article, action: string, requestId: string, details: object) {
  await c.query(
    `INSERT INTO ${table('content_audit')} (kind,entity_id,revision,action,actor_id,request_id,details) VALUES ('blog',?,?,?,?,?,?)`,
    [article.id, article.revision, action, ACTOR, requestId, JSON.stringify(details)]);
}

export async function dueArticles(now: string) {
  const [rows] = await getContentPool().query<RowDataPacket[]>(
    `SELECT i.slug, i.locale${FROM} WHERE w.publish_at<=? AND e.published_revision IS NULL ORDER BY w.publish_at, i.slug LIMIT 10`, [toSql(now)]);
  return rows.map((row) => ({ slug: String(row.slug), locale: String(row.locale) }));
}

/** Publishes one due article. When `ready` refuses the locked text, the date is dropped and the article is a draft again. */
export function publishArticle(target: { slug: string; locale: string }, now: string, ready: (article: Article) => boolean) {
  return transaction(async (c) => {
    const article = await find(c, [target.locale], target.slug, true);
    if (!article || article.live || !article.publishAt || article.publishAt > now) return 'skipped' as const;
    const write = writer(c, { site: 'gwd', locales: [target.locale], authorId: null }, 'schedule');
    if (!ready(article)) {
      await write.schedule(article, null);
      return 'refused' as const;
    }
    const before = await readAggregate(c, blog, article.id);
    // The site lists articles by this order, so the newest one goes to the top.
    const [[top]] = await c.query<RowDataPacket[]>(`SELECT MIN(display_order) AS first FROM ${table('custom_pages')} WHERE module_key='blog' AND is_published=1`);
    await c.query(`UPDATE ${table('custom_pages')} SET created_at=?, updated_at=?, display_order=? WHERE id=?`,
      [toSql(article.publishAt), toSql(article.publishAt), Number(top?.first ?? 1) - 1, article.id]);
    await c.query(`UPDATE ${table('content_drafting')} SET publish_at=NULL WHERE entity_id=? AND locale=?`, [article.id, article.locale]);
    await publish(c, blog, article.id, await saveRevision(c, blog, article.id, ACTOR, 'schedule', before), ACTOR, 'schedule');
    return 'published' as const;
  });
}
