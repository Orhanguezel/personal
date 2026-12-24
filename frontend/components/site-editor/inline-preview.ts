import type { Field } from './editor-model';
import { imageTypes } from './media';

export function inlineCopy(locale: string) {
  if (locale === 'tr') return {
    edit: 'Ekranda düzenle', browse: 'Gezin', apply: 'Uygula', cancel: 'Vazgeç', image: 'Cihazdan görsel seç',
    hint: 'Önizlemede bir metne veya görsele tıklayın.',
  };
  if (locale === 'de') return {
    edit: 'Direkt bearbeiten', browse: 'Navigieren', apply: 'Übernehmen', cancel: 'Abbrechen', image: 'Bild vom Gerät auswählen',
    hint: 'Wählen Sie in der Vorschau einen Text oder ein Bild aus.',
  };
  return {
    edit: 'Edit on the page', browse: 'Navigate', apply: 'Apply', cancel: 'Cancel', image: 'Choose an image from your device',
    hint: 'Select a text or image in the preview.',
  };
}

export function installInlineStyles(doc: Document) {
  if (doc.head.querySelector('[data-studio-inline-styles]')) return;
  const style = doc.createElement('style');
  style.setAttribute('data-studio-inline-styles', '');
  style.textContent = `
    [data-editor-mode] [data-editor-path][tabindex]{cursor:pointer;outline-offset:3px}
    [data-editor-mode] [data-editor-path][tabindex]:is(:hover,:focus-visible){outline:2px solid #8166e9}
    .sb-inline-editor{position:fixed;inset:0 auto auto 0;margin:0;width:min(34rem,calc(100% - 1.5rem));max-height:calc(100% - 2rem);padding:1rem;
      border:1px solid #655984;border-radius:.65rem;background:#fff;color:#23212a;box-shadow:0 .5rem 2rem #27203a45;font:500 1rem/1.45 system-ui,sans-serif}
    .sb-inline-editor::backdrop{background:#211c3240}
    .sb-inline-editor label{display:grid;gap:.45rem;margin-bottom:.75rem}
    .sb-inline-editor :is(input,textarea){box-sizing:border-box;width:100%;padding:.55rem .65rem;background:#fff;color:#27243d;border:1px solid #766b84;border-radius:.35rem;font:inherit}
    .sb-inline-editor textarea{min-height:6rem;resize:vertical}
    .sb-inline-editor-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.45rem;margin-top:.7rem}
    .sb-inline-editor button{padding:.45rem .8rem;border:1px solid #635184;border-radius:.35rem;background:#fff;color:#44346a;font:inherit;cursor:pointer}
    .sb-inline-editor button:last-child{background:#5837b0;color:#fff}
  `;
  doc.head.append(style);
}

export function openInlineEditor(anchor: HTMLElement, field: Field, value: string, copy: ReturnType<typeof inlineCopy>,
  apply: (next: string) => void, upload: (file: File) => void) {
  const frame = anchor.ownerDocument.defaultView?.frameElement;
  const doc = frame?.ownerDocument ?? anchor.ownerDocument;
  const anchorRect = anchor.getBoundingClientRect();
  const frameRect = frame?.getBoundingClientRect();
  installInlineStyles(doc);
  doc.querySelector<HTMLDialogElement>('.sb-inline-editor')?.close();
  const dialog = doc.createElement('dialog');
  dialog.className = 'sb-inline-editor';
  dialog.setAttribute('aria-label', field.label);
  const label = doc.createElement('label');
  label.append(field.label);
  const input = doc.createElement(field.kind === 'textarea' ? 'textarea' : 'input');
  input.value = value;
  input.maxLength = field.limit;
  input.required = !field.optional;
  if (input.tagName === 'INPUT') {
    const single = input as HTMLInputElement;
    if (field.kind === 'date') single.type = 'date';
    if (field.kind === 'number') single.inputMode = 'numeric';
    if (field.kind === 'image' || field.kind === 'social') single.inputMode = 'url';
  }
  label.append(input);
  dialog.append(label);
  if (field.kind === 'image') {
    const picker = doc.createElement('label');
    picker.append(copy.image);
    const file = doc.createElement('input');
    file.type = 'file';
    file.accept = imageTypes.join(',');
    file.addEventListener('change', () => {
      const selected = file.files?.[0];
      if (!selected) return;
      dialog.close();
      upload(selected);
    });
    picker.append(file);
    dialog.append(picker);
  }
  const actions = doc.createElement('div');
  actions.className = 'sb-inline-editor-actions';
  const commit = () => {
    if (!input.reportValidity()) return;
    dialog.close();
    apply(input.value);
  };
  const button = (text: string, action: () => void) => {
    const control = doc.createElement('button');
    control.type = 'button';
    control.textContent = text;
    control.addEventListener('click', action);
    return control;
  };
  actions.append(button(copy.cancel, () => dialog.close()), button(copy.apply, commit));
  dialog.append(actions);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('keydown', event => {
    if (event.target === input && event.key === 'Enter' && !event.isComposing && (field.kind !== 'textarea' || event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      commit();
    }
  });
  doc.body.append(dialog);
  dialog.showModal();
  if (doc.defaultView) {
    const { innerWidth, innerHeight } = doc.defaultView;
    const { width, height } = dialog.getBoundingClientRect();
    const below = (frameRect?.top ?? 0) + anchorRect.bottom + 10;
    const top = below + height > innerHeight - 12 ? (frameRect?.top ?? 0) + anchorRect.top - height - 10 : below;
    const left = (frameRect?.left ?? 0) + anchorRect.left;
    dialog.style.top = `${Math.max(12, Math.min(top, innerHeight - height - 12))}px`;
    dialog.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
  }
  input.focus();
}
