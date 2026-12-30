// Il bassotto non-morto del negromante, scolpito in sei forme (una ogni 10 livelli).
import * as THREE from 'three';
import {B as B0,MAT,shadowBlob} from './models.js';
import {Q} from './mat.js';
// forme leggere: i dettagli piccoli usano pochi triangoli
class B extends B0{
  ell(a,b,d,c,...r){const m=Math.max(a,b,d),k=m>.08?[12,8]:m>.035?[8,6]:m>.018?[6,4]:[5,3];return this.add(new THREE.SphereGeometry(1,...k).scale(a,b,d),c,...r)}
  sph(a,c,...r){return this.add(new THREE.SphereGeometry(a,a>.025?8:5,a>.025?6:4),c,...r)}
  cone(a,h,c,...r){return this.add(new THREE.ConeGeometry(a,h,a>.02?6:4,1,true),c,...r)}
  cyl(a,b,h,c,...r){return this.add(new THREE.CylinderGeometry(a,b,h,10,1),c,...r)}
  tor(a,b,c,...r){return this.add(new THREE.TorusGeometry(a,b,4,a>.06?14:8),c,...r)}}
const taper=(pts,r0,r1)=>{const L=pts.length,n=L>4?L+1:L>3?5:Math.max(r0,r1)<.012?2:4,S=Math.max(r0,r1)>.02?6:Math.max(r0,r1)<.0075?3:4,c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(c,n,1,S),p=g.attributes.position,v=new THREE.Vector3(),q=new THREE.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,q);const r=r0+(r1-r0)*i/n;for(let j=0;j<=S;j++){const e=i*(S+1)+j;v.fromBufferAttribute(p,e).sub(q).multiplyScalar(r).add(q);p.setXYZ(e,v.x,v.y,v.z)}}return g};
let LT=false; // grafica leggera: meno pelo e superfici piu semplici
const V3=THREE.Vector3,C=h=>new THREE.Color(h),R=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
const FUR=7,PELLE=1,OSSO=5,CUOIO=3,STOFFA=4,FERRO=2;
const wv=(x,y,z)=>Math.sin(x*9+z*4)*Math.sin(y*11+2)+Math.sin(z*8.3+x*5+1)*.8+Math.sin(z*21+y*17)*.25;
// superficie continua lungo una curva: P=[x,y,z,rx,ry]; restituisce una funzione per posare dettagli sopra
function loft(b,P,o={}){const n=Math.ceil((o.n||24)*(LT?.7:1)),S=Math.ceil((o.s||20)*(LT?.7:1)),a0=o.a0??0,a1=o.a1??PI*2,wr=o.a0===undefined,c=new THREE.CatmullRomCurve3(P.map(p=>new V3(p[0],p[1],p[2]))),r=new THREE.CatmullRomCurve3(P.map(p=>new V3(p[3],p[4],0)),false,'catmullrom',.5);
  const at=(u,a,off=0)=>{const q=c.getPoint(u),T=c.getTangent(u),X=new V3(1,0,0).addScaledVector(T,-T.x).normalize(),U=T.clone().cross(X),w=r.getPoint(u),d=X.multiplyScalar(Math.cos(a)*Math.max(.001,w.x)).addScaledVector(U,Math.sin(a)*Math.max(.001,w.y)),nn=d.clone().normalize(),p=q.add(d);if(o.d)p.addScaledVector(nn,o.d(p,u,a));return{p:p.addScaledVector(nn,off),n:nn,t:T}};
  const G=[],N=[];for(let i=0;i<=n;i++){G.push([]);N.push([]);for(let j=0;j<=S;j++){G[i].push(at(i/n,a0+(a1-a0)*j/S).p);N[i].push(new V3())}}
  const A=new V3(),D=new V3(),F=[],m=j=>wr?j%S:j,f=(...t)=>{const[p,q,s]=t.map(([i,j])=>G[i][j]);A.subVectors(q,p).cross(D.subVectors(s,p));for(const[i,j]of t)N[i][m(j)].add(A);F.push(t)};
  for(let i=0;i<n;i++)for(let j=0;j<S;j++){f([i,j],[i,j+1],[i+1,j]);f([i+1,j],[i,j+1],[i+1,j+1])}
  for(const l of N)for(const v of l)v.normalize();
  for(const t of F){const g=t.map(([i,j])=>G[i][j]),mid=g[0].clone().add(g[1]).add(g[2]).divideScalar(3),k=o.c(mid,(t[0][0]+t[2][0])/2/n,a0+(a1-a0)*(t[0][1]+t[2][1])/2/S);if(!k)continue;
    t.forEach(([i,j],e)=>{const p=g[e],q=N[i][m(j)],cc=o.c(p,i/n,a0+(a1-a0)*j/S)||k,h=cc[0];b.p.push(p.x,p.y,p.z);b.n.push(q.x,q.y,q.z);b.c.push(h.r,h.g,h.b);const M=k[2]||[0,40];b.m.push(M[0],M[1]);b.k.push(k[1])})}
  return at}
const Y=new V3(0,1,0),QQ=new THREE.Quaternion();
function ciuffo(b,p,d,l,w,c){if(LT){if(Math.random()<.6)return;w*=1.4}const g=new THREE.ConeGeometry(w,l,3,2,true).translate(0,l*.42,0),q=g.attributes.position;for(let i=0;i<q.count;i++){const h=Math.max(0,q.getY(i)/l);q.setXYZ(i,q.getX(i),q.getY(i),q.getZ(i)*.5-h*h*l*.3)}g.computeVertexNormals();g.applyQuaternion(QQ.setFromUnitVectors(Y,d.clone().normalize()));b.tx(FUR);b.mr=[0,30];b.add(g,c,p.x,p.y,p.z)}
const mat=(b,k,m)=>{b.tx(k);b.mr=m||[0,40];return b};
const tubo=(b,l,r0,r1,c)=>b.add(taper(l.map(p=>p.isVector3?p.toArray():p),r0,r1),c);
const TAV=[ // pelo, pelo scuro, focature, luce, stoffa, bordo
  {p:'#6a5236',d:'#3a2a1a',f:'#a07a44',g:'#0cff58',s:'#2c3a34',o:'#8a7a44'},
  {p:'#6e4428',d:'#331c12',f:'#a8683a',g:'#50ff18',s:'#4a1a1c',o:'#8c8f98'},
  {p:'#4e473c',d:'#26221d',f:'#8a7a5a',g:'#0cff58',s:'#2a3038',o:'#9a8a5c'},
  {p:'#3c352f',d:'#1b1715',f:'#96603a',g:'#0cff58',s:'#3a1622',o:'#9a8a5c'},
  {p:'#23302c',d:'#0d1412',f:'#3f6e56',g:'#08ff62',s:'#12382c',o:'#6a8a78'},
  {p:'#33263f',d:'#160f1e',f:'#5c3f78',g:'#a828ff',s:'#4a1488',o:'#d9a02c'}];
