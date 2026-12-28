(function(){'use strict';
/* LunaRise Deep Space v3 - photographic WebGL space: cached dusty nebula + Milky Way, dense parallax stars, spinning planets mapped with real NASA imagery (day/cloud/night-light Earth, Jupiter, Saturn with rings, Mars, ice giants), a cratered moon, tumbling rocky asteroids, comet and meteors.
   Cheap by design: the nebula is rendered once into a texture, planets are texture lookups, and resolution adapts to the device. Falls back to the baked scene if WebGL is not good enough. */
var D=document,H=D.documentElement;
if(window.LRGL)return;
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
/* Earth is sampled at an exact mip level (no shimmer while it turns, no seam where the map wraps) when the GPU offers it */
var LODX=null,MAXT=2048,TW={A:2048,B:2048};function fsSrc(){return (LODX?'#extension GL_EXT_shader_texture_lod : enable\n#define TXL(s,u,l) texture2DLodEXT(s,u,l)\n':'#define TXL(s,u,l) texture2D(s,u)\n')+FS}
var HASH=[
'float rs(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}',
'float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}',
'float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}',
'float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}'
].join('\n');
/* pass 1: nebula + milky way, drawn once into a small texture */
/* pass 2: everything else, every frame */
var FS='precision highp float;uniform vec2 R;uniform float T;uniform vec2 CAM;uniform vec4 P;uniform vec3 PA;uniform vec3 CA;uniform float PM;uniform float MO;uniform sampler2D uN;uniform sampler2D uA;uniform sampler2D uB;uniform sampler2D uC;uniform sampler2D uBG;uniform float MODE;uniform vec4 RK[16];uniform float RON;uniform vec3 SG;uniform vec2 LD;\n'+HASH+'\n'+[
'vec3 SUN=vec3(-.60,.30,.74);',
'float star(vec2 uv,float sc,float seed,float par,float thr,float rmax,out vec3 col){',
' vec2 p=(uv+CAM*par)*sc;vec2 id=floor(p);vec2 f=fract(p)-.5;',
' float ex=h21(id+seed);vec2 o=(vec2(h21(id+seed+1.7),h21(id+seed+9.2))-.5)*.7;',
' float d=length(f-o);float mg=pow(h21(id+seed+3.3),5.);',
' float tw=.78+.22*sin(T*(.8+h21(id+seed)*3.)+h21(id+seed+4.)*6.283);',
' float rad=rmax*(.45+.9*mg);float s=step(thr,ex)*(.28+mg*2.4)*tw*rs(rad,0.,d);',
' float tmp=h21(id+seed+7.);col=mix(vec3(.68,.80,1.),vec3(1.,.82,.60),tmp);col=mix(col,vec3(1.),.45);',
' float sp=0.;if(rmax>.05&&mg>.6&&step(thr,ex)>.5){sp=max(0.,1.-abs(f.x-o.x)*36.)*max(0.,1.-abs(f.y-o.y)*3.4)+max(0.,1.-abs(f.y-o.y)*36.)*max(0.,1.-abs(f.x-o.x)*3.4);sp*=.30*tw*mg;}',
' return s+sp;}',
'float shoot(vec2 uv,float asp){',
' float slot=floor(T/7.);float ph=fract(T/7.);float on=step(.55,h11(slot*1.37));if(on<.5||ph>.16)return 0.;',
' float k=ph/.16;float ang=-.5-h11(slot+3.)*.5;vec2 dir=vec2(cos(ang),sin(ang));',
' vec2 st=vec2(h11(slot+1.)*asp*.8+asp*.1,.55+h11(slot+2.)*.4);vec2 head=st+dir*k*.9;',
' float len=.16;vec2 pa=uv-head;float t=clamp(dot(pa,-dir)/len,0.,1.);float d=length(pa+dir*t*len);',
' return rs(.0026*(1.-t*.7),0.,d)*(1.-t)*(1.-k*k)*1.3;}',
'vec3 comet(vec2 uv,float asp){',
' float per=52.;float slot=floor(T/per);float ph=fract(T/per);if(ph>.60)return vec3(0.);float k=ph/.60;',
' float ang=2.75+h11(slot*3.3)*.35;vec2 dir=vec2(cos(ang),sin(ang));',
' vec2 st=vec2(asp*(.15+h11(slot)*.7),1.15-h11(slot+1.)*.2);vec2 head=st+dir*(k*1.6-.2);',
' vec2 pa=uv-head;float t=dot(pa,-dir);float d=abs(dot(pa,vec2(-dir.y,dir.x)));float tp=clamp(t,0.,2.);',
' float tail=step(0.,t)*exp(-tp/.55*3.)*exp(-min(d*d/(.00035+tp*.0014),40.))*(.55+.45*n2(vec2(tp*40.,d*80.+T)));',
' float core=exp(-min(dot(pa,pa)/.0001,40.));float fade=rs(0.,.08,k)*rs(1.,.85,k);',
' return (vec3(.62,.80,1.)*tail*.5+vec3(1.,.97,.9)*core*1.8)*fade;}',
/* asteroids: real 3D bodies. Each one is a lumpy, stretched rock with its own spin axis; the outline, the shading and the surface detail all turn with it */
'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));',
' return mix(mix(mix(h11(n),h11(n+1.),f.x),mix(h11(n+57.),h11(n+58.),f.x),f.y),mix(mix(h11(n+113.),h11(n+114.),f.x),mix(h11(n+170.),h11(n+171.),f.x),f.y),f.z);}',
'mat3 rotAx(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;',
' return mat3(c+k*a.x*a.x,k*a.x*a.y+s*a.z,k*a.x*a.z-s*a.y,k*a.x*a.y-s*a.z,c+k*a.y*a.y,k*a.y*a.z+s*a.x,k*a.x*a.z+s*a.y,k*a.y*a.z-s*a.x,c+k*a.z*a.z);}',
'float rkR(vec3 d,vec3 ax,float id){vec3 e=d/ax;return inversesqrt(dot(e,e))*(.70+.22*n3(d*1.6+id*3.1)+.08*n3(d*4.3+id*1.3));}',
'float rkH(vec3 p,float id){return .55*n3(p*3.3+id*5.)+.30*n3(p*7.9+id*2.)+.15*n3(p*17.+id);}',
'vec2 sphR(vec3 p){return vec2(atan(p.z,p.x)/6.28318+.5,.5-asin(clamp(p.y,-1.,1.))/3.14159);}',
'vec3 rocks(vec2 uv,float asp,out float al,float front){',
' al=0.;vec3 col=vec3(0.);if(RON<.5)return col;',
/* rock positions come from the CPU once per frame (RK: x, y, size, id); 0-11 behind the planet, 12-15 in front */
' for(int i=0;i<16;i++){if((i>11?1.:0.)!=front)continue;vec4 K=RK[i];float id=K.w;float sz=K.z;',
'  vec2 q=uv-K.xy;if(dot(q,q)>sz*sz*1.6)continue;q/=sz;',
'  vec3 ax=normalize(vec3(h11(id*2.1)-.5,h11(id*4.7)-.5,h11(id*8.3)-.5)+vec3(.001,.002,.003));',
'  mat3 M=rotAx(ax,T*(.12+.33*h11(id*6.1))+id*1.7);',
'  vec3 sax=vec3(1.,.60+.28*h11(id*9.7),.52+.30*h11(id*3.9));',
'  float th=atan(q.y,q.x);vec3 rim=vec3(cos(th),sin(th),0.)*M;',
'  float er=rkR(rim,sax,id);float rr=length(q)/er;',
'  float aw=clamp(1.6/(sz*R.y*er),.04,.35);if(rr>1.+aw)continue;',
'  float z=sqrt(max(0.,1.-min(rr*rr,1.)));vec3 n0=normalize(vec3(q/er,z));vec3 pb=n0*M;',
'  float e=.06;float h0=rkH(pb,id);vec3 g=vec3(rkH(pb+vec3(e,0.,0.),id),rkH(pb+vec3(0.,e,0.),id),rkH(pb+vec3(0.,0.,e),id))-h0;',
'  g=(g-dot(g,pb)*pb)/e;vec3 n=M*normalize(pb-g*.20);n=normalize(mix(n,n0,rs(.7,1.,rr)*.45));',
'  float mu0=dot(n,SUN),lam=max(mu0,0.),ls=lam/(lam+max(n.z,.05));float lit=mix(lam,2.*ls,.55)*rs(-.04,.14,mu0);',
'  float tx=texture2D(uC,sphR(pb)+vec2(h11(id+3.),h11(id+8.))).r;',
'  vec3 alb=mix(vec3(.25,.235,.22),vec3(.50,.44,.37),h11(id*1.3))*(.62+.62*tx)*(.70+.40*rs(.2,.8,h0));',
'  vec3 rc=alb*(.02+1.5*lit)+vec3(.008,.010,.018)*(1.-lam);',
'  float aa=rs(1.+aw,1.-aw,rr);col=mix(col,rc,aa);al=max(al,aa);}',
' return col;}',
'mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}',
'mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}',
'vec2 sph(vec3 p){return vec2(.5-atan(p.z,p.x)/6.28318,.5-asin(clamp(p.y,-1.,1.))/3.14159);}',
'vec3 nova(vec2 uv,float asp){',
' float per=38.;float sl=floor(T/per);float ph=fract(T/per)*per;if(ph>7.)return vec3(0.);',
' vec2 c=vec2(asp*(.12+h11(sl*2.7)*.76),.15+h11(sl*5.1)*.7)+CAM*.03;vec2 p=uv-c;float d=length(p);if(d>.32)return vec3(0.);',
' float R=.012+.17*(1.-exp(-ph*.6));float x=d/R;float a=atan(p.y,p.x);vec2 u=vec2(cos(a),sin(a));',
' float f=fb2(u*2.5+x*1.2+sl+ph*.05);float band=rs(.3,.95,x+(f-.5)*.6)*rs(1.2,.9,x+(f-.5)*.4);',
' float fade=rs(0.,.35,ph)*rs(7.,3.,ph);',
' vec3 col=mix(vec3(.6,.06,.1),vec3(1.,.55,.2),rs(.6,1.,x))*band*rs(.35,.75,fb2(u*4.+vec2(x*2.,sl)))*1.3*fade;',
' col+=vec3(.55,.7,1.)*exp(-pow((x-1.12)*9.,2.))*exp(-ph*.5)*.5*fade;',
' float fl=exp(-ph*.9);col+=vec3(.8,.88,1.)*(.00004/(d*d+.00002))*(fl*2.+.15)*rs(0.,.15,ph)*rs(7.,4.,ph);',
' col+=vec3(.5,.65,1.)*exp(-abs(p.y)*300.)*exp(-abs(p.x)*12.)*fl*.8;',
' return col;}',
'vec3 bhole(vec2 uv,vec2 ce,float rr,vec3 bg){',
' vec2 p=(uv-ce)/rr;p=mat2(.985,.174,-.174,.985)*p;float d=length(p);float r0=.3;if(d>1.7)return bg;',
' float sh=rs(r0*.97,r0*1.04,d);vec3 col=bg*sh;',
' float k=.22;vec2 q=vec2(p.x,p.y/k);float rq=length(q);float ri=r0*1.55,ro=r0*4.4;',
' float a=T*.35*r0*3./max(rq,.05);vec2 rp=mat2(cos(a),sin(a),-sin(a),cos(a))*q;',
' float tx=fb2(rp*9.)*.65+fb2(vec2(rq*30.,rq*4.)+rp*2.)*.45;',
' float band=rs(ri,ri*1.12,rq)*(1.-rs(ro*.55,ro,rq));float te=1.-rs(ri,ro,rq);',
' vec3 dc=mix(vec3(.55,.07,.02),vec3(1.,.5,.16),te);dc=mix(dc,vec3(1.,.9,.75),pow(te,5.));',
' float dop=1.+.6*(-q.x/max(rq,1e-3));vec3 disk=dc*band*(.25+tx*1.4)*dop*1.5;',
' col=p.y<0.?col+disk:col+disk*sh;',
' vec2 q2=vec2(p.x,(p.y-r0*.06)/.82);float r2=length(q2);',
' float arc=rs(r0*1.03,r0*1.13,r2)*(1.-rs(r0*1.22,r0*1.85,r2));float up=rs(-.03,.08,p.y);',
' float b=T*.5;vec2 rq2=mat2(cos(b),-sin(b),sin(b),cos(b))*q2;',
' col+=vec3(1.,.6,.3)*arc*(up+(1.-up)*.3)*(.5+fb2(rq2*14.)*.9)*1.1*(1.+.5*(-p.x/max(r2,1e-3)));',
' col+=vec3(1.,.8,.55)*exp(-pow((d-r0*1.04)*70.,2.))*1.2;',
' col+=vec3(1.,.32,.08)*exp(-d*3.)*.14*sh;',
' float jy=abs(p.y);col+=vec3(.5,.62,1.)*exp(-abs(p.x)*40./(1.+jy*3.))*exp(-jy*1.4)*rs(r0*.9,r0*1.6,jy)*.35;',
' return col;}',
'void main(){',
' float asp=R.x/R.y;vec2 uv=gl_FragCoord.xy/R.y;',
' vec3 col;',
/* MODE 0: bake the still sky (nebula, sun, stars) once into a texture; MODE 1: read it back; MODE 2: draw it inline (no framebuffer) */
' if(MODE<.5||MODE>1.5){',
' vec2 nuv=(uv-vec2(asp,1.)*.5)/vec2(1.2*asp,1.2)+.5+vec2(sin(T*.021)*.012+CAM.x*.012,cos(T*.017)*.010+CAM.y*.012);',
' vec3 nb=texture2D(uN,vec2(.5+(nuv.x-.5)*asp*.5,nuv.y)).rgb;float nl=dot(nb,vec3(.30,.45,.25));col=vec3(.002,.003,.008)+pow(nb,vec3(1.6))*.55+vec3(.004,.008,.02)*smoothstep(.02,.5,nl);',
' vec2 sc0=vec2(asp*.0+CAM.x*.02,1.0);float sd=length(uv-sc0);col+=vec3(.75,.85,1.)*(exp(-sd*10.)*.03+exp(-sd*40.)*.25);',
' vec3 sc;float s=0.;',
' s=star(uv,120.,5.,.010,.86,.050,sc);col+=sc*s*.55;',
' s=star(uv,60.,3.,.016,.84,.055,sc);col+=sc*s*.70;',
' s=star(uv,28.,1.,.026,.84,.060,sc);col+=sc*s*.85;',
' s=star(uv,14.,17.,.050,.86,.065,sc);col+=sc*s*1.05;',
' s=star(uv,7.5,41.,.090,.92,.070,sc);col+=sc*s*1.3;',
' s=star(uv,3.8,77.,.15,.96,.075,sc);col+=sc*s*1.6;',
' if(MODE<.5){gl_FragColor=vec4(sqrt(clamp(col*.5,0.,1.)),1.);return;}',
' }else{vec3 bt=texture2D(uBG,gl_FragCoord.xy/R).rgb;col=bt*bt*2.;}',
' col+=vec3(.85,.92,1.)*shoot(uv,asp);col+=comet(uv,asp);',
' float ra;vec3 rk=rocks(uv,asp,ra,0.);col=mix(col,rk,ra);',
' if(PM>.01&&P.w>4.5){col=mix(col,bhole(uv,P.xy,P.z,col),PM);}else if(PM>.01){',
'  vec2 ce=P.xy;float rr=P.z;vec2 q=(uv-ce)/rr;float r2=dot(q,q);float r=sqrt(r2);float ty=P.w;',
'  float ice=(ty>2.5&&ty<3.5)?1.:0.;float uran=ice*step(.4,CA.x);float tilt=ice>.5?(uran>.5?-1.71:-.49):PA.x;',
'  float ro=ty<.5?.084:ty<1.5?.13:ty<2.5?.12:ty<3.5?(uran>.5?-.076:.08):.053;mat3 PMx=rotY(PA.y+T*ro)*rotZ(tilt);',
/* Earth is lit by the real Sun: SG is the point under the Sun right now (from the date and time), carried round with the globe */
'  vec3 SN=ty<.5?normalize(SG*PMx):SUN;',
'  vec3 atm=ty<.5?vec3(.28,.56,1.):ty<1.5?vec3(1.,.80,.56):ty<2.5?vec3(1.,.86,.62):ty<3.5?CA:vec3(1.,.58,.38);',
'  float side=clamp(dot(normalize(q+1e-4),normalize(SN.xy+1e-4))*.5+.5,.10,1.);',
'  float aw=ty<.5?1.:ty<2.5?.40:ty<3.5?.8:.35;',
'  col+=atm*exp(-(r-1.)*(ty<.5?11.:7.))*rs(.985,1.012,r)*side*(ty<.5?.07:.16)*aw*PM;',
'  col+=atm*exp(-(r-1.)*34.)*rs(.985,1.012,r)*side*(ty<.5?.20:.22)*aw*PM;',
'  col+=atm*exp(-max(r-1.,0.)*3.6)*rs(.9,1.,r)*side*side*.025*aw*PM;',
/* moon */
'  vec3 mcol=vec3(0.);float ma=0.;float mfront=0.;',
'  if(MO>.5){float am=T*.07+1.2;vec2 mc=ce+vec2(cos(am)*2.05,sin(am)*.55+.62)*rr;float mr=rr*.25*(1.+.09*sin(am));vec2 mq=(uv-mc)/mr;float m2=dot(mq,mq);',
'   if(m2<1.){vec3 mn=vec3(mq,sqrt(1.-m2));float md=max(dot(mn,SUN),0.);vec2 mu=sph(rotY(am+2.4)*mn);float g=texture2D(uC,mu).r;',
'    float mls=md/(md+mn.z+1e-3);mcol=vec3(.86,.84,.81)*(.16+.98*g)*(.015+1.32*mix(md,2.*mls,.7)*rs(0.,.25,md));ma=rs(1.,.965,sqrt(m2));mfront=step(0.,sin(am));}}',
'  if(ma>0.&&mfront<.5)col=mix(col,mcol,ma*PM);',
/* saturn ring */
'  vec3 nr=normalize(vec3(-.26,.90,.36));float ringA=0.;vec3 ringC=vec3(0.);float ringFront=0.;',
'  if(ty>1.5&&ty<2.5){float pz=-(nr.x*q.x+nr.y*q.y)/nr.z;vec3 Pp=vec3(q,pz);float rd=length(Pp);',
'   if(rd>1.25&&rd<2.35){float tx=(rd-1.25)/1.10;vec3 rcol=texture2D(uB,vec2(tx,.25)).rgb;float rden=texture2D(uB,vec2(tx,.75)).r;',
'    ringA=clamp(rden*1.25,0.,1.)*rs(1.25,1.32,rd)*rs(2.35,2.28,rd);ringA*=1.-.80*rs(1.93,1.955,rd)*rs(2.04,2.015,rd);ringA*=1.-.65*rs(2.205,2.212,rd)*rs(2.222,2.215,rd);float b=dot(Pp,SUN);float c=dot(Pp,Pp)-1.;float dsc=b*b-c;float shd=(b<0.&&dsc>0.)?1.:0.;',
'    ringC=rcol*vec3(1.,.94,.84)*mix(1.,.08,shd)*(.55+.55*abs(dot(nr,SUN)));',
'    float zs=r2<1.?sqrt(1.-r2):-9.;ringFront=step(zs,pz);}}',
'  if(ringA>0.&&ringFront<.5)col=mix(col,ringC,ringA*PM);',
/* body */
'  if(r2<1.){vec3 n=vec3(q,sqrt(1.-r2));float dif=dot(n,SN);float lit=ty<.5?rs(-.08,.30,dif):pow(max(dif,0.),1.08)*pow(n.z,.12)+rs(-.06,.05,dif)*.015;',
'   vec3 p3=PMx*n;vec2 tu=sph(p3);vec3 day;',
'   if(ty<.5){',
'    float lb=.45*log2(1./max(n.z,.12));vec3 d=TXL(uA,tu,LD.x+lb).rgb;float wat=rs(.02,.22,d.b-max(d.r,d.g)*.9);d=pow(d,vec3(1.10));float lm=dot(d,vec3(.33));d=mix(vec3(lm),d,.80)*vec3(1.04,.98,.90)*.92;d=mix(d,vec3(.010,.030,.075)+d*vec3(.08,.12,.20),wat);',
'    vec3 ax=TXL(uB,tu,LD.y+lb).rgb;vec2 cu=tu+vec2(T*.0012,0.);float cl=rs(.16,.80,TXL(uB,cu,LD.y+lb).r)*.92;',
'    float shw=rs(.3,.9,TXL(uB,cu-vec2(.003,-.002),LD.y+lb).r);d*=1.-.38*shw*(1.-cl);',
'    float rv=max(dot(reflect(-SN,n),vec3(0.,0.,1.)),0.);float sp=ax.b*(pow(rv,90.)*.10+pow(rv,10.)*.025);',
'    day=d*(.006+1.18*lit);day=mix(day,vec3(.92,.94,.97)*(.006+.98*lit),cl);day+=vec3(.9,.95,1.)*sp*lit*(1.-cl);',
/* city lights on the night side, fading out through twilight */
'    float hz=.03+.46*pow(1.-n.z,1.6);day=mix(day,vec3(.22,.36,.64)*(.004+.95*lit),hz*(1.-cl*.5));',
'    float nl=ax.g;day+=vec3(1.,.74,.40)*(nl*1.9+nl*nl*1.4)*rs(.03,-.12,dif)*(1.-cl*.7);',
'   }else if(ty<1.5||ty<2.5){',
'    float jet=.0042*sin(tu.y*31.4+.6)+.0016*sin(tu.y*75.+2.);float ph0=fract(T*.022),ph1=fract(T*.022+.5);vec2 t0=tu-vec2(jet*ph0*14.,0.),t1=tu-vec2(jet*ph1*14.,0.);vec3 d=mix(texture2D(uA,t0).rgb,texture2D(uA,t1).rgb,abs(ph0-.5)*2.);d=pow(d,vec3(.95));d=mix(vec3(dot(d,vec3(.33))),d,ty<1.5?1.12:1.0);d=mix(vec3(dot(d,vec3(.33))),d,ty<1.5?.82:.88)*(ty<1.5?vec3(1.02,.97,.90):vec3(1.,.95,.85));',
'    day=d*(.004+1.40*lit);day*=1.+.06*sin(tu.y*170.+sin(tu.x*26.+T*.04)*1.6)*(ty<1.5?1.:.5);',
'    if(ty>1.5){float dn=dot(nr,SUN);float tq=-dot(nr,n)/(abs(dn)>.05?dn:.05);if(tq>0.){vec3 Qs=n+SUN*tq;float rq=length(Qs);if(rq>1.25&&rq<2.35){float al=clamp(texture2D(uB,vec2((rq-1.25)/1.10,.75)).r*1.25,0.,1.)*rs(1.25,1.32,rq)*rs(2.35,2.28,rq);day*=1.-.88*al;}}}',
'   }else{',
'    vec3 d=texture2D(uA,tu).rgb;float lu=dot(d,vec3(.33));if(ty>3.5){d=mix(vec3(lu),d,.86)*vec3(.98,.84,.72);}else if(uran>.5){d=mix(vec3(lu),d,.5)*vec3(.70,.90,.94);}else{d=mix(vec3(lu),d,.5)*vec3(.46,.63,.93);}day=d*(.004+1.40*lit);day*=1.+.035*sin(tu.y*70.+sin(tu.x*12.+T*.03)*.8);',
'   }',
'   float limb=pow(n.z,.55);day*=ty<.5?.55+.45*limb:.85+.15*limb;',
'   float fre=pow(1.-n.z,2.4);day+=atm*fre*(.03+.55*lit)*aw*(ty<.5?.95:.55);',
'   float tm=rs(.0,.2,dif)*rs(.42,.12,dif);day+=vec3(1.,.55,.28)*tm*fre*.22*aw;',
'   float edge=rs(1.,.992,r);col=mix(col,day,edge*PM);}',
'  if(ringA>0.&&ringFront>.5)col=mix(col,ringC,ringA*PM);',
'  if(ma>0.&&mfront>.5)col=mix(col,mcol,ma*PM);',
' }',
' float fa;vec3 fk=rocks(uv,asp,fa,1.);col=mix(col,fk,fa*.92);',
' vec2 vq=gl_FragCoord.xy/R-.5;col*=1.-dot(vq,vq)*.75;',
' col*=1.02;col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);col=pow(col,vec3(.84));float gl2=dot(col,vec3(.299,.587,.114));col=mix(vec3(gl2),col,1.05);col=col*col*(3.-2.*col)*.35+col*.65;',
' col+=(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.010;',
' gl_FragColor=vec4(col,1.);}'
].join('\n');

/* hero planet per view: type 0 Earth, 1 Jupiter, 2 Saturn, 3 ice giant (c:u Uranus / n Neptune), 4 Mars, 5 black hole; position+radius landscape / portrait */
var V={
 dashboard:{t:0,L:[.80,.44,.56],Pt:[.78,.23,.34]},
 certificates:{t:1,L:[.84,.40,.52],Pt:[.82,.20,.32]},
 reading:{t:4,L:[.86,.46,.34],Pt:[.80,.22,.20]},
 dictionary:{t:2,L:[.84,.46,.30],Pt:[.78,.20,.20]},
 grammar:{t:3,L:[.84,.42,.40],Pt:[.80,.20,.26],c:'n'},
 games:{t:5,L:[.82,.40,.40],Pt:[.80,.20,.26]},
 'ai-chat':{t:0,L:[.82,.40,.46],Pt:[.78,.21,.30]},
 profile:{t:3,L:[.84,.42,.46],Pt:[.80,.22,.30],c:'u'},
 club:{t:3,L:[.86,.40,.36],Pt:[.80,.20,.24],c:'n'},
 chess:{t:1,L:[.84,.42,.38],Pt:[.80,.20,.24]},
 _:{t:2,L:[.84,.44,.36],Pt:[.80,.22,.24]}};
var ICE={u:[.58,.84,.88],n:[.22,.40,.95]};
var SCALES=[1,.80,.64,.50,.40];

var cv=null,gl=null,pgM=null,UM={},raf=0,t0=0,last=0,alive=false,scroll=false,sT=0,view='dashboard',cur={x:.8,y:.3,r:.3,t:0,a:0,m:0,ca:ICE.u,key:''},tgt=null,cam=[0,0],camT=[0,0],pw=0,ph=0,failed=false,spin=Math.random()*6,sci=0,ema=17,lastTick=0,frozen=false,frozenN=0,settle=0,fcount=0,nebTex=null,nebFb=null,nebW=0,nebH=0,nebAsp=0,nebDone=false,TX={},texKey={A:'',B:'',C:''},texLoad={};
/* the 4096 px Earth only on a computer (mouse): a phone or tablet shares its graphics memory with the whole page, and the 2048 px Earth is just as sharp at that size */
function fine(){try{return matchMedia('(pointer:fine)').matches&&!matchMedia('(any-pointer:coarse)').matches}catch(e){return false}}
function strong(){try{return (navigator.deviceMemory||4)>=4&&(navigator.hardwareConcurrency||4)>=6}catch(e){return false}}
/* the canvas is sized to the large viewport (CSS 100lvh), so the browser bar hiding or showing never stretches or moves it */
var fresh=0,cW=0,cH=0,ro=null,clock=0,bgTex=null,bgFb=null,bgW=0,bgH=0,bgDirty=true,noFb=false;
/* until the observer reports, screen size stands in: reading innerWidth here would force an early layout of the whole page */
function VW(){return cW||(ro?screen.width:innerWidth)}function VH(){return cH||(ro?screen.height:innerHeight)}
/* the canvas size comes from a ResizeObserver, delivered after layout: reading it never forces a layout */
function watchSize(){if(ro||!cv||!window.ResizeObserver)return;ro=new ResizeObserver(function(en){var r=en[0].contentRect,w=Math.round(r.width),h=Math.round(r.height);if(!w||!h||(w===cW&&h===cH))return;if(cW&&w===cW&&Math.abs(h-cH)<cH*.3)return;/* only the browser bar moved: keep the sky as it is */cW=w;cH=h;size();tgt=null;if(SM&&!alive){sDirty=true;sync()}});ro.observe(cv)}
function weak(){try{var m=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;return m<=2||c<=1}catch(e){return false}}
function spaceOn(){return H.classList.contains('th-space')}
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){try{console.warn('[gl-space]',gl.getShaderInfoLog(o))}catch(e){}return null}return o}
/* with KHR_parallel_shader_compile the driver compiles in the background: nothing here waits for it, the frame loop polls until it is done, so a slow GPU never freezes the page at start */
var PSC=null,ready=true;
/* reduced motion (also switched on by Android's 'remove animations' and battery saver): the same sky is drawn once, still, and redrawn only when the section or the size changes */
var SM=false,stillT=0,nebOK=false,sDirty=false;
function rmOn(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function progBg(fsrc){var vs=gl.createShader(gl.VERTEX_SHADER),fs=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(vs,VS);gl.shaderSource(fs,fsrc);gl.compileShader(vs);gl.compileShader(fs);var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);p._s=[vs,fs];return p}
function locs(){['R','T','CAM','P','PA','CA','PM','MO','uN','uA','uB','uC','uBG','MODE','RK','RON','SG','LD'].forEach(function(n){UM[n]=gl.getUniformLocation(pgM,n)})}
function prog(fsrc){var vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,fsrc);if(!vs||!fs)return null;var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)?p:null}
function mount(){
 var bg=D.getElementById('lr-bg');if(!bg)return false;
 if(cv&&cv.parentNode===bg)return true;
 cv=D.createElement('canvas');cv.className='lr-gl';cv.setAttribute('aria-hidden','true');drawnN=0;H.classList.remove('gl-drawn');cv.style.opacity='0';/* shown (faded in) once its first picture is drawn: never a black box */bg.insertBefore(cv,bg.firstChild);
 try{gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'default',preserveDrawingBuffer:false});}catch(e){gl=null}
 if(!gl){fail();return false}
 try{var pf=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!pf||pf.precision<1){fail();return false}}catch(e){}
 try{PSC=gl.getExtension('KHR_parallel_shader_compile')}catch(e){PSC=null}
 try{LODX=gl.getExtension('EXT_shader_texture_lod')}catch(e){LODX=null}try{MAXT=gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048}catch(e){MAXT=2048}
 pgM=PSC?progBg(fsSrc()):prog(fsSrc());if(!pgM&&LODX){LODX=null;pgM=prog(fsSrc())}if(!pgM){fail();return false}ready=!PSC;
 var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 if(ready)locs();
 cv.addEventListener('webglcontextlost',function(e){e.preventDefault();stop();fail();lostN++;if(lostN<4)setTimeout(function(){if(!held&&D.visibilityState==='visible')hold(false)},2500)});
 sci=weak()?2:0;watchSize();size();return true}
