import { editorOrigin, shopSite, studioFetch } from '@/components/site-editor/access.server';
import { imageTypes, maxUploadBytes, uploadedImage } from '@/components/site-editor/media';

const result = (status: number, body: object = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });

export async function POST(request: Request, { params }: { params: Promise<{ site: string }> }) {
  const origin = editorOrigin();
  if (!origin || request.headers.get('origin') !== origin) return result(403);
  const { site: id } = await params;
  const access = await shopSite(id);
  if (access.status !== 'member') return result(access.status === 'guest' ? 401 : 404);
  const type = request.headers.get('content-type') ?? '';
  if (!imageTypes.includes(type)) return result(415);
  if (Number(request.headers.get('content-length')) > maxUploadBytes) return result(413);
  const reader = request.body?.getReader();
  if (!reader) return result(415);
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxUploadBytes) { await reader.cancel(); return result(413); }
    chunks.push(value);
  }
  try {
    const response = await studioFetch(`/studio/sites/${id}/media`, access.site, {
      method: 'POST', headers: { 'content-type': type }, body: Buffer.concat(chunks),
    }, 20_000);
    if ([409, 413, 415, 429].includes(response.status)) return result(response.status);
    if (!response.ok) return result(503);
    const value = await response.json() as { path?: string };
    return typeof value.path === 'string' && uploadedImage.test(value.path) ? result(201, { path: value.path }) : result(503);
  } catch { return result(503); }
}
