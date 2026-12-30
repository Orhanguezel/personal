SET NAMES utf8mb4;

-- Google Analytics: ölçüm kodu ve gizlilik metnindeki karşılığı birlikte gelir. Her yayında yeniden koşar;
-- panelden değiştirilen kodun ve bölümü zaten taşıyan metnin üzerine yazmaz.
INSERT INTO `site_settings` (`id`, `key`, `locale`, `value`)
SELECT 'a84e3de2-c47b-5a50-9d4d-cd8950e54701', 'ga4_measurement_id', '*', '"G-RL2L4MYS3R"' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM (SELECT `key` FROM `site_settings`) `s` WHERE `s`.`key` = 'ga4_measurement_id');

UPDATE `custom_pages_i18n` `i` JOIN `custom_pages` `p` ON `p`.`id` = `i`.`page_id`
SET `i`.`content` = JSON_SET(`i`.`content`, '$.html', CONCAT(JSON_UNQUOTE(JSON_EXTRACT(`i`.`content`, '$.html')),
  '<h3>6. Cookies und Google Analytics</h3><p>Mit Ihrer Einwilligung nutzen wir Google Analytics 4 der Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland), um die Nutzung dieser Website auszuwerten. Dabei werden Cookies gesetzt und Nutzungsdaten wie besuchte Seiten, ungefährer Standort, Gerät und Browser verarbeitet. Daten können dabei an Google LLC in den USA übermittelt werden. Ohne Ihre Einwilligung wird Google Analytics nicht geladen.</p><p>Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Daten auf Nutzer- und Ereignisebene werden nach 14 Monaten gelöscht.</p><p>Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft ändern oder widerrufen: <a href="#cookies">Cookie-Einstellungen</a>.</p>')), `i`.`updated_at` = NOW(3)
WHERE `p`.`module_key` = 'policy' AND `i`.`locale` = 'de' AND `i`.`slug` = 'datenschutz'
  AND JSON_VALID(`i`.`content`) AND `i`.`content` NOT LIKE '%Google Analytics%';

UPDATE `custom_pages_i18n` `i` JOIN `custom_pages` `p` ON `p`.`id` = `i`.`page_id`
SET `i`.`content` = JSON_SET(`i`.`content`, '$.html', CONCAT(JSON_UNQUOTE(JSON_EXTRACT(`i`.`content`, '$.html')),
  '<h3>6. Cookies and Google Analytics</h3><p>With your consent we use Google Analytics 4, provided by Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Ireland), to understand how this website is used. It sets cookies and processes usage data such as pages visited, approximate location, device and browser. Data may be transferred to Google LLC in the USA. Without your consent Google Analytics is not loaded.</p><p>The legal basis is your consent (Art. 6(1)(a) GDPR, Section 25(1) TDDDG). User and event level data is deleted after 14 months.</p><p>You can change or withdraw your consent at any time with effect for the future: <a href="#cookies">Cookie settings</a>.</p>')), `i`.`updated_at` = NOW(3)
WHERE `p`.`module_key` = 'policy' AND `i`.`locale` = 'en' AND `i`.`slug` = 'privacy-policy'
  AND JSON_VALID(`i`.`content`) AND `i`.`content` NOT LIKE '%Google Analytics%';

UPDATE `custom_pages_i18n` `i` JOIN `custom_pages` `p` ON `p`.`id` = `i`.`page_id`
SET `i`.`content` = JSON_SET(`i`.`content`, '$.html', CONCAT(JSON_UNQUOTE(JSON_EXTRACT(`i`.`content`, '$.html')),
  '<h3>6. Çerezler ve Google Analytics</h3><p>İzin verirseniz bu sitenin kullanımını ölçmek için Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, İrlanda) tarafından sunulan Google Analytics 4’ü kullanırız. Çerez yerleştirilir; ziyaret edilen sayfalar, yaklaşık konum, cihaz ve tarayıcı gibi kullanım verileri işlenir. Veriler ABD’deki Google LLC’ye aktarılabilir. İzin vermezseniz Google Analytics yüklenmez.</p><p>Hukuki dayanak açık rızanızdır (GDPR md. 6/1-a, TDDDG § 25/1). Kullanıcı ve olay düzeyindeki veriler 14 ay sonra silinir.</p><p>İzninizi istediğiniz zaman değiştirebilir ya da geri alabilirsiniz: <a href="#cookies">Çerez ayarları</a>.</p>')), `i`.`updated_at` = NOW(3)
WHERE `p`.`module_key` = 'policy' AND `i`.`locale` = 'tr' AND `i`.`slug` = 'gizlilik-politikasi'
  AND JSON_VALID(`i`.`content`) AND `i`.`content` NOT LIKE '%Google Analytics%';
