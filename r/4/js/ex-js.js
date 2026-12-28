/* ===== LunaRise Exams: a full-screen app of its own (like Movies and Dictionary) =====
   The tests themselves stay where they are (IELTS and CEFR skills in part04.js, Writing in ws-js.js, Speaking in spk-js.js,
   Notes in ntk-js.js, Suflyor in sfl-js.js, FullMock in fm-js.js). This file gives them one home:
     · html.ex-full turns the Exams view into a full-screen app (the space sky stops drawing behind it, so nothing lags);
     · a rail (tablet) or a tab bar (phone): Home · IELTS · CEFR · Practice · Progress;
     · a catalog home that opens every test in one tap, and a Progress page counted from the learner's own results;
     · springy buttons and one colour per track: IELTS coral, CEFR blue-violet, Tools teal. */
(function () {
    'use strict';
    if (window.EXA) return;
    const D = document, H = D.documentElement, W = window;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return (typeof state !== 'undefined' && state.user) || {}; } catch (e) { return {}; } };
    const LOG = () => U().examLog || {};
    const call = (fn) => { try { fn(); } catch (e) { console.warn('exams', e); } };
    let V = null, root = null, tab = 'home', built = false;

    /* ---------- icons (one stroke set) ---------- */
    const P = {
        home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
        ielts: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z"/>',
        cefr: '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',
        tools: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 3.5V1.8M12 22.2v-1.7M3.5 12H1.8M22.2 12h-1.7"/>',
        prog: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', arr: '<path d="M9 5l7 7-7 7"/>',
        listen: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
        read: '<path d="M3 5.5C5.5 4.5 9 4.5 12 6.5c3-2 6.5-2 9-1V19c-2.5-1-6-1-9 1-3-2-6.5-2-9-1z"/><path d="M12 6.5V20"/>',
        write: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
        speak: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
        mock: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M9.5 2.5h5"/>',
        sfl: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
        notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
        shadow: '<path d="M3 12h2l2-5 3 10 3-12 3 9 2-4h3"/>'
    };
    const ic = (k) => '<svg class="exi" viewBox="0 0 24 24" aria-hidden="true">' + (P[k] || '') + '</svg>';

    const SK = [['listening', 'listen', 'Listening'], ['reading', 'read', 'Reading'], ['writing', 'write', 'Writing'], ['speaking', 'speak', 'Speaking']];
    const SUB = {
        ielts: { listening: '80 mock tests · 4 sections · real voices', reading: 'Academic passages · True / False / Not Given', writing: 'Task 1 and Task 2 · instant band', speaking: 'Parts 1, 2, 3 with a voice examiner' },
        cefr: { listening: 'Multilevel format · A2 to C1', reading: 'Multilevel texts graded by level', writing: 'Email, review and essay tasks', speaking: 'Multilevel parts with photos and timing' }
    };
    function stat(ex, sk) { const e = LOG()[ex + ':' + sk]; return e && e.n ? e.n + (e.n === 1 ? ' session' : ' sessions') + ' · best ' + Math.round(e.best) + '%' : 'Not started yet'; }
    function total(ex) { const L = LOG(); return Object.keys(L).filter((k) => !ex || k.indexOf(ex + ':') === 0).reduce((s, k) => s + (+L[k].n || 0), 0); }
    function fmDone() { try { const t = (U().fm || {}).t || {}; return Object.keys(t).filter((k) => t[k] && t[k].res).length; } catch (e) { return 0; } }

    /* ---------- pages of the app itself (the catalog, Tools, Progress) ---------- */
    function tile(o) {
        return '<button type="button" class="exb ext ' + (o.cls || '') + '" data-go="' + o.go + '"><span class="ext-ic">' + ic(o.ic) + '</span><span class="ext-tx"><b>' + esc(o.t) + '</b><small>' + esc(o.s) + '</small>' +
            (o.m ? '<em>' + esc(o.m) + '</em>' : '') + '</span><span class="ext-go">' + ic('arr') + '</span></button>';
    }
    function track(ex) {
        const t = ex === 'ielts';
        return '<section class="exs ex-' + ex + '"><div class="exs-h"><div><span class="exs-k">' + (t ? 'Band 1–9 · Academic and General' : 'A2 · B1 · B2 · C1 · Uzbekistan Multilevel') + '</span><h2>' + (t ? 'IELTS' : 'CEFR Multilevel') + '</h2></div>' +
            '<button type="button" class="exb exs-all" data-go="ex:' + ex + '">All ' + (t ? 'IELTS' : 'CEFR') + ' ' + ic('arr') + '</button></div><div class="exg">' +
            SK.map((s) => tile({ go: 'sk:' + ex + ':' + s[0], ic: s[1], t: s[2], s: SUB[ex][s[0]], m: stat(ex, s[0]) })).join('') +
            (t ? tile({ go: 'fm', ic: 'mock', t: 'Full mock test', s: 'The whole IELTS in one sitting · your band', m: fmDone() ? fmDone() + ' done' : '80 full tests', cls: 'ext-wide' }) : '') +
            '</div></section>';
    }
    function tools(big) {
        const nt = W.NT && NT.doneText ? NT.doneText() : '50 recordings · 10 topics';
        return '<section class="exs ex-tools"><div class="exs-h"><div><span class="exs-k">Train the skills behind the score</span><h2>Practice tools</h2></div></div><div class="exg' + (big ? ' exg-big' : '') + '">' +
            tile({ go: 'sfl', ic: 'sfl', t: 'Suflyor', s: 'Your speaking prompter: say a word in your language, get the English', m: 'IELTS + CEFR' }) +
            tile({ go: 'notes', ic: 'notes', t: 'Note-taking', s: 'Listen, pause and write what you hear; AI checks your notes', m: nt }) +
            tile({ go: 'shadow', ic: 'shadow', t: 'Shadowing', s: 'Hear a sentence, say it back, get a word-by-word score', m: stat('shadow', 'shadowing') }) +
            (big ? tile({ go: 'fm', ic: 'mock', t: 'Full mock test', s: 'All four IELTS skills in one sitting', m: fmDone() ? fmDone() + ' done' : '80 full tests' }) : '') +
            '</div></section>';
    }
    function hero() {
        const n = total(), ie = total('ielts'), ce = total('cefr');
        return '<div class="exh"><div class="exh-t"><span class="exs-k">LunaRise Exams</span><h1>Prepare for the real exam</h1><p>IELTS and CEFR Multilevel mock tests, a voice examiner and practice tools, all in one place.</p></div>' +
            '<div class="exh-st"><div><b>' + n + '</b><span>sessions</span></div><div><b>' + ie + '</b><span>IELTS</span></div><div><b>' + ce + '</b><span>CEFR</span></div><div><b>' + fmDone() + '</b><span>full mocks</span></div></div></div>';
    }
    function progress() {
        const L = LOG(), NAME = { ielts: 'IELTS', cefr: 'CEFR', shadow: 'Shadowing' };
        const rows = Object.keys(L).filter((k) => L[k] && L[k].n).sort((a, b) => (L[b].n || 0) - (L[a].n || 0));
        const best = rows.length ? rows.reduce((m, k) => Math.max(m, +L[k].best || 0), 0) : 0;
        let h = '<div class="exh exh-sm"><div class="exh-t"><span class="exs-k">Your results</span><h1>Progress</h1><p>Every practice you finish is counted here, on this device and in your account.</p></div>' +
            '<div class="exh-st"><div><b>' + total() + '</b><span>sessions</span></div><div><b>' + rows.length + '</b><span>skills tried</span></div><div><b>' + Math.round(best) + '%</b><span>best score</span></div><div><b>' + fmDone() + '</b><span>full mocks</span></div></div></div>';
        if (!rows.length) return h + '<div class="exs exempty"><h2>No results yet</h2><p>Finish any test and its score appears here.</p><button type="button" class="exb expri" data-tab="home">Choose a test</button></div>';
        h += '<section class="exs"><div class="exs-h"><div><span class="exs-k">Sessions and best score</span><h2>By skill</h2></div></div><div class="exrow">';
        rows.forEach((k) => {
            const a = k.split(':'), e = L[k], p = Math.max(0, Math.min(100, Math.round(+e.best || 0)));
            const go = a[0] === 'ielts' || a[0] === 'cefr' ? (a[1] === 'fullmock' ? 'fm' : 'sk:' + a[0] + ':' + a[1]) : a[0] === 'shadow' ? 'shadow' : '';
            h += '<button type="button" class="exb exr ex-' + esc(a[0]) + '"' + (go ? ' data-go="' + go + '"' : ' disabled') + '><span class="exr-n"><b>' + esc(NAME[a[0]] || a[0]) + '</b><small>' + esc((a[1] || '').replace(/^./, (c) => c.toUpperCase())) + '</small></span>' +
                '<span class="exr-bar"><i style="width:' + p + '%"></i></span><span class="exr-v"><b>' + p + '%</b><small>' + e.n + '×</small></span></button>';
        });
        return h + '</div></section>';
    }

    /* ---------- where are we? (the tests keep their own state; the screen tells) ---------- */
    function isHome() { return !!(root && root.querySelector('.ce-exam.ielts')); }
    function where() {
        if (!root) return { tab: 'home', title: 'Exams' };
        if (isHome()) return { tab: tab, title: tab === 'tools' ? 'Practice tools' : tab === 'prog' ? 'Progress' : 'Exams' };
        const ti = root.querySelector('.ce-head .ce-title'), t = ti ? ti.textContent.trim() : '';
        if (/^IELTS/i.test(t)) return { tab: 'ielts', title: t };
        if (/^CEFR/i.test(t)) return { tab: 'cefr', title: t };
        return { tab: 'tools', title: t || (root.querySelector('.ntk, [class*="ntk"]') ? 'Note-taking' : 'Exams') };
    }

    /* the old home (big exam cards) stays in place for the code that paints it; the app shows its own catalog over it */
    function deco() {
        if (!root || !H.classList.contains('ex-full')) return;
        const home = isHome();
        let pg = D.getElementById('ex-page');
        if (home) {
            root.querySelectorAll(':scope > *').forEach((n) => { if (n.id !== 'ex-page' && n.id !== 'ex-top') { if (n.querySelector('.ce-exam') || n.classList.contains('ce-exam') || n.classList.contains('ce-hero')) n.classList.add('ex-old'); } });
            const top = tab === 'prog' ? '' : hero(), html = tab === 'prog' ? progress() : tab === 'tools' ? tools(true) : track('ielts') + track('cefr') + tools(false);
            let hd = D.getElementById('ex-top');
            if (!hd) { hd = D.createElement('div'); hd.id = 'ex-top'; }
            if (!pg) { pg = D.createElement('div'); pg.id = 'ex-page'; }
            if (hd.innerHTML !== top) hd.innerHTML = top;
            const k = tab + '|' + html;
            if (pg._k !== k) { pg.innerHTML = html; pg._k = k; }
            /* hero first, then the learner's IELTS journey card (painted by another file), then the catalog */
            if (root.firstChild !== hd) root.insertBefore(hd, root.firstChild);
            if (pg.parentNode !== root || pg.nextSibling) root.appendChild(pg);
            root.classList.toggle('ex-solo', tab !== 'home'); V.classList.toggle('ex-solo', tab !== 'home');
        } else { if (pg) pg.remove(); const hd = D.getElementById('ex-top'); if (hd) hd.remove(); if (root.classList.contains('ex-solo')) root.classList.remove('ex-solo'); if (V.classList.contains('ex-solo')) V.classList.remove('ex-solo'); }
        chrome();
    }
    function chrome() {
        if (!V) return;
        const w = where();
        V.querySelectorAll('.exn-b').forEach((b) => { const on = b.dataset.tab === w.tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
        const t = V.querySelector('#ex-ttl'); if (t && t.textContent !== w.title) t.textContent = w.title;
        const bk = V.querySelector('#ex-bk'); if (bk) bk.setAttribute('aria-label', isHome() && tab === 'home' ? 'Close Exams' : 'Back');
    }

    /* ---------- actions ---------- */
    function toTop() { if (V) V.scrollTop = 0; }
    /* walk back one history entry at a time until the Exams home entry (a step can hold more than one screen) */
    function unwind(done, n) {
        let st = {}; try { st = history.state || {}; } catch (e) { }
        if (st.v === 'certificates' && st.ce > 0 && (n || 0) < 8) {
            let ok = false; const go = () => { if (ok) return; ok = true; setTimeout(() => unwind(done, (n || 0) + 1), 0); };
            addEventListener('popstate', go, { once: true }); setTimeout(go, 600);
            try { history.back(); } catch (e) { go(); }
        } else done();
    }
    function home(t) {
        tab = t || 'home';
        if (isHome()) { deco(); toTop(); return; }
        /* step back through the test's own history entries one at a time, so the phone's Back button stays in step */
        let st = {}; try { st = history.state || {}; } catch (e) { }
        if (st.v === 'certificates' && st.ce > 0) return unwind(() => { if (!isHome()) call(() => navigateTo('certificates')); deco(); toTop(); });
        call(() => navigateTo('certificates')); setTimeout(() => { deco(); toTop(); }, 0);
    }
    function go(k) {
        const a = k.split(':');
        if (a[0] === 'sk') { call(() => { certGo(a[1]); certSkill(a[2]); }); }
        else if (a[0] === 'ex') call(() => certGo(a[1]));
        else if (k === 'fm') call(() => W.LRFM && LRFM.open());
        else if (k === 'sfl') call(() => W.SFL && SFL.open());
        else if (k === 'notes') call(() => W.NT && NT.open());
        else if (k === 'shadow') call(() => shGo());
        toTop();
    }
    /* the journey card above the catalog is drawn a moment after the view opens: keep its last height so nothing below it jumps */
    let jrRO = null;
    function jrKeep() {
        const j = D.getElementById('lr-jr'); if (!j || !V || jrRO === j) return;
        try { const h0 = +localStorage.getItem('lr_ex_jrh') || 0; if (h0 > 60) V.style.setProperty('--jrh', h0 + 'px'); } catch (e) { }
        if (!window.ResizeObserver) return; jrRO = j;
        new ResizeObserver(() => { if (!j.firstChild) return; const h = Math.round(j.getBoundingClientRect().height); if (h > 60) { V.style.setProperty('--jrh', h + 'px'); try { localStorage.setItem('lr_ex_jrh', h); } catch (e) { } } }).observe(j);
    }
    /* leaving the app: a short fade first, so the Hub does not jump in under a half-drawn screen */
    let leaving = 0;
    function leave() {
        if (leaving) return; leaving = 1;
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduce) V.classList.add('ex-out');
        setTimeout(() => { if (!V.classList.contains('hidden')) call(() => navigateTo('dashboard')); if (V.classList.contains('ex-out')) V.classList.remove('ex-out'); leaving = 0; }, reduce ? 0 : 150);
    }
    function back() {
        if (isHome()) { if (tab !== 'home') return home('home'); return leave(); }
        /* one Back = one history step: the test's popstate handler then walks its screens down to that step
           (certBack alone counted screens, so Note-taking, which opens two levels in one step, jumped out of Exams) */
        let st = {}, d = 0; try { st = history.state || {}; d = certDepth(); } catch (e) { }
        if (st.v === 'certificates' && (st.ce || 0) > 0 && d <= st.ce) { try { history.back(); return; } catch (e) { } }
        call(() => certBack());
    }
    function onClick(e) {
        const b = e.target.closest('[data-go],[data-tab],[data-ex]'); if (!b || !V.contains(b)) return;
        if (b.dataset.go) { e.preventDefault(); return go(b.dataset.go); }
        if (b.dataset.tab) {
            e.preventDefault(); const t = b.dataset.tab;
            if (t === 'ielts' || t === 'cefr') { tab = 'home'; return unwind(() => go('ex:' + t)); }
            return home(t);
        }
        if (b.dataset.ex === 'back') return back();
        if (b.dataset.ex === 'close') return leave();
    }

    function build() {
        if (built) return; built = true;
        css();
        const nav = D.createElement('div'); nav.className = 'exn'; nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', 'Exams');
        nav.innerHTML = '<div class="exn-logo" aria-hidden="true">' + ic('ielts') + '</div>' +
            [['home', 'home', 'Home'], ['ielts', 'ielts', 'IELTS'], ['cefr', 'cefr', 'CEFR'], ['tools', 'tools', 'Practice'], ['prog', 'prog', 'Progress']]
                .map((x) => '<button type="button" class="exb exn-b" data-tab="' + x[0] + '">' + ic(x[1]) + '<span>' + x[2] + '</span></button>').join('');
        const top = D.createElement('div'); top.className = 'exbar';
        top.innerHTML = '<button type="button" class="exb exib" id="ex-bk" data-ex="back" aria-label="Back">' + ic('back') + '</button><div class="exbar-t"><b id="ex-ttl">Exams</b><small>IELTS · CEFR Multilevel</small></div><button type="button" class="exb exib" data-ex="close" aria-label="Close Exams">' + ic('x') + '</button>';
        V.insertBefore(top, V.firstChild); V.appendChild(nav);
        V.addEventListener('click', onClick);
        /* the tests jump to the top with window.scrollTo: inside the app the view itself scrolls */
        const st = W.scrollTo.bind(W);
        W.scrollTo = function (x, y) { try { if (H.classList.contains('ex-full') && V) { const t = typeof x === 'object' && x ? x.top : y; if (!t) V.scrollTop = 0; } } catch (e) { } return st.apply(W, arguments); };
        new MutationObserver(() => { clearTimeout(deco.t); deco(); }).observe(root, { childList: true });
    }
    function sync() {
        const on = !!V && !V.classList.contains('hidden');
        if (on === H.classList.contains('ex-full')) { if (on) { deco(); jrKeep(); } return; }
        H.classList.toggle('ex-full', on);
        if (on) { build(); tab = 'home'; deco(); toTop(); jrKeep(); }
    }
    function init() {
        V = D.getElementById('view-certificates'); root = D.getElementById('cert-root'); if (!V || !root) return false;
        new MutationObserver(sync).observe(V, { attributes: true, attributeFilter: ['class'] });
        sync(); return true;
    }

    function css() {
        if (D.getElementById('exa-css')) return;
        const s = D.createElement('style'); s.id = 'exa-css';
        s.textContent = `
html.ex-full,html.ex-full body{overflow:hidden!important;overscroll-behavior:none}
html.ex-full #dv-rail,html.ex-full #rd-bar,html.ex-full body>nav,html.ex-full body>header,html.ex-full header.sticky,html.ex-full #srs-chip,html.ex-full #lr-resume{display:none!important}
html.ex-full #view-certificates.view-panel{position:fixed;inset:0;z-index:30;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0!important;max-width:none!important;
 padding:calc(env(safe-area-inset-top) + 74px) 22px calc(env(safe-area-inset-bottom) + 96px) 22px;animation:none!important;
 background:radial-gradient(900px 520px at 0% -10%,rgba(255,112,92,.13),transparent 60%),radial-gradient(900px 560px at 100% 0%,rgba(96,118,255,.16),transparent 62%),radial-gradient(700px 500px at 50% 110%,rgba(34,197,170,.10),transparent 60%),#070912;
 color:#eef0fb;--exc:#ff7a5c;--exc2:#ffb347;--exb:#5b8cff;--exb2:#9b6bff;--ext:#22c5aa;--ext2:#38bdf8;--exs:cubic-bezier(.34,1.56,.64,1)}
html.ex-full #view-certificates::-webkit-scrollbar{display:none}
@keyframes exUp{from{opacity:0;transform:translate3d(0,12px,0)}to{opacity:1;transform:none}}
html.ex-full #view-certificates>:not(.exn):not(.exbar){animation:exUp .3s cubic-bezier(.2,.8,.2,1) .06s backwards}
html.ex-full #view-certificates.ex-out>*{opacity:0!important;transition:opacity .15s ease-in;animation:none}
html.ex-full #view-certificates #lr-jr:empty{min-height:var(--jrh,0px);box-sizing:border-box}
#view-certificates .exbar,#view-certificates .exn{display:none}
html.ex-full #view-certificates{transform:none!important;will-change:auto!important}
html.ex-full #view-certificates .exbar{display:flex;position:fixed;z-index:3;left:0;right:0;top:0;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 12px) 18px 10px;
 background:linear-gradient(#070912 0%,rgba(7,9,18,.97) 78%,rgba(7,9,18,0) 100%);padding-bottom:14px}
.exbar-t{flex:1;min-width:0}.exbar-t b{display:block;font-size:17px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.exbar-t small{display:block;color:#8e95b3;font-size:12px}
.exi{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.exb{font:inherit;color:inherit;cursor:pointer;border:0;background:none;-webkit-tap-highlight-color:transparent;transition:transform .42s var(--exs),background-color .2s,box-shadow .25s,border-color .2s}
.exb:active{transform:scale(.95);transition-duration:.12s}
.exb:focus-visible{outline:2px solid rgba(255,255,255,.7)!important;outline-offset:2px}
.exib{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.06);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
html.ex-full #view-certificates .exn{display:flex;position:fixed;z-index:3;left:12px;top:calc(env(safe-area-inset-top) + 74px);bottom:16px;width:82px;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;border-radius:26px;
 background:linear-gradient(180deg,rgba(24,28,48,.96),rgba(14,17,32,.96));box-shadow:0 18px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.07)}
.exn-logo{width:44px;height:44px;border-radius:15px;display:grid;place-items:center;margin-bottom:8px;color:#fff;background:linear-gradient(135deg,var(--exc),var(--exb2))}
.exn-b{width:66px;padding:9px 4px 8px;border-radius:18px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#9aa1bf;font-size:11px;font-weight:700}
.exn-b .exi{width:22px;height:22px}
.exn-b.on{color:#fff;background:rgba(255,255,255,.08)}
.exn-b[data-tab=ielts].on{color:#ffd2c4;background:rgba(255,122,92,.16)}.exn-b[data-tab=cefr].on{color:#d6ddff;background:rgba(91,140,255,.18)}
.exn-b[data-tab=tools].on{color:#c8fff2;background:rgba(34,197,170,.16)}.exn-b[data-tab=prog].on{color:#ffe7b8;background:rgba(255,179,71,.15)}
@media (min-width:900px){html.ex-full #view-certificates.view-panel{padding-left:122px;padding-right:30px}html.ex-full #view-certificates .exbar{padding-left:122px}}
@media (max-width:899px){html.ex-full #view-certificates .exn{left:10px;right:10px;top:auto;bottom:calc(env(safe-area-inset-bottom) + 10px);width:auto;flex-direction:row;justify-content:space-around;padding:6px;border-radius:24px}
 .exn-logo{display:none}.exn-b{flex:1;width:auto;max-width:86px}html.ex-full #view-certificates.view-panel{padding-left:14px;padding-right:14px}}
/* the catalog */
#cert-root .ex-old{display:none!important}
#cert-root.ex-solo>:not(#ex-page):not(#ex-top){display:none!important}
#view-certificates.ex-solo #lr-jr,html.ex-full #view-certificates>.lr-back{display:none!important}
#ex-page,#ex-top{grid-column:1/-1;display:flex;flex-direction:column;gap:22px;width:100%}#ex-top:empty{display:none}
.exs-k{display:block;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#9aa1bf}
.exh{position:relative;overflow:hidden;border-radius:28px;padding:26px 26px 22px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:20px;align-items:end;
 background:radial-gradient(520px 260px at 0% 0%,rgba(255,122,92,.30),transparent 70%),radial-gradient(520px 300px at 100% 100%,rgba(155,107,255,.30),transparent 70%),linear-gradient(135deg,#171b33,#10132a);
 box-shadow:0 24px 60px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)}
.exh h1{margin:6px 0 6px;font-size:clamp(26px,3.4vw,38px);line-height:1.08;font-weight:800;letter-spacing:-.02em;text-wrap:balance}.exh p{margin:0;color:#b9bfda;font-size:14px;line-height:1.5;text-wrap:pretty;max-width:520px}
.exh-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.exh-st div{border-radius:16px;padding:10px 8px;text-align:center;background:rgba(255,255,255,.06);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.exh-st b{display:block;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.exh-st span{font-size:11px;color:#9aa1bf;font-weight:600}
.exs{border-radius:26px;padding:18px;background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.06);--a:var(--exb);--a2:var(--exb2)}
.exs.ex-ielts{--a:var(--exc);--a2:var(--exc2)}.exs.ex-cefr{--a:var(--exb);--a2:var(--exb2)}.exs.ex-tools{--a:var(--ext);--a2:var(--ext2)}
.exs-h{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:2px 4px 14px}.exs-h h2{margin:4px 0 0;font-size:22px;font-weight:800;letter-spacing:-.01em}
.exs-all{display:flex;align-items:center;gap:4px;padding:9px 12px 9px 14px;border-radius:999px;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--a),var(--a2));box-shadow:0 8px 22px -8px var(--a)}
.exs-all .exi{width:16px;height:16px}
.exg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.exg-big{grid-template-columns:repeat(2,minmax(0,1fr))}
.ext{position:relative;display:flex;align-items:center;gap:14px;text-align:left;padding:16px;border-radius:20px;min-height:92px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 10px 28px -18px rgba(0,0,0,.6)}
.ext:hover{background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.04));box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 14px 34px -16px var(--a)}
.ext-wide{grid-column:1/-1}
.ext-ic{width:50px;height:50px;border-radius:16px;display:grid;place-items:center;flex:none;color:#fff;background:linear-gradient(135deg,var(--a),var(--a2));box-shadow:0 10px 24px -10px var(--a),inset 0 1px 0 rgba(255,255,255,.35)}
.ext-ic .exi{width:24px;height:24px}
.ext-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ext-tx b{font-size:16px;font-weight:800}.ext-tx small{color:#aab0cc;font-size:12.5px;line-height:1.35;text-wrap:pretty}
.ext-tx em{font-style:normal;font-size:11.5px;font-weight:700;color:#d8dcf2;margin-top:4px;opacity:.85;font-variant-numeric:tabular-nums}
.ext-go{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:#c9cee6;background:rgba(255,255,255,.06);flex:none}.ext-go .exi{width:16px;height:16px}
.exrow{display:flex;flex-direction:column;gap:8px}
.exr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 70px;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;text-align:left;background:rgba(255,255,255,.04)}
.exr.ex-ielts{--a:var(--exc);--a2:var(--exc2)}.exr.ex-cefr{--a:var(--exb);--a2:var(--exb2)}.exr.ex-shadow{--a:var(--ext);--a2:var(--ext2)}
.exr-n b{display:block;font-size:14px}.exr-n small{color:#9aa1bf;font-size:12px}.exr-bar{height:8px;border-radius:4px;background:rgba(255,255,255,.07);overflow:hidden}.exr-bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--a),var(--a2))}
.exr-v{text-align:right;font-variant-numeric:tabular-nums}.exr-v b{display:block}.exr-v small{color:#9aa1bf;font-size:11.5px}
.exempty{text-align:center;padding:34px 20px}.exempty h2{margin:0 0 6px}.exempty p{color:#9aa1bf;margin:0 0 16px}
.expri{padding:12px 20px;border-radius:999px;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--exc),var(--exb2));box-shadow:0 12px 28px -12px var(--exb2)}
@media (max-width:899px){.exh{grid-template-columns:1fr;padding:22px 18px 18px;border-radius:24px}.exg,.exg-big{grid-template-columns:1fr}.exs{padding:14px;border-radius:22px}.exs-h h2{font-size:20px}}
@media (max-width:420px){.exh-st b{font-size:19px}.ext{padding:14px;gap:12px}.ext-ic{width:46px;height:46px}}
/* the tests inside the app: same colours, springy buttons, rounded focus (no square frames) */
html.ex-full #cert-root{max-width:1180px;margin:0 auto}
html.ex-full #cert-root .ce-back{display:none!important}
html.ex-full #cert-root .ce-head{border-radius:24px!important;box-shadow:0 18px 44px -24px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.14)!important;border:0!important}
html.ex-full #cert-root :is(button,[role=button],.pf-opt){transition:transform .4s var(--exs),background-color .2s,box-shadow .25s,border-color .2s}
html.ex-full #cert-root :is(button,[role=button],.pf-opt):not(:disabled):active{transform:scale(.96);transition-duration:.12s}
html.ex-full:root body #view-certificates :is(input,textarea,select,[contenteditable]):is(:focus,:focus-visible),html:root body :is(#sfl,#fm,#spk) :is(input,textarea,select,[contenteditable]):is(:focus,:focus-visible){outline:none!important}
html:root body :is(#sfl,#fm,#spk) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea):focus{box-shadow:0 0 0 2px rgba(155,107,255,.5)!important}
html:root body :is(#sfl,#fm,#spk) :is(button,a,[role=button]):focus:not(:focus-visible){outline:none!important}
html.ex-full:root body #view-certificates :is(input:not([type=checkbox]):not([type=radio]),textarea,select):focus{box-shadow:0 0 0 2px rgba(155,107,255,.55)!important;border-color:transparent!important}
html.ex-full #view-certificates :is(button,a,[role=button]):focus:not(:focus-visible){outline:none!important}
@media (prefers-reduced-motion:reduce){html.ex-full #view-certificates.view-panel{animation:none!important}.exb,html.ex-full #cert-root button{transition:none!important}}
html.ex-full body.light #view-certificates{color-scheme:dark}`;
        D.head.appendChild(s);
    }

    W.EXA = { home: home, go: go, back: back, refresh: deco };
    if (!init()) { let n = 0; const t = setInterval(() => { if (init() || ++n > 80) clearInterval(t); }, 250); }
})();
