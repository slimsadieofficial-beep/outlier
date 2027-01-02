/* The opening film. One continuous take: clock, office, her eye, the tea, the drip, the fall. */
'use strict';
const FM={on:false,sc:'office',k:0,open:1,pup:.34,refl:1,ez:1,tz:1,mug:0,tea:1,drip:0,lash:0,sweep:0,grain:0,sip:0,t0:0};
let FS=null;
function buildFilm(){FS={};
  FS.iris=offc(300,300,c=>{c.translate(150,150);c.fillStyle=rg(c,0,0,30,146,'#3a1a0c',[.35,'#a25a22'],[.7,'#6d3515'],[1,'#1c0b07']);c.beginPath();c.arc(0,0,146,0,TAU);c.fill();for(let i=0;i<260;i++){const a=rnd(i)*TAU,r0=34+rnd(i+300)*22,r1=92+rnd(i+600)*50,w=(rnd(i+900)-.5)*.1;c.strokeStyle=rnd(i+50)>.45?`rgba(255,190,96,${.12+rnd(i+70)*.4})`:`rgba(40,14,6,${.2+rnd(i+70)*.4})`;c.lineWidth=.8+rnd(i+20)*2;c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.quadraticCurveTo(Math.cos(a+w)*(r0+r1)/2,Math.sin(a+w)*(r0+r1)/2,Math.cos(a+w*.5)*r1,Math.sin(a+w*.5)*r1);c.stroke()}c.strokeStyle='rgba(18,6,4,.85)';c.lineWidth=9;c.beginPath();c.arc(0,0,143,0,TAU);c.stroke()},2);
  FS.wood=offc(1100,1100,c=>{c.beginPath();c.arc(550,550,540,0,TAU);c.clip();c.fillStyle=lg(c,0,0,1100,300,'#6e3a22','#8d4d2b','#5b2d1c','#7b4126');c.fillRect(0,0,1100,1100);for(let i=0;i<170;i++){const y=rnd(i)*1100;c.strokeStyle=rnd(i+9)>.5?`rgba(36,13,8,${.12+rnd(i+5)*.3})`:`rgba(222,150,92,${.05+rnd(i+5)*.14})`;c.lineWidth=1+rnd(i+40)*4;c.beginPath();c.moveTo(0,y);for(let x=0;x<=1100;x+=70)c.lineTo(x,y+Math.sin(x*.006+rnd(i)*6)*12+Math.sin(x*.02+i)*2.4);c.stroke()}c.fillStyle=rg(c,550,550,420,545,'rgba(0,0,0,0)','rgba(20,6,6,.55)');c.fillRect(0,0,1100,1100)},1.3);
  FS.rug=offc(700,700,c=>{c.fillStyle='#3d1b33';c.fillRect(0,0,700,700);for(let i=0;i<5200;i++){const x=rnd(i)*700,y=rnd(i+6000)*700,a=rnd(i+300)*.9-.45;c.strokeStyle=['#5b2a48','#74375a','#331329','#8d4a63'][i%4];c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*11,y-Math.cos(a)*11);c.stroke()}},1.2);
  FS.leaf=soft(offc(520,520,c=>{c.translate(40,520);for(let i=0;i<7;i++){const a=-1.45+i*.2;taper(c,[[0,0],[Math.cos(a)*230,Math.sin(a)*230-30],[Math.cos(a+.18)*(400+i%2*60),Math.sin(a+.18)*(400+i%2*60)]],[4,44,1]);c.fillStyle=i%2?'#14282b':'#1f3a3a';c.fill()}},1),5)}
function film(){const c=C,t=V.t;screen(c);c.clearRect(0,0,V.w,V.h);
  if(FM.sc==='office')office();else if(FM.sc==='eye')eye();else if(FM.sc==='table')table();}
