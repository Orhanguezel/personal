import {
  DraftError, contentHash, isReviewed, missingParts, publishTime, readArticle, relativeLinks, statusOf,
} from './contract';
import type { Article, Command, DraftInput } from './contract';
import type { Client, Cover, Writer } from './store';

export type Store = Pick<typeof import('./store'), 'readOne' | 'listSlugs' | 'change' | 'dueArticles' | 'publishArticle'>;
export type Request = { client: Client; origin: string; requestId: string; cover: Cover | null; now?: number };

const found = (article: Article | null): Article => {
  if (!article) throw new DraftError('yazi_bulunamadi', 404);
  return article;
};
const unpublished = (article: Article | null): Article => {
  const current = found(article);
  if (current.live) throw new DraftError('yazi_yayinda', 409);
  return current;
};

async function saveDraft(input: DraftInput, current: Article | null, write: Writer, { client, origin, cover }: Request) {
  const locale = input.locale ?? current?.locale ?? client.locales[0]!;
  if (!client.locales.includes(locale)) throw new DraftError('dil_desteklenmiyor', 422);
  if (current && (current.live || current.publishAt)) throw new DraftError('yazi_taslak_degil', 409);
  if (current && current.locale !== locale) throw new DraftError('blog_adresi_zaten_var', 409);
  const id = await write.save({ ...input, locale }, relativeLinks(input.html, origin), current, cover);
  return { id, slug: input.slug, status: 'draft' as const, coverMediaId: null };
}

/** The rules of the drafting contract. Storage is passed in, so the rules hold without a database. */
export async function runCommand(store: Store, command: Command, request: Request) {
  const { client, origin, requestId, now = Date.now() } = request;
  if (command.action === 'list') return store.listSlugs(client, command.data.status);
  const { slug } = command.data;
  if (command.action === 'status') return statusOf(found(await store.readOne(client, slug)));
  if (command.action === 'read') return readArticle(found(await store.readOne(client, slug)), origin);
  return store.change(client, slug, requestId, async (article, write) => {
    if (command.action === 'draft') return saveDraft(command.data, article, write, request);
    const current = unpublished(article);
    if (command.action === 'review') {
      const hash = contentHash(current);
      if (hash !== command.data.contentHash) throw new DraftError('icerik_degisti', 409);
      await write.review(current, hash, command.data.editorNote);
      return { id: current.id, slug, status: statusOf(current).status, contentHash: hash, reviewed: true, missing: missingParts(current) };
    }
    const publishAt = command.data.publishAt === null ? null : publishTime(command.data.publishAt, now);
    if (publishAt && !isReviewed(current)) throw new DraftError('onay_gerekli', 422);
    if (publishAt && missingParts(current).length) throw new DraftError('kalite_kapisi', 422);
    await write.schedule(current, publishAt);
    return { id: current.id, slug, status: publishAt ? 'scheduled' : 'draft', publishAt };
  });
}

/** Publishes what a person approved, exactly as it was approved. A text changed since then stays a draft. */
export async function publishDue(store: Store, now = new Date().toISOString()) {
  const results: { slug: string; result: 'published' | 'refused' | 'skipped' }[] = [];
  for (const target of await store.dueArticles(now)) {
    const result = await store.publishArticle(target, now, (article) => isReviewed(article) && !missingParts(article).length);
    results.push({ slug: target.slug, result });
  }
  return results;
}
