// Terreno, superfici e volo della palla. Nessuna dipendenza: gira anche in Node per i test.
export const G=9.8,DT=1/120,RES=2;
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=t=>(t=cl(t,0,1),t*t*(3-2*t));
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// rimbalzo verticale, tenuta orizzontale, attrito di rotolamento, presa dell'effetto, resa del colpo
export const SUP={
 tee:    {nome:'Tee',      rb:.28,hf:.42,mu:2.2,grip:.7, lie:1},
 fairway:{nome:'Fairway',  rb:.28,hf:.42,mu:2.2,grip:.7, lie:1},
 green:  {nome:'Green',    rb:.26,hf:.33,mu:.74,grip:1,  lie:1},
 rough:  {nome:'Rough',    rb:.20,hf:.32,mu:5,  grip:.25,lie:.70},
 forest: {nome:'Bosco',    rb:.18,hf:.28,mu:6,  grip:.2, lie:.62},
 path:   {nome:'Stradina', rb:.5, hf:.7, mu:1.4,grip:.2, lie:.95},
 bunker: {nome:'Bunker',   rb:.03,hf:.12,mu:14, grip:0,  lie:.7},
 water:  {nome:'Acqua',    rb:0,  hf:0,  mu:9,  grip:0,  lie:1},
 ob:     {nome:'Fuori limite',rb:.2,hf:.3,mu:5,grip:0,lie:1}};

// terreno asciutto: i campi con pioggia o neve hanno c.met (vedi METEO in dati.js)
const SECCO={pot:1,hf:1,rb:1,mu:1};
// c = volo in metri di un amatore (handicap 15-18) col materiale di serie; potenza e materiale lo allungano fino a circa il 40%
export const MAZZE=[
 {n:'Driver',c:180,a:23},{n:'Legno 3',c:165,a:26},{n:'Ibrido',c:152,a:30},{n:'Ferro 5',c:138,a:34},
 {n:'Ferro 7',c:121,a:39},{n:'Ferro 9',c:101,a:45},{n:'Pitching wedge',c:82,a:50},{n:'Sand wedge',c:55,a:56},{n:'Putter',putt:1}];

