/* Lighting engine. The scene is painted on 2D canvases, then lit here:
   living background, glow, depth blur, paint texture, grain, colour grade. */
'use strict';
const GL={ok:false};
(function(){
const VS=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const BG=`precision highp float;varying vec2 v;uniform vec2 view;uniform vec3 cam;uniform float t,mode,fire,mood;uniform vec3 ca,cb,cc;${NOISE}
vec3 nerve(vec2 w){
  float d=smoothstep(-460.,340.,w.y);
  vec3 cream=vec3(.97,.70,.55),peach=vec3(.93,.50,.45),coral=vec3(.74,.27,.40),plum=vec3(.27,.09,.34),deep=vec3(.08,.03,.18);
  vec3 c=mix(cream,peach,smoothstep(0.,.34,d));c=mix(c,coral,smoothstep(.3,.62,d));c=mix(c,plum,smoothstep(.6,.9,d));c=mix(c,deep,smoothstep(.88,1.12,d));
  vec2 q=w*.0042;float wp=fbm(q*1.3+vec2(t*.03,-t*.02));
  float f=fbm(q*2.+wp*1.6+vec2(0.,t*.04));
  c*=.62+.66*f;
  float ve=abs(fbm(q*1.15+wp*.8+7.)-.5);ve=smoothstep(.05,.0,ve);
  c=mix(c,c*vec3(.78,.36,.48),ve*.55*(1.-d*.6));
  float ve2=abs(fbm(q*3.1+wp*1.2+21.)-.5);c=mix(c,c*vec3(.84,.5,.6),smoothstep(.03,0.,ve2)*.35*(1.-d*.7));
  float pool=pow(fbm(q*.55+vec2(-t*.02,3.)),3.)*3.2;c+=vec3(1.,.72,.42)*pool*(1.-d)*.42;
  float ca1=vn(w*.012+vec2(t*.25,t*.12)),ca2=vn(w*.013-vec2(t*.2,-t*.16));
  c+=vec3(1.,.86,.7)*pow(1.-abs(ca1-ca2),14.)*.11*(1.-d*.55);
  c=mix(c,c*vec3(1.25,.98,.62)+vec3(.42,.20,.02)*(1.-d*.35),fire);
  return c;}
void main(){
  vec2 w=(v-.5)*view*vec2(1.,-1.)/cam.z+cam.xy*vec2(.55,.82);
  vec3 c;
  if(mode>.5)c=nerve(w);
  else{float y=1.-v.y;c=mix(ca,cb,smoothstep(0.,.62,y));c=mix(c,cc,smoothstep(.55,1.,y));
    float f=fbm(v*vec2(view.x/view.y,1.)*3.2+vec2(t*.01,0.));c*=.76+.5*f;}
  gl_FragColor=vec4(c,1.);}`;
const COMP=`precision mediump float;varying vec2 v;uniform sampler2D bg,sc,li;void main(){vec2 u=vec2(v.x,1.-v.y);vec3 c=texture2D(bg,v).rgb;vec4 s=texture2D(sc,u);c=c*(1.-s.a)+s.rgb;vec3 l=texture2D(li,u).rgb*.62;c=c+l*(1.15-min(c,vec3(1.))*.95);gl_FragColor=vec4(min(c,vec3(1.6)),1.);}`;
const BLUR=`precision mediump float;varying vec2 v;uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+d*1.385).rgb+texture2D(a,v-d*1.385).rgb)*.316;c+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
const FIN=`precision highp float;varying vec2 v;uniform sampler2D a,b1,b2;uniform vec2 res,focus;uniform float t,warp,ca,bloom,dof,vig,grain,paint,bars,fade,flash,ring,sat;uniform vec3 tint,fadeC;${NOISE}
void main(){
  vec2 u=v;float asp=res.x/res.y;
  if(warp>0.){u.x+=sin(u.y*9.+t*1.3)*.012*warp+sin(u.y*23.-t*.9)*.004*warp;u.y+=sin(u.x*7.-t*1.1)*.012*warp;}
  vec2 pc=v-.5;float r=length(pc*vec2(asp,1.));
  if(ring>0.){u+=normalize(pc+1e-4)*sin(r*70.-t*26.)*.0035*ring;}
  vec2 wob=(vec2(vn(v*res*.045),vn(v*res*.045+31.))-.5)*paint*1.9/res;u+=wob;
  vec2 cd=pc*ca*(.3+r);
  vec3 c=vec3(texture2D(a,u+cd).r,texture2D(a,u).g,texture2D(a,u-cd).b);
  vec3 s=texture2D(b1,u).rgb,g=texture2D(b2,u).rgb;
  float fo=length((v-focus)*vec2(asp,1.25));float k=smoothstep(.52,1.15,fo)*dof;
  c=mix(c,s,k);
  c+=(max(s-.66,0.)*.6+max(g-.56,0.)*.7)*bloom;
  c=mix(c,vec3(.72)+(1.-exp(-(c-.72)*1.9))*.28,step(.72,c));c=clamp(c,0.,1.);
  float l=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(l),c,sat),0.,1.);
  float pg=fbm(v*res*.018)*.8+vn(v*res*.22)*.2;c*=1.+(pg-.5)*.2*paint;
  float eg=vn(v*res*.008+5.);c=mix(c,c*c*(3.-2.*c),.35);c*=1.+(eg-.5)*.07*paint;
  c*=tint;
  c*=1.-vig*smoothstep(.35,1.05,r);
  c+=flash;
  c+=(h21(v*res+fract(t)*91.)-.5)*grain;
  c=mix(c,fadeC,fade);
  c*=step(bars,v.y)*step(bars,1.-v.y);
  gl_FragColor=vec4(c,1.);}`;
let g,P={},F={},T={},W,H,cv;
function sh(ty,s){const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o}
function prog(fs){const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs));g.bindAttribLocation(p,0,'p');g.linkProgram(p);const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return{p,u}}
function tex(w,h){const o=g.createTexture();g.bindTexture(g.TEXTURE_2D,o);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(w)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);return o}
function fbo(w,h){w=Math.max(2,w|0);h=Math.max(2,h|0);const t=tex(w,h),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}}
function free(o){if(o){g.deleteTexture(o.t);g.deleteFramebuffer(o.f)}}
GL.init=function(canvas){cv=canvas;try{g=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!GL.keep});if(!g)return false;
  P.bg=prog(BG);P.comp=prog(COMP);P.blur=prog(BLUR);P.fin=prog(FIN);
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  T.sc=tex();T.li=tex();GL.ok=true;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();GL.ok=false});canvas.addEventListener('webglcontextrestored',()=>{F={};GL.init(canvas);GL.size(W,H)});
  return true}catch(e){console.error(e);return false}};
GL.size=function(w,h){W=w;H=h;cv.width=w;cv.height=h;if(!GL.ok)return;for(const k in F)free(F[k]);F={bg:fbo(w*.5,h*.5),a:fbo(w,h),s:fbo(w/4,h/4),s2:fbo(w/4,h/4),m:fbo(w/10,h/10),m2:fbo(w/10,h/10)}};
function use(o,target){g.useProgram(o.p);if(target){g.bindFramebuffer(g.FRAMEBUFFER,target.f);g.viewport(0,0,target.w,target.h)}else{g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H)}}
function bind(o,n,t,i){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(o.u[n],i)}
const draw=()=>g.drawArrays(g.TRIANGLES,0,3);
function up(t,c){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)}
GL.render=function(scene,light,s){
  if(!GL.ok)return;
  let o=P.bg;use(o,F.bg);g.uniform2f(o.u.view,s.vw,s.vh);g.uniform3f(o.u.cam,s.cx,s.cy,s.cz);g.uniform1f(o.u.t,s.t);g.uniform1f(o.u.mode,s.mode);g.uniform1f(o.u.fire,s.fire||0);
  g.uniform3fv(o.u.ca,s.sky[0]);g.uniform3fv(o.u.cb,s.sky[1]);g.uniform3fv(o.u.cc,s.sky[2]);draw();
  up(T.sc,scene);up(T.li,light);
  o=P.comp;use(o,F.a);bind(o,'bg',F.bg.t,0);bind(o,'sc',T.sc,1);bind(o,'li',T.li,2);draw();
  o=P.blur;const B=(src,dst,dx,dy)=>{use(o,dst);bind(o,'a',src.t,0);g.uniform2f(o.u.d,dx/src.w,dy/src.h);draw()};
  B(F.a,F.s,2,0);B(F.s,F.s2,0,1);B(F.s2,F.s,1,0);B(F.s,F.s2,0,1.2);B(F.s2,F.s,1.2,0);
  B(F.s,F.m,1.5,0);B(F.m,F.m2,0,1);B(F.m2,F.m,1,0);B(F.m,F.m2,0,1.6);B(F.m2,F.m,1.6,0);
  o=P.fin;use(o,null);bind(o,'a',F.a.t,0);bind(o,'b1',F.s.t,1);bind(o,'b2',F.m.t,2);
  g.uniform2f(o.u.res,s.vw,s.vh);g.uniform2f(o.u.focus,s.fx,1-s.fy);g.uniform3fv(o.u.tint,s.tint);g.uniform3fv(o.u.fadeC,s.fadeC);
  for(const k of ['t','warp','ca','bloom','dof','vig','grain','paint','bars','fade','flash','ring','sat'])g.uniform1f(o.u[k],s[k]);
  draw()};
})();
