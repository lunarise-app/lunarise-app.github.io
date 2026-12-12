
/* ===== LunaRise opening (WebGL2): a short trip through space - a star explodes, a red planet with rocks rushing by,
   a black hole, a ringed giant with the sun eclipsed by a moon - then the real Moon rising over the Earth at sunrise =====
   It plays once per visit (each time the app is opened), before sign-up or the Hub. Tap anywhere to skip.
   The Earth uses the same NASA images as the space background (built into the page; sharper copies when they are cached). */
(function () {
    'use strict';
    const root = document.getElementById('lr-intro'), H = document.documentElement;
    if (!root || !H.classList.contains('lr-intro-on')) { if (root) root.remove(); return; }
    const $ = (s) => root.querySelector(s);
    const qs = location.search;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DEBUG = /[?&]introT=([\d.]+)/.exec(qs), DP = /[?&]introP=([\d.]+)/.exec(qs);
    let ended = false, started = false, raf = 0, gl = null, cv = null;

    /* ---------- the end: fade out, then the page underneath (sign-up for new learners, otherwise the Hub) ---------- */
    function finish(fast) {
        if (ended) return; ended = true;
        try { sessionStorage.setItem('lr_intro', '1'); localStorage.setItem('lr_intro_seen', '1'); } catch (e) { }
        root.classList.add('out'); if (fast) root.classList.add('fast');
        setTimeout(() => {
            cancelAnimationFrame(raf);
            try { if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { }
            root.remove(); H.classList.remove('lr-intro-on');
            try { window.dispatchEvent(new Event('lr:intro-done')); } catch (e) { }
        }, fast ? 420 : 900);
    }
    root.addEventListener('pointerdown', (e) => { if (started || e.target.closest('.li-skip')) finish(true); });
    document.addEventListener('keydown', function k(e) { if (ended) return document.removeEventListener('keydown', k); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(true); });
    const skip = $('.li-skip'); if (skip) skip.addEventListener('click', () => finish(true));
    if (!DEBUG && !DP) setTimeout(() => { if (!ended) finish(); }, 19000);   // never in the way for long, whatever happens

    /* ---------- the words ---------- */
    const word = $('.li-word');
    function showWord() { if (word) word.classList.add('in'); }

    /* ---------- without 3D (old phone, saving mode, motion turned off): a short calm version ---------- */
    function simple() {
        started = true; root.classList.add('simple', 'go');
        setTimeout(showWord, reduce ? 300 : 1800);
        setTimeout(() => finish(true), reduce ? 2500 : 5600);
    }

    /* ---------- the trip through space before the Moon (one scene drawn per frame; white flashes hide the cuts) ---------- */
    const PFS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uL;uniform int uS;uniform float uT;uniform sampler2D tMa,tJu,tRi;
out vec4 oC;
const float PI=3.14159265;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn3(p);p=p*2.02+vec3(3.1,1.7,5.3);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec4 sph(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;float q=dot(d,d);return vec4(d,sqrt(max(1.-q,0.)),q);}

/* stars: three depths, sharp points with a soft halo on the bright ones */
vec3 stars(vec2 p,float k){
  vec3 c=vec3(0);
  for(int i=0;i<3;i++){
    float fi=float(i),sc=16.+fi*19.;
    vec2 q=p*sc+fi*17.3,id=floor(q),f=fract(q)-.5;
    float r=h12(id+fi*3.1);
    if(r<.42-fi*.08){
      vec2 o=(h22(id)-.5)*.6;float d=length(f-o)*sc/uRes.y*900.;
      float b=(.25+.75*pow(h12(id*1.7),3.))*(1.-fi*.22)*k;
      float tw=.7+.3*sin(uT*(2.+r*4.)+r*40.);
      vec3 col=mix(vec3(.62,.74,1.),vec3(1.,.84,.66),h12(id+5.));
      c+=col*b*tw*(exp(-d*d*.9)+.06*b/(1.+d*d*.12));
    }
  }
  return c;
}
/* clouds of gas: two colours, bright threads and dark dust */
vec3 nebula(vec2 p,vec3 c1,vec3 c2){
  vec2 q=p*1.3;float w=fbm(q+vec2(uT*.015,0.));
  float n=fbm(q*1.5+w*2.4+vec2(0.,uT*.02)),n2=fbm(q*3.-w*1.7);
  float m=smoothstep(.32,.85,n);
  vec3 col=mix(c1,c2,smoothstep(.3,.8,n2))*m*m*1.5;
  col+=c2*pow(smoothstep(.5,.95,n*n2*1.7),2.)*1.1;
  col*=.45+.55*smoothstep(.25,.62,fbm(q*2.3+7.));
  return col;
}
/* rocks flying past the camera, three depths */
vec3 rocks(vec2 p,float l,vec3 col,vec3 L,vec3 rim,float sp){
  for(int i=0;i<3;i++){
    float fi=float(i),z=fract(fi/3.+.15+l*sp);
    float sc=mix(7.,1.,z*z),fade=smoothstep(0.,.3,z)*(1.-smoothstep(.88,1.,z));
    vec2 q=p*sc+vec2(fi*7.1,fi*3.3),id=floor(q),f=fract(q)-.5;
    float pr=h12(id+fi*11.);
    if(pr<.2){
      vec2 d=f-(h22(id+fi)-.5)*.3;
      float rr=.12+.16*h12(id*3.7),dl=length(d);
      vec2 u=d/max(dl,1e-4);
      float lr=rr*(1.+.38*(vn(u*1.7+pr*20.)-.5)+.12*(vn(u*4.+pr*9.)-.5));
      if(dl<lr*1.05){
        vec2 dn=d/lr;vec3 n=vec3(dn,sqrt(max(1.-dot(dn,dn),0.)));
        vec2 tp=rot(l*(pr-.2)*3.)*d;
        float tx=vn(tp*26./rr*.1+id*5.)*.55+vn(tp*90./rr*.1)*.3;
        n=normalize(n+vec3(tx-.42,vn(tp*40./rr*.1+3.)-.5,0.)*.9);
        float dif=max(dot(n,L),0.);
        vec3 rc=mix(vec3(.13,.1,.09),vec3(.42,.32,.26),tx)*(dif*2.+.02);
        rc+=rim*pow(1.-n.z,3.)*.35;
        float aa=smoothstep(lr,lr-1.5*sc/uRes.y,dl);
        col=mix(col,rc,aa*fade);
      }
    }
  }
  return col;
}

/* 1 - a star explodes */
vec3 nova(vec2 p,float l){
  p*=1.-.1*l;p=rot(.04*l)*p;
  float d=length(p),a=atan(p.y,p.x);vec2 u=vec2(cos(a),sin(a));
  vec3 col=stars(p,.7)+nebula(p*.7+vec2(3.,1.),vec3(.1,.02,.16),vec3(.3,.08,.35))*.4;
  float ig=smoothstep(.18,.32,l),R=.03+1.05*(1.-exp(-2.2*max(l-.2,0.)));
  float x=d/max(R,.01);
  float w=fbm(u*2.3+x*1.1+l*.25),fil=fbm(u*4.2+vec2(x*2.6-l*.8,w*2.3));
  float band=smoothstep(.25,.95,x+(w-.5)*.6)*(1.-smoothstep(.92,1.18,x+(w-.5)*.4));
  float den=band*smoothstep(.3,.78,fil+.12);
  vec3 hot=mix(vec3(1.,.32,.05),vec3(1.,.78,.38),smoothstep(.55,.95,fil));
  vec3 sh=mix(vec3(.5,.04,.06),hot,smoothstep(.6,1.05,x))*den*2.6;
  float inr=(1.-smoothstep(0.,.95,x))*fbm(p*4./max(R,.05)+l)*.9;
  col+=(sh+vec3(1.,.42,.12)*inr*.7+vec3(.35,.5,1.)*inr*inr*.6)*ig;
  col+=vec3(.6,.75,1.)*exp(-pow((x-1.13)*12.,2.))*exp(-l*1.1)*1.6*ig;
  float pre=smoothstep(0.,.24,l),fl=1.7*exp(-max(l-.24,0.)*1.6)+.35;
  col+=vec3(.78,.86,1.)*(.0035/(d*d+.00025))*fl*pre;
  col+=vec3(.45,.62,1.)*exp(-abs(p.y)*110.)*exp(-abs(p.x)*1.6)*fl*1.6*pre;
  col+=vec3(1.,.78,.55)*pow(vn(vec2(a*22.,1.+l*.6)),14.)*exp(-d*3.2)*fl*2.2*pre;
  return col;
}
/* 2 - a red planet, rocks rushing by */
vec3 mars(vec2 p,float l){
  p=p*(1.-.09*l)+vec2(.05,-.015)*l;
  vec3 col=stars(p,.9)+nebula(p*.85+vec2(-1.,2.),vec3(.22,.04,.3),vec3(.95,.25,.55))*.95;
  vec2 sp=p-(uRes.x<uRes.y?vec2(-.3,.62):vec2(-.62,.36));float sd=length(sp);
  col+=vec3(1.,.4,.25)*(.003/(sd*sd+.0003))+vec3(1.,.22,.15)*exp(-sd*5.)*.5;
  col+=vec3(1.,.45,.3)*pow(vn(vec2(atan(sp.y,sp.x)*16.,2.)),12.)*exp(-sd*3.5)*1.4;
  vec3 L=normalize(vec3(-.9,.42,.12));
  vec2 c=vec2(.24,-.14);float r=.5+.035*l;
  vec4 s=sph(p,c,r);
  if(s.w<1.){
    vec3 n=s.xyz,nr=n;nr.xz=rot(.18*l+.6)*nr.xz;
    float h2=fbm3(nr*9.+3.);
    vec3 alb=pow(textureLod(tMa,vec2(atan(nr.x,nr.z)*.15915+.5,acos(clamp(nr.y,-1.,1.))*.31831),0.).rgb,vec3(1.9))*1.5;
    alb*=.85+.3*h2;
    float bump=(h2-fbm3(nr*9.+3.+L*.04))*7.;
    float dif=max(dot(n,L),0.);
    vec3 pc=alb*(smoothstep(-.08,1.,dif)*(1.45+bump)+.012);
    pc+=vec3(1.,.42,.26)*pow(1.-n.z,2.5)*max(dot(n,L)+.25,0.)*.8;
    col=mix(col,pc,smoothstep(1.,.985,s.w));
  }
  float od=length(p-c)/r;
  col+=vec3(1.,.42,.3)*exp(-max(od-1.,0.)*22.)*step(.995,od)*max(dot(vec3((p-c)/max(length(p-c),1e-4),0.),L)+.35,0.)*.7;
  return rocks(p,l,col,L,vec3(1.,.4,.4),.33);
}
/* 3 - a black hole with its burning disk */
vec3 hole(vec2 p,float l){
  p*=1.-.14*l;p=rot(-.16+.05*l)*p;
  float rs=.15,d=length(p);
  vec2 bp=p-p/max(d,1e-3)*rs*rs*2.4/max(d,.02);
  vec3 col=stars(bp,1.)+nebula(bp*.75+vec2(5.,-2.),vec3(.2,.02,.03),vec3(.85,.18,.07))*.55;
  float sh=smoothstep(rs*.97,rs*1.03,d);
  float k=.23;vec2 q=vec2(p.x,p.y/k);float rq=length(q);
  float ri=rs*1.55,ro=rs*4.6;
  vec2 rp=rot(uT*.7*rs*3./max(rq,.01))*q;
  float tx=fbm(rp*13.)*.6+fbm(vec2(rq*34.,rq*5.)+rp*2.)*.5;
  float band=smoothstep(ri,ri*1.12,rq)*(1.-smoothstep(ro*.55,ro,rq));
  float te=1.-smoothstep(ri,ro,rq);
  vec3 dc=mix(vec3(.55,.06,.02),vec3(1.,.5,.16),te);dc=mix(dc,vec3(1.,.9,.75),pow(te,5.));
  float dop=1.+.6*(-q.x/max(rq,1e-3));
  vec3 disk=dc*band*(.25+tx*1.4)*dop*2.4;
  col=p.y<0.?col*sh+disk:(col+disk)*sh;
  vec2 q2=vec2(p.x,(p.y-rs*.06)/.82);float r2=length(q2);
  float arc=smoothstep(rs*1.03,rs*1.13,r2)*(1.-smoothstep(rs*1.22,rs*1.85,r2));
  float up=smoothstep(-.03,.08,p.y);
  vec2 rq2=rot(-uT*.9)*q2;
  col+=mix(vec3(1.,.45,.14),vec3(1.,.82,.6),.4)*arc*(up+(1.-up)*.3)*(.5+fbm(rq2*22.)*.9)*1.5*(1.+.5*(-p.x/max(r2,1e-3)));
  col+=vec3(1.,.8,.55)*exp(-pow((d-rs*1.04)*110.,2.))*1.6;
  col+=vec3(1.,.32,.08)*exp(-d*4.5)*.22*sh;
  float jy=abs(p.y);
  col+=vec3(.5,.62,1.)*exp(-abs(p.x)*70./(1.+jy*4.))*exp(-jy*1.8)*smoothstep(rs*.9,rs*1.6,jy)*.5;
  return col;
}
/* 4 - a ringed giant, the sun eclipsed by a moon (it bursts out into the last shot) */
vec3 giant(vec2 p,float l,float flare){
  p=p*(1.-.08*l)+vec2(-.03,.01)*l;
  vec3 col=stars(p,.8)+nebula(p*.8+vec2(9.,4.),vec3(.18,.08,.02),vec3(.95,.55,.15))*.5;
  bool pt=uRes.x<uRes.y;vec2 sc=pt?vec2(-.22,.5):vec2(-.5,.3);float sd=length(p-sc),sr=.075;
  vec2 mc=sc+vec2(.012-.03*l,.004);float md=length(p-mc);
  float cor=exp(-max(sd-sr,0.)*14.)*(.7+.5*fbm(vec2(atan(p.y-sc.y,p.x-sc.x)*3.,uT*.2)+sd*8.));
  col+=vec3(1.,.72,.32)*cor*1.4;
  col+=vec3(1.,.62,.25)*pow(vn(vec2(atan(p.y-sc.y,p.x-sc.x)*18.,3.)),12.)*exp(-sd*2.6)*(1.+flare*3.);
  col=mix(col,vec3(1.,.95,.85)*4.,smoothstep(sr,sr*.97,sd));
  float moon=smoothstep(sr*.99,sr*.96,md);
  col=mix(col,vec3(.004,.003,.006)+vec3(1.,.6,.3)*.02,moon);
  vec2 dr=normalize(sc-mc+vec2(1e-4));vec2 bp=mc+dr*sr*.985;
  float bead=exp(-length(p-bp)*55.)*(.6+flare*5.);
  col+=vec3(1.,.95,.88)*(bead*3.+.0015*(1.+flare*12.)/(dot(p-bp,p-bp)+.0004));
  col+=vec3(.9,.8,.6)*exp(-abs(p.y-bp.y)*140.)*exp(-abs(p.x-bp.x)*1.5)*(.3+flare*2.5);
  vec2 c=pt?vec2(.14,-.3):vec2(.34,-.2);float r=.36;
  vec3 L=normalize(vec3(sc-c,.75));
  float tl=-.3;vec2 rp=rot(tl)*(p-c);
  vec2 rq=vec2(rp.x,rp.y/.21);float rr=length(rq)/r;
  float rt=clamp((rr-1.25)/1.1,0.,1.),ring=clamp(texture(tRi,vec2(rt,.75)).r*1.25,0.,1.)*smoothstep(1.25,1.3,rr)*(1.-smoothstep(2.3,2.35,rr));
  vec3 rc=pow(texture(tRi,vec2(rt,.25)).rgb,vec3(1.6))*1.4*ring*(.25+.9*max(dot(normalize(vec3(rq.x,0.,-rq.y)),vec3(L.x,0.,-L.y))*.5+.5,0.));
  vec4 s=sph(p,c,r);
  if(rp.y>0.&&s.w>1.)col+=rc*1.3;
  if(s.w<1.){
    vec3 n=s.xyz;vec3 nt=n;nt.xy=rot(tl)*nt.xy;
    float lo=atan(nt.x,nt.z)*.15915+.5+uT*.006;
    vec3 alb=pow(textureLod(tJu,vec2(lo+.1,acos(clamp(nt.y,-1.,1.))*.31831),0.).rgb,vec3(2.))*1.35*vec3(1.08,.95,.82);
    float dif=max(dot(n,L),0.);
    vec3 pc=alb*(smoothstep(-.1,1.,dif)*1.55*pow(n.z,.25)+.01);
    pc+=vec3(1.,.6,.3)*pow(1.-n.z,3.)*max(dot(n,L)+.2,0.)*.9;
    float rsh=smoothstep(.02,.0,abs(rot(tl)*(p-c+L.xy*.08)).y-.018)*.5;
    col=mix(col,pc*(1.-rsh),smoothstep(1.,.985,s.w));
  }
  if(rp.y<=0.)col+=rc*1.3*(s.w<1.?1.:1.);
  return col;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float as=uRes.x/uRes.y;p*=as<1.?min(1.9,.95/as):1.;
  vec3 col;
  if(uS==0)col=nova(p,uL);else if(uS==1)col=mars(p,uL);else if(uS==2)col=hole(p,uL);else col=giant(p,uL,smoothstep(1.,1.45,uL));
  col=max(col,0.);
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  vec2 v=gl_FragCoord.xy/uRes;col*=.55+.45*pow(16.*v.x*v.y*(1.-v.x)*(1.-v.y),.22);
  col+=(h12(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.018;
  oC=vec4(pow(clamp(col,0.,1.),vec3(.92)),1.);
}`;

    /* ---------- the 3D film ---------- */
    const VS = `#version 300 es
in vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
    const FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uT;uniform vec3 uC;uniform mat3 uV;uniform vec2 uTan;uniform vec3 uS;uniform mat3 uE;
uniform float uCl;uniform mat3 uSky;uniform float uTex;uniform float uExp;uniform float uHQ;
uniform vec3 uM;uniform float uMR;uniform mat3 uME;uniform vec3 uML;uniform vec3 uSunP;uniform float uSunR;
uniform sampler2D tDay,tFx;
out vec4 oC;
const float PI=3.14159265,TAU=6.28318531;
const float RA=1.022,HR=.0026,HM=.0009;
const vec3 BR=vec3(17.,40.,98.);const float BM=24.;
const vec3 SUN=vec3(1.,.965,.92)*16.;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 sph(vec3 ro,vec3 rd,float r){float b=dot(ro,rd),c=dot(ro,ro)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
float airm(float mu){float z=degrees(acos(clamp(mu,0.,1.)));return 1./(mu*step(0.,mu)+.50572*pow(96.07995-z,-1.6364))*(1.+max(-mu,0.)*8.);}
vec3 sunT(vec3 p){float r=length(p),mu=dot(p,uS)/r,hz=-sqrt(max(0.,1.-1./(r*r)));float sh=smoothstep(hz-.025,hz+.012,mu);
 float h=max(r-1.,0.),am=airm(mu);return exp(-(BR*HR*exp(-h/HR)+BM*1.1*HM*exp(-h/HM))*am)*sh;}
float phR(float c){return .0596831*(1.+c*c);}
float phM(float c){const float g=.78;float g2=g*g;return .1193662*((1.-g2)*(1.+c*c))/((2.+g2)*pow(1.+g2-2.*g*c,1.5));}
vec3 scat(vec3 ro,vec3 rd,float t0,float t1,out vec3 tr){
 const int N=9;float ds=(t1-t0)/float(N);vec3 sR=vec3(0),sM=vec3(0);float oR=0.,oM=0.;
 for(int i=0;i<N;i++){vec3 p=ro+rd*(t0+ds*(float(i)+.5));float h=max(length(p)-1.,0.);float dR=exp(-h/HR)*ds,dM=exp(-h/HM)*ds;oR+=dR;oM+=dM;
  vec3 T=exp(-(BR*oR+BM*1.1*oM))*sunT(p);sR+=T*dR;sM+=T*dM;}
 tr=exp(-(BR*oR+BM*1.1*oM));float c=dot(rd,uS);return SUN*(sR*BR*phR(c)+sM*BM*phM(c));}
float fbm5(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float sst(float a,float b,float x){return smoothstep(a,b,x);}
float craters(vec3 q){vec2 p=vec2(atan(q.x,q.z),asin(clamp(q.y,-1.,1.)))*7.;vec2 i=floor(p),f=fract(p);float h=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=h22(i+o);float rad=.1+.38*r.y*r.y;float d=length(o+r-f)/rad;
  float age=h22(i+o+17.).x;h+=step(r.x,.42)*(sst(1.,.6,d)*(-.45)+sst(.6,1.,d)*sst(1.3,1.,d)*.32)*(.35+.65*age);}
 return h+.25*(vn(p*3.1)-.5);}
float hs(float n){return fract(sin(n)*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));
 return mix(mix(mix(hs(n),hs(n+1.),f.x),mix(hs(n+57.),hs(n+58.),f.x),f.y),mix(mix(hs(n+113.),hs(n+114.),f.x),mix(hs(n+170.),hs(n+171.),f.x),f.y),f.z);}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// the Earth (the background's shader, with city lights that stay soft up close)
vec3 earthI(vec3 p,vec3 rd,vec2 uv,vec2 dx,vec2 dy){
 vec3 n=normalize(p);
 vec3 a=textureGrad(tDay,uv,dx,dy).rgb;float wat=smoothstep(.015,.09,a.b-max(a.r,a.g)*.9);
 a=pow(a,vec3(2.1))*mix(1.,1.7,wat);
 float cl=clamp((textureGrad(tFx,vec2(fract(uv.x+uCl),uv.y),dx,dy).r-.4)/.55,0.,1.);
 float li=smoothstep(.16,.9,textureGrad(tFx,uv,dx*2.2,dy*2.2).g);
 float lod=log2(max(max(length(dx*vec2(1024.,512.)),length(dy*vec2(1024.,512.))),1.));float lb=smoothstep(.1,.55,textureLod(tFx,uv,lod+2.4).g);
 float fz=log2(max(max(length(dx*vec2(9000.,4500.)),length(dy*vec2(9000.,4500.))),1.));
 float sp=vn(uv*vec2(9000.,4500.));sp=mix(.35+1.3*sp*sp,.78,smoothstep(0.,1.6,fz));
 li=clamp(li*1.1-.03,0.,1.)*sp;
 cl=smoothstep(.12,.85,cl)*uTex;
 float nl=dot(n,uS);vec3 Ts=sunT(n*1.0005);
 vec3 g=a*SUN*Ts*max(nl,0.)/PI;
 vec3 hv=normalize(uS-rd);float nh=max(dot(n,hv),0.),fr=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);
 g+=SUN*Ts*wat*(1.-cl)*(pow(nh,160.)*.6+pow(nh,22.)*.022)*(.35+fr)*step(0.,nl);
 vec3 cc=vec3(.86,.88,.9)*SUN*Ts*clamp(nl*.92+.08,0.,1.)/PI;
 vec3 col=mix(g,cc,cl);
 float night=smoothstep(.1,-.12,nl);
 vec3 lt=(vec3(1.,.68,.36)*li*1.7+vec3(1.,.52,.24)*lb*.8)*night*(1.-cl*.75)*uTex;
 col+=lt+a*vec3(.004,.006,.012)*night;
 return col;}
// fewer, finer stars than the background (this view is closer to a photograph)
vec3 starsI(vec3 rd,float m){
 vec3 q=uSky*rd,a=abs(q);vec2 f;float fid;
 if(a.x>=a.y&&a.x>=a.z){f=q.yz/a.x;fid=q.x>0.?1.:2.;}else if(a.y>=a.z){f=q.xz/a.y;fid=q.y>0.?3.:4.;}else{f=q.xy/a.z;fid=q.z>0.?5.:6.;}
 float px=2.*uTan.y/uRes.y;vec3 acc=vec3(0);
 for(int L=0;L<3;L++){float fl=float(L),sc=L==0?48.:L==1?140.:400.;vec2 g=f*sc,ic=floor(g),id=ic+fid*1013.;
  float pr=h12(id*1.37+fl*11.3);float dens=L==0?.16:L==1?.1+.3*m:.015+.45*m;
  if(pr<dens){vec2 sp=ic+.25+.5*h22(id+fl*37.1);float d=length(g-sp),pc=px*sc;
   float b=pow(h12(id+19.3+fl),L==0?7.:L==1?10.:12.);float br=(L==0?1.1:L==1?.5:.34)*(.04+b*2.2);
   float sg=pc*(.32+b*.3);float core=exp(-d*d/(sg*sg))+exp(-d*d/(pc*pc*(2.+b*10.)))*b*b*.08;
   float t=h12(id+7.7);vec3 c3=t<.1?vec3(1.,.72,.52):t<.32?vec3(1.,.9,.8):t<.82?vec3(.93,.95,1.):vec3(.72,.82,1.);
   acc+=c3*br*core*smoothstep(.5,.24,d);}}
 return acc;}
// a quieter Milky Way than the background one (fewer layers: it only has to look right for five seconds)
float fbm4(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
vec3 milky(vec3 rd,out float m){
 vec3 q=uSky*rd;
 float band=exp(-pow(q.y*2.6,2.));
 vec3 w=vec3(fbm4(q*1.4+2.1),fbm4(q*1.4+7.7),0.);
 float d=fbm4(q*2.+w*1.4);
 float dust=smoothstep(.34,.8,d)*band;
 float lanes=smoothstep(.5,.76,fbm4(q*3.6+11.))*band;
 vec3 c=mix(vec3(.12,.12,.26),vec3(.9,.66,.46),clamp(dust*.9,0.,1.));
 c=mix(c,vec3(.55,.62,1.),.35*smoothstep(.6,.2,d)*band);
 m=clamp(dust*.9,0.,1.);
 return c*(dust*.9+band*.12)*(1.-.6*lanes)*.16;}
// the Moon: grey highlands, dark seas, craters; lit by the sun, the dark side faintly lit by the Earth
vec3 moon(vec3 p,vec3 rd){
 vec3 n=normalize(p-uM),q=uME*n;
 float lat=asin(clamp(q.y,-1.,1.)),lon=atan(q.x,q.z);
 float mr=fbm5(vec2(lon*1.4,lat*1.4)+2.),c2=fbm5(vec2(lon*7.,lat*7.)+9.);
 vec3 alb=mix(vec3(.66,.65,.63),vec3(.33,.33,.35),sst(.5,.68,mr))*(.82+.36*c2);
 alb=pow(alb,vec3(2.2));
 float e=.004;float h0=craters(q);vec3 tx=normalize(cross(n,vec3(0,1,0))+1e-4),ty=cross(n,tx);
 float hx=craters(uME*normalize(n+tx*e))-h0,hy=craters(uME*normalize(n+ty*e))-h0;vec3 nb=normalize(n-(tx*hx+ty*hy)*.9);
 float dif=max(dot(nb,uML),0.)*sst(-.05,.1,dot(n,uML));
 float es=max(dot(n,normalize(-uM)),0.);
 return alb*SUN*dif/PI*.95+alb*vec3(.05,.075,.12)*es*.9;}
// the sun behind the Earth: disc, glow, rays and the soft lens marks of a real camera
vec3 flare(vec2 ndc,float onE){
 float v=uSunP.z;if(v<=0.)return vec3(0);
 vec2 asp=vec2(uRes.x/uRes.y,1.);vec2 d=(ndc-uSunP.xy)*asp;float r=length(d);
 float ang=atan(d.y,d.x);
 vec3 warm=mix(vec3(1.,.42,.16),vec3(1.,.86,.66),uSunR);
 float core=exp(-r*r*2600.)*9.*(1.-onE);
 float glow=exp(-r*12.)*.85+exp(-r*3.6)*.16;
 float rays=(pow(abs(sin(ang*5.+.7)),30.)*exp(-r*7.)+pow(abs(sin(ang*8.-1.1)),46.)*exp(-r*5.)*.6)*.32;
 float streak=exp(-abs(d.y)*140.)*exp(-abs(d.x)*2.4)*.32;
 vec3 col=warm*(core+glow+rays)+vec3(.55,.72,1.)*streak*(.55+.45*uSunR);
 return col*v;}
void main(){
 vec2 ndc=gl_FragCoord.xy/uRes*2.-1.;
 vec3 rd=normalize(uV*vec3(ndc.x*uTan.x,ndc.y*uTan.y,-1.));
 vec3 C=uC;float b=dot(C,rd),cc=dot(C,C),dd=sqrt(max(cc-b*b,0.));
 float pw=2.*uTan.y/uRes.y*sqrt(max(cc-1.,.01));
 float cov=b<0.?clamp((1.-dd)/pw+.5,0.,1.):0.;
 // stars and the Milky Way, then the Moon in front of them
 float m;vec3 far=milky(rd,m)+starsI(rd,m)+vec3(.004,.006,.016);
 vec3 mc=C-uM;float mb=dot(mc,rd),md=sqrt(max(dot(mc,mc)-mb*mb,0.));
 if(mb<0.){float mpw=2.*uTan.y/uRes.y*length(mc);float mcov=clamp((uMR-md)/mpw+.5,0.,1.);
  if(mcov>0.){float tm=-mb-sqrt(max(uMR*uMR-md*md,0.));vec3 pm=C+rd*tm;if(md>uMR)pm=uM+normalize(C+rd*(-mb)-uM)*uMR;far=mix(far,moon(pm,rd),mcov);}}
 // the Earth with its air
 vec2 at=sph(C,rd,RA);vec3 sky=far,erC=vec3(0);
 float te=dd<1.?-b-sqrt(max(1.-dd*dd,0.)):-b;vec3 pe=C+rd*te;if(dd>=1.)pe=normalize(pe);
 if(at.x<at.y&&at.y>0.){vec3 tr;float t1=at.y;if(cov>.5)t1=te;vec3 ins=scat(C,rd,max(at.x,0.),t1,tr);sky=far*tr+ins;}
 if(cov>0.){vec3 qe=uE*normalize(pe);vec2 uv=vec2(atan(qe.x,qe.z)/TAU+.5,.5-asin(clamp(qe.y,-1.,1.))/PI);vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  vec3 tr;vec3 ins=scat(C,rd,max(at.x,0.),te,tr);erC=earthI(pe,rd,uv,dx,dy)*tr+ins;}
 vec3 col=mix(sky,erC,cov);
 col+=flare(ndc,cov);
 col=aces(col*uExp);col=pow(col,vec3(.4545));
 col*=vec3(1.03,.98,.94);
 float vg=length(ndc*vec2(.8,1.));col*=1.-.35*smoothstep(.6,1.55,vg);
 col+=(h12(gl_FragCoord.xy+fract(uT*7.3)*91.)-.5)/255.;
 oC=vec4(col,1.);}`;

    /* small vector helpers */
    const V = {
        n: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
        c: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        s: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        l: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
        k: (a, k) => [a[0] * k, a[1] * k, a[2] * k]
    };
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };   // column-major mat3
    const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
    const mm = (A, B) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = A[r] * B[c * 3] + A[3 + r] * B[c * 3 + 1] + A[6 + r] * B[c * 3 + 2]; return o; };
    /* a rotation that turns the world normal n0 into the Earth point at lat/lon (so Uzbekistan sits just under the horizon) */
    function earthRot(n0, latD, lonD) {
        const la = latD * Math.PI / 180, lo = lonD * Math.PI / 180;
        const q = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
        const nq = V.n([-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)]), eq = V.c(nq, q);
        const up0 = [0, 1, 0], n = V.n(n0); const north0 = V.n(V.s(up0, V.k(n, V.d(up0, n)))), east0 = V.c(north0, n);
        // R = Fq * F0^T, with frames (east, north, normal)
        const F0 = [east0, north0, n], Fq = [eq, nq, q], R = [];
        for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) R[c * 3 + r] = Fq[0][r] * F0[0][c] + Fq[1][r] * F0[1][c] + Fq[2][r] * F0[2][c];
        return R;
    }

    /* the scene (Earth radius 1 at the centre). The film flies backwards from the Moon to low orbit: at the end the Earth's
       curved edge lies low across the screen, the Moon hangs over it on the right, the sun comes up over the edge on the
       left, and the name stands in the sky. Everything is placed from the final view, so phones and tablets both get it. */
    const D2R = Math.PI / 180, MR = 0.27, T_ALL = 5.3, KS = 1;   // the Moon part is about 5 s, after the 5.75 s trip
    const C_END = [0, 0.02, 1.32];
    let SC = null;
    function makeScene(w, h) {
        const asp = w / h;
        const tan1 = asp >= 1 ? .47 : Math.min(1.1, Math.max(.47, .62 / asp));   // phones upright see more sky
        const dEnd = Math.hypot(...C_END), limb = Math.asin(1 / dEnd) / D2R - Math.atan2(C_END[1], C_END[2]) / D2R;
        const pitch = limb + Math.atan(.42 * tan1) / D2R;   // the top of the Earth's edge sits 29% up from the bottom
        const f1 = [0, Math.sin(pitch * D2R), -Math.cos(pitch * D2R)], r1 = V.n(V.c(f1, [0, 1, 0])), u1 = V.c(r1, f1);
        const ray = (x, y) => V.n([f1[0] + r1[0] * x * tan1 * asp + u1[0] * y * tan1, f1[1] + r1[1] * x * tan1 * asp + u1[1] * y * tan1, f1[2] + r1[2] * x * tan1 * asp + u1[2] * y * tan1]);
        const missEarth = (d) => { const b = V.d(C_END, d); return b >= 0 || Math.sqrt(Math.max(V.d(C_END, C_END) - b * b, 0)) >= 1; };
        const edgeY = (x) => { let lo = -1.5, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (missEarth(ray(x, m))) hi = m; else lo = m; } return hi; };
        // the Moon: right of centre, a little above the edge
        const mx = asp >= 1 ? .36 : .34, my = edgeY(mx) + (asp >= 1 ? .3 : .2), mR = asp >= 1 ? .12 : .1;
        const dM = MR / Math.sin(Math.atan(mR * tan1));
        const md = ray(mx, my), MOON = [C_END[0] + md[0] * dM, C_END[1] + md[1] * dM, C_END[2] + md[2] * dM];
        // the camera starts close to the Moon, on the line to the Earth's centre (so the Earth is right behind it)
        const mLen = Math.hypot(...MOON), sR = Math.max(1.3, mLen - 1.6), C_START = V.k(MOON, sR / mLen);
        const icon = clamp(.3 * Math.min(w, h), 132, 240), rNdc = .3125 * icon / (h / 2);
        const tan0 = Math.min(.95, Math.tan(Math.asin(MR / Math.hypot(...V.s(MOON, C_START)))) / rNdc);   // phones: a little bigger than the icon, so the Earth stays out of the first shot
        // the sun: left of centre, starting just under the edge
        const sx = asp >= 1 ? -.4 : -.42, sy = edgeY(sx);
        const sunAt = (t) => ray(sx, sy - .06 + .16 * sm(3.3, 4.7, t));
        // the part of the Earth just under the edge (Samarkand goes there)
        const hd = ray(0, edgeY(0) - .2), hb = V.d(C_END, hd), hn = V.n(V.l(C_END, [C_END[0] + hd[0], C_END[1] + hd[1], C_END[2] + hd[2]], -hb - Math.sqrt(Math.max(hb * hb - V.d(C_END, C_END) + 1, 0))));
        // the Moon turned so its poles sit at the top and bottom edge (no pinch facing the camera)
        const Y = u1, X = r1, Z = V.c(X, Y), sp = 2.2, cs = Math.cos(sp), sn = Math.sin(sp), X2 = V.s(V.k(X, cs), V.k(Z, sn)), Z2 = [X[0] * sn + Z[0] * cs, X[1] * sn + Z[1] * cs, X[2] * sn + Z[2] * cs];
        const ME = [X2[0], Y[0], Z2[0], X2[1], Y[1], Z2[1], X2[2], Y[2], Z2[2]];
        return { asp, tan0, tan1, f1, r1, u1, md, MOON, C_START, sunAt, n0: hn, ME };
    }
    function pose(t) {
        const S = SC, z = ease(sm(.55, 4.1, t)), zc = ease(sm(.3, 4.5, t));
        // an orbit-like swoop: the direction turns, the height comes down
        const a = V.n(S.C_START), b = V.n(C_END), om = Math.acos(clamp(V.d(a, b), -1, 1)), so = Math.sin(om) || 1;
        const wa = Math.sin((1 - zc) * om) / so, wb = Math.sin(zc * om) / so, R = Math.hypot(...S.C_START) + (Math.hypot(...C_END) - Math.hypot(...S.C_START)) * zc;
        const C = V.k(V.n([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]), R);
        const tanY = Math.exp(Math.log(S.tan0) + (Math.log(S.tan1) - Math.log(S.tan0)) * z) * (1 - .035 * sm(4, T_ALL, t));
        const f = V.n(V.l(V.n(V.s(S.MOON, C)), S.f1, ease(sm(.9, 4.2, t))));
        const roll = (-4 + 4 * z) * D2R;
        const r0 = V.n(V.c(f, [0, 1, 0])), u0 = V.c(r0, f), cr = Math.cos(roll), sr = Math.sin(roll);
        const r = V.n([r0[0] * cr + u0[0] * sr, r0[1] * cr + u0[1] * sr, r0[2] * cr + u0[2] * sr]);
        const u = V.n([u0[0] * cr - r0[0] * sr, u0[1] * cr - r0[1] * sr, u0[2] * cr - r0[2] * sr]);
        return { C, r, u, f, tanY, tanX: tanY * S.asp };
    }
    const sunDir = (t) => SC.sunAt(t);

    function startGL() {
        cv = document.createElement('canvas'); cv.className = 'li-cv'; cv.setAttribute('aria-hidden', 'true');
        gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: !!(DEBUG || DP), powerPreference: 'high-performance' });
        if (!gl) return false;
        const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
        const vsO = sh(gl.VERTEX_SHADER, VS);
        const mk = (src) => { const f = sh(gl.FRAGMENT_SHADER, src), p = gl.createProgram(); gl.attachShader(p, vsO); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); return { p, f }; };
        const film = mk(FS), pro = mk(PFS);
        root.insertBefore(cv, root.firstChild);
        const par = gl.getExtension('KHR_parallel_shader_compile');
        const ok = (x) => { if (gl.getProgramParameter(x.p, gl.LINK_STATUS)) return x.p; console.warn('[intro]', gl.getShaderInfoLog(x.f) || gl.getProgramInfoLog(x.p)); return null; };
        return new Promise((res) => {
            const t0 = performance.now();
            const done = () => { const f = ok(film); res(f ? { film: f, pro: ok(pro) } : false); };
            if (par) { const poll = () => { if (gl.isContextLost()) return res(false); if (gl.getProgramParameter(film.p, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(pro.p, par.COMPLETION_STATUS_KHR)) done(); else if (performance.now() - t0 > 7000) res(false); else setTimeout(poll, 40); }; poll(); }
            else setTimeout(done, 30);
        });
    }
    /* the pictures: the NASA maps the space background already carries (js/gl-tex.js) - Earth (day, and clouds/lights/water), Mars, Jupiter */
    const pics = {};
    function loadPic(src) { return new Promise((res) => { if (!src) return res(null); const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
    async function pictures() {
        let X = window.LRTEX;
        for (let i = 0; !X && i < 40; i++) { await new Promise(r => setTimeout(r, 50)); X = window.LRTEX; }
        if (!X) return false;
        const k = ['earth', 'eaux', 'mars', 'jupiter', 'ring'], im = await Promise.all(k.map(n => loadPic(X[n])));
        k.forEach((n, i) => pics[n] = im[i]);
        return !!(pics.earth && pics.eaux);
    }

    function play(prs) {
        const pr = prs.film, pp = prs.pro;
        const U = {}; ['uRes', 'uT', 'uC', 'uV', 'uTan', 'uS', 'uE', 'uCl', 'uSky', 'uTex', 'uExp', 'uHQ', 'uM', 'uMR', 'uME', 'uML', 'uSunP', 'uSunR', 'tDay', 'tFx'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
        gl.useProgram(pr);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const tex = (unit, im) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
        tex(0, pics.earth); tex(1, pics.eaux); gl.uniform1i(U.tDay, 0); gl.uniform1i(U.tFx, 1);
        SC = makeScene(innerWidth, innerHeight);
        gl.uniformMatrix3fv(U.uE, false, earthRot(SC.n0, 39.65, 66.96));   // Samarkand just under the horizon
        gl.uniformMatrix3fv(U.uSky, false, mm(rx(1.05), ry(.6)));
        gl.uniformMatrix3fv(U.uME, false, SC.ME);
        gl.uniform1f(U.uMR, MR); gl.uniform3fv(U.uM, SC.MOON); gl.uniform1f(U.uTex, 1); gl.uniform1f(U.uHQ, 0);
        // render size: sharp enough, light enough; it drops if the phone is slow
        let scale = Math.min(window.devicePixelRatio || 1, 1.6) * (innerWidth * innerHeight > 1.4e6 ? .62 : .78);
        let W = 0, Hh = 0, slow = 0, frames = 0, last = 0, t0 = 0, sumDt = 0, hic = 0, slowRun = 0, bail = 0;
        const size = () => { const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale); if (w !== W || h !== Hh) { W = w; Hh = h; cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
        const draw = (t) => {
            size(); gl.useProgram(pr); const P = pose(t), S = sunDir(t);
            gl.uniform2f(U.uRes, W, Hh); gl.uniform1f(U.uT, t); gl.uniform3fv(U.uC, P.C);
            gl.uniformMatrix3fv(U.uV, false, [...P.r, ...P.u, ...V.k(P.f, -1)]); gl.uniform2f(U.uTan, P.tanX, P.tanY);
            gl.uniform3fv(U.uS, S); gl.uniform1f(U.uCl, .002 * t);
            // the Moon is lit from the lower left, like the crescent of the app icon; more light as the sun comes up
            const s = sm(1.5, 4.2, t), L = (k) => SC.r1[k] * -.93 + SC.u1[k] * (-.16 + .1 * s) + SC.md[k] * (.38 - .3 * s); gl.uniform3fv(U.uML, V.n([L(0), L(1), L(2)]));
            gl.uniform1f(U.uExp, 1.05 + .12 * sm(2.5, 4.5, t));
            // where the sun is on the screen, and how much of it is above the Earth's edge
            const v = [V.d(S, P.r), V.d(S, P.u), V.d(S, P.f)];
            const bb = V.d(P.C, S), dd = Math.sqrt(Math.max(V.d(P.C, P.C) - bb * bb, 0));
            const vis = bb < 0 ? sm(1.0, 1.028, dd) : 1, red = bb < 0 ? sm(1.0, 1.06, dd) : 1;
            if (v[2] > .05) gl.uniform3f(U.uSunP, v[0] / v[2] / P.tanX, v[1] / v[2] / P.tanY, vis * sm(3.35, 3.95, t)); else gl.uniform3f(U.uSunP, 0, 0, 0);
            gl.uniform1f(U.uSunR, red);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        // the trip: scene starts (s); a white flash over each cut, and a full one into the Moon
        const PT = [0, 1.6, 2.95, 4.3, 5.75], P_END = pp ? PT[4] : 0, PU = {};
        if (pp) ['uRes', 'uL', 'uS', 'uT'].forEach(n => PU[n] = gl.getUniformLocation(pp, n));
        if (pp) {   // Mars, Jupiter and the ring pictures for the trip
            gl.useProgram(pp); [['mars', 2, 'tMa'], ['jupiter', 3, 'tJu'], ['ring', 4, 'tRi']].forEach(([k, u, n]) => { if (pics[k]) tex(u, pics[k]); gl.uniform1i(gl.getUniformLocation(pp, n), u); });
            gl.useProgram(pr);
        }
        const drawPro = (T) => {
            size(); gl.useProgram(pp); let k = 0; while (k < 3 && T >= PT[k + 1]) k++;
            gl.uniform2f(PU.uRes, W, Hh); gl.uniform1i(PU.uS, k); gl.uniform1f(PU.uL, T - PT[k]); gl.uniform1f(PU.uT, T);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const fl = document.createElement('div'); fl.className = 'li-fl'; root.appendChild(fl);
        let flO = -1;
        const flash = (T) => {
            let f = 0;
            if (pp) {
                for (let i = 1; i < 4; i++) f = Math.max(f, .92 * Math.exp(-Math.pow((T - PT[i]) / .11, 2)));
                if (T < P_END) f = Math.max(f, Math.pow(sm(P_END - .5, P_END, T), 1.6)); else f = Math.max(f, 1 - sm(P_END, P_END + .75, T));
            }
            f = Math.round(f * 100) / 100; if (f !== flO) { flO = f; fl.style.opacity = f; }
        };
        if (pp) root.classList.add('pro');
        root.classList.add('gl');
        if (DP && pp) { const T = +DP[1]; window.LRIntro = { draw: (x) => x < P_END ? drawPro(x) : draw((x - P_END) * KS), finish }; T < P_END ? drawPro(T) : draw((T - P_END) * KS); started = true; root.classList.add('go'); return; }
        if (DEBUG) { window.LRIntro = { draw: (t) => draw(t), finish, pics: [pics.earth.width, pics.eaux.width] }; draw(+DEBUG[1]); started = true; root.classList.add('go'); if (+DEBUG[1] > 3) showWord(); return; }
        started = true; root.classList.add('go');
        let wordShown = false;
        const frame = (now) => {
            if (ended) return;
            if (!t0) { t0 = now; last = now; }
            let dt = now - last; last = now;
            if (dt > 220 && hic < 6) { hic++; t0 += dt - 33; }   // a single busy moment pauses the film instead of jumping
            if (dt > 150) { if (++slowRun >= 8 && !bail) { bail = 1; showWord(); setTimeout(() => finish(), 1300); } } else slowRun = 0;   // a phone too slow for it: straight to the name
            const T = (now - t0) / 1000;
            flash(T);
            if (T < P_END) { drawPro(T); raf = requestAnimationFrame(frame); return; }
            const t = (T - P_END) * KS;
            if (frames < 60 && dt < 220) {
                frames++; sumDt += dt;
                if (frames % 12 === 0) { const avg = sumDt / 12; sumDt = 0; if (avg > 26 && slow < 3) { slow++; scale *= .74; } else if (avg > 75 && slow >= 3) { showWord(); setTimeout(() => finish(), 1300); return draw(t); } }
            }
            draw(t);
            if (!wordShown && t > 3.05) { wordShown = true; showWord(); }
            if (t > T_ALL) return finish(true);
            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
    }

    /* ---------- order: the icon shows at once (like the app's own splash); the film starts when the page is ready ---------- */
    async function go() {
        if (ended) return;
        const lite = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 3);   // a weak phone gets the calm version
        const force3d = /[?&]intro=3d/.test(qs);
        if (!DEBUG && !DP && !force3d && (reduce || lite || /[?&]intro=simple/.test(qs)) || !window.WebGL2RenderingContext) return simple();
        let pr = null;
        try { const [p, ok] = await Promise.all([startGL(), pictures()]); pr = ok ? p : null; } catch (e) { console.warn('[intro]', e); }
        if (ended) return;
        if (!pr) { try { if (cv) cv.remove(); } catch (e) { } return simple(); }
        play(pr);
    }
    const ready = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 500 }) : setTimeout(go, 120));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(ready, 60)); else setTimeout(ready, 60);
})();
