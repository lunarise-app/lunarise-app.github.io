/* LunaRise Parallel Universe: people.
   Real 3D people from the Microsoft Rocketbox library (MIT). Every one shares the same "Bip01" skeleton and carries
   175 face shapes (15 visemes + 52 ARKit expressions + more), so one procedural animation system drives them all:
   relaxed standing pose, breathing, walking, turning the head to look at someone, blinking, facial expressions,
   and lips that follow the real voice audio. */
import { Quaternion, Vector3, Euler, Matrix4, Box3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const damp = (c, t, k, dt) => c + (t - c) * (1 - Math.exp(-k * dt));
const nz = (t, s) => Math.sin(t + s) * .5 + Math.sin(t * 2.31 + s * 1.7) * .3 + Math.sin(t * 4.07 + s * 2.9) * .2;

let loader = null;
export function makeLoader(renderer, base) {
    const ktx = new KTX2Loader().setTranscoderPath(base + 'pu/basis/').detectSupport(renderer);
    loader = new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
    return loader;
}
const CACHE = new Map(), LITE = new WeakMap();
function liteGeo(g) { if (!LITE.has(g)) { const c = g.clone(); c.morphAttributes = {}; c.morphTargetsRelative = false; LITE.set(g, c); } return LITE.get(g); }
export function loadGLB(url) {
    if (!CACHE.has(url)) { const p = new Promise((res, rej) => loader.load(url, res, undefined, rej)); CACHE.set(url, p); p.catch(() => CACHE.delete(url)); }
    return CACHE.get(url);
}

/* bones we move, by their Rocketbox names */
const B = {
    pelvis: 'Bip01 Pelvis', spine: 'Bip01 Spine', spine1: 'Bip01 Spine1', spine2: 'Bip01 Spine2', neck: 'Bip01 Neck', head: 'Bip01 Head',
    lcl: 'Bip01 L Clavicle', rcl: 'Bip01 R Clavicle', lua: 'Bip01 L UpperArm', rua: 'Bip01 R UpperArm', lfa: 'Bip01 L Forearm', rfa: 'Bip01 R Forearm',
    lh: 'Bip01 L Hand', rh: 'Bip01 R Hand', lth: 'Bip01 L Thigh', rth: 'Bip01 R Thigh', lca: 'Bip01 L Calf', rca: 'Bip01 R Calf',
    lft: 'Bip01 L Foot', rft: 'Bip01 R Foot', root: 'Bip01'
};
const VIS = { sil: 0, PP: 1, FF: 2, TH: 3, DD: 4, kk: 5, CH: 6, SS: 7, nn: 8, RR: 9, aa: 10, E: 11, I: 12, O: 13, U: 14 };

/* expressions, as ARKit shape weights */
export const EXPR = {
    neutral: { mouthSmileLeft: .12, mouthSmileRight: .12 },
    smile: { mouthSmileLeft: .6, mouthSmileRight: .6, cheekSquintLeft: .35, cheekSquintRight: .35, eyeSquintLeft: .15, eyeSquintRight: .15 },
    polite: { mouthSmileLeft: .32, mouthSmileRight: .32, cheekSquintLeft: .12, cheekSquintRight: .12 },
    stern: { browDownLeft: .45, browDownRight: .45, mouthPressLeft: .3, mouthPressRight: .3 },
    think: { browInnerUp: .3, browDownRight: .22, mouthPressLeft: .3, eyeLookUpLeft: .25, eyeLookUpRight: .25 },
    surprised: { browInnerUp: .55, browOuterUpLeft: .5, browOuterUpRight: .5, eyeWideLeft: .4, eyeWideRight: .4, jawOpen: .1 },
    sorry: { browInnerUp: .5, mouthFrownLeft: .25, mouthFrownRight: .25, mouthSmileLeft: .1, mouthSmileRight: .1 },
    listen: { mouthSmileLeft: .22, mouthSmileRight: .22, browInnerUp: .12 }
};

const _q = new Quaternion(), _q2 = new Quaternion(), _v = new Vector3(), _v2 = new Vector3(), _m = new Matrix4();
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);

