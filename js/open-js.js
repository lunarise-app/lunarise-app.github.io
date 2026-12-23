/* ===== LunaRise opening: "Lunar Ignition" =====
   The app icon (the same picture, size and place as the phone's own launch screen) shatters into thousands of
   sparks of light; they jump to hyperspace, swirl back as a spiral galaxy, then pour together into the golden
   crescent. An eclipse ring flashes behind it, the name is written in liquid gold, and when the app is ready
   the sparks fly out past the edges and the app is there: sign-up for new learners, the Hub for everyone else.

   Light by design: one draw call of small glowing sparks whose paths are worked out on the graphics chip from
   the time alone (nothing is moved one by one), at most 60 frames a second, in a Web Worker so the page loading
   underneath never makes it stutter. Old or slow devices and "reduce motion" get a calm CSS version.

   The same file runs twice: on the page (the layer, the words, the timing) and as the worker that draws. */
(function () {
    'use strict';
    const WK = typeof document === 'undefined';

    /* ---------- the timeline (seconds) ---------- */
    const T_SHATTER = .38, T_WARP = 1.22, T_GALAXY = 2.02, T_FORM = 2.78;
    const T_WORD = 2.62, T_MIN_EXIT = 3.45, T_EXIT = .42, T_MAX = 15;
    const SP = 1.9;   // the show plays 1.9x faster than it is written: about 1.8 s from tap to app
    const T_QUICK = 1.55;   // opened again in the same visit: start at the galaxy

    /* ---------- where things sit on screen (shared by the page and the worker, in CSS pixels) ---------- */
    const layout = (vw, vh) => {
        const m = Math.min(vw, vh);
        const rm = Math.max(54, Math.min(150, m * .17));            // crescent radius
        return { rm, my: -Math.min(vh * .09, rm * .62), gal: m * .44, ico: 150 };
    };

    /* =====================================================================================================
       WORKER: the sparks
       ===================================================================================================== */
    const VS = `
attribute vec2 aI;attribute vec3 aC;attribute vec3 aG;attribute vec4 aR;attribute vec2 aQ;
uniform float uT,uX,uRm,uGal;uniform vec2 uV,uM;
varying vec3 vC;varying vec2 vQ;varying vec2 vH;varying float vA;
const float PI=3.14159265,TAU=6.2831853;
const float T0=${T_SHATTER.toFixed(2)},T1=${T_WARP.toFixed(2)},T2=${T_GALAXY.toFixed(2)},T3=${T_FORM.toFixed(2)};
float eo(float x){x=clamp(x,0.,1.);return 1.-(1.-x)*(1.-x)*(1.-x);}
float eio(float x){x=clamp(x,0.,1.);return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
/* the galaxy: two arms, the core gold, tilted like a disc seen from above at an angle */
vec2 galaxy(float t,float a0,out float rg){
 rg=uGal*(.06+.94*pow(aR.y,.62));
 float arm=step(.5,aR.z)*PI,ag=arm+log(rg/uGal+.02)*2.3+(aR.w-.5)*.75;
 float spin=(t-T1)*1.5/(.35+rg/uGal);
 float tb=eo((t-T1)/(T2-T1));
 float a=mix(a0,ag+TAU*2.,tb)+spin;
 vec2 p=vec2(cos(a),sin(a))*mix(uGal*3.4,rg,tb);
 p.y*=mix(1.,.56,tb);
 return rot(p,-.35*tb);}
vec2 pos(float t,out vec3 col,out float a,out float sz){
 vec2 p0=aI;float a0=atan(p0.y+(aR.x-.5)*5.,p0.x+(aR.y-.5)*5.);vec2 d=vec2(cos(a0),sin(a0));
 vec2 tgt=uM+aG.xy;
 if(aG.z>1.5&&aG.z<2.5)tgt=uM+rot(aG.xy,t*.22);
 float ts=T2+aR.x*.2;                         /* each spark leaves the galaxy at its own moment */
 vec2 p;
 if(t<T1){
  float ta=clamp((t-T0)/(T1-T0),0.,1.);
  float burst=(1.-exp(-ta*10.))*(16.+aR.w*46.);
  float warp=(exp(ta*(3.6+2.*aR.z))-1.)/(exp(3.6+2.*aR.z)-1.);
  p=d*(length(p0)+burst+warp*uGal*3.4);
  p=mix(p0,p,step(T0,t));
  col=mix(aC,vec3(.78,.84,1.)*1.25,smoothstep(.12,.6,ta));a=1.;sz=1.25+aR.w*.8;
 }else if(t<ts){
  float rg;p=galaxy(t,a0,rg);
  col=mix(vec3(1.,.82,.48),vec3(.58,.48,1.),smoothstep(.08,.75,rg/uGal))*1.05;a=.9;sz=1.+aR.w*1.3;
 }else{
  float rg;vec2 ps=galaxy(ts,a0,rg);
  float e=eio((t-ts)/(T3-T2-.2));
  vec2 dv=tgt-ps,pr=vec2(-dv.y,dv.x);
  p=mix(ps,tgt,e)+pr*sin(e*PI)*(aR.w-.5)*.55;
  vec3 gc=mix(vec3(.58,.48,1.),vec3(1.,.82,.48),e);
  float k=aG.z;
  vec3 gold=mix(vec3(1.,.95,.74),vec3(.98,.6,.14),clamp(aG.y/uRm*.55+.5,0.,1.));
  vec3 fc=k<.5?gold:k<1.5?vec3(1.,.97,.86)*1.35:k<2.5?vec3(.62,.56,1.)*.55:vec3(1.)*1.6;
  col=mix(gc,fc,e);
  a=mix(.9,k<1.5?1.:k<2.5?.7:1.,e);
  sz=mix(1.+aR.w*1.3,k<.5?1.55+aR.w*.9:k<1.5?1.35:k<2.5?1.1+aR.w*.6:1.8,e);
  /* alive while it waits: the gold shimmers, the sparkle twinkles */
  float on=step(1.,e);
  p+=on*vec2(sin(t*3.1+aR.x*40.),cos(t*2.7+aR.y*40.))*(k<1.5?.45:1.2);
  a*=1.+on*(k>2.5?.5*sin(t*6.+aR.z*20.):.12*sin(t*4.+aR.x*30.));
 }
 /* the way out: every spark flies off past the edge */
 if(uX>0.){vec2 dd=p-vec2(0.,uM.y*.5);float l=max(length(dd),1.);
  p+=dd/l*(exp(uX*5.)-1.)/(exp(5.)-1.)*max(uV.x,uV.y)*(.7+aR.z*.8);a*=1.-uX*.5;}
 return p;}
void main(){
 vec3 c;float a,s;vec2 p=pos(uT,c,a,s);
 vec3 c2;float a2,s2;vec2 q=pos(uT-.024,c2,a2,s2);
 vec2 v=p-q;float l=min(length(v),260.);vec2 u=l>.01?normalize(v):vec2(1.,0.);vec2 n=vec2(-u.y,u.x);
 float hl=l*.5+s;vec2 ctr=(p+q)*.5;
 vec2 w=ctr+u*aQ.x*hl+n*aQ.y*s;
 vQ=vec2(aQ.x*hl,aQ.y*s);vH=vec2(hl,s);
 vC=c;vA=a*min(1.,2.6*s/hl)*step(${T_SHATTER.toFixed(2)},uT+.0001);
 gl_Position=vec4(w.x/uV.x*2.,-w.y/uV.y*2.,0.,1.);}`;
    const FS = `
precision mediump float;
varying vec3 vC;varying vec2 vQ;varying vec2 vH;varying float vA;
void main(){
 float dx=max(abs(vQ.x)-(vH.x-vH.y),0.);float d=length(vec2(dx,vQ.y))/vH.y;
 float f=exp(-d*d*2.4);
 gl_FragColor=vec4(vC*vA*f,1.);}`;

    function workerMain() {
        let gl = null, prog = null, U = {}, vw = 0, vh = 0, dpr = 1, W = 0, H = 0, N = 0;
        let t0 = 0, last = 0, tJump = 0, exitAt = 0, running = false, done = false, hic = 0, slowRun = 0;
        const say = (k, x) => self.postMessage(Object.assign({ k }, x || {}));
        const tick = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);

        /* the icon, read pixel by pixel: every spark starts on a pixel of it, in its colour */
        async function iconPixels(src, size) {
            const r = await fetch(src); const bm = await createImageBitmap(await r.blob());
            const G = 96, c = new OffscreenCanvas(G, G), x = c.getContext('2d'); x.drawImage(bm, 0, 0, G, G);
            const d = x.getImageData(0, 0, G, G).data, out = [];
            for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const o = (j * G + i) * 4; if (d[o + 3] > 200) out.push([(i + .5) / G - .5, (j + .5) / G - .5, d[o] / 255, d[o + 1] / 255, d[o + 2] / 255]); }
            return { px: out, cell: size / G };
        }
        /* the crescent of the app icon (two circles), its bright rim, the eclipse ring and the little star */
        function targets(n, rm) {
            const R = 1, cx = .43, cy = -.38, cr = .86;   // the cut-out circle, in crescent radii (from the icon)
            const inside = (x, y) => x * x + y * y < R * R && (x - cx) * (x - cx) + (y - cy) * (y - cy) > cr * cr;
            const out = new Float32Array(n * 3); let k = 0, guard = 0;
            const put = (x, y, kind) => { out[k * 3] = x * rm; out[k * 3 + 1] = y * rm; out[k * 3 + 2] = kind; k++; };
            const nBody = Math.round(n * .58), nRim = Math.round(n * .14), nStar = Math.round(n * .04);
            while (k < nBody && guard++ < n * 60) { const x = Math.random() * 2 - 1, y = Math.random() * 2 - 1; if (inside(x, y)) put(x, y, 0); }
            while (k < nBody + nRim && guard++ < n * 120) { const a = Math.random() * 6.2832, x = Math.cos(a) * .985, y = Math.sin(a) * .985; if (inside(x, y)) put(x, y, 1); }
            const sx = 1.02, sy = -1.08;   // the four-pointed star by the crescent tip
            while (k < nBody + nRim + nStar) { const a = Math.random() * 6.2832, arm = Math.pow(Math.random(), 2.2) * .3, w = Math.abs(Math.cos(a * 2)); const r = arm * Math.pow(w, 5) + Math.random() * .03; put(sx + Math.cos(a) * r, sy + Math.sin(a) * r, 3); }
            while (k < n) { const a = Math.random() * 6.2832, r = 1.28 + Math.pow(Math.random(), 2) * .55; put(Math.cos(a) * r, Math.sin(a) * r * .97, 2); }
            for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; for (let c = 0; c < 3; c++) { const t = out[i * 3 + c]; out[i * 3 + c] = out[j * 3 + c]; out[j * 3 + c] = t; } }
            return out;
        }
        function build(ic, lay) {
            const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
            prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
            ['aI', 'aC', 'aG', 'aR', 'aQ'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
            gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
            gl.useProgram(prog);
            ['uT', 'uX', 'uRm', 'uGal', 'uV', 'uM'].forEach((n) => U[n] = gl.getUniformLocation(prog, n));
            const tg = targets(N, lay.rm), F = 12, data = new Float32Array(N * 4 * F), qd = new Float32Array(N * 8), idx = new Uint16Array(N * 6);
            const Q = [-1, -1, 1, -1, 1, 1, -1, 1];
            for (let i = 0; i < N; i++) {
                const p = ic.px[(Math.random() * ic.px.length) | 0], j = () => (Math.random() - .5) * ic.cell;
                const one = [p[0] * lay.ico + j(), p[1] * lay.ico + j(), p[2], p[3], p[4], tg[i * 3], tg[i * 3 + 1], tg[i * 3 + 2], Math.random(), Math.random(), Math.random(), Math.random()];
                for (let q = 0; q < 4; q++) data.set(one, (i * 4 + q) * F);
                qd.set(Q, i * 8);
                const b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6);
            }
            const S = F * 4, vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, S, 0);    // aI: where on the icon
            gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, S, 8);    // aC: its colour
            gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, S, 20);   // aG: its place in the final picture
            gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, S, 32);   // aR: its own random numbers
            const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, qd, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 8, 0);    // aQ: which corner of its little quad
            const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
            gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(7 / 255, 11 / 255, 22 / 255, 1);
            gl.uniform1f(U.uRm, lay.rm); gl.uniform1f(U.uGal, lay.gal); rm0 = lay.rm; gal0 = lay.gal;
        }
        let rm0 = 0, gal0 = 0;   // the crescent is built at this size; a turned screen keeps it and only re-centres
        function resize(cv) {
            const lay = layout(vw, vh), sc = Math.min(dpr, 2, Math.sqrt(2.6e6 / Math.max(1, vw * vh)));
            const w = Math.max(1, Math.round(vw * sc)), h = Math.max(1, Math.round(vh * sc));
            if (w !== W || h !== H) { W = w; H = h; cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
            gl.uniform2f(U.uV, vw, vh); gl.uniform2f(U.uM, 0, lay.my); gl.uniform1f(U.uRm, rm0 || lay.rm); gl.uniform1f(U.uGal, gal0 || lay.gal);
        }
        let canvas = null, quick = false;
        const draw = (t, x) => { gl.uniform1f(U.uT, t); gl.uniform1f(U.uX, x); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, N * 6, gl.UNSIGNED_SHORT, 0); };
        const frame = (now) => {
            if (done) return;
            if (!running) { tick(frame); return; }
            if (!t0) { t0 = now; last = now; }
            else if (now - last < 15.5) { tick(frame); return; }      // at most 60 frames a second
            const dt = now - last; last = now;
            if (dt > 220 && hic < 6) { hic++; t0 += dt - 33; }         // one busy moment pauses instead of jumping
            if (dt > 120) { if (++slowRun >= 10) { say('slow'); } } else slowRun = 0;
            let t = (now - t0) / 1000 * SP + tJump;
            let x = 0; if (exitAt) { x = Math.min(1, (now - exitAt) / (T_EXIT * 1000)); }
            if (gl.isContextLost()) { say('fail'); done = true; return; }
            draw(t, x);
            if (x >= 1) { done = true; say('gone'); return; }
            tick(frame);
        };
        self.onmessage = async (e) => {
            const m = e.data || {};
            try {
                if (m.k === 'init') {
                    vw = m.vw; vh = m.vh; dpr = m.dpr || 1; quick = !!m.quick; canvas = m.cv;
                    N = m.n;
                    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance', desynchronized: true });
                    if (!gl) return say('fail');
                    const lay = layout(vw, vh);
                    const ic = await iconPixels(m.icon, lay.ico);
                    if (!ic.px.length) return say('fail');
                    build(ic, lay); resize(canvas);
                    tJump = quick ? T_QUICK : 0;
                    draw(tJump, 0);
                    say('ready'); tick(frame);
                } else if (m.k === 'start') running = true;
                else if (m.k === 'size' && gl) { vw = m.vw; vh = m.vh; resize(canvas); }
                else if (m.k === 'skip' && t0) { const now = performance.now(), t = (now - t0) / 1000 * SP + tJump; if (t < T_FORM) tJump += T_FORM + .05 - t; }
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
    const icon = root.getAttribute('data-icon') || '';
    let worker = null, started = 0, ended = false, leaving = false, skipAsked = false, skipT = quick ? T_QUICK : 0;

    const lay = layout(innerWidth, innerHeight);
    root.style.setProperty('--rm', lay.rm + 'px'); root.style.setProperty('--my', lay.my + 'px');

    const pageReady = () => { try { return typeof window.__lrPageReady === 'function' ? window.__lrPageReady() : D.readyState === 'complete'; } catch (e) { return true; } };
    const age = () => started ? (performance.now() - started) / 1000 * SP + skipT : 0;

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
        root.classList.add('out');
        setTimeout(end, T_EXIT * 1000 + 160);
    }
    /* leave once the whole show has played (or was skipped) and the app underneath is ready; never later than T_MAX */
    function watch() {
        if (ended || leaving) return;
        const t = age();
        if (started && (t >= T_MIN_EXIT || skipAsked) && pageReady()) return leave();
        if (performance.now() > T_MAX * 1000) return leave();
        setTimeout(watch, 90);
    }
    function go() {
        if (started) return;
        started = performance.now();
        root.classList.add('go'); if (quick) root.classList.add('q');
        if (worker) worker.postMessage({ k: 'start' });
        watch();
    }
    /* the calm version: the icon breathes, the ring and the name come in (CSS only) */
    function calm() {
        if (started) return;
        try { if (worker) worker.terminate(); } catch (e) { } worker = null;
        const c = root.querySelector('canvas'); if (c) c.remove();
        root.classList.add('calm'); skipT = Math.max(skipT, 1.3); go();   // the CSS starts 1.9 s in (--o); stay a little longer so the name is read
    }
    root.addEventListener('pointerdown', () => {
        if (!started || age() < .8) return;
        if (pageReady()) return leave();
        skipAsked = true; if (worker) worker.postMessage({ k: 'skip' });
    });
    D.addEventListener('keydown', function k(e) { if (ended) return D.removeEventListener('keydown', k); if ((e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && started) { if (pageReady()) leave(); else skipAsked = true; } });

    function sparks() {
        if (!SELF || !window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) return false;
        const cv = D.createElement('canvas'); cv.className = 'lo-cv'; cv.setAttribute('aria-hidden', 'true');
        let off; try { off = cv.transferControlToOffscreen(); } catch (e) { return false; }
        const w = new Worker(SELF);
        const weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
        const n = Math.min(16000, weak ? 2600 : (Math.min(innerWidth, innerHeight) < 600 ? 4200 : 5600));
        w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); calm(); };
        w.onmessage = (e) => {
            const m = e.data || {}; if (ended) return;
            if (m.k === 'ready') { root.classList.add('gl'); go(); }
            else if (m.k === 'fail') { if (m.why) console.warn('[opening]', m.why); if (!started) calm(); else leave(); }
            else if (m.k === 'slow') { /* a device too slow for the sparks: finish quietly as soon as the app is ready */ skipAsked = true; }
            else if (m.k === 'gone') end();
        };
        root.insertBefore(cv, root.firstChild);
        w.postMessage({ k: 'init', cv: off, vw: innerWidth, vh: innerHeight, dpr: window.devicePixelRatio || 1, n, quick, icon: new URL(icon, location.href).href }, [off]);
        worker = w;
        addEventListener('resize', () => { if (worker) worker.postMessage({ k: 'size', vw: innerWidth, vh: innerHeight }); });
        setTimeout(() => { if (!started) calm(); }, 2600);   // the sparks never got going: the calm version instead
        return true;
    }
    if (reduce || !sparks()) calm();
})();
