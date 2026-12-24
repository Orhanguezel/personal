-- Production content sync: gzlteknoloji_v2 -> guezelwebdesign.
-- Shared editorial/product data only. GWD brand, legal, contact, pricing,
-- navigation and Germany-specific pages are deliberately left untouched.
-- Run only after a database backup.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;

-- Assets are additive because GWD's own logo and legal media must remain.
INSERT IGNORE INTO guezelwebdesign.storage_assets
SELECT * FROM gzlteknoloji_v2.storage_assets;
INSERT IGNORE INTO guezelwebdesign.storage_assets_i18n
SELECT * FROM gzlteknoloji_v2.storage_assets_i18n;

-- Projects: replace with the shared inventory, excluding the Turkish brand's
-- own corporate website card so the German brand has no cross-brand link.
DELETE FROM guezelwebdesign.project_images_i18n;
DELETE FROM guezelwebdesign.project_images;
DELETE FROM guezelwebdesign.projects_i18n;
DELETE FROM guezelwebdesign.projects;
INSERT INTO guezelwebdesign.projects
SELECT * FROM gzlteknoloji_v2.projects
WHERE id <> '38000000-0000-4000-8000-000000000004';
INSERT INTO guezelwebdesign.projects_i18n
SELECT * FROM gzlteknoloji_v2.projects_i18n
WHERE project_id <> '38000000-0000-4000-8000-000000000004';
INSERT INTO guezelwebdesign.project_images
SELECT * FROM gzlteknoloji_v2.project_images
WHERE project_id <> '38000000-0000-4000-8000-000000000004';
INSERT INTO guezelwebdesign.project_images_i18n
SELECT i.* FROM gzlteknoloji_v2.project_images_i18n i
JOIN gzlteknoloji_v2.project_images p ON p.id = i.image_id
WHERE p.project_id <> '38000000-0000-4000-8000-000000000004';

-- Public list endpoints require an exact locale row. Preserve translated rows,
-- and fill missing EN/DE rows from the shared source so cards do not render
-- with empty titles or /null links.
INSERT INTO guezelwebdesign.projects_i18n
  (id, project_id, locale, title, slug, summary, content, featured_image_alt,
   meta_title, meta_description, created_at, updated_at)
SELECT UUID(), p.id, target.locale, tr.title, tr.slug, tr.summary, tr.content,
       tr.featured_image_alt, tr.meta_title, tr.meta_description, tr.created_at, tr.updated_at
FROM guezelwebdesign.projects p
JOIN guezelwebdesign.projects_i18n tr ON tr.project_id = p.id AND tr.locale = 'tr'
JOIN (SELECT 'en' AS locale UNION ALL SELECT 'de') target
LEFT JOIN guezelwebdesign.projects_i18n current_locale
  ON current_locale.project_id = p.id AND current_locale.locale = target.locale
WHERE current_locale.id IS NULL;

DELETE FROM guezelwebdesign.service_images_i18n;
DELETE FROM guezelwebdesign.service_images;
DELETE FROM guezelwebdesign.services_i18n;
DELETE FROM guezelwebdesign.services;
INSERT INTO guezelwebdesign.services SELECT * FROM gzlteknoloji_v2.services;
INSERT INTO guezelwebdesign.services_i18n SELECT * FROM gzlteknoloji_v2.services_i18n;
INSERT INTO guezelwebdesign.service_images SELECT * FROM gzlteknoloji_v2.service_images;
INSERT INTO guezelwebdesign.service_images_i18n SELECT * FROM gzlteknoloji_v2.service_images_i18n;

INSERT INTO guezelwebdesign.services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt,
   meta_title, meta_description, meta_keywords, created_at, updated_at)
SELECT UUID(), s.id, 'en', tr.slug, tr.name, tr.summary, tr.content, tr.image_alt,
       tr.meta_title, tr.meta_description, tr.meta_keywords, tr.created_at, tr.updated_at
FROM guezelwebdesign.services s
JOIN guezelwebdesign.services_i18n tr ON tr.service_id = s.id AND tr.locale = 'tr'
LEFT JOIN guezelwebdesign.services_i18n current_en ON current_en.service_id = s.id AND current_en.locale = 'en'
WHERE current_en.id IS NULL;

INSERT INTO guezelwebdesign.services_i18n
  (id, service_id, locale, slug, name, summary, content, image_alt,
   meta_title, meta_description, meta_keywords, created_at, updated_at)
SELECT UUID(), s.id, 'de', COALESCE(en.slug, tr.slug), COALESCE(en.name, tr.name),
       COALESCE(en.summary, tr.summary), COALESCE(en.content, tr.content),
       COALESCE(en.image_alt, tr.image_alt), COALESCE(en.meta_title, tr.meta_title),
       COALESCE(en.meta_description, tr.meta_description), COALESCE(en.meta_keywords, tr.meta_keywords),
       COALESCE(en.created_at, tr.created_at), COALESCE(en.updated_at, tr.updated_at)
FROM guezelwebdesign.services s
LEFT JOIN guezelwebdesign.services_i18n en ON en.service_id = s.id AND en.locale = 'en'
LEFT JOIN guezelwebdesign.services_i18n tr ON tr.service_id = s.id AND tr.locale = 'tr'
LEFT JOIN guezelwebdesign.services_i18n current_de ON current_de.service_id = s.id AND current_de.locale = 'de'
WHERE current_de.id IS NULL AND COALESCE(en.id, tr.id) IS NOT NULL;