const OS='#dccfa8',OSC='#b3a076',ORO='#d9a02c',FE='#8d929c',CARNE='#6e1a1c',MARCIO='#66803c';
function testa(st,T){const b=new B(),p=C(T.p),d=C(T.d),f=C(T.f),mr=C(MARCIO),os=C(OS),ca=C(CARNE);
  // guancia destra strappata: si vedono osso e denti
  const strappo=q=>q.x>.02&&((q.z-.2)/.085)**2+((q.y+.012)/.05)**2<1+.25*wv(q.x*3,q.y*3,q.z*4);
  const at=loft(b,[[0,.05,-.14,.02,.02],[0,.055,-.115,.095,.085],[0,.06,-.03,.142,.125],[0,.065,.06,.14,.118],[0,.045,.14,.104,.088],[0,.018,.22,.073,.06],[0,.005,.31,.064,.05],[0,.0,.39,.058,.044],[0,-.002,.435,.036,.03],[0,0,.45,.004,.004]],{n:24,s:18,
    d:(q,u,a)=>(strappo(q)?-.012:0)+(q.z>.02&&q.z<.13&&Math.sin(a)>.25?-.012*Math.abs(Math.cos(a)):0)+(Math.sin(a)>.92&&q.z<.05?.008:0),
    c:(q,u,a)=>{if(strappo(q))return[os.clone().lerp(ca,.35),OSSO];const n=wv(q.x,q.y+3,q.z);if(st<3&&n>1.15)return[mr.clone().lerp(p,.25),PELLE];const c=p.clone().lerp(d,Math.max(0,Math.sin(a))*.55*(q.z<.3?1:.6));const F=Math.max(0,Math.min(1,(-Math.sin(a)*1.6+.35)*Math.max(0,(q.z-.08)/.2)));return[c.lerp(f,F),FUR]}});
  // mascella socchiusa, gengive, denti, lingua
  loft(b,[[0,-.03,.04,.02,.015],[0,-.055,.09,.07,.03],[0,-.082,.2,.055,.022],[0,-.098,.3,.046,.019],[0,-.105,.37,.034,.016],[0,-.105,.392,.004,.004]],{n:8,s:10,c:(q,u,a)=>Math.sin(a)>.55?[C('#4a1216'),PELLE,[0,150]]:[p.clone().lerp(f,.55),FUR]});
  mat(b,PELLE,[0,150]);b.ell(.05,.03,.13,'#2a080b',0,-.04,.24);tubo(b,[[0,-.075,.2],[.015,-.072,.33],[.04,-.085,.42],[.062,-.135,.45]],.03,.02,'#a83a48');
  const G0=st>0?1.5:1;mat(b,OSSO,[0,110]);for(const s of[1,-1]){for(let i=0;i<6;i++){const z=.17+i*.038,x=s*(.062-i*.004);b.cone(.0095,.034*(i===5?1.9*G0:1),'#e8dcb4',x,-.044-(i===5?.013*G0:0),z,PI)}for(let i=0;i<5;i++)b.cone(.008,.028*(i===4?1.8*G0:1),'#e0d2a6',s*(.044-i*.003),-.07+(i===4?.012*G0:0),.18+i*.042)}
  if(st>0)for(const s of[1,-1])tubo(b,[[s*.052,-.03,.36],[s*.066,-.09,.375],[s*.058,-.15,.35]],.016,.003,'#efe4c0');
  // tartufo
  mat(b,PELLE,[0,205]);b.ell(.042,.032,.03,'#141012',0,.018,.445).ell(.02,.02,.02,'#141012',0,-.004,.448);b.mr=[0,60];for(const s of[1,-1])b.ell(.011,.008,.01,'#000000',s*.018,.013,.472);
  // baffi, grinze
  for(const s of[1,-1]){mat(b,CUOIO);for(let i=0;i<3;i++)b.add(taper([[s*.05,.0-i*.01,.36-i*.03],[s*.12,-.0-i*.02,.36-i*.03],[s*.17,-.03-i*.025,.33-i*.03]],.003,.001),'#17120e')}
  // occhi: orbita, bulbo, iride accesa, palpebre
  for(const s of[1,-1]){const x=s*.09,y=.102,z=.114,e=s*.55;mat(b,PELLE,[0,120]);b.ell(.045,.044,.028,'#190c0c',x,y,z,-.1,e);b.mr=[0,215];b.ell(.034,.034,.024,s>0?'#cfc89a':'#b9c69a',x+s*.007,y,z+.012,-.1,e);
    b.mr=null;b.ell(.021,.022,.012,T.g,x+s*.018,y,z+.031,-.1,e,0,1.35);b.ell(.007,.015,.006,'#021006',x+s*.0235,y,z+.041,-.1,e);
    mat(b,FUR);b.ell(.05,.02,.034,T.d,x+s*.002,y+.03,z+.012,-.25,e,s*(st>0?.55:.3));b.ell(.044,.012,.028,T.p,x,y-.032,z+.01,.2,e,0);b.ell(.026,.013,.018,T.f,x-s*.012,y+.058,z+.012,0,e,s*.4);
    mat(b,PELLE,[0,90]);tubo(b,[[x+s*.02,y-.03,z+.03],[x+s*.015,y-.07,z+.05],[x+s*.012,y-.095,z+.055]],.006,.002,st>0?'#7a1010':'#3c5a22')}
  // cicatrice cucita sulla fronte
  mat(b,CUOIO);{const l=[];for(let i=0;i<6;i++)l.push(at(.3+i*.045,1.95+i*.03,.002).p);tubo(b,l,.006,.004,'#4a1414');for(let i=0;i<4;i++){const a=at(.32+i*.05,1.8+i*.03,.004).p,e=at(.325+i*.05,2.13+i*.03,.004).p,h=a.clone().add(e).multiplyScalar(.5);h.y+=.012;tubo(b,[a,h,e],.004,.004,'#14100c')}}
  // pelo su nuca e guance
  for(let i=0;i<(st>2?46:58);i++){const u=R(.06,.36),a=R(-.5,PI+.5),q=at(u,a,-.006);if(st>1&&Math.sin(a)>.35)continue;ciuffo(b,q.p,q.n.clone().multiplyScalar(.5).add(new V3(0,-.35,-1)),R(.06,.11),R(.014,.022),C(T.p).lerp(C(T.d),R(0,.8)))}
  for(let i=0;i<14;i++){const s=i%2?1:-1;ciuffo(b,new V3(s*R(.03,.05),-.1,R(.12,.3)),new V3(s*.25,-1,-.5),R(.05,.08),.014,C(T.f).lerp(C(T.p),R(0,.6)))}
  if(st>1)elmo(b,st,T,at);if(st===5)corona(b);return b.build()}
