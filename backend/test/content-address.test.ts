import { expect, test } from 'bun:test';
import { contentUrl } from '../src/modules/shared-content/address';

test('her dil kendi sitesinin adresini alır', () => {
  expect(contentUrl('blog', 'tr', 'ai-overviews')).toBe('https://gzlteknoloji.com/tr/blog/ai-overviews');
  expect(contentUrl('blog', 'en', 'what-is-geo')).toBe('https://www.guezelwebdesign.com/en/blog/what-is-geo');
  expect(contentUrl('blog', 'de', 'was-ist-geo')).toBe('https://www.guezelwebdesign.com/de/blog/was-ist-geo');
  expect(contentUrl('services', 'de', 'erp')).toBe('https://www.guezelwebdesign.com/de/leistungen/erp');
  expect(contentUrl('projects', 'tr', 'wiribu')).toBe('https://gzlteknoloji.com/tr/portfolyo/wiribu');
});

test('özel karakterli kısa ad adreste güvenli yazılır', () => {
  expect(contentUrl('blog', 'tr', 'a b/ç')).toBe('https://gzlteknoloji.com/tr/blog/a%20b%2F%C3%A7');
});
