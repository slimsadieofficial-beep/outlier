/* Jade: a jointed figure with real secondary motion. Hair and robe are simulated, not drawn in frames. */
'use strict';
const SK={l:'#eab68f',m:'#d99a70',d:'#a9633f',b:'#8a4630'};
function makeJade(){
  const J={x:0,y:0,vx:0,vy:0,f:1,air:0,ground:true,jumps:0,st:'idle',ph:0,sq:0,look:0,blink:0,mood:0,tilt:0,push:0,s:1,hide:false,hair:[],tail:[],ready:false,ang:{}};
  for(let i=0;i<6;i++){const c=[];for(let j=0;j<7;j++)c.push({x:0,y:0,px:0,py:0});J.hair.push(c)}
  for(let i=0;i<5;i++){const c=[];for(let j=0;j<4;j++)c.push({x:0,y:0,px:0,py:0});J.tail.push(c)}
  return J}
function chain(c,ax,ay,seg,dt,gx,gy,drag,snap){if(snap){c.forEach((p,i)=>{p.x=p.px=ax;p.y=p.py=ay+i*seg});return}
  c[0].x=ax;c[0].y=ay;for(let i=1;i<c.length;i++){const p=c[i],vx=(p.x-p.px)*drag,vy=(p.y-p.py)*drag;p.px=p.x;p.py=p.y;p.x+=vx+gx*dt*dt;p.y+=vy+gy*dt*dt}
  for(let k=0;k<4;k++)for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];let dx=b.x-a.x,dy=b.y-a.y;const d=Math.hypot(dx,dy)||1,e=(d-seg)/d;if(i===1){b.x-=dx*e;b.y-=dy*e}else{a.x+=dx*e*.5;a.y+=dy*e*.5;b.x-=dx*e*.5;b.y-=dy*e*.5}}}
function limb(a,b,c){return{h:a,k:b,a:c}}
function jadePose(J,dt){
  const t=V.t,run=clamp(Math.abs(J.vx)/300),g=J.ground,A=J.ang,T={};
  J.ph+=dt*(J.vx*J.f>=0?1:-1)*Math.abs(J.vx)*.036/J.s;const p=J.ph;
  if(J.sit){Object.assign(T,{lean:-.06,bob:0,l1:1.45,k1:-1.35,l2:1.5,k2:-1.5,a1:.55,e1:.9,a2:.4,e2:1.1,head:.05})}
  else if(!g){const up=J.vy<0;Object.assign(T,up?{lean:.12,bob:0,l1:.95,k1:-1.25,l2:-.35,k2:-.55,a1:-2.1,e1:.35,a2:-.9,e2:.7,head:-.12}:{lean:.05,bob:0,l1:.55,k1:-.75,l2:-.12,k2:-.6,a1:-1.9,e1:.25,a2:1.9,e2:-.35,head:.12})}
  else if(run>.05){const s=Math.sin(p),c=Math.cos(p);Object.assign(T,{lean:.05+.17*run,bob:-Math.abs(Math.sin(p+.4))*6.5*run,l1:s*.86*run+.06,k1:-(.28+Math.max(0,c)*1.15*run),l2:-s*.86*run+.06,k2:-(.28+Math.max(0,-c)*1.15*run),a1:-s*.85*run,e1:.5+.75*run,a2:s*.85*run,e2:.5+.75*run,head:-.05*run})}
  else{const br=Math.sin(t*1.7);Object.assign(T,{lean:-.015+br*.008,bob:br*.9,l1:.1,k1:-.06,l2:-.11,k2:-.04,a1:.1+br*.03,e1:.18,a2:-.13,e2:.24,head:br*.015})}
  if(J.push>0){T.a1=lerp(T.a1,-1.15,J.push);T.e1=lerp(T.e1,.35,J.push);T.a2=lerp(T.a2,-1.4,J.push);T.e2=lerp(T.e2,.25,J.push);T.lean=lerp(T.lean,.02,J.push)}
  if(J.gest){Object.assign(T,J.gest)}
  T.head=(T.head||0)+J.look*-.34;
  const r=g?16:12;for(const k in T)A[k]=A[k]==null?T[k]:damp(A[k],T[k],r,dt);
  J.sq=damp(J.sq,0,9,dt);J.blink-=dt;if(J.blink<-.14)J.blink=1.6+Math.random()*3.2}
