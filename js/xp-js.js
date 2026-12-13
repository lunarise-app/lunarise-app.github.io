
/* ===== LunaRise XP rewards =====
   Learners earn XP for real study; 5,000 XP in one month can be swapped once for one month of Silver PRO.
   Every number is counted by the LunaRise server; this file only reports what was done and shows the result.
   One device = one XP account: the device keeps an id in four places, and a fingerprint of the device is sent too. */
(function () {
    'use strict';
    if (window.LRXP) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
    const fmt = (n) => Number(n || 0).toLocaleString('en-US');
    const DB = String((window.LR_FB || {}).databaseURL || '').replace(/\/$/, '');
    const GOAL = 5000;
    const EVS = {
        day: ['fa-calendar-check', 'Open LunaRise', 'once a day'],
        words: ['fa-wand-magic-sparkles', 'Daily words with Luna', 'once a day'],
        coach: ['fa-list-check', 'A Luna Coach task', 'up to 6 a day'],
        coachall: ['fa-trophy', 'All of today’s tasks done', 'once a day'],
        grammar: ['fa-spell-check', 'A grammar test', 'up to 4 a day'],
        exam: ['fa-graduation-cap', 'Exam practice: reading, listening, writing, speaking', 'up to 4 a day'],
        cards: ['fa-clone', 'A flashcard round', 'up to 3 a day'],
        game: ['fa-gamepad', 'A game or chess', 'up to 3 a day'],
        ai: ['fa-robot', 'Practice with the AI Tutor', 'up to 4 a day']
    };

    /* ---------- the device: one id kept in four places, plus a fingerprint ---------- */
    const DID_RE = /^[a-z0-9]{16,48}$/;
    function newId() { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => (b % 36).toString(36)).join('') + Date.now().toString(36); }
    function cookieGet() { const m = D.cookie.match(/(?:^|;\s*)lr_did=([a-z0-9]+)/); return m ? m[1] : ''; }
    function idb(op, v) {
        return new Promise((res) => {
            try {
                const r = indexedDB.open('lr-keep', 1);
                r.onupgradeneeded = () => r.result.createObjectStore('k');
                r.onsuccess = () => { try { const tx = r.result.transaction('k', op === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('k'); const q = op === 'get' ? st.get('did') : st.put(v, 'did'); q.onsuccess = () => res(q.result || ''); q.onerror = () => res(''); } catch (e) { res(''); } };
                r.onerror = () => res('');
            } catch (e) { res(''); }
            setTimeout(() => res(''), 1500);
        });
    }
    async function cacheGet() { try { const c = await caches.open('lr-prefs'); const r = await c.match('/lr-did'); return r ? (await r.text()) : ''; } catch (e) { return ''; } }
    let didP = null;
    function did() {
        if (didP) return didP;
        didP = (async () => {
            const found = [LS.get('lr_did', ''), cookieGet(), await idb('get'), await cacheGet()].find(x => DID_RE.test(String(x || '')));
            const d = found || newId();
            LS.set('lr_did', d);
            try { D.cookie = 'lr_did=' + d + ';max-age=63072000;path=/;SameSite=Lax;Secure'; } catch (e) { }
            idb('put', d);
            try { const c = await caches.open('lr-prefs'); await c.put('/lr-did', new Response(d)); } catch (e) { }
            return d;
        })();
        return didP;
    }
    let fpP = null;
    function fp() {
        if (fpP) return fpP;
        fpP = (async () => {
            const p = [];
            try { const w = screen.width, h = screen.height; p.push(Math.max(w, h) + 'x' + Math.min(w, h), screen.colorDepth, window.devicePixelRatio); } catch (e) { }
            try { p.push(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { }
            p.push((navigator.languages || [navigator.language]).join(','), navigator.hardwareConcurrency || 0, navigator.deviceMemory || 0, navigator.platform || '', navigator.maxTouchPoints || 0);
            try {
                const c = D.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl');
                if (g) { const x = g.getExtension('WEBGL_debug_renderer_info'); p.push(x ? g.getParameter(x.UNMASKED_VENDOR_WEBGL) + '|' + g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), g.getParameter(g.MAX_TEXTURE_SIZE)); }
            } catch (e) { }
            try {
                const c = D.createElement('canvas'); c.width = 220; c.height = 40; const x = c.getContext('2d');
                x.textBaseline = 'top'; x.font = '16px Arial'; x.fillStyle = '#f60'; x.fillRect(100, 1, 62, 20); x.fillStyle = '#069'; x.fillText('LunaRise ✨ 5000xp', 2, 15); x.fillStyle = 'rgba(102,204,0,.7)'; x.fillText('LunaRise ✨ 5000xp', 4, 17);
                p.push(c.toDataURL().slice(-120));
            } catch (e) { }
            try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p.join('~'))); return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); } catch (e) { return ''; }
        })();
        return fpP;
    }

    /* ---------- the server ---------- */
    let srv = null;
    async function server() {
        if (srv) return srv;
        const u = await fetch(DB + '/club/cfg/push/server.json').then(r => r.ok ? r.json() : null).catch(() => null);
        if (typeof u === 'string' && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,120}\/exec$/.test(u)) srv = u;
        return srv;
    }
    /* only a Google account counts as registered (a guest account never collects XP) */
    function fbUser() { try { const u = window.firebase && firebase.auth && firebase.auth().currentUser; return u && !u.isAnonymous && (u.providerData || []).some(p => p && p.providerId === 'google.com') ? u : null; } catch (e) { return null; } }
    async function call(op, extra) {
        const u = fbUser(); if (!u) throw new Error('signin');
        const url = await server(); if (!url) throw new Error('nosrv');
        const body = Object.assign({ op, idToken: await u.getIdToken(), did: await did(), fp: await fp() }, extra || {});
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 25000);
        try {
            const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal });
            const j = await r.json(); if (!j || !j.ok) throw new Error((j && j.error) || 'server'); return j;
        } finally { clearTimeout(to); }
    }

    /* ---------- state (a copy of what the server said, for a fast first paint) ---------- */
    let S = LS.get('lr_xp', null);
    const mine = () => { const u = fbUser(); return S && u && S.uid === u.uid ? S : null; };
    function keep(j) { const u = fbUser(); if (!u || !j) return; S = Object.assign({}, j, { uid: u.uid, at: Date.now() }); delete S.add; LS.set('lr_xp', S); paint(); }

    /* ---------- earning: study is reported, the server decides ---------- */
    let Q = LS.get('lr_xpq', []); if (!Array.isArray(Q)) Q = [];
    let flushing = false;
    function earn(ev) {
        if (!EVS[ev]) return;
        const s = mine(); if (s && s.st && s.st !== 'on') return;
        if (!fbUser()) return;
        Q.push({ ev, t: Date.now() }); Q = Q.filter(x => Date.now() - x.t < 6 * 3600e3).slice(-20); LS.set('lr_xpq', Q);
        flush();
    }
    async function flush() {
        if (flushing || !Q.length || !navigator.onLine) return; flushing = true;
        try {
            while (Q.length) {
                const it = Q[0]; let j = null;
                try { j = await call('xp_earn', { ev: it.ev }); }
                catch (e) { const m = String(e.message || e); if (m === 'busy') { await new Promise(r => setTimeout(r, 2500)); continue; } if (/bad event/.test(m)) { Q.shift(); continue; } break; }
                Q.shift(); LS.set('lr_xpq', Q);
                if (j) { keep(j); if (j.add > 0 && j.st === 'on') pop(j.add, j.x); }
                await new Promise(r => setTimeout(r, 400));
            }
        } finally { flushing = false; }
    }
    window.addEventListener('online', () => setTimeout(flush, 1500));
    function pop(add, x) {
        let el = $('xp-pop');
        if (!el) { el = D.createElement('div'); el.id = 'xp-pop'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); D.body.appendChild(el); }
        el.innerHTML = '<b>+' + add + ' XP</b><span>' + fmt(Math.min(x, GOAL)) + ' / ' + fmt(GOAL) + '</span><i style="--w:' + Math.min(100, x / GOAL * 100).toFixed(1) + '%"></i>';
        el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
        clearTimeout(pop.t); pop.t = setTimeout(() => el.classList.remove('in'), 3200);
        try {
            const ac = window.__lrxpAc || (window.__lrxpAc = new (window.AudioContext || window.webkitAudioContext)());
            if (ac.state !== 'running') return;
            const t = ac.currentTime;[784, 1175].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(.08, t + i * .09 + .015); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .35); o.connect(g).connect(ac.destination); o.start(t + i * .09); o.stop(t + i * .09 + .4); });
        } catch (e) { }
    }

    /* ---------- what the app does → which XP ---------- */
    const hooked = {};
    function hook(name, wrap) { const f = window[name]; if (hooked[name] || typeof f !== 'function') return false; hooked[name] = 1; const w = wrap(f); Object.keys(f).forEach(k => { try { w[k] = f[k]; } catch (e) { } }); window[name] = w; return true; }
    function fromFeed(k, x) {
        if (k === 'exam') { if (/new AI passage|· book ·/.test(x) || !/\d+%/.test(x)) return; earn('exam'); }
        else if (k === 'cards') earn('cards');
        else if (k === 'game') earn('game');
        else if (k === 'chess') { if (/^(Won|Lost|Drew|Puzzle Rush)/.test(x)) earn('game'); }
        else if (k === 'ai') earn('ai');
        else if (k === 'mission') { if (/^Luna Coach ·/.test(x)) earn('coach'); else if (/Completed all daily missions/.test(x)) earn('coachall'); }
    }
    function hookAll() {
        hook('pfFeed', f => function (k, x) { const r = f.apply(this, arguments); try { fromFeed(String(k || ''), String(x || '')); } catch (e) { } return r; });
        hook('nextGrammarQuestion', f => function () {
            let fin = null;
            try { const m = currentGrammarModule, qz = currentGrammarSet || m.quiz; if (currentGrammarQuizIndex >= qz.length - 1 && qz.length >= 5) fin = Math.round(currentGrammarScore / qz.length * 100); } catch (e) { }
            const r = f.apply(this, arguments); if (fin != null && fin >= 40) earn('grammar'); return r;
        });
        // Daily words with Luna, and the coach's "all done" (its last task finished)
        const lc = window.LC;
        if (lc && typeof lc._done === 'function' && !lc._done.__xp) { const f = lc._done; lc._done = function (kind) { const r = f.apply(this, arguments); try { if (kind === 'words' && r) earn('words'); } catch (e) { } return r; }; lc._done.__xp = 1; }
    }
    let lastLeft = null;
    function watchCoach() {
        try { const c = (state.user || {}).coach; if (!c || !Array.isArray(c.tasks) || !c.tasks.length) return; const left = c.tasks.filter(t => !t.done).length; if (lastLeft != null && lastLeft > 0 && left === 0) earn('coachall'); lastLeft = left; } catch (e) { }
    }

    /* ---------- the cards ---------- */
    function daysLeft(end) { return Math.max(0, Math.ceil(((end || 0) - Date.now()) / 864e5)); }
    function ring(p) { const r = 52, c = 2 * Math.PI * r; return '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" class="xp-tr"/><circle cx="60" cy="60" r="' + r + '" class="xp-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '"/></svg>'; }
    function isPro() { try { return !!(state.user.isPro && (!state.user.proUntil || state.user.proUntil > Date.now())); } catch (e) { return false; } }
    function cardHTML(where) {
        const u = fbUser(), s = mine();
        const head = '<div class="xp-head"><span class="xp-gem"><i class="fa-solid fa-bolt"></i></span><div><h3>Earn PRO with XP</h3><p>Collect ' + fmt(GOAL) + ' XP in one month and get 1 month of <b>Silver</b> free.</p></div></div>';
        if (!u) return head + '<div class="xp-cta"><p>Sign in with Google to start collecting XP. Everyone starts at 0, and every day of study counts.</p><button type="button" class="xp-btn" data-xp="join">Sign in to start</button></div>';
        if (!s) return head + '<div class="xp-load" aria-busy="true"><i></i><i></i><i></i></div>';
        if (s.st === 'done') return '';
        if (s.st === 'review') return Date.now() - (s.t || 0) < 7 * 864e5 ? '<div class="xp-note"><i class="fa-solid fa-hourglass-half"></i><div><b>We are checking your XP reward</b><span>You will get your free month of Silver within 24 hours.</span></div></div>' : '';
        if (s.st === 'blk') return '<div class="xp-note"><i class="fa-solid fa-mobile-screen"></i><div><b>XP rewards: one account per device</b><span>This device already has an XP account, so this account does not collect XP. Write to Support if this is a mistake.</span></div></div>';
        const x = s.x || 0, p = Math.min(1, x / GOAL), ready = x >= GOAL, left = daysLeft(s.end), need = Math.max(0, GOAL - x);
        const perDay = left ? Math.ceil(need / left) : need;
        const rows = Object.keys(EVS).map(k => { const R = (s.rules || {})[k] || [0, 0], n = (s.c || {})[k] || 0, full = n >= R[1]; return '<li class="' + (full ? 'full' : '') + '"><i class="fa-solid ' + EVS[k][0] + '"></i><span>' + esc(EVS[k][1]) + '<small>' + esc(EVS[k][2]) + '</small></span><b>+' + R[0] + '</b><em>' + n + '/' + R[1] + '</em></li>'; }).join('');
        return head +
            '<div class="xp-main"><div class="xp-ring" role="img" aria-label="' + fmt(x) + ' of ' + fmt(GOAL) + ' XP">' + ring(p) + '<div><b>' + fmt(x) + '</b><small>of ' + fmt(GOAL) + ' XP</small></div></div>' +
            '<div class="xp-side"><div class="xp-stat"><span>Today</span><b>' + fmt(s.td || 0) + ' <small>/ ' + fmt(s.cap || 300) + '</small></b></div>' +
            '<div class="xp-stat"><span>Days studied</span><b>' + (s.ad || 0) + '</b></div>' +
            '<div class="xp-stat"><span>Back to 0 in</span><b>' + left + ' day' + (left === 1 ? '' : 's') + '</b></div></div></div>' +
            (ready ? (isPro() ? '<p class="xp-hint ok">You did it! Your free month will be added after your current PRO.</p>' : '<p class="xp-hint ok">You did it! Swap your XP for a free month of Silver.</p>') + '<button type="button" class="xp-btn gold" data-xp="swap"><i class="fa-solid fa-gift"></i>Get 1 month of Silver free</button>'
                : '<p class="xp-hint">' + (left ? fmt(need) + ' XP to go: about <b>' + fmt(perDay) + ' XP a day</b>' + (perDay > (s.cap || 300) ? '. That is more than one day allows, so the goal is out of reach this month. A new month starts from 0.' : ' until the month ends.') : 'A new month starts tomorrow.') + '</p>') +
            '<details class="xp-how"' + (where === 'pr' ? '' : '') + '><summary>How to earn XP<i class="fa-solid fa-chevron-down"></i></summary><ul>' + rows + '</ul>' +
            '<p class="xp-rules">+' + (s.wk || 100) + ' XP bonus for every 7 days you study in a month. At most ' + fmt(s.cap || 300) + ' XP a day. XP goes back to 0 on the 1st of every month. You can swap XP for PRO once per account, and only one account per device collects XP. After the swap, XP ends for that account.</p></details>';
    }
    function slots() {
        const v = $('view-profile');
        if (v && !$('xpw-prof')) { const h = v.querySelector('.pf-hero'), el = D.createElement('section'); el.id = 'xpw-prof'; el.className = 'xpw'; el.setAttribute('aria-label', 'XP rewards'); if (h && h.parentNode === v) h.after(el); else v.prepend(el); }
        return [$('xpw-prof'), $('pr-xp')].filter(Boolean);
    }
    function paint() {
        slots().forEach(el => { const h = cardHTML(el.id === 'pr-xp' ? 'pr' : 'prof'); el.hidden = !h; if (el.__h !== h) { el.__h = h; el.innerHTML = h; } });
    }
    let refreshing = false;
    async function refresh(force) {
        if (refreshing || !fbUser()) { paint(); return; }
        const s = mine(); if (!force && s && Date.now() - (s.at || 0) < 60000) { paint(); return; }
        refreshing = true;
        try { keep(await call('xp_get')); } catch (e) { } finally { refreshing = false; paint(); }
    }
    async function swap(btn) {
        const s = mine(); if (!s || (s.x || 0) < GOAL) return;
        if (!confirm('Swap ' + fmt(s.x) + ' XP for 1 month of Silver PRO?\n\nYou can do this only once. After the swap, this account does not collect XP any more.')) return;
        btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>Swapping…';
        try {
            const j = await call('xp_redeem', { proUntil: isPro() ? (state.user.proUntil || 0) : 0 });
            keep(j);
            if (j.st === 'done') {
                try { const u = state.user; u.isPro = true; u.proUntil = j.until || (Date.now() + 30 * 864e5); u.proPlan = 'Silver · XP reward'; pfSave(); } catch (e) { }
                try { updateHeaderUI(); } catch (e) { } try { triggerConfetti(); } catch (e) { }
                try { showToast('🎁 Silver PRO is on for 1 month. Well done!'); } catch (e) { }
            } else if (j.st === 'review') { try { showToast('We are checking your reward. You will get it within 24 hours.'); } catch (e) { } }
        } catch (e) {
            const m = String(e.message || e);
            try { showToast(m === 'notyet' ? 'You need ' + fmt(GOAL) + ' XP first' : m === 'blocked' ? 'This device already has an XP account' : 'Could not swap now. Check the internet and try again.'); } catch (x) { }
            refresh(true);
        }
    }
    D.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('[data-xp]'); if (!b) return;
        if (b.dataset.xp === 'swap') swap(b);
        else if (b.dataset.xp === 'join') { try { closeModal('modal-subscription'); } catch (x) { } try { navigateTo('profile'); } catch (x) { } setTimeout(() => { const g = $('pf-gacc-b'); if (g && !g.disabled) { g.scrollIntoView({ block: 'center', behavior: 'smooth' }); g.click(); } else try { showToast('Sign in with Google in your profile'); } catch (x) { } }, 350); }
    });

    /* ---------- start ---------- */
    function onSignIn() {
        const u = fbUser(); if (!u) { paint(); return; }
        refresh(true).then(() => {
            const k = 'lr_xpday_' + u.uid, t = new Date().toDateString();
            if (LS.get(k, '') !== t) { LS.set(k, t); earn('day'); }
            flush();
        });
    }
    function boot() {
        did(); hookAll(); paint();
        let n = 0; const iv = setInterval(() => { hookAll(); if (++n > 20) clearInterval(iv); }, 1500);
        const wait = setInterval(() => { try { if (window.firebase && firebase.auth && firebase.apps && firebase.apps.length) { clearInterval(wait); firebase.auth().onAuthStateChanged(() => onSignIn()); } } catch (e) { } }, 1500);
        setInterval(() => { watchCoach(); }, 4000);
        D.addEventListener('visibilitychange', () => { if (!D.hidden) refresh(false); });
        const pv = $('view-profile'); if (pv) new MutationObserver(() => { if (!pv.classList.contains('hidden')) { paint(); refresh(false); } }).observe(pv, { attributes: true, attributeFilter: ['class'] });
        const ms = $('modal-subscription'); if (ms) new MutationObserver(() => { const el = $('pr-xp'); if (el && !el.__h) { paint(); refresh(false); } }).observe(ms, { childList: true, subtree: true });
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
    window.LRXP = { earn, refresh, paint, _s: () => S, _did: did, _fp: fp };
})();
