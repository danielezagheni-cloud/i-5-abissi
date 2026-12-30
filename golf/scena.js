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
  this.s.add(new T.HemisphereLight('#f4fbff','#a9b98a',2.2));const d=new T.DirectionalLight('#fff0c8',2.2);d.position.set(-60,90,40);this.s.add(d);this.fronte=new T.DirectionalLight('#fff4e0',.35);this.fronte.position.set(20,25,90);this.s.add(this.fronte);
  this.eye=V(0,-6,3);this.look=V(0,30,0);this.up=new T.Vector3(0,1,0);this.t=0;this.gruppo=null;
  this.palla=new T.Mesh(new T.SphereGeometry(1,20,14),lam('#fff'));this.s.add(this.palla);this.palla2=new T.Mesh(new T.SphereGeometry(1,20,14),lam('#fff'));this.s.add(this.palla2);
  this.ombra=new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#123018',transparent:true,opacity:.35,depthWrite:false}));this.s.add(this.ombra);
  const dot=(n,c,o=1)=>{const m=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,fog:false}),n);m.count=0;m.frustumCulled=false;this.s.add(m);return m};
  this.punti=dot(90,'#ffffff',.92);this.guida=dot(90,'#ffd21f');this.scia=dot(60,'#ffffff',.6);this.storia=[];
  this.anello=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ff2e74',transparent:true,opacity:.95,depthTest:false,fog:false}));this.anello.visible=false;this.anello.renderOrder=5;this.s.add(this.anello);
  this.segno=new T.Mesh(new T.ConeGeometry(.55,1.1,4).rotateX(Math.PI).translate(0,1,0),new T.MeshBasicMaterial({color:'#ff2e74',depthTest:false,fog:false}));this.segno.renderOrder=6;this.segno.visible=false;this.s.add(this.segno);
  this.golf=golfista(LOOK.tu);this.s.add(this.golf.g);this.riv=null;this.cielo();this.dim()}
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
 // bandierina disegnata a terra, per ritrovare la buca nella vista dall'alto
 bandierina(ang,k=1){if(!this.sg){const F=(p,c,h,o)=>{const s=new T.Shape;p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0],q[1]));const m=new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.renderOrder=o;m.position.y=h;return m},D=(r,c,o)=>{const m=new T.Mesh(new T.CircleGeometry(r,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.renderOrder=o;return m};
   this.sg=new T.Group;this.sg.add(D(.95,'#ffffff',20),D(.6,'#2b1150',21),F([[-.42,0],[.42,0],[.42,7.3],[-.42,7.3]],'#2b1150',0,22),F([[-.1,6.9],[5.6,4.9],[-.1,2.7]].map(([x,y])=>[x*1.12-.3,(y-4.9)*1.35+4.9]),'#2b1150',0,22),F([[.3,6.6],[4.7,4.9],[.3,3.2]],'#ffd21f',0,23));this.s.add(this.sg)}
  this.sg.visible=ang!=null;if(ang==null)return;const a=this.c.asta;this.sg.position.copy(V(a.x,a.y,this.c.alt(a.x,a.y)+.1));this.sg.rotation.y=-ang;this.sg.scale.setScalar(k)}
 // la palla di chi non sta tirando; senza argomenti sparisce
 altra(x,y,col){this.p2=x==null?null:V(x,y,this.c.alt(x,y));this.palla2.visible=!!this.p2;if(this.p2)this.palla2.material.color.set(col)}
 mettiPalla(x,y,z,volo){const p=V(x,y,z),d=p.distanceTo(this.cam.position),r=Math.max(.045,d*.0052);this.palla.position.copy(p);this.palla.position.y+=r*.95;this.palla.scale.setScalar(r);const h=this.c.alt(x,y);this.ombra.position.copy(V(x+(z-h)*.15,y,h+.03));this.ombra.scale.setScalar(r*1.25);
  if(volo){this.palla.rotation.x-=.4;this.storia.unshift([x,y,z+r]);this.storia.length=Math.min(60,this.storia.length)}else this.storia=[];
  const D=new T.Object3D,m=this.scia;m.count=this.storia.length;this.storia.forEach((q,i)=>{D.position.copy(V(...q));D.scale.setScalar(Math.max(.03,D.position.distanceTo(this.cam.position)*.0042)*(1-i/60));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true}
 mira(x,y,z,r){this.segno.visible=this.anello.visible=x!=null;if(x!=null){const p=V(x,y,z+.15);this.anello.position.copy(p);this.anello.scale.setScalar(Math.max(r,p.distanceTo(this.cam.position)*.022));this.segno.position.copy(p);this.segno.scale.setScalar(Math.max(.5,p.distanceTo(this.cam.position)*.022)*(1+.12*Math.sin(this.t*6)));this.segno.rotation.y=this.t*2}}
 // camera: eye/look in coordinate golf
 punta(e,l,k=1,up){const E=V(...e),L=V(...l);this.eye.lerp(E,k);this.look.lerp(L,k);this.up.lerp(up?V(...up).normalize():new T.Vector3(0,1,0),k).normalize()}
 giocatore(k,manc){if(this.gk===k)return;this.gk=k;this.manc=manc;if(this.golf)this.s.remove(this.golf.g);this.figs??={};this.golf=this.figs[k]??=golfista(LOOK[k]);this.s.add(this.golf.g)}
 rivale(k){if(this.riv)this.s.remove(this.riv.g);this.riv=k?golfista(LOOK[k]):null;if(k)this.s.add(this.riv.g)}
 posaRiv(x,y,ang,vis){if(!this.riv)return;const g=this.riv.g;g.visible=vis;if(!vis)return;g.position.copy(V(x,y,this.c.alt(x,y)));g.rotation.y=Math.PI/2-ang;this.riv.posa(Math.sin(this.t*1.3)*.07);this.riv.testa.rotation.y=Math.sin(this.t*.5)*.25}
 // ritratto della figura, per le scatole nei menu
 ritratto(k,base,n=260){const s=new T.Scene;s.add(new T.HemisphereLight('#fff','#c9b8e8',2.4));const d=new T.DirectionalLight('#fff',2.2);d.position.set(3,4,2);s.add(d);const f=golfista(LOOK[k]);f.posa(-.1);f.g.rotation.y=-.42;s.add(f.g);if(base){const p=new T.Mesh(new T.CylinderGeometry(.42,.46,.07,40),vin(base));p.position.y=-.035;s.add(p)}const c=new T.PerspectiveCamera(24,1,.1,20);c.position.set(4.1,1.15,0);c.lookAt(0,.79,0);
  const rt=new T.WebGLRenderTarget(n,n,{samples:4,colorSpace:T.SRGBColorSpace});this.r.setRenderTarget(rt);this.r.setClearColor(0,0);this.r.clear();this.r.render(s,c);const b=new Uint8Array(n*n*4);this.r.readRenderTargetPixels(rt,0,0,n,n,b);this.r.setRenderTarget(null);rt.dispose();s.traverse(o=>o.geometry?.dispose());
  const v=document.createElement('canvas');v.width=v.height=n;const x=v.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)im.data.set(b.subarray((n-1-j)*n*4,(n-j)*n*4),j*n*4);x.putImageData(im,0,0);return v.toDataURL()}
 posa(b,ang,vis,asseLato=.92,f=this.golf,manc=this.manc){const g=f.g,sin=manc&&asseLato;g.visible=vis;if(!vis)return;if(sin)asseLato=-asseLato;g.scale.z=sin?-1:1;const sx=-Math.cos(ang),sy=Math.sin(ang),x=b.x+sx*asseLato,y=b.y+sy*asseLato;g.position.copy(V(x,y,this.c.alt(x,y)));g.rotation.y=-ang+(sin?Math.PI:0)}
 disegna(dt){this.t+=dt;if(this.p2){const r=Math.max(.045,this.p2.distanceTo(this.cam.position)*.0052);this.palla2.scale.setScalar(r);this.palla2.position.copy(this.p2);this.palla2.position.y+=r*.95}if(this.uT)this.uT.value=this.t;
  if(this.c){const a=this.band.geometry.attributes.position,p=this.bp;for(let i=0;i<a.count;i++){const x=p[i*3];a.array[i*3+2]=Math.sin(x*7-this.t*6)*.09*x/.8}a.needsUpdate=true;
   const d=this.asta.position.distanceTo(this.eye);this.asta.scale.setScalar(cl(d/42,1,5));
   for(const G of this.bonus){const u=G.userData;u.box.rotation.y+=dt*1.8;u.box.position.y=u.h+Math.sin(this.t*2.4)*.15*u.b.r/4}
   if(this.fr.visible){const D=new T.Object3D,P=this.fr.userData;P.forEach((q,i)=>{const f=(this.t*(.25+q[4]*14)+i*.37)%1,n=q[4]||1,o=(f-.5)*.9;D.position.copy(V(q[0]+q[2]/n*o,q[1]+q[3]/n*o,0));D.position.y=this.c.alt(q[0]+q[2]/n*o,q[1]+q[3]/n*o)+.03;D.rotation.y=-Math.atan2(q[2],q[3]);D.scale.setScalar(Math.sin(f*Math.PI)*(.7+Math.min(q[4]*12,.6))*Math.max(1,D.position.distanceTo(this.eye)*.075));D.updateMatrix();this.fr.setMatrixAt(i,D.matrix)});this.fr.instanceMatrix.needsUpdate=true}
   const h=this.c.alt(this.eye.x,-this.eye.z)+.35;if(this.eye.y<h)this.eye.y=h}
  this.cam.position.copy(this.eye);this.cam.up.copy(this.up);this.cam.lookAt(this.look);this.dome.position.x=this.eye.x;this.dome.position.z=this.eye.z;this.r.render(this.s,this.cam)}
}

