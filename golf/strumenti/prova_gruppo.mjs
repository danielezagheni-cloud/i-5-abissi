// Regole di gruppo: migliaia di buche con colpi a caso, controllando a ogni passo turni, posizioni e punteggi; poi buche vere giocate dal computer
import{turno,tieni,azzera,punteggio,unita,membri,attesi,primi}from'../gruppo.js';
let err=0;const ok=(c,m)=>{if(!c&&err++<15)console.log('ERRORE',m)},R=Math.random,A={x:0,y:300},dist=p=>Math.hypot(A.x-p.x,A.y-p.y);
function buca(sq,n,b,colpisci,max=9){const s={sq,b,G:Array.from({length:n},()=>({}))};azzera(s);let f,k=0,chi=[];
 while((f=turno(s,s.dist||dist)).t!=='fine'){if(++k>400){ok(0,'non finisce '+sq);break}
  if(f.t==='scegli'){const[i,j]=f.L;ok(sq==='louis'&&i>>1===j>>1,'scelta fuori squadra');const v=R()<.5?i:j,c=s.G[v].colpi,p={...s.G[v].pos};tieni(s,v);for(const m of membri(s,v>>1))ok(s.G[m].colpi===c&&s.G[m].pos.x===p.x&&s.G[m].pos.y===p.y,'palla tenuta male');continue}
  const g=s.G[f.i];ok(g&&!g.fatto,'tocca a chi ha finito');if(!g)break;
  if(sq!=='louis'){const q=s.G.filter(x=>!x.fatto);if(q.every(x=>x.tiri))ok(dist(g.pos)>=Math.max(...q.map(x=>dist(x.pos)))-1e-9||s.dist,'non è il più lontano');else ok(!g.tiri,'salta il tee')}
  else{const c=s.G[f.i^1];ok(c.fatto||c.tiri-g.tiri===0||c.tiri-g.tiri===1,'battute sfasate')}
  chi.push(f.i);g.tiri++;g.colpi++;colpisci(g,s);if(!g.fatto&&g.colpi>=max){g.colpi=max;g.fatto=true}}
 return{s,chi}}
const caso=g=>{const r=R();if(r<.07)g.colpi++;if(r<.04)return;const d=dist(g.pos);if(R()<(d<5?.6:.02)){g.buca=g.fatto=true;return}const k=d*(.05+R()*.4);g.pos={x:(R()-.5)*k,y:300-k}};
for(const[sq,n]of[['tutti',2],['tutti',3],['tutti',4],['quattro',4],['louis',4]]){let N=8000,tot=0,colpi=0,inizia={};
 for(let b=0;b<N;b++){const{s,chi}=buca(sq,n,b%18,caso);inizia[chi[0]]=(inizia[chi[0]]||0)+1;colpi+=chi.length;
  ok(s.G.every(g=>g.fatto),'posto non finito');for(const u of unita(s)){const p=punteggio(s,u);tot+=p;ok(p>=1&&p<=10&&Number.isInteger(p),'punteggio '+p);if(sq==='quattro'){const h=membri(s,u).map(i=>s.G[i]).filter(g=>g.buca);if(h.length)ok(p===Math.min(...h.map(g=>g.colpi)),'non è il migliore')}}}
 console.log(sq,n,'media',(tot/N/(sq==='tutti'?n:2)).toFixed(2),'colpi a buca',(colpi/N).toFixed(1),'comincia',JSON.stringify(inizia))}
{const s={sq:'louis',b:0,spar:1,gara:[0,2,1,3],G:[{},{},{},{}]};azzera(s);const o=[];let f;while((f=turno(s,dist)).t==='tocca'){o.push(f.i);s.G[f.i].fatto=true}ok(o.join()==='0,2,1,3','spareggio '+o)}
ok(primi([5,4,4]).join()==='1,2','primi');
// buche vere
const{GEO}=await import('../geo.js'),{Campo,lancia,passo,colpoRivale,DT,SUP}=await import('../fisica.js');
const E={ang:.098,forza:.103,putt:.05},t0=Date.now();
for(const[sq,n]of[['tutti',4],['quattro',4],['louis',4]]){let d=0,q=0;for(const i of[0,2,4,7,10]){const c=new Campo(GEO.brianza.buche[i],GEO.brianza.buche[i].n+40,GEO.brianza.rilievo,GEO.brianza.buche);c.met=undefined;const par=c.h.par,D=p=>Math.hypot(c.asta.x-p.x,c.asta.y-p.y);
  const gioca=g=>{const o=colpoRivale(c,g.pos,[1,1],E),s=lancia(c,g.pos,o);let F,terra={...g.pos},k=0;while(!F&&k++<30000){const ev=passo(c,s);if(s.sup&&!['water','ob'].includes(s.sup))terra={x:s.x,y:s.y};if(s.m==='stop')F=ev||'ferma'}if(F==='buca')g.buca=g.fatto=true;else if(F==='acqua'||F==='ob'){g.colpi++;if(F==='acqua')g.pos=c.riva(terra,g.pos)}else g.pos={x:s.x,y:s.y}};
  for(let r=0;r<6;r++){const s={sq,b:r,G:Array.from({length:n},()=>({}))};azzera(s);let f,k=0;while((f=turno(s,D)).t!=='fine'&&k++<300){if(f.t==='scegli'){const e=f.L.map(j=>{const g=s.G[j],u=c.sup(g.pos.x,g.pos.y);return attesi(g,D(g.pos),SUP[u].lie,u==='green')});tieni(s,f.L[e[0]<=e[1]?0:1]);continue}const g=s.G[f.i];g.tiri++;g.colpi++;gioca(g);if(!g.fatto&&g.colpi>=par+5){g.colpi=par+5;g.fatto=true}}
   ok(s.G.every(g=>g.fatto),'buca vera non finita');for(const u of unita(s)){d+=punteggio(s,u)-par;q++}}}
 console.log(sq,'sulle buche vere, rispetto al par:',(d/q).toFixed(2))}
console.log(err?err+' errori':'tutto ok',((Date.now()-t0)/1000).toFixed(0)+'s');process.exit(err?1:0);