// teschio con corna calzato come un elmo
function elmo(b,st,T,at){const re=st===5,o=C(re?ORO:OS),s2=C(re?'#8a5c14':OSC),m=re?[215,150]:[0,70],k=re?FERRO:OSSO;
  loft(b,[[0,.06,-.15,.07,.07],[0,.068,-.1,.14,.125],[0,.072,-.02,.168,.146],[0,.076,.06,.162,.138],[0,.066,.13,.12,.108],[0,.045,.2,.066,.07],[0,.03,.27,.03,.052]],{n:13,s:14,a0:.36,a1:PI-.36,d:(q,u,a)=>(Math.sin(a)>.96?.012:0)+(Math.abs(Math.cos(a))>.8?.006:0),
    c:(q,u,a)=>{if(((Math.abs(q.x)-.088)/.058)**2+((q.y-.1)/.05)**2<1&&q.z>.06)return null;return[o.clone().lerp(s2,Math.max(0,Math.min(1,.4+wv(q.x*1.4,q.y,q.z*1.5)*.35))),k,m]}});
  mat(b,k,m);for(const s of[1,-1]){tubo(b,[[s*.03,.135,.17],[s*.09,.168,.145],[s*.155,.13,.075]],.02,.012,o);tubo(b,[[s*.155,.09,.08],[s*.15,.03,.05],[s*.125,-.02,.05]],.018,.008,s2);
    const h=[[s*.1,.17,-.03],[s*.19,.25,-.09],[s*.25,.36,-.08],[s*.24,.47,0]];mat(b,OSSO,[0,90]);tubo(b,h,.044,.006,re?'#efe2ba':OS);const c=new THREE.CatmullRomCurve3(h.map(p=>new V3(...p)));for(let i=0;i<6;i++){const u=.08+i*.12,q=c.getPoint(u),g=new THREE.TorusGeometry(.043*(1-u*.86),.006,3,8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),c.getTangent(u)));b.add(g,re&&i<2?ORO:OSC,q.x,q.y,q.z)}
    mat(b,k,m);b.tor(.046,.014,re?ORO:'#7d6c46',s*.105,.175,-.033,1.2,s*.6)}
  mat(b,OSSO);for(let i=0;i<5;i++)b.cone(.014,.05+.02*(i%2),re?ORO:OS,0,.225-.008*Math.abs(i-1),-.09+i*.045,-.4);
  mat(b,PELLE,[0,60]);tubo(b,[[.03,.215,.02],[.06,.2,.06],[.05,.18,.11]],.004,.002,'#2a1c10');tubo(b,[[.06,.2,.06],[.09,.185,.05]],.003,.001,'#2a1c10')}
function corona(b){mat(b,FERRO,[225,165]);b.cyl(.118,.108,.05,ORO,0,.245,-.03).tor(.119,.011,'#f0bc48',0,.27,-.03,PI/2).tor(.111,.013,'#f0bc48',0,.222,-.03,PI/2);for(let i=0;i<8;i++){const a=i*PI/4,x=Math.sin(a)*.118,z=Math.cos(a)*.118-.03,h=i%2?.055:.095;mat(b,FERRO,[225,165]);b.cone(.024,h,ORO,x,.27+h/2,z,Math.cos(a)*.12,0,-Math.sin(a)*.12).sph(.013,'#ffd878',x*1.05,.275+h,z*1.05);b.mr=null;b.add(new THREE.OctahedronGeometry(.013),i%2?'#ff2848':'#3aa8ff',x*1.04,.246,(z+.03)*1.04-.03,0,0,0,1.3)}mat(b,STOFFA);b.ell(.098,.06,.098,'#5a1220',0,.265,-.03)}
function orecchio(st,T,s){const b=new B(),p=C(T.d),e=C(T.p),i=C('#7a4a44'),f=(q,u,a)=>Math.cos(a)*s<-.15&&u>.08&&u<.9?[i.clone().lerp(e,.3),PELLE]:[p.clone().lerp(e,.35+.3*Math.sin(u*9+a)),FUR];
  const at=loft(b,[[-s*.02,.03,0,.012,.02],[s*.02,.02,0,.022,.05],[s*.055,-.06,.006,.022,.08],[s*.06,-.16,.012,.02,.098],[s*.05,-.25,.02,.017,.08],[s*.04,-.305,.028,.012,.04],[s*.038,-.325,.03,.003,.004]],{n:11,s:10,c:f,d:(q,u,a)=>(Math.sin(a)>.75?-.03*Math.max(0,Math.sin(u*17+s)):0)+(Math.sin(a)<-.8&&u>.4&&u<.6&&s>0?-.045:0)});
  for(let k=0;k<20;k++){const q=at(R(.35,.95),R(0,6.28),-.004);ciuffo(b,q.p,new V3(q.n.x*.3,-1,q.n.z*.4),R(.04,.075),.012,p.clone().lerp(e,R(0,.7)))}
  if(st>0&&s>0){mat(b,FERRO,[210,160]);b.tor(.02,.0045,st===5?ORO:FE,s*.055,-.24,.085,0,.3)}return b.build()}
