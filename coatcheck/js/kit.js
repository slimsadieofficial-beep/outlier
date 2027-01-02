/* Shared parts for rooms 2 and up: entering, leaving, choosing, placing, clues, people. */
'use strict';
const ROOMS={};let RX=null,G={};
const CHS=[{name:'Going In',a:1},{name:'Small Jade',a:13},{name:'The Bedroom',a:25}],chOf=n=>n>=400?n-400:n>=300?n-300:n>=200?n-200:n>100?n-101:n>24?2:n>12?1:0,rmNo=n=>n>24?n-24:n>12?n-12:n,TOP=30;/* rooms 101 and up are Back Rooms, one per chapter */
const CHEND={0:['There’s more of chapter 2 on the way.',''],17:['She crossed thin air, because Mom looked happy.','Next room: Inside the Drawing.'],20:['She asked anyway, all the way back up to seven.','Next room: The Room Before the Room.'],22:['Somebody came and took the yarn.','Next room: Goed and Foots.'],23:['She let that one go by.','Next room: Three Babies on a Porch.'],24:['Somebody’s been cut right out of the picture.','That’s all of chapter 2. In two days, there’s a short check to see what stuck.'],25:['You had all twelve of them, for half a second.','Next room: The Mess That Moved.'],26:['You only get what you’re lighting.','Next room: The Street That Plays Itself.'],27:['It has to come first.','Next room: Blanket Fort, Four Hangers.'],28:['She can’t hang up what nobody hands her.','Next room: The Candy Machine Skyline.'],29:['She’s still pulling.','Next room: The Floor Is Lava.'],30:['You made it all the way to the bed.','Next room: Too Good a Day. It isn’t built yet.']};/* what the end screen says after the newest room */
const live=p=>{const t=G.tok;return p.then(v=>G.tok===t?v:new Promise(()=>{}))};
const S=(w,t,o)=>live(say(w,t,o)),Wt=s=>live(wait(s)),TW=(s,f,e)=>live(tween(s,f,e)),U=f=>live(until(f));
const aside=(w,t,h)=>{say(w,t,{wait:false,hold:h||0})};
const COL=h=>hx(h).map(v=>v/255);
function sky(a,b,c){look.mode=0;look.sky=[COL(a),COL(b),COL(c)]}
/* ---------- going in and out ---------- */
async function enterRX(n,o={}){timers.length=0;capClear();todo('');FM.on=false;FM.tok=null;R.tok=null;R.beat=0;R.flag=null;R.wave=null;R.stand=false;V.slow=1;MOTES.length=0;RX=ROOMS[n];
  G={n,t:0,fr:1,q:0,tags:[],tok:{},miss:{},marks:[],cl:null};Game.mode='room';IN.on=true;$('skip').hidden=true;document.body.classList.remove('filming');hudShow(true);
  Object.assign(J,{x:RX.start?RX.start[0]:200,vx:0,vy:0,f:1,s:1.24,lock:false,push:0,gest:null,look:0,wide:0,mouth:0,shut:0,ready:false,ground:true,jumps:0,hide:false,falling:false,onLash:false,pl:null,kid:!!RX.kid,shoes:RX.shoes||1,air:false});J.y=RX.start?RX.start[1]:RX.ground(J.x);G.safe=[J.x,J.y];
  Object.assign(look,{fire:0,warp:0,ca:.004,bloom:1,dof:.8,vig:.5,flash:0,ring:0,bars:0,sat:1.12,tint:[1,1,1],fade:1,fadeC:COL(o.c||RX.c||'#1a0d33')});
  Game.follow=true;Game.touch=kTouch;Game.drag=kDrag;Game.drop=kDrop;RX.init&&RX.init();const c=RX.cam?RX.cam():[J.x+120,J.y-130,1.05];camCut(c[0],c[1],c[2]*1.12);AU.mood(RX.mood||'nerve');
  tween(.9,k=>look.fade=1-k);if(n<100)store.set({at:n,room:Math.max(store.get().room||1,n)});card(n,RX.name);
  try{await RX.run()}catch(e){console.error(e)}
  if(!RX.noFree)await freeTime();
  await leaveRX()}