export class Person {
    constructor(gltf, o) {
        o = o || {};
        this.obj = cloneSkinned(gltf.scene);
        this.obj.name = o.name || 'person';
        this.o = o; this.t = Math.random() * 100; this.seed = Math.random() * 10;
        this.bones = {}; this.meshes = [];
        this.obj.traverse((n) => {
            if (n.isBone) { const nm = n.name.replace(/_/g, ' '); for (const k in B) if (nm === B[k]) this.bones[k] = n; }
            if (n.isSkinnedMesh) {
                n.frustumCulled = false; n.castShadow = !!o.shadow; n.receiveShadow = false;
                /* background people: no face shapes, so the GPU skips 175 morph targets per vertex */
                if (o.lite && n.geometry.morphAttributes.position) { n.geometry = liteGeo(n.geometry); n.morphTargetInfluences = undefined; n.morphTargetDictionary = undefined; n.updateMorphTargets(); }
                this.meshes.push(n);
            }
        });
        /* face shapes: map names like "AK_01_BrowDownLeft" to "browDownLeft", "AA_VI_10_aa" to viseme index */
        this.face = []; this.vis = [];
        for (const m of this.meshes) {
            const d = m.morphTargetDictionary; if (!d) continue;
            const f = {}, v = new Array(15).fill(-1);
            for (const n in d) {
                const ak = /^AK_\d+_(.+)$/.exec(n); if (ak) { const k = ak[1][0].toLowerCase() + ak[1].slice(1); f[k] = d[n]; }
                const vi = /^AA_VI_(\d+)_/.exec(n); if (vi) v[+vi[1]] = d[n];
            }
            this.face.push({ m, f }); this.vis.push({ m, v });
        }
        this.expr = 'neutral'; this.ew = {}; this.blinkT = 1 + Math.random() * 3; this.blink = 0;
        this.mouth = 0; this.env = null; this.envT0 = 0; this.speaking = false;
        this.walk = 0; this.phase = Math.random() * 6; this.speed = 0; this.lookAt = null; this.look = { y: 0, p: 0 };
        this.gesture = 0;
        this.pose();
    }
    /* T-pose → relaxed standing pose, aligning bones by world directions so it works whatever the local axes are */
    pose() {
        const o = this.obj; o.updateMatrixWorld(true);
        const b = this.bones;
        /* which way the body faces: from the left to the right thigh, crossed with up */
        const l = b.lth.getWorldPosition(new Vector3()), r = b.rth.getWorldPosition(new Vector3());
        const side = r.sub(l).normalize();               // points to the character's right
        this.fwd = new Vector3().crossVectors(side, Y).normalize().negate(); // character's forward (−(right × up))
        this.side = side;
        const aim = (bone, child, dir) => {
            o.updateMatrixWorld(true);
            const a = bone.getWorldPosition(new Vector3()), c = child.getWorldPosition(new Vector3());
            const cur = c.sub(a).normalize(), want = dir.clone().normalize();
            const dq = new Quaternion().setFromUnitVectors(cur, want);
            const wq = bone.getWorldQuaternion(new Quaternion()), pq = bone.parent.getWorldQuaternion(new Quaternion());
            bone.quaternion.copy(pq.invert().multiply(dq).multiply(wq));
        };
        const f = this.fwd, s = this.side;
        const down = (out, fw) => new Vector3(0, -1, 0).addScaledVector(s, out).addScaledVector(f, fw);
        aim(b.lua, b.lfa, down(-.16, .02)); aim(b.rua, b.rfa, down(.16, .02));
        aim(b.lfa, b.lh, down(-.06, .2)); aim(b.rfa, b.rh, down(.06, .2));
        o.updateMatrixWorld(true);
        /* remember the rest pose: local rotation and orientation relative to the character root */
        const rootInv = o.getWorldQuaternion(new Quaternion()).invert();
        this.rest = {};
        for (const k in b) { const bn = b[k]; this.rest[k] = { lq: bn.quaternion.clone(), rq: rootInv.clone().multiply(bn.getWorldQuaternion(new Quaternion())), p: bn.position.clone() }; }
        const box = new Box3().setFromObject(o); this.height = box.max.y - box.min.y;
        /* "up" in the pelvis's parent space, and that space's scale, for the walking bob */
        const pr = this.rest.pelvis; this.upP = Y.clone().applyQuaternion(pr.lq.clone().multiply(pr.rq.clone().invert())).normalize();
        this.pScale = b.pelvis.parent.getWorldScale(new Vector3()).y || 1;
        this.yaw0 = Math.atan2(this.fwd.x, this.fwd.z);
    }
    /* rotate a bone around an axis given in the character's own (root) space, on top of its rest pose */
    rot(k, axis, ang, acc) {
        const r = this.rest[k], bn = this.bones[k]; if (!bn) return;
        _q.setFromAxisAngle(axis, ang);
        _q2.copy(r.rq).invert().multiply(_q).multiply(r.rq);   // root-space rotation → bone-local delta
        if (acc) bn.quaternion.multiply(_q2); else bn.quaternion.copy(r.lq).multiply(_q2);
    }
    setExpr(e) { this.expr = EXPR[e] ? e : 'neutral'; }
    /* turn the whole body to face a direction on the ground (x, z) */
    heading(x, z) { return Math.atan2(x, z) - this.yaw0; }
    faceDir(x, z) { this.obj.rotation.y = this.heading(x, z); }
    /* lips: an envelope {rms, zcr, n, dur} analysed from the voice audio, started at audio time t0 */
    say(env, clockFn) { this.env = env; this.clock = clockFn; this.speaking = true; }
    hush() { this.speaking = false; this.env = null; }
    update(dt, cam) {
        this.t += dt; const t = this.t, b = this.bones, f = this.fwd, s = this.side;
        const lat = s, up = Y, fw = f;
        /* walking blend */
        this.walk = damp(this.walk, this.speed > .05 ? 1 : 0, 6, dt);
        const w = this.walk;
        this.phase += dt * (this.speed > .05 ? this.speed * 5.6 : 0);
        const ph = this.phase, sw = Math.sin(ph), cw = Math.cos(ph);
        const br = Math.sin(t * 2 * Math.PI / 4.2 + this.seed);   // breathing
        /* legs */
        const thA = .42 * w, kn = .55 * w;
        this.rot('lth', lat, -sw * thA); this.rot('rth', lat, sw * thA);
        this.rot('lca', lat, -(Math.max(0, -cw) * kn + Math.max(0, sw) * .15 * w) - .03); this.rot('rca', lat, -(Math.max(0, cw) * kn + Math.max(0, -sw) * .15 * w) - .03);
        this.rot('lft', lat, sw * .18 * w); this.rot('rft', lat, -sw * .18 * w);
        /* hips: bob, sway and a little twist; idle: slow weight shift */
        const pel = this.rest.pelvis;
        b.pelvis.position.copy(pel.p);
        const bob = (Math.abs(cw) - .6) * .035 * w;
        b.pelvis.position.addScaledVector(this.upP, bob / this.pScale);
        this.rot('pelvis', up, sw * .12 * w + nz(t * .2, this.seed) * .03 * (1 - w));
        this.rot('pelvis', fw, sw * .04 * w + Math.sin(t * .35 + this.seed) * .02 * (1 - w), true);
        /* spine: counter-twist, breathing */
        this.rot('spine1', up, -sw * .08 * w); this.rot('spine1', lat, br * .012 + .03 * w, true);
        this.rot('spine2', lat, br * .01);
        /* arms: swing while walking, hang and breathe otherwise; a talking hand gesture */
        const g = this.gesture;
        this.rot('lua', lat, sw * .32 * w + br * .015);
        if (this.pull) { this.rot('rua', lat, -.32 - br * .01); this.rot('rua', fw, -.12, true); this.rot('rfa', lat, .05); }
        else { this.rot('rua', lat, -sw * .32 * w - br * .015 + g * .5); this.rot('rfa', lat, .12 + .2 * w + g * .7); }
        this.rot('lfa', lat, .12 + .2 * w);
        /* head: look at a target (yaw/pitch in root space), small idle motion */
        let yaw = 0, pit = 0;
        if (this.lookAt) {
            const hp = b.head.getWorldPosition(_v); const d = _v2.copy(this.lookAt).sub(hp);
            const inv = this.obj.getWorldQuaternion(_q).invert(); d.applyQuaternion(inv);
            const fl = d.dot(this.fLocal || (this.fLocal = this.toRoot(f))), sl = d.dot(this.sLocal || (this.sLocal = this.toRoot(s)));
            yaw = clamp(Math.atan2(-sl, fl), -1.1, 1.1); pit = clamp(Math.atan2(d.y, Math.hypot(fl, sl)), -.5, .4);
        }
        this.look.y = damp(this.look.y, yaw, 5, dt); this.look.p = damp(this.look.p, pit, 5, dt);
        const iy = nz(t * .4, this.seed) * .06, ip = nz(t * .33, this.seed + 3) * .04 + (this.speaking ? nz(t * 2.2, 5) * .03 : 0);
        this.rot('neck', up, (this.look.y * .4 + iy * .5)); this.rot('neck', lat, (this.look.p * .4 + ip * .5), true);
        this.rot('head', up, (this.look.y * .6 + iy * .5)); this.rot('head', lat, (this.look.p * .6 + ip * .5), true);
        this.face_(dt);
    }
    toRoot(vWorldRootFrame) { return vWorldRootFrame.clone(); }
    
