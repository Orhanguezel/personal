'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './WebsitePlans.module.css';

type Locale = 'tr' | 'de' | 'en';
type Template = { id: string; name: string; category: string; label: string };
type Price = { minor: number; currency: 'TRY' | 'EUR'; usdMinor?: number };
type Catalog = { templates: Template[]; prices: Record<'yeni' | 'mevcut', Price | null> };
const endpoint = '/site-teklifi/hazir-site/';
const copy = {
  tr: {
    title: 'Web sitesi paketi', intro: 'Temanızı seçin, sitenizi işletmenizin adı, fotoğrafları ve hizmetleriyle hazırlayalım.',
    browse: 'Temaları inceleyin', included: 'Pakete dahil olanlar', domain: 'İlk yıl ücretsiz alan adı', connect: 'Mevcut alan adınızın bağlanması',
    support: 'İlk kurulum, iki revizyon ve uzman desteği', themes: 'Tüm premium temalara erişim', design: 'Yazı tipi ve renkleri özelleştirme',
    year: 'yıl', error: 'Güncel fiyat alınamadı.', loading: 'Fiyat yükleniyor…', retry: 'Tekrar dene',
    new: 'Yeni alan adı', own: 'Alan adım var', cart: 'Sepete git', add: 'Sepete ekle',
    check: 'Alan adı uygunluğu ödemeden sonra kontrol edilir.', renewal: 'Alan adı yenileme ücreti size aittir.',
    gallery: 'Hazır web siteleri', caption: 'örnek tema arasından seçin. Tüm temalar yıllık pakete dahil.',
    filter: 'Sektöre göre filtrele', sectors: 'Tüm sektörler', preview: 'Önizle', more: 'Daha fazla göster', close: 'Önizlemeyi kapat',
  },
  de: {
    title: 'Website-Paket', intro: 'Sie wählen ein Design. Wir erstellen Ihre Website mit Ihren Bildern, Leistungen und Unternehmensdaten.',
    browse: 'Designs ansehen', included: 'Im Paket enthalten', domain: 'Kostenlose Domain im ersten Jahr', connect: 'Anbindung Ihrer Domain',
    support: 'Ersteinrichtung, zwei Korrekturrunden und Support', themes: 'Zugriff auf alle Premium-Designs', design: 'Freie Farb- und Schriftwahl',
    year: 'Jahr', error: 'Preis derzeit nicht verfügbar.', loading: 'Preis wird geladen…', retry: 'Erneut versuchen',
    new: 'Neue Domain', own: 'Eigene Domain', cart: 'Zum Warenkorb', add: 'In den Warenkorb',
    check: 'Wir prüfen Ihre Wunschdomain nach der Zahlung.', renewal: 'Die Verlängerung Ihrer Domain zahlen Sie selbst.',
    gallery: 'Website-Vorlagen', caption: 'Designs zur Auswahl. Alle sind im Jahrespaket enthalten.',
    filter: 'Nach Branche filtern', sectors: 'Alle Branchen', preview: 'Vorschau', more: 'Mehr anzeigen', close: 'Vorschau schließen',
  },
  en: {
    title: 'Website package', intro: 'Choose a theme. We’ll build your site with your business details, photos and services.',
    browse: 'Browse themes', included: 'Included in your plan', domain: 'Free domain for the first year', connect: 'Connection to your existing domain',
    support: 'Initial setup, two revisions and expert support', themes: 'Access to all premium themes', design: 'Custom fonts and colours',
    year: 'year', error: 'Price currently unavailable.', loading: 'Loading price…', retry: 'Try again',
    new: 'New domain', own: 'I have a domain', cart: 'View cart', add: 'Add to cart',
    check: 'We check domain availability after payment.', renewal: 'You pay for renewal of your existing domain.',
    gallery: 'Website templates', caption: 'themes to choose from. All are included in your annual plan.',
    filter: 'Filter by industry', sectors: 'All industries', preview: 'Preview', more: 'Show more', close: 'Close preview',
  },
};

function money(price: Price, lang: Locale) {
  const value = (price.minor / 100).toLocaleString(lang, { minimumFractionDigits: price.minor % 100 ? 2 : 0 });
  if (price.currency === 'TRY') return value + ' TL';
  return lang === 'en' ? '€' + value : value + ' €';
}

