// Pendenza massima dei green in gioco, lontano dai bordi: node golf/strumenti/prova_green.mjs
import{GEO}from'../geo.js';import{Campo}from'../fisica.js';let ko=0;for(const K of['arzaga','robinie','chervo','tolcinasco'])GEO[K]=(await import(`../geo_${K}.js`)).default;
for(const K in GEO){const o=GEO[K].buche.map(h=>{const c=new Campo(h,h.n+40,GEO[K].rilievo,GEO[K].buche),A=c.asta;let m=0;for(let x=-25;x<=25;x++)for(let y=-25;y<=25;y++){const a=A.x+x,b=A.y+y;if([[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([u,v])=>c.sup(a+u,b+v)==='green'))m=Math.max(m,Math.hypot(...c.pend(a,b)))}if(m>.12)ko++;return h.n+':'+(m*100).toFixed(0)+'%'+(c.bagnato(A.x,A.y,3)?' ACQUA':'')});console.log(K,o.join(' '))}
process.exit(ko?1:0);
