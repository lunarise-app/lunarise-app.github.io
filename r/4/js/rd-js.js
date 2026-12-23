/* LunaRise redesign shell: one modern app bar for the classic in-page views
   (Exams, Reading Lab, Movies, Mentors, Chess, Profile, Listening).
   It hides the old global header, install strip and "Back" pill on those views only. */
(function () {
    'use strict';
    if (window.LRRD) return;
    const D = document, W = window;
    const V = {
        certificates: ['Exams', 'IELTS · CEFR · mock tests', 'fa-award'],
        reading: ['Reading Lab', 'Passages and books', 'fa-book-open-reader'],
        movies: ['Movies', 'Watch films and learn', 'fa-film'],
        mentors: ['Mentors', 'Teachers and channels', 'fa-chalkboard-user'],
        chess: ['Chess', 'Play, learn and train', 'fa-chess-knight'],
        profile: ['Profile', 'Your progress and settings', 'fa-user'],
        listening: ['Listening', 'Audio practice', 'fa-headphones']
    };
    const SEL = Object.keys(V).map((v) => 'body[data-view="' + v + '"]');
    const on = (s) => SEL.map((b) => b + ' ' + s).join(',');
    const css = D.createElement('style'); css.id = 'rd-css'; css.setAttribute('data-th-skip', '');
    css.textContent =
        on('#lr-ib') + ',' + on('>header') + ',' + on('.view-panel>.lr-back') + '{display:none!important}' +
        on('#view-certificates .ce-back') + '{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;border:0!important}' +
        on('>main') + '{padding-top:calc(64px + env(safe-area-inset-top,0px))!important}' +
        '#rd-bar{position:fixed;left:0;right:0;top:0;z-index:45;display:none;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) 10px max(14px,env(safe-area-inset-left,0px));' +
        'background:linear-gradient(180deg,rgba(8,10,22,.78),rgba(8,10,22,.52));-webkit-backdrop-filter:saturate(1.6) blur(22px);backdrop-filter:saturate(1.6) blur(22px);border-bottom:1px solid transparent;transition-property:background-color,border-color,box-shadow;transition-duration:.25s;transition-timing-function:ease-out;color:#f4f5fb;font-family:inherit}' +
        '#rd-bar.sc{border-bottom-color:rgba(255,255,255,.08);box-shadow:0 8px 24px -12px rgba(0,0,0,.6)}' +
        SEL.map((b) => b + ' #rd-bar').join(',') + '{display:flex}' +
        '#rd-bar .rd-b{flex:none;width:40px;height:40px;margin:0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition-property:transform,background-color;transition-duration:.15s;transition-timing-function:ease-out}' +
        '#rd-bar .rd-b:active{transform:scale(.92);background:rgba(255,255,255,.14)}#rd-bar .rd-b svg{width:20px;height:20px;margin-left:-2px}' +
        '#rd-bar .rd-ic{flex:none;width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;background:linear-gradient(135deg,#7c5cff,#c084fc);box-shadow:0 6px 16px -6px rgba(124,92,255,.8),inset 0 1px 0 rgba(255,255,255,.3)}' +
        '#rd-bar .rd-t{min-width:0;flex:1;display:flex;flex-direction:column;line-height:1.15}' +
        '#rd-bar .rd-t b{font-size:17px;font-weight:750;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#rd-bar .rd-t span{font-size:12px;opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}' +
        'html.lm #rd-bar,html.light #rd-bar{background:linear-gradient(180deg,rgba(255,255,255,.86),rgba(255,255,255,.66));color:#141627}' +
        'html.lm #rd-bar.sc,html.light #rd-bar.sc{border-bottom-color:rgba(20,22,39,.08);box-shadow:0 8px 24px -14px rgba(20,22,39,.25)}' +
        'html.lm #rd-bar .rd-b,html.light #rd-bar .rd-b{border-color:rgba(20,22,39,.1);background:rgba(20,22,39,.05)}' +
        'html.lite #rd-bar{background:rgba(9,11,24,.95)}html.lite.lm #rd-bar,html.lite.light #rd-bar{background:rgba(255,255,255,.96)}' +
        '@media (min-width:1024px){#rd-bar{padding-left:max(24px,calc((100vw - 1240px)/2));padding-right:max(24px,calc((100vw - 1240px)/2))}}' +
        '@media (prefers-reduced-motion:reduce){#rd-bar,#rd-bar .rd-b{transition:none}}';
    D.head.appendChild(css);

    let BAR = null, last = '';
    function bar() {
        if (BAR) return BAR;
        BAR = D.createElement('div'); BAR.id = 'rd-bar'; BAR.setAttribute('data-no-guard', ''); BAR.setAttribute('role', 'banner');
        BAR.innerHTML = '<button type="button" class="rd-b" aria-label="Go back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
            '<span class="rd-ic" aria-hidden="true"><i class="fa-solid"></i></span><div class="rd-t"><b></b><span></span></div>';
        BAR.querySelector('.rd-b').addEventListener('click', () => { const inner = innerBack(); if (inner) { inner.click(); return; } try { (W.navBack || (() => W.navigateTo('dashboard')))(); } catch (e) { W.navigateTo && W.navigateTo('dashboard'); } });
        D.body.appendChild(BAR);
        return BAR;
    }
    function sync() {
        const v = D.body.dataset.view || '';
        const m = V[v]; if (!m) { last = ''; return; }
        if (v === last) return; last = v;
        const b = bar();
        b.querySelector('.rd-t b').textContent = m[0];
        b.querySelector('.rd-t span').textContent = m[1];
        b.querySelector('.rd-ic i').className = 'fa-solid ' + m[2];
        onScroll(); fit(); requestAnimationFrame(fit);
    }
    /* a view's own "up one level" button (Exams sub-screens): the bar's arrow uses it, and the duplicate is hidden */
    function innerBack() { const v = D.body.dataset.view; if (v !== 'certificates') return null; const b = [...D.querySelectorAll('#view-certificates .ce-back')].find((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); return b || null; }
    function fit() { if (!BAR) return; const m = D.querySelector('body>main'); const l = m ? Math.max(0, Math.round(m.getBoundingClientRect().left)) : 0; BAR.style.left = l + 'px'; }
    addEventListener('resize', () => { fit(); }, { passive: true });
    function onScroll() { if (BAR) BAR.classList.toggle('sc', (D.scrollingElement || D.documentElement).scrollTop > 6); }
    addEventListener('scroll', onScroll, { passive: true });
    new MutationObserver(sync).observe(D.body, { attributes: true, attributeFilter: ['data-view'] });
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', sync); else sync();
    W.LRRD = { sync, V };
})();
