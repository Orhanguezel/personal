import type { Metadata } from 'next';
import Layout from '@/components/layout/Layout';
import WebsiteCartPage from '@/components/website-offer/WebsiteCartPage';
import { copy } from '@/components/website-offer/copy';
import { getWebsiteOffer } from '@/components/website-offer/websiteOffer.server';
import { websiteOfferId } from '@/components/website-offer/websiteCart';
import { normalizeLocaleParam } from '@/i18n/localeParam';
import '@/public/assets/css/website-commerce.css';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ site?: string | string[]; addon?: string | string[]; restore?: string }>;
};

const cartLocale = (locale: string) => normalizeLocaleParam(locale) as keyof typeof copy;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: copy[cartLocale(locale)].cart, robots: { index: false, follow: false, nocache: true } };
}

export default async function CartPage({ params, searchParams }: Props) {
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  const locale = cartLocale(rawLocale);
  let loadFailed = false;
  const offer = typeof query.site === 'string' && websiteOfferId.test(query.site)
    ? await getWebsiteOffer(query.site, locale).catch(() => {
        loadFailed = true;
        return null;
      }) : null;
  const fallback = query.restore === '1' ? [query.addon ?? []].flat().slice(0, 12) : null;

  return (
    <Layout headerStyle={1} footerStyle={1}>
      <WebsiteCartPage key={offer?.id ?? locale} locale={locale} offer={offer} requested={query.site !== undefined} fallback={fallback} loadFailed={loadFailed} />
    </Layout>
  );
}
