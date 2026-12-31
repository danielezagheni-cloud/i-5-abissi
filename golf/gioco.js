import{GEO}from'./geo.js';import{Campo,lancia,passo,traiettoria,linea,bersaglio,mazzaPer,corsaMax,dosa,colpoRivale,tremore,MAZZE,SUP,DT,rng}from'./fisica.js';
import{Scena}from'./scena.js';import{RAR,OGG,STAT,BONUS,CAMPO,RIVALI,CADDIE,icona,simbolo}from'./dati.js';
const $=q=>document.querySelector(q),cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random,hyp=Math.hypot;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- salvataggio (solo su questo dispositivo) ---------- */
const K='bucapop.v1',S=Object.assign({carte:{},uso:{palla:'p0',mazze:'m0',sacca:'s0'},vinte:0,suono:true,tasche:[],partita:null,riv:0,giro:0},(()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return{}}})());
const salva=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}};
S.uso.pers??='g0';
if(S.partita?.v!==3)S.partita=null;
const og=id=>OGG.find(o=>o.id===id),liv=o=>Math.min(5,(o.base?1:0)+Math.floor((S.carte[o.id]||0)/3)),uso=t=>og(t==='pers'&&P?.due?'g0':t==='pers'&&P?.pers||S.uso[t]),abil=k=>uso('pers').ab===k;
const val=(o,k)=>k==='tas'?o.tas:Math.min(100,(o[k]||0)*(1+.1*(Math.max(1,liv(o))-1)));
// palla e mazze danno la base, il giocatore aggiunge il suo
const stat=()=>{const p=uso('palla'),m=uso('mazze'),g=uso('pers');return{pot:1+(val(p,'pot')+val(m,'pot')+val(g,'pot'))*.0006,eff:.6+(val(p,'eff')+val(m,'eff')+val(g,'eff'))*.0045,vento:Math.min(.92,val(p,'ven')*.0065+val(g,'ven')*.003),pre:1-(1-val(m,'pre')/100)*(1-val(g,'pre')*.006)}};
/* ---------- suoni ---------- */
let ac;const nota=(f,d=.12,t='sine',v=.2,q=0,f2)=>{if(!S.suono||!ac)return;const a=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d)};
const suona={colpo:p=>{nota(1500,.05,'square',.12);nota(240,.13,'triangle',.3*p+.1,0,70)},tocco:()=>nota(170,.07,'triangle',.16,0,90),acqua:()=>{nota(700,.35,'sine',.25,0,110);nota(420,.4,'triangle',.12,.08,80)},albero:()=>nota(120,.12,'square',.12,0,60),buca:()=>[523,659,784,1047].forEach((f,i)=>nota(f,.24,'triangle',.22,i*.09)),bonus:()=>[880,1175,1568].forEach((f,i)=>nota(f,.14,'square',.08,i*.07)),carta:()=>nota(620,.09,'triangle',.2,0,980),male:()=>nota(300,.4,'sawtooth',.08,0,140)};
addEventListener('pointerdown',()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext);ac.resume()}catch{}},true);
/* ---------- scena ---------- */
const cv=$('#cv'),sc=new Scena(cv);addEventListener('resize',()=>sc.dim());
const BUCHE=GEO[CAMPO.k].buche,PARTITA=[0,1,2];
// in memoria solo le ultime due buche: ognuna pesa qualche MB
let campi=[];const campo=i=>{let c=campi.find(c=>c.h===BUCHE[i]);if(!c){c=new Campo(BUCHE[i],BUCHE[i].n+40,GEO[CAMPO.k].rilievo);campi=[c,...campi].slice(0,2)}return c};
const FIG=Object.fromEntries([...RIVALI.map(r=>[r.k]),...OGG.filter(o=>o.t==='pers').map(o=>[o.look,o.r==='l'?'#ffc400':RAR[o.r].col])].map(([k,b])=>[k,sc.ritratto(k,b)]));
const foto={},fotoM=i=>{const c=uso('mazze').col;return foto[i+c]??=sc.fotoMazze([i],c)},fotoSet=o=>foto[o.id]??=sc.fotoMazze([0,4,8],o.col,240);
const figura=o=>o.t==='mazze'?`<img src="${fotoSet(o)}" alt="">`:o.t==='pers'?`<img src="${FIG[o.look]}" alt="">`:icona(o);
const vesti=(o=uso('pers'))=>{sc.giocatore(o.look,o.manc);sc.colora(uso('palla'));sc.golf.mazza(sc.golf.mz,uso('mazze').col)};
let P=null,fase='menu',ogg=null; // P = partita in corso
const grido=(a,b='')=>{const g=$('#grido');g.className='';g.replaceChildren(a);if(b){const s=document.createElement('small');s.textContent=b;g.append(s)}void g.offsetWidth;g.className='v'};
/* ---------- bonus sul campo ---------- */
function posti(c,sem){const r=rng(sem),o=[],T=['turbo','calma','magnete','rifai','carta'];let t=r()*5|0;const metti=(x,y,q)=>{const s=c.sup(x,y);if(!['fairway','green','rough'].includes(s))return false;const k=T[t++%5];o.push({x,y,r:q,k,col:BONUS[k].col});return true};
 const A=c.asta,L=c.h.line;
 if(c.h.par>3){const B=bersaglio(c,{x:0,y:0},205),d=hyp(B.x,B.y),l=r()<.5?-1:1;for(const w of[11,8,5,0])if(metti(B.x+B.y/d*w*l,B.y-B.x/d*w*l,8))break}
 if(c.h.par>4)for(let i=0;i<30;i++){const p=L[L.length-2];if(metti(p[0]+(r()-.5)*26,p[1]+(r()-.5)*26,8))break}
 for(let i=0,a=r()*6.28;i<16;i++,a+=.4){const x=A.x+Math.cos(a)*7.5,y=A.y+Math.sin(a)*7.5;if(c.sup(x,y)==='green'){metti(x,y,3);break}}
 return o}
/* ---------- partita ---------- */
function estrai(pr){let r=R()*pr.reduce((a,p)=>a+p[1],0);for(const[k,w]of pr)if((r-=w)<=0)return k;return 0}
// ri = indice dell'avversario, null per la prova di una buca sola
function nuova(ri,lista,pers,due){P={v:3,ri,lista,pers,due,b:0,mio:[],suo:[],sem:R()*1e6|0};if(ri!=null&&abil('mulligan')&&!S.tasche.includes('rifai')){S.tasche.push('rifai');salva()}iniziaBuca()}
const RV=()=>P.due?{...RIVALI[P.ri],n:nome(1),b:nome(1),vento:4,aiuto:1}:RIVALI[P.ri??0];
/* due persone sullo stesso telefono: P tiene chi sta giocando, P.r l'altro; P.turno dice chi dei due è P */
const nome=i=>S.nomi?.[i]||'Giocatore '+(i+1),netto=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),POSTO=['pos','colpi','tiri','fatto','presi','prima','mid'];
const scambia=()=>{for(const k of POSTO)[P[k],P.r[k]]=[P.r[k],P[k]];P.turno=1-P.turno};
const colPalla=i=>i?{col:RIVALI[P.ri].col}:og(S.uso.palla),vestiDue=()=>{const o=og(S.uso.pers);P.turno?sc.giocatore(RIVALI[P.ri].k):sc.giocatore(o.look,o.manc);sc.golf.mazza(sc.golf.mz,uso('mazze').col);sc.colora(colPalla(P.turno))};
function prossimoDue(){const r=P.r;if(P.fatto&&r.fatto){if(P.turno)scambia();P.rd=r.mid;return P.spar?fineSpareggio():chiudiBuca()}
 const cambia=P.fatto||!r.fatto&&(r.tiri<P.tiri||r.tiri===P.tiri&&P.turno!==P.b%2);if(cambia)scambia();vestiDue();sc.mettiPalla(P.pos.x,P.pos.y,P.c.alt(P.pos.x,P.pos.y));mira();if(cambia||!P.tiri)grido('Tocca a',nome(P.turno))}
