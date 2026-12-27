import JsonLd from './JsonLd';
import { absoluteUrl, compact } from '@/integrations/shared';
import type { ProductDto } from '@/integrations/shared/products.types';
import type { PackageModule } from '@/components/website-offer/packageCart';
import { localizePath } from '@/i18n/routes';

/** Only prices that can be ordered right now are published as an offer. */
export default function ProductJsonLd({ locale, product, modules }: {
  locale: string; product: ProductDto; modules: PackageModule[];
}) {
  if (!modules.length || !product.slug) return null;
  const price = (minor: number) => (minor / 100).toFixed(2);
  const url = absoluteUrl(`/${locale}${localizePath(locale, `/products/${product.slug}`)}`);
  return <JsonLd id="product" data={[
    compact({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: product.title,
      description: product.subtitle,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      image: product.cover_image_url ? absoluteUrl(product.cover_image_url) : undefined,
      url,
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: modules[0].item.currency,
        lowPrice: price(modules[0].item.priceMinor),
        highPrice: price(modules.reduce((sum, row) => sum + row.item.priceMinor, 0)),
        offerCount: modules.length,
        url: url + '#paketler',
      },
    }),
    ...(product.questions.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: product.questions.map(row => ({
        '@type': 'Question', name: row.question, acceptedAnswer: { '@type': 'Answer', text: row.answer },
      })),
    }] : []),
  ]} />;
}
