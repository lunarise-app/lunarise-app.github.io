/* Smooth scrolling: wheel and trackpad scrolling glides and slows down gently instead of stopping dead,
   and rows of cards that scroll sideways can be dragged with the mouse and thrown, then ease to a stop.
   Works on the page and on any scrolling box. Off for reduced motion and for touch (phones already glide). */
(function () {
    'use strict';
    if (window.LRSmooth) return;
    const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const off = () => RM() || document.body.classList.contains('lite') || localStorage.getItem('lr_smooth') === '0';
    const SKIP = '.spk,.sfl,canvas,iframe,input,textarea,select,[contenteditable],[data-native-scroll],.kg-ui,.gr-ovl,.chess-board,.lx-sug';
    const docEl = () => document.scrollingElement || document.documentElement;
    const isPage = (el) => el === docEl() || el === document.body || el === document.documentElement;
    function canScroll(el, ax, d) {
        if (isPage(el)) {
            const s = docEl();
            const max = ax === 'y' ? s.scrollHeight - innerHeight : s.scrollWidth - innerWidth;
            const pos = ax === 'y' ? s.scrollTop : s.scrollLeft;
            if (ax === 'x') return false;
            return max > 1 && (d > 0 ? pos < max - 1 : pos > 0);
        }
        const cs = getComputedStyle(el), o = ax === 'y' ? cs.overflowY : cs.overflowX;
        if (!/(auto|scroll|overlay)/.test(o)) return false;
        const max = ax === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
        const pos = ax === 'y' ? el.scrollTop : el.scrollLeft;
        return max > 1 && (d > 0 ? pos < max - 1 : pos > 0);
    }
    function scroller(t, ax, d) {
        for (let el = t; el && el.nodeType === 1; el = el.parentElement) {
            if (el === document.body || el === document.documentElement) break;
            if (canScroll(el, ax, d)) return el;
        }
        return canScroll(docEl(), ax, d) ? docEl() : null;
    }
    /* one animation per scrolling box: position eases towards a target */
    const runs = new Map();
    function get(el, ax) { return ax === 'y' ? el.scrollTop : el.scrollLeft; }
    function set(el, ax, v) { try { el.scrollTo(ax === 'y' ? { top: v, behavior: 'instant' } : { left: v, behavior: 'instant' }); } catch (e) { if (ax === 'y') el.scrollTop = v; else el.scrollLeft = v; } }
    function maxOf(el, ax) { return isPage(el) ? (ax === 'y' ? docEl().scrollHeight - innerHeight : 0) : (ax === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth); }
    function stopAll() { runs.forEach(m => m.forEach(r => { r.dead = 1; restore(r); })); runs.clear(); }
    function restore(r) { if (r.tgt) { r.tgt.style.scrollSnapType = r.snap; r.tgt.style.scrollBehavior = r.beh; } }
    function run(el, ax) {
        const k = ax;
        let m = runs.get(el); if (!m) { m = new Map(); runs.set(el, m); }
        let r = m.get(k);
        if (!r) {
            r = { el, ax, pos: get(el, ax), to: get(el, ax), v: 0, mode: 'lerp', dead: 0 };
            /* native smooth behaviour and snapping would fight the animation; put them back afterwards */
            const tgt = isPage(el) ? document.documentElement : el;
            r.snap = tgt.style.scrollSnapType; r.beh = tgt.style.scrollBehavior;
            tgt.style.scrollBehavior = 'auto';
            if (getComputedStyle(tgt).scrollSnapType !== 'none') tgt.style.scrollSnapType = 'none';
            r.tgt = tgt;
            m.set(k, r);
            let last = performance.now();
            const tick = (now) => {
                if (r.dead) return;
                const dt = Math.max(.25, Math.min(48, now - last) / 16.67); last = Math.max(last, now);
                const max = maxOf(el, ax);
                /* if something else moved the box (a link, a jump), follow it */
                const cur = get(el, ax); if (Math.abs(cur - r.pos) > 3) { r.dead = 1; m.delete(k); if (!m.size) runs.delete(el); restore(r); return; }
                if (r.mode === 'lerp') {
                    r.to = Math.max(0, Math.min(max, r.to));
                    r.pos += (r.to - r.pos) * (1 - Math.pow(1 - .1, dt));
                    if (Math.abs(r.to - r.pos) < .4) r.pos = r.to;
                } else {
                    r.pos += r.v * dt; r.v *= Math.pow(.95, dt);
                    if (r.pos < 0 || r.pos > max) { r.pos = Math.max(0, Math.min(max, r.pos)); r.v = 0; }
                    if (Math.abs(r.v) < .2) r.v = 0;
                }
                set(el, ax, r.pos);
                const done = r.mode === 'lerp' ? r.pos === r.to : r.v === 0;
                if (done) { m.delete(k); if (!m.size) runs.delete(el); restore(r); return; }
                requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        }
        return r;
    }
    function onWheel(e) {
        if (e.defaultPrevented || e.ctrlKey || off()) return;
        let dx = e.deltaX, dy = e.deltaY;
        if (e.deltaMode === 1) { dx *= 40; dy *= 40; } else if (e.deltaMode === 2) { dx *= innerHeight; dy *= innerHeight; }
        if (e.shiftKey && !dx) { dx = dy; dy = 0; }
        const ax = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x', d = ax === 'y' ? dy : dx;
        if (!d) return;
        const t = e.target;
        if (t && t.closest && t.closest(SKIP)) return;
        const el = scroller(t, ax, d); if (!el) return;
        e.preventDefault();
        const r = run(el, ax);
        if (r.mode !== 'lerp') { r.mode = 'lerp'; r.to = r.pos; }
        r.to = Math.max(0, Math.min(maxOf(el, ax), r.to + d));
    }
    /* drag sideways rows with the mouse and throw them */
    let drag = null;
    function rowAt(t) {
        for (let el = t; el && el.nodeType === 1 && el !== document.body; el = el.parentElement) {
            const cs = getComputedStyle(el);
            if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth - el.clientWidth > 4) return el;
        }
        return null;
    }
    function onDown(e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || off()) return;
        const t = e.target; if (!t.closest || t.closest(SKIP + ',[draggable=true],input,label')) return;
        const el = rowAt(t); if (!el) return;
        drag = { el, x: e.clientX, s: el.scrollLeft, moved: 0, hist: [[performance.now(), e.clientX]] };
        /* stop a throw in progress; snapping comes back only when the button is let go, so the row stays still under the click */
        const r0 = runs.get(el); if (r0 && r0.get('x')) { const r = r0.get('x'); r.dead = 1; r0.delete('x'); if (!r0.size) runs.delete(el); drag.held = r; }
    }
    function onMove(e) {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 6) return;
        if (!drag.moved) { drag.moved = 1; if (drag.held) restore(drag.held); drag.snap = drag.el.style.scrollSnapType; drag.beh = drag.el.style.scrollBehavior; drag.el.style.scrollSnapType = 'none'; drag.el.style.scrollBehavior = 'auto'; drag.el.style.cursor = 'grabbing'; document.body.style.userSelect = 'none'; }
        drag.el.scrollLeft = drag.s - dx;
        drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
    }
    function onUp() {
        if (!drag) return;
        const d = drag; drag = null;
        if (d.held && !d.moved) { const r = d.held; setTimeout(() => restore(r), 300); }
        if (!d.moved) return;
        d.el.style.cursor = ''; document.body.style.userSelect = '';
        /* a click right after a drag would open a card by accident */
        const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 60);
        const h = d.hist, a = h[0], b = h[h.length - 1], ms = Math.max(1, b[0] - a[0]);
        const v = -(b[1] - a[1]) / ms * 16.67;
        d.el.style.scrollSnapType = d.snap; d.el.style.scrollBehavior = d.beh;
        if (Math.abs(v) < .5) return;
        const r = run(d.el, 'x'); r.mode = 'fling'; r.v = Math.max(-80, Math.min(80, v)); r.pos = d.el.scrollLeft;
    }
    /* pictures and links would start the browser's own drag instead */
    window.addEventListener('dragstart', (e) => { if (drag) e.preventDefault(); }, true);
    if (!matchMedia('(hover: none)').matches) {
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('pointerdown', onDown, true);
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onUp, true);
    }
    /* keyboard and touch take over at once */
    window.addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) stopAll(); }, true);
    window.addEventListener('touchstart', stopAll, { passive: true });
    window.LRSmooth = { stop: stopAll, active: () => runs.size > 0 };
})();
