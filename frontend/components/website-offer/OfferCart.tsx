'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { localizePath } from '@/i18n/routes';
import { copy, money } from './copy';
import OfferAddons from './OfferAddons';
import type { WebsiteOffer } from './types';
import { availableAddonIds, readWebsiteCart, saveWebsiteCart, websiteCartPath } from './websiteCart';
import styles from './offer.module.css';

export default function OfferCart({ offer }: { offer: WebsiteOffer }) {
  const text = copy[offer.locale];
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [inCart, setInCart] = useState(false);

  useEffect(() => {
    const stored = readWebsiteCart(offer.id);
    setSelected(availableAddonIds(offer, stored ?? []));
    setInCart(stored !== null);
  }, [offer]);

  function openCart() {
    const saved = saveWebsiteCart(offer, selected);
    router.push(websiteCartPath(offer.locale, offer.id, saved ? undefined : selected));
  }

  if (offer.priceMinor === null) return <p className={styles.priceState}>{text.pendingPrice}</p>;

  return (
    <div className={offer.productUrl ? `${styles.purchase} ${styles.catalogPurchase}` : styles.purchase}>
      {offer.addOnsOnly ? (
        <div className={styles.priceRow}>
          <p>{text.delivered}</p>
          {offer.siteId && (
            <Link className={styles.previewLink} href={`/${offer.locale}${localizePath(offer.locale, `/sites/${offer.siteId}`)}`}>
              {text.editSite}<i className="ri-arrow-right-line" aria-hidden="true" />
            </Link>
          )}
        </div>
      ) : (
        <div className={styles.priceRow}>
          <p>{offer.productUrl ? text.productPrice : offer.example ? text.examplePrice : text.price}</p>
          <strong>{money(offer, offer.priceMinor)}</strong>
        </div>
      )}
      {(!offer.addOnsOnly || offer.addons.length > 0) && <div className={styles.purchaseOptions}>
        <OfferAddons offer={offer} selected={selected} onChange={setSelected} />
        <button type="button" className={styles.primaryAction} onClick={openCart} disabled={offer.addOnsOnly && selected.length === 0}>
          <i className="ri-shopping-cart-2-line" aria-hidden="true" />{inCart ? text.update : text.add}
        </button>
        {offer.productUrl && <a className={styles.previewLink} href={`/site-teklifi/${offer.id}/odeme?lang=${offer.locale}`}>{text.buy}<i className="ri-arrow-right-line" aria-hidden="true" /></a>}
      </div>}
      {offer.example && <p className={styles.disclosure}>{text.example}</p>}
    </div>
  );
}
