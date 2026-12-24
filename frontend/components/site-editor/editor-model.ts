import { editorLabels, pageEditingLabels } from './editor-labels';

type Data = Record<string, unknown>;
type Choice = [value: string, label: string];
type FieldKind = 'text' | 'textarea' | 'select' | 'image' | 'number' | 'date' | 'boolean' | 'order' | 'social';
export const additionKinds = ['page', 'section', 'faq', 'product', 'service', 'article'] as const;
export type AdditionKind = typeof additionKinds[number];
export const isAdditionKind = (value: string): value is AdditionKind => additionKinds.some(kind => kind === value);
export type Addition = { kind: AdditionKind; slug?: string; title: string; summary?: string; body: string; date?: string };
export type Field = { path: string; label: string; value: string; kind: FieldKind; limit: number; optional: boolean; choices?: Choice[] };
type Entry = { id: string; label: string; fields: Field[] };
type Group = { id: string; label: string; icon: string; entries: Entry[]; additions?: AdditionKind[]; note?: string };
export type EditorModel = { groups: Group[]; media: string[] };
export type PreviewPage = { path: string; label: string; locale: string; key: string; group: string; entry: string; labelPath?: string; titlePath?: string };

export const localImage = /^\/site-assets\/[a-z0-9][a-z0-9-]*\.(?:webp|png|jpg)$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const catalogAdditions = { product: 'products', service: 'services', article: 'blog' } as const;
const locales = { 'tr-TR': 'Türkçe', 'de-DE': 'Deutsch', en: 'English' };
const reservedPagePaths: Record<string, Set<string>> = {
  'tr-TR': new Set(['hizmetler', 'urunler', 'sss', 'hakkimizda', 'iletisim', 'teklif', 'randevu', 'siparis', 'gizlilik', 'yasal-bilgiler']),
  'de-DE': new Set(['leistungen', 'produkte', 'fragen', 'ueber-uns', 'kontakt', 'angebot', 'termin', 'bestellung', 'datenschutz', 'impressum']),
  en: new Set(['services', 'products', 'faq', 'about', 'contact', 'quote', 'appointment', 'order', 'privacy', 'legal']),
};
const reservedCommonPaths = new Set(['api', 'mcp', 'preview', 'lang', 'anahtar', 'blog']);
const core = {
  tr: { home: 'Ana sayfa', services: 'Hizmetler', products: 'Ürünler', about: 'Hakkımızda', faq: 'SSS', contact: 'İletişim',
    quote: 'Teklif', extension: 'Ek sayfa', blog: 'Yazılar', actions: 'Çağrı düğmeleri', visit: 'Ziyaret' },
  de: { home: 'Startseite', services: 'Leistungen', products: 'Produkte', about: 'Über uns', faq: 'FAQ', contact: 'Kontakt',
    quote: 'Angebot', extension: 'Zusatzseite', blog: 'Beiträge', actions: 'Aktionslinks', visit: 'Besuch' },
  en: { home: 'Home', services: 'Services', products: 'Products', about: 'About', faq: 'FAQ', contact: 'Contact',
    quote: 'Quote', extension: 'Additional page', blog: 'Articles', actions: 'Action links', visit: 'Visit' },
};

function data(value: unknown): Data {
  return value !== null && typeof value === 'object' ? value as Data : {};
}

