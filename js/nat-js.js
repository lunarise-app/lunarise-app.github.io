
/* ===== LunaRise "Nature" background: an alpine lake on a clear day, firs swaying in the wind (WebGL2) =====
   The mountains, forest and lake are drawn once, a few rows per frame so the page stays smooth, and the result is
   kept (in memory and on this device) so later switches and visits show it at once. Every frame only adds the
   moving parts: clouds, mist, ripples on the water and the big firs in front. */
(function () {
    'use strict';
    const BAKE = String.raw`#version 300 es
precision highp float;
uniform vec2 uRes;
out vec4 oC;

/* ---------- noise ---------- */
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// value noise with analytic derivatives (x: value, yz: d/dx d/dy)
vec3 noised(vec2 x){vec2 i=floor(x),f=fract(x);vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 float a=h12(i),b=h12(i+vec2(1,0)),c=h12(i+vec2(0,1)),d=h12(i+vec2(1,1));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<8;i++){if(i>=o)break;s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
const mat2 M2=mat2(.8,-.6,.6,.8);

/* ---------- the land ---------- */
// eroded mountains (derivative-damped fbm)
float mountains(vec2 p,int oct){
 vec2 q=p*.0068+vec2(4.3,1.9);float a=0.,b=1.;vec2 d=vec2(0.);
 for(int i=0;i<10;i++){if(i>=oct)break;vec3 n=noised(q);d+=n.yz;a+=b*n.x/(1.+dot(d,d));b*=.5;q=M2*q*2.;}
 return a;
}
float ground(vec2 xz,int oct){
 float z=xz.y,x=xz.x;
 // the lake: an uneven oval in front of us
 vec2 q=vec2(x/(34.+10.*vn(vec2(z*.012,3.))+z*.16),(z-122.)/(128.+14.*vn(vec2(x*.015,7.))));
 float lr=length(q)+.22*(fbm(xz*.022,3)-.5);
 float shore=smoothstep(.86,1.18,lr);
 float hills=(7.+26.*fbm(xz*.012+2.,4))*shore*smoothstep(.9,1.9,lr+.25);
 float m=mountains(xz,oct);
 float env=.82+.4*vn(vec2(x*.004+1.3,.3));float mm=pow(m,1.6);mm=mm-max(mm-.55,0.)*.7;
 float m2=mountains(xz*1.6+vec2(173.,-40.),oct);
 float big=(72.*mm+22.*pow(m2,2.))*smoothstep(240.,370.,z)*env;
 // a low pass on the left where the sun has just set
 big*=1.-.45*exp(-pow((x+170.)/140.,2.));
 float h=-4.+4.6*shore+hills+big;
 // the bank we stand on
 h=max(h,mix(-4.,.4+.6*vn(xz*.3),smoothstep(6.,1.,z)));
 return h;
}
// conifers as cones standing on the slopes (they read as firs from a distance)
float forestMask(vec2 xz,float g){
 return smoothstep(.15,.9,g)*(1.-smoothstep(16.,26.,g))*smoothstep(.18,.38,fbm(xz*.03+7.,3));
}
float trees(vec2 xz,float g,out float id){
 id=0.;float fm=forestMask(xz,g);if(fm<.01)return 0.;
 const float CS=1.55;
 vec2 c=floor(xz/CS);float hb=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){
  vec2 cc=c+vec2(i,j)-vec2(.5,.5)+step(vec2(.5),fract(xz/CS));
  vec2 rnd=h22(cc);vec2 cp=(cc+.2+.6*rnd)*CS;
  float r=length(xz-cp),ht=(2.1+1.9*rnd.y)*fm,rad=.72+.18*rnd.x;
  float hh=ht*max(0.,1.-r/rad);hh*=.84+.16*sin(r*30.+rnd.x*9.);
  if(hh>hb){hb=hh;id=h12(cc);}
 }
 return hb;
}
float gT=0.;
float H(vec2 xz,int oct,out float tid){float g=ground(xz,oct);tid=0.;if(g<.1)return g;
 float lod=smoothstep(380.,180.,gT);float t=lod>0.?trees(xz,g,tid)*lod:0.;
 float fm=forestMask(xz,g);return g+max(t,fm*1.05*(1.-lod)+fm*.35);}
float Hs(vec2 xz,int oct){float d;return H(xz,oct,d);}

/* ---------- sky ---------- */
vec3 SUND;
vec3 skyC(vec3 rd){
 float y=max(rd.y,0.),s=max(dot(rd,SUND),0.);
 vec3 zen=vec3(.06,.15,.34),mid=vec3(.28,.46,.72),hor=vec3(.74,.78,.82);
 vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,zen,smoothstep(.1,.72,y));
 float w=smoothstep(.3,-.9,rd.x)*(1.-smoothstep(0.,.3,y));c=mix(c,vec3(1.,.80,.56),w*.45);   // warm band low on the left, where the sun is
 c+=vec3(1.,.62,.32)*.35*pow(s,12.);
 return c;
}
vec3 fogC(vec3 rd){float s=max(dot(rd,SUND),0.);return mix(vec3(.62,.68,.78),vec3(1.,.82,.62),smoothstep(.3,-.9,rd.x)*.35+pow(s,4.)*.5);}

/* ---------- march ---------- */
float gT0=0.;
float march(vec3 ro,vec3 rd,float tmax,out float tid){
 float t=.5,lt=.5,ldh=1.;tid=0.;
 for(int i=0;i<360;i++){
  vec3 p=ro+rd*t;gT=t+gT0;float h=H(p.xz,6,tid);float dh=p.y-h;
  if(dh<.0015*t){
   // refine between the last two samples
   float a=lt,b=t;for(int k=0;k<6;k++){float m=.5*(a+b);vec3 q=ro+rd*m;if(q.y-H(q.xz,6,tid)<0.)b=m;else a=m;}
   return b;}
  lt=t;ldh=dh;
  t+=max(.015+.0012*t,dh*(p.y<40.?.28:.4));
  if(t>tmax)break;
 }
 return -1.;
}
vec3 normalAt(vec3 p,float t,int o){float e=.0016*t+.01;gT=t;
 return normalize(vec3(Hs(p.xz-vec2(e,0),o)-Hs(p.xz+vec2(e,0),o),2.*e,Hs(p.xz-vec2(0,e),o)-Hs(p.xz+vec2(0,e),o)));}
float shadow(vec3 p){float r=1.,t=.8;for(int i=0;i<48;i++){vec3 q=p+SUND*t;float h=q.y-Hs(q.xz,6);r=min(r,8.*h/t);if(r<.02)break;t+=clamp(h*.6,.4,8.);}return smoothstep(0.,1.,clamp(r,0.,1.));}

vec3 shade(vec3 ro,vec3 rd,float t,float tid){
 vec3 p=ro+rd*t;float td=t+gT0;int no=int(clamp(10.-log2(td/45.),5.,9.));vec3 n=normalAt(p,td,no);vec3 nl=normalAt(p,td*2.5,4);
 float g=ground(p.xz,6);float fmk=forestMask(p.xz,max(g,0.));float onTree=smoothstep(.1,.35,fmk);
 float sl=mix(n.y,nl.y,.35);
 gT=t+gT0;float sh=shadow(p+n*(.25+.002*t));
 float dif=max(dot(n,SUND),0.)*sh;
 float sky=.5+.5*n.y;
 // materials
 float strata=fbm(vec2(p.y*.25,p.x*.03+p.z*.03),2);
 vec3 rock=mix(vec3(.12,.13,.15),vec3(.30,.28,.28),fbm(p.xz*.07,3)*.6+strata*.5);
 float snowLine=30.+12.*fbm(p.xz*.02,3);
 float snow=smoothstep(snowLine-5.,snowLine+5.,p.y)*smoothstep(.55,.82,sl+.28*(fbm(p.xz*.09,3)-.5));
 vec3 grass=mix(vec3(.11,.17,.05),vec3(.21,.26,.09),fbm(p.xz*.06,3));
 vec3 mat=mix(rock,grass,smoothstep(.72,.9,sl)*(1.-smoothstep(18.,40.,p.y)));
 mat=mix(mat,vec3(.92,.94,.98),snow);
 float fdet=td<120.?fbm(p.xz*2.,2):fbm(p.xz*.25,2);float th=clamp((p.y-g)/2.6,0.,1.);fdet*=.45+.75*th*th;
 mat=mix(mat,mix(vec3(.03,.095,.045),vec3(.07,.17,.07),tid)*(.7+.6*fdet),onTree);
 vec3 sunc=vec3(1.,.80,.58)*2.7;
 vec3 col=mat*(dif*sunc+sky*vec3(.30,.43,.66)*.62+vec3(.30,.22,.14)*.12*max(-n.x,0.));
 col+=snow*dif*vec3(1.,.66,.34)*.26;   // golden light on the snow
 // fog / aerial perspective
 float fd=1.-exp(-t*.0021*exp(-max(p.y,0.)*.035));
 col=mix(col,fogC(rd)*.85,clamp(fd,0.,1.));
 return col;
}
vec3 scene(vec3 ro,vec3 rd,out float skyMask){
 skyMask=0.;float tid;
 float tw=rd.y<0.?(0.-ro.y)/rd.y:1e9;
 float t=march(ro,rd,min(tw,900.),tid);
 if(t>0.)return shade(ro,rd,t,tid);
 if(tw<1e8){
  // water: reflection
  vec3 p=ro+rd*tw;vec3 rr=reflect(rd,vec3(0,1,0));
  gT0=tw;float t2=march(p+rr*.05,rr,900.,tid);
  vec3 rc;if(t2>0.){rc=shade(p,rr,t2,tid);skyMask=.33;}else{rc=skyC(rr);skyMask=.66;}gT0=0.;
  float fr=.03+.97*pow(1.-max(-rd.y,0.),5.);
  vec3 wc=vec3(.012,.05,.06);
  vec3 c=mix(wc,rc,clamp(fr*.9+.12,0.,1.));
  float fd=1.-exp(-tw*.0025);c=mix(c,fogC(rd)*.8,fd*.5);
  return c;
 }
 skyMask=1.;return skyC(rd);
}
uniform float uPitch,uFov;
vec3 camRay(vec2 fc,vec2 res){vec2 uv=fc/res;float A=res.x/res.y;vec2 sc=(uv*2.-1.)*vec2(A,1.)*tan(uFov*.5);return normalize(vec3(sc.x,sc.y+tan(uPitch),1.));}
void main(){
 SUND=normalize(vec3(-.72,.17,-.5));
 vec3 ro=vec3(0.,2.2,0.);vec3 rd=camRay(gl_FragCoord.xy,uRes);
 float sm;vec3 col=scene(ro,rd,sm);
 col=1.-exp(-col*1.2);col=pow(col,vec3(.95));float lu=dot(col,vec3(.299,.587,.114));col=mix(vec3(lu),col,1.12);
 oC=vec4(col,sm);
}
`;
    const COMP = String.raw`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uT,uPitch,uFov;
uniform sampler2D tB;
out vec4 oC;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<6;i++){if(i>=o)break;s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2);a*=.5;}return s;}
const vec3 RO=vec3(0.,2.2,0.);
vec3 camRay(vec2 uv){float A=uRes.x/uRes.y;vec2 sc=(uv*2.-1.)*vec2(A,1.)*tan(uFov*.5);return normalize(vec3(sc.x,sc.y+tan(uPitch),1.));}

/* clouds on a high layer, drifting with the wind; lit pink from the sun that has just set behind us */
float cloudD(vec3 rd,float t){
 if(rd.y<.004)return 0.;
 vec2 p=rd.xz/rd.y*.95+vec2(t*.011,t*.0035);
 vec2 w=vec2(fbm(p*.55,3),fbm(p*.55+vec2(5.2,1.3),3));
 float d=fbm(p*vec2(.9,1.6)+w*1.25,5);
 return smoothstep(.50,.80,d)*smoothstep(.004,.07,rd.y);
}
const vec3 SUND=vec3(-.72,.17,-.5);
vec3 clouds(vec3 rd,vec3 bg,float t){
 float d=cloudD(rd,t);if(d<=.001)return bg;
 vec3 l=normalize(vec3(SUND.x,0.,SUND.z));
 float d2=cloudD(normalize(rd+l*.025),t);
 float lit=clamp(.55+(d-d2)*3.2,0.,1.),s=max(dot(rd,normalize(SUND)),0.);
 float hz=smoothstep(.0,.25,rd.y);
 vec3 warm=vec3(1.,.95,.86),cool=vec3(.60,.67,.78);
 vec3 c=mix(cool,warm,lit)*(.85+.3*pow(s,2.));
 c=mix(c,bg*1.05,.3*(1.-hz));
 c+=vec3(1.,.8,.55)*.25*smoothstep(.0,.35,d)*(1.-smoothstep(.35,.8,d))*(lit+pow(s,3.));   // golden silver lining
 return mix(bg,c,clamp(d*1.1,0.,.95));
}
/* a spruce built from drooping branches: each branch bends down and curls up at the tip, with needle fuzz and sky between branches */
vec4 fir(vec2 p,vec2 b,float h,float sd,float sw,float t){
 vec2 q=p-b;float v=q.y/h;if(v<-.01||v>1.02)return vec4(0.);
 q.x-=sw*pow(max(v,0.),1.7)*h*.045;
 float u=q.x/h,x=abs(u),side=u<0.?0.:1.;
 float hw=.16+.05*sd,N=20.+floor(sd*6.);
 float aav=fwidth(v)*1.2+1e-5;
 float a=0.,top=0.,yb0=0.;
 // trunk and the thin leader at the top
 a=max(a,(1.-smoothstep(hw*.045,hw*.045+aav,x))*step(v,.95));
 float spire=(1.-v)*hw*.22+.002;a=max(a,(1.-smoothstep(spire,spire+aav,x))*step(.8,v));
 // dense core of the crown
 float env=hw*pow(max(1.-v,0.),.95);
 float fz=vn(vec2(q.x,q.y)*vec2(1100.,700.)+sd*31.)-.5;
 a=max(a,(1.-smoothstep(env*.3*(1.+.3*fz),env*.3*(1.+.3*fz)+aav,x))*step(.07,v)*step(v,.97));
 // branches in two layers (back ones darker), checking the tiers just above this point (they droop down into it)
 float dark=0.;
 for(int ly=0;ly<2;ly++){
  float fl=float(ly),sdl=sd+fl*13.7,Nl=N+fl*3.;
  float k0=floor((v-.06)/.94*Nl);
  for(int j=0;j<4;j++){
   float k=k0+float(j);if(k<0.||k>=Nl-1.)continue;
   float r=h11(k*1.73+sdl*19.+side*7.3),r2=h11(k*3.1+sdl*5.+side*1.7);
   float vk=.06+(k+.5*r2+fl*.5)/Nl*.94;
   float L=hw*pow(1.-vk,.95)*(.66+.52*r)*(fl>.5?1.:.86)*(1.+.035*sin(t*2.4+k*1.3+side*2.)*abs(sw));
   if(x>L)continue;
   float xr=x/L;
   float yb=vk-pow(xr,1.45)*L*(.8+.45*r2)+.15*L*pow(xr,4.);
   float nd=vn(vec2(xr*28.+k*7.,(v-yb)/L*9.)+sdl);
   float th=L*(.21-.11*xr)*(1.+.5*fz+.35*(nd-.5))+.002;
   float d=th-abs(v-yb);
   float tip=(L-x)/max(L,1e-4);
   float aa=smoothstep(-aav,aav,d)*smoothstep(0.,.07,tip+.03*fz)*(.82+.18*smoothstep(.25,.6,nd));
   if(aa>a*(fl>.5?.95:1.)){a=max(a,aa);top=clamp((v-yb)/th*.5+.5,0.,1.);yb0=xr;dark=1.-fl;}
  }
 }
 if(a<=0.)return vec4(0.);
 float rim=smoothstep(.55,1.,-u/max(env,1e-4))*step(u,0.);
 float clump=vn(vec2(u*80.,v*150.)+sd*7.);
 float sideL=clamp(-u/max(env,1e-4),-1.,1.),sunF=.5+.5*sideL;
 vec3 c=mix(vec3(.02,.05,.03),vec3(.06,.14,.07),top*.8)*(.6+.8*clump)*(1.-.4*dark)*(.65+.7*sunF)+vec3(.07,.15,.07)*top*yb0*.5*(1.-dark*.6);
 c+=vec3(.95,.85,.45)*.12*smoothstep(.2,1.,sideL)*top*(1.-dark*.5);
 return vec4(c,a);
}
float gust(float t){return .55+.45*sin(t*.37)*sin(t*.23+1.3);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float A=uRes.x/uRes.y,t=uT;
 vec3 rd=camRay(uv);
 vec4 B=texture(tB,uv);vec3 col=B.rgb;float code=B.a;
 if(code>.84){
  // sky: stars high up, clouds
  vec2 g=floor(gl_FragCoord.xy*.5);float st=h12(g+3.1);
  col=clouds(rd,col,t);
 } else if(code>.15&&rd.y<0.){
  // water: wind ripples bend the reflection, gusts darken lanes
  float tw=-RO.y/rd.y;vec3 pw=RO+rd*tw;
  vec2 q=pw.xz*vec2(.55,.22);
  float e=.35,r0=fbm(q+vec2(t*.22,t*.5),3),rx=fbm(q+vec2(e,0.)+vec2(t*.22,t*.5),3)-r0,rz=fbm(q+vec2(0.,e)+vec2(t*.22,t*.5),3)-r0;
  float lane=smoothstep(.45,.75,fbm(pw.xz*.018+vec2(t*.025,t*.01),3));
  float k=(.35+.9*lane)/(1.+tw*.012);
  vec2 off=vec2(rx*.004,rz*.03)*k;
  vec4 B2=texture(tB,uv+off);
  if(B2.a>.15&&B2.a<.84)col=B2.rgb;
  if(B2.a>.15&&B2.a<.5)col=col*vec3(.82,.9,.94)+vec3(0.,.01,.016);
  float refl=B2.a>.5?1.:0.;
  if(refl>.5){vec3 rr=reflect(rd,vec3(0,1,0));vec3 rrd=normalize(rr+vec3(off.x*6.,0.,0.));col=mix(col,clouds(rrd,col,t),.85);}
  col=mix(col,col*.82+vec3(.03,.05,.07),lane*.35);
  // soft mist over the far water
  float m=fbm(pw.xz*vec2(.03,.06)+vec2(-t*.03,0.),3)*smoothstep(50.,170.,tw);
  col=mix(col,vec3(.74,.78,.82),clamp(m*.25,0.,.2));
 }
 // mist drifting along the far shore
 float hb=rd.y-.0;float patchM=smoothstep(.45,.75,fbm(vec2(rd.x/max(rd.z,.1)*1.6-t*.012,2.),3));float mb=exp(-abs(hb-.01)*70.)*smoothstep(.35,.75,fbm(vec2(rd.x/max(rd.z,.1)*7.-t*.04,hb*30.),3))*patchM;
 col=mix(col,vec3(.80,.82,.86),clamp(mb*.5,0.,.38));
 // light shafts from the low sun on the left
 float sd0=max(dot(rd,normalize(SUND)),0.);
 vec3 vr=rd-normalize(SUND)*dot(rd,normalize(SUND));float ang=atan(vr.y,vr.z);
 float rays=smoothstep(.5,.92,vn(vec2(ang*16.,t*.04)))*pow(sd0,5.)*(1.-smoothstep(.15,.5,rd.y));
 col+=vec3(1.,.82,.55)*rays*.0;
 // big firs close to us, swaying
 vec2 p=vec2((uv.x-.5)*A,uv.y);float xa=.5*A,port=A<1.?1.:0.;
 float bank=.03+.02*fbm(vec2(p.x*4.,1.),3)+.10*smoothstep(xa*.45,xa*1.02,abs(p.x));
 if(p.y<bank){float gb=vn(p*vec2(160.,90.)),gl=vn(p*vec2(30.,20.));vec3 bc=mix(vec3(.05,.09,.035),vec3(.13,.21,.07),gl)*(.6+.8*gb)*(.75+.5*smoothstep(bank-.05,bank,p.y));col=mix(col,bc,smoothstep(bank,bank-.004,p.y));}
 int nT=port>.5?4:6;
 for(int i=0;i<6;i++){
  if(i>=nT)break;
  float fi=float(i),sd=h11(fi*7.7+.3);
  int per=nT/2;bool L=i<per;float j=L?fi:fi-float(per);
  float h=(j==0.?1.05:j==1.?.72:.48)*(L?1.:.93)*(.92+.16*sd);
  float x0=(L?-1.:1.)*(xa-(j==0.?.04:j==1.?.16:.27)*(port>.5?.55:1.)-.02*sd);
  vec2 b=vec2(x0,-.02+.05*j+.02*sd);
  float sw=(sin(t*1.1+sd*6.3)*.6+sin(t*.47+sd*3.1)*.4)*gust(t+sd*3.);
  vec4 f=fir(p,b,h*(port>.5?.85:1.),sd,sw,t);
  if(f.a>0.)col=mix(col,f.rgb,f.a);
 }
 col*=1.-.32*smoothstep(.5,1.3,length((uv-.5)*vec2(1.,.85)));
 col+=(h12(gl_FragCoord.xy+fract(t*7.3)*91.)-.5)/255.;
 oC=vec4(col,1.);
}
`;
    const VS = `#version 300 es
in vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
    // the saved picture is filed under a name that changes whenever the landscape shader changes
    let hv = 5381; for (let i = 0; i < BAKE.length; i++) hv = (hv * 33 + BAKE.charCodeAt(i)) | 0;
    const VER = 'n' + (hv >>> 0).toString(36);
    const MEM = new Map();
    const store = (() => {
        let dbp = null;
        const db = () => dbp || (dbp = new Promise((res, rej) => {
            try { const r = indexedDB.open('lr-nature', 1); r.onupgradeneeded = () => r.result.createObjectStore('bake'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); } catch (e) { rej(e); }
        }));
        return {
            get: k => db().then(d => new Promise(res => { try { const q = d.transaction('bake').objectStore('bake').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } })).catch(() => null),
            put: (k, v) => db().then(d => {
                try {
                    const st = d.transaction('bake', 'readwrite').objectStore('bake'); st.put(v, k);
                    const g = st.getAllKeys();
                    g.onsuccess = () => { const mine = []; g.result.forEach(x => { x = String(x); if (x.indexOf(VER + '|') !== 0) st.delete(x); else if (x !== k) mine.push(x); }); mine.slice(0, Math.max(0, mine.length - 3)).forEach(x => st.delete(x)); };
                } catch (e) { }
            }).catch(() => { })
        };
    })();
    window.natureScene = function (host, opt) {
        opt = opt || {};
        const cv = document.createElement('canvas'); cv.className = 'nat-cv'; cv.setAttribute('aria-hidden', 'true');
        const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: !!opt.keep, powerPreference: 'high-performance' });
        if (!gl) return null;
        const coarse = matchMedia('(pointer:coarse)').matches;
        const mk = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); p['_' + t] = o; }); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); return p; };
        const PB = mk(VS, BAKE), PC = mk(VS, COMP), born = performance.now();
        // shaders compile in the background; the page never waits for them
        const par = gl.getExtension('KHR_parallel_shader_compile');
        let okB = !par, okC = !par, pollT = 0;
        function poll(now) { if ((okB && okC) || now - pollT < 50) return; pollT = now; if (!okB) okB = gl.getProgramParameter(PB, par.COMPLETION_STATUS_KHR); if (!okC) okC = gl.getProgramParameter(PC, par.COMPLETION_STATUS_KHR); }
        const linkErr = p => gl.getProgramParameter(p, gl.LINK_STATUS) ? '' : (gl.getShaderInfoLog(p['_' + gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p) || 'link');
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const U = (p, n) => p['u' + n] || (p['u' + n] = gl.getUniformLocation(p, n));
        let usedP = null;
        // the quad's attribute is always location 0 (the only input), so nothing has to be asked of the driver
        const use = p => { if (usedP === p) return; usedP = p; gl.useProgram(p); };
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        let tex = null, fbo = null, bw = 0, bh = 0, W = 0, H = 0, row = 0, rows = 0, lastB = 0, baked = false, selfBaked = false, key = '', waitC = 0, held = !!opt.held, dead = false;
        let cs = (() => { let c = coarse ? (document.documentElement.classList.contains('lite') ? .64 : .72) : 1; try { const q = JSON.parse(localStorage.getItem('nat_cs') || 'null'); if (q && Date.now() - q.t < 2592e5 && q.c >= .44 && q.c < c) c = q.c; } catch (e) { } return c; })(), fovR = 0, pitchR = 4 * Math.PI / 180;
        const DPR = Math.min(window.devicePixelRatio || 1, 1.6);
        function cam() { const A = W / H, k = Math.min(1, Math.max(0, (A - .5) / 1.1)); fovR = (64 + (46 - 64) * k) * Math.PI / 180; }
        function upload(px) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, px); baked = true; selfBaked = false; row = bh; }
        // the picture may already be saved: in memory from an earlier switch, or on the device from an earlier visit
        function lookup() {
            key = VER + '|' + bw + 'x' + bh; const k = key;
            const m = MEM.get(k); if (m) { upload(m); return; }
            if (opt.sync || opt.noCache) return;
            waitC = performance.now() + 700;
            store.get(k).then(v => {
                if (k !== key || dead) return; waitC = 0;
                if (!baked && v && v.length === bw * bh * 4) { MEM.set(k, v); upload(v); }
                wake();
            });
        }
        function sizeAll(force, vw, vh) {
            const w = Math.max(1, opt.w || vw || innerWidth), h = Math.max(1, opt.h || vh || innerHeight);
            const nW = Math.round(w * DPR * cs), nH = Math.round(h * DPR * cs);
            // small changes (a phone's address bar sliding, a scrollbar) are left to CSS scaling: resizing a canvas stalls the GPU
            if (!W || Math.abs(nW - W) > W * .08 || Math.abs(nH - H) > H * .08 || (nW > nH) !== (W > H)) { W = nW; H = nH; cv.width = W; cv.height = H; }
            const s = opt.bake || (coarse ? .55 : .7), nbw = Math.round(w * s), nbh = Math.round(h * s);
            if (force || !tex || Math.abs(nbw - bw) > bw * .12 || Math.abs(nbh - bh) > bh * .12 || (nbw > nbh) !== (bw > bh)) {
                bw = nbw; bh = nbh;
                if (!tex) tex = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                if (!fbo) fbo = gl.createFramebuffer();
                gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                row = 0; rows = 0; lastB = 0; baked = false; selfBaked = false; waitC = 0;
                cam(); lookup();
            }
            cam();
        }
        function bakeRows(n) {
            use(PB); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, bw, bh); gl.enable(gl.SCISSOR_TEST);
            gl.uniform2f(U(PB, 'uRes'), bw, bh); gl.uniform1f(U(PB, 'uPitch'), pitchR); gl.uniform1f(U(PB, 'uFov'), fovR);
            n = Math.min(n, bh - row); gl.scissor(0, row, bw, n); gl.drawArrays(gl.TRIANGLES, 0, 3); row += n;
            gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            if (row >= bh) { baked = true; selfBaked = true; save(); }
        }
        // a few rows per frame: fewer when frames get slow, more when there is room
        function bakeStep(now) {
            if (!rows) rows = Math.max(3, Math.ceil(bh / (coarse ? 44 : 26)));
            else if (lastB) { const gap = now - lastB; if (gap > 60) rows = Math.max(3, Math.floor(rows * .6)); else if (gap < 28) rows = Math.min(Math.ceil(bh / 6), Math.ceil(rows * 1.3)); }
            lastB = now; bakeRows(rows);
        }
        // the finished picture is copied out without making the page wait for the GPU:
        // it goes into a buffer on the GPU first, and is read only once the GPU says it is done
        let saveT = 0;
        function save() {
            if (opt.sync || opt.noCache || MEM.has(key)) return;
            const k = key, n = bw * bh * 4; clearTimeout(saveT);
            saveT = setTimeout(() => {
                if (k !== key || !baked || dead || lost) return;
                let pbo = null, fence = null, tries = 0;
                const done = () => { try { if (fence) gl.deleteSync(fence); if (pbo) gl.deleteBuffer(pbo); } catch (e) { } };
                try {
                    pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_READ);
                    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, 0);
                    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
                    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
                } catch (e) { done(); return; }
                const check = () => {
                    if (k !== key || dead || lost) { done(); return; }
                    const st = gl.clientWaitSync(fence, 0, 0);
                    if (st === gl.TIMEOUT_EXPIRED && ++tries < 400) { saveT = setTimeout(check, Math.min(1000, 80 + tries * 20)); return; }
                    if (st === gl.ALREADY_SIGNALED || st === gl.CONDITION_SATISFIED) {
                        try { const px = new Uint8Array(n); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); MEM.set(k, px); store.put(k, px); } catch (e) { }
                    }
                    done();
                };
                saveT = setTimeout(check, 80);
            }, 600);
        }
        function comp(t) {
            use(PC); gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.uniform1i(U(PC, 'tB'), 0); gl.uniform2f(U(PC, 'uRes'), W, H); gl.uniform1f(U(PC, 'uT'), t); gl.uniform1f(U(PC, 'uPitch'), pitchR); gl.uniform1f(U(PC, 'uFov'), fovR);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        /* ---------- running ---------- */
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let raf = 0, last = 0, T = 8 + Math.random() * 40, prev = 0, ema = 0, slow = 0, scrolling = 0, stopped = false, shown = false, lost = false, bakeN = 0;
        const IV = coarse ? 1000 / 20 : 1000 / 30;
        let emaS = 0, slowS = 0, scpN = (() => { try { const t = +localStorage.getItem('lr_scp'); return !!t && Date.now() - t < 2592e5; } catch (e) { return false; } })();
        // what is on screen is checked a few times a second, not every frame
        let chk = 0, ovl = false, slowV = false;
        function look(now) { if (now - chk < 600) return; chk = now; ovl = !!document.querySelector('.kg.in,.gr-ovl.in,.wv.in,.spk,.vx.open,body.sc-oncall'); slowV = !!document.querySelector('#grammar-lesson-modal:not(.hidden),.pf-drawer.open,#mu-modal.open,.ai-hist.open,.st-ov'); }
        const paused = () => document.hidden || window.__natPause || /^(games|chess)$/.test(document.body.dataset.view || '') || ovl;
        const onScroll = () => { scrolling = performance.now(); };
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('touchmove', onScroll, { passive: true });
        let rt = 0; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (!stopped && !held) { sizeAll(); wake(); } }, 180); };
        addEventListener('resize', onResize);
        function fail(err) { console.warn('[nature]', err); dead = true; stopped = true; cv.classList.remove('on'); if (opt.onLost) try { opt.onLost(); } catch (e) { } }
        function show() { if (shown) return; shown = true; requestAnimationFrame(() => cv.classList.add('on')); if (opt.onReady) try { opt.onReady(); } catch (e) { } }
        function frame(now) {
            raf = 0; if (stopped || lost || dead) return;
            poll(now);
            if (!baked) {
                if (document.hidden) return;                       // visibilitychange wakes it
                if (!held) { look(now); if (paused()) { prev = 0; return; } }
                raf = requestAnimationFrame(frame);
                if (!okB || (waitC && now < waitC)) return;        // still compiling, or still reading the saved picture
                if (!held || (bakeN++ & 1)) bakeStep(now);         // when held, it gets ready in the background at half speed
                return;
            }
            if (held) return;
            if (!okC) { raf = requestAnimationFrame(frame); return; }
            if (!shown) {
                if (!par && now - born < 300) { raf = requestAnimationFrame(frame); return; }
                const e = linkErr(PC) || (selfBaked ? linkErr(PB) : ''); if (e) { fail(e); return; }
            }
            look(now);
            if (paused()) { prev = 0; return; }                    // sleeps; wake() restarts it
            raf = requestAnimationFrame(frame);
            if (!shown) { comp(T); last = now; show(); return; }
            if (reduce || document.body.classList.contains('fx-off')) { if (!last) { comp(T); last = now; } return; }
            const scr = now - scrolling < 160; if (scr && scpN) { prev = 0; return; }
            const slowView = slowV;
            const iv = slowView ? 120 : IV;
            if (now - last < iv - 2) return;
            const raw = prev ? now - prev : iv; prev = now; T += Math.min(raw, 100) / 1000; last = now;
            comp(T);
            if (scr) { if (raw < 400) { emaS = emaS ? emaS * .85 + raw * .15 : raw; if (emaS > iv * 1.6) { if (++slowS > 24 && !scpN) { scpN = true; try { localStorage.setItem('lr_scp', String(Date.now())); } catch (e) { } } } else slowS = Math.max(0, slowS - 1); } }
            else ema = ema ? ema * .93 + raw * .07 : raw;
            if (!scr && ema > iv * 1.7 && !slowView) { if (++slow > 40) { slow = 0; ema = iv; if (cs > .45) { cs *= .82; sizeAll(); try { localStorage.setItem('nat_cs', JSON.stringify({ c: cs, t: Date.now() })); } catch (e) { } } } } else slow = Math.max(0, slow - 1);
        }
        function wake() { chk = 0; if (!raf && !stopped && !dead) raf = requestAnimationFrame(frame); }
        const onVis = () => { if (!document.hidden) wake(); };
        document.addEventListener('visibilitychange', onVis);
        const mo = new MutationObserver(() => { if (!held) wake(); }); mo.observe(document.body, { attributes: true, attributeFilter: ['data-view', 'class'] });
        cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.classList.remove('on'); if (opt.onLost) try { opt.onLost(); } catch (x) { } }, false);
        const ctl = {
            cv, get ready() { return okB && okC; }, get baked() { return baked; }, get scale() { return cs; }, get held() { return held; }, get fromCache() { return baked && !selfBaked; }, get key() { return key; },
            wake,
            // held: kept alive but not drawn (the other background is showing), so switching back is instant
            hold(v, vw, vh) {
                v = !!v; if (v === held) return; held = v;
                if (!v) { sizeAll(false, vw, vh); prev = 0; chk = 0; if (baked && shown && okC) comp(T); wake(); }
            },
            stop() { stopped = true; if (raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(saveT); removeEventListener('resize', onResize); removeEventListener('scroll', onScroll); removeEventListener('touchmove', onScroll); document.removeEventListener('visibilitychange', onVis); mo.disconnect(); },
            destroy() { ctl.stop(); dead = true; try { const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) { } cv.remove(); },
            renderNow(t) { sizeAll(); if (!baked) bakeRows(bh); comp(t == null ? T : t); },
            error() { for (const p of [PB, PC]) { const e = linkErr(p); if (e) return e; } return ''; }
        };
        host.insertBefore(cv, host.firstChild);
        sizeAll(true);
        if (!opt.sync) wake();
        return ctl;
    };
})();
