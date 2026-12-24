'use client';

import type { MouseEvent } from 'react';
import { usePathname } from 'next/navigation';

import { normLocaleTag } from '@/i18n';
import { cx } from '@/integrations/shared';
import { localizePath, publicLocaleOrigin, routeFromSegment } from '@/i18n/routes';
import styles from './LocaleSwitcher.module.css';

const LABELS: Record<string, string> = { tr: 'TR', en: 'EN', de: 'DE' };
const SUPPORTED_LOCALES = ['tr', 'en', 'de'] as const;
const shared = process.env.NEXT_PUBLIC_SHARED_CONTENT === '1';

export default function LocaleSwitcher({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname() || '/';
  const [localeSegment, segment, ...detail] = pathname.split('/').filter(Boolean);
  const currentLocale = normLocaleTag(localeSegment) || 'de';
  const route = segment && (routeFromSegment(currentLocale, segment) || segment);
  const visibleLocales = [currentLocale, ...SUPPORTED_LOCALES.filter(locale => locale !== currentLocale)];

  function href(locale: string) {
    if (locale === currentLocale) return pathname;
    const targetPath = `/${locale}${route ? localizePath(locale, '/' + route) : ''}`;
    return shared ? publicLocaleOrigin(locale) + targetPath : targetPath;
  }

  function applyDetailAlternate(event: MouseEvent<HTMLAnchorElement>, locale: string) {
    if (!detail.length || locale === currentLocale) return;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical || new URL(canonical.href).pathname !== pathname) return;
    const link = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${locale}"]`);
    if (!link) return;
    const target = new URL(link.href);
    if (target.origin === (shared ? publicLocaleOrigin(locale) : location.origin) &&
        target.pathname.startsWith(`/${locale}/`)) event.currentTarget.href = target.href;
  }

  return (
    <nav
      className={cx(styles.switcher, mobile ? styles.mobile : styles.desktop)}
      aria-label="Language selection"
    >
      {visibleLocales.map((locale) => (
        <a
          key={locale}
          href={href(locale)}
          onClick={event => applyDetailAlternate(event, locale)}
          onAuxClick={event => applyDetailAlternate(event, locale)}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === currentLocale ? 'page' : undefined}
          aria-label={`Switch language to ${locale.toUpperCase()}`}
          className={cx(styles.link, locale === currentLocale && styles.active)}
        >
          {LABELS[locale]}
        </a>
      ))}
    </nav>
  );
}
