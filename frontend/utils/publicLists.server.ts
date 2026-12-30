import {previewFor} from './contentPreview.server';
import { BASE_URL } from '@/integrations/apiBase';
import type {
  ApiServicePublic,
  ServiceDto,
  Project,
  CustomPageView,
  UiHomeCopy,
  ProductDto,
  PricingPublicResponse,
  PricingPlan,
  PricingPageCopy,
  FaqDto,
  Faq,
  ReviewDto,
  ResumeGroupedResponse,
  BrandsGroupedResponse,
} from '@/integrations/shared';
import {
  normalizeService,
  normalizeCustomPage,
  normalizeUiHomeSettingValue,
  normalizeProduct,
  normalizePricingPageCopy,
  normalizeFaq,
  splitResume,
  splitBrands,
} from '@/integrations/shared';
import { getStaticSiteSettingValue } from '@/utils/staticSiteSettings.server';

const REVALIDATE_SECONDS = 60;

function buildApiUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  const base = String(BASE_URL || '').replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  if (!params) return url;

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    qs.set(key, String(value));
  }

  const query = qs.toString();
  return query ? `${url}?${query}` : url;
}

async function fetchList<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<T[]> {
  const url = buildApiUrl(path, params);

  const res = await fetch(url, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });

  if (res.status >= 500) throw new Error('Ortak içerik kaynağına erişilemiyor');
  if (!res.ok) return [];

  const data = (await res.json()) as unknown;

  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object' && Array.isArray((data as any).data)) {
    return (data as any).data as T[];
  }

  return [];
}

/**
 * Ceviri EKSIK oldugunda geri duselecek dil.
 *
 * Backend i18n'i alan bazinda COALESCE(istenen, varsayilan) ile cozuyor.
 * Burada `default_locale` olarak ISTENEN DILIN KENDISI gonderiliyordu; bu
 * COALESCE'i etkisiz birakiyor ve cevirisi olmayan kayitlar adi BOS, slug'i
 * NULL olarak donuyordu. gzlteknoloji.com/en/hizmetler sayfasinda 21 hizmetin
 * 16'si basliksiz ve TIKLANAMAZ kartlar olarak cikiyordu (2026-08-09).
 *
 * Sitenin varsayilan dili gonderilince eksik ceviriler o dile duser: icerik
 * cevrilene kadar eksik degil, yalnizca kaynak dilde gorunur.
 */
export async function getServicesListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
}): Promise<ServiceDto[]> {
  const rows = await fetchList<ApiServicePublic>('/services', {
    limit: args.limit ?? 20,
    offset: args.offset ?? 0,
    order: 'display_order.asc',
    locale: args.locale,
    default_locale: args.locale,
  });

  return rows.map(normalizeService);
}

export async function getProjectsListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
  /**
   * Kategoriye gore suzer. HIZMET ve PROJE ayni kategori listesini kullanir
   * (bkz. backend/scripts/gzl-taxonomy.mjs); hizmet detayindaki
   * "bu kategoride yaptigimiz projeler" bolumu bu parametreyle beslenir.
   */
  category?: string | null;
}): Promise<Project[]> {
  return fetchList<Project>('/projects', {
    limit: args.limit ?? 200,
    offset: args.offset ?? 0,
    order: 'display_order.asc',
    view: 'card',
    locale: args.locale,
    is_published: true,
    ...(args.category ? { category: args.category } : {}),
  });
}

export async function getBlogListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
}): Promise<CustomPageView[]> {
  const rows = await fetchList<unknown>('/custom-pages', {
    module_key: 'blog',
    is_published: 1,
    limit: args.limit ?? 60,
    offset: args.offset ?? 0,
    locale: args.locale,
    default_locale: args.locale,
  });

  return rows.map(normalizeCustomPage);
}

export async function getProductsListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
  category?: string;
}): Promise<ProductDto[]> {
  const params: Record<string, string | number | boolean | undefined> = {
    limit: args.limit ?? 50,
    offset: args.offset ?? 0,
    // Urun API'si siralama alanini `order_num` olarak tanir; `display_order` sessizce
    // yok sayiliyor, sira admin'deki "Sira" alanina uymuyordu (2026-10-01).
    order: 'order_num.asc',
    locale: args.locale,
    default_locale: args.locale,
  };
  if (args.category) params.category = args.category;

  const rows = await fetchList<unknown>('/products', params);
  return rows.map(normalizeProduct);
}

/** Yazı yoksa null; API yanıt veremiyorsa hata. Arıza "yazı yok" (404) ya da boş sayfa olarak görünmesin. */
export async function getBlogDetailServer(args: {
  locale: string;
  slug: string;
}): Promise<CustomPageView | null> {
  const preview=await previewFor('blog',args.slug);if(preview)return normalizeCustomPage(preview);
  const url = buildApiUrl(`/custom-pages/by-slug/${encodeURIComponent(args.slug)}`, {
    locale: args.locale,
    default_locale: args.locale,
  });

  const res = await fetch(url, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`blog_detail_unavailable_${res.status}`);

  return normalizeCustomPage(await res.json());
}

