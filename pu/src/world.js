/* LunaRise International Airport, Terminal 1, departures level.
   Built from code at real-world scale (metres): the drop-off kerb and road outside, a glass curtain wall with sliding doors,
   and a 90 m long hall under a steel and glass barrel vault. Inside: two check-in islands for Luna Air with desks,
   baggage scales, conveyor belts and zig-zag queues, the departures board, an information desk, a café,
   currency exchange, seating, trolleys, plants and overhead signs. Everything the player can bump into is listed
   in `solids` (axis-aligned boxes on the floor plan). */
import {
    Group, Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, PlaneGeometry, TorusGeometry, SphereGeometry, CapsuleGeometry,
    MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, Color, Object3D, Matrix4,
    Vector3, DoubleSide, Shape, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, LinearMipmapLinearFilter
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildAirside, AIR } from './airside.js';
export { AIR };

export const HALL = { x0: -42, x1: 42, z0: -6, z1: 84, spring: 9, crown: 24 };

/* ---------------- textures drawn in code ---------------- */
function tex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
}
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function terrazzo(g, w, h) {
    g.fillStyle = '#c4bfb5'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
        const c = ['#a59e91', '#dcd7cc', '#8a8378', '#b5ad9f', '#6c675f', '#d2c8b4'][Math.floor(rnd() * 6)];
        g.fillStyle = c; const r = .6 + rnd() * 2.4; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (.6 + rnd() * .6), rnd() * 3, 0, 7); g.fill();
    }
    /* large tiles, 1.2 m: thin joints */
    g.strokeStyle = 'rgba(70,66,60,.45)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    g.strokeStyle = 'rgba(70,66,60,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
}
function asphalt(g, w, h) {
    g.fillStyle = '#3a3b3d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 40 + rnd() * 40; g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(rnd() * w, rnd() * h, 1.4, 1.4); }
}
function paving(g, w, h) {
    g.fillStyle = '#a9a59d'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) {
        const o = (y / 32) % 2 ? 32 : 0, v = 150 + rnd() * 30; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x + o + 1, y + 1, 62, 30);
    }
}
function carpet(g, w, h) {
    g.fillStyle = '#3b4c78'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}

/* text panels (signs, screens, branding) */
export function label(lines, o) {
    o = o || {}; const W = o.w || 1024, H = o.h || 256;
    return tex(W, H, (g) => {
        g.fillStyle = o.bg || '#13233f'; g.fillRect(0, 0, W, H);
        if (o.draw) return o.draw(g, W, H);
        const n = lines.length; lines.forEach((l, i) => {
            const t = typeof l === 'string' ? { t: l } : l;
            g.fillStyle = t.c || o.fg || '#ffd21f'; g.font = `${t.b === false ? 600 : 800} ${t.s || o.size || 110}px "Plus Jakarta Sans", Arial, sans-serif`;
            g.textAlign = t.a || o.align || 'center'; g.textBaseline = 'middle';
            g.fillText(t.t, t.a === 'left' ? (t.x || 40) : t.a === 'right' ? W - (t.x || 40) : W / 2, H * (i + .5) / n);
        });
    });
}
function arrowGlyph(g, x, y, s, dir, col) {
    g.save(); g.translate(x, y); g.rotate(dir); g.fillStyle = col; g.beginPath();
    g.moveTo(-s * .5, -s * .14); g.lineTo(s * .1, -s * .14); g.lineTo(s * .1, -s * .38); g.lineTo(s * .5, 0); g.lineTo(s * .1, s * .38); g.lineTo(s * .1, s * .14); g.lineTo(-s * .5, s * .14); g.closePath(); g.fill(); g.restore();
}
function planeGlyph(g, x, y, s, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || -.5); g.fillStyle = col; g.beginPath();
    g.ellipse(0, 0, s * .5, s * .07, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-s * .05, 0); g.lineTo(s * .12, -s * .42); g.lineTo(s * .2, -s * .42); g.lineTo(s * .12, 0); g.lineTo(s * .2, s * .42); g.lineTo(s * .12, s * .42); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * .42, 0); g.lineTo(-s * .36, -s * .18); g.lineTo(-s * .3, -s * .18); g.lineTo(-s * .32, 0); g.lineTo(-s * .3, s * .18); g.lineTo(-s * .36, s * .18); g.closePath(); g.fill();
    g.restore();
}