const CLASSI=['fairway','green','tee','bunker','water','forest','path'];
export class Campo{
 constructor(h,seme=1,ril,buche){
  this.h=h;let xs=h.line.map(p=>p[0]),ys=h.line.map(p=>p[1]);
  this.x0=Math.floor(Math.min(...xs)-140);this.y0=Math.floor(Math.min(...ys)-140);
  this.W=Math.ceil(Math.max(...xs)+140-this.x0);this.H=Math.ceil(Math.max(...ys)+140-this.y0);
  this.nx=this.W*RES;this.ny=this.H*RES;this.cov={};
  for(const k of CLASSI)this.cov[k]=this.raster(h[k]);
  this.quote(seme,ril);if(buche)this.confine(buche);this.asta=h.asta||this.trovaAsta();this.alberi=this.pianta(rng(seme*77+5));
 }
 raster(polys){ // copertura 0-255, due sottorighe per cella
  const {nx,ny}=this,o=new Uint8Array(nx*ny),S=2,row=new Float32Array(nx);
  for(const rings of polys){
   let a=1e9,b=-1e9;for(let i=1;i<rings[0].length;i+=2){a=Math.min(a,rings[0][i]);b=Math.max(b,rings[0][i])}
   const j0=Math.max(0,Math.floor((a-this.y0)*RES)),j1=Math.min(ny-1,Math.ceil((b-this.y0)*RES));
   for(let j=j0;j<=j1;j++){row.fill(0);
    for(let s=0;s<S;s++){const y=this.y0+(j+(s+.5)/S)/RES,X=[];
     for(const r of rings)for(let i=0,n=r.length;i<n;i+=2){const k=(i+2)%n,y1=r[i+1],y2=r[k+1];if((y1>y)!==(y2>y))X.push(((r[i]+(y-y1)/(y2-y1)*(r[k]-r[i]))-this.x0)*RES)}
     X.sort((p,q)=>p-q);
     for(let i=0;i+1<X.length;i+=2){const p=Math.max(0,X[i]),q=Math.min(nx,X[i+1]);for(let c=Math.floor(p);c<q;c++)row[c]+=(Math.min(c+1,q)-Math.max(c,p))/S}}
    for(let c=0;c<nx;c++)if(row[c]>0){const k=j*nx+c;o[k]=Math.min(255,o[k]+row[c]*255)}}}
  return o}
 at(k,x,y){const a=this.cov[k],u=(x-this.x0)*RES-.5,v=(y-this.y0)*RES-.5,i=Math.floor(u),j=Math.floor(v);
  if(i<0||j<0||i>=this.nx-1||j>=this.ny-1)return 0;const f=u-i,g=v-j,q=j*this.nx+i,n=this.nx;
  return((a[q]*(1-f)+a[q+1]*f)*(1-g)+(a[q+n]*(1-f)+a[q+n+1]*f)*g)/255}
 distLinea(x,y){let m=1e9;const L=this.h.line;for(let i=0;i+1<L.length;i++){const[a,b]=L[i],[c,d]=L[i+1],t=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-t*(c-a),y-b-t*(d-b)))}return m}
 /* Confine della buca: si sta entro 42 m dalla linea di gioco (20 dentro le curve, per non tagliarle) o sul proprio fairway, e dalla propria parte rispetto alle buche vicine.
    Il resto, comprese le altre buche e la scorciatoia dentro le curve, è fuori limite. Griglia di 2 m con valori 0-1, sfumati sul bordo. */
 confine(buche){const[ox,oy,an]=this.h.o,R=Math.PI/180,c=Math.cos(an*R),s=Math.sin(an*R),{gx,gy,P}=this,N=gx*gy,L=this.h.line,F=L.at(-1);
  const V=buche.filter(h=>h!==this.h&&h.n!==this.h.n).map(h=>{const[a,b,t]=h.o,u=Math.cos(-t*R),v=Math.sin(-t*R);return h.line.map(([x,y])=>{const X=a+x*u-y*v-ox,Y=b+x*v+y*u-oy;return[X*c-Y*s,X*s+Y*c]})}).filter(l=>l.some(p=>this.distLinea(...p)<260));
  const dist=(L,x,y)=>{let m=1e9;for(let i=0;i+1<L.length;i++){const[a,b]=L[i],[p,q]=L[i+1],t=cl(((x-a)*(p-a)+(y-b)*(q-b))/((p-a)**2+(q-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-t*(p-a),y-b-t*(q-b)))}return m};
  // margine: dentro le curve, cioè verso la retta tee-green, si stringe quanto più la buca se ne allontana
  const fl=Math.hypot(F[0],F[1]),nx=-F[1]/fl,ny=F[0]/fl,marg=(x,y)=>{let m=1e9,X=0,Y=0;for(let i=0;i+1<L.length;i++){const[a,b]=L[i],[p,q]=L[i+1],t=cl(((x-a)*(p-a)+(y-b)*(q-b))/((p-a)**2+(q-b)**2),0,1),u=a+t*(p-a),v=b+t*(q-b),e=Math.hypot(x-u,y-v);if(e<m){m=e;X=u;Y=v}}const k=X*nx+Y*ny,z=x*nx+y*ny;return Math.abs(k)>8&&(z-k)*k<0?42-22*cl((Math.abs(k)-8)/16,0,1):42};
  let g=new Float32Array(N);const seme=[];
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const x=this.x0+i*P,y=this.y0+j*P,d=dist(L,x,y);if(d>75)continue;
   if(d<=20||Math.hypot(x-F[0],y-F[1])<32){g[j*gx+i]=1;continue}
   const prato=this.at('fairway',x,y)>.5;if(d>42&&!prato||!prato&&d>marg(x,y))continue;let mio=true;for(const l of V)if(dist(l,x,y)<d){mio=false;break}
   if(mio){g[j*gx+i]=1;if(prato&&d>14)seme.push(i,j)}}
  for(let q=0;q<seme.length;q+=2)for(let v=-4;v<5;v++)for(let u=-4;u<5;u++){const i=seme[q]+u,j=seme[q+1]+v;if(u*u+v*v<17&&i>0&&j>0&&i<gx-1&&j<gy-1)g[j*gx+i]=1}
  // resta solo la parte collegata al tee, poi il bordo si ammorbidisce
  const o=new Float32Array(N),k0=Math.round(-this.y0/P)*gx+Math.round(-this.x0/P),Q=[k0];o[k0]=1;while(Q.length){const k=Q.pop();for(const w of[k-1,k+1,k-gx,k+gx])if(w>=0&&w<N&&g[w]&&!o[w]){o[w]=1;Q.push(w)}}
  g=o;for(let q=0;q<4;q++){const b=g.slice();for(let j=1;j<gy-1;j++)for(let i=1;i<gx-1;i++){const k=j*gx+i;g[k]=(b[k]*2+b[k-1]+b[k+1]+b[k-gx]+b[k+gx])/6}}
  this.lim=g}
 dentro(x,y){const u=(x-this.x0)/this.P,v=(y-this.y0)/this.P,i=Math.floor(u),j=Math.floor(v),n=this.gx,g=this.lim;if(i<0||j<0||i>=n-1||j>=this.gy-1)return 0;const f=u-i,h=v-j,k=j*n+i;
  return(g[k]*(1-f)+g[k+1]*f)*(1-h)+(g[k+n]*(1-f)+g[k+n+1]*f)*h}
 sup(x,y){if(this.lim?this.dentro(x,y)<.5&&this.at('water',x,y)<=.5:this.distLinea(x,y)>120)return'ob';for(const k of['bunker','path','water','green','tee','fairway','forest'])if(this.at(k,x,y)>.5)return k;return'rough'}
 // Rilievo reale (griglia di 20 m) + piccole ondulazioni inventate; laghi in piano e green addolciti perché si possa puttare
 quote(seme,ril){const r=rng(seme*991),f=[...Array(4)].map(()=>r()*6.28),P=2;this.P=P;
  const gx=this.gx=Math.ceil(this.W/P)+1,gy=this.gy=Math.ceil(this.H/P)+1,N=gx*gy;let z=new Float32Array(N);
  const[ox,oy,an]=this.h.o||[0,0,0],c=Math.cos(-an*Math.PI/180),s=Math.sin(-an*Math.PI/180);
  const base=(x,y)=>{if(!ril)return 0;const u=cl((ox+x*c-y*s-ril.x)/ril.p,0,ril.nx-1.001),v=cl((oy+x*s+y*c-ril.y)/ril.p,0,ril.ny-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*ril.nx+i,q=ril.z;return(q[k]*(1-a)+q[k+1]*a)*(1-b)+(q[k+ril.nx]*(1-a)+q[k+ril.nx+1]*a)*b};
  const onda=(x,y)=>.16*Math.sin(x/11+y/19+f[0])+.15*Math.sin(y/12-x/23+f[1]),z0=base(0,0);
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)z[j*gx+i]=base(this.x0+i*P,this.y0+j*P)-z0;
  for(let q=0;q<4;q++){const o=z.slice();for(let j=1;j<gy-1;j++)for(let i=1;i<gx-1;i++){const k=j*gx+i;z[k]=(o[k]*2+o[k-1]+o[k+1]+o[k-gx]+o[k+gx])/6}} // toglie gli spigoli della griglia larga
  const leggi=(x,y)=>{const u=cl(Math.round((x-this.x0)/P),1,gx-2),v=cl(Math.round((y-this.y0)/P),1,gy-2);return z[v*gx+u]};
  // distanza dalla forma più vicina, con propagazione dell'indice della forma
  const campo=(polys,min)=>{const D=new Float32Array(N).fill(1e9),V=new Int16Array(N).fill(-1),info=[];
   polys.forEach((rings,n)=>{const o=rings[0];let A=0;for(let i=0;i<o.length;i+=2){const k=(i+2)%o.length;A+=o[i]*o[k+1]-o[k]*o[i+1]}info.push(o);if(Math.abs(A/2)<min)return;const m=this.raster([rings]);
    for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const a=i*P*RES,b=j*P*RES;if(a<this.nx&&b<this.ny&&m[b*this.nx+a]>100){D[j*gx+i]=0;V[j*gx+i]=n}}});
   const rel=(a,b,w)=>{if(D[b]+w<D[a]){D[a]=D[b]+w;V[a]=V[b]}};
   for(let q=0;q<2;q++){for(let j=1;j<gy;j++)for(let i=1;i<gx-1;i++){const k=j*gx+i;rel(k,k-1,2);rel(k,k-gx,2);rel(k,k-gx-1,2.83);rel(k,k-gx+1,2.83)}
    for(let j=gy-2;j>=0;j--)for(let i=gx-2;i>0;i--){const k=j*gx+i;rel(k,k+1,2);rel(k,k+gx,2);rel(k,k+gx+1,2.83);rel(k,k+gx-1,2.83)}}
   return{D,V,info}};
  // green: piano medio con pendenza reale ma non oltre il 2,4%
  const g=campo(this.h.green,30),pl=g.info.map(o=>{let x=0,y=0,n=o.length/2;for(let i=0;i<o.length;i+=2){x+=o[i]/n;y+=o[i+1]/n}let a=(leggi(x+8,y)-leggi(x-8,y))/16,b=(leggi(x,y+8)-leggi(x,y-8))/16;const m=Math.hypot(a,b);if(m>.024){a*=.024/m;b*=.024/m}return[x,y,leggi(x,y),a,b]});
  for(let k=0;k<N;k++){const n=g.V[k];if(n<0||g.D[k]>18)continue;const[x,y,h,a,b]=pl[n],X=this.x0+k%gx*P,Y=this.y0+(k/gx|0)*P,w=1-ss((g.D[k]-3)/15);z[k]+=(h+a*(X-x)+b*(Y-y)-z[k])*w}
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)z[j*gx+i]+=(this.h.forma||onda)(this.x0+i*P,this.y0+j*P);
  const l=campo(this.h.water,300),lv=l.info.map(o=>{const q=[];for(let i=0;i<o.length;i+=2)q.push(leggi(o[i],o[i+1]));q.sort((a,b)=>a-b);return q[q.length*.3|0]-.4});
  // la sponda scende verso l'acqua ma non deforma il green
  for(let k=0;k<N;k++){const n=l.V[k],d=l.D[k];if(n<0||d>18)continue;const w=(1-ss((d-1)/16))*(d?ss((g.D[k]-1)/8):1);z[k]+=(lv[n]+(d?Math.min(.75,d*.16):0)-z[k])*w}
  this.z=z}
 alt(x,y){const u=cl((x-this.x0)/this.P,0,this.gx-1.001),v=cl((y-this.y0)/this.P,0,this.gy-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*this.gx+i,z=this.z;
  return(z[k]*(1-f)+z[k+1]*f)*(1-g)+(z[k+this.gx]*(1-f)+z[k+this.gx+1]*f)*g}
 pend(x,y){return[(this.alt(x+1,y)-this.alt(x-1,y))/2,(this.alt(x,y+1)-this.alt(x,y-1))/2]}
 trovaAsta(){const r=this.h.green[0][0];let X=0,Y=0,b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<r.length;i+=2){b=[Math.min(b[0],r[i]),Math.min(b[1],r[i+1]),Math.max(b[2],r[i]),Math.max(b[3],r[i+1])]}
  let best=-1;for(let x=b[0];x<b[2];x++)for(let y=b[1];y<b[3];y++){let m=1e9;for(let i=0;i<r.length;i+=2)m=Math.min(m,Math.hypot(r[i]-x,r[i+1]-y));if(this.sup(x,y)==='green'&&m>best){best=m;X=x;Y=y}}
  // se l'acqua è a ridosso si cerca il punto più interno contando i lati, non solo i vertici
  if(this.bagnato(X,Y,4)){best=-1;for(let x=b[0];x<b[2];x++)for(let y=b[1];y<b[3];y++){if(this.sup(x,y)!=='green')continue;let m=1e9;for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length,u=r[j]-r[i],v=r[j+1]-r[i+1],f=cl(((x-r[i])*u+(y-r[i+1])*v)/(u*u+v*v||1),0,1);m=Math.min(m,Math.hypot(r[i]+f*u-x,r[i+1]+f*v-y))}if(m>best){best=m;X=x;Y=y}}}return{x:X,y:Y}}
 bagnato(x,y,d){for(let i=0;i<8;i++)if(this.sup(x+Math.cos(i*.785)*d,y+Math.sin(i*.785)*d)==='water')return true;return this.sup(x,y)==='water'}
 // dopo l'acqua si riparte dalla riva, indietro verso il punto da cui si è tirato
 riva(p,da){const d=Math.hypot(da.x-p.x,da.y-p.y),n=Math.min(d,40);for(let q=0;q<n;q+=.5){const x=p.x+(da.x-p.x)*q/d,y=p.y+(da.y-p.y)*q/d;if(!this.bagnato(x,y,1.5)&&this.sup(x,y)!=='ob')return{x,y}}return{...da}}
 pianta(r){const o=[],P=(x,y,k)=>{if(this.at('fairway',x,y)+this.at('green',x,y)+this.at('tee',x,y)+this.at('bunker',x,y)+this.at('water',x,y)+this.at('path',x,y)>.02)return;
   if(this.distLinea(x,y)<(k?11:15))return;for(const p of['green','bunker','tee'])for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]])if(this.at(p,x+a,y+b)>.3)return;
   const pioppo=r()<.22,s=.8+r()*.55;o.push({x,y,t:pioppo?1:0,h:(pioppo?15:9)*s,r:(pioppo?1.9:3.3)*s,c:r()})};
  for(const[x,y]of this.h.trees)P(x,y,1);const veri=o.length; // questi sono alberi censiti
  for(let x=this.x0;x<this.x0+this.W;x+=7)for(let y=this.y0;y<this.y0+this.H;y+=7){const a=x+r()*5,b=y+r()*5;if(this.at('forest',a,b)>.5)P(a,b,1);else{const d=this.distLinea(a,b);if(veri<12&&r()<(d>60?.14:d>28?.05:0))P(a,b,0)}}
  this.gr=new Map;for(const t of o){const k=(t.x>>3)+','+(t.y>>3);(this.gr.get(k)||this.gr.set(k,[]).get(k)).push(t)}return o}
 alberoIn(x,y,z){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of this.gr.get(((x>>3)+i)+','+((y>>3)+j))||[]){const d=Math.hypot(t.x-x,t.y-y),q=(z-this.alt(t.x,t.y))/t.h;if(d<.3&&q<.4||q>.25&&q<1&&d<t.r*.85*Math.sin(Math.PI*cl((q-.2)/.85,0,1)))return t}}
}

