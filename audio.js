// Suoni e atmosfera sintetizzati: nessun file audio. Ogni effetto è calcolato una volta e poi riprodotto.
let ac,master,noise,amb,cx,out,irB;export const audio={on:true};
const R=(a,b)=>a+Math.random()*(b-a);
export function initAudio(){
  if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
  try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=ac.createGain();master.gain.value=audio.on?.62:0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.18;master.connect(cp);cp.connect(ac.destination);
  prepare(32000);
  amb=ac.createGain();amb.gain.value=.11;amb.connect(master);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;lp.connect(amb);
  for(const f of[55,55.4,82.4,65.2]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=ac.createGain();g.gain.value=.25;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.03+Math.random()*.07;lg.gain.value=.2;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(lp);o.start();l.start()}
  setInterval(()=>{if(ac.state==='running'&&audio.on&&Math.random()<.5){cx=ac;out=master;const n=[220,261.6,311.1,196,164.8][Math.floor(Math.random()*5)];tone(n,n*.995,3.2,'sine',.05);tone(n*2.76,n*2.75,1.8,'sine',.014)}},4200);
  bake()}
export function setAudio(v){audio.on=v;if(master)master.gain.value=v?.62:0}
export function suspend(v){if(ac)(v?ac.suspend():ac.resume()).catch(()=>{})}
function prepare(sr){const mk=(n,f)=>{const b=(ac||cx).createBuffer(1,Math.round(n),sr),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=f(i/n);return b};
  noise=mk(sr,()=>Math.random()*2-1);irB=mk(Math.round(sr*1.8),k=>(Math.random()*2-1)*Math.pow(1-k,3.2))}
