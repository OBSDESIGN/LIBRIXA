import {db, sanitizeBook} from './db';
import {isTauri, pickAutoBackupPathNative, writeAutoBackupNative} from '../lib/platform';

const META_LAST='lastManualBackupAt', META_AUTO='autoBackupFile', META_LAST_AUTO='lastAutoBackupAt';
const SNAP_KEEP=10, DAY=24*60*60*1000;

export const backupSupported=()=>isTauri() || (typeof window!=='undefined'&&'showSaveFilePicker' in window);
export const getMeta=(k,d=null)=>db.meta?.get(k).then(r=>r?.v??d).catch(()=>d);
export const setMeta=(k,v)=>db.meta?.put({k,v});
export async function ensurePersistentStorage(){
  try{ if(navigator.storage?.persisted && navigator.storage?.persist){
    const p=await navigator.storage.persisted();
    if(!p) return {persisted: await navigator.storage.persist(), asked:true};
    return {persisted:true, asked:false};
  }}catch{}
  return {persisted:false, asked:false};
}
export async function storageStatus(){
  let persisted=false, usage=0, quota=0;
  try{ if(navigator.storage?.persisted) persisted=await navigator.storage.persisted(); }catch{}
  try{ if(navigator.storage?.estimate){ const e=await navigator.storage.estimate(); usage=e.usage||0; quota=e.quota||0; } }catch{}
  return {persisted, usage, quota};
}
export async function allBooksForBackup(){ return (await db.books.toArray()).map(sanitizeBook).filter(Boolean); }
export async function markManualBackup(){ await setMeta(META_LAST, Date.now()); }
export async function getBackupHealth(){
  const [lastManual,lastAuto,ss,auto] = await Promise.all([
    getMeta(META_LAST,0), getMeta(META_LAST_AUTO,0), storageStatus(), getMeta(META_AUTO,null)
  ]);
  const count=await db.books.count().catch(()=>0);
  const snaps=await db.snapshots?.count?.().catch(()=>0)||0;
  const now=Date.now(), last=Math.max(+lastManual||0,+lastAuto||0);
  const autoPath = auto && typeof auto==='object' && auto.tauriPath ? auto.tauriPath : null;
  return { ...ss, count, snaps, lastManual:+lastManual||0, lastAuto:+lastAuto||0, last, stale: count>0 && (!last || now-last>7*DAY), veryStale: count>0 && (!last || now-last>30*DAY), autoEnabled: !!auto, autoPath };
}
export async function createSnapshot(reason='auto'){
  try{
    const books=await allBooksForBackup();
    if(!books.length && reason==='auto') return null;
    const id='s'+Date.now();
    await db.snapshots.put({id, at:Date.now(), reason, n:books.length, data: JSON.stringify(books)});
    const all=await db.snapshots.orderBy('at').reverse().toArray();
    const extra=all.slice(SNAP_KEEP).map(x=>x.id); if(extra.length) await db.snapshots.bulkDelete(extra);
    return id;
  }catch{ return null }
}
export async function listSnapshots(){ try{ return await db.snapshots.orderBy('at').reverse().toArray(); }catch{ return [] } }
export async function restoreSnapshot(id){
  const s=await db.snapshots.get(id); if(!s) throw new Error('snapshot non trovato');
  const data=JSON.parse(s.data); const arr=Array.isArray(data)?data:[];
  const books=arr.map(sanitizeBook).filter(Boolean); if(!books.length) throw new Error('snapshot vuoto o non valido');
  await db.books.bulkPut(books); return books.length;
}
async function verifyPermission(handle, write=true){
  if(!handle) return false;
  const opts=write?{mode:'readwrite'}:{};
  try{ if((await handle.queryPermission?.(opts))==='granted') return true; if((await handle.requestPermission?.(opts))==='granted') return true; }catch{}
  return false;
}
export async function pickAutoBackupFile(){
  if(isTauri()){
    const r=await pickAutoBackupPathNative();
    if(!r.handled || r.cancelled) return false;
    await setMeta(META_AUTO, {tauriPath: r.path});
    await runAutoBackup(true);
    return true;
  }
  if(!(typeof window!=='undefined'&&'showSaveFilePicker' in window)) throw new Error('Backup automatico su file non supportato. Usa il backup manuale.');
  const handle=await window.showSaveFilePicker({
    suggestedName:'librixa-backup.json',
    types:[{description:'Backup Librixa (JSON)', accept:{'application/json':['.json']}}]
  });
  if(!(await verifyPermission(handle,true))) throw new Error('Permesso di scrittura non concesso');
  await setMeta(META_AUTO, handle);
  await runAutoBackup(true);
  return true;
}
export async function disableAutoBackup(){ await setMeta(META_AUTO,null); }
export async function runAutoBackup(force=false){
  try{
    const target=await getMeta(META_AUTO,null); if(!target) return {skipped:true, reason:'no-handle'};
    const last=+await getMeta(META_LAST_AUTO,0)||0; if(!force && Date.now()-last<60*1000) return {skipped:true, reason:'recent'};
    const books=await allBooksForBackup();
    const payload=JSON.stringify({v:1,exportedAt:new Date().toISOString(),books});
    if(target && typeof target==='object' && target.tauriPath){
      if(!isTauri()) return {skipped:true, reason:'not-tauri'};
      await writeAutoBackupNative(target.tauriPath, payload);
      await setMeta(META_LAST_AUTO, Date.now());
      return {ok:true, n:books.length, path: target.tauriPath};
    }
    if(!(await verifyPermission(target,true))) return {skipped:true, reason:'permission'};
    const w=await target.createWritable();
    await w.write(new Blob([payload],{type:'application/json'}));
    await w.close();
    await setMeta(META_LAST_AUTO, Date.now());
    return {ok:true, n:books.length};
  }catch(e){ return {ok:false, error:e?.message||String(e)} }
}

let _autoTimer=null, _autoBusy=false;
export function startAutoBackupLoop(){
  if(_autoTimer) return;
  const tick=async()=>{ if(_autoBusy) return; _autoBusy=true; try{ await runAutoBackup(false); } finally { _autoBusy=false; } };
  _autoTimer=setInterval(tick, 5*60*1000);
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) tick(); });
  window.addEventListener('pagehide', ()=>{ tick(); });
  setTimeout(tick, 4000);
}
