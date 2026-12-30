import { timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { RowDataPacket } from 'mysql2';
import { z } from 'zod';
import { env } from '@/core/env';
import {routedPool as pool,getContentPool} from '../shared-content/routing';
import {enabled,workspaceSchema} from '../shared-content/config';
import { contentUrl } from '../shared-content/address';

// Adres kurulumdan gelir (marka kurali): ayni kod guezelwebdesign.com'da da kosar.
const WEBSITE = String(env.FRONTEND_URL || '').replace(/\/+$/, '');
const LOCALES = ['tr', 'en', 'de'] as const;
const ROUTES = {
  blog: { tr: 'blog', en: 'blog', de: 'blog' },
  services: { tr: 'hizmetler', en: 'services', de: 'leistungen' },
  projects: { tr: 'portfolyo', en: 'work', de: 'projekte' },
} as const;

// Ortak içerikte her dil kendi sitesinde yayınlanır; bu sitenin adresi verilirse öteki dil yönlenen adresle gider.
function pageUrl(kind: keyof typeof ROUTES, locale: Query['locale'], slug: unknown) {
  return enabled ? contentUrl(kind, locale, String(slug)) : `${WEBSITE}/${locale}/${ROUTES[kind][locale]}/${slug}`;
}

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).default(0),
  q: z.string().trim().max(160).optional(),
  locale: z.enum(LOCALES).default('tr'),
  updated_since: z.string().datetime().optional(),
  sort: z.enum(['newest', 'popular']).default('newest'),
});

type Query = z.infer<typeof querySchema>;
type DbRow = RowDataPacket & Record<string, unknown>;

// Kiraciya ozel sozlesme/baglam metinleri KODDA YAZMAZ (marka kurali): ayni kod
// guezelwebdesign.com'da da kosar. Kaynak: site_settings `tanitio_content_source` (locale '*'),
// gzl icin seed: db/seed/content/gzl/054_tanitio_icerik_kaynagi_seed.sql.
// Ayar yoksa markasiz, notr degerler doner.
const PROFILE_KEY = 'tanitio_content_source';

type SourceProfile = {
  contract?: string;
  tenant?: string;
  brand?: string;
  locale?: string;
  timezone?: string;
  sector?: string;
  audience?: string[];
  contentPillars?: string[];
  defaultHashtags?: string[];
};

