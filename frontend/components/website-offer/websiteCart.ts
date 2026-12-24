import { localizePath } from '@/i18n/routes';
import type { WebsiteOffer } from './types';

type CartOffer = { id: string; locale: WebsiteOffer['locale'] };
const activeKey = 'website-offer-active-cart';
export const websiteOfferId = /^(?:urun-)?[a-f0-9]{32}$/;
export const websiteCartStorageKey = (id: string) => `website-offer-cart:${id}`;
export const websiteAccountPath = (locale: string) => `/site-teklifi/hesap?lang=${encodeURIComponent(locale)}`;

export function websiteCartPath(locale: string, id?: string, selection?: string[]) {
  const path = `/${locale}${localizePath(locale, '/cart')}`;
  if (!id) return path;
  const query = new URLSearchParams({ site: id });
  if (selection) {
    query.set('restore', '1');
    selection.forEach(addon => query.append('addon', addon));
  }
  return `${path}?${query}`;
}

export function availableAddonIds(offer: Pick<WebsiteOffer, 'addons'>, stored: string[]) {
  const addons = new Map(offer.addons.map(addon => [addon.id, addon]));
  let selected: string[] = [];
  for (const id of stored) {
    const addon = addons.get(id);
    if (addon) selected = [...selected.filter(other => other !== id && !addon.incompatibleWith?.includes(other)), id];
  }
  return offer.addons.filter(addon => selected.includes(addon.id)).map(addon => addon.id);
}

export function readWebsiteCart(id: string): string[] | null {
  try {
    const items: unknown = JSON.parse(window.localStorage.getItem(websiteCartStorageKey(id)) ?? 'null');
    return Array.isArray(items) ? items.filter((id): id is string => typeof id === 'string') : null;
  } catch {
    return null;
  }
}

export function readActiveWebsiteCart(): CartOffer | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(activeKey) ?? 'null') as Partial<CartOffer> | null;
    if (typeof value?.id !== 'string' || !websiteOfferId.test(value.id)) return null;
    if (value.locale !== 'tr' && value.locale !== 'de' && value.locale !== 'en') return null;
    return { id: value.id, locale: value.locale };
  } catch {
    return null;
  }
}

export function saveWebsiteCart({ id, locale }: CartOffer, items: string[] | null) {
  try {
    const key = websiteCartStorageKey(id);
    if (items) {
      window.localStorage.setItem(key, JSON.stringify(items));
      window.localStorage.setItem(activeKey, JSON.stringify({ id, locale }));
    } else {
      window.localStorage.removeItem(key);
      if (readActiveWebsiteCart()?.id === id) window.localStorage.removeItem(activeKey);
    }
    return true;
  } catch {
    return false;
  }
}