function sceltaDue(){pan(`<h2>Due giocatori</h2><p>Stesso telefono, un colpo a testa in 3 buche. Mazze e palla uguali, senza abilità, bonus o carte.</p><div class="nomi"><label><img src="${FIG[og(S.uso.pers).look]}" alt=""><input maxlength="10" aria-label="Nome del primo giocatore" autocomplete="off"></label><label><img src="${FIG[RIVALI[S.riv].k]}" alt=""><input maxlength="10" aria-label="Nome del secondo giocatore" autocomplete="off"></label></div><div class="riga"><button class="cta" id="ok">Gioca</button><button class="cta g" id="no">Annulla</button></div>`);const I=[...document.querySelectorAll('.nomi input')];I.forEach((e,i)=>e.value=nome(i));$('#no').onclick=()=>$('#pannello').hidden=true;$('#ok').onclick=()=>{S.nomi=I.map((e,i)=>e.value.trim()||'Giocatore '+(i+1));salva();nuova(S.riv,PARTITA,null,true)}}
function iniziaBuca(res){const C=RV();P.c=campo(P.lista[P.b]);sc.rivale(P.ri==null||P.due?null:C.k);P.turno??=0;P.aiuto=P.ri==null?2:C.aiuto;const r=rng(P.sem+P.b*31);
 const w=C.vento*(.4+r()*.6),a=r()*6.283;P.w=[Math.cos(a)*w,Math.sin(a)*w];P.wv=w;
 P.bonus=P.spar||P.due?[]:posti(P.c,P.sem+P.b*17);if(!res){P.pos={x:0,y:0};P.colpi=0;P.presi=[];P.prima=null;P.r=null;P.turno=0;P.tiri=0;P.fatto=false}P.tiri??=0;P.r??={pos:{x:0,y:0},colpi:0,tiri:0,fatto:false,presi:[],prima:null};P.att={};
 sc.carica(P.c,P.bonus);P.bonus.forEach((b,i)=>P.presi.includes(i)&&sc.togliBonus(b));P.due?vestiDue():vesti();
 $('#menu').hidden=true;$('#pannello').hidden=true;$('#hud').hidden=false;$('#basso').hidden=true;$('#dist').textContent=$('#consiglio').textContent=$('#aiuto').textContent='';
 info();P.t=0;P.alto=false;fase=quieto||res?'x':'intro';sc.mettiPalla(P.pos.x,P.pos.y,P.c.alt(P.pos.x,P.pos.y));sc.altra();if(fase==='x')prossimo();else grido(P.spar?'Spareggio':'Buca '+P.c.h.n,P.spar?'Vince chi va più vicino':`Par ${P.c.h.par}, ${P.c.h.m} metri, hcp ${P.c.h.hcp}`)}
const conserva=()=>{if(P?.due||P?.ri==null)return;S.partita=!P.spar?{v:3,rug:P.rug,ri:P.ri,lista:P.lista,b:P.b,mio:P.mio,suo:P.suo,sem:P.sem,pos:P.pos,colpi:P.colpi,presi:P.presi,tiri:P.tiri,fatto:P.fatto,r:{pos:P.r.pos,colpi:P.r.colpi,tiri:P.r.tiri,fatto:P.r.fatto}}:null;salva()};
// a chi tocca: un colpo a testa; chi ha già imbucato aspetta l'altro
function prossimo(){if(!P||fase==='menu')return;if(P.due)return prossimoDue();const solo=P.ri==null,r=P.r;
 if(P.spar&&P.fatto&&r.fatto)return fineSpareggio();
 if(P.fatto&&(solo||r.fatto))return chiudiBuca();
 if(!solo&&!r.fatto&&(P.fatto||r.tiri<P.tiri))return turnoRivale();mira()}
function turnoRivale(){const c=P.c,r=P.r,C=RV();conserva();r.o=colpoRivale(c,r.pos,P.w,C.err);r.putt=r.o.mazza===8;r.da={...r.pos};r.terra={...r.pos};r.d=hyp(c.asta.x-r.pos.x,c.asta.y-r.pos.y);r.t=0;r.cut=true;r.s=null;r.acc=0;r.salta=false;r.k=-r.o.potenza*(r.putt?.75:2.5);
 fase='rivale';info();$('#basso').hidden=true;$('#forza').hidden=true;$('#consiglio').textContent=`Tocca a ${C.b}, colpo ${r.colpi+1}`;$('#aiuto').textContent='Tocca lo schermo per saltare';$('#dist').innerHTML=`<b>${r.d<20?r.d.toFixed(1):Math.round(r.d)} m</b> alla buca, ${SUP[c.sup(r.pos.x,r.pos.y)].nome.toLowerCase()}`;
 sc.mira();sc.punti.count=sc.guida.count=0;sc.colora({col:C.col});sc.riv.mazza(r.o.mazza,C.col);sc.piolo.visible=false;P.tiri&&!P.fatto?sc.altra(P.pos.x,P.pos.y,uso('palla').col):sc.altra();sc.mettiPalla(r.pos.x,r.pos.y,c.alt(r.pos.x,r.pos.y))}
function fineRivale(ev){const r=P.r,c=P.c,s=r.s,C=RV(),par=c.h.par;r.colpi++;r.tiri++;let att=900;fase='x';$('#aiuto').textContent=$('#consiglio').textContent='';
 if(P.spar){r.fatto=true;P.rd=ev==='buca'?0:ev==='ferma'?hyp(s.x-c.asta.x,s.y-c.asta.y):999;att=1300}
 else if(ev==='buca'){r.fatto=true;suona.tocco();grido(nomeColpi(r.colpi,par),`${C.b}, ${r.colpi} ${r.colpi===1?'colpo':'colpi'}`);att=1700}
 else if(ev==='acqua'||ev==='ob'){suona[ev==='acqua'?'acqua':'male']();r.colpi++;r.pos=ev==='acqua'?r.terra:r.da;grido(ev==='acqua'?'In acqua':'Fuori',C.b+', un colpo di penalità');att=1500}
 else r.pos={x:s.x,y:s.y};
 if(!P.spar&&!r.fatto&&r.colpi>=par+5){r.colpi=par+5;r.fatto=true}
 const d=hyp(r.pos.x-c.asta.x,r.pos.y-c.asta.y);if(ev==='ferma')$('#dist').innerHTML=`${C.b} è a <b>${d<20?d.toFixed(1):Math.round(d)} m</b>`;info();
 P.riposo=setTimeout(prossimo,r.salta?Math.min(att,r.fatto?1100:700):att)}