function zampa(st,T,dietro){const b=new B(),p=C(T.p),d=C(T.d),f=C(T.f),c=(q,u)=>[p.clone().lerp(d,Math.max(0,.6-u)).lerp(f,Math.max(0,u*1.5-.6)),FUR];
  const at=loft(b,dietro?[[0,.1,-.02,.02,.03],[0,.07,-.01,.068,.095],[0,-.01,.012,.066,.088],[0,-.08,.0,.048,.055],[0,-.14,-.035,.034,.036],[0,-.2,-.012,.034,.036],[0,-.235,.0,.03,.03]]:[[0,.1,0,.02,.03],[0,.06,0,.066,.08],[0,-.02,.002,.06,.066],[0,-.1,-.006,.044,.045],[0,-.16,.0,.038,.038],[0,-.21,.006,.038,.038],[0,-.24,.01,.03,.03]],{n:10,s:10,c});
  mat(b,FUR);b.ell(.05,.032,.06,T.f,0,-.228,.03);for(let i=0;i<4;i++){const x=(i-1.5)*.025,z=.078+(i%3?.012:0);mat(b,FUR);b.ell(.0165,.02,.028,T.f,x,-.232,z);mat(b,OSSO,[0,150]);b.add(taper([[x,-.226,z+.018],[x,-.228,z+.04],[x,-.246,z+.052]],.008,.002),'#2a211a')}
  for(let i=0;i<22;i++){const q=at(R(.1,.8),R(2.6,6.8),-.004);ciuffo(b,q.p,new V3(q.n.x*.4,-1,q.n.z*.5-.3),R(.035,.07),.012,C(T.p).lerp(C(T.d),R(0,.8)))}
  if(st>1){const re=st===5;mat(b,re?FERRO:OSSO,re?[215,150]:[0,70]);b.cyl(.05,.045,.07,re?ORO:OS,0,-.135,-.004).tor(.05,.008,re?'#f0bc48':OSC,0,-.1,-.004,PI/2).tor(.047,.008,re?'#f0bc48':OSC,0,-.17,-.002,PI/2);b.cone(.013,.05,re?ORO:OS,0,-.13,.058,1.3)}return b.build()}
function osso(T){const b=new B();mat(b,OSSO,[0,80]);loft(b,[[0,.09,-.01,.02,.03],[0,.05,0,.06,.08],[0,0,.012,.05,.06],[0,-.03,.012,.03,.036],[0,-.045,.01,.01,.01]],{n:7,s:10,c:(q,u)=>u>.62?[C(CARNE),PELLE,[0,140]]:[C(T.p).lerp(C(T.d),.4),FUR],d:(q,u,a)=>u>.4?.012*Math.sin(a*5):0});
  mat(b,OSSO,[0,80]);b.sph(.028,OS,.014,-.05,.012).sph(.028,OS,-.014,-.05,.012);tubo(b,[[.01,-.05,.01],[.013,-.11,-.02],[.008,-.18,-.022]],.016,.013,OS);tubo(b,[[-.014,-.05,.0],[-.02,-.11,-.032],[-.012,-.18,-.026]],.008,.007,OSC);b.sph(.022,OS,.008,-.185,-.02).sph(.018,OSC,-.012,-.19,-.02).ell(.024,.018,.04,OS,0,-.215,.0);
  for(let i=0;i<4;i++){const x=(i-1.5)*.021;tubo(b,[[x*.5,-.215,.01],[x,-.212,.05],[x*1.2,-.232,.085]],.0085,.006,OS);b.sph(.009,OSC,x,-.212,.05);b.add(taper([[x*1.2,-.232,.085],[x*1.2,-.236,.1],[x*1.2,-.248,.108]],.006,.0015),'#4a3a26')}
  for(let i=0;i<14;i++){const a=i*.45;ciuffo(b,new V3(Math.cos(a)*.05,-.0,Math.sin(a)*.058+.01),new V3(Math.cos(a)*.2,-1,Math.sin(a)*.2),R(.04,.07),.014,C(T.d).lerp(C(T.p),R(0,.8)))}return b.build()}
function coda(st,T){const b=new B(),p=C(T.p),d=C(T.d),at=loft(b,[[0,-.03,.06,.03,.03],[0,0,0,.048,.045],[0,.05,-.12,.034,.034],[0,.13,-.22,.026,.026],[0,.22,-.28,.018,.018],[0,.25,-.295,.003,.003]],{n:9,s:8,c:(q,u)=>[p.clone().lerp(d,.3+.4*Math.sin(u*14)*.5),FUR]});
  for(let i=0;i<36;i++){const q=at(R(.15,.93),R(0,6.28),-.004);ciuffo(b,q.p,q.t.clone().addScaledVector(q.n,.4).add(new V3(0,-.35,0)),R(.05,.1),.013,C(T.p).lerp(C(T.d),R(0,.9)))}
  mat(b,OSSO,[0,80]);for(let i=0;i<5;i++){const y=.235+i*.029,z=-.29-i*.004+i*i*.004,r=.021-i*.0024;b.ell(r,r*.9,r,OS,0,y,z).cone(r*.5,r*2,OSC,0,y,z-r*1.2,-1.6)}
  if(st>3)for(let i=0;i<7;i++)fiamma(b,[0,.16+i*.035,-.24-i*.01],[R(-.5,.5),1,-.6],.13+.02*(i%3),T.g);return b.build()}
