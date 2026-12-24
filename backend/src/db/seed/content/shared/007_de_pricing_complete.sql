-- Deterministic German pricing copy for every active shared plan.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_pricing_de;
CREATE TEMPORARY TABLE tmp_pricing_de (
  plan_id CHAR(36) PRIMARY KEY,
  badge VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  features LONGTEXT NOT NULL,
  cta_label VARCHAR(100) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_pricing_de VALUES
('20000000-0000-4000-8000-000000000001', 'E-Commerce-Paket', 'E-Commerce Starter', 'Schneller Onlineshop mit Katalog, Warenkorb und Basis-Verwaltung. Der angezeigte Preis ist die einmalige Einrichtungsgebühr.', '["Einrichtung: 10.000 ₺ (einmalig)","Monatliche Betreuung: 1.500 ₺","Produktkatalog","Warenkorb","Basis-Verwaltung","SEO-fähige Seiten"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000002', 'E-Commerce-Paket', 'E-Commerce Professional', 'Für Unternehmen, die Varianten, Gutscheine, einen mehrsprachigen Shop und Berichte benötigen. Der angezeigte Preis ist die einmalige Einrichtungsgebühr.', '["Einrichtung: 30.000 ₺ (einmalig)","Monatliche Betreuung: 2.500 ₺","Produktvarianten","Gutscheine und Kampagnen","Mehrsprachiger Shop","Bestellberichte"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000003', 'E-Commerce-Paket', 'E-Commerce Enterprise', 'Für mehrere Standorte, Integrationen und individuelle E-Commerce-Abläufe. Der angezeigte Preis ist die einmalige Einrichtungsgebühr.', '["Einrichtung: 50.000 ₺ (einmalig)","Monatliche Betreuung: 4.000 ₺","Unterstützung mehrerer Standorte","Vorbereitung für ERP-/CRM-Integration","Erweiterte Berichte","Individuelle Abläufe","Priorisierter Support"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000004', 'Social Media', 'Social Media Starter', 'Regelmäßige Inhaltsplanung und Veröffentlichungsbetreuung für eine Marke. Der angezeigte Preis ist die monatliche Managementgebühr.', '["Monatliches Management: 4.500 ₺","Panel-Einrichtung: 15.000 ₺ (einmalig)","Monatlicher Redaktionskalender","Basisplanung für Grafik und Text","Fokus auf Instagram und Facebook","Monatlicher Bericht"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000005', 'Social Media', 'Social Media Wachstum', 'Wachstumspaket für kanalübergreifende Veröffentlichung, Analyse und Werbevorbereitung. Der angezeigte Preis ist die monatliche Managementgebühr.', '["Monatliches Management: 7.500 ₺","Panel-Einrichtung: 25.000 ₺ (einmalig)","Kanalübergreifende Planung","KI-gestützte Inhaltsentwürfe","Leistungsanalyse","Vorbereitung von Werbekampagnen"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000006', 'Social Media', 'Social Media Pro', 'Professioneller Plan für Abläufe mit mehreren Marken und Automatisierung. Der angezeigte Preis ist die monatliche Managementgebühr.', '["Monatliches Management: 12.500 ₺","Panel-Einrichtung: 45.000 ₺ (einmalig)","Verwaltung mehrerer Marken","Rollenbasierte Abläufe","Vorbereitung für GA4-/Ads-Integration","Automatisierungspanel"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000007', 'Betreuung', 'Basis-Wartung', 'Sicherheits-, Backup- und Fehlerbehebungsunterstützung für produktive Websites. Der angezeigte Preis ist die monatliche Gebühr.', '["Monatlich: 1.500 ₺","Monatliche technische Prüfung","Backup- und Update-Kontrolle","Kleine Inhaltskorrekturen","E-Mail-Support"]', 'Details ansehen'),
('20000000-0000-4000-8000-000000000008', 'Betreuung', 'Pro-Wartung', 'Aktive Weiterentwicklung, Performance-Überwachung und priorisierter Support. Der angezeigte Preis ist die monatliche Gebühr.', '["Monatlich: 3.500 ₺","4 Entwicklungsstunden pro Monat","Performance-Überwachung","Priorisierter Support","Technische SEO-/GEO-Kontrolle"]', 'Details ansehen');

INSERT INTO pricing_plans_i18n (
  id, plan_id, locale, badge, title, description, features,
  cta_label, cta_href, created_at, updated_at
)
SELECT UUID(), src.plan_id, 'de', src.badge, src.title, src.description,
  src.features, src.cta_label, plan.cta_href, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_pricing_de src
JOIN pricing_plans plan ON plan.id = src.plan_id
LEFT JOIN pricing_plans_i18n existing ON existing.plan_id = src.plan_id AND existing.locale = 'de'
WHERE existing.id IS NULL;

UPDATE pricing_plans_i18n de
JOIN tmp_pricing_de src ON src.plan_id = de.plan_id
SET de.badge = src.badge,
    de.title = src.title,
    de.description = src.description,
    de.features = src.features,
    de.cta_label = src.cta_label,
    de.updated_at = CURRENT_TIMESTAMP(3)
WHERE de.locale = 'de';

DROP TEMPORARY TABLE tmp_pricing_de;
COMMIT;