/* ---------------- the departures board (live) ---------------- */
export const FLIGHTS = [
    { t: '13:55', f: 'TK 371', to: 'Istanbul', ck: 'C 01-06', st: 'Boarding', col: '#3ddc84' },
    { t: '14:10', f: 'HY 601', to: 'Tashkent', ck: 'B 07-12', st: 'Gate open', col: '#3ddc84' },
    { t: '14:35', f: 'LA 214', to: 'London Heathrow', ck: 'A 01-08', st: 'Check-in open', col: '#ffd21f', mine: 1 },
    { t: '14:50', f: 'EK 2283', to: 'Dubai', ck: 'C 07-12', st: 'Check-in open', col: '#ffd21f' },
    { t: '15:05', f: 'LH 1435', to: 'Frankfurt', ck: 'B 01-06', st: 'Delayed 15:40', col: '#ff6b5e' },
    { t: '15:20', f: 'LA 330', to: 'New York JFK', ck: 'A 09-16', st: 'Check-in open', col: '#ffd21f' },
    { t: '15:45', f: 'QR 8710', to: 'Doha', ck: 'D 01-06', st: 'On time', col: '#ffffff' },
    { t: '16:05', f: 'AF 1145', to: 'Paris CDG', ck: 'D 07-12', st: 'On time', col: '#ffffff' },
    { t: '16:30', f: 'LA 118', to: 'Tokyo Haneda', ck: 'A 01-08', st: 'On time', col: '#ffffff' },
    { t: '16:55', f: 'SU 1871', to: 'Moscow SVO', ck: 'B 13-18', st: 'On time', col: '#ffffff' },
    { t: '17:20', f: 'KE 942', to: 'Seoul Incheon', ck: 'C 13-18', st: 'On time', col: '#ffffff' },
    { t: '17:45', f: 'LA 502', to: 'Singapore', ck: 'A 09-16', st: 'On time', col: '#ffffff' }
];
export function drawBoard(g, W, H, now) {
    g.fillStyle = '#0a1426'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#12305e'; g.fillRect(0, 0, W, 120);
    planeGlyph(g, 70, 60, 80, '#ffd21f', -.45);
    g.fillStyle = '#fff'; g.font = '800 62px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Departures', 130, 62);
    g.fillStyle = '#9fb3d9'; g.font = '600 34px Arial'; g.fillText('Uchish  ·  Вылет', 470, 64);
    g.fillStyle = '#ffd21f'; g.font = '800 64px Arial'; g.textAlign = 'right'; g.fillText(now || '13:42', W - 30, 62);
    const cols = [30, 200, 430, 980, 1250], hd = ['Time', 'Flight', 'Destination', 'Check-in', 'Remarks'];
    g.font = '700 30px Arial'; g.fillStyle = '#9fb3d9'; g.textAlign = 'left'; hd.forEach((h, i) => g.fillText(h, cols[i], 152));
    const rh = (H - 180) / FLIGHTS.length;
    FLIGHTS.forEach((f, i) => {
        const y = 180 + rh * i + rh / 2;
        if (i % 2) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, y - rh / 2, W, rh); }
        g.font = '700 44px "Courier New", monospace'; g.fillStyle = '#ffe9a8'; g.fillText(f.t, cols[0], y);
        g.fillText(f.f, cols[1], y); g.fillStyle = '#ffffff'; g.fillText(f.to, cols[2], y);
        g.fillStyle = '#ffe9a8'; g.fillText(f.ck, cols[3], y); g.fillStyle = f.col; g.fillText(f.st, cols[4], y);
    });
}

/* ---------------- materials ---------------- */
function mats(q) {
    const M = {};
    M.floor = new MeshStandardMaterial({ map: tex(512, 512, terrazzo, [35, 37.5]), roughness: .28, metalness: 0, envMapIntensity: .9 });
    M.road = new MeshStandardMaterial({ map: tex(512, 512, asphalt, [12, 6]), roughness: .95 });
    M.pave = new MeshStandardMaterial({ map: tex(512, 256, paving, [40, 6]), roughness: .9 });
    M.carpet = new MeshStandardMaterial({ map: tex(256, 256, carpet, [8, 4]), roughness: 1 });
    M.steel = new MeshStandardMaterial({ color: 0xdfe3e8, roughness: .35, metalness: .75 });
    M.steelDark = new MeshStandardMaterial({ color: 0x5c6670, roughness: .4, metalness: .7 });
    M.chrome = new MeshStandardMaterial({ color: 0xf2f4f7, roughness: .15, metalness: 1 });
    M.white = new MeshStandardMaterial({ color: 0xf3f3f1, roughness: .55 });
    M.panel = new MeshStandardMaterial({ color: 0xe9ecef, roughness: .45, metalness: .1 });
    M.wall = new MeshStandardMaterial({ color: 0xcfd6dc, roughness: .7 });
    M.wood = new MeshStandardMaterial({ color: 0x9a6a43, roughness: .6 });
    M.desk = new MeshStandardMaterial({ color: 0xf6f7f8, roughness: .35, metalness: .05 });
    M.deskTop = new MeshStandardMaterial({ color: 0x2a3340, roughness: .3, metalness: .2 });
    M.rubber = new MeshStandardMaterial({ color: 0x1d1f22, roughness: .85 });
    M.seat = new MeshStandardMaterial({ color: 0x1f2c4d, roughness: .5, metalness: .2 });
    M.navy = new MeshStandardMaterial({ color: 0x0f2347, roughness: .45 });
    M.yellow = new MeshStandardMaterial({ color: 0xffc928, roughness: .5 });
    M.belt = new MeshStandardMaterial({ color: 0x1b3d8f, roughness: .6 });
    M.plant = new MeshStandardMaterial({ color: 0x2f6b34, roughness: .8 });
    M.pot = new MeshStandardMaterial({ color: 0x3b3f45, roughness: .6 });
    M.screen = new MeshBasicMaterial({ color: 0x111111 });
    /* plain see-through glass: real transmission draws the whole scene a second time every frame, too heavy for phones */
    M.glass = new MeshPhysicalMaterial({ color: 0xdbeaf2, roughness: .05, metalness: .1, transparent: true, opacity: .2, envMapIntensity: 1.4, depthWrite: false });
    M.roofGlass = new MeshStandardMaterial({ color: 0xbcd6e6, roughness: .1, metalness: .2, transparent: true, opacity: .28, depthWrite: false, side: DoubleSide, envMapIntensity: 1.4 });
    M.roofSolid = new MeshStandardMaterial({ color: 0xe8e3da, roughness: .8, side: DoubleSide });
    M.red = new MeshStandardMaterial({ color: 0xd8312b, roughness: .45 });
    M.orange = new MeshStandardMaterial({ color: 0xf07c22, roughness: .5 });
    M.blue = new MeshStandardMaterial({ color: 0x1f78c8, roughness: .5 });
    M.lamp = new MeshBasicMaterial({ color: 0xfffaf0 });
    return M;
}

