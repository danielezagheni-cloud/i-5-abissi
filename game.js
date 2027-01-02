// I 5 Abissi: ciclo di gioco, combattimento, IA, salvataggi.
import * as THREE from 'three';
import {Bassotto} from './cane.js';
import {Gino} from './gino.js';
import {rnd,ri,pick,clamp,CLASSES,SKILLS,ENEMIES,ELITE,xpNeed,hpScale,dmgScale,orda,bossK,mischia,DIFF,MISTERO,sfida,RIS,MAGIA,ACETO,POZ,SERIE,SERIET,RIPOSO,MISCHIAV,CAPO,forzaDi,RISK,RISE,costo,PORTALE,portK,pianoDi,SKMAX,GINO,PROVA,makeItem,RAR,POWERS,SLOTS,score,biomeOf,fixSave,lookOf,ORB,ORO,CANE,CANEV,caneSt,makeEpic,makeMis,reveal,rc,LAST,FLOORS,local} from './data.js';
import {Rig,Wolf,MAT,prop,B} from './models.js';
import {N,generate,bfs,buildMesh} from './dungeon.js';
import * as F from './fx.js';
import {Q,envMap,refreshMats} from './mat.js';
import {Post} from './post.js';
import {wcol} from './aura.js';
import {SETS,SKEYS,SB,SECRET,setCount} from './sets.js';
import {portal,stepPortals} from './portal.js';
import {install} from './mostri.js';install();
import {initAudio,sfx,setAudio,suspend} from './audio.js';
import * as UI from './ui.js';
const {$}=UI;

const store={get(k,d){try{return JSON.parse(localStorage.getItem('abisso.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('abisso.'+k,JSON.stringify(v))}catch{}}};
const G=window.abisso={S:null,D:null,L:null,hero:null,en:[],proj:[],zones:[],drops:[],things:[],pets:[],opt:{sound:true,vib:true,hq:true,...store.get('opt',{})},paused:true,screen:null,time:0,shake:0};

// ───── scena ─────
const ren=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const post=new Post(ren);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,2,1,60);F.setScene(scene);
scene.fog=new THREE.Fog(0,16,30);
const hemi=new THREE.HemisphereLight(0x8090c0,0x201818,.7),sun=new THREE.DirectionalLight(0x9fb0ff,.75),lamp=new THREE.PointLight(0xffb070,16,13,1.3);
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});sun.shadow.bias=-.002;sun.shadow.normalBias=.04;sun.shadow.radius=3;
scene.add(hemi,sun,sun.target,lamp);
const torches=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xff9a45,0,9,1.4);scene.add(l);return l});
const flash=new THREE.PointLight(0xffffff,0,10,1.3);scene.add(flash);const wLight=new THREE.PointLight(0xff7a20,0,6.5,1.5);scene.add(wLight);
let world=new THREE.Group();scene.add(world);
const ov=$('#ov'),cx=ov.getContext('2d'),mc=$('#map').getContext('2d');let W=1,H=1,pr=1,prMax=1;
function quality(){prMax=Math.min(devicePixelRatio||1,G.opt.hq?1.75:1);pr=prMax;sun.castShadow=G.opt.hq;ren.shadowMap.enabled=G.opt.hq;Q.lite=!G.opt.hq;post.on=post.ok&&G.opt.hq;torches.forEach((t,i)=>t.visible=G.opt.hq||i<2);refreshMats();resize()}
function resize(){W=innerWidth;H=innerHeight;ren.setPixelRatio(pr);ren.setSize(W,H,false);post.size(Math.round(W*pr),Math.round(H*pr));const d=Math.min(devicePixelRatio||1,2);ov.width=W*d;ov.height=H*d;cx.setTransform(d,0,0,d,0,0);cam.aspect=W/H;cam.updateProjectionMatrix();F.pmat.uniforms.h.value=H*pr/(2*Math.tan(cam.fov*Math.PI/360))}
addEventListener('resize',resize);

// ───── statistiche ─────
function derive(S){
  const C=CLASSES[S.cls],a={...S.attr},t={danno:0,crit:0,critd:0,vel:0,furto:0,rigen:0,passo:0,oro:0},pow=new Set();let arm=C.armor,min=3,max=5;
  for(const it of Object.values(S.eq)){if(!it)continue;if(it.min){min=it.min;max=it.max}arm+=it.arm||0;if(it.pow)pow.add(it.pow);for(const k in it.aff)if(k in a)a[k]+=it.aff[k];else t[k]+=it.aff[k]}
  let mh=1,ma=1,md=1,set=null;const sc=setCount(S.eq);for(const k in sc){if(sc[k]>=2){mh*=SB.hp2;ma*=SB.arm2}if(sc[k]>=4)pow.add(SETS[k].pow);if(sc[k]===7){set=k;for(const p in POWERS)pow.add(p);mh*=SB.hp7;ma*=SB.arm7;md*=SB.dm7}}
  const D={attr:a,min,max,pow,set,armor:(arm+a.forza*.4)*ma*(C.armk||1),hp:Math.round((50+a.vitalita*6+S.lvl*12)*mh*(C.hpk||1)),dm:(1+(C.main2?(a[C.main]+a[C.main2])*.9:a[C.main])*.015)*(1+t.danno/100)*C.mult*md,crit:Math.min(.7,.05+t.crit/100+a.destrezza*.0005),critd:.5+t.critd/100,
    aspd:C.aspd*(1+Math.min(60,t.vel)/100),furto:t.furto,rigen:t.rigen+1+S.lvl*.15,speed:C.speed*(1+Math.min(35,t.passo)/100),oro:t.oro,cdr:pow.has('fretta')?.75:1,sk:{}};for(const it of Object.values(S.eq))if(it?.sk)D.sk[it.sk[0]]=Math.min(SKMAX,(D.sk[it.sk[0]]||0)+it.sk[1]);
  D.dps=(min+max)/2*D.dm*D.aspd*(1+D.crit*D.critd);return D}
G.derive=derive;// profondità effettiva: dopo aver finito il viaggio si ricomincia più in alto
G.depth=()=>G.S.floor+LAST*(G.S.giro||0);
G.recalc=()=>{G.D=derive(G.S);const h=G.hero;if(h){h.hp=Math.min(h.hp,G.D.hp);const k=JSON.stringify(lookOf(G.S.eq));if(h.look!==k){h.look=k;const o=h.rig;h.rig=new Rig(G.S.cls,1,lookOf(G.S.eq));h.rig.obj.position.copy(o.obj.position);h.rig.obj.rotation.copy(o.obj.rotation);o.dispose();world.add(h.rig.obj)}}};
G.reduct=()=>G.D.armor/(G.D.armor+45+22*G.depth());
// il valore ha un tetto: comprare fagotti per rivenderli non deve rendere
G.mystery=()=>{const it=makeItem(G.depth()+1,G.S.cls,0,rnd()<.06?3:rnd()<.32?2:1);it.val=Math.min(it.val,[0,400,640,1200][it.q]);return it};
function newSave(cls,dif=1){const S={v:1,dif,perg:0,cls,lvl:1,xp:0,gold:20,pot:3,pm:1,pf:0,attr:{...CLASSES[cls].attr},pts:0,slots:[0,1,2,3],skill:[1,1,1,1,1,1],sp:0,eq:{},bag:[],floor:1,deep:1,kills:0,won:0};
  S.eq.arma=makeItem(1,cls,0,0,'arma');S.eq.armatura=makeItem(1,cls,0,0,'armatura');
  if(PROVA&&cls==='denni'){S.lvl=15;S.sp=0;S.skill=[4,4,3,3,3,3];S.attr.forza+=11;S.attr.intelletto+=10;S.attr.vitalita+=21;S.floor=S.deep=11;S.gold=3000;S.pot=8;S.slots=[0,3,4,5];S.kills=1;for(const k in SLOTS)S.eq[k]=makeItem(11,cls,0,2,k)}return S}
