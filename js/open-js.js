/* ===== LunaRise opening: "Aurora" =====
   1. The logo first: in the dark a line of light draws the app icon's rounded frame, a bright comet running ahead
      of it; the icon develops inside, opening out from its Moon, and its little star flashes.
   2. The frame rings out and the icon melts away, but its golden crescent stays: the same Moon, the same size and
      place, now rising into a real night sky and growing.
   3. Northern lights sweep in from the left over dark mountains and a still lake that mirrors everything, ripples
      moving through the reflection. The crescent waxes to a full Moon, and the letters of the alphabet circle it.
   4. The letters are drawn into the Moon, the full Moon flashes and a ring of light spreads; the name appears in
      aurora green and gold, and the line under it types itself. When the app is ready the scene pushes in and fades.

   Light by design: one full-screen picture worked out on the graphics chip from the time alone, drawn at a
   reduced resolution and lowered further by itself on a slow phone, at most 60 frames a second, in a Web Worker
   so the page loading underneath never makes it stutter. Old or slow devices and "reduce motion" get a calm
   CSS version with the same logo moment.

   The same file runs twice: on the page (the layer, the words, the timing) and as the worker that draws. */
(function () {
    'use strict';
    const WK = typeof document === 'undefined';

    /* ---------- the timeline (seconds) ---------- */
    const T_MIN_EXIT = 3.65, T_EXIT = .56, T_MAX = 15, T_SKIP = 2.75;
    const T_QUICK = 1.6;    // opened again in the same visit: start with the logo moment already over

    /* ---------- where things sit on screen (shared by the page and the worker, CSS pixels from the centre) ---------- */
    const layout = (vw, vh) => {
        const m = Math.min(vw, vh);
        const rm = Math.max(46, Math.min(118, m * .15));              // the Moon's radius
        const my = -Math.min(vh * .13, rm * 1.05);                     // the Moon's centre (above the middle)
        return { rm, my, hy: my + rm * 2.1 };                          // hy: the lake's horizon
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
float eo(float x){x=cl(x);return 1.-(1.-x)*(1.-x)*(1.-x);}
float eio(float x){x=cl(x);return x<.5?4.*x*x*x:1.-(1.-x)*(1.-x)*(1.-x)*4.;}
float crater(vec2 q,vec2 c,float rad){float d=length(q-c)/rad;return -.16*ss(1.,.55,d)+.1*exp(-sq((d-1.)*5.))*cl(.5+(q.y-c.y)/rad);}
float starL(vec2 p,float cell,float keep,float sz){
 vec2 g=p/cell,i=floor(g),f=fract(g);float r=h21(i);if(r>keep)return 0.;
 vec2 o=vec2(h21(i+7.13),h21(i+3.71))*.8+.1;float d=length(f-o)*cell;
 float rad=sz*(.55+fract(r*91.7));float b=cl(1.-d/rad);
 return b*b*(.55+.45*sin(uT*(1.3+fract(r*37.)*3.)+r*80.))*(.45+fract(r*53.)*.9);}
float stars(vec2 p){return starL(p,23.,.16,1.25)+starL(p+311.,41.,.22,1.7)*1.2+starL(p+97.,77.,.24,2.3)*1.5;}
/* the timeline: the Moon leaves the icon (TA..TB), the crescent waxes (TP..), the full Moon flashes (TF) */
const float TA=1.12,TB=1.85,TP=1.9,TF=2.78;
/* the night sky with its northern lights; hy is the lake's horizon */
vec3 sky(vec2 p,float t,float hy){
 vec3 c=mix(vec3(.004,.010,.026),vec3(.016,.045,.075),cl((p.y+uR.y*.5)/(hy+uR.y*.5)));
 c+=vec3(.02,.09,.10)*exp(-max(hy-p.y,0.)/80.);
 c+=vec3(.75,.85,1.)*stars(p)*.85;
 vec3 a=vec3(0.);float rv=(t-1.3)*1.6;
 for(int i=0;i<3;i++){
  float fi=float(i);float xx=p.x/uR.y;
  float w=sin(xx*2.2+t*.35+fi*2.1)*.05+(fbm(vec2(xx*1.3+fi*4.,t*.07+fi))-.5)*.22;
  float dy=(-.07-fi*.075+w)-p.y/uR.y;            /* above the curtain's lower edge when > 0 */
  if(dy<-.03)continue;
  float hgt=ss(-.012,.004,dy)*exp(-max(dy,0.)*mix(5.5,8.,fi*.5));
  float str=fbm(vec2(xx*26.+fi*7.+t*.25+sin(xx*4.+t*.9+fi)*1.6+fbm(vec2(xx*3.,t*.15+fi))*4.,fi*3.+t*.1));str=.25+1.1*str*str;
  vec3 ac=mix(vec3(.16,.98,.70),mix(vec3(.50,.38,1.),vec3(1.,.36,.70),fi*.5),cl(dy*4.));
  a+=ac*hgt*str*ss(0.,.35,rv-(xx*.35+.5+fi*.12))*(.55-fi*.12);
 }
 return c+a*(1.+.2*sin(t*1.3));
}
/* the mountains' crest: low in the middle under the Moon, higher toward the sides */
float ridge(float x,float hy){float side=.25+.75*ss(uRm*1.3,uRm*4.5,abs(x));
 return hy-max(3.,(fbm(vec2(x/170.,3.))*1.4-.3)*90.*side+sin(x/37.)*3.*side);}
void main(){
 float t=uT;
 vec2 p=(gl_FragCoord.xy/uS-.5*uR);p.y=-p.y;                          /* CSS pixels from the centre, y down */
 /* k: 0 = the Moon exactly where it is in the app icon (150 px, centred), 1 = its place in the scene */
 float k=eio((t-TA)/(TB-TA));
 float bg=eo((t-1.18)/.6);
 float r=mix(31.,uRm,k);vec2 mc=vec2(0.,mix(-10.,uMy,k));
 p=mc+(p-mc)/(1.+uX*uX*.6);                                            /* the way out: a gentle push in */
 float hy=uHy;
 /* the lake: what is below the horizon shows the sky above it, mirrored, rippling and darker */
 vec2 sp=p;float refl=0.;
 if(p.y>hy){float dd=p.y-hy;
  sp=vec2(p.x+sin(dd*.45-t*2.6)*(1.5+dd*.05)+(vn(vec2(p.x*.04,dd*.5-t*1.8))-.5)*(3.+dd*.16),hy-dd*1.3);refl=1.;}
 vec3 col=sky(sp,t,hy)*bg;
 /* the Moon: the icon's golden crescent, waxing to a full, pearly Moon */
 vec2 q=(sp-mc)/r;float lq=length(q);
 float aa=1.6/r;float disc=ss(aa,-aa,lq-1.);
 float ph=eio((t-TP)/.85);
 float tw=max(aa*2.5,.04*k);float cut=smoothstep(-tw,tw,length(q-mix(vec2(.43,-.38),vec2(1.6,-1.4),ph))-.9);
 vec3 gold=mix(vec3(1.,.93,.62),vec3(1.,.6,.12),cl(q.y*.55+q.x*.25+.5));
 vec3 pearl=mix(vec3(1.,.95,.84),vec3(.96,.77,.33),ss(.25,1.05,lq));
 vec3 mcol=mix(gold,pearl,ph*.6);
 float limb=1.-.15*ss(.85,1.,lq);
 float cr=crater(q,vec2(-.45,.2),.24)+crater(q,vec2(.3,-.35),.18)+crater(q,vec2(-.1,.6),.14)+crater(q,vec2(.5,.35),.12)+crater(q,vec2(-.6,-.35),.1);
 mcol*=mix(1.,limb*(1.+cr*mix(.45,.55,ph)),k)*(1.+.45*exp(-max(1.-lq,0.)*9.)*cut*(1.-ph));
 vec3 dark=mix(col*.7,vec3(.16,.2,.35),.18)+vec3(.06,.2,.2)*exp(-max(1.-lq,0.)*10.)*.35;
 float mA=ss(.95,1.1,t)*mix(1.,bg*.8*k,refl);
 col=mix(col,mix(mix(col,dark,k),mcol,cut),disc*mA);
 float glw=exp(-max(lq-1.,0.)*mix(5.,2.6,ph))*(1.-disc)*mix(cut,1.,k);
 col+=(vec3(1.,.8,.5)*(1.-ph)+vec3(.8,.95,1.)*ph)*glw*.42*mA;
 /* the full Moon flashes and a ring of light spreads from it */
 float tr=t-TF;
 if(tr>0.&&tr<.45){float fr=tr/.45;float rr=r*(1.+eo(fr)*1.2);col+=vec3(1.,.9,.64)*exp(-sq((length(sp-mc)-rr)/(r*.06+1.)))*(1.-fr)*1.3*mA*(1.-refl*.6);}
 col+=vec3(1.,.97,.9)*exp(-max(lq-1.,0.)*2.2)*exp(-sq(tr/.2))*.55*mA*(1.-disc*.6);
 /* the icon's four-pointed star by the crescent's tip */
 vec2 sx=(sp-(mc+vec2(1.26,-1.)*r))*(31./r);
 float sk=(.8+.2*sin(t*5.))*(1.+1.3*exp(-sq((t-TF-.08)/.2)))*mA;
 col+=vec3(1.,.97,.9)*(exp(-abs(sx.x)*.7)*exp(-abs(sx.y)*.19)+exp(-abs(sx.y)*.7)*exp(-abs(sx.x)*.19)+exp(-length(sx)*.45)*.8)*sk*.8;
 /* dark mountains, a faint aurora light on their crest */
 float ry=ridge(sp.x,hy);
 float mtn=ss(ry-.8,ry+.8,sp.y)*bg;
 col=mix(col,vec3(.004,.010,.018)+vec3(.08,.42,.34)*exp(-max(sp.y-ry,0.)/3.)*.22,mtn);
 /* the water itself: darker, cooler, a bright line where it meets the land */
 if(refl>.5){col*=vec3(.5,.64,.72);col+=vec3(.02,.05,.07)*bg;}
 col+=vec3(.4,.95,.82)*exp(-abs(p.y-hy)/1.4)*.22*bg;
 col*=1.-.36*bg*pow(length(p/uR),2.2);
 col=1.-exp(-col*1.4);
 col+=(h21(gl_FragCoord.xy+fract(t*7.3)*91.)-.5)/180.;
 gl_FragColor=vec4(col,1.);}`;

    function workerMain() {
        let gl = null, U = {}, vw = 0, vh = 0, dpr = 1, W = 0, H = 0, scl = 1, weak = false;
        let t0 = 0, last = 0, tJump = 0, exitAt = 0, running = false, done = false, slowRun = 0, lagRun = 0;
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
                    /* a graphics chip without full precision would draw the wide lake and mountains wrongly: the calm version instead */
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
        /* the picture starts on the same frame as the CSS, so the icon's Moon and the drawn Moon stay together */
        requestAnimationFrame(() => { if (worker) worker.postMessage({ k: 'start' }); });
        watch();
    }
    /* the calm version: the same logo moment, then the icon rises into the Moon's place over a still aurora (CSS only) */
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
        /* the CSS parts (logo, letters, name) jump forward with the picture */
        const d = T_SKIP - age();
        if (d > 0) { try { root.getAnimations({ subtree: true }).forEach((a) => { if (a.currentTime != null) a.currentTime += d * 1000; }); } catch (e) { } skipT += d; }
    }
    root.addEventListener('click', skip);   // click, not pointerdown: the lifted finger must not land on the app underneath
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