function fail(){failed=true;alive=false;H.classList.remove('gl-space','gl-drawn');try{if(cv&&cv.parentNode)cv.parentNode.removeChild(cv)}catch(e){}cv=null;gl=null;try{if(ro)ro.disconnect();ro=null;window.LRSPACE&&window.LRSPACE.heroNow&&window.LRSPACE.heroNow()}catch(e){}}
function size(){if(!cv)return;if(ro&&!cW)return;
 var dpr=Math.min(window.devicePixelRatio||1,strong()?2:1.5),k=(SM?1:SCALES[Math.min(sci,SCALES.length-1)])*dpr,w=VW()*k,h=VH()*k,mx=SM?1.6e6:weak()?.4e6:(strong()?1.6e6:1e6); /* a still picture is drawn once, so it can be sharp */
 if(w*h>mx){var f=Math.sqrt(mx/(w*h));w*=f;h*=f}
 w=Math.max(160,Math.round(w));h=Math.max(160,Math.round(h));
 if(w!==pw||h!==ph){pw=w;ph=h;cv.width=w;cv.height=h;gl.viewport(0,0,w,h);fresh=2}
 nebDone=false;bgDirty=true}
function renderNebula(){
 nebDone=true;if(nebTex)try{gl.deleteTexture(nebTex)}catch(e){}nebTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,nebTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([2,3,6]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 var im=new Image();im.onload=function(){if(!gl||!nebTex)return;try{gl.bindTexture(gl.TEXTURE_2D,nebTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);bgDirty=true;nebOK=true}catch(e){}};im.onerror=function(){nebOK=true};
 try{im.src=window.LRTEX.neb}catch(e){}}
function getTex(key,cb){
 if(TX[key]){cb();return}
 var src=window.LRTEX&&(window.LRTEX[srcKey(key)]||window.LRTEX[key]);if(!src){cb(true);return}
 if(texLoad[key]){texLoad[key].push(cb);return}
 texLoad[key]=[cb];var im=new Image();
 var up=function(){if(!gl)return;var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  var mip=!!LODX&&(key==='earth'||key==='eaux');if(mip){gl.getError();gl.generateMipmap(gl.TEXTURE_2D);if(gl.getError()!==gl.NO_ERROR)mip=false}if(key==='earth')TW.A=im.naturalWidth||2048;if(key==='eaux')TW.B=im.naturalWidth||1024;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,key==='ring'?gl.CLAMP_TO_EDGE:gl.REPEAT);
  TX[key]=t;var q=texLoad[key];texLoad[key]=null;q.forEach(function(f){f()})};
 var safe=function(){try{up()}catch(e){im.onerror()}};im.onload=function(){if(im.decode)im.decode().then(safe,safe);else safe()};
 im.onerror=function(){var q=texLoad[key];texLoad[key]=null;q.forEach(function(f){f(true)})};
 im.src=src}
