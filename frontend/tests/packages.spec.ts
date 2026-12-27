import { expect, test } from '@playwright/test';

test('cart title is present before browser storage is loaded', async ({ request }) => {
  const response = await request.get('/tr/sepet');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toMatch(/<h1[^>]*>Sepet<\/h1>/);
});

// The pricing feed and checkout service must be wired to the sandbox.
test('preview, change template, persist package cart, review and remove', async ({ page }) => {
  await page.goto('/tr/paketler');
  const cookies = page.getByRole('button', { name: 'Yalnızca gerekli' });
  if (await cookies.isVisible()) await cookies.click();
  const section = page.locator('#paket-ecommerce');
  await section.getByRole('button', { name: 'Form mağazasını önizle' }).click();
  const preview = page.getByRole('dialog', { name: 'Form mağaza önizlemesi' });
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name:'Sehpa', exact:true }).click();
  await preview.getByRole('button', { name:'Örnek sepete ekle' }).click();
  await expect(preview.getByText('Örnek sepet (1)')).toBeVisible();
  await preview.getByLabel('E-ticaret paketi').selectOption({ index:1 });
  await preview.getByRole('button', { name:'Sepete ekle', exact:true }).click();
  await expect(page).toHaveURL(/\/tr\/sepet/);
  await page.reload();
  await expect(page.getByText(/Profesyonel E-Ticaret · Form/).first()).toBeVisible();
  await page.getByLabel('Mağaza şablonu').selectOption('frekans');
  await page.getByRole('link', {name:'Paketlere dön'}).click();
  await page.locator('#paket-care').getByRole('button', {name:'Sepete ekle'}).first().click();
  await expect(page.getByText(/Profesyonel E-Ticaret · FREKANS/).first()).toBeVisible();
  await expect(page.getByText(/Bakım Destek Temel · 1 ay/).first()).toBeVisible();
  await expect(page.getByRole('link', { name:'Ödemeye geç' })).toHaveAttribute('href', /paket-eticaret-profesyonel_frekans\/odeme\?from=cart&addon=paket-bakim-destek-temel_vista/);
  await page.getByRole('button', { name:/Kaldır/ }).first().click();
  await expect(page.getByText(/Profesyonel E-Ticaret · FREKANS/)).toHaveCount(0);
  await page.getByRole('button', { name:/Kaldır/ }).first().click();
  await expect(page.getByText('Sepetiniz boş')).toBeVisible();
});

test('portfolio references follow the cart and ERP requests keep their modules', async ({page}) => {
  await page.goto('/tr/paketler?onizle=vista');
  const dialog = page.getByRole('dialog', { name: /Vista İnşaat/ });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#paket-amozon, #paket-geoserra')).toHaveCount(0);
  await dialog.getByLabel('Paket seçimi').selectOption({ index:1 });
  await dialog.getByRole('button', { name:'Sepete ekle' }).click();
  await page.getByLabel('Referans proje').selectOption('spor');
  await page.reload();
  await expect(page.getByRole('link',{ name:'Ödemeye geç' })).toHaveAttribute('href',/paket-bakim-destek-pro_spor/);
  await page.getByRole('link',{ name:'Paketlere dön' }).click();
  const erp = page.locator('#paket-erp');
  await erp.getByRole('checkbox', { name:'Üretim' }).check();
  await erp.getByRole('checkbox', { name:'Stok' }).check();
  await erp.getByRole('link', {name:'ERP teklifi iste'}).click();
  await expect(page.locator('#subject')).toHaveValue(/ERP.*Üretim.*Stok/);
});
