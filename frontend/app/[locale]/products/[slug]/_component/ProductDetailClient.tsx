import Link from 'next/link';
import Image from 'next/image';
import type { ProductDto } from '@/integrations/shared/products.types';
import { sanitizeHtml } from '@/integrations/shared';
import { localizePath } from '@/i18n/routes';
import showcase from '@/components/content/showcase.module.css';
import ModulePicker from '@/components/website-offer/ModulePicker';
import { amount } from '@/components/website-offer/packageCart';
import type { PackageModule } from '@/components/website-offer/packageCart';
import OfferCart from '@/components/website-offer/OfferCart';
import type { WebsiteOffer } from '@/components/website-offer/types';
import styles from './product.module.css';

const COPY = {
  tr: {
    home: 'Anasayfa', products: 'Ürünler', demo: 'Canlı demoyu aç', contact: 'Demo iste',
    features: 'Öne çıkan özellikler', description: 'Ürün hakkında', tags: 'Kullanım alanları', packages: 'Paketinizi seçin', choose: 'Paketleri gör',
    modules: 'Sistemde neler var?', screens: 'Ekranlardan görüntüler', steps: 'Kurulum nasıl ilerler?', questions: 'Sık sorulan sorular',
    from: 'temel modülün tek seferlik kurulumu', monthly: 'aylık, bütün modüller',
  },
  de: {
    home: 'Startseite', products: 'Produkte', demo: 'Live-Demo öffnen', contact: 'Demo anfragen',
    features: 'Highlights', description: 'Über das Produkt', tags: 'Anwendungsbereiche', packages: 'Paket wählen', choose: 'Pakete ansehen',
    modules: 'Funktionsumfang', screens: 'Einblicke', steps: 'So läuft die Einrichtung ab', questions: 'Häufige Fragen',
    from: 'einmalige Einrichtung des Basismoduls', monthly: 'monatlich, alle Module',
  },
  en: {
    home: 'Home', products: 'Products', demo: 'Open live demo', contact: 'Request a demo',
    features: 'Key features', description: 'About the product', tags: 'Use cases', packages: 'Choose your package', choose: 'See packages',
    modules: 'What is included', screens: 'Screens', steps: 'How setup works', questions: 'Frequently asked questions',
    from: 'one-time setup of the base module', monthly: 'per month, all modules',
  },
} as const;

