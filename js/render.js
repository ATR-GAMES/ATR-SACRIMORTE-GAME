'use strict';
// ---------- Render: G-buffer indexado -> iluminación -> bloom -> RGB555 con tramado ----------
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
float bayer(ivec2 p){ p&=3; int i=p.y*4+p.x; float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i]+.5)/16.; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.)*.28+vn(p*4.1+3.)*.15+vn(p*8.2)*.07; }
`;
const VS_FULL = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const VS_SPR = `#version 300 es
layout(location=0) in vec4 aRect; layout(location=1) in vec4 aUv; layout(location=2) in vec4 aB;
uniform vec2 uView; out vec2 vL; flat out vec4 vUv; flat out vec4 vB; flat out vec2 vS;
void main(){ vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1); vL=q*aRect.zw; vUv=aUv; vB=aB; vS=aRect.zw;
 vec2 p=(aRect.xy+vL)/uView*2.-1.; gl_Position=vec4(p.x,-p.y,0,1); }`;
const FS_SPR = HEAD + `
in vec2 vL; flat in vec4 vUv; flat in vec4 vB; flat in vec2 vS; uniform sampler2D uA,uN,uLife; uniform vec2 uLevel; uniform float uRaise; uniform int uAlive0,uAlive1;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ ivec2 l=ivec2(floor(vL)); float hh=1.-vL.y/vS.y; l.x+=int(round(vUv.w*hh*hh)); if(l.x<0||l.x>=int(vS.x)) discard;
 if(vB.w!=0.){ float h=h21(vec2(l)+.5); if(vB.w>0.?h<vB.w:h>=-vB.w) discard; } if(vUv.z>.5) l.x=int(vS.x)-1-l.x; ivec2 t=ivec2(vUv.xy)+l; vec4 a=texelFetch(uA,t,0); if(a.a<.5) discard; vec4 n=texelFetch(uN,t,0);
 int m=int(a.r*255.+.5);
 if(m>=uAlive0&&m<=uAlive1){ float lf=texture(uLife,vec2(vB.x,vB.y)/uLevel).r - max(0.,n.b*255.+n.a*65280.-90.)/380.*(1.-uRaise); if(lf<.25+.6*h21(vec2(t/2))) discard; }
 if(vUv.z>.5) n.r=1.-n.r; o0=vec4(a.rgb,1.); float z=floor(n.b*255.+.5)+floor(n.a*255.+.5)*256.+floor(vB.z+.5); o1=vec4(n.rg,mod(z,256.)/255.,floor(z/256.)/255.); }`;
const FS_GROUND = HEAD + `
uniform sampler2D uA,uN,uLife; uniform vec2 uView,uLevel,uCam; uniform float uGY,uRaise; uniform int uAlive0,uAlive1;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ vec2 w=vec2(gl_FragCoord.x,uView.y-gl_FragCoord.y)+uCam; ivec2 t=ivec2(floor(w-vec2(0.,uGY))); ivec2 sz=textureSize(uA,0); if(t.x<0||t.y<0||t.x>=sz.x||t.y>=sz.y) discard;
 vec4 a=texelFetch(uA,t,0); if(a.a<.5) discard; int m=int(a.r*255.+.5); if(m==${M.SIGIL}&&uRaise>.01&&h21(vec2(t)+.3)<uRaise*1.4){ bool cat=w.x>${LV.VW}.; a.r=float(cat?${M.CRIM}:${M.STONE})/255.; a.g=cat?2./7.:(3.+floor(h21(floor(vec2(t)/vec2(9.,5.)))*2.))/7.; a.b=0.; } // antes no había sello
 if(m>=uAlive0&&m<=uAlive1){ if(texture(uLife,w/uLevel).r<.3+.4*h21(vec2(t))){ a.r=float(${M.GRASS})/255.; a.g=3./7.; } }
 o0=vec4(a.rgb,1.); o1=vec4(texelFetch(uN,t,0).rg,0.,0.); }`;
const FS_LIGHT = HEAD + `
uniform sampler2D u0,u1,uPal,uLife,uOcc; uniform vec2 uView,uLevel,uCam; uniform float uT,uHor,uRaise,uBlink; uniform int uNL; uniform vec4 uL[20],uC[20]; uniform vec3 uPriest; uniform vec2 uSig; uniform vec3 uPond; uniform float uIn; uniform vec4 uCurse; uniform vec3 uHole;
out vec4 o;
vec3 pal(int m,float s,int w){ return texelFetch(uPal,ivec2(int(s*7.+.5),w*64+m),0).rgb; }
float occ(vec2 w){ ivec2 p=ivec2(w*.5); ivec2 z=textureSize(uOcc,0); if(p.x<0||p.y<0||p.x>=z.x||p.y>=z.y) return 0.; return texelFetch(uOcc,p,0).r*255.; }
float shadow(vec3 p,vec3 d,float L,int n,float j){ for(int i=0;i<n;i++){ float t=7.+(L-12.)*(float(i)+j)/float(n); if(t>L-5.) break; vec3 q=p+d*t; if(occ(q.xy)>q.z+1.) return 0.; } return 1.; }
// --- el cielo: el demonio ES la luna ---
vec2 eyeC(){ if(uIn>.5) return uHole.xy-uCam; return vec2(uView.x*(.64+.17*uCam.x/3900.), max(uHor-uCam.y-186.,66.)); }
vec4 sky(vec2 s){ ivec2 ip=ivec2(floor(s)); float b=bayer(ip); vec2 c=eyeC(),q=(s-c)/1.33; float r=length(q),h=clamp((uHor-uCam.y-s.y)/290.,0.,1.);
 float an=atan(q.y,q.x); vec2 sw=vec2(an*1.6+ 70./(r+40.)+uT*.02, r*.022-uT*.03);
 float cl=fbm(vec2(s.x*.011+uCam.x*.0012-uT*.015,s.y*.032)+vec2(sin(sw.x)*.6,cos(sw.x)*.5)*70./(r+40.)+sw.y*.4);
 float v=.62-h*.5+(cl-.5)*1.0+ .75*exp(-r/62.); v=floor(v*15.+b)/15.;
 vec3 col=mix(vec3(.035,.02,.075),vec3(.12,.05,.17),smoothstep(0.,.4,v)); col=mix(col,vec3(.34,.07,.17),smoothstep(.36,.75,v)); col=mix(col,vec3(.78,.2,.17),smoothstep(.72,1.15,v)); float g=smoothstep(.75,1.2,v)*.25;
 float st=h21(floor(s)*vec2(1.37,.731)+17.3); if(st>.9985&&v<.35) col+=.45*step(.3,fract(st*991.+uT*.2));
 // párpados
 float R=max(.5,45.*clamp(1.+uBlink,0.,1.)); float op=max(uBlink,0.)*(1.-smoothstep(0.,.7,uRaise)); float lid=op*31.*(1.-pow(abs(q.x)/R,2.2)); float up=-lid*1.05, dn=lid*.95;
 if(r<R+2.&&R>1.){ vec3 e; float k=0.;
  if(q.y>up&&q.y<dn&&abs(q.x)<R){ vec2 look=clamp(vec2((uPriest.x-uCam.x-c.x)*.045,7.),vec2(-15.),vec2(15.,8.)); vec2 p=q-look; float ir=length(p*vec2(1.,.96)); 
   float a2=atan(p.y,p.x); float ve=abs(fract(an*3.2+vn(vec2(an*9.,r*.14))*1.3)-.5);
   e=mix(vec3(.93,.72,.55),vec3(.72,.22,.2),smoothstep(14.,44.,r)); if(ve<.05+.0016*r&&r>20.) e=vec3(.62,.07,.11); k=.35;
   if(ir<20.){ float f=vn(vec2(a2*7.,ir*.22-uT*.3)); e=mix(vec3(1.,.72,.2),vec3(.82,.1,.06),clamp(ir/19.+f*.6-.35,0.,1.)); if(ir>17.6) e=vec3(.2,.01,.05); k=.95; }
   float pw=(3.4+1.2*sin(uT*.7)+uRaise*-2.)*(1.-pow(abs(p.y)/17.,2.)); if(abs(p.x)<pw&&abs(p.y)<17.) { e=vec3(.015,.0,.02); k=0.; }
   if(length(p-vec2(-7.,-8.))<2.6) e=vec3(1.,.95,.85);
   float sh=smoothstep(0.,8.,q.y-up); e*=.45+.55*sh; }
  else { float f=vn(vec2(q.x*.12,q.y*.5)); float ed=min(abs(q.y-up),abs(q.y-dn)); e=mix(vec3(.16,.045,.11),vec3(.34,.08,.14),f*(.6+.5*(-q.y/R))); if(abs(sin((q.y-up)*.55+q.x*q.x*.0016))<.2) e*=.6; if(ed<1.6&&abs(q.x)<R) e=vec3(.07,.01,.05); else if(ed<3.2) e*=1.7; if(r>R-1.) e=vec3(.07,.02,.07); }
  e=floor(e*14.+b)/14.; if(r<R+b) { col=e; g=k*.5; } }
 
 float dw=uRaise*1.5-length((s-c)/uView.x)*.5; if(b*.5+vn(s*.05)*.5<dw*1.6-.3){ // el mundo de antes
  float y=clamp(h*1.25,0.,1.); vec3 d=mix(vec3(1.,.80,.50),vec3(.96,.62,.46),smoothstep(0.,.28,y)); d=mix(d,vec3(.50,.58,.74),smoothstep(.22,.62,y)); d=mix(d,vec3(.22,.38,.66),smoothstep(.6,1.,y));
  float q2=length(s-c); d+=vec3(.55,.36,.12)*exp(-q2/70.); float cc=smoothstep(.52,.66,fbm(vec2(s.x*.009+uCam.x*.001-uT*.01,s.y*.03)+4.)); d=mix(d,vec3(1.,.90,.78),floor(cc*4.+b)/4.*.75); d=floor(d*16.+b)/16.; float gg=exp(-q2/50.)*.35;
  if(q2<34.+b) { d=vec3(1.,.95,.74); gg=.8; } else if(q2<38.+b) { d=vec3(1.,.82,.42); gg=.6; } return vec4(d,gg); }
 return vec4(col,g); }
