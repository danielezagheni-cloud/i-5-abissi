// Dati di gioco: classi, abilità, nemici, oggetti, piani.
import {SETS,setCount} from './sets.js';
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const ri=(a,b)=>Math.floor(rnd(a,b+1));
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;

export const ATTR={forza:'Forza',destrezza:'Destrezza',intelletto:'Intelletto',vitalita:'Vitalità'};

export const CLASSES={
  guerriero:{name:'Guerriero',desc:'Acciaio e furia. Il più resistente: in mezzo all\'orda ogni colpo gli ridà vita.',main:'forza',
    attr:{forza:14,destrezza:8,intelletto:5,vitalita:13},melee:1,range:2.5,aspd:1.55,speed:4.7,res:'Furia',weapon:'Spada',mult:1.15,armor:20,armk:1.4,scorza:.88,
    skills:['turbine','balzo','grido','scure','spaccaterra','titano']},
  maga:{name:'Maga',desc:'Fuoco e gelo. Fragile, ma le sue magie sono le più potenti.',main:'intelletto',
    attr:{forza:5,destrezza:8,intelletto:15,vitalita:10},range:9,aspd:1.5,speed:4.6,res:'Mana',weapon:'Bastone',mult:1,armor:3,
    skills:['nova','meteora','teletrasporto','folgore','egida','tempesta']},
  cacciatrice:{name:'Cacciatrice',desc:'Frecce e agilità. Colpisce da lontano e non sta mai ferma.',main:'destrezza',
    attr:{forza:7,destrezza:15,intelletto:6,vitalita:10},range:9.5,aspd:1.9,speed:5.1,res:'Concentrazione',weapon:'Balestra',mult:.82,armor:5,
    skills:['raffica','pioggia','capriola','trappola','lupo','freccione']},
  negromante:{name:'Negromante',desc:'Ossa e maledizioni. I morti combattono per lui e un bassotto gli raccoglie il bottino.',main:'intelletto',
    attr:{forza:6,destrezza:6,intelletto:15,vitalita:11},range:9,aspd:1.45,speed:4.5,res:'Essenza',weapon:'Falce',mult:1,armor:4,
    skills:['ossa','scheletri','cadaveri','maledizione','mietitura','golem']},
  ladro:{name:'Ladro',desc:'Due pugnali e nessun rumore. Colpisce alle spalle e sparisce.',main:'destrezza',
    attr:{forza:9,destrezza:15,intelletto:5,vitalita:11},range:2.2,aspd:2.5,speed:5.4,res:'Energia',weapon:'Pugnali',mult:.76,armor:8,melee:1,
    skills:['lame','assalto','fumo','tossina','danza','esecuzione']},
  denni:{name:'Denni',desc:'Mezzo guerriero e mezzo mago: da lontano incanta, da vicino martella. Il più forte di tutti: se cade si rialza da solo, e con lui c\'è Gino.',main:'forza',main2:'intelletto',elmi:['Cappello da mago','Elmo','Elmo stregato'],
    attr:{forza:10,destrezza:6,intelletto:10,vitalita:13},melee:1,range:2.5,aspd:1.8,speed:5.1,res:'Croccantezza',weapon:'Martello',mult:1.3,armor:14,hpk:1.25,
    skills:['raccolto','chiamata','duro','pomodori','salamoia','misure']},
};

