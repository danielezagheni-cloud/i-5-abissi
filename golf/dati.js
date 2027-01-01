export const RAR={c:{n:'Comune',col:'#5fa9c4',p:62},r:{n:'Raro',col:'#1f7cff',p:26},e:{n:'Epico',col:'#a02cf0',p:9},l:{n:'Leggendario',col:'#f5a800',p:3},x:{n:'Segreto',col:'#0b8f84',p:0}};
// pot = potenza, eff = effetto, ven = resistenza al vento, pre = precisione, tas = tasche per i bonus, for = fortuna nelle carte (0-100)
export const OGG=[
 {id:'k1',t:'campo',r:'r',n:'Arzaga',k:'arzaga'},{id:'k2',t:'campo',r:'r',n:'Le Robinie',k:'robinie'},{id:'k3',t:'campo',r:'e',n:'Chervò San Vigilio',k:'chervo'},{id:'k4',t:'campo',r:'e',n:'Tolcinasco',k:'tolcinasco'},
 {id:'p0',t:'palla',r:'c',n:'Palla del circolo',base:1,col:'#ffffff',pot:10,eff:20,ven:10},
 {id:'p1',t:'palla',r:'c',n:'Michetta',col:'#ffd9a0',pot:20,eff:30,ven:15},
 {id:'p2',t:'palla',r:'c',n:'Nebbia di pianura',col:'#cfe6ee',pot:10,eff:15,ven:55},
 {id:'p3',t:'palla',r:'r',n:'Zafferano',col:'#ffc400',pot:35,eff:55,ven:25,pelle:'zafferano',tr:'polvere'},
 {id:'p4',t:'palla',r:'r',n:'Breva del lago',col:'#23c4e8',pot:30,eff:30,ven:80,pelle:'breva',tr:'onda'},
 {id:'p5',t:'palla',r:'e',n:'Panettone',col:'#c4702a',pot:75,eff:60,ven:45,pelle:'panettone',tr:'canditi'},
 {id:'p6',t:'palla',r:'l',n:'Madonnina',col:'#ffb800',pot:90,eff:95,ven:85,pelle:'madonnina',tr:'cometa'},
 {id:'g0',t:'pers',r:'c',n:'Il Socio',base:1,look:'tu',ab:'',pot:10,pre:10,eff:10,ven:10,d:'Il tuo personaggio: vestilo come vuoi. Nessuna abilità, ma tanta passione.'},
 {id:'g1',t:'pers',r:'r',n:'Rory McDrive',look:'ricciolo',ab:'drive',an:'Swing esplosivo',pot:65,pre:30,eff:25,ven:20,d:'Driver e legno 3 vanno il 7% più lunghi.'},
 {id:'g2',t:'pers',r:'r',n:'Scottie Sheffer',look:'metronomo',ab:'fermo',an:'Mano ferma',pot:15,pre:75,eff:30,ven:25,d:'La mira trema la metà, anche oltre il 100%.'},
 {id:'g3',t:'pers',r:'r',n:'John Dalì',look:'grinta',ab:'grinta',an:'A tutta',pot:80,pre:0,eff:20,ven:10,d:'Dal tee tira il 10% più lungo, ma la mira trema di più.'},
 {id:'g4',t:'pers',r:'e',n:'Bryson De Scienza',look:'professore',ab:'calcolo',an:'Calcolatrice',pot:75,pre:50,eff:30,ven:40,d:'La traiettoria mostra anche la spinta del vento.'},
 {id:'g5',t:'pers',r:'e',n:'Phil Mancinson',look:'mancino',ab:'rimedio',an:'Tocco vellutato',manc:1,pot:40,pre:45,eff:85,ven:35,d:'Rough, bosco e bunker lo rallentano la metà. Gioca da mancino.'},
 {id:'g6',t:'pers',r:'e',n:'Nelly Kordina',look:'regina',ab:'putt',an:'Regina dei green',pot:35,pre:85,eff:45,ven:45,d:'Sul green la buca per lei è più larga.'},
 {id:'g7',t:'pers',r:'l',n:'Tiger Wuds',look:'domenica',ab:'ruggito',an:'Ruggito',pot:85,pre:80,eff:80,ven:60,d:'Dopo un birdie o meglio, il primo colpo della buca dopo va il 10% più lungo.'},
 {id:'g8',t:'pers',r:'l',n:'Seve Balestreros',look:'mago',ab:'alberi',an:'Passa tra i rami',pot:55,pre:60,eff:100,ven:70,d:'I suoi colpi attraversano gli alberi.'},
 {id:'g9',t:'pers',r:'l',n:'Jack Niklaus',look:'imperatore',ab:'mulligan',an:'Seconda chance',pot:80,pre:95,eff:55,ven:80,d:'Comincia ogni sfida con un Mulligan in sacca.'},
 // segreti: una carta su cento, ne basta una. Due abilità e un'esultanza propria
 {id:'x1',t:'pers',r:'x',n:'Bullone',look:'bullone',ab:'calcolo',ab2:'fermo',esu:'robot',an:'Cervello di latta',pot:70,pre:95,eff:40,ven:80,d:'Robot brontolone. Vede la spinta del vento e la mira trema la metà.'},
 {id:'x2',t:'pers',r:'x',n:'Ninja del Naviglio',look:'ninja',ab:'alberi',ab2:'putt',esu:'trottola',an:'Passo d’ombra',pot:75,pre:85,eff:95,ven:60,d:'I suoi colpi attraversano gli alberi e sul green la buca è più larga.'},
 {id:'x3',t:'pers',r:'x',n:'Zorp di Voghera',look:'zorp',ab:'rimedio',ab2:'calcolo',esu:'lunare',an:'Terzo occhio',pot:80,pre:80,eff:100,ven:75,d:'Alieno in gita. Legge il vento e rough, bosco e bunker lo rallentano la metà.'},
 {id:'x4',t:'pers',r:'x',n:'Capitan Nebbia',look:'capitano',ab:'ruggito',ab2:'mulligan',esu:'aereo',an:'Eroe di pianura',pot:90,pre:75,eff:70,ven:100,d:'Comincia con un Mulligan e dopo un birdie tira il 10% più lungo.'},
 {id:'x5',t:'pers',r:'x',n:'Draghetto',look:'drago',ab:'drive',ab2:'ruggito',esu:'pugno',an:'Sputafuoco',pot:100,pre:65,eff:75,ven:70,d:'Driver e legno 3 vanno il 7% più lunghi, e dopo un birdie il 10% in più.'},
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
 {id:'s4',t:'sacca',r:'l',n:'Corona Ferrea',col:'#d69a00',mot:'stelle',col2:'#7a1022',tas:4,for:100},
 {id:'s5',t:'sacca',r:'r',n:'Scozzese',col:'#c5283d',mot:'scozia',col2:'#1d3f8f',tas:3,for:20},
 {id:'s6',t:'sacca',r:'e',n:'Arlecchino',col:'#ff2e74',mot:'rombi',col2:'#23c4e8',tas:4,for:50},
 {id:'n0',t:'palla',r:'r',n:'Lucciola',col:'#b8ff3a',luce:1,pot:45,eff:50,ven:30,pelle:'lucciola',tr:'lucciole'},
 {id:'n1',t:'palla',r:'e',n:'Neon',col:'#ff4fd8',luce:1,pot:60,eff:75,ven:45,pelle:'neon',tr:'elettrica'},
 {id:'n2',t:'palla',r:'l',n:'Luna piena',col:'#8fd8ff',luce:1,pot:85,eff:90,ven:90,pelle:'luna',tr:'stellata'},
 {id:'p7',t:'palla',r:'r',n:'Pois',col:'#ffffff',pot:45,eff:35,ven:20,pelle:'pois',tr:'bolle'},
 {id:'p8',t:'palla',r:'e',n:'Anguria',col:'#39b54a',pot:55,eff:80,ven:40,pelle:'anguria',tr:'fetta'},
 // shaft: spinta ed effetto
 {id:'a0',t:'asta',r:'c',n:'Acciaio di serie',base:1,col:'#e6ecf1',tex:'serie',pot:10,eff:10},
 {id:'a1',t:'asta',r:'c',n:'Grafite nera',col:'#2a2733',tex:'lacca',pot:35,eff:15},
 {id:'a2',t:'asta',r:'c',n:'Bambù',col:'#d8b365',tex:'bambu',pot:15,eff:40},
 {id:'a3',t:'asta',r:'r',n:'Rame',col:'#d9814e',tex:'metallo',pot:45,eff:50},
 {id:'a4',t:'asta',r:'r',n:'Carbonio',col:'#3a4252',col2:'#8fa3bd',tex:'trama',pot:65,eff:35},
 {id:'a5',t:'asta',r:'e',n:'Arcobaleno',col:'#ffffff',tex:'arcobaleno',pot:70,eff:80},
 {id:'a6',t:'asta',r:'l',n:'Fulmine d’oro',col:'#ffc21a',tex:'metallo',pot:100,eff:85},
 // grip: precisione e quanto in fretta la mira si ferma
 {id:'h0',t:'grip',r:'c',n:'Gomma nera',base:1,col:'#1b1722',pre:10,cal:10},
 {id:'h1',t:'grip',r:'c',n:'Corda',col:'#e3cfa4',mot:'corda',col2:'#a58754',pre:15,cal:35},
 {id:'h2',t:'grip',r:'c',n:'Rosa pop',col:'#ff2e74',mot:'righe',col2:'#ffffff',pre:35,cal:15},
 {id:'h3',t:'grip',r:'r',n:'Cuoio cucito',col:'#9a5a2e',mot:'corda',col2:'#f1dcb4',pre:55,cal:40},
 {id:'h4',t:'grip',r:'r',n:'Tricolore',col:'#ffffff',mot:'tricolore',col2:'#1f9a4c',pre:35,cal:60},
 {id:'h5',t:'grip',r:'e',n:'Squame di drago',col:'#12b886',mot:'squame',col2:'#0a5a48',pre:80,cal:65},
 {id:'h6',t:'grip',r:'l',n:'Fiamma',col:'#ffc21a',mot:'fiamme',col2:'#e4261c',pre:90,cal:95},
 // putter: precisione, linea gialla visibile, buca più generosa
 {id:'u0',t:'putter',r:'c',n:'Blade del circolo',tipo:'blade',base:1,col:'#c9d2da',pre:20,gui:0,buc:0},
 {id:'u1',t:'putter',r:'c',n:'Mezzaluna',tipo:'mezzaluna',col:'#ff7a2e',pre:30,gui:20,buc:10},
 {id:'u2',t:'putter',r:'c',n:'Martello',tipo:'martello',col:'#3c9d6b',pre:20,gui:5,buc:35},
 {id:'u3',t:'putter',r:'r',n:'Due palle',tipo:'duepalle',col:'#2f6fed',pre:35,gui:70,buc:20},
 {id:'u4',t:'putter',r:'r',n:'Zanna',tipo:'zanna',col:'#b4488f',pre:60,gui:35,buc:25},
 {id:'u5',t:'putter',r:'e',n:'Spider',tipo:'spider',col:'#e4261c',pre:85,gui:55,buc:50},
 {id:'u6',t:'putter',r:'l',n:'Astronave',tipo:'astronave',col:'#ffc21a',pre:95,gui:100,buc:90}];
