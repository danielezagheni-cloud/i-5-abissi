// Set epici e mappe segrete. Ogni mappa custodisce i pezzi del proprio set.
export const SETS={
  drago:{n:'Stirpe del Drago',of:'del Drago Primo',arma:'Zanna del Drago Primo',c:'#ff4a2a',pow:'scoppio',d7:'Ogni sesto colpo erutta in un\'esplosione di fuoco.',aff:['rigen','furto']},
  inverno:{n:'Inverno Eterno',of:'dell\'Inverno Eterno',arma:'Artiglio dell\'Inverno Eterno',c:'#5fe8ff',pow:'fretta',d7:'I colpi hanno il 25% di probabilità di congelare per 1,2 s.',aff:['rigen','rigen']},
  tempesta:{n:'Tempesta Primordiale',of:'della Tempesta Primordiale',arma:'Collera della Tempesta',c:'#7c7bff',pow:'catena',d7:'I fulmini a catena scattano nel 40% dei colpi.',aff:['passo','furto']},
  sangue:{n:'Sangue Antico',of:'del Sangue Antico',arma:'Sete del Sangue Antico',c:'#ff2050',pow:'sete',d7:'Sotto metà vita infliggi +30% danni; ogni colpo cura lo 0,5% della vita.',aff:['furto','furto']},
  alba:{n:'Alba Sacra',of:'dell\'Alba Sacra',arma:'Giuramento dell\'Alba',c:'#ffe27a',pow:'gemello',d7:'Ogni 10 s una barriera di luce assorbe danni pari al 20% della tua vita.',aff:['rigen','oro']}};
export const SKEYS=Object.keys(SETS);
// bonus cumulativi: 2 pezzi, 4 pezzi, set completo (moltiplicatori)
export const SB={hp2:1.05,arm2:1.06,dm7:1.3,hp7:1.12,arm7:1.33};
export const setCount=eq=>{const o={};for(const i of Object.values(eq))if(i?.set)o[i.set]=(o[i.set]||0)+1;return o};
// mappe: like = ambientazione da cui prendono la vegetazione
export const SECRET={
  drago:{name:'Nido del Drago',sub:'L\'oro ribolle ancora',like:2,elite:1,boss:'signore',bn:'Vharak, Sangue di Drago',torch:0xffb040,fog:0x0c0402,slab:'#75625a',grout:'#ffa818',stone:'#7a5a50',sky:0x6a5a80,gnd:0x803a10,moon:0xc8b4e0,key:0xffd8a0,pl:0xffb870,banner:'#c89018',gl:1.25,crys:'#d08a18',mobs:['ardente','segugio','cultista','diavoletto','bruto'],col:'colonna',big:'uova',deco:['mucchio','mucchio','ossa','lava']},
  inverno:{name:'Cuore dell\'Inverno',sub:'Qui il tempo si è fermato',like:3,elite:0,boss:'jarl',bn:'Skadir, Cuore di Ghiaccio',torch:0x60ffe8,fog:0x03100f,slab:'#7f9aa6',grout:'#18e8d0',stone:'#74909c',sky:0x5a86b0,gnd:0x1c3c50,moon:0xd8f0ff,key:0xf0fff8,pl:0xd0f4ff,banner:'#0e7c84',gl:1.05,ex:.85,crys:'#60f0e0',mobs:['draugr','gelida','sciamano','lupo','yeti'],col:'cristallo',big:'cristalli',deco:['neve']},
  tempesta:{name:'Occhio della Tempesta',sub:'Il tuono non smette mai',like:4,elite:0,boss:'vuoto',bn:'Zefirax, Occhio del Ciclone',torch:0x6090ff,fog:0x02050f,slab:'#6e7488',grout:'#2060ff',stone:'#6a7088',sky:0x586098,gnd:0x20284c,moon:0xd8dcff,key:0xe8ecff,pl:0xc8d0ff,banner:'#2038b0',gl:1.5,crys:'#4a80ff',mobs:['guardiano','occhio','tessitore','ombra','colosso'],col:'obelisco',big:'parafulmine',deco:['runa']},
  sangue:{name:'Altare del Sangue',sub:'Le pietre hanno sete',like:4,elite:2,boss:'carnefice',bn:'Morvane il Dissanguato',torch:0xff5a48,fog:0x0c0104,slab:'#74666a',grout:'#d00820',stone:'#6e5e62',sky:0x60587c,gnd:0x3c1820,moon:0xc0b8e0,key:0xffd0c0,pl:0xffa088,banner:'#800818',gl:1.15,crys:'#ff1838',mobs:['scheletro','zombi','spettro','arciere','abominio'],col:'colonna',big:'vasca',deco:['ossa']},
  alba:{name:'Cattedrale dell\'Alba',sub:'Una luce che non perdona',like:0,elite:3,boss:'reossa',bn:'Aurelio, il Martire Dorato',torch:0xffe080,fog:0x100d06,slab:'#b0a68e',grout:'#ffc850',stone:'#a89c84',sky:0xa09880,gnd:0x5a4418,moon:0xfff0c8,key:0xfff4dc,pl:0xffe0a0,banner:'#d8a828',gl:1.1,ex:.85,mobs:['scheletro','guardiano','strega','arciere','colosso'],col:'colonna',big:'sole',deco:['mucchio']}};
