import Dexie from 'dexie';import {preset} from '../lib/themes';
export const db=new Dexie('bookstudio');
db.version(1).stores({books:'id,title,updated'});
db.version(2).stores({books:'id,title,updated', meta:'k', snapshots:'id,at'});
const uid=()=>globalThis.crypto?.randomUUID?crypto.randomUUID():('b-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)),y=new Date().getFullYear();
export const sample=(k,a='Autore')=>k==='copy'?`© ${y} ${a}. Tutti i diritti riservati.\nPrima edizione: ${y}.\nNessuna parte di questo libro può essere riprodotta o diffusa senza il permesso scritto dell'autore.`:k==='dedica'?'A chi non smette mai di cercare.':'';
export const newBook=(title,author='Autore')=>({id:uid(),title,author,subtitle:'',publisher:'',isbn:'',language:'it',series:'',description:'',keywords:'',pubDate:'',rights:'',cover:'',coverFmt:'',updated:Date.now(),...preset('classico'),size:'6x9',recto:false,rh:true,chapters:[
 {id:uid(),kind:'front',title:'Frontespizio',text:''},{id:uid(),kind:'copy',title:'Copyright',text:sample('copy',author)},{id:uid(),kind:'dedica',title:'Dedica',text:sample('dedica')},{id:uid(),kind:'toc',title:'Indice',text:''},{id:uid(),kind:'cap',title:'Capitolo 1',text:''}]});
export const words=b=>Array.isArray(b?.chapters)?b.chapters.reduce((n,c)=>n+(c?.kind&&c.kind!=='cap'&&c.kind!=='sec'&&c.kind!=='sub'?0:String(c?.text||'').trim()?String(c.text).trim().split(/\s+/).length:0),0):0;
const DATAIMG=/^data:image\/(png|jpe?g|webp);base64,/i,MAXSTR=2_000_000,MAXCH=5000,MAXBOOKS=2000,MAXIMG=6_000_000,MAXCOVER=12_000_000,KINDS=new Set(['front','copy','dedica','toc','part','cap','sec','sub']);
const S=(v,m=2000)=>typeof v==='string'?v.slice(0,m):v==null?'':String(v).slice(0,m);
const N=(v,d,min=-1e6,max=1e6)=>{const n=typeof v==='number'?v:+v;return Number.isFinite(n)?Math.min(max,Math.max(min,n)):d};
const B=(v,d=false)=>typeof v==='boolean'?v:d;
const SID=v=>typeof v==='string'&&/^[a-zA-Z0-9._:-]{1,80}$/.test(v)?v:uid();
const dataUrl=(v,max=MAXIMG)=>typeof v==='string'&&DATAIMG.test(v)&&v.length<=max?v:'';
export function sanitizeChapter(c,i=0){
 if(!c||typeof c!=='object')return {id:uid(),kind:'cap',title:`Capitolo ${i+1}`,text:''};
 const kind=KINDS.has(c.kind)?c.kind:(i===0?'cap':'sec');
 const o={id:SID(c.id),kind,title:S(c.title||'Sezione',200)||'Sezione',text:S(c.text||'',MAXSTR)};
 if(kind==='front')o.fst=Math.max(0,Math.floor(N(c.fst,0,0,99)));
 if(kind==='copy'){
  const img=dataUrl(c.img);if(img){o.img=img;o.imgR=N(c.imgR,1,0.05,20);o.imgW=Math.round(N(c.imgW,25,5,120))}
 }
 return o;
}
export function sanitizeBook(b){
 if(!b||typeof b!=='object')return null;
 const base=newBook(S(b.title||'Senza titolo',200)||'Senza titolo',S(b.author||'Autore',120)||'Autore');
 const o={...base};
 for(const k of Object.keys(b)){
  if(['id','title','subtitle','author','publisher','isbn','language','series','description','keywords','pubDate','rights','cover','coverFmt','updated','theme','font','size','fs','lh','ps','ind','al','hy','mt','mb','mi','mo','recto','rh','chapters','dict','dfmt','keep'].includes(k))o[k]=b[k];
 }
 o.id=SID(b.id);o.title=S(b.title||base.title,200)||base.title;o.subtitle=S(b.subtitle||'',300);o.author=S(b.author||base.author,120)||base.author;o.publisher=S(b.publisher||'',120);
 o.isbn=S(b.isbn||'',40);o.language=S(b.language||'it',10)||'it';o.series=S(b.series||'',120);o.description=S(b.description||'',2000);o.keywords=S(b.keywords||'',300);o.pubDate=S(b.pubDate||'',20);o.rights=S(b.rights||'',300);
 o.cover=dataUrl(b.cover,MAXCOVER);o.coverFmt=S(b.coverFmt||'',40);
 o.updated=Number.isFinite(+b.updated)&&+b.updated>0?+b.updated:Date.now();
 o.theme=S(b.theme||base.theme,40)||base.theme;o.font=S(b.font||'',60);o.size=S(b.size||base.size,20)||base.size;
 o.fs=N(b.fs,base.fs,6,40);o.lh=N(b.lh,base.lh,1,3);o.ps=N(b.ps,base.ps,0,40);o.ind=N(b.ind,base.ind,0,30);
 o.al=b.al==='left'?'left':'justify';o.hy=B(b.hy,base.hy);o.mt=N(b.mt,base.mt,5,60);o.mb=N(b.mb,base.mb,5,60);o.mi=N(b.mi,base.mi,5,80);o.mo=N(b.mo,base.mo,5,80);
 o.recto=B(b.recto,false);o.rh=B(b.rh,true);if(typeof b.dict==='boolean')o.dict=b.dict;if(typeof b.keep==='boolean')o.keep=b.keep;if(typeof b.dfmt==='string')o.dfmt=S(b.dfmt,20);
 const ch=Array.isArray(b.chapters)?b.chapters.slice(0,MAXCH).map(sanitizeChapter):[];
 o.chapters=ch.length?ch:base.chapters.map(c=>({...c,id:uid()}));
 return o;
}
export function sanitizeBackup(data){
 const arr=Array.isArray(data)?data:Array.isArray(data?.books)?data.books:data&&typeof data==='object'&&Array.isArray(data.chapters)?[data]:[];
 const books=[];let dropped=0;
 for(const b of arr.slice(0,MAXBOOKS)){const s=sanitizeBook(b);if(s)books.push(s);else dropped++}
 return {books,dropped,invalid:Math.max(0,arr.length-books.length-dropped)};
}
export const readCover=f=>new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const s=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.88))};im.src=r.result};r.readAsDataURL(f)});
export const readImg=f=>new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({img:c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.92),imgR:im.height/im.width})};im.src=r.result};r.readAsDataURL(f)});
