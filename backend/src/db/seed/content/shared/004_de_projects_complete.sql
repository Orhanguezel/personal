-- Deterministic German portfolio copy shared by both deployments.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_projects_de;
CREATE TEMPORARY TABLE tmp_projects_de (
  project_id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_projects_de (project_id, title, summary) VALUES
('38000000-0000-4000-8000-000000000004', 'GZL Technologie – Unternehmens-, Vertriebs- und Portfolioplattform', 'Eine mehrsprachige Unternehmensplattform für Leistungen, SaaS-Produkte, Projektnachweise, Fachinhalte und strukturierte Angebotsprozesse von GZL Technologie.'),
('40000000-0000-4000-8000-000000000001', 'Mehrsprachige B2B-Website - GEO-, SEO- und Leuchtturm-Optimierung', 'Eine mehrsprachige B2B-Unternehmenswebsite, die durch technische SEO-, GEO- und Leuchtturm-Leistungsoptimierung auf internationale Sichtbarkeit ausgelegt ist.'),
('40000000-0000-4000-8000-000000000003', 'GeoSerra — GEO- und SEO-Plattform für KI-Suche', 'Eine Analyseplattform, die die Sichtbarkeit in Suchmaschinen und KI-generierten Antworten mit umsetzbaren technischen Audits misst und verbessert.'),
('40000000-0000-4000-8000-000000000004', 'Amozon — Amazon Commercial Radar und AI Decision Engine', 'Eine Daten- und Entscheidungsunterstützungsplattform zur Bewertung von Amazon-Kategorien, -Produkten, -Wettbewerbern und kommerziellen Potenzialen.'),
('40000000-0000-4000-8000-000000000005', 'GenomAI — Genomische Vorhersage und KI-Pflanzenzuchtplattform', 'Eine wissenschaftliche F&E-Plattform, die genomische Vorhersagen, Markeranalysen und Kreuzungsempfehlungen in einem Workflow zusammenführt.'),
('40000000-0000-4000-8000-000000000006', 'SocialPulse — Social Media Management und Automatisierungsplattform', 'Ein plattformübergreifender Social-Media-Arbeitsbereich, der Planung, KI-gestützte Inhaltsentwürfe, Genehmigungsabläufe und Leistungsberichte kombiniert.'),
('40000000-0000-4000-8000-000000000007', 'MarketPulse — Händler, Wettbewerber und Marktbeobachtung SaaS', 'Eine B2B-Monitoring-Plattform, die Lead-Generierung, Händler-Tracking, Wettbewerbsinformationen und automatisierte Wochenberichte kombiniert.'),
('40000000-0000-4000-8000-000000000008', 'Paspas ERP — Produktions- und Betriebsmanagementsystem', 'Ein Mehrbenutzer-ERP, das für die Fertigung entwickelt wurde und Inventar, Aufträge, Produktionsplanung und den täglichen Betrieb in einem Panel abdeckt.'),
('40000000-0000-4000-8000-000000000009', 'Wiribu.de — Deutsche Technologiepublikation, SEO und Content Automation', 'Eine deutsche Technologie-Medienplattform, die ein benutzerdefiniertes CMS, redaktionelle Workflows, technisches SEO, Search Console, Werbe- und Social-Distribution-Tools kombiniert.'),
('40000000-0000-4000-8000-000000000011', 'Bereket Fide — Mehrsprachiger Produktkatalog und B2B-Plattform', 'Eine Full-Stack-Plattform für die Landwirtschaft, die Setzlingskataloge, technische Produktdaten, Unternehmensinhalte, Händleranfragen und Angebotsworkflows in türkischer, englischer und deutscher Sprache verwaltet.'),
('40000000-0000-4000-8000-000000000012', 'Vista Construction — Mehrsprachige Projekt- und Angebotsplattform', 'Eine Unternehmensplattform, die Bauprojekte über einen filterbaren Katalog und hochauflösende Galerien mit mehrsprachigem Content-, News-, Kontakt- und Angebotsmanagement präsentiert.'),
('40000000-0000-4000-8000-000000000013', 'König Energetik — Massage- und Wellness-Buchungswebsite', 'Eine mehrsprachige Unternehmenswebsite mit Online-Terminbuchung und Servicemanagement für ein Massage- und Wellnesscenter in Bonn.'),
('40000000-0000-4000-8000-000000000014', 'Sportoonline / QuickEcommerce — Omnichannel E-Commerce-Plattform', 'Eine Multi-Store-Sport- und Lifestyle-Commerce-Plattform, die eine Laravel-API, Next.js-Storefront und Admin-Panel mit einer Flutter-Mobilanwendung kombiniert.'),
('38000000-0000-4000-8000-000000000005', 'Kamanİlan — Lokale Kleinanzeigen- und Marktplatzplattform', 'Ein lokaler Marktplatz, der Produzenten, Verkäufer und Käufer in Kaman und Kırşehir durch die Verwaltung von Kategorien, Standorten, Geschäften, Mitgliedschaften und Inseraten verbindet.'),
('40000000-0000-4000-8000-000000000020', 'Ensotek — Shared-Core Multi-Brand B2B Platform Suite', 'Eine mehrsprachige industrielle B2B-Plattformfamilie für Ensotek, Kühlturm und Karbon Kompozit, die gemeinsame Pakete mit separaten Bereitstellungen und Datenbanken für jede Marke verwendet.'),
('40000000-0000-4000-8000-000000000021', 'Antalya Döner — QR-Menü und Online-Bestellung mit Next.js', 'Eine mehrsprachige Restaurantlösung, die QR-Menüs und provisionsfreie Online-Bestellungen im unternehmenseigenen digitalen Kanal zusammenführt.'),
('38000000-0000-4000-8000-000000000002', 'Miss Et & Balık — Restaurant-Website und QR-Menü', 'Eine schnelle einseitige Restaurant-Website, die Markenpräsentation, Essensgalerien, WhatsApp-Reservierungen und ein Mobile-First-QR-Menü kombiniert.'),
('38000000-0000-4000-8000-000000000001', 'GZL Temizlik — Reinigungs- und Immobilienbetriebsplattform', 'Eine Live-Service-Plattform, die eine Unternehmenswebsite, Angebotsannahme, Kundenportal und Wohnungsmanagement-Operationen kombiniert.'),
('28dfa7bc-9cea-4bdf-b794-482c849f5f09', 'Aktif OSGB — Arbeitsschutzmanagement-Plattform', 'Ein durchgängiges Arbeitsschutzsystem, das Unternehmensunterlagen, Feldoperationen, Gesundheitsabläufe, Dokumente, Angebote und Finanzen in einem Panel kombiniert.'),
('67969638-14c0-44be-9bb8-559e09706a33', 'Tanıtio — KI-gestützte Marketing-Operations-Plattform', 'Eine Mehrmarken-SaaS-Plattform, die Social Publishing, Werbung, Analysen und Wettbewerbsinformationen mit kontrollierten KI-gestützten Workflows kombiniert.'),
('087d2738-9f60-4b18-af3e-372335ef1863', 'Promats — Webplattform für mehrsprachige Automobilprodukte', 'Eine mehrsprachige Unternehmensplattform, die Premium-Automattensortimente, Fertigungsinhalte und Angebotsworkflows zusammenführt.'),
('3a5dbccd-d389-4a68-bd8c-9ce2c35a8594', 'HalDeFiyat — Live-Agrarpreise und Marktinformationen', 'Eine landwirtschaftliche Datenplattform, die automatisch Großhandelsmarktdaten sammelt und Preisverfolgung, Trends, Vergleiche, Karten und Warnungen bereitstellt.'),
('9a58875e-584c-4d80-8897-a8ec020bc152', 'Tarım İklim — Landwirtschaftliche Wetter- und Frostrisikoplattform', 'Eine Klimaplattform, die standortbezogene Prognosen, landwirtschaftliche Frostrisikoscores, Frühwarnungen und API- oder Widget-Dienste für landwirtschaftliche Produkte bereitstellt.'),
('a2857421-83b7-4f52-853a-961376c470ad', 'Sultan Defense — Mehrsprachige B2B-Plattform für die Verteidigungsversorgung', 'Eine mehrsprachige B2B-Plattform, die Verteidigungsproduktkataloge, Lieferantennetzwerke, Export-Compliance-Informationen und detaillierte RFQ-Workflows kombiniert.'),
('2d22fa09-2f8b-4c45-baa6-3115ab71e5ae', 'DitcoEU — Mehrsprachiger B2B-Lebensmittel- und Zutatenkatalog', 'Eine B2B-Plattform für den europäischen Markt, die botanische Rohstoffe, Gourmetprodukte, Zertifizierungen und Angebotsabläufe kombiniert.'),
('75a7ba27-419f-4f9d-8b83-9d8418f4f70f', 'Kiremitci Metal / KRM Steel — Mehrsprachiger industrieller B2B-Katalog', 'Ein mehrsprachiger B2B-Katalog, der Konstruktionsschalungssysteme über zwei Domänen und fünf Sprachen mit Produktvarianten und integrierten Angebotsabläufen präsentiert.'),
('56dd4471-e3d0-4cca-af1e-76999c7b4b07', 'Hilal Sever Architecture — Projekt- und Content-Management-Website', 'Eine visuell geführte, mehrsprachige Unternehmensplattform, die Architekturprojekte, Dienstleistungen, Blog-Inhalte, Kontakt-Workflows und Verwaltung kombiniert.'),
('0e812ffb-6cc6-4496-bc59-81fe019d8074', 'PaketJet — P2P-Fracht- und Frachtmarktplatz', 'Ein Mobile-First-Logistikmarktplatz, auf dem Spediteure Routen und freie Kapazitäten veröffentlichen, während Absender geeignete Transportoptionen finden und den Kontaktzugang freischalten.'),
('29813d0f-49e0-40c7-a823-a1a5564a91e6', 'Sultan Olive — Mehrsprachige Oliven und Olivenöl B2B-Plattform', 'Eine mehrsprachige B2B-Plattform, die Oliven-, Olivenöl- und Gourmet-Kataloge mit Private-Label-Produktionsinhalten und DDP-Angebotsworkflows kombiniert.'),
('b891489d-fecc-4798-9a40-e209927dde89', 'Woody and Friends — Plattform für mehrsprachige Bildung und digitale Inhalte', 'Eine Bildungsplattform, die Englischlernsets für Vorschulen, eine digitale Bibliothek, eine Lehrerakademie, einen Shop und einen Blog in zehn Sprachen zusammenbringt.'),
('7341a763-f49e-4503-bb6b-404668613a45', 'Seyfibaba — Multi-Vendor E-Commerce-Marktplatz', 'Ein Marktplatz, der herstellerübergreifende Produktkataloge, Iyzico-Sub-Merchant-Zahlungen, Verkäufer-Onboarding und KI-gestützte Produktinhalte kombiniert.'),
('f6eec79b-8392-4452-a81c-acd881f71bab', 'Karbonkompozit — GFK- und Kohlefaser-B2B-Katalogplattform', 'Eine mehrsprachige B2B-Plattform, die zusammengesetzte Produktkataloge, industrielle Lösungen, technische Produktinformationen und projektbasierte Angebotsworkflows kombiniert.');

INSERT INTO projects_i18n (
  id, project_id, locale, title, slug, summary, content,
  featured_image_alt, meta_title, meta_description, created_at, updated_at
)
SELECT UUID(), src.project_id, 'de', src.title, tr.slug, src.summary, JSON_OBJECT(),
  src.title, src.title, src.summary, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_projects_de src
JOIN projects_i18n tr ON tr.project_id = src.project_id AND tr.locale = 'tr'
LEFT JOIN projects_i18n existing ON existing.project_id = src.project_id AND existing.locale = 'de'
WHERE existing.id IS NULL;

UPDATE projects_i18n pi
JOIN tmp_projects_de src ON src.project_id = pi.project_id
JOIN projects p ON p.id = pi.project_id
SET
  pi.title = src.title,
  pi.summary = src.summary,
  pi.content = JSON_OBJECT(
    'html', CONCAT(
      '<p>', src.summary, '</p>',
      '<h2>Projektumfang</h2>',
      '<p>Die Plattform wurde auf Grundlage realer betrieblicher Anforderungen konzipiert und als produktionsreifes System umgesetzt. Architektur, Benutzeroberflächen und Arbeitsabläufe wurden an den jeweiligen Produkt- und Geschäftskontext angepasst.</p>',
      '<h2>Umsetzung</h2>',
      '<p>Die Arbeit umfasste Lösungsarchitektur, Full-Stack-Entwicklung, responsive Oberflächen, Datenflüsse, Deployment und Validierung im Produktivbetrieb. Entstanden ist eine wartbare Plattform, die mit neuen Anforderungen weiterentwickelt werden kann.</p>'
    ),
    'description', src.summary,
    'localized_category', CASE p.category
      WHEN 'seo-geo' THEN 'SEO, GEO und Analyse'
      WHEN 'data-automation' THEN 'Daten, Automatisierung und KI'
      WHEN 'custom-software' THEN 'Individuelle Software und ERP'
      WHEN 'web-ecommerce' THEN 'Web und E-Commerce'
      WHEN 'SaaS / GEO ve SEO Analizi' THEN 'SaaS / GEO- und SEO-Analyse'
      WHEN 'Medya Platformu / SEO' THEN 'Medienplattform / SEO'
      WHEN 'Kurumsal Web / Tarım' THEN 'Unternehmenswebsite / Landwirtschaft'
      WHEN 'Kurumsal Web / İnşaat' THEN 'Unternehmenswebsite / Bauwesen'
      WHEN 'E-Ticaret / Marketplace' THEN 'E-Commerce / Marktplatz'
      WHEN 'E-Ticaret / Pazaryeri' THEN 'E-Commerce / Marktplatz'
      WHEN 'Pazaryeri / Yerel Ilan' THEN 'Marktplatz / Lokale Anzeigen'
      WHEN 'B2B / Endüstriyel Platform' THEN 'B2B / Industrieplattform'
      WHEN 'Restoran Web Sitesi / QR Menu' THEN 'Restaurantwebsite / QR-Menü'
      WHEN 'Hizmet Platformu / Apartman Yonetimi' THEN 'Serviceplattform / Immobilienverwaltung'
      WHEN 'SaaS / Yönetim Yazılımı' THEN 'SaaS / Managementsoftware'
      WHEN 'SaaS / Pazarlama Teknolojisi' THEN 'SaaS / Marketingtechnologie'
      WHEN 'Kurumsal Web / Otomotiv' THEN 'Unternehmenswebsite / Automobil'
      WHEN 'SaaS / Tarim Verisi' THEN 'SaaS / Agrardaten'
      WHEN 'B2B / Savunma Sanayii' THEN 'B2B / Verteidigungsindustrie'
      WHEN 'B2B / Gida ve Ingredient' THEN 'B2B / Lebensmittel und Zutaten'
      WHEN 'B2B / Endustriyel Urunler' THEN 'B2B / Industrieprodukte'
      WHEN 'Kurumsal Web / Mimarlik' THEN 'Unternehmenswebsite / Architektur'
      WHEN 'Kurumsal Web / Satis Platformu' THEN 'Unternehmenswebsite / Vertriebsplattform'
      WHEN 'Lojistik / Marketplace' THEN 'Logistik / Marktplatz'
      WHEN 'B2B / Gida Ihracati' THEN 'B2B / Lebensmittelexport'
      WHEN 'Egitim Teknolojisi' THEN 'Bildungstechnologie'
      WHEN 'B2B / Endustriyel Uretim' THEN 'B2B / Industrielle Fertigung'
      ELSE p.category
    END,
    'localized_client_name', CASE
      WHEN p.client_name = 'İç ürün (GZL Teknoloji)' THEN 'Eigenes Produkt (GZL Technologie)'
      WHEN p.client_name IN ('Ar-Ge (tarım biyoteknolojisi)', 'Ar-Ge (tarım biyoteknoloji)') THEN 'F&E-Team (Agrarbiotechnologie)'
      WHEN p.client_name = 'İhracatçı sanayi firması' THEN 'Industrieexporteur'
      WHEN p.client_name = 'Paspaş (üretim)' THEN 'Paspaş (Fertigung)'
      WHEN p.client_name = 'Hilal Sever Mimarlik' THEN 'Hilal Sever Architektur'
      WHEN p.client_name = 'Mina Yayinevi' THEN 'Mina Verlag'
      WHEN p.client_name = 'GZL Teknoloji' THEN 'GZL Technologie'
      WHEN p.client_name = 'Vista İnşaat' THEN 'Vista Construction'
      ELSE p.client_name
    END,
    'localized_completion_time', '',
    'key_features', JSON_ARRAY(
      'Arbeitsabläufe nach dem realen Betriebsmodell des Projekts',
      'Responsive und produktionsreife Benutzeroberfläche',
      'Wartbare Architektur für die laufende Weiterentwicklung'
    ),
    'technologies_used', IF(JSON_VALID(p.techs), CAST(p.techs AS JSON), JSON_ARRAY()),
    'design_highlights', JSON_ARRAY(
      'Klare Informationshierarchie',
      'Responsive Oberfläche für Desktop und Mobilgeräte'
    )
  ),
  pi.featured_image_alt = CONCAT(src.title, ' – Benutzeroberfläche und Projektansicht'),
  pi.meta_title = LEFT(CONCAT(src.title, IF(DATABASE() = 'gzlteknoloji_v2', ' | GZL Technologie', ' | Guezel Web Design')), 255),
  pi.meta_description = LEFT(src.summary, 255),
  pi.updated_at = CURRENT_TIMESTAMP(3)
WHERE pi.locale = 'de';

UPDATE site_settings
SET value = JSON_SET(
  value,
  '$.work.badge', 'Projektportfolio',
  '$.work.updating', 'Wird aktualisiert...',
  '$.work.empty_text', 'Derzeit sind keine Projekte verfügbar.',
  '$.work.empty_title', 'Keine Projekte gefunden',
  '$.work.label_tools', 'Werkzeuge',
  '$.work.label_client', 'Kunde',
  '$.work.loading_title', 'Wird geladen...',
  '$.work.label_completion_time', 'Projektstatus',
  '$.detail.loading', 'Wird geladen...',
  '$.detail.not_found', 'Nicht gefunden',
  '$.detail.label_client', 'Kunde',
  '$.detail.slug_missing', 'Die Projektadresse fehlt',
  '$.detail.label_complete', 'Abgeschlossen',
  '$.detail.label_services', 'Leistungen'
), updated_at = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_project' AND locale = 'de' AND JSON_VALID(value);

DROP TEMPORARY TABLE tmp_projects_de;
COMMIT;
