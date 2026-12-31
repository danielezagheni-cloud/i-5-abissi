// Le mazze in 3D: driver, legni, ibrido, ferri, wedge e putter hanno teste, aste e impugnature diverse.
// Assi della testa: +x verso la punta, +y in alto, -z verso il bersaglio. Origine: fine dell'asta, 10 cm da terra.
import*as T from'three';
export const tipo=i=>i===0?'driver':i===1?'legno':i===2?'ibrido':i<6?'ferro':i<8?'wedge':'putter';
const LOFT=[.18,.26,.32,.4,.5,.62,.76,.9,.05],SIGLA=['','3','H','5','7','9','P','S',''];
const met=(c,r=.24)=>new T.MeshStandardMaterial({color:c,metalness:.92,roughness:r,envMapIntensity:1.5}),lac=(c,r=.18)=>new T.MeshStandardMaterial({color:c,metalness:.1,roughness:r,envMapIntensity:1.1});
export function superdado(a,b,c,n=3.6,w=40,h=28){const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n)**(-1/n),X=x*k,Y=y*k,Z=z*k,f=(v,s)=>Math.sign(v)*Math.abs(v)**(n-1)/s,u=new T.Vector3(f(X,a),f(Y,b),f(Z,c)).normalize();p.setXYZ(i,X*a,Y*b,Z*c);q.setXYZ(i,u.x,u.y,u.z)}return g}
// fantasie disegnate una volta sola: grip, shaft, sacche, palle e magliette
const mot={};export function motivo(t,a,b,rx=1,ry=1){return mot[[t,a,b,rx,ry]]??=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),R=(k,...r)=>{x.fillStyle=k;x.fillRect(...r)},P=(k,L)=>{x.fillStyle=k;x.beginPath();L.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](u,v));x.fill()};R(a,0,0,n,n);
 if(t==='righe')for(let i=0;i<2;i++)R(b,0,i*64,n,26);
 if(t==='rombi'){P(b,[[64,0],[128,64],[64,128],[0,64]]);x.strokeStyle='#ffffffb0';x.lineWidth=3;for(const d of[0,64,-64]){x.beginPath();x.moveTo(d,0);x.lineTo(d+128,128);x.moveTo(128-d,0);x.lineTo(-d,128);x.stroke()}}
 if(t==='pois'){x.fillStyle=b;for(const[u,v]of[[32,32],[96,96]]){x.beginPath();x.arc(u,v,17,0,7);x.fill()}}
 if(t==='scozia'){x.globalAlpha=.55;R(b,0,20,n,40);R(b,20,0,40,n);x.globalAlpha=1;R('#ffd21f',0,88,n,5);R('#ffd21f',88,0,5,n);R('#ffffff',0,104,n,3);R('#ffffff',104,0,3,n)}
 if(t==='stelle'){for(const[u,v]of[[32,34],[96,98]]){x.fillStyle=b;x.beginPath();for(let i=0;i<10;i++){const q=i*.6283-1.57,r=i%2?9:22;x.lineTo(u+Math.cos(q)*r,v+Math.sin(q)*r)}x.fill()}}
 if(t==='corda'){x.strokeStyle=b;x.lineWidth=9;for(let i=-1;i<5;i++){x.beginPath();x.moveTo(-8,i*32+40);x.lineTo(136,i*32+4);x.stroke()}}
 if(t==='tricolore'){R('#1f9a4c',0,0,n,43);R('#ffffff',0,43,n,42);R('#d8232f',0,85,n,43)}
 if(t==='squame'){for(let j=4;j>=-1;j--)for(let i=-1;i<5;i++){const u=i*32+(j&1?16:0),v=j*32;x.fillStyle=a;x.strokeStyle=b;x.lineWidth=5;x.beginPath();x.arc(u+16,v+10,18,0,7);x.fill();x.stroke()}}
 if(t==='fiamme'){for(const[k,h]of[[b,112],['#ff7a1a',72]])for(let i=0;i<4;i++)P(k,[[i*32-2,128],[i*32+16,128-h*(i%2?.72:1)],[i*32+34,128]])}
 if(t==='trama')for(let j=0;j<8;j++)for(let i=0;i<8;i++)if((i+j)%4<2)R(b,i*16,j*16,16,16);
 if(t==='bambu')for(let i=0;i<2;i++){R('#9c7a35',0,i*64,n,6);R('#f0d592',0,i*64+6,n,6)}
 if(t==='arcobaleno')['#ff2e74','#ff7a1a','#ffd21f','#39c86a','#23c4e8','#8f3df0'].forEach((k,i)=>R(k,0,i*21.4,n,22));
 if(t==='spicchi')for(let i=0;i<8;i++){x.strokeStyle=b;x.lineWidth=7;x.beginPath();for(let v=0;v<=128;v+=8)x.lineTo(i*16+8+(v/8%2?3:-3),v);x.stroke()}
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(rx,ry);m.anisotropy=4;m.userData.fisso=1;return m})()}
// materiale di un oggetto: tinta unita o fantasia
export const stoffa=(o,rx,ry,p)=>new T.MeshStandardMaterial(o.mot?{map:motivo(o.mot,o.col,o.col2,rx,ry),roughness:.5,...p}:{color:o.col,roughness:.5,...p});
const sigle={};function sigla(t){return sigle[t]??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.font='900 54px Nunito,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,35);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m})()}
export function testaMazza(i,K){const col=i===8?K.put?.col||K.col:K.col,G=new T.Group,k=tipo(i),M=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
 if(k==='driver'||k==='legno'||k==='ibrido'){const s=k==='driver'?1:k==='legno'?.8:.62,a=.115*s,b=.056*s+.004,d=(k==='ibrido'?.085:.112*s),z=.05+d,y=-.1+b,x=.055*s+.01;
  const c=M(superdado(a,b,d,2.35),lac(col),x,y,z);c.rotation.z=.03; // corona laccata
  M(superdado(a*.97,b*.62,d*.97,2.5),met('#c9d2da'),x,y-b*.42,z+.002); // suola in metallo
  const f=M(superdado(a*.86,b*.84,.012,3.2),met('#2b2f38',.4),x,y,.05+.012);f.rotation.x=LOFT[i]*.4; // faccia
  for(let j=-1;j<2;j++)M(new T.BoxGeometry(a*.9,.0035,.004),met('#dfe6ec'),x,y+j*b*.34,.048+(j+1)*.0015);
  const l=M(new T.ConeGeometry(.018*s,.05*s,3).rotateX(-Math.PI/2),lac('#ffffff'),x,y+b*.93,z-d*.62);l.scale.y=.25; // freccia di mira
  if(k==='driver')for(const q of[-1,1]){const r=M(superdado(.012,.007,d*.6,2.4),lac('#17121f'),x+q*a*.55,y+b*.8,z+.012);r.rotation.z=-q*.35;r.rotation.y=q*.22}
  M(new T.CylinderGeometry(.016,.019,.075,16),met('#20242c',.35),-.012,-.03,.066).rotation.set(.12,0,.6);
  G.userData.asse=.066}
 else if(k==='ferro'||k==='wedge'){const w=k==='wedge',s=w?1.12:1,h=w?.125:.105,H=new T.Group;H.position.set(0,-.1,.056);H.rotation.x=LOFT[i]*.75;G.add(H);
  const S=new T.Shape;S.moveTo(-.02,.004);S.quadraticCurveTo(.05,-.006,.12*s,.006);S.quadraticCurveTo(.165*s,.02,.158*s,h*.7);S.quadraticCurveTo(.15*s,h*1.06,.115*s,h);S.lineTo(.0,.055);S.quadraticCurveTo(-.03,.045,-.02,.004);
  const st=met(w?'#b98a5a':'#dfe6ed',w?.34:.18);M(new T.ExtrudeGeometry(S,{depth:.012,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:3,curveSegments:14}),st,0,.004,0,H);
  M(superdado(.072*s,.012,.02,2.6),st,.062*s,.008,.016,H); // suola larga
  for(let j=0;j<5;j++)M(new T.BoxGeometry(.085*s,.0025,.002),met('#444b57',.5),.075*s,.024+j*.014,-.006,H);
  const C=new T.Shape;C.moveTo(.018,.022);C.lineTo(.13*s,.022);C.quadraticCurveTo(.146*s,.03,.14*s,h*.68);C.quadraticCurveTo(.134*s,h*.86,.112*s,h*.82);C.lineTo(.02,.05);C.closePath();M(new T.ExtrudeGeometry(C,{depth:.003,bevelEnabled:false}),lac(col,.3),0,.004,.0165,H); // cavità colorata sul retro
  const n=M(new T.PlaneGeometry(.052,.052),new T.MeshBasicMaterial({map:sigla(SIGLA[i]),transparent:true,side:T.DoubleSide}),.1*s,.004+h*.5,.0215,H);n.castShadow=false;G.userData.num=n;
  M(new T.CylinderGeometry(.013,.017,.1,16),st,-.016,-.045,.062).rotation.set(.05,0,.6);G.userData.asse=.06}
 else putter(K.put?.tipo||'mezzaluna',col,M,G);
 return G}
// i putter: stessa faccia, corpi molto diversi
function putter(t,col,M,G){const y=-.076,ac=met('#e4eaf0',.2),L=lac(col),N=lac('#17121f',.5),W=lac('#ffffff',.5),B=(a,b,c,m,x,Y,z)=>M(new T.BoxGeometry(a,b,c),m,x,Y,z),D=(a,b,c,m,x,Y,z,n=4)=>M(superdado(a,b,c,n),m,x,Y,z),X=.02;
 const faccia=(w=.2,m=ac)=>{D(w/2,.023,.015,m,X,y,.062,6);B(w*.66,.032,.004,N,X,y,.0455)};
 if(t==='blade'){D(.104,.021,.011,ac,X,y,.058,5);B(.12,.026,.003,N,X,y,.0462);D(.1,.007,.026,ac,X,y-.013,.078,5);for(const q of[-1,1])D(.026,.013,.019,ac,X+q*.076,y-.005,.08,4);B(.05,.003,.024,L,X,y-.0045,.084);B(.005,.004,.026,W,X,y-.003,.084)}
 if(t==='mezzaluna'){faccia();const S=new T.Shape;S.absarc(0,0,.092,0,Math.PI,false);S.closePath();M(new T.ExtrudeGeometry(S,{depth:.026,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,curveSegments:26}).rotateX(Math.PI/2),L,X,y+.014,.078);B(.013,.004,.1,W,X,y+.02,.118);for(const q of[-1,1])B(.006,.004,.07,N,X+q*.034,y+.02,.11)}
 if(t==='martello'){D(.07,.034,.045,L,X,y+.01,.095,7);D(.074,.037,.008,ac,X,y+.01,.05,7);B(.1,.04,.004,N,X,y+.01,.0415);D(.05,.028,.01,ac,X,y+.01,.143,6);B(.008,.004,.08,W,X,y+.045,.095)}
 if(t==='duepalle'){faccia();D(.05,.015,.07,L,X,y-.004,.13,5);for(const z of[.105,.162]){M(new T.CylinderGeometry(.03,.03,.01,28),W,X,y+.012,z);M(new T.TorusGeometry(.03,.003,8,28).rotateX(Math.PI/2),N,X,y+.017,z)}for(const q of[-1,1])D(.02,.013,.035,ac,X+q*.07,y-.004,.092,4)}
 if(t==='zanna'){faccia(.21);for(const q of[-1,1]){const f=D(.021,.018,.065,L,X+q*.07,y,.13,4);f.rotation.y=-q*.12;D(.016,.013,.016,ac,X+q*.062,y,.19,3)}D(.026,.008,.045,N,X,y-.006,.105,5);B(.007,.004,.08,W,X,y+.004,.11)}
 if(t==='spider'){faccia(.2,L);D(.034,.014,.05,L,X,y,.115,5);for(const q of[-1,1]){const b=D(.013,.013,.06,L,X+q*.082,y,.12,5);b.rotation.y=q*.28;M(new T.CylinderGeometry(.024,.024,.036,24),ac,X+q*.104,y,.178);M(new T.CylinderGeometry(.014,.014,.04,20),N,X+q*.104,y,.178)}D(.1,.011,.012,L,X,y,.172,5);B(.008,.004,.1,W,X,y+.0155,.112);B(.05,.004,.008,W,X,y+.0155,.076)}
 if(t==='astronave'){faccia(.2);M(new T.TorusGeometry(.075,.015,14,44).rotateX(Math.PI/2),L,X,y,.145);const b=new T.MeshStandardMaterial({color:'#23e0ff',emissive:'#14b9ff',emissiveIntensity:1.1});M(new T.TorusGeometry(.053,.005,10,40).rotateX(Math.PI/2),b,X,y+.004,.145);D(.02,.013,.075,ac,X,y,.135,3);M(new T.SphereGeometry(.02,20,14),b,X,y+.008,.145);for(const q of[-1,1]){const f=D(.035,.006,.022,L,X+q*.1,y,.165,2.6);f.rotation.y=-q*.5}}
 M(new T.CylinderGeometry(.01,.01,.1,14),ac,-.01,-.045,.062).rotation.z=.45;G.userData.asse=.062}
// asta e impugnatura lungo -y, dalle mani (0) alla testa (L)
export function astaMazza(i,K,L){const col=K.col,sh=K.asta,gp=K.grip,k=tipo(i),G=new T.Group,M=(g,m,y)=>{const o=new T.Mesh(g,m);o.position.y=y;o.castShadow=true;G.add(o);return o},gr=k==='driver'||k==='legno'||k==='ibrido',a=.4;
 M(new T.CylinderGeometry(k==='putter'?.027:.02,k==='putter'?.023:.015,.22,14),gp&&!gp.base?stoffa(gp,1,3,{roughness:.8}):new T.MeshStandardMaterial({color:'#1b1722',roughness:.85}),-.31);M(new T.SphereGeometry(k==='putter'?.0272:.0202,14,8,0,6.284,0,1.571).scale(1,.5,1),lac(gp&&!gp.base?gp.col2||gp.col:'#1b1722',.5),-.2);
 M(new T.CylinderGeometry(.0125,.0095,L-a,12),!sh||sh.tex==='serie'?(gr?lac('#241c33',.3):met('#e6ecf1',.2)):sh.tex==='metallo'?met(sh.col,.18):sh.tex==='lacca'?lac(sh.col,.2):new T.MeshStandardMaterial({map:motivo(sh.tex,sh.col,sh.col2,2,sh.tex==='trama'?9:sh.tex==='bambu'?2:1),roughness:.28,metalness:.15,envMapIntensity:1.2}),-(a+L)/2);
 if(gr)for(const q of[0,.03])M(new T.CylinderGeometry(.0135,.0132,.018,12),lac(col),-a-.1-q);
 else if(k!=='putter'&&(!sh||sh.tex==='serie'))for(let j=0;j<5;j++)M(new T.CylinderGeometry(.0128,.0128,.005,12),met('#aab4bf',.35),-a-.1-j*.07);
 return G}