export default function ProductDetailClient({ locale, product, purchase, modules = [], monthly = null }: {
  locale: string; product: ProductDto; purchase?: WebsiteOffer | null; modules?: PackageModule[]; monthly?: PackageModule | null;
}) {
  const baseLocale = locale.startsWith('tr') ? 'tr' : locale.startsWith('de') ? 'de' : 'en';
  const copy = COPY[baseLocale];
  const productsHref = `/${locale}${localizePath(locale, '/products')}`;
  const contactHref = `/${locale}${localizePath(locale, '/contact')}?subject=${encodeURIComponent(product.title || 'SaaS demo')}`;
  // The part after the dash is a tagline. The heading keeps it, set smaller on its own line.
  const [name, ...tagline] = (product.title ?? '').split(' — ');
  const gallery = product.screens.length ? [] : (product.gallery ?? []).slice(1, 5);
  const features = product.modules.length ? [] : product.features?.length ? product.features : product.tags ?? [];
  const demo = product.demo_url && (
    <a href={product.demo_url} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
      <i className="ri-play-circle-line" aria-hidden="true" /> {copy.demo}
    </a>
  );
  const contact = <Link href={contactHref} className={modules.length || product.demo_url ? styles.text : styles.primary}>{copy.contact}</Link>;

  return (
    <section className={`pb-150 ${showcase.scope} ${styles.page}`}>
      <div className="container">
        <nav aria-label="breadcrumb" className={styles.crumbs}>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link href={`/${locale}`}>{copy.home}</Link></li>
            <li className="breadcrumb-item"><Link href={productsHref}>{copy.products}</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{name}</li>
          </ol>
        </nav>

        <div className={styles.hero}>
          <div className={styles.intro}>
            {product.category && <span className={showcase.category}>{product.category}</span>}
            <h1>{name}{tagline.length > 0 && <>
              <span className="visually-hidden"> — </span>
              <span className={styles.tagline}>{tagline.join(' — ')}</span>
            </>}</h1>
            {product.subtitle && <p>{product.subtitle}</p>}
            {modules.length > 0 && <>
              {monthly && <p className={styles.price}><strong>{amount(monthly.item)}</strong> {copy.monthly}</p>}
              <p className={styles.price}><strong>{amount(modules[0].item)}</strong> {copy.from}</p>
            </>}
            {purchase && <div className="website-commerce mb-4"><OfferCart offer={purchase} /></div>}
            <div className={styles.actions}>
              {modules.length > 0 && <a href="#paketler" className={styles.primary}>
                <i className="ri-shopping-cart-2-line" aria-hidden="true" /> {copy.choose}
              </a>}
              {demo}
              {contact}
            </div>
            {product.note && <p className={styles.note}><i className="ri-information-line" aria-hidden="true" /> {product.note}</p>}
          </div>
          {product.cover_image_url && (
            <Image className={styles.cover} src={product.cover_image_url} alt={name || copy.products} width={1600} height={900}
              sizes="(max-width: 991px) 100vw, 55vw" preload />
          )}
        </div>

        {modules.length > 0 && (
          <section id="paketler" className={styles.block} aria-labelledby="paketler-baslik">
            <h2 id="paketler-baslik">{copy.packages}</h2>
            <ModulePicker modules={modules} monthly={monthly} name={name} />
          </section>
        )}

        {product.screens.length > 0 && (
          <section className={styles.block} aria-labelledby="ekranlar">
            <div className={styles.head}><h2 id="ekranlar">{copy.screens}</h2>{demo}</div>
            <div className={styles.screens}>
              {product.screens.map(screen => (
                <figure key={screen.src}>
                  <a href={screen.src} target="_blank" rel="noopener noreferrer">
                    <Image src={screen.src} alt={screen.title} width={1440} height={900} sizes="(max-width: 767px) 100vw, 50vw" />
                  </a>
                  <figcaption><strong>{screen.title}</strong><span>{screen.text}</span></figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {product.modules.length > 0 && (
          <section className={styles.block} aria-labelledby="moduller">
            <h2 id="moduller">{copy.modules}</h2>
            <div className={styles.modules}>
              {product.modules.map(row => (
                <div key={row.title}>
                  <h3><i className={row.icon} aria-hidden="true" /> {row.title}</h3>
                  <ul>{row.items.map(item => <li key={item}>{item}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {features.length > 0 && (
          <section className={styles.block} aria-labelledby="ozellikler">
            <h2 id="ozellikler">{copy.features}</h2>
            <ul className={styles.features}>
              {features.map(feature => (
                <li key={feature}><i className="ri-checkbox-circle-fill" aria-hidden="true" /> {feature}</li>
              ))}
            </ul>
          </section>
        )}

        {product.description && (
          <section className={styles.block} aria-labelledby="hakkinda">
            <h2 id="hakkinda">{copy.description}</h2>
            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }} />
            {product.tags && product.tags.length > 0 && (
              <ul className={showcase.tags} aria-label={copy.tags}>
                {product.tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
            )}
          </section>
        )}

        {product.steps.length > 0 && (
          <section className={styles.block} aria-labelledby="adimlar">
            <h2 id="adimlar">{copy.steps}</h2>
            <ol className={styles.steps}>
              {product.steps.map(step => <li key={step.title}><strong>{step.title}</strong><span>{step.text}</span></li>)}
            </ol>
          </section>
        )}

        {product.questions.length > 0 && (
          <section className={styles.block} aria-labelledby="sorular">
            <h2 id="sorular">{copy.questions}</h2>
            <div className={styles.questions}>
              {product.questions.map(row => (
                <details key={row.question}><summary>{row.question}</summary><p>{row.answer}</p></details>
              ))}
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <div className={`${styles.block} ${styles.screens}`}>
            {gallery.map(image => <Image key={image} src={image} alt={name || copy.products} width={1600} height={900} sizes="50vw" />)}
          </div>
        )}

        {modules.length > 0 && (
          <div className={styles.closing}>
            <a href="#paketler" className={styles.primary}>{copy.choose}</a>
            {demo}
            {contact}
          </div>
        )}
      </div>
    </section>
  );
}
