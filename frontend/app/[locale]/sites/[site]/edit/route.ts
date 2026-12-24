import { normalizeLocaleParam } from '@/i18n/localeParam';
import { editorOrigin, revisionId, shopSite, sitesHref } from '@/components/site-editor/access.server';
import { isAdditionKind } from '@/components/site-editor/editor-model';
import { activateRevision, EditorError, previewPath, saveDraft, saveLunaDraft, saveStudioSettings } from '@/components/site-editor/engine.server';

type Params = { params: Promise<{ locale: string; site: string }> };
const invalid = (status: number) => new Response(null, { status, headers: { 'cache-control': 'private, no-store' } });
const maxFormBytes = 128 * 1024;
const editorPosition = /^[a-zA-Z0-9.-]{1,48}$/;

export async function POST(request: Request, { params }: Params) {
  const { locale: segment, site: siteId } = await params;
  const locale = normalizeLocaleParam(segment);
  const origin = editorOrigin();
  if (!origin || request.headers.get('origin') !== origin) return invalid(403);
  const access = await shopSite(siteId);
  if (access.status !== 'member') return invalid(access.status === 'guest' ? 401 : 404);
  const { site } = access;
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return invalid(400);
  if (Number(request.headers.get('content-length')) > maxFormBytes) return invalid(413);
  const reader = request.body?.getReader();
  if (!reader) return invalid(400);
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxFormBytes) { await reader.cancel(); return invalid(413); }
    chunks.push(value);
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  const value = (name: string) => form.get(name)?.trim() ?? '';
  const expected = value('expected');
  const selected = value('revision');
  if (!revisionId.test(expected) || !revisionId.test(selected)) return invalid(400);
  const url = new URL(sitesHref(locale, siteId), origin);
  try {
    switch (value('action')) {
      case 'luna': {
        if (site.luna !== 'ready') return invalid(403);
        const prompt = value('prompt');
        if (prompt.length < 5 || prompt.length > 1200) return invalid(400);
        const scope = value('scope');
        if (scope && scope !== 'menu' && (scope.length > 204 || !previewPath.test(scope))) return invalid(400);
        if (selected !== expected) url.searchParams.set('taslak', selected);
        if (scope && scope !== 'menu' && scope !== '/') url.searchParams.set('gorunum', scope);
        url.hash = 'luna';
        url.searchParams.set('taslak', await saveLunaDraft(site, expected, selected, prompt, scope || undefined));
        url.searchParams.set('durum', 'luna-saved');
        break;
      }
      case 'draft': {
        for (const key of ['panel', 'record']) if (editorPosition.test(value(key))) url.searchParams.set(key, value(key));
        const view = value('preview');
        if (view.length <= 204 && view !== '/' && previewPath.test(view)) url.searchParams.set('gorunum', view);
        if (selected !== expected) url.searchParams.set('taslak', selected);
        const kind = value('addition');
        if (kind && !isAdditionKind(kind)) throw new EditorError('invalid_config');
        const addition = isAdditionKind(kind) ? {
          kind, title: value('addition-title'), body: value('addition-body'),
          slug: value('addition-slug'), summary: value('addition-summary'), date: value('addition-date'),
        } : undefined;
        let changes: unknown;
        if (form.has('changes')) changes = JSON.parse(value('changes'));
        else {
          // Existing browser tabs can submit the previous version of the form.
          changes = {
            tagline: value('tagline'), description: value('description'),
            ...(value('image') ? { 'heroImage.url': value('image'), 'heroImage.alt': value('alt') } : {}),
            ...(value('faq') ? { 'presentation.faq': value('faq') } : {}),
          };
        }
        const draft = await saveDraft(site, expected, selected, changes, addition);
        url.searchParams.set('taslak', draft.id);
        if (draft.created) url.searchParams.set('record', draft.created);
        url.searchParams.set('durum', 'saved');
        break;
      }
      case 'settings': {
        const tab = value('tab');
        if (!['design', 'motion', 'marketing'].includes(tab)) return invalid(400);
        url.searchParams.set('tab', tab);
        url.searchParams.set('taslak', selected);
        const draft = await saveStudioSettings(site, expected, selected, JSON.parse(value('settings')));
        url.searchParams.set('taslak', draft);
        url.searchParams.set('durum', 'saved');
        break;
      }
      case 'publish':
      case 'rollback': {
        if (!site.publish || value('confirm') !== '1') return invalid(403);
        await activateRevision(site, value('action') === 'publish' ? 'publish' : 'rollback', expected, selected);
        url.searchParams.set('durum', 'published');
        break;
      }
      default: return invalid(400);
    }
  } catch (error) {
    let state = 'failed';
    if (value('action') === 'luna') {
      const code = error instanceof EditorError ? error.message : 'luna_unavailable';
      state = code === 'luna_no_changes' ? 'luna-empty' : code === 'luna_busy' ? 'luna-busy'
        : code === 'luna_limit' ? 'luna-limit' : 'luna-failed';
    }
    if (error instanceof EditorError && error.message === 'revision_conflict') state = 'conflict';
    if (error instanceof SyntaxError || error instanceof EditorError && error.message === 'invalid_config') state = 'invalid';
    url.searchParams.set('durum', state);
  }
  return new Response(null, { status: 303, headers: { location: url.href, 'cache-control': 'private, no-store' } });
}
