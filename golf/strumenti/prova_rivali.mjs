// Media dei colpi sopra/sotto il par di ogni avversario sulle 3 buche della partita e su quella di spareggio
import{GEO}from'../geo.js';import{Campo,colpoRivale,lancia,passo,rng}from'../fisica.js';import{RIVALI}from'../dati.js';
const R=rng(11);for(const r of RIVALI){let out=[],tot=0;for(const i of[0,1,2,4]){const h=GEO.brianza.buche[i],c=new Campo(h,h.n+40,GEO.brianza.rilievo),v=[];
 for(let g=0;g<25;g++){const a=R()*6.28,w=[Math.cos(a)*r.vento*.7,Math.sin(a)*r.vento*.7];let b={x:0,y:0},n=0;while(n<h.par+5){const s=lancia(c,b,colpoRivale(c,b,w,r.err,R));let e,t={...b};for(let q=0;q<9000&&s.m!=='stop';q++){e=passo(c,s);if(s.sup&&!['water','ob'].includes(s.sup))t={x:s.x,y:s.y}}n++;if(e==='buca')break;if(e==='acqua'){n++;b=t}else if(e==='ob')n++;else b={x:s.x,y:s.y}}v.push(Math.min(n,h.par+5)-h.par)}
 const m=v.reduce((a,x)=>a+x)/v.length;if(i<3)tot+=m;out.push(`buca ${h.n}: ${m.toFixed(2)} (max ${Math.max(...v)})`)}console.log(r.n,out.join(', '),'| partita',tot.toFixed(1))}
