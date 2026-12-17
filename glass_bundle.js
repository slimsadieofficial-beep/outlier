/* Behind the Glass bundle: built from the separate source files in this folder, in this order:
   sv_replay_engine.js, sv_wing1.js, sv_wing2.js, sv_wing3.js, sv_questions_wing3.js, sv_wing4.js, mirror_wing4_mirror_district.js, sv_wing5.js, sv_questions_wing5.js, mirror_wing6_night_shift.js, sv_wing6.js, sv_questions_wing6.js, mirror_wing7_ensemble.js, sv_wing7.js, sv_questions_wing7.js, sv_wing8.js, sv_questions_wing8.js, btg_research_exam_pack.js, btg_phone_data.js, sv_call_voices.js */

/* ===== sv_replay_engine.js ===== */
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

;

/* ===== sv_wing1.js ===== */
/* OUTLIER · Second viewing · Wing 1: The Institute (28 replay rooms, 14 mechanics x 2) */
(function(){
const M={
 svCeilingStop:   {behavior:'springLaunch',    color:'#ffd166',params:{height:300},tip:"The glass ceiling is gone this time. Use a spring, fly like the mannequins, and touch the sensor that holds the answer."},
 svJitterFunnel:  {behavior:'weightDrop',      color:'#8fd3ff',tip:"The trembling claw left its drops on the high ledge. Climb up and tip the right one into the funnel, onto the scale below."},
 svGazeFreeze:    {behavior:'gazeStealth',     color:'#ffb26b',params:{speed:.011},tip:"The lantern overhead watches for movement. Freeze in its light. Take the answer when it turns its back."},
 svConveyorRhythm:{behavior:'conveyorSync',    color:'#7fcfa0',params:{speed:1.7},tip:"Odd vials and even vials ride the belt. Throw the lever when the right one passes under the stamp."},
 svElasticRebound:{behavior:'tetherPull',      color:'#ff8fab',params:{need:270},tip:"Each answer hangs on an elastic cord. Grab one and pull it all the way back. Let go too early and it snaps toward the middle."},
 svSugarLadder:   {behavior:'mirrorStep',      color:'#d9c08a',tip:"The gleaming side is only glass. Your reflection can touch it. You can't. Move until your reflection stands at the answer."},
 svDualPendulum:  {behavior:'cadenceKnock',    color:'#b28bff',params:{beat:64},tip:"Two clocks swing together at 4:17. Knock on a door three times, each in time with the swing."},
 svPulseForecast: {behavior:'timeRewind',      color:'#ff6b6b',params:{window:100},tip:"Start the monitor and learn its pulse. Each trapdoor holds for one beat. Claim the right one while it's solid."},
 svHeightCutout:  {behavior:'shadowTrace',     color:'#9be7ff',tip:"The security beam only measures height. Stand still until your shadow fills the right cutout."},
 svBoothGlare:    {behavior:'beamMix',         color:'#f7a8ff',tip:"Three observers sit in the glare. Carry the right answers into all three booth slots, then throw the switch."},
 svStrataLift:    {behavior:'beamMix',         color:'#c8f07a',tip:"Four decks, one weight each, loaded in order from the first deck to the last. Then throw the switch."},
 svStillnessChime:{behavior:'temperatureShift',color:'#9be7b0',params:{melt:170},tip:"The answers are sealed in frost. Carry the chime lamp to one and hold perfectly still. The echo thaws it."},
 svInkPebbles:    {behavior:'gravityInvert',   color:'#6b8cff',params:{period:250},tip:"The ink pool hangs above you. When the room turns over, the hidden steps show. Be under the right one."},
 svErrorBandWalk: {behavior:'temperatureShift',color:'#e8e2d0',params:{melt:140},tip:"The answers are sealed in mist-glass. Carry the lamp to one and hold still until the band narrows and the glass clears."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- Chapter 1: Intake ---------- */
 bell:R('svCeilingStop',{q:"A math test is so easy that most students score near the top. What shape is the distribution?",
  pieces:[{t:'NEGATIVELY SKEWED',ok:1},{t:'POSITIVELY SKEWED',why:"That's a pile-up at the bottom: a hard test, a floor effect."},{t:'LEPTOKURTIC',why:"That's about how peaked it is, not which way it leans."},{t:'BIMODAL',why:"Two humps means two groups."}],
  w:"A ceiling effect piles scores at the top, so the tail points left: negative skew. There, the mean sits below the median, and the median below the mode.",
  redObject:"A tiny glass ceiling, the size of a coaster. Everyone underneath it got a perfect score, and it still couldn't tell them apart.",
  memoryGate:{q:"The tail tells the truth the crowd won't; it points to where the few went. On a hard test, which way does it point?",o:['RIGHT: POSITIVE SKEW','LEFT: NEGATIVE SKEW','NOWHERE: IT STAYS NORMAL'],w:"A hard test piles scores low; the few high scorers stretch the tail right."}}),
 error:R('svJitterFunnel',{q:"A client scores 100 on a test with an SEM of 5. Where is her true score, with 95% confidence?",
  pieces:[{t:'90 TO 110',ok:1},{t:'95 TO 105',why:"That's ±1 SEM, about 68% confidence."},{t:'85 TO 115',why:"That's ±3 SEM, about 99%."},{t:'98 TO 102',why:"Too narrow. Bands are built in whole SEMs."}],
  w:"95% confidence is about ±2 SEM. 100 ± 10 = 90 to 110.",
  redObject:"A ruler with no numbers, only blur. Every measurement it takes is a little wrong, and honest about it.",
  memoryGate:{q:"It never tells the true score, only how far the truth might wander. What makes it shrink?",o:['HIGHER RELIABILITY','LOWER VALIDITY','A HARDER TEST'],w:"SEM = SD × √(1 − r). As reliability rises, the error band narrows."}}),
 normline:R('svElasticRebound',{q:"A 9-year-old's score is compared with 9-year-olds in a national sample. What kind of interpretation is this?",
  pieces:[{t:'NORM-REFERENCED',ok:1},{t:'CRITERION-REFERENCED',why:"That compares to a fixed standard, like a passing score."},{t:'IPSATIVE',why:"That compares a person with herself."},{t:'DOMAIN-REFERENCED',why:"Another name for criterion-referenced."}],
  w:"Norm-referenced: a score means something only next to a norm group.",
  redObject:"A height chart on a door frame. Hundreds of pencil lines. One of them is yours. You've never been here.",
  memoryGate:{q:"Pass at eighty, no matter what the others did. What kind of test keeps that promise?",o:['CRITERION-REFERENCED','NORM-REFERENCED','IPSATIVE'],w:"Criterion-referenced tests compare you with a set standard, not with other people."}}),
 balance:R('svStillnessChime',{q:"In one town most incomes are modest and a few are millions. Which center best describes a typical family?",
  pieces:[{t:'MEDIAN',ok:1},{t:'MEAN',why:"The millionaires drag it up."},{t:'MODE',why:"Possible, but unstable. The median is the standard for skewed data."},{t:'RANGE',why:"That's spread, not center."}],
  w:"With skewed data, the median resists outliers. The mean gets pulled toward the tail.",
  redObject:"A scale balanced on a pin. Nothing moved for ten seconds, and it remembered.",
  memoryGate:{q:"I'm the most frequent guest, the only center that works for eye color. Who am I?",o:['THE MODE','THE MEDIAN','THE MEAN'],w:"The mode is the most common value, and the only center for nominal data."}}),
 sorting:R('svInkPebbles',{q:"Celsius: 20° is not twice as hot as 10°. Which scale of measurement is it?",
  pieces:[{t:'INTERVAL',ok:1},{t:'RATIO',why:"Ratio needs a true zero, and 0°C isn't 'no heat'."},{t:'ORDINAL',why:"The degrees are equal distances apart, so it's more than order."},{t:'NOMINAL',why:"These numbers have order and distance."}],
  w:"Interval: equal distances, no true zero. Ratio scales (Kelvin, weight) have a true zero, so 'twice as much' makes sense.",
  redObject:"A pebble that glows as it sinks. Drop it in, and the bottom steps are numbered from zero.",
  memoryGate:{q:"Names only, no order: jersey numbers, diagnoses, eye color. Which scale am I?",o:['NOMINAL','ORDINAL','INTERVAL'],w:"Nominal scales label categories without order."}}),
 /* ---------- Chapter 2: The Calibration Floor ---------- */
 relbay:R('svConveyorRhythm',{q:"One test, given once, split into odd and even items, and the halves correlated. Which formula corrects for the short halves?",
  pieces:[{t:'SPEARMAN-BROWN',ok:1},{t:'KUDER-RICHARDSON 20',why:"That's internal consistency for right/wrong items, no splitting."},{t:"CRONBACH'S ALPHA",why:"That averages all possible splits. It isn't a correction."},{t:'PEARSON r ALONE',why:"That underestimates. Each half is only half a test."}],
  w:"Split-half underestimates reliability because each half is short. Spearman-Brown estimates the full-length reliability.",
  redObject:"A vial snapped cleanly in half. One side says ODD, the other EVEN. The liquid is the same color in both.",
  memoryGate:{q:"Same test, two weeks apart; the same people return to the same chairs. Which reliability is this?",o:['TEST-RETEST','ALTERNATE FORMS','INTERRATER'],w:"Test-retest: one test, given twice, correlated."}}),
 length:R('svDualPendulum',{q:"A test's reliability is .60. Which change will most likely raise it?",
  pieces:[{t:'ADD MORE GOOD ITEMS',ok:1},{t:'TEST A MORE ALIKE GROUP',why:"Less variability lowers reliability."},{t:'MAKE EVERY ITEM HARDER',why:"Too hard squeezes scores together and lowers reliability."},{t:'SHORTEN THE TIME LIMIT',why:"Rushing adds error, unless speed is the point."}],
  w:"Longer tests (more good items) and more varied groups raise reliability.",
  redObject:"Two clocks wired together, both stopped at 4:17. One is a second behind. It will always be a second behind.",
  memoryGate:{q:"Narrow the group until they're all alike, and watch my number fall. What's falling?",o:['RELIABILITY','THE MEAN','THE SAMPLE SIZE'],w:"Restricted range lowers reliability coefficients."}}),
 vault:R('svSugarLadder',{q:"A depression scale looks obviously about depression to clients, but it doesn't predict later diagnosis. What does it have?",
  pieces:[{t:'ONLY FACE VALIDITY',ok:1},{t:'PREDICTIVE VALIDITY',why:"That's exactly what it lacks."},{t:'CONSTRUCT VALIDITY',why:"That takes evidence, not looks."},{t:'CONCURRENT VALIDITY',why:"That's agreement with a criterion measured at the same time."}],
  w:"Face validity is how a test looks to the people taking it. It isn't real validity evidence.",
  redObject:"A brass key so shiny you can see yourself in it. It doesn't open anything.",
  memoryGate:{q:"Two tests at the same moment, and they agree; one is the old, trusted criterion. Which validity?",o:['CONCURRENT','PREDICTIVE','CONTENT'],w:"Concurrent validity: the test agrees with a criterion measured at the same time."}}),
 screen:R('svPulseForecast',{q:"A depression screener catches 95% of people who have it, but also flags many who don't. What's high and what's low?",
  pieces:[{t:'HIGH SENSITIVITY, LOW SPECIFICITY',ok:1},{t:'HIGH SPECIFICITY, LOW SENSITIVITY',why:"Backward."},{t:'BOTH HIGH',why:"Lots of false alarms means specificity isn't high."},{t:'BOTH LOW',why:"Catching 95% is high sensitivity."}],
  w:"Sensitivity catches true cases. Specificity clears people who don't have it. Screeners trade some specificity for sensitivity.",
  redObject:"A heart monitor strip. Flat for three seconds, then a jump. Someone circled the three seconds.",
  memoryGate:{q:"I clear the healthy and rarely cry wolf. Which am I?",o:['SPECIFICITY','SENSITIVITY','BASE RATE'],w:"Specificity: correctly ruling out people without the condition."}}),
 fair:R('svHeightCutout',{q:"A test predicts college grades well for one group but underpredicts them for another. What is this?",
  pieces:[{t:'PREDICTIVE BIAS',ok:1},{t:'ITEM BIAS ONLY',why:"Item bias lives in single items. This is about prediction."},{t:'LOW RELIABILITY',why:"A reliable test can still predict unequally."},{t:'ADVERSE IMPACT ONLY',why:"That's different pass rates, not different prediction."}],
  w:"When a test predicts differently across groups, the same score means different things. That's predictive (differential) bias.",
  redObject:"A cardboard cutout of a person, exactly your height. The security beam never noticed it was empty.",
  memoryGate:{q:"Same score, two groups, two different futures. What has crept into the test?",o:['BIAS','RELIABILITY','STANDARDIZATION'],w:"Test bias: scores carry different meaning for different groups."}}),
 /* ---------- Chapter 3: The Specimen Archive ---------- */
 helmet:R('svCeilingStop',{q:"A client's WAIS-IV Full Scale IQ is 130. About what percent of people score lower?",
  pieces:[{t:'98%',ok:1},{t:'84%',why:"That's one SD above the mean, an IQ of 115."},{t:'95%',why:"Close, but two SDs above the mean is about the 98th percentile."},{t:'99.9%',why:"That's three SDs up, an IQ of 145."}],
  w:"Wechsler scales: mean 100, SD 15. 130 is two SDs up, about the 98th percentile.",
  redObject:"A paper crown with 130 printed inside the band. It fits only two people in a hundred.",
  memoryGate:{q:"Fifteen steps each way from a floor of a hundred. Whose staircase is this?",o:['WECHSLER IQ','T-SCORES','STANINES'],w:"Wechsler IQ: mean 100, SD 15. T-scores are 50 and 10; stanines are 5 and 2."}}),
 inkblot:R('svSugarLadder',{q:"Why are the Rorschach and TAT seen as weaker psychometrically than the MMPI?",
  pieces:[{t:'SUBJECTIVE SCORING, LOWER RELIABILITY',ok:1},{t:'THEY USE TRUE/FALSE ITEMS',why:"That's the MMPI."},{t:'THEY HAVE NO NORMS',why:"The Rorschach has norms. The trouble is reliability and interpretation."},{t:"THEY CAN'T BE USED WITH ADULTS",why:"Both are used with adults."}],
  w:"Projective tests interpret answers to ambiguous pictures, so scorer reliability and validity are harder to establish.",
  redObject:"A folded card. Inside, a red blot. It looks like whatever you're afraid of.",
  memoryGate:{q:"Show me a picture with no plot, and I'll tell you a story about your needs. Which test am I?",o:['TAT','RORSCHACH','MMPI-2'],w:"The Thematic Apperception Test: stories about ambiguous pictures reveal needs and conflicts."}}),
 truefalse:R('svDualPendulum',{q:"An MMPI-2 profile shows a very high F scale. What's the counselor's first concern?",
  pieces:[{t:'OVERREPORTING OR RANDOM ANSWERING',ok:1},{t:'FAKING GOOD',why:"That's the L and K scales."},{t:'DEFENSIVENESS',why:"That's K."},{t:'NONE: F IS A CLINICAL SCALE',why:"F is a validity scale."}],
  w:"F (infrequency) flags rare answers: severe distress, exaggeration, or random responding. Check validity before reading the clinical scales.",
  redObject:"A stack of answer sheets. Every line says TRUE, all 567 of them. The handwriting is yours.",
  memoryGate:{q:"Five hundred sixty-seven true-or-false doors, and behind them ten clinical rooms. Which test?",o:['MMPI-2','MBTI','16PF'],w:"The MMPI-2: 567 true/false items, validity scales and 10 clinical scales."}}),
 mindwin:R('svBoothGlare',{q:"Choose the three that belong in a mental status exam.",
  pieces:[{t:'APPEARANCE',ok:1},{t:'ORIENTATION',ok:1},{t:'THOUGHT CONTENT',ok:1},{t:'FAMILY HISTORY',why:"That's the intake history, not the MSE."},{t:'IQ SCORE',why:"That's a test result, not the MSE."}],
  w:"The MSE is a snapshot of right now: appearance, behavior, mood and affect, speech, thought process and content, perception, cognition, insight and judgment.",
  redObject:"A small frosted window. Breathe on it and three words appear: oriented times three.",
  memoryGate:{q:"Mood is the weather she reports. What you see on her face is the...?",o:['AFFECT','INSIGHT','JUDGMENT'],w:"Mood is reported; affect is observed."}}),
 dsm:R('svHeightCutout',{q:"Which change came with DSM-5?",
  pieces:[{t:'THE FIVE AXES WERE REMOVED',ok:1},{t:'GAF SCORES WERE ADDED',why:"GAF was dropped."},{t:"ASPERGER'S STAYED SEPARATE",why:"It folded into autism spectrum disorder."},{t:'MORE AXES WERE ADDED',why:"The axes went away."}],
  w:"DSM-5 (2013) dropped the five-axis system and the GAF, and merged Asperger's into autism spectrum disorder.",
  redObject:"A manual with five tabs torn out. Someone kept the tabs.",
  memoryGate:{q:"Five floors once stacked a diagnosis; now there's one open room. Which edition took the floors away?",o:['DSM-5','DSM-IV-TR','ICD-10'],w:"DSM-5 removed the multiaxial system."}}),
 net:R('svPulseForecast',{q:"A client has suicidal thoughts, a plan, and the means at home. What comes first?",
  pieces:[{t:'SAFETY PLAN AND LIMIT ACCESS TO MEANS',ok:1},{t:'EXPLORE CHILDHOOD ROOTS',why:"Safety comes before insight."},{t:'A NO-SUICIDE CONTRACT ALONE',why:"Contracts alone don't protect anyone."},{t:'WAIT FOR NEXT SESSION',why:"A plan plus means calls for action now."}],
  w:"Thoughts, a plan, means and intent raise risk. Act now: safety plan, limit access to means, consult, and consider a higher level of care.",
  redObject:"A folded safety net with a red cord. One knot has been tied and retied many times.",
  memoryGate:{q:"Thoughts, a plan, and means within reach. Which word must rise first in your notes?",o:['RISK','RAPPORT','RESISTANCE'],w:"Risk assessment comes first when ideation, plan and means appear together."}}),
 /* ---------- Chapter 4: The Trial Floors ---------- */
 sampling:R('svStrataLift',{q:"Load the steps of stratified random sampling in order.",
  pieces:[{t:'DEFINE THE POPULATION',n:0},{t:'DIVIDE IT INTO STRATA',n:1},{t:'SAMPLE RANDOMLY IN EACH',n:2},{t:'COMBINE THE SUBSAMPLES',n:3}],
  n:"Population first, then the layers, then chance.",
  w:"Stratified random sampling makes sure each subgroup is represented, then uses chance inside each one.",
  redObject:"Four tiny weights, one on each colored deck. The top deck finally stopped sinking.",
  memoryGate:{q:"Choose whole schools, not single students. Which sampling is this?",o:['CLUSTER','STRATIFIED','CONVENIENCE'],w:"Cluster sampling selects whole groups at random."}}),
 wheel:R('svStillnessChime',{q:"A researcher flips a coin to decide who gets the treatment. What does this protect most?",
  pieces:[{t:'INTERNAL VALIDITY',ok:1},{t:'EXTERNAL VALIDITY',why:"That's helped by random selection from the population."},{t:'RELIABILITY',why:"Assignment isn't about measurement consistency."},{t:'FACE VALIDITY',why:"Unrelated."}],
  w:"Random assignment balances the groups, so differences come from the treatment. It protects internal validity.",
  redObject:"A roulette wheel with every slot painted the same color. It never plays favorites.",
  memoryGate:{q:"Chance picks who enters the study, and that guards its reach to the world. Which validity?",o:['EXTERNAL','INTERNAL','CONSTRUCT'],w:"Random selection supports external validity; random assignment supports internal."}}),
 watched:R('svGazeFreeze',{q:"Workers become more productive just because researchers are watching. Which effect is this?",
  pieces:[{t:'HAWTHORNE EFFECT',ok:1},{t:'JOHN HENRY EFFECT',why:"That's the control group trying harder to compete."},{t:'PLACEBO EFFECT',why:"That's improvement from believing you got the treatment."},{t:'PYGMALION EFFECT',why:"That's the researcher's expectations shaping results."}],
  w:"Hawthorne effect: being observed changes behavior, so results may not hold when no one's watching.",
  redObject:"A security camera the size of a thimble, still warm. The red light is on, and it's pointed at where you're standing.",
  memoryGate:{q:"They behave for the lens, so the lab learns nothing true about the world. Which validity is lost?",o:['EXTERNAL','INTERNAL','FACE'],w:"Reactive effects like Hawthorne limit how far results generalize."}}),
 jfile:R('svErrorBandWalk',{q:"A study measures one group before and after a program, with no comparison group. What design is this?",
  pieces:[{t:'ONE-GROUP PRETEST-POSTTEST',ok:1},{t:'TRUE EXPERIMENT',why:"No random assignment, no control group."},{t:'SOLOMON FOUR-GROUP',why:"That uses four groups to test pretest effects."},{t:'QUASI-EXPERIMENT WITH CONTROL',why:"There's no comparison group here."}],
  w:"One group, before and after, no control: a pre-experimental design. It's the weakest for internal validity.",
  redObject:"A folder labeled EXPERIMENT. Inside, a single group photo, and no one to compare it to.",
  memoryGate:{q:"Groups that already exist, no random assignment, but still a comparison. Which design?",o:['QUASI-EXPERIMENTAL','TRUE EXPERIMENTAL','CASE STUDY'],w:"Quasi-experiments compare intact groups without random assignment."}}),
 /* ---------- Chapter 5: The Mean Engine ---------- */
 sea:R('svConveyorRhythm',{q:"Can a 40-person sample's results apply to all college students? Which statistics answer that?",
  pieces:[{t:'INFERENTIAL',ok:1},{t:'DESCRIPTIVE',why:"Those only summarize the 40 people she has."},{t:'PARAMETRIC ONLY',why:"Parametric tests are one kind of inferential, not the category."},{t:'CORRELATIONAL',why:"That's a design, not a branch of statistics."}],
  w:"Inferential statistics generalize from a sample to a population. Descriptive statistics only describe the data in hand.",
  redObject:"A single drop of seawater in a stoppered vial, labeled THE OCEAN.",
  memoryGate:{q:"Mean, median and mode tell you who's in the room, not who's outside it. What are they?",o:['DESCRIPTIVE STATISTICS','INFERENTIAL STATISTICS','NONPARAMETRIC TESTS'],w:"Descriptive statistics summarize the data you have."}}),
 corr:R('svJitterFunnel',{q:"Height and shoe size correlate at r = .70. How much of the variance in shoe size does height explain?",
  pieces:[{t:'49%',ok:1},{t:'70%',why:"r isn't variance explained. Square it."},{t:'51%',why:"That's what height doesn't explain."},{t:'35%',why:"Halving r isn't the rule. Square it."}],
  w:"The coefficient of determination is r². .70² = .49, so 49% of the variance is shared.",
  redObject:"Two red threads knotted together. Pull one and the other moves. Neither one is pulling the other.",
  memoryGate:{q:"Ice cream sales rise, and so do drownings. Who's to blame, besides the sun?",o:["NO ONE: CORRELATION ISN'T CAUSATION",'ICE CREAM CAUSES DROWNING','A NEGATIVE CORRELATION'],w:"A third variable (summer heat) drives both."}}),
 court:R('svInkPebbles',{q:"A researcher finds p = .03 with alpha set at .05. What does she conclude?",
  pieces:[{t:'REJECT THE NULL',ok:1},{t:'ACCEPT THE NULL',why:"p is below alpha."},{t:'THE HYPOTHESIS IS PROVEN',why:"Statistics support; they never prove."},{t:'3% CHANCE THE NULL IS TRUE',why:"A common myth. p is the chance of data this extreme if the null were true."}],
  w:"p below alpha: reject the null. The result is statistically significant.",
  redObject:"A gavel with its head painted red. Stamped underneath: .05.",
  memoryGate:{q:"You convicted the innocent null; the alarm was false. Which error?",o:['TYPE I','TYPE II','SAMPLING ERROR'],w:"Type I: rejecting a true null hypothesis."}}),
 power:R('svErrorBandWalk',{q:"Which change increases statistical power?",
  pieces:[{t:'A LARGER SAMPLE',ok:1},{t:'A STRICTER ALPHA (.01)',why:"A stricter alpha lowers power."},{t:'MORE ERROR VARIANCE',why:"Noise lowers power."},{t:'A SMALLER EFFECT',why:"Small effects are harder to detect."}],
  w:"Power (1 − β) is the chance of finding a real effect. Bigger samples, bigger effects, a larger alpha and less error raise it.",
  redObject:"A dimmer switch made of mist. Turn it up, and the catwalk under you turns solid.",
  memoryGate:{q:"A real effect was there, and you missed it; the guilty walked free. Which error?",o:['TYPE II','TYPE I','REGRESSION'],w:"Type II: failing to reject a false null hypothesis."}}),
 core:R('svElasticRebound',{q:"Students who scored lowest on a pretest improve on the posttest with no treatment at all. Most likely why?",
  pieces:[{t:'REGRESSION TOWARD THE MEAN',ok:1},{t:'MATURATION',why:"Possible over long spans, but extreme scorers drifting back is the classic answer."},{t:'TESTING EFFECT',why:"Practice would help everyone, not just the lowest."},{t:'HISTORY',why:"That's an outside event during the study."}],
  w:"Extreme scores tend to move toward the average on retest. Statistical regression is a threat to internal validity.",
  redObject:"A rubber ball that only bounces halfway back, every time. It's always heading for the middle.",
  memoryGate:{q:"Predict one score from another along the line that fits them best. What's that called?",o:['REGRESSION','FACTOR ANALYSIS','ANOVA'],w:"Regression predicts a criterion from a predictor."}}),
 /* ---------- Chapter 6: The Tail ---------- */
 listen:R('svGazeFreeze',{q:"A researcher lives in a community for a year, observing daily life to describe its culture. Which tradition is this?",
  pieces:[{t:'ETHNOGRAPHY',ok:1},{t:'PHENOMENOLOGY',why:"That's the essence of a lived experience, usually through interviews."},{t:'GROUNDED THEORY',why:"That builds a theory from the data."},{t:'CASE STUDY',why:"That's an in-depth look at one bounded case."}],
  w:"Ethnography describes a culture from the inside, through long immersion and participant observation.",
  redObject:"A field notebook, every page filled. The last entry describes you walking in, just now.",
  memoryGate:{q:"I rise from the ground up: the data first, the theory last. What am I?",o:['GROUNDED THEORY','PHENOMENOLOGY','ETHNOGRAPHY'],w:"Grounded theory builds theory from the data."}}),
 bridge:R('svBoothGlare',{q:"Choose the three ways to strengthen trustworthiness in qualitative research.",
  pieces:[{t:'MEMBER CHECKING',ok:1},{t:'TRIANGULATION',ok:1},{t:'AUDIT TRAIL',ok:1},{t:'RANDOM ASSIGNMENT',why:"That's experimental, not qualitative."},{t:'A SMALLER P VALUE',why:"That's not a qualitative idea."}],
  w:"Trustworthiness (credibility, transferability, dependability, confirmability) comes from member checks, triangulation, thick description, audit trails and peer debriefing.",
  redObject:"A glass bridge with three observers' fingerprints on the rail. They all touched the same spot.",
  memoryGate:{q:"Return the transcript to the speaker and ask, 'Is this you?' What's that called?",o:['MEMBER CHECKING','BRACKETING','CODING'],w:"Member checking lets participants confirm the findings."}}),
 streams:R('svStrataLift',{q:"Load an explanatory sequential mixed-methods study in order.",
  pieces:[{t:'COLLECT THE NUMBERS',n:0},{t:'ANALYZE THE NUMBERS',n:1},{t:'INTERVIEW TO EXPLAIN THEM',n:2},{t:'INTERPRET BOTH TOGETHER',n:3}],
  n:"Explanatory means the numbers come first.",
  w:"Explanatory sequential: numbers first, then interviews to explain them. Exploratory sequential reverses the order.",
  redObject:"Two streams, one red, one clear, poured into the same jar. They don't mix. They layer.",
  memoryGate:{q:"Interviews first, then a survey built from what you heard. Which design?",o:['EXPLORATORY SEQUENTIAL','EXPLANATORY SEQUENTIAL','CONVERGENT PARALLEL'],w:"Exploratory sequential: qualitative first, then quantitative."}})
});
})();

;

/* ===== sv_wing2.js ===== */
/* OUTLIER · Second viewing · Wing 2: The Dollhouse (25 replay rooms, 14 mechanics).
   Rooms with her mirror riddles keep them (no redObject here). nanny + toytrain stay as run-1 story rooms. */
