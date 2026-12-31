// Tutto ciò che si vede: campo, cielo, alberi, golfista, palla, traiettorie.
import*as T from'three';
import{rng}from'./fisica.js';
import{arreda,sacca}from'./dettagli.js';
import{superdado,testaMazza,astaMazza,motivo,stoffa}from'./mazze3d.js';
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,z,-y); // golf (x,y,quota) -> three
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// direzione da cui arriva il sole (coordinate three) e scostamento dell'ombra per metro di altezza (coordinate golf)
const SOLE=new T.Vector3(-70,64,40).normalize(),OX=-SOLE.x/SOLE.y,OY=SOLE.z/SOLE.y;
const lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o});

let pb;const pelleBalla=()=>pb??=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,128);for(let j=0;j<11;j++)for(let i=0;i<22;i++){const x=(i+(j%2)/2)*11.7,y=6+j*11.6;g.fillStyle='#d3dae2';g.beginPath();g.arc(x,y,3.7,0,7);g.fill();g.fillStyle='#eef2f6';g.beginPath();g.arc(x+.8,y+1,2.7,0,7);g.fill()}g.fillStyle='#ff2e74';g.fillRect(0,58,256,12);g.fillStyle='#2b1150';for(const x of[30,158]){g.beginPath();g.arc(x,30,10,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t})();

const tessuto=()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),R=rng(21);g.fillStyle='#7f7f7f';g.fillRect(0,0,n,n);g.lineCap='round';for(let i=0;i<9000;i++){const x=R()*n,y=R()*n,l=7+R()*13,a=-1.57+(R()-.5)*1.1,v=R(),k=v<.5?40+R()*50:165+R()*80;g.strokeStyle=`rgba(${k|0},${k|0},${k|0},.5)`;g.lineWidth=.8+R()*1.5;for(const ox of[0,x<24?n:x>n-24?-n:0])for(const oy of[0,y<24?n:y>n-24?-n:0]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5,y+oy+Math.sin(a)*l*.6,x+ox+Math.cos(a)*l*1.1,y+oy+Math.sin(a)*l);g.stroke();if(!ox&&!oy)break}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};

export class Scena{
 constructor(cv,graf=0){
  this.r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  this.s=new T.Scene;this.cam=new T.PerspectiveCamera(52,1,.05,2600);this.s.fog=new T.Fog('#b4dcf2',40,300);
  this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;this.liv=0;this.lento=0;this.nf=0;
  this.s.add(new T.HemisphereLight('#cfe6ff','#7fae52',1.2));
  const d=this.sole=new T.DirectionalLight('#ffe2a8',3.7);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0006;d.shadow.normalBias=.012;d.shadow.radius=3;this.s.add(d,d.target);this.fuoco=V(0,0,0);this.ampio=2.6;
  this.fronte=new T.DirectionalLight('#fff4e0',.35);this.fronte.position.set(20,25,90);this.s.add(this.fronte);this.ambiente();
  this.eye=V(0,-6,3);this.look=V(0,30,0);this.up=new T.Vector3(0,1,0);this.t=0;this.gruppo=null;
  this.palla=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:'#fff',roughness:.3,envMapIntensity:.7,map:pelleBalla()}));this.s.add(this.palla);this.palla2=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:'#fff',roughness:.3,envMapIntensity:.7,map:pelleBalla()}));this.s.add(this.palla2);
  this.ombra=new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#123018',transparent:true,opacity:.35,depthWrite:false}));this.s.add(this.ombra);this.piolo=new T.Mesh(new T.CylinderGeometry(.022,.007,.075,10).translate(0,.0375,0),lam('#ffd21f'));this.piolo.visible=false;this.s.add(this.piolo);
  const dot=(n,c,o=1)=>{const m=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,fog:false}),n);m.count=0;m.frustumCulled=false;this.s.add(m);return m};
  this.punti=dot(90,'#ffffff',.92);this.guida=dot(90,'#ffd21f');this.scia=dot(60,'#ffffff',.6);this.storia=[];
  this.sz=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:'#fff',flatShading:true}),130);this.sz.count=0;this.sz.frustumCulled=false;this.s.add(this.sz);this.gr=[];this.mx=this.mv=0;this.apri=0;
  this.anello=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ff2e74',transparent:true,opacity:.95,depthTest:false,fog:false}));this.anello.visible=false;this.anello.renderOrder=5;this.s.add(this.anello);
  this.segno=new T.Mesh(new T.ConeGeometry(.55,1.1,4).rotateX(Math.PI).translate(0,1,0),new T.MeshBasicMaterial({color:'#ff2e74',depthTest:false,fog:false}));this.segno.renderOrder=6;this.segno.visible=false;this.s.add(this.segno);
  this.grafica(graf);this.golf=golfista(LOOK.tu);this.s.add(this.golf.g);this.riv=null;this.cielo();this.dim()}
 dim(){const c=this.r.domElement,w=c.clientWidth||1,h=c.clientHeight||1;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.fov=w/h<.8?58:46;this.cam.updateProjectionMatrix()}
 // piccola stanza luminosa che si riflette su vinile e metalli
 ambiente(){const s=new T.Scene,c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),L=x.createLinearGradient(0,0,0,128);[[0,'#8fd3f2'],[.42,'#eaf8ff'],[.5,'#fff3d2'],[.52,'#7fb65a'],[1,'#3f7a34']].forEach(q=>L.addColorStop(...q));x.fillStyle=L;x.fillRect(0,0,256,128);x.fillStyle='#fff';x.fillRect(20,14,46,20);x.fillRect(150,8,60,14);x.fillStyle='#24472c';for(let i=0;i<256;i+=9)x.fillRect(i,58-(i*7%11),7,8+(i*7%11));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;s.background=t;const p=new T.PMREMGenerator(this.r);this.env=p.fromScene(s,.02).texture;p.dispose();t.dispose();this.s.environment=this.env;this.s.environmentIntensity=.45}
 cielo(){const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),L=g.createLinearGradient(0,0,0,512);
  [[0,'#1b9bd6'],[.45,'#58c4ea'],[.72,'#a9e4f3'],[.9,'#fdf0cf'],[1,'#fdf0cf']].forEach(q=>L.addColorStop(...q));g.fillStyle=L;g.fillRect(0,0,2048,512);const r=rng(12);
  // nuvole a cumulo: base in ombra, corpo bianco, cima illuminata
  const sb=(x,y,q,k,a)=>{const G=g.createRadialGradient(x-q*.25,y-q*.35,q*.1,x,y,q);G.addColorStop(0,k);G.addColorStop(.72,k);G.addColorStop(1,k+'00');g.globalAlpha=a;g.fillStyle=G;g.beginPath();g.arc(x,y,q,0,7);g.fill()};
  for(let i=0;i<15;i++){const x=60+i*134+r()*60,y=120+r()*200,s=(.55+r()*.75)*(1.25-y/700),P=Array.from({length:11},(_,j)=>{const u=j/10*2-1;return[x+u*92*s+r()*8,y-(1-u*u)*30*s*(.5+r()*.8),(17+(1-u*u)*22+r()*7)*s]});for(const[a,b,q]of P)sb(a,b+9*s,q,'#9cc7dc',.75);for(const[a,b,q]of P)sb(a,b,q,'#f4fbff',1);for(const[a,b,q]of P)sb(a-4*s,b-7*s,q*.62,'#ffffff',1)}
  g.globalAlpha=1;
  // Prealpi: alte verso nord (centro della tela), profilo a denti di sega come il Resegone; versanti in luce e in ombra, foschia in basso
  for(const[c1,c2,k,j,o]of[['#a4d2ea','#93c4e0',1.12,3,0],['#78b6d3','#69a8c7',.72,8,0],['#6cb58f','#5ba680',.34,21,6]]){let q=rng(j),p=0,Q=[];for(let x=0;x<=2048;x+=14){const n=Math.exp(-(((x-1024)/330)**2));p=p*.55+q()*.45;Q.push([x,478+o-k*(10+n*95*(.45+p)+(x%42<14?n*16:0))])}
   g.fillStyle=c1;g.beginPath();g.moveTo(0,512);Q.forEach(p=>g.lineTo(...p));g.lineTo(2048,512);g.fill();g.fillStyle=c2;for(let i=1;i+1<Q.length;i++)if(Q[i][1]<Q[i-1][1]||Q[i][1]<Q[i+1][1]){const[x,y]=Q[i],h=(512-y)*.62;g.beginPath();g.moveTo(x,y);g.lineTo(x+15,Q[i+1][1]+2);g.lineTo(x+18,y+h);g.lineTo(x+4,y+h*.55);g.fill()}
   if(k>1)for(let i=1;i+1<Q.length;i++)if(Q[i][1]<372){const[x,y]=Q[i];g.fillStyle='#ffffffd8';g.beginPath();g.moveTo(x,y);g.lineTo(x+9,y+13);g.lineTo(x+3,y+9);g.lineTo(x-2,y+16);g.lineTo(x-9,y+11);g.fill()}
   const N=g.createLinearGradient(0,430,0,512);N.addColorStop(0,'#fdf0cf00');N.addColorStop(1,'#e8f3dcaa');g.fillStyle=N;g.fillRect(0,430,2048,82)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;
  this.dome=new T.Mesh(new T.CylinderGeometry(1900,1900,1300,48,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false}));this.dome.position.y=600;this.dome.renderOrder=-5;this.s.add(this.dome);this.s.background=C('#b4dcf2')}
 // ombre degli alberi disegnate una volta sola su una tela grande quanto la buca
 ombreAlberi(c){const k=Math.min(2,2048/Math.max(c.W,c.H)),v=document.createElement('canvas');v.width=Math.ceil(c.W*k);v.height=Math.ceil(c.H*k);const g=v.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,v.width,v.height);
  const R=rng(9),mac=Array.from({length:4},()=>{const b=document.createElement('canvas');b.width=b.height=96;const x=b.getContext('2d');for(let i=0;i<16;i++){const a=i/16*6.283,d=i<11?25+R()*7:R()*12,q=14+R()*7,G=x.createRadialGradient(48+Math.cos(a)*d,48+Math.sin(a)*d,q*.45,48+Math.cos(a)*d,48+Math.sin(a)*d,q);G.addColorStop(0,'#fff');G.addColorStop(1,'#fff0');x.fillStyle=G;x.fillRect(0,0,96,96)}x.fillStyle='#fff';x.beginPath();x.arc(48,48,26,0,7);x.fill();return b});
  const an=Math.atan2(-OY,OX),X=x=>(x-c.x0)*k,Y=y=>(c.y0+c.H-y)*k,al=Math.hypot(OX,OY);
  c.alberi.forEach((t,i)=>{const px=X(t.x),py=Y(t.y);g.save();g.translate(px,py);g.rotate(an);g.globalAlpha=.9;g.fillStyle='#fff';g.fillRect(0,-t.h*.028*k,t.h*.4*al*k,t.h*.056*k);
   const L=t.t?t.h*.98:t.h*.68,l0=t.h*(t.t?.1:.24)*al,l1=l0+L*al,rr=t.r*(t.t?1.05:1.22);if(t.t){g.beginPath();g.moveTo(l0*k,-rr*k);g.quadraticCurveTo(l1*.75*k,-rr*.9*k,l1*k,0);g.quadraticCurveTo(l1*.75*k,rr*.9*k,l0*k,rr*k);g.fill()}else g.drawImage(mac[i%4],l0*k,-rr*k,(l1-l0)*k,rr*2*k);g.restore()});
  const t=new T.CanvasTexture(v);t.anisotropy=4;return t}
 carica(c,bonus){
  if(this.gruppo){this.s.remove(this.gruppo);this.gruppo.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose?.()});this.tex?.forEach(t=>t.dispose())}
  const g=this.gruppo=new T.Group;this.c=c;this.s.add(g);
  this.dome.rotation.y=(c.h.nord)*Math.PI/180+Math.PI; // il centro della tela guarda il nord vero
  const mk=(a,b,d)=>{const n=c.nx*c.ny,o=new Uint8Array(n*4);for(let i=0;i<n;i++){o[i*4]=a[i];o[i*4+1]=b[i];o[i*4+2]=d[i];o[i*4+3]=255}const t=new T.DataTexture(o,c.nx,c.ny);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
  const q=c.cov,m1=mk(q.fairway,q.green,q.bunker),m2=mk(q.water,q.tee,q.path);const m3=this.ombreAlberi(c);this.tex=[m1,m2,m3];
  // le maglie coincidono con quelle della fisica (così la palla appoggia davvero) e si allargano solo oltre il bordo
  const B=240,assi=(o,n,L)=>{const q=[];for(let v=o-B;v<o;v+=12)q.push(v);for(let i=0;i<n;i++)q.push(o+i*c.P);for(let v=o+(n-1)*c.P+12;v<=o+L+B;v+=12)q.push(v);return q},xs=assi(c.x0,c.gx,c.W),ys=assi(c.y0,c.gy,c.H),nx=xs.length-1,ny=ys.length-1,pos=new Float32Array((nx+1)*(ny+1)*3),ix=[];
  for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k+=3){const x=xs[i],y=ys[j];pos[k]=x;pos[k+1]=c.alt(x,y);pos[k+2]=-y;if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,a+1,b+1,b)}}
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
  this.uT=this.uT||{value:0};const M=lam('#fff');M.onBeforeCompile=s=>{Object.assign(s.uniforms,{m1:{value:m1},m2:{value:m2},m3:{value:m3},tx:{value:this.tx??=tessuto()},pin:{value:new T.Vector2(c.asta.x,c.asta.y)},o:{value:new T.Vector4(c.x0,c.y0,c.W,c.H)},uT:this.uT,...Object.fromEntries(Object.entries({cR:'#55b342',cR2:'#409a38',cF:'#8fdc46',cF2:'#6fc235',cG:'#b4e660',cG2:'#97d249',cS:'#ffe9b4',cS2:'#dba957',cW:'#0f8fc9',cW2:'#7fe3f2',cT:'#6acb41',cP:'#e6d3ae'}).map(([k,v])=>[k,{value:C(v)}]))});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec2(position.x,-position.z);');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vG;uniform sampler2D m1,m2,m3,tx;uniform vec2 pin;uniform vec4 o;uniform float uT;uniform vec3 cR,cR2,cF,cF2,cG,cG2,cS,cS2,cW,cW2,cT,cP;
float e(float v){float w=max(fwidth(v),.02);return smoothstep(.5-w,.5+w,v);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.2)),dot(i+vec2(1,0),vec2(12.99,78.2)),dot(i+vec2(0,1),vec2(12.99,78.2)),dot(i+1.,vec2(12.99,78.2))))*4375.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`)
   .replace('#include <map_fragment>',`if(distance(vG,pin)<.1)discard;vec2 uv=(vG-o.xy)/o.zw;vec3 a=vec3(0),b=vec3(0);if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){a=texture2D(m1,uv).rgb;b=texture2D(m2,uv).rgb;}
