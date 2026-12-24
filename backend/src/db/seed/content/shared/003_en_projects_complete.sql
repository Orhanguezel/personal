-- Deterministic English portfolio copy shared by Guezel Web Design and GZL Teknoloji.
-- Project facts remain in `projects`; all locale-specific presentation copy lives in `projects_i18n`.
SET NAMES utf8mb4;
SET time_zone = '+00:00';

START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_projects_en;
CREATE TEMPORARY TABLE tmp_projects_en (
  project_id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  client_name VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_projects_en (project_id, title, summary, client_name) VALUES
('38000000-0000-4000-8000-000000000004', 'GZL Technology — Corporate Sales and Portfolio Platform', 'A multilingual corporate platform presenting GZL Technology services, SaaS products, project evidence, editorial content and structured quotation workflows.', 'GZL Technology'),
('40000000-0000-4000-8000-000000000001', 'Multilingual B2B Website — GEO, SEO and Lighthouse Optimisation', 'A multilingual corporate B2B website engineered for international visibility through technical SEO, GEO and Lighthouse performance optimisation.', 'Industrial exporter'),
('40000000-0000-4000-8000-000000000003', 'GeoSerra — GEO and SEO Platform for AI Search', 'An analysis platform that measures and improves visibility in search engines and AI-generated answers with actionable technical audits.', 'GeoSerra'),
('40000000-0000-4000-8000-000000000004', 'Amozon — Amazon Commercial Radar and AI Decision Engine', 'A data and decision-support platform for evaluating Amazon categories, products, competitors and commercial potential.', 'Internal product (GZL Technology)'),
('40000000-0000-4000-8000-000000000005', 'GenomAI — Genomic Prediction and AI Plant Breeding Platform', 'A scientific R&D platform that brings genomic prediction, marker analysis and crossing recommendations together in one workflow.', 'R&D team (agricultural biotechnology)'),
('40000000-0000-4000-8000-000000000006', 'SocialPulse — Social Media Management and Automation Platform', 'A multi-platform social media workspace combining scheduling, AI-assisted content drafts, approval flows and performance reporting.', 'Internal product (GZL Technology)'),
('40000000-0000-4000-8000-000000000007', 'MarketPulse — Dealer, Competitor and Market Monitoring SaaS', 'A B2B monitoring platform that combines lead generation, dealer tracking, competitor intelligence and automated weekly reports.', 'Internal product (GZL Technology)'),
('40000000-0000-4000-8000-000000000008', 'Paspas ERP — Production and Operations Management System', 'A multi-user ERP built for manufacturing, covering inventory, orders, production planning and day-to-day operations in one panel.', 'Paspaş manufacturing'),
('40000000-0000-4000-8000-000000000009', 'Wiribu.de — German Technology Publication, SEO and Content Automation', 'A German technology media platform combining a custom CMS, editorial workflows, technical SEO, Search Console, advertising and social distribution tools.', 'Wiribu.de'),
('40000000-0000-4000-8000-000000000011', 'Bereket Fide — Multilingual Product Catalogue and B2B Platform', 'A full-stack agricultural platform managing seedling catalogues, technical product data, corporate content, dealer enquiries and quote workflows in Turkish, English and German.', 'Bereket Fide'),
('40000000-0000-4000-8000-000000000012', 'Vista Construction — Multilingual Project and Quotation Platform', 'A corporate platform presenting construction projects through a filterable catalogue and high-resolution galleries, with multilingual content, news, contact and quotation management.', 'Vista Construction'),
('40000000-0000-4000-8000-000000000013', 'König Energetik — Massage and Wellness Booking Website', 'A multilingual corporate website with online appointment booking and service management for a massage and wellness centre in Bonn.', 'Königs Massage, Bonn'),
('40000000-0000-4000-8000-000000000014', 'Sportoonline / QuickEcommerce — Omnichannel E-Commerce Platform', 'A multi-store sports and lifestyle commerce platform combining a Laravel API, Next.js storefront and admin panel with a Flutter mobile application.', 'Sportoonline'),
('38000000-0000-4000-8000-000000000005', 'Kamanİlan — Local Classifieds and Marketplace Platform', 'A local marketplace connecting producers, sellers and buyers in Kaman and Kırşehir through category, location, store, membership and listing management.', 'Kaman İlan'),
('40000000-0000-4000-8000-000000000020', 'Ensotek — Shared-Core Multi-Brand B2B Platform Suite', 'A multilingual industrial B2B platform family for Ensotek, Kühlturm and Karbon Kompozit, using shared packages with separate deployments and databases for each brand.', 'Ensotek'),
('40000000-0000-4000-8000-000000000021', 'Antalya Döner — QR Menu and Online Ordering with Next.js', 'A multilingual restaurant solution that brings QR menus and commission-free online ordering together in the business’s own digital channel.', 'Antalya Döner'),
('38000000-0000-4000-8000-000000000002', 'Miss Et & Balık — Restaurant Website and QR Menu', 'A fast single-page restaurant website combining brand presentation, food galleries, WhatsApp reservations and a mobile-first QR menu.', 'Miss Et & Balık'),
('38000000-0000-4000-8000-000000000001', 'GZL Temizlik — Cleaning and Property Operations Platform', 'A live service platform combining a corporate website, quotation intake, customer portal and apartment-management operations.', 'GZL Temizlik'),
('28dfa7bc-9cea-4bdf-b794-482c849f5f09', 'Aktif OSGB — Occupational Health and Safety Management Platform', 'An end-to-end occupational health and safety system combining company records, field operations, health workflows, documents, quotations and finance in one panel.', 'Aktif OSGB'),
('67969638-14c0-44be-9bb8-559e09706a33', 'Tanıtio — AI-Assisted Marketing Operations Platform', 'A multi-brand SaaS platform combining social publishing, advertising, analytics and competitor intelligence with controlled AI-assisted workflows.', 'Tanıtio'),
('087d2738-9f60-4b18-af3e-372335ef1863', 'Promats — Multilingual Automotive Products Web Platform', 'A multilingual corporate platform bringing together premium automotive mat product ranges, manufacturing content and quotation workflows.', 'Promats'),
('3a5dbccd-d389-4a68-bd8c-9ce2c35a8594', 'HalDeFiyat — Live Agricultural Prices and Market Intelligence', 'An agricultural data platform that automatically collects wholesale market data and provides price tracking, trends, comparisons, maps and alerts.', 'HalDeFiyat'),
('9a58875e-584c-4d80-8897-a8ec020bc152', 'Tarım İklim — Agricultural Weather and Frost-Risk Platform', 'A climate platform providing location-based forecasts, agricultural frost-risk scores, early warnings and API or widget services for farming products.', 'Tarım İklim'),
('a2857421-83b7-4f52-853a-961376c470ad', 'Sultan Defense — Multilingual B2B Defence Supply Platform', 'A multilingual B2B platform combining defence product catalogues, supplier networks, export compliance information and detailed RFQ workflows.', 'Sultan Defense Ltd. Co.'),
('2d22fa09-2f8b-4c45-baa6-3115ab71e5ae', 'DitcoEU — Multilingual B2B Food and Ingredient Catalogue', 'A European-market B2B platform combining botanical raw materials, gourmet products, certifications and quotation workflows.', 'Ditco Food'),
('75a7ba27-419f-4f9d-8b83-9d8418f4f70f', 'Kiremitci Metal / KRM Steel — Multilingual Industrial B2B Catalogue', 'A multilingual B2B catalogue presenting construction formwork systems across two domains and five languages with product variants and integrated quotation flows.', 'Kiremitci Metal'),
('56dd4471-e3d0-4cca-af1e-76999c7b4b07', 'Hilal Sever Architecture — Project and Content Management Website', 'A visually led multilingual corporate platform combining architectural projects, services, blog content, contact workflows and administration.', 'Hilal Sever Architecture'),
('0e812ffb-6cc6-4496-bc59-81fe019d8074', 'PaketJet — P2P Freight and Cargo Marketplace', 'A mobile-first logistics marketplace where carriers publish routes and spare capacity while senders find suitable transport options and unlock contact access.', 'PaketJet'),
('29813d0f-49e0-40c7-a823-a1a5564a91e6', 'Sultan Olive — Multilingual Olive and Olive Oil B2B Platform', 'A multilingual B2B platform combining olive, olive oil and gourmet catalogues with private-label manufacturing content and DDP quotation workflows.', 'Sultan Olive'),
('b891489d-fecc-4798-9a40-e209927dde89', 'Woody and Friends — Multilingual Education and Digital Content Platform', 'An education platform bringing preschool English learning sets, a digital library, teacher academy, shop and blog together across ten languages.', 'Mina Publishing'),
('7341a763-f49e-4503-bb6b-404668613a45', 'Seyfibaba — Multi-Vendor E-Commerce Marketplace', 'A marketplace combining multi-vendor product catalogues, Iyzico sub-merchant payments, seller onboarding and AI-assisted product content.', 'Seyfibaba'),
('f6eec79b-8392-4452-a81c-acd881f71bab', 'Karbonkompozit — GRP and Carbon Fibre B2B Catalogue Platform', 'A multilingual B2B platform combining composite product catalogues, industrial solutions, technical product information and project-based quotation workflows.', 'MOE Karbonkompozit');

INSERT INTO projects_i18n (
  id, project_id, locale, title, slug, summary, content,
  featured_image_alt, meta_title, meta_description, created_at, updated_at
)
SELECT
  UUID(), src.project_id, 'en', src.title, tr.slug, src.summary, JSON_OBJECT(),
  src.title, src.title, src.summary, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_projects_en src
JOIN projects_i18n tr ON tr.project_id = src.project_id AND tr.locale = 'tr'
LEFT JOIN projects_i18n existing ON existing.project_id = src.project_id AND existing.locale = 'en'
WHERE existing.id IS NULL;

UPDATE projects_i18n pi
JOIN tmp_projects_en src ON src.project_id = pi.project_id
JOIN projects p ON p.id = pi.project_id
SET
  pi.title = src.title,
  pi.summary = src.summary,
  pi.content = JSON_OBJECT(
    'html', CONCAT(
      '<p>', src.summary, '</p>',
      '<h2>Project scope</h2>',
      '<p>The platform was designed around real operational requirements and delivered as a production-ready system. Its architecture, interfaces and workflows were tailored to the product and business context.</p>',
      '<h2>Implementation</h2>',
      '<p>The work covered solution design, full-stack development, responsive interfaces, data flows, deployment and production validation. The result is a maintainable platform that can evolve with new operational requirements.</p>'
    ),
    'description', src.summary,
    'localized_category', CASE p.category
      WHEN 'seo-geo' THEN 'SEO, GEO & Analytics'
      WHEN 'data-automation' THEN 'Data, Automation & AI'
      WHEN 'custom-software' THEN 'Custom Software & ERP'
      WHEN 'web-ecommerce' THEN 'Web & E-Commerce'
      WHEN 'SaaS / GEO ve SEO Analizi' THEN 'SaaS / GEO & SEO Analytics'
      WHEN 'Medya Platformu / SEO' THEN 'Media Platform / SEO'
      WHEN 'Kurumsal Web / Tarım' THEN 'Corporate Web / Agriculture'
      WHEN 'Kurumsal Web / İnşaat' THEN 'Corporate Web / Construction'
      WHEN 'E-Ticaret / Marketplace' THEN 'E-Commerce / Marketplace'
      WHEN 'E-Ticaret / Pazaryeri' THEN 'E-Commerce / Marketplace'
      WHEN 'Pazaryeri / Yerel Ilan' THEN 'Marketplace / Local Classifieds'
      WHEN 'B2B / Endüstriyel Platform' THEN 'B2B / Industrial Platform'
      WHEN 'Restoran Web Sitesi / QR Menu' THEN 'Restaurant Website / QR Menu'
      WHEN 'Hizmet Platformu / Apartman Yonetimi' THEN 'Service Platform / Property Management'
      WHEN 'SaaS / Yönetim Yazılımı' THEN 'SaaS / Management Software'
      WHEN 'SaaS / Pazarlama Teknolojisi' THEN 'SaaS / Marketing Technology'
      WHEN 'Kurumsal Web / Otomotiv' THEN 'Corporate Web / Automotive'
      WHEN 'SaaS / Tarim Verisi' THEN 'SaaS / Agricultural Data'
      WHEN 'B2B / Savunma Sanayii' THEN 'B2B / Defence Industry'
      WHEN 'B2B / Gida ve Ingredient' THEN 'B2B / Food & Ingredients'
      WHEN 'B2B / Endustriyel Urunler' THEN 'B2B / Industrial Products'
      WHEN 'Kurumsal Web / Mimarlik' THEN 'Corporate Web / Architecture'
      WHEN 'Kurumsal Web / Satis Platformu' THEN 'Corporate Web / Sales Platform'
      WHEN 'Lojistik / Marketplace' THEN 'Logistics / Marketplace'
      WHEN 'B2B / Gida Ihracati' THEN 'B2B / Food Export'
      WHEN 'Egitim Teknolojisi' THEN 'Education Technology'
      WHEN 'B2B / Endustriyel Uretim' THEN 'B2B / Industrial Manufacturing'
      ELSE p.category
    END,
    'localized_client_name', src.client_name,
    'localized_completion_time', '',
    'key_features', JSON_ARRAY(
      'Workflow designed for the project’s real operating model',
      'Responsive, production-ready user experience',
      'Maintainable architecture for ongoing development'
    ),
    'technologies_used', IF(JSON_VALID(p.techs), CAST(p.techs AS JSON), JSON_ARRAY()),
    'design_highlights', JSON_ARRAY(
      'Clear information hierarchy',
      'Responsive interface across desktop and mobile'
    )
  ),
  pi.featured_image_alt = CONCAT(src.title, ' interface and project preview'),
  pi.meta_title = LEFT(CONCAT(
    src.title,
    IF(DATABASE() = 'gzlteknoloji_v2', ' | GZL Teknoloji', ' | Guezel Web Design')
  ), 255),
  pi.meta_description = LEFT(src.summary, 255),
  pi.updated_at = CURRENT_TIMESTAMP(3)
WHERE pi.locale = 'en';

UPDATE site_settings
SET value = JSON_SET(
  value,
  '$.work.badge', 'Project Portfolio',
  '$.work.updating', 'Updating...',
  '$.work.empty_text', 'No projects are available yet.',
  '$.work.empty_title', 'No projects found',
  '$.work.label_tools', 'Tools',
  '$.work.label_client', 'Client',
  '$.work.loading_title', 'Loading...',
  '$.work.label_completion_time', 'Project status',
  '$.detail.loading', 'Loading...',
  '$.detail.not_found', 'Not found',
  '$.detail.label_client', 'Client',
  '$.detail.slug_missing', 'Project address is missing',
  '$.detail.label_complete', 'Completed',
  '$.detail.label_services', 'Services'
), updated_at = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_project' AND locale = 'en' AND JSON_VALID(value);

DROP TEMPORARY TABLE tmp_projects_en;
COMMIT;
