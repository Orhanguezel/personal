// src/integrations/shared/products.types.ts
// Site packages (products) types + normalizers

export type ProductModule = { title: string; icon: string; items: string[] };
export type ProductScreen = { src: string; title: string; text: string };
export type ProductStep = { title: string; text: string };
export type ProductQuestion = { question: string; answer: string };
/** `group` is sold for this product, `base` is the module every purchase starts with, `monthly` rents all modules. */
export type ProductPackage = { group: string; base: string; monthly: string | null };

export interface ProductDto {
  id: string;
  product_type: 'digital' | 'service';
  category: string;
  price_onetime: string | null;
  price_monthly: string | null;
  currency: string;
  status: string;
  is_featured: number;
  display_order: number;
  cover_image_url: string | null;
  gallery: string[] | null;
  demo_url: string | null;
  download_url: string | null;
  tags: string[] | null;
  tech_stack: string[] | null;
  paypal_plan_id: string | null;
  created_at: string;
  updated_at: string;
  // i18n
  title: string | null;
  slug: string | null;
  subtitle: string | null;
  description: string | null;
  features: string[] | null;
  package: ProductPackage | null;
  modules: ProductModule[];
  screens: ProductScreen[];
  steps: ProductStep[];
  questions: ProductQuestion[];
  note: string | null;
  seo_title: string | null;
  seo_description: string | null;
  locale_resolved: string | null;
}

export interface ProductListQueryParams {
  locale?: string;
  default_locale?: string;
  limit?: number;
  offset?: number;
  order?: string;
  q?: string;
  product_type?: string;
  category?: string;
  is_featured?: boolean;
}

export interface ProductListResult {
  items: ProductDto[];
  total: number;
}

function safeJsonArray(val: unknown): string[] | null {
  if (!val) return null;
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {}
  }
  return null;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const reference = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Rows without every required text are dropped instead of being rendered half empty. */
function rows<K extends string>(value: unknown, keys: readonly K[]): (Record<K, string> & { items: string[] })[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry: unknown) => {
    if (!entry || typeof entry !== 'object') return [];
    const source = entry as Record<string, unknown>;
    const row = Object.fromEntries(keys.map(key => [key, text(source[key])])) as Record<K, string>;
    if (keys.some(key => !row[key])) return [];
    return [{ ...row, items: safeJsonArray(source.items) ?? [] }];
  });
}

function productPackage(value: unknown): ProductPackage | null {
  const source = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const group = text(source.group), base = text(source.base), monthly = text(source.monthly);
  return reference.test(group) && reference.test(base)
    ? { group, base, monthly: reference.test(monthly) ? monthly : null } : null;
}

/** The admin API keeps specification values as text, so the page sections arrive as one JSON string. */
function productDetails(value: unknown): Record<string, unknown> {
  try {
    const parsed: unknown = typeof value === 'string' ? JSON.parse(value) : value;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function normalizeProduct(raw: any): ProductDto {
  const category = raw.category;
  const categoryLabel =
    typeof category === 'string'
      ? category
      : category && typeof category === 'object'
        ? category.name ?? category.slug ?? ''
        : '';
  const specifications =
    raw.specifications && typeof raw.specifications === 'object'
      ? raw.specifications
      : {};
  const details = productDetails(specifications.details);
  const cover = raw.cover_image_url ?? raw.image_url ?? null;

  return {
    id: raw.id ?? '',
    product_type: raw.product_type ?? raw.item_type ?? 'service',
    category: categoryLabel || 'SaaS',
    price_onetime: raw.price_onetime ?? null,
    price_monthly: raw.price_monthly ?? null,
    currency: raw.currency ?? 'EUR',
    status: raw.status ?? (raw.is_active ? 'active' : 'draft'),
    is_featured: raw.is_featured ?? 0,
    display_order: raw.display_order ?? raw.order_num ?? 0,
    cover_image_url: raw.slug === 'tanitio' && cover === '/media/shared/products/sozial.webp'
      ? '/media/shared/portfolio/tanitio/kapak-1600x900.webp'
      : cover,
    gallery: safeJsonArray(raw.gallery ?? raw.images),
    demo_url: raw.demo_url || specifications.demo_url || null,
    download_url: raw.download_url ?? null,
    tags: safeJsonArray(raw.tags),
    tech_stack: safeJsonArray(raw.tech_stack ?? specifications.tech_stack),
    paypal_plan_id: raw.paypal_plan_id ?? null,
    created_at: raw.created_at ?? '',
    updated_at: raw.updated_at ?? '',
    title: raw.title ?? null,
    slug: raw.slug ?? null,
    subtitle: raw.subtitle ?? raw.meta_description ?? null,
    description: raw.description ?? null,
    features: safeJsonArray(raw.features ?? specifications.features),
    package: productPackage(details.package),
    modules: rows(details.modules, ['title', 'icon'] as const).filter(row => row.items.length),
    screens: rows(details.screens, ['src', 'title', 'text'] as const)
      .filter(row => row.src.startsWith('/media/')),
    steps: rows(details.steps, ['title', 'text'] as const),
    questions: rows(details.questions, ['question', 'answer'] as const),
    note: text(details.note) || null,
    seo_title: raw.seo_title ?? raw.meta_title ?? null,
    seo_description: raw.seo_description ?? raw.meta_description ?? null,
    locale_resolved: raw.locale_resolved ?? null,
  };
}

export function formatPrice(amount: string | null, currency = 'EUR'): string {
  if (!amount) return '';
  const num = parseFloat(amount);
  if (isNaN(num)) return '';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}
