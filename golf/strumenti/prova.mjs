// Gioca ogni buca seguendo i suggerimenti del gioco: node golf/strumenti/prova.mjs [campo: brianza, arzaga, robinie, chervo, tolcinasco]
import{GEO}from'../geo.js';import{Campo,lancia,passo,linea,bersaglio,mazzaPer,lunga,SUP,MAZZE,corsaMax,rng,dosa}from'../fisica.js';
const K=process.argv[2];if(K&&!GEO[K]){GEO[K]=(await import(`../geo_${K}.js`)).default}
const st={pot:1,eff:.8,vento:0},R=rng(3);let male=0;
for(const k of[K||'brianza'])GEO[k].buche.forEach((h,i)=>{const t=Date.now(),c=new Campo(h,h.n+40,GEO[k].rilievo,GEO[k].buche),T=Date.now()-t;let tot=[],putts=0,in1=0,ms=0;
 for(let g=0;g<8;g++){let b={x:0,y:0},n=0,ok;while(n<14){const s=c.sup(b.x,b.y),lie=SUP[s].lie,d=Math.hypot(c.asta.x-b.x,c.asta.y-b.y);let o;
   if(s==='green'){const q=Date.now(),l=linea(c,b);ms=Math.max(ms,Date.now()-q);const C=corsaMax(d);o={mazza:8,ang:l.ang+(R()-.5)*.01,potenza:Math.min(1.1,l.R/C)*(1+(R()-.5)*.03),corsa:C,st};putts++}
   else{const B=bersaglio(c,b,MAZZE[lunga(c,b)].c*lie),e=Math.hypot(B.x-b.x,B.y-b.y),m=mazzaPer(e,st,lie,lunga(c,b)),j=.05*g/8;o={mazza:m,lie,st,ang:Math.atan2(B.x-b.x,B.y-b.y)+(R()-.5)*j*2,potenza:0};let D=dosa(c,b,B,o);while(D.manca>3&&o.mazza>lunga(c,b)){o.mazza--;D=dosa(c,b,B,o)}o.potenza=D.p*(1+(R()-.5)*j)}
   const S=lancia(c,b,o);let last={...b},e;for(let q=0;q<9000&&S.m!=='stop';q++){e=passo(c,S);if(S.sup&&S.sup!=='water'&&S.sup!=='ob')last={x:S.x,y:S.y}}
   n++;if(s==='green'&&e==='buca')in1++;if(e==='buca'){ok=1;break}if(e==='acqua'||e==='ob'){n++;b=e==='ob'?b:c.riva(last,b)}else b={x:S.x,y:S.y}}
  tot.push(ok?n:'X')}
 if(tot.includes('X'))male++;console.log(h.n,'par',h.par,'colpi',tot.join(' '),`putt riusciti ${in1}/${putts}`,`campo ${T}ms linea ${ms}ms`,'alberi',c.alberi.length)});
process.exit(male?1:0)
