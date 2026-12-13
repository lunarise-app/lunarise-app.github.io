/* Parallel Universe: Airport game layer. The player, the camera, input (touch joystick, drag to look, WASD), collisions,
   the people of the terminal (staff, passengers in the queue, travellers walking through), objectives and the HUD. */
import { Vector3, Mesh, CircleGeometry, MeshBasicMaterial, MeshStandardMaterial, BoxGeometry, CanvasTexture, ConeGeometry, TorusGeometry, Group, Object3D } from 'three';
import { createStage, quality } from './airport.js';
import { person, damp } from './people.js';
import { buildSuitcase, HALL, AIR } from './world.js';
import { Talk, Voice, sfx, card, passHTML, esc } from './talk.js';
import { SCENES } from './scenes.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * k; };

/* who is who: Rocketbox avatar ids */
export const CAST = {
    emily: 'business-female-04', playerM: 'male-adult-11', playerF: 'female-adult-01',
    staff: ['business-male-03', 'female-adult-12'], pilots: ['pilot-male-01', 'pilot-female-01'],
    brooks: 'security-male-01', kapoor: 'police-male-01', officers: ['security-female-01', 'police-male-05'],
    crowd: ['female-adult-05', 'male-adult-03', 'male-adult-15', 'female-adult-10', 'male-adult-06', 'female-adult-12', 'business-male-03', 'female-adult-01', 'male-adult-11']
};

function blobTex() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new CanvasTexture(c);
}

const SPOT = { security: [.7, 99.3], passport: [-3, 112.85] };
export function collide(p, r, solids) {
    for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (s.off || p.x < s.x0 - r || p.x > s.x1 + r || p.z < s.z0 - r || p.z > s.z1 + r) continue;
        const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
        if (d2 > 1e-8) { if (d2 < r * r) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; } }
        else { /* centre inside the box: leave by the nearest side */
            const l = p.x - s.x0, rr = s.x1 - p.x, n = p.z - s.z0, f = s.z1 - p.z, m = Math.min(l, rr, n, f);
            if (m === l) p.x = s.x0 - r; else if (m === rr) p.x = s.x1 + r; else if (m === n) p.z = s.z0 - r; else p.z = s.z1 + r;
        }
    }
    p.x = clamp(p.x, -58, 58); p.z = clamp(p.z, -15.6, AIR.z1 - .6);
}
const inSolid = (x, z, solids, tags) => solids.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && tags.includes(s.tag));

/* ---------------- one character in the world ---------------- */
class Agent {
    constructor(P, o) {
        this.P = P; this.o = o; this.pos = new Vector3(o.x || 0, 0, o.z || 0); this.yaw = 0; this.r = .28;
        this.route = null; this.wi = 0; this.wait = 0; this.speed = o.speed || (1.15 + Math.random() * .35);
        if (o.dir) this.face(o.dir[0], o.dir[1], true);
    }
    face(x, z, now) { const y = this.P.heading(x, z); this.yawT = y; if (now) this.yaw = y; }
}

