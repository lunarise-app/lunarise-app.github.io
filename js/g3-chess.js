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
        walnut: { l: [232, 200, 152], d: [132, 82, 50], g: 1, fr: [62, 38, 22], tx: '#f3dfb4', rough: .46, frTint: 0xffffff, photo: 1 },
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
            if (id === 'walnut' && light) { g.fillStyle = 'rgba(255,226,180,.10)'; g.fillRect(fx * S, fy * S, S, S); }
            if (id === 'walnut' && !light) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(196,150,118)'; g.fillRect(fx * S, fy * S, S, S); g.globalCompositeOperation = 'source-over'; }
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
#view-chess.ch3-on .ch-player{gap:10px;padding:8px 10px 8px 12px;border-radius:18px;background:linear-gradient(160deg,rgba(30,38,62,.62),rgba(12,16,30,.86));border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 26px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:box-shadow .25s ease-out}
#view-chess.ch3-on .ch-player:has(.ch-clock.run){box-shadow:inset 3px 0 0 #8fa2ff,0 10px 26px rgba(0,0,0,.28),0 0 0 1px rgba(143,162,255,.35)}
#view-chess.ch3-on .ch-pl{flex:1 1 auto;min-width:96px}
#view-chess.ch3-on .ch-pl b{font-size:14px;font-weight:800}
#view-chess.ch3-on .ch-pl small{font-size:11px}
#view-chess.ch3-on .ch-cap{flex:0 1 auto;min-width:0;max-width:38%;overflow:hidden;white-space:nowrap;text-overflow:clip;letter-spacing:-4px;text-align:right}
#view-chess.ch3-on .ch-cap em{display:inline-block;letter-spacing:0;margin-left:8px;padding:1px 6px;border-radius:99px;background:rgba(110,231,183,.14);color:#86efac;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums}
#view-chess.ch3-on .ch-clock{flex:none;font-family:inherit;font-variant-numeric:tabular-nums;font-size:20px;font-weight:800;min-width:78px;height:40px;display:grid;place-items:center;padding:0 12px;border-radius:14px;color:#e8ecff;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition:background-color .25s ease-out,box-shadow .25s ease-out}
#view-chess.ch3-on .ch-clock.run{color:#fff;background:linear-gradient(180deg,#7182ff,#4f55e6);box-shadow:0 0 0 2px rgba(160,175,255,.55),0 8px 22px rgba(90,100,255,.4)}
#view-chess.ch3-on .ch-clock.low{color:#fff;background:linear-gradient(180deg,#f2546f,#c42848);animation:ch3low 1s ease-in-out infinite}
#view-chess.ch3-on .ch-clock.ch3-inf{font-size:0;min-width:44px;width:44px;height:32px;padding:0;color:rgba(255,255,255,.55);background:rgba(255,255,255,.05)}
#view-chess.ch3-on .ch-clock.ch3-inf::after{content:'\\221E';font-size:18px;font-weight:700}
#view-chess.ch3-on .ch-clock.ch3-inf.run{background:rgba(143,162,255,.22);color:#fff;box-shadow:0 0 0 2px rgba(143,162,255,.5)}
@keyframes ch3low{50%{box-shadow:0 0 0 5px rgba(242,84,111,.25)}}
#view-chess.ch3-on.ch3-thinking #ch-top .ch-pl b::after{content:'';display:inline-block;width:22px;height:8px;margin-left:8px;vertical-align:1px;background:radial-gradient(circle,#a5b4fc 55%,transparent 60%) 0 50%/8px 8px repeat-x;animation:ch3dots 1s steps(3) infinite;opacity:.9}
@keyframes ch3dots{0%{width:8px}50%{width:16px}100%{width:24px}}
#view-chess.ch3-on .ch-eval{width:12px;border-radius:6px;background:#23252d;border:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
#view-chess.ch3-on .ch-eval i{background:#f1f1ef;transition:height .3s cubic-bezier(.34,1.3,.64,1)}
#view-chess.ch3-on .ch-eval b{display:none}
#view-chess.ch3-on .ch-controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#view-chess.ch3-on .ch-controls>.pf-btn{min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 4px;border-radius:16px;font-size:11.5px;font-weight:800;line-height:1.1;text-align:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#e6e9ff;transition-property:transform,background-color;transition-duration:120ms;transition-timing-function:ease-out}
#view-chess.ch3-on .ch-controls>.pf-btn i{font-size:17px;margin:0}
#view-chess.ch3-on .ch-controls>.pf-btn:active{transform:scale(.96)}
#view-chess.ch3-on .ch-controls>.pf-btn.primary{grid-column:span 2;color:#fff;background:linear-gradient(180deg,#7182ff,#4f55e6);border:0;box-shadow:0 10px 24px rgba(90,100,255,.35),inset 0 1px 0 rgba(255,255,255,.3)}
#view-chess.ch3-on .ch-controls>.pf-btn.danger{color:#fda4af;background:transparent;border-color:rgba(244,63,94,.55)}
#view-chess.ch3-on .ch-controls>.pf-btn#ch-3d.on{color:#5eead4;border-color:rgba(94,234,212,.55);background:rgba(94,234,212,.1)}
#view-chess.ch3-on{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}
@media (max-width:520px){
 #view-chess.ch3-on .ch-boardwrap{margin-left:-16px;margin-right:-16px;gap:0}
 #view-chess.ch3-on .ch-boardbox.c3{border-radius:0;box-shadow:none}
 #view-chess.ch3-on .ch-eval{display:none}
 #view-chess.ch3-on .ch-clock{min-width:70px;font-size:18px}
}
body.ch3-ui #ch-result .ch-card{position:relative;max-width:360px!important;width:100%;padding:26px 20px 18px;border-radius:30px;background:linear-gradient(180deg,rgba(32,38,62,.9),rgba(13,17,30,.94));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.14);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);animation:ch3up .55s cubic-bezier(.34,1.4,.64,1) both}
body.ch3-ui #ch-result{background:radial-gradient(120% 80% at 50% 0%,rgba(20,24,40,.25),rgba(3,5,10,.72))!important;backdrop-filter:blur(4px)}
body.ch3-ui #ch-r-ico{width:88px;height:88px;margin:-6px auto 12px;display:grid;place-items:center;border-radius:50%;font-size:44px!important;line-height:1;background:radial-gradient(circle at 35% 28%,#fff6cf,#ffd36a 38%,#d38b16 78%,#9a5a06);box-shadow:0 14px 36px rgba(255,176,40,.45),inset 0 -6px 12px rgba(0,0,0,.25),inset 0 4px 8px rgba(255,255,255,.6);animation:ch3pop .7s .15s cubic-bezier(.34,1.56,.64,1) both}
body.ch3-ui #ch-result[data-res=l] #ch-r-ico{background:radial-gradient(circle at 35% 28%,#e9eefb,#a9b4cc 45%,#5d6780);box-shadow:0 12px 30px rgba(0,0,0,.4),inset 0 -6px 12px rgba(0,0,0,.25)}
body.ch3-ui #ch-result[data-res=d] #ch-r-ico{background:radial-gradient(circle at 35% 28%,#e8fbff,#8fd8ea 45%,#2f7f96)}
body.ch3-ui #ch-r-title{font-size:30px!important;font-weight:900;letter-spacing:-.4px}
body.ch3-ui #ch-r-sub{font-size:14px!important;color:rgba(255,255,255,.72)!important;font-variant-numeric:tabular-nums}
body.ch3-ui #ch-result .ch-card>.flex{flex-direction:column-reverse;gap:8px}
body.ch3-ui #ch-result .ch-card .pf-btn{min-height:50px;border-radius:16px;font-weight:800;font-size:15px}
body.ch3-ui #ch-result .ch-card .pf-btn.primary{min-height:56px;font-size:17px;color:#fff;background:linear-gradient(180deg,#7182ff,#4f55e6);border:0;box-shadow:0 12px 28px rgba(90,100,255,.4),inset 0 1px 0 rgba(255,255,255,.3)}
body.ch3-ui #ch-result[data-res=l] .ch-card .pf-btn.primary{background:linear-gradient(180deg,#5f6b86,#3f4860);box-shadow:0 10px 24px rgba(0,0,0,.35)}
body.ch3-ui #ch-result .ch-card .pf-btn:not(.primary){background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);color:#e6e9ff}
@keyframes ch3up{0%{transform:translateY(40px) scale(.96);opacity:0}100%{transform:none;opacity:1}}
@keyframes ch3pop{0%{transform:scale(.3) rotate(-20deg);opacity:0}100%{transform:none;opacity:1}}
@media (max-width:520px){body.ch3-ui #ch-result.show{align-items:flex-end;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}body.ch3-ui #ch-result .ch-card{max-width:none!important;border-radius:28px}}
@media (prefers-reduced-motion:reduce){body.ch3-ui #ch-result .ch-card,body.ch3-ui #ch-r-ico{animation:none}#view-chess.ch3-on .ch-clock.low{animation:none}}
`;

    /* ---------- module state ---------- */
    let st = null, T = null, host = null, cb = null, tok = 0, ready = false, pending = null;
    let geos = null, mats = null, boardMat = null, frameMat = null, coordMat = null, tableMat = null, photos = null, ownTex = [], themeId = '', coordSide = -1;
    let recs = [], deads = [], tray = [], cur = null, introDone = false;
    let markCv, markCtx, markTex, chkMesh, chkRing, chkLight, selRing, thinkRing, hoverMesh, burst = null, motes = null, marks = [];
    let hoverSq = -1, time = 0, idle = 0, lastInput = 0, hitStop = 0, hintT = 1, mate = null, holdUntil = 0, uiOff = [];
    let azS, offA, offP, push, fit0 = { d: 20, tz: 0 }, fit45 = { d: 20, tz: 0 }, ptr = null, offs = [], phi = .5;
    const LIFT = .36, FW = .46, IN = 4.02, OH = 4 + FW, TRAY_Z = OH + .78, TRAY_Y = -.345, sqX = (sq) => (sq & 7) - 3.5, sqZ = (sq) => 3.5 - (sq >> 4);
    const tgt0 = { x: 0, z: 0 };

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
        phi = narrow ? .42 : .5;
        st = G3.stage(host, { fov: 30, bg: 0x0b0d14, exposure: .95, envIntensity: .5, post: true, bloom: { strength: .22, radius: .45, threshold: .93 }, vignette: { offset: 1.05, darkness: 1.1 } });
        const cv = st.canvas; cv.classList.add('ch3-cv'); cv.style.zIndex = '2'; cv.setAttribute('aria-hidden', 'true');
        const sc = st.scene, lo = st.tier === 'low';
        sc.fog = new T.Fog(0x0b0d14, 30, 50);
        const hemi = new T.HemisphereLight(0xfff0dc, 0x1c140e, .35); sc.add(hemi);
        const key = new T.DirectionalLight(0xffe4c2, 2.2); key.position.set(-7, 11, 1.5);
        if (st.renderer.shadowMap.enabled) { key.castShadow = true; const s = key.shadow; s.mapSize.set(st.tier === 'high' ? 2048 : 1024, st.tier === 'high' ? 2048 : 1024); s.bias = -.0005; s.normalBias = .04; s.radius = 5; const c = s.camera; c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = 2; c.far = 30; }
        sc.add(key);
        const rim = new T.DirectionalLight(0xb9d0ff, .5); rim.position.set(6, 5, -6); sc.add(rim);
        // table
        tableMat = new T.MeshStandardMaterial({ color: 0x3a2618, roughness: .7 });
        const table = new T.Mesh(new T.PlaneGeometry(70, 70), tableMat); table.rotation.x = -Math.PI / 2; table.position.y = -.4; table.receiveShadow = true; sc.add(table);
        // board
        boardMat = new T.MeshPhysicalMaterial({ roughness: .46, clearcoat: .28, clearcoatRoughness: .3 });
        const top = new T.Mesh(new T.PlaneGeometry(8, 8), boardMat); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; sc.add(top);
        const core = new T.Mesh(new T.BoxGeometry(8.06, .3, 8.06), new T.MeshStandardMaterial({ color: 0x1a120c, roughness: .8 })); core.position.y = -.156; sc.add(core);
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
        { const fm = new T.MeshStandardMaterial({ color: 0x2c6a4c, roughness: .92 }), rm = new T.MeshPhysicalMaterial({ color: 0x5a3a22, roughness: .45, clearcoat: .5 });
            for (const z of [TRAY_Z, -TRAY_Z]) { const rimG = new T.Mesh(new T.RoundedBoxGeometry(8.9, .08, .86, 2, .035), rm); rimG.position.set(0, -.38, z); rimG.receiveShadow = true; sc.add(rimG); const f = new T.Mesh(new T.PlaneGeometry(8.7, .7), fm); f.rotation.x = -Math.PI / 2; f.position.set(0, TRAY_Y - .001, z); f.receiveShadow = true; sc.add(f); } }
        // marks overlay (last move, selection, hint arrow)
        markCv = D.createElement('canvas'); markCv.width = markCv.height = 512; markCtx = markCv.getContext('2d');
        markTex = new T.CanvasTexture(markCv); markTex.colorSpace = T.SRGBColorSpace;
        { const p = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); p.rotation.x = -Math.PI / 2; p.position.y = .004; p.renderOrder = 2; sc.add(p); }
        const flat = (geo, mat, y, ro) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = ro || 3; m.visible = false; sc.add(m); return m; };
        const add = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }, o || {}));
        { const x = new T.CanvasTexture(radialCanvas('chk', [[0, 'rgba(255,70,60,1)'], [.4, 'rgba(235,20,20,.65)'], [1, 'rgba(160,0,0,0)']])); x.colorSpace = T.SRGBColorSpace; chkMesh = flat(new T.PlaneGeometry(1.5, 1.5), add(0xffffff, { map: x }), .008); }
        chkRing = flat(new T.RingGeometry(.4, .47, 64), add(0xff3b3b), .012, 4);
        chkLight = new T.PointLight(0xff3030, 0, 3.2, 2); sc.add(chkLight);
        selRing = flat(new T.RingGeometry(.37, .45, 64), add(0xffd27a, { opacity: .9 }), .011, 4);
        thinkRing = flat(new T.RingGeometry(.36, .46, 64), add(0x8fa2ff, { opacity: .6 }), .011, 4);
        hoverMesh = flat(new T.PlaneGeometry(.98, .98), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, toneMapped: false }), .006);
        burst = flat(new T.RingGeometry(.3, .38, 64), add(0xffcf5a), .02, 5);
        { const dg = new T.CircleGeometry(.16, 40), rg = new T.RingGeometry(.4, .5, 56); for (let i = 0; i < 28; i++) { const m = flat(dg, new T.MeshBasicMaterial({ color: 0x0b0b0b, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), .007, 3); marks.push({ m, dg, rg, t: 0, delay: 0, max: .28 }); } }
        if (!lo && !REDUCED) {
            const n = 40, g = new T.BufferGeometry(), P = new Float32Array(n * 3), S = []; for (let i = 0; i < n; i++) { S.push(Math.random() * 8 - 4, 1 + Math.random() * 3, Math.random() * 8 - 4, Math.random() * 6.28); P[i * 3] = S[i * 4]; P[i * 3 + 1] = S[i * 4 + 1]; P[i * 3 + 2] = S[i * 4 + 2]; }
            g.setAttribute('position', new T.BufferAttribute(P, 3)); const pm = new T.PointsMaterial({ color: 0xffe6b8, size: .035, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending });
            motes = { pts: new T.Points(g, pm), P, S, n }; motes.pts.frustumCulled = false; sc.add(motes.pts);
        }
        // pieces
        geos = buildGeos(T, lo ? 24 : 44);
        const gt = new T.CanvasTexture(grainCanvas()); gt.colorSpace = T.SRGBColorSpace; gt.wrapS = gt.wrapT = T.RepeatWrapping;
        const blobT = new T.CanvasTexture(radialCanvas('blob', [[0, 'rgba(0,0,0,.95)'], [.35, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']], 64));
        mats = {
            w: new T.MeshPhysicalMaterial({ color: 0xf1e6d2, map: gt, roughness: .32, clearcoat: .6, clearcoatRoughness: .15, sheen: .2, sheenColor: new T.Color(0xfff2da), sheenRoughness: .6 }),
            b: new T.MeshPhysicalMaterial({ color: 0x241b16, map: gt, roughness: .3, clearcoat: .85, clearcoatRoughness: .08 }),
            dark: new T.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .8 }),
            blob: new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, toneMapped: false, opacity: lo ? .7 : .5 }),
            blobGeo: new T.PlaneGeometry(1, 1)
        };
        setTheme(LSget('lr_ch_theme') || 'walnut');
        azS = G3.spring(0, { k: 30, c: 11 }); offA = G3.spring(0, { k: 60, c: 15 }); offP = G3.spring(0, { k: 60, c: 15 }); push = G3.spring(0, { k: 26, c: 10 });
        st.onResize = (w) => { phi = w < 520 ? .42 : .5; fit(); wake(); }; fit();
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
            if (r[5]) { Object.assign(tableMat, { map: r[5].map, normalMap: r[5].normalMap || null, roughnessMap: r[5].roughnessMap || null }); tableMat.color.setHex(0x6e5444); tableMat.roughness = .8; tableMat.needsUpdate = true; }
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
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { P.push([sx * OH, .04, sz * OH], [sx * OH, -.4, sz * OH], [sx * 3.5, 1.0, sz * 3.5], [sx * 4.45, .5, sz * TRAY_Z], [sx * 4.45, -.38, sz * (TRAY_Z + .45)]); }
        let d = 20, tz = 0;
        for (let it = 0; it < 60; it++) {
            camAt(cam, az, phi, d, tz); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
            for (const p of P) { v.set(p[0], p[1], p[2]).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
            const s = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .975; d *= Math.pow(s, .85); tz -= (y0 + y1) / 2 * 1.8;
        }
        return { d, tz };
    }
    function fit() { fit0 = solve(0); fit45 = solve(Math.PI / 4); st.scene.fog.near = fit0.d + 7; st.scene.fog.far = fit0.d + 26; placeCam(); }
    function placeCam() {
        const az = azS.x, k = Math.abs(Math.sin(2 * az)), d0 = fit0.d + (fit45.d - fit0.d) * k, tz = fit0.tz + (fit45.tz - fit0.tz) * k;
        const breath = REDUCED ? 0 : Math.sin(time * .785) * .007 * Math.max(0, 1 - Math.max(0, time - lastInput - 9) / 3);
        let ox = 0, oz = 0, pd = 1; const p = push.x; if (p > .0005 && mate) { ox = mate.kx * .3 * p; oz = mate.kz * .3 * p; pd = 1 - .15 * p; }
        camAt(st.camera, az + offA.x + breath, phi + offP.x - .07 * Math.sin(Math.min(Math.PI, Math.abs(az % Math.PI))) , d0 * pd, tz, ox, oz);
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
        r.ly.set(0);
    }
    function land(r) {
        if (r.swap) { setType(r, r.swap); r.swap = 0; r.pop.x = .5; r.pop.to(1); if (!REDUCED) G3.fx.sparks(st, { x: r.g.position.x, y: .5, z: r.g.position.z }, 0xffe08a, 30); }
        if (!REDUCED) { r.sqz.x = .9; r.sqz.v = -1.2; dust(r.g.position.x, r.g.position.z, (r.code & 7) >= 5 ? 1.2 : .9); }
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
    function shadowAt(r, x, y, z, base, s) { const hy = Math.max(0, y - base); r.blob.position.set(x, base + .003, z); const bs = r.bs * (1 + hy * 1.1) * s; r.blob.scale.set(bs, bs, 1); r.blob.visible = r.g.visible; }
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
        const sel = cur && cur.sel === r.sq && !r.arc ? 1.05 : 1, xz = 1 + (1 - s) * .45;
        g.scale.set(pp * sel * xz, pp * sel * s, pp * sel * xz);
        if (lean) { g.rotation.x = -Math.cos(la) * lean; g.rotation.z = Math.sin(la) * lean; } else if (g.rotation.x || g.rotation.z) { g.rotation.x = 0; g.rotation.z = 0; }
        if (r.topple) busy = stepTopple(r, dt) || busy;
        shadowAt(r, x, y, z, 0, pp);
        return busy;
    }
    /* the mated king tips over on the edge of its base, bounces once and lies still */
    function stepTopple(r, dt) {
        const o = r.topple; o.t += dt; const t = o.t; let a;
        if (t < .55) a = 1.36 * Math.pow(t / .55, 2.2); else a = 1.36 - .14 * Math.sin((t - .55) * 13) * Math.exp(-(t - .55) * 7);
        if (!o.hit && t >= .55) { o.hit = true; G3.sfx.thud(); G3.buzz(30); st.shake(.12); dust(r.g.position.x + o.wx * .7, r.g.position.z + o.wz * .7, 1.3); }
        r.pv.quaternion.setFromAxisAngle(o.axis, a);
        return t < 1.4;
    }
    function untopple(r) { r.topple = null; r.pv.quaternion.identity(); r.pv.position.set(0, 0, 0); r.ct.position.set(0, 0, 0); }
    function stepTray(r, dt) {
        const g = r.g; let busy = false;
        if (r.fly) {
            const f = r.fly;
            if (f.delay > 0) { f.delay -= dt; shadowAt(r, g.position.x, g.position.y, g.position.z, 0, 1); return true; }
            if (!f.hit) { f.hit = true; f.x0 = g.position.x; f.z0 = g.position.z; impact(g.position.x, g.position.z); }
            f.t += dt; const p = Math.min(1, f.t / f.dur), e = easeO(p);
            const x = f.x0 + (r.tx - f.x0) * e, z = f.z0 + (r.tz - f.z0) * e, y = TRAY_Y * p + 1.5 * Math.sin(Math.PI * p);
            g.position.set(x, y, z); g.rotation.x = (1 - e) * f.sx; g.rotation.z = (1 - e) * f.sz; r.ts = 1 + (.58 - 1) * e; g.scale.setScalar(r.ts);
            if (p >= 1) { r.fly = null; g.rotation.x = 0; g.rotation.z = 0; r.sx.set(r.tx); r.sz.set(r.tz); r.sqz.x = .85; r.sqz.v = -1; }
            shadowAt(r, x, y, z, y > .2 ? 0 : TRAY_Y, r.ts); r.blob.visible = p > .6;
            return true;
        }
        if (r.delay > 0) { r.delay -= dt; if (r.delay > 0) return true; g.visible = true; }
        r.sx.to(r.tx); r.sz.to(r.tz); const x = r.sx.step(dt), z = r.sz.step(dt), s = r.sqz.step(dt), pp = r.pop.step(dt);
        busy = !r.sx.rest || !r.sz.rest || !r.sqz.rest || !r.pop.rest;
        r.ts = .58; g.position.set(x, TRAY_Y, z); g.scale.set(r.ts * pp, r.ts * pp * s, r.ts * pp);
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
        if (cur.sel >= 0) soft(cur.sel, 'rgba(120,205,120,.42)', 'rgba(170,240,160,.6)');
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
            const cap = !!cur.b[q]; k.m.geometry = cap ? k.rg : k.dg; k.max = cap ? .32 : .28; k.m.position.set(sqX(q), .007, sqZ(q));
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
        chkMesh.visible = chkRing.visible = s.chk >= 0;
        if (s.chk >= 0) { chkMesh.position.set(sqX(s.chk), .008, sqZ(s.chk)); chkRing.position.set(sqX(s.chk), .012, sqZ(s.chk)); chkLight.position.set(sqX(s.chk), 1.6, sqZ(s.chk)); } else chkLight.intensity = 0;
        if (newChk && anim && !REDUCED) { const fire = () => { st.shake(.15); G3.buzz([18, 40, 18]); }; if (mover && mover.arc) mover.onLand = fire; else fire(); }
        checkMate(s, mover);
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
                    const code = (col << 3) | ty, x = -4.05 + i * .56;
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
            let wx = sqX(s.chk) - mx, wz = sqZ(s.chk) - mz; const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l;
            const win = over.winner === G.color, delay = (mover && mover.arc ? mover.arc.dur : 0) + .35;
            mate = { k, kx: sqX(s.chk), kz: sqZ(s.chk), win, t: -delay, started: false, wx, wz };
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
                r.topple = { t: 0, axis: new T.Vector3(lz, 0, -lx).normalize(), hit: false, wx: m.wx, wz: m.wz };
                push.to(1);
            }
            burst.visible = true; burst.position.set(m.kx, .02, m.kz); burst.scale.setScalar(.5); burst.material.opacity = 1;
            G3.fx.sparks(st, { x: m.kx, y: .6, z: m.kz }, 0xffd36a, st.tier === 'low' ? 18 : 46);
            if (m.win) { G3.fx.confetti(st, { x: m.kx, y: 1.2, z: m.kz }, { speed: 3.5, n: 110 }); G3.sfx.win(); }
        }
        if (burst.visible) { const p = Math.min(1, m.t / .9); burst.scale.setScalar(.5 + p * 5); burst.material.opacity = 1 - p; if (p >= 1) burst.visible = false; }
        if (m.t > 2.4 && push.target > 0) push.to(0);
        return m.t < 2.5;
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
        placeCam();
        for (const d of dusts) if (d.on) { d.t += dt; const p = Math.min(1, d.t / .32); d.m.scale.setScalar(d.s * (1 + p * 1.4)); d.m.material.opacity = .5 * (1 - p); if (p >= 1) { d.on = false; d.m.visible = false; } busy = true; }
        if (chkRing.visible) { const p = REDUCED ? .5 : (time % .8) / .8; chkRing.scale.setScalar(1 + .25 * p); chkRing.material.opacity = 1 - p * .85; chkMesh.material.opacity = .65 + .35 * Math.sin(time * 7.85); chkLight.intensity = 3 + 2.5 * Math.sin(time * 7.85); if (!REDUCED) busy = true; }
        if (selRing.visible) { const s = selRing.scale.x; if (s < 1) { selRing.scale.setScalar(Math.min(1, s + dt * 4)); busy = true; } selRing.material.opacity = .65 + .25 * Math.sin(time * 4); }
        for (const k of marks) if (k.m.visible && k.m.material.opacity < k.max) { k.t += dt; k.m.material.opacity = k.max * Math.max(0, Math.min(1, (k.t - k.delay) / .12)); busy = true; }
        if (hintT < 1) { hintT = Math.min(1, hintT + dt / .4); drawMarks(); busy = true; }
        const G = game();
        if (G && G.thinking && !G.over) {
            const kc = 6 | (G.pos.side << 3), kr = recs.find((r) => r.code === kc);
            if (kr) { thinkRing.visible = true; thinkRing.position.set(kr.g.position.x, .011, kr.g.position.z); thinkRing.material.opacity = .35 + .3 * Math.sin(time * 3.5); busy = true; }
        } else thinkRing.visible = false;
        if (motes) { const P = motes.P, S = motes.S; for (let i = 0; i < motes.n; i++) { const ph = S[i * 4 + 3]; P[i * 3] = S[i * 4] + Math.sin(time * .21 + ph) * .5; P[i * 3 + 1] = S[i * 4 + 1] + Math.sin(time * .13 + ph * 2) * .4; P[i * 3 + 2] = S[i * 4 + 2] + Math.cos(time * .17 + ph) * .5; } motes.pts.geometry.attributes.position.needsUpdate = true; }
        if (!busy) { if ((idle += dt) > .3) st.stop(); } else idle = 0;
    }

    /* ---------- input ---------- */
    let ray = null, v2 = null, pl0 = null, plL = null, hitV = null;
    function aim(e) {
        if (!ray) { ray = new T.Raycaster(); v2 = new T.Vector2(); pl0 = new T.Plane(new T.Vector3(0, 1, 0), 0); plL = new T.Plane(new T.Vector3(0, 1, 0), -.42); hitV = new T.Vector3(); }
        const b = st.canvas.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, st.camera);
    }
    const toSq = (x, z) => { const f = Math.floor(x + 4), rk = Math.floor(4 - z); return f < 0 || f > 7 || rk < 0 || rk > 7 ? -1 : rk * 16 + f; };
    function planeSq() { return ray.ray.intersectPlane(pl0, hitV) ? toSq(hitV.x, hitV.z) : -1; }
    function pickSq(e) {
        aim(e); const ps = planeSq(); let pc = -1;
        const hits = ray.intersectObjects(recs.map((r) => r.body), false); if (hits.length) pc = hits[0].object.userData.rec.sq;
        const tg = cur ? cur.targets : [];
        if (pc >= 0 && tg.includes(pc)) return pc; if (ps >= 0 && tg.includes(ps)) return ps; return pc >= 0 ? pc : ps;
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
            if (ray.ray.intersectPlane(plL, hitV)) { r.drag = true; r.dx = Math.max(-4.3, Math.min(4.3, hitV.x)); r.dz = Math.max(-4.3, Math.min(4.3, hitV.z)); r.ly.to(.45); const h = toSq(r.dx, r.dz), hv = cur && cur.targets.includes(h) ? h : -1; if (hv !== hoverSq) { hoverSq = hv; hoverMesh.visible = hv >= 0; if (hv >= 0) hoverMesh.position.set(sqX(hv), .006, sqZ(hv)); } }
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

    /* ---------- chess-screen polish while 3D is on ---------- */
    function uiOn() {
        if (!D.getElementById('ch3-ui')) { const s = D.createElement('style'); s.id = 'ch3-ui'; s.textContent = CSS; D.head.appendChild(s); }
        const view = D.getElementById('view-chess'); if (view) view.classList.add('ch3-on'); D.body.classList.add('ch3-ui');
        const tagClocks = () => { D.querySelectorAll('#view-chess .ch-clock').forEach((c) => c.classList.toggle('ch3-inf', c.textContent.trim() === '—' || c.textContent.trim() === '')); };
        const mo = new MutationObserver(tagClocks); ['ch-top', 'ch-bot'].forEach((id) => { const e = D.getElementById(id); if (e) mo.observe(e, { childList: true, subtree: true, characterData: true }); }); tagClocks();
        const th = D.getElementById('ch-think'), sync = () => { if (view && th) view.classList.toggle('ch3-thinking', th.style.display !== 'none'); wake(); };
        const mo2 = new MutationObserver(sync); if (th) mo2.observe(th, { attributes: true, attributeFilter: ['style'] }); sync();
        /* hold the result sheet until the mating move has landed and the king has fallen */
        const res = D.getElementById('ch-result'); let busy = false, tmr = 0;
        const mo3 = new MutationObserver(() => {
            if (busy || !res.classList.contains('show')) return;
            const G = game(); if (G && G.over) res.dataset.res = G.over.winner === -1 ? 'd' : G.over.winner === G.color ? 'w' : 'l';
            if (G && G.over && G.over.reason === 'Checkmate' && !mate && cur && st) { checkMate(cur, null); wake(); }
            const wait = holdUntil - performance.now();
            if (wait > 30 && CH3D.on) { busy = true; res.classList.remove('show'); busy = false; clearTimeout(tmr); tmr = setTimeout(() => { busy = true; res.classList.add('show'); busy = false; }, wait); }
        });
        if (res) mo3.observe(res, { attributes: true, attributeFilter: ['class'] });
        const pick = (e) => { if (e.target.closest && e.target.closest('#cz-pick [data-t]')) setTimeout(() => { if (st && cur) { setTheme(LSget('lr_ch_theme') || 'walnut'); wake(); } }, 0); };
        D.addEventListener('click', pick, true);
        uiOff = [() => mo.disconnect(), () => mo2.disconnect(), () => { mo3.disconnect(); clearTimeout(tmr); if (busy === false && holdUntil > performance.now() && res && !res.classList.contains('show') && game() && game().over) res.classList.add('show'); }, () => D.removeEventListener('click', pick, true)];
    }
    function uiOffAll() {
        uiOff.forEach((f) => { try { f(); } catch (e) { } }); uiOff = [];
        const s = D.getElementById('ch3-ui'); if (s) s.remove(); const v = D.getElementById('view-chess'); if (v) v.classList.remove('ch3-on', 'ch3-thinking'); D.body.classList.remove('ch3-ui');
        D.querySelectorAll('#view-chess .ch-clock.ch3-inf').forEach((c) => c.classList.remove('ch3-inf'));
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
            apply(v, !!animate);
        },
        destroy() {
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