const nomeColpi=(n,par)=>n===1?'Hole in one':({[-3]:'Albatross',[-2]:'Eagle',[-1]:'Birdie',0:'Par',1:'Bogey',2:'Doppio bogey'})[n-par]||`+${n-par}`;
function mira(auto=true){const c=P.c,b=P.pos,A=c.asta;P.su=c.sup(b.x,b.y);P.d=hyp(A.x-b.x,A.y-b.y);P.st=stat();P.att={};P.lie=SUP[P.su].lie;if(abil('rimedio'))P.lie=1-(1-P.lie)/2;P.spinta=P.colpi===0&&P.rug?1.1:1;P.forza=null;P.ofs=0;P.ex=P.ey=0;
 P.putt=P.su==='green';
 if(P.putt){P.m=8;P.corsa=corsaMax(P.d);P.lin=linea(c,b);P.ang=P.lin.dritto;P.q=cl(P.lin.R/P.corsa,.03,1.05)}
 else{const max=MAZZE[0].c*P.st.pot*P.lie;P.B=bersaglio(c,b,max,abil('alberi'));P.ang=Math.atan2(P.B.x-b.x,P.B.y-b.y);const e=hyp(P.B.x-b.x,P.B.y-b.y);P.m=mazzaPer(e,P.st,P.lie);while(calcQ()>3&&P.m>0)P.m--}
 // se il bersaglio è il green si guarda dall'alto, altrimenti da dietro il giocatore
 P.cade=null;P.alGreen=!P.putt&&!!P.B.asta;P.alto=P.alGreen;$('#vista').classList.toggle('on',P.alto);sc.colora(P.due?colPalla(P.turno):uso('palla'));P.ri!=null&&P.r.tiri&&!P.r.fatto?sc.altra(P.r.pos.x,P.r.pos.y,P.due?colPalla(1-P.turno).col:RV().col):sc.altra();
 fase='mira';$('#basso').hidden=false;conserva();agg();
 if(!S.visto)$('#aiuto').textContent='Scorri di lato per mirare e indietro per caricare. Mira e forza ondeggiano: lascia al momento giusto.';
 else if(P.putt&&!S.vistoP)$('#aiuto').textContent='Porta la linea bianca sui punti gialli, poi tira indietro'+(P.aiuto?' fino alla tacca gialla.':'.')+' Lascia quando la mira è ferma sul punto giusto.'}
function calcQ(){const D=dosa(P.c,P.pos,P.B,opz(1,P.ang));P.q=D.p;return D.manca}
const forzaTot=()=>P.st.pot*(P.att.turbo?1.15:1)*P.spinta*(abil('drive')&&P.m<2?1.07:1)*(abil('grinta')&&P.colpi===0?1.1:1);
const opz=(p,ang=P.ang+P.ofs)=>({mazza:P.m,potenza:p,ang,su:P.ey,lato:P.ex,fantasma:abil('alberi'),presa:P.putt&&abil('putt')?.17:0,vedeVento:abil('calcolo'),st:{...P.st,pot:forzaTot()},lie:P.lie,corsa:P.corsa,mag:P.att.magnete,vento:P.att.calma?[0,0]:P.w});
function info(){const e=$('#info'),h=P.c.h;e.replaceChildren();const b=document.createElement('b');b.textContent=P.spar?'Spareggio':`Buca ${h.n}, par ${h.par}`;e.append(b,P.spar?(P.due?nome(P.turno)+', un colpo':'Un colpo a testa'):P.due?`${nome(P.turno)}, colpo ${P.colpi+(P.fatto?0:1)}`:`Colpo ${P.colpi+(P.fatto?0:1)}`+(P.ri==null?'':`. ${RV().b}: ${P.r.colpi}`))}
function agg(){info();const M=MAZZE[P.m],dh=P.c.alt(P.c.asta.x,P.c.asta.y)-P.c.alt(P.pos.x,P.pos.y);
 $('#dist').innerHTML=`<b>${P.d<20?P.d.toFixed(1):Math.round(P.d)} m</b> alla buca, ${SUP[P.su].nome.toLowerCase()}`;
 const w=P.att.calma?0:P.wv;$('#vento').innerHTML=`<svg viewBox="0 0 24 24" style="opacity:${w?1:.3}"><path d="M12 2 5 12h4v10h6V12h4z" fill="currentColor"/></svg><span><b>${(w*3.6).toFixed(0)}</b> km/h</span>`;
 $('#ferro div').innerHTML=`<img src="${fotoM(P.m)}" alt=""><b>${M.n}</b>${M.putt?'max '+Math.round(P.corsa)+' m':Math.round(M.c*forzaTot()*P.lie)+' m'}`;$('#ferro').classList.toggle('fisso',P.putt);$('#eff').style.visibility=P.putt?'hidden':'visible';
 $('#eff').style.cssText+=`;--x:${P.ex};--y:${P.ey}`;
 let t='';if(P.putt){const l=P.lin,cm=Math.round(Math.abs(l.scarto)*100),g=l.disl;t=P.aiuto<1?(cm<4?'Quasi dritto':`Pende: mira ${cm>25?'parecchio':'un po’'} a ${l.scarto>0?'destra':'sinistra'}`)+(Math.abs(g)<.03?'':g>0?', in salita':', in discesa'):(cm<4?'Mira dritto in buca':`Mira ${cm>99?(cm/100).toFixed(1)+' m':cm+' cm'} a ${l.scarto>0?'destra':'sinistra'}`)+(P.aiuto>1?`, forza ${Math.round(P.q*100)}%`:'')+(Math.abs(g)<.03?'':g>0?'. In salita':'. In discesa')}
 else if(P.spinta>1)t='Ruggito! Questo colpo va il 10% più lungo';else if(P.colpi===0)t=CADDIE[P.c.h.n-1];else if(P.lie<1)t=P.su==='bunker'?'Sei in bunker: la palla parte più corta':P.lie<1?`${SUP[P.su].nome}: perdi il ${Math.round((1-P.lie)*100)}% di distanza`:'';else if(Math.abs(dh)>3)t=`Il green è ${Math.round(Math.abs(dh))} metri più ${dh>0?'in alto':'in basso'}`;
 $('#consiglio').textContent=t;
 const n=P.due?0:Math.max(uso('sacca').tas,S.tasche.length);$('#tasche').innerHTML=Array.from({length:n},(_,i)=>{const k=S.tasche[i];return k?`<button data-i="${i}" class="${P.att[k]?'on':''}" style="background:${BONUS[k].col}" aria-label="${BONUS[k].n}">${simbolo(k)}</button>`:'<i></i>'}).join('')}
/* ---------- colpo ---------- */
function tira(p,err){S[P.putt?'vistoP':'visto']=1;const o=opz(p,P.ang+P.ofs+err);P.prima={pos:{...P.pos},colpi:P.colpi,tiri:P.tiri};P.tiri++;
 for(const k in P.att)if(P.att[k])S.tasche.splice(S.tasche.indexOf(k),1);
 P.s=lancia(P.c,P.pos,o);P.o=o;P.colpi++;P.terra={...P.pos};P.sw=0;P.dirp=null;if(P.alto){P.alto=false;P.sw=-.45;daDietro(P.pos,P.ang,1);sc.posa(P.pos,P.ang,true)}P.kb=P.k;fase='swing';P.acc=0;P.hit=0;$('#basso').hidden=true;$('#consiglio').textContent=$('#aiuto').textContent='';$('#forza').hidden=true;sc.mira();sc.punti.count=sc.guida.count=0}
