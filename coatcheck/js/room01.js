/* Chapter 1, room 1: Seventy Steps Down.
   The street is a nerve at rest. y = -4 * steps, so the outside is 0 and the street sits at -70. */
'use strict';
const ST=4,PX=2440,CH=-55,PEAK=36;           /* pixels per step, where you push, the chalk line, the top */
const R={on:false,t:0,leak:19,push:0,pushV:0,wave:null,rest:-70,curt:[0,0],tags:{},flag:null,doors:{g:0,v:0},rush:[],beat:0,toks:[],lever:0,rot1:0,rot2:0,rot3:0,p2:'stuck',hold:0,strength:0,tries:0,done:false,found:{},sky:0,prints:[]};
const PUMPS=[1010,1620,2800];
const bump=(d,w)=>Math.exp(-(d*d)/(2*w*w));
function volt(x){let v=R.rest;v+=R.leak*bump(x-1620,210);v+=R.push*bump(x-PX,235);if(R.wave){const d=x-R.wave.x;v+=(R.wave.a)*(d>0?bump(d,150):bump(d,330))}return v+Math.sin(x*.011+V.t*.9)*.55+Math.sin(x*.023-V.t*1.3)*.3}
const streetY=x=>-volt(x)*ST;
function lashY(x){if(x<440||x>745)return 1e9;const u=(x-440)/305;return 268-96*Math.sin(Math.pow(u,.82)*Math.PI*.86)-u*22}
/* ---------- sprites ---------- */
let SP=null;
function person(c,o){
  const k=o.pal,w=o.w||1;c.lineJoin=c.lineCap='round';
  const gown=()=>{c.beginPath();c.moveTo(-6*w,-156);c.quadraticCurveTo(-19*w,-152,-18*w,-136);c.quadraticCurveTo(-12*w,-116,-11*w,-106);if(o.coat){c.quadraticCurveTo(-17*w,-50,-18*w,0);c.lineTo(18*w,0);c.quadraticCurveTo(17*w,-50,11*w,-106)}else{c.quadraticCurveTo(-25*w,-62,-31*w,0);c.quadraticCurveTo(0,9,31*w,0);c.quadraticCurveTo(25*w,-62,11*w,-106)}c.quadraticCurveTo(12*w,-116,18*w,-136);c.quadraticCurveTo(19*w,-152,6*w,-156);c.closePath()};
  const A=(pts,ws)=>{taper(c,pts,ws);c.fillStyle=lg(c,0,-195,0,-120,k[1],k[2]);c.fill();c.strokeStyle=k[0];c.lineWidth=1;c.stroke()};
  if(o.hair==='long'){path(c,[[-15,-184],[0,-196],[15,-184],[19,-150],[16,-122],[6,-130],[-6,-130],[-16,-122],[-19,-150]],true);c.fillStyle=k[3];c.fill()}
  gown();c.fillStyle=lg(c,-28,-150,28,0,k[1],k[2],k[3],k[2]);c.fill();
  c.save();gown();c.clip();c.globalAlpha=.55;c.strokeStyle=k[0];c.lineWidth=2.4;for(let i=-2;i<3;i++){path(c,[[i*4,-140],[i*3.4,-104],[i*9,-44],[i*13,6]]);c.stroke()}c.globalAlpha=.9;c.fillStyle=lg(c,-22,0,-6,0,'rgba(255,255,255,0)','rgba(255,255,255,.75)','rgba(255,255,255,0)');c.save();c.transform(1,0,-.06,1,0,0);c.fillRect(-22,-150,13,150);c.restore();c.restore();
  gown();c.strokeStyle=k[0];c.lineWidth=1.5;c.stroke();
  c.fillStyle=k[2];c.fillRect(-4,-162,8,10);
  c.beginPath();c.ellipse(0,-174,11.5,14.5,0,0,TAU);c.fillStyle=rg(c,-4,-180,1,17,'#fffdf2',k[1],k[2]);c.fill();
  if(!o.away){c.strokeStyle=k[4];c.lineWidth=1.2;for(const s of[-1,1]){c.beginPath();c.moveTo(s*2.2,-175);c.quadraticCurveTo(s*5,-172.6,s*8,-175.4);c.stroke();c.lineWidth=.8;for(let i=0;i<3;i++){c.beginPath();c.moveTo(s*(4+i*2),-174-i*.3);c.lineTo(s*(5+i*2.6),-171.4);c.stroke()}c.lineWidth=1.2}c.fillStyle=k[4];c.beginPath();c.ellipse(0,-166,3,1.3,0,0,TAU);c.fill()}
  c.fillStyle=k[3];
  if(o.hair==='bun'){path(c,[[-13,-172],[-12,-186],[0,-192],[12,-186],[13,-172],[6,-184],[-6,-184]],true);c.fill();c.beginPath();c.arc(0,-196,7.5,0,TAU);c.fill();c.strokeStyle=k[0];c.stroke()}
  if(o.hair==='bob'||o.hair==='wig'){const q=o.hair==='wig';if(q)c.fillStyle=lg(c,-16,-195,16,-140,'#ffffff','#fff4d2','#e9cf9a');path(c,q?[[-16,-150],[-17,-178],[-9,-193],[4,-194],[15,-184],[17,-164],[15,-146],[4,-142],[-8,-143]]:[[-15,-160],[-15,-180],[0,-193],[15,-180],[15,-160],[10,-166],[8,-182],[-8,-182],[-10,-166]],true);c.fill();if(q){c.strokeStyle='#d9b66a';c.lineWidth=1;for(let i=-2;i<3;i++){path(c,[[i*2,-192],[i*5,-172],[i*5.6,-144]]);c.stroke()}}}
  if(o.hair==='afro'){for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI;c.beginPath();c.arc(Math.cos(a)*13,-178+Math.sin(a)*13,8,0,TAU);c.fill()}}
  if(o.hair==='hat'){c.beginPath();c.ellipse(0,-184,22,4.5,0,0,TAU);c.fill();c.fillRect(-10,-203,20,19);c.fillStyle=k[0];c.fillRect(-10,-189,20,3)}
  if(o.hair==='long'){path(c,[[-13,-170],[-13,-186],[0,-194],[13,-186],[13,-170],[5,-186],[-5,-186]],true);c.fill()}
  if(o.arms==='press'){A([[-15,-146],[-30,-150],[-31,-176]],[5,4,3]);A([[15,-146],[31,-148],[30,-180]],[5,4,3])}
  if(o.arms==='one'){A([[15,-146],[27,-132],[14,-120]],[5,4,3]);A([[-15,-146],[-32,-156],[-27,-190]],[5,4,3])}
  if(o.arms==='fold'){A([[-15,-146],[-21,-126],[6,-123]],[5,4,3]);A([[15,-146],[21,-127],[-6,-120]],[5,4,3])}
  if(o.arms==='nails'){A([[-15,-146],[-20,-126],[-2,-136]],[5,4,3]);A([[15,-146],[20,-126],[3,-138]],[5,4,3])}
  if(o.palms){c.fillStyle='rgba(255,246,214,.95)';o.palms.forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,5,6,0,0,TAU);c.fill();for(let i=-2;i<3;i++){c.beginPath();c.ellipse(x+i*2.7,y-8+Math.abs(i)*1.2,1.4,4.4,i*.14,0,TAU);c.fill()}})}
}
const GOLD=['#fff3c0','#ffd469','#f0a026','#b8621a','#5a1f14'],VIO=['#e4d8ff','#a88cff','#6a48e0','#3f2aa6','#1b0f5a'];
function buildSprites(){
  const P=(o)=>offc(90,220,c=>{c.translate(45,212);person(c,o)},2);
  SP={};
  SP.g=[['bun','press'],['hat','one',1],['bob','press'],['afro','press'],['long','one'],['bun','one',1],['hat','press',1],['long','press']].map(([h,a,co])=>P({pal:GOLD,hair:h,arms:a,coat:co,palms:a==='press'?[[-31,-181],[30,-185]]:[[-27,-195]]}));
  SP.wig=P({pal:GOLD,hair:'wig',arms:'one',away:1,palms:[[-27,-195]]});
  SP.v=[['bob','fold'],['long','nails'],['hat','fold',1],['afro','nails']].map(([h,a,co])=>P({pal:VIO,hair:h,arms:a,coat:co}));
  /* wall cells */
  SP.wall=offc(512,300,c=>{for(let i=0;i<150;i++){const x=rnd(i)*512,y=rnd(i+200)*300,r=10+rnd(i+400)*30;for(const dx of[-512,0,512]){const X=x+dx;if(X<-50||X>562)continue;c.fillStyle=rg(c,X-r*.35,y-r*.4,r*.1,r,'rgba(255,232,214,.34)','rgba(255,150,140,.12)','rgba(120,30,90,.16)');c.beginPath();c.ellipse(X,y,r,r*.82,rnd(i+7)*3,0,TAU);c.fill();c.strokeStyle='rgba(255,214,200,.16)';c.lineWidth=1;c.stroke()}}},1.5);
  SP.bead=offc(20,20,c=>{c.fillStyle=rg(c,7,6,.5,10,'#fff','#ffe1d3','#f79a8d','#a63a62');c.beginPath();c.arc(10,10,8,0,TAU);c.fill()},3);
  /* branches: near ones are only blurry shapes that pass the lens */
  const tree=(c,x,y,a,l,w,d,col)=>{if(d<0||l<7)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,b=(rnd(x*3+y)-.5)*.7;taper(c,[[x,y],[(x+x2)/2+b*l*.28,(y+y2)/2],[x2,y2]],[w,w*.82,w*.66]);c.fillStyle=col(d);c.fill();const n=d>4?2:rnd(x2+d)>.35?2:1;for(let i=0;i<n;i++)tree(c,x2,y2,a+(i?1:-1)*(.24+rnd(x2+i*9+d)*.5),l*(.7+rnd(y2+i)*.16),w*.64,d-1,col)};
  const mk=(seed,cols)=>offc(620,460,c=>{c.translate(310,-20);tree(c,seed,0,Math.PI/2+.1,104,20,7,d=>mix(cols[0],cols[1],d/7));c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.fillStyle=lg(c,0,0,0,150,'rgba(0,0,0,0)','rgba(0,0,0,1)');c.fillRect(0,0,620,460)},1);
  SP.br=[3,41,88].map(s=>soft(mk(s,['#f3e6ff','#a67fe0']),1.6));
  SP.brf=[17,61].map(s=>soft(mk(s,['#a884e8','#5a3a9c']),3));
  SP.near=[9,23].map(s=>soft(mk(s,['#4a1f5c','#1d0c33']),7));
  SP.palm=offc(40,44,c=>{c.translate(20,26);c.fillStyle='rgba(255,246,220,.9)';c.beginPath();c.ellipse(0,2,7.5,9,0,0,TAU);c.fill();for(let i=-2;i<3;i++){c.beginPath();c.ellipse(i*4.2,-11+Math.abs(i)*2,2.1,6.4,i*.16,0,TAU);c.fill()}},2);
}
const CROWD=[],BACK=[],BORED=[[820,0],[1320,1],[1910,2],[2985,3],[3080,0],[3420,1]];
for(let i=0;i<62;i++)CROWD.push({x:110+i*62+rnd(i)*26,k:Math.floor(rnd(i+9)*8),s:.94+rnd(i+30)*.3,p:rnd(i+60)*9,y:rnd(i+5)*26});
CROWD[18].wig=1;CROWD[18].s=1.12;CROWD[18].x=1262;
for(let i=0;i<54;i++)BACK.push({x:60+i*72+rnd(i+90)*40,k:Math.floor(rnd(i+19)*8),s:.8+rnd(i+33)*.2,p:rnd(i+66)*9});
function ppl(sp,x,y,s,sw,al=1,fl=1){C.save();C.globalAlpha=al;C.translate(x,y);C.transform(1,0,sw,1,0,0);C.scale(s*fl,s);C.drawImage(sp,-45,-212,90,220);C.restore()}
/* ---------- room pieces ---------- */
function pumpDraw(x,rot,st,slots,lev,quiet){const y=146,r=78;C.save();C.translate(x,y);
  C.fillStyle=rg(C,0,0,20,r+34,'rgba(120,20,70,.9)','rgba(150,40,80,.75)','rgba(150,40,80,0)');C.beginPath();C.arc(0,0,r+34,0,TAU);C.fill();
  C.save();C.rotate(rot);C.fillStyle=rg(C,-22,-26,4,r,'#ffd9c9','#f48d86','#b23b62','#6b1c4c');C.beginPath();C.arc(0,0,r,0,TAU);C.fill();
  C.strokeStyle='#ffd9a0';C.lineWidth=4;C.stroke();C.strokeStyle='rgba(90,16,60,.8)';C.lineWidth=3;C.beginPath();C.moveTo(-r+8,0);C.lineTo(r-8,0);C.stroke();
  const pk=(a,i,who)=>{const X=Math.cos(a)*50,Y=Math.sin(a)*50;C.fillStyle=rg(C,X,Y,2,17,'#3a0d33','#5a1444');C.beginPath();C.arc(X,Y,16.5,0,TAU);C.fill();C.strokeStyle='rgba(255,210,170,.8)';C.lineWidth=1.6;C.stroke();if(who){C.save();C.translate(X,Y);C.rotate(-rot);C.drawImage(who==='g'?SP.g[i%8]:SP.v[i%4],-9,-26,20,49);C.restore()}};
  const n=slots.n||[3,2];for(let i=0;i<n[0];i++)pk(Math.PI/2+(i-(n[0]-1)/2)*.72,i,slots.a[i]);for(let i=0;i<n[1];i++)pk(-Math.PI/2+(i-(n[1]-1)/2)*.72,i,slots.b[i]);C.restore();
  /* the tired bouncer's face */
  const sl=st==='stuck'?1:.45+.1*Math.sin(V.t*1.2+x);C.fillStyle=rg(C,-5,-6,2,24,'#ffe7da','#f6a394','#c85a72');C.beginPath();C.arc(0,0,22,0,TAU);C.fill();C.strokeStyle='#ffe0b0';C.lineWidth=2;C.stroke();
  for(const s of[-1,1]){C.fillStyle='#fff8ef';C.beginPath();C.ellipse(s*8,-3,6,5,0,0,TAU);C.fill();C.fillStyle='#3a1230';C.beginPath();C.arc(s*8,-1,2.4,0,TAU);C.fill();C.fillStyle='#e88c86';C.beginPath();C.ellipse(s*8,-3-5*(1-sl),6.6,5.6*sl+1,0,0,TAU);C.fill();C.strokeStyle='#7a2450';C.lineWidth=1.3;C.beginPath();C.moveTo(s*8-6,-3-5*(1-sl)+5*sl);C.lineTo(s*8+6,-3-5*(1-sl)+5*sl);C.stroke()}
  C.strokeStyle='#7a2450';C.lineWidth=1.8;C.beginPath();C.moveTo(-5,10);C.quadraticCurveTo(0,st==='happy'?13:8,5,10);C.stroke();
  if(lev!=null){C.save();C.translate(r+22,20);C.fillStyle='#6b1c4c';C.beginPath();C.arc(0,0,11,0,TAU);C.fill();C.rotate(-.7+lev*1.5);C.strokeStyle='#ffd9a0';C.lineWidth=7;C.beginPath();C.moveTo(0,0);C.lineTo(0,-54);C.stroke();C.fillStyle=rg(C,-4,-60,1,14,'#fff','#ff7b9c','#c21f52');C.beginPath();C.arc(0,-58,13,0,TAU);C.fill();C.restore()}
  C.restore();if(st!=='stuck'&&!quiet)glow(x,y,130,'#ffb37a',.22)}