/* sharp Earth: NASA Blue Marble for the current month (real snow and seasons) with faint country borders, 4096 px on capable devices, 2048 px elsewhere; the old small files stay for the opening film */
function srcKey(k){if(k==='earth'){var mo=('0'+(new Date().getUTCMonth()+1)).slice(-2);return 'e'+mo+((LODX&&MAXT>=4096&&strong()&&fine())?'h':'m')}if(k==='eaux')return 'eauxhd';return k}
function keysFor(t,c){
 if(t===0)return{A:'earth',B:'eaux',C:'moon'};
 if(t===1)return{A:'jupiter',B:'',C:'moon'};
 if(t===2)return{A:'saturn',B:'ring',C:'moon'};
 if(t===3)return{A:c==='n'?'neptune':'uranus',B:'',C:'moon'};
 if(t===5)return{A:'',B:'',C:'moon'};
 return{A:'mars',B:'',C:'moon'}}
var wantKey='',readyKey='';
function ensureTex(t,c){
 var k=keysFor(t,c),id=[k.A,k.B,k.C].join('|');if(id===wantKey)return;wantKey=id;readyKey='';
 var need=[k.A,k.B,k.C].filter(Boolean),left=need.length,bad=false;
 need.forEach(function(n){getTex(n,function(e){if(e)bad=true;if(--left===0&&wantKey===id&&!bad){readyKey=id;texKey=k}})})}