const saves=()=>store.get('saves',{});
G.save=()=>{if(!G.S)return;const s=saves();s[G.S.cls]=G.S;store.set('saves',s)};
G.setOpt=(k,v)=>{G.opt[k]=v;store.set('opt',G.opt);if(k==='sound')setAudio(v);if(k==='hq')quality()};
const vib=n=>{if(G.opt.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch{}};

// ───── piano ─────
const solid=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);return i<0||j<0||i>=N||j>=N||G.L.g[j*N+i]!==0};
const isWall=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);return i<0||j<0||i>=N||j>=N||G.L.g[j*N+i]===1};
const free=(x,z,r)=>!solid(x-r,z-r)&&!solid(x+r,z-r)&&!solid(x-r,z+r)&&!solid(x+r,z+r);
function move(a,dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3));let ok=true;for(let i=0;i<n;i++){if(free(a.x+dx/n,a.z,a.r))a.x+=dx/n;else ok=false;if(free(a.x,a.z+dz/n,a.r))a.z+=dz/n;else ok=false}return ok}
function los(x0,z0,x1,z1,f=isWall){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.1);for(let i=1;i<n;i++)if(f(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const flow=new Int16Array(N*N);let flowC=-1;
function addTo(o,x,z,rot=0){o.position.set(x,0,z);o.rotation.y=rot;world.add(o);return o}
function clearWorld(){F.clearFx();G.map3d?.userData.dispose();scene.remove(world);world=new THREE.Group();scene.add(world);G.hero?.rig.dispose();for(const e of G.en||[])e.rig.dispose();for(const p of G.pets||[])p.rig?.dispose();for(const k of['en','proj','zones','drops','things','pets'])G[k]=[];G.boss=null;G.oro=null;G.near=null;G.map3d=null}
// ───── mappe segrete ─────
const pieces=s=>[...Object.values(G.S.eq),...G.S.bag].filter(i=>i?.set===s).map(i=>i.slot);
// di preferenza il pezzo che manca ancora al set
function epicOf(s){const K=Object.keys(SLOTS),gr=G.drops.filter(d=>d.v?.set===s).map(d=>d.v.slot),have=[...pieces(s),...gr],m=K.filter(k=>!have.includes(k)),a=K.filter(k=>!gr.includes(k));return makeEpic(G.depth()+2,G.S.cls,s,pick(m.length?m:a.length?a:K))}
function openPortal(x,z){const st=SKEYS.filter(k=>{const n=new Set(pieces(k)).size;return n&&n<7}),s=st.length&&rnd()<.6?pick(st):pick(SKEYS),T=SETS[s],piu=ri(...PORTALE.liv),m=addTo(portal(T.c),x,z);G.L.segr=0;G.S.noseg=0;
  G.things.push({k:'segreto',set:s,piu,x,z,m,reach:1.9,label:`Entra: ${SECRET[s].name} (mostri di livello ${G.S.lvl+piu})`});sfx('portal');vib(120);G.shake=.6;F.shock(x,z,4,T.c,.9);F.burst(x,1.6,z,40,T.c,5,.35,1,0);UI.banner('Si è aperto un portale segreto','Dentro ti aspettano mostri più forti di te e tanto oro')}
function enterSecret(t){const h=G.hero;for(const p of[...G.proj,...G.pets]){p.rig?.dispose();world.remove(p.k&&p.o?p.o:p.m)}F.clearFx();scene.remove(world);
  G.things.splice(G.things.indexOf(t),1);world.remove(t.m);G.stash={world,en:G.en,things:G.things,drops:G.drops,L:G.L,map3d:G.map3d,lit:G.lit,oro:G.oro,x:h.x,z:h.z};G.oro=null;
  for(const k of['en','proj','zones','drops','things','pets'])G[k]=[];world=new THREE.Group();scene.add(world);G.sec={...SECRET[t.set],set:t.set,lvl:G.S.lvl+(t.piu||1)};loadFloor(h)}
function leaveSecret(){const s=G.stash,h=G.hero;G.hero=null;clearWorld();scene.remove(world);world=s.world;scene.add(world);for(const k of['en','things','drops','L','map3d','lit'])G[k]=s[k];G.hero=h;G.oro=s.oro;G.stash=G.sec=null;h.x=s.x;h.z=s.z;h.inv=1.5;h.mode=null;h.atk=-1;h.rig.new=true;world.add(h.rig.obj);setBiome(G.L.biome);flowC=-1;cam.userData.x=h.x;cam.userData.z=h.z;UI.resetHud();UI.setupHud();G.save()}
function dropStash(){const s=G.stash;if(s){s.map3d.userData.dispose();for(const e of s.en)e.rig.dispose()}G.stash=G.sec=null}
G.openPortal=openPortal;G.enterSecret=enterSecret;G.leaveSecret=leaveSecret;G.epicOf=epicOf;
// ───── leve: tutte e due aprono il portale del piano ─────
const levers=()=>G.things.filter(t=>t.k==='leva'),pulled=()=>levers().filter(t=>t.on).length;
function setLever(t,on){for(const m of t.sw)world.remove(m);t.sw=[prop(on?'levaSi':'levaNo'),prop(on?'cerchioSi':'cerchioNo')];for(const m of t.sw)addTo(m,t.x,t.z,m===t.sw[0]?Math.PI/4:0);t.sw[0].position.y=.74;t.sw[0].rotation.order='YXZ';t.sw[0].rotation.x=-.75}
function pullLever(t){if(t.on)return;t.on=1;t.label='';t.a=0;setLever(t,1);const n=pulled(),p=G.things.find(o=>o.k==='scala');sfx('leva');vib(70);G.shake=.3;F.shock(t.x,t.z,3,0x4aff5a,.6);F.burst(t.x,1.4,t.z,26,'#6aff7a',3.5,.3,.8,0);
  if(n<2){p.label=`Portale chiuso: leve ${n} su 2`;UI.banner('Prima leva sbloccata','L\'altra è dalla parte opposta della mappa')}
  else{p.lock=0;p.label=p.open;world.remove(p.m);p.m=addTo(prop('portale'),p.x,p.z);sfx('portal',.5);UI.banner('Il portale è aperto','Lo trovi segnato sulla mappa')}}
// ───── razziatore d'oro ─────
function spawnOro(){const h=G.hero;let x=h.x,z=h.z;for(let i=0;i<80;i++){const a=rnd(6.28),d=rnd(3.5,7),X=h.x+Math.cos(a)*d,Z=h.z+Math.sin(a)*d;if(!solid(X,Z)&&free(X,Z,.9)&&los(h.x,h.z,X,Z,solid)){x=X;z=Z;break}}
  const e=spawn('dorato',x,z);e.max=e.hp=clamp(e.max,G.D.dps*(12+G.S.lvl*1.4),G.D.dps*(20+G.S.lvl*2));e.awake=true;e.left=ORO.t;e.cd=1.2;e.yaw=ang(e,h);G.oro=e;sfx('oro');vib(150);G.shake=.5;F.shock(x,z,5,0xffd040,.9);F.burst(x,1.2,z,60,'#ffd040',6,.35,1.1,3);UI.banner('Razziatore d\'Oro!',`Abbattilo entro ${ORO.t} secondi: lascia 5 oggetti leggendari o epici`)}
function stepOro(dt){const e=G.oro;if(!e)return;if(e.hp<=0){G.oro=null;return}e.left-=dt;if(rnd()<dt*30)F.part(e.x+rnd(-.9,.9),rnd(.2,2.6),e.z+rnd(-.9,.9),0,rnd(.3,1),0,'#ffe070',rnd(.12,.26),.7);
  if(e.left<=0){F.shock(e.x,e.z,4,0xffd040,.7);F.burst(e.x,1.3,e.z,60,'#ffd040',5,.35,1,0);sfx('fuga');UI.toast('Il Razziatore d\'Oro è svanito','#ffd040');e.rig.dispose();G.en.splice(G.en.indexOf(e),1);G.oro=null}}
function lootOro(e){const S=G.S,K=SKEYS.filter(k=>{const n=new Set(pieces(k)).size;return n&&n<7});for(let i=0;i<5;i++){const a=i*1.257,x=e.x+Math.cos(a)*1.5,z=e.z+Math.sin(a)*1.5,ok=free(x,z,.3);drop('item',ok?x:e.x,ok?z:e.z,rnd()<G.dif.ep?epicOf(pick(K.length?K:SKEYS)):makeItem(G.depth()+2,S.cls,0,3))}
  for(let i=0;i<12;i++)drop('oro',e.x,e.z,Math.round(rnd(8,16)*(1+G.depth()*.45)));F.burst(e.x,1.4,e.z,80,'#ffd040',7,.4,1.3,5);F.shock(e.x,e.z,6,0xffd040,1);G.shake=.8;G.slow=.7}
Object.assign(G,{pullLever,spawnOro,pulled});
G.pieces=pieces;
const loot=(f,luck,force=-1)=>rnd()<MISTERO?makeMis(f):makeItem(f,G.S.cls,luck,force);G.loot=loot;
function setBiome(b){scene.background=new THREE.Color(b.fog);scene.fog.color.set(b.fog);hemi.color.set(b.sky);hemi.groundColor.set(b.gnd);sun.color.set(b.moon);lamp.color.set(b.key);torches.forEach(t=>t.color.set(b.pl));scene.environment=envMap(ren,b);scene.environmentIntensity=.6;ren.toneMappingExposure=1.05*(b.ex||1)}
function loadFloor(keep){G.dif=DIFF[G.S.dif]||DIFF[1];const sec=G.sec;
  if(!keep)clearWorld();const S=G.S,L=G.L=generate(S.floor,sec);
  if(!sec&&!L.boss&&S.floor>2){const nw=S.floor+LAST*(S.giro||0)>(S.segF||0);if(nw)S.segF=G.depth();if(rnd()<.12+.07*(S.noseg||0))L.segr=ri(4,16);if(nw)S.noseg=(S.noseg||0)+1;if(nw&&rnd()<ORO.p)L.dor=ri(5,18)}
  S.deep=Math.max(S.deep,S.floor);
  world.add(G.map3d=buildMesh(L));G.lit=[...L.lights,...L.wl];setBiome(L.biome);L.seen=new Uint8Array(N*N);flowC=-1;
  for(const p of L.props)addTo(prop(p.k),p.x,p.z,p.rot);
  const s=L.start,e=L.end;
  const rig=keep?keep.rig:new Rig(S.cls,1,lookOf(S.eq));world.add(rig.obj);
  if(keep)Object.assign(keep,{x:s.cx,z:s.cz,vx:0,vz:0,mode:null,atk:-1,inv:1.5});else G.hero={rig,look:JSON.stringify(lookOf(S.eq)),x:s.cx,z:s.cz,r:.32,yaw:Math.PI/4,vx:0,vz:0,hp:G.D.hp,res:S.cls==='guerriero'?30:100,cd:[0,0,0,0,0,0],potCd:0,atk:-1,fired:0,mode:null,mt:0,buffs:[],hurtT:0,inv:1};
  // mercante
  if(sec){const g=addTo(portal('#ff9a3a',true),s.cx-2,s.cz-2);G.things.push({k:'uscita',x:s.cx-2,z:s.cz-2,reach:1.7,label:'Torna nell\'abisso',m:g})}
  else{const m=new Rig('mercante');world.add(m.obj);m.obj.position.set(s.cx+2,0,s.cz-2);m.obj.rotation.y=.4;
  G.things.push({k:'mercante',x:s.cx+2,z:s.cz-2,reach:2,label:'Parla',rig:m,r:.5})}
  const pt=addTo(sec?portal('#ff9a3a',true):prop('portale'),e.cx,L.boss?e.z+4:e.cz);pt.visible=!L.boss;
  G.things.push({k:'scala',x:e.cx,z:pt.position.z,reach:1.7,label:sec?'Torna nell\'abisso':S.floor===LAST?'Ricomincia il viaggio':local(S.floor)===FLOORS?'Entra: '+biomeOf(S.floor+1).name:'Scendi al piano '+(local(S.floor)+1),m:pt,off:L.boss});
  if(L.leve){const p=G.things.at(-1);p.open=p.label;p.lock=1;p.label='Portale chiuso: leve 0 su 2';world.remove(p.m);p.m=addTo(prop('portaleSpento'),p.x,p.z)}
  const spot=r=>{for(let i=0;i<60;i++){const x=rnd(r.x+1.2,r.x+r.w-1.2),z=rnd(r.z+1.2,r.z+r.h-1.2);if(!solid(x,z)&&free(x,z,.6)&&!G.things.some(t=>Math.hypot(t.x-x,t.z-z)<2))return{x,z}}return null};
  // leva al centro di una casella con tutte le 8 vicine libere: ci si gira sempre intorno
  const ampio=r=>{const c=[];for(let z=Math.ceil(r.z);z<r.z+r.h;z++)for(let x=Math.ceil(r.x);x<r.x+r.w;x++){let ok=!G.things.some(t=>Math.hypot(t.x-x-.5,t.z-z-.5)<2.2);for(let a=-1;a<2&&ok;a++)for(let b=-1;b<2;b++)if(L.g[(z+a)*N+x+b]!==0)ok=false;if(ok)c.push({x:x+.5,z:z+.5})}return c.length?pick(c):null};
  for(const r of L.leve||[]){const w=ampio(r),q=w||spot(r)||{x:Math.floor(r.cx)+.5,z:Math.floor(r.cz)+.5};addTo(prop('levaBase'),q.x,q.z,Math.PI/4);const t={k:'leva',...q,r:w?.5:0,reach:1.7,label:'Tira la leva',sw:[]};G.things.push(t);setLever(t,0)}
  for(const r of L.rooms){
    if(r.start)continue;
    if(L.boss&&r.end){G.boss=spawn(sec||local(S.floor)===FLOORS?L.biome.boss:L.biome.mid,r.cx,r.cz);continue}
    const inside=(x,z)=>!solid(x,z)&&free(x,z,.5);
    const n=Math.round(clamp(r.w*r.h/22+Math.min(S.floor,10)*.25,3,9)*orda(S.floor));
    const pool=L.biome.mobs.map(k=>[k,ENEMIES[k]]).filter(([,d])=>sec||local(S.floor)>=d.min);
    for(let i=0;i<n;i++){let t=rnd(pool.reduce((a,p)=>a+p[1].w,0)),k;for(const p of pool){k=p[0];if((t-=p[1].w)<0)break}
      const q=spot(r);if(!q)continue;const c=ENEMIES[k].pack||1;for(let j=0;j<c;j++){const x=q.x+(j?rnd(-1,1):0),z=q.z+(j?rnd(-1,1):0);if(inside(x,z))spawn(k,x,z)}i+=c>1?1:0}
    if(!sec&&S.floor>1&&n>=5&&rnd()<CAPO.p){const c=G.en.filter(e=>!e.capo&&!e.E&&!e.d.boss&&!e.d.pack&&e.x>r.x&&e.x<r.x+r.w&&e.z>r.z&&e.z<r.z+r.h);if(c.length)fareCapo(pick(c))}
    if(sec||rnd()<.22+Math.min(S.floor,12)*.02){const q=spot(r);if(q)spawn(pick(pool)[0],q.x,q.z,sec&&rnd()<.5?sec.elite:ri(0,3))}
    for(let i=ri(0,3);i--;){const q=spot(r);if(q)G.things.push({k:'barile',...q,m:addTo(prop('barile'),q.x,q.z),r:.34})}
    if(rnd()<(sec?.6:.38)){const q=spot(r);if(q){const o=new THREE.Group(),lid=prop('coperchio');lid.position.set(0,.4,-.275);o.add(prop('cassa'),lid);addTo(o,q.x,q.z,Math.PI/4);G.things.push({k:'cassa',...q,m:o,lid,r:.5,reach:1.3})}}
    if(rnd()<.16){const q=spot(r);if(q)G.things.push({k:'altare',...q,m:addTo(prop('altare'),q.x,q.z),r:.62,reach:1.7,label:'Prega'})}
  }
  cam.userData.x=G.hero.x;cam.userData.z=G.hero.z;UI.resetHud();UI.setupHud();$('#hud').hidden=false;
  if(sec)UI.banner(sec.name,`${sec.sub}. Mostri di livello ${sec.lvl}`);else UI.banner(L.boss?ENEMIES[G.boss.k].name:L.biome.name,L.boss?'Ti aspetta in fondo alla sala':local(S.floor)===1?L.biome.sub:`Piano ${local(S.floor)} di ${FLOORS}`);G.serie={n:0,t:0};if(!sec&&!keep&&S.floor>1)setTimeout(()=>{if(G.S!==S||G.screen==='menu'||G.L!==L)return;const a=G.forza(),b=G.forzaC(),d=G.debole();if(a<b*.9)UI.toast(`Forza ${UI.fmt(a)}, consigliata ${UI.fmt(b)}. Il punto debole: ${SLOTS[d.k].toLowerCase()}${d.it?'':' mancante'}. Orsolo può aiutarti`,'#ff9a6a');else UI.toast(`Forza ${UI.fmt(a)}, consigliata ${UI.fmt(b)}: sei pronto`,'#8fe87a')},1900);G.save()}
function fade(f){const e=$('#fade');e.style.opacity=1;G.busy=true;setTimeout(()=>{f();G.busy=false;e.style.opacity=0},470)}

function spawn(k,x,z,elite=-1){
  const d=ENEMIES[k],sc=G.sec,f=sc?clamp(pianoDi(sc.lvl),G.depth()+1,G.depth()+8):G.depth(),E=ELITE[elite],sb=sc&&d.boss,rig=new Rig(k,E?1.25:sb?1.2:1);world.add(rig.obj);
  const e={k,d,rig,x,z,r:d.r,yaw:rnd(6),hp:0,max:0,lvl:sc?sc.lvl:0,dmg:d.dmg*dmgScale(f)*sfida(G.dif,G.S.cls,f,1)*(E?1.3:1)*(sc?portK(PORTALE.dmg,G.depth())*(sb?.95:1):1)*(d.boss?bossK(f):1),speed:d.speed*rnd(.93,1.07)*(E?.k==='veloce'?1.45:1),E,name:sb?`${sc.bn}, Lv ${sc.lvl}`:E?`${d.name} ${E.n}${sc?`, Lv ${sc.lvl}`:''}`:d.name,st:0,t:rnd(1),cd:rnd(.5),awake:false,fz:0,fl:0,kx:0,kz:0,ab:3,ph:0};
  e.max=e.hp=d.hp*hpScale(f)*sfida(G.dif,G.S.cls,f,0)*(E?(E.k==='corazzato'?5.5:3.4):1)*(sc?portK(PORTALE.hp,G.depth())*(sb?.85:1):1)*(d.boss?.8:1);e.base=E?MAT.elite[elite]:sb?MAT.elite[sc.elite]:MAT.base;rig.setMat(e.base);rig.obj.visible=false;G.en.push(e);return e}

// ───── danni ─────
const buff=n=>G.hero.buffs.find(b=>b.k===n);
function addBuff(k,n,t,v){const o=buff(k);if(o)Object.assign(o,{t,v});else G.hero.buffs.push({k,n,t,v})}
function strike(e,mult,o={}){
  if(e.hp<=0)return;const D=G.D,h=G.hero;let d=rnd(D.min,D.max)*D.dm*mult;const cr=rnd()<D.crit;if(cr)d*=1+D.critd;
  if(!o.dot)G.calma=0;{const g=grado();if(g)d*=1+g[2]}if(CLASSES[G.S.cls].scorza&&!o.dot&&!o.chain&&!(h.sg>G.time)){h.sg=G.time+.3;let n=0;for(const q of G.en)if(q.hp>0&&q.awake&&dist(q,h)<3.6+q.r)n++;const v=D.hp*MISCHIAV*Math.min(8,n);if(h.hp<D.hp){h.hp=Math.min(D.hp,h.hp+v);if(n>2)F.part(h.x+rnd(-.4,.4),rnd(.8,1.6),h.z+rnd(-.4,.4),0,1.2,0,'#ff5a5a',.24,.5)}}
  for(const b of h.buffs)if(b.dmg)d*=1+b.v;if(e.mal>G.time)d*=1+e.malv;if(D.set==='sangue'){if(h.hp<D.hp*.5)d*=1.3;if(!o.dot)h.hp=Math.min(D.hp,h.hp+D.hp*.005*(o.leech??1))}if(e.E?.k==='corazzato')d*=.75;
  if(G.S.cls==='denni'&&e.fz>0&&!o.dot&&!o.fz){d*=1.5;if(!(e.cr>G.time)){e.cr=G.time+.6;F.text(e.x,2.5*e.rig.S,e.z,'CRUNCH!','#c8ff6a',1);F.burst(e.x,1,e.z,10,'#b8fff0',4,.2,.5,7);sfx('crunch')}}
  e.hp-=d;e.fl=.09;wake(e);
  F.text(e.x,1.9*e.rig.S,e.z,UI.fmt(d),cr?'#ffd23a':o.col||'#fff',cr);sfx(o.sn||((o.col?'hit':{guerriero:'spada',maga:'brucia',cacciatrice:'dardo',negromante:'osso',ladro:'lama',denni:'sberla'}[G.S.cls]||'spada')+(cr&&!o.col?'crit':'')).replace(/^hit$/,cr?'crit':'hit'));
  F.burst(e.x,1*e.rig.S,e.z,cr?9:5,e.d.bl||'#a01010',3,.17,.45);
  if(o.fz&&!e.d.boss&&!e.d.oro)e.fz=Math.max(e.fz,o.fz);if(o.stun&&!e.d.boss&&!e.d.oro){e.st=2;e.t=o.stun}
  const kb=(o.kb??.8)/(e.r*3);if(!e.d.boss&&!e.d.oro){const a=o.from?ang(o.from,e):ang(h,e);e.kx+=Math.sin(a)*kb*6;e.kz+=Math.cos(a)*kb*6}
  if(D.furto&&!o.dot)h.hp=Math.min(D.hp,h.hp+D.furto*(o.leech??1));
  if(D.pow.has('catena')&&!o.chain&&rnd()<(D.set==='tempesta'?.4:.2))chain(e,mult*.5);
  if(D.set==='inverno'&&!o.chain&&!e.d.boss&&!e.d.oro&&rnd()<.25){e.fz=Math.max(e.fz,1.2);F.burst(e.x,.9,e.z,8,'#a8f0ff',2.5,.25,.5)}
  if(D.set==='drago'&&!o.chain&&(G.dr=(G.dr||0)+1)%6===0){boom(e.x,e.z,2.6,'#ff5a18');for(const q of[...G.en])if(q!==e&&q.hp>0&&dist(q,e)<2.6+q.r)strike(q,.8,{from:e,col:'#ff9a50',chain:1});if(e.hp>0)strike(e,.8,{col:'#ff9a50',chain:1})}
  {const v=buff('tossina');if(v&&!o.dot&&!o.chain&&!(e.tox>G.time)&&e.hp>0){e.tox=G.time+3;for(let i=1;i<=6;i++)G.zones.push({t:i*.5,f:()=>{if(e.hp>0){strike(e,v.v,{dot:1,chain:1,kb:0,col:'#a4ff5a',sn:'morso'});F.burst(e.x,1,e.z,4,'#8cff4a',1.5,.25,.5,0)}}})}}
  if(cr)G.shake=Math.max(G.shake,.12);
  if(e.hp<=0)die(e)}
function chain(e,m){let a=e;const hit=new Set([e]);sfx('zap');for(let i=0;i<3;i++){let b=null,q=4.5;for(const o of G.en)if(!hit.has(o)&&o.hp>0&&dist(a,o)<q){q=dist(a,o);b=o}if(!b)break;F.bolt(a.x,1,a.z,b.x,1,b.z,'#9fd8ff');hit.add(b);strike(b,m,{chain:1,col:'#9fd8ff',kb:.1});a=b}}
function wake(e){if(e.awake)return;e.awake=true;if(e.d.boss){sfx('roar');G.shake=.5;UI.banner(e.name)}for(const o of G.en)if(!o.awake&&dist(o,e)<4.5)o.awake=true}
function die(e){
  const S=G.S,D=G.D,h=G.hero,f=G.depth();S.kills++;e.dead=0;serie();if(e.capo){world.remove(e.cor,e.an);cadeCapo(e)}if(S.cls==='negromante'){G.corpi=(G.corpi||[]).filter(c=>c.t>G.time);G.corpi.push({x:e.x,z:e.z,t:G.time+14,L:G.L})}if(!e.d.oro)h.res=Math.min(100,h.res+(e.E||e.d.boss?RISE:RISK));sfx('die');F.blood(e.x,e.z,e.d.bl?new THREE.Color(e.d.bl).multiplyScalar(.2):0x4a0607,e.r*2.2);F.burst(e.x,.9,e.z,14,e.E?'#'+e.E.c.toString(16).padStart(6,'0'):'#7a1512',4,.22,.7);
  gainXp(G.dif.xp*e.d.xp*Math.pow(1.19,f-1)/(e.d.boss||e.E?1:orda(S.floor))*(e.E?3.5:1)*(G.sec?PORTALE.xp:1));if(G.L.segr>0&&--G.L.segr===0)openPortal(e.x,e.z);if(G.L.dor>0&&--G.L.dor===0)spawnOro();if(e.d.oro)lootOro(e);
  if(D.pow.has('sete'))h.hp=Math.min(D.hp,h.hp+D.hp*.04);
  if(D.pow.has('scoppio')){F.shock(e.x,e.z,2.6,0xff7a2b);F.burst(e.x,.6,e.z,14,'#ff7a2b',5,.35,.4,0);for(const o of G.en)if(o!==e&&o.hp>0&&dist(o,e)<2.6)strike(o,.4,{from:e,col:'#ffb066',chain:1})}
  if(e.E?.k==='ardente')zone(e.x,e.z,2.6,1,0xff5a1a,()=>{boom(e.x,e.z,2.6);if(dist(h,e)<2.6)hurt(e.dmg*1.3)});
  const P=G.sec?PORTALE:null,n=e.d.oro?0:P?e.d.boss?3:rnd()<(e.E?1:.17/orda(S.floor))*P.ogg?1:0:e.d.boss?6:e.E?ri(2,3):rnd()<.17/orda(S.floor)?1:0;
  for(let i=0;i<n;i++)drop('item',e.x,e.z,e.d.boss&&i===0?makeItem(f,S.cls,0,rnd()<(P?P.leg:.55)?3:2):loot(f,P?0:e.d.boss?.18:e.E?.1:0));
  if(P&&rnd()<G.dif.ep*P.ep)drop('item',e.x,e.z,epicOf(G.sec.set));
  if(rnd()<.42/orda(S.floor)||e.E||e.d.boss)for(let i=e.d.boss?6:1;i--;)drop('oro',e.x,e.z,Math.round(rnd(4,10)*(P?P.oro:1)*(1+f*.45)*(e.E||e.d.boss?3:1)*(1+D.oro/100)));
  if(e.capo&&!e.d.boss)drop(pozCaso(),e.x,e.z);else if(rnd()<.05/orda(S.floor)||e.d.boss)drop(pozCaso(),e.x,e.z);
  if(e.d.boss){G.shake=1;G.slow=1.1;vib(200);sfx('boom');for(const o of G.en)if(o!==e&&o.hp>0){o.hp=0;o.dead=0}const p=G.things.find(t=>t.k==='scala');p.off=false;p.m.visible=true;sfx('portal');
    if(!G.sec&&S.floor===LAST&&!S.fine){S.fine=1;G.nuovo=!G.denni();store.set('denni',1);setTimeout(()=>{if(G.screen===null&&!G.dead)UI.winScreen()},2600)}}}
function gainXp(x){const S=G.S,l0=S.lvl;S.xp+=Math.round(x);let up=false;while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;S.pts+=3;S.sp++;up=true}
  if(up){G.recalc();const h=G.hero;h.hp=G.D.hp;h.res=100;sfx('level');vib(60);UI.banner('Livello '+S.lvl,'Nuovi punti da assegnare');F.shock(h.x,h.z,3.5,0xffd070,.8);for(let i=0;i<40;i++)F.part(h.x+rnd(-.6,.6),rnd(.4),h.z+rnd(-.6,.6),0,rnd(1,4),0,'#ffd070',.25,1)
    CLASSES[S.cls].skills.forEach((k,i)=>{if(SKILLS[k].lvl>l0&&SKILLS[k].lvl<=S.lvl){UI.banner('Nuova abilità: '+SKILLS[k].name,S.slots.includes(i)?'Livello '+S.lvl+': è già pronta tra i tuoi pulsanti':'Livello '+S.lvl+': assegnala nella Borsa, scheda Abilità');UI.toast('Sbloccata: '+SKILLS[k].name,'#ffb070')}})}}
function hurt(d,src){const h=G.hero;if(G.dead||h.inv>0||h.mode==='roll'||h.mode==='jump')return;d*=(1-G.reduct())*mischia(G.S.floor,G.S.cls)*(CLASSES[G.S.cls].scorza||1);if(buff('grido'))d*=.7;if(buff('scudo'))d*=.6;if(buff('titano'))d*=.7;d=Math.max(1,d);const eg=buff('egida');if(eg){const q=Math.min(eg.v,d);eg.v-=q;d-=q;F.shock(h.x,h.z,1.2,0x8fb4ff,.25);if(eg.v<=0)eg.t=0;if(d<=0){F.text(h.x,2.1,h.z,'Assorbito','#8fb4ff');return}}
  G.calma=0;h.hp-=d;h.hurtT=.12;F.text(h.x,2.1,h.z,'−'+UI.fmt(d),'#ff5a4a');sfx('hurt');if(src?.d?.el==='gelo')addBuff('gelo','Gelo',2,0);if(src?.d?.el==='veleno')addBuff('veleno','Veleno',3,d*.12);if(d>G.D.hp*.12){G.shake=Math.max(G.shake,.3);vib(35)}
  if(src?.E?.k==='vampiro')src.hp=Math.min(src.max,src.hp+src.max*.06);
  if(h.hp<=0&&G.S.cls==='denni'&&!(G.aceto>0)){G.aceto=ACETO.cd;h.hp=G.D.hp*ACETO.vita;h.inv=2;h.buffs=h.buffs.filter(b=>b.k!=='veleno'&&b.k!=='gelo');sfx('evolve');vib(120);G.shake=.6;F.shock(h.x,h.z,4.2,0xb8ff5a,.8);F.ringBurst(h.x,h.z,40,'#b8ff5a',8,.5);F.text(h.x,2.6,h.z,'Sott\'aceto!','#c8ff6a',1);UI.toast(`Sott'aceto: Denni si rialza! Di nuovo fra ${ACETO.cd} secondi`,'#c8ff6a');for(const e of G.en)if(e.hp>0&&dist(e,h)<4.2+e.r){const a=ang(h,e);e.kx+=Math.sin(a)*9;e.kz+=Math.cos(a)*9}return}
  if(h.hp<=0){h.hp=0;G.dead=1;h.dt=0;sfx('dead');vib(250);const lost=Math.round(G.S.gold*.1);G.S.gold-=lost;G.save();setTimeout(()=>UI.deathScreen(lost),1500)}}
function boom(x,z,r,c='#ff7a2b'){sfx('boom');F.shock(x,z,r,c);F.burst(x,.3,z,26,c,6,.45,.6,6);F.burst(x,.3,z,10,'#ffe0a0',4,.35,.35,2);flash.position.set(x,1.5,z);flash.color.set(c);flash.intensity=40;G.shake=Math.max(G.shake,.3)}
function area(x,z,r,m,o){for(const e of[...G.en])if(e.hp>0&&Math.hypot(e.x-x,e.z-z)<r+e.r)strike(e,m,{from:{x,z},...o});smash(x,z,r)}
function smash(x,z,r,yaw,arc){for(const t of[...G.things])if(t.k==='barile'&&Math.hypot(t.x-x,t.z-z)<r+.3&&(yaw===undefined||Math.abs(wrap(Math.atan2(t.x-x,t.z-z)-yaw))<arc))breakBarrel(t)}
function breakBarrel(t){world.remove(t.m);G.things.splice(G.things.indexOf(t),1);F.burst(t.x,.5,t.z,10,'#9a6a3a',4,.25,.6);sfx('hit');const r=rnd();if(r<.35)drop('oro',t.x,t.z,Math.round(rnd(2,6)*(1+G.depth()*.4)));else if(r<.43)drop(pozCaso(),t.x,t.z);else if(r<.5)drop('item',t.x,t.z,loot(G.depth(),0))}
function zone(x,z,r,t,c,f){F.warn(x,z,r,t,c);G.zones.push({t,f})}

// ───── bottino ─────
const beam=new THREE.CylinderGeometry(.05,.13,3.4,8,1,true).translate(0,1.7,0);
function drop(k,x,z,v){let a=rnd(6.28),d=rnd(.4,1.4),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!free(X,Z,.2)){X=x;Z=z}
  const m=new THREE.Group();m.add(prop(k==='item'?'sacco':k));if(k==='item'&&v.q>0){const b=new THREE.Mesh(beam,new THREE.MeshBasicMaterial({color:rc(v),transparent:true,opacity:v.q>1?.5:.22,blending:THREE.AdditiveBlending,depthWrite:false}));if(v.q===4||v.mis)b.scale.set(2.2,1.35,2.2);m.add(b)}
  addTo(m,X,Z,rnd(6));G.drops.push({k,x:X,z:Z,ox:x,oz:z,v,m,t:0});if(k==='item'){if(v.mis)sfx('mistero',.2);else if(v.q>=3)sfx(v.q===4?'epico':'legend',.2);else if(v.q===2)sfx('drop')}}
