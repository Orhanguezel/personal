import type { LiveAudit, ProjectPublication } from './engine.server';
import styles from './editor.module.css';

const copy = {
  tr: {
    title: 'Canlı site puanları', demo: 'Herkese açık demo', noLive: 'Doğrulanmış canlı adres bekleniyor.',
    queued: 'İlk ölçüm sırada.', failed: 'Son ölçüm tamamlanamadı.', unavailable: 'Ölçüm bilgisi şu anda alınamadı.',
    metrics: ['SEO', 'GEO', 'Performans', 'Erişilebilirlik', 'En iyi uygulamalar'], mobile: 'Mobil', desktop: 'Masaüstü',
    publication: 'Portföy ve yayın', selected: 'Portföye eklensin mi?', publish: 'GZL Teknoloji’de yayınlansın mı?',
    yes: 'Evet', no: 'Hayır', save: 'Kaydet', saved: 'Portföy tercihleri kaydedildi.',
    blocked: 'Yayın için portföy seçimi ve müşteri onayı gerekiyor.', consent: 'Teslimat ve müşteri portföy onayı bekleniyor.',
    publicationUnavailable: 'Portföy bilgisi şu anda alınamadı.',
  },
  de: {
    title: 'Live-Website-Bewertung', demo: 'Öffentliche Demo', noLive: 'Eine bestätigte Live-Adresse fehlt.',
    queued: 'Die erste Messung steht in der Warteschlange.', failed: 'Die letzte Messung konnte nicht abgeschlossen werden.',
    unavailable: 'Messdaten sind aktuell nicht verfügbar.', metrics: ['SEO', 'GEO', 'Leistung', 'Barrierefreiheit', 'Best Practices'],
    mobile: 'Mobil', desktop: 'Desktop', publication: 'Portfolio und Veröffentlichung', selected: 'Ins Portfolio aufnehmen?',
    publish: 'Bei GZL Teknoloji veröffentlichen?', yes: 'Ja', no: 'Nein', save: 'Speichern', saved: 'Portfolioeinstellungen gespeichert.',
    blocked: 'Portfolioauswahl und Kundeneinwilligung sind erforderlich.', consent: 'Auslieferung und Kundeneinwilligung stehen aus.',
    publicationUnavailable: 'Portfolioinformationen sind aktuell nicht verfügbar.',
  },
  en: {
    title: 'Live website scores', demo: 'Public demo', noLive: 'A verified live URL is pending.',
    queued: 'The first measurement is queued.', failed: 'The latest measurement could not complete.',
    unavailable: 'Measurement data is currently unavailable.', metrics: ['SEO', 'GEO', 'Performance', 'Accessibility', 'Best practices'],
    mobile: 'Mobile', desktop: 'Desktop', publication: 'Portfolio and publishing', selected: 'Add to portfolio?',
    publish: 'Publish on GZL Teknoloji?', yes: 'Yes', no: 'No', save: 'Save', saved: 'Portfolio preferences saved.',
    blocked: 'Portfolio selection and customer consent are required.', consent: 'Delivery and customer portfolio consent are pending.',
    publicationUnavailable: 'Portfolio information is currently unavailable.',
  },
};

export default function ProjectOverview({ locale, siteId, audit, publication, showPublication, status }: {
  locale: string; siteId: string; audit: LiveAudit | null; publication: ProjectPublication | null;
  showPublication: boolean; status?: string;
}) {
  const text = copy[locale as keyof typeof copy] ?? copy.en;
  const result = audit?.audit;
  const metrics = result && [result.seo, result.geo, result.performance, result.accessibility, result.bestPractices];
  return <>
    <section className={styles.card}>
      <h2>{text.title}</h2>
      {audit?.url && <p><a href={audit.url} target="_blank" rel="noreferrer">{audit.url}</a>
        {audit.source === 'public_demo' && <> · {text.demo}</>}</p>}
      {metrics && <dl className={styles.metrics}>{metrics.map((value, index) => (
        <div key={text.metrics[index]}><dt>{text.metrics[index]}</dt><dd>{value == null ? '—' : `${value}/100`}</dd></div>
      ))}</dl>}
      {result && <p>{result.device === 'desktop' ? text.desktop : text.mobile} · <time dateTime={result.measuredAt}>
        {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: locale === 'tr' ? 'Europe/Istanbul' : 'Europe/Berlin' }).format(new Date(result.measuredAt))}
      </time></p>}
      {audit?.status !== 'measured' && <p>{!audit ? text.unavailable : audit.status === 'no_live' ? text.noLive :
        audit.status === 'failed' ? text.failed : text.queued}</p>}
    </section>
    {showPublication && <section id="proje-portfoy" className={styles.card}>
      <h2>{text.publication}</h2>
      {status === 'saved' && <p role="status">{text.saved}</p>}
      {status === 'blocked' && <p role="alert">{text.blocked}</p>}
      {publication ? <form method="post" action={`/site-teklifi/hesap/proje-portfoy/${siteId}`}>
        <input type="hidden" name="lang" value={locale} />
        <div className={styles.settingGrid}>
          <label>{text.selected}<select name="selected" defaultValue={publication.selected ? '1' : '0'}>
            <option value="0">{text.no}</option><option value="1">{text.yes}</option>
          </select></label>
          <label>{text.publish}<select name="published" defaultValue={publication.published ? '1' : '0'}>
            <option value="0">{text.no}</option><option value="1" disabled={!publication.eligible}>{text.yes}</option>
          </select></label>
        </div>
        {!publication.eligible && <p>{text.consent}</p>}
        <button className="btn btn-primary" type="submit">{text.save}</button>
      </form> : <p>{text.publicationUnavailable}</p>}
    </section>}
  </>;
}