function bindTex(){
 var k=texKey;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,TX[k.A]||nebTex);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,(k.B&&TX[k.B])||nebTex);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,TX.moon||nebTex);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,nebTex)}
function target(){
 var v=D.body&&D.body.dataset.view||'dashboard';view=v;var d=V[v]||V._,land=VW()>=VH()*1.05,p=land?d.L:d.Pt,asp=VW()/VH();
 var sat=d.t===2,rr=land?(sat?.19:.27):Math.min(asp*(sat?.20:.34),.23);var xx=asp*.5,yy=land?.52:.56;tgt={t:d.t,c:d.c||'u',x:xx,y:yy,r:rr,m:d.m?1:0,ca:ICE[d.c||'u']};ensureTex(tgt.t,tgt.c)}
function lerp(a,b,k){return a+(b-a)*k}
function lg2(v){return Math.max(0,Math.log(v)/Math.LN2)}
/* the point on Earth where the Sun is overhead right now (NOAA low-precision formulas, about 0.1 degree): latitude = declination, longitude from the Sun's right ascension and Greenwich sidereal time. Returned in the globe's own frame */
var sgC=null,sgT=0;function sunGeo(){var now=Date.now();if(sgC&&now-sgT<20000)return sgC;sgT=now;var n=(now-946728000000)/864e5,R=Math.PI/180;
 var L=(280.460+.9856474*n)%360,g=((357.528+.9856003*n)%360)*R,lam=(L+1.915*Math.sin(g)+.020*Math.sin(2*g))*R,eps=(23.439-4e-7*n)*R;
 var dec=Math.asin(Math.sin(eps)*Math.sin(lam)),ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam)),gmst=((280.46061837+360.98564736629*n)%360)*R;
 var lon=ra-gmst;lon=Math.atan2(Math.sin(lon),Math.cos(lon));sgC=[Math.cos(dec)*Math.cos(lon),Math.sin(dec),-Math.cos(dec)*Math.sin(lon)];return sgC}