function fine(ev){const s=P.s,c=P.c;
 if(P.spar){const d=ev==='buca'?0:ev==='ferma'?hyp(s.x-c.asta.x,s.y-c.asta.y):999;P.mid=d;P.fatto=true;fase='x';P.riposo=setTimeout(prossimo,1200);return}
 if(ev==='buca'){suona.buca();const d=P.colpi-c.h.par;P.rug=abil('ruggito')&&d<0;const n=nomeColpi(P.colpi,c.h.par);P.fatto=true;grido(n+(d<1?'!':''),P.colpi+(P.colpi===1?' colpo':' colpi'));fase='festa';P.t=0;P.riposo=setTimeout(prossimo,2300);return}
 if(ev==='acqua'||ev==='ob'){suona[ev==='acqua'?'acqua':'male']();P.colpi++;grido(ev==='acqua'?'In acqua':'Fuori','un colpo di penalità');P.pos=ev==='acqua'?P.terra:{...P.prima.pos}}
 else{P.pos={x:s.x,y:s.y};P.bonus.forEach((b,i)=>{if(!P.presi.includes(i)&&hyp(b.x-s.x,b.y-s.y)<=b.r){P.presi.push(i);sc.togliBonus(b);prendi(b.k)}})}
 fase='x';if(P.colpi>=c.h.par+5){P.rug=false;grido('Basta così','massimo dei colpi');P.colpi=c.h.par+5;P.fatto=true;P.riposo=setTimeout(prossimo,1800);return}
 P.riposo=setTimeout(prossimo,ev==='ferma'?650:1500)}
function prendi(k){suona.bonus();if(k==='carta'){const o=pesca(1)[0];S.carte[o.id]=(S.carte[o.id]||0)+1;grido('Carta!',o.n)}else if(S.tasche.length<uso('sacca').tas){S.tasche.push(k);grido(BONUS[k].n+'!',BONUS[k].d)}else grido('Sacca piena',BONUS[k].n+' non entra');salva()}
function tabella(n){const base=P.lista.length>9&&n>9?9:0,ix=Array.from({length:Math.min(9,P.lista.length-base)},(_,i)=>i+base),s=a=>a.slice(0,n).reduce((x,y)=>x+y,0),riga=(nome,f,tot,c='')=>`<span class="${c}">${nome}</span>${ix.map(i=>`<span class="${c}">${f(i)}</span>`).join('')}<span class="${c||'tot'}">${tot}</span>`;
 const segno=(v,i)=>i<n?`<i class="${v[i]<BUCHE[P.lista[i]].par?'sotto':v[i]>BUCHE[P.lista[i]].par?'sopra':''}">${v[i]}</i>`:'·';
 return`<div class="tab${P.due?' due':''}" style="--n:${ix.length}">${riga('Buca',i=>P.lista[i]+1,'Tot','h')}${riga('Par',i=>BUCHE[P.lista[i]].par,P.lista.slice(0,n).reduce((a,i)=>a+BUCHE[i].par,0),'h')}${riga(P.due?netto(nome(0)):'Tu',i=>segno(P.mio,i),s(P.mio))}${riga(P.due?netto(nome(1)):P.ri===1?'Lei':'Lui',i=>segno(P.suo,i),s(P.suo))}</div>`}
function chiudiBuca(){if(!P||fase==='menu')return;fase='x';const h=P.c.h;
 if(P.ri==null){const q=P.lista[0],pp=P.pers;pan(`<h2>Buca ${h.n} finita</h2><p>${P.colpi} colpi su un par ${h.par}. La prova non dà carte: per quelle serve battere un avversario.</p><div class="riga"><button class="cta" id="rig">Rigioca</button><button class="cta g" id="succ">Buca ${(q+1)%18+1}</button><button class="cta g" id="men">Menu</button></div>`);$('#rig').onclick=()=>nuova(null,[q],pp);$('#succ').onclick=()=>nuova(null,[(q+1)%18],pp);$('#men').onclick=()=>menu();return}
 P.mio.push(P.colpi);P.suo.push(P.r.colpi);const C=RV(),n=P.mio.length,s=a=>a.slice(0,n).reduce((x,y)=>x+y,0),ult=n===P.lista.length,a=s(P.mio),b=s(P.suo);
 if(!P.due)S.partita=ult?null:{v:3,rug:P.rug,ri:P.ri,lista:P.lista,b:P.b+1,mio:P.mio,suo:P.suo,sem:P.sem,pos:{x:0,y:0},colpi:0,presi:[]};salva();
 pan(`<h2>${a===b?'Pari':P.due?`${netto(nome(a<b?0:1))} avanti di ${Math.abs(a-b)}`:a<b?`Avanti di ${b-a}`:`Sotto di ${a-b}`}</h2><p>${P.due?`Buca ${h.n}: ${netto(nome(0))} ${P.colpi}, ${netto(nome(1))} ${P.suo[n-1]}.`:`${C.n} ha chiuso la ${h.n} in ${P.suo[n-1]}, tu in ${P.colpi}.`}</p>${tabella(n)}<button class="cta" id="avanti">${ult?(a===b?'Vai allo spareggio':'Risultato'):'Buca '+(P.lista[n]+1)}</button>`);
 $('#avanti').onclick=()=>{if(!ult){P.b++;iniziaBuca()}else if(a===b){P.spar=1;P.b=0;P.giro=P.lista;P.lista=[4];P.sem++;iniziaBuca()}else finePartita(a<b?1:-1)}}
function fineSpareggio(){if(P.mid>900&&P.rd>900){grido('Pari','si ripete');P.sem++;P.riposo=setTimeout(()=>iniziaBuca(),1500);return}finePartita(P.mid<P.rd?1:-1,P.mid)}
function finePartita(v,d){if(!P||fase==='menu')return;if(P.due){fase='x';const w=v>0?0:1,m=x=>x>900?'in penalità':x?x.toFixed(1)+' m':'in buca';suona.buca();pan(`<img class="fig" src="${FIG[w?RIVALI[P.ri].k:og(S.uso.pers).look]}" alt=""><h2>Vince ${netto(nome(w))}!</h2><p>${d==null?'':`Spareggio: ${netto(nome(0))} ${m(d)}, ${netto(nome(1))} ${m(P.rd)}.`}</p><div class="riga"><button class="cta" id="rig">Rivincita</button><button class="cta g" id="men">Menu</button></div>`);$('#rig').onclick=()=>nuova(P.ri,PARTITA,null,true);$('#men').onclick=()=>menu();return}const C=RV(),lista=P.giro||P.lista,ri=P.ri,q=d==null?'':[['La tua palla',d],[`quella di ${C.n}`,P.rd]].map(([a,m])=>m>900?a+' è in penalità':m?`${a} è a ${m.toFixed(1)} m`:a+' è in buca').join(', ')+'. ';fase='x';S.partita=null;salva();
 if(v>0){suona.buca();S.vinte++;salva();carte(q,lista.length>9?6:3)}else{suona.male();pan(`<img class="fig" src="${FIG[C.k]}" alt=""><h2>Vince ${C.n}</h2><p>${q}Le carte arrivano solo con la vittoria, ma i bonus in sacca restano tuoi.</p><div class="riga"><button class="cta" id="rig">Rivincita</button><button class="cta g" id="men">Menu</button></div>`);$('#rig').onclick=()=>nuova(ri,lista);$('#men').onclick=()=>menu()}}
/* ---------- carte ---------- */
function pesca(n){const f=val(uso('sacca'),'for')/100,o=[];while(o.length<n){const L=OGG.filter(x=>liv(x)<5&&!o.includes(x)&&!(x.base));if(!L.length)return o.length?o:[OGG[0]];
 // la sacca fortunata sposta peso verso le carte rare; quelle già iniziate escono più spesso
 const W=L.map(x=>({c:RAR.c.p*(1-.45*f),r:RAR.r.p*(1+.3*f),e:RAR.e.p*(1+f),l:RAR.l.p*(1+1.6*f)})[x.r]/L.filter(y=>y.r===x.r).length*((S.carte[x.id]||0)%3?1.8:1));o.push(L[estrai(W.map((w,i)=>[i,w]))])}return o}
