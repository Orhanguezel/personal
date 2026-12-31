import Image from 'next/image';
import Link from 'next/link';
import { localizePath } from '@/i18n/routes';
import samples from '@/content/sample-sites.json';
import styles from './SampleSites.module.css';

const folder = '/assets/ornekler/';

/** Self-contained sample pages of invented businesses. Each opens as a full page and sends nothing. */
export default function SampleSites({ locale }: { locale: string }) {
  return (
    <section className={styles.samples} id="ozel-siteler" aria-labelledby="ozel-siteler-baslik">
      <div className="container">
        <div className="gzl-home-sectionlead">
          <div>
            <h2 id="ozel-siteler-baslik">İşletmenize özel tasarım</h2>
            <p>Hazır tema kullanmadan, işin kendisinden yola çıkarak çizdiğimiz örnekler. Açıp deneyin. İşletmeler gerçek değildir, sipariş ve istek gönderilmez.</p>
          </div>
          <Link href={`/${locale}${localizePath(locale, '/contact')}`}>İşletmenizi anlatın <i className="ri-arrow-right-line" aria-hidden="true" /></Link>
        </div>
        <ul className={styles.grid}>
          {samples.map((sample, index) => (
            <li key={sample.id}>
              <a href={`${folder}${sample.id}.html`} target="_blank" rel="noopener">
                <span className={styles.cover}>
                  <Image src={`${folder}${sample.id}.webp`} alt="" fill sizes={index ? '(max-width: 767px) 80vw, 33vw' : '(max-width: 767px) 80vw, 66vw'} />
                </span>
                <h3>{sample.trade}</h3>
                <p>{sample.tryIt}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
