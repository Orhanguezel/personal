'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { amount, cartUrl, checkoutUrl, packageIds, packageStorageKey, photo, readPackages, savePackages } from './packageCart';
import type { PackageCatalog, PackageItem } from './packageCart';
import { readActiveWebsiteCart, websiteCartPath } from './websiteCart';
import { copy } from './copy';
import styles from './offer.module.css';

type Props = {
  catalog: PackageCatalog | null;
  fallback: string[];
  children: React.ReactNode;
};

function BasketShell({ children }: { children: React.ReactNode }) {
  return (
    <section className={'website-commerce ' + styles.page}>
      <div className={styles.shell}>
        <h1 className={styles.title}>{copy.tr.cart}</h1>
        {children}
      </div>
    </section>
  );
}

export default function PackageBasket({ catalog, fallback, children }: Props) {
  const [ids, setIds] = useState<string[] | null>(null);
  const [other, setOther] = useState('');
  useEffect(() => {
    const saved = readPackages();
    setIds(saved.length ? saved : fallback);
    const active = readActiveWebsiteCart();
    if (active) setOther(websiteCartPath(active.locale, active.id));
    else {
      try {
        const annual = sessionStorage.getItem('website:annual-cart');
        if (annual && /^\/site-teklifi\/hazir-site\/[a-z0-9-]{1,80}\?alan=(yeni|mevcut)$/.test(annual)) setOther(annual);
      } catch { /* Optional storage */ }
    }
    const sync = (event: StorageEvent) => {
      if (!event.key || event.key === packageStorageKey) setIds(readPackages());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [fallback]);

  function update(next: string[]) {
    const lines = packageIds(next);
    setIds(lines);
    const saved = savePackages(lines);
    window.history.replaceState(null, '', cartUrl(saved ? [] : lines));
  }

  if (!ids) return <BasketShell><p className={styles.description} role="status">{copy.tr.cartLoading}</p></BasketShell>;
  if (!ids.length) return children;

  const groups = new Map<string, PackageItem[]>();
  const missing: string[] = [];
  for (const id of ids) {
    const item = catalog?.items.find(entry => entry.id === id);
    if (!item) missing.push(id);
    else groups.set(item.currency, [...(groups.get(item.currency) ?? []), item]);
  }
  return (
    <BasketShell>
      <div className={styles.basketLinks}>
        <Link href="/tr/paketler"><i className="ri-arrow-left-line" aria-hidden="true" />Paketlere dön</Link>
        {other && <a href={other}>Diğer site teklifini aç</a>}
      </div>
      {!catalog && <p role="alert">Fiyatları şu anda doğrulayamıyoruz. <button type="button" className={styles.remove} onClick={() => location.reload()}>Tekrar dene</button></p>}
      {catalog && missing.length > 0 && <p role="alert">Satışa kapalı paketler var. Tutarları toplama dahil edilmedi.{' '}
        <button type="button" className={styles.remove} onClick={() => update(ids.filter(id => !missing.includes(id)))}>Kapalı paketleri kaldır</button></p>}
      {groups.size > 1 && <p>Her para birimi için ayrı ödeme yapabilirsiniz.</p>}
      {[...groups].map(([currency, items]) => {
        const total = items.reduce((sum, item) => sum + item.priceMinor, 0);
        const overLimit = items.length > 13 || total > 99999999;
        return (
          <div className={styles.basketGrid} key={currency}>
            <section className={styles.purchaseOptions} aria-label="Paketler">
              {items.map(item => {
                const projects = catalog?.groups.find(group => group.codes.includes(item.code))?.projects ?? [];
                const project = projects.find(entry => entry.id === item.projectId);
                return (
                  <article className={styles.packageRow} key={item.id}>
                    <div className={styles.basketProduct}>
                      {project && <Image src={project.image} alt="" width={136} height={96} unoptimized />}
                      {item.templateId && <Image src={photo(item.templateId)} alt="" width={136} height={96} unoptimized />}
                      <div>
                        <h2>{item.title}</h2>
                        <strong>{amount(item)}</strong>
                        {item.note && <p>{item.note}</p>}
                      </div>
                    </div>
                    <div className={styles.basketLinks}>
                      {item.templateId && <label>Mağaza şablonu
                        <select value={item.templateId} onChange={event => {
                          const replacement = catalog?.items.find(row => row.code === item.code && row.templateId === event.target.value);
                          if (replacement) update(ids.map(id => id === item.id ? replacement.id : id));
                        }}>
                          {catalog?.templates.map(t => <option key={t.id} value={t.id}
                            disabled={items.some(row => row.code === item.code && row.templateId === t.id && row.id !== item.id)}>
                            {t.name} · {t.category}
                          </option>)}
                        </select>
                      </label>}
                      {projects.length > 1 && <label>Referans proje
                        <select value={item.projectKey ?? ''} onChange={event => {
                          const replacement = catalog?.items.find(row => row.code === item.code && row.projectKey === event.target.value);
                          if (replacement) update(ids.map(id => id === item.id ? replacement.id : id));
                        }}>
                          {!project && <option value="" disabled>Proje seçin</option>}
                          {projects.map(entry => <option key={entry.id} value={entry.key}
                            disabled={items.some(row => row.code === item.code && row.projectId === entry.id && row.id !== item.id)}>
                            {entry.name}
                          </option>)}
                        </select>
                      </label>}
                      {project && <Link prefetch={false} href={'/tr/portfolyo/' + project.slug}>Projeyi incele</Link>}
                      <button type="button" className={styles.remove} aria-label={'Kaldır — ' + item.title}
                        onClick={() => update(ids.filter(id => id !== item.id))}>Kaldır</button>
                    </div>
                  </article>
                );
              })}
            </section>
            <section className={styles.cart}>
              <h2>Sipariş özeti</h2>
              <dl className={styles.summaryLines}>
                {items.map(item => <div key={item.id} className={styles.cartLine}><dt>{item.title}</dt><dd>{amount(item)}</dd></div>)}
                <div className={styles.cartLine + ' ' + styles.total}><dt>Toplam</dt><dd aria-live="polite">{amount(items[0], total)}</dd></div>
              </dl>
              {overLimit ? <p role="alert">Bu ödeme için paket sayısını veya toplam tutarı azaltın.</p> :
                <a className={styles.primaryAction} href={checkoutUrl(items, true)}>Ödemeye geç<i className="ri-arrow-right-line" aria-hidden="true" /></a>}
            </section>
          </div>
        );
      })}
    </BasketShell>
  );
}
