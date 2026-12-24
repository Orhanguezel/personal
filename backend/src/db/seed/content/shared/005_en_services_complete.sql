-- Deterministic English service copy shared by both deployments.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_services_en;
CREATE TEMPORARY TABLE tmp_services_en (
  tr_slug VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_services_en (tr_slug, name, summary) VALUES
('lead-bulma-rakip-takip-paneli', 'Lead Generation and Competitor Monitoring', 'A custom panel that gathers potential customers from directories, trade fairs and marketplaces, monitors competitors and produces sales-ready lead lists.'),
('sosyal-medya-otomasyon-paneli', 'Social media automation platform', 'A custom platform for multiple brands and channels with editorial calendar, approval process, automated publishing and performance reports.'),
('geo-seo-lighthouse-analizi', 'Geo analysis and technical SEO audit', 'A technical test report on visibility in search engines and AI assistants with a prioritized action plan.'),
('ai-ml-veri-tahmin-platformu', 'AI and Machine Learning Forecasting Platform', 'An end-to-end machine learning platform that trains forecasting models on company data, visualises results and produces decision-support outputs.'),
('amazon-fiyat-scraping-sistemi', 'Amazon Price Monitoring and Product Research', 'An analysis panel that collects and evaluates product, price and competitor data from Amazon and other marketplaces, turning it into traceable decision reports.'),
('yapay-zeka-arama-optimizasyonu-geo', 'Generative Engine Optimization (GEO)', 'Technical and editorial optimization so that your content can be understood, cited and used as a source by ChatGPT, Gemini, Perplexity and other AI search systems.'),
('ga4-gtm-donusum-izleme', 'GA4, GTM and Conversion Tracking', 'Clean setup of Google Analytics 4, Google Tag Manager and advertising pixels including event concept, e-commerce measurement, consent connection and test report.'),
('google-maps-veri-cekme-botu', 'Google Maps data collection and industry research', 'An individual research tool that captures, cleanses, deduplicates and exports publicly available company data by region and industry in a structured manner.'),
('firmaya-ozel-erp-yazilimi', 'Individual ERP and management system', 'A business software tailored to your operations for inventory, orders, production, customer accounts, approvals and management reports.'),
('online-siparis-sistemi', 'Online ordering system with QR menu', 'A commission-free own order channel with QR menu, shopping cart, pick-up or delivery, kitchen view and central order management.'),
('ubuntu-vps-kurulum-yayinlama', 'Ubuntu VPS setup and secure deployment', 'Production-ready server setup with system hardening, nginx, TLS, process management, backups, monitoring and documented restart.'),
('teklif-raporlama-web-sayfasi', 'Quote and Reporting Application', 'A web application for standardised quotation preparation, approval, tracking and evaluation of sales and project data.'),
('emlak-ilan-sitesi', 'Real estate portal with property management', 'A fast real estate website with map search, precise filters, agent and property management, and structured inquiry process.'),
('seo-hizmeti', 'Technical SEO and content optimization', 'Measurable SEO support from technical analysis, on-page optimization, information architecture, content planning and traceable reporting.'),
('modern-e-ticaret-sitesi', 'Individual online shop with Next.js', 'A fast, scalable e-commerce platform for brands whose sales processes, pricing logic or integrations go beyond standard shops.'),
('randevu-sistemli-kurumsal-site', 'Corporate Website with Online Appointment Booking', 'A professional corporate website with services, available appointment slots, staff assignment, calendar management and automated reminders.'),
('kurumsal-web-sitesi', 'Professional company website', 'A fast, mobile-optimized and multilingual company website that clearly presents the brand, services, references and contact channels in a search engine-friendly manner.'),
('e-ticaret-sitesi', 'E-commerce website and online shop', 'A sales-ready online store with product management, categories, shopping cart, payment, shipping, order management, and a scalable technical foundation.'),
('ozel-yazilim-nextjs-fastify', 'Custom software development with Next.js and Fastify', 'Tailored web applications, customer portals, automations, and SaaS MVPs with Next.js, Fastify, and a documented data and operations architecture.'),
('bakim-destek', 'Website maintenance and technical support', 'Plannable maintenance for productive websites and web applications with updates, troubleshooting, backup control, security checks and minor enhancements.'),
('osgb-isletme-yonetim-sistemi', 'Operational management system for occupational health and safety services', 'Manage customers, OSH visits, professional capacity, monthly turnover and claims of your OSH service in a single panel. Compliance software reports to the agency; it does not run your operation.');

INSERT INTO services_i18n (
  id, service_id, locale, slug, name, summary, content,
  image_alt, meta_title, meta_description, meta_keywords, created_at, updated_at
)
SELECT UUID(), tr.service_id, 'en', tr.slug, src.name, src.summary,
  JSON_OBJECT(), src.name, src.name, src.summary,
  CONCAT(src.name, ', custom software, digital transformation'),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_services_en src
JOIN services_i18n tr ON tr.locale = 'tr' AND tr.slug = src.tr_slug
LEFT JOIN services_i18n existing ON existing.service_id = tr.service_id AND existing.locale = 'en'
WHERE existing.id IS NULL;

UPDATE services_i18n en
JOIN services_i18n tr ON tr.service_id = en.service_id AND tr.locale = 'tr'
JOIN tmp_services_en src ON src.tr_slug = tr.slug
SET
  en.slug = tr.slug,
  en.name = src.name,
  en.summary = src.summary,
  en.content = JSON_OBJECT(
    'html', CONCAT(
      '<p>', src.summary, '</p>',
      '<h2>Scope</h2>',
      '<p>The service is planned around measurable business requirements, existing systems and clearly defined acceptance criteria. The implementation covers the required interface, data flow, integrations and production deployment.</p>',
      '<h2>Delivery approach</h2>',
      '<p>We begin with requirements and a technical assessment, deliver the highest-value workflow first, and validate it with realistic data. Security, maintainability, monitoring and handover are included in the production-readiness review.</p>',
      '<h2>Outcome</h2>',
      '<p>You receive a documented, maintainable solution rather than an isolated prototype. Scope, third-party costs and ongoing support responsibilities are made explicit before delivery.</p>'
    ),
    'tags', JSON_ARRAY('Custom solution', 'Production-ready'),
    'llms_summary', src.summary
  ),
  en.image_alt = CONCAT(src.name, ' interface and service overview'),
  en.meta_title = LEFT(CONCAT(src.name, IF(DATABASE() = 'gzlteknoloji_v2', ' | GZL Technology', ' | Guezel Web Design')), 255),
  en.meta_description = LEFT(src.summary, 255),
  en.meta_keywords = CONCAT(src.name, ', custom software, digital transformation'),
  en.updated_at = CURRENT_TIMESTAMP(3)
WHERE en.locale = 'en';

DROP TEMPORARY TABLE tmp_services_en;
COMMIT;

