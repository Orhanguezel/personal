// =============================================================
// FILE: frontend/app/[locale]/pricing/page.tsx
// Pricing — server data for plans/FAQs/copy (SSR + client fallback)
// =============================================================

import { getPackageCatalog } from '@/components/website-offer/websiteOffer.server';
import Layout from '@/components/layout/Layout';
import PricingClient from './_component/PricingClient';
import BreadcrumbJsonLd from '@/seo/BreadcrumbJsonLd';
import { unwrapRouteParams, normalizeLocaleParam } from '@/i18n/localeParam';
import { getSeoPage, SEO_PAGE_KEYS, buildMetadata } from '@/seo';
import {
  getPricingPageCopyServer,
  getPricingPublicServer,
  getProductsListServer,
  getFaqsListServer,
} from '@/utils/publicLists.server';
import { fetchFrankfurterUsdRates } from '@/utils/usdFx.server';

const BREADCRUMB_LABELS: Record<string, { home: string; pricing: string }> = {
  de: { home: 'Startseite', pricing: 'Preise' },
  en: { home: 'Home', pricing: 'Pricing' },
  tr: { home: 'Anasayfa', pricing: 'Fiyatlar' },
};

export default async function PricingPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sablon?: string; onizle?: string }>;
}) {
  const p = await unwrapRouteParams(params);
  const locale = normalizeLocaleParam(p?.locale);

  const labels = BREADCRUMB_LABELS[locale] ?? BREADCRUMB_LABELS.en;

  const [initialCopy, initialPricing, initialFaqs, initialFxRates, catalog, products, query] = await Promise.all([
    getPricingPageCopyServer(locale),
    locale === 'tr' ? null : getPricingPublicServer({ locale, plans_limit: 50 }),
    getFaqsListServer({ locale, limit: 50, offset: 0 }),
    fetchFrankfurterUsdRates(),
    getPackageCatalog(locale),
    locale === 'tr' ? getProductsListServer({locale}).catch(() => []) : [],
    searchParams,
  ]);

  const packaged = products.flatMap(({ package:pack, title, slug, cover_image_url:image, subtitle, demo_url:demo }) =>
    pack && title && slug && image ? [{ package:pack, title, slug, image, summary:subtitle ?? '', demo }] : []);
  const erp = products.find(entry => entry.slug === 'firmaya-ozel-erp');
  return (
    <Layout headerStyle={1} footerStyle={1}>
      <BreadcrumbJsonLd
        items={[
          { name: labels.home, url: `/${locale}` },
          { name: labels.pricing, url: `/${locale}/pricing` },
        ]}
      />
      <PricingClient
        locale={locale}
        catalog={catalog}
        templateId={query.onizle ?? query.sablon}
        previewId={query.onizle}
        packaged={packaged}
        initialCopy={initialCopy}
        erp={erp?.title && erp.slug && erp.cover_image_url
          ? {title:erp.title, slug:erp.slug, image:erp.cover_image_url} : undefined}
        initialPricing={locale === 'tr' ? {plans:catalog?.plans ?? []} : initialPricing}
        initialFaqs={initialFaqs}
        initialFxRates={initialFxRates}
      />
    </Layout>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const p = await unwrapRouteParams(params);
  const locale = normalizeLocaleParam(p?.locale);

  const { all, page } = await getSeoPage(SEO_PAGE_KEYS.pricing, { routeLocale: locale });
  return buildMetadata({
    seo: all,
    page,
    canonicalPath: `/${locale}/pricing`,
    ogType: 'website',
  });
}