const pumpCycle=(u,x)=>{/* returns rotation and who is in the pockets */const k=u%1;const rot=k<.18?0:k<.45?ease((k-.18)/.27)*Math.PI:k<.68?Math.PI:Math.PI+ease((k-.68)/.32)*Math.PI;const ld=k<.5;return{rot,slots:{n:[3,2],a:[0,1,2].map(()=>ld?'g':0),b:[0,1].map(()=>ld?'v':0)},k}};
function door(x,y,kind,op,lbl){const col=kind==='g'?['#fff1b8','#ffc94a','#c87a18']:['#e9dcff','#8a6bff','#3f2aa8'];C.save();C.translate(x,y);C.fillStyle='rgba(80,14,60,.85)';C.beginPath();C.arc(0,0,40,0,TAU);C.fill();if(op>0){C.fillStyle=rg(C,0,0,2,34,'#fffbe8',col[1],rgba(col[2],.2));C.beginPath();C.arc(0,0,34*op,0,TAU);C.fill();glow(x,y,150*op,col[1],.7*op)}
  for(let i=0;i<7;i++){const a=i/7*TAU+V.t*.05;C.save();C.rotate(a);C.translate(0,-op*26);path(C,[[0,-36],[13,-20],[8,1],[0,7],[-8,1],[-13,-20]],true);C.fillStyle=lg(C,0,-36,0,6,col[0],col[1],col[2]);C.fill();C.strokeStyle=rgba(col[0],.8);C.lineWidth=1.2;C.stroke();C.restore()}
  C.strokeStyle='#ffe0b8';C.lineWidth=3;C.beginPath();C.arc(0,0,42,0,TAU);C.stroke();C.restore()}
