import JSZip from 'jszip';
const SEC=/^(prefazione|introduzione|premessa|conclusion[ei]|epilogo|prologo|ringraziamenti|biografia|nota|note|bibliografia|appendice|postfazione)/i;
const clean=s=>s.replace(/\s+/g,' ').trim(),P=s=>new DOMParser().parseFromString(s,'application/xml');
const kind=t=>/^(copyright|diritti)/i.test(t)?'copy':/^(dedica|dedication)/i.test(t)?'dedica':/^(frontespizio|title ?page)/i.test(t)?'front':SEC.test(t)?'sec':'cap';
const MAX_IMPORT=25*1024*1024,MAX_CHAPTERS=2000,MAX_CH_TEXT=400000,MAX_META=300;
const lim=(s,m=MAX_CH_TEXT)=>String(s||'').slice(0,m);
function normChapters(chs){
 const src=Array.isArray(chs)?chs.slice(0,MAX_CHAPTERS):[];
 const out=src.map((c,i)=>({kind:String(c?.kind||'cap'),title:lim(c?.title||`Capitolo ${i+1}`,200)||`Capitolo ${i+1}`,text:lim(c?.text||'')}));
 return out.length?out:[{kind:'cap',title:'Capitolo 1',text:''}];
}
function build(bl){
 if(!bl.some(x=>x.h))bl=bl.map(x=>({...x,h:/^(capitolo|chapter|parte)\s+([0-9]+|[ivxlc]+)\b/i.test(x.t)&&x.t.length<80}));
 const none=!bl.some(x=>x.h),out=[];let cur=null;
 for(const x of bl){if(x.h){cur={title:x.t,kind:x.h===2?'sub':kind(x.t),text:[]};out.push(cur)}else{if(!cur){cur={title:none?'Capitolo 1':'Introduzione',kind:none?'cap':'sec',text:[]};out.push(cur)}cur.text.push(x.t)}}
 return normChapters(out.map(c=>({kind:c.kind,title:c.title,text:c.text.join('\n')})))}
