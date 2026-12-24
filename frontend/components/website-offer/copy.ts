import type { WebsiteOffer } from './types';

export const copy = {
  tr: {
    home: 'Anasayfa', products: 'Ürünler', category: 'Web sitesi', preview: 'Canlı demoyu aç', breadcrumb: 'Sayfa konumu',
    price: 'Site fiyatı', examplePrice: 'Örnek fiyat', pendingPrice: 'Fiyat hazırlanıyor',
    productPrice: 'Tek seferlik fiyat', buy: 'Satın al',
    delivered: 'Teslim edilen site', editSite: 'Siteyi yönet',
    features: 'Öne çıkan özellikler', tech: 'Teknik altyapı', addons: 'Ek özellikler',
    performance: 'Performans ve görünürlük', accessibility: 'Erişilebilirlik', best: 'İyi uygulamalar',
    pendingAudit: 'Ölçüm bekleniyor', measured: 'Ölçüm', demoAudit: 'Puanlar bağlı demo adresinin ölçümüdür. Yayın sürümünde tekrar ölçülür.',
    cart: 'Sepet', account: 'Hesabım', base: 'Temel site', total: 'Toplam', add: 'Sepete ekle', update: 'Sepeti güncelle',
    remove: 'Sepeti boşalt', pay: 'Satın almayı incele',
    cartSummary: 'Sipariş özeti', emptyCart: 'Sepetiniz boş', expiredCart: 'Bu teklifin süresi dolmuş veya teklif kaldırılmış.',
    cartLoadFailed: 'Sepet şu anda açılamıyor.', cartLoading: 'Sepet yükleniyor', returnOffer: 'Ürüne dön',
    example: 'Bu ürün sayfası örnektir. Gösterilen tutarlar deneme amaçlıdır.',
  },
  de: {
    home: 'Startseite', products: 'Produkte', category: 'Website', preview: 'Live-Demo öffnen', breadcrumb: 'Brotkrumennavigation',
    price: 'Website-Preis', examplePrice: 'Beispielpreis', pendingPrice: 'Preis wird vorbereitet',
    productPrice: 'Einmaliger Preis', buy: 'Jetzt kaufen',
    delivered: 'Ausgelieferte Website', editSite: 'Website verwalten',
    features: 'Highlights', tech: 'Technische Grundlage', addons: 'Zusatzleistungen',
    performance: 'Leistung und Sichtbarkeit', accessibility: 'Barrierefreiheit', best: 'Best Practices',
    pendingAudit: 'Messung ausstehend', measured: 'Messung', demoAudit: 'Die Werte stammen aus der verlinkten Demo. Die veröffentlichte Website wird erneut gemessen.',
    cart: 'Warenkorb', account: 'Mein Konto', base: 'Basis-Website', total: 'Gesamt', add: 'In den Warenkorb', update: 'Warenkorb aktualisieren',
    remove: 'Warenkorb leeren', pay: 'Bestellung prüfen',
    cartSummary: 'Bestellübersicht', emptyCart: 'Ihr Warenkorb ist leer', expiredCart: 'Dieses Angebot ist abgelaufen oder wurde entfernt.',
    cartLoadFailed: 'Der Warenkorb kann gerade nicht geöffnet werden.', cartLoading: 'Warenkorb wird geladen', returnOffer: 'Zurück zum Produkt',
    example: 'Dies ist eine Beispielseite. Die angezeigten Preise dienen der Vorschau.',
  },
  en: {
    home: 'Home', products: 'Products', category: 'Website', preview: 'Open live demo', breadcrumb: 'Breadcrumb',
    price: 'Website price', examplePrice: 'Sample price', pendingPrice: 'Pricing is being prepared',
    productPrice: 'One-time price', buy: 'Buy now',
    delivered: 'Delivered website', editSite: 'Manage website',
    features: 'Highlights', tech: 'Technical foundation', addons: 'Add-ons',
    performance: 'Performance and visibility', accessibility: 'Accessibility', best: 'Best practices',
    pendingAudit: 'Measurement pending', measured: 'Measured', demoAudit: 'Scores reflect the linked demo. The published website is measured again.',
    cart: 'Cart', account: 'My account', base: 'Base website', total: 'Total', add: 'Add to cart', update: 'Update cart',
    remove: 'Empty cart', pay: 'Review purchase',
    cartSummary: 'Order summary', emptyCart: 'Your cart is empty', expiredCart: 'This offer has expired or was removed.',
    cartLoadFailed: 'Your cart is temporarily unavailable.', cartLoading: 'Loading your cart', returnOffer: 'Back to product',
    example: 'This is a sample product page. Prices are illustrative.',
  },
} as const;

export function money(offer: Pick<WebsiteOffer, 'locale' | 'currency'>, amount: number) {
  return new Intl.NumberFormat(offer.locale, { style: 'currency', currency: offer.currency ?? 'EUR' }).format(amount / 100);
}
