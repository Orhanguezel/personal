import { expect, test } from '@playwright/test';

// Runs against tests/package-feed.mjs with the OSGB offer file.
const page_ = '/tr/urunler/osgb-isletme-yonetim-sistemi';

test('product page sells the base module with chosen extensions', async ({ page }) => {
  await page.goto(page_);
  const cookies = page.getByRole('button', { name: 'Yalnızca gerekli' });
  if (await cookies.isVisible()) await cookies.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('OSGB İşletme Yönetim Sistemi — İSG Operasyonu Tek Panelde');
  await expect(page.getByRole('link', { name: 'Canlı demoyu aç' }).first()).toHaveAttribute('href', /^https:/);
  const sale = page.locator('#paketler');
  await expect(sale.getByRole('radio', { name: 'Aylık kullanım' })).toBeChecked();
  await expect(sale.getByRole('link', { name: 'Satın al' })).toHaveAttribute('href', '/site-teklifi/paket-osgb-aylik/odeme');
  await sale.getByRole('radio', { name: 'Tek seferlik kurulum' }).check();
  await expect(sale.getByRole('checkbox', { name: /Operasyon Çekirdeği/ })).toBeDisabled();
  await expect(sale.getByText('₺120.000,00')).toBeVisible();
  await sale.getByRole('checkbox', { name: /İK ve Performans/ }).uncheck();
  await expect(sale.getByText('₺96.000,00')).toBeVisible();
  await expect(sale.getByRole('link', { name: 'Satın al' })).toHaveAttribute('href', '/site-teklifi/paket-osgb-operasyon/odeme?addon=paket-osgb-ticari');
  await sale.getByRole('button', { name: 'Sepete ekle' }).click();
  await expect(page).toHaveURL(/\/tr\/sepet/);
  await expect(page.getByRole('heading', { name: /OSGB Operasyon Çekirdeği/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /OSGB Ticari Yönetim/ })).toBeVisible();
  // Choosing again replaces the earlier selection of this product.
  await page.goto(page_ + '#paketler');
  await sale.getByRole('button', { name: 'Sepete ekle' }).click();
  await expect(page.getByRole('heading', { name: /OSGB Tam Sistem/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /OSGB (Operasyon Çekirdeği|Ticari Yönetim)/ })).toHaveCount(0);
});

test('packages page and product list lead to the same sale', async ({ page }) => {
  await page.goto('/tr/paketler');
  const group = page.locator('#paket-osgb');
  await expect(group.getByRole('heading', { name: 'OSGB İşletme Yönetim Sistemi' })).toBeVisible();
  await expect(group.getByRole('button', { name: 'Sepete ekle' })).toHaveCount(1);
  await page.goto('/tr/urunler');
  const card = page.locator('article', { hasText: 'OSGB İşletme Yönetim Sistemi' });
  await expect(card.getByText('₺60.000,00')).toBeVisible();
  await card.getByRole('link', { name: 'Paketleri gör' }).click();
  await expect(page).toHaveURL(/osgb-isletme-yonetim-sistemi#paketler$/);
});

test('product and package pages fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [page_, '/tr/paketler', '/tr/urunler/tanitio']) {
    await page.goto(path);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth ? [] :
      [...document.querySelectorAll('main *, section *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.outerHTML.slice(0, 120)));
    expect(wide, path).toEqual([]);
  }
});