/* the globe starts turned so its sunlit side faces the viewer (lit from the upper left, like the other planets); it then turns on its own */
function faceSpin(){try{var g=sunGeo(),t=-.41,ct=Math.cos(t),st=Math.sin(t),want=[-.30,.18,.94],best=0,bv=-9;
 for(var i=0;i<360;i+=2){var a=i*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  /* columns of rotY(a)*rotZ(t), as the shader builds them; the Sun in view space is SG dotted with each column */
  var c0=[c*ct,st,-s*ct],c1=[-c*st,ct,s*st],c2=[s,0,c];
  var v=[g[0]*c0[0]+g[1]*c0[1]+g[2]*c0[2],g[0]*c1[0]+g[1]*c1[1]+g[2]*c1[2],g[0]*c2[0]+g[1]*c2[1]+g[2]*c2[2]];
  var d=v[0]*want[0]+v[1]*want[1]+v[2]*want[2];if(d>bv){bv=d;best=a}}
 return best/2.68}catch(e){return Math.random()*6}}
spin=faceSpin();
window.LRSUN=function(){var s=sunGeo();return {lat:Math.asin(s[1])*57.2958,lon:Math.atan2(-s[2],s[0])*57.2958}};
function h11(p){p=p*.1031;p-=Math.floor(p);p*=p+33.33;p*=p+p;return p-Math.floor(p)}
function fmod(a,b){return a-b*Math.floor(a/b)}
var RKA=new Float32Array(64);
function rockPos(T,cx,cy,asp){
 for(var i=0;i<16;i++){var f=i>11?1:0,id=f?(i-12)+40:i;
  var sz=(.006+h11(id*5.7)*.016)*(1+f*1.2),sp=(.003+h11(id*1.9)*.007)*(1+f*2);
  RKA[i*4]=fmod(h11(id*7.3)*(asp+.6)+T*sp+cx*.05*(1+f),asp+.6)-.3;
  RKA[i*4+1]=.08+h11(id*3.1)*.84+Math.sin(T*.05+id)*.02+cy*.05*(1+f);
  RKA[i*4+2]=sz;RKA[i*4+3]=id}
 return RKA}