(function(){
const M={
 svBlindTrustFloor:{behavior:'timeRewind',      color:'#e0a85c',params:{window:105},tip:"The floor is mist. Start the music box and one warm plank at a time rises under it. Step onto the right one while it holds."},
 svWindUpKey:      {behavior:'cadenceKnock',    color:'#ff8fab',params:{beat:70},tip:"Wind the doll's key in time with its wobble: three turns, each on the beat. Don't hold its hand."},
 svStrideTiles:    {behavior:'conveyorSync',    color:'#ffd166',params:{speed:1.9},tip:"Painted tiles slide past under the stamp, and hesitating cracks them. Throw the lever as the right tile passes."},
 svArchBlocks:     {behavior:'beamMix',         color:'#d9a066',tip:"Wooden blocks, scattered. Build the arch in order, first block to last, then throw the switch."},
 svMaskStrip:      {behavior:'shadowTrace',     color:'#b28bff',tip:"Borrowed masks hang in the mirrors. Stand still until your own shadow fills the right one."},
 svDualStepPlank:  {behavior:'tetherPull',      color:'#9be7ff',params:{need:260},tip:"A shadow-figure holds the far end of each rope. Take one and walk back with it, steady, until the plank locks."},
 svCanopyTree:     {behavior:'weightDrop',      color:'#7fcfa0',tip:"Acorns wait on the attic ledge. Climb up and drop the right one onto the soil below. The next one up will need the tree."},
 svSkylightShards: {behavior:'beamMix',         color:'#ff6b6b',tip:"Colored glass from the rooms behind you. Fit the right shards into the skylight, cracks showing, then throw the switch."},
 svClothHearth:    {behavior:'gazeStealth',     color:'#f4c7a1',params:{speed:.010},tip:"The wire mother watches from the ceiling. Freeze in her light. Go to the warm answer when she looks away."},
 svTurntableAngle: {behavior:'mirrorStep',      color:'#8fd3ff',tip:"The answer sits behind the turntable, on the far side of the glass. Only your reflection can see around it."},
 svFadingChalk:    {behavior:'springLaunch',    color:'#e8e2d0',params:{height:290},tip:"Chalk ledges glow overhead and dim with every jump. Use a spring and touch the right one before it fades."},
 svBellHabituation:{behavior:'gravityInvert',   color:'#c8f07a',params:{period:240},tip:"A gust turns the room over on a beat. Stop flinching. Be under the right answer when it turns."},
 svLaggingLeg:     {behavior:'cadenceKnock',    color:'#a0a0ff',params:{beat:76},tip:"Your shadow-leg lands a beat late. Knock three times, each on the pulse, so it lands with you."},
 svClayArch:       {behavior:'temperatureShift',color:'#ffb26b',params:{melt:160},tip:"The answers are sealed in rigid glass. Carry the kiln lamp to one and hold still until it softens."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- The Nursery ---------- */
 nursery:R('svClayArch',{q:"A baby who sucks every toy finds a squeaky duck has to be squeezed, not sucked. What did she just do?",
  pieces:[{t:'ACCOMMODATION',ok:1},{t:'ASSIMILATION',why:"That's fitting the new thing into the old scheme: sucking it anyway."},{t:'EQUILIBRATION',why:"That's the overall balancing process, not this step."},{t:'OBJECT PERMANENCE',why:"That's knowing hidden things still exist."}],
  w:"Accommodation changes the scheme to fit the world. Assimilation fits the world into the scheme.",
  memoryGate:{q:"The blanket hides the toy, and she lifts it anyway; out of sight is not gone. What has she learned?",o:['OBJECT PERMANENCE','CONSERVATION','CENTRATION'],w:"Object permanence develops in the sensorimotor stage."}}),
 firstfloors:R('svBlindTrustFloor',{q:"A toddler insists on dressing herself and melts down when helped. Which Erikson stage is she in?",
  pieces:[{t:'AUTONOMY VS. SHAME AND DOUBT',ok:1},{t:'TRUST VS. MISTRUST',why:"That's infancy: are my needs met?"},{t:'INITIATIVE VS. GUILT',why:"That's preschool: planning and starting things."},{t:'INDUSTRY VS. INFERIORITY',why:"That's school age."}],
  w:"About ages 1 to 3: autonomy vs. shame and doubt. Letting her try builds will.",
  redObject:"A baby spoon, warm, as if someone just fed you with it. You don't remember who.",
  memoryGate:{q:"Feed me when I cry, hold me when I'm cold, and I'll learn the world is safe. Which virtue grows?",o:['HOPE','WILL','PURPOSE'],w:"Trust vs. mistrust builds hope."}}),
 fit:R('svBellHabituation',{q:"A slow-to-warm-up child with a calm, patient parent tends to do well. Which idea explains it?",
  pieces:[{t:'GOODNESS OF FIT',ok:1},{t:'SECURE BASE',why:"That's Bowlby, about attachment."},{t:'DIFFICULT TEMPERAMENT',why:"That's a temperament type, not a match."},{t:'IMPRINTING',why:"That's Lorenz's geese."}],
  w:"Thomas and Chess: outcomes depend on how well a child's temperament fits the environment.",
  memoryGate:{q:"Easy, difficult, slow to warm up. Who sorted the babies this way?",o:['THOMAS AND CHESS','AINSWORTH','BOWLBY'],w:"Thomas and Chess, the New York Longitudinal Study."}}),
 strange:R('svDualStepPlank',{q:"In the Strange Situation, a toddler barely reacts when Mom leaves and ignores her when she returns. Which style?",
  pieces:[{t:'INSECURE-AVOIDANT',ok:1},{t:'INSECURE-RESISTANT',why:"That child is very upset and hard to soothe on reunion."},{t:'DISORGANIZED',why:"That shows confused, contradictory behavior."},{t:'SECURE',why:"A secure child is comforted when the parent returns."}],
  w:"Ainsworth: avoidant infants show little distress and avoid the parent on reunion.",
  memoryGate:{q:"Upset when she leaves, soothed when she returns, then back to play. Which style?",o:['SECURE','AVOIDANT','RESISTANT'],w:"Secure attachment: the parent is a safe base."}}),
 mountains:R('svTurntableAngle',{q:"A 4-year-old says the moon follows her and her teddy bear feels sad. Which two features of her thinking?",
  pieces:[{t:'EGOCENTRISM AND ANIMISM',ok:1},{t:'CONSERVATION AND SERIATION',why:"Those arrive in concrete operations."},{t:'OBJECT PERMANENCE AND IMITATION',why:"Those develop in infancy."},{t:'ABSTRACT, HYPOTHETICAL THOUGHT',why:"That's formal operations."}],
  w:"Preoperational thought (about 2 to 7): egocentrism, animism, centration, magical thinking.",
  memoryGate:{q:"Three paper mountains, and the child can only describe her own view. What is that called?",o:['EGOCENTRISM','ANIMISM','CENTRATION'],w:"Piaget's three-mountain task shows egocentrism."}}),
 pour:R('svStrideTiles',{q:"Which conservation task do children usually master last?",
  pieces:[{t:'VOLUME',ok:1},{t:'NUMBER',why:"Usually first, around 6 or 7."},{t:'LIQUID',why:"Around 7."},{t:'MASS',why:"Around 7 or 8."}],
  w:"Conservation arrives in sequence (horizontal décalage): number and liquid first, weight later, volume last.",
  memoryGate:{q:"Same water, taller glass, and she swears there's more. What can't she do yet?",o:['CONSERVE','ASSIMILATE','SERIATE'],w:"Conservation: amounts stay the same when shape changes."}}),
 scaffold:R('svFadingChalk',{q:"A tutor helps a lot at first and pulls back as the child improves. What is this, and where does it work?",
  pieces:[{t:'SCAFFOLDING, INSIDE THE ZPD',ok:1},{t:'SCAFFOLDING, AT MASTERED LEVEL',why:"Help aims past what she can already do alone."},{t:'ASSIMILATION, INSIDE THE ZPD',why:"Assimilation is Piaget's word."},{t:'SHAPING, BEYOND THE ZPD',why:"Beyond the ZPD, even help doesn't work yet."}],
  w:"Vygotsky's ZPD is what a child can do with help but not alone. Scaffolding is help that fades as skill grows.",
  memoryGate:{q:"She talks herself through the puzzle, out loud, alone. What does Vygotsky call it?",o:['PRIVATE SPEECH','EGOCENTRIC THOUGHT','SCAFFOLDING'],w:"Private speech guides thinking and later turns inward."}}),
 /* ---------- The Schoolhouse ---------- */
 bobo:R('svFadingChalk',{q:"Children who watched an adult hit the Bobo doll hit it too, with no reward. What does this show?",
  pieces:[{t:'OBSERVATIONAL LEARNING',ok:1},{t:'OPERANT CONDITIONING',why:"No reinforcement was needed."},{t:'CLASSICAL CONDITIONING',why:"No stimuli were paired."},{t:'HABITUATION',why:"That's a response fading."}],
  w:"Bandura: we learn by watching models, through attention, retention, reproduction and motivation.",
  memoryGate:{q:"Take away the screech, and she comes back more often. What is that?",o:['NEGATIVE REINFORCEMENT','PUNISHMENT','EXTINCTION'],w:"Removing something unpleasant increases a behavior."}}),
 seriation:R('svStrideTiles',{q:"A child lines up sticks from shortest to longest and knows A > C if A > B > C. Which stage?",
  pieces:[{t:'CONCRETE OPERATIONAL',ok:1},{t:'PREOPERATIONAL',why:"Seriation and transitivity come later."},{t:'FORMAL OPERATIONAL',why:"That adds abstract, hypothetical thinking."},{t:'SENSORIMOTOR',why:"That's infancy."}],
  w:"Concrete operations (about 7 to 11): seriation, transitivity, conservation and classification, with real objects.",
  memoryGate:{q:"I sort by size and see the logic in the line, but only with things I can touch. Which stage?",o:['CONCRETE OPERATIONAL','FORMAL OPERATIONAL','PREOPERATIONAL'],w:"Concrete operations need concrete objects."}}),
 parenting:R('svWindUpKey',{q:"Parents set clear rules, explain them, and stay warm. Which style, and what's the usual outcome?",
  pieces:[{t:'AUTHORITATIVE: COMPETENT KIDS',ok:1},{t:'AUTHORITARIAN: COMPETENT KIDS',why:"Strict without warmth tends toward anxious or withdrawn kids."},{t:'PERMISSIVE: COMPETENT KIDS',why:"Warm with few rules; kids may struggle with self-control."},{t:'UNINVOLVED: INDEPENDENT KIDS',why:"Uninvolved parenting has the poorest outcomes."}],
  w:"Baumrind: authoritative parenting (high warmth, high expectations) is linked to the best outcomes.",
  redObject:"A rulebook with a soft cover. Every rule has a reason written beside it in pencil.",
  memoryGate:{q:"'Because I said so,' with no warmth behind it. Which style?",o:['AUTHORITARIAN','AUTHORITATIVE','PERMISSIVE'],w:"Authoritarian: high control, low warmth."}}),
 moral:R('svSkylightShards',{q:"Fit the three shards that sound postconventional.",
  pieces:[{t:'LAWS SHOULD CHANGE IF THEY HARM',ok:1},{t:'LIFE MATTERS MORE THAN PROPERTY',ok:1},{t:'I FOLLOW MY OWN ETHICS',ok:1},{t:"I DON'T WANT TO GET CAUGHT",why:"That's preconventional: avoiding punishment."},{t:'GOOD PEOPLE OBEY THE LAW',why:"That's conventional: law and order."}],
  w:"Postconventional (stages 5 and 6): social contracts and universal principles, even above the law.",
  memoryGate:{q:"She said he heard justice and missed the voice of care. Who said it?",o:['GILLIGAN','PIAGET','ERIKSON'],w:"Carol Gilligan's ethic of care."}}),
 pendulum:R('svArchBlocks',{q:"Build Piaget's stages in order.",
  pieces:[{t:'SENSORIMOTOR',n:0},{t:'PREOPERATIONAL',n:1},{t:'CONCRETE OPERATIONAL',n:2},{t:'FORMAL OPERATIONAL',n:3}],
  n:"Start in the crib.",
  w:"Sensorimotor (0–2), preoperational (2–7), concrete operational (7–11), formal operational (11 and up).",
  memoryGate:{q:"Change one thing at a time to find what speeds the swing. Which stage can do that?",o:['FORMAL OPERATIONAL','CONCRETE OPERATIONAL','PREOPERATIONAL'],w:"Piaget's pendulum task needs hypothetical reasoning."}}),
 audience:R('svBlindTrustFloor',{q:"A teen skips school because 'everyone will notice' a tiny pimple. Which part of adolescent egocentrism?",
  pieces:[{t:'IMAGINARY AUDIENCE',ok:1},{t:'PERSONAL FABLE',why:"That's feeling unique and invincible."},{t:'IDENTITY FORECLOSURE',why:"That's Marcia: commitment without exploring."},{t:'PREOPERATIONAL EGOCENTRISM',why:"That's a young child who can't take another view."}],
  w:"Elkind: the imaginary audience is the feeling that everyone is watching you.",
  redObject:"A spotlight the size of a lipstick tube, aimed at nothing. It still makes you feel watched.",
  memoryGate:{q:"Nothing can hurt me, and no one has ever felt what I feel. Which story am I telling?",o:['PERSONAL FABLE','IMAGINARY AUDIENCE','PRIVATE SPEECH'],w:"The personal fable: feeling unique and invulnerable."}}),
 wigs:R('svMaskStrip',{q:"She never questioned anything and became a nurse because her mother is one. Which identity status?",
  pieces:[{t:'FORECLOSURE',ok:1},{t:'ACHIEVEMENT',why:"Achievement needs exploration first."},{t:'MORATORIUM',why:"That's exploring without committing yet."},{t:'DIFFUSION',why:"That's no exploring and no commitment."}],
  w:"Marcia: foreclosure is commitment without exploration, often borrowed from parents.",
  redObject:"A wig on a stand, styled exactly like your mother's. The tag inside has your name.",
  memoryGate:{q:"Searching, trying on, not yet choosing. Which status?",o:['MORATORIUM','FORECLOSURE','DIFFUSION'],w:"Moratorium: active exploration, no commitment yet."}}),
 /* ---------- The Upper Floors ---------- */
 nest:R('svBellHabituation',{q:"A mother's boss cuts her hours, and the stress reaches her child at home. Which system is the boss in?",
  pieces:[{t:'EXOSYSTEM',ok:1},{t:'MICROSYSTEM',why:"The boss isn't part of the child's own daily world."},{t:'MESOSYSTEM',why:"That's links between the child's own settings."},{t:'MACROSYSTEM',why:"That's culture, laws and values."}],
  w:"Exosystem: settings the child never enters that still affect her.",
  memoryGate:{q:"Not a place but a moment: the year, the war, the pandemic. Which system?",o:['CHRONOSYSTEM','MACROSYSTEM','EXOSYSTEM'],w:"The chronosystem is time and life transitions."}}),
 pairs:R('svDualStepPlank',{q:"At 28 she has many friends but avoids closeness, afraid of losing herself. Which crisis is unresolved?",
  pieces:[{t:'INTIMACY VS. ISOLATION',ok:1},{t:'IDENTITY VS. ROLE CONFUSION',why:"Identity comes first, but this is the closeness crisis."},{t:'GENERATIVITY VS. STAGNATION',why:"That's midlife: giving to the next generation."},{t:'TRUST VS. MISTRUST',why:"That's infancy."}],
  w:"Young adulthood: intimacy vs. isolation. Its virtue is love.",
  redObject:"Two teacups, one chipped, set side by side so long they've left a single ring on the table.",
  memoryGate:{q:"Say yes to closeness without losing yourself, and this virtue grows. Which?",o:['LOVE','CARE','FIDELITY'],w:"Intimacy vs. isolation builds love."}}),
 garden:R('svCanopyTree',{q:"At 50 he feels empty, then starts mentoring young coworkers and volunteering. Which crisis is he working through?",
  pieces:[{t:'GENERATIVITY VS. STAGNATION',ok:1},{t:'INTEGRITY VS. DESPAIR',why:"That's late life, looking back."},{t:'INTIMACY VS. ISOLATION',why:"That's young adulthood."},{t:'IDENTITY VS. ROLE CONFUSION',why:"That's adolescence."}],
  w:"Midlife: generativity vs. stagnation. Its virtue is care.",
  redObject:"An acorn in a velvet box, labeled FOR WHOEVER COMES NEXT.",
  memoryGate:{q:"Plant trees whose shade you'll never sit in. Which virtue?",o:['CARE','WISDOM','LOVE'],w:"Generativity builds care."}}),
 library:R('svLaggingLeg',{q:"Which kind of intelligence tends to hold steady or grow in older adults?",
  pieces:[{t:'CRYSTALLIZED',ok:1},{t:'FLUID',why:"Fluid reasoning tends to decline."},{t:'PROCESSING SPEED',why:"That slows with age."},{t:'WORKING MEMORY',why:"That tends to decline."}],
  w:"Horn and Cattell: crystallized knowledge holds or grows; fluid reasoning declines.",
  memoryGate:{q:"Quick new puzzles get harder with the years. Which intelligence fades?",o:['FLUID','CRYSTALLIZED','EMOTIONAL'],w:"Fluid intelligence declines with age."}}),
 tide:R('svClothHearth',{q:"Which statement about Kübler-Ross's stages fits counseling best?",
  pieces:[{t:'THEY ARE NOT A FIXED ORDER',ok:1},{t:'EVERYONE GOES THROUGH ALL FIVE IN ORDER',why:"Grief isn't linear."},{t:'ACCEPTANCE ALWAYS COMES LAST',why:"People cycle back."},{t:'SKIPPING ONE MEANS UNHEALTHY GRIEF',why:"There's no evidence for that."}],
  w:"Denial, anger, bargaining, depression and acceptance are common, but grief comes in waves, not a fixed sequence.",
  redObject:"A soft cloth scarf, still warm. Whoever wore it left in a hurry and isn't coming back for it.",
  memoryGate:{q:"Denial, anger, bargaining, depression, and then...?",o:['ACCEPTANCE','RESOLUTION','RECOVERY'],w:"Kübler-Ross's fifth stage is acceptance."}}),
 attic:R('svSkylightShards',{q:"Fit the three shards that show integrity in late adulthood.",
  pieces:[{t:'ACCEPTING LIFE AS IT WAS',ok:1},{t:'FINDING MEANING IN THE PAST',ok:1},{t:'FACING DEATH WITH LESS FEAR',ok:1},{t:'WISHING FOR ANOTHER LIFE',why:"That's despair."},{t:'BITTER ABOUT TIME LEFT',why:"That's despair."}],
  w:"Integrity vs. despair: accepting your one life as it was. Its virtue is wisdom.",
  redObject:"A circle of colored glass, cracks and all. No one tried to hide them.",
  memoryGate:{q:"Seven stages before me; I'm the last chair by the window. What virtue do I leave you?",o:['WISDOM','CARE','HOPE'],w:"Integrity builds wisdom."}}),
 /* ---------- The Vanity ---------- */
 dollvanity:R('svMaskStrip',{q:"Which Erikson crisis belongs to adolescence, and which virtue does it build?",
  pieces:[{t:'IDENTITY VS. ROLE CONFUSION: FIDELITY',ok:1},{t:'IDENTITY VS. ROLE CONFUSION: LOVE',why:"Love comes from intimacy vs. isolation."},{t:'INTIMACY VS. ISOLATION: FIDELITY',why:"That's young adulthood."},{t:'INDUSTRY VS. INFERIORITY: COMPETENCE',why:"That's school age."}],
  w:"Adolescence: identity vs. role confusion. Resolving it builds fidelity.",
  memoryGate:{q:"Looking back from the last chair, at peace or in despair. Which stage?",o:['INTEGRITY VS. DESPAIR','GENERATIVITY VS. STAGNATION','INTIMACY VS. ISOLATION'],w:"Late adulthood: integrity vs. despair."}}),
 maslowstairs:R('svArchBlocks',{q:"Build Maslow's needs in order, from the bottom up.",
  pieces:[{t:'PHYSIOLOGICAL',n:0},{t:'SAFETY',n:1},{t:'LOVE AND BELONGING',n:2},{t:'ESTEEM',n:3},{t:'SELF-ACTUALIZATION',n:4}],
  n:"The body comes first.",
  w:"Maslow: lower needs come first (body, safety, belonging, esteem), then self-actualization.",
  redObject:"A staircase small enough to hold. The top step has never been touched.",
  memoryGate:{q:"Faith grows in stages, from imitation to the universal. Who mapped them?",o:['FOWLER','HAVIGHURST','KOHLBERG'],w:"James Fowler's stages of faith."}}),
 mahlerloop:R('svWindUpKey',{q:"A 20-month-old toddles away from Mom, then rushes back, clingy and anxious. Which Mahler subphase?",
  pieces:[{t:'RAPPROCHEMENT',ok:1},{t:'SYMBIOSIS',why:"That's earlier, about 2 to 5 months, fused with mother."},{t:'PRACTICING',why:"That's the earlier joyful exploring, before the clinging returns."},{t:'OBJECT CONSTANCY',why:"That's later: holding Mom in mind while apart."}],
  w:"Rapprochement (about 15 to 24 months): the child wants independence but needs closeness again.",
  memoryGate:{q:"Two lungs, one breath: the infant and mother feel like a single system. Which phase?",o:['SYMBIOSIS','RAPPROCHEMENT','PRACTICING'],w:"Symbiosis: about 2 to 5 months."}}),
 mindlab:R('svTurntableAngle',{q:"Anne moves Sally's marble while Sally is gone. A child says Sally will look where she left it. What has the child developed?",
  pieces:[{t:'THEORY OF MIND',ok:1},{t:'OBJECT PERMANENCE',why:"That's knowing objects still exist."},{t:'GENDER CONSTANCY',why:"That's knowing gender stays the same."},{t:'CONSERVATION',why:"That's about amounts staying the same."}],
  w:"Passing a false-belief task (usually around age 4) shows theory of mind.",
  redObject:"A marble in a box labeled BASKET. Someone wanted to see if you'd notice.",
  memoryGate:{q:"A boy in a dress is still a boy, the child says at last. What has she gained?",o:['GENDER CONSTANCY','THEORY OF MIND','OBJECT PERMANENCE'],w:"Gender constancy: gender stays the same across appearances."}}),
 aceschart:R('svCanopyTree',{q:"What most protects a child with a high ACE score?",
  pieces:[{t:'A STABLE, CARING ADULT',ok:1},{t:'A HIGH IQ ALONE',why:"Helpful, but a steady relationship is the strongest buffer."},{t:'NEVER TALKING ABOUT IT',why:"Silence isn't protective."},{t:'MORE SCREEN TIME',why:"Not a protective factor."}],
  w:"ACEs have a dose-response link to later health risks, but a stable, caring adult is the strongest protection. Resilience is common.",
  redObject:"A chart with ten boxes. Someone colored in a few, then drew a small tree growing through them.",
  memoryGate:{q:"Teratogens strike hardest while the organs are forming. When is that?",o:['THE EMBRYONIC PERIOD','THE FETAL PERIOD','THE GERMINAL PERIOD'],w:"Weeks 3 to 8, the embryonic period, are the most sensitive."}})
});
})();

;

/* ===== sv_wing3.js ===== */
/* OUTLIER · Second viewing · Wing 3: Remy's Sessions (24 replay rooms, 14 mechanics).
   Skipped: archive (name shared with ch3's archive room), machinepour (no case file). */
(function(){
const M={
 svReverseLatch:  {behavior:'tetherPull',      color:'#ffb26b',params:{need:250},tip:"Every booth door slams if you push it. Take a rope and step backward, pulling gently toward yourself."},
 svNegativeSpace: {behavior:'gravityInvert',   color:'#e8e2d0',params:{period:260},tip:"The lamp swings and the room turns over: what was empty becomes floor. Be under the right answer when it turns."},
 svTwoChairHop:   {behavior:'cadenceKnock',    color:'#b28bff',params:{beat:66},tip:"Two chairs, two voices. Knock three times on a door, each on the beat as the chairs swing."},
 svCloudAlcove:   {behavior:'gazeStealth',     color:'#9be7ff',params:{speed:.012},tip:"A jagged thought-cloud sweeps the room. When it passes over you, stay still and let it drift by. Take the answer when it's gone."},
 svFeatherPace:   {behavior:'shadowTrace',     color:'#f4c7a1',params:{hold:130},tip:"A feather floats in your shadow. Walk slowly, then stand still until it settles inside the right outline."},
 svFamilyStrings: {behavior:'weightDrop',      color:'#ff6b6b',tip:"Dolls hang on a red web along the high ledge. Climb up and release the right one onto the switch below."},
 svUntieKnot:     {behavior:'timeRewind',      color:'#d9a066',params:{window:110},tip:"Don't cut the cord. Turn the clock back and each knot loosens for a moment. Untie the right one while it's loose."},
 svPostureLevers: {behavior:'beamMix',         color:'#7fcfa0',tip:"Three booth slots. Load the three that make the silhouette and its shadow match, then pull the switch."},
 svDarkBlueprint: {behavior:'temperatureShift',color:'#ffd166',params:{melt:160},tip:"The floor is flooded. Carry the lantern to an answer and hold still in the dark until the gold blueprint shows through."},
 svSilentClock:   {behavior:'gravityInvert',   color:'#c8f07a',params:{period:230},tip:"A wall of ringing alarms turns the room over on a beat. Be under the one silent clock, the right answer, when it turns."},
 svBilateralGaze: {behavior:'conveyorSync',    color:'#8fd3ff',params:{speed:1.8},tip:"A pendulum sweeps left and right above the belt. Pull the lever as the right answer passes beneath it."},
 svShakeSync:     {behavior:'springLaunch',    color:'#ff8fab',params:{height:295},tip:"The platform trembles. Don't fight it; use it. Ride a spring up and touch the right answer."},
 svEgoSlab:       {behavior:'mirrorStep',      color:'#a0a0ff',tip:"Parent on one side, Child on the other, the Adult behind the glass. Move until your reflection stands at the right slab."},
 svMiddleFuse:    {behavior:'beamMix',         color:'#f7a8ff',tip:"Glass fuses, scattered by the breaker box. Load them in order, then throw the breaker."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- Intake ---------- */
 clinic:R('svEgoSlab',{q:"A client says, 'I just feel stuck at work.' Which response reflects her feeling?",
  pieces:[{t:'YOU FEEL TRAPPED AND FRUSTRATED.',ok:1},{t:"WHY DON'T YOU QUIT?",why:"That's advice dressed as a question."},{t:'TELL ME MORE ABOUT WORK.',why:"That's an open invitation, not a reflection."},{t:'SO YOUR JOB IS THE PROBLEM.',why:"That paraphrases content, not feeling."}],
  w:"A reflection of feeling names the emotion under the words.",
  redObject:"A small mirror with STUCK written backward on it. From the client's side, it reads correctly.",
  memoryGate:{q:"Brief sounds, 'mm-hm,' 'go on,' that say keep talking. What are they?",o:['MINIMAL ENCOURAGERS','PARAPHRASES','SUMMARIES'],w:"Minimal encouragers keep the client talking."}}),
 glass:R('svPostureLevers',{q:"Load Rogers's three core conditions.",
  pieces:[{t:'CONGRUENCE',ok:1},{t:'UNCONDITIONAL POSITIVE REGARD',ok:1},{t:'EMPATHIC UNDERSTANDING',ok:1},{t:'INTERPRETATION',why:"That's psychoanalytic."},{t:'ADVICE',why:"Not a core condition."}],
  w:"Rogers: congruence, unconditional positive regard and accurate empathy are necessary and sufficient for change.",
  redObject:"A pane of glass that shows you exactly as you are. No distortion. The strangest mirror in the house.",
  memoryGate:{q:"The client is the expert on herself, and the counselor follows. Whose approach?",o:['PERSON-CENTERED','REBT','STRUCTURAL'],w:"Rogers's person-centered therapy."}}),
 opera:R('svTwoChairHop',{q:"A Gestalt counselor asks a client to speak to her absent mother in an empty chair. What's the main goal?",
  pieces:[{t:'FINISH UNFINISHED BUSINESS, NOW',ok:1},{t:'INTERPRET HER DREAMS',why:"That's psychoanalytic."},{t:'DISPUTE HER BELIEFS',why:"That's REBT."},{t:'TEACH COPING SKILLS',why:"That's more cognitive-behavioral."}],
  w:"Gestalt (Perls): awareness in the here and now, finishing unfinished business through experiments like the empty chair.",
  redObject:"Two chairs facing each other. One still holds the shape of someone who just got up.",
  memoryGate:{q:"Top dog commands. Who whines back from below?",o:['THE UNDERDOG','THE CHILD EGO STATE','THE ID'],w:"Perls's top dog / underdog split."}}),
 desert:R('svFeatherPace',{q:"A client says nothing matters. Who is most tied to finding meaning even in suffering?",
  pieces:[{t:'VIKTOR FRANKL',ok:1},{t:'IRVIN YALOM',why:"Yalom named the four givens of existence."},{t:'ROLLO MAY',why:"May wrote about anxiety and courage."},{t:'FRITZ PERLS',why:"Perls is Gestalt."}],
  w:"Frankl's logotherapy: meaning can be found even in suffering, and we choose our attitude.",
  redObject:"An hourglass stopped halfway. Someone is still deciding what to do with the rest.",
  memoryGate:{q:"Death, freedom, isolation, meaninglessness. Who named these four givens?",o:['YALOM','FRANKL','MAY'],w:"Irvin Yalom's ultimate concerns."}}),
 /* ---------- The Machine ---------- */
 factory:R('svCloudAlcove',{q:"'I failed one test, so I'll fail at everything.' Which cognitive distortion?",
  pieces:[{t:'OVERGENERALIZATION',ok:1},{t:'PERSONALIZATION',why:"That's blaming yourself for outside events."},{t:'MIND READING',why:"That's assuming you know what others think."},{t:'CATASTROPHIZING',why:"Close, but one failure stretched to everything is overgeneralization."}],
  w:"Beck: overgeneralization draws a sweeping rule from a single event.",
  redObject:"A factory stamp that prints ALWAYS on everything it touches.",
  memoryGate:{q:"Self, world and future, all seen in the dark. What did Beck call it?",o:['THE COGNITIVE TRIAD','SCHEMAS','AUTOMATIC THOUGHTS'],w:"Beck's cognitive triad of depression."}}),
 abc:R('svMiddleFuse',{q:"Load Ellis's model in order.",
  pieces:[{t:'A: ACTIVATING EVENT',n:0},{t:'B: BELIEF',n:1},{t:'C: CONSEQUENCE',n:2},{t:'D: DISPUTE',n:3},{t:'E: EFFECTIVE NEW BELIEF',n:4}],
  n:"The event first, then the belief about it.",
  w:"Ellis: A, the event; B, the belief; C, the consequence; D, disputing; E, the effective new philosophy. B, not A, causes C.",
  redObject:"A breaker box with five fuses, A to E. Only the middle one ever sparks.",
  memoryGate:{q:"Not the event but the belief about it causes the feeling. Which letter is to blame?",o:['B','A','C'],w:"In REBT, the belief (B) drives the consequence (C)."}}),
 ladder:R('svShakeSync',{q:"A fearful client climbs a list from least to most scary while staying relaxed. Which technique?",
  pieces:[{t:'SYSTEMATIC DESENSITIZATION',ok:1},{t:'FLOODING',why:"That starts at the top, all at once."},{t:'SHAPING',why:"That reinforces steps toward a behavior."},{t:'AVERSION THERAPY',why:"That pairs a behavior with discomfort."}],
  w:"Wolpe: relaxation plus a fear hierarchy (reciprocal inhibition).",
  redObject:"A ladder with ten rungs. The bottom one is worn smooth. The top one has never been touched.",
  memoryGate:{q:"Reward every closer step until the whole behavior appears. What is that?",o:['SHAPING','CHAINING','EXTINCTION'],w:"Shaping reinforces successive approximations."}}),
 station:R('svSilentClock',{q:"'Is what you're doing getting you what you want?' Which part of WDEP is this?",
  pieces:[{t:'EVALUATION',ok:1},{t:'WANTS',why:"That's 'What do you want?'"},{t:'DOING',why:"That's 'What are you doing?'"},{t:'PLANNING',why:"That's making the plan."}],
  w:"Glasser and Wubbolding's WDEP: Wants, Doing, Evaluation, Planning.",
  redObject:"A stopped clock among a hundred ticking ones. It's the only one telling the truth.",
  memoryGate:{q:"Survival, love, power, freedom, fun. Whose five basic needs?",o:['GLASSER','MASLOW','ADLER'],w:"William Glasser's choice theory."}}),
 /* ---------- The Basement ---------- */
 basement:R('svNegativeSpace',{q:"A man angry at his boss comes home and yells at his dog. Which defense?",
  pieces:[{t:'DISPLACEMENT',ok:1},{t:'PROJECTION',why:"That's seeing your own feelings in someone else."},{t:'REACTION FORMATION',why:"That's acting the opposite of what you feel."},{t:'SUBLIMATION',why:"That's channeling an urge into something acceptable."}],
  w:"Displacement moves feelings from a threatening target to a safer one.",
  redObject:"A black-and-white photo. Stare at the dark part long enough and it becomes a face you know.",
  memoryGate:{q:"The hidden part of the iceberg, present but unaware. Which level of mind?",o:['THE UNCONSCIOUS','THE PRECONSCIOUS','THE CONSCIOUS'],w:"Freud's unconscious."}}),
 carnival:R('svBilateralGaze',{q:"Why does an Adlerian counselor ask about a client's earliest memories?",
  pieces:[{t:'TO UNDERSTAND HER LIFESTYLE',ok:1},{t:'TO RECOVER REPRESSED TRAUMA',why:"That's psychoanalytic."},{t:'TO TEST HER MEMORY',why:"Accuracy doesn't matter here."},{t:'TO DIAGNOSE A DISORDER',why:"Not the purpose."}],
  w:"Adler: early recollections reveal the lifestyle, her private logic, goals and beliefs.",
  redObject:"A carnival prize tagged FIRST MEMORY. It doesn't matter whether it really happened.",
  memoryGate:{q:"Firstborn, middle, youngest: each a different seat at the table. What did Adler study?",o:['BIRTH ORDER','DEFENSE MECHANISMS','EGO STATES'],w:"Adler's family constellation and birth order."}}),
 clockwork:R('svFamilyStrings',{q:"A family brings in their 'problem child,' but the counselor sees the whole system. What is the child called?",
  pieces:[{t:'THE IDENTIFIED PATIENT',ok:1},{t:'THE PARENTAL CHILD',why:"That's a child taking on a parent's role."},{t:'THE PRIMARY CLIENT',why:"In family therapy, the system is the client."},{t:'THE HERO',why:"That's a role in addiction families."}],
  w:"Family systems: the identified patient carries the symptom for the whole family.",
  redObject:"A clock where every gear is a family member. Take one out and the others spin faster.",
  memoryGate:{q:"Two in conflict pull in a third to cool it down. What's the pattern?",o:['TRIANGULATION','ENMESHMENT','JOINING'],w:"Triangulation draws in a third person."}}),
 /* ---------- The Last Session ---------- */
 dawn:R('svDarkBlueprint',{q:"'On a scale of 1 to 10, where are you today?' 'A 3.' What's the best SFBT follow-up?",
  pieces:[{t:'WHAT WOULD MAKE IT A 4?',ok:1},{t:"WHY ISN'T IT HIGHER?",why:"SFBT avoids problem talk."},{t:'WHEN DID THIS START?',why:"That's problem history."},{t:"LET'S EXPLORE YOUR CHILDHOOD.",why:"Not solution-focused."}],
  w:"Scaling questions look for small, concrete next steps and what already works.",
  redObject:"A blueprint printed in gold, folded small: stairs drawn above a flooded floor.",
  memoryGate:{q:"Suppose a miracle happened while you slept. How would you know? What's this question called?",o:['THE MIRACLE QUESTION','THE EXCEPTION QUESTION','THE SCALING QUESTION'],w:"de Shazer's miracle question."}}),
 lighthouse:R('svReverseLatch',{q:"'I don't need to quit drinking. Everyone's overreacting.' What's the best MI response?",
  pieces:[{t:'YOU FEEL PUSHED BY EVERYONE.',ok:1},{t:'YOUR DRINKING IS A PROBLEM.',why:"Arguing builds resistance: the righting reflex."},{t:"WHY WON'T YOU CHANGE?",why:"'Why' questions put people on the defense."},{t:"LET'S PLAN TO QUIT TODAY.",why:"Too fast. She isn't there yet."}],
  w:"MI: roll with resistance (sustain talk and discord) using reflections, not arguments.",
  redObject:"A door handle on the wrong side of the door. It only opens if you pull toward yourself.",
  memoryGate:{q:"Open questions, affirmations, reflections, summaries. What do their letters spell?",o:['OARS','SOLER','ABCDE'],w:"OARS: MI's core skills."}}),
 mirrorroom:R('svPostureLevers',{q:"Load three parts of SOLER attending.",
  pieces:[{t:'SQUARELY FACE THE CLIENT',ok:1},{t:'OPEN POSTURE',ok:1},{t:'EYE CONTACT',ok:1},{t:'STAY BEHIND THE DESK',why:"That's a barrier."},{t:'CROSS YOUR ARMS',why:"That's a closed posture."}],
  w:"Egan's SOLER: Squarely face, Open posture, Lean in, Eye contact, Relaxed.",
  redObject:"A posture held so long it left an imprint on the chair: leaning forward, listening.",
  memoryGate:{q:"Exploration, insight, action: whose three stages of helping?",o:['HILL','ROGERS','PERLS'],w:"Clara Hill's helping skills model."}}),
 /* ---------- The Family Table ---------- */
 dinnerpaint:R('svBilateralGaze',{q:"A mother and daughter share everything and the father is shut out. What would a structural counselor work on?",
  pieces:[{t:'BOUNDARIES AND SUBSYSTEMS',ok:1},{t:'IRRATIONAL BELIEFS',why:"That's REBT."},{t:'EARLY MEMORIES',why:"That's Adlerian."},{t:'THE MIRACLE QUESTION',why:"That's SFBT."}],
  w:"Minuchin: the mother-daughter coalition crosses the parental boundary. Restructure it.",
  redObject:"A dinner table set for four. Three chairs pulled close together. The fourth faces the wall.",
  memoryGate:{q:"Boundaries so loose that no one has a self. What did Minuchin call it?",o:['ENMESHMENT','DISENGAGEMENT','DIFFERENTIATION'],w:"Enmeshment: diffuse boundaries."}}),
 genogramwall:R('svFamilyStrings',{q:"Which theorist and idea are matched correctly?",
  pieces:[{t:'MINUCHIN: BOUNDARIES',ok:1},{t:'BOWEN: PARADOX',why:"Bowen is differentiation. Haley and MRI used paradox."},{t:'SATIR: ENACTMENTS',why:"Enactments are Minuchin. Satir is communication stances."},{t:'WHITAKER: NARRATIVE',why:"Whitaker is symbolic-experiential."}],
  w:"Minuchin's structural family therapy: boundaries, subsystems, enactments.",
  redObject:"A family tree drawn in red string. One branch has been cut, and the string still hangs there.",
  memoryGate:{q:"Three generations in squares and circles. What's the map?",o:['A GENOGRAM','A SOCIOGRAM','A FAMILY SCULPT'],w:"A genogram maps family patterns across generations."}}),
 stancesloop:R('svTwoChairHop',{q:"One family member always agrees, apologizes and tries to please everyone. Which Satir stance?",
  pieces:[{t:'PLACATING',ok:1},{t:'BLAMING',why:"That's finding fault in others."},{t:'SUPER-REASONABLE',why:"That's cold logic with no feeling."},{t:'IRRELEVANT',why:"That's distracting and changing the subject."}],
  w:"Satir: placating, blaming, super-reasonable and irrelevant are survival stances. The goal is congruent communication.",
  redObject:"A doll frozen mid-bow, apologizing. Its painted smile has been touched up many times.",
  memoryGate:{q:"Words, face and feelings all saying the same thing. What does Satir call it?",o:['CONGRUENCE','DIFFERENTIATION','JOINING'],w:"Satir's congruent communication."}}),
 changedials:R('svShakeSync',{q:"A strategic counselor tells an insomniac to try to stay awake all night. What is this?",
  pieces:[{t:'PARADOXICAL INTERVENTION',ok:1},{t:'FLOODING',why:"That's intense exposure."},{t:'SYSTEMATIC DESENSITIZATION',why:"That's gradual exposure with relaxation."},{t:'REFRAMING',why:"Related, but prescribing the symptom is paradox."}],
  w:"MRI and Haley: prescribing the symptom breaks the cycle of trying too hard.",
  redObject:"A dial labeled TRY HARDER, turned all the way up. The needle is in the red. Nothing has changed.",
  memoryGate:{q:"Change within the rules, or a change of the rules themselves. Which is second-order?",o:['A CHANGE OF THE RULES','A CHANGE WITHIN THE RULES','NO CHANGE AT ALL'],w:"Second-order change alters the system's rules."}}),
 cutoffphone:R('svUntieKnot',{q:"A man moves across the country and stops speaking to his family to avoid conflict. What does Bowen call this?",
  pieces:[{t:'EMOTIONAL CUTOFF',ok:1},{t:'DIFFERENTIATION',why:"That's staying connected while keeping your own self."},{t:'DISENGAGEMENT',why:"That's Minuchin's word for rigid boundaries."},{t:'TRIANGULATION',why:"That pulls in a third person."}],
  w:"Emotional cutoff lowers anxiety through distance, but the unresolved fusion travels with him.",
  redObject:"A tangled phone cord. Someone tried to untie it, gave up halfway, and cut it instead.",
  memoryGate:{q:"Close to family, yet still your own self. What is Bowen's highest aim?",o:['DIFFERENTIATION OF SELF','EMOTIONAL CUTOFF','FUSION'],w:"Differentiation of self."}}),
 /* ---------- The Crisis Line ---------- */
 crisisline:R('svFeatherPace',{q:"Which statement about crisis intervention is most accurate?",
  pieces:[{t:'SAFETY FIRST; IT IS SHORT-TERM',ok:1},{t:"IT'S LONG-TERM PERSONALITY WORK",why:"Crisis work is brief and focused."},{t:'COUNSELORS STAY NONDIRECTIVE',why:"Crisis work is often more directive."},{t:'INSIGHT COMES BEFORE SAFETY',why:"Safety comes first."}],
  w:"Crisis intervention is brief and active, directive when needed, with safety assessed throughout.",
  redObject:"A phone cord cut clean. The receiver is still warm, and someone is still breathing on the other end.",
  memoryGate:{q:"A crisis isn't the event itself. What turns an event into a crisis?",o:['HOW THE PERSON SEES AND COPES','HOW BIG THE EVENT IS','HOW LONG IT LASTS'],w:"Perception and coping capacity define a crisis."}}),
 changestages:R('svReverseLatch',{q:"'I know I should cut back, but I'm not sure I'm ready.' Which stage of change?",
  pieces:[{t:'CONTEMPLATION',ok:1},{t:'PRECONTEMPLATION',why:"She already sees the problem."},{t:'PREPARATION',why:"That's planning to act soon."},{t:'ACTION',why:"She hasn't started changing."}],
  w:"Prochaska and DiClemente: contemplation is ambivalence: aware, not yet committed.",
  redObject:"A calendar with every day circled. None of them say START.",
  memoryGate:{q:"She bought the patches and set a quit date for next week. Which stage?",o:['PREPARATION','CONTEMPLATION','MAINTENANCE'],w:"Preparation: intending to act soon."}}),
 egowire:R('svEgoSlab',{q:"A client says calmly, 'Let's look at the facts before deciding.' Which ego state?",
  pieces:[{t:'ADULT',ok:1},{t:'NURTURING PARENT',why:"That's caring and protective."},{t:'CRITICAL PARENT',why:"That's judging and controlling."},{t:'ADAPTED CHILD',why:"That's complying or rebelling."}],
  w:"Berne: the Adult ego state is rational, here-and-now problem solving.",
  redObject:"A wind-up toy, a tiny lectern, and a plain stone between them. Only the stone is warm.",
  memoryGate:{q:"Games, scripts and strokes. Who drew the three circles?",o:['ERIC BERNE','ALBERT ELLIS','WILLIAM GLASSER'],w:"Eric Berne's transactional analysis."}}),
 rookconsult:R('svMiddleFuse',{q:"Load the stages of consultation in order.",
  pieces:[{t:'ENTRY',n:0},{t:'ASSESSMENT',n:1},{t:'INTERVENTION',n:2},{t:'DISENGAGEMENT',n:3}],
  n:"You have to get in the door first.",
  w:"Consultation is triadic (consultant, consultee, client) and moves through entry, assessment, intervention and disengagement.",
  redObject:"Three chairs in a triangle. The client's chair is empty; the help reaches her through someone else.",
  memoryGate:{q:"Consultant, consultee, client: help passed hand to hand. What shape is it?",o:['TRIADIC','DYADIC','SYSTEMIC'],w:"Consultation is indirect and triadic."}}),
 skillsloop:R('svCloudAlcove',{q:"A client learns to say 'I'm having the thought that I'm a failure' instead of 'I'm a failure.' What is this?",
  pieces:[{t:'COGNITIVE DEFUSION',ok:1},{t:'COGNITIVE RESTRUCTURING',why:"That challenges the thought. ACT doesn't."},{t:'DISTRESS TOLERANCE',why:"That's a DBT skill set for crises."},{t:'EXPOSURE',why:"That's facing feared situations."}],
  w:"ACT defusion: stepping back to see thoughts as thoughts, not facts.",
  redObject:"A thought-cloud in a jar. It's jagged. It can't hurt you from in there.",
  memoryGate:{q:"Mindfulness, distress tolerance, radical acceptance, built for borderline pain. Whose skills?",o:['LINEHAN','HAYES','BECK'],w:"Marsha Linehan's DBT."}})
});
})();

