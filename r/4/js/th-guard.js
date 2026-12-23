/* ===== LunaRise themes, part 3: Light-mode contrast guard =====
   The recolouring (th-head.js) turns the app light rule by rule. A few places still end up wrong in Light:
   a dark glass card whose colour comes from a sheet with its own colours, pale text on a light card, gradient
   text that fades into a light background. After every change on screen this guard measures what is really drawn
   (text colour against the colours behind it) and fixes only what reads badly: a dark card turns frosted white,
   text too close to its background gets a readable ink of its own hue. Everything it changes is written inline
   and put back when the look changes. Dark looks are never touched. */
(function () {
    'use strict';
    var D = document.documentElement, fixed = [], q = [], qT = 0, mo = null, active = false, base = [178, 182, 192];   // the picture behind the app in Light, roughly
    var SKIP = '#lr-bg,canvas,video,svg text,[data-th-skip]:not(#gs-css),.spk-ov,#spk-ov,.sfl,#sfl,[data-no-guard]';
    function lin(c) { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
    function lum(c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); }
    function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
    function parse(s) { var m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; var n = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return n.length < 3 ? null : [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; }
    function over(top, bot) { var a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a)]; }
    // the average colour of a gradient (its stops), with its average alpha
    function grad(s) {
        var re = /rgba?\([^)]+\)/g, m, r = 0, g = 0, b = 0, a = 0, n = 0;
        while ((m = re.exec(s))) { var c = parse(m[0]); if (!c) continue; r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3]; n++; }
        if (!n || a < .001) return null; return [r / a, g / a, b / a, a / n];
    }
    // the layers of a background-image, one by one
    function split(s) { var o = [], d = 0, st = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (c === ',' && !d) { o.push(s.slice(st, i)); st = i + 1; } } o.push(s.slice(st)); return o; }
    function darkLayer(img) { if (img === 'none') return false; var ls = split(img); for (var i = 0; i < ls.length; i++) { var g = grad(ls[i]); if (g && g[3] >= .2 && lum(g) < .06) return true; } return false; }
    function hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0; if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
    function rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; var q2 = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q2; function f(t) { t < 0 && (t += 1); t > 1 && (t -= 1); return t < 1 / 6 ? p + (q2 - p) * 6 * t : t < .5 ? q2 : t < 2 / 3 ? p + (q2 - p) * (2 / 3 - t) * 6 : p; } return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
    // a readable ink in the text's own hue: dark on light, light on dark
    function ink(c, bg) {
        var x = hsl(c), s = Math.min(x[1], .75), dark = lum(bg) > .32, l = dark ? .26 : .93;
        for (var i = 0; i < 6; i++) { var o = rgb(x[0], s, l); if (cr(o, bg) >= 4.6) return o; l += dark ? -.05 : .02; }
        return dark ? [22, 24, 38] : [255, 255, 255];
    }
    function css(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
    function set(el, p, v) { fixed.push([el, p, el.style.getPropertyValue(p), el.style.getPropertyPriority(p)]); el.style.setProperty(p, v, 'important'); }
    function skip(el) { try { return !!el.closest(SKIP); } catch (e) { return true; } }
    var SURF = new WeakSet();
    /* a card: a dark glass box (not a full-screen scrim, not a photo) turns frosted white */
    function surface(el, cs) {
        if (SURF.has(el)) return; SURF.add(el);
        if (cs.backgroundImage.indexOf('url(') >= 0) return;
        var c = parse(cs.backgroundColor), g = cs.backgroundImage !== 'none' ? grad(cs.backgroundImage) : null, top = null;
        if (c && c[3] > .05) top = c; if (g && (!top || g[3] > top[3])) top = g;
        var r = el.getBoundingClientRect(); if (r.width < 60 || r.height < 30) return;
        if (rootish(el) || /^view-/.test(el.id || '')) return;
        if (darkLayer(cs.backgroundImage) && !(top && top[3] >= .3 && lum(top) > .06)) top = [10, 12, 30, .8];
        if (!top || top[3] < .3) {   // a see-through card floating on the background picture: frosted glass
            if (parseFloat(cs.borderTopLeftRadius) < 10 || r.width < 180 || r.height < 70 || cs.position === 'fixed' || under(el) > .45) return;
            set(el, 'background-color', 'rgba(255,255,255,.74)');
            if (cs.backdropFilter === 'none' && cs.webkitBackdropFilter !== undefined) set(el, '-webkit-backdrop-filter', 'blur(14px) saturate(1.3)');
            set(el, 'backdrop-filter', 'blur(14px) saturate(1.3)');
            return;
        }
        if (lum(top) > .06) return;
        if (cs.position === 'fixed' && r.width >= innerWidth * .95 && r.height >= innerHeight * .95) return;   // a scrim behind a dialog
        set(el, 'background-image', 'linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.76))');
        set(el, 'background-color', 'rgba(255,255,255,.6)');
        if (parseFloat(cs.borderTopWidth) > 0) set(el, 'border-color', 'rgba(15,23,42,.1)');
    }
    // the page's own wrappers (they hold the views): their colour is hidden under the background picture
    var ROOT = new WeakMap();
    function rootish(x) { if (x === document.body || x === D) return true; var r = ROOT.get(x); if (r == null) { r = !!(x.querySelector && x.querySelector('[id^="view-"]')) && !/^view-/.test(x.id || ''); ROOT.set(x, r); } return r; }
    function layersOf(x) {
        var cs = getComputedStyle(x), o = [];
        if (cs.backgroundImage.indexOf('url(') >= 0) return null;
        var g = cs.backgroundImage !== 'none' ? grad(cs.backgroundImage) : null, c = parse(cs.backgroundColor);
        if (g && g[3] > .02) o.push(g); if (c && c[3] > .02) o.push(c);
        return o;
    }
    // the colour really behind an element: its own and its parents' backgrounds, laid over the page
    function behind(el) {
        var layers = [], x = el;
        while (x && x.nodeType === 1 && !rootish(x)) {
            var l = layersOf(x); if (!l) return null;
            for (var k = 0; k < l.length; k++) layers.push(l[k]);
            var acc = 0; for (var i = 0; i < layers.length; i++) acc = 1 - (1 - acc) * (1 - layers[i][3]);
            if (acc > .97) break;
            x = x.parentElement;
        }
        var col = base; for (var j = layers.length - 1; j >= 0; j--) col = over(layers[j], col);
        return col;
    }
    // how much is painted under an element by its parents (0: it floats on the background picture)
    function under(el) {
        var acc = 0, x = el.parentElement;
        while (x && x.nodeType === 1 && !rootish(x) && acc < .9) { var l = layersOf(x); if (!l) return 1; for (var i = 0; i < l.length; i++) acc = 1 - (1 - acc) * (1 - l[i][3]); x = x.parentElement; }
        return acc;
    }
    function check(el) {
        if (!el.isConnected || skip(el)) return;
        var cs = getComputedStyle(el); if (cs.visibility !== 'visible' || cs.display === 'none') return;
        // dark cards first (this element and its parents up to the view)
        for (var p = el, k = 0; p && k < 8 && p !== document.body; p = p.parentElement, k++) surface(p, getComputedStyle(p));
        // a dark glow under text was made for a dark page: on a light card it reads as a smudge
        if (cs.textShadow !== 'none') { var sh = split(cs.textShadow), bad = false; for (var t = 0; t < sh.length; t++) { var sc = parse(sh[t]), bl = /(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/.exec(sh[t]); if (sc && sc[3] >= .18 && lum(sc) < .12 && bl && +bl[3] >= 2) bad = true; } if (bad) set(el, 'text-shadow', 'none'); }
        var fill = parse(cs.webkitTextFillColor), col = parse(cs.color), gtext = false;
        if (fill && fill[3] < .05) { var gg = grad(cs.backgroundImage); if (!gg) return; col = gg; gtext = true; }
        else if (fill && fill[3] > .05) col = fill;
        if (!col || col[3] < .25) return;
        var bg = behind(el); if (!bg) return;
        if (gtext) {   // gradient text: its palest stop decides (a word should not fade out halfway)
            var re = /rgba?\([^)]+\)/g, mm, worst = null, wc = 99; while ((mm = re.exec(cs.backgroundImage))) { var st = parse(mm[0]); if (!st || st[3] < .2) continue; var v = cr(over(st, bg), bg); if (v < wc) { wc = v; worst = st; } }
            if (worst) col = worst;
        }
        var tc = over(col, bg), big = parseFloat(cs.fontSize) >= 22 || (parseFloat(cs.fontSize) >= 17 && +cs.fontWeight >= 600), need = big ? 3 : 4.2;
        if (cr(tc, bg) >= need) return;
        var c2 = css(ink(col, bg));
        if (gtext) { set(el, '-webkit-text-fill-color', c2); set(el, 'background-image', 'none'); }
        else { set(el, 'color', c2); if (fill && fill[3] > .05) set(el, '-webkit-text-fill-color', c2); }
        if (+cs.opacity < .8) set(el, 'opacity', '1');
    }
    // what to check: text on screen (and a screen above and below) first; the rest when it scrolls into view
    var inQ = new Set(), last = new WeakMap();
    function scan(root, force) {
        var tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), n, now = performance.now(), H = innerHeight;
        while ((n = tw.nextNode())) {
            if (!n.nodeValue.trim()) continue; var e = n.parentElement; if (!e || inQ.has(e)) continue;
            if (!force && now - (last.get(e) || -1e9) < 1500) continue;
            var r = e.getBoundingClientRect(); if (!r.width || r.bottom < -H || r.top > 2 * H) continue;
            inQ.add(e); q.push(e);
        }
        pump();
    }
    function pump() {
        if (qT || !q.length) return;
        var idle = window.requestIdleCallback || function (f) { return setTimeout(function () { f(); }, 16); };
        qT = idle(function () {
            qT = 0; var t0 = performance.now();
            while (q.length && performance.now() - t0 < 12) { var e = q.shift(); inQ.delete(e); if (!active) { q = []; inQ.clear(); return; } last.set(e, performance.now()); try { check(e); } catch (x) { } }
            if (q.length) pump();
        }, { timeout: 200 });
    }
    var sT = 0; addEventListener('scroll', function () { if (!active || sT) return; sT = setTimeout(function () { sT = 0; scan(document.body); }, 180); }, { passive: true, capture: true });
    var pendR = [], pT = 0;
    function later(n) { pendR.push(n); if (!pT) pT = setTimeout(function () { pT = 0; var a = pendR; pendR = []; for (var i = 0; i < a.length; i++) { var x = a[i]; if (x.nodeType === 3) x = x.parentNode; if (x && x.nodeType === 1 && x.isConnected) scan(x); } }, 120); }
    function undo() { for (var i = fixed.length - 1; i >= 0; i--) { var f = fixed[i]; try { f[0].style.setProperty(f[1], f[2], f[3]); } catch (e) { } } fixed = []; SURF = new WeakSet(); q = []; inQ.clear(); last = new WeakMap(); }
    function start() {
        var light = !!(window.LRRecolor && /\|light$/.test(LRRecolor.key || ''));
        if (!light) { if (active) { active = false; if (mo) { mo.disconnect(); mo = null; } undo(); } return; }
        if (active) { undo(); }
        active = true; if (!document.body) return;
        scan(document.body, true);
        if (!mo) {
            mo = new MutationObserver(function (ms) {
                for (var i = 0; i < ms.length; i++) {
                    var m = ms[i];
                    if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) { var a = m.addedNodes[j]; if (a.nodeType === 1 && (a.tagName === 'STYLE' || a.tagName === 'SCRIPT')) continue; later(a); } }
                    else if (m.type === 'attributes' && m.target.nodeType === 1 && m.target.id !== 'lr-bg') later(m.target);
                    else if (m.type === 'characterData') later(m.target);
                }
            });
            mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
        }
    }
    // the look can change at any time (Settings): follow the html class
    new MutationObserver(function () { var on = D.classList.contains('lm'); if (on !== active) setTimeout(start, 60); }).observe(D, { attributes: true, attributeFilter: ['class'] });
    // a new look (theme or Light/Dark) recolours the sheets: measure again once it is drawn
    if (window.LRRecolor && LRRecolor.look && !LRRecolor.__g) { var lk = LRRecolor.look; LRRecolor.look = function () { var r = lk.apply(this, arguments); setTimeout(start, 80); return r; }; LRRecolor.__g = 1; }
    // colours changed in the sheets (a module's sheet recoloured late): measure the page again
    var rT = 0; document.addEventListener('lr-recolor', function () { if (!active || rT) return; rT = setTimeout(function () { rT = 0; SURF = new WeakSet(); scan(document.body, true); }, 120); });
    window.LRGuard = { run: start, undo: undo, check: check, get n() { return fixed.length; }, get active() { return active; }, behind: behind };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 300); }); else setTimeout(start, 300);
})();
