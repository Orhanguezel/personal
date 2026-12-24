'use client';

import { useState } from 'react';
import { settingsCopy } from './settings';
import styles from './editor.module.css';

export default function ExportForm({ locale, action, revision }: { locale: string; action: string; revision: string }) {
  const copy = settingsCopy(locale);
  const [target, setTarget] = useState('static');
  return <section className={`${styles.card} ${styles.handoff}`}>
    <h2>{copy.export}</h2><p>{copy.exportHelp}</p>
    <form method="get" action={action}>
      <input type="hidden" name="revision" value={revision} />
      <div className={styles.settingGrid}>
        <label>{copy.origin}<input name="origin" type="url" placeholder="https://example.com" maxLength={250} required /></label>
        <label>{copy.type}<select name="target" value={target} onChange={event => setTarget(event.target.value)}>
          <option value="static">{copy.static}</option><option value="php">{copy.php}</option>
        </select></label>
      </div>
      {target === 'php' && <label className={styles.check}><input name="forms" type="checkbox" value="yes" />{copy.forms}</label>}
      <button className="btn btn-primary" type="submit"><i className="ri-download-line" aria-hidden="true" /> {copy.zip}</button>
    </form>
  </section>;
}
