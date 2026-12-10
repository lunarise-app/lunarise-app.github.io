/* Emma 3D: the speaking examiner as a real-time 3D character (three.js, loaded only when a speaking test opens).
   Model: Microsoft Rocketbox "Business Female 01" (MIT). Face: 52 ARKit expressions + 15 Oculus visemes. The mouth follows the real voice audio
   (the examiner's mp3 is analysed once, then played back in sync), she blinks, breathes, looks at you,
   nods while you talk, thinks while she waits, and shows emotions on her face instead of stickers. */
import {
    WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, PMREMGenerator,
    Vector3, Quaternion, Euler, SRGBColorSpace, ACESFilmicToneMapping, Color
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const damp = (c, t, k, dt) => c + (t - c) * (1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
/* smooth pseudo-noise from a few incommensurate sines */
const nz = (t, s) => Math.sin(t * 1.0 + s) * .5 + Math.sin(t * 2.31 + s * 1.7) * .3 + Math.sin(t * 4.07 + s * 2.9) * .2;

const MODELS = new Map();
function loadModel(url) {
    if (MODELS.has(url)) return MODELS.get(url);
    const p = new Promise((res, rej) => {
        const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
        l.load(url, res, undefined, rej);
    });
    MODELS.set(url, p); p.catch(() => MODELS.delete(url));
    return p;
}

/* ---------- voice audio → mouth envelope (60 frames per second) ---------- */
const ENV = new Map();
async function analyse(src) {
    const k = typeof src === 'string' ? src : null;
    if (k && ENV.has(k)) return ENV.get(k);
    const p = (async () => {
        const ab = src instanceof ArrayBuffer ? src.slice(0) : src instanceof Blob ? await src.arrayBuffer() : await (await fetch(src)).arrayBuffer();
        const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        const ctx = new OAC(1, 44100, 44100);
        const buf = await new Promise((ok, no) => { const r = ctx.decodeAudioData(ab, ok, no); if (r && r.then) r.then(ok, no); });
        const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.max(1, Math.round(sr / 60)), n = Math.floor(d.length / hop);
        const rms = new Float32Array(n), zcr = new Float32Array(n); let pk = 1e-5;
        for (let i = 0; i < n; i++) {
            let s = 0, z = 0, pv = d[i * hop];
            for (let j = 0; j < hop; j++) { const v = d[i * hop + j]; s += v * v; if ((v >= 0) !== (pv >= 0)) z++; pv = v; }
            rms[i] = Math.sqrt(s / hop); zcr[i] = z / hop; if (rms[i] > pk) pk = rms[i];
        }
        /* loudness relative to the loud parts of this line, with a gentle curve so quiet syllables still move the lips */
        const sorted = Array.from(rms).sort((a, b) => a - b), ref = Math.max(sorted[Math.floor(n * .95)] || pk, 1e-4);
        for (let i = 0; i < n; i++) rms[i] = clamp(Math.pow(rms[i] / ref, .75), 0, 1.15);
        return { rms, zcr, n, dur: buf.duration };
    })();
    if (k) { ENV.set(k, p); p.catch(() => ENV.delete(k)); }
    return p;
}

/* ---------- facial expressions (ARKit names) ---------- */
const EMO = {
    neutral: { mouthSmileLeft: .18, mouthSmileRight: .18 },
    happy: { mouthSmileLeft: .75, mouthSmileRight: .75, cheekSquintLeft: .45, cheekSquintRight: .45, eyeSquintLeft: .2, eyeSquintRight: .2, browInnerUp: .12 },
    laugh: { mouthSmileLeft: 1, mouthSmileRight: 1, jawOpen: .2, cheekSquintLeft: .8, cheekSquintRight: .8, eyeSquintLeft: .6, eyeSquintRight: .6, browInnerUp: .2 },
    proud: { mouthSmileLeft: .8, mouthSmileRight: .8, browInnerUp: .3, browOuterUpLeft: .2, browOuterUpRight: .2, cheekSquintLeft: .35, cheekSquintRight: .35 },
    wink: { mouthSmileLeft: .75, mouthSmileRight: .45, cheekSquintLeft: .5, eyeSquintLeft: .35 },
    scold: { browDownLeft: .65, browDownRight: .65, mouthPressLeft: .35, mouthPressRight: .35, mouthFrownLeft: .2, mouthFrownRight: .2, eyeSquintLeft: .2, eyeSquintRight: .2, mouthLeft: .12 },
    think: { browInnerUp: .3, browDownRight: .25, mouthPressLeft: .35, mouthRollLower: .15, eyeLookUpLeft: .3, eyeLookUpRight: .3, mouthLeft: .15 },
    surprised: { browInnerUp: .6, browOuterUpLeft: .6, browOuterUpRight: .6, eyeWideLeft: .45, eyeWideRight: .45, jawOpen: .14 },
    sad: { browInnerUp: .55, mouthFrownLeft: .4, mouthFrownRight: .4, mouthShrugLower: .2 },
    listen: { mouthSmileLeft: .28, mouthSmileRight: .28, browInnerUp: .15 }
};
/* skeletons name their bones differently (Mixamo, MakeHuman, 3ds Max Biped...): map them to one set of names */
const BONE_NAMES = {
    Head: ['head'], Neck: ['neck', 'neck1'], Spine2: ['spine2'], Spine1: ['spine1'],
    LeftShoulder: ['leftshoulder', 'lclavicle'], RightShoulder: ['rightshoulder', 'rclavicle'],
    LeftArm: ['leftarm', 'lupperarm'], RightArm: ['rightarm', 'rupperarm'],
    LeftForeArm: ['leftforearm', 'lforearm'], RightForeArm: ['rightforearm', 'rforearm'],
    LeftHand: ['lefthand', 'lhand'], RightHand: ['righthand', 'rhand'],
    LeftEye: ['lefteye', 'leye'], RightEye: ['righteye', 'reye'], Ponytail1: ['ponytail1'], Ponytail2: ['ponytail2']
};
const normBone = (n) => String(n).toLowerCase().replace(/^(bip0?1|mixamorig\d*:?|armature)/, '').replace(/[\s_:.-]+/g, '');
/* face shapes: ARKit names (browDownLeft...) and Oculus visemes (viseme_aa...), also when prefixed like AK_01_BrowDownLeft */
const normMorph = (n) => {
    let m = String(n).match(/^AK_\d+_(\w+)$/); if (m) return m[1][0].toLowerCase() + m[1].slice(1);
    m = String(n).match(/^AA_VI_\d+_(\w+)$/); if (m) return 'viseme_' + ({ Sil: 'sil', KK: 'kk' }[m[1]] || m[1]);
    return n;
};
const VOWELS = [['viseme_aa', .38], ['viseme_E', .24], ['viseme_O', .18], ['viseme_I', .12], ['viseme_U', .08]];
const pickVowel = () => { let r = Math.random(); for (const [v, w] of VOWELS) { if ((r -= w) <= 0) return v; } return 'viseme_aa'; };
const MOUTH = ['viseme_aa', 'viseme_E', 'viseme_O', 'viseme_I', 'viseme_U', 'viseme_SS', 'viseme_FF', 'viseme_PP', 'viseme_DD', 'viseme_nn', 'viseme_kk', 'viseme_CH', 'viseme_TH', 'viseme_RR', 'jawOpen'];

class Emma {
    constructor(host, gltf, opt) {
        this.host = host; this.opt = opt || {};
        const cv = this.cv = document.createElement('canvas'); cv.className = 'em3-cv'; cv.setAttribute('aria-hidden', 'true');
        host.appendChild(cv);
        const r = this.r = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
        r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
        r.setClearColor(0x000000, 0);
        this.dpr = Math.min(window.devicePixelRatio || 1, this.opt.maxDpr || 1.75); r.setPixelRatio(this.dpr);
        const sc = this.sc = new Scene();
        const pm = new PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
        if ('environmentIntensity' in sc) sc.environmentIntensity = .55;
        const key = new DirectionalLight(0xfff1e6, 2.1); key.position.set(-1.2, 2.2, 2.4); sc.add(key);
        const rim = new DirectionalLight(new Color('#5eead4'), 2.4); rim.position.set(1.6, 1.9, -1.8); sc.add(rim);
        const rim2 = new DirectionalLight(new Color('#a5b4fc'), 1.2); rim2.position.set(-1.8, 1.4, -1.6); sc.add(rim2);
        sc.add(new HemisphereLight(0xdbeafe, 0x1e293b, .55));
        const root = this.root = gltf.scene; sc.add(root);
        this.meshes = []; this.bone = {};
        root.traverse(o => {
            if (o.isBone) { const k = normBone(o.name); for (const [c, list] of Object.entries(BONE_NAMES)) if (!this.bone[c] && list.indexOf(k) >= 0) this.bone[c] = o; }
            if (o.isMesh) {
                o.frustumCulled = false;
                for (const m of [].concat(o.material || [])) {
                    m.metalness = 0;
                    if (m.alphaTest > 0 || m.transparent) { m.alphaToCoverage = true; m.alphaTest = Math.max(m.alphaTest || 0, .3); m.transparent = false; m.depthWrite = true; }
                    if (/head|body|skin/i.test(m.name)) { m.roughness = .58; }
                    if (/body/i.test(m.name)) { m.roughness = .62; m.metalness = 0; }
                    else if (/high-poly/i.test(m.name)) { m.roughness = .08; m.metalness = 0; }
                    else if (/eyelash|eyebrow/i.test(m.name)) { m.roughness = .9; m.metalness = 0; m.color = new Color('#2a1a12'); }
                    else if (/tongue/i.test(m.name)) { m.color = new Color('#8a3f46'); m.roughness = .5; }
                    else if (/hair|ponytail|opacity/i.test(m.name)) { m.roughness = .55; }
                    m.needsUpdate = true;
                }
                if (o.morphTargetDictionary && o.morphTargetInfluences) this.meshes.push(o);
            }
        });
        /* every expression name → the meshes and slots that carry it (face, brows, lashes, eyes, teeth, tongue) */
        this.mt = new Map();
        for (const m of this.meshes) for (const [n0, i] of Object.entries(m.morphTargetDictionary)) {
            const n = normMorph(n0); let e = this.mt.get(n); if (!e) this.mt.set(n, e = { cur: 0, tgt: 0, s: []});
            e.s.push([m.morphTargetInfluences, i]);
        }
        this.face0(); this.relax(); this.frame();
        this.base = {}; this.W = {}; this.Wi = {};
        for (const [n, b] of Object.entries(this.bone)) { this.base[n] = b.quaternion.clone(); const w = new Quaternion(); b.getWorldQuaternion(w); this.W[n] = w; this.Wi[n] = w.clone().invert(); }
        this.q = new Quaternion(); this.e = new Euler(0, 0, 0, 'YXZ');
        this.state = 'idle'; this.emo = 'neutral'; this.emoUntil = 0; this.t = 0; this.last = performance.now();
        this.blinkAt = rnd(1, 3); this.blinkT = -1; this.dbl = false; this.wink = 0;
        this.sacAt = 0; this.gaze = [0, 0]; this.gazeT = [0, 0];
        this.imp = []; this.spk = null; this.vow = 'viseme_aa'; this.prevR = 0; this.en = 0; this.hearLv = 0; this.lastNod = 0;
        this.ft = 16; this.slow = 0; this.running = false; this.vis = true;
        this.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
        this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.size();
        this.onVis = () => { this.vis = !document.hidden; }; document.addEventListener('visibilitychange', this.onVis);
    }
    /* turn the character to face the camera (+z), whichever way the file was exported */
    face0() {
        const { LeftEye: l, RightEye: r, Head: h } = this.bone; if (!l || !h) return;
        this.root.updateMatrixWorld(true);
        const P = (b) => new Vector3().setFromMatrixPosition(b.matrixWorld);
        const f = (r ? P(l).add(P(r)).multiplyScalar(.5) : P(l)).sub(P(h)); f.y = 0;
        if (f.lengthSq() > 1e-10) { this.root.rotation.y -= Math.atan2(f.x, f.z); this.root.updateMatrixWorld(true); }
        const c = r ? P(l).add(P(r)).multiplyScalar(.5) : P(h); this.root.position.x -= c.x; this.root.updateMatrixWorld(true);
    }
    /* arms from the T-pose down to a relaxed pose, a little forward */
    relax() {
        const B = this.bone, V = (x, y, z) => new Vector3(x, y, z);
        const aim = (b, c, dir) => {
            if (!b || !c) return; this.root.updateMatrixWorld(true);
            const a = new Vector3().setFromMatrixPosition(b.matrixWorld), p = new Vector3().setFromMatrixPosition(c.matrixWorld).sub(a).normalize();
            const dq = new Quaternion().setFromUnitVectors(p, dir.normalize());
            const bw = new Quaternion(); b.getWorldQuaternion(bw); const pw = new Quaternion(); b.parent.getWorldQuaternion(pw);
            b.quaternion.copy(pw.invert().multiply(dq.multiply(bw))); b.updateMatrixWorld(true);
        };
        aim(B.LeftArm, B.LeftForeArm, V(.2, -1, .02)); aim(B.RightArm, B.RightForeArm, V(-.2, -1, .02));
        aim(B.LeftForeArm, B.LeftHand, V(.06, -1, .32)); aim(B.RightForeArm, B.RightHand, V(-.06, -1, .32));
        this.root.updateMatrixWorld(true);
    }
    /* head and shoulders portrait */
    frame() {
        const h = this.bone.Head, e = this.bone.LeftEye || h; this.root.updateMatrixWorld(true);
        const hp = new Vector3().setFromMatrixPosition(h.matrixWorld), ep = new Vector3().setFromMatrixPosition(e.matrixWorld);
        /* centre a little below the eyes: the whole head on top, the shoulders at the bottom */
        this.cy = ep.y - .065; this.cz = hp.z;
        this.cam = new PerspectiveCamera(20, 1, .05, 20);
    }
    size() {
        const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
        this.r.setSize(w, h, false); const c = this.cam; c.aspect = w / h;
        /* fit the portrait (about 0.5 m tall, 0.42 m wide) whatever the box shape */
        const vh = .52, vw = .42, tf = Math.tan(c.fov * Math.PI / 360), dist = Math.max(vh / 2 / tf, vw / 2 / (tf * c.aspect));
        c.position.set(0, this.cy + .015, this.cz + dist); c.lookAt(0, this.cy, this.cz); c.updateProjectionMatrix();
        if (!this.running) this.render();
    }
    /* ---------- public ---------- */
    start() { if (this.running) return; this.running = true; this.last = performance.now(); this.r.setAnimationLoop(() => this.tick()); }
    stop() { this.running = false; this.r.setAnimationLoop(null); }
    /* what the test is doing (idle, listen, think); talking is separate, so stopping the voice never undoes it */
    setState(s) { if (s === this.state) return; this.state = s; if (s === 'listen') this.nod(.35); }
    emote(name, ms) { this.emo = EMO[name] ? name : 'neutral'; this.emoUntil = this.t + (ms || 2600) / 1000; if (name === 'wink') this.wink = this.t; if (name === 'laugh') this.bob(); if (name === 'scold') this.shake(.6); if (name === 'proud' || name === 'happy') this.nod(.6); if (name === 'surprised') this.imp.push({ ax: 'p', a: -.05, w: 9, k: 4, t0: this.t }); }
    nod(a) { this.imp.push({ ax: 'p', a: .07 * (a || 1), w: 11, k: 5, t0: this.t }); }
    shake(a) { this.imp.push({ ax: 'y', a: .08 * (a || 1), w: 13, k: 3.5, t0: this.t }); }
    bob() { this.imp.push({ ax: 'p', a: -.04, w: 16, k: 2.6, t0: this.t }); this.imp.push({ ax: 'r', a: .03, w: 8, k: 3, t0: this.t }); }
    /* the learner is talking: tiny encouraging nods now and then */
    hear(level) { this.hearLv = Math.max(this.hearLv, clamp(level == null ? .5 : level, 0, 1)); if (this.t - this.lastNod > rnd(2.4, 4.5)) { this.lastNod = this.t; this.nod(.45); } }
    /* talk in sync with an <audio> element and its analysed envelope, or with a level function, or procedurally */
    speak(o) { this.spk = o ? Object.assign({ t0: this.t }, o) : null; }
    pulse() { if (this.spk) this.spk.kick = this.t; }
    /* ---------- per frame ---------- */
    tick() {
        const now = performance.now(); if (now - this.last < 15.5) return; /* at most ~60 frames a second, also on 120 Hz screens */
        const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
        if (!this.vis) return;
        this.t += dt; const t = this.t;
        this.ft = this.ft * .95 + dt * 1000 * .05;
        if (this.ft > 30 && this.dpr > 1.01 && ++this.slow > 90) { this.dpr = Math.max(1, this.dpr * .8); this.r.setPixelRatio(this.dpr); this.size(); this.slow = 0; }
        this.face(dt, t); this.body(dt, t); this.render();
    }
    level(t) {
        const s = this.spk; if (!s) return [0, 0, false];
        if (s.audio && s.env) {
            const a = s.audio; if (a.paused && a.currentTime === 0) return [0, 0, false];
            const i = Math.floor(a.currentTime * 60); if (i >= s.env.n || a.ended) return [0, 0, false];
            const i2 = Math.min(s.env.n - 1, i + 2); /* look 30 ms ahead: lips lead the sound slightly */
            return [Math.max(s.env.rms[i2], s.env.rms[i] * .8), s.env.zcr[i2], true];
        }
        if (s.level) { const v = clamp(s.level() || 0, 0, 1); return [v, 0.05, v > .02]; }
        /* device voice: no audio access, so a natural syllable rhythm (re-started on each word boundary) */
        const k = t - (s.kick || s.t0), x = Math.max(0, Math.sin(k * 13.5) * .55 + Math.sin(k * 5.1 + 1) * .35 + .25);
        return [clamp(x, 0, 1) * (k < 6 ? 1 : .8), .06, true];
    }
    face(dt, t) {
        const T = {}; const add = (n, v) => { T[n] = (T[n] || 0) + v; };
        const st = this.spk ? 'speak' : this.state;
        const emo = t < this.emoUntil ? this.emo : st === 'listen' ? 'listen' : st === 'think' ? 'think' : 'neutral';
        for (const [n, v] of Object.entries(EMO[emo])) add(n, v);
        /* mouth */
        const [lv, zc, on] = this.level(t);
        if (on) {
            if (lv > .42 && this.prevR <= .3) this.vow = pickVowel();
            this.prevR = lv * .6 + this.prevR * .4;
            const open = clamp((lv - .08) / .85, 0, 1);
            if (zc > .22 && lv < .75) { add('viseme_SS', .4 * clamp(lv * 2, 0, 1)); add('jawOpen', open * .06); }
            else if (open < .12 && lv < .1) add('viseme_PP', .3);
            else { add(this.vow, .12 + open * .42); add('jawOpen', open * .14); }
            this.en = damp(this.en, open, 6, dt);
            /* eyebrows lift on stressed syllables */
            add('browInnerUp', this.en * .18); add('browOuterUpLeft', this.en * .08); add('browOuterUpRight', this.en * .08);
        } else { this.en = damp(this.en, 0, 4, dt); this.prevR = 0; }
        /* blinking: random, sometimes twice */
        if (this.blinkT < 0 && t > this.blinkAt) { this.blinkT = t; this.dbl = Math.random() < .2; }
        let bl = 0; if (this.blinkT >= 0) { const k = (t - this.blinkT) / .16; bl = k < .5 ? k * 2 : k < 1 ? 2 - k * 2 : 0; if (k >= 1) { if (this.dbl) { this.dbl = false; this.blinkT = t + .05; } else { this.blinkT = -1; this.blinkAt = t + rnd(2, 5.2); } } }
        add('eyeBlinkLeft', bl); add('eyeBlinkRight', bl);
        if (this.wink && t - this.wink < .55) { const k = (t - this.wink) / .55; add('eyeBlinkLeft', Math.sin(k * Math.PI)); } else this.wink = 0;
        /* eye contact with small saccades; while thinking she looks up and away */
        if (t > this.sacAt) { this.sacAt = t + rnd(.6, 2.4); this.gazeT = (!this.spk && this.state === 'think') ? [rnd(.15, .35), rnd(.15, .3)] : Math.random() < .7 ? [rnd(-.06, .06), rnd(-.04, .04)] : [rnd(-.18, .18), rnd(-.08, .06)]; }
        this.gaze[0] = damp(this.gaze[0], this.gazeT[0], 25, dt); this.gaze[1] = damp(this.gaze[1], this.gazeT[1], 25, dt);
        const gx = this.gaze[0], gy = this.gaze[1];
        if (gx > 0) { add('eyeLookOutLeft', gx); add('eyeLookInRight', gx); } else { add('eyeLookOutRight', -gx); add('eyeLookInLeft', -gx); }
        if (gy > 0) { add('eyeLookUpLeft', gy); add('eyeLookUpRight', gy); } else { add('eyeLookDownLeft', -gy); add('eyeLookDownRight', -gy); }
        /* apply, mouth shapes fast, expressions softer */
        for (const [n, e] of this.mt) {
            e.tgt = clamp(T[n] || 0, 0, 1);
            const k = MOUTH.indexOf(n) >= 0 ? 22 : /eyeBlink/.test(n) ? 60 : /eyeLook/.test(n) ? 30 : 7;
            e.cur = damp(e.cur, e.tgt, k, dt);
            for (const [inf, i] of e.s) inf[i] = e.cur;
        }
    }
    body(dt, t) {
        const m = this.reduce ? .35 : 1, B = this.bone, st = this.spk ? 'speak' : this.state;
        let p = 0, y = 0, r = 0;
        for (let i = this.imp.length - 1; i >= 0; i--) {
            const o = this.imp[i], k = t - o.t0; if (k > 2.2) { this.imp.splice(i, 1); continue; }
            const v = o.a * Math.exp(-o.k * k) * Math.sin(o.w * k); if (o.ax === 'p') p += v; else if (o.ax === 'y') y += v; else r += v;
        }
        this.hearLv = damp(this.hearLv, 0, 2, dt);
        const lean = st === 'listen' ? .035 : st === 'think' ? .01 : 0, tilt = st === 'listen' ? .055 : st === 'think' ? -.06 : 0;
        this.lean = damp(this.lean || 0, lean, 2.5, dt); this.tilt = damp(this.tilt || 0, tilt, 2, dt);
        const talk = this.en, br = Math.sin(t * Math.PI * 2 / 4.4);
        const hy = (nz(t * .32, 1) * .045 + talk * nz(t * 1.7, 5) * .05 + (st === 'think' ? .07 : 0)) * m + y;
        const hp = (nz(t * .27, 2) * .025 + talk * nz(t * 2.3, 7) * .035 - talk * .01) * m + p;
        const hr = (nz(t * .22, 3) * .02 + this.tilt) * m + r;
        /* x = nod (around the world x axis), yy = turn, z = tilt; turned into the bone's own axes */
        const set = (n, x, yy, z) => { const b = B[n]; if (!b) return; this.e.set(x, yy, z); this.q.setFromEuler(this.e); this.q.premultiply(this.Wi[n]).multiply(this.W[n]); b.quaternion.copy(this.base[n]).multiply(this.q); };
        set('Head', hp * .6, hy * .6, hr * .6);
        set('Neck', hp * .4 + this.lean * .5, hy * .4, hr * .4);
        set('Spine2', br * .012 * m + this.lean * .5, hy * .15, 0);
        set('Spine1', br * .006 * m, nz(t * .2, 9) * .012 * m, nz(t * .18, 4) * .01 * m);
        set('LeftShoulder', 0, 0, br * .01 * m); set('RightShoulder', 0, 0, -br * .01 * m);
        /* ponytail follows the head with a little lag */
        this.ph = damp(this.ph || 0, -hy, 3, dt); this.pp = damp(this.pp || 0, hp, 3, dt);
        set('Ponytail1', (this.pp - hp) * 1.5, (this.ph + hy) * 1.2, 0); set('Ponytail2', (this.pp - hp), (this.ph + hy), 0);
    }
    render() { this.r.render(this.sc, this.cam); }
    dispose() { this.stop(); try { this.ro.disconnect(); } catch (e) { } document.removeEventListener('visibilitychange', this.onVis); this.r.dispose(); this.cv.remove(); }
}

async function create(host, opt) {
    opt = opt || {};
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!gl) throw new Error('no webgl');
    const gltf = await loadModel(opt.url || 'examiner.glb');
    /* the first character uses the loaded scene, any other one (another screen) gets its own copy of the skeleton */
    const scene = gltf.userData.used ? cloneSkinned(gltf.scene) : gltf.scene; gltf.userData.used = true;
    return new Emma(host, { scene }, opt);
}
window.Emma3D = { create, analyse, preload: (u) => loadModel(u || 'examiner.glb'), EMO: Object.keys(EMO) };
