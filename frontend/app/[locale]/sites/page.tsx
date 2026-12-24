import { redirect } from 'next/navigation';
import { normalizeLocaleParam } from '@/i18n/localeParam';
import { sitesAccountHref } from '@/components/site-editor/access.server';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function SitesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocaleParam((await params).locale);
  redirect(sitesAccountHref(locale));
}
