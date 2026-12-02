const IT=new Intl.Collator('it',{sensitivity:'base'}),key=t=>t.replace(/^[^\p{L}\p{N}]+/u,''),LET=/^(?:[A-Z]|0-9)$/,uq=s=>s.replace(/^"+|"+$/g,'').trim();
const nk=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const letter=t=>{const f=key(t)[0]||'#';return /\p{L}/u.test(f)?f.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase():'0-9'};
// Temi di progetto grafico per dizionari (formato, corpo, interlinea, allineamento, forma della voce)
export const DICT_THEMES=[
 {n:'Consultazione classica',d:'Serif compatto e giustificato, come i dizionari tradizionali.',th:'accademico',font:'Times New Roman',size:'6x9',fmt:'inline',fst:0,o:{fs:10,lh:1.3,ps:3,al:'justify',hy:true,ind:0}},
 {n:'Moderno sans',d:'Lemma in evidenza sopra la definizione, molto leggibile.',th:'moderno',font:'Calibri',size:'6x9',fmt:'stack',fst:2,o:{fs:9.5,lh:1.4,ps:5,al:'left',hy:false,ind:0}},
 {n:'Enciclopedico',d:'Lemmi in maiuscolo, corpo ampio, formato 7×10.',th:'saggistica',font:'Cambria',size:'7x10',fmt:'upper',fst:7,o:{fs:10,lh:1.35,ps:5,al:'justify',hy:true,ind:0}},
 {n:'Tascabile',d:'Compatto e denso, da tenere in tasca.',th:'romanzo',font:'Times New Roman',size:'5x8',fmt:'inline',fst:8,o:{fs:9,lh:1.25,ps:2,al:'justify',hy:true,ind:0,mt:14,mb:16,mi:18,mo:12}},
 {n:'Lettura ampia',d:'Corpo grande e molta aria: massima leggibilità.',th:'grande',font:'Georgia',size:'7x10',fmt:'stack',fst:6,o:{fs:12,lh:1.5,ps:6,al:'left',hy:false,ind:0}}];
// Riconosce: "termine — definizione", "termine: definizione", CSV/TSV (;), oppure righe alternate termine / definizione
export function parseGlossary(text){
 const L=(text||'').replace(/\t+/g,' ; ').split(/\r?\n/).map(s=>s.replace(/\*/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);if(!L.length)return [];
 const sp=l=>l.match(/^(.{1,60}?)\s+[—–-]\s+(.+)$/)||l.match(/^([^:;]{1,60}):\s+(.+)$/)||l.match(/^([^;]{1,60}?)\s*;\s*(.+)$/),out=[];let cur=null;
 if(L.filter(l=>sp(l)).length>=L.length*.7){for(const l of L){const m=sp(l);if(m){cur={term:uq(m[1]),def:uq(m[2])};out.push(cur)}else if(cur)cur.def+=' '+l}return out}
 for(const l of L){if(l.length<=60&&!/[.!?;:,]$/.test(l)&&(!cur||cur.def)){cur={term:l,def:''};out.push(cur)}else if(cur)cur.def+=(cur.def?' ':'')+l;else{cur={term:l,def:''};out.push(cur)}}
 return out}
export function dedupe(es){const seen=new Set(),list=[];let removed=0;for(const e of es){const k=nk(e.term)+'|'+nk(e.def);if(seen.has(k)){removed++;continue}seen.add(k);list.push(e)}return {list,removed}}
export function audit(es){const lt=new Map(),by=new Map();let empty=0;
 for(const e of es){const L=letter(e.term);lt.set(L,(lt.get(L)||0)+1);const t=nk(e.term);by.set(t,(by.get(t)||[]).concat(e));if(!(e.def||'').trim())empty++}
 return {n:es.length,letters:new Map([...lt].sort((a,b)=>IT.compare(a[0],b[0]))),variants:[...by].filter(([,v])=>v.length>1).map(([,v])=>v[0].term),empty}}
const fmtEntry=(e,fmt)=>{const t=fmt==='upper'?e.term.toUpperCase():e.term,d=((e.def||'')+(e.ex?` *Es.: ${e.ex}*`:'')+(e.see?` Vedi anche: ${e.see}.`:'')).trim();
 return fmt==='stack'?(d?[`**${t}**`,d]:[`**${t}**`]):[d?`**${t}** — ${d}`:`**${t}**`]};
export function glossaryChapters(entries,fmt='inline'){
 const s=[...entries].sort((a,b)=>IT.compare(key(a.term),key(b.term))),g=new Map();
 for(const e of s){const k=letter(e.term);if(!g.has(k))g.set(k,[]);g.get(k).push(e)}
 const ch=[{kind:'sec',title:'Come usare questo dizionario',text:`Le voci sono in ordine alfabetico, senza numerazione: il termine è in **grassetto**, seguito dalla definizione.\nIl dizionario contiene ${entries.length} voci.`}];
 for(const [k,es] of g)ch.push({kind:'sub',title:k,text:es.flatMap(e=>fmtEntry(e,fmt)).join('\n')});return ch}
export function entriesFromBook(b){const out=[];let cur=null;
 b.chapters.filter(c=>c.kind==='sub'&&LET.test(c.title)).forEach(c=>c.text.split('\n').forEach(l=>{const m=l.match(/^\*\*(.+?)\*\*\s*(?:—\s*(.*))?$/);
  if(m){cur={term:m[1],def:(m[2]||'').trim()};out.push(cur)}else if(cur&&l.trim())cur.def+=(cur.def?' ':'')+l.trim()}));return out}
export function rebuildBook(b,extra=[]){const f=b.dfmt||'inline',all=dedupe([...entriesFromBook(b),...extra]).list,
 isD=c=>(c.kind==='sub'&&LET.test(c.title))||c.title==='Come usare questo dizionario',idx=b.chapters.findIndex(isD),keep=b.chapters.filter(c=>!isD(c));
 keep.splice(idx<0?keep.length:idx,0,...glossaryChapters(all,f).map(x=>({id:crypto.randomUUID(),...x})));return {chapters:keep}}