export const TIPI=[['mazze','Teste'],['asta','Shaft'],['grip','Grip'],['putter','Putter'],['palla','Palle'],['sacca','Sacche']];
// guardaroba del proprio personaggio: sezione, icona, gruppi (sottomenu) e voci di ogni gruppo
export const SEZ=[
 ['Viso','viso',[['Persona',['sesso']],['Pelle',['pelle']],['Capelli',['taglio','capelli']],['Occhiali',['occhi','ocol','olen']]]],
 ['Barba','barba',[['Barba',['barba','bcol']],['Baffi',['baffi','bcol']],['Basette',['basette','bcol']]]],
 ['Testa','cappello',[['Copricapo',['testa','cap']],['Fantasia',['capmot','cap2']],['Visiera',['vforma','visc']],['Stemma',['logo','lcol']]]],
 ['Sopra','maglia',[['Capo',['sopra','maglia']],['Fantasia',['mot']],['Dettagli',['riga']]]],
 ['Sotto','pantaloni',[['Taglio',['gambe','pant','kcol']],['Calze',['calze']],['Scarpe',['forma','scarpe']]]],
 ['Mani','guanto',[['Guanti',['guanti','gcol']],['Segna pallina',['segna','scol']],['Mano',['mano']]]],
 ['Festa','festa',[['Esultanza',['esulta']]]]];
