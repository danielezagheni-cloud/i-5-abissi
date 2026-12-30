// Adattamenti per iPhone e iPad: audio, gesti, schermo, uso senza internet.
import {initAudio} from './audio.js';
const casa=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone;
const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
// suono anche con la levetta del silenzioso; iOS lo sblocca solo quando il dito si alza
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
for(const e of['touchend','click'])document.addEventListener(e,()=>initAudio(),{passive:true});
// niente ingrandimento con due dita o doppio tocco, niente rimbalzo della pagina
for(const e of['gesturestart','gesturechange','dblclick'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.body')||e.touches.length>1)e.preventDefault()},{passive:false});
// dopo la rotazione iOS comunica le misure giuste in ritardo
addEventListener('orientationchange',()=>[150,450,900].forEach(t=>setTimeout(()=>dispatchEvent(new Event('resize')),t)));
// se iOS libera la memoria grafica mentre l'app è in secondo piano si riparte dal salvataggio
let perso=false;const riparti=()=>{if(perso&&!document.hidden)location.reload()};
document.querySelector('#gl').addEventListener('webglcontextlost',e=>{e.preventDefault();perso=true;setTimeout(riparti,600)});
document.addEventListener('visibilitychange',riparti);
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// suggerimento, solo in Safari e finché non viene chiuso
if(apple&&!casa&&!localStorage.getItem('abisso.casa')){const d=document.createElement('div');d.id='casa';d.innerHTML='<p>Per giocare a schermo intero tocca <b>Condividi</b> e poi <b>Aggiungi alla schermata Home</b>.</p><button>Ho capito</button>';d.querySelector('button').onclick=()=>{localStorage.setItem('abisso.casa','1');d.remove()};document.body.append(d)}
