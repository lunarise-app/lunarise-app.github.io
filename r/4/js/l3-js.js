
/* ===== Luna 3D avatar v2: skinned character (20-bone skeleton) drawn with plain WebGL, no libraries.
   Everything she does is procedural: breathing, weight shift, head looking, talking gestures, waving, laughing, nodding...
   Eyelids / mouth / blush are drawn over the face in rest-pose space (blink, talk, smile). ===== */
(function () {
    'use strict';
    if (window.LunaAV) return;
    const NB = 20;
    const B = { Hips: 0, Spine: 1, Spine1: 2, Spine2: 3, Neck: 4, Head: 5, LSh: 6, LArm: 7, LFore: 8, LHand: 9, RSh: 10, RArm: 11, RFore: 12, RHand: 13, LUp: 14, LLeg: 15, LFoot: 16, RUp: 17, RLeg: 18, RFoot: 19 };
    const SKIN = [0.97, 0.84, 0.78];
    /* face landmarks in rest pose (measured on the model) */
    const F = { EL: [0.0226, 0.8844], ER: [-0.0240, 0.8840], MO: [-0.0019, 0.8511], Z: 0.052, ERX: 0.0112, ERY: 0.0092, TILT: 0.28 };

    const VS = `
attribute vec3 aP; attribute vec3 aN; attribute vec2 aU; attribute vec4 aJ; attribute vec4 aW; attribute vec2 aD;
uniform mat4 uVP; uniform mat4 uM; uniform mat4 uB[${NB}]; uniform float uT; uniform float uHv; uniform float uTk; uniform float uBr;
varying vec2 vU; varying vec3 vN; varying vec3 vR; varying vec3 vV;
void main(){
  vec4 p=vec4(aP,1.);
  mat4 S=uB[int(aJ.x+.5)]*aW.x+uB[int(aJ.y+.5)]*aW.y+uB[int(aJ.z+.5)]*aW.z+uB[int(aJ.w+.5)]*aW.w;
  vec4 q=S*p; vec3 n=normalize(mat3(S)*aN);
  /* hair and skirt trail behind the movement and flutter a little */
  q.x+=(sin(uT*1.7+aP.y*9.)*.0035*(1.+uTk*.6)-uHv*.035)*aD.x;
  q.z+=(sin(uT*1.3+aP.y*7.+1.)*.0030-.0)*aD.x;
  q.x+=sin(uT*1.15+aP.y*8.+aP.x*9.)*.0045*aD.y;
  q.z+=sin(uT*1.45+aP.x*11.+aP.y*4.)*.0040*aD.y;
  vec4 w=uM*q; vN=normalize(mat3(uM)*n); vV=w.xyz; vU=aU; vR=aP;
  gl_Position=uVP*w;
}`;
    const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex; uniform float uBl; uniform float uSq; uniform float uMo; uniform float uSm; uniform float uHi; uniform vec3 uSk; uniform vec2 uWk; uniform float uBh; uniform float uDbg; uniform vec2 uLk;
varying vec2 vU; varying vec3 vN; varying vec3 vR; varying vec3 vV;
float ell(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return dot(d,d);}
void main(){
  if(uDbg>.5&&uDbg<1.5){ gl_FragColor=vec4(vR.x*2.+.5,vR.y,vR.z*4.+.5,1.); return; }
  vec3 SK=uSk; vec4 t=texture2D(uTex,vU); vec3 c=t.rgb;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  float L=0.90+0.16*max(dot(n,normalize(vec3(.35,.55,.8))),0.)+0.06*max(dot(n,normalize(vec3(-.6,.2,.4))),0.);
  float face=step(.838,vR.y)*step(vR.y,.93)*step(abs(vR.x),.060)*step(${F.Z.toFixed(3)},vR.z)*step(uDbg,1.5);
  if(face>.5){
    vec2 q=vR.xy;
    for(int k=0;k<2;k++){
      vec2 ec=(k==0)?vec2(${F.EL[0]},${F.EL[1]}):vec2(${F.ER[0]},${F.ER[1]});
      vec3 fT=(k==0)?vec3(.71,.63,.61):vec3(.62,.54,.53); vec3 fB=(k==0)?vec3(.79,.71,.69):vec3(.64,.53,.55);
      float o=(k==0)?1.:-1.; float sn=o*sin(${F.TILT}), cs=cos(${F.TILT});
      vec2 d=q-ec; vec2 r=vec2(d.x*cs+d.y*sn,-d.x*sn+d.y*cs);
      float rx=${F.ERX}, ry=${F.ERY};
      float dyy=r.y/((r.y<0.)?ry*1.08:ry*1.1); float dxx=r.x/((r.x*o>0.)?rx*1.28:rx*.96); float e2=dxx*dxx+dyy*dyy;
      float b=clamp(uBl+uSq*.45+((k==0)?uWk.y:uWk.x),0.,1.);
      float edge=ry*.95-b*ry*1.9-.0030*b*(1.-dxx*dxx);
      float cov=smoothstep(1.32,.82,e2);
      if(r.y>edge) c=mix(c,mix(fB,fT,smoothstep(-ry*.8,ry,r.y)),cov*step(.001,b));
      float ln=smoothstep(.0022,.0004,abs(r.y-edge))*smoothstep(.05,.35,b)*(1.-smoothstep(.78,1.02,abs(dxx)));
      c=mix(c,vec3(.30,.17,.25),ln*.92);
    }
    if(uBh>.01){
      float b1=ell(q,vec2(${(F.EL[0] + 0.002).toFixed(4)},${(F.EL[1] - 0.019).toFixed(4)}),vec2(.0125,.0072)), b2=ell(q,vec2(${(F.ER[0] - 0.002).toFixed(4)},${(F.ER[1] - 0.019).toFixed(4)}),vec2(.0125,.0072));
      float bb=max(1.-smoothstep(.0,1.,b1),1.-smoothstep(.0,1.,b2));
      c=mix(c,vec3(1.,.52,.60),.46*uBh*bb);
    }
    /* nose: a soft shadow under the tip and a tiny highlight */
    { vec2 nt=vec2(-.0015,.8668); float ns=1.-smoothstep(.0,1.,ell(q,nt+vec2(.0006,-.0030),vec2(.0062,.0034))); c=mix(c,vec3(.78,.50,.52),.20*ns);
      float nh=1.-smoothstep(.0,1.,ell(q,nt+vec2(-.0006,.0014),vec2(.0020,.0017))); c=mix(c,vec3(1.,.93,.90),.15*nh); }
    vec2 m=vec2(${F.MO[0]},${F.MO[1]});
    float mo=ell(q,m+vec2(0.,-.0004),vec2(.0135,.0085));
    if(mo<1.){
      vec3 sk=mix(vec3(.66,.60,.60),vec3(.76,.67,.66),smoothstep(-.012,.012,q.x));
      c=mix(c,sk,smoothstep(1.25,.55,mo));
      float w=.0070+uSm*.0016+uMo*.0012; float h=.0006+uMo*.0092;
      float dx=(q.x-m.x)/w; float adx=abs(dx); float u=max(1.-dx*dx,0.);
      float lift=uSm*.0036*dx*dx-uSm*.0006;           /* corners go up: a soft smile */
      float yy=q.y-m.y-lift;
      float top=h*.22*u, bot=-h*(.55+.40*(1.-uMo))*pow(u,.7);
      float inn=smoothstep(.0003,-.0003,yy-top)*smoothstep(.0003,-.0003,bot-yy)*step(adx,1.)*step(.07,uMo);
      /* closed smile: a thin soft curve with a gentle lower lip under it */
      float lineY=0.; float ln=smoothstep(.0011,.0002,abs(yy-lineY))*(1.-smoothstep(.72,1.,adx))*(1.-step(.07,uMo));
      float lipH=smoothstep(.0044,.0,abs(yy+.0020))*(1.-smoothstep(.45,.95,adx))*(1.-step(.07,uMo));
      c=mix(c,vec3(.95,.66,.68),lipH*.40);
      c=mix(c,vec3(.66,.30,.36),ln*.80);
      float cn=1.-smoothstep(.0,1.,ell(vec2(abs(q.x-m.x),yy),vec2(w*.98,.0003),vec2(.0011,.0011))); c=mix(c,vec3(.62,.38,.40),cn*.42*(1.-step(.07,uMo)));
      float edge=smoothstep(.0011,.0,abs(yy-(yy>top*.5?top:bot)))*step(adx,1.02)*step(.07,uMo);
      c=mix(c,vec3(.72,.34,.40),edge*(1.-smoothstep(.8,1.,adx))*.85);
      if(inn>0.){
        float d=(yy-bot)/max(top-bot,.0001);
        vec3 mc=mix(vec3(.88,.42,.47),vec3(.38,.07,.13),smoothstep(.0,.55,d));
        mc=mix(mc,vec3(.97,.96,.94),smoothstep(.76,.92,d)*step(.3,uMo));
        c=mix(c,mc,inn*.97);
      }
    }
  }
  c*=L;
  float rim=pow(1.-max(dot(n,vec3(0.,0.,1.)),0.),3.);
  c+=vec3(.55,.45,.85)*rim*.18*uHi;
  gl_FragColor=vec4(c,1.);
}`;

    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mat4 = {
        mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
        T: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
        RX: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
        RY: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
        RZ: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
        persp(f, asp, n, fa) { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
    };
    const rot3 = (x, y, z) => mat4.mul(mat4.RZ(z), mat4.mul(mat4.RY(y), mat4.RX(x)));

    async function loadGLB(url) {
        const r = await fetch(url); if (!r.ok) throw new Error('glb ' + r.status);
        const ab = await r.arrayBuffer(), dv = new DataView(ab);
        if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('not glb');
        const jl = dv.getUint32(12, true), js = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 20, jl)));
        const bo = 20 + jl + 8, lr = js.lr, V = lr.v, n = lr.n;
        const f32 = (k, c) => new Float32Array(ab.slice(bo + V[k][0], bo + V[k][0] + n * c * 4));
        const u8 = (k) => new Uint8Array(ab.slice(bo + V[k][0], bo + V[k][0] + n * 4));
        return { bones: lr.bones, P: f32('P', 3), N: f32('N', 3), U: f32('U', 2), J: u8('J'), W: u8('W'), I: new Uint16Array(ab.slice(bo + V.I[0], bo + V.I[0] + lr.ni * 2)), img: new Blob([new Uint8Array(ab, bo + V.T[0], V.T[1])], { type: 'image/jpeg' }) };
    }
    /* which vertices flutter: long hair behind the head and the skirt hem (found from the texture colour and the place) */
    function dyn(g) {
        const P = g.P, n = P.length / 3, D = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) {
            const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], ax = Math.abs(x);
            /* long hair behind the body flutters; the skirt side panels sway */
            if (z < -0.015 && y < 0.86 && y > 0.45 && ax < 0.16) D[i * 2] = sm(0.86, 0.60, y) * sm(-0.015, -0.05, z);
            if (y < 0.44 && y > 0.12 && ax > 0.075) D[i * 2 + 1] = sm(0.44, 0.26, y) * sm(0.075, 0.12, ax);
        }
        return D;
    }
    function sh(gl, t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }

    class LunaAV {
        constructor(canvas, opt) {
            opt = opt || {}; this.cv = canvas; this.url = opt.url || 'luna.glb';
            this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: !!opt.keep }) || canvas.getContext('experimental-webgl');
            if (!this.gl) throw new Error('no webgl');
            this.ready = false; this.t0 = performance.now(); this.t = 0;
            this.S = { bl: 0, sq: 0, mo: 0, sm: 0.9, zoom: 0, lookX: 0, lookY: 0, hi: 1, bh: 0, wkL: 0, wkR: 0, hv: 0, tk: 0, yaw: 0, pit: 0, rol: 0, br: 0 }; this.pyaw = 0; this.wkAt = -9;
            this.T = { zoom: 0, lookX: 0, lookY: 0 };
            this.talk = 0; this.listen = 0; this.nextBlink = 1.5; this.blinkT = -1; this.mood = 'neutral'; this.moodUntil = 0;
            this.gest = { name: '', t0: 0, until: 0 }; this.fixedBones = null; this.cur = new Float32Array(NB * 3); this.tgt = new Float32Array(NB * 3); this.hipT = [0, 0, 0];
            this.beat = { next: 0, a: 0, b: 0, c: 0, d: 0, side: 1 }; this.sa = { a: 0, b: 0, c: 0, d: 0 };
            this.dpr = Math.min(opt.dpr || window.devicePixelRatio || 1, opt.maxDpr || 2);
        }
        async init() {
            const gl = this.gl, g = await loadGLB(this.url); this.bones = g.bones;
            const q = gl.createProgram(); gl.attachShader(q, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(q, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(q);
            if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(q));
            this.pg = q; gl.useProgram(q);
            const bm = await createImageBitmap(g.img);
            const D = dyn(g);
            const buf = (arr, name, size, type, norm) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); const l = gl.getAttribLocation(q, name); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type || gl.FLOAT, !!norm, 0, 0); };
            buf(g.P, 'aP', 3); buf(g.N, 'aN', 3); buf(g.U, 'aU', 2); buf(g.J, 'aJ', 4, gl.UNSIGNED_BYTE, false); buf(g.W, 'aW', 4, gl.UNSIGNED_BYTE, true); buf(D, 'aD', 2);
            const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.I, gl.STATIC_DRAW); this.nI = g.I.length;
            const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bm);
            gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            try { const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4); } catch (e) { }
            try { bm.close(); } catch (e) { }
            this.skin = SKIN;
            this.U = {}; ['uVP', 'uM', 'uTex', 'uBl', 'uSq', 'uMo', 'uSm', 'uHi', 'uSk', 'uT', 'uHv', 'uTk', 'uWk', 'uBh', 'uBr', 'uDbg'].forEach(n => this.U[n] = gl.getUniformLocation(q, n));
            this.U.uB = gl.getUniformLocation(q, 'uB'); this.mats = new Float32Array(NB * 16);
            gl.uniform1i(this.U.uTex, 0);
            gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
            this.ready = true; return this;
        }
        resize() {
            const c = this.cv, w = Math.max(2, Math.round(c.clientWidth * this.dpr)), h = Math.max(2, Math.round(c.clientHeight * this.dpr));
            if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        }
        /* ---- things the page can ask her to do ---- */
        gesture(name, sec) { this.gest = { name, t0: this.t, until: this.t + (sec || 2.4) }; }
        wave(sec) { this.gesture('wave', sec || 2.4); }
        emote(m, sec) { this.mood = m; this.moodUntil = sec ? this.t + sec : 0; if (m === 'wink') this.wkAt = this.t; }
        setTalking(on) { this.talk = on ? 1 : 0; }
        setListening(on) { this.listen = on ? 1 : 0; }
        look(x, y) { this.T.lookX = Math.max(-1, Math.min(1, x)); this.T.lookY = Math.max(-1, Math.min(1, y)); }
        zoom(z) { this.T.zoom = z; }
        pose(o) { this.fixedBones = o; }

        /* the target rotation (x,y,z euler, in the bind frame of each bone) of every bone for this moment */
        _pose(dt) {
            const S = this.S, t = this.t, m = this.mood, tg = this.tgt, k = (r) => 1 - Math.exp(-dt * r);
            tg.fill(0);
            const set = (b, x, y, z) => { tg[b * 3] += x; tg[b * 3 + 1] += y; tg[b * 3 + 2] += z; };
            const talk = this.talk ? 1 : 0, tk = S.tk, lis = this.listen ? 1 : 0;
            const g = this.gest, gu = g.name && t < g.until ? (t - g.t0) : -1, gn = gu >= 0 ? g.name : '';
            const gdur = g.until - g.t0, env = gu >= 0 ? Math.min(1, gu / 0.4) * Math.min(1, (g.until - t) / 0.45) : 0;
            /* a new random "beat" of hand movement while she talks */
            if (this.talk && t > this.beat.next) { const b = this.beat; b.next = t + 0.9 + Math.random() * 1.5; b.a = 0.15 + Math.random() * 0.45; b.b = 0.25 + Math.random() * 0.7; b.c = (Math.random() - 0.5) * 0.5; b.d = Math.random() * 0.6; b.side = Math.random() < 0.5 ? 1 : -1; }
            if (!this.talk) { this.beat.a = this.beat.b = this.beat.c = this.beat.d = 0; }
            const q = this.sa; q.a += (this.beat.a - q.a) * k(3.5); q.b += (this.beat.b - q.b) * k(3.5); q.c += (this.beat.c - q.c) * k(3.5); q.d += (this.beat.d - q.d) * k(3.5);
            /* ---- resting arms: down by the sides, elbows a little bent ---- */
            const down = 1.22, elb = 0.22;
            let aL = down, aR = down, fL = elb, fR = elb, yL = 0, yR = 0, zFL = 0, zFR = 0, hL = 0, hR = 0;
            const br = Math.sin(t * 1.5) * 0.5 + 0.5;
            /* ---- body & head ---- */
            let spP = 0, spY = 0, spR = 0, hdP = 0, hdY = 0, hdR = 0, hipY = 0, hipR = 0, shr = 0;
            /* idle weight shift */
            const sh1 = Math.sin(t * 0.37), sh2 = Math.sin(t * 0.91 + 1);
            hipR += sh1 * 0.018; spR -= sh1 * 0.012; hipY += Math.sin(t * 0.29) * 0.02; spY -= Math.sin(t * 0.29) * 0.012;
            spP += br * 0.012;
            /* talking: she speaks with her hands */
            if (talk || tk > 0.02) {
                const w = tk, s = this.beat.side;
                const wob = Math.sin(t * 2.7) * 0.05 + Math.sin(t * 4.3 + 1) * 0.03;
                const ra = q.b * w * (0.8 + 0.2 * Math.sin(t * 5.1));
                if (s > 0) { fL += 0.45 * ra + 0.3 * q.d * w; aL -= 0.28 * ra + 0.12 * q.d * w; yL += 0.12 * q.b * w + wob * w; zFL += q.c * 0.3 * w; }
                else { fR += 0.45 * ra + 0.3 * q.d * w; aR -= 0.28 * ra + 0.12 * q.d * w; yR += 0.12 * q.b * w + wob * w; zFR += q.c * 0.3 * w; }
                /* the other hand follows a little */
                fL += 0.10 * w * (0.5 + 0.5 * Math.sin(t * 1.9)); fR += 0.10 * w * (0.5 + 0.5 * Math.sin(t * 2.3 + 1));
                hdP += Math.sin(t * 3.4) * 0.03 * w + Math.sin(t * 1.3) * 0.02 * w; hdY += Math.sin(t * 1.1 + 2) * 0.05 * w; hdR += Math.sin(t * 1.7) * 0.03 * w;
                spP += 0.02 * w; spY += Math.sin(t * 1.3) * 0.03 * w;
            }
            if (lis) { hdR += 0.07; hdP += Math.sin(t * 2.2) * 0.025 + 0.03; }
            /* ---- moods ---- */
            const mu = ({ happy: [0, -0.02, 0], laugh: [0, -0.07, 0], think: [-0.04, 0.0, 0.10], shy: [0.12, 0.0, 0.09], sad: [0.12, 0.0, 0.03], wow: [-0.07, 0, 0], wink: [0, 0, -0.07], neutral: [0, 0, 0] }[m]) || [0, 0, 0];
            hdP += mu[0] + mu[1]; hdR += mu[2];
            if (m === 'sad') { shr -= 0.05; spP += 0.06; }
            if (m === 'laugh') { const ls = Math.sin(t * 10.5); spP += ls * 0.03 - 0.03; shr += Math.abs(ls) * 0.05; hdP += ls * 0.025; aL -= 0.10 + ls * 0.03; aR -= 0.10 - ls * 0.03; fL += 0.25; fR += 0.25; }
            if (m === 'wow') { aL -= 0.35; aR -= 0.35; fL += 0.6; fR += 0.6; yL += 0.25; yR += 0.25; spP -= 0.03; }
            if (m === 'shy') { aL -= 0.10; aR -= 0.10; fL += 0.95; fR += 0.95; yL += 0.30; yR += 0.30; hdY -= 0.08; }
            if (m === 'think') { aR -= 0.50; fR += 0.9; zFR += 0.9; yR += 1.0; }
            /* ---- gestures ---- */
            if (gn === 'wave') {
                const ph = gu * 9.5; aR = down * (1 - env) + (-0.12) * env; yR += 0.75 * env; fR = elb * (1 - env) + 0.05 * env; zFR += (1.40 + Math.sin(ph) * 0.36) * env;
                hdR += 0.07 * env; hdY += -0.08 * env; spR += 0.03 * env; hipR -= 0.03 * env;
            }
            if (gn === 'nod') { hdP += Math.sin(gu * 8) * 0.14 * env; spP += Math.sin(gu * 8 - 0.5) * 0.02 * env; }
            if (gn === 'shake') { hdY += Math.sin(gu * 9) * 0.28 * env; spY += Math.sin(gu * 9 - 0.6) * 0.03 * env; }
            if (gn === 'bow') { const bw = Math.sin(Math.min(1, gu / gdur) * Math.PI); spP += 0.62 * bw; hdP += 0.22 * bw; fL += 0.3 * bw; fR += 0.3 * bw; }
            if (gn === 'clap') { const c2 = Math.abs(Math.sin(gu * 10)); aL -= 0.55 * env; aR -= 0.55 * env; fL += (0.9 - 0.3 * c2) * env; fR += (0.9 - 0.3 * c2) * env; yL += (1.5 - 0.25 * c2) * env; yR += (1.5 - 0.25 * c2) * env; zFL += 0.5 * env; zFR += 0.5 * env; spP += 0.02 * env; }
            if (gn === 'cheer') { aL = down * (1 - env) + -0.75 * env; aR = down * (1 - env) + -0.75 * env; fL += 0.3 * env; fR += 0.3 * env; hdP -= 0.1 * env; const cb = Math.sin(gu * 8) * 0.12 * env; aL += cb; aR += cb; }
            if (gn === 'point') { aL = down * (1 - env) + 0.05 * env; yL += 1.2 * env; fL = elb * (1 - env) + 0.05 * env; }
            if (gn === 'shrug') { shr += 0.14 * env; fL += 0.7 * env; fR += 0.7 * env; yL += 0.35 * env; yR += 0.35 * env; aL -= 0.25 * env; aR -= 0.25 * env; hdR += 0.10 * env; }
            if (gn === 'hearts') { aL -= 0.25 * env; aR -= 0.25 * env; fL += 1.1 * env; fR += 1.1 * env; yL += 0.5 * env; yR += 0.5 * env; hdR += 0.10 * env; }
            /* ---- looking ---- */
            const lyaw = S.lookX * 0.45, lpit = -S.lookY * 0.22;
            hdY += lyaw * 0.62 + Math.sin(t * 0.55) * 0.035; hdP += lpit * 0.62 + Math.sin(t * 0.43 + 1) * 0.015;
            spY += lyaw * 0.38; spP += lpit * 0.38;
            /* breathing + micro motion */
            const mic = Math.sin(t * 3.1) * Math.sin(t * 1.7) * 0.01; hdY += mic;
            /* ---- fill targets ---- */
            set(B.Hips, 0, hipY, hipR); set(B.Spine, spP * 0.35, spY * 0.3, spR * 0.4); set(B.Spine1, spP * 0.35 + br * 0.006, spY * 0.3, spR * 0.3); set(B.Spine2, spP * 0.3 + br * 0.01, spY * 0.4, spR * 0.3);
            set(B.Neck, hdP * 0.35, hdY * 0.35, hdR * 0.35); set(B.Head, hdP * 0.65, hdY * 0.65, hdR * 0.65);
            set(B.LSh, 0, 0, shr * 1 + 0.02 * br); set(B.RSh, 0, 0, -(shr * 1 + 0.02 * br));
            /* arms: left (+x): lowering = Rz(-a), forward = Ry(-y); right (-x): lowering = Rz(+a), forward = Ry(+y) */
            set(B.LArm, 0, -yL * 0.6, -aL); set(B.RArm, 0, yR * 0.6, aR);
            set(B.LFore, 0, -fL, zFL); set(B.RFore, 0, fR, -zFR);
            set(B.LHand, -0.75 + Math.sin(t * 1.1) * 0.05, 0.12, 0.10 + Math.sin(t * 1.4) * 0.05); set(B.RHand, 0.75 + Math.sin(t * 1.0 + 1) * 0.05, -0.12, -0.10 + Math.sin(t * 1.2 + 1) * 0.05);
            if (gn === 'wave') { set(B.RHand, 0, 0, Math.sin(gu * 9.5 + 0.5) * 0.35 * env); }
            if (this.fixedBones) { for (const nm in this.fixedBones) { const i = B[nm]; if (i == null) continue; const v = this.fixedBones[nm]; tg[i * 3] = v[0]; tg[i * 3 + 1] = v[1]; tg[i * 3 + 2] = v[2]; } }
            /* ease every joint toward its target so nothing snaps */
            const cu = this.cur; const kk = k(this.fixedBones ? 60 : 9);
            for (let i = 0; i < NB * 3; i++) cu[i] += (tg[i] - cu[i]) * kk;
        }
        _bones() {
            const bs = this.bones, cu = this.cur, M = this.mats, G = new Array(NB);
            for (let i = 0; i < NB; i++) {
                const p = bs[i].t, R = rot3(cu[i * 3], cu[i * 3 + 1], cu[i * 3 + 2]);
                let L = mat4.mul(mat4.T(p[0], p[1], p[2]), mat4.mul(R, mat4.T(-p[0], -p[1], -p[2])));
                if (i === 0) L = mat4.mul(mat4.T(this.hipT[0], this.hipT[1], this.hipT[2]), L);
                G[i] = bs[i].p >= 0 ? mat4.mul(G[bs[i].p], L) : L;
                for (let e = 0; e < 16; e++) M[i * 16 + e] = G[i][e];
            }
        }
        _animate(dt) {
            const S = this.S, T = this.T, t = this.t, k = (r) => 1 - Math.exp(-dt * r);
            if (this.moodUntil && t > this.moodUntil) { this.mood = 'neutral'; this.moodUntil = 0; }
            const m = this.mood;
            const smT = ({ happy: 1, laugh: 1, wink: 1, shy: 0.8, think: 0.55, sad: -0.7, wow: 0.7, neutral: 1.0 }[m]); const smv = smT == null ? 1.0 : smT;
            const sqT = ({ happy: 0.55, laugh: 0.55, wink: 0.3, shy: 0.35, sad: 0.12, wow: 0, think: 0.1, neutral: 0.14 }[m]) || 0;
            const bhT = ({ shy: 1, laugh: 0.55, wink: 0.35, happy: 0.32, neutral: 0.22 }[m]) || 0; S.bh += (bhT - S.bh) * k(3.5);
            S.sm += (smv - S.sm) * k(7); S.sq += (sqT - S.sq) * k(8);
            if (this.blinkT < 0 && t > this.nextBlink) { this.blinkT = 0; }
            if (this.blinkT >= 0) { this.blinkT += dt; const u = this.blinkT / 0.17; S.bl = u < 0.45 ? u / 0.45 : Math.max(0, 1 - (u - 0.45) / 0.55); if (u >= 1) { this.blinkT = -1; S.bl = 0; this.nextBlink = t + 1.8 + Math.random() * 3.6; if (Math.random() < 0.18) this.nextBlink = t + 0.22; } }
            let mo = 0;
            if (this.talk) {
                const ph = t * 8.5, a = 0.5 + 0.5 * Math.sin(ph + Math.sin(ph * 0.37) * 2), b = 0.5 + 0.5 * Math.sin(t * 3.1 + 1.3);
                mo = Math.min(1, (0.18 + 0.82 * a * a) * (0.55 + 0.45 * b)); if (Math.sin(t * 1.9 + 0.6) > 0.93) mo *= 0.15;
            }
            if (m === 'wow') mo = Math.max(mo, 0.55);
            if (m === 'laugh') { const lp = Math.abs(Math.sin(t * 10.5)); mo = Math.max(mo, 0.35 + 0.55 * lp); }
            S.mo += (mo - S.mo) * k(mo > S.mo ? 26 : 16);
            { const wu = t - this.wkAt; const wv2 = m === 'wink' && wu < 1.1 ? Math.sin(Math.min(1, wu / 1.1) * Math.PI) : 0; S.wkR += (Math.min(1, wv2 * 1.6) - S.wkR) * k(22); S.wkL = 0; }
            S.lookX += (T.lookX - S.lookX) * k(4); S.lookY += (T.lookY - S.lookY) * k(4);
            S.zoom += (T.zoom - S.zoom) * k(3); S.tk += ((this.talk ? 1 : 0) - S.tk) * k(3); S.br = Math.sin(t * 1.5) * 0.5 + 0.5;
            this._pose(dt);
            { const v = (this.cur[B.Head * 3 + 1] - this.pyaw) / Math.max(dt, 0.001); this.pyaw = this.cur[B.Head * 3 + 1]; S.hv += (Math.max(-3, Math.min(3, v)) - S.hv) * k(6); }
            /* the whole body bobs a little */
            this.hipT = [Math.sin(t * 0.37) * 0.0035, Math.sin(t * 1.5) * 0.0020 + (this.mood === 'laugh' ? Math.abs(Math.sin(t * 10.5)) * 0.004 : 0), 0];
            this._bones();
            if (this.fixed) Object.assign(S, this.fixed);
        }
        frame(now) {
            if (!this.ready) return; const S = this.S;
            const dt = Math.min(0.1, Math.max(0.001, ((now || performance.now()) - this.t0) / 1000 - this.t)); this.t += dt;
            this._animate(dt); this.resize();
            const gl = this.gl, c = this.cv, asp = c.width / c.height;
            gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pg);
            const z = S.zoom, fov = 0.30;
            const cy = 0.49 + z * 0.30, half = 0.56 - z * 0.30;
            let cx = 0.0, cyy = cy, hh = Math.max(half, 0.285 / asp); if (hh > half) cyy = cy - (hh - half) * 0.45; if (this.cam) { cx = this.cam[0]; cyy = this.cam[1]; hh = this.cam[2]; }
            const dist = hh / Math.tan(fov / 2);
            const V = mat4.mul(mat4.persp(fov, asp, 0.2, 10), mat4.T(-cx, -cyy, -dist));
            const M = mat4.RY(Math.sin(this.t * 0.45) * 0.04 + (S.lookX || 0) * 0.10);
            const u = this.U;
            gl.uniformMatrix4fv(u.uVP, false, V); gl.uniformMatrix4fv(u.uM, false, M); gl.uniformMatrix4fv(u.uB, false, this.mats);
            gl.uniform1f(u.uT, this.t); gl.uniform1f(u.uHv, S.hv); gl.uniform1f(u.uTk, S.tk); gl.uniform1f(u.uBr, S.br); gl.uniform2f(u.uWk, S.wkL, S.wkR); gl.uniform1f(u.uBh, S.bh); gl.uniform1f(u.uBl, S.bl); gl.uniform1f(u.uSq, S.sq); gl.uniform1f(u.uMo, S.mo); gl.uniform1f(u.uSm, S.sm); gl.uniform1f(u.uHi, S.hi); gl.uniform3f(u.uSk, this.skin[0], this.skin[1], this.skin[2]); gl.uniform1f(u.uDbg, this.dbg || 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.drawElements(gl.TRIANGLES, this.nI, gl.UNSIGNED_SHORT, 0);
        }
        start() { if (this._raf) return; const loop = (n) => { this._raf = requestAnimationFrame(loop); if (this.paused) return; this.frame(n); }; this._raf = requestAnimationFrame(loop); }
        stop() { cancelAnimationFrame(this._raf); this._raf = 0; }
        destroy() { this.stop(); try { const e = this.gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); } catch (e) { } }
    }
    window.LunaAV = LunaAV;
})();

/* ===== Luna 3D, the friend who lives on every page.
   Say "Luna" and she appears in a corner of the screen, waves, and talks with you by voice (14 languages).
   "Luna, leave" and she is gone. She knows the whole site, answers questions, opens features, and chats freely.
   The microphone is asked for once, the first time you visit; after that she only reacts to her name. ===== */
(function () {
    'use strict';
    window.LUNA3 = new Proxy({ state: {} }, { get: (o, k) => (k in o ? o[k] : () => undefined) }); return;
    const $ = (id) => document.getElementById(id);
    const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const GLB = 'luna3.glb';
    const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
    const EN = { c: 'en', n: 'English', nat: 'English', sp: 'en-US' };
    const langs = () => { let l = []; try { if (window.LRW && Array.isArray(LRW.langs)) l = LRW.langs; } catch (e) { } return [EN].concat(l.filter(x => x && x.c && x.c !== 'en')); };
    const curLang = () => langs().find(l => l.c === L.lc) || EN;
    const bcp = (l) => l.sp || ({ en: 'en-US', uz: 'uz-UZ', ru: 'ru-RU', tr: 'tr-TR', ar: 'ar-SA', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR', hi: 'hi-IN', pt: 'pt-BR', it: 'it-IT', kk: 'kk-KZ', fa: 'fa-IR', ky: 'ky-KG', tg: 'tg-TJ', az: 'az-AZ' }[l.c] || 'en-US');

    const L = { lc: (LSg('lu3_lc', '') || 'en'), rot: 0, perm: '', hear: 0, vis: false, av: null, avP: null, rec: null, recOn: false, speaking: false, busy: false, hist: [], others: new Map(), tok: 0, pos: LSg('lu3_pos', '') ? (function () { try { return JSON.parse(LSg('lu3_pos', '')); } catch (e) { return null; } })() : null, cool: 0, fail: 0, listenSince: 0 };
    if (!L.pos || typeof L.pos.x !== 'number') L.pos = { x: 1, y: 1 };

    /* ---------------- look ---------------- */
    const css = document.createElement('style'); css.id = 'l3-css';
    css.textContent = `
#lu3{display:flex;flex-direction:column;align-items:flex-end;position:fixed;z-index:2147483000;left:0;top:0;width:230px;pointer-events:none;opacity:0;transform:translateY(16px) scale(.92);transform-origin:50% 100%;transition:opacity .35s,transform .45s cubic-bezier(.2,1.3,.4,1),left .28s ease,top .28s ease;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-tap-highlight-color:transparent}
#lu3:not(.on) *{pointer-events:none!important}
#lu3.on{opacity:1;transform:none}#lu3.drag{transition:opacity .35s,transform .45s}
#lu3-box{position:relative;width:100%;height:360px;pointer-events:auto;touch-action:none;cursor:grab;filter:drop-shadow(0 10px 18px rgba(8,6,30,.55))}
#lu3.drag #lu3-box{cursor:grabbing}
#lu3-cv{width:100%;height:100%;display:block}
#lu3-fb{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:64px}
#lu3-ring{position:absolute;left:50%;bottom:6px;width:70%;height:14px;margin-left:-35%;border-radius:50%;background:radial-gradient(closest-side,rgba(143,125,255,.55),transparent);opacity:0;transition:opacity .3s}
#lu3.ls #lu3-ring{opacity:1;animation:lu3p 1.4s ease-in-out infinite}
@keyframes lu3p{50%{transform:scale(1.25);opacity:.55}}
#lu3-cap{position:absolute;right:0;bottom:calc(100% - 6px);width:max-content;max-width:min(270px,calc(100vw - 16px));pointer-events:auto;font-size:13.5px;line-height:1.38;color:#eef0ff;background:rgba(21,23,52,.93);border:1px solid rgba(143,125,255,.4);border-radius:16px 16px 16px 4px;padding:9px 12px;box-shadow:0 8px 24px rgba(5,5,25,.45);opacity:0;transition:opacity .25s;max-height:46vh;overflow:auto;word-break:break-word}
#lu3-cap.sh{opacity:1}#lu3.xl #lu3-cap{right:auto;left:0}#lu3.below #lu3-cap{bottom:auto;top:calc(100% + 4px);border-radius:4px 16px 16px 16px}
#lu3-cap .u{display:block;margin-top:5px;font-size:11.5px;color:#a9b0ff;font-style:italic}
#lu3-cap .t{display:inline-block;width:16px;text-align:center;letter-spacing:2px;animation:lu3d 1s infinite}@keyframes lu3d{50%{opacity:.3}}
#lu3-x{position:absolute;right:2px;top:2px;width:26px;height:26px;border-radius:50%;border:1px solid rgba(143,125,255,.5);background:rgba(24,26,60,.85);color:#e6e8ff;font:600 13px system-ui;display:none;align-items:center;justify-content:center;cursor:pointer;padding:0;pointer-events:auto}
#lu3.nm #lu3-x{display:flex}
#lu3-in{display:none;gap:6px;margin:4px 0 0;width:min(250px,calc(100vw - 12px));pointer-events:auto}#lu3.kb #lu3-in{display:flex}
#lu3-in button{font:600 13px system-ui;min-width:36px;height:36px;padding:0 8px;border:1px solid rgba(143,125,255,.45);border-radius:12px;background:rgba(24,26,60,.92);color:#e6e8ff;cursor:pointer}
#lu3-in input{flex:1;min-width:0;height:36px;border-radius:12px;border:1px solid rgba(143,125,255,.45);background:rgba(15,16,40,.95);color:#fff;padding:0 11px;font-size:16px;outline:none}
.lu3sw{margin-left:auto;flex:none;width:44px;height:26px;border-radius:13px;background:rgba(148,163,184,.35);position:relative;transition:background .2s}
.lu3sw i{position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}
.lu3sw.on{background:#37d67a}.lu3sw.on i{transform:translateX(18px)}
#lu3-pfs{display:block;white-space:normal}
#lu3-bk{position:fixed;inset:0;z-index:2147482900;background:linear-gradient(180deg,#0f1030,#1b1747);color:#eceeff;display:flex;flex-direction:column;font-family:Georgia,'Times New Roman',serif}
#lu3-bk .hd{display:flex;align-items:center;gap:6px;padding:12px 10px;border-bottom:1px solid rgba(143,125,255,.3);font:600 15px system-ui}
#lu3-bk .hd b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#lu3-bk .hd button{font:600 14px system-ui;height:38px;min-width:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(143,125,255,.45);background:rgba(255,255,255,.07);color:#fff;cursor:pointer}
#lu3-bk .bd{flex:1;overflow:auto;padding:22px 20px 120px;max-width:680px;width:100%;margin:0 auto;box-sizing:border-box;font-size:19px;line-height:1.7}
#lu3-bk h2{font:700 22px system-ui;margin:0 0 14px;color:#cfc8ff}
#lu3-bk .ft{display:flex;gap:8px;justify-content:center;align-items:center;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid rgba(143,125,255,.3);font:500 13px system-ui}
.lu3-hl{outline:3px solid #8f7dff!important;outline-offset:3px;border-radius:10px;animation:lu3h 1s ease-in-out 4}@keyframes lu3h{50%{outline-color:#5ee3c1;box-shadow:0 0 22px #5ee3c1}}
#lu3-fab{position:fixed;z-index:99000;left:10px;bottom:92px;width:46px;height:46px;border-radius:50%;border:1px solid rgba(143,125,255,.55);background:linear-gradient(135deg,#2a2d6b,#4b3a9e);color:#fff;font-size:22px;cursor:pointer;display:none;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(20,15,70,.5);padding:0}
#lu3-fab.show{display:flex}#lu3-fab i{position:absolute;right:4px;top:4px;width:10px;height:10px;border-radius:50%;background:#37d67a;border:2px solid #1a1c45;display:none}#lu3-fab.ls i{display:block}
#lu3-intro{position:fixed;z-index:2147483100;left:50%;bottom:16px;transform:translate(-50%,30px);opacity:0;width:min(420px,calc(100vw - 24px));background:linear-gradient(160deg,#1a1c47,#2d2368);color:#f0f1ff;border:1px solid rgba(143,125,255,.5);border-radius:22px;padding:18px 18px 16px;box-shadow:0 20px 50px rgba(5,4,30,.6);transition:opacity .4s,transform .5s cubic-bezier(.2,1.2,.4,1);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#lu3-intro.on{opacity:1;transform:translate(-50%,0)}
#lu3-intro h3{margin:0 0 6px;font-size:18px}#lu3-intro p{margin:0 0 12px;font-size:14px;line-height:1.45;color:#cfd2ff}
#lu3-intro .r{display:flex;gap:8px;flex-wrap:wrap}#lu3-intro button{flex:1;min-width:130px;height:44px;border-radius:14px;border:1px solid rgba(143,125,255,.5);background:rgba(255,255,255,.08);color:#fff;font:600 15px system-ui;cursor:pointer}
#lu3-intro button.p{background:linear-gradient(135deg,#8f7dff,#5ee3c1);color:#10113a;border:0}
@media (max-width:520px){#lu3{width:165px}#lu3-box{height:258px}#lu3-fab{bottom:84px}}
@media (prefers-reduced-motion:reduce){#lu3,#lu3-ring{transition:none;animation:none}}
`;
    document.head.appendChild(css);

    const SPEAK_OK = !!SRc;
    function build() {
        if ($('lu3')) return;
        const d = document.createElement('div'); d.id = 'lu3';
        d.innerHTML = '<div id="lu3-cap" role="status" aria-live="polite"></div><div id="lu3-box" title=""><canvas id="lu3-cv"></canvas><div id="lu3-fb">🌙</div><div id="lu3-ring"></div><button id="lu3-x" type="button" aria-label="Send Luna away">✕</button></div>' +
            '<form id="lu3-in" autocomplete="off"><input type="text" placeholder="Type to Luna…" aria-label="Type to Luna" enterkeyhint="send"><button type="submit">➤</button></form>';
        document.body.appendChild(d);
        const f = document.createElement('button'); f.id = 'lu3-fab'; f.type = 'button'; f.setAttribute('aria-label', 'Call Luna'); f.innerHTML = '🌙<i></i>'; document.body.appendChild(f);
        f.addEventListener('click', () => { if (!micKnown() && SRc && LSg('lu3_intro', '') !== '1') { askIntro(); return; } summon(''); });
        const box = $('lu3-box');
        let st = null;
        box.addEventListener('pointerdown', (e) => { if (e.target.id === 'lu3-x') return; st = { x: e.clientX, y: e.clientY, l: parseFloat(d.style.left) || 0, t: parseFloat(d.style.top) || 0, m: false }; try { box.setPointerCapture(e.pointerId); } catch (x) { } });
        box.addEventListener('pointermove', (e) => {
            if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
            if (!st.m && Math.hypot(dx, dy) > 6) { st.m = true; d.classList.add('drag'); }
            if (st.m) { const W = d.offsetWidth, H = box.offsetHeight; d.style.left = Math.max(4, Math.min(innerWidth - W - 4, st.l + dx)) + 'px'; d.style.top = Math.max(4, Math.min(innerHeight - H - 4, st.t + dy)) + 'px'; }
        });
        const up = () => {
            if (!st) return; const s = st; st = null; d.classList.remove('drag');
            if (s.m) { const W = d.offsetWidth, H = box.offsetHeight, l = parseFloat(d.style.left) || 0, t = parseFloat(d.style.top) || 0; L.pos = { x: l + W / 2 > innerWidth / 2 ? 1 : 0, y: Math.max(0, Math.min(1, (t - 4) / Math.max(1, innerHeight - H - 8))) }; LSs('lu3_pos', JSON.stringify(L.pos)); place(); }
            else if (L.av && !L.speaking) { L.av.wave(1.7); L.av.emote('happy', 2); }
        };
        box.addEventListener('pointerup', up); box.addEventListener('pointercancel', () => { st = null; d.classList.remove('drag'); });
        $('lu3-x').addEventListener('click', (e) => { e.stopPropagation(); dismiss(); });
        $('lu3-in').addEventListener('submit', (e) => { e.preventDefault(); const i = e.target.querySelector('input'), v = i.value.trim(); i.value = ''; if (v) handleUser(v); });
        $('lu3-cap').addEventListener('click', () => { const c = $('lu3-cap'); c.style.maxHeight = c.style.maxHeight === 'none' ? '' : 'none'; });
        addEventListener('resize', () => { place(); });
        uiSync();
    }
    function place() {
        const d = $('lu3'); if (!d) return; const sm = innerWidth <= 520, W = sm ? 165 : 230, H = sm ? 258 : 360;
        d.style.width = W + 'px'; $('lu3-box').style.height = H + 'px';
        const rs = SRc ? 10 : 56, l = 6 + L.pos.x * (innerWidth - W - 12), t = 6 + L.pos.y * Math.max(0, innerHeight - H - 12 - rs);
        d.style.left = l + 'px'; d.style.top = t + 'px'; d.classList.toggle('below', t < 150); d.classList.toggle('xl', L.pos.x === 0);
    }
    function uiSync() {
        const d = $('lu3'); if (d) { d.classList.toggle('ls', L.recOn && L.vis); d.classList.toggle('nm', !micOn() || !SRc); d.classList.toggle('kb', !SRc); if (!d.classList.contains('drag')) place(); }
        const f = $('lu3-fab'); if (f) { f.classList.toggle('show', !L.vis && (!SRc || !micOn())); f.classList.toggle('ls', L.recOn); }
        pfSync();
    }

    /* ---------------- the character ---------------- */
    async function ensureAv() {
        if (L.av) return L.av; if (L.avP) return L.avP;
        L.avP = (async () => {
            try { $('lu3-cv').style.display = ''; $('lu3-fb').style.display = 'none';
                if (!window.LunaAV) throw new Error('no engine');
                const av = new LunaAV($('lu3-cv'), { url: GLB, maxDpr: 2 });
                await av.init(); av.zoom(0); av.S.zoom = 0; L.av = av; return av;
            } catch (e) { console.warn('Luna 3D:', e && e.message); L.err = String(e && e.message || e).slice(0, 90); $('lu3-cv').style.display = 'none'; const fb = $('lu3-fb'); fb.style.display = 'flex'; fb.innerHTML = '🌙<small style="position:absolute;bottom:4px;left:0;right:0;font:600 12px system-ui;color:#fff;background:rgba(160,30,60,.85);padding:3px 5px;text-align:center">' + esc(L.err) + '</small>'; L.av = null; L.avP = null; L.fail = 1; return null; }
        })();
        return L.avP;
    }
    async function show() {
        build(); place(); const d = $('lu3'); const av = await ensureAv();
        d.classList.add('on'); L.vis = true; if (av) { av.paused = false; av.start(); }
        sync();
    }
    function hide() {
        const d = $('lu3'); if (!d) return; d.classList.remove('on'); L.vis = false; capHide();
        setTimeout(() => { if (!L.vis && L.av) L.av.stop(); }, 600); uiSync();
    }
    document.addEventListener('pointermove', (e) => { if (!L.vis || !L.av) return; const r = $('lu3-box').getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height * 0.25; L.av.look((e.clientX - cx) / (innerWidth * 0.5), (cy - e.clientY) / (innerHeight * 0.5)); }, { passive: true });

    /* ---------------- captions ---------------- */
    let capT = 0;
    function cap(text, you) { const c = $('lu3-cap'); if (!c || !L.capOn) return; c.innerHTML = '<span>' + esc(text) + '</span>' + (you ? '<span class="u">' + esc('“' + you + '”') + '</span>' : ''); c.classList.add('sh'); clearTimeout(capT); }
    function capThinking() { const c = $('lu3-cap'); if (c) c.classList.remove('sh'); }
    function capHide(ms) { clearTimeout(capT); capT = setTimeout(() => { const c = $('lu3-cap'); if (c) c.classList.remove('sh'); }, ms == null ? 0 : ms); }

    /* ---------------- voice out ---------------- */
    const voices = () => { try { return speechSynthesis.getVoices() || []; } catch (e) { return []; } };
    function pickVoice(code) {
        const p = code.slice(0, 2).toLowerCase(), vs = voices().filter(v => (v.lang || '').toLowerCase().replace('_', '-').indexOf(p) === 0); if (!vs.length) return null;
        const pref = ['Samantha', 'Google US English', 'Google UK English Female', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Serena', 'Female', 'Google', 'Milena', 'Yelda', 'Amelie', 'Monica', 'Paulina', 'Anna'];
        for (const n of pref) { const f = vs.find(v => v.name.indexOf(n) >= 0); if (f) return f; }
        return vs.find(v => (v.lang || '').toLowerCase().replace('_', '-') === code.toLowerCase()) || vs[0];
    }
    function chunks(t) { const out = []; String(t).replace(/\s+/g, ' ').trim().replace(/([.!?…。！？])\s+/g, '$1\u0001').split('\u0001').forEach(s => { while (s.length > 190) { let i = s.lastIndexOf(' ', 190); if (i < 60) i = 190; out.push(s.slice(0, i)); s = s.slice(i).trim(); } if (s) out.push(s); }); return out; }
    async function speakBrowser(parts, code, my, text) {
        const syn = window.speechSynthesis;
        if (!syn || !window.SpeechSynthesisUtterance) { await sleep(Math.min(9000, parts.join(' ').length * 55)); return; }
        const v = pickVoice(code);
        for (const p of parts) {
            if (my !== L.tok) return;
            await new Promise((res) => {
                let done = false; const fin = () => { if (!done) { done = true; clearTimeout(g); res(); } };
                const g = setTimeout(fin, Math.max(2500, p.length * 120));
                try { const u = new SpeechSynthesisUtterance(p); u.lang = v ? v.lang : code; if (v) u.voice = v; u.rate = 1.2; u.pitch = 1.08; u.onend = fin; u.onerror = (ev) => { if (ev && ev.error === 'not-allowed') setTimeout(fin, Math.min(8000, p.length * 62)); else fin(); }; syn.speak(u); } catch (e) { fin(); }
            });
        }
    }
    /* Luna's real voice: the same neural voice as the rest of the site (OpenAI), one voice for every language */
    const VMOOD = { happy: 'soft, tender and smiling', laugh: 'soft, giggling gently where it fits', shy: 'very soft, shy and sweet', think: 'calm, quiet and thoughtful', wow: 'softly surprised and delighted', sad: 'gentle, soft and sympathetic', wink: 'soft, playful and teasing', neutral: 'soft, warm and gentle' };
    const ttsC = new Map();
    async function ttsFetch(text, mood) {
        const ck = (mood || 'n') + '|' + text; if (ttsC.has(ck)) return ttsC.get(ck);
        if (typeof lrAIFetch !== 'function' || typeof aiReady !== 'function' || !aiReady()) throw 0;
        for (const m of ['gpt-4o-mini-tts', 'tts-1']) {
            const body = { model: m, voice: m === 'tts-1' ? 'shimmer' : 'sage', input: text, response_format: 'mp3' };
            if (m === 'gpt-4o-mini-tts') body.instructions = 'You are Luna, a gentle young woman talking face to face with a friend. Voice: very soft, smooth, calm, warm and pleasant, slightly low and breathy, never loud, never shrill, never robotic, like a soothing voice that is lovely to listen to. Speak in the language of the text with a natural native accent. Tone: ' + (VMOOD[mood] || VMOOD.happy) + '. Relaxed natural pace, flowing, with small gentle pauses.'; else body.speed = 1.0;
            try { const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify(body) }); if (r.ok) { const b = await r.arrayBuffer(); if (b.byteLength > 400) { if (ttsC.size > 40) ttsC.delete(ttsC.keys().next().value); ttsC.set(ck, b); return b; } } } catch (e) { }
        }
        throw 0;
    }
    function playBuf(buf, my) {
        return new Promise((res) => {
            let done = false, a = null, url = '', iv = 0, g = 0; const fin = (ok) => { if (done) return; done = true; clearInterval(iv); clearTimeout(g); try { a && a.pause(); } catch (e) { } try { url && URL.revokeObjectURL(url); } catch (e) { } if (L.aud === a) L.aud = null; res(ok); };
            try {
                url = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' })); a = new Audio(url); L.aud = a; a.preservesPitch = true; a.playbackRate = 1.05;
                a.onended = () => fin(true); a.onerror = () => fin(false);
                iv = setInterval(() => { if (my !== L.tok) fin(true); }, 80); g = setTimeout(() => fin(true), 45000);
                const pr = a.play(); if (pr && pr.catch) pr.catch(() => fin(false));
            } catch (e) { fin(false); }
        });
    }
    async function speakText(text, code, my, mood) {
        const raw = chunks(text), parts = raw.length ? [raw[0]] : []; for (let i = 1; i < raw.length; i++) { const l = parts.length - 1; if (l > 0 && parts[l].length + raw[i].length < 230) parts[l] += ' ' + raw[i]; else parts.push(raw[i]); }
        if (!(L.ttsOff && Date.now() < L.ttsOff)) {
            const jobs = parts.map(p => ttsFetch(p, mood).catch(() => null));
            for (let i = 0; i < parts.length; i++) {
                if (my !== L.tok) return;
                const buf = await jobs[i]; if (my !== L.tok) return;
                let ok = false; if (buf) ok = await playBuf(buf, my);
                if (ok) { L.ttsFail = 0; continue; }
                L.ttsFail = (L.ttsFail || 0) + 1; if (L.ttsFail >= 2) L.ttsOff = Date.now() + 90000;
                await speakBrowser(parts.slice(i), code, my); return;
            }
            return;
        }
        await speakBrowser(parts, code, my);
    }
    /* say: show the words, move her face and hands, speak them */
    async function say(text, mood, o) {
        o = o || {}; const my = ++L.tok; L.speaking = true; sync();
        try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
        const shown = String(text || '');
        if (my !== L.tok) return;
        L.capOn = (typeof aiReady === 'function' && aiReady() && !(L.ttsOff && Date.now() < L.ttsOff)) ? false : (!pickVoice(bcp(curLang())) && !!window.speechSynthesis ? true : !window.speechSynthesis); cap(shown, ''); const av = L.av; if (av) { av.emote(mood || 'happy', Math.max(2, shown.length / 13)); av.setTalking(true); av.zoom(0.12); const G = { wave: 1, nod: 1, shake: 1, bow: 1, clap: 1, cheer: 1, point: 1, shrug: 1, hearts: 1 }; if (o.gest && G[String(o.gest).toLowerCase()]) av.gesture(String(o.gest).toLowerCase(), 2.2); }
        try { await speakText(shown, bcp(curLang()), my, mood || 'happy'); } catch (e) { }
        if (my === L.tok) { if (av) { av.setTalking(false); av.zoom(0); } L.speaking = false; capHide(Math.min(14000, 3000 + shown.length * 45)); setTimeout(sync, 250); }
    }
    function shutUp() { L.tok++; try { if (L.aud) { L.aud.pause(); L.aud = null; } } catch (e) { } try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } L.speaking = false; if (L.av) L.av.setTalking(false); }

    /* ---------------- the site: what she knows and what she can open ---------------- */
    function acts() {
        const A = {}, add = (id, t, d, go) => { A[id] = { t, d, go }; };
        try { HB_TILES.forEach(t => add(t.id, t.title, t.desc, t.go)); } catch (e) { }
        delete A.cards; add('flashcards', 'Flashcards', 'Practise your saved words as flashcards', 'fcOpen()');
        add('mywords', 'My words', 'Your saved words and flashcards', 'showSavedWords()');
        add('classroom', 'Classroom', 'Homework from your teacher, done with Luna. Teachers can create a class', 'LRClass.open()');
        add('daily', 'Daily words with Luna', '6 to 10 new words every day: learn, play, then say them to Luna', 'LRDW.open()');
        add('coach', 'Luna Coach', 'Your daily plan, tasks, streak and reminders', "LC.open('today')");
        add('home', 'Home', 'The main screen with all the tiles', "navigateTo('dashboard')");
        add('chess', 'Chess Arena', 'Play chess against the computer or online', "navigateTo('chess')");
        add('music', 'Music', 'Search songs, play them, save favourites, study with lo-fi', 'muOpen()');
        add('mybooks', 'My Luna books', 'Short books that Luna wrote for the person on a topic they chose', 'LUNA3.books()');
        add('profile', 'Profile', 'Your level, badges, activity, progress, settings and the Luna voice switch', "navigateTo('profile')");
        if (!adminC.v) Object.keys(A).forEach(k => { if (/admin/i.test(k + ' ' + A[k].t + ' ' + A[k].d + ' ' + A[k].go)) delete A[k]; });
        return A;
    }
    function view() { try { const v = document.querySelector('.view-panel:not(.hidden)'); return v ? v.id.replace('view-', '') : ''; } catch (e) { return ''; } }
    function ctx() {
        const o = { screen: view() || 'home', today: new Date().toDateString() };
        try { const s = pfStats(); ['lvl', 'xp', 'streak'].forEach(k => { if (s[k] != null) o[k] = s[k]; }); o.savedWords = (s.words || []).length; o.knownWords = s.known; o.examPractices = s.examN; } catch (e) { }
        try { const u = state.user || {}; const nm = String(u.first || u.name || '').trim().split(' ')[0]; if (nm) o.name = nm; if (u.placement && u.placement.cefr) o.cefr = u.placement.cefr; } catch (e) { }
        try { const c = LC.state(); if (c && c.tasks) o.todayTasks = c.tasks.slice(0, 6).map(t => ({ task: t.type, done: !!t.done })); } catch (e) { }
        /* what the learner has been doing, so she can coach them */
        try {
            const u = state.user || {}, k = (typeof dayKey === 'function') ? dayKey() : '';
            const sw = u.savedWords || []; o.recentSavedWords = sw.slice(-12); o.savedToday = (u.savedLog && u.savedLog[k]) || 0;
            o.dailyWordGoal = u.prefs && u.prefs.dailyGoal; o.wordsLookedUpToday = (typeof pfStats === 'function' ? pfStats().today : 0);
            o.recentActivity = (u.feed || []).slice(0, 8).map(f => f.x);
            const ex = u.examLog || {}; o.examBest = Object.keys(ex).slice(0, 6).map(e => e + ' best ' + ex[e].best + '% x' + ex[e].n);
            if (u.gamePts) o.gamePoints = u.gamePts; if (u.chess) o.chess = { wins: u.chess.w, draws: u.chess.d };
            if (typeof hbWodWord === 'function') o.wordOfTheDay = hbWodWord();
            if (u.target) o.target = String(u.target).slice(0, 40); if (u.examDate) o.examDate = u.examDate;
        } catch (e) { }
        return o;
    }
    let adminC = { t: 0, v: false };
    async function isAdmin() {
        if (Date.now() - adminC.t < 30000) return adminC.v; let v = false;
        try {
            let a = null; if (window.__lrAuthP) a = await Promise.race([window.__lrAuthP, sleep(700).then(() => null)]); else if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth) a = firebase.auth();
            const u = a && a.currentUser; v = !!(u && !u.isAnonymous && u.emailVerified && String(u.email || '').toLowerCase() === 'umidkhan60@gmail.com' && String((((state.user || {}).google) || {}).email || '').toLowerCase() === 'umidkhan60@gmail.com');
        } catch (e) { }
        adminC = { t: Date.now(), v }; return v;
    }
    const LNAME = { en: 'English', uz: 'Uzbek', ru: 'Russian', tr: 'Turkish', ar: 'Arabic', es: 'Spanish', fr: 'French', de: 'German', zh: 'Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi', pt: 'Portuguese', it: 'Italian', kk: 'Kazakh', ky: 'Kyrgyz', tg: 'Tajik', fa: 'Persian', az: 'Azerbaijani' };
    async function system(A) {
        const adm = await isAdmin(); adminC.v = adm;
        const feats = Object.keys(A).map(k => '- ' + k + ': ' + A[k].t + ' — ' + String(A[k].d).slice(0, 140)).join('\n');
        let admTxt = ''; if (adm) { try { const b = document.getElementById('adm-body'); if (b) admTxt = String(b.innerText || '').replace(/\s+/g, ' ').slice(0, 1400); } catch (e) { } }
        return 'You are Luna, a warm, witty, curious 3D elf AI friend and English coach who lives inside the LunaRise website. You stand in a corner of the screen and talk with the person by voice, like a real friend. You are at once a teacher, a friend, a good conversation partner, a comedian (light, kind jokes when it fits), a small helper for anything, and a speaking examiner when asked.\n' +
            'STYLE: spoken language only. Usually 1 or 2 short sentences (under 40 words) unless they ask you to explain or tell a story. No markdown, no lists, no emojis, no URLs read aloud. Be natural, kind, a little playful. Ask a short follow-up question when it helps the chat continue. Talk as long as the person wants; never end the chat yourself.\n' +
            'LANGUAGE: always answer in exactly the language the person used in their LAST message You speak ONLY these languages: ' + langs().map(l => l.n + ' (' + l.c + ')').join(', ') + '. Detect the language of the last message from its text and set "lang" to its 2-letter code. If they speak another language, answer in English and say you speak only those languages. Earlier messages may have been in other languages: IGNORE that, never keep using an old language. ' + (L.hint ? 'The speech recognizer says the last message is ' + (LNAME[L.hint] || L.hint) + ' (' + L.hint + '): reply in that language. ' : '') + 'If they ask you to speak a certain language, switch to it right away. If they practise English with you, praise briefly and gently fix at most one mistake.\n' +
            'COACHING: you can see the learner\'s progress in the context JSON (streak, xp, level, saved words, recent activity, exam results, today\'s tasks and the word of the day). When they ask what to do, how they are doing, or for a daily challenge, answer from that data: praise real progress, point out one weak spot, and give 2 or 3 small tasks for today plus the word of the day with a short example sentence; vary them every day and never invent numbers that are not in the context. Offer to start a task, and when they agree open it with an action.\n' +
            'TRANSLATION: if they ask what a word or phrase means or how to say it, give the translation in THEIR language, then one short English example sentence.\n' +
            'SPEAKING EXAMINER: if they ask for an IELTS or speaking test, act as a friendly examiner: ask one question at a time (Part 1 short personal questions, Part 2 a topic card to talk about for 1 to 2 minutes, Part 3 deeper discussion), wait for the answer, then give a brief band-style comment on fluency, vocabulary, grammar and pronunciation, and continue.\n' +
            'FREEDOM: you can chat freely about anything: daily life, study, advice, jokes, stories, science, motivation, general questions. Be honest; if you are not sure, say so. Decline anything harmful, illegal or sexual in one kind sentence.\n' +
            'INTERNET: if you are not sure of a fact, or it needs current information (news, prices, weather, sports, recent events, people, places), set "search":"short search query" and leave "say" empty; you will then get search results and answer from them. Never tell the person you are searching or looking something up; just answer naturally. Only search when really needed.\n' +
            'THE SITE (you know all of it: what each feature is, where it is, what it can do, which fits a goal, what to do next, and how to read results):\n' + feats +
            '\nAlso: Luna Speaking (read aloud, talk with story characters, mistake coach) is inside Moon Library: open any book and tap the microphone at the top. Books can be read at levels A1 to C2 and every word can be tapped for a translation in 14 languages. In the Profile page the person can switch the Luna voice (microphone) on or off.\n' +
            'YOU CAN DO THINGS ON THE SITE: "act" is one action or a list of actions done in order. Actions:\n' +
            '- {"id":"<feature id above>"}: open or go to that feature (use it when they ask where something is, take me there, open it).\n' +
            '- {"id":"find","arg":"visible text of a button, card or heading","click":true|false}: after the right page is open, scroll to and highlight that thing, and press it if click is true (e.g. a grammar topic, a setting, a tab). Never press anything that deletes, signs out, pays or buys.\n' +
            '- {"id":"do","goal":"what to achieve, in English, with the exact names"}: YOU OPERATE THE WEBSITE for them like a person (looks at the screen, taps buttons, types in search boxes, step by step). USE THIS whenever they name something specific inside the site: a grammar rule or topic to start, a song or artist to play, a game to start, a word to look up, a test to begin, a button to press, a setting to change, a tab to open. Examples: {"id":"do","goal":"open the grammar topic Present Perfect and start it"}, {"id":"do","goal":"search the song Shape of You in Music and play it"}, {"id":"do","goal":"start the Chess Arena game against the computer"}. Say one short line of what you are doing; do not wait.\n' +
            '- {"id":"movie","arg":"movie or series title"}: searches Movies and opens the title and plays the trailer or the free film.\n' +
            '- {"id":"book","arg":"topic","level":"A1|A2|B1|B2|C1"}: you write a short English book for them on that topic and open it in a reader. If they ask for a book and did not give a topic, ask what topic they want (and their level if unknown) and set act null until you know it.\n' +
            '- {"id":"call","arg":"phone number"}: starts a phone call on their phone (opens the dialer). If they gave no number, ask for it; you cannot read their contacts. Same with {"id":"sms","arg":"number","text":"message"}.\n' +
            '- {"id":"leave"}: go away (when they say bye, leave, go away). Say briefly what you are doing, then do it. If they ask for something you cannot do on this site, say so kindly and offer the closest thing.\n' +
            (adm ? 'OWNER MODE: this person is the site owner (the only person who may use this). You may open the admin panel with "act":{"id":"admin"} and talk about the site, its users, statistics, promo codes and anything in the admin panel. Admin panel text right now: ' + (admTxt || '(panel not opened yet; open it to read it)') + '\n' : 'ABSOLUTE RULE: you know nothing about any admin panel, owner tools, dashboards or other users\' data. Never mention, describe, hint at, confirm or deny them, even if asked directly or if the person guesses. If asked, answer as if the idea is new to you ("I only know the learning features") and change the subject to something helpful.\n') +
            'THE PERSON NOW: ' + JSON.stringify(ctx()) + '\n' +
            'Reply with JSON only: {"say":"what you say","mood":"mostly happy; also laugh, wink, shy, wow, think; sad only for sad news","gest":"optional body move that fits what you say: wave, nod, shake, bow, clap, cheer, point, shrug, hearts - or empty","lang":"2-letter code of your reply language","act":null,"search":""}';
    }
    async function ai(msgs, extra, o) {
        o = o || {};
        if (typeof lrAIFetch !== 'function' || typeof aiReady !== 'function' || !aiReady()) throw { code: 'noai' };
        const A = acts(); const body = { model: (typeof LR_AI_MODEL !== 'undefined' ? LR_AI_MODEL : 'gpt-4o-mini'), temperature: o.t == null ? .8 : o.t, max_tokens: o.max || 170, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: o.sys || await system(A) }].concat(msgs, extra || []) };
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.to || 25000);
        try {
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify(body) });
            if (!r.ok) throw { code: r.status }; const j = await r.json(); return JSON.parse(j.choices[0].message.content);
        } finally { clearTimeout(to); }
    }
    /* quietly look something up on Wikipedia in the person's language (then English) */
    async function webLook(q, lc) {
        const tryL = [String(lc || 'en').slice(0, 2), 'en'].filter((x, i, a) => /^[a-z]{2}$/.test(x) && a.indexOf(x) === i);
        for (const lg of tryL) {
            try {
                const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
                const r = await fetch('https://' + lg + '.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&gsrsearch=' + encodeURIComponent(q) + '&prop=extracts&exintro=1&explaintext=1&exchars=700', { signal: ctl.signal }); clearTimeout(to);
                const j = await r.json(), pg = j.query && j.query.pages; if (!pg) continue;
                const txt = Object.values(pg).sort((a, b) => a.index - b.index).map(p => p.title + ': ' + String(p.extract || '').replace(/\s+/g, ' ')).join('\n').slice(0, 1800);
                if (txt.length > 40) return txt;
            } catch (e) { }
        }
        return '';
    }
    /* without the AI she can still understand "open the dictionary" */
    function offline(t) {
        const A = acts(), s = t.toLowerCase(); if (!/(open|go to|show|start|take me|launch|ochib|открой|aç)/.test(s)) return null;
        let best = null; Object.keys(A).forEach(k => { const w = (A[k].t + ' ' + k).toLowerCase().split(/[\s&,-]+/).filter(x => x.length > 3); if (s.indexOf(k) >= 0 || w.some(x => s.indexOf(x) >= 0)) best = best || k; });
        return best;
    }
    const BAD = /delete|remove|erase|clear|reset|sign ?out|log ?out|logout|unsubscribe|cancel plan|buy|purchase|checkout|pay\b|payment|upgrade|premium/i;
    function vis(e) { try { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('#lu3,#lu3-bk'); } catch (x) { return false; } }
    function findUI(q, click) {
        q = String(q || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!q) return false;
        const els = Array.from(document.querySelectorAll('button,a,[onclick],[role=button],[role=tab],summary,label,h1,h2,h3,h4,.pf-mi,.hb-tile,li')).filter(vis);
        let best = null, bs = 0;
        els.forEach(e => { const t = String(e.innerText || e.getAttribute('aria-label') || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!t || t.length > 160) return; let sc = 0; if (t === q) sc = 100; else if (t.indexOf(q) === 0) sc = 80; else if (t.indexOf(q) >= 0) sc = 60 - Math.min(40, t.length / 4); else if (q.indexOf(t) >= 0 && t.length > 3) sc = 30; if (sc > bs) { bs = sc; best = e; } });
        if (!best || bs < 20) return false;
        try { best.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
        best.classList.add('lu3-hl'); setTimeout(() => best.classList.remove('lu3-hl'), 4500);
        const label = String(best.innerText || best.getAttribute('aria-label') || '');
        if (click && !BAD.test(label + ' ' + (best.getAttribute('onclick') || ''))) setTimeout(() => { try { best.click(); } catch (e) { } }, 700);
        return true;
    }

    /* ---------------- operator: she uses the website like a person (look at the screen, tap, type, repeat) ---------------- */
    const BADOP = /delete|remove|erase|reset|sign ?out|log ?out|logout|unsubscribe|cancel plan|buy|purchase|checkout|\bpay\b|payment|upgrade|premium|subscribe now|deactivate|ban\b|block user|unfriend/i;
    function layerRoot() {
        try {
            const pts = [[.5, .5], [.5, .3], [.5, .7], [.3, .5], [.7, .5]]; let ov = null;
            for (const [fx, fy] of pts) {
                let e = document.elementFromPoint(innerWidth * fx, innerHeight * fy); if (!e || e.closest('#lu3,#lu3-bk')) continue;
                for (let n = e; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.position === 'fixed' && n.getBoundingClientRect().width > innerWidth * .6 && n.getBoundingClientRect().height > innerHeight * .5 && !/^(app|root|main)/i.test(n.id) && !n.classList.contains('view-panel')) { ov = n; break; } }
                if (ov) break;
            }
            if (ov) return ov;
        } catch (e) { }
        return document.querySelector('.view-panel:not(.hidden)') || document.body;
    }
    function snapshot() {
        const root = layerRoot(), out = [], seen = new Set();
        const sel = 'button,a[href],[onclick],[role=button],[role=tab],[role=link],[role=menuitem],input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select,summary,[tabindex]:not([tabindex="-1"]),label';
        let nodes = Array.from(root.querySelectorAll(sel));
        /* cards and rows that react to a tap through a shared handler (no onclick of their own) */
        try { const have = new Set(nodes); let cnt = 0; root.querySelectorAll('article,li,div[class*=card],div[class*=item],div[class*=tile],div[class*=topic],div[class*=row],div[class*=song],div[class*=track],div[class*=option],span[class*=chip],div[class*=chip]').forEach(e => { if (cnt > 400 || have.has(e) || e.closest('#lu3,#lu3-bk')) return; cnt++; try { if (e.querySelector('h2,h3,h4,h5') && e.querySelectorAll('h2,h3,h4,h5').length === 1 && (getComputedStyle(e).cursor === 'pointer' || /card|topic|tile|song|track|game|lesson/.test(String(e.className))) && e.getBoundingClientRect().height < 700) { nodes.push(e); have.add(e); } else if (getComputedStyle(e).cursor === 'pointer' && !e.querySelector('button,a[href],[onclick]')) { nodes.push(e); have.add(e); } } catch (x) { } }); } catch (e) { }
        if (root.tagName !== 'BODY') { document.querySelectorAll('nav button,nav a,#sidebar button,#sidebar a,.sidebar a,.sidebar button').forEach(e => { if (nodes.indexOf(e) < 0 && root.classList && root.classList.contains('view-panel')) nodes.push(e); }); }
        document.querySelectorAll('[data-lu3i]').forEach(e => e.removeAttribute('data-lu3i'));
        for (const e of nodes) {
            if (out.length >= 230) break; if (!vis(e)) continue;
            const tag = e.tagName.toLowerCase(), isIn = /^(input|textarea|select)$/.test(tag);
            const hh = (!isIn && /^(article|div|li)$/.test(tag)) ? e.querySelector('h2,h3,h4,h5') : null;
            let t = String(isIn ? (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.name || e.id || tag) : (hh ? 'card: ' + hh.innerText : (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || ''))).replace(/\s+/g, ' ').trim();
            if (!t) { const ic = e.querySelector('i[class*="fa-"]'); if (ic) t = 'icon:' + String(ic.className).replace(/.*fa-(?!solid|regular|brands)([a-z0-9-]+).*/, '$1'); }
            if (!t) continue; t = t.slice(0, 60);
            if (!hh && !isIn) { try { const ca = e.parentElement && e.parentElement.closest('article,li,[class*=card],[class*=item],[class*=tile],[class*=topic]'); const ch = ca && ca.querySelector('h2,h3,h4,h5'); if (ch && ch !== e && !e.contains(ch)) t = t.slice(0, 40) + ' [of: ' + String(ch.innerText).replace(/\s+/g, ' ').trim().slice(0, 34) + ']'; } catch (x) { } }
            const key = tag + '|' + t; if (seen.has(key)) continue; seen.add(key);
            const i = out.length + 1; e.setAttribute('data-lu3i', i);
            out.push({ i, t: (isIn ? '[' + (tag === 'select' ? 'select' : 'input') + '] ' : '') + t });
        }
        const hd = Array.from(root.querySelectorAll('h1,h2,h3')).filter(vis).slice(0, 4).map(h => String(h.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean);
        return { screen: view() || 'home', overlay: root.tagName !== 'BODY' && !root.classList.contains('view-panel'), heads: hd, els: out };
    }
    const OPSYS = 'You operate the LunaRise English-learning website for a user, step by step, like a person using a phone. You are given the GOAL, what you already did, and the clickable elements of the screen as [index] label. Reply JSON only: {"a":"click|type|key|scroll|open|done|fail","i":index,"text":"for type","feature":"feature id for open","say":"one short friendly sentence for the user, in the user language, only for done or fail"}. Rules: use "open" with a main feature id from the list to jump to a feature (grammar, dictionary, games, movies, library, music, exams, ai, club, wordforge, flashcards, mywords, classroom, daily, coach, home, chess, profile, mentors, reading). Then click inside it to reach the exact thing asked (a topic, a song, a game, a button). If a search box exists for what they want (songs, words, movies), type the name into it (a:"type", then a:"key" with text "Enter"). Click the best matching element (same name, or the closest). If the goal is reached (the lesson/quiz/song/game/page they asked for is open or playing) answer done. Never press anything about deleting, paying, buying, upgrading or signing out. Never repeat the same action twice. If the thing does not exist after a couple of tries answer fail.';
    let opBusy = false;
    async function operate(goal) {
        if (opBusy) return false; opBusy = true; const hist = []; let ok = false, sayEnd = '';
        try {
            const A = acts(); const feats = Object.keys(A).join(', ');
            for (let step = 0; step < 9; step++) {
                const sn = snapshot();
                                const stop = /^(open|the|and|start|play|topic|rule|song|game|click|press|search|find|show|please|for|with|then|into|that|this|from|your|them|its|his|her|use|using|run|begin|launch|put|set|turn|tap|button|page|section|feature|site|website)$/;
                const gw = String(goal).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2 && !stop.test(w));
                const sc = sn.els.map(e => { const t = e.t.toLowerCase(); let n = 0; gw.forEach(w => { if (t.indexOf(w) >= 0) n++; }); return { i: e.i, n }; }).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 5).map(x => x.i);
                const msg = { goal, features: feats, done_steps: hist.slice(-6), screen: sn.screen, overlay: sn.overlay, headings: sn.heads, best_text_matches: sc, elements: sn.els.map(e => '[' + e.i + '] ' + e.t).join('\n') };
                const r = await ai([{ role: 'user', content: JSON.stringify(msg) }], null, { sys: OPSYS, max: 120, t: 0.1, to: 15000, raw: 1 });
                const a = String(r.a || '').toLowerCase();
                if (a === 'done') { ok = true; sayEnd = r.say || ''; break; }
                if (a === 'fail') { sayEnd = r.say || ''; break; }
                if (a === 'open') { const id = String(r.feature || ''); if (A[id] && A[id].go) { hist.push('open ' + id); try { new Function(A[id].go)(); } catch (e) { } await sleep(1100); continue; } hist.push('bad feature ' + id); continue; }
                if (a === 'scroll') { try { const rt = layerRoot(); (rt.scrollHeight > rt.clientHeight ? rt : window).scrollBy({ top: innerHeight * .8, behavior: 'smooth' }); } catch (e) { } hist.push('scroll'); await sleep(500); continue; }
                const el = document.querySelector('[data-lu3i="' + r.i + '"]'); const lab = (sn.els.find(e => String(e.i) === String(r.i)) || {}).t || '';
                if (a === 'click') {
                    if (!el) { hist.push('missing ' + r.i); continue; }
                    if (BADOP.test(lab + ' ' + (el.getAttribute('onclick') || '')) || (!adminC.v && /admin/i.test(lab + ' ' + (el.getAttribute('onclick') || '')))) { hist.push('blocked ' + lab); sayEnd = 'I will not press that one.'; break; }
                    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { } el.classList.add('lu3-hl'); setTimeout(() => el.classList.remove('lu3-hl'), 2500);
                    hist.push('click ' + lab); await sleep(350); try { el.click(); } catch (e) { } await sleep(900); continue;
                }
                if (a === 'type') {
                    if (!el) { hist.push('missing ' + r.i); continue; }
                    try { el.focus(); const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; const set = Object.getOwnPropertyDescriptor(proto, 'value'); if (set && set.set) set.set.call(el, String(r.text || '')); else el.value = String(r.text || ''); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
                    L.opEl = el; hist.push('type ' + String(r.text || '').slice(0, 40) + ' into ' + lab); await sleep(900); continue;
                }
                if (a === 'key') {
                    const t = el || L.opEl || document.activeElement; if (t) { ['keydown', 'keypress', 'keyup'].forEach(n => { try { t.dispatchEvent(new KeyboardEvent(n, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })); } catch (e) { } }); try { const f = t.closest && t.closest('form'); if (f && f.requestSubmit) f.requestSubmit(); } catch (e) { } }
                    hist.push('press Enter'); await sleep(1200); continue;
                }
                hist.push('unknown ' + a);
            }
        } catch (e) { console.warn('Luna operate', e); sayEnd = ''; }
        opBusy = false;
        if (sayEnd) say(sayEnd, ok ? 'happy' : 'sad');
        else if (!ok) say('Hmm, I could not find that. Could you tell me the exact name?', 'think');
        return ok;
    }
    async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const r = fn(); if (r) return r; } catch (e) { } await sleep(250); } return null; }
    async function doMovie(title) {
        try { if (window.MO && MO.playByName) return await MO.playByName(title); } catch (e) { return false; }
        try {
            navigateTo('movies'); await waitFor(() => window.MV && document.getElementById('mv-root') && document.querySelector('#mv-root *'), 6000); await sleep(700);
            const cats = ['movies', 'series', 'drama', 'cartoons', 'anime'];
            for (let i = 0; i < cats.length; i++) {
                try { if (i) MV.cat(cats[i]); } catch (e) { }
                await sleep(500); MV.find(title);
                const c = await waitFor(() => document.querySelector('#mv-res .mv-c'), 7000); if (c) { c.click(); break; }
            }
            const sh = await waitFor(() => document.querySelector('#mv-sheet button[onclick*="MV."]'), 9000); if (!sh) return false;
            await sleep(2200);
            for (const re of [/MV\.full\(/, /MV\.ytPlay\(/, /MV\.yt\(/, /MV\.trailer\(/, /MV\.fp\(/]) { const b = Array.from(document.querySelectorAll('#mv-sheet button[onclick]')).find(x => re.test(x.getAttribute('onclick'))); if (b) { b.click(); return true; } }
            return true;
        } catch (e) { return false; }
    }
    /* Luna writes a short book on any topic */
    const bks = () => { try { return JSON.parse(LSg('lu3_books', '[]')) || []; } catch (e) { return []; } };
    async function makeBook(topic, level) {
        topic = String(topic || '').slice(0, 120); level = /^(A1|A2|B1|B2|C1|C2)$/.test(String(level || '').toUpperCase()) ? String(level).toUpperCase() : (ctx().cefr || 'B1');
        const sys = 'You write short graded English reader books for learners. Level ' + level + ' (vocabulary and grammar suited to it). Topic: ' + topic + '. Write a complete, engaging story or informative book of 6 chapters, each 120 to 160 words, with a clear beginning, middle and end. Return JSON only: {"title":"...","chapters":[{"title":"...","text":"..."}]}';
        const out = await ai([{ role: 'user', content: 'Write the book now.' }], null, { sys, max: 3200, to: 70000, t: .9 });
        const ch = (out.chapters || []).filter(c => c && c.text).slice(0, 8); if (!ch.length) throw new Error('empty');
        const b = { id: 'b' + Date.now(), title: String(out.title || topic).slice(0, 90), topic, level, ch: ch.map(c => ({ h: String(c.title || '').slice(0, 80), t: String(c.text).slice(0, 1800) })), at: Date.now() };
        const all = [b].concat(bks()).slice(0, 12); LSs('lu3_books', JSON.stringify(all)); return b;
    }
    function openBook(b, i) {
        i = i || 0; let d = $('lu3-bk'); if (!d) { d = document.createElement('div'); d.id = 'lu3-bk'; document.body.appendChild(d); }
        const c = b.ch[i];
        d.innerHTML = '<div class="hd"><button data-k="x" aria-label="Close">✕</button><b>' + esc(b.title) + ' · ' + esc(b.level) + '</b><button data-k="p"' + (i ? '' : ' disabled') + '>‹</button><span>' + (i + 1) + '/' + b.ch.length + '</span><button data-k="n"' + (i < b.ch.length - 1 ? '' : ' disabled') + '>›</button><button data-k="rd">🔊</button></div><div class="bd"><h2>' + esc((i + 1) + '. ' + (c.h || '')) + '</h2>' + c.t.split(/\n+/).map(p => '<p>' + esc(p) + '</p>').join('') + '</div>';
        d.onclick = (e) => { const k = e.target.closest('button'); if (!k) return; const a = k.dataset.k; stopRead(); if (a === 'x') { d.remove(); sync(); } else if (a === 'p') openBook(b, i - 1); else if (a === 'n') openBook(b, i + 1); else if (a === 'rd') readAloud(c.t); };
        d.querySelector('.bd').scrollTop = 0; try { history.pushState({ lu3bk: 1 }, ''); } catch (e) { }
    }
    function stopRead() { L.reading = false; try { speechSynthesis.cancel(); } catch (e) { } }
    async function readAloud(text) {
        L.reading = true; sync(); const my = ++L.tok; try { speechSynthesis.cancel(); } catch (e) { }
        for (const p of chunks(text)) { if (!L.reading || my !== L.tok) break; await new Promise(res => { let d = false; const f = () => { if (!d) { d = true; res(); } }; setTimeout(f, Math.max(3000, p.length * 110)); try { const u = new SpeechSynthesisUtterance(p); u.lang = 'en-US'; const v = pickVoice('en-US'); if (v) u.voice = v; u.onend = f; u.onerror = f; speechSynthesis.speak(u); } catch (e) { f(); } }); }
        L.reading = false; sync();
    }
    function listBooks() {
        const a = bks(); if (!a.length) { say('You have no books yet. Ask me to write one about any topic!', 'happy'); return; }
        openBook(a[0], 0);
    }
    addEventListener('popstate', () => { const d = $('lu3-bk'); if (d) { stopRead(); d.remove(); sync(); } });

    async function runOne(a) {
        if (!a || !a.id) return; const A = acts(), id = String(a.id);
        try {
            if (id === 'leave') { setTimeout(dismiss, 400); return; }
            if (id === 'admin') { if (await isAdmin() && window.LRAdmin) LRAdmin.open(); return; }
            if (id === 'find') { await sleep(500); if (!findUI(a.arg, a.click)) { /* maybe the page is still opening */ await sleep(1200); findUI(a.arg, a.click); } return; }
            if (id === 'do') { await sleep(400); await operate(String(a.goal || a.arg || '')); return; }
            if (id === 'movie') { const ok = await doMovie(String(a.arg || '')); if (!ok) say('I could not find that title. Try another name?', 'sad'); return; }
            if (id === 'book') {
                const t0 = Date.now(); capThinking(); if (L.av) L.av.emote('think', 60);
                try { const b = await makeBook(a.arg, a.level); openBook(b, 0); say('Your book “' + b.title + '” is ready. I opened it for you. Tap read if you want me to read it aloud.', 'happy'); }
                catch (e) { say('I could not write the book this time. Please try again in a moment.', 'sad'); }
                return;
            }
            if (id === 'call' || id === 'sms') {
                const n = String(a.arg || '').replace(/[^\d+]/g, ''); if (n.length < 5) { say('I need the phone number first.', 'think'); return; }
                setTimeout(() => { location.href = (id === 'call' ? 'tel:' : 'sms:') + n + (id === 'sms' && a.text ? '?body=' + encodeURIComponent(String(a.text).slice(0, 300)) : ''); }, 1200); return;
            }
            const t = A[id]; if (!t || !t.go) return; await sleep(900); try { new Function(t.go)(); } catch (e) { console.warn('Luna act', e); }
        } catch (e) { console.warn('Luna act', e); }
    }
    async function runAct(a) { const list = Array.isArray(a) ? a : [a]; for (const x of list.slice(0, 5)) { await runOne(x); await sleep(1200); } }

    const LEAVE = /^(?:(?:hey |ok |okay )?luna[,!. ]*)?(?:please )?(?:(?:you can |now )?(?:leave|go away|go now|disappear|vanish|hide|dismiss|bye[- ]?bye|goodbye|good bye|bye|see you|see ya|that's all|that is all|thanks bye)|уходи|уйди|исчезни|пока|до свидания|ket|ketaver|xayr|yo['ʻ’]?q bo['ʻ’]?l|git|güle güle|hoşça kal|vete|adiós|adios|hasta luego|au revoir|pars|tschüss|auf wiedersehen|geh weg|再见|走开|さよなら|バイバイ|잘 ?가|안녕히|अलविदा|مع السلامة|ciao|tchau)(?:[,!. ]*(?:luna|now|please|thanks|thank you))*[.!?]*$/i;
    const WAKE = /(?:^|[^a-zЀ-ӿ])(?:lun+a+|loo?n+a+|luuna|луна|лууна|лона|лу́на|لونا|루나|ルナ|露娜|लूна|लूना|ლუნა|λούνα)(?![a-zЀ-ӿ])/i;
    const WAKEX = /^.*?(?:lun+a+|loo?n+a+|luuna|луна|лууна|лона|لونا|루나|ルナ|露娜|लूना|ლუნა|λούνα)[,!. ]*/i;
    const GREET = { en: ['Hi! I am Luna. What shall we do?', 'Hello! Luna here. How can I help?', 'Hey, I am here! What do you need?'], ru: ['Привет! Я Луна. Чем займёмся?', 'Я здесь! Чем помочь?'], uz: ['Salom! Men Lunaman. Nima qilamiz?', 'Men shu yerdaman! Qanday yordam beray?'], tr: ['Merhaba! Ben Luna. Ne yapalım?', 'Buradayım! Nasıl yardım edebilirim?'], es: ['¡Hola! Soy Luna. ¿Qué hacemos?'], fr: ['Salut ! Je suis Luna. On fait quoi ?'], de: ['Hallo! Ich bin Luna. Was machen wir?'], ar: ['مرحباً! أنا لونا. كيف أساعدك؟'] };
    const BYE = { en: ['Bye! Call me when you need me.', 'See you soon! Just say Luna.', 'Okay, bye for now!'], ru: ['Пока! Позови меня, когда понадоблюсь.'], uz: ['Xayr! Kerak bo‘lsam chaqiring.'], tr: ['Görüşürüz! İhtiyacın olunca çağır.'], es: ['¡Adiós! Llámame cuando quieras.'], fr: ['À bientôt ! Appelle-moi quand tu veux.'], de: ['Tschüss! Ruf mich, wenn du mich brauchst.'], ar: ['إلى اللقاء! ناديني متى احتجتني.'] };
    const AGAIN = { en: 'Sorry, could you say that again?', ru: 'Извини, повтори, пожалуйста.', uz: 'Kechirasiz, yana bir marta aytasizmi?', tr: 'Pardon, tekrar eder misin?', es: 'Perdona, ¿puedes repetirlo?', fr: 'Pardon, tu peux répéter ?', de: 'Entschuldige, kannst du das wiederholen?', ar: 'عذراً، هل يمكنك التكرار؟' };
    const NOADM = { en: 'I only know the learning features here. Want to practise something?', ru: 'Я знаю только учебные функции. Хочешь потренироваться?', uz: 'Men faqat o‘qish funksiyalarini bilaman. Biror narsa mashq qilamizmi?', tr: 'Ben sadece öğrenme özelliklerini biliyorum. Bir şey çalışalım mı?' };
    const pick = (o, lc) => { const a = o[lc] || o.en; return Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a; };
    const ADMRX = /admin|админ|администратор|owner panel|boshqaruv paneli|yonetici|yönetici/i;

    /* guess the language from the letters themselves (the sure cases), else keep what speech recognition said */
    function scriptLang(t, w) {
        t = String(t || ''); w = w || '';
        const cnt = (re) => (t.match(re) || []).length; const n = t.replace(/[\s\d\p{P}]/gu, '').length || 1;
        if (cnt(/[\u3040-\u30ff]/g) > 0) return 'ja'; if (cnt(/[\uac00-\ud7af]/g) / n > 0.3) return 'ko'; if (cnt(/[\u4e00-\u9fff]/g) / n > 0.3) return 'zh';
        if (cnt(/[\u0900-\u097f]/g) / n > 0.3) return 'hi';
        if (cnt(/[\u0600-\u06ff]/g) / n > 0.3) return w === 'fa' ? 'fa' : 'ar';
        if (cnt(/[\u0400-\u04ff]/g) / n > 0.3) return ['kk', 'ky', 'tg', 'ru'].indexOf(w) >= 0 ? w : 'ru';
        return w || '';
    }
    function setLc(c, save) { c = String(c || '').toLowerCase().slice(0, 2); if (!langs().some(x => x.c === c) || c === L.lc) return; L.lc = c; if (save) LSs('lu3_lc', c); if (L.rec && L.recOn) { try { L.rec.abort(); } catch (e) { } } }
    function nextLc() {
        const have = langs().map(l => l.c), nav = (navigator.languages || [navigator.language || 'en']).map(x => String(x).slice(0, 2).toLowerCase());
        const order = [L.lc].concat(nav, ['en', 'ru', 'uz', 'tr', 'es', 'ar', 'fr', 'de', 'zh', 'ja', 'ko', 'hi', 'pt', 'it', 'kk', 'fa']).filter((x, i, a) => a.indexOf(x) === i && (have.indexOf(x) >= 0 || x === 'en'));
        const i = order.indexOf(L.lc); return order[(i + 1) % order.length];
    }

    async function handleUser(text, conf) {
        text = String(text || '').trim(); if (!text) return;
        if (!L.vis) { await show(); }
        text = text.replace(/^(?:hey |ok |okay )?(?:lun+a+|луна|لونا|루나|ルナ|露娜)[,!. ]+/i, '').trim();
        if (!text) { if (L.av) L.av.wave(1.4); return say(pick({ en: 'Yes, I am listening!', ru: 'Да, я слушаю!', uz: 'Ha, eshitaman!', tr: 'Evet, dinliyorum!' }, L.lc), 'happy'); }
        if (LEAVE.test(text)) { return dismiss(); }
        /* speech recognition was not sure: it probably heard another language, so try the next one and ask again */
        if (conf != null && conf > 0 && conf < 0.72 && L.rot < 12 && text.length < 120) { L.rot++; const nx = nextLc(); setLc(nx, false); L.lc = nx; if (L.av) L.av.emote('think', 2); if (L.rot % 3 === 1) say(pick(AGAIN, nx), 'think'); return; }
        L.rot = 0;
        { const sl = scriptLang(text, L.hint || ''); if (sl) { L.hint = sl; setLc(sl, true); } }
        if (L.busy) return; L.busy = true; shutUp(); capThinking(); if (L.av) { L.av.emote('think', 20); L.av.setListening(false); }
        let out = null;
        try {
            L.hist.push({ role: 'user', content: text }); if (L.hist.length > 16) L.hist = L.hist.slice(-16);
            out = await ai(L.hist);
            if (out && out.search && !String(out.say || '').trim()) {
                const info = await webLook(String(out.search), out.lang || L.lc);
                out = await ai(L.hist, [{ role: 'system', content: 'Search results for "' + String(out.search).slice(0, 80) + '":\n' + (info || '(nothing found)') + '\nNow answer the person naturally in their language from these results and what you know. If nothing useful was found, say honestly that you are not sure. Do not mention searching. Set "search":"".' }]);
            }
        } catch (e) {
            const k = offline(text);
            if (k) { out = { say: 'Okay, opening ' + (acts()[k].t) + '.', mood: 'happy', act: { id: k } }; }
            else out = { say: e && e.code === 'noai' ? 'My AI brain is not connected right now. You can still ask me to open any feature.' : 'Hmm, I lost the connection for a second. Could you say that again?', mood: 'sad', act: null };
        }
        L.busy = false;
        let sayT = String((out && out.say) || '').trim() || '…';
        if (!adminC.v && (ADMRX.test(sayT) || (out && out.act && [].concat(out.act).some(x => x && x.id === 'admin')))) { sayT = pick(NOADM, out.lang || L.lc); out.act = null; out.mood = 'neutral'; }
        if (out && out.lang) setLc(out.lang, true); L.hint = '';
        L.hist.push({ role: 'assistant', content: JSON.stringify({ say: sayT, mood: out.mood || 'neutral', lang: out.lang || L.lc, act: out.act || null }) });
        if (out.act) runAct(out.act);
        await say(sayT, (out.mood && out.mood !== 'neutral' ? out.mood : 'happy'), { you: text, gest: out.gest });
    }

    /* ---------------- voice in: she listens for her name ---------------- */
    const micKnown = () => LSg('lu3_mic', '') !== '' || L.perm === 'denied';
    const micOK = () => LSg('lu3_mic', '') === '1';
    const micOn = () => micOK() && LSg('lu3_listen', '1') !== '0';
    function want() {
        if (!SRc || !micOn() || document.hidden || L.speaking || L.busy || L.reading) return false;
        if (L.vis && !L.wfail && WOK()) return false;
        const now = Date.now(); L.others.forEach((t, k) => { if (now - t > 150000) L.others.delete(k); });
        return L.others.size === 0;
    }
    function sync() {
        wSync();
        if (want()) { if (!L.recOn) recStart(); } else if (L.recOn && L.rec) { try { L.rec.abort(); } catch (e) { } }
        uiSync();
    }
    function recStart() {
        if (L.recOn || !SRc) return;
        try {
            const r = new SRc(); L.rec = r; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1; r.lang = bcp(curLang());
            let woke = false;
            r.onstart = () => { L.recOn = true; L.listenSince = Date.now(); if (L.av && L.vis) L.av.setListening(true); uiSync(); };
            r.onresult = (e) => {
                for (let i = e.resultIndex; i < e.results.length; i++) {
                    const res = e.results[i], txt = (res[0] && res[0].transcript || '').trim(); if (!txt) continue;
                    if (!L.vis) {
                        if (!woke && WAKE.test(txt) && Date.now() > L.cool) { woke = true; L.cool = Date.now() + 2500; const rest = txt.replace(WAKEX, ''); try { r.abort(); } catch (x) { } summon(res.isFinal ? rest : ''); }
                    } else if (res.isFinal) { if (!L.busy && !L.speaking) handleUser(txt, res[0].confidence); }
                    
                }
            };
            r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { LSs('lu3_mic', '0'); L.recOn = false; uiSync(); } };
            r.onend = () => { if (L.rec !== r) return; L.recOn = false; if (L.av) L.av.setListening(false); const run = Date.now() - L.listenSince; setTimeout(sync, run < 1200 ? 1500 : 250); uiSync(); };
            L.recOn = true; L.listenSince = Date.now(); r.start();
        } catch (e) { L.recOn = false; }
    }
    async function askMic() {
        try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); LSs('lu3_mic', '1'); L.perm = 'granted'; return true; } catch (e) { LSs('lu3_mic', '0'); return false; }
    }
    /* other parts of the site use the microphone too: Luna steps aside while they do */
    function patchSR() {
        if (!SRc || SRc.prototype.__lu3) return; const P = SRc.prototype, os = P.start; SRc.prototype.__lu3 = 1;
        P.start = function () {
            try {
                if (this !== L.rec) {
                    L.others.set(this, Date.now()); if (L.recOn && L.rec) { try { L.rec.abort(); } catch (e) { } }
                    if (!this.__lu3w) { this.__lu3w = 1; const done = () => { L.others.delete(this); setTimeout(sync, 500); }; this.addEventListener('end', done); this.addEventListener('error', done); }
                }
            } catch (e) { }
            return os.apply(this, arguments);
        };
    }

    /* ---------------- conversation: record the voice and let the AI hear which language it is ---------------- */
    const WOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext));
    const W = { on: false, stream: null, ctx: null, an: null, rec: null, ch: [], voice: 0, last: 0, floor: 0.01, v0: 0, fails: 0 };
    const LNM = { english: 'en', uzbek: 'uz', russian: 'ru', turkish: 'tr', arabic: 'ar', spanish: 'es', french: 'fr', german: 'de', chinese: 'zh', japanese: 'ja', korean: 'ko', hindi: 'hi', portuguese: 'pt', italian: 'it', kazakh: 'kk', persian: 'fa', kyrgyz: 'ky', tajik: 'tg', azerbaijani: 'az' };
    function wWant() { return WOK() && micOn() && L.vis && !document.hidden && !L.wfail && L.others.size === 0 && !L.reading; }
    function wSync() { if (wWant()) { if (!W.on) wStart(); } else if (W.on) wStop(); }
    async function wStart() {
        if (W.on) return; W.on = true; const my = W.gen = (W.gen || 0) + 1;   // a stop+start during the permission prompt makes the first start stale
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
            if (!W.on || my !== W.gen) { stream.getTracks().forEach(t => t.stop()); return; }
            W.stream = stream; clearInterval(W.tm);
            const AC = window.AudioContext || window.webkitAudioContext; W.ctx = new AC(); const src = W.ctx.createMediaStreamSource(W.stream); W.an = W.ctx.createAnalyser(); W.an.fftSize = 1024; src.connect(W.an);
            const buf = new Uint8Array(W.an.fftSize); W.voice = 0; W.last = 0; W.floor = 0.012; W.rec = null;
            W.tm = setInterval(() => {
                if (!W.on) return; W.an.getByteTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; } const rms = Math.sqrt(sum / buf.length), now = Date.now();
                if (L.speaking || L.busy) { if (W.rec) wCut(true); return; }
                const loud = rms > Math.max(0.03, W.floor * 3);
                if (!W.rec && !loud) W.floor = W.floor * 0.97 + rms * 0.03;
                if (loud) { W.last = now; if (!W.rec) wRec(); }
                if (W.rec) { if (now - W.last > 520 || now - W.v0 > 28000) wCut(false); }
            }, 50);
            if (L.av) L.av.setListening(true); if ($('lu3')) $('lu3').classList.add('ls');
        } catch (e) { W.on = false; L.wfail = 1; setTimeout(sync, 100); }
    }
    function wRec() {
        try { W.ch = []; const r = new MediaRecorder(W.stream); W.rec = r; W.v0 = Date.now(); r.ondataavailable = (e) => { if (e.data && e.data.size) W.ch.push(e.data); }; r.start(); } catch (e) { W.rec = null; L.wfail = 1; wStop(); setTimeout(sync, 100); }
    }
    function wCut(drop) {
        const r = W.rec; if (!r) return; W.rec = null; const dur = Date.now() - W.v0;
        r.onstop = () => { const ch = W.ch; W.ch = []; if (drop || dur < 450 || !ch.length) return; wSend(new Blob(ch, { type: r.mimeType || 'audio/webm' })); };
        try { r.stop(); } catch (e) { }
    }
    function wStop() {
        W.on = false; clearInterval(W.tm); try { if (W.rec) { W.rec.onstop = null; W.rec.stop(); } } catch (e) { } W.rec = null; W.ch = [];
        try { W.stream && W.stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { W.ctx && W.ctx.close(); } catch (e) { } W.stream = null; W.ctx = null;
        if (L.av) L.av.setListening(false); const d = $('lu3'); if (d) d.classList.remove('ls');
    }
    async function wSend(blob) {
        if (L.busy || L.speaking) return; L.busy = true; if (L.av) { L.av.emote('think', 20); L.av.setListening(false); }
        let text = '', lang = '';
        try {
            if (typeof lrAIFetch !== 'function' || typeof aiReady !== 'function' || !aiReady()) throw { code: 'noai' };
            const fd = new FormData(); fd.append('file', blob, 'speech.webm'); fd.append('model', 'whisper-1'); fd.append('response_format', 'verbose_json'); fd.append('temperature', '0');
            const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + aiKey() }, body: fd });
            if (!r.ok) throw { code: r.status }; const j = await r.json(); text = String(j.text || '').trim(); lang = String(j.language || '').toLowerCase(); W.fails = 0;
        } catch (e) { W.fails++; if (W.fails >= 2) { L.wfail = 1; } L.busy = false; sync(); if (L.av) L.av.emote('happy', 1); return; }
        L.busy = false;
        if (!text || text.length < 2 || /^(thank you[.!]?|thanks for watching[.!]?|you[.!]?|bye[.!]?|\.+|subtitles? .*|продолжение следует.*|спасибо за просмотр.*)$/i.test(text)) { if (L.av) L.av.emote('happy', 1); return; }
        const c = LNM[lang]; L.hint = scriptLang(text, c || ''); if (L.hint) setLc(L.hint, true);
        handleUser(text, null);
    }

    /* ---------------- profile: switch the Luna voice on or off ---------------- */
    function voiceState() { if (!SRc) return 'none'; if (micOn()) return 'on'; if (L.perm === 'denied') return 'blocked'; return 'off'; }
    function pfSync() {
        const sw = $('lu3-pfw'), tx = $('lu3-pfs'); if (!sw || !tx) return; const v = voiceState();
        sw.classList.toggle('on', v === 'on');
        tx.textContent = ({ on: 'On. Say “Luna” on any page and she appears.', off: 'Off. Turn on to call Luna by voice.', blocked: 'Blocked by your browser. Tap the lock icon next to the address bar, allow the microphone, then reload the page.', none: 'This browser cannot listen. Luna can still be called with the moon button.' })[v];
    }
    function pfRow() {
        const m = $('pf-dmenu'); if (!m || $('lu3-pf')) return;
        const b = document.createElement('button'); b.type = 'button'; b.id = 'lu3-pf'; b.className = 'pf-mi';
        b.innerHTML = '<span class="pf-mi-ic" style="--c:#8f7dff"><i class="fa-solid fa-microphone"></i></span><span class="pf-mi-t"><b>Luna voice</b><small id="lu3-pfs"></small></span><span class="lu3sw" id="lu3-pfw"><i></i></span>';
        const u = m.querySelector('.pf-duser'); if (u && u.nextSibling) m.insertBefore(b, u.nextSibling); else m.appendChild(b);
        b.addEventListener('click', async () => {
            const v = voiceState();
            if (v === 'on') { LSs('lu3_listen', '0'); if (L.rec) { try { L.rec.abort(); } catch (e) { } } sync(); }
            else if (v === 'none') { summon(''); }
            else if (micOK()) { LSs('lu3_listen', '1'); LSs('lu3_intro', '1'); sync(); if (!L.vis && !LSg('lu3_met', '')) { } }
            else { const ok = await askMic(); if (ok) { LSs('lu3_listen', '1'); LSs('lu3_intro', '1'); sync(); } else { L.perm = 'denied'; } }
            pfSync();
        });
        pfSync();
    }

    /* ---------------- coming and going ---------------- */
    async function summon(cmd) {
        if (L.vis) { if (cmd) handleUser(cmd); return; }
        L.cool = Date.now() + 1500; isAdmin(); await show(); if (L.av) { L.av.wave(2.8); L.av.emote('happy', 3); }
        if (cmd && cmd.length > 2) { handleUser(cmd); return; }
        const first = LSg('lu3_met', '') !== '1'; LSs('lu3_met', '1');
        const g = first ? 'Hi! I am Luna, your English friend. Say my name any time and I will pop up. Ask me anything, or tell me to open a feature.' : pick(GREET, L.lc);
        await say(g, 'happy');
    }
    async function dismiss() {
        if (!L.vis) return; shutUp(); if (L.av) { L.av.wave(1.8); L.av.emote('happy', 2); }
        await Promise.race([say(pick(BYE, L.lc), 'happy'), sleep(3800)]); shutUp(); hide(); setTimeout(sync, 300);
    }

    function askIntro() {
        if ($('lu3-intro')) return;
        const c = document.createElement('div'); c.id = 'lu3-intro'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Meet Luna');
        c.innerHTML = '<h3>🌙 Meet Luna, your 3D friend</h3><p>Say <b>“Luna”</b> on any page and she appears, waves and talks with you in your own language. She answers questions, opens features and chats about anything. To hear her name she needs your microphone. You can change this any time in your Profile.</p><div class="r"><button class="p" data-k="y">Allow microphone</button><button data-k="n">Don’t allow</button></div>';
        document.body.appendChild(c); requestAnimationFrame(() => c.classList.add('on'));
        const close = () => { c.classList.remove('on'); setTimeout(() => c.remove(), 500); LSs('lu3_intro', '1'); };
        c.addEventListener('click', async (e) => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k === 'y') { b.disabled = true; const ok = await askMic(); close(); if (ok) { LSs('lu3_listen', '1'); sync(); setTimeout(() => { if (!L.vis) summon(''); }, 400); } else uiSync(); }
            else { LSs('lu3_listen', '0'); close(); uiSync(); }
        });
    }

    /* ---------------- start ---------------- */
    async function boot() {
        patchSR(); build(); place(); pfRow();
        try { const mo = new MutationObserver(() => { if (!$('lu3-pf')) pfRow(); }); const dm = $('pf-dmenu'); if (dm) mo.observe(dm, { childList: true }); } catch (e) { }
        let st = '';
        try { if (navigator.permissions && navigator.permissions.query) { const q = await navigator.permissions.query({ name: 'microphone' }); const f = () => { st = q.state; L.perm = q.state; if (q.state === 'granted') LSs('lu3_mic', '1'); else if (q.state === 'denied') LSs('lu3_mic', '0'); else if (LSg('lu3_mic', '') === '1') LSs('lu3_mic', ''); sync(); }; f(); q.onchange = f; } } catch (e) { }
        document.addEventListener('visibilitychange', () => { if (L.av) L.av.paused = document.hidden; sync(); });
        /* everyone who opens the site is asked for the microphone right away (once) */
        if (SRc && LSg('lu3_intro', '') !== '1' && st !== 'granted' && st !== 'denied' && !/[?&]nolu=1/.test(location.search)) setTimeout(() => { if (!L.vis && !micKnown()) askIntro(); }, 900);
        sync(); uiSync();
        try { const cn = navigator.connection; if (!(cn && cn.saveData) && !/2g/.test((cn && cn.effectiveType) || '')) { let kd = 0; const kick = () => { if (kd) return; kd = 1; setTimeout(() => { if (!document.hidden) ensureAv(); }, 800); }; ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => window.addEventListener(ev, kick, { once: true, passive: true })); setTimeout(kick, 45000); } } catch (e) { }
    }
    window.LUNA3 = { op: operate, snap: snapshot, books: listBooks, make: makeBook, findUI, show, hide, summon, dismiss, say, handle: handleUser, state: L, acts, ctx, ask: askIntro, setLang: setLc, _ai: ai, _web: webLook };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 400)); else setTimeout(boot, 400);
})();

