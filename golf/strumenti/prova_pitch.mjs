// quanti approcci lasciano un pitchmark e quanto devia un putt che ci passa sopra
import{GEO}from'../geo.js';import{Campo,lancia,passo,linea,corsaMax,colpoRivale}from'../fisica.js';
const G=GEO.brianza||Object.values(GEO)[0];let n=0,t=0,dev=[],dentro=[0,0],prove=0;
for(const i of[0,1,2]){const c=new Campo(G.buche[i],G.buche[i].n+40,G.rilievo,G.buche),A=c.asta;
 for(let k=0;k<20;k++){c.segni=[];const o=colpoRivale(c,{x:A.x+(k%5-2)*6,y:A.y-75-k*2},[0,0],{ang:.05,forza:.05,putt:.02}),s=lancia(c,{x:A.x+(k%5-2)*6,y:A.y-75-k*2},o);let j=0,g=0;while(s.m!=='stop'&&j++<9000){passo(c,s);if(s.sup==='green')g=1}if(g){t++;n+=c.segni.length>0}}
 for(let k=0;k<12;k++){const a=k*.52,b={x:A.x+Math.sin(a)*4,y:A.y+Math.cos(a)*4};if(c.sup(b.x,b.y)!=='green')continue;const l=linea(c,b),m=l.path[l.path.length>>1],w=[-.09,-.05,0,.05,.09][k%5];prove++;for(const q of[0,1]){c.segni=q?[{x:m[0]+Math.cos(a)*w,y:m[1]-Math.sin(a)*w,ok:false}]:[];const s=lancia(c,b,{mazza:8,ang:l.ang,potenza:l.R/corsaMax(l.d),corsa:corsaMax(l.d),lie:1,st:{pot:1,eff:0,vento:0}});let e,j=0;while(s.m!=='stop'&&j++<9000)e=passo(c,s);if(e==='buca')dentro[q]++}}}
console.log(`pitchmark su ${n} di ${t} palle in green; putt ideali da 4 m: ${dentro[0]} su ${prove} col green pulito, ${dentro[1]} con il segno in mezzo`);
if(!n||dentro[0]<prove*.9||dentro[1]>prove*.85||dentro[1]<prove*.3)process.exit(1);
