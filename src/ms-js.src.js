/* ===== LunaRise Music: a full-screen music app for learning English through songs =====
   Home (featured, sing-along, charts, new releases, genres and moods), instant Search (catalog + all of Audius),
   Library (liked songs, recently played, playlists), a Now Playing sheet with karaoke-style synced lyrics
   (word-by-word when LRCLIB has word timing), tap-to-seek, hold-a-word to learn it, line translation,
   queue, sleep timer and learner speeds. Full tracks stream from Audius; lyrics are fetched live from LRCLIB
   by id and cached on the device. Music keeps playing after the app is closed (mini player above the nav). */
(function () {
    'use strict';
    if (window.LRMS) return;
    const D = document, W = window;
    const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const buzz = (n) => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) { } };
    const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { return { matches: false }; } })();
    const reduced = () => !!RM.matches;
    const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const now = () => performance.now();
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const DV = (() => { try { const cv = D.currentScript && D.currentScript.getAttribute('data-cv'); if (cv) return cv; const m = /[?&]v=([^&]+)/.exec((D.currentScript && D.currentScript.src) || ''); return m ? m[1] : '1'; } catch (e) { return '1'; } })();
    const APP = 'LunaRise';
    const LEAD = 0.12; // show a lyric line a hair before it is sung

    /* ---------- icons ---------- */
    const P_ = {
        back: 'M15 18l-6-6 6-6', down: 'M6 9l6 6 6-6', right: 'M9 6l6 6-6 6',
        more: 'M5 12h.01M12 12h.01M19 12h.01',
        play: 'M8 5.6v12.8a1 1 0 0 0 1.5.86l10.4-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z',
        pause: 'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z',
        next: 'M5 5.8v12.4a.8.8 0 0 0 1.24.66L15 13v5h3V6h-3v5L6.24 5.14A.8.8 0 0 0 5 5.8z',
        prev: 'M19 5.8v12.4a.8.8 0 0 1-1.24.66L9 13v5H6V6h3v5l8.76-5.86A.8.8 0 0 1 19 5.8z',
        shuf: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
        rep: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
        heart: 'M12 20.3l-7.4-7.2A4.9 4.9 0 0 1 11.5 6l.5.5.5-.5a4.9 4.9 0 0 1 6.9 7.1z',
        search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5L16 16',
        home: 'M3.5 10.2L12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6h-5.6v6H5A1.5 1.5 0 0 1 3.5 19z',
        lib: 'M5 4v16M10 4v16M14.5 4.6l5 15',
        lyr: 'M20 15.5a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8 9h8M8 13h5',
        queue: 'M3 6h13M3 12h13M3 18h8M16 15.5v6l5-3z',
        moon: 'M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7z',
        plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7', x: 'M18 6L6 18M6 6l12 12',
        trash: 'M4 7h16M9 7V4.5h6V7M18 7l-.8 12.5a1.5 1.5 0 0 1-1.5 1.5H8.3a1.5 1.5 0 0 1-1.5-1.5L6 7',
        edit: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z',
        spk: 'M11 5L6.5 9H3v6h3.5L11 19zM15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12',
        tr: 'M4 5h9M8.5 3v2M6 5c.8 3.5 3 6 6 7.5M11 5c-.8 3.5-3 6-6 7.5M13 21l4-9 4 9M14.5 17.5h5',
        book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM20 17v4H6.5A2.5 2.5 0 0 1 4 18.5',
        mark: 'M18 21l-6-4.5L6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z',
        clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
        spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z',
        shield: 'M12 21.5s7.5-3.6 7.5-9.5V5.6L12 3 4.5 5.6V12c0 5.9 7.5 9.5 7.5 9.5z',
        gauge: 'M12 14.5l3.8-4.3M4.2 18.5a9 9 0 1 1 15.6 0',
        wifi: 'M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4-2.3M19 12.9a10 10 0 0 0-2.7-1.9M12 20h.01',
        mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3',
        list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
        filter: 'M4 6h16M7 12h10M10 18h4', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
        note: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
        ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'
    };
    const FILL = { play: 1, pause: 1, next: 1, prev: 1 };
    const ic = (n, c) => '<svg class="ms-i' + (FILL[n] ? ' ms-f' : '') + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + P_[n] + '"/></svg>';
    const VER = '<svg class="ms-ver" viewBox="0 0 24 24" aria-label="Verified artist" role="img"><path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path d="M8 12.2l2.7 2.7L16.2 9.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    /* ---------- network ---------- */
    async function getJ(u, ms) {
        const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 12000);
        try { const r = await fetch(u, { signal: c.signal }); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
    }
    let AU = 'https://api.audius.co/v1', HOSTS = null;
    async function hosts() {
        if (HOSTS) return HOSTS;
        try { const d = await getJ('https://api.audius.co', 6000); HOSTS = ((d && d.data) || []).filter((h) => /^https:\/\//.test(h)).map((h) => h.replace(/\/+$/, '') + '/v1'); } catch (e) { HOSTS = []; }
        if (!HOSTS.includes('https://api.audius.co/v1')) HOSTS.unshift('https://api.audius.co/v1');
        return HOSTS;
    }
    async function aget(path) {
        try { const d = await getJ(AU + path); if (d && d.data) return d; throw new Error('bad'); }
        catch (e) {
            const hs = await hosts();
            for (const h of hs) { if (h === AU) continue; try { const d = await getJ(h + path); if (d && d.data) { AU = h; return d; } } catch (e2) { } }
            throw new Error('network');
        }
    }
    const streamUrl = (id, base) => (base || AU) + '/tracks/' + encodeURIComponent(id) + '/stream?app_name=' + APP;

    /* ---------- tiny IndexedDB cache for lyrics (falls back to memory) ---------- */
    const IDB = (() => {
        let dbp = null; const mem = {};
        const db = () => dbp || (dbp = new Promise((res) => { try { const r = indexedDB.open('lr-ms', 1); r.onupgradeneeded = () => { r.result.createObjectStore('ly'); }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
        const tx = async (mode, fn) => { const d = await db(); if (!d) return null; return new Promise((res) => { try { const t = d.transaction('ly', mode), s = t.objectStore('ly'), q = fn(s); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); } catch (e) { res(null); } }); };
        return {
            async get(k) { if (mem[k]) return mem[k]; const v = await tx('readonly', (s) => s.get(k)); if (v) mem[k] = v; return v || null; },
            async put(k, v) {
                mem[k] = v; v.ts = Date.now(); await tx('readwrite', (s) => s.put(v, k));
                const idx = LSg('ms_lyx', []); const i = idx.indexOf(k); if (i >= 0) idx.splice(i, 1); idx.push(k);
                while (idx.length > 400) { const old = idx.shift(); delete mem[old]; tx('readwrite', (s) => s.delete(old)); }
                LSs('ms_lyx', idx);
            }
        };
    })();

    /* ---------- the catalog ---------- */
    let CAT = [], BYID = {}, CATP = null, LIVE = false;
    function nT(x) {
        if (!x || typeof x !== 'object') return null;
        const id = String(x.id || x.track_id || ''); if (!id) return null;
        if (x.title !== undefined || x.user) {
            const a = x.artwork || {}, u = x.user || {};
            return { id, t: String(x.title || 'Untitled'), a: String(u.name || 'Unknown artist'), h: u.handle || '', v: !!u.is_verified, d: Math.round(+x.duration || 0), g: x.genre || '', m: x.mood || '', y: String(x.release_date || '').slice(0, 4), art: a['480x480'] || a['150x150'] || a['1000x1000'] || '', lid: 0, w: false, x: false, n: 0, p: +x.play_count || 0, f: +x.favorite_count || 0, live: 1 };
        }
        return { id, t: String(x.t || 'Untitled'), a: String(x.a || 'Unknown artist'), h: String(x.h || ''), v: !!x.v, d: Math.round(+x.d || 0), g: String(x.g || ''), m: String(x.m || ''), y: String(x.y || ''), art: String(x.art || ''), lid: +x.lid || 0, w: !!x.w, x: !!x.x, n: +x.n || 0, p: +x.p || 0, f: +x.f || 0, s: x.s };
    }
    const full = (t) => (t && BYID[t.id]) || t;
    function loadCat() {
        if (CATP) return CATP;
        CATP = (async () => {
            let d = null; try { d = await getJ('mu/catalog.json?v=' + DV, 25000); } catch (e) { d = null; }
            const arr = Array.isArray(d) ? d : (d && Array.isArray(d.tracks) ? d.tracks : (d && typeof d === 'object' ? Object.values(d) : []));
            const seen = {}; CAT = [];
            arr.forEach((x) => { const t = nT(x); if (t && !seen[t.id] && t.lid) { seen[t.id] = 1; t.k = (t.t + ' ' + t.a + ' ' + t.g + ' ' + t.m).toLowerCase(); CAT.push(t); } });
            BYID = {}; CAT.forEach((t) => { BYID[t.id] = t; });
            if (!CAT.length) {
                LIVE = true;
                try { const r = await aget('/tracks/trending?limit=80&app_name=' + APP); CAT = (r.data || []).filter((x) => x.is_streamable !== false && x.duration > 60).map(nT).filter(Boolean); CAT.forEach((t) => { t.k = (t.t + ' ' + t.a + ' ' + t.g).toLowerCase(); }); } catch (e) { CAT = []; }
            }
            return CAT;
        })();
        return CATP;
    }

    /* ---------- the user's music (same shape as before, so old favourites and playlists keep working) ---------- */
    function M() {
        let u = null; try { u = state.user; } catch (e) { u = null; }
        if (!u) u = W.__msU || (W.__msU = {});
        const m = u.music = (u.music && typeof u.music === 'object') ? u.music : {};
        if (!Array.isArray(m.fav)) m.fav = []; if (!Array.isArray(m.rec)) m.rec = []; if (!Array.isArray(m.pl)) m.pl = [];
        m.pl = m.pl.filter((p) => p && typeof p === 'object'); m.pl.forEach((p) => { if (!Array.isArray(p.tracks)) p.tracks = []; p.name = String(p.name || 'Playlist'); });
        if (m.hx == null) m.hx = true; if (m.vol == null) m.vol = 1;
        return m;
    }
    const save = () => { try { pfSave(); } catch (e) { } };
    const slim = (t) => ({ s: 'a', id: t.id, t: t.t, a: t.a, art: t.art || '', d: t.d || 0 });
    const ok = (x) => x && x.id && (!x.s || x.s === 'a');
    const same = (a, b) => a && b && String(a.id) === String(b.id) && (a.s || 'a') === (b.s || 'a');
    const isFav = (t) => !!t && M().fav.some((x) => same(x, t));
    const clean = (list) => { const hx = M().hx; return list.filter((t) => t && !(hx && full(t).x)); };
    const fromStore = (x) => { const t = nT(x); return t ? full(t) : null; };

    /* ---------- toast ---------- */
    let TT = 0;
    function toast(msg, icon) {
        let el = $('#ms-toast');
        if (!el) { el = D.createElement('div'); el.id = 'ms-toast'; el.setAttribute('data-no-guard', ''); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); D.body.appendChild(el); }
        el.innerHTML = (icon ? ic(icon) : '') + '<span>' + esc(msg) + '</span>';
        el.classList.add('on'); clearTimeout(TT); TT = setTimeout(() => el.classList.remove('on'), 2400);
    }

    /* ---------- colour from artwork ---------- */
    const COL = LSg('ms_col', {});
    function hashCol(s) { let h = 0; s = String(s || ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return hsl2rgb((h % 360) / 360, .5, .42); }
    function hsl2rgb(h, s, l) { const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
    function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
    const tune = (c) => { const [h, s, l] = rgb2hsl(c[0], c[1], c[2]); return hsl2rgb(h, clamp(s * 1.1, .28, .78), clamp(l, .3, .5)); };
    const colBusy = {};
    function colorOf(t) {
        if (!t) return Promise.resolve([110, 90, 210]);
        const k = t.art || t.id; if (COL[k]) return Promise.resolve(COL[k]);
        if (!t.art) return Promise.resolve(tune(hashCol(t.id + t.a)));
        if (colBusy[k]) return colBusy[k];
        return colBusy[k] = new Promise((res) => {
            const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
            const fail = () => res(tune(hashCol(t.id + t.a)));
            const to = setTimeout(fail, 5000);
            im.onload = () => {
                clearTimeout(to);
                try {
                    const c = D.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 16, 16);
                    const px = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, wt = 0;
                    for (let i = 0; i < px.length; i += 4) { const [, s, l] = rgb2hsl(px[i], px[i + 1], px[i + 2]); const w = .15 + s * (1 - Math.abs(l - .5) * 1.6); r += px[i] * w; g += px[i + 1] * w; b += px[i + 2] * w; wt += w; }
                    const out = tune([r / wt, g / wt, b / wt]); COL[k] = out;
                    const ks = Object.keys(COL); if (ks.length > 500) ks.slice(0, 120).forEach((q) => delete COL[q]); LSs('ms_col', COL); res(out);
                } catch (e) { fail(); }
            };
            im.onerror = () => { clearTimeout(to); fail(); };
            im.src = t.art;
        });
    }

    /* ======================================================================
       PLAYER
       ====================================================================== */
    const PL = { q: [], i: -1, ctx: '', hist: [], fails: 0, retry: 0, base: AU, rate: 1, sleepAt: 0, sleepEnd: false, wantPlay: false, ducked: false, nk: -1, pfDone: -1, blob: null, sw: false };
    function mkAudio() { const a = new Audio(); a.preload = 'auto'; try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { } bindA(a); return a; }
    let au = null; const pre = null;
    const cur = () => PL.cur || null;
    function bindA(a) {
        a.addEventListener('play', () => { if (a !== au) return; PL.wantPlay = true; paintPP(); loop(); ms('playing'); });
        a.addEventListener('playing', () => { if (a !== au) return; PL.sw = false; PL.fails = 0; PL.retry = 0; paintPP(); loop(); ms('playing'); posState(); });
        a.addEventListener('timeupdate', () => { if (a === au && a.currentTime > 5) prefetchNext(); });
        a.addEventListener('pause', () => { if (a !== au || (PL.sw && PL.wantPlay)) return; paintPP(); ms('paused'); tickAll(true); });
        a.addEventListener('ended', () => { if (a !== au) return; if (PL.sleepEnd) { stopSleep(); paintPP(); toast('Sleep timer: music stopped', 'moon'); return; } next(true); });
        a.addEventListener('loadedmetadata', () => { if (a !== au) return; tickAll(true); });
        a.addEventListener('error', () => { if (a !== au || !a.getAttribute('src')) return; onErr(); });
        a.addEventListener('ratechange', () => { if (a === au) posState(); });
    }
    function ensureAudio() { if (!au) au = mkAudio(); }
    /* the next song is downloaded whole while this one plays, so Next (also from the phone's notification or lock screen) starts it at once, on the same player */
    const PF = { id: null, url: null, ctl: null };
    function dropPF() { try { if (PF.ctl) PF.ctl.abort(); } catch (e) { } if (PF.url && PF.url !== PL.blob) { try { URL.revokeObjectURL(PF.url); } catch (e) { } } PF.id = PF.url = PF.ctl = null; }
    function planNext() {
        const n = PL.q.length; if (!n) return -1;
        if (PL.nk >= 0 && PL.nk < n && PL.nk !== PL.i) return PL.nk;
        PL.nk = nextIndex(false, true); return PL.nk;
    }
    function prefetchNext() {
        if (PL.pfDone === PL.i || !au || M().rep === 2) return; PL.pfDone = PL.i;
        try { const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return; } catch (e) { }
        const k = planNext(); const t = PL.q[k]; if (!t || PF.id === t.id) return;
        dropPF(); const id = t.id, ctl = new AbortController(); PF.id = id; PF.ctl = ctl;
        fetch(streamUrl(id), { signal: ctl.signal }).then((r) => { if (!r.ok) throw 0; return r.blob(); })
            .then((b) => { if (PF.id !== id) return; if (!b || b.size < 20000 || /html|json|text/.test(b.type || '')) throw 0; PF.url = URL.createObjectURL(b); PF.ctl = null; })
            .catch(() => { if (PF.id === id) { PF.id = null; PF.ctl = null; } });
        const ft = full(t); if (ft.lid) fetchLy(ft).catch(() => { });
    }
    async function onErr() {
        const t = cur(); if (!t) return;
        if (!navigator.onLine) { toast("You're offline — music will resume when you're back online", 'wifi'); paintPP(); return; }
        if (PL.blob && au.src === PL.blob) { const at = au.currentTime || 0, b = PL.blob; PL.blob = null; try { URL.revokeObjectURL(b); } catch (e) { } au.src = streamUrl(t.id); const go = () => { au.removeEventListener('loadedmetadata', go); try { if (at > 1) au.currentTime = at; } catch (e) { } }; au.addEventListener('loadedmetadata', go); au.play().catch(() => { }); return; }
        if (PL.retry < 2) {
            PL.retry++; const hs = await hosts(); if (cur() !== t || !PL.wantPlay) return; const alt = hs.find((h) => h !== PL.base) || PL.base;
            const at = au.currentTime || 0; PL.base = alt; au.src = streamUrl(t.id, alt);
            const go = () => { au.removeEventListener('loadedmetadata', go); try { if (at > 1) au.currentTime = at; } catch (e) { } };
            au.addEventListener('loadedmetadata', go); au.play().catch(() => { }); return;
        }
        PL.fails++;
        if (PL.fails < 4 && PL.q.length > 1) { toast("Can't play “" + t.t + "” — skipping", 'next'); setTimeout(() => next(true), 450); }
        else { PL.fails = 0; PL.wantPlay = false; toast("Can't play this song right now. Check your connection.", 'wifi'); paintPP(); }
    }
    function setQueue(list, i, ctx) {
        const q = list.map(fromStore).filter(ok);
        const sel = list[i] ? fromStore(list[i]) : null; let k = sel ? q.findIndex((x) => same(x, sel)) : 0;
        if (k < 0) { if (sel && sel.s && sel.s !== 'a') { openSearch(sel.t + ' ' + sel.a); toast('This song is from the old catalog — here are matches', 'search'); } return; }
        PL.q = q; PL.ctx = ctx || PL.ctx || 'Music'; PL.hist = []; PL.nk = -1; playAt(k);
    }
    function playAt(i, keepHist) {
        ensureAudio();
        const t = PL.q[i]; if (!t) return;
        if (!keepHist && PL.i >= 0 && PL.i !== i) { PL.hist.push(PL.i); if (PL.hist.length > 80) PL.hist.shift(); }
        PL.i = i; PL.cur = full(t); PL.retry = 0; PL.base = AU; PL.pfDone = -1;
        PL.nk = -1; PL.sw = true; clearTimeout(PL.swT); PL.swT = setTimeout(() => { PL.sw = false; if (au && au.paused) { paintPP(); ms('paused'); } }, 6000);
        meta(); ms('playing');
        const old = PL.blob; PL.blob = null;
        if (PF.id === PL.cur.id && PF.url) { PL.blob = PF.url; PF.id = PF.url = null; au.src = PL.blob; }
        else { if (PF.id === PL.cur.id) dropPF(); au.src = streamUrl(PL.cur.id); }
        if (old) setTimeout(() => { try { URL.revokeObjectURL(old); } catch (e) { } }, 3000);
        au.playbackRate = PL.rate; try { au.defaultPlaybackRate = PL.rate; } catch (e) { }
        au.volume = PL.ducked ? .25 : clamp(+M().vol || 1, 0, 1);
        PL.wantPlay = true;
        const pr = au.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError') { PL.wantPlay = false; paintPP(); } });
        quietOthers();
        const m = M(); m.rec = [slim(PL.cur)].concat(m.rec.filter((x) => !same(x, PL.cur))).slice(0, 60); save();
        paintNow(); lyricsFor(PL.cur);
        colorOf(PL.cur).then((c) => { if (cur() && cur().id === t.id) tint(c); });
    }
    /* the small x on the mini player: music stops, the player and the phone's notification go away */
    function stopAll() {
        PL.wantPlay = false; stopSleep(true); dropPF();
        if (au) { try { au.pause(); au.removeAttribute('src'); au.load(); } catch (e) { } }
        if (PL.blob) { try { URL.revokeObjectURL(PL.blob); } catch (e) { } PL.blob = null; }
        PL.cur = null; PL.q = []; PL.i = -1; PL.nk = -1; PL.pfDone = -1; PL.hist = [];
        try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } catch (e) { }
        if (MINI) { MINI.classList.add('bye'); setTimeout(() => { if (MINI) MINI.classList.remove('bye'); }, 450); }
        paintNow(); paintPP();
        try { D.dispatchEvent(new CustomEvent('lrms:stop')); } catch (e) { }
    }
    function toggle() { ensureAudio(); if (!cur()) { const l = clean(CAT).slice().sort((a, b) => b.p - a.p); if (l.length) setQueue(l, 0, 'Top charts'); return; } if (au.paused) { PL.wantPlay = true; au.play().catch(() => { }); quietOthers(); } else { PL.wantPlay = false; au.pause(); } buzz(6); }
    function similar() {
        const c = cur(); if (!c) return [];
        const inq = {}; PL.q.forEach((t) => { inq[t.id] = 1; });
        const pool = clean(CAT).filter((t) => !inq[t.id]);
        const sc = (t) => (t.g && t.g === c.g ? 3 : 0) + (t.m && t.m === c.m ? 2 : 0) + (t.a === c.a ? 1 : 0) + Math.random() * 1.5;
        return pool.sort((a, b) => sc(b) - sc(a)).slice(0, 12);
    }
    function nextIndex(auto, peek) {
        const m = M(), n = PL.q.length; if (!n) return -1;
        if (m.shuf && n > 1) { const recent = new Set(PL.hist.slice(-Math.min(n - 1, 20)).concat(PL.i)); const c = []; for (let k = 0; k < n; k++) if (!recent.has(k)) c.push(k); const pool = c.length ? c : [...Array(n).keys()].filter((k) => k !== PL.i); return pool[Math.floor(Math.random() * pool.length)]; }
        if (PL.i + 1 < n) return PL.i + 1;
        if (m.rep === 1 || !auto) return 0;
        if (peek) return -1;
        const add = similar(); if (add.length) { PL.q = PL.q.concat(add); toast('Autoplay: similar songs', 'spark'); return PL.i + 1; }
        return -1;
    }
    function next(auto) {
        if (!PL.q.length) return;
        if (auto && M().rep === 2) { try { au.currentTime = 0; } catch (e) { } au.play().catch(() => { }); return; }
        const n = PL.q.length, k = (PL.nk >= 0 && PL.nk < n && PL.nk !== PL.i && !(auto && !M().shuf && PL.i + 1 >= n && M().rep !== 1)) ? PL.nk : nextIndex(auto); if (k < 0) { PL.wantPlay = false; paintPP(); return; }
        playAt(k);
    }
    function prev() {
        if (!PL.q.length) return;
        if (au && au.currentTime > 4) { au.currentTime = 0; tickAll(true); return; }
        if (M().shuf && PL.hist.length) { playAt(PL.hist.pop(), true); return; }
        playAt((PL.i - 1 + PL.q.length) % PL.q.length, true);
    }
    function seekTo(s) { if (!au || !cur()) return; const d = dur(); s = clamp(s, 0, d ? d - .25 : s); try { au.currentTime = s; } catch (e) { } LY.ci = -2; tickAll(true); if (LY.L) lyScroll(true); }
    const dur = () => (au && isFinite(au.duration) && au.duration > 0) ? au.duration : ((cur() && cur().d) || 0);
    /* sleep timer */
    let SLT = 0;
    function setSleep(min) {
        stopSleep(true);
        if (min === 'end') { PL.sleepEnd = true; toast('Music will stop at the end of this song', 'moon'); }
        else if (min > 0) { PL.sleepAt = Date.now() + min * 60000; SLT = setInterval(sleepTick, 1000); toast('Music will stop in ' + min + ' min', 'moon'); }
        paintExt();
    }
    function stopSleep(silent) { clearInterval(SLT); SLT = 0; PL.sleepAt = 0; PL.sleepEnd = false; if (au) au.volume = clamp(+M().vol || 1, 0, 1); if (!silent) paintExt(); }
    function sleepTick() {
        const left = (PL.sleepAt - Date.now()) / 1000;
        if (left <= 0) { if (au) { PL.wantPlay = false; au.pause(); } stopSleep(); toast('Sleep timer: music stopped', 'moon'); return; }
        if (left < 10 && au) au.volume = clamp(+M().vol || 1, 0, 1) * (left / 10);
        const b = $('#np-sleep'); if (b) { const s = b.querySelector('span'); if (s) s.textContent = Math.ceil(left / 60) + ' min'; }
    }
    function setRate(r) { PL.rate = r; if (au) { au.playbackRate = r; try { au.defaultPlaybackRate = r; } catch (e) { } } paintExt(); toast('Speed ' + r + '×' + (r < 1 ? ' — easier to follow' : ''), 'gauge'); }

    /* media session + audio focus */
    function meta() {
        const t = cur(); if (!t || !('mediaSession' in navigator)) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({ title: t.t, artist: t.a, album: 'LunaRise Music', artwork: t.art ? [{ src: t.art, sizes: '480x480', type: 'image/jpeg' }] : [] });
            const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) { } };
            h('play', () => { PL.wantPlay = true; au.play().catch(() => { }); }); h('pause', () => { PL.wantPlay = false; au.pause(); }); h('stop', () => { PL.wantPlay = false; au.pause(); });
            h('nexttrack', () => next(false)); h('previoustrack', prev);
            h('seekto', (d) => { if (d && isFinite(d.seekTime)) seekTo(d.seekTime); });
            h('seekbackward', (d) => seekTo(au.currentTime - ((d && d.seekOffset) || 10))); h('seekforward', (d) => seekTo(au.currentTime + ((d && d.seekOffset) || 10)));
        } catch (e) { }
    }
    function ms(s) { try { navigator.mediaSession.playbackState = s; } catch (e) { } }
    let posT = 0;
    function posState() { try { const d = dur(); if (navigator.mediaSession && navigator.mediaSession.setPositionState && d > 0) navigator.mediaSession.setPositionState({ duration: d, playbackRate: au.playbackRate || 1, position: clamp(au.currentTime, 0, d) }); } catch (e) { } }
    function quietOthers() { try { const o = W.LRMU && W.LRMU.au; if (o && o !== au && !o.paused) o.pause(); } catch (e) { } }
    D.addEventListener('play', (e) => { const el = e.target; if (!au || el === au || el === pre || !el || el.muted || el.volume === 0) return; if (el.closest && el.closest('#ms,#ms-np')) return; if (!au.paused) { PL.wantPlay = false; au.pause(); } }, true);
    (function duck() {
        try {
            const ss = W.speechSynthesis; if (!ss || ss.__msDuck) return; const sp = ss.speak.bind(ss); ss.__msDuck = 1;
            ss.speak = function (u) {
                try { if (au && !au.paused) { PL.ducked = true; au.volume = .25; const back = () => { setTimeout(() => { if (!ss.speaking) { PL.ducked = false; if (au) au.volume = clamp(+M().vol || 1, 0, 1); } }, 250); }; u.addEventListener('end', back); u.addEventListener('error', back); } } catch (e) { }
                return sp(u);
            };
        } catch (e) { }
    })();

    /* ======================================================================
       LYRICS
       ====================================================================== */
    const LY = { id: null, L: null, st: 'idle', ci: -2, wi: -1, off: 0, tr: false, learn: false, trm: {}, user: 0, offs: LSg('ms_off', {}), wsync: false };
    function ts(s) { const m = /(\d+):(\d+(?:[.:]\d+)?)/.exec(s); return m ? +m[1] * 60 + parseFloat(m[2].replace(':', '.')) : NaN; }
    function yval(v) { v = v.trim(); if (!v) return ''; if (v[0] === "'") return v.slice(1, v.endsWith("'") && v.length > 1 ? -1 : undefined).replace(/''/g, "'"); if (v[0] === '"') { try { return JSON.parse(v); } catch (e) { return v.slice(1, -1); } } return v; }
    function parseYaml(y) {
        const out = []; let inL = false, base = -1, line = null, word = null;
        const rows = String(y).split('\n');
        for (const r of rows) {
            if (!inL) { if (/^lines:\s*$/.test(r)) inL = true; continue; }
            if (/^\S/.test(r) && !/^-/.test(r)) break;
            const m = /^(\s*)(- )?([a-z_]+):(.*)$/.exec(r); if (!m) continue;
            const ind = m[1].length, dash = !!m[2], k = m[3], v = m[4];
            if (dash) {
                if (base < 0) base = ind;
                if (ind === base) { line = { x: '', t: NaN, e: NaN, w: null }; out.push(line); word = null; }
                else if (line) { word = { x: '', t: NaN }; (line.w = line.w || []).push(word); }
            }
            const tgt = (dash ? ind > base : ind > base + 2) ? word : line; if (!tgt) continue;
            if (k === 'text') tgt.x = yval(v); else if (k === 'start_ms') tgt.t = +v / 1000; else if (k === 'end_ms') tgt.e = +v / 1000;
        }
        return out.filter((l) => isFinite(l.t));
    }
    function parseLrc(s) {
        const out = [];
        String(s || '').split(/\r?\n/).forEach((raw) => {
            const m = /^((?:\[\d+:\d+(?:[.:]\d+)?\])+)(.*)$/.exec(raw.trim()); if (!m) return;
            let body = m[2], w = null;
            if (/<\d+:\d+(?:[.:]\d+)?>/.test(body)) {
                w = []; const re = /<(\d+:\d+(?:[.:]\d+)?)>([^<]*)/g; let q; let endT = NaN;
                while ((q = re.exec(body))) { if (q[2].trim()) w.push({ t: ts(q[1]), x: q[2] }); else endT = ts(q[1]); }
                body = w.map((x) => x.x).join(''); if (!w.length) w = null; else w.end = endT;
            }
            m[1].replace(/\[(\d+:\d+(?:[.:]\d+)?)\]/g, (a, tt) => { out.push({ t: ts(tt), x: body.trim(), w: w ? w.slice() : null, e: w && isFinite(w.end) ? w.end : NaN }); return a; });
        });
        return out.filter((l) => isFinite(l.t)).sort((a, b) => a.t - b.t);
    }
    function finish(L, d) {
        L = L.filter((l) => isFinite(l.t)).sort((a, b) => a.t - b.t);
        const out = [];
        for (let i = 0; i < L.length; i++) {
            const l = L[i], nx = L.slice(i + 1).find((z) => z.t > l.t);
            const x = String(l.x || '').replace(/\s+/g, ' ').trim();
            if (!x) continue;
            const nT_ = nx ? nx.t : (d || l.t + 6);
            let e = isFinite(l.e) && l.e > l.t ? Math.min(l.e, nT_) : NaN;
            if (!isFinite(e)) { const gap = nT_ - l.t, est = clamp(x.length * .085 + .9, 1.4, 8); e = l.t + (gap > est + 2.5 ? est : Math.max(.4, gap - .08)); }
            let w = null;
            if (l.w && l.w.length) {
                w = l.w.filter((z) => z && String(z.x).trim() && isFinite(z.t)).map((z) => ({ t: z.t, x: String(z.x) }));
                if (!w.length) w = null;
            }
            out.push({ t: l.t, e, x, w, sync: !!w });
        }
        // synthetic word timing for line-synced lyrics: an even fill across the line
        out.forEach((l) => {
            if (l.w) { l.w.forEach((z, k) => { z.e = k + 1 < l.w.length ? l.w[k + 1].t : Math.max(l.e, z.t + .25); }); return; }
            const parts = l.x.split(/(\s+)/).filter((p) => p.length && !/^\s+$/.test(p)), tot = parts.reduce((a, p) => a + p.length + 1, 0) || 1, span = l.e - l.t;
            let acc = l.t; l.w = parts.map((p, k) => { const z = { t: acc, x: p + (k < parts.length - 1 ? ' ' : '') }; acc += span * (p.length + 1) / tot; z.e = acc; return z; });
        });
        // interludes (♪) for long gaps
        const res = [];
        if (out.length && out[0].t > 6) res.push({ t: 0, e: out[0].t - .3, gap: 1 });
        out.forEach((l, i) => { res.push(l); const nx = out[i + 1]; if (nx && nx.t - l.e > 7) res.push({ t: l.e + .4, e: nx.t - .3, gap: 1 }); });
        return res;
    }
    function fromLrclib(d) {
        if (!d) return null;
        if (d.instrumental) return { inst: 1 };
        let L = null, ws = false;
        if (d.lyricsfile && /\bwords:/.test(d.lyricsfile)) { try { const y = parseYaml(d.lyricsfile); if (y.length > 3) { L = y; ws = y.some((l) => l.w && l.w.length); } } catch (e) { L = null; } }
        if (!L && d.syncedLyrics) { L = parseLrc(d.syncedLyrics); ws = L.some((l) => l.w); }
        if (L && L.length > 3) return { L: L.map((l) => ({ t: l.t, e: l.e, x: l.x, w: l.w })), ws, d: +d.duration || 0 };
        if (d.plainLyrics) return { plain: String(d.plainLyrics).split('\n') };
        return null;
    }
    const cleanName = (t) => {
        let title = String(t.t || ''), art = String(t.a || ''); const pre_ = title.split(' - '); if (pre_.length > 1 && pre_[0].trim().toLowerCase() === art.toLowerCase()) title = pre_.slice(1).join(' - ');
        title = title.replace(/[\(\[][^\)\]]*(remix|mix|edit|version|prod|official|audio|video|lyric|visuali|feat|ft\.)[^\)\]]*[\)\]]/ig, ' ').replace(/\s+(feat|ft|featuring)\.?\s.*$/i, '').replace(/\s+/g, ' ').trim();
        return { title: title || String(t.t || ''), art: art.split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bx\b)\s*/i)[0].trim() };
    };
    async function fetchLy(t) {
        const key = 'ly:' + t.id; let r = await IDB.get(key); if (r) return r;
        let d = null;
        if (t.lid) d = await getJ('https://lrclib.net/api/get/' + t.lid, 12000);
        else {
            const c = cleanName(t), dd = t.d || dur(), q = encodeURIComponent;
            if (!dd) return { none: 1 };
            const good = (x) => x && x.syncedLyrics && !x.instrumental && Math.abs((+x.duration || 0) - dd) <= 2;
            d = await getJ('https://lrclib.net/api/get?track_name=' + q(c.title) + '&artist_name=' + q(c.art) + '&duration=' + Math.round(dd), 10000).catch(() => null);
            if (!good(d)) { const s = await getJ('https://lrclib.net/api/search?track_name=' + q(c.title) + '&artist_name=' + q(c.art), 10000).catch(() => null); d = (Array.isArray(s) ? s : []).find(good) || null; }
            if (!d) return { none: 1 };
        }
        r = fromLrclib(d); if (!r) return { none: 1 };
        if (r.L || r.plain || r.inst) IDB.put(key, r).catch(() => { });
        return r;
    }
    async function lyricsFor(t) {
        LY.id = t.id; LY.L = null; LY.st = 'loading'; LY.ci = -2; LY.wi = -1; LY.off = +LY.offs[t.id] || 0; LY.plain = null; LY.inst = 0;
        paintLy();
        let r = null;
        try { r = await fetchLy(t); } catch (e) { r = { err: 1 }; }
        if (LY.id !== t.id) return;
        if (r && r.L) { LY.L = finish(r.L, t.d || r.d); LY.wsync = !!r.ws; LY.st = 'ok'; }
        else if (r && r.plain) { LY.plain = r.plain; LY.st = 'plain'; }
        else if (r && r.inst) { LY.st = 'inst'; }
        else LY.st = r && r.err ? (navigator.onLine ? 'err' : 'off') : 'none';
        paintLy();
    }
    function lyFind(lt) { const L = LY.L; let lo = 0, hi = L.length - 1, a = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (L[mid].t <= lt) { a = mid; lo = mid + 1; } else hi = mid - 1; } return a; }
    function lyTime() { return (au ? au.currentTime : 0) - LY.off + LEAD; }
    let LYN = [], LYW = [], LYOFF = [], LYH = 0;
    function lyTick(force) {
        if (!LY.L || !LYN.length) return;
        if (LY.ci === -2) force = true;
        const lt = lyTime(); let i = lyFind(lt);
        if (i >= 0 && LY.L[i].gap && lt > LY.L[i].e) i = -1;
        if (i !== LY.ci || force) {
            const prevI = LY.ci; LY.ci = i; LY.wi = -1;
            if (prevI >= 0 && LYN[prevI]) { LYN[prevI].classList.remove('on'); LYN[prevI].classList.add('past'); (LYW[prevI] || []).forEach((w) => { w.classList.remove('cw'); w.classList.add('sg'); w.style.removeProperty('--p'); }); }
            if (force) LYN.forEach((n, k) => { n.classList.toggle('past', k < i); n.classList.toggle('on', k === i); (LYW[k] || []).forEach((w) => { w.classList.toggle('sg', k < i); w.classList.remove('cw'); w.style.removeProperty('--p'); }); });
            if (i >= 0 && LYN[i]) { LYN[i].classList.remove('past'); LYN[i].classList.add('on'); (LYW[i] || []).forEach((w) => w.classList.remove('sg')); }
            for (let k = Math.max(0, i + 1); k < Math.min(LYN.length, i + 3); k++) LYN[k].classList.remove('past');
            lyScroll(force); if (LY.tr && i >= 0) lyTrShow(i);
        }
        if (i < 0) return;
        const l = LY.L[i], ws = LYW[i];
        if (l.gap) { const p = clamp((lt - l.t) / Math.max(.5, l.e - l.t), 0, 1); const n = LYN[i]; const q = Math.round(p * 100) / 100; if (n._p !== q) { n._p = q; n.style.setProperty('--p', q); } return; }
        if (!ws || !l.w) return;
        let j = -1; for (let k = 0; k < l.w.length; k++) { if (l.w[k].t <= lt) j = k; else break; }
        if (j !== LY.wi) { for (let k = 0; k < ws.length; k++) { const on = k < j; if (ws[k]._s !== on) { ws[k]._s = on; ws[k].classList.toggle('sg', on); } if (k !== j && ws[k]._c) { ws[k]._c = 0; ws[k].classList.remove('cw'); ws[k].style.removeProperty('--p'); } } LY.wi = j; if (j >= 0) { ws[j]._c = 1; if (!ws[j].dataset.x) ws[j].dataset.x = ws[j].textContent; ws[j].classList.add('cw'); } }
        if (j >= 0) { const z = l.w[j], p = clamp((lt - z.t) / Math.max(.08, (z.e || l.e) - z.t), 0, 1), q = Math.round(p * 50) / 50; if (ws[j]._p !== q) { ws[j]._p = q; ws[j].style.setProperty('--p', (q * 100) + '%'); if (q >= 1) { ws[j].classList.add('sg'); ws[j].classList.remove('cw'); ws[j]._c = 0; ws[j].style.removeProperty('--p'); } } }
    }
    function lyMeasure() { const box = $('#np-lys'); if (!box || !LYN.length) return; LYOFF = LYN.map((n) => n.offsetTop + n.offsetHeight / 2); LYH = box.clientHeight; }
    function lyScroll(force) {
        const box = $('#np-lys'); if (!box || LY.ci < -1 || !LYN.length) return;
        if (!force && Date.now() < LY.user) return;
        if (!LYOFF.length || !LYH) lyMeasure();
        const i = Math.max(0, LY.ci), y = (LYOFF[i] || 0) - LYH * .4;
        try { box.scrollTo({ top: Math.max(0, y), behavior: (force === 'jump' || reduced()) ? 'auto' : 'smooth' }); } catch (e) { box.scrollTop = y; }
    }
    function lyTrShow(i) {
        const l = LY.L[i]; if (!l || l.gap) return; const n = LYN[i]; if (!n || n.querySelector('.ms-tr')) { lyTrPre(i + 1); return; }
        const s = D.createElement('small'); s.className = 'ms-tr'; s.textContent = '…'; n.appendChild(s);
        trLine(l.x).then((t) => { s.textContent = t || 'Translation unavailable'; LYOFF = []; }); lyTrPre(i + 1);
    }
    function lyTrPre(i) { const L = LY.L; while (L && L[i] && L[i].gap) i++; if (L && L[i]) trLine(L[i].x).catch(() => { }); }
    function trCode() { try { const L = W.LRW && LRW.lang(); if (L && L.c) return L; } catch (e) { } return { c: 'uz', n: 'Uzbek', f: '🇺🇿' }; }
    async function trLine(x) {
        const c = trCode().c, k = c + '|' + x; if (LY.trm[k]) return LY.trm[k];
        let r = '';
        try { if (W.LRW && LRW.tr) { const o = await LRW.tr(x, c); r = o && o.m ? String(o.m) : ''; } } catch (e) { r = ''; }
        if (!r) { try { const d = await getJ('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(c) + '&dt=t&q=' + encodeURIComponent(x), 8000); r = ((d && d[0]) || []).map((z) => z && z[0]).filter(Boolean).join('').trim(); } catch (e) { r = ''; } }
        if (r) { const ta = D.createElement('textarea'); ta.innerHTML = r; r = ta.value; LY.trm[k] = r; } return r;
    }
    function setOff(dv) { const t = cur(); if (!t) return; LY.off = Math.round(clamp(LY.off + dv, -10, 10) * 10) / 10; if (LY.off) LY.offs[t.id] = LY.off; else delete LY.offs[t.id]; const ks = Object.keys(LY.offs); if (ks.length > 300) delete LY.offs[ks[0]]; LSs('ms_off', LY.offs); const o = $('#np-off'); if (o) o.textContent = (LY.off > 0 ? '+' : '') + LY.off.toFixed(1) + 's'; LY.ci = -2; lyTick(true); buzz(5); }

    /* ======================================================================
       UI SHELL
       ====================================================================== */
    let EL = null, NP = null, MINI = null, SH = null, VIEW = null, NAV = [], LISTS = {}, HEROT = 0, HEROI = 0, built = false, skipPop = 0, npOpen = false, mode = 'art';
    const wide = () => W.innerWidth >= 900 && W.innerHeight >= 560;
    const docked = () => !!EL && wide();
    const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
    const uname = () => { try { const n = state.user.firstName || state.user.name; if (n) return String(n).split(' ')[0]; } catch (e) { } try { const u = JSON.parse(localStorage.getItem('lunarise_user') || '{}'); return String(u.firstName || '').split(' ')[0]; } catch (e) { return ''; } };

    function buildShell() {
        if (built) return; built = true; css();
        MINI = D.createElement('div'); MINI.id = 'ms-mini'; MINI.setAttribute('data-no-guard', ''); MINI.setAttribute('role', 'region'); MINI.setAttribute('aria-label', 'Now playing');
        MINI.innerHTML = '<button type="button" class="mi-open" data-a="np-open" aria-label="Open now playing"><span class="mi-art ms-art" id="mi-art"></span><span class="mi-tx"><b id="mi-t"></b><small id="mi-a"></small></span></button>' +
            '<button type="button" class="ms-ib mi-like" data-a="like" aria-label="Like" id="mi-like">' + ic('heart') + '</button>' +
            '<button type="button" class="ms-ib mi-pp" data-a="pp" aria-label="Play" id="mi-pp">' + ic('play') + '</button>' +
            '<button type="button" class="ms-ib" data-a="next" aria-label="Next song">' + ic('next') + '</button><i class="mi-pr" aria-hidden="true"><i id="mi-pr"></i></i>' +
            '<button type="button" class="mi-x" data-a="mini-x" aria-label="Close player"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>';
        D.body.appendChild(MINI);
        NP = D.createElement('div'); NP.id = 'ms-np'; NP.setAttribute('data-no-guard', ''); NP.setAttribute('role', 'dialog'); NP.setAttribute('aria-label', 'Now playing'); NP.dataset.mode = 'art';
        NP.innerHTML = '<div class="np-bg" aria-hidden="true"><div class="np-bgi" id="np-bgi"></div><i></i></div>' +
            '<header class="np-top" id="np-drag"><button type="button" class="ms-ib np-down" data-a="np-close" aria-label="Close player">' + ic('down') + '</button><div class="np-from"><small>Playing from</small><b id="np-ctx">Music</b></div><button type="button" class="ms-ib" data-a="np-more" aria-label="More options">' + ic('more') + '</button></header>' +
            '<div class="np-body"><div class="np-artw"><div class="np-art ms-art" id="np-art"></div></div>' +
            '<section class="np-ly" id="np-ly" aria-label="Lyrics"><div class="np-lys" id="np-lys" tabindex="-1"></div><div class="np-lyt" id="np-lyt"></div></section>' +
            '<section class="np-q" id="np-q" aria-label="Queue"></section></div>' +
            '<div class="np-meta"><div class="np-mart ms-art" id="np-mart" aria-hidden="true"></div><div class="np-tt"><h2 id="np-t">Not playing</h2><p id="np-a"></p></div><button type="button" class="ms-ib np-like" data-a="like" id="np-like" aria-label="Like">' + ic('heart') + '</button></div>' +
            '<div class="np-seek" id="np-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0"><div class="sk-tr"><i class="sk-fill" id="sk-fill"></i></div><i class="sk-kn" id="sk-kn"><i></i></i></div>' +
            '<div class="np-tm"><span id="np-c">0:00</span><span id="np-d">0:00</span></div>' +
            '<div class="np-ctl"><button type="button" class="ms-ib sm" data-a="shuf" id="np-shuf" aria-label="Shuffle" aria-pressed="false">' + ic('shuf') + '</button><button type="button" class="ms-ib md" data-a="prev" aria-label="Previous song">' + ic('prev') + '</button><button type="button" class="np-pp" data-a="pp" id="np-pp" aria-label="Play">' + ic('play') + '</button><button type="button" class="ms-ib md" data-a="next" aria-label="Next song">' + ic('next') + '</button><button type="button" class="ms-ib sm" data-a="rep" id="np-rep" aria-label="Repeat" aria-pressed="false">' + ic('rep') + '<em></em></button></div>' +
            '<div class="np-ext" id="np-ext"></div>';
        D.body.appendChild(NP);
        SH = D.createElement('div'); SH.id = 'ms-sh'; SH.setAttribute('data-no-guard', ''); SH.hidden = true; D.body.appendChild(SH);
        [MINI, NP, SH].forEach((x) => { x.addEventListener('click', onClick); x.addEventListener('keydown', onKeyIn); });
        D.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.classList.contains('ms-im')) t.classList.add('ok'); }, true);
        D.addEventListener('error', (e) => { const t = e.target; if (!t || t.tagName !== 'IMG' || !(t.classList.contains('ms-im') || t.closest('#ms,#ms-np,#ms-mini,#ms-sh'))) return; const s = t.getAttribute('src') || '', k = +(t.dataset.fb || 0), m = s.match(/^https:\/\/[^/]+(\/content\/.+)$/), alt = ['creatornode.audius.co', 'audius-content-1.figment.io']; if (m && k < alt.length && s.indexOf(alt[k]) < 0) { t.dataset.fb = k + 1; t.src = 'https://' + alt[k] + m[1]; return; } if (t.classList.contains('ms-im')) t.remove(); else t.style.visibility = 'hidden'; }, true);
        seekBind(); dragBind(); lyBind();
        D.addEventListener('keydown', onKey);
        addEventListener('popstate', onPop);
        addEventListener('resize', () => { navH(); layout(); LYOFF = []; });
        addEventListener('online', () => { paintOffline(); });
        addEventListener('offline', () => { paintOffline(); toast("You're offline", 'wifi'); });
        D.addEventListener('visibilitychange', () => { if (!D.hidden) { tickAll(true); if (LY.L) lyScroll('jump'); loop(); } });
        try { RM.addEventListener && RM.addEventListener('change', () => { }); } catch (e) { }
        paintExt(); paintNow(); navH();
    }
    function navH() {
        if (!MINI) return; let h = 0;
        try { const n = $('.n2-bot'); if (n && n.offsetParent !== null && getComputedStyle(n).display !== 'none') { const r = n.getBoundingClientRect(); if (r.top < innerHeight && r.height < 160) h = Math.max(0, innerHeight - r.top); } } catch (e) { }
        D.documentElement.style.setProperty('--ms-nav', h + 'px');
    }
    function layout() { const w = !!EL && wide(); D.documentElement.classList.toggle('ms-wide', w); if (w && NP) { NP.classList.add('dock'); } else if (NP) NP.classList.remove('dock'); if (w && LY.L) { LYOFF = []; } }

    /* open / close */
    function open(o) {
        o = o || {};
        try { buildShell(); } catch (e) { console.error(e); if (OLD.open) return OLD.open(); return; }
        if (!EL) {
            EL = D.createElement('div'); EL.id = 'ms'; EL.setAttribute('data-no-guard', ''); EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'LunaRise Music');
            EL.innerHTML = '<div class="ms-glow" aria-hidden="true"><i></i><i></i></div>' +
                '<header class="ms-top"><button type="button" class="ms-ib ms-back" data-a="back" aria-label="Back">' + ic('back') + '</button><div class="ms-ttl" id="ms-ttl"></div><button type="button" class="ms-ib" data-a="settings" aria-label="Music settings">' + ic('filter') + '</button></header>' +
                '<main class="ms-main" id="ms-main" tabindex="-1"></main>' +
                '<nav class="ms-tabs" aria-label="Music sections"><button type="button" data-a="tab" data-t="home">' + ic('home') + '<span>Home</span></button><button type="button" data-a="tab" data-t="search">' + ic('search') + '<span>Search</span></button><button type="button" data-a="tab" data-t="lib">' + ic('lib') + '<span>Library</span></button></nav>';
            D.body.appendChild(EL);
            EL.addEventListener('click', onClick); EL.addEventListener('input', onInput); EL.addEventListener('keydown', onKeyIn);
            $('#ms-main', EL).addEventListener('scroll', onScroll, { passive: true });
            D.documentElement.classList.add('ms-open', 'ms-lock');
            pushH();
            requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
            NAV = []; VIEW = null;
            layout(); tint(PL.tint || null);
            loadCat().then(() => { if (EL && VIEW && (VIEW.v === 'home' || VIEW.v === 'search')) paint(false); });
        }
        if (o.q != null) openSearch(o.q); else if (o.tab === 'fav') { go('home', {}, true); go('list', { k: 'fav' }); } else if (o.tab === 'rec') { go('home', {}, true); go('list', { k: 'rec' }); } else if (o.tab) go(o.tab, {}, true); else if (!VIEW) go('home', {}, true);
        if (o.np) npShow(true);
        paintNow();
    }
    function closeApp(quiet) {
        if (!EL) return;
        clearInterval(HEROT); closeSheet();
        const el = EL; EL = null; VIEW = null; NAV = [];
        el.classList.remove('on'); D.documentElement.classList.remove('ms-open', 'ms-lock', 'ms-wide'); if (NP) NP.classList.remove('dock');
        if (npOpen) { npOpen = false; NP.classList.remove('open'); }
        setTimeout(() => el.remove(), reduced() ? 0 : 320);
        if (!quiet) release();
        paintNow(); navH(); setTimeout(navH, 400);
    }
    function pushH() { try { if (!(history.state && history.state.ms)) history.pushState({ ms: 1 }, ''); } catch (e) { } }
    function release() { if (EL || npOpen) return; try { if (history.state && history.state.ms) { skipPop++; setTimeout(() => { skipPop = 0; }, 1200); history.back(); } } catch (e) { } }
    function onPop() {
        if (skipPop > 0) { skipPop--; return; }
        if (!EL && !npOpen) return;
        if (SH && !SH.hidden) closeSheet();
        else if (npOpen && !docked()) npShow(false, true);
        else if (EL && NAV.length) { VIEW = NAV.pop(); paint(true); }
        else if (EL) { closeApp(true); return; }
        if (EL || npOpen) { try { history.pushState({ ms: 1 }, ''); } catch (e) { } }
    }
    function back() {
        if (SH && !SH.hidden) { closeSheet(); return; }
        if (npOpen && !docked()) { npShow(false); return; }
        if (NAV.length) { VIEW = NAV.pop(); paint(true); return; }
        closeApp();
    }
    function onKey(e) {
        if (!EL && !npOpen) return;
        const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
        if (e.key === 'Escape') { e.preventDefault(); back(); return; }
        if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === ' ' || e.code === 'Space') { if (t && (t.tagName === 'BUTTON' || t.getAttribute('role') === 'button')) return; e.preventDefault(); toggle(); }
        else if (e.key === 'ArrowRight' && t.id !== 'np-seek') { e.preventDefault(); if (e.shiftKey) next(false); else seekTo((au ? au.currentTime : 0) + 5); }
        else if (e.key === 'ArrowLeft' && t.id !== 'np-seek') { e.preventDefault(); if (e.shiftKey) prev(); else seekTo((au ? au.currentTime : 0) - 5); }
        else if ((e.key === 'l' || e.key === 'L') && cur()) { npShow(true); setMode(mode === 'ly' ? 'art' : 'ly'); }
    }
    function onKeyIn(e) {
        const t = e.target;
        if (t.id === 'ms-q' && e.key === 'Enter') { e.preventDefault(); remember(t.value); t.blur(); liveSearch(t.value, true); }
        if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[data-a][role="button"]')) { e.preventDefault(); t.click(); }
        if (t.id === 'ms-nm' && e.key === 'Enter') { e.preventDefault(); const b = $('[data-a="nm-ok"]', SH); b && b.click(); }
    }
    let scT = 0;
    function onScroll(e) { const m = e.target, y = m.scrollTop > 40; if (y !== m._y) { m._y = y; EL && EL.classList.toggle('scrolled', y); } }

    function go(v, a, root) { if (VIEW && !root) NAV.push(VIEW); if (root) NAV = []; VIEW = { v, a: a || {} }; paint(true); }
    function openSearch(q) { if (!EL) { open({ q }); return; } go('search', {}, true); const i = $('#ms-q', EL); if (i) { i.value = q || ''; doSearch(q || ''); if (q) liveSearch(q, true); } }

    /* ---------- render helpers ---------- */
    function img(t, sz) { return t && t.art ? '<img class="ms-im" src="' + esc(t.art) + '" alt="" loading="lazy" decoding="async"' + (sz ? ' sizes="' + sz + '"' : '') + '>' : ''; }
    function artBox(t, cls) { const c = hashCol((t && (t.id + t.a)) || 'x'); return '<span class="ms-art ' + (cls || '') + '" style="--h:' + c.join(' ') + '" aria-hidden="true">' + ic('note', 'ms-ph') + img(t) + '</span>'; }
    const badges = (t) => (t.x ? '<b class="ms-e" title="Explicit" aria-label="Explicit">E</b>' : '') + (t.w ? '<b class="ms-ws" title="Word-by-word lyrics">' + ic('spark') + '</b>' : '');
    function reg(k, list) { LISTS[k] = list; return k; }
    function card(t, k, i, big) {
        return '<button type="button" class="ms-card' + (big ? ' big' : '') + '" data-a="play" data-l="' + k + '" data-i="' + i + '" data-id="' + esc(t.id) + '" aria-label="' + esc(t.t + ' by ' + t.a) + '">' + artBox(t, 'ms-ac') + '<span class="ms-ct"><b>' + esc(t.t) + '</b><small>' + esc(t.a) + (t.v ? VER : '') + '</small></span><i class="ms-eq" aria-hidden="true"><i></i><i></i><i></i></i></button>';
    }
    function row(t, k, i, num) {
        const live = !t.lid && !(BYID[t.id]), old = t.s && t.s !== 'a';
        return '<div class="ms-row" role="button" tabindex="0" data-a="play" data-l="' + k + '" data-i="' + i + '" data-id="' + esc(t.id) + '">' + (num ? '<span class="ms-n">' + num + '</span>' : '') + artBox(t, 'ms-ar') +
            '<span class="ms-rt"><b>' + esc(t.t) + '</b><small>' + badges(t) + esc(t.a) + (t.v ? VER : '') + (old ? ' · <em>Unavailable</em>' : live ? ' · <em>No synced lyrics</em>' : '') + '</small></span>' +
            '<span class="ms-d">' + (t.d ? fmt(t.d) : '') + '</span><button type="button" class="ms-ib sm" data-a="more" data-l="' + k + '" data-i="' + i + '" aria-label="More options for ' + esc(t.t) + '">' + ic('more') + '</button></div>';
    }
    function shelf(title, sub, list, key, seeKey) {
        if (!list.length) return '';
        const k = reg(key, list);
        return '<section class="ms-sec"><div class="ms-sh"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (seeKey ? '<button type="button" class="ms-see" data-a="see" data-k="' + esc(seeKey) + '">See all</button>' : '') + '</div>' +
            '<div class="ms-rail" role="list">' + list.slice(0, 18).map((t, i) => card(t, k, i)).join('') + '</div></section>';
    }
    const byP = (a, b) => b.p - a.p;
    function lists() {
        const all = clean(CAT);
        const top = all.slice().sort(byP);
        const sing = all.filter((t) => t.w).sort(byP);
        const fresh = all.filter((t) => t.y).sort((a, b) => (+b.y - +a.y) || byP(a, b));
        const kids = CAT.filter((t) => !t.x && !/aggress|fiery|rowdy|gritty|sensual|defiant/i.test(t.m)).sort(byP);
        const gen = {}; all.forEach((t) => { if (t.g) (gen[t.g] = gen[t.g] || []).push(t); });
        const moods = {}; all.forEach((t) => { if (t.m) (moods[t.m] = moods[t.m] || []).push(t); });
        return { all, top, sing, fresh, kids, gen, moods };
    }
    function listFor(k) {
        const L = lists();
        if (k === 'top') return { title: 'Top charts', sub: 'Most played songs with synced lyrics', list: L.top, icon: 'gauge' };
        if (k === 'sing') return { title: 'Sing along', sub: 'Every word lights up as it is sung', list: L.sing, icon: 'mic' };
        if (k === 'fresh') return { title: 'New releases', sub: 'The newest songs in the catalog', list: L.fresh, icon: 'spark' };
        if (k === 'kids') return { title: 'Family friendly', sub: 'Clean lyrics, positive moods', list: L.kids, icon: 'shield' };
        if (k === 'all') return { title: 'All songs', sub: L.all.length + ' songs', list: L.top, icon: 'note' };
        if (k === 'fav') return { title: 'Liked songs', sub: '', list: M().fav.map(fromStore).filter(Boolean), icon: 'heart', lib: 'fav' };
        if (k === 'rec') return { title: 'Recently played', sub: '', list: M().rec.map(fromStore).filter(Boolean), icon: 'clock', lib: 'rec' };
        if (k.startsWith('g:')) { const g = k.slice(2); return { title: g, sub: 'Genre', list: (L.gen[g] || []).sort(byP), icon: 'note' }; }
        if (k.startsWith('m:')) { const g = k.slice(2); return { title: g, sub: 'Mood', list: (L.moods[g] || []).sort(byP), icon: 'spark' }; }
        if (k.startsWith('a:')) { const a = k.slice(2); return { title: a, sub: 'Artist', list: CAT.filter((t) => t.a === a).sort(byP), icon: 'user' }; }
        return { title: 'Songs', list: [], icon: 'note' };
    }

    function paint(top) {
        if (!EL || !VIEW) return;
        clearInterval(HEROT); LISTS = {};
        const m = $('#ms-main', EL), v = VIEW.v, tab = v === 'search' ? 'search' : (v === 'lib' || v === 'pl' || (v === 'list' && /^(fav|rec)$/.test(VIEW.a.k))) ? 'lib' : 'home';
        $$('.ms-tabs button', EL).forEach((b) => { const on = b.dataset.t === tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
        EL.dataset.v = v; EL.classList.toggle('sub', NAV.length > 0);
        $('.ms-back', EL).setAttribute('aria-label', NAV.length ? 'Back' : 'Close music');
        let h = '', ttl = '';
        if (v === 'home') { h = vHome(); ttl = 'Music'; }
        else if (v === 'search') { h = vSearch(); ttl = 'Search'; }
        else if (v === 'lib') { h = vLib(); ttl = 'Library'; }
        else if (v === 'list') { const o = listFor(VIEW.a.k); h = vList(o, VIEW.a.k); ttl = o.title; }
        else if (v === 'pl') { const p = M().pl[VIEW.a.p]; if (!p) { VIEW = { v: 'lib', a: {} }; return paint(top); } h = vList({ title: p.name, sub: 'Playlist', list: p.tracks.map(fromStore).filter(Boolean), icon: 'list', pl: VIEW.a.p }, 'pl:' + VIEW.a.p); ttl = p.name; }
        $('#ms-ttl', EL).textContent = ttl;
        m.innerHTML = '<div class="ms-page">' + h + '</div>';
        if (top) { m.scrollTop = 0; m._y = false; EL.classList.remove('scrolled'); }
        if (v === 'home') heroGo();
        if (v === 'search') { const i = $('#ms-q', EL); if (i && VIEW.a.q) i.value = VIEW.a.q; doSearch(i ? i.value : ''); if (!('ontouchstart' in W) && i) setTimeout(() => i.focus({ preventScroll: true }), 60); }
        pager(m); paintNow(); paintOffline();
    }
    function vHome() {
        if (!CATP || (!CAT.length && !LIVE)) { loadCat(); return skel(); }
        const L = lists();
        if (!L.all.length) return '<div class="ms-empty">' + ic(navigator.onLine ? 'note' : 'wifi') + '<h3>' + (navigator.onLine ? 'No songs yet' : "You're offline") + '</h3><p>' + (navigator.onLine ? 'The music catalog could not be loaded.' : 'Connect to the internet to stream music. Lyrics you opened before still work.') + '</p><button type="button" class="ms-btn" data-a="retry">Try again</button></div>';
        const hero = L.top.filter((t) => t.art).slice(0, 6); reg('hero', hero);
        let h = '<section class="ms-hello"><p>' + esc(greet()) + (uname() ? ', ' + esc(uname()) : '') + '</p><h1>Learn English with the songs you love</h1>' +
            '<div class="ms-chips"><button type="button" class="ms-chip' + (M().hx ? ' on' : '') + '" data-a="hx" aria-pressed="' + (M().hx ? 'true' : 'false') + '">' + ic(M().hx ? 'check' : 'shield') + 'Hide explicit</button><button type="button" class="ms-chip" data-a="see" data-k="sing">' + ic('mic') + 'Sing along</button><button type="button" class="ms-chip" data-a="see" data-k="kids">' + ic('shield') + 'Family friendly</button><button type="button" class="ms-chip" data-a="shuffle-all">' + ic('shuf') + 'Shuffle all</button></div></section>' +
            '<div id="ms-off"></div>';
        if (hero.length) {
            h += '<section class="ms-hero" id="ms-hero" aria-roledescription="carousel" aria-label="Featured songs">' + hero.map((t, i) => '<div class="ms-hs' + (i === 0 ? ' on' : '') + '" data-i="' + i + '" style="--h:' + (COL[t.art] || hashCol(t.id + t.a)).join(' ') + '" aria-hidden="' + (i ? 'true' : 'false') + '"><div class="ms-hsbg">' + img(t) + '</div><div class="ms-hsin">' + artBox(t, 'ms-hsart') + '<div class="ms-hstx"><small>' + (t.w ? ic('spark') + 'Word-by-word lyrics' : 'Featured') + '</small><h2>' + esc(t.t) + '</h2><p>' + esc(t.a) + (t.v ? VER : '') + '</p><span class="ms-hsmeta">' + esc([t.g, t.y, fmt(t.d)].filter(Boolean).join(' · ')) + '</span><div class="ms-hsact"><button type="button" class="ms-btn pri" data-a="play" data-l="hero" data-i="' + i + '">' + ic('play') + 'Play</button><button type="button" class="ms-ib ms-gl" data-a="likeid" data-id="' + esc(t.id) + '" aria-label="Like ' + esc(t.t) + '" aria-pressed="' + isFav(t) + '">' + ic('heart') + '</button></div></div></div></div>').join('') +
                '<div class="ms-hsdots" role="tablist">' + hero.map((t, i) => '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-a="hero" data-i="' + i + '" aria-label="Featured song ' + (i + 1) + '"></button>').join('') + '</div></section>';
        }
        const rec = M().rec.map(fromStore).filter(ok).slice(0, 8);
        if (rec.length >= 2) { const k = reg('recent', rec); h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Jump back in</h2></div><button type="button" class="ms-see" data-a="see" data-k="rec">See all</button></div><div class="ms-quick">' + rec.slice(0, 6).map((t, i) => '<button type="button" class="ms-qk" data-a="play" data-l="' + k + '" data-i="' + i + '" data-id="' + esc(t.id) + '">' + artBox(t, 'ms-aq') + '<b>' + esc(t.t) + '</b><i class="ms-eq" aria-hidden="true"><i></i><i></i><i></i></i></button>').join('') + '</div></section>'; }
        h += shelf('Sing along', 'Word-by-word karaoke lyrics', L.sing, 'sing', 'sing');
        if (L.top.length) {
            const k = reg('top', L.top), t20 = L.top.slice(0, 20), cols = [];
            for (let c = 0; c < t20.length; c += 4) cols.push('<div class="ms-col">' + t20.slice(c, c + 4).map((t, j) => row(t, k, c + j, c + j + 1)).join('') + '</div>');
            h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Top charts</h2><p>Most played this season</p></div><button type="button" class="ms-see" data-a="see" data-k="top">See all</button></div><div class="ms-rail cols">' + cols.join('') + '</div></section>';
        }
        h += shelf('New releases', 'Fresh songs with synced lyrics', L.fresh, 'fresh', 'fresh');
        const gs = Object.keys(L.gen).filter((g) => L.gen[g].length >= 4).sort((a, b) => L.gen[b].length - L.gen[a].length);
        gs.slice(0, 5).forEach((g) => { h += shelf(g, '', L.gen[g].slice().sort(byP), 'g:' + g, 'g:' + g); });
        const ms_ = Object.keys(L.moods).filter((g) => L.moods[g].length >= 3).sort((a, b) => L.moods[b].length - L.moods[a].length).slice(0, 10);
        if (ms_.length) h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Moods</h2><p>Pick a feeling</p></div></div><div class="ms-moods">' + ms_.map((g) => { const c = hashCol('mood' + g); const t = L.moods[g].find((x) => x.art); return '<button type="button" class="ms-mood" data-a="see" data-k="m:' + esc(g) + '" style="--h:' + c.join(' ') + '"><b>' + esc(g) + '</b><small>' + L.moods[g].length + ' songs</small>' + (t ? '<span class="ms-mmart">' + img(t) + '</span>' : '') + '</button>'; }).join('') + '</div></section>';
        h += shelf('Family friendly', 'Clean lyrics for everyone', L.kids, 'kids', 'kids');
        gs.slice(5, 9).forEach((g) => { h += shelf(g, '', L.gen[g].slice().sort(byP), 'g:' + g, 'g:' + g); });
        h += '<button type="button" class="ms-all" data-a="see" data-k="all">' + ic('list') + 'Browse all ' + L.all.length + ' songs' + ic('right') + '</button>';
        h += '<p class="ms-foot">' + (LIVE ? 'Live from Audius. Synced lyrics appear when LRCLIB has an exact match.' : 'Full songs stream from Audius. Time-synced lyrics from LRCLIB, matched to each recording.') + '</p>';
        return h;
    }
    const skel = () => '<div class="ms-skel"><i class="h"></i><i class="b"></i><div><i></i><i></i><i></i></div><div><i></i><i></i><i></i></div></div>';
    function heroGo() {
        clearInterval(HEROT); HEROI = 0; const h = $('#ms-hero', EL); if (!h) return;
        const slides = $$('.ms-hs', h); slides.forEach((s, i) => { const t = LISTS.hero[i]; if (t) colorOf(t).then((c) => { s.style.setProperty('--h', c.join(' ')); }); });
        if (slides.length < 2 || reduced()) return;
        HEROT = setInterval(() => { if (D.hidden || !EL || EL.dataset.v !== 'home') return; heroTo((HEROI + 1) % slides.length); }, 6500);
        let sx = 0, sy = 0;
        h.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        h.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { heroTo((HEROI + (dx < 0 ? 1 : -1) + slides.length) % slides.length); heroGo2(); } }, { passive: true });
    }
    function heroGo2() { clearInterval(HEROT); const n = $$('#ms-hero .ms-hs', EL).length; HEROT = setInterval(() => { if (D.hidden || !EL || EL.dataset.v !== 'home') return; heroTo((HEROI + 1) % n); }, 8000); }
    function heroTo(i) { const h = EL && $('#ms-hero', EL); if (!h) return; HEROI = i; $$('.ms-hs', h).forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); }); $$('.ms-hsdots button', h).forEach((b, k) => b.classList.toggle('on', k === i)); }

    function vSearch() {
        return '<div class="ms-sbar"><label class="ms-sf">' + ic('search') + '<input id="ms-q" type="search" placeholder="Songs, artists, genres" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search music"><button type="button" class="ms-ib sm" data-a="q-clear" aria-label="Clear search" hidden>' + ic('x') + '</button></label></div><div id="ms-sr"></div>';
    }
    let SQ = '', LQ = '', LT = 0, LIVEQ = null;
    function onInput(e) { if (e.target.id !== 'ms-q') return; const q = e.target.value; VIEW && (VIEW.a.q = q); const x = $('[data-a="q-clear"]', EL); if (x) x.hidden = !q; clearTimeout(scT); scT = setTimeout(() => doSearch(q), 90); clearTimeout(LT); if (q.trim().length >= 3) LT = setTimeout(() => liveSearch(q), 750); }
    function score(t, toks, q) { const tt = t.t.toLowerCase(), aa = t.a.toLowerCase(); let s = 0; if (tt === q) s += 12; if (tt.startsWith(q)) s += 6; if (aa.startsWith(q)) s += 5; if (tt.includes(q)) s += 3; if (aa.includes(q)) s += 3; toks.forEach((k) => { if (tt.includes(k)) s += 1; if (aa.includes(k)) s += 1; }); return s + Math.log10(1 + t.p) / 3; }
    function doSearch(q) {
        const box = EL && $('#ms-sr', EL); if (!box) return; SQ = q = String(q || '').trim().toLowerCase();
        const x = $('[data-a="q-clear"]', EL); if (x) x.hidden = !q;
        if (!q) {
            const rs = LSg('ms_rs', []), L = lists(), gs = Object.keys(L.gen).sort((a, b) => L.gen[b].length - L.gen[a].length);
            box.innerHTML = (rs.length ? '<section class="ms-sec"><div class="ms-sh"><div><h2>Recent searches</h2></div><button type="button" class="ms-see" data-a="rs-clear">Clear</button></div><div class="ms-rs">' + rs.map((r) => '<button type="button" class="ms-chip" data-a="rs" data-q="' + esc(r) + '">' + ic('clock') + esc(r) + '</button>').join('') + '</div></section>' : '') +
                '<section class="ms-sec"><div class="ms-sh"><div><h2>Browse</h2></div></div><div class="ms-moods">' + gs.map((g) => { const t = L.gen[g].find((z) => z.art); return '<button type="button" class="ms-mood" data-a="see" data-k="g:' + esc(g) + '" style="--h:' + hashCol('g' + g).join(' ') + '"><b>' + esc(g) + '</b><small>' + L.gen[g].length + ' songs</small>' + (t ? '<span class="ms-mmart">' + img(t) + '</span>' : '') + '</button>'; }).join('') + '</div></section>';
            return;
        }
        const toks = q.split(/\s+/).filter(Boolean), pool = clean(CAT), hits = [];
        for (const t of pool) { if (toks.every((k) => t.k.includes(k))) hits.push([score(t, toks, q), t]); }
        hits.sort((a, b) => b[0] - a[0]); const res = hits.map((h) => h[1]);
        const arts = {}; res.forEach((t) => { if (t.a.toLowerCase().includes(q) || toks.every((k) => t.a.toLowerCase().includes(k))) arts[t.a] = (arts[t.a] || 0) + 1; });
        const al = Object.keys(arts).slice(0, 8);
        const k = reg('sr', res);
        let h = '';
        if (res.length) {
            const t = res[0];
            h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Top result</h2></div></div><button type="button" class="ms-top1" data-a="play" data-l="' + k + '" data-i="0" data-id="' + esc(t.id) + '">' + artBox(t, 'ms-at1') + '<span><b>' + esc(t.t) + '</b><small>' + badges(t) + esc(t.a) + (t.v ? VER : '') + '</small><em>' + esc([t.g, t.y].filter(Boolean).join(' · ')) + '</em></span><span class="ms-fab">' + ic('play') + '</span></button></section>';
            if (al.length) h += '<div class="ms-rs ms-arts">' + al.map((a) => '<button type="button" class="ms-chip" data-a="see" data-k="a:' + esc(a) + '">' + ic('user') + esc(a) + '</button>').join('') + '</div>';
            h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Songs</h2><p>' + res.length + ' with synced lyrics</p></div></div><div class="ms-rows" data-pg="' + k + '"></div></section>';
        } else h += '<div class="ms-empty sm">' + ic('search') + '<h3>No catalog songs for “' + esc(q) + '”</h3><p>Try another spelling, or look below for results from all of Audius.</p></div>';
        h += '<section class="ms-sec" id="ms-live"><div class="ms-sh"><div><h2>All of Audius</h2><p>Full songs; lyrics shown only when an exact match exists</p></div></div><div id="ms-lr">' + (LQ === q && LIVEQ ? liveHTML(LIVEQ) : '<button type="button" class="ms-btn" data-a="live">' + ic('search') + 'Search all of Audius</button>') + '</div></section>';
        box.innerHTML = h; pager(box);
    }
    function liveHTML(list) { if (!list.length) return '<p class="ms-mut">Nothing found on Audius.</p>'; const k = reg('lv', list); return '<div class="ms-rows">' + list.map((t, i) => row(t, k, i)).join('') + '</div>'; }
    async function liveSearch(q, now_) {
        q = String(q || '').trim().toLowerCase(); if (!q || q.length < 2) return; if (LQ === q && LIVEQ) return;
        const box = () => EL && $('#ms-lr', EL); const b = box(); if (b) b.innerHTML = '<div class="ms-spin" role="status" aria-label="Searching"></div>';
        LQ = q; LIVEQ = null;
        try {
            const d = await aget('/tracks/search?query=' + encodeURIComponent(q) + '&limit=30&app_name=' + APP);
            if (LQ !== q) return;
            LIVEQ = (d.data || []).filter((x) => x.is_streamable !== false && !x.is_stream_gated && x.duration > 45).map(nT).filter(Boolean).map((t) => BYID[t.id] || t);
            const bb = box(); if (bb && SQ === q) { bb.innerHTML = liveHTML(LIVEQ); }
        } catch (e) { const bb = box(); if (bb) bb.innerHTML = '<p class="ms-mut">' + (navigator.onLine ? 'Audius search is not reachable right now.' : "You're offline.") + ' <button type="button" class="ms-link" data-a="live">Retry</button></p>'; LQ = ''; }
    }
    function remember(q) { q = String(q || '').trim(); if (q.length < 2) return; const rs = LSg('ms_rs', []).filter((x) => x.toLowerCase() !== q.toLowerCase()); rs.unshift(q); LSs('ms_rs', rs.slice(0, 10)); }

    function vLib() {
        const m = M(), f = m.fav.length, r = m.rec.length;
        let h = '<section class="ms-libtop"><button type="button" class="ms-lt fav" data-a="see" data-k="fav"><span class="ms-lti">' + ic('heart') + '</span><b>Liked songs</b><small>' + f + ' song' + (f === 1 ? '' : 's') + '</small></button><button type="button" class="ms-lt rec" data-a="see" data-k="rec"><span class="ms-lti">' + ic('clock') + '</span><b>Recently played</b><small>' + r + ' song' + (r === 1 ? '' : 's') + '</small></button></section>';
        h += '<section class="ms-sec"><div class="ms-sh"><div><h2>Playlists</h2></div><button type="button" class="ms-see" data-a="pl-new">' + ic('plus') + 'New</button></div>';
        if (m.pl.length) h += '<div class="ms-rows">' + m.pl.map((p, i) => { const ts_ = p.tracks.map(fromStore).filter(Boolean); return '<div class="ms-row ms-pl" role="button" tabindex="0" data-a="pl-open" data-p="' + i + '">' + mosaic(ts_) + '<span class="ms-rt"><b>' + esc(p.name) + '</b><small>Playlist · ' + p.tracks.length + ' song' + (p.tracks.length === 1 ? '' : 's') + '</small></span><button type="button" class="ms-ib sm" data-a="pl-menu" data-p="' + i + '" aria-label="Playlist options">' + ic('more') + '</button></div>'; }).join('') + '</div>';
        else h += '<div class="ms-empty sm">' + ic('list') + '<h3>Make your first playlist</h3><p>Collect songs to practise, then sing them again any time.</p><button type="button" class="ms-btn pri" data-a="pl-new">' + ic('plus') + 'New playlist</button></div>';
        h += '</section>';
        const saved = (() => { try { return (state.user.savedWords || []).length; } catch (e) { return 0; } })();
        if (saved) h += '<p class="ms-foot">' + saved + ' words saved to My words — tap “Save word” in lyrics to add more.</p>';
        return h;
    }
    function mosaic(list) { const a = list.filter((t) => t.art).slice(0, 4); if (a.length < 4) return artBox(a[0] || list[0] || { id: 'pl' }, 'ms-ar'); return '<span class="ms-art ms-ar ms-mos" aria-hidden="true">' + a.map((t) => img(t)).join('') + '</span>'; }
    function vList(o, key) {
        const list = o.lib === 'rec' || o.lib === 'fav' || o.pl != null ? o.list : clean(o.list); const k = reg(key, list); const tot = list.reduce((a, t) => a + (t.d || 0), 0);
        const head = o.pl != null || o.lib ? mosaic(list) : artBox(list.find((t) => t.art) || { id: key }, 'ms-ar');
        let h = '<section class="ms-lh" style="--h:' + hashCol(key).join(' ') + '"><div class="ms-lhart">' + (o.lib === 'fav' ? '<span class="ms-art ms-ar ms-alt">' + ic('heart') + '</span>' : head) + '</div><div class="ms-lhtx"><small>' + esc(o.sub || '') + '</small><h1>' + esc(o.title) + '</h1><p>' + list.length + ' song' + (list.length === 1 ? '' : 's') + (tot ? ' · ' + Math.round(tot / 60) + ' min' : '') + '</p></div>' +
            '<div class="ms-lhact">' + (list.length ? '<button type="button" class="ms-btn pri" data-a="playall" data-l="' + k + '">' + ic('play') + 'Play</button><button type="button" class="ms-btn" data-a="shufall" data-l="' + k + '">' + ic('shuf') + 'Shuffle</button>' : '') + (o.pl != null ? '<button type="button" class="ms-ib ms-gl" data-a="pl-menu" data-p="' + o.pl + '" aria-label="Playlist options">' + ic('more') + '</button>' : '') + (o.lib === 'rec' && list.length ? '<button type="button" class="ms-btn" data-a="rec-clear">Clear</button>' : '') + '</div></section>';
        if (!list.length) h += '<div class="ms-empty sm">' + ic(o.icon || 'note') + '<h3>' + (o.lib === 'fav' ? 'Songs you like appear here' : o.lib === 'rec' ? 'Nothing played yet' : o.pl != null ? 'This playlist is empty' : 'No songs here') + '</h3><p>' + (o.lib === 'fav' ? 'Tap the heart on any song to save it.' : o.pl != null ? 'Open a song’s menu and choose “Add to playlist”.' : 'Play something from Home to get started.') + '</p></div>';
        else h += '<div class="ms-rows" data-pg="' + k + '" data-num="' + (key === 'top' ? 1 : 0) + '"></div>';
        return h;
    }
    /* paginated rows: 40 at a time, more as you scroll */
    let IO = null;
    function pager(root) {
        $$('[data-pg]', root).forEach((box) => { box._n = 0; more(box); });
    }
    function more(box) {
        const k = box.dataset.pg, list = LISTS[k] || [], n = box._n || 0, step = n ? 60 : 40, num = box.dataset.num === '1';
        if (n >= list.length) return;
        const s = box.querySelector('.ms-sent'); if (s) s.remove();
        box.insertAdjacentHTML('beforeend', list.slice(n, n + step).map((t, j) => row(t, k, n + j, num ? n + j + 1 : 0)).join('') + (n + step < list.length ? '<i class="ms-sent" aria-hidden="true"></i>' : ''));
        box._n = n + step; paintNow();
        const ns = box.querySelector('.ms-sent');
        if (ns) { if (!IO && 'IntersectionObserver' in W) IO = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { IO.unobserve(en.target); const b = en.target.parentElement; if (b) more(b); } }), { rootMargin: '600px 0px' }); if (IO) IO.observe(ns); else more(box); }
    }

    /* ---------- now playing ---------- */
    function npShow(on, fromPop) {
        if (!NP) buildShell();
        if (on && !cur()) { toast('Pick a song to start', 'note'); return; }
        if (docked()) { npOpen = false; NP.classList.remove('open'); if (on) paintNow(); return; }
        if (on === npOpen) return;
        npOpen = !!on; NP.classList.toggle('open', npOpen); NP.style.transform = '';
        D.documentElement.classList.toggle('ms-np-open', npOpen);
        if (npOpen) { pushH(); paintNow(); tickAll(true); setTimeout(() => { LYOFF = []; if (LY.L) lyScroll('jump'); }, 380); loop(); }
        else { if (!fromPop) release(); closeSheet(); }
        paintMini();
    }
    function setMode(m) {
        mode = m === mode && m !== 'art' ? 'art' : m; NP.dataset.mode = mode;
        $$('#np-ext [data-a="mode"]').forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        if (mode === 'ly') { LYOFF = []; setTimeout(() => { LYOFF = []; LY.ci = -2; lyTick(true); lyScroll('jump'); }, 30); if (!LS_tip && LY.L) { LS_tip = 1; LSs('ms_tip', 1); setTimeout(() => toast('Tip: tap a line to jump there · hold a word to learn it', 'book'), 900); } }
        if (mode === 'q') paintQueue();
        buzz(5);
    }
    let LS_tip = LSg('ms_tip', 0);
    function paintExt() {
        const e = $('#np-ext'); if (!e) return;
        const sl = PL.sleepAt ? Math.ceil((PL.sleepAt - Date.now()) / 60000) + ' min' : PL.sleepEnd ? 'End' : 'Sleep';
        e.innerHTML = '<button type="button" data-a="mode" data-m="ly" class="' + (mode === 'ly' ? 'on' : '') + '" aria-pressed="' + (mode === 'ly') + '">' + ic('lyr') + '<span>Lyrics</span></button>' +
            '<button type="button" data-a="speed" class="' + (PL.rate !== 1 ? 'on' : '') + '" aria-label="Playback speed ' + PL.rate + '×">' + ic('gauge') + '<span>' + PL.rate + '×</span></button>' +
            '<button type="button" data-a="sleep" id="np-sleep" class="' + (PL.sleepAt || PL.sleepEnd ? 'on' : '') + '">' + ic('moon') + '<span>' + sl + '</span></button>' +
            '<button type="button" data-a="addpl">' + ic('plus') + '<span>Add</span></button>' +
            '<button type="button" data-a="mode" data-m="q" class="' + (mode === 'q' ? 'on' : '') + '" aria-pressed="' + (mode === 'q') + '">' + ic('queue') + '<span>Queue</span></button>';
    }
    function tint(c) {
        if (!c) c = [92, 80, 190]; PL.tint = c; const v = c.join(' ');
        [NP, MINI, EL].forEach((x) => { if (x) x.style.setProperty('--tc', v); });
    }
    function paintMini() {
        if (!MINI) return; const t = cur();
        const show = !!t && !npOpen && !(EL && docked());
        MINI.classList.toggle('on', show); D.documentElement.classList.toggle('ms-has-mini', show && !EL);
    }
    function paintNow() {
        const t = cur(); paintMini();
        if (MINI && t) {
            const a = $('#mi-art', MINI); if (a._id !== t.id) { a._id = t.id; a.innerHTML = ic('note', 'ms-ph') + img(t); a.style.setProperty('--h', hashCol(t.id + t.a).join(' ')); }
            $('#mi-t', MINI).textContent = t.t; $('#mi-a', MINI).textContent = t.a;
        }
        if (NP && t) {
            const a = $('#np-art', NP); if (a._id !== t.id) {
                a._id = t.id; a.style.setProperty('--h', hashCol(t.id + t.a).join(' ')); a.innerHTML = ic('note', 'ms-ph') + img(t); $('#np-mart', NP).innerHTML = img(t);
                $('#np-bgi', NP).style.backgroundImage = t.art ? 'url("' + t.art.replace(/"/g, '%22') + '")' : 'none';
                $('#np-t', NP).textContent = t.t; $('#np-a', NP).innerHTML = esc(t.a) + (t.v ? VER : '') + (t.x ? ' <b class="ms-e">E</b>' : '');
                if (mode === 'q') paintQueue();
            }
            $('#np-ctx', NP).textContent = PL.ctx || 'Music';
        }
        if (NP) NP.classList.toggle('empty', !t);
        const f = isFav(t);
        $$('[data-a="like"]').forEach((b) => { b.classList.toggle('on', f); b.setAttribute('aria-pressed', f); b.setAttribute('aria-label', f ? 'Remove from Liked songs' : 'Add to Liked songs'); });
        $$('[data-a="likeid"]').forEach((b) => { const on = M().fav.some((x) => String(x.id) === b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        if (EL) { const id = t ? t.id : ''; $$('[data-id]', EL).forEach((r) => { const on = r.dataset.id === id; if (r._on !== on) { r._on = on; r.classList.toggle('now', on); } }); }
        const sm = $('#np-shuf'), rp = $('#np-rep'), m = M();
        if (sm) { sm.classList.toggle('on', !!m.shuf); sm.setAttribute('aria-pressed', !!m.shuf); }
        if (rp) { rp.classList.toggle('on', !!m.rep); rp.setAttribute('aria-pressed', !!m.rep); rp.querySelector('em').textContent = m.rep === 2 ? '1' : ''; rp.setAttribute('aria-label', m.rep === 2 ? 'Repeat one' : m.rep === 1 ? 'Repeat all' : 'Repeat'); }
        paintPP(); hub();
    }
    function paintPP() {
        const p = !!(au && !au.paused && cur());
        $$('[data-a="pp"]').forEach((b) => { if (b._p !== p) { b._p = p; b.innerHTML = ic(p ? 'pause' : 'play'); b.setAttribute('aria-label', p ? 'Pause' : 'Play'); } });
        [MINI, NP, EL].forEach((x) => { if (x) x.classList.toggle('playing', p); });
        hub();
    }
    function hub() { const s = D.getElementById('mu-hub-sub'), t = cur(); if (s) s.textContent = t ? (au && !au.paused ? '▶ ' : '⏸ ') + t.t + ' — ' + t.a : 'Search songs, save favorites, study with lo-fi'; const h = D.getElementById('mu-hub'); if (h) h.classList.toggle('playing', !!(au && !au.paused)); }
    function paintOffline() { const o = EL && $('#ms-off', EL); if (o) o.innerHTML = navigator.onLine ? '' : '<div class="ms-offl">' + ic('wifi') + "<span>You're offline. Songs need the internet; lyrics you opened before still work.</span></div>"; }
    function paintQueue() {
        const q = $('#np-q'); if (!q) return;
        if (!PL.q.length) { q.innerHTML = '<div class="ms-empty sm">' + ic('queue') + '<h3>Queue is empty</h3></div>'; return; }
        const k = reg('queue', PL.q), up = PL.q.length - PL.i - 1;
        q.innerHTML = '<div class="ms-nqh"><b>Now playing</b></div>' + qrow(PL.q[PL.i], PL.i, true) + '<div class="ms-nqh"><b>Up next</b><small>' + (up > 0 ? up + ' song' + (up === 1 ? '' : 's') : M().rep === 1 ? 'Repeating the queue' : 'Autoplay picks similar songs') + '</small></div>' + PL.q.slice(PL.i + 1, PL.i + 101).map((t, j) => qrow(t, PL.i + 1 + j)).join('');
    }
    function qrow(t, i, curr) { return '<div class="ms-row q' + (curr ? ' now' : '') + '" role="button" tabindex="0" data-a="q-jump" data-i="' + i + '">' + artBox(t, 'ms-ar') + '<span class="ms-rt"><b>' + esc(t.t) + '</b><small>' + esc(t.a) + '</small></span>' + (curr ? '<i class="ms-eq" aria-hidden="true"><i></i><i></i><i></i></i>' : '<button type="button" class="ms-ib sm" data-a="q-rm" data-i="' + i + '" aria-label="Remove from queue">' + ic('x') + '</button>') + '</div>'; }

    /* lyrics panel */
    function paintLy() {
        const box = $('#np-lys'), tl = $('#np-lyt'); if (!box) return;
        LYN = []; LYW = []; LYOFF = [];
        const t = cur();
        if (LY.st === 'ok' && LY.L) {
            box.innerHTML = '<div class="ms-lypad"></div>' + LY.L.map((l, i) => l.gap ? '<p class="ms-ly ms-gap" data-i="' + i + '" aria-label="Instrumental"><i></i><i></i><i></i></p>' : '<p class="ms-ly" data-i="' + i + '">' + l.w.map((z, j) => '<span class="ms-w" data-j="' + j + '">' + esc(z.x) + '</span>').join('') + '</p>').join('') + '<div class="ms-lypad"></div><p class="ms-lysrc">' + (LY.wsync ? 'Word-by-word timing' : 'Line-by-line timing') + ' · Lyrics from LRCLIB</p>';
            LYN = $$('p.ms-ly', box); LYW = LYN.map((n) => $$('.ms-w', n));
            box.classList.add('ok'); LY.ci = -2; requestAnimationFrame(() => { lyMeasure(); lyTick(true); lyScroll('jump'); });
        } else {
            box.classList.remove('ok');
            const msg = { loading: '<div class="ms-lyst"><div class="ms-spin"></div><p>Loading lyrics…</p></div>', inst: '<div class="ms-lyst">' + ic('note') + '<h3>Instrumental</h3><p>This song has no lyrics. Enjoy the music.</p></div>', none: '<div class="ms-lyst">' + ic('lyr') + '<h3>No synced lyrics</h3><p>' + (t && !t.lid ? 'This recording isn’t in the lyrics catalog, and no exact match was found.' : 'Lyrics are not available for this song.') + '</p></div>', err: '<div class="ms-lyst">' + ic('wifi') + '<h3>Lyrics didn’t load</h3><p>Check your connection.</p><button type="button" class="ms-btn" data-a="ly-retry">Try again</button></div>', off: '<div class="ms-lyst">' + ic('wifi') + "<h3>You're offline</h3><p>Lyrics will load when you reconnect.</p></div>", idle: '' };
            if (LY.st === 'plain') box.innerHTML = '<div class="ms-lyst sm"><p>These lyrics aren’t time-synced.</p></div>' + LY.plain.map((x) => x.trim() ? '<p class="ms-ly ms-pl">' + esc(x) + '</p>' : '<p class="ms-ly ms-sp"></p>').join('');
            else box.innerHTML = msg[LY.st] || '';
            box.scrollTop = 0;
        }
        if (tl) tl.innerHTML = LY.st === 'ok' ? '<div class="ms-loff" role="group" aria-label="Lyrics timing"><button type="button" class="ms-ib sm" data-a="ly-off" data-d="-0.5" aria-label="Show lyrics earlier">−</button><span><small>Timing</small><b id="np-off">' + (LY.off > 0 ? '+' : '') + LY.off.toFixed(1) + 's</b></span><button type="button" class="ms-ib sm" data-a="ly-off" data-d="0.5" aria-label="Show lyrics later">+</button></div><button type="button" class="ms-ltb' + (LY.tr ? ' on' : '') + '" data-a="ly-tr" aria-pressed="' + LY.tr + '">' + ic('tr') + '<span>Translate</span></button><button type="button" class="ms-ltb' + (LY.learn ? ' on' : '') + '" data-a="ly-learn" aria-pressed="' + LY.learn + '">' + ic('book') + '<span>Words</span></button>' : '';
        if (NP) NP.classList.toggle('learn', LY.learn);
    }
    function lyBind() {
        const box = $('#np-lys');
        const mark = () => { LY.user = Date.now() + 2800; };
        box.addEventListener('wheel', mark, { passive: true }); box.addEventListener('touchmove', mark, { passive: true });
        let hold = 0, held = false, sx = 0, sy = 0;
        box.addEventListener('pointerdown', (e) => { const w = e.target.closest('.ms-w'); held = false; sx = e.clientX; sy = e.clientY; clearTimeout(hold); if (!w) return; hold = setTimeout(() => { held = true; buzz(12); wordCard(w); }, 430); });
        box.addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) clearTimeout(hold); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => box.addEventListener(ev, () => clearTimeout(hold)));
        box.addEventListener('contextmenu', (e) => { if (e.target.closest('.ms-w')) e.preventDefault(); });
        box.addEventListener('click', (e) => {
            if (held) { held = false; e.preventDefault(); return; }
            const w = e.target.closest('.ms-w'); if (w && LY.learn) { wordCard(w); return; }
            const p = e.target.closest('p.ms-ly[data-i]'); if (!p || !LY.L) return;
            const l = LY.L[+p.dataset.i]; if (!l) return;
            LY.user = 0; seekTo(Math.max(0, l.t + LY.off - LEAD + .05)); if (au && au.paused) toggle(); buzz(6);
        });
    }
    function wordOf(s) { return String(s || '').replace(/[“”"(),.!?;:…\[\]{}]/g, '').replace(/^['‘’]+|['‘’]+$/g, '').replace(/[’‘]/g, "'").trim(); }
    function wordCard(span) {
        const raw = wordOf(span.textContent); if (!raw || !/[a-z]/i.test(raw)) return;
        const w = raw === 'I' ? 'I' : raw.toLowerCase();
        const p = span.closest('p.ms-ly'), line = p && LY.L && LY.L[+p.dataset.i] ? LY.L[+p.dataset.i].x : '';
        const L = trCode(), saved = (() => { try { return W.LRB && LRB.hasWord ? LRB.hasWord(w) : (state.user.savedWords || []).some((x) => String(x).toLowerCase() === w); } catch (e) { return false; } })();
        const ctx = line ? esc(line).replace(new RegExp('(^|[^A-Za-z\'])(' + raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=[^A-Za-z\']|$)', 'i'), '$1<mark>$2</mark>') : '';
        sheet('<div class="ms-wc"><div class="ms-wch"><div><h3>' + esc(w) + '</h3><p id="wc-pos"></p></div><button type="button" class="ms-ib ms-gl" data-a="say" data-w="' + esc(w) + '" aria-label="Listen">' + ic('spk') + '</button></div>' +
            '<div class="ms-wctr"><span class="ms-fl">' + esc(L.f || '') + '</span><div><small>' + esc(L.n || 'Translation') + '</small><b id="ms-wctr">…</b></div></div><p class="ms-wcdef" id="ms-wcdef"></p>' + (ctx ? '<blockquote class="ms-wcctx">' + ctx + '</blockquote>' : '') +
            '<div class="ms-wcact"><button type="button" class="ms-btn pri' + (saved ? ' done' : '') + '" data-a="saveword" data-w="' + esc(w) + '">' + ic(saved ? 'check' : 'mark') + (saved ? 'Saved' : 'Save word') + '</button><button type="button" class="ms-btn" data-a="dict" data-w="' + esc(w) + '">' + ic('book') + 'Dictionary</button></div></div>', 'Word');
        const fill = (id, v) => { const el = $('#' + id, SH); if (el) el.textContent = v; };
        (async () => { let t = ''; try { const h = W.LRW && LRW.hit && LRW.hit(w, L.c); t = h && h.m ? h.m : ''; if (!t && W.LRW && LRW.tr) { const o = await LRW.tr(w, L.c); t = o && o.m ? o.m : ''; } } catch (e) { } if (!t) t = await trLine(w).catch(() => ''); fill('ms-wctr', t || '—'); })();
        (async () => {
            let e = null; try { if (W.LRB && LRB.wd) e = LRB.wd.peek(w) || await LRB.wd.get(w, false); } catch (x) { e = null; }
            if (!e || !e.def) { try { const d = await getJ('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w), 8000); const m0 = d && d[0] && d[0].meanings && d[0].meanings[0]; if (m0) e = { pos: m0.partOfSpeech, def: (m0.definitions[0] || {}).definition }; } catch (x) { } }
            fill('wc-pos', e && e.pos ? e.pos : ''); fill('ms-wcdef', e && e.def ? e.def : '');
        })();
    }
    function saveWord(w) {
        let added = false;
        try { if (W.LRB && LRB.saveWord) added = LRB.saveWord(w); else { const u = state.user; u.savedWords = u.savedWords || []; if (!u.savedWords.some((x) => String(x).toLowerCase() === w.toLowerCase())) { u.savedWords.push(w); added = true; } save(); } } catch (e) { }
        try { const u = state.user, d = new Date().toISOString().slice(0, 10); if (added) { u.savedLog = u.savedLog || {}; u.savedLog[d] = (u.savedLog[d] || 0) + 1; save(); } } catch (e) { }
        toast(added ? 'Saved “' + w + '” to My words' : '“' + w + '” is already in My words', 'mark');
        const b = $('[data-a="saveword"]', SH); if (b) { b.classList.add('done'); b.innerHTML = ic('check') + 'Saved'; }
    }
    function say(w) { try { if (W.LRB && LRB.speak) { LRB.speak(w, { acc: 'US', rate: .9 }); return; } } catch (e) { } try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = .9; speechSynthesis.speak(u); } catch (e) { } }

    /* seek bar + loop */
    let drag = null;
    function seekBind() {
        const s = $('#np-seek');
        const pAt = (x) => clamp((x - drag.l) / drag.w, 0, 1);
        s.addEventListener('pointerdown', (e) => { if (!cur()) return; const r = s.getBoundingClientRect(); drag = { l: r.left, w: r.width || 1, p: 0 }; try { s.setPointerCapture(e.pointerId); } catch (x) { } s.classList.add('drag'); drag.p = pAt(e.clientX); seekPaint(drag.p, true); e.preventDefault(); });
        s.addEventListener('pointermove', (e) => { if (!drag) return; drag.p = pAt(e.clientX); seekPaint(drag.p, true); });
        const up = () => { if (!drag) return; const p = drag.p; drag = null; s.classList.remove('drag'); seekTo(p * dur()); };
        s.addEventListener('pointerup', up); s.addEventListener('pointercancel', () => { drag = null; s.classList.remove('drag'); tickAll(true); });
        s.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); seekTo((au ? au.currentTime : 0) + 5); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); seekTo((au ? au.currentTime : 0) - 5); } else if (e.key === 'Home') { e.preventDefault(); seekTo(0); } else if (e.key === 'End') { e.preventDefault(); seekTo(dur() - 2); } });
    }
    let lastSec = -1, lastP = -1, lastMini = -1;
    function seekPaint(p, dragging) {
        const f = $('#sk-fill'), k = $('#sk-kn'); if (!f) return;
        f.style.transform = 'translateX(' + ((p - 1) * 100).toFixed(3) + '%)'; k.style.transform = 'translateX(' + (p * 100).toFixed(3) + '%)';
        if (dragging) { const d = dur(); $('#np-c').textContent = fmt(p * d); $('#np-d').textContent = '-' + fmt(d - p * d); lastSec = -1; }
    }
    function tickAll(force) {
        if (!au) return; const d = dur(), c = au.currentTime || 0, p = d ? clamp(c / d, 0, 1) : 0;
        const npVis = npOpen || (EL && docked());
        if (npVis && !drag && (force || Math.abs(p - lastP) > .0004)) { lastP = p; seekPaint(p); }
        const sec = Math.floor(c);
        if (npVis && !drag && (force || sec !== lastSec)) { lastSec = sec; $('#np-c').textContent = fmt(c); $('#np-d').textContent = '-' + fmt(Math.max(0, d - c)); const s = $('#np-seek'); s.setAttribute('aria-valuemax', Math.round(d)); s.setAttribute('aria-valuenow', Math.round(c)); s.setAttribute('aria-valuetext', fmt(c) + ' of ' + fmt(d)); }
        if (MINI && MINI.classList.contains('on') && (force || Math.abs(p - lastMini) > .002)) { lastMini = p; const m = $('#mi-pr'); if (m) m.style.transform = 'scaleX(' + p.toFixed(4) + ')'; }
        if (npVis && LY.L && (mode === 'ly' || force)) lyTick();
        if (Date.now() - posT > 4000) { posT = Date.now(); posState(); }
    }
    let RAF = 0;
    function loop() { if (RAF) return; const f = () => { RAF = 0; if (!au || au.paused || D.hidden) { tickAll(); return; } tickAll(); RAF = requestAnimationFrame(f); }; RAF = requestAnimationFrame(f); }

    /* swipe the player down to close it */
    function dragBind() {
        let y0 = 0, dy = 0, on = false, t0 = 0;
        const zone = (e) => !docked() && npOpen && (e.target.closest('#np-drag') || (mode === 'art' && e.target.closest('.np-artw')));
        NP.addEventListener('pointerdown', (e) => { if (!zone(e) || e.target.closest('button')) return; on = true; y0 = e.clientY; dy = 0; t0 = now(); NP.classList.add('dragging'); });
        NP.addEventListener('pointermove', (e) => { if (!on) return; dy = Math.max(0, e.clientY - y0); NP.style.transform = 'translateY(' + dy + 'px)'; });
        const end = () => { if (!on) return; on = false; NP.classList.remove('dragging'); const v = dy / Math.max(1, now() - t0); if (dy > 140 || (dy > 40 && v > .6)) npShow(false); else NP.style.transform = ''; };
        NP.addEventListener('pointerup', end); NP.addEventListener('pointercancel', end);
    }

    /* ---------- sheets ---------- */
    function sheet(html, label) {
        if (!SH) buildShell();
        SH.innerHTML = '<div class="ms-scrim" data-a="sh-close"></div><div class="ms-box" role="dialog" aria-modal="true" aria-label="' + esc(label || 'Options') + '"><i class="ms-grab" aria-hidden="true"></i>' + html + '</div>';
        SH.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => SH.classList.add('on')));
        const f = $('input,button:not(.ms-scrim)', $('.ms-box', SH)); setTimeout(() => { try { (f || SH).focus({ preventScroll: true }); } catch (e) { } }, 60);
        pushH();
    }
    function closeSheet() { if (!SH || SH.hidden) return; SH.classList.remove('on'); setTimeout(() => { if (!SH.classList.contains('on')) { SH.hidden = true; SH.innerHTML = ''; } }, reduced() ? 0 : 220); }
    function trackSheet(t, ctxKey) {
        SH._t = t; SH._k = ctxKey; const f = isFav(t), inPl = ctxKey && ctxKey.startsWith('pl:'), inRec = ctxKey === 'rec';
        sheet('<div class="ms-shd">' + artBox(t, 'ms-ar') + '<div><b>' + esc(t.t) + '</b><small>' + esc(t.a) + '</small></div></div><div class="ms-slist">' +
            (ok(t) ? '<button type="button" data-a="s-next">' + ic('next') + 'Play next</button><button type="button" data-a="s-queue">' + ic('queue') + 'Add to queue</button>' : '') +
            '<button type="button" data-a="s-like">' + ic('heart', f ? 'red' : '') + (f ? 'Remove from Liked songs' : 'Add to Liked songs') + '</button>' +
            (ok(t) ? '<button type="button" data-a="s-pl">' + ic('plus') + 'Add to playlist</button>' : '') +
            (BYID[t.id] && CAT.some((x) => x.a === t.a && x.id !== t.id) ? '<button type="button" data-a="s-artist">' + ic('user') + 'More from ' + esc(t.a) + '</button>' : '') +
            (inPl ? '<button type="button" data-a="s-rmpl">' + ic('trash') + 'Remove from this playlist</button>' : '') +
            (inRec ? '<button type="button" data-a="s-rmrec">' + ic('trash') + 'Remove from history</button>' : '') +
            '</div>', 'Song options');
    }
    function plPicker(t) {
        SH._t = t; const p = M().pl;
        sheet('<div class="ms-shd"><div><b>Add to playlist</b><small>' + esc(t.t) + '</small></div></div><div class="ms-slist">' + '<button type="button" data-a="s-plnew">' + ic('plus') + 'New playlist…</button>' + p.map((x, i) => { const has = x.tracks.some((y) => same(y, t)); return '<button type="button" data-a="s-pladd" data-p="' + i + '">' + mosaic(x.tracks.map(fromStore).filter(Boolean)) + '<span>' + esc(x.name) + '<small>' + x.tracks.length + ' songs</small></span>' + (has ? ic('check', 'ck') : '') + '</button>'; }).join('') + '</div>', 'Add to playlist');
    }
    function nameSheet(title, val, cb) {
        SH._cb = cb;
        sheet('<div class="ms-shd"><div><b>' + esc(title) + '</b></div></div><div class="ms-sform"><input id="ms-nm" maxlength="40" value="' + esc(val || '') + '" placeholder="Playlist name" aria-label="Playlist name" autocomplete="off"><div class="ms-wcact"><button type="button" class="ms-btn" data-a="sh-close">Cancel</button><button type="button" class="ms-btn pri" data-a="nm-ok">Save</button></div></div>', title);
        setTimeout(() => { const i = $('#ms-nm', SH); if (i) { i.focus(); i.select(); } }, 80);
    }
    function addToPl(i, t) { const p = M().pl[i]; if (!p || !t) return; if (!p.tracks.some((x) => same(x, t))) { p.tracks.push(slim(t)); save(); toast('Added to “' + p.name + '”', 'check'); } else toast('Already in “' + p.name + '”', 'check'); }
    function newPl(t) { nameSheet('New playlist', 'My playlist ' + (M().pl.length + 1), (n) => { const m = M(); m.pl.push({ name: n, tracks: t ? [slim(t)] : [] }); save(); toast(t ? 'Added to “' + n + '”' : 'Playlist created', 'check'); if (EL && VIEW && VIEW.v === 'lib') paint(false); }); }
    function plMenu(i) {
        const p = M().pl[i]; if (!p) return; SH._p = i;
        sheet('<div class="ms-shd">' + mosaic(p.tracks.map(fromStore).filter(Boolean)) + '<div><b>' + esc(p.name) + '</b><small>' + p.tracks.length + ' songs</small></div></div><div class="ms-slist"><button type="button" data-a="p-ren">' + ic('edit') + 'Rename</button><button type="button" data-a="p-del" class="danger">' + ic('trash') + 'Delete playlist</button></div>', 'Playlist options');
    }
    function sleepSheet() {
        const o = [[15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'], ['end', 'End of this song']];
        sheet('<div class="ms-shd"><div><b>Sleep timer</b><small>' + (PL.sleepAt ? 'Stops in ' + Math.ceil((PL.sleepAt - Date.now()) / 60000) + ' min' : PL.sleepEnd ? 'Stops at the end of this song' : 'Music fades out and stops') + '</small></div></div><div class="ms-slist">' + o.map((x) => '<button type="button" data-a="s-sleep" data-v="' + x[0] + '">' + ic('moon') + x[1] + '</button>').join('') + ((PL.sleepAt || PL.sleepEnd) ? '<button type="button" data-a="s-sleep" data-v="0" class="danger">' + ic('x') + 'Turn off timer</button>' : '') + '</div>', 'Sleep timer');
    }
    function settingsSheet() {
        const m = M();
        sheet('<div class="ms-shd"><div><b>Music settings</b></div></div><div class="ms-slist"><button type="button" data-a="s-hx" role="switch" aria-checked="' + !!m.hx + '">' + ic('shield') + '<span>Hide explicit songs<small>Songs with explicit lyrics are hidden everywhere</small></span><i class="ms-sw' + (m.hx ? ' on' : '') + '"></i></button><button type="button" data-a="s-lang">' + ic('tr') + '<span>Translation language<small>' + esc((trCode().f || '') + ' ' + (trCode().n || '')) + '</small></span></button></div><p class="ms-snote">Full songs stream from Audius. Lyrics come from LRCLIB and are matched to each recording’s exact length.</p>', 'Music settings');
    }

    /* ---------- one click handler for everything ---------- */
    function trk(b) { const l = LISTS[b.dataset.l]; return l ? l[+b.dataset.i] : null; }
    function ctxName(k) { if (!k) return 'Music'; if (k === 'hero') return 'Featured'; if (k === 'sr' || k === 'lv') return 'Search'; if (k === 'recent' || k === 'rec') return 'Recently played'; if (k === 'fav') return 'Liked songs'; if (k.startsWith('pl:')) { const p = M().pl[+k.slice(3)]; return p ? p.name : 'Playlist'; } const o = listFor(k); return o.title || 'Music'; }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b) return;
        const a = b.dataset.a;
        switch (a) {
            case 'back': back(); break;
            case 'tab': go(b.dataset.t, {}, true); break;
            case 'settings': settingsSheet(); break;
            case 'play': {
                const t = trk(b); if (!t) break; const l = LISTS[b.dataset.l];
                if (cur() && same(cur(), t) && au) { if (au.paused) toggle(); npShow(true); break; }
                if (b.dataset.l === 'lv' && !BYID[t.id]) setQueue([t], 0, 'Audius search'); else setQueue(l, +b.dataset.i, ctxName(b.dataset.l));
                if (!docked() && cur()) npShow(true);
                break;
            }
            case 'more': { const t = trk(b); if (t) trackSheet(t, b.dataset.l); break; }
            case 'see': { const k = b.dataset.k; go('list', { k }); break; }
            case 'hero': heroTo(+b.dataset.i); heroGo2(); break;
            case 'hx': case 's-hx': { const m = M(); m.hx = !m.hx; save(); toast(m.hx ? 'Explicit songs hidden' : 'Explicit songs shown', 'shield'); if (a === 's-hx') { b.setAttribute('aria-checked', m.hx); const s = $('.ms-sw', b); s && s.classList.toggle('on', m.hx); } if (EL) paint(false); break; }
            case 's-lang': closeSheet(); try { if (W.LRLP && LRLP.open) { LRLP.open('fc'); break; } } catch (x) { } toast('Change it in Settings → Translation language', 'tr'); break;
            case 'shuffle-all': { const l = clean(CAT); if (!l.length) break; const m = M(); m.shuf = true; save(); setQueue(l, Math.floor(Math.random() * l.length), 'All songs'); if (!docked()) npShow(true); break; }
            case 'retry': CATP = null; LIVE = false; loadCat().then(() => paint(false)); paint(false); break;
            case 'rs': { const i = $('#ms-q', EL); i.value = b.dataset.q; VIEW.a.q = b.dataset.q; doSearch(b.dataset.q); liveSearch(b.dataset.q, true); break; }
            case 'rs-clear': LSs('ms_rs', []); doSearch(''); break;
            case 'q-clear': { const i = $('#ms-q', EL); i.value = ''; VIEW.a.q = ''; doSearch(''); i.focus(); break; }
            case 'live': { const i = $('#ms-q', EL); if (i) { remember(i.value); LQ = ''; liveSearch(i.value, true); } break; }
            case 'playall': case 'shufall': { const l = LISTS[b.dataset.l] || []; if (!l.length) break; const m = M(); m.shuf = a === 'shufall'; save(); setQueue(l, a === 'shufall' ? Math.floor(Math.random() * l.length) : 0, ctxName(b.dataset.l)); if (!docked() && cur()) npShow(true); break; }
            case 'rec-clear': M().rec = []; save(); paint(false); toast('History cleared', 'trash'); break;
            case 'pl-new': newPl(null); break;
            case 'pl-open': if (e.target.closest('[data-a="pl-menu"]')) break; go('pl', { p: +b.dataset.p }); break;
            case 'pl-menu': plMenu(+b.dataset.p); break;
            case 'p-ren': { const i = SH._p, p = M().pl[i]; if (!p) break; nameSheet('Rename playlist', p.name, (n) => { p.name = n; save(); if (EL) paint(false); }); break; }
            case 'p-del': { const i = SH._p, p = M().pl[i]; if (!p) break; if (b.dataset.sure) { M().pl.splice(i, 1); save(); closeSheet(); toast('Playlist deleted', 'trash'); if (EL) { if (VIEW && VIEW.v === 'pl') { VIEW = NAV.pop() || { v: 'lib', a: {} }; } paint(false); } } else { b.dataset.sure = '1'; b.innerHTML = ic('trash') + 'Tap again to delete “' + esc(p.name) + '”'; } break; }
            case 'nm-ok': { const i = $('#ms-nm', SH), n = (i && i.value || '').trim().slice(0, 40); if (!n) { i && i.focus(); break; } const cb = SH._cb; closeSheet(); cb && cb(n); break; }
            case 'sh-close': closeSheet(); break;
            case 's-next': { const t = SH._t; closeSheet(); if (!PL.q.length) { setQueue([t], 0, 'Music'); break; } PL.q.splice(PL.i + 1, 0, fromStore(t)); PL.nk = -1; PL.pfDone = -1; toast('Plays next', 'next'); break; }
            case 's-queue': { const t = SH._t; closeSheet(); if (!PL.q.length) { setQueue([t], 0, 'Music'); break; } PL.q.push(fromStore(t)); PL.nk = -1; PL.pfDone = -1; toast('Added to queue', 'queue'); break; }
            case 's-like': { const t = SH._t; closeSheet(); like(t); break; }
            case 's-pl': plPicker(SH._t); break;
            case 's-plnew': newPl(SH._t); break;
            case 's-pladd': { const t = SH._t; closeSheet(); addToPl(+b.dataset.p, t); break; }
            case 's-artist': { const t = SH._t; closeSheet(); if (!EL) open({}); npShow(false); go('list', { k: 'a:' + t.a }); break; }
            case 's-rmpl': { const t = SH._t, p = M().pl[+String(SH._k).slice(3)]; closeSheet(); if (p) { p.tracks = p.tracks.filter((x) => !same(x, t)); save(); paint(false); toast('Removed from “' + p.name + '”', 'trash'); } break; }
            case 's-rmrec': { const t = SH._t; closeSheet(); M().rec = M().rec.filter((x) => !same(x, t)); save(); paint(false); break; }
            case 's-sleep': { const v = b.dataset.v; closeSheet(); if (v === '0') { stopSleep(); toast('Sleep timer off', 'moon'); } else setSleep(v === 'end' ? 'end' : +v); break; }
            case 'np-open': npShow(true); break;
            case 'np-close': npShow(false); break;
            case 'np-more': if (cur()) trackSheet(cur(), ''); break;
            case 'pp': toggle(); break;
            case 'next': next(false); buzz(6); break;
            case 'mini-x': stopAll(); buzz(6); break;
            case 'prev': prev(); buzz(6); break;
            case 'shuf': { const m = M(); m.shuf = !m.shuf; save(); PL.nk = -1; PL.pfDone = -1; paintNow(); toast(m.shuf ? 'Shuffle on' : 'Shuffle off', 'shuf'); break; }
            case 'rep': { const m = M(); m.rep = ((m.rep || 0) + 1) % 3; save(); PL.nk = -1; PL.pfDone = -1; paintNow(); toast(['Repeat off', 'Repeat all', 'Repeat this song'][m.rep], 'rep'); break; }
            case 'like': if (cur()) like(cur()); break;
            case 'likeid': { const t = BYID[b.dataset.id]; if (t) like(t); break; }
            case 'mode': setMode(b.dataset.m); break;
            case 'speed': { const r = [1, 1.25, .75], k = r.indexOf(PL.rate); setRate(r[(k + 1) % r.length]); break; }
            case 'sleep': sleepSheet(); break;
            case 'addpl': if (cur()) plPicker(cur()); break;
            case 'q-jump': if (e.target.closest('[data-a="q-rm"]')) break; playAt(+b.dataset.i); paintQueue(); break;
            case 'q-rm': { const i = +b.dataset.i; if (i === PL.i) break; PL.q.splice(i, 1); if (i < PL.i) PL.i--; PL.nk = -1; PL.pfDone = -1; paintQueue(); break; }
            case 'ly-off': setOff(+b.dataset.d); break;
            case 'ly-tr': LY.tr = !LY.tr; b.classList.toggle('on', LY.tr); b.setAttribute('aria-pressed', LY.tr); if (LY.tr) { toast('Translating lines to ' + (trCode().n || 'your language'), 'tr'); if (LY.ci >= 0) lyTrShow(LY.ci); } else { $$('#np-lys .ms-tr').forEach((x) => x.remove()); } LYOFF = []; break;
            case 'ly-learn': LY.learn = !LY.learn; b.classList.toggle('on', LY.learn); b.setAttribute('aria-pressed', LY.learn); NP.classList.toggle('learn', LY.learn); toast(LY.learn ? 'Tap any word to see its meaning' : 'Tap a line to jump there', 'book'); break;
            case 'ly-retry': if (cur()) lyricsFor(cur()); break;
            case 'say': say(b.dataset.w); break;
            case 'saveword': saveWord(b.dataset.w); break;
            case 'dict': { const w = b.dataset.w; closeSheet(); npShow(false); closeApp(); setTimeout(() => { try { W.navigateTo('dictionary'); } catch (x) { } setTimeout(() => { try { if (typeof W.searchWord === 'function') W.searchWord(w); else if (typeof searchWord === 'function') searchWord(w); } catch (x) { } }, 350); }, 120); break; }
        }
    }
    function like(t) {
        const m = M(), i = m.fav.findIndex((x) => same(x, t));
        if (i >= 0) { m.fav.splice(i, 1); toast('Removed from Liked songs', 'heart'); } else { m.fav.unshift(slim(t)); toast('Added to Liked songs', 'heart'); buzz(10); }
        save(); paintNow(); if (EL && VIEW && ((VIEW.v === 'list' && VIEW.a.k === 'fav') || VIEW.v === 'lib')) paint(false);
    }

    /* ---------- the rest of LunaRise opens Music through these ---------- */
    const OLD = { open: W.muOpen, close: W.muClose, np: W.muNp, quick: W.muQuick, tab: W.muTab };
    function hookAll() {
        if (!OLD.open && typeof W.muOpen === 'function' && !W.muOpen.__ms) OLD.open = W.muOpen;
        const mk = (f) => { f.__ms = 1; return f; };
        if (!(W.muOpen && W.muOpen.__ms)) W.muOpen = mk(function () { try { open({}); } catch (e) { console.error(e); if (OLD.open) OLD.open(); } });
        if (!(W.muClose && W.muClose.__ms)) { OLD.close = OLD.close || W.muClose; W.muClose = mk(function () { npShow(false); closeApp(); }); }
        if (!(W.muNp && W.muNp.__ms)) { OLD.np = OLD.np || W.muNp; W.muNp = mk(function (on) { if (on) { if (!EL) open({}); npShow(true); } else npShow(false); }); }
        if (!(W.muQuick && W.muQuick.__ms)) { OLD.quick = OLD.quick || W.muQuick; W.muQuick = mk(function (q) { open({ q: String(q || '') }); }); }
        if (!(W.muTab && W.muTab.__ms)) { OLD.tab = OLD.tab || W.muTab; W.muTab = mk(function (t) { open({ tab: ({ disc: 'home', fav: 'fav', rec: 'rec', pl: 'lib', queue: 'home' })[t] || 'home' }); }); }
        const nv = W.navigateTo;
        if (typeof nv === 'function' && !nv.__ms) {
            const w = function (v) { if (v === 'music') { open({}); return; } if (EL) closeApp(true); if (npOpen && !docked()) npShow(false, true); return nv.apply(this, arguments); };
            w.__ms = 1; for (const k in nv) { try { w[k] = nv[k]; } catch (e) { } } W.navigateTo = w;
        }
    }
    hookAll();
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hookAll); else setTimeout(hookAll, 0);
    addEventListener('load', () => { setTimeout(hookAll, 60); setTimeout(hookAll, 2500); });

    W.LRMS = { open: (o) => open(o || {}), close: () => { npShow(false); closeApp(); }, toggle, next, prev, np: (on) => npShow(on !== false), _: { PL, LY, get au() { return au; }, cat: () => CAT, seek: seekTo, mode: setMode } };

    /* ---------- styles ---------- */
    let CSSD = false;
    function css() {
        if (CSSD) return; CSSD = true;
        const s = D.createElement('style'); s.id = 'ms-css'; s.setAttribute('data-th-skip', '');
        s.textContent = `
html.ms-lock,html.ms-lock body{overflow:hidden!important}
#ms,#ms-np,#ms-mini,#ms-sh,#ms-toast{--bg:#07080e;--bg2:#10121c;--s1:rgba(255,255,255,.055);--s2:rgba(255,255,255,.09);--s3:rgba(255,255,255,.14);--ln:rgba(255,255,255,.08);--tx:#f6f7fb;--t2:rgba(236,238,250,.68);--t3:rgba(236,238,250,.46);--ac:#8b7cff;--ac2:#ff5c8a;--tc:92 80 190;--r1:22px;--r2:16px;--r3:12px;--sh:0 1px 0 rgba(255,255,255,.06) inset,0 12px 32px -14px rgba(0,0,0,.7);--ease:cubic-bezier(.2,.8,.2,1);
font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:var(--tx);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;box-sizing:border-box;letter-spacing:-.005em}
html.th-nature :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#34d399}html.th-sakura :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#f472b6}html.th-kitten :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#fb923c}html.th-shark :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#38bdf8}html.th-husky :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#f97316}html.th-mono :is(#ms,#ms-np,#ms-mini,#ms-sh){--ac:#a1a1aa}
:is(html.lm,html.light) :is(#ms,#ms-mini,#ms-sh,#ms-toast){--bg:#f5f6fa;--bg2:#eceef5;--s1:#fff;--s2:rgba(17,20,40,.05);--s3:rgba(17,20,40,.09);--ln:rgba(17,20,40,.08);--tx:#10121c;--t2:rgba(16,18,28,.66);--t3:rgba(16,18,28,.46);--ac:#6d5dfc;--sh:0 1px 2px rgba(15,23,42,.05),0 10px 26px -14px rgba(15,23,42,.25)}
:where(#ms,#ms-np,#ms-mini,#ms-sh,#ms-toast) *{box-sizing:border-box}
:where(#ms,#ms-np,#ms-mini,#ms-sh) button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;text-align:inherit}
:is(#ms,#ms-np,#ms-mini,#ms-sh) :focus-visible{outline:2px solid var(--ac);outline-offset:2px;border-radius:12px}
:where(#ms,#ms-np,#ms-mini,#ms-sh) :where(h1,h2,h3,p,blockquote){margin:0}
.ms-i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}.ms-i.ms-f{fill:currentColor;stroke:none}
.ms-ver{width:14px;height:14px;fill:#3b9cff;vertical-align:-2px;margin-left:4px;flex:none}
.ms-ib{position:relative;width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:var(--tx);transition-property:transform,background-color,color,opacity;transition-duration:.16s;transition-timing-function:ease-out;flex:none}
.ms-ib:hover{background:var(--s1)}.ms-ib:active{transform:scale(.92)}.ms-ib.sm{width:40px;height:40px}.ms-ib.sm .ms-i{width:20px;height:20px}
.ms-ib.ms-gl{background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff}
.ms-ib.on,.ms-ib[aria-pressed="true"]{color:var(--ac)}
[data-a="like"].on,[data-a="likeid"].on{color:var(--ac2)!important}[data-a="like"].on .ms-i,[data-a="likeid"].on .ms-i,.ms-i.red{fill:var(--ac2);stroke:var(--ac2)}
.ms-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border-radius:999px;background:var(--s2);color:var(--tx);font-size:15px;font-weight:650;white-space:nowrap;transition-property:transform,background-color,opacity;transition-duration:.16s;transition-timing-function:ease-out}
.ms-btn .ms-i{width:19px;height:19px}.ms-btn:active{transform:scale(.96)}.ms-btn:hover{background:var(--s3)}
.ms-btn.pri{background:var(--tx);color:var(--bg)}.ms-btn.pri:hover{opacity:.92;background:var(--tx)}.ms-btn.done{background:var(--s2);color:var(--tx)}
.ms-link{color:var(--ac)!important;font-weight:650;text-decoration:underline}
/* ---------- app shell ---------- */
#ms{position:fixed;inset:0;z-index:2147482700;display:flex;flex-direction:column;background:var(--bg);opacity:0;transform:translateY(14px) scale(.994);transition-property:opacity,transform;transition-duration:.28s,.34s;transition-timing-function:ease,var(--ease)}
#ms.on{opacity:1;transform:none}
.ms-glow{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ms-glow i{position:absolute;width:80vmax;height:80vmax;border-radius:50%;filter:blur(90px);opacity:.26;background:rgb(var(--tc));transition:background-color 1.2s ease}
.ms-glow i:nth-child(1){left:-30vmax;top:-46vmax}.ms-glow i:nth-child(2){right:-38vmax;top:20vmax;opacity:.1;background:var(--ac)}
:is(html.lm,html.light) .ms-glow i{opacity:.14}
.ms-top{position:relative;z-index:3;display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;transition:background-color .2s ease}
#ms.scrolled .ms-top{background:color-mix(in srgb,var(--bg) 78%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);box-shadow:0 1px 0 var(--ln)}
.ms-ttl{flex:1;text-align:center;font-size:17px;font-weight:650;opacity:0;transform:translateY(4px);transition-property:opacity,transform;transition-duration:.2s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ms.scrolled .ms-ttl,#ms.sub .ms-ttl{opacity:1;transform:none}#ms[data-v="list"]:not(.scrolled) .ms-ttl,#ms[data-v="pl"]:not(.scrolled) .ms-ttl{opacity:0}
.ms-main{position:relative;z-index:1;flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none;margin-top:-56px;padding-top:50px}
.ms-main::-webkit-scrollbar{display:none}
.ms-page{padding:8px 0 calc(150px + env(safe-area-inset-bottom,0px));max-width:1100px;margin:0 auto;animation:msIn .32s var(--ease)}
@keyframes msIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ms-tabs{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;justify-content:space-around;padding:4px 10px calc(env(safe-area-inset-bottom,0px) + 4px);background:color-mix(in srgb,var(--bg) 90%,transparent);-webkit-backdrop-filter:blur(20px) saturate(1.4);backdrop-filter:blur(20px) saturate(1.4);box-shadow:0 -1px 0 var(--ln)}
.ms-tabs button{flex:1;max-width:140px;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:52px;justify-content:center;font-size:12px;font-weight:650;color:var(--t3);border-radius:14px;transition-property:color,transform;transition-duration:.16s}
.ms-tabs button:active{transform:scale(.94)}.ms-tabs button.on{color:var(--tx)}.ms-tabs .ms-i{width:24px;height:24px}.ms-tabs button.on .ms-i{stroke-width:2.4}
/* sections */
.ms-hello{padding:10px 20px 6px}.ms-hello>p{font-size:15px;font-weight:500;color:var(--t2)}
.ms-hello h1{font-size:28px;line-height:1.15;font-weight:750;letter-spacing:-.02em;margin-top:4px;text-wrap:balance;max-width:560px}
.ms-chips,.ms-rs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:14px 20px 4px;margin:0 -20px;padding-left:20px;scroll-padding:20px}.ms-chips::-webkit-scrollbar,.ms-rs::-webkit-scrollbar{display:none}
.ms-hello .ms-chips{margin:0 -20px}
.ms-rs{margin:0;flex-wrap:wrap;padding:2px 20px 4px}.ms-arts{flex-wrap:nowrap}
.ms-chip{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 15px;border-radius:999px;background:var(--s1);box-shadow:inset 0 0 0 1px var(--ln);font-size:14px;font-weight:650;white-space:nowrap;flex:none;transition-property:transform,background-color,color;transition-duration:.16s}
.ms-chip .ms-i{width:17px;height:17px}.ms-chip:active{transform:scale(.96)}.ms-chip.on{background:var(--tx);color:var(--bg);box-shadow:none}
.ms-sec{margin-top:26px}.ms-sh{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:0 20px 12px}
.ms-sh h2{font-size:22px;font-weight:750;letter-spacing:-.015em;line-height:1.2}.ms-sh p{font-size:13px;color:var(--t3);margin-top:2px;font-weight:500}
.ms-see{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 12px;margin-right:-8px;border-radius:999px;font-size:13px;font-weight:650;color:var(--t2);flex:none;transition-property:background-color,transform;transition-duration:.16s}.ms-see:hover{background:var(--s1)}.ms-see:active{transform:scale(.96)}.ms-see .ms-i{width:16px;height:16px}
.ms-rail{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 20px;padding:0 20px 6px;scrollbar-width:none;overscroll-behavior-x:contain}.ms-rail::-webkit-scrollbar{display:none}
.ms-card{position:relative;flex:none;width:148px;scroll-snap-align:start;display:flex;flex-direction:column;gap:9px;transition:transform .16s ease-out}.ms-card:active{transform:scale(.96)}
.ms-art{position:relative;display:block;overflow:hidden;background:linear-gradient(135deg,rgb(var(--h,90 80 180)),rgb(var(--h,90 80 180) / .45));flex:none}
.ms-art .ms-ph{position:absolute;left:50%;top:50%;width:34%;height:34%;transform:translate(-50%,-50%);color:rgba(255,255,255,.55)}
.ms-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s ease}.ms-art img.ok{opacity:1}
.ms-art::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);pointer-events:none}
:is(html.lm,html.light) .ms-art::after{box-shadow:inset 0 0 0 1px rgba(0,0,0,.07)}
.ms-art.ms-ac{width:148px;height:148px;border-radius:var(--r2);box-shadow:0 10px 24px -14px rgba(0,0,0,.7)}
.ms-ct{display:flex;flex-direction:column;gap:2px;min-width:0}.ms-ct b{font-size:15px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms-ct small{font-size:13px;color:var(--t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center}
.ms-eq{position:absolute;display:none;gap:2px;align-items:flex-end;height:14px;width:16px}.ms-eq i{width:3px;height:100%;border-radius:2px;background:currentColor;transform-origin:bottom;animation:msEq .9s ease-in-out infinite}.ms-eq i:nth-child(2){animation-delay:-.3s}.ms-eq i:nth-child(3){animation-delay:-.6s}
@keyframes msEq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
#ms:not(.playing) .ms-eq i{animation-play-state:paused}
.ms-card.now .ms-eq{display:flex;left:10px;top:118px;color:#fff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.5))}
.ms-card.now .ms-ct b{color:var(--ac)}
/* hero */
.ms-hero{position:relative;margin:18px 20px 0;aspect-ratio:1/1.06;max-height:440px;width:calc(100% - 40px);border-radius:var(--r1);overflow:hidden;box-shadow:0 24px 50px -24px rgba(0,0,0,.8);isolation:isolate;background:#111}
.ms-hs{position:absolute;inset:0;opacity:0;transition:opacity .7s ease;pointer-events:none;background:rgb(var(--h))}
.ms-hs.on{opacity:1;pointer-events:auto}
.ms-hsbg{position:absolute;inset:0;transform:scale(1.06);transition:transform 7s linear}.ms-hs.on .ms-hsbg{transform:scale(1)}
.ms-hsbg img{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s}.ms-hsbg img.ok{opacity:1}
.ms-hs::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgb(var(--h) / .96) 0%,rgb(var(--h) / .72) 30%,rgb(var(--h) / 0) 62%),linear-gradient(to top,rgba(0,0,0,.35),transparent 50%);pointer-events:none}
.ms-hsin{position:relative;z-index:1;height:100%;display:flex;align-items:flex-end;gap:20px;padding:20px;color:#fff}
.ms-art.ms-hsart{display:none}
.ms-hstx{min-width:0;flex:1;transform:translateY(10px);opacity:0;transition-property:transform,opacity;transition-duration:.7s;transition-timing-function:var(--ease);transition-delay:.1s}.ms-hs.on .ms-hstx{transform:none;opacity:1}
.ms-hstx small{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.86)}.ms-hstx small .ms-i{width:14px;height:14px}
.ms-hstx h2{font-size:28px;line-height:1.1;font-weight:750;letter-spacing:-.02em;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
.ms-hstx p{font-size:15px;font-weight:500;color:rgba(255,255,255,.9);margin-top:4px;display:flex;align-items:center}.ms-hsmeta{display:block;font-size:13px;color:rgba(255,255,255,.66);margin-top:2px;font-variant-numeric:tabular-nums}
.ms-hsact{display:flex;gap:10px;margin-top:14px;align-items:center}.ms-hsact .ms-btn.pri{background:#fff;color:#0b0c12}
.ms-hsdots{position:absolute;z-index:2;right:12px;top:12px;display:flex;gap:0;padding:0 4px;border-radius:999px;background:rgba(0,0,0,.28);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}.ms-hsdots button{width:20px;height:24px;display:flex;align-items:center;justify-content:center}.ms-hsdots button::before{content:"";width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.45);transition-property:width,background-color;transition-duration:.3s}.ms-hsdots button.on::before{width:14px;background:#fff}
@media(min-width:700px){.ms-hero{aspect-ratio:auto;height:300px}.ms-hsbg{inset:-20%;filter:blur(40px) saturate(1.3);opacity:.55}.ms-art.ms-hsart{display:block;width:220px;height:220px;border-radius:var(--r2);box-shadow:0 18px 36px -12px rgba(0,0,0,.65);transform:translateY(8px) scale(.97);transition:transform .8s var(--ease)}.ms-hs.on .ms-hsart{transform:none}.ms-hsin{align-items:center;padding:30px}.ms-hstx h2{font-size:34px}.ms-hs::after{background:linear-gradient(90deg,rgb(var(--h) / .55),rgb(var(--h) / .1))}}
/* rows */
.ms-rows{display:flex;flex-direction:column;padding:0 8px}
.ms-row{position:relative;display:flex;align-items:center;gap:12px;min-height:64px;padding:8px 6px 8px 12px;border-radius:var(--r3);cursor:pointer;transition-property:background-color,transform;transition-duration:.14s;content-visibility:auto;contain-intrinsic-size:auto 48px}
.ms-row:hover{background:var(--s1)}.ms-row:active{transform:scale(.985);background:var(--s1)}
.ms-art.ms-ar{width:48px;height:48px;border-radius:10px}
.ms-art.ms-mos{display:grid;grid-template-columns:1fr 1fr}.ms-art.ms-mos img{position:static;opacity:1}
.ms-rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ms-rt b{font-size:15px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-rt small{font-size:13px;color:var(--t2);display:flex;align-items:center;gap:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms-rt small em{font-style:normal;color:var(--t3);margin-left:3px}
.ms-row.now .ms-rt b{color:var(--ac)}
.ms-n{width:22px;text-align:center;font-size:15px;font-weight:650;color:var(--t2);font-variant-numeric:tabular-nums;flex:none}
.ms-d{font-size:13px;color:var(--t3);font-variant-numeric:tabular-nums;flex:none}
.ms-e{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:4px;background:var(--t3);color:var(--bg);font-size:10px;font-weight:750;margin-right:6px;flex:none}
.ms-ws{display:inline-flex;color:var(--ac);margin-right:5px;flex:none}.ms-ws .ms-i{width:14px;height:14px;stroke-width:2.2}
.ms-rail.cols{gap:6px;padding:0 12px 6px;scroll-padding:0 12px}.ms-col{flex:none;width:min(86vw,420px);scroll-snap-align:start;display:flex;flex-direction:column}
.ms-col .ms-row{padding-left:6px}
.ms-sent{display:block;height:1px}
/* quick grid */
.ms-quick{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 20px}
.ms-qk{position:relative;display:flex;align-items:center;gap:10px;height:56px;border-radius:10px;overflow:hidden;background:var(--s1);box-shadow:inset 0 0 0 1px var(--ln);padding-right:10px;transition-property:transform,background-color;transition-duration:.14s}.ms-qk:active{transform:scale(.97)}.ms-qk:hover{background:var(--s2)}
.ms-art.ms-aq{width:56px;height:56px}.ms-qk b{font-size:13px;font-weight:650;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-width:0;flex:1}
.ms-qk.now b{color:var(--ac)}.ms-qk.now .ms-eq{display:flex;position:static;color:var(--ac)}
/* moods */
.ms-moods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 20px}
.ms-mood{position:relative;height:96px;border-radius:var(--r2);overflow:hidden;padding:14px;display:flex;flex-direction:column;justify-content:flex-start;color:#fff;background:linear-gradient(135deg,rgb(var(--h)),rgb(var(--h) / .6));transition:transform .16s ease-out;isolation:isolate}
.ms-mood:active{transform:scale(.96)}.ms-mood b{font-size:17px;font-weight:750;position:relative;z-index:1}.ms-mood small{font-size:13px;opacity:.8;position:relative;z-index:1;font-weight:500}
.ms-mmart{position:absolute;right:-12px;bottom:-10px;width:72px;height:72px;border-radius:10px;overflow:hidden;transform:rotate(22deg);box-shadow:0 8px 20px rgba(0,0,0,.4)}.ms-mmart img{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}.ms-mmart img.ok{opacity:1}
.ms-all{display:flex;align-items:center;gap:12px;margin:30px 20px 0;min-height:60px;padding:0 18px;border-radius:var(--r2);background:var(--s1);box-shadow:inset 0 0 0 1px var(--ln);font-size:15px;font-weight:650;width:calc(100% - 40px);transition:transform .16s ease-out}.ms-all:active{transform:scale(.98)}.ms-all .ms-i:last-child{margin-left:auto;color:var(--t3)}
.ms-foot{padding:22px 24px 0;font-size:13px;color:var(--t3);text-align:center;text-wrap:pretty;line-height:1.45}
.ms-mut{padding:4px 20px;font-size:14px;color:var(--t3)}
.ms-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:70px 32px}.ms-empty.sm{padding:30px 32px}
.ms-empty>.ms-i{width:44px;height:44px;color:var(--t3);stroke-width:1.6;margin-bottom:4px}.ms-empty h3{font-size:17px;font-weight:650;text-wrap:balance}.ms-empty p{font-size:15px;color:var(--t2);max-width:320px;text-wrap:pretty;line-height:1.45}.ms-empty .ms-btn{margin-top:10px}
.ms-offl{display:flex;align-items:center;gap:10px;margin:14px 20px 0;padding:12px 14px;border-radius:var(--r3);background:rgba(255,170,0,.12);color:#ffcf70;font-size:13px;font-weight:500}:is(html.lm,html.light) .ms-offl{color:#8a5a00}
.ms-spin{width:28px;height:28px;margin:22px auto;border-radius:50%;border:3px solid var(--s3);border-top-color:var(--tx);animation:msSp .8s linear infinite}@keyframes msSp{to{transform:rotate(360deg)}}
.ms-skel{padding:16px 20px}.ms-skel i{display:block;border-radius:var(--r2);background:linear-gradient(90deg,var(--s1),var(--s2),var(--s1));background-size:200% 100%;animation:msSk 1.2s ease-in-out infinite}.ms-skel .h{height:30px;width:70%;margin-bottom:16px}.ms-skel .b{height:240px;margin-bottom:24px}.ms-skel div{display:flex;gap:14px;margin-bottom:24px}.ms-skel div i{width:148px;height:148px;flex:none}
@keyframes msSk{0%{background-position:100% 0}100%{background-position:-100% 0}}
/* search */
.ms-sbar{position:sticky;top:0;z-index:2;padding:6px 20px 8px}
.ms-sf{display:flex;align-items:center;gap:10px;height:50px;padding:0 6px 0 14px;border-radius:14px;background:var(--s2);box-shadow:inset 0 0 0 1px var(--ln);color:var(--t2);transition:box-shadow .16s}
.ms-sf:focus-within{box-shadow:inset 0 0 0 2px var(--ac)}
.ms-sf input:focus,.ms-sf input:focus-visible{outline:0!important;box-shadow:none!important;border:0!important;background:transparent!important}.ms-sf input{flex:1;min-width:0;height:100%;border:0;background:none;outline:0;color:var(--tx);font:inherit;font-size:17px;font-weight:500}.ms-sf input::placeholder{color:var(--t3)}.ms-sf input::-webkit-search-cancel-button{display:none}
.ms-top1{display:flex;align-items:center;gap:16px;width:calc(100% - 40px);margin:0 20px;padding:16px;border-radius:var(--r1);background:var(--s1);box-shadow:inset 0 0 0 1px var(--ln);text-align:left;transition:transform .16s ease-out}.ms-top1:active{transform:scale(.98)}
.ms-art.ms-at1{width:88px;height:88px;border-radius:var(--r3);box-shadow:0 10px 22px -12px rgba(0,0,0,.6)}
.ms-top1>span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.ms-top1 b{font-size:22px;font-weight:750;letter-spacing:-.015em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ms-top1 small{font-size:15px;color:var(--t2);display:flex;align-items:center}.ms-top1 em{font-style:normal;font-size:13px;color:var(--t3)}
.ms-fab{width:52px;height:52px;border-radius:50%;background:var(--ac);color:#fff;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 10px 24px -8px var(--ac)}.ms-fab .ms-i{margin-left:2px}
.ms-arts{margin-top:14px}
/* library */
.ms-libtop{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px 20px 0}
.ms-lt{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:2px;height:132px;padding:16px;border-radius:var(--r1);overflow:hidden;color:#fff;text-align:left;transition:transform .16s ease-out;box-shadow:var(--sh)}.ms-lt:active{transform:scale(.97)}
.ms-lt.fav{background:linear-gradient(140deg,#7c5cff,#ff5c8a)}.ms-lt.rec{background:linear-gradient(140deg,#0ea5e9,#22c55e)}
.ms-lt b{font-size:17px;font-weight:750}.ms-lt small{font-size:13px;opacity:.85;font-weight:500;font-variant-numeric:tabular-nums}
.ms-lti{position:absolute;top:14px;left:14px;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center}.ms-lti .ms-i{fill:none}
.ms-art.ms-alt{display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(140deg,#7c5cff,#ff5c8a)}.ms-art.ms-alt .ms-i{width:44%;height:44%;fill:#fff;stroke:#fff}
.ms-row.ms-pl .ms-art.ms-ar{border-radius:8px}
/* list header */
.ms-lh{position:relative;padding:58px 20px 18px;margin-top:-50px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;background:linear-gradient(to bottom,rgb(var(--tc) / .5),transparent)}
.ms-lhart .ms-art.ms-ar{width:180px;height:180px;border-radius:var(--r2);box-shadow:0 22px 44px -18px rgba(0,0,0,.75)}
.ms-lhtx small{font-size:13px;font-weight:650;color:var(--t2);text-transform:uppercase;letter-spacing:.06em}.ms-lhtx h1{font-size:28px;font-weight:750;letter-spacing:-.02em;text-wrap:balance;line-height:1.15;margin-top:4px}.ms-lhtx p{font-size:13px;color:var(--t2);margin-top:4px;font-variant-numeric:tabular-nums}
.ms-lhact{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}
/* ---------- mini player ---------- */
#ms-mini{position:fixed;left:10px;right:10px;z-index:45;display:flex;align-items:center;gap:2px;height:62px;padding:0 6px 0 7px;border-radius:18px;color:#fff;background:color-mix(in srgb,rgb(var(--tc)) 40%,#0c0d15);-webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);box-shadow:0 1px 0 rgba(255,255,255,.08) inset,0 16px 40px -10px rgba(0,0,0,.65);transform:translateY(calc(100% + 30px));opacity:0;pointer-events:none;transition-property:transform,opacity,background-color;transition-duration:.38s,.25s,.8s;transition-timing-function:var(--ease),ease,ease}
#ms-mini{bottom:calc(var(--ms-nav,0px) + 10px)}html:not(.ms-open) body:not(:has(.n2-bot)) #ms-mini{bottom:calc(10px + env(safe-area-inset-bottom,0px))}
#ms-mini.on{transform:none;opacity:1;pointer-events:auto}
html.ms-open #ms-mini{z-index:2147482760;bottom:calc(env(safe-area-inset-bottom,0px) + 68px);left:8px;right:8px}
@media(min-width:1024px){html:not(.ms-open) #ms-mini{left:auto;right:18px;bottom:18px;width:400px}}
.mi-open{flex:1;min-width:0;display:flex;align-items:center;gap:11px;height:100%;text-align:left}
.ms-art.mi-art{width:46px;height:46px;border-radius:10px;box-shadow:0 4px 12px rgba(0,0,0,.35)}
.mi-tx{min-width:0;display:flex;flex-direction:column;gap:1px}.mi-tx b{font-size:15px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mi-tx small{font-size:13px;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ms-mini .ms-ib{color:#fff}#ms-mini .ms-ib:hover{background:rgba(255,255,255,.1)}
#ms-mini.bye{transform:translateY(16px) scale(.96);opacity:0;pointer-events:none}
.mi-x{position:absolute;top:-9px;right:-7px;z-index:2;width:24px;height:24px;display:grid;place-items:center;border-radius:50%;color:#fff;background:rgba(22,23,34,.92);border:1px solid rgba(255,255,255,.18);box-shadow:0 4px 12px rgba(0,0,0,.45);transition-property:transform,background-color;transition-duration:.15s;transition-timing-function:ease-out}
.mi-x::before{content:'';position:absolute;inset:-10px}.mi-x svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
.mi-x:hover{background:rgba(48,50,70,.95)}.mi-x:active{transform:scale(.9)}
:is(html.lm,html.light) .mi-x{color:#10121c;background:#fff;border-color:rgba(17,20,40,.12);box-shadow:0 4px 12px rgba(15,23,42,.18)}
.mi-pr{position:absolute;left:14px;right:14px;bottom:0;height:2px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}.mi-pr i{position:absolute;inset:0;background:#fff;transform-origin:left;transform:scaleX(0)}
/* ---------- now playing ---------- */
#ms-np{position:fixed;inset:0;z-index:2147482800;display:flex;flex-direction:column;color:#fff;background:#0b0b12;padding:0 0 calc(env(safe-area-inset-bottom,0px) + 10px);transform:translateY(100%);visibility:hidden;transition-property:transform,visibility;transition-duration:.42s,0s;transition-delay:0s,.42s;transition-timing-function:cubic-bezier(.32,.72,0,1);touch-action:pan-y;overflow:hidden;--fg:#fff;--fg2:rgba(255,255,255,.72);--fg3:rgba(255,255,255,.42)}
#ms-np.open{transform:none;visibility:visible;transition-delay:0s}#ms-np.dragging{transition:none}
.np-bg{position:absolute;inset:0;z-index:0;background:rgb(var(--tc));transition:background-color 1s ease}
.np-bgi{position:absolute;inset:-25%;background-size:cover;background-position:center;filter:blur(70px) saturate(1.5);opacity:.55;transform:translateZ(0)}
.np-bg i{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.12),rgba(0,0,0,.42) 50%,rgba(0,0,0,.7))}
#ms-np>*:not(.np-bg){position:relative;z-index:1}
.np-top{display:flex;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 0;cursor:grab}
.np-top .ms-ib{color:#fff}.np-top .ms-ib:hover{background:rgba(255,255,255,.12)}
.np-from{text-align:center;min-width:0;flex:1;padding:0 6px}.np-from small{display:block;font-size:11px;font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--fg2)}.np-from b{display:block;font-size:13px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.np-body{position:relative;flex:1;min-height:0}
.np-artw{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px 28px;transition-property:opacity,transform;transition-duration:.35s;transition-timing-function:var(--ease)}
.ms-art.np-art{width:min(100%,calc(100vh - 470px),440px);aspect-ratio:1;height:auto;border-radius:var(--r1,22px);box-shadow:0 30px 60px -20px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.06);transition:transform .5s var(--ease)}
#ms-np:not(.playing) .np-art{transform:scale(.9)}
.np-ly,.np-q{position:absolute;inset:0;opacity:0;visibility:hidden;transform:translateY(16px);transition-property:opacity,transform,visibility;transition-duration:.3s,.35s,0s;transition-delay:0s,0s,.35s;transition-timing-function:ease,var(--ease),linear;display:flex;flex-direction:column}
#ms-np[data-mode="ly"] .np-ly,#ms-np[data-mode="q"] .np-q{opacity:1;visibility:visible;transform:none;transition-delay:0s}
#ms-np[data-mode="ly"] .np-artw,#ms-np[data-mode="q"] .np-artw{opacity:0;transform:scale(.92);pointer-events:none}
.np-meta{display:flex;align-items:center;gap:12px;padding:12px 24px 0}
.np-mart{width:0;height:48px;border-radius:9px;opacity:0;transition-property:width,opacity,margin;transition-duration:.3s;margin-right:-12px}.np-mart img{width:100%;height:100%;object-fit:cover;opacity:0}.np-mart img.ok{opacity:1}
#ms-np:is([data-mode="ly"],[data-mode="q"]) .np-mart{width:48px;opacity:1;margin-right:0}
.np-tt{flex:1;min-width:0}.np-tt h2{font-size:22px;font-weight:750;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
.np-tt p{font-size:17px;color:var(--fg2);font-weight:500;margin-top:2px;display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.np-tt p .ms-e{margin:0 0 0 8px;background:var(--fg3);color:#000}
.np-like{color:#fff}
.np-seek{position:relative;margin:16px 24px 0;height:28px;display:flex;align-items:center;cursor:pointer;touch-action:none}
.sk-tr{position:relative;width:100%;height:5px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden;transition:height .18s ease}
.sk-fill{position:absolute;inset:0;background:rgba(255,255,255,.92);transform:translateX(-100%);will-change:transform}
.sk-kn{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;transform:translateX(0);will-change:transform}
.sk-kn i{position:absolute;left:-7px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.35);transform:scale(0);transition:transform .18s ease}
.np-seek:hover .sk-kn i,.np-seek.drag .sk-kn i,.np-seek:focus-visible .sk-kn i{transform:scale(1)}.np-seek.drag .sk-tr{height:8px}
.np-tm{display:flex;justify-content:space-between;padding:2px 24px 0;font-size:13px;font-weight:500;color:var(--fg3);font-variant-numeric:tabular-nums}
.np-ctl{display:flex;align-items:center;justify-content:space-between;padding:10px 18px 4px;max-width:460px;width:100%;margin:0 auto}
.np-ctl .ms-ib{color:#fff}.np-ctl .ms-ib:hover{background:rgba(255,255,255,.1)}.np-ctl .ms-ib.md{width:56px;height:56px}.np-ctl .ms-ib.md .ms-i{width:34px;height:34px}
.np-ctl .ms-ib.sm{color:var(--fg2)}.np-ctl .ms-ib.on{color:#fff}.np-ctl .ms-ib.on::after{content:"";position:absolute;bottom:4px;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:currentColor}
.np-ctl .ms-ib em{position:absolute;top:8px;right:6px;font-style:normal;font-size:9px;font-weight:750}
.np-pp{width:76px;height:76px;border-radius:50%;background:#fff;color:#0b0b12;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 34px -10px rgba(0,0,0,.55);transition-property:transform;transition-duration:.16s;transition-timing-function:ease-out}
.np-pp:active{transform:scale(.92)}.np-pp .ms-i{width:34px;height:34px}.np-pp .ms-i.ms-f{margin-left:0}
.np-ext{display:flex;justify-content:space-around;padding:6px 10px 0;max-width:520px;width:100%;margin:0 auto}
.np-ext button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:56px;min-height:52px;justify-content:center;border-radius:14px;font-size:12px;font-weight:650;color:var(--fg2);transition-property:color,background-color,transform;transition-duration:.16s}
.np-ext button:active{transform:scale(.94)}.np-ext button:hover{background:rgba(255,255,255,.08)}.np-ext button.on{color:#fff;background:rgba(255,255,255,.16)}.np-ext .ms-i{width:21px;height:21px}.np-ext span{font-variant-numeric:tabular-nums}
/* lyrics */
.np-lys{flex:1;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:0 26px;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 12%,#000 82%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 12%,#000 82%,transparent 100%)}
.np-lys::-webkit-scrollbar{display:none}.ms-lypad{height:34%}
.ms-ly{font-size:26px;line-height:1.28;font-weight:750;letter-spacing:-.015em;margin:0 0 18px;color:rgba(255,255,255,.34);transform-origin:left center;transform:scale(.97);cursor:pointer;text-wrap:pretty;transition-property:transform,color,opacity;transition-duration:.45s,.3s,.3s;transition-timing-function:var(--ease),ease,ease}
.ms-ly:hover{color:rgba(255,255,255,.55)}.ms-ly.past{color:rgba(255,255,255,.46)}
.ms-ly.on{transform:none;color:rgba(255,255,255,.5)}
.ms-ly .ms-w{transition:color .18s linear}.ms-ly .ms-w.cw{transition:none}
.ms-ly.on .ms-w.sg,.ms-ly.past .ms-w{color:#fff}.ms-ly.past .ms-w{color:inherit}
.ms-ly.on .ms-w.cw{position:relative}.ms-ly.on .ms-w.cw::after{content:attr(data-x);position:absolute;left:0;top:0;white-space:pre;color:#fff;clip-path:inset(-4px calc(100% - var(--p,0%)) -4px -2px);pointer-events:none}

#ms-np.learn .ms-ly .ms-w{border-radius:6px;transition-property:color,background-color}#ms-np.learn .ms-ly .ms-w:hover{background:rgba(255,255,255,.14)}
.ms-ly.ms-gap{display:flex;gap:9px;padding:10px 0;height:44px;align-items:center}.ms-ly.ms-gap i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.3);transition:background-color .3s,transform .3s}
.ms-ly.ms-gap.on i{animation:msBreath 1.6s ease-in-out infinite;background:rgba(255,255,255,.9)}.ms-ly.ms-gap.on i:nth-child(2){animation-delay:.2s}.ms-ly.ms-gap.on i:nth-child(3){animation-delay:.4s}
@keyframes msBreath{0%,100%{transform:scale(.8);opacity:.5}50%{transform:scale(1.15);opacity:1}}
.ms-ly .ms-tr{display:block;font-size:17px;font-weight:500;color:rgba(255,255,255,.75);margin-top:6px;letter-spacing:0;line-height:1.35}.ms-ly:not(.on) .ms-tr{display:none}
.ms-ly.ms-pl{font-size:20px;color:rgba(255,255,255,.85);cursor:default;transform:none;margin-bottom:8px}.ms-ly.ms-sp{height:14px;margin:0}
.ms-lysrc{font-size:13px;color:var(--fg3);padding:0 0 40px}
.ms-lyst{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px;height:100%;min-height:220px;padding:0 20px;color:var(--fg2)}.ms-lyst.sm{height:auto;min-height:0;padding:30px 0 16px}.ms-lyst>.ms-i{width:40px;height:40px;stroke-width:1.6;opacity:.7}.ms-lyst h3{font-size:20px;font-weight:750;color:#fff}.ms-lyst p{font-size:15px;max-width:300px;text-wrap:pretty}.ms-lyst .ms-btn{margin-top:8px;background:rgba(255,255,255,.16);color:#fff}
.np-lyt{display:flex;align-items:center;gap:8px;padding:6px 18px 0;justify-content:center}.np-lyt:empty{display:none}
.ms-loff{display:flex;align-items:center;border-radius:999px;background:rgba(255,255,255,.12);padding:0 2px}.ms-loff .ms-ib{color:#fff;font-size:20px;font-weight:650;width:38px;height:38px}.ms-loff span{display:flex;flex-direction:column;align-items:center;min-width:52px;line-height:1.1}.ms-loff small{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--fg3);font-weight:650}.ms-loff b{font-size:13px;font-variant-numeric:tabular-nums}
.ms-ltb{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.12);font-size:13px;font-weight:650;color:#fff;transition-property:background-color,color,transform;transition-duration:.16s}.ms-ltb .ms-i{width:17px;height:17px}.ms-ltb.on{background:#fff;color:#111}.ms-ltb:active{transform:scale(.95)}
/* queue */
.np-q{overflow-y:auto;padding:14px 10px 10px;overscroll-behavior:contain;scrollbar-width:none}.np-q::-webkit-scrollbar{display:none}
.ms-nqh{display:flex;align-items:baseline;justify-content:space-between;padding:12px 12px 6px}.ms-nqh b{font-size:17px;font-weight:750}.ms-nqh small{font-size:13px;color:var(--fg2)}
.np-q .ms-row:hover{background:rgba(255,255,255,.08)}.np-q .ms-row small{color:var(--fg2)}.np-q .ms-row.now .ms-rt b{color:#fff}.np-q .ms-row .ms-eq{display:flex;position:static;color:#fff;margin-right:10px}.np-q .ms-ib{color:var(--fg2)}
#ms-np:not(.playing) .ms-eq i{animation-play-state:paused}
#ms-np.empty .np-meta,#ms-np.empty .np-seek,#ms-np.empty .np-tm,#ms-np.empty .np-ctl,#ms-np.empty .np-ext,#ms-np.empty .np-top .ms-ib:last-child{opacity:.35;pointer-events:none}
/* light mode player: airy pastel version of the artwork colour */
:is(html.lm,html.light) #ms-np{color:#11131c;--fg:#11131c;--fg2:rgba(17,19,28,.66);--fg3:rgba(17,19,28,.44)}
:is(html.lm,html.light) .np-bg{background:color-mix(in srgb,rgb(var(--tc)) 30%,#f7f7fb)}
:is(html.lm,html.light) .np-bgi{opacity:.4;filter:blur(80px) saturate(1.6)}
:is(html.lm,html.light) .np-bg i{background:linear-gradient(to bottom,rgba(255,255,255,.35),rgba(255,255,255,.55) 60%,rgba(255,255,255,.72))}
:is(html.lm,html.light) #ms-np :is(.np-top .ms-ib,.np-ctl .ms-ib,.np-like,.ms-loff .ms-ib){color:#11131c}
:is(html.lm,html.light) #ms-np .np-ctl .ms-ib.sm{color:var(--fg2)}:is(html.lm,html.light) #ms-np .np-ctl .ms-ib.on{color:#11131c}
:is(html.lm,html.light) .sk-tr{background:rgba(17,19,28,.14)}:is(html.lm,html.light) .sk-fill,:is(html.lm,html.light) .sk-kn i{background:#11131c}
:is(html.lm,html.light) .np-pp{background:#11131c;color:#fff}
:is(html.lm,html.light) .np-ext button.on{color:#11131c;background:rgba(17,19,28,.08)}:is(html.lm,html.light) .np-ext button:hover{background:rgba(17,19,28,.06)}
:is(html.lm,html.light) .ms-ly{color:rgba(17,19,28,.3)}:is(html.lm,html.light) .ms-ly.past{color:rgba(17,19,28,.42)}:is(html.lm,html.light) .ms-ly.on{color:rgba(17,19,28,.42)}
:is(html.lm,html.light) .ms-ly.on .ms-w.sg{color:#11131c}:is(html.lm,html.light) .ms-ly.on .ms-w.cw::after{color:#11131c}
:is(html.lm,html.light) .ms-ly .ms-tr{color:rgba(17,19,28,.72)}:is(html.lm,html.light) .ms-ly.ms-gap i{background:rgba(17,19,28,.25)}:is(html.lm,html.light) .ms-ly.ms-gap.on i{background:#11131c}:is(html.lm,html.light) .ms-ly.ms-pl{color:rgba(17,19,28,.85)}
:is(html.lm,html.light) :is(.ms-loff,.ms-ltb){background:rgba(17,19,28,.08);color:#11131c}:is(html.lm,html.light) .ms-ltb.on{background:#11131c;color:#fff}
:is(html.lm,html.light) .ms-lyst h3,:is(html.lm,html.light) .np-q .ms-row.now .ms-rt b{color:#11131c}:is(html.lm,html.light) .ms-lyst .ms-btn{background:rgba(17,19,28,.08);color:#11131c}
:is(html.lm,html.light) .np-q .ms-row .ms-eq{color:#11131c}:is(html.lm,html.light) .np-q .ms-row:hover{background:rgba(17,19,28,.05)}:is(html.lm,html.light) .np-top .ms-ib:hover{background:rgba(17,19,28,.06)}
:is(html.lm,html.light) .ms-art.np-art{box-shadow:0 30px 60px -24px rgba(30,20,60,.45),0 0 0 1px rgba(0,0,0,.05)}
/* sheets */
#ms-sh{position:fixed;inset:0;z-index:2147482850}
.ms-scrim{position:absolute;inset:0;background:rgba(0,0,0,.5);opacity:0;transition:opacity .22s ease}#ms-sh.on .ms-scrim{opacity:1}
.ms-box{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow-y:auto;background:var(--bg2);color:var(--tx);border-radius:24px 24px 0 0;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 14px);transform:translateY(100%);transition:transform .32s cubic-bezier(.32,.72,0,1);box-shadow:0 -10px 40px rgba(0,0,0,.4)}
#ms-sh.on .ms-box{transform:none}
@media(min-width:700px){.ms-box{left:50%;right:auto;bottom:24px;width:440px;margin-left:-220px;border-radius:24px;transform:translateY(24px) scale(.98);opacity:0;transition-property:transform,opacity;transition-duration:.24s}#ms-sh.on .ms-box{transform:none;opacity:1}}
.ms-grab{display:block;width:36px;height:5px;border-radius:3px;background:var(--s3);margin:2px auto 8px}
.ms-shd{display:flex;align-items:center;gap:12px;padding:6px 12px 12px;border-bottom:1px solid var(--ln);margin-bottom:6px}.ms-shd b{display:block;font-size:17px;font-weight:650}.ms-shd small{display:block;font-size:13px;color:var(--t2);margin-top:1px}
.ms-slist{display:flex;flex-direction:column}
.ms-slist button{display:flex;align-items:center;gap:14px;min-height:54px;padding:0 14px;border-radius:14px;font-size:15px;font-weight:500;text-align:left;transition-property:background-color,transform;transition-duration:.14s}
.ms-slist button:hover{background:var(--s1)}.ms-slist button:active{transform:scale(.98);background:var(--s1)}.ms-slist button>.ms-i{color:var(--t2)}.ms-slist .danger{color:#ff5a6a}.ms-slist .danger .ms-i{color:#ff5a6a}
.ms-slist button span{flex:1;display:flex;flex-direction:column}.ms-slist button span small{font-size:13px;color:var(--t3)}.ms-slist .ck{color:var(--ac);margin-left:auto}
.ms-slist .ms-art.ms-ar{width:40px;height:40px;border-radius:8px}
.ms-sw{width:46px;height:28px;border-radius:14px;background:var(--s3);position:relative;flex:none;transition:background-color .2s}.ms-sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .22s var(--ease)}.ms-sw.on{background:#34c759}.ms-sw.on::after{transform:translateX(18px)}
.ms-snote{font-size:13px;color:var(--t3);padding:10px 14px 4px;line-height:1.45;text-wrap:pretty}
.ms-sform{padding:6px 10px 4px}.ms-sform input{width:100%;height:52px;border-radius:14px;border:0;background:var(--s2);box-shadow:inset 0 0 0 1px var(--ln);color:var(--tx);font:inherit;font-size:17px;padding:0 16px;outline:0}.ms-sform input:focus{box-shadow:inset 0 0 0 2px var(--ac)}
.ms-wcact{display:flex;gap:10px;padding:14px 4px 4px}.ms-wcact .ms-btn{flex:1}
.ms-wc{padding:4px 10px 0}.ms-wch{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 2px 10px}.ms-wch h3{font-size:28px;font-weight:750;letter-spacing:-.02em}.ms-wch p{font-size:13px;color:var(--t3);font-style:italic;min-height:16px}
.ms-wch .ms-ib.ms-gl{background:var(--s2);color:var(--tx)}
.ms-wctr{display:flex;align-items:center;gap:12px;padding:14px;border-radius:var(--r2);background:var(--s1);box-shadow:inset 0 0 0 1px var(--ln)}.ms-wctr .ms-fl{font-size:26px}.ms-wctr small{display:block;font-size:12px;color:var(--t3);font-weight:650;text-transform:uppercase;letter-spacing:.05em}.ms-wctr b{font-size:17px;font-weight:650}
.ms-wcdef{font-size:15px;color:var(--t2);line-height:1.45;padding:12px 2px 0;text-wrap:pretty}.ms-wcdef:empty{display:none}
.ms-wcctx{margin:12px 0 0;padding:10px 14px;border-left:3px solid var(--ac);font-size:15px;color:var(--t2);line-height:1.45;background:var(--s1);border-radius:0 12px 12px 0}.ms-wcctx mark{background:none;color:var(--tx);font-weight:750}
/* toast */
#ms-toast{position:fixed;left:50%;width:max-content;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:2147482870;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);padding:11px 18px 11px 14px;border-radius:999px;background:rgba(28,29,40,.92);color:#fff;font-size:14px;font-weight:650;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 12px 30px -8px rgba(0,0,0,.5);transform:translate(-50%,-24px);opacity:0;pointer-events:none;transition-property:transform,opacity;transition-duration:.3s,.2s;transition-timing-function:var(--ease),ease}
#ms-toast.on{transform:translate(-50%,0);opacity:1}#ms-toast .ms-i{width:18px;height:18px;color:#c4bbff}
:is(html.lm,html.light) #ms-toast{background:rgba(255,255,255,.95);color:#11131c;box-shadow:0 12px 30px -10px rgba(15,23,42,.35),0 0 0 1px rgba(0,0,0,.05)}:is(html.lm,html.light) #ms-toast .ms-i{color:#6d5dfc}
/* ---------- wide screens: library left, now playing right ---------- */
@media(min-width:700px){.ms-card{width:168px}.ms-art.ms-ac{width:168px;height:168px}.ms-card.now .ms-eq{top:138px}.ms-moods{grid-template-columns:repeat(3,1fr)}.ms-hello h1{font-size:34px}.ms-quick{grid-template-columns:repeat(3,1fr)}.ms-lh{flex-direction:row;text-align:left;align-items:flex-end;padding-top:70px}.ms-lhtx{flex:1}.ms-lhact{justify-content:flex-start}}
html.ms-wide #ms .ms-main{margin-right:min(440px,40vw)}
html.ms-wide #ms .ms-tabs{right:min(440px,40vw)}
html.ms-wide #ms-np{left:auto;width:min(440px,40vw);transform:none;visibility:visible;z-index:2147482720;border-left:1px solid rgba(255,255,255,.08);transition:none}
html.ms-wide #ms-np .np-down{visibility:hidden}html.ms-wide #ms-np .np-top{cursor:default}
html.ms-wide .ms-art.np-art{width:min(100%,calc(100vh - 470px),360px)}
html.ms-wide #ms-np.empty .np-body::after{content:"Pick a song — it plays here, with synced lyrics";position:absolute;left:30px;right:30px;bottom:12px;text-align:center;font-size:15px;color:var(--fg2)}
html.ms-wide #ms .ms-moods{grid-template-columns:repeat(3,1fr)}
html:not(.ms-open) #ms-np.dock{transform:translateY(100%)}
@media(prefers-reduced-motion:reduce){#ms,#ms-np,#ms-mini,.ms-box,.ms-hs,.ms-hstx,.ms-hsart,.ms-ly,.np-artw,.np-ly,.np-q,.ms-page{transition-duration:.01s!important;animation:none!important}.ms-eq i,.ms-ly.ms-gap.on i{animation:none!important}}
`;
        D.head.appendChild(s);
    }
})();
