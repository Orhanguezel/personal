/** Ortak içeriğin herkese açık adresi: Türkçe gzl'de, öteki diller gwd'de yayınlanır. */
export const origins = { gwd: 'https://www.guezelwebdesign.com', gzl: 'https://gzlteknoloji.com' };
export const paths: Record<string, Record<string, string>> = {
  projects: { tr: '/portfolyo', de: '/projekte', en: '/work' },
  services: { tr: '/hizmetler', de: '/leistungen', en: '/services' },
  products: { tr: '/urunler', de: '/produkte', en: '/products' },
  blog: { tr: '/blog', de: '/blog', en: '/blog' },
  faqs: { tr: '/sss', de: '/faq', en: '/faq' },
};
export function contentUrl(kind: string, locale: string, slug: string) {
  const origin = locale === 'tr' ? origins.gzl : origins.gwd;
  return origin + '/' + locale + paths[kind][locale] + '/' + encodeURIComponent(slug);
}
