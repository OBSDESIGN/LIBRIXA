export const FIG_RE=/^\[\[img:(data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+)\|([^\]|]{0,200})\|(\d{1,3})\|([0-9]+(?:\.[0-9]+)?)\]\]$/;
export const FIG_RE_LEG=/^\[\[img:(data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+)\|([^\]|]{0,200})\|(\d{1,3})\]\]$/;
export function parseFig(s){
  const t=String(s||'').trim();
  let m=t.match(FIG_RE), r=null;
  if(m) r=+m[4]; else { m=t.match(FIG_RE_LEG); }
  if(!m) return null;
  const w=Math.max(20, Math.min(160, +m[3]||80));
  const ratio = (Number.isFinite(r)&&r>0.05&&r<20)?r:0.75;
  return {src:m[1], cap:(m[2]||'').trim(), w, r:ratio};
}
export function makeFig(src, cap='', w=80, r=0.75){
  const ww=Math.max(20, Math.min(160, Math.round(+w||80)));
  const rr=(Number.isFinite(+r)&&+r>0.05&&+r<20)?+r:0.75;
  const c=String(cap||'').replace(/[\|\]\[]/g,'').slice(0,200).trim();
  const s=String(src||'');
  if(!/^data:image\/(png|jpe?g|webp);base64,/i.test(s)) return '';
  return `[[img:${s}|${c}|${ww}|${rr.toFixed(4)}]]`;
}