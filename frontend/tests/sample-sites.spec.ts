import { expect, test } from '@playwright/test';
import samples from '../content/sample-sites.json';

// Needs a build with NEXT_PUBLIC_SITE_URL=https://gzlteknoloji.com.
test('every sample site has a card, opens and stays out of search', async ({ page, request }) => {
  await page.goto('/tr');
  const section = page.locator('#ozel-siteler');
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole('listitem')).toHaveCount(samples.length);
  for (const { id, trade } of samples) {
    await expect(section.getByRole('link', { name: new RegExp(trade) })).toHaveAttribute('href', `/assets/ornekler/${id}.html`);
    const response = await request.get(`/assets/ornekler/${id}.html`);
    expect(response.status(), id).toBe(200);
    expect(response.headers()['x-robots-tag'], id).toContain('noindex');
    expect(response.headers()['cache-control'], id).toBe('public, max-age=3600');
    expect(await response.text(), id).toContain('işletme gerçek değildir');
    expect((await request.get(`/assets/ornekler/${id}.webp`)).status(), id).toBe(200);
  }
});

test('a sample site works after it is opened from its card', async ({ page }) => {
  await page.goto('/tr');
  const opened = page.waitForEvent('popup');
  await page.locator('#ozel-siteler').getByRole('link', { name: /Baklavacı/ }).click();
  const sample = await opened;
  await sample.locator('#add').click();
  await expect(sample.locator('#count')).toContainText('1');
  await expect(sample.getByRole('link', { name: 'Kendi işletmem için istiyorum' }).first()).toHaveAttribute('href', 'https://gzlteknoloji.com/tr/iletisim');
});

for (const width of [390, 768, 1440]) test(`sample section fits ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/tr');
  const cookies = page.getByRole('button', { name: 'Yalnızca gerekli' });
  if (await cookies.isVisible()) await cookies.click();
  const section = page.locator('#ozel-siteler');
  await section.scrollIntoViewIfNeeded();
  for (const image of await section.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await section.getByRole('listitem').first().scrollIntoViewIfNeeded();
  await section.screenshot({ path: `test-results/sample-sites-${width}.png` });
});
