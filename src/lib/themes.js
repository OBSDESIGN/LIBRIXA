const T=(name,font,pdf,o)=>({name,font,pdf,fs:11,lh:1.4,ps:0,ind:0,align:'justify',hy:true,center:false,mt:20,mb:20,mi:22,mo:16,...o});
export const themes={
 classico:T('Classico editoriale','Georgia, Garamond, serif','times',{ind:6}),
 romanzo:T('Romanzo tascabile','"Times New Roman", Times, serif','times',{fs:10.5,lh:1.3,ind:5,mt:16,mb:18,mi:20,mo:14}),
 letterario:T('Letterario elegante','"Palatino Linotype", Palatino, serif','times',{fs:11.5,lh:1.5,ind:6,center:true,mt:24,mb:24,mi:24,mo:18}),
 saggistica:T('Saggistica professionale','Cambria, Georgia, serif','times',{lh:1.45,ps:6}),
 accademico:T('Accademico','"Times New Roman", Times, serif','times',{fs:12,lh:1.5,ps:8,align:'left',hy:false}),
 moderno:T('Moderno minimal','Arial, Helvetica, sans-serif','helvetica',{fs:10.5,lh:1.5,ps:6,align:'left',hy:false}),
 manuale:T('Manuale chiaro','Calibri, Arial, sans-serif','helvetica',{fs:10.5,lh:1.4,ps:5,align:'left',hy:false,mi:20,mo:18}),
 grande:T('Grande formato (leggibilità)','Georgia, serif','times',{fs:13,lh:1.6,ps:9,align:'left',hy:false}),
 gigante:T('Numero gigante','Arial, Helvetica, sans-serif','helvetica',{fs:10.5,lh:1.5,ps:6,align:'left',hy:false,open:'gigante',mi:24,mo:18}),
 editoriale:T('Editoriale moderno','Calibri, Arial, sans-serif','helvetica',{fs:11,lh:1.5,ps:6,align:'left',hy:false,open:'moderno'}),
 sipario:T('Sipario elegante','"Palatino Linotype", Palatino, serif','times',{fs:11.5,lh:1.5,ind:6,open:'sipario'})};
export const opt=b=>{const t=themes[b.theme],f=FONTS[b.font];return{...t,font:f?f.css:t.font,pdf:f?f.k:t.pdf,ps:b.ps??t.ps,ind:b.ind??t.ind,align:b.al??t.align,hy:b.hy??t.hy}};
export const preset=k=>{const t=themes[k];return{theme:k,fs:t.fs,lh:t.lh,ps:t.ps,ind:t.ind,al:t.align,hy:t.hy,mt:t.mt,mb:t.mb,mi:t.mi,mo:t.mo}};
export const FONTS={'Times New Roman':{css:'"Times New Roman",Times,serif',k:'times'},Georgia:{css:'Georgia,serif',k:'times'},Garamond:{css:'Garamond,"EB Garamond",serif',k:'times'},'Palatino Linotype':{css:'"Palatino Linotype",Palatino,serif',k:'times'},'Book Antiqua':{css:'"Book Antiqua",Palatino,serif',k:'times'},Cambria:{css:'Cambria,Georgia,serif',k:'times'},Baskerville:{css:'Baskerville,"Baskerville Old Face",serif',k:'times'},Arial:{css:'Arial,sans-serif',k:'helvetica'},Helvetica:{css:'Helvetica,Arial,sans-serif',k:'helvetica'},Calibri:{css:'Calibri,Carlito,sans-serif',k:'helvetica'},Verdana:{css:'Verdana,sans-serif',k:'helvetica'},'Trebuchet MS':{css:'"Trebuchet MS",sans-serif',k:'helvetica'},Tahoma:{css:'Tahoma,sans-serif',k:'helvetica'},'Courier New':{css:'"Courier New",monospace',k:'courier'}};
