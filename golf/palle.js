// Palle dalle rare in su: superficie disegnata, fossette in rilievo, materiale lucido e una scia propria.
import*as T from'three';
import{rng}from'./fisica.js';
const W=1024,H=512,TAU=Math.PI*2;
// fossette distribuite per latitudine, così ai poli non si ammassano
function fossette(f){const N=19;for(let j=0;j<N;j++){const th=(j+.5)/N*Math.PI,s=Math.sin(th),n=Math.max(4,Math.round(N*2*s));for(let i=0;i<n;i++)f(((i+(j%2)/2)/n%1)*W,th/Math.PI*H,1/s)}}
let nm;const rilievo=()=>nm??=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I=g.createImageData(W,H),d=I.data,R=11;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=128;d[i+2]=d[i+3]=255}
 fossette((u,v,k)=>{const rx=R*k;for(let y=Math.ceil(v-R);y<=v+R;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++){const a=(x-u)/rx,b=(y-v)/R,q=a*a+b*b;if(q>1||y<0||y>=H)continue;const e=.62*(q>.72?(1-q)/.28:1),X=-a*e,Y=b*e,Z=Math.sqrt(1-X*X-Y*Y),o=(y*W+((x%W)+W)%W)*4;d[o]=128+X*127;d[o+1]=128+Y*127;d[o+2]=128+Z*127}});
 g.putImageData(I,0,0);const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t})();