// mana, furia ecc.: [al secondo da solo, al secondo mentre si attacca un nemico]. Il secondo valore è diviso per la velocità
// d'attacco, così le armi rapide non lo ricaricano di più. Ogni uccisione ne ridà un po' e le mosse costano di più a ogni grado
export const RIS={guerriero:[2.5,14.5],maga:[5,6.5],cacciatrice:[6,8],negromante:[4.5,6],ladro:[5,9.5],denni:[2.5,9]},RISK=2.5,RISE=9;
export const costo=(s,r)=>Math.round(s.cost*(1+.025*(r-1)));
// le magie della Maga che fanno danno valgono di più
export const MAGIA=1.3;
// cost = risorsa, cd = ricarica in secondi, lvl = livello richiesto
export const SKILLS={
  turbine:{name:'Turbine',cost:30,cd:4,lvl:1,desc:r=>`Ruoti con la lama per 1,6 s colpendo tutti intorno per ${pc(.55+.1*r)} dei danni, più volte.`},
  balzo:{name:'Balzo',cost:20,cd:6,lvl:2,desc:r=>`Salti sul nemico e schianti il suolo: ${pc(1.8+.35*r)} dei danni e stordimento.`},
  grido:{name:'Grido di guerra',cost:15,cd:14,lvl:4,desc:r=>`Per 7 s infliggi +${pc(.25+.06*r)} danni, subisci il 30% in meno e recuperi il ${pc(.12+.02*r)} della vita.`},
  nova:{name:'Nova di gelo',cost:28,cd:5,lvl:1,desc:r=>`Un'onda gelida infligge ${pc((1.1+.25*r)*MAGIA)} dei danni e congela per ${(1.6+.2*r).toFixed(1).replace('.',',')} s.`},
  meteora:{name:'Meteora',cost:40,cd:7,lvl:2,desc:r=>`Una roccia ardente cade sul bersaglio: ${pc((3+.6*r)*MAGIA)} dei danni in un'ampia area.`},
  teletrasporto:{name:'Teletrasporto',cost:15,cd:5,lvl:4,desc:r=>`Scompari e riappari poco più avanti; all'arrivo una scarica infligge ${pc((.8+.25*r)*MAGIA)} dei danni.`},
  raffica:{name:'Raffica',cost:25,cd:3,lvl:1,desc:r=>`Scocchi ${5+Math.floor(r/2)} frecce a ventaglio, ognuna da ${pc(.75+.12*r)} dei danni.`},
  pioggia:{name:'Pioggia di frecce',cost:38,cd:8,lvl:2,desc:r=>`Per 2,5 s le frecce cadono su un'area: ${pc(.5+.1*r)} dei danni a ogni ondata.`},
  capriola:{name:'Capriola',cost:12,cd:3.2,lvl:4,desc:r=>`Rotoli via intoccabile; per 3 s i tuoi colpi infliggono +${pc(.2+.06*r)} danni.`},
  scure:{name:'Scure volante',cost:22,cd:5,lvl:7,desc:r=>`Lanci una scure che trapassa i nemici e torna da te: ${pc(1.2+.25*r)} dei danni all'andata e al ritorno.`},
  spaccaterra:{name:'Spaccaterra',cost:35,cd:8,lvl:10,desc:r=>`Una fenditura corre davanti a te: ${pc(2+.4*r)} dei danni e stordimento a chi è sulla sua strada.`},
  titano:{name:'Ira del titano',cost:50,cd:28,lvl:14,desc:r=>`Per 9 s diventi un gigante: +${pc(.4+.08*r)} danni, attacchi il 40% più veloci e 30% di danni subiti in meno.`},
  folgore:{name:'Folgore',cost:22,cd:3.5,lvl:7,desc:r=>`Un fulmine salta fra ${4+Math.floor(r/2)} nemici, ognuno colpito per ${pc((1.5+.3*r)*MAGIA)} dei danni.`},
  egida:{name:'Egida arcana',cost:25,cd:16,lvl:10,desc:r=>`Per 10 s una barriera assorbe danni pari al ${pc(.3+.07*r)} della tua vita.`},
  tempesta:{name:'Tempesta di fuoco',cost:55,cd:20,lvl:14,desc:r=>`Per 5 s piovono meteore sui nemici vicini, ognuna da ${pc((1.3+.25*r)*MAGIA)} dei danni.`},
  trappola:{name:'Trappola esplosiva',cost:18,cd:5,lvl:7,desc:r=>`Lasci a terra una carica che scoppia quando un nemico si avvicina: ${pc(2.4+.5*r)} dei danni.`},
  lupo:{name:'Lupo spettrale',cost:35,cd:22,lvl:10,desc:r=>`Per 16 s un lupo combatte con te; ogni morso infligge ${pc(.7+.15*r)} dei danni.`},
  freccione:{name:'Freccia del giudizio',cost:45,cd:11,lvl:14,desc:r=>`Una freccia enorme trapassa ogni cosa lungo la linea: ${pc(4+.8*r)} dei danni.`},
  ossa:{name:'Lancia d\'ossa',cost:22,cd:3,lvl:1,desc:r=>`Una lancia d'osso trapassa tutti i nemici in fila: ${pc(1.7+.35*r)} dei danni.`},
  scheletri:{name:'Risveglia i morti',cost:35,cd:14,lvl:2,desc:r=>`Per 20 s ${2+Math.floor(r/3)} scheletri combattono con te; ogni colpo infligge ${pc(.4+.09*r)} dei danni.`},
  cadaveri:{name:'Esplosione di cadaveri',cost:18,cd:3.5,lvl:4,desc:r=>`Fai scoppiare fino a 4 cadaveri vicini, ognuno da ${pc(1.3+.28*r)} dei danni. Senza cadaveri erompe un colpo solo.`},
  maledizione:{name:'Maledizione',cost:22,cd:9,lvl:7,desc:r=>`Per 8 s i nemici nell'area subiscono +${pc(.25+.06*r)} danni e sono più lenti.`},
  mietitura:{name:'Mietitura',cost:30,cd:9,lvl:10,desc:r=>`La falce strappa l'anima a chi ti circonda: ${pc(1.6+.35*r)} dei danni, e ogni nemico colpito ti cura.`},
  golem:{name:'Golem d\'ossa',cost:55,cd:30,lvl:14,desc:r=>`Per 20 s un gigante d'ossa schianta il suolo: ${pc(1.5+.35*r)} dei danni in area e stordimento.`},
  lame:{name:'Ventaglio di lame',cost:24,cd:3.5,lvl:1,desc:r=>`Lanci pugnali in ogni direzione, ognuno da ${pc(.8+.14*r)} dei danni.`},
  assalto:{name:'Passo d\'ombra',cost:18,cd:5,lvl:2,desc:r=>`Riappari alle spalle del nemico e lo pugnali: ${pc(2.6+.5*r)} dei danni e stordimento.`},
  fumo:{name:'Cortina di fumo',cost:20,cd:11,lvl:4,desc:r=>`Per 2,5 s sei intoccabile e più veloce; per 5 s infliggi +${pc(.25+.06*r)} danni.`},
  tossina:{name:'Lame avvelenate',cost:25,cd:14,lvl:7,desc:r=>`Per 9 s i tuoi colpi avvelenano: ${pc(.22+.05*r)} dei danni ogni mezzo secondo, per 3 s.`},
  danza:{name:'Danza delle lame',cost:35,cd:10,lvl:10,desc:r=>`Scatti da un nemico all'altro fino a ${5+Math.floor(r/2)} volte: ${pc(1.7+.32*r)} dei danni a ognuno.`},
  esecuzione:{name:'Esecuzione',cost:45,cd:13,lvl:14,desc:r=>`Un colpo mortale da ${pc(4.5+.9*r)} dei danni, più che doppio sotto il 40% di vita. Se uccide è subito pronta.`},
};
Object.assign(SKILLS,{
  raccolto:{name:'Raccolto a mano',cost:26,cd:4,lvl:1,desc:r=>`Una martellata al suolo intorno a te: ${pc(1.9+.36*r)} dei danni e stordimento. Fatto con cura, si sente.`},
  chiamata:{name:'Arrivo quando mi chiami',cost:18,cd:5.5,lvl:2,desc:r=>`Voli dritto sul nemico, intoccabile, e travolgi chi trovi: ${pc(2.2+.42*r)} dei danni.`},
  duro:{name:'Più duro dell\'acciaio',cost:20,cd:14,lvl:4,desc:r=>`Magia sulla buccia: per 10 s assorbe danni pari al ${pc(.25+.05*r)} della tua vita e colpisci il ${pc(.15+.03*r)} più forte.`},
  pomodori:{name:'Pioggia di pomodori',cost:40,cd:9,lvl:7,desc:r=>`Quattro pomodori piovono dal cielo come meteoriti e si spiaccicano: ${pc(.95+.18*r)} dei danni l'uno. Il quinto è gigante: ${pc(2.1+.4*r)} e stordimento.`},
  salamoia:{name:'Salamoia gelida',cost:30,cd:8,lvl:10,desc:r=>`Un'onda di salamoia infligge ${pc(1.6+.34*r)} dei danni e congela per ${(1.8+.15*r).toFixed(1).replace('.',',')} s. Ogni colpo su chi è congelato fa Crunch! e vale il 50% in più.`},
  misure:{name:'Le misure contano',cost:50,cd:28,lvl:14,desc:r=>`Per 9 s cresci a vista d'occhio: +${pc(.4+.08*r)} danni, attacchi il 40% più veloci e 30% di danni subiti in meno. Ogni martellata sprigiona un'onda magica.`},
});
// Gino, il peperoncino di Denni: portata, danno, ricarica, colpi, raggio dello scoppio
export const GINO=[
  {n:'Gino',d:'Piccolo, ma pizzica. Sputa fuoco sui nemici.',r:6.5,m:.35,cd:1.5,k:1,b:0},
  {n:'Gino Piccante',d:'Sputa più lontano e le fiammate scoppiano.',r:7.5,m:.42,cd:1.35,k:1,b:1.2},
  {n:'Gino Habanero',d:'Due fiammate alla volta.',r:8,m:.48,cd:1.3,k:2,b:1.2},
  {n:'Gino Diavolo',d:'Tre fiammate a ventaglio.',r:8.5,m:.54,cd:1.25,k:3,b:1.3},
  {n:'Gino Reaper',d:'Fiammate più grandi. Chi brucia ti cura.',r:9,m:.6,cd:1.2,k:3,b:1.6,f:1},
  {n:'Super Gino',d:'Cinque fiammate. Adesso è lui che chiama te.',r:9.5,m:.68,cd:1.1,k:5,b:1.7,f:1},
];
// versione di prova: Denni già pronto con tutte le mosse
export const PROVA=false;
// il bassotto del negromante cambia forma ogni 10 livelli: raggio di raccolta, morso, bersagli
export const CANE=[
  {n:'Bassotto zombie',d:'Raccoglie il bottino.',r:11,m:0,k:0},
  {n:'Bassotto rabbioso',d:'Raccoglie e morde i nemici. Da qui in poi può cadere: si rialza dopo 30 secondi.',r:12,m:.5,q:1.3,k:1},
  {n:'Segugio dei cimiteri',d:'Corazza d\'ossa, morso più forte, fiuto più lungo.',r:14,m:.8,q:1.45,k:1},
  {n:'Cerbassotto',d:'Tre teste: morde tre nemici insieme.',r:15,m:.42,q:1.55,k:3},
  {n:'Bassotto infernale',d:'I morsi esplodono in fuoco verde e ti curano.',r:17,m:.45,q:1.65,k:3,f:1},
  {n:'Re dei bassotti',d:'Morsi regali e +25% all\'oro che raccoglie.',r:19,m:.55,q:1.75,k:3,f:1,o:1.25},
];
// il bassotto che combatte: vita (quota di quella del padrone), danni subiti, secondi a terra, recupero al secondo se nessuno lo colpisce da 3 s
// Sott'aceto, il dono di Denni: invece di morire si rialza con questa quota di vita, poi deve ricaricarsi (secondi)
export const ACETO={vita:.5,cd:90};
export const CANEV={vita:.8,danni:.2,ko:30,cura:.05};
export const caneSt=l=>Math.min(5,Math.floor(l/10));
export const fixSave=S=>{ // completa i salvataggi delle versioni precedenti
  while(S.skill.length<6)S.skill.push(1);S.slots??=[0,1,2,3];S.dif??=1;for(const i of[...S.bag,...Object.values(S.eq)])if(i?.q===4&&!i.mis)i.sk??=skBonus(S.cls);S.perg??=0;S.pm??=1;S.pf??=0;for(const i of[...S.bag,...Object.values(S.eq)])if(i?.name.startsWith('Arco'))i.name='Balestra'+i.name.slice(4);return S};