/* the stars and nebula never move, so they are drawn once into a texture; each frame then only shades the planet and rocks */
function bakeBg(){
 bgDirty=false;if(noFb)return;
 try{
  if(!bgTex||bgW!==pw||bgH!==ph){
   if(bgTex)gl.deleteTexture(bgTex);if(bgFb)gl.deleteFramebuffer(bgFb);
   bgTex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,bgTex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,pw,ph,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   bgFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,bgFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,bgTex,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);noFb=true;return}
   bgW=pw;bgH=ph;gl.activeTexture(gl.TEXTURE0)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,bgFb);gl.viewport(0,0,pw,ph);
  gl.useProgram(pgM);bindTex();gl.uniform1i(UM.uN,0);gl.uniform1i(UM.uBG,4);
  gl.uniform2f(UM.R,pw,ph);gl.uniform1f(UM.T,0);gl.uniform2f(UM.CAM,0,0);gl.uniform1f(UM.MODE,0);gl.uniform1f(UM.PM,0);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,nebTex);gl.activeTexture(gl.TEXTURE0); /* never sample the texture being drawn into */
  gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,pw,ph);
 }catch(e){noFb=true;try{gl.bindFramebuffer(gl.FRAMEBUFFER,null)}catch(x){}}}
/* after 15 s with no touch, key or wheel the sky is only drifting, so it is drawn at ~15 fps instead of 25: the same motion, about 40% less GPU and battery */
var lastIn=performance.now();['pointerdown','keydown','wheel','touchstart'].forEach(function(e){D.addEventListener(e,function(){lastIn=performance.now()},{passive:true,capture:true})});
function frame(ts){
 raf=0;if(!alive||!gl)return;
 raf=requestAnimationFrame(frame);
 var td=ts-lastTick;lastTick=ts;
 /* while the page scrolls or is touched the planet keeps turning, only drawn a little less often, so the page stays smooth */
 if(fresh)fresh--;
 if(!pw)return;
 if(!ready){if(!gl.getProgramParameter(pgM,PSC.COMPLETION_STATUS_KHR))return;ready=true;
  if(!gl.getProgramParameter(pgM,gl.LINK_STATUS)&&LODX){/* a driver that lists the mip extension but will not compile it: build the plain shader instead */LODX=null;pgM=progBg(fsSrc());ready=false;return}
  if(!gl.getProgramParameter(pgM,gl.LINK_STATUS)){try{pgM._s.forEach(function(o){if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn('[gl-space]',gl.getShaderInfoLog(o))})}catch(e){}stop();fail();return}
  locs();last=ts;ema=17;return}
 var gap=ts-last,idle=ts-lastIn>15000;if(!SM&&gap<(idle||slowF?66:scroll?50:sci>=2?48:40))return;var dt=SM?0:Math.min(idle?.09:.05,gap/1000);last=ts;
 /* hidden, or fully covered by the opening film: nothing to draw, so the film gets the whole graphics chip */
 if(D.hidden||openShow())return;
 /* a full-screen app (Club, Tutor, Dictionary) covers the sky: keep the last picture and leave the frame to the app */
 if(H.classList.contains('lrc-full')||H.classList.contains('lt-full')||H.classList.contains('dz-full')||COVER.test(H.className)){last=ts;return}
 clock+=dt;var T=clock+spin*20;
 var nv=D.body&&D.body.dataset.view||'dashboard';if(nv!==view||!tgt){var first=!tgt&&!qEnd;target();settle=ts+2500;fcount=0;ema=17;if(first)qEnd=ts+14000}
 /* away from the hub the sky is only a backdrop: once the planet has settled, keep the last picture instead of redrawing it 25 times a second (every glass panel above it was re-blurred each time) */
 if(nv!=='dashboard'&&!SM){var fk=readyKey+'|'+tgt.t+'|'+tgt.c+'|'+pw+'x'+ph+'|'+nebDone;if(fk!==frzK){frzK=fk;settle=Math.max(settle,ts+2500)}else if(ts>settle&&!bgDirty){last=ts;return}}else frzK='';
 if(!nebDone)renderNebula();
 var k=Math.min(1,dt*3.2),key=[tgt.t,tgt.c].join();
 if(key!==cur.key){cur.a=Math.max(0,cur.a-dt*3.2);if(cur.a<=.01){cur.key=key;cur.t=tgt.t;cur.x=tgt.x;cur.y=tgt.y;cur.r=tgt.r;cur.m=tgt.m;cur.ca=tgt.ca}}
 else{var ok=readyKey&&readyKey===wantKey;cur.a=ok?Math.min(1,cur.a+dt*1.6):Math.max(0,cur.a-dt*3.2);cur.x=lerp(cur.x,tgt.x,k);cur.y=lerp(cur.y,tgt.y,k);cur.r=lerp(cur.r,tgt.r,k);cur.m=tgt.m;cur.ca=tgt.ca}
 var still=false;if(SM){var got=readyKey&&readyKey===wantKey,late=ts-stillT>3000;cur.key=key;cur.t=tgt.t;cur.x=tgt.x;cur.y=tgt.y;cur.r=tgt.r;cur.m=tgt.m;cur.ca=tgt.ca;cur.a=got?1:0;cam[0]=camT[0];cam[1]=camT[1];still=(got||late)&&(nebOK||late)}
 cam[0]=lerp(cam[0],camT[0],Math.min(1,dt*2));cam[1]=lerp(cam[1],camT[1],Math.min(1,dt*2));
 var dr=Math.sin(T*.05)*.16,dr2=Math.cos(T*.037)*.12;
 if(bgDirty)bakeBg();
 gl.useProgram(pgM);bindTex();if(!noFb){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,bgTex);gl.activeTexture(gl.TEXTURE0)}
 gl.uniform1i(UM.uN,0);gl.uniform1i(UM.uA,1);gl.uniform1i(UM.uB,2);gl.uniform1i(UM.uC,3);gl.uniform1i(UM.uBG,4);gl.uniform1f(UM.MODE,noFb?2:1);
 gl.uniform2f(UM.R,pw,ph);gl.uniform1f(UM.T,T);gl.uniform2f(UM.CAM,cam[0]+dr,cam[1]+dr2);var rk=rockPos(T,cam[0]+dr,cam[1]+dr2,pw/ph);gl.uniform4fv(UM.RK,rk);gl.uniform1f(UM.RON,0);
 gl.uniform4f(UM.P,cur.x,cur.y,cur.r,cur.t);gl.uniform3f(UM.PA,[-.41,-.05,-.47,-.12,-.44][cur.t]||-.3,spin,0);
 var sg=sunGeo();gl.uniform3f(UM.SG,sg[0],sg[1],sg[2]);var rpx=Math.max(8,cur.r*ph);gl.uniform2f(UM.LD,lg2(TW.A/(6.2832*rpx)),lg2(TW.B/(6.2832*rpx)));
 gl.uniform3f(UM.CA,cur.ca[0],cur.ca[1],cur.ca[2]);gl.uniform1f(UM.PM,cur.a);gl.uniform1f(UM.MO,cur.m);
 gl.drawArrays(gl.TRIANGLES,0,3);
 /* rocks are small: the full scene is redrawn only inside each rock's box, with rocks switched on */
 gl.uniform1f(UM.RON,1);gl.enable(gl.SCISSOR_TEST);
 for(var ri=0;ri<16;ri++){var hx=Math.ceil(rk[ri*4+2]*ph*1.7)+2,bx=Math.round(rk[ri*4]*ph),by=Math.round(rk[ri*4+1]*ph);
  if(bx+hx<0||bx-hx>pw||by+hx<0||by-hx>ph)continue;gl.scissor(bx-hx,by-hx,hx*2,hx*2);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.disable(gl.SCISSOR_TEST);
 if(!drawnN++&&cv){cv.style.opacity='';H.classList.add('gl-drawn')}/* the still space picture underneath is hidden only now, so there is never a moment with no sky */
 if(SM){if(still){stop()}return}
 /* adaptive quality: lower the resolution (and finally give up) if frames are slow */
 /* only in the first seconds, so the picture never changes sharpness later; a slow device then simply draws fewer frames, the planet never stops */
 if(!scroll&&ts>settle&&!slowF){ema=ema*.92+Math.min(td,120)*.08;if(++fcount>=40){fcount=0;if(ema>30){if(ts<qEnd&&sci<(weak()?SCALES.length-1:2)){sci++;size();ema=17}else slowF=true}}}}
