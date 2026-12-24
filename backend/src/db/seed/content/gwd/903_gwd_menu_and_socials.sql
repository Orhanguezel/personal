SET NAMES utf8mb4;

-- GZL Teknoloji ile ayni ana bilgi mimarisi:
-- Hizmetler, Paketler, Urunler, Projeler, Blog, Hakkimizda.
-- Footer1, etkin footer kaydi yoksa kanonik header menusunu yeniden kullanir.
UPDATE menu_items SET is_active = 0 WHERE location = 'footer';

UPDATE menu_items
SET is_active = 0
WHERE id IN (
  '0ba48382-31e5-11f1-815c-04e8d4ad6b28',
  '0ba496cb-31e5-11f1-815c-04e8d4ad6b28',
  '0ba49a42-31e5-11f1-815c-04e8d4ad6b28',
  '0ba49d6d-31e5-11f1-815c-04e8d4ad6b28'
);

UPDATE menu_items SET order_num = 10, is_active = 1 WHERE id = '0ba488fd-31e5-11f1-815c-04e8d4ad6b28';
UPDATE menu_items SET order_num = 20, is_active = 1 WHERE id = '0ba49067-31e5-11f1-815c-04e8d4ad6b28';
UPDATE menu_items SET order_num = 40, is_active = 1 WHERE id = '0ba48cbf-31e5-11f1-815c-04e8d4ad6b28';
UPDATE menu_items SET order_num = 50, is_active = 1 WHERE id = '0ba493a0-31e5-11f1-815c-04e8d4ad6b28';
UPDATE menu_items SET order_num = 60, is_active = 1 WHERE id = 'a84e3de2-c47b-5a50-9d4d-cd8950e54501';

INSERT INTO menu_items
  (id, parent_id, type, page_id, location, section_id, icon, order_num, is_active)
VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54600', NULL, 'custom', NULL, 'header', NULL, NULL, 30, 1)
ON DUPLICATE KEY UPDATE
  location = VALUES(location), order_num = VALUES(order_num), is_active = VALUES(is_active);

INSERT INTO menu_items_i18n (id, menu_item_id, locale, title, url) VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54601', 'a84e3de2-c47b-5a50-9d4d-cd8950e54600', 'tr', 'Ürünler', '/products'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54602', 'a84e3de2-c47b-5a50-9d4d-cd8950e54600', 'en', 'Products', '/products'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54603', 'a84e3de2-c47b-5a50-9d4d-cd8950e54600', 'de', 'Produkte', '/products')
ON DUPLICATE KEY UPDATE title = VALUES(title), url = VALUES(url);

UPDATE menu_items_i18n SET title = 'Projeler', url = '/work'
WHERE menu_item_id = '0ba48cbf-31e5-11f1-815c-04e8d4ad6b28' AND locale = 'tr';
UPDATE menu_items_i18n SET title = 'Portfolio', url = '/work'
WHERE menu_item_id = '0ba48cbf-31e5-11f1-815c-04e8d4ad6b28' AND locale = 'en';
UPDATE menu_items_i18n SET title = 'Projekte', url = '/work'
WHERE menu_item_id = '0ba48cbf-31e5-11f1-815c-04e8d4ad6b28' AND locale = 'de';

UPDATE menu_items_i18n SET title = 'Paketler', url = '/pricing'
WHERE menu_item_id = '0ba49067-31e5-11f1-815c-04e8d4ad6b28' AND locale = 'tr';

UPDATE site_settings
SET value = '{"x":"","github":"https://github.com/Orhanguezel","facebook":"","linkedin":"https://www.linkedin.com/in/orhan-g%C3%BCzel-53b47b11a","instagram":""}'
WHERE `key` = 'socials' AND locale IN ('tr', 'en', 'de');