// aspetto di un oggetto indossato: qualità, fascia di livello, forma
export const lookOf=eq=>{const o={};for(const k in eq){const i=eq[k];if(i&&!i.mis)o[k]={...(i.set?{s:i.set}:{}),q:i.q,t:Math.min(4,Math.floor((i.ilvl-1)/10)),b:i.b??(BASES[k]?Math.max(0,BASES[k].findIndex(n=>i.name.startsWith(n))):i.id%3)}}const n=setCount(eq);for(const s in n)if(n[s]===7)o.full=s;return o};
function pc(v){return Math.round(v*100)+'%'}

// Archetipi: ogni ambientazione li veste con mostri, armi ed elementi propri.
const T={
  fante:{hp:27,dmg:8,speed:2.7,range:1.5,wind:.45,cd:1.3,xp:10,r:.36,w:10,min:1},
  tozzo:{hp:46,dmg:12,speed:1.7,range:1.5,wind:.65,cd:1.7,xp:13,r:.4,w:8,min:1},
  tiro:{hp:20,dmg:8,speed:2.4,range:8,wind:.7,cd:2,xp:12,r:.35,w:6,min:2},
  branco:{hp:16,dmg:6,speed:4.1,range:1.3,wind:.28,cd:1,xp:8,r:.3,w:8,min:1,pack:3},
  belva:{hp:30,dmg:9,speed:4.4,range:1.5,wind:.32,cd:1.2,xp:13,r:.38,w:7,min:2},
  mago:{hp:30,dmg:12,speed:2.2,range:7.5,wind:.85,cd:2.6,xp:16,r:.35,w:5,min:3},
  bruto:{hp:120,dmg:24,speed:2,range:2.1,wind:1,cd:2.3,xp:34,r:.65,w:3,min:4,slam:2.3},
  capo:{hp:1500,dmg:15,speed:2.9,range:2.5,wind:.6,cd:1.6,xp:260,r:.9,w:0,boss:1},
  re:{hp:1950,dmg:14,speed:2.7,range:2.8,wind:.65,cd:1.6,xp:380,r:.95,w:0,boss:2}};
