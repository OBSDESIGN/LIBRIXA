import {useEffect, useMemo, useRef, useState} from 'react';
import {db, sanitizeBook} from '../storage/db';
import Preview from '../preview/Preview';
import Panel from './Panel';
import {paginate, canvasMeasure} from '../lib/layout';
import {opt} from '../lib/themes';
import {exportPdf} from '../exporters/pdf';
import {exportDocx} from '../exporters/docx';
import {exportEpub} from '../exporters/epub';

const uid=()=>Math.random().toString(36).slice(2,10);
const KINDS=[['front','Frontespizio'],['copy','Copyright'],['dedica','Dedica'],['toc','Indice'],['part','Parte'],['cap','Capitolo'],['sec','Sezione'],['sub','Sottosezione']];
const ADD_KINDS=[['cap','Capitolo'],['dedica','Dedica'],['front','Frontespizio'],['copy','Copyright'],['toc','Indice'],['part','Parte'],['sec','Sezione'],['sub','Sottosezione'],['bib','Bibliografia'],['note','Note'],['ring','Ringraziamenti']];

export default function Editor({id, onBack}){
  const [b,setB]=useState(null);
  const [ci,setCi]=useState(0);
  const [jump,setJump]=useState(null);
  const [all,setAll]=useState(false);
  const [busy,setBusy]=useState('');
  const [addOpen,setAddOpen]=useState(false);
  const [expOpen,setExpOpen]=useState(false);
  const [renaming,setRenaming]=useState(null); // chapter id
  const [dragI,setDragI]=useState(null);
  const saveT=useRef();

  useEffect(()=>{ let on=true; db.books.get(id).then(x=>{ if(on) setB(sanitizeBook(x)); }).catch(()=>{}); return ()=>{on=false}; },[id]);
  useEffect(()=>{ if(!b) return; clearTimeout(saveT.current); saveT.current=setTimeout(()=>{ db.books.put({...b,updated:Date.now()}).catch(()=>{}); }, 400); return ()=>clearTimeout(saveT.current); },[b]);

  const o = useMemo(()=>b?opt(b):null,[b]);
  const measure = useMemo(()=>{ if(!b||!o) return ()=>8; return canvasMeasure(o.font, (b.fs||11)*(96/72)); },[b?.fs,b?.font,b?.theme,o]);
  const L = useMemo(()=>b?paginate(b,measure):{pages:[],lh:16,W:152,H:228,loc:{}},[b,measure]);

  if(!b) return <div className="app"><header><button onClick={onBack}>← Libreria</button><div className="t">Caricamento...</div></header></div>;

  const ch=b.chapters||[];
  const upCh=(i,patch)=>setB(p=>{ const chapters=p.chapters.map((c,idx)=>idx===i?{...c,...patch}:c); return {...p,chapters}; });
  const addCh=(ksel='cap')=>setB(p=>{
    const map={bib:{kind:'sec',title:'Bibliografia'}, note:{kind:'sec',title:'Note'}, ring:{kind:'sec',title:'Ringraziamenti'}};
    const presetKind=map[ksel];
    const kind=presetKind?presetKind.kind:ksel;
    const label=ADD_KINDS.find(k=>k[0]===ksel)?.[1]||'Sezione';
    const n=p.chapters.filter(x=>x.kind===kind).length+1;
    const title = presetKind ? presetKind.title : (kind==='cap' ? `Capitolo ${n}` : (kind==='sec'||kind==='sub' ? `${label} ${n}` : label));
    const c={id:uid(),kind,title,text:''};
    const chapters=[...p.chapters,c];
    setCi(chapters.length-1);
    return {...p,chapters};
  });
  const delCh=(i)=>setB(p=>{ if(p.chapters.length<=1) return p; const chapters=p.chapters.filter((_,idx)=>idx!==i); setCi(Math.max(0,Math.min(ci,chapters.length-1))); return {...p,chapters}; });
  const mvCh=(i,d)=>setB(p=>{ const j=i+d; if(j<0||j>=p.chapters.length) return p; const chapters=[...p.chapters]; const [it]=chapters.splice(i,1); chapters.splice(j,0,it); setCi(j); return {...p,chapters}; });
  const doExport=async(kind)=>{ setBusy(kind); try{ if(kind==='pdf') await exportPdf(b); if(kind==='docx') await exportDocx(b); if(kind==='epub') await exportEpub(b); } finally{ setBusy(''); } };

  return <div className="app" onClick={()=>{ if(addOpen) setAddOpen(false); if(expOpen) setExpOpen(false); }}>
    <header>
      <button onClick={onBack}>← Libreria</button>
      <div className="t" title={b.title}>{b.title||'Senza titolo'}</div>
      <span className="sp"/>
      <div style={{position:'relative'}} onClick={e=>e.stopPropagation()}>
        <button disabled={!!busy} onClick={()=>setExpOpen(v=>!v)}>{busy ? 'Esporto...' : 'Esporta ▾'}</button>
        {expOpen && !busy && <div style={{position:'absolute',right:0,top:'100%',zIndex:30,background:'#1e293b',border:'1px solid #334155',borderRadius:8,marginTop:4,padding:4,display:'grid',gap:2,minWidth:120}}>
          {[['pdf','PDF'],['docx','DOCX'],['epub','EPUB']].map(([k,l])=><button key={k} style={{width:'100%',justifyContent:'flex-start',background:'transparent',border:'none',color:'#e2e8f0',height:30}} onClick={()=>{setExpOpen(false); doExport(k);}}>{l}</button>)}
        </div>}
      </div>
    </header>
    <div className="cols">
      <aside>
        <div style={{position:'relative',marginBottom:8}} onClick={e=>e.stopPropagation()}>
          <button style={{width:'100%'}} onClick={()=>setAddOpen(v=>!v)}>+ Aggiungi ▾</button>
          {addOpen && <div style={{position:'absolute',left:0,right:0,top:'100%',zIndex:30,background:'#1e293b',border:'1px solid #334155',borderRadius:8,marginTop:4,padding:4,display:'grid',gap:2}}>
            {ADD_KINDS.map(([k,l])=><button key={k} style={{width:'100%',justifyContent:'flex-start',background:'transparent',border:'none',color:'#e2e8f0',height:30}} onClick={()=>{addCh(k); setAddOpen(false);}}>{l}</button>)}
          </div>}
        </div>
        {ch.map((c,i)=><div key={c.id||i} className={'ch'+(i===ci?' on':'')+(dragI===i?' over':'')} draggable onDragStart={()=>setDragI(i)} onDragOver={e=>{e.preventDefault();}} onDrop={e=>{e.preventDefault(); if(dragI==null||dragI===i) return; setB(p=>{ const chapters=[...p.chapters]; const [it]=chapters.splice(dragI,1); chapters.splice(i,0,it); return {...p,chapters}; }); setCi(i); setDragI(null); }} onDragEnd={()=>setDragI(null)} onClick={()=>{setCi(i); setJump({ci:i});}}>
          <div style={{flex:1,minWidth:0}}>
            {renaming===c.id
              ? <input autoFocus value={c.title||''} onChange={e=>upCh(i,{title:e.target.value})} onBlur={()=>setRenaming(null)} onKeyDown={e=>{ if(e.key==='Enter'||e.key==='Escape'){ e.preventDefault(); setRenaming(null); } }} style={{width:'100%',height:24,padding:'0 4px'}} />
              : <div onDoubleClick={e=>{e.stopPropagation(); setRenaming(c.id);}} style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}} title="Doppio click per rinominare">{c.title||'Senza titolo'}</div>}
            <small>{KINDS.find(k=>k[0]===c.kind)?.[1]||c.kind||'cap'}</small>
          </div>
          <div className="ops" onClick={e=>e.stopPropagation()}>
            <button title="Su" onClick={()=>mvCh(i,-1)}>↑</button>
            <button title="Giù" onClick={()=>mvCh(i,1)}>↓</button>
            <button title="Elimina" onClick={()=>delCh(i)}>×</button>
          </div>
        </div>)}
      </aside>

      <div style={{minWidth:0,minHeight:0,display:'flex',flexDirection:'column'}}>
        <Preview b={b} L={L} jump={jump} upCh={upCh} onActive={setCi} all={all} setAll={setAll} canUndo={false} canRedo={false} onUndo={()=>{}} onRedo={()=>{}} />
      </div>

      <Panel b={b} setB={setB} />
    </div>
  </div>;
}