// Figura in vinile: testone squadrato, occhi neri a bottone, niente bocca, corpo piccolo.
// Guarda +x e gioca verso -z (la direzione di tiro).
const vin=c=>new T.MeshPhongMaterial({color:c,specular:'#555',shininess:46});
function dado(a,b,c,n=3.6){const g=new T.SphereGeometry(1,40,28),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n)**(-1/n),X=x*k,Y=y*k,Z=z*k,f=(v,s)=>Math.sign(v)*Math.abs(v)**(n-1)/s,u=new T.Vector3(f(X,a),f(Y,b),f(Z,c)).normalize();p.setXYZ(i,X*a,Y*b,Z*c);q.setXYZ(i,u.x,u.y,u.z)}return g}
// vinile che esiste solo dove la condizione (sulle coordinate locali p) è vera: tagli netti per capelli e cappelli
const parte=(c,cond)=>{const m=new T.MeshPhongMaterial({color:c,specular:'#444',shininess:38,side:T.DoubleSide});m.customProgramCacheKey=()=>cond;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nvec3 p=vQ;if(!(${cond}))discard;`)};return m};
export const LOOK={
 tu:{pelle:'#ffd0a6',capelli:'#4a2414',maglia:'#ff2e74',riga:'#ffd21f',pant:'#2b1150',cap:'#ffffff',vis:'#ff2e74'},
 pino:{pelle:'#f6bd92',capelli:'#e2a13a',maglia:'#3aa0ff',riga:'#ffffff',pant:'#f4ead2',cap:'#ffd21f',vis:'#ffd21f',lenti:0,baffi:0},
 gina:{pelle:'#c98a5e',capelli:'#2a1410',maglia:'#8f3df0',riga:'#ffd21f',pant:'#ffffff',cap:'#ff2e74',vis:'#ff2e74',visiera:1,coda:1},
 ricciolo:{pelle:'#ffd3b5',capelli:'#3a1d12',maglia:'#1fb6c9',riga:'#ffffff',pant:'#ffffff',ricci:1},
 metronomo:{pelle:'#f3bd93',capelli:'#2b1a14',maglia:'#ffffff',riga:'#1f6fd6',pant:'#1d3f8f',cap:'#1d3f8f',vis:'#1d3f8f',barba:'#4a2e22'},
 grinta:{pelle:'#ffb999',capelli:'#f0c552',maglia:'#ff8a1f',riga:'#ffffff',pant:'scacchi',lungo:1,barba:'#e0b04a',baffi:1},
 professore:{pelle:'#f7c39c',capelli:'#6b4226',maglia:'#3b3f8f',riga:'#9ff04a',pant:'#dfe3ea',cap:'#f4f4f4',vis:'#f4f4f4',coppola:1,lenti:1},
 mancino:{pelle:'#ffd0ac',capelli:'#33211a',maglia:'#15151c',riga:'#e9e9ef',pant:'#7a7f8c',sole:1},
 regina:{pelle:'#ffdcc2',capelli:'#f2d27a',maglia:'#a02cf0',riga:'#ffd21f',pant:'#ffffff',cap:'#ffffff',vis:'#ffffff',visiera:1,coda:1,corona:1},
 domenica:{pelle:'#a9704a',capelli:'#17100d',maglia:'#e01224',riga:'#17100d',pant:'#17141c',cap:'#17141c',vis:'#17141c'},
 mago:{pelle:'#e3a678',capelli:'#120c12',maglia:'#152a63',riga:'#ffffff',pant:'#26262f',ciuffo:1,stella:1},
 imperatore:{pelle:'#ffd2ae',capelli:'#f6dc8c',maglia:'#ffc21a',riga:'#ffffff',pant:'#7a1022',alloro:1},
 commenda:{pelle:'#ffc9a3',capelli:'#d9d9e2',maglia:'#123c2e',riga:'#d6b04a',pant:'#4b2a3f',cap:'#123c2e',vis:'#123c2e',coppola:1,lenti:1,baffi:1}};
let scacchi;const tartan=()=>scacchi??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');['#ff2e74','#ffd21f','#23c4e8','#8f3df0'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(i%2*32,(i>>1)*32,32,32)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);return new T.MeshPhongMaterial({map:t,specular:'#555',shininess:40})})();
export function golfista(L0){const L=L0.pant==='scacchi'?{...L0,pant:tartan()}:L0,g=new T.Group,M=(geo,c,x,y,z,p=g)=>{const m=new T.Mesh(geo,c.isMaterial?c:vin(c));m.position.set(x,y,z);p.add(m);return m},S=(r,c,x,y,z,sx=1,sy=1,sz=1,p=g)=>{const m=M(new T.SphereGeometry(r,24,16),c,x,y,z,p);m.scale.set(sx,sy,sz);return m},K=(a,b,h,c,x,y,z,p=g)=>M(new T.CylinderGeometry(a,b,h,20),c,x,y,z,p);
 for(const z of[-.125,.125]){K(.095,.085,.24,L.pant,0,.2,z);M(dado(.15,.075,.1,3),'#ffffff',.045,.075,z)}
 M(dado(.17,.12,.22,3),L.pant,0,.34,0);const busto=new T.Group;busto.position.set(0,.36,0);busto.rotation.z=-.1;g.add(busto);
 M(dado(.185,.2,.235,2.8),L.maglia,0,.2,0,busto);M(dado(.189,.035,.239,2.8),L.riga,0,.17,0,busto);
 const testa=new T.Group;testa.position.set(.03,.76,0);busto.add(testa);
 const A=.36,B=.385,D=.46;M(dado(A,B,D),L.pelle,0,0,0,testa); // il testone
 const nero=new T.MeshPhongMaterial({color:'#0b0710',specular:'#fff',shininess:120});
 for(const z of[-.215,.215]){const o=S(.092,nero,A-.012,-.045,z,.34,1,1,testa);const l=S(.02,new T.MeshBasicMaterial({color:'#fff'}),A+.018,-.012,z+.03,.5,1,1,testa);
  if(L.lenti){const a=new T.Mesh(new T.TorusGeometry(.125,.014,8,28),vin('#d6b04a'));a.rotation.y=Math.PI/2;a.position.set(A+.02,-.045,z);testa.add(a)}}
 if(L.lenti)K(.012,.012,.18,'#d6b04a',A+.022,-.03,0,testa).rotation.x=Math.PI/2;
 M(new T.ConeGeometry(.04,.055,3),L.pelle,A+.012,-.135,0,testa).rotation.set(0,Math.PI/2,0); // nasino
 if(L.baffi)for(const z of[-1,1]){const b=M(new T.CapsuleGeometry(.034,.12,4,10),L.capelli,A+.015,-.2,z*.085,testa);b.rotation.x=Math.PI/2+z*.28}
 for(const z of[-1,1])S(.075,L.pelle,-.02,-.06,z*(D-.005),1,1.1,.5,testa);
 // capelli a caschetto: dietro e ai lati, con la basetta davanti all'orecchio
 M(dado(A+.035,B+.03,D+.035),parte(L.capelli,'p.x<-.1?p.y>-.3:p.x<.13?p.y>.05:p.y>.2'),0,.01,0,testa);
 if(L.coda){S(.06,L.cap,-A-.06,.1,0,1,1,1,testa);const c=M(dado(.11,.24,.13,2.6),L.capelli,-A-.16,-.1,0,testa);c.rotation.z=-.35}
 const cs=.075,cm=k=>parte(L.cap,k);
 if(L.coppola){const c=M(dado(A+.12,.15,D+.09,2.8),L.cap,.03,B-.02,0,testa);c.rotation.z=-.07;S(.035,L.cap,.03,B+.14,0,1,.6,1,testa)}
 else if(L.visiera)M(dado(A+cs,B+.03,D+cs),cm('p.y>.13&&p.y<.27'),0,.02,0,testa);
 else if(L.cap){M(dado(A+cs,B+cs,D+cs),cm('p.y>.14'),0,.01,0,testa);S(.045,L.vis,0,B+cs+.015,0,1,.7,1,testa)}
 if(L.cap&&!L.coppola){const v=M(new T.CylinderGeometry(D*.86,D*.86,.035,36,1,false,0,Math.PI),L.vis,A+.02,.15,0,testa);v.scale.x=.62;v.rotation.z=-.1}
 if(L.barba)M(dado(A+.02,B+.02,D+.02),parte(L.barba,'p.x>-.12&&p.y<-.2'),0,0,0,testa);
 if(L.ricci){const q=rng(9);for(let i=0;i<70;i++){const a=q()*6.283,h=.02+q()*.42,k=Math.min(1,1.25-h),x=Math.cos(a)*(A+.03)*k,z=Math.sin(a)*(D+.02)*k;if(x>.12&&h<.27)continue;S(.095+q()*.04,L.capelli,x,h+.02,z,1,1,1,testa)}}
 if(L.lungo){M(dado(.13,.33,D*.86,2.6),L.capelli,-A-.02,-.2,0,testa);M(dado(A+.05,.13,D+.05,2.8),L.capelli,-.02,B-.04,0,testa)}
 if(L.ciuffo){const c=M(dado(.3,.12,D*.82,2.4),L.capelli,.1,B+.02,.03,testa);c.rotation.z=.12;c.rotation.x=.08}
 if(L.sole){for(const z of[-.215,.215])M(dado(.03,.1,.17,3),nero,A+.045,-.03,z,testa);M(dado(.02,.018,.1),nero,A+.045,.02,0,testa)}
 if(L.corona){const o=new T.MeshPhongMaterial({color:'#ffc400',specular:'#fff',shininess:90});M(new T.CylinderGeometry(.2,.17,.09,20,1,true),(o.side=T.DoubleSide,o),0,B+.09,0,testa);for(let i=0;i<7;i++){const a=i/7*6.283;M(new T.ConeGeometry(.05,.13,8),o,Math.cos(a)*.185,B+.18,Math.sin(a)*.185,testa)}}
 if(L.alloro)for(const z of[-1,1])for(let i=0;i<7;i++){const a=i/6*2.1+.35,f=M(dado(.028,.05,.085,2.2),new T.MeshPhongMaterial({color:'#ffb800',specular:'#fff',shininess:90}),Math.cos(a)*(A+.06),.2+i%2*.05,z*Math.sin(a)*(D+.05),testa);f.rotation.y=z*(a+.5);f.rotation.x=.4}
 if(L.stella){const s=new T.Shape;for(let i=0;i<10;i++){const a=i/10*6.283+Math.PI/2,k=i%2?.03:.07;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}const m=M(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#ffd21f',side:T.DoubleSide}),.2,.28,.0,busto);m.rotation.y=Math.PI/2}
 const spalle=new T.Group;spalle.position.set(.08,.72,0);g.add(spalle);const piano=new T.Group;spalle.add(piano);const br=new T.Group;piano.add(br);
 for(const z of[-1,1]){const a=M(new T.CapsuleGeometry(.05,.2,4,12),L.pelle,.01,-.15,z*.1,br);a.rotation.x=z*.62;M(dado(.085,.095,.085,2.6),L.maglia,0,-.02,z*.19,br)}
 S(.07,'#fff',.01,-.29,0,1,1.05,1.1,br);const asta=K(.013,.013,.72,'#e8edf2',.01,-.62,0,br),legno=M(dado(.1,.055,.07,2.5),'#ffd21f',.05,-.99,-.02,br);
 piano.rotation.z=Math.atan2(.84,.68);
 return{g,legno,asta,testa,posa(k){br.rotation.x=k;busto.rotation.y=k*.2;testa.rotation.y=-k*.17}}}
