'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { useGetPricingQuery, useListFaqsQuery } from '@/integrations/hooks';
import type { Faq, PricingPageCopy, PricingPlan, PricingPublicResponse } from '@/integrations/shared';
import { safeArr, sanitizeHtml } from '@/integrations/shared';
import type { UsdFxRates } from '@/utils/usdFx.server';
import {
  displayPriceForPlan,
  fxDisclaimer,
  unitLabelForLocale,
} from '@/utils/pricingDisplay';
import { localizePath } from '@/i18n/routes';
import { SUPPORTED_LOCALES } from '@/i18n/config';
import { PackagePicker, PurchaseActions } from '@/components/website-offer/PackagePicker';
import { ErpPackage, ProductPackage, ProjectPicker, inquiry } from '@/components/website-offer/ProjectPicker';
import type { ErpProduct, PackageCatalog, PackagedProduct } from '@/components/website-offer/packageCart';
import { amount, packageModules, packageMonthly } from '@/components/website-offer/packageCart';
import ShowcaseNav from '@/components/content/ShowcaseNav';
import styles from '@/components/content/showcase.module.css';

export type Props = {
  locale: string;
  /** From server (`public/ui` + fallbacks). */
  initialCopy: PricingPageCopy;
  catalog: PackageCatalog | null;
  erp?: ErpProduct;
  packaged?: PackagedProduct[];
  templateId?: string;
  previewId?: string;
  /** `null` = server fetch failed → RTK fallback. */
  initialPricing: PricingPublicResponse | null;
  /** `null` = server fetch failed → RTK fallback. */
  initialFaqs: Faq[] | null;
  /** USD→TRY/EUR kurları (Frankfurter veya yedek). */
  initialFxRates: UsdFxRates;
};

function planGroupKey(code: string): string {
  if (code.startsWith('sosyal-medya-platformu-')) return 'social-platform';
  if (code.startsWith('ihracat-radari-')) return 'export-radar';
  if (code.startsWith('geoserra-')) return 'geoserra';
  if (code.startsWith('amozon-')) return 'amozon';
  if (code.startsWith('eticaret-')) return 'ecommerce';
  if (code.startsWith('sosyal-medya-')) return 'social-service';
  if (code.startsWith('bakim-destek-')) return 'care';
  return 'other';
}

function planGroupTitle(key: string, locale: string): string {
  const tr: Record<string, string> = {
    ecommerce: 'E-Ticaret Paketleri',
    'social-service': 'Sosyal Medya Yönetimi Paketleri',
    care: 'Bakım ve Destek Paketleri',
    'social-platform': 'Sosyal Medya Platformu',
    'export-radar': 'İhracat Radarı',
    geoserra: 'GeoSerra',
    amozon: 'Amozon',
    other: 'Diğer Paketler',
  };
  const en: Record<string, string> = {
    ecommerce: 'E-Commerce Packages',
    'social-service': 'Social Media Management Packages',
    care: 'Care and Support Packages',
    'social-platform': 'Social Media Platform',
    'export-radar': 'Export Radar',
    geoserra: 'GeoSerra',
    amozon: 'Amozon',
    other: 'Other Packages',
  };
  const de: Record<string, string> = {
    ecommerce: 'E-Commerce-Pakete',
    'social-service': 'Social-Media-Management-Pakete',
    care: 'Wartungs- und Supportpakete',
    'social-platform': 'Social-Media-Plattform',
    'export-radar': 'Exportradar',
    geoserra: 'GeoSerra',
    amozon: 'Amozon',
    other: 'Weitere Pakete',
  };
  const dictionary = locale.startsWith('tr') ? tr : locale.startsWith('de') ? de : en;
  return dictionary[key] || key;
}

const groupOrder = ['ecommerce', 'social-service', 'care', 'social-platform', 'export-radar', 'geoserra', 'amozon', 'other'];
const packageLabels = {
  tr: { groups: 'Paket kategorileri', inquire: 'Paket hakkında bilgi al' },
  de: { groups: 'Paketkategorien', inquire: 'Paket anfragen' },
  en: { groups: 'Package categories', inquire: 'Ask about this package' },
};

