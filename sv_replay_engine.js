/* ============================================================
   OUTLIER · SECOND-VIEWING REPLAY ENGINE  (sv_replay_engine.js)
   In second viewing, a room listed here REPLACES its run-1 puzzle.
   Same room name and art; new physics; harder question.
   The room's red found object and its memory gate stay the game's own
   (svItem / svGate); a config can feed them new text.

   Wing data files call:
     SVR_ADD({
       nest:{                       // run-1 room name (key)
         mechId:'nest_springs',     // unique id, max 2 uses in the whole game
         behavior:'springLaunch',   // one of the 12 below
         tip:'optional opening line',
         color:'#8fd3ff',           // optional accent (else wing palette)
         params:{...},              // optional per-behavior tuning
         // ONE question:
         q:'Which layer holds the pandemic?',
         pieces:[{t:'CHRONOSYSTEM',ok:1},{t:'MACROSYSTEM',why:'Culture, not time.'},'EXOSYSTEM'],
         // or several: rounds:[{q, pieces, w, n}, ...]
         // multi-answer: several pieces with ok:1 (all must be found)
         // order: give every piece n:0,1,2... (picked in that order)
         w:'Why the answer is right (shown on solve).',
         n:'Nudge after a miss.',
         redObject:'Line shown when the red object is picked up.',
         memoryGate:{q:'Poetic riddle on the exit door', o:['RIGHT','wrong','wrong'], w:'why'}
       }
     });
   ============================================================ */
(function(){
'use strict';
const DATA={},USES={};
const K=()=>window.__svk;               /* game kit, exposed by index.html */
const warn=m=>{try{console.warn('[SVR] '+m)}catch(e){}};

/* ---------- registration + checks ----------
   A key may be 'roomName' or 'chapterId:roomName' (for rooms whose names repeat across chapters). */
/* Batch 2: rooms switched to the new types (keeps each wing's questions; max 2 of a type per wing, never back-to-back) */
window.SVR_REMAP={"helmet":"sv_wipe","inkblot":"sv_light","truefalse":"sv_dimmer","dsm":"sv_keyhole","net":"sv_anamorph","sampling":"sv_hollow","wheel":"sv_wipe","jfile":"sv_light","sea":"sv_dimmer","corr":"sv_keyhole","court":"sv_anamorph","power":"sv_hollow","core":"springLaunch","listen":"weightDrop","bridge":"tetherPull","streams":"temperatureShift","bobo":"sv_uv","seriation":"sv_stereo","pendulum":"sv_utube","audience":"sv_micro","nest":"sv_uv","pairs":"sv_stereo","library":"sv_utube","attic":"sv_micro","dollvanity":"sv_anamorph","maslowstairs":"sv_hollow","mahlerloop":"sv_anamorph","mindlab":"sv_hollow","aceschart":"gravityInvert","glass":"sv_rub","abc":"sv_strips","basement":"sv_scope","mirrorroom":"sv_rub","dinnerpaint":"sv_strips","genogramwall":"sv_scope","stancesloop":"sv_keyhole","changedials":"sv_anamorph","crisisline":"sv_keyhole","changestages":"sv_hollow","egowire":"sv_anamorph","rookconsult":"sv_hollow","skillsloop":"conveyorSync","pool":"sv_heat","table":"sv_heat","beams":"sv_light","compass":"sv_dimmer","windowstreet":"sv_micro","cassdials":"sv_light","paranoialab":"sv_dimmer","spiritphone":"sv_micro","fogstairs":"sv_wipe","statues":"sv_stereo","hearing":"sv_utube","riasec":"sv_uv","rainbow":"sv_strips","zodiacdome":"sv_scope","parsonsdesk":"sv_uv","mbtiwire":"sv_strips","quiltloop":"sv_scope","casting":"sv_rub","storm":"sv_stereo","curtain":"sv_rub","costumeshop":"sv_utube","propsroom":"sv_stereo","lightbooth":"sv_utube","johari":"sv_keyhole","ens1:greenroom":"sv_anamorph","understudy":"sv_keyhole","rolecall":"sv_hollow","psychodrama":"sv_anamorph","ens2:curtain":"sv_hollow","ghostlight":"cadenceKnock","interviewroom":"sv_heat","durationhall":"sv_light","lineup":"sv_heat","radiovoices":"sv_dimmer","tapedial":"sv_micro","radiolineup":"sv_light","clockwitness":"sv_dimmer","stoppedtime":"sv_micro","clocklineup":"mirrorStep","lanternbar":"timeRewind","dryout":"shadowTrace","barlineup":"gazeStealth","paperplanes":"springLaunch","pageflood":"weightDrop","planelineup":"tetherPull","maskhall":"temperatureShift","mirrorgallery":"gravityInvert","masklineup":"conveyorSync","furnaceheart":"cadenceKnock","prismdays":"mirrorStep","heartlineup":"timeRewind","halesroom":"shadowTrace","zeroelevator":"gazeStealth","observation":"sv_anamorph"};
window.SVR_ADD=function(obj){
  for(const name in obj){let c=obj[name];if(c&&window.SVR_REMAP&&window.SVR_REMAP[name])c=Object.assign({},c,{behavior:window.SVR_REMAP[name]});
    if(!c||!c.behavior||!B[c.behavior]){warn(name+': unknown behavior '+(c&&c.behavior));continue}
    const rounds=c.rounds||[{q:c.q,pieces:c.pieces,w:c.w,n:c.n}];
    if(!rounds.length||rounds.some(r=>!r.pieces||r.pieces.length<2)){warn(name+': needs at least 2 pieces');continue}
    if(DATA[name]&&DATA[name].mechId)USES[DATA[name].mechId]--;
    if(c.mechId){USES[c.mechId]=(USES[c.mechId]||0)+1;if(USES[c.mechId]>2)warn(c.mechId+' used more than twice')}
    DATA[name]=Object.assign({},c,{rounds:rounds.map(norm)})}
};
/* add rounds to a room already registered (her own question files). replace=true drops the old rounds */
window.SVR_ROUNDS=function(name,rounds,replace){const c=DATA[name];if(!c){warn('SVR_ROUNDS: no room '+name);return}const add=rounds.map(norm);c.rounds=replace?add:c.rounds.concat(add)};
/* mirror riddles keyed by room, from her riddle files */
const RIDDLES={};window.SVR_RIDDLES=function(map){for(const k in map)RIDDLES[k]=(RIDDLES[k]||[]).concat(map[k])};
function norm(r){const ps=r.pieces.map((p,i)=>typeof p==='string'?{t:p}:Object.assign({},p));
  if(r.answer!=null){const a=[].concat(r.answer);ps.forEach((p,i)=>{if(a.includes(i))p.ok=1})}
  const order=ps.every(p=>p.n!=null),k=order?ps.length:Math.max(1,ps.filter(p=>p.ok).length);
  return{q:r.q||'',w:r.w||'',n:r.n||'',ps,mode:order?'order':(k>1?'multi':'pick'),k}}

/* ---------- small drawing helpers (labels stamped ON objects, no boxes) ---------- */
function wrap(ctx,t,w){const out=[];String(t).split(' ').forEach(word=>{const l=out.length?out[out.length-1]+' '+word:word;if(out.length&&ctx.measureText(l).width<=w)out[out.length-1]=l;else out.push(word)});return out}
function stamp(x,y,w,t,col,sz,a){const k=K(),ctx=k.ctx;ctx.save();if(a!=null)ctx.globalAlpha=a;t=String(t);w=Math.max(w,Math.min(190,t.length*2.3));let fs=Math.round((sz||11)*(k.TS?k.TS():1)),L;
  for(;;){ctx.font=`800 ${fs}px Karla, sans-serif`;L=wrap(ctx,t,w);if(L.length<=4||fs<=8)break;fs--}ctx.textAlign='center';const h=L.length*fs*1.15;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.fillStyle=col||'#fff';
  L.forEach((l,i)=>{const yy=y-h/2+fs*.9+i*fs*1.15;ctx.strokeText(l,x,yy);ctx.fillText(l,x,yy)});ctx.restore()}
function fillR(x,y,w,h,c){const ctx=K().ctx;ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function circ(x,y,r,c,stroke){const ctx=K().ctx;ctx.beginPath();ctx.arc(x,y,r,0,7);if(stroke){ctx.strokeStyle=c;ctx.lineWidth=stroke;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
const lay=(R,j)=>{const n=R.n,a=R.x0||380,b=R.w-(R.x1||260);return n<2?(a+b)/2:a+(b-a)*j/(n-1)};
const near=(x,d)=>Math.abs(K().P.x+11-x)<(d||40);
const hex=(c,a)=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return c;const v=parseInt(m[1],16);return`rgba(${v>>16&255},${v>>8&255},${v&255},${a})`};

/* =====================================================================
   THE 12 BEHAVIORS
   Each: w, tip, init(R), solids(R), items(R), update(R), mid(R,t), front(R,t), movers(R)
   R.choose(j) answers with piece j. R.lbl(j) its text. R.got(j) already taken.
   ===================================================================== */
const B={

/* 1. SPRING LAUNCH: answers hang high as glass lanterns. Use a spring to fly; touch the lantern. */
springLaunch:{w:1600,tip:'The answers hang out of reach. Stand on a spring and use it. Steer in the air.',
  init(R){R.sp=[];for(let j=0;j<=R.n;j++)R.sp.push(lay(R,0)-110+j*((lay(R,R.n-1)-lay(R,0)+220)/R.n));R.cool=0;R.air=0},
  items(R){return R.sp.map(x=>({x,y:K().FLOOR-40,fy:K().FLOOR,act:()=>{const P=K().P;P.vy=-(R.p.power||18.5);P.on=false;R.air=1;R.sq=x;R.sqT=12;K().sfx('lever')}}))},
  update(R){const P=K().P,F=K().FLOOR,hy=F-(R.p.height||300);if(R.cool>0)R.cool--;if(R.sqT>0)R.sqT--;if(P.on)R.air=0;
    if(!R.cool&&R.air)for(let j=0;j<R.n;j++){const x=lay(R,j);if(!R.got(j)&&Math.abs(P.x+11-x)<42&&P.y<hy+40&&P.y>hy-70){R.cool=50;R.air=0;R.choose(j)}}},
  mid(R,t){const F=K().FLOOR,hy=F-(R.p.height||300),ctx=K().ctx;
    R.sp.forEach(x=>{const s=R.sq===x&&R.sqT>0?10:0;ctx.strokeStyle='#c9ced6';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=8;i++)ctx.lineTo(x-16+(i%2)*32,F-2-i*(22-s)/8);ctx.stroke();fillR(x-24,F-26+s,48,6,R.acc)});
    for(let j=0;j<R.n;j++){const x=lay(R,j),sw=Math.sin(t*.03+j)*6;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+sw,hy-34);ctx.stroke();
      K().glowDot(x+sw,hy,60,hex(R.acc,R.got(j)?.15:.35));ctx.fillStyle=R.got(j)?'rgba(255,255,255,.12)':'rgba(255,255,255,.22)';ctx.strokeStyle=R.acc;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x+sw,hy,64,34,0,0,7);ctx.fill();ctx.stroke()}},
  front(R,t){const hy=K().FLOOR-(R.p.height||300);for(let j=0;j<R.n;j++)stamp(lay(R,j)+Math.sin(t*.03+j)*6,hy,112,R.lbl(j),'#fff',10,R.got(j)?.4:1)}},

/* 2. CONVEYOR SYNC: crates ride a belt past a press. Pull the lever while the right crate is under it. */
conveyorSync:{w:1500,tip:'Crates ride the belt under the press. Pull the lever when the right one is beneath it.',
  init(R){R.px=R.w/2;R.belt=0;R.press=0;R.gap=Math.max(170,(R.p.loop||1100)/R.n)},
  bx(R,j){const L=R.gap*R.n,a=R.px-L/2;return a+(((j*R.gap+R.belt)%L)+L)%L},
  items(R){return[{x:R.px+150,y:K().FLOOR-60,act:()=>{if(R.press)return;R.press=24;K().sfx('lever');let hit=-1;for(let j=0;j<R.n;j++)if(!R.got(j)&&Math.abs(this.bx(R,j)-R.px)<44)hit=j;if(hit<0){K().think('The press slams on empty belt. Time it.',2600);return}R.choose(hit)}}]},
  update(R){R.belt+=R.p.speed||1.6;if(R.press>0)R.press--},
  mid(R,t){const F=K().FLOOR,by=F-150,ctx=K().ctx,L=R.gap*R.n;fillR(R.px-L/2-60,by,L+120,16,'#2b2f36');
    for(let i=0;i<(L+120)/24;i++)fillR(R.px-L/2-60+((i*24+R.belt)%(L+120)),by+4,10,8,'#4a505a');
    const ph=R.press>12?(24-R.press)*9:R.press*9;fillR(R.px-8,0,16,by-120+ph,'#3a3f47');fillR(R.px-56,by-120+ph,112,22,R.acc);
    fillR(R.px+142,F-70,16,70,'#555');circ(R.px+150,F-74-(R.press?0:18),12,R.acc);
    for(let j=0;j<R.n;j++){const x=this.bx(R,j);if(R.got(j))continue;fillR(x-46,by-74,92,74,'#8a6a45');ctx.strokeStyle='#5a4128';ctx.lineWidth=3;ctx.strokeRect(x-46,by-74,92,74)}},
  front(R,t){const by=K().FLOOR-150;for(let j=0;j<R.n;j++)if(!R.got(j))stamp(this.bx(R,j),by-37,84,R.lbl(j),'#fff4d8',9)}},

/* 3. GAZE STEALTH: a searchlight sweeps. Freeze in its light. Take the right answer from its pedestal unseen. */
gazeStealth:{w:1700,tip:'Something watches from the ceiling. In its light, stand completely still, or it pushes you back. Take the answer when it looks away.',
  init(R){R.ex=R.w/2;R.seen=0;R.x0=330;R.x1=200},
  beam(R){const a=Math.sin(R.tk*(R.p.speed||.012))*0.95,F=K().FLOOR;return{a,c:R.ex+Math.tan(a)*(F-60),hw:90+Math.abs(Math.tan(a))*40}},
  lit(R,x){const b=this.beam(R);return Math.abs(x-b.c)<b.hw},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:K().FLOOR-110,act:()=>{if(this.lit(R,lay(R,j))){this.catch(R);return}R.choose(j)}}))},
  catch(R){const k=K();R.seen=70;k.sfx('rattle');k.think('Seen. It pushed you back. Freeze while the light is on you.',2600);k.P.x=Math.max(R.spawn,k.P.x-240);k.P.vx=0},
  update(R){const P=K().P;R.tk=(R.tk||0)+1;if(R.seen>0){R.seen--;return}if(P.vx&&this.lit(R,P.x+11))this.catch(R)},
  mid(R,t){const F=K().FLOOR,b=this.beam(R),ctx=K().ctx;
    for(let j=0;j<R.n;j++){const x=lay(R,j);fillR(x-30,F-70,60,70,'#3b3f48');fillR(x-38,F-78,76,10,'#565c68');ctx.fillStyle=R.got(j)?'rgba(255,255,255,.1)':hex(R.acc,.5);ctx.beginPath();ctx.moveTo(x-26,F-78);ctx.lineTo(x,F-150);ctx.lineTo(x+26,F-78);ctx.fill()}
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=R.seen?'rgba(255,60,60,.28)':'rgba(255,245,200,.18)';ctx.beginPath();ctx.moveTo(R.ex-10,60);ctx.lineTo(b.c-b.hw,F);ctx.lineTo(b.c+b.hw,F);ctx.lineTo(R.ex+10,60);ctx.fill();ctx.restore();
    circ(R.ex,56,26,'#e8e2d0');circ(R.ex+Math.sin(b.a)*12,60,10,R.seen?'#d8202e':'#111')},
  front(R,t){const F=K().FLOOR;for(let j=0;j<R.n;j++)stamp(lay(R,j),F-36,58,R.lbl(j),'#fff',8,R.got(j)?.35:1)}},

