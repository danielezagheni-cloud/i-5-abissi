// Trame dei personaggi: una per materiale, una per strato. RG = rilievo, B = sporco/macchie, A = altezza.
import * as THREE from 'three';
import {R,H,D} from './skindata.js';
const n=256,LN=8,BU=[1.5,1.1,1.5,1.2,1.8,2,1.8,2],un=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
// altezze già pronte in skindata.js: qui si ricava solo il rilievo
function make(){const A=un(H),M=un(D),d=new Uint8Array(n*n*4*LN),c=v=>v<0?0:v>255?255:v;for(let l=0;l<LN;l++){const o=l*n*n,[r,m]=R[l],k=r/255,B=BU[l]*240*k;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=o+y*n+x,q=i*4,u=o+(y+1&255)*n,v=o+(y-1&255)*n;d[q]=c(128+(A[o+y*n+(x-1&255)]-A[o+y*n+(x+1&255)])*B);d[q+1]=c(128+(A[v+x]-A[u+x])*B);
      const e=l*4096,X=x>>2,Y=y>>2,a=(x&3)/4,b=(y&3)/4,X1=X+1&63,Y1=Y+1&63;d[q+2]=(M[e+Y*64+X]*(1-a)+M[e+Y*64+X1]*a)*(1-b)+(M[e+Y1*64+X]*(1-a)+M[e+Y1*64+X1]*a)*b;d[q+3]=c(128+(A[i]*k-m)*235)}}
  const t=new THREE.DataArrayTexture(d,n,n,LN);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
let T;export const skins=()=>T||(T=make());
export const GL=`uniform highp sampler2DArray uK;varying float vK;varying vec3 vX,vY;`;
// per trama: scala, rilievo, contrasto, macchie
export const CONST=`const vec4 KP[9]=vec4[9](vec4(1.,0.,0.,0.),vec4(.95,1.1,1.25,.55),vec4(1.1,.8,.75,.5),vec4(1.2,1.,1.2,.4),vec4(1.25,.8,1.,.35),vec4(.9,1.1,1.25,.5),vec4(1.15,1.2,1.35,.35),vec4(1.1,1.,1.35,.3),vec4(.8,1.2,1.2,.4));`;
// trama della pelle per le bestie costruite a mano
export const TEX={abominio:1,troll:1,fabbro:1,lucertola:6,sputaveleno:1,ragno:7,regina:6,segugio:7,lupo:7,madre:7,diavoletto:6,spettro:4,ombra:4,colosso:8,yeti:8,bruto:8,occhio:1};
