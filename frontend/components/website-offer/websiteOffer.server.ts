import type { PackageCatalog } from './packageCart';
import { cache } from 'react';
import { get } from 'node:http';
import type { DeliveredWebsitePortfolio, WebsiteOffer } from './types';

export const offerSlug = /^site-([a-f0-9]{32})$/;

function offerJson<T>(path: string): Promise<T | null> {
  const domain = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.guezelwebdesign.com').hostname;
  if (domain !== 'gzlteknoloji.com' && domain !== 'www.guezelwebdesign.com') return Promise.resolve(null);
  const origin = process.env.WEBSITE_OFFER_API || 'http://127.0.0.1:18886';
  return new Promise((resolve, reject) => {
    const request = get(`${origin}/site-teklifi/${path}`, {
      headers: { Host: domain, Accept: 'application/json' },
      signal: AbortSignal.timeout(4500),
    }, response => {
      if (response.statusCode !== 200) {
        response.resume();
        if (response.statusCode === 404) resolve(null);
        else reject(new Error('Website offer unavailable'));
        return;
      }
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('error', reject);
      response.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as T);
        } catch (error) { reject(error); }
      });
    });
    request.on('error', reject);
  });
}

export const getWebsiteOffer = cache(async (id: string, locale: string) => {
  const language = id.startsWith('urun-') ? `?lang=${encodeURIComponent(locale)}` : '';
  const offer = await offerJson<WebsiteOffer>(`${id}/urun.json${language}`);
  return offer?.locale === locale ? offer : null;
});

export async function getDeliveredWebsitePortfolio() {
  const rows = await offerJson<DeliveredWebsitePortfolio[]>('portfoy.json').catch(() => null);
  return Array.isArray(rows) ? rows.filter(row =>
    row && typeof row.title === 'string' && typeof row.url === 'string' &&
    row.url.startsWith('https://') && Number.isFinite(row.deliveredAt) &&
    Math.abs(row.deliveredAt) <= 8.64e15
  ).map(({ anchor, review, ...row }) => ({
    ...row,
    ...(/^site-[a-f0-9]{20}$/.test(anchor ?? '') && { anchor }),
    ...(review && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5 &&
      typeof review.body === 'string' && review.body.length <= 1500 && { review }),
  })) : [];
}

// No sale controls in other markets or when the order service cannot quote.
export const getPackageCatalog = cache(async (locale: string) => {
  if (locale !== 'tr') return null;
  const feed = await offerJson<PackageCatalog>('paketler.json').catch(() => null);
  return feed && Array.isArray(feed.items) && Array.isArray(feed.templates) &&
    Array.isArray(feed.plans) && Array.isArray(feed.groups) ? feed : null;
});
