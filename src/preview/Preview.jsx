import {useEffect,useRef,useState} from 'react';import {opt} from '../lib/themes';import {MM,guide} from '../lib/layout';import {ToolbarGroup,ToolbarButton,ToolbarSeparator} from '../editor/toolbar/Toolbar';
const S=p=><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{p}</svg>;
const N=(y,n)=><text x="0.5" y={y} fontSize="5" fill="currentColor" stroke="none">{n}</text>;
const IC={sp:S(<><rect x="1.5" y="3" width="5.5" height="10" rx="1"/><rect x="9" y="3" width="5.5" height="10" rx="1"/></>),all:S(<><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></>),fit:S(<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>),
 ul:S(<><path d="M6 4h8M6 8h8M6 12h8"/><circle cx="2.5" cy="4" r=".6"/><circle cx="2.5" cy="8" r=".6"/><circle cx="2.5" cy="12" r=".6"/></>),ol:S(<><path d="M6 4h8M6 8h8M6 12h8"/>{N(5.5,1)}{N(9.5,2)}{N(13.5,3)}</>),
 q:S(<path d="M3 11V8.5C3 6.5 4 5.5 6 5M9.5 11V8.5C9.5 6.5 10.5 5.5 12.5 5"/>),h2:<b style={{fontSize:12}}>H2</b>,un:S(<path d="M3 7h7a3.5 3.5 0 0 1 0 7H6M3 7l3-3M3 7l3 3"/>),re:S(<path d="M13 7H6a3.5 3.5 0 0 0 0 7h4M13 7l-3-3M13 7l-3 3"/>)};
