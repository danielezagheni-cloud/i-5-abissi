// Interfaccia: HUD, borsa, abilità, mercante, menu.
import {CANE,caneSt,CLASSES,SKILLS,ATTR,SLOTS,RAR,AFFIX,POWERS,rc,PERG,reveal,affText,score,xpNeed,local,FLOORS,LAST,BIOMES} from './data.js';
import {IC,slotIcon} from './icons.js';
import {sfx} from './audio.js';
import {SETS,SB,setCount} from './sets.js';
export const $=q=>document.querySelector(q);
export const fmt=n=>Math.round(n).toLocaleString('it-IT');
let G,sel=null,tab='borsa',assign=-1;
export function initUI(g){G=g;$('#bBag').innerHTML=IC.borsa;$('#bPause').innerHTML=IC.pausa;$('#pot').innerHTML=IC.pozione+'<u></u><em></em>';
  $('#bBag').onclick=()=>openBag();$('#bPause').onclick=()=>pauseMenu();$('#bMap').onclick=()=>openMap();
  $('#panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;sfx('click');ACT[b.dataset.a]?.(b.dataset.v,b)})}
export function toast(t,c){const p=document.createElement('p');p.textContent=t;if(c)p.style.color=c;const b=$('#toasts');b.append(p);while(b.children.length>5)b.firstChild.remove();setTimeout(()=>p.remove(),3400)}
export function banner(t,s=''){const b=$('#banner');b.className='';b.textContent=t;const m=document.createElement('small');m.textContent=s;b.append(m);void b.offsetWidth;b.className='go'}
export function setupHud(){const S=G.S;resetHud();$('#atk').innerHTML=slotIcon('arma',S.cls);S.slots.forEach((n,i)=>{const k=CLASSES[S.cls].skills[n];$('#s'+i).innerHTML=IC[k]+'<u></u><em></em>';$('#s'+i).setAttribute('aria-label',SKILLS[k].name)})}
const cache={};function set(k,v,f){if(cache[k]!==v){cache[k]=v;f(v)}}
export function hud(){
  const S=G.S,D=G.D,h=G.hero;if(!S||!h)return;
  const r=Math.round(h.hp/D.hp*200)/200;set('hp',r,v=>$('.hp i').style.transform=`scaleY(${Math.max(0,v)})`);set('hpt',Math.max(0,Math.ceil(h.hp)),v=>$('.hp span').textContent=v);
  set('mp',Math.round(h.res),v=>{$('.mp i').style.transform=`scaleY(${v/100})`;$('.mp span').textContent=v});
  set('hurt',r<.3?(.75-r*1.6).toFixed(2):'0',v=>$('#hurt').style.opacity=v);
  set('xp',Math.round(S.xp/xpNeed(S.lvl)*100),v=>$('#xp i').style.transform=`scaleX(${v/100})`);set('lv',S.lvl,v=>$('#lv').textContent='Livello '+v);
  set('gold',S.gold,v=>$('#gold').textContent=fmt(v)+' oro');set('fn',G.L.biome.name+S.floor,()=>$('#fname').textContent=G.sec?`${G.sec.name}, Lv ${G.sec.lvl}`:`${G.L.biome.name}, piano ${local(S.floor)} di ${FLOORS}`);
  S.slots.forEach((n,i)=>{const s=SKILLS[CLASSES[S.cls].skills[n]],lock=S.lvl<s.lvl,c=h.cd[n],b='#s'+i;
    set('l'+i,lock,v=>$(b).classList.toggle('lock',v));set('n'+i,!lock&&h.res<s.cost,v=>$(b).classList.toggle('nores',v));
    set('c'+i,c>0?Math.round(c/(s.cd*D.cdr)*40)/40:0,v=>$(b+' u').style.transform=`scaleY(${v})`);set('t'+i,lock?'Lv '+s.lvl:c>0?Math.ceil(c):'',v=>$(b+' em').textContent=v)});
  set('pt',S.pot,v=>$('#pot em').textContent=v);set('pc',Math.round(h.potCd/6*30)/30,v=>$('#pot u').style.transform=`scaleY(${v})`);
  set('buf',h.buffs.map(b=>`${b.n} ${Math.ceil(b.t)}s`).join('\n'),v=>{$('#buffs').textContent=v;$('#buffs').style.whiteSpace='pre'});
  set('new',S.pts>0||S.sp>0||!!G.newLoot,v=>$('#bBag').classList.toggle('new',v));
  const lv=G.things.filter(t=>t.k==='leva'),lo=lv.filter(t=>t.on).length;set('goal',!lv.length?'':lo<2?`Leve sbloccate: ${lo} su 2`:'Portale aperto',v=>{$('#goal').textContent=v;$('#goal').className=lo===2?'ok':''});
  const bo=G.oro||G.boss;set('oro',!!G.oro,v=>$('#boss').classList.toggle('oro',v));set('bs',!!(bo&&bo.awake&&bo.hp>0),v=>$('#boss').hidden=!v);if(bo){set('bn',bo.left?`${bo.name}, ${Math.ceil(bo.left)} s`:bo.name,v=>$('#boss b').textContent=v);set('bh',Math.max(0,Math.round(bo.hp/bo.max*200)/2),v=>$('#boss i').style.width=v+'%')}
  set('act',G.near?G.near.label:'',v=>{$('#act').hidden=!v;$('#act').textContent=v})}
export const resetHud=()=>{for(const k in cache)delete cache[k]};

function show(html,cls=''){const p=$('#panel');p.className=cls;p.innerHTML=html;p.hidden=false;G.paused=true;G.releaseInput()}
export function close(){$('#panel').hidden=true;$('#panel').innerHTML='';G.paused=false;G.screen=null;if(G.S)G.save()}
const X=`<button class="x" data-a="close" aria-label="Chiudi">${IC.x}</button>`;
const pc=v=>'+'+Math.round((v-1)*100)+'%';
const setCard=it=>{const T=SETS[it.set],n=setCount(G.S.eq)[it.set]||0,L=(k,t)=>`<p class="${n>=k?'good':'d'}">${k} pezzi: ${t}</p>`;return`<p style="color:${T.c};margin-top:8px">${T.n}: ${n} pezzi indossati su 7</p>${L(2,`${pc(SB.hp2)} vita, ${pc(SB.arm2)} armatura`)}${L(4,POWERS[T.pow])}${L(7,`${pc(SB.dm7)} danni, ${pc(SB.hp7)} vita, ${pc(SB.arm7)} armatura, tutti i poteri leggendari. ${T.d7}`)}`};
const cell=(it,attr='')=>it?.mis?`<button class="sl mis ${sel===it.id?'sel':''}" data-a="sel" data-v="${it.id}" aria-label="${it.name}">${IC.mistero}</button>`:it?`<button class="sl q${it.q} ${sel===it.id?'sel':''} ${!Object.values(G.S.eq).includes(it)&&score(it,G.S.cls)>score(G.S.eq[it.slot],G.S.cls)*1.03?'up':''}" data-a="sel" data-v="${it.id}" aria-label="${it.name}">${slotIcon(it.slot,G.S.cls)}</button>`:`<div class="sl">${attr}</div>`;
function card(){const S=G.S,it=S.bag.find(i=>i.id===sel)||Object.values(S.eq).find(i=>i&&i.id===sel);
  if(!it)return'<p class="d">Tocca un oggetto per vederne i dettagli. La freccia verde indica un oggetto migliore di quello indossato.</p>';
  if(it.mis)return`<h3 style="color:${rc(it)}">${it.name}</h3><p class="d">Da identificare, ${SLOTS[it.slot].toLowerCase()}</p><p>Dentro c'è un oggetto leggendario o epico. ${G.shop?'':'Portalo da Orsolo, all\'inizio di ogni piano: può svelarlo con una pergamena.'}</p>${G.shop?`<p class="d">Pergamene: ${S.perg}</p><div class="row" style="margin-top:8px">${S.perg?'<button class="btn" data-a="ident">Identifica (1 pergamena)</button>':`<button class="btn" data-a="buyident" ${S.gold>=PERG?'':'disabled'}>Pergamena e identifica (${fmt(PERG)})</button>`}<button class="btn alt" data-a="sell">Vendi (${it.val})</button></div>`:''}`;
  const eq=S.eq[it.slot],worn=eq===it,ds=G.derive({...S,eq:{...S.eq,[it.slot]:it}}),d=G.D,cmp=(n,a,b)=>Math.round(a)===Math.round(b)?'':`<p class="${a>b?'good':'bad'}">${a>b?'+':'−'}${fmt(Math.abs(a-b))} ${n}</p>`;
  return`<h3 style="color:${rc(it)}">${it.name}</h3><p class="d">${RAR[it.q].n}, ${SLOTS[it.slot].toLowerCase()} di livello ${it.ilvl}</p>
  ${it.min?`<p>${it.min}–${it.max} danni</p>`:''}${it.arm?`<p>${it.arm} armatura</p>`:''}${Object.entries(it.aff).map(([k,v])=>`<p>${affText(k,v)}</p>`).join('')}${it.pow?`<p class="pw">${POWERS[it.pow]}</p>`:''}
  ${worn?'<p class="d">Indossato</p>':`<p class="d" style="margin-top:8px">Se lo indossi:</p>${cmp('danni al secondo',ds.dps,d.dps)}${cmp('vita',ds.hp,d.hp)}${cmp('armatura',ds.armor,d.armor)}
  <div class="row" style="margin-top:8px"><button class="btn" data-a="equip">Indossa</button><button class="btn alt" data-a="sell">Vendi (${G.shop?it.val:Math.ceil(it.val*.4)})</button></div>`}${it.set?setCard(it):''}`}
export function openBag(t){if(G.dead||!G.S||G.screen==='menu')return;if(t)assign=-1;tab=t||tab;G.screen='bag';G.newLoot=false;const S=G.S,D=G.D,C=CLASSES[S.cls];
  const tabs=[['borsa','Borsa'],['eroe','Eroe'],['abilita','Abilità']].map(([k,n])=>`<button class="tab ${tab===k?'on':''}" data-a="tab" data-v="${k}">${n}${k==='eroe'&&S.pts?` (${S.pts})`:''}${k==='abilita'&&S.sp?` (${S.sp})`:''}</button>`).join('');
  let b='';
  if(tab==='borsa'){const q=k=>cell(S.eq[k],`<span style="opacity:.55">${slotIcon(k,S.cls)}</span>`),pv=S.bag.find(i=>i.id===sel&&!i.mis),P=pv?G.derive({...S,eq:{...S.eq,[pv.slot]:pv}}):D,df=(n,a,b,u='')=>`<span>${n}</span><b>${fmt(a)}${u}${Math.round(a)===Math.round(b)?'':` <span class="${b>a?'up':'dn'}">→ ${fmt(b)}${u}</span>`}</b>`;
    const low=S.bag.filter(i=>i.q<2&&score(i,S.cls)<=score(S.eq[i.slot],S.cls)).length;
    b=`<div class="inv"><div><div class="doll"><div>${['elmo','armatura','guanti','stivali'].map(q).join('')}</div><canvas id="doll" aria-label="Il tuo eroe: trascina per ruotarlo"></canvas><div>${['arma','anello','amuleto'].map(q).join('')}</div></div>
    <div class="st">${df('Danni al secondo',D.dps,P.dps)}${df('Vita',D.hp,P.hp)}${df('Armatura',D.armor,P.armor)}${df('Critico',D.crit*100,P.crit*100,'%')}<span>Oro</span><b>${fmt(S.gold)}</b><span>Pergamene</span><b>${S.perg}</b></div></div>
    <div><div class="bag">${Array.from({length:24},(_,i)=>cell(S.bag[i])).join('')}</div><div class="row" style="margin-top:9px"><button class="btn alt" data-a="junk" ${low?'':'disabled'}>Vendi gli scarti (${low})</button></div></div><div class="card">${card()}</div></div>`}
  if(tab==='eroe')b=`<div class="cols"><div><p style="margin:0 0 6px">${S.pts?`Punti da assegnare: ${S.pts}`:'Sali di livello per ottenere altri punti.'}</p><div class="at">${Object.keys(ATTR).map(k=>`<span>${ATTR[k]}${k===C.main?' <small style="color:#ffb070">principale</small>':''}</span><b>${fmt(D.attr[k])}</b><button class="plus" data-a="attr" data-v="${k}" ${S.pts?'':'disabled'} aria-label="Aumenta ${ATTR[k]}">+</button>`).join('')}</div></div>
    <div class="st" style="align-content:start;margin:0"><span>Classe</span><b>${C.name}, livello ${S.lvl}</b><span>Danni per colpo</span><b>${fmt(D.min*D.dm)}–${fmt(D.max*D.dm)}</b><span>Attacchi al secondo</span><b>${D.aspd.toFixed(2).replace('.',',')}</b><span>Danni critici</span><b>+${Math.round(D.critd*100)}%</b><span>Danni subiti ridotti</span><b>${Math.round(G.reduct()*100)}%</b><span>Vita per colpo</span><b>${fmt(D.furto)}</b><span>Vita al secondo</span><b>${fmt(D.rigen)}</b><span>Oro trovato</span><b>+${fmt(D.oro)}%</b><span>Nemici uccisi</span><b>${fmt(S.kills)}</b><span>Ambientazione</span><b>${Math.ceil(S.floor/FLOORS)} di ${BIOMES.length}${S.giro?`, viaggio ${S.giro+1}`:''}</b></div></div>`;
  if(tab==='abilita')b=`<div class="bar ${assign>=0?'pick':''}">${S.slots.map((n,i)=>`<button class="ic ${S.lvl<SKILLS[C.skills[n]].lvl?'off':''}" data-a="put" data-v="${i}" aria-label="Pulsante ${i+1}">${IC[C.skills[n]]}</button>`).join('')}<p>${assign>=0?`Tocca il pulsante in cui mettere ${SKILLS[C.skills[assign]].name}.`:`I tuoi quattro pulsanti. ${S.sp?`Punti abilità: ${S.sp}`:'Ottieni un punto abilità a ogni livello.'}`}</p></div>`+(S.cls==='negromante'?(st=>`<div class="skl"><div class="ic">${IC.cane}</div><div><b>${CANE[st].n}</b> <span style="color:#a99c85">forma ${st+1} di 6</span><p>${CANE[st].d}${st<5?` Al livello ${(st+1)*10} diventa: ${CANE[st+1].n}.`:''}</p></div></div>`)(caneSt(S.lvl)):'')+C.skills.map((k,i)=>{const s=SKILLS[k],r=S.skill[i],l=S.lvl<s.lvl;return`<div class="skl"><div class="ic ${l?'off':''}">${IC[k]}</div><div><b>${s.name}</b> <span style="color:#a99c85">${l?`si sblocca al livello ${s.lvl}`:`grado ${r}`}</span><p>${s.desc(r)} Costa ${s.cost} di ${C.res.toLowerCase()}.</p></div>${l?'<span></span>':`<button class="btn alt sm" data-a="assign" data-v="${i}">${assign===i?'Annulla':S.slots.includes(i)?'Sposta':'Assegna'}</button>`}<button class="plus" data-a="skill" data-v="${i}" ${S.sp&&!l&&r<15?'':'disabled'} aria-label="Potenzia ${s.name}">+</button></div>`}).join('');
  const old=$('#panel .body')?.scrollTop||0;show(`<div class="win"><header><h2>${G.shop?'Vendi':C.name}</h2>${tabs}${X}</header><div class="body">${b}</div></div>`);$('#panel .body').scrollTop=old;if(tab==='borsa'){const it=S.bag.find(i=>i.id===sel&&!i.mis);G.doll($('#doll'),it?{...S.eq,[it.slot]:it}:S.eq)}}
export function openMap(){if(G.dead||!G.S||G.busy||G.screen)return;G.screen='map';show(`<canvas id="bigmap"></canvas><div class="mhead"><h2>${G.L.biome.name}${G.sec?'':`, piano ${local(G.S.floor)} di ${FLOORS}`}</h2>${[['#fff','Tu'],...(G.sec?[['#ff9a3a','Ritorno']]:[['#ff9a3a','Discesa'],['#5fd0c4','Mercante'],['#d873ff','Portale segreto'],['#ff5a4a','Leva']]),['#ffe07a','Forziere'],['#49d6ff','Altare'],['#ff4536','Nemici'],['#ff8a2b','Leggendario a terra',1],['#e08cff','Epico a terra',1]].map(([c,n,g])=>`<p><i ${g?'class="gem"':''} style="background:${c}"></i>${n}</p>`).join('')}</div><div class="mbtn"><button data-a="close" aria-label="Chiudi la mappa">${IC.x}</button><button data-a="zoom" data-v="1.35" aria-label="Ingrandisci">+</button><button data-a="zoom" data-v=".74" aria-label="Riduci">−</button></div>`,'mapv');G.bigMap($('#bigmap'))}
export const potPrice=()=>12+G.depth()*6,mysPrice=()=>20+G.depth()*35;
export function openShop(){G.screen='shop';G.shop=true;const S=G.S;
  show(`<div class="win"><header><h2>Orsolo il mercante</h2><b style="color:#f2ca5a">${fmt(S.gold)} oro</b>${X}</header><div class="body shop"><div>
  <div class="offer"><div class="sl q0">${IC.pozione}</div><div><b>Pozione di cura</b><p>Ne porti ${S.pot} su 10</p></div><button class="btn" data-a="buypot" ${S.gold>=potPrice()&&S.pot<10?'':'disabled'}>${potPrice()}</button></div>
  <div class="offer"><div class="sl q2">${IC.arma||IC.borsa}</div><div><b>Fagotto alla cieca</b><p>Almeno magico, forse leggendario</p></div><button class="btn" data-a="buymys" ${S.gold>=mysPrice()&&S.bag.length<24?'':'disabled'}>${fmt(mysPrice())}</button></div>
  <div class="offer"><div class="sl mis">${IC.pergamena}</div><div><b>Pergamena di identificazione</b><p>Svela un oggetto misterioso. Ne hai ${S.perg}</p></div><button class="btn" data-a="buyperg" ${S.gold>=PERG?'':'disabled'}>${fmt(PERG)}</button></div>
  <div class="offer"><div class="sl q1">${IC.amuleto}</div><div><b>Acqua dell'oblio</b><p>Restituisce i punti di attributi e abilità</p></div><button class="btn" data-a="respec" ${S.gold>=mysPrice()*2?'':'disabled'}>${fmt(mysPrice()*2)}</button></div></div>
  <div><p style="margin-top:4px">«Compro tutto, a prezzo pieno. Lascia pure le ossa dove sono.»</p>${(m=>m?`<p style="color:#8ff0d4">«${m===1?'Hai un oggetto sigillato':`Hai ${m} oggetti sigillati`}. Con una pergamena ti dico cos'è.»</p><button class="btn" data-a="toident">Fai identificare (${m})</button> `:'')(S.bag.filter(i=>i.mis).length)}<button class="btn alt" style="margin-top:8px" data-a="tosell">Vendi dalla borsa (${S.bag.length})</button></div></div></div>`)}
export function pauseMenu(){if(G.dead||!G.S||G.screen==='menu')return;G.screen='pause';show(`<div class="win mid"><div class="body"><h2>Pausa</h2><button class="btn" data-a="close">Riprendi</button>${opts()}<button class="btn alt" data-a="quit">Salva e torna al titolo</button></div></div>`)}
const opts=()=>`<div class="row" style="justify-content:center"><button class="btn alt" data-a="opt" data-v="sound">Audio: ${G.opt.sound?'sì':'no'}</button><button class="btn alt" data-a="opt" data-v="vib">Vibrazione: ${G.opt.vib?'sì':'no'}</button><button class="btn alt" data-a="opt" data-v="hq">Grafica: ${G.opt.hq?'alta':'leggera'}</button></div>`;
export function deathScreen(lost){G.screen='dead';show(`<div class="win mid"><div class="body"><h2>Sei caduto</h2><p>La cenere ti ha preso ${fmt(lost)} oro. ${G.sec?'Il portale segreto si è chiuso.':`Il piano ${local(G.S.floor)} si è rimodellato.`}</p><button class="btn" data-a="revive">Rialzati</button><button class="btn alt" data-a="quit">Torna al titolo</button></div></div>`)}
export function winScreen(){G.screen='win';show(`<div class="win mid"><div class="body"><h2>L'Abisso è vinto</h2><p>Nihar è caduto e tutte e cinque le ambientazioni sono libere. Se vuoi, il portale ti riporta alla Cripta con il tuo eroe, contro nemici molto più forti.</p><button class="btn" data-a="close">Continua</button></div></div>`)}
export function menu(cls,saved){G.screen='menu';const C=CLASSES[cls],s=saved[cls];$('#hud').hidden=true;$('#hurt').style.opacity=0;
  show(`<div class="title"><h1>I 5 Abissi</h1><div class="cls">${Object.keys(CLASSES).map(k=>`<button class="${k===cls?'on':''}" data-a="cls" data-v="${k}">${CLASSES[k].name}</button>`).join('')}</div>
  <p>${C.desc}${s?` <b>Livello ${s.lvl}, ${BIOMES[Math.floor((s.floor-1)/FLOORS)%BIOMES.length].name}, piano ${local(s.floor)}.</b>`:''}</p><div class="row"><button class="btn" data-a="play">${s?'Continua':'Scendi nell\'abisso'}</button>${s?`<button class="btn alt" data-a="new">Ricomincia</button>`:''}</div><div class="row" style="margin-top:12px"><button class="btn alt" data-a="opt" data-v="sound">Audio: ${G.opt.sound?'sì':'no'}</button><button class="btn alt" data-a="opt" data-v="hq">Grafica: ${G.opt.hq?'alta':'leggera'}</button></div></div>`,'clear')}
const refresh=()=>{G.recalc();resetHud();G.save()};
let sure=0;
const ACT={
  close(){if(G.screen==='bag'&&G.shop){openShop();return}G.shop=false;close()},tab(v){openBag(v)},sel(v){sel=+v;openBag()},
  equip(){const S=G.S,i=S.bag.findIndex(x=>x.id===sel&&!x.mis);if(i<0)return;const it=S.bag[i],o=S.eq[it.slot];S.eq[it.slot]=it;if(o)S.bag[i]=o;else S.bag.splice(i,1);sfx('open');refresh();openBag()},
  sell(){const S=G.S,i=S.bag.findIndex(x=>x.id===sel);if(i<0)return;S.gold+=G.shop?S.bag[i].val:Math.ceil(S.bag[i].val*.4);S.bag.splice(i,1);sfx('cassa');refresh();openBag()},
  junk(){const S=G.S;S.bag=S.bag.filter(i=>{if(i.q<2&&score(i,S.cls)<=score(S.eq[i.slot],S.cls)){S.gold+=G.shop?i.val:Math.ceil(i.val*.4);return false}return true});sfx('cassa');refresh();openBag()},
  zoom(v){G.mapZoom(+v)},assign(v){assign=assign===+v?-1:+v;openBag()},put(v){if(assign<0)return;const L=G.S.slots,o=L.indexOf(assign),i=+v;if(o>=0)L[o]=L[i];L[i]=assign;assign=-1;setupHud();G.save();openBag()},attr(k){const S=G.S;if(S.pts){S.pts--;S.attr[k]++;refresh();openBag()}},skill(i){const S=G.S;if(S.sp){S.sp--;S.skill[i]++;refresh();openBag()}},
  buypot(){const S=G.S,p=potPrice();if(S.gold>=p&&S.pot<10){S.gold-=p;S.pot++;sfx('gold');openShop()}},
  buymys(){const S=G.S,p=mysPrice();if(S.gold>=p&&S.bag.length<24){S.gold-=p;const it=G.mystery();S.bag.push(it);sel=it.id;sfx(it.q===4?'epico':it.q===3?'legend':'drop');openBag('borsa')}},
  respec(){const S=G.S,p=mysPrice()*2;if(S.gold>=p){S.gold-=p;S.attr={...CLASSES[S.cls].attr};S.pts=(S.lvl-1)*3;S.sp=S.lvl-1;S.skill=[1,1,1,1,1,1];refresh();sfx('potion');openBag('eroe')}},
  buyperg(){const S=G.S;if(S.gold>=PERG){S.gold-=PERG;S.perg++;sfx('gold');G.save();openShop()}},
  buyident(){const S=G.S;if(S.gold>=PERG){S.gold-=PERG;S.perg++;ACT.ident()}},
  ident(){const S=G.S,i=S.bag.findIndex(x=>x.id===sel&&x.mis);if(i<0||!S.perg||!G.shop)return;S.perg--;const it=S.bag[i]=reveal(S.bag[i],G.depth()+2,S.cls);sel=it.id;sfx(it.q===4?'epico':'legend');toast('Era: '+it.name,rc(it));refresh();openBag('borsa')},
  toident(){sel=G.S.bag.find(i=>i.mis)?.id;openBag('borsa')},
  tosell(){openBag('borsa')},opt(k){G.setOpt(k,!G.opt[k]);G.screen==='menu'?G.menu():pauseMenu()},quit(){G.quit()},revive(){G.revive()},
  cls(v){G.menu(v)},play(){G.start(false)},
  new(v,b){if(Date.now()-sure<4000)G.start(true);else{sure=Date.now();b.textContent='Cancello l\'eroe? Tocca ancora'}},
};
export const act=(a,v)=>ACT[a](v);
