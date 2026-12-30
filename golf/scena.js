// Tutto ciò che si vede: campo, cielo, alberi, golfista, palla, traiettorie.
import*as T from'three';
import{rng}from'./fisica.js';
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,z,-y); // golf (x,y,quota) -> three
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o});

export class Scena{
 constructor(cv){
  this.r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  this.s=new T.Scene;this.cam=new T.PerspectiveCamera(52,1,.05,2600);this.s.fog=new T.Fog('#bfeef2',260,1500);
  this.s.add(new T.HemisphereLight('#e9fbff','#6fa050',2.1));const d=new T.DirectionalLight('#fff0c8',2.2);d.position.set(-60,90,40);this.s.add(d);
  this.eye=V(0,-6,3);this.look=V(0,30,0);this.up=new T.Vector3(0,1,0);this.t=0;this.gruppo=null;
  this.palla=new T.Mesh(new T.SphereGeometry(1,20,14),lam('#fff'));this.s.add(this.palla);
  this.ombra=new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#123018',transparent:true,opacity:.35,depthWrite:false}));this.s.add(this.ombra);
  const dot=(n,c,o=1)=>{const m=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,fog:false}),n);m.count=0;m.frustumCulled=false;this.s.add(m);return m};
  this.punti=dot(90,'#ffffff',.92);this.guida=dot(90,'#ffd21f');this.scia=dot(60,'#ffffff',.6);this.storia=[];
  this.anello=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ff2e74',transparent:true,opacity:.95,depthTest:false,fog:false}));this.anello.visible=false;this.anello.renderOrder=5;this.s.add(this.anello);
  this.segno=new T.Mesh(new T.ConeGeometry(.55,1.1,4).rotateX(Math.PI).translate(0,1,0),new T.MeshBasicMaterial({color:'#ff2e74',depthTest:false,fog:false}));this.segno.renderOrder=6;this.segno.visible=false;this.s.add(this.segno);
  this.golf=golfista();this.s.add(this.golf.g);this.cielo();this.dim()}
 dim(){const c=this.r.domElement,w=c.clientWidth||1,h=c.clientHeight||1;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.fov=w/h<.8?58:46;this.cam.updateProjectionMatrix()}
 cielo(){const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),L=g.createLinearGradient(0,0,0,512);
  L.addColorStop(0,'#1fa9dc');L.addColorStop(.6,'#7fdcee');L.addColorStop(.9,'#fdf1c9');L.addColorStop(1,'#fdf1c9');g.fillStyle=L;g.fillRect(0,0,2048,512);const r=rng(12);
  g.fillStyle='#fff6c4';g.beginPath();g.arc(520,170,46,0,7);g.fill();
  for(let i=0;i<13;i++){const x=i*160+r()*70,y=130+r()*170,s=.6+r()*.8;g.fillStyle='rgba(255,255,255,.93)';for(const[a,b,q]of[[0,0,26],[30,-14,32],[64,-4,28],[92,4,18],[-24,6,16]]){g.beginPath();g.arc(x+a*s,y+b*s,q*s,0,7);g.fill()}g.fillRect(x-24*s,y+2*s,116*s,20*s)}
  // Prealpi: alte verso nord (centro della tela), basse altrove; profilo a denti di sega come il Resegone
  for(const[col,k,j]of[['#8fc3dd',1,3],['#5fa3bd',.62,8]]){g.fillStyle=col;g.beginPath();g.moveTo(0,512);let q=rng(j),p=0;for(let x=0;x<=2048;x+=14){const n=Math.exp(-(((x-1024)/330)**2));p=p*.55+q()*.45;g.lineTo(x,478-k*(10+n*95*(.45+p)+(x%42<14?n*16:0)))}g.lineTo(2048,512);g.fill()}
  g.fillStyle='#fff';const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;
  this.dome=new T.Mesh(new T.CylinderGeometry(1900,1900,1300,48,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false}));this.dome.position.y=600;this.dome.renderOrder=-5;this.s.add(this.dome);this.s.background=C('#1fa9dc')}
 carica(c,bonus){
  if(this.gruppo){this.s.remove(this.gruppo);this.gruppo.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose?.()});this.tex?.forEach(t=>t.dispose())}
  const g=this.gruppo=new T.Group;this.c=c;this.s.add(g);
  this.dome.rotation.y=(c.h.nord)*Math.PI/180+Math.PI; // il centro della tela guarda il nord vero
  const mk=(a,b,d)=>{const n=c.nx*c.ny,o=new Uint8Array(n*4);for(let i=0;i<n;i++){o[i*4]=a[i];o[i*4+1]=b[i];o[i*4+2]=d[i];o[i*4+3]=255}const t=new T.DataTexture(o,c.nx,c.ny);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
  const q=c.cov,m1=mk(q.fairway,q.green,q.bunker),m2=mk(q.water,q.tee,q.path);this.tex=[m1,m2];
  const B=240,st=3.5,nx=Math.ceil((c.W+2*B)/st),ny=Math.ceil((c.H+2*B)/st),pos=new Float32Array((nx+1)*(ny+1)*3),ix=[];
  for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k+=3){const x=c.x0-B+i*st,y=c.y0-B+j*st;pos[k]=x;pos[k+1]=c.alt(x,y);pos[k+2]=-y;if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,a+1,b+1,b)}}
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
  this.uT={value:0};const M=lam('#fff');M.onBeforeCompile=s=>{Object.assign(s.uniforms,{m1:{value:m1},m2:{value:m2},o:{value:new T.Vector4(c.x0,c.y0,c.W,c.H)},uT:this.uT,...Object.fromEntries(Object.entries({cR:'#46a83a',cR2:'#3d9a36',cF:'#86d63f',cF2:'#74c836',cG:'#b9ef62',cG2:'#aae655',cS:'#ffe7a6',cS2:'#e8bd6c',cW:'#1fb4e6',cW2:'#8fe9f7',cT:'#5fc23c',cP:'#e2cfa8'}).map(([k,v])=>[k,{value:C(v)}]))});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec2(position.x,-position.z);');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vG;uniform sampler2D m1,m2;uniform vec4 o;uniform float uT;uniform vec3 cR,cR2,cF,cF2,cG,cG2,cS,cS2,cW,cW2,cT,cP;
float e(float v){float w=max(fwidth(v),.02);return smoothstep(.5-w,.5+w,v);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.2)),dot(i+vec2(1,0),vec2(12.99,78.2)),dot(i+vec2(0,1),vec2(12.99,78.2)),dot(i+1.,vec2(12.99,78.2))))*4375.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`)
   .replace('#include <map_fragment>',`vec2 uv=(vG-o.xy)/o.zw;vec3 a=vec3(0),b=vec3(0);if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){a=texture2D(m1,uv).rgb;b=texture2D(m2,uv).rgb;}
