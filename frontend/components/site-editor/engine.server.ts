import 'server-only';
import type { Workshop } from './workshop';
import { get } from 'node:http';
import type { StudioSettings } from './settings';
import { revisionId, studioFetch, type SiteBinding } from './access.server';
import { applyEditorChanges, InvalidEditorChange, type Addition, type PreviewPage } from './editor-model';

type Content = {
  siteId: string; tagline: string; description: string; heroImage?: { url: string; alt: string };
  presentation?: Record<string, unknown>;
} & Record<string, unknown>;
type SiteRevision = { id: string; content: Content; socialProfiles?: Record<string, string> };
type RevisionEvent = { action: 'draft' | 'publish' | 'rollback'; id: string; previous?: string | null };
export type LiveAudit = {
  status: 'measured' | 'queued' | 'failed' | 'no_live';
  source?: 'live' | 'public_demo'; url?: string; failedAt?: string | null;
  audit?: { performance: number; seo: number; geo: number | null; accessibility: number;
    bestPractices: number; device: 'mobile' | 'desktop'; measuredAt: string };
};
export type ProjectPublication = { selected: boolean; eligible: boolean; published: boolean };

export async function liveAudit(site: SiteBinding): Promise<LiveAudit | null> {
  const response = await studioFetch(`/studio/sites/${site.id}/live-audit`, site).catch(() => null);
  return response?.ok ? response.json().catch(() => null) : null;
}

export function projectPublication(site: SiteBinding): Promise<ProjectPublication | null> {
  if (!site.administrator || site.brand !== 'gzlteknoloji.com') return Promise.resolve(null);
  const origin = process.env.WEBSITE_OFFER_API || 'http://127.0.0.1:18886';
  return new Promise(resolve => {
    const request = get(new URL(`/site-teklifi/hesap/proje-portfoy/${site.id}`, origin), {
      headers: { Host: site.brand, Cookie: '__Host-website-member=' + site.session, Accept: 'application/json' },
      signal: AbortSignal.timeout(4500),
    }, response => {
      let payload = '';
      response.setEncoding('utf8');
      response.on('data', chunk => {
        payload += chunk;
        if (payload.length > 4096) response.destroy();
      });
      response.on('error', () => resolve(null));
      response.on('end', () => {
        if (response.statusCode !== 200) return resolve(null);
        try { resolve(JSON.parse(payload)); } catch { resolve(null); }
      });
    });
    request.on('error', () => resolve(null));
  });
}

export function engineFetch(site: SiteBinding, path: string, options?: RequestInit) {
  return studioFetch(`/studio/s/${site.id}${path}`, site, options);
}

export class EditorError extends Error {}

async function tool(site: SiteBinding, name: string, args: object = {}): Promise<unknown> {
  const response = await engineFetch(site, '/mcp', {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream', 'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jsonrpc: '2.0', method: 'tools/call', params: { name, arguments: args }, id: 1 }),
  });
  if (!response.ok) throw new EditorError(response.status === 401 || response.status === 403 ? 'scope_denied' : 'unavailable');
  const reply = await response.json();
  const result = reply.result;
  if (!result) throw new EditorError('unavailable');
  const body = result.structuredContent ?? JSON.parse(result.content[0].text);
  if (result.isError) throw new EditorError(typeof body?.error === 'string' ? body.error : 'unavailable');
  return body;
}

function readRevision(site: SiteBinding, value: unknown): SiteRevision {
  const response = value as SiteRevision | null;
  const fields = response?.content;
  if (!response || !revisionId.test(response.id) || fields?.siteId !== site.id ||
      typeof fields.tagline !== 'string' || typeof fields.description !== 'string') throw new EditorError('unavailable');
  return response;
}

export async function activeSite(site: SiteBinding) {
  return readRevision(site, await tool(site, 'site_get'));
}

export async function revision(site: SiteBinding, id: string) {
  if (!revisionId.test(id)) throw new EditorError('revision_not_found');
  const result = readRevision(site, await tool(site, 'site_revision', { id }));
  if (result.id !== id) throw new EditorError('revision_not_found');
  return result;
}

export async function siteHistory(site: SiteBinding): Promise<RevisionEvent[]> {
  const result = await tool(site, 'site_history');
  if (!Array.isArray(result)) throw new EditorError('unavailable');
  return result.filter(entry => entry && ['draft', 'publish', 'rollback'].includes(entry.action) && revisionId.test(entry.id));
}

export function editorCatalog(site: SiteBinding) {
  return tool(site, 'site_content_catalog');
}

export const previewPath = /^(?:\/|\/[a-z0-9-]+(?:\/[a-z0-9-]+)*)$/;

