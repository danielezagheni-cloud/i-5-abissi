// Quante partite da 3 buche vince un giocatore medio simulato: node golf/strumenti/prova_difficolta.mjs [indice avversario] [prima]
import{GEO}from'../geo.js';import{Campo,colpoRivale,lancia,passo,rng,linea,corsaMax,bersaglio,mazzaPer,lunga,dosa,tremore,MAZZE,SUP}from'../fisica.js';import{RIVALI}from'../dati.js';
const ri=+(process.argv[2]||0),prima=process.argv[3]==='prima',r=RIVALI[ri],R=rng(21+ri),G=24,u=()=>R()*2-1,g=()=>(R()+R()+R()-1.5)*1.15;
const st={pot:1.02,eff:.78,vento:.1},pre=.25,ai=prima?2:r.aiuto;
function io(c,b,w){const su=c.sup(b.x,b.y),lie=SUP[su].lie,d=Math.hypot(c.asta.x-b.x,c.asta.y-b.y),putt=su==='green';
 // chi gioca azzecca in parte il momento giusto, compensa metà del vento e senza aiuti legge peggio
 const T=prima?(putt?.0033:.0075):tremore(putt,1,pre,'',.9),ea=u()*T*.8+g()*.006,ef=g()*(putt?.075:.05);
 if(putt){const l=linea(c,b),C=corsaMax(d);return{mazza:8,ang:l.ang+ea+g()*[.03,.012,.002][ai],potenza:Math.min(1.1,l.R/C*(1+ef+g()*[.09,.04,0][ai])),corsa:C,lie,st}}
 const B=bersaglio(c,b,MAZZE[lunga(c,b)].c*lie),o={mazza:mazzaPer(Math.hypot(B.x-b.x,B.y-b.y),st,lie,lunga(c,b)),lie,st,ang:Math.atan2(B.x-b.x,B.y-b.y),vento:w.map(v=>v*.5)};let D=dosa(c,b,B,{...o,potenza:1});while(D.manca>3&&o.mazza>lunga(c,b)){o.mazza--;D=dosa(c,b,B,{...o,potenza:1})}
 o.ang+=ea;o.potenza=Math.min(1.1,D.p*(1+ef+g()*[.03,.015,0][ai]));return o}
function buca(c,h,w,f){let b={x:0,y:0},n=0;while(n<h.par+5){const s=lancia(c,b,f(c,b,w));let e,t={...b};for(let q=0;q<9000&&s.m!=='stop';q++){e=passo(c,s);if(s.sup&&!['water','ob'].includes(s.sup))t={x:s.x,y:s.y}}n++;if(e==='buca')break;if(e==='acqua'){n++;b=t}else if(e==='ob')n++;else b={x:s.x,y:s.y}}return Math.min(n,h.par+5)-h.par}
const A=Array(G).fill(0),B=Array(G).fill(0);for(const i of[0,1,2]){const h=GEO.brianza.buche[i],c=new Campo(h,h.n+40,GEO.brianza.rilievo,GEO.brianza.buche);for(let k=0;k<G;k++){const v=r.vento*(.4+R()*.6),a=R()*6.283,w=[Math.cos(a)*v,Math.sin(a)*v];A[k]+=buca(c,h,w,io);B[k]+=buca(c,h,w,(c,b,w)=>colpoRivale(c,b,w,r.err,R))}}
let win=0,par=0;for(const a of A)for(const b of B)a<b?win++:a===b&&par++;const m=x=>(x.reduce((p,q)=>p+q)/G).toFixed(1);
console.log(prima?'prima':'ora  ',r.n,'| tu',m(A),'lui',m(B),`| vinte ${Math.round(win/G/G*100)}%, spareggi ${Math.round(par/G/G*100)}%`);