export default function WebsitePlans({ lang }: { lang: Locale }) {
  const [data, setData] = useState<Catalog>();
  const [failed, setFailed] = useState(false);
  const [plan, setPlan] = useState<'yeni' | 'mevcut'>('yeni');
  const [filter, setFilter] = useState('');
  const [visible, setVisible] = useState(6);
  const [preview, setPreview] = useState<Template>();
  const modal = useRef<HTMLDialogElement>(null);
  const text = copy[lang];
  const demo = (id: string) => (lang === 'tr' ? '/tr/demolar/' : '/' + lang + '/demos/') + 'hazir/' + id + '/';
  const cart = (id: string) => endpoint + id + '?alan=' + plan + (lang === 'tr' ? '' : '&lang=' + lang);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint + 'vitrin.json?lang=' + lang, { signal: controller.signal, credentials: 'omit' })
      .then(res => { if (!res.ok) throw new Error(); return res.json(); })
      .then(value => {
        if (!value.templates?.length || !value.prices?.mevcut) throw new Error();
        setData(value);
        if (window.location.hash === '#site-temalari') {
          requestAnimationFrame(() => document.getElementById('site-temalari')?.scrollIntoView());
        }
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [lang]);

  const price = data?.prices[plan];
  const items = data?.templates || [];
  const groups = new Map(items.map(item => [item.category, item.label]));
  const filtered = items.filter(item => !filter || item.category === filter);

  function show(item: Template) {
    setPreview(item);
    modal.current?.showModal();
  }

  return (
    <section className={styles.plans} id="hazir-siteler" aria-labelledby="paket-baslik">
      <div className="container">
        <div className={styles.package}>
          <div>
            <h2 id="paket-baslik">{text.title}</h2>
            <p>{text.intro}</p>
            <a href="#site-temalari">{text.browse} ↓</a>
          </div>
          <div>
            <strong>{text.included}</strong>
            <ul>
              <li>{plan === 'yeni' ? text.domain : text.connect}</li>
              <li>{text.support}</li>
              <li>{text.themes}</li>
              <li>{text.design}</li>
            </ul>
          </div>
          <div>
            <div aria-live="polite">
              {price ? <>
                <div>{money(price, lang)}<span> / {text.year}</span></div>
                {price.usdMinor && <small>≈ {(price.usdMinor / 100).toLocaleString(lang, { style: 'currency', currency: 'USD' })}</small>}
              </> : <p>{failed || data ? text.error : text.loading}</p>}
            </div>
            <div className={styles.options}>
              <label><input type="radio" name="alan" checked={plan === 'yeni'} onChange={() => setPlan('yeni')} /> {text.new}</label>
              <label><input type="radio" name="alan" checked={plan === 'mevcut'} onChange={() => setPlan('mevcut')} /> {text.own}</label>
            </div>
            {price && <a className={styles.buy} href={cart('paket')}>{text.cart}</a>}
            {failed && <button className={styles.buy} type="button" onClick={() => location.reload()}>{text.retry}</button>}
            <small>{plan === 'yeni' ? text.check : text.renewal}</small>
          </div>
        </div>
        {data && <>
          <div className={styles.header} id="site-temalari">
            <div><h2>{text.gallery}</h2><p>{items.length} {text.caption}</p></div>
            <select aria-label={text.filter} value={filter} onChange={e => { setFilter(e.target.value); setVisible(6); }}>
              <option value="">{text.sectors} ({items.length})</option>
              {Array.from(groups, ([id, label]) => <option key={id} value={id}>{label} ({items.filter(t => t.category === id).length})</option>)}
            </select>
          </div>
          <div className={styles.grid}>
            {filtered.slice(0, visible).map(item => (
              <article key={item.id}>
                <button type="button" className={styles.cover} aria-label={text.preview + ' · ' + item.name} onClick={() => show(item)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src={demo(item.id) + 'kapak.jpg'} alt="" width="1240" height="800" />
                </button>
                <div className={styles.details}>
                  <small>{item.label}</small>
                  <h3>{item.name}</h3>
                  <div className={styles.actions}>
                    <button type="button" onClick={() => show(item)}>{text.preview} ↗</button>
                    {price && <a href={cart(item.id)}>{text.add}</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visible < filtered.length && <button type="button" className={styles.more} onClick={() => setVisible(n => n + 6)}>{text.more} ({visible}/{filtered.length})</button>}
          <dialog ref={modal} className={styles.modal} onClose={() => setPreview(undefined)} aria-label={text.preview}>
            {preview && <>
              <div><strong>{preview.name}</strong>
                {price && <a className={styles.buy} href={cart(preview.id)}>{text.add}</a>}
                <button type="button" aria-label={text.close} onClick={() => modal.current?.close()}>×</button>
              </div>
              <iframe title={preview.name} src={demo(preview.id)} sandbox="allow-scripts" />
            </>}
          </dialog>
        </>}
      </div>
    </section>
  );
}
