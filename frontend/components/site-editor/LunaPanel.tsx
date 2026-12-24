'use client';

import { useFormStatus } from 'react-dom';
import styles from './editor.module.css';
import type { PreviewPage } from './editor-model';

const texts = {
  tr: {
    title:'Luna ile düzenle', body:'Bir sayfa veya menü adları için metin değişikliği isteyin.', scope:'Düzenlenecek yer', menu:'Menü adları',
    request:'Ne değişsin?', example:'Ana sayfa başlığını kısalt ve mevcut hizmetleri kısa açıklamada koru.',
    draft:'Luna ile taslak hazırla', working:'Taslak hazırlanıyor…',
    pending:'Luna’nın model bağlantısı hazırlanıyor. Mevcut düzenleyicinizden değişiklik yapabilirsiniz.',
    saved:'Luna taslağınız hazır. Değişikliği aşağıdaki site önizlemesinde inceleyin.',
    empty:'Luna uygulanabilir bir metin değişikliği bulamadı. Değişmesini istediğiniz alanı ve hedefinizi belirtin.',
    busy:'Luna bu site için bir taslak hazırlıyor. Biraz sonra tekrar deneyin.',
    limit:'Luna’nın kullanım sınırına ulaşıldı. Mevcut taslağınızı düzenlemeye devam edebilirsiniz.',
    failed:'Luna şu anda taslak hazırlayamadı. Biraz sonra tekrar deneyin.',
  },
  de: {
    title:'Mit Luna bearbeiten', body:'Lassen Sie Text für eine Seite oder die Menünamen entwerfen.', scope:'Bereich', menu:'Menünamen',
    request:'Was soll sich ändern?', example:'Kürze die Überschrift und behalte die Leistungen in der Kurzbeschreibung bei.',
    draft:'Entwurf mit Luna erstellen', working:'Entwurf wird vorbereitet…', pending:'Luna wird verbunden. Der bestehende Editor steht zur Verfügung.',
    saved:'Der Entwurf ist bereit. Prüfen Sie die Änderung unten in der Vorschau.',
    empty:'Luna hat keine passende Textänderung gefunden. Geben Sie den gewünschten Bereich und das Ziel an.',
    busy:'Luna erstellt gerade einen Entwurf für diese Seite. Versuchen Sie es gleich erneut.',
    limit:'Das Luna-Nutzungslimit ist erreicht. Sie können den bestehenden Entwurf weiter bearbeiten.',
    failed:'Luna konnte den Entwurf derzeit nicht vorbereiten. Bitte versuchen Sie es später erneut.',
  },
  en: {
    title:'Edit with Luna', body:'Request a text change for a page or the menu labels.', scope:'What to edit', menu:'Menu labels',
    request:'What should change?', example:'Shorten the headline and keep the existing services in the short description.',
    draft:'Prepare a draft with Luna', working:'Preparing your draft…', pending:'Luna is being connected. The regular site editor is available.',
    saved:'Your Luna draft is ready. Review the change in the site preview below.',
    empty:'Luna found no supported text changes. Name the field and the outcome you want.',
    busy:'Luna is already preparing a draft for this site. Try again shortly.',
    limit:'The Luna usage limit has been reached. You can continue editing the existing draft.',
    failed:'Luna could not prepare a draft. Please try again later.',
  },
};

function Submit({ label, working }: {label: string; working: string}) {
  const { pending } = useFormStatus();
  return <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? working : label}</button>;
}

export default function LunaPanel({ locale, status, action, expected, revision, state, pages, initialPage }: {
  locale: string; status: 'ready' | 'pending'; action: string; expected: string; revision: string; state?: string;
  pages: PreviewPage[]; initialPage?: string;
}) {
  const text = locale === 'tr' ? texts.tr : locale === 'de' ? texts.de : texts.en;
  const feedback = state === 'luna-saved' ? text.saved : state === 'luna-empty' ? text.empty
    : state === 'luna-limit' ? text.limit : state === 'luna-busy' ? text.busy : state === 'luna-failed' ? text.failed : null;
  return (
    <section id="luna" className={`${styles.card} ${styles.luna}`} aria-labelledby="luna-title">
      <h2 id="luna-title">{text.title}</h2>
      <p>{status === 'ready' ? text.body : text.pending}</p>
      {feedback && <p className={styles.notice} role={state === 'luna-saved' ? 'status' : 'alert'}>{feedback}</p>}
      {status === 'ready' && (
        <form action={action} method="post">
          <input type="hidden" name="action" value="luna" />
          <input type="hidden" name="expected" value={expected} />
          <input type="hidden" name="revision" value={revision} />
          {!!pages.length && <label>{text.scope}<select name="scope" defaultValue={initialPage ?? '/'}>
            <option value="menu">{text.menu}</option>
            {pages.map(page => <option value={page.path} key={page.path}>{page.label} · {page.path}</option>)}
          </select></label>}
          <label>{text.request}<textarea name="prompt" rows={3} minLength={5} maxLength={1200} required placeholder={text.example} /></label>
          <Submit label={text.draft} working={text.working} />
        </form>
      )}
    </section>
  );
}