/* 4. GRAVITY INVERT: gravity flips on its own, on a beat. Be under the right answer when the room turns over. */
gravityInvert:{w:1500,tip:'The room turns over on its own. The answers are on the ceiling. Be standing under the right one when it turns.',
  init(R){R.g=0;R.pflip=0;R.ft=R.p.period||260},
  solids(R){return[...K().solidsOf([[0,R.w]]),{x:0,y:0,w:R.w,h:60}]},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:150,fy:118,act:()=>R.choose(j)}))},
  update(R){const P=K().P;if(--R.ft<=0){R.g=R.g?0:1;R.pflip=R.g;R.ft=R.p.period||260;K().sfx('mirror')}if(R.g){P.vy=Math.max(P.vy-1.2,-14);P.on=false;if(P.y<=61){P.y=60;P.vy=0}}},
  mid(R,t){const F=K().FLOOR,ctx=K().ctx,warn=R.ft<70&&Math.floor(R.ft/8)%2;fillR(0,0,R.w,60,'#1c2024');if(warn){ctx.fillStyle=hex(R.acc,.12);ctx.fillRect(0,0,R.w,K().H)}
    for(let j=0;j<R.n;j++){const x=lay(R,j);fillR(x-52,60,104,70,R.got(j)?'#2a2e36':'#323844');ctx.strokeStyle=R.acc;ctx.lineWidth=2;ctx.strokeRect(x-52,60,104,70)}
    const pc=1-R.ft/(R.p.period||260);fillR(R.w/2-60,F+20,120,6,'#333');fillR(R.w/2-60,F+20,120*pc,6,R.acc)},
  front(R,t){for(let j=0;j<R.n;j++)stamp(lay(R,j),95,96,R.lbl(j),'#fff',9,R.got(j)?.35:1)}},

