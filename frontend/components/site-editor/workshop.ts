export type Highlights = Record<string, unknown>;
export type WorkshopSelection = {templateId:string; bands:Record<string,string>; highlights:Highlights};
export type Workshop = {
  selection: WorkshopSelection;
  templates:{id:string; name:string; accent:string; background:string; cover:string; bands:Record<string,string>}[];
  labels:Record<string,string>; variants:Record<string,Record<string,string>>; active:Record<string,string>;
};

export function workshopText(locale:string) {
  const language = locale.split('-')[0];
  const t = (tr:string, de:string, en:string) => language==='tr' ? tr : language==='de' ? de : en;
  const labels:Record<string,string> = {
    template:t('Tasarım ve Şablonlar','Design und Vorlagen','Design and templates'),
    templates:t('Şablonlar','Vorlagen','Templates'), variants:t('Bölümler','Abschnitte','Sections'),
    details:t('Servis içeriği','Werkstattinhalte','Workshop content'),
    hint:t('Seçtiğiniz düzen kendi bilgilerinizle önizlenir. Yayın için önce taslağı kaydedin.',
      'Die Vorschau verwendet Ihre eigenen Daten. Speichern Sie vor der Veröffentlichung einen Entwurf.',
      'Preview with your own business details. Save a draft before publishing.'),
    off:t('Kapalı','Aus','Off'), reset:t('Şablon düzenine dön','Vorlagenlayout zurücksetzen','Reset layout'),
    restore:t('Tasarım değişikliklerini geri al','Designänderungen verwerfen','Discard design changes'),
    empty:t('İçerik gereken düzenler bilgileri eklediğinizde görünür. Kapalı seçiminde varsa standart düzen kullanılır.',
      'Abschnitte mit fehlenden Angaben erscheinen erst mit Inhalt. Bei „Aus“ gilt das Standardlayout, falls vorhanden.',
      'Sections appear when their content is available. Off uses the standard layout where available.'),
    title:t('Başlık','Titel','Title'), text:t('Açıklama','Beschreibung','Description'), label:t('Etiket','Beschriftung','Label'),
    hours:t('Çalışma saatleri','Öffnungszeiten','Opening hours'), note:t('Not','Hinweis','Note'),
    eyebrow:t('Üst başlık','Dachzeile','Eyebrow'), headlineAccent:t('Vurgulu başlık','Hervorgehobener Titel','Headline accent'),
    action:t('Ana düğme','Hauptschaltfläche','Main button'), menuAction:t('Menü düğmesi','Menüaktion','Menu button'),
    more:t('Devam bağlantısı','Weiterlesen','More link'), formTitle:t('Form başlığı','Formulartitel','Form title'),
    intro:t('Açılış ve düğmeler','Einstieg und Aktionen','Intro and buttons'), headings:t('Bölüm başlıkları','Überschriften','Headings'),
    portrait:t('İşletme görseli','Betriebsfoto','Business photo'), badges:t('Rozetler','Abzeichen','Badges'),
    values:t('İlkeler','Grundsätze','Values'), documents:t('Belgeler','Nachweise','Documents'),
    value:t('Değer','Wert','Value'), name:t('Ad','Name','Name'), url:t('Bağlantı','Link','Link'),
    icon:t('Simge','Symbol','Icon'), detail:t('Ek bilgi','Zusatzinfo','Details'), alt:t('Görsel açıklaması','Alternativtext','Image description'),
    image:t('Görsel','Bild','Image'), before:t('Önce','Vorher','Before'), after:t('Sonra','Nachher','After'),
    includes:t('Pakete dahil olanlar','Enthaltene Leistungen','Included services'),
    add:t('Ekle','Hinzufügen','Add'), remove:t('Kaldır','Entfernen','Remove'),
    select:t('İçerik alanı','Inhaltsbereich','Content area'), selected:t('Seçili','Ausgewählt','Selected'),
    required:t('Zorunlu alanları tamamlayın.','Bitte Pflichtfelder ausfüllen.','Complete the required fields.'),
    activate:t('Bölümü etkinleştir','Abschnitt aktivieren','Enable section'),
    frame:t('Sayfa stili','Seitenstil','Page style'), header:t('Üst menü','Kopfzeile','Header'),
    hero:t('Açılış','Titelbereich','Hero'), facts:t('Öne çıkan bilgiler','Kennzahlen','Key facts'),
    ticker:t('Kayan şerit','Laufband','Ticker'), services:t('Hizmetler','Leistungen','Services'),
    process:t('Servis adımları','Ablauf','Process'), packages:t('Hizmet paketleri','Servicepakete','Packages'),
    about:t('Hakkımızda','Über uns','About us'), areas:t('Hizmet bölgeleri','Einsatzgebiete','Service areas'),
    articles:t('Rehber','Ratgeber','Articles'), comparisons:t('Önce ve sonra','Vorher und nachher','Before and after'),
    gallery:t('Galeri','Galerie','Gallery'), faq:t('Sık sorulanlar','Häufige Fragen','FAQ'),
    actions:t('İletişim formu','Kontaktformular','Contact form'), rail:t('Kısayollar','Schnellzugriff','Shortcuts'),
    footer:t('Alt menü','Fußzeile','Footer'),
  };
  const names:Record<string,string[]> = {
    contrast:['Kontrast','Contrast'],tailored:['Abgestimmt','Tailored'],overlay:['Überlagert','Overlay'],solid:['Einfarbig','Solid'],
    panorama:['Panorama','Panorama'],cut:['Diagonale','Diagonal'],cinema:['Vollbild','Full screen'],arch:['Bogen','Arch'],sprint:['Sportlich','Sport'],
    columns:['Spalten','Columns'],ribbon:['Symbolleiste','Icon strip'],inline:['Kompakt','Inline'],marquee:['Lauftext','Scrolling text'],
    rows:['Zeilen','Rows'],cardgrid:['Kartenraster','Card grid'],posters:['Bildkacheln','Posters'],index:['Nummeriert','Numbered list'],
    profile:['Firmenprofil','Business profile'],pins:['Standortkarten','Location cards'],digest:['Zwei Spalten','Two columns'],
    sliders:['Schieberegler','Sliders'],masonry:['Versetzte Bilder','Masonry'],diptych:['Bildpaare','Image pairs'],
    split:['Geteilt','Split'],enquiry:['Anfrage','Enquiry'],edge:['Seitenleiste','Side rail'],directory:['Verzeichnis','Directory'],
    steps:['Schritte','Steps'],timeline:['Zeitleiste','Timeline'],plans:['Karten','Cards'],accordion:['Aufklappbar','Accordion'],
    tool:['Werkzeug','Tool'],clock:['Uhr','Clock'],calendar:['Kalender','Calendar'],pin:['Standort','Pin'],shield:['Schutz','Shield'],check:['Haken','Check'],chat:['Dialog','Chat'],
  };
  return {labels,option:(id:string,tr:string)=>language==='tr'?tr:names[id]?.[language==='de'?0:1]??id};
}
