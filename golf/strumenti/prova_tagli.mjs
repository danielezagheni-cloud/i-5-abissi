// Nelle buche con curva prova a saltarla dal tee, mirando sempre più verso il green: node golf/strumenti/prova_tagli.mjs
// Per ogni buca dice quanti metri di percorso fa guadagnare il miglior colpo valido rispetto alla sua lunghezza, senza e con il confine.
import{GEO}from'../geo.js';import{Campo,lancia,passo}from'../fisica.js';
for(const K of['arzaga','robinie','chervo','tolcinasco'])GEO[K]=(await import(`../geo_${K}.js`)).default;
const st={pot:1,eff:.8,vento:0};let T=[0,0],n=0,peggio=[];
for(const K in GEO){const out=[];for(const h of GEO[K].buche){if(h.par<4)continue;const L=h.line,tot=L.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-L[i][0],p[1]-L[i][1]),0);if(tot-Math.hypot(L.at(-1)[0]-L[0][0],L.at(-1)[1]-L[0][1])<12)continue;
 const c=new Campo(h,h.n+40,GEO[K].rilievo,GEO[K].buche),lim=c.lim,A=c.asta,a0=Math.atan2(A.x,A.y),r=[0,1].map(q=>{c.lim=q?lim:null;let b=0;for(let m=0;m<3;m++)for(const p of[.85,1])for(let k=-12;k<=12;k++){const s=lancia(c,{x:0,y:0},{mazza:m,potenza:p,ang:a0+k*.04,lie:1,st});s.tree=1;let e;for(let i=0;i<5000&&s.m!=='stop';i++)e=passo(c,s);if(e!=='ferma')continue;const resta=Math.hypot(A.x-s.x,A.y-s.y);b=Math.max(b,tot-resta-Math.hypot(s.x,s.y))}return b});
 T[0]+=r[0];T[1]+=r[1];n++;out.push(`${h.n}: ${r.map(v=>v.toFixed(0)).join('→')}`)}console.log(K,'metri guadagnati tagliando, prima→ora ',out.join('  '))}
console.log('media',(T[0]/n).toFixed(1),'→',(T[1]/n).toFixed(1));