float far=smoothstep(260.,60.,length(vViewPosition));vec3 k=mix(cR,cR2,step(.5,n2(vG*.16)));k*=1.+far*(n2(vG*2.6)-.5)*.22;
k=mix(k,mix(cF,cF2,step(.5,fract(vG.y/16.)))*(1.+far*(n2(vG*4.)-.5)*.06),e(a.r));k=mix(k,cT*(.96+.08*step(.5,fract(vG.x/2.4))),e(b.g));k=mix(k,cP,e(b.b));
k=mix(k,mix(cG,cG2,step(.5,fract((vG.x+vG.y)/5.))),e(a.g));k=mix(k,mix(cS2,cS,smoothstep(.55,.95,a.b))*(1.+far*(n2(vG*9.)-.5)*.08),e(a.b));
float w=n2(vG*.35+uT*.35)+n2(vG*.6-uT*.28);vec3 wc=mix(cW,cW2,smoothstep(1.32,1.4,w)*.75);wc=mix(cW2,wc,smoothstep(.5,1.,b.r));k=mix(k,wc,e(b.r)*(1.-e(b.b)));
diffuseColor.rgb=k;`)};
  g.add(new T.Mesh(geo,M));
  this.alberi(g,c);
  const A=c.asta,z=c.alt(A.x,A.y),f=this.asta=new T.Group;const pole=new T.Mesh(new T.CylinderGeometry(.022,.022,2.3,8).translate(0,1.15,0),lam('#fff'));
  this.band=new T.Mesh(new T.PlaneGeometry(.8,.5,8,1).translate(.4,2.02,0),new T.MeshBasicMaterial({color:'#ff2e74',side:T.DoubleSide,fog:false}));this.bp=this.band.geometry.attributes.position.array.slice();
  f.add(pole,this.band);f.position.copy(V(A.x,A.y,z));g.add(f);
  const buca=new T.Mesh(new T.CircleGeometry(.075,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#1d1030'}));buca.position.copy(V(A.x,A.y,z+.012));const orlo=new T.Mesh(new T.RingGeometry(.075,.1,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff'}));orlo.position.copy(V(A.x,A.y,z+.014));g.add(buca,orlo);
  this.bonus=bonus.map(b=>this.premio(g,c,b));this.frecce(g,c)}
 alberi(g,c){const R=rng(4),mat=()=>lam('#fff'),D=new T.Object3D,tronco=new T.InstancedMesh(new T.CylinderGeometry(.16,.26,1,6).translate(0,.5,0),lam('#8a5a3c'),c.alberi.length),omb=new T.InstancedMesh(new T.CircleGeometry(1,14).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#0e3a24',transparent:true,opacity:.32,depthWrite:false}),c.alberi.length);
  const blob=new T.IcosahedronGeometry(1,1);const tondi=c.alberi.filter(t=>!t.t),alti=c.alberi.filter(t=>t.t);
  const im=(n)=>{const m=new T.InstancedMesh(blob,mat(),n);m.frustumCulled=false;g.add(m);return m},a=im(tondi.length*2),b=im(alti.length);
  const put=(m,i,x,y,z,sx,sy,sz,col)=>{D.position.copy(V(x,y,z));D.rotation.set(0,x*7%6,0);D.scale.set(sx,sy,sz);D.updateMatrix();m.setMatrixAt(i,D.matrix);if(col)m.setColorAt(i,C(col))};
  const pal=['#2f9e44','#37b24d','#5bbf3a','#1f8a4c','#8ac926'];
  c.alberi.forEach((t,i)=>{const z=c.alt(t.x,t.y);put(tronco,i,t.x,t.y,z,t.h*.13,t.h*.4,t.h*.13);put(omb,i,t.x+t.h*.16,t.y+t.h*.1,z+.09,t.r*1.25,1,t.r)});
  tondi.forEach((t,i)=>{const z=c.alt(t.x,t.y),k=pal[t.c*pal.length|0];put(a,i*2,t.x,t.y,z+t.h*.56,t.r,t.h*.34,t.r,k);put(a,i*2+1,t.x+t.r*.25*(R()-.5),t.y+.3,z+t.h*.8,t.r*.68,t.h*.22,t.r*.68,k)});
  alti.forEach((t,i)=>put(b,i,t.x,t.y,c.alt(t.x,t.y)+t.h*.55,t.r,t.h*.46,t.r,t.c>.5?'#3a9d5d':'#6cb52d'));
  for(const m of[tronco,omb]){m.frustumCulled=false;g.add(m)}}
 premio(g,c,b){const G=new T.Group,z=c.alt(b.x,b.y),col=b.col,ring=new T.Group;
  // l'anello segue il terreno punto per punto
  const n=56,p=[],ix=[],w=Math.max(.22,b.r*.09);for(let i=0;i<=n;i++)for(const r of[b.r-w,b.r]){const a=i/n*6.2832,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r;p.push(x,c.alt(x,y)+.12,-y);if(i<n&&r===b.r){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const rg=new T.BufferGeometry;rg.setAttribute('position',new T.Float32BufferAttribute(p,3));rg.setIndex(ix);ring.add(new T.Mesh(rg,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,opacity:.95,fog:false})));
  const s=b.r*.17+.12,box=new T.Mesh(new T.IcosahedronGeometry(s,0),lam(col,{emissive:col,emissiveIntensity:.35})),beam=new T.Mesh(new T.CylinderGeometry(s*.35,s*.35,b.r*2.4,10,1,true).translate(0,b.r*1.2,0),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false,fog:false}));
  box.position.copy(V(b.x,b.y,z+s*2.4));beam.position.copy(V(b.x,b.y,z));G.add(ring,box,beam);g.add(G);G.userData={b,box,h:z+s*2.4};return G}
 togliBonus(b){for(const G of this.bonus)if(G.userData.b===b)G.visible=false}
 frecce(g,c){const p=[],A=c.asta;for(let x=-24;x<=24;x+=1.1)for(let y=-24;y<=24;y+=1.1){const a=A.x+x,b=A.y+y;if(c.at('green',a,b)>.6&&Math.hypot(x,y)>.4){const[q,r]=c.pend(a,b);p.push([a,b,-q,-r,Math.hypot(q,r)])}}
  const s=new T.Shape([[-.09,-.1],[0,-.05],[.09,-.1],[0,.13]].map(q=>new T.Vector2(...q)));const m=this.fr=new T.InstancedMesh(new T.ShapeGeometry(s).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,fog:false}),Math.max(1,p.length));m.count=p.length;m.userData=p;m.visible=false;m.frustumCulled=false;
  p.forEach((q,i)=>m.setColorAt(i,C(q[4]<.012?'#ffffff':q[4]<.026?'#19b5e6':'#ff2e74')));g.add(m)}
 linea(m,pts,r,alto=.05){const D=new T.Object3D;m.count=Math.min(90,pts.length);for(let i=0;i<m.count;i++){const p=pts[i],z=p[2]??this.c.alt(p[0],p[1])+alto;D.position.copy(V(p[0],p[1],z));const d=D.position.distanceTo(this.cam.position);D.scale.setScalar(Math.max(r,d*.0021));D.updateMatrix();m.setMatrixAt(i,D.matrix)}m.instanceMatrix.needsUpdate=true}
 colora(b){this.palla.material.color.set(b.col);this.scia.material.color.set(b.scia||b.col)}
 mettiPalla(x,y,z,volo){const p=V(x,y,z),d=p.distanceTo(this.cam.position),r=Math.max(.045,d*.0052);this.palla.position.copy(p);this.palla.position.y+=r*.95;this.palla.scale.setScalar(r);const h=this.c.alt(x,y);this.ombra.position.copy(V(x+(z-h)*.15,y,h+.03));this.ombra.scale.setScalar(r*1.25);
  if(volo){this.palla.rotation.x-=.4;this.storia.unshift([x,y,z+r]);this.storia.length=Math.min(60,this.storia.length)}else this.storia=[];
  const D=new T.Object3D,m=this.scia;m.count=this.storia.length;this.storia.forEach((q,i)=>{D.position.copy(V(...q));D.scale.setScalar(Math.max(.03,D.position.distanceTo(this.cam.position)*.0042)*(1-i/60));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true}
 mira(x,y,z,r){this.segno.visible=this.anello.visible=x!=null;if(x!=null){const p=V(x,y,z+.15);this.anello.position.copy(p);this.anello.scale.setScalar(Math.max(r,p.distanceTo(this.cam.position)*.022));this.segno.position.copy(p);this.segno.scale.setScalar(Math.max(.5,p.distanceTo(this.cam.position)*.022)*(1+.12*Math.sin(this.t*6)));this.segno.rotation.y=this.t*2}}
 // camera: eye/look in coordinate golf
 punta(e,l,k=1,up){const E=V(...e),L=V(...l);this.eye.lerp(E,k);this.look.lerp(L,k);this.up.lerp(up?V(...up).normalize():new T.Vector3(0,1,0),k).normalize()}
 posa(b,ang,vis,asseLato=.92){const g=this.golf.g;g.visible=vis;if(!vis)return;const sx=-Math.cos(ang),sy=Math.sin(ang),x=b.x+sx*asseLato,y=b.y+sy*asseLato;g.position.copy(V(x,y,this.c.alt(x,y)));g.rotation.y=-ang}
 disegna(dt){this.t+=dt;if(this.uT)this.uT.value=this.t;
  if(this.c){const a=this.band.geometry.attributes.position,p=this.bp;for(let i=0;i<a.count;i++){const x=p[i*3];a.array[i*3+2]=Math.sin(x*7-this.t*6)*.09*x/.8}a.needsUpdate=true;
   const d=this.asta.position.distanceTo(this.eye);this.asta.scale.setScalar(cl(d/42,1,5));
   for(const G of this.bonus){const u=G.userData;u.box.rotation.y+=dt*1.8;u.box.position.y=u.h+Math.sin(this.t*2.4)*.15*u.b.r/4}
   if(this.fr.visible){const D=new T.Object3D,P=this.fr.userData;P.forEach((q,i)=>{const f=(this.t*(.25+q[4]*14)+i*.37)%1,n=q[4]||1,o=(f-.5)*.9;D.position.copy(V(q[0]+q[2]/n*o,q[1]+q[3]/n*o,0));D.position.y=this.c.alt(q[0]+q[2]/n*o,q[1]+q[3]/n*o)+.03;D.rotation.y=-Math.atan2(q[2],q[3]);D.scale.setScalar(Math.sin(f*Math.PI)*(.7+Math.min(q[4]*12,.6))*Math.max(1,D.position.distanceTo(this.eye)*.075));D.updateMatrix();this.fr.setMatrixAt(i,D.matrix)});this.fr.instanceMatrix.needsUpdate=true}
   const h=this.c.alt(this.eye.x,-this.eye.z)+.35;if(this.eye.y<h)this.eye.y=h}
  this.cam.position.copy(this.eye);this.cam.up.copy(this.up);this.cam.lookAt(this.look);this.dome.position.x=this.eye.x;this.dome.position.z=this.eye.z;this.r.render(this.s,this.cam)}
}

// Golfista a testona: guarda +x, gioca verso -z (la direzione di tiro)
function golfista(){const g=new T.Group,S=(r,c,x,y,z,sx=1,sy=1,sz=1,p=g)=>{const m=new T.Mesh(new T.SphereGeometry(r,22,16),lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m},K=(a,b,h,c,x,y,z,p=g)=>{const m=new T.Mesh(new T.CylinderGeometry(a,b,h,16),lam(c));m.position.set(x,y,z);p.add(m);return m};
 const pelle='#ffc59a',capo='#ff2e74',pant='#2b1150';
 for(const z of[-.19,.19]){K(.1,.085,.52,pant,0,.36,z);S(.13,'#fff',.07,.07,z,1.35,.6,.85)}
 S(.27,pant,-.02,.66,0,1,.75,1.05);const busto=new T.Group;busto.position.set(0,.68,0);busto.rotation.z=-.2;g.add(busto);
 S(.29,capo,0,.26,0,.95,1.12,1.08,busto);const fascia=K(.292,.29,.1,'#ffd21f',0,.25,0,busto);fascia.scale.set(.97,1,1.1);
 const testa=new T.Group;testa.position.set(.05,.86,0);busto.add(testa);S(.33,pelle,0,0,0,1,1,1,testa);S(.08,'#ff9f7a',.32,-.06,0,1,1,1,testa);
 for(const z of[-.12,.12]){S(.055,'#fff',.285,.05,z,.6,1.2,1,testa);S(.033,'#1d1030',.325,.04,z,.6,1.2,1,testa)}
 for(const z of[-.32,.32])S(.08,pelle,0,-.02,z,1,1,.6,testa);
 S(.325,'#5a2d18',-.06,-.03,0,.95,.95,1.03,testa);const cap=S(.372,'#fff',-.005,.04,0,1,.96,1,testa);cap.geometry=new T.SphereGeometry(.372,26,12,0,7,0,1.42);const vis=K(.25,.25,.035,capo,.27,.13,0,testa);vis.scale.set(1.05,1,.95);S(.045,capo,0,.38,0,1,1,1,testa);
 const spalle=new T.Group;spalle.position.set(.1,1.12,0);g.add(spalle);const piano=new T.Group;spalle.add(piano);const br=new T.Group;piano.add(br);
 for(const z of[-.2,.2]){const a=new T.Mesh(new T.CapsuleGeometry(.062,.42,4,10),lam(pelle));a.position.set(.02,-.25,z*.55);a.rotation.x=z*1.75;br.add(a);S(.1,capo,0,-.02,z*1.05,1,1,1,br)}
 S(.085,'#fff',.02,-.5,0,1,1.1,1,br);const asta=K(.014,.014,.82,'#dfe6ee',.02,-.88,0,br),legno=S(.1,'#ffd21f',.06,-1.3,-.02,1.15,.6,.75,br);
 // inclina il piano così la testa del bastone arriva alla palla a .92 m
 piano.rotation.z=Math.atan2(.82,1.08);
 return{g,legno,asta,posa(k){br.rotation.x=k;busto.rotation.y=k*.28;testa.rotation.y=-k*.24;spalle.position.x=.1}}}