export function lancia(c,b,o){ // o: mazza,potenza(0-1.1),ang,su,lato,st:{pot,eff,vento},lie,vento[2]
 const M=MAZZE[o.mazza],s={x:b.x,y:b.y,z:c.alt(b.x,b.y),vx:0,vy:0,vz:0,n:0,m:'air',su:o.su||0,lato:o.lato||0,eff:o.st.eff,w:o.vento||[0,0],kw:.2*(1-o.st.vento),mag:o.mag,presa:o.presa,tree:o.fantasma?1:0,t:0};
 s.dx=Math.sin(o.ang);s.dy=Math.cos(o.ang);let v,a=0;
 if(M.putt){v=Math.sqrt(2*SUP.green.mu*(c.met||SECCO).mu*o.potenza*o.corsa);s.m='roll';s.su=s.lato=0}
 else{a=(M.a-(o.su||0)*4)*Math.PI/180;v=Math.sqrt(M.c*o.potenza*o.st.pot*o.lie*G/Math.sin(2*M.a*Math.PI/180))}
 s.vx=s.dx*v*Math.cos(a);s.vy=s.dy*v*Math.cos(a);s.vz=v*Math.sin(a);s.z+=.03;return s}

export const SORVOLO=45;
export function passo(c,s,cup=true){ // avanza DT; restituisce un evento o undefined
 let ev;s.t+=DT;
 if(s.m==='air'){
  const h=Math.hypot(s.vx,s.vy)||1e-6,k=s.n?0:s.lato*s.eff*2.6;
  s.vx+=(s.w[0]*s.kw+k*s.vy/h)*DT;s.vy+=(s.w[1]*s.kw-k*s.vx/h)*DT;s.vz-=G*DT;
  s.x+=s.vx*DT;s.y+=s.vy*DT;s.z+=s.vz*DT;
  // chi sorvola più di SORVOLO metri fuori dai paletti sta tagliando la buca: all'atterraggio è fuori limite
  if(c.lim&&!s.n&&(s.kf=(s.kf||0)+1)%8===0&&c.dentro(s.x,s.y)<.5)s.fo=(s.fo||0)+h*DT*8;
  if(s.z-c.alt(s.x,s.y)<17&&!s.tree){const t=c.alberoIn(s.x,s.y,s.z);if(t){s.tree=1;s.vx*=.22;s.vy*=.22;s.vz=Math.min(s.vz*.2,0);s.lato=0;ev='albero'}}
  const z=c.alt(s.x,s.y);
  if(s.z<=z){s.z=z;let n=c.sup(s.x,s.y);if(s.fo>SORVOLO&&n!=='water')n='ob';const S=SUP[n];s.sup=n;
   if(n==='water'){s.m='stop';return'acqua'} if(n==='ob'){s.m='stop';return'ob'}
   if(cup&&n==='green'&&!s.n&&s.vz<-6&&c.segni)c.segni.push(s.mio={x:s.x,y:s.y,ok:false}); // pitchmark
   const M=c.met||SECCO;s.vx*=S.hf*M.hf;s.vy*=S.hf*M.hf;s.vz=-s.vz*S.rb*M.rb;const q=s.su*s.eff*S.grip*(s.su<0?6.5:4)/(1+s.n*1.6);s.vx+=s.dx*q;s.vy+=s.dy*q;s.n++;
   if(s.vz<1.1){s.vz=0;s.m='roll'}ev='rimbalzo'}
 }else if(s.m==='roll'){
  if(!s.ks||(s.k=(s.k||0)+1)%4===0){s.ks=c.sup(s.x,s.y);s.pg=c.pend(s.x,s.y)}
  const S=SUP[s.ks];s.sup=s.ks;if(s.ks==='water'){s.m='stop';return'acqua'} if(s.ks==='ob'){s.m='stop';return'ob'}
  const[gx,gy]=s.pg;const pg=s.ks==='green'?5.2:7;s.vx-=gx*pg*DT;s.vy-=gy*pg*DT;let v=Math.hypot(s.vx,s.vy);
  if(s.mag&&cup){const a=c.asta.x-s.x,b=c.asta.y-s.y,d=Math.hypot(a,b);if(d<2.2){s.vx+=a/d*5*DT;s.vy+=b/d*5*DT}}
  const mu=S.mu*(c.met||SECCO).mu,f=mu*DT;if(v<=f||(v<.09&&Math.hypot(gx,gy)*pg<mu)){s.vx=s.vy=0;s.m='stop';return'ferma'}
  s.vx-=s.vx/v*f;s.vy-=s.vy/v*f;s.x+=s.vx*DT;s.y+=s.vy*DT;s.z=c.alt(s.x,s.y);
  // un pitchmark non riparato devia chi ci passa sopra
  if(cup&&s.ks==='green'&&c.segni)for(const g of c.segni){if(g.ok||g===s.mio)continue;const a=g.x-s.x,b=g.y-s.y;if(a*a+b*b<.0144){s.mio=g;const k=(s.vx*b-s.vy*a)/(Math.hypot(s.vx,s.vy)||1)/.12,q=(k>0?-1:1)*(.035+.055*Math.abs(k)),X=s.vx,Y=s.vy;s.vx=(X-Y*q)*.93;s.vy=(Y+X*q)*.93;ev='segno'}}
  if(s.t>40){s.m='stop';return'ferma'}}
 if(cup&&s.m!=='stop'){const d=Math.hypot(s.x-c.asta.x,s.y-c.asta.y),v=Math.hypot(s.vx,s.vy);if(d<(s.mag?.34:s.presa||.105)&&v<(s.mag?5:1.85)&&s.z-c.alt(s.x,s.y)<.25){s.m='stop';return'buca'}
  // sbordata: chi passa sul bordo troppo forte viene deviato e rallentato, una volta sola
  if(s.m==='roll'&&d<.115&&!s.bordo){s.bordo=1;const u=(c.asta.x-s.x)/(d||1),w=(c.asta.y-s.y)/(d||1),q=cl(d/.115,0,1)*.42*v;s.vx=(s.vx+u*q)*.72;s.vy=(s.vy+w*q)*.72;ev='bordo'}}
 return ev}

