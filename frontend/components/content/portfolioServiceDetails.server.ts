import 'server-only';

export type PortfolioServiceDetails = {
  services: string[];
  seoTitle: string;
  seoDescription: string;
};

export const portfolioServiceDetails: Readonly<Record<string, Record<string, PortfolioServiceDetails>>> = {
  'a2857421-83b7-4f52-853a-961376c470ad': {
    tr: {
      services: ['Web sitesi tasarımı ve geliştirme', 'Çok dilli katalog ve teklif altyapısı', 'Teknik SEO, GEO ve Lighthouse analizi', 'Sunucu kurulumu ve yayın'],
      seoTitle: 'Teknik SEO, GEO ve Lighthouse',
      seoDescription: 'Dil sürümleri ayrı URL’lerde düzenlendi. Her sayfanın ana adresi canonical ile belirtildi, dil karşılıkları hreflang ile eşleştirildi. Ürün ve şirket bilgileri yapılandırılmış veriyle tanımlandı. Lighthouse incelemesiyle performans ve erişilebilirlik iyileştirmeleri belirlendi.',
    },
    de: {
      services: ['Webdesign und Webentwicklung', 'Mehrsprachiger Katalog und Anfrageprozess', 'Technische SEO, GEO und Lighthouse-Analyse', 'Servereinrichtung und Veröffentlichung'],
      seoTitle: 'Technische SEO, GEO und Lighthouse',
      seoDescription: 'Die Sprachversionen erhielten eigene URLs. Canonical-Tags kennzeichnen die Hauptadresse jeder Seite, hreflang verknüpft die Sprachvarianten. Strukturierte Daten beschreiben Produkte und Unternehmen. Eine Lighthouse-Analyse zeigte Verbesserungsmöglichkeiten für Leistung und Barrierefreiheit auf.',
    },
    en: {
      services: ['Website design and development', 'Multilingual catalogue and enquiry flow', 'Technical SEO, GEO and Lighthouse audit', 'Server setup and deployment'],
      seoTitle: 'Technical SEO, GEO and Lighthouse',
      seoDescription: 'Each language version received a distinct URL. Canonical tags identify each primary URL, and hreflang connects equivalent pages. Structured data describes the products and company. A Lighthouse audit identified improvements for performance and accessibility.',
    },
  },
};
