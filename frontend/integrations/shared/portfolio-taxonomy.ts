const categoryLabels = {
  ecommerce: { tr: 'E-Ticaret', de: 'E-Commerce', en: 'E-commerce' },
  b2b: { tr: 'B2B ve Teklif', de: 'B2B & Angebote', en: 'B2B & Quotes' },
  saas: { tr: 'SaaS', de: 'SaaS', en: 'SaaS' },
  marketplace: { tr: 'Pazaryeri ve İlan', de: 'Marktplätze & Anzeigen', en: 'Marketplaces & Listings' },
  websites: { tr: 'Kurumsal Web', de: 'Unternehmenswebsites', en: 'Business Websites' },
  software: { tr: 'Özel Yazılım ve ERP', de: 'Individualsoftware & ERP', en: 'Custom Software & ERP' },
  publishing: { tr: 'İçerik ve Veri Portalları', de: 'Inhalts- & Datenportale', en: 'Publishing & Data Portals' },
  automation: { tr: 'Otomasyon ve Yapay Zekâ', de: 'Automatisierung & KI', en: 'Automation & AI' },
  robotics: { tr: 'Robotik', de: 'Robotik', en: 'Robotics' },
  seo: { tr: 'SEO ve GEO', de: 'SEO & GEO', en: 'SEO & GEO' },
  other: { tr: 'Diğer Projeler', de: 'Weitere Projekte', en: 'Other Projects' },
};

type PortfolioCategory = keyof typeof categoryLabels;
type PortfolioLocale = keyof typeof categoryLabels.ecommerce;

