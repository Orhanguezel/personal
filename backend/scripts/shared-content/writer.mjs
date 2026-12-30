// Client for the shared-content writer API. Without `apply` it refuses every write.
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

export const LOCALES = ['tr', 'en', 'de'];

export async function openWriter({ api, login, apply, fetcher = fetch, log = console.log }) {
  let token = '';
  async function call(method, path, { body, form, headers } = {}) {
    if (method !== 'GET' && path !== '/auth/token' && !apply) throw Error('write_without_apply');
    const response = await fetcher(api + path, { method, redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { accept: 'application/json', 'accept-language': 'tr', ...(token && { authorization: 'Bearer ' + token }),
        ...(body && { 'content-type': 'application/json' }), ...headers },
      body: form ?? (body && JSON.stringify(body)) });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw Error(`${method} ${path} ${response.status} ${data?.error?.message ?? data?.message ?? ''}`);
    return data;
  }
  const key = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 48);
  token = (await call('POST', '/auth/token', { body: { grant_type: 'password', ...login } })).access_token;
  if (!token) throw Error('login_failed');

  const entry = (kind, id) => call('GET', `/admin/shared-content/entries/${kind}/${id}`);
  async function release(kind, id) {
    const { revision, published_revision: live, state } = await entry(kind, id);
    if (state === 'published' && live === revision) return;
    const body = { expected_revision: Number(revision) };
    for (const locale of LOCALES) await call('POST', `/admin/shared-content/entries/${kind}/${id}/approve`, { body: { ...body, locale } });
    await call('POST', `/admin/shared-content/entries/${kind}/${id}/publish`, { body });
    log(`yayında ${kind} ${id} r${revision}`);
  }
  return { call, entry, key, release };
}

/** Runs `work` when the module is started directly; the login comes from the environment. */
export async function runAsCommand(moduleUrl, work) {
  if (!process.argv[1] || moduleUrl !== new URL('file://' + resolve(process.argv[1])).href) return;
  const need = name => process.env[name] || (() => { throw Error(name + ' gerekli'); })();
  await work({ api: need('CONTENT_API').replace(/\/$/, ''), apply: process.argv.includes('--apply'),
    login: { email: need('CONTENT_ADMIN_EMAIL'), password: need('CONTENT_ADMIN_PASSWORD') } });
}
