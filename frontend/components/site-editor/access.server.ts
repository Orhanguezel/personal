import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { localizePath } from '@/i18n/routes';

const memberCookie = '__Host-website-member';
const sessionPattern = /^[A-Za-z0-9_-]{43}$/;
export const siteId = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const revisionId = /^[a-f0-9]{64}$/;
const origins = new Set(['https://gzlteknoloji.com', 'https://www.guezelwebdesign.com']);

export type SiteBinding = {
  id: string; label: string; publish: boolean; initial: boolean; administrator?: boolean;
  luna?: 'ready' | 'pending';
  service: URL; brand: string; session: string;
};

export const editorOrigin = () => {
  const value = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  return origins.has(value) ? value : null;
};

function serviceUrl() {
  const value = process.env.WEBSITE_SITE_STUDIO_API;
  if (!value) return null;
  const url = new URL(value);
  if (url.origin !== value || url.protocol !== 'http:' || url.hostname !== '127.0.0.1') {
    throw new Error('Invalid internal site studio service');
  }
  return url;
}

function readSites(value: unknown): { id: string; label: string; revision: string | null; role: 'editor' | 'publisher' }[] {
  if (!Array.isArray(value) || !value.every(site => typeof site?.id === 'string' && siteId.test(site.id) &&
      typeof site.label === 'string' && (site.revision === null || typeof site.revision === 'string' && revisionId.test(site.revision)) &&
      ['editor', 'publisher'].includes(site.role))) throw new Error('Invalid site memberships');
  return value;
}

export function studioFetch(path: string, context: Pick<SiteBinding, 'service' | 'brand' | 'session'>, options: RequestInit = {}, timeout = 8000) {
  const headers = new Headers(options.headers);
  headers.set('x-studio-brand', context.brand);
  headers.set('x-studio-session', context.session);
  return fetch(new URL(path, context.service), { ...options, headers, cache: 'no-store', redirect: 'error',
    signal: AbortSignal.timeout(timeout) });
}

async function siteAccess(path: string) {
  const service = serviceUrl();
  const origin = editorOrigin();
  if (!service || !origin) return { status: 'disabled' as const };
  const session = (await cookies()).get(memberCookie)?.value;
  if (!session || !sessionPattern.test(session)) return { status: 'guest' as const };
  const brand = new URL(origin).hostname;
  const context = { service, brand, session };
  const response = await studioFetch(path, context).catch(() => null);
  if (!response) return { status: 'unavailable' as const };
  if (response.status === 401) return { status: 'guest' as const };
  if (response.status === 404) return { status: 'missing' as const };
  if (!response.ok) return { status: 'unavailable' as const };
  return { status: 'member' as const, context, data: await response.json() };
}

export const shopSite = cache(async (id: string) => {
  if (!siteId.test(id)) return { status: 'missing' as const };
  const access = await siteAccess(`/studio/sites/${id}`);
  if (access.status !== 'member') return access;
  const [row] = readSites([access.data]);
  if (row.id !== id) return { status: 'missing' as const };
  const luna = access.data.luna === 'ready' || access.data.luna === 'pending' ? access.data.luna : undefined;
  const site: SiteBinding = { ...access.context, id, label: row.label, publish: row.role === 'publisher', luna,
    initial: row.revision === null, administrator: access.data.administrator === true };
  return { status: 'member' as const, site };
});

export function sitesAccountHref(locale: string, administrator = false) {
  return `/site-teklifi/hesap?lang=${locale}&bolum=${administrator ? 'projeler' : 'siteler'}`;
}

export function sitesHref(locale: string, id?: string) {
  return `/${locale}${localizePath(locale, id ? '/sites/' + id : '/sites')}`;
}

export function signInHref(locale: string, next: string) {
  return '/site-teklifi/hesap/giris?' + new URLSearchParams({ lang: locale, next });
}