/**
 * DIKKAT: Yol `/services/by-slug/:slug`. Onceden `/services/slug/:slug`
 * yaziliydi; backend'de boyle bir rota YOK, istek 404 donuyordu ve fonksiyon
 * catch/`!res.ok` dallarindan sessizce `null` uretiyordu. Sonuc: hizmet detay
 * sayfasi SSR'da bos kaliyor, ServiceJsonLd hic basilmiyordu — hata hicbir
 * yerde gorunmuyordu cunku istemci tarafi ayri (dogru) rotayi kullaniyor.
 */
export async function getServiceDetailServer(args: {
  locale: string;
  slug: string;
}): Promise<ServiceDto | null> {
  const preview=await previewFor('services',args.slug);if(preview)return {...normalizeService(preview),images:preview.images,_preview:true} as ServiceDto;
  const url = buildApiUrl(`/services/by-slug/${encodeURIComponent(args.slug)}`, {
    locale: args.locale,
    default_locale: args.locale,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as unknown;
    if (!data || typeof data !== 'object') return null;
    return normalizeService(data as ApiServicePublic);
  } catch {
    return null;
  }
}

export async function getProjectDetailServer(args: {
  locale: string;
  slug: string;
}): Promise<Project | null> {
  const preview=await previewFor('projects',args.slug);if(preview)return preview as Project;
  const url = buildApiUrl(`/projects/by-slug/${encodeURIComponent(args.slug)}`, {
    locale: args.locale,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as unknown;
    if (!data || typeof data !== 'object') return null;
    const project = data as Project;
    // `by-slug` endpointi yonetim onizlemesi icin taslak kayitlari da
    // dondurebiliyor. Public SSR katmaninda yayin disi projeyi kesinlikle
    // render etme; aksi halde listeden gizlenen taslak dogrudan URL ile
    // goruntulenebiliyor ve arama motorlarinca indekslenebiliyor.
    if (!project.is_published) return null;
    return project;
  } catch {
    return null;
  }
}

export async function getUiHomeServer(args: {
  locale: string;
}): Promise<UiHomeCopy> {
  const value = await getStaticSiteSettingValue('ui_home', args.locale);
  return normalizeUiHomeSettingValue(value ?? null);
}

export async function getPricingPageCopyServer(locale: string): Promise<PricingPageCopy> {
  const value = await getStaticSiteSettingValue('page_pricing', locale);
  return normalizePricingPageCopy(value ?? null, locale);
}

export async function getPricingPublicServer(args: {
  locale: string;
  plans_limit?: number;
}): Promise<PricingPublicResponse | null> {
  const url = buildApiUrl('/pricing', {
    locale: args.locale,
    plans_limit: args.plans_limit ?? 10,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!data || typeof data !== 'object') return null;
    const plansRaw = (data as { plans?: unknown }).plans;
    const plans = Array.isArray(plansRaw) ? (plansRaw as PricingPlan[]) : [];
    return { plans };
  } catch {
    return null;
  }
}

export async function getFaqsListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
}): Promise<Faq[] | null> {
  const url = buildApiUrl('/faqs', {
    locale: args.locale,
    limit: args.limit ?? 50,
    offset: args.offset ?? 0,
    is_active: 1,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'x-locale': args.locale,
        'Accept-Language': args.locale,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data)) return null;
    return data.map((row) => normalizeFaq(row as FaqDto));
  } catch {
    return null;
  }
}

export async function getReviewsListServer(args: {
  locale: string;
  target_type: string;
  target_id: string;
  limit?: number;
  offset?: number;
}): Promise<ReviewDto[]> {
  const url = buildApiUrl('/reviews', {
    locale: args.locale,
    target_type: args.target_type,
    target_id: args.target_id,
    limit: args.limit ?? 100,
    offset: args.offset ?? 0,
    orderBy: 'display_order',
    order: 'asc',
    active: 1,
    approved: 1,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (res.status >= 500) throw new Error('Ortak içerik kaynağına erişilemiyor');
  if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data)) return [];
    return data as ReviewDto[];
  } catch {
    return [];
  }
}

function emptyResumeGrouped(locale: string): ResumeGroupedResponse {
  return {
    locale,
    education: [],
    experience: [],
  };
}

export async function getResumeListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
}): Promise<ResumeGroupedResponse> {
  const url = buildApiUrl('/resume', {
    locale: args.locale,
    default_locale: args.locale,
    limit: args.limit ?? 50,
    offset: args.offset ?? 0,
    order: 'display_order.asc',
    is_active: 1,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return emptyResumeGrouped(args.locale);
    const data = (await res.json()) as unknown;
    const grouped = splitResume(data);
    return {
      locale: args.locale,
      education: grouped.education,
      experience: grouped.experience,
    };
  } catch {
    return emptyResumeGrouped(args.locale);
  }
}

function emptyBrandsGrouped(locale: string): BrandsGroupedResponse {
  return {
    locale,
    logos_left: [],
    logos_right: [],
  };
}

export async function getBrandsListServer(args: {
  locale: string;
  limit?: number;
  offset?: number;
}): Promise<BrandsGroupedResponse> {
  const url = buildApiUrl('/brands', {
    locale: args.locale,
    limit: args.limit ?? 200,
    offset: args.offset ?? 0,
    is_active: 1,
  });

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return emptyBrandsGrouped(args.locale);
    const data = (await res.json()) as unknown;
    return splitBrands(data);
  } catch {
    return emptyBrandsGrouped(args.locale);
  }
}