const mk=(t,name,o={})=>({...T[t],name,...o}),BL='#d8ccaa';
export const ENEMIES={
  scheletro:mk('fante','Scheletro',{bl:BL}),zombi:mk('tozzo','Putrido'),arciere:mk('tiro','Arciere d\'ossa',{ranged:'ossea',bl:BL}),spettro:mk('mago','Spettro',{ranged:'anima',bl:'#7fe0d0'}),abominio:mk('bruto','Abominio'),
  lucertola:mk('fante','Predone squamato',{el:'veleno',bl:'#5f9a2a'}),ragno:mk('branco','Ragno',{el:'veleno',bl:'#7da030'}),sputaveleno:mk('tiro','Rospo sputaveleno',{ranged:'veleno',el:'veleno',bl:'#5f9a2a'}),strega:mk('mago','Negromante del fango',{ranged:'veleno',el:'veleno'}),troll:mk('bruto','Troll muschioso',{bl:'#5f9a2a'}),
  diavoletto:mk('branco','Diavoletto'),ardente:mk('tozzo','Cavaliere ardente',{bl:'#ff8a3a',speed:2.3}),segugio:mk('belva','Segugio infernale',{bl:'#ff8a3a'}),cultista:mk('mago','Cultista',{ranged:'oscuro'}),bruto:mk('bruto','Golem di lava',{bl:'#ff7a2a'}),
  draugr:mk('tozzo','Draugr',{el:'gelo',bl:'#a8dcff'}),lupo:mk('branco','Lupo bianco',{r:.36}),gelida:mk('tiro','Arciera gelida',{ranged:'gelida',el:'gelo',bl:'#a8dcff'}),sciamano:mk('mago','Sciamano del gelo',{ranged:'gelo',el:'gelo'}),yeti:mk('bruto','Golem di ghiaccio',{el:'gelo',bl:'#a8dcff'}),
  ombra:mk('branco','Ombra',{bl:'#b45cff'}),guardiano:mk('tozzo','Guardiano del vuoto',{bl:'#b45cff',speed:2.4}),occhio:mk('tiro','Occhio vagante',{ranged:'vuoto',bl:'#b45cff'}),tessitore:mk('mago','Tessitore d\'incubi',{ranged:'vuoto',bl:'#b45cff'}),colosso:mk('bruto','Colosso d\'ossidiana',{bl:'#b45cff'}),
  dorato:{name:'Razziatore d\'Oro',hp:1100,dmg:17,speed:3.1,range:2.3,wind:.85,cd:1.7,xp:150,r:.8,w:0,slam:2.6,oro:1,bl:'#ffd040'},
  carnefice:mk('capo','Gorvak il Carnefice',{ab:['colpo','carica','carica','catene'],orb:'anima',call:'scheletro'}),
  reossa:mk('re','Malakar, Re delle Ossa',{ab:['raggi','colpo','ventaglio','carica'],orb:'anima',call:'scheletro',bl:BL}),
  nonna:mk('capo','Nonna Fanghiglia',{ab:['pioggia','ventaglio','colpo'],orb:'veleno',call:'ragno',el:'veleno',range:2.2}),
  regina:mk('re','Szeth, Regina dei Ragni',{ab:['spirale','carica','pioggia','ventaglio'],orb:'veleno',call:'ragno',el:'veleno',bl:'#7da030'}),
  fabbro:mk('capo','Il Fabbro Dannato',{ab:['colpo','pioggia','carica'],orb:'oscuro',call:'diavoletto'}),
  signore:mk('re','Azhmor, Signore della Cenere',{ab:['pioggia','raggi','carica','colpo'],orb:'oscuro',call:'diavoletto'}),
  madre:mk('capo','Ulfa, Madre del Branco',{ab:['carica','carica','colpo'],orb:'gelo',call:'lupo',el:'gelo',speed:3.6}),
  jarl:mk('re','Hrym, Jarl d\'Inverno',{ab:['spirale','colpo','pioggia','carica'],orb:'gelo',call:'draugr',el:'gelo',bl:'#a8dcff'}),
  mille:mk('capo','Il Millocchi',{ab:['spirale','ventaglio','raggi'],orb:'vuoto',call:'ombra',bl:'#b45cff'}),
  vuoto:mk('re','Nihar, il Divoratore',{ab:['spirale','raggi','pioggia','carica','colpo','ventaglio'],orb:'vuoto',call:'ombra',bl:'#b45cff',hp:2600}),
};
export const ORB={anima:'#6fe8d0',veleno:'#7dff3a',oscuro:'#ff3a1a',gelo:'#7fd8ff',vuoto:'#b45cff'};
export const ELITE=[
  {k:'veloce',n:'Veloce',c:0x3a7bff},{k:'ardente',n:'Ardente',c:0xff5a1a},
  {k:'vampiro',n:'Vampirico',c:0xd01040},{k:'corazzato',n:'Corazzato',c:0xd8b040}];