;

/* ===== sv_questions_wing3.js ===== */
/* Her Wing 3 questions (exact), then the adapter. */
const SV_QUESTIONS_WING3 = [
  {
    id: "w3_q1",
    type: "mcq",
    prompt: "Stanley Strong mapped three lenses through which a counselor earns therapeutic influence in the room. Which triad sits on his ledger?",
    options: [
      "Empathy, respect, and genuineness",
      "Expertness, attractiveness, and trustworthiness",
      "Attending, inquiry, and reflection",
      "Concreteness, immediacy, and confrontation"
    ],
    answer: 1
  },
  {
    id: "w3_q2",
    type: "mcq",
    prompt: "In Adler's family constellation, which sibling moves as if running a perpetual race against the pace-setter ahead of them—often succeeding where the firstborn stumbles?",
    options: ["Oldest child", "Second child", "Middle child", "Youngest child", "Only child"],
    answer: 1
  },
  {
    id: "w3_q3",
    type: "mcq",
    prompt: "Which experiential family pioneer stepped boldly into the family circle, tracked their own gut pulse in real time, and wielded raw symbolism to jolt the room awake?",
    options: ["Nathan Ackerman", "Carl Whitaker", "Salvador Minuchin", "Mara Selvini-Palazzoli"],
    answer: 1
  },
  {
    id: "w3_q4",
    type: "mcq",
    prompt: "When family stress rises in Virginia Satir's theater, four defensive masks appear—and only one unmasked voice speaks cleanly. Which is the sole healthy style?",
    options: ["Super-reasonable", "Placater", "Congruent communicator", "Blamer"],
    answer: 2
  },
  {
    id: "w3_q5",
    type: "matching",
    prompt: "Seven counseling microskills hang etched on Dr. Vane's glass. Match each skill to its exact function in the session:",
    pairs: [
      { left: "Sympathy (vs. Empathy)", right: "Pitying or feeling bad for someone without truly understanding their perspective, which involves judgment" },
      { left: "Congruence", right: "Authenticity and integration where the counselor’s outward responses match their inner experience" },
      { left: "Concreteness", right: "Dealing with issues in specific terms rather than vague generalities" },
      { left: "Immediacy", right: "Dealing with what is happening in the counseling relationship in the present moment" },
      { left: "Confrontation", right: "Identifying and presenting discrepancies between a client’s verbal and nonverbal behavior or between perceptions" },
      { left: "Restatement", right: "Repeating what the client stated with emphasis on the cognitive message" },
      { left: "Structuring", right: "Defining the nature, limits, goals, and roles of the counseling process" }
    ]
  },
  {
    id: "w3_q6",
    type: "mcq",
    prompt: "In Aaron Beck's cognitive model, how do negative automatic thoughts relate to the fog of depression?",
    options: [
      "Negative automatic thoughts directly cause depression on their own",
      "Depressed individuals experience a negative cognitive shift in their internal communication system",
      "Automatic thoughts are identical to Freud’s id impulses",
      "Cognitive therapy yields higher relapse rates than antidepressant medication"
    ],
    answer: 1
  },
  {
    id: "w3_q7",
    type: "mcq",
    prompt: "Which constellation of processes powers Steven Hayes's Acceptance and Commitment Therapy (ACT) when fighting thoughts only locks them tighter?",
    options: [
      "Free association, dream analysis, and transference interpretation",
      "Psychological flexibility, cognitive defusion, values clarification, and committed action",
      "Systematic desensitization, token economies, and reciprocal inhibition",
      "Miracle question, scaling questions, and exception questions"
    ],
    answer: 1
  },
  {
    id: "w3_q8",
    type: "mcq",
    prompt: "Two parents locked in static pull their twelve-year-old son between them to steady the tension. What did Murray Bowen name this three-cornered emotional circuit?",
    options: ["Emotional cutoff", "Triangulation", "Sibling position", "Societal regression"],
    answer: 1
  },
  {
    id: "w3_q9",
    type: "mcq",
    prompt: "Four of these concepts belong to Murray Bowen's multigenerational web; one was forged in Strategic Family Therapy. Which is the intruder?",
    options: [
      "Multigenerational transmission process",
      "Differentiation of self",
      "Family projection process",
      "Therapeutic double bind",
      "Emotional cutoff"
    ],
    answer: 3
  },
  {
    id: "w3_q10",
    type: "mcq",
    prompt: "On Robert Carkhuff's five-point empathy gauge, which mark signals a response interchangeable with both the client's words and underlying feeling?",
    options: ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5"],
    answer: 2
  },
  {
    id: "w3_q11",
    type: "mcq",
    prompt: "A question leaves the Adult chair cleanly, yet a scolding Parent voice answers from across the table and snaps the dialogue shut. Name this transaction.",
    options: ["Complementary transaction", "Crossed transaction", "Ulterior life script", "Paradoxical transaction"],
    answer: 1
  },
  {
    id: "w3_q12",
    type: "matching",
    prompt: "Seven therapeutic doorways stand around Remy's booth. Match each founder or school to its signature mechanism:",
    pairs: [
      { left: "Carl Rogers (Person-Centered)", right: "Unconditional positive regard, congruence, and empathic understanding" },
      { left: "Fritz Perls (Gestalt)", right: "Figure/ground, here-and-now awareness, and the empty-chair technique" },
      { left: "Albert Ellis (REBT)", right: "A-B-C-D-E model disputing irrational beliefs" },
      { left: "William Glasser / Wubbolding (Reality Therapy)", right: "WDEP system (Wants, Doing, Evaluation, Planning) and Choice Theory" },
      { left: "Arnold Lazarus (Multimodal)", right: "BASIC ID (Behaviors, Affect, Sensations, Images, Cognitions, Interpersonal, Drugs/biology)" },
      { left: "White & Epston (Narrative)", right: "Deconstruction, externalizing the problem, and re-authoring" },
      { left: "Jay Haley & Cloe Madanes (Strategic)", right: "Prescribing the symptom and therapeutic double bind" }
    ]
  },
  {
    id: "w3_q13",
    type: "mcq",
    prompt: "In Edgar Schein's consultation room, which model asks the consultee to co-diagnose the problem and help craft the intervention alongside the consultant?",
    options: ["Purchase model", "Doctor-patient model", "Process model", "Behavioral-verbal model"],
    answer: 2
  },
  {
    id: "w3_q14",
    type: "mcq",
    prompt: "Three of these pillars anchor Marsha Linehan's Dialectical Behavior Therapy (DBT); one belongs to Freud's couch. Which does NOT belong?",
    options: ["Mindfulness", "Distress tolerance", "Emotion regulation", "Free association"],
    answer: 3
  }
];

/* ---- adapter (Claude): places her questions into Wing 3 replay rooms as extra rounds ----
   mcq -> one round (answer index = right piece). matching -> one round per pair:
   the definition is the question, the names are the pieces (no basic matching). */
(function(){
  const Q={};SV_QUESTIONS_WING3.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    clinic:     {replace:1,r:[mcq(Q.w3_q10),pair(Q.w3_q5,2),pair(Q.w3_q5,5)]},
    mirrorroom: {replace:1,r:[mcq(Q.w3_q1),pair(Q.w3_q5,3),pair(Q.w3_q5,4)]},
    glass:      {replace:1,r:[pair(Q.w3_q12,0),pair(Q.w3_q5,1),pair(Q.w3_q5,0)]},
    lighthouse: {r:[pair(Q.w3_q5,6)]},
    opera:      {r:[pair(Q.w3_q12,1)]},
    abc:        {r:[pair(Q.w3_q12,2)]},
    station:    {r:[pair(Q.w3_q12,3)]},
    ladder:     {r:[pair(Q.w3_q12,4)]},
    dawn:       {r:[pair(Q.w3_q12,5)]},
    changedials:{r:[pair(Q.w3_q12,6)]},
    carnival:   {r:[mcq(Q.w3_q2)]},
    genogramwall:{r:[mcq(Q.w3_q3)]},
    stancesloop:{r:[mcq(Q.w3_q4)]},
    factory:    {r:[mcq(Q.w3_q6)]},
    skillsloop: {r:[mcq(Q.w3_q7)]},
    cutoffphone:{r:[mcq(Q.w3_q8)]},
    clockwork:  {r:[mcq(Q.w3_q9)]},
    egowire:    {r:[mcq(Q.w3_q11)]},
    rookconsult:{r:[mcq(Q.w3_q13)]},
    crisisline: {r:[mcq(Q.w3_q14)]}
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room].r,!!PLAN[room].replace);
})();

;

/* ===== sv_wing4.js ===== */
/* OUTLIER · Second viewing · Wing 4: The Mirror District (18 replay rooms, 14 mechanics).
   nightline stays run-1 (no case file). Rooms with her riddles have no redObject. */
(function(){
const M={
 svStreetRotate:  {behavior:'gravityInvert',   color:'#8fd3ff',params:{period:250},tip:"Pull the streetlamp chain and the street turns over; walls become sidewalks. Be under the right answer when it turns."},
 svTriBeamStair:  {behavior:'beamMix',         color:'#b28bff',tip:"Violet, amber and cyan projectors. Load the three that belong and the beams overlap into white stairs. Then throw the switch."},
 svRainTripwire:  {behavior:'timeRewind',      color:'#9be7ff',params:{window:105},tip:"Turn on the rain. Water beads along the invisible wires one at a time. Claim the right one while you can see it."},
 svCadenceGates:  {behavior:'cadenceKnock',    color:'#ffd166',params:{beat:60},tip:"Gate 1 wants a stiff knock; Gate 2 wants a looser one. Knock three times on the right door, each on the beat, without slowing down."},
 svPebbleDeflect: {behavior:'weightDrop',      color:'#e8e2d0',tip:"Tiny pebbles keep falling on the glass. Climb to the ledge and send the right stone down onto the plate before the bridge gives."},
 svFunhouseCrack: {behavior:'mirrorStep',      color:'#ff8fab',tip:"Funhouse glass stretches everyone. Move until your reflection stands at the cracked pane that shows your true height."},
 svMirrorBounce:  {behavior:'mirrorStep',      color:'#ffb26b',tip:"The catwalk spotlight warms only what its mirrors reach. Move until your reflection carries the warmth to the right lock."},
 svGramophoneBeat:{behavior:'conveyorSync',    color:'#d9a066',params:{speed:1.7},tip:"The gramophone plays a melody you don't know. Leave the Institute keycard. Pull the lever as the right answer passes under the needle."},
 svLanternCross:  {behavior:'temperatureShift',color:'#7fcfa0',params:{melt:150},tip:"Carry the lantern from the cyan home-street into the violet square. Hold it still by the right answer until both halves of the bridge come down."},
 svNeonCutout:    {behavior:'gazeStealth',     color:'#ff6b6b',params:{speed:.013},tip:"A flashing neon sign sweeps the street. In its glare, freeze. Take the answer when it flickers away."},
 svLampShatter:   {behavior:'springLaunch',    color:'#c8c8d0',params:{height:300},tip:"Every streetlight is the same gray, and the street keeps looping. Ride a spring and shatter the right one to open the colored alley."},
 svEyesDownBeam:  {behavior:'shadowTrace',     color:'#a0a0ff',params:{hold:140},tip:"A loud metronome ticks overhead. Keep your eyes down, stand still, and let your shadow fill the right outline."},
 svCollectiveLift:{behavior:'beamMix',         color:'#f4c7a1',tip:"The elevator won't move for one person. Gather the three who belong together onto it, then pull the switch."},
 svProxemicsLane: {behavior:'shadowTrace',     color:'#c8f07a',params:{hold:120},tip:"Each silhouette keeps its own distance. Stand exactly where your shadow fits the right one, and hold still."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- The Rotating Quarter ---------- */
 guild:R('svLampShatter',{q:"A counselor assumes her own culture's idea of 'healthy' fits every client. What did Wrenn call this?",
  pieces:[{t:'CULTURAL ENCAPSULATION',ok:1},{t:'ETIC PERSPECTIVE',why:"Etic looks for universals. It isn't the same as being blind to culture."},{t:'EMIC PERSPECTIVE',why:"Emic is the culture-specific inside view."},{t:'ACCULTURATION',why:"That's a person adapting to a new culture."}],
  w:"Wrenn: cultural encapsulation is seeing everyone through your own cultural lens.",
  memoryGate:{q:"The inside view, culture-specific, through a member's own eyes. Which perspective?",o:['EMIC','ETIC','ENCAPSULATED'],w:"Emic: the insider's culture-specific view."}}),
 towers:R('svStreetRotate',{q:"She believes she can shape her own life, but that the system blocks her. Where does she sit in Sue's model?",
  pieces:[{t:'INTERNAL CONTROL, EXTERNAL RESPONSIBILITY',ok:1},{t:'INTERNAL CONTROL, INTERNAL RESPONSIBILITY',why:"That's 'I control it and I'm to blame': the dominant US view."},{t:'EXTERNAL CONTROL, INTERNAL RESPONSIBILITY',why:"That's feeling powerless and blaming yourself."},{t:'EXTERNAL CONTROL, EXTERNAL RESPONSIBILITY',why:"That's feeling powerless, with the system to blame."}],
  w:"Sue crossed locus of control (who controls my fate) with locus of responsibility (who's to blame). IC-ER: I can act, but the system is unfair.",
  memoryGate:{q:"Who controls my fate, and who is to blame? Whose two axes are these?",o:['SUE','HOFSTEDE','HELMS'],w:"Derald Wing Sue's worldview model."}}),
 hofstede:R('svProxemicsLane',{q:"A client stands farther back and avoids direct eye contact. What's the best first interpretation?",
  pieces:[{t:'A CULTURAL NORM, NOT RESISTANCE',ok:1},{t:'A SIGN OF DEPRESSION',why:"Don't pathologize a cultural style."},{t:'HOSTILITY',why:"Not necessarily."},{t:'DISHONESTY',why:"Eye contact norms vary; it doesn't signal lying."}],
  w:"Personal space (proxemics), eye contact and other nonverbals vary by culture.",
  memoryGate:{q:"How much a culture accepts that power is shared unequally. What did Hofstede call it?",o:['POWER DISTANCE','UNCERTAINTY AVOIDANCE','LONG-TERM ORIENTATION'],w:"Hofstede's power distance."}}),
 vacant:R('svNeonCutout',{q:"Which best shows cultural humility?",
  pieces:[{t:'LIFELONG SELF-REFLECTION AND CURIOSITY',ok:1},{t:'MASTERING FACTS ABOUT EVERY CULTURE',why:"That's competence as a checklist, not humility."},{t:'MATCHING CLIENTS BY RACE',why:"Not humility."},{t:'TREATING EVERYONE THE SAME',why:"That's color-blindness."}],
  w:"Cultural humility is an ongoing, other-oriented stance: curious, self-reflective, aware of power.",
  memoryGate:{q:"Awareness, knowledge, skills: three pillars of whose competence model?",o:['SUE, ARREDONDO AND MCDAVIS','HAYS','BERRY'],w:"The multicultural counseling competencies (1992)."}}),
 /* ---------- The Mirrored Streets ---------- */
 spiral:R('svFunhouseCrack',{q:"After a racist incident, a Black woman starts questioning the dominant view she once accepted. Which Cross stage?",
  pieces:[{t:'ENCOUNTER',ok:1},{t:'PRE-ENCOUNTER',why:"That's before the shock."},{t:'IMMERSION-EMERSION',why:"That's diving into Black culture, which comes next."},{t:'INTERNALIZATION',why:"That's a secure identity."}],
  w:"Cross's nigrescence: pre-encounter, encounter, immersion-emersion, internalization (and commitment).",
  memoryGate:{q:"She dives deep into her own culture and pulls back from White culture. Which stage?",o:['IMMERSION-EMERSION','ENCOUNTER','INTERNALIZATION'],w:"Immersion-emersion comes after encounter."}}),
 pool:R('svStreetRotate',{q:"A White man first sees that racism is real and feels guilt, confusion and conflict. Which Helms status?",
  pieces:[{t:'DISINTEGRATION',ok:1},{t:'CONTACT',why:"That's obliviousness."},{t:'REINTEGRATION',why:"That's retreating and blaming."},{t:'AUTONOMY',why:"That's a secure, nonracist identity."}],
  w:"Helms: contact, disintegration, reintegration, pseudo-independence, immersion/emersion, autonomy.",
  memoryGate:{q:"Conformity, dissonance, resistance, introspection, integrative awareness. Whose model?",o:['ATKINSON, MORTEN AND SUE','CROSS','CASS'],w:"The R/CID model."}}),
 harbor:R('svLanternCross',{q:"An immigrant keeps her own culture and also takes part in the new one. Which of Berry's strategies?",
  pieces:[{t:'INTEGRATION',ok:1},{t:'ASSIMILATION',why:"That gives up the home culture."},{t:'SEPARATION',why:"That keeps home culture and avoids the new one."},{t:'MARGINALIZATION',why:"That loses both."}],
  w:"Berry: integration, holding both cultures, is usually linked to the best adjustment.",
  memoryGate:{q:"The strain of adapting to a new culture. What is it called?",o:['ACCULTURATIVE STRESS','A CULTURE-BOUND SYNDROME','STEREOTYPE THREAT'],w:"Acculturative stress."}}),
 table:R('svCollectiveLift',{q:"Load the three that fit a collectivist family's values.",
  pieces:[{t:'FAMILY DECISIONS COME FIRST',ok:1},{t:'INTERDEPENDENCE',ok:1},{t:'RESPECT FOR ELDERS',ok:1},{t:'AUTONOMY ABOVE ALL',why:"That's individualist."},{t:'LEAVE HOME TO FIND YOURSELF',why:"That's an individualist milestone."}],
  w:"Collectivist cultures value interdependence, family obligation and respect for elders. Don't pathologize closeness as enmeshment.",
  redObject:"A family photo where everyone holds the same umbrella. Nobody is getting wet.",
  memoryGate:{q:"In many Latino families, loyalty to family above self has a name. What is it?",o:['FAMILISMO','PERSONALISMO','MACHISMO'],w:"Familismo."}}),
 /* ---------- The Glass Ministry ---------- */
 beams:R('svTriBeamStair',{q:"Load the three that describe privilege.",
  pieces:[{t:'UNEARNED ADVANTAGE',ok:1},{t:'OFTEN INVISIBLE TO WHO HAS IT',ok:1},{t:'BUILT INTO SYSTEMS',ok:1},{t:'ALWAYS CHOSEN ON PURPOSE',why:"Privilege isn't chosen."},{t:'ONLY ABOUT MONEY',why:"It crosses race, gender, ability, sexuality and more."}],
  w:"McIntosh: privilege is an unearned, often invisible advantage built into systems.",
  memoryGate:{q:"Race, gender and class crossing in one life, each changing the others. What is Crenshaw's word?",o:['INTERSECTIONALITY','ACCULTURATION','TRIANGULATION'],w:"Kimberlé Crenshaw's intersectionality."}}),
 gallery:R('svPebbleDeflect',{q:"'You speak English so well!' said to a US-born Asian American. Which kind of microaggression?",
  pieces:[{t:'MICROINVALIDATION',ok:1},{t:'MICROASSAULT',why:"That's deliberate and explicit."},{t:'MICROINSULT',why:"Close, but treating her as a foreigner in her own land denies her reality."},{t:'MACROAGGRESSION',why:"That's systemic, not one person's comment."}],
  w:"Sue: microinvalidations deny a person's experience or reality, like treating her as foreign in her own country.",
  memoryGate:{q:"Deliberate and conscious: a slur, a hateful symbol. Which kind?",o:['MICROASSAULT','MICROINSULT','MICROINVALIDATION'],w:"Microassaults are explicit and intentional."}}),
 broach:R('svCadenceGates',{q:"When should a counselor broach race and culture with a client?",
  pieces:[{t:'EARLY, AND KEEP DOING IT',ok:1},{t:'ONLY IF THE CLIENT BRINGS IT UP',why:"Waiting puts the burden on the client."},{t:"NEVER: IT'S UNPROFESSIONAL",why:"Avoiding it can harm trust."},{t:'ONLY AT TERMINATION',why:"Too late to help."}],
  w:"Day-Vines: broaching is the counselor's ongoing invitation to explore culture's role, starting early.",
  redObject:"Two doors in one frame. One opens to a formal knock, the other to the rhythm from home.",
  memoryGate:{q:"The counselor opens the door to talking about race, without waiting to be asked. What is it?",o:['BROACHING','CODE-SWITCHING','BRACKETING'],w:"Broaching."}}),
 names:R('svGramophoneBeat',{q:"After a family death, a Latina client describes shouting she can't control, trembling and heat rising in her chest. Which cultural concept of distress?",
  pieces:[{t:'ATAQUE DE NERVIOS',ok:1},{t:'SUSTO',why:"That's soul loss after a fright."},{t:'TAIJIN KYOFUSHO',why:"That's a Japanese fear of offending others."},{t:'KHYÂL CAP',why:"That's Cambodian 'wind attacks'."}],
  w:"Ataque de nervios: intense emotional upset, often after family stress, described in many Latino cultures.",
  memoryGate:{q:"Before the label, ask how her own culture names the illness. Which DSM tool?",o:['THE CULTURAL FORMULATION INTERVIEW','THE MENTAL STATUS EXAM','THE GAF'],w:"The DSM-5 Cultural Formulation Interview."}}),
 compass:R('svMirrorBounce',{q:"A counselor lobbies lawmakers to change a policy that harms her clients. Which advocacy level?",
  pieces:[{t:'PUBLIC ARENA',ok:1},{t:'CLIENT/STUDENT',why:"That's empowering one client."},{t:'SCHOOL/COMMUNITY',why:"That's organizing locally."},{t:'INDIVIDUAL COUNSELING',why:"Not system-level advocacy."}],
  w:"ACA Advocacy Competencies: client/student, school/community and public arena levels, acting with or on behalf of clients.",
  memoryGate:{q:"Self-awareness, client worldview, the relationship, advocacy: four domains of which framework?",o:['MSJCC','ADDRESSING','RESPECTFUL'],w:"The Multicultural and Social Justice Counseling Competencies."}}),
 /* ---------- Every Window ---------- */
 windowstreet:R('svTriBeamStair',{q:"Load three factors from Hays's ADDRESSING model.",
  pieces:[{t:'AGE',ok:1},{t:'DISABILITY',ok:1},{t:'RELIGION',ok:1},{t:'TAX BRACKET',why:"Socioeconomic status is in the model, not tax brackets."},{t:'BLOOD TYPE',why:"Not a cultural factor."}],
  w:"ADDRESSING: Age, Developmental and acquired Disabilities, Religion, Ethnicity, Sexual orientation, Socioeconomic status, Indigenous heritage, National origin, Gender.",
  memoryGate:{q:"Religion, economics, sexual identity, psychological maturity, and more. Whose RESPECTFUL model?",o:["D'ANDREA AND DANIELS",'HAYS','SUE'],w:"D'Andrea and Daniels's RESPECTFUL model."}}),
 allportloop:R('svRainTripwire',{q:"Allport's contact hypothesis: contact reduces prejudice when the groups have...?",
  pieces:[{t:'EQUAL STATUS AND COMMON GOALS',ok:1},{t:'COMPETITION FOR RESOURCES',why:"Competition increases prejudice."},{t:'ONE GROUP IN CHARGE',why:"Unequal status undermines it."},{t:'NO CONTACT AT ALL',why:"Contact is the point."}],
  w:"Allport: equal status, common goals, cooperation and support from authorities.",
  memoryGate:{q:"Prejudice is the attitude. What is the act?",o:['DISCRIMINATION','STEREOTYPE','BIAS'],w:"Discrimination is prejudice acted out."}}),
 cassdials:R('svFunhouseCrack',{q:"'I'm probably gay. I've started finding people like me, but I'm not out.' Which Cass stage?",
  pieces:[{t:'IDENTITY TOLERANCE',ok:1},{t:'IDENTITY CONFUSION',why:"That's the first 'Could I be?'"},{t:'IDENTITY PRIDE',why:"That's immersion and anger at heterosexism."},{t:'IDENTITY SYNTHESIS',why:"That's integration, the last stage."}],
  w:"Cass: confusion, comparison, tolerance, acceptance, pride, synthesis.",
  memoryGate:{q:"Six stages, from 'Could I be?' to a whole, integrated self. Whose model?",o:['CASS','CROSS','HELMS'],w:"Vivienne Cass's model."}}),
 paranoialab:R('svEyesDownBeam',{q:"Black students told a test measures intelligence score lower than when told it's a puzzle. What explains it?",
  pieces:[{t:'STEREOTYPE THREAT',ok:1},{t:'CULTURAL PARANOIA',why:"That's healthy wariness learned from real discrimination."},{t:'TEST BIAS ALONE',why:"The same test changed only with the framing."},{t:'ACCULTURATIVE STRESS',why:"That's the strain of adapting to a new culture."}],
  w:"Steele and Aronson: fear of confirming a stereotype lowers performance.",
  memoryGate:{q:"Wariness of White institutions, learned from real discrimination; Grier and Cobbs called it healthy. What is it?",o:['CULTURAL PARANOIA','STEREOTYPE THREAT','ENCAPSULATION'],w:"Cultural (healthy) paranoia."}}),
 spiritphone:R('svGramophoneBeat',{q:"A counselor sees a client's disability as created by barriers in the environment, not a flaw in the person. Which model?",
  pieces:[{t:'SOCIAL MODEL',ok:1},{t:'MEDICAL MODEL',why:"That places the problem in the body, to be fixed."},{t:'MORAL MODEL',why:"That treats disability as sin or shame."},{t:'DEFICIT MODEL',why:"That's the medical view by another name."}],
  w:"The social model: society's barriers create disability.",
  redObject:"A rotary phone that rings in a language you've never heard. You understand it anyway.",
  memoryGate:{q:"A client brings spiritual struggles to session. ASERVIC says the counselor should...?",o:['EXPLORE THEM RESPECTFULLY','AVOID THE TOPIC','SHARE HER OWN FAITH'],w:"ASERVIC: spirituality is part of culture; explore it respectfully."}})
});
})();

