export const RAR={c:{n:'Comune',col:'#5fa9c4',p:62},r:{n:'Raro',col:'#1f7cff',p:26},e:{n:'Epico',col:'#a02cf0',p:9},l:{n:'Leggendario',col:'#f5a800',p:3}};
// pot = potenza, eff = effetto, ven = resistenza al vento, pre = precisione, tas = tasche per i bonus, for = fortuna nelle carte (0-100)
export const OGG=[
 {id:'p0',t:'palla',r:'c',n:'Palla del circolo',base:1,col:'#ffffff',pot:10,eff:20,ven:10},
 {id:'p1',t:'palla',r:'c',n:'Michetta',col:'#ffd9a0',pot:20,eff:30,ven:15},
 {id:'p2',t:'palla',r:'c',n:'Nebbia di pianura',col:'#cfe6ee',pot:10,eff:15,ven:55},
 {id:'p3',t:'palla',r:'r',n:'Zafferano',col:'#ffc400',pot:35,eff:55,ven:25},
 {id:'p4',t:'palla',r:'r',n:'Breva del lago',col:'#23c4e8',pot:30,eff:30,ven:80},
 {id:'p5',t:'palla',r:'e',n:'Panettone',col:'#c4702a',pot:75,eff:60,ven:45},
 {id:'p6',t:'palla',r:'l',n:'Madonnina',col:'#ffb800',pot:90,eff:95,ven:85},
 {id:'g0',t:'pers',r:'c',n:'Il Socio',base:1,look:'tu',ab:'',pot:10,pre:10,eff:10,ven:10,d:'Nessuna abilità, ma tanta passione.'},
 {id:'g1',t:'pers',r:'r',n:'Rory McDrive',look:'ricciolo',ab:'drive',an:'Swing esplosivo',pot:65,pre:30,eff:25,ven:20,d:'Driver e legno 3 vanno il 7% più lunghi.'},
 {id:'g2',t:'pers',r:'r',n:'Scottie Sheffer',look:'metronomo',ab:'fermo',an:'Mano ferma',pot:15,pre:75,eff:30,ven:25,d:'La mira trema la metà, anche oltre il 100%.'},
 {id:'g3',t:'pers',r:'r',n:'John Dalì',look:'grinta',ab:'grinta',an:'A tutta',pot:80,pre:0,eff:20,ven:10,d:'Dal tee tira il 10% più lungo, ma la mira trema di più.'},
 {id:'g4',t:'pers',r:'e',n:'Bryson De Scienza',look:'professore',ab:'calcolo',an:'Calcolatrice',pot:75,pre:50,eff:30,ven:40,d:'La traiettoria mostra anche la spinta del vento.'},
 {id:'g5',t:'pers',r:'e',n:'Phil Mancinson',look:'mancino',ab:'rimedio',an:'Tocco vellutato',manc:1,pot:40,pre:45,eff:85,ven:35,d:'Rough, bosco e bunker lo rallentano la metà. Gioca da mancino.'},
 {id:'g6',t:'pers',r:'e',n:'Nelly Kordina',look:'regina',ab:'putt',an:'Regina dei green',pot:35,pre:85,eff:45,ven:45,d:'Sul green la buca per lei è più larga.'},
 {id:'g7',t:'pers',r:'l',n:'Tiger Wuds',look:'domenica',ab:'ruggito',an:'Ruggito',pot:85,pre:80,eff:80,ven:60,d:'Dopo un birdie o meglio, il primo colpo della buca dopo va il 10% più lungo.'},
 {id:'g8',t:'pers',r:'l',n:'Seve Balestreros',look:'mago',ab:'alberi',an:'Passa tra i rami',pot:55,pre:60,eff:100,ven:70,d:'I suoi colpi attraversano gli alberi.'},
 {id:'g9',t:'pers',r:'l',n:'Jack Niklaus',look:'imperatore',ab:'mulligan',an:'Seconda chance',pot:80,pre:95,eff:55,ven:80,d:'Comincia ogni sfida con un Mulligan in sacca.'},
 {id:'m0',t:'mazze',r:'c',n:'Ferri a noleggio',base:1,col:'#9fb0bd',pot:10,pre:20,eff:10},
 {id:'m1',t:'mazze',r:'c',n:'Naviglio',col:'#3c9d6b',pot:20,pre:35,eff:15},
 {id:'m2',t:'mazze',r:'c',n:'Tangenziale',col:'#ff7a2e',pot:45,pre:10,eff:10},
 {id:'m3',t:'mazze',r:'r',n:'Brughiera',col:'#b4488f',pot:40,pre:55,eff:35},
 {id:'m4',t:'mazze',r:'r',n:'Franciacorta',col:'#d9c23a',pot:30,pre:45,eff:70},
 {id:'m5',t:'mazze',r:'e',n:'Duomo',col:'#f39fb4',pot:70,pre:75,eff:55},
 {id:'m6',t:'mazze',r:'l',n:'Biscione',col:'#12b886',pot:95,pre:85,eff:85},
 {id:'s0',t:'sacca',r:'c',n:'Sacca da gita',base:1,col:'#7d8f9b',tas:1,for:0},
 {id:'s1',t:'sacca',r:'c',n:'Tela cerata',col:'#e8542f',tas:2,for:10},
 {id:'s2',t:'sacca',r:'r',n:'Seta di Como',col:'#2f6fed',tas:3,for:30},
 {id:'s3',t:'sacca',r:'e',n:'Notte alla Scala',col:'#b3123c',tas:3,for:65},
 {id:'s4',t:'sacca',r:'l',n:'Corona Ferrea',col:'#d69a00',tas:4,for:100}];