export class AirportGame {
    constructor(host, opts) {
        this.host = host; this.opts = opts || {}; this.base = this.opts.base || '/';
        this.Q = this.opts.q || quality();
        this.agents = []; this.keys = {}; this.joy = { x: 0, y: 0, on: false }; this.cy = Math.PI; this.cp = .22; this.dist = 3.4;
        this.clock0 = 13 * 60 + 20; this.t = 0; this.paused = true; this.step = 0;
        this.npc = {}; this.done = {}; this.seat = '23A'; this.anims = []; this.voice = new Voice(); this.sfx = sfx;
    }
    async init(progress) {
        const S = this.S = createStage(this.host, { q: this.Q, base: this.base });
        this.W = S.W; this.solids = S.W.solids;
        S.gameMinutes = () => this.clock0 + this.t / 10;
        S.nearDoors = () => [this.player && this.player.pos, ...this.agents.filter(a => a.route).map(a => a.pos)].filter(Boolean);
        S.tick = (dt) => this.tick(dt);
        this.blob = blobTex();
        const av = id => this.base + 'pu/av/' + id + '.glb';
        const total = 3; let done = 0; const tickP = () => progress && progress(++done / total);
        /* the player and Emily first, the crowd afterwards */
        const gender = this.opts.gender === 'f' ? CAST.playerF : CAST.playerM;
        const [pl, em] = await Promise.all([person(av(gender), { shadow: this.Q > 1, name: 'player' }), person(av(CAST.emily), { shadow: this.Q > 1, name: 'emily' })]);
        tickP();
        this.player = this.add(pl, { x: -6, z: -12, dir: [0, 1] }); this.player.r = .3;
        const A01 = this.W.live.counters.find(c => c.island === 'A' && c.no === 1);
        this.desk = A01;
        this.emily = this.npc.emily = this.add(em, { x: A01.x + 1.05, z: A01.z, dir: [-1, 0], role: 'emily' });
        em.setExpr('polite');
        tickP();
        this.buildMarker();
        S.loop();
        /* the crowd streams in while the player reads the briefing */
        this.crowdReady = this.populate(av).catch(e => console.warn('crowd', e));
        tickP();
        this.ui();
        return this;
    }
    /* switch between the male and female player before the game starts */
    async swapPlayer(gd) {
        const old = this.player; if (!old) return;
        const P = await person(this.base + 'pu/av/' + (gd === 'f' ? CAST.playerF : CAST.playerM) + '.glb', { shadow: this.Q > 1, name: 'player' });
        this.S.sc.remove(old.P.obj); old.P = P; P.obj.position.copy(old.pos); P.obj.rotation.y = old.yaw; this.S.sc.add(P.obj);
    }
    add(P, o) {
        const a = new Agent(P, o); P.obj.position.copy(a.pos); P.obj.rotation.y = a.yaw; this.S.sc.add(P.obj);
        const b = new Mesh(new CircleGeometry(.42, 20), new MeshBasicMaterial({ map: this.blob, transparent: true, depthWrite: false }));
        b.rotation.x = -Math.PI / 2; b.position.y = .012; b.renderOrder = 1; this.S.sc.add(b); a.blob = b;
        this.agents.push(a); return a;
    }
    async populate(av) {
        const L = this.W.live, Q = this.Q, lite = { lite: true, shadow: Q >= 3 };
        const load = (id, o) => person(av(id), Object.assign({}, lite, o)).catch(() => null);
        const jobs = [];
        /* desk agents at A02 and A03 with passengers being served */
        [2, 3].forEach((no, i) => {
            const c = L.counters.find(c => c.island === 'A' && c.no === no);
            jobs.push(load(CAST.staff[i]).then(P => P && this.add(P, { x: c.x + 1.05, z: c.z, dir: [-1, 0], role: 'staff' })));
            jobs.push(load(CAST.crowd[i + 2]).then(P => { if (!P) return; const a = this.add(P, { x: c.front.x - .15, z: c.z + .1, dir: [1, 0], role: 'served' }); a.gestT = 2 + i; }));
        });
        /* passengers waiting in the queue, in lane 1 and 2 (they shuffle a little) */
        const q = L.queue.A, spots = [[q.lanes[0], q.QA + 3.2, -1], [q.lanes[0], q.QA + 5.6, -1], [q.lanes[0], q.QA + 8.4, -1], [q.lanes[1], q.QB - 3, 1], [q.lanes[1], q.QB - 5.5, 1]].slice(0, Q === 1 ? 3 : 5);
        spots.forEach(([x, z, d], i) => jobs.push(load(CAST.crowd[(i * 2 + 1) % CAST.crowd.length]).then(P => {
            if (!P) return; const a = this.add(P, { x, z, dir: [0, d], role: 'queue' });
            const bag = buildSuitcase([0x2b4c7e, 0x8a2d2d, 0x3a3a3a, 0x6b4f2a, 0x2f5f4f][i]); bag.position.set(x + .35, 0, z + d * .3); this.S.sc.add(bag);
        })));
        /* travellers walking through the hall */
        const R = [
            [[0, -11], [-6, 3], [-6, 30], [-6, 66], [-2, 78]],
            [[-18, -11], [-18, 5], [-10, 13], [-10, 64], [-3, 78]],
            [[18, -11], [18, 5], [10, 14], [10, 60], [3, 78]],
            [[3, 78], [9, 66], [9, 40], [31, 30], [31.6, 30.5]],
            [[-3, 78], [-7, 60], [-31.5, 56], [-31.5, 30], [-8, 8], [-18, -11]],
            [[31.6, 44], [26, 40], [26, 12], [6, 2], [0, -11]],
            [[-40, -12], [40, -12]],
            [[38, -13], [-38, -13]]
        ];
        const nW = Q === 1 ? 4 : Q === 2 ? 8 : 12;
        for (let i = 0; i < nW; i++) {
            const route = R[i % R.length], id = i % 5 === 4 ? CAST.pilots[(i / 5 | 0) % 2] : CAST.crowd[(i * 3) % CAST.crowd.length];
            jobs.push(load(id).then(P => {
                if (!P) return; const off = (i / R.length | 0) * .35;
                const a = this.add(P, { x: route[0][0] + off, z: route[0][1], role: 'walker' }); a.route = route; a.wi = 1; a.speed = 1.1 + Math.random() * .4;
                /* start part-way along, so the hall is busy from the first second */
                const k = Math.random(); const [x0, z0] = route[0], [x1, z1] = route[1]; a.pos.set(x0 + (x1 - x0) * k + off, 0, z0 + (z1 - z0) * k);
                if (id.startsWith('pilot') || Math.random() < .45) { a.bag = buildSuitcase(id.startsWith('pilot') ? 0x1a1a1a : [0x2b4c7e, 0x7a1f1f, 0x444444, 0x8c6d3f][i % 4]); this.S.sc.add(a.bag); P.pull = true; }
            }));
        }
        /* past the check-in hall: the officers, a passenger at booth 3, people walking in the lounge */
        const full = { shadow: Q > 1 };
        jobs.push(person(av(CAST.brooks), Object.assign({ name: 'brooks' }, full)).then(P => { this.npc.brooks = this.add(P, { x: 1.9, z: 101.3, dir: [-.7, -1], role: 'officer' }); }).catch(e => console.warn('brooks', e)));
        jobs.push(person(av(CAST.kapoor), Object.assign({ name: 'kapoor' }, full)).then(P => { this.npc.kapoor = this.add(P, { x: -3, z: 114.3, dir: [0, -1], role: 'officer' }); P.setExpr('neutral'); }).catch(e => console.warn('kapoor', e)));
        jobs.push(load(CAST.officers[0]).then(P => P && this.add(P, { x: -10.1, z: 101.3, dir: [-.7, -1], role: 'staff' })));
        jobs.push(load(CAST.officers[1]).then(P => P && this.add(P, { x: 3, z: 114.3, dir: [0, -1], role: 'staff' })));
        jobs.push(load(CAST.crowd[4]).then(P => { if (!P) return; const a = this.add(P, { x: 3, z: 112.85, dir: [0, 1], role: 'served' }); a.gestT = 3; }));
        const AR = [[[-14, 119], [14, 119], [14, 129], [-14, 129], [-14, 119]], [[15, 127], [-15, 127], [-15, 120], [15, 120], [15, 127]]];
        for (let i = 0; i < (Q === 1 ? 2 : 4); i++) {
            const route = AR[i % 2], id = i === 3 ? CAST.pilots[1] : CAST.crowd[(i * 4 + 2) % CAST.crowd.length];
            jobs.push(load(id).then(P => {
                if (!P) return; const k = (i >> 1) * 2; const a = this.add(P, { x: route[k][0], z: route[k][1], role: 'walker' }); a.route = route; a.wi = k + 1; a.speed = 1.05 + Math.random() * .3;
                if (i % 2) { a.bag = buildSuitcase(0x2f5f4f); this.S.sc.add(a.bag); P.pull = true; }
            }));
        }
        await Promise.all(jobs);
    }
    buildMarker() {
        const g = new Group(), m = new MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: .92 });
        const cone = new Mesh(new ConeGeometry(.22, .45, 4), m); cone.rotation.x = Math.PI; cone.position.y = 2.6; g.add(cone);
        const ring = new Mesh(new TorusGeometry(.55, .045, 8, 40), m); ring.rotation.x = Math.PI / 2; ring.position.y = .05; g.add(ring);
        this.marker = g; this.S.sc.add(g);
    }
    /* ---------------- objectives ---------------- */
    get objectives() {
        const L = this.W.live, q = L.queue.A;
        return [
            { en: 'Find your flight on the Departures board', uz: "Uchish jadvalidan reysingizni toping", at: [0, 9.5], done: () => this.player.pos.z > 3 && this.player.pos.z < 11.5 && Math.abs(this.player.pos.x) < 7, after: () => this.toast('LA 214 · London Heathrow · 14:35', 'Check-in A 01–08 — Luna Air') },
            { en: 'Go to check-in A and join the queue', uz: "A check-in zonasiga borib navbatga turing", at: q.path[0], done: () => this.dist2(q.path[0]) < 2.2 },
            { en: 'Follow the queue to the front', uz: "Navbat bo'ylab oldinga yuring", at: q.exit, done: () => this.dist2(q.exit) < 1.4, after: () => this.callNext() },
            { en: 'Go to desk A 01 and talk to Emily', uz: "A 01 stoliga borib Emily bilan gaplashing", at: [this.desk.front.x, this.desk.z], done: () => this.done.checkin },
            { en: 'Scan your boarding pass at the e-gates', uz: "E-gate'da boarding talonni skanerlang", at: [AIR.gates[2], 88.75], done: () => this.player.pos.z > 91 },
            { en: 'Security, lane 2: talk to Officer Brooks', uz: "Xavfsizlik, 2-yo'lak: ofitser Brooks bilan gaplashing", at: SPOT.security, done: () => this.done.security },
            { en: 'Passport control, booth 2: Officer Kapoor', uz: "Pasport nazorati, 2-kabina: ofitser Kapoor", at: SPOT.passport, done: () => this.done.passport },
            { en: 'Walk into the departure lounge', uz: "Kutish zaliga o'ting", at: [0, 123], done: () => this.player.pos.z > 120, after: () => { this.toast('Welcome to the departure lounge ✈', 'Gate B12 · Boarding 13:55 — 2-bosqich tugadi!'); try { const d = JSON.parse(localStorage.getItem('pu_air') || '{}'); d.stage = Math.max(d.stage || 0, 2); localStorage.setItem('pu_air', JSON.stringify(d)); } catch (e) { } } }
        ];
    }
    dist2(p) { return Math.hypot(this.player.pos.x - p[0], this.player.pos.z - p[1]); }
    /* ---------------- main loop ---------------- */
    tick(dt) {
        if (!this.player) return;
        if (!this.paused) this.t += dt;
        const P = this.player, solids = this.solids;
        /* input → movement relative to the camera */
        let mx = 0, mz = 0;
        if (!this.paused && !this.inTalk) {
            const k = this.keys; mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0); mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
            if (this.joy.on) { mx = this.joy.x; mz = -this.joy.y; }
        }
        const mag = Math.min(1, Math.hypot(mx, mz)), run = (this.keys.ShiftLeft || this.keys.ShiftRight || (this.joy.on && mag > .92)) ? 1 : 0;
        const fx = -Math.sin(this.cy), fz = -Math.cos(this.cy), rx = -fz, rz = fx;   // camera forward and right on the ground
        let vx = 0, vz = 0;
        if (mag > .08) { const n = 1 / Math.hypot(mx, mz); vx = (fx * mz + rx * -mx) * n; vz = (fz * mz + rz * -mx) * n; }
        const want = mag > .08 ? (run ? 3.1 : 1.45 * Math.max(.55, mag)) : 0;
        /* with the joystick, the camera swings round behind you as you walk forward, like in third-person games */
        if (this.joy.on && mz > .35 && !this.looking && mag > .08) { const behind = Math.atan2(-vx, -vz); this.cy = angLerp(this.cy, behind, Math.min(1, dt * 1.6 * mag)); }
        P.spd = damp(P.spd || 0, want, 8, dt);
        if (want > 0) P.dir = [vx, vz];
        if (this.auto) { /* walked by the scene (through the metal detector) */
            const [tx, tz] = this.auto.pts[0], dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz);
            if (d < .06) { this.auto.pts.shift(); if (!this.auto.pts.length) { const cb = this.auto.cb; this.auto = null; P.spd = 0; cb && cb(); } }
            else { P.spd = 1.15; const v = Math.min(P.spd * dt, d); P.pos.x += dx / d * v; P.pos.z += dz / d * v; P.face(dx, dz); }
        } else if (P.dir && P.spd > .02) { P.pos.x += P.dir[0] * P.spd * dt; P.pos.z += P.dir[1] * P.spd * dt; P.face(P.dir[0], P.dir[1]); }
        collide(P.pos, P.r, solids);
        this.gates(dt);
        for (let i = this.anims.length - 1; i >= 0; i--) { const a = this.anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k); if (k >= 1) this.anims.splice(i, 1); }
        P.P.speed = P.spd;
        /* everyone else */
        for (const a of this.agents) if (a !== P) this.think(a, dt);
        /* gentle push between people */
        const ag = this.agents;
        for (let i = 0; i < ag.length; i++) for (let j = i + 1; j < ag.length; j++) {
            const a = ag[i], b = ag[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), m = a.r + b.r;
            if (d < m && d > 1e-4) { const k = (m - d) / d * .5; const am = a.route || a === P ? 1 : 0, bm = b.route || b === P ? 1 : 0; if (!am && !bm) continue; const s = am + bm; a.pos.x -= dx * k * (am / s) * 2; a.pos.z -= dz * k * (am / s) * 2; b.pos.x += dx * k * (bm / s) * 2; b.pos.z += dz * k * (bm / s) * 2; }
        }
        /* people far from the camera are not drawn or animated (they keep walking their routes) */
        const far2 = this.S.far * this.S.far, cp = this.S.cam.position;
        for (const a of ag) {
            const fx2 = a.pos.x - cp.x, fz2 = a.pos.z - cp.z, vis = a === P || a === this.emily || fx2 * fx2 + fz2 * fz2 < far2;
            a.P.obj.visible = vis; a.blob.visible = vis; if (a.bag) a.bag.visible = vis;
            if (!vis) continue;
            a.yaw = angLerp(a.yaw, a.yawT == null ? a.yaw : a.yawT, Math.min(1, dt * 8));
            a.P.obj.position.copy(a.pos); a.P.obj.rotation.y = a.yaw; a.blob.position.x = a.pos.x; a.blob.position.z = a.pos.z;
            /* look at the player's head when close and in front */
            if (a !== P && !a.route && !(this.talk && this.talk.agent === a)) { const d = this.dist2([a.pos.x, a.pos.z]); a.P.lookAt = d < (a.o.role === 'emily' ? 8 : 4.5) ? this.headPos : (a.o.role === 'served' ? null : a.P.lookAt); if (a.P.lookAt === this.headPos && d > 9) a.P.lookAt = null; }
            a.P.update(dt);
            if (a.bag) { const h = a.yaw + a.P.yaw0, bx = Math.sin(h), bz = Math.cos(h), sx = Math.cos(h), sz = -Math.sin(h); a.bag.position.set(a.pos.x - bx * .55 - sx * .28, 0, a.pos.z - bz * .55 - sz * .28); a.bag.rotation.set(-.35 * a.P.walk, h, 0); }
        }
        this.headPos = this.headPos || new Vector3(); this.headPos.set(P.pos.x, 1.62, P.pos.z);
        this.camera(dt);
        this.objectiveTick(dt);
        if (this.talk) this.talk.tick(dt);
    }
    think(a, dt) {
        const P = a.P;
        if (a.route) {
            const [tx, tz] = a.route[a.wi], dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
            if (d < .45) {
                a.wi++;
                if (a.wi >= a.route.length) { a.pos.set(a.route[0][0], 0, a.route[0][1]); a.wi = 1; }
            } else {
                const v = Math.min(a.speed, d * 2); a.pos.x += dx / d * v * dt; a.pos.z += dz / d * v * dt; a.face(dx, dz); P.speed = v;
                collide(a.pos, a.r, this.solids);
            }
        } else {
            P.speed = 0;
            if (a.o.role === 'served') { a.gestT -= dt; if (a.gestT < 0) { a.gestT = 3 + Math.random() * 4; a.g = 1.2; } a.g = Math.max(0, (a.g || 0) - dt); P.gesture = damp(P.gesture, a.g > 0 ? .6 : 0, 4, dt); }
        }
    }
    camera(dt) {
        const P = this.player, cam = this.S.cam;
        const tgt = new Vector3(P.pos.x, 1.5, P.pos.z);
        let dist = this.dist;
        const ox = Math.sin(this.cy) * Math.cos(this.cp), oy = Math.sin(this.cp), oz = Math.cos(this.cy) * Math.cos(this.cp);
        /* keep the camera out of walls and check-in islands */
        const roof = tgt.z > AIR.z0 ? AIR.ceil - .25 : 4.5;
        for (let d = .4; d <= this.dist; d += .2) if ((inSolid(tgt.x + ox * d, tgt.z + oz * d, this.solids, ['island', 'wall', 'shop', 'board', 'column', 'booth', 'xray']) && tgt.y + oy * d < 4.5) || tgt.y + oy * d > roof) { dist = Math.max(.6, d - .25); break; }
        this.camD = damp(this.camD || dist, dist, dist < (this.camD || dist) ? 20 : 4, dt);
        cam.position.set(tgt.x + ox * this.camD, tgt.y + oy * this.camD, tgt.z + oz * this.camD);
        if (this.inTalk && this.talkCam) {
            /* glide from where the camera was to the two-shot; keep our own copy, the follow position above is reset every frame */
            const k = 1 - Math.exp(-Math.min(dt, .1) * 3.5);
            if (!this._cp) { this._cp = this._camPrev ? this._camPrev.clone() : cam.position.clone(); this._lk = this._lkPrev ? this._lkPrev.clone() : this.talkCam.look.clone(); }
            this._cp.lerp(this.talkCam.pos, k); this._lk.lerp(this.talkCam.look, k); cam.position.copy(this._cp); cam.lookAt(this._lk); return;
        }
        this._cp = null; this._lk = null;
        (this._camPrev = this._camPrev || new Vector3()).copy(cam.position); (this._lkPrev = this._lkPrev || new Vector3()).set(tgt.x, tgt.y + .1, tgt.z);
        cam.lookAt(tgt.x, tgt.y + .1, tgt.z);
    }
    objectiveTick(dt) {
        if (!this.obj) return;
        const obs = this.objectives, o = obs[this.step];
        if (!o) { this.marker.visible = false; return; }
        this.marker.visible = !this.inTalk; this.marker.position.set(o.at[0], Math.sin(this.S.t * 2.4) * .08, o.at[1]); this.marker.rotation.y += dt * 1.5;
        if (!this.paused && o.done()) { if (o.after) o.after(); this.step++; this.renderObjective(); }
        /* what the action button does here: talk to someone close, or scan at an e-gate */
        let act = null;
        if (!this.inTalk && !this.paused) {
            for (const [id, at, r, ok] of [['checkin', [this.desk.front.x, this.desk.z], 1.9, () => this.step >= 2 && !this.done.checkin], ['security', SPOT.security, 1.9, () => this.done.checkin && !this.done.security], ['passport', SPOT.passport, 1.7, () => this.done.security && !this.done.passport]])
                if (this.dist2(at) < r && ok() && this.npc[SCENES[id].npc]) { act = { k: 'talk', id, label: SCENES[id].btn }; break; }
            if (!act) AIR.gates.forEach((x, i) => { if (!act && Math.abs(this.player.pos.x - x) < .42 && this.player.pos.z > 87.9 && this.player.pos.z < 89.75 && !this.W.live.air.flaps[i].want) act = { k: 'scan', i, label: 'Scan boarding pass' }; });
        }
        this.action = act;
        if (this.talkBtn) { this.talkBtn.style.display = act ? 'flex' : 'none'; if (act && this.talkBtn._l !== act.label) { this.talkBtn._l = act.label; this.talkBtn.lastChild.textContent = ' ' + act.label; } }
        if (act && act.id === 'checkin' && this.step === 2) { this.step = 3; this.renderObjective(); }
    }
    doAction() {
        const a = this.action; if (!a || this.inTalk) return;
        if (a.k === 'talk') { this.talk = new Talk(this, Object.assign({}, SCENES[a.id], { spot: g => a.id === 'checkin' ? [g.desk.front.x + .1 * g.desk.side, g.desk.z] : SPOT[a.id] })); this.talk.open(); return; }
        if (a.k === 'scan') {
            if (!this.done.checkin) { sfx('click'); this.toast('✕ Boarding pass yo‘q', 'Avval A zonada Emily bilan check-in qiling'); return; }
            const f = this.W.live.air.flaps[a.i]; f.want = 1; f.at = this.t; sfx('beep'); this.toast('✓ LA 214 · London', "Eshik ochildi — o'ting");
        }
    }
    callNext() { const E = this.emily; if (!E || this.inTalk) return; E.P.gesture = .6; setTimeout(() => { E.P.gesture = 0; }, 1200); this.voice.speak('emily', 'Next, please!', E.P, { silent: true }); }
    /* e-gate flaps slide into the cabinets; the booth gate drops into the floor */
    gates(dt) {
        const A = this.W.live.air; if (!A) return; const P = this.player;
        for (const f of A.flaps) {
            if (f.want && (P.pos.z > 90.9 || this.t - f.at > 9)) f.want = 0;
            f.open = damp(f.open, f.want, 5, dt); f.a.position.x = f.x - .215 - f.open * .44; f.b.position.x = f.x + .215 + f.open * .44; f.s.off = f.open > .55;
            f.led.material.color.setHex(f.want ? 0x3ddc84 : 0xff3b30);
        }
        for (const b of A.boothGates) { b.open = damp(b.open, b.want, 3, dt); b.m.position.y = .5 - b.open * 1.0; b.s.off = b.open > .5; }
    }
    sceneDone(id) {
        const A = this.W.live.air;
        if (id === 'passport') A.boothGates[1].want = 1;
    }
    blocked(x, z) { return z > AIR.z1 - .3 || this.solids.some(s => !s.off && x > s.x0 - .2 && x < s.x1 + .2 && z > s.z0 - .2 && z < s.z1 + .2 && s.tag !== 'flap'); }
    anim(dur, fn) { this.anims.push({ t: 0, dur, fn }); }
    /* security: a tray rides the rollers into the X-ray and comes out the other side */
    trayRun(i) {
        const g = new Group(), tm = new MeshStandardMaterial({ color: 0x8d949c, roughness: .6 });
        const b = (w, h, d, c, x, y, z, o) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial(Object.assign({ color: c, roughness: .5 }, o || {}))); m.position.set(x, y, z); g.add(m); };
        const tr = new Mesh(new BoxGeometry(.6, .09, .42), tm); tr.position.y = .045; g.add(tr);
        if (i === 0) { b(.36, .025, .25, 0x2a2e35, -.07, .1, 0, { metalness: .6 }); b(.14, .1, .1, 0xcfe6f2, .2, .14, .08, { transparent: true, opacity: .6 }); }
        else { b(.38, .07, .3, 0x24427a, -.05, .12, 0); b(.4, .02, .05, 0x5a3a22, .02, .17, -.12); b(.07, .012, .14, 0x111111, .22, .16, .1); }
        const x = -1.1, z0 = 98.6 - i * .55, zE = 103.7 - i * .75; g.position.set(x, .78, z0); this.S.sc.add(g);
        this.anim(1.4, k => { g.position.z = z0 + (99.6 - z0) * k; if (k >= 1) g.visible = false; });
        setTimeout(() => { g.visible = true; g.position.z = 102.2; this.anim(1.6, k => { g.position.z = 102.2 + (zE - 102.2) * k; }); }, 3400);
    }
    walkThrough() {
        const A = this.W.live.air, lm = A.archLight[0]; A.archBlock[0].off = true;
        this.auto = { pts: [[.7, 99.9], [.7, 101.2]], cb: () => { sfx('chime'); lm.color.setHex(0x3ddc84); this.auto = { pts: [[.7, 102.3]], cb: null }; } };
    }
    flash() {
        sfx('click'); const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:.85;transition:opacity .5s;pointer-events:none'; this.hud.appendChild(f);
        requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 700);
    }
    /* ---------------- HUD ---------------- */
    ui() {
        const h = this.host, el = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
        const hud = this.hud = el('div', 'position:absolute;inset:0;pointer-events:none;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none');
        h.appendChild(hud);
        this.obj = el('div', 'position:absolute;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));max-width:min(calc(100vw - 140px),360px);background:rgba(10,18,36,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 14px;pointer-events:none;box-shadow:0 6px 24px rgba(0,0,0,.25)');
        hud.appendChild(this.obj);
        this.clockEl = el('div', 'position:absolute;right:max(64px,calc(env(safe-area-inset-right) + 64px));top:max(14px,env(safe-area-inset-top));background:rgba(10,18,36,.72);backdrop-filter:blur(10px);border-radius:12px;padding:8px 12px;font:800 15px/1 "Plus Jakarta Sans",system-ui;letter-spacing:.5px;color:#ffd21f');
        hud.appendChild(this.clockEl);
        const close = el('button', 'position:absolute;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(10,18,36,.72);color:#fff;font:600 22px/1 system-ui;pointer-events:auto;cursor:pointer', '&times;');
        close.setAttribute('aria-label', 'Exit'); close.onclick = () => this.opts.onExit && this.opts.onExit(); hud.appendChild(close);
        const docs = el('button', 'position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 52px);width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(10,18,36,.72);color:#fff;pointer-events:auto;cursor:pointer;display:flex;align-items:center;justify-content:center', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/></svg>');
        docs.setAttribute('aria-label', 'Documents'); docs.onclick = () => this.showDocs(); hud.appendChild(docs);
        this.talkBtn = el('button', 'position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(28px,calc(env(safe-area-inset-bottom) + 20px));display:none;align-items:center;gap:8px;padding:14px 20px;border-radius:999px;border:0;background:linear-gradient(135deg,#ffd21f,#ffb300);color:#13233f;font:800 16px/1 "Plus Jakarta Sans",system-ui;box-shadow:0 8px 28px rgba(255,190,0,.45);pointer-events:auto;cursor:pointer', '<svg width="20" height="20" viewBox="0 0 24 24" fill="#13233f"><path d="M4 4h16v11H8l-4 4z"/></svg> Talk to Emily');
        this.talkBtn.onclick = () => this.doAction(); hud.appendChild(this.talkBtn);
        this.toastEl = el('div', 'position:absolute;left:50%;top:22%;transform:translate(-50%,-10px);opacity:0;transition:opacity .35s,transform .35s;background:rgba(10,18,36,.86);border:1px solid rgba(255,210,31,.5);border-radius:16px;padding:14px 20px;text-align:center;pointer-events:none;max-width:86vw');
        hud.appendChild(this.toastEl);
        /* touch joystick: appears where the left thumb lands; the rest of the screen turns the camera */
        const jb = this.joyEl = el('div', 'position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.28);display:none;pointer-events:none');
        const jk = el('div', 'position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:0 2px 10px rgba(0,0,0,.3)'); jb.appendChild(jk); hud.appendChild(jb); this.joyKnob = jk;
        this.hint = el('div', 'position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);font:600 12px/1.3 system-ui;color:rgba(255,255,255,.8);background:rgba(10,18,36,.5);padding:6px 12px;border-radius:999px;white-space:nowrap', matchMedia('(pointer:coarse)').matches ? "Chap tomonda barmoq bilan yuring · o'ngda suring — atrofga qarang" : "WASD — yurish · Shift — yugurish · sichqoncha bilan suring — atrofga qarash · E — gaplashish");
        hud.appendChild(this.hint);
        Talk.prototype.css(); this.renderObjective(); this.input();
        this.clockTimer = setInterval(() => { const m = Math.floor(this.clock0 + this.t / 10); this.clockEl.textContent = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }, 500);
    }
    renderObjective() {
        const o = this.objectives[this.step];
        this.obj.innerHTML = o ? `<div style="font:700 10px/1 system-ui;letter-spacing:1.4px;color:#ffd21f;text-transform:uppercase;margin-bottom:6px">Vazifa ${this.step + 1}/${this.objectives.length}</div><div style="font:800 15px/1.3 'Plus Jakarta Sans',system-ui">${o.en}</div><div style="font:500 12px/1.35 system-ui;color:rgba(255,255,255,.7);margin-top:3px">${o.uz}</div>`
            : `<div style="font:800 15px/1.3 system-ui">✈ Departure lounge ✓</div><div style="font:500 12px/1.35 system-ui;color:rgba(255,255,255,.7);margin-top:3px">2-bosqich tugadi · keyingisi: boarding</div>`;
    }
    toast(a, b) {
        const t = this.toastEl; t.innerHTML = `<div style="font:800 18px/1.3 'Plus Jakarta Sans',system-ui;color:#ffd21f">${a}</div>${b ? `<div style="font:600 14px/1.35 system-ui;margin-top:4px">${b}</div>` : ''}`;
        t.style.opacity = 1; t.style.transform = 'translate(-50%,0)'; clearTimeout(this._tt); this._tt = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translate(-50%,-10px)'; }, 4200);
    }
    showDocs() {
        const top = this.done.checkin ? passHTML(this.seat) : `<div style="padding:18px"><div style="font:800 18px system-ui;margin-bottom:10px">Hujjatlaringiz</div>
<div style="display:grid;gap:8px;font:600 14px/1.4 system-ui"><div>🛂 Passport: <b>FA1234567</b> (Uzbekistan)</div><div>🎫 Booking reference: <b>LR7Q2K</b></div><div>✈ Flight: <b>LA 214</b> → London Heathrow, <b>14:35</b></div><div>🧳 1 suitcase (checked, max 23 kg) · 🎒 1 cabin bag (max 8 kg)</div></div></div>`;
        const st = [this.done.security && '✓ Security', this.done.passport && '✓ Passport control'].filter(Boolean).join(' · ');
        card(this.hud, top + (st ? `<div style="margin:0 18px 10px;font:700 13px system-ui;color:#0a8a4a">${esc(st)}</div>` : '') + `<button class="pu-btn" data-x="close">Yopish</button>`);
    }
    input() {
        const cv = this.S.r.domElement, kd = e => { this.keys[e.code] = true; if (e.code === 'KeyE') this.doAction(); }, ku = e => { this.keys[e.code] = false; };
        addEventListener('keydown', kd); addEventListener('keyup', ku);
        const ptr = new Map();
        const down = e => {
            if (this.paused || this.inTalk) return;
            cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
            const touch = e.pointerType === 'touch', left = e.clientX < innerWidth * .45;
            if (touch && left && !this.joy.on) { this.joy.on = true; this.joy.id = e.pointerId; this.joy.cx = e.clientX; this.joy.cy = e.clientY; this.joyEl.style.left = e.clientX + 'px'; this.joyEl.style.top = e.clientY + 'px'; this.joyEl.style.display = 'block'; this.hint.style.opacity = 0; }
            else { ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.looking = true; }
        };
        const move = e => {
            if (this.joy.on && e.pointerId === this.joy.id) {
                let dx = e.clientX - this.joy.cx, dy = e.clientY - this.joy.cy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { dx *= m / d; dy *= m / d; }
                this.joy.x = dx / m; this.joy.y = dy / m; this.joyKnob.style.transform = `translate(${dx}px,${dy}px)`; return;
            }
            const p = ptr.get(e.pointerId); if (!p) return;
            const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
            this.cy -= dx * .0062; this.cp = clamp(this.cp + dy * .0045, -.15, 1.1);
        };
        const up = e => {
            if (this.joy.on && e.pointerId === this.joy.id) { this.joy.on = false; this.joy.x = this.joy.y = 0; this.joyEl.style.display = 'none'; this.joyKnob.style.transform = ''; }
            ptr.delete(e.pointerId); this.looking = ptr.size > 0;
        };
        cv.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
        cv.addEventListener('wheel', e => { this.dist = clamp(this.dist + e.deltaY * .003, 1.8, 7); e.preventDefault(); }, { passive: false });
        this.unbind = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    }
    stop() { clearInterval(this.clockTimer); this.unbind && this.unbind(); this.talk && this.talk.stop(); this.S.stop(); this.hud && this.hud.remove(); }
}
