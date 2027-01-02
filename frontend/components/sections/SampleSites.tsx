import Image from 'next/image';
import Link from 'next/link';
import { localizePath } from '@/i18n/routes';
import samples from '@/content/sample-sites.json';
import styles from './SampleSites.module.css';

const copy = {
  tr: {
    anchor: 'ozel-siteler', folder: '/assets/ornekler/', demo: 'https://demo.gzltek.tech/',
    title: 'İşletmenize özel tasarım',
    intro: 'Hazır tema kullanmadan, işin kendisinden yola çıkarak çizdiğimiz örnekler. Açıp deneyin. İşletmeler gerçek değildir, sipariş ve istek gönderilmez.',
    contact: 'İşletmenizi anlatın',
  },
  de: {
    anchor: 'individuelle-websites', folder: '/assets/ornekler/de/', demo: 'https://demo.gzltek.tech/de-',
    title: 'Individuell für Ihren Betrieb',
    intro: 'Diese Websites haben wir ohne Vorlage gestaltet, jede passend zur Branche. Probieren Sie sie aus. Die Betriebe sind erfunden, Bestellungen und Anfragen werden nicht verschickt.',
    contact: 'Erzählen Sie uns von Ihrem Betrieb',
  },
};

/** Sample pages of invented businesses. They are published once, on the demo address, and send nothing. */
export default function SampleSites({ locale }: { locale: keyof typeof copy }) {
  const text = copy[locale];
  const items = samples[locale];
  return (
    <section className={styles.samples} id={text.anchor} aria-labelledby={`${text.anchor}-title`}>
      <div className="container">
        <div className="gzl-home-sectionlead">
          <div>
            <h2 id={`${text.anchor}-title`}>{text.title}</h2>
            <p>{text.intro}</p>
          </div>
          <Link href={`/${locale}${localizePath(locale, '/contact')}`}>{text.contact} <i className="ri-arrow-right-line" aria-hidden="true" /></Link>
        </div>
        <ul className={`${styles.grid} ${items.length < 6 ? styles.few : ''}`}>
          {items.map((sample, index) => {
            const large = items.length < 6 ? '50vw' : index ? '33vw' : '66vw';
            return (
              <li key={sample.id}>
                <a href={`${text.demo}${sample.id}/`} target="_blank" rel="noopener">
                  <span className={styles.cover}>
                    <Image src={`${text.folder}${sample.id}.webp`} alt="" fill sizes={`(max-width: 767px) 80vw, ${large}`} />
                  </span>
                  <h3>{sample.trade}</h3>
                  <p>{sample.tryIt}</p>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
