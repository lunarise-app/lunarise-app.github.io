/* ===== LunaRise opening: "Through the icon" =====
   1. The logo first: the app icon (the same picture, size and place as the phone's launch screen) breathes, a
      gloss of light sweeps across it, a gold orbit is drawn around it and its little star twinkles.
   2. The icon opens like a window: its rounded frame grows to fill the screen, and the picture inside it (the
      golden crescent over the curve of the Earth) becomes the real scene as we fly through, stars rushing past.
   3. The Sun breaks over the Earth's rim (rays, a long lens streak), an eclipse ring flashes around the Moon, the
      star flashes, and the name rises letter by letter in silver and gold.
   4. When the app is ready the camera flies into the Moon and the app is there.

   Light by design: one full-screen picture worked out on the graphics chip from the time alone, drawn at a
   reduced resolution and lowered further by itself on a slow phone, at most 60 frames a second, in a Web Worker
   so the page loading underneath never makes it stutter. Old or slow devices and "reduce motion" get a calm
   CSS version with the same logo moment.

   The same file runs twice: on the page (the layer, the words, the timing) and as the worker that draws. */
(function () {
    'use strict';
    const WK = typeof document === 'undefined';

    /* ---------- the timeline (seconds) ---------- */
    const T_MIN_EXIT = 3.55, T_EXIT = .56, T_MAX = 15, T_SKIP = 2.6;
    const T_QUICK = 1.95;   // opened again in the same visit: start with the icon already opened into the scene

    /* ---------- where things sit on screen (shared by the page and the worker, CSS pixels from the centre) ---------- */
    const layout = (vw, vh) => {
        const m = Math.min(vw, vh);
        const rm = Math.max(50, Math.min(128, m * .16));              // the Moon's radius
        const my = -Math.min(vh * .1, rm * .78);                       // the Moon's centre (above the middle)
        return { rm, my, hy: my + rm * 1.62 };                         // hy: the top of the Earth's horizon
    };

    /* =====================================================================================================
       WORKER: the picture
       ===================================================================================================== */
    const VS = `attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
    const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uT,uX,uRm,uMy,uHy,uS,uQ;uniform vec2 uR;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){if(float(i)>=uQ)break;s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}
float cl(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ss(float a,float b,float x){return cl((x-a)/(b-a));}   /* a plain ramp that also works with a > b */
/* a soft crater: darker floor, a lit rim on the side facing the Sun */
float crater(vec2 q,vec2 c,float rad){float d=length(q-c)/rad;return -.2*ss(1.,.55,d)+.12*exp(-sq((d-1.)*5.))*cl(.5+(q.y-c.y)/rad);}
float eo(float x){x=cl(x);return 1.-(1.-x)*(1.-x)*(1.-x);}
float eio(float x){x=cl(x);return x<.5?4.*x*x*x:1.-(1.-x)*(1.-x)*(1.-x)*4.;}
/* one layer of stars: a soft round dot in some cells of a grid, each twinkling at its own pace */
float starL(vec2 p,float cell,float keep,float sz){
 vec2 g=p/cell,i=floor(g),f=fract(g);float r=h21(i);if(r>keep)return 0.;
 vec2 o=vec2(h21(i+7.13),h21(i+3.71))*.8+.1;float d=length(f-o)*cell;
 float rad=sz*(.55+fract(r*91.7));float b=cl(1.-d/rad);
 return b*b*(.55+.45*sin(uT*(1.3+fract(r*37.)*3.)+r*80.))*(.45+fract(r*53.)*.9);}
float stars(vec2 p){return starL(p,23.,.16,1.25)+starL(p+311.,41.,.22,1.7)*1.2+starL(p+97.,77.,.24,2.3)*1.5;}
/* the timeline (seconds): the icon alone, the icon opens like a window, the Sun rises, the ring flashes */
const float TP=1.0,TE=1.95,TS=1.95,TF=2.5,TR=2.62;
void main(){
 float t=uT;
 vec2 p=(gl_FragCoord.xy/uS-.5*uR);p.y=-p.y;                          /* CSS pixels from the centre, y down */
 /* k: 0 = exactly the picture inside the app icon (150 px, centred), 1 = the full scene */
 float k=eio((t-TP)/(TE-TP));
 float r=mix(31.,uRm,k);vec2 mc=vec2(0.,mix(-10.,uMy,k));
 float R1=max(uR.x,uR.y)*1.9,R=160.*pow(R1/160.,sqrt(k));
 float hy=mix(27.5,uHy,k);
 /* the way out: the camera flies into the Moon */
 float x2=uX*uX;p=mc+(p-mc)/(1.+x2*7.);
 /* passing through the icon: a rush of stars */
 float warp=sin(cl((t-TP)/(TE-TP))*3.14159);
 vec2 sp=p/mix(.5,1.,k)+vec2(0.,t*-4.);
 /* sky: the icon's violet, deepening into space with a faint moving nebula */
 vec3 skyI=mix(vec3(.098,.082,.29),vec3(.11,.09,.33),cl((p.y+75.)/150.));
 vec3 skyD=mix(vec3(.010,.014,.040),vec3(.035,.030,.090),cl((p.y+uR.y*.5)/uR.y));
 vec3 col=mix(skyI,skyD,k);
 float nb=fbm(sp/250.+vec2(t*.02,0.))*fbm(sp/120.+vec2(3.1,1.7));
 col+=(vec3(.20,.13,.42)*nb*nb*.55+vec3(.05,.12,.28)*smoothstep(.25,.7,nb)*.35)*k;
 float st=0.;
 if(warp>.02){for(int j=0;j<6;j++){st+=stars(sp*(1.-warp*.05*float(j)));}st/=mix(1.,4.,cl(warp*1.5));}
 else st=stars(sp);
 col+=vec3(.82,.88,1.)*st*mix(.55,1.,k)*(1.+warp*.8);
 /* the Earth */
 vec2 pc=vec2(0.,hy+R);float d=length(p-pc)-R;
 vec2 sunP=vec2(0.,hy-1.);
 float sun=eo((t-TS)/.5)*(1.+1.1*exp(-sq((t-TF)/.3)));
 vec2 ds=p-sunP;float ls=length(ds);
 /* the atmosphere: lavender like the icon's rim, then a thin bright blue edge brightest toward the Sun */
 float side=mix(1.,.35+.95*exp(-abs(p.x)/(uR.x*.42))*(.35+sun),k);
 vec3 rimC=mix(vec3(.66,.58,1.),vec3(.42,.68,1.),k);
 vec3 atm=(exp(-max(d,0.)/mix(5.,14.,k))*rimC*1.15+exp(-max(d,0.)/mix(22.,85.,k))*vec3(.40,.30,.95)*.42)*side;
 float up=ss(2.,-14.,p.y-sunP.y);
 float ang=atan(ds.x,-ds.y);
 float rays=pow(vn(vec2(ang*9.,t*.35)),4.)*.9+pow(vn(vec2(ang*21.+5.,-t*.25)),6.)*.6;
 vec3 sky=col+atm*step(0.,d);
 sky+=sun*(vec3(1.,.86,.64)*exp(-ls/24.)*1.5
          +vec3(1.,.55,.28)*exp(-length(ds*vec2(.5,1.))/150.)*.38
          +vec3(.62,.75,1.)*exp(-abs(ds.y)/2.)*exp(-abs(ds.x)/(uR.x*.5))*.95
          +vec3(1.,.72,.45)*rays*exp(-ls/(uR.y*.26))*up*.2);
 float dd=-d;float de=max(dd,0.);
 vec3 groundI=vec3(.16,.13,.42)*(1.-cl(de/60.)*.35);
 vec3 ground=vec3(.012,.018,.045)+vec3(.30,.50,1.)*exp(-de/9.)*.9*side+vec3(.28,.20,.62)*exp(-de/70.)*.28*side;
 ground+=vec3(1.,.6,.3)*exp(-length(ds*vec2(.35,1.))/90.)*sun*.45*step(0.,dd);
 vec2 cf=p/3.;vec2 cg=floor(cf);float city=step(.992,h21(cg+floor(R1)))*cl(1.-length(fract(cf)-.5)*2.2)*ss(240.,30.,dd)*smoothstep(8.,30.,dd)*smoothstep(.35,.7,fbm(p/45.));
 ground+=vec3(1.,.8,.5)*city*.8*eo((t-2.2)/.8);
 ground=mix(groundI+rimC*exp(-de/4.)*.6,ground,k);
 col=mix(sky,ground,ss(.8,-.8,d));
 /* the Moon: the icon's crescent, liquid gold; its dark side is the icon's sky at first, then faintly lit by the Earth */
 vec2 q=(p-mc)/r;float lq=length(q);
 float aa=1.6/r;float disc=ss(aa,-aa,lq-1.);
 float cut=smoothstep(-aa*2.5,aa*2.5,length(q-vec2(.43,-.38))-.9);
 vec3 gold=mix(vec3(1.,.93,.62),vec3(1.,.6,.12),cl(q.y*.55+q.x*.25+.5));
 gold*=(.9+.2*fbm(q*3.2+4.)*k)*(1.+.55*exp(-max(1.-lq,0.)*9.)*cut);
 /* in the full scene the Moon becomes a sphere: lit from the Sun below, with soft craters */
 vec3 nrm=vec3(q,sqrt(max(1.-lq*lq,0.)));
 float lit=.62+.48*max(dot(nrm,normalize(vec3(-.35,.75,.55))),0.);
 float cr=crater(q,vec2(-.55,.25),.22)+crater(q,vec2(-.2,.62),.16)+crater(q,vec2(-.72,-.18),.13)+crater(q,vec2(.05,.8),.1)+crater(q,vec2(-.45,.55),.08);
 gold*=mix(1.,lit*(1.+cr),k);
 vec3 dark=vec3(.028,.034,.075)*(1.+.5*sun)*(.8+.4*fbm(q*3.+1.))+vec3(.12,.16,.34)*exp(-max(1.-lq,0.)*12.)*.85;
 vec3 moon=mix(mix(col,dark,k),gold*(1.08+.12*sin(t*2.2)),cut);
 col=mix(col,moon,disc*smoothstep(-1.,1.,d));
 float glw=exp(-max(lq-1.,0.)*mix(5.,3.2,k))*(1.-disc)*mix(cut,1.,k)*mix(.7,1.,k);
 col+=vec3(1.,.74,.38)*glw*.42+vec3(.55,.42,1.)*exp(-max(lq-1.,0.)*.9)*(1.-disc)*.10*k;
 /* the eclipse ring flashes and spreads */
 float tr=t-TR;
 if(tr>0.){float rr=r*(1.18+tr*1.25);float rg=exp(-sq((length(p-mc)-rr)/(1.6+tr*9.)))*exp(-tr*2.4);
  col+=vec3(1.,.9,.72)*rg*1.6;}
 /* the icon's four-pointed star, by the crescent's tip: it twinkles, and flashes with the ring */
 vec2 sx=(p-(mc+vec2(1.26,-1.)*r))*(31./r);
 float sk=(.8+.2*sin(t*5.))*(1.+1.2*exp(-sq((t-TR-.1)/.18)));
 float spark=exp(-abs(sx.x)*.7)*exp(-abs(sx.y)*.19)+exp(-abs(sx.y)*.7)*exp(-abs(sx.x)*.19)+exp(-length(sx)*.45)*.8;
 col+=vec3(1.,.95,.85)*spark*sk*.85;
 /* lens flare: soft ghosts along the line from the Sun through the middle of the screen, strongest at the flash */
 float fl=sun*(.35+exp(-sq((t-TF)/.35)));
 for(int g=0;g<3;g++){float fg=float(g);vec2 gp=sunP+vec2(.42,-1.)*uR.y*(.3+fg*.17);float gr=mix(16.,40.,fract(fg*.37+.2))*(1.+fg*.25);
  vec3 gc=g==0?vec3(1.,.7,.35):g==1?vec3(.35,.85,.9):vec3(.7,.5,1.);
  float gd=length(p-gp)/gr;col+=gc*(ss(1.,.7,gd)*.07+exp(-sq((gd-1.)*8.))*.05)*fl;}
 /* a shooting star crosses the sky */
 float mt=t-2.85;
 if(mt>0.&&mt<.6){vec2 dir=normalize(vec2(1.,.38));vec2 m0=vec2(-.42*uR.x,-.36*uR.y)+dir*mt*900.;
  vec2 dm=p-m0;float al=dot(dm,dir);float pr=length(dm-dir*al);float tail=exp(al/55.)*step(al,0.)+exp(-max(al,0.)*.6);
  col+=vec3(.9,.95,1.)*(exp(-pr*pr/1.4)*tail*1.2+exp(-dot(dm,dm)/30.)*1.5)*sin(mt/.6*3.14159);}
 col+=vec3(1.,.86,.66)*smoothstep(.35,1.,uX)*.55;
 col*=1.-.32*k*pow(length(p/uR),2.2);
 col=1.-exp(-col*1.35);
 col+=(h21(gl_FragCoord.xy+fract(t*7.3)*91.)-.5)/180.;
 gl_FragColor=vec4(col,1.);}`;

    function workerMain() {
        let gl = null, U = {}, vw = 0, vh = 0, dpr = 1, W = 0, H = 0, scl = 1, weak = false;
        let t0 = 0, last = 0, tJump = 0, exitAt = 0, running = false, done = false, hic = 0, slowRun = 0, lagRun = 0;
        const say = (k, x) => self.postMessage(Object.assign({ k }, x || {}));
        const tick = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
        let canvas = null;
        function build() {
            const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
            const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
            gl.bindAttribLocation(prog, 0, 'aP'); gl.linkProgram(prog);
            if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
            gl.useProgram(prog);
            ['uT', 'uX', 'uRm', 'uMy', 'uHy', 'uS', 'uQ', 'uR'].forEach((n) => U[n] = gl.getUniformLocation(prog, n));
            const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one triangle covers the screen
            gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
            gl.uniform1f(U.uQ, weak ? 3 : 4);
        }
        /* soft light needs few pixels: at most ~1.3 million (less on a weak phone), never above the screen's own */
        function resize() {
            const lay = layout(vw, vh);
            const sc = Math.min(dpr, 1.6, Math.sqrt((weak ? .75e6 : 1.3e6) / Math.max(1, vw * vh))) * scl;
            const w = Math.max(1, Math.round(vw * sc)), h = Math.max(1, Math.round(vh * sc));
            if (w !== W || h !== H) { W = w; H = h; canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
            gl.uniform2f(U.uR, vw, vh); gl.uniform1f(U.uS, w / Math.max(1, vw));
            gl.uniform1f(U.uRm, lay.rm); gl.uniform1f(U.uMy, lay.my); gl.uniform1f(U.uHy, lay.hy);
        }
        const draw = (t, x) => { gl.uniform1f(U.uT, t); gl.uniform1f(U.uX, x); gl.drawArrays(gl.TRIANGLES, 0, 3); };
        const frame = (now) => {
            if (done) return;
            if (!running) { tick(frame); return; }
            if (!t0) { t0 = now; last = now; }
            else if (now - last < 15.5) { tick(frame); return; }      // at most 60 frames a second
            const dt = now - last; last = now;
            if (dt > 220 && hic < 6) { hic++; t0 += dt - 33; }         // one busy moment pauses instead of jumping
            if (dt > 120) { if (++slowRun >= 10) say('slow'); } else slowRun = 0;
            /* a phone that keeps missing frames gets fewer pixels (twice at most) */
            if (dt > 40) { if (++lagRun >= 6 && scl > .5) { scl *= .72; lagRun = 0; W = 0; resize(); } } else lagRun = Math.max(0, lagRun - 1);
            const t = (now - t0) / 1000 + tJump;
            const x = exitAt ? Math.min(1, (now - exitAt) / (T_EXIT * 1000)) : 0;
            if (gl.isContextLost()) { say('fail'); done = true; return; }
            draw(t, x);
            if (x >= 1) { done = true; say('gone'); return; }
            tick(frame);
        };
        self.onmessage = (e) => {
            const m = e.data || {};
            try {
                if (m.k === 'init') {
                    vw = m.vw; vh = m.vh; dpr = m.dpr || 1; weak = !!m.weak; canvas = m.cv;
                    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance', desynchronized: true });
                    if (!gl) return say('fail');
                    /* a graphics chip without full precision would draw the large Earth wrongly: the calm version instead */
                    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
                    if (!hp || hp.precision === 0) return say('fail');
                    build(); resize();
                    tJump = m.quick ? T_QUICK : 0;
                    draw(tJump, 0);
                    tick(() => { say('ready'); tick(frame); });   // 'ready' once the first picture is on screen, so the icon never leaves an empty frame
                } else if (m.k === 'start') running = true;
                else if (m.k === 'size' && gl) { vw = m.vw; vh = m.vh; resize(); }
                else if (m.k === 'skip' && t0) { const t = (performance.now() - t0) / 1000 + tJump; if (t < T_SKIP) tJump += T_SKIP - t; }
                else if (m.k === 'exit' && !exitAt) exitAt = performance.now();
            } catch (err) { say('fail', { why: String(err && err.message || err).slice(0, 200) }); }
        };
    }
    if (WK) { workerMain(); return; }

    /* =====================================================================================================
       PAGE: the layer, the words, when to leave
       ===================================================================================================== */
    const D = document, H = D.documentElement, root = D.getElementById('lr-open');
    window.__lrOpenRun = 1;   // the page's safety net (app.html) sees the opening is running
    if (!root || !H.classList.contains('lr-open-on')) { if (root) root.remove(); return; }
    const SELF = (D.currentScript && D.currentScript.src) || '';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const quick = root.classList.contains('quick');
    let worker = null, started = 0, ended = false, leaving = false, skipAsked = false, skipT = quick ? T_QUICK : 0;

    const place = () => {
        const l = layout(innerWidth, innerHeight);
        root.style.setProperty('--rm', l.rm + 'px'); root.style.setProperty('--my', l.my + 'px'); root.style.setProperty('--hy', l.hy + 'px'); root.style.setProperty('--rs', (l.rm / 72).toFixed(3));
    };
    place();
    addEventListener('resize', place);

    const pageReady = () => { try { return typeof window.__lrPageReady === 'function' ? window.__lrPageReady() : D.readyState === 'complete'; } catch (e) { return true; } };
    const age = () => started ? (performance.now() - started) / 1000 + skipT : 0;

    function end() {
        if (ended) return; ended = true;
        try { if (worker) worker.terminate(); } catch (e) { } worker = null;
        try { root.remove(); } catch (e) { }
        H.classList.remove('lr-open-on');
        try { sessionStorage.setItem('lr_open', '1'); } catch (e) { }
        try { window.dispatchEvent(new Event('lr:open-done')); } catch (e) { }
    }
    function leave() {
        if (leaving || ended) return; leaving = true;
        if (worker) worker.postMessage({ k: 'exit' });
        root.classList.remove('wait'); root.classList.add('out');
        setTimeout(end, T_EXIT * 1000 + 160);
    }
    /* leave once the whole show has played (or was skipped) and the app underneath is ready; never later than T_MAX.
       If the show is over and the app is still loading, a thin light line at the bottom says it is still working. */
    function watch() {
        if (ended || leaving) return;
        const t = age(), ready = pageReady();
        if (started && (t >= T_MIN_EXIT || skipAsked) && ready) return leave();
        if (started && t >= T_MIN_EXIT + .5 && !ready) root.classList.add('wait');
        if (performance.now() > T_MAX * 1000) return leave();
        setTimeout(watch, 80);
    }
    function go() {
        if (started) return;
        started = performance.now();
        root.classList.add('go');
        /* the picture starts on the same frame as the CSS, so the window and the scene inside it stay together */
        requestAnimationFrame(() => { if (worker) worker.postMessage({ k: 'start' }); });
        watch();
    }
    /* the calm version: the icon rises into place, the ring and the name come in (CSS only) */
    function calm() {
        if (started) return;
        try { if (worker) worker.terminate(); } catch (e) { } worker = null;
        const c = root.querySelector('canvas'); if (c) c.remove();
        root.classList.remove('gl'); root.classList.add('calm'); go();
    }
    /* a tap or a key: leave now if the app is ready, otherwise jump to the end of the show */
    function skip() {
        if (!started || ended || age() < .7) return;
        if (pageReady()) return leave();
        skipAsked = true; root.classList.add('skip'); if (worker) worker.postMessage({ k: 'skip' });
        /* the CSS parts (logo, window, name) jump forward with the picture */
        const d = T_SKIP - age();
        if (d > 0) { try { root.getAnimations({ subtree: true }).forEach((a) => { if (a.currentTime != null) a.currentTime += d * 1000; }); } catch (e) { } skipT += d; }
    }
    root.addEventListener('pointerdown', skip);
    D.addEventListener('keydown', function k(e) { if (ended) return D.removeEventListener('keydown', k); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip(); });

    function scene() {
        if (!SELF || !window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) return false;
        const cv = D.createElement('canvas'); cv.className = 'lo-cv'; cv.setAttribute('aria-hidden', 'true');
        let off; try { off = cv.transferControlToOffscreen(); } catch (e) { return false; }
        const w = new Worker(SELF);
        const weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
        w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); calm(); };
        w.onmessage = (e) => {
            const m = e.data || {}; if (ended) return;
            if (m.k === 'ready') { root.classList.add('gl'); go(); }
            else if (m.k === 'fail') { if (m.why) console.warn('[opening]', m.why); if (!started) calm(); else leave(); }
            else if (m.k === 'slow') { /* a device too slow for the picture: finish quietly as soon as the app is ready */ skipAsked = true; }
            else if (m.k === 'gone') end();
        };
        root.insertBefore(cv, root.firstChild);
        w.postMessage({ k: 'init', cv: off, vw: innerWidth, vh: innerHeight, dpr: window.devicePixelRatio || 1, weak, quick }, [off]);
        worker = w;
        addEventListener('resize', () => { if (worker) worker.postMessage({ k: 'size', vw: innerWidth, vh: innerHeight }); });
        setTimeout(() => { if (!started) calm(); }, 1800);   // the picture never got going: the calm version instead
        return true;
    }
    let ok = false; if (!reduce) { try { ok = scene(); } catch (e) { ok = false; } }
    if (!ok) calm();
})();
