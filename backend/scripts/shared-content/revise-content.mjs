// Apply reviewed text changes to shared content through the writer API.
//   node backend/scripts/shared-content/revise-content.mjs <change directory> [--apply]
// Without --apply it only lists the changes. Environment as in publish-offer.mjs. A second run changes nothing.
// changes.json: { entries: [{ kind, id, revision, parent?, texts?: { tr: { field: value | {file} } }, images? }], withdraw: [{ kind, id }] }
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { same } from './publish-offer.mjs';
import { openWriter, runAsCommand } from './writer.mjs';

const PATHS = { blog: '/admin/custom-pages/', services: '/admin/services/', projects: '/admin/projects/' };
const pathOf = kind => PATHS[kind] ?? (() => { throw Error('unknown_kind ' + kind); })();
const plain = value => {
  if (typeof value !== 'string' || !/^\s*[{[]/.test(value)) return value;
  try { return JSON.parse(value); } catch { return value; }
};
/** Content is stored as text but some readers return it parsed. */
export const sameText = (left, right) => same(left, right) || JSON.stringify(plain(left)) === JSON.stringify(plain(right));

export async function reviseContent({ directory, log = console.log, ...options }) {
  const { entries = [], withdraw = [] } = JSON.parse(await readFile(join(directory, 'changes.json'), 'utf8'));
  const { call, entry, release } = await openWriter({ ...options, log });
  const plans = [];
  for (const item of entries) {
    const path = pathOf(item.kind) + item.id, steps = [];
    const differs = (live, wanted) => Object.entries(wanted).some(([name, value]) => !sameText(live[name], value));
    if (item.parent && differs(await call('GET', path + '?locale=tr'), item.parent)) steps.push({ path, body: { locale: 'tr', ...item.parent } });
    for (const [locale, fields] of Object.entries(item.texts ?? {})) {
      const wanted = {};
      for (const [name, value] of Object.entries(fields)) wanted[name] = value?.file ? (await readFile(join(directory, value.file), 'utf8')).trim() : value;
      const live = await call('GET', `${path}?locale=${locale}`);
      if (live.locale && live.locale !== locale) throw Error(`missing_translation ${item.id} ${locale}`);
      if (differs(live, wanted)) steps.push({ path, body: { locale, ...wanted } });
    }
    for (const { id, locale, ...wanted } of item.images ?? []) {
      const live = (await call('GET', `${path}/images?locale=${locale}`)).find(image => image.id === id);
      if (!live) throw Error('missing_image ' + id);
      if (differs(live, wanted)) steps.push({ path: `${path}/images/${id}`, body: { locale, ...wanted } });
    }
    if (!steps.length) { log(`aynı ${item.kind} ${item.id}`); continue; }
    const { state, revision, published_revision: live } = await entry(item.kind, item.id);
    // The change was reviewed against one revision. Anything newer is someone's edit and is kept.
    if (state !== 'published' || Number(revision) !== item.revision || live !== revision) throw Error(`changed_since_review ${item.kind} ${item.id} r${revision}`);
    log(`değişecek ${item.kind} ${item.id}: ${steps.length} yazma`);
    plans.push({ item, steps });
  }
  const closing = [];
  for (const { kind, id } of withdraw) {
    const { state } = await entry(kind, id);
    log(`${state === 'published' ? 'yayından kalkacak' : 'zaten kapalı'} ${kind} ${id}`);
    if (state === 'published') closing.push({ kind, id });
  }
  if (!options.apply) return;
  // Everything was checked above, so a conflict stops the run before the first write.
  for (const { item, steps } of plans) {
    for (const { path, body } of steps) await call('PATCH', path, { body, headers: { 'if-match': String((await entry(item.kind, item.id)).revision) } });
    await release(item.kind, item.id);
  }
  for (const { kind, id } of closing) {
    await call('POST', `/admin/shared-content/entries/${kind}/${id}/withdraw`, { body: { expected_revision: Number((await entry(kind, id)).revision) } });
    log(`kapandı ${kind} ${id}`);
  }
}

await runAsCommand(import.meta.url, options => reviseContent({ ...options, directory: resolve(process.argv[2] ?? '') }));
