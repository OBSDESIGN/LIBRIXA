// Formato testo: **grassetto**, *corsivo*; paragrafo: "## " sottotitolo, "> " citazione, "- " elenco, "1. " numerato
export function parse(s){const out=[];let b=false,i=false,t='';const push=()=>{if(t)out.push({t,b,i});t=''};
 for(let k=0;k<s.length;k++){if(s[k]==='*'){push();if(s[k+1]==='*'){b=!b;k++}else i=!i}else t+=s[k]}push();return out}
export const split=s=>{const m=s.match(/^(## |> |- |\d+[.)] )/),p=m?m[1]:'';return{type:!m?'p':p==='## '?'h2':p==='> '?'q':p==='- '?'ul':'ol',body:s.slice(p.length),label:p==='- '?'•':/^\d/.test(p)?p.trim():''}};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export const html=s=>parse(s).map(r=>{let t=esc(r.t);if(r.i)t=`<em>${t}</em>`;if(r.b)t=`<strong>${t}</strong>`;return t}).join('');
