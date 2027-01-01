// Arredo del campo: canne, cespugli, sassi, rastrelli, segnali del tee, cart, papere, uccelli e sacca. Solo aspetto, niente fisica.
import*as T from'three';
import{rng}from'./fisica.js';import{stoffa}from'./mazze3d.js';
const V=(x,y,z)=>new T.Vector3(x,z,-y),std=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.5,...o}),lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o});
const box=(p,a,b,c,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},cil=(p,r1,r2,h,m,x,y,z,n=16)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},pal=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export function sacca(o){const G=new T.Group,c=stoffa(o,4,3),n=std('#1b1722'),b=std('#ffffff'),B=new T.Group;B.rotation.z=.16;G.add(B);
 cil(B,.17,.15,.78,c,0,.42,0,20);cil(B,.185,.185,.07,b,0,.8,0,20);cil(B,.16,.17,.08,n,0,.05,0,20);cil(B,.178,.172,.05,b,0,.55,0,20);
 box(B,.1,.3,.2,c,.16,.34,0);box(B,.02,.2,.13,b,.216,.34,0);const t=new T.Mesh(new T.TorusGeometry(.2,.022,8,20,Math.PI),n);t.position.set(-.16,.5,0);t.rotation.set(0,0,Math.PI/2);t.castShadow=true;B.add(t);
 for(const z of[-.13,.13]){const l=cil(G,.012,.012,.72,n,-.22,.33,z,8);l.rotation.z=-.5}
 const R=rng(3);for(let i=0;i<7;i++){const a=i/7*6.28,x=Math.cos(a)*.09,z=Math.sin(a)*.09,h=.16+R()*.14;cil(B,.008,.008,h,std('#dfe6ec',{metalness:.8,roughness:.3}),x,.84+h/2,z,6);if(i<3)pal(B,.06,i%2?c:n,x,.86+h,z,1,.8,1.2);else{const f=box(B,.075,.05,.018,std('#e3e9ee',{metalness:.9,roughness:.25}),x+.02,.86+h,z);f.rotation.y=a}}
 return G}
function cart(){const G=new T.Group,b=std('#ffffff',{roughness:.3}),r=std('#ff2e74',{roughness:.3}),n=std('#1b1722'),s=std('#e9d9b8');
 box(G,1.25,.28,2.3,b,0,.5,0);box(G,1.27,.07,2.32,r,0,.42,0);box(G,1.15,.34,.62,b,0,.72,-.86).rotation.x=.22;box(G,1.05,.12,.5,s,0,.78,.22);box(G,1.05,.5,.1,s,0,1.05,.5);
 for(const x of[-.55,.55])for(const z of[-.62,.72])cil(G,.02,.02,1.2,n,x,1.28,z,8);box(G,1.34,.07,1.75,b,0,1.9,.05);box(G,1.36,.03,1.77,r,0,1.86,.05);
 for(const x of[-.6,.6])for(const z of[-.78,.8]){const w=cil(G,.24,.24,.16,n,x,.24,z,20);w.rotation.z=Math.PI/2;const h=cil(G,.1,.1,.17,b,x,.24,z,12);h.rotation.z=Math.PI/2}
 const v=new T.Mesh(new T.TorusGeometry(.15,.018,8,20),n);v.position.set(-.27,1.05,-.42);v.rotation.x=-.9;G.add(v);for(const x of[-.42,.42])pal(G,.07,std('#fff6c8',{emissive:'#ffe9a0',emissiveIntensity:.4}),x,.72,-1.18,1,1,.4);
 const k=sacca({col:'#2f6fed'});k.position.set(.28,.5,1.12);k.scale.setScalar(.85);G.add(k);return G}
