
/* ===== LunaRise themes, part 1 (runs before the page is drawn): every theme recolours the app =====
   A "look" is a background theme + Dark or Light. Each <style id=…> gets a recoloured twin right after it (same
   place, same rules, so which rule wins stays exactly as before); other sheets, inline styles and SVG colours are
   recoloured in place. The theme moves the brand colours (indigo, violet, blue, pink) to its own palette at the same
   brightness; Light then turns dark surfaces light and light text dark, property by property. */
(function () {
    'use strict';
    var D = document.documentElement, done = [], seen = new WeakSet(), on = false, KEY = '', TH = 'space', MD = 'dark';
    function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0; if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
    function rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; function f(t) { t < 0 && (t += 1); t > 1 && (t -= 1); return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; } return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
    function lin(c) { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
    function lum(c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); }
    function atLum(h, s, Y) { var lo = 0, hi = 1; for (var i = 0; i < 14; i++) { var mid = (lo + hi) / 2; if (lum(rgb(h, s, mid)) < Y) lo = mid; else hi = mid; } return rgb(h, s, (lo + hi) / 2); }
    /* the palettes: blue/slate (B, 196-232°), indigo/violet (A, 232-292°), pink/fuchsia (C, 292-346°) move to
       [new hue, saturation ×, brightness ×, hue spread]; reds, oranges, greens and greys stay */
    var PAL = {
        nature: { B: [158, .9, 1, .3], A: [146, .92, 1.06, .22], C: [40, .95, 1.1, -.1] },
        /* the picture worlds take their colours from the picture: Sakura periwinkle sky, lavender and petal pink;
           Kitten mauve fur, blush pink and peach paws; Shark warm brown wall, steel-grey hood and a pink nose;
           Husky warm charcoal, the orange sofa and blue eyes. Space keeps the original colours. */
        sakura: { B: [228, .55, 1.02, .15], A: [262, .56, 1.06, .15], C: [348, .72, 1.08, .1] },
        kitten: { B: [322, .28, 1.02, .1], A: [345, .64, 1.1, .1], C: [14, .75, 1.07, -.1] },
        shark: { B: [26, .3, 1, .12], A: [208, .46, 1.03, .12], C: [352, .6, 1.06, .1] },
        husky: { B: [20, .26, 1, .1], A: [22, 1, 1.08, .1], C: [210, .8, 1.05, .1] }
    };
    function hueMap(r, g, b) {
        var P = PAL[TH], c = hsl(r, g, b), h = c[0], s = c[1], l = c[2];
        if (TH === 'mono') {   // black and white; red / green / amber keep a little colour so right and wrong still read
            if (s < .04 || l < .02 || l > .98) return null;
            var keep = (h < 22 || h >= 340) ? .55 : (h >= 85 && h < 165) ? .5 : (h >= 32 && h < 52) ? .35 : 0;
            return atLum(h, s * keep, lum([r, g, b]));
        }
        if (!P || s < .1 || l < .025 || l > .975) return null;
        var q = h >= 182 && h < 232 ? P.B : h >= 232 && h < 292 ? P.A : h >= 292 && h < 346 ? P.C : null; if (!q) return null;
        var st = q === P.B ? 196 : q === P.A ? 232 : 292;
        return atLum(q[0] + (h - st) * q[3], Math.min(1, s * q[1]), Math.min(1, lum([r, g, b]) * q[2]));
    }
    /* Light: dark surfaces turn light, light text turns dark, glass turns frosted white, borders and shadows soften */
    function light(c, a, role) {
        var x = hsl(c[0], c[1], c[2]), h = x[0], s = x[1], l = x[2];
        if (role === 1) {   // text and icons
            var nl = l >= .5 ? .12 + (1 - l) * .62 : 1 - l * .9;
            if (s > .4 && l >= .5 && l < .9) nl = Math.max(nl, .34);
            return [rgb(h, Math.min(s, .9), nl), a];
        }
        if (role === 2) {   // surfaces
            if (a >= .7) {
                if (s > .35 && l > .3 && l < .8) return [rgb(h, s * .95, Math.max(.55, Math.min(.74, l * .85 + .15))), a];   // brand fills stay vivid, a little lighter (dark text reads on them)
                return [rgb(h, s * .7, Math.min(.985, 1 - l * .92)), a];
            }
            if (l > .7) return [[255, 255, 255], Math.min(.84, .5 + a * 2.2)];                           // light glass on dark → frosted white
            if (l < .25) { if (s < .12 && l < .045 && a >= .35) return [c, a * .5]; return [[255, 255, 255], Math.min(.9, .56 + a * .38)]; }   // dark glass → frosted white; scrims stay, lighter
            return [c, a];
        }
        if (role === 3) {   // borders
            if (l > .6) return [rgb(h, s * .6, .2), Math.min(1, a * 1.3)];
            if (l < .3) return [rgb(h, s * .6, .86), a];
            return [c, a];
        }
        if (role === 4) {   // shadows and glows
            if (l > .7) return [c, a];
            return [c, a * (l < .3 ? .42 : .5)];
        }
        return [c, a];
    }
    var memo = new Map();
    function mapC(r, g, b, a, role) {
        var key = (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + a + ',' + role; if (memo.has(key)) return memo.get(key);
        var c = hueMap(r, g, b) || [r, g, b], out = [c, a], changed = c[0] !== r || c[1] !== g || c[2] !== b;
        if (MD === 'light' && role >= 1 && role <= 4) { out = light(c, a, role); changed = true; }
        var res = changed ? out : null; memo.set(key, res); return res;
    }
    var RX = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-fA-F])|\b(rgba?|hsla?)\(((?:[^()]|\([^()]*\))*)\)|okl(ch|ab)\(((?:[^()]|\([^()]*\))*)\)|\b(white|black|transparent)\b(?![-\w])/g;
    function okToRgb(L, a, b) {
        var l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
        var c = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
        return c.map(function (v) { v = Math.max(0, Math.min(1, v)); return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055); });
    }
    var hx = function (n) { n = Math.round(Math.max(0, Math.min(255, n))); return (n < 16 ? '0' : '') + n.toString(16); };
    var r3 = function (n) { return Math.round(n * 1000) / 1000; };
    function fmtA(a) { return a >= 1 ? '' : String(r3(a)); }
    function out(c, a, aTxt, numA) {
        // aTxt: the alpha as written when it is not a number (var(--tw-…)): kept as it was
        var R = Math.round(c[0][0]), G = Math.round(c[0][1]), B = Math.round(c[0][2]);
        if (!numA) return 'rgb(' + R + ' ' + G + ' ' + B + (aTxt ? ' / ' + aTxt : '') + ')';
        return c[1] >= 1 ? '#' + hx(R) + hx(G) + hx(B) : 'rgb(' + R + ' ' + G + ' ' + B + ' / ' + fmtA(c[1]) + ')';
    }
    function remap(v, role) {
        return v.replace(RX, function (m, hex, fn, args, okk, oka, word) {
            var r, g, b, a = 1, aTxt = '', numA = true;
            if (word) {
                if (word === 'transparent') return m;
                if (MD !== 'light' || !role || role > 4) return m;
                r = g = b = word === 'white' ? 255 : 0;
            } else if (hex) {
                var x = hex.length <= 4 ? hex.split('').map(function (c) { return c + c; }).join('') : hex;
                r = parseInt(x.substr(0, 2), 16); g = parseInt(x.substr(2, 2), 16); b = parseInt(x.substr(4, 2), 16); if (x.length === 8) a = parseInt(x.substr(6, 2), 16) / 255;
            } else if (okk) {
                var pp = oka.split('/'), n = pp[0].trim().split(/[\s,]+/); if (n.length < 3 || /var|calc|none/.test(pp[0])) return m;
                var L = parseFloat(n[0]) / (n[0].indexOf('%') >= 0 ? 100 : 1), A, Bb;
                if (okk === 'ch') { var C = parseFloat(n[1]) / (n[1].indexOf('%') >= 0 ? 250 : 1), H = parseFloat(n[2]) * Math.PI / 180; A = C * Math.cos(H); Bb = C * Math.sin(H); }
                else { A = parseFloat(n[1]) / (n[1].indexOf('%') >= 0 ? 250 : 1); Bb = parseFloat(n[2]) / (n[2].indexOf('%') >= 0 ? 250 : 1); }
                var sc = okToRgb(L, A, Bb); r = sc[0]; g = sc[1]; b = sc[2];
                if (pp.length > 1) { var at = pp[1].trim(); if (/^[\d.]+%?$/.test(at)) a = parseFloat(at) / (at.indexOf('%') >= 0 ? 100 : 1); else { numA = false; aTxt = at; } }
            } else {
                if (/var\(|calc\(/.test(args.split('/')[0])) return m;
                var mm = /^\s*(-?[\d.]+)(%|deg)?[\s,]+(-?[\d.]+)(%?)[\s,]+(-?[\d.]+)(%?)\s*(?:[,/]\s*(.+?))?\s*$/.exec(args); if (!mm) return m;
                if (fn[0] === 'h') { var cc = rgb(+mm[1], +mm[3] / 100, +mm[5] / 100); r = cc[0]; g = cc[1]; b = cc[2]; }
                else { var k = function (n, p) { return p ? n * 2.55 : +n; }; r = k(mm[1], mm[2]); g = k(mm[3], mm[4]); b = k(mm[5], mm[6]); }
                if (mm[7] != null) { var at2 = mm[7].trim(); if (/^[\d.]+%?$/.test(at2)) a = parseFloat(at2) / (at2.indexOf('%') >= 0 ? 100 : 1); else { numA = false; aTxt = at2; } }
            }
            var o = mapC(r, g, b, numA ? r3(a) : 1, role); if (!o) return m;
            if (!numA) o = [o[0], 1];
            return out(o, o[1], aTxt, numA);
        });
    }
    function roleOf(p, clip) {
        if (p.charCodeAt(0) === 45 && p.charCodeAt(1) === 45) {   // a variable: its name tells what it paints
            if (/(?:^--|-)(?:fg|text|txt|ink|mute|muted|label|title|copy)(?:-|$)/.test(p)) return 1;
            if (/(?:^--|-)(?:bg|tint|surface|panel|card|glass|fill|base|paper|sheet|chip)(?:-|$)/.test(p)) return 2;
            if (/(?:^--|-)(?:line|border|bd|stroke|ring|edge|rule)(?:-|$)/.test(p)) return 3;
            if (/(?:^--|-)(?:shadow|sh|glow)(?:-|$)/.test(p)) return 4;
            return 0;
        }
        if (p === 'color' || p === 'fill' || p === 'stroke' || p === 'caret-color' || p === '-webkit-text-fill-color' || p.indexOf('text-decoration') === 0 || p === 'column-rule-color' || p === 'accent-color') return 1;
        if (p.indexOf('background') === 0) return clip ? 1 : 2;
        if (p.indexOf('border') === 0 || p.indexOf('outline') === 0) return 3;
        if (p === 'box-shadow' || p === 'text-shadow' || p === 'filter' || p === '-webkit-box-shadow') return 4;
        return 0;
    }
    var COL = /#|rgb|hsl|okl|white|black|var\(--color-/;
    /* Tailwind keeps its colours in variables (--color-white, --color-slate-900 …). For Light, a text or surface
       colour has to be known to be turned around, so the variable is replaced by its own (original) value there. */
    var CV = null, CVn = -1;
    function colorVars() {
        var els = document.querySelectorAll('style:not([data-th-skip])');
        if (CV && CVn === els.length) return CV; CV = {}; CVn = els.length;
        var re = /(--color-[\w-]+)\s*:\s*([^;{}]+)/g, m;
        for (var i = 0; i < els.length; i++) { var t = els[i].textContent; if (t.indexOf('--color-') < 0) continue; re.lastIndex = 0; while ((m = re.exec(t))) if (!CV[m[1]]) CV[m[1]] = m[2].trim(); }
        return CV;
    }
    function inlineVars(v) {
        var cv = colorVars();
        return v.replace(/var\((--color-[\w-]+)(?:\s*,\s*([^()]*))?\)/g, function (m, n, fb) { var c = cv[n] || (fb && fb.trim()); return c && c.indexOf('var(') < 0 ? c : m; });
    }
    var URLRX = /url\((?:[^()'"]|"[^"]*"|'[^']*')*\)/g;
    function remapVal(v, role) { if (!COL.test(v)) return v; if (MD === 'light' && role >= 1 && role <= 4 && v.indexOf('var(--color-') >= 0) v = inlineVars(v); if (v.indexOf('url(') < 0) return remap(v, role); var o = '', last = 0, m; URLRX.lastIndex = 0; while ((m = URLRX.exec(v))) { o += remap(v.slice(last, m.index), role) + m[0]; last = m.index + m[0].length; } return o + remap(v.slice(last), role); }
    // a declaration block as text: "a:b;c:d" — only the values change
    function remapBody(b) {
        if (!COL.test(b)) return b;
        var clip = /background-clip\s*:\s*text/i.test(b), o = '', dep = 0, q = 0, st = 0, n = b.length;
        for (var i = 0; i <= n; i++) {
            var ch = i < n ? b.charCodeAt(i) : 59;
            if (q) { if (ch === q) q = 0; continue; }
            if (ch === 34 || ch === 39) { q = ch; continue; }
            if (ch === 40) dep++; else if (ch === 41) dep--;
            else if (ch === 59 && dep <= 0) {
                var d = b.slice(st, i), k = d.indexOf(':');
                if (k > 0 && COL.test(d)) { var p = d.slice(0, k).trim().toLowerCase(); d = d.slice(0, k + 1) + remapVal(d.slice(k + 1), roleOf(p, clip)); }
                o += d + (i < n ? ';' : ''); st = i + 1;
            }
        }
        return o;
    }
    function rule(r, path, rec) {
        var st = r.style;
        if (st && COL.test(st.cssText)) {
            var clip = /text/.test(st.getPropertyValue('-webkit-background-clip') + st.getPropertyValue('background-clip'));
            for (var i = 0; i < st.length; i++) {
                var p = st[i], v = st.getPropertyValue(p); if (!v || !COL.test(v)) continue;
                var nv = remapVal(v, roleOf(p, clip)); if (nv !== v) { var pr = st.getPropertyPriority(p); done.push([st, p, v, pr]); try { st.setProperty(p, nv, pr); } catch (e) { } if (rec) rec.push([path, p, nv, pr]); }
            }
        }
        var rs; try { rs = r.cssRules; } catch (e) { rs = null; }
        if (rs) for (var j = 0; j < rs.length; j++) rule(rs[j], path + '.' + j, rec);
    }
    /* a memory of the recolouring: the first visit with a look works it out rule by rule and keeps the list of changes;
       later visits put the same changes straight in (no colour maths, no reading every rule), so the page opens fast */
    var RCV = 'rc2', CK = {}, CKK = '', CKD = 0, CKT = 0;
    function h32(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + t.length.toString(36); }
    function sigOf(sh) {
        if (sh.__thSig != null) return sh.__thSig;
        var o = sh.ownerNode, g = '';
        if (o && o.tagName === 'STYLE') { var t = o.textContent; if (t.length > 300) g = (o.id || '-') + ':' + h32(t); }
        try { sh.__thSig = g; } catch (e) { } return g;
    }
    function ckLoad() { CK = {}; CKK = KEY + '|' + RCV; try { var o = JSON.parse(localStorage.getItem('lr_rc') || 'null'); if (o && o.k === CKK && o.s) CK = o.s; } catch (e) { } }
    function ckSave() {
        CKT = 0; if (!CKD || !on) return; CKD = 0;
        var keep = {}, els = document.querySelectorAll('style');
        for (var i = 0; i < els.length; i++) { var sh = els[i].sheet; if (!sh) continue; var g = sigOf(sh); if (g && CK[g]) keep[g] = CK[g]; }
        try {
            // the learner's own data always comes first: the memory is kept only while storage has plenty of room
            var js = JSON.stringify({ k: CKK, s: keep }), used = 0;
            for (var j = 0; j < localStorage.length; j++) { var kk = localStorage.key(j); if (kk !== 'lr_rc') used += kk.length + (localStorage.getItem(kk) || '').length; }
            if (used + js.length > 2.4e6 || js.length > 9e5) localStorage.removeItem('lr_rc'); else localStorage.setItem('lr_rc', js);
        } catch (e) { try { localStorage.removeItem('lr_rc'); } catch (x) { } }
    }
    function ckLater() { CKD = 1; if (CKT) clearTimeout(CKT); CKT = setTimeout(function () { (window.requestIdleCallback || setTimeout)(ckSave, { timeout: 3000 }); }, 4000); }
    function apply(rs, c) {
        var n0 = done.length;
        for (var i = 0; i < c.length; i++) {
            var e = c[i], pa = e[0].split('.'), r = rs[+pa[0]];
            for (var j = 1; r && j < pa.length; j++) { var cr = null; try { cr = r.cssRules; } catch (x) { } r = cr && cr[+pa[j]]; }
            var st = r && r.style, ov = st && st.getPropertyValue(e[1]);
            if (!ov) {   // not the sheet that was remembered: put back what was changed and work it out again
                for (var k = done.length - 1; k >= n0; k--) { var d = done[k]; try { d[0].setProperty(d[1], d[2], d[3]); } catch (x) { } }
                done.length = n0; return false;
            }
            done.push([st, e[1], ov, st.getPropertyPriority(e[1])]);
            try { st.setProperty(e[1], e[2], e[3]); } catch (x) { }
        }
        return true;
    }
    function walk(sh) {
        var rs; try { rs = sh.cssRules; } catch (e) { return; }
        var g = sigOf(sh), c = g && CK[g];
        if (c && apply(rs, c)) return;
        var rec = g ? [] : null;
        for (var i = 0; i < rs.length; i++) rule(rs[i], '' + i, rec);
        if (g) { CK[g] = rec; ckLater(); }
    }
    var twins = [];
    // the recoloured twin of one <style id=…>; remade when the look or the original's text changes
    function twinOf(el) {
        var txt = el.textContent;
        if (el.__thSrc === txt && el.__thKey === KEY) return el.__thTwin || null;
        var nt = txt.replace(/\{([^{}]*)\}/g, function (m, body) { var nb = remapBody(body); return nb === body ? m : '{' + nb + '}'; });
        el.__thSrc = txt; el.__thKey = KEY;
        var c = el.__thTwin;
        if (nt === txt) { if (c) { c.remove(); el.__thTwin = null; } return null; }
        if (!c) { c = document.createElement('style'); c.setAttribute('data-th-skip', ''); c.setAttribute('data-th-of', el.id); el.__thTwin = c; twins.push(el); }
        if (el.media) c.media = el.media;
        if (c.previousSibling !== el || c.parentNode !== el.parentNode) el.parentNode.insertBefore(c, el.nextSibling);
        c.textContent = nt;
        if (c.sheet) c.sheet.disabled = !on;
        return c;
    }
    function flip(el, act) { var c = el.__thTwin; if (!c) { if (el.sheet) el.sheet.disabled = false; return; } if (el.sheet) el.sheet.disabled = act; if (c.sheet) c.sheet.disabled = !act; }
    /* sheets of features that are not on screen at the start (games, club, music, …): recoloured in idle time,
       so a theme change (and the first paint) only waits for what is visible */
    var LAZY = /^(gs-css|kg-style|club-css|wv-style|spk-css|mu-style|mu-liquid|vx-css|ch-style|lu-css|sh-style|ntk-css|bk-css|gm-style|gl-css|glfix-css|rm-css|ce-style|wr-|ob-style|ob-style2|ob-3d|ob-3d2|net-style|tg-style)/;
    /* sheets that keep their own colours in Space + Dark but follow every other look (other themes, Light) */
    var THOK = /^(lc-css|p3-css|dw-css|pr-css|fm-css|cr-css|gw-css|lf-css|mk-css|mg-css|cz-css|ib-css|gs-css)$/;
    var lazyQ = [], lazyT = 0, boot0 = false;
    function lazyRun() {
        lazyT = 0; var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 40); };
        var t0 = performance.now();
        while (lazyQ.length && performance.now() - t0 < 12) { var sh = lazyQ.shift(); if (!on) continue; walk(sh); }
        if (lazyQ.length) lazyT = idle(lazyRun, { timeout: 300 }); else told();
    }
    // tell the Light guard (th-guard.js) that colours changed without a change in the page
    var toldT = 0; function told() { if (toldT) clearTimeout(toldT); toldT = setTimeout(function () { toldT = 0; try { document.dispatchEvent(new Event('lr-recolor')); } catch (e) { } }, 250); }

    function sheet(sh) {
        if (!sh || seen.has(sh)) return; var o = sh.ownerNode; if (o && o.dataset && o.dataset.thSkip != null && !(o.id && THOK.test(o.id))) return;
        var rs; try { rs = sh.cssRules; } catch (e) { return; } seen.add(sh);
        if (o && o.id && LAZY.test(o.id) && !boot0 && !CK[sigOf(sh)]) { lazyQ.push(sh); if (!lazyT) lazyT = (window.requestIdleCallback || setTimeout)(lazyRun, { timeout: 300 }); return; }
        walk(sh);
    }
    function inline(el) {
        var s = el.getAttribute && el.getAttribute('style'); if (!s || !COL.test(s) || el.__thO != null) return;
        var ns = remapBody(s); if (ns !== s) { el.__thO = s; el.setAttribute('style', ns); inl.push(el); }
    }
    // SVG colours written as attributes (gradient stops, fill, stroke)
    var ATTR = ['stop-color', 'fill', 'stroke'], AROLE = [0, 1, 1], SVGQ = 'stop[stop-color],[fill^="#"],[stroke^="#"],[fill^="rgb"],[stroke^="rgb"],[fill=white],[stroke=white]';
    function attrs(el) {
        if (!el.getAttribute || el.__thA) return; var o = null;
        for (var i = 0; i < 3; i++) { var a = ATTR[i], v = el.getAttribute(a); if (!v || !COL.test(v)) continue; var nv = remap(v, AROLE[i]); if (nv !== v) { (o || (o = {}))[a] = v; el.setAttribute(a, nv); } }
        if (o) { el.__thA = o; inl.push(el); }
    }
    var inl = [], mo = null, pend = [], pt = 0;
    var SKIP = '#lr-bg,#bk-app,.bk-sh-ov,[data-th-skip]';
    function skipEl(n) { try { return n.closest && n.closest(SKIP); } catch (e) { return false; } }
    function flush() { pt = 0; var a = pend; pend = []; if (!on) return; for (var i = 0; i < a.length; i++) { var n = a[i]; if (n.nodeType !== 1) continue; if (n.tagName === 'STYLE' || n.tagName === 'LINK') { told(); if (n.sheet) sheet(n.sheet); else n.addEventListener('load', function () { if (on) sheet(this.sheet); }, { once: true }); continue; } if (skipEl(n)) continue; inline(n); attrs(n); if (n.querySelectorAll) { var q = n.querySelectorAll('[style]'); for (var j = 0; j < q.length; j++) if (!skipEl(q[j])) inline(q[j]); var qa = n.querySelectorAll(SVGQ); for (var j2 = 0; j2 < qa.length; j2++) if (!skipEl(qa[j2])) attrs(qa[j2]); var s2 = n.querySelectorAll('style'); for (var k = 0; k < s2.length; k++) if (s2[k].sheet) sheet(s2[k].sheet); } } }
    function watch() {
        if (mo) return;
        mo = new MutationObserver(function (ms) {
            for (var i = 0; i < ms.length; i++) {
                var m = ms[i];
                if (m.type === 'childList') {
                    for (var j = 0; j < m.addedNodes.length; j++) pend.push(m.addedNodes[j]);
                    for (var r2 = 0; r2 < m.removedNodes.length; r2++) { var rn = m.removedNodes[r2]; if (rn.__thTwin && !rn.isConnected) { rn.__thTwin.remove(); } }
                    var t = m.target; if (t && t.tagName === 'STYLE' && t.sheet) pend.push(t);
                } else if (m.target && m.target.parentNode && m.target.parentNode.tagName === 'STYLE') pend.push(m.target.parentNode);
            }
            if (!pt) pt = setTimeout(flush, 30);
        });
        mo.observe(D, { childList: true, subtree: true, characterData: true });
    }
    function all() { var ss = [].slice.call(document.styleSheets); for (var i = 0; i < ss.length; i++) sheet(ss[i]); if (document.body) { var q = document.querySelectorAll('[style]'); for (var j = 0; j < q.length; j++) if (!skipEl(q[j])) inline(q[j]); var qa = document.querySelectorAll(SVGQ); for (var k = 0; k < qa.length; k++) if (!skipEl(qa[k])) attrs(qa[k]); } }
    // make the twins in small slices while the page is idle (when the Background picker opens)
    var prepping = false;
    function prep() {
        return;   // colours are changed in place now: nothing to get ready
        if (prepping || !KEY) return; prepping = true;
        var list = [].slice.call(document.querySelectorAll('style[id]'));
        var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 30); };
        (function step() {
            var t0 = performance.now();
            while (list.length && performance.now() - t0 < 10) { var el = list.shift(); if (el.isConnected && !(el.dataset && el.dataset.thSkip != null)) twinOf(el); }
            if (list.length) idle(step, { timeout: 120 }); else prepping = false;
        })();
    }
    function undo() {
        if (mo) { mo.disconnect(); mo = null; }
        for (var i = done.length - 1; i >= 0; i--) { var d = done[i]; try { d[0].setProperty(d[1], d[2], d[3]); } catch (e) { } }
        done = []; seen = new WeakSet();
        for (var j = 0; j < inl.length; j++) { var el = inl[j]; if (el.__thO != null) { el.setAttribute('style', el.__thO); el.__thO = null; } if (el.__thA) { for (var a in el.__thA) el.setAttribute(a, el.__thA[a]); el.__thA = null; } } inl = [];
    }
    var VARS = { '--h1': '#6366f1', '--h2': '#8b5cf6', '--h3': '#22d3ee' };
    function setVars() { for (var k in VARS) { if (on) D.style.setProperty(k, remap(VARS[k], 0)); else D.style.removeProperty(k); } }
    window.LRRecolor = {
        get on() { return on; }, get key() { return KEY; },
        prep: prep,
        /* look: theme + 'dark' | 'light'. Space + Dark is the original colours: nothing to do. */
        look: function (th, md) {
            th = th || 'space'; md = md === 'light' ? 'light' : 'dark';
            var k = th + '|' + md; if (k === KEY && on) return;
            undo(); memo = new Map(); CV = null; TH = th; MD = md; lazyQ = []; ckLoad();
            if (th === 'space' && md === 'dark' && !PAL.__spaceRecolor) { KEY = ''; on = false; twins = twins.filter(function (el2) { if (!el2.isConnected) { if (el2.__thTwin) el2.__thTwin.remove(); el2.__thTwin = null; el2.__thSrc = null; return false; } flip(el2, false); return true; }); setVars(); return; }
            KEY = k; on = true; all(); watch(); setVars();
        },
        apply: function () { this.look('nature', 'dark'); },
        revert: function () { this.look('space', 'dark'); },
        remap: function (v, role) { return remap(v, role || 0); },
        _body: function (t) { return t.replace(/\{([^{}]*)\}/g, function (m, b) { var nb = remapBody(b); return nb === b ? m : '{' + nb + '}'; }); }, _all: function () { all(); }
    };
    var th0 = 'space', md0 = 'dark';
    try { th0 = localStorage.getItem('lr_theme') || 'space'; md0 = localStorage.getItem('lr_mode') === 'light' ? 'light' : 'dark'; } catch (e) { }
    if (!/^(space|nature|sakura|kitten|shark|husky|mono)$/.test(th0)) th0 = 'space';
    LRRecolor.look(th0, md0);
    if (on) document.addEventListener('DOMContentLoaded', all);
})();