function carte(pre='',giri=3){const prima=S.vinte===1,tipi=pesca(giri>3?4:3),conta={},m=[];for(let i=0;i<(giri>3?12:9);i++)m.push(tipi[i%tipi.length]);m.sort(()=>R()-.5);let n=0;const nuove=[];
 pan(`<h2>Hai vinto!</h2><p id="msg">${pre}${prima?'Prima vittoria: gira carte finché ne trovi 3 uguali.':`Gira ${giri} carte. Con 3 uguali l’oggetto è tuo.`}</p><div class="carte${giri>3?' q':''}">${m.map((_,i)=>`<button class="card" data-c="${i}" aria-label="Carta coperta ${i+1}"></button>`).join('')}</div><div id="dopo" hidden><button class="cta" id="men">Continua</button></div>`);
 const mostra=(e,o,x)=>{e.className='card su'+(x?' persa':'');e.style.setProperty('--r',RAR[o.r].col);e.innerHTML=figura(o)+`<small>${o.n}</small>${x?'':`<small>${giri>3?'':RAR[o.r].n+', '}${(S.carte[o.id]-1)%3+1} di 3</small>`}`;e.disabled=true};
 document.querySelectorAll('.card').forEach(e=>e.onclick=()=>{if(n<0||e.disabled)return;n++;const o=m[e.dataset.c],l=liv(o);conta[o.id]=(conta[o.id]||0)+1;S.carte[o.id]=(S.carte[o.id]||0)+1;salva();mostra(e,o);suona.carta();
  if(liv(o)>l){nuove.push(o);suona.bonus();if(liv(o)===1){S.uso[o.t]=o.id;salva()}}
  if(prima?conta[o.id]===3:n===giri){n=-1;$('#msg').textContent=nuove.length?nuove.map(o=>liv(o)===1?(o.t==='pers'?`${o.n} entra in squadra!`:`${o.n}: sbloccato e già in uso.`):`${o.n} sale al livello ${liv(o)}.`).join(' '):'Carte aggiunte alla raccolta: a 3 uguali sblocchi l’oggetto.';setTimeout(()=>{document.querySelectorAll('.card:not(.su)').forEach(c=>mostra(c,m[c.dataset.c],1));if($('#dopo'))$('#dopo').hidden=false},650)}});
 $('#men').onclick=()=>menu(nuove.length?(nuove.at(-1).t==='pers'?'pers':'sacca'):'gioca')}
function pan(h){$('#grido').className='';const p=$('#pannello');p.innerHTML=`<div class="box">${h}</div>`;p.hidden=false}
/* ---------- menu ---------- */
let tab='gioca',vista=null; // vista = giocatore mostrato nella scheda, anche se bloccato
function menu(t='gioca'){clearTimeout(P?.riposo);P=null;fase='menu';tab=['sacca','pers'].includes(t)?t:'gioca';vista=null;$('#hud').hidden=true;$('#pannello').hidden=true;$('#menu').hidden=false;const c=campo(4);if(sc.c!==c||sc.bonus.length)sc.carica(c,[]);sc.rivale(RIVALI[S.riv].k);sc.altra();sc.piolo.visible=false;sc.golf.mazza(0,uso('mazze').col);sc.ampio=2.6;sc.mira();sc.punti.count=sc.guida.count=0;vesti();sc.mettiPalla(0,0,c.alt(0,0));disegnaMenu()}
function mappa(cv){const g=cv.getContext('2d'),M=GEO[CAMPO.k].mappa,W=cv.width,Hh=cv.height,B=[1e9,1e9,-1e9,-1e9];for(const r of M.conf)for(let i=0;i<r[0].length;i+=2){const x=r[0][i],y=r[0][i+1];B[0]=Math.min(B[0],x);B[1]=Math.min(B[1],y);B[2]=Math.max(B[2],x);B[3]=Math.max(B[3],y)}
 const s=Math.min(W/(B[2]-B[0]+20),Hh/(B[3]-B[1]+20)),X=x=>W/2+(x-(B[0]+B[2])/2)*s,Y=y=>Hh/2-(y-(B[1]+B[3])/2)*s;
 for(const[k,c]of[['conf','#46a83a'],['forest','#2c7d3a'],['path','#d9cda6'],['fairway','#86d63f'],['tee','#5fc23c'],['green','#d8ff7a'],['bunker','#ffe7a6'],['water','#1fb4e6']]){g.fillStyle=c;for(const r of M[k]){g.beginPath();for(const q of r){for(let i=0;i<q.length;i+=2)g[i?'lineTo':'moveTo'](X(q[i]),Y(q[i+1]));g.closePath()}g.fill('evenodd')}}
 g.lineWidth=3;g.setLineDash([7,7]);g.strokeStyle='#fff';for(const L of M.buche){g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.stroke()}g.setLineDash([]);
 g.textAlign='center';g.textBaseline='middle';g.font='400 38px "Lilita One",sans-serif';const N=M.buche.map(L=>[X(L[0][0]),Y(L[0][1])]);for(let q=0;q<40;q++)for(const a of N)for(const b of N){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(a!==b&&d<56){const u=d?(a[0]-b[0])/d:1,v=d?(a[1]-b[1])/d:0;a[0]+=u*3;a[1]+=v*3;b[0]-=u*3;b[1]-=v*3}}
 N.forEach((p,i)=>{g.fillStyle='#2b1150';g.beginPath();g.arc(p[0],p[1],27,0,7);g.fill();g.fillStyle='#fff';g.fillText(i+1,p[0],p[1]+2)})}
