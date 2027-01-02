/* Core: drawing helpers, camera, input, captions, sound. */
'use strict';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eout=k=>1-Math.pow(1-clamp(k),3),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},damp=(a,b,r,dt)=>lerp(a,b,1-Math.exp(-r*dt));
const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(h1,h2,k)=>{const a=hx(h1),b=hx(h2);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k))).join()})`};
const hx=h=>{if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const rgba=(h,a)=>`rgba(${hx(h).join()},${a})`;
const V={w:1280,h:720,px:1,t:0,dt:0,slow:1};           /* view: height is always 720 world units */
let scv,lcv,C,L;                                        /* scene and light canvases */
const look={t:0,mode:0,fire:0,cx:0,cy:0,cz:1,vw:1280,vh:720,sky:[[.1,.1,.1],[.1,.1,.1],[.1,.1,.1]],fx:.5,fy:.5,warp:0,ca:.004,bloom:1,dof:.8,vig:.55,grain:.04,paint:1,bars:0,fade:1,flash:0,ring:0,sat:1.08,tint:[1,1,1],fadeC:[0,0,0]};
const cam={x:0,y:0,z:1,tx:0,ty:0,tz:1,rate:3,shake:0,sx:0,sy:0,rot:0};
function camTo(x,y,z,rate){cam.tx=x;cam.ty=y;cam.tz=z;if(rate)cam.rate=rate}
function camCut(x,y,z){cam.x=cam.tx=x;cam.y=cam.ty=y;cam.z=cam.tz=z}
function camStep(dt){cam.x=damp(cam.x,cam.tx,cam.rate,dt);cam.y=damp(cam.y,cam.ty,cam.rate,dt);cam.z=damp(cam.z,cam.tz,cam.rate*.9,dt);cam.shake=Math.max(0,cam.shake-dt*1.6);const s=cam.shake*cam.shake*16;cam.sx=Math.sin(V.t*47)*s+Math.sin(V.t*.7)*1.6;cam.sy=Math.cos(V.t*53)*s+Math.cos(V.t*.53)*1.2}
/* put a context into world space; par = parallax (1 = on the plane, <1 = far, >1 = close) */
function world(c,par=1,k=1){const z=cam.z*(par<1?lerp(1,1,1):1);c.setTransform(1,0,0,1,0,0);c.scale(V.px*k,V.px*k);c.translate(V.w/2,V.h/2);c.scale(z,z);c.translate(-(cam.x*par+cam.sx),-(cam.y*lerp(1,par,.6)+cam.sy))}
function screen(c,k=1){c.setTransform(V.px*k,0,0,V.px*k,0,0)}
function toWorld(sx,sy){return{x:(sx-V.w/2)/cam.z+cam.x,y:(sy-V.h/2)/cam.z+cam.y}}
function glow(x,y,r,col,a=1){const g=L.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.38));g.addColorStop(1,rgba(col,0));L.fillStyle=g;L.fillRect(x-r,y-r,r*2,r*2)}
function lg(c,x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],q[1]):g.addColorStop(i/(s.length-1),q));return g}
function rg(c,x,y,r0,r,...s){const g=c.createRadialGradient(x,y,r0,x,y,r);s.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],q[1]):g.addColorStop(i/(s.length-1),q));return g}
function path(c,pts,close){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);const n=pts.length;for(let i=0;i<(close?n:n-1);i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n],a=close||i>0?p0:p1,b=close||i<n-2?p3:p2;c.bezierCurveTo(p1[0]+(p2[0]-a[0])/6,p1[1]+(p2[1]-a[1])/6,p2[0]-(b[0]-p1[0])/6,p2[1]-(b[1]-p1[1])/6,p2[0],p2[1])}if(close)c.closePath()}
function taper(c,pts,ws){const n=pts.length,l=[],r=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;l.push([pts[i][0]-dy*ws[i],pts[i][1]+dx*ws[i]]);r.unshift([pts[i][0]+dy*ws[i],pts[i][1]-dx*ws[i]])}path(c,l.concat(r),true)}
function offc(w,h,fn,s=2){const o=document.createElement('canvas');o.width=Math.ceil(w*s);o.height=Math.ceil(h*s);const c=o.getContext('2d');c.scale(s,s);fn(c,w,h);o.w=w;o.h=h;return o}
function soft(src,f){const a=document.createElement('canvas');a.width=Math.max(2,src.width/f|0);a.height=Math.max(2,src.height/f|0);let c=a.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(src,0,0,a.width,a.height);const b=document.createElement('canvas');b.width=Math.max(2,a.width/2|0);b.height=Math.max(2,a.height/2|0);c=b.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(a,0,0,b.width,b.height);c=a.getContext('2d');c.clearRect(0,0,a.width,a.height);c.drawImage(b,0,0,a.width,a.height);a.w=src.w;a.h=src.h;return a}
/* ---------- input: left thumb moves, right thumb jumps, anything in the room can be touched ---------- */
const IN={mx:0,jump:false,touches:new Map(),keys:{},stick:null,grab:null,tapped:false,on:true};
function initInput(el){
  const pos=e=>{const r=el.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*V.w,y:(e.clientY-r.top)/r.height*V.h}};
  el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}AU.start();const p=pos(e);IN.tapped=true;if(!IN.on)return;
    const w=toWorld(p.x,p.y);if(!IN.grab&&Game.touch&&Game.touch(w,p)){IN.grab={id:e.pointerId,sx:p.x,sy:p.y,x:p.x,y:p.y};return}
    });
  el.addEventListener('pointermove',e=>{const p=pos(e);if(IN.grab&&IN.grab.id===e.pointerId){IN.grab.x=p.x;IN.grab.y=p.y;Game.drag&&Game.drag(toWorld(p.x,p.y),p,IN.grab)}});
  const end=e=>{if(IN.grab&&IN.grab.id===e.pointerId){const p=pos(e);Game.drop&&Game.drop(toWorld(p.x,p.y),p);IN.grab=null}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button,textarea'))return;const k=e.key;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();AU.start();if(!IN.keys[k]&&(k===' '||k==='ArrowUp'||k==='w'))jumpTap();if(!e.repeat&&(k==='e'||k==='Enter'||k==='ArrowDown'||k==='s')){IN.act=true;IN.keys.act=1}if(!e.repeat&&(k===' '||k==='Enter'))IN.tapped=true;IN.keys[k]=1});
  addEventListener('keyup',e=>{IN.keys[e.key]=0;if(['e','Enter','ArrowDown','s'].includes(e.key))IN.keys.act=0});addEventListener('blur',()=>{IN.keys={};IN.sx=0;IN.grab=null});
  document.addEventListener('touchmove',e=>{if(e.target===el)e.preventDefault()},{passive:false})}
function jumpTap(){IN.jump=true;IN.jt=V.t}
function moveAxis(){const k=IN.keys;let m=(k.ArrowRight||k.d||k.right?1:0)-(k.ArrowLeft||k.a||k.left?1:0);if(IN.sx)m=IN.sx;return IN.on?m:0}
/* ---------- captions: one line at a time; long ones wait for a tap ---------- */
const LOG=[];const CAP={el:null,who:null,q:[],cur:null,n:0,hold:0,done:null};
const WHO={jade:['Jade','#ffe3d3'],guide:['','#ffe9a8'],tam:['Tamsin','#cfe6ff'],pump:['','#ffd0bd'],none:['','#fff'],girl:['The coat-check girl','#dcc8ff'],editor:['The Editor','#d9dde6'],promo:['The promoter','#ffe07a'],bounce:['The bouncer','#cfd6ff'],mom:['Mom','#ffc9b8'],clerk:['The clerk','#c9f2d6'],rider:['','#ffe2b8'],twins:['The twins','#ffb08a'],host:['The hostess','#b8f0e0'],stage:['The stagehand','#d8d8e6'],phone:['The girl with the blue phone','#a8d8ff'],friend:['The old friend','#ffc8d4'],alarm:['The alarm','#ffb36a'],sal:['Saleana','#8ff0dc'],lib:['The librarian','#a6efe2'],photo:['The photographer','#f0e6ff']};
function say(who,text,o={}){return new Promise(res=>CAP.q.push({who,text,res,wait:o.wait!==false,hold:o.hold||0}))}
function capClear(){CAP.q.forEach(q=>q.res());CAP.q=[];if(CAP.cur){CAP.cur.res();CAP.cur=null}CAP.el.classList.remove('on')}
function capStep(dt){const c=CAP.cur;if(!c){if(CAP.q.length){const n=CAP.cur=CAP.q.shift();LOG.push([n.who,n.text]);if(LOG.length>90)LOG.shift();CAP.n=0;CAP.hold=0;const w=WHO[n.who];CAP.who.textContent=w[0];CAP.el.style.setProperty('--c',w[1]);CAP.el.dataset.w=n.who;CAP.tx.textContent='';CAP.el.classList.add('on');CAP.el.classList.toggle('wait',false)}return}
  if(CAP.n<c.text.length){const was=CAP.n|0;CAP.n+=dt*46;if(IN.tapped&&CAP.n>4){CAP.n=c.text.length;IN.tapped=false}if((CAP.n|0)!==was)CAP.tx.textContent=c.text.slice(0,CAP.n|0);if(CAP.n>=c.text.length){CAP.tx.textContent=c.text;CAP.el.classList.toggle('wait',c.wait)}}
  else{CAP.hold+=dt;const auto=c.hold||Math.max(1.5,c.text.length*.052);if(c.wait?IN.tapped:(CAP.hold>auto||IN.tapped&&CAP.hold>.35)){IN.tapped=false;CAP.cur=null;if(!CAP.q.length)CAP.el.classList.remove('on','wait');c.res()}}}
let doEl;function todo(t){doEl.textContent=t||'';doEl.classList.toggle('on',!!t)}
/* ---------- time: awaitable pauses that run on game time ---------- */
const timers=[];const wait=s=>new Promise(r=>timers.push({t:s,r}));const until=f=>new Promise(r=>timers.push({f,r}));
function tween(s,fn,e=ease){return new Promise(r=>timers.push({t:s,d:s,fn,e,r}))}
function timeStep(dt){for(let i=timers.length-1;i>=0;i--){const m=timers[i];if(m.f){if(m.f()){timers.splice(i,1);m.r()}continue}m.t-=dt;if(m.fn)m.fn(m.e(clamp(1-m.t/m.d)));if(m.t<=0){timers.splice(i,1);m.r()}}}
/* ---------- particles ---------- */
const MOTES=[];function mote(o){if(MOTES.length<420)MOTES.push(Object.assign({vx:0,vy:0,g:0,l:1,m:1,r:2,c:'#ffd34d',d:0},o,{m:o.l||1}))}
function moteStep(dt){for(let i=MOTES.length-1;i>=0;i--){const p=MOTES[i];p.l-=dt;if(p.l<=0){MOTES.splice(i,1);continue}p.vy+=p.g*dt;p.vx*=1-p.d*dt;p.vy*=1-p.d*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
function moteDraw(){for(const p of MOTES){const k=p.l/p.m,a=Math.min(1,k*2.2)*Math.min(1,(1-k)*8+.2);if(p.glass){C.globalAlpha=a;C.fillStyle=rgba(p.c,.55);C.beginPath();C.arc(p.x,p.y,p.r,0,TAU);C.fill();C.fillStyle='rgba(255,255,255,.8)';C.beginPath();C.arc(p.x-p.r*.3,p.y-p.r*.3,p.r*.3,0,TAU);C.fill();C.globalAlpha=1}glow(p.x,p.y,p.r*(p.glass?2.2:3.4),p.c,a*(p.glass?.3:.8))}}
/* ---------- sound: everything is played live, nothing loops ---------- */
const AU={on:false,mute:false,vol:.8,music:true};
(function(){let A,M,R,PG,lp,layers=[];AU.apply=()=>{if(AU.on){M.gain.setTargetAtTime(AU.mute?0:AU.vol,A.currentTime,.08);PG.gain.setTargetAtTime(AU.music?1:0,A.currentTime,.2)}};AU.pause=p=>{if(AU.on)(p?A.suspend():A.resume()).catch(()=>{})};
function silentWav(){const n=4410,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,22050,true);d.setUint32(28,22050,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);let s='';for(const x of b)s+=String.fromCharCode(x);return'data:audio/wav;base64,'+btoa(s)}
let keep=null;AU.unlock=function(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}try{if(!keep){keep=new Audio(silentWav());keep.loop=true;keep.setAttribute('playsinline','');keep.volume=.01}if(keep.paused)keep.play().catch(()=>{})}catch(e){}};
AU.start=function(){AU.unlock();if(AU.on){if(A.state!=='running')A.resume().catch(()=>{});return}try{A=new(window.AudioContext||window.webkitAudioContext)();AU.on=true;A.resume().catch(()=>{});M=A.createGain();M.gain.value=AU.mute?0:AU.vol;const cp=A.createDynamicsCompressor();M.connect(cp);cp.connect(A.destination);
  R=A.createConvolver();const n=A.sampleRate*3.2,b=A.createBuffer(2,n,A.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}R.buffer=b;const rg=A.createGain();rg.gain.value=.5;R.connect(rg);rg.connect(M);
  lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;PG=A.createGain();PG.gain.value=AU.music?1:0;lp.connect(PG);PG.connect(M);PG.connect(R);AU.mood(AU._m||'office')}catch(e){AU.on=false}};
AU.setMute=m=>{AU.mute=m;if(AU.on)M.gain.setTargetAtTime(m?0:AU.vol,A.currentTime,.08)};
const hz=n=>440*Math.pow(2,(n-69)/12);
function pad(notes,g,type,fc){layers.forEach(l=>{l.g.gain.setTargetAtTime(0,A.currentTime,.9);setTimeout(()=>l.o.forEach(o=>{try{o.stop()}catch(e){}}),5000)});layers=[];lp.frequency.setTargetAtTime(fc,A.currentTime,1);
  notes.forEach((n,i)=>{const G=A.createGain();G.gain.value=0;G.gain.setTargetAtTime(g/(1+i*.25),A.currentTime+i*.3,1.6);G.connect(lp);const os=[-5,4].map(d=>{const o=A.createOscillator();o.type=type;o.frequency.value=hz(n);o.detune.value=d+Math.random()*3;o.connect(G);const lf=A.createOscillator(),lgn=A.createGain();lf.frequency.value=.06+Math.random()*.1;lgn.gain.value=5;lf.connect(lgn);lgn.connect(o.detune);lf.start();o.start();return o});layers.push({g:G,o:os})})}
const MOOD={office:{p:[50,57,62,69],g:.085,w:'triangle',f:900,s:[74,77,81,86],e:3.4,v:.05},home:{p:[53,60,65,69],g:.085,w:'triangle',f:1100,s:[72,77,81,84,89],e:2.6,v:.06},fall:{p:[45,57,58,64],g:.1,w:'sawtooth',f:620,s:[81,82,88],e:1.1,v:.05},nerve:{p:[46,58,62,65,70],g:.07,w:'sawtooth',f:1000,s:[74,77,82,84,86,89],e:1.5,v:.06},nerve2:{p:[46,58,62,65,70,74],g:.075,w:'sawtooth',f:1600,s:[74,77,79,82,86,89,94],e:.95,v:.065},hold:{p:[45,52,57,64],g:.07,w:'triangle',f:620,s:[69,76,81],e:4.6,v:.035},morning:{p:[48,55,64,67,72],g:.075,w:'triangle',f:1500,s:[72,76,79,84,88,91],e:1.7,v:.055},win:{p:[46,58,65,70,74,77],g:.085,w:'sawtooth',f:2800,s:[82,86,89,94,98],e:.28,v:.06}};
let bell=0,bi=0;function ring(){clearTimeout(bell);const m=MOOD[AU._m];if(!m||!AU.on)return;bell=setTimeout(()=>{if(AU.on&&A.state==='running'&&AU.music&&!document.hidden){bi=(bi+1+Math.floor(Math.random()*2))%m.s.length;const n=m.s[bi],t=A.currentTime;for(const[mul,g,d]of[[1,m.v,2.4],[2.01,m.v*.35,1.3]]){const o=A.createOscillator(),G=A.createGain();o.type='sine';o.frequency.value=hz(n)*mul;G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(g,t+.012);G.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(G);G.connect(PG);o.start(t);o.stop(t+d+.1)}}ring()},m.e*1000*(.7+Math.random()*.6))}
AU.mood=function(m){AU._m=m;if(!AU.on)return;const q=MOOD[m];if(q)pad(q.p,q.g,q.w,q.f);ring()};
AU.level=function(){if(!AU.on)return-1;if(!AU.an){AU.an=A.createAnalyser();AU.an.fftSize=8192;M.connect(AU.an)}const d=new Float32Array(8192);AU.an.getFloatTimeDomainData(d);let s=0,p=0;for(const x of d){s+=x*x;p=Math.max(p,Math.abs(x))}return[Math.sqrt(s/8192),p,A.state]};
function env(f0,f1,d,g,type='sine',rev=1,del=0){if(!AU.on)return;const t=A.currentTime+del,o=A.createOscillator(),G=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(12,f1),t+d);G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(g*1.6,t+.008);G.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(G);G.connect(M);if(rev)G.connect(R);o.start(t);o.stop(t+d+.05)}
function noise(d,g,f,q=1,type='bandpass',f2,del=0){if(!AU.on)return;const t=A.currentTime+del,n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=A.createBufferSource();s.buffer=b;const F=A.createBiquadFilter();F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f,t);if(f2)F.frequency.exponentialRampToValueAtTime(f2,t+d);const G=A.createGain();G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(g*1.7,t+Math.min(.05,d*.2));G.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(F);F.connect(G);G.connect(M);G.connect(R);s.start(t)}
AU.fx=function(n,v){if(!AU.on)return;switch(n){
 case'tick':env(1900,1200,.05,.05,'square',0);break;case'step':noise(.07,.035,240+Math.random()*90,1.2);break;
 case'jump':env(210,430,.16,.05,'triangle');noise(.15,.03,1400,.7,'bandpass',500);break;case'land':env(120,52,.2,.14);noise(.1,.05,300);break;
 case'pump':env(92,58,.34,.16);noise(.28,.05,700,1,'bandpass',260,.05);break;case'set':env(520,780,.16,.07,'triangle');break;case'pick':env(420,520,.09,.05,'triangle');break;
 case'creak':env(70+v*60,64+v*70,.24,.05,'sawtooth');break;case'sag':env(190,60,.6,.1,'triangle');break;case'no':env(160,104,.3,.11,'triangle');env(151,98,.34,.08,'triangle');break;
 case'ding':[74,77,82,86].forEach((k,i)=>env(hz(k),hz(k),.9,.06,'sine',1,i*.075));break;case'name':[70,74,77].forEach((k,i)=>env(hz(k),hz(k),1.6,.045,'triangle',1,i*.05));break;
 case'fire':env(60,980,.55,.17,'sawtooth');noise(1.1,.22,300,.6,'bandpass',5200);env(44,30,1.3,.4);[58,65,70,77].forEach((k,i)=>env(hz(k),hz(k),1.9,.07,'sawtooth',1,.18+i*.03));break;
 case'doors':noise(.5,.12,2400,.8,'bandpass',700);break;case'slam':env(90,30,.5,.45);noise(.35,.3,500,.6,'bandpass',160);break;case'coo':env(430,620,.28,.07,'triangle');env(600,470,.34,.06,'triangle',1,.26);break;case'cry':for(let i=0;i<3;i++){env(560,760,.2,.06,'sawtooth',1,i*.42);env(740,470,.24,.05,'sawtooth',1,i*.42+.18)}break;case'spin':noise(.3,.03,3200,3,'bandpass',5200);env(hz(86),hz(90),.3,.03,'sine');break;case'wind':noise(2.6,.13,300,.7,'bandpass',1500);break;case'ring':env(3140,3130,4.6,.03,'sine',0);env(3168,3160,4.6,.02,'sine',0);break;
 case'drip':env(900,1500,.12,.05);break;case'boom':env(70,24,2.4,.5);noise(1.6,.1,180);break;case'rain':noise(6,.02,5200,.4);break;case'honk':for(let i=0;i<2;i++){env(392,388,.34,.05,'sawtooth',1,i*.46);env(494,490,.34,.045,'sawtooth',1,i*.46)}break;case'heart':env(62,38,.2,.3);env(56,34,.24,.24,'sine',1,.27);break}};
})();
