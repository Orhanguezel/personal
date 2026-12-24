SET NAMES utf8mb4;

-- GWD urunleri GZL katalogundan gelir; urun markalari ayni kalir ancak
-- deployment markasi SEO basliginda Guezel Web Design olmalidir.
UPDATE product_i18n
SET
  meta_title = REPLACE(meta_title, 'GZL Technologie', 'Guezel Web Design'),
  updated_at = CURRENT_TIMESTAMP
WHERE meta_title LIKE '%GZL Technologie%';

