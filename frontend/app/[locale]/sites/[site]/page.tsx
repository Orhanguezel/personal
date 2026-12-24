import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import Layout from '@/components/layout/Layout';
import { normalizeLocaleParam } from '@/i18n/localeParam';
import { revisionId, shopSite, signInHref, sitesAccountHref, sitesHref } from '@/components/site-editor/access.server';
import { activeSite, EditorError, editorCatalog, editorPages, loadWorkshop, liveAudit, loadStudioSettings, projectPublication, revision, siteHistory } from '@/components/site-editor/engine.server';
import { editorCopy } from '@/components/site-editor/copy';
import { editorLabels } from '@/components/site-editor/editor-labels';
import { editorModel } from '@/components/site-editor/editor-model';
import ContentForm from '@/components/site-editor/ContentForm';
import LunaPanel from '@/components/site-editor/LunaPanel';
import ProjectOverview from '@/components/site-editor/ProjectOverview';
import styles from '@/components/site-editor/editor.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function SitePage({ params, searchParams }: {
  params: Promise<{ locale: string; site: string }>;
  searchParams: Promise<{ taslak?: string; durum?: string; panel?: string; record?: string; tab?: string; portfoy?: string; gorunum?: string }>;
}) {
  const [{ locale: segment, site: id }, query] = await Promise.all([params, searchParams]);
  const access = await shopSite(id);
  const locale = normalizeLocaleParam(segment);
  const href = sitesHref(locale, id);
  if (access.status === 'guest') redirect(signInHref(locale, href));
  if (access.status !== 'member') notFound();
  const { site } = access;
  const copy = editorCopy(locale);
  const labels = editorLabels(locale);
  const [active, events, catalog, audit, publication] = await Promise.all([
    activeSite(site), siteHistory(site), editorCatalog(site), liveAudit(site), projectPublication(site),
  ]);
  let document = active;
  let invalidDraft = false;
  if (typeof query.taslak === 'string') {
    if (!revisionId.test(query.taslak)) notFound();
    try { document = await revision(site, query.taslak); }
    catch (error) {
      if (!(error instanceof EditorError) || error.message !== 'revision_not_found') throw error;
      invalidDraft = true;
    }
  }
  const [settings, pages, workshop] = await Promise.all([loadStudioSettings(site, document.id), editorPages(site, document.id),
    document.content.production ? loadWorkshop(site,document.id) : null]);
  const initialPage = typeof query.gorunum === 'string' ? pages.find(page => page.path === query.gorunum) : undefined;
  const initialTab = query.tab === 'design' || query.tab === 'motion' || query.tab === 'marketing' ? query.tab : 'content';
  const pending = document.id !== active.id;
  const outdated = pending && !events.some(event => event.action === 'draft' && event.id === document.id && event.previous === active.id);
  const state = invalidDraft ? 'failed' : outdated ? 'conflict' : query.durum;
  const success = state === 'saved' || state === 'published';
  const notice = state === 'invalid' ? labels.invalid
    : state === 'saved' || state === 'published' || state === 'conflict' || state === 'failed' ? copy[state] : null;
  const action = href + '/edit';
  const previous = events.find(event => event.id === active.id && event.action !== 'draft')?.previous;
  const publishing = pending || site.initial;
  const activationTarget = publishing ? document.id : previous;
  const drafts = [...new Set(events.filter(event => event.action === 'draft').map(event => event.id))]
    .filter(value => value !== active.id && value !== document.id).slice(0, 5);
  return (
    <Layout headerStyle={1} footerStyle={1}>
      <section className={styles.shell}>
        <div className="container">
          <div className={styles.heading}>
            <Link className={styles.back} href={sitesAccountHref(locale, site.administrator)}>
              <i className="ri-arrow-left-line" aria-hidden="true" />{site.administrator ? copy.projects : copy.sites}
            </Link>
            <div className={styles.headingRow}>
              <h1>{site.label}</h1>
              <span className={styles.state}>{publishing ? copy.draft : copy.live}</span>
            </div>
          </div>
          {notice && <p className={styles.notice} role={success ? 'status' : 'alert'}>{notice}</p>}
          {outdated && <Link className={styles.back} href={href}>{copy.live}</Link>}
          {site.luna && !outdated && <LunaPanel locale={locale} status={site.luna} action={action}
            expected={active.id} revision={document.id} state={state} pages={pages} initialPage={initialPage?.path} />}
          <ContentForm workshop={workshop} settings={settings} initialTab={initialTab} locale={locale} key={document.id} copy={copy} labels={labels} action={action} expected={active.id} revision={document.id}
            preview={href + '/preview/' + document.id}
            model={editorModel(document.content, catalog, locale, document.socialProfiles, pages)} readOnly={outdated}
            pages={pages} initialPage={initialPage?.path}
            initialGroup={typeof query.panel === 'string' ? query.panel : initialPage?.group}
            initialEntry={typeof query.record === 'string' ? query.record : initialPage?.entry} />
          {site.publish && !outdated && activationTarget && (
            <form method="post" action={action} className={`${styles.card} ${styles.publish}`}>
              <input type="hidden" name="expected" value={active.id} />
              <input type="hidden" name="revision" value={activationTarget} />
              <label><input type="checkbox" name="confirm" value="1" required />{copy.confirm}</label>
              <button type="submit" className="btn btn-primary" name="action" value={publishing ? 'publish' : 'rollback'}>
                {publishing ? copy.publish : copy.rollback}
              </button>
            </form>
          )}
          <ProjectOverview locale={locale} siteId={site.id} audit={audit} publication={publication}
            showPublication={Boolean(site.administrator && site.brand === 'gzlteknoloji.com')} status={query.portfoy} />
          {drafts.length > 0 && <section className={styles.history}><h2>{copy.history}</h2><ul>
            {drafts.map(value => <li key={value}><Link href={href + '?taslak=' + value}>{copy.draft} <code>{value.slice(0, 12)}</code></Link></li>)}
          </ul></section>}
        </div>
      </section>
    </Layout>
  );
}