var held=false,lostN=0,slowF=false,qEnd=0,drawnN=0,frzK='',COVER=/(^|\s)(?!lr-open)[a-z0-9-]+-(lock|full|run)(?=\s|$)|(^|\s)(lab-on|cn-on|gv-open|dp-open)(?=\s|$)/;
/* while the opening show runs, the sky is not even set up: the tablet's graphics memory is the show's alone (too little memory made the screen flicker). It starts under the finished picture, just before the show fades. */
function openShow(){return H.classList.contains('lr-open-on')&&!H.classList.contains('lr-open-pre')}D.addEventListener('visibilitychange',function(){if(D.visibilityState==='visible'&&failed&&lostN&&lostN<6&&!held)setTimeout(function(){hold(false)},400)});
function start(){if(alive||failed||frozen||held)return;if(!mount())return;alive=true;stillT=performance.now();H.classList.add('gl-space');t0=0;last=0;target();size();raf=requestAnimationFrame(frame)}
function stop(){alive=false;if(raf)cancelAnimationFrame(raf);raf=0}
function sync(){
 if(failed||held||openShow())return;
 if(frozen&&frozenN<6&&D.body&&(D.body.dataset.view||'dashboard')!==view){frozen=false;ema=17;fcount=0}
 SM=rmOn()||weak();var want=spaceOn();
 if(SM&&want&&!alive&&cv&&cv.parentNode&&H.classList.contains('gl-space')&&view===(D.body&&D.body.dataset.view||'dashboard')&&!sDirty)return;
 sDirty=false;
 if(want&&!alive)start();else if(!want&&(alive||H.classList.contains('gl-space'))){stop();H.classList.remove('gl-space')}
 if(want&&alive&&cv&&!cv.parentNode)mount()}