export const STAT={pot:'Potenza',eff:'Effetto',ven:'Vento',pre:'Precisione',tas:'Tasche',for:'Fortuna'};
export const BONUS={
 turbo:{n:'Turbo',d:'Il prossimo colpo va il 15% più lungo',col:'#ff7a1a',p:'M13 2 4 14h6l-1 8 9-12h-6z'},
 calma:{n:'Bonaccia',d:'Niente vento sul prossimo colpo',col:'#12b5d8',p:'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7',s:1},
 magnete:{n:'Calamita',d:'La buca attira la palla sul prossimo colpo',col:'#ff2e74',p:'M5 3v9a7 7 0 0 0 14 0V3h-5v9a2 2 0 0 1-4 0V3z'},
 rifai:{n:'Mulligan',d:'Cancella l’ultimo colpo e lo rigiochi',col:'#8f3df0',p:'M5 9h9a5 5 0 1 1 0 10H8M9 4 4 9l5 5',s:1},
 carta:{n:'Carta',d:'Una carta subito nella raccolta',col:'#ffc400',p:'M6 2h12v20H6z'}};
export const CAMPO={k:'brianza',n:'Golf Brianza',dove:'Usmate Velate, Monza e Brianza'};
export const RIVALI=[
 {k:'pino',b:'Pino',err:{ang:.115,forza:.12,putt:.06},n:'Pino Slice',lv:'Facile',col:'#3aa0ff',vento:3,aiuto:2},
 {k:'gina',b:'Gina',err:{ang:.085,forza:.09,putt:.038},n:'Gina Birdie',lv:'Medio',col:'#8f3df0',vento:4.5,aiuto:1},
 {k:'commenda',b:'Commenda',err:{ang:.052,forza:.056,putt:.021},n:'Il Commenda',lv:'Difficile',col:'#12784f',vento:6,aiuto:0}];
// un suggerimento del caddie per ogni buca, al primo colpo
export const CADDIE=['In discesa verso il lago: tieniti corto','Fairway stretto, occhio al bunker a destra','Due bunker ai lati: mira al centro','Gomito secco a destra dopo 200 metri','Il green è un’isola: o dentro o in acqua','Si parte sopra il lago, poi si sale a sinistra','Fuori limite a destra, bosco a sinistra','Par 3 in discesa: basta meno forza','Salita stretta fra due bunker','Il lago difende il green','Lungo par 5, bunker a sinistra','Green piccolo e rialzato','La più dura: lago a destra e gomito a sinistra','Lago a sinistra sul primo colpo','Primo colpo in salita fra gli alberi','Cinque bunker davanti al green','Gomito a destra: stai largo a sinistra','Ultima salita, due bunker a sinistra del green'];
const st=(c,k)=>`<svg viewBox="0 0 80 80" aria-hidden="true">${k}</svg>`;
export function icona(o){const c=o.col;
 if(o.t==='palla')return st(c,`<ellipse cx="40" cy="70" rx="22" ry="4" fill="#2b1150" opacity=".25"/><circle cx="40" cy="38" r="29" fill="${c}" stroke="#2b1150" stroke-width="3"/><path d="M40 67a29 29 0 0 0 27-39c1 20-14 33-40 36 4 2 8 3 13 3z" fill="#2b1150" opacity=".16"/>${[[30,28],[42,24],[53,31],[25,40],[37,38],[49,42],[31,51],[43,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#2b1150" opacity=".2"/>`).join('')}<path d="M20 28q6-11 17-13" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>`);
 if(o.t==='mazze')return st(c,`<g stroke="#2b1150" stroke-width="3" stroke-linejoin="round"><path d="M58 6 34 56" stroke-width="8"/><path d="M58 6 34 56" stroke="#eef3f7" stroke-width="3"/><path d="M60 3 53 18" stroke-width="9" stroke-linecap="round"/><path d="M37 50C20 46 8 54 9 63c1 8 22 11 31 5 5-4 4-12-3-18z" fill="${c}"/><path d="M22 6l24 50" stroke-width="8"/><path d="M22 6l24 50" stroke="#eef3f7" stroke-width="3"/><path d="M20 3l7 15" stroke-width="9" stroke-linecap="round"/><path d="M42 52l9-3 17 9c4 3 2 11-3 12l-17 1z" fill="${c}"/><path d="M52 57l11 6M50 62l11 5" stroke-width="2"/></g>`);
 return st(c,`<g stroke="#2b1150" stroke-width="3" stroke-linejoin="round"><path d="M30 24 22 6M40 22V4M50 24l9-16" stroke-width="5"/><circle cx="21" cy="7" r="5" fill="#fff"/><circle cx="40" cy="6" r="5" fill="#ffd21f"/><circle cx="60" cy="8" r="5" fill="#fff"/><path d="M22 24h36l-4 50H26z" fill="${c}"/><path d="M20 20h40v9H20z" fill="#fff"/><path d="M29 48h22v17H31z" fill="#fff" opacity=".35"/><path d="M57 34c13 4 12 24-1 30" fill="none" stroke-width="4"/></g>`)}
export const simbolo=k=>{const b=BONUS[k];return`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.p}" ${b.s?'fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"':'fill="#fff"'}/></svg>`};
