// ---------------------------------------------------------------------
// FILE: frontend/app/[locale]/work/_component/WorkSingle.client.tsx
// FINAL — WorkSingle (RTK), slug from params
// FIX: uses Project type + normalizeProjectDetail from types (single source)
// ---------------------------------------------------------------------
"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import type { PortfolioServiceDetails } from "@/components/content/portfolioServiceDetails.server";
import { getPortfolioCategory, getPortfolioCategoryLabel } from "@/integrations/shared/portfolio-taxonomy";

import {
  useGetSiteSettingByKeyQuery,
  useGetProjectBySlugPublicQuery,
  useListProjectImagesPublicQuery,
} from "@/integrations/hooks";

import type { Project, ProjectImage } from "@/integrations/shared";
import {
  normalizeProjectDetail,
  normalizeUiProjectSettingValue,
  sanitizeHtml,
} from "@/integrations/shared";
import { shouldUnoptimizeImage } from "@/utils/nextImage";
import { useStaticSiteSetting } from "@/utils/staticSiteSettings";

/**
 * SUNUCUDA ILK ICERIK (SSR) — bkz. ServiceDetailClient'taki ayni not.
 * Proje metni yalnizca istemcide cekildigi icin SSR ciktisinda yer almiyordu;
 * `initialProject` sunucu bileseninden gelir ve ilk render'i doldurur.
 */