const cap=s=>s===s.toUpperCase()?s.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()):s,nrm=s=>s.toLowerCase().replace(/\W/g,'');
async function docx(f){
 const z=await JSZip.loadAsync(f),docFile=z.file('word/document.xml');if(!docFile)throw new Error('DOCX non valido');
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',d=P(await docFile.async('string'));
 const sx=z.file('word/styles.xml')?await z.file('word/styles.xml').async('string'):'',def=+((sx.match(/<w:docDefaults>[\s\S]*?<w:sz w:val="(\d+)"/)||[])[1]||22);
 const on=e=>!!e&&!['0','false'].includes(e.getAttributeNS(W,'val')),bl=[];
 const mk=r=>{const t=r.t,l=t.match(/^\s*/)[0],e=t.match(/\s*$/)[0],c=t.trim();return c?l+(r.i?'*':'')+(r.b?'**':'')+c+(r.b?'**':'')+(r.i?'*':'')+e:t};
 for(const p of [...d.getElementsByTagNameNS(W,'p')].slice(0,50000)){
  const st=(p.getElementsByTagNameNS(W,'pStyle')[0]?.getAttributeNS(W,'val')||'').replace(/\s/g,'').toLowerCase(),rs=[];
  for(const r of p.getElementsByTagNameNS(W,'r')){const pr=r.getElementsByTagNameNS(W,'rPr')[0],t=[...r.childNodes].map(n=>n.localName==='t'?n.textContent:n.localName==='tab'||n.localName==='br'?' ':'').join('').replace(/\*/g,'∗');if(!t)continue;
   const b=on(pr?.getElementsByTagNameNS(W,'b')[0]),i=on(pr?.getElementsByTagNameNS(W,'i')[0]),sz=+(pr?.getElementsByTagNameNS(W,'sz')[0]?.getAttributeNS(W,'val')||def),l=rs[rs.length-1];
   if(l&&l.b===b&&l.i===i&&l.sz===sz)l.t+=t;else rs.push({t,b,i,sz})}
  const t=clean(rs.map(r=>r.t).join(''));if(!t)continue;const ne=rs.filter(r=>r.t.trim());
  bl.push({t:lim(t,2000),mk:lim(clean(rs.map(mk).join('')),4000),sz:Math.max(...ne.map(r=>r.sz)),b:ne.every(r=>r.b),st,ti:/^(title|titolo)$/.test(st)})}
 const hist={};bl.forEach(x=>{if(x.t.length>80)hist[x.sz]=(hist[x.sz]||0)+x.t.length});
 const body=+(Object.entries(hist).sort((a,b)=>b[1]-a[1])[0]?.[0]||def);
 const H1=x=>/^(heading1|titolo1)$/.test(x.st),H2=x=>/^(heading[23]|titolo[23])$/.test(x.st),part=x=>/^PARTE\s+([IVXLC]+|\d+)\b/i.test(x.t)&&x.t.length<120;
 const big=x=>x.b&&x.t.length<=110&&x.sz>=body*1.6&&!x.ti,num=/^(([IVXLC]+|\d+)[.)]\s|capitolo\s)/i,struct=x=>H1(x)||part(x)||(big(x)&&num.test(x.t));
 const fi=bl.findIndex(struct);
 if(fi<0)return {title:'',author:'',chapters:build(bl.map(x=>({h:H1(x)?1:0,t:x.mk})))};
 const front=bl.slice(0,fi),rest=bl.slice(fi);let title='',sub='',author='',cp=[];
 if(front.length){const M=Math.max(...front.map(x=>x.sz));let k=0;const tt=[];while(k<front.length&&front[k].sz===M){tt.push(front[k].t);k++}
  title=cap(tt.join(' '));const seen=new Set([nrm(tt.join(' '))]);
  for(const x of front.slice(k)){const n=nrm(x.t);if(!n||seen.has(n))continue;seen.add(n);
   if(/©|diritti riservati|isbn|prima edizione|copyright/i.test(x.t))cp.push(x.t);else if(!sub&&x.t.length>25)sub=x.t;else if(!author&&x.t.length<=45)author=cap(x.t)}}
 const out=[];let cur=null,lastPart='';const open=(t,k)=>{cur={title:t,kind:k,text:[]};out.push(cur)};
 for(const x of rest){
  if(part(x)){if(x.t!==lastPart){out.push({title:x.t,kind:'part',text:[]});lastPart=x.t}cur=null;continue}
  if(H1(x)||big(x)){if(/^(indice|sommario)$/i.test(x.t)){cur={kind:'skip',text:[]};continue}open(x.t,num.test(x.t)?'cap':kind(x.t));continue}
  if(cur?.kind==='skip')continue;if(!cur)open('Introduzione','sec');
  if(H2(x)||(x.b&&x.t.length<=90&&x.sz>=body*1.15&&x.sz<body*1.6&&!/[.;:!?]$/.test(x.t)))cur.text.push('## '+x.t);else cur.text.push(x.mk)}
 if(cp.length)out.unshift({title:'Copyright',kind:'copy',text:cp});
 let ct='',ca='';const c=z.file('docProps/core.xml');if(c){const m=P(await c.async('string'));ct=m.getElementsByTagNameNS('*','title')[0]?.textContent||'';ca=m.getElementsByTagNameNS('*','creator')[0]?.textContent||''}
 return {title:lim(title||ct,200),author:lim(author||ca,120),subtitle:lim(sub,300),chapters:normChapters(out.map(c=>({kind:c.kind,title:c.title,text:c.text.join('\n')})))}}
