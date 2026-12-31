// Personaggi articolati: pezzi KayKit uniti in un'unica mesh con 23 ossa, posa calcolata da clip campionate.
import * as THREE from 'three';
import {KIT,DATA} from './kit.js';
import {MAT} from './mat.js';
const raw=(()=>{const s=atob(DATA),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer})();
const LIN=new Float32Array(256).map((_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const NB=23,I={hips:1,spine:2,chest:3,hl:8,hr:13,head:14},cacheP={};
// [metallo, lucentezza] per classe di materiale: pelle capelli metallo cuoio stoffa dettagli nero osso luce altro
const MR=[[0,.42],[0,.45],[.78,.78],[0,.4],[0,.08],[.1,.4],[0,.5],[0,.42],[0,0],[0,.2]];
// trama (skins.js) per classe di materiale
const KL=[1,7,2,3,4,2,0,5,0,3];
export function part(n){if(cacheP[n])return cacheP[n];const d=KIT.parts[n];if(!d)throw Error('pezzo '+n);const k=d.n,q=new Int16Array(raw,d.p,k*3),p=new Float32Array(k*3);for(let i=0;i<k*3;i++)p[i]=q[i]*d.s;
  const o={n:k,p,nn:new Int8Array(raw,d.q,k*3),c:new Uint8Array(raw,d.c,k*3),k:new Uint8Array(raw,d.k,k),i:new Uint16Array(raw,d.i,d.t),b:d.b,j:d.j!==undefined&&new Uint8Array(raw,d.j,k*4),w:d.w!==undefined&&new Uint8Array(raw,d.w,k*4),avg:new Float32Array(10)};
  const m=new Float32Array(10);for(let i=0;i<k;i++){const c=o.k[i];o.avg[c]+=.3*LIN[o.c[i*3]]+.6*LIN[o.c[i*3+1]]+.1*LIN[o.c[i*3+2]];m[c]++}for(let c=0;c<10;c++)o.avg[c]/=m[c]||1;return cacheP[n]=o}
const C=new THREE.Color();const lin=c=>{C.set(c);return[C.r,C.g,C.b]};
// tinte: {classe: colore | [colore, luce] | {mul:colore}}; mul = velo su tutto
export function paint(P,tint={},out,off,mr){const T={};for(const k in tint){const v=tint[k];if(k==='mul'||v==null)continue;T[k]=Array.isArray(v)?{c:lin(v[0]),g:v[1]}:{c:lin(v)}}const M=tint.mul?lin(tint.mul):[1,1,1];
  for(let i=0;i<P.n;i++){const k=P.k[i],a=i*3;let r=LIN[P.c[a]],g=LIN[P.c[a+1]],b=LIN[P.c[a+2]];const l=Math.min(1.9,Math.max(.3,(.3*r+.6*g+.1*b)/(P.avg[k]||1))),t=T[k];
    if(k===8&&!t){r*=3.4;g*=3.4;b*=3.4}else if(t&&t.g){const q=t.g*(.75+.25*l)/Math.max(...t.c);r=t.c[0]*q;g=t.c[1]*q;b=t.c[2]*q}
    else{if(t){r=t.c[0]*l;g=t.c[1]*l;b=t.c[2]*l}else if(k===2){r=r*1.9+.05;g=g*1.9+.05;b=b*1.9+.05}r=Math.min(1,r*M[0]);g=Math.min(1,g*M[1]);b=Math.min(1,b*M[2])}
    out[off+a]=r;out[off+a+1]=g;out[off+a+2]=b;const m=MR[k];mr[(off/3+i)*2]=m[0]*255;mr[(off/3+i)*2+1]=m[1]*255}}
// osso → matrice di riposo
const rest=KIT.bones.map(b=>new THREE.Matrix4().compose(new THREE.Vector3(...b[2]),new THREE.Quaternion(...b[3]),new THREE.Vector3(1,1,1)));
const bind=[];KIT.bones.forEach((b,i)=>bind[i]=b[1]<0?rest[i].clone():bind[b[1]].clone().multiply(rest[i]));const inv=bind.map(m=>m.clone().invert());
// pezzi: [nome, tinte, {s: scala, m: Matrix4}] oppure {geo, bone, m} per forme aggiunte (coordinate dell'osso)
export function compose(list){let nv=0,ni=0;const L=list.map(e=>{if(e.geo){const n=e.geo.attributes.position.count;nv+=n;ni+=n;return{e,n}}const P=part(e[0]);nv+=P.n;ni+=P.i.length;return{P,t:e[1],o:e[2]||{},n:P.n}});
  const p=new Float32Array(nv*3),nn=new Float32Array(nv*3),c=new Float32Array(nv*3),mr=new Uint8Array(nv*2),kl=new Uint8Array(nv),j=new Uint8Array(nv*4),w=new Uint8Array(nv*4),ix=new Uint16Array(ni);let o=0,q=0;const v=new THREE.Vector3(),N=new THREE.Matrix3(),M=new THREE.Matrix4();
  for(const l of L){const g=l.e?.geo,b=l.e?l.e.bone:l.o.bone??l.P.b,sp=l.e?g.attributes.position.array:l.P.p,sn=l.e?g.attributes.normal.array:l.P.nn,mm=l.e?l.e.m:l.o.m;let R=null;
    if(b!==undefined&&b!==false){M.copy(bind[b]);if(mm)M.multiply(mm);R=M}else if(mm)R=M.copy(mm);if(R)N.setFromMatrix4(R);
    for(let i=0;i<l.n;i++){v.fromArray(sp,i*3);if(R)v.applyMatrix4(R);v.toArray(p,(o+i)*3);v.fromArray(sn,i*3);if(R)v.applyMatrix3(N);v.normalize().toArray(nn,(o+i)*3);
      if(b!==undefined&&b!==false){j[(o+i)*4]=b;w[(o+i)*4]=255}else for(let z=0;z<4;z++){j[(o+i)*4+z]=l.P.j[i*4+z];w[(o+i)*4+z]=l.P.w[i*4+z]}}
    if(l.e){if(g.attributes.kl)kl.set(g.attributes.kl.array,o);c.set(g.attributes.color.array,o*3);if(g.attributes.mr)mr.set(g.attributes.mr.array,o*2);for(let i=0;i<l.n;i++)ix[q++]=o+i}else{for(let i=0;i<l.n;i++)kl[o+i]=KL[l.P.k[i]];paint(l.P,l.t,c,o*3,mr);for(let i=0;i<l.P.i.length;i++)ix[q++]=o+l.P.i[i]}o+=l.n}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(nn,3));G.setAttribute('color',new THREE.BufferAttribute(c,3));G.setAttribute('mr',new THREE.BufferAttribute(mr,2,true));G.setAttribute('kl',new THREE.BufferAttribute(kl,1));G.setAttribute('skinIndex',new THREE.BufferAttribute(j,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(w,4,true));G.setIndex(new THREE.BufferAttribute(ix,1));return G}
// ── animazione
const clips={};function clip(n){if(clips[n])return clips[n];const c=KIT.clips[n];if(!c)throw Error('clip '+n);return clips[n]={n:c.n,d:c.d,q:new Int16Array(raw,c.q,c.n*NB*4),t:Object.entries(c.t).map(([b,o])=>[+b,new Int16Array(raw,o,c.n*3)])}}
const up=b=>b>=2&&b<=14;
function sample(n,t,Q,T,mask){const c=clip(n),f=Math.min(c.n-1,Math.max(0,t/c.d*(c.n-1))),a=Math.floor(f),b=Math.min(c.n-1,a+1),k=f-a;
  for(let j=0;j<NB;j++){if(mask&&!mask(j))continue;const x=(a*NB+j)*4,y=(b*NB+j)*4,z=j*4;for(let e=0;e<4;e++)Q[z+e]=(c.q[x+e]*(1-k)+c.q[y+e]*k)/32000;const r=KIT.bones[j][2];T[j*3]=r[0];T[j*3+1]=r[1];T[j*3+2]=r[2]}
  for(const[j,o]of c.t)if(!mask||mask(j))for(let e=0;e<3;e++)T[j*3+e]=(o[a*3+e]*(1-k)+o[b*3+e]*k)/8000}
const shGeo=new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2),shMat=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.min(1,Math.hypot(x-31.5,y-31.5)/31);d[(y*n+x)*4+3]=190*(1-r)**1.3}const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})})();
export function shadowBlob(r){const s=new THREE.Mesh(shGeo,shMat);s.scale.setScalar(r);s.position.y=.03;s.renderOrder=1;return s}
const tq=new Float32Array(NB*4),tt=new Float32Array(NB*3),geoC={};
export class SkRig{
  // def: {parts(look), S, run, walk, idle, atk:[clip, istante del colpo 0..1], w: larghezza}
  constructor(k,def,extra=1,look){this.k=k;this.def=def;this.own=!!look;this.geo=look?compose(def.parts(look)):geoC[k]||(geoC[k]=compose(def.parts()));
    this.S=(def.S||1)*extra;this.obj=new THREE.Group();this.in=new THREE.Group();this.obj.add(this.in);this.in.scale.setScalar(.8*this.S);
    this.bones=KIT.bones.map((b,i)=>{const o=new THREE.Bone();o.position.set(...b[2]);o.quaternion.set(...b[3]);return o});KIT.bones.forEach((b,i)=>{if(b[1]>=0)this.bones[b[1]].add(this.bones[i])});
    const m=this.mesh=new THREE.SkinnedMesh(this.geo,MAT.base);m.castShadow=true;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.1,0),2.6);m.add(this.bones[0]);this.skel=new THREE.Skeleton(this.bones,inv);m.bind(this.skel,new THREE.Matrix4());this.in.add(m);
    this.obj.add(shadowBlob(.62*this.S*(def.w||1)));this.armL=this.bones[I.hl];this.armR=this.bones[I.hr];this.Q=new Float32Array(NB*4);this.T=new Float32Array(NB*3);this.t=Math.random()*3;this.mat=MAT.base;this.new=true;this.anim(0,0)}
  setMat(m){if(m!==this.mat)this.mat=this.mesh.material=m}
  dispose(){this.fx?.dispose();this.obj.removeFromParent();this.skel.dispose();if(this.own)this.geo.dispose()}
  apply(f){const Q=this.Q,T=this.T,sh=this.def.sh;if(sh){tt[12]=tt[12]+sh;tt[27]=tt[27]-sh}if(this.new){f=1;this.new=false}for(let j=0;j<NB;j++){const z=j*4,b=this.bones[j];let d=0;for(let e=0;e<4;e++)d+=Q[z+e]*tq[z+e];const s=d<0?-1:1;let l=0;for(let e=0;e<4;e++){Q[z+e]+=(tq[z+e]*s-Q[z+e])*f;l+=Q[z+e]**2}l=1/Math.sqrt(l||1);b.quaternion.set(Q[z]*l,Q[z+1]*l,Q[z+2]*l,Q[z+3]*l);for(let e=0;e<3;e++)T[j*3+e]+=(tt[j*3+e]-T[j*3+e])*f;b.position.fromArray(T,j*3)}}
  die(t){sample('Death_A',Math.min(.8,t),tq,tt);this.apply(t<.12?.4:1)}
  anim(dt,mv,atk=-1,mode){const D=this.def,I=this.in;I.rotation.set(0,0,0);I.position.set(0,D.float?(.12+Math.sin(this.t*2)*.07)*this.S:0,0);this.t+=dt;let f=1-Math.exp(-dt*16);
    const run=mv>.62,base=mv>.05?(run?D.run||'Running_A':D.walk||'Walking_A'):D.idle||'Idle',c=clip(base);if(base!==this.b){this.b=base;this.bt=mv>.05?0:this.t}this.bt+=dt*(mv>.05?(run?1.25*mv:1.5*mv+.3):1);sample(base,this.bt%c.d,tq,tt);
    if(mode==='spin'){sample('2H_Melee_Attack_Spinning',this.t*1.6%.667,tq,tt);f=1-Math.exp(-dt*40)}
    else if(mode==='roll'){this.r=(this.r||0)+dt;sample('Dodge_Forward',Math.min(.4,this.r*1.1),tq,tt);tt[0]=tt[2]=0;I.rotation.x=Math.min(1,this.r/.36)*6.283;I.position.y=.75*Math.sin(Math.min(1,this.r/.36)*3.1416);I.position.z=-.0;f=1-Math.exp(-dt*30)}
    else if(mode==='jump'){this.r=(this.r||0)+dt;sample('2H_Melee_Attack_Slice',Math.min(.62,.1+this.r*.9),tq,tt);sample('Jump_Full_Short',Math.min(.7,.25+this.r),tq,tt,j=>!up(j));f=1-Math.exp(-dt*25)}
    else{this.r=0;if(atk>=0){if(D.alt&&atk<(this.la??1))this.sw=!this.sw;this.la=atk;const a=D.alt&&this.sw?D.alt:D.atk,h=a[1],k=atk<.42?atk/.42*h:h+(atk-.42)/.58*(1-h);sample(a[0],k*clip(a[0]).d,tq,tt,mv>.05?up:null);f=1-Math.exp(-dt*34)}}
    this.apply(f);this.fx?.tick(dt)}
}
export const BONE=I;
