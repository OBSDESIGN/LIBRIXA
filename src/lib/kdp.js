// Valori da riverificare sulle pagine ufficiali KDP prima di ogni uso editoriale.
export function kdpCheck(b,n){const iss=[];
 const min=n<=150?9.5:n<=300?12.7:n<=500?15.9:n<=700?19.1:22.2;
 if(n<24)iss.push(`Solo ${n} pagine: il minimo KDP per il paperback è 24.`);
 if(n>828)iss.push(`${n} pagine: oltre il massimo KDP (828).`);
 if(b.mi<min)iss.push(`Margine interno ${b.mi} mm sotto il minimo stimato di ${min} mm per ${n} pagine.`);
 [['mo','esterno'],['mt','superiore'],['mb','inferiore']].forEach(([k,l])=>{if(b[k]<6.35)iss.push(`Margine ${l} ${b[k]} mm sotto 6,35 mm.`)});
 return {iss,min}}