export default function WorkSingleClient({
  locale,
  initialProject,
  serviceDetails,
}: {
  locale: string;
  initialProject?: unknown;
  serviceDetails?: PortfolioServiceDetails;
}) {
  const params = useParams<{ slug?: string; locale?: string }>();
  const slug = (params?.slug ?? "").trim();

  const { data: uiSetting } = useGetSiteSettingByKeyQuery({
    key: "ui_project",
    locale,
  });
  const { value: staticUiSetting } = useStaticSiteSetting({
    key: "ui_project",
    locale,
  });

  const ui = useMemo(
    () => normalizeUiProjectSettingValue(uiSetting?.value ?? staticUiSetting),
    [uiSetting?.value, staticUiSetting],
  );
  const copy = ui.detail;

  const {
    data: detailFromQuery,
    isLoading: isDetailLoading,
    error: detailError,
  } = useGetProjectBySlugPublicQuery({ slug, include: 'images', locale } as any, { skip: !slug||!!(initialProject as any)?._preview });

  const detailRaw =
    detailFromQuery ?? (initialProject as typeof detailFromQuery);

  const detail = useMemo(() => {
    if (!detailRaw) return null;
    return normalizeProjectDetail(detailRaw as Project);
  }, [detailRaw]);

  const projectId = detail?.id ?? '';
  const { data: images, isLoading: isImagesLoading } = useListProjectImagesPublicQuery(
    projectId as any,
    { skip: !projectId||!!(initialProject as any)?._preview },
  );

  const gallery = useMemo(() => {
    const isActive = (image: ProjectImage) =>
      image.is_active === true ||
      (image as unknown as { is_active?: number }).is_active === 1;
    const fromImagesEndpoint = (
      (Array.isArray(images) ? images : []) as ProjectImage[]
    ).filter(isActive);
    const fromDetail = (
      Array.isArray((detailRaw as any)?.images)
        ? ((detailRaw as any).images as any[] as ProjectImage[])
        : []
    ).filter(isActive);
    return fromImagesEndpoint.length ? fromImagesEndpoint : fromDetail;
  }, [images, detailRaw]);

  // Sunucudan gelen veri varsa yukleniyor ekranini gostermiyoruz; aksi halde
  // SSR ciktisi yine bos kalirdi.
  if (isDetailLoading && !detailRaw) {
    return (
      <section className="section-work-single section-padding">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-lg-auto">
              <div className="text-center">
                <h3 className="ds-3 mt-3 mb-4 text-dark">{copy.loading}</h3>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (detailError || !detail) {
    const slugLine = slug ? `${copy.slug_prefix} ${slug}` : copy.slug_missing;

    return (
      <section className="section-work-single section-padding">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-lg-auto">
              <div className="text-center">
                <h3 className="ds-3 mt-3 mb-3 text-dark">{copy.not_found}</h3>
                <p className="text-300 mb-0">{slugLine}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="section-work-single section-padding">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-lg-auto mb-lg-0">
              <div className="text-center">
                <span className="btn btn-gradient d-inline-block text-uppercase">
                  {getPortfolioCategoryLabel(getPortfolioCategory(detail.id, detail.category), locale)}
                </span>

                <h1 className="ds-3 mt-3 mb-4 text-dark">{detail.title}</h1>

                {detail.summaryTop ? (
                  <p className="text-300 fs-5 mb-0">{detail.summaryTop}</p>
                ) : (
                  <p className="text-300 fs-5 mb-0" />
                )}

                {detail.canPurchase && detail.priceFormatted ? (
                  <div className="mt-5 border-linear-3 rounded-4 px-4 py-4 d-inline-block text-center">
                    <p className="text-300 fs-7 text-uppercase mb-1">
                      {copy.price_label}
                    </p>
                    <p className="ds-4 text-dark fw-bold mb-3">
                      {detail.priceFormatted}
                    </p>
                    <Link
                      href={`/${locale}/checkout?project=${encodeURIComponent(detail.id)}`}
                      className="btn btn-gradient d-inline-block text-uppercase"
                    >
                      {copy.purchase_label}
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-center gap-4 py-8">
              <div className="bg-6 px-5 py-3 rounded-2">
                <p className="text-300 mb-0">{copy.label_client}</p>
                <h6>{detail.client}</h6>
              </div>

              <div className="bg-6 px-5 py-3 rounded-2">
                <p className="text-300 mb-0">{copy.label_start}</p>
                <h6>{detail.startPretty}</h6>
              </div>

              <div className="bg-6 px-5 py-3 rounded-2">
                <p className="text-300 mb-0">{copy.label_complete}</p>
                <h6>{detail.completePretty}</h6>
              </div>

              <div className="bg-6 px-5 py-3 rounded-2">
                <p className="text-300 mb-0">{copy.label_website}</p>
                <h6 className="mb-0">
                  {(() => {
                    const site = externalSite(detail.website);
                    return site ? (
                      <a
                        href={site.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-2 text-decoration-underline"
                      >
                        {site.label}
                      </a>
                    ) : (
                      detail.website || "-"
                    );
                  })()}
                </h6>
              </div>
            </div>

            <Image
              className="w-100 h-auto rounded-4 mt-4"
              src={detail.cover}
              alt={detail.coverAlt}
              width={1400}
              height={900}
              sizes="(max-width: 992px) 100vw, 66vw"
              priority
              unoptimized={shouldUnoptimizeImage(detail.cover)}
            />

            <div className="col-lg-8 mx-lg-auto mt-8">
              <h5 className="fs-5 fw-medium">{copy.description_label}</h5>
              <p className="work-detail-prose">{detail.descriptionText}</p>

              {serviceDetails && (
                <>
                  <h2 className="fs-5 fw-medium mt-4">
                    {locale === 'tr' ? 'Verilen hizmetler' : locale === 'de' ? 'Erbrachte Leistungen' : 'Services delivered'}
                  </h2>
                  <ul className="work-detail-prose ps-3">
                    {serviceDetails.services.map(service => <li key={service}>{service}</li>)}
                  </ul>
                  <h2 className="fs-5 fw-medium mt-4">{serviceDetails.seoTitle}</h2>
                  <p className="work-detail-prose">{serviceDetails.seoDescription}</p>
                </>
              )}

              {detail.caseStudy &&
              (detail.caseStudy.challenge ||
                detail.caseStudy.approach ||
                detail.caseStudy.outcome) ? (
                <div className="mt-4 border-linear-3 rounded-4 p-lg-5 p-4">
                  <h5 className="fs-5 fw-medium mb-3">
                    {copy.case_study_title}
                  </h5>
                  {detail.caseStudy.challenge ? (
                    <>
                      <p className="text-300 fs-7 text-uppercase mb-1">
                        {copy.case_study_challenge_label}
                      </p>
                      <p className="text-300 mb-3">
                        {detail.caseStudy.challenge}
                      </p>
                    </>
                  ) : null}
                  {detail.caseStudy.approach ? (
                    <>
                      <p className="text-300 fs-7 text-uppercase mb-1">
                        {copy.case_study_approach_label}
                      </p>
                      <p className="text-300 mb-3">
                        {detail.caseStudy.approach}
                      </p>
                    </>
                  ) : null}
                  {detail.caseStudy.outcome ? (
                    <>
                      <p className="text-300 fs-7 text-uppercase mb-1">
                        {copy.case_study_outcome_label}
                      </p>
                      <p className="text-300 mb-0">
                        {detail.caseStudy.outcome}
                      </p>
                    </>
                  ) : null}
                </div>
              ) : null}

              {detail.toolsArr.length > 0 ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">{copy.tools_label}</h5>
                  <p className="text-300 mb-0">{detail.toolsArr.join(", ")}</p>
                </>
              ) : null}

              {detail.content.key_features.length > 0 ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">
                    {copy.key_features_label}
                  </h5>
                  <ul>
                    {detail.content.key_features.map((t, i) => (
                      <li key={i}>
                        <p className="text-dark fw-bold">
                          <span className="text-300 fw-medium">{t}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {detail.content.technologies_used.length > 0 ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">
                    {copy.technologies_used_label}
                  </h5>
                  <ul>
                    {detail.content.technologies_used.map((t, i) => (
                      <li key={i}>
                        <p className="text-dark fw-bold">
                          <span className="text-300 fw-medium">{t}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {detail.content.design_highlights.length > 0 ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">
                    {copy.design_highlights_label}
                  </h5>
                  <ul>
                    {detail.content.design_highlights.map((t, i) => (
                      <li key={i}>
                        <p className="text-dark fw-bold">
                          <span className="text-300 fw-medium">{t}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {/* Template’de içerik buradan bekleniyor olabilir -> bas */}
              {detail.content.html ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">{copy.details_label}</h5>
                  <div
                    className="work-detail-prose"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(detail.content.html),
                    }}
                  />
                </>
              ) : null}

              {isImagesLoading ? null : gallery.length > 0 ? (
                <>
                  <h5 className="fs-5 fw-medium mt-4">{copy.gallery_label}</h5>
                  <div className="row g-3">
                    {gallery.map((img) => (
                      <div className="col-md-4" key={img.id}>
                        <Image
                          src={img.image_url ?? detail.cover}
                          alt={(img.alt ?? detail.title) as any}
                          width={800}
                          height={600}
                          sizes="(max-width: 992px) 100vw, 33vw"
                          style={{
                            width: "100%",
                            height: "auto",
                            borderRadius: 12,
                          }}
                          unoptimized={shouldUnoptimizeImage(
                            img.image_url ?? detail.cover,
                          )}
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Static 1 + Contact bloklarını burada aynen tutabilirsin */}
    </div>
  );
}

/** Proje sitesi: yalniz http(s) adresi baglanti olur; etiket alan adidir. */
function externalSite(raw: string): { href: string; label: string } | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return { href: u.href, label: u.hostname.replace(/^www\./, "") };
  } catch {
    return null;
  }
}