function rows(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function at(source: unknown, path: string) {
  return path.split('.').reduce<unknown>((node, key) => data(node)[key], source);
}

function label(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function options(value: unknown): Choice[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string').map(item => [item, item]);
  return Object.entries(data(value)).map(([key, item]) => [key, label(typeof item === 'string' ? item : data(item).label, key)]);
}

function imageValues(value: unknown, result = new Set<string>()) {
  if (typeof value === 'string' && localImage.test(value)) result.add(value);
  else if (value !== null && typeof value === 'object') Object.values(value).forEach(item => imageValues(item, result));
  return result;
}

export function editorModel(source: Data, catalog: unknown, locale = 'en', socialProfiles: Record<string, string> = {}, previewPages: PreviewPage[] = []): EditorModel {
  const copy = editorLabels(locale);
  const keys = core[locale as keyof typeof core] ?? core.en;
  const names = keys as Record<string, string>;
  const titleOf = (item: unknown, fallback: string) => label(data(item).title ?? data(item).name ?? data(item).question, fallback);
  const make = (path: string, name: string, kind: FieldKind = 'text', limit = 160, optional = false, choices?: Choice[]): Field => {
    const raw = at(source, path);
    return { path, label: name, kind, value: ['string', 'number', 'boolean'].includes(typeof raw) ? String(raw) : '', limit, optional, choices };
  };
  const area = (path: string, name: string, limit = 4000) => make(path, name, 'textarea', limit);
  const short = (path: string, name: string, limit = 160) => make(path, name, 'text', limit, true);
  const choice = (path: string, name: string, values: Choice[], optional = false) => make(path, name, 'select', 160, optional, values);
  const variant = (path: string, name: string, group: string, optional = true) => choice(path, name, options(at(catalog, 'variants.' + group)), optional);
  const image = (path: string, name: string, optional = true): Field[] => [
    make(path + '.url', name, 'image', 2048, optional), make(path + '.alt', copy.alt, 'text', 160, optional),
  ];
  const entry = (id: string, name: string, fields: Field[]): Entry => ({ id, label: name, fields });
  const list = (path: string, category: string, build: (path: string, item: Data) => Field[]) =>
    rows(at(source, path)).map((item, index) => {
      const current = path + '.' + index;
      return entry(current, `${category} · ${titleOf(item, String(index + 1))}`, build(current, data(item)));
    });
  const order = (path: string, name: string, describe: (row: unknown) => string): Field[] => {
    const sourceRows = rows(at(source, path));
    if (sourceRows.length < 2) return [];
    const choices: Choice[] = sourceRows.map((item, index) => [String(index), describe(item)]);
    return [{ ...make(path, name, 'order', 512), choices, value: JSON.stringify(choices.map(([id]) => id)) }];
  };

  const coreFields = (prefix = '') => [
    make(prefix + 'tagline', copy.tagline), area(prefix + 'description', copy.description, 340),
    area(prefix + 'about', copy.about), make(prefix + 'serviceArea', copy.area),
    short(prefix + 'productsLabel', copy.productLabel),
  ];
  const linkFields = (path: string, target: string, max: number) => at(source, path)
    ? [make(path + '.label', copy.button, 'text', target === 'path' ? 160 : 100),
      make(path + '.' + target, copy.link, 'text', max)]
    : [];
  const extraImages = (path: string, item: Data) => rows(item.images)
    .flatMap((_, index) => image(`${path}.images.${index}`, `${copy.image} ${index + 1}`, false));
  const pageEntries = (prefix = '') => list(prefix + 'contentPages', copy.page, (path, item) => [
    make(path + '.title', copy.title), area(path + '.summary', copy.summary, 340),
    ...rows(item.sections).flatMap((_, index) => [
      make(`${path}.sections.${index}.title`, `${copy.section} ${index + 1} · ${copy.title}`),
      area(`${path}.sections.${index}.body`, `${copy.section} ${index + 1} · ${copy.body}`),
      ...linkFields(`${path}.sections.${index}.action`, 'path', 180),
    ]),
    ...extraImages(path, item),
    ...rows(data(item.links).items).flatMap((_, index) => linkFields(`${path}.links.items.${index}`, 'path', 180)),
  ]);
  const sectionEntries = list('sections', copy.section, (path, item) => [
    make(path + '.title', copy.title), area(path + '.body', copy.body),
    ...image(path + '.image', copy.image), short(path + '.imageCaption', copy.imageCaption, 80),
    ...extraImages(path, item), variant(path + '.variant', copy.sectionLayout, 'section'),
    ...(item.action ? [make(path + '.action.label', copy.button)] : []),
    ...rows(item.items).flatMap((_, index) => [
      make(`${path}.items.${index}.title`, `${copy.title} ${index + 1}`), area(`${path}.items.${index}.body`, `${copy.body} ${index + 1}`),
    ]),
    ...rows(data(item.gallery).slides).flatMap((_, index) => [
      make(`${path}.gallery.slides.${index}.title`, `${copy.title} ${index + 1}`),
      area(`${path}.gallery.slides.${index}.text`, `${copy.body} ${index + 1}`, 340),
      ...image(`${path}.gallery.slides.${index}.image`, `${copy.image} ${index + 1}`, false),
    ]),
  ]);
  const collections = options(at(catalog, 'pagePlans.collections')).map(([key]) => key);
  const categories = collections.length ? collections : ['products', 'services', 'blog'];
  const collectionLabel = (category: string) => previewPages.find(page => page.locale === source.locale && page.labelPath === 'pageLabels.' + category)?.label
    ?? names[category] ?? category;
  const catalogEntries = categories.flatMap(category => list(category, collectionLabel(category), (path, item) => [
    make(path + '.name', copy.name), area(path + '.summary', copy.summary, 340), area(path + '.body', copy.body),
    ...image(path + '.image', copy.image), short(path + '.imageCaption', copy.imageCaption, 80),
    ...extraImages(path, item),
    ...(category === 'products' ? [variant(path + '.detailVariant', copy.detailLayout, 'productDetail')] : []),
    ...(['blog', 'projects', 'news', 'articles'].includes(category) ? [variant(path + '.detailVariant', copy.detailLayout,
      ({ blog: 'blogDetail', projects: 'projectDetail', news: 'newsDetail', articles: 'articleDetail' } as Record<string, string>)[category])] : []),
    ...(typeof item.publishedOn === 'string' ? [make(path + '.publishedOn', copy.date, 'date', 10)] : []),
    ...(category === 'products' && item.price ? [make(path + '.price.amountMinor', copy.price, 'number', 9),
      choice(path + '.price.currency', copy.currency, options(['EUR', 'TRY', 'USD']))] : []),
    ...(item.detailAction ? [make(path + '.detailAction.label', copy.button, 'text', 100)] : []),
  ]));
  const navigation = data(at(source, 'presentation.navigation'));
  const layoutName = (item: unknown) => {
    const value = typeof item === 'string' ? item : label(data(item).label, '');
    if (value.startsWith('section-')) {
      const section = rows(source.sections).find(row => 'section-' + data(row).id === value);
      return titleOf(section, value);
    }
    return names[value] ?? value;
  };
  const heroOptions = options(copy.heroOptions).filter(([id]) => source.catalogVersion === 1 ? id !== 'carousel' : id !== 'inverse');
  const design = [
    ...(at(source, 'presentation.composition') ? [] : [choice('style.hero', copy.heroLayout, heroOptions)]),
    choice('style.theme', copy.theme, options(['forest', 'sand', 'ocean', 'plum', 'slate'])),
    choice('style.menu', copy.menu, options(['inline', 'centered', 'split', 'stacked'])),
    variant('style.footer', copy.footer, 'footer', false),
    choice('style.motion', copy.motion, options({ off: copy.off, fade: 'Fade', rise: 'Rise' })),
    choice('presentation.tone', copy.tone, options({ light: 'Light', dark: 'Dark' }), true),
    variant('presentation.faq', copy.faq, 'faq'),
    variant('presentation.products', copy.products, 'products'),
    variant('presentation.blog', copy.blog, 'blog'),
    variant('presentation.contact', copy.contactLayout, 'contact'),
    choice('presentation.languageSwitcher', copy.switcher, options(at(catalog, 'languages.switchers')), true),
    ...order('homeOrder', copy.sectionOrder, layoutName),
  ];
  const nav = navigation.layout ? [
    choice('presentation.navigation.layout', copy.navigation, options(at(catalog, 'navigation.layouts'))),
    choice('presentation.navigation.size', copy.size, options(at(catalog, 'navigation.sizes')), true),
    choice('presentation.navigation.scroll', copy.scroll, options(at(catalog, 'navigation.scroll')), true),
    short('presentation.navigation.actionLabel', copy.navAction, 80),
    short('presentation.navigation.brandName', copy.brand, 100), short('presentation.navigation.brandDetail', copy.description, 80),
    ...rows(navigation.items).flatMap((item,index) => typeof data(item).section === 'string'
      ? [make(`presentation.navigation.items.${index}.label`, `${copy.navigation} · ${layoutName(item)}`, 'text', 80)] : []),
    ...order('presentation.navigation.items', copy.navOrder, layoutName),
  ] : [];
  const footer = at(source, 'presentation.footerDesign') ? [
    choice('presentation.footerDesign.layout', copy.footer, options(at(catalog, 'footer.layouts'))),
    short('presentation.footerDesign.title', copy.footerTitle), short('presentation.footerDesign.text', copy.footerText, 280),
    short('presentation.footerDesign.eyebrow', copy.imageCaption, 80), short('presentation.footerDesign.imageCaption', copy.imageCaption, 80),
    ...rows(at(source, 'presentation.footerDesign.linkGroups')).flatMap((item,index) => [
      make(`presentation.footerDesign.linkGroups.${index}.title`, `${copy.footer} · ${copy.title}`),
      ...rows(data(item).links).map((_,position) => make(`presentation.footerDesign.linkGroups.${index}.links.${position}.label`, copy.link, 'text', 100)),
    ]),
  ] : [];
  const contactFields = (prefix: string) => [short(prefix + '.telephone', copy.telephone, 16), short(prefix + '.telephone2', copy.telephone + ' 2', 16),
    short(prefix + '.email', copy.email, 254), short(prefix + '.email2', copy.email + ' 2', 254),
    short(prefix + '.whatsapp', copy.whatsapp, 16), short(prefix + '.mapUrl', copy.map, 2048)];
  const socialFields = options(at(catalog, 'contactChannels.socialLabels')).map(([key, name]) => ({
    ...make('contact.social.' + key, name, 'social', 512, true), value: socialProfiles[key] ?? '',
  }));
  const socialVisibility = options(at(catalog, 'socialButtons.visibility')).map(([key, name]): Choice => [
    key, ({ configured: copy.showProfiles, placeholders: copy.showPending, hidden: copy.hideProfiles } as Record<string, string>)[key] ?? name,
  ]);
  const canIndex = !source.demo && Boolean(source.business && source.legal)
    && Object.values(data(source.localizations)).every(content => Boolean(data(content).legal));
  const seo = ['aiSearch', 'aiTraining', 'llms', ...(canIndex ? ['index'] as const : [])].map(key =>
    make('seo.' + key, copy[key as 'aiSearch' | 'aiTraining' | 'llms' | 'index'], 'boolean', 5));
  const editorText = pageEditingLabels(locale);
  const pageLabels = [String(source.locale), ...Object.keys(data(source.localizations))].map((language, index) => {
    const prefix = index ? `localizations.${language}.pageLabels.` : 'pageLabels.';
    const available = previewPages.filter(page => page.locale === language && page.labelPath);
    const fields = options(at(catalog, 'navigation.labelKeys')).filter(([key]) => !previewPages.length || available.some(page => page.labelPath === prefix + key))
      .map(([key]) => short(prefix + key, available.find(page => page.labelPath === prefix + key)?.label ?? names[key] ?? key, 80));
    return entry(index ? `page-labels-${language}` : 'page-labels', index
      ? `${editorText.menuLabels} · ${locales[language as keyof typeof locales] ?? language}` : editorText.menuLabels, fields);
  }).filter(item => item.fields.length);
  const planEntries = (prefix = '') => list(prefix + 'pagePlans', editorText.pagePlan, (path, item) =>
    rows(item.blocks).flatMap((block, index) => data(block).kind === 'primary' ? [] : [
      short(`${path}.blocks.${index}.title`, `${copy.section} ${index} · ${copy.title}`),
      ...(data(block).kind === 'text' ? [area(`${path}.blocks.${index}.body`, `${copy.section} ${index} · ${copy.body}`)] : []),
    ])).filter(item => item.fields.length).map(item => ({ ...item, label: `${editorText.pagePlan} · ${label(at(source, item.id + '.page'), item.label)}` }));
  const groups: Group[] = [
    { id: 'general', label: copy.general, icon: 'article-line', entries: [entry('home', copy.editorial, [
      make('brand', copy.brand), ...coreFields(), short('presentation.heroCaption', copy.imageCaption, 80),
      short('heroAction.label', copy.button), short('heroAction.url', copy.link, 2048),
    ])] },
    { id: 'media', label: copy.media, icon: 'image-2-line', entries: [
      entry('hero', copy.hero, [
        ...image('heroImage', copy.hero), ...rows(at(source, 'heroCarousel.slides'))
          .flatMap((_, index) => image('heroCarousel.slides.' + index, `${copy.image} ${index + 1}`, false)),
      ]), entry('logo', copy.logo, image('logo', copy.logo)),
      entry('footer', copy.footerImage, image('footerImage', copy.footerImage)),
    ] },
    { id: 'pages', label: copy.pages, icon: 'pages-line', entries: [...pageEntries(), ...sectionEntries, ...planEntries()],
      additions: [...(rows(source.contentPages).length < 12 ? ['page' as const] : []),
        ...(sectionEntries.length < 15 && rows(source.homeOrder).length < 20 ? ['section' as const] : [])] },
    { id: 'catalog', label: copy.catalog, icon: 'store-2-line', entries: catalogEntries,
      additions: (['product', 'service', 'article'] as const).filter(kind => rows(source[catalogAdditions[kind]]).length < 80) },
    { id: 'questions', label: copy.questions, icon: 'question-answer-line',
      entries: list('faq', copy.question, path => [make(path + '.question', copy.question), area(path + '.answer', copy.answer)]),
      additions: rows(source.faq).length < 40 ? ['faq'] : [] },
    { id: 'design', label: copy.design, icon: 'layout-line', entries: [
      ...pageLabels, entry('design', copy.design, design), ...(nav.length ? [entry('navigation', copy.navigation, nav)] : []),
      ...(footer.length ? [entry('footer', copy.footer, footer)] : []),
    ] },
    { id: 'contact', label: copy.contact, icon: 'contacts-book-line', entries: [
      entry('contacts', copy.contact, [...contactFields('contact'), ...seo]),
      ...(socialFields.length ? [entry('social', copy.social, [
        choice('presentation.socialButtons.visibility', copy.socialVisibility, socialVisibility, true), ...socialFields,
      ])] : []),
      ...(source.business ? [entry('business', copy.business, [
        make('business.street', copy.address), make('business.city', copy.city),
        make('business.postalCode', copy.postal), ...contactFields('business'),
      ])] : []),
      ...(source.legal ? [entry('legal', copy.legal, [area('legal.notice', copy.notice), area('legal.privacy', copy.privacy)])] : []),
    ], note: canIndex ? undefined : copy.indexingUnavailable },
    { id: 'languages', label: copy.languages, icon: 'translate-2',
      entries: Object.keys(data(source.localizations)).filter(key => Object.hasOwn(locales, key)).flatMap(key => {
        const path = `localizations.${key}.`;
        const language = locales[key as keyof typeof locales];
        const translations = categories.flatMap(category =>
          Object.entries(data(at(source, path + category))).filter(([id]) => slugPattern.test(id)).map(([id, item]) => {
            const field = path + category + '.' + id;
            return entry(field, `${language} · ${collectionLabel(category)} · ${titleOf(item, id)}`, [
              make(field + '.name', copy.name), area(field + '.summary', copy.summary, 340),
              area(field + '.body', copy.body), short(field + '.detailActionLabel', copy.button),
            ]);
          }));
        return [
          entry(key, language, [...coreFields(path), short(path + 'heroActionLabel', copy.button)]),
          ...(at(source, path + 'legal') ? [entry(path + 'legal', `${language} · ${copy.legal}`,
            [area(path + 'legal.notice', copy.notice), area(path + 'legal.privacy', copy.privacy)])] : []),
          ...pageEntries(path), ...planEntries(path),
          ...translations,
          ...list(path + 'sections', language + ' · ' + copy.section, field => [
            make(field + '.title', copy.title), area(field + '.body', copy.body),
          ]),
          ...list(path + 'faq', language + ' · ' + copy.question, field => [
            make(field + '.question', copy.question), area(field + '.answer', copy.answer),
          ]),
        ];
      }) },
  ];
  for (const group of groups) {
    for (const item of group.entries) item.fields = item.fields.filter(field => field.kind !== 'select' || field.choices?.length);
  }
  return { groups, media: [...imageValues(source)].slice(0, 100) };
}

export class InvalidEditorChange extends Error {}

function set(source: Data, path: string, value: unknown) {
  const parts = path.split('.');
  const last = parts.pop()!;
  let node = source;
  for (const key of parts) {
    if (node[key] === null || typeof node[key] !== 'object') node[key] = {};
    node = data(node[key]);
  }
  if (value === undefined) delete node[last];
  else node[last] = value;
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string' || value.length > max) throw new InvalidEditorChange();
  return value.trim();
}

export function applyEditorChanges(source: Data, catalog: unknown, changes: unknown, addition?: Addition, socialProfiles?: Record<string, string>) {
  if (changes === null || typeof changes !== 'object' || Array.isArray(changes)) throw new InvalidEditorChange();
  const updates = Object.entries(changes);
  if (updates.length > 200) throw new InvalidEditorChange();
  const rules = new Map(editorModel(source, catalog, 'en', socialProfiles).groups.flatMap(group => group.entries.flatMap(item => item.fields))
    .map(field => [field.path, field]));
  updates.sort(([left], [right]) => Number(rules.get(left)?.kind === 'order') - Number(rules.get(right)?.kind === 'order'));
  const config = structuredClone(source);
  const optionalObjects = new Set<string>();
  for (const [path, raw] of updates) {
    const field = rules.get(path);
    if (!field) throw new InvalidEditorChange();
    const value = cleanText(raw, field.limit);
    if (value === field.value) continue;
    if (path.startsWith('presentation.') && !config.presentation) config.presentation = { version: 1 };
    if (field.kind === 'image' || path.endsWith('.alt') || path.startsWith('heroAction.')) {
      optionalObjects.add(path.slice(0, path.lastIndexOf('.')));
    }
    if (!value) {
      if (!field.optional) throw new InvalidEditorChange();
      set(config, path, field.kind === 'social' ? false : undefined);
      continue;
    }
    if (field.kind === 'select' && !field.choices?.some(([id]) => id === value)) throw new InvalidEditorChange();
    if (field.kind === 'boolean' && value !== 'true' && value !== 'false') throw new InvalidEditorChange();
    if (field.kind === 'number' && !/^\d+$/.test(value)) throw new InvalidEditorChange();
    if (field.kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new InvalidEditorChange();
    if (field.kind === 'image' && !localImage.test(value) && !/^https:\/\//.test(value)) throw new InvalidEditorChange();
    if (field.kind === 'order') {
      let indices;
      try { indices = JSON.parse(value); } catch { throw new InvalidEditorChange(); }
      const before = rows(at(source, path));
      const current = rows(at(config, path));
      if (!Array.isArray(indices) || indices.length !== before.length || new Set(indices).size !== before.length ||
          !indices.every(index => typeof index === 'string' && field.choices?.some(([id]) => id === index))) throw new InvalidEditorChange();
      set(config, path, indices.map(index => current[Number(index)]));
      continue;
    }
    set(config, path, field.kind === 'boolean' ? value === 'true' : field.kind === 'number' ? Number(value) : value);
  }
  for (const path of optionalObjects) {
    if (Object.keys(data(at(config, path))).length === 0) set(config, path, undefined);
  }
  const created = addition ? addContent(config, addition) : undefined;
  return { config, created };
}

function addContent(config: Data, addition: Addition) {
  const title = cleanText(addition.title, 160);
  const body = cleanText(addition.body, 4000);
  if (!title || !body) throw new InvalidEditorChange();
  if (addition.kind === 'faq') {
    const faq = rows(config.faq);
    if (faq.length >= 40) throw new InvalidEditorChange();
    config.faq = [...faq, { question: title, answer: body }];
    return 'faq.' + faq.length;
  }
  const slug = cleanText(addition.slug, 64);
  if (!slugPattern.test(slug)) throw new InvalidEditorChange();
  if (addition.kind !== 'section') {
    const key = addition.kind === 'page' ? 'contentPages' : catalogAdditions[addition.kind];
    if (!key) throw new InvalidEditorChange();
    if (key === 'contentPages' && (reservedCommonPaths.has(slug) ||
        reservedPagePaths[String(config.locale)]?.has(slug))) throw new InvalidEditorChange();
    const entries = rows(config[key]);
    const summary = cleanText(addition.summary, 340);
    if (!summary || entries.length >= (key === 'contentPages' ? 12 : 80) ||
        entries.some(row => data(row).slug === slug)) throw new InvalidEditorChange();
    const item = key === 'contentPages'
      ? { slug, title, summary, sections: [{ id: 'content', title, body }] }
      : { slug, name: title, summary, body, ...(key === 'blog' ? { publishedOn: cleanText(addition.date, 10) } : {}) };
    config[key] = [...entries, item];
    return key + '.' + entries.length;
  }
  const sections = rows(config.sections);
  const order = rows(config.homeOrder);
  if (sections.length >= 15 || order.length >= 20 || sections.some(row => data(row).id === slug)) throw new InvalidEditorChange();
  config.sections = [...sections, { id: slug, title, body }];
  if (Array.isArray(config.homeOrder)) config.homeOrder = [...order, 'section-' + slug];
  return 'sections.' + sections.length;
}