export const STILE={
 sesso:['Personaggio',{maschio:'Maschio',femmina:'Femmina'}],
 pelle:['Colore della pelle',['#ffe6d2','#ffd0a6','#f0b88a','#d9a470','#c08552','#a9704a','#7a4a30','#4d2d1e']],
 taglio:['Acconciatura',{corti:'Corti',ricci:'Ricci',ciuffo:'Ciuffo',lunghi:'Lunghi',coda:'Coda',trecce:'Trecce',chignon:'Chignon',rasati:'Rasati'}],
 capelli:['Colore dei capelli',['#1a100d','#4a2414','#8a4b22','#b5651d','#e2a13a','#f6dc8c','#c23b22','#8d8d96','#e6e6ee','#ff5fa2','#2fa8ff','#8f3df0']],
 baffi:['Baffi',{no:'Niente',classici:'Classici',sottili:'Sottili',ferro:'Ferro di cavallo',manubrio:'Manubrio',tricheco:'Tricheco'}],
 basette:['Basette',{no:'Niente',corte:'Corte',lunghe:'Lunghe',folte:'Folte'}],
 barba:['Barba',{no:'Niente',incolta:'Incolta',mosca:'Mosca',pizzetto:'Pizzetto',corta:'Corta',collare:'A collare',piena:'Piena',lunga:'Lunga',vichinga:'Vichinga'}],
 bcol:['Colore di barba e baffi',['#1a100d','#4a2414','#8a4b22','#b5651d','#e2a13a','#f6dc8c','#c23b22','#8d8d96','#e6e6ee','#ff5fa2','#2fa8ff','#8f3df0']],
 occhi:['Occhiali',{no:'Niente',lenti:'Tondi',quadri:'Squadrati',farfalla:'A farfalla',monocolo:'Monocolo',sole:'Da sole',aviatore:'Aviatore',sport:'Sportivi',cuori:'A cuore',stelle:'A stella',pixel:'Pixel'}],
 ocol:['Colore montatura',['#d6b04a','#17141c','#ffffff','#7a4a2a','#ff2e74','#2f6fed','#12b886','#ffd21f']],
 olen:['Colore lenti',['#17141c','#5a3a1c','#2f6fed','#ff7a2e','#ff2e74','#12b886','#8f3df0','#ffd21f']],
 testa:['Copricapo',{cappellino:'Cappellino',visiera:'Solo visiera',pescatore:'Pescatore',coppola:'Coppola',berretto:'Berretto di lana',no:'Niente'}],
 cap:['Colore copricapo',['#ffffff','#17141c','#ff2e74','#ffd21f','#2f6fed','#12784f','#ff7a2e','#8f3df0','#d6a300']],
 capmot:['Fantasia copricapo',{no:'Tinta unita',righe:'Righe',pois:'Pois',rombi:'Rombi',scozia:'Scozzese',stelle:'Stelle'}],
 cap2:['Colore fantasia e bottone',['#ffd21f','#ffffff','#17141c','#ff2e74','#2f6fed','#12b886','#ff7a2e','#8f3df0']],
 vforma:['Forma visiera',{curva:'Curva',piatta:'Piatta',rovescio:'Al contrario'}],
 visc:['Colore visiera e bordo',['#ffd21f','#ffffff','#17141c','#ff2e74','#2f6fed','#12784f','#ff7a2e','#8f3df0']],
 logo:['Stemma',{no:'Nessuno',fiore:'Fiore',cuore:'Cuore',bandiera:'Bandierina',stella:'Stella',iniziale:'Iniziale'}],
 lcol:['Colore stemma',['#ff2e74','#ffd21f','#ffffff','#17141c','#2f6fed','#12b886']],
 sopra:['Capo',{polo:'Polo',termica:'Maglia termica',gilet:'Gilet imbottito'}],
 maglia:['Colore',['#ff2e74','#ffd21f','#2f6fed','#23c4e8','#12b886','#8f3df0','#ff7a2e','#ffffff','#17141c','#d6a300']],
 mot:['Fantasia',{no:'Tinta unita',righe:'Righe',pois:'Pois',rombi:'Rombi',scozia:'Scozzese',stelle:'Stelle'}],
 riga:['Dettagli e maniche',['#ffd21f','#ffffff','#17141c','#ff2e74','#23c4e8','#9ff04a','#ff7a2e']],
 gambe:['Taglio',{lunghi:'Pantaloni lunghi',corti:'Pantaloni corti',gonna:'Gonna',kilt:'Kilt'}],
 pant:['Colore',['#2b1150','#ffffff','#17141c','#c9b48a','#1d3f8f','#7a1022','#12784f','#ff7a2e','scacchi']],
 kcol:['Righe del tartan',['#12784f','#17141c','#1d3f8f','#ff2e74','#ffd21f','#ffffff','#8f3df0','#7a1022']],
 calze:['Calze',['#ffffff','#17141c','#ff2e74','#ffd21f','#2f6fed']],
 forma:['Scarpe',{sportive:'Sportive',eleganti:'Eleganti',stivaletti:'Stivaletti'}],
 scarpe:['Colore scarpe',['#ffffff','#17141c','#ff2e74','#ffd21f','#2f6fed','#8a5a3c','#12784f']],
 guanti:['Guanti',{no:'Nessuno',uno:'Uno',due:'Due'}],
 gcol:['Colore guanti',['#ffffff','#17141c','#ff2e74','#ffd21f','#2f6fed','#12b886']],
 mano:['Gioca da',{destra:'Destra',manca:'Mancino'}],
 segna:['Segna pallina',{moneta:'Moneta',fiore:'Fiore',cuore:'Cuore',stella:'Stella',papera:'Paperella'}],
 scol:['Colore segna pallina',['#ffd21f','#ff2e74','#2f6fed','#12b886','#ff7a2e','#ffffff']],
 esulta:['Esultanza',{classica:'Braccia al cielo',pugno:'Pugno',inchino:'Inchino',robot:'Robot',onda:'Onda',trottola:'Trottola',aereo:'Aeroplanino',dj:'DJ',lunare:'Passo lunare',chitarra:'Assolo di ferro'}]};