function fiamma(b,p,d,l,g){const D=new V3(...d).normalize().multiplyScalar(l),s=R(-.25,.25)*l;b.mr=null;b.tx(0);b.add(taper([p,[p[0]+D.x*.4+s,p[1]+D.y*.4,p[2]+D.z*.5],[p[0]+D.x*.8-s*.6,p[1]+D.y*.8,p[2]+D.z*.8],[p[0]+D.x+s*.4,p[1]+D.y*1.15,p[2]+D.z]],l*.2,.002),g,0,0,0,0,0,0,1.25)}
const CORPO=[[0,.42,-.68,.01,.01],[0,.415,-.655,.085,.08],[0,.395,-.57,.158,.15],[0,.385,-.43,.176,.165],[0,.395,-.25,.16,.148],[0,.405,-.05,.156,.146],[0,.392,.14,.172,.17],[0,.375,.32,.188,.196],[0,.39,.46,.158,.178],[0,.42,.56,.085,.11],[0,.43,.6,.01,.01]];
function corpo(st,T){const b=new B(),p=C(T.p),d=C(T.d),f=C(T.f),mr=C(MARCIO),ca=C(CARNE);
  const E=q=>((q.z-.0)/.2)**2+((q.y-.375)/.095)**2,fer=q=>q.x>.03&&E(q)<1+.18*wv(q.x,q.y*2,q.z*2.2);
  const at=loft(b,CORPO,{n:34,s:24,d:(q,u,a)=>(fer(q)?-.045*Math.min(1,1.4-E(q)):0)+.007*wv(q.x*.7,q.y*.7,q.z*.6)+(Math.sin(a)>.97?.012+.006*Math.sin(q.z*62):0)+(Math.abs(q.z+.42)<.15&&Math.abs(Math.cos(a))>.6?.018:0)+(Math.abs(q.z-.36)<.13&&Math.abs(Math.cos(a))>.6?.016:0),
    c:(q,u,a)=>{if(fer(q))return[ca.clone().multiplyScalar(E(q)<.55?.32:.9),PELLE,[0,150]];if(q.x>0&&E(q)<1.5)return[C('#8a3a34').lerp(p,.35),PELLE,[0,90]];const n=wv(q.x+2,q.y,q.z*.9+.4);if(st<4&&n>1.08)return[mr.clone().lerp(C('#8a9a50'),Math.max(0,Math.min(1,n-1.1))),PELLE,[0,80]];
      return[p.clone().lerp(d,Math.max(0,Math.sin(a))**2*.75).lerp(f,Math.max(0,-Math.sin(a)-.25)*.9),FUR]}});
  const onb=(z,a,off)=>{let u=(z+.68)/1.28;for(let k=0;k<5;k++)u=Math.max(0,Math.min(1,u+(z-at(u,a).p.z)/1.28));return at(u,a,off)};
  // costole e viscere nella ferita
  mat(b,OSSO,[0,90]);for(let i=0;i<5;i++){const z=-.135+i*.068,l=[];for(let j=0;j<5;j++){const a=.62-j*.33,e=onb(z+.012*j,a,0);l.push([Math.cos(a)*.17,.395+Math.sin(a)*.155,z+.01*j])}if(i===3)l.length=3;tubo(b,l,.0145,.011,i%2?OS:'#e4d9b4')}
  mat(b,PELLE,[0,190]);b.ell(.05,.045,.07,'#8a2430',.1,.36,.03).ell(.04,.03,.06,'#5a1420',.105,.33,-.07);b.mr=null;b.ell(.03,.028,.036,T.g,.1,.385,-.02,0,0,0,1.15);
  mat(b,PELLE,[0,130]);{const l=[];for(let i=0;i<=16;i++){const a=i/16*6.283,k=1.03+.09*Math.sin(a*5),z=Math.cos(a)*.2*k,y=.375+Math.sin(a)*.097*k,aa=Math.asin(Math.max(-1,Math.min(1,(y-.395)/.16)));l.push(onb(z,aa,.004).p.toArray())}for(let i=0;i<16;i+=2)tubo(b,[l[i],l[i+1],l[Math.min(16,i+2)]],.011+.004*(i%4),.01,i%4?'#8c3230':'#6a2422')}
  // vertebre che affiorano
  mat(b,OSSO,[0,80]);if(st<2)for(let i=0;i<8;i++){const q=onb(-.44+i*.1,PI/2,0).p;b.ell(.024,.02,.03,OS,0,q.y,q.z);tubo(b,[[0,q.y,q.z],[0,q.y+.035,q.z-.02],[0,q.y+(st?.095:.06),q.z-(st?.055:.03)]],.013,.003,i%2?OS:OSC)}
  // cucitura sul fianco sinistro
  mat(b,CUOIO);{const l=[];for(let i=0;i<8;i++)l.push(onb(-.06+i*.045,2.75+.12*Math.sin(i*1.3),.002).p);tubo(b,l,.008,.006,'#5a1a18');for(let i=0;i<6;i++){const z=-.045+i*.05,a=2.75+.12*Math.sin((i+.4)*1.15),e=onb(z,a-.17,.004).p,g=onb(z+.012,a+.17,.004).p,h=e.clone().add(g).multiplyScalar(.5);h.x-=.016;tubo(b,[e,h,g],.0055,.0055,'#1a120c')}}
  // coperta logora da negromante, bordo e cinghie
  const Z0=st===5?-.62:-.5,Z1=st===5?.3:-.17,hem=st===5?-.35:.12,s0=C(T.s),o0=C(T.o),MO=st===5?[215,150]:[0,60];
  const L=[];for(let i=0;i<=8;i++){const z=Z0+(Z1-Z0)*i/8,q=onb(z,0,0).p,w=onb(z,PI/2,0).p,y=(w.y+onb(z,-PI/2,0).p.y)/2;L.push([0,y,z,Math.abs(q.x)+.016,w.y-y+(st===5?.004:.016)])}
  loft(b,L,{n:14,s:22,a0:hem,a1:PI-hem,d:(q,u,a)=>.005*Math.sin(a*11+u*3)+.006,c:(q,u,a)=>{const e=Math.min(a-hem,PI-hem-a);if(st<5&&e<.2&&Math.sin(u*31+(a<1.57?1:4))*.5+Math.sin(u*13)*.4>e*7)return null;if(u<.07||u>.93||(st===5&&e<.14))return[o0.clone(),st===5?FERRO:CUOIO,MO];return[s0.clone().multiplyScalar(.75+.35*Math.sin(a*11+u*3)**2),STOFFA]}});
  mat(b,0);b.mr=null;for(const s of[0,1]){const a=s?PI-.72:.72,z=(Z0+Z1)/2-(st===5?.16:0),q=(dz,da)=>onb(z+dz,a+da,.026).p;for(const l of[[[-.06,0],[0,-.22],[.06,0]],[[-.06,0],[0,.22],[.06,0]],[[0,-.1],[0,0],[0,.1]]])b.add(taper(l.map(e=>q(...e).toArray()),.005,.005),T.g,0,0,0,0,0,0,1.15)}
  const cinghia=(z,w)=>{const l=[];for(let i=0;i<=16;i++)l.push(onb(z,i/16*PI*2,.024).p);mat(b,CUOIO,[0,90]);for(let i=0;i<16;i++){const e=l[i],g=l[i+1],m=e.clone().add(g).multiplyScalar(.5),h=e.distanceTo(g);b.add(new THREE.BoxGeometry(h*1.12,.012,w),'#4a2c1a',m.x,m.y,m.z,0,0,Math.atan2(g.y-e.y,g.x-e.x))}const q=onb(z,-.1,.034).p;mat(b,FERRO,[210,160]);for(const[y,x,hh,ww]of[[.03,0,.012,w*1.3],[-.03,0,.012,w*1.3],[0,w*.62,.07,.011],[0,-w*.62,.07,.011]])b.add(new THREE.BoxGeometry(.014,hh,ww),st===5?ORO:FE,q.x,q.y+y,q.z+x);for(let i=0;i<7;i++){const e=onb(z,.5+i*.36,.034).p;b.sph(.011,st===5?ORO:FE,e.x,e.y,e.z)}};cinghia(st===5?-.22:-.24,.05);if(st>0)cinghia(.24,.05);
  // pelo: spalle, petto, cosce, ventre
  for(let i=0;i<150;i++){const k=i%5,z=k<2?R(.2,.54):k===2?R(-.64,-.5):R(-.45,.45),a=k<2?R(0,6.28):k===2?R(0,6.28):R(3.5,5.9);const q=onb(z,a,-.008);if(fer(q.p)||E(q.p)<1.6&&q.p.x>0)continue;ciuffo(b,q.p,q.n.clone().multiplyScalar(.4).add(new V3(0,-.45*(1-Math.sin(a)*.6),-1)),R(.06,.12),R(.014,.024),C(k>2?T.f:T.p).lerp(C(T.d),R(0,.8)))}
  if(st===1||st===3)for(let i=0;i<26;i++){const q=onb(-.02+i*.021,PI/2+R(-.25,.25),0);ciuffo(b,q.p,new V3(R(-.3,.3),1,-.8),R(.1,.16),.02,C(T.d).lerp(C(T.p),R(0,.5)))}
  // colli e collari
  for(const s of st>2?[0,1,-1]:[0]){const x=s*.21,tx=s*.29,ty=s?.5:.6,tz=s?.55:.62,k=s?.86:1,P=[[x*.3,.38,.36,.1,.12],[x*.7,.44,.47,.132*k,.15*k],[tx*.9,ty-.05,tz-.02,.108*k,.115*k],[tx,ty+.06,tz+.04,.095*k,.1*k]],n=loft(b,P,{n:7,s:14,c:(q,u,a)=>[p.clone().lerp(d,.35+.3*Math.sin(a)).lerp(f,Math.max(0,-Math.sin(a)-.2)*.8),FUR]});
    for(let i=0;i<34;i++){const q=n(R(.3,.8),R(0,6.28),-.006);ciuffo(b,q.p,q.n.clone().multiplyScalar(.6).add(new V3(0,-.8,-.6)),R(.07,.12),.02,C(T.p).lerp(C(i%3?T.d:T.f),R(0,.7)))}
    const l=[];for(let i=0;i<=16;i++)l.push(n(.66,i/16*6.2832,.018));for(let i=0;i<16;i++){const e=l[i].p,g=l[i+1].p,m=e.clone().add(g).multiplyScalar(.5),X=g.clone().sub(e),h=X.length(),Tn=l[i].t.clone(),N=Tn.clone().cross(X.normalize()).normalize(),M=new THREE.Matrix4().makeBasis(X,N,Tn.crossVectors(X,N));mat(b,CUOIO,[0,100]);const bx=new THREE.BoxGeometry(h*1.15,.016,.05).applyMatrix4(M);b.add(bx,st>3?'#1c1614':'#6a1f1a',m.x,m.y,m.z);
      if(i%2===0){const w=l[i].n;mat(b,FERRO,[215,165]);if(st>0){const g2=new THREE.ConeGeometry(.015,st>1?.085:.07,5,1,true).translate(0,.036,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,w));b.add(g2,st===5?ORO:FE,e.x,e.y,e.z)}else b.sph(.0115,FE,e.x+w.x*.01,e.y+w.y*.01,e.z+w.z*.01)}}
    const q=n(.66,-PI/2,.03).p;mat(b,FERRO,[215,165]);b.tor(.018,.005,st===5?ORO:FE,q.x,q.y-.012,q.z+.01);const tz2=q.z+.018,ty2=q.y-.06;mat(b,OSSO,[0,90]);b.ell(.036,.034,.03,OS,q.x,ty2,tz2).box(.036,.024,.026,OS,q.x,ty2-.034,tz2+.004);b.tx(0);for(const e of[1,-1])b.ell(.011,.012,.008,'#120a08',q.x+e*.014,ty2-.002,tz2+.026);b.mr=null;for(const e of[1,-1])b.sph(.005,T.g,q.x+e*.014,ty2-.002,tz2+.032,0,0,0,1.3);mat(b,OSSO);for(let i=0;i<4;i++)b.add(new THREE.PlaneGeometry(.003,.014),'#2a1c10',q.x-.011+i*.0075,ty2-.04,tz2+.018)}
  if(st>2){mat(b,FERRO,[200,140]);for(const s of[1,-1])for(let i=0;i<9;i++){const q=onb(.34-i*.055,PI/2-s*(.62+.05*Math.sin(i)),.03).p;b.tor(.022,.0065,st===5?ORO:'#6c7078',q.x,q.y,q.z,i%2?PI/2:.3,PI/2,0)}}
  if(st>1)corazza(b,st,T,onb);
  if(st>3){for(let i=0;i<30;i++){const a=PI/2+R(-1,1),q=onb(R(.3,.5),a,0).p;fiamma(b,q.toArray(),[Math.cos(a)*.7,1,-.8],R(.16,.3),T.g)}
    b.mr=null;b.tx(0);for(const s of[0,1])for(let i=0;i<5;i++){const a=s?PI-.05:.05-(i>1&&i<4?.95:0),z=-.42+i*.19,l=[];for(let j=0;j<5;j++)l.push(onb(z+.03*Math.sin(j*2+i),a+(s?1:-1)*(j-2)*.16,.004).p);b.add(taper(l.map(q=>q.toArray()),.008,.002),T.g,0,0,0,0,0,0,1.25)}}
  return b.build()}
