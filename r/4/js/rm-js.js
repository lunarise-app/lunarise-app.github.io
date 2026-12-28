
/* ===== LunaRise daily reminders =====
   Once a day, at the time the learner picks, Luna sends a short friendly nudge — only on days they have not studied yet.
   It reaches the phone even when LunaRise is closed (web push in Chrome, or the LunaRise Android app).
   This device keeps its push token and a small profile in rm/{uid}: time zone, reminder hour, the last day studied,
   streak, first name and language. The reminder server checks every hour who should get a nudge. */
(function () {
    'use strict';
    const LS = 'lr_rm', LSV = 'lr_rm_vis', LSN = 'lr_club_ntok';
    const HOURS = [8, 9, 10, 12, 13, 15, 17, 18, 19, 20, 21], DEF_H = 19;
    const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const st = () => lsGet(LS, {}) || {};
    const keep = (o) => lsSet(LS, Object.assign(st(), o));
    const pad = (n) => String(n).padStart(2, '0');
    const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    const toast = (t) => { try { showToast(t); } catch (e) { } };
    const $ = (id) => document.getElementById(id);
    /* the LunaRise Android app hands the site its own push token; then the app shows the reminder */
    const nat = () => { const n = lsGet(LSN, null); return n && n.tok ? n : null; };
    const webOk = () => !!(window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
    const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    /* inside the LunaRise Android app the phone itself shows notifications: the app asks Android, never "Open in Chrome" */
    const shell = () => { try { return !!(window.LRShell && LRShell.askNotify && LRShell.notifyAllowed); } catch (e) { return false; } };
    const natOk = () => { try { return !!LRShell.notifyAllowed(); } catch (e) { return true; } };
    const inApp = () => !shell() && /Telegram|Instagram|FBAN|FBAV|Line\/|; wv\)/.test(navigator.userAgent);
    const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
    const allowed = () => shell() ? (natOk() && !!nat()) : (!!nat() || (webOk() && Notification.permission === 'granted'));
    const isOn = () => st().on === true && allowed();
    const hourOf = () => { const h = +st().h; return HOURS.indexOf(h) >= 0 ? h : DEF_H; };
    const fmtH = (h) => pad(h) + ':00';
    function tokKey(t) { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + t.length.toString(36); }

    /* ================= notifications: one place to allow them, and clear help when the phone blocks them =================
       A browser lets a site ask "Allow notifications?" only after a tap, and never again once the person chose Block;
       after that only they can unblock it in the phone's settings. So: a friendly explanation first (its button asks the
       real question), step-by-step help when blocked, and calls + reminders switch on by themselves the moment it is allowed. */
    const NLS = 'lr_ntf', UA = navigator.userAgent;
    const isAndroid = () => /Android/i.test(UA);
    const isSamsung = () => /SamsungBrowser/i.test(UA);
    (function () { try { const q = new URLSearchParams(location.search); if (/^(app|twa)$/.test(q.get('source') || '') || /^android-app:\/\/(io\.github\.lunariseapp|uz\.lunarise\.app)/.test(document.referrer)) sessionStorage.setItem('lr_app', '1'); } catch (e) { } })();
    const appMode = () => { try { return sessionStorage.getItem('lr_app') === '1'; } catch (e) { return false; } };
    function nState() {
        if (shell()) return !natOk() ? 'app-off' : nat() ? 'on' : 'app-wait';   // the LunaRise app: Android's own switch
        if (nat()) return 'on';                                   // the LunaRise app shows them itself
        if (inApp()) return 'inapp';                              // Telegram, Instagram… built-in browsers have no notifications
        if (!webOk()) return isIOS() && !standalone() ? 'ios' : 'unsupported';
        return Notification.permission;                           // 'default' | 'granted' | 'denied'
    }
    const SITE = location.protocol === 'file:' ? 'lunarise-app.github.io' : location.host;
    const SLOW = 'On Xiaomi, Redmi, POCO, Huawei and some other phones, also set <b>Battery</b> to <b>No restrictions</b> and turn on <b>Autostart</b> for ' + (appMode() || standalone() ? 'LunaRise' : 'Chrome') + ', or calls may arrive late.';
    function unblockSteps() {
        if (isAndroid() && (appMode() || standalone())) return [
            'Press and hold the <b>LunaRise</b> icon on your home screen, then tap <b>ⓘ App info</b>.',
            'Tap <b>Notifications</b> and switch on <b>Allow notifications</b>.',
            'Come back to LunaRise. Calls and reminders switch on by themselves.'];
        if (isAndroid() && isSamsung()) return [
            'Tap <b>☰</b> at the bottom right → <b>Settings</b> → <b>Sites and downloads</b> → <b>Notifications</b>.',
            'Find <b>' + SITE + '</b> and switch it on.',
            'Come back to LunaRise. Calls and reminders switch on by themselves.'];
        if (isAndroid()) return [
            'In Chrome tap <b>⋮</b> at the top right → <b>Settings</b> → <b>Site settings</b> → <b>Notifications</b>.',
            'Under <b>Blocked</b> tap <b>' + SITE + '</b> → <b>Allow</b>.',
            'If notifications are off for the whole of Chrome: phone <b>Settings</b> → <b>Apps</b> → <b>Chrome</b> → <b>Notifications</b> → on.',
            'Come back to LunaRise. Calls and reminders switch on by themselves.'];
        if (isIOS()) return [
            'Open the iPhone <b>Settings</b> app → <b>Notifications</b> → <b>LunaRise</b>.',
            'Switch on <b>Allow Notifications</b>.',
            'Come back to LunaRise.'];
        return [
            'Click the icon at the left end of the address bar (🔒 or ⚙).',
            'Set <b>Notifications</b> to <b>Allow</b>.',
            'Reload the page.'];
    }
    /* Calls that only appear quietly at the top: Chrome shows website alerts without popping them up until the learner turns that on once.
       The LunaRise app (if its .apk is on the site) rings full screen like a phone call. */
    let apkOk = null;
    function apk() { if (apkOk !== null) return Promise.resolve(apkOk); if (window.__lrApk !== true) return Promise.resolve(apkOk = false); return fetch('LunaRise.apk', { method: 'HEAD', cache: 'no-store' }).then(r => (apkOk = r.ok && !/text\/html/.test(r.headers.get('content-type') || ''))).catch(() => (apkOk = false)); }
    function popSteps() {
        if (appMode() || standalone()) return [
            'Press and hold the <b>LunaRise</b> icon → <b>ⓘ App info</b> → <b>Notifications</b>.',
            'Tap <b>Calls</b> (or the notification category) and turn on <b>Pop on screen</b> (Samsung: choose <b>Alert</b>, then <b>Pop-up</b>).',
            'Android 14 or newer: phone <b>Settings</b> → <b>Apps</b> → <b>Special app access</b> → <b>Full screen notifications</b> → turn on <b>LunaRise</b>. Then a call fills the screen even when the phone is locked.'];
        if (isSamsung()) return [
            'Open the phone’s <b>Settings</b> → <b>Apps</b> → <b>Samsung Internet</b> → <b>Notifications</b>.',
            'Tap <b>' + SITE + '</b> (or <b>Website notifications</b>).',
            'Choose <b>Alert</b> and turn on <b>Pop-up</b> (or <b>Pop on screen</b>). Allow it on the <b>Lock screen</b> too.'];
        return [
            'Open the phone’s <b>Settings</b> → <b>Apps</b> → <b>Chrome</b> → <b>Notifications</b>.',
            'Scroll to <b>Sites</b> and tap <b>' + SITE + '</b>.',
            'Turn on <b>Pop on screen</b> (Samsung: choose <b>Alert</b>, then <b>Pop-up</b>). Allow it on the <b>Lock screen</b> too.'];
    }
    function testCall() {
        if (!webOk() || Notification.permission !== 'granted') { sheet(nState()); return; }
        navigator.serviceWorker.ready.then(r => { (r.active || navigator.serviceWorker.controller).postMessage({ type: 'lr-testcall', wait: 6000 }); }).catch(() => { });
        closeSheet(); toast('📞 A test call comes in 6 seconds. Go to your home screen or open another app now.');
    }
    function sheetData(kind) {
        if (kind === 'popup') {
            const app = apkOk && isAndroid() && !appMode() && !standalone(), web = !nat() && webOk() && Notification.permission === 'granted';
            return { ic: '📳', t: 'Make calls pop up on your screen', p: (appMode() || standalone()) ? 'So that a friend’s call appears over any app, with Answer and Decline, check these once:' : 'Chrome shows website alerts quietly at the top of the screen until you allow pop-ups once. After that, a friend’s call appears over any app, with Answer and Decline:',
                steps: popSteps(), tip: app ? '<b>Best:</b> the LunaRise app for Android rings full screen, like a normal phone call, even when the phone is locked.' : (isAndroid() ? 'Quicker next time: press and hold any LunaRise notification, then tap ⚙.' : ''),
                go: web ? 'Send a test call' : 'Done', no: 'Close', app };
        }
        if (kind === 'app-off') return { ic: '🔔', t: 'Allow notifications', p: 'Then friends’ calls ring on your phone and Luna’s reminders arrive even when LunaRise is closed. Tap Allow, then choose <b>Allow</b> on the next question.', go: 'Allow', no: 'Not now' };
        if (kind === 'app-blocked') return { ic: '🔕', t: 'Turn on notifications for LunaRise', p: 'Android is blocking notifications for LunaRise. Tap <b>Open settings</b>, switch on <b>Allow notifications</b>, then come back. Calls and reminders switch on by themselves.', tip: SLOW, go: 'Open settings', no: 'Close' };
        if (kind === 'app-wait') return { ic: '📡', t: 'Connecting notifications…', p: 'Notifications are allowed. LunaRise is now getting this phone’s notification address from Google. Check that you are online and that <b>Google Play services</b> is up to date, then tap Try again.', go: 'Try again', no: 'Close' };
        if (kind === 'prime') return { ic: '🔔', t: 'Allow notifications?', p: 'Then your phone can ring when a friend calls you, Luna can say hi 3 times a day, and you’ll know when a teacher goes live or posts a new lesson. You can switch either off in Settings.', go: 'Allow notifications', no: 'Not now' };
        if (kind === 'denied') return { ic: '🔕', t: 'Notifications are blocked', p: 'Your phone is blocking LunaRise, so calls from friends can’t ring and reminders can’t arrive. Only you can unblock it, and it takes a few seconds:', steps: unblockSteps(), tip: isAndroid() ? SLOW : '', go: 'Check again', no: 'Close' };
        if (kind === 'inapp') return { ic: '🌐', t: 'Open LunaRise in Chrome', p: 'This app’s built-in browser can’t show notifications, so calls and reminders won’t reach you here.',
            steps: ['Tap <b>⋮</b> (or <b>⋯</b>) at the top right.', 'Choose <b>Open in Chrome</b> or <b>Open in browser</b>.', 'In Chrome, tap <b>Allow</b> when LunaRise asks about notifications.'], go: isAndroid() ? 'Open in Chrome' : 'Copy link', no: 'Close', open: isAndroid() };
        if (kind === 'ios') return { ic: '📲', t: 'Add LunaRise to your Home Screen', p: 'iPhone shows notifications only for apps on the Home Screen.',
            steps: ['Open this page in <b>Safari</b>.', 'Tap <b>Share</b> (□↑) → <b>Add to Home Screen</b> → <b>Add</b>.', 'Open LunaRise from the Home Screen and allow notifications.'], go: 'Copy link', no: 'Close' };
        return { ic: '🌐', t: 'Notifications don’t work in this browser', p: 'Open LunaRise in Chrome to get calls and reminders when the site is closed.', go: 'Copy link', no: 'Close' };
    }
    let sheetEl = null, sheetBack = null;
    let ntfDone = null;
    function closeSheet() { if (!sheetEl) return; if (ntfDone) { const d = ntfDone; ntfDone = null; d(); } const el = sheetEl; sheetEl = null; el.classList.remove('in'); setTimeout(() => el.remove(), 300); try { sheetBack && sheetBack.focus(); } catch (e) { } }
    function sheet(kind) {
        if (kind === 'default') kind = 'prime';
        if (kind === 'granted' || kind === 'on') { granted(false); return; }
        const d = sheetData(kind); { const keep = ntfDone; ntfDone = null; closeSheet(); ntfDone = keep; } sheetBack = document.activeElement;
        const ov = document.createElement('div'); ov.className = 'ntf-ov'; ov.dataset.kind = kind;
        ov.innerHTML = '<div class="ntf-sh" role="dialog" aria-modal="true" aria-labelledby="ntf-t"><span class="ntf-ic" aria-hidden="true">' + d.ic + '</span>' +
            '<h3 id="ntf-t">' + d.t + '</h3><p class="ntf-p">' + d.p + '</p>' +
            (d.steps ? '<ol class="ntf-steps">' + d.steps.map(s => '<li>' + s + '</li>').join('') + '</ol>' : '') +
            (d.tip ? '<p class="ntf-tip">' + d.tip + '</p>' : '') +
            (d.app ? '<a class="ntf-app" href="LunaRise.apk" download="LunaRise.apk">⬇ Get the LunaRise app</a>' : '') +
            '<div class="ntf-act"><button type="button" class="ntf-go">' + d.go + '</button><button type="button" class="ntf-no">' + d.no + '</button></div></div>';
        document.body.appendChild(ov); sheetEl = ov;
        if (!ntfDone && window.lrSheetBack) ntfDone = window.lrSheetBack(() => !!sheetEl, () => closeSheet());
        requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('in')));
        const go = ov.querySelector('.ntf-go'); setTimeout(() => { try { go.focus(); } catch (e) { } }, 60);
        ov.addEventListener('click', (e) => { if (e.target === ov) closeSheet(); });
        ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
        ov.querySelector('.ntf-no').addEventListener('click', closeSheet);
        go.addEventListener('click', () => {
            if (kind === 'popup') { if (d.go === 'Send a test call') return testCall(); return closeSheet(); }
            if (kind === 'prime') { closeSheet(); return reqPerm(); }
            if (kind === 'app-off') { closeSheet(); return appAsk(); }
            if (kind === 'app-blocked') { try { LRShell.notifySettings(); } catch (e) { } return closeSheet(); }
            if (kind === 'app-wait') { closeSheet(); return appToken(true); }
            if (kind === 'denied') { const s = nState(); if (s === 'granted') return granted(true); if (s === 'default') { closeSheet(); return reqPerm(); } return toast('Still blocked. Follow the steps above, then come back.'); }
            if (d.open) { location.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end'; return; }
            copyLink();
        });
    }
    function copyLink() {
        const u = location.protocol === 'file:' ? 'https://lunarise-app.github.io/' : new URL('./', location.href).href;
        try { navigator.clipboard.writeText(u).then(() => toast('🔗 Link copied. Paste it in Chrome or Safari.'), () => toast(u)); } catch (e) { toast(u); }
    }
    async function reqPerm() {
        let p = 'default';
        try { p = await Notification.requestPermission(); } catch (e) { }   // called straight from a tap, as browsers require
        lastPerm = p;
        if (p === 'granted') granted(true); else if (p === 'denied') sheet('denied'); else toast('Notifications stay off for now');
    }
    /* the LunaRise app: Android asks "Allow notifications?" once; if the learner said no before, only the phone's settings can change it */
    let appWaitT = 0;
    function appAsk() {
        if (natOk()) return appToken(true);
        try { LRShell.askNotify(); } catch (e) { }
        const t0 = Date.now(); clearInterval(appWaitT);
        appWaitT = setInterval(() => {
            if (natOk()) { clearInterval(appWaitT); return appToken(true); }
            // no question appeared (Android asks only twice): send the learner to the switch in Settings
            if (Date.now() - t0 > 2500 && document.hasFocus()) { clearInterval(appWaitT); paint(); return sheet('app-blocked'); }
        }, 400);
        setTimeout(() => clearInterval(appWaitT), 60000);
    }
    window.__lrNotify = function (ok) { if (ok) { clearInterval(appWaitT); appToken(true); } else { clearInterval(appWaitT); paint(); sheet('app-blocked'); } };
    function appToken(say) {
        if (nat()) return granted(say);
        try { if (LRShell.pushRetry) LRShell.pushRetry(); } catch (e) { }
        const t0 = Date.now(); let tm = setInterval(() => {
            if (nat()) { clearInterval(tm); return granted(say); }
            if (Date.now() - t0 > 12000) { clearInterval(tm); paint(); sheet('app-wait'); }
        }, 500);
    }
    /* allowed: switch on everything the learner has not switched off on purpose */
    let saidOn = 0;
    function granted(say) {
        closeSheet();
        try { if (st().on !== false) enable(false); } catch (e) { }
        try { if (window.CLUB && CLUB.alertsAuto) CLUB.alertsAuto(); } catch (e) { }
        if (say && Date.now() - saidOn > 5000) { saidOn = Date.now(); toast('🔔 Notifications are on'); }
        paint();
    }
    let lastPerm = shell() ? nState() : webOk() ? Notification.permission : '';
    function permCheck() {
        if (shell()) { const p = nState(); if (p === lastPerm) return; if (!/^(on|app-)/.test(lastPerm)) { lastPerm = p; return paint(); } const was = lastPerm; lastPerm = p; if (p === 'on') granted(was !== 'on'); else if (p === 'app-wait' && was === 'app-off') appToken(true); else paint(); return; }
        if (!webOk() || nat()) return;
        const p = Notification.permission; if (p === lastPerm) return;
        const was = lastPerm; lastPerm = p;
        if (p === 'granted') granted(was !== 'granted'); else paint();
    }
    try { if (navigator.permissions) navigator.permissions.query({ name: 'notifications' }).then(s => { s.onchange = permCheck; }).catch(() => { }); } catch (e) { }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') permCheck(); });
    addEventListener('focus', () => permCheck());   // back from the phone's settings
    window.LRNotify = {
        state: nState,
        // from a tap: ask now, or show how to unblock
        ask() { const s = nState(); if (s === 'default') return reqPerm(); if (s === 'app-off') return appAsk(); if (s === 'app-wait') return appToken(true); sheet(s); },
        help() { sheet(nState()); },
        // calls arrive but only show quietly at the top: how to make them pop up (and the app, if it is on the site)
        popup() { const s = nState(); if (s !== 'granted' && s !== 'on') return sheet(s === 'default' ? 'prime' : s); apk().then(() => sheet('popup')); },
        apk, testCall,
        // a gentle one-time explanation; the browser's own question comes only after the learner taps Allow
        prime() {
            const s = nState(), m = lsGet(NLS, {}) || {};
            if (sheetEl || !(s === 'default' || s === 'inapp' || s === 'ios' || s === 'app-off')) return false;
            if ((m.n || 0) >= 4 || Date.now() - (m.t || 0) < (s === 'default' ? 20 : 72) * 3600e3) return false;
            const ob = $('modal-onboarding'); if (ob && !ob.classList.contains('hidden')) return false;
            lsSet(NLS, { n: (m.n || 0) + 1, t: Date.now() }); sheet(s); return true;
        },
        close: closeSheet
    };

    /* ---------- did the learner study today? ---------- */
    let lastInput = 0, sessionSec = 0;
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
    function activeTick() {
        if (document.visibilityState !== 'visible' || Date.now() - lastInput > 90000) return;
        sessionSec += 20;
        const v = lsGet(LSV, {}) || {}, t = dayKey();
        if (v.day !== t) { v.day = t; v.sec = 0; }
        v.sec = (v.sec || 0) + 20; lsSet(LSV, v);
    }
    // a day counts as studied after a lesson, a word lookup, grammar practice, or 3 active minutes in LunaRise
    function lastStudy() {
        const t = dayKey(), was = st().last || ''; let best = was;
        const up = (k) => { if (k && /^\d{4}-\d{2}-\d{2}$/.test(k) && k <= t && k > best) best = k; };
        try { const a = state.user.activity || {}; Object.keys(a).forEach(k => { if (a[k] > 0) up(k); }); } catch (e) { }
        try { const g = localStorage.getItem('lunarise_grammar_last_day'); if (g && g === new Date().toISOString().slice(0, 10)) up(t); else up(g); } catch (e) { }
        try { const s = lsGet('lr_study_timer', null); if (s && s.min > 0 && s.day) up(String(s.day).replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/, (m, y, mo, d) => y + '-' + pad(mo) + '-' + pad(d))); } catch (e) { }
        const v = lsGet(LSV, {}) || {}; if (v.day === t && v.sec >= 180) up(t);
        if (best !== was) keep({ last: best });
        return best;
    }
    function streak() { try { if (typeof pfStats === 'function') return Math.max(0, pfStats().streak | 0); } catch (e) { } return 0; }
    function firstName() { try { const n = String(state.user.name || '').trim().split(/\s+/)[0] || ''; return /^(guest|learner)$/i.test(n) ? '' : n.slice(0, 20); } catch (e) { return ''; } }
    function lang() { try { return state.user.prefs && state.user.prefs.lang === 'ru' ? 'ru' : 'uz'; } catch (e) { return 'uz'; } }
    const ndOn = () => st().nd !== false;                                        // 3 friendly nudges a day (on unless switched off)
    const taOn = () => { try { return JSON.parse(localStorage.getItem('lr_ta')) !== 0; } catch (e) { return true; } };   // teacher alerts
    function savedTeachers() {
        let f = []; try { const u = state.user; f = u && Array.isArray(u.mtFav) ? u.mtFav : (JSON.parse(localStorage.getItem('lr_mtfav')) || []); } catch (e) { }
        return (Array.isArray(f) ? f : []).filter(id => /^y_[\w.-]{2,60}$/.test(id)).map(id => id.slice(2).toLowerCase()).slice(0, 60).sort();
    }
    function profile() { return { tz: Math.max(-720, Math.min(840, -new Date().getTimezoneOffset())), h: hourOf(), d: lastStudy(), st: streak(), n: firstName(), lg: lang(), ...choices(), mf: savedTeachers() }; }
    function choices() {
        const o = {}; if (typeof st().nd === 'boolean') o.nd = st().nd ? 1 : 0;
        try { const t = localStorage.getItem('lr_ta'); if (t != null) o.ta = JSON.parse(t) !== 0 ? 1 : 0; } catch (e) { }
        return o;
    }
    const snap = (p) => JSON.stringify(p);

    /* ---------- Firebase (shared with the Speaking Club) ---------- */
    async function fb() {
        if (typeof window.lrFbBase !== 'function') throw new Error('no firebase');
        const uid = await window.lrFbBase();
        return { uid, db: firebase.database(), TS: firebase.database.ServerValue.TIMESTAMP };
    }
    async function serverCfg(db) { try { return (await db.ref('club/cfg/push').once('value')).val() || null; } catch (e) { return null; } }
    async function webToken(db) {
        const cfg = await serverCfg(db); if (!cfg || !cfg.vapid) return null;
        await window.lrFbMsg();
        await navigator.serviceWorker.register('sw.js', { scope: './' });
        const reg = await navigator.serviceWorker.ready;
        return firebase.messaging().getToken({ vapidKey: cfg.vapid, serviceWorkerRegistration: reg });
    }

    /* ---------- on / off ---------- */
    let busy = false;
    async function enable(ask) {
        if (busy) return false;
        busy = true; paint();
        try {
            const n = nat();
            if (shell() && (!natOk() || !n)) { if (ask) { const k = nState(); setTimeout(() => k === 'app-off' ? appAsk() : appToken(true), 0); } return false; }   // the app: Android's switch first
            if (!n) {
                if (!webOk()) { if (ask) sheet(nState()); return false; }
                let p = Notification.permission;
                if (p === 'default' && ask) { p = await Notification.requestPermission(); lastPerm = p; }   // still inside the tap, as browsers require
                if (p !== 'granted') { if (ask) { if (p === 'denied') sheet('denied'); else toast('Reminders stay off'); } return false; }
            }
            const { uid, db, TS } = await fb();
            const tok = n ? n.tok : await webToken(db);
            if (!tok) { if (ask) toast('Reminders are not set up on the server yet'); return false; }
            const key = (n ? 'a' : 'w') + tokKey(tok), s = st(), p = profile();
            const up = Object.assign({}, p, { on: 1, at: TS });
            if (s.k && s.k !== key && s.uid === uid) up['tk/' + s.k] = null;
            up['tk/' + key] = { t: tok, at: TS, p: n ? 'android' : 'web' };
            await db.ref('rm/' + uid).update(up);
            keep({ on: true, uid, k: key, tokAt: Date.now(), syncAt: Date.now(), snap: snap(p) });
            if (ask) toast('🔔 Reminders are on. See you at ' + fmtH(hourOf()) + '!');
            return true;
        } catch (e) { console.warn('[reminders]', e); if (ask) toast('⚠ Could not turn on reminders. Try again.'); return false; }
        finally { busy = false; paint(); }
    }
    async function disable() {
        keep({ on: false }); paint(); toast('Reminders are off');
        try { const { uid, db, TS } = await fb(); await db.ref('rm/' + uid).update({ on: 0, at: TS }); } catch (e) { }
    }
    function toggle() {
        if (busy) return;
        if (isOn()) return disable();
        const s = nState();
        if (s === 'denied' || s === 'inapp' || s === 'ios' || s === 'unsupported') { paint(); return sheet(s); }   // the phone blocks it: show how to allow
        enable(true);
    }
    function setNudges(on) {
        keep({ nd: !!on }); paint();
        if (on && !isOn()) return enable(true);
        toast(on ? '💛 Luna will say hi 3 times a day' : 'Friendly nudges are off');
        sync(true);
    }
    function setTeach(on) {
        try { localStorage.setItem('lr_ta', on ? '1' : '0'); } catch (e) { }
        try { caches.open('lr-prefs').then(c => c.put('/lr-ta', new Response(JSON.stringify({ on: on ? 1 : 0 })))).catch(() => { }); } catch (e) { }
        try { window.LRLIVE && LRLIVE.paint(); } catch (e) { }
        paint();
        if (on && !isOn()) return enable(true);
        toast(on ? '🔴 You’ll know when a teacher goes live or posts a new lesson' : '🔕 Teacher alerts are off');
        sync(true);
    }
    function setHour(h) {
        h = +h; if (HOURS.indexOf(h) < 0) return;
        keep({ h }); paint();
        if (isOn()) { sync(true); toast('⏰ Reminder time: ' + fmtH(h)); }
    }
    /* keep the profile fresh: right after studying, when leaving the app, and twice a day at least */
    let syncing = false;
    async function sync(force) {
        const s = st(); if (s.on !== true || syncing || !allowed()) return;
        const p = profile(), sp = snap(p);
        if (!force && sp === s.snap && Date.now() - (s.syncAt || 0) < 12 * 3600e3) return;
        syncing = true;
        try {
            const { uid, db, TS } = await fb();
            if (s.uid && s.uid !== uid) { syncing = false; keep({ uid: null, k: null }); return enable(false); }   // signed in with another account
            await db.ref('rm/' + uid).update(Object.assign({}, p, { on: 1, at: TS }));
            keep({ syncAt: Date.now(), snap: sp });
        } catch (e) { } finally { syncing = false; }
    }
    async function test() {
        if (!isOn()) return toast('Turn on reminders first');
        try {
            const { db } = await fb();
            const cfg = await serverCfg(db);
            if (!cfg || !cfg.server) return toast('The reminder server is not set up yet');
            const idToken = await firebase.auth().currentUser.getIdToken();
            const r = await (await fetch(cfg.server, { method: 'POST', body: JSON.stringify({ op: 'rmtest', idToken }) })).json();
            if (!r || !r.ok) return toast('⚠ ' + ((r && r.error) || 'The reminder server did not answer'));
            toast(r.sent ? '✓ Sent. It arrives in a few seconds.' : r.devices ? '⚠ The phone did not take it. Turn reminders off and on again.' : 'No device found. Turn reminders off and on again.');
        } catch (e) { toast('⚠ Could not reach the reminder server'); }
    }

    /* ---------- Settings → Reminders ---------- */
    function hint() {
        if (nat()) return 'One friendly nudge a day, only if you haven’t studied yet';
        if (!webOk()) return isIOS() && !standalone() ? 'iPhone: add LunaRise to the Home Screen first. Tap the switch to see how.' : inApp() ? 'Not in this app’s browser. Tap the switch to see how to open it in Chrome.' : 'This browser can’t show reminders. Try Chrome.';
        if (Notification.permission === 'denied') return 'Blocked by your phone. Tap the switch to see how to allow it.';
        return 'One friendly nudge a day, only if you haven’t studied yet';
    }
    function paint() {
        const sw = $('rm-sw'); if (!sw) return;
        const on = isOn();
        sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on ? 'true' : 'false'); sw.disabled = busy;
        paintEm();
        const sub = $('rm-sub'); if (sub) sub.textContent = busy ? 'Turning on…' : on ? 'On. Luna nudges you at ' + fmtH(hourOf()) + ' on days you haven’t studied.' : hint();
        const sel = $('rm-hour');
        if (sel) { if (!sel.options.length) sel.innerHTML = HOURS.map(h => '<option value="' + h + '">' + fmtH(h) + '</option>').join(''); sel.value = String(hourOf()); }
        [['rm-nd', ndOn()], ['rm-ta', taOn()]].forEach(([id, v]) => { const b = $(id); if (b) { const x = on && v; b.classList.toggle('on', x); b.setAttribute('aria-checked', x ? 'true' : 'false'); b.disabled = busy; } });
        const tb = $('rm-test'); if (tb) tb.disabled = !on || busy;
        const pr = $('rm-pop'); if (pr) pr.hidden = !isAndroid();
    }

    /* ---------- the one-time question on the Hub ---------- */
    let asked = false;
    function maybeAsk() {
        const s = st();
        const ns0 = nState(); if (asked || s.on === true || s.on === false || nat() || ns0 === 'inapp' || ns0 === 'unsupported' || ns0 === 'denied') return; if (ns0 !== 'ios' && (!webOk() || Notification.permission !== 'default')) return;
        if ((s.asks || 0) >= 3 || Date.now() - (s.ask || 0) < 3 * 864e5 || sessionSec < 45) return;
        if ((document.body.dataset.view || 'dashboard') !== 'dashboard') return;
        const ob = $('modal-onboarding'); if (ob && !ob.classList.contains('hidden')) return;
        if (document.querySelector('.pf-drawer.open,.kg.in,.gr-ovl.in,.wv.in,.vx.open,#mu-modal.open')) return;
        ask();
    }
    const EMK = 'lr_em', EMRE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[A-Za-z]{2,24}$/;
    function emailOf(guess) { try { const v = localStorage.getItem(EMK); if (v) return v; if (guess) { const g = state.user && state.user.google && state.user.google.email; return g && EMRE.test(g) ? g : ''; } } catch (e) { } return ''; }
    function saveEmail(v, quiet) {
        v = String(v == null ? (($('rm-em') || {}).value || '') : v).trim().toLowerCase();
        if (!EMRE.test(v)) { toast('Write a real e-mail, like name@gmail.com'); return false; }
        try { localStorage.setItem(EMK, v); } catch (e) { }
        if (!quiet) toast('📧 Saved. News and reminders come to your e-mail too.');
        try { window.lrSrvNow && window.lrSrvNow(); } catch (e) { }
        paintEm(); return true;
    }
    function dropEmail() { try { localStorage.removeItem(EMK); } catch (e) { } const i = $('rm-em'); if (i) i.value = ''; toast('E-mails are off for this device'); try { window.lrSrvNow && window.lrSrvNow(); } catch (e) { } paintEm(); }
    function paintEm() { const i = $('rm-em'), s = $('rm-em-sub'); if (i && document.activeElement !== i) i.value = emailOf(true); if (s) s.textContent = emailOf() ? 'Sending to ' + emailOf() : 'News and reminders by e-mail, nicely written'; }
    function ask() {
        asked = true; keep({ ask: Date.now(), asks: (st().asks || 0) + 1 });
        const IOS0 = nState() === 'ios';
        const el = document.createElement('div');
        el.className = 'rm-ask'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'rm-ask-t');
        el.innerHTML = '<span class="rm-bell" aria-hidden="true">🔔</span><div class="rm-tx"><b id="rm-ask-t">' + (IOS0 ? 'Get LunaRise notifications on your iPhone' : 'Never miss a live lesson') + '</b>' +
            (IOS0 ? '<small>iPhone shows notifications only for apps on the Home Screen. We show you how, it takes 20 seconds. Or get them by e-mail:</small>' : '<small>A warm hello from Luna 3 times a day, plus an alert when your teachers go live or post a new lesson. Add your e-mail and the news and reminders come there too.</small>') +
            '<input id="rm-ask-em" type="email" inputmode="email" autocomplete="email" placeholder="E-mail (optional)" value="' + emailOf(true).replace(/"/g, '') + '" style="width:100%;margin:8px 0 2px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font:inherit;min-width:0">' +
            '<div class="rm-act"><button type="button" class="rm-go">' + (IOS0 ? 'Show me how' : 'Turn on') + '</button><button type="button" class="rm-no">Not now</button></div></div>';
        document.body.appendChild(el);
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
        const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 450); };
        el.querySelector('.rm-go').addEventListener('click', () => { const ei = el.querySelector('#rm-ask-em'); if (ei && ei.value.trim()) saveEmail(ei.value, true); close(); if (nState() === 'ios') sheet('ios'); else enable(true); });
        el.querySelector('.rm-no').addEventListener('click', close);
    }

    /* ---------- opened from a reminder ---------- */
    (function () {
        try {
            const q = new URLSearchParams(location.search);
            if (q.has('remind')) { q.delete('remind'); const rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); }
        } catch (e) { }
    })();
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'lr-remind') { try { navigateTo(e.data.go === 'dictionary' ? 'dictionary' : 'dashboard'); } catch (x) { } } });

    /* ---------- a notification that arrives while LunaRise is open: a soft banner with the LunaRise chime ---------- */
    let chimeEl = null;
    function softChime() {
        try {
            if (!chimeEl) { chimeEl = new Audio(new URL('snd/lr-chime.mp3', document.baseURI).href); chimeEl.volume = 0.55; chimeEl.preload = 'auto'; }
            chimeEl.currentTime = 0;
            const p = chimeEl.play(); if (p && p.catch) p.catch(() => { try { window.LRALERT && LRALERT.chime(); } catch (e) { } });
        } catch (e) { try { window.LRALERT && LRALERT.chime(); } catch (x) { } }
        try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) { }
    }
    const escH = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function banner(d) {
        let stack = $('lr-alerts');
        if (!stack) { stack = document.createElement('div'); stack.id = 'lr-alerts'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
        const live = d.kind === 'live', el = document.createElement('div');
        el.className = 'lra lrp' + (live ? ' live' : ''); el.setAttribute('role', 'status');
        const ic = (String(d.title || '').match(/^\S+/) || ['🌙'])[0], label = d.kind === 'nudge' ? 'LunaRise · Luna' : live ? 'LunaRise · Live' : 'LunaRise · Teachers';
        el.innerHTML = '<button type="button" class="lra-main"><span class="lra-ic" aria-hidden="true">' + escH(ic) + '</span><span class="lra-tx"><span class="lra-top"><b>' + label + '</b><time>now</time></span><strong>' +
            escH(String(d.title || '').replace(/^\S+\s/, '')) + '</strong><span class="lra-body">' + escH(String(d.body || '').replace(/\n/g, ' · ')) + '</span></span></button><button type="button" class="lra-x" aria-label="Dismiss">✕</button>';
        stack.prepend(el);
        while (stack.children.length > 3) stack.lastChild.remove();
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
        const bye = () => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 400); };
        let t = setTimeout(bye, 9000);
        el.addEventListener('pointerenter', () => clearTimeout(t)); el.addEventListener('pointerleave', () => { t = setTimeout(bye, 4000); });
        el.querySelector('.lra-x').onclick = bye;
        el.querySelector('.lra-main').onclick = () => {
            bye();
            if (/^https:\/\/(www\.youtube\.com|youtu\.be|t\.me)\//.test(d.url || '')) { try { window.open(d.url, '_blank', 'noopener'); } catch (e) { } return; }
            try { navigateTo('dashboard'); } catch (e) { }
        };
        let y0 = null; el.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
        el.addEventListener('touchmove', (e) => { if (y0 != null && e.touches[0].clientY - y0 < -24) { y0 = null; bye(); } }, { passive: true });
        softChime();
        if (d.kind !== 'nudge') { try { window.LRLIVE && LRLIVE.load(true); } catch (e) { } }
    }
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { const m = e.data; if (m && m.type === 'lr-push') banner(m); });

    /* ---------- start ---------- */
    function watchPanel() {
        const p = document.querySelector('[data-panel="settings"]'); if (!p) return;
        new MutationObserver(() => { if (!p.classList.contains('hidden')) paint(); }).observe(p, { attributes: true, attributeFilter: ['class'] });
    }
    function boot() {
        watchPanel(); paint();
        setInterval(activeTick, 20000);
        setInterval(() => { if (document.visibilityState === 'visible') { sync(false); maybeAsk(); } }, 30000);
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(false); else paint(); });
        const s = st(), n = nat();
        if (s.on === false || !allowed()) return;
        // reminders are on by default once notifications are allowed (the app, or a browser that already said yes)
        const stale = n ? ('a' + tokKey(n.tok)) !== s.k : Date.now() - (s.tokAt || 0) > 24 * 3600e3;
        if (s.on !== true || stale) enable(false); else sync(false);
    }
    window.LRRemind = { email: saveEmail, noEmail: dropEmail, toggle, hour: setHour, nudges: setNudges, teach: setTeach, banner, test, paint, enable, sync, get on() { return isOn(); } };
    const go = () => setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 50)))(boot, { timeout: 3000 }), 4000);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();
