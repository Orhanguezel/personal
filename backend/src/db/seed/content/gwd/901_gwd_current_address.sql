SET NAMES utf8mb4;

-- Keep the public legal and company pages aligned with the current German
-- business address verified in the private CRM identity record.
UPDATE custom_pages_i18n
SET content = REPLACE(
  REPLACE(
    REPLACE(
      REPLACE(content, 'Daimlerstraße 50', 'Stralsunder Straße 38'),
      'Daimlerstra&szlig;e 50', 'Stralsunder Stra&szlig;e 38'
    ),
    'Daimlerstrasse 50', 'Stralsunder Strasse 38'
  ),
  '41516 Grevenbroich', '41515 Grevenbroich'
)
WHERE id IN (
  '0b16e29a-31e5-11f1-815c-04e8d4ad6b28',
  '0b16ec2d-31e5-11f1-815c-04e8d4ad6b28',
  '0b173591-31e5-11f1-815c-04e8d4ad6b28',
  'a84e3de2-c47b-5a50-9d4d-cd8950e54411',
  'a84e3de2-c47b-5a50-9d4d-cd8950e54412',
  'a84e3de2-c47b-5a50-9d4d-cd8950e54413'
);

UPDATE site_settings
SET value = JSON_SET(
  value,
  '$.address', 'Stralsunder Straße 38, 41515 Grevenbroich, Deutschland'
)
WHERE `key` = 'contact_info'
  AND locale IN ('de', 'en', 'tr')
  AND JSON_VALID(value);

UPDATE site_settings
SET value = JSON_SET(
  value,
  '$.legal', JSON_OBJECT(
    'address', 'Stralsunder Straße 38, 41515 Grevenbroich, Deutschland'
  )
)
WHERE `key` = 'company_brand'
  AND locale IN ('de', 'en', 'tr')
  AND JSON_VALID(value);
