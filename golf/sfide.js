// Sfide: gara di putt su green costruiti apposta e Cecchino, un tiro alla bandiera con i cerchi. Nessuna dipendenza dalla scena: gira anche in Node.
import{Campo,rng,colpoRivale}from'./fisica.js';
const ss=t=>(t=t<0?0:t>1?1:t,t*t*(3-2*t));
// quattro livelli uguali per le due sfide: avversario, quanto sbaglia (k), aiuto sul putt, premio in danè
export const GRADINI=[
 {n:'Facile',ri:0,k:1,aiuto:2,danè:60,col:'#3aa0ff'},{n:'Medio',ri:1,k:1,aiuto:1,danè:110,col:'#8f3df0'},
 {n:'Difficile',ri:2,k:1,aiuto:0,danè:180,col:'#12784f'},{n:'Impossibile',ri:2,k:.7,kp:1.2,aiuto:0,danè:350,col:'#c81e3a'}];
/* green: d metri dalla buca; lon in salita (+) o in discesa (-); lat pende verso sinistra (+) o destra (-);
   esse curva prima da una parte e poi dall'altra; g gradini [a che punto, altezza, larghezza]; b dossi e conche [x, a che punto, altezza, raggio] */
export const GREEN=[
 [{d:3,t:'Tre metri in piano, per scaldarsi'},{d:4,lon:.015,t:'Quattro metri, appena in salita'},{d:4.5,lat:.012,t:'Pende poco a sinistra'},{d:5.5,lon:-.015,t:'Discesa leggera: tocca piano'},{d:7,lat:-.015,lon:.01,t:'Sette metri, un filo di pendenza a destra'}],
 [{d:6,lat:.03,t:'Sei metri di traverso'},{d:8,lon:.035,lat:-.015,t:'Salita decisa: serve forza'},{d:9,lon:-.03,lat:.015,t:'In discesa la palla corre'},{d:10,esse:.03,t:'A esse: gira due volte'},{d:12,g:[[.5,.35,1.6]],lat:-.015,t:'Un gradino a metà strada'}],
 [{d:12,lat:.055,t:'Dodici metri con una pendenza vera'},{d:14,g:[[.45,.7,1.8]],lat:.02,t:'Due piani: supera il gradino'},{d:15,lon:-.05,lat:-.02,t:'Quindici metri a precipizio'},{d:17,esse:.055,t:'Doppia curva lunga'},{d:20,b:[[0,.5,.5,5]],lat:.015,t:'Dosso nel mezzo: scavalca o aggira'}],
 [{d:22,lat:.085,t:'Un muro di traverso: mira lontanissimo'},{d:26,g:[[.3,.6,2.2],[.68,.6,2.2]],lat:.035,t:'Una scalinata verso la buca'},{d:30,lon:-.08,lat:.03,t:'Trenta metri in picchiata'},{d:35,esse:.075,lat:.03,t:'Serpente di trentacinque metri'},{d:45,lon:.03,lat:-.02,b:[[-3,.35,.7,6],[3.5,.7,.7,6]],t:'Quarantacinque metri tra le dune'}]];
export function forma(p){const D=p.d;return(x,y)=>{const u=y/D,v=Math.max(0,Math.min(1,u));let z=(p.lon||0)*y+(p.lat||0)*x+(p.esse||0)*Math.cos(v*Math.PI)*x;
  for(const[a,h,w]of p.g||[])z+=h/2*Math.tanh((y-a*D)/w);for(const[a,b,h,r]of p.b||[])z+=h*Math.exp(-((x-a)**2+(y-b*D)**2)/(2*(r/1.6)**2));
  const dl=Math.hypot(x,y<0?y:y>D?y-D:0);return z*(1-ss((dl-15)/32))}}
const macchia=(cx,cy,a,b,r,k=.07)=>{const q=[],f=r()*6,n=44;for(let i=0;i<n;i++){const t=i/n*Math.PI*2,m=1+k*Math.sin(t*3+f)+k*.6*Math.sin(t*5+f*2);q.push(+(cx+Math.cos(t)*a*m).toFixed(1),+(cy+Math.sin(t)*b*m).toFixed(1))}return[q]};
export function green(liv,i){const p=GREEN[liv][i],r=rng(liv*50+i+3),D=p.d,a=Math.min(17,8+D*.3),b=D/2+6.5,B=[],T=[];
 for(let j=0;j<3;j++){const s=j%2?-1:1;B.push(macchia(s*(a+6+r()*3),D*(.1+j*.4),3+r()*2,3.5+r()*2,r,.12))}
 for(let j=0;j<70;j++){const t=r()*6.283,q=1.3+r()*1.6;T.push([+(Math.cos(t)*(a+13)*q).toFixed(1),+(D/2+Math.sin(t)*(b+13)*q).toFixed(1)])}
 const c=new Campo({n:i+1,par:2,m:D,o:[0,0,0],nord:(liv*70+i*50)%360,dz:0,line:[[0,0],[0,D]],asta:{x:0,y:D},forma:forma(p),fairway:[macchia(0,D/2,a+4,b+4,r)],green:[macchia(0,D/2,a,b,r)],tee:[],bunker:B,water:[],forest:[],path:[],trees:T},liv*10+i+1);
 c.tetto=130;c.ampia=liv>1;return c}
// Cecchino: buca di Golf Brianza, metri dalla bandiera, metri di lato rispetto alla linea, vento in m/s
export const RAGGI=[[2,10,'#ff2e74'],[5,6,'#ffd21f'],[9,3,'#23c4e8'],[14,1,'#ffffff']],INBUCA=20,VICINO=2;
export const TIRI=[
 [{b:4,d:60,v:1.5},{b:7,d:70,v:2},{b:0,d:75,v:2},{b:2,d:80,v:2},{b:16,d:90,v:2.5}],
 [{b:4,d:115,v:4},{b:9,d:100,v:4},{b:7,d:140,v:4},{b:12,d:110,l:8,v:5},{b:15,d:125,v:5}],
 [{b:2,d:158,v:7},{b:11,d:165,v:7},{b:15,d:158,v:8},{b:8,d:150,v:8},{b:17,d:170,v:8}],
 [{b:1,d:185,v:12},{b:10,d:192,l:16,v:12},{b:14,d:180,l:-16,v:13},{b:17,d:195,v:13},{b:12,d:200,v:14}]];
export function posto(c,p){const A=c.asta,L=c.h.line;let q=[L[0][0],L[0][1]],pr=[A.x,A.y];
 // si risale la linea della buca finché la bandiera è alla distanza voluta
 fuori:for(let i=L.length-1;i>0;i--)for(let k=0;k<=60;k++){const x=L[i][0]+(L[i-1][0]-L[i][0])*k/60,y=L[i][1]+(L[i-1][1]-L[i][1])*k/60;if(Math.hypot(x-A.x,y-A.y)>=p.d){q=[x,y];break fuori}}
 const X=A.x-q[0],Y=A.y-q[1],n=Math.hypot(X,Y);return{x:q[0]+Y/n*(p.l||0),y:q[1]-X/n*(p.l||0)}}
export const punti=d=>d===0?INBUCA:(RAGGI.find(r=>d<=r[0])||[0,0])[1];
export const errore=(e,g)=>({ang:e.ang*g.k,forza:e.forza*g.k,putt:e.putt*(g.kp||g.k)});
