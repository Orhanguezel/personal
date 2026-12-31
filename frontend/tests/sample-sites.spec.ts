import { expect, test } from '@playwright/test';
import samples from '../content/sample-sites.json';

// The section follows the market of the build: NEXT_PUBLIC_SITE_URL=https://gzlteknoloji.com shows the Turkish samples,
// https://www.guezelwebdesign.com the German ones. The same variable selects the expectations here.
const german = process.env.NEXT_PUBLIC_SITE_URL === 'https://www.guezelwebdesign.com';
const market = german
  ? { page: '/de', anchor: '#individuelle-websites', folder: '/assets/ornekler/de/', items: samples.de, first: /Konditorei/,
      notice: 'Den Betrieb gibt es nicht', cookies: /Nur notwendige|Nur erforderliche/, link: 'So eine Website für meinen Betrieb', choice: /Zwei Etagen/, contact: 'https://www.guezelwebdesign.com/de/kontakt' }
  : { page: '/tr', anchor: '#ozel-siteler', folder: '/assets/ornekler/', items: samples.tr, first: /Butik pastane/,
      notice: 'işletme gerçek değildir', cookies: /Yalnızca gerekli/, link: 'Kendi işletmem için istiyorum', choice: /İki kat/, contact: 'https://gzlteknoloji.com/tr/iletisim' };

test('every sample site has a card, opens and stays out of search', async ({ page, request }) => {
  await page.goto(market.page);
  const section = page.locator(market.anchor);
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole('listitem')).toHaveCount(market.items.length);
  for (const { id, trade } of market.items) {
    await expect(section.getByRole('link', { name: new RegExp(trade) })).toHaveAttribute('href', `${market.folder}${id}.html`);
    const response = await request.get(`${market.folder}${id}.html`);
    expect(response.status(), id).toBe(200);
    expect(response.headers()['x-robots-tag'], id).toContain('noindex');
    expect(response.headers()['cache-control'], id).toBe('public, max-age=3600');
    expect(await response.text(), id).toContain(market.notice);
    expect((await request.get(`${market.folder}${id}.webp`)).status(), id).toBe(200);
  }
});

test('a sample site works after it is opened from its card', async ({ page }) => {
  await page.goto(market.page);
  const opened = page.waitForEvent('popup');
  await page.locator(market.anchor).getByRole('link', { name: market.first }).click();
  const sample = await opened;
  const before = await sample.locator('#cake').innerHTML();
  await sample.getByRole('button', { name: market.choice }).click();
  await expect.poll(() => sample.locator('#cake').innerHTML()).not.toBe(before);
  await expect(sample.getByRole('link', { name: market.link }).first()).toHaveAttribute('href', market.contact);
});

if (german) test('the English page has no German samples', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator(market.anchor)).toHaveCount(0);
});

for (const width of [390, 768, 1440]) test(`sample section fits ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(market.page);
  const cookies = page.getByRole('button', { name: market.cookies });
  if (await cookies.isVisible()) await cookies.click();
  const section = page.locator(market.anchor);
  await section.scrollIntoViewIfNeeded();
  for (const image of await section.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await section.getByRole('listitem').first().scrollIntoViewIfNeeded();
  await section.screenshot({ path: `test-results/sample-sites${market.page.replace('/', '-')}-${width}.png` });
});