void main(){ vec2 s=vec2(gl_FragCoord.x,uView.y-gl_FragCoord.y); ivec2 f=ivec2(gl_FragCoord.xy), ip=ivec2(floor(s+uCam)); float b=bayer(ip);
 vec4 a=texelFetch(u0,f,0); float refl=0.; vec2 wp=s+uCam; int m=int(a.r*255.+.5); vec3 tint=vec3(1.); float addG=0.; vec4 skyc=vec4(0.); vec2 wpos=wp; float wl=0.;
 if(m==${M.WATER}){ // reflejo en espacio de pantalla
  refl=1.; wl=texture(uLife,wp/uLevel).r; float rp=sin(wp.y*1.3+uT*2.2+sin(wp.x*.07+uT)*2.)*(.6+.8*vn(wp*.09+uT*.4)); int dx=int(round(rp*.8)); bool hit=false;
  float pd=length((wp-uPriest.xy)*vec2(1.,2.6)); dx+=int(round(sin(pd*.45-uT*7.)*2.*exp(-pd*.03)));
  for(int z=1;z<190;z++){ ivec2 q=f+ivec2(dx,2*z); if(q.y>=int(uView.y)||q.x<0||q.x>=int(uView.x)) break; vec4 nz=texelFetch(u1,q,0); float zz=nz.b*255.+nz.a*65280.; vec4 g=texelFetch(u0,q,0); int gm=int(g.r*255.+.5); if(g.a>.5&&gm!=${M.FAR1}&&gm!=${M.FAR2}&&zz>1.&&abs(zz-float(z))<1.6){ f=q; a=g; hit=true; break; } }
  if(!hit){ float hy=uHor-uCam.y; float an=abs(wp.x-uPond.x)<uPond.z*1.5?eyeC().x-(uPond.x-uCam.x):0.; vec2 r=vec2(s.x+float(dx)+an,eyeC().y-(wp.y-uPond.y)*2.5); if(an==0.) r.y=hy-(s.y-hy)*2.05; skyc=sky(r); a.a=0.; s=r; } else { s=vec2(float(f.x)+.5,uView.y-float(f.y)-.5); wp=s+uCam; m=int(a.r*255.+.5); ip=ivec2(floor(wp)); b=bayer(ip);} }
 vec3 col; float glow=0.;
 if(a.a<.5){ if(refl<.5) skyc=sky(s); col=skyc.rgb; glow=skyc.a; }
 else if(m==${M.FAR1}||m==${M.FAR2}){ float fw=step(b,uRaise*1.6-.3); col=pal(m,a.g*255./252.,int(fw)); float hz=clamp((s.y+uCam.y-uHor+70.)/70.,0.,1.); col=mix(col,mix(vec3(.30,.085,.17),vec3(.98,.78,.56),fw),floor(hz*hz*5.+b)/5.*.75); }
 else { vec4 n=texelFetch(u1,f,0); vec3 N; N.xy=n.rg*2.-1.; N.y=max(N.y,0.); N.z=sqrt(max(0.,1.-dot(N.xy,N.xy))); float z=n.b*255.+n.a*65280.; vec3 p=vec3(wp.x,wp.y+z,z);
  float lf=texture(uLife,p.xy/uLevel).r - max(0.,z-90.)/380.*(1.-uRaise); float org=vn(vec2(ip/2)*.17)*.6+h21(vec2(ip/2))*.25+b*.15; float k=step(org*.85+.1,lf); float edge=smoothstep(.13,.0,abs(lf-org*.85-.1))*step(.04,lf);
  float sh=a.g*255./252.; vec3 alb=mix(pal(m,sh,0),pal(m,sh,1),k); float em=a.b;
  // ambiente + luz roja del ojo
  vec3 li=mix(vec3(.60,.50,.80),vec3(.74,.66,.64),k)*(.72+.28*N.z);
  vec3 md=normalize(vec3(-.55,.42,.72)); float ml=max(0.,dot(N,md)); if(ml>.02) ml*=shadow(p,md,130.,16,b); li+=mix(vec3(.62,.60,.98),vec3(1.05,.80,.50),uRaise)*floor(ml*5.+b)/5.; li*=1.-uRaise*mix(.12,.40,uIn);
  for(int i=0;i<uNL;i++){ vec3 d=uL[i].xyz-p; vec3 dd=d*vec3(1.,1.25,1.); float D=length(dd),R=uL[i].w; if(D>R) continue; d=normalize(d); float at=1.-D/R; at*=at*1.1+.25; float df=clamp(dot(N,d)*.85+.25,0.,1.); float v=at*df; if(v<.02) continue;
   v*=shadow(p,d,length(uL[i].xyz-p),i==0?30:9,b);
   vec2 e=uL[i].xy-p.xy,w=uPriest.xy-p.xy; float L2=dot(e,e),t=clamp(dot(w,e)/max(L2,1.),0.,1.); float own=length(w); if(i>0&&own>9.&&t>.02&&t<.97&&length(w-e*t)*1.0<5.5&&mix(p.z,uL[i].z,t)<46.) v*=.25;
   if(i==0&&abs(w.x)<34.&&abs(w.y)<.3) v*=mix(.7,.95,uRaise); v=floor(v*9.+b*.95)/9.; li+=uC[i].rgb*v; }
  if(abs(uPriest.x-p.x)<34.&&abs(uPriest.y-p.y)<.3) li*=mix(1.15,1.2,uRaise); li=min(li,vec3(3.4)); col=alb*li;
  float pl=1.; if(m==${M.SIGIL}) em*=1.-uRaise*.8; if(m==${M.MARK}) em*=1.-k; if(m==${M.VEIN}||m==${M.SIGIL}||m==${M.MARK}){ float dS=length((p.xy-uSig)*vec2(1.,3.)); pl=.45+.9*pow(.5+.5*sin(dS*.022-uT*2.1),4.); pl*=mix(1.,.35,k*float(m==${M.VEIN})); } else if(m==${M.WINDOW}) pl=.8+.2*sin(uT*3.+floor(p.x/12.));
  vec3 ec=mix(pal(m,sh,0),pal(m,sh,1),k); col=mix(col,ec*1.15,clamp(em*pl,0.,1.)); glow=em*pl*.9; col+=vec3(1.,.72,.25)*edge*.30*(1.-refl); glow+=edge*.12; }
 if(refl>.5){ vec3 wc=mix(vec3(.05,.015,.05),vec3(.06,.22,.30),step(.35,wl)); float fl=step(.965,vn(vec2(wpos.x*.12,wpos.y*1.1)+vec2(uT*.35,0.))); col=mix(wc,col,.82)+fl*.12*mix(vec3(.9,.3,.3),vec3(.6,.95,1.),step(.35,wl)); glow*=.7; }
 // niebla rastrera
 else { float gy=wpos.y; float band=smoothstep(uHor-70.,uHor+6.,gy)*(1.-smoothstep(uHor+10.,uHor+120.,gy)*.75); float fg=fbm(vec2(wpos.x*.012+uT*.06,gy*.045-uT*.02))*1.5-.42; fg=clamp(fg,0.,1.)*band; vec2 q=(wpos-vec2(uPriest.x,uPriest.y-18.))*vec2(1.,1.2); fg*=smoothstep(30.,110.+uRaise*80.,length(q)); fg=floor(fg*6.+b)/6.; if(a.a>.5) col=mix(col,mix(vec3(.23,.12,.26),vec3(1.,.82,.6),uRaise),fg*mix(.62,.25,uRaise)*(1.-uIn*.5)); }
 if(uIn>.5){ // rayos que entran por las vidrieras y por el boquete
  float hz=wpos.y-${CAT.x0 ? 372 : 0}.; float up=clamp(1.+hz/330.,0.,1.); float bx=mod(wpos.x-hz*.5-${CAT.x0}.+20.,${CAT.bay}.); float beam=smoothstep(70.,84.,bx)*smoothstep(176.,160.,bx)*(.75+.25*sin(bx*.5))*smoothstep(1.25,.5,up)*smoothstep(-300.,-150.,hz)*(.8+.2*vn(vec2(wpos.x*.03-uT*.1,wpos.y*.03)));
  col+=mix(vec3(.32,.03,.06),vec3(.55,.42,.20),uRaise)*floor(beam*mix(.35,.75,uRaise)*6.+b)/6.*.55;
  float hb=abs(wpos.x-uHole.x-(wpos.y+133.)*.06)/(62.+max(0.,wpos.y+133.)*.10); col+=uHole.z*smoothstep(-185.,-110.,wpos.y)*mix(vec3(.75,.08,.07),vec3(.7,.62,.5),uRaise)*floor(smoothstep(1.,.55,hb)*(.75+.25*vn(vec2(wpos.x*.05,wpos.y*.02+uT*.3)))*6.+b)/6.*mix(.36,.2,uRaise); }
 if(uCurse.w>0.){ // el conjuro: una nube negra con venas rojas que se traga la nave
  vec2 q=wpos-uCurse.xy; float an=atan(q.y,q.x),d=length(q*vec2(1.,1.15)); vec2 st=q*.021+vec2(sin(d*.02-uT*1.6),cos(d*.017+uT*1.3))*.55; float n=fbm(st-uT*.25),n2=fbm(q*.05+vec2(uT*.9,-uT*.6)+n*2.);
  float k=clamp((uCurse.z-d)/70.+(n-.5)*2.4,0.,1.)*uCurse.w; k*=.55+.45*n; float ed=smoothstep(95.,0.,abs(uCurse.z-d+(n-.5)*120.)); float ve=smoothstep(.045,.0,abs(n2-.5))*k;
  vec3 cc=mix(vec3(.030,.004,.026),vec3(.30,.02,.05),smoothstep(.5,.85,n2)); cc=mix(cc,vec3(1.,.16,.12),ve*.8); col=mix(col,cc,floor(clamp(k*1.15,0.,1.)*7.+b)/7.); col+=vec3(.9,.10,.06)*ed*floor(uCurse.w*n*5.+b)/5.*mix(.42,.8,smoothstep(60.,200.,uCurse.z)); glow=mix(glow,ve*.9,k)+ed*.25*uCurse.w; }
 o=vec4(col,clamp(glow,0.,1.)); }`;
const FS_BLUR = HEAD + `uniform sampler2D uS; uniform vec2 uD; uniform int uFirst; out vec4 o;
void main(){ vec2 px=1./vec2(textureSize(uS,0)); vec2 uv=gl_FragCoord.xy/(uFirst==1?vec2(textureSize(uS,0))*.5:vec2(textureSize(uS,0))); vec3 c=vec3(0.); float W=0.;
 for(int i=-8;i<=8;i++){ float w=exp(-float(i*i)/26.); vec4 t=texture(uS,uv+uD*px*float(i)); c+=w*(uFirst==1?t.rgb*t.a:t.rgb); W+=w; } o=vec4(c/W,1.); }`;
const VS_PT = `#version 300 es
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform vec2 uView; out vec4 vC; void main(){ vC=aC; gl_Position=vec4((floor(aP.xy)+.5)/uView*vec2(2.,-2.)+vec2(-1.,1.),0,1); gl_PointSize=aP.z; }`;
const FS_PT = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; void main(){ o=vC; }`;
const FS_OUT = HEAD + `uniform sampler2D uS,uB; uniform vec2 uOut,uView,uShift; uniform float uScale,uSoft,uCrt,uFade,uT,uRaise; uniform vec2 uPr; out vec4 o;
void main(){ vec2 d=vec2(gl_FragCoord.x,uOut.y-gl_FragCoord.y); vec2 l=d/uScale+uShift; ivec2 p=ivec2(floor(l)); ivec2 f=ivec2(p.x,int(uView.y)-1-p.y); vec3 c=texelFetch(uS,f,0).rgb;
 if(uSoft>.5){ vec2 q=l-.5,b=floor(q),k=clamp((q-b-.5)*uScale+.5,0.,1.); ivec2 a=ivec2(b); int H=int(uView.y)-1; c=mix(mix(texelFetch(uS,ivec2(a.x,H-a.y),0).rgb,texelFetch(uS,ivec2(a.x+1,H-a.y),0).rgb,k.x),mix(texelFetch(uS,ivec2(a.x,H-a.y-1),0).rgb,texelFetch(uS,ivec2(a.x+1,H-a.y-1),0).rgb,k.x),k.y); } // durante el acercamiento los píxeles no bailan
 vec2 uv=(vec2(f)+.5)/uView;
 c+=texture(uB,uv).rgb*1.15; 
 vec2 q=(vec2(p)+.5)/uView-.5; float dl=length((vec2(p)-uPr)*vec2(1.,1.15))/uView.y; float vg=1.-smoothstep(.28,.95,length(q*vec2(1.05,1.15)))*.72; vg=mix(vg,1.,uRaise*.6); vg=mix(vg,1.,smoothstep(.5,.1,dl)*.7); c*=vg;
 c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.85)*.55); c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.12); c=pow(max(c,0.),vec3(.94)); c*=uFade;
 c=floor(c*31.+bayer(p))/31.; // 15 bits de color, como la consola
 if(uCrt>.5){ float y=fract(l.y); c*=.80+.34*sin(y*3.1416); int k=int(d.x)%3; c*=mix(vec3(1.),vec3(k==0?1.12:.92,k==1?1.12:.92,k==2?1.12:.92),.7); }
 o=vec4(c,1.); }`;