function office(){const c=C,t=V.t;world(c);world(L,1,.5);
  c.fillStyle=lg(c,-900,0,900,0,'#3f5250','#6f8a80','#5b7670','#2c3a44');c.fillRect(-1200,-700,2400,1040);
  for(let i=0;i<14;i++){c.fillStyle='rgba(20,34,38,.13)';c.fillRect(-1100+i*170,-700,3,1000)}
  c.fillStyle='#34434a';c.fillRect(-1200,232,2400,16);c.fillStyle=lg(c,0,248,0,520,'#5a3524','#2b1612');c.fillRect(-1200,248,2400,500);
  for(let i=0;i<16;i++){c.strokeStyle='rgba(20,8,8,.4)';c.lineWidth=2;c.beginPath();c.moveTo(-900+i*120,248);c.lineTo(-1500+i*200,560);c.stroke()}
  /* window, dusk, rain */
  c.fillStyle='#e9e2d2';c.fillRect(-262,-330,524,400);c.fillStyle=lg(c,0,-314,0,54,'#2f3f78','#6d6fae','#c58aa4','#e9a98d');c.fillRect(-246,-314,492,368);
  c.save();c.beginPath();c.rect(-246,-314,492,368);c.clip();for(let i=0;i<9;i++){const h=60+rnd(i)*130;c.fillStyle=mix('#3a3c6e','#57558c',rnd(i+3));c.fillRect(-260+i*60,54-h,54,h);for(let j=0;j<8;j++)if(rnd(i*9+j)>.55){c.fillStyle='rgba(255,214,140,.8)';c.fillRect(-252+i*60+(j%3)*15,62-h+Math.floor(j/3)*20,7,10)}}
  for(let i=0;i<70;i++){const u=(t*(.9+rnd(i)*.5)+rnd(i+9))%1,x=-250+rnd(i+30)*500;c.strokeStyle='rgba(226,232,255,.34)';c.lineWidth=1.3;c.beginPath();c.moveTo(x-u*18,-320+u*390);c.lineTo(x-u*18-3,-296+u*390);c.stroke()}
  for(let i=0;i<26;i++){const y=(-310+rnd(i)*360+t*(3+rnd(i+2)*13))%366-314+((rnd(i)*50)|0),x=-240+rnd(i+70)*480;c.fillStyle='rgba(240,244,255,.5)';c.beginPath();c.ellipse(x,y,2.1,3.6,0,0,TAU);c.fill()}c.restore();
  c.strokeStyle='#e9e2d2';c.lineWidth=12;c.beginPath();c.moveTo(0,-314);c.lineTo(0,54);c.moveTo(-246,-130);c.lineTo(246,-130);c.stroke();c.fillStyle='#f5eee0';c.fillRect(-286,64,572,18);
  glow(0,-130,420,'#8f86c8',.16);
  /* curtains */
  for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(262+i*24);taper(c,[[x,-368],[x+Math.sin(t*.5+i)*3,-110],[x+s*6,236]],[15,17,19]);c.fillStyle=lg(c,x-18,0,x+18,0,'#7f3b52','#c4687a','#6c2f48');c.fill()}
  /* clock */
  c.save();c.translate(-470,-236);c.fillStyle='rgba(10,18,22,.4)';c.beginPath();c.arc(8,10,68,0,TAU);c.fill();c.fillStyle='#b98a44';c.beginPath();c.arc(0,0,68,0,TAU);c.fill();c.fillStyle=rg(c,-14,-18,4,66,'#fffdf4','#efe3c8');c.beginPath();c.arc(0,0,58,0,TAU);c.fill();c.fillStyle='#3a2a2a';for(let i=0;i<12;i++){c.save();c.rotate(i/12*TAU);c.fillRect(-1.6,-53,3.2,i%3?7:13);c.restore()}
  const mins=49,hr=4+mins/60;const hand=(a,l,w,col)=>{c.save();c.rotate(a);c.fillStyle=col;c.beginPath();c.roundRect(-w/2,-l,w,l+9,w/2);c.fill();c.restore()};hand(hr/12*TAU,30,6,'#2b1c20');hand(mins/60*TAU,46,4,'#2b1c20');const sc=Math.floor(t);hand((sc+eout((t-sc)*7))/60*TAU,48,1.8,'#d8325f');c.fillStyle='#2b1c20';c.beginPath();c.arc(0,0,4,0,TAU);c.fill();c.restore();
  /* lamp */
  c.fillStyle='#2b1612';c.fillRect(-58,120,116,10);c.fillRect(-6,130,12,120);c.fillStyle='#c99a52';c.fillRect(-4,52,8,68);c.beginPath();c.ellipse(0,120,20,5,0,0,TAU);c.fill();path(c,[[-26,6],[26,6],[46,58],[-46,58]],true);c.fillStyle=lg(c,0,0,0,60,'#ffd993','#fff3cf');c.fill();glow(0,40,330,'#ff9f45',.42);glow(0,40,70,'#ffdf9a',.35);
  /* mug with a chip, peppermint steam */
  c.fillStyle='#efe6d6';c.beginPath();c.roundRect(28,98,20,22,4);c.fill();c.fillStyle='#8d4d2b';c.fillRect(42,97,4,4);for(let i=0;i<3;i++){const u=(t*.25+i/3)%1;glow(38+Math.sin(t+i*2)*6,94-u*52,11,'#fff',.1*(1-u))}
  seat(-236,232,1,'jade');seat(236,232,-1,'tam');
  c.fillStyle='rgba(255,186,100,.1)';c.beginPath();c.ellipse(0,262,330,26,0,0,TAU);c.fill();
  world(c,1.35);c.drawImage(FS.leaf,-900,-60,620,560)}