function disegnaMenu(){$('#tab-gioca').className=tab==='gioca'?'on':'';$('#tab-sacca').className=tab==='sacca'?'on':'';$('#tab-pers').className=tab==='pers'?'on':'';$('#foglio').className=tab==='sacca'?'alto':'';$('#suono').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 5V4L8 9z" fill="currentColor"/><path d="${S.suono?'M16 8q4 4 0 8M19 5q6 7 0 14':'M16 9l6 6M22 9l-6 6'}" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;const C=$('#corpo');C.scrollTop=0;
 if(tab==='gioca'){C.innerHTML=(S.partita?`<button class="cta g" id="rip">Riprendi alla buca ${S.partita.lista[S.partita.b]+1} contro ${RIVALI[S.partita.ri].n}</button>`:'')+`<div class="scatole">${RIVALI.map((r,i)=>`<button class="scatola ${i===S.riv?'on':''}" data-r="${i}" style="--r:${r.col}" aria-pressed="${i===S.riv}"><em>${r.lv}</em><img src="${FIG[r.k]}" alt=""><strong>${r.n}</strong></button>`).join('')}</div><button class="cta" id="via">Sfida ${RIVALI[S.riv].n} in 3 buche</button><button class="cta g" id="due">Due giocatori, stesso telefono</button>
  <h2>${CAMPO.n}</h2><p class="sotto">${CAMPO.dove}. 18 buche, par 72, ${BUCHE.reduce((a,h)=>a+h.m,0).toLocaleString('it')} metri. Vittorie: ${S.vinte}.</p><canvas id="mp" width="1200" height="750"></canvas><h2>Prova una buca</h2><div class="buche">${BUCHE.map((h,i)=>`<button data-b="${i}"><b>${h.n}</b>Par ${h.par}<br>${h.m} m</button>`).join('')}</div><p class="note">Forme del campo © contributori <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> (ODbL), via Overture Maps. Rilievo da Terrain Tiles (AWS Open Data). Par, metri e hcp dal sito del circolo. Il micro-rilievo dei green è di fantasia. Gioco non affiliato al Golf Brianza.</p>`;
  mappa($('#mp'));document.fonts?.ready.then(()=>$('#mp')&&mappa($('#mp')));const su=()=>{const y=C.scrollTop;salva();disegnaMenu();C.scrollTop=y};
  C.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>{S.riv=+e.dataset.r;sc.rivale(RIVALI[S.riv].k);suona.carta();su()});C.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>nuova(null,[+e.dataset.b]));
  $('#due').onclick=sceltaDue;$('#via').onclick=()=>nuova(S.riv,PARTITA);if(S.partita)$('#rip').onclick=()=>{P={...S.partita};iniziaBuca(1)}}
 else if(tab==='pers'){const L=OGG.filter(o=>o.t==='pers'),o=vista?og(vista):uso('pers'),l=liv(o),q=(S.carte[o.id]||0),on=S.uso.pers===o.id;vesti(o);
  C.innerHTML=`<div class="scheda" style="--r:${RAR[o.r].col}"><div class="testo"><em>${RAR[o.r].n}${l?', livello '+l:''}</em><h2>${o.n}</h2><p>${o.an?`<b>${o.an}.</b> `:''}${o.d}</p></div><div class="barre">${['pot','pre','eff','ven'].map(k=>`<span class="bar">${STAT[k]}<i style="--w:${val(o,k)}%"></i></span>`).join('')}</div><div class="riga">${l?`<button class="cta" id="usa" ${on?'disabled':''}>${on?'In campo':'Gioca con lui'}</button>`:`<button class="cta g" id="prova">Provalo su una buca</button>`}<span class="pip">${o.base?'':l>=5?'Livello massimo':[0,1,2].map(i=>`<u class="${i<q%3?'s':''}"></u>`).join('')+` ${q%3} di 3 carte`}</span></div></div>
  <div class="scatole">${L.map(x=>`<button class="scatola ${x.id===o.id?'on':''} ${liv(x)?'':'chiusa'}" data-p="${x.id}" style="--r:${RAR[x.r].col}" aria-pressed="${x.id===o.id}"><em>${RAR[x.r].n}</em>${figura(x)}<strong>${x.n}</strong></button>`).join('')}</div><p class="note">Caricature affettuose di campioni celebri, senza alcuna affiliazione. Si sbloccano con 3 carte uguali vinte nelle sfide.</p>`;
  C.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{vista=e.dataset.p;suona.carta();disegnaMenu()});if(o.look==='regina'&&$('#usa')&&!on)$('#usa').textContent='Gioca con lei';
  if($('#usa'))$('#usa').onclick=()=>{S.uso.pers=o.id;salva();suona.bonus();disegnaMenu()};if($('#prova'))$('#prova').onclick=()=>nuova(null,[o.ab==='alberi'?12:o.ab==='putt'?2:0],o.id)}
 else C.innerHTML=[['palla','Palle'],['mazze','Mazze'],['sacca','Sacche']].map(([t,n])=>`<h2>${n}</h2><div class="og">${OGG.filter(o=>o.t===t).map(o=>{const l=liv(o),q=S.carte[o.id]||0;return`<button class="it ${l?'':'no'} ${S.uso[t]===o.id?'uso':''}" data-o="${o.id}" style="--r:${RAR[o.r].col}"><div><em>${RAR[o.r].n}${l?', liv. '+l:''}</em>${o.t==='mazze'?figura(o):icona(o)}</div><section><strong>${o.n}</strong>${Object.keys(STAT).filter(k=>k in o).map(k=>`<span class="bar">${STAT[k]}<i style="--w:${k==='tas'?o.tas*25:val(o,k)}%"></i></span>`).join('')}<span class="pip">${o.base?'In dotazione':l>=5?'Livello massimo':[0,1,2].map(i=>`<u class="${i<q%3?'s':''}"></u>`).join('')+(S.uso[t]===o.id?' In uso':l?' Tocca per usare':'')}</span></section></button>`}).join('')}</div>`).join('')}
$('#corpo').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=og(b.dataset.o);if(!liv(o))return suona.male();S.uso[o.t]=o.id;salva();suona.carta();vesti();const y=$('#corpo').scrollTop;disegnaMenu();$('#corpo').scrollTop=y});
$('#tab-gioca').onclick=()=>{tab='gioca';vesti();disegnaMenu()};$('#tab-sacca').onclick=()=>{tab='sacca';vesti();disegnaMenu()};$('#tab-pers').onclick=()=>{tab='pers';vista=null;disegnaMenu()};$('#suono').onclick=()=>{S.suono=!S.suono;salva();disegnaMenu()};$('#esci').onclick=()=>menu();
$('#vista').onclick=()=>{if(fase==='mira'){P.alto=!P.alto;$('#vista').classList.toggle('on',P.alto)}};
$('#piu').onclick=()=>{if(fase==='mira'&&P.m>0){P.m--;calcQ();agg()}};$('#meno').onclick=()=>{if(fase==='mira'&&P.m<7){P.m++;calcQ();agg()}};
$('#tasche').onclick=e=>{const b=e.target.closest('button');if(!b||fase!=='mira')return;const k=S.tasche[b.dataset.i];if(k==='rifai'){if(!P.prima)return grido('Mulligan','serve dopo un colpo');S.tasche.splice(b.dataset.i,1);P.pos=P.prima.pos;P.colpi=P.prima.colpi;P.tiri=P.prima.tiri;P.prima=null;suona.bonus();mira();sc.mettiPalla(P.pos.x,P.pos.y,P.c.alt(P.pos.x,P.pos.y));return}
 P.att[k]=!P.att[k];suona.carta();if(!P.putt)calcQ();agg();if(P.att[k])$('#aiuto').textContent=BONUS[k].n+': '+BONUS[k].d.toLowerCase()};
/* effetto */
$('#eff').onclick=()=>{if(fase!=='mira')return;pan(`<h2>Effetto</h2><p id="et"></p><div class="gp" id="gp"></div><div class="riga"><button class="chip" data-e="0,-1">Backspin</button><button class="chip" data-e="0,1">Topspin</button><button class="chip" data-e="-1,0">Draw</button><button class="chip" data-e="1,0">Fade</button><button class="chip" data-e="0,0">Azzera</button></div><p></p><button class="cta" id="ok">Fatto</button>`);const g=$('#gp');
 const set=(x,y)=>{const n=Math.max(1,hyp(x,y));P.ex=Math.abs(x/n)<.12?0:x/n;P.ey=Math.abs(y/n)<.12?0:y/n;g.style.setProperty('--x',P.ex);g.style.setProperty('--y',P.ey);$('#et').textContent=[P.ey<0?'Torna indietro dopo il rimbalzo':P.ey>0?'Corre in avanti dopo il rimbalzo':'',P.ex<0?'curva a sinistra in volo':P.ex>0?'curva a destra in volo':''].filter(Boolean).join(', ')||'Sposta il punto rosa: colpo dritto e pulito'};set(P.ex,P.ey);
 const mv=e=>{const r=g.getBoundingClientRect();set((e.clientX-r.left-r.width/2)/(r.width*.38),-(e.clientY-r.top-r.height/2)/(r.height*.38))};g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);mv(e)};g.onpointermove=e=>{if(e.buttons)mv(e)};document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>set(...b.dataset.e.split(',').map(Number)));$('#ok').onclick=()=>{$('#pannello').hidden=true;calcQ();agg()}};