const norm=p=>{const o=[];p.split('/').forEach(s=>s==='..'?o.pop():s&&s!=='.'&&o.push(s));return o.join('/')};
async function epub(f){
 const z=await JSZip.loadAsync(f),file=p=>z.file(p)||z.file(decodeURI(p));
 const cfile=file('META-INF/container.xml');if(!cfile)throw new Error('EPUB non valido');
 const op=P(await cfile.async('string')).getElementsByTagName('rootfile')[0]?.getAttribute('full-path');if(!op)throw new Error('EPUB non valido');
 const base=op.replace(/[^/]*$/,''),opfFile=file(op);if(!opfFile)throw new Error('EPUB non valido');
 const opf=P(await opfFile.async('string')),g=t=>opf.getElementsByTagNameNS('*',t)[0]?.textContent?.trim()||'',man={};
 [...opf.getElementsByTagNameNS('*','item')].forEach(i=>man[i.getAttribute('id')]=i);
 let cover='';const ci=Object.values(man).find(i=>(i.getAttribute('properties')||'').includes('cover-image'))||man[opf.querySelector('meta[name="cover"]')?.getAttribute('content')];
 if(ci){const cf=file(norm(base+ci.getAttribute('href')));if(cf){const mt=(ci.getAttribute('media-type')||'').toLowerCase(),b64=await cf.async('base64');if(/^image\/(png|jpe?g|webp)$/.test(mt)&&b64.length<=6_000_000)cover=`data:${mt};base64,${b64}`}}
 const chapters=[],bt=g('title').toLowerCase();
 for(const r of [...opf.getElementsByTagNameNS('*','itemref')].slice(0,MAX_CHAPTERS+200)){
  const it=man[r.getAttribute('idref')];if(!it||!/html/.test(it.getAttribute('media-type'))||(it.getAttribute('properties')||'').includes('nav'))continue;
  const ff=file(norm(base+it.getAttribute('href')));if(!ff)continue;
  const doc=new DOMParser().parseFromString(await ff.async('string'),'text/html'),title=clean(doc.querySelector('h1,h2,h3')?.textContent||'');
  const text=[...doc.body.querySelectorAll('p,li,h4,h5,h6,blockquote')].filter(e=>!(e.tagName==='BLOCKQUOTE'&&e.querySelector('p'))).map(e=>clean(e.textContent)).filter(Boolean).slice(0,4000);
  if(/^(indice|sommario|contents|table of contents)$/i.test(title)||!text.length||title.toLowerCase()===bt)continue;
  const t=title||`Sezione ${chapters.length+1}`;chapters.push({kind:kind(t),title:t,text:lim(text.join('\n'))});if(chapters.length>=MAX_CHAPTERS)break}
 return {title:g('title'),author:g('creator'),publisher:g('publisher'),cover,chapters:normChapters(chapters)}}
