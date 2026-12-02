import {opt} from './themes';import {parse,split} from './rich';import {parseFig} from './fig';
export const SIZES={'5x8':[127,203.2],'5.5x8.5':[139.7,215.9],'6x9':[152.4,228.6],'6.14x9.21':[156,234],'7x10':[177.8,254],'8.5x11':[215.9,279.4]};
export const MM=96/25.4,PT=96/72;
export const canvasMeasure=(font,fs)=>{const c=document.createElement('canvas').getContext('2d');return(t,b,i)=>{c.font=`${i?'italic ':''}${b?'bold ':''}${fs}px ${font}`;return c.measureText(t).width}};
const isV=c=>/[aeiouàèéìòù]/i.test(c),isL=c=>/[a-zàèéìòù]/i.test(c);
// Sillabazione italiana semplificata: V|CV e consonanti doppie, min. 2 lettere per lato
const breaks=w=>{const r=[];if(w.length<6)return r;for(let i=w.length-2;i>=2;i--){const a=w[i-1],b=w[i],c=w[i+1];
 if(isL(a)&&isL(b)&&((isV(a)&&!isV(b)&&isV(c))||(a.toLowerCase()===b.toLowerCase()&&!isV(a))))r.push(i)}return r};
function wrap(text,m,w,ind,hy){const out=[];let l='',lim=w-ind;
 for(const x of text.split(/\s+/).filter(Boolean)){const t=l?l+' '+x:x;
  if(m(t)<=lim||!l){l=t;continue}
  let done=false;
  if(hy)for(const i of breaks(x)){if(m(l+' '+x.slice(0,i)+'-')<=lim){out.push(l+' '+x.slice(0,i)+'-');l=x.slice(i);lim=w;done=true;break}}
  if(!done){out.push(l);l=x;lim=w}}
 if(l)out.push(l);return out}
function toks(runs,base){const out=[];let sp=false;
 runs.forEach(r=>r.t.split(/(\s+)/).forEach(x=>{if(!x)return;if(/^\s+$/.test(x))sp=true;else{out.push({w:x,b:r.b||base.b,i:r.i||base.i,sp:sp&&out.length>0});sp=false}}));return out}
function wrapT(tk,m,w,ind,hy){const out=[],space=m(' ',0,0),W=t=>m(t.w,t.b,t.i);let line=[],cw=0,lim=w-ind;
 for(const t of tk){const wd=W(t)+(t.sp&&line.length?space:0);
  if(cw+wd<=lim||!line.length){line.push(t);cw+=wd;continue}
  let done=false;
  if(hy)for(const i of breaks(t.w)){const a={...t,w:t.w.slice(0,i)+'-'};if(cw+(t.sp?space:0)+W(a)<=lim){line.push(a);out.push(line);line=[{...t,w:t.w.slice(i),sp:false}];cw=W(line[0]);lim=w;done=true;break}}
  if(!done){out.push(line);line=[{...t,sp:false}];cw=W(t);lim=w}}
 if(line.length)out.push(line);return out}
const plain=ln=>ln.map((t,k)=>(t.sp&&k?' ':'')+t.w).join('');
const runsOf=ln=>{const r=[];ln.forEach((t,k)=>{const s=(t.sp&&k?' ':'')+t.w,l=r[r.length-1];if(l&&l.b===t.b&&l.i===t.i)l.t+=s;else r.push({t:s,b:t.b,i:t.i})});return r};
export const FRONT_NAMES=['Classico centrato','Minimal a sinistra','Impilato moderno','Sipario','Blocco in basso','Cornice a linee','Iniziale gigante','Svizzero','Centrato alto','Verticale'];
// elemento: [tipo t/a/p/r/i, y (frazione o 'u'=sotto il precedente), misura, centrato, maiuscolo, grassetto]
export const FRONT=[
 [['t',.26,2.2,1,0,1],['a','u',1.2,1,0,0],['p',.94,.9,1,0,0]],
 [['t',.2,2.4,0,0,1],['r','u',20,0],['a',.88,.95,0,1,0],['p',.93,.85,0,0,0]],
 [['a',.1,.9,0,1,0],['t',.22,3,0,1,1],['p',.94,.85,0,1,0]],
 [['r',.3,24,1],['t','u',1.9,1,1,1],['r','u',24,1],['a','u',1,1,1,0],['p',.94,.85,1,0,0]],
 [['a',.08,.95,0,1,0],['t',.58,2.6,0,0,1],['r','u',30,0],['p',.94,.85,0,0,0]],
 [['r',.1,50,1],['t',.3,1.9,1,1,1],['r','u',50,1],['a','u',1.1,1,0,0],['r',.88,50,1],['p',.92,.85,1,0,0]],
 [['i',.1,12,0,0,1],['t',.5,1.8,0,0,1],['a',.9,1,0,0,0]],
 [['r',.07,90,0],['a','u',.9,0,1,0],['t',.34,3.2,0,0,1],['p',.93,.85,0,0,0]],
 [['t',.1,2,1,1,1],['a',.86,1,1,0,0],['p',.92,.85,1,0,0]],
 [['a',.16,.9,1,1,0],['r','u',14,1],['t',.4,2.4,1,0,1],['r','u',14,1],['p',.93,.85,1,0,0]]];
