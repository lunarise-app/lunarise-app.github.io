/* LunaRise International Airport, part 2: past the check-in hall. Automatic boarding-pass gates (e-gates),
   three security lanes (divest tables with trays, X-ray machines, walk-through metal detectors, glass barriers),
   passport control booths, and the airside hall: Duty Free, a café, and a glass wall with a Luna Air A320
   at a jet bridge outside. Real-world scale in metres, the same build helpers as the hall. */
import { Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, CapsuleGeometry, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, Shape, ExtrudeGeometry, Group, DoubleSide } from 'three';

export const AIR = { x0: -26, x1: 26, z0: 84.2, z1: 132, ceil: 4.6, gateZ: 90, gates: [-1.95, -.65, .65, 1.95], lanes: [-12, 0, 12], archZ: 100.8, booths: [-9, -3, 3, 9], boothZ0: 113.4, boothZ1: 115.8 };

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }

export function buildAirside({ G, bld, M, solid, live, label }) {
    const { x0, x1, z0, z1, ceil } = AIR, A = live.air = { flaps: [], archBlock: {}, archLight: {}, boothGates: [], trays: [] };
    const zc = (z0 + z1) / 2;
    const sign = (lines, w, h, o) => new MeshBasicMaterial({ map: label(lines, Object.assign({ w: 1024, h: Math.round(1024 * h / w) }, o || {})) });
    const panel = (mat, w, h, x, y, z, ry) => { const p = new Mesh(new PlaneGeometry(w, h), mat); p.position.set(x, y, z); p.rotation.y = ry || 0; G.add(p); return p; };

    /* ---- shell: floor, walls, ceiling with light panels ---- */
    const fm = M.floor.clone(); fm.map = M.floor.map.clone(); fm.map.repeat.set((x1 - x0) / 2.4, (z1 - z0) / 2.4); fm.map.needsUpdate = true;
    const fl = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0), fm); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .002, zc); fl.receiveShadow = true; G.add(fl);
    for (const sx of [x0, x1]) bld.box(M.wall, sx, 0, zc, .4, ceil + .3, z1 - z0);
    solid(x0 - 1, z0, x0 + .2, z1, 'wall'); solid(x1 - .2, z0, x1 + 1, z1, 'wall');
    const glass = M.glass.clone(); glass.side = DoubleSide;
    const ceilM = new MeshStandardMaterial({ color: 0xf1f1ef, roughness: .9 }); ceilM.userData.cast = false;
    bld.box(ceilM, 0, ceil, zc, x1 - x0, .3, z1 - z0);
    const lampM = new MeshBasicMaterial({ color: 0xfffdf6 }); lampM.userData.cast = false;
    for (let x = -22; x <= 22; x += 5.5) for (let z = z0 + 3; z < z1 - 1; z += 4) bld.box(lampM, x, ceil - .03, z, 1.2, .03, 1.2);

    /* ---- e-gates: four lanes, glass flaps that slide into the cabinets ---- */
    const gz = AIR.gateZ, cab = new MeshStandardMaterial({ color: 0xe9edf2, roughness: .35, metalness: .3 }), dark = new MeshStandardMaterial({ color: 0x1b2330, roughness: .25, metalness: .4 });
    [-2.6, -1.3, 0, 1.3, 2.6].forEach(cx => {
        bld.box(cab, cx, 0, gz, .4, 1.05, 1.8); bld.box(dark, cx, 1.05, gz - .55, .36, .04, .5); bld.box(M.navy, cx, 0, gz, .42, .08, 1.82);
        solid(cx - .2, gz - .9, cx + .2, gz + .9, 'egate');
    });
    const flapM = new MeshStandardMaterial({ color: 0xcfe6f2, roughness: .05, metalness: .2, transparent: true, opacity: .55 });
    AIR.gates.forEach(lc => {
        const a = new Mesh(new BoxGeometry(.43, .85, .03), flapM), b = a.clone(); a.position.set(lc - .215, .95, gz); b.position.set(lc + .215, .95, gz); G.add(a, b);
        const led = new Mesh(new BoxGeometry(.06, .06, .06), new MeshBasicMaterial({ color: 0xff3b30 })); led.position.set(lc - .45, 1.12, gz - .85); G.add(led);
        A.flaps.push({ x: lc, a, b, led, s: solid(lc - .45, gz - .05, lc + .45, gz + .05, 'flap'), open: 0, want: 0 });
    });
    const rail = (xa, xb, z, h) => { const w = Math.abs(xb - xa), cx = (xa + xb) / 2; const gl = new Mesh(new PlaneGeometry(w, h), glass); gl.position.set(cx, h / 2, z); G.add(gl); bld.box(M.steel, cx, h, z, w, .05, .06); solid(Math.min(xa, xb), z - .06, Math.max(xa, xb), z + .06, 'rail'); for (let x = Math.min(xa, xb); x <= Math.max(xa, xb) + .01; x += 2) bld.box(M.steel, x, 0, z, .05, h, .05); };
    rail(x0, -2.8, gz, 1.1); rail(2.8, x1, gz, 1.1);
    panel(sign([{ t: 'Scan your boarding pass', s: 90 }, { t: 'Boarding pass QR code face down on the reader', c: '#fff', s: 44, b: false }], 6, 1.1, { bg: '#0f2347' }), 6, 1.1, 0, 3.2, gz - 1.2, Math.PI);

    /* ---- security: three lanes ---- */
    const rollerT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4a5058'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = '#8b939c'; g.fillRect(0, y, w, 6); g.fillStyle = '#2b3036'; g.fillRect(0, y + 6, w, 2); } });
    rollerT.wrapS = rollerT.wrapT = RepeatWrapping; rollerT.repeat.set(1, 6);
    const rollerM = new MeshStandardMaterial({ map: rollerT, roughness: .5, metalness: .5 }), trayM = new MeshStandardMaterial({ color: 0x8d949c, roughness: .6 });
    const xrayM = new MeshStandardMaterial({ color: 0xdfe5ea, roughness: .4, metalness: .2 }), xrayBand = new MeshStandardMaterial({ color: 0x1f6fb8, roughness: .4 });
    const scr = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); const c = ['#ff9f1a', '#3a7bd5', '#3ddc84', '#b0b6bd']; for (let i = 0; i < 24; i++) { g.fillStyle = c[i % 4]; g.globalAlpha = .7; g.fillRect(30 + Math.random() * 180, 20 + Math.random() * 110, 10 + Math.random() * 40, 6 + Math.random() * 26); } });
    const scrM = new MeshBasicMaterial({ map: scr });
    const az = AIR.archZ;
    AIR.lanes.forEach((L, li) => {
        const tx = L - 1.1;
        /* divest table, X-ray tunnel, collection rollers */
        bld.box(M.steelDark, tx, 0, 96.2, .85, .74, 6.4); bld.box(rollerM, tx, .74, 96.2, .8, .04, 6.3);
        bld.box(xrayM, tx, 0, 100.8, 1.1, 1.75, 2.8); bld.box(xrayBand, tx, 1.2, 100.8, 1.12, .12, 2.82);
        for (const ez of [99.39, 102.21]) { const m = new Mesh(new PlaneGeometry(.78, .62), new MeshBasicMaterial({ color: 0x050608 })); m.position.set(tx, 1.08, ez); m.rotation.y = ez < 100 ? Math.PI : 0; G.add(m); for (let k = 0; k < 6; k++) bld.box(M.rubber, tx - .325 + k * .13, .78, ez + (ez < 100 ? -.012 : .012), .11, .58, .006); }
        bld.box(M.steelDark, tx, 0, 105.1, .85, .74, 5.8); bld.box(rollerM, tx, .74, 105.1, .8, .04, 5.7);
        solid(tx - .55, 93, tx + .55, 108, 'xray');
        /* stack of trays at the start, a few on the table */
        for (let k = 0; k < 6; k++) bld.box(trayM, tx, .78 + k * .1, 93.5, .6, .09, .42);
        bld.box(trayM, tx, .78, 104.5, .6, .09, .42); bld.box(trayM, tx, .78, 106.3, .6, .09, .42);
        /* operator desk with the X-ray screen */
        bld.box(M.desk, L - 2.35, 0, 101.4, .9, .75, 1.1); const sm = new Mesh(new PlaneGeometry(.55, .34), scrM); sm.position.set(L - 2.35, 1.02, 100.95); sm.rotation.set(-.25, Math.PI, 0); G.add(sm); bld.box(dark, L - 2.35, .75, 100.98, .6, .38, .04);
        solid(L - 2.8, 100.85, L - 1.9, 101.95, 'desk');
        /* walk-through metal detector */
        const archM = new MeshStandardMaterial({ color: 0xe3e6ea, roughness: .35, metalness: .2 });
        for (const px of [L + .2, L + 1.2]) { bld.box(archM, px, 0, az, .18, 2.15, .55); bld.box(M.navy, px, 1.6, az, .19, .5, .56); solid(px - .09, az - .28, px + .09, az + .28, 'arch'); }
        bld.box(archM, L + .7, 2.15, az, 1.18, .2, .55);
        const lm = new MeshBasicMaterial({ color: 0xb8c0c8 }); const lt = new Mesh(new BoxGeometry(.3, .08, .3), lm); lt.position.set(L + .7, 2.4, az); G.add(lt); A.archLight[L] = lm;
        A.archBlock[L] = solid(L + .29, az - .08, L + 1.11, az + .08, 'archblock');
        /* lane number */
        panel(sign([{ t: String(li + 1), s: 200 }], 1, 1, { w: 256, h: 256, bg: '#0f2347' }), .55, .55, L + .7, 3.1, az - .3, Math.PI);
    });
    /* glass barriers across the hall so the only way on is through a detector */
    const segs = []; let from = x0;
    AIR.lanes.forEach(L => { segs.push([from, L - 1.65]); segs.push([L - .55, L + .11]); from = L + 1.29; }); segs.push([from, x1]);
    segs.forEach(([a, b]) => { if (b - a > .05) rail(a, b, az, 1.25); });
    panel(sign([{ t: 'Liquids max 100 ml · in one 1-litre clear bag', s: 64 }, { t: 'Laptops & tablets out · Jackets, belts and phones in a tray', c: '#fff', s: 50, b: false }], 14, 1.4, { bg: '#13233f' }), 14, 1.4, 0, 3.55, 92.2, Math.PI);
    panel(sign([{ t: 'Security', s: 140 }], 6, 1.2, { bg: '#0f2347' }), 5, 1, 0, 3.55, gz + .6, Math.PI);

    /* ---- passport control ---- */
    const bz0 = AIR.boothZ0, bz1 = AIR.boothZ1, bzm = (bz0 + bz1) / 2;
    bld.box(new MeshBasicMaterial({ color: 0xf2c200 }), 0, .003, 111.2, 30, .004, .12);
    AIR.booths.forEach((bx, i) => {
        /* an open-backed booth: counter in front, glass above it and at the sides, the officer stands inside */
        bld.box(M.panel, bx, 0, bz0 + .15, 1.8, 1.1, .3); bld.box(M.deskTop, bx, 1.1, bz0 + .1, 1.86, .05, .45);
        for (const sx of [bx - .88, bx + .88]) { bld.box(M.panel, sx, 0, bzm, .06, 1.1, 2.4); const sg = new Mesh(new PlaneGeometry(2.4, 1.05), glass); sg.position.set(sx, 1.68, bzm); sg.rotation.y = Math.PI / 2; G.add(sg); }
        const fg = new Mesh(new PlaneGeometry(1.76, .95), glass); fg.position.set(bx, 1.63, bz0 + .02); G.add(fg);
        bld.box(M.navy, bx, 2.22, bzm, 1.95, .16, 2.55);
        panel(sign([{ t: String(i + 1), s: 190 }], 1, 1, { w: 256, h: 256, bg: '#0f2347' }), .45, .45, bx, 2.62, bz0 - .1, Math.PI);
        if (i === 0 || i === 3) panel(sign([{ t: 'Closed', s: 110, c: '#ff8a80' }], 2, .7, { w: 512, h: 180, bg: '#1b1b1b' }), .8, .28, bx, 1.4, bz0 - .02, Math.PI);
        solid(bx - .9, bz0, bx + .9, bz0 + .3, 'booth'); solid(bx - .92, bz0, bx - .84, bz1, 'booth'); solid(bx + .84, bz0, bx + .92, bz1, 'booth');
        /* a small glass gate beside each booth, opened by the officer */
        const gm = new Mesh(new BoxGeometry(.98, .95, .04), glass); gm.position.set(bx + 1.4, .5, bzm); G.add(gm); bld.box(M.steel, bx + 1.4, .95, bzm, 1, .04, .06);
        A.boothGates.push({ x: bx, m: gm, s: solid(bx + .9, bzm - .08, bx + 1.9, bzm + .08, 'bgate'), open: 0, want: 0 });
    });
    let pf = x0; AIR.booths.forEach(bx => { if (bx - .9 - pf > .05) rail(pf, bx - .9, bzm, 1.25); pf = bx + 1.9; }); rail(pf, x1, bzm, 1.25);
    panel(sign([{ t: 'Passport Control', s: 120 }, { t: 'Please wait behind the yellow line', c: '#fff', s: 54, b: false }], 9, 1.6, { bg: '#0f2347' }), 9, 1.6, 0, 3.5, 109.5, Math.PI);

    /* ---- airside hall: Duty Free, café, gate signs, the window onto the apron ---- */
    const shop = (sx, w, title, sub, col, glow) => {
        const fx = sx < 0 ? sx + w : sx - w, cx = (sx + fx) / 2;
        bld.box(new MeshStandardMaterial({ color: glow, roughness: .8 }), cx, 0, 126, w, ceil, 10);
        const ry = sx < 0 ? Math.PI / 2 : -Math.PI / 2, off = sx < 0 ? 1 : -1;
        const inside = canvasTex(1024, 320, (g, W, H) => { g.fillStyle = '#f7efe2'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9c7a8'; g.fillRect(0, H - 40, W, 40);
            for (let r = 0; r < 3; r++) { g.fillStyle = '#8a6a48'; g.fillRect(30, 70 + r * 80, W - 60, 8); for (let k = 0; k < 40; k++) { g.fillStyle = ['#b0482f', '#2f6fb0', '#d9a520', '#5a8f3a', '#7a1f4a', '#222', '#f2f2f2'][(k * 7 + r * 3) % 7]; const w = 10 + (k * 13 % 14); g.fillRect(40 + k * 24, 70 + r * 80 - 30 - (k * 5 % 18), w, 30 + (k * 5 % 18)); } }
            g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(0, 0, W, 50); });
        panel(new MeshBasicMaterial({ map: inside }), 10, 3, fx + off * .01, 1.5, 126, ry);
        const fr = new Mesh(new PlaneGeometry(10, 3), glass); fr.position.set(fx + off * .04, 1.5, 126); fr.rotation.y = ry; G.add(fr);
        panel(sign([{ t: title, s: 120, c: '#fff' }, { t: sub, s: 50, c: '#ffe6b0', b: false }], 10, 1.2, { bg: col }), 9, 1.1, fx + off * .05, 3.75, 126, ry);
        solid(Math.min(sx, fx), 121, Math.max(sx, fx), 131, 'shop');
    };
    shop(x0, 6, 'Duty Free', 'Perfume · Chocolate · Souvenirs', '#7a1f4a', 0xf3e3c8);
    shop(x1, 6, "Leo's Flat White", 'Coffee · Pastries · Sandwiches', '#6b3d1f', 0xf0dcc0);
    const hs = new Mesh(new PlaneGeometry(14, 1.3), sign([{ t: '←  Gates A1–A20        Gates B1–B30  →', s: 84 }], 14, 1.3, { bg: '#13233f' })); hs.position.set(0, 3.6, 119); hs.rotation.y = Math.PI; G.add(hs);
    /* glass wall at the end, mullions every 3 m */
    const gw = new Mesh(new PlaneGeometry(x1 - x0, ceil), glass); gw.position.set(0, ceil / 2, z1); G.add(gw);
    for (let x = x0; x <= x1; x += 3) bld.box(M.steel, x, 0, z1, .1, ceil, .15);
    solid(x0, z1 - .2, x1, z1 + 1, 'wall');
    A.end = [0, 125];

    /* ---- outside: apron, jet bridge and a Luna Air A320 ---- */
    const ap = new Mesh(new PlaneGeometry(220, 120), M.road); ap.rotation.x = -Math.PI / 2; ap.position.set(0, -.3, z1 + 60); ap.receiveShadow = true; G.add(ap);
    const plane = buildA320(label); plane.position.set(6, 0, z1 + 22); G.add(plane);
    bld.box(new MeshStandardMaterial({ color: 0xbfc5cc, roughness: .5, metalness: .4 }), -8, 2.4, z1 + 10.2, 3, 2.8, 19.4);
    bld.cyl(M.steelDark, -8, -.3, z1 + 12, .25, 2.7, 10);
    /* the parapet above hides the bridge top edge; a baggage tug for life */
    bld.box(new MeshStandardMaterial({ color: 0xf2c200, roughness: .6 }), 20, -.3, z1 + 14, 2.2, 1.2, 1.4);
}