/* the room is solved and it's yours: look around for as long as you like */
const left=()=>(RX.clues||[]).filter(c=>!gotClue(c.id)).length;
function freeLabel(){const a=(RX.clues||[]).length,l=left();$('bNextN').textContent=a?`Clues here: ${a-l} of ${a}`:'';if(G.free)todo(l?RX.freeText||'Look around for as long as you want. Something’s still hidden in here.':'You’ve found everything in here.')}
async function freeTime(){G.free=1;G.ft=0;G.view=null;G.ch=G.pl=null;G.busyQ=0;Object.assign(J,{lock:false,air:false,gest:null,hide:false,mouth:0,look:0});RX.onFree&&RX.onFree();freeLabel();$('bNext').hidden=false;await live(new Promise(r=>G.go2=r));$('bNext').hidden=true;G.free=0;J.lock=true;todo('');if(RX.outro)await RX.outro()}
function card(n,name){const t=$('title');t.querySelector('h1').textContent=name;t.querySelector('i').textContent=n>=400?'On the way to chapter '+(n-399):n>100?'Chapter '+(chOf(n)+1):n?'Room '+rmNo(n)+' of 12':'';t.classList.add('small','on');clearTimeout(card.t);card.t=setTimeout(()=>t.classList.remove('on'),2600)}
async function leaveRX(){const n=G.n,s=store.get(),q=s.q||{};q[n]=G.marks;store.set({q,room:n>100?s.room||1:Math.max(s.room||1,Math.min(TOP,n+1)),done:Object.assign({},s.done,{[n]:1})});look.fadeC=COL(n>=400?'#f98ca4':ROOMS[n+1]&&n<100?ROOMS[n+1].c||'#1a0d33':'#0d0620');AU.fx('wind');const z=cam.tz;if(Game.follow){Game.follow=false}tween(.9,k=>{cam.tz=z*(1+k*.5)});await TW(.95,k=>look.fade=k);if(n===402)startCh3();else if(n<100&&n%12&&ROOMS[n+1])enterRX(n+1);else endChapter(n)}
/* first try counts; every try teaches */
function mark(ok){const q=G.q;if(G.miss[q]==null){G.miss[q]=!ok;G.marks[q]=ok?1:0}if(ok){AU.fx('ding');G.idle=0}else AU.fx('no')}
function ask(i,text){G.q=i;G.hint=0;G.idle=0;todo(text)}
/* ---------- choose one thing in the room ---------- */
const P2=i=>typeof i.p==='function'?i.p():i.p||[i.x,i.y];
function choose(list,o={}){return live(new Promise(r=>{G.ch={list,foc:o.foc||0,quiet:o.quiet,r,dead:new Set()}})).then(i=>{G.ch=null;return i})}
function kHit(list,w,skip){let b=-1,bd=1e9;list.forEach((i,n)=>{if(skip&&skip(i,n))return;const p=P2(i),d=Math.hypot(w.x-p[0],w.y-p[1]),r=(i.r||50)+22;if(d<r&&d<bd){bd=d;b=n}});return b}
/* ---------- put things where they go ---------- */
function place(toks,slots,done,o={}){toks.forEach(t=>{if(t.slot==null){t.x=t.hx;t.y=t.hy}});return live(new Promise(r=>{G.pl=Object.assign({toks,slots,done,foc:0,held:null,r},o)})).then(v=>{G.pl=null;return v})}
function putTok(t,si){const P=G.pl;if(!P)return;if(P.accept&&!P.accept(t,si)){goHome(t);return}P.toks.forEach(q=>{if(q!==t&&q.slot===si){q.slot=null;goHome(q)}});t.slot=si;const p=P2(P.slots[si]),x=t.x,y=t.y;tween(.16,k=>{t.x=lerp(x,p[0],k);t.y=lerp(y,p[1],k)});AU.fx('set');P.put&&P.put(t,si);if(P.done&&P.done())P.r(true)}
function goHome(t){const x=t.x,y=t.y;t.slot=null;tween(.35,k=>{if(G.pl&&G.pl.held===t||t.slot!=null)return;t.x=lerp(x,t.hx,k);t.y=lerp(y,t.hy,k)})}
/* ---------- touch and buttons, one path ---------- */
function kTouch(w){if(G.ch){const i=kHit(G.ch.list,w);if(i>=0){G.ch.foc=i;AU.fx('pick');G.ch.r(i);return true}}
  if(G.pl){const P=G.pl,i=kHit(P.toks.map(t=>({x:t.x,y:t.y,r:t.r||44})),w,(t,n)=>P.toks[n].fix);if(i>=0){const t=P.held=P.toks[i];t.was=t.slot;t.slot=null;P.byTouch=true;t.sx=w.x;t.sy=w.y;AU.fx('pick');P.lift&&P.lift(t);return true}}
  if(RX.clues&&(!J.lock||G.ch||G.pl)&&!G.look)for(const c of RX.clues)if(!gotClue(c.id)&&(!c.when||c.when())){const p=P2(c);if(Math.hypot(w.x-p[0],w.y-p[1])<(c.r||46)){clue(c);return true}}
  return RX.touch?!!RX.touch(w):false}
