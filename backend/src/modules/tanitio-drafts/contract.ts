import { createHash } from 'node:crypto';
import { z } from 'zod';

/** Error codes are part of the contract: lower case words that the caller translates. */
export class DraftError extends Error {
  constructor(
    code: string,
    readonly statusCode: number,
  ) {
    super(code);
  }
}

export const MAX_COVER_BYTES = 450_000;
const MAX_DELAY_MS = 90 * 86_400_000;
const slug = z.string().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const line = (max: number) => z.string().trim().max(max).refine((value) => !/\0|<[^>]*>/.test(value));
const activeHtml = /<\s*\/?\s*(?:script|style|iframe|object|embed|form|svg|math|h1)\b|<[^>]+\son\w+\s*=|(?:href|src)\s*=\s*["']?\s*(?:javascript|data|vbscript):/i;

const inputs = {
  draft: z.object({
    slug, title: line(255).refine((value) => value.length >= 3),
    html: z.string().trim().min(10).max(1_000_000).refine((value) => !value.includes('\0') && !activeHtml.test(value)),
    locale: z.string().max(8).optional(), category: line(120).optional(), excerpt: line(500).optional(),
    seoTitle: line(180).optional(), seoDescription: line(320).optional(), coverAlt: line(255).optional(),
  }).strict(),
  status: z.object({ slug }).strict(),
  read: z.object({ slug }).strict(),
  list: z.object({ status: z.enum(['draft', 'scheduled']) }).strict(),
  review: z.object({
    slug, contentHash: z.string().regex(/^[a-f0-9]{64}$/),
    checks: z.object({
      topicComplete: z.literal(true), whoHowWhy: z.literal(true),
      sourceVerified: z.literal(true), humanReview: z.literal(true),
    }).strict(),
    editorNote: line(65_535).optional(),
  }).strict(),
  schedule: z.object({ slug, publishAt: z.string().datetime({ offset: true }).nullable() }).strict(),
};
export type Action = keyof typeof inputs;
export type DraftInput = z.infer<typeof inputs.draft>;
export type ReviewInput = z.infer<typeof inputs.review>;
export type Command = { [K in Action]: { action: K; data: z.infer<(typeof inputs)[K]> } }[Action];

/** Every request carries exactly one field: the action name with its JSON input. */
export function parseCommand(fields: Record<string, string>): Command {
  const [action, ...rest] = Object.keys(fields);
  if (!action || rest.length || !Object.hasOwn(inputs, action)) throw new DraftError('gecersiz_istek', 422);
  let raw: unknown;
  try {
    raw = JSON.parse(fields[action]!);
  } catch {
    throw new DraftError('gecersiz_istek', 422);
  }
  const parsed = inputs[action as Action].safeParse(raw);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    if (action === 'review' && field === 'checks') throw new DraftError('onay_eksik', 422);
    if (action === 'schedule' && field === 'publishAt') throw new DraftError('gecersiz_yayin_zamani', 422);
    throw new DraftError('gecersiz_istek', 422);
  }
  return { action, data: parsed.data } as Command;
}

export type Article = {
  id: string; locale: string; slug: string; title: string; html: string; excerpt: string | null;
  seoTitle: string | null; seoDescription: string | null; category: string | null;
  cover: string | null; coverAlt: string | null;
  live: boolean; publishedAt: string; updatedAt: string; revision: number;
  reviewedHash: string | null; reviewedAt: string | null; publishAt: string | null;
};

export function contentHash(article: Article): string {
  const { locale, slug, title, html, excerpt, seoTitle, seoDescription, category, cover, coverAlt } = article;
  return createHash('sha256')
    .update(JSON.stringify([locale, slug, title, html, excerpt, seoTitle, seoDescription, category, cover, coverAlt]))
    .digest('hex');
}

export const isReviewed = (article: Article) => article.reviewedHash === contentHash(article);

/** What still keeps the article from being published, in the caller's vocabulary. */
export function missingParts(article: Article): string[] {
  return [
    ...(article.cover && article.coverAlt ? [] : ['kapak_eksik']),
    ...(article.seoDescription ? [] : ['meta_aciklama']),
    ...(/lorem ipsum|\bTODO\b|\b(?:TASLAK|ENTWURF|DRAFT)\s*[—–:-]/.test(article.title + ' ' + article.html) ? ['yer_tutucu'] : []),
  ];
}

export function publishTime(value: string, now: number): string {
  const time = Date.parse(value);
  if (!(time > now && time - now <= MAX_DELAY_MS)) throw new DraftError('gecersiz_yayin_zamani', 422);
  return new Date(time).toISOString();
}

export function statusOf(article: Article) {
  const status = article.live ? 'published' : article.publishAt ? 'scheduled' : 'draft';
  return {
    id: article.id, slug: article.slug, title: article.title, status,
    publishAt: article.live ? article.publishedAt : article.publishAt,
  } as const;
}

/** The reader sees full addresses; the site keeps its own links relative. */
export const absoluteLinks = (html: string, origin: string) =>
  html.replace(/\b(href|src)="\/(?!\/)/g, (_match, name: string) => `${name}="${origin}/`);
export const relativeLinks = (html: string, origin: string) =>
  html.replaceAll(`="${origin}/`, '="/');

export function readArticle(article: Article, origin: string) {
  return {
    ...statusOf(article), html: absoluteLinks(article.html, origin), locale: article.locale,
    excerpt: article.excerpt, seoTitle: article.seoTitle, seoDescription: article.seoDescription, category: article.category,
    coverUrl: article.cover ? new URL(article.cover, origin).href : null, coverAlt: article.coverAlt,
    contentHash: contentHash(article),
    review: article.reviewedAt ? { current: isReviewed(article), reviewedAt: article.reviewedAt } : null,
  };
}
