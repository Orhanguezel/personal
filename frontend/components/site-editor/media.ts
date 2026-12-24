export const maxUploadBytes = 8 * 1024 * 1024;
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const uploadedImage = /^\/site-assets\/upload-[a-f0-9]{64}\.webp$/;

export function uploadText(locale: string) {
  if (locale === 'tr') return {
    pick: 'Cihazdan görsel seç', drop: 'veya buraya sürükle', help: 'JPG, PNG, WebP · En fazla 8 MB', address: 'Görsel adresi kullan',
    loading: 'Görsel yükleniyor…', ready: 'Görsel seçildi. Taslağı kaydedin.', uploaded: 'Yüklenen görsel',
    format: 'Geçerli bir JPG, PNG veya WebP dosyası seçin.', size: 'Görsel 8 MB sınırını aşıyor.',
    busy: 'Bir görsel yükleniyor. Biraz sonra tekrar deneyin.', full: 'Bu sitenin görsel yükleme sınırına ulaşıldı.',
    error: 'Görsel yüklenemedi. Tekrar deneyin.',
  };
  if (locale === 'de') return {
    pick: 'Bild vom Gerät auswählen', drop: 'oder hierher ziehen', help: 'JPG, PNG, WebP · Bis zu 8 MB', address: 'Bildadresse verwenden',
    loading: 'Bild wird hochgeladen…', ready: 'Bild ausgewählt. Speichern Sie den Entwurf.', uploaded: 'Hochgeladenes Bild',
    format: 'Wählen Sie eine gültige JPG-, PNG- oder WebP-Datei.', size: 'Das Bild ist größer als 8 MB.',
    busy: 'Ein Bild wird hochgeladen. Versuchen Sie es gleich erneut.', full: 'Das Upload-Limit dieser Website wurde erreicht.',
    error: 'Das Bild konnte nicht hochgeladen werden. Versuchen Sie es erneut.',
  };
  return {
    pick: 'Choose an image from your device', drop: 'or drop it here', help: 'JPG, PNG, WebP · Up to 8 MB', address: 'Use an image address',
    loading: 'Uploading image…', ready: 'Image selected. Save the draft to keep it.', uploaded: 'Uploaded image',
    format: 'Choose a valid JPG, PNG, or WebP file.', size: 'The image exceeds the 8 MB limit.',
    busy: 'An image is uploading. Try again shortly.', full: 'This website has reached its image upload limit.',
    error: 'The image could not be uploaded. Try again.',
  };
}
