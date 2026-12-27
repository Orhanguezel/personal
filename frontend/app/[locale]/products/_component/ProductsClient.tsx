import Link from 'next/link';
import Image from 'next/image';
import type { ProductDto } from '@/integrations/shared/products.types';
import { localizePath } from '@/i18n/routes';
import ShowcaseNav from '@/components/content/ShowcaseNav';
import styles from '@/components/content/showcase.module.css';
import { amount, packageModules, packageMonthly } from '@/components/website-offer/packageCart';
import type { PackageCatalog } from '@/components/website-offer/packageCart';
import { shouldUnoptimizeImage } from '@/utils/nextImage';

const COPY = {
  tr: {
    title: 'Yazılım ürünlerimiz',
    intro: 'Pazarlama, ihracat, üretim ve müşteri yönetimi için geliştirdiğimiz platformları keşfedin.',
    details: 'Ürünü incele',
    demo: 'Canlı demo', packages: 'Paketleri gör', from: 'temel modül kurulumu', monthly: 'aylık, bütün modüller',
    empty: 'Henüz yayınlanmış bir SaaS ürünü bulunmuyor.',
  },
  de: {
    title: 'Unsere Softwareprodukte',
    intro: 'Entdecken Sie unsere Plattformen für Marketing, Export, Produktion und Kundenmanagement.',
    details: 'Produkt ansehen',
    demo: 'Live-Demo', packages: 'Pakete ansehen', from: 'Einrichtung des Basismoduls', monthly: 'monatlich, alle Module',
    empty: 'Derzeit sind keine SaaS-Produkte veröffentlicht.',
  },
  en: {
    title: 'Our software products',
    intro: 'Explore our platforms for marketing, exports, production, and customer management.',
    details: 'View product',
    demo: 'Live demo', packages: 'See packages', from: 'base module setup', monthly: 'per month, all modules',
    empty: 'There are no published SaaS products yet.',
  },
} as const;

export default function ProductsClient({
  locale,
  initialItems = [],
  catalog = null,
}: {
  locale: string;
  initialItems?: ProductDto[];
  catalog?: PackageCatalog | null;
}) {
  const baseLocale = locale.startsWith('tr') ? 'tr' : locale.startsWith('de') ? 'de' : 'en';
  const copy = COPY[baseLocale];
  const items = initialItems.filter((product) => product.slug && product.status === 'active');
  const featured = items.find(product => Number(product.is_featured) === 1 && product.cover_image_url);
  const ordered = featured ? [featured, ...items.filter(product => product !== featured)] : items;

  return (
    <section className={`section-products pb-150 ${styles.scope}`}>
      <div className="container">
        <ShowcaseNav locale={locale} current="products" />
        <header className={styles.hero}><h1>{copy.title}</h1><p>{copy.intro}</p></header>
        {ordered.length > 0 ? (
          <div className={styles.grid}>
            {ordered.map(product => {
              const href = `/${locale}${localizePath(locale, `/products/${product.slug}`)}`;
              const isLead = product === featured;
              const image = product.cover_image_url;
              const [base] = packageModules(catalog, product.package);
              const monthly = base ? packageMonthly(catalog, product.package) : null;

              return (
                  <article key={product.id} className={`${styles.card}${isLead ? ` ${styles.feature}` : ''}`}>
                    {image && <Link href={href} prefetch={false} className={styles.media}>
                      <Image
                        src={image}
                        alt={product.title ?? ''}
                        width={1600} height={900}
                        sizes={isLead ? '(max-width: 639px) 100vw, 60vw' : '(max-width: 639px) 100vw, (max-width: 991px) 50vw, 33vw'}
                        preload={isLead}
                        unoptimized={shouldUnoptimizeImage(image)}
                      />
                    </Link>}
                    <div className={styles.body}>
                      {product.category && <span className={styles.category}>{product.category}</span>}
                      <h2><Link href={href} prefetch={false}>{product.title}</Link></h2>
                      <p>{product.subtitle || product.description}</p>

                      {product.tags && product.tags.length > 0 && (
                        <ul className={styles.tags}>
                          {product.tags.slice(0, 4).map((tag) => (
                            <li key={tag}>{tag}</li>
                          ))}
                        </ul>
                      )}

                      {monthly && <p><strong>{amount(monthly.item)}</strong> {copy.monthly}</p>}
                      {base && <p><strong>{amount(base.item)}</strong> {copy.from}</p>}
                      <div className={styles.actions}>
                        {base && <Link href={`${href}#paketler`} prefetch={false} className="btn btn-primary">
                          <i className="ri-shopping-cart-2-line" aria-hidden="true" /> {copy.packages}
                        </Link>}
                        <Link href={href} prefetch={false}
                          className={base ? `btn btn-outline-secondary ${styles.secondary}` : 'btn btn-primary'}>
                          {copy.details} <i className="ri-arrow-right-line" aria-hidden="true" />
                        </Link>
                        {product.demo_url && (
                          <a
                            href={product.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`btn btn-outline-secondary ${styles.secondary}`}
                          >
                            {copy.demo}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-300 py-5">{copy.empty}</p>
        )}
      </div>
    </section>
  );
}
