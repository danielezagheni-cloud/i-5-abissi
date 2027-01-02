// Modelli: eroi e scheletri da pezzi articolati (rig.js); il resto da primitive smussate con colori per vertice (>1 = luce).
import * as THREE from 'three';
import {MAT} from './mat.js';
import {SkRig,shadowBlob,part,paint,BONE as BN} from './rig.js';
export {MAT,part,paint,shadowBlob};
import {TEX} from './skins.js';
import {WeaponFX} from './aura.js';
import {denniParts} from './denni.js';
const tmp=new THREE.Color(),V3=THREE.Vector3;
function bevel(w,h,d){const r=Math.min(.055,Math.min(w,h,d)*.26),X=w/2,Y=h/2,Z=d/2,P=[],N=[],c=[];for(const sx of[1,-1])for(const sy of[1,-1])for(const sz of[1,-1])c.push([sx,sy,sz]);
  const at=(k,f)=>{const[a,b,e]=c[k];return[[a*X,b*(Y-r),e*(Z-r)],[a*(X-r),b*Y,e*(Z-r)],[a*(X-r),b*(Y-r),e*Z]][f]},nr=(k,f)=>{const n=[0,0,0];n[f]=c[k][f];return n};
  const tri=(...v)=>{const p=v.map(q=>at(...q)),n=v.map(q=>nr(...q)),u=p[1].map((x,i)=>x-p[0][i]),t=p[2].map((x,i)=>x-p[0][i]),k=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];let m=0;for(const q of n)for(let i=0;i<3;i++)m+=q[i]*k[i];for(const i of m>=0?[0,1,2]:[0,2,1]){P.push(...p[i]);N.push(...n[i])}};
  const ix=(a,b,e)=>(a>0?0:4)+(b>0?0:2)+(e>0?0:1),S=[1,-1];
  for(let f=0;f<3;f++)for(const s of S){const g=(p,q)=>{const v=[0,0,0];v[f]=s;v[(f+1)%3]=p;v[(f+2)%3]=q;return[ix(...v),f]};tri(g(1,1),g(-1,1),g(-1,-1));tri(g(1,1),g(-1,-1),g(1,-1));
    const f2=(f+1)%3;for(const t of S){const e=(q,F)=>{const v=[0,0,0];v[f]=s;v[f2]=t;v[(f+2)%3]=q;return[ix(...v),F]};tri(e(1,f),e(-1,f),e(-1,f2));tri(e(1,f),e(-1,f2),e(1,f2))}}
  for(let k=0;k<8;k++)tri([k,0],[k,1],[k,2]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
export function rockGeo(d=1,a=.17){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,s=Math.random()*9;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+a*(Math.sin(x*2.2+s)*Math.sin(y*2.9+s*2)+Math.sin(z*3.7+s));p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
// metallo riconosciuto dal colore: grigi e ori
function shine(c){const mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b),st=(mx-mn)/(mx+.001);return (st<.32&&mx>.05&&mx<.72)?[190,170]:(c.r>.4&&c.g>c.r*.38&&c.g<c.r*.75&&c.b<c.g*.45)?[190,170]:[0,70]}
export class B{
  constructor(stone){this.p=[];this.n=[];this.c=[];this.m=[];this.k=[];this.st=stone}
  tx(k){this.tk=k;return this}
  add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,k=1){
    const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),h=(g.index?g.toNonIndexed():g).applyMatrix4(m),a=h.attributes.position.array,b=h.attributes.normal.array;
    tmp.set(col);const j=k>1?k:.95+Math.random()*.1,q=k>1?[0,0]:this.mr||(this.st?[0,60]:shine(tmp));
    for(let i=0;i<a.length;i+=3){this.p.push(a[i],a[i+1],a[i+2]);this.n.push(b[i],b[i+1],b[i+2]);if(k>1)this.c.push(tmp.r*j,tmp.g*j,tmp.b*j);else this.c.push(Math.min(1,tmp.r*j),Math.min(1,tmp.g*j),Math.min(1,tmp.b*j));this.m.push(q[0],q[1]);this.k.push(k>1?0:this.st?8:q[0]>100?2:this.tk||0)}
    return this}
  wet(v=170){this.mr=v?[0,v]:null;return this}
  box(w,h,d,c,...r){return this.add(bevel(w,h,d),c,...r)}
  cyl(a,b,h,c,...r){return this.add(new THREE.CylinderGeometry(a,b,h,14),c,...r)}
  cone(a,h,c,...r){return this.add(new THREE.ConeGeometry(a,h,9),c,...r)}
  sph(a,c,...r){return this.add(new THREE.SphereGeometry(a,a>.1?16:9,a>.1?12:7),c,...r)}
  ell(a,b,d,c,...r){return this.add(new THREE.SphereGeometry(1,20,14).scale(a,b,d),c,...r)}
  rock(a,b,d,c,...r){return this.add(rockGeo().scale(a,b,d),c,...r)}
  tor(a,b,c,...r){return this.add(new THREE.TorusGeometry(a,b,7,20),c,...r)}
  tube(pts,r,c){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),12,r,7),c)}
  kit(n,tint,s=1,x=0,y=0,z=0,ry=0){const P=part(n),c=new Float32Array(P.n*3),m=new Uint8Array(P.n*2),M=new THREE.Matrix4().makeRotationY(ry).scale(new V3(s,s,s)).setPosition(x,y,z),v=new V3();paint(P,tint,c,0,m);
    for(const i of P.i){v.fromArray(P.p,i*3).applyMatrix4(M);this.p.push(v.x,v.y,v.z);v.fromArray(P.nn,i*3).transformDirection(M);this.n.push(v.x,v.y,v.z);this.c.push(c[i*3],c[i*3+1],c[i*3+2]);this.m.push(m[i*2],m[i*2+1]);this.k.push([1,7,2,3,4,2,0,5,0,3][P.k[i]])}return this}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('mr',new THREE.BufferAttribute(new Uint8Array(this.m),2,true));g.setAttribute('kl',new THREE.BufferAttribute(new Uint8Array(this.k),1));return g}
}
const pv=(ax,ay,az,lx,ly,lz)=>({arm:[ax,ay,az],leg:[lx,ly,lz]});
const eyes=(b,c,y,z,dx=.07,r=.032)=>b.sph(r,c,dx,y,z,0,0,0,4).sph(r,c,-dx,y,z,0,0,0,4);
// ── eroi: ogni pezzo indossato cambia forma (b), materiale (t, dal livello) e colori (q, dalla rarità)
const MET=[null,'#8ea860','#b0503e','#8cc4ec','#7c5ec0'],LEA=[null,'#5c6c30','#74281c','#54789c','#4c3478'];
const ACC=['#c8a868','#4f86ff','#f0b52a','#ff6a1a'],CLO=[null,'#2448c0','#b8820e','#a81e0c'],CLS={guerriero:'#b01e2c',maga:'#4a4384',cacciatrice:'#0a7850',negromante:'#23222c',ladro:'#9c4414'};
// set epici: metallo, cuoio, stoffa, luce
const EP={drago:['#d8842c','#3a1a12','#7a1408','#ff5a18'],inverno:['#b4e4f4','#2c5870','#0c6c90','#48ecff'],tempesta:['#8c9cf0','#23284a','#2222a0','#7f88ff'],sangue:['#54202c','#1e0c10','#980420','#ff1844'],alba:['#f0c868','#a88848','#c4ae7c','#ffd040']};
const AC=i=>i.q===4?EP[i.s][3]:ACC[i.q],CL=i=>i.q===4?EP[i.s][2]:CLO[i.q],MT=i=>i.q===4?EP[i.s][0]:MET[i.t],LT=i=>i.q===4?EP[i.s][1]:LEA[i.t];
const acc=i=>i?.q>=3?[AC(i),1.8]:ACC[i?i.q:0],M4=(x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).scale(new V3(s,s,s)).setPosition(x,y,z);
export const SHOW={guerriero:{elmo:{q:0,t:0,b:1},armatura:{q:1,t:0,b:1},guanti:{q:0,t:0,b:1},stivali:{q:0,t:0,b:1},arma:{q:0,t:0,b:0}},
  maga:{elmo:{q:0,t:0,b:0},armatura:{q:0,t:0,b:0},stivali:{q:0,t:0,b:0},arma:{q:1,t:0,b:0}},cacciatrice:{elmo:{q:0,t:0,b:0},armatura:{q:1,t:0,b:0},guanti:{q:0,t:0,b:0},stivali:{q:0,t:0,b:0},arma:{q:0,t:0,b:0}},
  negromante:{elmo:{q:0,t:0,b:0},armatura:{q:0,t:0,b:0},stivali:{q:0,t:0,b:0},arma:{q:0,t:0,b:0}},ladro:{elmo:{q:0,t:0,b:0},armatura:{q:0,t:0,b:0},guanti:{q:0,t:0,b:0},stivali:{q:0,t:0,b:0},arma:{q:0,t:0,b:0}},denni:{elmo:{q:0,t:0,b:2},arma:{q:0,t:0,b:0}}};
