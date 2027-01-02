/* Outlier's buttons, pause menu and settings, in the same places. Coat Check keeps its own save and never writes to Outlier's. */
'use strict';
const INOUT=/\/coatcheck\//.test(location.pathname);
const SET={ctrl:'buttons',jump:'m',size:'m',swap:false,faint:false,bright:false,text:'n',autoHint:true,sound:true,vol:'m',ambOn:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
(function(){try{const o=JSON.parse(localStorage.getItem('outlier-v1')||'{}').set||{};for(const k in SET)if(o[k]!=null)SET[k]=o[k]}catch(e){}})();
const SROWS=[
 ['ctrl','Movement controls','Arrow buttons, or a joystick you slide left and right.',[['buttons','Buttons'],['stick','Joystick']]],
 ['jump','Jump feel','Gentle: jumps only when you tap while standing. Medium: a little forgiving. Forgiving: also catches taps slightly early or late.',[['g','Gentle'],['m','Medium'],['f','Forgiving']]],
 ['size','Control size','How big the on-screen controls are.',[['s','Small'],['m','Medium'],['l','Large']]],
 ['swap','Swap sides','Put movement on the right and jump and use on the left.',[[false,'Off'],[true,'On']]],
 ['faint','See-through controls','Makes the controls fainter so more of the scene shows.',[[false,'Off'],[true,'On']]],
 ['bright','Bright mode','Lifts the picture for sunlight.',[[false,'Off'],[true,'On']]],
 ['text','Text size','The lines people say, and the instructions.',[['n','Normal'],['l','Large']]],
 ['autoHint','Automatic hints','If you’re stuck for a while, the first hint shows up on its own.',[[true,'On'],[false,'Off']]],
 ['sound','Sound','Everything you hear. It starts after your first tap.',[[true,'On'],[false,'Off']]],
 ['vol','Volume','Overall loudness.',[['l','Low'],['m','Medium'],['h','High']]],
 ['ambOn','Background sound and music','The music under the rooms and the film.',[[true,'On'],[false,'Off']]],
 ['calm','Calm effects','Turns off flashes, shaking and warping.',[[false,'Off'],[true,'On']]]];
function applySet(){const p=$('pad');p.classList.toggle('s-s',SET.size==='s');p.classList.toggle('s-l',SET.size==='l');p.classList.toggle('swap',!!SET.swap);p.classList.toggle('faint',!!SET.faint);const st=SET.ctrl==='stick';$('stick').hidden=!st;document.querySelectorAll('#padL button').forEach(b=>b.hidden=st);document.body.classList.toggle('big',SET.text==='l');AU.mute=!SET.sound;AU.vol={l:.38,m:.8,h:1.2}[SET.vol]||.8;AU.music=!!SET.ambOn;AU.apply()}
function hudShow(v){for(const k of['hud','pad','bPhone'])$(k).hidden=!v;if(!v){IN.keys={};IN.sx=0}}
const pause=v=>{Game.paused=v;AU.pause(v);IN.keys={};IN.sx=0;IN.act=false;document.querySelectorAll('#pad .down').forEach(b=>b.classList.remove('down'))};
let backTo=null;
function sheet(t,html,back){backTo=back||null;$('pm').hidden=true;$('sht').textContent=t;$('shb').innerHTML=html;$('sheet').hidden=false;$('shb').parentNode.scrollTop=0;pause(true)}
function sheetClose(){$('sheet').hidden=true;if(backTo==='pm')$('pm').hidden=false;else if(backTo==='end'||Game.mode==='menu'||R.done){Game.paused=false;AU.pause(false)}else pause(false)}
const pmOpen=()=>{const s=found();$('pmg').textContent='Room '+(RX?G.n+' of 12 · '+RX.name:'1 of 12 · Seventy Steps Down')+' · '+s+' of '+clueTotal()+' clues';$('pm').hidden=false;pause(true)},pmClose=()=>{$('pm').hidden=true;pause(false)};
const found=()=>{const s=store.get();return(s.n19?1:0)+(s.wig?1:0)+Object.keys(s.cl||{}).length};
function settings(back){sheet('Settings',SROWS.map(([k,t,d,o])=>`<div class="srow"><div class="lab"><b>${t}</b><span>${d}</span></div><div class="seg">${o.map(([v,l])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${SET[k]===v}" class="${SET[k]===v?'on':''}">${l}</button>`).join('')}</div></div>`).join('')+'<p style="opacity:.7;margin-top:14px;font-size:14px">Coat Check version 2 · chapter 1. Changing these doesn’t change Outlier.</p>',back);
  $('shb').querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;SET[b.dataset.k]=v==='true'?true:v==='false'?false:v;store.set({set:Object.assign({},SET)});applySet();b.parentNode.querySelectorAll('button').forEach(q=>{q.classList.toggle('on',q===b);q.setAttribute('aria-pressed',q===b)})})}
const ROOMS1=['Seventy Steps Down','The String of Pearls','Don’t Tell Anybody','Everyone Checks Something','The Yes Boxes and the No Boxes','The Corset','Nobody In It','The Room With Nothing Missing','Baggage Claim','Older the Further Down','The City That Copies You','The Guest List'];
function map(back){const top=store.get().room||1,dn=store.get().done||{},at=RX?G.n:1;sheet('1 \u00b7 Going In',`<p>Tap any room you\u2019ve reached.</p><div class="map">${ROOMS1.map((n,i)=>`<button data-n="${i+1}" ${i+1>top?'disabled':''} class="${i+1===at?'open':i+1<=top?'can':''}">${i+1}${dn[i+1]||(!i&&store.get().r1)?' \u2713':''}<br>${n}</button>`).join('')}</div>`,back);$('shb').querySelectorAll('.map button:not(:disabled)').forEach(b=>b.onclick=()=>{$('sheet').hidden=true;pause(false);begin(false,+b.dataset.n)})}
function files(back){const s=store.get(),o=[];if(s.n19)o.push(['19','Scratched under the chalk line, low down, in my handwriting. From when I was little.']);if(s.wig)o.push(['The platinum wig','Somebody in the gold crowd has her back to me. I know that wig.']);for(const n in ROOMS)for(const c of ROOMS[n].clues||[])if((s.cl||{})[c.id])o.push([c.t,c.note]);const left=clueTotal()-o.length;sheet('Case files',o.map(([a,b])=>`<p class="ln"><b>${a}.</b> ${b}</p>`).join('')+`<p>${left?`There ${left===1?'is one more thing':'are '+left+' more things'} hidden in this chapter. Tap anything that looks odd, or stand near it and press the hand.`:'You\u2019ve found everything in this chapter.'}</p>`,back)}
function phone(){sheet('Phone','<p>No messages.</p><p>It’s face down on the coffee table, next to the tea. Nobody knows what you’re doing tonight.</p>')}
function story(back){const e=document.createElement('div');LOG.slice().reverse().forEach(([w,t])=>{const p=document.createElement('p');p.className='ln'+(w==='guide'?' g':'');p.textContent=(WHO[w][0]?WHO[w][0]+': ':'')+t;e.append(p)});sheet('Story so far',LOG.length?'':'<p>Nothing yet.</p>',back);$('shb').append(e)}
function saveBox(back){let c='';try{c=btoa(unescape(encodeURIComponent(JSON.stringify(store.get()))))}catch(e){}sheet('Back up my save','<p>This code is your Coat Check progress. Copy it somewhere safe, or paste one from another device and tap Load.</p><textarea id="svt" spellcheck="false" aria-label="Save code"></textarea><div class="row"><button class="btn main" id="svc">Copy</button><button class="btn" id="svl">Load this code</button></div><p id="svm" role="status"></p>',back);$('svt').value=c;
  $('svc').onclick=async()=>{try{await navigator.clipboard.writeText($('svt').value);$('svm').textContent='Copied.'}catch(e){$('svt').focus();$('svt').select();$('svm').textContent='It’s highlighted. Press and hold, then Copy.'}};
  $('svl').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('svt').value.trim()))));if(!o||typeof o!=='object'||Array.isArray(o))throw 0;localStorage.setItem(store.key,JSON.stringify(o));if(o.set)for(const k in SET)if(o.set[k]!=null)SET[k]=o.set[k];applySet();$('svm').textContent='Loaded.'}catch(e){$('svm').textContent='That code didn’t work. Check that you copied all of it.'}}}
/* ---------- instructions and hints ---------- */
function loadText(){if(R.beat!==1)return;const n=k=>R.toks.filter(q=>q.slot&&q.k===k).length,g=n('g'),v=n('v');todo(g+v?`Gold going out: ${g}. Violet coming in: ${v}. When it’s right, pull the handle.`:'Put gold and violet people in the wheel, as many as the other wheel moves. Then pull the handle.')}
function memo(){if(!R.memo)tween(.6,k=>R.memo=k,k=>k)}
const HINTS={0:['Keep going right. Jump over anything in your way.'],
 1:['Think back to the other wheel. Count who goes up, and who comes down.','Three gold ones go out. Two violet ones come in. Then pull the handle.','I’ve loaded him for you. Pull the handle.'],
 2:['Hold the hand button down, or slide your thumb up from the glowing rings.','Keep holding until the street touches the white line. Don’t let go early.'],
 3:['The gold door’s locked for now. Who else could leave?','Open the violet door.'],
 4:['It either fires or it doesn’t. There’s no such thing as a bigger one.','Hang it at the second mark up. That’s how high it went last time.']};
function hint(){if(RX){const h=(RX.hints||[])[G.q]||['Keep going right.'],n=Math.min(G.hint||0,h.length-1);G.hint=(G.hint||0)+1;G.idle=0;$('bTip').classList.remove('pulse');say('guide',h[n],{wait:false,hold:4.5});return}const b=R.flag&&!R.flag.set?4:R.beat,h=HINTS[b]||HINTS[0],n=R.hb===b?Math.min(R.hint,h.length-1):0;R.hb=b;R.hint=n+1;R.idle=0;$('bTip').classList.remove('pulse');
  if(b===1){memo();if(n===2&&!R.busy){R.carry=null;R.toks.forEach(k=>k.slot=0);['g','v'].forEach(q=>R.toks.filter(k=>k.k===q).slice(0,q==='g'?3:2).forEach((k,i)=>k.slot=i+1));loadText();AU.fx('set')}}
  say('guide',h[n],{wait:false,hold:4.5})}
function stuck(){if(RX){if(G.pl&&G.pl.held){const t=G.pl.held;G.pl.held=null;goHome(t)}if(!J.lock&&!J.air){J.x=G.safe[0];J.y=G.safe[1]-80;J.vy=0;J.ground=false;J.pl=null}AU.fx('set');return}if(Game.mode!=='room'||J.falling||R.wave)return;if(R.carry){R.carry.slot=0;R.carry=null}if(R.stand){J.x=PX-8;J.y=streetY(J.x)}else{J.x=R.beat===1?1440:J.x<2010||R.curt[0]>.6?Math.max(200,Math.min(J.x,2250)):1440;J.y=streetY(J.x)-60;J.vx=J.vy=0;J.ground=false}J.onLash=false;AU.fx('set')}
/* ---------- the hand button ---------- */
function nearAct(){if(RX)return Game.mode==='room'?kNear():null;if(Game.mode!=='room'||J.falling)return null;
  if(R.beat===1&&!R.busy){if(R.carry)return Math.abs(J.x-PUMPS[1])<115?'place':'putdown';if(Math.abs(J.x-1742)<58)return'lever';let b=null,d=62;for(const k of R.toks)if(!k.slot&&Math.abs(k.x-J.x)<d){d=Math.abs(k.x-J.x);b=k}return b?{k:b}:null}
  if(R.beat===2&&!R.fired)return'push';if(R.beat===3&&R.pick)return'open';if(R.flag&&!R.flag.set)return'flag';
  if(!J.lock&&!R.found.n19&&Math.abs(J.x-2215)<70)return'n19';if(!J.lock&&!R.found.wig&&Math.abs(J.x-1262)<60)return'wig';return null}
function doAct(){if(CAP.cur&&CAP.cur.wait){IN.tapped=true;return}if(RX){kAct();return}const a=nearAct();if(!a)return;R.idle=0;
  if(a.k){R.carry=a.k;AU.fx('pick')}else if(a==='putdown'){const k=R.carry;R.carry=null;k.x=k.hx;k.y=home(k);AU.fx('pick')}
  else if(a==='place'){const k=R.carry;R.carry=null;const u=R.toks.filter(o=>o.k===k.k&&o.slot).map(o=>o.slot);for(let i=1;i<=4;i++)if(!u.includes(i)){k.slot=i;break}AU.fx(k.slot?'set':'no');if(!k.slot){k.x=k.hx;k.y=home(k)}loadText()}
  else if(a==='lever')pull();else if(a==='open')R.pick(['g','v','p'][R.sel]);
  else if(a==='flag'){R.flag.grab=true;R.flag.y=R.flag.marks[R.flag.i||0];dropRoom({})}
  else if(a==='n19'){R.found.n19=1;clue19()}else if(a==='wig'){R.found.wig=1;clueWig()}}
function menuText(){const s=store.get(),n=s.at||s.room||1;$('room').textContent=n>1?'Keep going: room '+n:'Go to the room'}
let axWas=0;
function uiStep(d){if(IN.act){IN.act=false;doAct()}const a=nearAct();$('bAct').classList.toggle('hot',!!a);if(RX){RX.hold&&RX.hold(d,!!IN.keys.act);const m=Math.sign(moveAxis());if(m&&m!==axWas)kAxis(m);axWas=m;return}
  if(R.carry){R.carry.x=J.x+J.f*16;R.carry.y=J.y-92;J.gest={a1:-2.5,e1:.35,a2:-2.6,e2:.3}}else if(J.gest&&J.gest.a1===-2.5)J.gest=null;
  /* holding the hand pushes the street up */
  if(R.beat===2&&!R.fired&&!IN.grab){if(IN.keys.act&&!(CAP.cur&&CAP.cur.wait)){R.pushing=true;R.strength=Math.min(40,(R.strength||0)+d*13);R.byKey=true;if(R.push>R.cap-.4&&R.cap<40){R.capT+=d;if(R.capT>.7){R.capT=0;IN.keys.act=0;R.strength=0;dropRoom({});R.byKey=false}}}else if(R.byKey){R.byKey=false;R.strength=0;dropRoom({})}}
  const m=Math.sign(moveAxis());if(m&&m!==axWas){if(R.beat===3&&R.pick){const o=[0,1,2];R.sel=o[(R.sel+m+3)%3];AU.fx('pick')}if(R.flag&&!R.flag.set){R.flag.i=clamp((R.flag.i||0)+m,0,3);R.flag.y=R.flag.marks[R.flag.i];AU.fx('pick')}}axWas=m;
  if(R.beat||R.flag){R.idle+=d;if(R.idle>28&&!CAP.cur){R.idle=0;if(SET.autoHint&&!(R.hb===R.beat&&R.hint))hint();else $('bTip').classList.add('pulse')}}}
function bootUI(){for(const t of['touchend','click','keydown'])addEventListener(t,()=>{AU.start()},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(AU.on)AU.pause(document.hidden||(Game.paused&&!0))});
  const s=store.get();if(s.set)for(const k in SET)if(s.set[k]!=null)SET[k]=s.set[k];applySet();hudShow(false);
  const on=(i,f)=>$(i).onclick=f;
  document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();AU.start();IN.keys[k]=1;b.classList.add('down');if(k==='act')IN.act=true;if(k==='jump')jumpTap()});['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,()=>{IN.keys[k]=0;b.classList.remove('down')}));b.addEventListener('contextmenu',e=>e.preventDefault())});
  {const st=$('stick'),kn=$('knob');let id=null;const mv=e=>{const r=st.getBoundingClientRect(),x=clamp((e.clientX-r.left-r.width/2)/(r.width*.36),-1,1);IN.sx=Math.abs(x)<.16?0:x;kn.style.transform=`translateX(${x*r.width*.3}px)`};st.addEventListener('pointerdown',e=>{e.preventDefault();AU.start();id=e.pointerId;st.setPointerCapture(id);mv(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});['pointerup','pointercancel'].forEach(t=>st.addEventListener(t,()=>{id=null;IN.sx=0;kn.style.transform=''}))}
  on('bPause',pmOpen);on('pmRes',pmClose);on('bSet',()=>settings());on('mSet',()=>settings());on('bMap',()=>map());on('bPhone',phone);on('shx',sheetClose);
  on('bTip',()=>{const h=doEl.textContent&&!doEl.classList.contains('on');if(doEl.textContent)doEl.classList.toggle('on',h||!doEl.classList.contains('on'));if(h||!doEl.textContent)hint();$('bTip').classList.remove('pulse')});
  on('pmLog',()=>story('pm'));on('pmFiles',()=>files('pm'));on('pmSave',()=>saveBox('pm'));on('pmCard',()=>RX?sheet(RX.name,`<p class="ln g">${RX.intro}</p><p>${RX.what}</p>`,'pm'):sheet('Seventy Steps Down','<p class="ln g">You’re standing on a nerve that isn’t doing anything. Find out how much work that takes.</p><p>Resting potential, threshold, and all-or-none firing.</p>','pm'));
  on('pmHint',()=>{pmClose();hint()});on('pmStuck',()=>{pmClose();stuck()});on('pmRestart',()=>{const n=RX?G.n:1;pmClose();begin(false,n)});on('pmRestartCh',()=>{pmClose();begin(true)});
  on('pmSkip',()=>{const n=RX?G.n:1;pmClose();R.tok=null;G.tok=null;timers.length=0;capClear();todo('');V.slow=1;const s=store.get();store.set({room:Math.max(s.room||1,Math.min(12,n+1))});ROOMS[n+1]?enterRX(n+1):endChapter()});
  const home=()=>{$('pm').hidden=true;pause(false);R.tok=FM.tok=null;G.tok=null;RX=null;timers.length=0;capClear();todo('');FM.on=false;Game.mode='menu';menuText();FM.sc='office';hudShow(false);document.body.classList.remove('playing','filming');$('end').classList.remove('on');$('menu').classList.add('on');$('skip').hidden=true;V.slow=1;camCut(40,-40,1.14);Object.assign(look,{mode:0,fade:0,warp:0,ca:.004,fire:0,bars:0,ring:0,flash:0})};
  on('pmHome',home);on('eHome',home);on('go',()=>begin(true));on('room',()=>begin(false,store.get().at||store.get().room||1));on('again',()=>map('end'));menuText();on('film',()=>begin(true));
  on('skip',()=>{FM.tok=null;FM.on=false;timers.length=0;capClear();look.fade=1;enterRoom(false)});
  if(INOUT){$('toOut').hidden=false;on('toOut',()=>{location.href='../'})}
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('sheet').hidden)sheetClose();else if(!$('pm').hidden)pmClose();else if(Game.mode==='room'&&!R.done)pmOpen()}})}