// Cinque ambientazioni da dieci piani: guardiano al quinto, sovrano al decimo.
export const FLOORS=10;
export const BIOMES=[
  {name:'Cripta dei Dimenticati',sub:'I morti non riposano più',floor:'#a9a3a0',wall:'#9b9aa6',top:'#1b1a21',amb:0x5a6a94,torch:0xff9a45,fog:0x05060a,slab:'#7d7671',grout:'#1d1a18',stone:'#77706e',sky:0x54609c,gnd:0x2a1a14,moon:0x8fa8ff,key:0xffbd80,pl:0xff8a3c,banner:'#a81824',gl:0,mobs:['scheletro','zombi','arciere','spettro','abominio'],mid:'carnefice',boss:'reossa',col:'colonna',big:'tomba',deco:['ossa']},
  {name:'Paludi Sommerse',sub:'Il fango è vivo, e ha fame',floor:'#8d9a62',wall:'#7f8a5c',top:'#151c10',amb:0x56805a,torch:0xb8ff5a,fog:0x050a05,slab:'#75765f',grout:'#1c2c1a',stone:'#6f745e',sky:0x6a94a0,gnd:0x16240e,moon:0xc4f0e0,key:0xffe6b4,pl:0xb8e890,banner:'#3c6e34',gl:0,mobs:['lucertola','ragno','sputaveleno','strega','troll'],mid:'nonna',boss:'regina',col:'albero',big:'funghi',deco:['pozza','ragnatela']},
  {name:'Fornaci dell\'Abisso',sub:'Qui si forgia la cenere',floor:'#a37468',wall:'#96574c',top:'#210f0d',amb:0x94503c,torch:0xff6a28,fog:0x0b0302,slab:'#6c5e5c',grout:'#ff4a08',stone:'#6f5c57',sky:0x6a5a80,gnd:0x702a10,moon:0xa8a4e0,key:0xffd0a0,pl:0xff8a40,banner:'#b03010',gl:1.7,mobs:['diavoletto','ardente','segugio','cultista','bruto'],mid:'fabbro',boss:'signore',col:'colonna',big:'incudine',deco:['lava','ossa']},
  {name:'Sale del Gelo Eterno',sub:'Il freddo rallenta anche il coraggio',floor:'#a9c4d8',wall:'#8fb4d2',top:'#14202c',amb:0x7aa8dc,torch:0x74c8ff,fog:0x050a12,slab:'#7690a8',grout:'#24506e',stone:'#6c8298',sky:0x5a88c0,gnd:0x1c3850,moon:0xc0e4ff,key:0xffe8cc,pl:0xa8d8ff,banner:'#2c4c9c',gl:0,ex:.78,mobs:['draugr','lupo','gelida','sciamano','yeti'],mid:'madre',boss:'jarl',col:'cristallo',big:'cristalli',deco:['neve']},
  {name:'Trono del Vuoto',sub:'Oltre questo luogo non c\'è nulla',floor:'#8a78a8',wall:'#77609c',top:'#150d20',amb:0x7a56b8,torch:0xb060ff,fog:0x07030d,slab:'#6c647c',grout:'#6a18f0',stone:'#6a6078',sky:0x6858a8,gnd:0x2a1050,moon:0xd0c0ff,key:0xffe0d0,pl:0xc898ff,banner:'#6420a0',gl:1.25,mobs:['ombra','guardiano','occhio','tessitore','colosso'],mid:'mille',boss:'vuoto',col:'obelisco',big:'altarevuoto',deco:['runa']},
];
// mostro d'oro: probabilità per piano, secondi prima che svanisca
export const ORO={p:.08,t:45};
export const LAST=BIOMES.length*FLOORS,local=f=>(f-1)%FLOORS+1;
export const biomeOf=f=>BIOMES[Math.floor((f-1)/FLOORS)%BIOMES.length];
export const xpNeed=l=>Math.round(300*Math.pow(1.27,l-1));
// la crescita rallenta dopo il decimo piano, come quella dell'eroe
const dopo=(f,n)=>Math.max(0,f-n);
export const hpScale=f=>1.2*Math.pow(1.25,Math.min(f,10)-1)*Math.pow(1.215,dopo(f,10))*(1+dopo(f,3)*.035);
export const dmgScale=f=>1.75*Math.pow(1.2,Math.min(f,10)-1)*Math.pow(1.058,dopo(f,10))*(1+dopo(f,3)*.015);
// i boss picchiano già forte: la loro crescita è più dolce
export const bossK=f=>1/(1+dopo(f,3)*.01);
// orde: quanti nemici in più rispetto al primo piano (fino a +70% al cinquantesimo)
export const orda=f=>1+Math.min(49,f-1)*.7/49;
// chi combatte in mischia sta in mezzo all'orda: ne assorbe in parte i colpi
export const mischia=(f,cls)=>1/(1+(orda(f)-1)*({guerriero:.5,ladro:.75,denni:.5}[cls]||0));
// probabilità di un oggetto epico, ovunque possa uscire
export const EPICO=.01;
// un oggetto ogni 100 è misterioso
export const MISTERO=.01;
// difficoltà: vita e danni dei nemici, poi premi (oro, esperienza, probabilità degli epici)
export const DIFF=[
  {n:'Facile',c:'#7ed36a',hp:1,dmg:1,oro:1,xp:1,ep:.01,d:'Per godersi il viaggio.'},
  {n:'Medio',c:'#f2d454',hp:1.3,dmg:1.25,oro:1.15,xp:1.05,ep:.01,d:'La sfida giusta.'},
  {n:'Difficile',c:'#ff8a2b',hp:1.75,dmg:1.6,oro:1.35,xp:1.1,ep:.02,d:'Ogni piano va guadagnato.'},
  {n:'Epico',c:'#d873ff',hp:2.5,dmg:2.2,oro:1.6,xp:1.15,ep:.03,d:'Per chi non teme di cadere spesso.'}];
