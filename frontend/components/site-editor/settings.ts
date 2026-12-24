export type Widget = { kind: string; layout: string; side: string };
export type FeatureKey = 'popup' | 'campaign' | 'ad' | 'analytics' | 'tagManager';
export const features: FeatureKey[] = ['popup', 'campaign', 'ad', 'analytics', 'tagManager'];
export type Feature = {
  title?: string; text?: string; variant?: string; sponsor?: string; startsOn?: string; endsOn?: string;
  action?: { label: string; href: string }; trigger?: string; delayMs?: number;
  measurementId?: string; containerId?: string; purpose?: string;
};
export type StudioSettings = {
  fields: { path: string; label: string[]; value: string; options: [string, string][]; optional: boolean; type?: 'hex'; tab: 'design' | 'motion' }[];
  widgets: Widget[];
  widgetOptions: { kinds: string[]; layouts: string[] };
  marketing: Partial<Record<FeatureKey, Feature | null>>;
  marketingVariants: Record<'popup' | 'campaign' | 'ad', string[]>;
};

const original = {
  automatic: ['Otomatik', 'Automatisch', 'Automatic'],
  sections: ['Düzenleme alanları', 'Bearbeitungsbereiche', 'Editing sections'], replay: ['Açılışı oynat', 'Startanimation abspielen', 'Replay opening'],
  h1: ['Tasarım', 'Design', 'Design'], motion: ['Hareket ve widget', 'Animation und Widgets', 'Motion and widgets'],
  marketing: ['Pazarlama ve ölçüm', 'Marketing und Messung', 'Marketing and measurement'],
  export: ['Siteyi indir', 'Website herunterladen', 'Download website'],
  exportHelp: ['Seçili sürümün kodları ve manifesti pakete girer. Sunucunuzun türüne göre bir paket seçin.',
    'Das Paket enthält Code und Manifest der gewählten Version. Wählen Sie das Paket passend zu Ihrem Server.',
    'The package includes the code and manifest of the selected revision. Choose the package that matches your server.'],
  origin: ['Hedef alan adı', 'Zieldomain', 'Destination domain'],
  static: ['Statik HTML, CSS ve JS', 'Statisches HTML, CSS und JS', 'Static HTML, CSS and JS'],
  php: ['PHP ve MySQL', 'PHP und MySQL', 'PHP and MySQL'],
  forms: ['MySQL form kaydını ekle', 'Formulare mit MySQL aktivieren', 'Include MySQL form storage'],
  type: ['Paket türü', 'Pakettyp', 'Package type'], zip: ['ZIP indir', 'ZIP laden', 'Download ZIP'],
  default: ['Varsayılan', 'Standard', 'Default'], on: ['Etkin', 'Aktiv', 'Enabled'], off: ['Kapalı', 'Aus', 'Off'],
  location: ['Kenar', 'Seite', 'Side'], layout: ['Görünüm', 'Layout', 'Layout'],
  region: ['Widget’lar', 'Widgets', 'Widgets'], contact: ['İletişim', 'Kontakt', 'Contact'],
  booking: ['Randevu', 'Termin', 'Booking'], directions: ['Yol tarifi', 'Anfahrt', 'Directions'], reviews: ['Yorumlar', 'Bewertungen', 'Reviews'],
  left: ['Sol', 'Links', 'Left'], right: ['Sağ', 'Rechts', 'Right'],
  edge: ['Kenar düğmesi', 'Seitenleiste', 'Edge button'], bubble: ['Yuvarlak simge', 'Rundes Symbol', 'Bubble'], panel: ['Panel', 'Panel', 'Panel'],
  popup: ['Pop-up', 'Pop-up', 'Pop-up'], campaign: ['Kampanya', 'Kampagne', 'Campaign'], ad: ['Sponsorlu reklam', 'Gesponserte Anzeige', 'Sponsored ad'],
  analytics: ['Google Analytics 4', 'Google Analytics 4', 'Google Analytics 4'], tagManager: ['Google Tag Manager', 'Google Tag Manager', 'Google Tag Manager'],
  title: ['Başlık', 'Titel', 'Title'], text: ['Açıklama', 'Beschreibung', 'Description'],
  sponsor: ['Sponsor', 'Sponsor', 'Sponsor'], action: ['Düğme metni', 'Schaltflächentext', 'Button label'],
  link: ['Düğme bağlantısı', 'Schaltflächenlink', 'Button URL'], start: ['Başlangıç', 'Beginn', 'Start'], end: ['Bitiş', 'Ende', 'End'],
  trigger: ['Açılma biçimi', 'Auslöser', 'Trigger'], delayValue: ['Gecikme (ms)', 'Verzögerung (ms)', 'Delay (ms)'],
  manual: ['Düğme ile', 'Per Schaltfläche', 'By button'], delay: ['Gecikmeli', 'Zeitgesteuert', 'Timed'],
  center: ['Ortada', 'Zentriert', 'Centered'], corner: ['Köşede', 'In der Ecke', 'Corner'], banner: ['Şerit', 'Banner', 'Banner'], card: ['Kart', 'Karte', 'Card'],
  gaId: ['GA4 ölçüm kimliği', 'GA4-Mess-ID', 'GA4 measurement ID'], gtmId: ['GTM kapsayıcı kimliği', 'GTM-Container-ID', 'GTM container ID'],
  consent: ['İzin kategorisi', 'Einwilligungskategorie', 'Consent category'], statistics: ['İstatistik', 'Statistik', 'Analytics'],
  marketingOnly: ['Pazarlama', 'Marketing', 'Marketing'],
  unavailable: ['Site ayarları yüklenemedi.', 'Die Website-Einstellungen konnten nicht geladen werden.', 'Site settings could not be loaded.'],
  invalid: ['Değerleri ve zorunlu alanları kontrol edin.', 'Prüfen Sie die Werte und Pflichtfelder.', 'Check the values and required fields.'],
};
export const languageIndex = (locale: string) => locale === 'tr' ? 0 : locale === 'de' ? 1 : 2;
export function settingsCopy(locale: string) {
  const index = languageIndex(locale);
  return Object.fromEntries(Object.entries(original).map(([key, value]) => [key, value[index]])) as Record<keyof typeof original, string>;
}
