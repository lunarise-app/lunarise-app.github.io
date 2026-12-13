
/* ===== LunaRise: live statistics, the Google account row, 1-year PRO promo codes and the owner's admin panel =====
   Statistics are anonymous: a random device id, the time zone, app or website, signed up or not, PRO or not.
   The admin panel opens only for the owner's Google account, and the LunaRise server checks that account with Google
   before it gives out any number or code (hiding the button is not the protection, the server check is). */
(function () {
    'use strict';
    const ADMIN = 'umidkhan60@gmail.com';
    const FBC = window.LR_FB || {}, DB = String(FBC.databaseURL || '').replace(/\/$/, '');
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const dev = () => { try { return promoDevice(); } catch (e) { return ''; } };
    const isApp = () => { try { return sessionStorage.getItem('lr_app') === '1' || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } };
    const reg = () => { try { return typeof lrRegistered === 'function' ? lrRegistered() : !!U().registered; } catch (e) { return false; } };
    const dayKey = (t) => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t)).replace(/-/g, ''); } catch (e) { const d = new Date(t); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); } };
    const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

    /* ---------- 1 · who is here: one small write when the app opens, then one every 90 s while it is on screen ---------- */
    const rest = (path, method, body) => DB ? fetch(DB + '/' + path + '.json?x-http-method-override=' + method, { method: 'POST', body: JSON.stringify(body), keepalive: true }).catch(() => { }) : Promise.resolve();
    let lastBeat = 0, firstDone = false;
    const isOwner = () => LS.get('lr_owner') === '1' || String(((U().google || {}).email) || '').toLowerCase() === ADMIN;
    let hiddenAt = 0, visitBusy = false;
    function visit() {
        if (isOwner() || visitBusy || BOT || !human) return; const id = dev(); if (!id) return;
        const last = +LS.get('lr_vlast') || 0; if (Date.now() - last < 30 * 60000) { LS.set('lr_vlast', String(Date.now())); return; }
        visitBusy = true; LS.set('lr_vlast', String(Date.now()));
        call({ op: 'visit', device: id }, 15000).catch(() => { }).then(() => { visitBusy = false; });
    }
    /* a few numbers per day (xp, words saved, coach %), kept on the device and sent with the heartbeat */
    function progSnap(st, u) {
        const d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        let h = []; try { h = JSON.parse(LS.get('lr_hist') || '[]'); if (!Array.isArray(h)) h = []; } catch (e) { h = []; }
        let cp = 0; try { const c = u.coach; if (c && c.tasks && c.tasks.length) cp = Math.round(c.tasks.filter(x => x.done).length / c.tasks.length * 100); } catch (e) { }
        const row = [k, st.xp | 0, (u.savedLog && u.savedLog[k]) | 0, cp, (u.activity && u.activity[k]) | 0];
        if (h.length && h[h.length - 1][0] === k) h[h.length - 1] = row; else h.push(row);
        h = h.slice(-30); LS.set('lr_hist', JSON.stringify(h));
        return { x: st.xp | 0, l: st.lvl | 0, s: st.streak | 0, w: (st.words || []).length, k: st.known | 0, e: st.examN | 0, p: (u.gamePts | 0), h: h.slice(-21) };
    }
    function beat() {
        const id = dev(); if (!id || !DB || document.hidden || isOwner() || BOT || !human) return;
        const now = Date.now(); if (now - lastBeat < 30000) return; lastBeat = now;
        const u = U(), plan = String(u.proPlan || ''), o = { t: { '.sv': 'timestamp' }, r: reg() ? 1 : 0, a: isApp() ? 1 : 0, p: u.isPro ? (/gift/i.test(plan) ? 3 : /promo/i.test(plan) ? 2 : 1) : 0, v: 'web53' };
        // for the owner's People list: the first name (only after sign-up), the level-test result and today's Luna Coach progress
        if (o.r) { const n = String(u.first || u.name || '').trim().split(/\s+/)[0] || ''; if (n && !/^(guest|learner)$/i.test(n)) o.n = n.slice(0, 20); }
        try { const l = (u.placement || {}).cefr; if (/^(A1|A2|B1|B2|C1|C2)$/.test(l)) o.l = l; } catch (e) { }
        try { const c = u.coach, k = typeof window.dayKey === 'function' ? window.dayKey() : ''; if (c && k && c.day === k && c.tasks && c.tasks.length) o.c = Math.round(c.tasks.filter(x => x.done).length / c.tasks.length * 100); } catch (e) { }
        try { if (typeof pfStats === 'function') { const g = progSnap(pfStats(), u); if (g) o.g = g; } } catch (e) { }
        if (!firstDone) {
            firstDone = true;
            let f = +LS.get('lr_fs'); if (!(f > 1.7e12)) { f = now; LS.set('lr_fs', String(f)); } o.f = f;
            try { o.z = String(Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40); } catch (e) { }
            const d = dayKey(now); if (LS.get('lr_sd') !== d) { LS.set('lr_sd', d); rest('stats/d/' + d + '/' + id, 'PUT', 1); }
        }
        rest('stats/seen/' + id, 'PATCH', o);
        try { srvBeat(o); } catch (e) { }
    }
    /* robots and link previews are not people: a visitor counts after the first real touch, click, key or scroll */
    const BOT = (() => { try { var ua = navigator.userAgent || ''; return !!navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview|pagespeed|facebookexternalhit|slurp|phantom|puppeteer|chrome-lighthouse|playwright|selenium|python|curl\/|wget|axios|go-http|java\/|telegrambot|whatsapp|vkshare|twitterbot|discord|linkedin|slackbot|yandex|baidu|duckduck|ahrefs|semrush|gtmetrix|monitor|uptime/i.test(ua) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) || location.protocol === 'file:' || !(screen.width > 0) || localStorage.getItem('lr_test') === '1'; } catch (e) { return false; } })();
    let human = false, lastAct = 0, lastSrv = 0;
    ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll', 'click'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); if (!human) { human = true; setTimeout(beat, 400); setTimeout(visit, 900); } }, { passive: true, capture: true }));
    /* time spent today and sections opened today: running totals kept on the device, sent with the heartbeat */
    function useLoad() { const d = dayKey(Date.now()); let u = null; try { u = JSON.parse(LS.get('lr_use') || 'null'); } catch (e) { } if (!u || u.d !== d || typeof u.vw !== 'object') u = { d: d, s: 0, vw: {} }; return u; }
    function useView(v) { v = String(v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24); if (v.length < 2) return; const u = useLoad(); u.vw[v] = (u.vw[v] || 0) + 1; LS.set('lr_use', JSON.stringify(u)); }
    setInterval(() => { if (document.hidden || !human || BOT || isOwner() || Date.now() - lastAct > 60000) return; const u = useLoad(); u.s += 5; LS.set('lr_use', JSON.stringify(u)); }, 5000);
    try { const nv = window.navigateTo; if (typeof nv === 'function') window.navigateTo = function (v) { try { useView(v); } catch (e) { } return nv.apply(this, arguments); }; } catch (e) { }
    setTimeout(() => { try { if (window.LAB && LAB.open && !LAB.open.__u) { const lo = LAB.open; LAB.open = function () { try { useView('english-lab'); } catch (e) { } return lo.apply(this, arguments); }; LAB.open.__u = 1; } } catch (e) { } try { if (window.DL && DL.start && !DL.start.__u) { const ds = DL.start; DL.start = function () { try { useView('daily-luna'); } catch (e) { } return ds.apply(this, arguments); }; DL.start.__u = 1; } } catch (e) { } }, 6000);
    function devInfo() {
        const ua = navigator.userAgent || '', pf = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
        const os = /android/i.test(ua) ? 'Android' : (/iphone|ipad|ipod/i.test(ua) || (/Mac/i.test(pf) && navigator.maxTouchPoints > 1)) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac/i.test(ua) ? 'macOS' : /cros/i.test(ua) ? 'ChromeOS' : /linux/i.test(ua) ? 'Linux' : 'Other';
        const br = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /firefox|fxios/i.test(ua) ? 'Firefox' : /chrome|crios/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : 'Other';
        const m = Math.min(screen.width || 0, screen.height || 0), ty = !m ? '' : m < 600 ? 'phone' : m < 1000 ? 'tablet' : 'desktop';
        let dv = '', md = '', osv = '', hi = {}; try { hi = JSON.parse(LS.get('lr_hi') || '{}') || {}; } catch (e) { }
        if (os === 'iOS') { dv = (/ipad/i.test(ua) || !/iphone|ipod/i.test(ua)) ? 'iPad' : 'iPhone'; const v = /OS (\d+)[_.](\d+)/.exec(ua); if (v) osv = 'iOS ' + v[1] + '.' + v[2]; }
        else if (os === 'Android') {
            const m0 = /Android[^;)]*;\s*([^;)]+?)(?:\sBuild|\)|;)/.exec(ua); md = String(hi.m || (m0 && m0[1]) || '').trim(); if (/^(K|Android|Mobile)$/i.test(md)) md = '';
            dv = devBrand(md) || (ty === 'tablet' ? 'Android tablet' : 'Android phone'); const v = /Android (\d+)/.exec(ua); if (v) osv = 'Android ' + v[1];
        }
        else if (os === 'Windows') { dv = 'Windows PC'; const pv = parseInt(String(hi.p || '').split('.')[0], 10); osv = pv >= 13 ? 'Windows 11' : pv > 0 ? 'Windows 10' : ''; }
        else if (os === 'macOS') dv = 'Mac'; else if (os === 'ChromeOS') dv = 'Chromebook'; else if (os === 'Linux') dv = 'Linux PC';
        return { os: os, br: br, ty: ty, lg: String(navigator.language || '').slice(0, 12), dv: dv, md: md.slice(0, 32), osv: osv, sc: (screen.width || 0) + 'x' + (screen.height || 0), cc: GEO.cc, ct: GEO.ct };
    }
    function devBrand(m) {
        m = String(m || ''); if (!m) return '';
        return /^(SM-|GT-|SC-|SCG|SHV|SAMSUNG)/i.test(m) ? 'Samsung' : /pixel/i.test(m) ? 'Google Pixel' : /redmi|poco|xiaomi|^mi\b|^m\d{4}[a-z]\d/i.test(m) || /^\d{5,}[A-Z0-9]{3,}$/i.test(m) ? 'Xiaomi' :
            /^(CPH|PH[A-Z]M|PG[A-Z]M|PD\d)/i.test(m) || /oppo/i.test(m) ? 'OPPO' : /^RMX|realme/i.test(m) ? 'realme' : /^V\d{4}|vivo/i.test(m) ? 'vivo' : /oneplus|^(IN20|KB20|LE2|NE22|HD19|GM19)/i.test(m) ? 'OnePlus' :
            /huawei|^(ELS|ANA|LYA|NOH|JAD|ALN|MAR|NAM|JNY|TNA|VOG|STK|MRD|DRA|AMN|BKL|CLT|EML)-/i.test(m) ? 'Huawei' : /honor|^(RMO|NTH|PGT|ANY|VNE|ALI|REA|MGA|HJR)-/i.test(m) ? 'Honor' :
            /infinix/i.test(m) ? 'Infinix' : /tecno/i.test(m) ? 'TECNO' : /itel/i.test(m) ? 'itel' : /^moto|^XT\d{4}|motorola/i.test(m) ? 'Motorola' : /nokia|^TA-\d/i.test(m) ? 'Nokia' : /^(SO-|XQ-|F\d{4}|G\d{4}\b)|sony/i.test(m) ? 'Sony' : /lenovo|^TB-/i.test(m) ? 'Lenovo' : /^(KFT|KFM|AFT|KF[A-Z]{2,3})|amazon/i.test(m) ? 'Amazon' : '';
    }
    const GEO = { cc: '', ct: '' };
    (function () { try { const g = JSON.parse(LS.get('lr_geo') || 'null'); if (g && /^[A-Z]{2}$/.test(g.cc || '')) { GEO.cc = g.cc; GEO.ct = String(g.ct || '').slice(0, 40); } } catch (e) { } })();
    function geoLoad() {
        try { const g = JSON.parse(LS.get('lr_geo') || 'null'); if (g && /^[A-Z]{2}$/.test(g.cc || '') && Date.now() - (g.t || 0) < 7 * 864e5) return; } catch (e) { }
        if (BOT) return;
        const T = (u) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 5000); return fetch(u, { signal: c.signal, cache: 'no-store' }).then(r => r.json()).finally(() => clearTimeout(t)); };
        T('https://get.geojs.io/v1/ip/geo.json').then(j => ({ cc: j.country_code, ct: j.city }))
            .catch(() => T('https://ipwho.is/').then(j => ({ cc: j.country_code, ct: j.city })))
            .catch(() => T('https://api.country.is/').then(j => ({ cc: j.country, ct: '' })))
            .then(g => { if (g && /^[A-Za-z]{2}$/.test(g.cc || '')) { GEO.cc = g.cc.toUpperCase(); GEO.ct = String(g.ct || '').replace(/[<>"\\]/g, '').slice(0, 40); LS.set('lr_geo', JSON.stringify({ cc: GEO.cc, ct: GEO.ct, t: Date.now() })); lastSrv = 0; setTimeout(() => { try { if (lastO) srvBeat(lastO); } catch (e) { } }, 400); } }).catch(() => { });
    }
    try { if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then(h => LS.set('lr_hi', JSON.stringify({ m: h.model || '', p: h.platformVersion || '' }))).catch(() => { }); } catch (e) { }
    /* the same numbers as the heartbeat, but written by the LunaRise server (never blocked by database rules) */
    let lastO = null;
    function srvBody(o) {
        const id = dev(), now = Date.now();
        let f = +LS.get('lr_fs'); if (!(f > 1.7e12)) { f = now; LS.set('lr_fs', String(f)); }
        let z = ''; try { z = String(Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40); } catch (e) { }
        const u = useLoad();
        let em = '', fu = ''; try { em = LS.get('lr_em') || ''; fu = (JSON.parse(LS.get('lr_rm') || 'null') || {}).uid || ''; } catch (e) { }
        return Object.assign({ op: 'beat', device: id, em: em, fu: fu, r: o.r, a: o.a, p: o.p, v: o.v, n: o.n, l: o.l, c: o.c, g: o.g, f: f, z: z, ud: u.d, s: u.s, vw: u.vw }, devInfo());
    }
    function srvBeat(o) {
        const id = dev(); if (!id || !human || BOT || isOwner()) return;
        lastO = o; const now = Date.now(); if (now - lastSrv < 170000) return; lastSrv = now;
        call(srvBody(o), 15000).catch(() => { });
    }
    /* when the person leaves or switches away, the last minutes of time and sections are sent too */
    function srvFlush() {
        try { const id = dev(); if (!id || !human || BOT || isOwner() || !lastO) return; server().then(url => { if (url) fetch(url, { method: 'POST', body: JSON.stringify(srvBody(lastO)), keepalive: true }).catch(() => { }); }); } catch (e) { }
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) srvFlush(); });
    addEventListener('pagehide', srvFlush);
    window.lrSrvNow = function () { try { lastSrv = 0; if (lastO) srvBeat(lastO); else beat(); } catch (e) { } };
    function startStats() {
        if (/[?&]introT=/.test(location.search)) return;
        setTimeout(ownerWatch, 2800); setTimeout(beat, 3500); setTimeout(visit, 5000); setTimeout(cfgCheck, 4500); setTimeout(giftCheck, 6000); setTimeout(geoLoad, 2500);
        document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); LS.set('lr_vlast', String(Date.now())); } else if (hiddenAt && Date.now() - hiddenAt > 30 * 60000) { LS.set('lr_vlast', '0'); setTimeout(visit, 1500); } });
        setInterval(beat, 90000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) { firstDone = firstDone && dayKey(Date.now()) === LS.get('lr_sd'); beat(); } });
    }

    /* ---------- the LunaRise server (its address is in the database) ---------- */
    let srvP = null;
    function server(token) {
        if (srvP && !token) return srvP;
        const q = token ? '?auth=' + encodeURIComponent(token) : '';
        const p = fetch(DB + '/club/cfg/push/server.json' + q).then(r => r.ok ? r.json() : null).then(s => (typeof s === 'string' && (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,120}\/exec$/.test(s) || /^http:\/\/127\.0\.0\.1:\d+\//.test(s))) ? s : null).catch(() => null);
        if (!token) { srvP = p; p.then(s => { if (!s) srvP = null; }); }
        return p;
    }
    window.LRCALL = (b, ms) => call(b, ms);
    async function call(body, ms, token) {
        let url = await server(); if (!url && token) url = await server(token);
        if (!url) throw new Error('nosrv');
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 30000);
        let r; try { r = await fetch(url, { method: 'POST', body: JSON.stringify(body), signal: ctl.signal }); } catch (e) { throw new Error(ctl.signal.aborted ? 'timeout' : 'net'); } finally { clearTimeout(to); }
        const j = await r.json().catch(() => null); if (!j) throw new Error('html');
        if (!j.ok && j.error) throw new Error(j.error);
        return j;
    }

    /* ---------- 2 · Premium → promo code: the codes made in the admin panel (and the Telegram bot's, if it is connected) ---------- */
    window.redeemPromo = async function () {
        const inp = $('promo-input'), btn = $('promo-btn'), say = (t, k) => { try { promoSay(t, k); } catch (e) { } };
        if (!inp || !btn) return;
        const code = inp.value.trim().toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9][A-Z0-9_-]{3,23}$/.test(code)) return say('Enter a valid code (4–24 letters or digits).', 'err');
        if (!navigator.onLine) return say('You are offline. Connect to the internet and try again.', 'err');
        btn.disabled = true; btn.style.opacity = .6; say('Checking…');
        let j = null, reached = false;
        try { j = await call({ op: 'redeem', code, device: dev() }, 20000); reached = true; }
        catch (e) { const m = String(e.message); if (/used|rate|invalid|expired/.test(m)) { j = { ok: false, error: m }; reached = true; } }
        const bot = (typeof LR_PROMO_API !== 'undefined' && LR_PROMO_API) ? LR_PROMO_API : '';
        if (bot && (!j || (!j.ok && j.error === 'invalid'))) {
            try {
                const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
                const r = await fetch(bot + (bot.includes('?') ? '&' : '?') + 'action=redeem&code=' + encodeURIComponent(code) + '&device=' + dev(), { signal: ctl.signal, redirect: 'follow' });
                clearTimeout(to); j = await r.json(); reached = true;
            } catch (e) { }
        }
        if (j && j.ok && j.expires) {
            const u = U(); u.isPro = true; u.proUntil = j.expires; u.proPlan = String(j.plan || '1 year').replace(/^./, c => c.toUpperCase()) + ' (promo)'; try { pfSave(); } catch (e) { }
            try { updateHeaderUI(); } catch (e) { } try { renderProfile(); } catch (e) { }
            inp.value = ''; say('🎉 PRO activated until ' + new Date(j.expires).toLocaleDateString('en-GB') + '!', 'ok');
            try { triggerConfetti(); } catch (e) { } lastBeat = 0; beat();
            setTimeout(() => { try { closeModal('modal-subscription'); } catch (e) { } }, 1800);
        } else if (!reached) say('Could not reach the server. Try again.', 'err');
        else { const e = (j && j.error) || ''; say(e === 'used' ? 'This code has already been used.' : e === 'expired' ? 'This code has expired. Ask for a new one.' : e === 'rate' ? 'Too many wrong attempts. Try again in 10 minutes.' : 'Code not found. Check it and try again.', 'err'); }
        btn.disabled = false; btn.style.opacity = 1;
    };

    /* ---------- 3 · Google (the same Firebase project as the club and sign-up) ---------- */
    const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
    const loadS = (src) => new Promise((res, rej) => {
        const old = document.querySelector('script[src="' + src + '"]');
        if (old) { const t0 = Date.now(); const w = () => { if (src.includes('auth') ? (window.firebase && firebase.auth) : window.firebase) res(); else if (Date.now() - t0 > 15000) rej(new Error('load')); else setTimeout(w, 60); }; return w(); }
        const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s);
    });
    function fbAuth() {
        if (window.__lrAuthP) return window.__lrAuthP;
        const p = (async () => { if (!window.firebase) await loadS(FB + 'firebase-app-compat.js'); if (!firebase.auth) await loadS(FB + 'firebase-auth-compat.js'); if (!firebase.apps.length) firebase.initializeApp(FBC); if (window.lrAppCheck) await lrAppCheck(); return firebase.auth(); })();
        window.__lrAuthP = p; p.catch(() => { window.__lrAuthP = null; }); return p;
    }
    const authUser = () => fbAuth().then(a => new Promise(res => { const off = a.onAuthStateChanged(u => { off(); res(u); }); setTimeout(() => res(a.currentUser), 6000); }));
    const isAdminUser = (u) => !!u && !u.isAnonymous && !!u.emailVerified && String(u.email || '').toLowerCase() === ADMIN && (u.providerData || []).some(p => p && p.providerId === 'google.com');
    async function connectGoogle() {
        const b = $('pf-gacc-b'); if (b) { b.disabled = true; b.textContent = 'Opening Google…'; }
        try {
            const a = await fbAuth(), pv = new firebase.auth.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' });
            const cu = a.currentUser;
            const res = cu && cu.isAnonymous ? await cu.linkWithPopup(pv).catch(e => { if (e && /already-in-use/.test(e.code || '') && e.credential) return a.signInWithCredential(e.credential); throw e; }) : await a.signInWithPopup(pv);
            const u = (res && res.user) || a.currentUser;
            const me = U(); me.google = { uid: u.uid, email: u.email || '', at: Date.now() }; try { pfSave(); } catch (e) { }
            toast('Google account connected'); try { renderProfile(); } catch (e) { paint(); }
        } catch (e) {
            const c = (e && e.code) || '';
            if (!/popup-closed|cancelled/.test(c)) toast(/popup-blocked/.test(c) ? '⚠ The browser blocked the Google window. Tap again.' : /unauthorized-domain|operation-not-allowed|configuration-not-found/.test(c) ? '⚠ Google sign-in is not switched on for this site yet.' : '⚠ Could not connect Google. Check your internet.');
            paint();
        }
    }

    /* ---------- 4 · Profile: the Google row for everyone, the admin entry only for the owner ---------- */
    let adminOk = false, checking = false;
    function paint() {
        const lvl = $('pf-lvl'), tg = $('pf-targets'), host = lvl || (tg && tg.closest('.pf-row'));
        if (host && !$('pf-gacc')) host.insertAdjacentHTML('afterend', '<div class="pf-row" id="pf-gacc"><div><b>Google account</b><small id="pf-gacc-v"></small></div><button type="button" id="pf-gacc-b" class="pf-opt" style="flex:none;white-space:nowrap"></button></div>');
        const g = U().google, v = $('pf-gacc-v'), b = $('pf-gacc-b');
        if (v && b) {
            if (g && g.email) { v.textContent = g.email; b.textContent = 'Connected ✓'; b.disabled = true; b.onclick = null; }
            else { v.textContent = 'Keep your profile safe and use it on other devices'; b.textContent = 'Connect'; b.disabled = false; b.onclick = connectGoogle; }
        }
        entry();
    }
    const profOwner = () => String(((U().google || {}).email) || '').toLowerCase() === ADMIN;
    const ownerHint = () => adminOk && profOwner();
    /* one-time clean-up: older versions stamped the owner's e-mail onto any profile opened on the owner's browser */
    function ownerFix() { try { if (LS.get('lr_gadm_v2') === '1') return; const me = U(); if (me && me.google && String(me.google.email || '').toLowerCase() === ADMIN) { delete me.google; try { pfSave(); } catch (e) { } } LS.set('lr_gadm_v2', '1'); } catch (e) { } }
    const maybeOwner = () => LS.get('lr_adm_hint') === '1' || LS.get('lr_owner') === '1';
    function verify() {
        if (adminOk || checking) return; checking = true;
        authUser().then(u => { checking = false; if (isAdminUser(u)) { adminOk = true; LS.set('lr_adm_hint', '1'); try { const me = U(); void me; } catch (e) { } try { markOwner(); } catch (e) { } entry(); } else if (u && !u.isAnonymous) { LS.set('lr_adm_hint', ''); } }).catch(() => { checking = false; });
    }
    function hdrBtn(on) {
        if (true) { const o = $('adm-hdr'); if (o) o.remove(); return; }
        let b = $('adm-hdr');
        if (!on) { if (b) b.remove(); return; }
        if (b) return; const host = $('user-header-profile'); if (!host || !host.parentNode) return;
        if (!$('adm5-css')) document.head.insertAdjacentHTML('beforeend', '<style id="adm5-css">.adm-hdr{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 13px;border-radius:12px;border:1px solid rgba(251,191,36,.4);background:linear-gradient(135deg,rgba(251,191,36,.18),rgba(124,92,255,.22));color:#fde68a;font:700 12px Inter,system-ui,sans-serif;cursor:pointer;flex:none}.adm-hdr svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}@media (max-width:640px){.adm-hdr span{display:none}.adm-hdr{padding:0 11px}}</style>');
        b = document.createElement('button'); b.type = 'button'; b.id = 'adm-hdr'; b.className = 'adm-hdr'; b.setAttribute('aria-label', 'Open the admin panel'); b.innerHTML = ICON.crown + '<span>Admin</span>'; b.onclick = () => openGuard(); host.parentNode.insertBefore(b, host);
    }
    function ownerWatch() {
        ownerFix(); if (!maybeOwner() && !profOwner()) return;
        fbAuth().then(a => { a.onAuthStateChanged(u => { if (isAdminUser(u)) { adminOk = true; LS.set('lr_adm_hint', '1'); try { markOwner(); } catch (e) { } } try { entry(); } catch (e) { } }); }).catch(() => { });
        try { entry(); } catch (e) { }
    }
    function entry() {
        const hero = document.querySelector('#view-profile .pf-hero'); let e = $('adm-entry');
        ownerFix(); if (!profOwner()) { if (e) e.remove(); return; }
        if (!ownerHint()) { if (e) e.remove(); verify(); return; }
        verify();
        if (!hero || e) return;
        hero.insertAdjacentHTML('afterend', `<button type="button" id="adm-entry" class="adm-entry" aria-label="Open the admin panel"><span class="adm-entry-ic">${ICON.crown}</span><span class="adm-entry-tx"><b>Admin panel</b><small>Statistics, people, promo codes, announcements</small></span><span class="adm-entry-go">${ICON.arrow}</span></button>`);
        $('adm-entry').onclick = () => openGuard();
    }
    if (typeof window.renderProfile === 'function') { const rp = window.renderProfile; window.renderProfile = function () { const r = rp.apply(this, arguments); try { paint(); } catch (e) { } return r; }; }


    /* ---------- 5 · for every visitor: the owner's announcement, a PRO gift, and the site switches ---------- */
    const getJ = (path) => DB ? fetch(DB + '/' + path + '.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
    const busy = () => { const h = document.documentElement; return h.classList.contains('lr-intro-on') || h.classList.contains('o3-open') || !!document.querySelector('#lc-nag, #lc-pn, #lr-ibs, #adm, #lr-news, #lr-gift'); };
    const whenFree = (fn, n) => { n = n || 0; if (!busy()) return fn(); if (n < 60) setTimeout(() => whenFree(fn, n + 1), 2500); };
    const FLAGS_ORIG = {};
    function applyFlags(f) {
        f = f || {}; window.LR_FLAGS = f;
        document.documentElement.classList.toggle('lr-no-ib', f.installBar === false);
        if (typeof window.activatePro === 'function' && !FLAGS_ORIG.activatePro) FLAGS_ORIG.activatePro = window.activatePro;
        if (f.freePlans === false) window.activatePro = function () {
            try { promoSay('Paying for PRO opens soon. Have a promo code? Type it here 👇', 'err'); } catch (e) { toast('Paying for PRO opens soon. Use a promo code.'); }
            const i = $('promo-input'); if (i) { i.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { try { i.focus(); } catch (e) { } }, 350); }
        };
        else if (FLAGS_ORIG.activatePro) window.activatePro = FLAGS_ORIG.activatePro;
    }
    async function cfgCheck(force) {
        const [news, flags] = await Promise.all([getJ('club/cfg/news'), getJ('club/cfg/flags')]);
        applyFlags(flags || {});
        if (news && news.id && news.until > Date.now() && (force || LS.get('lr_news') !== news.id)) whenFree(() => showNews(news));
    }
    const NEWS_IC = { info: '📣', gift: '🎁', event: '🎉', update: '✨' };
    const NEWS_GO = { dashboard: 'Hub', dictionary: 'Dictionary', grammar: 'Grammar', certificates: 'Exams', reading: 'Reading Lab', games: 'Games', chess: 'Chess', club: 'Speaking Club', 'ai-chat': 'AI Tutor', profile: 'Profile', movies: 'Movies', premium: 'PRO', coach: 'Luna Coach' };
    function newsGo(link) {
        if (!link) return;
        if (/^https:\/\//.test(link)) { try { window.open(link, '_blank', 'noopener'); } catch (e) { } return; }
        try { if (link === 'premium') return openSubscriptionModal(); if (link === 'coach') { navigateTo('dashboard'); return setTimeout(() => window.LC && LC.open('today'), 200); } navigateTo(link); } catch (e) { }
    }
    function newsCard(n, preview) {
        return `<div class="lrn-card${preview ? ' pv' : ''}" data-kind="${esc(n.kind || 'info')}"><div class="lrn-art" aria-hidden="true"><i class="lrn-glow"></i><span class="lrn-ic">${NEWS_IC[n.kind] || NEWS_IC.info}</span></div>
            <div class="lrn-tx"><p class="lrn-from">From LunaRise</p><h3 id="lrn-h">${esc(n.title || 'Title')}</h3>${n.body ? `<p class="lrn-body">${esc(n.body).replace(/\n/g, '<br>')}</p>` : ''}</div>
            <div class="lrn-act">${n.btn && n.link ? `<button type="button" class="lrn-b pri" data-n="go">${esc(n.btn)}</button>` : ''}<button type="button" class="lrn-b" data-n="close">${n.btn && n.link ? 'Later' : 'Got it'}</button></div></div>`;
    }
    function showNews(n) {
        if ($('lr-news')) return; LS.set('lr_news', n.id);
        const el = document.createElement('div'); el.id = 'lr-news'; el.className = 'lrn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lrn-h');
        el.innerHTML = '<div class="lrn-bd" data-n="close"></div>' + newsCard(n);
        document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
        const done = () => { el.classList.remove('in'); document.removeEventListener('keydown', key); setTimeout(() => el.remove(), 350); };
        const key = (e) => { if (e.key === 'Escape') done(); };
        el.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (!b) return; done(); if (b.dataset.n === 'go') newsGo(n.link); });
        document.addEventListener('keydown', key); setTimeout(() => { const b = el.querySelector('.lrn-b'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } }, 80);
    }
    if (/[?&]news=1\b/.test(location.search)) setTimeout(() => cfgCheck(true), 3000);
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'lr-news') cfgCheck(true); });
    /* a PRO gift from the owner waits in the database under this device's id */
    async function giftCheck() {
        const id = dev(); if (!id) return;
        const g = await getJ('gift/' + id); if (!g || !g.exp || g.exp < Date.now() || LS.get('lr_gift') === g.code) return;
        const u = U(); if (!(u.isPro && (+u.proUntil || 0) >= g.exp)) { u.isPro = true; u.proUntil = g.exp; u.proPlan = '1 Year (gift)'; try { pfSave(); } catch (e) { } try { updateHeaderUI(); } catch (e) { } try { renderProfile(); } catch (e) { } }
        LS.set('lr_gift', g.code); lastBeat = 0; beat();
        whenFree(() => {
            const el = document.createElement('div'); el.id = 'lr-gift'; el.className = 'lrn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lrn-h');
            el.innerHTML = '<div class="lrn-bd" data-n="close"></div>' + newsCard({ kind: 'gift', title: 'A gift for you: LunaRise PRO', body: 'Every PRO feature is open for you until ' + new Date(g.exp).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '. Enjoy learning!' }).replace('Got it', 'Thank you!');
            document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
            try { triggerConfetti(); } catch (e) { }
            el.addEventListener('click', (e) => { if (!e.target.closest('[data-n]')) return; el.classList.remove('in'); setTimeout(() => el.remove(), 350); });
        });
    }

    /* ---------- 6 · the admin panel: Overview · People · Promo · Broadcast · Settings ---------- */
    const ICON = { crown: '<svg viewBox="0 0 24 24"><path d="M3 18h18l-1.6-9.2-4.6 3.9L12 5.5l-2.8 7.2-4.6-3.9L3 18z"/><path d="M4 21h16"/></svg>', arrow: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>' };
    async function token(force) { const a = await fbAuth(); let u = a.currentUser; if (!u) u = await authUser(); if (!isAdminUser(u)) throw new Error('not admin: sign in with the owner Google account'); return u.getIdToken(!!force); }
    async function adm(op, extra, ms) { let tk = await token(); try { return await call(Object.assign({ op, idToken: tk }, extra || {}), ms || 40000, tk); } catch (e) { if (!/not admin/.test(String(e.message))) throw e; tk = await token(true); return call(Object.assign({ op, idToken: tk }, extra || {}), ms || 40000, tk); } }
    function markOwner(force) {
        LS.set('lr_owner', '1'); const id = dev(); if (!id || (!force && LS.get('lr_own_ok') === id)) return;
        adm('adm_own', { id, on: 1 }).then(() => { LS.set('lr_own_ok', id); }).catch(() => { });
    }
    async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg || 'Copied'); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg || 'Copied'); } catch (x) { } ta.remove(); } }
    window.LRADM_H = { adm, toast, copy, applyFlags, markOwner, relog: () => signInOwner().catch(() => { toast('Could not sign in. Try again.'); }) };
    async function signInOwner() {
        const a = await fbAuth(), pv = new firebase.auth.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account', login_hint: ADMIN });
        const cu = a.currentUser;
        const res = cu && cu.isAnonymous ? await cu.linkWithPopup(pv).catch(e => { if (e && /already-in-use/.test(e.code || '') && e.credential) return a.signInWithCredential(e.credential); throw e; }) : await a.signInWithPopup(pv);
        const u = (res && res.user) || a.currentUser;
        if (isAdminUser(u)) { adminOk = true; const me = U(); me.google = { uid: u.uid, email: u.email || '', at: Date.now() }; try { pfSave(); } catch (e) { } LS.set('lr_adm_hint', '1'); try { markOwner(true); } catch (e) { } try { entry(); } catch (e) { } }
        return adminOk;
    }
    async function openGuard(t) {
        if (typeof t !== 'string') t = undefined;
        if (!adminOk) { try { adminOk = isAdminUser(await authUser()); } catch (e) { } }
        if (!adminOk) {
            try { await signInOwner(); } catch (e) { const c = (e && e.code) || ''; if (!/popup-closed|cancelled/.test(c)) toast(/popup-blocked/.test(c) ? 'The browser blocked the Google window. Tap again.' : 'Could not sign in. Check your internet and try again.'); return; }
        }
        if (adminOk) { LS.set('lr_adm_hint', '1'); openNew(t); } else toast('Sign in with ' + ADMIN + ' to open the admin panel.');
    }
    function openNew(t) { if (window.LRADM4) LRADM4.open(window.LRADM_H, typeof t === 'string' ? t : undefined); }
    window.LRAdmin = { open: (t) => openGuard(t), _beat: () => { lastBeat = 0; beat(); }, _cfg: cfgCheck, _gift: giftCheck };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startStats); else startStats();
})();