export function traiettoria(c,b,o){const s=lancia(c,b,o.vedeVento?o:{...o,vento:[0,0]}),p=[];let i=0;while(s.m==='air'&&i++<2400){if(i%10===1)p.push([s.x,s.y,s.z]);const e=passo(c,s,false);if(e==='rimbalzo'||e==='acqua'||e==='ob'){p.fuori=e==='ob';break}}p.push([s.x,s.y,s.z]);return p}

// Linea ideale del putt: cerca angolo e corsa che portano la palla in buca con un filo di velocità
export function linea(c,b){const A=c.asta,d=Math.hypot(A.x-b.x,A.y-b.y),a0=Math.atan2(A.x-b.x,A.y-b.y);
 const prova=(ang,R,path)=>{const s=lancia(c,b,{mazza:8,potenza:1,corsa:R,ang,st:{eff:0,vento:0}});let m=1e9,vm=0;for(let i=0;i<2600&&s.m!=='stop';i++){passo(c,s,false);const q=Math.hypot(s.x-A.x,s.y-A.y);if(q<m){m=q;vm=Math.hypot(s.vx,s.vy)}else if(q>m+.6)break;if(path&&i%6===0&&q>.12&&q<=m+.01)path.push([s.x,s.y])}return m+Math.abs(vm-1.05)*.05+Math.max(0,vm-1.6)*.4};
 let best={ang:a0,R:d+.6,e:1e9},ra=c.ampia?.75:.42,rr=.75;
 for(let k=0;k<5;k++){const B={...best};for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){const ang=B.ang+i/5*ra,R=Math.max(.2,B.R*(1+j/4*rr*.8));const e=prova(ang,R);if(e<best.e)best={ang,R,e}}ra*=.34;rr*=.36}
 best.path=[];prova(best.ang,best.R,best.path);best.dritto=a0;best.d=d;best.scarto=Math.tan(best.ang-a0)*d;best.disl=c.alt(A.x,A.y)-c.alt(b.x,b.y);return best}

