// Materiali PBR condivisi. Attributo mr = (metallo, lucentezza); colore con intensità >1 = luce propria.
import * as THREE from 'three';
import {skins,GL,CONST} from './skins.js';
export const Q={lite:false};
export const noise=(()=>{const n=256,h=new Float32Array(n*n);let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  const spot=(k,a,r0,r1)=>{for(let i=0;i<k;i++){const X=R()*n,Y=R()*n,r=r0+R()*(r1-r0),s=R()<.5?-a:a;for(let y=-Math.ceil(r);y<=r;y++)for(let x=-Math.ceil(r);x<=r;x++){const d=1-Math.hypot(x,y)/r;if(d>0)h[((Math.floor(Y)+y+n)%n)*n+(Math.floor(X)+x+n)%n]+=s*d*d*(3-2*d)}}};
  spot(34,.3,24,58);spot(200,.17,5,17);spot(900,.13,1.5,4);
  for(let i=0;i<15;i++){let x=R()*n,y=R()*n;for(let j=0;j<70;j++){x+=R()*2.4-1.2+(i%3-1)*.5;y+=R()*2.4-1.2+(i%2)*.6;h[((Math.floor(y)%n+n)%n)*n+(Math.floor(x)%n+n)%n]-=.4}}
  const d=new Uint8Array(n*n*4),H=(x,y)=>h[((y+n)%n)*n+(x+n)%n],c=v=>Math.max(0,Math.min(255,v));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;d[k]=c(128+(H(x-1,y)-H(x+1,y))*150);d[k+1]=c(128+(H(x,y-1)-H(x,y+1))*150);d[k+2]=0;d[k+3]=c(128+H(x,y)*105)}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// sempre presenti in entrambe le grafiche: three.js riusa i programmi già compilati senza rileggerli
const UD={value:noise},UK={value:null};
const all=[];
function pbr(o={},world=false){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,...o});all.push(m);
  m.onBeforeCompile=s=>{const det=world&&!Q.lite,sk=!world&&!Q.lite;s.uniforms.uD=UD;if(sk)UK.value??=skins();s.uniforms.uK=UK;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 mr;attribute float kl;varying vec2 vMR;varying vec3 vP,vO;varying float vK;varying vec3 vX,vY;').replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
mat3 bM=mat3(1.);
#ifdef USE_SKINNING
bM=mat3(skinMatrix);
#endif
vK=kl;vX=normalMatrix*bM[0];vY=normalMatrix*bM[1];`).replace('#include <begin_vertex>','#include <begin_vertex>\nvMR=mr;vP=position;vO=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uD;varying vec2 vMR;varying vec3 vP,vO;float gl;'+(sk?'\n'+GL+CONST:''))
    .replace('#include <color_fragment>',`#include <color_fragment>
gl=max(vColor.r,max(vColor.g,vColor.b))>1.02?1.:0.;
${det?`vec3 an=abs(vO);vec2 q=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy;vec4 d1=texture2D(uD,q*.31),d2=texture2D(uD,q*.93+.37);float gh=d1.a*.6+d2.a*.4;diffuseColor.rgb*=.5+gh;`:''}
${sk?`vec3 an=abs(vO);bool aY=an.y>max(an.x,an.z)*1.25,aX=an.x>an.z;int K=int(vK+.5);vec4 kp=KP[K];vec2 q=(aY?vP.xz:aX?vP.zy:vP.xy)*kp.x;vec4 d1=K>0?texture(uK,vec3(q,float(K-1))):vec4(.5);float ch=d1.a-.5;
if(K>0){diffuseColor.rgb*=clamp(1.+ch*2.*kp.z,.22,1.9);vec3 dirt=K==2?vec3(.62,.36,.2):K==1?vec3(.75,.5,.55):vec3(.62,.55,.5);diffuseColor.rgb*=mix(vec3(1.),dirt,kp.w*smoothstep(.5,.72,d1.b));diffuseColor.rgb*=mix(.72,1.06,smoothstep(0.,1.1,vP.y+(K==0?1.:0.)));}`:''}
if(gl>.5)diffuseColor.rgb=vec3(0.);`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.6*vMR.y${det?'+(.5-gh)*.5':sk?'-ch*.5+(K==2?.3*smoothstep(.5,.72,d1.b):0.)':''},${world?'.45':'.2'},1.);`)
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vMR.x;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(gl>.5)totalEmissiveRadiance+=vColor.rgb;')
    // niente riflessi lucidi della luce che scende dall'alto
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float uy=max(0.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));reflectedLight.directSpecular*=${world?'0.':'.22'};reflectedLight.indirectSpecular*=${world?'.25':'mix(1.,.3,smoothstep(.35,.95,uy))'};}`);
    if(sk)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(K>0){vec2 dn=(d1.xy-.5)*2.*kp.y;vec3 bX=normalize(vX),bY=normalize(vY),bZ=cross(bX,bY);normal=normalize(normal+(aY?bX*dn.x+bZ*dn.y:aX?bZ*dn.x+bY*dn.y:bX*dn.x+bY*dn.y));}`);
    if(det)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 dn=(d1.xy-.5)*1.2+(d2.xy-.5)*.8;vec3 wt=an.y>max(an.x,an.z)?vec3(dn.x,0.,dn.y):an.x>an.z?vec3(0.,dn.y,dn.x):vec3(dn.x,dn.y,0.);normal=normalize(normal+mat3(viewMatrix)*wt*.95);}`)};
  m.customProgramCacheKey=()=>`${world}${Q.lite}`;return m}
export const MAT={base:pbr(),ombra:pbr({color:0x0a1208}),flash:pbr({emissive:0x8a7070}),ice:pbr({color:0x88bbff,emissive:0x1c4a90}),elite:[[0x0a2050,0xa8c0ff],[0x3c1204,0xffb088],[0x38040f,0xff98a8],[0x2c2106,0xffe0a0]].map(([e,c])=>pbr({emissive:e,color:c})),
  world:pbr({},true),leaf:pbr({side:THREE.DoubleSide})};
export const refreshMats=()=>all.forEach(m=>m.needsUpdate=true);
// ambiente luminoso (riflessi) costruito con i colori dello scenario
const envs=new Map();
export function envMap(ren,b,own){const key=b.name+(own||'');if(envs.has(key))return envs.get(key);
  const e=new THREE.Scene(),geo=new THREE.BoxGeometry(),bx=(c,k,p,s)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(...p);m.scale.set(...s);e.add(m)};
  e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(b.sky).multiplyScalar(.28),side:THREE.BackSide})));
  bx(b.gnd,.7,[0,-9,0],[30,1,30]);bx(b.key,9,[8,5,9],[4,5,.5]);bx(b.pl,8,[-10,3,2],[.5,4,3]);bx(b.pl,8,[0,3,-11],[3,4,.5]);
  const g=new THREE.PMREMGenerator(ren),t=g.fromScene(e,.03).texture;g.dispose();e.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});envs.set(key,t);return t}
