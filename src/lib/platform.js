import { save, open } from '@tauri-apps/plugin-dialog';
import { writeFile, writeTextFile, readFile, readTextFile } from '@tauri-apps/plugin-fs';

export const isTauri = () => typeof window !== 'undefined' && !!(window.__TAURI_INTERNALS__ || window.__TAURI__);

const extFrom = (name='') => (name.split('.').pop() || '').toLowerCase();
const mimeFromExt = (ext) => ({
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  epub: 'application/epub+zip',
  json: 'application/json',
  txt: 'text/plain',
  md: 'text/markdown',
}[ext] || 'application/octet-stream');

async function blobToBytes(blob){
  if (blob instanceof Uint8Array) return blob;
  if (blob instanceof ArrayBuffer) return new Uint8Array(blob);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function saveBlobNative(blob, suggestedName, filters){
  if (!isTauri()) return { handled:false };
  const path = await save({ defaultPath: suggestedName, filters });
  if (!path) return { handled:true, cancelled:true };
  const bytes = await blobToBytes(blob);
  await writeFile(path, bytes);
  return { handled:true, cancelled:false, path };
}

export async function saveTextNative(text, suggestedName, filters){
  if (!isTauri()) return { handled:false };
  const path = await save({ defaultPath: suggestedName, filters });
  if (!path) return { handled:true, cancelled:true };
  await writeTextFile(path, String(text ?? ''));
  return { handled:true, cancelled:false, path };
}

export async function pickTextFileNative(filters){
  if (!isTauri()) return { handled:false };
  const sel = await open({ multiple:false, directory:false, filters });
  if (!sel) return { handled:true, cancelled:true };
  const path = Array.isArray(sel) ? sel[0] : sel;
  const text = await readTextFile(path);
  const name = String(path).split(/[/\\]/).pop() || 'file.txt';
  return { handled:true, cancelled:false, path, name, text };
}

export async function pickBinaryFileNative(filters){
  if (!isTauri()) return { handled:false };
  const sel = await open({ multiple:false, directory:false, filters });
  if (!sel) return { handled:true, cancelled:true };
  const path = Array.isArray(sel) ? sel[0] : sel;
  const bytes = await readFile(path);
  const name = String(path).split(/[/\\]/).pop() || 'file';
  const ext = extFrom(name);
  const file = new File([bytes], name, { type: mimeFromExt(ext) });
  return { handled:true, cancelled:false, path, name, file };
}

export async function pickAutoBackupPathNative(){
  if (!isTauri()) return { handled:false };
  const path = await save({
    defaultPath: 'librixa-backup.json',
    filters: [{ name: 'Backup Librixa (JSON)', extensions: ['json'] }]
  });
  if (!path) return { handled:true, cancelled:true };
  return { handled:true, cancelled:false, path };
}

export async function writeAutoBackupNative(path, text){
  await writeTextFile(path, String(text ?? ''));
}