float dist=length(vViewPosition),far=smoothstep(260.,50.,dist),vic=smoothstep(34.,5.,dist);float sh=0.;if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.)sh=texture2D(m3,uv).r;
// fili d'erba: rumore allungato, visibile solo da vicino
float fA=texture2D(tx,vG*.62).r-.5,fB=texture2D(tx,vG.yx*.17+.3).r-.5,fC=texture2D(tx,vG*2.1).r-.5,vic2=smoothstep(90.,14.,dist);float filo=(fA*1.25+fB*.7)*1.5,corto=(fC*1.3+fA*.5);float mac=n2(vG*.16)*.6+n2(vG*.47)*.4;
vec3 k=mix(cR2,cR,smoothstep(.3,.7,mac));k*=1.+far*(n2(vG*2.6)-.5)*.26+vic2*filo*.62;
float bor=smoothstep(.06,.42,a.r);k=mix(k,mix(cR,cF2,.55)*(1.+vic2*filo*.42),bor*.75); // semirough intorno al fairway
float st=smoothstep(.42,.58,abs(fract(vG.y/18.)*2.-1.)),su2=smoothstep(.42,.58,abs(fract(vG.x/18.)*2.-1.));
k=mix(k,mix(cF,cF2,abs(st-su2)*.8+.1)*(1.+far*(n2(vG*4.)-.5)*.07+vic2*filo*.3),e(a.r));
k=mix(k,cT*(.93+.13*smoothstep(.4,.6,abs(fract(vG.x/2.4)*2.-1.)))*(1.+vic2*corto*.42),e(b.g));
k=mix(k,cP*(.94+.12*n2(vG*7.)),e(b.b));
k*=1.-.16*smoothstep(.12,.45,a.g)*(1.-e(a.g)); // collare del green
k=mix(k,mix(cG,cG2,smoothstep(.4,.6,abs(fract((vG.x+vG.y)/3.4)*2.-1.)))*(1.+vic*corto*.36+vic2*fB*.12)*(.97+.06*n2(vG*.7)),e(a.g));
float verso=smoothstep(.4,.6,abs(fract((vG.x+vG.y)/3.4)*2.-1.))*2.-1.,vig=smoothstep(11.,4.5,dist);k*=1.+e(a.g)*(-.09*verso*dot(normalize(vec2(cameraPosition.x,-cameraPosition.z)-vG),vec2(.707,-.707))-.24*vig);
k=mix(k,dot(k,vec3(.3,.59,.11))*vec3(.84,1.,.96),smoothstep(12.,70.,dist)*.3*smoothstep(.75,.4,dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0,1,0,0)).xyz)))); // lontano il prato perde colore
float lab=smoothstep(.2,.5,a.b)*(1.-smoothstep(.5,.62,a.b));k=mix(k,cR2*.62,lab*.8); // labbro del bunker
float ras=sin((vG.x*.8+vG.y*.6+n2(vG*.6)*2.2)*13.);k=mix(k,mix(cS2,cS,smoothstep(.52,.98,a.b))*(1.+far*(n2(vG*9.)-.5)*.1+smoothstep(26.,6.,dist)*(ras*.055+fC*.16)),e(a.b));
k*=mix(vec3(1),vec3(.42,.55,.66),sh*.92);
// acqua: fondo scuro, riva chiara, cielo riflesso a sguardo radente e scintille di sole
float acq=e(b.r)*(1.-e(b.b));if(acq>0.){vec2 q=vG*.55;float w1=n2(q+uT*.4),w2=n2(q*1.9-uT*.55),w3=n2(vG*3.1+vec2(uT*.9,-uT*.6));float gz=1.-abs(normalize(vViewPosition).z*0.+dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0,1,0,0)).xyz)));
vec3 wc=mix(cW*.82,cW,w1);wc=mix(wc,vec3(.42,.78,.93),pow(gz,3.)*(.55+.35*w2));wc=mix(wc,cW2,smoothstep(1.22,1.34,w1+w2)*.5*far);wc+=smoothstep(.86,.97,w3*.55+w2*.5)*far*.55;wc=mix(cW2*1.02,wc,smoothstep(.5,.95,b.r));wc*=mix(vec3(1),vec3(.62,.72,.78),sh);k=mix(k,wc,acq);}
diffuseColor.rgb=k;`)};
  // erba del green: strati sottili sopra le stesse maglie del terreno, forati a forma di fili
  const LS=9,G2=lam('#fff');G2.onBeforeCompile=s=>{M.onBeforeCompile(s);s.uniforms.uS=this.uS??={value:LS};s.vertexShader=s.vertexShader.replace('varying vec2 vG;','varying vec2 vG;varying float vL;uniform float uS;').replace('vG=vec2(position.x,-position.z);','vG=vec2(position.x,-position.z);vL=(float(gl_InstanceID)+.6)/uS;transformed.y+=vL*.017;');
   s.fragmentShader=s.fragmentShader.replace('varying vec2 vG;','varying vec2 vG;varying float vL;').replace('diffuseColor.rgb=k;',`if(vig<=0.||a.g<.5||distance(vG,pin)<.118)discard;