/* ---------------- build helpers ---------------- */
class Builder {
    constructor() { this.parts = new Map(); this.inst = []; }
    add(geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) {
        const o = new Object3D(); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(sx || 1, sy || 1, sz || 1); o.updateMatrix();
        const g = geo.clone().applyMatrix4(o.matrix);
        if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g);
        return g;
    }
    box(mat, x, y, z, w, h, d, ry) { return this.add(new BoxGeometry(w, h, d), mat, x, y + h / 2, z, 0, ry || 0, 0); }
    cyl(mat, x, y, z, r, h, seg, ry, rx) { return this.add(new CylinderGeometry(r, r, h, seg || 16), mat, x, y + h / 2, z, rx || 0, ry || 0, 0); }
    build(group) {
        for (const [mat, list] of this.parts) {
            /* merging needs the same attributes everywhere: keep position, normal, uv */
            const clean = list.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; });
            const m = new Mesh(mergeGeometries(clean, false), mat); m.receiveShadow = true; m.castShadow = mat.userData.cast !== false && !mat.transparent; m.matrixAutoUpdate = false; group.add(m);
        }
        this.parts.clear();
    }
}

/* ---------------- the airport ---------------- */
export function buildAirport(q) {
    const M = mats(q), G = new Group(), solids = [], bld = new Builder(), live = { screens: [] };
    const solid = (x0, z0, x1, z1, tag) => { const o = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), tag }; solids.push(o); return o; };
    const { x0, x1, z0, z1, spring, crown } = HALL;

    /* ===== outside: road, kerb, pavement, canopy ===== */
    const road = new Mesh(new PlaneGeometry(260, 22), M.road); road.rotation.x = -Math.PI / 2; road.position.set(0, -.15, -27); road.receiveShadow = true; G.add(road);
    const pave = new Mesh(new PlaneGeometry(200, 10), M.pave); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.001, -11); pave.receiveShadow = true; G.add(pave);
    bld.box(M.white, 0, -.15, -16.1, 200, .15, .25);            // kerb stone
    /* lane markings */
    const lane = new MeshBasicMaterial({ color: 0xe8e8e8 });
    for (let x = -120; x < 120; x += 6) { bld.box(lane, x, -.149, -27, 3, .01, .14); }
    bld.box(new MeshBasicMaterial({ color: 0xf2c200 }), 0, -.149, -16.6, 200, .01, .12);
    /* drop-off canopy: steel columns and a long roof */
    for (let x = -36; x <= 36; x += 12) { bld.cyl(M.steel, x, 0, -14.5, .18, 7.2, 12); solid(x - .22, -14.72, x + .22, -14.28, 'column'); }
    bld.box(M.roofSolid, 0, 7.2, -10.5, 96, .45, 10);
    bld.box(M.steelDark, 0, 7.05, -15.4, 96, .2, .3);
    /* "Departures" fascia */
    const fas = new Mesh(new PlaneGeometry(26, 1.6), new MeshBasicMaterial({ map: label([], { w: 2048, h: 128, bg: '#0f2347', draw: (g, W, H) => { g.fillStyle = '#0f2347'; g.fillRect(0, 0, W, H); planeGlyph(g, 90, 64, 90, '#ffd21f', -.45); g.fillStyle = '#fff'; g.font = '800 78px Arial'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('Departures', 170, 66); g.fillStyle = '#ffd21f'; g.font = '700 54px Arial'; g.fillText('Terminal 1  ·  Luna Air  ·  All airlines', 640, 68); } }) }));
    fas.position.set(0, 6.6, -15.58); fas.rotation.y = Math.PI; G.add(fas);
    const fas2 = fas.clone(); fas2.rotation.y = 0; fas2.position.z = -15.22; G.add(fas2);

    /* ===== facade: glass curtain wall with mullions and three pairs of sliding doors ===== */
    const fz = z0;
    const fg = new Mesh(new PlaneGeometry(x1 - x0, spring + 2), M.glass); fg.position.set(0, (spring + 2) / 2, fz); G.add(fg);
    for (let x = x0; x <= x1; x += 3) bld.box(M.steel, x, 0, fz, .12, spring + 2, .22);
    for (let y = 3.2; y < spring + 2; y += 3) bld.box(M.steel, 0, y, fz, x1 - x0, .1, .2);
    /* doors: gaps in the wall the player can walk through (the glass is there, but no solid) */
    const doors = [-18, 0, 18];
    doors.forEach(dx => { bld.box(M.steelDark, dx, 2.6, fz, 4.4, .45, .4); bld.box(M.steelDark, dx - 2.2, 0, fz, .2, 3, .4); bld.box(M.steelDark, dx + 2.2, 0, fz, .2, 3, .4); });
    /* the façade is solid apart from the door openings */
    let px = x0; doors.forEach(dx => { solid(px, fz - .3, dx - 2.1, fz + .3, 'wall'); px = dx + 2.1; }); solid(px, fz - .3, x1, fz + .3, 'wall');
    /* sliding door leaves (move when someone comes near) */
    const leafG = new BoxGeometry(2, 2.55, .06), leafM = new MeshStandardMaterial({ color: 0xcfe3ee, roughness: .05, metalness: .3, transparent: true, opacity: .35 });
    live.doors = doors.map(dx => { const a = new Mesh(leafG, leafM), b = new Mesh(leafG, leafM); a.position.set(dx - 1, 1.3, fz); b.position.set(dx + 1, 1.3, fz); G.add(a, b); return { x: dx, a, b, open: 0 }; });
    /* big sign over the doors */
    const nm = new Mesh(new PlaneGeometry(30, 2.2), new MeshBasicMaterial({ map: label([], { w: 2048, h: 150, bg: 'rgba(0,0,0,0)', draw: (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = '800 96px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LunaRise International Airport', W / 2, H / 2 + 4); } }), transparent: true }));
    nm.position.set(0, spring + 3.6, fz - .3); nm.rotation.y = Math.PI; G.add(nm);

    /* ===== hall floor, back wall, side walls ===== */
    const fl = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (z0 + z1) / 2); fl.receiveShadow = true; G.add(fl);
    /* back wall with the way through to security (8 m wide, 4.6 m high) */
    bld.box(M.wall, (x0 - 8) / 2, 0, z1, -8 - x0, spring + 2, .4); bld.box(M.wall, (x1 + 8) / 2, 0, z1, x1 - 8, spring + 2, .4); bld.box(M.wall, 0, 4.6, z1, 16, spring + 2 - 4.6, .4);
    bld.box(M.wall, x0, 0, (z0 + z1) / 2, .4, spring + 2, z1 - z0); bld.box(M.wall, x1, 0, (z0 + z1) / 2, .4, spring + 2, z1 - z0);
    const band = new MeshStandardMaterial({ color: 0x4a4d52, roughness: .25, metalness: .1 });
    for (const bx of [-24, -8, 8, 24]) bld.box(band, bx, 0, (z0 + z1) / 2, .5, .004, z1 - z0);
    for (let bz = z0 + 6; bz < z1; bz += 18) bld.box(band, 0, 0, bz, x1 - x0, .004, .3);
    solid(x0 - 1, z0, x0 + .3, z1, 'wall'); solid(x1 - .3, z0, x1 + 1, z1, 'wall'); solid(x0, z1 - .3, -8, z1 + .3, 'wall'); solid(8, z1 - .3, x1, z1 + .3, 'wall');
    /* side glazing high up on the walls */
    for (const sx of [x0 + .25, x1 - .25]) { const w = new Mesh(new PlaneGeometry(z1 - z0, 3), M.glass); w.rotation.y = Math.PI / 2; w.position.set(sx, spring - .5, (z0 + z1) / 2); G.add(w); }

    /* ===== barrel vault: steel arches every 6 m, purlins, glass skin with solid bands ===== */
    const span = (x1 - x0) / 2, rise = crown - spring;
    const R = (span * span + rise * rise) / (2 * rise), cy = crown - R;      // circle through the springing points and the crown
    const a0 = Math.asin(span / R), segs = 28;
    const arcPt = (i) => { const a = -a0 + 2 * a0 * i / segs; return [R * Math.sin(a), cy + R * Math.cos(a)]; };
    for (let z = z0; z <= z1 + .01; z += 6) {
        for (let i = 0; i < segs; i++) {
            const [ax, ay] = arcPt(i), [bx, by] = arcPt(i + 1), len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
            bld.add(new BoxGeometry(len + .05, .55, .35), M.steel, (ax + bx) / 2, (ay + by) / 2, z, 0, 0, ang);
        }
        /* tension rod under each arch */
        bld.add(new CylinderGeometry(.04, .04, x1 - x0, 6), M.steelDark, 0, spring + .4, z, 0, 0, Math.PI / 2);
    }
    /* roof skin: glass in the middle, solid panels toward the sides, purlins along the hall */
    const roofQuads = { glass: [], solid: [] };
    for (let i = 0; i < segs; i++) {
        const [ax, ay] = arcPt(i), [bx, by] = arcPt(i + 1), mid = Math.abs((i + .5) / segs - .5);
        (mid < .3 && (i % 2 === 0 || mid < .18) ? roofQuads.glass : roofQuads.solid).push([ax, ay, bx, by]);
        bld.add(new BoxGeometry(.14, .2, z1 - z0), M.steel, ax, ay - .2, (z0 + z1) / 2);
    }
    const quadGeo = (list) => {
        const p = [], uv = [];
        for (const [ax, ay, bx, by] of list) {
            const v = [[ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z0], [bx, by, z1], [ax, ay, z1]];
            v.forEach(a => p.push(...a)); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
        }
        const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
    };
    const rg = new Mesh(quadGeo(roofQuads.glass), M.roofGlass); rg.renderOrder = 2; G.add(rg);
    const rs = new Mesh(quadGeo(roofQuads.solid), M.roofSolid); rs.receiveShadow = true; G.add(rs);
    /* gable ends above the walls: glass */
    /* pendant light discs hanging from the purlins */
    for (let z = z0 + 9; z < z1; z += 12) for (let x = -24; x <= 24; x += 16) { bld.cyl(M.lamp, x, spring + 4, z, .9, .08, 20); bld.add(new CylinderGeometry(.015, .015, 6, 4), M.steelDark, x, spring + 7.1, z); }

    /* ===== round steel columns carrying the roof edges ===== */
    for (let z = z0 + 6; z < z1; z += 12) for (const x of [-30, 30]) { bld.cyl(M.steel, x, 0, z, .45, spring, 20); bld.cyl(M.steelDark, x, 0, z, .55, .25, 20); solid(x - .55, z - .55, x + .55, z + .55, 'column'); }

    /* ===== check-in islands A (Luna Air, our flight) and B ===== */
    const islands = [{ x: -16, name: 'A', brand: 'LUNA AIR' }, { x: 16, name: 'B', brand: 'SKYLINE · STAR ALLIANCE' }];
    live.counters = [];
    islands.forEach((isl, k) => {
        const zA = 22, zB = 62, len = zB - zA, xc = isl.x;
        /* the island: a long backbone wall with a branded light box on top */
        bld.box(M.panel, xc, 0, (zA + zB) / 2, 3.2, 3.2, len);
        bld.box(M.navy, xc, 3.2, (zA + zB) / 2, 3.4, 1.6, len + .2);
        const brand = new MeshBasicMaterial({ map: label([], { w: 2048, h: 160, bg: '#0f2347', draw: (g, W, H) => { g.fillStyle = '#0f2347'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd21f'; g.font = '800 92px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${isl.name}   ·   ${isl.brand}   ·   ${isl.name} 01–16`, W / 2, H / 2 + 4); } }) });
        for (const s of [-1, 1]) { const p = new Mesh(new PlaneGeometry(len, 1.5), brand); p.position.set(xc + s * 1.72, 4, (zA + zB) / 2); p.rotation.y = s * Math.PI / 2; G.add(p); }
        /* end cap letter */
        const cap = new MeshBasicMaterial({ map: label([isl.name], { w: 256, h: 256, size: 200, bg: '#0f2347' }) });
        const cp = new Mesh(new PlaneGeometry(3.2, 3.2), cap); cp.position.set(xc, 2.8, zA - .02); cp.rotation.y = Math.PI; G.add(cp);
        solid(xc - 1.7, zA, xc + 1.7, zB, 'island');
        /* 16 desks: 8 each side, facing outward */
        for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
            const z = zA + 2.5 + i * 4.6, dx = xc + s * 3.2, no = s < 0 ? i + 1 : i + 9;
            /* desk */
            bld.box(M.desk, dx, 0, z, 1.1, 1.08, 1.9);
            bld.box(M.deskTop, dx, 1.08, z, 1.2, .04, 2.0);
            /* baggage scale + belt between the desks, running into the wall */
            bld.box(M.steelDark, xc + s * 2.25, 0, z + 1.55, 1.0, .32, 1.1);
            bld.box(M.belt, xc + s * 2.25, .32, z + 1.55, .95, .04, 1.05);
            bld.box(M.rubber, xc + s * 2.05, 0, z + 2.6, 1.4, .6, .2);
            /* scale display and the counter monitor */
            const mon = new MeshBasicMaterial({ map: label([{ t: `${isl.name} ${String(no).padStart(2, '0')}`, s: 64 }, { t: k === 0 ? 'LUNA AIR' : 'SKYLINE', s: 44, c: '#fff' }], { w: 256, h: 192, bg: '#0f2347' }) });
            const m = new Mesh(new PlaneGeometry(.62, .46), mon); m.position.set(xc + s * 1.66, 2.35, z); m.rotation.y = s * Math.PI / 2; G.add(m);
            solid(dx - .6, z - 1, dx + .6, z + 1, 'desk'); solid(xc + s * 1.7, z + 1, xc + s * 2.8, z + 2.1, 'belt');
            live.counters.push({ island: isl.name, no, x: dx, z, side: s, front: { x: dx + s * 1.25, z } });
        }
        /* zig-zag queue in front of the desks: chrome stanchions with navy belts. Three lanes; the way in is at the far end
           of the outer lane, the way out at the near end of the inner lane, facing the desks. */
        const qx0 = xc + (k === 0 ? -1 : 1) * 6.0, dir = k === 0 ? -1 : 1, QA = 30, QB = 42, st = 2;
        const rowsX = [0, 1, 2, 3].map(r => qx0 + dir * r * 1.6);
        const post = (x, z) => { bld.cyl(M.chrome, x, 0, z, .03, .95, 8); bld.cyl(M.steelDark, x, 0, z, .17, .03, 16); bld.cyl(M.chrome, x, .95, z, .045, .05, 10); };
        const beltZ = (x, za, zb) => { bld.box(M.navy, x, .86, (za + zb) / 2, .02, .05, zb - za); solid(x - .08, za, x + .08, zb, 'belt'); };
        const beltX = (xa, xb, z) => { bld.box(M.navy, (xa + xb) / 2, .86, z, Math.abs(xb - xa), .05, .02); solid(xa, z - .08, xb, z + .08, 'belt'); };
        rowsX.forEach((x, r) => {
            for (let z = QA; z <= QB + .01; z += st) post(x, z);
            /* rows 0 and 2 are open at the near end (QA), rows 1 and 3 at the far end (QB) */
            if (r % 2 === 0) beltZ(x, QA + st, QB); else beltZ(x, QA, QB - st);
        });
        beltX(rowsX[0], rowsX[3], QA); beltX(rowsX[0], rowsX[3], QB);
        /* lane centres in walking order: in at the far end of lane 3, out at the near end of lane 1 */
        const lane = i => (rowsX[i] + rowsX[i + 1]) / 2;
        live.queue = live.queue || {};
        live.queue[isl.name] = {
            path: [[rowsX[3] + dir * 1, QB - 1], [lane(2), QB - 1], [lane(2), QA + 1], [lane(1), QA + 1], [lane(1), QB - 1], [lane(0), QB - 1], [lane(0), QA + 1], [rowsX[0] - dir * .9, QA + 1]],
            lanes: [lane(0), lane(1), lane(2)], QA, QB, dir, exit: [rowsX[0] - dir * .9, QA + 1]
        };
    });

    /* ===== the departures board: a big LED wall facing the doors, and smaller screens ===== */
    const bc = document.createElement('canvas'); bc.width = 1600; bc.height = 900; const bgx = bc.getContext('2d'); drawBoard(bgx, 1600, 900);
    const btex = new CanvasTexture(bc); btex.colorSpace = SRGBColorSpace; btex.anisotropy = 8;
    const board = new Mesh(new PlaneGeometry(9.6, 5.4), new MeshBasicMaterial({ map: btex }));
    board.position.set(0, 5.4, 11.93); board.rotation.y = Math.PI; G.add(board);
    bld.box(M.steelDark, 0, 2.5, 12.1, 10.1, 5.9, .3);
    bld.cyl(M.steel, -3.5, 0, 12.15, .15, 2.6, 12); bld.cyl(M.steel, 3.5, 0, 12.15, .15, 2.6, 12);
    const back = new Mesh(new PlaneGeometry(9.6, 5.4), new MeshBasicMaterial({ map: btex })); back.position.set(0, 5.4, 12.27); G.add(back);
    solid(-5, 11.8, 5, 12.4, 'board');
    live.board = { canvas: bc, g: bgx, tex: btex, mesh: board };

    /* ===== information desk (round) ===== */
    const ix = 0, iz = 20;
    bld.add(new CylinderGeometry(2.2, 2.2, 1.05, 40, 1, true, -1.6, 3.2), M.desk, ix, .525, iz);
    bld.add(new CylinderGeometry(2.3, 2.3, .05, 40, 1, false, -1.6, 3.2), M.deskTop, ix, 1.08, iz);
    const info = new Mesh(new PlaneGeometry(2.4, .8), new MeshBasicMaterial({ map: label([{ t: 'i  Information', s: 120 }], { w: 1024, h: 340, bg: '#0f2347' }) }));
    info.position.set(ix, 3.3, iz); info.rotation.y = Math.PI; G.add(info);
    bld.cyl(M.steel, ix, 1.1, iz + .6, .05, 2.2, 8);
    solid(ix - 2.3, iz - 2.3, ix + 2.3, iz + 1.2, 'info');
    live.info = { x: ix, z: iz + .4 };

    /* ===== café and currency exchange along the right wall ===== */
    const shop = (x, z, w, title, sub, col) => {
        bld.box(M.white, x, 0, z, w, 3.4, 5); bld.box(col, x, 3.4, z, w + .2, .9, 5.2);
        const s = new Mesh(new PlaneGeometry(w, .8), new MeshBasicMaterial({ map: label([{ t: title, s: 100, c: '#fff' }, { t: sub, s: 44, c: '#ffe6b0', b: false }], { w: 1024, h: 256, bg: '#' + col.color.getHexString() }) }));
        s.position.set(x - w / 2 - .11, 3.85, z); s.rotation.y = -Math.PI / 2; G.add(s);
        solid(x - w / 2 - .1, z - 2.6, x + w / 2, z + 2.6, 'shop');
    };
    shop(38, 30, 7, 'Luna Café', 'Coffee · Tea · Sandwiches', M.orange);
    shop(38, 44, 7, 'Currency Exchange', 'USD · EUR · GBP · UZS', M.blue);
    shop(38, 58, 7, 'SIM & Travel', 'eSIM · Chargers · Adapters', M.red);
    /* counters in front of the shops */
    for (const z of [30, 44, 58]) { bld.box(M.desk, 33.6, 0, z, .8, 1.05, 3.6); bld.box(M.deskTop, 33.6, 1.05, z, .9, .04, 3.7); solid(33.1, z - 1.9, 34.1, z + 1.9, 'counter'); }

    /* ===== seating rows near the left wall and by the board ===== */
    const seatG = mergeGeometries([new BoxGeometry(.55, .08, .5).translate(0, .45, 0), new BoxGeometry(.55, .55, .07).rotateX(-.12).translate(0, .75, .24), new BoxGeometry(.06, .25, .45).translate(.29, .58, 0)].map(g => g.toNonIndexed()));
    const seatPos = [];
    for (let z = 26; z <= 70; z += 6) for (const xo of [-38, -36]) { const face = xo === -38 ? 0 : Math.PI; for (let i = 0; i < 6; i++) seatPos.push([xo, z + i * .58 - 1.5, face]); }
    const seats = new InstancedMesh(seatG, M.seat, seatPos.length), o3 = new Object3D();
    seatPos.forEach(([x, z, r], i) => { o3.position.set(x, 0, z); o3.rotation.set(0, r + Math.PI / 2, 0); o3.updateMatrix(); seats.setMatrixAt(i, o3.matrix); });
    seats.castShadow = seats.receiveShadow = true; G.add(seats);
    for (let z = 26; z <= 70; z += 6) { bld.box(M.steelDark, -37, 0, z, 2.6, .4, 3.6); solid(-38.4, z - 1.9, -35.6, z + 1.9, 'seats'); }
    live.seats = seatPos;

    /* ===== plants, bins, trolleys ===== */
    const plant = (x, z) => { bld.cyl(M.pot, x, 0, z, .45, .7, 16); bld.add(new SphereGeometry(.75, 12, 10), M.plant, x, 1.4, z, 0, 0, 0, 1, 1.25, 1); bld.add(new SphereGeometry(.55, 10, 8), M.plant, x + .3, 1.9, z - .2); solid(x - .5, z - .5, x + .5, z + .5, 'plant'); };
    [[-26, 4], [26, 4], [-26, 16], [26, 16], [-30, 76], [30, 76], [8, 76], [-8, 76]].forEach(([x, z]) => plant(x, z));
    const trolley = (x, z, r) => {
        const g = [new BoxGeometry(.6, .04, .9).translate(0, .3, 0), new BoxGeometry(.6, .5, .04).translate(0, .55, -.45), new BoxGeometry(.04, .7, .04).translate(-.28, .65, .45), new BoxGeometry(.04, .7, .04).translate(.28, .65, .45), new BoxGeometry(.6, .04, .04).translate(0, 1, .45)];
        g.forEach(x0 => bld.add(x0, M.chrome, x, 0, z, 0, r, 0));
        [[-.25, -.4], [.25, -.4], [-.25, .4], [.25, .4]].forEach(([a, b]) => bld.add(new CylinderGeometry(.07, .07, .05, 10).rotateZ(Math.PI / 2), M.rubber, x + a * Math.cos(r) + b * Math.sin(r), .07, z - a * Math.sin(r) + b * Math.cos(r)));
    };
    for (let i = 0; i < 6; i++) trolley(-22 + i * .5, 2, 0);
    for (let i = 0; i < 5; i++) trolley(21 + i * .5, 2, 0);
    solid(-22.5, 1.4, -19, 2.6, 'trolleys'); solid(20.5, 1.4, 23.5, 2.6, 'trolleys');

    /* ===== colourful sculptures (like the real terminal) ===== */
    [[-6, 6, M.red], [-5, 7, M.orange], [6, 6, M.blue], [5.2, 7.2, M.yellow]].forEach(([x, z, m], i) => { bld.cyl(m, x, 0, z, .14, 6 + i, 10); bld.add(new SphereGeometry(.32, 12, 10), m, x, 6.2 + i, z); solid(x - .3, z - .3, x + .3, z + .3, 'art'); });

    /* ===== overhead hanging signs (yellow on dark) ===== */
    const hang = (x, z, w, lines, ry) => {
        const t = label(lines, { w: 1024, h: 180, bg: '#13233f', draw: (g, W, H) => {
            g.fillStyle = '#13233f'; g.fillRect(0, 0, W, H); let cx = 30;
            lines.forEach(l => { if (l.arrow != null) { arrowGlyph(g, cx + 60, H / 2, 110, l.arrow, '#ffd21f'); cx += 140; } else if (l.plane) { planeGlyph(g, cx + 60, H / 2, 110, '#ffd21f', -.45); cx += 140; } else { g.fillStyle = l.c || '#ffd21f'; g.font = `800 ${l.s || 84}px Arial`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(l.t, cx, H / 2 + 4); cx += g.measureText(l.t).width + 50; } });
        } });
        const m = new MeshBasicMaterial({ map: t });
        for (const s of [0, Math.PI]) { const p = new Mesh(new PlaneGeometry(w, w * 180 / 1024), m); p.position.set(x, 5.6, z + (s ? -.06 : .06)); p.rotation.y = (ry || 0) + s; G.add(p); }
        bld.box(M.steelDark, x, 5.6 - w * 90 / 1024 - .02, z, w + .1, w * 180 / 1024 + .04, .1, ry || 0);
        bld.add(new CylinderGeometry(.02, .02, 4, 4), M.steelDark, x - w * .4, 8.2, z); bld.add(new CylinderGeometry(.02, .02, 4, 4), M.steelDark, x + w * .4, 8.2, z);
    };
    hang(-16, 8, 7, [{ arrow: Math.PI / 2 }, { t: 'Check-in A' }, { t: '01–16', c: '#fff' }]);
    hang(16, 8, 7, [{ arrow: Math.PI / 2 }, { t: 'Check-in B' }, { t: '01–16', c: '#fff' }]);
    hang(0, 72, 9, [{ arrow: -Math.PI / 2 }, { t: 'Gates' }, { t: '· Passport control · Security', c: '#fff', s: 60 }]);
    hang(30, 24, 6, [{ arrow: Math.PI / 2 }, { t: 'Café · Exchange', s: 76 }], -Math.PI / 2);

    /* ===== far end: the way through to the e-gates, security and passport control ===== */
    const sec = new Mesh(new PlaneGeometry(14, 1.9), new MeshBasicMaterial({ map: label([{ t: '↑  Security  ·  Passport Control  ·  Gates' }, { t: 'Boarding pass and passport ready, please', c: '#fff', s: 58, b: false }], { w: 2048, h: 280, bg: '#0f2347', size: 96 }) }));
    sec.position.set(0, 5.75, z1 - .25); sec.rotation.y = Math.PI; G.add(sec);
    buildAirside({ G, bld, M, solid, live, label });

    bld.build(G);
    return { group: G, solids, live, M };
}

/* a black cab for the kerb: an extruded side profile with bevels, glass band, wheels in arches, roof sign */
export function buildTaxi(color) {
    const g = new Group();
    const paint = new MeshPhysicalMaterial({ color: color || 0x0d0f12, roughness: .22, metalness: .5, clearcoat: 1, clearcoatRoughness: .08 });
    const glass = new MeshStandardMaterial({ color: 0x18222c, roughness: .05, metalness: .9 }), tyre = new MeshStandardMaterial({ color: 0x141414, roughness: .9 }), rim = new MeshStandardMaterial({ color: 0xc8cdd3, roughness: .25, metalness: 1 });
    const chrome = new MeshStandardMaterial({ color: 0xeeeeee, roughness: .1, metalness: 1 });
    const L = 4.55, Wd = 1.78;
    const sh = new Shape();
    /* side profile, x along the car (front at +x), y up */
    sh.moveTo(-L / 2, .32); sh.lineTo(-L / 2, .95); sh.quadraticCurveTo(-L / 2 + .05, 1.1, -L / 2 + .35, 1.16);
    sh.lineTo(-L / 2 + .55, 1.72); sh.quadraticCurveTo(-L / 2 + .7, 1.8, -L / 2 + .95, 1.8);
    sh.lineTo(L / 2 - 1.55, 1.8); sh.quadraticCurveTo(L / 2 - 1.3, 1.79, L / 2 - 1.2, 1.7);
    sh.lineTo(L / 2 - .85, 1.12); sh.quadraticCurveTo(L / 2 - .1, 1.06, L / 2, .9); sh.lineTo(L / 2, .32);
    /* wheel arches */
    const arch = (cx) => { sh.lineTo(cx + .46, .32); sh.absarc(cx, .32, .46, 0, Math.PI, false); };
    sh.lineTo(L / 2 - .2, .32); arch(L / 2 - 1.0); arch(-L / 2 + 1.05); sh.lineTo(-L / 2, .32);
    const body = new Mesh(new ExtrudeGeometry(sh, { depth: Wd - .16, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 4, curveSegments: 18 }), paint);
    body.position.z = -(Wd - .16) / 2; g.add(body);
    /* glass band: a slightly wider, shorter extrusion through the cabin */
    const w = new Shape(); w.moveTo(-L / 2 + .5, 1.2); w.lineTo(-L / 2 + .64, 1.66); w.lineTo(L / 2 - 1.62, 1.66); w.quadraticCurveTo(L / 2 - 1.4, 1.65, L / 2 - 1.3, 1.58); w.lineTo(L / 2 - .98, 1.17); w.closePath();
    const gl = new Mesh(new ExtrudeGeometry(w, { depth: Wd + .005, bevelEnabled: false }), glass); gl.position.z = -(Wd + .005) / 2; g.add(gl);
    /* pillars between the windows */
    for (const px of [-.55, .35]) { const p = new Mesh(new BoxGeometry(.09, .5, Wd + .02), paint); p.position.set(px, 1.42, 0); g.add(p); }
    /* lights, grille, bumpers */
    for (const z of [-.62, .62]) {
        const hl = new Mesh(new CylinderGeometry(.13, .13, .06, 20).rotateZ(Math.PI / 2), new MeshBasicMaterial({ color: 0xfff6dc })); hl.position.set(L / 2 + .1, .86, z); g.add(hl);
        const tl = new Mesh(new BoxGeometry(.05, .2, .22), new MeshBasicMaterial({ color: 0xa3120c })); tl.position.set(-L / 2 - .04, .9, z); g.add(tl);
    }
    const gr = new Mesh(new BoxGeometry(.05, .26, .7), new MeshStandardMaterial({ color: 0x222428, roughness: .4, metalness: .8 })); gr.position.set(L / 2 + .1, .62, 0); g.add(gr);
    for (const x of [L / 2 + .04, -L / 2 - .04]) { const bp = new Mesh(new BoxGeometry(.12, .14, Wd + .04), chrome); bp.position.set(x, .4, 0); g.add(bp); }
    const sign = new Mesh(new BoxGeometry(.22, .17, .62), new MeshBasicMaterial({ map: label([{ t: 'TAXI', s: 150, c: '#1b1b1b' }], { w: 512, h: 160, bg: '#ffb300' }) })); sign.position.set(-.3, 1.97, 0); g.add(sign);
    for (const [x, z] of [[L / 2 - 1.0, .8], [L / 2 - 1.0, -.8], [-L / 2 + 1.05, .8], [-L / 2 + 1.05, -.8]]) {
        const t = new Mesh(new CylinderGeometry(.36, .36, .24, 24).rotateX(Math.PI / 2), tyre); t.position.set(x, .36, z); g.add(t);
        const r = new Mesh(new CylinderGeometry(.22, .22, .25, 16).rotateX(Math.PI / 2), rim); r.position.set(x, .36, z); g.add(r);
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
}

/* a roller suitcase */
export function buildSuitcase(color) {
    const g = new Group(), m = new MeshStandardMaterial({ color: color || 0x2b4c7e, roughness: .45, metalness: .1 }), dark = new MeshStandardMaterial({ color: 0x222222, roughness: .6, metalness: .4 });
    const b = new Mesh(new BoxGeometry(.42, .62, .26), m); b.position.y = .38; g.add(b);
    for (let i = -1; i <= 1; i += 2) { const r = new Mesh(new BoxGeometry(.02, .6, .27), dark); r.position.set(i * .1, .38, 0); g.add(r); }
    const h1 = new Mesh(new CylinderGeometry(.012, .012, .5, 6), dark); h1.position.set(-.08, .92, -.1); g.add(h1);
    const h2 = h1.clone(); h2.position.x = .08; g.add(h2);
    const hb = new Mesh(new BoxGeometry(.2, .03, .03), dark); hb.position.set(0, 1.17, -.1); g.add(hb);
    for (const x of [-.16, .16]) { const w = new Mesh(new CylinderGeometry(.035, .035, .03, 10).rotateZ(Math.PI / 2), dark); w.position.set(x, .04, -.1); g.add(w); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
}