function segnale(h){const c=document.createElement('canvas');c.width=256;c.height=320;const g=c.getContext('2d');g.fillStyle='#2b1150';g.fillRect(0,0,256,320);g.strokeStyle='#ffd21f';g.lineWidth=9;g.strokeRect(12,12,232,296);g.textAlign='center';g.fillStyle='#fff';g.font='400 128px "Lilita One",sans-serif';g.fillText(h.n,128,140);g.fillStyle='#ffd21f';g.font='400 46px "Lilita One",sans-serif';g.fillText('PAR '+h.par,128,208);g.fillStyle='#fff';g.fillText(h.m+' m',128,268);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const G=new T.Group,w=std('#8a5a3c',{roughness:.8});for(const x of[-.3,.3])cil(G,.035,.04,1.3,w,x,.65,0,10);box(G,.78,.96,.07,w,0,1.1,0);const p=new T.Mesh(new T.PlaneGeometry(.7,.875),new T.MeshLambertMaterial({map:t}));p.position.set(0,1.1,.037);p.receiveShadow=true;G.add(p);return G}
function papera(){const G=new T.Group,b=lam('#ffffff'),v=lam('#1f8a4c'),a=lam('#ff9a1f');pal(G,.2,b,0,.12,0,.85,.6,1.3);pal(G,.07,b,0,.2,.24,.8,.7,1.4).rotation.x=-.7;cil(G,.05,.07,.2,v,0,.28,-.2,10);pal(G,.095,v,0,.42,-.22);box(G,.07,.03,.11,a,0,.405,-.34);for(const x of[-.06,.06])pal(G,.016,lam('#111'),x,.45,-.29);return G}
// paletti del fuori limite, uno ogni 12 metri circa lungo il confine
function paletti(g,c){if(!c.lim)return;const L=[],n=c.gx,l=c.lim;for(let j=1;j<c.gy-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(l[k]>=.5||(l[k+1]<.5&&l[k-1]<.5&&l[k+n]<.5&&l[k-n]<.5))continue;const x=c.x0+i*c.P,y=c.y0+j*c.P;if(c.at('water',x,y)>.2||c.at('path',x,y)>.2||L.some(q=>Math.hypot(q[0]-x,q[1]-y)<12))continue;L.push([x,y])}
 const D=new T.Object3D,b=new T.InstancedMesh(new T.CylinderGeometry(.07,.07,1.15,8).translate(0,.575,0),lam('#ffffff'),L.length),r=new T.InstancedMesh(new T.CylinderGeometry(.085,.085,.3,8).translate(0,1.3,0),lam('#ff2e3e'),L.length);
 L.forEach(([x,y],i)=>{D.position.copy(V(x,y,c.alt(x,y)));D.updateMatrix();b.setMatrixAt(i,D.matrix);r.setMatrixAt(i,D.matrix)});b.castShadow=true;g.add(b,r)}
