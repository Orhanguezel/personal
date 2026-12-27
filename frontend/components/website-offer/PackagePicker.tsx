'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { amount, cartUrl, checkoutUrl, photo, readPackages, savePackages } from './packageCart';
import type { PackageItem, StoreTemplate } from './packageCart';
import styles from './packages.module.css';

export function PurchaseActions({ item, children }: { item: PackageItem; children?: React.ReactNode }) {
  const router = useRouter();
  function add() {
    const ids = [...new Set([...readPackages(), item.id])];
    const saved = savePackages(ids);
    router.push(cartUrl(saved ? [] : ids));
  }
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.add} onClick={add}>
        <i className="ri-shopping-cart-2-line" aria-hidden="true" /> Sepete ekle
      </button>
      <div className={styles.links}>
        <a href={checkoutUrl([item])}>Satın al</a>
        {children}
      </div>
    </div>
  );
}

function ShopHero({ shop }: { shop: StoreTemplate }) {
  return (
    <span className={styles.banner}>
      <Image src={photo(shop.id)} alt="" fill unoptimized />
      <span>{shop.headline}</span>
    </span>
  );
}

const demoMoney = (price: number) => price.toLocaleString('tr-TR') + ' ₺';

function ShopPreview({ shop, items, close }: {
  shop: StoreTemplate; items: PackageItem[]; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [product, setProduct] = useState<number | null>(null);
  const [bag, setBag] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [share, setShare] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const item = items[selected] ?? items[0];
  const visible = shop.products.map((entry, index) => ({...entry, index}))
    .filter(entry => product === null || product === entry.index);
  return (
    <dialog ref={dialog} className={styles.dialog} aria-label={shop.name + ' mağaza önizlemesi'}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.preview}>
        <header className={styles.toolbar}>
          <strong>Örnek mağaza · {shop.category}</strong>
          <button type="button" onClick={() => setShare(location.origin + '/tr/paketler?onizle=' + shop.id)}>
            <i className="ri-link" aria-hidden="true" /> Paylaş
          </button>
          <button type="button" aria-label="Önizlemeyi kapat" onClick={close}><i className="ri-close-line" aria-hidden="true" /></button>
        </header>
        {share && <input className={styles.share} readOnly aria-label="Önizleme bağlantısı" value={share} onFocus={e => e.target.select()} />}
        <div className={styles.store} data-shop={shop.id}>
          <div className={styles.storeNav}>
            <strong>{shop.name}</strong>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
              <i className="ri-shopping-bag-line" aria-hidden="true" /> Örnek sepet ({bag.length})
            </button>
          </div>
          {open ? (
            <div className={styles.bag}>
              <strong>Deneme sepeti</strong>
              <p>Bu ürünler örnektir. Mağaza paketinin fiyatına eklenmez.</p>
              {bag.map((index, line) => (
                <div key={line}>
                  <span>{shop.products[index].name} · {demoMoney(shop.products[index].price)}</span>
                  <button type="button" onClick={() => setBag(bag.filter((_, n) => n !== line))}>Çıkar</button>
                </div>
              ))}
              <div><strong>Toplam {demoMoney(bag.reduce((sum, index) => sum + shop.products[index].price, 0))}</strong>
                <button type="button" onClick={() => setOpen(false)}>Mağazaya dön</button>
              </div>
            </div>
          ) : (
            <>
              <ShopHero shop={shop} />
              <div className={styles.filters}>
                <button type="button" aria-pressed={product === null} onClick={() => setProduct(null)}>Tümü</button>
                {shop.products.map((entry, index) => <button type="button" key={entry.name}
                  aria-pressed={product === index} onClick={() => setProduct(index)}>{entry.category}</button>)}
              </div>
              <div className={styles.products}>
                {visible.map(entry => (
                  <article key={entry.name}>
                    <Image src={photo(shop.id, entry.index)} alt={entry.name} width={414} height={414} unoptimized />
                    <strong>{entry.name}</strong>
                    <span>{demoMoney(entry.price)}</span>
                    {product !== null && <p>{entry.detail}</p>}
                    <button type="button" onClick={() => { setBag([...bag, entry.index]); setOpen(true); }}>Örnek sepete ekle</button>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
        <div className={styles.purchase}>
          <div>
            <label htmlFor="shop-plan">{shop.name} tasarımıyla sitenizi kurun</label>
            <select id="shop-plan" aria-label="E-ticaret paketi" value={selected} onChange={event => setSelected(Number(event.target.value))}>
              {items.map((row, i) => <option key={row.id} value={i}>{row.title.split(' · ')[0]} · {amount(row)}</option>)}
            </select>
            <small>{item.note}</small>
          </div>
          <PurchaseActions item={item} />
        </div>
      </div>
    </dialog>
  );
}

export function PackagePicker({ templates, selected, select, items, previewId }: {
  templates: StoreTemplate[]; selected: string; select: (id: string) => void; items: PackageItem[]; previewId?: string;
}) {
  const [preview, setPreview] = useState(previewId);
  const current = templates.find(shop => shop.id === preview);
  function openPreview(id: string) {
    select(id);
    setPreview(id);
  }
  return (
    <>
      <p className={styles.hint}>Bir mağaza seçin, ardından paketinizi belirleyin.</p>
      <div className={styles.picker}>
        {templates.map(shop => (
          <div key={shop.id} className={styles.sample} data-selected={shop.id === selected ? 'yes' : 'no'}>
            <button type="button" className={styles.thumb} aria-label={shop.name + ' mağazasını önizle'}
              data-shop={shop.id} onClick={() => openPreview(shop.id)}>
              <span className={styles.storeNav}>
                <strong>{shop.name}</strong>
                {shop.products.map(entry => <span key={entry.name}>{entry.category}</span>)}
                <i className="ri-shopping-bag-line" aria-hidden="true" />
              </span>
              <ShopHero shop={shop} />
            </button>
            <div className={styles.controls}>
              <strong>{shop.category}</strong>
              <button type="button" onClick={() => openPreview(shop.id)}><i className="ri-eye-line" aria-hidden="true" /> Önizle</button>
              <button type="button" className={styles.choose} aria-pressed={shop.id === selected} aria-label={shop.name + ' şablonunu seç'}
                onClick={() => select(shop.id)}>{shop.id === selected ? <><i className="ri-check-line" aria-hidden="true" /> Seçildi</> : 'Seç'}</button>
            </div>
          </div>
        ))}
      </div>
      {current && <ShopPreview shop={current} items={items.filter(row => row.templateId === current.id)}
        close={() => setPreview(undefined)} />}
    </>
  );
}