// piastre d'osso (d'oro per il re), modellate e sovrapposte
function corazza(b,st,T,onb){const re=st===5,k=re?FERRO:OSSO,m=re?[215,150]:[0,75],o=re?ORO:OS,o2=re?'#8a5c14':OSC;
  const piastra=(z,a,l,w,ap)=>{const q=onb(z,a,.012),n=q.n,X=new V3(0,0,1),S=n.clone().cross(X).normalize(),G=[];const N=6,H=5,pt=(i,j)=>{const u=i/N*2-1,v=j/H*2-1,g=1-.28*v*v-.1*Math.max(0,-u);return q.p.clone().addScaledVector(X,u*l*g*(1-.12*v*v)).addScaledVector(S,v*w*(1-.45*Math.max(0,-u)**2)).addScaledVector(n,ap*(1-u*u*.9)*(1-v*v)+(j===2||j===3?.007:0)-.004)};
    for(let i=0;i<N;i++)for(let j=0;j<H;j++){const A=pt(i,j),B0=pt(i+1,j),D=pt(i+1,j+1),E=pt(i,j+1);G.push(A.toArray(),B0.toArray(),D.toArray(),A.toArray(),D.toArray(),E.toArray())}mat(b,k,m);const g=new THREE.BufferGeometry();const P=[];for(let i=0;i<G.length;i+=3){const[x,y,z]=[G[i],G[i+1],G[i+2]];P.push(...x,...y,...z,...x,...z,...y)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();b.add(g,o,0,0,0);
    const bd=[];for(let i=0;i<=N;i++)bd.push(pt(i,0));for(let j=1;j<=H;j++)bd.push(pt(N,j));for(let i=N-1;i>=0;i--)bd.push(pt(i,H));for(let i=0;i<bd.length-2;i+=2)b.add(taper([bd[i],bd[i+1],bd[i+2]].map(p=>p.toArray()),.008,.008),o2);return q};
  // spalle e fianchi
  for(const s of[0,1]){const A=e=>s?PI-e:e;for(const[z,a,l,w]of[[.4,.42,.1,.115],[.3,.2,.1,.115],[-.4,.32,.105,.115],[-.52,.18,.09,.1]]){const q=piastra(z,A(a),l,w,.035);mat(b,OSSO,[0,90]);const n=q.n;b.add(taper([q.p.clone().addScaledVector(n,.03).toArray(),q.p.clone().addScaledVector(n,.09).add(new V3(0,.03,-.02)).toArray(),q.p.clone().addScaledVector(n,.13).add(new V3(0,.09,-.06)).toArray()],.022,.003),re?'#efe2ba':OS);mat(b,FERRO,[215,150]);const t=new THREE.TorusGeometry(.024,.006,3,8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),n)),c=q.p.clone().addScaledVector(n,.034);b.add(t,re?'#f0bc48':'#6f6248',c.x,c.y,c.z)}}
  // spina dorsale a vertebre con creste
  for(let i=0;i<9;i++){const q=onb(-.5+i*.108,PI/2,.012).p,h=.1+.05*Math.sin(i/8*PI);mat(b,k,m);b.ell(.05,.028,.05,o,0,q.y,q.z).ell(.03,.032,.034,o2,0,q.y+.012,q.z);mat(b,OSSO,[0,90]);b.add(taper([[0,q.y+.01,q.z],[0,q.y+h*.55,q.z-.015],[0,q.y+h,q.z-.07]],.024,.003),re?'#efe2ba':OS);for(const s of[1,-1])b.add(taper([[s*.03,q.y,q.z],[s*.065,q.y+.012,q.z-.012],[s*.088,q.y-.006,q.z-.03]],.012,.004),o2)}
  if(re){b.mr=null;b.tx(0);for(const s of[1,-1])b.add(new THREE.OctahedronGeometry(.026),'#ff2848',s*.2,.47,.4,0,0,0,1.25)}}
