"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useListProjectsPublicQuery } from "@/integrations/hooks";
import { contentToSummary, parseProjectContent, type Project } from "@/integrations/shared";
import { getPortfolioCategory, getPortfolioCategoryOptions } from "@/integrations/shared/portfolio-taxonomy";
import { shouldUnoptimizeImage } from "@/utils/nextImage";
import { CategoryFilter } from "@/components/content/CategoryFilter";
import ShowcaseNav from "@/components/content/ShowcaseNav";
import PortfolioReview, { type PortfolioReviewData } from "@/components/content/PortfolioReview";
import styles from "@/components/content/showcase.module.css";
import { localizePath } from "@/i18n/routes";
import type { DeliveredWebsitePortfolio } from "@/components/website-offer/types";

const copy = {
  tr: { title: "Tamamladığımız projeler", intro: "Tamamladığımız web sitelerini, e-ticaret uygulamalarını ve özel yazılım projelerini kategoriye göre inceleyin. Proje ayrıntılarında, çalışmanın hangi işletme ihtiyacını karşıladığını ve uygulanan çözümü görebilirsiniz. Belirli bir proje veya sektör için aramayı kullanın.",
    all: "Tüm projeler", details: "Projeyi incele",
    open: "Web sitesini aç", search: "Proje ara", empty: "Aramaya uygun proje bulunamadı.", loading: "Projeler yükleniyor…", more: "Daha fazla proje göster",
    share: "Paylaş", copied: "Bağlantı kopyalandı", copyLink: "Proje bağlantısını kopyalayın" },
  de: { title: "Abgeschlossene Projekte", intro: "Filtern Sie unsere abgeschlossenen Websites, E-Commerce-Projekte und individuell entwickelten Softwaresysteme nach Kategorie. Die Projektbeschreibungen zeigen, welche betrieblichen Anforderungen die jeweilige Lösung erfüllt. Über die Suche finden Sie Projekte zu einer bestimmten Branche oder einem konkreten Thema.",
    all: "Alle Projekte", details: "Projekt ansehen",
    open: "Website öffnen", search: "Projekt suchen", empty: "Keine passenden Projekte gefunden.", loading: "Projekte werden geladen…", more: "Weitere Projekte anzeigen",
    share: "Teilen", copied: "Link kopiert", copyLink: "Projektlink kopieren" },
  en: { title: "Completed projects", intro: "Browse our completed websites, online stores and custom software projects by category. Each project description explains the business need and the solution we delivered. Use the search to find a particular project, industry or topic.",
    all: "All projects", details: "View project",
    open: "Open website", search: "Search projects", empty: "No projects match your search.", loading: "Loading projects…", more: "Show more projects",
    share: "Share", copied: "Link copied", copyLink: "Copy the project link" },
};

const pageSize = 12;
const sharedCover = /^https:\/\/(?:www\.)?guezelwebdesign\.com\/media\/shared\/content\/[a-f0-9]{64}\.(?:webp|jpe?g|png)$/i;
const servicesLabel: Record<string, string> = { tr: "Verilen hizmetler", de: "Erbrachte Leistungen", en: "Services delivered" };

function websiteKey(value: string | null | undefined) {
  try {
    const url = new URL(value ?? "");
    const host = url.hostname.replace(/^www\./, "");
    const path = url.pathname.replace(/^\/(?:tr|en|de)(?=\/|$)/, "").replace(/\/$/, "");
    return host + path;
  } catch {
    return "";
  }
}

function ShareProject({ title, href, text }: { title: string; href: string; text: typeof copy.en }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");

  async function share() {
    const url = new URL(href, window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setFallback("");
    } catch { setFallback(url); }
  }

  return <>
    <button className={styles.share} type="button" onClick={share} aria-label={`${text.share} · ${title}`}>
      <i className="ri-share-line" aria-hidden="true" /> {text.share}
    </button>
    {copied && <span className={styles.meta} role="status">{text.copied}</span>}
    {fallback && <input className={styles.shareLink} aria-label={text.copyLink} value={fallback} readOnly
      ref={input => { input?.focus(); input?.select(); }} />}
  </>;
}