function seat(x,y,f,who){const c=C,t=V.t,jd=who==='jade',br=Math.sin(t*1.5+(jd?0:2))*1.3;c.save();c.translate(x,y);c.scale(f*1.12,1.12);c.lineJoin=c.lineCap='round';
  /* green wing chair */
  path(c,[[-74,-196],[-46,-214],[-26,-196],[-26,-100],[62,-92],[74,-70],[70,-16],[-70,-16],[-82,-80]],true);c.fillStyle=lg(c,-80,0,76,0,'#1d3a33','#3f7a63','#2c5a4a');c.fill();c.fillStyle='#4d8d72';c.beginPath();c.roundRect(-34,-96,104,24,11);c.fill();c.fillStyle='rgba(255,196,110,.3)';path(c,[[66,-92],[75,-72],[71,-18],[66,-18]],true);c.fill();c.fillStyle='#3a1f16';c.fillRect(-62,-16,9,18);c.fillRect(54,-16,9,18);
  const dk=jd?'#57203c':'#39436b',md=jd?'#8e3658':'#5a68a0',rim='rgba(255,200,122,.95)';
  /* legs */
  const leg=(a,b,d,w,col)=>{taper(c,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2-2],b],[w,w,w*.8]);c.fillStyle=col;c.fill();taper(c,[b,[(b[0]+d[0])/2,(b[1]+d[1])/2],d],[w*.8,w*.62,w*.44]);c.fill()};
  leg([-14,-92],[58,-98],[64,-6],15,jd?'#1e1724':'#222a44');if(jd)leg([-10,-98],[62,-112],[104,-44],14,'#2c2134');else leg([-10,-96],[54,-104],[50,-6],14,'#2d3757');
  path(c,jd?[[92,-52],[108,-50],[126,-34],[108,-36]]:[[40,-10],[62,-10],[78,2],[40,2]],true);c.fillStyle=jd?'#d8325f':'#e8e4ee';c.fill();
  /* body */
  path(c,[[-28,-92],[-32,-136],[-18,-176+br],[4,-182+br],[20,-166+br],[20,-128],[14,-90]],true);c.fillStyle=lg(c,-30,0,24,0,dk,md);c.fill();c.strokeStyle=rim;c.lineWidth=2.4;path(c,[[6,-181+br],[20,-166+br],[21,-130],[15,-94]]);c.stroke();
  /* arm */
  taper(c,jd?[[2,-166+br],[16,-128],[48,-118]]:[[0,-164+br],[12,-124],[38,-112]],[9,8.5,7]);c.fillStyle=md;c.fill();if(jd){c.fillStyle=SK.m;c.beginPath();c.ellipse(53,-117,7,5,.1,0,TAU);c.fill();c.save();c.translate(64,-120);c.rotate(-.35);c.fillStyle='#f3ead8';c.fillRect(-16,-4,38,5);c.fillStyle='#7a4a2a';c.fillRect(-18,1,42,4);c.restore()}
  /* head */
  const nod=jd?0:.18;c.save();c.translate(8,-198+br);c.rotate(nod);
  if(jd){path(c,[[-22,-8],[-16,-30],[6,-34],[16,-22],[6,-8],[-4,10],[-12,42],[-30,52],[-36,22]],true);c.fillStyle='#2a1316';c.fill()}else{path(c,[[-26,-2],[-20,-30],[6,-34],[20,-18],[14,18],[-8,26],[-24,20]],true);c.fillStyle='#333d63';c.fill()}
  path(c,[[-4,-18],[10,-23],[18,-10],[21,0],[17,5],[16,13],[6,18],[-4,10]],true);c.fillStyle=lg(c,-4,0,20,0,jd?SK.d:'#9a6a5c',jd?SK.l:'#efc3a8');c.fill();c.strokeStyle=rim;c.lineWidth=1.8;path(c,[[12,-22],[18,-10],[21,0],[17,5],[16,13]]);c.stroke();
  c.strokeStyle='#170b10';c.lineWidth=2;c.beginPath();c.moveTo(9,-4+nod*8);c.quadraticCurveTo(13,-2+nod*8,17,-5+nod*8);c.stroke();if(jd){c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(13+i*1.8,-4.4);c.quadraticCurveTo(18+i,-6,21+i*1.4,-10);c.stroke()}}else{c.strokeStyle='#5b2f2c';c.lineWidth=4;path(c,[[-2,-18],[8,-22],[14,-8],[12,4]]);c.stroke()}
  c.strokeStyle='#a83a50';c.lineWidth=2.4;c.beginPath();c.moveTo(13,9);c.lineTo(17,8.6+(FM.talk===who?Math.abs(Math.sin(t*13))*2.4:0));c.stroke();
  if(jd){path(c,[[14,-22],[0,-26],[-8,-10],[-8,10],[-18,26],[-26,8],[-22,-20],[-4,-35],[12,-32]],true);c.fillStyle=lg(c,-20,-30,10,10,'#6a352c','#321819');c.fill();c.fillStyle='#ffd34d';c.beginPath();c.arc(-3,8,2.2,0,TAU);c.fill()}
  c.restore();c.restore()}
