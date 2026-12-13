
/* LunaRise install bar
   Every visit in a browser shows a slim bar at the very top that offers the LunaRise app; inside the app it never shows.
   Tapping Install:
   - Android, LunaRise.apk is on the site: the app file downloads and a short guide shows the three taps that install it
   - the browser is ready to install (Chrome, Edge): its own one-tap install window
   - anything else (iPhone, Samsung Internet, Telegram's browser...): step-by-step help for exactly that browser
   When the LunaRise app is already on the phone the bar offers Open instead. The cross hides it until the next visit. */
(function () {
    'use strict';
    if (window.__lrIB) return; window.__lrIB = 1;
    var D = document, H = D.documentElement, UA = navigator.userAgent || '';
    var PKG = 'io.github.lunariseapp', HOST = location.host || 'lunarise-app.github.io';
    var BASEP = location.pathname.replace(/[^/]*$/, '') || '/';      // the folder the site lives in (/ or /LunaRise/)
    var IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    /* Android tablets open sites in "desktop" mode, so their browser says Linux instead of Android: a touch screen with no mouse gives them away */
    var COARSE = (function () { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; } })();
    var UAD = (navigator.userAgentData && navigator.userAgentData.platform) || '';
    var AND = /Android/i.test(UA) || /Android/i.test(UAD) || (!IOS && /Linux|X11/.test(UA) && !/CrOS/.test(UA) && (navigator.maxTouchPoints > 1 || (navigator.maxTouchPoints > 0 && COARSE)));
    var DESKTOP_MODE = AND && !/Android/i.test(UA);    // an Android tablet showing sites in "Desktop site" mode
    var SAMSUNG = /SamsungBrowser/i.test(UA);
    var INAPP = /Telegram|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|Snapchat|musical_ly|BytedanceWebview|; wv\)/i.test(UA) || (IOS && !/Safari\//.test(UA) && !/CriOS|FxiOS|EdgiOS/.test(UA));
    var IOS_OTHER = IOS && /CriOS|FxiOS|EdgiOS/.test(UA);
    var MOBILE = AND || IOS || /Mobi/i.test(UA);
    var FIREFOX = !MOBILE && /Firefox\//.test(UA);
    var SAFARI_MAC = !MOBILE && /Macintosh/.test(UA) && /Safari\//.test(UA) && !/Chrome|Chromium|Edg\//.test(UA);
    var SS = {
        get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
    };
    function appMode() {
        try {
            var q = new URLSearchParams(location.search);
            if (/^(app|twa)$/.test(q.get('source') || '') || /^android-app:\/\/(io\.github\.lunariseapp|uz\.lunarise\.app)/.test(D.referrer)) { SS.set('lr_app', '1'); return true; }
            if (SS.get('lr_app') === '1' || navigator.standalone === true) return true;
            return ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; });
        } catch (e) { return false; }
    }
    if (appMode() || window.top !== window.self || /[?&]noib\b/.test(location.search)) return;

    var I = function (d, sw) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    var SVG = {
        x: I('<path d="M6 6l12 12M18 6 6 18"/>', 2.2),
        dl: I('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', 2.3),
        open: I('<path d="M14 5h5v5M19 5l-8.5 8.5M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>', 2.1),
        share: I('<path d="M12 3.5v11M8.5 7 12 3.5 15.5 7M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7a1.5 1.5 0 0 0-1.5-1.5H16"/>', 1.9),
        dots: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg>',
        hdots: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
        menu: I('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>', 2.1),
        pc: I('<rect x="3" y="4.5" width="18" height="12" rx="1.8"/><path d="M8.5 20h7M12 7.5v5.5M9.6 10.8 12 13.2l2.4-2.4"/>', 1.9),
        compass: I('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>', 1.8)
    };
    var K = function (svg) { return '<span class="ib-k">' + svg + '</span>'; };
    var twaUrl = 'intent://' + HOST + BASEP + '?source=app#Intent;scheme=https;package=' + PKG + ';end';
    var chromeUrl = 'intent://' + HOST + location.pathname + '?ib=1#Intent;scheme=https;package=com.android.chrome;end';

    var bip = window.__lrBip || null;   // the browser's own install window, kept from the moment the browser offered it
    var apk = null;                     // is LunaRise.apk on the site? null = still checking
    var rel = '';                       // 'twa' = the LunaRise Android app is installed, 'web' = added to the home screen
    var bar = null, sheet = null, sheetKind = '', lastFocus = null;

    function grab(e) { if (e && e.preventDefault) e.preventDefault(); bip = window.__lrBip = (e && e.prompt ? e : window.__lrBip) || bip; paint();
        if (sheet && sheetKind.indexOf('inapp') < 0 && sheetKind !== 'apk') {
            var act = navigator.userActivation ? navigator.userActivation.isActive : false;
            if (bip && Date.now() < waitT && act) return native();
            waitT = 0; renderSheet(sheetKind);
        } }
    var waitT = 0;
    window.addEventListener('beforeinstallprompt', grab);
    D.addEventListener('lr-bip', function () { grab(null); });
    window.addEventListener('appinstalled', function () { bip = window.__lrBip = null; rel = 'web'; closeSheet(); done('LunaRise is on your home screen now'); });

    var apkP = (!AND || window.__lrApk !== true) ? Promise.resolve(apk = false) :
        fetch('LunaRise.apk', { method: 'HEAD', cache: 'no-store' })
            .then(function (r) { apk = r.ok && !/text\/html/i.test(r.headers.get('content-type') || ''); })
            .catch(function () { apk = false; })
            .then(function () { paint(); return apk; });
    if (navigator.getInstalledRelatedApps) {
        try {
            navigator.getInstalledRelatedApps().then(function (list) {
                (list || []).forEach(function (a) { if (a && a.platform === 'play' && a.id === PKG) rel = 'twa'; else if (a && a.platform === 'webapp' && !rel) rel = 'web'; });
                paint();
            }).catch(function () { });
        } catch (e) { }
    }

    /* ---------- the bar ---------- */
    function copy() {
        // s: the line under the title on wide screens, ss: the shorter one a phone has room for
        if (rel === 'twa') return { t: 'LunaRise app', s: 'Already on this phone. Open it for full-screen calls', ss: 'Already on this phone', b: 'Open', i: 'open', href: twaUrl };
        if (rel === 'web') return { t: 'LunaRise app', s: 'Already on your home screen: open it from there', ss: 'Already on your home screen', b: '' };
        if (INAPP) return AND ? { t: 'Get the LunaRise app', s: 'Open this page in Chrome to install it', ss: 'Install it from Chrome', b: 'Open in Chrome', i: 'open', href: chromeUrl }
            : { t: 'Get the LunaRise app', s: 'Open this page in Safari to install it', ss: 'Install it from Safari', b: 'How to', i: 'open' };
        if (!MOBILE) return { t: 'Install LunaRise', s: 'Its own window and a desktop icon on this computer', ss: 'Its own window on this computer', b: 'Install', i: 'dl' };
        return apk ? { t: 'LunaRise app', s: 'Full-screen calls and reminders on your phone', ss: 'Calls ring full screen', b: 'Install', i: 'dl' }
            : { t: 'LunaRise app', s: 'Free. Opens full screen from your home screen', ss: 'Free. Opens full screen', b: 'Install', i: 'dl' };
    }
    function paint() {
        if (!bar) return;
        var c = copy(), go = bar.querySelector('.ib-go');
        bar.querySelector('.ib-t').textContent = c.t;
        bar.querySelector('.ib-sl').textContent = c.s;
        bar.querySelector('.ib-ss').textContent = c.ss || c.s;
        go.hidden = !c.b;
        go.querySelector('span').textContent = c.b || '';
        go.querySelector('i').innerHTML = c.i ? SVG[c.i] : '';
        go.setAttribute('href', c.href || '#');
        go.setAttribute('aria-label', c.b === 'Install' ? 'Install the LunaRise app' : (c.b || ''));
    }
    function build() {
        if (bar || SS.get('lr_ib_x') === '1' || !D.body) return;
        bar = D.createElement('div');
        bar.id = 'lr-ib'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'LunaRise app');
        bar.innerHTML = '<div class="ib-wrap"><div class="ib-pad"><div class="ib-in">' +
            '<button type="button" class="ib-x" aria-label="Hide until the next visit">' + SVG.x + '</button>' +
            '<img class="ib-ic" src="icon-192.png?v=7" alt="" width="40" height="40" decoding="async">' +
            '<div class="ib-tx"><b class="ib-t"></b><span class="ib-s"><span class="ib-sl"></span><span class="ib-ss"></span></span></div>' +
            '<a class="ib-go" role="button" href="#"><i aria-hidden="true"></i><span></span></a></div></div></div>';
        var hd = D.querySelector('body > header.sticky') || D.querySelector('header.sticky');
        if (hd && hd.parentNode) hd.parentNode.insertBefore(bar, hd); else D.body.insertBefore(bar, D.body.firstChild);
        bar.querySelector('.ib-x').addEventListener('click', hide);
        bar.querySelector('.ib-go').addEventListener('click', go);
        paint();
        whenIntroDone(function () {
            requestAnimationFrame(function () { requestAnimationFrame(function () { bar && bar.classList.add('on'); }); });
            if (/[?&]ib=1\b/.test(location.search)) {
                bar.classList.add('hi');
                try { var u = new URL(location.href); u.searchParams.delete('ib'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { }
            }
        });
    }
    function whenIntroDone(fn) {
        if (!H.classList.contains('lr-intro-on')) return setTimeout(fn, 150);
        var mo = new MutationObserver(function () { if (!H.classList.contains('lr-intro-on')) { mo.disconnect(); setTimeout(fn, 350); } });
        mo.observe(H, { attributes: true, attributeFilter: ['class'] });
    }
    function hide() {
        SS.set('lr_ib_x', '1');
        if (!bar) return;
        var b = bar; bar = null;
        b.classList.remove('on');
        setTimeout(function () { b.remove(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520);
    }
    function done(msg) { toast(msg); hide(); }
    function toast(m) {
        if (typeof window.showToast === 'function') { try { window.showToast(m); return; } catch (e) { } }
        var t = D.createElement('div'); t.className = 'ib-toast'; t.setAttribute('role', 'status'); t.textContent = m; D.body.appendChild(t);
        requestAnimationFrame(function () { t.classList.add('on'); });
        setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 300); }, 3200);
    }

    /* ---------- Install ---------- */
    function guideKind() {
        if (INAPP) return IOS ? 'inapp-ios' : 'inapp';
        if (IOS) return IOS_OTHER ? 'ios-other' : 'ios';
        if (AND) return SAMSUNG ? 'samsung' : 'android';
        if (FIREFOX) return 'firefox';
        if (SAFARI_MAC) return 'safari-mac';
        return 'desktop';
    }
    function go(e) {
        var c = copy();
        if (c.href) return;                                  // Open / Open in Chrome: the link itself opens the app or Chrome
        if (e) e.preventDefault();
        if (INAPP) return openSheet(guideKind());
        if (AND && apk === null) { apkP.then(function () { go(null); }); return; }
        if (AND && apk) { download(); return openSheet('apk'); }
        if (bip) return native();
        var k = guideKind();
        waitT = /^(android|samsung|desktop)$/.test(k) ? Date.now() + 4500 : 0;   // Chrome may still be getting its install window ready
        openSheet(k);
        if (waitT) setTimeout(function () { if (sheet && waitT) { waitT = 0; var w = sheet.querySelector('.ibs-wait'); if (w) w.remove(); } }, 4600);
    }
    function native() {
        var ev = bip; bip = window.__lrBip = null;
        closeSheet();
        try { ev.prompt(); } catch (x) { return openSheet(guideKind()); }
        Promise.resolve(ev.userChoice).then(function (c) {
            if (c && c.outcome === 'accepted') done('Installing LunaRise. Its icon appears on your home screen in a moment');
            else paint();
        }).catch(function () { });
    }
    function download() {
        var a = D.createElement('a'); a.href = 'LunaRise.apk'; a.download = 'LunaRise.apk'; a.style.display = 'none';
        D.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
    }

    /* ---------- the help sheet ---------- */
    function guide(kind) {
        var tail = 'LunaRise appears on your home screen.';
        switch (kind) {
            case 'apk': return {
                h: 'LunaRise is downloading', p: 'Three taps and the app is on your phone.',
                steps: ['If Chrome asks, tap <b>Download anyway</b>. When it finishes, tap <b>Open</b>, or open <b>LunaRise.apk</b> from <b>Downloads</b>.',
                    'If the phone asks, tap <b>Settings</b>, turn on <b>Allow from this source</b>, then go back.',
                    'Tap <b>Install</b>, then <b>Open</b>. ' + tail],
                note: 'A warning about an app from outside Play Store is normal for this file: tap <b>More details</b>, then <b>Install anyway</b>.'
            };
            case 'android': return {
                h: 'Install LunaRise', p: 'Add LunaRise to your home screen in three taps.',
                steps: ['Tap ' + K(SVG.dots) + ' at the top right of Chrome (the arrow shows where).', 'Tap <b>Install app</b> (on some phones: <b>Add to Home screen</b>).', 'Tap <b>Install</b>. ' + tail],
                note: DESKTOP_MODE ? 'Chrome says the app can’t be installed? This tablet shows sites in desktop mode: tap ' + K(SVG.dots) + ', turn off <b>Desktop site</b>, then tap <b>Install</b> again.' : ''
            };
            case 'samsung': return {
                h: 'Install LunaRise', p: 'Add LunaRise to your home screen in three taps.',
                steps: ['Tap ' + K(SVG.menu) + ' at the bottom right.', 'Tap <b>Add page to</b>, then <b>Home screen</b>.', 'Tap <b>Add</b>. ' + tail]
            };
            case 'ios': return {
                h: 'Install LunaRise', p: 'Add the app to your iPhone in three taps.',
                steps: ['Tap ' + K(SVG.hdots) + ' at the bottom right of Safari, then ' + K(SVG.share) + ' <b>Share</b>. (Older iPhones: ' + K(SVG.share) + ' in the middle at the bottom; iPad: at the top.)', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Keep <b>Open as Web App</b> switched on, then tap <b>Add</b>. Open LunaRise from your home screen: you are already signed in.']
            };
            case 'ios-other': return {
                h: 'Install LunaRise', p: 'Add the app to your iPhone in three taps.',
                steps: ['Tap ' + K(SVG.share) + ' <b>Share</b> in the address bar.', 'Tap <b>Add to Home Screen</b>. Not in the list? Open this page in <b>Safari</b> and do the same there.', 'Tap <b>Add</b>, then open LunaRise from your home screen.']
            };
            case 'inapp': return {
                h: 'Open LunaRise in Chrome', p: 'Telegram, Instagram and similar apps open links in their own small browser, which cannot install apps.',
                steps: ['Tap <b>Open in Chrome</b> below, or tap ' + K(SVG.dots) + ' and choose <b>Open in Chrome</b> (or <b>Open in browser</b>).', 'In Chrome, tap <b>Install</b> on the bar at the top.']
            };
            case 'inapp-ios': return {
                h: 'Open LunaRise in Safari', p: 'Telegram, Instagram and similar apps open links in their own small browser, which cannot install apps.',
                steps: ['Tap ' + K(SVG.hdots) + ' or ' + K(SVG.compass) + ' in this app.', 'Choose <b>Open in Safari</b> (or <b>Open in browser</b>).', 'In Safari, tap <b>Install</b> on the bar at the top.']
            };
            case 'firefox': return {
                h: 'Install LunaRise', p: 'Firefox cannot install websites as apps.',
                steps: ['Open <b>' + HOST + '</b> in <b>Chrome</b> or <b>Edge</b>.', 'Click <b>Install</b> on the bar at the top.'],
                note: 'On your phone, open <b>' + HOST + '</b> and tap <b>Install</b> at the top.'
            };
            case 'safari-mac': return {
                h: 'Install LunaRise', p: 'Put LunaRise in your Dock in two clicks.',
                steps: ['In the menu bar choose <b>File</b>, then <b>Add to Dock</b>.', 'Click <b>Add</b>. LunaRise opens from the Dock in its own window.']
            };
            default: return {
                h: 'Install LunaRise', p: 'LunaRise gets its own window and a desktop icon.',
                steps: ['Click ' + K(SVG.pc) + ' at the right end of the address bar.', 'Click <b>Install</b>.'],
                note: 'No icon there? Open the browser menu ' + K(SVG.dots) + ', then <b>Cast, save and share</b>, then <b>Install page as app</b>. On your phone, open <b>' + HOST + '</b> and tap <b>Install</b> at the top.'
            };
        }
    }
    var DEMO = { android: 'and', samsung: 'sam', ios: 'ios', 'ios-other': 'ios', desktop: 'pc' };
    var ARROW = { android: 'tr', desktop: 'tr' };
    function demo(kind) {
        var k = DEMO[kind]; if (!k) return '';
        var ic = '<img src="icon-192.png?v=7" alt="" width="22" height="22">';
        var url = '<span class="ibd-url"><i></i>' + HOST + '</span>';
        var bar = k === 'and' ? '<div class="ibd-bar">' + url + '<span class="ibd-b ibd-t1">' + SVG.dots + '</span></div>'
            : k === 'pc' ? '<div class="ibd-bar">' + url + '<span class="ibd-b ibd-t1">' + SVG.pc + '</span><span class="ibd-b">' + SVG.dots + '</span></div>'
            : k === 'ios' ? '<div class="ibd-bar bot"><span class="ibd-b">‹</span>' + url + '<span class="ibd-b ibd-t1">' + SVG.hdots + '</span></div>'
            : '<div class="ibd-bar bot"><span class="ibd-b">‹</span><span class="ibd-b">›</span><span class="ibd-b">⌂</span><span class="ibd-b">▢</span><span class="ibd-b ibd-t1">' + SVG.menu + '</span></div>';
        var items = k === 'and' ? ['New tab', 'Bookmarks', '<b class="ibd-hit">' + SVG.dl + 'Install app</b>', 'Settings']
            : k === 'ios' ? ['Copy', 'Add to Favourites', '<b class="ibd-hit">⊞ Add to Home Screen</b>']
            : k === 'sam' ? ['Bookmarks', '<b class="ibd-hit">＋ Add page to › Home screen</b>', 'Settings'] : [];
        var menu = items.length ? '<div class="ibd-menu">' + items.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' : '';
        var ok = k === 'ios' ? 'Add' : k === 'sam' ? 'Add' : 'Install';
        var dlg = '<div class="ibd-dlg">' + (k === 'ios' ? '<div class="ibd-dh"><span>Cancel</span><b class="ibd-ok">Add</b></div><div class="ibd-dr">' + ic + '<b>LunaRise</b></div>'
            : '<div class="ibd-dr">' + ic + '<div><b>' + (k === 'sam' ? 'Add to Home screen?' : 'Install app?') + '</b><small>LunaRise</small></div></div><div class="ibd-dbt"><span>Cancel</span><b class="ibd-ok">' + ok + '</b></div>') + '</div>';
        return '<div class="ibd ibd-' + k + '" aria-hidden="true"><div class="ibd-page"><i></i><i></i><i></i></div>' + bar + menu + dlg +
            '<div class="ibd-home">' + ic.replace('22', '40').replace('22', '40') + '<span>LunaRise</span></div><i class="ibd-f"></i></div>';
    }
    /* the finger goes exactly to each button in the picture, whatever the screen size */
    function aim(card) {
        var d = card.querySelector('.ibd'); if (!d) return;
        var r = d.getBoundingClientRect(); if (!r.width) return;
        var c = function (sel, n) { var e = d.querySelector(sel); if (!e) return; var b = e.getBoundingClientRect(); d.style.setProperty('--f' + n + 'x', (b.left - r.left + b.width / 2) + 'px'); d.style.setProperty('--f' + n + 'y', (b.top - r.top + b.height / 2) + 'px'); };
        c('.ibd-t1', 1); c(d.querySelector('.ibd-hit') ? '.ibd-hit' : '.ibd-t1', 2); c('.ibd-ok', 3);
    }
    var arrow = null;
    function showArrow(kind) {
        if (arrow) { arrow.remove(); arrow = null; }
        H.classList.remove('ib-arrow');
        var a = ARROW[kind]; if (!a || bip) return;
        H.classList.add('ib-arrow');
        arrow = D.createElement('div'); arrow.id = 'lr-iba'; arrow.className = a; arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/></svg><span>' + (kind === 'desktop' ? 'Install icon' : 'Tap ⋮ here') + '</span>';
        D.body.appendChild(arrow);
    }
    function renderSheet(kind) {
        sheetKind = kind;
        var g = guide(kind), act = '';
        if (kind === 'apk') {
            act += '<a class="ibs-b sec" href="LunaRise.apk" download="LunaRise.apk">' + SVG.dl + 'Download again</a>';
            if (bip) act += '<button type="button" class="ibs-b txt" data-a="native">No download? Add a lighter version instead</button>';
        } else if (kind === 'inapp') act += '<a class="ibs-b pri" href="' + chromeUrl + '">' + SVG.open + 'Open in Chrome</a>';
        else if (bip) act += '<button type="button" class="ibs-b pri" data-a="native">' + SVG.dl + 'Install now</button>';
        act += '<button type="button" class="ibs-b ' + (act ? 'txt' : 'sec') + '" data-a="close">Got it</button>';
        var card = sheet.querySelector('.ibs-card');
        var one = bip && kind !== 'apk' && kind.indexOf('inapp') < 0;
        if (one) { g = { h: 'Install LunaRise', p: 'One tap: your browser asks, you tap <b>Install</b>. The icon appears on your home screen.', steps: [] }; act = '<button type="button" class="ibs-b pri big" data-a="native">' + SVG.dl + 'Install now</button><button type="button" class="ibs-b txt" data-a="close">Not now</button>'; }
        card.innerHTML = '<i class="ibs-grab" aria-hidden="true"></i><button type="button" class="ibs-x" data-a="close" aria-label="Close">' + SVG.x + '</button>' +
            '<div class="ibs-top"><img class="ibs-ic" src="icon-192.png?v=7" alt="" width="54" height="54"><div><h3 id="ibs-h">' + g.h + '</h3><p class="ibs-p">' + g.p + '</p></div></div>' +
            (waitT && !one ? '<p class="ibs-wait" role="status"><i></i>Getting one-tap install ready…</p>' : '') +
            (one ? '' : demo(kind)) +
            '<ol class="ibs-steps">' + g.steps.map(function (s, i) { return '<li><span class="ibs-n" aria-hidden="true">' + (i + 1) + '</span><span>' + s + '</span></li>'; }).join('') + '</ol>' +
            (g.note ? '<p class="ibs-note">' + g.note + '</p>' : '') + '<div class="ibs-act">' + act + '</div>';
        if (!g.steps.length) { var ol = card.querySelector('.ibs-steps'); if (ol) ol.remove(); }
        requestAnimationFrame(function () { aim(card); });
        if (sheet) { if (one && arrow) { arrow.remove(); arrow = null; H.classList.remove('ib-arrow'); } else if (!one && !arrow) showArrow(kind); }
    }
    function openSheet(kind) {
        try { if (IOS && window.LRACCT) LRACCT.tag(); } catch (e) { }
        if (!sheet) {
            lastFocus = D.activeElement;
            sheet = D.createElement('div'); sheet.id = 'lr-ibs';
            sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'ibs-h');
            sheet.innerHTML = '<div class="ibs-bd" data-a="close"></div><div class="ibs-card"></div>';
            sheet.addEventListener('click', function (e) {
                var t = e.target.closest('[data-a]'); if (!t) return;
                if (t.getAttribute('data-a') === 'close') closeSheet();
                else if (t.getAttribute('data-a') === 'native' && bip) native();
            });
            D.body.appendChild(sheet);
            D.addEventListener('keydown', onKey);
            requestAnimationFrame(function () { requestAnimationFrame(function () { sheet && sheet.classList.add('on'); }); });
        }
        renderSheet(kind);
        var f = sheet.querySelector('.ibs-b.pri') || sheet.querySelector('.ibs-b'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { }
        setTimeout(function () { if (sheet) aim(sheet.querySelector('.ibs-card')); }, 450);
    }
    function onKey(e) { if (e.key === 'Escape') closeSheet(); }
    function closeSheet() {
        if (!sheet) return;
        var s = sheet; sheet = null; sheetKind = ''; waitT = 0;
        try { window.LRACCT && LRACCT.untag(); } catch (e) { }
        if (arrow) { arrow.remove(); arrow = null; } H.classList.remove('ib-arrow');
        D.removeEventListener('keydown', onKey);
        s.classList.remove('on');
        setTimeout(function () { s.remove(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
        if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { }
    }

    /* the browser offers its own install window only when a service worker looks after the site, so register it for every visitor */
    function swUp() {
        if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
        navigator.serviceWorker.getRegistration('./').then(function (r) { if (!r) return navigator.serviceWorker.register('sw.js', { scope: './' }); }).catch(function () { });
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(swUp, 300); }); else setTimeout(swUp, 300);

    window.lrInstall = { open: function () { go(null); }, state: function () { return { bip: !!bip, apk: apk, rel: rel, kind: guideKind(), bar: !!bar }; } };
    if (D.body) build(); else D.addEventListener('DOMContentLoaded', build);
})();
