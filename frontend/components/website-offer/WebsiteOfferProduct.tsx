import Image from 'next/image';
import Link from 'next/link';
import { localizePath } from '@/i18n/routes';
import '@/public/assets/css/website-commerce.css';
import OfferCart from './OfferCart';
import { copy } from './copy';
import type { WebsiteOffer } from './types';
import styles from './offer.module.css';

const liveLabel = { tr: 'Siteyi aç', de: 'Website öffnen', en: 'Open website' };
const previousAudit = {
  tr: 'Puanlar önceki sürümün ölçümüdür.',
  de: 'Die Werte stammen aus der Messung einer früheren Version.',
  en: 'Scores were measured on an earlier version.',
};

export default function WebsiteOfferProduct({ offer }: { offer: WebsiteOffer }) {
  const text = copy[offer.locale];
  const action = offer.liveUrl ? liveLabel[offer.locale] : text.preview;
  const { audit } = offer;
  const metrics = [
    { label: 'SEO', score: audit?.seo }, { label: 'GEO', score: audit?.geo },
    { label: 'Lighthouse', score: audit?.performance }, { label: text.accessibility, score: audit?.accessibility },
    { label: text.best, score: audit?.bestPractices },
  ];

  return (
    <section className={`website-commerce ${styles.page}`}>
      <div className={styles.shell}>
        <nav aria-label={text.breadcrumb} className={styles.breadcrumb}>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link href={`/${offer.locale}`}>{text.home}</Link></li>
            <li className="breadcrumb-item"><Link href={`/${offer.locale}${localizePath(offer.locale, '/products')}`}>{text.products}</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{offer.title}</li>
          </ol>
        </nav>
        <div className={styles.layout}>
          <a href={offer.liveUrl ?? offer.demoUrl} className={styles.previewAction} aria-label={action}>
            <div className={styles.preview}>
              {offer.coverUrl ? (
                <Image src={offer.coverUrl} alt={offer.title} fill priority unoptimized sizes="(max-width: 860px) 100vw, 680px" />
              ) : (
                <span className={styles.placeholder}><i className="ri-pages-line" aria-hidden="true" />{offer.title}</span>
              )}
            </div>
            <span className={styles.previewLink}>
              <i aria-hidden="true" className="ri-external-link-line" />{action}<i aria-hidden="true" className="ri-arrow-right-line" />
            </span>
          </a>
          <div className={styles.intro}>
            <span className={styles.category}>{text.category}</span>
            <h1 className={styles.title}>{offer.title}</h1>
            <p className={styles.description}>{offer.summary}</p>
          </div>
          <div className={styles.cartArea}>
            <OfferCart offer={offer} />
          </div>
        </div>
        <section className={styles.section} aria-labelledby="offer-features">
          <h2 id="offer-features">{text.features}</h2>
          <ul className={styles.features}>
            {offer.features.map(feature => <li key={feature}><i className="ri-checkbox-circle-fill" aria-hidden="true" />{feature}</li>)}
          </ul>
        </section>
        <section className={styles.section} aria-labelledby="offer-audit">
          <h2 id="offer-audit">{text.performance}</h2>
          <div className={styles.metrics}>
            {metrics.map(({ label, score }) => (
              <div key={label} className={styles.metric}>
                <h3>{label}</h3>
                {typeof score === 'number' ? <><strong>{score}<small> / 100</small></strong><meter aria-label={label} min={0} max={100} value={score} /></> : <span>{text.pendingAudit}</span>}
              </div>
            ))}
          </div>
          {audit && <p className={styles.auditNote}>{text.measured} <time dateTime={audit.measuredAt}>{new Intl.DateTimeFormat(offer.locale, { dateStyle: 'medium' }).format(new Date(audit.measuredAt))}</time> · {audit.device} · Lighthouse {audit.lighthouseVersion} · GEO {audit.geoMethod}. {offer.liveUrl ? previousAudit[offer.locale] : text.demoAudit}</p>}
        </section>
        <section className={styles.section} aria-labelledby="offer-stack">
          <h2 id="offer-stack">{text.tech}</h2>
          <dl className={styles.stack}>
            {offer.stack.map(item => (
              <div key={item.name}>
                <dt><i className="ri-code-s-slash-line" aria-hidden="true" />{item.name}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </section>
  );
}
