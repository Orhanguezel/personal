-- GZL Teknoloji blog yazarı ve yazar kartı.
-- ADMIN_ID seed değişkeni Orhan Güzel kullanıcısını işaret eder.

SET NAMES utf8mb4;
START TRANSACTION;

UPDATE `custom_pages`
SET `author_id` = '{{ADMIN_ID}}'
WHERE `module_key` = 'blog'
  AND `id` IN (
    '37000000-0000-4000-8000-000000000001',
    '37000000-0000-4000-8000-000000000002',
    '37000000-0000-4000-8000-000000000003',
    '37000000-0000-4000-8000-000000000004',
    '37000000-0000-4000-8000-000000000005',
    '37000000-0000-4000-8000-000000000006',
    '37000000-0000-4000-8000-000000000007',
    '37000000-0000-4000-8000-000000000008'
  );

UPDATE `site_settings`
SET `value` = JSON_SET(
  COALESCE(NULLIF(`value`, ''), '{}'),
  '$.detail.author_section_title', 'Yazar hakkında',
  '$.detail.author_name', 'Orhan Güzel',
  '$.detail.author_job_title', 'Full-Stack Yazılım Geliştirici ve GEO/SEO Uzmanı',
  '$.detail.author_profile_href', '/tr/kurumsal/hakkimizda',
  '$.detail.author_bio_html', '<p>Orhan Güzel; Next.js, Fastify, Laravel ve MySQL ile üretime hazır web platformları, SaaS ürünleri ve iş yazılımları geliştirir. Teknik SEO ve Generative Engine Optimization (GEO) alanlarında birinci el proje deneyimini paylaşır.</p>'
),
`updated_at` = CURRENT_TIMESTAMP(3)
WHERE `key` = 'ui_blog' AND `locale` = 'tr';

COMMIT;