function curtain(x,k){if(k>=1)return;const y0=-420,y1=streetY(x)+4;for(const s of[-1,1]){const n=5;for(let i=0;i<n;i++){const u=i/n,X=x+s*(6+u*58+k*190*(1-u*.35)),w=20-u*3,sw=Math.sin(V.t*1.1+i+s)*5;taper(C,[[X+s*k*40,y0],[X+sw*.4,(y0+y1)/2],[X+sw-s*(1-k)*8*(1-u),y1]],[w*.8,w,w*1.1]);C.fillStyle=lg(C,X-w,0,X+w,0,'rgba(110,22,76,.96)','rgba(240,120,130,.97)','rgba(140,34,86,.96)');C.fill()}}}
function tag(x,y,k,big,small){if(k<=0)return;const d=eout(k),sw=Math.sin(V.t*1.5+x)*.035+(1-d)*.5;C.save();C.translate(x,y-280*(1-d)-130);C.rotate(sw);C.strokeStyle='#ffe0a0';C.lineWidth=1.5;C.beginPath();C.moveTo(-70,-400);C.lineTo(-70,0);C.moveTo(70,-400);C.lineTo(70,0);C.stroke();C.font='700 31px Cormorant Garamond,Georgia,serif';let w=Math.max(200,C.measureText(big).width+62);if(small){C.font='600 19px Karla,sans-serif';w=Math.max(w,C.measureText(small).width+50);C.font='700 31px Cormorant Garamond,Georgia,serif'}
  C.fillStyle='rgba(40,8,40,.35)';C.beginPath();C.roundRect(-w/2+5,7,w,small?82:60,8);C.fill();C.fillStyle=lg(C,0,0,0,80,'#fff6e6','#ffe3cf');C.beginPath();C.roundRect(-w/2,0,w,small?82:60,8);C.fill();C.setLineDash([7,5]);C.strokeStyle='#e7a63a';C.lineWidth=2;C.beginPath();C.roundRect(-w/2+7,7,w-14,(small?82:60)-14,5);C.stroke();C.setLineDash([]);C.textAlign='center';C.fillStyle='#5a1444';C.fillText(big,0,small?42:40);if(small){C.font='600 19px Karla,sans-serif';C.fillStyle='#a13a62';C.fillText(small,0,66)}C.restore();glow(x,y-90,170,'#ffe0a0',.2*d)}