const sfuma=(g,L)=>{const q=g.createLinearGradient(0,0,0,H);L.forEach((c,i)=>q.addColorStop(i/(L.length-1),c));g.fillStyle=q;g.fillRect(0,0,W,H)};
// disegna anche oltre il bordo destro e sinistro: la cucitura non si vede
const giro=(g,x,f)=>{for(const o of[-W,0,W]){g.save();g.translate(x+o,0);f();g.restore()}};
const disco=(g,x,y,r,c)=>{const k=1/Math.max(.2,Math.sin(y/H*Math.PI));giro(g,x,()=>{g.fillStyle=c;g.beginPath();g.ellipse(0,y,r*k,r,0,0,TAU);g.fill()})};
const stella=(g,x,y,r,c,n=5)=>giro(g,x,()=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,k=i%2?r*.42:r;g.lineTo(Math.cos(a)*k,y+Math.sin(a)*k)}g.fill()});
const PELLI={
 zafferano(g,r){sfuma(g,['#fff0a8','#ffd034','#ffae00','#f08a00']);g.lineCap='round';for(let i=0;i<70;i++){const x=r()*W,y=40+r()*(H-80),a=r()*TAU,l=26+r()*40;giro(g,x,()=>{g.strokeStyle=i%3?'#d8380f':'#ff7a14';g.lineWidth=3+r()*2;g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(Math.cos(a+.6)*l*.5,y+Math.sin(a+.6)*l*.5,Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()})}},
 breva(g){sfuma(g,['#d8fbff','#4fd8f0','#1495d8','#0b3f8f']);for(let j=0;j<11;j++){const y0=30+j*44;g.lineWidth=j%2?5:15;g.strokeStyle=j%3?'#ffffffb8':'#7ff0ff';g.beginPath();for(let x=0;x<=W;x+=8)g.lineTo(x,y0+Math.sin(x/W*TAU*4+j*.9)*17);g.stroke()}},
 pois(g){sfuma(g,['#fff6fb','#ffffff','#ffe3ee']);for(let j=0;j<7;j++){const th=(j+.5)/7*Math.PI,n=Math.max(3,Math.round(12*Math.sin(th)));for(let i=0;i<n;i++){const x=(i+(j%2)/2)/n*W,y=th/Math.PI*H;disco(g,x,y,26,'#e8b53a');disco(g,x,y,21,(i+j)%3?'#ff2e74':'#8f3df0')}}},
 panettone(g,r){sfuma(g,['#7a3a12','#a85a1e','#d98f3f','#f0bd6c','#e0a050']);for(let i=0;i<900;i++)disco(g,r()*W,r()*H,1+r()*4,['#5e2a0c40','#ffdf9a50','#8a431640'][i%3]);for(let i=0;i<64;i++)disco(g,r()*W,24+r()*270,7+r()*7,['#ff8a1c','#3a1608','#4fbf3a','#3a1608','#ffd21f'][i%5]);g.fillStyle='#f7ead0';g.fillRect(0,330,W,120);for(let x=0;x<W;x+=32){g.fillStyle='#dcc79c';g.fillRect(x,330,12,120)}g.fillStyle='#d6a300';g.fillRect(0,326,W,10);g.fillRect(0,446,W,10)},
 anguria(g,r){g.fillStyle='#4fbf4a';g.fillRect(0,0,W,H);for(let i=0;i<12;i++)giro(g,(i+.5)/12*W,()=>{g.fillStyle='#0c5a2c';g.beginPath();const L=[];for(let y=0;y<=H;y+=16)L.push([y,16+r()*15]);L.forEach(([y,k])=>g.lineTo(-k,y));L.reverse().forEach(([y,k])=>g.lineTo(k,y));g.fill()});g.fillStyle='#e9ffd0';g.fillRect(0,0,W,206);g.fillStyle='#ff9aa8';g.fillRect(0,0,W,188);g.fillStyle='#ff3350';g.fillRect(0,0,W,174);for(let j=0;j<3;j++)for(let i=0,n=[5,9,13][j];i<n;i++)disco(g,(i+j*.5)/n*W,[48,96,144][j],8,'#2a0d12')},
 madonnina(g){sfuma(g,['#fff2b0','#ffcf3a','#f2a900','#ffd75a','#c98500']);g.strokeStyle='#8a5600';g.lineWidth=5;g.strokeRect(-9,176,W+18,160);for(let i=0;i<16;i++){const x=(i+.5)*W/16;g.beginPath();g.moveTo(x-24,336);g.lineTo(x-24,250);g.quadraticCurveTo(x-22,212,x,190);g.quadraticCurveTo(x+22,212,x+24,250);g.lineTo(x+24,336);g.stroke();stella(g,x,268,15,'#fffbe0');stella(g,x+32,118,13,'#a86c00',4);stella(g,x+32,394,13,'#a86c00',4)}g.fillStyle='#e01e4c';g.fillRect(0,164,W,8);g.fillRect(0,340,W,8)},
 lucciola(g,r){sfuma(g,['#16331a','#0d2412','#16331a']);for(let i=0;i<90;i++){const x=r()*W,y=30+r()*(H-60),k=6+r()*15;disco(g,x,y,k*1.6,'#b8ff3a30');disco(g,x,y,k,'#b8ff3a');disco(g,x,y,k*.45,'#f6ffd8')}},
 neon(g){sfuma(g,['#2b0b52','#14062e','#2b0b52']);for(let i=0;i<16;i++){const x=i*W/16;for(const[l,a]of[[13,'50'],[5,'']]){g.strokeStyle=(i%2?'#ff4fd8':'#35e8ff')+a;g.lineWidth=l;g.beginPath();for(let y=0;y<=H;y+=32)g.lineTo(x+((y/32)%2?22:-22),y);g.stroke()}}for(const y of[150,256,362]){g.fillStyle='#ffe94a55';g.fillRect(0,y-9,W,18);g.fillStyle='#ffe94a';g.fillRect(0,y-3,W,6)}},
 luna(g,r){sfuma(g,['#eef6ff','#cfe2f7','#b4cdea']);for(let i=0;i<26;i++)disco(g,r()*W,80+r()*(H-160),30+r()*44,'#7f9cc438');for(let i=0;i<48;i++){const x=r()*W,y=40+r()*(H-80),k=7+r()*r()*30;disco(g,x,y,k*1.18,'#ffffffc0');disco(g,x+k*.1,y+k*.1,k,'#7d97bf');disco(g,x+k*.2,y+k*.2,k*.72,'#a5bddd')}}};
const LUSTRO={r:{roughness:.24,clearcoat:.7,clearcoatRoughness:.12,envMapIntensity:1},e:{roughness:.18,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.25},l:{roughness:.16,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.6}};
const fatte={};export const pellePremium=o=>fatte[o.id]??=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');PELLI[o.pelle](g,rng(7+o.id.charCodeAt(1)));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;
 const m=new T.MeshPhysicalMaterial({map:t,emissiveMap:t,emissive:'#000000',normalMap:rilievo(),normalScale:new T.Vector2(.8,.8),...LUSTRO[o.r]});if(o.pelle==='madonnina')m.metalness=.72;if(o.pelle==='luna'||o.pelle==='breva'||o.pelle==='pois'){m.iridescence=o.r==='l'?.9:.45;m.iridescenceIOR=1.35}return m})();