export const corsaMax=(d,tetto=55)=>cl(d*1.8,5,tetto);
// la mazza più lunga che si può usare: il driver solo dal tee di partenza (o nel Cecchino, che è un tiro solo), poi dal legno 3 in giù
export const lunga=(c,b)=>c.mirino||Math.hypot(b.x,b.y)<1?0:1;
export function mazzaPer(d,st,lie,min=0){if(lie<.75&&d<60)return 7;for(let i=7;i>=min;i--)if(MAZZE[i].c*st.pot*lie*.98>=d*.9)return i;return min}
// Punto consigliato lungo il percorso: l'asta se è a tiro, altrimenti il fairway
export function bersaglio(c,b,max,traRami){const M0=lunga(c,b),A=c.asta,d=Math.hypot(A.x-b.x,A.y-b.y);if(c.mirino)return{x:A.x,y:A.y,asta:1};const asciutto=(x,y)=>!['water','bunker'].includes(c.sup(b.x+(x-b.x)*.9,b.y+(y-b.y)*.9));const pulito=(x,y)=>{if(traRami)return true;const e=Math.hypot(x-b.x,y-b.y),st={pot:max/MAZZE[M0].c,eff:0,vento:0};let m=mazzaPer(e,st,1,M0),p=e*.92/(MAZZE[m].c*st.pot);const s=lancia(c,b,{mazza:m,potenza:Math.min(1,p),ang:Math.atan2(x-b.x,y-b.y),lie:1,st});for(let i=0;i<3000&&s.m!=='stop';i++){const v=passo(c,s,false);if(v==='albero'||v==='ob'||s.fo>SORVOLO*.6)return false;if(v)break}return true};
 if(d*.93<=max&&(d<130||asciutto(A.x,A.y))&&(d<60||pulito(A.x,A.y))){
  // con l'acqua subito davanti alla bandiera si punta qualche metro oltre, restando in green
  const X=(A.x-b.x)/d,Y=(A.y-b.y)/d;let k=0;if(d>40&&[6,10,14,18].some(q=>c.sup(A.x-X*q,A.y-Y*q)==='water'))while(k<7&&c.sup(A.x+X*(k+3),A.y+Y*(k+3))==='green')k++;return{x:A.x+X*k,y:A.y+Y*k,asta:1}}
 // tra i colpi che atterrano in fairway e si fermano all'asciutto vince quello che avanza di più
 const L=c.h.line,avanza=(x,y)=>{let m=1e9,o=0,t=0;for(let i=0;i+1<L.length;i++){const[p,q]=L[i],[u,v]=L[i+1],n=Math.hypot(u-p,v-q),f=cl(((x-p)*(u-p)+(y-q)*(v-q))/n/n,0,1),e=Math.hypot(x-p-f*(u-p),y-q-f*(v-q));if(e<m){m=e;o=t+f*n}t+=n}return o-m*.6};
 const a0=Math.atan2(A.x-b.x,A.y-b.y);let q=[],best;
 // prima si cerca il fairway; se è fuori portata va bene anche il rough, purché dentro i paletti
 for(const prato of[1,0]){q=[];for(let k=-26;k<=26;k++)for(let r=40;r<=max+14;r+=8){const X=Math.sin(a0+k*.04),Y=Math.cos(a0+k*.04),S=f=>c.sup(b.x+X*r*f,b.y+Y*r*f);if((prato?S(.88)!=='fairway':!['fairway','rough','tee','path'].includes(S(.88)))||['water','bunker','ob'].includes(S(1))||['water','ob'].includes(S(1.05)))continue;
  const v=avanza(b.x+X*r,b.y+Y*r);q.push({v,x:b.x+X*r,y:b.y+Y*r})}
 q.sort((a,b)=>b.v-a.v);best=null;for(let i=0;i<q.length&&i<160;i+=4)if(pulito(q[i].x,q[i].y)){best=q[i];break}
 best||=q.find(p=>c.distLinea(p.x,p.y)<12);if(best)break}
 return best?{x:best.x,y:best.y}:{x:A.x,y:A.y,asta:1}}