function jadeStep(J,dt){jadePose(J,dt);const A=J.ang,s=J.s,f=J.f;
  const hipY=-70+A.bob+J.sq*9,sh={x:Math.sin(A.lean)*42,y:hipY-Math.cos(A.lean)*42},hd={x:sh.x+Math.sin(A.lean+A.head*.35)*15+1.5,y:sh.y-19};J.hip={x:0,y:hipY};J.sh=sh;J.hd=hd;
  const W=(x,y)=>[J.x+x*f*s,J.y+y*s],wind=-J.vx*1.5+Math.sin(V.t*1.3)*26,hy=-J.vy*.9;
  const snap=!J.ready;J.ready=true;
  const roots=[[-10,-11],[-14,-4],[-14,4],[-9,7],[-4,8],[-15,-9]];
  J.hair.forEach((c,i)=>{const[a,b]=W(hd.x+roots[i][0],hd.y+roots[i][1]);chain(c,a,b,(i<3?8.6:7.4)*s,dt,wind*(1+i*.1)-f*(i<3?62:18),(900+hy)*s,.965,snap)});
  const hm=[[-12,0],[-6.5,2],[0,3],[6.5,2],[12,0]];
  J.tail.forEach((c,i)=>{const[a,b]=W(hm[i][0],hipY+6);chain(c,a,b,13.6*s,dt,wind*.8+(i-2)*26*f,(1150+hy)*s,.94,snap);for(let j=1;j<4;j++){const min=(hm[i][0]+(i-2)*j*1.5)*f*s+J.x;c[j].x=lerp(c[j].x,min,.05)}})}