/* a low-poly A320 in Luna Air colours, nose to −x */
export function buildA320(label) {
    const g = new Group(), white = new MeshStandardMaterial({ color: 0xf4f6f8, roughness: .35, metalness: .15 }), navy = new MeshStandardMaterial({ color: 0x0f2347, roughness: .4 }), grey = new MeshStandardMaterial({ color: 0x9aa3ad, roughness: .4, metalness: .6 }), dark = new MeshStandardMaterial({ color: 0x15191f, roughness: .3 });
    const body = new Mesh(new CapsuleGeometry(1.98, 31, 8, 24).rotateZ(Math.PI / 2), white); body.position.y = 3.3; g.add(body);
    const belly = new Mesh(new CapsuleGeometry(1.9, 30, 6, 20).rotateZ(Math.PI / 2), navy); belly.position.y = 3.05; belly.scale.set(1, .6, 1.02); g.add(belly);
    /* windows and the name along both sides */
    const side = label([], { w: 2048, h: 200, draw: (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#0f2347'; c.font = '900 92px Arial'; c.textBaseline = 'middle'; c.fillText('LUNA AIR', 420, 52); c.fillStyle = '#1b2330'; for (let x = 140; x < 1950; x += 44) if (x < 700 || x > 760) c.fillRect(x, 120, 20, 30); c.fillRect(80, 104, 40, 80); c.fillRect(1900, 104, 40, 80); } });
    for (const s of [-1, 1]) { const p = new Mesh(new PlaneGeometry(30, 1.6), new MeshBasicMaterial({ map: side, transparent: true })); p.position.set(0, 3.55, s * 1.99); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    const cockpit = new Mesh(new SphereGeometry(.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), dark); cockpit.position.set(-16.5, 4.1, 0); cockpit.scale.set(1.4, .55, 1.7); g.add(cockpit);
    /* wings and tailplane: extruded planforms */
    const wing = new Shape(); wing.moveTo(-3.5, 0); wing.lineTo(3.2, 0); wing.lineTo(6.3, 16.5); wing.lineTo(4.8, 16.6); wing.closePath();
    for (const s of [-1, 1]) {
        const w = new Mesh(new ExtrudeGeometry(wing, { depth: .32, bevelEnabled: false }), white); w.rotation.x = -Math.PI / 2 * s; w.position.set(0, 2.1, 0); if (s < 0) { w.rotation.x = Math.PI / 2; } g.add(w);
        const eng = new Mesh(new CylinderGeometry(.95, .8, 3.6, 20).rotateZ(Math.PI / 2), grey); eng.position.set(-1.3, 1.2, s * 5.7); g.add(eng);
        const inlet = new Mesh(new CylinderGeometry(.75, .75, .05, 20).rotateZ(Math.PI / 2), dark); inlet.position.set(-3.12, 1.2, s * 5.7); g.add(inlet);
        const hs = new Shape(); hs.moveTo(0, 0); hs.lineTo(2.8, 0); hs.lineTo(4.2, 6.1); hs.lineTo(3.0, 6.1); hs.closePath();
        const h = new Mesh(new ExtrudeGeometry(hs, { depth: .2, bevelEnabled: false }), white); h.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; h.position.set(13, 4.2, 0); g.add(h);
    }
    const fin = new Shape(); fin.moveTo(0, 0); fin.lineTo(4.6, 0); fin.lineTo(6.2, 6.4); fin.lineTo(4.3, 6.4); fin.closePath();
    const f = new Mesh(new ExtrudeGeometry(fin, { depth: .3, bevelEnabled: false }), navy); f.position.set(11.6, 5, -.15); g.add(f);
    const moon = new Mesh(new CylinderGeometry(1.05, 1.05, .34, 28).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: 0xffd21f })); moon.position.set(15.6, 8.1, 0); g.add(moon);
    for (const [x, z] of [[-13, 0], [1.2, 2.6], [1.2, -2.6]]) { const l = new Mesh(new CylinderGeometry(.08, .08, 1.6, 8), grey); l.position.set(x, .8, z); g.add(l); const t = new Mesh(new CylinderGeometry(.5, .5, .4, 16).rotateX(Math.PI / 2), dark); t.position.set(x, .2, z); g.add(t); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
}
