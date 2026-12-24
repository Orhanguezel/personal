-- Complete German public UI settings for GZL Technology.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

INSERT INTO site_settings (id, `key`, locale, value, created_at, updated_at)
VALUES
(
  '91700000-0000-4000-8000-000000000001',
  'page_pricing',
  'de',
  JSON_OBJECT(
    'badge', 'Pakete und Preise',
    'title_html', 'Flexible Pakete für <span class="text-300">unterschiedliche Anforderungen</span>',
    'intro_html', 'Transparente Einstiegspakete für Websites, Weiterentwicklung, laufende Wartung und SaaS-Produkte.',
    'loading', 'Wird geladen...',
    'error', 'Pakete oder häufig gestellte Fragen konnten nicht geladen werden.',
    'empty', 'Derzeit sind keine Pakete verfügbar.',
    'cta_default_label', 'Angebot anfragen',
    'faq_title', 'Häufig gestellte Fragen',
    'faq_empty', 'Derzeit sind keine häufig gestellten Fragen verfügbar.',
    'faq_error', 'Die häufig gestellten Fragen konnten nicht geladen werden.'
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
),
(
  '91700000-0000-4000-8000-000000000006',
  'page_pricing',
  'en',
  JSON_OBJECT(
    'badge', 'Packages and Pricing',
    'title_html', 'Flexible packages for <span class="text-300">different requirements</span>',
    'intro_html', 'Transparent starting packages for websites, ongoing development, maintenance and SaaS products.',
    'loading', 'Loading...',
    'error', 'Packages or frequently asked questions could not be loaded.',
    'empty', 'No packages are currently available.',
    'cta_default_label', 'Request a quote',
    'faq_title', 'Frequently Asked Questions',
    'faq_empty', 'No frequently asked questions are currently available.',
    'faq_error', 'The frequently asked questions could not be loaded.'
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
),
(
  '91700000-0000-4000-8000-000000000002',
  'ui_portfolio_page',
  'de',
  JSON_OBJECT(
    'eyebrow', 'Portfolio',
    'title', 'Produktive Plattformen, belastbare Referenzen und ausgewählte Arbeiten.',
    'lead', 'Entdecken Sie abgeschlossene Projekte, eingesetzte Technologien und digitale Lösungen aus dem Produktivbetrieb.',
    'empty', 'Derzeit sind keine Portfolioeinträge veröffentlicht.'
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
),
(
  '91700000-0000-4000-8000-000000000003',
  'ui_market_link',
  'de',
  JSON_OBJECT(
    'label', 'Unsere Webentwicklungsarbeit in Deutschland und der EU wird über guezelwebdesign.de als eigenständige rechtliche Einheit durchgeführt.',
    'url', 'https://guezelwebdesign.de'
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
),
(
  '91700000-0000-4000-8000-000000000004',
  'seo_pages',
  'de',
  JSON_OBJECT(
    'home', JSON_OBJECT('title', 'Individuelle Software, Websites und GEO/SEO | GZL Technologie', 'description', 'GZL Technologie entwickelt individuelle Software, Unternehmenswebsites, E-Commerce-Lösungen, Automatisierungen und GEO-/SEO-Strategien.'),
    'services', JSON_OBJECT('title', 'Software- und Digitalleistungen | GZL Technologie', 'description', 'Unternehmenswebsites, individuelle Software, Prozessautomatisierung, KI-Integration und GEO-/SEO-Leistungen mit klarem Umfang.'),
    'pricing', JSON_OBJECT('title', 'E-Commerce-, SaaS- und Betreuungspakete | GZL Technologie', 'description', 'Transparente Pakete für E-Commerce, Social Media, SaaS-Produkte, Wartung und individuelle digitale Lösungen.'),
    'products', JSON_OBJECT('title', 'SaaS-Produkte für Daten und Automatisierung | GZL Technologie', 'description', 'Entdecken Sie GeoSerra, Exportradar, Social-Media-Automatisierung und weitere datenbasierte SaaS-Produkte.'),
    'portfolio', JSON_OBJECT('title', 'Portfolio und Erfahrung aus über 100 Projekten | GZL Technologie', 'description', 'Ausgewählte produktive Systeme und Fallstudien aus einem verifizierten Projektbestand von über 100 Softwareprojekten.'),
    'about', JSON_OBJECT('title', 'Über GZL Technologie | Softwareunternehmen Bursa', 'description', 'Unternehmensgeschichte, Gründer, Projekterfahrung, Arbeitsweise und nachprüfbare Softwarekompetenz von GZL Technologie.'),
    'quote', JSON_OBJECT('title', 'Kostenloses Angebot anfragen | GZL Technologie', 'description', 'Beschreiben Sie Ihr Website-, E-Commerce-, Software- oder GEO-/SEO-Projekt und erhalten Sie ein klares Angebot.'),
    'faqs', JSON_OBJECT('title', 'Häufig gestellte Fragen | GZL Technologie', 'description', 'Klare Antworten zu Preisen, Lieferzeiten, Änderungen, Support und unserem Projektablauf.'),
    'blog', JSON_OBJECT('title', 'Blog zu GEO, SEO und Software | GZL Technologie', 'description', 'Praxisnahe Leitfäden zu GEO, SEO, E-Commerce, Automatisierung und KI aus eigener Projekterfahrung.'),
    'contact', JSON_OBJECT('title', 'Kontakt | GZL Technologie', 'description', 'Kontaktieren Sie GZL Technologie für individuelle Software, Websites, Automatisierung und GEO-/SEO-Projekte.')
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
),
(
  '91700000-0000-4000-8000-000000000005',
  'ui_about_page',
  'de',
  JSON_OBJECT(
    'title', 'Über GZL Technologie',
    'intro', 'GZL Technologie ist ein Software- und Digitalberatungsunternehmen mit Sitz in Gemlik/Bursa. Wir entwickeln individuelle Software, Unternehmenswebsites, E-Commerce-Systeme, Prozessautomatisierungen, KI-Integrationen und GEO-/SEO-Lösungen.',
    'sections', JSON_ARRAY(
      JSON_OBJECT(
        'title', 'Von der Ingenieurarbeit zur Softwareentwicklung',
        'paragraphs', JSON_ARRAY(
          'Gründer Orhan Güzel war vor dem Wechsel in die Softwareentwicklung 15 Jahre als Ingenieur im öffentlichen Dienst tätig. Projektdisziplin, spezifikationsorientiertes Arbeiten und Prozessmanagement prägen heute jedes Softwareprojekt.',
          'Nach dem DCI-Programm für Webentwicklung im Jahr 2025 entstanden produktive Systeme für den türkischen und deutschen Markt. Beschriebene Leistungen beruhen auf selbst entwickelten, bereitgestellten und betriebenen Anwendungen.'
        ),
        'items', JSON_ARRAY()
      ),
      JSON_OBJECT(
        'title', 'Nachprüfbare Projekterfahrung',
        'paragraphs', JSON_ARRAY(
          'Der Projektbestand umfasst über 100 kanonische Softwareprojekte und mehr als 100 eigene GitHub-Repositories. Aus Gründen der Vertraulichkeit werden öffentlich nur freigegebene Referenzen gezeigt.'
        ),
        'items', JSON_ARRAY(
          'Produktive E-Commerce- und B2B-Plattformen',
          'SaaS-Produkte für GEO, Datenanalyse und Automatisierung',
          'ERP-, CRM- und Betriebsmanagementsysteme',
          'Mehrsprachige Unternehmens- und Katalogwebsites'
        )
      ),
      JSON_OBJECT(
        'title', 'Arbeitsweise',
        'paragraphs', JSON_ARRAY(),
        'items', JSON_ARRAY(
          'Schriftlich definierter Umfang, Lieferzeit und Abnahmekriterien',
          'Deployment und Validierung im Produktivbetrieb',
          'Messbare Performance-, SEO-, GEO- und Conversion-Ergebnisse',
          'Ein verantwortlicher Ansprechpartner von Planung bis Betrieb'
        )
      ),
      JSON_OBJECT(
        'title', 'Unternehmensangaben',
        'paragraphs', JSON_ARRAY(),
        'items', JSON_ARRAY(
          'GZL Danışmanlık Hizmetleri ve Teknoloji Ltd. Şti.',
          'Cumhuriyet Mah. Hastane Cad. Şahinler Sit. C Blok No:12-C İç Kapı No:14, Gemlik / Bursa, Türkei',
          'E-Mail: info@gzlteknoloji.com'
        )
      )
    )
  ),
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
)
ON DUPLICATE KEY UPDATE
  value = VALUES(value),
  updated_at = CURRENT_TIMESTAMP(3);

COMMIT;