/* ---------- drawing ---------- */
function roomDraw(){
  const c=C,t=V.t,x0=cam.x-V.w/2/cam.z-80,x1=cam.x+V.w/2/cam.z+80,fire=look.fire;
  /* far branches */
  world(c,.45);for(let i=-1;i<9;i++){const x=i*330+40;c.save();c.translate(x,-470);c.rotate(Math.sin(t*.16+i)*.03);c.globalAlpha=.85;c.drawImage(SP.brf[(i+4)%2],-310,-10,620,470);c.restore()}
  world(c,.72);for(let i=-1;i<12;i++){const x=i*392;c.save();c.translate(x,-520);c.rotate(Math.sin(t*.22+i*1.7)*.035);c.drawImage(SP.br[(i+3)%3],-310,-20,640,480);c.restore();}
  world(L,.72,.5);for(let i=0;i<30;i++){const u=(t*.13+rnd(i))%1,x=rnd(i+20)*4200-100,y=-520+u*390;glow(x+Math.sin(t+i)*12,y,13,'#7cffcb',.9*Math.sin(u*Math.PI))}
  world(c);world(L,1,.5);
  /* the crowd outside */
  const lean=clamp(R.beat*.18+.12)+fire*.5;
  world(c,.93);for(const p of BACK){if(p.x<x0-200||p.x>x1+200)continue;ppl(SP.g[p.k],p.x,34,p.s,Math.sin(t*.7+p.p)*.02,.5)}
  world(c);for(const p of CROWD){if(p.x<x0||p.x>x1)continue;const s=p.s*(1+.02*Math.sin(t*1.1+p.p));ppl(p.wig?SP.wig:SP.g[p.k],p.x,40+p.y*.3,s,Math.sin(t*.9+p.p)*.03+lean*.05*Math.sin(p.p),.97,p.wig?-1:1)}
  /* the wall itself */
  const wy=-430;c.fillStyle=lg(c,0,wy,0,300,'rgba(255,214,190,.02)','rgba(255,188,164,.2)','rgba(214,92,112,.3)','rgba(96,24,88,.35)');c.fillRect(x0,wy,x1-x0,1200);
  c.fillStyle=lg(c,0,36,0,300,'rgba(240,120,120,0)','rgba(196,64,104,.66)','rgba(110,26,92,.85)','rgba(70,16,76,.9)');c.fillRect(x0,36,x1-x0,700);
  c.globalAlpha=.9;for(let x=Math.floor(x0/512)*512;x<x1;x+=512)c.drawImage(SP.wall,x,38,512,300);c.globalAlpha=1;
  /* ledge the crowd stands on */
  c.strokeStyle='rgba(255,236,214,.8)';c.lineWidth=3;c.beginPath();for(let x=x0;x<=x1;x+=24)c.lineTo(x,40+Math.sin(x*.02+t*.6)*2);c.stroke();c.strokeStyle='rgba(120,26,80,.5)';c.lineWidth=5;c.beginPath();for(let x=x0;x<=x1;x+=24)c.lineTo(x,45+Math.sin(x*.02+t*.6)*2);c.stroke();
  for(const p of CROWD){if(p.x<x0||p.x>x1)continue;glow(p.x,-96,70,'#ffb84a',.05+.04*Math.sin(t+p.p)+fire*.16)}
  for(const p of CROWD){if(p.x<x0||p.x>x1||p.wig)continue;const a=.55+.45*Math.sin(t*.8+p.p*3);if(a<.25)continue;c.globalAlpha=a*.8;const q=p.s*.62;c.drawImage(SP.palm,p.x-31*p.s-20*q,-148*p.s-20*q,40*q,44*q);c.drawImage(SP.palm,p.x+30*p.s-20*q,-152*p.s-20*q,40*q,44*q)}c.globalAlpha=1;
  /* step marks and the chalk line */
  c.strokeStyle='rgba(255,226,214,.3)';c.lineWidth=2;for(let s=-65;s<0;s+=5){const y=-s*ST;if(s===CH)continue;for(let x=Math.floor(x0/420)*420+120;x<x1;x+=420){c.beginPath();c.moveTo(x,y);c.lineTo(x+(s%10?14:26),y);c.stroke()}}
  const cy=-CH*ST,hot=R.chalk||0;c.strokeStyle='#ffffff';c.lineCap='round';for(let k=0;k<2;k++){c.lineWidth=k?1.6:4.4;c.globalAlpha=k?.55:.95;c.beginPath();for(let x=x0;x<=x1;x+=13){const y=cy+(rnd(Math.round(x/13)+k*50)-.5)*3.2+k*3.4;rnd(Math.round(x/13)*3+k)>.06?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}c.globalAlpha=1;
  L.fillStyle=lg(L,0,cy-26,0,cy+26,'rgba(255,255,255,0)',`rgba(255,250,240,${.2+hot*.6})`,'rgba(255,255,255,0)');L.fillRect(x0,cy-26,x1-x0,52);
  /* a child scratched this */
  c.save();c.translate(2215,248);c.rotate(-.1);c.font='italic 600 25px Cormorant Garamond,serif';c.fillStyle='rgba(255,255,255,.92)';c.textAlign='center';c.fillText('19',0,0);c.restore();
  /* pumps */
  const p1=pumpCycle(R.rot1,0);pumpDraw(PUMPS[0],p1.rot,'ok',p1.slots);
  if(R.p2==='stuck'){pumpDraw(PUMPS[1],R.rot2,'stuck',{n:[4,4],a:R.toks.filter(k=>k.slot&&k.k==='g').reduce((a,k)=>(a[k.slot-1]='g',a),[]),b:R.toks.filter(k=>k.slot&&k.k==='v').reduce((a,k)=>(a[k.slot-1]='v',a),[])},R.lever)}
  else{const p=pumpCycle(R.rot2);pumpDraw(PUMPS[1],p.rot,'happy',p.slots)}
  /* street */
  const pts=[];for(let x=x0-20;x<=x1+20;x+=16)pts.push([x,streetY(x)]);
  c.beginPath();c.moveTo(pts[0][0],900);pts.forEach(p=>c.lineTo(p[0],p[1]+20));c.lineTo(pts[pts.length-1][0],900);c.closePath();c.fillStyle=lg(c,0,-140,0,560,'#ffdca6','#ff9c82','#c2426e','#511450','#1b0b33');c.fill();
  /* light running inside the street */
  c.save();c.clip();for(let i=0;i<7;i++){c.globalAlpha=.2-.022*i;c.strokeStyle=i%2?'#ffd0b0':'#ff8f8a';c.lineWidth=5+i;c.beginPath();pts.forEach((p,j)=>{const y=p[1]+50+i*25+Math.sin(p[0]*.014+t*(.8+i*.1)+i)*9;j?c.lineTo(p[0],y):c.moveTo(p[0],y)});c.stroke()}c.restore();c.globalAlpha=1;
  for(let row=1;row>=0;row--){for(let x=Math.floor(x0/14.5)*14.5;x<x1;x+=14.5){const y=streetY(x),y2=streetY(x+2),a=Math.atan2(y2-y,2);c.save();c.translate(x,y);c.rotate(a);if(row){c.strokeStyle='rgba(255,190,170,.75)';c.lineWidth=2;c.beginPath();c.moveTo(-2.4,12);c.quadraticCurveTo(-5+Math.sin(t*2+x)*1.5,19,-2.4,26);c.moveTo(2.4,12);c.quadraticCurveTo(4+Math.sin(t*2+x+1)*1.5,19,2.4,26);c.stroke();c.drawImage(SP.bead,-7,24,14,14)}else c.drawImage(SP.bead,-8.4,-2,16.8,16.8);c.restore()}}
  const p3=pumpCycle(R.rot3);pumpDraw(PUMPS[2],p3.rot,'ok',p3.slots);
  door(PX-205,120,'g',R.doors.g);door(PX+205,120,'v',R.doors.v);
  for(const p of pts)if(volt(p[0])>-52)glow(p[0],p[1]+10,70,'#ffc46a',.1+clamp((volt(p[0])+52)/90)*.3);
  for(let i=0;i<9;i++){const u=(t*.09+i/9)%1,x=x0+u*(x1-x0);glow(x,streetY(x)+42+Math.sin(i*4)*14,24,'#ffe2b0',.35)}
  /* push patch */
  if(R.beat===2){const k=.5+.5*Math.sin(t*3),y=streetY(PX);c.globalAlpha=.55+.35*k;c.strokeStyle='#fff3dc';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.ellipse(PX,y+78,9+i*9,13+i*11,0,-2.7,-.44);c.stroke()}c.globalAlpha=1;glow(PX,y+74,150,'#fff0d0',.28+.2*k)}
  /* violet locals */
  for(const[b,k]of BORED){if(b<x0||b>x1)continue;ppl(SP.v[k],b,streetY(b)+7,.66,Math.sin(t*.8+b)*.02)}
  /* lash */
  if(x0<800){const l=[];for(let i=0;i<=12;i++){const x=440+i/12*305;l.push([x,lashY(x)+9])}taper(c,l,[9,12,13.5,14,13.5,12.5,11,9.6,8,6.2,4.4,2.6,.7]);c.fillStyle=lg(c,0,150,0,290,'#4a3a55','#150b1c','#07040b');c.fill();c.strokeStyle='rgba(214,190,255,.75)';c.lineWidth=2.4;path(c,l.slice(1,11).map(p=>[p[0]-2,p[1]-8]));c.stroke();for(let i=0;i<8;i++){const p=l[1+i],x=p[0]+rnd(i+4)*16,w=10-i;path(c,[[x-7,p[1]+w-3],[x-2,p[1]+w+4+rnd(i)*5],[x+3,p[1]+w+2],[x+8,p[1]+w-3]],true);c.fillStyle='#0c0612';c.fill()}}
  /* what she remembers of the other wheel */
  if(R.memo>0){const X=1335,Y=6,k=eout(R.memo);c.save();c.globalAlpha=k;c.fillStyle='rgba(255,246,232,.96)';for(const[a,b,r]of[[1482,104,8],[1462,82,14]]){c.beginPath();c.arc(a,b,r*k,0,TAU);c.fill()}c.beginPath();c.ellipse(X,Y,150*k,104*k,0,0,TAU);c.fill();c.translate(X,Y);c.scale(k,k);c.translate(-PUMPS[0],-146);pumpDraw(PUMPS[0],p1.rot,'ok',p1.slots,null,true);c.restore()}
  if(R.beat===1&&!R.busy&&R.toks.some(q=>q.slot)){const u=.5+.5*Math.sin(t*5);glow(PUMPS[1]+118,120,95,'#ffe08a',.45+.5*u);c.strokeStyle='#fff6d8';c.lineWidth=5;c.globalAlpha=.6+.4*u;c.beginPath();c.arc(PUMPS[1]+118,124,46+u*7,0,TAU);c.stroke();c.globalAlpha=1}
  if(R.beat===3&&R.sel!=null&&R.pick){const q=[[PX-205,120,54],[PX+205,120,54],[PUMPS[2],146,92]][R.sel];c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(q[0],q[1],q[2]+Math.sin(t*5)*3,0,TAU);c.stroke();glow(q[0],q[1],q[2]*1.7,'#fff3c8',.5)}
  /* loose people near the stuck pump */
  for(const k of R.toks){if(k.slot)continue;const hot=k===R.held;ppl(k.k==='g'?SP.g[k.i%8]:SP.v[k.i%4],k.x,k.y+(hot?24:0),hot?.4:.34,Math.sin(t*2+k.i)*.05);glow(k.x,k.y-26,46,k.k==='g'?'#ffc94a':'#9a7dff',hot?.7:.3+.15*Math.sin(t*3+k.i))}
  /* the flag */
  if(R.flag){const f=R.flag,x=2096;c.strokeStyle='rgba(255,240,214,.85)';c.lineWidth=5;c.beginPath();c.moveTo(x,250);c.lineTo(x,-318);c.stroke();f.marks.forEach(y=>{c.fillStyle='#fff4dd';c.beginPath();c.arc(x,y,7,0,TAU);c.fill()});const w=Math.sin(t*4)*5;c.fillStyle=lg(c,x,0,x+110,0,'#ffd34d','#ff9d2e');c.beginPath();c.moveTo(x,f.y-16);c.bezierCurveTo(x+36,f.y-28+w,x+66,f.y-4-w,x+112,f.y-15+w);c.lineTo(x+94,f.y+2);c.lineTo(x+112,f.y+18+w);c.bezierCurveTo(x+66,f.y+28-w,x+36,f.y+6+w,x,f.y+18);c.closePath();c.fill();glow(x+50,f.y,110,'#ffc94a',f.set?.25:.42+.2*Math.sin(t*4))}
  if(R.ghost!=null){c.setLineDash([10,9]);c.strokeStyle=`rgba(255,246,210,${.85*R.ghostK})`;c.lineWidth=3;c.beginPath();c.moveTo(PX-330,R.ghost);c.lineTo(PX+330,R.ghost);c.stroke();c.setLineDash([])}
  curtain(2010,R.curt[0]);curtain(3180,R.curt[1]);
  tag(1620,-60,R.tags.a||0,'Resting potential','70 below the outside');tag(PX+330,-40,R.tags.b||0,'Threshold','the chalk line, 15 up');tag(PX+330,-40,R.tags.c||0,'All or none');
}
function roomFront(){const c=C,t=V.t;
  for(const r of R.rush){const s=r.s,x=r.x,y=r.y;c.save();c.translate(x,y);c.rotate(r.a);c.globalAlpha=Math.min(1,r.l*3);c.drawImage(r.k==='g'?SP.g[r.i]:SP.v[r.i%4],-45*s,-106*s,90*s,220*s);c.restore();c.globalAlpha=1;glow(x,y,60*s*2,r.k==='g'?'#ffc94a':'#8a6bff',.6)}
  moteDraw();
  if(R.sky>0){world(c,1)}
  /* shapes passing close to the lens */
  world(c,1.55);for(let i=0;i<7;i++){const x=300+i*980;c.save();c.translate(x,-560);c.rotate(Math.sin(t*.3+i)*.03);c.globalAlpha=.94;c.drawImage(SP.near[i%2],-360,0,720,500);c.restore()}
  for(let i=0;i<6;i++){const x=760+i*1130;taper(c,[[x-90,640],[x-20,470+i%2*30],[x+150,395+i%3*20]],[34,22,3]);c.fillStyle='rgba(26,9,40,.95)';c.fill()}}