function kDrag(w,p,g){if(G.pl&&G.pl.held){G.pl.held.x=w.x;G.pl.held.y=w.y}RX.drag&&RX.drag(w,p,g)}
function kDrop(w){const P=G.pl;if(P&&P.held&&P.byTouch){const t=P.held;P.held=null;P.byTouch=false;let i=kHit(P.slots,{x:t.x,y:t.y});const still=Math.hypot(t.x-t.sx,t.y-t.sy)<14;if(still&&t.was==null){const u=P.slots.findIndex((s,n)=>!P.toks.some(q=>q.slot===n));if(P.tapFill!==false&&u>=0)i=u}if(still&&t.was!=null)i=-1;i>=0?putTok(t,i):goHome(t)}RX.drop&&RX.drop(w)}
function kAxis(m){const C=G.ch,P=G.pl;if(C){if(C.quiet)C.quiet=0;else C.foc=(C.foc+m+C.list.length)%C.list.length;AU.fx('pick')}else if(P&&!P.byTouch){const n=P.held?P.slots.length:P.toks.length;let f=P.foc;for(let i=0;i<n;i++){f=(f+m+n)%n;if(P.held||!P.toks[f].fix)break}P.foc=f;if(P.held){const p=P2(P.slots[f]);P.held.x=p[0];P.held.y=p[1]-34}AU.fx('pick')}else RX.axis&&RX.axis(m)}
function kNear(){if(G.ch)return'choose';if(G.pl)return'place';const r=RX.near&&RX.near();if(r)return r;if(RX.clues&&!J.lock&&!G.look)for(const c of RX.clues)if(!gotClue(c.id)&&(!c.when||c.when())&&Math.abs(P2(c)[0]-J.x)<62&&(G.free||Math.abs(P2(c)[1]-J.y)<560))return{clue:c};return null}
function kAct(){const a=kNear();G.idle=0;if(!a)return;if(a==='choose'){if(G.ch.quiet){G.ch.quiet=0;return}AU.fx('pick');G.ch.r(G.ch.foc);return}
  if(a==='place'){const P=G.pl;if(!P.held){const t=P.toks[P.foc%P.toks.length];if(!t||t.fix)return;P.held=t;t.slot=null;P.ft=P.foc;P.foc=0;const u=P.slots.findIndex((s,n)=>!P.toks.some(q=>q.slot===n));if(u>=0)P.foc=u;const p=P2(P.slots[P.foc]);t.x=p[0];t.y=p[1]-34;AU.fx('pick');P.lift&&P.lift(t)}else{const t=P.held;P.held=null;const s=P.foc;P.foc=(P.ft+1)%P.toks.length;putTok(t,s)}return}
  if(a.clue){clue(a.clue);return}RX.act&&RX.act(a)}
