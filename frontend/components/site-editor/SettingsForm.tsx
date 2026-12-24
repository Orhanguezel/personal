'use client';

import { useState, type FormEvent } from 'react';
import { features, languageIndex, settingsCopy, type FeatureKey, type StudioSettings } from './settings';
import styles from './editor.module.css';

type Tab = 'design' | 'motion' | 'marketing';
type Props = { settings: StudioSettings; locale: string; action: string; revision: string; expected: string; save: string; activeTab: Tab };

export default function SettingsForm({ settings, locale, action, revision, expected, save, activeTab }: Props) {
  const copy = settingsCopy(locale);
  const [widgets, setWidgets] = useState(settings.widgets);
  const [enabled, setEnabled] = useState(() => Object.fromEntries(features.map(key => [key, Boolean(settings.marketing[key])])));
  const [error, setError] = useState(false);
  const widgetKey = (name: string) => name === 'true' ? copy.on : name === 'false' ? copy.off : copy[name as keyof typeof copy] ?? name;
  const picked = (id: string, label: string) => locale === 'tr' && id !== label ? label : widgetKey(id) === id ? id.replaceAll('-', ' ') : widgetKey(id);

  function submit(event: FormEvent<HTMLFormElement>) {
    const values = new FormData(event.currentTarget);
    const value = (key: string) => String(values.get(key) ?? '').trim();
    const fields = Object.fromEntries(settings.fields.filter(field => values.has(field.path) && value(field.path) !== field.value)
      .map(field => [field.path, value(field.path)]));
    const marketing: Record<string, unknown> = {};
    for (const key of features) {
      if (!enabled[key]) {
        if (settings.marketing[key]) marketing[key] = null;
        continue;
      }
      if (key === 'analytics') { marketing[key] = { measurementId: value(key + '.id').toUpperCase() }; continue; }
      if (key === 'tagManager') {
        marketing[key] = { containerId: value(key + '.id').toUpperCase(), purpose: value(key + '.purpose') };
        continue;
      }
      const read = (field: string) => value(`${key}.${field}`);
      const href = read('href');
      const label = read('label');
      if (!read('title') || !read('text') || (key === 'ad' && !read('sponsor')) || Boolean(href) !== Boolean(label) ||
          (href && !/^(?:https:\/\/|\/(?!\/))/.test(href)) || (read('start') && read('end') && read('start') > read('end'))) {
        setError(true);
        event.preventDefault();
        return;
      }
      marketing[key] = { variant: read('variant'), title: read('title'), text: read('text'),
        ...(href ? { action: { href, label } } : {}), ...(read('start') ? { startsOn: read('start') } : {}),
        ...(read('end') ? { endsOn: read('end') } : {}), ...(key === 'ad' ? { sponsor: read('sponsor') } : {}),
        ...(key === 'popup' ? { trigger: read('trigger'), delayMs: Number(read('delay')) } : {}),
      };
    }
    if ((enabled.analytics && !/^G-[A-Z0-9]{4,16}$/.test(value('analytics.id').toUpperCase())) ||
        (enabled.tagManager && !/^GTM-[A-Z0-9]{4,16}$/.test(value('tagManager.id').toUpperCase()))) {
      setError(true);
      event.preventDefault();
      return;
    }
    const included = Object.fromEntries(Object.entries(marketing).filter(([key, value]) =>
      JSON.stringify(value) !== JSON.stringify(settings.marketing[key as FeatureKey])));
    const input = event.currentTarget.elements.namedItem('settings') as HTMLInputElement;
    input.value = JSON.stringify({ fields, ...(JSON.stringify(widgets) !== JSON.stringify(settings.widgets) ? { widgets } : {}),
      ...(Object.keys(included).length ? { marketing: included } : {}) });
    (event.currentTarget.elements.namedItem('tab') as HTMLInputElement).value = activeTab;
  }

  function editWidget(kind: string, change: Partial<{ layout: string; side: string }> | null) {
    setWidgets(current => {
      if (!change) return current.filter(item => item.kind !== kind);
      if (!current.some(item => item.kind === kind)) return [...current, { kind, layout: 'edge', side: 'right', ...change }];
      return current.map(item => item.kind === kind ? { ...item, ...change } : item);
    });
  }

  return <form className={styles.settingsForm} method="post" action={action} onSubmit={submit} noValidate>
    <input type="hidden" name="action" value="settings" />
    <input type="hidden" name="expected" value={expected} />
    <input type="hidden" name="revision" value={revision} />
    <input type="hidden" name="settings" />
    <input type="hidden" name="tab" />
    {(['design', 'motion'] as const).map(tab => <section key={tab} hidden={activeTab !== tab}>
      <h2>{tab === 'design' ? copy.h1 : copy.motion}</h2>
      <div className={styles.settingGrid}>{settings.fields.filter(item => item.tab === tab).map(({ path, label, value, options, optional, type }) => (
        <label key={path}>{label[languageIndex(locale)]}{type === 'hex'
          ? <input name={path} defaultValue={value} placeholder="#123456" maxLength={7} />
          : <select name={path} defaultValue={value}>
          {(optional || !value) && <option value="" disabled={!optional}>{copy.default}</option>}
          {options.map(([id, name]) => <option key={id} value={id}>{picked(id, name)}</option>)}
        </select>}</label>
      ))}</div>
      {tab === 'motion' && <fieldset className={styles.feature}><legend>{copy.region}</legend>
        {settings.widgetOptions.kinds.map(kind => {
          const item = widgets.find(widget => widget.kind === kind);
          return <div key={kind} className={styles.widget}>
            <label className={styles.check}><input type="checkbox" checked={!!item} onChange={event => editWidget(kind, event.target.checked ? {} : null)} />{widgetKey(kind)}</label>
            {item && <div className={styles.settingGrid}>
              <label>{copy.layout}<select value={item.layout} onChange={event => editWidget(kind, { layout: event.target.value })}>
                {settings.widgetOptions.layouts.map(layout => <option key={layout} value={layout}>{widgetKey(layout)}</option>)}
              </select></label>
              <label>{copy.location}<select value={item.side} onChange={event => editWidget(kind, { side: event.target.value })}>
                <option value="left">{copy.left}</option><option value="right">{copy.right}</option>
              </select></label>
            </div>}
          </div>;
        })}
      </fieldset>}
    </section>)}
    <section hidden={activeTab !== 'marketing'}>
      <h2>{copy.marketing}</h2>
      {features.map((key: FeatureKey) => {
        const value = settings.marketing[key];
        return <details className={styles.feature} key={key}>
          <summary>{copy[key]}<span className={styles.featureStatus}>{enabled[key] ? copy.on : copy.off}</span></summary>
          <label className={styles.check}><input type="checkbox" checked={enabled[key]} onChange={event => setEnabled(current => ({ ...current, [key]: event.target.checked }))} />{copy.on}</label>
          <div className={styles.settingGrid} hidden={!enabled[key]}>
            {key === 'analytics' ? <label>{copy.gaId}<input name={key + '.id'} defaultValue={value?.measurementId} placeholder="G-…" maxLength={18} /></label>
              : key === 'tagManager' ? <>
                <label>{copy.gtmId}<input name={key + '.id'} defaultValue={value?.containerId} placeholder="GTM-…" maxLength={20} /></label>
                <label>{copy.consent}<select name={key + '.purpose'} defaultValue={value?.purpose ?? 'marketing'}>
                  <option value="marketing">{copy.marketingOnly}</option><option value="analytics">{copy.statistics}</option>
                </select></label>
              </> : <>
                <label>{copy.layout}<select name={key + '.variant'} defaultValue={value?.variant}>
                  {settings.marketingVariants[key].map(id => <option value={id} key={id}>{widgetKey(id)}</option>)}
                </select></label>
                {key === 'ad' && <label>{copy.sponsor}<input name={key + '.sponsor'} defaultValue={value?.sponsor} maxLength={140} /></label>}
                <label>{copy.title}<input name={key + '.title'} defaultValue={value?.title} maxLength={140} /></label>
                <label>{copy.text}<textarea name={key + '.text'} defaultValue={value?.text} maxLength={420} rows={2} /></label>
                <label>{copy.action}<input name={key + '.label'} defaultValue={value?.action?.label} maxLength={140} /></label>
                <label>{copy.link}<input name={key + '.href'} defaultValue={value?.action?.href} maxLength={800} /></label>
                <label>{copy.start}<input type="date" name={key + '.start'} defaultValue={value?.startsOn} /></label>
                <label>{copy.end}<input type="date" name={key + '.end'} defaultValue={value?.endsOn} /></label>
                {key === 'popup' && <>
                  <label>{copy.trigger}<select name={key + '.trigger'} defaultValue={value?.trigger ?? 'manual'}>
                    <option value="manual">{copy.manual}</option><option value="delay">{copy.delay}</option></select></label>
                  <label>{copy.delayValue}<input type="number" min={1000} max={15000} name={key + '.delay'} defaultValue={value?.delayMs ?? 3000} /></label>
                </>}
              </>}
          </div>
        </details>;
      })}
    </section>
    {error && <p role="alert">{copy.invalid}</p>}
    <button className="btn btn-primary" type="submit">{save}</button>
  </form>;
}
