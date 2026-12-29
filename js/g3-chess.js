/* ===== LunaRise Games 2.0 — Chess Arena 3D board (window.CH3D) =====
   part04.js already drives a 3D hook: CH3D.mount(host, {tap, drop}), CH3D.update(state, animate), CH3D.destroy(), CH3D.on.
   This file implements it: a lacquered Staunton set (lathe-turned pieces, carved knight, mitre slit) on a procedural
   wood / marble board with a bevelled frame and coordinates, studio light, soft shadows, spring lift, arc moves,
   knight hops, capture tumbles, check pulse and a camera that orbits on flip. Rules, engine, clocks, online play,
   puzzles and saves stay in part04.js; the flat DOM board stays as the fallback (no WebGL, or the 3D toggle off).
   Renders on demand: the loop sleeps when nothing moves. */
(function () {
    'use strict';
    const W = window, D = document;
    W.G3G = W.G3G || {};
    if (W.G3G.chess) return;
    W.G3G.chess = { ch3d: true };
    /* kg-script.js (lazy-loaded) ships an older hand-written WebGL board that also assigns window.CH3D.
       This three.js board replaces it: window.CH3D always returns this module; a later assignment is kept
       only as a fallback for when three.js cannot load. */
    let legacy = W.CH3D && typeof W.CH3D.mount === 'function' ? W.CH3D : null, via = null;

    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    function kit() {
        if (W.G3) return Promise.resolve();
        return new Promise((res, rej) => { const s = D.createElement('script'); s.src = 'js/g3-kit.js'; s.onload = () => W.G3 ? res() : rej(new Error('kit')); s.onerror = rej; D.head.appendChild(s); });
    }
    const LSget = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

    /* ---------- procedural surfaces (canvases cached; three textures made per mount) ---------- */
    function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    const THEMES = {
        walnut: { l: [232, 200, 152], d: [132, 82, 50], g: 1, fr: [62, 38, 22], fg: 1, tx: '#f2dcaa', rough: .4, cc: .55 },
        marble: { l: [238, 236, 230], d: [102, 112, 122], g: 2, fr: [40, 46, 54], fg: 2, tx: '#e9edf0', rough: .16, cc: .9 },
        tourney: { l: [238, 238, 210], d: [112, 146, 82], g: 0, fr: [46, 58, 33], fg: 1, tx: '#eeeed2', rough: .5, cc: .35 },
        night: { l: [206, 214, 236], d: [80, 96, 152], g: 0, fr: [26, 32, 64], fg: 2, tx: '#dfe5f7', rough: .45, cc: .5 }
    };
    const canv = {};
    function shade(t, light, x, y, S, fx, fy) {
        if (t.g === 1) {
            const sx = (x - fx * S) / S, sy = (y - fy * S) / S, seed = fx * 13 + fy * 7, along = light ? sx : sy, across = light ? sy : sx;
            const warp = vn(along * 1.3 + seed, across * 2.5 + seed * 1.7), ring = Math.sin((across * 6.5 + warp * 1.6 + seed * .37) * Math.PI * 2);
            return .95 + .03 * ring + .07 * (vn(along * 2 + seed, across * 60 + seed) - .5) + .025 * (vn(along * 30 + seed, across * 220) - .5) + .03 * (warp - .5);
        }
        if (t.g === 2) {
            const k = 512 / S / 8, n1 = vn(x * k / 70, y * k / 70) * .6 + vn(x * k / 22, y * k / 22) * .3 + vn(x * k / 7, y * k / 7) * .1;
            const vein = Math.abs(Math.sin((x * k * .012 + y * k * .018 + n1 * 5.5) * Math.PI));
            return .93 + .08 * (n1 - .5) - (light ? .16 : .1) * Math.pow(1 - vein, 14);
        }
        return .985 + .03 * (vn(x / 3, y / 3) - .5);
    }
    function squaresCanvas(id, N) {
        const key = 'sq' + id + N; if (canv[key]) return canv[key];
        const t = THEMES[id], S = N / 8, cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const fx = Math.floor(x / S), fy = Math.floor(y / S), light = ((fx + fy) & 1) === 0, base = light ? t.l : t.d, k = shade(t, light, x, y, S, fx, fy);
            const i = (y * N + x) * 4; P[i] = Math.min(255, base[0] * k); P[i + 1] = Math.min(255, base[1] * k); P[i + 2] = Math.min(255, base[2] * k); P[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = Math.max(1, N / 700);
        for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * S, 0); g.lineTo(i * S, N); g.moveTo(0, i * S); g.lineTo(N, i * S); g.stroke(); }
        return (canv[key] = cv);
    }
    /* frame top: mitred grain + inlay line + coordinates for both players */
    function frameCanvas(id, N, OH, IN, FW) {
        const key = 'fr' + id + N; if (canv[key]) return canv[key];
        const t = THEMES[id], cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data, ppu = N / (2 * OH);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const wx = x / ppu - OH, wz = y / ppu - OH, side = Math.abs(wx) > Math.abs(wz), al = side ? wz : wx, ac = side ? wx : wz;
            let k;
            if (t.fg === 1) { const warp = vn(al * .6, ac * 3); k = .9 + .05 * Math.sin((ac * 9 + warp * 2.2) * Math.PI) + .09 * (vn(al * 1.5, ac * 40) - .5) + .04 * (vn(al * 20, ac * 160) - .5); }
            else { const n1 = vn(wx * 1.4, wz * 1.4) * .6 + vn(wx * 4, wz * 4) * .3 + vn(wx * 12, wz * 12) * .1; const vein = Math.abs(Math.sin((wx * .9 + wz * 1.3 + n1 * 5) * Math.PI)); k = .92 + .14 * (n1 - .5) + .28 * Math.pow(1 - vein, 18); }
            const i = (y * N + x) * 4; P[i] = Math.min(255, t.fr[0] * k * 1.05); P[i + 1] = Math.min(255, t.fr[1] * k); P[i + 2] = Math.min(255, t.fr[2] * k); P[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        const px = (u) => (u + OH) * ppu;
        // inlay line around the playing field
        g.strokeStyle = 'rgba(232,200,130,.55)'; g.lineWidth = ppu * .035; const e = IN + FW * .12; g.strokeRect(px(-e), px(-e), 2 * e * ppu, 2 * e * ppu);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = ppu * .02; g.strokeRect(px(-IN) + 1, px(-IN) + 1, 2 * IN * ppu - 2, 2 * IN * ppu - 2);
        const fs = Math.round(ppu * FW * .5); g.font = '700 ' + fs + 'px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const mid = IN + FW * .52;
        const put = (s, x, z, rot) => { g.save(); g.translate(px(x), px(z)); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(s, 0, fs * .05 + 1.5); g.fillStyle = t.tx; g.fillText(s, 0, 0); g.restore(); };
        for (let i = 0; i < 8; i++) {
            const f = 'abcdefgh'[i], r = String(i + 1);
            put(f, i - 3.5, mid, 0); put(f, i - 3.5, -mid, Math.PI);
            put(r, -mid, 3.5 - i, 0); put(r, mid, 3.5 - i, Math.PI);
        }
        return (canv[key] = cv);
    }
    function grainCanvas() {
        if (canv.grain) return canv.grain; const N = 256, cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const k = 232 + 23 * (vn(x / 6, y / 60) * .7 + vn(x / 2, y / 20) * .3), i = (y * N + x) * 4; P[i] = P[i + 1] = P[i + 2] = Math.min(255, k); P[i + 3] = 255;
        }
        g.putImageData(img, 0, 0); return (canv.grain = cv);
    }
    function radialCanvas(key, stops, N) {
        if (canv[key]) return canv[key]; N = N || 128; const cv = D.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
        const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); stops.forEach((s) => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, N, N); return (canv[key] = cv);
    }

    /* ---------- Staunton pieces ---------- */
    function buildGeos(T, seg) {
        const V2 = (p) => new T.Vector2(p[0], p[1]);
        const foot = (R) => [[0, 0], [R, 0], [R, .035], [R * .96, .06], [R * .86, .075], [R * .88, .095], [R * .8, .115]];
        const arc = (cx, cy, a, b, d0, d1, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = (d0 + (d1 - d0) * i / n) * Math.PI / 180; o.push([Math.max(0, cx + a * Math.cos(t)), cy + b * Math.sin(t)]); } return o; };
        const lathe = (pts) => new T.LatheGeometry(pts.map(V2), seg);
        const prep = (g) => { g = g.index ? g.toNonIndexed() : g; g.clearGroups(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); return g; };
        const merge = (list) => { const m = T.mergeGeometries(list.map(prep), false); m.computeBoundingSphere(); return m; };
        const sph = (r, x, y, z) => { const s = new T.SphereGeometry(r, 16, 12); s.translate(x, y, z); return s; };
        const G = {}, DARK = {};
        // 1 pawn
        G[1] = merge([lathe(foot(.27).concat([[.17, .15], [.13, .2], [.105, .28], [.095, .34], [.15, .355], [.165, .37], [.15, .385], [.09, .395]], arc(0, .5, .12, .12, -50, 90, 14)))]);
        // 4 rook with crenellations
        {
            const body = lathe(foot(.31).concat([[.25, .14], [.2, .18], [.185, .3], [.195, .45], [.215, .52], [.26, .545], [.262, .565], [.22, .58], [.225, .62], [.25, .66], [.252, .72], [.17, .72], [.17, .69], [0, .69]]));
            const parts = [body];
            for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3, m = new T.RoundedBoxGeometry(.13, .1, .085, 2, .018); m.rotateY(-a); m.translate(Math.cos(a) * .208, .765, Math.sin(a) * .208); parts.push(m); }
            G[4] = merge(parts);
        }
        // 3 bishop: mitre (an ellipsoid) + finial; the slit is a dark half-disc that breaks the surface on one side
        {
            const a = .135, b = .175, cy = .68;
            G[3] = merge([lathe(foot(.29).concat([[.2, .15], [.14, .22], [.11, .33], [.1, .45], [.17, .47], [.18, .49], [.16, .505], [.1, .515], [.085, .53]], arc(0, cy, a, b, -60, 90, 18))), sph(.042, 0, cy + b + .03, 0)]);
            const beta = .62, A = a * 1.014, B = 1.014 / Math.sqrt(Math.pow(Math.sin(beta) / b, 2) + Math.pow(Math.cos(beta) / a, 2));
            const sl = new T.CylinderGeometry(1, 1, .02, 28, 1, false, -Math.PI / 2, Math.PI); sl.scale(A, 1, B);
            const u = new T.Vector3(1, 0, 0), v = new T.Vector3(0, Math.sin(beta), Math.cos(beta)), n = v.clone().cross(u);
            sl.applyMatrix4(new T.Matrix4().makeBasis(u, n, v)); sl.rotateY(Math.PI / 4); sl.translate(0, cy + .01, 0);
            DARK[3] = merge([sl]);
        }
        // 2 knight: turned base + carved head (extruded silhouette), eyes
        {
            const base = lathe(foot(.3).concat([[.24, .14], [.22, .17], [.2, .185], [0, .185]]));
            const pts = [[-.21, .3], [-.21, .45], [-.17, .6], [-.11, .71], [-.075, .8], [-.06, .91], [-.01, .84], [.06, .8], [.14, .74], [.2, .665], [.26, .585], [.295, .52], [.285, .465], [.22, .445], [.14, .47], [.085, .46], [.06, .42], [.1, .34], [.15, .25], [.17, .17]];
            const sh = new T.Shape(); sh.moveTo(-.19, .17); sh.splineThru(pts.map(V2)); sh.lineTo(-.19, .17);
            const dep = .17, head = new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: .045, bevelSize: .035, bevelSegments: 3, curveSegments: 28 });
            head.translate(0, 0, -dep / 2);
            // mane ridge along the back of the neck
            const mane = new T.CapsuleGeometry(.04, .32, 4, 8); mane.rotateZ(-.42); mane.translate(-.15, .58, 0);
            G[2] = merge([base, head, mane]);
            DARK[2] = merge([sph(.028, .11, .67, dep / 2 + .042), sph(.028, .11, .67, -dep / 2 - .042), sph(.018, .27, .5, dep / 2 + .02), sph(.018, .27, .5, -dep / 2 - .02)]);
        }
        // 5 queen: coronet of beads + finial
        {
            const parts = [lathe(foot(.32).concat([[.22, .15], [.16, .22], [.12, .35], [.1, .55], [.11, .68], [.19, .7], [.2, .72], [.17, .74], [.13, .75], [.12, .78], [.15, .86], [.19, .95], [.2, .975], [.16, .965], [.1, .985], [.07, 1.0], [0, 1.0]])), sph(.05, 0, 1.045, 0)];
            for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; parts.push(sph(.032, Math.cos(a) * .19, .985, Math.sin(a) * .19)); }
            G[5] = merge(parts);
        }
        // 6 king: dome + cross
        {
            const parts = [lathe(foot(.33).concat([[.23, .15], [.17, .22], [.13, .36], [.11, .58], [.12, .72], [.2, .74], [.21, .76], [.18, .78], [.14, .79], [.13, .82], [.17, .92], [.2, 1.0], [.19, 1.02], [.14, 1.035], [.09, 1.06], [.05, 1.08], [0, 1.085]]))];
            const c1 = new T.RoundedBoxGeometry(.07, .22, .07, 2, .02); c1.translate(0, 1.18, 0); const c2 = new T.RoundedBoxGeometry(.18, .07, .07, 2, .02); c2.translate(0, 1.2, 0);
            parts.push(c1, c2); G[6] = merge(parts);
        }
        return { G, DARK };
    }

    /* ---------- module state ---------- */
    let st = null, T = null, host = null, cb = null, tok = 0, ready = false, pending = null;
    let geos = null, mats = null, boardMat = null, frameMat = null, themeId = '', recs = [], deads = [], cur = null, introDone = false;
    let markCv, markCtx, markTex, tgCv, tgCtx, tgTex, tgMat, chkMesh, hoverSq = -1, tgAt = 0, time = 0, idle = 0;
    let azS, offA, offP, fitD = 20, fitTz = 0, ptr = null, offs = [];
    const PHI = .5, LIFT = .32, FW = .46, IN = 4.02, OH = 4 + FW, sqX = (sq) => (sq & 7) - 3.5, sqZ = (sq) => 3.5 - (sq >> 4);
    const tgt0 = { x: 0, y: 0, z: 0 };

    function setTheme(id) {
        if (!THEMES[id]) id = 'walnut'; if (id === themeId) return; themeId = id;
        const t = THEMES[id], hi = st.tier === 'high', N = hi ? 1024 : st.tier === 'mid' ? 768 : 512;
        const mk = (c) => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = Math.min(8, st.renderer.capabilities.getMaxAnisotropy()); return x; };
        if (boardMat.map) boardMat.map.dispose(); boardMat.map = mk(squaresCanvas(id, N)); boardMat.roughness = t.rough; boardMat.clearcoat = t.cc; boardMat.needsUpdate = true;
        if (frameMat.map) frameMat.map.dispose(); const ft = mk(frameCanvas(id, hi ? 1024 : 768, OH, IN, FW)); ft.repeat.set(1 / (2 * OH), 1 / (2 * OH)); ft.offset.set(.5, .5); frameMat.map = ft; frameMat.roughness = t.fg === 2 ? .2 : .38; frameMat.needsUpdate = true;
    }

    function build() {
        T = W.THREE;
        st = G3.stage(host, { fov: 30, alpha: true, exposure: 1.02, envIntensity: .55 });
        const cv = st.canvas; cv.classList.add('ch3-cv'); cv.style.zIndex = '2'; cv.setAttribute('aria-hidden', 'true');
        const sc = st.scene, lo = st.tier === 'low';
        const L = G3.H.studio(st, { sky: 0xfff1de, ground: 0x241a14, hemi: .42, key: 0xffe2bd, keyI: 2.1, rim: 0xb9d3ff, rimI: .55, shadowSize: 6.2 });
        L.key.position.set(-3.2, 10, 5.2); if (L.key.shadow) { L.key.shadow.bias = -.0006; L.key.shadow.normalBias = .015; }
        const fill = new T.PointLight(0xffd7a8, 3, 22, 2); fill.position.set(5, 4, 6); sc.add(fill);
        G3.H.ground(st, { r: 16, y: -.4, opacity: .38 });
        // board
        boardMat = new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .5, clearcoatRoughness: .22 });
        const top = new T.Mesh(new T.PlaneGeometry(8, 8), boardMat); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; sc.add(top);
        const core = new T.Mesh(new T.BoxGeometry(8.06, .3, 8.06), new T.MeshStandardMaterial({ color: 0x1a120c, roughness: .8 })); core.position.y = -.156; sc.add(core);
        frameMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .38, clearcoat: .8, clearcoatRoughness: .14 });
        {
            const s = .05, o = OH - s, h = IN + s, shp = new T.Shape(); shp.moveTo(-o, -o); shp.lineTo(o, -o); shp.lineTo(o, o); shp.lineTo(-o, o); shp.closePath();
            const hole = new T.Path(); hole.moveTo(-h, -h); hole.lineTo(-h, h); hole.lineTo(h, h); hole.lineTo(h, -h); hole.closePath(); shp.holes.push(hole);
            const fg = new T.ExtrudeGeometry(shp, { depth: .32, bevelEnabled: true, bevelThickness: .04, bevelSize: s, bevelSegments: 4, curveSegments: 1 });
            fg.rotateX(-Math.PI / 2); const fr = new T.Mesh(fg, frameMat); fr.position.y = .035 - .36; fr.castShadow = !lo; fr.receiveShadow = true; sc.add(fr);
        }
        // overlays: marks (last / selection / hint) and targets (glow, breathing)
        const ov = (cvs, y) => { const x = new T.CanvasTexture(cvs); x.colorSpace = T.SRGBColorSpace; const m = new T.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }); const p = new T.Mesh(new T.PlaneGeometry(8, 8), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.renderOrder = 2; sc.add(p); return [x, m]; };
        markCv = D.createElement('canvas'); markCv.width = markCv.height = 512; markCtx = markCv.getContext('2d'); markTex = ov(markCv, .004)[0];
        tgCv = D.createElement('canvas'); tgCv.width = tgCv.height = 512; tgCtx = tgCv.getContext('2d'); { const r = ov(tgCv, .006); tgTex = r[0]; tgMat = r[1]; }
        { const x = new T.CanvasTexture(radialCanvas('chk', [[0, 'rgba(255,60,50,1)'], [.35, 'rgba(235,20,20,.7)'], [1, 'rgba(160,0,0,0)']])); x.colorSpace = T.SRGBColorSpace; chkMesh = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: x, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); chkMesh.rotation.x = -Math.PI / 2; chkMesh.position.y = .008; chkMesh.renderOrder = 3; chkMesh.visible = false; sc.add(chkMesh); }
        // pieces
        geos = buildGeos(T, lo ? 24 : 40);
        const gt = new T.CanvasTexture(grainCanvas()); gt.colorSpace = T.SRGBColorSpace; gt.wrapS = gt.wrapT = T.RepeatWrapping;
        const blobT = new T.CanvasTexture(radialCanvas('blob', [[0, 'rgba(0,0,0,.9)'], [.4, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']], 64));
        mats = {
            w: new T.MeshPhysicalMaterial({ color: 0xe6d3b0, map: gt, roughness: .36, clearcoat: 1, clearcoatRoughness: .08, sheen: .35, sheenColor: new T.Color(0xfff2da), sheenRoughness: .6 }),
            b: new T.MeshPhysicalMaterial({ color: 0x2a1f19, map: gt, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, specularIntensity: .8 }),
            dark: new T.MeshStandardMaterial({ color: 0x1c120b, roughness: .8 }),
            blob: new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, toneMapped: false }),
            blobGeo: new T.PlaneGeometry(1, 1)
        };
        setTheme(LSget('lr_ch_theme') || 'walnut');
        // camera springs
        azS = G3.spring(0, { k: 34, c: 11.5 }); offA = G3.spring(0, { k: 60, c: 15 }); offP = G3.spring(0, { k: 60, c: 15 });
        st.onResize = () => { fit(); wake(); }; fit();
        st.add(tick);
        const on = (t, f) => { cv.addEventListener(t, f); offs.push(() => cv.removeEventListener(t, f)); };
        on('pointerdown', pDown); on('pointermove', pMove); on('pointerup', pUp); on('pointercancel', pUp); on('contextmenu', (e) => e.preventDefault());
        host.classList.add('c3');
        ready = true;
        if (pending) { const p = pending; pending = null; apply(p, false); } else wake();
    }

    /* ---------- camera fit: the whole board (and the far kings) fills the box, centred ---------- */
    const tmpV = { v: null };
    function camAt(c, az, po, d, tz) {
        const cy = d * Math.cos(po), cz = tz + d * Math.sin(po), co = Math.cos(az), si = Math.sin(az);
        c.position.set(cz * si, cy, cz * co); tgt0.x = tz * si; tgt0.z = tz * co; c.lookAt(tgt0.x, 0, tgt0.z); c.updateMatrixWorld(); c.updateProjectionMatrix();
    }
    function fit() {
        const cam = st.camera.clone(), P = [], v = new T.Vector3();
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { P.push([sx * OH, .04, sz * OH], [sx * OH, -.4, sz * OH]); }
        P.push([-3.5, 1.3, -3.5], [3.5, 1.3, -3.5], [-3.5, 1.3, 3.5], [3.5, 1.3, 3.5]);
        let d = 20, tz = 0;
        for (let it = 0; it < 60; it++) {
            camAt(cam, 0, PHI, d, tz); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
            for (const p of P) { v.set(p[0], p[1], p[2]).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
            const s = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .975; d *= Math.pow(s, .85); tz -= (y0 + y1) / 2 * 1.8;
        }
        fitD = d; fitTz = tz; placeCam();
    }
    function placeCam() { camAt(st.camera, azS.x + offA.x, PHI + offP.x, fitD, fitTz); }

    /* ---------- pieces ---------- */
    function setType(r, code) {
        const ty = code & 7, col = code >> 3;
        r.body.geometry = geos.G[ty]; r.body.material = r.fade ? r.body.material : mats[col ? 'b' : 'w'];
        if (r.dark) { r.g.remove(r.dark); r.dark = null; }
        if (geos.DARK[ty]) { r.dark = new T.Mesh(geos.DARK[ty], mats.dark); r.dark.castShadow = false; r.g.add(r.dark); }
        r.g.rotation.y = ty === 2 ? (col ? -(Math.PI - .38) : .38) : 0;
        r.code = code; r.bs = ty === 6 || ty === 5 ? .9 : ty === 1 ? .72 : .82;
    }
    function spawn(sq, code, delay, drop) {
        const g = new T.Group(), body = new T.Mesh(geos.G[1], mats.w); body.castShadow = st.tier !== 'low'; body.receiveShadow = true; g.add(body);
        const blob = new T.Mesh(mats.blobGeo, mats.blob); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 1;
        const r = { g, body, blob, dark: null, code: 0, sq, sx: G3.spring(sqX(sq), { k: 170, c: 22 }), sz: G3.spring(sqZ(sq), { k: 170, c: 22 }), ly: G3.spring(0, { k: 260, c: 17 }), sqz: G3.spring(1, { k: 420, c: 16 }), pop: G3.spring(1, { k: 300, c: 18 }), arc: null, delay: delay || 0, drag: false, dx: 0, dz: 0, swap: 0 };
        body.userData.rec = r; setType(r, code);
        if (drop && !REDUCED) { r.ly.x = 1.1; r.ly.to(0); g.visible = r.delay <= 0; }
        else if (!REDUCED && delay !== -1) { r.pop.x = .2; r.pop.to(1); }
        st.scene.add(g); st.scene.add(blob); return r;
    }
    function moveTo(r, sq, code) {
        const x1 = sqX(sq), z1 = sqZ(sq), x0 = r.g.position.x, z0 = r.g.position.z, y0 = r.g.position.y, dist = Math.hypot(x1 - x0, z1 - z0);
        r.sq = sq; if (code !== r.code) r.swap = code;
        if (REDUCED || dist < .02) { r.arc = null; r.sx.set(x1); r.sz.set(z1); r.ly.to(0); if (r.swap) land(r); return; }
        const kn = (r.code & 7) === 2 && dist > 1.2;
        r.arc = { x0, z0, y0, x1, z1, t: 0, dur: Math.min(.62, Math.max(.3, .26 + dist * .05)), h: kn ? .55 + dist * .06 : Math.min(.5, .08 + dist * .04) };
        r.ly.set(0);
    }
    function land(r) {
        if (r.swap) { setType(r, r.swap); r.swap = 0; r.pop.x = .5; r.pop.to(1); if (!REDUCED) G3.fx.sparks(st, { x: r.g.position.x, y: .5, z: r.g.position.z }, 0xffe08a, 30); }
        if (!REDUCED) r.sqz.v = -2.6;
    }
    function kill(r, knock, by) {
        const o = { r, t: 0, knock: knock && !REDUCED, delay: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0 };
        r.body.material = r.body.material.clone(); r.body.material.transparent = true; r.fade = true;
        if (o.knock && by) {
            const dx = r.g.position.x - by.g.position.x, dz = r.g.position.z - by.g.position.z, l = Math.hypot(dx, dz) || 1, sp = 2.1 + Math.random() * .6, side = (Math.random() - .5) * .9;
            o.vx = (dx / l + -dz / l * side) * sp; o.vz = (dz / l + dx / l * side) * sp; o.vy = 2.6; o.wx = o.vz * 3.2; o.wz = -o.vx * 3.2;
            o.delay = by.arc ? by.arc.dur * .78 : 0;
        }
        deads.push(o);
    }
    function stepDead(o, dt) {
        if (o.delay > 0) { o.delay -= dt; return true; }
        const r = o.r, g = r.g; o.t += dt;
        if (o.knock) {
            if (o.t < dt * 1.5) { G3.buzz(14); try { st.shake(.06); } catch (e) { } }
            o.vy -= 9.8 * dt; g.position.x += o.vx * dt; g.position.y += o.vy * dt; g.position.z += o.vz * dt; g.rotation.x += o.wx * dt; g.rotation.z += o.wz * dt;
            if (g.position.y < 0 && o.vy < 0 && Math.abs(g.position.x) < OH && Math.abs(g.position.z) < OH) { g.position.y = 0; o.vy *= -.32; o.vx *= .55; o.vz *= .55; o.wx *= .5; o.wz *= .5; }
            const f = Math.max(0, 1 - Math.max(0, o.t - .45) / .45); r.body.material.opacity = f; if (r.dark) r.dark.visible = f > .5;
            r.blob.visible = false;
            if (o.t < .9) return true;
        } else {
            const f = Math.max(0, 1 - o.t / .25); r.body.material.opacity = f; g.scale.setScalar(.6 + .4 * f); r.blob.visible = false; if (r.dark) r.dark.visible = false;
            if (o.t < .25) return true;
        }
        st.scene.remove(g); st.scene.remove(r.blob); r.body.material.dispose(); return false;
    }
    const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function stepRec(r, dt) {
        let busy = false; const g = r.g;
        if (r.delay > 0) { r.delay -= dt; if (r.delay > 0) return true; g.visible = true; }
        let x, y, z, lean = 0, la = 0;
        if (r.arc) {
            const a = r.arc; a.t += dt; const p = Math.min(1, a.t / a.dur), e = easeIO(p);
            x = a.x0 + (a.x1 - a.x0) * e; z = a.z0 + (a.z1 - a.z0) * e; y = a.y0 * (1 - e) + a.h * Math.sin(Math.PI * e);
            lean = Math.sin(Math.PI * p) * .14; la = Math.atan2(a.x1 - a.x0, a.z1 - a.z0);
            if (p >= 1) { r.arc = null; r.sx.set(a.x1); r.sz.set(a.z1); r.ly.set(0); x = a.x1; z = a.z1; y = 0; land(r); }
            busy = true;
        } else if (r.drag) {
            const k = Math.min(1, dt * 22); x = g.position.x + (r.dx - g.position.x) * k; z = g.position.z + (r.dz - g.position.z) * k; r.sx.set(x); r.sz.set(z);
            y = r.ly.step(dt); busy = true;
        } else {
            x = r.sx.step(dt); z = r.sz.step(dt); y = r.ly.step(dt);
            busy = !r.sx.rest || !r.sz.rest || !r.ly.rest;
        }
        const s = r.sqz.step(dt), pp = r.pop.step(dt); busy = busy || !r.sqz.rest || !r.pop.rest;
        g.position.set(x, Math.max(-.02, y), z);
        const sel = cur && cur.sel === r.sq && !r.arc ? 1.05 : 1;
        g.scale.set(pp * sel / Math.sqrt(Math.max(.5, s)), pp * sel * s, pp * sel / Math.sqrt(Math.max(.5, s)));
        if (lean) { g.rotation.x = -Math.cos(la) * lean; g.rotation.z = Math.sin(la) * lean; } else if (g.rotation.x || g.rotation.z) { g.rotation.x = 0; g.rotation.z = 0; }
        const hy = Math.max(0, y); r.blob.position.set(x, .003, z); const bs = r.bs * (1 + hy * .9) * pp; r.blob.scale.set(bs, bs, 1); r.blob.visible = g.visible;
        return busy;
    }

    /* ---------- marks ---------- */
    function drawMarks() {
        const c = markCtx, S = 64; c.clearRect(0, 0, 512, 512);
        const xy = (sq) => [(sq & 7) * S, (7 - (sq >> 4)) * S];
        const fill = (sq, col, inset) => { const p = xy(sq), i = inset || 0; c.fillStyle = col; c.fillRect(p[0] + i, p[1] + i, S - 2 * i, S - 2 * i); };
        if (cur.last) cur.last.forEach((q) => fill(q, 'rgba(255,196,64,.42)'));
        if (cur.hint) cur.hint.forEach((q) => { fill(q, 'rgba(56,200,240,.42)'); const p = xy(q); c.strokeStyle = 'rgba(80,220,255,.95)'; c.lineWidth = 4; c.strokeRect(p[0] + 2, p[1] + 2, S - 4, S - 4); });
        if (cur.sel >= 0) { fill(cur.sel, 'rgba(90,215,130,.5)'); }
        markTex.needsUpdate = true;
        const t = tgCtx; t.clearRect(0, 0, 512, 512);
        for (const q of cur.targets) {
            const p = xy(q), cx = p[0] + S / 2, cy = p[1] + S / 2;
            if (cur.b[q]) { t.save(); t.shadowColor = 'rgba(120,255,170,.9)'; t.shadowBlur = 10; t.strokeStyle = 'rgba(150,255,185,.95)'; t.lineWidth = 5; t.beginPath(); t.arc(cx, cy, S * .41, 0, Math.PI * 2); t.stroke(); t.restore(); }
            else { const g = t.createRadialGradient(cx, cy, 0, cx, cy, S * .3); g.addColorStop(0, 'rgba(190,255,210,1)'); g.addColorStop(.38, 'rgba(110,240,160,.9)'); g.addColorStop(1, 'rgba(60,220,130,0)'); t.fillStyle = g; t.beginPath(); t.arc(cx, cy, S * .3, 0, Math.PI * 2); t.fill(); }
        }
        if (hoverSq >= 0) { const p = xy(hoverSq); t.fillStyle = 'rgba(255,255,255,.2)'; t.fillRect(p[0], p[1], S, S); t.strokeStyle = 'rgba(255,255,255,.85)'; t.lineWidth = 4; t.strokeRect(p[0] + 2, p[1] + 2, S - 4, S - 4); }
        tgTex.needsUpdate = true;
    }

    /* ---------- state -> scene ---------- */
    function snap(s) { return { b: Array.prototype.slice.call(s.b, 0, 128), flip: !!s.flip, sel: s.sel == null ? -1 : s.sel, targets: (s.targets || []).slice(), last: s.last ? s.last.slice() : null, chk: s.chk == null ? -1 : s.chk, hint: s.hint ? s.hint.slice() : null }; }
    function apply(s, anim) {
        const prev = cur; cur = s; setTheme(LSget('lr_ch_theme') || 'walnut');
        if (!prev) { azS.set(s.flip ? Math.PI : 0); } else azS.to(s.flip ? Math.PI : 0);
        placeCam();
        const nb = s.b, bySq = new Map(), used = new Set(), at = new Map(); recs.forEach((r) => bySq.set(r.sq, r));
        const intro = !introDone && !recs.length; introDone = true;
        let mover = null;
        if (anim && s.last) {
            const f = s.last[0], t = s.last[1], r = bySq.get(f), nc = nb[t];
            if (r && !nb[f] && nc && (nc >> 3) === (r.code >> 3)) { mover = r; const cap = bySq.get(t); if (cap && cap !== r) { used.add(cap); kill(cap, true, r); } used.add(r); at.set(t, r); moveTo(r, t, nc); }
        }
        for (const r of recs) { if (used.has(r)) continue; if (nb[r.sq] && nb[r.sq] === r.code && !at.has(r.sq)) { used.add(r); at.set(r.sq, r); if (!r.arc && !r.drag) { r.sx.to(sqX(r.sq)); r.sz.to(sqZ(r.sq)); } } }
        const free = recs.filter((r) => !used.has(r)); let n = 0;
        for (let rk = 0; rk < 8; rk++) for (let f = 0; f < 8; f++) {
            const sq = rk * 16 + f, code = nb[sq]; if (!code || at.has(sq)) continue;
            let best = null, bd = 1e9; for (const r of free) if (r.code === code) { const d = Math.abs((r.sq >> 4) - rk) + Math.abs((r.sq & 7) - f); if (d < bd) { bd = d; best = r; } }
            if (best) { free.splice(free.indexOf(best), 1); moveTo(best, sq, code); at.set(sq, best); }
            else at.set(sq, spawn(sq, code, intro ? .05 + (rk < 4 ? rk : 7 - rk) * .07 + f * .012 : 0, intro));
            n++;
        }
        for (const r of free) kill(r, anim, mover);
        recs = Array.from(at.values());
        for (const r of recs) if (!r.arc) r.ly.to(r.sq === s.sel ? LIFT : 0);
        if (!prev || prev.sel !== s.sel || String(prev.targets) !== String(s.targets) || String(prev.last) !== String(s.last) || String(prev.hint) !== String(s.hint) || prev.b.join() !== nb.join()) { if (!prev || prev.sel !== s.sel) tgAt = time; drawMarks(); }
        chkMesh.visible = s.chk >= 0; if (s.chk >= 0) chkMesh.position.set(sqX(s.chk), .008, sqZ(s.chk));
        wake();
    }
    function wake() { idle = 0; if (st) st.start(); }

    function tick(dt) {
        time += dt;
        azS.step(dt); offA.step(dt); offP.step(dt); placeCam();
        let busy = !azS.rest || !offA.rest || !offP.rest || !!ptr;
        for (let i = 0; i < recs.length; i++) if (stepRec(recs[i], dt)) busy = true;
        for (let i = deads.length - 1; i >= 0; i--) { if (stepDead(deads[i], dt)) busy = true; else deads.splice(i, 1); }
        if (chkMesh.visible) { const p = REDUCED ? .6 : .5 + .5 * Math.sin(time * 5.2); chkMesh.material.opacity = .55 + .45 * p; const k = 1 + .08 * p; chkMesh.scale.set(k, k, 1); if (!REDUCED) busy = true; }
        const ta = time - tgAt; if (cur && cur.targets.length) { tgMat.opacity = REDUCED ? 1 : Math.min(1, ta / .18) * (.82 + .18 * Math.cos(ta * 4.5)); if (ta < 3 && !REDUCED) busy = true; } else tgMat.opacity = 1;
        if (!busy) { if ((idle += dt) > .3) st.stop(); } else idle = 0;
    }

    /* ---------- input: tap / drag pieces, drag the empty board to look around ---------- */
    let ray = null, v2 = null, pl0 = null, plL = null, hitV = null;
    function aim(e) {
        if (!ray) { ray = new T.Raycaster(); v2 = new T.Vector2(); pl0 = new T.Plane(new T.Vector3(0, 1, 0), 0); plL = new T.Plane(new T.Vector3(0, 1, 0), -.42); hitV = new T.Vector3(); }
        const b = st.canvas.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, st.camera);
    }
    const toSq = (x, z) => { const f = Math.floor(x + 4), rk = Math.floor(4 - z); return f < 0 || f > 7 || rk < 0 || rk > 7 ? -1 : rk * 16 + f; };
    function planeSq(pl) { return ray.ray.intersectPlane(pl || pl0, hitV) ? toSq(hitV.x, hitV.z) : -1; }
    function pickSq(e) {
        aim(e); const ps = planeSq(); let pc = -1;
        const hits = ray.intersectObjects(recs.map((r) => r.body), false); if (hits.length) pc = hits[0].object.userData.rec.sq;
        const tg = cur ? cur.targets : [];
        if (pc >= 0 && tg.includes(pc)) return pc; if (ps >= 0 && tg.includes(ps)) return ps; return pc >= 0 ? pc : ps;
    }
    function pDown(e) {
        if (e.button > 0 || !ready || ptr) return; G3.sfx.unlock && G3.sfx.unlock();
        const sq = pickSq(e); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, sq, mode: 'cam', moved: false };
        try { st.canvas.setPointerCapture(e.pointerId); } catch (er) { }
        if (sq >= 0 && cb && cb.tap) { try { cb.tap(sq); } catch (er) { console.error(er); } }
        if (sq >= 0 && cur && cur.sel === sq) ptr.mode = 'drag';
        wake(); e.preventDefault();
    }
    function pMove(e) {
        const p = ptr; if (!p || e.pointerId !== p.id) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.moved && Math.hypot(dx, dy) < 7) return; p.moved = true;
        if (p.mode === 'drag') {
            const r = recs.find((x) => x.sq === p.sq); if (!r) return; aim(e);
            if (ray.ray.intersectPlane(plL, hitV)) { r.drag = true; r.dx = Math.max(-4.3, Math.min(4.3, hitV.x)); r.dz = Math.max(-4.3, Math.min(4.3, hitV.z)); r.ly.to(.42); const h = toSq(r.dx, r.dz), hv = cur && cur.targets.includes(h) ? h : -1; if (hv !== hoverSq) { hoverSq = hv; drawMarks(); } }
        } else if (!REDUCED) { offA.to(Math.max(-.5, Math.min(.5, -dx * .005))); offP.to(Math.max(-.22, Math.min(.16, -dy * .003))); }
        wake();
    }
    function pUp(e) {
        const p = ptr; if (!p || e.pointerId !== p.id) return; ptr = null;
        if (hoverSq >= 0) { hoverSq = -1; if (cur) drawMarks(); }
        offA.to(0); offP.to(0);
        if (p.mode === 'drag' && p.moved) {
            const r = recs.find((x) => x.sq === p.sq); let to = -1;
            if (r && r.drag) { r.drag = false; to = e.type === 'pointerup' ? toSq(r.dx, r.dz) : -1; }
            if (cb && cb.drop) { try { cb.drop(p.sq, to); } catch (er) { console.error(er); } }
            if (r && recs.includes(r) && !r.arc) { r.sx.to(sqX(r.sq)); r.sz.to(sqZ(r.sq)); }
        }
        wake();
    }

    /* ---------- the hook ---------- */
    const CH3D = {
        on: false,
        mount(h, callbacks) {
            if (CH3D.on) return; CH3D.on = true; host = h; cb = callbacks || {}; const my = ++tok;
            kit().then(() => { if (!G3.glOk()) throw new Error('no webgl'); return G3.load(); }).then(() => {
                if (my !== tok || !CH3D.on) return; build();
            }).catch((err) => {
                if (my !== tok) return;
                if (legacy && W.G3 && G3.glOk()) { try { legacy.mount(host, cb); via = legacy; if (pending) { legacy.update(pending, false); pending = null; } return; } catch (e) { via = null; } }
                CH3D.on = false; try { const b = D.getElementById('ch-3d'); if (b) b.classList.remove('on'); } catch (e) { }
                console.warn('3D chess board unavailable, using the flat board', err && err.message);
            });
        },
        update(s, animate) {
            if (via) { via.update(s, animate); return; }
            if (!CH3D.on || !s || !s.b) return; const v = snap(s);
            if (!ready) { pending = v; return; }
            apply(v, !!animate);
        },
        destroy() {
            if (via) { try { via.destroy(); } catch (e) { } via = null; }
            tok++; CH3D.on = false; pending = null;
            offs.forEach((f) => f()); offs = []; ptr = null; hoverSq = -1;
            if (host) host.classList.remove('c3');
            if (st) {
                const extra = []; if (geos) { Object.values(geos.G).forEach((g) => extra.push(g)); Object.values(geos.DARK).forEach((g) => extra.push(g)); }
                deads.forEach((o) => { try { o.r.body.material.dispose(); } catch (e) { } });
                try { st.dispose(); } catch (e) { console.error(e); }
                extra.forEach((g) => g.dispose()); if (mats) { mats.blobGeo.dispose(); Object.values(mats).forEach((m) => m && m.isMaterial && m.dispose()); }
            }
            st = null; ready = false; recs = []; deads = []; cur = null; introDone = false; themeId = ''; geos = null; mats = null; ray = null; host = null; cb = null;
        },
        /* for tests / tools */
        get ready() { return ready; },
        get _st() { return st; }
    };
    const wasOn = legacy && legacy.on;
    if (wasOn) { try { legacy.destroy(); } catch (e) { } }
    try { Object.defineProperty(W, 'CH3D', { configurable: true, enumerable: true, get() { return CH3D; }, set(v) { if (v && v !== CH3D && typeof v.mount === 'function') legacy = v; } }); } catch (e) { W.CH3D = CH3D; }
    if (wasOn) { try { const bd = D.getElementById('ch-board'); if (bd && typeof W.chTap3D === 'function') { CH3D.mount(bd.parentNode, { tap: W.chTap3D, drop: W.chDrop3D }); if (typeof W.chRender === 'function') W.chRender(false); } } catch (e) { } }
})();
