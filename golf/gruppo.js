// Partite di gruppo: da 2 a 4 posti, tutti contro tutti oppure 2 contro 2 (Louisiana o 4 palle).
// Qui ci sono solo le regole (a chi tocca, quale palla si tiene, quanto si segna): niente grafica, così si provano anche da riga di comando.
// Un posto G[i] = {pos, colpi, tiri, fatto, buca, racc, base, mid}. tiri = colpi battuti, senza penalità; buca = ha imbucato; racc = ha raccolto la palla.
// stato = {G, sq:'tutti'|'louis'|'quattro', b, giri:[battute già chiuse per squadra], spar, gara:[posti allo spareggio]}
export const FORMULE={
 louis:{n:'Louisiana',d:'Tirate in due, poi tenete la palla migliore.'},
 quattro:{n:'4 palle',d:'Ognuno la sua palla, conta il punteggio migliore.'},
 tutti:{n:'Singoli',d:'Tutti contro tutti, vince chi fa meno colpi.'}};
export const SQUADRE=['Rossi','Blu'],COLORI=['#ff2e74','#ff9a1f','#1fa9dc','#8f3df0'];
export const unitaDi=(sq,i)=>sq==='tutti'?i:i>>1,
 membri=(s,u)=>s.G.map((_,i)=>i).filter(i=>unitaDi(s.sq,i)===u),
 unita=s=>s.sq==='tutti'?s.G.map((_,i)=>i):[0,1];
export const azzera=(s,da={x:0,y:0})=>{s.giri=[0,0];for(const g of s.G)Object.assign(g,{pos:{...da},colpi:0,tiri:0,fatto:false,buca:false,racc:false,base:0,presi:[],prima:null,mid:null})};
// ordine di partenza: le squadre si alternano e a ogni buca comincia qualcun altro
const ordine=s=>{const L=s.sq==='tutti'?s.G.map((_,i)=>i):[0,2,1,3],k=(s.b||0)%L.length;return[...L.slice(k),...L.slice(0,k)]};
// Dice cosa succede adesso: {t:'tocca',i} | {t:'scegli',L:[i,j]} | {t:'fine'}. dist(pos) = metri dalla buca
export function turno(s,dist){const{G,sq}=s;
 if(s.spar){const i=s.gara.find(i=>!G[i].fatto);return i==null?{t:'fine'}:{t:'tocca',i}}
 if(sq==='louis'){for(const u of[0,1]){const M=membri(s,u),q=M.map(i=>G[i]);if(q.every(g=>g.fatto))continue;
   const b=q.filter(g=>g.tiri>s.giri[u]),h=b.filter(g=>g.buca);
   if(b.length===2&&h.length||h.some(g=>g.colpi===g.base+1)){const c=Math.min(...h.map(g=>g.colpi));q.forEach(g=>{if(!g.buca)g.racc=true;g.colpi=c;g.fatto=true});continue}
   if(b.length<2)continue;
   const v=M.filter(i=>!G[i].fatto);if(v.length===1)tieni(s,v[0]);else if(v.length===2){const[x,y]=v.map(i=>G[i]);if(x.colpi===y.colpi&&x.pos.x===y.pos.x&&x.pos.y===y.pos.y)tieni(s,v[0]);else return{t:'scegli',L:v}}}
  const U=[0,1].filter(u=>!membri(s,u).every(i=>G[i].fatto));if(!U.length)return{t:'fine'};
  const d=u=>dist(G[membri(s,u)[0]].base===0&&!s.giri[u]?{x:0,y:0}:partenza(s,u)),
   meta=U.find(u=>membri(s,u).some(i=>G[i].tiri>s.giri[u])),O=ordine(s).map(i=>i>>1),
   u=meta??[...U].sort((a,b)=>(s.giri[a]>0)-(s.giri[b]>0)||(s.giri[a]?d(b)-d(a):O.indexOf(a)-O.indexOf(b)))[0],
   M=membri(s,u),primo=(s.giri[u]+((s.b||0)>>1))%2,L=[M[primo],M[1-primo]];
  return{t:'tocca',i:L.find(i=>G[i].tiri===s.giri[u])}}
 // 4 palle: chi non può più migliorare il punteggio del compagno raccoglie la palla
 if(sq==='quattro')G.forEach((g,i)=>{const c=G[i^1];if(!g.fatto&&c.buca&&g.colpi+1>=c.colpi)g.fatto=g.racc=true});
 const V=ordine(s).filter(i=>!G[i].fatto);if(!V.length)return{t:'fine'};
 const T=V.find(i=>!G[i].tiri);return{t:'tocca',i:T??V.reduce((a,b)=>dist(G[b].pos)>dist(G[a].pos)?b:a)}}
const partenza=(s,u)=>s.G[membri(s,u).find(i=>s.G[i].tiri===s.giri[u])].pos;
// Louisiana: la squadra tiene la palla del posto i, con i suoi colpi
export function tieni(s,i){const u=unitaDi(s.sq,i),p=s.G[i];for(const j of membri(s,u)){const g=s.G[j];g.pos={...p.pos};g.colpi=g.base=p.colpi;g.fatto=false}s.giri[u]++}
// colpi attesi da una posizione: serve al computer per scegliere e a consigliare le persone
export const attesi=(g,d,lie,green)=>g.colpi+(green?1+Math.min(1,d/9):2.05+d/170+(1-lie)*.9);
export const punteggio=(s,u)=>{const q=membri(s,u).map(i=>s.G[i]),h=q.filter(g=>g.buca);return Math.min(...(h.length?h:q).map(g=>g.colpi))};
// chi guida: unità a pari merito con il totale più basso
export const primi=tot=>{const m=Math.min(...tot);return tot.map((_,i)=>i).filter(i=>tot[i]===m)};