// ── mattoni: nota, soffio, metallo, campana
function env(g,v,t,dl=0,at=.004){const n=cx.currentTime+dl;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0001,n+Math.max(t,at+.01));return n}
function tone(a,b,t,type='sine',v=.3,dl=0,at=.004,vib=0){const o=cx.createOscillator(),g=cx.createGain();o.type=type;const n=env(g,v,t,dl,at);o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(Math.max(b,20),n+t);if(vib){const l=cx.createOscillator(),lg=cx.createGain();l.frequency.value=vib;lg.gain.value=a*.03;l.connect(lg);lg.connect(o.frequency);l.start(n);l.stop(n+t)}o.connect(g);g.connect(out);o.start(n);o.stop(n+t+.02)}
function hiss(fa,fb,t,v=.3,type='bandpass',q=1,dl=0,at=.004){const s=cx.createBufferSource(),f=cx.createBiquadFilter(),g=cx.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;const n=env(g,v,t,dl,at);f.frequency.setValueAtTime(fa,n);f.frequency.exponentialRampToValueAtTime(fb,n+t);s.connect(f);f.connect(g);g.connect(out);s.start(n,Math.random()*.8);s.stop(n+t+.02)}
// lamina d'acciaio: parziali non armonici, i più acuti si spengono prima
const metal=(f,t,v,dl=0)=>[1,1.51,2.24,2.93,3.87,5.12].forEach((m,i)=>{const q=f*m*R(.99,1.01);tone(q,q*.997,t/(1+i*.35),i?'sine':'triangle',v/(1+i*.45),dl,.001)});
const bell=(f,t,v,dl=0)=>{tone(f,f,t,'sine',v,dl,.003);tone(f*2.003,f*2,t*.6,'sine',v*.4,dl,.002);tone(f*3.01,f*3,t*.32,'sine',v*.22,dl,.001)};
const coin=(f,v,dl)=>{for(const[m,a,t]of[[1,1,.26],[1.34,.7,.2],[2.09,.55,.14],[2.9,.3,.08]])tone(f*m,f*m*.999,t,'sine',v*a,dl,.001);hiss(7000,9000,.018,v*.8,'highpass',1,dl,.001)};
// coro: denti di sega scordati dentro due formanti vocali
const choir=(f,t,v,dl=0)=>{for(const[fo,a]of[[720,1],[1150,.6]]){const b=cx.createBiquadFilter(),g=cx.createGain();b.type='bandpass';b.frequency.value=fo;b.Q.value=4;const n=env(g,v*a,t,dl,t*.38);for(const d of[.994,1,1.007]){const o=cx.createOscillator();o.type='sawtooth';o.frequency.value=f*d;o.connect(b);o.start(n);o.stop(n+t+.02)}b.connect(g);g.connect(out)}};
const shine=(n,t0,t1,v,lo=2600,hi=6400)=>{for(let i=0;i<n;i++){const f=R(lo,hi);tone(f,f,R(.12,.4),'sine',v*R(.4,1),R(t0,t1),.002)}};
const D5=[587.3,659.3,740,880,987.8,1174.7,1318.5,1480,1760,1975.5,2349.3,2637];
// ── effetti. Nome: [durata, picco, riverbero, varianti, funzione]
export const FXS={
  // spada
  swing:[.3,.34,0,3,()=>{hiss(700,3600,.2,.5,'bandpass',1.6,0,.05);hiss(3800,1500,.12,.12,'bandpass',5,.1);metal(R(1500,1700),.16,.035,.05)}],
  menata:[.26,.2,0,3,()=>{hiss(420,1300,.2,.6,'bandpass',1.2,0,.07)}], // fendente dei nemici
  spada:[.6,.62,.06,4,()=>{hiss(5200,900,.09,.8,'bandpass',.8,0,.001);metal(R(690,840),.5,.24);tone(210,80,.1,'triangle',.4);hiss(700,200,.12,.35,'lowpass',1,.015)}],
  spadacrit:[.95,.8,.14,3,()=>{hiss(6500,700,.14,1,'bandpass',.7,0,.001);metal(R(560,640),.85,.3);metal(R(1180,1260),.5,.15,.03);tone(180,45,.2,'square',.25)}],
  hit:[.2,.42,0,2,()=>{hiss(1400,260,.13,.6);tone(170,60,.13,'square',.18)}],crit:[.35,.6,0,2,()=>{hiss(2600,300,.22,.7);tone(240,50,.24,'square',.25)}],
  // impatti di maga e cacciatrice
  brucia:[.4,.42,0,3,()=>{hiss(2400,350,.3,.6,'bandpass',.7);hiss(5000,2200,.16,.14,'highpass',1,.05);tone(260,70,.16,'sine',.35)}],bruciacrit:[.6,.62,.05,2,()=>{hiss(3200,250,.45,.8,'bandpass',.6);tone(300,45,.3,'sine',.6);tone(1500,500,.2,'triangle',.1)}],
  dardo:[.25,.48,0,3,()=>{hiss(1500,700,.07,.6,'bandpass',1.5,.004,.001);hiss(2600,500,.05,.8,'bandpass',1,0,.001);tone(R(330,380),110,.09,'triangle',.6);tone(R(900,1000),760,.06,'square',.06,.01)}],dardocrit:[.4,.66,.05,2,()=>{hiss(3800,400,.08,1,'bandpass',.8,0,.001);tone(420,70,.18,'triangle',.7);metal(1500,.25,.08,.02)}],
  bow:[.25,.4,0,3,()=>{tone(R(620,700),380,.07,'triangle',.3,0,.001);tone(R(200,230),120,.12,'triangle',.6,0,.001);hiss(1200,4200,.13,.3,'bandpass',2,.015);hiss(2500,1500,.025,.5,'bandpass',1,0,.001)}],
  fire:[.4,.38,0,3,()=>{hiss(450,2200,.3,.6,'bandpass',.9,0,.05);tone(220,480,.2,'sine',.16)}],
  boom:[.95,.9,.08,2,()=>{hiss(3000,400,.4,.6,'bandpass',.6,0,.002);hiss(1600,70,.8,1,'lowpass',.8,0,.002);tone(130,34,.55,'sine',.9);tone(240,60,.2,'triangle',.4);for(let i=0;i<7;i++)hiss(R(900,2600),600,.05,.22,'bandpass',2,R(.12,.7),.001)}],
  ice:[.6,.4,.12,2,()=>{hiss(5000,1800,.5,.3,'highpass');shine(7,0,.2,.12,1800,4200)}],zap:[.3,.46,0,3,()=>{for(let i=0;i<5;i++)hiss(R(2500,6000),R(900,2000),.035,.6,'bandpass',1,i*R(.018,.03),.001);tone(1300,120,.18,'sawtooth',.16)}],
  // guerriero
  turbine:[1.7,.55,.05,1,()=>{for(let i=0;i<6;i++){const d=i*.27;hiss(500,2900,.24,.7,'bandpass',1.8,d,.11);metal(900+i*60,.2,.05,d+.1)}hiss(260,520,1.6,.3,'bandpass',1,0,.5)}],
  balzo:[.55,.5,0,1,()=>{tone(170,250,.16,'sawtooth',.25);tone(340,470,.14,'triangle',.2);hiss(350,2600,.45,.6,'bandpass',1.2,.04,.26)}],
  grido:[1.25,.72,.2,1,()=>{for(const[f,v]of[[147,.35],[220,.28],[294,.2]]){tone(f*.8,f,.3,'sawtooth',v,0,.05);tone(f,f*.97,.95,'sawtooth',v,.12,.1,6)}hiss(700,1300,.8,.3,'bandpass',2,.05,.15)}],
  scure:[.75,.5,0,1,()=>{for(let i=0;i<6;i++)hiss(1000,2300,.09,.75-.08*i,'bandpass',2.4,i*.11,.04);metal(1050,.4,.12)}],
  spaccaterra:[1.35,.9,.08,1,()=>{tone(620,140,.35,'sawtooth',.3);hiss(2600,350,.9,.7,'bandpass',.6);tone(110,32,.7,'sine',.9);hiss(1300,80,1.1,.8,'lowpass',.8);for(let i=0;i<13;i++){const d=i*.06+R(0,.03);hiss(R(500,1800),R(200,400),.09,.6,'bandpass',1.4,d,.001);tone(R(150,260),70,.08,'square',.14,d)}}],
  titano:[1.9,.8,.22,1,()=>{tone(280,470,1.5,'sawtooth',.2,0,.5,7);metal(480,1.1,.2,.95);for(const f of[62,93,124,186])tone(f,f*1.5,1.6,'sawtooth',.26,0,.5,5);hiss(200,900,1.4,.5,'bandpass',1.4,0,.7);tone(140,40,.6,'sine',.8,.95);metal(330,.9,.14,.95)}],
  // maga
  nova:[1.2,.6,.2,1,()=>{hiss(1200,7000,.35,.5,'bandpass',1,0,.02);hiss(6500,2600,.9,.3,'highpass',1,.1);[1760,2349,2637,3136,3520].forEach((f,i)=>bell(f,.6,.14,i*.035));for(let i=0;i<8;i++)hiss(R(3500,7000),3000,.03,.45,'bandpass',4,R(.1,.6),.001)}],
  meteora:[.95,.5,.08,1,()=>{hiss(300,900,.85,.7,'bandpass',.8,0,.75);tone(1500,190,.78,'sine',.25,0,.1);tone(1520,180,.78,'triangle',.12,0,.1,14);hiss(3500,500,.85,.6,'bandpass',.9,0,.6)}],
  teletrasporto:[.8,.52,.28,1,()=>{tone(300,2600,.22,'sine',.3,0,.02);tone(450,3900,.2,'triangle',.1,0,.02);hiss(800,6000,.2,.35,'bandpass',2,0,.12);tone(2600,500,.3,'sine',.28,.24);bell(1318,.5,.16,.26);shine(6,.25,.5,.08)}],
  folgore:[1.15,.85,.12,1,()=>{for(let i=0;i<11;i++)hiss(R(1800,7000),R(500,1500),R(.03,.07),1-.06*i,'bandpass',.8,i*.035+R(0,.02),.001);tone(1900,90,.25,'sawtooth',.25);hiss(900,70,1,.7,'lowpass',.8,.08);tone(100,45,.6,'sine',.4,.08)}],
  egida:[1.4,.5,.3,1,()=>{[523.3,784,1046.5,1568].forEach((f,i)=>{bell(f,1,.16,i*.06);tone(f,f*1.002,1.1,'triangle',.05,i*.06,.3,5)});hiss(600,3000,.5,.16,'bandpass',2,0,.3)}],
  tempesta:[1.7,.68,.15,1,()=>{hiss(180,1100,1.5,.8,'bandpass',.9,0,.9);hiss(500,3200,1.3,.35,'bandpass',.8,.2,.8);for(const f of[98,147,196])tone(f,f*1.5,1.5,'sawtooth',.14,0,.8);for(let i=0;i<12;i++)hiss(R(1500,4000),1200,.04,.35,'bandpass',2,R(.2,1.5),.001)}],
  // cacciatrice
  raffica:[.6,.52,0,1,()=>{for(let i=0;i<6;i++){const d=i*.06;tone(620+i*70,420,.06,'triangle',.4,d,.001);tone(R(210,300),120,.1,'triangle',.5,d,.001);hiss(1500,5000,.12,.35,'bandpass',2,d+.01)}}],
  pioggia:[.95,.48,.06,1,()=>{tone(200,110,.15,'triangle',.6,0,.001);tone(900,2600,.5,'sine',.14,.03,.1);hiss(1300,5200,.6,.4,'bandpass',2.5,.03,.2)}],
  dardi:[.45,.4,0,3,()=>{for(let i=0;i<9;i++){const d=R(0,.24);hiss(4600,1700,.07,.35,'bandpass',3,d,.03);tone(R(260,420),110,.05,'triangle',.4,d+.06,.001)}}],
  capriola:[.45,.42,0,1,()=>{hiss(500,2100,.2,.6,'bandpass',1.2,0,.08);hiss(1700,400,.2,.45,'bandpass',1.2,.16,.05);tone(130,70,.12,'sine',.5,.26)}],
  trappola:[.6,.5,0,1,()=>{for(const d of[0,.09,.15,.2])hiss(3200,2400,.02,.7,'bandpass',5,d,.001);metal(1300,.12,.16,.09);metal(820,.3,.28,.26);tone(1900,1900,.07,'square',.07,.44)}],
  lupo:[1.9,.6,.32,1,()=>{for(const[m,v]of[[1,.34],[2,.13],[3,.06]]){tone(310*m,620*m,.45,'triangle',v,0,.12);tone(620*m,590*m,.75,'triangle',v,.36,.08,5.5);tone(590*m,330*m,.6,'triangle',v*.8,.98,.06)}hiss(900,1300,1.4,.08,'bandpass',3,.1,.4)}],
  morso:[.25,.36,0,2,()=>{hiss(900,300,.12,.6,'bandpass',1.6);tone(160,90,.12,'sawtooth',.25);hiss(2500,1800,.02,.6,'bandpass',2,.06,.001)}],
  freccione:[1.3,.85,.16,1,()=>{tone(150,55,.35,'triangle',.9,0,.001);hiss(900,6000,.5,.7,'bandpass',1.3,.02,.05);tone(700,2800,.35,'sawtooth',.1,.02);[587.3,880,1174.7].forEach(f=>bell(f,.9,.16,.05));hiss(700,90,.6,.5,'lowpass',.8,.04)}],
  // bottino: monete che tintinnano, oggetto normale, sigillato, leggendario, epico
  gold:[.55,.42,0,4,()=>{const b=R(2050,2350);let d=0;for(let i=0;i<4;i++){coin(b*[1,1.19,.9,1.32][i]*R(.97,1.03),.3-.04*i,d);d+=R(.045,.085)}}],
  cassa:[1,.55,.04,2,()=>{for(let i=0;i<12;i++)coin(R(1800,3100),R(.12,.3),i*.045+R(0,.03));coin(2093,.35,.6);coin(2637,.35,.68)}],
  drop:[.35,.36,0,2,()=>{tone(700,480,.08,'triangle',.3);hiss(700,250,.1,.6,'lowpass');tone(190,110,.1,'triangle',.5);metal(1200,.14,.07,.03)}],
  mistero:[1.8,.5,.35,1,()=>{[466.2,554.4,698.5,622.3].forEach((f,i)=>{bell(f,.9,.2,.12+i*.17)});hiss(900,3800,1.3,.12,'bandpass',5,0,.7);tone(233,220,1.4,'triangle',.12,0,.5,5)}],
  legend:[2.9,.78,.42,1,()=>{hiss(1500,7000,.32,.2,'bandpass',2,0,.28);D5.slice(0,9).forEach((f,i)=>bell(f,1.1,.2,.2+i*.065));[293.7,440,587.3,740].forEach(f=>{tone(f,f,1.9,'triangle',.1,.75,.25,5);});bell(1174.7,1.7,.26,.82);bell(1760,1.5,.18,.82);shine(18,.8,2.2,.07)}],
  epico:[4.6,.95,.5,1,()=>{hiss(250,6500,.85,.4,'bandpass',1.2,0,.8);tone(73.4,146.8,.85,'sawtooth',.2,0,.75);tone(146.8,55,.9,'sine',.6,.85,.004);hiss(1500,90,.9,.45,'lowpass',.8,.85);
    for(const f of[293.7,370,440,587.3])choir(f,3,.42,.85);D5.forEach((f,i)=>bell(f,1.4,.17,.95+i*.055));[587.3,880,1174.7,1480].forEach(f=>bell(f,2.4,.18,1.65));D5.slice().reverse().forEach((f,i)=>bell(f*2>5000?f:f*2,.7,.055,2.2+i*.08));shine(34,1.1,3.6,.07,2900,7400)}],
  // negromante
  falce:[.45,.34,.12,2,()=>{hiss(500,1700,.2,.4,'bandpass',2,0,.08);tone(520,260,.35,'sine',.3,0,.04,14);tone(780,400,.3,'triangle',.12,.02,.05)}],
  osso:[.3,.36,0,3,()=>{for(let i=0;i<3;i++){const d=i*.028,q=R(900,1500);hiss(q,q*.8,.035,.8,'bandpass',7,d,.001);tone(q*.6,q*.5,.04,'square',.12,d,.001)}}],
  ossocrit:[.5,.55,.08,2,()=>{for(let i=0;i<7;i++){const d=i*.04,q=R(700,1900);hiss(q,q*.7,.045,.9,'bandpass',7,d,.001)}tone(240,90,.2,'triangle',.5)}],
  ossa:[.7,.55,.1,1,()=>{for(let i=0;i<5;i++)hiss(900+i*260,800,.04,.7,'bandpass',7,i*.03,.001);hiss(900,3400,.35,.6,'bandpass',1.6,.1,.05);tone(300,700,.3,'sawtooth',.16,.1,.05)}],
  scheletri:[1.7,.55,.25,1,()=>{for(let i=0;i<16;i++)hiss(R(700,1900),900,.04,.6,'bandpass',8,.1+i*.07+R(0,.03),.001);for(const f of[196,233,294])tone(f*.8,f,1.4,'sawtooth',.09,0,.5,6);hiss(400,900,1.2,.25,'bandpass',2,0,.5)}],
  cadaveri:[.9,.7,.1,1,()=>{tone(500,120,.25,'sawtooth',.25);hiss(900,250,.5,.9,'lowpass',1,.18);hiss(2600,900,.18,.5,'bandpass',1.5,.18);for(let i=0;i<6;i++)hiss(R(900,2200),900,.04,.5,'bandpass',8,.25+R(0,.3),.001)}],
  maledizione:[1.5,.5,.35,1,()=>{for(const[f,v]of[[311,.16],[370,.14],[466,.1]]){tone(f,f*.7,1.3,'sawtooth',v,0,.25,7);tone(f*2,f*1.4,1.1,'triangle',v*.6,.05,.2,9)}hiss(2400,700,1.1,.2,'bandpass',4,0,.3)}],
  mietitura:[1.3,.62,.25,1,()=>{for(let i=0;i<3;i++)hiss(500,2600,.22,.7,'bandpass',1.8,i*.13,.08);for(const f of[392,494,587])tone(f*1.5,f*.75,1,'sine',.16,.2,.15,8);metal(900,.35,.2,.05)}],
  golem:[1.9,.85,.25,1,()=>{for(let i=0;i<10;i++)hiss(R(350,1000),400,.09,.8,'bandpass',4,i*.08,.002);tone(150,70,1.1,'sawtooth',.4,.7,.1,9);tone(300,150,1,'sawtooth',.2,.7,.1,11);hiss(700,200,.6,.8,'lowpass',1,.75)}],
  bau:[.42,.34,.12,3,()=>{const f=R(300,380);tone(f*1.3,f*.7,.11,'sawtooth',.4,0,.008);tone(f*2.6,f*1.5,.09,'triangle',.25,0,.008);hiss(1300,700,.08,.4,'bandpass',2);tone(f*1.4,f*.75,.1,'sawtooth',.3,.16,.008);hiss(1400,800,.07,.3,'bandpass',2,.16)}],
  evolve:[2,.6,.35,1,()=>{for(const[m,v]of[[1,.3],[1.5,.16],[2,.12]]){tone(200*m,640*m,.7,'sawtooth',v*.6,0,.1,7);tone(640*m,420*m,.9,'triangle',v,.6,.05,6)}[392,494,587,784,988].forEach((f,i)=>bell(f,1.1,.17,.15+i*.1));hiss(500,3800,.9,.3,'bandpass',1.6,0,.6)}],
  // ladro
  pugnali:[.22,.28,0,3,()=>{hiss(R(1700,2300),4200,.1,.6,'bandpass',1.6,0,.03)}],
  lama:[.32,.4,0,3,()=>{hiss(3800,1900,.05,.6,'bandpass',1.6,0,.001);metal(R(1500,1900),.14,.2);tone(320,140,.08,'triangle',.4,.005)}],
  lamacrit:[.5,.6,.08,2,()=>{hiss(4300,1500,.09,.8,'bandpass',1.4,0,.001);metal(1350,.35,.3);metal(2100,.22,.18,.04);tone(360,120,.14,'triangle',.5)}],
  lame:[.7,.5,.06,1,()=>{for(let i=0;i<8;i++){hiss(R(1800,3000),4600,.07,.4,'bandpass',3,i*.035,.01);metal(R(1700,2700),.12,.09,i*.035)}}],
  assalto:[.6,.55,.12,1,()=>{hiss(3000,500,.22,.5,'bandpass',1.4,0,.12);tone(900,200,.22,'sine',.2);metal(1500,.3,.3,.2);hiss(4200,1800,.06,.7,'bandpass',1.5,.2,.001)}],
  fumo:[1.2,.5,.12,1,()=>{tone(300,90,.12,'triangle',.6);hiss(1100,2600,.1,.6,'bandpass',1);hiss(1900,600,1,.55,'bandpass',.8,.05,.1)}],
  tossina:[1,.48,.1,1,()=>{for(let i=0;i<9;i++){const f=R(400,900);tone(f,f*1.9,.07,'sine',.35,i*.07+R(0,.03),.01)}hiss(4200,2600,.7,.3,'bandpass',2,.1,.1);metal(1200,.4,.12,.5)}],
  danza:[1,.55,.08,1,()=>{for(let i=0;i<6;i++){const d=i*.13;hiss(1400,4200,.09,.6,'bandpass',1.8,d,.03);metal(1200+i*170,.2,.2,d+.05)}}],
  esecuzione:[1.1,.8,.2,1,()=>{hiss(900,3800,.16,.7,'bandpass',1.5,0,.1);metal(700,.8,.4,.15);metal(1150,.6,.3,.16);hiss(1200,300,.35,.8,'lowpass',1,.15);tone(180,60,.4,'triangle',.7,.15)}],
  // denni e gino
  mazza:[.34,.36,0,3,()=>{hiss(300,1500,.22,.6,'bandpass',1.1,0,.07);tone(150,90,.16,'sine',.3,.05,.03)}],
  sberla:[.45,.6,.05,4,()=>{hiss(2600,500,.07,.9,'bandpass',.9,0,.001);tone(230,75,.14,'triangle',.7);bell(R(1500,1900),.3,.12);hiss(1200,500,.06,.4,'bandpass',2,.03,.001)}],
  sberlacrit:[.7,.8,.1,3,()=>{for(let i=0;i<5;i++)hiss(R(1200,2800),500,.05,.9,'bandpass',2.5,i*.025,.001);tone(200,48,.22,'triangle',.9);bell(1300,.5,.2)}],
  raccolto:[1,.85,.18,1,()=>{hiss(500,1800,.16,.5,'bandpass',1.4,0,.1);tone(140,45,.6,'triangle',.9,.14,.002);hiss(900,140,.5,.9,'lowpass',.9,.14,.002);for(let i=0;i<8;i++)hiss(R(1400,2800),700,.05,.4,'bandpass',4,.2+i*.045,.001)}],
  chiamata:[.95,.6,.15,1,()=>{[523,659,784].forEach((f,i)=>tone(f,f*1.01,.14,'square',.09,i*.07));hiss(400,4200,.5,.7,'bandpass',1.4,.12,.2);tone(200,900,.45,'sawtooth',.16,.12,.1)}],
  incanto:[.45,.32,.12,3,()=>{const f=R(700,820);tone(f,f*1.9,.16,'sine',.3,0,.01,12);tone(f*1.5,f*.8,.28,'triangle',.14,.05,.02);hiss(1800,4200,.14,.25,'bandpass',2,0,.03)}],
  salamoia:[1.2,.6,.25,1,()=>{hiss(400,5200,.4,.6,'bandpass',1.2,0,.08);for(let i=0;i<9;i++)bell(R(1800,4200),.5,.1,.12+i*.03);tone(700,180,.6,'sine',.35,.05,.02);for(let i=0;i<5;i++)tone(R(300,700),R(700,1200),.06,'sine',.2,.3+i*.06,.01)}],
  duro:[1.1,.6,.2,1,()=>{metal(520,.8,.35);metal(780,.6,.25,.06);tone(130,260,.5,'triangle',.4,0,.08);hiss(700,2600,.4,.3,'bandpass',2,0,.1)}],
  pomodori:[1.3,.5,.15,1,()=>{for(let i=0;i<4;i++)tone(1500-i*90,320,.5,'sine',.14,i*.24,.03,9);hiss(3000,500,1.1,.35,'bandpass',1.2,0,.2)}],
  splat:[.55,.6,.03,4,()=>{hiss(1300,240,.16,1,'lowpass',2.5,0,.001);tone(R(240,300),70,.14,'triangle',.7);for(let i=0;i<5;i++)hiss(R(700,1700),R(300,600),.05,.7,'bandpass',5,.05+R(0,.16),.004)}],
  splatg:[1.2,.92,.18,1,()=>{hiss(1500,130,.5,1,'lowpass',2,0,.001);tone(170,42,.5,'triangle',1);tone(95,38,.6,'sine',.7);for(let i=0;i<13;i++)hiss(R(600,1900),R(280,600),.07,.8,'bandpass',5,.06+R(0,.45),.004)}],
  crunch:[.9,.9,.1,2,()=>{for(let i=0;i<11;i++)hiss(R(900,3200),R(400,900),.05,1,'bandpass',2.2,i*.026+R(0,.012),.001);tone(170,50,.3,'triangle',.7);for(let i=0;i<5;i++)hiss(R(1500,3000),700,.035,.5,'bandpass',4,.34+i*.06,.001)}],
  sputo:[.4,.3,0,3,()=>{hiss(700,2600,.1,.4,'bandpass',1.2,0,.02);hiss(2200,500,.28,.55,'bandpass',.8,.05,.02);tone(300,130,.2,'sawtooth',.12,.04)}],
  // leve e razziatore d'oro
  leva:[1.1,.7,.18,1,()=>{for(let i=0;i<5;i++)hiss(R(1800,2600),900,.03,.6,'bandpass',4,i*.07,.001);metal(420,.7,.4,.36);metal(760,.5,.25,.38);hiss(900,200,.25,.6,'lowpass',1,.36);bell(880,.8,.14,.5)}],
  chiuso:[.4,.4,0,1,()=>{metal(360,.2,.3);metal(330,.22,.3,.11);tone(300,220,.15,'triangle',.3)}],
  oro:[2.4,.85,.35,1,()=>{tone(320,150,1.1,'sawtooth',.25,0,.08,10);hiss(1400,300,.9,.4,'bandpass',1,0,.1);for(let i=0;i<22;i++)coin(R(1700,3300),R(.1,.26),.15+i*.05+R(0,.03));[523.3,659.3,784,1046.5].forEach((f,i)=>bell(f,1.2,.2,.7+i*.09))}],
  fuga:[1.3,.5,.35,1,()=>{for(let i=0;i<10;i++)bell(2093*Math.pow(.86,i),.4,.16*(1-i*.07),i*.07);hiss(3000,400,.9,.25,'bandpass',2,0,.1)}],
  // il resto
  hurt:[.3,.42,0,2,()=>{tone(150,70,.2,'sawtooth',.3);tone(330,180,.12,'triangle',.25);hiss(600,200,.15,.45)}],die:[.45,.44,0,3,()=>{hiss(900,120,.35,.45);tone(R(115,145),40,.35,'sawtooth',.2)}],
  potion:[.55,.4,0,1,()=>{for(let i=0;i<5;i++)tone(300+i*70,480+i*80,.1,'sine',.3,i*.075);bell(1046,.3,.08,.35)}],
  level:[1.9,.65,.3,1,()=>{[392,523.3,659.3,784].forEach((f,i)=>{bell(f,1,.24,i*.1);tone(f,f,.9,'triangle',.12,i*.1)});hiss(400,5000,.8,.12)}],
  open:[.4,.36,0,1,()=>{hiss(400,900,.3,.4);tone(120,180,.25,'square',.12);metal(900,.12,.1,.18)}],click:[.08,.2,0,1,()=>tone(700,500,.05,'square',.3)],
  roar:[1.4,.8,.2,1,()=>{tone(420,210,1,'sawtooth',.2,0,.06,13);hiss(1500,500,.9,.5,'bandpass',1.2,0,.06);tone(95,42,1.1,'sawtooth',.5,0,.05,9);tone(190,90,1,'sawtooth',.25,0,.05,11);tone(70,36,1.2,'square',.25);hiss(700,130,1,.6,'bandpass',.9,0,.06)}],
  dead:[2.6,.55,.3,1,()=>{[220,207,164,110].forEach((f,i)=>{tone(f,f*.98,1.3,'triangle',.3,i*.3);tone(f*2,f*1.96,.9,'sine',.12,i*.3)})}],
  portal:[1.6,.6,.35,1,()=>{tone(330,1320,1.2,'sine',.2,0,.4,6);tone(80,420,1.1,'sine',.45,0,.3);tone(160,860,1.1,'triangle',.14,0,.4,7);hiss(300,3400,1.1,.35,'bandpass',1.5,0,.6);shine(8,.6,1.2,.07)}],
};
// calcolo fuori linea, picco uniforme, riverbero incluso
export async function render(k,sr=32000){const[t,pk,rv,,f]=FXS[k],O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(1,Math.ceil((t+(rv?.8:0))*sr),sr);cx=c;if(!noise)prepare(sr);out=c.createGain();const eq=c.createBiquadFilter();eq.type='lowshelf';eq.frequency.value=330;eq.gain.value=-11;eq.connect(c.destination);out.connect(eq);if(rv){const v=c.createConvolver(),g=c.createGain();v.buffer=irB;g.gain.value=rv*2.2;out.connect(v);v.connect(g);g.connect(eq)}
  f();const b=await(new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p?.catch?.(no)})),d=b.getChannelData(0),n=d.length,fd=Math.min(n,Math.round(sr*.03));let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));const g=pk/(m||1);for(let i=0;i<n;i++)d[i]*=g*Math.min(1,(n-1-i)/fd);return b}
