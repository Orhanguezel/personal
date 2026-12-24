import {commonEnabled,commonAlternates} from './sharedContent.server';
import { localizePath, routeFromSegment } from '@/i18n/routes';
// =============================================================
// FILE: src/seo/metadata.ts
// FINAL — Next.js Metadata builder (STRICT + clean)
// - Helpers in src/seo/utils.ts
// - NO hard fallbacks
// - robots: page.noindex overrides, else parses seo.defaults.robots
// - themeColor REMOVED (App Router should use generateViewport)
// =============================================================

import type { Metadata } from 'next';
import type { SeoAll, SeoPage } from '@/integrations/shared';
import { localizeAnyPath } from '@/i18n/routes';

import {
  joinUrl,
  applyTemplate,
  asKeywords,
  toAbsUrl,
  buildRobots,
  buildIconsFromSeo,
  safeText,
} from '@/integrations/shared';

const SITE_LOCALES = ['de', 'en', 'tr'] as const;
const DEFAULT_SITE_LOCALE = 'de';

const OG_LOCALE_BY_ROUTE: Record<string, string> = {
  de: 'de_DE',
  en: 'en_US',
  tr: 'tr_TR',
};

const SHOWCASE_OG_IMAGE = '/assets/imgs/guezel-showcase/og-default.jpg';
const DEPRECATED_OG_IMAGE_SUFFIXES = [
  '/assets/imgs/home-page-3/hero/img-1.png',
  '/assets/imgs/home-page-3/hero/img-1.webp',
];

const fallbackDescriptions: Record<string, Record<string, string>> = {
  home: {
    tr: 'GZL Teknoloji’nin özel yazılım, kurumsal web, e-ticaret, otomasyon ve SEO hizmetlerini, SaaS ürünlerini ve tamamladığı projeleri inceleyin.',
    de: 'Entdecken Sie individuelle Software, ERP- und CRM-Lösungen, Webentwicklung und Projekte von Orhan Güzel.',
    en: 'Explore custom software, ERP and CRM solutions, web development, and completed projects by Orhan Güzel.',
  },
  products: {
    tr: 'İş süreçleri, pazarlama, ihracat ve operasyon için geliştirdiğimiz SaaS ürünlerini ve uygulama ayrıntılarını inceleyin.',
    de: 'Entdecken Sie unsere Softwareprodukte für Marketing, Export und betriebliche Abläufe und lesen Sie die jeweiligen Produktdetails.',
    en: 'Explore our software products for marketing, export and business operations, with details for each application.',
  },
  work: {
    tr: 'Tamamladığımız web sitelerini, e-ticaret uygulamalarını ve özel yazılım projelerini kullanım alanları ve proje ayrıntılarıyla inceleyin.',
    de: 'Sehen Sie abgeschlossene Websites, E-Commerce-Projekte und individuell entwickelte Software mit Projektbeschreibungen.',
    en: 'Browse completed websites, e-commerce applications and custom software projects with their project details.',
  },
  services: {
    tr: 'Özel yazılım, web geliştirme, pazarlama otomasyonu ve teknik SEO hizmetlerimizi kullanım alanlarıyla inceleyin.',
    de: 'Entdecken Sie unsere Leistungen für individuelle Software, Webentwicklung, Marketingautomatisierung und technisches SEO.',
    en: 'Explore services in custom software, web development, marketing automation and technical SEO.',
  },
  pricing: {
    tr: 'Web sitesi ve dijital hizmet paketlerini kapsamlarına göre inceleyin ve projenize uygun çalışma biçimini seçin.',
    de: 'Vergleichen Sie Leistungen und Pakete für Websites und digitale Projekte nach ihrem jeweiligen Umfang.',
    en: 'Compare website and digital service packages by scope and find an option for your project.',
  },
  blog: {
    tr: 'Yazılım geliştirme, web siteleri, otomasyon ve dijital pazarlama üzerine yazılarımızı ve uygulama örneklerimizi okuyun.',
    de: 'Lesen Sie Beiträge und Praxisbeispiele zu Softwareentwicklung, Websites, Automatisierung und digitalem Marketing.',
    en: 'Read practical articles and examples about software development, websites, automation and digital marketing.',
  },
  faq: {
    tr: 'Web sitesi ve özel yazılım projelerinin kapsamı, çalışma süreci ve teslimi hakkında sık sorulan soruların yanıtlarını bulun.',
    de: 'Antworten auf häufige Fragen zu Umfang, Zusammenarbeit und Übergabe bei Websites und individuellen Softwareprojekten.',
    en: 'Find answers to common questions about scope, collaboration and delivery for websites and custom software projects.',
  },
  impressum: {
    tr: 'GZL Teknoloji’nin yasal unvanını, şirket bilgilerini ve resmi iletişim kanallarını inceleyin.',
    de: 'Das Impressum von Güzel Web Design mit Angaben zum Anbieter und den offiziellen Kontaktmöglichkeiten.',
    en: 'Read the Güzel Web Design legal notice, including provider details and official contact information.',
  },
};