// portale segreto: mostri 1 o 2 livelli sopra l'eroe, pochi oggetti (oggetti, leggendario del boss, epici: frazioni del normale), molto più oro
export const PORTALE={liv:[1,2],hp:1.6,dmg:1.3,ogg:.6,leg:1,ep:.7,oro:3,xp:1.3};
// nei primi piani il portale è più mite: la sua forza in più arriva tutta dal piano 12
export const portK=(v,f)=>1+(v-1)*(.3+.7*clamp((f-3)/9,0,1));
// a che profondità si trova di solito un eroe di quel livello: dà la forza vera dei mostri del portale
const PASSO=[[1,1],[4,3],[9,6],[14,10],[23,20],[31,30],[39,40],[46,50]];
export const pianoDi=l=>{let i=1;while(i<PASSO.length-1&&l>PASSO[i][0])i++;const[a,b]=PASSO[i-1],[c,d]=PASSO[i];return b+(l-a)*(d-b)/(c-a)};
// i nemici si adattano all'eroe: [vita, danni, quanto resta della correzione al piano 50] contro chi vincerebbe troppo facilmente
export const TARA={guerriero:[1.12,1.06,1],maga:[.99,.98,.5],cacciatrice:[1.15,1.25,.9],negromante:[1.25,1.5,.8],ladro:[.97,.92,2],denni:[1.03,1.05,1]};
// moltiplicatore dei nemici, i=0 vita, i=1 danni. Gli ultimi piani sono già duri: da 25 a 50 l'aggiunta della difficoltà si dimezza
// si sale di livello più piano: i nemici calano un po', di più negli ultimi piani
export const sfida=(D,cls,f,i)=>{const t=clamp((f-25)/25,0,1),T=TARA[cls];// serie, pozioni e riposo aiutano soprattutto a metà viaggio: lì i nemici picchiano di più
  const m=clamp((f-8)/6,0,1)*clamp((46-f)/8,0,1);return(.94-.24*clamp((f-20)/25,0,1))*(1+m*(i?.2:.08))*(1+(D[i?'dmg':'hp']-1)*(1-t*.5))*(1+(T[i]-1)*(1+(T[2]-1)*t))};

export const SLOTS={arma:'Arma',elmo:'Elmo',armatura:'Armatura',guanti:'Guanti',stivali:'Stivali',anello:'Anello',amuleto:'Amuleto'};
export const RAR=[{n:'Comune',c:'#cfc8ba'},{n:'Magico',c:'#7fa2ff'},{n:'Raro',c:'#f2d454'},{n:'Leggendario',c:'#ff8a2b'},{n:'Epico',c:'#d873ff'}];
export const AFF={
  forza:{n:'Forza',f:i=>rnd(2,4)+i*1.3},destrezza:{n:'Destrezza',f:i=>rnd(2,4)+i*1.3},
  intelletto:{n:'Intelletto',f:i=>rnd(2,4)+i*1.3},vitalita:{n:'Vitalità',f:i=>rnd(2,4)+i*1.3},
  danno:{n:'Danni',p:1,f:i=>rnd(5,12)+Math.min(i,20)*.5},crit:{n:'Probabilità critica',p:1,f:i=>rnd(2,5)+Math.min(i,20)*.15},
  critd:{n:'Danni critici',p:1,f:i=>rnd(10,22)+Math.min(i,20)},vel:{n:'Velocità d\'attacco',p:1,f:()=>rnd(4,10)},
  furto:{n:'Vita per colpo',f:i=>rnd(1,2)+i*.45},rigen:{n:'Vita al secondo',f:i=>rnd(1,2)+i*.6},
  passo:{n:'Velocità di movimento',p:1,f:()=>rnd(4,9)},oro:{n:'Oro trovato',p:1,f:()=>rnd(12,35)},
};
export const AFFIX=AFF;
const POOL={arma:['danno','crit','critd','vel','furto'],elmo:['vitalita','rigen','crit'],armatura:['vitalita','rigen','furto'],
  guanti:['vel','crit','critd','danno'],stivali:['passo','vitalita','oro'],anello:['danno','crit','critd','oro','furto'],amuleto:['danno','critd','vel','rigen']};
