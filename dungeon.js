// Generazione procedurale del piano e della sua geometria.
import * as THREE from 'three';
import {rnd,ri,pick,biomeOf,BIOMES} from './data.js';
import {rockGeo,part,paint} from './models.js';
import {MAT} from './mat.js';
import {pmat} from './fx.js';
export const N=64;
export function generate(floor,sec){for(;;){const L=attempt(floor,sec),D=bfs(L.g,Math.floor(L.start.cx),Math.floor(L.start.cz));if(L.g.every((c,i)=>c!==0||D[i]>=0))return L}}
function attempt(floor,sec){
  const g=new Uint8Array(N*N).fill(1),at=(x,z)=>z*N+x,rooms=[],boss=!!sec||floor%5===0;
  const carve=(x,z,w,h)=>{for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)if(i>1&&j>1&&i<N-2&&j<N-2)g[at(i,j)]=0};
  const put=(x,z,w,h)=>{const r={x,z,w,h,cx:x+w/2,cz:z+h/2};rooms.push(r);carve(x,z,w,h);return r};
  if(sec){put(4,27,9,9);put(41,21,19,19);for(let t=0;t<900&&rooms.length<6;t++){const w=ri(9,13),h=ri(9,13),x=ri(3,38-w),z=ri(3,N-h-4);if(rooms.every(r=>x+w+3<r.x||r.x+r.w+3<x||z+h+3<r.z||r.z+r.h+3<z))put(x,z,w,h)}}
  else if(boss){put(8,27,9,9);put(30,21,21,21)}
  else{const want=Math.min(8+Math.floor(floor/2),12);
    for(let t=0;t<900&&rooms.length<want;t++){const w=ri(8,13),h=ri(8,13),x=ri(3,N-w-4),z=ri(3,N-h-4);
      if(rooms.every(r=>x+w+3<r.x||r.x+r.w+3<x||z+h+3<r.z||r.z+r.h+3<z))put(x,z,w,h)}}
  const link=(a,b)=>{const ax=Math.floor(a.cx),az=Math.floor(a.cz),bx=Math.floor(b.cx),bz=Math.floor(b.cz),f=rnd()<.5;
    const hx=(z)=>carve(Math.min(ax,bx)-1,z-1,Math.abs(ax-bx)+3,3),vz=x=>carve(x-1,Math.min(az,bz)-1,3,Math.abs(az-bz)+3);
    if(f){hx(az);vz(bx)}else{vz(ax);hx(bz)}};
  // albero minimo + un paio di anelli
  const inn=[rooms[0]],out=rooms.slice(1),d=(a,b)=>Math.abs(a.cx-b.cx)+Math.abs(a.cz-b.cz);
  while(out.length){let m=1e9,p,q;for(const a of inn)for(const b of out)if(d(a,b)<m){m=d(a,b);p=a;q=b}link(p,q);inn.push(q);out.splice(out.indexOf(q),1)}
  if(!boss)for(let i=0;i<2;i++)link(pick(rooms),pick(rooms));
  const st=rooms[0],D=bfs(g,Math.floor(st.cx),Math.floor(st.cz));
  let end=rooms[1];for(const r of rooms){r.d=D[at(Math.floor(r.cx),Math.floor(r.cz))];if(r.d>end.d)end=r}
  if(sec)end=rooms[1];st.start=1;end.end=1;
  const L={g,rooms,start:st,end,boss,floor,props:[],lights:[],biome:sec||biomeOf(floor)};
  const block=(k,x,z,rot=0)=>{if(g[at(x,z)]!==0)return false;g[at(x,z)]=2;L.props.push({k,x:x+.5,z:z+.5,rot});return true};
  for(const r of rooms){
    const x1=r.x+r.w-1,z1=r.z+r.h-1,cor=[[r.x+1,r.z+1],[x1-1,r.z+1],[r.x+1,z1-1],[x1-1,z1-1]];
    const nb=boss&&r.end?4:ri(2,3);
    for(const[x,z]of cor.sort(()=>rnd()-.5).slice(0,nb))if(block('braciere',x,z))L.lights.push({x:x+.5,z:z+.5});
    if(boss&&r.end){for(const[a,b]of(sec?[[4,4],[14,4],[4,14],[14,14]]:[[5,5],[15,5],[5,15],[15,15]]))block(L.biome.col,r.x+a,r.z+b)}
    else if(!r.start&&!r.end&&r.w>9&&r.h>9&&rnd()<.6)for(const[a,b]of[[3,3],[r.w-4,3],[3,r.h-4],[r.w-4,r.h-4]])block(L.biome.col,r.x+a,r.z+b);
    else if(!r.start&&!r.end&&rnd()<.5){const x=Math.floor(r.cx),z=r.z+2;if(!g[at(x,z)]&&!g[at(x+1,z)]&&!g[at(x-1,z)]){block(L.biome.big,x,z);g[at(x-1,z)]=2;g[at(x+1,z)]=2}}
    for(let i=ri(1,3);i--;)L.props.push({k:pick(L.biome.deco),x:rnd(r.x+1.5,x1-.5),z:rnd(r.z+1.5,z1-.5),rot:rnd(6)});
  }
  // due leve nelle stanze più lontane tra loro (e, a parità, dalla partenza)
  if(!boss){let c=rooms.filter(r=>!r.start&&!r.end),m=-1;const o=r=>at(Math.floor(r.cx),Math.floor(r.cz)),ds=c.map(r=>bfs(g,Math.floor(r.cx),Math.floor(r.cz)));c.forEach((a,i)=>c.forEach((b,j)=>{if(j<=i)return;const v=ds[i][o(b)]+.35*Math.min(a.d,b.d);if(v>m){m=v;L.leve=[a,b]}}))}
  return L}