export async function editorPages(site: SiteBinding, id: string): Promise<PreviewPage[]> {
  const response = await studioFetch(`/studio/sites/${site.id}/pages?revision=${id}`, site).catch(() => null);
  if (!response?.ok) return [];
  const { pages } = await response.json() as { pages?: PreviewPage[] };
  return Array.isArray(pages) ? pages.filter(page => previewPath.test(page.path) && typeof page.label === 'string') : [];
}

export async function loadWorkshop(site: SiteBinding, id: string): Promise<Workshop | null> {
  const response = await studioFetch('/studio/sites/'+site.id+'/workshop?revision='+id, site).catch(()=>null);
  return response?.ok ? response.json().catch(()=>null) : null;
}

export async function editedContent(site: SiteBinding, id: string, changes: unknown, addition?: Addition) {
  const [before, catalog] = await Promise.all([revision(site, id), editorCatalog(site)]);
  try {
    if (changes && typeof changes==='object' && !Array.isArray(changes) && Object.hasOwn(changes,'@workshop')) {
      const {['@workshop']: value, ...regular}=changes as Record<string,unknown>;
      if(typeof value!=='string') throw new InvalidEditorChange();
      const workshop=JSON.parse(value);
      if(!workshop || typeof workshop!=='object' || Array.isArray(workshop)) throw new InvalidEditorChange();
      return {...applyEditorChanges(before.content,catalog,regular,addition,before.socialProfiles),workshop};
    }
    return {...applyEditorChanges(before.content,catalog,changes,addition,before.socialProfiles),workshop:undefined};
  }
  catch (error) {
    if (error instanceof InvalidEditorChange) throw new EditorError('invalid_config');
    throw error;
  }
}

async function checkDraftBase(site: SiteBinding, id: string, expected: string) {
  if (id === expected) return;
  const history = await siteHistory(site);
  if (!history.some(event => event.action === 'draft' && event.id === id && event.previous === expected)) {
    throw new EditorError('revision_conflict');
  }
}

export async function saveDraft(site: SiteBinding, expected: string, base: string, changes: unknown, addition?: Addition) {
  if (!revisionId.test(expected)) throw new EditorError('invalid_config');
  await checkDraftBase(site, base, expected);
  const { config, created, workshop } = await editedContent(site, base, changes, addition);
  if(workshop){
    const result=await studioFetch('/studio/sites/'+site.id+'/workshop',site,{method:'POST',
      headers:{'content-type':'application/json'},body:JSON.stringify({expected,base,config,workshop})});
    if(!result.ok)throw new EditorError(result.status===409?'revision_conflict':'invalid_config');
    const {id}=await result.json();
    if(!revisionId.test(id))throw new EditorError('unavailable');
    return {id,created};
  }
  const saved = await tool(site, 'site_save_draft', { expected, config }) as { id?: string } | null;
  if (!saved?.id || !revisionId.test(saved.id)) throw new EditorError('unavailable');
  return { id: saved.id, created };
}

export async function activateRevision(site: SiteBinding, action: 'publish' | 'rollback', expected: string, revision: string) {
  if (!site.publish || !revisionId.test(expected) || !revisionId.test(revision)) throw new EditorError('scope_denied');
  if (action === 'publish') await checkDraftBase(site, revision, expected);
  await tool(site, action === 'publish' ? 'site_publish' : 'site_rollback', { expected, id: revision });
  const current = await activeSite(site);
  if (current.id !== revision) throw new EditorError('unavailable');
  return current.id;
}

export async function loadStudioSettings(site: SiteBinding, id: string): Promise<StudioSettings | null> {
  const response = await studioFetch(`/studio/sites/${site.id}/settings?revision=${id}`, site).catch(() => null);
  return response?.ok ? response.json() as Promise<StudioSettings> : null;
}

export async function saveStudioSettings(site: SiteBinding, expected: string, base: string, changes: unknown) {
  const response = await studioFetch(`/studio/sites/${site.id}/settings`, site, { method: 'POST',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ expected, base, changes }) });
  if (!response.ok) throw new EditorError(response.status === 409 ? 'revision_conflict' : 'invalid_config');
  const body: { id?: string } = await response.json();
  if (!body.id || !revisionId.test(body.id)) throw new EditorError('unavailable');
  return body.id;
}

export async function saveLunaDraft(site: SiteBinding, expected: string, base: string, prompt: string, scope?: string) {
  const response = await studioFetch(`/studio/sites/${site.id}/luna`, site, {
    method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({expected,base,prompt,scope}),
  }, 24_000);
  const body: { id?: string; error?: string } = await response.json();
  if (!response.ok) {
    if (response.status === 409) throw new EditorError('revision_conflict');
    if (response.status === 429) throw new EditorError(body.error === 'luna_busy' ? 'luna_busy' : 'luna_limit');
    if (response.status === 422) throw new EditorError('luna_no_changes');
    throw new EditorError('luna_unavailable');
  }
  if (!body.id || !revisionId.test(body.id)) throw new EditorError('luna_unavailable');
  return body.id;
}
