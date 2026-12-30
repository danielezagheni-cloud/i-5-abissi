// Particelle, segnali a terra, numeri di danno.
import * as THREE from 'three';
import {rnd} from './data.js';
const M=900,P=new Float32Array(M*3),C=new Float32Array(M*3),A=new Float32Array(M*2),V=new Float32Array(M*3),I=new Float32Array(M*4);let head=0;
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.setAttribute('sa',new THREE.BufferAttribute(A,2));
export const pmat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:800}},
  vertexShader:'attribute vec3 color;attribute vec2 sa;varying vec3 c;varying float a;uniform float h;void main(){c=color;a=sa.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sa.x*h/-m.z;}',
  fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d);gl_FragColor=vec4(c*(k*k*1.6+k*.3),a);}'});
export const points=new THREE.Points(geo,pmat);points.frustumCulled=false;
const col=new THREE.Color();
export function part(x,y,z,vx,vy,vz,c,size=.2,life=.6,grav=0){const i=head;head=(head+1)%M;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;V[i*3]=vx;V[i*3+1]=vy;V[i*3+2]=vz;col.set(c);C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b;I[i*4]=life;I[i*4+1]=life;I[i*4+2]=size;I[i*4+3]=grav}
export function burst(x,y,z,n,c,sp=3,size=.2,life=.6,grav=5){for(let i=0;i<n;i++){const a=rnd(6.28),s=rnd(.3,1)*sp;part(x,y,z,Math.cos(a)*s,rnd(.2,1)*sp*.9,Math.sin(a)*s,c,size*rnd(.6,1.3),life*rnd(.6,1.2),grav)}}
export function ringBurst(x,z,n,c,sp,size=.35,life=.5){for(let i=0;i<n;i++){const a=i/n*6.283;part(x,.4,z,Math.cos(a)*sp,rnd(.2,1),Math.sin(a)*sp,c,size,life,0)}}
export function stepParts(dt){for(let i=0;i<M;i++){const l=I[i*4];if(l<=0){A[i*2+1]=0;A[i*2]=0;continue}I[i*4]=l-dt;const k=Math.max(0,(l-dt)/I[i*4+1]);V[i*3+1]-=I[i*4+3]*dt;P[i*3]+=V[i*3]*dt;P[i*3+1]+=V[i*3+1]*dt;P[i*3+2]+=V[i*3+2]*dt;if(P[i*3+1]<.05&&I[i*4+3]>0){P[i*3+1]=.05;V[i*3+1]*=-.3;V[i*3]*=.6;V[i*3+2]*=.6}A[i*2]=I[i*4+2]*(.4+.6*k);A[i*2+1]=k}
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=geo.attributes.sa.needsUpdate=true}
// archi, cerchi, fulmini: mesh a vita breve
const disc=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),ring=new THREE.RingGeometry(.93,1,48).rotateX(-Math.PI/2);
const live=[];let scene;export const setScene=s=>{scene=s;s.add(points)};
const bm=(c,o,add)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
function push(m,life,f){scene.add(m);live.push({m,t:0,life,f});return m}
export function slash(x,z,yaw,r,arc,c,y=1){const g=new THREE.RingGeometry(r*.45,r,20,1,-arc/2,arc).rotateX(-Math.PI/2),m=new THREE.Mesh(g,bm(c,.75,1));m.position.set(x,y,z);m.rotation.y=yaw-Math.PI/2;m.userData.g=1;push(m,.2,(m,k)=>{m.material.opacity=.75*(1-k);m.scale.setScalar(.85+k*.2)})}
export function shock(x,z,r,c,life=.4){const m=new THREE.Mesh(ring,bm(c,.9,1));m.position.set(x,.12,z);push(m,life,(m,k)=>{m.scale.setScalar(.1+r*Math.sqrt(k));m.material.opacity=.9*(1-k)})}
export function bolt(x0,y0,z0,x1,y1,z1,c){const p=[];for(let i=0;i<=8;i++){const k=i/8,j=i&&i<8?.22:0;p.push(x0+(x1-x0)*k+rnd(-j,j),y0+(y1-y0)*k+rnd(-j,j),z0+(z1-z0)*k+rnd(-j,j))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:c,transparent:true}));m.userData.g=1;push(m,.22,(m,k)=>m.material.opacity=1-k);for(let i=0;i<9;i++)part(p[i*3],p[i*3+1],p[i*3+2],0,0,0,c,.3,.25)}
export function warn(x,z,r,life,c){const o=new THREE.Group(),a=new THREE.Mesh(disc,bm(c,.16)),b=new THREE.Mesh(disc,bm(c,.32)),e=new THREE.Mesh(ring,bm(c,.95));a.scale.setScalar(r);e.scale.setScalar(r);o.add(a,b,e);o.position.set(x,.06,z);o.renderOrder=2;return push(o,life,(o,k)=>b.scale.setScalar(Math.max(.01,r*k)))}
export function blood(x,z,c,r){const m=new THREE.Mesh(disc,bm(c,.5));m.position.set(x,.02+rnd(.01),z);m.rotation.y=rnd(6);m.scale.set(r*rnd(.7,1.2),1,r*rnd(.4,.9));push(m,14,(m,k)=>m.material.opacity=k>.8?(1-k)*2.5:.5)}
const kill=l=>{scene.remove(l.m);l.m.traverse(o=>{if(o.material)o.material.dispose();if(o.userData.g)o.geometry.dispose()})};
export function stepFx(dt){for(let i=live.length;i--;){const l=live[i];l.t+=dt;if(l.t>=l.life){kill(l);live.splice(i,1)}else l.f(l.m,l.t/l.life)}}
export function clearFx(){live.forEach(kill);live.length=0;I.fill(0);texts.length=0}
export const texts=[];export function text(x,y,z,s,c='#fff',big=0){texts.push({x:x+rnd(-.25,.25),y,z,s,c,big,t:0});if(texts.length>40)texts.shift()}