// campo di distanze dal punto dato; -1 = irraggiungibile
export function bfs(g,sx,sz,out,max=9999){
  const D=out||new Int16Array(N*N);D.fill(-1);const q=[sz*N+sx];D[q[0]]=0;
  for(let i=0;i<q.length;i++){const c=q[i],n=D[c]+1;if(n>max)break;for(const o of[1,-1,N,-N]){const k=c+o;if(D[k]<0&&g[k]===0){D[k]=n;q.push(k)}}}
  return D}


// ───── geometria del piano ─────
// Tutto lo scenario fisso finisce in poche mesh (blocchi 16×16), così il telefono disegna poco.
const CH=16,NC=N/CH;
class GB{constructor(){this.p=new Float32Array(9000);this.nn=new Int8Array(9000);this.c=new Float32Array(9000);this.m=new Uint8Array(6000);this.n=0}
  grow(k){const w=this.n+k;if(w*3<=this.p.length)return;const L=Math.max(w,Math.floor(this.p.length/3*1.7));for(const[q,s,T]of[['p',3,Float32Array],['nn',3,Int8Array],['c',3,Float32Array],['m',2,Uint8Array]]){const a=new T(L*s);a.set(this[q]);this[q]=a}}
  v(x,y,z,a,b,d,r,g,u,me,sm){const i=this.n*3;this.p[i]=x;this.p[i+1]=y;this.p[i+2]=z;this.nn[i]=a*127;this.nn[i+1]=b*127;this.nn[i+2]=d*127;this.c[i]=r;this.c[i+1]=g;this.c[i+2]=u;this.m[this.n*2]=me;this.m[this.n*2+1]=sm;this.n++}
  // poligono convesso; k = moltiplicatore di colore per vertice
  poly(P,n,c,k,sm=60){this.grow((P.length-2)*3);for(let i=1;i<P.length-1;i++)for(const j of[0,i,i+1]){const q=P[j],l=k?k[j]:1,m=n[0].length?n[j]:n;this.v(q[0],q[1],q[2],m[0],m[1],m[2],c.r*l,c.g*l,c.b*l,0,sm)}}
  // modello pronto {p,n,c?,m?} con trasformazione
  tpl(t,M,c,sm=60,k=1,ao){const e=M.elements,L=t.p.length/3;this.grow(L);for(let i=0;i<L;i++){const x=t.p[i*3],y=t.p[i*3+1],z=t.p[i*3+2],a=t.n[i*3],b=t.n[i*3+1],d=t.n[i*3+2];let A=e[0]*a+e[4]*b+e[8]*d,Bb=e[1]*a+e[5]*b+e[9]*d,D=e[2]*a+e[6]*b+e[10]*d;const l=1/(Math.hypot(A,Bb,D)||1),Y=e[1]*x+e[5]*y+e[9]*z+e[13];let q=k;if(ao)q*=.45+.55*Math.min(1,Math.max(0,Y/ao));
    const r=t.c?t.c[i*3]*q:c.r*q,g=t.c?t.c[i*3+1]*q:c.g*q,u=t.c?t.c[i*3+2]*q:c.b*q;this.v(e[0]*x+e[4]*y+e[8]*z+e[12],Y,e[2]*x+e[6]*y+e[10]*z+e[14],A*l,Bb*l,D*l,r,g,u,t.m?t.m[i*2]:0,t.m?t.m[i*2+1]:sm)}}
  mesh(mat,cast){if(!this.n)return null;const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.nn.slice(0,n*3),3,true));g.setAttribute('color',new THREE.BufferAttribute(this.c.slice(0,n*3),3));g.setAttribute('mr',new THREE.BufferAttribute(this.m.slice(0,n*2),2,true));
    const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;return m}}
