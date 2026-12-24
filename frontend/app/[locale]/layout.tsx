import Script from 'next/script';
import {cookies} from 'next/headers';
import ContentPreviewBanner from '@/components/layout/ContentPreviewBanner';
export const dynamic = 'force-dynamic';
// =============================================================
// FILE: frontend/app/[locale]/layout.tsx
// FINAL — Locale segment wrapper (NOW ROOT LAYOUT for this segment)
// - Defines <html><body> with correct lang attribute
// - Includes global styles and fonts
// =============================================================

import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import '@/app/editorial-fonts.css';
import { AppProviders } from '@/app/providers';
import { unwrapRouteParams, normalizeLocaleParam } from '@/i18n/localeParam';
import { getSeoAll } from '@/seo';
import JsonLd from '@/seo/JsonLd';
import { GlobalScripts } from '@/seo/scripts';
import { getSiteJsonLdGraph } from '@/seo/seo.server';
import { buildIconsFromSeo } from '@/integrations/shared';
import { getStaticSiteSettingsServer } from '@/utils/staticSiteSettings.server';
import { StaticSiteSettingsProvider } from '@/utils/staticSiteSettings.context';

// Global Styles
import '@/public/assets/css/vendors/bootstrap.min.css';
import '@/public/assets/css/vendors/swiper-bundle.min.css';
import '@/public/assets/css/vendors/carouselTicker.css';
import '@/public/assets/css/vendors/magnific-popup.css';
import '@/public/assets/fonts/remixicon/remixicon.css';
import '@/public/assets/css/main.css';
import '@/app/global.css';

const fontVars='font-editorial';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const p = await unwrapRouteParams(params);
  const locale = normalizeLocaleParam(p?.locale);

  // locale GECILMELI: gecilmezse SEO katmani cookies()/headers() kullanip
  // statik render'da DYNAMIC_SERVER_USAGE firlatiyor (detay sayfalari 500).
  const siteJsonLd = await getSiteJsonLdGraph({ routeLocale: locale });

  // Arayuz metinleri sunucuda okunur; bkz. staticSiteSettings.context.tsx
  const uiSettings = await getStaticSiteSettingsServer(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={fontVars} suppressHydrationWarning>
        <JsonLd data={siteJsonLd} id="site" />
        <GlobalScripts locale={locale} />
        {/^https:\/\/(?:www\.)?(?:gzlteknoloji|guezelwebdesign)\.com\/?$/.test(process.env.NEXT_PUBLIC_SITE_URL || '') && (
          <Script id="annual-cart" src="/site-teklifi/hazir-site/sepet.js?v=1" strategy="afterInteractive" />
        )}
        <StaticSiteSettingsProvider value={uiSettings}>
          <AppProviders>{(await cookies()).has('content_preview')&&<ContentPreviewBanner/>}{children}</AppProviders>
        </StaticSiteSettingsProvider>
      </body>
    </html>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const p = await unwrapRouteParams(params);
  const locale = normalizeLocaleParam(p?.locale);

  const seo = await getSeoAll({ routeLocale: locale });
  const icons = buildIconsFromSeo(seo.icons);

  return {
    ...(icons ? { icons } : {}),
    other: {
      'facebook-domain-verification': 'gsahjqmhjch65399xux7x44xhmih4m',
    },
  };
}

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'de' },
    { locale: 'tr' },
  ];
}
