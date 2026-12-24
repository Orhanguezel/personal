import { normalizeLocaleParam } from '@/i18n/localeParam';
import { editorOrigin, revisionId, shopSite, sitesHref } from '@/components/site-editor/access.server';
import { editedContent, engineFetch } from '@/components/site-editor/engine.server';

type Params = { params: Promise<{ locale: string; site: string; revision: string; path?: string[] }> };
const assetPath = /^\/_assets\/(?:site-yapici\.css|site-assets\/[a-z0-9][a-z0-9-]*\.(?:css|png|jpe?g|webp|avif|woff2|webm|mp4|vtt))$/i;
const pagePath = /^(?:\/[a-z0-9][a-z0-9-]*)*$/;
const cache = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const previewPolicy = "default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' https:; font-src 'self'; media-src 'self'; form-action 'none'; base-uri 'none'";

async function preview(request: Request, { params }: Params) {
  const { locale: segment, site: siteId, revision, path = [] } = await params;
  if (!revisionId.test(revision)) return new Response(null, { status: 404, headers: cache });
  const access = await shopSite(siteId);
  if (access.status !== 'member') return new Response(null, { status: 404, headers: cache });
  const { site } = access;
  const route = path.length ? '/' + path.join('/') : '';
  const asset = assetPath.test(route);
  const theme = route === `/theme-${revision}.css`;
  if (!asset && !theme && !pagePath.test(route)) return new Response(null, { status: 404, headers: cache });
  const transient = request.method === 'POST';
  let options: RequestInit | undefined;
  if (transient) {
    if (!editorOrigin() || request.headers.get('origin') !== editorOrigin()) return new Response(null, { status: 403, headers: cache });
    if (asset || theme || !request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, { status: 400, headers: cache });
    try {
      const { config, workshop } = await editedContent(site, revision, await request.json());
      options = { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(workshop ? {config,workshop} : config) };
    } catch { return new Response(null, { status: 422, headers: cache }); }
  }
  const revisionPath = `/s/${siteId}/preview/${revision}`;
  const target = asset ? '/assets' + route.slice('/_assets'.length) : `/${transient ? 'render' : 'preview'}/${revision}${route}/`;
  const source = await engineFetch(site, target, options);
  if (!source.ok) return new Response(null, { status: source.status === 404 ? 404 : 502, headers: cache });
  const type = source.headers.get('content-type') ?? '';
  const href = `${sitesHref(normalizeLocaleParam(segment), siteId)}/preview/${revision}`;
  const headers = { ...cache, 'content-type': type, 'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer', 'content-security-policy': `${previewPolicy}; sandbox allow-same-origin; frame-ancestors 'self'` };
  if (asset && !type.startsWith('text/css')) {
    if (!/^(?:image\/|font\/|video\/|text\/vtt)/.test(type)) return new Response(null, { status: 404, headers: cache });
    return new Response(source.body, { headers });
  }
  if (!asset && !type.startsWith(theme ? 'text/css' : 'text/html')) return new Response(null, { status: 502, headers: cache });
  const body = await source.text();
  const markup = (asset || theme ? body : body
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<span class="sb-demo">[^<]*<\/span>/g, ''))
    .replaceAll(revisionPath, href)
    .replace(/(?<=[("'\s])\/(?:site-assets\/|site-yapici\.css)/g, path => href + '/_assets' + path);
  const html = transient ? markup.replace(/<head\b[^>]*>/i, head => head + `<meta http-equiv="Content-Security-Policy" content="${previewPolicy}">`) : markup;
  return new Response(html, { headers: { ...headers, 'x-site-revision': revision } });
}

export const GET = preview;
export const POST = preview;
