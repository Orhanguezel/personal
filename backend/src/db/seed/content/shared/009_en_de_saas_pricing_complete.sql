-- Complete EN/DE SaaS pricing translations; runtime remains DB-backed.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_saas_pricing_i18n;
CREATE TEMPORARY TABLE tmp_saas_pricing_i18n (
  plan_id CHAR(36) NOT NULL,
  locale VARCHAR(10) NOT NULL,
  badge VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  features LONGTEXT NOT NULL,
  cta_label VARCHAR(100) NOT NULL,
  PRIMARY KEY (plan_id, locale)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_saas_pricing_i18n VALUES
('91400000-0000-4000-8000-000000000001', 'en', 'SaaS', 'Social Media Platform — Starter', 'Starter plan for the social media management platform.', '["2 social media accounts","150 posts per month","300 AI credits","2 users"]', 'Open platform'),
('91400000-0000-4000-8000-000000000001', 'de', 'SaaS', 'Social-Media-Plattform – Starter', 'Einstiegsplan für die Social-Media-Management-Plattform.', '["2 Social-Media-Konten","150 Beiträge pro Monat","300 KI-Credits","2 Benutzer"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000002', 'en', 'SaaS', 'Social Media Platform — Professional', 'Professional social media plan for active teams.', '["5 social media accounts","600 posts per month","1,500 AI credits","5 users"]', 'Open platform'),
('91400000-0000-4000-8000-000000000002', 'de', 'SaaS', 'Social-Media-Plattform – Professional', 'Professioneller Social-Media-Plan für aktive Teams.', '["5 Social-Media-Konten","600 Beiträge pro Monat","1.500 KI-Credits","5 Benutzer"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000003', 'en', 'SaaS', 'Social Media Platform — Agency', 'For multi-brand teams and agencies.', '["15 social media accounts","Unlimited posts","5,000 AI credits","15 users"]', 'Open platform'),
('91400000-0000-4000-8000-000000000003', 'de', 'SaaS', 'Social-Media-Plattform – Agentur', 'Für Teams mit mehreren Marken und Agenturen.', '["15 Social-Media-Konten","Unbegrenzte Beiträge","5.000 KI-Credits","15 Benutzer"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000004', 'en', 'SaaS', 'Export Radar — Standard', 'For companies starting regular export-customer research.', '["250-company quota","1,000 credits","2 users"]', 'Open platform'),
('91400000-0000-4000-8000-000000000004', 'de', 'SaaS', 'Exportradar – Standard', 'Für Unternehmen, die regelmäßig internationale Kunden recherchieren.', '["Kontingent für 250 Unternehmen","1.000 Credits","2 Benutzer"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000005', 'en', 'SaaS', 'Export Radar — Professional', 'For active export and sales teams.', '["1,000-company quota","5,000 credits","5 users"]', 'Open platform'),
('91400000-0000-4000-8000-000000000005', 'de', 'SaaS', 'Exportradar – Professional', 'Für aktive Export- und Vertriebsteams.', '["Kontingent für 1.000 Unternehmen","5.000 Credits","5 Benutzer"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000006', 'en', 'SaaS', 'Export Radar — Enterprise', 'For high-capacity research and team use.', '["5,000-company quota","25,000 credits","Team access"]', 'Open platform'),
('91400000-0000-4000-8000-000000000006', 'de', 'SaaS', 'Exportradar – Enterprise', 'Für umfangreiche Recherche und die Nutzung im Team.', '["Kontingent für 5.000 Unternehmen","25.000 Credits","Teamzugang"]', 'Plattform öffnen'),
('91400000-0000-4000-8000-000000000007', 'en', 'SaaS', 'GeoSerra — Basic', 'Essential GEO and SEO analysis.', '["One website analysis","GEO and SEO score","PDF report"]', 'Open GeoSerra'),
('91400000-0000-4000-8000-000000000007', 'de', 'SaaS', 'GeoSerra – Basic', 'Grundlegende GEO- und SEO-Analyse.', '["Analyse einer Website","GEO- und SEO-Score","PDF-Bericht"]', 'GeoSerra öffnen'),
('91400000-0000-4000-8000-000000000008', 'en', 'SaaS', 'GeoSerra — Standard', 'More comprehensive visibility and technical analysis.', '["Basic plan features","Advanced analysis","Prioritised action list"]', 'Open GeoSerra'),
('91400000-0000-4000-8000-000000000008', 'de', 'SaaS', 'GeoSerra – Standard', 'Umfassendere Sichtbarkeits- und Technikanalyse.', '["Funktionen des Basic-Plans","Erweiterte Analyse","Priorisierte Maßnahmenliste"]', 'GeoSerra öffnen'),
('91400000-0000-4000-8000-000000000009', 'en', 'SaaS', 'GeoSerra — Premium', 'Competitor analysis and advanced reporting.', '["Standard plan features","Competitor analysis","llms.txt generation","Re-analysis"]', 'Open GeoSerra'),
('91400000-0000-4000-8000-000000000009', 'de', 'SaaS', 'GeoSerra – Premium', 'Wettbewerbsanalyse und erweiterte Berichte.', '["Funktionen des Standard-Plans","Wettbewerbsanalyse","llms.txt-Erstellung","Erneute Analyse"]', 'GeoSerra öffnen'),
('91400000-0000-4000-8000-000000000010', 'en', 'SaaS', 'Amozon — Scraping Panel', 'Starter setup for Amazon product research.', '["One website or category","Product-detail collection","ASIN deduplication","Results dashboard"]', 'Request a quote'),
('91400000-0000-4000-8000-000000000010', 'de', 'SaaS', 'Amozon – Datenerfassungspanel', 'Einstiegslösung für die Amazon-Produktrecherche.', '["Eine Website oder Kategorie","Erfassung von Produktdetails","ASIN-Deduplizierung","Ergebnis-Dashboard"]', 'Angebot anfragen'),
('91400000-0000-4000-8000-000000000011', 'en', 'SaaS', 'Amozon — Scoring System', 'Price history and explainable decision support.', '["Scraping Panel features","Price history","Risk and opportunity score","AI decision explanation"]', 'Request a quote'),
('91400000-0000-4000-8000-000000000011', 'de', 'SaaS', 'Amozon – Bewertungssystem', 'Preisverlauf und nachvollziehbare Entscheidungsunterstützung.', '["Funktionen des Datenerfassungspanels","Preisverlauf","Risiko- und Chancenbewertung","KI-gestützte Entscheidungserklärung"]', 'Angebot anfragen'),
('91400000-0000-4000-8000-000000000012', 'en', 'SaaS', 'Amozon — Full Decision Radar', 'Multidimensional commercial decisions and alerting.', '["Scoring System features","Five-dimensional decision score","Thesis and deterioration alerts","Advanced reporting"]', 'Request a quote'),
('91400000-0000-4000-8000-000000000012', 'de', 'SaaS', 'Amozon – Vollständiger Entscheidungsradar', 'Mehrdimensionale Handelsentscheidungen und Warnungen.', '["Funktionen des Bewertungssystems","Fünfdimensionaler Entscheidungsscore","These- und Verschlechterungswarnungen","Erweiterte Berichte"]', 'Angebot anfragen');

INSERT INTO pricing_plans_i18n (
  id, plan_id, locale, badge, title, description, features,
  cta_label, cta_href, created_at, updated_at
)
SELECT UUID(), src.plan_id, src.locale, src.badge, src.title, src.description,
  src.features, src.cta_label, plan.cta_href, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_saas_pricing_i18n src
JOIN pricing_plans plan ON plan.id = src.plan_id
LEFT JOIN pricing_plans_i18n existing
  ON existing.plan_id = src.plan_id AND existing.locale = src.locale
WHERE existing.id IS NULL;

UPDATE pricing_plans_i18n target
JOIN tmp_saas_pricing_i18n src
  ON src.plan_id = target.plan_id AND src.locale = target.locale
SET target.badge = src.badge,
    target.title = src.title,
    target.description = src.description,
    target.features = src.features,
    target.cta_label = src.cta_label,
    target.updated_at = CURRENT_TIMESTAMP(3);

DROP TEMPORARY TABLE tmp_saas_pricing_i18n;
COMMIT;

