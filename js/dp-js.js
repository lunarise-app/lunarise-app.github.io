/* ================= Daily Task (Daily Path): core =================
   Home card with live weather, background study timer, floating timer chip,
   centre "time's up" sheet, and a lazy loader for the full path app (dp-app.js + dp-data.js). */
(function () {
    'use strict';
    var D = document, W = window;
    var VER = '1';
    function $(id) { return D.getElementById(id); }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var NOU = {};
    function U() { try { return (typeof state !== 'undefined' && state && state.user) ? state.user : NOU; } catch (e) { return NOU; } }
    function today() { try { return dayKey(); } catch (e) { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } }
    function save() { try { if (typeof pfSave === 'function') pfSave(); } catch (e) { } }
    function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

    /* ---------- state ---------- */
    function S() {
        var u = U();
        if (!u.dp || typeof u.dp !== 'object') u.dp = {};
        var s = u.dp;
        if (typeof s.seen !== 'string') s.seen = '';
        if (!s.days || typeof s.days !== 'object') s.days = {};
        s.xp = +s.xp || 0; s.coins = +s.coins || 0; s.streak = +s.streak || 0; s.cyc = +s.cyc || 0;
        return s;
    }
    function day(k) {
        var s = S(), key = k || today();
        if (!s.days[key]) {
            s.days[key] = { min: 0, used: 0, path: [], done: {}, chest: {}, over: 0 };
            /* keep 40 days of history */
            var ks = Object.keys(s.days).sort(); while (ks.length > 40) delete s.days[ks.shift()];
        }
        var d = s.days[key]; if (!d.done) d.done = {}; if (!d.chest) d.chest = {}; if (!Array.isArray(d.path)) d.path = [];
        d.used = +d.used || 0; d.min = +d.min || 0;
        Object.keys(d.done).forEach(function (k) { var r = d.done[k]; if (!r || typeof r !== 'object') { delete d.done[k]; return; } r.x = +r.x || 0; r.c = +r.c || 0; r.s = Math.max(1, Math.min(3, +r.s || 1)); r.sc = +r.sc || 0; });
        Object.keys(d.chest).forEach(function (k) { d.chest[k] = +d.chest[k] || 0; });
        d.path = d.path.filter(function (x) { return typeof x === 'string'; });
        return d;
    }
    function left() { var d = day(); return d.min ? Math.max(0, d.min * 60 - d.used) : 0; }
    function active() { var d = day(); return !!(d.min && !d.over); }
    function doneN(d) { d = d || day(); return d.path.filter(function (id) { return d.done[id]; }).length; }
    function fmt(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); }

    /* streak: a day counts when at least one task was finished */
    function streakCalc() {
        var s = S(), n = 0, dt = new Date();
        for (var i = 0; i < 400; i++) {
            var k = (function (x) { try { return dayKey(x); } catch (e) { return x.toISOString().slice(0, 10); } })(dt);
            var r = s.days[k];
            if (r && Object.keys(r.done || {}).length) n++;
            else if (i > 0) break;
            dt.setDate(dt.getDate() - 1);
        }
        s.streak = n; return n;
    }

    /* ---------- background timer ---------- */
    var lastTick = 0, saveAt = 0, tickT = null;
    function tick() {
        var now = Date.now(), dt = lastTick ? (now - lastTick) / 1000 : 1; lastTick = now;
        if (D.visibilityState !== 'visible') return;
        var d = day();
        if (!d.min || d.over || !d.run) { paintChip(); return; }
        d.used += Math.min(dt, 3); /* a frozen tab never adds a big jump */
        if (d.used >= d.min * 60) { d.used = d.min * 60; d.over = 1; d.end = Date.now(); save(); timeUp(); }
        else if (now - saveAt > 15000) { saveAt = now; save(); }
        paintChip(); paintCardTimer();
        try { if (W.LRDP_APP && LRDP_APP.onTick) LRDP_APP.onTick(left(), d); } catch (e) { }
    }
    function startTimer() { if (!tickT) { lastTick = Date.now(); tickT = setInterval(tick, 1000); } }
    D.addEventListener('visibilitychange', function () { lastTick = Date.now(); if (D.visibilityState === 'hidden') save(); else { rollover(); paintCard(); } });

    var curDay = today();
    function rollover() { var t = today(); if (t !== curDay) { curDay = t; hideEnd(); paintCard(); paintChip(); try { if (W.LRDP_APP && LRDP_APP.isOpen()) LRDP_APP.refresh(); } catch (e) { } } }
    setInterval(rollover, 30000);

    /* ---------- weather ---------- */
    var WX = { d: null, busy: 0, err: 0 };
    var WMO = { 0: ['Clear sky', '☀️', '🌙'], 1: ['Mainly clear', '🌤️', '🌙'], 2: ['Partly cloudy', '⛅', '☁️'], 3: ['Overcast', '☁️', '☁️'], 45: ['Fog', '🌫️', '🌫️'], 48: ['Icy fog', '🌫️', '🌫️'], 51: ['Light drizzle', '🌦️', '🌧️'], 53: ['Drizzle', '🌦️', '🌧️'], 55: ['Heavy drizzle', '🌧️', '🌧️'], 56: ['Freezing drizzle', '🌧️', '🌧️'], 57: ['Freezing drizzle', '🌧️', '🌧️'], 61: ['Light rain', '🌦️', '🌧️'], 63: ['Rain', '🌧️', '🌧️'], 65: ['Heavy rain', '🌧️', '🌧️'], 66: ['Freezing rain', '🌧️', '🌧️'], 67: ['Freezing rain', '🌧️', '🌧️'], 71: ['Light snow', '🌨️', '🌨️'], 73: ['Snow', '❄️', '❄️'], 75: ['Heavy snow', '❄️', '❄️'], 77: ['Snow grains', '🌨️', '🌨️'], 80: ['Rain showers', '🌦️', '🌧️'], 81: ['Rain showers', '🌧️', '🌧️'], 82: ['Violent showers', '⛈️', '⛈️'], 85: ['Snow showers', '🌨️', '🌨️'], 86: ['Heavy snow showers', '❄️', '❄️'], 95: ['Thunderstorm', '⛈️', '⛈️'], 96: ['Thunderstorm with hail', '⛈️', '⛈️'], 99: ['Thunderstorm with hail', '⛈️', '⛈️'] };
    function kind(code, isDay) {
        if (code >= 95) return 'storm'; if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
        if (code >= 51) return 'rain'; if (code === 45 || code === 48) return 'fog'; if (code >= 2) return 'cloud';
        return isDay ? 'sun' : 'night';
    }
    function tzCity() { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; var c = z.split('/').pop().replace(/_/g, ' '); return c && !/UTC|GMT/i.test(c) ? c : ''; } catch (e) { return ''; } }
    function place() {
        var s = S(); if (s.city && s.city.n && isFinite(s.city.lat) && isFinite(s.city.lon)) return { n: s.city.n, lat: s.city.lat, lon: s.city.lon, fixed: 1 };
        var g = jg('lr_geo2', null); var c = (g && g.ci) || tzCity() || 'Tashkent';
        return { n: c, co: g && g.co };
    }
    function timeout(ms) { var c = new AbortController(); setTimeout(function () { c.abort(); }, ms); return c.signal; }
    async function geocode(name) {
        var key = 'lr_dp_geo', c = jg(key, {});
        if (c[name] && Date.now() - c[name].t < 30 * 864e5) return c[name];
        var r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=' + encodeURIComponent(name), { signal: timeout(8000) });
        var j = await r.json(); var x = j && j.results && j.results[0]; if (!x) throw new Error('nogeo');
        c[name] = { lat: x.latitude, lon: x.longitude, n: x.name, co: x.country, tz: x.timezone, t: Date.now() };
        var ks = Object.keys(c); if (ks.length > 12) delete c[ks[0]];
        jset(key, c); return c[name];
    }
    async function fetchWx(force) {
        var cached = jg('lr_dp_wx', null), p = place();
        if (!force && cached && cached.q === p.n && Date.now() - cached.t < 10 * 60000) { WX.d = cached; setTimeout(paintWx, 0); return cached; }
        if (WX.busy) return WX.d; WX.busy = 1;
        try {
            var out = null;
            try {
                var g = p.fixed ? p : await geocode(p.n);
                var r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + g.lat + '&longitude=' + g.lon + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day,precipitation&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=2&timezone=auto', { signal: timeout(9000) });
                if (!r.ok) throw new Error('om' + r.status);
                var j = await r.json(), c = j.current;
                out = { q: p.n, n: g.n || p.n, co: g.co || p.co || '', t: Date.now(), temp: c.temperature_2m, feel: c.apparent_temperature, code: c.weather_code, wind: c.wind_speed_10m, hum: c.relative_humidity_2m, day: c.is_day === 1, tz: j.timezone, off: j.utc_offset_seconds, hi: j.daily && j.daily.temperature_2m_max[0], lo: j.daily && j.daily.temperature_2m_min[0], tmr: j.daily && { hi: j.daily.temperature_2m_max[1], lo: j.daily.temperature_2m_min[1], code: j.daily.weather_code[1] }, src: 'Open-Meteo' };
            } catch (e1) {
                var r2 = await fetch('https://wttr.in/' + encodeURIComponent(p.fixed && isFinite(p.lat) && isFinite(p.lon) ? (+p.lat).toFixed(2) + ',' + (+p.lon).toFixed(2) : p.n) + '?format=j1', { signal: timeout(9000) });
                var j2 = await r2.json(), c2 = j2.current_condition[0], w0 = j2.weather && j2.weather[0], w1 = j2.weather && j2.weather[1];
                var wc = +c2.weatherCode, code = wc === 113 ? 0 : wc === 116 ? 2 : (wc === 119 || wc === 122) ? 3 : (wc === 143 || wc === 248 || wc === 260) ? 45 : (wc >= 386) ? 95 : (/snow|sleet|ice|blizzard/i.test(c2.weatherDesc[0].value)) ? 73 : (/rain|drizzle|shower/i.test(c2.weatherDesc[0].value)) ? 63 : 2;
                var hr = new Date().getHours();
                out = { q: p.n, n: p.n, co: p.co || '', t: Date.now(), temp: +c2.temp_C, feel: +c2.FeelsLikeC, code: code, wind: +c2.windspeedKmph, hum: +c2.humidity, day: hr >= 6 && hr < 19, hi: w0 && +w0.maxtempC, lo: w0 && +w0.mintempC, tmr: w1 && { hi: +w1.maxtempC, lo: +w1.mintempC, code: code }, src: 'wttr.in' };
            }
            if (place().n !== p.n) { WX.busy = 0; return fetchWx(true); }
            WX.d = out; WX.err = 0; jset('lr_dp_wx', out); return out;
        } catch (e) { WX.err = 1; if (cached) WX.d = cached; return WX.d; }
        finally { WX.busy = 0; paintWx(); }
    }
    function wxInfo(d) {
        d = d || WX.d; if (!d) return null;
        var m = WMO[d.code] || ['Weather', '🌡️', '🌡️'];
        return { label: m[0], ic: d.day ? m[1] : m[2], kind: kind(d.code, d.day), temp: Math.round(d.temp), feel: Math.round(d.feel), wind: Math.round(d.wind), hum: Math.round(d.hum), city: d.n, co: d.co, hi: d.hi != null ? Math.round(d.hi) : null, lo: d.lo != null ? Math.round(d.lo) : null, tmr: d.tmr, age: Math.round((Date.now() - d.t) / 60000), off: d.off, src: d.src };
    }
    function cityTime(off) {
        var n = new Date(); if (off == null) return n.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        var t = new Date(n.getTime() + n.getTimezoneOffset() * 60000 + off * 1000); return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    }

    /* ---------- CSS ---------- */
    function css() {
        if ($('dp-core-css')) return;
        var st = D.createElement('style'); st.id = 'dp-core-css';
        st.textContent = [
            '#pf-dmenu #dp-card{margin:4px 0 14px;border-radius:22px;padding:16px 14px 14px}#pf-dmenu #dp-card h2{font-size:19px}#pf-dmenu #dp-card .dpc-wx{min-height:64px}#pf-dmenu #dp-card .dpc-wx .tp{font-size:28px}#pf-dmenu #dp-card .dpc-wx .ic{font-size:30px}#pf-dmenu #dp-card .dpc-pill{font-size:11px;padding:6px 9px}#pf-dmenu #dp-card .dpc-go{padding:13px 14px;font-size:15px}' +
            '#dp-card{position:relative;margin:14px 0;border-radius:28px;padding:18px 18px 16px;color:#f2f4ff;background:radial-gradient(120% 90% at 100% 0%,rgba(88,101,242,.28),transparent 60%),radial-gradient(90% 80% at 0% 100%,rgba(20,184,166,.18),transparent 60%),linear-gradient(160deg,#141a35,#0b0f22);border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden;font-family:inherit}',
            '#dp-card *{box-sizing:border-box}',
            '#dp-card .dpc-top{display:block}',
            '#dp-card .dpc-k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:#9aa6ff;display:flex;align-items:center;gap:6px}',
            '#dp-card .dpc-k i{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:dpPulse 2s infinite}',
            '#dp-card h2{margin:6px 0 2px;font-size:22px;line-height:1.15;font-weight:900;letter-spacing:-.01em}',
            '#dp-card .dpc-sub{font-size:13px;color:#aab3d6;margin:0}',
            '#dp-card .dpc-wx{display:grid!important;grid-template-columns:auto auto 1fr;align-items:center;column-gap:10px;width:100%;margin:14px 0 0;min-height:74px;border-radius:20px;padding:10px 14px;text-align:left;border:1px solid rgba(255,255,255,.14);background:var(--wxg,linear-gradient(150deg,#2b3a78,#151b3a));box-shadow:inset 0 1px 0 rgba(255,255,255,.18);cursor:pointer;color:#fff;font:inherit;position:relative;overflow:hidden}',
            '#dp-card .dpc-wx .ic{font-size:36px;line-height:1;display:inline-block;animation:dpFloat 4s ease-in-out infinite;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}',
            '#dp-card .dpc-wx .ic{grid-row:1/3}#dp-card .dpc-wx .tp{grid-row:1/3;font-size:34px;font-weight:900;letter-spacing:-.02em;line-height:1}#dp-card .dpc-wx .tx{min-width:0;grid-row:1/3}',
            '#dp-card .dpc-wx .ln{display:block;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:44px}',
            '#dp-card .dpc-wx .sm{display:block;font-size:10.5px;opacity:.78;margin-top:2px;white-space:nowrap}',
            '#dp-card .dpc-wx .lv{position:absolute;top:8px;right:9px;font-size:9px;font-weight:900;letter-spacing:.08em;display:flex;align-items:center;gap:4px;opacity:.9}',
            '#dp-card .dpc-wx .lv:before{content:"";width:6px;height:6px;border-radius:50%;background:#4ade80;animation:dpPulse 2s infinite}',
            '#dp-card .dpc-wx.sk{min-height:88px;background:linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.12),rgba(255,255,255,.06));background-size:200% 100%;animation:dpShim 1.4s linear infinite}',
            '#dp-card .dpc-path{display:flex;align-items:center;gap:6px;margin:16px 0 12px;flex-wrap:wrap}',
            '#dp-card .dpc-n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;background:#283055;box-shadow:inset 0 -3px 0 rgba(0,0,0,.35);color:#8b93b8;font-weight:900}',
            '#dp-card .dpc-n.ok{background:linear-gradient(180deg,#ffd54a,#f59e0b);color:#5b3300;box-shadow:inset 0 -3px 0 #b45309}',
            '#dp-card .dpc-n.cur{background:linear-gradient(180deg,#8b9bff,#5865f2);color:#fff;box-shadow:inset 0 -3px 0 #3b44b8,0 0 0 4px rgba(88,101,242,.25);animation:dpBob 1.6s ease-in-out infinite}',
            '#dp-card .dpc-n.ch{border-radius:8px;background:#3a2a12;color:#f5b342}',
            '#dp-card .dpc-row{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}',
            '#dp-card .dpc-pill{font-size:12px;font-weight:800;padding:7px 10px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);display:flex;align-items:center;gap:6px}',
            '#dp-card .dpc-go{width:100%;border:0;border-radius:18px;padding:15px 16px;font:inherit;font-size:16px;font-weight:900;letter-spacing:.02em;color:#fff;background:linear-gradient(180deg,#7c8cff,#5865f2);box-shadow:0 5px 0 #3b44b8,0 14px 28px -10px rgba(88,101,242,.8);cursor:pointer;transition:transform .08s,box-shadow .08s;text-transform:uppercase}',
            '#dp-card .dpc-go:active{transform:translateY(4px);box-shadow:0 1px 0 #3b44b8,0 6px 14px -8px rgba(88,101,242,.8)}',
            '#dp-card .dpc-go.done{background:linear-gradient(180deg,#3b4366,#2a3150);box-shadow:0 5px 0 #1c2140;color:#c9cff0}',
            '#dp-card .dpc-mas{position:absolute;right:-8px;bottom:58px;width:64px;height:64px;opacity:.95;pointer-events:none}',
            '#dp-chip{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translate(-50%,160px);z-index:9050;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:999px;background:rgba(14,18,40,.92);border:1px solid rgba(255,255,255,.14);color:#fff;font:800 13px/1 system-ui,sans-serif;box-shadow:0 10px 30px -10px rgba(0,0,0,.7);cursor:pointer;transition:transform .35s cubic-bezier(.2,.9,.3,1.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}',
            '#dp-chip.on{transform:translate(-50%,0)}#dp-chip svg{display:block}#dp-chip small{font-weight:700;color:#aab3d6;font-size:11px}',
            '#dp-chip.low{border-color:rgba(251,113,133,.6)}#dp-chip.low b{color:#fda4af}',
            '#dp-end{position:fixed;inset:0;z-index:9800;display:none;align-items:center;justify-content:center;padding:22px;background:rgba(5,7,18,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:system-ui,sans-serif}',
            '#dp-end.on{display:flex;animation:dpFade .25s ease}',
            '#dp-end .in{width:min(380px,100%);border-radius:30px;padding:26px 22px 20px;text-align:center;color:#f2f4ff;background:radial-gradient(120% 80% at 50% 0%,rgba(124,140,255,.35),transparent 60%),linear-gradient(170deg,#1a2147,#0c1028);border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px -20px rgba(0,0,0,.8);animation:dpPop .45s cubic-bezier(.2,.9,.3,1.3)}',
            '#dp-end h3{margin:10px 0 6px;font-size:24px;font-weight:900}#dp-end p{margin:0 0 16px;color:#c3c9ea;font-size:14.5px;line-height:1.45}',
            '#dp-end .st{display:flex;gap:8px;justify-content:center;margin:0 0 18px}#dp-end .st div{flex:1;border-radius:16px;padding:10px 6px;background:rgba(255,255,255,.07)}#dp-end .st b{display:block;font-size:20px}#dp-end .st small{font-size:11px;color:#aab3d6}',
            '#dp-end button{width:100%;border:0;border-radius:16px;padding:14px;font:900 15px/1 system-ui,sans-serif;color:#fff;background:linear-gradient(180deg,#7c8cff,#5865f2);box-shadow:0 5px 0 #3b44b8;cursor:pointer;text-transform:uppercase;letter-spacing:.03em}',
            '#dp-end button:active{transform:translateY(4px);box-shadow:0 1px 0 #3b44b8}#dp-end .ghost{margin-top:10px;background:transparent;box-shadow:none;color:#aab3d6;text-transform:none;font-weight:700}',
            '#dp-city{position:fixed;inset:0;z-index:9850;display:none;align-items:flex-end;justify-content:center;background:rgba(5,7,18,.6);font-family:system-ui,sans-serif}#dp-city.on{display:flex}',
            '#dp-city .in{width:min(480px,100%);border-radius:26px 26px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));background:#121733;color:#fff;border:1px solid rgba(255,255,255,.12);animation:dpUp .3s ease}',
            '#dp-city input{width:100%;padding:13px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:#0b0f24;color:#fff;font:600 15px system-ui;outline:none;box-shadow:none!important}',
            '#dp-city .ls button{display:block;width:100%;text-align:left;padding:12px 10px;border:0;border-bottom:1px solid rgba(255,255,255,.07);background:none;color:#e6e9ff;font:600 14px system-ui;cursor:pointer}',
            '@keyframes dpPulse{0%{box-shadow:0 0 0 0 rgba(74,222,128,.55)}70%{box-shadow:0 0 0 7px rgba(74,222,128,0)}100%{box-shadow:0 0 0 0 rgba(74,222,128,0)}}',
            '@keyframes dpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes dpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
            '@keyframes dpShim{to{background-position:-200% 0}}@keyframes dpFade{from{opacity:0}}@keyframes dpPop{from{transform:scale(.8);opacity:0}}@keyframes dpUp{from{transform:translateY(40px);opacity:0}}',
            '@media(prefers-reduced-motion:reduce){#dp-card *,#dp-chip,#dp-end *{animation:none!important}}'
        ].join('\n');
        D.head.appendChild(st);
    }
    var WXG = { sun: 'linear-gradient(150deg,#f59e0b,#ef4444 120%)', night: 'linear-gradient(150deg,#1e2a6b,#0b1033)', cloud: 'linear-gradient(150deg,#64748b,#334155)', rain: 'linear-gradient(150deg,#2563eb,#1e3a8a)', snow: 'linear-gradient(150deg,#7dd3fc,#3b82f6)', storm: 'linear-gradient(150deg,#4c1d95,#1e1b4b)', fog: 'linear-gradient(150deg,#94a3b8,#475569)' };

    /* Luna mascot: an original crescent-moon character (SVG) */
    function mascot(mood) {
        var mouth = mood === 'sad' ? '<path d="M27 44q5-4 10 0" stroke="#3b2a6b" stroke-width="2.6" fill="none" stroke-linecap="round"/>' : mood === 'wow' ? '<ellipse cx="32" cy="43" rx="3.4" ry="4" fill="#3b2a6b"/>' : '<path d="M26 41q6 6 12 0" stroke="#3b2a6b" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
        var eyes = mood === 'sad' ? '<path d="M22 33q3 2 6 0M36 33q3 2 6 0" stroke="#3b2a6b" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : '<circle cx="25" cy="32" r="3.2" fill="#3b2a6b"/><circle cx="39" cy="32" r="3.2" fill="#3b2a6b"/><circle cx="26" cy="31" r="1" fill="#fff"/><circle cx="40" cy="31" r="1" fill="#fff"/>';
        return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="dpm' + mood + '" cx="35%" cy="30%"><stop offset="0" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffd86b"/><stop offset="1" stop-color="#f5a524"/></radialGradient></defs><circle cx="32" cy="34" r="24" fill="url(#dpm' + mood + ')"/><circle cx="20" cy="39" r="3.4" fill="#ff9db5" opacity=".7"/><circle cx="44" cy="39" r="3.4" fill="#ff9db5" opacity=".7"/>' + eyes + mouth + '<path d="M50 8l1.6 3.6 3.9.4-3 2.6.9 3.8-3.4-2-3.4 2 .9-3.8-3-2.6 3.9-.4z" fill="#fff3a6"/></svg>';
    }

    /* ---------- Home card ---------- */
    /* the Daily Task card lives in the menu dashboard (the ☰ drawer), not on the Hub */
    function host() { var o = D.getElementById('dp-card'); if (o) o.remove(); return null; }   /* the Daily Task card was removed from the menu at the learner's request */
    function ensureCard() {
        var v = host(); if (!v) return null;
        var c = $('dp-card');
        if (!c) { c = D.createElement('section'); c.id = 'dp-card'; c.className = 'dp-in-menu'; c.setAttribute('aria-label', 'Daily Task'); }
        var after = v.querySelector('#pf-dpro') || v.querySelector('.pf-duser');
        if (after) { if (after.nextSibling !== c) v.insertBefore(c, after.nextSibling); }
        else if (c.parentNode !== v) v.insertBefore(c, v.firstChild);
        return c;
    }
    function wxHTML() {
        var w = wxInfo();
        if (!w && WX.err) return '<button class="dpc-wx" data-dpc="city" aria-label="Weather is offline. Tap to choose your city"><span class="ic">🌍</span><span class="tp" style="font-size:20px">—</span><span class="tx"><span class="ln">Weather is offline</span><span class="sm">' + esc(place().n) + ' · tap to try again or change city</span><span class="sm" data-dpc-clock>🕒 ' + cityTime(null) + '</span></span></button>';
        if (!w) return '<button class="dpc-wx sk" data-dpc="city" aria-label="Weather loading"></button>';
        return '<button class="dpc-wx" data-dpc="city" style="--wxg:' + WXG[w.kind] + '" aria-label="Weather in ' + esc(w.city) + ': ' + w.temp + ' degrees, ' + esc(w.label) + '. Tap to change city"><span class="lv">LIVE</span><span class="ic">' + w.ic + '</span><span class="tp">' + w.temp + '°</span><span class="tx"><span class="ln">' + esc(w.label) + ' · ' + esc(w.city) + '</span><span class="sm">Feels ' + w.feel + '° · 💨 ' + w.wind + ' km/h · 💧 ' + w.hum + '%</span><span class="sm" data-dpc-clock>🕒 ' + cityTime(w.off) + (w.hi != null ? ' · ↑' + w.hi + '° ↓' + w.lo + '°' : '') + '</span></span></button>';
    }
    function paintCard() {
        css();
        var c = ensureCard(); if (!c) return;
        var d = day(), n = d.path.length, dn = doneN(d), s = S();
        var title, sub, btn, cls = '';
        if (d.over) { title = 'Great work today!'; sub = 'You studied ' + d.min + ' min. Come back tomorrow for a new path.'; btn = 'See today’s map'; cls = ' done'; }
        else if (!d.min) { title = 'Your quest map'; sub = '500 one-of-a-kind tasks. Choose your time and play.'; btn = 'Start'; }
        else if (n && dn >= n) { title = 'Path complete! 🎉'; sub = fmt(left()) + ' left · play a bonus round'; btn = 'Bonus round'; }
        else { title = 'Keep going!'; sub = dn + ' of ' + n + ' tasks · ' + fmt(left()) + ' left'; btn = dn ? 'Continue' : 'Start'; }
        var dots = '';
        if (n) {
            d.path.forEach(function (id, i) { var ok = d.done[id], cur = !ok && (i === 0 || d.done[d.path[i - 1]]); dots += '<span class="dpc-n' + (ok ? ' ok' : cur ? ' cur' : '') + '">' + (ok ? '✓' : cur ? '★' : '') + '</span>'; if ((i + 1) % 3 === 0 && i < n - 1) dots += '<span class="dpc-n ch">🎁</span>'; });
            dots += '<span class="dpc-n ch">🏆</span>';
        } else for (var i = 0; i < 7; i++) dots += '<span class="dpc-n' + (i === 0 ? ' cur' : '') + '">' + (i === 0 ? '★' : i === 3 ? '🎁' : '') + '</span>';
        c.innerHTML = '<div class="dpc-top"><div style="min-width:0"><div class="dpc-k"><i></i>Daily Task</div><h2>' + esc(title) + '</h2><p class="dpc-sub" data-dpc-sub>' + esc(sub) + '</p></div>' + wxHTML() + '</div>' +
            '<div class="dpc-path" aria-hidden="true">' + dots + '</div>' +
            '<div class="dpc-row"><span class="dpc-pill">🔥 ' + streakCalc() + ' day' + (s.streak === 1 ? '' : 's') + '</span><span class="dpc-pill">🪙 ' + s.coins + '</span><span class="dpc-pill">⚡ ' + s.xp + ' XP</span><span class="dpc-pill">🗺️ ' + seenCount() + '/500</span></div>' +
            '<button class="dpc-go' + cls + '" data-dpc="go">' + esc(btn) + '</button>';
    }
    function paintCardTimer() {
        var el = D.querySelector('#dp-card [data-dpc-sub]'); if (!el) return; var d = day();
        if (d.min && !d.over && d.path.length) { var dn = doneN(d); el.textContent = dn >= d.path.length ? fmt(left()) + ' left · play a bonus round' : dn + ' of ' + d.path.length + ' tasks · ' + fmt(left()) + ' left'; }
    }
    function paintWx() {
        var b = D.querySelector('#dp-card .dpc-wx'); if (!b) return;
        var t = D.createElement('div'); t.innerHTML = wxHTML(); b.replaceWith(t.firstChild);
        try { if (W.LRDP_APP && LRDP_APP.onWx) LRDP_APP.onWx(wxInfo()); } catch (e) { }
    }
    function seenCount() { var s = S().seen, n = 0; for (var i = 0; i < s.length; i++) if (s.charCodeAt(i) === 49) n++; return n; }

    D.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-dpc]'); if (!b) return;
        var k = b.getAttribute('data-dpc');
        if (k === 'go') { try { if (b.closest('#pf-drawer') && typeof pfDrawer === 'function') pfDrawer(false); } catch (er) { } open(); }
        else if (k === 'city') citySheet();
    });

    /* clock + weather refresh while the card is on screen */
    setInterval(function () {
        var el = D.querySelector('#dp-card [data-dpc-clock]'), w = wxInfo(); if (el && w) el.textContent = '🕒 ' + cityTime(w.off) + (w.hi != null ? ' · ↑' + w.hi + '° ↓' + w.lo + '°' : '');
        if (D.visibilityState === 'visible' && (!WX.d || Date.now() - WX.d.t > 10 * 60000)) fetchWx();
    }, 20000);

    /* ---------- city picker ---------- */
    function citySheet() {
        css();
        var sh = $('dp-city'); if (!sh) { sh = D.createElement('div'); sh.id = 'dp-city'; D.body.appendChild(sh); }
        var w = wxInfo();
        sh.innerHTML = '<div class="in" role="dialog" aria-modal="true" aria-label="Choose weather city"><b style="font-size:18px">Weather city</b><p style="margin:4px 0 12px;color:#aab3d6;font-size:13px">Now showing ' + esc(w ? w.city : place().n) + '. Type another city.</p><input id="dp-city-q" placeholder="e.g. Tashkent, London" autocomplete="off"><div class="ls" id="dp-city-ls"></div><div style="display:flex;gap:8px;margin-top:12px"><button data-c="auto" style="flex:1;padding:12px;border-radius:14px;border:0;background:#262d55;color:#fff;font:800 14px system-ui">Use my location</button><button data-c="x" style="flex:1;padding:12px;border-radius:14px;border:0;background:#5865f2;color:#fff;font:800 14px system-ui">Close</button></div></div>';
        sh.classList.add('on');
        var q = $('dp-city-q'), t = null; setTimeout(function () { try { q.focus(); } catch (e) { } }, 100);
        q.oninput = function () {
            clearTimeout(t); var v = q.value.trim(); if (v.length < 2) { $('dp-city-ls').innerHTML = ''; return; }
            t = setTimeout(async function () {
                try {
                    var r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=' + encodeURIComponent(v), { signal: timeout(8000) }); var j = await r.json();
                    $('dp-city-ls').innerHTML = (j.results || []).map(function (x, i) { return '<button data-i="' + i + '">' + esc(x.name) + '<small style="color:#8b93b8;margin-left:8px">' + esc([x.admin1, x.country].filter(Boolean).join(', ')) + '</small></button>'; }).join('') || '<p style="color:#8b93b8;font-size:13px">No city found.</p>';
                    sh._res = j.results || [];
                } catch (e) { $('dp-city-ls').innerHTML = '<p style="color:#fda4af;font-size:13px">No internet connection.</p>'; }
            }, 350);
        };
        sh.onclick = function (e) {
            var c = e.target.closest('[data-c]'), it = e.target.closest('[data-i]');
            if (e.target === sh || (c && c.dataset.c === 'x')) { sh.classList.remove('on'); return; }
            if (c && c.dataset.c === 'auto') {
                if (!navigator.geolocation) { delete S().city; save(); sh.classList.remove('on'); fetchWx(true); return; }
                navigator.geolocation.getCurrentPosition(function (p) { S().city = { n: 'My location', lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2) }; save(); sh.classList.remove('on'); fetchWx(true); },
                    function () { delete S().city; save(); sh.classList.remove('on'); fetchWx(true); }, { timeout: 8000, maximumAge: 6e5 });
                return;
            }
            if (it && sh._res) { var x = sh._res[+it.dataset.i]; S().city = { n: x.name, lat: x.latitude, lon: x.longitude }; save(); sh.classList.remove('on'); WX.d = null; paintWx(); fetchWx(true); }
        };
    }

    /* ---------- floating timer chip ---------- */
    function paintChip() {
        var d = day(), ch = $('dp-chip'), appOpen = !!(W.LRDP_APP && LRDP_APP.isOpen && LRDP_APP.isOpen());
        var show = d.min && d.run && !d.over && !appOpen;
        if (!show) { if (ch) ch.classList.remove('on'); return; }
        css();
        if (!ch) { ch = D.createElement('button'); ch.id = 'dp-chip'; ch.type = 'button'; ch.onclick = function () { open(); }; D.body.appendChild(ch); }
        var l = left(), tot = d.min * 60, p = tot ? l / tot : 0, R = 11, C = 2 * Math.PI * R;
        ch.classList.toggle('low', l <= 60);
        ch.setAttribute('aria-label', 'Daily Task timer: ' + fmt(l) + ' left. Open the map');
        ch.innerHTML = '<svg width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="' + R + '" stroke="rgba(255,255,255,.15)" stroke-width="3.5" fill="none"/><circle cx="14" cy="14" r="' + R + '" stroke="' + (l <= 60 ? '#fb7185' : '#7c8cff') + '" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - p)).toFixed(1) + '" transform="rotate(-90 14 14)"/></svg><b>' + fmt(l) + '</b><small>Daily Task</small>';
        ch.classList.add('on');
    }

    /* ---------- time's up ---------- */
    function timeUp() {
        try { if (W.LRDP_APP && LRDP_APP.onTimeUp) LRDP_APP.onTimeUp(); } catch (e) { }
        showEnd(); paintCard(); paintChip();
        try { navigator.vibrate && navigator.vibrate([30, 60, 30]); } catch (e) { }
    }
    function showEnd() {
        css();
        var d = day(), s = S(), el = $('dp-end');
        if (!el) { el = D.createElement('div'); el.id = 'dp-end'; D.body.appendChild(el); }
        var xp = 0, coins = 0; Object.keys(d.done).forEach(function (k) { xp += +d.done[k].x || 0; coins += +d.done[k].c || 0; });
        el.innerHTML = '<div class="in" role="alertdialog" aria-modal="true" aria-labelledby="dp-end-h"><div style="width:96px;height:96px;margin:0 auto">' + mascot('happy') + '</div><h3 id="dp-end-h">That’s enough for today!</h3><p>Your ' + d.min + ' minutes are up. Your brain needs rest to remember everything. Come back tomorrow for a brand-new path.</p><div class="st"><div><b>' + doneN(d) + '</b><small>tasks</small></div><div><b>+' + xp + '</b><small>XP</small></div><div><b>+' + coins + '</b><small>coins</small></div><div><b>' + streakCalc() + '🔥</b><small>streak</small></div></div><button data-e="ok">See you tomorrow</button><button class="ghost" data-e="map">Look at today’s map</button></div>';
        el.classList.add('on');
        el.onclick = function (e) { var b = e.target.closest('[data-e]'); if (!b) return; hideEnd(); if (b.dataset.e === 'map') open(); };
        try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) { }
    }
    function hideEnd() { var el = $('dp-end'); if (el) el.classList.remove('on'); }

    /* ---------- lazy loading of the full app ---------- */
    var loadP = null;
    function inject(src) { return new Promise(function (res, rej) { var s = D.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); }; D.head.appendChild(s); }); }
    function srcOf(name) { var me = D.getElementById('dp-js'); var v = me && me.getAttribute('data-' + name); return 'js/' + name + '.js' + (v ? '?v=' + v : ''); }
    function load() {
        if (W.LRDP_APP && W.DPDATA && W.DPK && DPK.E && DPK.E.snap) return Promise.resolve();
        if (!loadP) loadP = (W.DPDATA ? Promise.resolve() : inject(srcOf('dp-data'))).then(function () { return W.LRDP_APP ? 0 : inject(srcOf('dp-app')); }).then(function () { return W.DPK && DPK.E && DPK.E.snap ? 0 : inject(srcOf('dp-eng')); }).catch(function (e) { loadP = null; throw e; });
        return loadP;
    }
    function open(taskId) {
        css();
        var b = D.querySelector('#dp-card .dpc-go'); if (b) b.textContent = 'Loading…';
        return load().then(function () { LRDP_APP.open(taskId); paintChip(); }).catch(function () { try { showToast('Could not open Daily Task. Check your internet.'); } catch (e) { } }).then(function () { paintCard(); });
    }
    /* warm the cache a little after start so the first open is instant */
    setTimeout(function () { try { if (navigator.connection && navigator.connection.saveData) return; load(); } catch (e) { } }, 9000);

    /* ---------- public API ---------- */
    W.LRDP = {
        S: S, day: day, left: left, active: active, fmt: fmt, save: save, esc: esc, mascot: mascot, today: today,
        wx: function () { return wxInfo(); }, wxErr: function () { return !!WX.err; }, fetchWx: fetchWx, paintCard: paintCard, paintChip: paintChip, showEnd: showEnd, hideEnd: hideEnd,
        startTimer: startTimer, streak: streakCalc, seenCount: seenCount, open: open, load: load, doneN: doneN, VER: VER
    };

    /* compatibility with the old Daily Challenge API (lr-dl.js, part04.js, tz-js.js call these) */
    W.LRDAILY = {
        open: function (id) { return open(id); },
        close: function () { try { LRDP_APP.close(); } catch (e) { } },
        home: function () { try { paintCard(); } catch (e) { } },
        sync: function () { },
        back: function () { try { LRDP_APP.close(); } catch (e) { } },
        list: function () {
            var d = day(), cat = W.DPDATA && DPDATA.byId;
            return d.path.map(function (id, i) { var t = cat && cat[id]; return { id: id, en: t ? t.t : 'Daily task ' + (i + 1), ic: t ? t.ic : '⭐', p: t ? t.xp : 30, k: 'game', sk: t ? t.skn : 'Mixed', done: !!d.done[id], got: d.done[id] ? d.done[id].x : 0, i: i }; });
        },
        /* old ids such as 'gram' (a grammar quiz finished) give a small coin bonus once a day */
        mark: function (id) { var d = day(); d.bonus = d.bonus || {}; if (d.bonus[id]) return; d.bonus[id] = 1; S().coins += 5; save(); }
    };

    /* boot */
    function boot() {
        css(); startTimer(); paintCard(); fetchWx();
        var d = day(); if (d.over && !d.seenEnd) { d.seenEnd = 1; save(); }
        var n = 0, t = setInterval(function () { if (!$('dp-card') || !$('dp-card').parentNode) paintCard(); if (++n > 8) clearInterval(t); }, 1500);
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); }); else setTimeout(boot, 300);
})();