function kStep(d){G.t+=d;if(G.free){G.ft+=d;if(G.ft>9&&!G.look&&Math.random()<d*1.1)for(const c of RX.clues||[])if(!gotClue(c.id)){const p=P2(c);mote({x:p[0]+(Math.random()-.5)*50,y:p[1]+(Math.random()-.5)*50,vy:-16,l:1.1,r:2.6,c:'#fff6cf'})}}look.dof=damp(look.dof,(G.ch||G.pl||G.tr||G.sum||G.seen||G.p||G.hold||G.nm)?.04:.4,3,d);G.fr=damp(G.fr==null?1:G.fr,G.view?0:1,3,d);if(G.ch||G.pl||G.busyQ){G.idle=(G.idle||0)+d;if(G.idle>30&&!CAP.cur){G.idle=0;if(SET.autoHint&&!G.hint)hint();else $('bTip').classList.add('pulse')}}}
function ringDraw(){const t=V.t,c=C;let p=null,r=50;if(G.ch&&!G.ch.quiet){const i=G.ch.list[G.ch.foc];p=P2(i);r=i.r||50}else if(G.pl&&!G.pl.byTouch){const P=G.pl;if(P.held){const s=P.slots[P.foc];p=P2(s);r=s.r||46}else{const q=P.toks[P.foc%P.toks.length];if(q){p=[q.x,q.y];r=q.r||44}}}if(!p)return;c.strokeStyle='rgba(30,8,44,.7)';c.lineWidth=9;c.beginPath();c.arc(p[0],p[1],r+6+Math.sin(t*5)*2.5,0,TAU);c.stroke();c.strokeStyle='#fff';c.lineWidth=4.5;c.stroke();glow(p[0],p[1],r*1.5,'#fff3c8',.28)}
/* ---------- clues ---------- */
const gotClue=i=>!!(store.get().cl||{})[i];
async function clue(c){const s=store.get();store.set({cl:Object.assign({},s.cl,{[c.id]:1})});const a=[cam.tx,cam.ty,cam.tz],f=Game.follow,g=G;Game.follow=false;G.look=1;const p=P2(c);camTo(p[0],p[1]+(c.dy||0),c.z||2.3,2.4);AU.fx('name');await Wt(.9);await S('jade',c.say);g.look=0;if(g.free)freeLabel();Game.follow=f;if(!f)camTo(...a)}
/* ---------- cloth tags that name an idea once you've made it happen ---------- */
function nameIt(x,y,big,small){const t={x,y,k:0,big,small};G.tags.push(t);tween(.9,k=>t.k=k,k=>k);AU.fx('name');return t}
function tagsDraw(){for(const t of G.tags)tag(t.x,t.y,t.k,t.big,t.small)}
/* ---------- people ---------- */
function figure(c,o){const w=o.w||1,sk=o.skin||['#f0c19a','#d99a70','#a9633f'],d=o.dress||['#8a5bd0','#4a2b8a'],hc=o.hairc||['#4a2a26','#1c0d11'],rim=o.rim||'rgba(255,236,206,.85)';c.lineJoin=c.lineCap='round';
  const hairF=lg(c,0,-200,0,-120,hc[0],hc[1]);
  if(o.hair==='long'||o.hair==='waves'){path(c,[[-16,-184],[0,-198],[16,-184],[23,-152],[20,-112],[8,-122],[-8,-122],[-20,-112],[-23,-152]],true);c.fillStyle=hairF;c.fill()}
  const body=()=>{c.beginPath();c.moveTo(-6*w,-156);c.quadraticCurveTo(-21*w,-153,-20*w,-136);c.quadraticCurveTo(-14*w,-116,-12*w,-104);if(o.fit==='suit'){c.lineTo(-17*w,-62);c.lineTo(-13*w,0);c.lineTo(-2*w,0);c.lineTo(0,-58);c.lineTo(2*w,0);c.lineTo(13*w,0);c.lineTo(17*w,-62)}else if(o.fit==='coat'){c.quadraticCurveTo(-22*w,-50,-24*w,-8);c.lineTo(24*w,-8);c.quadraticCurveTo(22*w,-50,12*w,-104)}else if(o.fit==='short'){c.quadraticCurveTo(-24*w,-82,-25*w,-56);c.lineTo(25*w,-56);c.quadraticCurveTo(24*w,-82,12*w,-104)}else{c.quadraticCurveTo(-27*w,-62,-35*w,0);c.quadraticCurveTo(0,10,35*w,0);c.quadraticCurveTo(27*w,-62,12*w,-104)}c.lineTo(12*w,-104);c.quadraticCurveTo(14*w,-116,20*w,-136);c.quadraticCurveTo(21*w,-153,6*w,-156);c.closePath()};
  if(o.fit==='short'){for(const s of[-1,1]){taper(c,[[s*9,-60],[s*9,-30],[s*9,-4]],[7,5.5,3.6]);c.fillStyle=sk[1];c.fill();c.fillStyle=d[1];c.beginPath();c.ellipse(s*10,-1,8,3.6,0,0,TAU);c.fill()}}
  const arm=(p)=>{taper(c,p,[6.4,5.6,4.2]);c.fillStyle=lg(c,0,-160,0,-90,d[0],d[1]);c.fill();c.strokeStyle=rim;c.globalAlpha=.4;c.lineWidth=1;c.stroke();c.globalAlpha=1;const h=p[2];c.fillStyle=o.gloves||sk[0];c.beginPath();c.ellipse(h[0],h[1],5.4,6.4,0,0,TAU);c.fill()};
  if(o.arms==='down'){arm([[-17,-146],[-25,-120],[-23,-92]]);arm([[17,-146],[25,-120],[23,-92]])}
  body();c.fillStyle=lg(c,-30*w,-150,30*w,0,d[0],d[1]);c.fill();c.save();body();c.clip();c.globalAlpha=.25;c.strokeStyle='#fff';c.lineWidth=3;if(!o.fit)for(let i=-2;i<3;i++){path(c,[[i*4,-138],[i*4,-104],[i*11,-44],[i*15,8]]);c.stroke()}c.globalAlpha=.55;c.fillStyle=lg(c,12*w,0,34*w,0,'rgba(0,0,0,0)','rgba(20,4,34,.7)');c.fillRect(0,-160,60,170);
  c.globalAlpha=1;if(o.sparkle)for(let i=0;i<70;i++){c.fillStyle=rnd(i+3)>.5?'#fff8d0':o.sparkle;c.globalAlpha=.4+.6*rnd(i);c.beginPath();c.arc((rnd(i+9)-.5)*60,-150+rnd(i+20)*150,.8+rnd(i+4)*1.3,0,TAU);c.fill()}c.globalAlpha=1;c.restore();body();c.strokeStyle=rim;c.lineWidth=1.4;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
  if(o.lapel){c.fillStyle=o.lapel;c.beginPath();c.moveTo(-6,-156);c.lineTo(0,-120);c.lineTo(6,-156);c.fill();if(o.tie){c.fillStyle=o.tie;c.beginPath();c.moveTo(-2.4,-152);c.lineTo(2.4,-152);c.lineTo(3.4,-126);c.lineTo(0,-121);c.lineTo(-3.4,-126);c.fill()}}
  if(o.buttons){c.fillStyle=o.buttons;for(let i=0;i<4;i++){for(const s of[-1,1]){c.beginPath();c.arc(s*6,-144+i*12,1.8,0,TAU);c.fill()}}}
  c.fillStyle=sk[1];c.fillRect(-4.5,-163,9,12);c.beginPath();c.ellipse(0,-176,13,16,0,0,TAU);c.fillStyle=rg(c,-4,-182,2,20,sk[0],sk[1],sk[2]);c.fill();c.strokeStyle=rim;c.globalAlpha=.5;c.lineWidth=1;c.stroke();c.globalAlpha=1;
  if(!o.blank){for(const s of[-1,1]){const X=s*5.4,Y=-176;if(o.shut){c.strokeStyle='#22101a';c.lineWidth=1.4;c.beginPath();c.moveTo(X-3.4,Y);c.quadraticCurveTo(X,Y+2.6,X+3.4,Y);c.stroke()}else{c.fillStyle='#fff';c.beginPath();c.ellipse(X,Y,3.8,3.1,0,0,TAU);c.fill();c.fillStyle=o.eye||'#4a2a1a';c.beginPath();c.arc(X+(o.gaze||0),Y,2.1,0,TAU);c.fill();c.fillStyle='#12060c';c.beginPath();c.arc(X+(o.gaze||0),Y,1,0,TAU);c.fill();c.strokeStyle='#1a0b12';c.lineWidth=1.5;c.beginPath();c.moveTo(X-4.2,Y-.6);c.quadraticCurveTo(X,Y-4.6,X+4.2,Y-.6);c.stroke()}
    if(o.lash){c.lineWidth=.9;for(let i=0;i<3;i++){c.beginPath();c.moveTo(X+s*(1.4+i*1.3),Y-3+i*.7);c.lineTo(X+s*(3+i*2),Y-6+i*1.1);c.stroke()}}c.strokeStyle=hc[1];c.lineWidth=1.3;c.beginPath();c.moveTo(X-3.6,Y-6.6+(o.brow||0)*s);c.quadraticCurveTo(X,Y-8.6,X+3.6,Y-6.6-(o.brow||0)*s);c.stroke()}
    c.fillStyle=o.lip||'#b2405a';c.beginPath();if(o.smile){c.moveTo(-5,-167);c.quadraticCurveTo(0,-160.5,5,-167);c.quadraticCurveTo(0,-165,-5,-167)}else c.ellipse(0,-166,3.4,1.5,0,0,TAU);c.fill();c.strokeStyle=sk[2];c.lineWidth=1;c.beginPath();c.moveTo(-.6,-173);c.lineTo(.9,-170.4);c.stroke()}
  c.fillStyle=hairF;
  if(o.hair==='bun'){path(c,[[-14,-173],[-14,-188],[0,-196],[14,-188],[14,-173],[7,-187],[-7,-187]],true);c.fill();c.beginPath();c.arc(0,-199,8,0,TAU);c.fill()}
  else if(o.hair==='bob'){path(c,[[-17,-160],[-18,-182],[-8,-196],[8,-196],[18,-182],[17,-160],[11,-166],[10,-183],[-3,-187],[-10,-180],[-11,-166]],true);c.fill()}
  else if(o.hair==='short'){path(c,[[-13.5,-176],[-15,-190],[-4,-197],[9,-195],[15,-187],[13.5,-176],[9,-186],[-8,-186]],true);c.fill()}
  else if(o.hair==='long'||o.hair==='waves'){path(c,[[-15,-164],[-15,-186],[0,-198],[15,-186],[15,-164],[10,-184],[-2,-189],[-10,-180]],true);c.fill()}
  else if(o.hair==='afro'){for(let i=0;i<13;i++){const a=Math.PI*.94+i/12*Math.PI*1.12;c.beginPath();c.arc(Math.cos(a)*15,-180+Math.sin(a)*15,9,0,TAU);c.fill()}}
  else if(o.hair==='slick'){path(c,[[-13,-179],[-12,-191],[1,-195],[12,-190],[13,-179],[0,-188]],true);c.fill()}
  if(o.cap){c.fillStyle=o.cap;path(c,[[-15,-186],[-12,-201],[12,-201],[15,-186]],true);c.fill();c.fillRect(-18,-189,36,4.5)}
  if(o.arms==='fold'){arm([[-17,-146],[-24,-124],[5,-121]]);arm([[17,-146],[24,-125],[-5,-117]])}
  if(o.arms==='up'){arm([[-17,-146],[-32,-158],[-34,-188]]);arm([[17,-146],[32,-158],[34,-188]])}
  if(o.arms==='one'){arm([[-17,-146],[-25,-120],[-20,-94]]);arm([[17,-146],[32,-150],[38,-176]])}
  if(o.arms==='hold'){arm([[-17,-146],[-24,-122],[-9,-112]]);arm([[17,-146],[24,-122],[9,-112]])}
  if(o.arms==='shh'){arm([[-17,-146],[-25,-120],[-22,-92]]);arm([[17,-146],[28,-136],[4,-160]])}}