export function arreda(g,c,uT,chioma,sway){const R=rng(c.h.n*31+7),D=new T.Object3D,A=c.asta,canne=[],cesp=[],sassi=[],acque=[];paletti(g,c);
 const lib=(x,y)=>Math.hypot(x,y)>9&&Math.hypot(x-A.x,y-A.y)>16;
 for(let i=0;i<26000;i++){const x=c.x0+R()*c.W,y=c.y0+R()*c.H,w=c.at('water',x,y);if(w>.5){if(acque.length<3&&[[5,0],[-5,0],[0,5],[0,-5]].every(([a,b])=>c.at('water',x+a,y+b)>.9)&&acque.every(q=>Math.hypot(q[0]-x,q[1]-y)>7))acque.push([x,y]);
   // canne solo in riva e lontano dalla linea di gioco, per non coprire il tiro
   if(w<.98&&canne.length<420&&c.distLinea(x,y)>16&&Math.sin(x*.21)+Math.sin(y*.17)>-.1)for(let k=0;k<3;k++)canne.push([x+R()*1.2-.6,y+R()*1.2-.6]);continue}
  if([[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].some(([a,b])=>c.at('water',x+a,y+b)>.5)){if(sassi.length<130&&R()<.5)sassi.push([x,y]);continue}
  if(cesp.length<170&&lib(x,y)&&c.at('forest',x,y)>.5&&c.distLinea(x,y)>13&&[[4,0],[-4,0],[0,4],[0,-4]].some(([a,b])=>c.at('forest',x+a,y+b)<.5))cesp.push([x,y])}
 const inst=(geo,mat,L,f,col)=>{if(!L.length)return;const m=new T.InstancedMesh(geo,mat,L.length);m.frustumCulled=false;m.receiveShadow=true;L.forEach((q,i)=>{D.rotation.set(0,0,0);f(q,i);D.updateMatrix();m.setMatrixAt(i,D.matrix);if(col)m.setColorAt(i,new T.Color(col[i%col.length]))});g.add(m);return m};
 {const P=[],N=[],K=[];for(let i=0;i<5;i++){const a=i*1.3,l=.1+.05*i,h=.75+.06*i,w=.022,ca=Math.cos(a),sa=Math.sin(a);P.push(-sa*w,0,ca*w,sa*w,0,-ca*w,ca*l,h,sa*l);for(let j=0;j<3;j++){N.push(0,1,0);K.push(...(j<2?[.3,.5,.2]:[.62,.82,.32]))}}
  for(let s=0;s<6;s++){const a=s*1.047,b=a+1.047,r=.032;for(const[q,h]of[[a,.8],[b,.8],[b,1.03],[a,.8],[b,1.03],[a,1.03]]){P.push(Math.cos(q)*r,h,Math.sin(q)*r);N.push(Math.cos(q),.2,Math.sin(q));K.push(.42,.25,.13)}}
  const e=new T.BufferGeometry;for(const[k,v]of[['position',P],['normal',N],['color',K]])e.setAttribute(k,new T.Float32BufferAttribute(v,3));inst(e,sway(lam('#fff',{vertexColors:true,side:T.DoubleSide})),canne,([x,y],i)=>{D.position.copy(V(x,y,c.alt(x,y)-.05));D.rotation.y=i*2.4;D.scale.setScalar(.8+(i*37%10)*.07)})}
 inst(chioma,lam('#fff',{vertexColors:true}),cesp,([x,y],i)=>{const s=.55+(i*53%10)*.07;D.position.copy(V(x,y,c.alt(x,y)+s*.5));D.rotation.y=i;D.scale.set(s*1.2,s*.85,s*1.2)},['#4fae45','#3f9a48','#7cc146','#e85f97','#5bb552','#f2a7c4','#4aa84a']);
 inst(new T.DodecahedronGeometry(1,0),lam('#fff',{flatShading:true}),sassi,([x,y],i)=>{const s=.12+(i*29%10)*.035;D.position.copy(V(x,y,c.alt(x,y)+s*.2));D.rotation.set(i,i*2,0);D.scale.set(s*1.4,s*.8,s)},['#b9bfc4','#9aa3a8','#d0cfc6']);
 const metti=(o,x,y,r=0)=>{o.position.copy(V(x,y,c.alt(x,y)));o.rotation.y=r;g.add(o);return o};
 // tee: due segni colorati, cartello della buca, panchina e cart
 if(!c.h.forma)for(const x of[-2.5,2.5]){const o=new T.Group;pal(o,.13,std('#ff2e74',{roughness:.2}),0,.1,0,1,.85,1);metti(o,x,.25)}
 const asc=[2,5];if(!c.h.forma)metti(segnale(c.h),asc[0],asc[1],-.32);
 for(const[x,y,r]of[[6.6,9,-.5],[-7,10,.5],[7.5,-1,0]])if(['rough','tee','fairway','path','forest'].includes(c.sup(x,y))){metti(cart(),x,y,r);break}
 // un rastrello accanto a ogni bunker vicino al green
 let ras=0;for(const b of c.h.bunker){const q=b[0];if(ras>7)break;const x=q[0],y=q[1];if(Math.hypot(x-A.x,y-A.y)>70)continue;for(let i=0;i<8;i++){const a=i*.785,X=x+Math.cos(a)*.9,Y=y+Math.sin(a)*.9;if(c.sup(X,Y)==='rough'){const o=new T.Group,m=std('#f4d58a');const s=cil(o,.018,.018,1.7,m,0,.05,0,8);s.rotation.x=Math.PI/2;box(o,.6,.05,.05,std('#e4452f'),0,.06,-.86);for(let k=-4;k<5;k++)box(o,.015,.07,.015,std('#e4452f'),k*.066,.02,-.86);metti(o,X,Y,a);ras++;break}}}
 const pap=acque.map(([x,y],i)=>{const o=papera();o.scale.setScalar(1.5);g.add(o);return{o,x,y,z:c.alt(x,y),f:i*2}});
 const M=new T.MeshBasicMaterial({color:'#3b4a63',side:T.DoubleSide,fog:false}),uc=Array.from({length:6},(_,i)=>{const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute([0,0,-.25,0,0,.25,-1.1,.2,.1,0,0,-.25,0,0,.25,1.1,.2,.1],3));const m=new T.Mesh(e,M);m.frustumCulled=false;g.add(m);return{m,p:e.attributes.position,i}});
 return t=>{for(const p of pap){const a=t*.16+p.f;p.o.position.copy(V(p.x+Math.cos(a)*2.6,p.y+Math.sin(a)*2.6,p.z+.02+Math.sin(t*2+p.f)*.02));p.o.rotation.y=a}
  for(const u of uc){const a=t*.05+u.i*.09,y=c.h.line.at(-1)[1]*.5+60;u.m.position.copy(V(Math.cos(a)*110+u.i*3,y+Math.sin(a)*90-Math.abs(u.i-3)*4,46+u.i*1.4));u.m.rotation.y=a;const w=Math.sin(t*7+u.i)*.5;u.p.setY(2,.1+w);u.p.setY(5,.1+w);u.p.needsUpdate=true}}}
