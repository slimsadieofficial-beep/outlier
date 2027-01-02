'use strict';
const J=makeJade();const Game={touch:null,drag:null,drop:null,mode:'menu',follow:true};
const $=i=>document.getElementById(i);
const store={key:'coatcheck',get(){try{return JSON.parse(localStorage.getItem('coatcheck')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('coatcheck',JSON.stringify(Object.assign(store.get(),o)))}catch(e){}}};
/* ---------- Jade's movement ---------- */
function moveJade(dt){if(J.lock){J.vx=damp(J.vx,0,9,dt);return}
  const m=moveAxis(),top=300;J.vx=damp(J.vx,m*top,J.ground?(m?9:13):4.5,dt);if(Math.abs(m)>.1)J.f=Math.sign(m);
  const jf=SET.jump;if(IN.jump&&V.t-IN.jt>(jf==='g'?.03:jf==='f'?.17:.1))IN.jump=false;
  if(IN.jump){if(J.ground||J.coy>0){J.vy=-640;J.ground=false;J.coy=0;J.jumps=1;IN.jump=false;AU.fx('jump')}else if(J.jumps<2&&J.vy>-430){IN.jump=false;J.vy=-590;J.jumps=2;AU.fx('jump');for(let i=0;i<9;i++)mote({x:J.x+(Math.random()-.5)*26,y:J.y,vx:(Math.random()-.5)*130,vy:30+Math.random()*60,l:.6,r:2.4,c:'#ffd975',d:2})}if(jf==='g')IN.jump=false}
  const was=J.y;J.x+=J.vx*dt;const lim=R.curt[0]<.6?1948:R.curt[1]<.6?3110:5200;J.x=clamp(J.x,150,lim);
  const gy=streetY(J.x),ly=lashY(J.x);let g=gy;if(ly<gy&&(J.onLash?J.y<=ly+14:was<=ly+4&&J.vy>=0))g=ly;
  if(J.ground){J.onLash=g===ly;J.y=g;J.vy=0;J.coy=.1;if(g!==ly&&J.was==='lash'){J.ground=false;J.y=was;J.coy=.1}J.was=J.onLash?'lash':'street';const s=Math.floor(J.ph/Math.PI);if(Math.abs(J.vx)>70&&s!==J.ls){J.ls=s;AU.fx('step');mote({x:J.x,y:J.y+3,vx:-J.vx*.1,vy:-14,l:.5,r:3,c:'#ffd0a8'})}}
  else{J.coy-=dt;J.vy+=1750*dt*(J.vy>0?1.12:1);J.y+=J.vy*dt;if(J.y>=g&&J.vy>=0){const hit=J.vy;J.y=g;J.vy=0;J.ground=true;J.jumps=0;J.sq=clamp(hit/620);J.was=g===ly?'lash':'street';J.onLash=g===ly;if(hit>240){AU.fx('land');for(let i=0;i<7;i++)mote({x:J.x+(Math.random()-.5)*24,y:J.y+2,vx:(Math.random()-.5)*190,vy:-30-Math.random()*40,g:160,l:.5,r:3,c:'#ffcfa8',d:2})}}}}
function follow(){if(!Game.follow)return;camTo(J.x+(J.f>0?120:-70)+J.vx*.14,lerp(96,J.y-140,.35)+(J.look>0?-60*J.look:0),1.1,2.6)}
/* ---------- the room, beat by beat ---------- */
function resetRoom(){RX=null;G={};Object.assign(R,{t:0,leak:19,push:0,wave:null,curt:[0,0],tags:{},flag:null,ghost:null,ghostK:0,doors:{g:0,v:0},rush:[],beat:0,toks:[],lever:0,rot2:0,p2:'stuck',strength:0,tries:0,cap:9,fired:false,pushing:false,chalk:0,done:false,found:{},held:null,onFire:null,carry:null,memo:0,miss:0,hint:0,idle:0,sel:null,busy:false,capT:0,pick:null,sky:0});R.tok={};MOTES.length=0;capClear();todo('');V.slow=1;
  for(let i=0;i<5;i++)R.toks.push({k:'g',i,hx:1400+i*52+(i>2?215:0),hy:0});for(let i=0;i<5;i++)R.toks.push({k:'v',i,hx:1405+i*50+(i>2?205:0),hy:0});R.toks.forEach(k=>{k.x=k.hx;k.y=home(k)});
  Object.assign(J,{vx:0,vy:0,lock:false,push:0,gest:null,look:0,wide:0,mouth:0,ready:false,ground:true,hide:false,f:1,ang:{},shut:0,s:1.24,onLash:false,was:'street'});Game.follow=true;Game.touch=touchRoom;Game.drag=dragRoom;Game.drop=dropRoom}
const home=k=>k.k==='g'?streetY(k.hx)-4:34;
function slotPos(k){const n=k.slot-1,a=(k.k==='g'?Math.PI/2:-Math.PI/2)+(n-1.5)*.72;return{x:PUMPS[1]+Math.cos(a)*50,y:146+Math.sin(a)*50}}
function touchRoom(w){
  if(R.beat===1&&!R.busy){if(Math.hypot(w.x-(PUMPS[1]+118),w.y-130)<62){pull();return true}
    let b=null,bd=46;for(const k of R.toks){const p=k.slot?slotPos(k):{x:k.x,y:k.y-30};const d=Math.hypot(w.x-p.x,w.y-p.y);if(d<bd){bd=d;b=k}}if(b){b.slot=0;loadText();b.x=w.x;b.y=w.y;R.held=b;AU.fx('pick');return true}}
  if(R.beat===2&&!R.fired&&!R.noPush&&Math.abs(w.x-PX)<360&&w.y>streetY(PX)-24){R.pushing=true;R.strength=0;return true}
  if(R.beat===3&&R.pick){if(Math.hypot(w.x-PX+205,w.y-120)<72){R.pick('g');return true}if(Math.hypot(w.x-PX-205,w.y-120)<72){R.pick('v');return true}if(Math.hypot(w.x-PUMPS[2],w.y-146)<92){R.pick('p');return true}}
  if(R.flag&&!R.flag.set&&Math.abs(w.x-2150)<120&&w.y<300){R.flag.grab=true;R.flag.y=clamp(w.y,-318,220);AU.fx('pick');return true}
  if(!R.found.n19&&Math.hypot(w.x-2215,w.y-240)<44&&R.beat!==2){R.found.n19=1;clue19();return true}
  if(!R.found.wig&&Math.hypot(w.x-CROWD[18].x,w.y+60)<80&&Math.abs(J.x-1262)<520){R.found.wig=1;clueWig();return true}
  return false}
function dragRoom(w,p,g){if(R.held){R.held.x=w.x;R.held.y=w.y+8}if(R.pushing)R.strength=clamp((g.sy-p.y)/11.5,0,40);if(R.flag&&R.flag.grab)R.flag.y=clamp(w.y,-318,220)}
function dropRoom(w){if(R.held){const k=R.held;R.held=null;if(Math.hypot(k.x-PUMPS[1],k.y-20-146)<112){const used=R.toks.filter(o=>o.k===k.k&&o.slot).map(o=>o.slot);for(let i=1;i<=4;i++)if(!used.includes(i)){k.slot=i;break}AU.fx(k.slot?'set':'no');loadText()}if(!k.slot){const x0=k.x,y0=k.y;tween(.4,u=>{if(R.held!==k&&!k.slot){k.x=lerp(x0,k.hx,u);k.y=lerp(y0,home(k),u)}})}}
  if(R.pushing){R.pushing=false;if(R.push>2.5){R.tries++;AU.fx('sag');R.onSag&&R.onSag(R.tries)}}
  if(R.flag&&R.flag.grab){R.flag.grab=false;const m=R.flag.marks;let b=0;m.forEach((y,i)=>{if(Math.abs(y-R.flag.y)<Math.abs(m[b]-R.flag.y))b=i});const y0=R.flag.y;tween(.18,u=>R.flag.y=lerp(y0,m[b],u));R.flag.set=true;R.flag.i=b;AU.fx('set');R.onFlag&&R.onFlag(b)}}
async function clue19(){const a=[cam.tx,cam.ty,cam.tz],f=Game.follow;Game.follow=false;J.lock=true;camTo(2215,232,3.4,2.4);AU.fx('name');await wait(1);await say('jade','That\u2019s my handwriting. That\u2019s my handwriting when I was little.');store.set({n19:1});J.lock=false;Game.follow=f;if(!f)camTo(...a)}
async function clueWig(){const a=[cam.tx,cam.ty,cam.tz],f=Game.follow;Game.follow=false;J.lock=true;camTo(1262,-90,2.3,2.2);AU.fx('name');await wait(1);await say('jade','I know that wig.');store.set({wig:1});J.lock=false;Game.follow=f;if(!f)camTo(...a)}
async function pull(){if(R.busy)return;R.busy=true;const g=R.toks.filter(k=>k.slot&&k.k==='g').length,v=R.toks.filter(k=>k.slot&&k.k==='v').length;await tween(.22,k=>R.lever=k);AU.fx('pump');
  if(!g&&!v){await tween(.3,k=>R.lever=1-k);await say('jade','He needs somebody to move.',{wait:false});R.busy=false;return}
  tween(1.1,k=>R.rot2=k*Math.PI);await wait(1.15);const net=g-v;cam.shake=.35;
  R.miss=(R.miss||0)+(g===3&&v===2?0:1);const out=()=>{if(R.miss>1)memo();R.toks.forEach(k=>{if(k.slot){k.slot=0;k.x=k.hx;k.y=home(k)}});R.rot2=0;loadText()};
  if(g===3&&v===2){R.toks=[];R.p2='ok';R.rot2=.5;burst(PUMPS[1]);AU.fx('ding');for(let i=0;i<34;i++)mote({x:PUMPS[1],y:146,vx:(Math.random()-.5)*520,vy:(Math.random()-.5)*480,l:1.1,r:3.4,c:i%2?'#ffd34d':'#b79bff',d:1.6});tween(.3,k=>R.lever=1-k);
    AU.fx('sag');await tween(2.2,k=>{R.leak=19*(1-k);cam.shake=Math.max(cam.shake,.22*(1-k))});AU.mood('nerve2');R.pumpDone&&R.pumpDone();return}
  const l0=R.leak;if(net>0){await tween(.7,k=>R.leak=l0-7*k);out();await tween(.7,k=>R.leak=l0-7+7*k);await say('jade',`It sank a little, and then he choked. ${g} out and ${v} in isn\u2019t how the other one does it.`)}
  else if(net===0){out();AU.fx('no');await say('jade','An even trade. Nothing changed, so the street didn\u2019t move.')}
  else{await tween(.6,k=>R.leak=l0+6*k);out();AU.fx('no');await say('jade','That brought more in than it threw out. It went up. Wrong way.');tween(.8,k=>R.leak=l0+6-6*k)}
  tween(.3,k=>R.lever=1-k);R.busy=false}
async function enterRoom(fromFilm){const A=(resetRoom(),R.tok),ok=()=>R.tok===A;Game.mode='room';IN.on=true;$('skip').hidden=true;document.body.classList.remove('filming');hudShow(true);store.set({film:1});
  Object.assign(look,{mode:1,dof:.85,vig:.5,bloom:1,sat:1.12,tint:[1,1,1],ring:0,fadeC:[1,.86,.6]});AU.mood('nerve');
  J.x=250;J.lock=true;J.y=-1250;J.vy=300;J.ground=false;J.wide=1;Game.follow=false;camCut(330,-1040,.9);tween(1.4,k=>{look.fade=(fromFilm?1:.999)*(1-k);look.flash=.3*(1-k)});tween(3.5,k=>{look.warp=1.5*(1-k);look.ca=.024-.02*k});look.bars=.105;
  /* the fall, with the title over it */
  J.falling=true;if(fromFilm){const tt=$('title');tt.classList.remove('small');tt.querySelector('h1').textContent='Coat Check';tt.querySelector('i').textContent='1 \u00b7 Going In';tt.classList.add('on');setTimeout(()=>$('title').classList.remove('on'),4200)}
  const y0=-1250,T=fromFilm?4.4:2;for(let i=0;i<70;i++)mote({x:60+Math.random()*640,y:-1300+Math.random()*1500,vx:0,vy:-190-Math.random()*260,l:2+Math.random()*3,r:2.4,c:i%2?'#ffe6b0':'#b9f3dc'});
  AU.fx('wind');await tween(T,k=>{J.y=lerp(y0,streetY(J.x),k);J.x=250+Math.sin(k*7)*26*(1-k);J.vy=420;cam.x=cam.tx=lerp(330,370,k);cam.y=cam.ty=lerp(-1040,64,smooth(.1,1,k));cam.z=cam.tz=lerp(.9,1.1,k)},k=>k*k*.62+k*.38);if(!ok())return;
  J.falling=false;J.y=streetY(250);J.vy=0;J.ground=true;J.sq=1.5;J.jumps=0;AU.fx('boom');AU.fx('land');cam.shake=.9;for(let i=0;i<26;i++)mote({x:250,y:276,vx:(Math.random()-.5)*620,vy:-60-Math.random()*190,g:330,l:.9,r:3.6,c:i%2?'#ffd8ae':'#ffb59e',d:1.5});tween(.9,k=>look.bars=.105*(1-k));
  J.gest={l1:1.5,k1:-2.1,l2:1.2,k2:-2.2,lean:.5,a1:-.3,a2:.4,bob:34,head:.1};await wait(1);J.gest=null;await wait(.5);J.look=1;camTo(430,10,1.0,1.4);await wait(.9);if(!ok())return;
  J.mouth=1;await say('jade','No fucking way.');J.mouth=0;if(!ok())return;await say('jade','I\u2019m inside my own brain. I am tripping balls.');if(!ok())return;J.look=0;J.wide=.3;
  await say('guide','One thing at a time. Look for what\u2019s missing.');if(!ok())return;
  J.lock=false;Game.follow=true;todo('Arrows walk. The up arrow jumps, twice if you want.');until(()=>J.x>520).then(()=>ok()&&todo(''));
  await until(()=>J.x>820||!ok());if(!ok())return;
  (async()=>{await say('jade','Who are all these people?',{wait:false});if(ok()&&!R.beat)await say('guide','The gold ones want in. Watch what he does about it. Count them.',{wait:false,hold:3.4})})();
  await until(()=>J.x>1370||!ok());if(!ok())return;capClear();
  /* beat 1: the pump that fell asleep */
  Game.follow=false;R.beat=1;camTo(1610,126,1.05,1.8);await say('jade','This one fell asleep. And the street\u2019s too high here. It\u2019s all twitchy.');if(!ok())return;
  R.idle=0;loadText();await new Promise(r=>R.pumpDone=r);if(!ok())return;todo('');R.beat=0;if(R.memo)tween(.4,k=>R.memo=1-k);
  tween(.9,k=>R.tags.a=k,k=>k);AU.fx('name');camTo(1620,20,1.02,1.6);await wait(1.1);await say('jade','So it isn\u2019t off. It\u2019s working hard just to stay down here.');if(!ok())return;
  Game.follow=true;AU.fx('doors');tween(1.5,k=>R.curt[0]=k);
  await until(()=>J.x>2290||!ok());if(!ok())return;
  /* beat 2: the push */
  J.lock=true;Game.follow=false;camTo(PX,62,.93,1.7);const jx=J.x;J.f=1;await tween(1,k=>{J.vx=170;J.x=lerp(jx,PX-8,k);J.y=streetY(J.x)},k=>k);J.vx=0;R.beat=2;R.cap=9;R.stand=true;if(!ok())return;
  todo('Hold the hand button, or slide your thumb up from the rings. Let go, and try again.');let said=0;
  R.onSag=n=>{if(n===1){R.cap=12.5;say('jade','It sagged right back.',{wait:false})}else if(n>=2&&said<2){R.cap=40;said=2;say('guide','A little shove is only a little shove. Get it to the chalk line.',{wait:false,hold:3})}};
  await new Promise(r=>R.onFire=r);if(!ok())return;todo('');await fire(true);if(!ok())return;
  tween(.9,k=>R.tags.b=k,k=>k);AU.fx('name');await say('jade','HOLY shit.');if(!ok())return;
  await say('jade','Okay. It\u2019s stuck up here. What gets it back down?');if(!ok())return;
  R.beat=3;R.sel=0;todo('Open something. Tap it, or pick with the arrows and press the hand.');
  for(;;){const p=await new Promise(r=>R.pick=r);R.pick=null;if(!ok())return;if(p==='g'){AU.fx('no');for(let i=0;i<4;i++){R.doors.g=.12;await wait(.06);R.doors.g=0;await wait(.06)}await say('jade','It slammed shut at the top, and it won\u2019t budge. More gold would only push me higher anyway.');continue}
    if(p==='p'){AU.fx('pump');burst(PUMPS[2]);const q=R.push;await tween(.6,k=>R.push=q-1.6*k);await say('jade','He moved it about one step. At this rate I\u2019ll be here till Tuesday.');continue}
    break}
  todo('');R.beat=0;AU.fx('doors');tween(.5,k=>R.doors.v=k);leave(18);await wait(.5);AU.fx('sag');const q=R.push;await tween(1.5,k=>R.push=lerp(q,-9,k));await say('jade','The violet ones walked out, and the street went down with them. Too far down, even.');if(!ok())return;tween(.8,k=>R.doors.v=1-k);tween(1.2,k=>R.push=-9*(1-k));AU.fx('ding');
  /* beat 4: call it before you do it */
  await wait(.5);await say('jade','What if I shove it twice as hard?');if(!ok())return;camTo(PX-70,6,.86,1.7);R.flag={y:140,marks:[40,-PEAK*ST,-218,-290],set:false};AU.fx('set');
  R.flag.i=0;todo('How high will it go this time? Hang the flag there first. Drag it, or use the arrows and the hand.');const g=await new Promise(r=>R.onFlag=r);if(!ok())return;
  R.fired=false;R.push=0;R.beat=2;R.cap=40;R.onSag=null;R.ghost=-PEAK*ST;todo('Now shove it. Hold on and don\u2019t let go.');await new Promise(r=>R.onFire=r);if(!ok())return;todo('');tween(.6,k=>R.ghostK=k);await fire(false);if(!ok())return;
  const hit=g===1;if(hit){AU.fx('ding');await say('jade','Called it. Same height, to the inch.')}else{AU.fx('no');const fy=R.flag.y;await tween(.9,k=>R.flag.y=lerp(fy,R.flag.marks[1],k));await say('jade','It went exactly as high as last time. It doesn\u2019t care how hard I push.')}if(!ok())return;
  R.tags.b=0;tween(.9,k=>R.tags.c=k,k=>k);AU.fx('name');await say('jade','So a loud feeling isn\u2019t a taller one. It\u2019s just more of them, faster.');if(!ok())return;
  /* ride it out */
  todo('');AU.mood('win');AU.fx('fire');AU.fx('wind');R.flag=null;tween(.7,k=>{R.ghostK=1-k;R.tags.c=1-k});tween(.6,k=>R.curt[1]=k);R.wave={x:PX,a:R.push};R.push=0;R.beat=0;R.stand=false;J.wide=1;J.gest={lean:.28,l1:.7,k1:-.9,l2:-.5,k2:-.3,a1:-2.2,e1:.2,a2:-1.7,e2:.3,head:-.1,bob:6};J.mouth=1;
  say('jade','Okay, this is the best I\u2019ve felt all year.',{wait:false,hold:3});
  await tween(3.3,k=>{R.wave.x=lerp(PX,4300,k);J.x=R.wave.x-6;J.y=streetY(J.x);J.vx=900;look.fire=.75+.25*Math.sin(V.t*20);camTo(J.x+210,J.y-10,.96,7);cam.shake=Math.max(cam.shake,.26);if(Math.random()<.9)mote({x:J.x-20,y:J.y-40-Math.random()*70,vx:-300-Math.random()*240,vy:(Math.random()-.5)*60,l:.9,r:4,c:Math.random()<.5?'#ffd34d':'#ff9fc0',d:.6})},k=>k*k*.7+k*.3);if(!ok())return;
  J.ground=false;const jy=J.y;AU.fx('jump');tween(2,k=>look.fire=1-k);await tween(3,k=>{J.x=4300+k*520;J.y=lerp(jy,-900,Math.sin(k*Math.PI*.5));J.vy=-200;R.sky=smooth(0,.8,k);camTo(J.x+60,J.y-20,lerp(.96,.74,k),5)},k=>k);if(!ok())return;
  J.gest={lean:0,l1:.5,k1:-.7,l2:-.2,k2:-.6,a1:-1.7,e1:.3,a2:1.7,e2:-.3,head:-.25,bob:0};V.slow=.45;await wait(.9);tween(1.5,k=>{look.fade=k;look.fadeC=[.07,.03,.16]});await wait(1.6);if(!ok())return;V.slow=1;const s1=store.get();store.set({r1:1,room:Math.max(s1.room||1,2)});enterRX(2)}
async function fire(first){V.slow=.35;AU.fx('fire');look.flash=.5;tween(.5,k=>look.flash=.5*(1-k));R.doors.g=1;flood(first?60:44);cam.shake=1;camTo(PX,-48,.82,3.4);J.wide=1;J.mouth=1;J.push=0;const p=R.push;tween(.34,k=>look.fire=k);
  await tween(.5,k=>{R.push=lerp(p,PEAK-R.rest,k)},k=>1-Math.pow(1-k,2.2));V.slow=1;cam.shake=.8;tween(.25,k=>R.doors.g=1-k);AU.fx('land');for(let i=0;i<40;i++)mote({x:PX+(Math.random()-.5)*600,y:streetY(PX)+20,vx:(Math.random()-.5)*300,vy:-160-Math.random()*300,g:330,l:1.3,r:3.6,c:i%3?'#ffd34d':'#fff3d0',d:1});camTo(PX,-48,.82,2);tween(1.6,k=>look.fire=1-k*.72);J.mouth=0;await wait(.7);J.wide=.3}
/* the next room, seen from the air: a road like a string of pearls */
function pearls(){if(R.sky<=0)return;const c=C,t=V.t;world(c,1);c.globalAlpha=R.sky;const x0=cam.x-V.w/cam.z,x1=cam.x+V.w/cam.z;c.fillStyle=lg(c,0,-1500,0,-300,'#120a2c','#2a1150','#7b2c6e','rgba(255,150,130,0)');c.fillRect(x0,-1900,x1-x0,1640);for(let i=0;i<90;i++){const x=4000+rnd(i)*2200,y=-1500+rnd(i+80)*1000;c.fillStyle=`rgba(255,240,220,${.3+.6*rnd(i+5)})`;c.beginPath();c.arc(x,y,1+rnd(i+3)*1.8,0,TAU);c.fill()}
  const P=u=>[4480+u*1500,-760-Math.sin(u*Math.PI)*-210-u*90];c.strokeStyle='#ffd0c0';c.lineWidth=7;c.beginPath();for(let i=0;i<=40;i++){const p=P(i/40);c.lineTo(p[0],p[1])}c.stroke();world(L,1,.5);for(let i=0;i<9;i++){const a=P(i/9+.012),b=P((i+1)/9-.02);const ax=Math.atan2(b[1]-a[1],b[0]-a[0]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);c.save();c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(ax);c.fillStyle=rg(c,-l*.16,-16,4,l*.56,'#ffffff','#ffeef0','#f3c9dc','#9c6aa8');c.beginPath();c.ellipse(0,0,l/2,33,0,0,TAU);c.fill();c.restore();const k=Math.max(0,1-Math.abs(((t*1.4)%1.3)*9-i)*.8);glow(a[0]-8,a[1],70+k*60,'#7cffcb',(.45+k*.55)*R.sky)}c.globalAlpha=1}
/* ---------- loop ---------- */
let last=0,acc=0,slowN=0,q=1;
function size(){const w=innerWidth,h=innerHeight,el=$('v');const asp=clamp(w/h,1.33,2.25),dw=Math.min(w,h*asp),dh=dw/asp;el.style.width=dw+'px';el.style.height=dh+'px';$('stage').style.width=dw+'px';$('stage').style.height=dh+'px';$('stage').style.setProperty('--u',dh/720+'px');V.w=720*asp;V.h=720;const px=Math.min((devicePixelRatio||1)*dh/720,1.5)*q;V.px=px;const W=Math.round(V.w*px),H=Math.round(720*px);scv.width=W;scv.height=H;lcv.width=W>>1;lcv.height=H>>1;GL.size(W,H);look.vw=V.w;look.vh=720;document.body.classList.toggle('tall',h>w*1.05)}
function step(dt){if(Game.paused)return;const d=dt*V.slow;V.dt=d;V.t+=d;timeStep(dt*(V.slow<1?Math.max(V.slow,.35):1));
  if(Game.mode==='room'&&RX){moveRX(d);followRX();kStep(d);RX.step&&RX.step(d);uiStep(d)}
  else if(Game.mode==='room'){if(!J.falling){if(R.stand){J.y=streetY(J.x);J.ground=true;J.push=damp(J.push,0,5,d)}moveJade(d)}follow();roomStep(d);uiStep(d);
    const ng=R.pushing?1:0;J.look=damp(J.look,R.beat===2?.1:J.look,3,d)}
  jadeStep(J,Math.min(d,1/40));moteStep(d);camStep(d);capStep(dt);IN.tapped=false}
function paint(){screen(C);C.globalAlpha=1;C.clearRect(0,0,V.w,V.h);screen(L,.5);L.globalCompositeOperation='source-over';L.fillStyle='#000';L.fillRect(0,0,V.w,V.h);L.globalCompositeOperation='lighter';
  if(SET.calm){cam.shake=0;look.warp*=.15;look.flash*=.2;look.ring=0}look.sat=(FM.on||Game.mode!=='room')?look.sat:1.12;look.t=V.t;look.cx=cam.x+cam.sx;look.cy=cam.y+cam.sy;look.cz=cam.z;
  if(FM.on||Game.mode==='menu'){film();look.fx=.5;look.fy=.5;world(L,1,.5);moteDraw()}
  else if(RX){paintRX();look.fx=clamp((J.x-cam.x)*cam.z/V.w+.5,.25,.75);look.fy=clamp((J.y-80-cam.y)*cam.z/720+.5,.3,.7)}
  else{roomDraw();pearls();world(C);world(L,1,.5);jadeDraw(J,{rim:'#ffe6c0'});glow(J.x,J.y-90,130,'#ffcf9a',.12);roomFront();look.fx=clamp((J.x-cam.x)*cam.z/V.w+.5,.2,.8);look.fy=clamp((J.y-80-cam.y)*cam.z/720+.5,.3,.72)}
  const fl=look.flash;if(SET.bright)look.flash+=.07;GL.render(scv,lcv,look);look.flash=fl}

function frame(now){const raw=Math.min(.1,(now-last)/1000||.016);last=now;if(!document.hidden){step(Math.min(raw,1/24));paint();if(raw>.03){if(++slowN>70&&q>.62){q*=.84;slowN=0;size()}}else slowN=Math.max(0,slowN-1)}if(!window.CCHOLD)requestAnimationFrame(frame)}
function begin(film,n){J.kid=false;$('bNext').hidden=true;if(n>1&&!film){$('menu').classList.remove('on');$('end').classList.remove('on');R.done=false;document.body.classList.add('playing');document.body.classList.remove('filming');AU.start();enterRX(n);return}R.done=false;RX=null;$('menu').classList.remove('on');$('end').classList.remove('on');AU.start();capClear();FM.tok=null;timers.length=0;$('skip').hidden=!film;document.body.classList.add('playing');document.body.classList.toggle('filming',film);hudShow(!film);if(film){Game.mode='film';playFilm().then(()=>{$('skip').hidden=true})}else{FM.on=false;enterRoom(false)}}
function boot(){scv=document.createElement('canvas');lcv=document.createElement('canvas');C=scv.getContext('2d');L=lcv.getContext('2d');CAP.el=$('cap');CAP.who=$('who');CAP.tx=$('tx');doEl=$('todo');
  if(!GL.init($('v'))){$('nogl').hidden=false;return}buildSprites();buildFilm();initInput($('v'));size();addEventListener('resize',size);
  camCut(40,-40,1.14);Object.assign(look,{mode:0,fade:0,dof:.9,vig:.85,tint:[.94,.93,1],bars:0});
  bootUI();
  (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{last=performance.now();if(!window.CCHOLD)requestAnimationFrame(frame)})}
boot();
window.CC={step:(n,dt=1/30)=>{for(let i=0;i<n;i++)step(dt)},paint,J,R,V,cam,look,FM,IN,CAP,begin,enterRoom,resetRoom,Game,size,AU};