const pieno=k=>!!POZ[k]&&G.S[POZ[k].s]>=POZ[k].max,pozCaso=()=>{const q=rnd();return q<.66?'pozione':q<.93?'pozMana':'pozFurore'};
function stepDrops(dt){const h=G.hero,S=G.S,bs=G.cane?.ko>0?null:G.pets.find(p=>p.k==='bassotto');for(let i=G.drops.length;i--;){const d=G.drops[i];d.t+=dt;const k=Math.min(1,d.t/.45);d.m.position.set(d.ox+(d.x-d.ox)*k,Math.sin(k*Math.PI)*1.3,d.oz+(d.z-d.oz)*k);
  if(d.t<.6||G.dead)continue;const q=dist(d,h);if(d.k!=='item'&&q<2.4&&!(pieno(d.k))){d.ox=d.x+=(h.x-d.x)*dt*9;d.oz=d.z+=(h.z-d.z)*dt*9}
  const cane=q>.95&&bs&&dist(d,bs)<.75;if(q>.95&&!cane)continue;if(cane){if(pieno(d.k)||d.k==='item'&&S.bag.length>=24){if(!d.full&&d.k==='item'){d.full=1;UI.toast('La borsa è piena','#ee6a58')}continue}bs.bite=.3;if(d.k==='oro'&&CANE[bs.w.st].o&&!d.re){d.re=1;d.v=Math.round(d.v*CANE[bs.w.st].o)}F.burst(d.x,.5,d.z,8,'#5affa0',2,.2,.4,0);if(d.k==='item')sfx('bau')}
  if(d.k==='oro'){const v=Math.round(d.v*G.dif.oro);S.gold+=v;sfx('gold');F.text(d.x,1,d.z,'+'+v,'#f2ca5a')}
  else if(POZ[d.k]){if(pieno(d.k))continue;S[POZ[d.k].s]++;sfx('drop');F.text(d.x,1,d.z,POZ[d.k].n,POZ[d.k].c)}
  else{if(S.bag.length>=24){if(!d.full){d.full=1;UI.toast('La borsa è piena','#ee6a58')}continue}S.bag.push(d.v);sfx('drop');UI.toast(d.v.name,rc(d.v));if(score(d.v,S.cls)>score(S.eq[d.v.slot],S.cls)*1.03)G.newLoot=true}
  world.remove(d.m);G.drops.splice(i,1)}}

// ───── proiettili ─────
const PG={freccia:()=>new B().cyl(.018,.018,.7,'#8a6a42',0,0,0,Math.PI/2).cone(.05,.16,'#dfe6f2',0,0,.4,Math.PI/2).box(.12,.012,.14,'#b9ff8a',0,0,-.3,0,0,0,1.5),
  teschio:()=>new B().ell(.15,.14,.17,'#dfffe8',0,.03,0,0,0,0,1.1).box(.13,.08,.1,'#dfffe8',0,-.1,.07,0,0,0,1.1).sph(.045,'#30ff80',.06,.04,.14,0,0,0,4).sph(.045,'#30ff80',-.06,.04,.14,0,0,0,4),
  lancia:()=>new B().cyl(.05,.09,1.7,'#efe6cc',0,0,0,Math.PI/2).cone(.13,.6,'#fff6de',0,0,1.05,Math.PI/2,0,0,1.4).cone(.06,.35,'#e2d8bc',.14,0,.5,2.2,0,-.5).cone(.06,.35,'#e2d8bc',-.14,0,.5,2.2,0,.5).tor(.12,.03,'#58ff9c',0,0,.6,0,0,0,2.4),
  pugnale:()=>new B().box(.07,.025,.5,'#dfe6f2',0,0,.12).cone(.05,.18,'#fff',0,0,.45,Math.PI/2,0,0,1.6).box(.2,.04,.05,'#c8963c',0,0,-.14).cyl(.025,.025,.2,'#3a2416',0,0,-.25,Math.PI/2),
  ossea:()=>new B().cyl(.022,.022,.65,'#cfc5a8',0,0,0,Math.PI/2).cone(.05,.18,'#b08aff',0,0,.38,Math.PI/2,0,0,2.2),
  scure:()=>new B().cyl(.035,.035,.9,'#5a3820',0,0,0,Math.PI/2).box(.5,.05,.34,'#cfd6e4',.2,0,.3).box(.1,.06,.38,'#ff9a4a',.46,0,.3,0,0,0,2),
  grande:()=>new B().cyl(.06,.06,1.8,'#d6ff9a',0,0,0,Math.PI/2,0,0,1.8).cone(.2,.6,'#f0ffd0',0,0,1.1,Math.PI/2,0,0,2.2).box(.5,.03,.4,'#9ae05a',0,0,-.8,0,0,0,1.8),
  pomodoro:()=>{const g=new THREE.SphereGeometry(.42,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(X,Z),k=1+.07*Math.cos(a*6)*(1-Math.abs(Y)/.5),d=Math.max(0,1-Math.hypot(X,Z)/.2)*.09;p.setXYZ(i,X*k,Y*.8-(Y>0?d:0),Z*k)}g.computeVertexNormals();const b=new B().wet(230).add(g,'#e0261a',0,0,0,0,0,0,1.25).wet(90).cyl(.03,.04,.16,'#4a8a30',0,.34,0);for(let i=0;i<6;i++){const a=i*1.047;b.add(new THREE.ConeGeometry(.055,.3,5),i%2?'#3f8f2c':'#54a83a',Math.sin(a)*.14,.3,Math.cos(a)*.14,1.75*Math.cos(a),0,-1.75*Math.sin(a))}return b},incanto:()=>new B().add(new THREE.CapsuleGeometry(.09,.24,4,8),'#a8f060',0,0,0,Math.PI/2,0,0,2).tor(.17,.025,'#b46aff',0,0,.05,0,0,0,3),fiamma:()=>new B().sph(.13,'#ffd060',0,0,.05,0,0,0,3).cone(.12,.4,'#ff6a18',0,0,-.18,-Math.PI/2,0,0,2.4),fuoco:()=>new B().sph(.17,'#ffb24a',0,0,0,0,0,0,3),spina:()=>new B().cyl(.022,.022,.65,'#6a5a2a',0,0,0,Math.PI/2).cone(.05,.18,'#a8ff50',0,0,.38,Math.PI/2,0,0,2.2),gelida:()=>new B().cone(.06,.8,'#a8e4ff',0,0,0,Math.PI/2,0,0,2)},pg={};
for(const k in ORB)PG[k]=()=>new B().sph(.2,ORB[k],0,0,0,0,0,0,k==='veleno'?1.6:2.4);
function shoot(k,x,z,yaw,sp,o){const m=new THREE.Mesh(pg[k]||(pg[k]=PG[k]().build()),MAT.base);m.position.set(x,1.05,z);m.rotation.y=yaw;world.add(m);G.proj.push({k,x,z,vx:Math.sin(yaw)*sp,vz:Math.cos(yaw)*sp,m,life:o.life||1.3,r:o.r||.3,hit:new Set(),...o})}
function stepProj(dt){for(let i=G.proj.length;i--;){const p=G.proj[i];p.life-=dt;
  if(p.back){p.m.rotation.y+=dt*22;if(p.back===1&&((p.out-=dt)<=0||isWall(p.x+p.vx*dt,p.z+p.vz*dt))){p.back=2;p.hit.clear()}if(p.back===2){const a=ang(p,G.hero);p.vx=Math.sin(a)*15;p.vz=Math.cos(a)*15;if(dist(p,G.hero)<.6)p.life=0}F.part(p.x,1.05,p.z,0,.2,0,'#ffb066',.25,.25)}
  if(p.k==='teschio'||p.k==='lancia')for(let q=0;q<2;q++)F.part(p.x-p.vx*q*.015,1.05,p.z-p.vz*q*.015,rnd(-.3,.3),rnd(.5),rnd(-.3,.3),'#58ff9c',.36,.35);
  if(p.k==='grande')for(let q=0;q<3;q++)F.part(p.x-p.vx*q*.012,1.05,p.z-p.vz*q*.012,rnd(-1,1),rnd(1),rnd(-1,1),'#c8ff8a',.45,.4);
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.m.position.set(p.x,1.05,p.z);let end=p.life<=0||(p.back!==2&&isWall(p.x,p.z));
  if(p.k==='incanto')F.part(p.x,1.05,p.z,rnd(-.4,.4),rnd(.6),rnd(-.4,.4),pick(['#b46aff','#b8ff5a']),.32,.32);if(p.k==='fiamma')F.part(p.x,1,p.z,rnd(-.4,.4),rnd(.8),rnd(-.4,.4),pick(['#ff7a22','#ffc040']),.36,.3);if(p.k==='fuoco')F.part(p.x,1.05,p.z,rnd(-.4,.4),rnd(.6),rnd(-.4,.4),'#ff7a22',.42,.3);if(ORB[p.k])F.part(p.x,1.05,p.z,0,.3,0,ORB[p.k],.4,.35);
  if(p.foe){if(dist(p,G.hero)<p.r+G.hero.r&&!G.dead){hurt(p.dmg,p.src);end=true}}
  else{for(const e of G.en)if(e.hp>0&&!p.hit.has(e)&&Math.hypot(e.x-p.x,e.z-p.z)<p.r+e.r){p.hit.add(e);if(p.boom){end=true}else{strike(e,p.m1,p.pet?{dot:1,chain:1,sn:'brucia',kb:.15,from:p.pet,col:'#ffa050'}:{leech:p.leech,from:{x:p.x-p.vx*.1,z:p.z-p.vz*.1}});if(!p.pierce)end=true}break}
    for(const t of[...G.things])if(t.k==='barile'&&Math.hypot(t.x-p.x,t.z-p.z)<.5){breakBarrel(t);if(!p.pierce)end=true}}
  if(end){if(p.pet&&p.boom){F.shock(p.x,p.z,p.boom,0xff7a22,.25);F.burst(p.x,.9,p.z,8,'#ff8a3a',3,.32,.35,2);let n=0;for(const e of[...G.en])if(e.hp>0&&!p.col.has(e)&&Math.hypot(e.x-p.x,e.z-p.z)<p.boom+e.r){p.col.add(e);strike(e,p.m1,{dot:1,chain:1,sn:'brucia',kb:.15,from:p.pet,col:'#ffa050'});n++}if(p.cura&&n&&!G.dead)G.hero.hp=Math.min(G.D.hp,G.hero.hp+G.D.hp*.003*n);world.remove(p.m);G.proj.splice(i,1);continue}
   if(p.boom&&!p.foe){F.shock(p.x,p.z,p.boom,0xff8a3a,.3);F.burst(p.x,1,p.z,9,'#ff8a3a',3,.35,.35,2);sfx('fire');area(p.x,p.z,p.boom,p.m1,{leech:p.leech,kb:.5})}else F.burst(p.x,1,p.z,4,ORB[p.k]||'#cfc5a8',2,.15,.3);world.remove(p.m);G.proj.splice(i,1)}}}

// ───── eroe ─────
const inp=G.inp={x:0,z:0,atk:false};G.releaseInput=()=>{inp.x=inp.z=0;inp.atk=false;keys.clear();stick.id=null;$('#stick').style.opacity=0;$('#atk').classList.remove('on')};
function target(range){const h=G.hero,mv=Math.hypot(inp.x,inp.z)>.3;let b=null,q=1e9;for(const e of G.en){if(e.hp<=0)continue;const d=dist(h,e)-e.r;if(d>range||!los(h.x,h.z,e.x,e.z))continue;const s=d+(mv?Math.abs(wrap(ang(h,e)-h.yaw))*1.6:0)-(e===h.tg?.5:0);if(s<q){q=s;b=e}}
  if(!b)for(const t of G.things)if(t.k==='barile'){const d=dist(h,t);if(d<Math.min(range,4)&&d<q&&los(h.x,h.z,t.x,t.z)){q=d;b=t}}return b}
function basic(m){const h=G.hero,c=G.S.cls,y=h.yaw;if(target(9)?.hp>0)h.res=Math.min(100,h.res+RIS[c][1]/G.D.aspd);
  if(c==='guerriero'){sfx('swing');F.slash(h.x,h.z,y,2.3,2.4,wcol(G.S.eq.arma));for(const e of[...G.en])if(e.hp>0&&dist(h,e)<2.3+e.r&&Math.abs(wrap(ang(h,e)-y))<1.25)strike(e,m);smash(h.x,h.z,2,y,1.3)}
  if(c==='denni'&&h.far){sfx('incanto');shoot('incanto',h.x+Math.sin(y)*.6,h.z+Math.cos(y)*.6,y,15,{m1:m*.8,life:.65,r:.4})}
  else if(c==='denni'){if(buff('titano')){F.shock(h.x+Math.sin(y)*1.4,h.z+Math.cos(y)*1.4,2.6,0xb06aff,.35);area(h.x+Math.sin(y)*1.4,h.z+Math.cos(y)*1.4,2.6,m*.35,{leech:.2,kb:.3,col:'#d0a0ff'})}sfx('mazza');F.slash(h.x,h.z,y,2.3,2.4,wcol(G.S.eq.arma));for(const e of[...G.en])if(e.hp>0&&dist(h,e)<2.3+e.r&&Math.abs(wrap(ang(h,e)-y))<1.25)strike(e,m);smash(h.x,h.z,2,y,1.3)}
  if(c==='negromante'){sfx('falce');shoot('teschio',h.x+Math.sin(y)*.6,h.z+Math.cos(y)*.6,y,14,{m1:m*1.12,life:.75,r:.4})}
  if(c==='ladro'){sfx('pugnali');h.alt=!h.alt;F.slash(h.x,h.z,y+(h.alt?.35:-.35),2,1.5,wcol(G.S.eq.arma),.7);for(const e of[...G.en])if(e.hp>0&&dist(h,e)<2+e.r&&Math.abs(wrap(ang(h,e)-y))<1.1)strike(e,m,{kb:.35});smash(h.x,h.z,1.9,y,1.2)}
  if(c==='maga'){sfx('fire');shoot('fuoco',h.x+Math.sin(y)*.6,h.z+Math.cos(y)*.6,y,13,{m1:m,boom:1.15,leech:.7})}
  if(c==='cacciatrice'){sfx('bow');shoot('freccia',h.x+Math.sin(y)*.5,h.z+Math.cos(y)*.5,y,19,{m1:m,life:.8})}}