const byProjectType: Partial<Record<PortfolioCategory, readonly string[]>> = {
  ecommerce: [
    '40000000-0000-4000-8000-000000000014', // sportoonline-spor-outdoor-e-ticaret-platformu
    '40000000-0000-4000-8000-000000000021', // antalya-doner-qr-menu-online-siparis-next-js
    '7341a763-f49e-4503-bb6b-404668613a45', // seyfibaba-cok-saticili-e-ticaret-pazaryeri-platformu
  ],
  b2b: [
    '3e0e49c5-6bd8-5d6c-927c-d45cc55b6a3d', // aurora-global-b2b-rulman-katalogu-ve-teklif-sitesi
    '40000000-0000-4000-8000-000000000011', // bereket-fide-kurumsal-web-sitesi-urun-katalogu
    'cfe112a3-94df-42e4-8cdd-5d3cb1863573', // compressor-service-parts
    '2d22fa09-2f8b-4c45-baa6-3115ab71e5ae', // ditcoeu-cok-dilli-b2b-gida-katalogu
    '317d4312-add2-5ced-9a72-4082b3681d43', // ensotek-com-tr-sogutma-kulesi-b2b-platformu
    '40000000-0000-4000-8000-000000000020', // ensotek-multi-tenant-b2b-saas-metahub
    'f6eec79b-8392-4452-a81c-acd881f71bab', // karbonkompozit-ctp-karbon-fiber-b2b-katalog-platformu
    '75a7ba27-419f-4f9d-8b83-9d8418f4f70f', // kiremitci-metal-krm-steel-cok-dilli-b2b-katalog
    '422f117d-1333-5b61-9103-dcc51b94ef3c', // kuhlturm-sogutma-kulesi-b2b-platformu
    '087d2738-9f60-4b18-af3e-372335ef1863', // promats-otomotiv-urunleri-web-platformu
    'a2857421-83b7-4f52-853a-961376c470ad', // sultan-defense-cok-dilli-b2b-savunma-tedarik-platformu
    '29813d0f-49e0-40c7-a823-a1a5564a91e6', // sultan-olive-cok-dilli-zeytin-zeytinyagi-b2b-platformu
  ],
  saas: [
    'be316218-b315-57d6-afc9-2237fdc128d1', // ihracat-radari-dis-ticaret-istihbarati-saas
    '40000000-0000-4000-8000-000000000007', // marketpulse-bayi-rakip-pazar-izleme-saas-platformu
    'd2defb09-34fa-5fbd-bf6c-05176f2f43a3', // sportoflow-yapay-zeka-destekli-longevity-platformu
    '67969638-14c0-44be-9bb8-559e09706a33', // tanitio-pazarlama-operasyon-platformu
    'e3cf5ffb-ab1b-5c39-9114-6e3339c25113', // teklifrota-ihracat-teklif-ve-lojistik-saas
  ],
  marketplace: [
    'd3e955b5-613e-540d-b6c3-52c604b67939', // goldmoodastro-danisman-eslestirme-ve-canli-seans-platformu
    '38000000-0000-4000-8000-000000000005', // kamanilan-yerel-ilan-ve-pazaryeri-platformu
    '0e812ffb-6cc6-4496-bc59-81fe019d8074', // paketjet
  ],
  websites: [
    '38000000-0000-4000-8000-000000000004', // gzlteknoloji
    '56dd4471-e3d0-4cca-af1e-76999c7b4b07', // hilal-sever-mimarlik-proje-icerik-yonetimli-kurumsal-web
    '40000000-0000-4000-8000-000000000013', // konig-energetik-randevulu-masaj-wellness-sitesi
    'e5c5db93-1289-50f6-93fa-cf14e816a161', // mezarisim-mezar-yapimi-katalog-ve-teklif-platformu
    '38000000-0000-4000-8000-000000000002', // miss-et-balik
    '40000000-0000-4000-8000-000000000012', // vista-insaat-kurumsal-web-sitesi-admin-paneli
  ],
  software: [
    '28dfa7bc-9cea-4bdf-b794-482c849f5f09', // aktif-osgb-yonetim-platformu
    '38000000-0000-4000-8000-000000000001', // gzl-temizlik
    '40000000-0000-4000-8000-000000000008', // paspas-erp-uretim-ve-operasyon-yonetim-sistemi
  ],
  publishing: [
    'a5713635-b3f4-5bcc-9582-421011585475', // bayramozu-koyu-dijital-arsiv-ve-koy-platformu
    '9a58875e-584c-4d80-8897-a8ec020bc152', // tarim-iklim-tarimsal-hava-don-riski-platformu
    '40000000-0000-4000-8000-000000000009', // wiribu-de-lighthouse-100-100-geo-seo-optimizasyonu
    'b891489d-fecc-4798-9a40-e209927dde89', // woody-cok-dilli-egitim-dijital-icerik-platformu
  ],
  automation: [
    '40000000-0000-4000-8000-000000000004', // amozon-amazon-ticari-radar-ai-karar-motoru
    '40000000-0000-4000-8000-000000000006', // socialpulse-sosyal-medya-yonetim-otomasyon-platformu
  ],
  robotics: [
    '6324eee9-66e9-4a55-910e-a4eac6c55272', // makerorbit-robotik-atolyesi
  ],
};

const categoryByProjectId = new Map(
  (Object.entries(byProjectType) as [PortfolioCategory, readonly string[]][]).flatMap(
    ([category, ids]) => ids.map(id => [id, category] as const),
  ),
);
const broadCategories = new Map<string, PortfolioCategory>([
  ['web-ecommerce', 'websites'],
  ['custom-software', 'software'],
  ['data-automation', 'automation'],
  ['seo-geo', 'seo'],
]);

export function getPortfolioCategory(projectId: string, category?: string | null): PortfolioCategory {
  const known = categoryByProjectId.get(projectId);
  if (known) return known;
  if (category && Object.hasOwn(categoryLabels, category)) return category as PortfolioCategory;
  return broadCategories.get(category ?? '') ?? 'other';
}

export function getPortfolioCategoryOptions(locale: string) {
  return (Object.keys(categoryLabels) as PortfolioCategory[])
    .map(slug => ({ slug, label: getPortfolioCategoryLabel(slug, locale) }));
}

export function getPortfolioCategoryLabel(category: PortfolioCategory, locale: string) {
  const labels = categoryLabels[category];
  return labels[locale as PortfolioLocale] ?? labels.en;
}