// ali: ossa articolate e membrana venata, con il bordo consumato
function ala(st,T,s){const b=new B(),re=st===5,SP=[0,0,0],GO=[s*.2,.3,-.06],PO=[s*.42,.5,-.02],D=[[s*.98,.5,-.22],[s*.95,.24,-.34],[s*.74,.04,-.38],[s*.44,-.06,-.34]],v=p=>new V3(...p),mem=C(re?'#5a1c9a':'#17614a'),me2=C(re?'#26083f':'#07241b');
  mat(b,OSSO,[0,90]);tubo(b,[SP,[s*.08,.18,-.06],GO],.034,.024,OS);tubo(b,[GO,[s*.32,.43,-.05],PO],.024,.019,OS);b.sph(.034,OS,...GO).sph(.03,OS,...PO).sph(.038,OS,...SP);tubo(b,[PO,[s*.44,.58,.03],[s*.41,.61,.1]],.017,.002,re?ORO:OSC);
  const K=[];for(const q of D){const m=v(PO).lerp(v(q),.5).add(new V3(0,.05,0));K.push(new THREE.CatmullRomCurve3([v(PO),m,v(q)]));mat(b,OSSO,[0,90]);tubo(b,[PO,m,q],.015,.004,OS);b.sph(.016,OSC,m.x,m.y,m.z)}
  K.push(new THREE.CatmullRomCurve3([v(PO),v(GO).lerp(v([s*.1,.05,-.2]),.4),v([s*.1,-.02,-.2])]));
  const M=[],n=8,w=6;for(let e=0;e<4;e++){const q=(i,j)=>{const t=j/w,cut=1-.26*Math.sin(t*PI)-(st===4?.05*Math.sin(t*19+e*3):.0),u=i/n*cut,p=K[e].getPoint(u).lerp(K[e+1].getPoint(u),t);p.y-=.05*Math.sin(t*PI)*u;return p};for(let i=0;i<n;i++)for(let j=0;j<w;j++){const h=st===4&&((e===1&&i===6&&j>1&&j<4)||(e===2&&i===7&&j===4)||(e===0&&i===5&&j===3));if(h)continue;M.push([q(i,j),q(i+1,j),q(i+1,j+1)],[q(i,j),q(i+1,j+1),q(i,j+1)])}
    mat(b,re?FERRO:PELLE,re?[215,150]:[0,60]);const l=[];for(let j=0;j<=6;j++)l.push(q(n,j/6*w).toArray());tubo(b,l,.008,.007,re?ORO:'#0d3a2b');b.mr=null;b.tx(0);b.add(taper([q(1,3),q(4,4),q(8,3.2)].map(p=>p.toArray()),.0045,.0015),T.g,0,0,0,0,0,0,1.15)}
  for(const t of M){const nn=new V3().subVectors(t[1],t[0]).cross(new V3().subVectors(t[2],t[0])).normalize();for(const[f,o]of[[1,[0,1,2]],[-1,[0,2,1]]])for(const i of o){const p=t[i],h=Math.min(1,p.distanceTo(v(PO))/.55),c=mem.clone().lerp(me2,1-h*.8);b.p.push(p.x,p.y,p.z);b.n.push(nn.x*f,nn.y*f,nn.z*f);b.c.push(c.r,c.g,c.b);b.m.push(0,70);b.k.push(PELLE)}}
  return b.build()}