const FM=[['b',<b>B</b>,'**',1,'Grassetto (Ctrl+B)'],['i',<i style={{fontFamily:'serif',fontSize:15}}>I</i>,'*',1,'Corsivo (Ctrl+I)'],['h2',IC.h2,'## ',0,'Sottotitolo'],['q',IC.q,'> ',0,'Citazione'],['ul',IC.ul,'- ',0,'Elenco puntato'],['ol',IC.ol,'1. ',0,'Elenco numerato']];
export default function Preview({b,L,jump,upCh,onActive,all,setAll,onUndo,onRedo,canUndo,canRedo,onCover}){
 const [pg,setPg]=useState(0),[zoom,setZoom]=useState(.5),[auto,setAuto]=useState(true),[sp,setSp]=useState(true),[za,setZa]=useState(.3),[ed,setEd]=useState(null),[ft,setFt]=useState(null),[guides,setGuides]=useState(true),box=useRef(),car=useRef(null),ta=useRef(),drag=useRef(null),o=opt(b);
 const n=L.pages.length,cur=Math.min(pg,n-1),f=L.lh,left=sp?(cur%2?cur:cur-1):cur;
 const has=(i,e)=>L.pages[i]?.lines.some(l=>l.ci===e.ci&&l.pi===e.pi&&!l.hd);
 useEffect(()=>{if(!auto||all)return;const fit=()=>{const r=box.current.getBoundingClientRect();setZoom(Math.max(.2,Math.min((r.height-20)/(L.H*MM),(r.width/(sp?2:1)-24)/(L.W*MM))))};fit();const ro=new ResizeObserver(fit);ro.observe(box.current);return()=>ro.disconnect()},[auto,sp,all,L.W,L.H]);
 useEffect(()=>{if(!jump)return;const i=L.loc?.[jump.ci]?L.loc[jump.ci]-1:L.pages.findIndex(p=>p.ci===jump.ci);i>=0&&setPg(i);setEd(null);setAll(false)},[jump]);
 useEffect(()=>{if(!ed||ed.t||has(left,ed)||(sp&&has(left+1,ed)))return;const i=L.pages.findIndex((_,j)=>has(j,ed));i>=0&&setPg(i)},[L,ed]);
 useEffect(()=>{const el=box.current;if(!el)return;const onWheel=e=>{if(!e.altKey)return;e.preventDefault();const d=e.deltaY<0?.05:-.05;if(all)setZa(z=>Math.max(.15,Math.min(1.2,+((z+d)).toFixed(2))));else{setAuto(false);setZoom(z=>Math.max(.15,Math.min(1.2,+((z+d)).toFixed(2))));}};el.addEventListener('wheel',onWheel,{passive:false});return()=>el.removeEventListener('wheel',onWheel)},[all]);

 const st=l=>{const ta=l.al||(l.c?'center':o.align),free=l.lx!=null;return{position:'absolute',left:free?l.lx:(l.lab?0:(l.lm||0)),right:free?'auto':(l.lab?'auto':(l.rm||0)),width:free?l.lw:undefined,top:l.y,height:f*(l.sz||1),lineHeight:f*(l.sz||1)+'px',fontSize:(l.sz||1)+'em',fontWeight:l.b?700:400,fontStyle:l.i?'italic':'normal',fontFamily:l.ff?(FONTS[l.ff]?.css||l.ff):undefined,overflow:'hidden',textAlign:ta,textAlignLast:ta==='justify'&&!l.last?'justify':ta,textIndent:l.ind?o.ind+'mm':0}};
 const paras=ci=>b.chapters[ci].text.split('\n');
 const feOf=ci=>{const ch=b.chapters[ci];return Array.isArray(ch.fe)&&ch.fe.length?ch.fe:frontDefaults(b,ch)};
 const ensureFe=ci=>{const ch=b.chapters[ci];if(Array.isArray(ch.fe)&&ch.fe.length)return ch.fe;const fe=frontDefaults(b,ch);upCh(ci,{fe});return fe};
 const setP=(ci,a,e)=>{upCh(ci,{text:a.join('\n')});setEd(e)};
 const setFe=(ci,fe,e)=>{upCh(ci,{fe});setEd(e)};
 const syncFe=(ci,fe)=>{const bp={};for(const e of fe){if(e.type==='title')bp.title=e.text;if(e.type==='subtitle')bp.subtitle=e.text;if(e.type==='author')bp.author=e.text;if(e.type==='publisher')bp.publisher=e.text}upCh(ci,{fe},bp)};
 const updFe=(patch)=>{if(ed?.fi==null)return;const fe=feOf(ed.ci).map((x,i)=>i===ed.fi?{...x,...patch}:x);syncFe(ed.ci,fe);setEd({...ed})};
 useEffect(()=>{const mv=e=>{const d=drag.current;if(!d)return;const dx=(e.clientX-d.sx)/(d.sc*d.tw)*100,dy=(e.clientY-d.sy)/(d.sc*d.avail)*100;const fe=feOf(d.ci).map((x,i)=>{if(i!==d.fi)return x;if(d.mode==='resize'){const nw=Math.max(2,+(d.ow+(d.rh.includes('e')?dx:d.rh.includes('w')?-dx:0)).toFixed(2));const nh=Math.max(2,+(d.oh+(d.rh.includes('s')?dy:d.rh.includes('n')?-dy:0)).toFixed(2));let nx=d.ox,ny=d.oy;if(d.rh.includes('w'))nx=+(d.ox+dx).toFixed(2);if(d.rh.includes('n'))ny=+(d.oy+dy).toFixed(2);return {...x,x:nx,y:ny,w:nw,h:nh}}return {...x,x:+(d.ox+dx).toFixed(2),y:+(d.oy+dy).toFixed(2)}});syncFe(d.ci,fe)};const up=()=>{if(drag.current){drag.current=null;document.body.style.userSelect=''}};window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);return()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up)}},[b,feOf]);
 const wrapSel=m=>{const t=ta.current;if(!t||ed?.fi!=null)return;const a=paras(ed.ci),s=t.selectionStart,e=t.selectionEnd,v=a[ed.pi];a[ed.pi]=v.slice(0,s)+m+v.slice(s,e)+m+v.slice(e);car.current=s===e?s+m.length:e+2*m.length;setP(ed.ci,a,{...ed})};
 const blk=pf=>{const t=ta.current;if(!t||ed?.fi!=null)return;const a=paras(ed.ci),v=a[ed.pi],q=v.match(/^(## |> |- |\d+[.)] )/);a[ed.pi]=(q&&q[1]===pf?'':pf)+(q?v.slice(q[1].length):v);car.current=a[ed.pi].length;setP(ed.ci,a,{...ed})};
 const key=e=>{if(e.key==='Escape'){setFt(null);return setEd(null)}if((e.ctrlKey||e.metaKey)&&['z','y'].includes((e.key||'').toLowerCase())){e.preventDefault();const y=e.key.toLowerCase()==='y'||e.shiftKey;setEd(null);setFt(null);return y?onRedo():onUndo()}if(ed.t||ed.fi!=null){if(e.key==='Enter'&&ed.fi!=null){e.preventDefault();setFt(null);setEd(null)}return}if((e.ctrlKey||e.metaKey)&&(e.key==='b'||e.key==='i')){e.preventDefault();return wrapSel(e.key==='b'?'**':'*')}const pos=e.target.selectionStart,a=paras(ed.ci),p=ed.pi;
  if(e.key==='Enter'){e.preventDefault();a.splice(p,1,a[p].slice(0,pos),a[p].slice(pos));car.current=0;setP(ed.ci,a,{ci:ed.ci,pi:p+1})}
  else if(e.key==='Backspace'&&pos===0&&e.target.selectionEnd===0&&p>0){e.preventDefault();car.current=a[p-1].length;a.splice(p-1,2,a[p-1]+a[p]);setP(ed.ci,a,{ci:ed.ci,pi:p-1})}};
 const chg=v=>{if(ed.t)return upCh(ed.ci,{title:v.replace(/\n/g,' ')});if(ed.fi!=null){const fe=feOf(ed.ci).map((x,i)=>i===ed.fi?{...x,text:v.replace(/\n/g,' ')}:x);car.current=v.length;syncFe(ed.ci,fe);return setEd({...ed})}const a=paras(ed.ci),parts=v.split('\n');a.splice(ed.pi,1,...parts);car.current=parts[parts.length-1].length;setP(ed.ci,a,{ci:ed.ci,pi:ed.pi+parts.length-1})};
 const sz=z=>({width:L.W*MM*z,height:L.H*MM*z,flex:'none'});
 const pageEl=(i,z=zoom,ro=false)=>{if(i<0)return <div key={'b'+i} style={sz(z)}/>;const p=L.pages[i];if(!p)return null;const odd=i%2===0,els=[],E=!ro&&ed;let done=false;
  p.lines.forEach((l,j)=>{if(l.rule){els.push(<div key={j} style={{position:'absolute',top:l.y,left:l.c?'50%':0,transform:l.c?'translateX(-50%)':undefined,width:l.w+'mm',borderTop:'0.6mm solid currentColor'}}/>);return}if(l.img){els.push(<img key={j} src={l.img} style={{position:'absolute',top:l.y,left:'50%',transform:'translateX(-50%)',width:l.w+'mm',height:l.h}}/>);return}
   if(l.shape){const sel=E&&ed.fi===l.fi&&ed.ci===l.ci;const startDrag=e=>{if(ro||l.ci<0)return;e.stopPropagation();onActive(l.ci);ensureFe(l.ci);const fe=feOf(l.ci)[l.fi]||{};drag.current={ci:l.ci,fi:l.fi,sx:e.clientX,sy:e.clientY,ox:fe.x==null? (l.lx/( (L.W-b.mi-b.mo)*MM )*100):fe.x,oy:fe.y==null?(l.y/((L.H-b.mt-b.mb)*MM)*100):fe.y,sc:z,tw:(L.W-b.mi-b.mo)*MM,avail:(L.H-b.mt-b.mb)*MM};document.body.style.userSelect='none';setFt({x:Math.min(e.clientX,window.innerWidth-230),y:Math.max(8,e.clientY-52)});setEd({ci:l.ci,fi:l.fi,shape:1})};
    const common={position:'absolute',left:l.lx,top:l.y,width:l.ww,height:l.hh,cursor:ro?'default':'move',outline:sel?'2px dashed #2756ff':'none',outlineOffset:2};
    if(l.shape==='line')els.push(<svg key={j} style={common} onMouseDown={startDrag}><line x1="0" y1={l.hh/2} x2={l.ww} y2={l.hh/2} stroke={l.stroke} strokeWidth={l.sw} /></svg>);
    else if(l.shape==='ellipse')els.push(<svg key={j} style={common} onMouseDown={startDrag}><ellipse cx={l.ww/2} cy={l.hh/2} rx={Math.max(1,l.ww/2-l.sw)} ry={Math.max(1,l.hh/2-l.sw)} fill={l.fill} stroke={l.stroke} strokeWidth={l.sw}/></svg>);
    else if(l.shape==='triangle')els.push(<svg key={j} style={common} onMouseDown={startDrag}><polygon points={`${l.ww/2},${l.sw} ${l.ww-l.sw},${l.hh-l.sw} ${l.sw},${l.hh-l.sw}`} fill={l.fill} stroke={l.stroke} strokeWidth={l.sw}/></svg>);
    else els.push(<svg key={j} style={common} onMouseDown={startDrag}><rect x={l.sw/2} y={l.sw/2} width={Math.max(1,l.ww-l.sw)} height={Math.max(1,l.hh-l.sw)} fill={l.fill} stroke={l.stroke} strokeWidth={l.sw}/></svg>);
    return}
   const mine=E&&l.ci===ed.ci&&(ed.t?l.hd:ed.fi!=null?l.fi===ed.fi:l.pi===ed.pi&&!l.hd);
   if(mine){if(done)return;done=true;const same=q=>ed.t?q.hd:ed.fi!=null?q.fi===ed.fi:q.pi===ed.pi&&!q.hd;const k=p.lines.filter(q=>q.ci===l.ci&&same(q)).length;
    const val=ed.t?b.chapters[ed.ci].title:ed.fi!=null?(feOf(ed.ci)[ed.fi]?.text??''):(paras(ed.ci)[ed.pi]??'');
    const onSel=e=>{if(ed.fi==null)return;setFt({x:Math.min((e.clientX||0),window.innerWidth-230),y:Math.max(8,(e.clientY||0)-52)})};
    els.push(<textarea key="ed" className="ed" autoFocus value={val} style={{...st(l),height:k*f*(l.sz||1)}} onChange={e=>chg(e.target.value)} onKeyDown={key} onMouseUp={onSel} onSelect={onSel} onClick={onSel} ref={r=>{ta.current=r;if(r&&car.current!=null){r.setSelectionRange(car.current,car.current);car.current=null}}}/>);return}
   if(l.toc){els.push(<div key={j} style={{...st(l),display:'flex',cursor:'pointer',paddingLeft:l.sub?24:0}} onMouseDown={ro?undefined:()=>{const q=(L.loc[l.cj]||0)-1;q>=0&&setPg(q)}}><span>{l.t}</span><span className="lead"/><span>{l.num}</span></div>);return}
   els.push(<div key={j} style={{...st(l),cursor:!ro&&(l.pi>=0||l.hd||l.fi!=null)?'text':'default',color:l.ph?'#aaa':undefined}} onMouseDown={ro?undefined:(e)=>{if(l.ci<0)return;onActive(l.ci);if(l.hd){setFt(null);setEd({ci:l.ci,t:1})}else if(l.fi!=null){ensureFe(l.ci);setFt({x:Math.min(e.clientX,window.innerWidth-230),y:Math.max(8,e.clientY-52)});setEd({ci:l.ci,fi:l.fi})}else if(l.pi>=0){setFt(null);setEd({ci:l.ci,pi:l.pi})}}}>{l.r&&l.t?l.r.map((x,k)=><span key={k} style={{fontWeight:x.b?700:undefined,fontStyle:x.i?'italic':undefined}}>{x.t}</span>):l.t||(l.ph&&!ro?'Clicca qui e scrivi…':'')}</div>)});
  const availH=(L.H-b.mt-b.mb)*MM;
  return <div key={i} style={sz(z)}><div className="page" style={{width:L.W+'mm',height:L.H+'mm',transform:`scale(${z})`,transformOrigin:'top left',padding:`${b.mt}mm ${odd?b.mo:b.mi}mm ${b.mb}mm ${odd?b.mi:b.mo}mm`,fontFamily:o.font,fontSize:b.fs+'pt'}}><div style={{position:'relative',minHeight:availH}} lang="it">{guides&&!ro&&<div style={{position:'absolute',inset:0,height:availH,border:'1px dashed rgba(39,86,255,.28)',pointerEvents:'none',zIndex:5}}><span style={{position:'absolute',top:-14,left:0,fontSize:9,color:'rgba(39,86,255,.55)',fontFamily:'sans-serif'}}>Margine stampa</span></div>}{els}</div>{b.rh&&!p.nonum&&!p.first&&p.ci>=0&&<div className="rh" style={{top:b.mt*.45+'mm',left:(odd?b.mi:b.mo)+'mm',right:(odd?b.mo:b.mi)+'mm'}}>{(b.dict&&guide(p))?guide(p)[odd?1:0]:odd?b.chapters[p.ci].title:b.title}</div>}{!p.nonum&&<div className="pn"><span>{i+1}</span>{!ro&&onCover&&<button className="pn-cover" onMouseDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onCover()}}>Copertina</button>}</div>}</div></div>};
 const spreads=[...(b.cover?[['c']]:[]),[-1,0],...Array.from({length:Math.ceil((n-1)/2)},(_,k)=>[1+2*k,2+2*k])];
 const tok=v=>v==='c'?<div key="cv" style={sz(za)}><img src={b.cover} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>:pageEl(v,za,true);
 const can=!!ed&&!ed.t&&ed.fi==null&&!all;
 const lab=sp&&left>=0&&left+1<n?`${left+1}–${left+2}`:`${Math.max(left,0)+1}`;
   const feEl=ed?.fi!=null?feOf(ed.ci)[ed.fi]:null;
  const onFront=!all&&L.pages[cur]?.ci>=0&&b.chapters[L.pages[cur].ci]?.kind==='front';
  const addShape=shape=>{const ci=L.pages[cur].ci;const fe=[...feOf(ci),{id:(globalThis.crypto?.randomUUID?crypto.randomUUID():'sh-'+Math.random().toString(36).slice(2,10)),type:'shape',shape,text:'',sz:1,x:35,y:35,w:30,h:shape==='line'?2:20,align:'center',bold:false,italic:false,upper:false,ff:'',stroke:'#1f2937',fill:shape==='line'?'transparent':'transparent',sw:.5}];syncFe(ci,fe);};
  return <div className="stage"><div className="bar"><button onClick={()=>setPg(Math.max(0,sp?left-2:cur-1))}>‹</button><span className="cnt">{lab} / {n}</span><button onClick={()=>setPg(Math.min(n-1,sp?left+2:cur+1))}>›</button><span className="sp"/>
   <ToolbarGroup>{FM.map(([id,ic,m,w,tt])=><ToolbarButton key={id} tooltip={tt} disabled={!can} onMouseDown={()=>{w?wrapSel(m):blk(m)}}>{ic}</ToolbarButton>)}</ToolbarGroup><ToolbarSeparator/>
   {onFront&&<><ToolbarGroup>
    <ToolbarButton tooltip="Rettangolo" onClick={()=>addShape('rect')}>▭</ToolbarButton>
    <ToolbarButton tooltip="Ellisse" onClick={()=>addShape('ellipse')}>◯</ToolbarButton>
    <ToolbarButton tooltip="Linea" onClick={()=>addShape('line')}>／</ToolbarButton>
    <ToolbarButton tooltip="Triangolo" onClick={()=>addShape('triangle')}>△</ToolbarButton>
   </ToolbarGroup><ToolbarSeparator/></>}
   <ToolbarButton tooltip="Pagine affiancate" active={sp} onClick={()=>setSp(!sp)}>{IC.sp}</ToolbarButton>
   <ToolbarButton tooltip="Tutte le pagine" active={all} onClick={()=>{setEd(null);setFt(null);setAll(!all)}}>{IC.all}</ToolbarButton>
   <input type="range" min=".15" max="1.2" step=".05" value={all?za:zoom} onChange={e=>all?setZa(+e.target.value):(setAuto(false),setZoom(+e.target.value))}/><ToolbarButton tooltip="Guide stampa" active={guides} onClick={()=>setGuides(g=>!g)}>⌗</ToolbarButton>{!all&&<ToolbarButton tooltip="Adatta alla finestra" onClick={()=>setAuto(true)}>{IC.fit}</ToolbarButton>}<ToolbarSeparator/><ToolbarButton tooltip="Annulla (Ctrl+Z)" disabled={!canUndo} onClick={()=>{setEd(null);setFt(null);onUndo()}}>{IC.un}</ToolbarButton><ToolbarButton tooltip="Ripeti (Ctrl+Y)" disabled={!canRedo} onClick={()=>{setEd(null);setFt(null);onRedo()}}>{IC.re}</ToolbarButton></div>
  <div className={'pages'+(all?' all':'')} ref={box} onMouseDown={e=>{if(e.target===e.currentTarget){setEd(null);setFt(null)}}}>
   {all?spreads.map((s,i)=><div key={i} className="spread" onClick={()=>{setPg(Math.max(0,s.find(v=>v>=0)??0));setSp(true);setAll(false)}}>{s.map(tok)}</div>):<>{pageEl(left)}{sp&&pageEl(left+1)}</>}
  </div>
  {ed?.fi!=null&&ft&&feEl&&<div className="float-fmt" style={{position:'fixed',left:ft.x,top:ft.y,zIndex:220,display:'flex',gap:4,padding:'4px 6px',background:'#1e293b',border:'1px solid #334155',borderRadius:8,boxShadow:'0 8px 24px rgba(0,0,0,.25)',alignItems:'center'}} onMouseDown={e=>e.preventDefault()}>
    <button className="btn sm" title="Trascina elemento" onMouseDown={e=>{e.preventDefault();e.stopPropagation();const fe=feOf(ed.ci)[ed.fi]||{};const sc=all?za:zoom;const ox=fe.x==null?(fe.align==='left'?0:10):fe.x;const ow=fe.w==null?(fe.x==null&&fe.align!=='left'?80:100):fe.w;drag.current={ci:ed.ci,fi:ed.fi,sx:e.clientX,sy:e.clientY,ox,oy:fe.y==null?30:fe.y,sc,tw:(L.W-b.mi-b.mo)*MM,avail:(L.H-b.mt-b.mb)*MM};if(fe.x==null){updFe({x:ox,w:ow})}document.body.style.userSelect='none';}}>✥</button>
    {feEl.type!=='shape'&&<>
    <button className="btn sm" title="Riduci testo" onClick={()=>updFe({sz:Math.max(.4,+((feEl.sz||1.2)-.1).toFixed(2))})}>A−</button>
    <button className="btn sm" title="Ingrandisci testo" onClick={()=>updFe({sz:Math.min(12,+((feEl.sz||1.2)+.1).toFixed(2))})}>A+</button>
    <button className="btn sm" title="Font casuale" onClick={()=>{const ks=Object.keys(FONTS);updFe({ff:ks[Math.floor(Math.random()*ks.length)]})}}>Aa</button>
    <span style={{width:1,background:'#334155',margin:'0 2px'}}/>
    <button className={'btn sm'+(feEl.align==='left'?' on':'')} title="Allinea a sinistra" onClick={()=>updFe({align:'left'})}>⇤</button>
    <button className={'btn sm'+(feEl.align!=='left'?' on':'')} title="Centra" onClick={()=>updFe({align:'center'})}>⇔</button>
    </>}
    {feEl.type==='shape'&&<>
    <span style={{fontSize:11,color:'#cbd5e1',padding:'0 4px'}}>Forma</span>
    <button className="btn sm" title="Elimina forma" onClick={()=>{const fe=feOf(ed.ci).filter((_,i)=>i!==ed.fi);syncFe(ed.ci,fe);setEd(null);setFt(null)}}>🗑</button>
    </>}
  </div>}
 </div>}