async function loadProfile(): Promise<SourceProfile> {
  const [rows] = await pool.query(
    "SELECT `value` FROM site_settings WHERE `key` = ? AND locale = '*' LIMIT 1",
    [PROFILE_KEY],
  );
  const raw = rows[0]?.value;
  if (raw == null) return {};
  if (typeof raw === 'object') return raw as SourceProfile;
  try {
    const parsed = JSON.parse(String(raw));
    return parsed && typeof parsed === 'object' ? (parsed as SourceProfile) : {};
  } catch {
    return {};
  }
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function authorized(req: FastifyRequest) {
  const expected = env.TANITIO_CONTENT_API_KEY;
  const bearer = String(req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
  const supplied = bearer || String(req.headers['x-api-key'] ?? '');
  if (!expected || !supplied) return false;
  const left = Buffer.from(expected);
  const right = Buffer.from(supplied);
  return left.length === right.length && timingSafeEqual(left, right);
}

function dateOrNull(value: unknown) {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function imageUrl(value: unknown) {
  const path = String(value ?? '').trim();
  if (!path) return null;
  try { return new URL(path, WEBSITE).toString(); } catch { return null; }
}

function parseQuery(raw: unknown): Query {
  return querySchema.parse(raw);
}

function filters(q: Query, fields: string[]) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (q.q) {
    where.push(`(${fields.map((field) => `${field} LIKE ?`).join(' OR ')})`);
    for (let i = 0; i < fields.length; i += 1) args.push(`%${q.q}%`);
  }
  if (q.updated_since) {
    where.push('source.updated_at >= ?');
    args.push(new Date(q.updated_since));
  }
  return { where, args };
}

function page(total: number, q: Query, items: unknown[]) {
  return { items, total, hasMore: q.offset + items.length < total };
}

export async function registerTanitioContentSource(app: FastifyInstance) {
  app.addHook('onSend',async(req,reply,payload)=>{if(!enabled||reply.statusCode>=400||typeof payload!=='string')return payload;let body:any;try{body=JSON.parse(payload)}catch{return payload}if(Array.isArray(body.items)&&body.items.length){const ids=body.items.map((i:any)=>i.id);const [rows]:any=await getContentPool().query('SELECT entity_id,published_revision FROM `'+workspaceSchema+'`.content_entries WHERE entity_id IN (?)',[ids]);const revisions=new Map(rows.map((r:any)=>[r.entity_id,Number(r.published_revision)]));for(const item of body.items)item.source_revision=revisions.get(item.id)||null;}reply.header('cache-control','no-store');return JSON.stringify(body);});

  app.addHook('onRequest', async (req, reply) => {
    if (!authorized(req)) {
      return reply.status(401).send({
        error: { code: 'INVALID_API_KEY', message: 'Geçerli Tanitio içerik API anahtarı gerekli.' },
      });
    }
  });

  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: { code: 'INVALID_QUERY', message: 'Sorgu parametreleri geçersiz.', details: error.flatten() } });
    }
    app.log.error(error);
    return reply.status((error as any).statusCode===503?503:500).send({ error: { code: 'CONTENT_SOURCE_ERROR', message: 'İçerik kaynağı okunamadı.' } });
  });

  app.get('/contract', async () => {
    const profile = await loadProfile();
    return {
      contract: profile.contract ?? 'tanitio-web-connection',
      version: '1.0',
      tenant: profile.tenant ?? null,
      locale: profile.locale ?? 'tr-TR',
      locales: LOCALES,
      timezone: profile.timezone ?? 'Europe/Istanbul',
      capabilities: { read: ['articles', 'products', 'projects', 'context'], write: [], publish: false },
      endpoints: { articles: '/articles', products: '/products', projects: '/projects', context: '/context' },
      auth: { type: 'bearer', header: 'Authorization' },
    };
  });

  app.get('/articles', async (req) => {
    const q = parseQuery(req.query);
    const extra = filters(q, ['i.title', 'i.summary', 'i.excerpt', 'i.content']);
    const where = ["source.module_key = 'blog'", 'source.is_published = 1', 'i.locale = ?', ...extra.where];
    const args = [q.locale, ...extra.args];
    const clause = where.join(' AND ');
    const [countResult, rowsResult] = await Promise.all([
      pool.query(`SELECT COUNT(*) total FROM custom_pages source JOIN custom_pages_i18n i ON i.page_id=source.id WHERE ${clause}`, args),
      pool.query(`SELECT source.id,i.slug,i.title,COALESCE(i.summary,i.excerpt) excerpt,COALESCE(source.featured_image,source.image_url) image,i.tags,source.created_at,source.updated_at FROM custom_pages source JOIN custom_pages_i18n i ON i.page_id=source.id WHERE ${clause} ORDER BY source.updated_at DESC LIMIT ? OFFSET ?`, [...args, q.limit, q.offset]),
    ]);
    const total = Number(countResult[0][0]?.total ?? 0);
    const items = rowsResult[0].map((row) => ({
      id: String(row.id), kind: 'article', content_type: 'blog', slug: row.slug, title: row.title,
      excerpt: row.excerpt, url: pageUrl('blog', q.locale, row.slug), image_url: imageUrl(row.image),
      tags: row.tags, published_at: dateOrNull(row.created_at), updated_at: dateOrNull(row.updated_at),
    }));
    return page(total, q, items);
  });

  app.get('/products', async (req) => {
    const q = parseQuery(req.query);
    const extra = filters(q, ['i.name', 'i.summary', 'i.content']);
    const where = ['source.is_active = 1', 'i.locale = ?', ...extra.where];
    const args = [q.locale, ...extra.args];
    const clause = where.join(' AND ');
    const order = q.sort === 'popular' ? 'source.featured DESC, source.display_order ASC' : 'source.updated_at DESC';
    const [countResult, rowsResult] = await Promise.all([
      pool.query(`SELECT COUNT(*) total FROM services source JOIN services_i18n i ON i.service_id=source.id WHERE ${clause}`, args),
      pool.query(`SELECT source.id,source.type,source.featured,source.price_onetime,source.currency,source.is_purchasable,source.featured_image,source.image_url,i.slug,i.name,i.summary,source.created_at,source.updated_at FROM services source JOIN services_i18n i ON i.service_id=source.id WHERE ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`, [...args, q.limit, q.offset]),
    ]);
    const total = Number(countResult[0][0]?.total ?? 0);
    const items = rowsResult[0].map((row) => ({
      id: String(row.id), kind: 'product', content_type: 'service', slug: row.slug, title: row.name,
      excerpt: row.summary, url: pageUrl('services', q.locale, row.slug),
      image_url: imageUrl(row.featured_image ?? row.image_url), category: row.type,
      price: row.price_onetime == null ? null : Number(row.price_onetime), currency: row.currency,
      in_stock: Boolean(row.is_purchasable), popularity: row.featured ? 1 : 0,
      published_at: dateOrNull(row.created_at), updated_at: dateOrNull(row.updated_at),
    }));
    return page(total, q, items);
  });

  app.get('/projects', async (req) => {
    const q = parseQuery(req.query);
    const extra = filters(q, ['i.title', 'i.summary', 'i.content']);
    const where = ['source.is_published = 1', 'i.locale = ?', ...extra.where];
    const args = [q.locale, ...extra.args];
    const clause = where.join(' AND ');
    const order = q.sort === 'popular' ? 'source.is_featured DESC, source.display_order ASC' : 'source.updated_at DESC';
    const [countResult, rowsResult] = await Promise.all([
      pool.query(`SELECT COUNT(*) total FROM projects source JOIN projects_i18n i ON i.project_id=source.id WHERE ${clause}`, args),
      pool.query(`SELECT source.id,source.category,source.is_featured,source.featured_image,source.website_url,i.slug,i.title,i.summary,source.created_at,source.updated_at FROM projects source JOIN projects_i18n i ON i.project_id=source.id WHERE ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`, [...args, q.limit, q.offset]),
    ]);
    const total = Number(countResult[0][0]?.total ?? 0);
    const items = rowsResult[0].map((row) => ({
      id: String(row.id), kind: 'project', content_type: 'case-study', slug: row.slug, title: row.title,
      excerpt: row.summary, url: pageUrl('projects', q.locale, row.slug), image_url: imageUrl(row.featured_image),
      website_url: row.website_url, category: row.category, popularity: row.is_featured ? 1 : 0,
      published_at: dateOrNull(row.created_at), updated_at: dateOrNull(row.updated_at),
    }));
    return page(total, q, items);
  });

  app.get('/context', async () => {
    const [profile, [articles], [products], [projects]] = await Promise.all([
      loadProfile(),
      pool.query("SELECT COUNT(*) total,MAX(updated_at) lastUpdated FROM custom_pages WHERE module_key='blog' AND is_published=1"),
      pool.query('SELECT COUNT(*) total,MAX(updated_at) lastUpdated FROM services WHERE is_active=1'),
      pool.query('SELECT COUNT(*) total,MAX(updated_at) lastUpdated FROM projects WHERE is_published=1'),
    ]);
    return {
      tenant: profile.tenant ?? null, brand: profile.brand ?? null, website: WEBSITE,
      sector: profile.sector ?? null,
      audience: strings(profile.audience),
      contentPillars: strings(profile.contentPillars),
      defaultHashtags: strings(profile.defaultHashtags),
      inventory: {
        articles: { total: Number(articles[0]?.total ?? 0), lastUpdated: dateOrNull(articles[0]?.lastUpdated) },
        products: { total: Number(products[0]?.total ?? 0), lastUpdated: dateOrNull(products[0]?.lastUpdated) },
        projects: { total: Number(projects[0]?.total ?? 0), lastUpdated: dateOrNull(projects[0]?.lastUpdated) },
      },
    };
  });
}