function eye(){const c=C,t=V.t,z=FM.ez;c.setTransform(V.px,0,0,V.px,0,0);c.translate(V.w/2+cam.sx,V.h/2+cam.sy);c.scale(z,z);const op=FM.open,MM=FM.mom;
  c.fillStyle=MM?rg(c,120,-60,60,900,'#ffdcc0','#efb592','#bd7a5c','#6a3430'):rg(c,120,-60,60,900,'#f2bd95','#d99368','#a3573c','#5a2724');c.fillRect(-2600,-1800,5200,3600);
  c.fillStyle=MM?'rgba(200,80,90,.2)':'rgba(120,46,60,.32)';c.beginPath();c.ellipse(20,-120,430,150,-.04,0,TAU);c.fill();c.fillStyle='rgba(255,214,150,.26)';c.beginPath();c.ellipse(-60,-176,270,42,-.06,0,TAU);c.fill();
  for(let i=0;i<46;i++){const u=i/46,x=-420+u*840,y=-292-Math.sin(u*2.5+.3)*78+u*44;taper(c,[[x,y+16],[x+28,y-6],[x+74,y-22+u*36]],[3.6,3,.5]);c.fillStyle=MM?'rgba(122,62,34,.8)':'rgba(44,18,16,.85)';c.fill()}
  const top=u=>{const y=-Math.sin(Math.pow(u,.86)*Math.PI)*176*op;return[-390+u*780,y+ (u-.5)*-26]},bot=u=>[-390+u*780,Math.sin(Math.pow(u,1.1)*Math.PI)*104*(.35+.65*op)+(u-.5)*-26];
  const al=[];for(let i=0;i<=14;i++)al.push(top(i/14));const bl=[];for(let i=14;i>=0;i--)bl.push(bot(i/14));
  c.save();c.beginPath();al.concat(bl).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();
  c.fillStyle=rg(c,10,-10,90,400,'#fff8f0','#f3d9cf','#c98d86');c.fillRect(-420,-240,840,480);
  c.strokeStyle='rgba(206,70,70,.3)';c.lineWidth=2;for(let i=0;i<8;i++){const s=i%2?1:-1,y=-50+i*16;path(c,[[s*380,y],[s*310,y+rnd(i)*20-10],[s*240,y+rnd(i+4)*26-13]]);c.stroke()}
  const ix=14,iy=-28;c.drawImage(MM?FS.irisM:FS.iris,ix-158,iy-158,316,316);const pr=158*FM.pup;c.fillStyle='#070205';c.beginPath();c.arc(ix,iy,pr,0,TAU);c.fill();
  /* what she's looking at, curved across the eye */
  if(FM.refl>0){c.save();c.globalAlpha=FM.refl;c.beginPath();c.arc(ix,iy,150,0,TAU);c.clip();if(MM){/* a very small Jade, looking up */c.fillStyle='rgba(255,236,180,.5)';c.fillRect(ix+34,iy-110,62,80);c.strokeStyle='rgba(90,40,20,.6)';c.lineWidth=4;c.beginPath();c.moveTo(ix+65,iy-110);c.lineTo(ix+65,iy-30);c.moveTo(ix+34,iy-70);c.lineTo(ix+96,iy-70);c.stroke();kidF(c,ix-4,iy+104,1.02)}else{c.fillStyle='rgba(206,206,255,.5)';path(c,[[ix-104,iy-104],[ix-10,iy-122],[ix-6,iy-34],[ix-98,iy-22]],true);c.fill();c.strokeStyle='rgba(30,22,60,.7)';c.lineWidth=5;c.beginPath();c.moveTo(ix-56,iy-114);c.lineTo(ix-52,iy-28);c.moveTo(ix-101,iy-66);c.lineTo(ix-8,iy-76);c.stroke();c.fillStyle='rgba(20,14,40,.85)';path(c,[[ix-64,iy-22],[ix-66,iy-56],[ix-50,iy-78],[ix-34,iy-58],[ix-32,iy-24]],true);c.fill();c.fillStyle='rgba(255,210,130,.9)';c.beginPath();c.arc(ix+62,iy+46,13,0,TAU);c.fill()}c.restore()}
  c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(ix+52,iy-60,17,23,.4,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(ix-46,iy+62,9,0,TAU);c.fill();
  c.fillStyle=lg(c,0,-190*op-10,0,-40,'rgba(50,14,30,.85)','rgba(50,14,30,0)');c.fillRect(-420,-260,840,240);c.restore();
  c.strokeStyle='rgba(255,226,206,.8)';c.lineWidth=7;path(c,bl);c.stroke();c.strokeStyle='rgba(120,46,50,.8)';c.lineWidth=3;path(c,bl.map(p=>[p[0],p[1]+6]));c.stroke();
  c.strokeStyle='rgba(122,48,52,.75)';c.lineWidth=7;path(c,al.map((p,i)=>[p[0],p[1]-44-Math.sin(i/14*Math.PI)*16*op]));c.stroke();
  const lw=al.map((_,i)=>5+Math.sin(i/14*Math.PI*.8+.5)*13);taper(c,al.concat([[440,-52]]),lw.concat([1.4]));c.fillStyle='#14080e';c.fill();
  for(let i=0;i<24;i++){const u=.07+i/24*.91,p=top(u),a=-1.9+u*1.5-(1-op)*-1.9,l=(MM?.5:1)*(92+Math.sin(u*Math.PI)*64+u*62)*(1+.02*Math.sin(t*2+i)),bx=Math.cos(a)*l,by=Math.sin(a)*l;taper(c,[[p[0],p[1]-4],[p[0]+bx*.42+6,p[1]+by*.28-4*(op)],[p[0]+bx,p[1]+by]],[6.4,4.6,.7]);c.fillStyle='#120710';c.fill()}
  for(let i=0;i<20;i++){const u=.16+i/20*.78,p=bot(u),a=1.9-u*1.3;taper(c,[[p[0],p[1]+4],[p[0]+Math.cos(a)*20,p[1]+Math.sin(a)*22],[p[0]+Math.cos(a)*40+6,p[1]+Math.sin(a)*40]],[2.8,2,.5]);c.fillStyle='rgba(20,8,16,.85)';c.fill()}
  if(MM&&FM.tear>0){/* it fills, and then it goes */const T=FM.tear,a=bot(.66),g=clamp(T*2.2),r=clamp((T-.5)*2);c.globalAlpha=.55*g;c.strokeStyle='#fff';c.lineWidth=13*g;path(c,bl.slice(3,12).map(p=>[p[0],p[1]-9]));c.stroke();c.globalAlpha=1;const y=a[1]+4+r*r*560,S=g*lerp(17,25,clamp(r*3));if(r>0){c.strokeStyle='rgba(255,255,255,.34)';c.lineWidth=13;path(c,[[a[0],a[1]+6],[a[0]+7,lerp(a[1],y,.5)],[a[0],y-10]]);c.stroke()}path(c,[[a[0],y-S*1.7],[a[0]+S*.9,y],[a[0],y+S],[a[0]-S*.9,y]],true);c.fillStyle=rg(c,a[0]-4,y-4,1,S*1.6,'rgba(255,255,255,.95)','rgba(214,236,255,.75)','rgba(150,190,230,.6)');c.fill();c.fillStyle='#fff';c.beginPath();c.arc(a[0]-S*.3,y-S*.2,S*.24,0,TAU);c.fill()}
  screen(L,.5);glow(V.w*.66,V.h*.36,420,'#ffb46a',.2)}
function kidF(c,x,y,k){c.save();c.translate(x,y);c.scale(k,k);path(c,[[-30,0],[-26,-62],[-12,-74],[12,-74],[26,-62],[30,0]],true);c.fillStyle='#ffe08a';c.fill();path(c,[[-18,0],[-16,-50],[16,-50],[18,0]],true);c.fillStyle='#3f6fd0';c.fill();c.fillStyle='#2a1316';for(const s of[-1,1]){c.beginPath();c.arc(s*31,-124,18,0,TAU);c.fill()}c.beginPath();c.ellipse(0,-106,34,36,0,0,TAU);c.fill();c.fillStyle=SK.l;c.beginPath();c.ellipse(0,-98,27,28,0,0,TAU);c.fill();c.fillStyle='#fff';for(const s of[-1,1]){c.beginPath();c.ellipse(s*11,-102,7,8,0,0,TAU);c.fill()}c.fillStyle='#1a0a10';for(const s of[-1,1]){c.beginPath();c.arc(s*11,-104,4.6,0,TAU);c.fill()}c.strokeStyle='#8a4630';c.lineWidth=2.6;c.beginPath();c.moveTo(-5,-83);c.quadraticCurveTo(0,-86,5,-83);c.stroke();for(const s of[-1,1]){c.fillStyle='#ff6f8f';c.beginPath();c.arc(s*20,-130,4,0,TAU);c.fill()}c.restore()}
function table(){const c=C,t=V.t,z=FM.tz;c.setTransform(V.px,0,0,V.px,0,0);c.translate(V.w/2+cam.sx,V.h/2+cam.sy);c.scale(z,z);c.rotate(FM.rot||0);c.translate(-(FM.px||0),-(FM.py||0));L.setTransform(V.px*.5,0,0,V.px*.5,0,0);L.translate(V.w/2,V.h/2);L.scale(z,z);L.rotate(FM.rot||0);L.translate(-(FM.px||0),-(FM.py||0));
  for(let x=-2;x<2;x++)for(let y=-1;y<1;y++)c.drawImage(FS.rug,x*700,y*700,702,702);c.fillStyle='rgba(18,4,20,.5)';c.beginPath();c.arc(18,26,560,0,TAU);c.fill();c.drawImage(FS.wood,-540,-540,1080,1080);
  c.fillStyle=rg(c,-130,-240,10,700,'rgba(255,190,104,.5)','rgba(255,150,80,.1)','rgba(24,6,26,.62)');c.beginPath();c.arc(0,0,540,0,TAU);c.fill();
  const sh=(x,y,r)=>{c.fillStyle='rgba(20,5,10,.5)';c.beginPath();c.ellipse(x+13,y+17,r*1.03,r,0,0,TAU);c.fill()};
  /* candle */
  sh(-292,-148,62);c.fillStyle='#f4e7cf';c.beginPath();c.arc(-292,-148,62,0,TAU);c.fill();c.fillStyle=rg(c,-292,-148,4,54,'#fff6d2','#f6d79b','#dba864');c.beginPath();c.arc(-292,-148,53,0,TAU);c.fill();const fl=1+Math.sin(t*9)*.05+Math.sin(t*23)*.03;c.fillStyle='#fffbe6';c.beginPath();c.ellipse(-292,-150,7*fl,11*fl,0,0,TAU);c.fill();glow(-292,-150,300*fl,'#ffb04f',.75);glow(-292,-150,46,'#fff2c0',.9);
  /* jar, lid, the strip of tape */
  sh(262,-196,74);c.fillStyle='rgba(206,226,220,.5)';c.beginPath();c.arc(262,-196,74,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=5;c.stroke();c.fillStyle=rg(c,250,-206,6,62,'#6a4322','#2a160e');c.beginPath();c.arc(262,-196,60,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;c.beginPath();c.arc(262,-196,67,-2.4,-1.2);c.stroke();
  c.save();c.translate(330,14);c.rotate(-.1);sh(0,0,72);c.fillStyle='#b9a36a';c.beginPath();c.arc(0,0,72,0,TAU);c.fill();c.fillStyle=rg(c,-16,-18,4,66,'#f2e2ab','#c0a45e');c.beginPath();c.arc(0,0,64,0,TAU);c.fill();c.rotate(.05);c.fillStyle='#f2e6c8';path(c,[[-118,-27],[118,-30],[121,27],[-116,30]],true);c.fillRect(-116,-28,234,56);c.fillStyle='#3a2420';c.font='italic 600 23px Cormorant Garamond,serif';c.textAlign='center';c.fillText('for when you\u2019re ready to',0,-4);c.fillText('do the shadow work, doc',0,19);c.restore();
  /* keys, lash case, phone face down */
  c.save();c.translate(-238,176);c.rotate(.5);sh(0,0,20);c.strokeStyle='#d9b45c';c.lineWidth=6;c.beginPath();c.arc(0,0,24,0,TAU);c.stroke();for(let i=0;i<3;i++){c.save();c.rotate(.5+i*.55);c.fillStyle=['#cfd4da','#d9b45c','#b87d4a'][i];c.beginPath();c.arc(40,0,13,0,TAU);c.fill();c.fillRect(44,-4,50,8);c.fillRect(78,2,6,9);c.fillRect(88,2,5,7);c.restore()}c.restore();
  c.save();c.translate(88,258);c.rotate(-.24);c.fillStyle='rgba(20,5,10,.5)';c.fillRect(-46,-76,116,172);c.fillStyle='#1b1626';c.beginPath();c.roundRect(-58,-90,116,176,17);c.fill();c.fillStyle='#2b2340';c.beginPath();c.roundRect(-51,-83,102,162,12);c.fill();c.fillStyle='#0d0a14';c.beginPath();c.roundRect(-44,-76,34,40,9);c.fill();c.restore();
  c.save();c.translate(-64,300);c.rotate(.2);c.fillStyle='rgba(20,5,10,.5)';c.fillRect(-52,-20,118,52);c.fillStyle='rgba(255,182,206,.92)';c.beginPath();c.roundRect(-62,-28,124,54,10);c.fill();for(const s of[-1,1])for(let i=0;i<9;i++){const a=Math.PI+.3+i*.28,x=s*29;taper(c,[[x+Math.cos(a)*18,Math.sin(a)*7+8],[x+Math.cos(a)*27,Math.sin(a)*19+6]],[1.8,.4]);c.fillStyle='#1a0a14';c.fill()}c.restore();
  /* the mug */
  const my=FM.sip*760;c.save();c.translate(0,my);sh(0,0,152);c.fillStyle='#f0e4d2';c.beginPath();c.roundRect(118,-30,96,60,28);c.fill();c.fillStyle='#8d4d2b';c.beginPath();c.roundRect(146,-13,46,26,13);c.fill();c.fillStyle=rg(c,-40,-50,40,154,'#fffaf0','#ecdcc4','#c3a787');c.beginPath();c.arc(0,0,152,0,TAU);c.fill();c.fillStyle='#8a6a4c';path(c,[[-104,-112],[-92,-121],[-84,-108],[-97,-100]],true);c.fill();
  c.fillStyle='#d5bd9c';c.beginPath();c.arc(0,0,132,0,TAU);c.fill();const tr=lerp(70,129,FM.tea);c.fillStyle=rg(c,-20,-20,8,tr,'#31190e','#1c0c08','#070205');c.beginPath();c.arc(0,0,tr,0,TAU);c.fill();c.globalAlpha=.85*FM.tea*(FM.tr==null?1:FM.tr);c.fillStyle='rgba(255,190,110,.55)';path(c,[[-70,-74],[-28,-92],[-18,-62],[-58,-46]],true);c.fill();c.strokeStyle='rgba(255,214,160,.35)';c.lineWidth=3;for(let i=0;i<2;i++){const u=(t*.3+i*.5)%1;c.globalAlpha=(1-u)*.5*FM.tea;c.beginPath();c.arc(8,6,20+u*104,0,TAU);c.stroke()}c.globalAlpha=1;
  if(FM.hands>0){const hk=(1-FM.hands)*420;for(const s of[-1,1]){c.save();c.scale(s,1);c.translate(hk*.4,hk);taper(c,[[250,560],[222,330],[176,150]],[92,74,46]);c.fillStyle=lg(c,120,400,330,400,'#2a2c7c','#5457c4','#1b1c58');c.fill();c.strokeStyle='#f0c35a';c.lineWidth=7;c.beginPath();c.moveTo(128,176);c.quadraticCurveTo(178,128,226,128);c.stroke();path(c,[[140,150],[196,122],[206,40],[176,-28],[146,-20],[136,60]],true);c.fillStyle=lg(c,130,0,214,0,SK.l,SK.m,SK.d);c.fill();for(let i=0;i<4;i++){taper(c,[[182-i*3,-16+i*30],[146,-36+i*29],[108,-40+i*27]],[15,14,10.5]);c.fillStyle=i%2?SK.l:'#e5ab82';c.fill();c.fillStyle='#ff6f8f';c.beginPath();c.ellipse(104,-40+i*27,10,8,0,0,TAU);c.fill()}c.restore()}}
  c.restore();
  if(FM.tea>.2)for(let i=0;i<4;i++){const u=(t*.16+i/4)%1;glow(Math.sin(t*.7+i*2)*44,my-u*120,60+u*40,'#ffe6c8',.09*(1-u))}
  /* the light starts to drip */
  if(FM.drip>0){screen(c);screen(L,.5);const D=FM.drip,w=V.w,h=V.h;c.beginPath();c.moveTo(-20,-20);const n=15;const P=[];for(let i=0;i<=n;i++){const q=rnd(i+2),y=-60+(D*(.3+q*1.1))*h*1.5+Math.sin(t*1.1+i)*9;P.push([i/n*w,i%2?y:y*.42-10])}c.lineTo(-20,P[0][1]);P.forEach((p,i)=>{if(!i)return;const a=P[i-1];c.bezierCurveTo((a[0]+p[0])/2,a[1],(a[0]+p[0])/2,p[1],p[0],p[1])});c.lineTo(w+20,-20);c.closePath();c.fillStyle=lg(c,0,0,0,Math.max(200,h*D*1.5),'#ffdf98','#ffab40','#f5761f','#ffc062');c.globalAlpha=.95;c.fill();c.globalAlpha=1;c.strokeStyle='rgba(255,252,226,.95)';c.lineWidth=5;c.stroke();P.forEach((p,i)=>{if(i%2)glow(p[0],p[1]-18,70+D*80,'#ffd06a',.5)})}
  /* her own lashes swing past like palm trees */
  if(FM.sweep>0&&FM.sweep<1){screen(c);const s=FM.sweep;for(let i=0;i<9;i++){const x=lerp(V.w*1.7,-V.w*1.2,s)+i*170,b=V.h+90;taper(c,[[x,b],[x-60,V.h*.5],[x+70-i*6,V.h*.12],[x+250-i*9,-60]],[46,37,22,3]);c.fillStyle='#10060f';c.fill();c.strokeStyle='rgba(255,196,110,.5)';c.lineWidth=4;path(c,[[x-42,b],[x-94,V.h*.5],[x+48-i*6,V.h*.1]]);c.stroke()}}}
async function playFilm(){todo('');$('title').classList.remove('on');FM.on=true;FM.sc='office';IN.on=false;const A=FM.tok={};const ok=()=>FM.tok===A;AU.mood('office');
  Object.assign(look,{mode:0,sky:[[.2,.25,.26],[.2,.25,.26],[.1,.1,.1]],warp:0,dof:.9,vig:.75,ca:.004,bloom:1,sat:1.05,tint:[1,1,1],fade:1,fadeC:[0,0,0],ring:0,bars:.105,flash:0});
  camCut(-470,-236,3.2);AU.fx('rain');tween(2.4,k=>look.fade=1-k);await wait(2.4);if(!ok())return;
  camTo(0,-26,1.06,.95);await wait(3.2);if(!ok())return;
  camTo(70,-50,1.3,.5);FM.talk='tam';await say('tam','I don\u2019t remember how I got home.');if(!ok())return;await say('tam','I just remember somebody being nice to me.');FM.talk=0;if(!ok())return;
  AU.fx('ring');camTo(-208,-10,5.4,1.15);tween(1.7,k=>{look.ring=k;look.vig=.75+k*.4});await wait(1.75);if(!ok())return;
  /* into her eye */
  FM.sc='eye';FM.ez=.62;FM.open=1;FM.pup=.3;FM.refl=1;look.dof=.7;look.ring=.55;FM.mom=0;tween(7,k=>FM.ez=lerp(.62,.98,k),k=>k);tween(.16,k=>FM.open=1-k).then(()=>tween(.3,k=>FM.open=k));
  await say('jade','My ears start ringing. I know exactly what you\u2019re supposed to say there.');if(!ok())return;tween(.9,k=>look.ring=.55*(1-k));
  await say('jade','What comes out is, \u201cI think that\u2019s a good place for us to stop.\u201d');if(!ok())return;
  await say('jade','It isn\u2019t. There are eleven minutes left.');if(!ok())return;
  tween(.8,k=>FM.refl=1-k);AU.fx('boom');const z0=FM.ez;tween(2.3,k=>{FM.pup=lerp(.3,.62,k);FM.ez=lerp(z0,11,k*k);look.vig=1.15-k*.5});await wait(2.25);if(!ok())return;
  /* her pupil is a cup of tea */
  FM.sc='table';FM.px=FM.py=0;FM.tz=9;FM.tea=1;FM.tr=0;FM.sip=0;FM.hands=0;FM.drip=0;FM.rot=-.5;look.dof=.55;look.vig=.65;AU.mood('home');tween(1.6,k=>FM.tr=k);
  tween(4.6,k=>{FM.tz=lerp(9,1.02,1-Math.pow(1-k,2.4));FM.rot=-.5*(1-k)+.02},k=>ease(k));await wait(3.6);if(!ok())return;
  await say('jade','There\u2019s a hole in me somewhere around nineteen. I\u2019ve walked around the edge of it for eleven years.');if(!ok())return;
  await say('jade','And that girl said that sentence, and I thought, \u201cOh. That\u2019s mine.\u201d');if(!ok())return;
  await say('jade','So I go home. I don\u2019t text anybody to say what I\u2019m about to do.');if(!ok())return;
  await say('jade','It\u2019s mushroom tea. Dez made it. It\u2019s illegal, and there\u2019s a board that could take my license for it.');if(!ok())return;
  await tween(.9,k=>FM.hands=k);await tween(1.1,k=>FM.sip=k);FM.tea=.12;await wait(.8);await tween(1,k=>FM.sip=1-k);tween(.8,k=>FM.hands=1-k);if(!ok())return;
  await say('jade','It tastes like somebody boiled a basement.');if(!ok())return;
  await say('jade','For a long time it\u2019s only a lamp.');if(!ok())return;
  AU.mood('fall');for(let i=0;i<6;i++)setTimeout(()=>AU.fx('drip'),i*420);tween(7,k=>{look.warp=k*1.5;look.sat=1.05+k*.35;look.ca=.004+k*.02});
  say('jade','Then the light starts to drip.',{wait:false});await tween(3.4,k=>FM.drip=k*.5);if(!ok())return;
  say('jade','I\u2019m not falling. I\u2019m getting small.',{wait:false,hold:2.6});tween(2.1,k=>FM.sweep=k,k=>k);AU.fx('wind');
  tween(3,k=>{FM.tz=lerp(1.02,7,k*k);FM.px=lerp(0,-150,k);FM.py=lerp(0,60,k);FM.drip=.5+k*.62});await wait(2.95);if(!ok())return;
  look.flash=.3;FM.on=false;FM.sweep=0;await enterRoom(true)}
