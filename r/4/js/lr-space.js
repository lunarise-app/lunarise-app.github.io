/* ===== LunaRise space background (v148): a calm, silky sky of baked layers =====
   Everything heavy is drawn ONCE (stars, Milky Way, nebula, planet textures) and then only moved with transform/opacity,
   so the page never re-draws the sky: no WebGL, no per-frame work, nothing that can lose its context and flash.
   Planets: Mercury, Venus, Earth (+ Moon), Mars, Jupiter, Saturn, Uranus, Neptune. No Sun. */
(function () {
    'use strict';
    var D = document, H = D.documentElement, TAU = Math.PI * 2;
    var coarse = false, weak = false;
    try { coarse = matchMedia('(pointer:coarse)').matches; weak = ((navigator.hardwareConcurrency || 8) <= 4 && coarse) || (navigator.deviceMemory || 8) <= 2; } catch (e) { }
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var sm = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    var idle = function (f) { try { if ('requestIdleCallback' in window) return requestIdleCallback(f, { timeout: 600 }); } catch (e) { } return setTimeout(f, 40); };
    var tick = function () { return new Promise(function (r) { setTimeout(r, 0); }); };

    /* ---------- seeded random + 3D noise (continuous on a sphere: no seams) ---------- */
    function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    var perm = new Uint8Array(512);
    (function () { var p = [], i, r = rng(90210); for (i = 0; i < 256; i++) p.push(i); for (i = 255; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; } for (i = 0; i < 512; i++) perm[i] = p[i & 255]; })();
    function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    function lerp(a, b, t) { return a + t * (b - a); }
    function grad(h, x, y, z) { h &= 15; var u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
    function noise(x, y, z) {
        var fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), X = fx & 255, Y = fy & 255, Z = fz & 255;
        x -= fx; y -= fy; z -= fz; var u = fade(x), v = fade(y), w = fade(z);
        var A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
        return lerp(lerp(lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
            lerp(lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    }
    function fb(x, y, z, o) { var a = .5, f = 1, s = 0, n = 0; for (var i = 0; i < o; i++) { s += a * noise(x * f, y * f, z * f); n += a; a *= .5; f *= 2.03; } return clamp((s / n * .5 + .5 - .5) * 1.85 + .5, 0, 1); }

    /* ---------- planet colours (each returns r,g,b in the shared array O) ---------- */
    var O = [0, 0, 0];
    function mixc(a, b, t) { O[0] = a[0] + (b[0] - a[0]) * t; O[1] = a[1] + (b[1] - a[1]) * t; O[2] = a[2] + (b[2] - a[2]) * t; }
    function over(c, t) { O[0] += (c[0] - O[0]) * t; O[1] += (c[1] - O[1]) * t; O[2] += (c[2] - O[2]) * t; }
    function pal(stops, t) { t = clamp(t, 0, 1) * (stops.length - 1); var i = Math.min(stops.length - 2, Math.floor(t)); mixc(stops[i], stops[i + 1], t - i); }
    var SNOW = [240, 246, 252];
    var SPEC = 0, LIT = 0;
    var F = {
        earth: function (x, y, z, lat) {
            var h = fb(x * 1.1 + 3.1, y * 1.1, z * 1.1, 6) * .78 + fb(x * 3.2 + 8, y * 3.2, z * 3.2, 5) * .22, al = Math.abs(lat), sea = .56;
            SPEC = 0; LIT = 0;
            var dd = sm(sea - .2, sea, h); mixc([3, 16, 54], [16, 90, 150], dd * dd); over([40, 172, 198], sm(sea - .06, sea, h) * .6);
            var oR = O[0], oG = O[1], oB = O[2], ls = sm(sea - .002, sea + .014, h);
            if (ls > 0) {
                var e = sm(sea, sea + .25, h), m = fb(x * 2.6 + 9, y * 2.6, z * 2.6, 5), dry = sm(.52, .68, fb(x * 2 + 40, y * 2, z * 2, 4)) * (1 - sm(.35, 1.1, al) * .75);
                mixc([58, 112, 46], [26, 74, 38], sm(.4, .7, m)); over([208, 178, 114], dry * .9); over([122, 100, 80], sm(.5, .8, e) * .8); over(SNOW, sm(.84, .97, e));
                over([214, 196, 140], (1 - sm(sea, sea + .03, h)) * .55);
                LIT = sm(.64, .74, fb(x * 18 + 2, y * 18, z * 18, 3)) * sm(.5, .7, fb(x * 4 + 6, y * 4, z * 4, 3)) * (1 - dry * .7) * (1 - sm(.9, 1.2, al)) * ls;
                O[0] = oR + (O[0] - oR) * ls; O[1] = oG + (O[1] - oG) * ls; O[2] = oB + (O[2] - oB) * ls;
            }
            SPEC = 1 - ls * .88;
            var cap = sm(1.12, 1.3, al + (fb(x * 4, y * 4, z * 4, 3) - .5) * .3); over([240, 247, 253], cap); SPEC *= 1 - cap; LIT *= 1 - cap;
        },
        venus: function (x, y, z) {
            var q = fb(x * 1.3, y * 1.3, z * 1.3, 4), v = fb(x * 2.4 + q * 1.2, y * 2.4, z * 2.4 + q * 1.2, 6);
            mixc([168, 68, 30], [248, 172, 70], sm(.25, .75, v));
            var rg = clamp(1 - Math.abs(noise(x * 3.6 + q, y * 3.6, z * 3.6 + q) * 2.2), 0, 1); over([255, 228, 146], rg * rg * rg * .6);
            var r2 = clamp(1 - Math.abs(noise(x * 8, y * 8, z * 8) * 2.2), 0, 1); over([255, 214, 120], Math.pow(r2, 6) * .4);
            over([96, 30, 20], sm(.62, .82, fb(x * 1.6 + 9, y * 1.6, z * 1.6, 3)) * .42);
        },
        mars: function (x, y, z, lat, lon) {
            var al = Math.abs(lat), h = fb(x * 1.8 + 5, y * 1.8, z * 1.8, 7), d = fb(x * 1.1 + 21, y * 1.1, z * 1.1, 4);
            mixc([178, 80, 42], [228, 142, 88], sm(.3, .72, h)); over([236, 176, 124], sm(.62, .85, fb(x * 3 + 7, y * 3, z * 3, 4)) * .35);
            over([66, 36, 30], sm(.5, .58, d) * (1 - sm(.95, 1.3, al)) * .74 * (.6 + .4 * fb(x * 5, y * 5, z * 5, 3)));
            var cy = lat + .12 + (fb(x * 2, y * 2, z * 2, 3) - .5) * .12, dl = lon - 3.3; if (dl > Math.PI) dl -= TAU; if (dl < -Math.PI) dl += TAU;
            over([84, 40, 30], (1 - sm(0, .03, Math.abs(cy))) * (1 - sm(.5, .9, Math.abs(dl))) * .8);
            over([246, 242, 238], sm(1.36, 1.48, al + (fb(x * 4, y * 4, z * 4, 2) - .5) * .12) * .92);
        },
        jupiter: function (x, y, z, lat, lon) {
            var w = noise(x * 2.2, y * .7, z * 2.2) * .9 + noise(x * 5, y * 1.6, z * 5) * .35, sb = Math.sin(lat * 11 + (fb(x * 1.2, y * .5, z * 1.2, 4) - .5) * 1.2 + w * .3) * .5 + .5, s2 = Math.sin(lat * 27 + w * .9) * .5 + .5;
            pal([[238, 224, 198], [220, 164, 108], [180, 100, 54], [236, 214, 182], [140, 74, 46], [226, 176, 124]], clamp(sb * .9 + s2 * .1, 0, 1));
            var t = fb(x * 4, y * 24, z * 4, 5), k = .88 + t * .26; O[0] *= k; O[1] *= k; O[2] *= k;
            var dl = lon - 2.0; if (dl > Math.PI) dl -= TAU; if (dl < -Math.PI) dl += TAU;
            var dx = dl / .38, dy = (lat + .42) / .16, d = dx * dx + dy * dy; if (d < 2.4) { over([238, 214, 186], sm(.8, 2.2, d) * .55); over([178, 60, 34], 1 - sm(.3, 1, d)); over([214, 120, 84], (1 - sm(.1, .5, d)) * .35 * fb(x * 9, y * 9, z * 9, 3)); }
            var o1 = lon - 5.1; if (o1 > Math.PI) o1 -= TAU; if (o1 < -Math.PI) o1 += TAU; var ox = o1 / .09, oy = (lat + .55) / .045, od = ox * ox + oy * oy; over([250, 244, 232], (1 - sm(.4, 1, od)) * .9);
        },
        saturn: function (x, y, z, lat) {
            var w = fb(x * 1.1, y * .5, z * 1.1, 4), b = Math.sin(lat * 13 + w * 2.4) * .5 + .5, b2 = Math.sin(lat * 31 + w * 3) * .5 + .5;
            mixc([206, 176, 122], [244, 228, 180], b * .8 + b2 * .12); over([142, 148, 150], sm(1.25, 1.5, lat) * .4); over([160, 146, 120], sm(1.2, 1.5, -lat) * .25);
            var t = fb(x * 4, y * 18, z * 4, 4); O[0] *= .93 + t * .12; O[1] *= .93 + t * .12; O[2] *= .93 + t * .12;
        },
        uranus: function (x, y, z, lat) {
            var b = Math.sin(lat * 8 + fb(x, y * .5, z, 3) * 2) * .5 + .5, s = fb(x * 1.5, y * 7, z * 1.5, 4);
            mixc([118, 202, 218], [188, 238, 240], .25 + .5 * (lat / 1.57 * .5 + .5) + b * .08); over([214, 250, 250], sm(.62, .85, s) * .22); over([224, 252, 252], sm(1.1, 1.5, lat) * .3);
        },
        neptune: function (x, y, z, lat, lon) {
            var b = Math.sin(lat * 7 + fb(x, y * .6, z, 3) * 1.2) * .5 + .5;
            mixc([20, 56, 176], [52, 104, 222], b * .75); var s = fb(x * 1.4, y * 9, z * 1.4, 5); over([206, 228, 255], sm(.64, .82, s) * .5);
            var dl = lon - 4.0; if (dl > Math.PI) dl -= TAU; if (dl < -Math.PI) dl += TAU; var dx = dl / .3, dy = (lat + .35) / .14, d = dx * dx + dy * dy; over([10, 26, 100], (1 - sm(.4, 1, d)) * .85);
            var cx = (dl - .55) / .12, cyy = (lat + .5) / .04; over([240, 248, 255], (1 - sm(.3, 1, cx * cx + cyy * cyy)) * .7);
        },
        mercury: function (x, y, z) {
            var v = fb(x * 3, y * 3, z * 3, 6), pl = sm(.5, .62, fb(x * 1.4 + 3, y * 1.4, z * 1.4, 4));
            mixc([92, 86, 80], [176, 164, 150], v); over([150, 126, 106], pl * .25); over([120, 112, 108], pl * .3);
        },
        moon: function (x, y, z) {
            var v = fb(x * 3.4, y * 3.4, z * 3.4, 6), m = sm(.46, .56, fb(x * 1.2 + 5, y * 1.2, z * 1.2, 5)), tint = fb(x * 1.6 + 13, y * 1.6, z * 1.6, 3);
            mixc([128, 126, 124], [208, 205, 198], v); over([54, 72, 112], m * .9 * (1 - tint * .35)); over([142, 106, 78], (1 - m) * sm(.55, .8, tint) * .3);
        }
    };
    function craters(ctx, w, h, n, seed, str, rays) {
        var r = rng(seed);
        for (var i = 0; i < n; i++) {
            var x = r() * w, y = h * (.14 + .72 * r()), rad = (rays ? .005 + Math.pow(r(), 3.2) * .05 : .012 + Math.pow(r(), 2.2) * .06) * h, k = 0;
            for (k = -1; k <= 1; k++) {
                var cx = x + k * w; if (cx + rad < 0 || cx - rad > w) continue;
                if (rays && rad > .03 * h) { ctx.save(); ctx.lineCap = 'round'; for (var q = 0; q < 11; q++) { var a = r() * TAU, l0 = rad * 1.1, l1 = rad * (2.6 + r() * 2.8); ctx.strokeStyle = 'rgba(255,255,255,' + (.05 + r() * .06) * str + ')'; ctx.lineWidth = Math.max(1, rad * .05); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * l0, y + Math.sin(a) * l0); ctx.lineTo(cx + Math.cos(a) * l1, y + Math.sin(a) * l1); ctx.stroke(); } ctx.restore(); }
                var g = ctx.createRadialGradient(cx - rad * .28, y - rad * .28, rad * .1, cx, y, rad);
                g.addColorStop(0, 'rgba(0,0,0,' + (.26 * str) + ')'); g.addColorStop(.7, 'rgba(0,0,0,' + (.16 * str) + ')'); g.addColorStop(.86, 'rgba(255,255,255,' + (.2 * str) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, y, rad, 0, TAU); ctx.fill();
            }
        }
    }
    function mk(w, h) { var c = D.createElement('canvas'); c.width = w; c.height = h; return c; }
    /* one full turn of the planet as a 2:1 map; returns a canvas twice as wide (two turns) so it can slide forever */

    /* Saturn's rings, flat; the page squashes and tilts them */
    function bakeRing(R) {
        var c = mk(R * 2, R * 2), x = c.getContext('2d'), cx = R, cy = R;
        function band(r0, r1, col, a) { x.beginPath(); x.arc(cx, cy, r1 * R, 0, TAU); x.arc(cx, cy, r0 * R, 0, TAU, true); x.fillStyle = 'rgba(' + col + ',' + a + ')'; x.fill('evenodd'); }
        var rd = rng(55);
        band(.58, .66, '120,108,92', .35); band(.66, .8, '176,158,126', .6); band(.8, .83, '120,108,92', .2);
        band(.83, .97, '236,216,170', .86); band(.97, .985, '70,60,50', .15); band(.985, 1, '218,198,152', .7);
        for (var i = 0; i < 60; i++) { var r0 = .6 + rd() * .38; band(r0, r0 + .004 + rd() * .01, rd() < .5 ? '255,244,214' : '90,76,60', .16 + rd() * .16); }
        return c;
    }

    /* ---------- the sky: Milky Way, nebula, stars ---------- */
    var STAR_COL = [[155, 176, 255], [202, 215, 255], [248, 247, 255], [255, 244, 232], [255, 210, 161], [255, 184, 108]], STAR_W = [.06, .2, .7, .86, .96, 1];
    function starColor(r) { for (var i = 0; i < STAR_W.length; i++) if (r < STAR_W[i]) return STAR_COL[i]; return STAR_COL[2]; }
    function blob(x, cx, cy, r, rgb, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.5, 'rgba(' + rgb + ',' + (a * .42) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    function bakeNebula(c) {
        var w = c.width, h = c.height, x = c.getContext('2d'), r = rng(4242), s = Math.max(w, h);
        x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .42; /* real space: near black, only a faint deep-blue glow */
        var ang = -.5, ca = Math.cos(ang), sa = Math.sin(ang);
        /* a wide, soft Milky Way band running across the sky */
        for (var i = 0; i < 70; i++) {
            var t = (i / 69 - .5) * 1.5 * s, off = (r() - .5) * s * .09, px = w * .5 + ca * t - sa * off, py = h * .52 + sa * t + ca * off, rad = s * (.1 + r() * .16);
            blob(x, px, py, rad, r() < .5 ? '60,100,200' : '80,130,225', .05 + r() * .05);
        }
        /* coloured clouds of gas */
        var cl = [['28,70,230', .2], ['20,120,210', .16], ['44,64,200', .16], ['10,150,200', .11], ['70,120,245', .14]];
        for (i = 0; i < 16; i++) { var c0 = cl[i % cl.length], t2 = (r() - .5) * 1.2 * s, o2 = (r() - .5) * s * .24; blob(x, w * .5 + ca * t2 - sa * o2, h * .5 + sa * t2 + ca * o2, s * (.12 + r() * .2), c0[0], c0[1] * (.6 + r() * .6)); }
        /* a warm bright core */
        blob(x, w * .64, h * .36, s * .2, '190,220,255', .07); blob(x, w * .34, h * .66, s * .18, '120,170,255', .06);
        /* dark dust lanes */
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        for (i = 0; i < 46; i++) { var t3 = (r() - .5) * 1.3 * s, o3 = (r() - .5) * s * .07; blob(x, w * .5 + ca * t3 - sa * o3, h * .52 + sa * t3 + ca * o3, s * (.025 + r() * .06), '0,4,16', .2 + r() * .2); }
    }
    function bakeStars(c, tw) {
        var w = c.width, h = c.height, x = c.getContext('2d'), r = rng(tw ? 777 : 1337), s = Math.max(w, h), u = Math.max(1, w / 1000), ang = -.5, ca = Math.cos(ang), sa = Math.sin(ang);
        x.clearRect(0, 0, w, h);
        function star(px, py, sz, a, col) {
            x.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')';
            if (sz < 1.2 * u) x.fillRect(px, py, sz, sz); else { x.beginPath(); x.arc(px, py, sz * .6, 0, TAU); x.fill(); }
        }
        if (!tw) {
            var N = Math.round(1500 * (w * h) / (1000 * 700)); if (weak) N = Math.round(N * .6);
            for (var i = 0; i < N; i++) { var m = Math.pow(r(), 3.2); star(r() * w, r() * h, (.5 + m * 1.1) * u, .22 + m * .7, starColor(r())); }
            /* thicker along the Milky Way */
            for (i = 0; i < N * 1.6; i++) { var t = (r() - .5) * 1.6 * s, g = (r() + r() + r() - 1.5) * s * .11; star(w * .5 + ca * t - sa * g, h * .52 + sa * t + ca * g, (.4 + Math.pow(r(), 3) * .8) * u, .1 + r() * .36, starColor(r())); }
        } else {
            for (i = 0; i < 64; i++) { var px = r() * w, py = r() * h, sz = (.9 + r() * 1.1) * u, col = starColor(r()); x.save(); x.globalAlpha = .45; var gg = x.createRadialGradient(px, py, 0, px, py, sz * 4.5); gg.addColorStop(0, 'rgba(' + col.join(',') + ',.5)'); gg.addColorStop(1, 'rgba(' + col.join(',') + ',0)'); x.fillStyle = gg; x.fillRect(px - sz * 5, py - sz * 5, sz * 10, sz * 10); x.restore(); star(px, py, sz, .95, col); }
        }
    }
    function bakeBright(c) {   /* a few big, soft stars with fine cross-flares */
        var w = c.width, h = c.height, x = c.getContext('2d'), r = rng(9091), u = Math.max(1, w / 1000);
        for (var i = 0; i < 14; i++) {
            var px = r() * w, py = r() * h, rad = (6 + r() * 12) * u, col = starColor(r() * .9), cs = col.join(',');
            var g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, 'rgba(' + cs + ',.9)'); g.addColorStop(.18, 'rgba(' + cs + ',.35)'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
            x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(px, py, Math.max(.8, rad * .07), 0, TAU); x.fill();
            var L = rad * (1.1 + r() * .9); x.fillStyle = 'rgba(' + cs + ',.22)'; x.fillRect(px - L, py - .35 * u, L * 2, .7 * u); x.fillRect(px - .35 * u, py - L, .7 * u, L * 2);
        }
    }

    /* ---------- planets: layout (landscape / portrait), look and spin ---------- */
    var PLANETS = [
        { k: 'jupiter', diff: 0.1, hp: 110, beta: 6, rim: .22, glow2: '255,214,170', T: 60, s: 36, L: [85, 24], P: [76, 17], per: 170, dx: '-1.2vmin', dy: '.8vmin', dur: 90, tex: {} },
        { k: 'saturn', diff: 0.09, hp: 130, beta: 17, rim: .3, glow2: '255,226,170', T: 34, s: 17, L: [47, 18], P: [28, 31], per: 220, tilt: -20, ring: 2.35, dx: '1vmin', dy: '1.2vmin', dur: 110, tex: {} },
        { k: 'earth', hp: 140, beta: 12, rim: 1, glow2: '96,168,255', T: 56, s: 31, L: [14, 76], P: [24, 80], per: 320, cper: 210, tilt: -14, glow: '96,168,255', dx: '.8vmin', dy: '-1vmin', dur: 120, tex: { cloud: 1 } },
        { k: 'moon', hp: 380, beta: 4, rim: 0, hard: 1, T: 44, s: 6.4, L: [29, 61], P: [48, 69], per: 900, dx: '-.6vmin', dy: '.5vmin', dur: 70, tex: { craters: 46, seed: 31, cs: 1.1 } },
        { k: 'mars', hp: 150, beta: 10, rim: .55, glow2: '255,150,100', T: 46, s: 8.6, L: [63, 77], P: [63, 59], per: 520, tilt: -10, glow: '255,150,100', dx: '.8vmin', dy: '.8vmin', dur: 84, tex: { craters: 8, seed: 12, cs: .5 } },
        { k: 'venus', hp: -420, beta: 4, rim: .9, glow2: '255,200,120', T: 48, s: 11.5, L: [37, 55], P: [17, 56], per: 700, rev: 1, glow: '255,222,160', dx: '-.6vmin', dy: '-.8vmin', dur: 96, tex: {} },
        { k: 'mercury', hp: 420, beta: 4, rim: 0, hard: 1, T: 40, s: 4.4, L: [66, 40], P: [76, 46], per: 900, dx: '.5vmin', dy: '.5vmin', dur: 60, tex: { craters: 60, seed: 5, cs: 1 } },
        { k: 'uranus', diff: 0.04, hp: -190, beta: 26, rim: .75, glow2: '150,235,240', T: 48, s: 13, L: [80, 68], P: [82, 80], per: 420, tilt: 8, glow: '150,230,240', dx: '-.8vmin', dy: '.6vmin', dur: 104, tex: {} },
        { k: 'neptune', diff: 0.06, hp: 170, beta: 8, rim: .85, glow2: '90,130,255', T: 48, s: 10.5, L: [94, 47], P: [55, 92], per: 380, glow: '90,130,255', dx: '.6vmin', dy: '-.7vmin', dur: 100, tex: {} }
    ];
    var root = null, built = false, building = false, want = false, bakedKey = '', texCache = {};

    function themeOn() { return H.classList.contains('th-space'); }
    function sizeKey() { return Math.round(innerWidth / 60) + 'x' + Math.round(innerHeight / 60); }
    function ensureRoot() {
        var bg = D.getElementById('lr-bg'); if (!bg) return null;
        if (root && root.parentNode === bg) return root;
        root = bg.querySelector('.sp-bg'); if (root) { root.parentNode.removeChild(root); }
        root = D.createElement('div'); root.className = 'sp-bg sx';
        root.innerHTML = '<canvas class="sx-neb"></canvas><canvas class="sx-sky"></canvas><canvas class="sx-tw sx-tw1"></canvas><canvas class="sx-tw sx-tw2"></canvas><div class="sx-pls"></div><div class="sx-feat"><div class="hr-a"></div><div class="pl-rb hr-rb"></div><canvas class="hr-p"></canvas><div class="pl-rf hr-rf"></div></div><div class="sx-ms-box"></div><div class="sp-vig"></div>';
        bg.insertBefore(root, bg.firstChild); return root;
    }
    function bakeSky() {
        var r = ensureRoot(); if (!r) return;
        var dpr = Math.min(window.devicePixelRatio || 1, weak ? 1 : 1.5), w = Math.round(innerWidth * 1.08 * dpr), h = Math.round(innerHeight * 1.08 * dpr);
        var neb = r.querySelector('.sx-neb'), sky = r.querySelector('.sx-sky'), t1 = r.querySelector('.sx-tw1'), t2 = r.querySelector('.sx-tw2');
        var nk = weak ? .75 : 1, nw = Math.round(w * nk), nh = Math.round(h * nk);
        neb.width = nw; neb.height = nh; bakeNebula(neb);
        sky.width = w; sky.height = h; bakeStars(sky, false); bakeBright(sky);
        t1.width = w; t1.height = h; bakeStars(t1, true); t2.width = w; t2.height = h; bakeStars(t2, true);
        r.classList.add('sky-on');
    }



    /* ---------- the hero: one planet at a time, drawn as a real lit sphere ---------- */
    var ORDER = ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'mercury', 'venus'], si = 0, st = 0;
    var heroTex = {}, heroGeo = {}, heroQ = Promise.resolve(), heroBusy = {}, hero = null, heroOn = false, ht = 0, rot = 0, lastT = 0, heroImg = null, heroCtx = null;
    function PL(k) { for (var i = 0; i < PLANETS.length; i++) if (PLANETS[i].k === k) return PLANETS[i]; }
    function heroDim(p) { var base = Math.min(innerWidth, innerHeight), dpr = Math.min(window.devicePixelRatio || 1, weak ? 1.3 : 2); return clamp(Math.round(p.T / 100 * base * dpr / 2) * 2, 280, weak ? 400 : 620); }
    async function bakeHero(p) {
        var D = heroDim(p), W = D * 2, Hh = D, fn = F[p.k], c = mk(W, Hh), ctx = c.getContext('2d'), im = ctx.createImageData(W, Hh), px = im.data, earth = p.k === 'earth';
        var spec = new Uint8Array(W * Hh), lit = earth ? new Uint8Array(W * Hh) : null, cld = earth ? new Uint8Array(W * Hh) : null;
        for (var y = 0; y < Hh; y++) {
            var lat = (.5 - (y + .5) / Hh) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
            for (var x = 0; x < W; x++) {
                var lon = (x + .5) / W * TAU, X = cl * Math.cos(lon), Z = cl * Math.sin(lon), i = (y * W + x), j = i * 4;
                SPEC = 0; LIT = 0; fn(X, sl, Z, lat, lon); px[j] = O[0]; px[j + 1] = O[1]; px[j + 2] = O[2]; px[j + 3] = 255; spec[i] = SPEC * 255;
                if (earth) { lit[i] = LIT * 255; var wp = noise(X * 1.3 + 4, sl * 1.3, Z * 1.3) * .9, v = fb(X * 2.2 + 17 + wp, sl * 2.9 + wp * .4, Z * 2.2 + wp, 6); cld[i] = sm(.5, .78, v) * 235; }
            }
            if ((y & 15) === 15) await tick();
        }
        ctx.putImageData(im, 0, 0);
        if (p.tex.craters) craters(ctx, W, Hh, Math.round(p.tex.craters * 9), p.tex.seed || 7, (p.tex.cs || 1) * .8, false);
        return { W: W, H: Hh, D: D, rgb: ctx.getImageData(0, 0, W, Hh).data, spec: spec, lit: lit, cld: cld };
    }
    /* when the WebGL sky is running it draws the planet; baking the 2D one as well only costs CPU */
    function glOK() { return !!window.LRGL && document.documentElement.classList.contains('gl-space'); }
    function ensureHero(k) {
        if (glOK()) return;
        if (heroTex[k] || heroBusy[k]) return; heroBusy[k] = 1;
        heroQ = heroQ.then(function () { return bakeHero(PL(k)); }).then(function (tx) {
            var ks = Object.keys(heroTex); if (ks.length >= (weak ? 4 : 9)) { var kill = ks.filter(function (z) { return z !== k && z !== want_k && !(hero && hero._k === z); })[0]; if (kill) { delete heroTex[kill]; delete heroGeo[kill]; } }
            heroTex[k] = tx; heroBusy[k] = 0; if (want_k === k && root && themeOn()) wantPlanet(k);
        }).catch(function () { heroBusy[k] = 0; });
    }
    function geom(p, D) {
        var n = D * D, mu = new Float32Array(n), u0 = new Float32Array(n), vr = new Int32Array(n), sh = new Uint8Array(n), rm = new Uint8Array(n), sp = new Uint8Array(n), ea = new Uint8Array(n), idx = new Int32Array(n), cnt = 0;
        var W = D * 2, th = (p.tilt || 0) * Math.PI / 180, ct = Math.cos(th), stt = Math.sin(th), be = (p.beta || 0) * Math.PI / 180, cb = Math.cos(be), sb = Math.sin(be);
        var L = [-.62, .5, .6], ll = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]); L[0] /= ll; L[1] /= ll; L[2] /= ll;
        var hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.sqrt(hx * hx + hy * hy + hz * hz); hx /= hl; hy /= hl; hz /= hl;
        var e0 = p.hard ? -.02 : -.14, e1 = p.hard ? .26 : .5, amb = p.hard ? .02 : .05;
        for (var py = 0; py < D; py++) for (var pxx = 0; pxx < D; pxx++) {
            var sx = (pxx + .5) / D * 2 - 1, sy = (py + .5) / D * 2 - 1, r2 = sx * sx + sy * sy, r = Math.sqrt(r2); if (r > 1 + 1.5 / D) continue;
            var i = py * D + pxx, z = Math.sqrt(Math.max(0, 1 - r2)); idx[cnt++] = i;
            ea[i] = clamp((1 - r) * D * .5 + .5, 0, 1) * 255;
            var nx = sx, ny = -sy, ndl = nx * L[0] + ny * L[1] + z * L[2], d = sm(e0, e1, ndl); sh[i] = (amb + (1 - amb) * d) * 255;
            var fr = Math.pow(1 - z, 2.6); rm[i] = clamp(fr * (.25 + .75 * clamp(ndl * 1.6 + .35, 0, 1)) * (p.rim || 0), 0, 1) * 255;
            var ndh = nx * hx + ny * hy + z * hz; sp[i] = p.k === 'earth' ? Math.pow(Math.max(0, ndh), 150) * 255 : 0;
            var xr = sx * ct + sy * stt, yr = -sx * stt + sy * ct, yup = -yr, py2 = yup * cb + z * sb, pz2 = -yup * sb + z * cb, lat = Math.asin(clamp(py2, -1, 1)), lon = Math.atan2(xr, pz2);
            var u = lon / TAU; u0[i] = u - Math.floor(u); mu[i] = p.diff ? 1 + p.diff * Math.cos(lat * 7) : 1;
            vr[i] = clamp(Math.floor((.5 - lat / Math.PI) * D), 0, D - 1) * W;
        }
        return { mu: mu, u0: u0, vr: vr, sh: sh, rm: rm, sp: sp, ea: ea, idx: idx, cnt: cnt };
    }
    function heroDraw() {
        var tx = hero._tx, g = hero._g, mu = g.mu, W = tx.W, rgb = tx.rgb, spc = tx.spec, lit = tx.lit, cl = tx.cld, o32 = heroImg.o32, idx = g.idx, n = g.cnt, u0 = g.u0, vr = g.vr, sh = g.sh, rm = g.rm, sp = g.sp, ea = g.ea;
        var gl = hero._rc, rR = gl[0], rG = gl[1], rB = gl[2];
        for (var k = 0; k < n; k++) {
            var i = idx[k], xf = u0[i] + rot * mu[i]; xf = (xf - (xf | 0)) * W; var xi = xf | 0, fx = xf - xi, x2 = xi + 1 === W ? 0 : xi + 1, base = vr[i], a = (base + xi) << 2, b = (base + x2) << 2;
            var r = rgb[a] + (rgb[b] - rgb[a]) * fx, g2 = rgb[a + 1] + (rgb[b + 1] - rgb[a + 1]) * fx, bl = rgb[a + 2] + (rgb[b + 2] - rgb[a + 2]) * fx, c = 0;
            if (cl) { var x3 = u0[i] + rot * 1.22 * mu[i]; x3 -= x3 | 0; c = cl[base + ((x3 * W) | 0)] / 255; r += (255 - r) * c; g2 += (255 - g2) * c; bl += (255 - bl) * c; }
            var s = sh[i] / 255; r *= s; g2 *= s; bl *= s;
            if (lit && s < .55) { var lv = lit[base + xi] / 255 * (1 - s * 1.8) * (1 - c); if (lv > 0) { r += 255 * lv * .8; g2 += 190 * lv * .8; bl += 96 * lv * .8; } }
            if (spc) { var sv = spc[base + xi] * sp[i] / 65025 * (1 - c * .85); if (sv > 0) { r += 255 * sv; g2 += 250 * sv; bl += 240 * sv; } }
            var rr = rm[i]; if (rr) { var q = rr / 255; r += rR * q; g2 += rG * q; bl += rB * q; }
            o32[i] = (ea[i] << 24) | ((bl > 255 ? 255 : bl) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (r > 255 ? 255 : r);
        }
        heroCtx.putImageData(heroImg.im, 0, 0);
    }
    function heroPaused() { var v = (document.body.dataset.view || ''); return D.hidden || !themeOn() || H.classList.contains('paused') || document.body.classList.contains('lite') || document.body.classList.contains('fx-off') || /^(games|chess|dictionary)$/.test(v); }
    function hloop() {
        clearTimeout(ht); if (!heroOn || !hero._tx) return;
        if (heroPaused()) { lastT = 0; ht = setTimeout(hloop, 1200); return; }
        var t0 = performance.now(); if (lastT) rot += Math.min(2, (t0 - lastT) / 1000) / hero._p.hp; lastT = t0;
        heroDraw(); var dt = performance.now() - t0; ht = setTimeout(hloop, Math.max(100, dt * 6));
    }
    function showHero(k, done) {
        var el = root.querySelector('.sx-feat'), p = PL(k), tx = heroTex[k]; if (!el || !tx) return;
        var D = tx.D, cv = el.querySelector('.hr-p'), g = heroGeo[k] || (heroGeo[k] = geom(p, D));
        cv.width = D; cv.height = D; heroCtx = cv.getContext('2d'); var im = heroCtx.createImageData(D, D); heroImg = { im: im, o32: new Uint32Array(im.data.buffer) };
        el._p = p; el._tx = tx; el._g = g; el._k = k; el._rc = (p.glow2 || '0,0,0').split(',').map(Number); hero = el;
        el.style.setProperty('--hs', p.T); el.style.setProperty('--g', p.glow2 || '0,0,0'); el.classList.toggle('noatm', !p.glow2);
        var rb = el.querySelector('.hr-rb'), rf = el.querySelector('.hr-rf'); rb.innerHTML = ''; rf.innerHTML = '';
        if (p.ring) { var rc = bakeRing(Math.min(900, Math.round(D * p.ring * .5))); rb.appendChild(rc); rf.appendChild(copy(rc)); el.style.setProperty('--rs', p.ring); el.style.setProperty('--rt', (p.tilt || 0) + 'deg'); rb.style.display = rf.style.display = ''; } else { rb.style.display = rf.style.display = 'none'; }
        rot = 1000 + Math.random(); lastT = 0; heroDraw(); heroOn = true; requestAnimationFrame(function () { el.classList.add('on'); }); hloop();
        var box = root.querySelector('.sx-pls'); if (box) { box.classList.add('has-spot'); var els = box.querySelectorAll('.pl'); for (var i = 0; i < els.length; i++) els[i].classList.toggle('spot', els[i].dataset.k === k); }
        if (done) done();
    }
    function hideHero() { if (hero) hero.classList.remove('on'); heroOn = false; clearTimeout(ht); var box = root && root.querySelector('.sx-pls'); if (box) { box.classList.remove('has-spot'); var els = box.querySelectorAll('.pl'); for (var i = 0; i < els.length; i++) els[i].classList.remove('spot'); } }
    var VIEWMAP = { dashboard: 'earth', exams: 'mars', certificates: 'mars', reading: 'moon', dictionary: 'saturn', grammar: 'jupiter', 'ai-chat': 'neptune', profile: 'uranus', club: 'venus', movies: 'mercury', mentors: 'mercury', games: 'venus', chess: 'mercury' }, want_k = null, swapT = 0;
    function planetFor(v) { if (VIEWMAP[v]) return VIEWMAP[v]; var h = 0; for (var i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) >>> 0; return ORDER[h % ORDER.length]; }
    function wantPlanet(k) {
        want_k = k; if (!root) return;
        if (hero && hero._k === k && heroOn) return;
        if (!heroTex[k]) { ensureHero(k); return; }
        clearTimeout(swapT);
        if (heroOn) { hero.classList.remove('on'); clearTimeout(ht); swapT = setTimeout(function () { if (root && themeOn() && want_k === k) showHero(k); }, 1100); } else showHero(k);
    }
    function curView() { return (document.body && document.body.dataset.view) || 'dashboard'; }
    function startSpot() {
        clearInterval(st); setTimeout(function () { if (!glOK()) wantPlanet(planetFor(curView())); }, 1500);
        if (!startSpot.mo) { try { startSpot.mo = new MutationObserver(function () { if (!glOK()) wantPlanet(planetFor(curView())); }); startSpot.mo.observe(document.body, { attributes: true, attributeFilter: ['data-view'] }); } catch (e) { } }
        var rest = ORDER.slice(), i = 0; (function nx() { if (i >= rest.length || glOK()) return; ensureHero(rest[i++]); setTimeout(nx, 2500); })();
    }
    function copy(c) { var o = mk(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; }

    async function build() {
        if (building) return; building = true;
        try {
            if (!ensureRoot()) { building = false; return; }
            bakedKey = sizeKey(); bakeSky(); await tick();
            built = true; root.classList.add('rdy'); startMeteors(); startSpot();
        } catch (e) { console.warn('[space]', e); }
        building = false;
        /* the 3D sky may have drawn while this was being made: then it is let go at once */
        if (glDrawn()) freeSky();
    }
    /* ---------- a shooting star now and then ---------- */
    var mt = 0;
    function meteor() {
        var box = root && root.querySelector('.sx-ms-box'); if (!box || D.hidden || !themeOn() || H.classList.contains('paused') || document.body.classList.contains('lite') || document.body.classList.contains('fx-off')) return;
        var v = (document.body.dataset.view || ''); if (/^(games|chess)$/.test(v)) return;
        var e = D.createElement('div'), len = 90 + Math.random() * 130, ang = 18 + Math.random() * 22, x = 8 + Math.random() * 70, y = 4 + Math.random() * 38, dist = 22 + Math.random() * 16;
        e.className = 'sx-ms'; e.style.cssText = 'left:' + x + 'vw;top:' + y + 'vh;--len:' + len + 'px;--ang:' + ang + 'deg;--mx:' + (Math.cos(ang * Math.PI / 180) * dist).toFixed(1) + 'vw;--my:' + (Math.sin(ang * Math.PI / 180) * dist).toFixed(1) + 'vw';
        e.innerHTML = '<i></i>'; box.appendChild(e); setTimeout(function () { try { e.remove(); } catch (x2) { } }, 1600);
    }
    function startMeteors() { clearInterval(mt); mt = setInterval(function () { if (Math.random() < .7) meteor(); }, 9000); setTimeout(meteor, 4000); }

    var rt = 0, lastW = innerWidth, lastH = innerHeight;
    addEventListener('resize', function () {
        clearTimeout(rt); rt = setTimeout(function () {
            if (!root || !themeOn() || glDrawn()) { lastW = -1; return; }
            var dw = Math.abs(innerWidth - lastW) / Math.max(1, lastW), dh = Math.abs(innerHeight - lastH) / Math.max(1, lastH);
            if (dw < .14 && dh < .14) return;
            lastW = innerWidth; lastH = innerHeight; texCache = {}; heroTex = {}; heroGeo = {}; heroBusy = {}; hideHero(); built = false; root.classList.remove('rdy'); build();
        }, 450);
    });
    /* while the 3D sky (gl-js.js) is on screen, this still sky is only its stand-in: its pictures are not made, or are let go once the
       3D sky has drawn, so the tablet's graphics memory goes to the app (too little memory made cards and the background vanish).
       It is made again at once if the 3D sky stops. During the opening it waits, so the opening has the graphics memory alone. */
    function glDrawn() { return H.classList.contains('gl-drawn'); }
    function openOn() { return H.classList.contains('lr-open-on'); }
    function freeSky() {
        if (!root || building || !built) return;
        var cs = root.querySelectorAll('.sx-neb,.sx-sky,.sx-tw'); for (var i = 0; i < cs.length; i++) { cs[i].width = 1; cs[i].height = 1; }
        built = false; root.classList.remove('rdy', 'sky-on'); clearInterval(mt); hideHero();
    }
    function need() { if (want && themeOn() && !built && !building && !glDrawn()) build(); }
    /* the 3D sky was started again but has not drawn yet: if it still has not after a moment, the still sky is made, so there is never no sky */
    var nt = 0;
    function needSoon() { clearTimeout(nt); nt = setTimeout(function () { if (!openOn() && !glDrawn()) need(); }, 2500); }
    try { new MutationObserver(function () { if (glDrawn()) freeSky(); else if (!openOn()) { if (!H.classList.contains('gl-space')) need(); else if (!built && !building) needSoon(); } }).observe(H, { attributes: true, attributeFilter: ['class'] }); } catch (e) { }
    addEventListener('lr:open-done', function () { setTimeout(need, 60); });
    function start() {
        want = true; lastW = innerWidth; lastH = innerHeight;
        if (built || building) return;
        idle(function () { if (want && !openOn() && !glDrawn()) build(); });
    }
    function show(on) { want = !!on; if (on) { window.__spPause = false; start(); } else window.__spPause = true; }
    function prewarm() { if (!built && !building) idle(function () { if (!openOn() && !glDrawn()) build(); }); }
    window.LRSPACE = { start: start, show: show, prewarm: prewarm, need: need, heroNow: function () { if (!glOK()) wantPlanet(planetFor(curView())); }, get ready() { return built; } };
    window.__startSpace = start;
    window.__spHero = function (k) { return new Promise(function (res) { ensureHero(k); wantPlanet(k); (function w() { if (hero && hero._k === k && heroOn) res(1); else setTimeout(w, 200); })(); }); };
    window.__sp = { warp: function () { for (var i = 0; i < 4; i++) setTimeout(meteor, i * 260); } };
    if (themeOn() && !window.__lrLab) {
        var go = function () { start(); };
        if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
    }
})();