// Potenza che porta la palla al bersaglio, contando rotolo e dislivello ma non il vento
export function dosa(c,b,B,o){const e=Math.hypot(B.x-b.x,B.y-b.y),X=(B.x-b.x)/e,Y=(B.y-b.y)/e;let lo=.04,hi=1.02,p=1;for(let k=0;k<9;k++){p=k?(lo+hi)/2:1;const s=lancia(c,b,{...o,potenza:p,ang:Math.atan2(X,Y),lato:0,vento:[0,0]});s.tree=1;for(let i=0;i<4000&&s.m!=='stop';i++)passo(c,s,false);const d=(s.x-b.x)*X+(s.y-b.y)*Y;if(!k&&d<=e)return{p:1,manca:e-d};if(d<e)lo=p;else hi=p}return{p:hi,manca:0}}

// Colpo dell'avversario: stessa fisica e stessi consigli del giocatore, più un errore che dipende da quanto è bravo
export function colpoRivale(c,b,w,e,R=Math.random){const g=()=>(R()+R()+R()-1.5)*1.15,su=c.sup(b.x,b.y),lie=SUP[su].lie,pm=(c.met||SECCO).pot,st={pot:pm*(e.pot||1),eff:.8,vento:.6},d=Math.hypot(c.asta.x-b.x,c.asta.y-b.y);
 if(su==='green'){const l=linea(c,b),C=corsaMax(d,c.tetto);return{mazza:8,ang:l.ang+g()*e.putt,potenza:cl(l.R/C*(1+g()*e.putt*3),.03,1.1),corsa:C,lie,st}}
 const M0=lunga(c,b),B=bersaglio(c,b,MAZZE[M0].c*lie*st.pot),o={mazza:mazzaPer(Math.hypot(B.x-b.x,B.y-b.y),st,lie,M0),lie,st,ang:Math.atan2(B.x-b.x,B.y-b.y)+g()*e.ang,vento:w};
 let D=dosa(c,b,B,{...o,potenza:1});while(D.manca>3&&o.mazza>M0){o.mazza--;D=dosa(c,b,B,{...o,potenza:1})}
 o.potenza=cl(D.p*(1+g()*e.forza),.04,1.05);return o}

// Quanto ondeggia la mira (radianti) mentre si carica. Tenendo fermo il dito per circa un secondo (t) si stringe; dopo 4 secondi le braccia si stancano
export const calma=t=>cl(.22+.78*Math.exp(-t/.55)+Math.max(0,t-4)*.12,.22,1);
export function tremore(putt,p,pre,ab,t=0){const k=(1-pre*.75)*(ab==='fermo'?.5:ab==='grinta'?1.6:1)*calma(t);return(putt?.12:.17+Math.max(0,p-1)*.8)*k}
