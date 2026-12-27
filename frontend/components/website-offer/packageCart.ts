import type { PricingPlan } from '@/integrations/shared';
import type { ProductPackage } from '@/integrations/shared/products.types';

export type StoreTemplate = {
  id: string;
  name: string;
  headline: string;
  category: string;
  products: { name: string; category: string; detail: string; price: number }[];
};

export type PackageItem = {
  id: string;
  code: string;
  title: string;
  templateId: string | null;
  projectId?: string;
  projectKey?: string;
  priceMinor: number;
  currency: string;
  unit: string;
  note: string;
};

export type ProjectReference = {
  key: string;
  id: string;
  name: string;
  title: string;
  summary: string;
  image: string;
  slug: string;
};

export type ErpProduct = Pick<ProjectReference, 'title' | 'image' | 'slug'>;

/** A product sold through its own package group, shown as one block instead of separate plan cards. */
export type PackagedProduct = ErpProduct & { package: ProductPackage; summary: string; demo: string | null };

export type PackageCatalog = {
  items: PackageItem[];
  templates: StoreTemplate[];
  plans: PricingPlan[];
  groups: {key: string; codes: string[]; projects: ProjectReference[]}[];
};

export type PackageModule = { item: PackageItem; plan: PricingPlan; base: boolean };

function packageModule(catalog: PackageCatalog | null, code: string, base = false): PackageModule[] {
  const plan = catalog?.plans.find(row => row.code === code);
  const item = catalog?.items.find(row => row.code === code && !row.projectId && !row.templateId);
  return plan && item ? [{ item, plan, base }] : [];
}

/** The plan that rents the whole product by the month instead of buying its modules. */
export function packageMonthly(catalog: PackageCatalog | null, product: ProductPackage | null): PackageModule | null {
  const [row] = product?.monthly ? packageModule(catalog, product.monthly) : [];
  return row?.item.unit === 'month' ? row : null;
}

/** Modules on sale for one product, the base module first. Empty when the base module cannot be bought. */
export function packageModules(catalog: PackageCatalog | null, product: ProductPackage | null): PackageModule[] {
  const codes = product ? catalog?.groups.find(group => group.key === product.group)?.codes ?? [] : [];
  const modules = codes.filter(code => code !== product?.monthly)
    .flatMap(code => packageModule(catalog, code, code === product?.base));
  const base = modules.find(row => row.base);
  return base ? [base, ...modules.filter(row => !row.base && row.item.currency === base.item.currency)] : [];
}

export const packageStorageKey = 'website:package-cart';
const reference = /^paket-[a-z0-9][a-z0-9_-]{0,40}$/;
export function packageIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string =>
    typeof id === 'string' && reference.test(id)))] : [];
}

export function readPackages() {
  try {
    return packageIds(JSON.parse(localStorage.getItem(packageStorageKey) ?? '[]'));
  } catch {
    return [];
  }
}

export function savePackages(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(packageStorageKey, JSON.stringify(ids));
    else localStorage.removeItem(packageStorageKey);
    return true;
  } catch {
    return false;
  }
}

export function cartUrl(ids: string[]) {
  const params = new URLSearchParams();
  for (const id of ids) params.append('paket', id);
  return '/tr/sepet' + (ids.length ? '?' + params : '');
}

export function checkoutUrl([first, ...others]: PackageItem[], fromCart = false) {
  const query = new URLSearchParams();
  if (fromCart) query.set('from', 'cart');
  for (const item of others) query.append('addon', item.id);
  return '/site-teklifi/' + first.id + '/odeme' + (query.size ? '?' + query : '');
}

export function amount(item: PackageItem, value = item.priceMinor) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: item.currency }).format(value / 100);
}

export const photo = (template: string, index?: number) =>
  '/assets/imgs/storefront-' + template + (index === undefined ? '' : '-' + index) + '.webp';
