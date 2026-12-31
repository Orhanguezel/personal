import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import postcss from 'postcss';
import type { AcceptedPlugin } from 'postcss';

const assetPath = (file: string) => path.join(process.cwd(), file);

// Runs the same production steps as the build, including unused rule removal.
async function buildCss(file: string): Promise<string> {
  const load = createRequire(assetPath('package.json'));
  const previous = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: 'production' });
  try {
    const entries = load('./postcss.config.js').plugins as Array<string | [string, object]>;
    const plugins = entries.map((entry) => {
      const [name, options] = typeof entry === 'string' ? [entry, {}] : entry;
      const loaded = load(name);
      return (loaded.default ?? loaded)(options) as AcceptedPlugin;
    });
    const from = assetPath(file);
    return (await postcss(plugins).process(readFileSync(from, 'utf8'), { from })).css;
  } finally {
    Object.assign(process.env, { NODE_ENV: previous });
  }
}

test('uzun başlık ve geniş tablo telefonda taşmaz, metin okunur', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const styles = await Promise.all(
    ['public/assets/css/vendors/bootstrap.min.css', 'public/assets/css/main.css', 'app/global.css'].map(buildCss),
  );
  const cells = '<td>Panel kurulumu ve yönetimi</td>'.repeat(6);
  for (const proseClass of ['blog-prose', 'service-detail-prose']) {
    await page.setContent(`<html data-bs-theme="dark"><body>
      <section class="section-details"><div class="container">
      <h1 class="ds-3 text-dark">İş Süreçlerini Otomatikleştirmek</h1>
      <div class="${proseClass}"><p>Metin</p><div class="gm-table-scroll"><table><tr>${cells}</tr></table></div></div>
      </div></section></body></html>`);
    for (const css of styles) await page.addStyleTag({ content: css.replace(/@import[^;]+;/g, '') });
    const result = await page.evaluate(() => {
      const channels = (color: string) => (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
      const colorOf = (selector: string) => channels(getComputedStyle(document.querySelector(selector) as Element).color);
      const scroller = document.querySelector('.gm-table-scroll') as HTMLElement;
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        scrolls: scroller.scrollWidth > scroller.clientWidth,
        paragraph: Math.min(...colorOf('p')),
        heading: Math.min(...colorOf('h1')),
      };
    });
    expect(result.overflow).toBeLessThanOrEqual(0);
    expect(result.scrolls).toBe(true);
    expect(result.paragraph).toBeGreaterThan(140);
    expect(result.heading).toBeGreaterThan(200);
  }
});
