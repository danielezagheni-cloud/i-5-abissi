// Denni, il cetriolo supereroe: corpo rigido sull'osso del petto, arti a pezzi sulle ossa del kit.
import * as THREE from 'three';
const V=THREE.Vector3,G1='#4fa63c',G2='#79c95a',G3='#2f7f2c',RED='#d8281e',RD2='#8e1512',YE='#f6b91c',INK='#14251a';
const Y0=-.6,Y1=1.3,H=Y1-Y0;
// raggio del cetriolo all'altezza y
const rad=y=>{const t=(y-Y0)/H,e=t<.2?Math.sqrt(Math.max(0,1-((.2-t)/.2)**2)):t>.74?Math.sqrt(Math.max(0,1-((t-.74)/.26)**2)):1;return(.385+.045*Math.sin(t*Math.PI)-.02*t)*e};
const lathe=()=>{const p=[];for(let i=0;i<=26;i++){const y=Y0+H*i/26;p.push(new THREE.Vector2(Math.max(.001,rad(y)),y))}return new THREE.LatheGeometry(p,28)};
// macchia incollata alla superficie: u angolo (0 = davanti), da lo(u) a hi(u), sporge di d
function patch(a0,a1,lo,hi,d,nu=20,nv=8){const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=a0+(a1-a0)*i/nu,y=lo(a)+(hi(a)-lo(a))*j/nv,e=j===0||j===nv||i===0||i===nu?-.015:d,r=rad(y)+e;p.push(Math.sin(a)*r,y,Math.cos(a)*r)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=i*(nv+1)+j;ix.push(k,k+nv+1,k+1,k+1,k+nv+1,k+nv+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const on=(a,y,d=0)=>{const r=rad(y)+d;return[Math.sin(a)*r,y,Math.cos(a)*r]};
const tubo=(pts,r,n=14)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,7);
export function denniParts(L,{B,BN,M4,AC,MT,taper}){
  const a=L.armatura,H0=L.elmo,G=L.guanti,S=L.stivali,W=L.arma||{q:0,t:0,b:0},o=[],hot=i=>i&&i.q>=3?1.8:1,trim=i=>i&&i.q>0?AC(i):YE,cape=RED;
  const b=new B().wet(175);
  b.add(lathe(),G1);
  for(let i=0;i<9;i++){const u=i*.698+.35,w=.1;if(i===4)continue;b.add(patch(u-w,u+w,()=>Y0+.12,()=>Y1-.1,.006,3,12),i%2?G2:'#68ba4c')}
  for(let i=0;i<46;i++){const u=i*.5698*6.2832,y=Y0+.18+(H-.4)*((i*.7549+.13)%1),f=Math.abs(Math.atan2(Math.sin(u),Math.cos(u)));if(f<.95&&y>-.12&&y<1.02)continue;const[x,yy,z]=on(u,y,.004);b.sph(.026+.01*(i%3),i%2?G3:G2,x,yy,z)}
  // copricapo secondo l'oggetto: 0 cappello da mago, 1 elmo, 2 elmo stregato (metà e metà), niente = foglia al vento
  const hq=hot(H0),CL=H0&&['#4b2a9a','#28509c','#8c2a5c','#1f6e5c','#2c2440'][H0.t||0],hb=H0?Math.min(2,H0.b):-1,ST=H0&&MT(H0)||'#aab4c0';
  const star=(x,y,z,s)=>{for(let i=0;i<5;i++){const a=i*1.2566;b.add(new THREE.ConeGeometry(s*.36,s*1.25,4),YE,x-Math.sin(a)*s*.5,y+Math.cos(a)*s*.5,z,0,0,a,1.8)}};
  const punta=(y,r)=>{b.tx(4).wet(40).add(taper([[0,y,-.05],[0,y+.22,-.07],[.02,y+.44,-.12],[.1,y+.62,-.24],[.2,y+.68,-.36]],r,.05),CL).tx(0).wet(120).sph(.07,'#b8ff5a',.22,y+.68,-.38,0,0,0,2.4)};
  if(hb===0){b.tx(4).wet(40).add(new THREE.CylinderGeometry(.6,.62,.035,28),CL,0,1.1,-.05,-.12);punta(1.08,.4);b.add(new THREE.TorusGeometry(.385,.035,6,26),trim(H0),0,1.15,-.055,Math.PI/2-.12,0,0,hq);star(0,1.33,.27,.09);star(-.21,1.42,.1,.05);star(.22,1.45,.06,.045)}
  if(hb>0){const R=rad(1)+.045,y=1;b.wet(190).tx(2).add(new THREE.SphereGeometry(1,24,10,0,6.3,0,Math.PI/2).scale(R,.36,R),ST,0,y,0).tx(0);b.wet(150).add(new THREE.TorusGeometry(R+.005,.038,6,30),trim(H0),0,y+.01,0,Math.PI/2,0,0,hq);
    for(let i=0;i<10;i++){const a=i*.628+.31;b.sph(.024,trim(H0),Math.sin(a)*(R+.03),y+.01,Math.cos(a)*(R+.03),0,0,0,hq)}
    for(const e of[1,-1])b.wet(190).add(patch(e>0?1.12:-1.72,e>0?1.72:-1.12,()=>.52,()=>1.02,.05,6,5),ST);
    if(hb===1){ // elmo: nasale d'oro e cresta rossa
      b.wet(150).add(taper([[0,1.02,R+.01],[0,1.2,R*.83],[0,1.34,R*.42],[0,1.375,0],[0,1.33,-R*.45],[0,1.16,-R*.87]],.032,.03),trim(H0),0,0,0,0,0,0,hq);b.wet(20);
      for(let i=0;i<9;i++){const a=-1.05+i*.27,yy=1+.37*Math.cos(a),zz=-Math.sin(a)*R;b.add(taper([[0,yy,zz],[0,yy+.17*Math.cos(a)+.03,zz-.17*Math.sin(a)-.05],[0,yy+.27*Math.cos(a),zz-.27*Math.sin(a)-.15]],.062,.02),i%2?RED:'#b8180e')}}
    else{ // elmo stregato: calotta d'acciaio, punta da mago, stella e corna
      punta(1.22,.31);b.add(new THREE.TorusGeometry(.325,.03,6,24),trim(H0),0,1.25,-.05,Math.PI/2,0,0,hq);star(0,1.42,.2,.08);star(.17,1.52,.05,.045);
      for(const e of[1,-1])b.wet(150).add(taper([[e*R*.86,1.12,.03],[e*(R+.15),1.19,.04],[e*(R+.2),1.36,.07]],.065,.01),'#efe2c0')}}
  if(hb<0){ // picciolo e foglia
    b.wet(60).add(taper([[0,1.26,0],[.01,1.4,.01],[.07,1.5,.03]],.085,.055),'#7a5a26').wet(120);
    for(const s of[1,-1])b.add(new THREE.SphereGeometry(1,12,8).scale(.17,.028,.085),G3,s*.17,1.34,.03,.15,s*.35,s*.35);
    b.add(tubo([[.05,1.45,.02],[.16,1.52,.05],[.2,1.43,.09],[.13,1.4,.1]],.014),G3)}
  if(hb===0)for(const s of[1,-1])b.wet(120).add(new THREE.SphereGeometry(1,12,8).scale(.15,.025,.075),G3,-.36+s*.08,1.2,.1,.15,s*.5,s*.4+.3);
  // maschera
  const mk=u=>Math.abs(u),hi=u=>.885+.05*Math.cos(u*2.6+Math.PI)*(mk(u)<1.1?1:0)+.03,lo=u=>.61+(mk(u)<.32?.07*(1-mk(u)/.32):0)+(mk(u)>.9?(mk(u)-.9)*.14:0);
  b.wet(110).add(patch(-1.75,1.75,lo,hi,.022,34,5),trim(H0),0,0,0,0,0,0,hot(H0));
  b.add(patch(1.7,4.6,u=>.74,u=>.86,.014,16,3),trim(H0));
  b.add(new THREE.SphereGeometry(1,10,8).scale(.09,.07,.06),trim(H0),0,.8,-rad(.8)-.03).add(taper([[0,.8,-.42],[.14,.74,-.52],[.25,.6,-.6]],.07,.02),trim(H0)).add(taper([[0,.8,-.42],[-.1,.68,-.55],[-.14,.5,-.62]],.07,.02),trim(H0));
  // occhi, sopracciglia
  for(const s of[1,-1]){const u=s*.36,[x,y,z]=on(u,.76,.005);b.wet(235).add(new THREE.SphereGeometry(1,16,12).scale(.115,.135,.06),'#f4f1e6',x,y,z,0,u,0);const[c,d,e]=on(u-.035,.755,.058);b.add(new THREE.SphereGeometry(1,12,10).scale(.06,.07,.03),INK,c,d,e,0,u,0);b.sph(.02,'#ffffff',c+.022,d+.03,e+.024,0,0,0,1.5);
    b.wet(40).add(tubo([on(s*.12,.945,.035),on(s*.36,s>0?1.0:.985,.045),on(s*.6,s>0?1.0:.95,.03)],.03,8),INK)}
  // sorriso storto con i denti
  const cy=u=>.47+.05*(u+.05)+.13*u*u;b.wet(90).add(patch(-.4,.44,u=>cy(u)-.115*Math.sqrt(Math.max(0,1-((u-.02)/.43)**2)),u=>cy(u)+.045,.012,18,6),'#4a1010').add(patch(-.35,.39,u=>cy(u)-.022,u=>cy(u)+.036,.03,16,3),'#f6f2e6');
  b.add(tubo([on(-.42,cy(-.42)+.045,.012),on(-.2,cy(-.2)+.05,.026),on(.02,cy(.02)+.05,.03),on(.24,cy(.24)+.05,.026),on(.46,cy(.46)+.06,.012)],.017),INK);
  // scudo con la D
  const sh=u=>Math.abs(u)/.5,sb=u=>-.2+.0*u+.3*(1-Math.sqrt(Math.max(0,1-sh(u)**2.2)));
  b.wet(140).add(patch(-.55,.55,u=>sb(u*.91)-.045,u=>.265+.02*Math.cos(u*6),.02,60,8),INK).add(patch(-.49,.49,sb,u=>.23+.02*Math.cos(u*6),.036,60,8),trim(a),0,0,0,0,0,0,a&&a.q>=3?1.5:1);
  const D=[[-.17,.15],[.02,.155],[.19,.1],[.235,.01],[.19,-.08],[.02,-.125],[-.17,-.12]];b.wet(130).add(tubo(D.map(([u,y])=>on(u,y,.045)),.036,24),RED).add(tubo([[-.17,.16],[-.17,.02],[-.17,-.13]].map(([u,y])=>on(u,y,.045)),.036,10),RED);
  // cintura
  b.wet(120).add(patch(-3.1416,3.1416,()=>-.37,()=>-.26,.03,30,3),a&&MT(a)||YE).add(patch(-.15,.15,()=>-.395,()=>-.235,.06,4,3),RED).add(patch(-.075,.075,()=>-.35,()=>-.28,.075,3,3),YE);
  if(L.amuleto)b.add(new THREE.OctahedronGeometry(.06),AC(L.amuleto),...on(0,.33,.05),0,0,0,L.amuleto.q?1.9:1.2);
  o.push({geo:b.build(),bone:BN.chest});
  // mantello a pieghe con il bavero
  const c=new B().tx(4),N=22,M=12,P=[],I=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M,u=(i/N-.5)*2,A=Math.PI+u*(1.42-.1*t),r=rad(.36-t*.2)*(1+.12*t)+.05+t*t*.33+.035*t*Math.cos(u*13),y=.4-1.24*t+.05*t*Math.cos(u*13)*(j===M?1:0);P.push(Math.sin(A)*r*(1+.18*t),y,Math.cos(A)*r)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;I.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const g2=g.clone().toNonIndexed();c.add(g.toNonIndexed(),RD2);
  {const p=g2.attributes.position,n=g2.attributes.normal;for(let i=0;i<p.count;i+=3){for(const A of[p,n]){const x=[A.getX(i+1),A.getY(i+1),A.getZ(i+1)];A.setXYZ(i+1,A.getX(i+2),A.getY(i+2),A.getZ(i+2));A.setXYZ(i+2,...x)}}for(let i=0;i<p.count;i++){const s=.988;p.setXYZ(i,p.getX(i)*s,p.getY(i),p.getZ(i)*s);n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}}c.add(g2,cape);
  c.add(patch(-3.1416,3.1416,()=>.345,u=>.43+.05*(1-Math.cos(u))/2,.05,30,3),cape);for(const s of[1,-1]){const[x,y,z]=on(s*.75,.39,.05);c.tx(2).sph(.055,trim(a),x,y,z,0,0,0,hot(a))}
  o.push({geo:c.build(),bone:BN.chest});
  // braccia, guanti, gambe, stivali
  for(const[u,l,h]of[[4,5,7],[9,10,12]]){const f=u===4?1:-1;
    o.push({geo:new B().wet(150).sph(.105,G2,0,0,0).cyl(.082,.092,.25,G2,0,.12,0).sph(.085,G2,0,.242,0).build(),bone:u});
    if(u===4)o.push({geo:new B().wet(170).add(new THREE.SphereGeometry(1,16,9,0,6.3,0,1.75).scale(.165,.15,.17),a&&MT(a)||'#aab4c0',0,.02,0,Math.PI,0,0).tor(.166,.02,trim(a),0,.045,0,Math.PI/2,0,0,hot(a)).sph(.03,trim(a),0,-.135,0,0,0,0,hot(a)).build(),bone:u});
    const w=new B().wet(150).cyl(.092,.082,.18,G2,0,.09,0);w.wet(120).cyl(.135,.1,.1,trim(G),0,.2,0,0,0,0,hot(G));if(G&&G.b===1)w.tx(2).cyl(.125,.115,.12,MT(G)||'#aab2ba',0,.1,0);o.push({geo:w.build(),bone:l});
    const m=new B().wet(150).add(new THREE.SphereGeometry(1,14,10).scale(.115,.12,.125),G2,0,.03,0);for(let i=0;i<4;i++)m.add(new THREE.SphereGeometry(1,8,6).scale(.045,.045,.05),i%2?'#6dbd50':G2,0,.12-(i===0||i===3?.012:0),-.085+i*.056);m.sph(.045,G2,f*-.02,.05,.13);o.push({geo:m.build(),bone:h-1})}
  for(const[u,l,f]of[[15,16,17],[19,20,21]]){o.push({geo:new B().wet(150).cyl(.095,.11,.24,G2,0,.11,0).build(),bone:u});const bt=S&&S.q>=3?AC(S):RED;
    const w=new B().wet(130).cyl(.12,.14,.17,bt,0,.09,0);w.cyl(.155,.155,.06,S&&S.q>0?AC(S):YE,0,.01,0,0,0,0,S&&S.q>=3?1.8:1);o.push({geo:w.build(),bone:l});
    o.push({geo:new B().wet(130).add(new THREE.SphereGeometry(1,14,10).scale(.135,.2,.12),bt,0,.09,.01).build(),bone:f})}
  // arma: martello di sottaceti; varia con pregio e livello
  const z=1.02+W.t*.05,r=new B(),wc=W.q?AC(W):null,k=W.q>=3?2.2:1.5;
  { // martello: barattolo di sottaceti su un manico di legno
    r.wet(60).cyl(.038,.045,1.05*z,'#8a5a2c',0,.3*z,0).cyl(.055,.055,.1,'#5a3418',0,-.2*z,0);const Q=Math.PI/2,y=.86*z;r.tx(2).wet(0);
    r.cyl(.245*z,.245*z,.1*z,trim(W),0,y,.3*z,Q,0,0,hot(W)).cyl(.245*z,.245*z,.05*z,trim(W),0,y,-.27*z,Q);r.tx(0).wet(235).cyl(.215*z,.215*z,.52*z,'#a9e05a',0,y,0,Q,0,0,1.5);r.wet(235).add(new THREE.OctahedronGeometry(.1*z).scale(1,1.5,1),'#b46aff',0,1.17*z,0,0,0,0,2.4).wet(200);
    for(let i=0;i<8;i++){const u=i*.785;r.wet(200).add(new THREE.CapsuleGeometry(.05*z,.24*z,4,8),i%2?'#4f8f34':'#6fae46',Math.cos(u)*.185*z,y+Math.sin(u)*.185*z,(i%3-1)*.05*z,Q)}
    r.wet(60).add(new THREE.CylinderGeometry(.243*z,.243*z,.2*z,16,1,true,-.8,1.6),'#f4e8c8',0,y,0,Q).tx(0)}
  if(wc)for(let i=0;i<3;i++)r.tor(.052,.016,wc,0,(.12+i*.17)*z,0,Math.PI/2,0,0,k);
  o.push({geo:r.build(),bone:BN.hr});return o}