function staticDescription(path?: string): string | undefined {
  const [locale, segment, detail] = path?.split('/').filter(Boolean) ?? [];
  if (!locale || detail) return undefined;
  const route = segment ? routeFromSegment(locale, segment) ?? segment : 'home';
  return fallbackDescriptions[route]?.[locale];
}

function normalizeCanonicalPathForAlternates(path: string | undefined): string | undefined {
  if (!path) return undefined;
  const t = safeText(path).trim();
  if (!t) return undefined;
  return t.startsWith('/') ? t : `/${t}`;
}

/** Convert an internal App Router path to the single public localized URL. */
function localizeCanonicalPath(path: string | undefined): string | undefined {
  const normalized = normalizeCanonicalPathForAlternates(path);
  if (!normalized) return undefined;

  const segments = normalized.split('/').filter(Boolean);
  const locale = segments[0];
  if (!(SITE_LOCALES as readonly string[]).includes(locale)) return normalized;

  const internalSuffix = segments.length > 1 ? `/${segments.slice(1).join('/')}` : '/';
  const localizedSuffix = localizeAnyPath(locale, internalSuffix);
  return localizedSuffix === '/' ? `/${locale}` : `/${locale}${localizedSuffix}`;
}

function inferRouteLocaleFromPath(path: string | undefined): string | undefined {
  if (!path) return undefined;
  const first = path.split('/').filter(Boolean)[0];
  return first && (SITE_LOCALES as readonly string[]).includes(first) ? first : undefined;
}

/** DE/EN/TR + x-default alternate URLs for hreflang. */
function buildHreflangLanguages(
  canonicalBase: string,
  pathWithLocale: string | undefined,
  localizedPaths?: Partial<Record<(typeof SITE_LOCALES)[number], string>>,
): Record<string, string> | undefined {
  const p = normalizeCanonicalPathForAlternates(pathWithLocale);
  if (!p) return undefined;
  const segments = p.split('/').filter(Boolean);
  if (segments.length < 1) return undefined;
  if (!(SITE_LOCALES as readonly string[]).includes(segments[0])) return undefined;
  const suffix = segments.length > 1 ? `/${segments.slice(1).join('/')}` : '';
  const languages: Record<string, string> = {};
  for (const loc of SITE_LOCALES) {
    const explicitPath = localizeCanonicalPath(localizedPaths?.[loc]);
    if (explicitPath) {
      languages[loc] = joinUrl(canonicalBase, explicitPath);
      continue;
    }
    const localizedSuffix = suffix ? localizeAnyPath(loc, suffix) : '';
    languages[loc] = joinUrl(canonicalBase, `/${loc}${localizedSuffix}`);
  }
  languages['x-default'] = languages[DEFAULT_SITE_LOCALE];
  return languages;
}

function normalizeOgImagePath(image: unknown): string | null {
  const raw = safeText(image).trim();
  if (!raw) return null;
  return DEPRECATED_OG_IMAGE_SUFFIXES.some((suffix) => raw.endsWith(suffix))
    ? SHOWCASE_OG_IMAGE
    : raw;
}

