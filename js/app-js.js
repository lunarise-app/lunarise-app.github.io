/* ===== LunaRise app extras =====
   - an "offline" pill when the internet drops (saved lessons, words and the dictionary keep working)
   - words shared to LunaRise from another app (Android "Share" menu) open in Quick lookup
   - the app icon's badge is cleared when LunaRise is opened
   - Settings > App: share LunaRise, rate it on Google Play (Play Store app only), check for an update
   - a gentle "rate us" card in the Play Store app, after a few days of use, at most every two weeks
   - every feature counts: 3 minutes of real study anywhere (tapping, typing, a film or song playing)
     is one step of the daily goal and keeps the streak alive, not only dictionary lookups
   - "Continue" chip: the next time the app opens, one tap goes back to the section you were learning in
   - a small error log (Settings > App > Diagnostics) and one quiet retry for page reads that fail on a weak network */
(function () {
    'use strict';
    const D = document, H = D.documentElement, $ = (id) => D.getElementById(id);
    const PKG = 'uz.lunarise.app', PLAY = 'https://play.google.com/store/apps/details?id=' + PKG, SITE = 'https://lunarise-app.github.io/';
    const toast = (t) => { try { window.showToast(t); } catch (e) { } };
    const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const android = /Android/i.test(navigator.userAgent);
    const playApp = () => /[?&]source=twa\b/.test(location.search) || /^android-app:\/\/uz\.lunarise\.app/.test(D.referrer) || sessionStorage.getItem('lr_twa') === '1';
    try { if (playApp()) sessionStorage.setItem('lr_twa', '1'); } catch (e) { }
    /* run f once the opening has finished (or at once when there is none) */
    const afterOpen = (f) => { if (!H.classList.contains('lr-open-on')) return setTimeout(f, 60); addEventListener('lr:open-done', () => setTimeout(f, 120), { once: true }); };

    /* ---------- styles ---------- */
    const css = D.createElement('style'); css.id = 'app-x-css';
    css.textContent =
        '#lr-net{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147481000;transform:translate(-50%,-140%);display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;' +
        'font:700 13px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;color:#fde68a;background:rgba(30,22,8,.92);border:1px solid rgba(251,191,36,.35);box-shadow:0 10px 30px rgba(0,0,0,.45);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:transform .45s cubic-bezier(.2,1.2,.3,1);pointer-events:none;white-space:nowrap}' +
        '#lr-net.on{transform:translate(-50%,0)}#lr-net.ok{color:#a7f3d0;background:rgba(6,30,22,.92);border-color:rgba(52,211,153,.4)}#lr-net i{font-size:12px}' +
        '#lr-rate{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);z-index:2147480000;width:min(420px,calc(100vw - 24px));transform:translate(-50%,130%);transition:transform .55s cubic-bezier(.16,1,.3,1);' +
        'padding:18px 18px 16px;border-radius:22px;background:linear-gradient(160deg,rgba(30,27,75,.97),rgba(12,14,32,.97));border:1px solid rgba(167,139,250,.35);box-shadow:0 24px 60px rgba(0,0,0,.55);color:#e2e8f0;font-family:"Plus Jakarta Sans",system-ui,sans-serif}' +
        '#lr-rate.in{transform:translate(-50%,0)}#lr-rate b{display:block;font-size:17px;color:#fff}#lr-rate small{display:block;margin-top:4px;color:#a5b4fc;font-size:13px;line-height:1.45}' +
        '#lr-rate .st{font-size:26px;letter-spacing:4px;margin:10px 0 12px;color:#fbbf24;text-shadow:0 0 14px rgba(251,191,36,.45)}#lr-rate .ac{display:flex;gap:10px}' +
        '#lr-rate button{flex:1;padding:12px 14px;border-radius:14px;border:0;font:700 14px "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer}#lr-rate .go{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1c1306}#lr-rate .no{background:rgba(255,255,255,.08);color:#cbd5e1}';
    D.head.appendChild(css);

    /* ---------- offline pill ---------- */
    let netT = 0;
    function net(on) {
        let p = $('lr-net');
        if (!p) { p = D.createElement('div'); p.id = 'lr-net'; p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite'); D.body.appendChild(p); }
        clearTimeout(netT);
        p.className = on ? 'ok' : '';
        p.innerHTML = on ? '<i class="fa-solid fa-wifi"></i> Back online' : '<i class="fa-solid fa-cloud-arrow-down"></i> Offline · saved lessons still work';
        requestAnimationFrame(() => p.classList.add('on'));
        if (on) netT = setTimeout(() => p.classList.remove('on'), 2600);
    }
    addEventListener('offline', () => net(false));
    addEventListener('online', () => net(true));
    if (navigator.onLine === false) afterOpen(() => net(false));

    /* ---------- app icon badge (missed calls, news) ---------- */
    const clearBadge = () => { try { if (navigator.clearAppBadge && D.visibilityState === 'visible') navigator.clearAppBadge().catch(() => { }); } catch (e) { } };
    D.addEventListener('visibilitychange', clearBadge); clearBadge();

    /* ---------- a word shared from another app ---------- */
    (function shared() {
        let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
        if (!q.has('share') && !q.has('text') && !q.has('title')) return;   // the browser's share target sends ?title=&text=&url=
        const clean = (v) => String(v || '').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim();
        const raw = clean(q.get('text')) || clean(q.get('title'));
        ['share', 'text', 'title', 'url'].forEach((k) => q.delete(k));
        try { const rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); } catch (e) { }
        const m = raw.match(/[A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*){0,3}/);
        const word = m ? m[0].replace(/’/g, "'").trim().slice(0, 40) : '';
        afterOpen(function look(n) {
            n = n || 0;
            const inp = $('hb-q');
            if (!inp || typeof window.hubLookup !== 'function') { if (n < 40) setTimeout(() => look(n + 1), 250); return; }
            if (!word) { toast('Share an English word or phrase to look it up'); return; }
            try { window.navigateTo('dashboard'); } catch (e) { }
            const det = inp.closest('details'); if (det) det.open = true;   // Quick lookup sits in the folded "Study tools"
            inp.value = word;
            try { window.hubLookup(); } catch (e) { }
            setTimeout(() => { try { const dt = inp.closest('details'); if (dt) dt.open = true; ($('hb-res') || inp).scrollIntoView({ block: 'center' }); } catch (e) { } }, 700);
        });
    })();

    /* ---------- Settings > App ---------- */
    async function shareApp() {
        const data = { title: 'LunaRise — Learn English', text: 'I learn English for IELTS and CEFR with LunaRise. Try it:', url: playApp() || android ? PLAY : SITE };
        try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(data.text + ' ' + data.url); toast('🔗 Link copied'); } catch (e) { toast(data.url); }
    }
    function openPlay() {
        rs({ done: Date.now() });
        if (playApp()) {
            /* the Play Store app opens on LunaRise's page; if it does not, the web page does */
            const t = setTimeout(() => { if (D.visibilityState === 'visible') location.href = PLAY; }, 900);
            D.addEventListener('visibilitychange', () => clearTimeout(t), { once: true });
            location.href = 'market://details?id=' + PKG;
        } else window.open(PLAY, '_blank', 'noopener');
    }
    /* reloads only when a newer LunaRise is really waiting (a new service worker), after it has taken over */
    async function update() {
        if (navigator.onLine === false) { toast('No internet right now'); return; }
        toast('Checking for an update…');
        try {
            const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
            if (!r) { toast('You already have the newest LunaRise'); return; }
            await r.update();
            const w = r.installing || r.waiting;
            if (!w) { toast('You already have the newest LunaRise'); return; }
            toast('✨ Updating LunaRise…');
            const go = () => setTimeout(() => location.reload(), 300);
            navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
            setTimeout(go, 8000);
        } catch (e) { toast('Could not check right now'); }
    }
    function settingsCard() {
        const p = D.querySelector('[data-panel="settings"]');
        if (!p || $('app-card')) return;
        const c = D.createElement('div'); c.className = 'pf-card'; c.id = 'app-card';
        c.innerHTML = '<div class="pf-sec">App</div>' +
            '<div class="pf-row"><div><b>Share LunaRise</b><small>Send the app to a friend</small></div><button type="button" class="pf-btn" data-ax="share"><i class="fa-solid fa-share-nodes"></i> Share</button></div>' +
            (playApp() || android ? '<div class="pf-row"><div><b>Rate LunaRise</b><small>Five stars on Google Play help other learners find us</small></div><button type="button" class="pf-btn" data-ax="rate"><i class="fa-solid fa-star" style="color:#fbbf24"></i> Rate</button></div>' : '') +
            '<div class="pf-row"><div><b>Update</b><small>Get the newest version now</small></div><button type="button" class="pf-btn" data-ax="update"><i class="fa-solid fa-rotate"></i> Check</button></div>' +
            '<div class="pf-row"><div><b>Diagnostics</b><small>Something not working? Copy a short report for support</small></div><button type="button" class="pf-btn" data-ax="diag"><i class="fa-solid fa-stethoscope"></i> Copy</button></div>';
        c.addEventListener('click', (e) => {
            const b = e.target.closest('[data-ax]'); if (!b) return;
            const a = b.getAttribute('data-ax');
            if (a === 'share') shareApp(); else if (a === 'rate') openPlay(); else if (a === 'update') update(); else if (a === 'diag') diag();
        });
        p.appendChild(c);
    }

    /* ---------- study time: every feature feeds the daily goal and the streak ---------- */
    const NAMES = { dashboard: 'Hub', listening: 'Listening', dictionary: 'Dictionary', grammar: 'Grammar', mentors: 'Top Mentors', games: 'Game Zone', chess: 'Chess', 'ai-chat': 'AI Tutor', club: 'Speaking Club', certificates: 'Exams', reading: 'Reading Lab', movies: 'Movies' };
    const LK = 'lr_last', STEP = 180;
    let lastIn = 0, sec = 0, where = {};
    const user = () => { try { return (typeof state !== 'undefined' && state.user && state.user.name) ? state.user : null; } catch (e) { return null; } };
    const viewNow = () => { const v = D.querySelector('.view-panel:not(.hidden)'); return v ? v.id.slice(5) : ''; };
    const playing = () => {
        try { if (window.speechSynthesis && speechSynthesis.speaking) return true; } catch (e) { }
        const m = D.querySelectorAll('video,audio');
        for (let i = 0; i < m.length; i++) if (!m[i].paused && !m[i].ended && !m[i].muted) return true;
        return false;
    };
    const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    function studyStep() {
        const u = user(); if (!u) return;
        const top = Object.keys(where).sort((a, b) => where[b] - where[a])[0] || '';
        where = {};
        const k = dayKey(); u.studyMin = u.studyMin || {}; u.studyMin[k] = (u.studyMin[k] || 0) + STEP / 60;
        Object.keys(u.studyMin).sort().slice(0, -60).forEach((x) => delete u.studyMin[x]);
        const nm = NAMES[top], f = u.feed = u.feed || [], txt = 'Studied ' + u.studyMin[k] + ' min today';
        if (f[0] && f[0].k === 'study' && dayKey(new Date(f[0].t)) === k) { f[0].x = txt; f[0].t = Date.now(); }
        else f.unshift({ t: Date.now(), k: 'study', x: txt });
        if (f.length > 40) f.length = 40;
        if (nm) lsSet(LK, { v: top, t: Date.now() });
        /* logLookup with no word is the app's own "one step of study" (daily goal, streak, cloud save) */
        try { if (typeof logLookup === 'function') logLookup(null); else if (typeof pfSave === 'function') pfSave(); } catch (e) { }
    }
    function studyClock() {
        ['pointerdown', 'keydown', 'wheel'].forEach((e) => addEventListener(e, () => { lastIn = Date.now(); }, { passive: true, capture: true }));
        setInterval(() => {
            if (D.hidden || H.classList.contains('lr-open-on') || !user()) return;
            if (Date.now() - lastIn > 75000 && !playing()) return;
            sec += 5; const v = viewNow(); if (v && v !== 'profile') where[v] = (where[v] || 0) + 5;
            if (sec >= STEP) { sec = 0; studyStep(); }
        }, 5000);
        /* the last learning section, for the Continue chip */
        D.addEventListener('click', () => setTimeout(() => { const v = viewNow(); if (NAMES[v] && v !== 'dashboard' && user()) lsSet(LK, { v: v, t: Date.now() }); }, 400), true);
    }

    /* ---------- "Continue" chip: back to where you were learning ---------- */
    function resumeChip() {
        const l = lsGet(LK, null), u = user();
        if (!u || !l || !NAMES[l.v] || l.v === 'dashboard' || Date.now() - l.t > 3 * 864e5 || viewNow() !== 'dashboard') return;
        if (typeof navigateTo !== 'function' || $('lr-resume')) return;
        const st = D.createElement('style');
        st.textContent = '#lr-resume{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;z-index:60;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:999px;background:rgba(15,18,40,.92);border:1px solid rgba(124,140,255,.45);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 24px rgba(124,140,255,.25);color:#e2e8f0;font-weight:600;font-size:13px;line-height:1.2;white-space:nowrap;transition:transform .35s cubic-bezier(.2,.9,.3,1.2),opacity .3s;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);max-width:calc(100vw - 24px)}#lr-resume.on{transform:translate(-50%,0);opacity:1}#lr-resume button{border:0;border-radius:999px;font:inherit;cursor:pointer}#lr-resume .go{background:linear-gradient(135deg,#7c8cff,#a855f7);color:#fff;padding:8px 14px}#lr-resume .x{background:transparent;color:#94a3b8;padding:6px 8px}@media (prefers-reduced-motion:reduce){#lr-resume{transition:none}}';
        D.head.appendChild(st);
        const c = D.createElement('div'); c.id = 'lr-resume'; c.setAttribute('role', 'status');
        c.innerHTML = '<span>Continue where you left off</span><button type="button" class="go">' + NAMES[l.v] + ' <i class="fa-solid fa-arrow-right"></i></button><button type="button" class="x" aria-label="Close">✕</button>';
        const close = () => { c.classList.remove('on'); setTimeout(() => c.remove(), 400); };
        c.querySelector('.go').onclick = () => { close(); try { navigateTo(l.v); } catch (e) { } };
        c.querySelector('.x').onclick = () => { close(); lsSet(LK, null); };
        D.body.appendChild(c);
        requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
        setTimeout(close, 9000);
    }

    /* ---------- error log and diagnostics ---------- */
    const EK = 'lr_errlog';
    function logErr(m, src) {
        m = String(m || '').slice(0, 160);
        if (!m || /ResizeObserver loop|^Script error\.?$|chrome-extension|moz-extension/.test(m + ' ' + (src || ''))) return;
        const a = lsGet(EK, []) || [], last = a[a.length - 1];
        if (last && last.m === m) { last.n = (last.n || 1) + 1; last.t = Date.now(); }
        else a.push({ t: Date.now(), m: m, s: String(src || '').split('/').pop().slice(0, 60) });
        while (a.length > 25) a.shift();
        lsSet(EK, a);
    }
    addEventListener('error', (e) => { if (e && e.message) logErr(e.message, (e.filename || '') + ':' + (e.lineno || 0)); });
    addEventListener('unhandledrejection', (e) => { const r = e && e.reason; logErr('Promise: ' + (r && (r.message || r.name) || r), r && r.stack ? (String(r.stack).split('\n')[1] || '').trim() : ''); });
    async function diag() {
        let v = '';
        try { const k = await caches.keys(); v = k.filter((x) => /^lr-code/.test(x)).join(','); } catch (e) { }
        const a = lsGet(EK, []) || [];
        const txt = ['LunaRise diagnostics', 'Time: ' + new Date().toISOString(), 'Cache: ' + (v || 'none'), 'Play app: ' + (playApp() ? 'yes' : 'no'), 'Online: ' + navigator.onLine, 'Screen: ' + innerWidth + 'x' + innerHeight, 'Browser: ' + navigator.userAgent, '', 'Errors (' + a.length + '):']
            .concat(a.map((x) => new Date(x.t).toISOString().slice(5, 16) + ' ' + x.m + (x.n > 1 ? ' ×' + x.n : '') + (x.s ? ' @ ' + x.s : ''))).join('\n');
        try { await navigator.clipboard.writeText(txt); toast(a.length ? 'Diagnostics copied. Paste them in a message to support.' : 'No errors recorded. Everything looks fine ✓'); }
        catch (e) { toast(a.length ? a.length + ' errors recorded' : 'No errors recorded ✓'); }
    }

    /* ---------- one quiet retry for page reads on a weak network ---------- */
    (function retryFetch() {
        const f = window.fetch; if (typeof f !== 'function' || f.__lr) return;
        const w = function (input, init) {
            const m = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
            const simple = typeof input === 'string' || input instanceof URL;
            const p = f.apply(window, arguments);
            if (m !== 'GET' || !simple) return p;
            return p.catch((err) => {
                if ((init && init.signal && init.signal.aborted) || (err && err.name === 'AbortError') || navigator.onLine === false) throw err;
                return new Promise((r) => setTimeout(r, 900)).then(() => f.call(window, input, init));
            });
        };
        w.__lr = 1; window.fetch = w;
    })();

    /* ---------- "rate us" card (Play Store app only) ---------- */
    const RK = 'lr_rate', rg = () => lsGet(RK, {}) || {}, rs = (o) => lsSet(RK, Object.assign(rg(), o));
    function countOpen() {
        const s = rg(), today = new Date().toDateString();
        if (!s.first) s.first = Date.now();
        if (s.day !== today) { s.day = today; s.days = (s.days || 0) + 1; }
        s.n = (s.n || 0) + 1; lsSet(RK, s);
    }
    function busy() {
        return H.classList.contains('lr-open-on') || D.hidden || !!D.querySelector('.rm-ask,#modal-onboarding:not(.hidden),.o3-open,[role="dialog"].in,[aria-modal="true"]:not([hidden])') ||
            !(D.getElementById('view-dashboard') && !D.getElementById('view-dashboard').classList.contains('hidden'));
    }
    function maybeRate() {
        if (!playApp()) return;
        const s = rg();
        if (s.done || (s.days || 0) < 3 || (s.n || 0) < 5 || (s.later && Date.now() - s.later < 14 * 864e5) || (s.asks || 0) >= 3) return;
        let tries = 0;
        (function wait() {
            if (busy()) { if (++tries < 20) setTimeout(wait, 15000); return; }
            rs({ later: Date.now(), asks: (rg().asks || 0) + 1 });
            const el = D.createElement('div'); el.id = 'lr-rate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'lr-rate-t');
            el.innerHTML = '<b id="lr-rate-t">Enjoying LunaRise?</b><small>A quick rating on Google Play helps more learners in Uzbekistan find the app. It takes 10 seconds.</small>' +
                '<div class="st" aria-hidden="true">★★★★★</div><div class="ac"><button type="button" class="go">Rate on Google Play</button><button type="button" class="no">Later</button></div>';
            D.body.appendChild(el);
            requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
            const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 600); };
            el.querySelector('.go').addEventListener('click', () => { close(); openPlay(); });
            el.querySelector('.no').addEventListener('click', close);
        })();
    }

    function boot() {
        settingsCard();
        countOpen();
        setTimeout(maybeRate, 40000);
        studyClock();
        setTimeout(resumeChip, 2500);
    }
    if (D.readyState === 'complete') afterOpen(boot); else addEventListener('load', () => afterOpen(boot), { once: true });
})();