// cosa si sblocca crescendo: livello del personaggio richiesto
export const LIVELLI={termica:1,due:1,berretto:2,eleganti:2,scozia:3,gilet:3,stivaletti:4,stelle:6,cuore:1,stella:4,papera:7,'#d6a300':8,
 // con il nome della voce davanti il lucchetto vale solo lì
 'capmot:righe':1,'capmot:pois':2,'capmot:rombi':2,piatta:2,rovescio:4,bandiera:3,iniziale:5,'baffi:manubrio':1,'basette:folte':1,'baffi:tricheco':2,'barba:piena':1,'barba:lunga':2,'barba:vichinga':3,'occhi:sport':1,'occhi:monocolo':2,'occhi:cuori':3,'occhi:stelle':5,'occhi:pixel':8,'esulta:pugno':1,'esulta:inchino':2,'esulta:robot':3,'esulta:onda':5,'esulta:trottola':7,'esulta:aereo':9,'esulta:dj':11,'esulta:lunare':13,'esulta:chitarra':16,'colori:libero':15};
// grado del personaggio: livello da cui comincia e nome
export const GRADI=[[0,'Matricola'],[2,'Caddie'],[4,'Terza categoria'],[7,'Seconda categoria'],[11,'Prima categoria'],[15,'Scratch'],[22,'Pro'],[30,'Leggenda']];
export const IO={nome:'',sesso:'maschio',pelle:'#ffd0a6',taglio:'corti',capelli:'#4a2414',baffi:'no',basette:'no',barba:'no',bcol:'#4a2414',occhi:'no',ocol:'#d6b04a',olen:'#17141c',testa:'cappellino',cap:'#ffffff',capmot:'no',cap2:'#ffd21f',vforma:'curva',visc:'#ffd21f',logo:'no',lcol:'#ff2e74',esulta:'classica',sopra:'polo',maglia:'#ff2e74',mot:'no',riga:'#ffd21f',gambe:'lunghi',pant:'#2b1150',kcol:'#12784f',calze:'#ffffff',forma:'sportive',scarpe:'#ffffff',guanti:'uno',gcol:'#ffffff',mano:'destra',segna:'moneta',scol:'#ffd21f'};
// il personaggio cresce con i punti: cinque qualità da 0 a 10, al livello 5 ognuna offre un'abilità
// effetti da sbloccare: a che punto di Effetto arrivano (per i campioni conta la loro qualità Effetto)
export const EFFETTI=[['Backspin',1],['Topspin',2],['Draw e fade',3]];
export const DOTI={pot:{n:'Potenza',d:'Colpi più lunghi, con tutte le mazze',ab:'drive',an:'Swing esplosivo',ad:'driver e legno 3 vanno il 7% più lunghi'},pre:{n:'Precisione',d:'La mira oscilla meno',ab:'calcolo',an:'Occhio al vento',ad:'la linea di mira conta anche il vento'},eff:{n:'Effetto',d:'Sblocca gli effetti, poi li rende più forti',ab:'rimedio',an:'Tocco vellutato',ad:'rough e bunker rallentano la metà'},cal:{n:'Calma',d:'La mira si ferma prima',ab:'fermo',an:'Mano ferma',ad:'la mira trema la metà'},vis:{n:'Visione',d:'Linea gialla del putt più lunga',ab:'putt',an:'Occhio da green',ad:'la buca è più larga'}};
// crescita lenta: un punto costa ESP di esperienza più ESPL per ogni livello già raggiunto. Le tappe danno pochi punti pieni,
// sconfitte e colpi speciali danno solo esperienza
export const ESP=150,ESPL=25,PREMI={vinta:1,finale:2,persa:30,lungo:25,fuori:25,metri:10};
// q = quante buche, k = quanto sbaglia l'avversario rispetto al solito. A ogni nuova stagione sbaglia il 7% in meno
export const TAPPE=[
 {n:'Gara sociale',q:3,ri:0,k:1.1,met:'sole',ora:'giorno'},
 {n:'Coppa della pioggia',q:3,ri:0,k:.88,met:'pioggia',ora:'giorno'},
 {n:'Trofeo dell’alba',q:6,ri:1,k:1.05,met:'sole',ora:'alba'},
 {n:'Coppa del tramonto',q:9,ri:1,k:.88,met:'sole',ora:'tramonto'},
 {n:'Campionato d’inverno',q:12,ri:2,k:1.08,met:'neve',ora:'giorno'},
 {n:'Gran finale',q:18,ri:2,k:.9,met:'sole',ora:'tramonto'}];
