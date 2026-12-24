-- German translations for GZL Technology legal and policy pages.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_gzl_legal_de;
CREATE TEMPORARY TABLE tmp_gzl_legal_de (
  page_id CHAR(36) PRIMARY KEY,
  slug VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  summary VARCHAR(1000) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_gzl_legal_de VALUES
('41000000-0000-4000-8000-000000000101', 'fernabsatzvertrag', 'Fernabsatzvertrag', '<p>Diese Seite beschreibt die wesentlichen Vertragsbedingungen für digital abgeschlossene Bestellungen, Leistungen, Zahlung, Lieferung und Widerruf. Maßgeblich sind die im Bestell- oder Angebotsprozess bestätigten Angaben.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Diese Seite beschreibt die wesentlichen Vertragsbedingungen für digital abgeschlossene Bestellungen, Leistungen, Zahlung, Lieferung und Widerruf. Maßgeblich sind die im Bestell- oder Angebotsprozess bestätigten Angaben.'),
('41000000-0000-4000-8000-000000000102', 'vorabinformationen', 'Vorabinformationen', '<p>Vor Vertragsschluss erhalten Kundinnen und Kunden Informationen zu Anbieter, Leistungsumfang, Gesamtpreis, Zahlung, Erfüllung, Widerruf und Kontaktmöglichkeiten.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Vor Vertragsschluss erhalten Kundinnen und Kunden Informationen zu Anbieter, Leistungsumfang, Gesamtpreis, Zahlung, Erfüllung, Widerruf und Kontaktmöglichkeiten.'),
('41000000-0000-4000-8000-000000000103', 'rueckgabe-und-lieferbedingungen', 'Rückgabe- und Lieferbedingungen', '<p>Lieferzeit, digitale Übergabe, Abnahme, Rückgabe- und Erstattungsbedingungen richten sich nach der Art der vereinbarten Leistung und den im Angebot dokumentierten Bedingungen.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Lieferzeit, digitale Übergabe, Abnahme, Rückgabe- und Erstattungsbedingungen richten sich nach der Art der vereinbarten Leistung und den im Angebot dokumentierten Bedingungen.'),
('41000000-0000-4000-8000-000000000104', 'einwilligung-elektronische-nachrichten', 'Einwilligung für elektronische Nachrichten', '<p>Werbliche elektronische Nachrichten werden nur im Rahmen der erteilten Einwilligung und der geltenden gesetzlichen Vorgaben versendet. Eine Einwilligung kann über den angegebenen Kontaktweg widerrufen werden.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Werbliche elektronische Nachrichten werden nur im Rahmen der erteilten Einwilligung und der geltenden gesetzlichen Vorgaben versendet. Eine Einwilligung kann über den angegebenen Kontaktweg widerrufen werden.'),
('47000000-0000-4000-8000-000000000001', 'datenschutz', 'Datenschutzerklärung', '<p>Diese Datenschutzerklärung erläutert, welche personenbezogenen Daten beim Besuch der Website und bei Kontakt-, Angebots- oder Vertragsprozessen verarbeitet werden, zu welchem Zweck dies erfolgt und welche Rechte betroffene Personen besitzen.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Diese Datenschutzerklärung erläutert, welche personenbezogenen Daten beim Besuch der Website und bei Kontakt-, Angebots- oder Vertragsprozessen verarbeitet werden, zu welchem Zweck dies erfolgt und welche Rechte betroffene Personen besitzen.'),
('47000000-0000-4000-8000-000000000002', 'nutzungsbedingungen', 'Nutzungsbedingungen', '<p>Die Website und ihre Inhalte dürfen im Rahmen der geltenden Gesetze genutzt werden. Rechte an Software, Texten, Marken und Medien verbleiben bei den jeweiligen Rechteinhabern, soweit nichts anderes schriftlich vereinbart wurde.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Die Website und ihre Inhalte dürfen im Rahmen der geltenden Gesetze genutzt werden. Rechte an Software, Texten, Marken und Medien verbleiben bei den jeweiligen Rechteinhabern, soweit nichts anderes schriftlich vereinbart wurde.'),
('47000000-0000-4000-8000-000000000003', 'cookie-richtlinie', 'Cookie-Richtlinie', '<p>Notwendige Cookies dienen dem sicheren Betrieb der Website. Analyse- oder Marketing-Technologien werden nur entsprechend der gewählten Einwilligung eingesetzt und können über die Cookie-Einstellungen geändert werden.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Notwendige Cookies dienen dem sicheren Betrieb der Website. Analyse- oder Marketing-Technologien werden nur entsprechend der gewählten Einwilligung eingesetzt und können über die Cookie-Einstellungen geändert werden.'),
('47000000-0000-4000-8000-000000000004', 'datenloeschung', 'Anleitung zur Datenlöschung', '<p>Anfragen auf Auskunft, Berichtigung oder Löschung personenbezogener Daten können über die veröffentlichten Kontaktdaten gestellt werden. Zur sicheren Zuordnung kann ein Identitätsnachweis erforderlich sein.</p><h2>Kontakt und Rechte</h2><p>Für Fragen oder die Ausübung gesetzlicher Rechte nutzen Sie bitte die auf der Kontaktseite veröffentlichten Kontaktdaten. Gesetzliche Aufbewahrungs-, Nachweis- und Zuständigkeitsregeln bleiben unberührt.</p>', 'Anfragen auf Auskunft, Berichtigung oder Löschung personenbezogener Daten können über die veröffentlichten Kontaktdaten gestellt werden. Zur sicheren Zuordnung kann ein Identitätsnachweis erforderlich sein.');

INSERT INTO custom_pages_i18n (
  id, page_id, locale, title, slug, category, content, summary, excerpt,
  featured_image_alt, meta_title, meta_description, tags, created_at, updated_at
)
SELECT UUID(), src.page_id, 'de', src.title, src.slug, 'Rechtliches', src.content,
  src.summary, src.summary, src.title, src.title, LEFT(src.summary, 500),
  'Rechtliches, Datenschutz, GZL Technologie', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_gzl_legal_de src
JOIN custom_pages page ON page.id = src.page_id AND page.module_key = 'legal'
LEFT JOIN custom_pages_i18n existing ON existing.page_id = src.page_id AND existing.locale = 'de'
WHERE existing.id IS NULL;

UPDATE custom_pages_i18n de
JOIN tmp_gzl_legal_de src ON src.page_id = de.page_id
SET de.title = src.title,
    de.slug = src.slug,
    de.category = 'Rechtliches',
    de.content = src.content,
    de.summary = src.summary,
    de.excerpt = src.summary,
    de.featured_image_alt = src.title,
    de.meta_title = src.title,
    de.meta_description = LEFT(src.summary, 500),
    de.tags = 'Rechtliches, Datenschutz, GZL Technologie',
    de.updated_at = CURRENT_TIMESTAMP(3)
WHERE de.locale = 'de';

DROP TEMPORARY TABLE tmp_gzl_legal_de;
COMMIT;