export default function WorkClient({
  locale,
  initialItems,
  delivered,
  portfolioReviews,
  servicesByProject,
  focusedProject,
}: {
  locale: string;
  initialItems: Project[];
  delivered: DeliveredWebsitePortfolio[];
  portfolioReviews: Readonly<Record<string, PortfolioReviewData>>;
  servicesByProject: Readonly<Record<string, string[]>>;
  focusedProject?: string;
}) {
  const text = copy[locale as keyof typeof copy] ?? copy.en;
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(pageSize);
  const { data, isLoading } = useListProjectsPublicQuery(
    { orderBy: "display_order", orderDir: "asc", view: "card", limit: 200, locale },
    { skip: initialItems.length > 0 },
  );
  const projects = data?.length ? data : initialItems;
  const date = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }), [locale]);

  const { entries, options } = useMemo(() => {
    const options = getPortfolioCategoryOptions(locale);
    const labels = new Map(options.map(item => [item.slug, item.label]));
    const publications = new Map<string, DeliveredWebsitePortfolio>();
    for (const entry of delivered) {
      const key = websiteKey(entry.url);
      if (key && !publications.has(key)) publications.set(key, entry);
    }
    const editorial = projects.map(project => {
      const localized = parseProjectContent(project.content);
      const group = getPortfolioCategory(project.id, project.category);
      const label = labels.get(group);
      const key = websiteKey(project.website_url);
      const publication = publications.get(key);
      publications.delete(key);
      return {
        id: project.id, group, label, title: project.title, summary: contentToSummary(project),
        image: project.featured_image, alt: project.featured_image_alt || project.title,
        href: `/${locale}${localizePath(locale, `/work/${project.slug}`)}`,
        client: localized.localized_client_name || project.client_name, date: project.complete_date,
        external: false, host: "", anchor: publication?.anchor,
        services: servicesByProject[project.id] ?? [],
        reviews: [publication?.review, portfolioReviews[project.id]].filter((review): review is PortfolioReviewData => Boolean(review)),
      };
    });

    const websites = [...publications.values()].map(entry => {
      return {
        id: entry.url, group: "websites", label: labels.get("websites"), title: entry.title, summary: entry.summary,
        image: entry.cover, alt: entry.title, href: entry.url, client: null, date: new Date(entry.deliveredAt).toISOString(),
        external: true, host: new URL(entry.url).hostname.replace(/^www\./, ""), anchor: entry.anchor,
        services: [], reviews: entry.review ? [entry.review] : [],
      };
    });
    return { entries: [...websites, ...editorial], options };
  }, [delivered, locale, projects, portfolioReviews, servicesByProject]);

  const term = query.trim().toLocaleLowerCase(locale);
  const matching = entries.filter(entry => !term ||
    [entry.title, entry.summary, entry.client, entry.label, entry.host, ...entry.services].filter(Boolean).join(" ").toLocaleLowerCase(locale).includes(term));
  const counts = Object.fromEntries(options.map(option => [option.slug, 0]));
  for (const entry of matching) counts[entry.group] += 1;
  const filtered = category ? matching.filter(entry => entry.group === category) : matching;
  const limit = Math.max(visible, focusedProject ? filtered.findIndex(entry => entry.anchor === focusedProject) + 1 : 0);
  const listing = `/${locale}${localizePath(locale, "/work")}`;

  return (
    <div className="container">
      <ShowcaseNav locale={locale} current="work" />
      <header className={styles.hero}><h1>{text.title}</h1><p>{text.intro}</p></header>
      {entries.length > 0 && (
        <div className={`mb-6 ${styles.filters}`}>
          <div>
            <label htmlFor="work-search" className="visually-hidden">{text.search}</label>
            <input id="work-search" className={styles.search} type="search" value={query} placeholder={text.search}
              onChange={event => { setQuery(event.target.value); setCategory(""); setVisible(pageSize); }} />
          </div>
          <CategoryFilter categories={options} value={category} allLabel={text.all} counts={counts}
            onChange={value => { setCategory(value); setVisible(pageSize); }} />
        </div>
      )}
      <div className={styles.grid}>
        {filtered.slice(0, limit).map((entry, index) => {
          const dateValue = entry.date ? Date.parse(entry.date) : NaN;
          const media = entry.image ? <Image
            src={entry.image} alt={entry.alt} width={1600} height={900}
            sizes="(max-width: 639px) 100vw, (max-width: 991px) 50vw, 33vw"
            preload={index === 0} unoptimized={!sharedCover.test(entry.image) && (entry.external || shouldUnoptimizeImage(entry.image))}
          /> : <span className={`${styles.media} ${styles.siteCover}`}>
            <i className="ri-global-line" aria-hidden="true" />{entry.host || entry.label}
          </span>;
          return (
            <article key={entry.id} id={entry.anchor} className={styles.card}>
              {entry.external ? (
                <a className={styles.media} href={entry.href} aria-label={`${text.open} · ${entry.title}`}
                  target="_blank" rel="noopener noreferrer">{media}</a>
              ) : <Link className={styles.media} href={entry.href} prefetch={false} aria-label={entry.title}>{media}</Link>}
              <div className={styles.body}>
                <span className={styles.category}>{entry.label}</span>
                <h2>{entry.external ? entry.title : <Link href={entry.href} prefetch={false}>{entry.title}</Link>}</h2>
                {entry.summary && <p>{entry.summary}</p>}
                {entry.services.length > 0 && (
                  <ul className={styles.projectServices} aria-label={servicesLabel[locale] ?? servicesLabel.en}>
                    {entry.services.map(service => <li key={service}>{service}</li>)}
                  </ul>
                )}
                {entry.reviews.map((review, index) => <PortfolioReview key={index} review={review} locale={locale} />)}
                {(entry.client || Number.isFinite(dateValue)) && <div className={styles.meta}>
                  {entry.client}{entry.client && Number.isFinite(dateValue) ? " · " : ""}
                  {Number.isFinite(dateValue) && <time dateTime={new Date(dateValue).toISOString().slice(0, 10)}>{date.format(dateValue)}</time>}
                </div>}
                <div className={styles.actions}>
                  {entry.external ? <a href={entry.href} target="_blank" rel="noopener noreferrer">
                    {text.open} <i className="ri-external-link-line" aria-hidden="true" />
                  </a> : <Link href={entry.href} prefetch={false}>{text.details} <i className="ri-arrow-right-line" aria-hidden="true" /></Link>}
                  <ShareProject title={entry.title} href={entry.anchor ? `${listing}?proje=${entry.anchor}#${entry.anchor}` : entry.href} text={text} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="text-center text-300 py-4" role="status">{isLoading ? text.loading : text.empty}</p>}
      {filtered.length > limit && <div className="text-center mt-6">
        <button className="btn btn-outline-secondary portfolio-show-more" type="button" onClick={() => setVisible(limit + pageSize)}>
          {text.more} ({filtered.length - limit})
        </button>
      </div>}
    </div>
  );
}