DELETE FROM guezelwebdesign.product_reviews;
DELETE FROM guezelwebdesign.product_faqs;
DELETE FROM guezelwebdesign.product_specs;
DELETE FROM guezelwebdesign.product_options;
DELETE FROM guezelwebdesign.product_stock;
DELETE FROM guezelwebdesign.product_images;
DELETE FROM guezelwebdesign.product_i18n;
DELETE FROM guezelwebdesign.products;
DELETE FROM guezelwebdesign.sub_category_i18n;
DELETE FROM guezelwebdesign.sub_categories;
DELETE FROM guezelwebdesign.category_i18n;
DELETE FROM guezelwebdesign.categories;
INSERT INTO guezelwebdesign.categories SELECT * FROM gzlteknoloji_v2.categories;
INSERT INTO guezelwebdesign.category_i18n SELECT * FROM gzlteknoloji_v2.category_i18n;
INSERT INTO guezelwebdesign.sub_categories SELECT * FROM gzlteknoloji_v2.sub_categories;
INSERT INTO guezelwebdesign.sub_category_i18n SELECT * FROM gzlteknoloji_v2.sub_category_i18n;
INSERT INTO guezelwebdesign.products SELECT * FROM gzlteknoloji_v2.products;
INSERT INTO guezelwebdesign.product_i18n SELECT * FROM gzlteknoloji_v2.product_i18n;
INSERT INTO guezelwebdesign.product_images SELECT * FROM gzlteknoloji_v2.product_images;
INSERT INTO guezelwebdesign.product_stock SELECT * FROM gzlteknoloji_v2.product_stock;
INSERT INTO guezelwebdesign.product_options SELECT * FROM gzlteknoloji_v2.product_options;
INSERT INTO guezelwebdesign.product_specs SELECT * FROM gzlteknoloji_v2.product_specs;
INSERT INTO guezelwebdesign.product_faqs SELECT * FROM gzlteknoloji_v2.product_faqs;
INSERT INTO guezelwebdesign.product_reviews SELECT * FROM gzlteknoloji_v2.product_reviews;

DELETE FROM guezelwebdesign.faqs_i18n;
DELETE FROM guezelwebdesign.faqs;
INSERT INTO guezelwebdesign.faqs SELECT * FROM gzlteknoloji_v2.faqs;
INSERT INTO guezelwebdesign.faqs_i18n SELECT * FROM gzlteknoloji_v2.faqs_i18n;

-- Blog is additive: preserve the real German articles and add every shared
-- Turkish/English article. The same Orhan Guzel user exists in both databases.
INSERT IGNORE INTO guezelwebdesign.custom_pages
SELECT * FROM gzlteknoloji_v2.custom_pages WHERE module_key = 'blog';
INSERT IGNORE INTO guezelwebdesign.custom_pages_i18n
SELECT i.* FROM gzlteknoloji_v2.custom_pages_i18n i
JOIN gzlteknoloji_v2.custom_pages p ON p.id = i.page_id
WHERE p.module_key = 'blog';
UPDATE guezelwebdesign.custom_pages
SET author_id = '4f618a8d-6fdb-498c-898a-395d368b2193'
WHERE module_key = 'blog';

-- Remove cross-brand names and links from the copied editorial content.
UPDATE guezelwebdesign.custom_pages_i18n i
JOIN guezelwebdesign.custom_pages p ON p.id = i.page_id
SET i.title = REPLACE(REPLACE(i.title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    i.content = REPLACE(REPLACE(REPLACE(i.content, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'), 'gzlteknoloji.com', 'www.guezelwebdesign.com'),
    i.summary = REPLACE(REPLACE(i.summary, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    i.excerpt = REPLACE(REPLACE(i.excerpt, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    i.meta_title = REPLACE(REPLACE(i.meta_title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    i.meta_description = REPLACE(REPLACE(i.meta_description, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    i.tags = REPLACE(REPLACE(i.tags, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design')
WHERE p.module_key = 'blog';

UPDATE guezelwebdesign.projects_i18n
SET title = REPLACE(REPLACE(title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    summary = REPLACE(REPLACE(summary, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    content = REPLACE(REPLACE(REPLACE(content, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'), 'gzlteknoloji.com', 'www.guezelwebdesign.com'),
    meta_title = REPLACE(REPLACE(meta_title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    meta_description = REPLACE(REPLACE(meta_description, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design');

UPDATE guezelwebdesign.services_i18n
SET name = REPLACE(REPLACE(name, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    summary = REPLACE(REPLACE(summary, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    content = REPLACE(REPLACE(REPLACE(content, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'), 'gzlteknoloji.com', 'www.guezelwebdesign.com'),
    meta_title = REPLACE(REPLACE(meta_title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    meta_description = REPLACE(REPLACE(meta_description, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design');

UPDATE guezelwebdesign.product_i18n
SET title = REPLACE(REPLACE(title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    description = REPLACE(REPLACE(REPLACE(description, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'), 'gzlteknoloji.com', 'www.guezelwebdesign.com'),
    meta_title = REPLACE(REPLACE(meta_title, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design'),
    meta_description = REPLACE(REPLACE(meta_description, 'GZL Teknoloji', 'Guezel Web Design'), 'GZL Technology', 'Guezel Web Design');

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;
