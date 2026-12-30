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
export const CAMPI=[
 {k:'robinie',n:'Le Robinie',dove:'Solbiate Olona, Varese',vento:2.5,riv:{n:'Pino Slice',col:'#3aa0ff',cap:'#ffd21f',lv:'Facile',pr:[[-1,.12],[0,.42],[1,.34],[2,.12]]}},
 {k:'vigilio',n:'San Vigilio',dove:'Pozzolengo, Brescia',vento:4.5,riv:{n:'Gina Birdie',col:'#8f3df0',cap:'#ff2e74',lv:'Medio',pr:[[-1,.3],[0,.5],[1,.2]]}},
 {k:'tolcinasco',n:'Tolcinasco',dove:'Pieve Emanuele, Milano',vento:6,riv:{n:'Il Commenda',col:'#2b1150',cap:'#12b886',lv:'Difficile',pr:[[-2,.06],[-1,.5],[0,.4],[1,.04]]}}];
const st=(c,k)=>`<svg viewBox="0 0 80 80" aria-hidden="true">${k}</svg>`;
export function icona(o){const c=o.col;
 if(o.t==='palla')return st(c,`<ellipse cx="40" cy="70" rx="22" ry="4" fill="#2b1150" opacity=".25"/><circle cx="40" cy="38" r="29" fill="${c}" stroke="#2b1150" stroke-width="3"/><path d="M40 67a29 29 0 0 0 27-39c1 20-14 33-40 36 4 2 8 3 13 3z" fill="#2b1150" opacity=".16"/>${[[30,28],[42,24],[53,31],[25,40],[37,38],[49,42],[31,51],[43,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#2b1150" opacity=".2"/>`).join('')}<path d="M20 28q6-11 17-13" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>`);
 if(o.t==='mazze')return st(c,`<g stroke="#2b1150" stroke-width="3" stroke-linejoin="round"><path d="M58 6 34 56" stroke-width="8"/><path d="M58 6 34 56" stroke="#eef3f7" stroke-width="3"/><path d="M60 3 53 18" stroke-width="9" stroke-linecap="round"/><path d="M37 50C20 46 8 54 9 63c1 8 22 11 31 5 5-4 4-12-3-18z" fill="${c}"/><path d="M22 6l24 50" stroke-width="8"/><path d="M22 6l24 50" stroke="#eef3f7" stroke-width="3"/><path d="M20 3l7 15" stroke-width="9" stroke-linecap="round"/><path d="M42 52l9-3 17 9c4 3 2 11-3 12l-17 1z" fill="${c}"/><path d="M52 57l11 6M50 62l11 5" stroke-width="2"/></g>`);
 return st(c,`<g stroke="#2b1150" stroke-width="3" stroke-linejoin="round"><path d="M30 24 22 6M40 22V4M50 24l9-16" stroke-width="5"/><circle cx="21" cy="7" r="5" fill="#fff"/><circle cx="40" cy="6" r="5" fill="#ffd21f"/><circle cx="60" cy="8" r="5" fill="#fff"/><path d="M22 24h36l-4 50H26z" fill="${c}"/><path d="M20 20h40v9H20z" fill="#fff"/><path d="M29 48h22v17H31z" fill="#fff" opacity=".35"/><path d="M57 34c13 4 12 24-1 30" fill="none" stroke-width="4"/></g>`)}
export const simbolo=k=>{const b=BONUS[k];return`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.p}" ${b.s?'fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"':'fill="#fff"'}/></svg>`};
export const faccia=(col,cap,serio)=>`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 64c0-16 11-20 24-20s24 4 24 20z" fill="${col}"/><circle cx="32" cy="32" r="19" fill="#ffc59a"/><path d="M12 28C12 12 22 7 32 7s20 6 20 20z" fill="${cap}"/><path d="M30 25h27q3 0 3 3t-3 3H34z" fill="${cap}" stroke="#2b1150" stroke-opacity=".25"/><circle cx="28" cy="36" r="2.6" fill="#2b1150"/><circle cx="41" cy="36" r="2.6" fill="#2b1150"/><path d="${serio?'M28 45h12':'M27 43q8 7 15 0'}" stroke="#2b1150" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
