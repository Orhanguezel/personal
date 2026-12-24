SET NAMES utf8mb4;

-- Tek kanonik menu yolu; frontend hedef dile gore gorunen segmenti uretir.
UPDATE menu_items_i18n SET url = '/services' WHERE menu_item_id = '90000200-0000-4000-8000-000000000001';
UPDATE menu_items_i18n SET url = '/pricing'  WHERE menu_item_id = '90000200-0000-4000-8000-000000000002';
UPDATE menu_items_i18n SET url = '/products' WHERE menu_item_id = '90000200-0000-4000-8000-000000000003';
UPDATE menu_items_i18n SET url = '/work'     WHERE menu_item_id = '90000200-0000-4000-8000-000000000004';
UPDATE menu_items_i18n SET url = '/blog'     WHERE menu_item_id = '90000200-0000-4000-8000-000000000005';
UPDATE menu_items_i18n SET url = '/corporate/hakkimizda' WHERE menu_item_id = '90000200-0000-4000-8000-000000000006' AND locale = 'tr';
UPDATE menu_items_i18n SET url = '/corporate/about-us'   WHERE menu_item_id = '90000200-0000-4000-8000-000000000006' AND locale = 'en';

INSERT INTO menu_items_i18n (id, menu_item_id, locale, title, url) VALUES
  ('91500230-0000-4000-8000-000000000001', '90000200-0000-4000-8000-000000000001', 'de', 'Leistungen', '/services'),
  ('91500230-0000-4000-8000-000000000002', '90000200-0000-4000-8000-000000000002', 'de', 'Preise', '/pricing'),
  ('91500230-0000-4000-8000-000000000003', '90000200-0000-4000-8000-000000000003', 'de', 'Produkte', '/products'),
  ('91500230-0000-4000-8000-000000000004', '90000200-0000-4000-8000-000000000004', 'de', 'Projekte', '/work'),
  ('91500230-0000-4000-8000-000000000005', '90000200-0000-4000-8000-000000000005', 'de', 'Blog', '/blog'),
  ('91500230-0000-4000-8000-000000000006', '90000200-0000-4000-8000-000000000006', 'de', 'Über uns', '/corporate/ueber-uns')
ON DUPLICATE KEY UPDATE title = VALUES(title), url = VALUES(url);

INSERT INTO site_settings (id, `key`, locale, value) VALUES
  ('91500000-0000-4000-8000-000000000001', 'socials', '*',
   '{"x":"","github":"https://github.com/Orhanguezel","facebook":"","linkedin":"https://www.linkedin.com/in/orhan-g%C3%BCzel-53b47b11a","instagram":""}')
ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = CURRENT_TIMESTAMP(3);

-- Almanca kurumsal sayfa; Turkce fallback ve bozuk /hakkimizda slugini kaldirir.
INSERT INTO custom_pages_i18n
  (id, page_id, locale, title, slug, content, summary, meta_title, meta_description)
VALUES
  (
    '91500300-0000-4000-8000-000000000001',
    '8478ea33-66fd-5f08-912c-1aff9da9eb06',
    'de',
    'Über uns',
    'ueber-uns',
    '<p><strong>GZL Technologie</strong> ist ein Software- und Digitalberatungsunternehmen mit Sitz in Gemlik/Bursa, Türkei. Wir entwickeln individuelle Software, Unternehmenswebsites, E-Commerce-Systeme, Prozessautomatisierungen sowie KI-, GEO- und SEO-Lösungen.</p><h2>Ingenieurdisziplin in der Softwareentwicklung</h2><p>Unser Gründer <strong>Orhan Güzel</strong> war vor seinem Wechsel in die Softwareentwicklung 15 Jahre als Ingenieur im öffentlichen Dienst tätig. Diese Erfahrung prägt unsere Arbeitsweise: klarer Umfang, schriftliche Abnahmekriterien und messbare Ergebnisse.</p><h2>Nachweisbare Projekterfahrung</h2><p>Unser Bestand umfasst mehr als 100 eigene und kundenspezifische Softwareprojekte. Über 30 Systeme sind durch produktive Deployments und Live-Betrieb belegt. Im <a href="https://github.com/Orhanguezel">GitHub-Konto von Orhan Güzel</a> befinden sich mehr als 100 öffentliche und private Repositories.</p><h2>Unsere Leistungen</h2><ul><li><strong>Websites und E-Commerce:</strong> schnelle, mehrsprachige und suchmaschinenfreundliche Plattformen.</li><li><strong>Individuelle Software:</strong> ERP, CRM, Kundenportale und operative Anwendungen.</li><li><strong>Automatisierung:</strong> API-Integrationen, Datenverarbeitung, Bots und wiederkehrende Geschäftsprozesse.</li><li><strong>KI, GEO und SEO:</strong> technische Sichtbarkeit in Suchmaschinen und KI-Antwortsystemen.</li></ul><h2>Unternehmensangaben</h2><ul><li><strong>Firma:</strong> GZL Danışmanlık Hizmetleri ve Teknoloji Ltd. Şti.</li><li><strong>Sitz:</strong> Gemlik/Bursa, Türkei</li><li><strong>E-Mail:</strong> info@gzlteknoloji.com</li></ul>',
    'GZL Technologie — Softwareentwicklung und Digitalberatung aus Gemlik/Bursa mit mehr als 100 Softwareprojekten.',
    'Über GZL Technologie | Software und digitale Lösungen',
    'GZL Technologie entwickelt individuelle Software, E-Commerce, ERP, CRM, Automatisierung sowie GEO- und SEO-Lösungen.'
  )
ON DUPLICATE KEY UPDATE
  title = VALUES(title), slug = VALUES(slug), content = VALUES(content),
  summary = VALUES(summary), meta_title = VALUES(meta_title),
  meta_description = VALUES(meta_description), updated_at = CURRENT_TIMESTAMP(3);