/* ---------- il gesto: indietro = forza, di lato = mira ---------- */
cv.addEventListener('pointerdown',e=>{if(fase==='intro'){P.t=99;return}if(fase==='rivale'){P.r.salta=true;return}if(fase!=='mira'||ogg)return;try{cv.setPointerCapture(e.pointerId)}catch{}ogg={id:e.pointerId,x:e.clientX,y:e.clientY,a:P.ang,m:null}});
cv.addEventListener('pointermove',e=>{if(!ogg||e.pointerId!==ogg.id||fase!=='mira')return;const dx=e.clientX-ogg.x,dy=e.clientY-ogg.y;if(!ogg.m&&hyp(dx,dy)>9)ogg.m=dy>Math.abs(dx)*.8?'forza':'lato';
 if(ogg.m==='lato')P.ang=ogg.a+dx*(P.putt?.0011:P.alto?(P.alGreen&&P.mpx?P.mpx/P.d:.004):.0024);
 if(ogg.m==='forza'){P.forza=cl((dy-9)/Math.min(250,innerHeight*.3),0,1.1);P.ofs=-dx*(P.putt?.0003:.0007)}});
const su=e=>{if(!ogg||e.pointerId!==ogg.id)return;const m=ogg.m;ogg=null;if(fase!=='mira')return;if(m==='forza'&&e.type==='pointerup'&&P.forza>.035)tira(Math.min(1.12,P.forza*(1+(P.osf||0))),P.osc||0);else{P.forza=null;P.ofs=0;$('#forza').hidden=true}};cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
/* ---------- ciclo ---------- */
let ult=performance.now(),tt=0;
const daDietro=(b,ang,k,l=sc.manc?-1:1)=>{const X=Math.sin(ang),Y=Math.cos(ang),z=P.c.alt(b.x,b.y);sc.punta([b.x-X*5-Y*.32*l,b.y-Y*5+X*.32*l,z+2.3],[b.x+X*16-Y*.1*l,b.y+Y*16+X*.1*l,z-3],k)};
// posizione tra un passo di fisica e l'altro: senza, la palla che rotola lenta va a scatti
const posaMossa=(s,acc,volo)=>{const f=s.m==='stop'?0:cl(acc,0,DT),x=s.x+s.vx*f,y=s.y+s.vy*f;sc.rotola=s.m!=='air';sc.mettiPalla(x,y,s.m==='air'?s.z+s.vz*f:P.c.alt(x,y),volo)};
// putt: la camera accompagna la palla da dietro, bassa, tenendo la buca nell'inquadratura
const seguiPutt=(s,k)=>{const A=P.c.asta,d=hyp(A.x-s.x,A.y-s.y),z=P.c.alt(s.x,s.y);if(d>.9||!P.dirp)P.dirp=[(A.x-s.x)/(d||1),(A.y-s.y)/(d||1)];const[X,Y]=P.dirp,D=2+Math.min(d,12)*.13,f=Math.min(d,6)*.4;sc.punta([s.x-X*D,s.y-Y*D,z+1+Math.min(d,12)*.09],[s.x+X*f,s.y+Y*f,z],k);for(const g of[sc.golf.g,sc.riv?.g])if(g?.visible)g.visible=hyp(g.position.x-sc.eye.x,g.position.z-sc.eye.z)>2.1};
const insegui=(s,ang,k)=>{const v=hyp(s.vx,s.vy),X=Math.sin(ang),Y=Math.cos(ang),D=s.m==='air'&&v>6?15:9;sc.punta([s.x-X*D,s.y-Y*D,Math.max(s.z,P.c.alt(s.x,s.y))+(D>10?5:4.2)],[s.x+X*4,s.y+Y*4,s.z],k)};
function cicloRivale(dt,k){const r=P.r,c=P.c,o=r.o,b=r.da;r.t+=dt;sc.golf.g.visible=false;
 if(!r.s){const T=r.putt?1.1:1.3,u=r.t-T;if(r.putt){const X=Math.sin(o.ang),Y=Math.cos(o.ang),D=2.4+r.d*.2,z=c.alt(b.x,b.y);sc.punta([b.x-X*D,b.y-Y*D,z+1.3+r.d*.13],[b.x+X*r.d*.55,b.y+Y*r.d*.55,z-.1],r.cut?1:k)}else daDietro(b,o.ang,r.cut?1:k,1);r.cut=false;
  sc.mettiPalla(b.x,b.y,c.alt(b.x,b.y));sc.posa(b,o.ang,true,undefined,sc.riv,false);sc.riv.testa.rotation.y=0;sc.riv.posa(u<0?r.k*cl((r.t-.55)/(T-.55),0,1):r.k*(1-(u/.13)**2));
  if(u>=.13||r.salta){suona.colpo(o.potenza);r.s=lancia(c,b,o);r.t=0}return}
 const s=r.s;let F,n=0;r.acc+=dt*(r.putt?1.3:2.3);while(!F&&(r.salta?n++<20000:r.acc>=DT)){r.acc-=DT;const ev=passo(c,s);if(!r.salta){if(ev==='rimbalzo')suona.tocco();if(ev==='albero')suona.albero()}if(s.sup&&!['water','ob'].includes(s.sup))r.terra={x:s.x,y:s.y};if(s.m==='stop')F=ev||'ferma'}
 sc.riv.posa(-r.k*Math.min(1,.4+r.t*3));posaMossa(s,r.acc,!r.salta);
 if(r.salta)insegui(s,o.ang,1);else if(r.putt)seguiPutt(s,k*.45);else if(r.t>.35)insegui(s,o.ang,k*.8);
 if(F){if(F==='acqua'||F==='buca')sc.ombra.scale.setScalar(.001);if(F==='buca')sc.palla.scale.setScalar(.001);P.dirp=null;fineRivale(F)}}