export default function PricingClient({
  locale,
  initialCopy,
  catalog, erp, packaged = [], templateId, previewId,
  initialPricing,
  initialFaqs,
  initialFxRates,
}: Props) {
  const copy = initialCopy;
  const packageCopy = packageLabels[locale as keyof typeof packageLabels] ?? packageLabels.en;

  const [fxRates, setFxRates] = useState<{
    TRY: number;
    EUR: number;
    source: UsdFxRates['source'];
  }>({
    TRY: initialFxRates.TRY,
    EUR: initialFxRates.EUR,
    source: initialFxRates.source,
  });

  useEffect(() => {
    if (initialFxRates.source === 'live') return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/fx', { cache: 'no-store' });
        if (!res.ok || cancelled) return;
        const j = (await res.json()) as {
          rates?: { TRY?: number; EUR?: number };
          source?: string;
        };
        const t = j.rates?.TRY;
        const e = j.rates?.EUR;
        if (typeof t === 'number' && typeof e === 'number' && t > 0 && e > 0) {
          setFxRates({
            TRY: t,
            EUR: e,
            source: j.source === 'live' ? 'live' : 'fallback',
          });
        }
      } catch {
        /* keep SSR fallback */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialFxRates.source]);

  const usePricingFallback = initialPricing === null;
  const useFaqsFallback = initialFaqs === null;

  const {
    data: pricingRemote,
    isLoading: pricingLoading,
    isFetching: pricingFetching,
    isError: pricingError,
  } = useGetPricingQuery({ locale, plans_limit: 50 }, { skip: !usePricingFallback || !locale });

  const faqParams = {
    locale,
    limit: 50,
    offset: 0,
    is_active: true,
  };

  const {
    data: faqsRemote,
    isLoading: faqsLoading,
    isFetching: faqsFetching,
    isError: faqsError,
  } = useListFaqsQuery(faqParams, { skip: !useFaqsFallback || !locale });

  const pricingData = usePricingFallback ? pricingRemote : initialPricing;
  const faqsRaw = useFaqsFallback ? faqsRemote : initialFaqs;

  const plans = useMemo(() => {
    const raw = safeArr<PricingPlan>(pricingData?.plans);

    return raw
      .filter((x) => !!x && x.is_active)
      .slice()
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  }, [pricingData]);

  // Do not display a purchase action against a different version of the price card.
  const offers = catalog?.items.filter(row => plans.some(plan =>
    plan.code === row.code && plan.currency === row.currency && plan.price_unit === row.unit &&
    Math.round(Number(plan.price_amount) * 100) === row.priceMinor)) ?? [];
  const templates = catalog?.templates.filter(shop => offers.some(row => row.templateId === shop.id)) ?? [];
  const [selectedProjects, setSelectedProjects] = useState<Record<string, string>>({});
  const [choice, setChoice] = useState(templateId);
  const selected = templates.find(shop => shop.id === choice)?.id ?? templates[0]?.id;

  const productPackages = packaged.flatMap(product => {
    const modules = packageModules(catalog, product.package);
    return modules.length ? [{ product, modules, name:product.title.split(' — ')[0] }] : [];
  });

  const planGroups = useMemo(() => {
    const grouped = new Map<string, PricingPlan[]>();
    for (const plan of plans) {
      const key = catalog?.groups.find(group => group.codes.includes(plan.code))?.key ?? planGroupKey(plan.code);
      const entries = grouped.get(key);
      if (entries) entries.push(plan);
      else grouped.set(key, [plan]);
    }
    return groupOrder.flatMap(key => {
      const entries = grouped.get(key);
      return entries ? [{ key, entries }] : [];
    });
  }, [plans, catalog]);

  const faqs = useMemo(() => {
    const raw = safeArr<Faq>(faqsRaw);
    return raw.filter((x) => !!x && x.is_active).slice(0, 10);
  }, [faqsRaw]);

  const isBusy =
    (usePricingFallback && (pricingLoading || pricingFetching)) ||
    (useFaqsFallback && (faqsLoading || faqsFetching));

  const hasError = (locale === 'tr' && !catalog) ||
    (usePricingFallback && pricingError) || (useFaqsFallback && faqsError);

  const contactHref = `/${locale}/#contact`;

  // Paket CTA'lari veritabanindan gelir ve DILDEN BAGIMSIZ saklanir
  // ("/contact?paket=..."). Burada dile cevrilir: /tr/iletisim, /de/kontakt...
  //
  // NEDEN (2026-08-29): kayitlarda `/teklif-al?paket=...` yaziyordu — boyle bir
  // rota hic olmadi, sekiz paketin "teklif al" dugmesi de 404 veriyordu.
  // Ayrica ham deger dogrudan href'e basiliyordu; dil onekli olmayan her
  // ic baglanti bu yuzden kiriliyordu.
  const localizeCtaHref = (raw?: string | null): string => {
    const value = (raw || '').trim();
    if (!value) return contactHref;
    // Dis baglantilar ve capa/mailto oldugu gibi kalir.
    if (/^(https?:)?\/\//i.test(value) || /^(mailto:|tel:|#)/i.test(value)) return value;
    if (!value.startsWith('/')) return value;

    const [path, query = ''] = value.split('?');
    const segments = path.split('/').filter(Boolean);
    // Zaten dil onekliyse (eski kayitlar: "/tr/iletisim?...") dokunma.
    if (segments[0] && SUPPORTED_LOCALES.includes(segments[0] as (typeof SUPPORTED_LOCALES)[number])) {
      return value;
    }
    const localized = localizePath(locale, path);
    return `/${locale}${localized}${query ? `?${query}` : ''}`;
  };

  return (
    <>
      <section className={`section-pricing-1 pb-150 ${styles.scope}`}>
        <div className="container">
          <div className="row">
            <div className="col-12 mx-lg-auto mb-8">
              <ShowcaseNav locale={locale} current="pricing" />
              <header className={styles.hero}>
                <h1
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(copy.title_html) }}
                />
                <p dangerouslySetInnerHTML={{ __html: sanitizeHtml(copy.intro_html) }} />
                <p className="fs-7 mt-3">{fxDisclaimer(locale)}</p>
              </header>
              {!isBusy && !hasError && planGroups.length > 1 && (
                <nav className={styles.index} aria-label={packageCopy.groups}>
                  {erp && <a href="#paket-erp">ERP Paketi</a>}
                  {productPackages.map(({ product, name }) =>
                    <a key={product.slug} href={`#paket-${product.package.group}`}>{name}</a>)}
                  {planGroups.map(({ key }) => <a key={key} href={`#paket-${key}`}>{planGroupTitle(key, locale)}</a>)}
                </nav>
              )}
              <div className="mt-6">
                {isBusy && (
                  <div className="col">
                    <p className="text-300 fs-5 mb-0 text-center">{copy.loading}</p>
                  </div>
                )}

                {hasError && !isBusy && (
                  <div className="col">
                    <p className="text-300 fs-5 mb-0 text-center">{copy.error}</p>
                  </div>
                )}

                {!isBusy && !hasError && plans.length === 0 && (
                  <div className="col">
                    <p className="text-300 fs-5 mb-0 text-center">{copy.empty}</p>
                  </div>
                )}

                {erp && <ErpPackage product={erp} />}
                {!hasError && productPackages.map(({ product, modules }) =>
                  <ProductPackage key={product.slug} product={product} modules={modules}
                    monthly={packageMonthly(catalog, product.package)} />)}
                {!isBusy &&
                  !hasError &&
                  planGroups.map(({ key: groupKey, entries: groupPlans }) => {
                    const projects = catalog?.groups.find(group => group.key === groupKey)?.projects ?? [];
                    const project = projects.find(row => row.key === (selectedProjects[groupKey] ?? templateId)) ?? projects[0];
                    return <section id={`paket-${groupKey}`} className={`pricing-plan-group mb-9 ${styles.group}`} key={groupKey}
                      aria-labelledby={`paket-baslik-${groupKey}`}>
                      <div className="text-center mb-5">
                        <h2 id={`paket-baslik-${groupKey}`} className="mt-2 mb-0">{planGroupTitle(groupKey, locale)}</h2>
                      </div>
                      {groupKey === 'ecommerce' && selected && (
                        <PackagePicker templates={templates} selected={selected} select={setChoice}
                          items={offers} previewId={previewId} />
                      )}
                      {project && <ProjectPicker projects={projects} selected={project} plans={groupPlans}
                        select={key => setSelectedProjects(current => ({...current, [groupKey]:key}))}
                        items={offers} previewId={previewId} />}
                      <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4 justify-content-center">
                        {groupPlans.map((p) => {
                          const useContact = /^https?:\/\/(?:sosial\.tarvista\.com|(?:www\.)?geoserra\.com)(?:\/|$)/i.test(p.cta_href ?? '');
                          const ctaHref = localizeCtaHref(useContact
                            ? `/contact?paket=${encodeURIComponent(p.code)}` : p.cta_href);
                          const ctaLabel = useContact ? packageCopy.inquire : p.cta_label || copy.cta_default_label;
                          const item = offers.find(row => row.code === p.code && row.projectId === project?.id &&
                            (!row.templateId || row.templateId === selected));
                          const details = project && ctaHref.startsWith('/tr/iletisim') ? inquiry(p,project) : ctaHref;
                          const features = safeArr<string>(p.features);
                          const { text: priceText } = displayPriceForPlan(p, locale, fxRates);

                          return (
                            <div className="col pricing-plan-col" key={p.id}>
                              <div className={`card-pricing-1 p-6 rounded-4 h-100 d-flex flex-column ${styles.priceCard}`}>
                                <h3 className="h4 mt-2 mb-3">{p.title || p.code}</h3>
                                <p className={`h2 fw-medium mb-4 d-flex flex-wrap align-items-baseline gap-2 ${styles.price}`}>
                                  <span>{item ? amount(item) : priceText}</span>
                                  <span className={`fs-6 fw-normal ${styles.priceUnit}`}>
                                    {p.price_amount != null && unitLabelForLocale(p.price_unit, locale)}
                                  </span>
                                </p>
                                <ul className={styles.planFeatures}>
                                  {features.map((f, idx) => (
                                    <li key={`${p.id}-f-${idx}`}>
                                      <i className="ri-check-line" aria-hidden="true" /><p>{f}</p>
                                    </li>
                                  ))}
                                </ul>
                                {project && <small className={styles.selection}>Referans proje · {project.name}</small>}
                                {item ? (
                                  <>
                                    {item.templateId && <small className={styles.selection}>
                                      Seçilen mağaza · {templates.find(shop => shop.id === selected)?.name}
                                    </small>}
                                    {item.unit === 'month' && <small className={styles.selection}>1 ay · Otomatik yenileme yok</small>}
                                    <PurchaseActions item={item}>
                                      <Link href={details}>{ctaLabel}</Link>
                                    </PurchaseActions>
                                  </>
                                ) : <Link href={details} className="btn btn-primary mt-5 w-100 justify-content-center">
                                  {ctaLabel}
                                  <i className="ri-arrow-right-up-line" />
                                </Link>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>;
                  })}
              </div>
            </div>
          </div>

          <div className="row mt-8">
            <div className="col-lg-8 mx-auto text-center">
              <h2 className="text-300 mb-8">{copy.faq_title}</h2>

              <div className="accordion text-start">
                {!isBusy &&
                  !hasError &&
                  faqs.map((f, idx) => (
                    <details
                      key={f.id}
                      className="mb-3 card border-2 rounded-4 overflow-hidden"
                      open={idx === 0}
                    >
                      <summary
                        className="p-3 cursor-pointer"
                        style={{ listStylePosition: 'outside' }}
                      >
                        <span className="fs-5 text-dark">{f.question}</span>
                      </summary>
                      <div className="px-4 pb-4 card-body">
                        <p className="text-300 mb-0">{f.answer}</p>
                      </div>
                    </details>
                  ))}

                {!isBusy && !hasError && faqs.length === 0 && (
                  <div className="mb-3 card border-2 rounded-4">
                    <div className="p-4">
                      <p className="text-300 mb-0">{copy.faq_empty}</p>
                    </div>
                  </div>
                )}

                {hasError && !isBusy && (
                  <div className="mb-3 card border-2 rounded-4">
                    <div className="p-4">
                      <p className="text-300 mb-0">{copy.faq_error}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