/* 5. MIRROR STEP: the answers stand behind the glass. Your reflection can reach them; you can't. */
mirrorStep:{w:1600,tip:"The answers are on the other side of the glass. You can't reach them. Your reflection can. Move so it stands at the one you mean.",
  init(R){R.mx=R.w*.42;R.x0=R.mx+120;R.x1=R.w-2*R.mx+100},
  mir(R,x){return 2*R.mx-x},
  solids(R){const s=K().solidsOf([[0,R.w]]);if(!R.solved)s.push({x:R.mx-6,y:0,w:12,h:K().FLOOR});return s},
  items(R){return Array.from({length:R.n},(_,j)=>({x:this.mir(R,lay(R,j)),y:K().FLOOR-80,act:()=>R.choose(j)}))},
  mid(R,t){const F=K().FLOOR,ctx=K().ctx;if(!R.solved){ctx.fillStyle='rgba(200,225,240,.10)';ctx.fillRect(R.mx,0,R.w-R.mx,F);fillR(R.mx-6,0,12,F,'rgba(220,240,255,.55)')}
    for(let j=0;j<R.n;j++){const x=lay(R,j);fillR(x-40,F-120,80,120,R.got(j)?'#2b2f36':hex(R.acc,.35));ctx.strokeStyle=R.acc;ctx.strokeRect(x-40,F-120,80,120);
      ctx.save();ctx.globalAlpha=.25;circ(this.mir(R,x),F-4,22,R.acc,2);ctx.restore()}},
  front(R,t){const P=K().P,F=K().FLOOR,ctx=K().ctx;
    if(!R.solved){const rx=this.mir(R,P.x+11);ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#bcd6ea';ctx.fillRect(rx-11,P.y,22,58);circ(rx,P.y-6,10,'#bcd6ea');ctx.restore()}
    for(let j=0;j<R.n;j++){const x=lay(R,j);stamp(x,F-60,72,R.lbl(j),'#fff',9,R.got(j)?.35:1)}}},

/* 6. CADENCE KNOCK: knock on the right door, on the beat, three times. Off the beat starts over. */
cadenceKnock:{w:1600,tip:'A pulse moves through the floor. Knock on a door three times, each on the pulse, to open it.',
  init(R){R.bt=0;R.kc=Array(R.n).fill(0);R.last=-1},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:K().FLOOR-90,act:()=>{const per=R.p.beat||64,ph=R.bt%per,on=ph<12||ph>per-12;
    if(R.last!==j){R.kc.fill(0);R.last=j}if(!on){R.kc[j]=0;K().sfx('rattle');K().think('Off the pulse. Listen, then knock.',1800);return}
    R.kc[j]++;K().sfx('knock');if(R.kc[j]>=3){R.kc.fill(0);R.choose(j)}}}))},
  update(R){R.bt++},
  mid(R,t){const F=K().FLOOR,per=R.p.beat||64,ph=(R.bt%per)/per,ctx=K().ctx;
    ctx.save();ctx.strokeStyle=hex(R.acc,.5*(1-ph));ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(R.w/2,F,ph*R.w*.5,ph*40,0,0,7);ctx.stroke();ctx.restore();
    for(let j=0;j<R.n;j++){const x=lay(R,j);fillR(x-46,F-170,92,170,R.got(j)?'#1f2228':'#4a3a2e');ctx.strokeStyle=R.acc;ctx.lineWidth=3;ctx.strokeRect(x-46,F-170,92,170);circ(x+30,F-85,6,'#d9c08a');
      for(let i=0;i<3;i++)circ(x-16+i*16,F-182,5,i<R.kc[j]?R.acc:'rgba(255,255,255,.2)')}},
  front(R,t){const F=K().FLOOR;for(let j=0;j<R.n;j++)stamp(lay(R,j),F-120,82,R.lbl(j),'#fff1dc',9,R.got(j)?.35:1)}},

/* 7. BEAM MIX: carry prisms into the beam's slots, then throw the switch. */
beamMix:{w:1900,tip:'Carry the prisms into the light. Fill the slots, then throw the switch at the end of the beam.',
  init(R){const F=K().FLOOR;R.sl=Array(R.k).fill(-1);R.sx=Array.from({length:R.k},(_,i)=>R.w*.5+(i-(R.k-1)/2)*130);
    const s0=R.sx[0]-110,s1=R.sx[R.k-1]+110,nl=Math.ceil(R.n/2),nr=R.n-nl,sp=(a,b,m,i)=>m<2?(a+b)/2:a+(b-a)*i/(m-1);
    R.pr=Array.from({length:R.n},(_,j)=>({j,x:j<nl?sp(170,s0,nl,j):sp(s1,R.w-300,nr,j-nl),fy:F}))},
  items(R){const k=K(),P=k.P;if(P.carry&&P.carry.svr){const i=R.sx.findIndex((x,i)=>R.sl[i]<0&&near(x,60));if(i>=0)return[{x:R.sx[i],y:k.FLOOR-80,act:()=>{const c=P.carry;R.sl[i]=c.j;c.placed=true;c.held=false;P.carry=null;k.sfx('lock')}}]}
    const its=R.pr.filter(p=>!p.held&&!p.placed).map(p=>({x:p.x,y:p.fy-40,fy:p.fy,act:()=>{p.svr=1;k.holdItem(p)}}));
    R.sl.forEach((j,i)=>{if(j>=0&&!P.carry)its.push({x:R.sx[i],y:k.FLOOR-80,act:()=>{const p=R.pr.find(q=>q.j===j);p.placed=false;p.x=R.sx[i];p.fy=k.FLOOR;R.sl[i]=-1;p.svr=1;k.holdItem(p)}})});
    its.push({x:R.w-180,y:k.FLOOR-60,act:()=>this.fire(R)});return its},
  drop(R){K().dropHere()},
  fire(R){const k=K();if(R.sl.some(s=>s<0)){k.think('The beam has empty slots. Fill all '+R.k+'.',2400);return}R.fl=30;k.sfx('lever');
    const ok=R.mode==='order'?R.sl.every((j,i)=>R.pc(j).n===i):R.sl.every(j=>R.pc(j).ok);
    if(ok){R.sl.forEach(j=>R.prog.includes(j)||R.prog.push(j));R.win()}else{R.lose(R.sl.map(j=>R.pc(j)).find(p=>R.mode==='order'?false:!p.ok));R.sl.forEach((j,i)=>{const p=R.pr.find(q=>q.j===j);p.placed=false;p.x=p.hx??p.x;p.fy=p.hfy??k.FLOOR});R.sl.fill(-1)}},
  mid(R,t){const F=K().FLOOR,ctx=K().ctx,y=F-120;circ(120,y,18,'#ddd');ctx.save();ctx.globalCompositeOperation='lighter';
    let x0=138;const segs=[...R.sx.map((x,i)=>[x,R.sl[i]]),[R.w-200,null]];let col='rgba(255,255,255,.35)';
    segs.forEach(([x,j])=>{ctx.strokeStyle=col;ctx.lineWidth=R.fl?10:5;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x,y);ctx.stroke();x0=x;if(j!=null&&j>=0)col=hex(R.acc,.55)});ctx.restore();
    R.sx.forEach((x,i)=>{fillR(x-34,F-14,68,14,'#444');ctx.strokeStyle=R.acc;ctx.setLineDash([5,5]);ctx.strokeRect(x-34,y-40,68,80);ctx.setLineDash([]);if(R.sl[i]>=0)this.prism(R,x,y)});
    fillR(R.w-200,y-30,24,60,'#2a2e36');fillR(R.w-188,F-80,16,80,'#555');circ(R.w-180,F-84,11,R.acc);if(R.fl)R.fl--;
    R.pr.forEach(p=>{if(!p.placed&&!p.held)this.prism(R,p.x,p.fy-40)})},
  prism(R,x,y){const ctx=K().ctx;ctx.fillStyle=hex(R.acc,.45);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y-38);ctx.lineTo(x+34,y+30);ctx.lineTo(x-34,y+30);ctx.closePath();ctx.fill();ctx.stroke()},
  front(R,t){const F=K().FLOOR,P=K().P;R.sl.forEach((j,i)=>{if(j>=0)stamp(R.sx[i],F-108,96,R.lbl(j),'#fff',10)});R.pr.forEach(p=>{if(!p.placed&&!p.held)stamp(p.x,p.fy-28,96,R.lbl(p.j),'#fff',10)});
    if(P.carry&&P.carry.svr){this.prism(R,P.x+11,P.y-46);stamp(P.x+11,P.y-34,96,R.lbl(P.carry.j),'#fff',10)}}},