export const soglia=l=>5*l*(l+1),grado=x=>{let l=0;while(l<10&&x>=soglia(l+1))l++;return l};
export const STAT={pot:'Potenza',eff:'Effetto',ven:'Vento',pre:'Precisione',tas:'Tasche',for:'Fortuna',cal:'Calma',gui:'Linea',buc:'Buca'};
export const BONUS={
 turbo:{n:'Turbo',d:'Il prossimo colpo va il 15% più lungo',col:'#ff7a1a',p:'M13 2 4 14h6l-1 8 9-12h-6z'},
 calma:{n:'Bonaccia',d:'Niente vento sul prossimo colpo',col:'#12b5d8',p:'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7',s:1},
 magnete:{n:'Calamita',d:'La buca attira la palla sul prossimo colpo',col:'#ff2e74',p:'M5 3v9a7 7 0 0 0 14 0V3h-5v9a2 2 0 0 1-4 0V3z'},
 rifai:{n:'Mulligan',d:'Cancella l’ultimo colpo e lo rigiochi',col:'#8f3df0',p:'M5 9h9a5 5 0 1 1 0 10H8M9 4 4 9l5 5',s:1},
 carta:{n:'Carta',d:'Una carta subito nella raccolta',col:'#ffc400',p:'M6 2h12v20H6z'}};
