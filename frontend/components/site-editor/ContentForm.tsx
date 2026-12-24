"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import WorkshopPanel from './WorkshopPanel';
import { workshopText, type Workshop, type WorkshopSelection } from './workshop';
import type { EditorCopy } from './copy';
import { pageEditingLabels, type EditorLabels } from './editor-labels';
import { localImage, type AdditionKind, type EditorModel, type Field, type PreviewPage } from './editor-model';
import { imageTypes, maxUploadBytes, uploadedImage, uploadText } from './media';
import styles from './editor.module.css';
import SettingsForm from './SettingsForm';
import { settingsCopy, type StudioSettings } from './settings';
import { inlineCopy, installInlineStyles, openInlineEditor } from './inline-preview';

const fieldId = (path: string) => 'editor-' + path;
const faqSamples: Record<string, string> = { cards: styles.sampleCards, linked: styles.sampleLinked };

function imageSource(preview: string, value: string) {
  if (localImage.test(value)) return preview + '/_assets' + value;
  return /^https:\/\//.test(value) ? value : undefined;
}

type UploadStatus = { path: string; text: string; pending?: boolean; error?: boolean };

function Control({ field, value, labels, preview, media, update, upload, messages, status }: {
  field: Field; value: string; labels: EditorLabels; preview: string; media: string[]; update: (value: string) => void;
  upload: (file: File) => void; messages: ReturnType<typeof uploadText>; status?: UploadStatus;
}) {
  const id = fieldId(field.path);
  const props = { id, value, onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update(event.target.value) };
  if (field.kind === 'boolean') return (
    <label className={styles.toggle}><input id={id} type="checkbox" checked={value === 'true'} onChange={event => update(String(event.target.checked))} />{field.label}</label>
  );
  if (field.kind === 'order') {
    const indices = JSON.parse(value) as string[];
    const names = new Map(field.choices);
    return <fieldset className={styles.order}><legend>{field.label}</legend><ol>{indices.map((key, index) => {
      const move = (offset: number) => {
        const next = [...indices];
        [next[index], next[index + offset]] = [next[index + offset], next[index]];
        update(JSON.stringify(next));
      };
      return <li key={key}><span>{names.get(key)}</span>
        <button type="button" aria-label={labels.up + ' · ' + names.get(key)} disabled={index === 0} onClick={() => move(-1)}><i className="ri-arrow-up-s-line" aria-hidden="true" /></button>
        <button type="button" aria-label={labels.down + ' · ' + names.get(key)} disabled={index === indices.length - 1} onClick={() => move(1)}><i className="ri-arrow-down-s-line" aria-hidden="true" /></button>
      </li>;
    })}</ol></fieldset>;
  }
  if (field.path === 'presentation.faq') return <fieldset className={styles.catalog}>
    <legend>{field.label}</legend>
    <div className={styles.choices}>{field.choices?.map(([key, name]) => (
      <label key={key}>
        <input type="radio" name="faq-layout" value={key} checked={key === (value || 'accordion')} onChange={() => update(key)} />
        <span className={`${styles.sample} ${faqSamples[key] ?? ''}`} aria-hidden="true"><i /><i /><i /></span>
        <span>{name}</span>
      </label>
    ))}</div>
  </fieldset>;
  if (field.kind === 'image') {
    const source = imageSource(preview, value);
    return <fieldset className={styles.imageField}>
      <legend>{field.label}</legend>
      {source && <div className={styles.mediaThumb}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={source} alt="" referrerPolicy="no-referrer" />
      </div>}
      <div className={styles.uploadArea} onDragOver={event => event.preventDefault()} onDrop={event => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file && !status?.pending) upload(file);
      }}>
        <label className={styles.uploadButton}>
          <input id={id} type="file" accept={imageTypes.join(',')} disabled={status?.pending}
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) upload(file);
            }} />
          <span><i className="ri-upload-2-line" aria-hidden="true" />{messages.pick}</span>
        </label>
        <span className={styles.uploadHint}>{messages.drop}</span>
        <small>{messages.help}</small>
      </div>
      {status && <p className={styles.help} role={status.error ? 'alert' : 'status'}>{status.text}</p>}
      {media.length > 0 && <label>{labels.choose}
        <select value={media.includes(value) ? value : ''} disabled={status?.pending}
          onChange={event => { if (event.target.value) update(event.target.value); }}>
          <option value="" disabled>{labels.mediaNone}</option>
          {media.map((path, index) => <option key={path} value={path}>{uploadedImage.test(path)
            ? `${messages.uploaded} ${index + 1}` : path.split('/').pop() || path}</option>)}
        </select>
      </label>}
      <details className={styles.imageAddress}>
        <summary>{messages.address}</summary>
        <label>{labels.image}<input id={id + '-url'} value={value} onChange={props.onChange} disabled={status?.pending} maxLength={field.limit} /></label>
      </details>
    </fieldset>;
  }
  return <>
    <label htmlFor={id}>{field.label}
      {field.kind === 'textarea' ? <textarea {...props} rows={field.limit > 340 ? 5 : 3} maxLength={field.limit} required={!field.optional} />
        : field.kind === 'select' ? <select {...props}>
          {field.optional && <option value="">{labels.defaultOption}</option>}
          {value && !field.choices?.some(([key]) => key === value) && <option value={value}>{value}</option>}
          {field.choices?.map(([key, name]) => <option value={key} key={key}>{name}</option>)}
        </select>
        : <input {...props} type={field.kind === 'date' ? 'date' : field.kind === 'social' ? 'url' : 'text'} maxLength={field.limit}
          inputMode={field.kind === 'number' ? 'numeric' : undefined}
          required={!field.optional} />}
    </label>
    {field.kind === 'social' && value && <button type="button" aria-label={labels.removeProfile + ' · ' + field.label}
      onClick={() => { document.getElementById(id)?.focus(); update(''); }}>{labels.removeProfile}</button>}
  </>;
}