function useSkill(slot){const h=G.hero,S=G.S,i=S.slots[slot],k=CLASSES[S.cls].skills[i],s=SKILLS[k],r=S.skill[i]+(G.D.sk[k]||0),cs=costo(s,r);if(G.paused||G.dead||h.mode||h.cd[i]>0)return;
  if(S.lvl<s.lvl){UI.toast(`${s.name}: serve il livello ${s.lvl}`);return}if(h.res<cs){UI.toast(`${CLASSES[S.cls].res} insufficiente`);return}
  h.res-=cs;h.cd[i]=s.cd*G.D.cdr;h.atk=-1;const mv=Math.hypot(inp.x,inp.z)>.3,t=target(9),y=mv?Math.atan2(inp.x,inp.z):t?ang(h,t):h.yaw;
  const go=(d)=>{let q=0;while(q<d&&free(h.x+Math.sin(y)*(q+.3),h.z+Math.cos(y)*(q+.3),h.r))q+=.3;return q};
  // ── negromante
  if(k==='ossa'){h.yaw=t?ang(h,t):y;h.atk=.35;h.fired=1;sfx('ossa');shoot('lancia',h.x+Math.sin(h.yaw)*.6,h.z+Math.cos(h.yaw)*.6,h.yaw,20,{m1:1.7+.35*r,life:.65,pierce:1,r:.5,leech:.5})}
  if(k==='scheletri'){sfx('scheletri');h.atk=.2;h.fired=1;for(const p of G.pets)if(p.k==='servo')p.t=0;const n=2+Math.floor(r/3);for(let j=0;j<n;j++)evoca('servo',y+(j-(n-1)/2)*.9,1.5,20,.4+.09*r)}
  if(k==='golem'){sfx('golem');G.shake=.6;h.atk=.2;h.fired=1;for(const p of G.pets)if(p.k==='golem')p.t=0;evoca('golem',y,1.8,20,1.5+.35*r)}
  if(k==='cadaveri'){h.atk=.3;h.fired=1;sfx('cadaveri');let c=(G.corpi||[]).filter(c=>c.t>G.time&&c.L===G.L&&Math.hypot(c.x-h.x,c.z-h.z)<9).sort((a,b)=>{const f=q=>t?Math.hypot(q.x-t.x,q.z-t.z):Math.hypot(q.x-h.x,q.z-h.z);return f(a)-f(b)}).slice(0,4);G.corpi=(G.corpi||[]).filter(q=>!c.includes(q));if(!c.length)c=[t||{x:h.x+Math.sin(y)*3,z:h.z+Math.cos(y)*3}];c.forEach((q,j)=>{const x=q.x,z=q.z;F.warn(x,z,2.5,.2+j*.13,0x58ff9c);G.zones.push({t:.2+j*.13,f:()=>{boom(x,z,2.6,'#58ff9c');F.burst(x,.6,z,16,'#e8dfc6',6,.25,.8,9);F.blood(x,z,0x0c2012,2);area(x,z,2.5,1.3+.28*r,{leech:.3,kb:1,col:'#8affb8'})}})})}
  if(k==='maledizione'){const x=t?t.x:h.x+Math.sin(y)*4,z=t?t.z:h.z+Math.cos(y)*4;h.atk=.3;h.fired=1;sfx('maledizione');F.warn(x,z,4,1.2,0xa050ff);F.shock(x,z,4,0xa050ff,.7);F.ringBurst(x,z,30,'#b46aff',3,.6);for(const e of G.en)if(e.hp>0&&Math.hypot(e.x-x,e.z-z)<4+e.r){e.mal=G.time+8;e.malv=.25+.06*r;wake(e)}}
  if(k==='mietitura'){h.atk=.3;h.fired=1;sfx('mietitura');for(const q of[0,2.1,4.2])F.slash(h.x,h.z,h.yaw+q,4,2.6,0x58ff9c,1.3);F.shock(h.x,h.z,4.2,0x58ff9c,.5);const c=G.en.filter(e=>e.hp>0&&dist(e,h)<4+e.r);for(const e of c)for(let q=0;q<7;q++)F.part(e.x,rnd(.6,1.6),e.z,(h.x-e.x)*1.6,rnd(.5),(h.z-e.z)*1.6,'#58ff9c',.4,.6);area(h.x,h.z,4,1.6+.35*r,{leech:.4,kb:.4,col:'#8affb8'});h.hp=Math.min(G.D.hp,h.hp+G.D.hp*Math.min(.35,.035*c.length))}
  // ── ladro
  if(k==='lame'){h.atk=.35;h.fired=1;sfx('lame');F.shock(h.x,h.z,2,0xffc070,.3);for(let j=0;j<14;j++)shoot('pugnale',h.x,h.z,h.yaw+j*.4488,16,{m1:.8+.14*r,life:.42,pierce:1,r:.32,leech:.35})}
  if(k==='assalto'){if(!t||!t.hp){h.res+=cs;h.cd[i]=.3;UI.toast('Nessun nemico a portata');return}alle(t);h.inv=Math.max(h.inv,.4);h.atk=.3;h.fired=1;sfx('assalto');F.slash(h.x,h.z,h.yaw,2.2,2,0xffa040,1.1);strike(t,2.6+.5*r,{stun:1,kb:.2})}
  if(k==='fumo'){sfx('fumo');h.inv=2.5;addBuff('fumo','Fumo',2.5,0);addBuff('agguato','Agguato',5,.25+.06*r);buff('agguato').dmg=1;F.shock(h.x,h.z,3,0x8a8498,.6);for(let q=0;q<46;q++){const a=rnd(6.28),d=rnd(2.2);F.part(h.x+Math.cos(a)*d,rnd(.1,1.4),h.z+Math.sin(a)*d,Math.cos(a)*1.4,rnd(.2,.9),Math.sin(a)*1.4,pick(['#5a5470','#4a465e','#6c6684']),rnd(1.2,2),rnd(.9,1.8))}}
  if(k==='tossina'){sfx('tossina');addBuff('tossina','Veleno sulle lame',9,.22+.05*r);F.ringBurst(h.x,h.z,28,'#9cff4a',3,.45);F.shock(h.x,h.z,2,0x9cff4a,.5)}
  if(k==='danza'){const n=5+Math.floor(r/2);if(!t||!t.hp){h.res+=cs;h.cd[i]=.3;UI.toast('Nessun nemico a portata');return}const D0=.13*n+.15,hit=new Set(),L=G.L;h.mode='danza';h.mt=D0;h.inv=Math.max(h.inv,D0+.25);sfx('danza');for(let j=0;j<n;j++)G.zones.push({t:.05+j*.13,f:()=>{if(G.dead||G.L!==L)return;let c=G.en.filter(e=>e.hp>0&&dist(e,h)<7+e.r&&los(h.x,h.z,e.x,e.z));const f=c.filter(e=>!hit.has(e));if(f.length)c=f;const e=c.sort((a,b)=>dist(a,h)-dist(b,h))[0];if(!e)return;hit.add(e);alle(e);h.alt=!h.alt;F.slash(h.x,h.z,h.yaw,2.2,2.4,h.alt?0xffb050:0xfff0d0,1.1);strike(e,1.7+.32*r,{kb:.2,leech:.6})}})}
  if(k==='esecuzione'){if(!t||!t.hp){h.res+=cs;h.cd[i]=.3;UI.toast('Nessun nemico a portata');return}if(dist(h,t)>2+t.r)alle(t);else h.yaw=ang(h,t);h.atk=.3;h.fired=1;h.inv=Math.max(h.inv,.4);sfx('esecuzione');G.shake=.45;G.slow=Math.max(G.slow||0,.18);F.slash(h.x,h.z,h.yaw,2.8,2.6,0xff2a2a,1.5);F.slash(h.x,h.z,h.yaw+.6,2.6,2,0xffd0a0,1.2);F.burst(t.x,1.1,t.z,26,'#ff3030',6,.3,.6);strike(t,(4.5+.9*r)*(t.hp<t.max*.4?2.2:1),{kb:.6});if(t.hp<=0){h.cd[i]=.6;h.res=Math.min(100,h.res+25);F.text(h.x,2.4,h.z,'Giustiziato','#ff6a5a',1)}}
  // ── denni
  if(k==='raccolto'){h.atk=.3;h.fired=1;sfx('raccolto');G.shake=.4;const X=h.x+Math.sin(h.yaw)*.6,Z=h.z+Math.cos(h.yaw)*.6;boom(X,Z,3.1,'#9be04a');F.burst(X,.2,Z,22,'#6a4a28',5,.3,.8,9);F.burst(X,.3,Z,20,'#8fd43c',5,.3,.8,7);F.shock(h.x,h.z,3.2,0x9be04a,.5);area(h.x,h.z,3.1,1.9+.36*r,{stun:.9,kb:1,leech:.5})}
  if(k==='chiamata'){h.yaw=t?ang(h,t):y;let d=t?Math.min(8,dist(h,t)+1):5.5;h.mode='volo';h.mt=h.md=Math.max(.16,go(d)/17);h.hit=new Set();h.pw=2.2+.42*r;h.inv=Math.max(h.inv,h.mt+.25);sfx('chiamata');F.shock(h.x,h.z,1.8,0xffd23f,.35)}
  if(k==='duro'){sfx('duro');addBuff('egida','Buccia dura',10,G.D.hp*(.25+.05*r));addBuff('duro','Duro',10,.15+.03*r);buff('duro').dmg=1;F.shock(h.x,h.z,2.4,0x9be04a,.6);F.ringBurst(h.x,h.z,28,'#9be04a',3,.45)}
  if(k==='pomodori'){const x=t?t.x:h.x+Math.sin(y)*4,z=t?t.z:h.z+Math.cos(y)*4,L=G.L;h.yaw=t?ang(h,t):y;h.atk=.1;h.fired=1;sfx('pomodori');F.warn(x,z,3.3,2,0xff4a30);for(let j=0;j<5;j++){const big=j===4,a=j*1.7+rnd(.6),d=big?0:1.3,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d,R=big?3.3:2.2;G.zones.push({t:.1+j*.27+(big?.15:0),f:()=>{if(G.L!==L)return;const m=new THREE.Mesh(pg.pomodoro||(pg.pomodoro=PG.pomodoro().build()),MAT.base);m.castShadow=true;m.scale.setScalar(big?2.6:1.25);m.position.y=40;world.add(m);
    G.zones.push({t:.6,step:q=>{const k=q/.6;m.position.set(X-k*4,k*12+(big?.9:.4),Z-k*4);m.rotation.set(q*9,q*4,0);for(let w=0;w<2;w++)F.part(m.position.x+rnd(-.2,.2),m.position.y+.2,m.position.z+rnd(-.2,.2),rnd(-1,1),2,rnd(-1,1),pick(['#ff7a22','#ff3a1a','#ffc040']),big?1.3:.7,.45)},f:()=>{world.remove(m);if(G.L!==L)return;sfx(big?'splatg':'splat');G.shake=Math.max(G.shake,big?.6:.2);if(big)vib(40);F.shock(X,Z,R,0xff4a30,.4);F.blood(X,Z,0x8a1408,big?2.8:1.6);F.burst(X,.4,Z,big?46:18,'#e8281a',big?8:5,big?.42:.3,.9,9);F.burst(X,.4,Z,big?20:8,'#ff8a5a',big?6:4,.2,.8,9);F.burst(X,.5,Z,big?14:6,'#ffe6a0',big?7:5,.1,.8,9);F.burst(X,.4,Z,big?8:3,'#4a9a34',5,.22,.9,8);area(X,Z,R,big?2.1+.4*r:.95+.18*r,{leech:.25,kb:big?1.2:.3,stun:big?1:0,col:'#ff9a7a'})}})}})}}
  if(k==='salamoia'){sfx('salamoia');h.atk=.3;h.fired=1;F.shock(h.x,h.z,4.4,0x7affd0,.5);F.shock(h.x,h.z,3.1,0xb06aff,.45);F.ringBurst(h.x,h.z,46,'#8affd8',9,.5);F.ringBurst(h.x,h.z,20,'#b46aff',7,.4);area(h.x,h.z,4.3,1.6+.34*r,{fz:1.8+.15*r,col:'#9affe0',leech:.4})}
  if(k==='misure'){sfx('titano');addBuff('titano','Che misure!',9,.4+.08*r);buff('titano').dmg=1;F.shock(h.x,h.z,4,0x9be04a,.6);F.ringBurst(h.x,h.z,34,'#b8ff5a',7,.5);G.shake=.5}
  if(k==='turbine'){h.mode='spin';h.mt=1.6;h.tick=0;h.pw=.55+.1*r;sfx('turbine')}
  if(k==='balzo'){h.mode='jump';h.mt=h.md=.45;h.yaw=t?ang(h,t):y;h.sx=h.x;h.sz=h.z;let d=t?Math.min(6.5,Math.max(0,dist(h,t)-.8)):4.5;const Y=h.yaw;let q=0;while(q<d&&!isWall(h.x+Math.sin(Y)*(q+.5),h.z+Math.cos(Y)*(q+.5)))q+=.25;while(q>0&&!free(h.x+Math.sin(Y)*q,h.z+Math.cos(Y)*q,h.r))q=Math.max(0,q-.2);h.tx=h.x+Math.sin(Y)*q;h.tz=h.z+Math.cos(Y)*q;h.pw=1.8+.35*r;sfx('balzo')}
  if(k==='grido'){sfx('grido');addBuff('grido','Grido',7,.25+.06*r);buff('grido').dmg=1;h.hp=Math.min(G.D.hp,h.hp+G.D.hp*(.12+.02*r));F.shock(h.x,h.z,4.5,0xff5040,.6);F.ringBurst(h.x,h.z,26,'#ff5040',6);G.shake=.25}
  if(k==='nova'){sfx('nova');F.shock(h.x,h.z,4.3,0x9fe4ff,.5);F.shock(h.x,h.z,3.2,0xffffff,.4);F.ringBurst(h.x,h.z,46,'#8fdcff',9,.5);h.atk=.3;h.fired=1;area(h.x,h.z,4.2,(1.1+.25*r)*MAGIA,{fz:1.6+.2*r,col:'#9fe4ff',leech:.4})}
  if(k==='meteora'){const x=t?t.x:h.x+Math.sin(y)*4,z=t?t.z:h.z+Math.cos(y)*4;h.yaw=t?ang(h,t):y;h.atk=.1;h.fired=1;sfx('meteora');const m=new THREE.Mesh(pg.fuoco||(pg.fuoco=PG.fuoco().build()),MAT.base);m.scale.setScalar(4.5);world.add(m);G.zones.push({t:.75,step:q=>{const k=q/.75;m.position.set(x-k*4,k*13+.5,z-k*4);F.part(m.position.x,m.position.y,m.position.z,rnd(-1,1),2,rnd(-1,1),'#ff6a1a',1.4,.5)},f:()=>{world.remove(m);boom(x,z,3.2);F.blood(x,z,0x0a0504,2.4);area(x,z,3,(3+.6*r)*MAGIA,{leech:.4,kb:1.4,col:'#ffc080'})}});F.warn(x,z,3,.75,0xff9a40)}
  if(k==='teletrasporto'){const d=(()=>{let b=0;for(let q=.5;q<=5.5;q+=.25){if(isWall(h.x+Math.sin(y)*q,h.z+Math.cos(y)*q))break;if(free(h.x+Math.sin(y)*q,h.z+Math.cos(y)*q,h.r))b=q}return b})();F.burst(h.x,1,h.z,22,'#b98aff',3,.35,.5,0);h.x+=Math.sin(y)*d;h.z+=Math.cos(y)*d;h.inv=.35;sfx('teletrasporto');F.burst(h.x,1,h.z,22,'#b98aff',4,.35,.5,0);F.shock(h.x,h.z,2.6,0xb98aff);area(h.x,h.z,2.4,(.8+.25*r)*MAGIA,{col:'#d0b0ff',leech:.4})}
  if(k==='raffica'){const n=5+Math.floor(r/2);h.yaw=t?ang(h,t):y;h.atk=.35;h.fired=1;sfx('raffica');for(let j=0;j<n;j++)shoot('freccia',h.x,h.z,h.yaw+(j-(n-1)/2)*.15,18,{m1:.75+.12*r,life:.7,pierce:1,leech:.4})}
  if(k==='pioggia'){const x=t?t.x:h.x+Math.sin(y)*4,z=t?t.z:h.z+Math.cos(y)*4;h.atk=.2;h.fired=1;F.warn(x,z,2.8,2.6,0x9ae05a);sfx('pioggia');for(let j=0;j<6;j++)G.zones.push({t:.35+j*.42,f:()=>{sfx('dardi');for(let q=0;q<16;q++){const a=rnd(6.28),d=Math.sqrt(rnd())*2.7;F.part(x+Math.cos(a)*d,3.4,z+Math.sin(a)*d,0,-16,0,'#d6ff9a',.3,.22)}F.shock(x,z,2.8,0xb7ef7c,.25);area(x,z,2.7,.5+.1*r,{leech:.25,kb:.1,col:'#d6ff9a'})}})}
  if(k==='scure'){h.yaw=t?ang(h,t):y;h.atk=.35;h.fired=1;sfx('scure');shoot('scure',h.x,h.z,h.yaw,13,{m1:1.2+.25*r,life:3,out:.55,back:1,pierce:1,r:.55,leech:.5})}
  if(k==='spaccaterra'){const Y=h.yaw=t?ang(h,t):y,x0=h.x,z0=h.z,hit=new Set();h.atk=.3;h.fired=1;sfx('spaccaterra');G.shake=.3;for(let j=1;j<=8;j++){const x=x0+Math.sin(Y)*j*1.05,z=z0+Math.cos(Y)*j*1.05;if(isWall(x,z))break;G.zones.push({t:j*.055,f:()=>{F.burst(x,.2,z,12,'#ff8a3a',4,.4,.6,7);F.burst(x,.2,z,8,'#8a6a48',5,.3,.7,9);F.blood(x,z,0x120805,.9);F.shock(x,z,1.4,0xff8a3a,.3);smash(x,z,1.2);for(const e of[...G.en])if(e.hp>0&&!hit.has(e)&&Math.hypot(e.x-x,e.z-z)<1.25+e.r){hit.add(e);strike(e,2+.4*r,{stun:1.3,leech:.6,from:{x:x0,z:z0}})}}})}}
  if(k==='titano'){sfx('titano');addBuff('titano','Titano',9,.4+.08*r);buff('titano').dmg=1;F.shock(h.x,h.z,4,0xff4030,.6);F.ringBurst(h.x,h.z,34,'#ff5a30',7,.5);G.shake=.5}
  if(k==='folgore'){if(!t||!t.hp){h.res+=cs;h.cd[i]=.3;UI.toast('Nessun nemico a portata');return}h.yaw=ang(h,t);h.atk=.3;h.fired=1;sfx('folgore');let a=h,b=t;const hit=new Set();for(let n=4+Math.floor(r/2);n--&&b;){F.bolt(a.x,1.2,a.z,b.x,1,b.z,'#bfe6ff');F.bolt(a.x,1.2,a.z,b.x,1,b.z,'#6fb8ff');hit.add(b);strike(b,(1.5+.3*r)*MAGIA,{col:'#9fd8ff',chain:1,kb:.2,leech:.4});a=b;b=null;let q=5;for(const e of G.en)if(e.hp>0&&!hit.has(e)&&dist(a,e)<q){q=dist(a,e);b=e}}}
  if(k==='egida'){sfx('egida');addBuff('egida','Egida',10,G.D.hp*(.3+.07*r));F.shock(h.x,h.z,2.2,0x8fb4ff,.6);F.ringBurst(h.x,h.z,24,'#8fb4ff',3,.4)}
  if(k==='tempesta'){sfx('tempesta');addBuff('tempesta','Tempesta',5,0);for(let j=0;j<14;j++)G.zones.push({t:.2+j*.34,f:()=>{if(G.dead)return;const c=G.en.filter(e=>e.hp>0&&dist(e,h)<7&&los(h.x,h.z,e.x,e.z)),e=c.length&&pick(c),x=e?e.x:h.x+rnd(-4,4),z=e?e.z:h.z+rnd(-4,4);F.warn(x,z,1.6,.35,0xff8a30);for(let q=0;q<9;q++)F.part(x-q*.22,q*.9+.6,z-q*.22,3,-9,3,'#ff7a22',.8,.4);G.zones.push({t:.35,f:()=>{boom(x,z,1.7);area(x,z,1.6,(1.3+.25*r)*MAGIA,{leech:.2,kb:.6,col:'#ffc080'})}})}})}
  if(k==='trappola'){sfx('trappola');placeTrap(h.x,h.z,2.4+.5*r)}
  if(k==='lupo'){sfx('lupo');for(const p of G.pets)if(p.k==='lupo')p.t=0;const w=new Wolf();world.add(w.obj);G.pets.push({k:'lupo',x:h.x,z:h.z,r:.3,o:w.obj,w,t:16,cd:0,yaw:h.yaw,m:.7+.15*r});F.burst(h.x,.8,h.z,30,'#7fd8ff',3,.4,.7,0)}
  if(k==='freccione'){h.yaw=t?ang(h,t):y;h.atk=.35;h.fired=1;sfx('freccione');G.shake=.3;shoot('grande',h.x+Math.sin(h.yaw)*.6,h.z+Math.cos(h.yaw)*.6,h.yaw,24,{m1:4+.8*r,life:.7,pierce:1,r:.75,leech:.5})}
  if(k==='capriola'){h.mode='roll';h.mt=.36;h.yaw=mv?y:t?y+Math.PI:h.yaw;sfx('capriola');addBuff('mira','Mira',3,.2+.06*r);buff('mira').dmg=1}}
