SET NAMES utf8mb4;

-- Beide Marken verwenden dieselben hervorgehobenen Leistungen und Projekte.
-- Diese Datei wird deshalb auf beide Tenant-Datenbanken angewendet.
INSERT INTO services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt, meta_title, meta_description, meta_keywords)
SELECT UUID(), service_id, 'de', slug,
  'Lead-Generierung und Wettbewerbsbeobachtung',
  'Ein individuelles Panel, das potenzielle Kunden aus Verzeichnissen, Messen und Marktplätzen sammelt, Wettbewerber beobachtet und vertriebsfertige Listen erstellt.',
  '<p>Das Panel automatisiert die Recherche nach potenziellen Kunden, bereinigt und priorisiert Datensätze und stellt dem Vertrieb nachvollziehbare Kontaktlisten bereit.</p><p>Quellen, Filter, Dublettenregeln und Exportformate werden an den realen Vertriebsprozess des Unternehmens angepasst.</p>',
  'Dashboard für Lead-Generierung und Wettbewerbsbeobachtung',
  'Lead-Generierung und Wettbewerbsbeobachtung',
  'Automatisierte Lead-Recherche, Datenbereinigung und Wettbewerbsbeobachtung in einem individuellen Vertriebspanel.',
  'Lead-Generierung, Wettbewerbsbeobachtung, Vertriebssoftware'
FROM services_i18n WHERE locale = 'tr' AND slug = 'lead-bulma-rakip-takip-paneli'
ON DUPLICATE KEY UPDATE name=VALUES(name), summary=VALUES(summary), content=VALUES(content), image_alt=VALUES(image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description), meta_keywords=VALUES(meta_keywords);

INSERT INTO services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt, meta_title, meta_description, meta_keywords)
SELECT UUID(), service_id, 'de', slug,
  'Social-Media-Automatisierungsplattform',
  'Eine individuelle Plattform für mehrere Marken und Kanäle mit Redaktionskalender, Freigabeprozess, automatisierter Veröffentlichung und Leistungsberichten.',
  '<p>Die Plattform bündelt Planung, Freigabe, Veröffentlichung und Auswertung von Social-Media-Inhalten in einem zentralen Arbeitsbereich.</p><p>Rollen, Marken, Kanäle und Freigabeschritte werden passend zum Team und zum operativen Prozess konfiguriert.</p>',
  'Social-Media-Automatisierungsplattform',
  'Social-Media-Automatisierungsplattform',
  'Planung, Freigabe, Veröffentlichung und Reporting für mehrere Marken und Social-Media-Kanäle.',
  'Social Media, Automatisierung, Redaktionskalender'
FROM services_i18n WHERE locale = 'tr' AND slug = 'sosyal-medya-otomasyon-paneli'
ON DUPLICATE KEY UPDATE name=VALUES(name), summary=VALUES(summary), content=VALUES(content), image_alt=VALUES(image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description), meta_keywords=VALUES(meta_keywords);

INSERT INTO services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt, meta_title, meta_description, meta_keywords)
SELECT UUID(), service_id, 'de', slug,
  'GEO-Analyse und technisches SEO-Audit',
  'Ein technischer Prüfbericht zur Sichtbarkeit in Suchmaschinen und KI-Assistenten mit priorisiertem Maßnahmenplan.',
  '<p>Das Audit verbindet technische SEO-Prüfungen, strukturierte Daten, Core Web Vitals und Generative Engine Optimization.</p><p>Die Ergebnisse werden nach Wirkung und Aufwand priorisiert und als konkret umsetzbarer Maßnahmenplan geliefert.</p>',
  'GEO- und SEO-Analysebericht',
  'GEO-Analyse und technisches SEO-Audit',
  'Technische SEO- und GEO-Prüfung für bessere Sichtbarkeit in Suchmaschinen und KI-Antwortsystemen.',
  'GEO, SEO, Lighthouse, strukturierte Daten'
FROM services_i18n WHERE locale = 'tr' AND slug = 'geo-seo-lighthouse-analizi'
ON DUPLICATE KEY UPDATE name=VALUES(name), summary=VALUES(summary), content=VALUES(content), image_alt=VALUES(image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description), meta_keywords=VALUES(meta_keywords);

