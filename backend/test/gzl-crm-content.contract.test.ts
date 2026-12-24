import { describe, expect, test } from 'bun:test';
import {
  gzlCrmProjectCreateSchema,
  hasValidImageSignature,
} from '../src/modules/gzl-crm-content/contract';

const translation = (locale: string) => ({
  title: `Demo ${locale}`,
  slug: `demo-${locale}`,
  summary: `Demo ${locale} için yeterince uzun ve açıklayıcı proje özeti.`,
  content: { html: `<p>Demo ${locale} için yeterince uzun ve açıklayıcı proje detay içeriğidir.</p>` },
  featuredImageAlt: `Demo ${locale} proje ekranı`,
  metaTitle: `Demo ${locale} proje ve yazılım platformu`,
  metaDescription: `Demo ${locale} projesinin kapsamını, teknolojilerini ve gerçek uygulama sonuçlarını inceleyin.`,
});

describe('GZL CRM website content contract', () => {
  test('requires complete TR, EN and DE translations', () => {
    const result = gzlCrmProjectCreateSchema.safeParse({
      contractVersion: '1.0', operation: 'create', externalId: 'crm:demo',
      project: { category: 'Özel Yazılım' },
      translations: { tr: translation('tr'), en: translation('en') },
      publication: { status: 'published', displayPermission: true, imageRightsConfirmed: true },
    });
    expect(result.success).toBe(false);
  });

  test('accepts a complete deterministic create payload', () => {
    const result = gzlCrmProjectCreateSchema.safeParse({
      contractVersion: '1.0', operation: 'create', externalId: 'crm:demo',
      project: { category: 'Özel Yazılım', services: ['CRM'], technologies: ['Fastify'] },
      translations: { tr: translation('tr'), en: translation('en'), de: translation('de') },
      publication: { status: 'published', displayPermission: true, imageRightsConfirmed: true },
    });
    expect(result.success).toBe(true);
  });

  test('rejects a fake image and accepts PNG signature', () => {
    expect(hasValidImageSignature(Buffer.from('not-an-image'), 'image/png')).toBe(false);
    expect(hasValidImageSignature(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), 'image/png')).toBe(true);
  });
});
