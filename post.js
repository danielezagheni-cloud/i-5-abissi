// Bagliore (bloom) leggero: tre riduzioni e tre ingrandimenti a bassa risoluzione.
import * as THREE from 'three';
const vs='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const sm=(f,un,o={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 p;'+f,uniforms:{t:{value:null},p:{value:new THREE.Vector2()},...un},depthTest:false,depthWrite:false,...o});
export class Post{
  constructor(ren){this.ren=ren;const x=ren.getContext();this.ok=!!(x.getExtension('EXT_color_buffer_float')||x.getExtension('EXT_color_buffer_half_float'));this.on=this.ok;
    const o={type:THREE.HalfFloatType,depthBuffer:false};this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});this.l=[0,1,2].map(()=>new THREE.WebGLRenderTarget(4,4,o));
    const D='vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb;c/=8.;';
    this.first=sm(`void main(){${D}c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}`,{},{toneMapped:false});
    this.down=sm(`void main(){${D}gl_FragColor=vec4(c,1.);}`,{},{toneMapped:false});
    this.up=sm('void main(){vec3 c=texture2D(t,u+vec2(-p.x*2.,0.)).rgb+texture2D(t,u+vec2(p.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,p.y*2.)).rgb+texture2D(t,u-vec2(0.,p.y*2.)).rgb+2.*(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb);gl_FragColor=vec4(c/12.,1.);}',{},{toneMapped:false,blending:THREE.AdditiveBlending,transparent:true});
    this.fin=sm('uniform sampler2D b;void main(){gl_FragColor=vec4(texture2D(t,u).rgb+texture2D(b,u).rgb*.3,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',{b:{value:null}});
    this.q=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));this.q.frustumCulled=false;this.s=new THREE.Scene();this.s.add(this.q);this.c=new THREE.Camera()}
  size(w,h){this.rt.setSize(w,h);this.l.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+2)),Math.max(2,h>>(i+2))))}
  pass(m,src,dst){m.uniforms.t.value=src.texture;m.uniforms.p.value.set(1/src.width,1/src.height);this.q.material=m;this.ren.setRenderTarget(dst);this.ren.render(this.s,this.c)}
  render(scene,cam){const r=this.ren;if(!this.on){r.setRenderTarget(null);r.render(scene,cam);return}
    r.setRenderTarget(this.rt);r.render(scene,cam);const[a,b,c]=this.l,ac=r.autoClear;this.pass(this.first,this.rt,a);this.pass(this.down,a,b);this.pass(this.down,b,c);r.autoClear=false;this.pass(this.up,c,b);this.pass(this.up,b,a);r.autoClear=ac;this.fin.uniforms.b.value=a.texture;this.pass(this.fin,this.rt,null)}
}