;

/* ===== mirror_wing4_mirror_district.js ===== */
/* Her Mirror District riddles (exact), then the adapter. */
const MIRROR_RIDDLES_MIRROR_DISTRICT = {
  "Proxemics": "Step an inch too close and my shutter slams; step an inch too far and the wire snaps. Every street measures distance differently.",
  "Etic vs. Emic Perspective": "From the security tower, the alley looks like a grid of walls. Come down to eye level and the doors appear.",
  "Acculturation / Integration": "Drop all your weight onto the host’s side of the scale and you vanish; balance both pans to rise.",
  "Cultural Encapsulation": "Look through one gray lens and every exit looks the same—shatter it to see the rest of the spectrum.",
  "Cultural Humility": "The Ministry won’t stamp your passport until you leave it blank—certainty is the only thing that locks the gate.",
  "Hays’s ADDRESSING Model": "Nine keys on the Ministry ring—from the year you were born to the soil your ancestors walked—and none of them fit the same lock.",
  "Intersectionality": "Three colored beams cross in the street; only where they overlap does the doorway turn solid.",
  "Microaggressions": "Paper cuts so small the clerk smiles while handing them out, yet by evening your palms are bleeding.",
  "Microinvalidation (Sue)": "The registry stamps your face 'Compliment,' while erasing the country your accent came from.",
  "Privilege & Systemic Barriers": "The tailwind on the upper catwalk isn’t magic; someone turned on a fan you aren’t allowed to see from below.",
  "Code-Switching": "Two voices speak at once—one for the Ministry checkpoint, one for home. Watch your step between the gates.",
  "Stereotype Threat": "A loud red clock ticks over the balance beam; cover its face and your feet stop shaking.",
  "Prejudice vs. Discrimination": "The judgment sits behind the glass; the locked turnstile is where it touches the street.",
  "MSJCC (Multicultural and Social Justice Counseling Competencies)": "The mirror tilts to show both the booth and the street outside it, asking who holds the pen and who has to march.",
  "Sue & Sue's Tripartite Model (Awareness, Knowledge, Skills)": "Three lenses in the optician's tray: know your own glass, study the city's map, and learn how to hold the tool.",
  "Helms's White Racial Identity: Contact Status": "He walks through the district swearing the glass is clear, never noticing who gets stopped at the checkpoint.",
  "Helms's White Racial Identity: Disintegration": "The first crack in the pane makes him dizzy—either his mirror lied, or the Ministry did.",
  "Helms's White Racial Identity: Reintegration": "Frightened by the crack, he retreats behind the old banner and blames the people outside the glass.",
  "Helms's White Racial Identity: Autonomy": "No longer defensive, he steps into the square ready to share the weight without needing applause.",
  "Cross's Nigrescence Model: Pre-encounter": "She polishes the Ministry's portrait of herself, believing the dominant frame is the only flattering light.",
  "Cross's Nigrescence Model: Encounter": "One slammed door in the district shatters the old frame—she can never unsee the seam.",
  "Cass's Sexual Identity Model: Identity Tolerance to Pride": "She stops whispering 'I'll put up with my reflection' and hangs her own flag in the window.",
  "Cultural Formulation Interview (CFI) / Cultural Concepts of Distress": "Before writing a single label on the chart, ask the traveler how her own village names the fever."
};

/* ---- adapter (Claude): her riddles, by Mirror District room ---- */
(function(){const R=MIRROR_RIDDLES_MIRROR_DISTRICT,k=s=>{if(!R[s])console.warn('[riddles] missing '+s);return R[s]};
 const PLAN={
  guild:['Etic vs. Emic Perspective','Cultural Encapsulation'],
  towers:["Sue & Sue's Tripartite Model (Awareness, Knowledge, Skills)"],
  hofstede:['Proxemics'],
  vacant:['Cultural Humility'],
  spiral:["Cross's Nigrescence Model: Pre-encounter","Cross's Nigrescence Model: Encounter"],
  pool:["Helms's White Racial Identity: Contact Status","Helms's White Racial Identity: Disintegration","Helms's White Racial Identity: Reintegration","Helms's White Racial Identity: Autonomy"],
  harbor:['Acculturation / Integration','Code-Switching'],
  beams:['Intersectionality','Privilege & Systemic Barriers'],
  gallery:['Microaggressions','Microinvalidation (Sue)'],
  names:['Cultural Formulation Interview (CFI) / Cultural Concepts of Distress'],
  compass:['MSJCC (Multicultural and Social Justice Counseling Competencies)'],
  windowstreet:['Hays’s ADDRESSING Model'],
  allportloop:['Prejudice vs. Discrimination'],
  cassdials:["Cass's Sexual Identity Model: Identity Tolerance to Pride"],
  paranoialab:['Stereotype Threat']};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k).filter(Boolean);SVR_RIDDLES(out)})();

;

/* ===== sv_wing5.js ===== */
/* OUTLIER · Second viewing · Wing 5: The Ethics Board (14 replay rooms, 14 mechanics x1).
   valeoffice and galabar stay run-1 (no case file). Her questions (sv_questions_wing5.js) add rounds. */
(function(){
const M={
 svVelvetShield:  {behavior:'gazeStealth',     color:'#ff6b8a',params:{speed:.012},tip:"A court gavel swings across the booth. In its path, freeze behind the velvet. Take the answer when it swings away."},
 svRedAlarmBreak: {behavior:'springLaunch',    color:'#ff4d4d',params:{height:295},tip:"A fuse is burning toward someone who doesn't know. Ride a spring up and break the right red glass."},
 svSingleHatDrop: {behavior:'weightDrop',      color:'#d9c08a',tip:"Only one role fits through the door. Climb up and drop the right one onto the split plate below."},
 svInkwellSteps:  {behavior:'timeRewind',      color:'#c8d0e0',params:{window:110},tip:"Dip your boots in silver ink and start the clock. Each footprint glows for a moment. Claim the right one while it's lit."},
 svToolRackLeave: {behavior:'conveyorSync',    color:'#7fcfa0',params:{speed:1.7},tip:"Tools ride past on the rack. Leave the unfamiliar ones. Pull the lever when the right answer passes the specialist's hook."},
 svAlcoveRecharge:{behavior:'temperatureShift',color:'#9be7b0',params:{melt:160},tip:"Your lantern is dimming. Carry it into the quiet alcove by the right answer and hold still until it recharges."},
 svPeerChime:     {behavior:'cadenceKnock',    color:'#ffd166',params:{beat:68},tip:"A colleague stumbles behind two-way glass. Ring the chime three times, gently, each on the beat."},
 svSpotlightBars: {behavior:'shadowTrace',     color:'#e8e2d0',params:{hold:125},tip:"Black redaction bars cover the wall. Stand still in the spotlight until your shadow fills the right gap."},
 svRoleLensSlide: {behavior:'beamMix',         color:'#b28bff',tip:"Lenses on the tray. Slide them into the stations in the right order, then pull the switch to clear the stage."},
 svUnboltedBack:  {behavior:'gravityInvert',   color:'#8fd3ff',params:{period:250},tip:"Every way forward dead-ends, and the room turns over on its own. The way out was behind you. Be under the right answer when it turns."},
 svTwinGoldLift:  {behavior:'beamMix',         color:'#ffcf5a',tip:"Two gold lifts, one lit, one in shadow. Load the right weight onto the scale so both rise together, then pull the switch."},
 svFaceDownPhone: {behavior:'mirrorStep',      color:'#6bd4ff',tip:"A glowing phone lies face down on the water. Don't touch it. Move until your reflection stands at the right answer."},
 svRenewScroll:   {behavior:'timeRewind',      color:'#ffb26b',params:{window:100},tip:"The terms panel dissolves whenever the light shifts. Wind the clock back and claim the right line while it's lit."},
 svAssentLatch:   {behavior:'tetherPull',      color:'#f7a8ff',params:{need:250},tip:"The guardian's bolt turns first, then the small latch inside. Take a cord and walk back until it lifts."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- The Green Room ---------- */
 greenroom:R('svVelvetShield',{q:"Who holds privileged communication?",
  pieces:[{t:'THE CLIENT',ok:1},{t:'THE COUNSELOR',why:"The counselor protects it but doesn't own it."},{t:'THE COURT',why:"The court decides exceptions; it doesn't hold the privilege."},{t:'THE AGENCY',why:"No."}],
  w:"The client holds privilege and can waive it.",
  redObject:"A velvet curtain sewn shut. On the outside, someone has chalked the word SUBPOENA.",
  memoryGate:{q:"A promise kept in the room is ethics; a shield raised in court is law. Which one does the client hold?",o:['PRIVILEGED COMMUNICATION','CONFIDENTIALITY','INFORMED CONSENT'],w:"Privilege is the legal protection, and it belongs to the client."}}),
 afterparty:R('svSingleHatDrop',{q:"A client invites her counselor to her wedding. What's the best approach?",
  pieces:[{t:'WEIGH IT, DISCUSS IT, DOCUMENT IT',ok:1},{t:'ALWAYS REFUSE ANY CONTACT',why:"The ACA Code allows some boundary extensions that benefit the client."},{t:'GO WITHOUT DISCUSSING IT',why:"Boundary extensions need discussion and documentation."},{t:'END COUNSELING SO YOU CAN GO',why:"Never end services to start a social relationship."}],
  w:"ACA A.6: a boundary extension can be okay if it benefits the client. Weigh risks, consult, discuss and document.",
  redObject:"A judge's mask and a lantern on the same hook. Only one of them can go through the door with you.",
  memoryGate:{q:"Romance with a former client: how many years does the ACA Code forbid it?",o:['FIVE','TWO','ONE'],w:"ACA A.5.c: five years, and even then it must not be exploitative."}}),
 /* ---------- Off the Record ---------- */
 alley:R('svRedAlarmBreak',{q:"A client names a specific person and says he'll kill her tonight. What does Tarasoff require?",
  pieces:[{t:'REASONABLE STEPS TO PROTECT HER',ok:1},{t:'KEEP IT CONFIDENTIAL',why:"Confidentiality yields to serious, foreseeable danger."},{t:'WAIT TO SEE IF HE MEANT IT',why:"A credible threat needs action now."},{t:'ONLY WRITE IT IN THE NOTES',why:"Notes alone protect no one."}],
  w:"Tarasoff: when a client poses serious danger to an identifiable person, take reasonable steps to protect (warn, notify police, hospitalize). State laws vary.",
  redObject:"A drawer with a burning fuse inside. The label on the front has someone else's name.",
  memoryGate:{q:"'The protective privilege ends where the public peril begins.' Which case?",o:['TARASOFF','JAFFEE V. REDMOND','WYATT V. STICKNEY'],w:"Tarasoff v. Regents of the University of California."}}),
 records:R('svInkwellSteps',{q:"What compels a counselor to release records, even without client consent?",
  pieces:[{t:'A COURT ORDER SIGNED BY A JUDGE',ok:1},{t:'A SUBPOENA ALONE',why:"A subpoena must be answered, not automatically obeyed. Consult first."},{t:'A PHONE CALL FROM POLICE',why:"Not without legal authority."},{t:"THE CLIENT'S EMPLOYER",why:"No."}],
  w:"A court order compels disclosure. A subpoena must be answered, but you consult, notify the client and may assert privilege.",
  redObject:"Silver footprints across the floor, still glowing. Whoever walked here documented every step.",
  memoryGate:{q:"A parent asks for a 15-year-old's counseling records. Who usually holds the legal right?",o:['THE PARENT OR GUARDIAN','THE COUNSELOR','THE SCHOOL'],w:"Parents usually hold minors' records rights, though state laws vary."}}),
 tapes:R('svAssentLatch',{q:"Which belongs in informed consent?",
  pieces:[{t:'LIMITS OF CONFIDENTIALITY',ok:1},{t:"THE COUNSELOR'S HOME ADDRESS",why:"No."},{t:'A GUARANTEE OF A CURE',why:"Never promise outcomes."},{t:"THE COUNSELOR'S RELIGION",why:"Not required."}],
  w:"Informed consent covers purpose, risks, fees, limits of confidentiality and the right to end counseling.",
  redObject:"A tape recorder with two locks: a big brass bolt outside, a tiny latch inside. Both have to turn.",
  memoryGate:{q:"Informed consent isn't one signature. What is it?",o:['AN ONGOING PROCESS','A ONE-TIME FORM','A VERBAL PROMISE'],w:"Consent is revisited throughout counseling."}}),
 presses:R('svSpotlightBars',{q:"A reporter calls asking whether a celebrity is your client. What do you say?",
  pieces:[{t:'I CAN NEITHER CONFIRM NOR DENY',ok:1},{t:"YES, BUT I CAN'T SAY MORE",why:"Confirming is already a breach."},{t:'ONLY OFF THE RECORD',why:"There's no 'off the record' for a client's identity."},{t:"I'LL CALL BACK WITH DETAILS",why:"The details aren't yours to share."}],
  w:"Even confirming someone is a client breaks confidentiality.",
  redObject:"A camera flash frozen mid-burst. Black bars cover every face in the photo.",
  memoryGate:{q:"Speaking to the public, ACA asks counselors to base what they say on...?",o:['PROFESSIONAL LITERATURE AND PRACTICE','PERSONAL OPINION','CLIENT STORIES'],w:"ACA C.6.c: public statements rest on accepted professional knowledge."}}),
 /* ---------- The Lines ---------- */
 servers:R('svAlcoveRecharge',{q:"A counselor's religious beliefs conflict with her client's goals for a same-sex relationship. What does the ACA Code require?",
  pieces:[{t:'SET HER VALUES ASIDE AND KEEP SERVING',ok:1},{t:'REFER THE CLIENT FOR THAT REASON',why:"Referral based only on the counselor's values isn't allowed (A.11.b)."},{t:'SHARE HER BELIEFS OPENLY',why:"That's values imposition."},{t:'END COUNSELING RIGHT AWAY',why:"That's abandonment."}],
  w:"ACA A.4.b and A.11.b: don't impose values, and don't refer only because of your own values. Seek training if needed.",
  redObject:"A lantern that dims each time you lean toward your own reflection. It recharges in the quiet.",
  memoryGate:{q:"A counselor sets her own beliefs aside to serve the client's goals. What is it called?",o:['BRACKETING','PROJECTION','COUNTERTRANSFERENCE'],w:"Bracketing values."}}),
 gala:R('svToolRackLeave',{q:"A counselor trained only with adults is asked to start play therapy with a 5-year-old. What should she do?",
  pieces:[{t:'GET TRAINING AND SUPERVISION, OR REFER',ok:1},{t:'LEARN AS SHE GOES',why:"Practicing outside competence is unethical."},{t:'READ ONE BOOK, THEN BEGIN',why:"Competence takes education, training and supervised experience."},{t:'REFUSE ALL CHILDREN FOREVER',why:"She can build competence."}],
  w:"ACA C.2.a: practice within your competence, based on education, training, supervised experience and credentials.",
  redObject:"A surgical saw left on the rack, still in its plastic. Someone knew better than to pick it up.",
  memoryGate:{q:"A counselor too stressed or ill to practice safely is...?",o:['IMPAIRED','INCOMPETENT','UNLICENSED'],w:"Impairment: step back until it's safe (C.2.g)."}}),
 videocall:R('svFaceDownPhone',{q:"A counselor wants to see a client by video who lives in another state. What must she check first?",
  pieces:[{t:"LICENSURE LAWS IN THE CLIENT'S STATE",ok:1},{t:"ONLY HER OWN STATE'S LAWS",why:"The client's location usually governs."},{t:'NOTHING: VIDEO HAS NO BORDERS',why:"Laws still apply."},{t:"THE CLIENT'S INTERNET SPEED",why:"Important, but not first."}],
  w:"ACA H.1.b: counselors follow the laws of both their own and the client's location.",
  redObject:"A glowing phone, face down on the water. Every ripple it makes reaches someone.",
  memoryGate:{q:"A current client sends a friend request to your personal page. ACA says...?",o:['DECLINE: NO PERSONAL VIRTUAL RELATIONSHIPS','ACCEPT IT QUIETLY','ACCEPT, BUT NEVER POST'],w:"ACA H.6: keep professional and personal social media separate."}}),
 rooftop:R('svUnboltedBack',{q:"A counselor leaves on a long trip without telling clients or arranging coverage. What is this?",
  pieces:[{t:'ABANDONMENT',ok:1},{t:'APPROPRIATE TERMINATION',why:"Termination is planned and discussed."},{t:'A BOUNDARY EXTENSION',why:"Unrelated."},{t:'SELF-CARE',why:"Self-care doesn't excuse leaving clients without coverage."}],
  w:"ACA A.11: never abandon clients. Arrange coverage, and terminate with referrals when counseling no longer helps.",
  redObject:"An entrance door with the bolt drawn back. Nobody locked you in. Nobody ever could.",
  memoryGate:{q:"A client may end counseling whenever she chooses. Which principle protects that?",o:['AUTONOMY','FIDELITY','JUSTICE'],w:"Autonomy: the client's right to choose."}}),
 /* ---------- The Hearing ---------- */
 vvault:R('svPeerChime',{q:"A colleague posts vague but recognizable client stories online. When it's appropriate, what comes first?",
  pieces:[{t:'TALK WITH THE COLLEAGUE DIRECTLY',ok:1},{t:'REPORT TO THE BOARD AT ONCE',why:"You report if informal talk fails or harm is serious. Start informally when you can."},{t:"IGNORE IT; NOT YOUR CLIENT",why:"You're obligated to act."},{t:'POST A WARNING ONLINE',why:"Public shaming isn't resolution."}],
  w:"ACA I.2.a: try informal resolution first when appropriate; report if it fails or harm is substantial.",
  redObject:"A small brass chime behind two-way glass. Ring it gently, and the stumbling figure on the other side looks up.",
  memoryGate:{q:"Supervisors who keep an unfit trainee out of the field are doing what?",o:['GATEKEEPING','DUAL RELATING','CONSULTING'],w:"Gatekeeping protects future clients."}}),
 fogstairs:R('svRoleLensSlide',{q:"Load the first four steps of an ethical decision-making model in order.",
  pieces:[{t:'IDENTIFY THE PROBLEM',n:0},{t:'APPLY THE CODE OF ETHICS',n:1},{t:"DETERMINE THE DILEMMA'S NATURE",n:2},{t:'GENERATE POSSIBLE ACTIONS',n:3}],
  n:"Know what the problem is before you reach for the code.",
  w:"Forester-Miller and Davis: identify the problem, apply the code, determine the dilemma's nature, generate actions, consider consequences, evaluate, implement.",
  redObject:"Three lenses on a tray: TEACHER, COUNSELOR, CONSULTANT. Each shows a different staircase through the fog.",
  memoryGate:{q:"Is it fair? Would I want it public? Would I do the same for others? Stadler's three tests are...?",o:['JUSTICE, PUBLICITY, UNIVERSALITY','AUTONOMY, FIDELITY, VERACITY','RISK, BENEFIT, COST'],w:"Stadler's tests of justice, publicity and universality."}}),
 statues:R('svTwinGoldLift',{q:"Which principle means 'do no harm'?",
  pieces:[{t:'NONMALEFICENCE',ok:1},{t:'BENEFICENCE',why:"That's doing good."},{t:'JUSTICE',why:"That's fairness."},{t:'FIDELITY',why:"That's keeping promises."}],
  w:"Nonmaleficence: avoid harm.",
  redObject:"Two gold lifts, one lit, one in shadow. The counterweights are split exactly even.",
  memoryGate:{q:"Doing good and actively promoting the client's welfare. Which principle?",o:['BENEFICENCE','NONMALEFICENCE','FIDELITY'],w:"Beneficence."}}),
 hearing:R('svRenewScroll',{q:"What must a client prove in a malpractice claim?",
  pieces:[{t:'DUTY, BREACH, HARM, AND CAUSE',ok:1},{t:'ONLY THAT SHE IS UNHAPPY',why:"Dissatisfaction isn't malpractice."},{t:'ONLY A BREACH OF THE CODE',why:"Harm and causation are needed too."},{t:'ONLY THAT HARM HAPPENED',why:"Duty, breach and cause are needed too."}],
  w:"Malpractice: a duty existed, the standard of care was breached, harm occurred, and the breach caused it.",
  redObject:"A terms panel that keeps dissolving. Every time the light changes, it has to be read again.",
  memoryGate:{q:"Duty, breach, harm, cause: the client sues. What is the claim?",o:['MALPRACTICE','LIBEL','BATTERY'],w:"Malpractice is professional negligence."}})
});
})();

;

/* ===== sv_questions_wing5.js ===== */
/* Her Wing 5 questions (exact), then the adapter. */
const SV_QUESTIONS_WING5 = [
  {
    id: "w5_q1",
    type: "mcq",
    prompt: "Which 1963 federal act unlocked the asylum gates, shifted care into community mental health centers, and sparked modern counselor licensing standards?",
    options: [
      "Health Insurance Portability and Accountability Act (HIPAA)",
      "Community Mental Health Act of 1963",
      "Workforce Innovation and Opportunity Act (WIOA)",
      "Mental Health Parity and Addiction Equity Act (MHPAEA)"
    ],
    answer: 1
  },
  {
    id: "w5_q2",
    type: "mcq",
    prompt: "After closing a client's file, how long does the NBCC Code of Ethics bar a counselor from stepping into a dual relationship with that former client (unless state law demands even longer)?",
    options: ["6 months", "1 year", "2 years", "10 years"],
    answer: 2
  },
  {
    id: "w5_q3",
    type: "mcq",
    prompt: "When an insurer's pneumatic tube demands documentation for reimbursement, what line separates permitted disclosure from protected privacy?",
    options: [
      "Share the minimum necessary (such as diagnosis and treatment plan objectives), but withhold intimate session process notes",
      "Send full process notes so the insurer can verify session quality",
      "Under the HIPAA Security Rule, no electronic records may ever be sent to insurers",
      "Share only the client’s Social Security number without a diagnosis"
    ],
    answer: 0
  },
  {
    id: "w5_q4",
    type: "matching",
    prompt: "Six chapters of the 2014 ACA Code of Ethics lie open on the hearing table. Match each section to the ground it guards:",
    pairs: [
      { left: "Section A", right: "The Counseling Relationship" },
      { left: "Section B", right: "Confidentiality and Privacy" },
      { left: "Section C", right: "Professional Responsibility" },
      { left: "Section E", right: "Evaluation, Assessment, and Interpretation" },
      { left: "Section F", right: "Supervision, Training, and Teaching" },
      { left: "Section G", right: "Research and Publication" }
    ]
  },
  {
    id: "w5_q5",
    type: "mcq",
    prompt: "A client collapses mid-session and paramedics rush the booth without signed release forms on file. What may the counselor ethically disclose to save their life?",
    options: [
      "Nothing at all under any circumstances",
      "The client’s full childhood trauma history and therapy goals",
      "Only what is needed for medical care: the client’s name, how they collapsed, and any relevant physical conditions",
      "Every diagnosis in the client’s chart plus family history"
    ],
    answer: 2
  },
  {
    id: "w5_q6",
    type: "mcq",
    prompt: "In what year was CACREP founded to accredit counseling programs across the field?",
    options: ["1963", "1981", "1996"],
    answer: 1
  },
  {
    id: "w5_q7",
    type: "mcq",
    prompt: "A counselor forces a competent adult client to see a psychiatrist before continuing therapy, overriding her informed choice 'for her own good.' Which Kitchener principle is subordinated, and to which?",
    options: [
      "Autonomy is overridden by the counselor's view of beneficence",
      "Nonmaleficence is overridden by justice",
      "Fidelity is overridden by veracity",
      "Justice is overridden by autonomy",
      "Beneficence is overridden by nonmaleficence"
    ],
    answer: 0
  },
  {
    id: "w5_q8",
    type: "mcq",
    prompt: "Which federal shield guards federally funded substance-use treatment programs so strictly that staff cannot even confirm a person is a client without specific consent?",
    options: [
      "Mental Health Parity and Addiction Equity Act (MHPAEA)",
      "Health Insurance Portability and Accountability Act (HIPAA) Security Rule",
      "42 CFR Part 2",
      "Community Mental Health Act of 1963"
    ],
    answer: 2
  },
  {
    id: "w5_q9",
    type: "mcq",
    prompt: "An opposing divorce attorney's letter lands on your desk demanding an adult client's records without a judge's signature. What is your first move?",
    options: [
      "Fax the records immediately to avoid legal penalties",
      "Write back asking the attorney why they need the records",
      "Consult with a supervisor or legal representative and document the consultation before taking action",
      "Release only the diagnosis and session dates"
    ],
    answer: 2
  },
  {
    id: "w5_q10",
    type: "mcq",
    prompt: "When the outer guardian bolt turns, who requires the smaller interior latch known as assent?",
    options: [
      "With minor clients or individuals unable to provide legal consent",
      "With court-mandated adult clients",
      "With clients receiving distance counseling"
    ],
    answer: 0
  },
  {
    id: "w5_q11",
    type: "matching",
    prompt: "Six brass plaques gleam inside the Ethics Board vault. Match each ethical or supervisory term to its exact meaning:",
    pairs: [
      { left: "Privileged Communication", right: "Legal protection, held by the client, that shields confidential communications from disclosure in court" },
      { left: "Bernard's Discrimination Model", right: "Three supervision skill foci (intervention, conceptualization, personalization) and three supervisor roles (teacher, counselor, consultant)" },
      { left: "Stoltenberg's IDM Level 2", right: "Supervisee stage characterized by conflict/fluctuation between dependence and autonomy" },
      { left: "Veracity", right: "The practice of complete truthfulness with clients and families" },
      { left: "Fidelity", right: "Honoring promises and commitments made to a client" },
      { left: "Licensure vs. Certification", right: "State legal credential required to practice vs. non-governmental recognition (e.g., NCC)" }
    ]
  },
  {
    id: "w5_q12",
    type: "mcq",
    prompt: "Which chapter of the 2014 ACA Code of Ethics governs the glowing glass of distance counseling, technology, and social media?",
    options: ["Section B", "Section D", "Section F", "Section H"],
    answer: 3
  }
];

/* ---- adapter (Claude): places her questions into Wing 5 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces). */
(function(){
  const Q={};SV_QUESTIONS_WING5.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    greenroom:{replace:1,r:[mcq(Q.w5_q5),pair(Q.w5_q4,1),pair(Q.w5_q11,0)]},
    tapes:    {replace:1,r:[mcq(Q.w5_q10),mcq(Q.w5_q8),pair(Q.w5_q4,5)]},
    statues:  {replace:1,r:[mcq(Q.w5_q7),pair(Q.w5_q11,3),pair(Q.w5_q11,4)]},
    hearing:  {replace:1,r:[mcq(Q.w5_q1),mcq(Q.w5_q6),pair(Q.w5_q11,5)]},
    afterparty:{r:[mcq(Q.w5_q2)]},
    records:  {r:[mcq(Q.w5_q3),mcq(Q.w5_q9)]},
    rooftop:  {r:[pair(Q.w5_q4,0)]},
    gala:     {r:[pair(Q.w5_q4,2)]},
    presses:  {r:[pair(Q.w5_q4,3)]},
    vvault:   {r:[pair(Q.w5_q4,4),pair(Q.w5_q11,2)]},
    fogstairs:{r:[pair(Q.w5_q11,1)]},
    videocall:{r:[mcq(Q.w5_q12)]}
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room].r,!!PLAN[room].replace);
})();

;

/* ===== mirror_wing6_night_shift.js ===== */
/* Her Night Shift riddles (exact), then the adapter. */
const MIRROR_RIDDLES_NIGHT_SHIFT = {
  "Parsons’s Trait-and-Factor Theory": "Slide the prism between who you are and what the diner needs; where the two shadows meet, a bridge appears.",
  "Holland’s RIASEC Differentiation & Consistency": "Six stations hiss on the jukebox at once—mute the opposites until two neighbors ring clear enough to climb.",
  "Holland’s Congruence": "When the shape of the worker matches the shape of the booth, the gear stops grinding.",
  "Anne Roe’s Career Theory": "Adjust the diner thermostat—cold, smothering, or warm—and watch which counter the silhouettes drift toward.",
  "Super’s Life-Space Rainbow": "Five neon arches share one fuse box; crank one role to full bright and the rest of the ceiling goes dark.",
  "Super’s Archway Model": "Two stone pillars hold up the diner's sign—one carved from what's inside your chest, one from the labor market outside—and 'You' is the keystone.",
  "Career Adaptability (Super)": "The old timetable called it 'growing up,' until workers in their fifties proved the route bends without an age limit.",
  "Super’s Disengagement Stage": "The late-shift sign used to say 'Decline,' before they repainted it to mean simply stepping off the line.",
  "Super’s Nine Life Roles & Four Theaters": "Nine hats hanging on the coatrack, worn across four different stages—from the kitchen table to the factory floor.",
  "Social Cognitive Career Theory / Outcome Expectations": "The railcar has plenty of steam, yet it sits idle because someone painted a brick wall on the glass ahead.",
  "Krumboltz’s Planned Happenstance": "The best job on the board wasn't posted—it walked in during a rainstorm and spilled coffee on your map.",
  "Gottfredson’s Circumscription & Compromise": "First you measure who's biggest, then who wears the apron, then what the neighborhood respects—before you ever ask what you want.",
  "Schein’s Career Anchors": "Drop the heavy iron anchor off the raft so the rising flood stops you right at the vent.",
  "Savickas’s Career Construction": "Three film reels show disconnected shifts; slide them together until one life story crosses the wall.",
  "Aptitude vs. Interest vs. Work Value": "You’ve got the hands to build it, the curiosity to try it, and the paycheck you refuse to trade—sort which is which.",
  "Bandura’s Self-Efficacy / Mastery Experiences": "Each small landing you stick makes the next gap look a foot shorter.",
  "CIP / CASVE Cycle": "Name the gap, break down the parts, weigh the options, choose, and act—the diner’s five-step order ticket.",
  "Gelatt’s Positive Uncertainty": "Keep half your brain on the ledger and half on your gut—fog on the highway doesn't mean you shouldn't drive.",
  "Undecided (State) vs. Indecisiveness (Trait)": "One customer just needs the menu; the other has read every menu in town and still can't order.",
  "Hidden Job Market (~80% unadvertised)": "Four out of five tables in this city aren't on the printed directory—you only hear about them from the regulars.",
  "Compensatory vs. Spillover Theory of Leisure": "Do you spend your Sunday painting to escape the ledger, or do you bring the ledger home for fun?",
  "Identity Tension Line (Dual-Career Couples)": "Cross the chalk line on the kitchen floor—trade the wrench for the broom—and watch who flinches first."
};

