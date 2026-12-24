"use client";

import { useState, type ReactNode } from 'react';
import { workshopText, type Workshop, type WorkshopSelection } from './workshop';
import styles from './editor.module.css';

const limits:Record<string,number>={facts:6,process:8,packages:6,areas:30,values:4,badges:4,documents:6,comparisons:9,gallery:24};
const introductory=['eyebrow','headlineAccent','action','menuAction','hours','note','more','formTitle'];
const headings=['services','about','areas','articles','comparisons','gallery','faq','actions','process','packages'];
const iconNames:Record<string,string>={tool:'Alet',clock:'Saat',calendar:'Takvim',pin:'Konum',shield:'Kalkan',check:'Onay',chat:'Sohbet'};
type Row = Record<string,unknown>;
export type WorkshopMedia = (path:string, label:string, url:string, update:(value:string)=>void)=>ReactNode;

function get(object:Row,path:string):unknown {
  return path.split('.').reduce<unknown>((row,key)=>(row as Row | undefined)?.[key],object);
}
function set(object:Row,path:string,value:unknown) {
  const keys=path.split('.');
  const last=keys.pop()!;
  const parents: [Row,string][]=[];
  for(const key of keys){
    parents.push([object,key]);
    object=(object[key]??={}) as Row;
  }
  if(value==='' || value===undefined || (Array.isArray(value) && !value.length)) delete object[last];
  else object[last]=value;
  for(const [parent,key] of parents.reverse()){
    const item=parent[key] as Row;
    if(Array.isArray(item) || Object.keys(item).length || Array.isArray(parent)) break;
    delete parent[key];
  }
}

