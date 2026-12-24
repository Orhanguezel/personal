-- Complete the shared German FAQ set without cross-locale fallback.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
START TRANSACTION;

DROP TEMPORARY TABLE IF EXISTS tmp_faq_de;
CREATE TEMPORARY TABLE tmp_faq_de (
  faq_id CHAR(36) PRIMARY KEY,
  slug VARCHAR(255) NOT NULL,
  question VARCHAR(500) NOT NULL,
  answer LONGTEXT NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO tmp_faq_de VALUES
('50000000-0000-4000-8000-010000000001', 'wie-laeuft-der-angebotsprozess-ab', 'Wie läuft der Angebotsprozess ab?', 'Zuerst werden Bedarf und Umfang geklärt. Danach erhalten Sie ein passendes Paket oder ein individuelles Angebot. Nach der Freigabe werden Entwicklung, Tests, Abnahme und Übergabe verbindlich geplant.'),
('50000000-0000-4000-8000-010000000002', 'welche-technologien-werden-verwendet', 'Welche Technologien werden verwendet?', 'Unternehmenswebsites und SaaS-Projekte werden je nach Anforderung unter anderem mit Next.js, React, TypeScript, Fastify, MySQL und Docker entwickelt. Die Auswahl richtet sich nach Wartbarkeit, Sicherheit und Betriebsanforderungen.'),
('50000000-0000-4000-8000-010000000003', 'gibt-es-support-nach-der-uebergabe', 'Gibt es Support nach der Übergabe?', 'Ja. Wartungs- und Supportpakete decken Fehlerbehebung, Performance-Prüfungen, Backup-Kontrolle, Sicherheitsupdates und vereinbarte kleinere Weiterentwicklungen nach der Übergabe ab.'),
('50000000-0000-4000-8000-010000000004', 'kann-die-website-mehrsprachig-sein', 'Kann die Website mehrsprachig umgesetzt werden?', 'Ja. Inhalte, Navigation, SEO-Metadaten, Sitemap, Canonicals und hreflang werden pro Sprache aus der Datenbank bereitgestellt. Türkisch, Englisch und Deutsch können vollständig und ohne sprachübergreifende Frontend-Fallbacks betrieben werden.');

INSERT INTO faqs_i18n (id, faq_id, locale, question, answer, slug, created_at, updated_at)
SELECT UUID(), src.faq_id, 'de', src.question, src.answer, src.slug,
  CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM tmp_faq_de src
JOIN faqs faq ON faq.id = src.faq_id
LEFT JOIN faqs_i18n existing ON existing.faq_id = src.faq_id AND existing.locale = 'de'
WHERE existing.id IS NULL;

UPDATE faqs_i18n de
JOIN tmp_faq_de src ON src.faq_id = de.faq_id
SET de.slug = src.slug,
    de.question = src.question,
    de.answer = src.answer,
    de.updated_at = CURRENT_TIMESTAMP(3)
WHERE de.locale = 'de';

DROP TEMPORARY TABLE tmp_faq_de;
COMMIT;