function buildLegacyMetadata(args: {
  seo: SeoAll;
  page?: SeoPage | null;

  titleVars?: Record<string, string>;
  descVars?: Record<string, string>;
  keywordsVars?: Record<string, string>;

  canonicalPath?: string;
  localizedPaths?: Partial<Record<(typeof SITE_LOCALES)[number], string>>;
  ogType?: 'website' | 'article';
}): Metadata {
  const {
    seo,
    page,
    titleVars,
    descVars,
    keywordsVars,
    canonicalPath,
    localizedPaths,
    ogType,
  } = args;

  const d = seo.defaults;

  const siteName = safeText(d.siteName).trim();
  const canonicalBase = safeText(d.canonicalBase).trim();

  if (!siteName) throw new Error('[SEO] Missing required: seo.defaults.siteName');
  if (!canonicalBase) throw new Error('[SEO] Missing required: seo.defaults.canonicalBase');

  const varsTitle = { ...(titleVars || {}), siteName };
  const varsDesc = { ...(descVars || {}), siteName };
  const varsKw = { ...(keywordsVars || {}), siteName };

  const pageTitle =
    page?.title ?? (page?.titleTemplate ? applyTemplate(page.titleTemplate, varsTitle) : siteName);

  const pageDesc =
    page?.description?.trim() ||
    (page?.descriptionTemplate ? applyTemplate(page.descriptionTemplate, varsDesc).trim() : '') ||
    staticDescription(canonicalPath);

  const pageKeywords =
    asKeywords(page?.keywords) ??
    (page?.keywordsTemplate ? applyTemplate(page.keywordsTemplate, varsKw) : undefined);

  const rawCanonicalPath =
    page?.canonicalPath && safeText(page.canonicalPath).trim()
      ? safeText(page.canonicalPath).trim()
      : canonicalPath && safeText(canonicalPath).trim()
        ? safeText(canonicalPath).trim()
        : undefined;
  const pathForAlternates = localizeCanonicalPath(rawCanonicalPath);
  const canonical = pathForAlternates
    ? joinUrl(canonicalBase, pathForAlternates)
    : canonicalBase;

  const hreflangLanguages = buildHreflangLanguages(
    canonicalBase,
    pathForAlternates,
    localizedPaths,
  );
  const routeLocale = inferRouteLocaleFromPath(pathForAlternates);
  const primaryOgLocale = routeLocale
    ? OG_LOCALE_BY_ROUTE[routeLocale]
    : d.ogLocale
      ? d.ogLocale
      : undefined;
  const allOgLocales = ['de_DE', 'en_US', 'tr_TR'];
  const alternateOgLocales = primaryOgLocale
    ? allOgLocales.filter((l) => l !== primaryOgLocale)
    : allOgLocales;

  const robots = buildRobots(Boolean(page?.noindex), d.robots);

  const ogImage = toAbsUrl(canonicalBase, normalizeOgImagePath(page?.ogImage));
  const finalOgType: 'website' | 'article' = ogType || page?.ogType || 'website';

  const icons = buildIconsFromSeo(seo.icons);

  return {
    title: pageTitle,
    ...(pageDesc ? { description: pageDesc } : {}),
    ...(pageKeywords ? { keywords: pageKeywords } : {}),

    metadataBase: new URL(canonicalBase),
    alternates: {
      canonical,
      ...(hreflangLanguages ? { languages: hreflangLanguages } : {}),
    },

    ...(robots ? { robots } : {}),
    ...(d.author ? { authors: [{ name: d.author }] } : {}),

    openGraph: {
      type: finalOgType,
      ...(primaryOgLocale ? { locale: primaryOgLocale } : {}),
      ...(alternateOgLocales.length ? { alternateLocale: alternateOgLocales } : {}),
      siteName,
      title: pageTitle,
      ...(pageDesc ? { description: pageDesc } : {}),
      url: canonical,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },

    twitter: {
      ...(d.twitterCard ? { card: d.twitterCard } : {}),
      title: pageTitle,
      ...(pageDesc ? { description: pageDesc } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },

    ...(icons ? { icons } : {}),
  };
}

export async function buildMetadata(args:Parameters<typeof buildLegacyMetadata>[0]):Promise<Metadata>{
 const p=args.canonicalPath?.split('/').filter(Boolean);if(p?.length){args={...args,canonicalPath:'/'+p[0]+localizePath(p[0],'/'+p.slice(1).join('/'))};}
 const result=buildLegacyMetadata(args);
 if(commonEnabled&&args.canonicalPath){const alternates=await commonAlternates(args.canonicalPath);if(alternates){result.alternates=alternates;if(result.openGraph)result.openGraph={...result.openGraph,url:alternates.canonical};}}
 return result;
}