export const POWERS={
  scoppio:'I nemici uccisi esplodono, ferendo quelli vicini.',
  catena:'I colpi hanno il 20% di probabilità di scatenare un fulmine a catena.',
  gemello:'Gli attacchi base colpiscono una seconda volta con metà forza.',
  sete:'Ogni uccisione ripristina il 4% della vita massima.',
  fretta:'Le abilità si ricaricano il 25% più in fretta.',
};
const LEG={scoppio:['Eco del Rogo','Cuore di Brace','Ultima Fiamma'],catena:['Ira della Tempesta','Voce del Tuono','Filo di Folgore'],
  gemello:['Ombra Gemella','Doppio Giuramento','Riflesso Spezzato'],sete:['Sete di Gorvak','Calice Nero','Patto Vermiglio'],fretta:['Clessidra Infranta','Passo del Tempo','Ora Rubata']};
const BASES={elmo:['Cappuccio','Elmo','Barbuta','Corona'],armatura:['Giaco','Corazza','Veste','Usbergo'],guanti:['Guanti','Manopole','Bracciali'],
  stivali:['Stivali','Schinieri','Calzari'],anello:['Anello','Sigillo','Fede'],amuleto:['Amuleto','Pendente','Talismano']};
const OF=['del Corvo','della Cripta','del Lupo','delle Ceneri','del Martire','della Luna Nera','del Boia','dei Dimenticati','della Spina','del Sepolcro'];
const EPI=['Lamento','Giudizio','Morso','Sussurro','Rovina','Presagio','Giuramento','Tormento'];
let uid=Date.now()%1e9;
export function makeItem(ilvl,cls,luck=0,force=-1,slotF){
  let q=force;
  if(q<0){const r=rnd()-luck;q=r<.015?3:r<.15?2:r<.52?1:0}
  const slot=slotF||pick(Object.keys(SLOTS)),C=CLASSES[cls],it={id:++uid,slot,q,ilvl,aff:{}};
  const b=slot==='arma'?ri(0,2):ri(0,(slot==='elmo'&&C.elmi||BASES[slot]).length-1),base=slot==='arma'?C.weapon:(slot==='elmo'&&C.elmi||BASES[slot])[b];it.b=b;
  if(slot==='arma'){const m=8*Math.pow(1.15,ilvl-1)*(1+q*.08)*rnd(.92,1.1);it.min=Math.max(1,Math.round(m*.8));it.max=Math.round(m*1.25)}
  if('elmo armatura guanti stivali'.includes(slot))it.arm=Math.round((3+ilvl*2.2)*(slot==='armatura'?2:1)*(1+q*.12)*rnd(.9,1.1));
  const n=[slot==='anello'||slot==='amuleto'?1:0,ri(1,2),ri(3,4),4][q],pool=[C.main,C.main2||C.main,'vitalita',...POOL[slot]];
  let g=0;while(Object.keys(it.aff).length<n&&g++<60){const k=pick(pool);if(!it.aff[k])it.aff[k]=Math.max(1,Math.round(AFF[k].f(ilvl)*(1+q*.1)))}
  it.name=base;
  if(q===1)it.name=base+' '+pick(OF);
  if(q===2)it.name=pick(EPI)+' '+pick(OF);
  if(q===3){it.pow=pick(Object.keys(POWERS));it.name=pick(LEG[it.pow])}
  it.val=Math.round((4+ilvl*3)*[1,2.2,5,14][q]);
  return it;
}
// pezzo di un set epico: valori alti e senza sorpresa, tema fisso
export function makeEpic(ilvl,cls,set,slot){const T=SETS[set],C=CLASSES[cls],it={id:++uid,slot,q:4,set,ilvl,aff:{},b:slot==='arma'?{denni:0,guerriero:2,maga:0,cacciatrice:1,negromante:0,ladro:2}[cls]:slot==='anello'||slot==='amuleto'?0:cls==='denni'&&slot==='elmo'?2:cls==='guerriero'?1:0},w=['elmo','armatura','guanti','stivali'].includes(slot);
  if(slot==='arma'){const m=8*Math.pow(1.15,ilvl-1)*1.42*rnd(.98,1.08);it.min=Math.max(1,Math.round(m*.8));it.max=Math.round(m*1.25)}
  if(w)it.arm=Math.round((3+ilvl*2.2)*(slot==='armatura'?2:1)*1.5*rnd(.97,1.07));
  const add=k=>it.aff[k]=(it.aff[k]||0)+Math.max(1,Math.round(AFF[k].f(ilvl)*1.4));add(C.main);add('vitalita');for(const k of{arma:['danno','critd'],guanti:['vel','danno'],anello:['danno','critd'],amuleto:['critd','vel'],elmo:['crit',T.aff[0]],armatura:['vitalita',T.aff[1]],stivali:['passo',T.aff[0]]}[slot])add(k);
  it.name=slot==='arma'?T.arma:{elmo:'Elmo',armatura:'Corazza',guanti:'Guanti',stivali:'Stivali',anello:'Anello',amuleto:'Amuleto'}[slot]+' '+T.of;it.val=Math.round((4+ilvl*3)*34);it.sk=skBonus(cls);return it}
