-- Guezel Web Design: Germany-specific corporate page and navigation.
-- This seed deliberately contains no reference or link to the Turkish brand.

SET NAMES utf8mb4;

INSERT INTO `custom_pages`
  (`id`, `module_key`, `is_published`, `display_order`, `order_num`, `author_id`)
VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54401', 'corporate', 1, 1, 1,
   '4f618a8d-6fdb-498c-898a-395d368b2193')
ON DUPLICATE KEY UPDATE
  `module_key` = VALUES(`module_key`),
  `is_published` = VALUES(`is_published`),
  `author_id` = VALUES(`author_id`),
  `updated_at` = CURRENT_TIMESTAMP(3);

INSERT INTO `custom_pages_i18n`
  (`id`, `page_id`, `locale`, `title`, `slug`, `category`, `content`, `summary`,
   `meta_title`, `meta_description`, `tags`)
VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54411', 'a84e3de2-c47b-5a50-9d4d-cd8950e54401',
   'de', 'Über uns', 'ueber-uns', 'Unternehmen',
   '<p><strong>Guezel Web Design</strong> ist die freiberufliche Webentwicklungsmarke von <strong>Orhan Güzel</strong> mit Sitz in Grevenbroich, Nordrhein-Westfalen. Wir entwickeln digitale Systeme für Unternehmen in Deutschland: performante Websites, E-Commerce-Lösungen, individuelle ERP- und CRM-Anwendungen, Prozessautomatisierungen sowie AI-, GEO- und SEO-Lösungen.</p><h2>Ingenieurdenken trifft Softwareentwicklung</h2><p>Vor dem Wechsel in die Softwareentwicklung war Orhan Güzel 15 Jahre als Ingenieur im öffentlichen Dienst tätig. Diese Erfahrung prägt unsere Arbeitsweise bis heute: klarer Projektumfang, nachvollziehbare Anforderungen, dokumentierte Abnahmekriterien und messbare Ergebnisse. Nach dem Abschluss des DCI Web Development Programms im Jahr 2025 entstanden zahlreiche reale Anwendungen, die entwickelt, bereitgestellt und im laufenden Betrieb betreut werden.</p><h2>Nachweisbare Projekterfahrung</h2><p>Unser Projektbestand umfasst mehr als 100 eigene und kundenspezifische Softwareprojekte. Über 30 Systeme sind durch produktive Deployments und Live-Betrieb belegt. Im öffentlichen und privaten GitHub-Bestand von Orhan Güzel befinden sich ebenfalls mehr als 100 Repositories. Aus Gründen der Vertraulichkeit zeigt das Portfolio nur Arbeiten, die zur Veröffentlichung freigegeben sind.</p><p>Zu den umgesetzten Bereichen gehören B2B-SaaS, E-Commerce, ERP und CRM, Produktions- und Betriebssoftware, Lead- und Marktdatenplattformen, Social-Media-Automatisierung, Web-Scraping, API-Integrationen sowie GEO- und SEO-Systeme.</p><h2>Unsere Leistungen</h2><ul><li><strong>Websites und E-Commerce:</strong> mehrsprachige, schnelle und suchmaschinenfreundliche Lösungen auf moderner technischer Basis.</li><li><strong>Individuelle Software:</strong> ERP, CRM, Kundenportale, Bestell- und Verwaltungsplattformen.</li><li><strong>Automatisierung und Schnittstellen:</strong> API-Integrationen, Datenverarbeitung, Bots und wiederkehrende Geschäftsprozesse.</li><li><strong>AI, GEO und SEO:</strong> technische und redaktionelle Sichtbarkeit in klassischen Suchmaschinen und AI-gestützten Antwortsystemen.</li></ul><h2>So arbeiten wir</h2><ol><li><strong>Transparenter Umfang:</strong> Leistung, Zeitrahmen und Abnahmekriterien werden vor Projektbeginn festgehalten.</li><li><strong>Produktionsreife Lieferung:</strong> Ein Projekt endet nicht mit dem Quellcode, sondern mit einem stabil erreichbaren System.</li><li><strong>Messbare Qualität:</strong> Performance, Core Web Vitals, Tracking und technische SEO werden geprüft.</li><li><strong>Direkter Ansprechpartner:</strong> Konzeption, Entwicklung, Deployment und Betreuung kommen aus einer Hand.</li></ol><h2>Anbieter in Deutschland</h2><ul><li><strong>Inhaber:</strong> Orhan Güzel</li><li><strong>Tätigkeit:</strong> Freiberuflicher Webentwickler</li><li><strong>Sitz:</strong> Stralsunder Straße 38, 41515 Grevenbroich, Deutschland</li><li><strong>E-Mail:</strong> info@guezelwebdesign.com</li><li><strong>Telefon:</strong> +49 172 384 6068</li></ul><p>Die vollständigen rechtlichen Angaben finden Sie im <a href="/de/impressum">Impressum</a> und in der <a href="/de/custompages/policy/datenschutz">Datenschutzerklärung</a>.</p>',
   'Freiberufliche Webentwicklung aus Grevenbroich für Websites, E-Commerce, individuelle Software, Automatisierung und AI-Sichtbarkeit.',
   'Über Guezel Web Design | Webentwicklung aus Grevenbroich',
   'Guezel Web Design ist die freiberufliche Webentwicklungsmarke von Orhan Güzel in Grevenbroich: 100+ Softwareprojekte, Web, E-Commerce, ERP, CRM, AI, GEO und SEO.',
   'Webentwicklung Grevenbroich, Softwareentwicklung NRW, Orhan Güzel, ERP, CRM, GEO, SEO'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54412', 'a84e3de2-c47b-5a50-9d4d-cd8950e54401',
   'en', 'About Us', 'about-us', 'Company',
   '<p><strong>Guezel Web Design</strong> is the freelance web development brand of <strong>Orhan Güzel</strong>, based in Grevenbroich, North Rhine-Westphalia, Germany. We build digital systems for companies in Germany: high-performance websites, e-commerce platforms, custom ERP and CRM applications, process automation, and AI, GEO and SEO solutions.</p><h2>Engineering discipline in software delivery</h2><p>Before moving into software development, Orhan Güzel worked for 15 years as an engineer in the public sector. That experience still defines how projects are delivered: a clear scope, traceable requirements, written acceptance criteria and measurable outcomes. After completing the DCI Web Development program in 2025, he built, deployed and operated numerous real production applications.</p><h2>Verifiable project experience</h2><p>Our inventory contains more than 100 in-house and client software projects, with over 30 systems evidenced by production deployments and live operation. Orhan Güzel also owns more than 100 public and private GitHub repositories. To protect client confidentiality, the public portfolio only shows work approved for publication.</p><p>Delivered work spans B2B SaaS, e-commerce, ERP and CRM, production and operations software, lead and market-data platforms, social-media automation, web scraping, API integrations, and GEO and SEO systems.</p><h2>What we do</h2><ul><li><strong>Websites and e-commerce:</strong> multilingual, fast and search-friendly solutions on a modern technical foundation.</li><li><strong>Custom software:</strong> ERP, CRM, client portals, ordering and management platforms.</li><li><strong>Automation and integrations:</strong> APIs, data processing, bots and recurring business workflows.</li><li><strong>AI, GEO and SEO:</strong> technical and editorial visibility across search engines and AI answer systems.</li></ul><h2>How we work</h2><ol><li><strong>Transparent scope:</strong> deliverables, schedule and acceptance criteria are documented before work begins.</li><li><strong>Production-ready delivery:</strong> a project ends with a reliably running system, not merely a code hand-off.</li><li><strong>Measurable quality:</strong> performance, Core Web Vitals, tracking and technical SEO are verified.</li><li><strong>Direct contact:</strong> strategy, development, deployment and support are handled by one accountable partner.</li></ol><h2>Provider in Germany</h2><ul><li><strong>Owner:</strong> Orhan Güzel</li><li><strong>Profession:</strong> Freelance web developer</li><li><strong>Address:</strong> Stralsunder Straße 38, 41515 Grevenbroich, Germany</li><li><strong>Email:</strong> info@guezelwebdesign.com</li><li><strong>Phone:</strong> +49 172 384 6068</li></ul><p>See the <a href="/en/impressum">Legal Notice</a> and <a href="/en/custompages/policy/privacy-policy">Privacy Policy</a> for complete legal information.</p>',
   'Freelance web development from Grevenbroich for websites, e-commerce, custom software, automation and AI visibility.',
   'About Guezel Web Design | Web Development in Germany',
   'Meet Guezel Web Design and Orhan Güzel in Grevenbroich, Germany: 100+ software projects across web, e-commerce, ERP, CRM, AI, GEO and SEO.',
   'web development Germany, software developer Grevenbroich, Orhan Güzel, ERP, CRM, GEO, SEO'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54413', 'a84e3de2-c47b-5a50-9d4d-cd8950e54401',
   'tr', 'Hakkımızda', 'hakkimizda', 'Kurumsal',
   '<p><strong>Guezel Web Design</strong>, Almanya’nın Kuzey Ren-Vestfalya eyaletindeki Grevenbroich kentinde faaliyet gösteren <strong>Orhan Güzel</strong>’in serbest web geliştirme markasıdır. Almanya’daki işletmeler için yüksek performanslı web siteleri, e-ticaret çözümleri, özel ERP ve CRM uygulamaları, süreç otomasyonları ile AI, GEO ve SEO çözümleri geliştiriyoruz.</p><h2>Mühendislik disipliniyle yazılım geliştirme</h2><p>Orhan Güzel, yazılım geliştirmeye geçmeden önce kamu sektöründe 15 yıl mühendis olarak çalıştı. Bu deneyim bugün proje yönetimimizin temelini oluşturuyor: açık kapsam, izlenebilir gereksinimler, yazılı kabul kriterleri ve ölçülebilir sonuçlar. 2025 yılında DCI Web Development programını tamamladıktan sonra çok sayıda gerçek uygulamayı geliştirdi, canlıya aldı ve işletmeye devam etti.</p><h2>Kanıtlanabilir proje deneyimi</h2><p>Envanterimizde 100’den fazla kendi ürünümüz ve müşteri yazılım projesi bulunuyor. Bunların 30’dan fazlası canlı dağıtım ve üretim ortamı kanıtıyla doğrulanmıştır. Orhan Güzel’in açık ve özel GitHub varlığında da 100’den fazla depo yer almaktadır. Müşteri gizliliği nedeniyle portföyde yalnızca yayın izni bulunan seçilmiş çalışmalar gösterilir.</p><p>Çalışmalarımız B2B SaaS, e-ticaret, ERP ve CRM, üretim ve operasyon yazılımları, müşteri adayı ve pazar verisi platformları, sosyal medya otomasyonu, web scraping, API entegrasyonları ile GEO ve SEO sistemlerini kapsar.</p><h2>Nasıl çalışıyoruz?</h2><ol><li><strong>Şeffaf kapsam:</strong> Teslimatlar, süre ve kabul kriterleri başlamadan önce yazılı hale getirilir.</li><li><strong>Canlı sistem teslimi:</strong> Proje yalnızca kodla değil, güvenilir biçimde çalışan üretim sistemiyle tamamlanır.</li><li><strong>Ölçülebilir kalite:</strong> Performans, Core Web Vitals, izleme ve teknik SEO sonuçları kontrol edilir.</li><li><strong>Doğrudan iletişim:</strong> Planlama, geliştirme, yayın ve destek aynı sorumlu tarafından yürütülür.</li></ol><h2>Almanya’daki hizmet sağlayıcı</h2><ul><li><strong>İşletme sahibi:</strong> Orhan Güzel</li><li><strong>Faaliyet:</strong> Serbest web geliştirici</li><li><strong>Adres:</strong> Stralsunder Straße 38, 41515 Grevenbroich, Almanya</li><li><strong>E-posta:</strong> info@guezelwebdesign.com</li><li><strong>Telefon:</strong> +49 172 384 6068</li></ul><p>Eksiksiz yasal bilgiler için <a href="/tr/impressum">Yasal Bildirim</a> ve <a href="/tr/custompages/policy/gizlilik-politikasi">Gizlilik Politikası</a> sayfalarını inceleyebilirsiniz.</p>',
   'Grevenbroich merkezli; web, e-ticaret, özel yazılım, otomasyon ve yapay zekâ görünürlüğü hizmetleri sunan serbest yazılım geliştirme markası.',
   'Guezel Web Design Hakkında | Almanya’da Web Geliştirme',
   'Guezel Web Design ve Orhan Güzel: Grevenbroich merkezli, web, e-ticaret, ERP, CRM, AI, GEO ve SEO alanlarında 100+ proje deneyimi.',
   'Almanya web geliştirme, Grevenbroich yazılımcı, Orhan Güzel, ERP, CRM, GEO, SEO')
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`), `slug` = VALUES(`slug`), `category` = VALUES(`category`),
  `content` = VALUES(`content`), `summary` = VALUES(`summary`),
  `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`),
  `tags` = VALUES(`tags`), `updated_at` = CURRENT_TIMESTAMP(3);

INSERT INTO `menu_items`
  (`id`, `type`, `page_id`, `location`, `order_num`, `is_active`)
VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54501', 'custom', NULL, 'header', 58, 1),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54502', 'custom', NULL, 'footer', 58, 1)
ON DUPLICATE KEY UPDATE `order_num` = VALUES(`order_num`), `is_active` = 1,
  `updated_at` = CURRENT_TIMESTAMP(3);

INSERT INTO `menu_items_i18n` (`id`, `menu_item_id`, `locale`, `title`, `url`)
VALUES
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54511', 'a84e3de2-c47b-5a50-9d4d-cd8950e54501', 'de', 'Über uns', '/corporate/ueber-uns'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54512', 'a84e3de2-c47b-5a50-9d4d-cd8950e54501', 'en', 'About', '/corporate/about-us'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54513', 'a84e3de2-c47b-5a50-9d4d-cd8950e54501', 'tr', 'Hakkımızda', '/corporate/hakkimizda'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54521', 'a84e3de2-c47b-5a50-9d4d-cd8950e54502', 'de', 'Über uns', '/corporate/ueber-uns'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54522', 'a84e3de2-c47b-5a50-9d4d-cd8950e54502', 'en', 'About', '/corporate/about-us'),
  ('a84e3de2-c47b-5a50-9d4d-cd8950e54523', 'a84e3de2-c47b-5a50-9d4d-cd8950e54502', 'tr', 'Hakkımızda', '/corporate/hakkimizda')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `url` = VALUES(`url`),
  `updated_at` = CURRENT_TIMESTAMP(3);