const bank={};async function bake(){const first=['click','swing','spada','gold','hit','bow','fire','dardo','brucia'];for(const k of[...first,...Object.keys(FXS).filter(k=>!first.includes(k))])for(let i=0;i<FXS[k][3];i++)try{(bank[k]??=[]).push(await render(k))}catch{}}
let leg;const last={},GAP={spada:.07,dardo:.06,brucia:.06,gold:.09,epico:1.2,legend:.6,mistero:.6,cassa:.2};
// dl: ritardo in secondi. L'epico copre il leggendario che cade insieme
export function sfx(k,dl=0){if(!ac||!audio.on||ac.state!=='running')return;const n=ac.currentTime,b=bank[k];if(!FXS[k]||(k in last&&n-last[k]<(GAP[k]||.045))||(k==='legend'&&n-(last.epico??-9)<1.5))return;last[k]=n;if(!b?.length){cx=ac;out=ac.createGain();out.gain.value=FXS[k][1]*.7;out.connect(master);FXS[k][4]();return} // non ancora calcolato: suona dal vivo
  const s=ac.createBufferSource();s.buffer=b[Math.floor(Math.random()*b.length)];if(b.length>1)s.playbackRate.value=R(.94,1.06);s.connect(master);s.start(n+dl);if(k==='legend')leg=s;if(k==='epico'&&n-(last.legend??-9)<.15)leg?.stop()}