/* 8. TETHER PULL: grab a rope and walk away from it to haul its weight up to the hook. */
tetherPull:{w:1600,tip:'Each answer hangs on a rope over a pulley. Grab a rope and walk away from it, either way, to haul it up to the hook.',
  init(R){R.hold=-1;R.ht=Array(R.n).fill(0);R.x0=480;R.x1=200},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:K().FLOOR-60,act:()=>{if(R.hold===j){R.hold=-1;return}R.hold=j;R.ax=K().P.x;K().sfx('cable')}}))},
  update(R){const need=R.p.need||260,P=K().P;for(let j=0;j<R.n;j++){if(R.hold===j){R.ht[j]=Math.max(R.ht[j],Math.min(need,Math.abs(R.ax-P.x)));if(R.ht[j]>=need){R.hold=-1;R.choose(j)}}else if(!R.got(j))R.ht[j]=Math.max(0,R.ht[j]-4)}},
  mid(R,t){const F=K().FLOOR,need=R.p.need||260,ctx=K().ctx,top=F-need-140,P=K().P;fillR(0,top-6,R.w,4,R.acc);
    for(let j=0;j<R.n;j++){const x=lay(R,j),wy=F-60-(R.got(j)?need:R.ht[j]);circ(x,110,16,'#999',3);ctx.strokeStyle='#cfc6b4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+16,110);ctx.lineTo(x+16,wy);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x-16,110);if(R.hold===j)ctx.lineTo(P.x+11,P.y+20);else ctx.lineTo(x-16,F-40);ctx.stroke();fillR(x-24,wy,80,56,R.got(j)?'#26302a':'#3c3530');ctx.strokeStyle=R.acc;ctx.strokeRect(x-24,wy,80,56)}},
  front(R,t){const F=K().FLOOR,need=R.p.need||260;for(let j=0;j<R.n;j++)stamp(lay(R,j)+16,F-32-(R.got(j)?need:R.ht[j]),74,R.lbl(j),'#fff',8,R.got(j)?.45:1)}},

/* 9. TIME REWIND: the panes are shattered. Run the clock backward; each pane is whole for a moment. Claim it then. */
timeRewind:{w:1600,tip:'Every pane is broken. Wind the clock backward and each one mends for a moment. Claim the right pane while it is whole.',
  init(R){R.run=0;R.cur=-1;R.wt=0;R.seq=K().btgShuf(R.n);R.si=0},
  items(R){const k=K();return[{x:180,y:k.FLOOR-80,act:()=>{R.run=!R.run;k.sfx(R.run?'lever':'switch');if(R.run&&R.cur<0)this.next(R)}},
    ...Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:k.FLOOR-100,act:()=>{if(R.cur!==j){k.think("It's in pieces. Wind the clock back.",2000);return}R.choose(j)}}))]},
  next(R){let g=0;do{R.si=(R.si+1)%R.n;g++}while(R.got(R.seq[R.si])&&g<=R.n);R.cur=R.seq[R.si];R.wt=R.p.window||110},
  update(R){if(!R.run)return;if(--R.wt<=0)this.next(R)},
  mid(R,t){const F=K().FLOOR,ctx=K().ctx;circ(180,F-170,46,'#e9e2cf');circ(180,F-170,46,'#3a3a3a',3);const a=-(t*(R.run?.12:0));ctx.strokeStyle='#222';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(180,F-170);ctx.lineTo(180+Math.cos(a)*34,F-170+Math.sin(a)*34);ctx.stroke();fillR(176,F-124,8,124,'#555');
    for(let j=0;j<R.n;j++){const x=lay(R,j),whole=R.cur===j||R.got(j);fillR(x-50,F-200,100,10,'#333');
      if(whole){ctx.fillStyle=hex(R.acc,.35);ctx.fillRect(x-44,F-190,88,150);ctx.strokeStyle=R.acc;ctx.lineWidth=2;ctx.strokeRect(x-44,F-190,88,150)}
      else{ctx.fillStyle='rgba(200,220,235,.22)';for(let s=0;s<6;s++){const sx=x-44+((s*37+j*11)%80),sy=F-30-((s*13)%20);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+14,sy+6);ctx.lineTo(sx+4,sy+12);ctx.fill()}}}},
  front(R,t){const F=K().FLOOR;for(let j=0;j<R.n;j++)if(R.cur===j||R.got(j))stamp(lay(R,j),F-115,80,R.lbl(j),'#fff',9,R.got(j)?.45:1)}},

/* 10. TEMPERATURE SHIFT: carry the heat lamp. Stand by the answer's ice block until it melts free. */
temperatureShift:{w:1600,tip:'Each answer is frozen in ice. Carry the heat lamp to the right block and hold still until it melts free.',
  init(R){const F=K().FLOOR;R.heat=Array(R.n).fill(0);R.lamp={x:180,fy:F,svr:1,lamp:1};R.x0=420},
  items(R){const k=K();if(!R.lamp.held)return[{x:R.lamp.x,y:R.lamp.fy-40,fy:R.lamp.fy,act:()=>k.holdItem(R.lamp)}];return[]},
  drop(R){K().dropHere()},
  update(R){const P=K().P,need=R.p.melt||150;for(let j=0;j<R.n;j++){if(R.got(j))continue;const hot=R.lamp.held&&near(lay(R,j),70)&&!P.vx;R.heat[j]=hot?R.heat[j]+1:Math.max(0,R.heat[j]-2);if(R.heat[j]>=need){R.heat.fill(0);R.choose(j)}}},
  mid(R,t){const F=K().FLOOR,need=R.p.melt||150,ctx=K().ctx;for(let j=0;j<R.n;j++){const x=lay(R,j),m=R.got(j)?1:R.heat[j]/need,h=150*(1-m*.85);
      ctx.fillStyle=`rgba(190,225,245,${.55-.3*m})`;ctx.fillRect(x-48,F-h,96,h);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.strokeRect(x-48,F-h,96,h);if(m>.05){fillR(x-60,F-4,120,4,'rgba(150,200,240,.5)')}}
    if(!R.lamp.held)this.lamp(R,R.lamp.x,R.lamp.fy-30,t)},
  lamp(R,x,y,t){const ctx=K().ctx;K().glowDot(x,y-10,70,'rgba(255,140,60,.35)');fillR(x-4,y,8,30,'#555');ctx.fillStyle='#d98a3a';ctx.beginPath();ctx.moveTo(x-20,y);ctx.lineTo(x+20,y);ctx.lineTo(x+12,y-22);ctx.lineTo(x-12,y-22);ctx.fill()},
  front(R,t){const F=K().FLOOR,P=K().P;for(let j=0;j<R.n;j++)stamp(lay(R,j),F-70,84,R.lbl(j),R.got(j)?'#fff':'#e9f6ff',9,R.got(j)?.45:.9);if(R.lamp.held)this.lamp(R,P.x+11+P.face*14,P.y+6,t)}},

/* 11. SHADOW TRACE: a light behind you throws your shadow on the wall. Hold your shadow inside the answer's outline. */
shadowTrace:{w:1600,tip:'The light behind you throws your shadow onto the wall. Stand still until your shadow fills the right outline.',
  init(R){R.fillv=Array(R.n).fill(0);R.x0=360},
  update(R){const P=K().P,need=R.p.hold||120;for(let j=0;j<R.n;j++){if(R.got(j))continue;const inside=near(lay(R,j),34)&&!P.vx&&P.on;R.fillv[j]=inside?R.fillv[j]+1:Math.max(0,R.fillv[j]-3);if(R.fillv[j]>=need){R.fillv.fill(0);R.choose(j)}}},
  mid(R,t){const F=K().FLOOR,P=K().P,ctx=K().ctx,need=R.p.hold||120;
    ctx.save();ctx.fillStyle='rgba(0,0,0,.45)';const sx=P.x+11;ctx.beginPath();ctx.ellipse(sx,F-200,22,70,0,0,7);ctx.fill();circ(sx,F-290,20,'rgba(0,0,0,.45)');ctx.restore();
    for(let j=0;j<R.n;j++){const x=lay(R,j),f=R.got(j)?1:R.fillv[j]/need;ctx.strokeStyle=R.acc;ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.ellipse(x,F-200,30,80,0,0,7);ctx.stroke();ctx.beginPath();ctx.arc(x,F-292,26,0,7);ctx.stroke();ctx.setLineDash([]);
      if(f>0){ctx.save();ctx.beginPath();ctx.rect(x-40,F-120-f*200,80,f*200);ctx.clip();ctx.fillStyle=hex(R.acc,.4);ctx.beginPath();ctx.ellipse(x,F-200,30,80,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(x,F-292,26,0,7);ctx.fill();ctx.restore()}}
    K().glowDot(sx,F+10,80,'rgba(255,240,200,.25)')},
  front(R,t){const F=K().FLOOR;for(let j=0;j<R.n;j++)stamp(lay(R,j),F-200,104,R.lbl(j),'#fff',10,R.got(j)?.45:1)}},

/* 12. WEIGHT DROP: climb to the ledge. Shove the right weight off onto the pressure plate below. */
weightDrop:{w:1600,tip:'The weights wait on the high ledge. Climb up and shove the right one off, onto the plate below.',
  init(R){const F=K().FLOOR;R.ly=F-(R.p.ledge||150);R.lx=420;R.lw=R.w-420-240;R.x0=R.lx+70;R.x1=R.w-R.lx-R.lw+70;R.fall=Array(R.n).fill(0)},
  solids(R){const F=K().FLOOR;return[...K().solidsOf([[0,R.w]]),{x:R.lx-150,y:F-50,w:70,h:50},{x:R.lx-80,y:F-100,w:80,h:100},{x:R.lx,y:R.ly,w:R.lw,h:22}]},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:R.ly-50,fy:R.ly,act:()=>{if(R.fall[j])return;R.fall[j]=1;K().sfx('thud');R.fj=j}}))},
  update(R){const F=K().FLOOR;for(let j=0;j<R.n;j++)if(R.fall[j]&&R.fall[j]<200){R.fall[j]+=R.fall[j]*.12+2;if(R.ly-40+R.fall[j]>=F-40){R.fall[j]=200;R.choose(j);if(!R.got(j))setTimeout(()=>{for(let i=0;i<R.n;i++)if(!R.got(i))R.fall[i]=0},900)}}},
  mid(R,t){const F=K().FLOOR,ctx=K().ctx;fillR(R.lx-150,F-50,70,50,'#3a3f47');fillR(R.lx-80,F-100,80,100,'#3a3f47');fillR(R.lx,R.ly,R.lw,22,'#4a505a');fillR(R.lx,F-12,R.lw,12,hex(R.acc,.5));
    for(let j=0;j<R.n;j++){const x=lay(R,j),y=Math.min(F-40,R.ly-40+R.fall[j]);if(R.got(j)&&!R.fall[j])continue;ctx.fillStyle=R.got(j)?'#2f3a33':'#2e2a2a';ctx.beginPath();ctx.moveTo(x-40,y+40);ctx.lineTo(x-30,y-30);ctx.lineTo(x+30,y-30);ctx.lineTo(x+40,y+40);ctx.fill();ctx.strokeStyle=R.acc;ctx.stroke();circ(x,y-38,10,'#555',3)}},
  front(R,t){const F=K().FLOOR;for(let j=0;j<R.n;j++){if(R.got(j)&&!R.fall[j])continue;stamp(lay(R,j),Math.min(F-40,R.ly-40+R.fall[j])+6,66,R.lbl(j),'#fff',8)}}}
};