const G2={guerriero:'Knight',maga:'Mage',cacciatrice:'Rogue',negromante:'Mage',ladro:'Rogue'},ROBE=k=>k==='maga'||k==='negromante';
const PUG=[['Knife',1.25],['Skeleton_Blade',.62],['1H_Sword',.66]];
const wpn=(k,W)=>{const z=1+W.t*.05,b=W.b;return k==='ladro'?[PUG[b][0],M4(0,0,0,PUG[b][1]*z)]:k==='negromante'?['2H_Staff',M4(-.3,0,0,z,0,0,Math.PI/2)]:k==='guerriero'?[['1H_Sword','Skeleton_Blade','2H_Sword'][b],M4(0,0,0,[1.05,.95,.88][b]*z)]:k==='maga'?[['2H_Staff','Skeleton_Staff','1H_Wand'][b],M4(0,0,0,[1,.85,1.5][b]*z)]:[['1H_Crossbow','2H_Crossbow','Skeleton_Crossbow'][b],b===2?M4(0,0,0,z,0,Math.PI/2):M4(0,0,0,z)]};
// corna, punte e ali dei set epici. Le ali compaiono solo con il set completo.
export const taper=(pts,r0,r1)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),g=new THREE.TubeGeometry(c,10,1,7),p=g.attributes.position,v=new V3(),q=new V3();for(let i=0;i<=10;i++){c.getPointAt(i/10,q);const r=r0+(r1-r0)*i/10;for(let j=0;j<8;j++){const e=i*8+j;v.fromBufferAttribute(p,e).sub(q).multiplyScalar(r).add(q);p.setXYZ(e,v.x,v.y,v.z)}}return g};
export const tri=l=>{const p=[];for(let i=0;i<l.length;i+=3){const[a,b,c]=l.slice(i,i+3);p.push(...a,...b,...c,...a,...c,...b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
const shard=(w,h)=>new THREE.OctahedronGeometry(1).scale(w,h,w*.6);
const zig=(b,pts,r,c,k)=>{for(let i=1;i<pts.length;i++)b.add(taper([pts[i-1],pts[i].map((v,e)=>(v+pts[i-1][e])/2),pts[i]],r*(1-(i-1)/pts.length),r*(1-i/pts.length)),c,0,0,0,0,0,0,k)};
function epico(L,o,z){const H=L.elmo,a=L.armatura,W=L.arma,F=L.full,add=(b,bone)=>o.push({geo:b.build(),bone});
  if(H?.s){const[m,l,c,e]=EP[H.s],b=new B().tx(5);for(const s of[1,-1]){
      if(H.s==='drago')b.add(taper([[.42*s,.55,.05],[.72*s,.72,-.05],[.86*s,1.02,-.12],[.74*s,1.32,.02]],.13,.015),'#2a1a16').add(taper([[.45*s,.32,-.05],[.68*s,.3,-.22],[.84*s,.42,-.4]],.08,.01),'#2a1a16').add(shard(.05,.12),e,.74*s,1.36,.03,0,0,0,2);
      if(H.s==='inverno')for(let i=0;i<4;i++)b.add(shard(.075,.34-.05*i),i%2?'#8fe8ff':'#d8f8ff',(.14+i*.13)*s,.98-i*.09,.1-i*.1,0,0,-.28*s*i-.1*s,i%2?1.25:1);
      if(H.s==='tempesta')zig(b,[[.44*s,.5,0],[.7*s,.72,-.04],[.6*s,.86,-.04],[.9*s,1.16,-.1],[.82*s,1.24,-.1],[1.02*s,1.5,-.16]],.06,e,1.7);
      if(H.s==='sangue')for(let i=0;i<3;i++)b.add(taper([[.4*s,.62-i*.2,-.08],[(.66+.04*i)*s,.78-i*.18,-.22],[(.72+.1*i)*s,1.12-i*.26,-.42]],.075,.008),i?'#3a0c14':e,0,0,0,0,0,0,i?1:1.4)}
    if(H.s==='alba'){b.tor(.62,.035,e,0,.62,-.42,0,0,0,1.8);for(let i=0;i<12;i++){const w=i*.5236;b.add(shard(.045,i%2?.13:.22),e,Math.sin(w)*.74,.62+Math.cos(w)*.74,-.42,0,0,-w,1.7)}}
    if(H.s==='inverno')b.add(shard(.09,.42),'#e8ffff',0,1.04,.16,0,0,0,1.3);add(b,BN.head)}
  if(a?.s){const[m,l,c,e]=EP[a.s];for(const[bn,s]of[[4,1],[9,-1]]){const b=new B();for(let i=0;i<3;i++){if(a.s==='inverno')b.add(shard(.06,.24),'#a8ecff',0,.02+i*.06,-.16-i*.05,-1.2+i*.4,0,0,1.15);else if(a.s==='alba')b.ell(.07,.2,.03,'#fff4dc',0,-.02+i*.08,-.18,-1.4+i*.3);else b.cone(.055,.3,a.s==='drago'?'#2a1a16':m,0,-.04+i*.09,-.2,-1.9+i*.3)}add(b,bn)}
    const b=new B();b.add(shard(.1,.15),e,0,.22,.36,0,0,0,2);add(b,BN.chest)}
  if(W?.s){const e=EP[W.s][3],b=new B();for(let i=0;i<4;i++)for(const s of[1,-1]){const y=(.55+i*.24)*z;if(W.s==='inverno')b.add(shard(.035,.13),'#c8f8ff',0,y,.1*s,.7*s,0,0,1.3);else if(W.s==='tempesta')b.box(.02,.14,.03,e,0,y,.13*s,.8*s,0,0,2);else b.cone(.03,.16,e,0,y,.13*s,1.1*s,0,0,1.6)}if(o.some(p=>/Sword/.test(p[0])))add(b,BN.hr)}
  if(F){const[m,l,c,e]=EP[F],b=new B(),Z=-.34;for(const s of[1,-1]){const P=(x,y,q=0)=>[x*s,y,Z-q];
      if(F==='drago'){b.tx(6);const r=P(.12,.25),el=P(.85,1.1,.18),tip=[P(1.95,1.2,.42),P(1.85,.45,.4),P(1.4,-.1,.34),P(.75,-.3,.22)];b.add(taper([r,P(.45,.75,.12),el],.09,.06),'#3a1712');for(const t of tip)b.add(taper([el,el.map((v,i)=>(v+t[i])/2+(i===1?.08:0)),t],.055,.012),'#3a1712');const q=[...tip,r],T=[];for(let i=0;i<4;i++){const A=q[i],C=q[i+1],M=A.map((v,k)=>((v+C[k])/2)*.72+el[k]*.28);T.push(el,A,M,el,M,C)}b.add(tri(T),'#b02a12');b.add(shard(.05,.14),e,...el,0,0,0,2)}
      if(F==='inverno')for(let i=0;i<6;i++){const w=.35+i*.3;b.add(shard(.12,.62-.055*i),i%2?'#60dcff':'#c4f4ff',Math.sin(w)*(1.0+.1*(i%2))*s,.3+Math.cos(w)*.95,Z-.1,0,0,-w*s,i%2?1.35:1)}
      if(F==='tempesta'){for(let i=0;i<4;i++){const w=.5+i*.42,d=[Math.sin(w),Math.cos(w)],n=[d[1],-d[0]],K=(r,k)=>P(.15+d[0]*r+n[0]*k,.2+d[1]*r+n[1]*k,.1);zig(b,[K(0,0),K(.45,.12),K(.55,-.06),K(1,.1),K(1.1,-.05),K(1.6-.12*i,.06)],.065,i%2?'#b8c4ff':e,1.7)}}
      if(F==='sangue')for(let i=0;i<5;i++){const w=.3+i*.42,l=1.55-.12*i;b.add(taper([P(.12,.2),P(.2+Math.sin(w)*l*.6,.25+Math.cos(w)*l*.62+.12,.12),P(.2+Math.sin(w+.3)*l,.2+Math.cos(w+.3)*l,.3)],.085,.006),i%2?'#5a0818':e,0,0,0,0,0,0,i%2?1:1.35)}
      if(F==='alba')for(let r=0;r<2;r++)for(let i=0;i<8;i++){const w=.45+i*.24,l=(r?.62:1.05)-.05*i;b.ell(.1,l*.5,.025,r?'#fff6e0':'#ffd86a',(.2+Math.sin(w)*l*.72)*s,.28+Math.cos(w)*l*.72,Z-.12+r*.05,0,0,-w*s,r||i%2?1:1.3)}}
    add(b,BN.chest)}}
function heroParts(k,L){L=L||SHOW[k];if(k==='denni')return denniParts(L||{},{B,BN,M4,AC,MT:i=>i?MT(i):null,taper});const a=L.armatura,H=L.elmo,G=L.guanti,S=L.stivali,W=L.arma||{q:0,t:0,b:0},c0=CLS[k],o=[];
  const ti=(i,x={})=>({2:i?MT(i):null,3:i?LT(i):null,4:i&&i.q>=3?CL(i):c0,5:acc(i),...x});
  const LD=a=>k==='ladro'&&!(a&&a.q>=3)?{4:'#4c3630'}:{}; // il ladro veste scuro, il colore è sul cappuccio
  // corpo, braccia, gambe
  o.push([(a?[ROBE(k)?'Mage':'Rogue','Knight','Mage','Barbarian'][a.b]:ROBE(k)?'Mage':k==='guerriero'?'Barbarian':'Rogue')+'_Body',ti(a,LD(a))]);
  const A=G?['Rogue','Knight','Barbarian'][G.b]:ROBE(k)?'Mage':'Barbarian';for(const s of['Left','Right'])o.push([A+'_Arm'+s,ti(G||a,{...(G?{}:{2:null,3:null}),...LD(a)})]);
  const F=S?[ROBE(k)?'Mage':'Rogue','Knight','Barbarian'][S.b]:ROBE(k)?'Mage':'Rogue';for(const s of['Left','Right'])o.push([F+'_Leg'+s,ti(S)]);
  if(k!=='ladro'&&a&&(a.q>0||k!=='maga'))o.push(['Knight_Cape',{4:CL(a)||c0},{m:M4(0,.24,0,1+Math.min(3,a.q)*.05).multiply(M4(0,-.24,0))}]);
  // testa
  const hood=H&&H.b===0&&k!=='maga',ht=ti(H,{4:H&&CL(H)||c0});const sk0=k==='negromante'?{0:'#b9c4b4',1:'#4c4b56',6:['#5affa0',3]}:{};o.push([hood?'Rogue_Head_Hooded':G2[k]+'_Head',hood?{...ht,...sk0}:{4:c0,...sk0}]);
  if(H){if(H.b===0&&!hood)o.push(['Mage_Hat',{...ht,5:H.q?acc(H):null}]);if(H.b===1)o.push(['Knight_Helmet',ht]);if(H.b===2)o.push([k==='guerriero'?'Skeleton_Warrior_Helmet':'Barbarian_Hat',{...ht,7:null},k==='guerriero'?{m:M4(0,.05,0,.9)}:{}]);
    const b=new B(),g=H.q>=3?1.9:1;if(H.b===3){const c=H.q?AC(H):'#d8a030';const y=k==='guerriero'?.74:.7;b.cyl(.54,.53,.15,c,0,y,0,0,0,0,g*.75);for(let i=0;i<8;i++)b.cone(.075,.28+H.q*.05,c,Math.sin(i*.785)*.48,y+.19,Math.cos(i*.785)*.48,0,0,0,g*.75)}
    else if(H.q>0&&!(H.b===0))b.add(new THREE.OctahedronGeometry(.1),AC(H),0,H.b===2?.72:.82,.55,0,0,0,H.q>1?1.9:1.4);if(b.p.length)o.push({geo:b.build(),bone:BN.head})}
  // spallacci e gemme: crescono con la rarità
  if(a&&a.q>0)for(const[bn,s]of[[4,1],[9,-1]]){const b=new B(),r=.15+a.q*.02,g=a.q>=3?1.8:1;b.ell(r,r*.8,r,MT(a)||'#aab2ba',0,.04,0).tor(r*.95,.026,AC(a),0,.09,0,Math.PI/2,0,0,g);if(a.q>1)for(let i=0;i<a.q;i++)b.cone(.045,.2+a.t*.03,AC(a),0,-.02+i*.07,-.2,-1.9,0,0,g);o.push({geo:b.build(),bone:bn})}
  if(L.amuleto)o.push({geo:new B().add(new THREE.OctahedronGeometry(.075),AC(L.amuleto),0,.1,.33,0,0,0,L.amuleto.q?1.9:1.2).build(),bone:BN.chest});
  if(L.anello)o.push({geo:new B().tor(.12,.025,AC(L.anello),0,.03,0,Math.PI/2,0,0,L.anello.q?1.8:1).build(),bone:12});
  // arma e mano sinistra
  const wt={2:MT(W),3:LT(W),4:W.q?AC(W):null,5:acc(W),7:null,8:[W.q?AC(W):'#58d06a',1.6]},z=1+W.t*.05,r=new B(),wg=W.q>=3?2.2:1.5;
  if(k==='guerriero'){const n=['1H_Sword','Skeleton_Blade','2H_Sword'][W.b],s=[1.05,.95,.88][W.b]*z;o.push([n,wt,{m:M4(0,0,0,s)}]);if(W.q){r.box(.05,[.95,.8,1.2][W.b]*s,.16*s,AC(W),0,[.85,.85,1.05][W.b]*s,0,0,0,0,wg);o.push({geo:r.build(),bone:BN.hr})}
    if(a)o.push([['Round_Shield','Rectangle_Shield','Spike_Shield','Badge_Shield'][Math.min(3,a.q)],{2:MT(a),3:LT(a)||c0,5:acc(a)}])}
  if(k==='maga'){const n=['2H_Staff','Skeleton_Staff','1H_Wand'][W.b];o.push([n,wt,{m:M4(0,0,0,[1,.85,1.5][W.b]*z)}]);if(W.q>1){for(let i=0;i<4;i++)r.add(new THREE.OctahedronGeometry(.05),AC(W),Math.cos(i*1.57)*.26,1.05*z,Math.sin(i*1.57)*.26,0,0,0,2.2);o.push({geo:r.build(),bone:BN.hr})}o.push(['Spellbook_open',{4:c0,5:acc(a)}])}
  if(k==='cacciatrice'){const n=['1H_Crossbow','2H_Crossbow','Skeleton_Crossbow'][W.b];o.push([n,wt,{m:W.b===2?M4(0,0,0,z,0,Math.PI/2):M4(0,0,0,z)}]);if(W.q){r.sph(.07,AC(W),0,.45,0,0,0,0,wg);o.push({geo:r.build(),bone:BN.hr})}}
  if(k==='negromante'){ // falce, teschio che fluttua, ossa sulle spalle
    const me=MT(W)||'#aeb8b4',ed=W.q?AC(W):'#58ff9c',s=b=>b,P=[[[0,1.12,-.12],[0,1.36,.28],[0,1.3,.72],[0,.96,1.08]],[[0,1.1,-.25],[0,1.42,.1],[0,1.42,.6],[0,1.2,1]],[[0,1.15,-.1],[0,1.3,.35],[0,1.1,.75],[0,.72,.86]]][W.b].map(p=>p.map(v=>v*z));
    r.cyl(.035,.045,2.15*z,LT(W)||'#4a3a30',0,.2*z,0).tor(.06,.022,me,0,.9*z,0,Math.PI/2).sph(.075,'#e6dcc0',0,1.2*z,-.04);r.tx(2);r.add(taper(P,.15,.012).scale(.3,1,1),me);r.tx(0);r.add(taper(P.map(p=>[0,p[1]-.075,p[2]-.03]),.05,.01).scale(.35,1,1),ed,0,0,0,0,0,0,wg);r.cone(.05,.2,'#e6dcc0',0,-.94*z,0,Math.PI);o.push({geo:r.build(),bone:BN.hr,m:M4(-.3,0,0,1,0,0,Math.PI/2)});const SM=new THREE.Matrix4().makeBasis(new V3(0,0,1),new V3(1,0,0),new V3(0,1,0)).scale(new V3(.46,.46,.46)).setPosition(.48,.12,.16);
    o.push(['Skeleton_Mage_Skull',{7:'#e8dfc6'},{bone:BN.hl,m:SM.clone().multiply(M4(0,-1.5,0))}],{geo:new B().sph(.075,ed,.17,.42,.42,0,0,0,3.4).sph(.075,ed,-.17,.42,.42,0,0,0,3.4).cone(.24,.7,ed,0,1.12,0,0,0,0,1.7).cone(.13,.42,ed,.24,.98,0,0,0,-.35,1.5).cone(.12,.36,ed,-.23,.95,.05,0,0,.35,1.5).cone(.12,.3,ed,0,-.12,.05,Math.PI,0,0,1.5).build(),m:SM,bone:BN.hl});
    if(!a||a.q<1)for(const bn of[4,9]){const b=new B();b.sph(.14,'#e2d8bc',0,.02,0);for(let i=0;i<3;i++)b.cone(.04,.24,'#e2d8bc',0,.02+i*.07,-.12-i*.02,-1.7+i*.5);o.push({geo:b.build(),bone:bn})}
    const b=new B();for(let i=0;i<4;i++)b.box(.4-i*.05,.035,.05,'#dcd2b4',0,.16-i*.1,.3-i*.005,.1);b.sph(.05,ed,0,.23,.33,0,0,0,2.4);o.push({geo:b.build(),bone:BN.chest});
    if(hood)o.push({geo:new B().ell(.1,.085,.06,'#e8dfc6',0,.8,.42).sph(.022,ed,.04,.8,.48,0,0,0,3).sph(.022,ed,-.04,.8,.48,0,0,0,3).cone(.035,.24,'#e2d8bc',.17,.9,.36,-.1,0,-.6).cone(.035,.24,'#e2d8bc',-.17,.9,.36,-.1,0,.6).build(),bone:BN.head})}
  if(k==='ladro'){const[n,s]=PUG[W.b],q=s*z;o.push([n,wt,{m:M4(0,0,0,q)}],[n,wt,{bone:BN.hl,m:M4(0,0,0,q,0,Math.PI,0)}]);if(W.q)for(const bn of[BN.hr,BN.hl])o.push({geo:new B().box(.03,[.32,.8,.85][W.b]*q,.07,AC(W),0,[.42,.75,.72][W.b]*q,0,0,0,0,wg).build(),bone:bn});
    const c=H&&CL(H)||c0,b=new B().tx(4);b.ell(.4,.25,.36,H&&H.q>=3?c:'#33262a',0,.14,.19).tor(.35,.085,c,0,-.02,.03,Math.PI/2);o.push({geo:b.build(),bone:BN.head});
    const v=new B().tx(4);v.box(.16,.62,.04,c,.16,-.2,-.36,.2,0,.12).box(.14,.5,.04,c,-.02,-.14,-.37,.25,0,-.1);v.tx(3);v.box(.07,.78,.05,'#3a2416',0,-.06,.3,0,0,.75);v.tx(2);for(let i=0;i<3;i++)v.cone(.03,.17,'#c4ccd6',-.14+i*.14,.05-i*.13,.35,Math.PI);o.push({geo:v.build(),bone:BN.chest})}
  epico(L,o,z);return o}
const HA={guerriero:['1H_Melee_Attack_Slice_Diagonal',.42],maga:['Spellcast_Shoot',.45],cacciatrice:['1H_Ranged_Shoot',.3],negromante:['Spellcast_Shoot',.45],ladro:['1H_Melee_Attack_Slice_Diagonal',.42]};
// ── nemici articolati
const sk=(f,t,...arms)=>{const S='Skeleton_'+f+'_',o=[];for(const p of{Warrior:['Helmet','Cloak','Head'],Minion:['Cloak','Head'],Mage:['Hat','Skull'],Rogue:['Hood','Cape','Head']}[f].concat('Body','ArmLeft','ArmRight','LegLeft','LegRight','Jaw','Eyes'))o.push([S+p,t]);for(const a of arms)o.push([a,t]);return o};
const ME=['1H_Melee_Attack_Chop',.45],SL=['1H_Melee_Attack_Slice_Diagonal',.42],CA=['Spellcast_Shoot',.45],SH=['1H_Ranged_Shoot',.3],WK='Walking_D_Skeletons';
const orbT=(t,c,e)=>({...t,8:[e||c,2.6]}),FI=orbT({7:'#c07050',2:'#5a3430',3:'#4a1c12',4:'#7a1408',mul:'#ffd0c0'},'#ff7a20'),IC=orbT({7:'#a8c8e0',2:'#7fa8cc',3:'#4a6a88',4:'#2a5a94'},'#60c8ff'),VO=orbT({7:'#a890c8',2:'#5c4a88',3:'#3a2858',4:'#4a1c90'},'#c060ff'),SW=orbT({7:'#c0c890',2:'#7a8a68',3:'#5a5a2c',4:'#3c5a20'},'#a0ff50'),CR=orbT({},'#50c8ff');
const horn=(c,g)=>{const b=new B();for(const s of[1,-1])for(let i=0;i<3;i++)b.cone(.07,.34-i*.06,c,s*(.2+i*.16),1.12-i*.12,.02,0,0,-s*(.3+i*.35),g);return{geo:b.build(),bone:BN.head}};
export const KITS={
  scheletro:{v:['scheletro','ossuto'],parts:()=>sk('Warrior',CR,'Skeleton_Blade','Skeleton_Shield_Large_A'),atk:ME,walk:WK,S:.92},ossuto:{parts:()=>sk('Minion',CR,'Skeleton_Axe'),atk:SL,walk:WK,S:.9},
  arciere:{parts:()=>[...sk('Rogue',orbT({4:'#3a2f5c'},'#a080ff')),['Skeleton_Crossbow',CR,{m:M4(0,0,0,1,0,Math.PI/2)}]],atk:SH,walk:WK,S:.92},
  ardente:{parts:()=>[...sk('Warrior',FI,'Skeleton_Blade','Skeleton_Shield_Small_A'),horn('#ff7a20',2)],atk:ME,S:1},
  draugr:{parts:()=>[...sk('Warrior',IC,'Skeleton_Axe','Skeleton_Shield_Large_A'),{geo:new B().cone(.24,.55,'#dfe9f2',0,.02,.3,2.9).cone(.14,.4,'#c8d8e8',.16,.08,.28,2.8,0,.2).cone(.14,.4,'#c8d8e8',-.16,.08,.28,2.8,0,-.2).build(),bone:BN.head}],atk:ME,walk:WK,S:1},
  guardiano:{parts:()=>[...sk('Warrior',VO,'Skeleton_Blade','Skeleton_Shield_Large_A'),{geo:new B().tor(.62,.045,'#b45cff',0,.95,-.25,0,0,0,2).build(),bone:BN.head}],atk:SL,S:1.02},
  strega:{parts:()=>sk('Mage',SW,'Skeleton_Staff'),atk:CA,S:.95},cultista:{parts:()=>[...sk('Mage',FI,'Skeleton_Staff')],atk:CA,S:.95},sciamano:{parts:()=>sk('Mage',IC,'Skeleton_Staff'),atk:CA,S:.95},
  tessitore:{parts:()=>sk('Mage',VO,'Skeleton_Staff'),atk:CA,S:.98},
  gelida:{parts:()=>heroParts('cacciatrice',{elmo:{q:1,t:3,b:0},armatura:{q:1,t:3,b:0},guanti:{q:0,t:3,b:0},stivali:{q:0,t:3,b:0},arma:{q:1,t:3,b:0}}).map(p=>p.geo?p:[p[0],{...p[1],4:'#5fa4dc',0:'#b4d4ee'},p[2]]),atk:SH,S:.95},
  mercante:{parts:()=>[['Barbarian_Body',{4:'#1c7470',2:'#c8b890'}],['Mage_ArmLeft',{4:'#1c7470'}],['Mage_ArmRight',{4:'#1c7470'}],['Mage_LegLeft',{}],['Mage_LegRight',{}],['Barbarian_Head',{}],['Mage_Hat',{4:'#1c7470',5:'#d8a030'},{m:M4(0,.02,0,.92)}],
    {geo:new B().box(.8,.85,.42,'#6b4420',0,0,-.5).cyl(.17,.17,.95,'#b8a880',0,.52,-.5,0,0,Math.PI/2).box(.84,.08,.45,'#c79a3c',0,.1,-.5).box(.84,.08,.45,'#c79a3c',0,-.22,-.5).build(),bone:BN.chest},{geo:new B().box(.03,.2,.03,'#333333',0,0,0).box(.2,.24,.2,'#ffb84a',0,-.22,0,0,0,0,2.4).cone(.17,.12,'#333333',0,-.04,0).box(.24,.04,.24,'#333333',0,-.35,0).build(),bone:BN.hr,m:M4(0,0,0,1,Math.PI)}],atk:CA,S:.95}};
for(const k in G2)KITS[k]={parts:l=>heroParts(k,l),atk:HA[k],S:1,...(k==='ladro'?{alt:['1H_Melee_Attack_Chop',.45]}:{})};
KITS.denni={parts:l=>heroParts('denni',l),atk:HA.guerriero,alt:['1H_Melee_Attack_Chop',.45],S:.95,sh:.2,w:1.1};
KITS.servo={parts:()=>[...sk('Minion',{7:'#d8e8d0',6:['#58ff9c',3],4:'#1e2a26'},'Skeleton_Blade')],atk:SL,S:.82};
KITS.golem={parts:()=>[...sk('Warrior',{7:'#dcd8bc',6:['#58ff9c',3.4],2:'#b8b496',3:'#6a5a40',4:'#3c6a50'},'Skeleton_Axe').filter(p=>!/Helmet|Cloak/.test(p[0])),...[4,9].map(bn=>{const b=new B();b.sph(.3,'#d8d0b0',0,.05,0);for(let i=0;i<5;i++)b.cone(.07,.5,'#e8e0c4',0,-.02+i*.1,-.2-(i%2)*.05,-1.9+i*.4);return{geo:b.build(),bone:bn}}),{geo:new B().add(new THREE.OctahedronGeometry(.13).scale(1,1.4,.7),'#58ff9c',0,.05,.36,0,0,0,2.4).build(),bone:BN.chest}],atk:SL,S:1.65,w:1.2};

function sword(b,len,col,y=-.6,w=.09){b.box(w,.035,len,col,0,y,.14+len/2).box(w*.5,.04,len*.9,'#f4f4ff',0,y+.004,.14+len/2)
  .cone(w*.62,.18,col,0,y,.2+len,Math.PI/2).box(.32,.07,.07,'#b08a3a',0,y,.13).cyl(.03,.03,.24,'#3a2415',0,y,0,Math.PI/2).sph(.05,'#b08a3a',0,y,-.14)}
function bow(b,c,y=-.55){for(let i=-3;i<=3;i++){const a=i*.34;b.box(.045,.05,.22,c,0,y+Math.cos(a)*.62-.45+.0,Math.sin(a)*.72,a,0,0)}
  b.box(.012,.012,1.18,'#d9d2c0',0,y-.14,0)}

// Ogni ricetta restituisce le geometrie {body, legL, legR, armL, armR}. Anche a y=0.75, spalle a y=1.3.
export const R={
  zombi(){const s='#6f7f5a',d='#4d5a3e',c='#4b3a2c',b=new B();
    b.box(.54,.52,.36,s,0,1.08,.06,.25).box(.5,.3,.34,c,0,.8,0).box(.3,.24,.05,'#5e1512',.05,1.05,.27,.25).box(.05,.2,.06,'#d6cdb2',.12,1.08,.29,.25).box(.05,.2,.06,'#d6cdb2',0,1.08,.29,.25)
     .sph(.2,s,.02,1.5,.2).box(.22,.08,.12,'#2a0b0a',.02,1.4,.34).sph(.12,d,-.24,1.36,.05);eyes(b,'#d8ff50',1.53,.38,.08,.03);
    const leg=()=>new B().box(.2,.45,.24,c,0,-.22,0).box(.17,.3,.2,s,0,-.55,0).box(.18,.1,.32,d,0,-.7,.05).build();
    const arm=()=>new B().box(.16,.36,.18,s,0,-.18,0).box(.14,.34,.15,d,0,-.5,0).cone(.03,.14,'#d6cdb2',.05,-.72,.04,Math.PI).cone(.03,.14,'#d6cdb2',-.05,-.72,.04,Math.PI);
    return{body:b.build(),legL:leg(),legR:leg(),armL:arm().build(),armR:arm().build(),reach:1}},
  diavoletto(){const s='#a32a1c',d='#6e160f',b=new B();
    b.sph(.32,s,0,1.0,0).sph(.24,d,0,.84,.02).sph(.27,s,0,1.45,.08).cone(.07,.36,'#e6d8b4',.18,1.72,.02,-.3,0,-.5).cone(.07,.36,'#e6d8b4',-.18,1.72,.02,-.3,0,.5)
     .box(.24,.05,.06,'#1a0505',0,1.34,.31).cone(.03,.09,'#fff',.07,1.34,.34,Math.PI).cone(.03,.09,'#fff',-.07,1.34,.34,Math.PI)
     .cone(.09,.3,d,.3,1.47,.02,0,0,-1.5).cone(.09,.3,d,-.3,1.47,.02,0,0,1.5).cyl(.03,.05,.5,d,0,.72,-.38,1.1).cone(.08,.16,d,0,.86,-.62,-1);eyes(b,'#ffd23a',1.5,.3,.1,.045);
    const leg=()=>new B().box(.15,.4,.18,s,0,-.3,0).box(.17,.12,.3,d,0,-.68,.06).build();
    const arm=()=>new B().box(.12,.36,.13,s,0,-.18,0).box(.12,.26,.12,d,0,-.45,.03).cone(.035,.2,'#e6d8b4',.05,-.66,.05,Math.PI).cone(.035,.2,'#e6d8b4',-.05,-.66,.05,Math.PI);
    return{body:b.build(),legL:leg(),legR:leg(),armL:arm().build(),armR:arm().build(),scale:.72}},
  carnefice(){const s='#9b6a58',d='#6b4034',ap='#b9a98c',b=new B();
    b.box(1,.72,.62,s,0,1.2,0,.1).sph(.46,s,0,.94,.16).box(.7,.95,.06,ap,0,.92,.52,.05).box(.4,.4,.03,'#6e0f0c',.08,.9,.57,.05).box(.2,.25,.03,'#8a1510',-.18,1.15,.55,.05)
     .box(.9,.12,.64,'#2a1a10',0,.74,0).sph(.3,d,.58,1.5,0).sph(.33,'#4a4d55',-.6,1.52,0).cone(.06,.3,'#c9c3b0',-.62,1.92,0).cone(.05,.24,'#c9c3b0',-.8,1.82,0,0,0,.6)
     .cyl(.24,.27,.4,'#33241a',0,1.74,.14).cone(.24,.24,'#33241a',0,2.04,.14).box(.3,.05,.04,'#0a0506',0,1.76,.39).tor(.3,.035,'#777b85',0,1.52,.08,1.4);eyes(b,'#ff2a10',1.77,.4,.09,.042);
    const leg=()=>new B().box(.34,.45,.38,'#33241a',0,-.22,0).box(.3,.3,.34,d,0,-.56,0).box(.34,.12,.5,'#1c1410',0,-.69,.06).build();
    const arm=()=>new B().box(.3,.42,.32,s,0,-.2,0).box(.29,.38,.3,d,0,-.55,0).box(.32,.14,.33,'#777b85',0,-.6,0).sph(.17,s,0,-.8,0);
    const ar=arm().cyl(.05,.05,.7,'#3a2415',0,-.82,.25,Math.PI/2).box(.06,.62,.75,'#a9afba',0,-.98,.92).box(.03,.1,.77,'#f0f2f8',0,-1.3,.92).box(.07,.16,.3,'#7a120e',0,-1.18,1.1);
    const al=arm().tor(.12,.03,'#777b85',0,-1,0).tor(.12,.03,'#777b85',0,-1.17,0,0,1.5).tor(.12,.03,'#777b85',0,-1.34,0).cone(.1,.4,'#a9afba',0,-1.6,.06,2.6);
    return{body:b.build(),legL:leg(),legR:leg(),armL:al.build(),armR:ar.build(),scale:1.62,shx:.66}},
  signore(){const s='#3a2226',a='#1e161c',f='#ff5a14',b=new B();
    b.box(.92,.7,.52,a,0,1.2,0).box(.6,.4,.5,s,0,.86,0).box(.1,.5,.02,f,0,1.18,.265,0,0,0,3).box(.4,.05,.02,f,0,1.3,.265,0,0,.3,3).box(.4,.05,.02,f,0,1.1,.265,0,0,-.3,3)
     .box(.72,.14,.56,'#8a6a2a',0,.76,0).box(.34,.7,.05,'#4c0f10',0,.42,.28).box(.8,.9,.05,'#4c0f10',0,.7,-.34,.2)
     .sph(.3,a,.58,1.5,0).sph(.3,a,-.58,1.5,0).cone(.09,.5,'#d9c9a0',.66,1.86,0,0,0,-.3).cone(.09,.5,'#d9c9a0',-.66,1.86,0,0,0,.3)
     .box(.32,.38,.34,s,0,1.76,.08).box(.24,.06,.1,f,0,1.63,.24,0,0,0,2.4)
     .cone(.1,.5,'#d9c9a0',.28,2.02,.02,0,0,-1.1).cone(.08,.5,'#d9c9a0',.52,2.3,.02,0,0,-.1).cone(.1,.5,'#d9c9a0',-.28,2.02,.02,0,0,1.1).cone(.08,.5,'#d9c9a0',-.52,2.3,.02,0,0,.1);
    for(const q of[1,-1]){for(let i=0;i<4;i++)b.box(.05,.9-i*.12,.32,i%2?'#4c0f10':'#5e1614',q*(.5+i*.34),1.75-i*.16,-.42-i*.08,.2,q*.3,-q*(.5+i*.22));b.cyl(.05,.07,1.5,a,q*.95,2.02,-.45,0,0,-q*1.05)}
    eyes(b,'#ffd060',1.81,.27,.09,.045);
    const leg=()=>new B().box(.3,.45,.34,s,0,-.22,0).box(.3,.32,.34,a,0,-.55,0).box(.08,.2,.02,f,0,-.52,.18,0,0,0,2.4).box(.32,.12,.48,a,0,-.69,.06).build();
    const arm=()=>new B().box(.25,.42,.28,s,0,-.2,0).box(.28,.38,.3,a,0,-.55,0).sph(.15,s,0,-.8,0);
    const ar=arm().cyl(.05,.05,.4,'#8a6a2a',0,-.8,.05,Math.PI/2).box(.5,.1,.1,'#8a6a2a',0,-.8,.26).box(.18,.06,1.5,f,0,-.8,1.05,0,0,0,2.6).box(.07,.07,1.35,'#ffd060',0,-.8,1.03,0,0,0,3.4).cone(.13,.34,f,0,-.8,1.95,Math.PI/2,0,0,2.6);
    return{body:b.build(),legL:leg(),legR:leg(),armL:arm().sph(.17,f,0,-.95,0,0,0,0,2.4).build(),armR:ar.build(),scale:1.7,shx:.62}},
  spettro:()=>shade({c:'#4f8a86',d:'#2c5452',e:'#c8fff0',g:'#6fe8d0'}),ombra:()=>shade({c:'#33204e',d:'#1a0f2c',e:'#e0a0ff',g:'#b45cff',s:.74}),
  abominio:()=>brute({s:'#8a8f78',d:'#5c6350',e:'#c8ff70',stitch:1}),troll:()=>brute({s:'#5c7a3e',d:'#3c5428',e:'#ffe060',moss:1}),yeti:()=>golem('#4a90c8','#60d0ff',150),bruto:()=>golem('#7a6460','#ff5010',30),colosso:()=>brute({s:'#3a3048',d:'#241c30',e:'#d090ff',crack:'#b45cff'}),fabbro:()=>brute({s:'#6e3428',d:'#40201a',e:'#ffd060',crack:'#ff6a1a',S:1.7,crown:1,hammer:1}),
  lucertola:()=>lizard(0),sputaveleno:()=>toad(),ragno:()=>spider({c:'#4a4a2a',d:'#2c2c18',g:'#a8ff40',S:.62}),regina:()=>spider({c:'#3a2438',d:'#1e1220',g:'#8dff3a',S:1.75,q:1}),
  nonna:()=>robe({c:'#5a4a2c',d:'#332a18',g:'#7dff3a',hat:1,S:1.85}),
  reossa:()=>knight({m:'#cfc5a8',d:'#6d5f48',g:'#6fe8d0',king:1,S:1.65}),jarl:()=>knight({m:'#7fa8c8',d:'#34506a',g:'#7fd8ff',beard:1,king:1,S:1.75}),
  segugio:()=>hound({c:'#4a1c14',d:'#2a0f0c',g:'#ff6a1a',S:.95}),lupo:()=>hound({c:'#e4ecf4',d:'#aabccc',g:'#58c8ff',S:.72}),madre:()=>hound({c:'#eef4fa',d:'#9fb4c8',g:'#58c8ff',S:1.7,spike:1}),
  occhio:()=>eyeball(),mille:()=>eye({c:'#54386e',i:'#c070ff',S:1.75,many:1}),
  vuoto(){const g=R.signore(),re=x=>{const c=x.attributes.color;for(let i=0;i<c.count;i++){const r=c.getX(i),y=c.getY(i),b=c.getZ(i);c.setXYZ(i,r*.55+b*.4,y*.45,r*.95+b*.5)}return x};for(const k of['body','legL','legR','armL','armR'])g[k]=re(g[k]);g.scale=1.95;return g},
};
// ── famiglie di mostri
function golem(c,g,wet){const b=new B();b.wet(wet).rock(.62,.55,.48,c,0,1.02,0,0,.4).rock(.36,.3,.32,c,0,.62,0).rock(.33,.27,.29,c,0,1.62,.16);b.add(new THREE.OctahedronGeometry(.13).scale(1,1.3,.6),g,0,1.06,.46,0,0,0,3);
  for(const s of[1,-1]){b.rock(.33,.31,.32,c,s*.66,1.4,0,0,s);b.sph(.055,g,s*.12,1.66,.42,0,0,0,4);for(let i=0;i<3;i++)b.cone(.09,.38-i*.06,g,s*(.5+i*.15),1.68-i*.04,-.1,-.4,0,-s*(.25+i*.2),2.2)}
  const leg=()=>new B().wet(wet).rock(.24,.3,.26,c,0,-.25,0).rock(.26,.2,.32,c,0,-.58,.06).build(),arm=s=>new B().wet(wet).rock(.2,.3,.21,c,s*.06,-.28,0).rock(.3,.3,.3,c,s*.08,-.74,.04,1,s).build();
  return{body:b.build(),legL:leg(),legR:leg(),armL:arm(1),armR:arm(-1),scale:1.2,shx:.74}}
function toad(){const c='#4f8a30',b=new B().wet(185);b.ell(.63,.48,.55,c,0,.54,0).ell(.5,.37,.46,'#d0c880',0,.44,.14).add(new THREE.TorusGeometry(.42,.025,8,24,2.4),'#2a3014',0,.6,.24,1.75,0,.37);
  for(const s of[1,-1]){b.sph(.17,c,s*.29,.97,.25).sph(.135,'#ffd040',s*.3,.99,.33,0,0,0,1.5).add(new THREE.SphereGeometry(.06,10,8).scale(.55,1.5,.5),'#050505',s*.3,.99,.46)}for(let i=0;i<13;i++){const a=i*2.4,r=.1+(i%5)*.07;b.sph(.045+i%3*.02,'#98c24c',Math.sin(a)*r*1.4,.98-r*.5,-.14+Math.cos(a)*r*.9)}
  const fore=s=>new B().wet(180).add(new THREE.CapsuleGeometry(.1,.24,4,10),c,s*.03,-.12,0,.3,0,s*.3).ell(.16,.06,.18,c,s*.08,-.28,.1).build(),hind=s=>new B().wet(180).ell(.22,.27,.32,c,s*.08,0,0).ell(.18,.07,.26,c,s*.12,-.24,.16).build();
  return{body:b.build(),legL:hind(1),legR:hind(-1),armL:fore(1),armR:fore(-1),quad:1,hop:1,pv:pv(.42,.34,.4,.5,.3,-.12),scale:.92,shx:.55}}
function eyeball(){const c='#5a2a80',b=new B().wet(165);b.sph(.5,c,0,1.3,0);const E=(g,k,y,z,m=1)=>b.add(g,k,0,1.3+y,z,-.35,0,0,m);b.wet(230);E(new THREE.SphereGeometry(.44,24,16),'#eadce6',.05,.13);b.wet(0);E(new THREE.SphereGeometry(.23,18,12).scale(1,1,.45),'#b030ff',.2,.48,1.5);E(new THREE.SphereGeometry(.1,12,10).scale(.55,1.6,.4),'#060208',.235,.575);
  b.wet(120);for(let i=0;i<7;i++){const a=i/7*6.28+.4;b.cone(.06,.28,'#e0d0b0',Math.sin(a)*.32,1.74,Math.cos(a)*.26-.16,Math.cos(a)*.6-.2,0,-Math.sin(a)*.6)}
  const t=k=>{const m=new B().wet(165);for(let i=0;i<2;i++){const x=(i-.5)*.16,q=k*.12+i*.1;m.tube([[x,.05,0],[x*1.6,-.25,q*.4],[x*.6,-.52,-q*.5],[x*1.8,-.8,q]],.045,c)}return m.build()};
  return{body:b.build(),legL:t(1),legR:t(-1),armL:t(-1.4),armR:t(1.2),float:1,quad:1,pv:pv(.2,1,.12,.18,1,-.16),scale:.85,shx:.5}}
function brute(o){const{s,d}=o,b=new B();b.box(.98,.72,.62,s,0,1.2,0,.12).sph(.42,s,0,.92,.12).box(.8,.24,.56,d,0,.74,0).sph(.32,d,.56,1.5,-.02).sph(.32,d,-.56,1.5,-.02).sph(.25,s,0,1.64,.26).box(.3,.1,.14,d,0,1.54,.42);eyes(b,o.e,1.7,.48,.09,.038);
  if(o.stitch)b.box(.05,.62,.03,'#3a1512',.12,1.2,.36,.12).box(.24,.04,.04,'#3a1512',.12,1.35,.36).box(.24,.04,.04,'#3a1512',.12,1.1,.38).box(.3,.3,.3,'#a06a60',-.6,1.52,0).sph(.18,'#a06a60',.34,1.78,.1);
  if(o.moss){for(let i=0;i<7;i++)b.sph(.1+i%3*.04,'#3f6a22',Math.sin(i*2)*.45,1.55+i%2*.1,-.2-i%3*.08);b.cyl(.03,.04,.16,'#d8d0b0',.5,1.86,-.05).cone(.14,.12,'#c0502a',.5,1.98,-.05).cone(.08,.36,'#c98f50',0,1.62,.62,1.7)}
  if(o.fur){for(let i=0;i<10;i++)b.cone(.12,.34,i%2?s:d,Math.sin(i*.63*2)*.48,1.5-(i%3)*.18,Math.cos(i*1.26)*.3,2.7);b.cone(.06,.4,'#5a6a7c',.24,1.86,.2,0,0,-.9).cone(.06,.4,'#5a6a7c',-.24,1.86,.2,0,0,.9).box(.24,.2,.05,'#8fa4b8',0,1.62,.49)}
  if(o.crack){for(const[x,y,z,r]of[[.2,1.3,.34,.4],[-.22,1.12,.36,-.5],[.02,1.45,.3,.1]])b.box(.05,.34,.04,o.crack,x,y,z,.12,0,r,2);for(let i=0;i<4;i++)b.add(new THREE.OctahedronGeometry(.17),s,(i-1.5)*.36,1.86-Math.abs(i-1.5)*.1,-.12)}
  if(o.crown)for(let i=0;i<6;i++)b.cone(.05,.3,'#ff8a2a',Math.sin(i*1.05)*.2,1.98,.24+Math.cos(i*1.05)*.18,0,0,0,2);
  const leg=()=>new B().box(.32,.45,.36,d,0,-.22,0).box(.3,.3,.34,s,0,-.56,0).box(.34,.12,.46,d,0,-.69,.05).build(),arm=()=>{const a=new B().box(.3,.44,.32,s,0,-.2,0).box(.34,.4,.36,d,0,-.56,0).sph(.2,s,0,-.82,0);if(o.crack)a.box(.36,.05,.38,o.crack,0,-.45,0,0,0,0,2);return a},ar=arm();
  if(o.hammer)ar.cyl(.05,.05,1.1,'#3a2415',0,-.82,.4,Math.PI/2).box(.75,.42,.42,'#5b5f69',0,-.82,1).box(.2,.44,.44,'#ff6a1a',.3,-.82,1,0,0,0,1.8);else if(o.stitch||o.moss)ar.cyl(.06,.05,.9,'#4a3218',0,-.82,.4,Math.PI/2).cyl(.2,.1,.6,'#5a4326',0,-.82,1,Math.PI/2);
  return{body:b.build(),legL:leg(),legR:leg(),armL:arm().build(),armR:ar.build(),scale:o.S||1.24,shx:.64}}
function knight(o){const{m,d,g}=o,b=new B();b.box(.6,.5,.36,m,0,1.14,0).box(.5,.28,.32,d,0,.84,0).box(.12,.4,.38,g,0,1.16,.01,0,0,0,1.6).sph(.21,m,.42,1.37,0).sph(.21,m,-.42,1.37,0).cone(.06,.3,d,.5,1.62,0,0,0,-.4).cone(.06,.3,d,-.5,1.62,0,0,0,.4).box(.32,.36,.34,m,0,1.63,0).box(.24,.06,.03,'#08080a',0,1.65,.17).box(.62,.95,.05,o.king?'#3a1420':d,0,.86,-.26,.14);eyes(b,g,1.65,.18,.07,.032);
  if(o.beard)b.cone(.14,.4,'#dfe9f2',0,1.32,.2,2.9).cone(.07,.34,'#d8cfb8',.24,1.86,0,0,0,-.8).cone(.07,.34,'#d8cfb8',-.24,1.86,0,0,0,.8);else if(o.halo)b.tor(.3,.03,g,0,1.8,-.2,0,0,0,2);else if(!o.king)for(let i=0;i<4;i++)b.cone(.07,.3+i%2*.14,g,(i-1.5)*.09,1.92,0,0,0,(1.5-i)*.2,2);
  if(o.king){b.cyl(.21,.2,.1,'#e0b040',0,1.84,0);for(let i=0;i<7;i++)b.cone(.035,.26,'#e0b040',Math.sin(i*.9)*.2,1.99,Math.cos(i*.9)*.2);for(const q of[1,-1])for(let i=0;i<3;i++)b.cone(.07,.6-i*.1,o.beard?'#bfe8ff':'#cfc5a8',q*(.3+i*.16),1.62-i*.12,-.34,-.5,0,-q*(.4+i*.3))}
  const leg=()=>new B().box(.22,.42,.26,d,0,-.2,0).box(.2,.36,.24,m,0,-.55,0).box(.22,.12,.36,d,0,-.69,.05).build(),arm=()=>new B().box(.17,.34,.2,d,0,-.17,0).box(.2,.3,.22,m,0,-.44,0).box(.16,.13,.18,d,0,-.62,0),ar=arm(),al=arm();
  sword(ar,o.king?1.35:1,m,-.62,.14);ar.box(.05,.045,o.king?1.2:.86,g,0,-.61,.7,0,0,0,2);if(!o.king)al.box(.08,.62,.46,m,.12,-.45,.05).box(.03,.4,.1,g,.17,-.45,.05,0,0,0,1.7);
  return{body:b.build(),legL:leg(),legR:leg(),armL:al.build(),armR:ar.build(),scale:o.S||1.06}}
function robe(o){const{c,d,g}=o,b=new B();b.cyl(.2,.5,.8,c,0,.42,0).cyl(.24,.25,.5,c,0,1.08,0).cyl(.27,.27,.06,g,0,.88,0,0,0,0,1.4).cone(.18,.2,d,.26,1.36,0).cone(.18,.2,d,-.26,1.36,0);
  if(o.hat)b.sph(.18,'#8fa860',0,1.52,.04).cone(.05,.22,'#7a9450',0,1.49,.26,1.8).cyl(.4,.42,.04,d,0,1.64,0).cone(.24,.62,d,.04,1.94,-.05,-.25,0,-.12).box(.12,.4,.12,'#b8b8a0',.17,1.38,.02).box(.12,.4,.12,'#b8b8a0',-.17,1.38,.02);
  else b.sph(.18,'#0a0608',0,1.53,.04).cone(.29,.52,c,0,1.72,-.05,-.15).box(.36,.32,.14,c,0,1.5,-.12);
  if(o.antler)for(const q of[1,-1])b.cyl(.025,.035,.5,'#c9b48a',q*.26,1.96,0,0,0,-q*.6).cyl(.02,.025,.26,'#c9b48a',q*.44,2.06,.02,0,0,q*.5).cone(.18,.3,'#f0f4f8',q*.3,1.4,0,0,0,-q*.5);
  if(o.many)for(const q of[1,-1])for(let i=0;i<3;i++)b.cyl(.03,.05,.8,d,q*(.4+i*.05),1.35-i*.24,-.25,.5,0,-q*(1-i*.35)).cone(.05,.24,g,q*(.78-i*.05),1.62-i*.42,-.05,1.4,0,0,1.6);
  eyes(b,g,1.55,.2,.07,.034);const leg=()=>new B().box(.14,.12,.24,d,0,-.69,.04).build(),arm=()=>new B().cyl(.08,.17,.48,c,0,-.25,0).sph(.075,o.hat?'#8fa860':d,0,-.52,0),ar=arm().cyl(.03,.04,1.5,'#4a3520',0,-.54,.2,Math.PI/2).sph(.13,g,0,-.54,1.05,0,0,0,2);
  return{body:b.build(),legL:leg(),legR:leg(),armL:arm().sph(.07,g,0,-.6,.04,0,0,0,1.8).build(),armR:ar.build(),cast:1,scale:o.S||1}}
function shade(o){const b=new B();b.cone(.42,1.1,o.c,0,.85,0,Math.PI).cyl(.22,.3,.4,o.c,0,1.3,0).sph(.19,o.d,0,1.6,.03).cone(.27,.5,o.c,0,1.76,-.05,-.3);for(let i=0;i<5;i++)b.cone(.08,.5,o.d,Math.sin(i*1.26)*.24,.62,Math.cos(i*1.26)*.24,Math.PI);b.tor(.24,.025,o.g,0,1.18,0,Math.PI/2,0,0,1.6);eyes(b,o.e,1.62,.19,.075,.045);
  const leg=()=>new B().cone(.07,.4,o.d,0,-.3,0,Math.PI).build(),arm=()=>new B().cyl(.06,.12,.5,o.c,0,-.25,0).cone(.03,.26,o.g,.06,-.6,.03,Math.PI,0,0,1.5).cone(.03,.26,o.g,0,-.62,.05,Math.PI,0,0,1.5).cone(.03,.26,o.g,-.06,-.6,.03,Math.PI,0,0,1.5).build();
  return{body:b.build(),legL:leg(),legR:leg(),armL:arm(),armR:arm(),float:1,reach:1,scale:o.s||1}}
function lizard(r){const s=r?'#7a8a3a':'#4a7a4a',d=r?'#4f5a24':'#2c4a30',b=new B();b.box(.48,.5,.34,s,0,1.08,.04,.2).box(.3,.44,.05,'#c8c088',0,1.05,.24,.2).box(.46,.24,.32,'#5a3f24',0,.8,0).box(.26,.24,.28,s,0,1.55,.12).box(.2,.12,.32,s,0,1.5,.36).box(.18,.03,.3,'#e8e0c0',0,1.44,.37);
  for(let i=0;i<4;i++)b.cone(.06,.2,'#c85a2a',0,1.72-i*.16,-.04-i*.07,-.7);for(let i=0;i<4;i++)b.box(.2-i*.04,.18-i*.035,.3,d,0,.72-i*.12,-.28-i*.24,-.3);eyes(b,'#ffd23a',1.62,.24,.11,.035);
  const leg=()=>new B().box(.18,.42,.24,s,0,-.2,0).box(.14,.32,.17,d,0,-.54,-.03).box(.2,.08,.38,d,0,-.7,.08).build(),arm=()=>new B().box(.14,.34,.16,s,0,-.17,0).box(.12,.28,.14,d,0,-.46,0).sph(.08,s,0,-.6,0),al=arm(),ar=arm();
  if(r)bow(al,'#6a5a2a',-.12);else{ar.cyl(.025,.025,1.7,'#5a3f24',0,-.6,.3,Math.PI/2).cone(.08,.36,'#c8d0c0',0,-.6,1.3,Math.PI/2);al.cyl(.3,.3,.05,'#8a5a2c',.1,-.42,.05,0,0,Math.PI/2)}
  return{body:b.build(),legL:leg(),legR:leg(),armL:al.build(),armR:ar.build(),bow:r}}
function spider(o){const b=new B();b.sph(.42,o.c,0,.72,-.42).sph(.27,o.d,0,.62,.1).sph(.18,o.d,0,.62,.36).cone(.04,.2,'#e8e0c0',.08,.46,.48,2.9).cone(.04,.2,'#e8e0c0',-.08,.46,.48,2.9);for(const[x,y]of[[.07,.7],[-.07,.7],[.13,.64],[-.13,.64]])b.sph(.034,o.g,x,y,.5,0,0,0,3);b.box(.1,.3,.04,o.g,0,1,-.58,-.9,0,0,1.7);
  if(o.q){for(let i=0;i<7;i++)b.cone(.05,.36,'#e0b040',Math.sin(i*.9)*.18,1,.1+Math.cos(i*.9)*.18);for(let i=0;i<6;i++)b.cone(.06,.3,o.g,Math.sin(i)*.36,.95,-.42+Math.cos(i)*.3,0,0,-Math.sin(i),1.4)}
  const L=(q,z)=>{const m=new B();for(const k of[-.13,.13])m.box(.5,.06,.07,o.d,q*.22,.14,k,0,-q*k*(z>0?3:3),q*.7).box(.07,.72,.06,o.c,q*.44,-.02,k*1.8+z*.3,0,0,q*.22);return m.build()};
  return{body:b.build(),legL:L(1,-.4),legR:L(-1,-.4),armL:L(1,.4),armR:L(-1,.4),quad:1,pv:pv(.2,.42,.2,.2,.42,-.08),scale:o.S*1.25,shx:.5}}
function hound(o){const{c,d,g}=o,b=new B();b.box(.36,.4,.95,c,0,.8,0).box(.44,.5,.45,d,0,.86,.3).box(.28,.28,.32,c,0,1.08,.62).box(.17,.15,.28,d,0,1.02,.88).box(.14,.03,.26,'#f4ead0',0,.94,.88).cone(.07,.2,d,.1,1.3,.58).cone(.07,.2,d,-.1,1.3,.58).box(.1,.1,.55,d,0,.98,-.66,.5);eyes(b,g,1.14,.79,.09,.035);
  for(let i=0;i<5;i++)b.cone(.07,o.spike?.42:.22,g===c?d:g,0,1.14-i*.03,.36-i*.2,-.4,0,0,1.6);if(o.spike)for(const q of[1,-1])b.cone(.08,.5,'#bfe8ff',q*.26,1.24,.26,-.3,0,-q*.7);
  const l=()=>new B().box(.13,.42,.17,c,0,-.18,0).box(.1,.34,.12,d,0,-.5,.02).box(.14,.08,.2,d,0,-.66,.06).build();return{body:b.build(),legL:l(),legR:l(),armL:l(),armR:l(),quad:1,pv:pv(.15,.7,.34,.15,.7,-.36),scale:o.S,shx:.42}}
function eye(o){const b=new B();b.add(new THREE.IcosahedronGeometry(.46,2),'#d8ccd8',0,1.25,0).sph(.27,o.i,0,1.25,.27,0,0,0,1.5).sph(.13,'#08040c',0,1.25,.46).add(new THREE.SphereGeometry(.5,10,6,0,6.3,0,1.15),o.c,0,1.25,-.02,-.5).add(new THREE.SphereGeometry(.49,10,4,0,6.3,2.2,1),o.c,0,1.25,-.02,-.4);
  for(let i=0;i<(o.many?11:5);i++){const a=i*(o.many?.57:1.26),x=Math.sin(a)*.42,z=Math.cos(a)*.3-.12,y=1.72+(i%3)*.12;b.cyl(.025,.04,.4,o.c,x*.8,y-.12,z,Math.cos(a)*.3,0,-Math.sin(a)*.5).sph(o.many?.1:.07,o.many?'#d8ccd8':o.i,x,y+.08,z,0,0,0,o.many?1:1.8);if(o.many)b.sph(.055,o.i,x,y+.09,z+.07,0,0,0,2)}
  const t=()=>{const m=new B();for(let i=0;i<3;i++)m.cone(.07-.01*i,.55,o.c,(i-1)*.1,-.15-.05*i,(i-1)*.06,Math.PI+(i-1)*.2);return m.build()};return{body:b.build(),legL:t(),legR:t(),armL:t(),armR:t(),float:1,quad:1,pv:pv(.18,.85,.1,.18,.85,-.14),scale:o.S,shx:.45}}

const cache={};
const skin=(k,g)=>{const t=TEX[k];if(t)for(const n of['body','legL','legR','armL','armR']){const a=g[n].attributes.kl;if(a)for(let i=0;i<a.count;i++)if(!a.array[i])a.array[i]=t}return g};
export class Rig{
  constructor(k,extra=1,look){
    if(KITS[k]){const d=KITS[k],n=d.v?d.v[Math.random()*d.v.length|0]:k;const r=new SkRig(n,KITS[n],extra,look),W=G2[k]&&look?.arma;if(G2[k]&&r.geo.attributes.kl&&!r.geo.userData.h){const K=r.geo.attributes.kl.array;for(let i=0;i<K.length;i++)if(K[i]===1)K[i]=0;r.geo.userData.h=1}if(W&&W.q)r.fx=new WeaponFX(r,...wpn(k,W),W.q,W.s);return r}
    const g=look?R[k](look):cache[k]||(cache[k]=skin(k,R[k]()));this.own=!!look;this.g=g;this.k=k;this.obj=new THREE.Group();this.in=new THREE.Group();this.obj.add(this.in);
    const S=(g.scale||1)*extra,sx=g.shx||.34;this.S=S;this.in.scale.setScalar(S);
    const m=(n,x,y,z=0)=>{const q=new THREE.Mesh(g[n],MAT.base);q.position.set(x,y,z);q.castShadow=true;this.in.add(q);return q};
    this.body=m('body',0,0);const P=g.pv||pv(sx,1.32,0,.15*(sx/.34),.75,0);this.legL=m('legL',P.leg[0],P.leg[1],P.leg[2]);this.legR=m('legR',-P.leg[0],P.leg[1],P.leg[2]);this.armL=m('armL',P.arm[0],P.arm[1],P.arm[2]);this.armR=m('armR',-P.arm[0],P.arm[1],P.arm[2]);
    this.obj.add(shadowBlob(.62*S*(sx/.34)**.6));this.t=Math.random()*9;this.mat=MAT.base}
  setMat(m){if(m===this.mat)return;this.mat=m;for(const p of[this.body,this.legL,this.legR,this.armL,this.armR])p.material=m}
  dispose(){this.obj.removeFromParent();if(this.own)for(const n of['body','legL','legR','armL','armR'])this.g[n].dispose()}
  // mv: velocità 0..1, atk: avanzamento attacco 0..1 oppure -1, mode: 'spin' | 'jump' | 'roll'
  anim(dt,mv,atk=-1,mode){
    const g=this.g;this.t+=dt*(mv>.05?9*mv+2:2);const s=Math.sin(this.t),w=mv>.05?mv:0,I=this.in;
    this.legL.rotation.x=s*.75*w;this.legR.rotation.x=-s*.75*w;I.position.y=w?Math.abs(Math.cos(this.t))*.07*this.S:0;
    if(g.hop)I.position.y=w?Math.abs(s)*.34*this.S:0;
    if(g.float)I.position.y=(.16+Math.sin(this.t*(w?.35:1.1))*.08)*this.S;
    if(g.quad){I.rotation.set(0,0,0);this.body.rotation.set(0,0,0);const u=atk<0?0:atk<.4?atk/.4:Math.max(0,1-(atk-.4)/.3);I.rotation.x=atk<0?0:atk<.4?-.45*u:.35*u;I.position.z=atk<.4?0:.5*u;
      this.armL.rotation.set(-s*.7*w-u*.9,0,0);this.armR.rotation.set(s*.7*w-u*.9,0,0);if(mode)this.t+=dt;return}
    this.body.rotation.set(w*.08+(w?0:s*.015),w*s*.1,0);
    let L=-s*.55*w-(w?0:.1+s*.04),Rr=s*.4*w-(w?.3:.25+s*.04),Lz=.1,Rz=-.1;
    if(g.bow)L-=.35;if(g.reach){L=-1.2+s*.15;Rr=-1.35-s*.15}
    if(g.cast&&this.k==='maga')Rr=-1.05+s*.08;
    if(atk>=0){
      if(g.bow){L=-1.5;Rr=-1.45+(atk<.4?atk*.4:0);Rz=.5;this.body.rotation.y=-.35}
      else if(g.cast){const u=atk<.4?atk/.4:1-(atk-.4)/.6;L=-.4-1.6*u;Rr=-1.05-1.2*u;this.body.rotation.x=.15*u}
      else{const u=atk<.4?-2.7*(atk/.4):-2.7+3*Math.min(1,(atk-.4)/.25);Rr=u;if(g.reach)L=u;Rz=atk<.4?-.35:.5;this.body.rotation.y=atk<.4?-.55*(atk/.4):.6-(atk-.4)*.8;this.body.rotation.x=.12}
    }
    I.rotation.set(0,0,0);
    if(mode==='spin'){I.rotation.y=this.t*4;this.t+=dt*4;Rr=-1.5;L=-1.5;Rz=-1.2;Lz=1.2}
    if(mode==='roll'){I.rotation.x=(this.roll=(this.roll||0)+dt*17);I.position.y=.35;this.legL.rotation.x=this.legR.rotation.x=-1.6}else this.roll=0;
    if(mode==='jump'){Rr=-2.7;L=-2.2;this.legL.rotation.x=-.9;this.legR.rotation.x=.5}
    this.armL.rotation.set(L,0,Lz);this.armR.rotation.set(Rr,0,Rz)}
}
export const PROPS={
  barile:()=>new B(1).kit('barrel_small',{},.68).build(),
  cassa:()=>new B(1).kit('chest_gold',{},.62).build(),
  coperchio:()=>new B(1).kit('chest_gold_lid',{},.62).build(),
  braciere:()=>{const b=new B(1);b.cyl(.09,.16,.7,'#3a3a42',0,.35,0).cyl(.34,.16,.26,'#4a4a54',0,.82,0).cyl(.36,.36,.05,'#6a5a3a',0,.95,0).cyl(.29,.29,.03,'#ff6a1a',0,.965,0,0,0,0,2);
    for(let i=0;i<3;i++)b.box(.07,.5,.07,'#3a3a42',Math.cos(i*2.1)*.2,.22,Math.sin(i*2.1)*.2,Math.sin(i*2.1)*.4,0,-Math.cos(i*2.1)*.4);return b.build()},
  colonna:()=>new B(1).box(1.02,.24,1.02,'#77747c',0,.12,0).box(.86,.14,.86,'#8a8790',0,.3,0).cyl(.33,.36,1.05,'#908d96',0,.88,0).tor(.34,.045,'#77747c',0,.42,0,Math.PI/2).rock(.3,.24,.28,'#85828c',.02,1.42,0,.2,1).rock(.17,.13,.16,'#77747c',.44,.32,.4).rock(.12,.1,.12,'#8a8790',-.42,.3,.44).build(),
  tomba:()=>new B(1).box(1.5,.5,.8,'#74727d',0,.25,0).box(1.62,.14,.92,'#85838f',0,.57,0).box(.7,.06,.12,'#5b5964',.1,.66,0).box(.12,.06,.4,'#5b5964',.25,.66,0).build(),
  ossa:()=>{const b=new B(1);for(let i=0;i<7;i++)b.box(.34,.05,.05,'#b3a98c',Math.random()*.8-.4,.04,Math.random()*.8-.4,0,Math.random()*3,0);b.sph(.13,'#cfc5a8',.1,.12,.1).sph(.12,'#c0b698',-.2,.11,-.1).box(.05,.05,.02,'#120d0a',.05,.14,.22).box(.05,.05,.02,'#120d0a',.15,.14,.22);return b.build()},
  altare:()=>new B(1).cyl(.6,.7,.2,'#5d5b68',0,.1,0).cyl(.3,.42,.8,'#777585',0,.6,0).cyl(.46,.34,.16,'#8d8a9a',0,1.05,0).add(new THREE.OctahedronGeometry(.24),'#49d6ff',0,1.5,0,0,0,0,2.4).build(),
  altareSpento:()=>new B(1).cyl(.6,.7,.2,'#5d5b68',0,.1,0).cyl(.3,.42,.8,'#777585',0,.6,0).cyl(.46,.34,.16,'#8d8a9a',0,1.05,0).build(),
  portale:()=>{const b=new B(1);b.cyl(1.35,1.5,.16,'#4d4b57',0,.08,0).tor(1.12,.07,'#ff5a1a',0,.17,0,Math.PI/2,0,0,2.2);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.5;b.box(.2,1+(i%3)*.25,.2,'#5d5b68',Math.cos(a)*1.32,.55,Math.sin(a)*1.32,Math.sin(a)*-.2,0,Math.cos(a)*.2).box(.06,.2,.22,'#ff7a2a',Math.cos(a)*1.32,.75,Math.sin(a)*1.32,0,0,0,2)}return b.build()},
  oro:()=>new B(1).cyl(.09,.09,.03,'#ffcf4a',0,.03,0).cyl(.09,.09,.03,'#f2b632',.12,.03,.06).cyl(.09,.09,.03,'#ffcf4a',.04,.06,.07,.3).build(),
  pozMana:()=>new B(1).sph(.13,'#2a7bff',0,.16,0,0,0,0,1.7).cyl(.045,.05,.12,'#d9c9c9',0,.32,0).cyl(.05,.05,.05,'#7a5130',0,.4,0).build(),
  pozFurore:()=>new B(1).sph(.13,'#ff9a10',0,.16,0,0,0,0,1.7).cyl(.045,.05,.12,'#d9c9c9',0,.32,0).cyl(.05,.05,.05,'#7a5130',0,.4,0).build(),
  pozione:()=>new B(1).sph(.13,'#ff2436',0,.16,0,0,0,0,1.7).cyl(.045,.05,.12,'#d9c9c9',0,.32,0).cyl(.05,.05,.05,'#7a5130',0,.4,0).build(),
  sacco:()=>new B(1).sph(.17,'#8a6236',0,.16,0).cone(.1,.16,'#a57a48',0,.36,0).tor(.07,.02,'#d9c07a',0,.31,0,Math.PI/2).build(),
};
// lupo spettrale: corpo più quattro zampe
export class Wolf{constructor(){const c='#7fd8ff',d='#2f6f96',b=new B();this.obj=new THREE.Group();
    b.box(.3,.32,.8,d,0,.62,0).box(.36,.4,.4,d,0,.68,.3).box(.24,.25,.3,d,0,.95,.6).box(.14,.12,.24,c,0,.9,.83,0,0,0,1.2).cone(.06,.18,c,.08,1.14,.55,0,0,0,1.4).cone(.06,.18,c,-.08,1.14,.55,0,0,0,1.4).box(.1,.1,.5,c,0,.78,-.6,.5,0,0,1.3).box(.1,.06,.8,c,0,.82,0,0,0,0,1.6);eyes(b,'#ffffff',1,.75,.08,.03);
    const add=(g,x,y,z)=>{const m=new THREE.Mesh(g,MAT.base);m.position.set(x,y,z);m.castShadow=true;this.obj.add(m);return m};add(b.build(),0,0,0);const l=new B().box(.1,.5,.12,d,0,-.25,0).box(.12,.08,.18,c,0,-.48,.04,0,0,0,1.3).build();
    this.legs=[[.12,.3],[-.12,.3],[.12,-.3],[-.12,-.3]].map(([x,z])=>add(l,x,.52,z));this.t=0}
  anim(dt,mv){this.t+=dt*14;this.legs.forEach((l,i)=>l.rotation.x=mv?Math.sin(this.t+(i%3?0:Math.PI))*.8:0)}}
const PI2=6.283;Object.assign(PROPS,{
  albero(){const b=new B();b.cyl(.2,.36,1.5,'#3a2e1c',0,.75,0,.06).cyl(.05,.12,.9,'#3a2e1c',.3,1.6,0,0,0,-.8).cyl(.04,.1,.8,'#33281a',-.24,1.66,.1,.3,0,.7);for(let i=0;i<5;i++)b.cyl(.03,.09,.7,'#33281a',Math.sin(i*1.26)*.36,.12,Math.cos(i*1.26)*.36,Math.cos(i*1.26)*1.1,0,-Math.sin(i*1.26)*1.1);return b.build()},
  funghi(){const b=new B();[[-.5,0,.8],[.1,.15,1.15],[.55,-.1,.6],[.3,-.25,.4],[-.2,.28,.45]].forEach(([x,z,h])=>b.cyl(.06*h+.02,.1*h+.03,h*.7,'#c8c49a',x,h*.35,z).cone(.34*h+.05,.28*h,'#6a4a8a',x,h*.8,z).cyl(.3*h+.04,.26*h,.03,'#a8ff50',x,h*.665,z,0,0,0,1.5));return b.build()},
  pozza:()=>new B().add(new THREE.CircleGeometry(.95,9).rotateX(-Math.PI/2),'#2c5a1a',0,.015,0).sph(.08,'#8fe040',.3,.03,.2,0,0,0,1.3).sph(.06,'#8fe040',-.4,.03,-.1,0,0,0,1.3).build(),
  ragnatela(){const b=new B();for(let i=0;i<6;i++)b.box(1.5,.01,.018,'#a8a8a0',0,.03,0,0,i*Math.PI/6);for(let i=1;i<4;i++)b.add(new THREE.RingGeometry(i*.22-.012,i*.22+.012,8).rotateX(-Math.PI/2),'#a8a8a0',0,.032,0);return b.build()},
  incudine:()=>new B().cyl(.36,.42,.5,'#4a3018',0,.25,0).box(.9,.22,.4,'#4a4d55',0,.64,0).cone(.18,.5,'#4a4d55',.65,.66,0,0,0,-1.57).box(.3,.05,.16,'#ff7a1a',-.15,.78,0,0,0,0,2.2).box(.7,.4,.5,'#2a2224',-1,.2,0).box(.6,.06,.4,'#ff5a14',-1,.42,0,0,0,0,2).build(),
  lava(){const b=new B();let x=-.9,z=0;for(let i=0;i<6;i++){const a=(Math.random()-.5)*1.6;b.box(.4,.012,.09,'#ff5a14',x,.02,z,0,a,0,1.9);x+=.34*Math.cos(a);z-=.34*Math.sin(a)}return b.build()},
  cristallo:()=>new B().cone(.34,1.7,'#a8dcff',0,.85,0,.08).cone(.22,1,'#7fc0ee',.3,.46,.1,0,0,-.4).cone(.2,.8,'#c8ecff',-.26,.38,.14,.3,0,.4).cone(.08,.9,'#d8f4ff',.05,.6,.2,.2,0,0,1.3).build(),
  cristalli(){const b=new B();for(let i=0;i<9;i++)b.cone(.12+i%3*.07,.5+i%4*.3,i%2?'#a8dcff':'#7fb8e4',(i-4)*.17,.3+i%4*.12,Math.sin(i*2)*.2,Math.sin(i)*.3,0,-(i-4)*.12);return b.build()},
  neve(){const b=new B();for(let i=0;i<5;i++)b.add(new THREE.CircleGeometry(.35+Math.random()*.4,8).rotateX(-Math.PI/2),'#b4c8da',Math.random()*1.4-.7,.012+i*.002,Math.random()*1.4-.7);return b.build()},
  obelisco:()=>new B().box(.9,.2,.9,'#2a2038',0,.1,0).cyl(.2,.34,1.7,'#3a2c50',0,1,0,0,.4).cone(.22,.4,'#b45cff',0,2.1,0,0,.4,0,1.6).box(.06,1,.06,'#b45cff',0,1.05,.27,-.08,0,0,1.8).box(.06,1,.06,'#b45cff',.27,1.05,0,0,0,.08,1.8).build(),
  altarevuoto:()=>new B().box(1.5,.5,.8,'#33284a',0,.25,0).box(1.65,.12,.95,'#46376a',0,.56,0).add(new THREE.TorusKnotGeometry(.16,.05,32,5),'#b45cff',0,1,0,0,0,0,1.8).cone(.07,.3,'#6a55a0',.65,.77,.3).cone(.07,.3,'#6a55a0',-.65,.77,.3).build(),
  runa(){const b=new B();b.add(new THREE.RingGeometry(.78,.84,20).rotateX(-Math.PI/2),'#9a4cf0',0,.02,0,0,0,0,1.2);for(let i=0;i<3;i++)b.box(1.35,.01,.04,'#9a4cf0',0,.022,0,0,i*Math.PI/3,0,1.2);return b.build()},
});
PROPS.trappola=()=>{const b=new B().cyl(.28,.32,.1,'#4a4d55',0,.05,0).cyl(.12,.12,.06,'#ff5a1a',0,.12,0,0,0,0,2.4);for(let i=0;i<8;i++)b.cone(.04,.16,'#aeb2bb',Math.cos(i*.785)*.27,.15,Math.sin(i*.785)*.27);return b.build()};
PROPS.mucchio=()=>{const b=new B().ell(.7,.2,.6,'#d89a24',0,.02,0);for(let i=0;i<34;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*.95;b.cyl(.07,.07,.025,i%3?'#f0b830':'#ffd868',Math.cos(a)*r,.05+.2*(1-r),Math.sin(a)*r,Math.random(),0,Math.random())}return b.cyl(.12,.05,.2,'#ffce50',.3,.3,.1,.4,0,.5).add(new THREE.OctahedronGeometry(.08),'#ff3040',-.2,.28,.2,0,0,0,1.4).build()};
PROPS.uova=()=>{const b=new B(1).rock(.95,.2,.5,'#4a3028',0,.1,0);b.st=0;b.tx(6);[[-.45,.42,.3],[.1,.5,.36],[.58,.38,.26]].forEach(([x,y,r],i)=>{b.ell(r,r*1.35,r,['#8a2018','#b04018','#601820'][i],x,y,0,0,0,(i-1)*.15);for(let j=0;j<4;j++)b.box(.02,.2,.03,'#ff9a30',x+Math.sin(j*1.6)*r*.9,y+.05*j,Math.cos(j*1.6)*r*.9,.4,j*1.6,.5,2)});return b.build()};
PROPS.vasca=()=>{const b=new B(1).box(1.7,.45,1,'#54383e',0,.22,0).box(1.5,.02,.8,'#e00828',0,.46,0,0,0,0,1.15);for(const x of[-.8,.8])for(const z of[-.45,.45])b.cone(.09,.7,'#40282e',x,.7,z);return b.build()};
PROPS.parafulmine=()=>{const b=new B(1).cyl(.6,.75,.25,'#454e6c',0,.12,0).cyl(.12,.2,1.7,'#5c688c',0,1,0);for(let i=0;i<3;i++)b.tor(.3-.05*i,.035,'#6a90ff',0,.8+i*.4,0,Math.PI/2,0,0,1.8);return b.sph(.18,'#c0d4ff',0,2,0,0,0,0,2.2).build()};
PROPS.sole=()=>{const b=new B(1).box(1.5,.4,.8,'#b0a488',0,.2,0).box(.3,.7,.3,'#c4b898',0,.7,0);b.tor(.42,.05,'#ffd050',0,1.45,0,0,0,0,1.8).sph(.16,'#fff0b0',0,1.45,0,0,0,0,2);for(let i=0;i<8;i++)b.add(shard(.05,.16),'#ffd050',Math.sin(i*.785)*.6,1.45+Math.cos(i*.785)*.6,0,0,0,-i*.785,1.7);return b.build()};
PROPS.levaBase=()=>{const b=new B(1).cyl(.5,.6,.16,'#4e4a58',0,.08,0).box(.56,.5,.4,'#625e6e',0,.38,0).box(.64,.1,.48,'#7c7888',0,.66,0);b.st=0;b.tx(2);b.box(.08,.16,.44,'#a8843c',-.2,.74,0).box(.08,.16,.44,'#a8843c',.2,.74,0);for(const x of[-.3,.3])for(const z of[-.24,.24])b.sph(.04,'#c8a04a',x,.66,z);return b.build()};
const lvr=(c,g)=>()=>{const b=new B().tx(2);b.cyl(.09,.09,.42,'#8a8f9a',0,0,0,0,0,Math.PI/2).cyl(.045,.055,.85,'#a4aab6',0,.44,0).tor(.07,.02,'#c8a04a',0,.7,0,Math.PI/2).add(new THREE.OctahedronGeometry(.15),c,0,.94,0,0,0,0,g);return b.build()};PROPS.levaNo=lvr('#ff2a1a',2.2);PROPS.levaSi=lvr('#4aff5a',2.2);
const lvc=c=>()=>new B().add(new THREE.RingGeometry(.78,.86,28).rotateX(-Math.PI/2),c,0,.03,0,0,0,0,1.8).build();PROPS.cerchioNo=lvc('#ff3a20');PROPS.cerchioSi=lvc('#3aff5a');
PROPS.portaleSpento=()=>{const b=new B(1);b.cyl(1.35,1.5,.16,'#4d4b57',0,.08,0).tor(1.12,.07,'#2c2a34',0,.17,0,Math.PI/2);for(let i=0;i<6;i++){const a=i*Math.PI/3+.5;b.box(.2,1+(i%3)*.25,.2,'#5d5b68',Math.cos(a)*1.32,.55,Math.sin(a)*1.32,Math.sin(a)*-.2,0,Math.cos(a)*.2)}b.st=0;b.tx(2);
  for(let j=0;j<3;j++){const a=j*Math.PI/3+.5;for(let i=0;i<11;i++){const k=(i-5)*.23;b.add(new THREE.TorusGeometry(.1,.028,5,10).scale(1.3,.8,1),'#8a8e9a',Math.cos(a)*k,.62-.028*(25-(i-5)**2)*.4,Math.sin(a)*k,i%2?Math.PI/2:0,-a,0)}}
  return b.cyl(.26,.26,.12,'#b08a3c',0,.42,0).box(.07,.04,.2,'#1a1410',0,.49,0).build()};
const PSH={cristallo:1,cristalli:1};
const pc={};export const prop=k=>{const m=new THREE.Mesh(pc[k]||(pc[k]=PROPS[k]()),MAT.base);m.castShadow=m.receiveShadow=true;return m};
export const kitTools={sk,heroParts,horn,orbT,M4,BN,pv,ME,SL,CA,SH,WK,FI,IC,VO,SW,CR,rockGeo,eyes};
export const previewGeo=k=>R[k]();
