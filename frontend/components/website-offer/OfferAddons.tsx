import { copy, money } from './copy';
import type { WebsiteOffer } from './types';
import { availableAddonIds } from './websiteCart';
import styles from './offer.module.css';

export default function OfferAddons({
  offer, selected, onChange,
}: {
  offer: Pick<WebsiteOffer, 'locale' | 'currency' | 'addons'>;
  selected: string[];
  onChange: (selection: string[]) => void;
}) {
  if (!offer.addons.length) return null;
  return (
    <fieldset className={styles.addons}>
      <legend>{copy[offer.locale].addons}</legend>
      {offer.addons.map(addon => (
        <label key={addon.id} className={styles.option}>
          <input
            type="checkbox"
            checked={selected.includes(addon.id)}
            onChange={event => onChange(event.currentTarget.checked
              ? availableAddonIds(offer, [...selected, addon.id])
              : selected.filter(id => id !== addon.id))}
          />
          <span><strong>{addon.title}</strong><small>{addon.description}</small></span>
          <span>{money(offer, addon.priceMinor)}</span>
        </label>
      ))}
    </fieldset>
  );
}
