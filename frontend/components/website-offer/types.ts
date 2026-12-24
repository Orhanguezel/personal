export type WebsiteAddon = { id: string; title: string; description: string; priceMinor: number; incompatibleWith?: string[] };
export type WebsiteAudit = {
  seo: number | null;
  geo: number | null;
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  measuredAt: string;
  device: string;
  lighthouseVersion: string;
  geoMethod: string;
};

export type WebsiteOffer = {
  id: string;
  title: string;
  summary: string;
  locale: 'tr' | 'de' | 'en';
  demoUrl: string;
  productUrl?: string;
  liveUrl?: string;
  coverUrl: string | null;
  priceMinor: number | null;
  currency: string | null;
  example: boolean;
  siteId?: string;
  addOnsOnly?: boolean;
  features: string[];
  stack: { name: string; value: string }[];
  addons: WebsiteAddon[];
  checkoutOptions: string[][];
  audit: WebsiteAudit | null;
};
export type DeliveredWebsitePortfolio = {
  title: string;
  url: string;
  summary: string | null;
  cover: string | null;
  deliveredAt: number;
  anchor?: string;
  review?: {rating: number; body: string};
};