/* ---- adapter (Claude): her riddles, by Night Shift / career room ---- */
(function(){const R=MIRROR_RIDDLES_NIGHT_SHIFT,PLAN={
 "parsonsdesk": [
  "Parsons’s Trait-and-Factor Theory"
 ],
 "riasec": [
  "Holland’s RIASEC Differentiation & Consistency"
 ],
 "zodiacdome": [
  "Holland’s Congruence"
 ],
 "spices": [
  "Anne Roe’s Career Theory",
  "Gelatt’s Positive Uncertainty"
 ],
 "rainbow": [
  "Super’s Life-Space Rainbow",
  "Super’s Nine Life Roles & Four Theaters"
 ],
 "quiltloop": [
  "Super’s Archway Model",
  "Compensatory vs. Spillover Theory of Leisure"
 ],
 "sunrise": [
  "Career Adaptability (Super)",
  "Super’s Disengagement Stage"
 ],
 "deliveryrun": [
  "Social Cognitive Career Theory / Outcome Expectations",
  "Bandura’s Self-Efficacy / Mastery Experiences"
 ],
 "clawmachine": [
  "Krumboltz’s Planned Happenstance"
 ],
 "careerfile": [
  "Gottfredson’s Circumscription & Compromise"
 ],
 "seesaw": [
  "Schein’s Career Anchors"
 ],
 "jukebox": [
  "Savickas’s Career Construction"
 ],
 "dishpit": [
  "Aptitude vs. Interest vs. Work Value"
 ],
 "pyramid": [
  "CIP / CASVE Cycle",
  "Undecided (State) vs. Indecisiveness (Trait)"
 ],
 "corkboard": [
  "Hidden Job Market (~80% unadvertised)"
 ],
 "loadingdock": [
  "Identity Tension Line (Dual-Career Couples)"
 ]
};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k=>R[k]).filter(Boolean);SVR_RIDDLES(out)})();

;

/* ===== sv_wing6.js ===== */
/* OUTLIER · Second viewing · Wing 6: The Night Shift (17 replay rooms, 14 mechanics).
   nightpour stays run-1 (no case file). Her Night Shift riddles stay in 16 rooms (no redObject there). */
(function(){
const M={
 svFutureCoat:     {behavior:'mirrorStep',      color:'#9bb7d4',tip:"In the rainy window, the man in the coat moves ten seconds ahead of you. Follow his reflection to the right answer."},
 svHexagonStep:    {behavior:'beamMix',         color:'#ffd166',tip:"Six tiles around a hexagon. Load them in order, each beside the last; leap across and the bridge shorts out. Then pull the switch."},
 svEqualizerPeaks: {behavior:'tetherPull',      color:'#7fcfa0',params:{need:260},tip:"An equalizer wall of sliders. Grab the right one and walk back to raise its peak while the rest stay low."},
 svBucketCatch:    {behavior:'weightDrop',      color:'#ff8fab',tip:"Somewhere up there, a wall is about to give. Climb up and knock the right key down onto the plate. Be ready."},
 svDoorPropStool:  {behavior:'timeRewind',      color:'#d9a066',params:{window:105},tip:"The doorways narrow and lock one by one. Start the clock; each door opens for a moment. Prop the right one while it's open."},
 svFiveFuseBalance:{behavior:'beamMix',         color:'#ff6bd5',tip:"One generator, five neon roles. Load the right three without blowing the fuse, then pull the switch."},
 svPaintAlleyJump: {behavior:'springLaunch',    color:'#c8f07a',params:{height:300},tip:"The gear work made you heavy. In the paint-splattered alley your jump comes back. Ride a spring and touch the right answer."},
 svCoatrackPad:    {behavior:'gravityInvert',   color:'#e8e2d0',params:{period:250},tip:"You brought the order pad outside, and the park keeps turning into the diner. When the room turns over, be under the right answer."},
 svChalkTrade:     {behavior:'cadenceKnock',    color:'#f4c7a1',params:{beat:66},tip:"Your partner's silhouette crosses the chalk line as you do. Knock three times on the right door, each on the beat, to trade sides cleanly."},
 svFogHeadlights:  {behavior:'gazeStealth',     color:'#fff3b0',params:{speed:.012},tip:"The headlights reach three feet into the fog. In the beam, hold still. Take the answer when the light swings away."},
 svDumpsterHatch:  {behavior:'shadowTrace',     color:'#9be7ff',params:{hold:125},tip:"Four front doors are bricked up. Follow the cook's shadow to the unlit hatch, and stand still until yours fills the right outline."},
 svSplicedFilm:    {behavior:'conveyorSync',    color:'#b28bff',params:{speed:1.7},tip:"Broken film strips feed through the projector. Pull the lever as the right frame passes the lamp."},
 svPrismFit:       {behavior:'beamMix',         color:'#8fd3ff',tip:"A reasoning prism belongs between the worker and the counter. Carry the right one into the slot, then pull the switch."},
 svClimateVents:   {behavior:'temperatureShift',color:'#ffb26b',params:{melt:150},tip:"Carry the thermostat lamp. Hold it still by the right answer until the climate shifts and the silhouettes move."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- Demo: The Night Shift ---------- */
 riasec:R('svHexagonStep',{q:"Load Holland's hexagon in order, starting from R.",
  pieces:[{t:'REALISTIC',n:0},{t:'INVESTIGATIVE',n:1},{t:'ARTISTIC',n:2},{t:'SOCIAL',n:3},{t:'ENTERPRISING',n:4},{t:'CONVENTIONAL',n:5}],
  n:"Neighbors on the hexagon are most alike.",
  w:"RIASEC around the hexagon: neighbors are most alike (consistency); opposite corners least.",
  memoryGate:{q:"Opposite corners of the hexagon. Which pair is least alike?",o:['REALISTIC AND SOCIAL','REALISTIC AND INVESTIGATIVE','SOCIAL AND ENTERPRISING'],w:"R and S sit opposite each other."}}),
 spices:R('svClimateVents',{q:"Anne Roe said a child raised in a warm, accepting home tends to choose work that is...?",
  pieces:[{t:'ORIENTED TOWARD PEOPLE',ok:1},{t:'ORIENTED TOWARD THINGS',why:"Roe linked that to cold or rejecting homes."},{t:'RANDOM',why:"Roe tied choice to early needs."},{t:'ALWAYS HIGH PRESTIGE',why:"Level depends on ability and background, not warmth."}],
  w:"Roe: the early parent-child climate shapes needs, which steer people toward or away from working with people.",
  memoryGate:{q:"Eight fields and six levels. Whose classification?",o:['ROE','HOLLAND','SUPER'],w:"Anne Roe's fields-by-levels."}}),
 rainbow:R('svFiveFuseBalance',{q:"Load three of Super's life roles.",
  pieces:[{t:'CHILD',ok:1},{t:'WORKER',ok:1},{t:'LEISURITE',ok:1},{t:'DIAGNOSTICIAN',why:"Not a life role."},{t:'LANDLORD',why:"Not one of Super's roles."}],
  w:"Super's Life-Career Rainbow: child, student, leisurite, citizen, worker, spouse, homemaker, parent and pensioner, across the life stages.",
  memoryGate:{q:"Growth, exploration, establishment, maintenance, and the last stage is...?",o:['DISENGAGEMENT','STAGNATION','CRYSTALLIZATION'],w:"Super's fifth stage, once called decline."}}),
 /* ---------- Graveyard Shift ---------- */
 clawmachine:R('svBucketCatch',{q:"Krumboltz says a counselor should help clients...?",
  pieces:[{t:'TURN CHANCE EVENTS INTO CHANCES',ok:1},{t:'ELIMINATE ALL UNCERTAINTY',why:"Krumboltz embraces uncertainty."},{t:'CHOOSE ONE CAREER FOREVER',why:"He sees careers as ongoing learning."},{t:'IGNORE UNPLANNED EVENTS',why:"Unplanned events are the point."}],
  w:"Planned happenstance: curiosity, persistence, flexibility, optimism and risk-taking turn chance into opportunity.",
  memoryGate:{q:"Genetics, environment, learning experiences, task approach skills. Whose social learning theory of career?",o:['KRUMBOLTZ','GINZBERG','PARSONS'],w:"Krumboltz's SLTCDM."}}),
 dishpit:R('svEqualizerPeaks',{q:"Which tells you what a client could learn to do well?",
  pieces:[{t:'AN APTITUDE TEST',ok:1},{t:'AN INTEREST INVENTORY',why:"That shows what she likes."},{t:'A VALUES SCALE',why:"That shows what matters to her."},{t:'A PERSONALITY TYPE',why:"That's style, not ability."}],
  w:"Aptitude is potential ability; interests are likes; values are what matters.",
  memoryGate:{q:"Test her now to see what she's already mastered. Which kind of test?",o:['ACHIEVEMENT','APTITUDE','INTEREST'],w:"Achievement tests measure learning so far."}}),
 pyramid:R('svFogHeadlights',{q:"In the CIP pyramid, what sits at the top?",
  pieces:[{t:'EXECUTIVE PROCESSING',ok:1},{t:'SELF-KNOWLEDGE',why:"That's the base, with occupational knowledge."},{t:'CASVE DECISION SKILLS',why:"That's the middle."},{t:'OCCUPATIONAL KNOWLEDGE',why:"That's the base."}],
  w:"CIP: knowledge (self and occupations) at the base, the CASVE decision cycle in the middle, executive processing (thinking about thinking) at the top.",
  memoryGate:{q:"Communication, Analysis, Synthesis, Valuing, and the last letter is...?",o:['EXECUTION','EVALUATION','EXPLORATION'],w:"CASVE ends in Execution."}}),
 seesaw:R('svCoatrackPad',{q:"In the Theory of Work Adjustment, the worker's satisfaction plus the employer's satisfaction predicts...?",
  pieces:[{t:'TENURE: STAYING IN THE JOB',ok:1},{t:'SALARY',why:"Not the outcome the theory names."},{t:'CAREER MATURITY',why:"That's Super."},{t:'CONGRUENCE',why:"That's Holland."}],
  w:"Dawis and Lofquist: satisfaction (the worker) and satisfactoriness (the employer) predict tenure.",
  memoryGate:{q:"Work stress spills home, and home spills back. Which leisure theory?",o:['SPILLOVER','COMPENSATORY','CONGRUENCE'],w:"Spillover: leisure mirrors work."}}),
 jukebox:R('svSplicedFilm',{q:"Savickas's career construction mostly asks clients to...?",
  pieces:[{t:'TELL THEIR LIFE STORIES',ok:1},{t:'TAKE AN APTITUDE TEST',why:"Tests aren't the center."},{t:'MATCH TRAITS TO JOBS',why:"That's Parsons."},{t:'RANK THEIR RIASEC CODES',why:"That's Holland."}],
  w:"Career construction: life themes, career adaptability and the career story interview.",
  memoryGate:{q:"Concern, control, curiosity, confidence. Savickas's four...?",o:['ADAPTABILITIES','ANCHORS','STAGES'],w:"The four career adaptabilities."}}),
 /* ---------- Last Call ---------- */
 deliveryrun:R('svPaintAlleyJump',{q:"SCCT says interests grow mainly from...?",
  pieces:[{t:'SELF-EFFICACY AND EXPECTED OUTCOMES',ok:1},{t:'RIASEC TYPE ALONE',why:"That's Holland."},{t:'BIRTH ORDER',why:"That's Adler."},{t:'PARENTAL WARMTH',why:"That's Roe."}],
  w:"Lent, Brown and Hackett: self-efficacy and outcome expectations shape interests, goals and actions, filtered by barriers and supports.",
  memoryGate:{q:"Each small success makes the next gap look shorter. Which source of self-efficacy is strongest?",o:['MASTERY EXPERIENCES','VERBAL PERSUASION','VICARIOUS LEARNING'],w:"Bandura: mastery experiences."}}),
 corkboard:R('svDumpsterHatch',{q:"About how many jobs are never advertised?",
  pieces:[{t:'ABOUT 80%',ok:1},{t:'ABOUT 10%',why:"Far more than that."},{t:'ABOUT 50%',why:"Higher."},{t:'NONE',why:"Most are filled through networks."}],
  w:"The hidden job market: most openings are filled through networking and referrals.",
  memoryGate:{q:"Job outlook, pay and training, published by the Bureau of Labor Statistics. Which handbook?",o:['THE OCCUPATIONAL OUTLOOK HANDBOOK','O*NET','THE DOT'],w:"The OOH."}}),
 loadingdock:R('svChalkTrade',{q:"Both partners pursue demanding careers and struggle over home duties. What are they?",
  pieces:[{t:'A DUAL-CAREER COUPLE',ok:1},{t:'A DUAL-EARNER COUPLE',why:"Dual-earner means jobs, not careers both are committed to."},{t:'DISPLACED HOMEMAKERS',why:"That's someone returning to work after years at home."},{t:'ENCORE CAREERISTS',why:"That's a second career later in life."}],
  w:"Dual-career couples are both committed to careers and must negotiate roles at home.",
  memoryGate:{q:"An invisible barrier keeps women and minorities from the top jobs. What is it?",o:['THE GLASS CEILING','THE MOMMY TRACK','ROLE SALIENCE'],w:"The glass ceiling."}}),
 sunrise:R('svFutureCoat',{q:"Ginzberg first called occupational choice irreversible. What did he say later?",
  pieces:[{t:"IT'S LIFELONG AND OPEN-ENDED",ok:1},{t:'IT ENDS AT 21',why:"He revised that."},{t:"PARENTS DECIDE IT",why:"Not his view."},{t:"IT'S RANDOM",why:"No."}],
  w:"Ginzberg revised his theory: choice is a lifelong process, not fixed in early adulthood.",
  memoryGate:{q:"Exploration, crystallization, specification: these substages sit inside which Ginzberg period?",o:['REALISTIC','TENTATIVE','FANTASY'],w:"The realistic period."}}),
 /* ---------- The Planetarium ---------- */
 zodiacdome:R('svHexagonStep',{tip:"Six tiles, one hexagon. Carry the right tile into the slot, then pull the switch.",
  q:"A Social-type counselor works in a Social setting. What does Holland call this?",
  pieces:[{t:'CONGRUENCE',ok:1},{t:'DIFFERENTIATION',why:"That's a clear peak in one or two types."},{t:'CONSISTENCY',why:"That's how close her top types sit on the hexagon."},{t:'IDENTITY',why:"That's clarity of goals and self."}],
  w:"Congruence: the fit between a person's type and the environment.",
  memoryGate:{q:"A profile with one or two clear peaks and the rest low. Which Holland idea?",o:['DIFFERENTIATION','CONGRUENCE','CONSISTENCY'],w:"Differentiation."}}),
 parsonsdesk:R('svPrismFit',{q:"Parsons's three steps: know yourself, know the world of work, and...?",
  pieces:[{t:'TRUE REASONING BETWEEN THEM',ok:1},{t:'FOLLOW YOUR PASSION',why:"Not Parsons."},{t:'TAKE THE FIRST OFFER',why:"No."},{t:'ASK YOUR PARENTS',why:"No."}],
  w:"Parsons (1909): self-knowledge, occupational knowledge, true reasoning.",
  memoryGate:{q:"1909, Boston, the Vocations Bureau. Who is the father of vocational guidance?",o:['FRANK PARSONS','JOHN HOLLAND','DONALD SUPER'],w:"Frank Parsons."}}),
 mbtiwire:R('svFutureCoat',{q:"Which MBTI pair describes how a person prefers to take in information?",
  pieces:[{t:'SENSING VS. INTUITION',ok:1},{t:'THINKING VS. FEELING',why:"That's how you decide."},{t:'EXTRAVERSION VS. INTROVERSION',why:"That's where your energy comes from."},{t:'JUDGING VS. PERCEIVING',why:"That's how you deal with the outer world."}],
  w:"MBTI: E/I energy, S/N information, T/F decisions, J/P lifestyle: 16 types.",
  redObject:"A coat on a hook, still dripping. In its pocket, a card with four letters you'd never choose.",
  memoryGate:{q:"The MBTI grew from whose theory of psychological types?",o:['JUNG','FREUD','ADLER'],w:"Carl Jung."}}),
 quiltloop:R('svPaintAlleyJump',{q:"Which leisure theory says people pick hobbies that make up for what their jobs lack?",
  pieces:[{t:'COMPENSATORY',ok:1},{t:'SPILLOVER',why:"That's leisure that mirrors work."},{t:'CONGRUENCE',why:"That's Holland."},{t:'CIRCUMSCRIPTION',why:"That's Gottfredson."}],
  w:"Compensatory: leisure fills the needs work doesn't meet. Spillover: leisure looks like work.",
  memoryGate:{q:"How important a role is to you, in Super's word?",o:['ROLE SALIENCE','CONGRUENCE','TENURE'],w:"Role salience."}}),
 careerfile:R('svDoorPropStool',{q:"When choices narrow, Gottfredson says people give up interests first and protect...?",
  pieces:[{t:'SEX-TYPE',ok:1},{t:'INTERESTS',why:"Those go first."},{t:'PRESTIGE',why:"That's given up before sex-type."},{t:'SALARY',why:"Not one of her criteria."}],
  w:"Gottfredson's compromise: interests go first, then prestige; sex-type is protected most.",
  memoryGate:{q:"Size and power, sex roles, social value, the inner self: four stages of...?",o:['CIRCUMSCRIPTION','COMPROMISE','CRYSTALLIZATION'],w:"Circumscription."}})
});
})();

;

/* ===== sv_questions_wing6.js ===== */
/* Her Wing 6 questions (exact), then the adapter. */
const SV_QUESTIONS_WING6 = [
  {
    id: "w6_q1",
    type: "mcq",
    prompt: "Along Donald Super's vocational timetable (roughly ages 18–21), which task narrows a tentative direction into a single specific occupational choice?",
    options: ["Crystallization", "Specification", "Implementation", "Stabilization"],
    answer: 1
  },
  {
    id: "w6_q2",
    type: "mcq",
    prompt: "Ginzberg, Ginsburg, Axelrad, and Herma charted occupational choice across three chronological corridors. Name the three periods in order.",
    options: [
      "Growth, Exploration, and Establishment",
      "Fantasy (birth–11), Tentative (11–17), and Realistic (17+)",
      "Precontemplation, Contemplation, and Action",
      "Circumscription, Compromise, and Congruence"
    ],
    answer: 1
  },
  {
    id: "w6_q3",
    type: "mcq",
    prompt: "In Tiedeman and Miller-Tiedeman's decision-making map, which three phases belong to Implementation/Adjustment, and what name did they give the personal reality at the center of self-development?",
    options: [
      "Exploration, Crystallization, Choice; Self-efficacy",
      "Induction, Reformation, Integration; I-power",
      "Communication, Analysis, Synthesis; True reasoning",
      "Fantasy, Tentative, Realistic; Role salience",
      "Awareness, Exploration, Preparation; Career maturity"
    ],
    answer: 1
  },
  {
    id: "w6_q4",
    type: "matching",
    prompt: "Six career instruments sit beside the 3 a.m. diner jukebox. Match each tool or database to what it measures:",
    pairs: [
      { left: "Strong Interest Inventory (SII)", right: "291-question inventory matching interests to Holland types and occupational groups" },
      { left: "Self-Directed Search (SDS)", right: "Self-scored interest inventory based on Holland’s RIASEC for independent clients" },
      { left: "Career Beliefs Inventory (CBI)", right: "Identifies mental barriers, assumptions, and beliefs blocking career action (Krumboltz)" },
      { left: "O*NET", right: "Free federal database of worker attributes and job characteristics that replaced the Dictionary of Occupational Titles" },
      { left: "DiSC Assessment", right: "Groups workplace personality into Dominance, Influence, Steadiness, and Conscientiousness" },
      { left: "SIGI 3 / DISCOVER", right: "Top-of-the-line computer-assisted career guidance systems with extensive assessments" }
    ]
  },
  {
    id: "w6_q5",
    type: "mcq",
    prompt: "John Crites sorted career problems into three diagnostic lenses inside the booth. Which triad forms Crites's career diagnoses?",
    options: [
      "Differential (what), Dynamic (why), and Decisional (how)",
      "Expressed, Manifested, and Tested",
      "Realistic, Investigative, and Artistic",
      "Growth, Maintenance, and Disengagement"
    ],
    answer: 0
  },
  {
    id: "w6_q6",
    type: "mcq",
    prompt: "Forget what a customer claims at the counter—look at their college major, past shifts, and chosen weekend projects. Which type of interest do those actions reveal?",
    options: [
      "What the client verbally reports wanting to do",
      "Scores on a standardized interest inventory",
      "What the client is studying (college major), previous jobs held, and chosen activities",
      "Their parents’ occupational history"
    ],
    answer: 2
  },
  {
    id: "w6_q7",
    type: "mcq",
    prompt: "Along Linda Gottfredson's narrowing corridor (ages 6–8), which criterion causes children to rule out jobs based on sex-type?",
    options: [
      "Orientation to size and power",
      "Orientation to sex roles",
      "Orientation to social valuation",
      "Orientation to internal, unique self"
    ],
    answer: 1
  },
  {
    id: "w6_q8",
    type: "mcq",
    prompt: "Which pairing accurately matches two career theorists to the learning and developmental pioneers who shaped their blueprints?",
    options: [
      "John Krumboltz is to Albert Bandura as David Tiedeman is to Erik Erikson",
      "Donald Super is to Jean Piaget as Anne Roe is to Lawrence Kohlberg",
      "John Holland is to Abraham Maslow as Frank Parsons is to Carl Rogers",
      "Linda Gottfredson is to B.F. Skinner as Mark Savickas is to Sigmund Freud"
    ],
    answer: 0
  },
  {
    id: "w6_q9",
    type: "mcq",
    prompt: "Two stone pillars support Super's Archway Model—one carved from inner needs and aptitudes, one from the labor market outside. What sits at the apex holding both together?",
    options: ["Career adaptability", "Congruence", "The Self of the individual", "Planned happenstance", "Positive uncertainty"],
    answer: 2
  },
  {
    id: "w6_q10",
    type: "mcq",
    prompt: "A diner regular wants to compare his own preferences directly against workers currently employed in ten specific fields using a normed, self-administered inventory. Which tool fits?",
    options: [
      "Career Beliefs Inventory (CBI)",
      "Strong Interest Inventory (SII)",
      "Kuder Occupational Interest Survey (KOIS)",
      "Myers-Briggs Type Indicator (MBTI)"
    ],
    answer: 2
  },
  {
    id: "w6_q11",
    type: "matching",
    prompt: "Six neon signs glow over the Night Shift counter. Match each career pioneer or model to its core mechanism:",
    pairs: [
      { left: "Frank Parsons", right: "Trait-and-factor matching: self-understanding + occupational knowledge + true reasoning" },
      { left: "John Holland", right: "RIASEC hexagon (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) and congruence" },
      { left: "John Krumboltz", right: "Planned happenstance and the Career Beliefs Inventory" },
      { left: "Anne Roe", right: "Field-by-level classification (6 levels, 8 fields) rooted in early parent-child needs" },
      { left: "H.B. Gelatt", right: "Positive Uncertainty—combining rational and intuitive decision-making" },
      { left: "CIP / CASVE Cycle", right: "Sequential problem-solving: Communication, Analysis, Synthesis, Valuing, Execution" }
    ]
  },
  {
    id: "w6_q12",
    type: "mcq",
    prompt: "Across the kitchen chalk line, 'asymmetry of roles' and the 'identity tension line' describe pressures unique to which group?",
    options: [
      "Displaced homemakers",
      "Retirees entering encore careers",
      "Dual-career couples",
      "Workers experiencing technological job obsolescence"
    ],
    answer: 2
  }
];