/* =====================================================================
   NEW REPLAY TYPES (Batch 2): 4 shared inspection engines dressed as 12 looks,
   plus 2 walk-around puzzles. Panels open from a device in the room (#svp overlay).
   Same CPCE question and answers as before: only the action changes.
   ===================================================================== */
const PW=720,PH=400;
const SKINS={
 wipe:   {eng:'reveal',name:'Condensation wipe',dev:'FOGGED GLASS',how:'Wipe the fogged glass with your finger before it fogs back over. Tap the answer once you can read it.'},
 uv:     {eng:'reveal',name:'UV blacklight',dev:'UV PENLIGHT',how:'Drag the blacklight across the page. Hold it on a note until it glows, then tap it.'},
 rub:    {eng:'reveal',name:'Charcoal rubbing',dev:'TORN NOTEPAD',how:'Rub across the notepad to lift the pressed-in writing from the missing page. Tap the answer when it shows.'},
 heat:   {eng:'reveal',name:'Heat-lamp ink',dev:'BLANK LETTER',how:'Sweep the warm lamp over the paper. Keep it moving or it scorches. Tap the answer when the ink appears.'},
 light:  {eng:'align',name:'Lightbox acetates',dev:'LIGHTBOX',how:'Slide each of the 3 sheets until the crosshairs line up. Then tap the answer.'},
 stereo: {eng:'align',name:'Stereoscope',dev:'STEREOSCOPE',how:'Slide the two photo cards until the picture fuses into one. Then tap the answer.'},
 strips: {eng:'align',name:'Shredded strips',dev:'SHREDDED FILE',how:'Slide each strip up or down until the torn page lines up. Then tap the answer.'},
 dimmer: {eng:'dials',name:'Dimmer balance',dev:'BOOTH DIMMERS',how:'Set Booth 4\'s lamp and the room light to an even 50/50 so both sides of the glass show. Then tap the answer.'},
 utube:  {eng:'dials',name:'U-tube valves',dev:'U-TUBE',how:'Tap the valves until both columns sit level on the center line. Then tap the answer.'},
 scope:  {eng:'dials',name:'Oscilloscope sync',dev:'OSCILLOSCOPE',how:'Drag the tempo and phase sliders until the two traces sit on top of each other. Then tap the answer.'},
 keyhole:{eng:'pan',name:'Keyhole',dev:'KEYHOLE',how:'Drag to look around the dark room through the keyhole. Hold the light on a note to read it, then tap it.'},
 micro:  {eng:'pan',name:'Microfilm',dev:'MICROFILM READER',how:'Drag the sheet to center a frame in the window. Only the centered frame is unredacted. Tap it to answer.'}};
const PNL={S:null};
function chipR(S,j){const n=S.R.n,cols=n<=3?n:Math.ceil(n/2),row=n<=3?0:(j<cols?0:1),col=n<=3?j:(j%cols),rows=n<=3?1:2,w=Math.min(210,(PW-60)/cols-14),h=62,y0=S.eng==='align'||S.eng==='dials'?(rows>1?70:110):(rows>1?120:170);
  const tot=cols*(w+14)-14,x=(PW-tot)/2+col*(w+14);return{x,y:y0+row*(h+16),w,h}}
function inR(r,x,y){return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}
function cellsIn(r){const a=[];for(let cy=Math.floor(r.y/20);cy<=Math.floor((r.y+r.h)/20);cy++)for(let cx=Math.floor(r.x/20);cx<=Math.floor((r.x+r.w)/20);cx++)if(cx>=0&&cx<36&&cy>=0&&cy<20)a.push(cy*36+cx);return a}
function avg(S,j,arr){const c=cellsIn(chipR(S,j));let s=0;c.forEach(i=>s+=arr[i]);return c.length?s/c.length:0}
function ptext(c,t,x,y,w,col,sz,a){c.save();if(a!=null)c.globalAlpha=Math.max(0,Math.min(1,a));c.fillStyle=col;c.textAlign='center';let fs=sz||16;c.font=`800 ${fs}px Karla, sans-serif`;while(c.measureText(t).width>w-10&&fs>9){fs--;c.font=`800 ${fs}px Karla, sans-serif`}
  const words=String(t).split(' ');let lines=[''];words.forEach(wd=>{const l=lines[lines.length-1];if(c.measureText((l+' '+wd).trim()).width>w-12&&l)lines.push(wd);else lines[lines.length-1]=(l+' '+wd).trim()});lines=lines.slice(0,3);lines.forEach((l,i)=>c.fillText(l,x,y+(i-(lines.length-1)/2)*fs*1.1+fs*.35));c.restore()}
