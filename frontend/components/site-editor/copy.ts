const copy = {
  tr: {
    sites: 'Sitelerim', projects: 'Müşteri projeleri', account: 'Hesabım', empty: 'Henüz hesabınıza atanmış bir site yok.',
    open: 'Siteyi düzenle', title: 'Ana başlık', description: 'Kısa açıklama', image: 'Ana görselin dosya yolu',
    alt: 'Görsel açıklaması', faq: 'Sık sorulan sorular düzeni', standard: 'Mevcut düzen', save: 'Taslağı kaydet', preview: 'Site önizlemesi', draft: 'Taslak', live: 'Yayındaki sürüm',
    history: 'Sürüm geçmişi', publish: 'Yayına al', rollback: 'Bu sürüme dön', confirm: 'Önizlemeyi inceledim ve bu sürümü onaylıyorum.',
    saved: 'Taslak kaydedildi.', published: 'Sürüm etkinleştirildi.', failed: 'İşlem tamamlanamadı.',
    conflict: 'Bir başka oturumda yayın değişti. Güncel sürümü açıp tekrar deneyin.',
    editText: 'Metni düzenle', editImage: 'Görseli değiştir', close: 'Kapat', apply: 'Uygula',
    desktop: 'Masaüstü', mobile: 'Mobil', content: 'Site içeriği', viewport: 'Önizleme genişliği',
  },
  de: {
    sites: 'Meine Websites', projects: 'Kundenprojekte', account: 'Mein Konto', empty: 'Ihrem Konto ist noch keine Website zugewiesen.',
    open: 'Website bearbeiten', title: 'Hauptüberschrift', description: 'Kurzbeschreibung', image: 'Dateipfad des Hauptbilds',
    alt: 'Bildbeschreibung', faq: 'FAQ-Layout', standard: 'Aktuelles Layout', save: 'Entwurf speichern', preview: 'Website-Vorschau', draft: 'Entwurf', live: 'Veröffentlichte Version',
    history: 'Versionsverlauf', publish: 'Veröffentlichen', rollback: 'Diese Version wiederherstellen', confirm: 'Ich habe die Vorschau geprüft und bestätige diese Version.',
    saved: 'Entwurf gespeichert.', published: 'Version aktiviert.', failed: 'Der Vorgang konnte nicht abgeschlossen werden.',
    conflict: 'Die veröffentlichte Version wurde geändert. Öffnen Sie die aktuelle Version und versuchen Sie es erneut.',
    editText: 'Text bearbeiten', editImage: 'Bild ändern', close: 'Schließen', apply: 'Anwenden',
    desktop: 'Desktop', mobile: 'Mobil', content: 'Website-Inhalt', viewport: 'Vorschaubreite',
  },
  en: {
    sites: 'My websites', projects: 'Customer projects', account: 'My account', empty: 'There are no websites assigned to your account yet.',
    open: 'Edit website', title: 'Main heading', description: 'Short description', image: 'Main image file path',
    alt: 'Image description', faq: 'FAQ layout', standard: 'Current layout', save: 'Save draft', preview: 'Website preview', draft: 'Draft', live: 'Published version',
    history: 'Revision history', publish: 'Publish', rollback: 'Restore this version', confirm: 'I reviewed the preview and approve this version.',
    saved: 'Draft saved.', published: 'Revision activated.', failed: 'The operation could not be completed.',
    conflict: 'Another session changed the published version. Open the current version and try again.',
    editText: 'Edit text', editImage: 'Change image', close: 'Close', apply: 'Apply',
    desktop: 'Desktop', mobile: 'Mobile', content: 'Website content', viewport: 'Preview width',
  },
};

export function editorCopy(locale: string) {
  return copy[locale as keyof typeof copy] ?? copy.en;
}

export type EditorCopy = ReturnType<typeof editorCopy>;
