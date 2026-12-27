'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { localizePath } from '@/i18n/routes';
import OfferAddons from './OfferAddons';
import { copy, money } from './copy';
import type { WebsiteOffer } from './types';
import { availableAddonIds, readActiveWebsiteCart, readWebsiteCart, saveWebsiteCart, websiteCartPath, websiteCartStorageKey } from './websiteCart';
import styles from './offer.module.css';

export default function WebsiteCartPage({
  locale, offer, requested, fallback, loadFailed,
}: {
  locale: WebsiteOffer['locale'];
  offer: WebsiteOffer | null;
  requested: boolean;
  fallback: string[] | null;
  loadFailed: boolean;
}) {
  const text = copy[locale];
  const router = useRouter();
  const [selected, setSelected] = useState<string[] | null>();
  const products = `/${locale}${localizePath(locale, '/products')}`;

  useEffect(() => {
    if (!offer) {
      const active = requested ? null : readActiveWebsiteCart();
      if (active) router.replace(websiteCartPath(active.locale, active.id));
      else {
        if (!requested) {
          try {
            const path = sessionStorage.getItem('website:annual-cart');
            if (path && /^\/site-teklifi\/hazir-site\/[a-z0-9-]{1,80}\?alan=(yeni|mevcut)(?:&lang=(?:de|en))?$/.test(path)) {
              window.location.replace(path);
              return;
            }
          } catch { /* Browser storage is optional. */ }
        }
        setSelected(null);
      }
      return;
    }

    const saved = readWebsiteCart(offer.id);
    const initial = saved ?? fallback;
    setSelected(initial === null ? null : availableAddonIds(offer, initial));
    const checkStorage = (event: StorageEvent) => {
      if (event.key !== websiteCartStorageKey(offer.id) && event.key !== null) return;
      const items = readWebsiteCart(offer.id);
      setSelected(items === null ? null : availableAddonIds(offer, items));
    };
    window.addEventListener('storage', checkStorage);
    return () => window.removeEventListener('storage', checkStorage);
  }, [offer, fallback, requested, router]);

  const product = offer?.productUrl ?? (offer ? `${products}/site-${offer.id}` : products);
  const items = offer?.addons.filter(item => selected?.includes(item.id)) ?? [];
  const total = (offer?.priceMinor ?? 0) + items.reduce((sum, item) => sum + item.priceMinor, 0);
  const ready = offer && offer.priceMinor !== null && selected !== null && selected !== undefined;
  const emptyLabel = loadFailed ? text.cartLoadFailed : requested && !offer ? text.expiredCart : text.emptyCart;

  function changeCart(items: string[] | null) {
    if (!offer) return;
    setSelected(items);
    const saved = saveWebsiteCart(offer, items);
    if (items === null) router.replace(websiteCartPath(locale));
    else if (!saved) window.history.replaceState(null, '', websiteCartPath(locale, offer.id, items));
  }

  return (
    <section className={`website-commerce ${styles.page}`}>
      <div className={styles.shell}>
        <nav className={styles.breadcrumb} aria-label={text.breadcrumb}>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link href={`/${locale}`}>{text.home}</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{text.cart}</li>
          </ol>
        </nav>
        <h1 className={styles.title}>{text.cart}</h1>
        {selected === undefined ? (
          <p className={styles.description} role="status">{text.cartLoading}</p>
        ) : ready && (
          <div className={styles.basketGrid}>
            <section className={styles.purchaseOptions} aria-labelledby="cart-product">
              <div className={styles.basketProduct}>
                {offer.coverUrl && (
                  <Link href={product} className={styles.basketImage} aria-hidden="true" tabIndex={-1}>
                    <Image src={offer.coverUrl} alt="" fill sizes="160px" unoptimized />
                  </Link>
                )}
                <div>
                  <h2 id="cart-product"><Link href={product}>{offer.title}</Link></h2>
                  {offer.addOnsOnly
                    ? <p>{text.delivered}</p>
                    : <p>{offer.productUrl ? text.productPrice : text.base} · <strong>{money(offer, offer.priceMinor ?? 0)}</strong></p>}
                </div>
              </div>
              <OfferAddons offer={offer} selected={selected} onChange={changeCart} />
              <div className={styles.basketLinks}>
                <Link href={product}><i className="ri-arrow-left-line" aria-hidden="true" />{text.returnOffer}</Link>
                <button className={styles.remove} type="button" onClick={() => changeCart(null)}>{text.remove}</button>
              </div>
            </section>
            <section className={styles.cart} aria-labelledby="cart-summary">
              <h2 id="cart-summary">{text.cartSummary}</h2>
              <dl className={styles.summaryLines}>
                {!offer.addOnsOnly && <div className={styles.cartLine}><dt>{offer.productUrl ? offer.title : text.base}</dt><dd>{money(offer, offer.priceMinor ?? 0)}</dd></div>}
                {items.map(item => (
                  <div key={item.id} className={styles.cartLine}><dt>{item.title}</dt><dd>{money(offer, item.priceMinor)}</dd></div>
                ))}
                <div className={`${styles.cartLine} ${styles.total}`}>
                  <dt>{text.total}</dt><dd aria-live="polite">{money(offer, total)}</dd>
                </div>
              </dl>
              <form action={`/site-teklifi/${offer.id}/odeme`} method="get">
                <input type="hidden" name="from" value="cart" />
                {offer.productUrl && <input type="hidden" name="lang" value={locale} />}
                {items.map(item => <input key={item.id} type="hidden" name="addon" value={item.id} />)}
                <button type="submit" className={styles.primaryAction} disabled={offer.addOnsOnly && items.length === 0}>
                  {text.pay}<i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
              </form>
              {offer.example && <p className={styles.disclosure}>{text.example}</p>}
            </section>
          </div>
        )}
        {selected !== undefined && !ready && (
          <div className={styles.basketEmpty}>
            <i className="ri-shopping-cart-2-line" aria-hidden="true" />
            <h2>{emptyLabel}</h2>
            {locale === 'tr' && <p><Link href="/tr/paketler">Paketlere dön</Link></p>}
            <Link href={products}>{text.products}<i className="ri-arrow-right-line" aria-hidden="true" /></Link>
          </div>
        )}
      </div>
    </section>
  );
}
