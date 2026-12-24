import Link from 'next/link';
import { localizePath } from '@/i18n/routes';
import styles from './showcase.module.css';

const labels = {
  tr: { nav: 'Paketler, ürünler ve portföy', pricing: 'Paketler', products: 'Ürünler', work: 'Portföy' },
  de: { nav: 'Pakete, Produkte und Projekte', pricing: 'Pakete', products: 'Produkte', work: 'Projekte' },
  en: { nav: 'Packages, products and portfolio', pricing: 'Packages', products: 'Products', work: 'Portfolio' },
};

const routes = ['pricing', 'products', 'work'] as const;

export default function ShowcaseNav({ locale, current }: { locale: string; current: typeof routes[number] }) {
  const copy = labels[locale as keyof typeof labels] ?? labels.en;
  return (
    <nav className={styles.nav} aria-label={copy.nav}>
      {routes.map(route => (
        <Link key={route} href={`/${locale}${localizePath(locale, '/' + route)}`}
          aria-current={route === current ? 'page' : undefined}
          className={route === current ? styles.active : undefined}>
          {copy[route]}
        </Link>
      ))}
    </nav>
  );
}