export default function WorkshopPanel({data,value,preview,locale,onChange,media,focus}:{
  data:Workshop;value:WorkshopSelection;preview:string;locale:string;
  onChange:(selection:WorkshopSelection)=>void;media:WorkshopMedia;focus?:string;
}) {
  const {labels:l,option}=workshopText(locale);
  const target=focus?.split('.')[1] ?? '';
  const [view,setView]=useState(target?'details':'templates');
  const [section,setSection]=useState(target && !introductory.includes(target) ? target : 'intro');
  const selected=data.templates.find(row=>row.id===value.templateId)!;
  const h=value.highlights;
  function change(path:string,next:unknown) {
    const highlights=structuredClone(h);
    set(highlights,path,next);
    onChange({...value,highlights});
  }
  function text(path:string,label:string,required=false,max=160) {
    const current=(get(h,path) as string)??'';
    const props={id:'editor-highlights.'+path,value:current,maxLength:max,required,
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change(path,e.target.value)};
    return <label key={path}>{label}{required?' *':''}
      {max===420?<textarea rows={3} {...props}/>:<input {...props} type={max===2048?'url':'text'} />}
    </label>;
  }
  function picture(path:string,title:string){
    const src=String(get(h,path+'.url')??'');
    return <div key={path}>
      {media('highlights.'+path+'.url',title,src,next=>{
        const highlights=structuredClone(h);
        set(highlights,path+'.url',next);
        if(next && !get(h,path+'.alt'))set(highlights,path+'.alt',title);
        onChange({...value,highlights});
      })}
      {(src || get(h,path+'.alt')!=null) && text(path+'.alt',l.alt,true)}
    </div>;
  }
  function list(path:string, max:number, render:(prefix:string)=>ReactNode, empty:Row={}){
    const items=(get(h,path)??[]) as Row[];
    return <div className={styles.workshopList}>
      {items.map((_,i)=><fieldset key={path+i}>
        <legend>{l[path.split('.').at(-1)!]} · {i+1}</legend>
        {render(path+'.'+i)}
        <button type="button" className={styles.workshopLink}
          onClick={()=>change(path,items.filter((__,idx)=>idx!==i))}>{l.remove}</button>
      </fieldset>)}
      {items.length<max && <button className={styles.workshopAdd} type="button"
        onClick={()=>change(path,[...items,empty])}>+ {l[path.split('.').at(-1)!]} · {l.add}</button>}
    </div>;
  }
  function group(key:string) {
    if(key==='intro')return introductory.map(name=>text(name,l[name]));
    if(key==='portrait')return <>{picture(key,l[key])}{!!h.portrait && <button className={styles.workshopLink} type="button" onClick={()=>change(key,undefined)}>{l.remove}</button>}</>;
    if(key==='headings')return headings.map(name=>{
      const path='headings.'+name;
      return <details key={name} open={focus?.startsWith('highlights.'+path+'.')||undefined}>
        <summary>{l[name]}</summary>
        {text(path+'.title',l.title,!!get(h,path))}{text(path+'.label',l.label)}{text(path+'.text',l.text,false,420)}
        {!!get(h,path) && <button className={styles.workshopLink} type="button" onClick={()=>change(path,undefined)}>{l.remove}</button>}
      </details>;
    });
    return list(key,limits[key],p=>{
      if(['gallery','badges','documents'].includes(key))return picture(p,l[key]);
      if(key==='comparisons')return <>{text(p+'.title',l.title,true)}{picture(p+'.before',l.before)}{picture(p+'.after',l.after)}</>;
      if(key==='areas')return <>{text(p+'.name',l.name,true)}{text(p+'.detail',l.detail)}{text(p+'.url',l.url,false,2048)}</>;
      if(key==='facts'||key==='values')return <>{text(p+'.value',l.value,true)}{text(p+'.label',l.label,true)}
        {key==='facts' && <label>{l.icon}<select value={String(get(h,p+'.icon')??'')} onChange={e=>change(p+'.icon',e.target.value)}>
          <option value="">{l.off}</option>{Object.entries(iconNames).map(([id,tr])=><option key={id} value={id}>{option(id,tr)}</option>)}
        </select></label>}</>;
      return <>{text(p+'.title',l.title,true)}{text(p+'.text',l.text,true,420)}
        {key==='packages' && <>{text(p+'.detail',l.detail)}{list(p+'.includes',8,path=>text(path+'.label',l.label,true))}</>}</>;
    },key==='packages'?{includes:[{}]}:{});
  }
  const enabled=(key:string)=>!!value.bands[key] && value.bands[key]!=='off';
  return <section className={styles.workshop} aria-label={l.template}>
    <p className={styles.help}>{l.hint}</p>
    <div className={styles.workshopTabs}>
      {['templates','variants','details'].map(key=><button type="button" key={key} aria-pressed={view===key} onClick={()=>setView(key)}>{l[key]}</button>)}
    </div>
    <div className={styles.currentTemplate}><i style={{background:selected.accent,borderColor:selected.background}}/>{selected.name}</div>
    {view==='templates' && <div className={styles.templateTiles}>
      {data.templates.map(row=><button type="button" key={row.id} aria-pressed={selected.id===row.id}
        onClick={()=>{if(row.id!==selected.id)onChange({...value,templateId:row.id,bands:row.id===data.selection.templateId?data.selection.bands:row.bands});}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" src={preview+'/_assets'+row.cover} alt="" width="160" height="90"/>
        <span style={{borderColor:row.accent}}>{row.name}</span>
        {row.id===selected.id && <b aria-label={l.selected}>✓</b>}
      </button>)}
    </div>}
    {view==='variants' && <>
      <p className={styles.help}>{l.empty}</p>
      <button type="button" className={styles.workshopLink} onClick={()=>onChange({...value,bands:selected.bands})}>{l.reset}</button>
      {Object.entries(data.variants).map(([key,options])=><label key={key}>{l[key]??data.labels[key]}
        <select id={'workshop-'+key} value={value.bands[key]??'off'} onChange={e=>onChange({...value,bands:{...value.bands,[key]:e.target.value}})}>
          <option value="off">{l.off}</option>{Object.entries(options).map(([id,label])=><option key={id} value={id}>{option(id,label)}</option>)}
        </select>
      </label>)}
    </>}
    {view==='details' && <>
      <label>{l.select}<select id="workshop-content" value={section} onChange={e=>setSection(e.target.value)}>
        {['intro','headings','portrait',...Object.keys(limits)].map(key=><option key={key} value={key}>{l[key]}</option>)}
      </select></label>
      {data.variants[section] && !enabled(section) && <button type="button" className={styles.workshopAdd}
        onClick={()=>onChange({...value,bands:{...value.bands,[section]:Object.keys(data.variants[section])[0]}})}>{l.activate}</button>}
      {group(section)}
    </>}
    {value!==data.selection && <button type="button" className={styles.workshopLink} onClick={()=>onChange(data.selection)}>{l.restore}</button>}
  </section>;
}