export default function ContentForm({
  expected, revision, action, preview, copy, labels, model, pages, initialPage, initialGroup, initialEntry, readOnly, settings, initialTab, locale, workshop,
}: {
  expected: string; revision: string; action: string; preview: string; copy: EditorCopy; labels: EditorLabels;
  pages: PreviewPage[]; initialPage?: string;
  model: EditorModel; initialGroup?: string; initialEntry?: string; readOnly: boolean;
  workshop: Workshop | null; settings: StudioSettings | null; initialTab: 'content' | 'design' | 'motion' | 'marketing'; locale: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const connected = useRef<Document | null>(null);
  const inlineAction = useRef<(anchor: HTMLElement, path: string) => boolean>(() => false);
  const scroll = useRef(0);
  const activeUpload = useRef(false);
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>();
  const [uploads, setUploads] = useState<string[]>([]);
  const [groupId, setGroup] = useState(initialGroup ?? 'general');
  const [selections, setSelections] = useState<Record<string, string>>(initialGroup && initialEntry ? { [initialGroup]: initialEntry } : {});
  const [addition, setAddition] = useState<AdditionKind | null>(null);
  const [mobile, setMobile] = useState(false);
  const [tab, setTab] = useState<typeof initialTab|'workshop'>(workshop && initialGroup==='workshop'?'workshop':settings ? initialTab : 'content');
  const [focus,setFocus] = useState<{path:string; key:number}>();
  const workshopCopy=workshopText(locale);
  const preset=workshop && (changes['@workshop'] ? JSON.parse(changes['@workshop']) as WorkshopSelection : workshop.selection);
  function updateWorkshop(value:WorkshopSelection) {
    setChanges(previous=>{
      const next={...previous};
      if (JSON.stringify(value)===JSON.stringify(workshop?.selection)) delete next['@workshop'];
      else next['@workshop']=JSON.stringify(value);
      return next;
    });
  }
  const [canReplay, setCanReplay] = useState(false);
  const [inline, setInline] = useState(true);
  const [pagePath, setPagePath] = useState(initialPage ?? '/');
  const [rendered, setRendered] = useState<{ path: string; html: string }>();
  const [previewStatus, setPreviewStatus] = useState<'pending' | 'failed'>();
  const selectedPage = pages.find(page => page.path === pagePath);
  const frameUrl = preview + (pagePath === '/' ? '' : pagePath);
  const editorText = pageEditingLabels(locale);
  const inlineText = inlineCopy(locale);
  const fields = useMemo(() => new Map(model.groups.flatMap(group => group.entries.flatMap(entry => entry.fields
    .map(field => [field.path, { group: group.id, entry: entry.id, entryLabel: entry.label, field }] as const)))), [model]);
  const advanced = settingsCopy(locale);
  const messages = uploadText(locale);
  const studioTabs = { content: copy.content, ...(workshop && {workshop: workshopCopy.labels.template}),
    ...(settings && {design: advanced.h1, motion: advanced.motion, marketing: advanced.marketing}) } as const;
  const group = model.groups.find(item => item.id === groupId) ?? model.groups[0];
  const entry = group.entries.find(item => item.id === selections[group.id]) ?? group.entries[0];
  const titles = { page: labels.newPage, section: labels.newSection, faq: labels.newFaq,
    product: labels.newProduct, service: labels.newService, article: labels.newArticle };

  function update(field: Field, value: string) {
    setChanges(current => {
      const next = { ...current };
      if (field.value === value) delete next[field.path];
      else next[field.path] = value;
      return next;
    });
  }

  async function upload(field: Field, file: File, complete?:(src:string)=>void) {
    if (activeUpload.current) return;
    const fail = (text: string) => setUploadStatus({ path: field.path, text, error: true });
    const type = file.type || ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as Record<string, string>)[file.name.split('.').pop()?.toLowerCase() ?? ''];
    if (!type || !imageTypes.includes(type) || !file.size) return fail(messages.format);
    if (file.size > maxUploadBytes) return fail(messages.size);
    activeUpload.current = true;
    setUploadStatus({ path: field.path, text: messages.loading, pending: true });
    try {
      const response = await fetch(action.replace(/\/edit$/, '/media'), { method: 'POST', headers: { 'content-type': type }, body: file,
        signal: AbortSignal.timeout(30_000) });
      if (!response.ok) return fail(response.status === 413 ? messages.size : response.status === 415 ? messages.format
        : response.status === 429 ? messages.busy : response.status === 409 ? messages.full : messages.error);
      const { path } = await response.json() as { path?: string };
      if (!path || !uploadedImage.test(path)) return fail(messages.error);
      setUploads(current => current.includes(path) ? current : [...current, path]);
      if (complete) {
        complete(path);
        setUploadStatus({ path:field.path, text:messages.ready });
        return;
      }
      const altPath = field.path.replace(/\.url$/, '.alt');
      const owner = fields.get(altPath);
      const alt = owner?.field;
      setChanges(current => ({ ...current, [field.path]: path,
        ...(owner && alt && !(current[altPath] ?? alt.value).trim() && { [altPath]: owner.entryLabel.slice(0, alt.limit) }) }));
      setUploadStatus({ path: field.path, text: messages.ready });
    } catch { fail(messages.error); }
    finally { activeUpload.current = false; }
  }

  useEffect(() => {
    if (readOnly || !Object.keys(changes).length) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPreviewStatus('pending');
      try {
        const response = await fetch(frameUrl, { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify(changes), signal: controller.signal });
        if (!response.ok) throw new Error('preview');
        const html = await response.text();
        if (controller.signal.aborted) return;
        scroll.current = frame.current?.contentWindow?.scrollY ?? 0;
        setRendered({ path: pagePath, html });
        setPreviewStatus(undefined);
      } catch {
        if (!controller.signal.aborted) setPreviewStatus('failed');
      }
    }, 350);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [changes, frameUrl, pagePath, readOnly]);

  const openFields = useCallback((page: Pick<PreviewPage, 'group' | 'entry'>, field?: string) => {
    setTab('content');
    setAddition(null);
    setGroup(page.group);
    setSelections(current => ({ ...current, [page.group]: page.entry }));
    if (field) requestAnimationFrame(() => document.getElementById(fieldId(field))?.focus());
  }, []);

  const selectPage = useCallback((page: PreviewPage) => {
    scroll.current = 0;
    setPagePath(page.path);
    if (!readOnly) openFields(page);
  }, [openFields, readOnly]);

  useEffect(() => {
    inlineAction.current = (anchor, path) => {
      if (workshop && !readOnly && path.startsWith('highlights.')) {
        setTab('workshop');
        setFocus(previous=>({path,key:(previous?.key??0)+1}));
        requestAnimationFrame(()=>document.getElementById(fieldId(path))?.focus());
        return true;
      }
      const owner = fields.get(path);
      if (readOnly || !owner) return false;
      const { field } = owner;
      if (['order','boolean','select'].includes(field.kind)) openFields(owner, path);
      else {
        openFields(owner);
        const initial = changes[path] ?? (field.value || pages.find(page => page.labelPath === path)?.label || '');
        openInlineEditor(anchor, field, initial, inlineText,
          value => { if (value !== initial) update(field, value); }, file => { void upload(field, file); });
      }
      return true;
    };
  });

  const applyInlineMode = useCallback((doc: Document) => {
    const enabled = inline && !readOnly;
    doc.documentElement.toggleAttribute('data-editor-mode', enabled);
    for (const element of doc.querySelectorAll<HTMLElement>('[data-editor-path]')) {
      if (element.hasAttribute('data-editor-focus')) {
        if (!enabled) { element.removeAttribute('tabindex'); element.removeAttribute('data-editor-focus'); }
      } else if (enabled && (fields.has(element.dataset.editorPath ?? '') || (workshop && element.dataset.editorPath?.startsWith('highlights.'))) && !element.hasAttribute('tabindex')) {
        element.tabIndex = 0;
        element.setAttribute('data-editor-focus', '');
      }
    }
  }, [fields, inline, readOnly, workshop]);

  useEffect(() => {
    if (connected.current) applyInlineMode(connected.current);
  }, [applyInlineMode]);

  const connectPreview = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc?.head || !doc.defaultView || doc.URL === 'about:blank' || doc === connected.current) return;
    connected.current = doc;
    for (const promotion of doc.querySelectorAll<HTMLElement>('[data-promotion]')) promotion.hidden = false;
    const dialog = doc.querySelector<HTMLDialogElement>('[data-popup]');
    doc.querySelector('[data-popup-open]')?.addEventListener('click', () => dialog?.showModal());
    doc.querySelector('[data-popup-close]')?.addEventListener('click', () => dialog?.close());
    setCanReplay(Boolean(doc.querySelector('[data-motion-intro], [data-loader-for="hero"]')));
    doc.defaultView.scrollTo(0, scroll.current);
    installInlineStyles(doc);
    applyInlineMode(doc);
    const editingTarget = (event: Event) => {
      if (!doc.documentElement.hasAttribute('data-editor-mode')) return false;
      const target = (event.target as Element | null)?.closest?.<HTMLElement>('[data-editor-path]');
      if (!target?.dataset.editorPath || !inlineAction.current(target, target.dataset.editorPath)) return false;
      event.preventDefault();
      return true;
    };
    doc.addEventListener('keydown', event => {
      if (!event.isComposing && (event.key === 'Enter' || event.key === ' ')) editingTarget(event);
    });
    doc.addEventListener('click', event => {
      if (editingTarget(event)) return;
      const target = event.target as Element | null;
      const link = target?.closest('a[href]');
      if (link) {
        const targetHref = link.getAttribute('href') ?? '';
        if (targetHref.startsWith('#')) {
          event.preventDefault();
          doc.getElementById(targetHref.slice(1))?.scrollIntoView();
          return;
        }
        if (!pages.length) return;
        event.preventDefault();
        const url = new URL(targetHref, window.location.origin);
        if (url.origin !== window.location.origin || !url.pathname.startsWith(preview + '/')) return;
        const path = url.pathname.slice(preview.length).replace(/\/$/, '') || '/';
        if (path === pagePath && url.hash) doc.getElementById(url.hash.slice(1))?.scrollIntoView();
        else {
          const page = pages.find(item => item.path === path);
          if (page) selectPage(page);
        }
        return;
      }
    });
  }, [applyInlineMode, pagePath, pages, preview, selectPage]);

  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === 'complete') connectPreview();
  }, [connectPreview]);

  function replay() {
    const doc = frame.current?.contentDocument;
    if (!doc || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intro = doc.querySelector<HTMLElement>('[data-motion-intro]');
    const loader = doc.querySelector<HTMLElement>('[data-loader-for="hero"]');
    if (intro) { intro.hidden = false; window.setTimeout(() => { intro.hidden = true; }, 1350); }
    if (loader) { loader.hidden = false; window.setTimeout(() => { loader.hidden = true; }, 1800); }
  }

  return (
    <div className={`${styles.grid} ${readOnly ? styles.readOnly : ''}`}>
      <section className={styles.preview} aria-label={copy.preview}>
        <div className={styles.previewBar}>
          <h2>{copy.preview}</h2>
          <div className={styles.viewports} role="group" aria-label={copy.viewport}>
            <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}><i className="ri-computer-line" aria-hidden="true" />{copy.desktop}</button>
            {canReplay && <button type="button" onClick={replay}>{advanced.replay}</button>}
            <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}><i className="ri-smartphone-line" aria-hidden="true" />{copy.mobile}</button>
          </div>
        </div>
        {!readOnly && <div className={styles.inlineBar}>
          <div className={styles.viewports} role="group" aria-label={inlineText.edit}>
            <button type="button" aria-pressed={inline} onClick={() => setInline(true)}><i className="ri-edit-line" aria-hidden="true" />{inlineText.edit}</button>
            <button type="button" aria-pressed={!inline} onClick={() => setInline(false)}>{inlineText.browse}</button>
          </div>
          {inline && <p className={styles.help}>{inlineText.hint}</p>}
        </div>}
        {!!pages.length && <div className={styles.previewPages}>
          <label>{editorText.page}<select aria-label={editorText.page} value={pagePath} onChange={event => {
            const page = pages.find(item => item.path === event.target.value);
            if (page) selectPage(page);
          }}>
            {pages.map(page => {
              const label = (page.titlePath && changes[page.titlePath]?.trim()) || page.label;
              return <option key={page.path} value={page.path}>{label} · {page.path}</option>;
            })}
          </select></label>
          {!readOnly && selectedPage && <button type="button" className="btn btn-outline-secondary" onClick={() => openFields(selectedPage)}>{editorText.editPage}</button>}
          {!readOnly && selectedPage?.labelPath && <button type="button" className="btn btn-outline-secondary" onClick={() =>
            openFields({ group: 'design', entry: selectedPage.labelPath?.startsWith('localizations.') ? `page-labels-${selectedPage.locale}` : 'page-labels' }, selectedPage.labelPath)}>{editorText.editLabel}</button>}
          {!!Object.keys(changes).length && previewStatus && <p className={styles.help} role={previewStatus === 'failed' ? 'alert' : 'status'}>
            {previewStatus === 'failed' ? editorText.previewError : editorText.updating}
          </p>}
        </div>}
        <div className={mobile ? styles.mobilePreview : undefined}>
          <iframe ref={frame} title={copy.preview} src={frameUrl} srcDoc={Object.keys(changes).length && rendered?.path === pagePath ? rendered.html : undefined} sandbox="allow-same-origin"
            referrerPolicy="no-referrer" onLoad={connectPreview} />
        </div>
      </section>
      {!readOnly && <aside className={`${styles.card} ${styles.editorCard}`}>
        {(settings || workshop) ? <nav className={styles.studioTabs} aria-label={advanced.sections}>
          {(Object.keys(studioTabs) as (keyof typeof studioTabs)[]).map(key =>
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => {setTab(key); if(key==='workshop') {setAddition(null); setFocus(undefined);}}}>{studioTabs[key]}</button>)}
        </nav> : <h2>{copy.content}</h2>}
        <form method="post" action={action} hidden={tab !== 'content' && tab !== 'workshop'} onSubmit={event => {
          if (activeUpload.current) event.preventDefault();
        }}>
          <input type="hidden" name="action" value="draft" />
          <input type="hidden" name="expected" value={expected} />
          <input type="hidden" name="revision" value={revision} />
          <input type="hidden" name="panel" value={tab==='workshop'?'workshop':group.id} />
          <input type="hidden" name="record" value={entry?.id ?? ''} />
          <input type="hidden" name="preview" value={pagePath} />
          <input type="hidden" name="changes" value={JSON.stringify(changes)} />
          {tab==='workshop' && workshop && preset ? <WorkshopPanel key={focus?.key} focus={focus?.path}
            data={workshop} locale={locale} value={preset} onChange={updateWorkshop} preview={preview}
            media={(path,label,url,updateMedia)=>{
              const field:Field={path,label,value:url,kind:'image',optional:true,limit:2048};
              return <Control field={field} value={url} labels={labels} preview={preview}
                media={[...new Set([...model.media,...uploads])]} update={updateMedia}
                upload={file=>{void upload(field,file,updateMedia);}} messages={messages} status={uploadStatus?.path===path?uploadStatus:undefined}/>;
            }}/> : <>
          <div className={styles.tabs} role="group" aria-label={copy.content}>
            {model.groups.map(item => (
              <button key={item.id} type="button" aria-pressed={item.id === group.id} onClick={() => { setGroup(item.id); setAddition(null); }}>
                <i className={'ri-' + item.icon} aria-hidden="true" />{item.label}
              </button>
            ))}
          </div>
          <div className={styles.fields}>
            {group.note && <p className={styles.help}>{group.note}</p>}
            {group.additions?.length ? <div className={styles.additions}>
              {group.additions.map(kind => <button key={kind} type="button" aria-pressed={kind === addition} onClick={() => setAddition(kind)}>
                <i className="ri-add-line" aria-hidden="true" />{titles[kind]}
              </button>)}
            </div> : null}
            {addition ? <fieldset className={styles.addFields}>
              <legend>{titles[addition]}</legend>
              <input type="hidden" name="addition" value={addition} />
              <label>{addition === 'faq' ? labels.question : labels.title}<input name="addition-title" maxLength={160} required /></label>
              {addition !== 'faq' && <label>{labels.slug}<input name="addition-slug" maxLength={64} pattern="[a-z0-9]+(?:\x2d[a-z0-9]+)*" placeholder="kurumsal" required /></label>}
              {addition !== 'faq' && addition !== 'section' && <label>{labels.summary}<textarea name="addition-summary" rows={2} maxLength={340} required /></label>}
              {addition === 'article' && <label>{labels.date}<input name="addition-date" type="date" required /></label>}
              <label>{addition === 'faq' ? labels.answer : labels.body}<textarea name="addition-body" rows={5} maxLength={4000} required /></label>
              <button type="button" onClick={() => setAddition(null)}>{labels.cancelAdd}</button>
            </fieldset> : <>
              {group.entries.length > 1 && <label>{labels.record}<select value={entry?.id} onChange={event => setSelections(current => ({ ...current, [group.id]: event.target.value }))}>
                {group.entries.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select></label>}
              {!entry && <p className={styles.help}>{labels.empty}</p>}
              {entry?.fields.map(field => <Control key={field.path} field={field} value={changes[field.path] ?? field.value}
                labels={labels} preview={preview} media={[...new Set([...model.media, ...uploads])]} update={value => update(field, value)}
                upload={file => { void upload(field, file); }} messages={messages} status={uploadStatus?.path === field.path ? uploadStatus : undefined} />)}
            </>}
          </div>
          </>}
          {changes['@workshop'] && previewStatus==='failed' && <p role="alert" className={styles.help}>{workshopCopy.labels.required}</p>}
          <div className={styles.saveBar}>
            <p className={styles.help} aria-live="polite">{Object.keys(changes).length || addition ? labels.changed : labels.savedHint}</p>
            <button className="btn btn-primary" type="submit" disabled={uploadStatus?.pending || (!!changes['@workshop'] && !!previewStatus)}>{copy.save}</button>
          </div>
        </form>
        {settings && <div hidden={tab === 'content'||tab==='workshop'}><SettingsForm settings={settings} locale={locale} action={action} revision={revision}
          expected={expected} save={copy.save} activeTab={tab === 'content'||tab==='workshop' ? 'design' : tab} /></div>}
      </aside>}
    </div>
  );
}
