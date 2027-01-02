/* ===== LunaRise Games 2.0 — Chess Arena 3D board (window.CH3D) =====
   part04.js drives a 3D hook: CH3D.mount(host, {tap, drop}), CH3D.update(state, animate), CH3D.destroy(), CH3D.on.
   This file implements it: a lacquered Staunton set on a real-wood / marble inlaid board (CC0 photo textures, procedural
   fallback), a table, studio light + reflections, cinematic post (MSAA, bloom, vignette) on capable devices, spring lift,
   arc moves, knight hops, captures that fly into a felt tray, check ring, checkmate (the king topples, the camera leans in,
   then the result sheet), a camera that swings on flip. Rules, engine, clocks, online play, puzzles and saves stay in
   part04.js; the flat DOM board stays as the fallback. The chess screen gets a scoped stylesheet while the 3D board is on.
   Renders on demand: the loop sleeps when nothing moves. */
(function () {
    'use strict';
    const W = window, D = document;
    W.G3G = W.G3G || {};
    if (W.G3G.chess) return;
    W.G3G.chess = { ch3d: true };
    /* kg-script.js (lazy-loaded) ships an older hand-written WebGL board that also assigns window.CH3D.
       This board replaces it: window.CH3D always returns this module; a later assignment is kept only as a fallback. */
    let legacy = W.CH3D && typeof W.CH3D.mount === 'function' ? W.CH3D : null, via = null;

    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    function kit() {
        if (W.G3) return Promise.resolve();
        return new Promise((res, rej) => { const s = D.createElement('script'); s.src = 'js/g3-kit.js'; s.onload = () => W.G3 ? res() : rej(new Error('kit')); s.onerror = rej; D.head.appendChild(s); });
    }
    const LSget = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const game = () => { try { return typeof CH !== 'undefined' ? CH : null; } catch (e) { return null; } };

    /* ---------- procedural surfaces (canvases cached; three textures made per mount) ---------- */
    function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    const THEMES = {
        walnut: { l: [218, 188, 143], d: [148, 92, 56], g: 1, fr: [62, 38, 22], tx: '#f3dfb4', rough: .46, frTint: 0xffffff, photo: 1 },
        marble: { l: [238, 236, 230], d: [102, 112, 122], g: 2, fr: [40, 46, 54], tx: '#eef1f4', rough: .22, frTint: 0x4a5561, photo: 2 },
        tourney: { l: [238, 238, 210], d: [112, 146, 82], g: 0, fr: [46, 58, 33], tx: '#eeeed2', rough: .5, frTint: 0x8fa07a, photo: 0 },
        night: { l: [206, 214, 236], d: [80, 96, 152], g: 0, fr: [26, 32, 64], tx: '#e3e8f8', rough: .45, frTint: 0x7d8ac0, photo: 0 }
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
    function seams(g, N) {
        const S = N / 8; g.strokeStyle = 'rgba(20,10,4,.32)'; g.lineWidth = Math.max(1, N / 600);
        for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * S, 0); g.lineTo(i * S, N); g.moveTo(0, i * S); g.lineTo(N, i * S); g.stroke(); }
        const gr = g.createLinearGradient(0, 0, N, N); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.07)'); g.fillStyle = gr; g.fillRect(0, 0, N, N);
    }
    function squaresCanvas(id, N) {
        const key = 'sq' + id + N; if (canv[key]) return canv[key];
        const t = THEMES[id], S = N / 8, cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const fx = Math.floor(x / S), fy = Math.floor(y / S), light = ((fx + fy) & 1) === 0, base = light ? t.l : t.d, k = shade(t, light, x, y, S, fx, fy);
            const i = (y * N + x) * 4; P[i] = Math.min(255, base[0] * k); P[i + 1] = Math.min(255, base[1] * k); P[i + 2] = Math.min(255, base[2] * k); P[i + 3] = 255;
        }
        g.putImageData(img, 0, 0); seams(g, N);
        return (canv[key] = cv);
    }
    /* real inlaid board: every square is cut from the CC0 wood / marble photo, grain turned 90 degrees on alternate squares */
    function photoSquares(id, N, P) {
        const key = 'ps' + id + N; if (canv[key]) return canv[key];
        const cv = D.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), S = N / 8;
        for (let fy = 0; fy < 8; fy++) for (let fx = 0; fx < 8; fx++) {
            const light = ((fx + fy) & 1) === 0, img = id === 'marble' ? P.marble : (light ? P.wl : P.wd); if (!img) continue;
            const cw = Math.min(img.width, img.height) * (id === 'marble' ? .34 : .2), sx = hash(fx, fy) * (img.width - cw), sy = hash(fy + 9, fx + 3) * (img.height - cw);
            g.save(); g.translate(fx * S + S / 2, fy * S + S / 2); if (!light) g.rotate(Math.PI / 2); g.drawImage(img, sx, sy, cw, cw, -S / 2 - .5, -S / 2 - .5, S + 1, S + 1); g.restore();
            if (id === 'marble' && !light) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(112,124,138)'; g.fillRect(fx * S, fy * S, S, S); g.globalCompositeOperation = 'source-over'; }
            if (id === 'walnut' && light) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(240,232,220)'; g.fillRect(fx * S, fy * S, S, S); g.globalCompositeOperation = 'source-over'; }
            if (id === 'walnut' && !light) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(222,172,136)'; g.fillRect(fx * S, fy * S, S, S); g.globalCompositeOperation = 'source-over'; }
        }
        seams(g, N); return (canv[key] = cv);
    }
    /* procedural frame grain (fallback when the photo textures are missing) */
    function frameCanvas(id, N, OH) {
        const key = 'fr' + id + N; if (canv[key]) return canv[key];
        const t = THEMES[id], cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data, ppu = N / (2 * OH);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const wx = x / ppu - OH, wz = y / ppu - OH, side = Math.abs(wx) > Math.abs(wz), al = side ? wz : wx, ac = side ? wx : wz;
            const warp = vn(al * .6, ac * 3), k = .9 + .05 * Math.sin((ac * 9 + warp * 2.2) * Math.PI) + .09 * (vn(al * 1.5, ac * 40) - .5) + .04 * (vn(al * 20, ac * 160) - .5);
            const i = (y * N + x) * 4; P[i] = Math.min(255, t.fr[0] * k * 1.05); P[i + 1] = Math.min(255, t.fr[1] * k); P[i + 2] = Math.min(255, t.fr[2] * k); P[i + 3] = 255;
        }
        g.putImageData(img, 0, 0); return (canv[key] = cv);
    }
    /* coordinates + one brass stringing line, drawn upright for the player looking from `side` (0 white, 1 black) */
    function coordCanvas(id, N, OH, IN, FW, side) {
        const key = 'co' + id + N + side; if (canv[key]) return canv[key];
        const t = THEMES[id], cv = D.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), ppu = N / (2 * OH), px = (u) => (u + OH) * ppu;
        const e = IN + .045; g.strokeStyle = 'rgba(214,176,104,.85)'; g.lineWidth = Math.max(1.5, ppu * .022); g.strokeRect(px(-e), px(-e), 2 * e * ppu, 2 * e * ppu);
        const fs = Math.round(ppu * .3); g.font = '700 ' + fs + 'px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const mid = IN + FW * .5, rot = side ? Math.PI : 0, s = side ? -1 : 1;
        const put = (str, x, z) => { g.save(); g.translate(px(x), px(z)); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(str, 1, fs * .06 + 1.5); g.fillStyle = t.tx; g.fillText(str, 0, 0); g.restore(); };
        for (let i = 0; i < 8; i++) { put('abcdefgh'[i], i - 3.5, s * mid); put(String(i + 1), -s * mid, 3.5 - i); }
        return (canv[key] = cv);
    }
    function grainCanvas() {
        if (canv.grain) return canv.grain; const N = 256, cv = D.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'), img = g.createImageData(N, N), P = img.data;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = 238 + 17 * (vn(x / 6, y / 60) * .7 + vn(x / 2, y / 20) * .3), i = (y * N + x) * 4; P[i] = P[i + 1] = P[i + 2] = Math.min(255, k); P[i + 3] = 255; }
        g.putImageData(img, 0, 0); return (canv.grain = cv);
    }
    function radialCanvas(key, stops, N) {
        if (canv[key]) return canv[key]; N = N || 128; const cv = D.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
        const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); stops.forEach((s) => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, N, N); return (canv[key] = cv);
    }

    /* ---------- Staunton pieces ---------- */
    function buildGeos(T, seg, lo) {
        const V2 = (p) => new T.Vector2(p[0], p[1]);
        const foot = (R) => [[0, 0], [R, 0], [R, .035], [R * .96, .06], [R * .86, .075], [R * .88, .095], [R * .8, .115]];
        const arc = (cx, cy, a, b, d0, d1, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = (d0 + (d1 - d0) * i / n) * Math.PI / 180; o.push([Math.max(0, cx + a * Math.cos(t)), cy + b * Math.sin(t)]); } return o; };
        const lathe = (pts) => new T.LatheGeometry(pts.map(V2), seg);
        const prep = (g) => { g = g.index ? g.toNonIndexed() : g; g.clearGroups(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); return g; };
        const merge = (list) => { const m = T.mergeGeometries(list.map(prep), false); m.computeBoundingSphere(); return m; };
        const sph = (r, x, y, z) => { const s = new T.SphereGeometry(r, lo ? 10 : 16, lo ? 8 : 12); s.translate(x, y, z); return s; };
        const G = {}, DARK = {};
        G[1] = merge([lathe(foot(.27).concat([[.17, .15], [.13, .2], [.105, .28], [.095, .34], [.15, .355], [.165, .37], [.15, .385], [.09, .395]], arc(0, .5, .12, .12, -50, 90, 14)))]);
        {
            const body = lathe(foot(.31).concat([[.25, .14], [.2, .18], [.185, .3], [.195, .45], [.215, .52], [.26, .545], [.262, .565], [.22, .58], [.225, .62], [.25, .66], [.252, .72], [.17, .72], [.17, .69], [0, .69]]));
            const parts = [body];
            for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, m = new T.RoundedBoxGeometry(.115, .1, .085, 2, .018); m.rotateY(-a); m.translate(Math.cos(a) * .208, .765, Math.sin(a) * .208); parts.push(m); }
            G[4] = merge(parts);
        }
        {
            const a = .135, b = .175, cy = .68;
            G[3] = merge([lathe(foot(.29).concat([[.2, .15], [.14, .22], [.11, .33], [.1, .45], [.17, .47], [.18, .49], [.16, .505], [.1, .515], [.085, .53]], arc(0, cy, a, b, -60, 90, 18))), sph(.042, 0, cy + b + .03, 0)]);
            const beta = .62, A = a * 1.009, B = 1.009 / Math.sqrt(Math.pow(Math.sin(beta) / b, 2) + Math.pow(Math.cos(beta) / a, 2));
            const sl = new T.CylinderGeometry(1, 1, .013, 28, 1, false, -Math.PI / 2, Math.PI); sl.scale(A, 1, B);
            const u = new T.Vector3(1, 0, 0), v = new T.Vector3(0, Math.sin(beta), Math.cos(beta)), n = v.clone().cross(u);
            sl.applyMatrix4(new T.Matrix4().makeBasis(u, n, v)); sl.rotateY(Math.PI / 4); sl.translate(0, cy + .01, 0);
            DARK[3] = merge([sl]);
        }
        {   /* knight: turned base + carved head with forelock, flared jaw, nostril, eye and mane */
            const base = lathe(foot(.3).concat([[.24, .14], [.22, .17], [.2, .185], [0, .185]]));
            const pts = [[-.22, .32], [-.215, .46], [-.185, .6], [-.14, .71], [-.1, .8], [-.07, .88], [-.02, .9], [.04, .86], [.12, .81], [.2, .74], [.27, .66], [.33, .58], [.37, .51], [.365, .46], [.32, .435], [.25, .43], [.18, .45], [.12, .5], [.08, .52], [.04, .46], [.06, .38], [.12, .29], [.16, .22], [.17, .17]];
            const sh = new T.Shape(); sh.moveTo(-.2, .17); sh.splineThru(pts.map(V2)); sh.lineTo(-.2, .17);
            const dep = .17, head = new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: lo ? 1 : 3, curveSegments: lo ? 16 : 32 });
            head.translate(0, 0, -dep / 2);
            const parts = [base, head];
            for (let i = 0; i < 5; i++) { const t = i / 4, w = new T.ConeGeometry(.055, .12, 4); w.rotateZ(Math.PI / 2 + .5 - t * .6); w.translate(-.2 + t * .14 - .03, .42 + t * .42, 0); parts.push(w); }
            for (const z of [.05, -.05]) { const e = new T.ConeGeometry(.04, .13, lo ? 5 : 8); e.rotateZ(.25); e.translate(-.045, .95, z); parts.push(e); }
            const cheekL = sph(.08, .12, .56, dep / 2 + .02), cheekR = sph(.08, .12, .56, -dep / 2 - .02); cheekL.scale(1, 1, .45); cheekR.scale(1, 1, .45);
            G[2] = merge(parts.concat([cheekL, cheekR]));
            const z = dep / 2 + .045;
            DARK[2] = merge([sph(.026, .13, .7, z), sph(.026, .13, .7, -z), sph(.018, .35, .5, z - .03), sph(.018, .35, .5, -z + .03)]);
        }
        {
            const parts = [lathe(foot(.32).concat([[.22, .15], [.16, .22], [.12, .35], [.1, .55], [.11, .68], [.19, .7], [.2, .72], [.17, .74], [.13, .75], [.12, .78], [.15, .86], [.19, .95], [.2, .975], [.16, .965], [.1, .985], [.07, 1.0], [0, 1.0]])), sph(.05, 0, 1.045, 0)];
            for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = new T.ConeGeometry(.05, .13, lo ? 6 : 10); c.rotateZ(-Math.cos(a) * .35); c.rotateX(Math.sin(a) * .35); c.translate(Math.cos(a) * .2, 1.02, Math.sin(a) * .2); parts.push(c, sph(.03, Math.cos(a) * .23, 1.09, Math.sin(a) * .23)); }
            G[5] = merge(parts);
        }
        {
            const parts = [lathe(foot(.33).concat([[.23, .15], [.17, .22], [.13, .36], [.11, .58], [.12, .72], [.2, .74], [.21, .76], [.18, .78], [.14, .79], [.13, .82], [.17, .92], [.2, 1.0], [.19, 1.02], [.14, 1.035], [.09, 1.06], [.05, 1.08], [0, 1.085]]))];
            const c1 = new T.RoundedBoxGeometry(.11, .27, .13, 2, .03); c1.translate(0, 1.2, 0); const c2 = new T.RoundedBoxGeometry(.27, .1, .13, 2, .03); c2.translate(0, 1.23, 0);
            parts.push(c1, c2); G[6] = merge(parts);
        }
        const HS = { 1: 1.12, 2: 1.18, 3: 1.2, 4: 1.15, 5: 1.22, 6: 1.25 };
        for (const k in G) G[k].scale(1, HS[k], 1); for (const k in DARK) DARK[k].scale(1, HS[k], 1);
        return { G, DARK };
    }

    /* ---------- the chess screen while 3D is on (scoped; removed on destroy) ---------- */
    const CSS = `
#view-chess.ch3-on .ch-main{gap:12px}
#view-chess.ch3-on .ch-boardbox.c3{background:#0b0d14;border-radius:20px;box-shadow:0 26px 60px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.07)}
#view-chess.ch3-on .ch-boardbox.c3 .ch-think{display:none!important}
#view-chess.ch3-on .ch-boardbox.c3 .ch-board{visibility:visible!important;opacity:0!important;pointer-events:none!important;position:absolute!important;inset:0;width:100%;height:100%;aspect-ratio:auto!important}
#view-chess.ch3-on .ch-boardbox.c3{aspect-ratio:5/4;width:100%}
#view-chess.ch3-on .ch-head{display:none!important}
#view-chess.ch3-on .ch-player,#view-chess.ch3-on .ch-boardbox{scroll-margin-top:96px}
#view-chess.ch3-on .ch-boardbox.c3 .ch-board .ch-sq:focus{outline:none}
#view-chess.ch3-on .ch3-chip{position:absolute;left:50%;top:14%;z-index:4;transform:translate(-50%,-100%);padding:5px 12px;border-radius:99px;font-size:13px;font-weight:800;line-height:1;letter-spacing:1.5px;color:#fff;background:#d9364c;box-shadow:0 8px 20px rgba(120,10,30,.45);pointer-events:none;white-space:nowrap;animation:ch3chip .9s ease-out both}
@keyframes ch3chip{0%{opacity:0;transform:translate(-50%,-100%) scale(.6)}15%{opacity:1;transform:translate(-50%,-100%) scale(1.15)}30%{transform:translate(-50%,-100%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-130%) scale(1)}}
.ch3-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#view-chess.ch3-on .ch-player{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"pl ck" "cp ck";align-items:center;column-gap:10px;row-gap:4px;padding:8px 10px 8px 12px;border-radius:18px;background:linear-gradient(160deg,rgba(30,38,62,.62),rgba(12,16,30,.86));border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 26px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:box-shadow .25s ease-out}
#view-chess.ch3-on .ch-player:has(.ch-clock.run){box-shadow:inset 3px 0 0 #8fa2ff,0 10px 26px rgba(0,0,0,.28),0 0 0 1px rgba(143,162,255,.35)}
#view-chess.ch3-on .ch-pl{grid-area:pl;min-width:0}
#view-chess.ch3-on .ch-pl>div{min-width:0;flex:1 1 auto}
#view-chess.ch3-on .ch-pl b{display:block;font-size:14px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#view-chess.ch3-on .ch-pl small{font-size:11px}
#view-chess.ch3-on .ch-cap{grid-area:cp;justify-self:start;min-width:0;max-width:100%;overflow:hidden;white-space:nowrap;letter-spacing:-1px;font-size:16px;line-height:22px;padding:0 8px;border-radius:8px;color:#fff;background:#4a5270;box-shadow:inset 0 1px 0 rgba(255,255,255,.12);text-shadow:0 1px 1px rgba(0,0,0,.4)}
#view-chess.ch3-on .ch-cap:empty{display:none}
#view-chess.ch3-on .ch-cap em{display:inline-block;letter-spacing:0;margin-left:6px;padding:0 6px;border-radius:99px;background:#1f7a5c;color:#eafff5;font-size:11px;font-weight:800;font-style:normal;font-variant-numeric:tabular-nums}
#view-chess.ch3-on .ch-clock{grid-area:ck;font-family:inherit;font-variant-numeric:tabular-nums;font-size:20px;font-weight:800;min-width:78px;height:40px;display:grid;place-items:center;padding:0 12px;border-radius:14px;color:#e8ecff;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition:background-color .25s ease-out,box-shadow .25s ease-out}
#view-chess.ch3-on .ch-clock.run{color:#fff;background:linear-gradient(180deg,#7182ff,#4f55e6);box-shadow:0 0 0 2px rgba(160,175,255,.55),0 8px 22px rgba(90,100,255,.4)}
#view-chess.ch3-on .ch-clock.low{color:#fff;background:linear-gradient(180deg,#f2546f,#c42848);animation:ch3low 1s ease-in-out infinite}
#view-chess.ch3-on .ch-clock.ch3-inf{font-size:0;min-width:44px;width:44px;height:32px;padding:0;color:rgba(255,255,255,.55);background:rgba(255,255,255,.05)}
#view-chess.ch3-on .ch-clock.ch3-inf::after{content:'\\221E';font-size:18px;font-weight:700}
#view-chess.ch3-on .ch-clock.ch3-inf.run{background:rgba(143,162,255,.22);color:#fff;box-shadow:0 0 0 2px rgba(143,162,255,.5)}
@keyframes ch3low{50%{box-shadow:0 0 0 5px rgba(242,84,111,.25)}}
#view-chess.ch3-on.ch3-thinking #ch-top .ch-pl b::after{content:'';display:inline-block;width:22px;height:8px;margin-left:8px;vertical-align:1px;background:radial-gradient(circle,#a5b4fc 55%,transparent 60%) 0 50%/8px 8px repeat-x;animation:ch3dots 1s steps(3) infinite;opacity:.9}
@keyframes ch3dots{0%{width:8px}50%{width:16px}100%{width:24px}}
#view-chess.ch3-on .ch-eval{position:relative;width:12px;border-radius:6px;background:#23252d;border:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
#view-chess.ch3-on .ch-eval::after{content:'';position:absolute;left:-2px;right:-2px;top:50%;height:2px;margin-top:-1px;background:rgba(255,180,80,.8);border-radius:2px}
#view-chess.ch3-on .ch-eval i{background:#f1f1ef;transition:height .3s cubic-bezier(.34,1.3,.64,1)}
#view-chess.ch3-on .ch-eval b{font-size:12px!important;font-weight:800;line-height:1;color:#f3ead8!important;background:#1a1410;padding:2px 3px;border-radius:5px;z-index:1}
#view-chess.ch3-on .ch-controls>.pf-btn{border-radius:14px;font-weight:800;transition-property:transform,background-color;transition-duration:120ms;transition-timing-function:ease-out}
#view-chess.ch3-on .ch-controls>.pf-btn:not(.primary){background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.12)!important;color:#e6e9ff!important;box-shadow:none!important}
#view-chess.ch3-on .ch-controls>.pf-btn:active{transform:scale(.96)}
#view-chess.ch3-on .ch-controls>.pf-btn.danger{color:#fda4af!important;background:transparent!important;border-color:rgba(244,63,94,.55)!important}
#view-chess.ch3-on .ch-controls>.pf-btn#ch-3d.on{color:#5eead4!important;border-color:rgba(94,234,212,.55)!important;background:rgba(94,234,212,.1)!important}
#view-chess.ch3-on{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}
@media (max-width:520px){
 #view-chess.ch3-on .ch-boardwrap{margin-left:-16px!important;margin-right:-16px!important;gap:0!important;width:auto!important}
 #view-chess.ch3-on .ch-boardbox.c3{border-radius:0;box-shadow:none;max-width:none!important;width:100%!important;flex:1 1 auto;margin:0!important}
 #view-chess.ch3-on .ch-eval{display:none}
 #view-chess.ch3-on .ch-clock{min-width:70px;font-size:18px}
 #view-chess.ch3-on .ch-pl b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.2}
}
@media (min-width:1100px){
 #view-chess.ch3-on .ch-layout{grid-template-columns:minmax(0,2.3fr) minmax(300px,1fr)!important;align-items:start}
 #view-chess.ch3-on .ch-boardbox.c3{height:calc(100vh - 290px);min-height:420px;width:100%;max-width:min(100%,calc((100vh - 290px) * 1.6))!important;aspect-ratio:auto;flex:1 1 auto;margin:0 auto}
 #view-chess.ch3-on .ch-side>.ch-controls{margin-bottom:2px}
}
body.ch3-ui #ch-result{background:radial-gradient(120% 80% at 50% 0%,rgba(20,24,40,.2),rgba(3,5,10,.62))!important;backdrop-filter:blur(3px)}
body.ch3-ui #ch-result .ch-card{position:relative;max-width:360px!important;width:100%;padding:24px 20px 18px!important;border-radius:30px!important;background:linear-gradient(180deg,rgba(32,38,62,.92),rgba(13,17,30,.95))!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.14)!important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);animation:ch3up .5s cubic-bezier(.34,1.4,.64,1) both}
body.ch3-ui #ch-result .ch-card>*{animation:ch3in .4s cubic-bezier(.2,.8,.2,1) both}
body.ch3-ui #ch-result .ch-card>:nth-child(2){animation-delay:.08s}body.ch3-ui #ch-result .ch-card>:nth-child(3){animation-delay:.16s}body.ch3-ui #ch-result .ch-card>:nth-child(4){animation-delay:.24s}body.ch3-ui #ch-result .ch-card>:nth-child(5){animation-delay:.32s}
body.ch3-ui #ch-r-ico{width:92px;height:92px;margin:-4px auto 12px;display:grid!important;place-items:center;border-radius:50%;font-size:40px!important;line-height:1;background:radial-gradient(circle at 35% 28%,#fff6cf,#ffd36a 38%,#d38b16 78%,#9a5a06);box-shadow:0 14px 36px rgba(255,176,40,.45),inset 0 -6px 12px rgba(0,0,0,.25),inset 0 4px 8px rgba(255,255,255,.6);animation:ch3pop .7s .1s cubic-bezier(.34,1.56,.64,1) both!important}
body.ch3-ui #ch-r-ico{position:relative}
body.ch3-ui #ch-r-ico svg{width:70%;height:70%;display:block;overflow:visible}
body.ch3-ui #ch-r-ico svg.ch3-rays{position:absolute;inset:0;width:100%;height:100%;animation:ch3spin 12s linear infinite}
body.ch3-ui #ch-r-ico .ch3-mk{position:absolute;left:50%;top:50%;width:84%;height:84%;transform:translate(-50%,-52%);filter:drop-shadow(0 4px 4px rgba(0,0,0,.35))}
body.ch3-ui #ch-r-ico .ch3-fallen{transform:translate(-50%,-38%) rotate(90deg)}
body.ch3-ui #ch-r-ico .ch3-shadow{position:absolute;left:18%;right:18%;bottom:24%;height:8%;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(2px)}
body.ch3-ui #ch-r-ico .ch3-kn{width:62%;height:62%;transform:translate(-92%,-50%)}
body.ch3-ui #ch-r-ico .ch3-kn2{transform:translate(-8%,-50%) scaleX(-1)}
@keyframes ch3spin{to{transform:rotate(360deg)}}
body.ch3-ui:not(.ch3-kb) #ch-result .pf-btn:focus,body.ch3-ui:not(.ch3-kb) #ch-result .pf-btn:focus-visible{outline:none!important}
body.ch3-ui #ch-result[data-res=l] #ch-r-ico{background:radial-gradient(circle at 35% 28%,#e9eefb,#a9b4cc 45%,#5d6780);box-shadow:0 12px 30px rgba(0,0,0,.4),inset 0 -6px 12px rgba(0,0,0,.25)}
body.ch3-ui #ch-result[data-res=d] #ch-r-ico{background:radial-gradient(circle at 35% 28%,#e8fbff,#8fd8ea 45%,#2f7f96)}
body.ch3-ui #ch-r-title{font-size:30px!important;font-weight:900;letter-spacing:-.4px}
body.ch3-ui #ch-result[data-res=w] #ch-r-title{background:linear-gradient(180deg,#fff6d8,#ffc94a);-webkit-background-clip:text;background-clip:text;color:transparent!important}
body.ch3-ui #ch-result[data-res=l] #ch-r-title{color:#cfd6e6!important}
body.ch3-ui #ch-r-sub{font-size:14px!important;color:rgba(255,255,255,.72)!important;font-variant-numeric:tabular-nums}
body.ch3-ui #ch-result .ch-card>.flex{flex-direction:column-reverse!important;gap:8px}
body.ch3-ui #ch-result .ch-card .pf-btn{min-height:50px;border-radius:16px!important;font-weight:800;font-size:15px}
body.ch3-ui #ch-result .ch-card .pf-btn.primary{min-height:56px;font-size:17px;color:#fff!important;background:linear-gradient(180deg,#7182ff,#4f55e6)!important;border:0!important;box-shadow:0 12px 28px rgba(90,100,255,.4),inset 0 1px 0 rgba(255,255,255,.3)!important}
body.ch3-ui #ch-result[data-res=w] .ch-card .pf-btn.primary{background:linear-gradient(180deg,#ffd36a,#e0a020)!important;color:#2a1a05!important;text-shadow:none!important;box-shadow:0 12px 28px rgba(224,160,32,.4),inset 0 1px 0 rgba(255,255,255,.5)!important}
body.ch3-ui #ch-result[data-res=l] .ch-card .pf-btn.primary{background:linear-gradient(180deg,#5f6b86,#3f4860)!important;box-shadow:0 10px 24px rgba(0,0,0,.35)!important}
body.ch3-ui #ch-result[data-res=d] .ch-card .pf-btn.primary{background:linear-gradient(180deg,#4fb7cc,#2f7f96)!important;box-shadow:0 10px 24px rgba(47,127,150,.35)!important}
body.ch3-ui #ch-result .ch-card .pf-btn:not(.primary){background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.14)!important;color:#e6e9ff!important;box-shadow:none!important}
@keyframes ch3up{0%{transform:translateY(40px) scale(.96);opacity:0}100%{transform:none;opacity:1}}
@keyframes ch3in{0%{transform:translateY(12px);opacity:0}100%{transform:none;opacity:1}}
@keyframes ch3pop{0%{transform:scale(.3) rotate(-20deg);opacity:0}100%{transform:none;opacity:1}}
@media (max-width:520px){
 body.ch3-ui #ch-result.show{align-items:flex-end!important;padding:0 10px calc(10px + env(safe-area-inset-bottom,0px))!important}
 body.ch3-ui #ch-result .ch-card{max-width:none!important;border-radius:26px!important;padding:14px 16px 14px!important;display:grid;grid-template-columns:64px 1fr;column-gap:12px;align-items:center;text-align:left}
 body.ch3-ui #ch-r-ico{width:60px;height:60px;margin:0;grid-row:span 2}
 body.ch3-ui #ch-r-title{font-size:23px!important;margin:0!important}
 body.ch3-ui #ch-r-sub{margin:0!important}
 body.ch3-ui #ch-result .ch-card>.flex{grid-column:1/-1;margin-top:12px!important}
 body.ch3-ui #ch-result .ch-card>button{grid-column:1/-1;min-height:44px;margin-top:8px!important}
 body.ch3-ui #ch-result .ch-card .pf-btn{min-height:46px}
 body.ch3-ui #ch-result .ch-card .pf-btn.primary{min-height:52px}
}
@media (min-width:1100px){body.ch3-ui #ch-result.show{justify-content:flex-end!important;padding-right:var(--ch3-rp,24px)!important;background:linear-gradient(90deg,transparent 40%,rgba(3,5,10,.6))!important;backdrop-filter:none}body.ch3-ui #ch-result .ch-card{max-width:var(--ch3-rw,360px)!important}}
@media (prefers-reduced-motion:reduce){body.ch3-ui #ch-result .ch-card,body.ch3-ui #ch-result .ch-card>*,body.ch3-ui #ch-r-ico{animation:none!important}#view-chess.ch3-on .ch-clock.low,#view-chess.ch3-on .ch3-chip{animation:none}}
`;

    /* ---------- module state ---------- */
    let st = null, T = null, host = null, cb = null, tok = 0, ready = false, pending = null;
    let geos = null, mats = null, boardMat = null, frameMat = null, coordMat = null, tableMat = null, photos = null, ownTex = [], themeId = '', coordSide = -1;
    let recs = [], deads = [], tray = [], cur = null, introDone = false;
    let markCv, markCtx, markTex, chkMesh, chkRing, chkLight, selRing, thinkRing, hoverMesh, burst = null, motes = null, marks = [];
    let hoverSq = -1, time = 0, idle = 0, lastInput = 0, hitStop = 0, hintT = 1, mate = null, holdUntil = 0, uiOff = [];
    let azS, offA, offP, push, fit0 = { d: 20, tz: 0 }, fit45 = { d: 20, tz: 0 }, ptr = null, offs = [], phi = .5;
    const LIFT = .4, FW = .34, IN = 4.02, OH = 4 + FW, TRAY_Z = OH + .6, TRAY_Y = -.335, sqX = (sq) => (sq & 7) - 3.5, sqZ = (sq) => 3.5 - (sq >> 4);
    const tgt0 = { x: 0, z: 0 };
    let qd = null, qT = 0, userLandAt = 0, props = [], collars = null, imgCache = {}, kbMode = false;
    let rim = null, spot = null, spotS = null, trayOn = [false, false], trayGrp = [], fitT0 = null, fitT45 = null, chkLine = null, focusRing = null, focusSq = -1, dimT = -1;

    function mkTex(c) { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = Math.min(8, st.renderer.capabilities.getMaxAnisotropy()); return x; }
    function setTheme(id) {
        if (!THEMES[id]) id = 'walnut'; if (id === themeId) return; themeId = id;
        const t = THEMES[id], hi = st.tier === 'high', N = hi ? 1024 : st.tier === 'mid' ? 1024 : 512;
        const usePhoto = photos && ((t.photo === 1 && photos.wl && photos.wd) || (t.photo === 2 && photos.marble));
        if (boardMat.map) boardMat.map.dispose(); boardMat.map = mkTex(usePhoto ? photoSquares(id, N, photos) : squaresCanvas(id, N)); boardMat.roughness = t.rough; boardMat.needsUpdate = true;
        const fp = photos && (id === 'marble' ? photos.frMarble : photos.frWood);
        if (frameMat.map && !frameMat.map.userData.shared) frameMat.map.dispose();
        if (fp) { frameMat.map = fp.map; frameMat.normalMap = fp.normalMap || null; frameMat.roughnessMap = fp.roughnessMap || null; frameMat.color.setHex(t.frTint); frameMat.roughness = id === 'marble' ? .35 : .6; }
        else { const ft = mkTex(frameCanvas(id, hi ? 1024 : 512, OH)); ft.repeat.set(1 / (2 * OH), 1 / (2 * OH)); ft.offset.set(.5, .5); frameMat.map = ft; frameMat.normalMap = null; frameMat.roughnessMap = null; frameMat.color.setHex(0xffffff); frameMat.roughness = .4; }
        frameMat.needsUpdate = true; coordSide = -1; setCoords(cur && cur.flip ? 1 : 0);
    }
    function setCoords(side) {
        if (side === coordSide) return; coordSide = side;
        if (coordMat.map) coordMat.map.dispose(); coordMat.map = mkTex(coordCanvas(themeId || 'walnut', st.tier === 'low' ? 1024 : 2048, OH, IN, FW, side)); coordMat.needsUpdate = true;
    }

    function build() {
        T = W.THREE;
        const narrow = host.getBoundingClientRect().width < 520;
        phi = .66;
        st = G3.stage(host, { fov: 30, bg: 0x0b0d14, exposure: .95, envIntensity: .5, post: true, bloom: { strength: .15, radius: .45, threshold: .94 }, vignette: { offset: 1.05, darkness: 1.1 } });
        const cv = st.canvas; cv.classList.add('ch3-cv'); cv.style.zIndex = '2'; cv.setAttribute('aria-hidden', 'true');
        const sc = st.scene, lo = st.tier === 'low';
        sc.fog = new T.Fog(0x0b0d14, 30, 50);
        const hemi = new T.HemisphereLight(0xfff0dc, 0x1c140e, .35); sc.add(hemi);
        const key = new T.DirectionalLight(0xffe4c2, 2.2); key.position.set(-7, 11, 1.5);
        if (st.renderer.shadowMap.enabled) { key.castShadow = true; const s = key.shadow; s.mapSize.set(st.tier === 'high' ? 2048 : 1024, st.tier === 'high' ? 2048 : 1024); s.bias = -.0005; s.normalBias = .04; s.radius = 5; const c = s.camera; c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = 2; c.far = 30; }
        sc.add(key);
        rim = new T.DirectionalLight(0xfff0dc, 1.1); rim.position.set(0, 5, -7); sc.add(rim);
        if (!lo) {
            spot = new T.SpotLight(0xffd9a8, 1.3, 0, .62, 1, 0); spot.position.set(0, 13, 0); sc.add(spot); sc.add(spot.target); spotS = G3.spring(0, { k: 14, c: 7.5 });
            /* evening-study props at the table edge: a two-dial chess clock and a cup */
            const wood = new T.MeshPhysicalMaterial({ color: 0x3b2414, roughness: .35, clearcoat: .7 }), ivory = new T.MeshStandardMaterial({ color: 0xf3ead8, roughness: .4 }), brass = new T.MeshStandardMaterial({ color: 0xc9a050, metalness: .9, roughness: .3 });
            const clk = new T.Group(); const body = new T.Mesh(new T.RoundedBoxGeometry(2.4, 1.0, .9, 3, .12), wood); body.position.y = .5; clk.add(body);
            for (const x of [-.55, .55]) { const f = new T.Mesh(new T.CircleGeometry(.36, 32), ivory); f.position.set(x, .55, .455); clk.add(f); const r = new T.Mesh(new T.TorusGeometry(.37, .035, 8, 32), brass); r.position.copy(f.position); clk.add(r); const b = new T.Mesh(new T.CylinderGeometry(.09, .09, .16, 16), brass); b.position.set(x, 1.08, 0); clk.add(b); }
            clk.position.set(-7.4, -.4, -2.6); clk.rotation.y = .5; props.push(clk); clk.traverse((o) => { o.castShadow = st.tier === 'high'; }); sc.add(clk);
            const cup = new T.Mesh(new T.LatheGeometry([[0, 0], [.42, 0], [.46, .05], [.5, .7], [.52, .9], [.49, .9], [.45, .1], [0, .1]].map((q) => new T.Vector2(q[0], q[1])), 32), ivory); cup.position.set(7.4, -.4, -3.2); sc.add(cup); props.push(cup);
        }
        // table
        tableMat = new T.MeshStandardMaterial({ color: 0x8a6a52, roughness: .7 });
        const table = new T.Mesh(new T.PlaneGeometry(70, 70), tableMat); table.rotation.x = -Math.PI / 2; table.position.y = -.4; table.receiveShadow = true; sc.add(table);
        // board
        boardMat = new T.MeshPhysicalMaterial({ roughness: .46, clearcoat: .28, clearcoatRoughness: .3 });
        const top = new T.Mesh(new T.PlaneGeometry(8, 8), boardMat); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; sc.add(top);
        const core = new T.Mesh(new T.BoxGeometry(8.06, .3, 8.06), new T.MeshStandardMaterial({ color: 0x1a120c, roughness: .8 })); core.position.y = -.156; if (!lo) sc.add(core);
        frameMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .5, clearcoat: .5, clearcoatRoughness: .22 });
        {
            const s = .06, o = OH - s, h = IN + s, shp = new T.Shape(); shp.moveTo(-o, -o); shp.lineTo(o, -o); shp.lineTo(o, o); shp.lineTo(-o, o); shp.closePath();
            const hole = new T.Path(); hole.moveTo(-h, -h); hole.lineTo(-h, h); hole.lineTo(h, h); hole.lineTo(h, -h); hole.closePath(); shp.holes.push(hole);
            const fg = new T.ExtrudeGeometry(shp, { depth: .32, bevelEnabled: true, bevelThickness: .05, bevelSize: s, bevelSegments: 5, curveSegments: 1 });
            fg.rotateX(-Math.PI / 2); const fr = new T.Mesh(fg, frameMat); fr.position.y = .035 - .37; fr.castShadow = !lo; fr.receiveShadow = true; sc.add(fr);
        }
        coordMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
        { const p = new T.Mesh(new T.PlaneGeometry(2 * OH, 2 * OH), coordMat); p.rotation.x = -Math.PI / 2; p.position.y = .037; p.renderOrder = 2; sc.add(p); }
        // felt trays for captured pieces, in front of each player
        { const fm = new T.MeshStandardMaterial({ color: 0x2e634b, roughness: .95 }), rm = new T.MeshPhysicalMaterial({ color: 0x5a3a22, roughness: .45, clearcoat: .5 });
            for (const z of [-TRAY_Z, TRAY_Z]) { const g = new T.Group(); const rimG = new T.Mesh(new T.RoundedBoxGeometry(8.9, .07, .8, 2, .03), rm); rimG.position.set(0, -.385, 0); rimG.receiveShadow = true; if (!lo) g.add(rimG); const f = new T.Mesh(new T.PlaneGeometry(8.7, .64), fm); f.rotation.x = -Math.PI / 2; f.position.set(0, TRAY_Y - .002, 0); f.receiveShadow = true; g.add(f); g.position.z = z; sc.add(g); trayGrp.push(g); } }
        // marks overlay (last move, selection, hint arrow)
        markCv = D.createElement('canvas'); markCv.width = markCv.height = 512; markCtx = markCv.getContext('2d');
        markTex = new T.CanvasTexture(markCv); markTex.colorSpace = T.SRGBColorSpace;
        { const p = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); p.rotation.x = -Math.PI / 2; p.position.y = .004; p.renderOrder = 2; sc.add(p); }
        const flat = (geo, mat, y, ro) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = ro || 3; m.visible = false; sc.add(m); return m; };
        const add = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }, o || {}));
        { const x = new T.CanvasTexture(radialCanvas('chk', [[0, 'rgba(255,70,60,1)'], [.4, 'rgba(235,20,20,.65)'], [1, 'rgba(160,0,0,0)']])); x.colorSpace = T.SRGBColorSpace; chkMesh = flat(new T.PlaneGeometry(1.5, 1.5), add(0xffffff, { map: x }), .008); }
        chkRing = flat(new T.RingGeometry(.4, .47, 64), add(0xff3b3b), .012, 4);
        chkLight = new T.PointLight(0xff3030, 0, 3.2, 2); sc.add(chkLight);
        selRing = flat(new T.RingGeometry(.38, .47, 64), add(0xffd27a, { opacity: .9 }), .011, 4);
        focusRing = flat(new T.RingGeometry(.42, .49, 4, 1, Math.PI / 4), add(0x5ee0ff, { opacity: .95 }), .013, 5);
        thinkRing = flat(new T.RingGeometry(.36, .46, 64), add(0x8fa2ff, { opacity: .6 }), .011, 4);
        hoverMesh = flat(new T.PlaneGeometry(.98, .98), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, toneMapped: false }), .006);
        burst = flat(new T.RingGeometry(.3, .38, 64), add(0xffcf5a), .02, 5);
        {   /* legal targets: cream dot in a dark halo (reads on light and dark squares); captures: teal ring in a halo */
            const dotT = new T.CanvasTexture(radialCanvas('dot2', [[0, 'rgba(243,234,216,.95)'], [.66, 'rgba(243,234,216,.92)'], [.72, 'rgba(0,0,0,.5)'], [.92, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]));
            const ringC = (() => { if (canv.ring2) return canv.ring2; const c = D.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineWidth = 34; g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = 20; g.strokeStyle = '#3fa796'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); return (canv.ring2 = c); })();
            const ringT = new T.CanvasTexture(ringC); dotT.colorSpace = ringT.colorSpace = T.SRGBColorSpace;
            const dg = new T.PlaneGeometry(.48, .48), rg = new T.PlaneGeometry(1.04, 1.04);
            for (let i = 0; i < 28; i++) { const m = flat(dg, new T.MeshBasicMaterial({ map: dotT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), .007, 3); marks.push({ m, dg, rg, dotT, ringT, t: 0, delay: 0, max: 1, sq: -1 }); }
        }
        if (!lo && !REDUCED) {
            const n = 40, g = new T.BufferGeometry(), P = new Float32Array(n * 3), S = []; for (let i = 0; i < n; i++) { S.push(Math.random() * 8 - 4, 1 + Math.random() * 3, Math.random() * 8 - 4, Math.random() * 6.28); P[i * 3] = S[i * 4]; P[i * 3 + 1] = S[i * 4 + 1]; P[i * 3 + 2] = S[i * 4 + 2]; }
            g.setAttribute('position', new T.BufferAttribute(P, 3)); const pm = new T.PointsMaterial({ color: 0xffe6b8, size: .035, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending });
            motes = { pts: new T.Points(g, pm), P, S, n }; motes.pts.frustumCulled = false; sc.add(motes.pts);
        }
        // pieces
        geos = buildGeos(T, lo ? 16 : st.tier === 'mid' ? 24 : 40, st.tier !== 'high');
        const gt = new T.CanvasTexture(grainCanvas()); gt.colorSpace = T.SRGBColorSpace; gt.wrapS = gt.wrapT = T.RepeatWrapping;
        const blobT = new T.CanvasTexture(radialCanvas('blob', [[0, 'rgba(0,0,0,.95)'], [.35, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']], 64));
        mats = {
            w: new T.MeshPhysicalMaterial({ color: 0xf6efe2, map: gt, roughness: .32, clearcoat: .6, clearcoatRoughness: .15, sheen: .2, sheenColor: new T.Color(0xfff2da), sheenRoughness: .6 }),
            b: new T.MeshPhysicalMaterial({ color: 0x33261e, map: gt, roughness: .24, clearcoat: .85, clearcoatRoughness: .08 }),
            dark: new T.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .8 }),
            blob: new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, toneMapped: false, opacity: lo ? .7 : .5 }),
            blobGeo: new T.PlaneGeometry(1, 1)
        };
        {   /* a thin felt collar under every base separates the piece from its square (one instanced draw) */
            const cg = new T.TorusGeometry(1, .075, lo ? 3 : 4, lo ? 14 : 28); cg.rotateX(Math.PI / 2);
            collars = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ color: 0x2f5a42, roughness: 1 }), 48); collars.count = 0; collars.frustumCulled = false; sc.add(collars);
        }
        mats.wS = mats.w.clone(); mats.bS = mats.b.clone(); for (const m of [mats.wS, mats.bS]) { m.emissive = new T.Color(0x8a5a10); m.emissiveIntensity = .45; }
        mats.bT = mats.b.clone(); mats.bT.emissive = new T.Color(0x6a5a46); mats.bT.emissiveIntensity = .35;
        mats.wBase = mats.w.color.clone(); mats.bBase = mats.b.color.clone();
        setTheme(LSget('lr_ch_theme') || 'walnut');
        azS = G3.spring(0, { k: 30, c: 11 }); offA = G3.spring(0, { k: 60, c: 15 }); offP = G3.spring(0, { k: 60, c: 15 }); push = G3.spring(0, { k: 26, c: 10 });
        st.onResize = () => { fit(true); wake(); }; fit(true);
        st.add(tick);
        const on = (t, f) => { cv.addEventListener(t, f); offs.push(() => cv.removeEventListener(t, f)); };
        on('pointerdown', pDown); on('pointermove', pMove); on('pointerup', pUp); on('pointercancel', pUp); on('contextmenu', (e) => e.preventDefault());
        host.classList.add('c3');
        ready = true;
        if (pending) { const p = pending; pending = null; apply(p, false); } else wake();
        upgrade();
    }
    /* real light and real materials arrive a moment later (photo environment + CC0 PBR wood/marble); the board works without them */
    function upgrade() {
        const my = tok;
        G3.env(st, 'studio', { intensity: .6, rotation: 1.2 }).then((ok) => { if (my === tok && ok) wake(); }).catch(() => { });
        const want = [G3.pbr(T, 'wood_light'), G3.pbr(T, 'wood_dark'), G3.pbr(T, 'marble_white'), G3.pbr(T, 'wood_dark', { repeat: [.24, .24] }), G3.pbr(T, 'marble_white', { repeat: [.2, .2] }), G3.pbr(T, 'wood_dark', { repeat: [7, 7] })];
        Promise.all(want.map((p) => p.catch(() => null))).then((r) => {
            const all = []; r.forEach((x) => { if (x) for (const k in x) all.push(x[k]); });
            if (my !== tok || !st) { all.forEach((t) => t.dispose()); return; }
            ownTex.push(...all);
            const img = (x) => x && x.map && x.map.image && x.map.image.width ? x.map.image : null;
            photos = { wl: img(r[0]), wd: img(r[1]), marble: img(r[2]), frWood: r[3], frMarble: r[4] };
            [r[3], r[4]].forEach((x) => { if (x) for (const k in x) x[k].userData.shared = true; });
            if (r[5]) { Object.assign(tableMat, { map: r[5].map, normalMap: r[5].normalMap || null, roughnessMap: r[5].roughnessMap || null }); tableMat.color.setHex(0xa07e66); tableMat.roughness = .8; tableMat.needsUpdate = true; }
            const id = themeId; themeId = ''; setTheme(id); wake();
        });
    }

    /* ---------- camera ---------- */
    function camAt(c, az, po, d, tz, ox, oz) {
        const co = Math.cos(az), si = Math.sin(az), tx = tz * si + (ox || 0), tzz = tz * co + (oz || 0);
        c.position.set(tx + d * Math.sin(po) * si, d * Math.cos(po), tzz + d * Math.sin(po) * co); tgt0.x = tx; tgt0.z = tzz; c.lookAt(tx, 0, tzz); c.updateMatrixWorld(); c.updateProjectionMatrix();
    }
    function solve(az) {
        const cam = st.camera.clone(), P = [], v = new T.Vector3();
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { P.push([sx * OH, .04, sz * OH], [sx * OH, -.4, sz * OH], [sx * 3.5, 1.4, sz * 3.5], [sx * OH, 1.0, sz * OH]); P.push([sx * 4.45, -.38, sz * (TRAY_Z + .42)], [sx * 4.1, .75, sz * TRAY_Z]); }
        let d = 20, tz = 0;
        for (let it = 0; it < 60; it++) {
            camAt(cam, az, phi, d, tz); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
            for (const p of P) { v.set(p[0], p[1], p[2]).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
            const s = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .975; d *= Math.pow(s, .85); tz -= (y0 + y1) / 2 * 1.8;
        }
        return { d, tz };
    }
    function fit(now) { fitT0 = solve(0); fitT45 = solve(Math.PI / 4); if (now) { fit0 = Object.assign({}, fitT0); fit45 = Object.assign({}, fitT45); } st.scene.fog.near = fitT0.d + 7; st.scene.fog.far = fitT0.d + 30; placeCam(); }
    function stepFit(dt) { if (!fitT0) return false; const k = Math.min(1, dt * 7); let b = false; for (const [c, t] of [[fit0, fitT0], [fit45, fitT45]]) { c.d += (t.d - c.d) * k; c.tz += (t.tz - c.tz) * k; if (Math.abs(t.d - c.d) > .01) b = true; } return b; }
    function placeCam() {
        const az = azS.x, k = Math.abs(Math.sin(2 * az)), d0 = fit0.d + (fit45.d - fit0.d) * k, tz = fit0.tz + (fit45.tz - fit0.tz) * k;
        const breath = REDUCED ? 0 : Math.sin(time * .785) * .007 * Math.max(0, 1 - Math.max(0, time - lastInput - 9) / 3);
        let ox = 0, oz = 0, pd = 1, tilt = 0; const p = push.x; if (p > .0005 && mate) { ox = mate.kx * .1 * p; oz = mate.kz * .1 * p; pd = 1 - .08 * p; tilt = -.06 * p; }
        if (rim) rim.position.set(-7 * Math.sin(az), 5, -7 * Math.cos(az));
        camAt(st.camera, az + offA.x + breath, phi + offP.x + tilt - .07 * Math.sin(Math.min(Math.PI, Math.abs(az % Math.PI))), d0 * pd, tz, ox, oz);
    }

    /* ---------- pieces ---------- */
    function setType(r, code) {
        const ty = code & 7, col = code >> 3;
        r.body.geometry = geos.G[ty]; if (!r.fade) r.body.material = mats[col ? 'b' : 'w'];
        if (r.dark) { r.ct.remove(r.dark); r.dark = null; }
        if (geos.DARK[ty]) { r.dark = new T.Mesh(geos.DARK[ty], mats.dark); r.ct.add(r.dark); }
        r.g.rotation.y = ty === 2 ? (col ? -(Math.PI - .38) : .38) : 0;
        r.code = code; r.bs = ty === 6 || ty === 5 ? 1.0 : ty === 1 ? .82 : .92;
    }
    function spawn(sq, code, delay, drop) {
        const g = new T.Group(), pv = new T.Group(), ct = new T.Group(), body = new T.Mesh(geos.G[1], mats.w);
        body.castShadow = st.tier !== 'low'; body.receiveShadow = false; ct.add(body); pv.add(ct); g.add(pv);
        const blob = new T.Mesh(mats.blobGeo, mats.blob); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 1;
        const r = { g, pv, ct, body, blob, dark: null, code: 0, sq, sx: G3.spring(sqX(sq), { k: 170, c: 22 }), sz: G3.spring(sqZ(sq), { k: 170, c: 22 }), ly: G3.spring(0, G3.M.springs.bouncy), sqz: G3.spring(1, { k: 420, c: 16 }), pop: G3.spring(1, { k: 300, c: 18 }), arc: null, delay: delay || 0, drag: false, dx: 0, dz: 0, swap: 0, topple: null, ax: null };
        r.ly.k = 260; r.ly.c = 15;
        body.userData.rec = r; setType(r, code);
        if (drop && !REDUCED) { r.ly.x = 1.1; r.ly.to(0); g.visible = r.delay <= 0; }
        else if (!REDUCED && delay !== -1) { r.pop.x = .2; r.pop.to(1); }
        g.position.set(sqX(sq), 0, sqZ(sq));
        st.scene.add(g); st.scene.add(blob); return r;
    }
    function moveTo(r, sq, code) {
        const x1 = sqX(sq), z1 = sqZ(sq), x0 = r.g.position.x, z0 = r.g.position.z, y0 = Math.max(0, r.g.position.y), dist = Math.hypot(x1 - x0, z1 - z0);
        r.sq = sq; if (code !== r.code) r.swap = code;
        if (REDUCED || dist < .02) { r.arc = null; r.sx.set(x1); r.sz.set(z1); r.ly.to(0); if (r.swap) land(r); return; }
        const kn = (r.code & 7) === 2 && dist > 1.2;
        r.arc = { x0, z0, y0, x1, z1, t: 0, dur: Math.min(.6, Math.max(.3, .26 + dist * .05)), h: kn ? .6 + dist * .06 : Math.min(.5, .1 + dist * .04) };
        { const G = game(); if (G && (code >> 3) === G.color) userLandAt = performance.now() + r.arc.dur * 1000; }
        r.ly.set(0);
    }
    function land(r) {
        if (r.swap) { setType(r, r.swap); r.swap = 0; r.pop.x = .5; r.pop.to(1); if (!REDUCED) G3.fx.sparks(st, { x: r.g.position.x, y: .5, z: r.g.position.z }, 0xffe08a, 30); }
        if (!REDUCED) { r.sqz.x = .92; r.sqz.v = -1.2; if ((r.code & 7) !== 1) dust(r.g.position.x, r.g.position.z, 1); }
        if (r.onLand) { const f = r.onLand; r.onLand = null; f(); }
    }
    const dusts = [];
    function dust(x, z, s) {
        if (REDUCED || !st) return; let d = dusts.find((o) => !o.on);
        if (!d) { if (dusts.length > 6) return; const m = new T.Mesh(new T.RingGeometry(.28, .4, 48), new T.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; st.scene.add(m); d = { m }; dusts.push(d); }
        d.on = true; d.t = 0; d.s = s; d.m.visible = true; d.m.position.set(x, .009, z);
    }
    function fade(r) { r.body.material = r.body.material.clone(); r.body.material.transparent = true; r.fade = true; deads.push({ r, t: 0 }); }
    function stepDead(o, dt) {
        const r = o.r, g = r.g; o.t += dt; const f = Math.max(0, 1 - o.t / .3);
        r.body.material.opacity = f; g.scale.setScalar(Math.max(.01, (.6 + .4 * f) * (r.ts || 1))); r.blob.visible = false; if (r.dark) r.dark.visible = f > .5;
        if (o.t < .3) return true;
        st.scene.remove(g); st.scene.remove(r.blob); r.body.material.dispose(); return false;
    }
    const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeO = (t) => 1 - Math.pow(1 - t, 3);
    function shadowAt(r, x, y, z, base, s) { const hy = Math.max(0, y - base); r.blob.position.set(x, base + .003, z); const bs = r.bs * (1 + hy * .55) * s; r.blob.scale.set(bs, bs, 1); r.blob.visible = r.g.visible; }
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
            if (cur && cur.sel === r.sq && !REDUCED) { y += Math.sin(time * 5.2) * .03 * Math.min(1, r.ly.x / LIFT); busy = true; }
        }
        const s = r.sqz.step(dt), pp = r.pop.step(dt); busy = busy || !r.sqz.rest || !r.pop.rest;
        g.position.set(x, Math.max(-.02, y), z);
        const isSel = !!(cur && cur.sel === r.sq && !r.arc && !r.inTray), sel = isSel ? 1.1 : 1, xz = 1 + (1 - s) * .45;
        if (!r.fade) { const want = mats[(r.code >> 3 ? 'b' : 'w') + (isSel ? 'S' : '')]; if (r.body.material !== want) r.body.material = want; }
        if (isSel && r.selT == null) r.selT = time; if (!isSel) r.selT = null;
        if (r.shud != null) { r.shud += dt; r.ct.rotation.z = .105 * Math.sin(r.shud * 28) * Math.max(0, 1 - r.shud / .55); if (r.shud > .55) { r.shud = null; r.ct.rotation.z = 0; } busy = true; }
        g.scale.set(pp * sel * xz, pp * sel * s, pp * sel * xz);
        if (!lean && r.selT != null && !REDUCED) { const t = time - r.selT; lean = .052 * Math.sin(t * 9) * Math.exp(-t * 3); la = Math.PI / 2; if (t < 1.5) busy = true; }
        if (lean) { g.rotation.x = -Math.cos(la) * lean; g.rotation.z = Math.sin(la) * lean; } else if (g.rotation.x || g.rotation.z) { g.rotation.x = 0; g.rotation.z = 0; }
        if (r.topple) busy = stepTopple(r, dt) || busy;
        shadowAt(r, x, y, z, 0, pp);
        return busy;
    }
    /* the mated king tips over on the edge of its base, bounces once and lies still */
    function stepTopple(r, dt) {
        const o = r.topple; o.t += dt; const t = o.t; let a;
        const A = o.amax || 1.36; if (t < .55) a = A * Math.pow(t / .55, 2.2); else a = A - .14 * (A / 1.36) * Math.sin((t - .55) * 13) * Math.exp(-(t - .55) * 7);
        if (!o.hit && t >= .55) { o.hit = true; G3.sfx.thud(); G3.buzz(30); st.shake(.12); dust(r.g.position.x + o.wx * .7, r.g.position.z + o.wz * .7, 1.3); }
        r.pv.quaternion.setFromAxisAngle(o.axis, a);
        return t < 1.4;
    }
    function untopple(r) { if (r.fade) { r.body.material.dispose(); r.fade = false; r.body.material = mats[r.code >> 3 ? 'b' : 'w']; } r.topple = null; r.pv.quaternion.identity(); r.pv.position.set(0, 0, 0); r.ct.position.set(0, 0, 0); }
    function stepTray(r, dt) {
        const g = r.g; let busy = false;
        if (r.fly) {
            const f = r.fly;
            if (f.delay > 0) { f.delay -= dt; shadowAt(r, g.position.x, g.position.y, g.position.z, 0, 1); return true; }
            if (!f.hit) { f.hit = true; f.x0 = g.position.x; f.z0 = g.position.z; impact(g.position.x, g.position.z); }
            f.t += dt; const q = Math.min(1, f.t / .18), e = easeIO(q), ez = Math.sign(r.tz) * (OH + .1);
            if (q < 1) { const sc = 1 - .3 * e, z = f.z0 + (ez - f.z0) * e; g.scale.setScalar(sc); g.position.set(f.x0, Math.sin(Math.PI * q) * .35, z); g.rotation.x = Math.sign(r.tz) * .25 * Math.sin(Math.PI * q); shadowAt(r, f.x0, g.position.y, z, 0, sc); return true; }
            r.fly = null; g.rotation.set(0, g.rotation.y, 0); r.sx.set(r.tx); r.sz.set(r.tz); r.pop.x = .3; r.pop.v = 4; r.pop.to(1); r.sqz.x = .85; r.sqz.v = -1; G3.sfx.tap && G3.sfx.tap(); return true;
        }
        if (r.delay > 0) { r.delay -= dt; if (r.delay > 0) return true; g.visible = true; }
        r.sx.to(r.tx); r.sz.to(r.tz); const x = r.sx.step(dt), z = r.sz.step(dt), s = r.sqz.step(dt), pp = r.pop.step(dt);
        busy = !r.sx.rest || !r.sz.rest || !r.sqz.rest || !r.pop.rest;
        r.ts = .75; if (!r.fade) { const want = r.code >> 3 ? mats.bT : mats.w; if (r.body.material !== want) r.body.material = want; } g.position.set(x, TRAY_Y, z); g.scale.set(r.ts * pp, r.ts * pp * s, r.ts * pp);
        shadowAt(r, x, TRAY_Y, z, TRAY_Y, r.ts * pp);
        return busy;
    }
    /* impact of a capture: hit-stop, shake, sparks, haptic */
    function impact(x, z) {
        if (REDUCED) return; hitStop = .06; st.shake(.12); G3.buzz(16);
        G3.fx.sparks(st, { x, y: .35, z }, 0xffd9a0, st.tier === 'low' ? 14 : 30);
    }

    /* ---------- marks ---------- */
    function drawMarks() {
        const c = markCtx, S = 64; c.clearRect(0, 0, 512, 512);
        const xy = (sq) => [(sq & 7) * S, (7 - (sq >> 4)) * S];
        const soft = (sq, col, edge) => { const p = xy(sq); c.fillStyle = col; c.fillRect(p[0], p[1], S, S); c.save(); c.strokeStyle = edge; c.lineWidth = 6; c.shadowColor = edge; c.shadowBlur = 8; c.strokeRect(p[0] + 3, p[1] + 3, S - 6, S - 6); c.restore(); };
        if (cur.last) cur.last.forEach((q) => soft(q, 'rgba(255,214,90,.36)', 'rgba(255,222,120,.55)'));
        if (chkLine && chkLine.t < .6) { const a = xy(chkLine.f), b = xy(chkLine.k), al = 1 - chkLine.t / .6; c.save(); c.globalAlpha = al; c.strokeStyle = '#ff3b3b'; c.lineWidth = 5; c.lineCap = 'round'; c.shadowColor = '#ff2020'; c.shadowBlur = 10; c.beginPath(); c.moveTo(a[0] + S / 2, a[1] + S / 2); c.lineTo(b[0] + S / 2, b[1] + S / 2); c.stroke(); c.restore(); }
        if (cur.hint && hintT > 0) {
            const a = xy(cur.hint[0]), b = xy(cur.hint[1]), ax = a[0] + S / 2, ay = a[1] + S / 2, bx = b[0] + S / 2, by = b[1] + S / 2, k = easeO(Math.min(1, hintT));
            const ex = ax + (bx - ax) * k, ey = ay + (by - ay) * k, an = Math.atan2(by - ay, bx - ax), hl = S * .34;
            c.save(); c.globalAlpha = .9; c.strokeStyle = '#2f9bff'; c.fillStyle = '#2f9bff'; c.lineWidth = S * .17; c.lineCap = 'round'; c.shadowColor = 'rgba(47,155,255,.8)'; c.shadowBlur = 10;
            c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex - Math.cos(an) * hl * .6, ey - Math.sin(an) * hl * .6); c.stroke();
            c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - Math.cos(an - .5) * hl, ey - Math.sin(an - .5) * hl); c.lineTo(ex - Math.cos(an + .5) * hl, ey - Math.sin(an + .5) * hl); c.closePath(); c.fill(); c.restore();
        }
        markTex.needsUpdate = true;
    }
    function setTargets() {
        const from = cur.sel;
        for (let i = 0; i < marks.length; i++) {
            const k = marks[i], q = cur.targets[i];
            if (q == null) { k.m.visible = false; k.t = 0; continue; }
            const cap = !!cur.b[q]; k.m.geometry = cap ? k.rg : k.dg; k.m.material.map = cap ? k.ringT : k.dotT; k.m.material.depthTest = cap; k.m.renderOrder = cap ? 3 : 6; k.max = cap ? .95 : .9; k.sq = q; k.m.scale.setScalar(1); k.m.position.set(sqX(q), .007, sqZ(q));
            k.delay = from >= 0 ? Math.hypot(sqX(q) - sqX(from), sqZ(q) - sqZ(from)) * .035 : 0; k.t = 0; k.m.material.opacity = REDUCED ? k.max : 0; k.m.visible = true;
        }
    }

    /* ---------- state -> scene ---------- */
    function snap(s) { return { b: Array.prototype.slice.call(s.b, 0, 128), flip: !!s.flip, sel: s.sel == null ? -1 : s.sel, targets: (s.targets || []).slice(), last: s.last ? s.last.slice() : null, chk: s.chk == null ? -1 : s.chk, hint: s.hint ? s.hint.slice() : null }; }
    const VAL_ORDER = [5, 4, 3, 2, 1], START = [0, 8, 2, 2, 2, 1, 1];
    let base = null;
    function apply(s, anim) {
        const prev = cur; cur = s; setTheme(LSget('lr_ch_theme') || 'walnut');
        if (!prev) { azS.set(s.flip ? Math.PI : 0); setCoords(s.flip ? 1 : 0); } else { azS.to(s.flip ? Math.PI : 0); if (prev.flip !== s.flip) push.to(0); }
        const nb = s.b, bySq = new Map(), used = new Set(), at = new Map(), caps = []; recs.forEach((r) => bySq.set(r.sq, r));
        const intro = !introDone && !recs.length; introDone = true;
        let mover = null;
        if (anim && s.last) {
            const f = s.last[0], t = s.last[1], r = bySq.get(f), nc = nb[t];
            if (r && !nb[f] && nc && (nc >> 3) === (r.code >> 3)) { mover = r; const cap = bySq.get(t); if (cap && cap !== r) { used.add(cap); caps.push(cap); } used.add(r); at.set(t, r); moveTo(r, t, nc); }
        }
        for (const r of recs) { if (used.has(r)) continue; if (nb[r.sq] && nb[r.sq] === r.code && !at.has(r.sq)) { used.add(r); at.set(r.sq, r); if (!r.arc && !r.drag) { r.sx.to(sqX(r.sq)); r.sz.to(sqZ(r.sq)); } } }
        const free = recs.filter((r) => !used.has(r));
        for (let rk = 0; rk < 8; rk++) for (let f = 0; f < 8; f++) {
            const sq = rk * 16 + f, code = nb[sq]; if (!code || at.has(sq)) continue;
            let best = null, bd = 1e9; for (const r of free) if (r.code === code) { const d = Math.abs((r.sq >> 4) - rk) + Math.abs((r.sq & 7) - f); if (d < bd) { bd = d; best = r; } }
            if (best) { free.splice(free.indexOf(best), 1); moveTo(best, sq, code); at.set(sq, best); }
            else at.set(sq, spawn(sq, code, intro ? .05 + (rk < 4 ? rk : 7 - rk) * .07 + f * .012 : 0, intro));
        }
        for (const r of free) { if (anim && mover) caps.push(r); else fade(r); }
        recs = Array.from(at.values());
        syncTray(nb, caps, mover);
        for (const r of recs) if (!r.arc && !r.topple) r.ly.to(r.sq === s.sel ? LIFT : 0);
        if (!prev || prev.sel !== s.sel || String(prev.targets) !== String(s.targets)) setTargets();
        if (!prev || String(prev.hint) !== String(s.hint)) hintT = s.hint ? (REDUCED ? 1 : 0) : 1;
        drawMarks();
        if (s.sel >= 0) { selRing.visible = true; selRing.position.set(sqX(s.sel), .011, sqZ(s.sel)); selRing.scale.setScalar(.6); } else selRing.visible = false;
        hoverSq = -1; hoverMesh.visible = false;
        const newChk = s.chk >= 0 && (!prev || prev.chk !== s.chk);
        const showChk = () => { if (cur !== s) return; chkMesh.visible = chkRing.visible = s.chk >= 0; if (s.chk >= 0) { chkMesh.position.set(sqX(s.chk), .008, sqZ(s.chk)); chkRing.position.set(sqX(s.chk), .012, sqZ(s.chk)); chkLight.position.set(sqX(s.chk), 1.6, sqZ(s.chk)); } else chkLight.intensity = 0; wake(); };
        const late = newChk && anim && mover && mover.arc;
        if (late) { chkMesh.visible = chkRing.visible = false; chkLight.intensity = 0; } else showChk();
        if (newChk && anim) {
            const kr = at.get(s.chk), fire = () => { showChk(); if (cur !== s || REDUCED) return; st.shake(.15); G3.buzz([18, 40, 18]); if (kr) kr.shud = 0; if (s.last) chkLine = { f: s.last[1], k: s.chk, t: 0 }; const G = game(); chip(G && G.over ? 'CHECKMATE' : 'CHECK', s.chk); };
            if (late) mover.onLand = fire; else fire();
        }
        checkMate(s, mover);
        if (spotS) { const G = game(), v = G && G.pos ? (G.pos.side ? -2.2 : 2.2) : 0; if (REDUCED) spotS.set(v); else spotS.to(v); }
        a11ySync(s, anim, prev);
        wake();
    }
    /* captured pieces line up in the felt tray in front of the player who took them, most valuable first */
    function syncTray(nb, caps, mover) {
        const cnt = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]];
        for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = nb[s]; if (p) cnt[p >> 3][p & 7]++; }
        /* a position set from a FEN (no last move) starts with an empty tray; a game loaded mid-way shows what is missing from the full set */
        if (!base || (!cur.last && !caps.length)) base = cnt.map((c) => c.map((n, ty) => cur.last ? START[ty] : Math.min(START[ty], n)));
        const pool = tray.slice(), keep = [];
        for (const col of [0, 1]) {
            let i = 0; const z = col ? TRAY_Z : -TRAY_Z;
            for (const ty of VAL_ORDER) {
                const n = Math.max(0, base[col][ty] - cnt[col][ty]);
                for (let j = 0; j < n; j++, i++) {
                    const code = (col << 3) | ty, x = -3.9 + i * .55;
                    let r = pool.find((o) => o.code === code); if (r) pool.splice(pool.indexOf(r), 1);
                    else { r = caps.find((o) => o.code === code); if (r) { caps.splice(caps.indexOf(r), 1); if (!REDUCED) { r.fly = { t: 0, dur: .62, delay: mover && mover.arc ? mover.arc.dur * .8 : 0, sx: (Math.random() - .5) * 7, sz: (Math.random() - .5) * 7 }; if (r.arc) r.arc = null; } r.g.rotation.y = r.g.rotation.y; } }
                    if (!r) { r = spawn(0, code, -1, false); r.pop.x = REDUCED ? 1 : .2; r.pop.to(1); r.sx.set(x); r.sz.set(z); }
                    if (r.topple) untopple(r);
                    r.tx = x; r.tz = z; r.inTray = true; if (r.fly == null && REDUCED) { r.sx.set(x); r.sz.set(z); } keep.push(r);
                }
            }
        }
        pool.forEach(fade); caps.forEach(fade); tray = keep;

    }
    function checkMate(s, mover) {
        const G = game(), over = G && G.over;
        if (over && over.reason === 'Checkmate' && s.chk >= 0 && !mate) {
            const k = recs.find((r) => r.sq === s.chk); if (!k) return;
            const mx = mover ? sqX(mover.sq) : k.g.position.x, mz = mover ? sqZ(mover.sq) : k.g.position.z - 1;
            /* fall into open space: score the four directions by free squares (off the board counts as free), prefer toward the camera */
            const kf = s.chk & 7, kr0 = s.chk >> 4, cx = Math.sin(azS.target), cz = Math.cos(azS.target); let best = null, bs = -1e9, wx = 0, wz = 1, amax = 1.36;
            for (const [df, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const free = (n) => { const f = kf + df * n, r = kr0 + dr * n; return f < 0 || f > 7 || r < 0 || r > 7 || !s.b[r * 16 + f]; };
                const dx = df, dz = -dr, sc = (free(1) ? 10 : 0) + (free(2) ? 4 : 0) + (dx * cx + dz * cz) * 1.5;
                if (sc > bs) { bs = sc; best = [dx, dz, free(1)]; }
            }
            wx = best[0]; wz = best[1]; if (!best[2]) amax = .5;
            const win = over.winner === G.color, delay = (mover && mover.arc ? mover.arc.dur : 0) + .35;
            mate = { k, kx: sqX(s.chk), kz: sqZ(s.chk), win, t: -delay, started: false, wx, wz, amax };
            holdUntil = performance.now() + (delay + 1.6) * 1000;
        } else if (mate && !(over && over.reason === 'Checkmate')) {
            if (mate.k.topple) untopple(mate.k); mate = null; push.to(0); holdUntil = 0; burst.visible = false;
        }
    }
    function stepMate(dt) {
        const m = mate; if (!m) return false; m.t += dt;
        if (m.t < 0) return true;
        if (!m.started) {
            m.started = true; const r = m.k;
            if (!REDUCED) {
                const ry = r.g.rotation.y, c = Math.cos(-ry), s = Math.sin(-ry), lx = m.wx * c + m.wz * s, lz = -m.wx * s + m.wz * c, e = .3;
                r.pv.position.set(lx * e, 0, lz * e); r.ct.position.set(-lx * e, 0, -lz * e);
                r.topple = { t: 0, axis: new T.Vector3(lz, 0, -lx).normalize(), hit: false, wx: m.wx, wz: m.wz, amax: m.amax };
                push.to(1); r.body.material = r.body.material.clone(); r.fade = true; dimT = 0;
            }
            burst.visible = true; burst.position.set(m.kx, .02, m.kz); burst.scale.setScalar(.5); burst.material.opacity = 1;
            G3.fx.sparks(st, { x: m.kx, y: .6, z: m.kz }, 0xffd36a, st.tier === 'low' ? 18 : 46);
            if (m.win) { const cols = ['#ffd36a', '#f3ead8', '#e9b949', '#fff6dd']; G3.fx.confetti(st, { x: m.kx, y: 1.4, z: m.kz }, { speed: 4, n: 160, colors: cols }); setTimeout(() => { if (st) G3.fx.confetti(st, { x: 0, y: 2.2, z: 0 }, { speed: 5, n: 140, colors: cols }); }, 260); G3.sfx.win(); }
        }
        if (burst.visible) { const p = Math.min(1, m.t / .9); burst.scale.setScalar(.5 + p * 5); burst.material.opacity = 1 - p; if (p >= 1) burst.visible = false; }
        if (m.t > 2.4 && push.target > 0) push.to(0);
        return m.t < 2.5;
    }

    /* a short "CHECK" chip over the board */
    function chip(txt, sq) {
        if (!host || !st) return; const c = D.createElement('div'); c.className = 'ch3-chip'; c.textContent = txt;
        if (sq >= 0) { const v = new T.Vector3(sqX(sq), 2.0, sqZ(sq)).project(st.camera); c.style.left = Math.max(12, Math.min(88, (v.x + 1) * 50)) + '%'; c.style.top = Math.max(4, Math.min(80, (1 - v.y) * 50 - 6)) + '%'; }
        host.appendChild(c); setTimeout(() => c.remove(), 950);
    }
    /* keyboard and screen-reader path: the DOM board stays in the tree (invisible), squares get roles, labels and a roving tabindex */
    const PN = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
    function sqName(sq) { return 'abcdefgh'[sq & 7] + ((sq >> 4) + 1); }
    function idxSq(i, flip) { const row = i >> 3, col = i & 7, rank = flip ? row : 7 - row, file = flip ? 7 - col : col; return rank * 16 + file; }
    function a11ySync(s, anim, prev) {
        const bd = D.getElementById('ch-board'); if (!bd) return; const els = bd.children; if (els.length !== 64) return;
        if (focusSq < 0) focusSq = s.sel >= 0 ? s.sel : (s.flip ? 0x74 : 0x14);
        for (let i = 0; i < 64; i++) {
            const sq = idxSq(i, s.flip), p = s.b[sq], d = els[i];
            const lab = sqName(sq) + ', ' + (p ? (p >> 3 ? 'black ' : 'white ') + PN[p & 7] : 'empty') + (sq === s.sel ? ', selected' : '') + (s.targets.includes(sq) ? ', legal move' : '') + (sq === s.chk ? ', in check' : '');
            if (d.getAttribute('aria-label') !== lab) d.setAttribute('aria-label', lab);
            d.setAttribute('role', 'gridcell'); d.tabIndex = sq === focusSq ? 0 : -1;
        }
        const G = game();
        if (anim && s.last && G && G.sans && G.sans.length && (!prev || String(prev.last) !== String(s.last))) {
            const san = G.sans[G.sans.length - 1], who = (s.b[s.last[1]] >> 3) ? 'Black' : 'White';
            say(who + ' ' + san.replace(/x/, ' takes ').replace(/#$/, ', checkmate').replace(/\+$/, ', check').replace(/=([QRBN])/, ' promotes to $1'));
        }
    }
    function say(t) { const l = D.getElementById('ch3-live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = t; }, 30); } }
    function showFocus() {
        if (!focusRing) return; const bd = D.getElementById('ch-board'), on = bd && bd.contains(D.activeElement);
        focusRing.visible = !!on && focusSq >= 0; if (focusRing.visible) focusRing.position.set(sqX(focusSq), .013, sqZ(focusSq)); wake();
    }
    function wake() { idle = 0; if (st) st.start(); }
    function tick(dt) {
        time += dt;
        azS.step(dt); offA.step(dt); offP.step(dt); push.step(dt);
        const side = Math.cos(azS.x) < 0 ? 1 : 0; if (side !== coordSide) setCoords(side);
        let busy = !azS.rest || !offA.rest || !offP.rest || !push.rest || !!ptr || (time - lastInput < 12 && !REDUCED);
        let dta = dt; if (hitStop > 0) { hitStop -= dt; dta = 0; }
        for (let i = 0; i < recs.length; i++) if (stepRec(recs[i], dta)) busy = true;
        for (let i = 0; i < tray.length; i++) if (stepTray(tray[i], dta)) busy = true;
        for (let i = deads.length - 1; i >= 0; i--) { if (stepDead(deads[i], dt)) busy = true; else deads.splice(i, 1); }
        if (stepMate(dt)) busy = true;
        if (stepFit(dt)) busy = true;
        if (collars) {
            const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sv = new T.Vector3(), RAD = [0, .27, .3, .29, .31, .32, .33]; let n = 0;
            for (const list of [recs, tray]) for (const r of list) { if (!r.g.visible || n >= 48) continue; const k = r.g.scale.x * RAD[r.code & 7]; if (k < .05) continue; v.set(r.g.position.x, r.g.position.y + .012 * r.g.scale.y, r.g.position.z); q.copy(r.g.quaternion); sv.set(k, k, k); m4.compose(v, q, sv); collars.setMatrixAt(n++, m4); }
            collars.count = n; collars.instanceMatrix.needsUpdate = true;
        }
        if (props.length) { const v = new T.Vector3(); for (const pr of props) { if (!pr.userData.box) pr.userData.box = new T.Box3().setFromObject(pr); const b = pr.userData.box; let ok = true; for (let i = 0; i < 8 && ok; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(st.camera); if (Math.abs(v.x) > .98 || Math.abs(v.y) > .98) ok = false; } pr.visible = ok; } }
        if (dimT >= 0) { dimT += dt; const k = dimT < .2 ? 1 - .4 * dimT / .2 : dimT < .9 ? .6 : Math.min(1, .6 + .4 * (dimT - .9) / .3); mats.w.color.copy(mats.wBase).multiplyScalar(k); mats.b.color.copy(mats.bBase).multiplyScalar(k); if (dimT > 1.2) { dimT = -1; mats.w.color.copy(mats.wBase); mats.b.color.copy(mats.bBase); } busy = true; }
        { const k = Math.abs(Math.sin(azS.x)); boardMat.clearcoat = .28 - .23 * k; st.renderer.toneMappingExposure = .95 - .1 * k; }
        if (spot) { spotS.step(dt); spot.target.position.set(0, 0, spotS.x); if (!spotS.rest) busy = true; }
        if (chkLine && chkLine.t < .6) { chkLine.t += dt; drawMarks(); busy = true; }
        for (const k of marks) if (k.m.visible) { const h = k.sq === hoverSq || (focusRing && focusRing.visible && k.sq === focusSq) ? 1 + .08 * (.5 + .5 * Math.sin(time * 8)) : 1; if (k.m.scale.x !== h) { k.m.scale.setScalar(h); busy = true; } }
        placeCam();
        for (const d of dusts) if (d.on) { d.t += dt; const p = Math.min(1, d.t / (d.s > 1.1 ? .45 : .22)), e = 1 - Math.pow(1 - p, 2); d.m.scale.setScalar(d.s * (1 + e * .5)); d.m.material.opacity = (d.s > 1.1 ? .4 : .22) * (1 - p); if (p >= 1) { d.on = false; d.m.visible = false; } busy = true; }
        if (chkRing.visible) { const p = REDUCED ? .5 : (time % .8) / .8; chkRing.scale.setScalar(1 + .4 * p); chkRing.material.opacity = 1 - p * .85; chkMesh.material.opacity = .65 + .35 * Math.sin(time * 7.85); chkLight.intensity = 3 + 2.5 * Math.sin(time * 7.85); if (!REDUCED) busy = true; }
        if (selRing.visible) { const s = selRing.scale.x; if (s < 1) { selRing.scale.setScalar(Math.min(1, s + dt * 4)); busy = true; } selRing.material.opacity = .65 + .25 * Math.sin(time * 4); }
        for (const k of marks) if (k.m.visible && k.m.material.opacity < k.max) { k.t += dt; k.m.material.opacity = k.max * Math.max(0, Math.min(1, (k.t - k.delay) / .12)); busy = true; }
        if (hintT < 1) { hintT = Math.min(1, hintT + dt / .4); drawMarks(); busy = true; }
        const G = game();
        if (G && (G.thinking || qd) && !G.over) {
            const kc = 6 | (G.pos.side << 3), kr = recs.find((r) => r.code === kc);
            if (kr) { thinkRing.visible = true; thinkRing.position.set(kr.g.position.x, .011, kr.g.position.z); thinkRing.material.opacity = .35 + .3 * Math.sin(time * 3.5); busy = true; }
        } else thinkRing.visible = false;
        if (motes) { const P = motes.P, S = motes.S; for (let i = 0; i < motes.n; i++) { const ph = S[i * 4 + 3]; P[i * 3] = S[i * 4] + Math.sin(time * .21 + ph) * .5; P[i * 3 + 1] = S[i * 4 + 1] + Math.sin(time * .13 + ph * 2) * .4; P[i * 3 + 2] = S[i * 4 + 2] + Math.cos(time * .17 + ph) * .5; } motes.pts.geometry.attributes.position.needsUpdate = true; }
        if (!busy) { if ((idle += dt) > .3) st.stop(); } else idle = 0;
    }

    /* ---------- input ---------- */
    let ray = null, v2 = null, pl0 = null, plL = null, hitV = null;
    function aim(e) {
        if (!ray) { ray = new T.Raycaster(); v2 = new T.Vector2(); pl0 = new T.Plane(new T.Vector3(0, 1, 0), 0); plL = new T.Plane(new T.Vector3(0, 1, 0), -.6); hitV = new T.Vector3(); }
        const b = st.canvas.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, st.camera);
    }
    const toSq = (x, z) => { const f = Math.floor(x + 4), rk = Math.floor(4 - z); return f < 0 || f > 7 || rk < 0 || rk > 7 ? -1 : rk * 16 + f; };
    function planeSq() { return ray.ray.intersectPlane(pl0, hitV) ? toSq(hitV.x, hitV.z) : -1; }
    function pickSq(e) {
        aim(e); const ps = planeSq(); let pc = -1;
        /* tall pieces overlap the row behind them, so a tap goes to the piece whose lower body is nearest on screen */
        const bx = st.canvas.getBoundingClientRect(), tx = e.clientX - bx.left, ty = e.clientY - bx.top, v = new T.Vector3(), a = new T.Vector3();
        a.set(0, 0, 0).project(st.camera); v.set(1, 0, 0).project(st.camera); const unit = Math.hypot((v.x - a.x) * bx.width / 2, (v.y - a.y) * bx.height / 2);
        let bd = unit * .6;
        for (const r of recs) { if (r.arc || r.inTray) continue; v.set(sqX(r.sq), .3, sqZ(r.sq)).project(st.camera); const d = Math.hypot((v.x + 1) / 2 * bx.width - tx, (1 - v.y) / 2 * bx.height - ty); if (d < bd) { bd = d; pc = r.sq; } }
        const tg = cur ? cur.targets : [];
        if (ps >= 0 && tg.includes(ps)) return ps; if (pc >= 0 && tg.includes(pc)) return pc; return pc >= 0 ? pc : ps;
    }
    function pDown(e) {
        if (e.button > 0 || !ready || ptr) return; G3.sfx.unlock && G3.sfx.unlock(); lastInput = time;
        const sq = pickSq(e); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, sq, mode: 'cam', moved: false };
        try { st.canvas.setPointerCapture(e.pointerId); } catch (er) { }
        if (sq >= 0 && cb && cb.tap) { try { cb.tap(sq); } catch (er) { console.error(er); } }
        if (sq >= 0 && cur && cur.sel === sq) ptr.mode = 'drag';
        wake(); e.preventDefault();
    }
    function pMove(e) {
        const p = ptr; if (!p || e.pointerId !== p.id) return; lastInput = time;
        const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.moved && Math.hypot(dx, dy) < 7) return; p.moved = true;
        if (p.mode === 'drag') {
            const r = recs.find((x) => x.sq === p.sq); if (!r) return; aim(e);
            if (ray.ray.intersectPlane(plL, hitV)) { r.drag = true; r.dx = Math.max(-4.3, Math.min(4.3, hitV.x)); r.dz = Math.max(-4.3, Math.min(4.3, hitV.z)); r.ly.to(.6); const h = toSq(r.dx, r.dz), hv = cur && cur.targets.includes(h) ? h : -1; if (hv !== hoverSq) { hoverSq = hv; hoverMesh.visible = hv >= 0; if (hv >= 0) hoverMesh.position.set(sqX(hv), .006, sqZ(hv)); } }
        } else if (!REDUCED) { offA.to(Math.max(-.5, Math.min(.5, -dx * .005))); offP.to(Math.max(-.2, Math.min(.16, -dy * .003))); }
        wake();
    }
    function pUp(e) {
        const p = ptr; if (!p || e.pointerId !== p.id) return; ptr = null; lastInput = time;
        hoverSq = -1; hoverMesh.visible = false; offA.to(0); offP.to(0);
        if (p.mode === 'drag' && p.moved) {
            const r = recs.find((x) => x.sq === p.sq); let to = -1;
            if (r && r.drag) { r.drag = false; to = e.type === 'pointerup' ? toSq(r.dx, r.dz) : -1; }
            if (cb && cb.drop) { try { cb.drop(p.sq, to); } catch (er) { console.error(er); } }
            if (r && recs.includes(r) && !r.arc) { r.sx.to(sqX(r.sq)); r.sz.to(sqZ(r.sq)); }
        }
        wake();
    }

    /* one-off renders of the real pieces, used as promotion tiles and medallion art */
    function pieceImg(code, yaw) {
        const key = code + ':' + (yaw || 0); if (imgCache[key]) return imgCache[key]; if (!st || !geos) return '';
        try {
            const N = 192, rd = st.renderer, rt = new T.WebGLRenderTarget(N, N, { samples: 4 }), sc = new T.Scene();
            sc.environment = st.scene.environment; sc.environmentIntensity = .7;
            sc.add(new T.HemisphereLight(0xfff0dc, 0x2a1c12, 1.1)); const k = new T.DirectionalLight(0xfff0d8, 2.4); k.position.set(-3, 5, 4); sc.add(k); const r = new T.DirectionalLight(0xffffff, 1.2); r.position.set(3, 2, -4); sc.add(r);
            const ty = code & 7, g = new T.Group(), m = new T.Mesh(geos.G[ty], mats[code >> 3 ? 'b' : 'w']); g.add(m); if (geos.DARK[ty]) g.add(new T.Mesh(geos.DARK[ty], mats.dark));
            g.rotation.y = yaw != null ? yaw : ty === 2 ? .2 : 0; sc.add(g);
            const cam = new T.PerspectiveCamera(28, 1, .1, 50); cam.position.set(0, 1.25, 3.35); cam.lookAt(0, .76, 0);
            const cc = new T.Color(); rd.getClearColor(cc); const ca = rd.getClearAlpha(), prev = rd.getRenderTarget();
            rd.setClearColor(0x000000, 0); rd.setRenderTarget(rt); rd.clear(); rd.render(sc, cam);
            const px = new Uint8Array(N * N * 4); rd.readRenderTargetPixels(rt, 0, 0, N, N, px); rd.setRenderTarget(prev); rd.setClearColor(cc, ca); rt.dispose();
            const cv = D.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), id = c.createImageData(N, N);
            for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = ((N - 1 - y) * N + x) * 4, o = (y * N + x) * 4, a = px[i + 3] / 255 || 1;
                for (let ch = 0; ch < 3; ch++) { const lin = px[i + ch] / 255 / a; id.data[o + ch] = Math.min(255, 255 * Math.pow(lin / (1 + lin * .25) * 1.15, 1 / 2.2)); } id.data[o + 3] = px[i + 3]; }
            c.putImageData(id, 0, 0); return (imgCache[key] = cv.toDataURL());
        } catch (e) { return ''; }
    }
    /* drawn medallions for the result sheet: a lit king (win), a fallen king (loss), two kings leaning together (draw) */
    const KING = '<g><rect x="31" y="82" width="38" height="9" rx="3"/><path d="M36 82 Q38 72 42 66 L40 50 Q34 48 34 44 Q34 34 44 32 L56 32 Q66 34 66 44 Q66 48 60 50 L58 66 Q62 72 64 82Z"/><rect x="46.5" y="10" width="7" height="22" rx="2"/><rect x="40" y="15" width="20" height="7" rx="2"/></g>';
    function medal(res) {
        const G = game(), me = G ? G.color : 0, king = pieceImg((me << 3) | 6, 0);
        if (king) {
            if (res === 'w') { let rays = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rays += '<line x1="' + (50 + Math.cos(a) * 34).toFixed(1) + '" y1="' + (50 + Math.sin(a) * 34).toFixed(1) + '" x2="' + (50 + Math.cos(a) * 47).toFixed(1) + '" y2="' + (50 + Math.sin(a) * 47).toFixed(1) + '"/>'; }
                return '<svg class="ch3-rays" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#fff6d0" stroke-width="4" stroke-linecap="round" opacity=".8">' + rays + '</g></svg><img class="ch3-mk" alt="" src="' + king + '">'; }
            if (res === 'l') return '<span class="ch3-shadow"></span><img class="ch3-mk ch3-fallen" alt="" src="' + king + '">';
            const n1 = pieceImg((me << 3) | 2, Math.PI / 2 + .25), n2 = pieceImg(((me ^ 1) << 3) | 2, Math.PI / 2 + .25);
            return '<img class="ch3-mk ch3-kn" alt="" src="' + n1 + '"><img class="ch3-mk ch3-kn ch3-kn2" alt="" src="' + n2 + '">';
        }
        const ink = res === 'l' ? '#2b3242' : res === 'd' ? '#0f3e4c' : '#4a2a05', hl = 'rgba(255,255,255,.55)';
        let body;
        if (res === 'w') { let rays = ''; for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * Math.PI / 180; rays += '<line x1="' + (50 + Math.cos(a) * 30).toFixed(1) + '" y1="' + (24 + Math.sin(a) * 30).toFixed(1) + '" x2="' + (50 + Math.cos(a) * 42).toFixed(1) + '" y2="' + (24 + Math.sin(a) * 42).toFixed(1) + '"/>'; } body = '<g stroke="#fff6d0" stroke-width="3.5" stroke-linecap="round" opacity=".9">' + rays + '</g><g fill="' + ink + '" stroke="' + hl + '" stroke-width="1.5">' + KING + '</g>'; }
        else if (res === 'l') body = '<ellipse cx="50" cy="70" rx="38" ry="4" fill="rgba(0,0,0,.25)"/><g fill="' + ink + '" stroke="' + hl + '" stroke-width="1.5" transform="translate(0 6) rotate(90 50 50)">' + KING + '</g>';
        else body = '<g fill="' + ink + '" stroke="' + hl + '" stroke-width="1.5"><g transform="translate(-22 6) rotate(16 50 90) scale(.8) translate(12 14)">' + KING + '</g><g transform="translate(22 6) rotate(-16 50 90) scale(.8) translate(12 14)">' + KING + '</g></g>';
        return '<svg viewBox="0 0 100 100" aria-hidden="true">' + body + '</svg>';
    }
    /* ---------- chess-screen polish while 3D is on ---------- */
    function uiOn() {
        if (!D.getElementById('ch3-ui')) { const s = D.createElement('style'); s.id = 'ch3-ui'; s.textContent = CSS; D.head.appendChild(s); }
        const view = D.getElementById('view-chess'); if (view) view.classList.add('ch3-on'); D.body.classList.add('ch3-ui');
        if (view && !D.getElementById('ch3-live')) { const l = D.createElement('div'); l.id = 'ch3-live'; l.className = 'ch3-sr'; l.setAttribute('aria-live', 'polite'); view.appendChild(l); }
        const tag = () => {
            D.querySelectorAll('#view-chess .ch-clock').forEach((c) => c.classList.toggle('ch3-inf', c.textContent.trim() === '—' || c.textContent.trim() === ''));
            D.querySelectorAll('#view-chess .ch-pl b').forEach((b) => { const t = b.firstChild; if (t && t.nodeType === 3 && /^LunaChess\s*·\s*/.test(t.nodeValue)) { b.title = t.nodeValue; t.nodeValue = t.nodeValue.replace(/^LunaChess\s*·\s*/, 'Luna · '); } });
            D.querySelectorAll('#view-chess .ch-cap').forEach((c) => { if (!c.textContent.trim() && !c.querySelector('img,svg,i')) c.innerHTML = ''; });
        };
        const mo = new MutationObserver(tag); ['ch-top', 'ch-bot'].forEach((id) => { const e = D.getElementById(id); if (e) mo.observe(e, { childList: true, subtree: true, characterData: true }); }); tag();
        const th = D.getElementById('ch-think'), sync = () => { if (view && th) view.classList.toggle('ch3-thinking', th.style.display !== 'none'); wake(); };
        const mo2 = new MutationObserver(sync); if (th) mo2.observe(th, { attributes: true, attributeFilter: ['style'] }); sync();
        /* keyboard: arrows move, Enter/Space taps, Esc deselects */
        const bd = D.getElementById('ch-board');
        if (bd) { bd.setAttribute('role', 'grid'); bd.setAttribute('aria-label', 'Chess board'); }
        const key = (e) => {
            const d = e.target.closest && e.target.closest('.ch-sq'); if (!d || !cur) return; const els = Array.prototype.slice.call(bd.children), i = els.indexOf(d); if (i < 0) return;
            let j = i; const k = e.key;
            if (k === 'ArrowLeft') j = i % 8 ? i - 1 : i; else if (k === 'ArrowRight') j = i % 8 < 7 ? i + 1 : i; else if (k === 'ArrowUp') j = i >= 8 ? i - 8 : i; else if (k === 'ArrowDown') j = i < 56 ? i + 8 : i;
            else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (cb && cb.tap) cb.tap(idxSq(i, cur.flip)); setTimeout(() => { const n = bd.children[i]; if (n) n.focus(); }, 0); return; }
            else if (k === 'Escape') { const G = game(); if (G && G.sel >= 0) { G.sel = -1; G.targets = []; if (typeof W.chRender === 'function') W.chRender(false); } return; }
            else return;
            e.preventDefault(); focusSq = idxSq(j, cur.flip); els.forEach((x, n) => { x.tabIndex = n === j ? 0 : -1; }); els[j].focus(); showFocus();
        };
        const fin = (e) => { const d = e.target.closest && e.target.closest('.ch-sq'); if (d && cur) { focusSq = idxSq(Array.prototype.indexOf.call(bd.children, d), cur.flip); } showFocus(); };
        const fout = () => setTimeout(showFocus, 0);
        if (bd) { bd.addEventListener('keydown', key); bd.addEventListener('focusin', fin); bd.addEventListener('focusout', fout); }
        /* hold the result sheet until the mating move has landed and the king has fallen; drawn medallion; dialog focus */
        const res = D.getElementById('ch-result'); let busy = false, tmr = 0, back = null;
        if (res) { res.setAttribute('role', 'dialog'); res.setAttribute('aria-modal', 'true'); res.setAttribute('aria-labelledby', 'ch-r-title'); }
        const mo3 = new MutationObserver(() => {
            if (busy) return;
            if (!res.classList.contains('show')) { if (back && back.focus && D.contains(back)) { try { back.focus(); } catch (e) { } } back = null; return; }
            const G = game(); if (G && G.over) res.dataset.res = G.over.winner === -1 ? 'd' : G.over.winner === G.color ? 'w' : 'l';
            const ico = D.getElementById('ch-r-ico'); if (ico && !ico.querySelector('svg,img')) { ico.dataset.ch3o = ico.textContent; ico.innerHTML = medal(res.dataset.res || 'w'); }
            if (G && G.over && G.over.reason === 'Checkmate' && !mate && cur && st) { checkMate(cur, null); wake(); }
            const wait = holdUntil - performance.now();
            if (wait > 30 && CH3D.on) { busy = true; res.classList.remove('show'); setTimeout(() => { busy = false; }, 0); clearTimeout(tmr); tmr = setTimeout(() => { res.classList.add('show'); }, wait); return; }
            { const sd = D.querySelector('#view-chess .ch-side'); if (sd && sd.offsetWidth) { const rc = sd.getBoundingClientRect(); res.style.setProperty('--ch3-rp', Math.max(16, innerWidth - rc.right) + 'px'); res.style.setProperty('--ch3-rw', Math.round(rc.width) + 'px'); } }
            if (!back) back = D.activeElement; const pb = res.querySelector('.pf-btn.primary'); if (pb) setTimeout(() => { try { pb.focus({ preventScroll: true, focusVisible: kbMode }); } catch (e) { } }, 60);
            const tt = D.getElementById('ch-r-title'), sb = D.getElementById('ch-r-sub'); say(((tt && tt.textContent) || '') + '. ' + ((sb && sb.textContent) || ''));
            if (sb && !REDUCED) { const m = /(\d+)( moves?)/.exec(sb.textContent); if (m) { const N = +m[1], pre = sb.textContent.slice(0, m.index), post = sb.textContent.slice(m.index + m[1].length), t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = 1 - Math.pow(1 - k, 3); sb.textContent = pre + Math.round(N * e) + post; if (k < 1 && res.classList.contains('show')) requestAnimationFrame(step); else sb.textContent = pre + N + post; }; step(); } }
        });
        if (res) mo3.observe(res, { attributes: true, attributeFilter: ['class'] });
        /* promotion: real 3D pieces as tiles, the picker placed beside the promotion square */
        const pr = D.getElementById('ch-promo'), prCard = pr && pr.querySelector('.ch-card');
        const mo4 = new MutationObserver(() => {
            if (!pr.classList.contains('show')) { if (prCard) prCard.removeAttribute('style'); if (prCard) prCard.style.maxWidth = '320px'; if (prCard) prCard.style.textAlign = 'center'; return; }
            const G = game(); let to = -1;
            pr.querySelectorAll('#ch-promo-b button').forEach((b) => {
                const m = /chPromote\((\d+),\s*(\d+),\s*(\d+)\)/.exec(b.getAttribute('onclick') || ''); if (!m || b.dataset.ch3) return; to = +m[2];
                const ty = +m[3], col = G ? G.pos.side : 0, src = pieceImg((col << 3) | ty, ty === 2 ? .2 : 0); if (!src) return;
                b.dataset.ch3 = '1'; if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', PN[ty]); b.innerHTML = '<img alt="" src="' + src + '" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';
            });
            if (to >= 0 && st && prCard) { const v = new T.Vector3(sqX(to), .6, sqZ(to)).project(st.camera), bx = st.canvas.getBoundingClientRect(), x = bx.left + (v.x + 1) / 2 * bx.width, y = bx.top + (1 - v.y) / 2 * bx.height;
                requestAnimationFrame(() => { const w = prCard.offsetWidth, h = prCard.offsetHeight, left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)), top = y - h - 24 > 8 ? y - h - 24 : Math.min(innerHeight - h - 8, y + 30); prCard.style.position = 'fixed'; prCard.style.left = left + 'px'; prCard.style.top = top + 'px'; prCard.style.margin = '0'; }); }
        });
        if (pr) mo4.observe(pr, { attributes: true, attributeFilter: ['class'] });
        const kbOn = (e) => { if (e.key === 'Tab' || e.key.indexOf('Arrow') === 0) { kbMode = true; D.body.classList.add('ch3-kb'); } }, kbOff = () => { kbMode = false; D.body.classList.remove('ch3-kb'); };
        D.addEventListener('keydown', kbOn, true); D.addEventListener('pointerdown', kbOff, true);
        /* wide screens: toolbar goes to the top of the right column so the whole game fits one screen */
        const ctl = D.querySelector('#view-chess .ch-controls'), side = D.querySelector('#view-chess .ch-side'), home = ctl && ctl.parentNode, mq = W.matchMedia ? matchMedia('(min-width:1100px)') : null;
        const place = () => { if (!ctl || !side || !home) return; if (mq && mq.matches) { if (ctl.parentNode !== side) side.insertBefore(ctl, side.firstChild); } else if (ctl.parentNode !== home) home.appendChild(ctl); };
        place(); if (mq) mq.addEventListener('change', place);
        const pick = (e) => { if (e.target.closest && e.target.closest('#cz-pick [data-t]')) setTimeout(() => { if (st && cur) { setTheme(LSget('lr_ch_theme') || 'walnut'); wake(); } }, 0); };
        D.addEventListener('click', pick, true);
        uiOff = [() => mo.disconnect(), () => mo2.disconnect(), () => { mo3.disconnect(); clearTimeout(tmr); if (holdUntil > performance.now() && res && !res.classList.contains('show') && game() && game().over) res.classList.add('show'); }, () => D.removeEventListener('click', pick, true),
            () => { if (bd) { bd.removeEventListener('keydown', key); bd.removeEventListener('focusin', fin); bd.removeEventListener('focusout', fout); } },
            () => { if (res) { res.style.removeProperty('--ch3-rp'); res.style.removeProperty('--ch3-rw'); } mo4.disconnect(); if (prCard) { prCard.removeAttribute('style'); prCard.style.maxWidth = '320px'; prCard.style.textAlign = 'center'; } },
            () => { D.removeEventListener('keydown', kbOn, true); D.removeEventListener('pointerdown', kbOff, true); D.body.classList.remove('ch3-kb'); },
            () => { if (mq) mq.removeEventListener('change', place); if (ctl && home && ctl.parentNode !== home) home.appendChild(ctl); }];
    }
    function uiOffAll() {
        uiOff.forEach((f) => { try { f(); } catch (e) { } }); uiOff = [];
        const s = D.getElementById('ch3-ui'); if (s) s.remove(); const v = D.getElementById('view-chess'); if (v) v.classList.remove('ch3-on', 'ch3-thinking'); D.body.classList.remove('ch3-ui');
        D.querySelectorAll('#view-chess .ch-clock.ch3-inf').forEach((c) => c.classList.remove('ch3-inf'));
        D.querySelectorAll('#view-chess .ch-pl b[title]').forEach((b) => { const t = b.firstChild; if (t && t.nodeType === 3 && /^Luna · /.test(t.nodeValue)) t.nodeValue = b.title; b.removeAttribute('title'); });
        const ico = D.getElementById('ch-r-ico'); if (ico && ico.dataset.ch3o != null) { ico.textContent = ico.dataset.ch3o; delete ico.dataset.ch3o; }
        const l = D.getElementById('ch3-live'); if (l) l.remove(); D.querySelectorAll('.ch3-chip').forEach((c) => c.remove());
    }

    /* ---------- the hook ---------- */
    const CH3D = {
        on: false,
        mount(h, callbacks) {
            if (CH3D.on) return; CH3D.on = true; host = h; cb = callbacks || {}; const my = ++tok;
            kit().then(() => { if (!G3.glOk()) throw new Error('no webgl'); return G3.load(); }).then(() => {
                if (my !== tok || !CH3D.on) return; build(); uiOn();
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
            /* let the player's move land and the opponent "think" for a beat before the reply animates */
            if (qd) { qd.v = v; qd.anim = qd.anim || !!animate; return; }
            const G = game(), wait = userLandAt + 450 - performance.now();
            if (animate && v.last && G && v.b[v.last[1]] && (v.b[v.last[1]] >> 3) !== G.color && wait > 0 && !REDUCED) {
                qd = { v, anim: true }; qT = setTimeout(() => { const q = qd; qd = null; if (CH3D.on && ready) apply(q.v, q.anim); }, wait); wake(); return;
            }
            apply(v, !!animate);
        },
        destroy() {
            clearTimeout(qT); qd = null;
            if (via) { try { via.destroy(); } catch (e) { } via = null; }
            tok++; CH3D.on = false; pending = null; uiOffAll();
            offs.forEach((f) => f()); offs = []; ptr = null; hoverSq = -1;
            if (host) host.classList.remove('c3');
            if (st) {
                const extra = []; if (geos) { Object.values(geos.G).forEach((g) => extra.push(g)); Object.values(geos.DARK).forEach((g) => extra.push(g)); }
                deads.forEach((o) => { try { o.r.body.material.dispose(); } catch (e) { } });
                try { st.dispose(); } catch (e) { console.error(e); }
                extra.forEach((g) => g.dispose()); ownTex.forEach((t) => { try { t.dispose(); } catch (e) { } });
                if (mats) { mats.blobGeo.dispose(); Object.values(mats).forEach((m) => m && m.isMaterial && m.dispose()); }
            }
            st = null; ready = false; recs = []; deads = []; tray = []; marks = []; dusts.length = 0; cur = null; introDone = false; themeId = ''; coordSide = -1; geos = null; mats = null; ray = null; host = null; cb = null; photos = null; ownTex = []; mate = null; holdUntil = 0; motes = null; base = null;
        },
        get ready() { return ready; },
        get _st() { return st; }
    };
    const wasOn = legacy && legacy.on;
    if (wasOn) { try { legacy.destroy(); } catch (e) { } }
    try { Object.defineProperty(W, 'CH3D', { configurable: true, enumerable: true, get() { return CH3D; }, set(v) { if (v && v !== CH3D && typeof v.mount === 'function') legacy = v; } }); } catch (e) { W.CH3D = CH3D; }
    if (wasOn) { try { const bd = D.getElementById('ch-board'); if (bd && typeof W.chTap3D === 'function') { CH3D.mount(bd.parentNode, { tap: W.chTap3D, drop: W.chDrop3D }); if (typeof W.chRender === 'function') W.chRender(false); } } catch (e) { } }
})();
