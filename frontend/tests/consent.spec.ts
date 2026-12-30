import { test, expect } from '@playwright/test';

// Google çerez durumunu her ölçüm isteğinde `gcs` ile bildirir: G100 izin yok, G111 izin var.
test('çerez izni Google ölçümüne ulaşır ve sonraki sayfada korunur', async ({ page }) => {
  const states: (string | null)[] = [];
  await page.route(/\/g\/collect/, (route) => {
    states.push(new URL(route.request().url()).searchParams.get('gcs'));
    return route.abort();
  });

  await page.goto('/tr');
  await expect.poll(() => states.at(-1), { timeout: 20000 }).toBe('G100');

  await page.getByRole('button', { name: 'Tümünü kabul et' }).click();
  await expect.poll(() => page.evaluate(() => document.cookie.includes('_ga=')), { timeout: 10000 }).toBe(true);

  states.length = 0;
  await page.goto('/tr/blog');
  await expect.poll(() => states.at(-1), { timeout: 20000 }).toBe('G111');
  expect(states).not.toContain('G100');
});