// il ladro sbuca alle spalle del nemico
function alle(e){const h=G.hero,a0=e.yaw??ang(h,e);F.burst(h.x,1,h.z,14,'#4a4058',2.5,.5,.5,0);for(const o of[Math.PI,2.4,-2.4,1.6,-1.6,.8,-.8,0]){const x=e.x+Math.sin(a0+o)*(e.r+.75),z=e.z+Math.cos(a0+o)*(e.r+.75);if(!solid(x,z)&&free(x,z,h.r)&&los(e.x,e.z,x,z)){h.x=x;h.z=z;break}}h.yaw=ang(h,e);F.burst(h.x,1,h.z,10,'#6a5a78',2,.4,.4,0)}
// creature evocate dal negromante
function evoca(k,a,d,t,m){const h=G.hero;let x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;if(solid(x,z)||!free(x,z,.35)||!los(h.x,h.z,x,z)){x=h.x;z=h.z}const rig=new Rig(k);rig.obj.position.set(x,0,z);world.add(rig.obj);const big=k==='golem';G.pets.push({k,x,z,r:.3,o:rig.obj,rig,t,cd:.5,yaw:h.yaw,m,at:-1,up:.6,big});F.shock(x,z,big?2.6:1.3,0x58ff9c,.6);F.burst(x,.3,z,big?40:18,'#58ff9c',3,.35,.8,0);F.burst(x,.2,z,12,'#8a7a5a',3,.25,.7,9)}
function placeTrap(x,z,m){const o=addTo(prop('trappola'),x,z);G.pets.push({k:'trap',x,z,o,t:20,arm:.4,m})}
function potion(k='pozione'){if(!POZ[k])k='pozione';const h=G.hero,S=G.S,P=POZ[k],c=h.pc||(h.pc={});if(G.paused||G.dead||c[k]>0)return;if(!S[P.s]){UI.toast('Non ne hai: '+P.n.toLowerCase());return}if(k==='pozione'&&h.hp>=G.D.hp||k==='pozMana'&&h.res>=100||k==='pozFurore'&&buff('furore'))return;S[P.s]--;c[k]=P.cd;
  if(k==='pozione'){const v=G.D.hp*.45;h.hp=Math.min(G.D.hp,h.hp+v);F.text(h.x,2.2,h.z,'+'+UI.fmt(v),'#74d95c',1)}else if(k==='pozMana'){h.res=Math.min(100,h.res+60);F.text(h.x,2.2,h.z,'+60 '+CLASSES[S.cls].res+'!','#7ab8ff',1)}else{addBuff('furore','Furore',10,.5);buff('furore').dmg=1;F.text(h.x,2.2,h.z,'Furore!','#ffb040',1);F.shock(h.x,h.z,3,0xffa62b,.6);F.ringBurst(h.x,h.z,30,'#ffb040',6,.5);vib(60)}
  sfx('potion');for(let i=0;i<14;i++)F.part(h.x+rnd(-.5,.5),rnd(1),h.z+rnd(-.5,.5),0,rnd(1,2),0,P.c,.25,.7)}
// lontano dalla lotta vita e risorsa risalgono in fretta; tra i nemici resta il ritmo lento
function riposo(h,dt){G.calma=(G.calma||0)+dt;if(G.calma<RIPOSO.t)return;if((h.rt=(h.rt||0)-dt)<=0){h.rt=.4;h.rp=!G.en.some(e=>e.hp>0&&e.awake&&dist(e,h)<9)}if(!h.rp)return;const D=G.D;if(h.hp<D.hp){h.hp=Math.min(D.hp,h.hp+D.hp*RIPOSO.vita*dt);if(rnd()<dt*9)F.part(h.x+rnd(-.5,.5),rnd(.2,1),h.z+rnd(-.5,.5),0,rnd(.6,1.2),0,'#74d95c',.18,.8)}if(h.res<100){h.res=Math.min(100,h.res+RIPOSO.res*dt);if(rnd()<dt*9)F.part(h.x+rnd(-.5,.5),rnd(.2,1),h.z+rnd(-.5,.5),0,rnd(.6,1.2),0,'#5aa8ff',.18,.8)}}
// serie di uccisioni
const grado=()=>{const n=G.serie?.n||0;let g=null;for(const s of SERIE)if(n>=s[0])g=s;return g};
function serie(){const s=G.serie||(G.serie={n:0,t:0});s.n++;s.t=SERIET;s.z=.18;G.S.rec=Math.max(G.S.rec||0,s.n);const g=SERIE.find(q=>q[0]===s.n);if(g){const h=G.hero;F.text(h.x,2.9,h.z,g[1]+'!','#ffcf4a',1);F.shock(h.x,h.z,3.4,0xffb030,.6);F.ringBurst(h.x,h.z,36,'#ffc040',7,.5);sfx('level');vib(50)}}
// il capobranco rinforza i suoi finché è in piedi; se cade restano storditi
function stepCapi(dt){const s=G.serie;if(s?.n){s.z=Math.max(0,(s.z||0)-dt);if((s.t-=dt)<=0)s.n=0}if((G.ct=(G.ct||0)-dt)>0)return;G.ct=.3;const C=G.en.filter(e=>e.capo&&e.hp>0&&e.awake);for(const e of G.en){if(e.hp<=0||!e.awake||e.capo||e.d.boss||e.d.oro)continue;const on=C.some(c=>dist(c,e)<CAPO.r);if(on===!!e.rinf)continue;e.rinf=on;e.dmg*=on?CAPO.dmg:1/CAPO.dmg;e.speed*=on?CAPO.vel:1/CAPO.vel}}
function cadeCapo(e){F.shock(e.x,e.z,CAPO.r,0xffc040,.8);F.burst(e.x,1.6,e.z,40,'#ffd060',6,.35,1,4);F.text(e.x,2.8,e.z,'Il branco vacilla!','#ffcf4a',1);sfx('roar');G.shake=.4;for(const o of G.en)if(o!==e&&o.hp>0&&!o.d.boss&&!o.d.oro&&dist(o,e)<CAPO.r){o.st=2;o.t=CAPO.st}}
const CORONA=()=>{const b=new B().cyl(.3,.26,.16,'#ffc83a',0,0,0,0,0,0,1.7);for(let i=0;i<6;i++){const a=i*1.047;b.cone(.075,.26,'#ffd860',Math.sin(a)*.25,.18,Math.cos(a)*.25,0,0,0,1.9).sph(.045,'#ff3a2a',Math.sin(a)*.25,.33,Math.cos(a)*.25,0,0,0,2.6)}return b};
function fareCapo(e){e.capo=1;e.max=e.hp=e.max*CAPO.hp;e.name='Capobranco';const m=new THREE.Mesh(pg.corona||(pg.corona=CORONA().build()),MAT.base),an=new THREE.Mesh(new THREE.RingGeometry(.82,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb52a,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));e.cor=m;e.an=an;m.visible=an.visible=false;world.add(m,an)}
// forza dell'eroe: danni al secondo e vita, contando l'armatura
G.forza=(D=G.D)=>{const f=G.depth();return Math.round(Math.sqrt(D.dps*D.hp/((1-D.armor/(D.armor+45+22*f))*(CLASSES[G.S.cls].scorza||1))))};G.forzaC=()=>Math.round(forzaDi(Math.min(f50(),50))*(f50()>50?Math.pow(1.05,f50()-50):1)*Math.sqrt(G.dif.hp*G.dif.dmg/(DIFF[1].hp*DIFF[1].dmg)));const f50=()=>G.depth();
G.debole=()=>{const S=G.S;let b=null,q=1e9;for(const k in SLOTS){const i=S.eq[k],v=i?i.ilvl+i.q*2+(i.up||0)*2:-1;if(v<q){q=v;b=k}}return{k:b,it:S.eq[b]}};
function stepHero(dt){const h=G.hero,D=G.D,S=G.S;
  if(G.dead){h.dt+=dt;if(h.rig.die)h.rig.die(h.dt);else{h.rig.in.rotation.x=-Math.min(1.5,h.dt*3.5);h.rig.in.position.y=.15}return}
  if(G.aceto>0&&(G.aceto-=dt)<=0&&S.cls==='denni')UI.toast('Sott\'aceto è di nuovo pronto','#c8ff6a');
  h.hp=Math.min(D.hp,h.hp+D.rigen*dt);h.res=Math.min(100,h.res+RIS[S.cls][0]*dt);for(let i=0;i<6;i++)h.cd[i]=Math.max(0,h.cd[i]-dt);if(h.pc)for(const k in h.pc)h.pc[k]=Math.max(0,h.pc[k]-dt);riposo(h,dt);h.inv=Math.max(0,h.inv-dt);h.hurtT-=dt;
  for(let i=h.buffs.length;i--;)if((h.buffs[i].t-=dt)<=0)h.buffs.splice(i,1);
  let ix=inp.x,iz=inp.z,mg=Math.min(1,Math.hypot(ix,iz)),sp=D.speed*(buff('gelo')?.62:1)*(buff('fumo')?1.35:1);const ve=buff('veleno');if(ve&&h.hp>D.hp*.08){h.hp-=ve.v*dt*3;if(rnd()<dt*12)F.part(h.x+rnd(-.3,.3),rnd(.5,1.7),h.z+rnd(-.3,.3),0,.6,0,'#7dff3a',.2,.5)}
  if(h.mode==='roll'){move(h,Math.sin(h.yaw)*12*dt,Math.cos(h.yaw)*12*dt);F.part(h.x,.2,h.z,0,.4,0,'#6a6048',.4,.3)}
  else if(h.mode==='jump'){const k=1-h.mt/h.md;h.x=h.sx+(h.tx-h.sx)*k;h.z=h.sz+(h.tz-h.sz)*k}
  else if(h.mode==='volo'){move(h,Math.sin(h.yaw)*17*dt,Math.cos(h.yaw)*17*dt);for(let q=0;q<3;q++)F.part(h.x+rnd(-.3,.3),rnd(.5,1.3),h.z+rnd(-.3,.3),0,.3,0,pick(['#ffd23f','#9be04a','#e02818']),.35,.35);for(const e of[...G.en])if(e.hp>0&&!h.hit.has(e)&&dist(h,e)<1.3+e.r){h.hit.add(e);strike(e,h.pw,{stun:.5,kb:1.4,leech:.5})}smash(h.x,h.z,1.2)}
  else{
    if(h.atk<0&&inp.atk&&!h.mode){let t=target(CLASSES[S.cls].melee?3.2:CLASSES[S.cls].range);h.far=0;if(!t?.hp&&S.cls==='denni'){const u=target(8.5);if(u?.hp){t=u;h.far=1}}h.tg=t;if(t&&!h.far&&CLASSES[S.cls].melee&&dist(h,t)>(S.cls==='ladro'?1.6:1.9)+(t.r||0)&&mg<.3&&(h.bl=Math.hypot(h.x-(h.bx??1e9),h.z-(h.bz??1e9))<dt*1.2?(h.bl||0)+dt:0)<.18){h.bx=h.x;h.bz=h.z;const a=ang(h,t);ix=Math.sin(a);iz=Math.cos(a);mg=1}else{if(t)h.yaw=ang(h,t);h.bl=0;h.bx=1e9;h.atk=0;h.fired=0}}
    if(h.atk>=0){h.atk+=dt*D.aspd*(buff('titano')?1.4:1)*(buff('furore')?1.25:1)*(1+(grado()?.[3]||0));sp*=.5;if(!h.fired&&h.atk>.42){h.fired=1;basic(1);if(D.pow.has('gemello'))G.zones.push({t:.12,f:()=>!G.dead&&basic(.5)})}if(h.atk>=1)h.atk=-1}
    if(mg>.12){const a=Math.atan2(ix,iz);if(h.atk<0)h.yaw+=wrap(a-h.yaw)*Math.min(1,dt*16);move(h,Math.sin(a)*mg*sp*dt,Math.cos(a)*mg*sp*dt)}else mg=0;
    if(h.mode==='spin'&&(h.tick-=dt)<=0){h.tick=.27;F.slash(h.x,h.z,h.rig.t*4,2.5,4,wcol(G.S.eq.arma));area(h.x,h.z,2.3,h.pw,{kb:.3,leech:.5})}}
  if(h.mode&&(h.mt-=dt)<=0){if(h.mode==='jump'){boom(h.x,h.z,3,'#ffb060');area(h.x,h.z,2.8,h.pw,{stun:1.2,kb:1.2});vib(40)}h.mode=null}
  for(const t of G.things)if(t.r&&!t.off){const d=dist(h,t),m=t.r+h.r;if(d<m&&d>.01&&h.mode!=='jump'){const k=(m-d)/d;move(h,(h.x-t.x)*k,(h.z-t.z)*k)}}
  const o=h.rig.obj;o.position.set(h.x,h.mode==='jump'?Math.sin((1-h.mt/h.md)*Math.PI)*2.1:0,h.z);o.rotation.order='YXZ';o.rotation.y=h.yaw;h.tilt=(h.tilt||0)+((h.mode==='volo'?1.15:0)-(h.tilt||0))*Math.min(1,dt*18);o.rotation.x=h.tilt;if(h.tilt>.02)o.position.y+=h.tilt*.55;h.rig.setMat(h.hurtT>0?MAT.flash:MAT.base);h.rig.anim(dt,mg,h.atk,h.mode);
  h.big=(h.big||1)+((buff('titano')?1.4:1)-(h.big||1))*Math.min(1,dt*6);o.scale.setScalar(h.big);
  if(h.rig.fx)h.rig.fx.world(dt,F,G.opt.hq?wLight:null,h.atk>=0||h.mode==='spin'||h.mode==='jump');else wLight.intensity=0;
  if(buff('fumo')){if(rnd()<dt*40)F.part(h.x+rnd(-.6,.6),rnd(.1,1.5),h.z+rnd(-.6,.6),0,rnd(.4),0,'#4a465e',rnd(.7,1.2),.7)}
  if(buff('tossina')&&rnd()<dt*26)F.part(h.x+rnd(-.6,.6),rnd(.5,1),h.z+rnd(-.6,.6),0,-.6,0,'#9cff4a',.16,.5);
  if(buff('egida')&&rnd()<dt*40){const a=rnd(6.28);F.part(h.x+Math.cos(a)*.75,rnd(.2,1.8),h.z+Math.sin(a)*.75,-Math.sin(a),.2,Math.cos(a),'#8fb4ff',.25,.4)}
  const c=Math.floor(h.z)*N+Math.floor(h.x);if(c!==flowC){flowC=c;bfs(G.L.g,Math.floor(h.x),Math.floor(h.z),flow,40);const s=G.L.seen;for(let i=0;i<N*N;i++)if(flow[i]>=0&&flow[i]<11&&!s[i]){s[i]=1;for(const q of[1,-1,N,-N,N+1,N-1,-N+1,-N-1])if(G.L.g[i+q])s[i+q]=1}}
  G.near=null;for(const t of G.things){if(!t.reach||t.off)continue;const d=dist(h,t);if(d<t.reach){if(t.k==='cassa')openChest(t);else G.near=t}}}
