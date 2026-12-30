import { test, expect } from '@playwright/test';

// Runs through tests/run-analytics.sh: a site with a measurement ID and no Tag Manager container.
test('Google Analytics yalnız izinle yüklenir, form olayını sayar ve izin geri alınınca susar', async ({ page }) => {
  let google = 0;
  const events: { name: string | null; state: string | null }[] = [];
  await page.route(/googletagmanager\.com/, (route) => { google += 1; return route.continue(); });
  await page.route(/\/g\/collect/, (route) => {
    const request = route.request();
    const state = new URL(request.url()).searchParams.get('gcs');
    const single = new URL(request.url()).searchParams.get('en');
    const names = single ? [single] : [...(request.postData() ?? '').matchAll(/(?:^|[&\n])en=([^&\n]+)/g)].map((match) => match[1]);
    events.push(...names.map((name) => ({ name, state })));
    return route.abort();
  });
  const seen = (name: string) => events.filter((event) => event.name === name && event.state === 'G111').length;

  await page.goto('/de');
  const accept = page.getByRole('button', { name: 'Alle akzeptieren' });
  await expect(accept).toBeVisible();
  await page.waitForTimeout(2000);
  expect(google).toBe(0);

  await accept.click();
  await expect.poll(() => seen('page_view'), { timeout: 20000 }).toBe(1);

  // Yanıt taklit edilir; canlıya mesaj gitmez.
  await page.route(/\/contacts?(\?|$)/, (route) => route.request().method() === 'POST'
    ? route.fulfill({ status: 201, contentType: 'application/json', body: '{"id":"test","ok":true}' }) : route.continue());
  await page.goto('/de/kontakt');
  await expect.poll(() => seen('page_view'), { timeout: 20000 }).toBe(2);
  for (const [name, value] of [['name', 'Test'], ['email', 'test@example.com'], ['phone', '+490000000000'], ['subject', 'Test'], ['message', 'Dies ist ein Test.']]) {
    await page.locator(`form [name="${name}"]`).first().fill(value);
  }
  await page.locator('form button[type="submit"]').first().click();
  await expect.poll(() => seen('generate_lead'), { timeout: 20000 }).toBe(1);

  for (const path of ['/en/custompages/policy/privacy-policy', '/de/custompages/policy/datenschutz']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: '8. Google Analytics' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^\d+\. / })).toHaveCount(12);
  }
  await page.getByRole('link', { name: 'Cookie-Einstellungen' }).click();
  await page.getByRole('button', { name: 'Nur notwendige' }).click();
  await page.waitForTimeout(6000);
  events.length = 0;
  google = 0;
  await page.goto('/de/blog');
  await page.waitForTimeout(4000);
  expect(google).toBe(0);
  expect(events).toEqual([]);
});
