'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { PricingPlan } from '@/integrations/shared';
import { PurchaseActions } from './PackagePicker';
import ModulePicker from './ModulePicker';
import type { ErpProduct, PackageItem, PackageModule, PackagedProduct, ProjectReference } from './packageCart';
import { amount } from './packageCart';
import styles from './packages.module.css';

export function inquiry(plan: PricingPlan, project: ProjectReference) {
  return '/tr/iletisim?' + new URLSearchParams({ paket:plan.code, proje:project.name, baslik:plan.title || plan.code });
}

function ProjectLink({ project }: { project: ProjectReference }) {
  return <Link className={styles.projectLink} prefetch={false} href={'/tr/portfolyo/' + project.slug}>
    Projeyi incele <i className="ri-arrow-right-up-line" aria-hidden="true" />
  </Link>;
}

function ProjectPreview({ project, plans, items, close }: {
  project: ProjectReference; plans: PricingPlan[]; items: PackageItem[]; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [share, setShare] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const plan = plans[index] ?? plans[0];
  const selection = (entry: PricingPlan) => items.find(i => i.projectId === project.id && i.code === entry.code);
  const item = selection(plan);
  return (
    <dialog ref={dialog} className={styles.dialog} aria-label={project.name + ' proje önizlemesi'}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.preview}>
        <header className={styles.toolbar}>
          <strong>{project.name}</strong>
          <button type="button" onClick={() => setShare(location.origin + '/tr/paketler?onizle=' + project.key)}>
            <i className="ri-link" aria-hidden="true" /> Paylaş
          </button>
          <button type="button" aria-label="Önizlemeyi kapat" onClick={close}><i className="ri-close-line" aria-hidden="true" /></button>
        </header>
        {share && <input className={styles.share} readOnly aria-label="Önizleme bağlantısı" value={share} onFocus={e => e.target.select()} />}
        <div className={styles.projectDetails}>
          <Image unoptimized src={project.image} alt={project.title} width={960} height={540} />
          <div>
            <ProjectLink project={project} />
            <p>{project.summary}</p>
            <ul>{plan.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          </div>
        </div>
        <div className={styles.purchase}>
          <div>
            <label htmlFor="reference-plan">Paket seçimi</label>
            <select id="reference-plan" value={index} onChange={event => setIndex(Number(event.target.value))}>
              {plans.map((entry,i) => {
                const row = selection(entry);
                return <option key={entry.id} value={i}>{entry.title} · {row ? amount(row) : 'Teklif alın'}</option>;
              })}
            </select>
            {item?.note && <small>{item.note}</small>}
          </div>
          {item ? <PurchaseActions item={item} /> :
            <Link className={styles.quote} href={inquiry(plan,project)}>Teklif iste <i className="ri-arrow-right-line" aria-hidden="true" /></Link>}
        </div>
      </div>
    </dialog>
  );
}

export function ProjectPicker({ projects, selected, select, plans, items, previewId }: {
  projects: ProjectReference[]; selected: ProjectReference; select: (id: string) => void;
  plans: PricingPlan[]; items: PackageItem[]; previewId?: string;
}) {
  const [preview, setPreview] = useState(previewId);
  const current = projects.find(p => p.key === preview);
  function open(project: ProjectReference) {
    select(project.key);
    setPreview(project.key);
  }
  return (
    <>
      {projects.length === 1 ? (
        <div className={styles.spotlight}>
          <button className={styles.cover} type="button" onClick={() => open(selected)} aria-label={selected.name + ' projesini önizle'}>
            <Image unoptimized src={selected.image} alt="" width={640} height={360} />
          </button>
          <div className={styles.caption}>
            <span>Referans proje</span>
            <h3>{selected.name}</h3>
            <p>{selected.summary}</p>
            <div className={styles.projectActions}>
              <button type="button" onClick={() => open(selected)}><i className="ri-eye-line" aria-hidden="true" /> Önizle</button>
              <ProjectLink project={selected} />
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className={styles.hint}>İhtiyacınıza en yakın projeyi seçip paketleri karşılaştırın.</p>
          <div className={styles.picker}>
            {projects.map(project => (
              <div className={styles.sample} key={project.id} data-selected={selected.id === project.id ? 'yes' : 'no'}>
                <button className={styles.cover} type="button" onClick={() => open(project)} aria-label={project.name + ' projesini önizle'}>
                  <Image unoptimized src={project.image} alt="" width={640} height={360} />
                </button>
                <div className={styles.controls}>
                  <strong>{project.name}</strong>
                  <button type="button" onClick={() => open(project)}><i className="ri-eye-line" aria-hidden="true" /> Önizle</button>
                  <button type="button" className={styles.choose} aria-pressed={selected.id === project.id}
                    aria-label={project.name + ' projesini seç'} onClick={() => select(project.key)}>
                    {selected.id === project.id ? <><i className="ri-check-line" aria-hidden="true" /> Seçildi</> : 'Seç'}
                  </button>
                </div>
                <ProjectLink project={project} />
              </div>
            ))}
          </div>
        </>
      )}
      {current && <ProjectPreview project={current} plans={plans} items={items} close={() => setPreview(undefined)} />}
    </>
  );
}

export function ProductPackage({ product, modules, monthly }: {
  product: PackagedProduct; modules: PackageModule[]; monthly: PackageModule | null;
}) {
  const group = product.package.group;
  const name = product.title.split(' — ')[0];
  const href = '/tr/urunler/' + product.slug;
  return (
    <section id={'paket-' + group} aria-labelledby={'paket-baslik-' + group} className={styles.erp}>
      <div className={styles.spotlight}>
        <Link className={styles.cover} href={href} aria-label={product.title} prefetch={false}>
          <Image unoptimized src={product.image} alt="" width={780} height={439} />
        </Link>
        <div className={styles.caption}>
          <span>Hazır yazılım</span>
          <h2 id={'paket-baslik-' + group}>{name}</h2>
          <p>{product.summary}</p>
          <div className={styles.projectActions}>
            {product.demo && <a className={styles.quote} href={product.demo} target="_blank" rel="noopener noreferrer">
              <i className="ri-play-circle-line" aria-hidden="true" /> Canlı demoyu aç</a>}
            <Link className={styles.projectLink} prefetch={false} href={href}>Ürünü incele <i className="ri-arrow-right-up-line" aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
      <ModulePicker modules={modules} monthly={monthly} name={name} />
    </section>
  );
}

const modules = ['Üretim', 'Stok', 'Sipariş', 'İnsan kaynakları', 'Teklif', 'Müşteri yönetimi'];

export function ErpPackage({ product }: { product: ErpProduct }) {
  const [chosen,setChosen] = useState<string[]>([]);
  const params = new URLSearchParams({paket:product.slug, baslik:product.title.split(' — ')[0]});
  for (const name of chosen) params.append('modul',name);
  return (
    <section id="paket-erp" aria-labelledby="erp-title" className={styles.erp}>
      <div className={styles.spotlight}>
        <Link className={styles.cover} href={'/tr/urunler/' + product.slug} aria-label={product.title} prefetch={false}>
          <Image unoptimized src={product.image} alt="" width={780} height={439} />
        </Link>
        <div className={styles.caption}>
          <span>ERP paketi</span>
          <h2 id="erp-title">{product.title.split(' — ')[0]}</h2>
          <p>Firmanızda kullanacağınız modülleri seçin. Fiyatı, iş akışınıza ve veri aktarımı ihtiyacınıza göre belirleyelim.</p>
          <fieldset className={styles.modules}>
            <legend className="visually-hidden">ERP modülleri</legend>
            {modules.map(name => <label key={name}>
              <input type="checkbox" checked={chosen.includes(name)} onChange={e =>
                setChosen(e.target.checked ? [...chosen,name] : chosen.filter(m => m !== name))} />
              {name}
            </label>)}
          </fieldset>
          <div className={styles.projectActions}>
            <Link className={styles.quote} prefetch={false} href={'/tr/iletisim?' + params}>ERP teklifi iste <i className="ri-arrow-right-line" aria-hidden="true" /></Link>
            <Link className={styles.projectLink} prefetch={false} href={'/tr/urunler/' + product.slug}>ERP’yi incele <i className="ri-arrow-right-up-line" aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