// campi: la geometria sta in geo.js (Brianza) e in geo_<chiave>.js, caricata quando serve. Si sbloccano in danè o con 3 carte uguali
export const CAMPI={
 brianza:{n:'Golf Brianza',dove:'Usmate Velate, Monza e Brianza',r:'c',col:'#46a83a',nota:'Par, metri e hcp dal sito del circolo.'},
 arzaga:{n:'Arzaga',dove:'Calvagese della Riviera, Brescia',r:'r',p:1500,col:'#e07b2e',d:'Colline moreniche: salite, discese e pochi alberi',nota:'Gli alberi sono di fantasia: sulla mappa non ci sono.'},
 robinie:{n:'Le Robinie',dove:'Solbiate Olona, Varese',r:'r',p:1500,col:'#2f8fd6',d:'Conche ad anfiteatro, tanti bunker e un finale sul lago',nota:''},
 chervo:{n:'Chervò San Vigilio',dove:'Pozzolengo, Brescia',r:'e',p:3000,col:'#8f3df0',d:'Benaco e Solferino: fairway larghi e acqua vicino ai green',nota:'Percorsi Benaco e Solferino. Gli alberi sono di fantasia: sulla mappa non ci sono.'},
 tolcinasco:{n:'Tolcinasco',dove:'Pieve Emanuele, Milano',r:'e',p:3000,col:'#e8590c',d:'Pianura, cento bunker e laghi a fianco dei fairway',nota:'18 buche delle 27 del circolo. Gli alberi sono di fantasia: sulla mappa non ci sono.'}};