const strip=t=>(t||' ').replace(/^(?:[IVXLC]+|\d+)[.)]\s+/,'')||' ';
const SPECIAL=['front','copy','dedica','toc'];
function build(b,m,nums){
 const [W,H]=SIZES[b.size],o=opt(b);
 const tw=(W-b.mi-b.mo)*MM,lh=b.fs*PT*b.lh,avail=(H-b.mt-b.mb)*MM,gap=o.ps*PT,ind=o.ind*MM,pages=[],loc={};
 const add=ci=>{const p={ci,lines:[],y:0,n:0};pages.push(p);return p};
 let cn=0;
 b.chapters.forEach((ch,ci)=>{
  const k=ch.kind,paras=ch.text.split('\n');
  if(k==='front'){const p=add(ci);p.nonum=1;const sp=FRONT[(ch.fst||0)%FRONT.length];let last=0;
   sp.forEach(([t,fy,a,c,u,bd])=>{let y=fy==='u'?last+lh*(t==='r'?.4:.9):avail*fy;
    const push=(tx,sz,x={})=>wrap(u?tx.toUpperCase():tx,s=>m(s,bd)*sz,tw,0,false).forEach(s=>{p.lines.push({t:s,y,sz,b:bd,c,last:1,ci,pi:-1,...x});y+=lh*sz});
    if(t==='t'){push(b.title||' ',a);if(b.subtitle){y+=lh*.3;u=0;push(b.subtitle,1.05,{b:0,i:1})}}
    else if(t==='a'){if(b.author)push(b.author,a)}else if(t==='p'){if(b.publisher)push(b.publisher,a)}
    else if(t==='r'){p.lines.push({rule:1,y,w:a,c,ci,pi:-1});y+=lh*.6}
    else{p.lines.push({t:(b.title||' ')[0].toUpperCase(),y,sz:a,b:bd,c,last:1,ci,pi:-1});y+=lh*a*.85}
    last=y});return}
  if(k==='copy'||k==='dedica'){const p=add(ci);p.nonum=1;const sz=k==='copy'?.85:1,ls=[];
   paras.forEach((par,pi)=>{const w=wrap(par,t=>m(t)*sz,tw,0,false);(w.length?w:['']).forEach(t=>ls.push({t,sz,c:1,i:k==='dedica',ci,pi}))});
   const ih=k==='copy'&&ch.img?(ch.imgW||25)*MM*(ch.imgR||1):0;let y=k==='copy'?avail-ls.length*lh*sz-(ih?ih+lh:0):avail*.3;if(ih){p.lines.push({img:ch.img,w:ch.imgW||25,h:ih,y,ci,pi:-1});y+=ih+lh}ls.forEach(l=>{l.y=y;y+=lh*sz;p.lines.push(l)});return}
  if(k==='part'){const p=add(ci);p.nonum=1;p.first=1;loc[ci]=pages.length;const [a,...r]=(ch.title||' ').split(/\s+[—–-]\s+/),rest=r.join(' — ');let y=avail*.38;
   if(rest){p.lines.push({t:a.toUpperCase(),y,sz:1.1,c:1,last:1,ci,pi:-1});y+=lh*1.8}
   wrap(rest||a,t=>m(t,1)*1.7,tw,0,false).forEach(t=>{p.lines.push({t,y,sz:1.7,b:1,c:1,hd:1,ci});y+=lh*1.7});return}
  if(k==='toc'){let p=add(ci);p.nonum=1;p.lines.push({t:ch.title||'Indice',y:0,sz:1.4,b:1,c:o.center,hd:1,ci});p.y=lh*2.4;
   b.chapters.forEach((c,j)=>{if(SPECIAL.includes(c.kind))return;if(p.y+lh>avail){p=add(ci);p.nonum=1}p.lines.push({t:c.title,num:nums[j]??'',y:p.y,toc:1,ci,pi:-1,cj:j,sub:c.kind==='sub'});p.y+=lh});return}
  let p;
  if(k==='sub'){p=pages[pages.length-1];if(!p||p.nonum||p.ci<0)p=add(ci)}else{if(b.recto&&pages.length%2===1)pages.push({ci:-1,lines:[],nonum:1});p=add(ci);p.first=1}
  loc[ci]=pages.indexOf(p)+1;
  if(k==='sub'){if(p.lines.length){if(Math.floor((avail-p.y)/lh)<4)p=add(ci);else p.y+=lh*1.2}
   wrap(ch.title||' ',t=>m(t,1)*1.25,tw,0,false).forEach(t=>{if(p.y+lh*1.25>avail)p=add(ci);p.lines.push({t,y:p.y,sz:1.25,b:1,hd:1,ci});p.y+=lh*1.25});p.y+=lh*.4;p.n=0;loc[ci]=pages.indexOf(p)+1}
  else if(o.open&&!SPECIAL.includes(k)){
   const isC=k!=='sec',num=isC?++cn:0,T=o.open==='moderno'?strip(ch.title):strip(ch.title).toUpperCase(),D=l=>p.lines.push({ci,pi:-1,...l});
   const tl=(sz,c)=>wrap(T,t=>m(t,1)*sz,tw,0,false).forEach(t=>{p.lines.push({t,y:p.y,sz,b:1,c,hd:1,ci});p.y+=lh*sz});
   if(o.open==='gigante'){if(isC)D({t:`CAPITOLO ${num}`,y:0,sz:1.5});p.y=isC?lh*1.8:0;tl(1.9,0);if(isC){const ns=num<10?14:9;D({t:num+'.',y:avail-lh*ns*.8,sz:ns,b:1})}p=add(ci)}
   else if(o.open==='moderno'){if(isC){D({t:String(num).padStart(2,'0'),y:0,sz:5});p.y=lh*5}D({rule:1,y:p.y,w:36});p.y+=lh*.8;tl(1.9,0);p.y+=lh*1.2}
   else{p.y=avail*.34;if(isC){D({t:`CAPITOLO ${num}`,y:p.y,sz:1.1,c:1});p.y+=lh*1.6}D({rule:1,y:p.y,w:24,c:1});p.y+=lh*.9;tl(1.8,1);p=add(ci)}
  }else{wrap(ch.title||' ',t=>m(t)*1.4,tw,0,false).forEach(t=>{p.lines.push({t,y:p.y,sz:1.4,b:1,c:o.center,hd:1,ci});p.y+=lh*1.4});p.y+=lh}
  let pl=false;
  paras.forEach((par,pi)=>{
   const fig=parseFig(par);
   if(fig){
    const iw=Math.min(fig.w, (W-b.mi-b.mo)), ih=iw*(fig.r||0.75), imH=ih*MM, cap=fig.cap||'', capH=cap?lh*0.85:0, need=imH+capH+lh*0.4;
    if(p.y>0 && avail-p.y<need) p=add(ci);
    const sb=p.n?gap*0.5:0; if(p.y+sb+imH>avail && p.n) {p=add(ci);} else p.y+=sb;
    p.lines.push({img:fig.src,w:iw,h:imH,y:p.y,ci,pi,cap}); p.y+=imH; p.n++;
    if(cap){ const cl=wrap(cap,t=>m(t,0,1)*0.85,tw,0,false); cl.forEach(t=>{ if(p.y+lh*0.85>avail) p=add(ci); p.lines.push({t,y:p.y,sz:0.85,c:1,i:1,ci,pi:-1,capln:1,last:1}); p.y+=lh*0.85; p.n++; }); }
    p.y+=lh*0.2; pl=false; return;
   }
   const {type,body,label}=split(par),HD=type==='h2',Q=type==='q',LI=!!label;
   const sz=HD?1.15:1,lm=(Q?8:LI?6:0)*MM,rm=Q?8*MM:0,st=lh*sz;
   const l0=wrapT(toks(parse(body),{b:HD,i:Q}),(t,B,I)=>m(t,B,I)*sz,tw-lm-rm,type==='p'?ind:0,o.hy&&!HD),ls=l0.length?l0:[[]];let i=0;
   const unsplit=b.keep&&ls.length<=6,lemmaOnly=!!b.keep&&type==='p'&&ls.length===1&&ls[0].length>0&&ls[0].every(t=>t.b),nl=lemmaOnly&&paras[pi+1]?wrapT(toks(parse(split(paras[pi+1]).body),{b:false,i:false}),m,tw,ind,o.hy).length:0,need=HD?3:lemmaOnly?(nl&&nl<=6?1+nl:3):0;
   while(i<ls.length){
    let sb=i===0&&p.n?(HD?lh*.9:Q?gap+lh*.3:LI?gap*.5:pl?gap*.25:gap):0,room=Math.floor((avail-p.y-sb)/st+1e-6);const left=ls.length-i;
    if(room<(need||(left>1?2:1))||(unsplit&&room<left&&p.n>0)){p=add(ci);sb=0;room=Math.floor(avail/st)}
    let take=Math.min(room,left);if(left>take&&left-take<2&&take>2)take--;
    p.y+=sb;
    ls.slice(i,i+take).forEach((ln,q)=>{if(i+q===0&&label)p.lines.push({t:label,y:p.y,sz,lab:1,ci,pi:-1});
     p.lines.push({t:plain(ln),r:runsOf(ln),tk:ln,y:p.y,ind:i+q===0&&type==='p',last:i+q===ls.length-1,ci,pi,ph:!ch.text,lm,rm,sz,c:HD&&o.center,bt:type});p.y+=st;p.n++});
    i+=take}
   pl=lemmaOnly;
  })});
 return {pages,lh,W,H,loc}}
export function paginate(b,m){const r=build(b,m,{});if(!b.chapters.some(c=>c.kind==='toc'))return r;
 return build(b,m,r.loc)}
export const guide=p=>{const g=p.lines.filter(l=>l.tk&&l.ind&&l.tk[0]?.b).map(l=>{const a=[];for(const t of l.tk){if(!t.b)break;a.push(t.w)}return a.join(' ')});return g.length?[g[0],g[g.length-1]]:null};
