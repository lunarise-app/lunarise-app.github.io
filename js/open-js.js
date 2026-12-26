/* ===== LunaRise opening: "Infinite Nebula", full screen =====
   First a flight through open space: stars rush past while the nebula turns, then it all slows down and stops. A point of light opens into a ring,
   the "L" emblem with its star forms inside it, then "LunaRise" appears slowly, and "Learn · Practice · Grow" under it.
   Everything is drawn sharp at any screen size (SVG and text over intro/bg2.webp); the timing lives in the CSS in app.html.
   This file decides when to leave: once the show has played to its end and the app underneath is ready, never later
   than 15 seconds. There is no skip: a tap does nothing, the show finishes by itself. Opened again in the same visit, or with "reduce motion": the finished picture only. */
(function () {
    'use strict';
    const D = document, H = D.documentElement, root = D.getElementById('lr-open');
    window.__lrOpenRun = 1;   // the page's safety net (app.html) sees the opening is running
    if (!root || !H.classList.contains('lr-open-on')) { if (root) root.remove(); return; }

    const T_SHOW = 7.8;     // the tagline and the light line are fully in (the flight stops at about 3 s)
    const T_FIN = 1.2;      // the finished picture only (opened again, reduce motion)
    const T_MAX = 15, T_EXIT = 0.8;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let ended = false, leaving = false, finAt = 0;

    const pageReady = () => { try { return typeof window.__lrPageReady === 'function' ? window.__lrPageReady() : D.readyState === 'complete'; } catch (e) { return true; } };
    const secs = (t) => (performance.now() - t) / 1000;

    function end() {
        if (ended) return; ended = true;
        try { root.remove(); } catch (e) { }
        H.classList.remove('lr-open-on', 'lr-open-pre');
        try { sessionStorage.setItem('lr_open', '1'); } catch (e) { }
        try { window.dispatchEvent(new Event('lr:open-done')); } catch (e) { }
    }
    /* leaving, in two steps, so nothing ever flickers:
       1. the app underneath (hidden during the show) is drawn again, and the space sky starts, under the finished picture;
          the picture is left a hair short of solid so the browser really draws what is behind it;
       2. once the sky has its first picture (at most 3 s), everything fades, so the app never shows without its sky. */
    function leave() {
        if (leaving || ended) return; leaving = true;
        root.classList.remove('wait'); root.classList.add('pre'); H.classList.add('lr-open-pre');
        const p0 = performance.now();
        const fade = () => { root.classList.add('out'); setTimeout(end, T_EXIT * 1000 + 120); };
        const drawn = () => { try { return !window.LRGL || !window.LRGL.drawn || window.LRGL.drawn(); } catch (e) { return true; } };
        (function step() {
            const t = performance.now() - p0;
            if (t >= 3000 || (t >= 550 && drawn())) return sky();
            setTimeout(step, 60);
        })();
        /* the 3D sky has not drawn (it failed, or is slow): the still sky is made first, so the app is never shown on an empty background */
        function sky() {
            const S = window.LRSPACE;
            if (H.classList.contains('gl-drawn') || !S || !S.need) return requestAnimationFrame(() => requestAnimationFrame(fade));
            try { S.need(); } catch (e) { }
            const s0 = performance.now();
            (function w() { if (S.ready || H.classList.contains('gl-drawn') || performance.now() - s0 > 900) requestAnimationFrame(() => requestAnimationFrame(fade)); else setTimeout(w, 50); })();
        }
    }
    /* a part that has played to its end (the flight, the point of light, the flash) is taken away, so its graphics memory is free */
    const GONE = '.ln-wp,.ln-dot,.ln-fl';
    root.addEventListener('animationend', (e) => { const t = e.target; if (t && t.matches && t.matches(GONE)) { try { t.remove(); } catch (x) { } } });
    /* the finished picture at once */
    function fin() { if (!finAt) { finAt = performance.now(); root.classList.add('fin'); root.querySelectorAll(GONE).forEach((n) => n.remove()); } }
    const shown = () => finAt ? secs(finAt) >= (root.classList.contains('quick') ? .7 : T_FIN) || secs(t0) >= T_SHOW : secs(t0) >= T_SHOW;
    function watch() {
        if (ended || leaving) return;
        const ready = pageReady();
        if (shown() && ready) return leave();
        if (shown() && !ready) root.classList.add('wait');
        if (secs(t0) >= T_MAX) return leave();
        setTimeout(watch, 80);
    }
    if (root.classList.contains('fin') || reduce) fin();
    watch();
})();