const spr=o=>offc(120,240,c=>{c.translate(60,228);figure(c,o)},2.4);
function ppl2(s,x,y,k=1,sw=0,a=1,f=1){C.save();C.globalAlpha=a;C.translate(x,y);C.transform(1,0,sw,1,0,0);C.scale(k*f,k);C.drawImage(s,-60,-228,120,240);C.restore()}
/* ---------- grounds and small drawing helps ---------- */
function slab(f,cols,o={}){const c=C,x0=cam.x-V.w/2/cam.z-60,x1=cam.x+V.w/2/cam.z+60,a=Math.max(x0,o.x0==null?-1e9:o.x0),b=Math.min(x1,o.x1==null?1e9:o.x1);if(a>=b)return;c.beginPath();c.moveTo(a,o.y||1400);for(let x=a;x<b;x+=16)c.lineTo(x,f(x));c.lineTo(b,f(b));c.lineTo(b,o.y||1400);c.closePath();c.fillStyle=lg(c,0,o.top||200,0,o.bot||700,...cols);c.fill();if(o.edge){c.strokeStyle=o.edge;c.lineWidth=o.w||4;c.beginPath();for(let x=a;x<b;x+=16)x===a?c.moveTo(x,f(x)):c.lineTo(x,f(x));c.lineTo(b,f(b));c.stroke()}}
const vx0=()=>cam.x-V.w/2/cam.z-90,vx1=()=>cam.x+V.w/2/cam.z+90;
function beam(x,y,x2,y2,w,col,a){L.save();L.globalAlpha=a;const n=Math.hypot(x2-x,y2-y),ang=Math.atan2(y2-y,x2-x);L.translate(x,y);L.rotate(ang);L.fillStyle=lg(L,0,0,n,0,col,'rgba(0,0,0,0)');L.beginPath();L.moveTo(0,-3);L.lineTo(n,-w);L.lineTo(n,w);L.lineTo(0,3);L.fill();L.restore()}
function text(s,x,y,sz,col,o={}){const c=C;c.font=`${o.i?'italic ':''}${o.b||600} ${sz}px ${o.k?'Karla,sans-serif':'Cormorant Garamond,Georgia,serif'}`;c.textAlign=o.al||'center';c.fillStyle=col;c.fillText(s,x,y)}
function spray(x,y,n,cols,v=300,g=200){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random()*.7);mote({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g,l:.7+Math.random()*.8,r:2.4+Math.random()*2.4,c:cols[i%cols.length],d:1.4})}}
function walkTo(x){J.lock=true;const x0=J.x,d=Math.abs(x-x0);J.f=Math.sign(x-x0)||1;return TW(Math.max(.25,d/300),k=>{J.vx=J.f*260;J.x=lerp(x0,x,k);if(J.ground)J.y=floorAt(J.x)},k=>k).then(()=>{J.vx=0})}
/* ---------- walking in any room ---------- */
function floorAt(x){return J.pl&&x>=J.pl.x&&x<=J.pl.x+J.pl.w?J.pl.y:RX.ground(x)}
function moveRX(dt){if(J.lock||G.look){J.vx=damp(J.vx,0,9,dt);if(J.ground&&!J.air)J.y=floorAt(J.x);if(!J.ground&&!J.air){J.vy+=1750*dt;J.y+=J.vy*dt;const g=RX.ground(J.x);if(J.y>=g){J.y=g;J.ground=true;J.jumps=0;J.vy=0;J.sq=.6}}return}
  const m=moveAxis(),jf=SET.jump;J.vx=damp(J.vx,m*(RX.speed||310),J.ground?(m?9:13):4.5,dt);if(Math.abs(m)>.1)J.f=Math.sign(m);
  if(IN.jump&&V.t-IN.jt>(jf==='g'?.03:jf==='f'?.17:.1))IN.jump=false;
  if(IN.jump){if(J.ground||J.coy>0){J.vy=-650;J.ground=false;J.coy=0;J.jumps=1;J.pl=null;IN.jump=false;AU.fx('jump')}else if(J.jumps<2&&J.vy>-430){IN.jump=false;J.vy=-600;J.jumps=2;AU.fx('jump');for(let i=0;i<9;i++)mote({x:J.x+(Math.random()-.5)*26,y:J.y,vx:(Math.random()-.5)*130,vy:30+Math.random()*60,l:.6,r:2.4,c:'#ffd975',d:2})}if(jf==='g')IN.jump=false}
  const was=J.y,b=RX.bounds();if(J.pl&&J.pl.dx)J.x+=J.pl.dx;J.x=clamp(J.x+J.vx*dt,b[0],b[1]);const ps=RX.plats?RX.plats():[];
  if(J.ground){if(J.pl&&(J.x<J.pl.x||J.x>J.pl.x+J.pl.w||!ps.includes(J.pl)))J.pl=null,J.ground=RX.ground(J.x)<J.y+14;const g=floorAt(J.x);if(g>J.y+40){J.ground=false;J.coy=.1}else{J.y=g;J.vy=0;J.coy=.1;if(g<1e5)G.safe=[J.x,g]}const s=Math.floor(J.ph/Math.PI);if(Math.abs(J.vx)>70&&s!==J.ls){J.ls=s;AU.fx('step')}}
  else{J.coy-=dt;J.vy+=1750*dt*(J.vy>0?1.12:1);J.y+=J.vy*dt;if(J.vy>=0){let g=RX.ground(J.x),pl=null;for(const p of ps)if(J.x>=p.x&&J.x<=p.x+p.w&&was<=p.y+6&&p.y<g){g=p.y;pl=p}if(J.y>=g){const hit=J.vy;J.y=g;J.vy=0;J.ground=true;J.jumps=0;J.pl=pl;J.sq=clamp(hit/620);if(hit>240){AU.fx('land');spray(J.x,J.y,5,['#ffe2c0'],90,160)}}}
    if(J.y>(RX.pit||900)){J.x=G.safe[0]-J.f*20;J.y=G.safe[1]-260;J.vy=0;J.vx=0;AU.fx('sag')}}}
