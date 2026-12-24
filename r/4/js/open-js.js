/* ===== LunaRise opening: "Planetrise" =====
   1. The logo first: in the dark the app icon appears like a pane of glass, a soft light passes across it.
   2. We fly into the icon. Its frame melts into open space, the thin horizon line becomes the edge of a real
      planet, the golden crescent becomes a great Moon rising over it, the little star still shines where it was.
   3. The sun rises behind the planet: the edge of the world turns gold, a starburst and a long streak of light
      flare across it, the Moon catches the light, the star flashes.
   4. The name appears letter by letter over the dark planet, "Luna" in moonlight, "Rise" in gold, and the line
      under it types itself. When the app is ready the camera pushes into the light and the app comes through.

   Light by design: one full-screen picture worked out on the graphics chip from the time alone, drawn at a
   reduced resolution and lowered further by itself on a slow phone, at most 60 frames a second, in a Web Worker
   so the page loading underneath never makes it stutter. Old or slow devices and "reduce motion" get a calm
   CSS version with the same logo moment.

   The same file runs twice: on the page (the layer, the words, the timing) and as the worker that draws. */
(function () {
    'use strict';
    const WK = typeof document === 'undefined';

    /* ---------- the timeline (seconds) ---------- */
    const T_MIN_EXIT = 3.6, T_EXIT = .6, T_MAX = 15, T_SKIP = 2.7;
    const T_QUICK = 1.55;   // opened again in the same visit: start with the logo moment already over

    /* ---------- where things sit on screen (shared by the page and the worker, CSS pixels from the centre) ----------
       The scene is drawn in "icon units": the icon is 150 px, so at the start one unit is 75 px. The flight grows the
       unit to k; o lifts the whole scene a little so the name has room on the planet below. */
    const layout = (vw, vh) => {
        const k = Math.max(150, Math.min(420, Math.min(vw * .62, vh * .34)));
        const o = -Math.min(vh * .06, 60);
        return { k, o, wy: o + k * .32 + Math.max(26, k * .2) };     // wy: where the name sits (just below the planet's edge)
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
uniform float uT,uX,uK,uO,uS,uQ;uniform vec2 uR;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){if(float(i)>=uQ)break;s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}
float cl(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ss(float a,float b,float x){return cl((x-a)/(b-a));}   /* a plain ramp that also works with a > b */
float eo(float x){x=cl(x);return 1.-(1.-x)*(1.-x)*(1.-x);}
float eio(float x){x=cl(x);return x<.5?4.*x*x*x:1.-(1.-x)*(1.-x)*(1.-x)*4.;}
float starL(vec2 p,float cell,float keep,float sz){
 vec2 g=p/cell,i=floor(g),f=fract(g);float r=h21(i);if(r>keep)return 0.;
 vec2 o=vec2(h21(i+7.13),h21(i+3.71))*.8+.1;float d=length(f-o)*cell;
 float rad=sz*(.55+fract(r*91.7));float b=cl(1.-d/rad);
 return b*b*(.55+.45*sin(uT*(1.3+fract(r*37.)*3.)+r*80.))*(.45+fract(r*53.)*.9);}
float stars(vec2 p){return starL(p,23.,.14,1.2)+starL(p+311.,41.,.2,1.6)*1.2+starL(p+97.,77.,.24,2.2)*1.5;}
float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
/* a four-pointed sparkle like the icon's star */
float spark(vec2 d,float a,float b){return exp(-abs(d.x)/a)*exp(-abs(d.y)/b)+exp(-abs(d.y)/a)*exp(-abs(d.x)/b);}
void main(){
 vec2 p=(gl_FragCoord.xy/uS-uR*.5)*vec2(1.,-1.);          /* CSS pixels from the centre, y down */
 float t=uT;
 /* the flight into the icon, then the push into the light when the app is ready */
 float z=eio((t-.8)/1.05);
 float S=mix(75.,uK,z)*(1.+uX*uX*1.6);
 float oy=mix(0.,uO,z);
 vec2 u=(p-vec2(0.,oy))/S;                                 /* icon units: the icon spans -1..1 */
 float px=1./S;
 float sr=eio((t-1.85)/.8);                                /* the sun rising */
 float fl=exp(-sq((t-2.22)/.24));                          /* the flare at sunrise */
 float rise=eio((t-1.)/1.6);                               /* the Moon rising */

 /* space, in the icon's own blues and violets, with a faint nebula */
 vec3 col=mix(vec3(.045,.055,.19),vec3(.15,.13,.42),cl(.55+u.y*.32));
 float n1=fbm(u*1.25+vec2(t*.015,-t*.01)),n2=fbm(u*2.3-vec2(3.1,1.7));
 col+=vec3(.3,.12,.5)*sq(n1)*.34*z+vec3(.04,.2,.32)*sq(n2)*.22*z;
 col+=vec3(.9,.92,1.)*stars(p*(1.+z*.12)+vec2(t*1.5,t*3.))*(.35+.65*z)*(1.-.45*sr);

 /* the planet: its edge is the icon's horizon line */
 float Rp=mix(2.45,max(2.45,.78*uR.x/uK),z);vec2 pc=vec2(0.,.32+Rp);float dp=length(vec2(u.x,min(u.y-pc.y,0.)))-Rp;   /* below its centre the planet goes straight down */
 float ang=atan(u.x,pc.y-u.y);                             /* 0 straight above the planet's centre */
 float near=exp(-sq(ang)*mix(60.,9.,sr));                  /* close to where the sun comes up */
 vec2 sun=vec2(0.,.32+mix(.16,.012,sr));float ds=length(u-sun);

 /* the sun behind the planet: glow, starburst and a long streak of light */
 float sunV=sr;
 float rays=pow(abs(cos(atan(u.y-sun.y,u.x-sun.x)*6.+t*.15)),24.)*.6+pow(abs(cos(atan(u.y-sun.y,u.x-sun.x)*11.-t*.1)),40.)*.4;
 vec3 sunC=vec3(1.,.82,.5);
 col+=sunC*(exp(-ds/.09)*1.4+exp(-ds/.34)*.42+exp(-ds/1.1)*.12)*sunV;
 col+=sunC*rays*exp(-ds/.42)*(.35+fl*.9)*sunV;
 col+=vec3(1.,.86,.7)*exp(-abs(u.y-sun.y)/(.004+px*.8))*exp(-abs(u.x-sun.x)/1.5)*(.55+fl*1.6)*sunV;
 col+=sunC*ss(.07+px*1.5,.07-px*1.5,ds)*2.4*sunV;

 /* the air at the planet's edge: violet and cyan, turning gold where the sun rises */
 vec3 airC=mix(vec3(.55,.42,1.),vec3(.4,.85,1.),.45);
 airC=mix(airC,vec3(1.,.72,.36),cl(near*sr*1.3));
 float up=ss(.2,-.6,u.y-pc.y+Rp*.45);                    /* only the planet's upper edge is ever in view */
 float air=exp(-max(dp,0.)/mix(.035,.07,sr))*step(0.,dp)*up;
 float edge=exp(-abs(dp)/(px*1.6+.004))*up;
 float lit=.55+sr*(.6+near*2.2)+fl*near*1.5;
 col+=airC*(air*.75+edge*.9)*lit;

 /* the planet's night side: deep blue with faint bands, lit along its rim at sunrise */
 if(dp<px*2.){
  vec3 pl=mix(vec3(.075,.07,.22),vec3(.02,.022,.07),cl(-dp*1.3));
  float dd=-dp;pl+=vec3(.07,.06,.18)*(fbm(vec2(u.x*2.4/(.35+dd*2.),dd*1.8)+3.)-.45)*cl(dd*4.)*cl(1.-dd*1.2);
  pl+=vec3(1.,.62,.32)*exp(dp/.05)*near*sr*.75+airC*exp(dp/.02)*.25;
  col=mix(col,pl,ss(px*1.5,-px*1.5,dp));
 }

 /* the Moon: the icon's golden crescent, rising, catching the sunrise on its lower edge */
 vec2 mc=vec2(.01,-.15-.07*rise);float mr=.39;
 float dm=length(u-mc),dsh=length(u-mc-vec2(.23,-.18));
 float mA=ss(px*1.2,-px*1.2,dm-mr)*ss(-px*1.2,px*1.2,dsh-.335);
 float cres=max(dm-mr,.335-dsh);                         /* distance to the crescent itself */
 col+=vec3(1.,.78,.4)*exp(-max(cres,0.)/.13)*.3*(1.-mA)*(.6+.4*z);
 vec3 mC=mix(vec3(1.,.9,.56),vec3(.99,.66,.18),cl((u.y-mc.y)/mr*.55+.5));
 mC*=.92+.16*vn(u*9.);
 mC+=vec3(1.,.55,.25)*sr*cl((u.y-mc.y)/mr)*.35;
 col=mix(col,mC*1.15,mA);

 /* the icon's little star */
 vec2 dst=u-vec2(.51,-.55);
 col+=vec3(1.,.97,.9)*(spark(dst,.006+px,.09)*.9+exp(-length(dst)/.03)*.6)*(.75+.25*sin(t*3.1))*(1.+fl*1.8);

 /* the icon's frame melts into open space */
 float rb=sdRB(u,vec2(1.),.43);
 float ro=mix(80.,length(uR)*.62,eo((t-.86)/.95));        /* open space spreads out from the icon like an iris */
 float open=max(ss(px*1.5,-px*1.5,rb),ss(ro,ro*.55,length(p-vec2(0.,oy))));
 col=mix(vec3(.012,.027,.05),col,open);
 col+=vec3(.6,.55,1.)*exp(-abs(rb)/(px*2.+.01))*.35*ss(.82,.95,t)*ss(1.4,.95,t);

 /* the push into the light */
 col+=vec3(1.,.92,.8)*uX*uX*.4*exp(-ds/.8);
 col*=1.-.3*pow(length(p/uR),2.2)*z;
 col=1.-exp(-col*1.25);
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
            ['uT', 'uX', 'uK', 'uO', 'uS', 'uQ', 'uR'].forEach((n) => U[n] = gl.getUniformLocation(prog, n));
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
            gl.uniform1f(U.uK, lay.k); gl.uniform1f(U.uO, lay.o);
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
                    /* a graphics chip without full precision would draw the planet's wide curve wrongly: the calm version instead */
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
        root.style.setProperty('--k', l.k + 'px'); root.style.setProperty('--oy', l.o + 'px'); root.style.setProperty('--wy', l.wy + 'px');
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
        /* the picture starts on the same frame as the CSS, so the drawn icon takes over from the real one without a seam */
        requestAnimationFrame(() => { if (worker) worker.postMessage({ k: 'start' }); });
        watch();
    }
    /* the calm version: the same logo moment, then the icon lifts over a soft planet glow and the name appears (CSS only) */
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
        /* the CSS parts (logo, name) jump forward with the picture */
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