// ogni epico potenzia una mossa a caso dell'eroe: da 1 a 3 gradi. Più epici sulla stessa mossa si sommano fino a SKMAX
export const SKMAX=3,skBonus=cls=>[pick(CLASSES[cls].skills),ri(1,3)];
// forgia di Orsolo: oggetti richiesti da ognuna delle due ricette
export const FORGIA=5;
// oggetto misterioso: il contenuto si decide quando Orsolo lo identifica
// prezzi fissi di Orsolo
// pozioni: campo del salvataggio, quante se ne portano, prezzo al primo piano, secondi prima di riberne una
export const POZ={pozione:{n:'Pozione di cura',s:'pot',max:5,p:200,cd:6,c:'#ff4b50',d:'Restituisce il 45% della vita'},
  pozMana:{n:'Pozione di mana',s:'pm',max:3,p:200,cd:6,c:'#4b9bff',d:'Ridà 60 punti alla riserva delle mosse'},
  pozFurore:{n:'Pozione di furore',s:'pf',max:2,p:600,cd:25,c:'#ffa62b',d:'+50% danni e attacchi più veloci per 10 secondi'}};
export const pozPrezzo=(k,f)=>Math.round(POZ[k].p*(1+.12*(f-1))/10)*10;
// serie di uccisioni: soglia, nome, danni, velocità. Si perde dopo SERIET secondi senza abbattere nessuno
export const SERIE=[[10,'Furia',.08,.05],[25,'Strage',.16,.1],[50,'Sterminio',.25,.15]],SERIET=4;
// fuori dalla lotta (secondi senza colpi e senza nemici svegli vicini) vita e risorsa risalgono: quota di vita e punti al secondo
export const RIPOSO={t:3,vita:.04,res:9};
// Guerriero: vita recuperata a ogni colpo per ogni nemico intorno (al massimo 8)
export const MISCHIAV=.003;
// capobranco: probabilità per gruppo, vita, raggio, quanto rinforza danni e velocità dei suoi, secondi di stordimento quando cade
export const CAPO={p:.45,hp:2.2,r:7.5,dmg:1.2,vel:1.12,st:1.8};
// forza consigliata piano per piano
const FORZA=[[1,85],[3,150],[5,195],[7,320],[10,530],[15,1050],[20,2150],[25,3900],[30,6500],[35,10800],[40,18500],[45,27000],[50,38000]];
export const forzaDi=f=>{let i=1;while(i<FORZA.length-1&&FORZA[i][0]<f)i++;const[a,x]=FORZA[i-1],[b,y]=FORZA[i];return Math.round(x*Math.pow(y/x,(f-a)/(b-a)))};
export const PREZZI={fagotto:800,oblio:10000,fusione:1000,mossa:15000};
// potenziamento da Orsolo: prezzo di ogni passo da +1 a +5; ogni passo aggiunge UPK ai valori di partenza (tenuti in it.b0)
export const UP=[2000,6000,15000,30000,60000],UPK=.05;
export const upPrice=it=>it&&!it.mis?UP[it.up||0]:undefined;
export const upVal=(it,u)=>{const o=it.b0||it,k=1+UPK*u,r={aff:{}};for(const n of['min','max','arm'])if(o[n])r[n]=Math.round(o[n]*k);for(const a in o.aff)r.aff[a]=Math.round(o.aff[a]*k);return r};
export const potenzia=it=>{if(!upPrice(it))return false;it.b0??={min:it.min,max:it.max,arm:it.arm,aff:{...it.aff}};it.up=(it.up||0)+1;Object.assign(it,upVal(it,it.up));return true};
// cambia la mossa di un epico con un'altra, sempre diversa; i gradi restano
export const altraMossa=(it,cls)=>{it.sk=[pick(CLASSES[cls].skills.filter(k=>k!==it.sk[0])),it.sk[1]]};
export const MIS='#8ff0d4',PERG=5000,rc=it=>it.mis?MIS:RAR[it.q].c;
export const makeMis=ilvl=>({id:++uid,slot:pick(Object.keys(SLOTS)),q:3,mis:1,ilvl,aff:{},name:'Oggetto misterioso',val:Math.round((4+ilvl*3)*6)});
export const reveal=(it,ilvl,cls,ep=EPICO)=>{const l=Math.max(it.ilvl,ilvl);return rnd()<ep?makeEpic(l,cls,pick(Object.keys(SETS)),it.slot):makeItem(l,cls,0,3,it.slot)};
export const affText=(k,v)=>`+${v}${AFF[k].p?'%':''} ${AFF[k].n}`;
export function score(it,cls){ // stima grezza per confrontare due oggetti
  if(!it||it.mis)return 0;const m=CLASSES[cls].main,m2=CLASSES[cls].main2,l=it.ilvl;let s=(it.min?((it.min+it.max)/2)*9/Math.pow(1.15,l-1)*(1+l*.35):0)+(it.arm||0)*.8+(it.pow?25+l:0)+(it.set?40+l*2:0);
  const w={danno:2,crit:3,critd:.8,vel:2,furto:3,rigen:2,passo:1,oro:.2,vitalita:1.6};
  for(const k in it.aff)s+=it.aff[k]*(k===m||k===m2?1.8:(w[k]??.1));
  return s;
}
