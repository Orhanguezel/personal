import 'server-only';

import type { PortfolioReviewData } from './PortfolioReview';

export const portfolioReviews: Readonly<Record<string, PortfolioReviewData>> = {
  // Bionluk review 1331819 is from the SEO and GEO work on Sultan Defense.
  'a2857421-83b7-4f52-853a-961376c470ad': {
    rating: 5,
    body: '… Kendisi bu kavramlara uzak değildi süreci güzel yönetti. Teşekkürler.',
    language: 'tr',
  },
  // Bionluk review 1322757 is attached to portfolio cd12e02aa1ed (Wiribu.de).
  '40000000-0000-4000-8000-000000000009': {
    rating: 5,
    body: 'Gerçekten son zamanlarda çalıştığım en iyi Freelancer seo ve kodlama konusunda kendini aşmış biri …',
    language: 'tr',
  },
};

export const featuredPortfolioReviews = [
  {
    reviewProjectId: 'a2857421-83b7-4f52-853a-961376c470ad',
    slug: 'sultan-defense-cok-dilli-b2b-savunma-tedarik-platformu',
    project: { tr: 'Sultan Defense', de: 'Sultan Defense', en: 'Sultan Defense' },
  },
  {
    reviewProjectId: '40000000-0000-4000-8000-000000000009',
    slug: 'wiribu-de-lighthouse-100-100-geo-seo-optimizasyonu',
    project: { tr: 'Wiribu.de', de: 'Wiribu.de', en: 'Wiribu.de' },
  },
] as const;