function jadeDraw(J,o={}){if(J.hide)return;if(J.kid)return kidDraw(J,o);const c=C,A=J.ang,s=J.s,f=J.f;if(!J.hd)return;const rim=o.rim||'#ffe2b8',sil=o.sil||0;
  const inv=p=>[(p.x-J.x)/(s*f),(p.y-J.y)/s];
  c.save();c.translate(J.x,J.y);c.scale(s*f,s);c.lineJoin=c.lineCap='round';
  const hip=J.hip,sh=J.sh,hd=J.hd;
  c.shadowColor='rgba(38,8,48,.85)';c.shadowBlur=7*V.px*cam.z;c.shadowOffsetX=0;c.shadowOffsetY=0;
  const leg=(ox,a,k,back)=>{const h=[ox,hip.y+2],kn=[h[0]+Math.sin(a)*35,h[1]+Math.cos(a)*35],an=[kn[0]+Math.sin(a+k)*33,kn[1]+Math.cos(a+k)*33];
    taper(c,[h,[(h[0]+kn[0])/2+1.2,(h[1]+kn[1])/2],kn,[(kn[0]*.6+an[0]*.4)-1.6,(kn[1]*.6+an[1]*.4)],an],[8,7.2,4.9,5,2.7]);c.fillStyle=lg(c,h[0]-8,0,h[0]+10,0,back?SK.b:SK.d,back?SK.d:SK.m,back?SK.m:SK.l);c.fill();
    const fa=J.ground?lerp(0,a+k,.35):a+k+.5;c.save();c.translate(an[0],an[1]);c.rotate(-fa);path(c,[[-3.4,-2],[2.6,-2.2],[8,1.2],[13,3.1],[12.4,5],[4,5],[-3.2,4.6]],true);c.fillStyle=back?SK.d:SK.m;c.fill();c.restore();
    if(!back){c.strokeStyle=rgba(rim,.55);c.lineWidth=1.1;path(c,[[h[0]+6,h[1]+6],[kn[0]+4.4,kn[1]-1],[an[0]+2.4,an[1]-3]]);c.stroke()}};
  const arm=(ox,a,e,back)=>{const S=[sh.x+ox,sh.y+3],el=[S[0]+Math.sin(-a)*23,S[1]+Math.cos(a)*23],b=-a+e,wr=[el[0]+Math.sin(b)*21,el[1]+Math.cos(b)*21];
    taper(c,[el,[(el[0]+wr[0])/2,(el[1]+wr[1])/2],wr],[3.6,3.3,2.2]);c.fillStyle=back?SK.d:SK.m;c.fill();
    c.save();c.translate(wr[0],wr[1]);c.rotate(-b);path(c,[[-2.3,-1],[2.3,-1],[3.3,4],[2,9.5],[0,10.5],[-2,8.5],[-2.6,3]],true);c.fillStyle=back?SK.d:SK.l;c.fill();c.fillStyle='#ff6f8f';c.fillRect(-.9,8.8,2,2.1);c.restore();
    /* wide silk sleeve */
    const dr=Math.cos(b)*4+6;taper(c,[S,[(S[0]+el[0])/2,(S[1]+el[1])/2],el,[lerp(el[0],wr[0],.52),lerp(el[1],wr[1],.52)+dr*.35]],[6.6,6.6,7.4,10.5]);c.fillStyle=lg(c,S[0]-7,S[1],S[0]+9,S[1]+30,back?'#15163f':'#2c2f86',back?'#1b1d55':'#4549b4','#6d6fe0');c.fill();
    c.strokeStyle='#f0c35a';c.lineWidth=1.5;const q=[lerp(el[0],wr[0],.52),lerp(el[1],wr[1],.52)+dr*.35],nx=Math.cos(b),ny=-Math.sin(b);c.beginPath();c.moveTo(q[0]-nx*9.6,q[1]-ny*9.6);c.lineTo(q[0]+nx*9.6,q[1]+ny*9.6);c.stroke()};
  /* hair behind */
  const hairFill=lg(c,hd.x-24,hd.y-20,hd.x+10,hd.y+40,'#1a0d12','#35191c','#5b2c27');
  const strand=(i,w)=>{const pts=J.hair[i].map(inv);taper(c,pts,[w,w*1.05,w,w*.9,w*.72,w*.46,.6]);c.fillStyle=hairFill;c.fill()};
  strand(5,8);strand(0,9.5);strand(1,10.5);strand(2,10);strand(3,8);
  arm(-5,A.a2,A.e2,true);leg(-3,A.l2,A.k2,true);leg(3,A.l1,A.k1,false);
  /* robe */
  const T=J.tail.map(q=>q.map(inv)),hem=T.map(q=>q[3]);
  const body=()=>{c.beginPath();c.moveTo(sh.x-9,sh.y-1);c.quadraticCurveTo(sh.x,sh.y-6,sh.x+8,sh.y);c.quadraticCurveTo(sh.x+13,sh.y+15,hip.x+6.5,hip.y-13);c.quadraticCurveTo(T[4][1][0]+3,hip.y+2,T[4][2][0]+2,T[4][2][1]);c.lineTo(hem[4][0]+2,hem[4][1]);for(let i=3;i>=0;i--){const a=hem[i+1],b=hem[i];c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+4.5,b[0]-(i?0:3),b[1])}c.lineTo(T[0][2][0]-3,T[0][2][1]);c.quadraticCurveTo(T[0][1][0]-5,hip.y+2,hip.x-7,hip.y-13);c.quadraticCurveTo(sh.x-11,sh.y+14,sh.x-9,sh.y-1);c.closePath()};
  body();c.fillStyle=lg(c,-14,sh.y,16,hip.y+36,'#1b1c58','#343896','#5457c4','#2a2c7c');c.fill();
  c.shadowBlur=0;c.save();body();c.clip();
  c.globalAlpha=.5;c.strokeStyle='#8e90f2';c.lineWidth=1.6;for(let i=1;i<5;i++){path(c,[[sh.x+(i-2.5)*3,sh.y+20],[hip.x+(i-2.5)*4,hip.y-8],T[i][2],T[i][3]]);c.stroke()}c.globalAlpha=1;
  c.fillStyle='#ffd975';for(let i=0;i<22;i++){const a=rnd(i+3),b=rnd(i+40),k=Math.floor(a*4),u=a*4-k,q=b<.45?[lerp(sh.x-8,sh.x+9,a),lerp(sh.y+4,hip.y-10,b/.45)]:[lerp(T[k][3][0],T[k+1][3][0],u),lerp(hip.y-4,T[k][3][1],(b-.45)/.55)];const r=.55+rnd(i+80)*.75,tw=.55+.45*Math.sin(V.t*2+i*2);c.globalAlpha=tw;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill()}c.globalAlpha=1;c.restore();
  c.strokeStyle='#f0c35a';c.lineWidth=1.6;c.beginPath();c.moveTo(hem[0][0]-3,hem[0][1]);for(let i=1;i<5;i++){const a=hem[i-1],b=hem[i];c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+4.5,b[0]+(i===4?2:0),b[1])}c.stroke();
  c.beginPath();c.moveTo(sh.x-2,sh.y-3);c.quadraticCurveTo(sh.x+5,sh.y+12,hip.x+1,hip.y-15);c.stroke();
  c.save();body();c.clip();c.strokeStyle=rgba(rim,.75);c.lineWidth=3;path(c,[[sh.x+10,sh.y+2],[sh.x+11,sh.y+16],[hip.x+8,hip.y-13],[T[4][2][0]+3,T[4][2][1]],[hem[4][0]+3,hem[4][1]]]);c.stroke();c.restore();
  path(c,[[hip.x-7.5,hip.y-18],[hip.x+7.5,hip.y-18],[hip.x+8,hip.y-11.5],[hip.x-8,hip.y-11.5]],true);c.fillStyle='#d8325f';c.fill();const sa=T[1][2];taper(c,[[hip.x-5,hip.y-14],[hip.x-9,hip.y-2],[sa[0]-9,sa[1]]],[2.4,2.7,3.4]);c.fillStyle='#b81f4c';c.fill();
  /* neck, head */
  /* open neckline */path(c,[[sh.x-4,sh.y-3],[sh.x+5.5,sh.y-2.5],[sh.x+6.5,sh.y+5],[sh.x+3.6,sh.y+15]],true);c.fillStyle=lg(c,sh.x-4,0,sh.x+8,0,SK.d,SK.l);c.fill();taper(c,[[sh.x+.5,sh.y+3],[hd.x-1.5,hd.y+8]],[5.4,4.8]);c.fillStyle=lg(c,sh.x-4,0,sh.x+6,0,SK.b,SK.d);c.fill();c.strokeStyle='#ffd34d';c.lineWidth=.8;c.beginPath();c.moveTo(sh.x-2,sh.y+1);c.quadraticCurveTo(sh.x+4,sh.y+9,sh.x+6.6,sh.y+1);c.stroke();
  c.save();c.translate(hd.x,hd.y);c.rotate(A.head);strand2(c);
  path(c,[[-9,-12],[2,-15.5],[11,-10],[12.3,-3],[13.4,1.3],[11.4,4],[11,8],[6.5,13.4],[1,12.6],[-6,6]],true);c.fillStyle=lg(c,-10,-4,14,4,SK.d,SK.m,SK.l);c.fill();
  c.fillStyle='rgba(232,96,92,.3)';c.beginPath();c.ellipse(6,5,4.6,3,0,0,TAU);c.fill();
  /* eye: big, lashed, alive */
  const bl=J.blink<0?1:0,wd=J.wide||0,ly=J.look;
  if(bl||J.shut){c.strokeStyle='#170b10';c.lineWidth=1.7;c.beginPath();c.moveTo(2.5,-1);c.quadraticCurveTo(6.5,1.6,10.6,-1.6);c.stroke()}
  else{c.fillStyle='#fff6ee';c.beginPath();c.moveTo(2.2,-1);c.quadraticCurveTo(6,-6.2-wd*1.6,11,-2);c.quadraticCurveTo(7,1.8+wd,2.2,-1);c.fill();c.save();c.clip();c.fillStyle='#6b3a1c';c.beginPath();c.arc(7.4,-2.1+(-ly)*1.5,2.7,0,TAU);c.fill();c.fillStyle='#120708';c.beginPath();c.arc(7.6,-2.1+(-ly)*1.5,1.35+(J.high||0)*.9,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(8.5,-3.2-ly,.8,0,TAU);c.fill();c.restore();c.strokeStyle='#170b10';c.lineWidth=1.9;c.beginPath();c.moveTo(1.6,-1);c.quadraticCurveTo(6,-6.8-wd*1.6,11.6,-2);c.stroke()}
  c.strokeStyle='#170b10';c.lineWidth=1.25;const ld=bl?3.6:0;for(let i=0;i<4;i++){const x=7.2+i*1.5,y=-4.3+i*.75+ld;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2.2,y-1.8+ld*.6,x+3.6+i*.5,y-4.3+ld*1.4);c.stroke()}
  c.strokeStyle='#3a1b17';c.lineWidth=1.9;c.beginPath();c.moveTo(1.8,-8.2-wd*1.5);c.quadraticCurveTo(6.6,-11.6-wd*2,11,-8.6-wd);c.stroke();
  c.strokeStyle=SK.b;c.lineWidth=1;c.beginPath();c.moveTo(12.4,1.7);c.quadraticCurveTo(11.6,2.7,10.4,2.3);c.stroke();
  const mo=J.mouth||0;c.fillStyle='#b23a52';path(c,[[6.2,7.2],[9,5.9],[11.6,7],[11,8.2+mo*3],[8.4,9.4+mo*4]],true);c.fill();c.strokeStyle='#6d1a2c';c.lineWidth=.8;c.beginPath();c.moveTo(6.3,7.3);c.quadraticCurveTo(9,7.9+mo,11.5,7.1);c.stroke();
  c.strokeStyle=rgba(rim,.8);c.lineWidth=1.1;path(c,[[9.8,-11],[12.3,-4],[13.4,1.2],[11.5,4.2]]);c.stroke();
  /* hair on top */
  path(c,[[10.5,-9.5],[8,-16.5],[0,-19.5],[-10,-17],[-16.5,-8],[-16.5,3],[-11,10],[-8.5,3],[-4.6,-3],[-1,-8],[4,-11.5]],true);c.fillStyle=lg(c,-14,-20,8,6,'#5d2f29','#2c1517','#1c0d11');c.fill();
  c.strokeStyle='rgba(196,112,78,.6)';c.lineWidth=1.3;path(c,[[6,-15.5],[-2,-16.8],[-9,-13],[-13,-5]]);c.stroke();c.lineWidth=.9;path(c,[[4,-13.4],[-3,-13],[-8,-8],[-11,0]]);c.stroke();
  c.fillStyle='#ffd34d';c.beginPath();c.arc(-4.4,6.4,1.7,0,TAU);c.fill();c.restore();
  strand(4,5);
  arm(4,A.a1,A.e1,false);
  c.restore();
  function strand2(c){c.fillStyle='#22100f';c.beginPath();c.ellipse(-5,0,13.5,14,0,0,TAU);c.fill()}
}