addEventListener('scroll',function(){scroll=true;clearTimeout(sT);sT=setTimeout(function(){scroll=false},220)},{passive:true,capture:true});function busy(ms){scroll=true;clearTimeout(sT);sT=setTimeout(function(){scroll=false},ms||450)}addEventListener('pointerdown',function(){busy(650)},{passive:true,capture:true});addEventListener('keydown',function(){busy(300)},{passive:true,capture:true});
addEventListener('resize',function(){if(ro)return;var w=innerWidth,h=innerHeight;if(w===cW&&Math.abs(h-cH)<cH*.2)return;cW=w;cH=h;size();tgt=null});
D.addEventListener('visibilitychange',function(){if(!D.hidden){last=0;ema=17;fcount=0}});
/* background never reacts to touch, scroll, mouse or tilt: it turns on its own */
new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['class']});
try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(){SM=rmOn()||weak();if(cv)size();sDirty=true;sync()})}catch(e){}
function watchView(){if(D.body)new MutationObserver(sync).observe(D.body,{attributes:true,attributeFilter:['data-view']});else setTimeout(watchView,300)}watchView();
/* a full-screen game takes the GPU: the sky stops while it runs, and comes back fresh afterwards (even if the browser dropped its context) */
function hold(on){if(on){held=true;stop();return}held=false;failed=false;frozen=false;frozenN=0;fcount=0;ema=17;scroll=false;try{sci=weak()?2:0}catch(e){sci=0}pw=0;ph=0;if(cv&&!gl){try{cv.parentNode&&cv.parentNode.removeChild(cv)}catch(e){}cv=null}sync();if(cv)try{size()}catch(e){}}
window.LRGL={drawn:function(){return failed||!alive||drawnN>0},hold:hold,rocks:function(){return {a:Array.from(RKA),pw:pw,ph:ph}},on:function(){return alive&&!failed},start:sync,busy:busy};
if(D.readyState==='complete')setTimeout(sync,200);else addEventListener('load',function(){setTimeout(sync,200)});
})();