const T0=(g,flat)=>{g=g.index?g.toNonIndexed():g;if(flat)g.computeVertexNormals();return{p:g.attributes.position.array,n:g.attributes.normal.array}};
const join=l=>{const o={p:[],n:[]};for(const t of l){o.p.push(...t.p);o.n.push(...t.n)}return o};
const TP={};const tpl=(k,f)=>TP[k]||(TP[k]=f());
const rockT=()=>tpl('rock',()=>[0,1,2,3].map(i=>T0(rockGeo(i<2?0:1,.2)))),
grassT=()=>tpl('grass',()=>[0,1,2].map(()=>{const p=[],n=[];for(let i=0;i<8;i++){const a=rnd(6.28),r=rnd(.12),x=Math.sin(a)*r,z=Math.cos(a)*r,h=rnd(.55,1.1),l=rnd(.1,.38),w=.05,dx=Math.cos(a)*w,dz=-Math.sin(a)*w,mx=x+Math.sin(a)*l*.35,mz=z+Math.cos(a)*l*.35;p.push(x-dx,0,z-dz,x+dx,0,z+dz,mx+dx*.7,h*.6,mz+dz*.7,x-dx,0,z-dz,mx+dx*.7,h*.6,mz+dz*.7,mx-dx*.7,h*.6,mz-dz*.7,mx-dx*.7,h*.6,mz-dz*.7,mx+dx*.7,h*.6,mz+dz*.7,x+Math.sin(a)*l,h,z+Math.cos(a)*l);for(let q=0;q<9;q++)n.push(Math.sin(a)*.5,.8,Math.cos(a)*.5)}return{p,n}})),
leafT=()=>tpl('leaf',()=>({p:[0,0,0,-.5,.5,.12,0,.42,-.03,0,0,0,0,.42,-.03,.5,.5,.12,-.5,.5,.12,0,1.1,.05,0,.42,-.03,0,.42,-.03,0,1.1,.05,.5,.5,.12],n:Array(12).fill([-.2,.3,.93]).flat()})),
stemT=()=>tpl('stem',()=>T0(new THREE.CylinderGeometry(.07,.11,.6,7,1,true).translate(0,.3,0))),capT=()=>tpl('cap',()=>T0(new THREE.LatheGeometry([[0,.6],[.4,.54],[.44,.58],[.36,.78],[.18,.92],[0,.95]].map(p=>new THREE.Vector2(...p)),9))),
crysT=()=>tpl('crys',()=>[0,1].map(()=>join([0,1,2,3,4].map(i=>{const h=i?rnd(.5,1):1.5,a=i*1.35+rnd(.4),M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(i?Math.cos(a)*.55:0,0,i?-Math.sin(a)*.55:.05)).setPosition(Math.sin(a)*(i?.15:0),0,Math.cos(a)*(i?.15:0));return join([new THREE.CylinderGeometry(.13,.19,h,6,1,true).translate(0,h/2,0),new THREE.ConeGeometry(.13,.3,6,1,true).translate(0,h+.15,0)].map(g=>T0(g.applyMatrix4(M).toNonIndexed(),true)))})))),
iceT=()=>tpl('ice',()=>T0(new THREE.ConeGeometry(.06,1,6,1,true).rotateX(Math.PI).translate(0,-.5,0)));
const kitT=(n,tint)=>tpl(n+JSON.stringify(tint||{}),()=>{const P=part(n),c=new Float32Array(P.n*3),m=new Uint8Array(P.n*2),o={p:[],n:[],c:[],m:[]};paint(P,tint,c,0,m);for(const i of P.i){for(let e=0;e<3;e++){o.p.push(P.p[i*3+e]);o.n.push(P.nn[i*3+e]/127);o.c.push(c[i*3+e])}o.m.push(m[i*2],m[i*2+1])}return o});

