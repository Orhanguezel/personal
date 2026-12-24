// ---------------------------------------------------------------------
// FILE: src/app/(public)/work/page.tsx
// ---------------------------------------------------------------------
import Layout from '@/components/layout/Layout';
import WorkClient from './_component/Work.client';
import { portfolioReviews } from '@/components/content/portfolioReviews.server';
import { portfolioServiceDetails } from '@/components/content/portfolioServiceDetails.server';
import BreadcrumbJsonLd from '@/seo/BreadcrumbJsonLd';
import { normalizeLocaleParam, unwrapRouteParams } from '@/i18n/localeParam';
import { getSeoPage, SEO_PAGE_KEYS, buildMetadata } from '@/seo';
import { getProjectsListServer } from '@/utils/publicLists.server';
import { getDeliveredWebsitePortfolio } from '@/components/website-offer/websiteOffer.server';
import { localizePath } from '@/i18n/routes';
import styles from '@/components/content/showcase.module.css';

const BREADCRUMB_LABELS: Record<string, { home: string; work: string }> = {
  de: { home: 'Startseite', work: 'Projekte' },
  en: { home: 'Home', work: 'Work' },
  tr: { home: 'Anasayfa', work: 'Projeler' },
};

export const dynamic = 'force-dynamic';

export default async function Work({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ proje?: string }>;
}) {
  const [{ locale }, { proje }] = await Promise.all([params, searchParams]);
  const focus = typeof proje === 'string' && /^site-[a-f0-9]{20}$/.test(proje) ? proje : undefined;
  const safeLocale = normalizeLocaleParam(locale);
  const [initialItems, delivered] = await Promise.all([
    getProjectsListServer({ locale: safeLocale, limit: 200 }),
    getDeliveredWebsitePortfolio(),
  ]);

  const labels = BREADCRUMB_LABELS[safeLocale] ?? BREADCRUMB_LABELS.en;
  const servicesByProject = Object.fromEntries(
    Object.entries(portfolioServiceDetails).map(([id, details]) => [id, (details[safeLocale] ?? details.en).services]),
  );

  return (
    <Layout headerStyle={1} footerStyle={1}>
      <BreadcrumbJsonLd items={[
        { name: labels.home, url: `/${safeLocale}` },
        { name: labels.work, url: `/${safeLocale}${localizePath(safeLocale, '/work')}` },
      ]} />
      <section className={`section-work pb-150 ${styles.scope}`}>
        <WorkClient locale={safeLocale} initialItems={initialItems} delivered={delivered} portfolioReviews={portfolioReviews}
          servicesByProject={servicesByProject} focusedProject={focus} />
      </section>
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

  const { all, page } = await getSeoPage(SEO_PAGE_KEYS.work, { routeLocale: locale });
  return buildMetadata({
    seo: all,
    page,
    canonicalPath: `/${locale}/work`,
    ogType: 'website',
  });
}