const NUM=/^(([IVXLC]+|\d+)[.)]\s|capitolo\s)/i,PART=/^PARTE\s+([IVXLC]+|\d+)\b/i,HR=/^(\*{3,}|-{3,}|_{3,}|\*\s\*\s\*)$/;
function md(text){
 let L=String(text||'').slice(0,3_000_000).replace(/^\uFEFF/,'').split(/\r?\n/),meta={};
 if(L[0]?.trim()==='---'){const e=L.findIndex((l,i)=>i>0&&l.trim()==='---');if(e>0){L.slice(1,e).forEach(l=>{const m=l.match(/^(\w+):\s*(.*)$/);if(m)meta[m[1].toLowerCase()]=m[2].trim().replace(/^["'“”]|["'“”]$/g,'')});L=L.slice(e+1)}}
 const out=[];let cur=null,last='';const open=(t,k)=>{if(out.length>=MAX_CHAPTERS){cur={kind:'skip',text:[]};return}cur={title:lim(t,200),kind:k,text:[]};out.push(cur)};
 for(let raw of L.slice(0,200000)){
  let t=clean(raw.replace(/<[^>]+>/g,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/\[\^[^\]]*\]/g,''));
  if(!t||HR.test(t))continue;
  let m;
  if((m=t.match(/^#\s+(.+)/))){const h=m[1].replace(/\*/g,'').trim();
   if(PART.test(h)){if(h!==last&&out.length<MAX_CHAPTERS){out.push({title:lim(h,200),kind:'part',text:[]});last=h}cur=null;continue}
   if(/^(indice|sommario)$/i.test(h)){cur={kind:'skip',text:[]};continue}
   open(h,NUM.test(h)?'cap':kind(h));continue}
  if(cur?.kind==='skip')continue;
  if((m=t.match(/^###\s+(.+)/))){open(m[1].replace(/\*/g,'').trim(),'sub');continue}
  if(!cur)open(out.length?'Introduzione':'Capitolo 1',out.length?'sec':'cap');
  if(cur?.text&&cur.text.join('\n').length>MAX_CH_TEXT)continue;
  if((m=t.match(/^#{2,}\s+(.+)/)))cur.text.push('## '+lim(m[1].replace(/\*/g,'').trim(),500));
  else cur.text.push(lim(t.replace(/^[*+]\s+/,'- '),5000))}
 return {title:lim(meta.titolo||meta.title||'',200),subtitle:lim(meta.sottotitolo||meta.subtitle||'',300),author:lim(meta.autore||meta.author||'',120),publisher:lim(meta.editore||meta.publisher||'',120),chapters:normChapters(out.map(c=>({kind:c.kind,title:c.title,text:c.text.join('\n')})))}}
export async function importBook(f){
 if(f&&typeof f.size==='number'&&f.size>MAX_IMPORT)throw new Error('file troppo grande (max 25 MB)');
 const ext=(f.name||'').split('.').pop().toLowerCase();let d;
 if(ext==='docx')d=await docx(f);else if(ext==='epub')d=await epub(f);
 else if(ext==='txt'||ext==='md'){if(f.size>5*1024*1024)throw new Error('file di testo troppo grande');d=md(await f.text())}
 else throw new Error('formato non supportato (usa .docx, .epub, .txt o .md)');
 d.title=lim(d.title||f.name.replace(/\.[^.]+$/,''),200)||'Senza titolo';d.subtitle=lim(d.subtitle||'',300);d.author=lim(d.author||'',120);d.publisher=lim(d.publisher||'',120);
 d.cover=(typeof d.cover==='string'&&/^data:image\/(png|jpe?g|webp);base64,/i.test(d.cover)&&d.cover.length<=6_000_000)?d.cover:'';
 d.chapters=normChapters(d.chapters);return d}
export function applyImport(b,d){
 const by=k=>(d.chapters||[]).find(c=>c.kind===k),rest=(d.chapters||[]).filter(c=>!['front','copy','dedica'].includes(c.kind)).map(c=>({id:crypto.randomUUID(),kind:c.kind||'cap',title:lim(c.title||'Sezione',200),text:lim(c.text||'')}));
 b.chapters=b.chapters.filter(c=>c.kind!=='cap').map(c=>by(c.kind)?{...c,title:c.title||by(c.kind).title,text:lim(by(c.kind).text||'')}:c).concat(rest.length?rest:[{id:crypto.randomUUID(),kind:'cap',title:'Capitolo 1',text:''}]);
 b.subtitle=lim(d.subtitle||'',300);b.publisher=lim(d.publisher||'',120);b.cover=(typeof d.cover==='string'&&/^data:image\/(png|jpe?g|webp);base64,/i.test(d.cover)&&d.cover.length<=6_000_000)?d.cover:'';return b}
export async function fileToText(f){const ext=(f.name||'').split('.').pop().toLowerCase();
 if(f&&typeof f.size==='number'&&f.size>MAX_IMPORT)throw new Error('file troppo grande');
 if(ext==='docx'){const z=await JSZip.loadAsync(f),W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',df=z.file('word/document.xml');if(!df)throw new Error('DOCX non valido');const d=P(await df.async('string'));
  return lim([...d.getElementsByTagNameNS(W,'p')].slice(0,50000).map(p=>[...p.getElementsByTagNameNS(W,'t')].map(n=>n.textContent).join('')).join('\n'),2_000_000)}
 return lim(await f.text(),2_000_000)}
