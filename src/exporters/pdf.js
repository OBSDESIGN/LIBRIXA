import {jsPDF} from 'jspdf';import {saveAs} from 'file-saver';import {opt} from '../lib/themes';import {SIZES,paginate,MM,guide} from '../lib/layout';import {saveBlobNative} from '../lib/platform';
export async function exportPdf(b){
 const o=opt(b),[W,H]=SIZES[b.size],d=new jsPDF({unit:'mm',format:[W,H],orientation:'p'}),sty=(B,I)=>B?(I?'bolditalic':'bold'):I?'italic':'normal';
 d.setFontSize(b.fs);
 const L=paginate(b,(t,B,I)=>{d.setFont(o.pdf,sty(B,I));return d.getTextWidth(t)*MM}),lh=L.lh/MM;
 L.pages.forEach((p,i)=>{
  if(i)d.addPage([W,H]);
  const odd=i%2===0,ml=odd?b.mi:b.mo,w=W-b.mi-b.mo;
  p.lines.forEach(l=>{
   if(l.img){d.addImage(l.img,l.img.startsWith('data:image/png')?'PNG':'JPEG',ml+(w-l.w)/2,b.mt+l.y/MM,l.w,l.h/MM);return}
   if(l.rule){d.setLineWidth(.6);const x1=l.c?ml+(w-l.w)/2:ml,yy=b.mt+l.y/MM;d.line(x1,yy,x1+l.w,yy);return}
   const z=l.sz||1,y=b.mt+l.y/MM+lh*z*.75;
   if(l.toc){d.setFont(o.pdf,'normal');d.setFontSize(b.fs);const off=l.sub?5:0,n=String(l.num),tt=d.getTextWidth(l.t),nw=d.getTextWidth(n),k=Math.floor((w-off-tt-nw-4)/d.getTextWidth('.'));d.text(l.t,ml+off,y);d.text(n,ml+w,y,{align:'right'});if(k>0)d.text('.'.repeat(k),ml+off+tt+2,y);return}
   if(l.tk){d.setFontSize(b.fs*z);const a=(l.lm||0)/MM,x0=ml+a+(l.ind?o.ind:0),wl=w-a-(l.rm||0)/MM-(l.ind?o.ind:0),TW=t=>{d.setFont(o.pdf,sty(t.b,t.i));return d.getTextWidth(t.w)};d.setFont(o.pdf,'normal');const sp=d.getTextWidth(' ');
    const tot=l.tk.reduce((s,t,k)=>s+TW(t)+(t.sp&&k?sp:0),0),gaps=l.tk.filter((t,k)=>t.sp&&k).length;
    let x=l.c?ml+(w-tot)/2:x0;const ex=o.align==='justify'&&!l.last&&!l.c&&gaps?(wl-tot)/gaps:0;
    l.tk.forEach((t,k)=>{if(t.sp&&k)x+=sp+ex;d.setFont(o.pdf,sty(t.b,t.i));d.text(t.w,x,y);x+=TW(t)});return}
   if(!l.t.trim())return;
   d.setFont(o.pdf,sty(l.b,l.i));d.setFontSize(b.fs*z);
   if(l.lab)d.text(l.t,ml,y);else if(l.c)d.text(l.t,ml+w/2,y,{align:'center'});else d.text(l.t,ml,y)});
  d.setFont(o.pdf,'italic');d.setFontSize(8.5);if(b.rh&&!p.nonum&&!p.first&&p.ci>=0)d.text((b.dict&&guide(p))?guide(p)[odd?1:0]:odd?b.chapters[p.ci].title:b.title,ml+w/2,b.mt*.55,{align:'center'});
  d.setFont(o.pdf,'normal');d.setFontSize(9);if(!p.nonum)d.text(String(i+1),ml+w/2,H-b.mb/2,{align:'center'});d.setFontSize(b.fs)});
 try{d.setProperties({title:b.title||'',subject:b.description||b.series||'',author:b.author||'',keywords:b.keywords||'',creator:'Librixa'})}catch{}
 const name=(b.title||'libro')+'.pdf'; const blob=d.output('blob');
 const r=await saveBlobNative(blob,name,[{name:'PDF',extensions:['pdf']}]);
 if(!r.handled) saveAs(blob,name)}