export const RIVALI=[
 {k:'pino',put:'mezzaluna',b:'Pino',err:{ang:.098,forza:.103,putt:.05,pot:1},n:'Pino Slice',lv:'Da circolo',col:'#3aa0ff',vento:3,aiuto:2},
 {k:'gina',put:'spider',b:'Gina',err:{ang:.064,forza:.07,putt:.029,pot:1.07},n:'Gina Birdie',lv:'Da gara',col:'#8f3df0',vento:4.5,aiuto:1},
 {k:'commenda',put:'blade',b:'Commenda',err:{ang:.045,forza:.048,putt:.018,pot:1.15},n:'Il Commenda',lv:'Da campionato',col:'#12784f',vento:6,aiuto:0}];
// un suggerimento del caddie per ogni buca, al primo colpo
export const CADDIE=['In discesa verso il lago: tieniti corto','Fairway stretto, occhio al bunker a destra','Due bunker ai lati: mira al centro','Gomito secco a destra dopo 200 metri','Il green è un’isola: o dentro o in acqua','Si parte sopra il lago, poi si sale a sinistra','Fuori limite a destra, bosco a sinistra','Par 3 in discesa: basta meno forza','Salita stretta fra due bunker','Il lago difende il green','Lungo par 5, bunker a sinistra','Green piccolo e rialzato','La più dura: lago a destra e gomito a sinistra','Lago a sinistra sul primo colpo','Primo colpo in salita fra gli alberi','Cinque bunker davanti al green','Gomito a destra: stai largo a sinistra','Ultima salita, due bunker a sinistra del green'];
export const simbolo=k=>{const b=BONUS[k];return`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.p}" ${b.s?'fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"':'fill="#fff"'}/></svg>`};

// tempo e ora: p = probabilità quando è a caso, pot/hf/rb/mu = distanza, scorrimento e altezza del rimbalzo, attrito
export const METEO={sole:{n:'Sole',p:55,pot:1,hf:1,rb:1,mu:1},pioggia:{n:'Pioggia',p:28,pot:.95,hf:.72,rb:.65,mu:1.3,d:'Piove: colpi più corti e la palla rotola poco'},neve:{n:'Neve',p:17,pot:.92,hf:.6,rb:.5,mu:1.6,d:'Nevica: colpi più corti, green lento, palla arancione'}};
export const ORE={giorno:{n:'Mezzogiorno',p:46},alba:{n:'Alba',p:27},tramonto:{n:'Tramonto',p:27}};