function openChest(t){t.off=true;t.open=0;t.reach=0;sfx('open');const P=G.sec?PORTALE:null;for(let i=P?+(rnd()<P.ogg*2):ri(1,3);i--;)drop('item',t.x,t.z,loot(G.depth(),P?0:.02));if(P&&rnd()<G.dif.ep*P.ep)drop('item',t.x,t.z,epicOf(G.sec.set));drop('oro',t.x,t.z,Math.round(rnd(8,20)*(P?P.oro:1)*(1+G.depth()*.45)));if(rnd()<.3)drop(pozCaso(),t.x,t.z);F.burst(t.x,.6,t.z,20,'#ffd070',3,.25,.8)}
function interact(){const t=G.near;if(!t||G.paused||G.dead||G.busy)return;initAudio();
  if(t.k==='mercante'){sfx('click');UI.openShop()}
  if(t.k==='segreto'){sfx('portal');G.paused=true;fade(()=>{enterSecret(t);G.paused=false});return}
  if(t.k==='uscita'||(t.k==='scala'&&G.sec)){sfx('portal');G.paused=true;fade(()=>{leaveSecret();G.paused=false;UI.banner(G.L.biome.name,'Il portale si è richiuso alle tue spalle')});return}
  if(t.k==='leva'){pullLever(t);return}
  if(t.k==='scala'&&t.lock){sfx('chiuso');UI.toast(`Servono le due leve: ne hai sbloccate ${pulled()} su 2`,'#ffb070');return}
  if(t.k==='scala'){sfx('portal');G.paused=true;fade(()=>{if(G.S.floor>=LAST){G.S.floor=1;G.S.giro=(G.S.giro||0)+1}else G.S.floor++;loadFloor();G.paused=false})}
  if(t.k==='altare'){t.reach=0;t.label='';const n=addTo(prop('altareSpento'),t.x,t.z);world.remove(t.m);t.m=n;sfx('level');F.burst(t.x,1.4,t.z,30,'#49d6ff',3,.35,.9,0);const o=pick([['Ira',()=>{addBuff('ira','Ira',30,.4);buff('ira').dmg=1}],['Scudo',()=>addBuff('scudo','Scudo',30,.4)],['Grazia',()=>{G.hero.hp=G.D.hp;G.hero.res=100}]]);o[1]();UI.banner({Ira:'Altare dell\'ira',Scudo:'Altare dello scudo',Grazia:'Altare della grazia'}[o[0]],{Ira:'+40% danni per 30 secondi',Scudo:'40% di danni in meno per 30 secondi',Grazia:'Vita e risorsa ripristinate'}[o[0]])}}

// ───── lupo e trappole ─────
// il bassotto corre verso ciò che è caduto, lo raccoglie e torna dall'eroe
// vita del bassotto: resta la stessa da un piano all'altro. Chi viene morso si difende; a zero cade e si rialza dopo CANEV.ko secondi
const caneMax=()=>G.D.hp*CANEV.vita;
function caneVivo(p,dt){const C=G.cane??={v:1,ko:0,q:9},h=G.hero;C.q+=dt;
  if(C.ko>0){C.ko-=dt;p.o.rotation.set(0,p.yaw,Math.PI/2);p.o.position.set(p.x,.16,p.z);if(rnd()<dt*4)F.part(p.x+rnd(-.3,.3),.2,p.z+rnd(-.3,.3),0,.5,0,'#6a8a76',.16,.9);
    if(C.ko<=0){C.ko=0;C.v=1;if(dist(p,h)>9){p.x=h.x;p.z=h.z}p.o.rotation.set(0,p.yaw,0);sfx('evolve',.5);F.shock(p.x,p.z,2.4,0x58ff9c,.6);F.burst(p.x,.5,p.z,30,'#58ff9c',3.5,.35,.8,1);sfx('bau');UI.toast(CANE[p.w.st].n+' è tornato!','#8affb8')}return false}
  if(C.q>3)C.v=Math.min(1,C.v+CANEV.cura*dt);return true}
function caneColpito(p,e){const C=G.cane;if(C.ko>0||e.hp<=0||e.fz>0)return;const d=e.dmg*(1-G.reduct())*CANEV.danni;C.v-=d/caneMax();C.q=0;F.slash(e.x,e.z,ang(e,p),1.1,1.1,0xff6040,.7);F.text(p.x,1.1,p.z,'−'+UI.fmt(Math.max(1,d)),'#ffa07a');
  if(C.v<=0){C.v=0;C.ko=CANEV.ko;sfx('bau',.6);sfx('die');F.burst(p.x,.5,p.z,24,'#58ff9c',3,.3,.7);UI.toast(`${CANE[p.w.st].n} è a terra: si rialza fra ${CANEV.ko} secondi`,'#ee6a58')}}
G.caneMax=caneMax;
function stepBassotto(p,dt){const h=G.hero,S=G.S,K=CANE[p.w.st];if(K.m){if(!caneVivo(p,dt))return}else G.cane=null;if(p.w.st!==caneSt(S.lvl))evolvi(p);p.bite=Math.max(0,(p.bite||0)-dt);let b=null,q=1e9;for(const d of G.drops){if(d.t<.6||dist(d,h)>K.r||pieno(d.k)||d.k==='item'&&S.bag.length>=24||p.no?.get(d)>G.time)continue;const w=dist(d,p);if(w<q&&los(p.x,p.z,d.x,d.z)){q=w;b=d}}
  const casa=()=>{p.x=h.x;p.z=h.z;p.st=0;F.burst(p.x,.4,p.z,14,'#5affa0',2,.3,.5,0)};if(dist(p,h)>K.r+2)casa();
  let e=null;p.cd=(p.cd||0)-dt;if(!b&&K.m){let w=9;for(const o of G.en)if(o.hp>0&&o.awake&&dist(o,h)<9&&dist(o,p)-o.r<w&&los(p.x,p.z,o.x,o.z)){w=dist(o,p)-o.r;e=o}}
  if(e&&dist(e,p)<e.r+K.q){p.yaw+=wrap(ang(p,e)-p.yaw)*Math.min(1,dt*14);if(p.cd<=0){p.cd=.85;p.bite=.3;sfx('morso');const T=[e,...G.en.filter(o=>o!==e&&o.hp>0&&dist(o,p)<o.r+K.q+.7)].slice(0,K.k);for(const o of T){F.slash(p.x,p.z,ang(p,o),1.3,1.2,0x58ff9c,.7);strike(o,K.m,{dot:1,chain:1,sn:'hit',kb:.15,from:p,col:'#8affb8'})}if(K.f){F.shock(e.x,e.z,1.9,0x58ff9c,.35);F.burst(e.x,.6,e.z,14,'#58ff9c',4,.4,.5,0);for(const o of[...G.en])if(o.hp>0&&!T.includes(o)&&dist(o,e)<1.9+o.r)strike(o,K.m*.5,{dot:1,chain:1,sn:'hit',kb:.2,from:p,col:'#8affb8'});h.hp=Math.min(G.D.hp,h.hp+G.D.hp*.01)}}for(const o of G.en)if(o.hp>0&&o.awake&&!(o.fz>0)&&o.st!==2&&dist(o,p)<o.r+1.4&&(o.cn=(o.cn??rnd(.4,1))-dt)<=0){o.cn=o.d.cd*rnd(1,1.4);caneColpito(p,o)}
    p.st=0;p.o.position.set(p.x,0,p.z);p.o.rotation.y=p.yaw;p.w.anim(dt,0,p.bite);return}
  if(e)b=e;const g=b||{x:h.x-Math.sin(h.yaw)*.9+Math.cos(h.yaw)*.8,z:h.z-Math.cos(h.yaw)*.9-Math.sin(h.yaw)*.8},d=dist(p,g);let mv=0;
  if(b||dist(p,h)>(p.go?1.5:2.3)){p.go=1;if(d>.25){mv=1;const a=ang(p,g),v=(b?8.5:Math.min(8.5,3+dist(p,h)*1.6))*dt,x=p.x,z=p.z;p.yaw+=wrap(a-p.yaw)*Math.min(1,dt*14);move(p,Math.sin(a)*Math.min(v,d),Math.cos(a)*Math.min(v,d));if(Math.hypot(p.x-x,p.z-z)<v*.3){if((p.st+=dt)>.7){if(b){(p.no??=new Map()).set(b,G.time+6);p.st=0}else casa()}}else p.st=0}}else p.go=0;
  p.o.position.set(p.x,0,p.z);p.o.rotation.y=p.yaw;p.w.anim(dt,mv,p.bite);if(rnd()<dt*5)F.part(p.x+rnd(-.3,.3),rnd(.3,.8),p.z+rnd(-.3,.3),0,.5,0,'#5affa0',.16,.7)}
// ogni 10 livelli il bassotto cambia forma
// Gino segue Denni e sputa fuoco sui nemici a portata
function stepGino(p,dt){const h=G.hero,st=caneSt(G.S.lvl);if(p.w.st!==st){const su=st>p.w.st;world.remove(p.o);p.w=new Gino(st);p.o=p.w.obj;world.add(p.o);if(su){sfx('evolve',.3);vib(80);F.shock(p.x,p.z,3.2,0xff7a22,.8);F.burst(p.x,.6,p.z,50,'#ff8a2a',4.5,.4,1,1);const L=G.L;G.zones.push({t:2.3,f:()=>G.L===L&&UI.banner(GINO[st].n+'!',GINO[st].d)})}}
  const K=GINO[p.w.st];p.cd=Math.max(0,p.cd-dt);p.sp=Math.max(0,(p.sp||0)-dt);let b=null,q=K.r;for(const e of G.en)if(e.hp>0&&dist(e,h)<9.5&&dist(e,p)-e.r<q&&los(p.x,p.z,e.x,e.z)){q=dist(e,p)-e.r;b=e}
  if(dist(p,h)>10){p.x=h.x;p.z=h.z}const d=dist(p,h);let mv=0;
  if(d>(b?3:1.5)){mv=1;const a=ang(p,h),v=d>4?7.5:5.6;p.yaw+=wrap(a-p.yaw)*Math.min(1,dt*12);if(!move(p,Math.sin(a)*v*dt,Math.cos(a)*v*dt)&&d>3){p.x=h.x;p.z=h.z}}
  else if(b){p.yaw+=wrap(ang(p,b)-p.yaw)*Math.min(1,dt*14);if(q<1.6){const a=ang(b,p);mv=move(p,Math.sin(a)*3.5*dt,Math.cos(a)*3.5*dt)?1:0}}
  if(b&&p.cd<=0&&!G.dead){p.cd=K.cd;p.sp=.35;p.yaw=ang(p,b);sfx('sputo');const col=new Set();for(let j=0;j<K.k;j++)shoot('fiamma',p.x+Math.sin(p.yaw)*.35,p.z+Math.cos(p.yaw)*.35,p.yaw+(j-(K.k-1)/2)*.2,12,{m1:K.m,life:K.r/12,r:.32,pet:p,boom:K.b,cura:K.f,col})}
  p.o.position.set(p.x,0,p.z);p.o.rotation.y=p.yaw;p.w.anim(dt,mv,p.sp)}
function evolvi(p){const st=caneSt(G.S.lvl),su=st>p.w.st;world.remove(p.o);p.w=new Bassotto(st);p.o=p.w.obj;p.o.position.set(p.x,0,p.z);world.add(p.o);if(!su)return;sfx('evolve',.3);vib(80);F.shock(p.x,p.z,3.2,0x58ff9c,.8);F.burst(p.x,.6,p.z,50,'#58ff9c',4.5,.4,1,1);for(let i=0;i<30;i++)F.part(p.x+rnd(-.5,.5),rnd(.3),p.z+rnd(-.5,.5),0,rnd(1.5,4),0,'#a8ffd0',.35,1);const L=G.L;G.zones.push({t:2.3,f:()=>G.L===L&&UI.banner(CANE[st].n+'!',CANE[st].d)})}
function stepPets(dt){const h=G.hero;if(G.S.cls==='negromante'&&!G.dead&&!G.pets.some(p=>p.k==='bassotto')){const w=new Bassotto(caneSt(G.S.lvl));world.add(w.obj);G.pets.push({k:'bassotto',x:h.x,z:h.z,r:.22,o:w.obj,w,t:1e9,yaw:h.yaw,st:0})}if(G.S.cls==='denni'&&!G.dead&&!G.pets.some(p=>p.k==='gino')){const w=new Gino(caneSt(G.S.lvl));world.add(w.obj);G.pets.push({k:'gino',x:h.x,z:h.z,r:.22,o:w.obj,w,t:1e9,cd:1,yaw:h.yaw})}for(let i=G.pets.length;i--;){const p=G.pets[i];p.t-=dt;let end=p.t<=0;
  if(p.k==='bassotto'){stepBassotto(p,dt);continue}if(p.k==='gino'){stepGino(p,dt);continue}
  if(p.k==='trap'){p.arm-=dt;if(p.arm<=0&&!end&&G.en.some(e=>e.hp>0&&dist(e,p)<1.4+e.r)){boom(p.x,p.z,2.8);area(p.x,p.z,2.7,p.m,{leech:.3,kb:1.2,col:'#ffc080'});end=true}}
  else if(!end&&p.rig){p.cd-=dt;p.up=Math.max(0,p.up-dt);let b=null,q=8;if(!p.up)for(const e of G.en)if(e.hp>0&&dist(e,h)<9.5&&dist(e,p)-e.r<q&&los(p.x,p.z,e.x,e.z)){q=dist(e,p)-e.r;b=e}
    if(dist(p,h)>12){p.x=h.x;p.z=h.z}const g=b||h,d=dist(p,g),st=b?b.r+(p.big?1.3:.85):p.big?2.4:1.8;let mv=0;
    if(p.at>=0){p.at+=dt*(p.big?1.1:1.9);if(!p.fired&&p.at>.45){p.fired=1;if(p.big){const x=p.x+Math.sin(p.yaw)*1.2,z=p.z+Math.cos(p.yaw)*1.2;boom(x,z,2.4,'#58ff9c');area(x,z,2.3,p.m,{dot:1,chain:1,stun:.6,kb:.9,col:'#8affb8',from:p})}else if(p.b?.hp>0&&dist(p,p.b)<p.b.r+1.6){F.slash(p.x,p.z,p.yaw,1.5,1.8,0x58ff9c,.8);strike(p.b,p.m,{dot:1,chain:1,sn:'osso',kb:.2,from:p,col:'#8affb8'})}}if(p.at>=1)p.at=-1}
    else if(d>st){mv=1;const a=ang(p,g),v=p.big?4.6:6;p.yaw+=wrap(a-p.yaw)*Math.min(1,dt*12);if(!p.up&&!move(p,Math.sin(a)*v*dt,Math.cos(a)*v*dt)&&!b&&d>4){p.x=h.x;p.z=h.z}}
    else if(b){p.yaw=ang(p,b);if(p.cd<=0){p.cd=p.big?1.7:.95;p.at=0;p.fired=0;p.b=b}}
    for(const o of G.pets)if(o!==p&&o.rig){const w=dist(o,p);if(w<.9&&w>.01)move(p,(p.x-o.x)/w*dt*2,(p.z-o.z)/w*dt*2)}
    p.o.position.set(p.x,-p.up*(p.big?3.4:2.4),p.z);p.o.rotation.y=p.yaw;p.rig.anim(dt,mv,p.at);if(rnd()<dt*(p.big?22:9))F.part(p.x+rnd(-.4,.4),rnd(.1,1.4),p.z+rnd(-.4,.4),0,.6,0,'#58ff9c',.22,.6)}
  else if(!end){p.cd-=dt;let b=null,q=8;for(const e of G.en)if(e.hp>0&&dist(e,h)<9&&dist(e,p)<q&&los(p.x,p.z,e.x,e.z)){q=dist(e,p);b=e}
    if(dist(p,h)>11){p.x=h.x;p.z=h.z}const g=b||h,d=dist(p,g),st=b?b.r+.75:1.5;let mv=0;if(d>st){mv=1;const a=ang(p,g);p.yaw+=wrap(a-p.yaw)*Math.min(1,dt*12);if(!move(p,Math.sin(a)*7*dt,Math.cos(a)*7*dt)&&!b&&d>3){p.x=h.x;p.z=h.z}}
    else if(b){p.yaw=ang(p,b);if(p.cd<=0){p.cd=.65;sfx('morso');F.slash(p.x,p.z,p.yaw,1.3,1.6,0x9fe4ff,.8);strike(b,p.m,{dot:1,sn:'hit',kb:.2,chain:1,from:p,col:'#9fe4ff'})}}
    p.o.position.set(p.x,mv?Math.abs(Math.sin(p.w.t))*.12:0,p.z);p.o.rotation.y=p.yaw;p.w.anim(dt,mv);if(rnd()<dt*20)F.part(p.x+rnd(-.2,.2),rnd(.4,.9),p.z+rnd(-.2,.2),0,.5,0,'#7fd8ff',.25,.5)}
  if(end){if(p.k==='lupo')F.burst(p.x,.7,p.z,20,'#7fd8ff',2,.35,.6,0);if(p.rig){F.burst(p.x,.7,p.z,p.big?40:16,'#e8dfc6',3.5,.22,.8,8);F.burst(p.x,.7,p.z,14,'#58ff9c',2,.35,.7,0);p.rig.dispose()}world.remove(p.o);G.pets.splice(G.pets.indexOf(p),1)}}}