/* ---- adapter (Claude): places her questions into Wing 6 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces). */
(function(){
  const Q={};SV_QUESTIONS_WING6.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    rainbow:    [mcq(Q.w6_q1)],
    sunrise:    [mcq(Q.w6_q2)],
    pyramid:    [mcq(Q.w6_q3),pair(Q.w6_q11,4)],
    zodiacdome: [pair(Q.w6_q4,0),mcq(Q.w6_q10)],
    riasec:     [pair(Q.w6_q4,1),pair(Q.w6_q11,1)],
    clawmachine:[pair(Q.w6_q4,2),pair(Q.w6_q11,2)],
    corkboard:  [pair(Q.w6_q4,3)],
    mbtiwire:   [pair(Q.w6_q4,4)],
    dishpit:    [pair(Q.w6_q4,5),mcq(Q.w6_q5)],
    careerfile: [mcq(Q.w6_q6),mcq(Q.w6_q7)],
    deliveryrun:[mcq(Q.w6_q8)],
    quiltloop:  [mcq(Q.w6_q9)],
    parsonsdesk:[pair(Q.w6_q11,0)],
    spices:     [pair(Q.w6_q11,3)],
    seesaw:     [pair(Q.w6_q11,5)],
    loadingdock:[mcq(Q.w6_q12)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();

;

/* ===== mirror_wing7_ensemble.js ===== */
/* Her Ensemble riddles (exact), then the adapter. */
const MIRROR_RIDDLES_ENSEMBLE = {
  "Group Screening & Selection": "Check who’s ready at the stage-door peephole before you let all four onto the catwalk at once.",
  "Tuckman’s Stages of Group Development": "Four silhouettes cross the stage: huddled, shoving, marching in time, and lifting each other over the wall.",
  "Tuckman’s Storming Stage (Corey's Transition)": "Act Two begins with elbows out, testing who gets the center mic and whether the director actually knows the blocking.",
  "Tuckman’s Norming Stage": "The static fades, the cues lock in, and the cast agrees on the tempo without looking at the script.",
  "Tuckman’s Adjourning / Termination": "House lights up, folding chairs stacked—grieving the end of a run that can't be rehearsed again.",
  "Dealing with a Monopolizer": "One giant spotlight blinds the whole stage on a single actor—throw a flat in front of it so the others can be seen.",
  "Subgrouping": "Two corners whisper behind closed velvet; pull both cords at once to bring them back to center stage.",
  "Leadership Skill: Blocking": "Drop the heavy velvet between the sparks and the target without turning off the house lights.",
  "Leadership Skill: Linking": "Drag the floor cable from one lonely footlight to the other until their circles become a single walkway.",
  "Group Cohesiveness (Yalom)": "The invisible thread stitching six chairs into a single circle so nobody drops out of the scene.",
  "Yalom’s Catharsis": "The pressure valve finally blows in Act Two—loud, messy, and clearing the air for the rest of the play.",
  "Yalom’s Universality": "You walk onto the stage thinking your script is the only one in print, then hear six strangers reciting your exact lines.",
  "Yalom’s Altruism": "Handing someone else the spotlight heals the actor who forgot they had anything to give.",
  "Yalom’s Instillation of Hope": "Seeing someone in row three who survived Act One makes you believe you'll make it to intermission.",
  "Yalom’s Corrective Recapitulation of the Primary Family Group": "The cast begins arguing like brothers and mothers—and this time, the stage lets you rewrite the ending.",
  "Yalom’s Imitative Behavior": "Watch how the newcomer borrows the lead actor's posture before finding their own.",
  "Yalom’s Interpersonal Learning": "The stage becomes a mirror with twelve angles—you only learn how you sound by watching how the cast reacts.",
  "ASGW Four Group Types": "One group teaches the script, one processes the room, one fixes the deeper wound, and one just gets the set built.",
  "Limits of Confidentiality in Groups": "Tell the audience of one what stays in the theater—and admit you can’t lock the balcony door behind the cast.",
  "Laissez-Faire Leadership Style (Lewin)": "The director drops the clipboard and sits in the back row, leaving the cast to sink or swim on their own.",
  "Authoritarian vs. Democratic Leadership (Lewin)": "One director barks every mark from the booth; the other puts the blocking up to a cast vote."
};

/* ---- adapter (Claude): her riddles, by Ensemble (group) room ---- */
(function(){const R=MIRROR_RIDDLES_ENSEMBLE,PLAN={
 "casting": [
  "Group Screening & Selection",
  "Tuckman’s Stages of Group Development",
  "Yalom’s Instillation of Hope"
 ],
 "storm": [
  "Tuckman’s Storming Stage (Corey's Transition)",
  "Dealing with a Monopolizer"
 ],
 "stagelift": [
  "Tuckman’s Norming Stage",
  "Subgrouping",
  "Group Cohesiveness (Yalom)"
 ],
 "ghostlight": [
  "Tuckman’s Adjourning / Termination"
 ],
 "propsroom": [
  "Leadership Skill: Blocking",
  "Leadership Skill: Linking"
 ],
 "curtain": [
  "Yalom’s Catharsis",
  "Yalom’s Universality"
 ],
 "rolecall": [
  "Yalom’s Altruism",
  "Yalom’s Imitative Behavior"
 ],
 "psychodrama": [
  "Yalom’s Corrective Recapitulation of the Primary Family Group"
 ],
 "johari": [
  "Yalom’s Interpersonal Learning"
 ],
 "costumeshop": [
  "ASGW Four Group Types"
 ],
 "understudy": [
  "Limits of Confidentiality in Groups"
 ],
 "lightbooth": [
  "Laissez-Faire Leadership Style (Lewin)",
  "Authoritarian vs. Democratic Leadership (Lewin)"
 ]
};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k=>R[k]).filter(Boolean);SVR_RIDDLES(out)})();

;

/* ===== sv_wing7.js ===== */
/* OUTLIER · Second viewing · Wing 7: The Ensemble (14 replay rooms, 13 mechanics).
   Chapter keys: 'ens2:curtain' (en0's curtain uses 'curtain'), 'ens1:greenroom' (e0's greenroom stays ethics).
   Her Ensemble riddles stay (no redObject in riddle rooms). */
(function(){
const M={
 svDimmerFlag:    {behavior:'gazeStealth',     color:'#fff0a0',params:{speed:.012},tip:"One spotlight blinds the stage. While it's on you, hold still behind the dimmer flag. Take the answer when the beam swings away."},
 svCurtainTie:    {behavior:'tetherPull',      color:'#ff7a90',params:{need:255},tip:"Two side-curtain cords whisper apart. Take the right cord and walk it back to the center mic until the stage pulls together."},
 svCollisionCue:  {behavior:'conveyorSync',    color:'#ffb26b',params:{speed:1.8},tip:"Actors keep bumping across the stage. Pull the cue lever as the right one reaches the center mark."},
 svWarmFootlight: {behavior:'temperatureShift',color:'#ffd9a0',params:{melt:150},tip:"Don't blast the corner with the overhead spot. Carry the soft footlight slowly to the right figure and hold it still."},
 svCirclePulse:   {behavior:'cadenceKnock',    color:'#9be7b0',params:{beat:64},tip:"Five folding chairs float on ropes. Knock three times on the right door, each on the pulse, until the ring locks."},
 svFourMirrors:   {behavior:'mirrorStep',      color:'#a8c8ff',tip:"Four mirrors react to you differently. Move until your reflection stands calmly at the right answer."},
 svDominoJump:    {behavior:'springLaunch',    color:'#c8f07a',params:{height:295},tip:"Copy the older actor's jump-crouch rhythm. Ride a spring and touch the right answer so the newcomer can follow."},
 svBalconyCurtain:{behavior:'shadowTrace',     color:'#e8e2d0',params:{hold:125},tip:"The balcony peepholes leak. Stand still until your shadow fills the right outline on the translucent curtain."},
 svBoothPulleys:  {behavior:'weightDrop',      color:'#d9a066',tip:"The conductor dropped every string. Climb into the booth and lower the right weight onto the stage plate."},
 svChairTableau:  {behavior:'beamMix',         color:'#ff8fab',tip:"Four frozen figures face the wall. Set the scene in the right order, then pull the switch to turn them toward each other."},
 svFlameSplit:    {behavior:'gravityInvert',   color:'#ffcf5a',params:{period:245},tip:"Someone fell into the dark pit. The stage turns over on its own; be under the right answer when it does, and share the flame."},
 svChairFoldFade: {behavior:'timeRewind',      color:'#b28bff',params:{window:105},tip:"The applause loops. Start the clock; each footlight holds for a moment before it goes dark. Claim the right one while it's lit."},
 svPeepholePair:  {behavior:'beamMix',         color:'#8fd3ff',tip:"Check each silhouette at the stage-door peephole. Load the three who belong, then pull the switch."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- Demo: The Ensemble ---------- */
 casting:R('svPeepholePair',{q:"Load three things a leader screens for before a group starts.",
  pieces:[{t:'READINESS FOR GROUP WORK',ok:1},{t:"FIT WITH THE GROUP'S GOALS",ok:1},{t:'RISK OF HARMING OTHERS',ok:1},{t:'THEIR ZODIAC SIGN',why:"Not on the ASGW list. Sadly."},{t:'THEIR SALARY',why:"Irrelevant."}],
  w:"ASGW: choose members whose needs fit the group, who won't impede it, and whose well-being won't be put at risk.",
  memoryGate:{q:"Forming, storming, norming, performing, adjourning. Whose stages?",o:['TUCKMAN','COREY','YALOM'],w:"Bruce Tuckman."}}),
 storm:R('svCollisionCue',{q:"In the transition stage, members resist and challenge the leader. What's the best stance?",
  pieces:[{t:'NAME IT AND EXPLORE IT OPENLY',ok:1},{t:'PUNISH THE RESISTANCE',why:"That shuts the group down."},{t:'IGNORE IT AND MOVE ON',why:"Unworked conflict festers."},{t:'END THE GROUP EARLY',why:"Conflict is expected here."}],
  w:"Corey: resistance and conflict are normal in transition. Explore them openly and respectfully.",
  memoryGate:{q:"Cohesion, risk-taking, here-and-now work: the group's productive core. What does Corey call that stage?",o:['WORKING','TRANSITION','INITIAL'],w:"The working stage."}}),
 curtain:R('svCirclePulse',{q:"Which of Yalom's factors is the group version of the therapeutic relationship?",
  pieces:[{t:'COHESIVENESS',ok:1},{t:'CATHARSIS',why:"That's emotional release."},{t:'UNIVERSALITY',why:"That's 'I'm not alone.'"},{t:'IMPARTING INFORMATION',why:"That's teaching and advice."}],
  w:"Cohesiveness, the sense of belonging and acceptance, is the group's version of the therapeutic alliance.",
  memoryGate:{q:"Hope, universality, altruism, and more. How many therapeutic factors did Yalom name?",o:['ELEVEN','SEVEN','FIVE'],w:"Yalom named eleven."}}),
 /* ---------- Rehearsal ---------- */
 costumeshop:R('svDominoJump',{q:"Hospital staff meet to design a new intake process. Which ASGW group type?",
  pieces:[{t:'TASK/WORK GROUP',ok:1},{t:'PSYCHOEDUCATIONAL',why:"That teaches skills."},{t:'COUNSELING',why:"That works on everyday problems and growth."},{t:'PSYCHOTHERAPY',why:"That treats more serious problems."}],
  w:"ASGW: task/work, psychoeducational, counseling and psychotherapy groups.",
  memoryGate:{q:"A group for deeper, longstanding problems, often with diagnoses. Which ASGW type?",o:['PSYCHOTHERAPY','COUNSELING','PSYCHOEDUCATIONAL'],w:"Psychotherapy groups."}}),
 propsroom:R('svWarmFootlight',{q:"Each member finishes the sentence 'Right now I feel...' in turn. What technique is this?",
  pieces:[{t:'A GO-AROUND',ok:1},{t:'A DYAD',why:"That's pairs."},{t:'A ROLE-PLAY',why:"That acts out a scene."},{t:'A FISHBOWL',why:"That's an inner and outer circle."}],
  w:"Go-arounds (rounds) give every member a turn and bring quiet members in.",
  memoryGate:{q:"An inner circle talks while the outer circle watches. Which technique?",o:['FISHBOWL','GO-AROUND','DYAD'],w:"The fishbowl."}}),
 lightbooth:R('svBoothPulleys',{q:"A leader lets the group make every decision and offers almost no direction. What did Lewin call this?",
  pieces:[{t:'LAISSEZ-FAIRE',ok:1},{t:'DEMOCRATIC',why:"Democratic shares decisions but still guides."},{t:'AUTHORITARIAN',why:"That's leader-controlled."},{t:'TRANSFORMATIONAL',why:"Not one of Lewin's three."}],
  w:"Lewin, Lippitt and White: authoritarian, democratic and laissez-faire. Democratic groups tended to do best.",
  memoryGate:{q:"Two leaders share one group, and one can model while the other watches. What's the arrangement?",o:['CO-LEADERSHIP','SUBGROUPING','LINKING'],w:"Co-leadership."}}),
 johari:R('svFourMirrors',{q:"In the Johari window, what others know about you but you don't is the...?",
  pieces:[{t:'BLIND AREA',ok:1},{t:'OPEN AREA',why:"Known to you and to others."},{t:'HIDDEN AREA',why:"Known to you, not to others."},{t:'UNKNOWN AREA',why:"Known to no one."}],
  w:"Johari window (Luft and Ingham): feedback shrinks the blind area; self-disclosure shrinks the hidden area.",
  memoryGate:{q:"Which pane grows as members disclose and take in feedback?",o:['THE OPEN AREA','THE HIDDEN AREA','THE UNKNOWN AREA'],w:"The open area."}}),
 'ens1:greenroom':R('svBalconyCurtain',{q:"Which limit of confidentiality should a group leader name at the start?",
  pieces:[{t:'RISK OF HARM TO SELF OR OTHERS',ok:1},{t:'ANYTHING ABOUT FAMILY',why:"Not a limit."},{t:'FEELINGS ABOUT THE LEADER',why:"Not a limit."},{t:'HOMEWORK RESULTS',why:"Not a limit."}],
  w:"Leaders explain confidentiality and its limits (danger, abuse, court orders) from the very first session.",
  redObject:"A translucent curtain across the balcony peepholes. One side says STAGE. The other says STREET.",
  memoryGate:{q:"Who is ethically bound to keep group confidentiality?",o:['THE LEADER','EVERY MEMBER, BY LAW','NO ONE'],w:"The leader is bound; members are asked to honor it, but it can't be guaranteed."}}),
 understudy:R('svDimmerFlag',{q:"About how many members suit a typical adult counseling group?",
  pieces:[{t:'ABOUT 6 TO 10',ok:1},{t:'2 OR 3',why:"Too small for group dynamics."},{t:'15 TO 20',why:"Too large for real interaction."},{t:'30 OR MORE',why:"That's a class."}],
  w:"Corey: around 8 members for adults, fewer for children: big enough to interact, small enough for everyone to be heard.",
  memoryGate:{q:"The same members from the first session to the last. What kind of group?",o:['CLOSED','OPEN','HETEROGENEOUS'],w:"A closed group."}}),
 /* ---------- Opening Night ---------- */
 rolecall:R('svDimmerFlag',{q:"Benne and Sheats: a member who jokes constantly to dodge the group's work plays which kind of role?",
  pieces:[{t:'AN INDIVIDUAL (SELF-CENTERED) ROLE',ok:1},{t:'A TASK ROLE',why:"Task roles move the work forward."},{t:'A MAINTENANCE ROLE',why:"Maintenance roles build relationships."},{t:'A LEADERSHIP ROLE',why:"Not one of the three."}],
  w:"Benne and Sheats: task, maintenance and individual roles. The clown, monopolizer and blocker are individual roles.",
  memoryGate:{q:"A member who keeps the peace and encourages others plays which kind of role?",o:['MAINTENANCE','TASK','INDIVIDUAL'],w:"Maintenance roles."}}),
 psychodrama:R('svChairTableau',{q:"Set the three phases of psychodrama in order.",
  pieces:[{t:'WARM-UP',n:0},{t:'ACTION',n:1},{t:'SHARING',n:2}],
  n:"Warm up first.",
  w:"Moreno's psychodrama: warm-up, action, sharing, with a protagonist, director, auxiliary egos and audience.",
  memoryGate:{q:"Two people trade places so each plays the other. What's the technique?",o:['ROLE REVERSAL','DOUBLING','MIRRORING'],w:"Role reversal."}}),
 stagelift:R('svCurtainTie',{q:"Bion said groups slip into 'basic assumptions' to avoid work. Which is one?",
  pieces:[{t:'FIGHT-FLIGHT',ok:1},{t:'NORMING',why:"That's Tuckman."},{t:'UNIVERSALITY',why:"That's Yalom."},{t:'PERFORMING',why:"That's Tuckman."}],
  w:"Bion: groups avoid their task through dependency, fight-flight and pairing.",
  memoryGate:{q:"Talking about what's happening between members right now. What is that focus?",o:['THE HERE AND NOW','THE THERE AND THEN','CONTENT'],w:"The here and now."}}),
 'ens2:curtain':R('svFlameSplit',{q:"Watching a member who has made progress makes a newcomer believe she can too. Which factor?",
  pieces:[{t:'INSTILLATION OF HOPE',ok:1},{t:'IMITATIVE BEHAVIOR',why:"That's copying how others act."},{t:'ALTRUISM',why:"That's healing by helping others."},{t:'CATHARSIS',why:"That's emotional release."}],
  w:"Instillation of hope: seeing others improve keeps members coming back.",
  memoryGate:{q:"Learning by watching how others handle things. Which factor?",o:['IMITATIVE BEHAVIOR','UNIVERSALITY','CATHARSIS'],w:"Imitative behavior."}}),
 ghostlight:R('svChairFoldFade',{q:"In the final stage of a group, what's a key task for the leader?",
  pieces:[{t:'HELP MEMBERS CARRY LEARNING OUTSIDE',ok:1},{t:'OPEN NEW DEEP ISSUES',why:"Not at the end."},{t:'AVOID TALKING ABOUT ENDING',why:"Ending should be named and processed."},{t:'ADD NEW MEMBERS',why:"Not now."}],
  w:"Corey's final stage: consolidate learning, work through feelings about ending, plan to use the changes, and follow up.",
  memoryGate:{q:"Tuckman's fifth stage, added later. What is it?",o:['ADJOURNING','PERFORMING','NORMING'],w:"Adjourning."}})
});
})();

;

/* ===== sv_questions_wing7.js ===== */
/* Her Wing 7 questions (exact), then the adapter. */
const SV_QUESTIONS_WING7 = [
  {
    id: "w7_q1",
    type: "mcq",
    prompt: "Under ASGW's four-part stage map, which group follows a structured curriculum to teach skills (like parenting or anger management) before problems take root?",
    options: ["Psychotherapy group", "Counseling/process group", "Psychoeducational group", "Task/work group"],
    answer: 2
  },
  {
    id: "w7_q2",
    type: "mcq",
    prompt: "In a recovery process group, a member challenges the counselor openly—arguing he is too young and has never faced addiction himself. Which response turns the heat back into group work?",
    options: [
      "\"If you don’t like it, you’re free to leave the group.\"",
      "\"All right, I’ll transfer you to someone else.\"",
      "\"That’s a good point. What do others think about this?\"",
      "\"There’s nothing you can do but accept my credentials.\""
    ],
    answer: 2
  },
  {
    id: "w7_q3",
    type: "mcq",
    prompt: "In Gerald Corey's four-act theater, which stage mirrors Tuckman's Storming—where members sit silent, doubt the group's value, and glance anxiously toward the street door?",
    options: ["Orientation (Initial)", "Transition", "Working", "Consolidation (Final)", "Adjourning"],
    answer: 1
  },
  {
    id: "w7_q4",
    type: "matching",
    prompt: "Six stagecraft levers hang in the Ensemble's booth. Match each group leadership skill to its exact intervention:",
    pairs: [
      { left: "Cutting Off", right: "Tactfully stopping a rambling or dominating member to protect the group’s time" },
      { left: "Drawing Out", right: "Inviting a quiet or withdrawn member into the interaction" },
      { left: "Blocking", right: "Stopping harmful or counterproductive group behavior immediately" },
      { left: "Linking", right: "Connecting one member’s experience to another’s to build empathy and cohesion" },
      { left: "Screening", right: "Selecting members likely to benefit from and not harm the group" },
      { left: "Detachment", right: "Keeping the focus of the group on the members rather than on the leader" }
    ]
  },
  {
    id: "w7_q5",
    type: "mcq",
    prompt: "In an open drop-in grief circle where faces shift every week without sign-up lists, why does a skilled leader weave in structured activities?",
    options: [
      "To weed out participants who do not belong",
      "To make the group feel comfortable and welcome through a predictable routine",
      "To convert the group into a closed psychotherapy group",
      "To eliminate the need for group confidentiality rules"
    ],
    answer: 1
  },
  {
    id: "w7_q6",
    type: "mcq",
    prompt: "In a closed outpatient circle, one chair suddenly stands empty after a member relapses and enters inpatient care. How should the counselor begin with the remaining cast?",
    options: [
      "Inform them she is gone and move on immediately",
      "Ask the group how having this member leave makes them feel",
      "Ask if anyone noticed warning signs they failed to report",
      "Share private details from the departed member’s individual chart"
    ],
    answer: 1
  },
  {
    id: "w7_q7",
    type: "mcq",
    prompt: "During an addiction process group led with a coleader, one member grows agitated and hurls hostile judgments at others on stage. What is the safest, most therapeutic move?",
    options: [
      "End the group early and reconvene next week",
      "Ask the agitated member to step out with your coleader for 1-on-1 support while you process the experience with the remaining group",
      "Ignore the outburst to avoid escalating the storming stage",
      "Have the group vote immediately on discharging the member"
    ],
    answer: 1
  },
  {
    id: "w7_q8",
    type: "mcq",
    prompt: "In Tuckman's five-stage sequence, which act brings elbows out—testing boundaries, challenging the director, and forging cohesion once worked through?",
    options: ["Forming", "Storming", "Norming", "Performing", "Adjourning"],
    answer: 1
  },
  {
    id: "w7_q9",
    type: "mcq",
    prompt: "Before raising the curtain on a new counseling group, what vital boundary must the leader state regarding confidentiality in the room?",
    options: [
      "Both the counselor and all group members are legally bound by the ACA Code of Ethics",
      "The counselor is bound to maintain confidentiality, but cannot guarantee that individual group members will keep confidentiality",
      "Confidentiality does not apply in group settings",
      "Members must sign a legally binding non-disclosure contract enforceable by the state board"
    ],
    answer: 1
  },
  {
    id: "w7_q10",
    type: "matching",
    prompt: "Six spotlight cues illuminate the stage. Match each Yalom therapeutic factor or leadership move to its role:",
    pairs: [
      { left: "Universality", right: "Realizing that other members share similar struggles and you are not alone" },
      { left: "Altruism", right: "Members healing by offering comfort, support, and help to one another" },
      { left: "Corrective Recapitulation of the Primary Family Group", right: "Re-experiencing and working through unresolved family dynamics within the group" },
      { left: "Linking", right: "Connecting one member's experience or statement to another member's to build empathy and cohesion" },
      { left: "Blocking", right: "Stopping harmful or counterproductive member behavior immediately to protect the group" },
      { left: "Drawing Out", right: "Inviting a quiet or withdrawn member into the group interaction" }
    ]
  },
  {
    id: "w7_q11",
    type: "mcq",
    prompt: "Several members of a closed recovery group begin meeting in side alleys outside sessions while leaving others behind. Why does this subgrouping threaten the stage?",
    options: [
      "It violates HIPAA's Security Rule",
      "It automatically forces the group back to the forming stage",
      "It can make excluded members feel like outsiders and undermine group safety",
      "It prevents the leader from using structured activities"
    ],
    answer: 2
  },
  {
    id: "w7_q12",
    type: "mcq",
    prompt: "A drop-in grief support group with no fixed start or end date, uniting members around a shared loss through steady ritual, fits which classification?",
    options: ["Open and homogeneous", "Closed and heterogeneous", "Closed process group"],
    answer: 0
  }
];

/* ---- adapter (Claude): places her questions into Wing 7 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces).
   w7_q10's Linking, Blocking and Drawing Out pairs repeat w7_q4 word for word, so only q4's are used. */
(function(){
  const Q={};SV_QUESTIONS_WING7.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    casting:         [pair(Q.w7_q4,4),mcq(Q.w7_q8)],
    storm:           [mcq(Q.w7_q2),mcq(Q.w7_q3)],
    costumeshop:     [mcq(Q.w7_q1)],
    rolecall:        [pair(Q.w7_q4,0)],
    propsroom:       [pair(Q.w7_q4,1),pair(Q.w7_q4,2)],
    stagelift:       [pair(Q.w7_q4,3),mcq(Q.w7_q11)],
    lightbooth:      [pair(Q.w7_q4,5),mcq(Q.w7_q7)],
    understudy:      [mcq(Q.w7_q5),mcq(Q.w7_q12)],
    ghostlight:      [mcq(Q.w7_q6)],
    'ens1:greenroom':[mcq(Q.w7_q9)],
    curtain:         [pair(Q.w7_q10,0)],
    'ens2:curtain':  [pair(Q.w7_q10,1)],
    psychodrama:     [pair(Q.w7_q10,2)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();

;

/* ===== sv_wing8.js ===== */
/* OUTLIER · Second viewing · Wing 8: The Case Files (24 replay rooms, 13 mechanics).
   clockyard stays run-1 (pzTrack, no case file). */
(function(){
const M={
 svHooverBrace:  {behavior:'tetherPull',      color:'#a0c4ff',params:{need:250},tip:"Lift the mannequin's leg and the other heel braces on its own. Take a cord and walk back until the right switch trips."},
 svCoinBlanket:  {behavior:'shadowTrace',     color:'#ffcf5a',params:{hold:125},tip:"Two limping silhouettes, two shadows: a coin sack and a hospital blanket. Stand still in the flashlight until your shadow fills the right one."},
 svDeskVsKnob:   {behavior:'cadenceKnock',    color:'#9be7b0',params:{beat:66},tip:"One figure scrubs a doorknob in panic; one calmly polishes a desk. Ring the grounding chime three times, on the beat, at the right door."},
 svTwinShaftCar: {behavior:'conveyorSync',    color:'#ff8fab',params:{speed:1.8},tip:"Two elevator cars rise and fall. Pull the lever when the steady car reaches you with the right answer, not the one bound for the skylight."},
 svDryCoatBench: {behavior:'temperatureShift',color:'#c8d0e0',params:{melt:165},tip:"Sit beside the figure in the wet coat. Carry the lamp to the right answer and stay until the coat dries light enough to walk."},
 svMarginTags:   {behavior:'beamMix',         color:'#e8e2d0',tip:"The diagnostic keys don't fit. Slide the right margin tags into the side slots, then pull the switch."},
 svClusterGlow:  {behavior:'beamMix',         color:'#b28bff',tip:"Three frosted booths: aloof, dramatic, anxious. Load the right light into each, in order, then pull the switch."},
 svElevenLocks:  {behavior:'weightDrop',      color:'#d9a066',tip:"An iron gate with eleven padlocks. Climb up and drop the counterweight that matches the locks."},
 svStaticAlcove: {behavior:'gravityInvert',   color:'#9be7ff',params:{period:240},tip:"Precinct static crackles before the ceiling drops and the room turns over. Listen, and be under the right answer when it turns."},
 svWetFootprints:{behavior:'timeRewind',      color:'#8fd3ff',params:{window:105},tip:"Your wet footprints fade in the rain. Wind time back and each one shines for a moment. Claim the right one before it's gone."},
 svRedWireSnip:  {behavior:'gazeStealth',     color:'#ff6b6b',params:{speed:.012},tip:"A red recording light watches the room. While it's on you, freeze. Take the answer when it looks away."},
 svABAWallLamp:  {behavior:'springLaunch',    color:'#ffd166',params:{height:295},tip:"Lamp off, lamp on, lamp off again. Ride a spring and touch the right lamp to prove what stopped the noise."},
 svMasterBreaker:{behavior:'mirrorStep',      color:'#f7a8ff',tip:"Booth 4's breaker turned the exit mirror clear. Your platforms line up with the other side. Move until your reflection stands at the right answer."}
};
const R=(m,o)=>Object.assign({mechId:m},M[m],o);
SVR_ADD({
 /* ---------- Case #1: The Quiet Man ---------- */
 interviewroom:R('svMarginTags',{q:"Load three symptoms that count toward a major depressive episode.",
  pieces:[{t:'DEPRESSED MOOD',ok:1},{t:'LOSS OF INTEREST OR PLEASURE',ok:1},{t:'WORTHLESSNESS OR GUILT',ok:1},{t:'GRANDIOSITY',why:"That's mania."},{t:'HALLUCINATIONS ALONE',why:"Not a depressive episode criterion."}],
  w:"Major depressive episode: 5 of 9 symptoms for 2 weeks, including depressed mood or loss of interest.",
  redObject:"A paperclip tag reading EVICTION NOTICE, clipped to the margin of a diagnosis. The diagnosis alone didn't explain him.",
  memoryGate:{q:"Five of nine symptoms. For how long, at the least?",o:['TWO WEEKS','ONE MONTH','SIX MONTHS'],w:"A major depressive episode lasts at least 2 weeks."}}),
 durationhall:R('svTwinShaftCar',{q:"How long must symptoms last for a manic episode, unless the person is hospitalized?",
  pieces:[{t:'1 WEEK',ok:1},{t:'4 DAYS',why:"That's hypomania."},{t:'2 WEEKS',why:"That's a major depressive episode."},{t:'2 YEARS',why:"That's persistent depressive disorder."}],
  w:"Mania: at least 1 week (any length if hospitalized). Hypomania: at least 4 days.",
  redObject:"Two elevator buttons. One says 4 DAYS. The other says 1 WEEK. Only one of them reaches the skylight.",
  memoryGate:{q:"Schizophrenia's total duration, prodrome and all, is at least...?",o:['SIX MONTHS','ONE MONTH','TWO WEEKS'],w:"Schizophrenia: 6 months, including 1 month of active symptoms."}}),
 lineup:R('svDryCoatBench',{q:"Fourteen months after her husband's death, a widow still yearns for him every day and can't function. Best fit?",
  pieces:[{t:'PROLONGED GRIEF DISORDER',ok:1},{t:'NORMAL BEREAVEMENT',why:"Normal grief eases; this is impairing past a year."},{t:'ADJUSTMENT DISORDER',why:"Daily yearning past 12 months points to prolonged grief."},{t:'ACUTE STRESS DISORDER',why:"That's within a month of a trauma."}],
  w:"DSM-5-TR prolonged grief disorder: at least 12 months after the death (6 for children), daily yearning or preoccupation, with impairment.",
  redObject:"A heavy coat, soaked through, folded on a bench. Twelve moons are painted on the clock above it.",
  memoryGate:{q:"Strong reason to expect full criteria will be met, but not enough information yet. Which specifier?",o:['PROVISIONAL','RULE-OUT','PRINCIPAL'],w:"A provisional diagnosis."}}),
 /* ---------- Case #2: The Night Radio ---------- */
 radiovoices:R('svHooverBrace',{q:"Which pair meets schizophrenia's criterion A?",
  pieces:[{t:'HALLUCINATIONS + NEGATIVE SYMPTOMS',ok:1},{t:'NEGATIVE SYMPTOMS + CATATONIA',why:"At least one must be delusions, hallucinations or disorganized speech."},{t:'DEPRESSED MOOD + INSOMNIA',why:"Not psychotic symptoms."},{t:'ANXIETY + IRRITABILITY',why:"Not criterion A."}],
  w:"Criterion A: 2 or more of five symptoms for a month, at least one being delusions, hallucinations or disorganized speech.",
  redObject:"A mannequin leg that kicks when you lift the other one. Some bodies tell the truth the mind won't.",
  memoryGate:{q:"Flat affect, little speech, no drive. What kind of symptoms?",o:['NEGATIVE','POSITIVE','DISORGANIZED'],w:"Negative symptoms take something away."}}),
 tapedial:R('svStaticAlcove',{q:"Psychotic symptoms lasted 3 months, then fully resolved. Diagnosis?",
  pieces:[{t:'SCHIZOPHRENIFORM DISORDER',ok:1},{t:'BRIEF PSYCHOTIC DISORDER',why:"That's under 1 month."},{t:'SCHIZOPHRENIA',why:"That needs 6 months in all."},{t:'DELUSIONAL DISORDER',why:"That's delusions only, for a month or more."}],
  w:"Brief psychotic: 1 day to 1 month. Schizophreniform: 1 to 6 months. Schizophrenia: 6 months or more.",
  redObject:"A radio that crackles eight seconds before anything falls. Someone learned to listen to it.",
  memoryGate:{q:"Withdrawal, odd beliefs, slipping grades, months before the first voice. Which phase?",o:['PRODROMAL','ACTIVE','RESIDUAL'],w:"The prodromal phase."}}),
 radiolineup:R('svWetFootprints',{q:"Psychosis plus a major mood episode, and psychosis for 2+ weeks with no mood symptoms. Diagnosis?",
  pieces:[{t:'SCHIZOAFFECTIVE DISORDER',ok:1},{t:'BIPOLAR I WITH PSYCHOTIC FEATURES',why:"There, psychosis happens only during mood episodes."},{t:'SCHIZOPHRENIA',why:"Mood episodes are a big part of this picture."},{t:'MDD WITH PSYCHOTIC FEATURES',why:"Psychosis would stay inside the depression."}],
  w:"Schizoaffective: psychosis for 2+ weeks without mood symptoms, with mood episodes present for most of the illness.",
  redObject:"Wet footprints in an alley, leading back to a train locker. Inside, a badge with your name and a city you don't remember.",
  memoryGate:{q:"Sudden travel with no memory of who you were. Which specifier of dissociative amnesia?",o:['WITH DISSOCIATIVE FUGUE','DEPERSONALIZATION','DEREALIZATION'],w:"Dissociative amnesia with dissociative fugue."}}),
 /* ---------- Case #3: The Stopped Clocks ---------- */
 clockwitness:R('svWetFootprints',{q:"Which is one of PTSD's four symptom clusters?",
  pieces:[{t:'NEGATIVE CHANGES IN THOUGHTS AND MOOD',ok:1},{t:'PSYCHOTIC SYMPTOMS',why:"Not a PTSD cluster."},{t:'MANIC SYMPTOMS',why:"No."},{t:'COMPULSIONS',why:"That's OCD."}],
  w:"PTSD clusters: intrusion, avoidance, negative changes in thoughts and mood, and arousal and reactivity.",
  redObject:"A stopped clock with fingerprints on the glass. Every one of them is from the same night.",
  memoryGate:{q:"Learning that a loved one died violently: does it count as exposure for PTSD?",o:['YES','NO','ONLY FOR CHILDREN'],w:"Yes: learning of a close person's violent or accidental death counts."}}),
 stoppedtime:R('svDryCoatBench',{q:"Trauma symptoms start 3 days after an event and last 3 weeks. Diagnosis?",
  pieces:[{t:'ACUTE STRESS DISORDER',ok:1},{t:'PTSD',why:"PTSD needs more than a month."},{t:'ADJUSTMENT DISORDER',why:"Trauma symptoms like these point to acute stress disorder."},{t:'PTSD, DELAYED EXPRESSION',why:"That's full criteria 6+ months later."}],
  w:"Acute stress disorder: 3 days to 1 month after a trauma. PTSD: more than 1 month.",
  redObject:"A calendar with three weeks crossed out. The fourth week is blank, as if someone stopped counting.",
  memoryGate:{q:"Full PTSD criteria aren't met until six months after the trauma. Which specifier?",o:['WITH DELAYED EXPRESSION','WITH DISSOCIATIVE SYMPTOMS','ACUTE'],w:"With delayed expression."}}),
 clocklineup:R('svDeskVsKnob',{q:"Which treatments have strong evidence for PTSD?",
  pieces:[{t:'PROLONGED EXPOSURE AND CPT',ok:1},{t:'PSYCHOANALYSIS ALONE',why:"Not first-line."},{t:'CRITICAL INCIDENT DEBRIEFING',why:"Not shown to prevent PTSD."},{t:'BENZODIAZEPINES FIRST',why:"Not recommended for PTSD."}],
  w:"Trauma-focused therapies (prolonged exposure, cognitive processing therapy, EMDR) are first-line.",
  redObject:"A doorknob scrubbed so long the brass is worn thin. A neat stack of folders sits untouched beside it.",
  memoryGate:{q:"Eye movements while recalling the trauma. Which therapy?",o:['EMDR','CPT','DBT'],w:"Shapiro's EMDR."}}),
 /* ---------- Case #4: Last Call ---------- */
 lanternbar:R('svElevenLocks',{q:"A client meets 5 of the 11 substance use criteria. Severity?",
  pieces:[{t:'MODERATE',ok:1},{t:'MILD',why:"Mild is 2 or 3."},{t:'SEVERE',why:"Severe is 6 or more."},{t:'NO DIAGNOSIS',why:"Two or more meets the threshold."}],
  w:"Substance use disorder within 12 months: 2–3 mild, 4–5 moderate, 6 or more severe.",
  redObject:"An iron gate with eleven padlocks. Five of them have been turned.",
  memoryGate:{q:"Needing more to get the same effect. Which criterion?",o:['TOLERANCE','WITHDRAWAL','CRAVING'],w:"Tolerance."}}),
 dryout:R('svABAWallLamp',{q:"Depression began during heavy drinking and cleared within a month of stopping. Diagnosis?",
  pieces:[{t:'SUBSTANCE-INDUCED DEPRESSION',ok:1},{t:'MAJOR DEPRESSIVE DISORDER',why:"It cleared with abstinence."},{t:'PERSISTENT DEPRESSIVE DISORDER',why:"That needs 2 years."},{t:'ADJUSTMENT DISORDER',why:"The substance explains it."}],
  w:"Substance-induced: starts during use or withdrawal and resolves within about a month of abstinence. Independent disorders persist or come first.",
  redObject:"A lamp switched on, then off, then on again. Each time, the noise in the room changed with it.",
  memoryGate:{q:"Baseline, treatment, baseline again. Which design shows the treatment did it?",o:['A-B-A','A-B','CASE STUDY'],w:"The A-B-A (reversal) design."}}),
 barlineup:R('svMarginTags',{q:"No substance use criteria except craving for 4 months. Which remission specifier?",
  pieces:[{t:'EARLY REMISSION',ok:1},{t:'SUSTAINED REMISSION',why:"That's 12 months or more."},{t:'FULL REMISSION',why:"Not the DSM-5-TR term."},{t:'IN A CONTROLLED ENVIRONMENT',why:"Only when access is restricted."}],
  w:"Early remission: 3 to 12 months without criteria (craving allowed). Sustained: 12 months or more.",
  redObject:"Three paperclip tags in a margin: an empty wallet, a broken house key, a torn bus ticket. None of them are diagnoses. All of them matter.",
  memoryGate:{q:"Homelessness, job loss, legal trouble: coded, but not disorders. Which codes?",o:['Z-CODES','F-CODES','V-AXES'],w:"Z-codes: other conditions that may be a focus of clinical attention."}}),
 /* ---------- Case #5: Paper Planes ---------- */
 paperplanes:R('svRedWireSnip',{q:"How many inattention symptoms does an adult (17 or older) need for ADHD?",
  pieces:[{t:'5',ok:1},{t:'6',why:"That's for children under 17."},{t:'3',why:"Too few."},{t:'9',why:"That's all of them."}],
  w:"ADHD: 6 symptoms for children, 5 for those 17 and older, in either domain.",
  redObject:"A red recording light with its wire cut. The two technicians below finally stopped fumbling.",
  memoryGate:{q:"ADHD symptoms must show up in at least how many settings?",o:['TWO','ONE','THREE'],w:"Two or more settings."}}),
 pageflood:R('svStaticAlcove',{q:"Several ADHD symptoms must be present before what age?",
  pieces:[{t:'12',ok:1},{t:'7',why:"That was DSM-IV."},{t:'17',why:"That's the adult symptom-count cutoff."},{t:'5',why:"Too young."}],
  w:"DSM-5-TR: several symptoms before age 12, for 6 months or more, in two or more settings.",
  redObject:"A flood of paper planes, every one launched before you turned twelve.",
  memoryGate:{q:"Inattentive, hyperactive-impulsive, or combined. What does DSM-5-TR call these?",o:['PRESENTATIONS','SUBTYPES','SEVERITIES'],w:"Presentations."}}),
 planelineup:R('svCoinBlanket',{q:"A 9-year-old has been angry, argumentative and spiteful for 8 months, mostly at home. Diagnosis?",
  pieces:[{t:'OPPOSITIONAL DEFIANT DISORDER',ok:1},{t:'CONDUCT DISORDER',why:"That violates others' rights or major rules."},{t:'DMDD',why:"That's severe outbursts with constant irritability."},{t:'ADHD',why:"Defiance isn't an ADHD symptom."}],
  w:"ODD: 6 months or more of angry or irritable mood, argumentative or defiant behavior, or vindictiveness.",
  redObject:"Two shadows limping toward two chutes. One carries a sack of coins. The other drags a hospital blanket.",
  memoryGate:{q:"Faking symptoms for money is malingering. Faking them just to be a patient is...?",o:['FACTITIOUS DISORDER','CONVERSION DISORDER','ILLNESS ANXIETY'],w:"Factitious disorder."}}),
 /* ---------- Case #6: Hall of Masks ---------- */
 maskhall:R('svHooverBrace',{q:"Which best describes histrionic personality disorder?",
  pieces:[{t:'ATTENTION-SEEKING, SHIFTING EMOTION',ok:1},{t:'GRANDIOSITY, NO EMPATHY',why:"That's narcissistic."},{t:'FEAR OF ABANDONMENT, UNSTABLE SELF',why:"That's borderline."},{t:"DISREGARD FOR OTHERS' RIGHTS",why:"That's antisocial."}],
  w:"Histrionic: pervasive attention-seeking, shallow and shifting emotions, theatrical and suggestible.",
  redObject:"A mask with a painted tear that slides to wherever the audience is looking.",
  memoryGate:{q:"Paralysis or seizures with no medical cause, often after stress. Which disorder?",o:['FUNCTIONAL NEUROLOGICAL SYMPTOM','FACTITIOUS','MALINGERING'],w:"Functional neurological symptom (conversion) disorder."}}),
 mirrorgallery:R('svClusterGlow',{q:"Load the personality clusters in order: A, B, C.",
  pieces:[{t:'ODD OR ECCENTRIC',n:0},{t:'DRAMATIC OR ERRATIC',n:1},{t:'ANXIOUS OR FEARFUL',n:2}],
  n:"A is the odd one; C is the worried one.",
  w:"Cluster A (paranoid, schizoid, schizotypal): odd. B (antisocial, borderline, histrionic, narcissistic): dramatic. C (avoidant, dependent, obsessive-compulsive): anxious.",
  redObject:"Three frosted booths lit cold, hot and trembling. Each lock calmed when the light matched its temperature.",
  memoryGate:{q:"Avoidant, dependent, obsessive-compulsive. Which cluster?",o:['C','A','B'],w:"Cluster C."}}),
 masklineup:R('svDeskVsKnob',{q:"Which therapy was built for borderline personality disorder?",
  pieces:[{t:'DBT',ok:1},{t:'PSYCHOANALYSIS',why:"Not designed for BPD."},{t:'EXPOSURE THERAPY',why:"That's for anxiety."},{t:'SOLUTION-FOCUSED',why:"Not designed for BPD."}],
  w:"Linehan's DBT: mindfulness, distress tolerance, emotion regulation and interpersonal effectiveness.",
  redObject:"A tidy desk polished to a mirror shine. Its owner isn't troubled by it at all.",
  memoryGate:{q:"Perfectionism the person sees as right, not a problem. OCD or OCPD?",o:['OCPD','OCD','BOTH'],w:"OCPD is ego-syntonic; OCD is ego-dystonic."}}),
 /* ---------- Case #7: The Furnace Heart ---------- */
 furnaceheart:R('svElevenLocks',{q:"A week of elevated mood. How many other manic symptoms are needed (four if mood is only irritable)?",
  pieces:[{t:'3',ok:1},{t:'2',why:"Too few."},{t:'5',why:"Too many."},{t:'1',why:"Too few."}],
  w:"Manic episode: 3 or more symptoms (4 if only irritable) for 1 week.",
  redObject:"A furnace dial with seven notches: distractible, impulsive, grandiose, racing, active, sleepless, talkative. Three are glowing.",
  memoryGate:{q:"Little need for sleep, grandiosity, pressured speech. Which episode?",o:['MANIC','MAJOR DEPRESSIVE','PANIC'],w:"A manic episode."}}),
 prismdays:R('svCoinBlanket',{q:"Four days of hypomania and a past major depression, never full mania. Diagnosis?",
  pieces:[{t:'BIPOLAR II',ok:1},{t:'BIPOLAR I',why:"That needs at least one manic episode."},{t:'CYCLOTHYMIA',why:"No full major depression in cyclothymia."},{t:'MAJOR DEPRESSIVE DISORDER',why:"Hypomania rules it out."}],
  w:"Bipolar II: at least one hypomanic and one major depressive episode, and never mania.",
  redObject:"A prism that splits one day into seven colors, then refuses to put them back.",
  memoryGate:{q:"Two years of mood swings that never reach hypomania or major depression. Which disorder?",o:['CYCLOTHYMIC','BIPOLAR II','PERSISTENT DEPRESSIVE'],w:"Cyclothymic disorder."}}),
 heartlineup:R('svTwinShaftCar',{q:"Which medication is the classic mood stabilizer for bipolar disorder, with blood levels checked?",
  pieces:[{t:'LITHIUM',ok:1},{t:'FLUOXETINE',why:"An SSRI; alone it can trigger mania."},{t:'ALPRAZOLAM',why:"A benzodiazepine."},{t:'METHYLPHENIDATE',why:"A stimulant."}],
  w:"Lithium: the classic mood stabilizer, with a narrow therapeutic window, so blood levels are monitored.",
  redObject:"Two elevator shafts. One car stops steady at the mezzanine. The other just broke through the skylight.",
  memoryGate:{q:"Psychosis or hospitalization means mania, not hypomania. Which diagnosis requires mania?",o:['BIPOLAR I','BIPOLAR II','CYCLOTHYMIA'],w:"Bipolar I."}}),
 /* ---------- Case #0: Session Zero ---------- */
 halesroom:R('svMasterBreaker',{q:"Which CPCE area covers needs assessment and program evaluation?",
  pieces:[{t:'RESEARCH AND PROGRAM EVALUATION',ok:1},{t:'ASSESSMENT AND TESTING',why:"That's measuring people."},{t:'PROFESSIONAL PRACTICE AND ETHICS',why:"That's codes and law."},{t:'GROUP COUNSELING',why:"No."}],
  w:"The CPCE covers eight CACREP areas; research and program evaluation includes needs assessment and outcome evaluation.",
  redObject:"A master breaker labeled BOOTH 4. Pull it and the dark mirror turns clear. Your side was never the only side.",
  memoryGate:{q:"How many CACREP core areas does the CPCE cover?",o:['EIGHT','SIX','TEN'],w:"Eight."}}),
 zeroelevator:R('svABAWallLamp',{q:"A question asks about Holland codes and labor market data. Which CPCE area?",
  pieces:[{t:'CAREER DEVELOPMENT',ok:1},{t:'ASSESSMENT AND TESTING',why:"Close, but career content lives in career development."},{t:'HUMAN GROWTH AND DEVELOPMENT',why:"No."},{t:'SOCIAL AND CULTURAL DIVERSITY',why:"No."}],
  w:"Career development: theories (Holland, Super), career assessment and labor market information.",
  redObject:"An elevator that stops at a floor numbered zero. The button is warm, as if you pressed it before.",
  memoryGate:{q:"Erikson, Piaget and Kohlberg live in which CPCE area?",o:['HUMAN GROWTH AND DEVELOPMENT','COUNSELING AND HELPING','ASSESSMENT AND TESTING'],w:"Human growth and development."}}),
 observation:R('svRedWireSnip',{q:"In Stoltenberg's IDM, a Level 1 supervisee usually...?",
  pieces:[{t:'IS ANXIOUS AND DEPENDENT',ok:1},{t:'SWINGS BETWEEN DEPENDENCE AND AUTONOMY',why:"That's Level 2."},{t:'WORKS FULLY ON HER OWN',why:"That's Level 3."},{t:'NEEDS NO STRUCTURE',why:"Level 1 needs structure."}],
  w:"IDM: Level 1 anxious and dependent, Level 2 fluctuating, Level 3 more autonomous and insightful.",
  redObject:"A one-way mirror with a recording light behind it. Someone has always been watching the session. Tonight it's you.",
  memoryGate:{q:"Teacher, counselor, consultant: the three roles in whose supervision model?",o:['BERNARD','STOLTENBERG','HOLLOWAY'],w:"Bernard's discrimination model."}})
});
})();

;

/* ===== sv_questions_wing8.js ===== */
/* Her Wing 8 questions (exact), then the adapter. */
const SV_QUESTIONS_WING8 = [
  {
    id: "w8_q1",
    type: "mcq",
    prompt: "One lens tests whether a result defies chance under the null; the other asks whether a client's life actually changed. Separate statistical from clinical significance and read Cohen's d benchmarks.",
    options: [
      "Statistical significance means the difference is meaningful in clients’ real lives; Cohen’s d small = 0.2, medium = 0.5, large = 0.8",
      "Statistical significance tests the result under the null hypothesis, whereas clinical significance means the change is meaningful in clients’ real lives; Cohen’s d small = 0.2, medium = 0.5, large = 0.8",
      "They are identical when sample size exceeds 100",
      "Cohen’s d ranges from −1.00 to +1.00 like Pearson’s r"
    ],
    answer: 1
  },
  {
    id: "w8_q2",
    type: "mcq",
    prompt: "Lincoln and Guba forged four seals to verify trustworthiness when qualitative field notes replace numbers. Name their four criteria.",
    options: [
      "Reliability, validity, power, and alpha",
      "Credibility, transferability, dependability, and confirmability",
      "Internal validity, external validity, attrition, and maturation",
      "Nominal, ordinal, interval, and ratio"
    ],
    answer: 1
  },
  {
    id: "w8_q3",
    type: "mcq",
    prompt: "An investigator compares last year's placement records across two existing agencies—one peer-run, one counselor-led—without assigning anyone or pulling a single lever. Name this design.",
    options: [
      "True experimental design",
      "Ex-post-facto (causal-comparative) design",
      "Single-subject A-B-A design",
      "Meta-analysis",
      "Solomon four-group design"
    ],
    answer: 1
  },
  {
    id: "w8_q4",
    type: "matching",
    prompt: "Six evidence tags hang on Dr. Rook's precinct board. Match each research bias or statistical measure to its exact meaning:",
    pairs: [
      { left: "Halo Effect", right: "Tendency for an early impression of a person to influence later ratings (positively or negatively)" },
      { left: "Observer Bias", right: "Tendency of researchers to see, hear, and remember what they want to" },
      { left: "Placebo", right: "Control treatment giving subjects the same attention as the experimental group to reduce Hawthorne/Rosenthal effects" },
      { left: "Biserial Correlation", right: "Correlation coefficient used when one variable is continuous and the other is dichotomous" },
      { left: "Spearman Rho", right: "Rank-order correlation used when variable values are reported in ranks rather than continuous scores" },
      { left: "Heteroscedasticity", right: "Fan-like distribution where one end of scores has more variability than the other" }
    ]
  },
  {
    id: "w8_q5",
    type: "mcq",
    prompt: "File 48: A twelve-year-old erupts in four to five severe verbal storms per week at home and school for a full year, smoldering with chronic irritability between outbursts. Which DSM-5-TR diagnosis fits?",
    options: [
      "Bipolar I disorder",
      "Disruptive mood dysregulation disorder (DMDD)",
      "Borderline personality disorder",
      "Generalized anxiety disorder"
    ],
    answer: 1
  },
  {
    id: "w8_q6",
    type: "mcq",
    prompt: "A file records PTSD first, followed three years later by severe Major Depressive Disorder with no substance use involved. How are two co-existing psychiatric diagnoses properly labeled?",
    options: ["Co-occurring disorders", "Comorbid diagnoses", "Dual diagnosis", "Rule-out diagnoses"],
    answer: 1
  },
  {
    id: "w8_q7",
    type: "mcq",
    prompt: "Before opening a manualized treatment protocol in evidence-based practice, what must come first—and what does program fidelity demand?",
    options: [
      "Begin with a comprehensive assessment (formal assessments + clinical interviews) to establish a diagnosis; fidelity means adhering to the manual’s step-by-step modules",
      "Select the manualized treatment first, then diagnose afterward; fidelity means modifying modules freely",
      "Conduct a summative program evaluation first; fidelity means client confidentiality",
      "Skip assessment and rely on unstructured intuition"
    ],
    answer: 0
  },
  {
    id: "w8_q8",
    type: "mcq",
    prompt: "A researcher tests whether therapist gender (2 levels) and training model (3 levels) interact to shift two outcomes at once—client self-esteem and locus of control. Which statistical engine handles both dependent variables together?",
    options: ["One-way ANOVA", "Factorial ANOVA", "MANOVA (Multivariate Analysis of Variance)", "Chi-square"],
    answer: 2
  },
  {
    id: "w8_q9",
    type: "mcq",
    prompt: "Three of these threats distort what happens inside the lab; one only threatens whether results survive outside the Institute's walls. Which threatens external validity alone?",
    options: ["Ecological validity", "Instrumentation", "Selection of subjects", "Experimenter bias"],
    answer: 0
  },
  {
    id: "w8_q10",
    type: "mcq",
    prompt: "Tightening the alarm threshold from alpha = .05 to .01 guards against false positives (Type I), yet casts a longer shadow elsewhere. What happens to Type II error and statistical power?",
    options: [
      "Type II error decreases; statistical power increases",
      "Type II error increases; statistical power may decrease",
      "Both Type I and Type II errors drop to zero",
      "Type II error stays unchanged; only sample size affects it",
      "Statistical power doubles automatically"
    ],
    answer: 1
  },
  {
    id: "w8_q11",
    type: "mcq",
    prompt: "Why does a Solomon four-group design split subjects into two pretested groups and two un-pretested groups behind the glass?",
    options: [
      "To eliminate the need for random assignment",
      "To test whether the pretest itself sensitizes participants or interacts with the treatment",
      "To convert nominal data into interval data",
      "To replace qualitative focus groups"
    ],
    answer: 1
  },
  {
    id: "w8_q12",
    type: "matching",
    prompt: "Seven measurement rulers and evaluation tags lie inside File 00. Match each statistical or evaluation term to its definition:",
    pairs: [
      { left: "Nominal Scale", right: "Numbers represent categories or qualities only (e.g., gender)" },
      { left: "Interval Scale", right: "Equal units between numbers, but no true zero (e.g., standardized test scores, Fahrenheit)" },
      { left: "Ratio Scale", right: "Scale with equal units AND a true zero, allowing ratio comparisons (e.g., weight)" },
      { left: "Chi-Square", right: "Nonparametric test comparing observed vs. expected frequencies for nominal/categorical data" },
      { left: "Wilcoxon Signed-Rank Test", right: "Nonparametric test for two correlated/matched samples when scores are not normally distributed" },
      { left: "Formative Evaluation", right: "Ongoing \"process\" evaluation measuring how well a technique or program part is working" },
      { left: "Summative Evaluation", right: "End-of-cycle \"product\" evaluation determining whether overall program goals were met" }
    ]
  },
  {
    id: "w8_q13",
    type: "mcq",
    prompt: "A twenty-eight-year-old carries uncontrollable worry for a full year alongside restlessness, fatigue, and a blank mind. Under DSM-5-TR Criterion C for Generalized Anxiety Disorder, how many associated symptoms are required for an adult versus a child?",
    options: [
      "1 for adults; 1 for children",
      "3 for adults; 1 for children",
      "4 for adults; 2 for children",
      "6 for adults; 3 for children"
    ],
    answer: 1
  },
  {
    id: "w8_q14",
    type: "mcq",
    prompt: "A subject who once met criteria for Major Depressive Disorder has walked under an unbroken gray cloud for over two years with no manic or hypomanic peaks. Name the diagnosis.",
    options: [
      "Adjustment disorder",
      "Bipolar II disorder",
      "Persistent depressive disorder",
      "Disruptive mood dysregulation disorder"
    ],
    answer: 2
  }
];

/* ---- adapter (Claude): places her questions as extra rounds ----
   DSM questions -> Case File rooms (Wing 8). Research/statistics questions -> the Institute's
   research rooms (Wing 1), where those topics live. matching -> one round per pair. */
(function(){
  const Q={};SV_QUESTIONS_WING8.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    /* Case Files (DSM) */
    interviewroom:[mcq(Q.w8_q7)],
    lineup:       [mcq(Q.w8_q6)],
    planelineup:  [mcq(Q.w8_q5)],
    durationhall: [mcq(Q.w8_q13),mcq(Q.w8_q14)],
    /* Institute research rooms */
    power:   [mcq(Q.w8_q1),mcq(Q.w8_q10)],
    bridge:  [mcq(Q.w8_q2)],
    jfile:   [mcq(Q.w8_q3),mcq(Q.w8_q11)],
    watched: [pair(Q.w8_q4,0),pair(Q.w8_q4,1)],
    wheel:   [pair(Q.w8_q4,2),mcq(Q.w8_q9)],
    corr:    [pair(Q.w8_q4,3),pair(Q.w8_q4,4)],
    core:    [pair(Q.w8_q4,5)],
    court:   [mcq(Q.w8_q8),pair(Q.w8_q12,3)],
    sorting: [pair(Q.w8_q12,0),pair(Q.w8_q12,2)],
    normline:[pair(Q.w8_q12,1)],
    sea:     [pair(Q.w8_q12,4)],
    streams: [pair(Q.w8_q12,5),pair(Q.w8_q12,6)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();

;

/* ===== btg_research_exam_pack.js ===== */
/* Her research + exam pack (exact), then the adapter. */
const BTG_RESEARCH_EXAM_PACK = {
  mirrorRiddles: {
    "Solomon Four-Group Design": "Two rooms take the pretest, two step in blind—only then can you tell if the first question taught them the answer.",
    "Mediator vs. Moderator Variable": "One is the middle gear carrying the force from lever to door; the other is the dimmer switch changing how hard that force hits.",
    "Regression Artifact / Statistical Regression": "Pick only the tallest spikes from yesterday's storm, and tomorrow's ruler pulls them halfway back to the floor.",
    "Ecological Validity": "A bridge that holds inside Booth 4's sterile glass can still snap the moment you build it in the rain.",
    "Item Response Theory (IRT)": "Not every rung on the ladder carries the same weight—some test how high you can climb, others expose who is guessing in the dark.",
    "Differential Item Functioning (DIF)": "Two climbers reach the exact same height on the wall, yet one side's footholds are greased by the language on the plaque.",
    "Criterion-Related Validity (Concurrent vs. Predictive)": "One key opens the lock right now in front of the glass; the other key proves whether the door will still open six months down the hall.",
    "Construct Validity (Convergent vs. Discriminant)": "Like-colored beams should merge into one bright stripe, while unrelated shadows must stay cleanly apart.",
    "Standard Error of Estimate (SEE)": "Every forecast line drawn across the scatter plot carries a fog band—the weaker the correlation, the wider the mist.",
    "Factor Analysis": "Forty tangled wires enter the patchbay, yet only three master conduits actually power the wall.",
    "Cronbach's Alpha vs. KR-20": "One checks internal harmony when answers span a sliding scale; the other checks consistency when every switch is strictly pass or fail.",
    "Meta-Analysis": "Stack forty separate case files onto one brass scale—each weighted by its crowd size—to read the single true effect size.",
    "Type I vs. Type II Error Power Balance": "Tighten the alarm until no false shadow ever trips it, and you risk sleeping straight through the real breach.",
    "Likert vs. Semantic Differential Scale": "One asks how strongly you agree with a line on the wall; the other slides a marker between two opposite poles.",
    "Comprehensive Integration (The Exam Room)": "Eight wings, eight lenses, one desk—every red thread you logged on the glass leads back to your own intake file."
  },

  questions: [
    {
      id: "re_q1",
      area: "The Control Room",
      type: "mcq",
      prompt: "Four groups enter the Control Room: two take the baseline pretest, two enter cold. Which threat to internal validity does a Solomon four-group design specifically isolate that a standard pretest-posttest control group design cannot?",
      options: [
        "Pretest sensitization (interaction between testing and the treatment)",
        "Instrumentation decay across raters",
        "Differential attrition in longitudinal panels",
        "Hawthorne reactivity to one-way mirrors"
      ],
      answer: 0
    },
    {
      id: "re_q2",
      area: "The Control Room",
      type: "mcq",
      prompt: "In Booth 4's patchbay, an intervention only reduces panic when a client's social support is low, whereas high social support buffers the effect completely. Which role is social support playing?",
      options: ["Mediating variable", "Moderating variable", "Confounding criterion", "Dependent covariate"],
      answer: 1
    },
    {
      id: "re_q3",
      area: "The Control Room",
      type: "mcq",
      prompt: "When participants cannot be randomly assigned to existing clinical wings, which quasi-experimental design uses multiple pre- and post-observations over time to detect whether an intervention shifts the slope or level of a trend?",
      options: [
        "Interrupted time-series design",
        "Cross-sectional survey design",
        "Posttest-only randomized block design",
        "Correlational panel design"
      ],
      answer: 0
    },
    {
      id: "re_q4",
      area: "The Second Study",
      type: "mcq",
      prompt: "A counselor selects a sample by asking initial interviewees to refer other hidden survivors from the same network until the sample grows. Which nonprobability sampling method is being used?",
      options: ["Stratified random sampling", "Snowball sampling", "Systematic interval sampling", "Cluster probability sampling"],
      answer: 1
    },
    {
      id: "re_q5",
      area: "The Second Study",
      type: "mcq",
      prompt: "In a skewed distribution where a few extreme outliers pull the mean far to the right, which measure of central tendency and spread best resists distortion?",
      options: [
        "Mean and standard deviation",
        "Median and interquartile range (IQR)",
        "Mode and total range",
        "Geometric mean and variance"
      ],
      answer: 1
    },
    {
      id: "re_q6",
      area: "The Second Study",
      type: "matching",
      prompt: "Six research anomalies sit logged on the Second Study's dusk-violet console. Match each threat or concept to its exact mechanism:",
      pairs: [
        { left: "Statistical Regression", right: "Extreme pretest scorers moving closer to the group mean on retesting due to measurement error" },
        { left: "History Threat", right: "An external event occurring between pretest and posttest that alters outcomes alongside treatment" },
        { left: "Maturation Threat", right: "Natural biological or psychological changes in participants over time independent of treatment" },
        { left: "Diffusion of Treatment", right: "Control group participants learning about or adopting elements of the experimental intervention" },
        { left: "Compensatory Rivalry (John Henry Effect)", right: "Control group working harder specifically to outperform the experimental group" },
        { left: "Demand Characteristics", right: "Cues in the research setting that signal the hypothesis and alter participant behavior" }
      ]
    },
    {
      id: "re_q7",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "Dr. Marlowe's new intake scale correlates strongly (r = .78) with an established depression scale, while showing near-zero correlation (r = .06) with a spatial-reasoning test. Which two forms of construct validity are demonstrated?",
      options: [
        "Face validity and content validity",
        "Convergent validity and discriminant validity",
        "Concurrent validity and predictive validity",
        "Internal consistency and split-half reliability"
      ],
      answer: 1
    },
    {
      id: "re_q8",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "Which reliability coefficient is specifically designed for dichotomous (right/wrong, yes/no) test items rather than multi-point Likert items?",
      options: ["Kuder-Richardson Formula 20 (KR-20)", "Pearson product-moment r", "Spearman-Brown prophecy formula", "Cohen's kappa"],
      answer: 0
    },
    {
      id: "re_q9",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "On an assessment with a standard deviation of 15 and reliability of r = .84, the Standard Error of Measurement (SEM) equals 6. If a client scores 100, what is the approximate 95% confidence interval around their true score?",
      options: ["94 to 106", "88 to 112", "85 to 115", "97 to 103"],
      answer: 1
    },
    {
      id: "re_q10",
      area: "The Psychometrician",
      type: "mcq",
      prompt: "In Item Response Theory (IRT), what do the 'a' parameter and 'b' parameter on an item characteristic curve represent?",
      options: [
        "a = item discrimination; b = item difficulty",
        "a = item difficulty; b = pseudo-guessing",
        "a = norm percentile; b = standard error",
        "a = reliability coefficient; b = cut-score bias"
      ],
      answer: 0
    },
    {
      id: "re_q11",
      area: "The Psychometrician",
      type: "mcq",
      prompt: "When two examinees of equal underlying ability from different cultural backgrounds have significantly different probabilities of answering a test item correctly, the item exhibits:",
      options: [
        "Differential Item Functioning (DIF)",
        "Ipsative scoring bias",
        "Ceiling attenuation",
        "Speeded test variance"
      ],
      answer: 0
    },
    {
      id: "re_q12",
      area: "The Psychometrician",
      type: "matching",
      prompt: "Six psychometric ledgers lie open on the oxblood table. Match each test-construction concept to its exact role:",
      pairs: [
        { left: "Table of Specifications", right: "Blueprint grid ensuring content validity by mapping test items across content domains and cognitive levels" },
        { left: "Spearman-Brown Formula", right: "Estimates how reliability changes when a test is lengthened or shortened" },
        { left: "Ipsative Scoring", right: "Forced-choice format comparing a person's traits against themselves rather than a norm group" },
        { left: "Standard Error of Estimate (SEE)", right: "Margin of error when predicting a criterion score Y from a predictor score X" },
        { left: "Factor Analysis", right: "Statistical procedure reducing many observed items into underlying latent dimensions" },
        { left: "Cohen's Kappa", right: "Inter-rater agreement statistic for categorical ratings that corrects for chance agreement" }
      ]
    },
    {
      id: "re_q13",
      area: "The Exam Room",
      type: "mcq",
      prompt: "In the Exam Room, a counselor suspects a 15-year-old client is experiencing acute suicidal intent with a specific plan, while the client begs the counselor not to tell her parents. Balancing autonomy, beneficence, and nonmaleficence, what is the required ethical action?",
      options: [
        "Maintain strict confidentiality to preserve therapeutic trust and adolescent autonomy",
        "Breach confidentiality as needed to protect the client's life, involve guardians/crisis supports, and document rationale",
        "Wait until the next scheduled session to reassess intent before notifying anyone",
        "Obtain a subpoena before contacting the client's emergency contact"
      ],
      answer: 1
    },
    {
      id: "re_q14",
      area: "The Exam Room",
      type: "mcq",
      prompt: "A program evaluator combines effect sizes across 32 randomized counseling studies using standardized mean differences and finds an overall weighted d = 0.68. Which method was used, and how large is the effect?",
      options: [
        "Factor analysis; small effect",
        "Meta-analysis; moderate-to-large effect",
        "Path analysis; negligible effect",
        "Single-subject reversal; clinically insignificant"
      ],
      answer: 1
    },
    {
      id: "re_q15",
      area: "The Exam Room",
      type: "mcq",
      prompt: "During an intake in Booth 4, a bilingual client's symptoms look like disorganized thought in English but reflect culturally normative spiritual expressions when assessed in her primary language using the Cultural Formulation Interview. Which error was narrowly avoided?",
      options: [
        "Pathologizing cultural variations (cultural encapsulation / diagnostic bias)",
        "Type II statistical error",
        "Criterion contamination",
        "Ipsative ceiling effect"
      ],
      answer: 0
    }
  ],

  btgAnchorRooms: [
    {
      id: "btg_controlroom",
      area: "The Control Room",
      bg: "controlroom",
      mechId: "pzValveRoute",
      promptClue: "SOLOMON FOUR-GROUP VALVE: Route steam only through the two un-pretested arms to isolate treatment from testing.",
      pieces: [
        { label: "Pretest Sensitization Check", correct: true },
        { label: "Matched-Pair Attrition", correct: false },
        { label: "Double-Blind Placebo", correct: false },
        { label: "Cross-Sectional Norm", correct: false }
      ],
      questionIds: ["re_q1", "re_q2"],
      redObject: { id: "red_cr_patch", name: "Crimson Patch-Bay Jumper", log: "Booth 4 Note: The control group wasn't behind the glass—they were running the console." },
      echoClip: "Two groups entered blind. Only they know whether the room changed them or the questions did."
    },
    {
      id: "btg_secondstudy",
      area: "The Second Study",
      bg: "mediatorloop",
      mechId: "pzTetherLead",
      promptClue: "MEDIATOR VS. MODERATOR: Snip the false direct wire; route force through the middle gear.",
      pieces: [
        { label: "Mediating Mechanism", correct: true },
        { label: "Spurious Outlier", correct: false },
        { label: "Nominal Covariate", correct: false },
        { label: "Floor Attenuation", correct: false }
      ],
      questionIds: ["re_q4", "re_q5"],
      redObject: { id: "red_ss_spool", name: "Crimson Outlier Spool", log: "Booth 4 Note: Every extreme score on the second study pulled back toward 04:17." },
      echoClip: "Nothing moves from A to C without turning the gear in the middle."
    },
    {
      id: "btg_instrumentroom",
      area: "The Instrument Room",
      bg: "scoresafe",
      mechId: "pzIrisLock",
      promptClue: "CONVERGENT & DISCRIMINANT VAULT: Align the inner ring with matching constructs and lock out unrelated noise.",
      pieces: [
        { label: "Convergent + Discriminant", correct: true },
        { label: "Face + Speeded", correct: false },
        { label: "Ipsative + Nominal", correct: false },
        { label: "Split-Half + Halo", correct: false }
      ],
      questionIds: ["re_q7", "re_q8"],
      redObject: { id: "red_ir_caliper", name: "Crimson Brass Caliper", log: "Booth 4 Note: The instrument never drifted—the norm group was swapped." },
      echoClip: "True constructs gather together; false ones scatter at the door."
    },
    {
      id: "btg_psychometrician",
      area: "The Psychometrician",
      bg: "raterloop",
      mechId: "pzTurningWalkway",
      promptClue: "IRT & DIF BRIDGE: Rotate the walkway until equal-ability climbers cross without biased friction.",
      pieces: [
        { label: "Differential Item Functioning", correct: true },
        { label: "Cronbach Alpha Drift", correct: false },
        { label: "Stanine Rounding", correct: false },
        { label: "Range Restriction", correct: false }
      ],
      questionIds: ["re_q10", "re_q11"],
      redObject: { id: "red_pm_stencil", name: "Crimson Item-Bank Stencil", log: "Booth 4 Note: Item 17 was calibrated to fail anyone who spoke outside the script." },
      echoClip: "Same climb, different footing—spot which rung was tilted."
    },
    {
      id: "btg_examroom",
      area: "The Exam Room",
      bg: "examroom",
      mechId: "pzPrismSplit",
      promptClue: "FINAL SYNTHESIS PRISM: Converge Ethics, Culture, and Research beams onto the File 00 exit.",
      pieces: [
        { label: "Nonmaleficence + CFI + Fidelity", correct: true },
        { label: "Encapsulation + Type I Error", correct: false },
        { label: "Dual Role + Unpiloted Scale", correct: false },
        { label: "Passive Observation Only", correct: false }
      ],
      questionIds: ["re_q13", "re_q15"],
      redObject: { id: "red_er_key", name: "Crimson Master Scantron Key", log: "Booth 4 Final Entry: All five rooms were grading the observer, not the examinee." },
      echoClip: "Eight wings collapse into one pane. Step through."
    }
  ],

  replayRooms: [
    // The Control Room (4 rooms)
    { id: "sv_cr_1", area: "The Control Room", bg: "twinrooms", behavior: "mirrorStep", mechId: "svDualPendulum", pieces: ["Equivalent Forms", "Face Validity", "Nominal Split"], redObject: "Crimson Twin-Gear", memoryGateQuestionId: "re_q1" },
    { id: "sv_cr_2", area: "The Control Room", bg: "patchbay", behavior: "tetherPull", mechId: "svFamilyStrings", pieces: ["Interaction Effect", "Main Effect Only", "Zero Variance"], redObject: "Crimson Patch Cord", memoryGateQuestionId: "re_q2" },
    { id: "sv_cr_3", area: "The Control Room", bg: "fourrooms", behavior: "timeRewind", mechId: "svABAWallLamp", pieces: ["Interrupted Time-Series", "One-Shot Case Study", "Static Group"], redObject: "Crimson Relay Fuse", memoryGateQuestionId: "re_q3" },
    { id: "sv_cr_4", area: "The Control Room", bg: "signaldesk", behavior: "gazeStealth", mechId: "svRedWireSnip", pieces: ["Eliminate Reactivity", "Increase Demand Cues", "Force Attrition"], redObject: "Crimson Tally Counter", memoryGateQuestionId: "re_q1" },

    // The Second Study (4 rooms)
    { id: "sv_ss_1", area: "The Second Study", bg: "datacrime", behavior: "weightDrop", mechId: "svElasticRebound", pieces: ["Regression to the Mean", "Ceiling Attenuation", "Positive Skew"], redObject: "Crimson Plumb Bob", memoryGateQuestionId: "re_q6" },
    { id: "sv_ss_2", area: "The Second Study", bg: "samplingroom", behavior: "conveyorSync", mechId: "svStrataLift", pieces: ["Snowball & Stratified", "Convenience Only", "Biased Quota"], redObject: "Crimson Sample Vial", memoryGateQuestionId: "re_q4" },
    { id: "sv_ss_3", area: "The Second Study", bg: "voshearing", behavior: "cadenceKnock", mechId: "svStillnessChime", pieces: ["Median & IQR", "Mean & SD", "Raw Mode"], redObject: "Crimson Gavel Pin", memoryGateQuestionId: "re_q5" },
    { id: "sv_ss_4", area: "The Second Study", bg: "shaperoom", behavior: "beamMix", mechId: "svErrorBandWalk", pieces: ["Control Diffusion", "Ignore History", "Drop Control Arm"], redObject: "Crimson Lens Wedge", memoryGateQuestionId: "re_q6" },

    // The Instrument Room (4 rooms)
    { id: "sv_ir_1", area: "The Instrument Room", bg: "nightdesk", behavior: "springLaunch", mechId: "svCeilingStop", pieces: ["KR-20 Dichotomous", "Cronbach Likert", "Spearman Rank"], redObject: "Crimson Nib Pen", memoryGateQuestionId: "re_q8" },
    { id: "sv_ir_2", area: "The Instrument Room", bg: "report9", behavior: "shadowTrace", mechId: "svInkPebbles", pieces: ["95% CI: 88 to 112", "68% CI: 94 to 106", "Zero SEM Band"], redObject: "Crimson Blotter Stamp", memoryGateQuestionId: "re_q9" },
    { id: "sv_ir_3", area: "The Instrument Room", bg: "experttest", behavior: "beamMix", mechId: "svTriBeamStair", pieces: ["Convergent r = .78", "Criterion Contamination", "Speeded Variance"], redObject: "Crimson Tuning Fork", memoryGateQuestionId: "re_q7" },
    { id: "sv_ir_4", area: "The Instrument Room", bg: "curvegarden", behavior: "gravityInvert", mechId: "svJitterFunnel", pieces: ["Narrow SEE Band", "Widen Error Band", "Drop Reliability"], redObject: "Crimson Bell Jar", memoryGateQuestionId: "re_q9" },

    // The Psychometrician (4 rooms)
    { id: "sv_pm_1", area: "The Psychometrician", bg: "historyhall", behavior: "mirrorStep", mechId: "svBoothGlare", pieces: ["Cohen's Kappa", "Simple % Agreement", "Raw Variance"], redObject: "Crimson Archive Tag", memoryGateQuestionId: "re_q12" },
    { id: "sv_pm_2", area: "The Psychometrician", bg: "itembank", behavior: "conveyorSync", mechId: "svConveyorRhythm", pieces: ["Table of Specifications", "Unpiloted Pool", "Random Cut Score"], redObject: "Crimson Punch Card", memoryGateQuestionId: "re_q12" },
    { id: "sv_pm_3", area: "The Psychometrician", bg: "courtwall", behavior: "temperatureShift", mechId: "svClusterGlow", pieces: ["IRT a=Discrim, b=Diff", "Ipsative Norming", "Nominal Scaling"], redObject: "Crimson Seal Wax", memoryGateQuestionId: "re_q10" },
    { id: "sv_pm_4", area: "The Psychometrician", bg: "rawdata", behavior: "shadowTrace", mechId: "svHeightCutout", pieces: ["Flag DIF Bias", "Keep Biased Item", "Lower Alpha"], redObject: "Crimson Ledger Ribbon", memoryGateQuestionId: "re_q11" },

    // The Exam Room (4 rooms)
    { id: "sv_er_1", area: "The Exam Room", bg: "examroom", behavior: "tetherPull", mechId: "svRedAlarmBreak", pieces: ["Protect Life / Duty", "Hold Secret at All Cost", "Wait Until Next Week"], redObject: "Crimson Emergency Pencil", memoryGateQuestionId: "re_q13" },
    { id: "sv_er_2", area: "The Exam Room", bg: "examroom", behavior: "weightDrop", mechId: "svElevenLocks", pieces: ["Meta-Analysis d = 0.68", "Single Case N = 1", "Qualitative Memo"], redObject: "Crimson Brass Weight", memoryGateQuestionId: "re_q14" },
    { id: "sv_er_3", area: "The Exam Room", bg: "examroom", behavior: "cadenceKnock", mechId: "svGramophoneBeat", pieces: ["Use CFI in Primary Lang", "Diagnose Thought Disorder", "Ignore Cultural Context"], redObject: "Crimson Hourglass", memoryGateQuestionId: "re_q15" },
    { id: "sv_er_4", area: "The Exam Room", bg: "examroom", behavior: "mirrorStep", mechId: "svMasterBreaker", pieces: ["Integrate All 8 Wings", "Reset File 00", "Lock Booth 4"], redObject: "Crimson Booth 4 Passkey", memoryGateQuestionId: "re_q13" }
  ]
};

/* ===== adapter (Claude): wires her pack into the game. Phone system untouched. ===== */
(function(){
const P=BTG_RESEARCH_EXAM_PACK,Q={};P.questions.forEach(q=>Q[q.id]=q);
const pairGate=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length;return{q:'Which is this? '+q.pairs[i].right+'.',o:[L[i],L[(i+2)%n],L[(i+4)%n]],w:q.pairs[i].left+'.'}};
const mcqGate=q=>({q:q.prompt,o:[q.options[q.answer]].concat(q.options.filter((x,i)=>i!==q.answer))});
const GATE_PAIR={sv_ss_1:0,sv_ss_4:3,sv_pm_1:5,sv_pm_2:0};   // matching questions used as gates: which pair

/* ---- 1. Mirror riddles, by room ---- */
const RID={controlroom:['Solomon Four-Group Design'],mediatorloop:['Mediator vs. Moderator Variable'],datacrime:['Regression Artifact / Statistical Regression'],
 surveyhall:['Ecological Validity'],itembank:['Item Response Theory (IRT)'],rawdata:['Differential Item Functioning (DIF)'],scoresafe:['Criterion-Related Validity (Concurrent vs. Predictive)'],
 experttest:['Construct Validity (Convergent vs. Discriminant)'],curvegarden:['Standard Error of Estimate (SEE)'],patchbay:['Factor Analysis'],nightdesk:["Cronbach's Alpha vs. KR-20"],
 fxresearch:['Meta-Analysis'],signaldesk:['Type I vs. Type II Error Power Balance'],raterloop:['Likert vs. Semantic Differential Scale'],fxcounsel:['Comprehensive Integration (The Exam Room)']};
const out={};for(const r in RID)out[r]=RID[r].map(k=>P.mirrorRiddles[k]).filter(Boolean);SVR_RIDDLES(out);

/* ---- 2. Replay rooms: her behavior, mechId, pieces (first = right), red object and gate.
   Claude wrote the question each set of pieces answers, and the why lines. ---- */
const EXAMROOM={sv_er_1:'fxethics',sv_er_2:'fxresearch',sv_er_3:'fxculture',sv_er_4:'fxcounsel'};
const T={
 sv_cr_1:["Two versions of one test, built from the same blueprint, correlate at .88 in the same group. Which reliability?",["That's how a test looks, not reliability.","Not a reliability method."],"Equivalent (alternate) forms: two versions with the same content, correlated."],
 sv_cr_2:["In a two-way ANOVA, therapy helps women but not men. What did the study find?",["A main effect alone would hold for both groups.","There's plenty of variance here."],"An interaction: one factor's effect depends on the level of the other."],
 sv_cr_3:["Weekly panic ratings for 10 weeks before and 10 weeks after a program, with no control group. Which design?",["That's a single measurement after treatment.","That compares two intact groups once, after treatment."],"Interrupted time-series: many observations before and after, watching for a change in level or slope."],
 sv_cr_4:["Why do researchers hide the recorder and use unobtrusive measures?",["Demand cues are what they're trying to remove.","Dropout is a threat, not a goal."],"Unobtrusive measures reduce reactivity: people changing because they know they're watched."],
 sv_ss_1:["Clients picked for extreme anxiety scores improve on retest with no treatment. Why?",["That's scores bunching at the top of a test.","That's a distribution's shape, not change over time."],"Regression to the mean: extreme scores drift toward the average on retest."],
 sv_ss_2:["A study of hidden survivors grows by referral, then balances each age band at random. Which methods?",["Referral plus deliberate balancing is more than convenience.","Quota fills set numbers without chance; this balances with chance."],"Snowball sampling reaches hidden networks; stratifying keeps each band represented."],
 sv_ss_3:["A few huge outliers stretch the data. Which pair best describes center and spread?",["Both are pulled by outliers.","The mode says little about spread."],"The median and the IQR resist outliers."],
 sv_ss_4:["Control-group clients keep hearing about the new technique from treated friends. What should the researcher do?",["History is an outside event; this is treatment leaking.","Without a control group there's nothing to compare."],"Diffusion of treatment: keep the groups apart so the control group stays untreated."],
 sv_ir_1:["A test scored only right or wrong needs an internal consistency estimate. Which?",["Alpha suits multi-point items like Likert scales.","That's a rank-order correlation."],"KR-20 is internal consistency for dichotomous items; alpha extends it to multi-point items."],
 sv_ir_2:["The SEM is 6 and the score is 100. Which band gives about 95% confidence?",["True for 68%, but you need 95%.","Every score carries error."],"95% is about ±2 SEM: 100 ± 12 = 88 to 112."],
 sv_ir_3:["A new scale correlates .78 with an established measure of the same trait. What does that number show?",["That's when the criterion is shaped by knowing the predictor.","That's about time limits."],"A strong correlation with the same construct is convergent validity."],
 sv_ir_4:["As the predictor-criterion correlation rises, what happens to prediction error?",["Error widens as the correlation weakens.","That isn't how it works."],"SEE = SDy × √(1 − r²): a higher correlation means a narrower band."],
 sv_pm_1:["Two raters sort clients into categories. Which statistic corrects their agreement for chance?",["That doesn't correct for chance.","Not an agreement index."],"Cohen's kappa: chance-corrected agreement for categorical ratings."],
 sv_pm_2:["Before writing items, the builder maps content areas against thinking levels. What's the tool?",["Items get piloted later; this is the blueprint.","Cut scores are set on purpose, later."],"A table of specifications supports content validity."],
 sv_pm_3:["On an item characteristic curve, what do the a and b parameters mean?",["That compares a person with herself.","That's a scale of measurement."],"IRT: a = discrimination (slope), b = difficulty (location), c = guessing."],
 sv_pm_4:["Equal-ability examinees from two groups pass an item at very different rates. What should the developer do?",["That keeps an unfair item.","Alpha isn't the problem here."],"Differential item functioning: flag the item, then review or remove it."],
 sv_er_1:["A teen client has a suicide plan and begs you not to tell her parents. What comes first?",["Confidentiality yields to danger to life.","The risk is now."],"Protect life: break confidentiality as needed, involve guardians and crisis supports, and document."],
 sv_er_2:["Thirty-two studies' effect sizes are pooled into one weighted estimate. What is it?",["That's one participant.","No numbers are pooled there."],"Meta-analysis combines effect sizes; d = 0.68 is moderate to large (0.2 small, 0.5 medium, 0.8 large)."],
 sv_er_3:["A bilingual client's speech sounds disorganized in English. What comes first?",["That risks pathologizing culture.","Culture shapes how distress shows."],"Assess in her primary language with the Cultural Formulation Interview before diagnosing."],
 sv_er_4:["The last case blends ethics, culture, assessment and theory. How do you answer it?",["Starting over erases what you've learned.","Shutting the door doesn't answer the case."],"Integration: real cases draw on all eight areas at once."]
};
const TAIL=['still warm.','left exactly where you would find it.','tagged with today\'s date.','humming faintly at 4:17.','set down as if someone just stepped away.'];
const add={};
P.replayRooms.forEach((r,i)=>{const t=T[r.id];if(!t)return;const key=EXAMROOM[r.id]||r.bg;
  const gq=Q[r.memoryGateQuestionId];let gate=null;if(gq)gate=gq.type==='matching'?pairGate(gq,GATE_PAIR[r.id]||0):mcqGate(gq);
  add[key]={mechId:r.mechId,behavior:r.behavior,q:t[0],
    pieces:r.pieces.map((p,j)=>j===0?{t:p,ok:1}:{t:p,why:t[1][j-1]||''}),w:t[2],
    redObject:r.redObject+', '+TAIL[i%TAIL.length],memoryGate:gate}});
SVR_ADD(add);

/* ---- 3. Behind the Glass: her echo lines, red objects and questions for 5 chapters.
   Each chapter keeps its existing mechanic (twice-each rule). index.html merges this into BTG. ---- */
const BW={re_q1:"Solomon four-group: comparing pretested and unpretested groups shows whether the pretest itself changed the outcome.",
 re_q2:"A moderator changes how strong an effect is (here, for whom it works). A mediator explains how it works.",
 re_q7:"Convergent: high correlation with the same construct. Discriminant: low correlation with unrelated ones.",
 re_q8:"KR-20 is for dichotomous items; Cronbach's alpha handles multi-point items.",
 re_q10:"IRT: a = discrimination (slope), b = difficulty (location), c = guessing.",
 re_q11:"DIF: examinees of equal ability answer an item differently by group. Flag and review it.",
 re_q13:"Life comes first: breach as needed, involve guardians and crisis supports, and document why.",
 re_q15:"Assessing in her primary language with the CFI kept a cultural expression from being pathologized."};
const mc=(id,pre)=>{const q=Q[id];return{q:(pre||'')+q.prompt,o:[q.options[q.answer]].concat(q.options.filter((x,i)=>i!==q.answer)),n:'',w:BW[id]||''}};
const A={};P.btgAnchorRooms.forEach(a=>A[a.area]=a);
const red=a=>({name:a.redObject.name,log:a.redObject.log});
window.SVR_BTG_PATCH={
 rs1:{echo:A['The Control Room'].echoClip,red:red(A['The Control Room']),q:[mc('re_q1'),mc('re_q2')]},
 rs2:{echo:A['The Second Study'].echoClip,red:red(A['The Second Study']),q:[      /* spelling lock: words, not options */
   {q:"Snip the false direct wire and route the force through the middle gear. The variable that explains HOW A leads to C is the...",word:'MEDIATOR',n:'It sits in the middle of the path.',w:"A mediator carries the effect: A works through it to reach C."},
   {q:Q.re_q4.prompt,word:'SNOWBALL',n:'Each interviewee brings in the next.',w:"Snowball sampling: participants refer others from hidden networks. It's nonprobability."},
   {q:Q.re_q5.prompt+' Spell the measure of center.',word:'MEDIAN',n:'The middle score, untouched by the outliers.',w:"In skewed data the median (with the IQR for spread) resists outliers; the mean and SD get pulled."}]},
 as1:{echo:A['The Instrument Room'].echoClip,red:red(A['The Instrument Room']),q:[mc('re_q7'),mc('re_q8')]},
 as2:{echo:A['The Psychometrician'].echoClip,red:red(A['The Psychometrician']),q:[mc('re_q10'),mc('re_q11')]},
 fin:{echo:A['The Exam Room'].echoClip,red:red(A['The Exam Room']),q:[mc('re_q13','OUTER RING: '),mc('re_q15','INNER RING: ')]}
};
})();

;

/* ===== btg_phone_data.js ===== */
/* Her Behind-the-Glass phone messages (exact; her two halves joined at btg_msg_n10). Wired in index.html: btgPhone(). */
const BTG_PHONE_DATA = {
  contacts: [
    { id: "dispatch", name: "Booth 4 Dispatch", subtitle: "Shift Control / Telemetry" },
    { id: "unknown_417", name: "4:17", subtitle: "Unregistered / Misrouted Signal" },
    { id: "note_to_self", name: "Note to Self", subtitle: "Personal Shift Log" },
    { id: "sam", name: "Sam", subtitle: "Outside Line" }
  ],

  messages: [
    // --- 1. BOOTH 4 DISPATCH / SHIFT CONTROL ---
    {
      id: "btg_msg_d1",
      contact: "dispatch",
      wing: 1,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Shift 04 logged. For program continuity: keep the observation side dark, clear the frost, and tag the red object before you move to the next wing."
    },
    {
      id: "btg_msg_d2",
      contact: "dispatch",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Minor baseline variance in Booth 4. Nothing punitive. Please confirm the observer is seated behind the tinted pane — not standing on the norm curve."
    },
    {
      id: "btg_msg_d3",
      contact: "dispatch",
      wing: 2,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: Your galvanic skin response spiked in Wing 2. We'd call that boundary drift. Gentle reminder: you are calibrating the Dollhouse... not living in it."
    },
    {
      id: "btg_msg_d4",
      contact: "dispatch",
      wing: 3,
      trigger: "wing_enter",
      tier: "OUT",
      text: "Booth 4 Dispatch: Please refrain from tapping the partition during Remy’s 3 a.m. session. Subject reactivity skews the baseline, and we’d hate to note it in your file."
    },
    {
      id: "btg_msg_d5",
      contact: "dispatch",
      wing: 3,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Audio from the 3 a.m. line is bleeding into the booth. If the empty chair addresses you by name, mute your headset. That’s procedure, not concern."
    },
    {
      id: "btg_msg_d6",
      contact: "dispatch",
      wing: 4,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Ministry sensors flagged an unregistered silhouette inside the booth. Keep your badge turned inward toward the dark. We’ll reconcile the headcount later."
    },
    {
      id: "btg_msg_d7",
      contact: "dispatch",
      wing: 4,
      trigger: "red_object",
      tier: "OUT",
      text: "Booth 4 Dispatch: Red object #14 was logged from inside Booth 4, not the floor below. Please re-verify your intake badge... at your earliest convenience."
    },
    {
      id: "btg_msg_d8",
      contact: "dispatch",
      wing: 5,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Hearing transcript #09 is sealed under Section B, for everyone’s protection. Do not reply to inquiries from Dr. Vale’s office."
    },
    {
      id: "btg_msg_d9",
      contact: "dispatch",
      wing: 6,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Unauthorized backlight in Wing 6. Step away from the dimmer — you’re absorbing residual affect. Emotional regulation is part of your shift."
    },
    {
      id: "btg_msg_d10",
      contact: "dispatch",
      wing: 7,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: Spotlight glare has crossed the observation threshold. You are no longer logging group cohesion... you are participating in it. Please step back."
    },
    {
      id: "btg_msg_d11",
      contact: "dispatch",
      area: "The Control Room",
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: The Solomon four-group design requires two un-pretested arms. Stop feeding answers through the patchbay to the subjects below. This is a design-integrity matter."
    },
    {
      id: "btg_msg_d12",
      contact: "dispatch",
      wing: 8,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: File 00 is sealed for your protection. Please do not invert the master breaker. Curiosity is noted — not rewarded.",
      replies: [
        { label: "[Clinical] Acknowledged. Returning to standard protocol.", response: "Booth 4 Dispatch: Protocol lock confirmed. Remain seated until 04:18." },
        { label: "[Personal] Why does File 00 have my handwriting on it?", response: "Booth 4 Dispatch: [SIGNAL INTERRUPTED — UNAUTHORIZED QUERY]" }
      ]
    },
    {
      id: "btg_msg_d13",
      contact: "dispatch",
      area: "The Exam Room",
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Final evaluation complete. Thank you for your cooperation. Remain in Booth 4 until Shift Control unlocks the outer door.",
      replies: [
        { label: "[Clinical] Standing by for shift relief.", response: "Booth 4 Dispatch: Relief team delayed. Keep your eyes off the ceiling glass." },
        { label: "[Defiant] The outer door has been bolted from the inside since 4:17.", response: "Booth 4 Dispatch: [NO CARRIER]" }
      ]
    },

    // --- 2. THE UNKNOWN ONES ("4:17" & MISROUTED LEAKS) ---
    {
      id: "btg_msg_u1",
      contact: "unknown_417",
      wing: 1,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: You keep wiping the dust off my side of the mirror. Did you ever notice it only collects on yours?"
    },
    {
      id: "btg_msg_u2",
      contact: "unknown_417",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: You graded June’s pulse on the screen, Archivist. Did you check whose wrist the sensor is strapped to?"
    },
    {
      id: "btg_msg_u3",
      contact: "unknown_417",
      wing: 1,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Nursery-02): Gray—the dollhouse wallpaper just shifted to cyan on its own. Tell Marlowe to stop running tests on our floor."
    },
    {
      id: "btg_msg_u4",
      contact: "unknown_417",
      wing: 2,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: Every time you mark a topic \"Not quite,\" the room gets a little colder in here."
    },
    {
      id: "btg_msg_u5",
      contact: "unknown_417",
      wing: 2,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: You left the Dollhouse lamp on again. The silhouette in the corner remembers your footsteps."
    },
    {
      id: "btg_msg_u6",
      contact: "unknown_417",
      wing: 2,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Ext. 304): Remy—if you’re still awake on the 3 a.m. line, don’t answer the door. The second chair isn’t empty tonight."
    },
    {
      id: "btg_msg_u7",
      contact: "unknown_417",
      wing: 3,
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: Dr. Vane pulled up a second chair for you. Why are you still pretending there’s glass between us?"
    },
    {
      id: "btg_msg_u8",
      contact: "unknown_417",
      wing: 3,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Diner-06): Cole—the 3 a.m. jukebox is playing the reel-to-reel tape from Dr. Vane’s office. Track 4 isn't on the menu."
    },
    {
      id: "btg_msg_u9",
      contact: "unknown_417",
      wing: 4,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Gala-09): Who unredacted the Booth 4 trials from the Ethics packet? Vale is asking for names."
    },
    {
      id: "btg_msg_u10",
      contact: "unknown_417",
      wing: 5,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: Five weights hang that chandelier, and you’re standing right underneath the heaviest one."
    },
    {
      id: "btg_msg_u11",
      contact: "unknown_417",
      wing: 5,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Stage-07): Mara—there’s someone sitting in the dark booth behind the velvet curtain with a red clipboard. Is that part of Act Two?"
    },
    {
      id: "btg_msg_u12",
      contact: "unknown_417",
      wing: 6,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Precinct-00): Hale—the witness clock stopped at 4:17 in all eight rooms. Stop looking at the floor and look at the ceiling glass."
    },
    {
      id: "btg_msg_u13",
      contact: "unknown_417",
      wing: 7,
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: I’m not one of the eight subjects, Archivist. I’m the version of you that stayed behind when the booth door clicked shut."
    },
    {
      id: "btg_msg_u14",
      contact: "unknown_417",
      area: "The Instrument Room",
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: Every ruler in this room was carved to your exact height—and you still keep hitting your head on the ceiling."
    },
    {
      id: "btg_msg_u15",
      contact: "unknown_417",
      wing: 8,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: Seven cases closed, one still open on your desk. Look at the intake photo in File 00 before Dr. Rook shreds it."
    },
    {
      id: "btg_msg_u16",
      contact: "unknown_417",
      wing: 8,
      trigger: "red_object",
      tier: "AMB",
      text: "4:17: Clock’s at 4:16. Flip the breaker before it rolls over."
    },
    {
      id: "btg_msg_u17",
      contact: "unknown_417",
      area: "The Exam Room",
      trigger: "red_object",
      tier: "AMB",
      text: "Unknown (Booth-04-Archive): Intake #00: June / Remy / Mira / Sloane / Cole / Juno / Hale — composite profile active. Do not wake the subject."
    },

    // --- 3. THE "NOTE TO SELF" THREAD (SILENT BADGE-ONLY LOGS) ---
    {
      id: "btg_msg_n1",
      contact: "note_to_self",
      wing: 1,
      trigger: "wing_enter",
      tier: "OUTBACK",
      text: "Note to Self [Pre-Shift Timestamp]: Raw to z: subtract mean, divide by SD. Don’t forget to check June’s baseline before the 4:17 reset."
    },
    {
      id: "btg_msg_n2",
      contact: "note_to_self",
      wing: 1,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Test-retest only works if the room stays the same. Something in Booth 4 keeps changing between shifts."
    },
    {
      id: "btg_msg_n3",
      contact: "note_to_self",
      wing: 2,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Object permanence check: just because you turn off the booth lamp doesn't mean the things on the other side stop watching you."
    },
    {
      id: "btg_msg_n4",
      contact: "note_to_self",
      wing: 3,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Transference note: if you catch yourself flinching at Dr. Vane’s voice, check whose name is on your own badge."
    },
    {
      id: "btg_msg_n5",
      contact: "note_to_self",
      wing: 4,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: The Glass Ministry doesn’t actually look at faces. They only look at what fits the frame."
    },
    {
      id: "btg_msg_n6",
      contact: "note_to_self",
      wing: 5,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Assent isn’t consent. If someone locked the door from the outside, the signature doesn’t count."
    },
    {
      id: "btg_msg_n7",
      contact: "note_to_self",
      wing: 6,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Super’s rainbow only works if you don’t burn out every fuse on one role. How many hours have you been clocked into Booth 4?"
    },
    {
      id: "btg_msg_n8",
      contact: "note_to_self",
      wing: 7,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Stop calling it \"observation.\" You’ve been sitting in the balcony with the house lights down for three days."
    },
    {
      id: "btg_msg_n9",
      contact: "note_to_self",
      area: "The Control Room",
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Hawthorne effect reminder: people act differently when they know the glass is backlit. Check which side of the mirror the light is on."
    },
    {
      id: "btg_msg_n10",
      contact: "note_to_self",
      area: "The Psychometrician",
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Differential Item Functioning: if an item fails everyone except the person who wrote the key, the test isn't measuring ability—it's a trap."
    },
    {
      id: "btg_msg_n11",
      contact: "note_to_self",
      wing: 8,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Dissociative fugue symptoms: sudden travel, lost time, unfamiliar badge on your coat. Check your pockets before talking to Dr. Rook."
    },
    {
      id: "btg_msg_n12",
      contact: "note_to_self",
      wing: 8,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: If you wake up in Booth 4 and don’t remember walking in—do NOT trust Dispatch. Look at the red objects in reverse order."
    },
    {
      id: "btg_msg_n13",
      contact: "note_to_self",
      area: "The Exam Room",
      trigger: "memory_gate",
      tier: "OUTBACK",
      text: "Note to Self: Look at the first letter of every red object you tagged. You didn't collect them for the Institute—you left them to find your way out."
    },

    // --- 4. SAM (THE OUTSIDE ANCHOR) ---
    {
      id: "btg_msg_s1",
      contact: "sam",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Left soup on the stove if you get back late. Good luck with the final practice exam—don’t stay at the lab past midnight."
    },
    {
      id: "btg_msg_s2",
      contact: "sam",
      wing: 2,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Still cramming developmental stages? You texted me \"object permanence\" at 2 a.m. with no context lol.",
      replies: [
        { label: "[Brush off] Sorry, brain is fried. Just finishing a shift.", response: "Sam: Okay, just don't pull an all-nighter again." },
        { label: "[Slip] Did I? I don’t remember sending that.", response: "Sam: ...are you messing with me or are you actually exhausted?" }
      ]
    },
    {
      id: "btg_msg_s3",
      contact: "sam",
      wing: 3,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Hey, you left your CPCE flashcards on the kitchen table. Want me to drop them off at the front desk or are you already done?",
      replies: [
        { label: "[Reassure] Keep them there—I’ve got everything I need in front of me.", response: "Sam: Sounds good, text me when you're heading out." },
        { label: "[Confused] I brought my flashcards with me. They’re right here on the console.", response: "Sam: Wait what? I’m literally looking at them on our table right now." }
      ]
    },
    {
      id: "btg_msg_s4",
      contact: "sam",
      wing: 4,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Hey—your phone’s been going straight to a weird dial tone all afternoon. Are you still at the building on 4th Street?"
    },
    {
      id: "btg_msg_s5",
      contact: "sam",
      wing: 5,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: It’s been two days. Your advisor said your exam isn’t until next week, so what shift are you actually covering?"
    },
    {
      id: "btg_msg_s6",
      contact: "sam",
      wing: 6,
      trigger: "room_clear",
      tier: "AMB",
      text: "Sam: I drove past 4th Street after work. The lobby is dark and there’s no \"Booth 4\" on the directory. Call me back, please."
    },
    {
      id: "btg_msg_s7",
      contact: "sam",
      area: "The Instrument Room",
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Just checking in—your location pin on my phone hasn't moved from that corner of 4th Street since yesterday evening. Everything okay?"
    },
    {
      id: "btg_msg_s8",
      contact: "sam",
      wing: 7,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: I got a weird call from your number at 4:17—just breathing and static. Tell me where you are.",
      replies: [
        { label: "[Clinical] I’m fine. Just wrapping up an ethics review. Go to sleep.", response: "Sam: That doesn't even sound like you. Pick up when I call." },
        { label: "[Honest] I’m still inside. If I don’t come out tonight, look for File 00.", response: "Sam: What is File 00?! Stay right there, I’m coming down to 4th Street." }
      ]
    },
    {
      id: "btg_msg_s9",
      contact: "sam",
      wing: 8,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: I talked to the security guard downstairs. He said nobody’s signed into the fourth-floor observation rooms in three years. Please text me back right now."
    },
    {
      id: "btg_msg_s10",
      contact: "sam",
      area: "The Exam Room",
      trigger: "room_clear",
      tier: "AMB",
      text: "Sam: I’m standing outside the 4th Street doors. I can see a faint red light flickering on the fourth floor. Tell me how to get up there.",
      replies: [
        { label: "[Protect] Go home, Sam. Don’t come inside the building.", response: "Sam: I’m not leaving until you walk out of those doors." },
        { label: "[Guide] Wait by the glass. I’m flipping the master breaker now.", response: "Sam: Hurry—the lights in the stairwell just went out!" }
      ]
    }
  ]
};

;

/* ===== sv_call_voices.js ===== */
/* Her call & session voices (exact). Wired in index.html: callRun, renderSess, closeSession. */
const SV_CALL_VOICES = {
  audioCtx: null,
  staticNode: null,

  profiles: {
    // Behind the Glass (Run 2)
    "booth 4 dispatch":    { pitch: 0.72, rate: 0.94, gender: "male",   staticLevel: 0.025 },
    "4:17":                { pitch: 0.58, rate: 0.82, gender: "male",   staticLevel: 0.045 },
    "sam":                 { pitch: 1.08, rate: 1.08, gender: "female", staticLevel: 0.010 },

    // First Viewing (Run 1 CALLERS)
    "dr. marlowe":         { pitch: 1.02, rate: 1.02, gender: "female", staticLevel: 0.020 },
    "dr. gray":            { pitch: 0.85, rate: 0.96, gender: "male",   staticLevel: 0.022 },
    "dr. vane":            { pitch: 0.78, rate: 0.88, gender: "male",   staticLevel: 0.018 },
    "the glass ministry":  { pitch: 0.90, rate: 1.06, gender: "female", staticLevel: 0.035 },
    "dr. vale":            { pitch: 0.96, rate: 0.95, gender: "female", staticLevel: 0.020 },
    "the man in the coat": { pitch: 0.68, rate: 0.90, gender: "male",   staticLevel: 0.030 },
    "mara":                { pitch: 1.12, rate: 1.08, gender: "female", staticLevel: 0.018 },
    "dr. rook":            { pitch: 0.74, rate: 0.92, gender: "male",   staticLevel: 0.025 }
  },

  initAudio() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  },

  resolveProfile(speaker = "") {
    const key = String(speaker).toLowerCase().trim();
    if (this.profiles[key]) return this.profiles[key];
    for (const [k, v] of Object.entries(this.profiles)) {
      if (key.includes(k)) return v;
    }
    // Deterministic fallback voice variation for any session speaker (S.s.who)
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
    const isFemale = Math.abs(hash) % 2 === 0;
    const pitchOffset = ((Math.abs(hash) % 5) - 2) * 0.06;
    return {
      pitch: Math.max(0.65, Math.min(1.25, (isFemale ? 1.02 : 0.84) + pitchOffset)),
      rate: 0.98,
      gender: isFemale ? "female" : "male",
      staticLevel: 0.022
    };
  },

  pickSystemVoice(gender = "male") {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    const localEn = voices.filter(v => v.localService && v.lang && v.lang.toLowerCase().startsWith("en"));
    const pool = localEn.length ? localEn : voices.filter(v => v.localService);
    const fallbackPool = pool.length ? pool : voices;

    const femaleHints = ["female", "samantha", "victoria", "karen", "moira", "zira", "aria", "jenny"];
    const maleHints = ["male", "daniel", "alex", "fred", "david", "mark", "guy"];
    const hints = gender === "female" ? femaleHints : maleHints;

    return fallbackPool.find(v => hints.some(h => v.name.toLowerCase().includes(h))) || fallbackPool[0] || null;
  },

  startStaticBed(level = 0.025) {
    this.stopStaticBed();
    this.initAudio();
    const ctx = this.audioCtx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1500;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = level;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.staticNode = noise;
  },

  stopStaticBed() {
    if (this.staticNode) {
      try { this.staticNode.stop(); } catch (e) {}
      try { this.staticNode.disconnect(); } catch (e) {}
      this.staticNode = null;
    }
  },

  speakLines(speaker, text, onComplete, useStatic = true) {
    if (!window.speechSynthesis) {
      if (onComplete) onComplete();
      return;
    }

    window.speechSynthesis.cancel();
    const profile = this.resolveProfile(speaker);
    const cleanText = String(text || "").replace(/^[^:]{2,32}:\s*/, "").replace(/[“”]/g, '"').trim();
    if (!cleanText) {
      if (onComplete) onComplete();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.pitch = profile.pitch;
    utterance.rate = profile.rate;
    utterance.lang = "en-US";

    const chosenVoice = this.pickSystemVoice(profile.gender);
    if (chosenVoice) utterance.voice = chosenVoice;

    if (useStatic) this.startStaticBed(profile.staticLevel);

    utterance.onend = () => {
      this.stopStaticBed();
      if (onComplete) onComplete();
    };
    utterance.onerror = () => {
      this.stopStaticBed();
      if (onComplete) onComplete();
    };

    window.speechSynthesis.speak(utterance);
  },

  hangUp() {
    this.stopStaticBed();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }
};

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

;
