// Controlla che le abilità cambino davvero i colpi: node golf/strumenti/prova_abilita.mjs
import{GEO}from'../geo.js';import{Campo,lancia,passo,linea,corsaMax,traiettoria,rng}from'../fisica.js';
const st={pot:1,eff:.8,vento:0},R=rng(5),campo=i=>{const h=GEO.brianza.buche[i];return new Campo(h,h.n+40,GEO.brianza.rilievo)};let male=0;
const ok=(n,v,x)=>{console.log(v?'ok':'NO',n,x);male+=!v};
{const c=campo(12);let a=0,b=0;for(let k=-20;k<=20;k++)for(const f of[false,true]){const s=lancia(c,{x:0,y:0},{mazza:0,potenza:1,ang:k*.02,lie:1,st,fantasma:f});for(let i=0;i<9000&&s.m!=='stop';i++)if(passo(c,s)==='albero')f?b++:a++}ok('Seve: rami attraversati',a>0&&b===0,`colpi fermati ${a} contro ${b} su 41`)}
{const c=campo(2),A=c.asta;let q=[0,0];for(let k=0;k<300;k++){const t=R()*6.28,b={x:A.x+Math.cos(t)*4,y:A.y+Math.sin(t)*4};if(c.sup(b.x,b.y)!=='green')continue;const l=linea(c,b),C=corsaMax(4),j=(R()-.5)*.12;[0,.17].forEach((presa,i)=>{const s=lancia(c,b,{mazza:8,ang:l.ang+j,potenza:l.R/C,corsa:C,st,presa});for(let n=0;n<9000&&s.m!=='stop';n++)if(passo(c,s)==='buca'){q[i]++;break}})}ok('Nelly: putt imprecisi in buca',q[1]>q[0]*1.15,`${q[0]} contro ${q[1]}`)}
{const c=campo(0),o={mazza:0,potenza:.8,ang:0,lie:1,st,vento:[6,0]},x=v=>{const t=traiettoria(c,{x:0,y:0},{...o,vedeVento:v}),p=t.p||t;return JSON.stringify(p.at(-1))};ok('Bryson: vento in traiettoria',x(true)!==x(false),x(false)+' / '+x(true))}
process.exit(male?1:0)