vec2 q=(vG+verso*vec2(.707,-.707)*vL*vL*.014+vec2(sin(uT*1.7+vG.x*1.3+vG.y),0.)*vL*vL*.0018)*82.,id=floor(q);vec2 hh=fract(sin(vec2(dot(id,vec2(12.99,78.23)),dot(id,vec2(39.35,11.14))))*vec2(4375.5,2718.3));
float alto=(.45+.55*hh.x)*vig;if(vL>alto||length(fract(q)-.5-(hh-.5)*.35)>.56*(1.-vL/alto)+.08)discard;
diffuseColor.rgb=k*1.3*(.66+.62*vL)*(.86+.28*hh.y)*mix(vec3(1),vec3(1.08,1.02,.8),step(.86,hh.y));`)};
  {const ix=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=xs[i],y=ys[j],w=xs[i+1]-x,h=ys[j+1]-y;if(Math.hypot(x-c.asta.x,y-c.asta.y)>45)continue;let si=0;for(let u=0;u<=4&&!si;u++)for(let v=0;v<=4;v++)if(c.at('green',x+w*u/4,y+h*v/4)>.3){si=1;break}if(si){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,a+1,b+1,b)}}
   const e=new T.BufferGeometry;e.setAttribute('position',geo.attributes.position);e.setAttribute('normal',geo.attributes.normal);e.setIndex(ix);const m=this.guscio=new T.InstancedMesh(e,G2,LS),I=new T.Matrix4;for(let i=0;i<LS;i++)m.setMatrixAt(i,I);m.frustumCulled=false;m.receiveShadow=true;m.count=this.liv?5:LS;(this.uS??={value:LS}).value=m.count;g.add(m)}
  const suolo=new T.Mesh(geo,M);suolo.receiveShadow=true;g.add(suolo);this.prato(g);
  this.alberi(g,c);
  const A=c.asta,z=c.alt(A.x,A.y),f=this.asta=new T.Group;const pole=new T.Mesh(new T.CylinderGeometry(.022,.022,2.3,8).translate(0,1.15,0),lam('#fff'));pole.castShadow=true;
  this.band=new T.Mesh(new T.PlaneGeometry(.8,.5,8,1).translate(.4,2.02,0),new T.MeshBasicMaterial({color:'#ff2e74',side:T.DoubleSide,fog:false}));this.bp=this.band.geometry.attributes.position.array.slice();
  this.band.castShadow=true;f.add(pole,this.band);f.position.copy(V(A.x,A.y,z));g.add(f);
  const cup=new T.Group,muro=new T.Mesh(new T.CylinderGeometry(.103,.1,.2,36,1,true).translate(0,-.112,0),new T.MeshLambertMaterial({color:'#ffffff',side:T.BackSide})),terra=new T.Mesh(new T.CylinderGeometry(.104,.104,.05,36,1,true).translate(0,-.02,0),new T.MeshBasicMaterial({color:'#5b4326',side:T.BackSide})),fondo=new T.Mesh(new T.CircleGeometry(.102,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#2a2036'})),orlo=new T.Mesh(new T.RingGeometry(.099,.112,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#f6ffe4'}));fondo.position.y=-.21;orlo.position.y=.006;cup.add(muro,terra,fondo,orlo);cup.position.copy(V(A.x,A.y,z));g.add(cup);
  this.anima=arreda(g,c,this.uT,this.chioma(false),m=>{m.onBeforeCompile=s=>{s.uniforms.uT=this.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*1.6+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4)*.07*position.y*position.y;')};return m});
  this.bonus=bonus.map(b=>this.premio(g,c,b));this.frecce(g,c)}
 // chioma: più palle di foglie fuse insieme, scure sotto e chiare in cima
 chioma(alta){const R=rng(alta?31:17),P=[],N=[],K=[],pz=(geo,x,y,z,sx,sy,sz)=>{if(geo.index)geo=geo.toNonIndexed();const q=geo.attributes.position,v=new T.Vector3;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const b=1+.17*Math.sin(v.x*7+x*9)*Math.sin(v.y*6+y*5)*Math.sin(v.z*7+z*7),X=v.x*sx*b+x,Y=v.y*sy*b+y,Z=v.z*sz*b+z,n=new T.Vector3(v.x/sx+X*.5,v.y/sy+Y*.4,v.z/sz+Z*.5).normalize();P.push(X,Y,Z);N.push(n.x,n.y,n.z);const h=cl((Y+1)/2,0,1),k=.5+.62*h**1.15;K.push(k,k*(.97+.05*h),k*.9)}};
  if(alta)for(let i=0;i<5;i++){const h=i/4,r=(1-h*.86)*.98;pz(new T.ConeGeometry(1,1,11,1),R()*.05,-.78+h*1.5,R()*.05,r,.72-h*.12,r)}
  else{const s=new T.IcosahedronGeometry(1,2);pz(s,0,-.05,0,.72,.66,.72);for(let i=0;i<6;i++){const a=i*1.047+R()*.5,d=.5+R()*.1;pz(new T.IcosahedronGeometry(1,1),Math.cos(a)*d,-.3+R()*.4,Math.sin(a)*d,.44+R()*.1,.4+R()*.08,.44+R()*.1)}pz(new T.IcosahedronGeometry(1,1),.12,.52,-.08,.5,.46,.5)}
  const g=new T.BufferGeometry;for(const[k,v]of[['position',P],['normal',N],['color',K]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));return g}
 alberi(g,c){const D=new T.Object3D,tronco=new T.InstancedMesh(new T.CylinderGeometry(.13,.27,1,7).translate(0,.5,0),lam('#7d5237'),c.alberi.length),tondi=c.alberi.filter(t=>!t.t),alti=c.alberi.filter(t=>t.t);
  const fo=()=>{const m=lam('#fff',{vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uT=this.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying vec3 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=position*5.+instanceMatrix[3].xyz;float vq=sin(uT*1.1+instanceMatrix[3].x*.3+instanceMatrix[3].z*.2)*.025*(position.y+1.);transformed.x+=vq;transformed.z+=vq*.6;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>','#include <color_fragment>\nfloat fg=sin(vF.x*2.3+sin(vF.y*3.1))*sin(vF.y*2.7+sin(vF.z*2.9))*sin(vF.z*2.1+sin(vF.x*3.3));diffuseColor.rgb*=1.+fg*.2*smoothstep(170.,20.,length(vViewPosition));')};return m};
  const mk=(L,alta,f)=>{const m=new T.InstancedMesh(this.chioma(alta),fo(),Math.max(1,L.length));m.count=L.length;m.frustumCulled=false;L.forEach((t,i)=>{const z=c.alt(t.x,t.y);f(t,z);D.rotation.set(0,t.x*7%6,0);D.updateMatrix();m.setMatrixAt(i,D.matrix);const p=alta?['#3f9f5c','#2f8a55','#62ad3a']:['#3aa648','#46b84c','#6cc441','#2f9350','#95cc33','#58b53f'];m.setColorAt(i,C(p[t.c*p.length|0]).multiplyScalar(.92+(t.x*13%1+1)%1*.16))});g.add(m)};
  mk(tondi,false,(t,z)=>{D.position.copy(V(t.x,t.y,z+t.h*.62));D.scale.set(t.r*1.05,t.h*.4,t.r*1.05)});mk(alti,true,(t,z)=>{D.position.copy(V(t.x,t.y,z+t.h*.55));D.scale.set(t.r*1.08,t.h*.47,t.r*1.08)});
  c.alberi.forEach((t,i)=>{D.position.copy(V(t.x,t.y,c.alt(t.x,t.y)-.1));D.rotation.set(0,i,0);D.scale.set(t.h*.13,t.h*.45,t.h*.13);D.updateMatrix();tronco.setMatrixAt(i,D.matrix)});tronco.frustumCulled=false;g.add(tronco)}
 // ciuffi d'erba e margherite nel rough, solo intorno a dove si gioca
 prato(g){const P=[],N=[],K=[],R=rng(6);for(let i=0;i<7;i++){const a=R()*6.28,d=R()*.09,x=Math.cos(a)*d,z=Math.sin(a)*d,w=.013,h=.6+R()*.4,b=R()*6.28,l=.12+R()*.14,dx=Math.cos(b)*w,dz=Math.sin(b)*w;P.push(x-dx,0,z-dz,x+dx,0,z+dz,x+Math.cos(a)*l*h,h,z+Math.sin(a)*l*h);for(let j=0;j<3;j++){N.push(0,1,0);const k=j<2?.62:1.22;K.push(k,k,k*.85)}}
  const e=new T.BufferGeometry;for(const[k,v]of[['position',P],['normal',N],['color',K]])e.setAttribute(k,new T.Float32BufferAttribute(v,3));const m=lam('#fff',{vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=this.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*2.+instanceMatrix[3].x*.9+instanceMatrix[3].z*.5)*.09*position.y*position.y;')};
  this.erba=new T.InstancedMesh(e,m,2600);this.erba.count=0;this.erba.frustumCulled=false;this.erba.receiveShadow=true;const f=new T.CircleGeometry(.03,7).rotateX(-Math.PI/2).translate(0,.13,0);this.fiori=new T.InstancedMesh(f,lam('#fff',{side:T.DoubleSide}),160);this.fiori.count=0;this.fiori.frustumCulled=false;g.add(this.erba,this.fiori);this.er=null}
 semina(x0,y0){if(this.er&&Math.hypot(this.er[0]-x0,this.er[1]-y0)<3||this.liv>1)return;this.er=[x0,y0];const c=this.c,D=new T.Object3D,R=rng(77);let n=0,f=0;for(let i=0;i<5200&&n<2600;i++){const a=R()*6.283,d=.45+27*Math.sqrt(R()),x=x0+Math.cos(a)*d,y=y0+Math.sin(a)*d,s=c.sup(x,y),q=R(),u=R();if(s!=='rough'&&s!=='forest')continue;const h=(.1+q*.13)*(s==='forest'?1.5:1)*Math.min(1,(28-d)/8);D.position.copy(V(x,y,c.alt(x,y)-.01));D.rotation.y=q*40;D.scale.set(.9+u*.7,h,.9+u*.7);D.updateMatrix();this.erba.setMatrixAt(n,D.matrix);this.erba.setColorAt(n++,C(u<.3?'#5fbb3f':u<.7?'#49a53a':'#3b9434'));if(u>.965&&f<160){D.scale.setScalar(1+q*.5);D.updateMatrix();this.fiori.setMatrixAt(f,D.matrix);this.fiori.setColorAt(f++,C(q<.5?'#ffffff':q<.8?'#ffd84a':'#ff8fb5'))}}
  this.erba.count=n;this.fiori.count=f;for(const m of[this.erba,this.fiori]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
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
 colora(b){const m=this.palla.material,t=b.mot?motivo(b.mot,b.col,b.col2,6,3):pelleBalla();if(m.map!==t)m.map=t;m.color.set(b.mot?'#fff':b.col);this.scia.material.color.set(b.scia||b.col)}
 // ultimo istante del putt: la palla scende nella buca
 cade(u){this.pq=null;const a=this.c.asta,r=.05,z=this.c.alt(a.x,a.y),t=u*.5,h=Math.max(-.16,r*1.04-4.9*t*t*1.4),q=V(a.x,a.y,z+h);this.palla.scale.setScalar(r);const e=.16+u*.5;this.palla.position.x+=(q.x-this.palla.position.x)*e;this.palla.position.z+=(q.z-this.palla.position.z)*e;this.palla.position.y=q.y+(h<=-.16?Math.abs(Math.sin(u*14))*.03*(1-u):0);this.ombra.scale.setScalar(.001);this.palla.visible=true}
 // bandierina disegnata a terra, per ritrovare la buca nella vista dall'alto
 bandierina(ang,k=1){if(!this.sg){const F=(p,c,h,o)=>{const s=new T.Shape;p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0],q[1]));const m=new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.renderOrder=o;m.position.y=h;return m},D=(r,c,o)=>{const m=new T.Mesh(new T.CircleGeometry(r,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.renderOrder=o;return m};
   this.sg=new T.Group;this.sg.add(D(.95,'#ffffff',20),D(.6,'#2b1150',21),F([[-.42,0],[.42,0],[.42,7.3],[-.42,7.3]],'#2b1150',0,22),F([[-.1,6.9],[5.6,4.9],[-.1,2.7]].map(([x,y])=>[x*1.12-.3,(y-4.9)*1.35+4.9]),'#2b1150',0,22),F([[.3,6.6],[4.7,4.9],[.3,3.2]],'#ffd21f',0,23));this.s.add(this.sg)}
  this.sg.visible=ang!=null;if(ang==null)return;const a=this.c.asta;this.sg.position.copy(V(a.x,a.y,this.c.alt(a.x,a.y)+.1));this.sg.rotation.y=-ang;this.sg.scale.setScalar(k)}
 // la palla di chi non sta tirando; senza argomenti sparisce
 altra(x,y,col,tipo='moneta',r){this.p2=x==null?null:V(x,y,this.c.alt(x,y));const g=!!this.p2&&(!!r||this.c.sup(x,y)==='green');this.rs=r;this.palla2.visible=!!this.p2&&!g;if(this.p2)this.palla2.material.color.set(col);
  // sul green la palla si alza e al suo posto resta il segna pallina
  const id=tipo+col;if(g&&this.mid!==id){this.mid=id;if(this.mar)this.s.remove(this.mar);this.mar=marchino(tipo,col);this.s.add(this.mar)}if(this.mar)this.mar.visible=g}
 // pitchmark sul green: conca scura, terra smossa e un anello che li segnala
 pitch(L,anello){if(this.pg){this.s.remove(this.pg);this.pg.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}const G=this.pg=new T.Group;this.s.add(G);for(const q of L){if(q.ok)continue;const g=new T.Group,z=this.c.alt(q.x,q.y);g.position.copy(V(q.x,q.y,z+.019));const d=new T.Mesh(new T.CircleGeometry(.075,14).rotateX(-Math.PI/2),lam('#4d3a1f')),b=new T.Mesh(new T.TorusGeometry(.082,.017,6,16).rotateX(-Math.PI/2),lam('#8fbf45'));b.scale.set(1,.8,1.12);b.position.x=.008;g.add(d,b);for(let i=0;i<5;i++){const t=new T.Mesh(new T.IcosahedronGeometry(.013,0),lam('#6b4f2a'));t.position.set(Math.cos(i*1.9+q.x)*(.1+i*.012),.004,Math.sin(i*1.9+q.x)*(.1+i*.01));g.add(t)}
   if(anello){const a=new T.Mesh(new T.RingGeometry(.2,.235,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffd21f',transparent:true,opacity:.95,fog:false}));a.position.y=.012;a.userData.pulsa=1;g.add(a)}g.userData.q=q;G.add(g)}}
 // u da 0 a 1: la forchetta entra, fa leva e il segno si chiude
 forca(q,u){if(!this.fk){const m=new T.MeshStandardMaterial({color:'#e8edf2',metalness:.8,roughness:.25}),f=this.fk=new T.Group;for(const z of[-1,1]){const p=new T.Mesh(new T.CylinderGeometry(.008,.003,.14,8),m);p.position.set(0,.07,z*.024);f.add(p)}const c=new T.Mesh(superdado(.014,.075,.042,3),vin('#ff2e74'));c.position.y=.2;f.add(c);f.traverse(o=>o.castShadow=true);this.s.add(f)}
  this.fk.visible=u!=null;if(u==null)return;const e=cl(u/.22,0,1),l=u<.22?0:Math.sin((u-.22)*22)*.38*(1-u),z=this.c.alt(q.x,q.y);this.fk.position.copy(V(q.x-.07,q.y,z+.3*(1-e*e)-.03+cl((u-.85)/.15,0,1)*.5));this.fk.rotation.set(0,.5,-.45+l);for(const g of this.pg.children)if(g.userData.q===q)g.scale.setScalar(Math.max(.001,1-cl((u-.3)/.5,0,1)))}
 mettiPalla(x,y,z,volo){this.palla.visible=true;const p=V(x,y,z),h=this.c.alt(x,y);this.pq={p,om:1,max:volo===undefined?.075:.45};this.ombra.position.copy(V(x+(z-h)*.15,y,h+.03));const r=this.misura();
  // la palla gira su se stessa di quanto avanza, attorno all'asse perpendicolare al moto
  if(volo){const q=this.prec;if(q){const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz);if(l>1e-5&&l<3)this.palla.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(dz/l,0,-dx/l),Math.min(l/r,.9)))}this.prec=p;const u=this.storia[0];if(!u||Math.hypot(u[0]-x,u[1]-y)>(z-h>.2?.0:.16))this.storia.unshift([x,y,z+r]);this.storia.length=Math.min(60,this.storia.length)}else{this.storia=[];this.prec=null}
  const D=new T.Object3D,m=this.scia;m.count=this.storia.length;this.storia.forEach((q,i)=>{D.position.copy(V(...q));D.scale.setScalar(Math.max(.03,D.position.distanceTo(this.cam.position)*.0042)*(1-i/60)*(this.rotola?.38:1));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true}
 // da lontano la palla si ingrandisce per restare visibile; vicino a una figura no, altrimenti sembra gigante
 raggio(p,max){return cl(p.distanceTo(this.eye)*.0052,.05,this.up.y<.5?9:max)}
 misura(){const q=this.pq,r=this.raggio(q.p,q.max);this.palla.position.copy(q.p);this.palla.position.y+=r*1.04;this.palla.scale.setScalar(r);this.ombra.scale.setScalar(q.om?r*1.25:.001);return r}
 viaPalla(){this.pq=null;this.palla.scale.setScalar(.001);this.ombra.scale.setScalar(.001)}
 mira(x,y,z,r){this.segno.visible=this.anello.visible=x!=null;if(x!=null){const p=V(x,y,z+.15);this.anello.position.copy(p);this.anello.scale.setScalar(Math.max(r,p.distanceTo(this.cam.position)*.022));this.segno.position.copy(p);this.segno.scale.setScalar(Math.max(.5,p.distanceTo(this.cam.position)*.022)*(1+.12*Math.sin(this.t*6)));this.segno.rotation.y=this.t*2}}
 passa(v=1){if(!this.calmo)this.tr={e:this.eye.clone(),l:this.look.clone(),u:this.up.clone(),t:0,d:0,v}}
 // contraccolpo della camera, assorbito da una molla
 botta(a){if(!this.calmo)this.mv+=a}
 // granelli: zolle, sabbia, gocce, foglie, coriandoli
 schizzi(L,x,y,z,n,v,d=[0,0],r=.028){if(this.calmo||this.liv>1&&(n=n>>1)<1)return;for(let i=0;i<n;i++){if(this.gr.length>129)this.gr.shift();const a=Math.random()*6.283,q=Math.random();this.gr.push({p:V(x,y,z+.03),v:new T.Vector3(Math.cos(a)*v*.35*q+d[0]*v*.5,v*(.45+.55*Math.random()),-Math.sin(a)*v*.35*q-d[1]*v*.5),c:C(L[i%L.length]),r:r*(.6+.8*Math.random()),t:0,d:.55+.5*Math.random(),y:z})}}
 vivo(dt){const m=this.sz,D=this.dz??=new T.Object3D;this.gr=this.gr.filter(q=>(q.t+=dt)<q.d);this.gr.forEach((q,i)=>{q.v.y-=8.5*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<q.y){q.p.y=q.y;q.v.multiplyScalar(.4);q.v.y=0}D.position.copy(q.p);D.rotation.set(q.t*9+i,q.t*7,0);D.scale.setScalar(q.r*Math.max(1,q.p.distanceTo(this.eye)*.11)*(1-(q.t/q.d)**3));D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,q.c)});m.count=this.gr.length;if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  if(this.tr)this.tr.t+=dt;for(let i=0;i<4;i++){const h=dt/4;this.mv+=(-240*this.mx-17*this.mv)*h;this.mx+=this.mv*h}
  const f=this.cam.fov+(52+this.apri-this.cam.fov)*(1-Math.exp(-dt*5));if(Math.abs(f-this.cam.fov)>.004){this.cam.fov=f;this.cam.updateProjectionMatrix()}}
 // camera: eye/look in coordinate golf
 punta(e,l,k=1,up){const E=V(...e),L=V(...l),a=this.tr;
  // passaggio tra due turni: la camera sale, vola e arriva da dietro, senza attraversare chi gioca
  if(a){if(!a.d){a.d=cl(.55+a.e.distanceTo(E)*.0035,.55,1.25)*a.v;a.h=a.e.distanceTo(E)>14?cl(a.e.distanceTo(E)*.2,13,30):a.e.distanceTo(E)*.12}const u=cl(a.t/a.d,0,1),s=u*u*(3-2*u),w=1-s,U=up?V(...up).normalize():new T.Vector3(0,1,0),die=E.clone().sub(L).setY(0);if(die.lengthSq()>.01)die.normalize();
   const p1=a.e.clone().setY(a.e.y+a.h),p2=E.clone().addScaledVector(die,a.h*.5).setY(E.y+a.h*.45);this.eye.set(0,0,0).addScaledVector(a.e,w*w*w).addScaledVector(p1,3*w*w*s).addScaledVector(p2,3*w*s*s).addScaledVector(E,s*s*s);this.look.lerpVectors(a.l,L,s);this.up.lerpVectors(a.u,U,s).normalize();if(u>=1)this.tr=null;return}
this.eye.lerp(E,k);this.look.lerp(L,k);this.up.lerp(up?V(...up).normalize():new T.Vector3(0,1,0),k).normalize()}
 giocatore(k,manc){if(this.gk===k)return;this.gk=k;this.manc=manc;if(this.golf)this.s.remove(this.golf.g);this.figs??={};this.golf=this.figs[k]??=golfista(LOOK[k]);this.s.add(this.golf.g)}
 rifai(k,L){LOOK[k]=L;if(this.figs?.[k]){this.figs[k].g.traverse(o=>o.geometry?.dispose());if(this.gk===k){this.s.remove(this.golf.g);this.gk=null}delete this.figs[k]}}
 rivale(k){if(this.riv)this.s.remove(this.riv.g);this.riv=k?golfista(LOOK[k]):null;if(k)this.s.add(this.riv.g)}
 posaRiv(x,y,ang,vis){if(!this.riv)return;const g=this.riv.g;g.visible=vis;if(!vis)return;g.position.copy(V(x,y,this.c.alt(x,y)));this.riv.piedi.value=g.position.y;g.rotation.y=Math.PI/2-ang;this.riv.posa(Math.sin(this.t*1.3)*.07);this.riv.testa.rotation.y=Math.sin(this.t*.5)*.25}
 // ritratto della figura, per le scatole nei menu
 ritratto(k,base,n=260){const s=this.studio();const f=golfista(LOOK[k]);f.posa(-.1);f.g.rotation.y=-.42;s.add(f.g);if(base){const p=new T.Mesh(new T.CylinderGeometry(.42,.46,.07,40),vin(base));p.position.y=-.035;s.add(p)}const c=new T.PerspectiveCamera(24,1,.1,20);c.position.set(4.1,1.15,0);c.lookAt(0,.79,0);return this.foto(s,c,n)}
 studio(){const s=new T.Scene;s.environment=this.env;s.environmentIntensity=.6;s.add(new T.HemisphereLight('#fff','#c9b8e8',1.9));const d=new T.DirectionalLight('#fff6e6',2.6);d.position.set(3,4,2);s.add(d);return s}
 // teste di mazza viste da vicino, per il selettore e la sacca
 // foto degli oggetti per la raccolta: grip, shaft, palle, sacche e mazza montata
 fotoOgg(o,K,n=240){const s=this.studio(),c=new T.OrthographicCamera(-1,1,1,-1,.1,20);let w=.3;c.position.set(.6,.9,4);
  if(o.t==='palla'){const m=new T.Mesh(new T.SphereGeometry(.2,40,28),new T.MeshStandardMaterial({color:o.mot?'#fff':o.col,map:o.mot?motivo(o.mot,o.col,o.col2,6,3):pelleBalla(),roughness:.25,envMapIntensity:.9}));m.rotation.set(.3,.5,.15);s.add(m);w=.27}
  else if(o.t==='sacca'){const g=sacca(o);g.position.y=-.55;g.rotation.y=-.5;s.add(g);w=.8}
  else{const i=o.t==='grip'?0:4,k={...K,[o.t]:o},a=astaMazza(i,k,o.t==='kit'?1:.9);if(o.t==='kit'){[[0,.17,-.5],[4,.0,-.78],[8,-.19,-.5]].forEach(([i,y,x])=>{const a=astaMazza(i,K,1),t=testaMazza(i,K),p=new T.Group;t.position.set(0,-1,0);a.position.z=t.userData.asse;p.add(a,t);p.rotation.set(0,0,Math.PI/2);p.rotation.order='ZYX';p.rotation.y=-.9;p.position.set(x,y,0);s.add(p)});w=.66;c.position.set(0,1.2,4)}
   else{a.position.y=o.t==='grip'?.31:.62;a.rotation.z=0;const p=new T.Group;p.add(a);p.rotation.z=-.75;s.add(p);w=o.t==='grip'?.13:.12;p.scale.set(1.5,1,1.5)}}
  c.left=c.bottom=-w;c.right=c.top=w;c.lookAt(0,0,0);c.updateProjectionMatrix();return this.foto(s,c,n)}
 fotoMazze(L,col,n=200){const s=this.studio();L.forEach((i,j)=>{const g=testaMazza(i,col),a=astaMazza(i,col,1);a.position.set(0,0,g.userData.asse);const p=new T.Group;a.children.forEach(o=>o.position.y+=1);a.rotation.z=.62;p.add(g,a);p.position.set((j-(L.length-1)/2)*.27,0,(j%2)*.1);s.add(p)});const w=L.length>1?.37:[.17,.15,.13,.135,.135,.135,.14,.14,.15][L[0]],c=new T.OrthographicCamera(-w,w,w,-w,.1,9);c.position.set(L.length>1?.9:.5,1.25,2.2);if(L.length>1)c.lookAt(.06,-.06,.1);else c.lookAt(.055,-.035,.08);return this.foto(s,c,n)}
 foto(s,c,n){
  const rt=new T.WebGLRenderTarget(n,n,{samples:4,colorSpace:T.SRGBColorSpace});this.r.setRenderTarget(rt);this.r.setClearColor(0,0);this.r.clear();this.r.render(s,c);const b=new Uint8Array(n*n*4);this.r.readRenderTargetPixels(rt,0,0,n,n,b);this.r.setRenderTarget(null);rt.dispose();s.traverse(o=>o.geometry?.dispose());
  const v=document.createElement('canvas');v.width=v.height=n;const x=v.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)im.data.set(b.subarray((n-1-j)*n*4,(n-j)*n*4),j*n*4);x.putImageData(im,0,0);return v.toDataURL()}
 posa(b,ang,vis,asseLato,f=this.golf,manc=this.manc){asseLato??=f.lato;const g=f.g,sin=manc&&asseLato;g.visible=vis;if(!vis)return;if(sin)asseLato=-asseLato;g.scale.z=sin?-1:1;const sx=-Math.cos(ang),sy=Math.sin(ang),x=b.x+sx*asseLato,y=b.y+sy*asseLato;g.position.copy(V(x,y,this.c.alt(x,y)));f.piedi.value=g.position.y;g.rotation.y=-ang+(sin?Math.PI:0);if(f.num)f.num.scale.x=sin?-1:1;this.fuoco.copy(g.position);this.semina(b.x,b.y)}
 // 0 automatica, 1 alta, 2 leggera. In automatico cala solo se va davvero a scatti: i 30 fotogrammi del risparmio energetico vanno bene
 grafica(m){this.modo=m;this.livello(m===2?2:0)}
 livello(l){this.liv=l;this.nf=0;this.lento=0;const n=l?1024:2048,S=this.sole.shadow;if(S.mapSize.x!==n){S.mapSize.set(n,n);S.map?.dispose();S.map=null}this.r.setPixelRatio(Math.min(devicePixelRatio||1,[this.modo===1?3:2.25,1.75,1.4][l]));this.dim();if(this.guscio){this.guscio.count=l?5:9;this.uS.value=this.guscio.count}if(l>1&&this.erba)this.erba.count=this.fiori.count=0;else this.er=null}
 qualita(dt){if(this.modo||this.liv>1)return;this.nf++;this.lento=this.lento*.97+dt*.03;if(this.nf>240&&this.lento>.043)this.livello(this.liv+1)}
 // sacca appoggiata vicino a chi tira
 borsa(p,ang,o){const id=o&&o.col+o.mot;if(o&&this.bcol!==id){if(this.bs)this.s.remove(this.bs);this.bs=sacca(o);this.bcol=id;this.s.add(this.bs)}if(!this.bs)return;this.bs.visible=!!p;if(!p)return;const X=Math.sin(ang),Y=Math.cos(ang),x=p.x+Y*1.3+X*2.6,y=p.y-X*1.3+Y*2.6;this.bs.position.copy(V(x,y,this.c.alt(x,y)));this.bs.rotation.y=-ang+2.4;this.bs.visible=!['water','bunker'].includes(this.c.sup(x,y))}
 disegna(dt){this.t+=dt;this.qualita(dt);this.vivo(dt);{const L=this.sole,A=this.ampio,c=L.shadow.camera;if(c.right!==A){c.left=c.bottom=-A;c.right=c.top=A;c.near=1;c.far=60;c.updateProjectionMatrix()}L.target.position.copy(this.fuoco);L.position.copy(this.fuoco).addScaledVector(SOLE,30)}if(this.p2){const r=this.raggio(this.p2,.075);this.palla2.scale.setScalar(r);this.palla2.position.copy(this.p2);this.palla2.position.y+=r*1.04;if(this.mar?.visible){this.mar.position.copy(this.p2);this.mar.position.y+=.02;this.mar.scale.setScalar(this.rs||r*1.5);this.mar.rotation.y=this.rs?this.t*.8:.6}}if(this.pg)for(const g of this.pg.children)for(const a of g.children)if(a.userData.pulsa){const d=1+.14*Math.sin(this.t*5);a.scale.set(d,1,d)}if(this.uT)this.uT.value=this.t;this.anima?.(this.t);
  if(this.c){const a=this.band.geometry.attributes.position,p=this.bp;for(let i=0;i<a.count;i++){const x=p[i*3];a.array[i*3+2]=Math.sin(x*7-this.t*6)*.09*x/.8}a.needsUpdate=true;
   const d=this.asta.position.distanceTo(this.eye);this.asta.scale.setScalar(cl(d/42,1,5));
   for(const G of this.bonus){const u=G.userData;u.box.rotation.y+=dt*1.8;u.box.position.y=u.h+Math.sin(this.t*2.4)*.15*u.b.r/4}
   if(this.fr.visible){const D=new T.Object3D,P=this.fr.userData;P.forEach((q,i)=>{const f=(this.t*(.25+q[4]*14)+i*.37)%1,n=q[4]||1,o=(f-.5)*.9;D.position.copy(V(q[0]+q[2]/n*o,q[1]+q[3]/n*o,0));D.position.y=this.c.alt(q[0]+q[2]/n*o,q[1]+q[3]/n*o)+.03;D.rotation.y=-Math.atan2(q[2],q[3]);D.scale.setScalar(Math.sin(f*Math.PI)*(.7+Math.min(q[4]*12,.6))*Math.max(1,D.position.distanceTo(this.eye)*.075));D.updateMatrix();this.fr.setMatrixAt(i,D.matrix)});this.fr.instanceMatrix.needsUpdate=true}
   const h=this.c.alt(this.eye.x,-this.eye.z)+.35;if(this.eye.y<h)this.eye.y=h}
  {const f=cl(1-this.up.y,0,1);this.s.fog.near=40+f*900;this.s.fog.far=300+f*3000} // dall'alto niente nebbia: la mappa resta nitida
  if(this.pq)this.misura();if(this.guscio)this.guscio.visible=this.liv<2&&Math.hypot(this.eye.x-this.asta.position.x,this.eye.z-this.asta.position.z)<45;
  this.cam.position.copy(this.eye);this.cam.up.copy(this.up);this.cam.lookAt(this.look);if(Math.abs(this.mx)>1e-4){this.cam.translateZ(this.mx);this.cam.translateY(this.mx*.22)}this.dome.position.x=this.eye.x;this.dome.position.z=this.eye.z;this.r.render(this.s,this.cam)}
}

// Figura in vinile: testone squadrato, occhi neri a bottone, niente bocca, corpo piccolo.
// Guarda +x e gioca verso -z (la direzione di tiro).
const vin=c=>new T.MeshStandardMaterial({color:c,roughness:.36,envMapIntensity:.95});
const dado=superdado;
// segna pallina: raggio 1, spessore piccolo, da scalare
const marchino=(tipo,col)=>{const g=new T.Group,m=vin(col),b=vin(col==='#ffffff'?'#ff2e74':'#ffffff'),A=(q,k,x=0,y=0,z=0)=>{const o=new T.Mesh(q,k);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o},est=(s,h,k)=>A(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:2}).rotateX(-Math.PI/2),k);
 if(tipo==='fiore'){for(let i=0;i<6;i++){const a=i*1.047,p=A(new T.SphereGeometry(.42,14,10),m,Math.cos(a)*.62,.14,Math.sin(a)*.62);p.scale.y=.32}A(new T.SphereGeometry(.38,14,10),b,0,.2).scale.y=.5}
 else if(tipo==='stella'){const s=new T.Shape;for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.5:1.1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();est(s,.18,m);A(new T.CylinderGeometry(.28,.28,.08,20),b,0,.26)}
 else if(tipo==='cuore'){const s=new T.Shape;s.moveTo(0,-1);s.bezierCurveTo(-1.5,.1,-1,1.1,-.45,.95);s.bezierCurveTo(-.15,.9,0,.65,0,.5);s.bezierCurveTo(0,.65,.15,.9,.45,.95);s.bezierCurveTo(1,1.1,1.5,.1,0,-1);est(s,.22,m)}
 else if(tipo==='papera'){A(new T.SphereGeometry(.8,20,14),m,0,.45).scale.set(1.1,.7,.85);A(new T.SphereGeometry(.5,18,14),m,.5,1.2);A(new T.ConeGeometry(.2,.4,10).rotateZ(-Math.PI/2),vin('#ff7a2e'),1.08,1.15);for(const z of[-1,1])A(new T.SphereGeometry(.08,8,8),vin('#17121f'),.88,1.32,z*.24)}
 else{A(new T.CylinderGeometry(1,1,.16,32),m,0,.08);A(new T.TorusGeometry(.86,.07,8,32).rotateX(Math.PI/2),b,0,.17);A(new T.CylinderGeometry(.42,.42,.05,24),b,0,.18)}
 return g};
// stacco dallo sfondo: testa più chiara, piedi più scuri e un filo di luce calda sul contorno
const stacca=(g,piedi)=>g.traverse(o=>{const m=o.material;if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial)||m.userData.bordo)return;m.userData.bordo=1;const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'bordo';m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.piedi=piedi;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vAl;').replace('#include <project_vertex>','#include <project_vertex>\nvAl=(modelMatrix*vec4(transformed,1.)).y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAl;uniform float piedi;').replace('#include <opaque_fragment>','float al=smoothstep(0.,1.05,vAl-piedi);outgoingLight*=mix(.45,1.16,al);outgoingLight+=vec3(1.,.93,.72)*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.2)*1.25*al;\n#include <opaque_fragment>')}});
// vinile che esiste solo dove la condizione (sulle coordinate locali p) è vera: tagli netti per capelli e cappelli
const parte=(c,cond)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.42,side:T.DoubleSide,envMapIntensity:.9});m.userData.parte=1;m.customProgramCacheKey=()=>cond;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nvec3 p=vQ;if(!(${cond}))discard;`)};return m};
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
export function golfista(L0){const L=L0.pant==='scacchi'?{...L0,pant:tartan().clone()}:L0,g=new T.Group,M=(geo,c,x,y,z,p=g)=>{const m=new T.Mesh(geo,c.isMaterial?c:vin(c));m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!m.material.userData.parte&&!m.material.transparent;p.add(m);return m},S=(r,c,x,y,z,sx=1,sy=1,sz=1,p=g)=>{const m=M(new T.SphereGeometry(r,24,16),c,x,y,z,p);m.scale.set(sx,sy,sz);return m},K=(a,b,h,c,x,y,z,p=g)=>M(new T.CylinderGeometry(a,b,h,20),c,x,y,z,p);
 const sc=L.scarpe||'#ffffff',dec=L.riga==='#ffffff'?(L.tinta||L.maglia):L.riga,gm=L.gambe;
 for(const z of[-.125,.125]){
  if(gm==='corti'||gm==='gonna'){K(.066,.06,.2,L.pelle,0,.2,z);K(.07,.067,.07,L.calze||'#ffffff',0,.15,z);if(gm==='corti')K(.1,.112,.13,L.pant,0,.265,z)}else K(.095,.085,.24,L.pant,0,.2,z);
  if(L.forma==='eleganti'){M(dado(.165,.058,.088,2.7),sc,.055,.078,z);M(dado(.07,.05,.082,2.6),'#17121f',.155,.074,z);M(dado(.17,.014,.092,3),'#3a2416',.055,.02,z);M(dado(.05,.022,.08,3),'#17121f',-.07,.016,z);for(let i=0;i<3;i++)M(new T.BoxGeometry(.007,.007,.05),'#f2ead8',.045+i*.022,.134-i*.007,z)}
  else if(L.forma==='stivaletti'){M(dado(.15,.075,.1,3),sc,.045,.075,z);K(.1,.1,.13,sc,-.01,.17,z);const o=M(new T.TorusGeometry(.095,.028,8,20),'#f7f1e6',-.01,.235,z);o.rotation.x=Math.PI/2;M(dado(.16,.026,.108,3.4),'#2a2230',.046,.022,z);for(let i=0;i<3;i++)M(new T.BoxGeometry(.009,.009,.08),dec,.082,.15+i*.03,z)}
  else{M(dado(.15,.075,.1,3),sc,.045,.075,z);M(dado(.158,.022,.106,3.2),dec,.046,.022,z);for(const q of[-1,1]){const b=M(new T.BoxGeometry(.075,.02,.006),dec,.03,.082,z+q*.0985);b.rotation.z=.5}for(let i=0;i<3;i++)M(new T.BoxGeometry(.008,.008,.07),'#b9c2cc',.075+i*.028,.146-i*.011,z)}}
 if(gm==='gonna'){const o=M(new T.CylinderGeometry(.185,.285,.21,28,1,true),(()=>{const m=(L.pant.isMaterial?L.pant:vin(L.pant)).clone();m.side=T.DoubleSide;return m})(),0,.31,0);o.scale.x=.86}
 M(dado(.17,.12,.22,3),L.pant,0,.34,0);const busto=new T.Group;busto.position.set(0,.36,0);busto.rotation.z=-.1;g.add(busto);
 const fe=L.sesso==='femmina',bz=fe?.212:.235,manica=L.sopra==='termica'?L.maglia:L.sopra==='gilet'?L.riga:L.pelle;M(dado(fe?.175:.185,.2,bz,2.8),L.maglia,0,.2,0,busto);
 if(L.sopra==='gilet'){for(const y of[.12,.2,.28])M(dado(.196-Math.abs(y-.2)*.12,.044,bz+.012,3),L.maglia,0,y,0,busto);M(dado(.012,.15,.012,3),L.riga,.197,.2,0,busto)}else if(L.sopra==='termica'){for(const z of[-1,1])M(dado(.012,.13,.007,3),L.riga,.178,.2,z*.085,busto)}else M(dado(fe?.179:.189,.035,bz+.004,2.8),L.riga,0,.17,0,busto);
 M(dado(.176,.026,.226,3),'#17121f',0,.045,0,busto);M(dado(.03,.024,.045,3),'#e9c24a',.165,.045,0,busto); // cintura e fibbia
 if(L.sopra==='termica'||L.sopra==='gilet')K(.11,.13,.09,L.sopra==='gilet'?L.riga:L.maglia,.012,.39,0,busto);else{const co=M(new T.TorusGeometry(.105,.026,8,24),L.riga,.012,.385,0,busto);co.rotation.x=Math.PI/2;co.scale.y=1.15}if(!L.sopra||L.sopra==='polo')for(const y of[.3,.245])M(new T.SphereGeometry(.011,10,8),'#ffffff',.176-(y-.2)*.18,y,0,busto);
 const testa=new T.Group;testa.position.set(.03,.76,0);busto.add(testa);
 const A=.36,B=.385,D=.46;M(dado(A,B,D),L.pelle,0,0,0,testa); // il testone
 const nero=new T.MeshStandardMaterial({color:'#0b0710',roughness:.06,envMapIntensity:1.3});
 for(const z of[-.215,.215]){const o=S(.092,nero,A-.012,-.045,z,.34,1,1,testa);const l=S(.02,new T.MeshBasicMaterial({color:'#fff'}),A+.018,-.012,z+.03,.5,1,1,testa);
  if(L.lenti){const a=new T.Mesh(new T.TorusGeometry(.125,.014,8,28),vin('#d6b04a'));a.rotation.y=Math.PI/2;a.position.set(A+.02,-.045,z);testa.add(a)}}
 if(!L.sole&&(!L.cap||L.lana))for(const z of[-.215,.215]){const b=M(new T.CapsuleGeometry(.017,.1,4,8),L.capelli,A-.006,.082,z,testa);b.rotation.x=Math.PI/2+Math.sign(z)*.14}
 if(fe)for(const z of[-1,1])for(let i=0;i<3;i++){const b=M(new T.CapsuleGeometry(.008,.036,3,6),'#0b0710',A+.006,.03-i*.026,z*(.27+i*.021),testa);b.rotation.x=z*(.55+i*.35)} // ciglia
 if(L.lenti)K(.012,.012,.18,'#d6b04a',A+.022,-.03,0,testa).rotation.x=Math.PI/2;
 M(new T.ConeGeometry(.04,.055,3),L.pelle,A+.012,-.135,0,testa).rotation.set(0,Math.PI/2,0); // nasino
 if(L.baffi)for(const z of[-1,1]){const b=M(new T.CapsuleGeometry(.034,.12,4,10),L.capelli,A+.015,-.2,z*.085,testa);b.rotation.x=Math.PI/2+z*.28}
 for(const z of[-1,1])S(.075,L.pelle,-.02,-.06,z*(D-.005),1,1.1,.5,testa);
 // capelli a caschetto: dietro e ai lati, con la basetta davanti all'orecchio
 if(!L.rasato)M(dado(A+.035,B+.03,D+.035),parte(L.capelli,'p.x<-.1?p.y>-.3:p.x<.13?p.y>.05:p.y>.2'),0,.01,0,testa);
 if(L.coda){S(.06,L.cap||L.riga,-A-.06,.1,0,1,1,1,testa);const c=M(dado(.11,.24,.13,2.6),L.capelli,-A-.16,-.1,0,testa);c.rotation.z=-.35}
 if(L.chignon){S(.13,L.capelli,-A-.04,.3,0,1,1,1,testa);S(.05,L.riga,-A+.02,.24,0,1,1.2,2.2,testa)}
 if(L.trecce)for(const z of[-1,1]){for(let i=0;i<4;i++)S(.085-i*.008,L.capelli,-.06+i*.012,-.2-i*.105,z*(D+.035-i*.02),1,.86,1,testa);S(.045,L.riga,-.012,-.6,z*(D-.03),1,.8,1,testa)}
 const cs=.075,cm=k=>parte(L.cap,k);
 if(L.lana){M(dado(A+cs+.015,B+cs+.02,D+cs+.015,2.9),cm('p.y>.16'),0,.01,0,testa);M(dado(A+cs+.04,B+.03,D+cs+.04,3.2),parte(L.vis,'p.y>.1&&p.y<.23'),0,0,0,testa);S(.115,L.vis,0,B+cs+.09,0,1,.95,1,testa);const q=rng(4);for(let i=0;i<16;i++){const a=q()*6.28,h=q()*2-1,k=Math.sqrt(1-h*h);S(.04,L.vis,Math.cos(a)*k*.1,B+cs+.09+h*.09,Math.sin(a)*k*.1,1,1,1,testa)}}
 else if(L.pesca){M(dado(A+cs,B+cs,D+cs,3),cm('p.y>.14'),0,.01,0,testa);const f=M(new T.CylinderGeometry(D+.07,D+.24,.12,40,1,true),(()=>{const m=vin(L.cap);m.side=T.DoubleSide;return m})(),0,.15,0,testa);f.scale.x=.84}
 else if(L.coppola){const c=M(dado(A+.12,.15,D+.09,2.8),L.cap,.03,B-.02,0,testa);c.rotation.z=-.07;S(.035,L.cap,.03,B+.14,0,1,.6,1,testa)}
 else if(L.visiera)M(dado(A+cs,B+.03,D+cs),cm('p.y>.13&&p.y<.27'),0,.02,0,testa);
 else if(L.cap){M(dado(A+cs,B+cs,D+cs),cm('p.y>.14'),0,.01,0,testa);S(.045,L.vis,0,B+cs+.015,0,1,.7,1,testa)}
 if(L.cap&&!L.coppola&&!L.pesca&&!L.lana){const v=M(new T.CylinderGeometry(D*.86,D*.86,.035,36,1,false,0,Math.PI),L.vis,A+.02,.15,0,testa);v.scale.x=.62;v.rotation.z=-.1}
 if(L.barba)M(dado(A+.02,B+.02,D+.02),parte(L.barba,'p.x>-.12&&p.y<-.2'),0,0,0,testa);
 if(L.ricci){const q=rng(9);const cop=L.cap&&!L.visiera;for(let i=0;i<(cop?170:70);i++){const a=q()*6.283,h=.02+q()*.42,k=Math.min(1,1.25-h),x=Math.cos(a)*(A+.03)*k,z=Math.sin(a)*(D+.02)*k;if(x>.12&&(cop||h<.27)||cop&&h>.1)continue;S(.095+q()*.04,L.capelli,x,h+.02,z,1,1,1,testa)}}
 if(L.lungo){M(dado(.13,.33,D*.86,2.6),L.capelli,-A-.02,-.2,0,testa);if(!L.cap)M(dado(A+.05,.13,D+.05,2.8),L.capelli,-.02,B-.04,0,testa)}
 if(L.ciuffo&&(!L.cap||L.visiera)){const c=M(dado(.3,.12,D*.82,2.4),L.capelli,.1,B+.02,.03,testa);c.rotation.z=.12;c.rotation.x=.08}
 if(L.sole){for(const z of[-.215,.215])M(dado(.03,.1,.17,3),nero,A+.045,-.03,z,testa);M(dado(.02,.018,.1),nero,A+.045,.02,0,testa)}
 if(L.corona){const o=new T.MeshPhongMaterial({color:'#ffc400',specular:'#fff',shininess:90});M(new T.CylinderGeometry(.2,.17,.09,20,1,true),(o.side=T.DoubleSide,o),0,B+.09,0,testa);for(let i=0;i<7;i++){const a=i/7*6.283;M(new T.ConeGeometry(.05,.13,8),o,Math.cos(a)*.185,B+.18,Math.sin(a)*.185,testa)}}
 if(L.alloro)for(const z of[-1,1])for(let i=0;i<7;i++){const a=i/6*2.1+.35,f=M(dado(.028,.05,.085,2.2),new T.MeshPhongMaterial({color:'#ffb800',specular:'#fff',shininess:90}),Math.cos(a)*(A+.06),.2+i%2*.05,z*Math.sin(a)*(D+.05),testa);f.rotation.y=z*(a+.5);f.rotation.x=.4}
 if(L.stella){const s=new T.Shape;for(let i=0;i<10;i++){const a=i/10*6.283+Math.PI/2,k=i%2?.03:.07;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}const m=M(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#ffd21f',side:T.DoubleSide}),.2,.28,.0,busto);m.rotation.y=Math.PI/2}
 const spalle=new T.Group;spalle.position.set(.08,.72,0);g.add(spalle);const piano=new T.Group;spalle.add(piano);const br=new T.Group;piano.add(br);
 for(const z of[-1,1]){const a=M(new T.CapsuleGeometry(.05,.2,4,12),manica,.01,-.15,z*.1,br);a.rotation.x=z*.62;M(dado(.085,.095,.085,2.6),L.maglia,0,-.02,z*.19,br)}
 const g1=L.g1||'#ffffff',g2=L.g2||'#ffffff';if(g1===g2)S(.07,g1,.01,-.29,0,1,1.05,1.1,br);else{S(.062,g1,.01,-.262,-.012,1,.95,1.1,br);S(.062,g2,.01,-.318,.012,1,.95,1.1,br)}
 let cur='';const club=new T.Group;br.add(club);
 // festa: braccia piegate ai lati della testa, mazza in mano
 const su=new T.Group;su.position.set(.05,.68,0);su.visible=false;g.add(su);const lati=[-1,1].map(z=>{const o=new T.Group;o.position.z=z*.2;su.add(o);M(dado(.085,.095,.085,2.6),L.maglia,0,0,0,o);const a=M(new T.CapsuleGeometry(.05,.26,4,12),manica,0,.045,z*.17,o);a.rotation.x=z*1.3;const av=new T.Group;av.position.set(0,.09,z*.33);o.add(av);M(new T.CapsuleGeometry(.047,.2,4,12),manica,0,.12,0,av);S(.07,z<0?g1:g2,0,.29,0,1,1.05,1.1,av);return{o,av,z}});
 const F={g,testa,lato:.92,num:null,mz:0,corpo(q){g.scale.x=1+.045*q;g.scale.y=1-.08*q},festa(t){if(!su.visible){su.visible=true;br.visible=false;lati[1].av.add(club);club.rotation.x=Math.PI;club.position.set(0,0,0)}for(const{o,av,z}of lati){o.rotation.x=z*(Math.sin(t*9+z)*.1-.05);av.rotation.x=z*(.12+Math.sin(t*9)*.22)}busto.rotation.y=0;testa.rotation.y=Math.sin(t*4.5)*.18;testa.rotation.x=Math.sin(t*9)*.05},
  posa(k){if(su.visible){su.visible=false;br.visible=true;br.add(club);club.rotation.x=0;club.position.set(0,0,0);testa.rotation.x=0}br.rotation.x=k;busto.rotation.y=k*.2;testa.rotation.y=-k*.17},
  // cambia mazza: lunghezza dell'asta e distanza dalla palla dipendono dal tipo
  mazza(i,col){const id=i+(col.id||col.col);this.mz=i;if(id===cur)return;cur=id;club.traverse(o=>{o.geometry?.dispose()});club.clear();this.lato=[1.02,.98,.95,.92,.9,.88,.87,.86,.88][i];const dx=this.lato-.13,th=Math.atan2(dx,.62),L=Math.hypot(dx,.62);piano.rotation.z=th;
   const t=testaMazza(i,col),a=astaMazza(i,col,L);t.position.y=-L;t.rotation.z=-th;a.rotation.x=-Math.atan2(t.userData.asse,L-.3)*1;a.position.set(0,-.3*(1-Math.cos(a.rotation.x)),-.3*Math.sin(-a.rotation.x)*-0);this.num=t.userData.num||null;club.add(a,t)}};
 const piedi={value:0};stacca(g,piedi);F.piedi=piedi;F.mazza(0,{col:'#ffd21f'});return F}