const ENG={
 reveal:{init(S){S.cell=new Float32Array(720).fill(S.skin==='wipe'?1:0);S.sc=new Float32Array(720);S.seen=new Array(S.R.n).fill(0)},
  brush(S,x,y){const r=S.skin==='heat'?46:38;for(let i=0;i<720;i++){const cx=(i%36)*20+10,cy=Math.floor(i/36)*20+10,d=Math.hypot(cx-x,cy-y);if(d>r)continue;
     if(S.skin==='wipe')S.cell[i]=0;else if(S.skin==='rub')S.cell[i]=Math.min(1,S.cell[i]+.22);else if(S.skin==='heat'){S.cell[i]+=.05;if(S.cell[i]>4)S.sc[i]=1}}},
  tick(S){if(S.skin==='wipe')for(let i=0;i<720;i++)S.cell[i]=Math.min(1,S.cell[i]+.0035);if(S.skin==='heat')for(let i=0;i<720;i++){S.cell[i]=Math.max(0,S.cell[i]-.006);if(S.sc[i]&&S.cell[i]<.3)S.sc[i]=Math.max(0,S.sc[i]-.004)}
    if(S.skin==='uv'&&S.px!=null)for(let j=0;j<S.R.n;j++){const r=chipR(S,j);if(Math.hypot(r.x+r.w/2-S.px,r.y+r.h/2-S.py)<70)S.seen[j]=Math.min(60,S.seen[j]+1);else S.seen[j]=Math.max(0,S.seen[j]-.5)}
    if(S.down&&S.skin==='heat'&&S.px!=null)this.brush(S,S.px,S.py)},
  can(S,j){if(S.skin==='wipe')return avg(S,j,S.cell)<.42;if(S.skin==='rub')return avg(S,j,S.cell)>.55;if(S.skin==='heat'){const a=avg(S,j,S.cell),s=avg(S,j,S.sc);return a>.8&&s<.3}return S.seen[j]>=28},
  drag(S,x,y){if(S.skin!=='uv'&&S.skin!=='heat')this.brush(S,x,y)},
  draw(S,c){const sk=S.skin,n=S.R.n;
   if(sk==='uv'){c.fillStyle='#120a24';c.fillRect(0,0,PW,PH);for(let j=0;j<n;j++){const r=chipR(S,j);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(r.x,r.y,r.w,r.h)}
     if(S.px!=null){c.save();c.beginPath();c.arc(S.px,S.py,70,0,7);c.clip();c.fillStyle='#2a1458';c.fillRect(0,0,PW,PH);for(let j=0;j<n;j++){const r=chipR(S,j);c.strokeStyle='#b5ff6a';c.lineWidth=2;c.strokeRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#c8ff7a',17)}c.restore();
       c.strokeStyle='rgba(181,140,255,.8)';c.lineWidth=3;c.beginPath();c.arc(S.px,S.py,70,0,7);c.stroke()}
     for(let j=0;j<n;j++){const r=chipR(S,j);if(S.seen[j]>=28){c.strokeStyle='#b5ff6a';c.lineWidth=3;c.strokeRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#c8ff7a',17,.9)}}return}
   c.fillStyle=sk==='wipe'?'#b9c6cf':'#efe4cc';c.fillRect(0,0,PW,PH);
   if(sk==='rub'){c.fillStyle='rgba(120,100,70,.12)';for(let y=40;y<PH;y+=26)c.fillRect(20,y,PW-40,1.5);c.fillStyle='#c0392b';c.fillRect(70,0,2,PH)}
   for(let j=0;j<n;j++){const r=chipR(S,j);
     if(sk==='wipe'){c.fillStyle='#fff8e6';c.fillRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#2a2016',17)}
     if(sk==='heat'){const a=avg(S,j,S.cell),s=avg(S,j,S.sc);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#7a3b12',18,Math.min(1,a)-s)}}
   for(let i=0;i<720;i++){const x=(i%36)*20,y=Math.floor(i/36)*20,v=S.cell[i];
     if(sk==='wipe'&&v>0){c.fillStyle=`rgba(214,224,232,${v*.94})`;c.fillRect(x,y,20,20)}
     if(sk==='rub'&&v>0){c.fillStyle=`rgba(46,46,52,${v*.85})`;c.fillRect(x,y,20,20)}
     if(sk==='heat'){if(S.sc[i]>0){c.fillStyle=`rgba(30,18,10,${S.sc[i]*.85})`;c.fillRect(x,y,20,20)}else if(v>.2){c.fillStyle=`rgba(255,150,60,${Math.min(.18,v*.06)})`;c.fillRect(x,y,20,20)}}}
   if(sk==='rub')for(let j=0;j<n;j++){const r=chipR(S,j);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#f3ead8',18,avg(S,j,S.cell)*1.2-.15)}
   if(sk==='heat'&&S.px!=null){c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,170,80,.18)';c.beginPath();c.arc(S.px,S.py,46,0,7);c.fill();c.restore()}
   for(let j=0;j<n;j++)if(this.can(S,j)){const r=chipR(S,j);c.strokeStyle='#2f8a4a';c.lineWidth=3;c.strokeRect(r.x-2,r.y-2,r.w+4,r.h+4)}}},
 pan:{init(S){S.seen=new Array(S.R.n).fill(0);S.ox=0;S.oy=0;if(S.skin==='micro'){S.spots=Array.from({length:S.R.n},(_,j)=>({x:200+((j*530)%1100),y:150+((j*317)%520)}));S.ox=-260;S.oy=-180}},
  drag(S,x,y,dx,dy){if(S.skin==='micro'){S.ox=Math.max(-PW*1.2,Math.min(PW*.6,S.ox+dx));S.oy=Math.max(-PH*1.4,Math.min(PH*.6,S.oy+dy))}},
  win(){return{x:PW/2-130,y:PH/2-70,w:260,h:140}},
  mchip(S,j){const s=S.spots[j];return{x:s.x+S.ox-100,y:s.y+S.oy-31,w:200,h:62}},
  tick(S){for(let j=0;j<S.R.n;j++){if(S.skin==='keyhole'){const r=chipR(S,j);if(S.px!=null&&Math.hypot(r.x+r.w/2-S.px,r.y+r.h/2-S.py)<75)S.seen[j]=Math.min(60,S.seen[j]+1);else S.seen[j]=Math.max(0,S.seen[j]-.5)}}},
  can(S,j){if(S.skin==='micro'){const r=this.mchip(S,j),w=this.win();return inR(w,r.x+r.w/2,r.y+r.h/2)}return S.seen[j]>=28},
  hit(S,j,x,y){return S.skin==='micro'?inR(this.mchip(S,j),x,y):inR(chipR(S,j),x,y)},
  draw(S,c){const n=S.R.n;
   if(S.skin==='keyhole'){c.fillStyle='#050507';c.fillRect(0,0,PW,PH);if(S.px!=null){c.save();c.beginPath();c.arc(S.px,S.py-12,62,0,7);c.moveTo(S.px-22,S.py+30);c.lineTo(S.px+22,S.py+30);c.lineTo(S.px+10,S.py+80);c.lineTo(S.px-10,S.py+80);c.clip();
     c.fillStyle='#3a2f2a';c.fillRect(0,0,PW,PH);c.fillStyle='#4a3c34';for(let x=0;x<PW;x+=60)c.fillRect(x,0,3,PH);for(let j=0;j<n;j++){const r=chipR(S,j);c.fillStyle='#8a6a4a';c.fillRect(r.x-6,r.y-6,r.w+12,r.h+12);c.fillStyle='#f3ead8';c.fillRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#2a2016',17)}c.restore()}
     for(let j=0;j<n;j++)if(S.seen[j]>=28){const r=chipR(S,j);c.strokeStyle='#9be7b0';c.lineWidth=3;c.strokeRect(r.x-3,r.y-3,r.w+6,r.h+6);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#9be7b0',16,.85)}return}
   c.fillStyle='#0b1418';c.fillRect(0,0,PW,PH);c.fillStyle='#1e3a3a';c.fillRect(S.ox,S.oy,PW*2.2,PH*2.4);c.strokeStyle='rgba(160,220,210,.15)';for(let x=0;x<PW*2.2;x+=90){c.strokeRect(S.ox+x,S.oy,90,PH*2.4)}
   const w=this.win();for(let j=0;j<n;j++){const r=this.mchip(S,j);if(this.can(S,j)){c.fillStyle='#e8fff8';c.fillRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#0b2a2a',17)}else{c.fillStyle='#000';c.fillRect(r.x,r.y,r.w,r.h)}}
   c.strokeStyle='#9be7ff';c.lineWidth=4;c.strokeRect(w.x,w.y,w.w,w.h);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,PW,w.y);c.fillRect(0,w.y+w.h,PW,PH);c.fillRect(0,w.y,w.x,w.h);c.fillRect(w.x+w.w,w.y,PW,w.h)}},
 align:{init(S){const k=S.skin==='light'?3:S.skin==='stereo'?2:5;S.o=Array.from({length:k},(_,i)=>(i%2?1:-1)*(50+((i*37)%60)));S.drag=-1},
  ok(S){return S.o.every(v=>Math.abs(v)<7)},can(S){return this.ok(S)},
  track(S,i){if(S.skin==='strips'){const w=PW/5;return{x:i*w,y:40,w,h:PH-40}}const k=S.o.length;return{x:40,y:PH-(k-i)*52+4,w:PW-80,h:46}},
  down(S,x,y){S.drag=-1;for(let i=0;i<S.o.length;i++)if(inR(this.track(S,i),x,y))S.drag=i},
  drag(S,x,y,dx,dy){if(S.drag<0)return;const i=S.drag;S.o[i]+=S.skin==='strips'?dy:dx;S.o[i]=Math.max(-160,Math.min(160,S.o[i]));if(Math.abs(S.o[i])<12)S.o[i]=0},
  draw(S,c){const n=S.R.n,ok=this.ok(S);c.fillStyle=S.skin==='stereo'?'#2a2430':'#f5f1e6';c.fillRect(0,0,PW,PH);
   if(S.skin==='light'){c.fillStyle='rgba(255,250,220,.9)';c.fillRect(0,0,PW,PH-170);S.o.forEach((o,i)=>{c.save();c.globalAlpha=ok?1:.4;c.strokeStyle=['#c0392b','#2c6e7f','#7a3bd6'][i];c.lineWidth=3;c.beginPath();c.moveTo(PW/2+o-40,40);c.lineTo(PW/2+o+40,40);c.moveTo(PW/2+o,10);c.lineTo(PW/2+o,70);c.stroke();
       for(let j=0;j<n;j++){const r=chipR(S,j);ptext(c,S.R.lbl(j),r.x+r.w/2+o,r.y+r.h/2,r.w,['#c0392b','#2c6e7f','#2a2016'][i],17,ok?1:.5)}c.restore()})}
   if(S.skin==='stereo'){[-1,1].forEach((s,i)=>{const o=S.o[i];c.save();c.globalCompositeOperation='lighter';c.fillStyle=s<0?'rgba(255,60,60,.25)':'rgba(60,220,255,.25)';c.fillRect(60+o,40,PW-120,PH-170);for(let j=0;j<n;j++){const r=chipR(S,j);ptext(c,S.R.lbl(j),r.x+r.w/2+o,r.y+r.h/2,r.w,s<0?'#ff7a7a':'#7ae6ff',17)}c.restore()});if(ok)for(let j=0;j<n;j++){const r=chipR(S,j);c.fillStyle='#fffbe8';c.fillRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#2a2016',17)}}
   if(S.skin==='strips'){const w=PW/5;for(let i=0;i<5;i++){c.save();c.beginPath();c.rect(i*w+2,0,w-4,PH);c.clip();c.translate(0,S.o[i]);c.fillStyle='#fffdf5';c.fillRect(i*w,30,w,PH-60);c.fillStyle='rgba(0,0,0,.08)';for(let y=50;y<PH;y+=24)c.fillRect(i*w,y,w,1);for(let j=0;j<n;j++){const r=chipR(S,j);c.strokeStyle='#8a6a4a';c.strokeRect(r.x,r.y,r.w,r.h);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#2a2016',17)}c.restore();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(i*w+w-2,0,4,PH)}}
   if(S.skin!=='strips')S.o.forEach((o,i)=>{const t=this.track(S,i);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(t.x,t.y,t.w,t.h);c.fillStyle=Math.abs(o)<7?'#2f8a4a':'#ffd166';c.fillRect(t.x+t.w/2+o-26,t.y+4,52,t.h-8);c.fillStyle='#2a2016';c.font='800 12px Karla, sans-serif';c.textAlign='left';c.fillText(S.skin==='stereo'?['LEFT CARD','RIGHT CARD'][i]:'SHEET '+(i+1),t.x+8,t.y+28)});
   if(ok)for(let j=0;j<n;j++){const r=chipR(S,j);c.strokeStyle='#2f8a4a';c.lineWidth=3;c.strokeRect(r.x-3,r.y-3,r.w+6,r.h+6)}}},
 dials:{init(S){S.a=.15;S.b=.85;S.drag=-1;if(S.skin==='scope'){S.a=.2;S.b=.8;S.ta=.62;S.tb=.35}},
  ok(S){if(S.skin==='dimmer')return Math.abs(S.a-.5)<.07&&Math.abs(S.b-.5)<.07;if(S.skin==='utube')return Math.abs(S.a-.5)<.03&&Math.abs(S.b-.5)<.03;return Math.abs(S.a-S.ta)<.035&&Math.abs(S.b-S.tb)<.05},can(S){return this.ok(S)},
  ctl(S){if(S.skin==='utube')return[{x:40,y:300,w:70,h:52,k:'a',d:.05,l:'▲'},{x:120,y:300,w:70,h:52,k:'a',d:-.05,l:'▼'},{x:PW-190,y:300,w:70,h:52,k:'b',d:.05,l:'▲'},{x:PW-110,y:300,w:70,h:52,k:'b',d:-.05,l:'▼'}];
    return[{x:40,y:PH-110,w:PW-80,h:46,k:'a'},{x:40,y:PH-58,w:PW-80,h:46,k:'b'}]},
  down(S,x,y){S.drag=-1;this.ctl(S).forEach((t,i)=>{if(!inR(t,x,y))return;if(t.d!=null){S[t.k]=Math.max(0,Math.min(1,Math.round((S[t.k]+t.d)*20)/20));try{K().sfx('lever')}catch(e){}}else{S.drag=i;S[t.k]=Math.max(0,Math.min(1,(x-t.x)/t.w))}})},
  drag(S,x){const t=this.ctl(S)[S.drag];if(t&&t.d==null)S[t.k]=Math.max(0,Math.min(1,(x-t.x)/t.w))},
  draw(S,c){const n=S.R.n,ok=this.ok(S);
   if(S.skin==='dimmer'){c.fillStyle=`rgb(${20+S.a*120},${18+S.a*100},${14+S.a*70})`;c.fillRect(0,0,PW/2,PH-120);c.fillStyle=`rgb(${20+S.b*110},${26+S.b*120},${34+S.b*140})`;c.fillRect(PW/2,0,PW/2,PH-120);c.fillStyle='rgba(200,230,255,.5)';c.fillRect(PW/2-2,0,4,PH-120);
     const vis=1-Math.min(1,(Math.abs(S.a-.5)+Math.abs(S.b-.5))*1.6);for(let j=0;j<n;j++){const r=chipR(S,j);ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#fff6e0',17,vis)}c.fillStyle='#11141a';c.fillRect(0,PH-120,PW,120)}
   if(S.skin==='utube'){c.fillStyle='#0f1a22';c.fillRect(0,0,PW,PH);const bx=[80,PW-150];c.strokeStyle='#cfe6ff';c.lineWidth=3;bx.forEach((x,i)=>{c.strokeRect(x,40,70,250);const h=([S.a,S.b][i])*230;c.fillStyle='rgba(80,180,255,.7)';c.fillRect(x+3,287-h,64,h)});c.fillStyle='rgba(80,180,255,.7)';c.fillRect(150,276,PW-300,14);c.strokeStyle='#ffd166';c.setLineDash([8,6]);c.beginPath();c.moveTo(60,172);c.lineTo(PW-60,172);c.stroke();c.setLineDash([]);
     for(let j=0;j<n;j++){const r=chipR(S,j);r.x=Math.max(r.x,170);ptext(c,S.R.lbl(j),PW/2,90+j*(160/Math.max(1,n-1||1)),PW-360,'#e8f6ff',15,ok?1:.15)}}
   if(S.skin==='scope'){c.fillStyle='#04140c';c.fillRect(0,0,PW,PH-120);c.strokeStyle='rgba(80,255,160,.12)';for(let x=0;x<PW;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,PH-120);c.stroke()}
     const tr=(f,p,col)=>{c.strokeStyle=col;c.lineWidth=3;c.beginPath();for(let x=0;x<PW;x+=4)c.lineTo(x,(PH-120)/2+Math.sin(x*(.02+f*.05)+p*6.28)*70);c.stroke()};tr(S.ta,S.tb,'rgba(80,255,160,.8)');tr(S.a,S.b,'rgba(255,209,102,.9)');
     for(let j=0;j<n;j++){const r=chipR(S,j);if(ok){c.fillStyle='rgba(4,20,12,.85)';c.fillRect(r.x,r.y,r.w,r.h)}ptext(c,S.R.lbl(j),r.x+r.w/2,r.y+r.h/2,r.w,'#b6ffd8',16,ok?1:.1)}c.fillStyle='#11141a';c.fillRect(0,PH-120,PW,120)}
   this.ctl(S).forEach(t=>{if(t.d!=null){c.fillStyle='#2a3a4a';c.fillRect(t.x,t.y,t.w,t.h);c.fillStyle='#fff';c.font='800 20px Karla, sans-serif';c.textAlign='center';c.fillText(t.l,t.x+t.w/2,t.y+33);return}
     c.fillStyle='#2a2e36';c.fillRect(t.x,t.y,t.w,t.h);const v=S[t.k];c.fillStyle=ok?'#9be7b0':'#ffd166';c.fillRect(t.x+v*t.w-24,t.y+3,48,t.h-6);c.fillStyle='#e8e0d0';c.font='800 12px Karla, sans-serif';c.textAlign='left';c.fillText(S.skin==='dimmer'?(t.k==='a'?'BOOTH 4 LAMP':'ROOM LIGHT'):(t.k==='a'?'TEMPO':'PHASE'),t.x+8,t.y+28)});
   if(ok)for(let j=0;j<n;j++){const r=chipR(S,j);if(S.skin!=='utube'){c.strokeStyle='#9be7b0';c.lineWidth=3;c.strokeRect(r.x-3,r.y-3,r.w+6,r.h+6)}}}}};
/* utube answers sit in a column; give them their own tap boxes */
function uChip(S,j){const n=S.R.n;return{x:PW/2-(PW-360)/2,y:90+j*(160/Math.max(1,n-1||1))-24,w:PW-360,h:48}}
function popen(R,skin){const el=document.getElementById('svp'),k=K();if(!el||PNL.S)return;const sk=SKINS[skin];if(R.lock>0&&!R.solved){R.lock=0;R.newRound()}
  el.innerHTML=`<button class="btn mgx" id="svpX">Done</button><div class="svpbox"><p class="svpk">${sk.dev} · ${sk.name.toUpperCase()}</p><p class="svpq"></p><canvas id="svpc" width="${PW}" height="${PH}"></canvas><p class="svph">${sk.how}</p></div>`;
  const S=PNL.S={R,skin,eng:sk.eng,E:ENG[sk.eng],px:null,py:null,down:0};S.E.init(S);el.querySelector('.svpq').textContent=(R.Q().q||'');
  k.paused=true;el.hidden=false;const pad=document.getElementById('pad');if(pad)pad.hidden=true;
  const cv=document.getElementById('svpc'),c=cv.getContext('2d');let lx=0,ly=0,sx=0,sy=0,pid=null;
  const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*PW/b.width,(e.clientY-b.top)*PH/b.height]};
  cv.onpointerdown=e=>{e.preventDefault();pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(_){}const[x,y]=pos(e);lx=sx=x;ly=sy=y;S.px=x;S.py=y;S.down=1;S.E.down&&S.E.down(S,x,y);S.E.drag&&S.E.drag(S,x,y,0,0)};
  cv.onpointermove=e=>{const[x,y]=pos(e);if(S.eng==='reveal'||S.skin==='keyhole'){S.px=x;S.py=y}if(!S.down)return;S.E.drag&&S.E.drag(S,x,y,x-lx,y-ly);lx=x;ly=y};
  const up=e=>{if(!S.down)return;S.down=0;try{cv.releasePointerCapture(pid)}catch(_){}const[x,y]=pos(e);if(Math.hypot(x-sx,y-sy)<12)ptap(S,x,y);if(S.skin==='heat'){S.px=null}};
  cv.onpointerup=up;cv.onpointercancel=e=>{S.down=0;try{cv.releasePointerCapture(pid)}catch(_){}};
  document.getElementById('svpX').onclick=()=>pclose();
  const loop=()=>{if(PNL.S!==S)return;S.E.tick&&S.E.tick(S);c.clearRect(0,0,PW,PH);S.E.draw(S,c);if(S.flash){c.fillStyle=`rgba(255,80,80,${S.flash/30})`;c.fillRect(0,0,PW,PH);S.flash--}if(S.good){c.fillStyle=`rgba(120,255,160,${S.good/30})`;c.fillRect(0,0,PW,PH);S.good--}requestAnimationFrame(loop)};loop()}
function ptap(S,x,y){const R=S.R;for(let j=0;j<R.n;j++){const hit=S.skin==='utube'?inR(uChip(S,j),x,y):S.E.hit?S.E.hit(S,j,x,y):inR(chipR(S,j),x,y);if(!hit||R.got(j))continue;
   if(!S.E.can(S,j)){try{K().think(SKINS[S.skin].how,3500)}catch(e){}S.flash=10;return}
   const ok=R.choose(j);if(ok){S.good=20;if(R.solved||R.lock>0)setTimeout(()=>{if(PNL.S===S)pclose()},900)}else S.flash=24;return}}
function pclose(){const el=document.getElementById('svp'),k=K();PNL.S=null;if(el){el.hidden=true;el.innerHTML=''}k.paused=false;const pad=document.getElementById('pad');if(pad)pad.hidden=false}
window.__svpanel={get S(){return PNL.S},close:pclose,tap:(x,y)=>PNL.S&&ptap(PNL.S,x,y),chip:j=>{const S=PNL.S;if(!S)return null;return S.skin==='utube'?uChip(S,j):S.skin==='micro'?ENG.pan.mchip(S,j):chipR(S,j)},track:i=>{const S=PNL.S;return S&&S.E.track?S.E.track(S,i):S&&S.E.ctl?S.E.ctl(S)[i]:null}};
function devBeh(skin){const sk=SKINS[skin];return{w:1400,tip:'A '+sk.dev.toLowerCase()+' waits in the middle of the room. '+sk.how,
  init(R){},items(R){return[{x:R.w/2,y:K().FLOOR-80,act:()=>popen(R,skin)}]},
  mid(R,t){const k=K(),F=k.FLOOR,x=R.w/2,ctx=k.ctx;fillR(x-70,F-120,140,120,'#2a2e36');fillR(x-60,F-110,120,70,R.solved?'rgba(155,231,176,.35)':hex(R.acc,.35));k.glowDot(x,F-80,70,hex(R.acc,.25+.1*Math.sin(t*.06)));fillR(x-6,F-40,12,40,'#1a1c20')},
  front(R,t){const F=K().FLOOR;stamp(R.w/2,F-140,160,R.solved?'SOLVED':sk.dev,'#fff',10);if(!R.solved)stamp(R.w/2,F-158,200,'TAP OR ACT TO INSPECT','#ffd166',8,.8+.2*Math.sin(t*.08))}}}
Object.keys(SKINS).forEach(s=>{B['sv_'+s]=devBeh(s)});
/* walk-around 1: ANAMORPHIC LINE-UP. Hanging rods only line up into a readable plaque from its own floor mark. */
B.sv_anamorph={w:1600,tip:'Shapes hang all over the room. From exactly the right floor mark they snap into one readable plaque. Stand on a mark, read it, and act to choose it.',
  init(R){R.x0=330;R.x1=260},
  items(R){return Array.from({length:R.n},(_,j)=>({x:lay(R,j),y:K().FLOOR-40,act:()=>{if(!near(lay(R,j),30)){K().think('Closer to the mark. From here the shapes are still scattered.',2500);return}R.choose(j)}}))},
  mid(R,t){const k=K(),F=k.FLOOR,ctx=k.ctx,P=k.P;for(let j=0;j<R.n;j++){const x=lay(R,j),d=Math.max(-1,Math.min(1,(P.x+11-x)/220));fillR(x-30,F-4,60,4,R.got(j)?'#9be7b0':R.acc);
    for(let r=0;r<6;r++){const ox=Math.sin(r*2.1+j)*70*d,oy=Math.cos(r*1.3+j)*40*Math.abs(d),yy=F-300+r*14;ctx.strokeStyle=hex(R.acc,.7);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+ox,0);ctx.lineTo(x+ox,yy+oy);ctx.stroke();fillR(x+ox-36,yy+oy,72,10,hex(R.acc,.85))}}},
  front(R,t){const k=K(),F=k.FLOOR,P=k.P;for(let j=0;j<R.n;j++){const x=lay(R,j),d=Math.abs(P.x+11-x);stamp(x,F-250,120,R.lbl(j),'#fff',10,R.got(j)?.4:Math.max(0,1-d/50))}}};
/* walk-around 2: HOLLOW-WALL TAP. Knock panels: hollow ones peel back to show a clue (it flashes, for silent mode). Act again to choose. */
B.sv_hollow={w:1700,tip:'Knock on the wall panels. Solid ones just thud. Hollow ones ring, and their panel peels back. Act on a revealed panel to choose it.',
  init(R){R.x0=300;R.x1=230;R.rev=new Array(R.n).fill(0);R.knock=new Array(R.n+2).fill(0);R.solid=[]},
  sx(R,i){const a=R.x0,b=R.w-R.x1,N=R.n+2;return a+(b-a)*i/(N-1)},
  map(R){if(!R.m){const N=R.n+2,s=[1,N-2];R.m=[];let j=0;for(let i=0;i<N;i++)R.m.push(s.includes(i)?-1:j++)}return R.m},
  items(R){const m=this.map(R);return m.map((j,i)=>({x:this.sx(R,i),y:K().FLOOR-90,act:()=>{R.knock[i]=24;const k=K();if(j<0){try{k.sfx('knock')}catch(e){}k.think('Solid. Just a thud.',1600);return}if(!R.rev[j]){R.rev[j]=1;try{k.sfx('glasstap')}catch(e){}k.think('Hollow. The panel peels back.',1600);return}R.choose(j)}}))},
  update(R){for(let i=0;i<R.knock.length;i++)if(R.knock[i]>0)R.knock[i]--},
  mid(R,t){const k=K(),F=k.FLOOR,m=this.map(R);m.forEach((j,i)=>{const x=this.sx(R,i),kn=R.knock[i];fillR(x-50,F-200,100,190,'#3a3430');if(j>=0&&R.rev[j]){fillR(x-44,F-194,88,178,'#1a1614');fillR(x-50,F-200,24,190,'#5a504a')}else fillR(x-44,F-194,88,178,'#4a423c');
    if(kn){const ctx=k.ctx;ctx.strokeStyle=`rgba(255,209,102,${kn/24})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,F-105,60+(24-kn)*3,0,7);ctx.stroke()}})},
  front(R,t){const F=K().FLOOR,m=this.map(R);m.forEach((j,i)=>{if(j>=0&&R.rev[j])stamp(this.sx(R,i),F-105,80,R.lbl(j),'#fff',9,R.got(j)?.4:1)})}};

/* ---------- room builder: replaces a run-1 room in second viewing ---------- */
const PAL=['#ffd166','#8fd3ff','#ff8fab','#b28bff','#7fcfa0','#ffb26b','#9be7ff','#f7a8ff'];
const KEY=(n,ch)=>ch&&DATA[ch+':'+n]?ch+':'+n:n;
function build(orig,wing,ch){const SK=KEY(orig.name,ch),cfg=DATA[SK],M=B[cfg.behavior],k=K();
  const R={name:orig.name,svr:1,toy:orig.toy,c0:orig.c0||'#20242c',c1:orig.c1||'#0a0c10',art:orig.art,w:Math.max(M.w,orig.w||0,1300),spawn:60,
    acc:cfg.color||PAL[(wing||0)%PAL.length],p:cfg.params||{},cfg,M,
    card:cfg.card||'The room rebuilt itself around a harder question.',hints:[],
    init(){this.r=0;this.solved=!!k.save.run['svr_'+SK];if(this.solved)this.r=cfg.rounds.length;this.lock=0;this.pflip=0;
      this.th=k.trig([[70,cfg.tip||M.tip]]);this.newRound()},
    Q(){return cfg.rounds[Math.min(this.r,cfg.rounds.length-1)]},
    newRound(){const q=this.Q();this.n=q.ps.length;this.k=q.mode==='order'?q.ps.length:q.k;this.mode=q.mode;this.ord=k.btgShuf(this.n);this.prog=[];
      ['x0','x1'].forEach(z=>delete this[z]);M.init&&M.init(this);if(q.q&&this.r>0)k.think(q.q,7000);else if(q.q)setTimeout(()=>{if(k.room===this)k.think(q.q,7000)},3200)},
    pc(j){return this.Q().ps[this.ord[j]]||{t:'',ok:false}},
    lbl(j){return this.pc(j).t},
    got(j){return this.prog.includes(j)||(this.solved&&this.pc(j).ok)},
    choose(j){if(this.solved||this.lock||this.prog.includes(j))return false;const p=this.pc(j);
      if(this.mode==='pick'){if(p.ok){this.prog.push(j);this.win();return true}this.lose(p);return false}
      if(this.mode==='multi'){if(p.ok){this.prog.push(j);k.sfx('lock');k.think(p.why||'Yes. Keep going.',2600);if(this.prog.length>=this.k)this.win();return true}this.lose(p);this.prog=[];return false}
      if(p.n===this.prog.length){this.prog.push(j);k.sfx('lever');if(this.prog.length>=this.n)this.win();return true}this.lose(p,'Out of order. '+(this.Q().n||'Start again from the first.'));this.prog=[];return false},
    win(){const q=this.Q();k.sfx('lock');this.r++;if(this.r>=cfg.rounds.length)this.solve();else{k.think(q.w||'Yes.',7000);this.lock=80}},
    lose(p,txt){k.missed(.6);k.sfx('rattle');k.think(txt||((p&&p.why?p.why+' ':'Defensible. Not the best. ')+(this.Q().n||'')),7000)},
    solve(){this.solved=true;this.lock=0;k.save.run['svr_'+SK]=1;k.persist();(k.SKIPFILES[this.name]||[]).forEach(id=>{try{k.unlock(id)}catch(e){}});
      M.onSolve&&M.onSolve(this);const w=cfg.w||this.Q().w;k.think(w||'The room settles. The door is open.',9500)},
    exitOpen(){return this.solved},
    movers(){return M.movers?M.movers(this):[]},
    solids(){return M.solids?M.solids(this):k.solidsOf([[0,this.w]])},
    items(){if(this.solved&&!M.keepItems)return[];return M.items?M.items(this):[]},
    drop(){M.drop?M.drop(this):k.dropHere&&k.dropHere()},
    update(t){if(this.lock>0&&--this.lock===0&&!this.solved)this.newRound();if(!this.solved||M.keepUpdate)M.update&&M.update(this,t)},
    far(t){orig.far&&orig.far.call(orig,t)},
    mid(t){const c=k.ctx;c.fillStyle='rgba(6,8,12,.28)';c.fillRect(k.cam-10,0,k.W+20,k.H);M.mid&&M.mid(this,t)},
    front(t){M.front&&M.front(this,t)}};
  return R}

window.SVR={lay:(R,j)=>lay(R,j),riddles:n=>RIDDLES[n],has:(n,ch)=>!!DATA[KEY(n,ch)],cfg:(n,ch)=>DATA[KEY(n,ch)],key:KEY,cfgFor:r=>r&&(r.svr?r.cfg:DATA[r.name]),build,behaviors:Object.keys(B),uses:()=>Object.assign({},USES),data:DATA};
})();
