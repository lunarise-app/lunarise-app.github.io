/* ===== LunaRise visit log: how often and when each learner opens LunaRise, from where (country, region, city),
   on which device, and how they arrived. Kept on this device and copied into the learner's own account record
   (acct/<uid>), which only the owner reads through the LunaRise server. No IP address and no exact coordinates
   are stored: only the country, region and city a free geolocation service reports for the network.
   Also asks learners who signed up before the Woman / Man question existed, once, in a small sheet. ===== */
(function () {
    'use strict';
    if (window.LRVT) return;
    var D = document, KEY = 'lr_vt', GKEY = 'lr_geo2', GAP = 30 * 60000, TICK = 15000;
    var LS = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    };
    var str = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n); };
    var dayKey = function (t) { var d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
    function load() { var v = null; try { v = JSON.parse(LS.get(KEY) || 'null'); } catch (e) { } return v && typeof v === 'object' ? v : {}; }
    var V = load();
    V.n = +V.n || 0; V.sec = +V.sec || 0; V.d = +V.d || 0; V.log = Array.isArray(V.log) ? V.log : [];
    V.hr = Array.isArray(V.hr) && V.hr.length === 24 ? V.hr : new Array(24).fill(0);
    V.wd = Array.isArray(V.wd) && V.wd.length === 7 ? V.wd : new Array(7).fill(0);
    function persist() { LS.set(KEY, JSON.stringify(V)); }

    /* ---------- how this visit arrived ---------- */
    function source() {
        try {
            var q = new URLSearchParams(location.search), utm = q.get('utm_source') || q.get('ref') || q.get('src');
            var r = D.referrer || '';
            if (/^android-app:\/\//.test(r) || sessionStorage.getItem('lr_app') === '1') return 'Android app';
            if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return 'Installed app';
            if (utm) return str(utm, 30).replace(/[^\w .\-]/g, '').replace(/^[\-.\s]+/, '') || 'Link';
            if (q.get('promo')) return 'Promo link';
            if (q.get('class')) return 'Class link';
            if (r) { var h = new URL(r).hostname.replace(/^www\./, ''); if (h && h !== location.hostname) return str(/google\./.test(h) ? 'Google' : /t\.me|telegram/.test(h) ? 'Telegram' : /instagram/.test(h) ? 'Instagram' : /facebook|fb\./.test(h) ? 'Facebook' : /youtube/.test(h) ? 'YouTube' : /yandex/.test(h) ? 'Yandex' : h, 40); }
        } catch (e) { }
        return 'Direct';
    }

    /* ---------- sessions: a new visit after 30 minutes away ---------- */
    var cur = null, hiddenAt = 0;
    function startVisit() {
        var t = Date.now(), d = new Date(t), src = source();
        cur = [t, 0, src];
        V.n++; if (!V.f) V.f = t; V.l = t;
        if (!V.fs) { V.fs = src; try { var r = D.referrer && new URL(D.referrer).hostname; if (r && r !== location.hostname) V.ref = str(r, 60); } catch (e) { } }
        V.ls = src;
        V.hr[d.getHours()]++; V.wd[(d.getDay() + 6) % 7]++;
        var dk = dayKey(t); if (V.dk !== dk) { V.dk = dk; V.d++; }
        V.log.push(cur); if (V.log.length > 40) V.log = V.log.slice(-40);
        persist();
    }
    function tick() {
        if (D.hidden || !cur) return;
        cur[1] += TICK / 1000; V.sec += TICK / 1000; V.l = Date.now(); persist();
    }
    D.addEventListener('visibilitychange', function () {
        if (D.hidden) { hiddenAt = Date.now(); persist(); return; }
        if (hiddenAt && Date.now() - hiddenAt > GAP) startVisit();
        hiddenAt = 0;
    });

    /* ---------- device ---------- */
    var HE = null;
    function maker(md) {
        md = String(md || '');
        return /^SM-|^GT-|Galaxy/i.test(md) ? 'Samsung' : /^(Redmi|M2\d|2\d{3}[A-Z0-9]{4,}|POCO|Mi )/i.test(md) ? 'Xiaomi' : /^Pixel/i.test(md) ? 'Google' : /^(CPH|RMX)/i.test(md) ? (/^RMX/i.test(md) ? 'Realme' : 'Oppo') : /^V2\d{3}/i.test(md) ? 'Vivo' : /^(TECNO|Infinix|itel)/i.test(md) ? md.split(/[ -]/)[0] : /^(HUAWEI|[A-Z]{3}-[A-Z]?L\d)/i.test(md) ? 'Huawei' : /^Nokia/i.test(md) ? 'Nokia' : /^moto/i.test(md) ? 'Motorola' : /^(ONEPLUS|[A-Z]{2}\d{4})$/i.test(md) ? 'OnePlus' : '';
    }
    function device() {
        var ua = navigator.userAgent || '', o = {}, m;
        if (/iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1) { o.os = 'iPadOS'; o.ty = 'tablet'; o.mk = 'Apple'; o.md = 'iPad'; }
        else if (/iPhone/.test(ua)) { o.os = 'iOS'; o.ty = 'phone'; o.mk = 'Apple'; o.md = 'iPhone'; }
        else if (/iPad/.test(ua)) { o.os = 'iPadOS'; o.ty = 'tablet'; o.mk = 'Apple'; o.md = 'iPad'; }
        else if (/Android/.test(ua)) { o.os = 'Android'; o.ty = /Mobile/.test(ua) ? 'phone' : 'tablet'; m = ua.match(/Android [\d.]+; (?:[a-z]{2}[-_][a-z]{2}; )?([^;)]+?)(?: Build|\))/i); if (m && !/^K$/.test(m[1])) o.md = m[1].trim(); }
        else if (/Windows/.test(ua)) { o.os = 'Windows'; o.ty = 'computer'; }
        else if (/Mac OS X/.test(ua)) { o.os = 'macOS'; o.ty = 'computer'; o.mk = 'Apple'; o.md = 'Mac'; }
        else if (/CrOS/.test(ua)) { o.os = 'ChromeOS'; o.ty = 'computer'; }
        else if (/Linux/.test(ua)) { o.os = 'Linux'; o.ty = 'computer'; }
        else { o.os = 'Other'; o.ty = 'computer'; }
        if ((m = ua.match(/(?:iPhone|CPU) OS (\d+)[_.](\d+)/))) o.osv = m[1] + '.' + m[2];
        else if ((m = ua.match(/Android ([\d.]+)/))) o.osv = m[1];
        else if ((m = ua.match(/Mac OS X (\d+)[_.](\d+)/))) o.osv = m[1] + '.' + m[2];
        else if (/Windows NT 10/.test(ua)) o.osv = '10/11';
        var b = /YaBrowser\/([\d]+)/.exec(ua) ? ['Yandex', RegExp.$1] : /SamsungBrowser\/([\d]+)/.exec(ua) ? ['Samsung Internet', RegExp.$1] : /OPR\/([\d]+)|Opera/.exec(ua) ? ['Opera', RegExp.$1] : /Edg\w*\/([\d]+)/.exec(ua) ? ['Edge', RegExp.$1] : /Firefox\/([\d]+)|FxiOS\/([\d]+)/.exec(ua) ? ['Firefox', RegExp.$1 || RegExp.$2] : /CriOS\/([\d]+)/.exec(ua) ? ['Chrome', RegExp.$1] : /Chrome\/([\d]+)/.exec(ua) ? ['Chrome', RegExp.$1] : /Version\/([\d]+).*Safari/.exec(ua) ? ['Safari', RegExp.$1] : ['Other', ''];
        o.br = b[0]; if (b[1]) o.brv = b[1];
        if (/; wv\)/.test(ua)) o.br += ' (in-app)';
        if (HE) { if (HE.model) o.md = str(HE.model, 40); if (HE.platformVersion && o.os === 'Windows') o.osv = +HE.platformVersion.split('.')[0] >= 13 ? '11' : '10'; else if (HE.platformVersion && o.os === 'Android') o.osv = HE.platformVersion; }
        if (o.md && !o.mk) o.mk = maker(o.md);
        o.sw = Math.round(screen.width || 0); o.sh = Math.round(screen.height || 0); o.dpr = Math.round((devicePixelRatio || 1) * 10) / 10;
        o.lg = str(navigator.language || '', 12);
        if (navigator.deviceMemory) o.mem = navigator.deviceMemory; if (navigator.hardwareConcurrency) o.cpu = navigator.hardwareConcurrency;
        try { o.app = (sessionStorage.getItem('lr_app') === '1' || /^android-app:/.test(D.referrer)) ? 'android' : matchMedia('(display-mode: standalone)').matches ? 'installed' : 'web'; } catch (e) { o.app = 'web'; }
        try { o.tz = str(Intl.DateTimeFormat().resolvedOptions().timeZone, 40); } catch (e) { }
        Object.keys(o).forEach(function (k) { if (typeof o[k] === 'string') o[k] = str(o[k], 40); });
        return o;
    }
    try { if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then(function (h) { HE = h; }, function () { }); } catch (e) { }

    /* ---------- place: country, region, city (refreshed every 12 hours) ---------- */
    function geoGet() { try { return JSON.parse(LS.get(GKEY) || 'null'); } catch (e) { return null; } }
    function fetchJ(u, ms) { var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 6000); return fetch(u, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }); }
    function geoSave(g) {
        var old = geoGet() || {}, pl = Array.isArray(old.pl) ? old.pl : [], now = Date.now();
        g.t = now;
        if (g.cc) { var k = [g.ci || '', g.rg || '', g.cc].join('|'), hit = pl.filter(function (p) { return p[0] === k; })[0]; if (hit) hit[2] = now; else pl.push([k, now, now]); pl.sort(function (a, b) { return b[2] - a[2]; }); }
        g.pl = pl.slice(0, 6); LS.set(GKEY, JSON.stringify(g));
    }
    function geo(force) {
        var g = geoGet(); if (!force && g && g.t && Date.now() - g.t < 12 * 36e5) return;
        if (!navigator.onLine || /[?&]introT=/.test(location.search)) return;
        var who = function (o) { return fetchJ('https://ipwho.is/?fields=success,country,country_code,region,city,timezone').then(function (w) { return w && w.success ? norm({ cc: w.country_code, co: w.country, rg: w.region, ci: w.city, tz: w.timezone && w.timezone.id }) : o; }, function () { return o; }); };
        var norm = function (o) { return { cc: str(o.cc, 2).toUpperCase(), co: str(o.co, 50), rg: str(o.rg, 60), ci: str(o.ci, 60), tz: str(o.tz, 40) }; };
        fetchJ('https://get.geojs.io/v1/ip/geo.json').then(function (j) {
            var o = norm({ cc: j.country_code, co: j.country, rg: j.region, ci: j.city, tz: j.timezone });
            if (o.cc && o.rg && o.ci) return o;
            return who(o);
        }, function () { return who(null); }).then(function (o) { if (o && /^[A-Z]{2}$/.test(o.cc)) geoSave(o); }).catch(function () { });
    }

    /* ---------- what goes into the account record ---------- */
    function rec() {
        var o = {}, u = {}; try { u = state.user || {}; } catch (e) { }
        if (u.gender === 'female' || u.gender === 'male') o.sx = u.gender === 'female' ? 'f' : 'm';
        o.vs = { n: V.n, f: V.f || 0, l: V.l || 0, sec: Math.round(V.sec), d: V.d, hr: V.hr.slice(), wd: V.wd.slice(), log: V.log.slice(-30).map(function (x) { return [x[0], Math.round(x[1]), str(x[2], 30)]; }) };
        var g = geoGet(); if (g && g.cc) o.geo = { cc: g.cc, co: g.co || '', rg: g.rg || '', ci: g.ci || '', tz: g.tz || '', t: g.t || 0, pl: (g.pl || []).map(function (p) { var a = String(p[0]).split('|'); return [a[0] || '', a[1] || '', a[2] || '', p[1], p[2]]; }) };
        o.dvc = device();
        o.src = { f: V.fs || '', l: V.ls || '' }; if (V.ref) o.src.ref = V.ref;
        return o;
    }

    /* ---------- one question for learners who signed up before it existed ---------- */
    function registered() { try { return typeof lrRegistered === 'function' ? !!lrRegistered() : !!(state.user && state.user.registered); } catch (e) { return false; } }
    function busy() {
        var H = D.documentElement;
        if (/o3-open|lrc-full|lt-full|dz-full|a4-open|ax-open|lr-banned/.test(H.className)) return true;
        if (D.querySelector('#modal-onboarding:not(.hidden), .lrn.in, #lr-ctlmsg, #adm4, #ax5, .modal-backdrop-x:not(.hidden)')) return true;
        /* ask only on the Hub with nothing over it: never in the middle of a lesson, quiz, book or game */
        var hub = D.getElementById('view-dashboard'); if (!hub || hub.classList.contains('hidden')) return true;
        var e = D.elementFromPoint(innerWidth / 2, innerHeight * .45);
        for (; e && e !== D.body && e !== H; e = e.parentElement) { var cs = getComputedStyle(e); if (cs.position === 'fixed' && (parseInt(cs.zIndex, 10) || 0) >= 50 && !e.classList.contains('n2-bot')) return true; }
        return false;
    }
    function askSex() {
        var u; try { u = state.user; } catch (e) { return; }
        if (!u || !registered() || u.gender === 'female' || u.gender === 'male') return;
        var a = +LS.get('lr_sx_ask') || 0, n = +LS.get('lr_sx_n') || 0; if (n >= 3 || Date.now() - a < 5 * 864e5) return;
        if (busy() || D.hidden) { setTimeout(askSex, 60000); return; }
        LS.set('lr_sx_ask', String(Date.now())); LS.set('lr_sx_n', String(n + 1));
        if (!D.getElementById('lr-sx-css')) { var st = D.createElement('style'); st.id = 'lr-sx-css'; st.textContent = '#lr-sx{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;padding:16px;background:rgba(6,8,20,.42);opacity:0;transition:opacity .3s}#lr-sx.in{opacity:1}#lr-sx .c{width:min(420px,100%);padding:22px;border-radius:28px;color:#f3f5ff;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.22);box-shadow:0 30px 80px -20px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.35);-webkit-backdrop-filter:blur(26px) saturate(170%);backdrop-filter:blur(26px) saturate(170%);transform:translateY(30px);transition:transform .45s cubic-bezier(.2,.9,.2,1);font-family:Outfit,system-ui,sans-serif}#lr-sx.in .c{transform:none}#lr-sx h3{margin:0 0 4px;font-size:20px}#lr-sx p{margin:0 0 16px;color:#c7cbe6;font-size:14px;line-height:1.45}#lr-sx .r{display:flex;gap:10px}#lr-sx .b{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 10px;border-radius:20px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font:600 16px Outfit,system-ui,sans-serif;cursor:pointer;transition:transform .15s,background .2s}#lr-sx .b:active{transform:scale(.96)}#lr-sx .b:hover{background:rgba(255,255,255,.16)}#lr-sx .b svg{width:34px;height:34px;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#lr-sx .x{display:block;margin:12px auto 0;background:none;border:0;color:#aab0d4;font:500 13.5px Outfit,system-ui,sans-serif;cursor:pointer;padding:6px 12px}@media (min-width:700px){#lr-sx{align-items:center}}@media (prefers-reduced-motion:reduce){#lr-sx,#lr-sx .c{transition:none}}'; D.head.appendChild(st); }
        var el = D.createElement('div'); el.id = 'lr-sx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lr-sx-h');
        el.innerHTML = '<div class="c"><h3 id="lr-sx-h">One quick question</h3><p>Are you a woman or a man? It helps us build LunaRise for the people who use it.</p><div class="r"><button type="button" class="b" data-v="female"><svg viewBox="0 0 24 24" stroke="#ffb3d1" aria-hidden="true"><circle cx="12" cy="9" r="5.2"/><path d="M12 14.2V21M8.8 18h6.4"/></svg>Woman</button><button type="button" class="b" data-v="male"><svg viewBox="0 0 24 24" stroke="#9fd0ff" aria-hidden="true"><circle cx="10" cy="14" r="5.2"/><path d="M13.7 10.3L20 4M15 4h5v5"/></svg>Man</button></div><button type="button" class="x" data-v="">Not now</button></div>';
        var bye = function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 320); };
        el.addEventListener('click', function (e) {
            var b = e.target.closest('[data-v]'); if (!b) { if (e.target === el) bye(); return; }
            var v = b.getAttribute('data-v');
            if (v) { try { state.user.gender = v; state.user.genderAt = Date.now(); pfSave(); } catch (x) { } try { window.LRAcct && LRAcct.push(); } catch (x) { } try { showToast('Thank you!'); } catch (x) { } }
            bye();
        });
        D.body.appendChild(el); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
        var f = el.querySelector('.b'); if (f && matchMedia('(pointer:fine)').matches) f.focus();
    }

    function start() {
        if (/[?&]introT=/.test(location.search)) return;
        var lg = V.log[V.log.length - 1];
        if (lg && V.l && Date.now() - V.l < GAP) cur = lg; else startVisit();
        setInterval(tick, TICK);
        setTimeout(function () { geo(false); }, 4000);
        setInterval(function () { if (!D.hidden) geo(false); }, 30 * 60000);
        setTimeout(askSex, 45000);
    }
    window.LRVT = { rec: rec, geo: geo, device: device, _v: function () { return V; }, ask: askSex };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
