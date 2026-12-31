// Le mazze in 3D: driver, legni, ibrido, ferri, wedge e putter hanno teste, aste e impugnature diverse.
// Assi della testa: +x verso la punta, +y in alto, -z verso il bersaglio. Origine: fine dell'asta, 10 cm da terra.
import*as T from'three';
export const tipo=i=>i===0?'driver':i===1?'legno':i===2?'ibrido':i<6?'ferro':i<8?'wedge':'putter';
const LOFT=[.18,.26,.32,.4,.5,.62,.76,.9,.05],SIGLA=['','3','H','5','7','9','P','S',''];
const met=(c,r=.24)=>new T.MeshStandardMaterial({color:c,metalness:.92,roughness:r,envMapIntensity:1.5}),lac=(c,r=.18)=>new T.MeshStandardMaterial({color:c,metalness:.1,roughness:r,envMapIntensity:1.1});
export function superdado(a,b,c,n=3.6,w=40,h=28){const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n)**(-1/n),X=x*k,Y=y*k,Z=z*k,f=(v,s)=>Math.sign(v)*Math.abs(v)**(n-1)/s,u=new T.Vector3(f(X,a),f(Y,b),f(Z,c)).normalize();p.setXYZ(i,X*a,Y*b,Z*c);q.setXYZ(i,u.x,u.y,u.z)}return g}
const sigle={};function sigla(t){return sigle[t]??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.font='900 54px Nunito,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,35);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m})()}
export function testaMazza(i,col){const G=new T.Group,k=tipo(i),M=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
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
 else{const y=-.1+.024; // putter a mezzaluna, con la riga di mira bianca
  M(new T.BoxGeometry(.2,.046,.03),met('#e4eaf0',.2),.02,y,.062);M(new T.BoxGeometry(.13,.034,.004),lac('#17121f',.5),.02,y,.0455);
  const S=new T.Shape;S.absarc(0,0,.092,0,Math.PI,false);S.closePath();const m=M(new T.ExtrudeGeometry(S,{depth:.026,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,curveSegments:26}).rotateX(Math.PI/2),lac(col),.02,y+.014,.078);m.castShadow=true;
  M(new T.BoxGeometry(.013,.004,.1),lac('#ffffff',.5),.02,y+.02,.118);for(const q of[-1,1])M(new T.BoxGeometry(.006,.004,.07),lac('#17121f',.5),.02+q*.034,y+.02,.11);
  M(new T.CylinderGeometry(.01,.01,.1,14),met('#e4eaf0'),-.01,-.045,.062).rotation.z=.45;G.userData.asse=.062}
 return G}
// asta e impugnatura lungo -y, dalle mani (0) alla testa (L)
export function astaMazza(i,col,L){const k=tipo(i),G=new T.Group,M=(g,m,y)=>{const o=new T.Mesh(g,m);o.position.y=y;o.castShadow=true;G.add(o);return o},gr=k==='driver'||k==='legno'||k==='ibrido',a=.4;
 M(new T.CylinderGeometry(k==='putter'?.027:.02,k==='putter'?.023:.015,.22,14),new T.MeshStandardMaterial({color:k==='putter'?col:'#1b1722',roughness:.85}),-.31);
 M(new T.CylinderGeometry(.0125,.0095,L-a,12),gr?lac('#241c33',.3):met('#e6ecf1',.2),-(a+L)/2);
 if(gr)for(const q of[0,.03])M(new T.CylinderGeometry(.0135,.0132,.018,12),lac(col),-a-.1-q);
 else if(k!=='putter')for(let j=0;j<5;j++)M(new T.CylinderGeometry(.0128,.0128,.005,12),met('#aab4bf',.35),-a-.1-j*.07);
 return G}