/* ---------- logic ---------- */
function roomStep(dt){R.t+=dt;R.rot1+=dt/2.9;R.rot3+=dt/3.1;if(R.p2==='ok')R.rot2+=dt/2.9;
  const u=R.rot1%1,a=(R.rot1-dt/2.9)%1;if(Math.abs(J.x-PUMPS[0])<560){if(u>.2&&a<=.2)AU.fx('pump');if(u>.47&&a<=.47)burst(PUMPS[0])}
  if(R.p2==='ok'&&Math.abs(J.x-PUMPS[1])<560){const q=R.rot2%1,b=(R.rot2-dt/2.9)%1;if(q>.2&&b<=.2)AU.fx('pump');if(q>.47&&b<=.47)burst(PUMPS[1])}
  for(let i=R.rush.length-1;i>=0;i--){const r=R.rush[i];r.l-=dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=r.g*dt;r.a+=r.w*dt;if(r.l<0)R.rush.splice(i,1)}
  if(R.beat===2&&!R.fired){ /* it leaks back whenever you let go */
    if(R.pushing){const want=clamp(R.strength,0,R.cap);R.push=damp(R.push,want,9,dt);if(Math.abs(R.push-(R.lastC||0))>1.4){R.lastC=R.push;AU.fx('creak',R.push);cam.shake=Math.max(cam.shake,.12+R.push*.012)}}
    else R.push=damp(R.push,0,2.6,dt);
    R.chalk=clamp(R.push/15);
    if(volt(PX)>=CH-.35){R.fired=true;R.pushing=false;IN.grab=null;R.onFire&&R.onFire()}}
  if(Math.random()<dt*9)mote({x:cam.x+(Math.random()-.5)*V.w/cam.z*1.1,y:cam.y-320+Math.random()*420,vx:-6+Math.random()*12,vy:9+Math.random()*12,l:5,r:1.5+Math.random()*2.2,c:Math.random()<.6?'#b9f3dc':'#ffe6b0'});
}
function burst(x){for(let i=0;i<3;i++)R.rush.push({k:'g',i:i+1,x:x+(i-1)*30,y:96,vx:(i-1)*46,vy:-250-i*20,g:330,a:0,w:(i-1)*2,l:.8,s:.17});for(let i=0;i<2;i++)R.rush.push({k:'v',i,x:x+(i?22:-22),y:206,vx:(i?60:-60),vy:-50,g:420,a:0,w:i?2:-2,l:.6,s:.17})}
function flood(n){for(let i=0;i<n;i++)timers.push({t:i*.022,r(){const s=i%2?-1:1;R.rush.push({k:'g',i:i%8,x:PX-205+(rnd(i+V.t)-.5)*50,y:112+rnd(i)*20,vx:90+rnd(i*3)*560,vy:-150+rnd(i+5)*330-R.push*2,g:200,a:rnd(i)*3,w:s*4,l:1+rnd(i)*.5,s:.24+rnd(i+2)*.16})}})}
function leave(n){for(let i=0;i<n;i++)timers.push({t:i*.07,r(){R.rush.push({k:'v',i,x:PX-60+rnd(i)*220,y:streetY(PX)+10,vx:120+rnd(i)*80,vy:-40+rnd(i+4)*70,g:-26,a:0,w:.5,l:1.2,s:.28})}})}