class Renderer {
  constructor(cv, level) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 no disponible');
    this.cv = cv; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
    this.pS = prog(VS_SPR, FS_SPR); this.pG = prog(VS_FULL, FS_GROUND); this.pL = prog(VS_FULL, FS_LIGHT); this.pB = prog(VS_FULL, FS_BLUR); this.pP = prog(VS_PT, FS_PT); this.pO = prog(VS_FULL, FS_OUT);
    // atlas
    const S = 4096, SH = 2048, A = new Uint8Array(S * SH * 4), B = new Uint8Array(S * SH * 4); let x = 0, y = 0, row = 0; this.at = {};
    for (const [n, s] of Object.entries(level.A).map(([n, s]) => [n, s.trim()]).sort((a, b) => b[1].h - a[1].h)) { if (x + s.w + 1 > S) { x = 0; y += row + 1; row = 0; } if (y + s.h > SH) console.error('atlas lleno: ' + n + ' ' + y); if (y + s.h > SH) throw new Error('atlas lleno: ' + n); s.bake(A, B, S, x, y); this.at[n] = { x, y, w: s.w, h: s.h, ax: s.ax, ay: s.ay }; x += s.w + 1; row = Math.max(row, s.h); }
    this.used = (y + row) / SH; this.tA = this.tex(S, SH, gl.RGBA8, gl.RGBA, A); this.tN = this.tex(S, SH, gl.RGBA8, gl.RGBA, B);
    const g = level.ground, gA = new Uint8Array(g.w * g.h * 4), gB = new Uint8Array(g.w * g.h * 4); g.bake(gA, gB, g.w, 0, 0); this.gA = this.tex(g.w, g.h, gl.RGBA8, gl.RGBA, gA); this.gN = this.tex(g.w, g.h, gl.RGBA8, gl.RGBA, gB);
    this.tPal = this.tex(8, 128, gl.RGBA8, gl.RGBA, paletteTexture()); this.tOcc = this.tex(LV.W >> 1, LV.H >> 1, gl.R8, gl.RED, occl);
    this.LW = LV.W >> 3; this.LH = LV.H >> 3; this.tLife = this.tex(this.LW, this.LH, gl.R8, gl.RED, null, gl.LINEAR);
    this.empty = gl.createVertexArray(); this.max = 1400; this.data = new Float32Array(this.max * 12); this.vb = gl.createBuffer(); this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
    this.pd = new Float32Array(900 * 8); this.pb = gl.createBuffer(); this.pva = gl.createVertexArray(); gl.bindVertexArray(this.pva); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    this.resize();
  }
  // Sustituye un dibujo del atlas por otro del mismo tamaño
  patch(name, s) { const a = this.at[name], gl = this.gl, n = a.w * a.h * 4; const B = (this.pb = this.pb || {})[n] = this.pb[n] || [new Uint8Array(n), new Uint8Array(n)]; B[0].fill(0); B[1].fill(0); [this.pa, this.pn] = B; s.bake(this.pa, this.pn, a.w, 0, 0); gl.activeTexture(gl.TEXTURE0); for (const [t, d] of [[this.tA, this.pa], [this.tN, this.pn]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, a.x, a.y, a.w, a.h, gl.RGBA, gl.UNSIGNED_BYTE, d); } }
  tex(w, h, int, fmt, data, filt) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, gl.UNSIGNED_BYTE, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filt || gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }
  fbo(w, h, n, filt) { const gl = this.gl, f = gl.createFramebuffer(), t = []; gl.bindFramebuffer(gl.FRAMEBUFFER, f); for (let i = 0; i < n; i++) { t.push(this.tex(w, h, gl.RGBA8, gl.RGBA, null, filt)); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t[i], 0); } gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { f, t, w, h }; }
  resize() {
    const gl = this.gl, d = window.devicePixelRatio || 1, W = Math.max(2, Math.round(this.cv.clientWidth * d)), H = Math.max(2, Math.round(this.cv.clientHeight * d));
    if (W === this.cv.width && H === this.cv.height && this.G) return; this.cv.width = W; this.cv.height = H;
    this.scale = Math.max(1, Math.round(H / 335)); while (W / this.scale > 900) this.scale++; this.vw = Math.ceil(W / this.scale) + 1; this.vh = Math.ceil(H / this.scale) + 1;
    for (const b of [this.G, this.S, this.b1, this.b2]) if (b) { gl.deleteFramebuffer(b.f); b.t.forEach(t => gl.deleteTexture(t)); }
    this.G = this.fbo(this.vw, this.vh, 2); this.S = this.fbo(this.vw, this.vh, 1, gl.LINEAR); this.b1 = this.fbo(this.vw >> 1, this.vh >> 1, 1, gl.LINEAR); this.b2 = this.fbo(this.vw >> 1, this.vh >> 1, 1, gl.LINEAR);
  }
  use(P, target, texs, unis) {
    const gl = this.gl; gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); gl.viewport(0, 0, target ? target.w : this.cv.width, target ? target.h : this.cv.height);
    let i = 0; for (const k in texs) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[k]); gl.uniform1i(P.u[k], i++); }
    for (const k in unis) { const v = unis[k], u = P.u[k]; if (u === undefined) continue; if (typeof v === 'number') gl.uniform1f(u, v); else if (v.int !== undefined) gl.uniform1i(u, v.int); else if (v.length === 2) gl.uniform2fv(u, v); else if (v.length === 3) gl.uniform3fv(u, v); else gl.uniform4fv(u, v); }
  }
  // f: {cam:[x,y], sprites, lights, life, parts, ...}
  draw(f) {
    const gl = this.gl, cx = Math.floor(f.cam[0]), cy = Math.floor(f.cam[1]), view = [this.vw, this.vh], lev = [LV.W, LV.H], cam = [cx, cy], alive = { uAlive0: { int: ALIVE_ONLY[0] }, uAlive1: { int: ALIVE_ONLY[3] } };
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tLife); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.LW, this.LH, gl.RED, gl.UNSIGNED_BYTE, f.life);
    let n = 0; const D = this.data, push = s => {
      const a = this.at[s.s]; if (!a || n >= this.max) return; const x = Math.round(s.x) - (s.flip ? a.w - 1 - a.ax : a.ax) - cx, y = Math.round(s.y) - a.ay - Math.round(s.zo || 0) - cy; if (x > view[0] || y > view[1] || x + a.w < 0 || y + a.h < 0) return;
      D.set([x, y, a.w, a.h, a.x, a.y, s.flip ? 1 : 0, s.bend || 0, s.x, s.y, s.zo || 0, s.mix || 0], n++ * 12); };
    for (const [k, p] of [[0, .12], [1, .3]]) for (let i = -1; i < 3; i++) { const o = cx * (1 - p); push({ s: 'far' + k, x: Math.floor(o / 1024) * 1024 + (o % 1024) - ((o / 1024 | 0) * 1024 - 0) + i * 1024 - Math.floor((cx * p) / 1024) * -1024 + (k ? 300 : 0), y: LV.HORIZON + 4 }); }
    const nf = n; f.sprites.forEach(push);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, n * 12));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.G.f); gl.viewport(0, 0, ...view); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const spr = (first, count) => { if (!count) return; this.use(this.pS, this.G, { uA: this.tA, uN: this.tN, uLife: this.tLife }, { uView: view, uLevel: lev, uRaise: f.raise, ...alive }); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, first * 48 + i * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count); };
    spr(0, nf); this.use(this.pG, this.G, { uA: this.gA, uN: this.gN, uLife: this.tLife }, { uView: view, uLevel: lev, uCam: cam, uGY: LV.GY, uRaise: f.raise, ...alive }); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); spr(nf, n - nf);
    const Lp = new Float32Array(80), Lc = new Float32Array(80); f.lights.forEach((l, i) => { Lp.set([l.x, l.y, l.z, l.r], i * 4); Lc.set([...l.c, 0], i * 4); });
    this.use(this.pL, this.S, { u0: this.G.t[0], u1: this.G.t[1], uPal: this.tPal, uLife: this.tLife, uOcc: this.tOcc }, { uView: view, uLevel: lev, uCam: cam, uT: f.t, uHor: LV.HORIZON, uRaise: f.raise, uBlink: f.blink, uNL: { int: f.lights.length }, uL: Lp, uC: Lc, uPriest: f.priest, uSig: [SIGIL.x, SIGIL.y], uPond: [POND.x, POND.y, POND.rx], uIn: f.indoor, uCurse: f.curse, uHole: f.hole }); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // partículas
    let k = 0; for (const p of f.parts) { if (k >= 900) break; const x = p.x - cx, y = p.y - p.z - cy; if (x < 0 || y < 0 || x > view[0] || y > view[1]) continue; this.pd.set([x, y, p.s, 0, ...p.c], k++ * 8); }
    if (k) { this.use(this.pP, this.S, {}, { uView: view }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.pva); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd.subarray(0, k * 8)); gl.drawArrays(gl.POINTS, 0, k); gl.disable(gl.BLEND); gl.bindVertexArray(this.empty); }
    this.use(this.pB, this.b1, { uS: this.S.t[0] }, { uD: [2, 0], uFirst: { int: 1 } }); gl.drawArrays(gl.TRIANGLES, 0, 3); this.use(this.pB, this.b2, { uS: this.b1.t[0] }, { uD: [0, 1], uFirst: { int: 0 } }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.use(this.pO, null, { uS: this.S.t[0], uB: this.b2.t[0] }, { uOut: [this.cv.width, this.cv.height], uView: view, uShift: f.zoom ? [clamp(f.zoom[1] - cx - this.vw / f.zoom[0] / 2, f.cam[0] - cx, f.cam[0] - cx + this.vw * (1 - 1 / f.zoom[0])), clamp(f.zoom[2] - cy - this.vh / f.zoom[0] / 2, f.cam[1] - cy, f.cam[1] - cy + this.vh * (1 - 1 / f.zoom[0]))] : [f.cam[0] - cx, f.cam[1] - cy], uScale: this.scale * (f.zoom ? f.zoom[0] : 1), uSoft: f.zoom ? 1 : 0, uCrt: f.crt ? 1 : 0, uFade: f.fade, uT: f.t, uRaise: f.raise, uPr: [f.priest[0] - cx, f.priest[1] - 20 - cy] }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