    face_(dt) {
        if (!this.face.length) return;
        /* blink */
        this.blinkT -= dt; if (this.blinkT <= 0) { this.blink = 1; this.blinkT = 2 + Math.random() * 4; }
        this.blink = Math.max(0, this.blink - dt * 7);
        const bl = this.blink > .5 ? (1 - this.blink) * 2 : this.blink * 2;
        /* expression weights ease toward the target */
        const tgt = EXPR[this.expr] || EXPR.neutral;
        for (const k in this.ew) if (!(k in tgt)) this.ew[k] = damp(this.ew[k], 0, 5, dt);
        for (const k in tgt) this.ew[k] = damp(this.ew[k] || 0, tgt[k], 5, dt);
        /* mouth from the voice envelope */
        let open = 0, round = 0, wide = 0, closed = 0;
        if (this.speaking && this.env && this.clock) {
            const ti = this.clock(); const i = Math.floor(ti * 60);
            if (i >= 0 && i < this.env.n) {
                const a = this.env.rms[i], z = this.env.zcr[i];
                open = clamp(a, 0, 1); closed = a < .08 ? 1 : 0;
                round = clamp((.06 - z) * 12, 0, 1) * open; wide = clamp((z - .1) * 6, 0, 1) * open;
            }
        }
        this.mouth = damp(this.mouth, open, 18, dt);
        for (const { m, f } of this.face) {
            const inf = m.morphTargetInfluences;
            for (const k in this.ew) if (f[k] != null) inf[f[k]] = this.ew[k];
            if (f.eyeBlinkLeft != null) { inf[f.eyeBlinkLeft] = Math.max(bl, this.ew.eyeBlinkLeft || 0); inf[f.eyeBlinkRight] = Math.max(bl, this.ew.eyeBlinkRight || 0); }
            if (f.jawOpen != null) inf[f.jawOpen] = (this.ew.jawOpen || 0) + this.mouth * .32;
        }
        for (const { m, v } of this.vis) {
            const inf = m.morphTargetInfluences, mo = this.mouth;
            if (v[10] >= 0) inf[v[10]] = mo * (1 - round) * .7;
            if (v[13] >= 0) inf[v[13]] = mo * round * .8;
            if (v[11] >= 0) inf[v[11]] = mo * wide * .5;
            if (v[1] >= 0) inf[v[1]] = this.speaking ? closed * .25 : 0;
        }
    }
}

export async function person(url, o) { const g = await loadGLB(url); return new Person(g, o); }