INSERT INTO services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt, meta_title, meta_description, meta_keywords)
SELECT UUID(), service_id, 'de', slug,
  'KI- und Machine-Learning-Prognoseplattform',
  'Eine durchgängige Machine-Learning-Plattform, die Prognosemodelle auf Unternehmensdaten trainiert, Ergebnisse visualisiert und Entscheidungsgrundlagen erzeugt.',
  '<p>Die Plattform führt Datenaufbereitung, Modelltraining, Qualitätskontrolle und Ergebnisdarstellung in einem nachvollziehbaren Ablauf zusammen.</p><p>Modelle und Berichte werden auf die konkrete fachliche Fragestellung und die vorhandene Datenqualität abgestimmt.</p>',
  'KI- und Machine-Learning-Prognoseplattform',
  'KI- und Machine-Learning-Prognoseplattform',
  'Individuelle Prognosemodelle, Visualisierung und Entscheidungsunterstützung auf Basis Ihrer Unternehmensdaten.',
  'KI, Machine Learning, Prognose, Datenanalyse'
FROM services_i18n WHERE locale = 'tr' AND slug = 'ai-ml-veri-tahmin-platformu'
ON DUPLICATE KEY UPDATE name=VALUES(name), summary=VALUES(summary), content=VALUES(content), image_alt=VALUES(image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description), meta_keywords=VALUES(meta_keywords);

INSERT INTO projects_i18n
  (id, project_id, locale, title, slug, summary, content, featured_image_alt, meta_title, meta_description)
SELECT UUID(), project_id, 'de',
  'Mehrsprachige B2B-Website — GEO-, SEO- und Lighthouse-Optimierung', slug,
  'Mehrsprachige B2B-Unternehmenswebsite mit technischer SEO-, GEO- und Lighthouse-Optimierung für internationale Sichtbarkeit.',
  '<p>Konzeption und Umsetzung einer mehrsprachigen B2B-Website mit klarer Informationsarchitektur, schnellen Ladezeiten und konsistenten SEO-Signalen.</p><p>Zum Umfang gehörten strukturierte Daten, Canonicals, Hreflang, Core Web Vitals und die technische Vorbereitung für KI-Suchsysteme.</p>',
  'Mehrsprachige B2B-Website mit GEO- und SEO-Optimierung',
  'Mehrsprachige B2B-Website — GEO und SEO',
  'Mehrsprachige B2B-Website mit GEO-, SEO-, Lighthouse- und strukturierter Datenoptimierung.'
FROM projects_i18n WHERE locale = 'tr' AND slug = 'cok-dilli-b2b-sitesi-geo-seo-lighthouse-analizi'
ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content), featured_image_alt=VALUES(featured_image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description);

INSERT INTO projects_i18n
  (id, project_id, locale, title, slug, summary, content, featured_image_alt, meta_title, meta_description)
SELECT UUID(), project_id, 'de',
  'GeoSerra — GEO- und SEO-Plattform für KI-Suchen', slug,
  'Analyseplattform zur Messung und Verbesserung der Sichtbarkeit in Suchmaschinen und KI-generierten Antworten.',
  '<p>GeoSerra prüft technische SEO-Signale, strukturierte Daten, llms.txt, Lighthouse-Werte und die Zitierfähigkeit von Inhalten für KI-Suchsysteme.</p><p>Die Ergebnisse werden in verständlichen Scores und priorisierten technischen Maßnahmen zusammengeführt.</p>',
  'GeoSerra Plattform für GEO- und SEO-Analysen',
  'GeoSerra — GEO- und SEO-Plattform',
  'GEO- und SEO-Analyseplattform für Sichtbarkeit in klassischen Suchmaschinen und KI-Antwortsystemen.'
FROM projects_i18n WHERE locale = 'tr' AND slug = 'geoserra-yapay-zeka-aramalari-icin-geo-seo-platformu'
ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content), featured_image_alt=VALUES(featured_image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description);

INSERT INTO projects_i18n
  (id, project_id, locale, title, slug, summary, content, featured_image_alt, meta_title, meta_description)
SELECT UUID(), project_id, 'de',
  'Amozon — Handelsradar und KI-Entscheidungsplattform für Amazon', slug,
  'Daten- und Analyseplattform zur Bewertung von Amazon-Kategorien, Produkten, Wettbewerb und kommerziellem Potenzial.',
  '<p>Amozon sammelt und strukturiert Markt-, Produkt- und Wettbewerbsdaten für eine nachvollziehbare kommerzielle Bewertung.</p><p>Dashboards, Scores und KI-gestützte Hinweise unterstützen Produktrecherche und Priorisierungsentscheidungen.</p>',
  'Amozon Handelsradar und KI-Entscheidungsplattform',
  'Amozon — Amazon Handelsradar und KI-Entscheidungsplattform',
  'Analyse von Amazon-Kategorien, Produkten und Wettbewerb mit datenbasierten Scores und KI-gestützter Entscheidungsunterstützung.'
FROM projects_i18n WHERE locale = 'tr' AND slug = 'amozon-amazon-ticari-radar-ai-karar-motoru'
ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content), featured_image_alt=VALUES(featured_image_alt), meta_title=VALUES(meta_title), meta_description=VALUES(meta_description);