// ───── nemici ─────
function stepEnemies(dt){const h=G.hero;
  for(let i=G.en.length;i--;){const e=G.en[i],o=e.rig.obj,d=dist(e,h);
    if(e.dead!==undefined){e.dead+=dt;if(e.rig.die)e.rig.die(e.dead);else e.rig.in.rotation.x=-Math.min(1.5,e.dead*5);o.position.y=e.dead>.9?-(e.dead-.9)*1.4:0;e.rig.setMat(e.base);if(e.dead>1.8){if(e.cor)world.remove(e.cor,e.an);e.rig.dispose();G.en.splice(i,1)}continue}
    const vis=d<17;o.visible=vis;if(e.capo){e.cor.visible=e.an.visible=vis;if(vis){e.cor.position.set(e.x,(e.d.boss?3:2.25)*e.rig.S+.12*Math.sin(G.time*3),e.z);e.cor.rotation.y=G.time*1.2;e.an.position.set(e.x,.06,e.z);e.an.scale.setScalar(1.35+.14*Math.sin(G.time*4));if(e.awake&&rnd()<dt*14)F.part(e.x+rnd(-.5,.5),rnd(.2,1.8),e.z+rnd(-.5,.5),0,.8,0,'#ffc040',.2,.6)}}if(!vis&&!e.awake)continue;
    if(!e.awake){if(d<(e.d.boss?9:8.5)&&!G.dead&&los(e.x,e.z,h.x,h.z))wake(e);e.rig.anim(dt,0);o.position.set(e.x,0,e.z);o.rotation.y=e.yaw;continue}
    e.fl-=dt;if(e.fz>0)e.fz-=dt;if(e.mal>G.time&&rnd()<dt*16)F.part(e.x+rnd(-.4,.4),rnd(1.2,2.2)*e.rig.S,e.z+rnd(-.4,.4),0,.5,0,'#b46aff',.26,.6);const fz=e.fz>0;e.rig.setMat(e.fl>0?MAT.flash:fz?MAT.ice:e.base);
    if(e.kx||e.kz){move(e,e.kx*dt,e.kz*dt);const k=Math.exp(-9*dt);e.kx*=k;e.kz*=k;if(Math.abs(e.kx)+Math.abs(e.kz)<.05)e.kx=e.kz=0}
    let mv=0,ak=-1;
    if(!fz){e.cd-=dt;
      if(e.st===1){e.t+=dt;ak=Math.min(.4,e.t/e.wd*.4);if(e.t>=e.wd){e.st=3;e.t=0;e.act()}}
      else if(e.st===3){e.t+=dt;ak=.4+e.t/.4*.6;if(e.t>.4)e.st=0}
      else if(e.st===2){e.t-=dt;if(e.t<=0)e.st=0}
      else if(e.st===4){e.t-=dt;const ok=move(e,Math.sin(e.yaw)*11*dt,Math.cos(e.yaw)*11*dt);mv=1.6;F.part(e.x,.2,e.z,0,.5,0,'#7a5a3a',.6,.4);if(d<e.r+.7&&!e.ch){e.ch=1;hurt(e.dmg*1.5,e)}if(e.t<=0||!ok){e.st=2;e.t=.7;if(!ok)G.shake=.4}}
      else if(!G.dead){const see=los(e.x,e.z,h.x,h.z);let a=ang(e,h);
        if(e.d.boss)bossThink(e,d,dt);
        if(e.st===0){
          if(d<e.d.range+(e.d.ranged?0:h.r+e.r*.6)&&see){e.yaw+=wrap(a-e.yaw)*Math.min(1,dt*10);if(e.cd<=0)attack(e,d);else if(e.d.ranged&&d<3.2){mv=.7;move(e,-Math.sin(a)*e.speed*.7*dt,-Math.cos(a)*e.speed*.7*dt)}}
          else{if(!los(e.x,e.z,h.x,h.z,solid)){const x=Math.floor(e.x),z=Math.floor(e.z);let b=flow[z*N+x];if(b<0)b=999;let bx=0,bz=0;for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const f=flow[(z+q)*N+x+w];if(f>=0&&f<b&&(!q||!w||(!G.L.g[z*N+x+w]&&!G.L.g[(z+q)*N+x]))){b=f;bx=w;bz=q}}if(bx||bz)a=Math.atan2(x+bx+.5-e.x,z+bz+.5-e.z);else if(b===999)a=NaN}
            if(!isNaN(a)){mv=1;e.yaw+=wrap(a-e.yaw)*Math.min(1,dt*9);const ev=e.speed*(e.mal>G.time?.7:1);move(e,Math.sin(a)*ev*dt,Math.cos(a)*ev*dt)}}}}
      for(const q of G.en)if(q!==e&&q.hp>0){const s=dist(e,q),m=(e.r+q.r)*1.05;if(s<m&&s>.001){const k=(m-s)/s*.35;move(e,(e.x-q.x)*k,(e.z-q.z)*k)}}
      const m=e.r+h.r;if(d<m&&d>.01&&h.mode!=='jump'&&!e.d.boss)move(e,(e.x-h.x)*(m-d)/d,(e.z-h.z)*(m-d)/d);
      if(e.E?.k==='ardente'&&rnd()<.3)F.part(e.x+rnd(-.3,.3),rnd(.3,1.6),e.z+rnd(-.3,.3),0,1.2,0,'#ff6a1a',.35,.5)}
    o.position.set(e.x,0,e.z);o.rotation.y=e.yaw;e.rig.anim(fz?0:dt,mv,ak)}}
function wind(e,t,f){e.st=1;e.t=0;e.wd=t;e.act=f}
function attack(e,d){const h=G.hero,D=e.d;e.cd=D.cd*rnd(.85,1.2)/(e.E?.k==='veloce'?1.4:1);
  if(D.ranged){wind(e,D.wind,()=>{const a=ang(e,h);sfx(ORB[D.ranged]?'fire':'bow');if(!ORB[D.ranged])shoot(D.ranged,e.x,e.z,a,9.5,{foe:1,dmg:e.dmg,r:.18,src:e,life:1.5});else for(const o of e.E?[-.3,0,.3]:[0])shoot(D.ranged,e.x,e.z,a+o,6,{foe:1,dmg:e.dmg,r:.24,src:e,life:2})});return}
  if(D.slam){const x=e.x+Math.sin(e.yaw)*1.3,z=e.z+Math.cos(e.yaw)*1.3;wind(e,D.wind,()=>{});zone(x,z,D.slam,D.wind,0xff4030,()=>{if(e.hp<=0||e.fz>0)return;boom(x,z,D.slam,'#c8a070');if(Math.hypot(h.x-x,h.z-z)<D.slam)hurt(e.dmg,e)});return}
  wind(e,D.wind,()=>{sfx('menata');if(D.boss)F.slash(e.x,e.z,e.yaw,D.range+1,2.2,0xff6040,1.3);if(dist(e,h)<D.range+e.r*.6+h.r+.25&&Math.abs(wrap(ang(e,h)-e.yaw))<1.1)hurt(e.dmg,e)})}
function bossThink(e,d,dt){const h=G.hero,low=e.hp/e.max;
  if((low<.66&&e.ph<1)||(low<.33&&e.ph<2)){e.ph++;sfx('roar');G.shake=.6;F.shock(e.x,e.z,6,0xff4030,.8);UI.toast(e.name.split(',')[0].split(' ')[0]+' chiama rinforzi','#ff8a6a');for(let i=0;i<3+e.ph;i++){const a=i*1.4,x=e.x+Math.cos(a)*3.5,z=e.z+Math.sin(a)*3.5;if(free(x,z,.4)){const m=spawn(e.d.call,x,z);m.awake=true;F.burst(x,.4,z,14,'#ff5a1a',3,.35,.6)}}e.st=2;e.t=1;return}
  if((e.ab-=dt)>0)return;e.ab=rnd(3,4.4)-e.ph*.5;const R=pick(e.d.ab),ob=e.d.orb,oc=ORB[ob],on=new THREE.Color(oc).getHex(),bul=(a,v=5.5,m=.8)=>shoot(ob,e.x,e.z,a,v,{foe:1,dmg:e.dmg*m,r:.24,src:e,life:2.6});
  if(R==='spirale')wind(e,.6,()=>{const a0=ang(e,h),n=22+e.ph*6,s=rnd()<.5?1:-1;for(let i=0;i<n;i++)G.zones.push({t:i*.07+.01,f:()=>{if(e.hp<=0)return;if(i%5===0)sfx('fire');bul(a0+s*i*.42,5,.7);bul(a0+Math.PI+s*i*.42,5,.7)}})});
  if(R==='ventaglio')wind(e,.6,()=>{for(let w=0;w<3;w++)G.zones.push({t:w*.38+.01,f:()=>{if(e.hp<=0)return;sfx('fire');const a=ang(e,h);for(let i=-2-e.ph;i<=2+e.ph;i++)bul(a+i*.2+(w%2)*.1,7)}})});
  if(R==='colpo'){wind(e,.95,()=>{});zone(e.x,e.z,3.7,.95,0xff4030,()=>{if(e.hp<=0)return;boom(e.x,e.z,3.7,'#ff8050');if(dist(e,h)<3.7)hurt(e.dmg*1.6,e)})}
  if(R==='carica'){e.yaw=ang(e,h);const a=e.yaw;for(let i=1;i<6;i++)F.warn(e.x+Math.sin(a)*i*1.5,e.z+Math.cos(a)*i*1.5,.8,.7,0xff4030);wind(e,.7,()=>{sfx('roar');e.yaw=a;e.st=4;e.t=.75;e.ch=0})}
  if(R==='raggi'||R==='catene'){wind(e,.7,()=>{sfx('fire');const n=R==='raggi'?14+e.ph*3:8;for(let w=0;w<=(R==='raggi'?1:0);w++)G.zones.push({t:w*.45+.01,f:()=>{if(e.hp>0)for(let i=0;i<n;i++)bul((i+w*.5)/n*6.283)}})})}
  if(R==='pioggia'){wind(e,.6,()=>{for(let i=0;i<6+e.ph*2;i++){const x=h.x+(i?rnd(-4.5,4.5):0),z=h.z+(i?rnd(-4.5,4.5):0);if(!isWall(x,z))G.zones.push({t:i*.16+.01,f:()=>zone(x,z,1.7,.95,on,()=>{boom(x,z,1.7,oc);if(Math.hypot(h.x-x,h.z-z)<1.7)hurt(e.dmg*1.1,e)})})}})}}

// ───── disegno ─────
const v3=new THREE.Vector3();function proj(x,y,z){v3.set(x,y,z).project(cam);return[(v3.x+1)*W/2,(1-v3.y)*H/2]}
function overlay(dt){cx.clearRect(0,0,W,H);if(G.screen==='menu'||!G.hero)return;cx.textAlign='center';
  if(G.sec)for(const e of G.en)if(e.hp>0&&e.awake&&!e.d.boss&&!e.E&&e.rig.obj.visible){const[x,y]=proj(e.x,2.15*e.rig.S,e.z);cx.font='600 13px Grenze,serif';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText('Lv '+e.lvl,x,y-4);cx.fillStyle='#e8b8ff';cx.fillText('Lv '+e.lvl,x,y-4)}
  for(const e of G.en){if(e.hp<=0||!e.awake||e.d.boss||!e.rig.obj.visible||(e.hp>=e.max&&!e.E&&!e.capo))continue;const[x,y]=proj(e.x,(e.capo?2.95:2.15)*e.rig.S,e.z),w=e.E||e.capo?62:40;cx.fillStyle='#0b0707';cx.fillRect(x-w/2-1,y-1,w+2,7);cx.fillStyle=e.capo?'#ffb52a':e.E?'#'+e.E.c.toString(16).padStart(6,'0'):e.rinf?'#ff6a2a':'#c5231f';cx.fillRect(x-w/2,y,w*e.hp/e.max,5);if(e.E||e.capo){cx.font='600 15px Grenze,serif';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(e.name,x,y-5);cx.fillStyle='#f2d9a0';cx.fillText(e.name,x,y-5)}}
  {const C=G.cane,p=C&&G.pets.find(p=>p.k==='bassotto');if(p&&(C.ko>0||C.v<1)){const[x,y]=proj(p.x,C.ko>0?.75:1.05,p.z);if(C.ko>0){cx.font='700 20px Grenze,serif';cx.lineWidth=4;cx.strokeStyle='#000';const t=Math.ceil(C.ko)+' s';cx.strokeText(t,x,y);cx.fillStyle='#8affb8';cx.fillText(t,x,y)}else{cx.fillStyle='#0b0707';cx.fillRect(x-18,y-1,36,6);cx.fillStyle='#58d98c';cx.fillRect(x-17,y,34*C.v,4)}}}
  for(const d of G.drops)if(d.k==='item'&&d.t>.4&&dist(d,G.hero)<9){const[x,y]=proj(d.x,.75,d.z);cx.font='600 15px Grenze,serif';const w=cx.measureText(d.v.name).width+12;cx.fillStyle='rgba(8,6,6,.78)';cx.fillRect(x-w/2,y-14,w,19);cx.fillStyle=rc(d.v);cx.fillText(d.v.name,x,y)}
  serieHud();
  for(let i=F.texts.length;i--;){const t=F.texts[i];t.t+=dt;if(t.t>.85){F.texts.splice(i,1);continue}const[x,y]=proj(t.x,t.y,t.z),s=(t.big?29:20)*(t.t<.1?.7+t.t*5:1.2-Math.min(.2,t.t*.4));cx.globalAlpha=t.t>.55?(.85-t.t)/.3:1;cx.font=`700 ${s}px Gotisch,serif`;cx.lineWidth=4;cx.strokeStyle='#100606';cx.lineJoin='round';cx.strokeText(t.s,x,y-t.t*42);cx.fillStyle=t.c;cx.fillText(t.s,x,y-t.t*42);cx.globalAlpha=1}}
// contatore della serie, sotto la barra del boss
function serieHud(){const s=G.serie;if(!s||s.n<5||G.dead||G.screen)return;const g=grado(),q0=$('#tl').getBoundingClientRect(),x=q0.left+60,y=q0.bottom+74,z=1+(s.z||0)*1.6,c=g?['#ffd24a','#ff9a2a','#ff4a2a'][SERIE.indexOf(g)]:'#e8dcc4';cx.textAlign='center';cx.lineJoin='round';cx.strokeStyle='#100606';cx.lineWidth=5;cx.font=`700 ${Math.round(34*z)}px Gotisch,serif`;const t='× '+s.n;cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y);if(g){cx.font='600 15px Grenze,serif';cx.lineWidth=3;const q=`${g[1]}: +${Math.round(g[2]*100)}% danni`;cx.strokeText(q,x,y+17);cx.fillStyle='#f6e6c4';cx.fillText(q,x,y+17)}cx.fillStyle='#0b0707';cx.fillRect(x-41,y+(g?24:8),82,5);cx.fillStyle=c;cx.fillRect(x-40,y+(g?25:9),80*Math.max(0,s.t/SERIET),3)}
// oggetti di valore a terra, segnati sulle mappe con un rombo
const prize=d=>d.k==='item'&&(d.v.q>=3||d.v.mis),tcol=t=>t.k==='leva'?(t.on?'#63d14c':'#ff5a4a'):t.k==='scala'&&t.lock?'#8a8078':{mercante:'#5fd0c4',scala:'#ff9a3a',uscita:'#ff9a3a',segreto:'#d873ff',cassa:'#ffe07a',altare:'#49d6ff'}[t.k];
let mapT=0;function minimap(dt){if((mapT-=dt)>0)return;mapT=.12;const h=G.hero,L=G.L,k=6.2;mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,240,240);mc.translate(120,120);mc.rotate(Math.PI/4);mc.scale(k,k);mc.translate(-h.x,-h.z);
  const x0=Math.max(0,Math.floor(h.x-20)),x1=Math.min(N,x0+41),z0=Math.max(0,Math.floor(h.z-20)),z1=Math.min(N,z0+41);
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){const i=z*N+x;if(!L.seen[i])continue;mc.fillStyle=L.g[i]===1?'#8d7552':'#33291f';mc.fillRect(x,z,1.06,1.06)}
  const dot=(o,c,r)=>{mc.fillStyle=c;mc.beginPath();mc.arc(o.x,o.z,r,0,7);mc.fill()},sn=o=>L.seen[Math.floor(o.z)*N+Math.floor(o.x)];
  for(const t of G.things)if(!t.off&&t.reach&&(sn(t)||(t.k==='scala'&&t.open&&!t.lock)))dot(t,tcol(t),1.1);
  for(const e of G.en)if(e.hp>0&&e.awake&&sn(e))dot(e,e.d.oro?'#ffd040':'#ff4536',e.d.boss||e.d.oro?1.8:.8);const gem=q=>{let x=q.x-h.x,z=q.z-h.z;const d=Math.hypot(x,z);if(d>17){x*=17/d;z*=17/d}mc.fillStyle='#120e0f';mc.fillRect(h.x+x-1.35,h.z+z-1.35,2.7,2.7);mc.fillStyle=rc(q.v);mc.fillRect(h.x+x-1,h.z+z-1,2,2)};G.drops.filter(prize).forEach(gem);dot(h,'#fff',1)}
// mappa grande: trascina per spostare, due dita o pulsanti per ingrandire
let mv=null;G.mapZoom=f=>{if(mv){mv.k=clamp(mv.k*f,mv.min*.7,40);drawMap()}};
G.bigMap=c=>{const d=Math.min(devicePixelRatio||1,2),L=G.L;c.width=W*d;c.height=H*d;let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let i=0;i<N*N;i++)if(L.seen[i]){const x=i%N,z=Math.floor(i/N),u=(x-z)*.7071,v=(x+z)*.7071;a=Math.min(a,u);b=Math.max(b,u);e=Math.min(e,v);f=Math.max(f,v)}
  const k=clamp(Math.min((W-330)/(b-a+4),(H-30)/(f-e+4)),3,15);mv={c,d,k,min:k,u:(a+b)/2,v:(e+f)/2+.7};const P=new Map();
  c.onpointerdown=e=>{P.set(e.pointerId,[e.clientX,e.clientY]);try{c.setPointerCapture(e.pointerId)}catch{}};c.onpointerup=c.onpointercancel=e=>P.delete(e.pointerId);
  c.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];if(P.size===1){mv.u-=(n[0]-o[0])/mv.k;mv.v-=(n[1]-o[1])/mv.k}else{const q=[...P].find(p=>p[0]!==e.pointerId)[1],r=(x)=>Math.hypot(x[0]-q[0],x[1]-q[1]);mv.k=clamp(mv.k*r(n)/Math.max(r(o),1),mv.min*.7,40)}P.set(e.pointerId,n);drawMap()};c.onwheel=e=>G.mapZoom(e.deltaY<0?1.15:.87);drawMap()};