/* ---------- scie ---------- */
// ogni scia ha uno strato di sfere (a) e, se serve, uno di forme (b).
// riceve: u età da 0 a 1, k numero del punto, h caso fisso del punto (0-1), t secondi. Rende [lato, alto, misura, colore, giro]
const cs=(k,n)=>{const v=Math.sin(k*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)};
const st=new T.Shape;for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.32:1.25;st[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
const FORME={stella:new T.ShapeGeometry(st),cubo:new T.BoxGeometry(1.5,1.5,1.5),anello:new T.TorusGeometry(1,.17,6,22)};
const SCIE={
 polvere:{a:[2,(u,k,h,t,n)=>[(cs(k,n)-.5)*(1+u*9),(cs(k,n+5)-.5)*(1+u*9)-u*u*3,.35+h*.55,['#ffd034','#ff9a00','#e8481a'][(k+n)%3]]]},
 onda:{a:[3,(u,k,h,t,n)=>n===2?[0,0,.6,'#1495d8']:[Math.sin(k*.42+n*Math.PI)*(1+u*3),Math.cos(k*.42+n*Math.PI)*.8,.62,n?'#ffffff':'#4fe4ff']]},
 bolle:{a:[1,(u,k,h)=>k%3?[(h-.5)*u*4,(cs(k,2)-.5)*u*4,.35,'#ffffff']:[(h-.5)*u*5,u*2.5,1.7,k%2?'#ff2e74':'#b06bff']]},
 canditi:{a:[1,()=>[0,0,.55,'#f0bd6c']],b:['cubo',1,(u,k,h,t)=>[(h-.5)*(1+u*10),(cs(k,3)-.4)*3-u*u*9,k%2?.62:0,['#ff8a1c','#4fbf3a','#ffd21f','#6a2c10'][(k>>1)%4],t*4+k]]},
 fetta:{a:[4,(u,k,h,t,n)=>n===3?[(k%2-.5)*.9,.75,k%5?0:.42,'#2a0d12']:[(n-1)*1.05,0,.72,['#1f8f3e','#eaffd6','#ff3350'][n]]]},
 cometa:{a:[1,u=>[0,0,1.25-u*.5,u<.12?'#fffbe0':u<.45?'#ffd75a':'#f2a900']],b:['stella',2,(u,k,h,t,n)=>{const a=k*.5+n*Math.PI;return[Math.cos(a)*(1.8+u*3),Math.sin(a)*(1.8+u*3),k%3?0:1.1+.6*Math.sin(t*9+k),n?'#ffffff':'#ffe27a',a]}]},
 lucciole:{a:[2,(u,k,h,t,n)=>[(cs(k,n)-.5)*(1+u*13),(cs(k,n+4)-.35)*(1+u*11),(k+n)%2?.18:.3+.75*Math.max(0,Math.sin(t*7+cs(k,n)*TAU)),h>.5?'#b8ff3a':'#eaff9a']]},
 elettrica:{a:[2,(u,k,h,t,n)=>{const z=Math.abs(k%8-4)/2-1;return[(n?-1:1)*z*1.7,0,.6,n?'#35e8ff':'#ff4fd8']}],b:['anello',1,(u,k)=>[0,0,k%6?0:1.3+u*3.4,k%12?'#ff4fd8':'#ffe94a',0]]},
 stellata:{a:[1,u=>[0,0,1.05-u*.4,u<.3?'#ffffff':'#8fd8ff']],b:['stella',2,(u,k,h,t,n)=>[(cs(k,n)-.5)*(3+u*15),(cs(k,n+7)-.5)*(3+u*15),k%2?0:.5+Math.abs(Math.sin(t*4+cs(k,n)*9))*1.1,n?'#ffffff':'#bfe6ff',h*2]]}};
const D=new T.Object3D,KC=new T.Color,L=new T.Vector3,Z=new T.Vector3(0,0,1),Q=new T.Quaternion;
// pts: [x,y,z,numero] in coordinate del mondo three, dal più nuovo; mis(p,u) = misura del punto
export function stendi(a,b,tipo,col,pts,mis,cam,t,asse){const S=SCIE[tipo];let na=0,nb=0;const N=pts.length,dir=(m,n,[la,al,s,c,g],p,k,forma)=>{if(!(s>0))return n;D.position.copy(p).addScaledVector(L,la*k);D.position.y+=al*k;D.scale.setScalar(s*k);if(forma==='cubo')D.rotation.set(g,g*.7,0);else if(forma)D.quaternion.copy(cam.quaternion).multiply(Q.setFromAxisAngle(Z,g));else D.quaternion.identity();D.updateMatrix();m.setMatrixAt(n,D.matrix);m.setColorAt(n,KC.set(c));return n+1};
 if(S?.b&&b.geometry!==FORME[S.b[0]])b.geometry=FORME[S.b[0]];
 for(let i=0;i<N;i++){const p=pts[i],q=pts[Math.min(i+1,N-1)],o=pts[Math.max(i-1,0)],u=i/60,k=p.k,h=cs(k,1),s=mis(p,u);if(!S){na=dir(a,na,[0,0,1,col],p,s);continue}
  L.set(o.z-q.z,0,q.x-o.x);if(L.lengthSq()<1e-8)L.set(1,0,0);L.normalize();if(asse)L.copy(asse);for(let n=0;n<S.a[0];n++)na=dir(a,na,S.a[1](u,k,h,t,n),p,s);if(S.b)for(let n=0;n<S.b[1];n++)nb=dir(b,nb,S.b[2](u,k,h,t,n),p,s,S.b[0])}
 a.count=na;b.count=nb;for(const m of[a,b]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
export const NOMI_SCIE={polvere:'polvere di zafferano',onda:'onde del lago',bolle:'bolle',canditi:'canditi al volo',fetta:'fetta d’anguria',cometa:'cometa d’oro',lucciole:'lucciole',elettrica:'saetta al neon',stellata:'polvere di stelle'};
// due strati di istanze: 60 punti, al massimo 4 sfere e 2 forme per punto
export function strati(){return[[new T.SphereGeometry(1,8,6),240],[FORME.stella,120]].map(([g,n])=>{const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,fog:false,side:T.DoubleSide}),n);for(let i=0;i<n;i++)m.setColorAt(i,KC.set('#fff'));m.count=0;m.frustumCulled=false;return m})}
