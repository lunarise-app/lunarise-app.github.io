/* ===== LunaRise opening: "Infinite Nebula" =====
   A purple-blue nebula slowly drifts; inside it a point of light opens into a ring, the "L" emblem with its star forms,
   then "LunaRise" and "Learn · Practice · Grow" appear (intro/intro.webm or .mp4, about 8 seconds).
   The layer, its picture and the video are put on screen by app.html from the first bytes of the page; this file decides
   when to leave: once the show has played (or "Skip intro" was pressed) and the app underneath is ready, never later
   than 15 seconds. Opened again in the same visit, or with "reduce motion", or when the video cannot play, the finished
   emblem is shown still for a moment instead. */
(function () {
    'use strict';
    const D = document, H = D.documentElement, root = D.getElementById('lr-open');
    window.__lrOpenRun = 1;   // the page's safety net (app.html) sees the opening is running
    if (!root || !H.classList.contains('lr-open-on')) { if (root) root.remove(); return; }

    const T_SHOW = 7.9;      // video time when the name and the tagline are fully in
    const T_STILL = 1.6;     // how long the still emblem stays (reduce motion, no video)
    const T_QUICK = 0.9;     // opened again in the same visit
    const T_START = 2.6;     // the video has this long to start playing, else the still emblem
    const T_MAX = 15, T_EXIT = 0.7;
    const quick = root.classList.contains('quick');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const v = root.querySelector('.ln-vid'), still = root.querySelector('.ln-still'), btn = root.querySelector('.ln-skip');
    const t0 = performance.now();
    let ended = false, leaving = false, skipped = false, playing = false, stillAt = 0;

    const pageReady = () => { try { return typeof window.__lrPageReady === 'function' ? window.__lrPageReady() : D.readyState === 'complete'; } catch (e) { return true; } };
    const secs = (t) => (performance.now() - t) / 1000;
    const play = (fail) => { try { const p = v.play(); if (p && p.catch) p.catch(() => { if (fail) fail(); }); } catch (x) { if (fail) fail(); } };

    function end() {
        if (ended) return; ended = true;
        try { if (v) { v.pause(); while (v.firstChild) v.firstChild.remove(); v.removeAttribute('src'); v.load(); } } catch (e) { }
        try { root.remove(); } catch (e) { }
        H.classList.remove('lr-open-on');
        try { sessionStorage.setItem('lr_open', '1'); } catch (e) { }
        try { window.dispatchEvent(new Event('lr:open-done')); } catch (e) { }
    }
    function leave() {
        if (leaving || ended) return; leaving = true;
        root.classList.remove('wait'); root.classList.add('out');
        setTimeout(end, T_EXIT * 1000 + 120);
    }
    /* the finished emblem, still: when the video is not wanted or cannot play */
    function useStill() {
        if (stillAt || leaving) return; stillAt = performance.now();
        try { if (v) v.pause(); } catch (e) { }
        if (still && !/final\.webp$/.test(still.getAttribute('src') || '')) still.src = '/intro/final.webp';
        root.classList.remove('play'); root.classList.add('still');
    }
    /* has the show reached its end */
    function shown() {
        if (skipped) return true;
        if (stillAt) return secs(stillAt) >= (quick ? T_QUICK : T_STILL);
        return playing && (v.ended || v.currentTime >= T_SHOW);
    }
    function watch() {
        if (ended || leaving) return;
        const ready = pageReady();
        if (!stillAt && !playing && secs(t0) >= T_START) useStill();
        if (shown() && ready) return leave();
        if (shown() && !ready) root.classList.add('wait');
        if (secs(t0) >= T_MAX) return leave();
        setTimeout(watch, 80);
    }
    /* "Skip intro": leave now if the app is ready, otherwise go to the end of the show and wait for it */
    function skip(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (ended || leaving) return;
        skipped = true;
        if (pageReady()) return leave();
        if (playing && v.duration) { try { v.currentTime = Math.max(v.currentTime, Math.min(T_SHOW, v.duration - 0.05)); } catch (x) { } }
        else useStill();
        root.classList.add('wait');
    }
    if (btn) btn.addEventListener('click', skip);
    D.addEventListener('keydown', function k(e) { if (ended) return D.removeEventListener('keydown', k); if (e.key === 'Escape') skip(e); });

    if (quick || reduce || !v || !v.querySelector('source')) useStill();
    else {
        const go = () => { if (playing || stillAt || ended) return; playing = true; root.classList.add('play'); };
        v.addEventListener('playing', go);
        v.addEventListener('timeupdate', () => { if (!playing && v.currentTime > 0) go(); });
        const last = v.querySelector('source:last-of-type');
        if (last) last.addEventListener('error', () => { if (!playing) useStill(); });
        v.addEventListener('error', () => { if (!playing) useStill(); });
        /* a video paused by the phone (battery saver, a brief stall) carries on */
        v.addEventListener('pause', () => { if (playing && !v.ended && !leaving && !ended && v.currentTime < T_SHOW) play(); });
        if (v.paused) play(() => { if (!playing) useStill(); });
        else if (v.currentTime > 0) go();
    }
    watch();
})();
