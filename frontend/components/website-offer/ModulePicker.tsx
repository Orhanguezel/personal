'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { safeArr } from '@/integrations/shared';
import { amount, cartUrl, checkoutUrl, readPackages, savePackages } from './packageCart';
import type { PackageModule } from './packageCart';
import styles from './packages.module.css';

/** One product sold as a base module and optional extensions, bought together. */
export default function ModulePicker({ modules, name, children }: {
  modules: PackageModule[]; name: string; children?: React.ReactNode;
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState(() => modules.map(row => row.item.id));
  const picked = modules.filter(row => row.base || chosen.includes(row.item.id)).map(row => row.item);
  const total = picked.reduce((sum, item) => sum + item.priceMinor, 0);

  function add() {
    const own = new Set(modules.map(row => row.item.id));
    // Changing the selection replaces this product in the cart and leaves other packages alone.
    const ids = [...readPackages().filter(id => !own.has(id)), ...picked.map(item => item.id)];
    const saved = savePackages(ids);
    router.push(cartUrl(saved ? [] : ids));
  }

  return (
    <div className={styles.configurator}>
      <fieldset className={styles.moduleCards} aria-label={name + ' modülleri'}>
        {modules.map(({ item, plan, base }) => (
          <label key={item.id} className={styles.moduleCard}>
            <span className={styles.moduleHead}>
              <input type="checkbox" checked={base || chosen.includes(item.id)} disabled={base}
                aria-label={(plan.title || plan.code) + ' · ' + amount(item)}
                onChange={event => setChosen(event.target.checked ? [...chosen, item.id] : chosen.filter(id => id !== item.id))} />
              <strong>{plan.title || plan.code}</strong>
              <small>{base ? 'Temel modül' : 'İsteğe bağlı'}</small>
            </span>
            <b className={styles.modulePrice}>{amount(item)}</b>
            {plan.description && <span className={styles.moduleText}>{plan.description}</span>}
            <span className={styles.moduleList}>
              {safeArr<string>(plan.features).map(feature => (
                <span key={feature}><i className="ri-check-line" aria-hidden="true" />{feature}</span>
              ))}
            </span>
          </label>
        ))}
      </fieldset>
      <div className={styles.moduleTotal}>
        <div>
          <span>{picked.length === modules.length ? 'Tam sistem' : picked.length + ' modül'} · tek seferlik kurulum</span>
          <strong aria-live="polite">{amount(modules[0].item, total)}</strong>
        </div>
        <div className={styles.moduleActions}>
          <button type="button" onClick={add}><i className="ri-shopping-cart-2-line" aria-hidden="true" /> Sepete ekle</button>
          <a href={checkoutUrl(picked)}>Satın al</a>
          {children}
        </div>
      </div>
    </div>
  );
}