// ombra: una sagoma semplice, invisibile, al posto di tutto il pelo
const OMBRA=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const sagoma=st=>{const b=new B(),c=()=>[C('#000'),0];loft(b,[[0,.4,-.66,.05,.05],[0,.39,-.4,.18,.17],[0,.4,.1,.17,.17],[0,.38,.4,.17,.19],[0,.62,.66,.1,.1]],{n:6,s:8,c});for(const[x,y,z]of st>2?[[0,.74,.72],[.32,.63,.64],[-.32,.63,.64]]:[[0,.74,.72]])b.ell(.17,.15,.17,'#000',x,y,z).ell(.07,.06,.17,'#000',x*1.2,y-.05,z+.27);for(const x of[.115,-.115])for(const z of[.37,-.45])b.cyl(.05,.05,.24,'#000',x,.14,z);tubo(b,[[0,.46,-.62],[0,.58,-.82],[0,.76,-.9]],.04,.015,'#000');return b.build()};
const FATTI={};
const pezzi=st=>FATTI[st+(Q.lite?'l':'')]??=(()=>{LT=Q.lite;const T=TAV[st],g={b:corpo(st,T),h:testa(st,T),el:orecchio(st,T,1),er:orecchio(st,T,-1),f:zampa(st,T,false),r:zampa(st,T,true),o:osso(T),t:coda(st,T),s:sagoma(st)};if(st>3){g.al=ala(st,T,1);g.ar=ala(st,T,-1)}return g})();
export class Bassotto{constructor(st=0){this.st=st;const G=pezzi(st),o=this.obj=new THREE.Group(),I=this.in=new THREE.Group();o.add(I);I.scale.setScalar([1.32,1.38,1.5,1.55,1.66,1.78][st]);const a=(g,x,y,z,to=I)=>{const m=new THREE.Mesh(g,MAT.base);m.position.set(x,y,z);to.add(m);return m},te=(x,y,z,k)=>{const h=a(G.h,x,y,z);h.scale.set(k*1.14,k*1.14,k*1.02);const r=[h,a(G.el,.125,.115,-.02,h),a(G.er,-.125,.115,-.02,h)];return r};
    a(G.b,0,0,0);const sg=a(G.s,0,0,0);sg.material=OMBRA;sg.castShadow=true;const c=te(0,.68,.68,1);this.h=c[0];this.ears=[c[1],c[2]];this.hs=[];if(st>2)for(const s of[1,-1]){const t=te(s*.32,.575,.6,.84);this.hs.push([t[0],s]);this.ears.push(t[1],t[2])}
    this.tail=a(G.t,0,.46,-.62);this.legs=[a(G.f,.115,.255,.37),a(G.f,-.115,.255,.37),a(G.r,.115,.255,-.45),a(G.o,-.115,.255,-.45)];this.ali=st>3?[a(G.al,.1,.52,.2),a(G.ar,-.1,.52,.2)]:null;if(this.ali)for(const l of this.ali)l.castShadow=true;for(const l of this.legs)l.scale.set(1.08,.84,1.08);this.y0=-.041*I.scale.y;I.position.y=this.y0;o.add(shadowBlob(.55));this.t=Math.random()*9}
  anim(dt,mv,bite=0){this.t+=dt;const w=this.t*17,s=Math.sin(w);this.legs.forEach((l,i)=>l.rotation.x=mv?Math.sin(w+(i===0||i===3?0:PI))*.8:0);this.in.position.y=this.y0+(mv?Math.abs(s)*.05:0);this.in.rotation.x=mv?Math.sin(w*.5)*.04:0;this.in.rotation.z=mv?Math.sin(w)*.03:0;
    this.tail.rotation.set(0,0,Math.sin(this.t*(mv?20:11))*.5);const k=mv?Math.abs(s)*.5:.05*Math.sin(this.t*2);this.ears.forEach((e,i)=>e.rotation.z=(i%2?-1:1)*(.1+k));const m=bite>0?Math.sin(Math.min(1,bite/.3)*PI):0;
    this.h.rotation.set(m?.7*m:mv?.05:.16+.05*Math.sin(this.t*1.7),mv?0:.24*Math.sin(this.t*.8),mv?0:.12*Math.sin(this.t*.55));for(const[h,q]of this.hs)h.rotation.set(m?.75*m:.16+.08*Math.sin(this.t*2+q),q*.5+.16*Math.sin(this.t*1.1+q*2),q*-.08);
    if(this.ali)this.ali.forEach((l,i)=>l.rotation.set(0,0,(i?-1:1)*((mv?.35*Math.sin(w*.6):.12*Math.sin(this.t*2.2))-.05)))}}
