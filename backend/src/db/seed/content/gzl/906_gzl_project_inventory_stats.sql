-- GZL proje envanteri sayilarini tum gorunen arayuz ve SEO alanlarinda
-- ayni kanit modeline getirir.
-- Kaynaklar (29 Agustos 2026):
--   GZL Gelir CRM: 103 kanonik proje, 34 deploy/canlilik kanitli sistem
--   GitHub API:    109 sahip olunan depo (93 public, 16 private)

SET NAMES utf8mb4;
START TRANSACTION;

UPDATE `site_settings`
SET `value` = JSON_SET(
      `value`,
      '$.home1.experience_label',
      CASE `locale`
        WHEN 'tr' THEN '100+ yazılım projesi'
        WHEN 'en' THEN '100+ software projects'
        WHEN 'de' THEN '100+ Softwareprojekte'
      END
    ),
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_home' AND `locale` IN ('tr', 'en', 'de') AND JSON_VALID(`value`);

UPDATE `site_settings`
SET `value` = JSON_SET(
      `value`,
      '$.static1.items[1].value', 100,
      '$.static1.items[1].prefix', '+',
      '$.static1.items[1].label_top', CASE `locale`
        WHEN 'tr' THEN 'Yazılım'
        WHEN 'en' THEN 'Software'
        WHEN 'de' THEN 'Software'
      END,
      '$.static1.items[1].label_bottom', CASE `locale`
        WHEN 'tr' THEN 'Projesi'
        WHEN 'en' THEN 'Projects'
        WHEN 'de' THEN 'Projekte'
      END
    ),
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_static' AND `locale` IN ('tr', 'en', 'de') AND JSON_VALID(`value`);

UPDATE `site_settings`
SET `value` = JSON_SET(
      `value`, '$.work.intro_html', CASE `locale`
        WHEN 'tr' THEN '103 projelik kanonik envanterimizden yayın izni bulunan seçili çalışmalar; 34 sistem canlılık ve deploy kanıtıyla doğrulandı.'
        WHEN 'en' THEN 'Selected work approved for publication from our 103-project canonical inventory; 34 systems are verified by deployment and live-service evidence.'
        WHEN 'de' THEN 'Zur Veröffentlichung freigegebene Auswahl aus unserem kanonischen Bestand von 103 Projekten; 34 Systeme sind durch Deployment- und Live-Nachweise verifiziert.'
      END
    ),
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_project' AND `locale` IN ('tr', 'en', 'de') AND JSON_VALID(`value`);

UPDATE `site_settings`
SET `value` = JSON_SET(
      `value`, '$.heading_html', CASE `locale`
        WHEN 'tr' THEN '<span class="text-300">100+ yazılım projesi</span><br /> geliştirildi_'
        WHEN 'en' THEN '<span class="text-300">100+ software projects</span><br /> developed_'
        WHEN 'de' THEN '<span class="text-300">100+ Softwareprojekte</span><br /> entwickelt_'
      END
    ),
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_coporation' AND `locale` IN ('tr', 'en', 'de') AND JSON_VALID(`value`);

UPDATE `site_settings`
SET `value` = JSON_SET(
      `value`,
      '$.portfolio.title', CASE `locale`
        WHEN 'tr' THEN 'Portfolyo ve 100+ Projelik Deneyim | GZL Teknoloji'
        WHEN 'en' THEN 'Portfolio and 100+ Project Experience | GZL Teknoloji'
      END,
      '$.portfolio.description', CASE `locale`
        WHEN 'tr' THEN '103 projelik kanonik envanterden yayın izni bulunan seçili işler. 34 doğrulanmış canlı sistem ve gerçek vaka çalışmaları.'
        WHEN 'en' THEN 'Selected work from a 103-project canonical inventory, including 34 verified live systems and real case studies.'
      END
    ),
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'seo_pages' AND `locale` IN ('tr', 'en') AND JSON_VALID(`value`);

COMMIT;
