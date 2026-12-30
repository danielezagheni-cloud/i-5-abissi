// Portale segreto: squarcio verticale che ruota, frammenti sospesi, bagliore a terra.
import * as THREE from 'three';
import {noise} from './mat.js';
import {B} from './models.js';
import {MAT} from './mat.js';
const time={value:0},live=new Set(),pl=new THREE.PlaneGeometry(3.6,4.6),fl=new THREE.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),mats={};let sh,fg;
const V='varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const mk=(c,floor)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:floor?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:time,n:{value:noise},c:{value:new THREE.Color(c)}},vertexShader:V,fragmentShader:floor?
`uniform vec3 c;varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(c*pow(max(0.,1.-r),2.)*1.6,1.);}`:
`uniform float t;uniform sampler2D n;uniform vec3 c;varying vec2 u;void main(){vec2 p=u*vec2(1.,1.);float r=length(p),a=atan(p.y,p.x);
float w=texture2D(n,vec2(a*.318+t*.05,r*.5-t*.22)).a,e=.74+(w-.5)*.22;vec2 q=mat2(cos(r*4.-t*1.3),-sin(r*4.-t*1.3),sin(r*4.-t*1.3),cos(r*4.-t*1.3))*p;
float s=texture2D(n,q*.42+.5).a*.6+texture2D(n,q*1.1-t*.06).a*.4;float in_=1.-smoothstep(e-.05,e,r);float rim=exp(-abs(r-e)*15.);float hal=exp(-max(0.,r-e)*8.)*.55*(1.-smoothstep(.8,1.,r));
vec3 k=c*(.1+pow(s,2.)*1.9)*(.25+r*1.1);k=mix(k,vec3(0.),(1.-smoothstep(0.,.3,r))*.75);k+=c*rim*2.6+vec3(1.)*pow(rim,3.)*1.1;k=mix(c*hal*2.,k,max(in_,rim));gl_FragColor=vec4(k,clamp(in_+rim+hal,0.,1.)*(1.-smoothstep(.86,1.,r)));}`});
export function portal(c,open=false){const g=new THREE.Group(),M=mats[c]||(mats[c]=[mk(c),mk(c,1)]);
  if(!sh){sh=[0,1,2].map(i=>new B(1).rock(.17+i*.05,.24+i*.07,.15,'#57525f').build());const b=new B(1);for(let i=0;i<9;i++){const a=i*.698;b.rock(.24+i%3*.08,.12+i%2*.1,.2,'#4c4854',Math.cos(a)*1.35,.06,Math.sin(a)*1.35,0,i)}fg=b.build()}
  const d=new THREE.Mesh(pl,M[0]);d.position.y=1.95;d.rotation.y=Math.PI/4;d.renderOrder=3;const f=new THREE.Mesh(fl,M[1]);f.position.y=.05;f.renderOrder=2;g.add(d,f,new THREE.Mesh(fg,MAT.base));
  const r=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(sh[i%3],MAT.base);r.push(m);g.add(m)}g.userData={d,r,k:open?1:0,ph:Math.random()*6};live.add(g);tick(g,0);return g}
function tick(g,dt){const u=g.userData;u.k=Math.min(1,u.k+dt*1.1);const e=1-Math.pow(1-u.k,3);u.d.scale.set(e,Math.min(1,e*1.15),1);u.r.forEach((m,i)=>{const a=i*.698+time.value*.18,x=Math.cos(a)*1.62*e,y=1.95+Math.sin(a)*2*e+Math.sin(time.value*1.3+i)*.07;m.position.set(x*.707,Math.max(.1,y),-x*.707);m.rotation.set(a+i,i,time.value*.3+i)})}
export function stepPortals(dt){time.value+=dt;for(const g of live){let p=g;while(p.parent)p=p.parent;if(!p.isScene){if(!g.parent)live.delete(g);continue}tick(g,dt)}}
