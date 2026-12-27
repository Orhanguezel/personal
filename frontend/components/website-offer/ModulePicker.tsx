'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { safeArr } from '@/integrations/shared';
import { amount, cartUrl, checkoutUrl, readPackages, savePackages } from './packageCart';
import type { PackageModule } from './packageCart';
import styles from './packages.module.css';

function ModuleBody({ row, label, children }: { row: PackageModule; label: string; children?: React.ReactNode }) {
  const { item, plan } = row;
  return (
    <>
      <span className={styles.moduleHead}>
        {children}
        <strong>{plan.title || plan.code}</strong>
        <small>{label}</small>
      </span>
      <b className={styles.modulePrice}>{amount(item)}{item.unit === 'month' && <small> /ay</small>}</b>
      {plan.description && <span className={styles.moduleText}>{plan.description}</span>}
      <span className={styles.moduleList}>
        {safeArr<string>(plan.features).map(feature => (
          <span key={feature}><i className="ri-check-line" aria-hidden="true" />{feature}</span>
        ))}
      </span>
    </>
  );
}

/** One product: buy its base module with optional extensions, or rent all of it by the month. */
export default function ModulePicker({ modules, monthly, name }: {
  modules: PackageModule[]; monthly: PackageModule | null; name: string;
}) {
  const router = useRouter();
  const group = useId();
  const [rent, setRent] = useState(Boolean(monthly));
  const [chosen, setChosen] = useState(() => modules.map(row => row.item.id));
  const renting = rent && monthly !== null;
  const picked = renting ? [monthly.item]
    : modules.filter(row => row.base || chosen.includes(row.item.id)).map(row => row.item);
  const total = picked.reduce((sum, item) => sum + item.priceMinor, 0);

  function add() {
    const own = new Set([...modules, ...(monthly ? [monthly] : [])].map(row => row.item.id));
    // Changing the selection replaces this product in the cart and leaves other packages alone.
    const ids = [...readPackages().filter(id => !own.has(id)), ...picked.map(item => item.id)];
    const saved = savePackages(ids);
    router.push(cartUrl(saved ? [] : ids));
  }

  return (
    <div className={styles.configurator}>
      {monthly && (
        <fieldset className={styles.payment} aria-label="Ödeme biçimi">
          {[true, false].map(value => (
            <label key={String(value)}>
              <input type="radio" name={group} checked={rent === value} onChange={() => setRent(value)} />
              {value ? 'Aylık kullanım' : 'Tek seferlik kurulum'}
            </label>
          ))}
        </fieldset>
      )}
      {renting ? (
        <div className={styles.moduleCards}>
          <div className={styles.moduleCard}><ModuleBody row={monthly} label="Bütün modüller" /></div>
        </div>
      ) : (
        <fieldset className={styles.moduleCards} aria-label={name + ' modülleri'}>
          {modules.map(row => (
            <label key={row.item.id} className={styles.moduleCard}>
              <ModuleBody row={row} label={row.base ? 'Temel modül' : 'İsteğe bağlı'}>
                <input type="checkbox" checked={row.base || chosen.includes(row.item.id)} disabled={row.base}
                  aria-label={(row.plan.title || row.plan.code) + ' · ' + amount(row.item)}
                  onChange={event => setChosen(event.target.checked
                    ? [...chosen, row.item.id] : chosen.filter(id => id !== row.item.id))} />
              </ModuleBody>
            </label>
          ))}
        </fieldset>
      )}
      <div className={styles.moduleTotal}>
        <div>
          <span>{renting ? 'İlk ay · otomatik yenileme yok'
            : (picked.length === modules.length ? 'Tam sistem' : picked.length + ' modül') + ' · tek seferlik kurulum'}</span>
          <strong aria-live="polite">{amount(modules[0].item, total)}</strong>
        </div>
        <div className={styles.moduleActions}>
          <button type="button" onClick={add}><i className="ri-shopping-cart-2-line" aria-hidden="true" /> Sepete ekle</button>
          <a href={checkoutUrl(picked)}>Satın al</a>
        </div>
      </div>
    </div>
  );
}