function followRX(){if(!Game.follow)return;const c=RX.cam?RX.cam():[J.x+(J.f>0?120:-70)+J.vx*.14,lerp(RX.ground(J.x),J.y,.4)-132,1.05];camTo(c[0],c[1],c[2],2.6)}
function paintRX(){world(C);world(L,1,.5);RX.draw();world(C);world(L,1,.5);tagsDraw();if(!RX.jadeIn)jadeDraw(J,{rim:RX.rim||'#ffe6c0'});glow(J.x,J.y-90,130,RX.lit||'#ffcf9a',J.hide?0:.1);RX.over&&RX.over();world(C);world(L,1,.5);ringDraw();moteDraw();RX.front&&RX.front()}
/* ---------- the end of the chapter ---------- */
function endChapter(n=12){const c=chOf(n),s=store.get(),q=s.q||{};let a=0,b=0;for(const k in q)if(n>100?+k===n:+k<100&&chOf(+k)===c)for(const v of q[k])if(v!=null){b++;a+=v}hudShow(false);R.done=true;const bk=n>100,wk=n>=400;$('endt').textContent=wk?ROOMS[n].name:bk?'The Back Room':c?n===24?'Small Jade':'To be continued':'Going In';$('endi').textContent=wk?'It’s wet paint. You’re seven.':bk?c?'Everybody got picked up. Even you.':'All twelve names are back where they belong.':c?(CHEND[n]||CHEND[0])[0]:'Every coat turned around to look at her.';const o=clueCount(c);$('found').textContent=`Right on the first try: ${a} of ${b}. Clues found: ${o[0]} of ${o[1]}.`;$('back1').hidden=bk||!!c&&n!==24;$('film').textContent=c===2?'Watch the chapter 3 film':'Watch the film';$('back1').textContent=s['br'+(c+1)]?'The Back Room again':'The Back Room';$('endn').textContent=wk?'The chapter 3 film starts right here. It isn’t built yet.':bk?'You can come back any time. It’s on the brain map.':c?(CHEND[n]||CHEND[0])[1]:'';$('go2').hidden=!!c&&n!==24;$('go2').textContent=n===24?'On the way to chapter 3':'Go on to chapter 2';$('go2').dataset.w=n===24?402:'';$('film').hidden=wk;if(n===24){ckFin(1);if(gsState(1)==='after')$('endn').textContent='That’s all of chapter 2. She kept your three guesses. They’re on the title screen. In two days, there’s a short check to see what stuck.'}$('again').classList.toggle('main',!!c);G.endC=c;$('end').classList.add('on');IN.on=false;if(!c){ckFin(0);const k=ckState(0);if(!bk&&k&&!k.ready&&!k.done)$('endn').textContent='Two days from now, there’s a short check to see what stuck. It’ll be on the title screen.'}if(!c)store.set({ch1:1,room:Math.max(store.get().room||1,13)})}
function roomClues(n){const s=store.get();if(n===1)return[(s.n19?1:0)+(s.wig?1:0),2];const c=(ROOMS[n]&&ROOMS[n].clues)||[];return[c.filter(q=>(s.cl||{})[q.id]).length,c.length]}
function clueCount(c){let a=0,b=0;for(let n=CHS[c].a;n<CHS[c].a+12;n++){const q=roomClues(n);a+=q[0];b+=q[1]}for(const z of[101+c,400+c]){const q=roomClues(z);a+=q[0];b+=q[1]}return[a,b]}