// danè: moneta di gioco. Si guadagna solo giocando le sfide e si spende in carte
export const DANE={inizio:100,vinta:100,persa:40,amici:30,campo:[1,1.5,2],colpo:{1:0,0:5,[-1]:25,[-2]:60,[-3]:120},asso:150,carta:{c:50,r:110,e:260,l:600}};
export const PACCHI=[{n:'Bustina',d:'1 carta a caso',q:1,p:60},{n:'Pacchetto',d:'3 carte a caso',q:3,p:150},{n:'Pacchetto d’oro',d:'3 carte, almeno una epica o leggendaria',q:3,p:400,oro:1}];
// icone dei menu, tratto su griglia 24
const TRATTI={gruppo:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16.500 11a2.600 2.600 0 1 0 0-5.200M2.500 19c0-3.300 2.300-5.500 5.500-5.500s5.500 2.200 5.500 5.500M16 13.500c3 0 5.300 2 5.500 5.500',piu:'M12 5v14M5 12h14',occhio:'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',su:'M5 15l7-7 7 7',bandiera:'M6 21V3l12 4-12 4M3 21h7',persona:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 3.5-7 8-7s8 2 8 7',sacca:'M7 8h10v13H7zM9 8V3M12 8V2M15 8V4M7 14h10',negozio:'M4 9h16l-1 12H5zM8 9V7a4 4 0 0 1 8 0v2',
 coppa:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8M9 18h6',putt:'M15 3 9 17M5 17h8v3H7a2 2 0 0 1-2-3M19 18a1.6 1.6 0 1 0 .1 0',mirino:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 12h.01',allena:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 mappa:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',sfida:'M8 10a3.5 3.5 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2 20c0-4 2.500-6 6-6s6 2 6 6M15 3.500a3.500 3.500 0 0 1 0 6.500M17 14c3 .5 5 2.500 5 6',cielo:'M8 9a4 4 0 1 1 7-2M8 1v1M2 7h1M4 3l1 1M7 20h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.500 1A3.600 3.600 0 0 0 7 20',luna:'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10',
 pennello:'M20 3 10 13M8 12c-4 0-3 5-6 7 4 2 9 1 9-3.500A3.500 3.500 0 0 0 8 12',qualita:'M5 21v-7M12 21V4M19 21v-11',stella:'M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.8z',ingranaggio:'M4 7h9M19 7h1M4 17h1M11 17h9M16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
 suono:'M4 9v6h4l5 4V5L8 9zM16 9q3 3 0 6M19 6q5 6 0 12',muto:'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',schermo:'M3 4h18v12H3zM8 21h8M12 16v5',aiuto:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.500c-1 .5-1 1-1 2M12 17h.01',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8h.01',dado:'M4 4h16v16H4zM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01',indietro:'M15 4 7 12l8 8',avanti:'M9 5l7 7-7 7',ripresa:'M7 4l12 8-12 8z',moneta:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M10 17V7h3a2.500 2.500 0 0 1 0 6h-3',
 viso:'M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM9 11v1M15 11v1M9 16h6',barba:'M4 5v7c0 6 4 9 8 9s8-3 8-9V5M4 11c3 0 4-2 8-2s5 2 8 2M9 14h6',cappello:'M4 15a8 8 0 0 1 16 0zM12 7V5M14 15c4 0 7 1 8 3h-9',maglia:'M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4c-1 3-7 3-8 0',pantaloni:'M6 3h12l1 18h-5l-2-11-2 11H5z',guanto:'M7 21v-6L4 11l2-2 2 2V5a1.500 1.500 0 0 1 3 0V3.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v10l-1 6z',festa:'M3 21 8 8l8 8zM14 3v3M20 4l-3 3M21 10h-3M11 5l1 2M18 14l2 1'};
export const icona=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TRATTI[k]}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