export function buildMesh(L){
  const grp=new THREE.Group(),{g,biome:b}=L,solid=(x,z)=>x<0||z<0||x>=N||z>=N||g[z*N+x]===1,id=b.like??BIOMES.indexOf(b),col=c=>new THREE.Color(c),O=new THREE.Object3D(),halo=[],lights=L.lights;L.wl=[];
  const ch=[];const at=(x,z)=>{const i=Math.min(NC-1,Math.max(0,Math.floor(z/CH)))*NC+Math.min(NC-1,Math.max(0,Math.floor(x/CH)));return ch[i]||(ch[i]={g:new GB(),d:new GB(),l:new GB()})};
  const set=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,o='XYZ')=>{O.position.set(x,y,z);O.rotation.set(rx,ry,rz,o);O.scale.set(sx,sy,sz);O.updateMatrix();return O.matrix};
  const glow=(x,y,z,c,s,a)=>halo.push([x,y,z,col(c),s,a]);
  const sc=col(b.slab),wc=col(b.stone),gc=col(b.grout);if(b.gl)gc.multiplyScalar(b.gl/Math.max(gc.r,gc.g,gc.b));
  const low=(a,c)=>!solid(a-1,c)||!solid(a,c-1)||!solid(a-1,c-1),hh=(a,c)=>solid(a,c)?(low(a,c)?.45:2.7):0;
  // ── lastre: ogni pietra è un pezzo a sé, con spigoli smussati e altezza propria
  const jit={},J=(x,z)=>{const k=z*N+x;if(jit[k])return jit[k];let e=false;for(const[i,j]of[[0,0],[-1,0],[0,-1],[-1,-1]])if(solid(x+i,z+j))e=true;return jit[k]=e?[0,0]:[rnd(-.1,.1),rnd(-.1,.1)]};
  const near=(x,z)=>{let d=2;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=Math.floor(x)+i,c=Math.floor(z)+j;if(solid(a,c)){const dx=Math.max(a-x,0,x-a-1),dz=Math.max(c-z,0,z-c-1);d=Math.min(d,Math.hypot(dx,dz))}}return d};
  const used=new Uint8Array(N*N),fr=(x,z)=>!solid(x,z)&&!used[z*N+x];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(solid(x,z))continue;const G=at(x,z).g;
    const e=b.gl?0:.6;G.poly([[x,-.075,z],[x,-.075,z+1],[x+1,-.075,z+1],[x+1,-.075,z]],[0,1,0],gc,b.gl?null:[1,1,1,1],b.gl?0:id===1?210:40);
    if(used[z*N+x])continue;if(b.gl&&rnd()<.05&&near(x+.5,z+.5)>.6&&g[z*N+x]===0){glow(x+.5,.1,z+.5,b.grout,2.2,.3);continue}
    let w=fr(x+1,z)&&rnd()<.36?2:1,h=fr(x,z+1)&&(w<2||fr(x+1,z+1))&&rnd()<.32?2:1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)used[(z+j)*N+x+i]=1;
    const q=.03,c=[[x,z,q,q],[x,z+h,q,-q],[x+w,z+h,-q,-q],[x+w,z,-q,q]].map(([a,d,u,v])=>{const j=J(a,d);return[a+j[0]+u,d+j[1]+v]}),y=-rnd(.003,.03),k=rnd(.8,1.16),bv=.035,A=[],T=[],cx=x+w/2,cz=z+h/2,tx=rnd(-.012,.012),tz=rnd(-.012,.012);
    c.forEach((p,i)=>{for(const o of[c[(i+3)%4],c[(i+1)%4]]){const d=Math.hypot(o[0]-p[0],o[1]-p[1]),r=.085/d;A.push([p[0]+(o[0]-p[0])*r,p[1]+(o[1]-p[1])*r])}});
    const S=A.length,I=A.map(p=>{const d=Math.hypot(p[0]-cx,p[1]-cz);return[p[0]+(cx-p[0])/d*bv,p[1]+(cz-p[1])/d*bv]}),Y=p=>y+(p[0]-cx)*tx+(p[1]-cz)*tz;
    const ao=I.map(p=>{const d=near(p[0],p[1]);return k*(.5+.5*Math.min(1,d/.9))}),sm=id===3?190:id===1?150:75;G.poly(I.map(p=>[p[0],Y(p),p[1]]),[0,1,0],sc,ao,sm);
    for(let i=0;i<S;i++){const n=(i+1)%S,p=A[i],r=A[n],nx=r[1]-p[1],nz=-(r[0]-p[0]),l=-1/(Math.hypot(nx,nz)||1),X=nx*l,Z=nz*l,m=[X*.6,.8,Z*.6];G.poly([[p[0],Y(p)-.03,p[1]],[r[0],Y(r)-.03,r[1]],[I[n][0],Y(I[n]),I[n][1]],[I[i][0],Y(I[i]),I[i][1]]],[m,m,[0,1,0],[0,1,0]],sc,[ao[i]*1.05,ao[n]*1.05,ao[n],ao[i]],sm);G.poly([[p[0],-.09,p[1]],[r[0],-.09,r[1]],[r[0],Y(r)-.03,r[1]],[p[0],Y(p)-.03,p[1]]],[X,0,Z],sc,[ao[i]*.3,ao[n]*.3,ao[n]*.8,ao[i]*.8],40)}
  }
  // ── muri: facciata, zoccolo, cornice e mattoni sporgenti
  const fr4=(G,o,u,n,x0,x1,y0,y1,d0,d1,e,k)=>{const P=(a,y,d)=>[o[0]+u[0]*a+n[0]*d,y,o[1]+u[1]*a+n[1]*d],N3=[n[0],0,n[1]],a=[P(x0,y0,d0),P(x1,y0,d0),P(x1,y1,d0),P(x0,y1,d0)],f=[P(x0+e,y0+e*.7,d1),P(x1-e,y0+e*.7,d1),P(x1-e,y1-e*.7,d1),P(x0+e,y1-e*.7,d1)];G.poly(f,N3,wc,[k*.92,k*.92,k,k]);
    const s=[[0,-1],[1,0],[0,1],[-1,0]];for(let i=0;i<4;i++){const j=(i+1)%4,m=[u[0]*s[i][0]*.7+n[0]*.7,s[i][1]*.7,u[1]*s[i][0]*.7+n[1]*.7];if(e===0&&(i===1||i===3))continue;G.poly([a[i],a[j],f[j],f[i]],m,wc,s[i][1]<0?[k*.4,k*.4,k*.7,k*.7]:[k*.8,k*.8,k*1.1,k*1.1])}};
  const lf=col(id===1?'#5f9a34':'#4f7a30');
  const faces=[];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(!solid(x,z))continue;let nr=false;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(!solid(x+i,z+j))nr=true;if(!nr)continue;
    const G=at(x,z).g,h=hh(x,z),isLow=h<1,tk=isLow?rnd(.5,.62):.16;G.poly([[x,h,z],[x,h,z+1],[x+1,h,z+1],[x+1,h,z]],[0,1,0],wc,[tk,tk,tk,tk]);
    for(const[a,c,o,u,n]of[[x,z+1,[x,z+1],[1,0],[0,1]],[x+1,z,[x+1,z+1],[0,-1],[1,0]],[x,z-1,[x+1,z],[-1,0],[0,-1]],[x-1,z,[x,z],[0,1],[-1,0]]]){const y0=hh(a,c);if(y0>=h)continue;const P=(t,y)=>[o[0]+u[0]*t,y,o[1]+u[1]*t],k0=y0?.6:.36,k1=isLow?.75:.95;
      G.poly([P(0,y0),P(1,y0),P(1,h),P(0,h)],[n[0],0,n[1]],wc,[k0,k0,k1,k1]);if(y0)continue;const cam=n[0]+n[1]>0;
      if(isLow){fr4(G,o,u,n,0,1,h-.14,h+.012,0,.05,0,.95);continue}
      fr4(G,o,u,n,0,1,-.05,.26,0,.09,0,.8);fr4(G,o,u,n,0,1,2.42,2.72,0,.11,0,.75);
      if(cam){const nb=ri(2,4);for(let i=0;i<nb;i++){const w=rnd(.3,.62),a0=rnd(.02,.98-w),y=.36+ri(0,8)*.23;fr4(G,o,u,n,a0,a0+w,y,y+.2,0,rnd(.045,.085),.03,rnd(.95,1.4))}faces.push({x:a,z:c,o,u,n})}}}
  // ── arredi sulle pareti rivolte alla camera
  const D=(x,z)=>at(x,z).d,K=(n,x,z,M,tint,ao)=>D(x,z).tpl(kitT(n,tint),M,null,60,1,ao),free=(f,t)=>faces.some(q=>q.n[0]===f.n[0]&&q.n[1]===f.n[1]&&q.x===f.x+f.u[0]*t&&q.z===f.z+f.u[1]*t);
  const taken=new Set(),key=(f,t=0)=>`${f.n[0]}_${f.x+f.u[0]*t}_${f.z+f.u[1]*t}`,st={2:b.stone,3:b.stone,9:b.stone};
  for(const f of faces.sort(()=>rnd()-.5)){if([-1,0,1].some(t=>taken.has(key(f,t))))continue;const X=f.o[0]+f.u[0]*.5,Z=f.o[1]+f.u[1]*.5,ry=f.n[0]?Math.PI/2:0,wide=free(f,1)&&free(f,-1),P=d=>[X+f.n[0]*d,Z+f.n[1]*d],lit=[...lights,...L.wl].some(l=>Math.hypot(l.x-X,l.z-Z)<5.5);
    if(!lit&&rnd()<.85){const[x,z]=P(.02);K('torch_mounted',x,z,set(x,1.75,z,0,ry,0,.72),{8:[b.torch,1.9]});const[u,v]=P(.36);L.wl.push({x:u,z:v,y:2.3,wall:1,lx:X+f.n[0]*.9,lz:Z+f.n[1]*.9});glow(u,2.42,v,b.torch,1.5,.55);taken.add(key(f));continue}
    if(!wide||g[f.z*N+f.x]!==0)continue;const r=rnd();taken.add(key(f));
    if(r<.28){const[x,z]=P(-.28);K('pillar_decorated',x,z,set(x,0,z,0,ry,0,.675),{3:b.stone,9:b.stone,2:null},.8)}
    else if(r<.56){const[x,z]=P(-.1);K('banner_red',x,z,set(x,.16,z,0,ry,0,.62),{4:b.banner,5:b.banner,3:b.banner})}
    else if(r<.7){const[x,z]=P(.02);K('sword_shield_gold',x,z,set(x,1.5,z,0,ry,0,.62))}
    else if(r<.85&&id!==3){const[x,z]=P(.42);K(pick(['barrel_large','trunk_large_A','keg']),x,z,set(x,0,z,0,ry,0,.42),{},.4)}
    if(id<2&&rnd()<(id?.8:.35))ivy(f)}
  if(id<2)for(const f of faces)if(!taken.has(key(f))&&rnd()<(id?.2:.05))ivy(f);
  function ivy(f){for(let s=0;s<(id===1?3:1);s++){let c=rnd(-.4,1.4),y=rnd(1.9,2.6);const e=rnd(.1,1.1);while(y>e){for(let q=0;q<3;q++){const t=c+rnd(-.16,.16),d=rnd(.1,.2),x=f.o[0]+f.u[0]*t+f.n[0]*d,z=f.o[1]+f.u[1]*t+f.n[1]*d;at(x,z).l.tpl(leafT(),set(x,y+rnd(-.1,.1),z,rnd(-.5,.5)+Math.PI,(f.n[0]?Math.PI/2:0)+rnd(-.7,.7),rnd(-.9,.9),rnd(.11,.21),undefined,undefined,'YXZ'),lf,110,rnd(.6,1.2))}c+=rnd(-.13,.13);y-=.13}}}
  // ── «geometry nodes»: punti distribuiti per densità, poi istanze con rotazione e scala casuali
  const wave=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9)*1.7)*.5+Math.sin(z*1.9+x*.7)*.3+Math.sin(x*3.7-z*2.9)*.2;
  const cells=[];for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(g[z*N+x]===0)cells.push([x,z]);
  const area=cells.length,spread=(per,dens,f)=>{const n=Math.round(area*per);for(let t=0,c=0;t<n*8&&c<n;t++){const q=cells[Math.floor(rnd()*area)],x=q[0]+rnd(),z=q[1]+rnd(),d=near(x,z);if(d<.05||rnd()>dens(x,z,d))continue;c++;f(x,z,d)}};
  const edge=(x,z,d)=>d<.9?1-d*.8:wave(x,z)>.5?.05:.006;
  spread(.42,edge,(x,z,d)=>{const s=rnd(.035,.1)*(d<.4?1.8:1);D(x,z).tpl(pick(rockT()),set(x,s*.35-.02,z,rnd(6),rnd(6),0,s*1.2,s*.85,s),wc,60,rnd(.7,1.15))});
  const grass=(c,per,dens,s)=>{const q=col(c);spread(per,dens,(x,z)=>at(x,z).l.tpl(pick(grassT()),set(x,-.03,z,0,rnd(6),0,rnd(.2,.42)*s),q,40,rnd(.6,1.2)))};
  const mush=(c,k,per)=>{const q=col(c).multiplyScalar(k),w=col('#d8ccaa');spread(per,edge,(x,z)=>{const M=set(x,-.02,z,rnd(-.15,.15),rnd(6),0,rnd(.18,.46)).clone();D(x,z).tpl(stemT(),M,w);D(x,z).tpl(capT(),M,q,150);if(k>1&&rnd()<.4)glow(x,.3,z,c,.9,.22)})};
  const crys=(c,k,per,s,sm)=>{const q=col(c).multiplyScalar(k);let n=0;spread(per,(x,z,d)=>d<.38?.9:0,(x,z)=>{D(x,z).tpl(pick(crysT()),set(x,-.04,z,0,rnd(6),0,rnd(.4,.9)*s),q,sm,rnd(.85,1.1));if(id!==2){glow(x,.5,z,c,1.7,.2);if(n++%5===0)L.wl.push({x,z,y:.9,c:col(c),cr:1})}})};
  if(id===0){grass('#5c7a34',.16,edge,.85);mush('#e08a48',1,.03)}
  if(id===1){grass('#6d9c30',.85,(x,z,d)=>edge(x,z,d)+(wave(x,z)>.25?.35:0),1.15);mush('#40d8a0',1.35,.09)}
  if(id===2)crys(b.crys||'#241a1c',b.crys?1.3:1,.03,1,170);
  if(id===3){crys(b.crys||'#7cc4f4',.95,.05,1.1,235);const ic=col('#bfe2ff');for(const f of faces)if(rnd()<.75)for(let i=ri(1,4);i--;){const t=rnd(),x=f.o[0]+f.u[0]*t+f.n[0]*.08,z=f.o[1]+f.u[1]*t+f.n[1]*.08;D(x,z).tpl(iceT(),set(x,2.46,z,0,0,0,rnd(.7,1.5),rnd(.15,.75),rnd(.7,1.5)),ic,235)}
    const sn=col('#c4d4e4');spread(.22,(x,z,d)=>d<.4?.95:.012,(x,z,d)=>{const s=rnd(.16,.42);D(x,z).tpl(pick(rockT().slice(2)),set(x,-.02,z,0,rnd(6),0,s*1.4,s*.36,s*1.2),sn,50)})}
  if(id===4){crys(b.crys||'#a040ff',1.25,.045,1.05,200);spread(.05,(x,z,d)=>d<.8?1:0,(x,z)=>{const s=rnd(.05,.17);D(x,z).tpl(pick(rockT()),set(x,rnd(1.4,3),z,rnd(6),rnd(6),0,s),wc,60)})}
  for(const l of lights)glow(l.x,1.15,l.z,b.torch,2.1,.6);
  for(const c of ch)if(c)for(const[k,m,s]of[['g',MAT.world,false],['d',MAT.world,true],['l',MAT.leaf,false]]){const q=c[k].mesh(m,s);if(q)grp.add(q)}
  // aloni luminosi
  if(halo.length){const n=halo.length,P=new Float32Array(n*3),C=new Float32Array(n*3),A=new Float32Array(n*2);halo.forEach((h,i)=>{P.set(h.slice(0,3),i*3);C.set([h[3].r,h[3].g,h[3].b],i*3);A.set([h[4],h[5]],i*2)});const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(P,3));q.setAttribute('color',new THREE.BufferAttribute(C,3));q.setAttribute('sa',new THREE.BufferAttribute(A,2));const m=new THREE.Points(q,pmat);m.frustumCulled=false;grp.add(m)}
  grp.userData.dispose=()=>grp.children.forEach(m=>{m.geometry.dispose()});grp.userData.halo=halo.length;
  return grp}