function ciclo(t){requestAnimationFrame(ciclo);sc.fronte.intensity=fase==='menu'?1.5:.35;const dt=Math.min(.05,(t-ult)/1000);ult=t;tt+=dt;const k=1-Math.exp(-dt*5);
 if(fase==='menu'){const c=sc.c,z=c.alt(0,0),w=sc.cam.aspect>.8,a=quieto?0:Math.sin(tt*.25)*.35,s=tab==='sacca',g=tab==='pers';sc.mettiPalla(1.6,.2,c.alt(1.6,.2));sc.posa({x:g?0:-.62,y:0},g?1.57+Math.sin(tt*.5)*.45:1.25,true,0);sc.golf.posa(Math.sin(tt*1.6)*.12-.1);sc.golf.testa.rotation.y=Math.sin(tt*.6)*.2;sc.posaRiv(.62,.15,Math.PI+.25,!g);sc.punta([a-(w?.75:0),-4.7,z+1.5],[a*.2-(w?.75:0),2,z+(s?-1.75:w?-.95:-.72)],1);sc.disegna(dt);return}
 if(!P)return;const c=P.c,A=c.asta;
 if(fase==='intro'){P.t+=dt/3.4;const L=c.h.line,u=cl(1-P.t,0,1),q=u*(L.length-1),i=Math.min(L.length-2,q|0),f=q-i,x=L[i][0]+(L[i+1][0]-L[i][0])*f,y=L[i][1]+(L[i+1][1]-L[i][1])*f;sc.posa(P.pos,0,true);sc.posaRiv(0,0,0,false);sc.punta([x,y-34-22*u,c.alt(x,y)+15+12*u],[x,y+14,c.alt(x,y)],P.t<.03?1:k);if(P.t>=1)prossimo()}
 if(fase==='rivale')cicloRivale(dt,k);
 if(fase==='mira'){const b=P.pos,z=c.alt(b.x,b.y),pre=P.st.pre,p=P.forza;
  // sopra il 100% la mira oscilla: le mazze precise tremano meno
  const T0=tremore(P.putt,p||0,pre,uso('pers').ab);P.osc=p==null?0:Math.sin(tt*3.3)*T0.ang;P.osf=p==null?0:Math.sin(tt*2.3+1)*T0.forza;const ang=P.ang+P.ofs+P.osc,s=Math.sin(ang),co=Math.cos(ang),vis=p==null?(P.putt&&P.aiuto<1?Math.min(1,P.d/P.corsa):P.q):p*(1+P.osf);
  if(P.alGreen&&P.alto&&P.d>45){ // green dall'alto: si inquadra la bandiera e il punto dove si sta mirando
   const X=Math.sin(P.ang),Y=Math.cos(P.ang),L=P.cade||[A.x,A.y],vx=L[0]-A.x,vy=L[1]-A.y,q=hyp(vx,vy),f=Math.min(1,90/(q||1)),mx=A.x+vx*f/2,my=A.y+vy*f/2,H=Math.max(30,q*f*.5/.52+9,(q*f*.5+9)/sc.cam.aspect*.8),g=c.alt(A.x,A.y);P.mpx=2*H/innerHeight;sc.punta([mx,my-.01,g+H/Math.tan(sc.cam.fov*Math.PI/360)],[mx,my,g],k,[(A.x-b.x)/P.d,(A.y-b.y)/P.d,0])}
  else if(P.alto){P.mpx=0;const mx=(b.x+A.x)/2,my=(b.y+A.y)/2,D=Math.max(P.d,14),h=(P.putt?D*.62:D*.85+3)/Math.tan(sc.cam.fov*Math.PI/360)*1.12+4,ux=(A.x-b.x)/P.d,uy=(A.y-b.y)/P.d;sc.punta([mx,my-.01,h],[mx,my,0],k,[ux,uy,0])}
  else if(P.putt){const a=P.lin.dritto+(P.ang-P.lin.dritto)*.4,X=Math.sin(a),Y=Math.cos(a),D=2.1+P.d*.2;sc.punta([b.x-X*D,b.y-Y*D,z+1.15+P.d*.13],[b.x+X*P.d*.55,b.y+Y*P.d*.55,z-.1],k)}
  else daDietro(b,P.ang,k);
  P.k=-(p||0)*(P.putt?.75:2.5);sc.golf.mazza(P.m,uso('mazze').col);sc.golf.posa(P.k);sc.ampio=P.putt?cl(P.d*.55+1.4,2.6,9):2.6;sc.posa(b,ang,!P.alto);sc.posaRiv(0,0,0,false);P.tee=P.colpi===0&&P.m<3?.07:0;sc.mettiPalla(b.x,b.y,z+P.tee);sc.piolo.visible=!!P.tee&&!P.alto;sc.piolo.position.set(b.x,z,-b.y);sc.fr.visible=P.putt;sc.bandierina(P.alto?Math.atan2(A.x-b.x,A.y-b.y):null,P.d>45&&P.alGreen?1:cl(P.d/45,.45,5));
  if(P.putt){const l=vis*P.corsa,n=Math.min(40,Math.ceil(l/.35)+1);sc.linea(sc.punti,Array.from({length:n},(_,i)=>[b.x+s*l*(i+1)/n,b.y+co*l*(i+1)/n]),.018);const g=P.lin.path.slice(0,Math.ceil(P.lin.path.length*[.3,.6,1][P.aiuto])),st=Math.max(1,Math.ceil(g.length/45));sc.linea(sc.guida,g.filter((_,i)=>i%st===0),.026,.07);sc.mira()}
  else{const T=traiettoria(c,b,opz(vis,ang)),e=T.at(-1),cd=p==null&&(P.cade=e),st=Math.max(1,Math.ceil(T.length/44));sc.linea(sc.punti,T.filter((_,i)=>i%st===0&&i),.03);sc.mira(e[0],e[1],e[2],3.2);sc.guida.count=0}
  const F=$('#forza');F.hidden=p==null;if(p!=null){F.style.setProperty('--p',Math.min(1,vis/1.1)*100+'%');F.style.setProperty('--q',P.aiuto<1?'-900%':P.q/1.1*100+'%');F.children[1].textContent=Math.round(vis*100)+'%'}
  // la freccia del vento ruota rispetto a dove guardi
  const v=$('#vento svg');if(v)v.style.transform=`rotate(${Math.atan2(P.w[0],P.w[1])-(P.alto?Math.atan2(A.x-b.x,A.y-b.y):P.ang)}rad)`}
 if(fase==='swing'){P.sw+=dt;const d=P.putt?.16:.13,u=Math.max(0,P.sw/d);if(P.sw<0)daDietro(P.pos,P.ang,1);sc.mettiPalla(P.pos.x,P.pos.y,c.alt(P.pos.x,P.pos.y)+(P.tee||0));sc.golf.posa(u<1?P.kb*(1-u*u):-P.kb*Math.min(1,(u-1)*.8));if(u>=1){suona.colpo(P.o.potenza);if(P.o.potenza>.97&&P.o.potenza<=1.01&&!P.putt)grido('Pop!','colpo pieno');fase='volo';P.tv=0}}
 if(fase==='volo'){const s=P.s;P.tv+=dt;const vel=P.putt?1.15:quieto?2.4:1.55;P.acc+=dt*vel;let ev,F;while(P.acc>=DT&&!F){P.acc-=DT;ev=passo(c,s);if(ev==='rimbalzo')suona.tocco();if(ev==='albero')suona.albero();if(s.sup&&!['water','ob'].includes(s.sup))P.terra={x:s.x,y:s.y};if(s.m==='stop')F=ev}
  sc.golf.posa(-P.kb*Math.min(1,.4+P.tv*3));posaMossa(s,P.acc,true);
  if(P.putt)seguiPutt(s,k*.45)
  else if(P.tv>.35)insegui(s,P.o.ang,k*.75);
  if(F){if(F==='acqua')sc.ombra.scale.setScalar(.001);if(F==='buca'){fase='cade';P.t=0;suona.tocco()}else fine(F)}}
 if(fase==='cade'){P.t+=dt/.38;sc.cade(Math.min(1,P.t));if(P.t>=1){P.r&&(P.dirp=null);fine('buca')}}
 if(fase==='festa'){P.t+=dt;const a=P.t*.7+P.o.ang;sc.fr.visible=false;sc.palla.scale.setScalar(.001);sc.scia.count=0;const th=a+3;sc.punta([A.x+Math.sin(th)*5,A.y+Math.cos(th)*5,c.alt(A.x,A.y)+1.7],[A.x-.2,A.y,c.alt(A.x,A.y)+.75],k);sc.posa({x:A.x-Math.cos(th)*.66-Math.sin(th)*.5,y:A.y+Math.sin(th)*.66-Math.cos(th)*.5},th-1.9,true,0);sc.golf.g.position.y+=Math.abs(Math.sin(P.t*7))*.35;sc.golf.posa(-2.6)}
 if(fase!=='mira'){sc.fr.visible=false;sc.bandierina()}sc.disegna(dt)}
menu();requestAnimationFrame(ciclo);
document.addEventListener('visibilitychange',()=>{ult=performance.now()});
window.__pop={get P(){return P},get fase(){return fase},S,sc,mira,prossimo,carte,nuova}; // per i test
