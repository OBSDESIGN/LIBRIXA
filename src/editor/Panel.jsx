import {useState} from 'react';
import {themes,FONTS,preset} from '../lib/themes';
import {SIZES} from '../lib/layout';
import {readCover} from '../storage/db';

export default function Panel({b,setB}){
  const [tab,setTab]=useState('imp');
  const set=k=>e=>{const v=e.target.type==='checkbox'?e.target.checked:e.target.type==='number'?+e.target.value:e.target.value; setB(p=>({...p,[k]:v}));};
  const setS=k=>e=>setB(p=>({...p,[k]:e.target.value}));
  const applyTheme=k=>setB(p=>({...p,...preset(k)}));
  const onCover=async e=>{ const f=e.target.files?.[0]; e.target.value=''; if(!f) return; try{ const cover=await readCover(f); setB(p=>({...p,cover})); }catch{} };

  return <div className="panel">
    <div className="tabs">
      <button className={tab==='imp'?'on':''} onClick={()=>setTab('imp')}>Impaginazione</button>
      <button className={tab==='book'?'on':''} onClick={()=>setTab('book')}>Libro</button>
    </div>

    {tab==='imp' && <div className="pb">
      <label>Tema
        <select value={b.theme||'classico'} onChange={e=>applyTheme(e.target.value)}>
          {Object.entries(themes).map(([k,t])=><option key={k} value={k}>{t.name}</option>)}
        </select>
      </label>
      <label>Font
        <select value={b.font||''} onChange={set('font')}>
          <option value="">Predefinito tema</option>
          {Object.keys(FONTS).map(f=><option key={f} value={f}>{f}</option>)}
        </select>
      </label>
      <div className="g2">
        <label>Formato<select value={b.size||'6x9'} onChange={set('size')}>{Object.keys(SIZES).map(s=><option key={s} value={s}>{s}</option>)}</select></label>
        <label>Corpo (pt)<input type="number" min="8" max="18" step="0.5" value={b.fs||11} onChange={set('fs')}/></label>
      </div>
      <div className="g2">
        <label>Interlinea<input type="number" min="1" max="2.5" step="0.05" value={b.lh||1.4} onChange={set('lh')}/></label>
        <label>Paragrafo<input type="number" min="0" max="20" step="1" value={b.ps??0} onChange={set('ps')}/></label>
      </div>
      <div className="g2">
        <label>Rientro<input type="number" min="0" max="15" step="1" value={b.ind??0} onChange={set('ind')}/></label>
        <label>Allineamento<select value={b.al||'justify'} onChange={set('al')}><option value="justify">Giustificato</option><option value="left">A sinistra</option></select></label>
      </div>
      <div className="g2">
        <label>Margine sup.<input type="number" min="8" max="40" step="1" value={b.mt||20} onChange={set('mt')}/></label>
        <label>Margine inf.<input type="number" min="8" max="40" step="1" value={b.mb||20} onChange={set('mb')}/></label>
      </div>
      <div className="g2">
        <label>Interno<input type="number" min="8" max="40" step="1" value={b.mi||20} onChange={set('mi')}/></label>
        <label>Esterno<input type="number" min="8" max="40" step="1" value={b.mo||16} onChange={set('mo')}/></label>
      </div>
      <label className="chk"><input type="checkbox" checked={!!b.hy} onChange={set('hy')}/> Sillabazione</label>
      <label className="chk"><input type="checkbox" checked={!!b.recto} onChange={set('recto')}/> Capitoli su pagina destra</label>
      <label className="chk"><input type="checkbox" checked={b.rh!==false} onChange={set('rh')}/> Intestazioni di pagina</label>
    </div>}

    {tab==='book' && <div className="pb">
      <label>Titolo<input value={b.title||''} onChange={setS('title')}/></label>
      <label>Sottotitolo<input value={b.subtitle||''} onChange={setS('subtitle')}/></label>
      <label>Autore<input value={b.author||''} onChange={setS('author')}/></label>
      <label>Editore<input value={b.publisher||''} onChange={setS('publisher')}/></label>
      <div className="g2">
        <label>ISBN<input value={b.isbn||''} onChange={setS('isbn')}/></label>
        <label>Lingua<input value={b.language||'it'} onChange={setS('language')}/></label>
      </div>
      <label>Serie<input value={b.series||''} onChange={setS('series')}/></label>
      <label>Descrizione<textarea className="ta" rows={4} value={b.description||''} onChange={setS('description')}/></label>
      <label>Parole chiave<input value={b.keywords||''} onChange={setS('keywords')}/></label>
      <div className="g2">
        <label>Data pub.<input value={b.pubDate||''} onChange={setS('pubDate')}/></label>
        <label>Diritti<input value={b.rights||''} onChange={setS('rights')}/></label>
      </div>
      <div className="box">
        <b style={{fontSize:12}}>Copertina</b>
        {b.cover ? <img className="thumb" src={b.cover} alt="Copertina"/> : <small>Nessuna copertina</small>}
        <div style={{display:'flex',gap:8}}>
          <label className="btn" style={{flex:1,justifyContent:'center'}}>Carica<input type="file" accept="image/*" hidden onChange={onCover}/></label>
          {b.cover && <button onClick={()=>setB(p=>({...p,cover:''}))}>Rimuovi</button>}
        </div>
      </div>
    </div>}
  </div>;
}
