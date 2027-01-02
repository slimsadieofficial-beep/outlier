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
function hudShow(v){for(const k of['hud','pad','bPhone'])$(k).hidden=!v;$('pad').style.visibility=$('bPhone').style.visibility='';$('bNext').hidden=true;if(!v){IN.keys={};IN.sx=0}}
const pause=v=>{Game.paused=v;AU.pause(v);IN.keys={};IN.sx=0;IN.act=false;document.querySelectorAll('#pad .down').forEach(b=>b.classList.remove('down'))};
let backTo=null;
function sheet(t,html,back){backTo=back||null;$('pm').hidden=true;$('sht').textContent=t;$('shb').innerHTML=html;$('sheet').hidden=false;$('shb').parentNode.scrollTop=0;pause(true)}
function sheetClose(){$('sheet').hidden=true;if(backTo==='pm')$('pm').hidden=false;else if(backTo==='end'||Game.mode==='menu'||$('end').classList.contains('on')){Game.paused=false;AU.pause(false)}else pause(false)}
const pmOpen=()=>{const n=RX?G.n:1,c=chOf(n),s=clueCount(c);$('pmh').textContent=(c+1)+' · '+CHS[c].name;$('pmg').textContent=(n>100?'The Back Room':'Room '+rmNo(n)+' of 12 · '+(RX?RX.name:'Seventy Steps Down'))+' · '+s[0]+' of '+s[1]+' clues';$('pm').hidden=false;pause(true)},pmClose=()=>{$('pm').hidden=true;pause(false)};
function settings(back){sheet('Settings',SROWS.map(([k,t,d,o])=>`<div class="srow"><div class="lab"><b>${t}</b><span>${d}</span></div><div class="seg">${o.map(([v,l])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${SET[k]===v}" class="${SET[k]===v?'on':''}">${l}</button>`).join('')}</div></div>`).join('')+'<p style="opacity:.7;margin-top:14px;font-size:14px">Coat Check version 3 · chapter 1 with its Back Room, and the start of chapter 2. Changing these doesn’t change Outlier.</p>',back);
  $('shb').querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;SET[b.dataset.k]=v==='true'?true:v==='false'?false:v;store.set({set:Object.assign({},SET)});applySet();b.parentNode.querySelectorAll('button').forEach(q=>{q.classList.toggle('on',q===b);q.setAttribute('aria-pressed',q===b)})})}
const ROOMS1=['Seventy Steps Down','The String of Pearls','Don’t Tell Anybody','Everyone Checks Something','The Yes Boxes and the No Boxes','The Corset','Nobody In It','The Room With Nothing Missing','Baggage Claim','Older the Further Down','The City That Copies You','The Guest List'];
const ROOMS2=['Cheek, Palm, Foot','The Bridge That Shouldn’t Do That','Strings','Every Sound in the World','The Edge She Won’t Cross','Inside the Drawing','First Words on the Hook','Shrinking Room','The Room Before the Room','What Gets Through the Wall','Goed and Foots','Three Babies on a Porch'];
function map(back){const s=store.get(),top=Math.max(s.room||1,(s.done||{})[12]||s.ch1?13:1),dn=s.done||{},at=RX?G.n:1;
  const grid=(L,a)=>`<div class="map">${L.map((n,i)=>{const r=a+i,ok=r<=top&&(r===1||ROOMS[r]),q=roomClues(r);return`<button data-n="${r}" ${ok?'':'disabled'} class="${r===at&&RX!==FILM2?'open':ok?'can':''}">${i+1}${dn[r]||(r===1&&s.r1)?' ✓':''}<br>${n}${ok&&q[1]?`<small>${q[0]===q[1]?'All clues found':`Clues ${q[0]} of ${q[1]}`}</small>`:''}${a>12&&!ROOMS[r]?'<small>Not built yet</small>':''}</button>`}).join('')}</div>`;
  sheet('Brain map',`<p>Tap any room you’ve reached. You can go back for clues you missed.</p><h3>1 · Going In</h3>${grid(ROOMS1,1)}${s.ch1||dn[12]?`<div class="map one"><button data-n="101" class="${at===101?'open':'can'}">${s.br1?'✓ ':''}The Back Room<br>Twelve coats with the names cut off${s.br1?'':'. About 6 minutes'}<small>${roomClues(101)[0]?'All clues found':'Clues 0 of 1'}</small></button></div>`:''}<h3>2 · Small Jade</h3>${top>12?'<p><button class="btn" id="mf2">▶ Watch the chapter 2 film</button></p>':''}${grid(ROOMS2,13)}`,back);
  if($('mf2'))$('mf2').onclick=()=>{$('sheet').hidden=true;pause(false);startCh2()};
  $('shb').querySelectorAll('.map button:not(:disabled)').forEach(b=>b.onclick=()=>{$('sheet').hidden=true;pause(false);begin(false,+b.dataset.n)})}
function files(back){const s=store.get(),c=RX?chOf(G.n):0;let h='';for(let k=0;k<CHS.length;k++){const o=[];if(!k){if(s.n19)o.push(['19','Scratched under the chalk line, low down, in my handwriting. From when I was little.']);if(s.wig)o.push(['The platinum wig','Somebody in the gold crowd has her back to me. I know that wig.'])}for(const n of[...Array(12).keys()].map(i=>CHS[k].a+i).concat(101+k))for(const q of(ROOMS[n]&&ROOMS[n].clues)||[])if((s.cl||{})[q.id])o.push([q.t,q.note]);if(k&&!o.length&&c<k)continue;const t=clueCount(k),l=t[1]-t[0];h+=`<h3>${k+1} · ${CHS[k].name}</h3>`+o.map(([a,b])=>`<p class="ln"><b>${a}.</b> ${b}</p>`).join('')+`<p>${l?`${l===1?'One more thing is':l+' more things are'} still hidden. The brain map shows which rooms.`:'You’ve found everything so far.'}</p>`}sheet('Case files',h+'<p>Tap anything that looks odd, or stand near it and press the hand.</p>',back)}
function phone(){sheet('Phone','<p>No messages.</p><p>It’s face down on the coffee table, next to the tea. Nobody knows what you’re doing tonight.</p>')}
function story(back){const s=store.get(),dn=s.done||{},e=document.createElement('div'),add=(t,c)=>{const p=document.createElement('p');p.className='ln'+(c?' g':'');p.textContent=t;e.append(p)},hd=t=>{const h=document.createElement('h3');h.textContent=t;e.append(h)};
  const now=LOG.slice(-14);if(now.length){hd('Just now');now.forEach(([w,t])=>add((WHO[w][0]?WHO[w][0]+': ':'')+t,w==='guide'))}
  hd('1 · Going In');add(RECAP[0]);for(let n=1;n<=12;n++)if(dn[n]||(n===1&&s.r1))add(RECAP[n]);if(dn[101])add('There’s a room behind the coat rail. Somebody had cut the names off twelve coats, and the girl and I sewed them all back on. She says you can’t ask for a thing if you don’t know what it’s called.');if(dn[13]){hd('2 · Small Jade');add(RECAP[13])}
  sheet('Story so far','',back);$('shb').append(e)}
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
function menuText(){const s=store.get(),n=s.at||s.room||1;const k=resumeAt();$('room').textContent=k>12?(k===13&&!s.film2?'Start chapter 2':'Keep going: chapter 2, room '+(k-12)):k>1?'Keep going: room '+k:'Go to the room';$('room').classList.toggle('main',k>1);$('go').classList.toggle('main',k<2);$('go').textContent=k>1?'Watch the first film':'Start with the film';$('mBack').hidden=!(s.ch1||(s.done||{})[12]);$('mBack').textContent=s.br1?'The Back Room':s.brk?'Back Room: keep going':'The Back Room (new)'}
/* the Back Room's button on the title screen shows up once chapter 1 is done */
/* after the last room of chapter 1, the next thing is chapter 2 */
const resumeAt=()=>{const s=store.get();return s.at===12&&(s.done||{})[12]?13:s.at||s.room||1};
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
  on('pmHint',()=>{pmClose();hint()});on('pmStuck',()=>{pmClose();stuck()});on('pmRestart',()=>{const n=RX?G.n:1;pmClose();begin(false,n)});on('pmRestartCh',()=>{const n=RX?G.n:1;pmClose();chOf(n)?startCh2():begin(true)});on('bNext',()=>{AU.fx('set');G.go2&&G.go2()});on('go2',startCh2);on('back1',()=>begin(false,101));on('mBack',()=>begin(false,101));
  on('pmSkip',()=>{const n=RX?G.n:1;pmClose();R.tok=null;G.tok=null;timers.length=0;capClear();todo('');V.slow=1;const s=store.get();if(n<100)store.set({room:Math.max(s.room||1,Math.min(TOP,n+1))});n!==12&&ROOMS[n+1]?enterRX(n+1):endChapter(n)});
  const home=()=>{$('pm').hidden=true;pause(false);R.tok=FM.tok=null;G.tok=null;RX=null;timers.length=0;capClear();todo('');FM.on=false;Game.mode='menu';menuText();FM.sc='office';hudShow(false);document.body.classList.remove('playing','filming');$('end').classList.remove('on');$('menu').classList.add('on');$('skip').hidden=true;V.slow=1;camCut(40,-40,1.14);Object.assign(look,{mode:0,fade:0,warp:0,ca:.004,fire:0,bars:0,ring:0,flash:0})};
  on('pmHome',home);on('eHome',home);on('go',()=>begin(true));on('room',()=>{const k=resumeAt();k===13&&!store.get().film2?startCh2():begin(false,k)});on('again',()=>map('end'));menuText();on('film',()=>G.endC?startCh2():begin(true));
  on('skip',()=>{if(RX===FILM2){G.tok=null;timers.length=0;capClear();store.set({film2:1});$('title').classList.remove('on','ink');$('skip').hidden=true;look.fade=1;enterRX(13);return}FM.tok=null;FM.on=false;timers.length=0;capClear();look.fade=1;enterRoom(false)});
  if(INOUT){$('toOut').hidden=false;on('toOut',()=>{location.href='../'})}
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('sheet').hidden)sheetClose();else if(!$('pm').hidden)pmClose();else if(Game.mode==='room'&&!R.done)pmOpen()}})}
