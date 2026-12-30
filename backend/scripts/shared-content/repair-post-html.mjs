// Repair blog posts whose {"html":"…"} wrapper was stored with unescaped quotes and is therefore not JSON.
//   node backend/scripts/shared-content/repair-post-html.mjs [--apply]
// Without --apply it only lists the broken posts. Environment as in publish-offer.mjs. A second run changes nothing.
import { LOCALES, openWriter, runAsCommand } from './writer.mjs';

const OPEN = '{"html":"', CLOSE = '"}';

/** The valid form of a broken wrapper; null when there is nothing to repair. */
export function repaired(content) {
  const text = String(content ?? '').trim();
  if (!text.startsWith(OPEN) || !text.endsWith(CLOSE)) return null;
  try { JSON.parse(text); return null; } catch { /* only the quotes are wrong, other escapes are kept */ }
  const inner = text.slice(OPEN.length, -CLOSE.length).replace(/\\[\s\S]|"/g, part => part === '"' ? '\\"' : part);
  return JSON.stringify(JSON.parse(OPEN + inner + CLOSE));
}

export async function repairPosts({ log = console.log, ...options }) {
  const { call, entry, release } = await openWriter({ ...options, log });
  const broken = new Map();
  for (const locale of LOCALES) {
    for (const post of await call('GET', `/admin/custom-pages?module_key=blog&locale=${locale}&limit=250`)) {
      const content = post.locale === locale ? repaired(post.content) : null;
      if (!content) continue;
      log(`onarılacak ${locale} ${post.slug}`);
      broken.set(post.id, [...(broken.get(post.id) ?? []), { locale, content }]);
    }
  }
  log(`${broken.size} yazı onarılacak`);
  if (!options.apply) return;
  // A post with an unpublished draft is left alone: publishing the repair would publish the draft too.
  for (const [id, bodies] of broken) {
    const { state, revision, published_revision: live } = await entry('blog', id);
    if (state !== 'published' || live !== revision) { log(`atlandı, yayımlanmamış değişikliği var: ${id}`); continue; }
    for (const body of bodies) await call('PATCH', '/admin/custom-pages/' + id, { body,
      headers: { 'if-match': String((await entry('blog', id)).revision) } });
    await release('blog', id);
  }
}

await runAsCommand(import.meta.url, repairPosts);