function drawMap(){const{c,d,k,u,v}=mv,x=c.getContext('2d'),L=G.L,h=G.hero;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(d,0,0,d,W/2,H/2);x.translate(-u*k+(W/2)*(d-1),-v*k+(H/2)*(d-1));x.rotate(Math.PI/4);x.scale(k,k);
  for(let i=0;i<N*N;i++)if(L.seen[i]){x.fillStyle=L.g[i]===1?'#a58a60':L.g[i]===2?'#5d4a36':'#3a2f25';x.fillRect(i%N,Math.floor(i/N),1.05,1.05)}
  const sn=o=>L.seen[Math.floor(o.z)*N+Math.floor(o.x)],dot=(o,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(o.x,o.z,r,0,7);x.fill();x.lineWidth=.18;x.strokeStyle='#120e0f';x.stroke()};
  for(const t of G.things)if(!t.off&&t.reach&&(sn(t)||(t.k==='scala'&&t.open&&!t.lock)))dot(t,tcol(t),1);for(const e of G.en)if(e.hp>0&&e.awake&&sn(e))dot(e,e.d.oro?'#ffd040':'#ff4536',e.d.boss||e.d.oro?1.2:.55);
  for(const q of G.drops.filter(prize)){x.fillStyle=rc(q.v);x.strokeStyle='#fff';x.lineWidth=.22;x.fillRect(q.x-.85,q.z-.85,1.7,1.7);x.strokeRect(q.x-.85,q.z-.85,1.7,1.7)}
  x.save();x.translate(h.x,h.z);x.rotate(-h.yaw);x.fillStyle='#fff';x.strokeStyle='#120e0f';x.lineWidth=.2;x.beginPath();x.moveTo(0,1.7);x.lineTo(1.1,-1.1);x.lineTo(0,-.5);x.lineTo(-1.1,-1.1);x.closePath();x.fill();x.stroke();x.restore()}

// ───── ritratto nella borsa ─────
let dr,ds,dc,dg,dk,da=.35;
G.doll=(slot,eq)=>{if(!dr){dr=new THREE.WebGLRenderer({antialias:true,alpha:true});dr.toneMapping=THREE.ACESFilmicToneMapping;dr.toneMappingExposure=1.05;ds=new THREE.Scene();ds.environment=envMap(dr,biomeOf(1),'doll');ds.environmentIntensity=.8;const a=new THREE.DirectionalLight(0xffd9b0,2.6),b=new THREE.DirectionalLight(0x7090ff,1.6);a.position.set(-2,4,4);b.position.set(3,3,-3);ds.add(a,b,new THREE.HemisphereLight(0xc0b8d0,0x402820,.8));dc=new THREE.PerspectiveCamera(26,.8,.1,30)}
  const el=dr.domElement;el.id='doll';el.setAttribute('aria-label',slot.getAttribute('aria-label'));const w=slot.clientWidth||130,h=slot.clientHeight||183;slot.replaceWith(el);dr.setPixelRatio(Math.min(devicePixelRatio||1,2));dr.setSize(w,h,false);dc.aspect=w/h;dc.position.set(0,1.45,Math.max(5.1,3.9/dc.aspect));dc.lookAt(0,1.02,0);dc.updateProjectionMatrix();
  const L=lookOf(eq),k=G.S.cls+JSON.stringify(L);if(k!==dk){dg?.dispose();dk=k;dg=new Rig(G.S.cls,1,L);ds.add(dg.obj)}
  let px=null;el.onpointerdown=e=>{px=e.clientX;try{el.setPointerCapture(e.pointerId)}catch{}};el.onpointermove=e=>{if(px!==null){da+=(e.clientX-px)*.013;px=e.clientX}};el.onpointerup=el.onpointercancel=()=>px=null};
function stepDoll(dt){if(G.screen!=='bag'||!dg||!dr.domElement.isConnected)return;dg.obj.rotation.y=da;dg.anim(dt,0);dr.render(ds,dc)}
let fpsA=60,fpsT=0;
function frame(now){requestAnimationFrame(frame);const raw=Math.min(.25,(now-(G.last||now))/1000);G.last=now;let dt=Math.min(.05,raw);
  fpsA+=((1/Math.max(raw,.004))-fpsA)*.03;if((fpsT+=raw)>3){fpsT=0;if(fpsA<38&&post.on){post.on=false}else if(fpsA<38&&pr>.7){pr=Math.max(.7,pr*.85);resize()}else if(fpsA>57&&pr<prMax){pr=Math.min(prMax,pr*1.08);resize()}}
  G.step(dt)}
G.step=dt=>{const h=G.hero;
  if(G.screen==='menu'){menuStep(dt);F.stepParts(dt);F.stepFx(dt);post.render(scene,cam);return}
  if(!h||!G.S)return;
  if(!G.paused){if(G.slow>0){G.slow-=dt;dt*=.35}G.time+=dt;stepHero(dt);stepEnemies(dt);stepPets(dt);stepProj(dt);stepCapi(dt);stepDrops(dt);
    for(let i=G.zones.length;i--;){const z=G.zones[i];z.t-=dt;if(z.t<=0){G.zones.splice(i,1);z.f()}else z.step?.(z.t)}
    stepPortals(dt);stepOro(dt);if(G.D.set==='alba'&&!G.dead&&(G.al=(G.al||0)-dt)<=0&&!buff('egida')){G.al=10;addBuff('egida','Alba',9.8,G.D.hp*.2);F.shock(h.x,h.z,2.2,'#ffe27a',.6)}
    if(G.D.set&&rnd()<dt*26){const a=rnd(6.28);F.part(h.x+Math.cos(a)*.6,rnd(.1,.5),h.z+Math.sin(a)*.6,0,rnd(.7,1.6),0,SETS[G.D.set].c,.22,.8)}
    for(const t of G.things){if(t.k==='leva'&&t.on&&t.a<1){t.a=Math.min(1,t.a+dt*2.6);t.sw[0].rotation.x=-.75+1.5*(1-(1-t.a)**3)}if(t.m?.userData.r&&dist(t,h)<14&&rnd()<dt*30)F.part(t.x+rnd(-1,1),rnd(.2,3),t.z+rnd(-1,1),0,rnd(.4,1.4),0,t.set?SETS[t.set].c:'#ff9a3a',.2,.9);if(t.rig)t.rig.anim(dt,0);if(t.k==='cassa'&&t.open<1){t.open=Math.min(1,t.open+dt*3);t.lid.rotation.x=-t.open*1.9}if(t.k==='scala'&&!G.sec&&!t.off&&!t.lock&&dist(t,h)<14){const a=rnd(6.28);F.part(t.x+Math.cos(a)*1.05,.2,t.z+Math.sin(a)*1.05,-Math.cos(a)*.6,rnd(1,2.4),-Math.sin(a)*.6,'#ff6a1a',.3,.9)}}
    for(const l of G.lit)if(!l.cr&&Math.hypot(l.x-h.x,l.z-h.z)<12&&rnd()<dt*(l.wall?15:26))F.part(l.x+rnd(-.1,.1),l.y||1.05,l.z+rnd(-.1,.1),rnd(-.1,.1),rnd(.9,1.7),rnd(-.1,.1),G.L.biome.torch,rnd(.35,.6),rnd(.35,.6));
    if(rnd()<dt*7){F.part(h.x+rnd(-9,9),rnd(.2,3),h.z+rnd(-9,9),rnd(-.3,.3),rnd(.1,.5),rnd(-.3,.3),G.L.biome.torch,.06,3)}
    F.stepParts(dt);F.stepFx(dt);minimap(dt);if((G.sv=(G.sv||0)+dt)>20){G.sv=0;G.save()}}
  if(G.noDraw)return;
  const c=cam.userData,k=Math.min(1,dt*7);let tx=h.x+Math.sin(h.yaw)*.5,tz=h.z+Math.cos(h.yaw)*.5,zm=1;const bo=G.boss;
  if(bo&&bo.awake&&bo.hp>0){const m=Math.min(1,4/Math.max(.1,dist(bo,h)));tx=h.x+(bo.x-h.x)*.4*m-.9;tz=h.z+(bo.z-h.z)*.4*m-.9;zm=1.36}
  c.zm=(c.zm||1)+(zm-(c.zm||1))*Math.min(1,dt*2);c.x+=(tx-c.x)*k;c.z+=(tz-c.z)*k;G.shake=Math.max(0,G.shake-dt*1.6);const s=G.shake*.35;
  const sx=rnd(-s,s),sz=rnd(-s,s);cam.position.set(c.x+8.1*c.zm+sx,11.8*c.zm,c.z+8.1*c.zm+sz);scene.fog.near=16*c.zm;scene.fog.far=30*c.zm;cam.lookAt(c.x+sx,.7,c.z+sz);
  sun.position.set(c.x+3,14,c.z-7);sun.target.position.set(c.x,0,c.z);
  lamp.position.set(h.x+.4,2.5,h.z+.4);lamp.intensity=13+Math.sin(G.time*9)*.6+Math.sin(G.time*23)*.5;flash.intensity*=Math.exp(-7*dt);
  const near=G.lit.map(l=>[Math.hypot(l.x-c.x,l.z-c.z),l]).sort((a,b)=>a[0]-b[0]);torches.forEach((t,i)=>{const n=near[i];if(n&&n[0]<17&&(G.opt.hq||i<2)){t.position.set(n[1].lx??n[1].x,n[1].y||1.7,n[1].lz??n[1].z);t.color.set(n[1].c||G.L.biome.pl);t.intensity=(n[1].cr?6:12)*clamp((17-n[0])/4,0,1)*(1+Math.sin(G.time*11+i*2)*.08)}else t.intensity=0});
  post.render(scene,cam);overlay(G.paused?0:dt);UI.hud();stepDoll(dt)};

// ───── titolo ─────
let mCls=PROVA?'denni':store.get('last','guerriero');
function menuScene(){dropStash();G.rigs?.forEach(r=>r[1].dispose());clearWorld();G.hero=null;const g=new Uint8Array(N*N).fill(1);for(let z=20;z<34;z++)for(let x=16;x<40;x++)g[z*N+x]=0;G.L={g,biome:biomeOf(1),lights:[{x:25.2,z:22.2},{x:33.6,z:22.2}]};world.add(G.map3d=buildMesh(G.L));setBiome(G.L.biome);
  for(const l of G.L.lights)addTo(prop('braciere'),l.x,l.z);for(const x of[24.5,35.5])addTo(prop('colonna'),x,21);addTo(prop('ossa'),32.6,25.4);addTo(prop('barile'),35,23);addTo(prop('barile'),35.7,23.5);
  G.rigs=Object.keys(CLASSES).map((k,i)=>{const sv=saves()[k],r=new Rig(k,1,sv&&lookOf(sv.eq));addTo(r.obj,26.35+i*1.36,23.4,0);if(k==='negromante'){r.cane=new Bassotto(caneSt(sv?.lvl||1));r.cane.obj.position.set(-.95,0,.75);r.cane.obj.rotation.y=.35;r.obj.add(r.cane.obj)}if(k==='denni'){r.cane=new Gino(caneSt(sv?.lvl||1));r.cane.obj.position.set(-.95,0,.6);r.cane.obj.rotation.y=.35;r.obj.add(r.cane.obj);if(!G.denni())r.obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.material=MAT.ombra})}return[k,r]})}
function menuStep(dt){G.time+=dt;for(const[k,r]of G.rigs){const on=k===mCls;r.obj.position.z+=((on?25.4:23.2)-r.obj.position.z)*Math.min(1,dt*6);r.cane?.anim(dt,Math.abs((on?25.4:23.2)-r.obj.position.z)>.15);r.x0??=r.obj.position.x;r.obj.position.x+=(r.x0-(on?(r.x0-28)*.16:0)-r.obj.position.x)*Math.min(1,dt*6);r.obj.rotation.y=on?-.3+Math.sin(G.time*.7)*.25:-.2;r.anim(dt,Math.abs((on?25.4:23.2)-r.obj.position.z)>.15?.7:0)}
  for(const l of G.L.lights)if(rnd()<dt*40)F.part(l.x+rnd(-.16,.16),1.05,l.z+rnd(-.16,.16),0,rnd(.9,1.8),0,'#ff9a45',rnd(.4,.7),rnd(.4,.7));if(rnd()<dt*9)F.part(rnd(25,35),rnd(3),rnd(23,28),rnd(-.2,.2),rnd(.2,.6),0,'#ff8a3a',.05,3);
  const p=G.rigs.find(r=>r[0]===mCls)[1].obj.position,hw=9*Math.tan(cam.fov*Math.PI/360)*cam.aspect,X=Math.min(p.x+.02*hw,Math.max(27.2,p.x+.95-hw));G.mx=G.mx===undefined?X:G.mx+(X-G.mx)*Math.min(1,dt*5);cam.position.set(G.mx,2.4,34.2);cam.lookAt(G.mx,1.4,24);sun.position.set(26,10,34);sun.target.position.set(30,0,24);lamp.position.set(p.x-1,2.7,p.z+2.4);lamp.intensity=13;flash.intensity=wLight.intensity=0;
  torches.forEach((t,i)=>{const l=G.L.lights[i];if(l){t.position.set(l.x,1.8,l.z+.3);t.intensity=17*(1+Math.sin(G.time*10+i)*.09)}else t.intensity=0})}
// Denni si sblocca battendo l'ultimo boss con un eroe qualsiasi, e resta sbloccato
G.denni=()=>PROVA||!!store.get('denni',0)||Object.values(saves()).some(s=>s.fine||s.giro);
G.setDif=v=>{const s=saves();if(s[mCls]){s[mCls].dif=v;store.set('saves',s)}};
G.menu=c=>{if(c)mCls=c;UI.menu(mCls,saves())};
G.start=(fresh,dif)=>{if(mCls==='denni'&&!G.denni())return;initAudio();setAudio(G.opt.sound);if(G.busy)return;store.set('last',mCls);const s=saves()[mCls];fade(()=>{G.S=fixSave((!fresh&&s)||newSave(mCls,dif));G.dead=0;G.shop=false;G.cane=null;G.aceto=0;G.recalc();UI.close();loadFloor();if(G.S.kills===0&&G.S.floor===1)setTimeout(()=>UI.toast('Muoviti a sinistra, tieni premuto a destra per attaccare'),1200)})};
G.quit=()=>{if(G.busy)return;fade(()=>{if(G.dead){G.dead=0}G.save();G.S=null;menuScene();G.menu()})};
G.revive=()=>{if(G.busy)return;fade(()=>{G.dead=0;G.cane=null;UI.close();if(G.sec){const h=G.hero;h.hp=G.D.hp;h.res=Math.max(h.res,30);h.dt=0;h.buffs=[];leaveSecret();UI.banner('Il portale si è chiuso')}else loadFloor()})};

// ───── comandi ─────
const stick={id:null,x:0,y:0},T=$('#touch'),SE=$('#stick'),set=(sx,sy)=>{inp.x=(sx+sy)*Math.SQRT1_2;inp.z=(sy-sx)*Math.SQRT1_2};
T.addEventListener('pointerdown',e=>{initAudio();if(e.clientX>W*.5||stick.id!==null||G.paused)return;stick.id=e.pointerId;stick.x=clamp(e.clientX,70,W);stick.y=clamp(e.clientY,70,H-70);SE.style.cssText=`left:${stick.x}px;top:${stick.y}px;opacity:1`;mvS(e);try{T.setPointerCapture(e.pointerId)}catch{}});
function mvS(e){if(e.pointerId!==stick.id)return;let x=e.clientX-stick.x,y=e.clientY-stick.y;const d=Math.hypot(x,y),m=48;if(d>m){x*=m/d;y*=m/d}SE.firstChild.style.transform=`translate(${x}px,${y}px)`;d<7?set(0,0):set(x/m,y/m)}
T.addEventListener('pointermove',mvS);const upS=e=>{if(e.pointerId!==stick.id)return;stick.id=null;set(0,0);SE.style.cssText='opacity:.45';SE.firstChild.style.transform=''};T.addEventListener('pointerup',upS);T.addEventListener('pointercancel',upS);
const at=$('#atk');at.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();inp.atk=true;at.classList.add('on');try{at.setPointerCapture(e.pointerId)}catch{}});for(const k of['pointerup','pointercancel','lostpointercapture'])at.addEventListener(k,()=>{inp.atk=false;at.classList.remove('on')});
[0,1,2,3].forEach(i=>$('#s'+i).addEventListener('pointerdown',e=>{e.preventDefault();useSkill(i)}));for(const[b,k]of[['#pot','pozione'],['#pm','pozMana'],['#pf','pozFurore']])$(b).addEventListener('pointerdown',e=>{e.preventDefault();potion(k)});$('#act').addEventListener('click',interact);
const keys=new Set();function kb(){const h=c=>keys.has(c)?1:0,x=h('KeyD')+h('ArrowRight')-h('KeyA')-h('ArrowLeft'),y=h('KeyS')+h('ArrowDown')-h('KeyW')-h('ArrowUp'),d=Math.hypot(x,y)||1;set(x/d,y/d);inp.atk=!!(h('Space')||h('KeyJ'))}
addEventListener('keydown',e=>{if(e.repeat)return;initAudio();if(e.code==='Escape'){G.back();return}if(e.code==='KeyM'){G.screen==='map'?UI.act('close'):UI.openMap();return}if(e.code==='KeyI'){G.paused?UI.act('close'):UI.openBag();return}if(G.paused)return;if(e.code==='Space')e.preventDefault();keys.add(e.code);kb();const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0)useSkill(i);if(e.code==='KeyQ')potion();if(e.code==='KeyR')potion('pozMana');if(e.code==='KeyF')potion('pozFurore');if(e.code==='KeyE')interact()});
addEventListener('keyup',e=>{keys.delete(e.code);if(!G.paused)kb()});addEventListener('contextmenu',e=>e.preventDefault());
// Android: tasto indietro. Restituisce false se l'app può chiudersi.
G.back=()=>{if(G.screen==='menu')return false;if(G.screen==='dif'){UI.act('difx');return true}if(['bag','shop','pause','win','map'].includes(G.screen))UI.act('close');else if(!G.dead&&!G.busy)UI.pauseMenu();return true};
G.background=v=>{if(v){G.save();if(G.S&&!G.paused&&!G.dead&&!G.busy)UI.pauseMenu()}suspend(v)};
document.addEventListener('visibilitychange',()=>G.background(document.hidden));
Object.assign(G,{useSkill,potion,interact,target,flow,makeItem,loadFloor,dist,ang,score});

UI.initUI(G);quality();menuScene();SE.style.opacity=.45;
document.fonts.load('700 20px Gotisch').finally(()=>{G.menu();$('#fade').style.opacity=0;requestAnimationFrame(frame)});
