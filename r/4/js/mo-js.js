/* ===== Luna Screen: the Movies app =====
   A full-screen app of its own. Every title in it plays right here, inside LunaRise: the catalog keeps only
   films, episodes and trailers that were tested in the site's own player. Posters, story, rating and cast come
   from TMDB; series are split into seasons and episodes in order. The catalog is built offline into mo/i.json
   (all titles) and mo/d/NN.json (story, cast, episodes), so the app opens at once.
   This product uses the TMDB API but is not endorsed or certified by TMDB. */
(function () {
    'use strict';
    if (window.MO) return;
    const W = window, D = document;
    const BASE = (/\/r\/\d+\//.test(location.pathname) ? '../../' : '') + 'mo/';
    const IMG = 'https://image.tmdb.org/t/p/';
    const $ = (s, r) => (r || D).querySelector(s);
    const $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const nm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const LSg = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const hm = (m) => !m ? '' : m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '') : m + 'm';
    const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const FOOT = '<p class="ms-foot">Every title here plays inside LunaRise. Posters, story and cast: TMDB.</p>';

    /* ---------- the viewer's country (a few channels share a title only in some countries) ---------- */
    const TZ = { 'Asia/Tashkent': 'UZ', 'Asia/Samarkand': 'UZ', 'Europe/Moscow': 'RU', 'Asia/Almaty': 'KZ', 'Asia/Qyzylorda': 'KZ', 'Asia/Bishkek': 'KG', 'Asia/Dushanbe': 'TJ', 'Asia/Ashgabat': 'TM', 'Asia/Baku': 'AZ', 'Europe/Istanbul': 'TR', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Seoul': 'KR', 'Asia/Tokyo': 'JP' };
    function region() { try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[tz]) return TZ[tz]; } catch (e) { } const r = (navigator.language || '').split('-')[1]; return (r && /^[a-z]{2}$/i.test(r) ? r : 'US').toUpperCase(); }
    const ME = region();
    const okHere = (a, b) => !(a && (' ' + a + ' ').indexOf(' ' + ME + ' ') < 0) && !(b && (' ' + b + ' ').indexOf(' ' + ME + ' ') >= 0);

    /* ---------- catalog ---------- */
    let ALL = null, BY = {}, GN = {}, NS = 64, loadP = null;
    const DET = {}, shardP = {};
    function load() {
        if (ALL) return Promise.resolve(ALL);
        if (loadP) return loadP;
        loadP = fetch(BASE + 'i.json').then((r) => { if (!r.ok) throw new Error('catalog ' + r.status); return r.json(); }).then((j) => {
            GN = j.g || {}; NS = j.ns || 64;
            ALL = (j.t || []).map((r) => ({ i: r[0], k: r[1], c: r[2], n: r[3], y: r[4], r: r[5], p: r[6], b: r[7], g: r[8] || [], v: r[9], d: r[10], a: r[11], bl: r[12], ch: r[13], s: nm(r[3]) })).filter((x) => okHere(x.a, x.bl));
            ALL.forEach((x) => { BY[x.i] = x; });
            return ALL;
        }).catch((e) => { loadP = null; throw e; });
        return loadP;
    }
    function shardOf(id) { let h = 0; for (let k = 0; k < id.length; k++) h = (Math.imul(h, 31) + id.charCodeAt(k)) >>> 0; return h % NS; }
    function det(id) {
        if (DET[id]) return Promise.resolve(DET[id]);
        const k = shardOf(id);
        if (!shardP[k]) shardP[k] = fetch(BASE + 'd/' + String(k).padStart(2, '0') + '.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j) => { Object.assign(DET, j); return j; }).catch((e) => { delete shardP[k]; throw e; });
        return shardP[k].then(() => DET[id] || {});
    }

    /* ---------- pictures ---------- */
    const isT = (p) => String(p || '')[0] === '/';
    function pic(p, w) {
        p = String(p || '');
        if (p[0] === '/') return IMG + (w || 'w342') + p;
        if (p.indexOf('y:') === 0) return 'https://i.ytimg.com/vi/' + encodeURIComponent(p.slice(2)) + '/' + (w === 'big' ? 'maxresdefault' : w === 'mid' ? 'hqdefault' : 'mqdefault') + '.jpg';
        if (p.indexOf('i:') === 0) return 'https://archive.org/services/img/' + encodeURIComponent(p.slice(2));
        return '';
    }
    const vThumb = (v) => String(v).indexOf('ia:') === 0 ? 'https://archive.org/services/img/' + encodeURIComponent(String(v).slice(3)) : 'https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/mqdefault.jpg';
    const wideOf = (x) => isT(x.b) ? pic(x.b, 'w780') : pic(x.p, 'mid');
    W.__moImg = function (im) { const s = im.getAttribute('src') || ''; if (/maxresdefault/.test(s)) { im.src = s.replace('maxresdefault', 'hqdefault'); return; } im.onerror = null; const f = im.closest('.ms-art'); if (f) f.classList.add('noimg'); else im.style.visibility = 'hidden'; };

    /* ---------- my list, what I watched, where I stopped ---------- */
    const KL = 'lr_mo_list', KH = 'lr_mo_hist';
    let DIRTY = false;   /* the list or the history changed: pages that show them are drawn again */
    const myList = () => LSg(KL, []);
    const inList = (id) => myList().indexOf(id) >= 0;
    function toggleList(id) { let L = myList(); if (L.indexOf(id) >= 0) { L = L.filter((x) => x !== id); toast('Removed from your list'); } else { L.unshift(id); toast('Saved to your list'); } LSs(KL, L.slice(0, 300)); DIRTY = true; }
    const hist = () => LSg(KH, {});      // id -> { t, e: [season, episode], w: { 's:e': 1 } opened, f: { 's:e' | 'm': 1 } finished, p: { key: [sec, dur] } }
    function mark(id, si, ei, last) { const H = hist(); const h = H[id] || { w: {}, f: {} }; h.w = h.w || {}; if (!h.f) { h.f = Object.assign({}, h.w); if (h.e) delete h.f[h.e[0] + ':' + h.e[1]]; } h.t = Date.now(); if (si != null) { h.e = [si, ei]; h.w[si + ':' + ei] = 1; h.L = last ? 1 : 0; } H[id] = h; const keys = Object.keys(H).sort((a, b) => H[b].t - H[a].t); keys.slice(80).forEach((k) => delete H[k]); LSs(KH, H); DIRTY = true; }
    const pkey = (si, ei) => si == null ? 'm' : si + ':' + ei;
    function posOf(id, k) { const h = hist()[id]; return h && h.p && h.p[k] ? h.p[k] : null; }
    function done(h, k) { return !!(h && h.f && h.f[k]); }
    function leftMin(r, mins) { const d = (r && r[1]) || (mins || 0) * 60; return r && d ? Math.max(1, Math.ceil((d - r[0]) / 60)) : 0; }
    function pct(r, mins) { const d = (r && r[1]) || (mins || 0) * 60; return r && d ? Math.max(3, Math.min(97, Math.round(r[0] / d * 100))) : 0; }
    const clock = (t) => { t = Math.floor(t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
    let POS = null, posT = 0, RES = 0;
    function savePos(force) {
        if (!POS || !(POS.t > 0)) return; const now = Date.now(); if (!force && now - posT < 4000) return; posT = now;
        const H = hist(), h = H[POS.id]; if (!h) return; h.p = h.p || {}; h.f = h.f || {};
        const d = POS.d || 0;
        if (d > 60 && (POS.t / d > .95 || d - POS.t < 25)) { delete h.p[POS.k]; h.f[POS.k] = 1; }
        else if (POS.t > 10) { h.p[POS.k] = [Math.floor(POS.t), Math.floor(d)]; delete h.f[POS.k]; }
        h.t = now; LSs(KH, H); DIRTY = true;
    }
    function onPos(t, d) { if (!POS || !(t >= 0)) return; if (t > 0) POS.t = t; if (d > 0) POS.d = d; savePos(); }
    /* where a title stands for this viewer: the part to play next, how far in, finished */
    function stateOf(x) {
        const h = hist()[x.i]; if (!h) return null;
        if (x.k === 's') { if (!h.e) return null; const k = pkey(h.e[0], h.e[1]), r = h.p && h.p[k], fin = done(h, k); return { k, r, s: h.e[0], e: h.e[1], fin, all: fin && !!h.L, t: h.t }; }
        const r = h.p && h.p.m; return { k: 'm', r, fin: done(h, 'm'), t: h.t };
    }

    /* ---------- sections ---------- */
    const NAV = [['discover', 'Discover', 'fa-compass'], ['browse', 'Browse', 'fa-grip'], ['series', 'Series', 'fa-layer-group'], ['kids', 'Kids', 'fa-shapes'], ['library', 'Library', 'fa-bookmark']];
    const G = { action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80, docu: 99, drama: 18, family: 10751, fantasy: 14, history: 36, horror: 27, music: 10402, mystery: 9648, romance: 10749, scifi: 878, thriller: 53, war: 10752, western: 37 };
    const KIND = [['all', 'Everything'], ['film', 'Films'], ['series', 'Series'], ['kids', 'Kids'], ['anime', 'Anime'], ['docs', 'Documentaries'], ['classics', 'Classics'], ['sport', 'Sport']];
    const SORT = [['pop', 'Popular'], ['top', 'Top rated'], ['new', 'Newest'], ['az', 'A–Z']];
    const LEN = [['any', 'Any length'], ['short', 'Under 90 min'], ['long', 'Over 2 hours']];
    const MOODS = [
        ['laugh', 'Make me laugh', 'fa-face-laugh-beam', '#ffb547', (x) => hasG(x, G.comedy)],
        ['edge', 'Edge of my seat', 'fa-bolt', '#ff6a48', (x) => hasG(x, G.thriller) || hasG(x, G.crime) || hasG(x, G.mystery)],
        ['epic', 'Big adventure', 'fa-mountain-sun', '#38bdf8', (x) => hasG(x, G.action) || hasG(x, G.adventure) || hasG(x, G.fantasy) || hasG(x, G.scifi)],
        ['heart', 'Warm the heart', 'fa-heart', '#fb7185', (x) => hasG(x, G.romance) || (hasG(x, G.family) && x.c !== 'kids')],
        ['learn', 'Learn something', 'fa-lightbulb', '#a3e635', (x) => x.c === 'docs' || hasG(x, G.history) || hasG(x, G.docu)],
        ['scare', 'Scare me', 'fa-ghost', '#c4b5fd', (x) => hasG(x, G.horror)]
    ];
    const S = { nav: 'discover', kind: 'all', sort: 'pop', len: 'any', mood: '', gen: 0, n: 36, q: '', gridF: null };
    let EL = null, MAIN = null, OPEN = false, depth = 0, spotT = 0, GLH = false, LIST = [];

    function frame() {
        if (EL) return;
        css();
        EL = D.createElement('div'); EL.id = 'mo'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-label', 'Luna Screen');
        EL.innerHTML = `<aside class="ms-rail" aria-label="Sections"><div class="ms-mark" aria-hidden="true"><span></span>Screen</div><nav class="ms-nav" id="ms-nav">${NAV.map(([k, n, ic]) => `<button type="button" data-a="nav" data-t="${k}"><i class="fa-solid ${ic}"></i><span>${n}</span></button>`).join('')}</nav></aside>
            <header class="ms-top"><button type="button" class="ms-ib" data-a="close" aria-label="Back to LunaRise"><i class="fa-solid fa-arrow-left"></i></button><div class="ms-mark" aria-hidden="true"><span></span>Screen</div>
            <label class="ms-find"><i class="fa-solid fa-magnifying-glass"></i><input id="ms-q" type="search" placeholder="Search films, series, cartoons" autocomplete="off" enterkeyhint="search" aria-label="Search titles"><button type="button" class="ms-ib sm" data-a="qclear" aria-label="Clear search"><i class="fa-solid fa-xmark"></i></button></label></header>
            <main class="ms-main" id="ms-main" tabindex="-1"></main>`;
        D.body.appendChild(EL);
        MAIN = $('#ms-main', EL);
        EL.addEventListener('click', onClick);
        MAIN.addEventListener('scroll', () => { EL.classList.toggle('lift', MAIN.scrollTop > 8); more(); }, { passive: true });
        const q = $('#ms-q', EL);
        q.addEventListener('input', () => { S.q = q.value; EL.classList.toggle('typing', !!S.q.trim()); clearTimeout(S.qt); S.qt = setTimeout(paint, 110); });
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
    }
    function open(nav) {
        frame();
        if (!OPEN) {
            OPEN = true; EL.classList.add('on'); D.documentElement.classList.add('mo-lock');
            try { if (W.LRGL && LRGL.hold && !GLH) { LRGL.hold(true); GLH = true; } } catch (e) { }
            push('app');
        }
        if (nav) S.nav = nav;
        paint();
    }
    function shut() {
        OPEN = false; EL.classList.remove('on'); D.documentElement.classList.remove('mo-lock'); clearInterval(spotT);
        try { if (GLH) { GLH = false; W.LRGL && LRGL.hold(false); } } catch (e) { }
    }
    function close() {
        if (!OPEN) return;
        TOK++; closeDetail(true); stopPlayer(true); shut();
        if (depth > 0) { const n = depth; depth = 0; history.go(-n); }
    }
    function push(tag) { try { history.pushState({ mo: tag }, ''); depth++; } catch (e) { } }
    addEventListener('popstate', () => {
        if (!OPEN) return;
        depth = Math.max(0, depth - 1);
        if ($('#mv-play')) { stopPlayer(true); return; }
        if ($('#ms-d', EL)) { closeDetail(true); return; }
        depth = 0; TOK++; shut();
    });
    D.addEventListener('keydown', (e) => {
        if (!OPEN || e.key !== 'Escape' || $('#mv-play')) return;
        if (D.activeElement && D.activeElement.id === 'ms-q' && S.q) { clearSearch(); return; }
        history.back();
    });

    /* ---------- lists ---------- */
    const byPop = (a, b) => (b.v - a.v) || (b.r - a.r);
    const rated = (x) => isT(x.p);
    const hasG = (x, g) => x.g.indexOf(g) >= 0;
    function daySeed(salt) { let h = 2166136261; const s = new Date().toISOString().slice(0, 10) + salt; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619) >>> 0; return h; }
    function shuffleDay(L, salt) { const h = daySeed(salt); return L.map((x, k) => [((h ^ Math.imul(k + 1, 2654435761)) >>> 0), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]); }
    function pick(f, n, sort) { const L = ALL.filter(f); L.sort(sort || byPop); return n ? L.slice(0, n) : L; }
    const kindOk = (x, k) => k === 'all' || (k === 'film' ? x.k === 'm' && (x.c === 'movies' || x.c === 'classics') : k === 'series' ? x.k === 's' && x.c === 'series' : x.c === k);
    const sorter = (s) => s === 'top' ? (a, b) => ((b.v >= 20) - (a.v >= 20)) || (b.r - a.r) || byPop(a, b) : s === 'new' ? (a, b) => (b.y - a.y) || byPop(a, b) : s === 'az' ? (a, b) => a.s.localeCompare(b.s) : byPop;
    function resumeList() {
        const H = hist();
        return Object.keys(H).sort((a, b) => H[b].t - H[a].t).map((id) => BY[id]).filter((x) => { if (!x) return false; const st = stateOf(x); return st && !(x.k === 'm' ? st.fin : st.all); }).slice(0, 20);
    }

    /* ---------- cards ---------- */
    function art(x, extra) {
        if (isT(x.p)) return `<span class="ms-art"><img src="${E(pic(x.p, 'w342'))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)">${extra || ''}</span>`;
        const u = E(pic(x.p, 'mid'));
        return `<span class="ms-art gen"><img class="bg" src="${u}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><img class="fg" src="${u}" alt="" loading="lazy" decoding="async"><b>${E(x.n)}</b>${extra || ''}</span>`;
    }
    function poster(x, o) {
        o = o || {};
        const st = o.prog ? stateOf(x) : null;
        let extra = x.k === 's' ? `<em class="ms-tag">${x.d} ep</em>` : '';
        if (st && st.r) extra += `<u class="ms-bar"><s style="width:${pct(st.r, x.k === 's' ? 0 : x.d)}%"></s></u>`;
        const sub = st && x.k === 's' ? `S${st.s + 1} · E${st.e + 1}` : [x.y, x.k === 'm' && x.d ? hm(x.d) : ''].filter(Boolean).join(' · ');
        return `<button type="button" class="ms-p" data-a="info" data-i="${E(x.i)}" aria-label="${E(x.n)}">${art(x, extra)}<span class="ms-pt">${E(x.n)}</span><span class="ms-ps">${x.r >= 10 && x.v >= 20 ? `<i class="fa-solid fa-star"></i>${(x.r / 10).toFixed(1)} · ` : ''}${E(sub)}</span></button>`;
    }
    function ring(p) { const c = 2 * Math.PI * 17; return `<svg class="ms-ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="17" style="stroke-dasharray:${c.toFixed(1)};stroke-dashoffset:${(c * (1 - p / 100)).toFixed(1)}"/></svg>`; }
    function resumeCard(x) {
        const st = stateOf(x) || {}, p = st.r ? pct(st.r, x.k === 's' ? 0 : x.d) : 0;
        const left = st.r ? leftMin(st.r, x.k === 's' ? 0 : x.d) + 'm left' : x.k === 's' ? (st.fin ? 'Next episode' : 'Start episode') : 'Start';
        return `<button type="button" class="ms-rc" data-a="resume" data-i="${E(x.i)}" aria-label="Continue ${E(x.n)}"><span class="ms-rt"><img src="${E(wideOf(x))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><span class="ms-rp">${ring(p)}<i class="fa-solid fa-play"></i></span></span><span class="ms-rx"><b>${E(x.n)}</b><small>${x.k === 's' && st.e != null ? `S${st.s + 1} · E${st.e + 1} · ` : ''}${left}</small></span></button>`;
    }
    function shelf(t, L, o) {
        o = o || {};
        if (!L || L.length < (o.min || 4)) return '';
        return `<section class="ms-shelf"><div class="ms-sh"><h3>${E(t)}</h3>${o.more ? `<button type="button" class="ms-link" data-a="seeall" data-k="${o.more}">See all<i class="fa-solid fa-chevron-right"></i></button>` : ''}</div><div class="ms-row">${L.map((x) => o.resume ? resumeCard(x) : poster(x, o)).join('')}</div></section>`;
    }
    function bento(t, L) {
        if (!L || L.length < 5) return '';
        const a = L[0];
        return `<section class="ms-shelf"><div class="ms-sh"><h3>${E(t)}</h3></div><div class="ms-bento"><button type="button" class="ms-big" data-a="info" data-i="${E(a.i)}" aria-label="${E(a.n)}"><img src="${E(wideOf(a))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><span><em>${a.k === 's' ? 'Series' : a.c === 'docs' ? 'Documentary' : 'Film'}</em><b>${E(a.n)}</b><small>${E(metaLine(a))}</small></span></button>${L.slice(1, 5).map((x) => poster(x)).join('')}</div></section>`;
    }
    function metaLine(x) {
        const o = [];
        if (x.y) o.push(x.y);
        if (x.k === 's') o.push(x.d + ' episode' + (x.d === 1 ? '' : 's')); else if (x.d) o.push(hm(x.d));
        const g = x.g.slice(0, 2).map((k) => GN[k]).filter(Boolean); if (g.length) o.push(g.join(', '));
        return o.join(' · ');
    }
    const kindName = (x) => x.k === 's' ? 'Series' : x.c === 'docs' ? 'Documentary' : x.c === 'kids' ? 'Family' : x.c === 'sport' ? 'Sport' : 'Film';

    /* ---------- painting ---------- */
    function setNav() { $$('#ms-nav button', EL).forEach((b) => { const on = b.dataset.t === S.nav; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); }); }
    const PAGES = () => ({ discover: pDiscover, browse: pBrowse, series: pSeries, kids: pKids, library: pLibrary });
    function paint() {
        setNav(); clearInterval(spotT);
        if (!ALL) {
            MAIN.innerHTML = `<div class="ms-load"><div class="ms-spot sk"></div>${('<div class="ms-row">' + '<span class="ms-skc"></span>'.repeat(7) + '</div>').repeat(2)}</div>`;
            load().then(paint).catch(() => { MAIN.innerHTML = `<div class="ms-empty"><i class="fa-solid fa-wifi"></i><b>Luna Screen could not open</b><span>Check your internet connection and try again.</span><button type="button" class="ms-btn pri" data-a="retry">Try again</button></div>`; });
            return;
        }
        if (S.q.trim()) { paintSearch(); return; }
        S.gridF = null; DIRTY = false;
        MAIN.innerHTML = (PAGES()[S.nav] || pDiscover)() + FOOT;
        MAIN.scrollTop = 0; EL.classList.remove('lift');
        spotStart(); fillGrid(true);
    }
    /* after watching or saving: draw the page again where the viewer was (Discover and Library show those) */
    function refresh() {
        if (!OPEN || !ALL || !DIRTY || S.q.trim() || $('#ms-d', EL) || $('#mv-play') || (S.nav !== 'discover' && S.nav !== 'library' && S.nav !== 'series')) return;
        const y = MAIN.scrollTop; clearInterval(spotT); DIRTY = false; S.gridF = null;
        MAIN.innerHTML = PAGES()[S.nav]() + FOOT; spotStart(); fillGrid(true); MAIN.scrollTop = y;
    }
    function spotlight(L) {
        if (!L || !L.length) return '';
        return `<section class="ms-spot" id="ms-spot" aria-roledescription="carousel" aria-label="Spotlight"><div class="ms-strip" id="ms-strip">${L.map((x, k) => `<article class="ms-sc${k ? '' : ' on'}" data-k="${k}"><img src="${E(pic(x.b, 'w1280'))}" alt="" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" onerror="__moImg(this)"><div class="ms-scx"><em>${kindName(x)}${x.r >= 10 ? ` · <i class="fa-solid fa-star"></i> ${(x.r / 10).toFixed(1)}` : ''}</em><h2>${E(x.n)}</h2><p>${E(metaLine(x))}</p><div class="ms-acts"><button type="button" class="ms-btn pri" data-a="play" data-i="${E(x.i)}"><i class="fa-solid fa-play"></i>Watch</button><button type="button" class="ms-btn" data-a="info" data-i="${E(x.i)}">Details</button></div></div></article>`).join('')}</div><div class="ms-pips" aria-hidden="true">${L.map((x, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div></section>`;
    }
    function spotPick(f, salt) { return shuffleDay(pick((x) => f(x) && isT(x.b) && isT(x.p) && x.v >= 20, 40), salt).slice(0, 7); }
    function moods() {
        return `<section class="ms-shelf"><div class="ms-sh"><h3>What are you in the mood for?</h3></div><div class="ms-moods">${MOODS.map(([k, n, ic, col]) => `<button type="button" class="ms-mood" data-a="mood" data-m="${k}" style="--c:${col}"><i class="fa-solid ${ic}"></i><b>${n}</b></button>`).join('')}</div></section>`;
    }
    function pDiscover() {
        const ML = myList().map((id) => BY[id]).filter(Boolean);
        let h = spotlight(spotPick((x) => x.c !== 'sport', 'disc'));
        h += shelf('Continue watching', resumeList(), { resume: 1, min: 1 });
        h += moods();
        h += bento('Tonight’s picks', shuffleDay(pick((x) => rated(x) && isT(x.b) && x.c !== 'sport' && x.v >= 30, 60), 'pick').slice(0, 5));
        h += shelf('Popular films', pick((x) => x.k === 'm' && x.c === 'movies' && rated(x), 24), { more: 'film' });
        h += shelf('Series to binge', pick((x) => x.k === 's' && x.c === 'series', 24), { more: 'series' });
        h += shelf('Saved for later', ML, { min: 1 });
        h += shelf('Cartoons', pick((x) => x.c === 'kids', 24), { more: 'kids' });
        h += shelf('Short on time? Under 90 minutes', pick((x) => x.k === 'm' && rated(x) && x.d > 40 && x.d < 90 && x.c !== 'sport', 24));
        h += shelf('Anime', pick((x) => x.c === 'anime', 24), { more: 'anime' });
        h += shelf('True stories', pick((x) => x.c === 'docs' && rated(x), 24), { more: 'docs' });
        h += shelf('Golden age classics', pick((x) => x.c === 'classics' && rated(x), 24), { more: 'classics' });
        h += shelf('New this year', pick((x) => x.c !== 'sport' && rated(x) && x.y >= new Date().getFullYear() - 1, 24, (a, b) => (b.y - a.y) || byPop(a, b)));
        h += shelf('Sport', pick((x) => x.c === 'sport', 24, (a, b) => b.y - a.y), { more: 'sport' });
        return h;
    }
    function pSeries() {
        let h = spotlight(spotPick((x) => x.k === 's', 'ser'));
        h += shelf('Continue a series', resumeList().filter((x) => x.k === 's'), { resume: 1, min: 1 });
        h += shelf('Drama and more', pick((x) => x.k === 's' && x.c === 'series', 30));
        h += shelf('Cartoon series', pick((x) => x.k === 's' && x.c === 'kids', 30));
        h += shelf('Anime series', pick((x) => x.k === 's' && x.c === 'anime', 30));
        h += shelf('Documentary series', pick((x) => x.k === 's' && x.c === 'docs', 20), { min: 3 });
        return h + gridBlock((x) => x.k === 's', 'All series');
    }
    function pKids() {
        let h = spotlight(spotPick((x) => x.c === 'kids' || (x.k === 'm' && hasG(x, G.animation) && x.c !== 'anime'), 'kids'));
        h += shelf('Cartoon series', pick((x) => x.c === 'kids' && x.k === 's', 30));
        h += shelf('Animated films', pick((x) => x.k === 'm' && hasG(x, G.animation) && x.c !== 'anime', 30));
        h += shelf('Family night', pick((x) => x.k === 'm' && hasG(x, G.family), 30));
        return h + gridBlock((x) => x.c === 'kids', 'All cartoons');
    }
    function pLibrary() {
        const R = resumeList(), ML = myList().map((id) => BY[id]).filter(Boolean), H = hist();
        const seen = Object.keys(H).sort((a, b) => H[b].t - H[a].t).map((id) => BY[id]).filter((x) => { const st = x && stateOf(x); return st && (x.k === 'm' ? st.fin : st.all); });
        if (!R.length && !ML.length && !seen.length) return `<div class="ms-empty"><i class="fa-solid fa-film"></i><b>Your library is empty</b><span>Start a film or save one with the bookmark, and it waits for you here.</span><button type="button" class="ms-btn pri" data-a="nav" data-t="discover">Discover</button></div>`;
        let h = '<div class="ms-head"><h1>Library</h1></div>';
        h += shelf('Continue watching', R, { resume: 1, min: 1 });
        if (ML.length) h += `<section class="ms-shelf"><div class="ms-sh"><h3>Saved for later</h3><small>${ML.length}</small></div><div class="ms-grid">${ML.map((x) => poster(x, { prog: 1 })).join('')}</div></section>`;
        h += shelf('Watched', seen, { min: 1 });
        return h;
    }
    /* Browse: every title, with filters, filled as you scroll */
    function pBrowse() {
        const mood = MOODS.find((m) => m[0] === S.mood);
        const gens = [0, G.action, G.comedy, G.drama, G.thriller, G.crime, G.romance, G.scifi, G.horror, G.family, G.animation, G.history, G.war, G.western, G.music];
        return `<div class="ms-head"><h1>${mood ? E(mood[1]) : 'Browse'}</h1>${mood ? '<button type="button" class="ms-chip on" data-a="mood" data-m="">Clear mood<i class="fa-solid fa-xmark"></i></button>' : ''}</div>
            <div class="ms-filters"><div class="ms-chips" role="group" aria-label="Kind">${KIND.map(([k, n]) => `<button type="button" class="ms-chip${S.kind === k ? ' on' : ''}" data-a="kind" data-k="${k}" aria-pressed="${S.kind === k}">${n}</button>`).join('')}</div>
            <div class="ms-chips" role="group" aria-label="Genre">${gens.map((g) => `<button type="button" class="ms-chip sm${S.gen === g ? ' on' : ''}" data-a="gen" data-g="${g}" aria-pressed="${S.gen === g}">${g ? E(GN[g] || '') : 'All genres'}</button>`).join('')}</div>
            <div class="ms-fl"><div class="ms-seg" role="group" aria-label="Sort">${SORT.map(([k, n]) => `<button type="button" class="${S.sort === k ? 'on' : ''}" data-a="sort" data-s="${k}" aria-pressed="${S.sort === k}">${n}</button>`).join('')}</div><div class="ms-seg" role="group" aria-label="Length">${LEN.map(([k, n]) => `<button type="button" class="${S.len === k ? 'on' : ''}" data-a="len" data-l="${k}" aria-pressed="${S.len === k}">${n}</button>`).join('')}</div></div></div>
            <div class="ms-count" id="ms-count" aria-live="polite"></div><div class="ms-grid" id="ms-grid"></div>`;
    }
    function gridBlock(f, t) { S.gridF = f; return `<section class="ms-shelf"><div class="ms-sh"><h3>${E(t)}</h3><small id="ms-count"></small></div><div class="ms-grid" id="ms-grid"></div></section>`; }
    function browseF() {
        const mood = MOODS.find((m) => m[0] === S.mood);
        return (x) => kindOk(x, S.kind) && (!S.gen || hasG(x, S.gen)) && (S.len === 'any' || (x.k === 'm' && x.d > 0 && (S.len === 'short' ? x.d < 90 : x.d > 120))) && (!mood || mood[4](x));
    }
    function fillGrid(reset) {
        const g = $('#ms-grid', EL); if (!g || S.q.trim()) return;
        if (reset) {
            const br = S.nav === 'browse', f = br ? browseF() : S.gridF;
            LIST = f ? ALL.filter(f).sort(br ? sorter(S.sort) : byPop) : []; S.n = 36; g.innerHTML = '';
            const c = $('#ms-count', EL); if (c) c.textContent = LIST.length ? LIST.length.toLocaleString('en') + ' titles' : '';
            if (!LIST.length) { g.innerHTML = '<div class="ms-none">Nothing matches. Try another filter.</div>'; return; }
        }
        const have = g.querySelectorAll('.ms-p').length;
        if (have >= Math.min(S.n, LIST.length)) return;
        g.insertAdjacentHTML('beforeend', LIST.slice(have, S.n).map((x) => poster(x)).join(''));
    }
    function more() { if (!$('#ms-grid', EL) || S.n >= LIST.length) return; if (MAIN.scrollTop + MAIN.clientHeight > MAIN.scrollHeight - 900) { S.n += 36; if (S.q.trim()) moreSearch(); else fillGrid(); } }
    function paintSearch() {
        clearInterval(spotT);
        const q = nm(S.q), ws = q.split(' ').filter(Boolean);
        LIST = ALL.filter((x) => ws.every((w) => x.s.indexOf(w) >= 0)).map((x) => [(x.s === q ? 0 : x.s.indexOf(q) === 0 ? 1 : 2), x]).sort((a, b) => a[0] - b[0] || byPop(a[1], b[1])).map((p) => p[1]);
        S.n = 36;
        MAIN.innerHTML = `<div class="ms-head"><h1>${LIST.length ? LIST.length.toLocaleString('en') + ' result' + (LIST.length === 1 ? '' : 's') : 'No results'}</h1></div>` + (LIST.length ? `<div class="ms-grid" id="ms-grid">${LIST.slice(0, 36).map((x) => poster(x)).join('')}</div>` : `<div class="ms-empty sm"><i class="fa-solid fa-magnifying-glass"></i><span>Nothing called “${E(S.q.trim())}”. Check the spelling or try a shorter name.</span></div>`);
        MAIN.scrollTop = 0;
    }
    function moreSearch() { const g = $('#ms-grid', EL); if (!g) return; const have = g.querySelectorAll('.ms-p').length; g.insertAdjacentHTML('beforeend', LIST.slice(have, S.n).map((x) => poster(x)).join('')); }
    function clearSearch() { const q = $('#ms-q', EL); if (q) q.value = ''; S.q = ''; EL.classList.remove('typing'); paint(); }

    /* spotlight: cards slide sideways, the centred one is lit, and it moves on by itself */
    function spotStart() {
        const st = $('#ms-strip', EL); if (!st) return;
        const cards = $$('.ms-sc', st), pips = $$('#ms-spot .ms-pips i', EL);
        let cur = 0, touch = 0, raf = 0;
        const lit = () => { raf = 0; const mid = st.scrollLeft + st.clientWidth / 2; let best = 0, bd = 1e9; cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } }); if (best !== cur) { cur = best; cards.forEach((c, k) => c.classList.toggle('on', k === cur)); pips.forEach((p, k) => p.classList.toggle('on', k === cur)); } };
        st.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(lit); }, { passive: true });
        st.addEventListener('pointerdown', () => { touch = Date.now(); }, { passive: true });
        if (cards.length < 2 || RM()) return;
        spotT = setInterval(() => {
            if (!st.isConnected) { clearInterval(spotT); return; }
            if (!OPEN || D.hidden || $('#ms-d', EL) || $('#mv-play') || MAIN.scrollTop > 280 || Date.now() - touch < 9000) return;
            const n = cards[(cur + 1) % cards.length]; st.scrollTo({ left: n.offsetLeft - (st.clientWidth - n.offsetWidth) / 2, behavior: 'smooth' });
        }, 7000);
    }

    /* ---------- the title page ---------- */
    let CUR = null, TOK = 0;
    function showDetail(id) {
        const x = BY[id]; if (!x) return;
        CUR = { x, si: 0, tab: x.k === 's' ? 'eps' : 'cast', rev: 0 };
        let p = $('#ms-d', EL);
        if (!p) { p = D.createElement('div'); p.id = 'ms-d'; p.className = 'ms-d'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); EL.appendChild(p); push('d'); requestAnimationFrame(() => p.classList.add('open')); }
        const h = hist()[id]; if (h && h.e) CUR.si = h.e[0];
        p.innerHTML = detailHtml(x, DET[id]); p.scrollTop = 0;
        p.setAttribute('aria-label', x.n);
        if (!DET[id]) det(id).then(() => { if (CUR && CUR.x === x) { const y = p.scrollTop; p.innerHTML = detailHtml(x, DET[id]); p.scrollTop = y; } }).catch(() => { if (CUR && CUR.x === x) { const b = $('.ms-db', p); if (b) b.insertAdjacentHTML('beforeend', '<p class="ms-err"><i class="fa-solid fa-wifi"></i> Could not load the details. Check your internet connection.</p>'); } });
        setTimeout(() => { const b = $('.ms-dx', p); if (b) b.focus({ preventScroll: true }); }, 30);
    }
    function closeDetail(fromPop) { TOK++; const p = $('#ms-d', EL); if (!p) return; p.id = ''; p.style.pointerEvents = 'none'; p.classList.remove('open'); setTimeout(() => p.remove(), 300); CUR = null; if (!fromPop) { depth = Math.max(0, depth - 1); history.back(); } setTimeout(refresh, 320); }
    function epsHere(d) { return (d.s || []).map(([lab, L]) => [lab, L.filter((e) => okHere(e[3], e[4]))]).filter((s) => s[1].length); }
    function seasonName(lab, k) { return /^Season/.test(lab) ? lab : /^\d{4}$/.test(lab) ? 'Season ' + (k + 1) : lab; }
    function nextEp(x, d) {
        const SS = epsHere(d), h = hist()[x.i];
        if (!SS.length) return null;
        if (!h || !h.e) return [0, 0];
        let [si, ei] = h.e; if (!SS[si]) return [0, 0];
        if (ei >= SS[si][1].length) ei = SS[si][1].length - 1;
        if (!h.f || !h.f[si + ':' + ei]) return [si, ei];
        if (ei + 1 < SS[si][1].length) return [si, ei + 1];
        if (si + 1 < SS.length) return [si + 1, 0];
        return [si, ei];
    }
    function detailHtml(x, d) {
        const ready = !!d; d = d || {};
        const SS = x.k === 's' ? epsHere(d) : [];
        let lbl = 'Watch', sub = x.k === 'm' && x.d ? hm(x.d) : '', p = 0;
        if (x.k === 's' && ready) {
            const nx = nextEp(x, d);
            if (nx) { const r = posOf(x.i, pkey(nx[0], nx[1])), h = hist()[x.i], e = SS[nx[0]][1][nx[1]]; lbl = (r ? 'Resume' : h && h.e ? 'Watch' : 'Start') + ` S${nx[0] + 1} · E${nx[1] + 1}`; sub = r ? `Stopped at ${clock(r[0])} · ${leftMin(r, e[2])}m left` : (e[1] || ''); p = r ? pct(r, e[2]) : 0; }
        } else if (x.k === 'm') { const r = posOf(x.i, 'm'); if (r) { lbl = 'Resume'; sub = `Stopped at ${clock(r[0])} · ${leftMin(r, x.d)}m left`; p = pct(r, x.d); } }
        const cast = Array.isArray(d.ca) ? d.ca : [];
        const gp = x.g.slice(0, 3).map((k) => GN[k]).filter(Boolean);
        const on = inList(x.i);
        const bg = isT(x.b) ? pic(x.b, 'w1280') : pic(x.p, 'big');
        let h = `<div class="ms-dh"><img class="ms-dbg" src="${E(bg)}" alt="" decoding="async" onerror="__moImg(this)"><button type="button" class="ms-ib ms-dx" data-a="dclose" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button></div>
            <div class="ms-db"><div class="ms-di">${isT(x.p) ? `<span class="ms-dp"><img src="${E(pic(x.p, 'w342'))}" alt="" decoding="async" onerror="this.parentNode.remove()"></span>` : ''}<div class="ms-dt"><em>${kindName(x)}${x.ch ? ' · ' + E(x.ch) : ''}</em><h1>${E(x.n)}</h1>
            <div class="ms-facts">${x.r >= 10 && x.v >= 20 ? `<span class="ms-score"><i class="fa-solid fa-star"></i>${(x.r / 10).toFixed(1)}</span>` : ''}${x.y ? `<span>${x.y}</span>` : ''}${x.k === 's' ? `<span>${SS.length > 1 ? SS.length + ' seasons' : x.d + ' episode' + (x.d === 1 ? '' : 's')}</span>` : x.d ? `<span>${hm(x.d)}</span>` : ''}${d.la ? `<span>${E(String(d.la).toUpperCase())}</span>` : ''}<span>HD</span></div></div></div>
            ${gp.length ? `<div class="ms-gp">${gp.map((g) => `<span>${E(g)}</span>`).join('')}</div>` : ''}
            <button type="button" class="ms-go" data-a="play" data-i="${E(x.i)}"${x.k === 's' && !ready ? ' disabled' : ''}><i class="fa-solid fa-play"></i><span><b>${E(lbl)}</b>${sub ? `<small>${E(sub)}</small>` : ''}</span>${p ? `<u><s style="width:${p}%"></s></u>` : ''}</button>
            <div class="ms-tools"><button type="button" class="ms-tool${on ? ' on' : ''}" data-a="list" data-i="${E(x.i)}" aria-pressed="${on}"><i class="fa-solid ${on ? 'fa-check' : 'fa-bookmark'}"></i><span>${on ? 'Saved' : 'Save'}</span></button>${d.tr ? `<button type="button" class="ms-tool" data-a="trailer" data-i="${E(x.i)}"><i class="fa-solid fa-clapperboard"></i><span>Trailer</span></button>` : ''}<button type="button" class="ms-tool" data-a="share" data-i="${E(x.i)}"><i class="fa-solid fa-share-nodes"></i><span>Share</span></button></div>`;
        if (!ready) h += '<div class="ms-skl"><span></span><span></span><span></span></div>';
        else {
            if (d.tg) h += `<p class="ms-tagl">${E(d.tg)}</p>`;
            if (d.ov) h += `<div class="ms-ovw${d.ov.length > 260 ? ' clamp' : ''}"><p>${E(d.ov)}</p>${d.ov.length > 260 ? '<button type="button" class="ms-link" data-a="more">Read more</button>' : ''}</div>`;
            const facts = [];
            if (cast.length) facts.push(['Starring', cast.slice(0, 3).map((c) => c[0]).join(', ')]);
            if (d.di) facts.push([x.k === 's' ? 'Created by' : 'Director', d.di]);
            if (d.co) facts.push(['Country', d.co]);
            if (facts.length) h += `<dl class="ms-dl">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>`;
        }
        const sim = ready ? similar(x) : [];
        const tabs = [];
        if (x.k === 's' && ready && SS.length) tabs.push(['eps', 'Episodes']);
        if (cast.length) tabs.push(['cast', 'Cast']);
        if (sim.length) tabs.push(['sim', 'More like this']);
        if (tabs.length) {
            let t = CUR ? CUR.tab : tabs[0][0];
            if (!tabs.some((z) => z[0] === t)) { t = tabs[0][0]; if (CUR && ready) CUR.tab = t; }
            h += `<div class="ms-seg ms-dtabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" data-a="dtab" data-t="${k}" aria-selected="${k === t}" class="${k === t ? 'on' : ''}">${n}</button>`).join('')}</div>`;
            if (x.k === 's' && ready && SS.length) h += `<div class="ms-pane" data-p="eps"${t === 'eps' ? '' : ' hidden'}>${episodesHtml(x, SS)}</div>`;
            if (cast.length) h += `<div class="ms-pane" data-p="cast"${t === 'cast' ? '' : ' hidden'}><div class="ms-cast">${cast.map((c) => `<div class="ms-pp"><span class="ms-pf">${c[2] ? `<img src="${IMG}w185${E(c[2])}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<i class="fa-solid fa-user"></i></span><b>${E(c[0])}</b><small>${E(c[1] || '')}</small></div>`).join('')}</div></div>`;
            if (sim.length) h += `<div class="ms-pane" data-p="sim"${t === 'sim' ? '' : ' hidden'}><div class="ms-grid sm">${sim.map((y) => poster(y)).join('')}</div></div>`;
        }
        if (d.tm && +d.tm) h += '<p class="ms-src">Story and cast: TMDB</p>';
        return h + '</div>';
    }
    function episodesHtml(x, SS) {
        if (!SS.length) return '';
        const si = Math.min(CUR ? CUR.si : 0, SS.length - 1); if (CUR) CUR.si = si;
        const H = hist()[x.i] || {}, w = H.w || {}, cur = H.e && H.e[0] === si ? H.e[1] : -1;
        const seas = SS.length > 1 ? `<div class="ms-seas" role="tablist" aria-label="Seasons">${SS.map(([lab, L], k) => `<button type="button" role="tab" data-a="season" data-k="${k}" aria-selected="${k === si}" class="${k === si ? 'on' : ''}">${E(seasonName(lab, k))}<small>${L.length}</small></button>`).join('')}</div>` : '';
        const L = SS[si][1];
        const idx = L.map((e, k) => k); if (CUR && CUR.rev) idx.reverse();
        const fins = L.map((e, k) => { const ky = si + ':' + k; return done(H, ky) || (!!w[ky] && !(H.p && H.p[ky]) && k !== cur && !H.f); });
        const nDone = fins.filter(Boolean).length;
        return `<div class="ms-eps">${seas}<div class="ms-eh"><b>${E(seasonName(SS[si][0], si))}</b><small>${nDone ? nDone + ' of ' + L.length + ' watched' : L.length + ' episode' + (L.length === 1 ? '' : 's')}</small><button type="button" class="ms-link" data-a="rev"><i class="fa-solid fa-arrow-down-short-wide"></i>${CUR && CUR.rev ? 'Newest first' : 'Oldest first'}</button></div><ol class="ms-el">${idx.map((k) => {
            const e = L[k], ky = si + ':' + k, r = H.p && H.p[ky], fin = fins[k];
            const pc = r ? pct(r, e[2]) : fin ? 100 : 0;
            const note = [];
            if (fin) note.push('Watched'); else if (k === cur) note.push(r ? 'You stopped at ' + clock(r[0]) : 'Up next');
            if (e[2]) note.push(r ? leftMin(r, e[2]) + 'm left' : e[2] + 'm');
            return `<li><button type="button" class="ms-ep${fin ? ' seen' : ''}${k === cur ? ' cur' : ''}" data-a="ep" data-s="${si}" data-e="${k}"><span class="ms-en">${fin ? '<i class="fa-solid fa-check"></i>' : k + 1}</span><span class="ms-et"><img src="${E(vThumb(e[0]))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)">${pc ? `<u><s style="width:${pc}%"></s></u>` : ''}</span><span class="ms-ex"><b>${E(e[1] || 'Episode ' + (k + 1))}</b>${note.length ? `<small>${E(note.join(' · '))}</small>` : ''}</span><i class="fa-solid fa-play ms-epp"></i></button></li>`;
        }).join('')}</ol></div>`;
    }
    function similar(x) {
        if (!rated(x) && x.k === 'm') return ALL.filter((y) => y !== x && y.c === x.c && y.ch === x.ch).slice(0, 9);
        const sc = (y) => y.g.filter((g) => x.g.indexOf(g) >= 0).length * 10 + (y.c === x.c ? 6 : 0) + (y.k === x.k ? 3 : 0) + Math.min(5, Math.log10(1 + y.v));
        return ALL.filter((y) => y !== x && rated(y) && y.c !== 'sport').map((y) => [sc(y), y]).filter((p) => p[0] >= 12).sort((a, b) => b[0] - a[0]).slice(0, 9).map((p) => p[1]);
    }
    function redrawDetail() { const d = $('#ms-d', EL); if (!d || !CUR) return; const hh = hist()[CUR.x.i]; if (hh && hh.e) CUR.si = hh.e[0]; const y = d.scrollTop; d.innerHTML = detailHtml(CUR.x, DET[CUR.x.i]); d.scrollTop = y; }

    /* ---------- the player (shared cinema player: smart subtitles, word cards) ---------- */
    let KEEP = false, NEXT = null, nextT = 0;
    function player(html) {
        let p = $('#mv-play');
        if (!p) {
            p = D.createElement('div'); p.id = 'mv-play'; p.className = 'mv-play'; D.body.appendChild(p); if (!KEEP) push('p');
            p.addEventListener('click', (e) => { if (!p.id) return; const b = e.target.closest('[data-a="pstop"]'); if (b) { e.preventDefault(); history.back(); } });
        }
        KEEP = false;
        p.innerHTML = `<div class="mv-pbg" data-a="pstop"></div><div class="mv-pbox"><button type="button" class="mv-px" data-a="pstop" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>${html}</div>`;
        requestAnimationFrame(() => p.classList.add('open'));
        return p;
    }
    function stopPlayer(fromPop) {
        const p = $('#mv-play'); if (!p) return;
        savePos(true); POS = null; RES = 0;
        NEXT = null; p.id = ''; p.classList.remove('open'); p.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { } });
        p.querySelectorAll('iframe').forEach((f) => { try { f.remove(); } catch (e) { } });   /* removing (not blanking) keeps the back button history clean */
        setTimeout(() => p.remove(), 220);
        if (!fromPop) { depth = Math.max(0, depth - 1); history.back(); }
        setTimeout(() => { if (CUR && $('#ms-d', EL)) redrawDetail(); else refresh(); }, 260);
    }
    const ytSrc = (id) => (W.CN2 && CN2.ytSrc) ? CN2.ytSrc(id) : 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&cc_lang_pref=en&hl=en';
    function playYT(id, title) {
        const st = RES > 0 ? '&start=' + Math.floor(RES) : ''; RES = 0;
        const p = player(`<div class="mv-frame"><iframe src="${E(ytSrc(id) + st)}" title="${E(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`);
        try { if (W.CN2) { CN2.begin(p, { k: 'yt', id, title }); CN2.ready(p); } } catch (e) { console.warn(e); }
    }
    async function iaSrc(id) {
        try {
            const r = await fetch('https://archive.org/metadata/' + encodeURIComponent(id)); const j = await r.json();
            const vids = (j.files || []).filter((f) => /\.mp4$/i.test(f.name) || /mpeg4|h\.264/i.test(f.format || ''));
            vids.sort((a, b) => (+b.size || 0) - (+a.size || 0)); const best = vids.find((f) => (+f.size || 0) < 1.4e9) || vids[vids.length - 1];
            if (best) return 'https://archive.org/download/' + encodeURIComponent(id) + '/' + best.name.split('/').map(encodeURIComponent).join('/');
        } catch (e) { }
        return '';
    }
    async function playIA(id, title, poster) {
        const embed = `<iframe src="https://archive.org/embed/${encodeURIComponent(id)}" title="${E(title)}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
        const p = player(`<div class="mv-frame"><div class="mv-load"><i class="fa-solid fa-circle-notch fa-spin"></i> Opening…</div></div>`);
        try { if (W.CN2) CN2.begin(p, { k: 'ia', id, title }); } catch (e) { }
        const src = await iaSrc(id); if (!p.isConnected || !p.id) return;
        if (W.CN2 && CN2.html5 && p.__cn) CN2.html5(p, { src, poster, embed });
        else { const f = $('.mv-frame', p); if (f) f.innerHTML = src ? `<video src="${E(src)}" poster="${E(poster || '')}" controls autoplay playsinline></video>` : embed; }
    }
    function playVid(v, title, poster) { v = String(v || ''); if (!v) return; if (v.indexOf('ia:') === 0) playIA(v.slice(3), title, poster); else playYT(v, title); }
    async function play(id, si, ei) {
        const x = BY[id]; if (!x) return;
        const tk = ++TOK;
        let d; try { d = await det(id); } catch (e) { toast('Could not open. Check your internet connection.'); return; }
        if (tk !== TOK || !OPEN) return;
        if (x.k === 's') {
            const SS = epsHere(d); if (!SS.length) { toast('No episodes can be watched in your country'); return; }
            if (si == null) { const n = nextEp(x, d) || [0, 0]; si = n[0]; ei = n[1]; }
            const e = SS[si] && SS[si][1][ei]; if (!e) return;
            mark(id, si, ei, !(ei + 1 < SS[si][1].length || si + 1 < SS.length));
            { const k = pkey(si, ei), r = posOf(id, k); RES = r && r[0] > 15 ? r[0] : 0; POS = { id, k, t: RES, d: r ? r[1] : (e[2] || 0) * 60 }; }
            NEXT = ei + 1 < SS[si][1].length ? [id, si, ei + 1] : si + 1 < SS.length ? [id, si + 1, 0] : null;
            playVid(e[0], x.n + ' · S' + (si + 1) + ':E' + (ei + 1) + (e[1] ? ' · ' + e[1] : ''), vThumb(e[0]));
        } else {
            NEXT = null;
            const v = d.v; if (!v || !v[0]) { toast('This title cannot be played right now'); return; }
            mark(id);
            { const r = posOf(id, 'm'); RES = r && r[0] > 15 ? r[0] : 0; POS = { id, k: 'm', t: RES, d: r ? r[1] : (x.d || 0) * 60 }; }
            playVid(v[0], x.n + (x.y ? ' (' + x.y + ')' : ''), pic(isT(x.b) ? x.b : x.p, isT(x.b) ? 'w1280' : 'mid'));
        }
    }
    /* the next episode (or the next season) starts by itself when one ends */
    function goNext() {
        const now = Date.now(); if (!NEXT || now - nextT < 3000) return; nextT = now;
        const old = $('#mv-play'); if (!old) return;
        const n = NEXT; NEXT = null;
        { const H = hist(), h = H[n[0]]; if (h && h.e) { const k = h.e[0] + ':' + h.e[1]; h.f = h.f || {}; h.f[k] = 1; if (h.p) delete h.p[k]; LSs(KH, H); } POS = null; }
        old.id = ''; old.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { } }); old.remove();
        KEEP = true; Promise.resolve(play(n[0], n[1], n[2])).finally(() => { if (KEEP && !$('#mv-play')) { KEEP = false; depth = Math.max(0, depth - 1); history.back(); } });
    }
    addEventListener('message', (e) => {
        if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || !$('#mv-play')) return;
        { const fr = $('#mv-play iframe'); if (!fr || e.source !== fr.contentWindow) return; }   /* only the player on screen now */
        let d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (er) { return; } }
        if (!d) return;
        if (d.event === 'infoDelivery' && d.info && typeof d.info.currentTime === 'number') onPos(d.info.currentTime, d.info.duration);
        if ((d.event === 'onStateChange' && d.info === 0) || (d.event === 'infoDelivery' && d.info && d.info.playerState === 0)) {
            if (NEXT) goNext(); else if (POS && POS.d) { POS.t = POS.d; savePos(true); }
        }
    });
    D.addEventListener('loadedmetadata', (e) => { const v = e.target; if (RES > 0 && v && v.closest && v.closest('#mv-play') && v.tagName === 'VIDEO') { try { v.currentTime = RES; } catch (er) { } RES = 0; } }, true);
    D.addEventListener('timeupdate', (e) => { const v = e.target; if (POS && v && v.closest && v.closest('#mv-play')) onPos(v.currentTime, isFinite(v.duration) ? v.duration : 0); }, true);
    D.addEventListener('ended', (e) => { if (!(e.target && e.target.closest && e.target.closest('#mv-play'))) return; if (NEXT) goNext(); else if (POS && POS.d) { POS.t = POS.d; savePos(true); } }, true);
    async function trailer(id) { NEXT = null; POS = null; RES = 0; const x = BY[id]; const tk = ++TOK; let d; try { d = await det(id); } catch (e) { return; } if (tk !== TOK || !OPEN) return; if (d.tr) playYT(d.tr, x.n + ' · Trailer'); else toast('No trailer for this title'); }

    /* ---------- taps ---------- */
    function dropSearch() { if (!S.q) return; const q = $('#ms-q', EL); if (q) q.value = ''; S.q = ''; EL.classList.remove('typing'); }
    function goBrowse(o) { Object.assign(S, { kind: 'all', gen: 0, mood: '', sort: 'pop', len: 'any' }, o, { nav: 'browse' }); dropSearch(); paint(); }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL.contains(b) || b.disabled) return;
        const a = b.dataset.a, id = b.dataset.i;
        switch (a) {
            case 'close': history.back(); break;
            case 'retry': paint(); break;
            case 'nav': {
                const t = b.dataset.t, same = t === S.nav && !S.q.trim();
                dropSearch();
                if (same && t === 'browse' && S.mood) { goBrowse({}); break; }
                if (same) { MAIN.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); break; }
                S.nav = t; if (t === 'browse') S.mood = ''; paint(); break;
            }
            case 'qclear': clearSearch(); $('#ms-q', EL).focus(); break;
            case 'info': showDetail(id); break;
            case 'dclose': if ($('#ms-d', EL)) history.back(); break;
            case 'play': case 'resume': play(id); break;
            case 'trailer': trailer(id); break;
            case 'ep': if (CUR) play(CUR.x.i, +b.dataset.s, +b.dataset.e); break;
            case 'season': if (CUR) { CUR.si = +b.dataset.k; const sec = $('.ms-eps', EL); if (sec) sec.outerHTML = episodesHtml(CUR.x, epsHere(DET[CUR.x.i] || {})); const t = $('.ms-seas .on', EL); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest' }); } break;
            case 'dtab': if (CUR) { CUR.tab = b.dataset.t; $$('.ms-dtabs button', EL).forEach((z) => { const on = z === b; z.classList.toggle('on', on); z.setAttribute('aria-selected', on); }); $$('.ms-pane', EL).forEach((z) => { z.hidden = z.dataset.p !== CUR.tab; }); } break;
            case 'rev': if (CUR) { CUR.rev = !CUR.rev; const sec = $('.ms-eps', EL); if (sec) sec.outerHTML = episodesHtml(CUR.x, epsHere(DET[CUR.x.i] || {})); } break;
            case 'more': { const w = b.closest('.ms-ovw'); if (w) { w.classList.remove('clamp'); b.remove(); } break; }
            case 'list': { toggleList(id); const on = inList(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = `<i class="fa-solid ${on ? 'fa-check' : 'fa-bookmark'}"></i><span>${on ? 'Saved' : 'Save'}</span>`; break; }
            case 'share': { const x = BY[id]; const t = x.n + (x.y ? ' (' + x.y + ')' : '') + ' on LunaRise'; const u = location.origin + location.pathname.replace(/r\/\d+\/app\.html$/, 'app.html') + '#movies'; if (navigator.share) navigator.share({ title: t, text: t, url: u }).catch(() => { }); else { try { navigator.clipboard.writeText(t + ' ' + u); toast('Link copied'); } catch (er) { } } break; }
            case 'mood': goBrowse({ mood: b.dataset.m }); break;
            case 'seeall': goBrowse({ kind: b.dataset.k || 'all' }); break;
            case 'kind': S.kind = b.dataset.k; segOn(b, 'kind'); fillGrid(true); break;
            case 'gen': S.gen = +b.dataset.g; segOn(b, 'gen'); fillGrid(true); break;
            case 'sort': S.sort = b.dataset.s; segOn(b, 'sort'); fillGrid(true); break;
            case 'len': S.len = b.dataset.l; segOn(b, 'len'); fillGrid(true); break;
        }
    }
    function segOn(b, a) { $$(`[data-a="${a}"]`, b.parentNode).forEach((z) => { const on = z === b; z.classList.toggle('on', on); z.setAttribute('aria-pressed', on); }); }

    /* ---------- open from the rest of LunaRise ---------- */
    function hook() {
        const nv = W.navigateTo;
        if (typeof nv === 'function' && !nv.__mo) { const w = function (v) { if (v === 'movies') { open(); return; } if (OPEN) { TOK++; closeDetail(true); stopPlayer(true); const n = depth; depth = 0; shut(); if (n > 0) { const self = this, args = arguments; let gone = false; const go = () => { if (gone) return; gone = true; removeEventListener('popstate', go); nv.apply(self, args); }; addEventListener('popstate', go); try { history.go(-n); } catch (e) { } setTimeout(go, 500); return; } } return nv.apply(this, arguments); }; w.__mo = 1; W.navigateTo = w; }
    }
    hook();
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook); else setTimeout(hook, 0);
    addEventListener('load', () => setTimeout(hook, 50));

    /* Luna (the voice helper) asks for a film by name */
    async function playByName(q) {
        open(); await load(); if (!OPEN) return false; const n = nm(q); if (!n) return false;
        const L = ALL.filter((x) => x.s === n).concat(ALL.filter((x) => x.s.indexOf(n) === 0), ALL.filter((x) => n.split(' ').every((w) => x.s.indexOf(w) >= 0)));
        const x = L.sort((a, b) => (a.s === n ? -1 : 0) - (b.s === n ? -1 : 0) || byPop(a, b))[0];
        if (!x) return false;
        showDetail(x.i); await det(x.i).catch(() => { }); play(x.i); return true;
    }
    W.MO = { open, close, play: async (id, si, ei) => { open(); try { await load(); } catch (e) { return; } if (OPEN) return play(id, si, ei); }, info: async (id) => { open(); try { await load(); } catch (e) { return; } if (OPEN) showDetail(id); }, playByName, _load: load };

    /* ---------- styles: warm ink, coral light, editorial serif titles ---------- */
    function css() {
        if ($('#lrmo-css')) return;
        const s = D.createElement('style'); s.id = 'lrmo-css';
        s.textContent = `
html.mo-lock,html.mo-lock body{overflow:hidden!important}
#mo{--ink:#0d0c0b;--ink2:#171513;--ink3:#221f1c;--line:#ffffff14;--tx:#f5efe6;--tx2:#f5efe6b0;--tx3:#f5efe680;--a:#ff5c3a;--a2:#ffb547;--r:18px;--pad:clamp(16px,4.2vw,40px);--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;--rail:0px;--tab:calc(64px + env(safe-area-inset-bottom));
 position:fixed;inset:0;z-index:3000;display:none;background:var(--ink);color:var(--tx);font:15px/1.45 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
#mo.on{display:block;animation:msIn .32s cubic-bezier(.2,.8,.2,1)}
@keyframes msIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
:where(#mo) button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent;padding:0;margin:0;min-height:0;box-shadow:none}
#mo :focus-visible{outline:2px solid var(--a2);outline-offset:2px;border-radius:10px}
#mo img{display:block}
:where(#mo) :is(h1,h2,h3){margin:0;font-weight:700;text-wrap:balance;color:var(--tx)}
.ms-main{position:absolute;inset:0 0 0 var(--rail);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;padding:calc(76px + env(safe-area-inset-top)) 0 calc(var(--tab) + 28px)}
#mo .ms-main::-webkit-scrollbar,#mo .ms-row::-webkit-scrollbar,#mo .ms-strip::-webkit-scrollbar,#mo .ms-chips::-webkit-scrollbar,#mo .ms-seas::-webkit-scrollbar,#mo .ms-cast::-webkit-scrollbar,#mo .ms-seg::-webkit-scrollbar,#mo .ms-d::-webkit-scrollbar{display:none}
.ms-main:focus{outline:none}
/* top bar */
.ms-top{position:absolute;z-index:6;top:0;left:var(--rail);right:0;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) var(--pad) 10px;transition:background-color .25s,box-shadow .25s}
#mo.lift .ms-top,#mo.typing .ms-top{background:#0d0c0beb;-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);box-shadow:0 1px 0 var(--line)}
.ms-ib{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:16px;background:#ffffff14!important;color:var(--tx)!important;transition:background-color .15s,transform .15s}
.ms-ib:active{transform:scale(.92)}
.ms-ib.sm{width:32px;height:32px;border-radius:10px;font-size:13px;background:none!important;opacity:0;pointer-events:none}
#mo.typing .ms-ib.sm{opacity:1;pointer-events:auto}
.ms-mark{display:flex;align-items:center;gap:8px;font:italic 700 22px/1 var(--serif);letter-spacing:-.01em;white-space:nowrap;color:var(--tx)}
.ms-mark span{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 34% 34%,var(--a2),var(--a) 62%,#b8321c);box-shadow:0 0 18px #ff5c3a66}
.ms-find{flex:1;min-width:0;max-width:520px;margin-left:auto;display:flex;align-items:center;gap:8px;height:42px;padding:0 5px 0 14px;border-radius:14px;background:#ffffff10;border:1px solid var(--line);transition:border-color .2s,background-color .2s}
.ms-find:focus-within{border-color:#ff5c3a80;background:#ffffff16}
.ms-find>i{font-size:14px;color:var(--tx3)}
.ms-find input{flex:1;min-width:0;height:100%;background:none!important;border:0!important;outline:none;color:var(--tx)!important;font:inherit;font-size:16px;box-shadow:none!important;padding:0!important;margin:0!important}
.ms-find input::placeholder{color:var(--tx3)}
.ms-find input::-webkit-search-cancel-button{display:none}
@media (max-width:420px){.ms-top .ms-mark{display:none}}
/* bottom tabs (phone) and side rail (tablet, desktop) */
.ms-rail{position:absolute;z-index:7;left:0;right:0;bottom:0;height:var(--tab);padding-bottom:env(safe-area-inset-bottom);background:#0d0c0bf2;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:1px solid var(--line)}
.ms-rail .ms-mark{display:none}
.ms-nav{height:64px;display:flex;justify-content:space-around;align-items:stretch}
.ms-nav button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:11px;font-weight:600;color:var(--tx3)!important;position:relative;transition:color .2s}
.ms-nav button i{font-size:18px;transition:transform .25s cubic-bezier(.3,1.6,.5,1),color .2s}
.ms-nav button.on{color:var(--tx)!important}
.ms-nav button.on i{color:var(--a);transform:translateY(-1px) scale(1.08)}
.ms-nav button.on::before{content:"";position:absolute;top:0;width:28px;height:3px;border-radius:0 0 3px 3px;background:var(--a)}
@media (min-width:900px){
 #mo{--rail:96px;--tab:0px}
 .ms-rail{top:0;right:auto;width:var(--rail);height:auto;padding:calc(20px + env(safe-area-inset-top)) 0 20px;border-top:0;border-right:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:28px}
 .ms-rail .ms-mark{display:flex;flex-direction:column;gap:6px;font-size:15px}
 .ms-top .ms-mark{display:none}
 .ms-nav{height:auto;flex-direction:column;gap:6px}
 .ms-nav button{flex:none;width:76px;height:64px;border-radius:16px}
 .ms-nav button.on{background:#ffffff0f}
 .ms-nav button.on::before{top:16px;left:0;width:3px;height:32px;border-radius:0 3px 3px 0}
}
/* spotlight */
.ms-spot{position:relative;margin:4px 0 30px}
.ms-spot.sk{height:min(56vw,460px);margin:0 var(--pad) 30px;border-radius:28px;background:linear-gradient(110deg,var(--ink2) 30%,var(--ink3) 50%,var(--ink2) 70%) 0 0/200% 100%;animation:msSk 1.4s linear infinite}
.ms-strip{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:6px var(--pad) 14px;scroll-padding:0 var(--pad)}
.ms-sc{position:relative;flex:none;width:min(84vw,920px);aspect-ratio:16/10;max-height:min(520px,60vh);border-radius:28px;overflow:hidden;scroll-snap-align:center;background:var(--ink2);transform:scale(.94);opacity:.5;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s;box-shadow:0 30px 60px -30px #000}
@media (max-width:560px){.ms-sc{aspect-ratio:4/5}}
.ms-sc.on{transform:none;opacity:1}
.ms-sc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ms-sc::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0000 28%,#0d0c0bd9 74%,#0d0c0b),linear-gradient(90deg,#0d0c0b99,#0000 60%)}
.ms-scx{position:absolute;z-index:1;left:0;right:0;bottom:0;padding:clamp(18px,3.6vw,38px)}
.ms-scx em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--a2)}
.ms-scx em i{font-size:10px}
.ms-scx h2{font:700 clamp(28px,5.4vw,56px)/1.02 var(--serif);letter-spacing:-.02em;margin:6px 0;max-width:16ch;text-shadow:0 2px 24px #0008}
.ms-scx p{margin:0 0 16px;color:var(--tx2);font-size:14px}
.ms-acts{display:flex;gap:10px;flex-wrap:wrap}
.ms-pips{display:flex;justify-content:center;gap:6px}
.ms-pips i{width:6px;height:6px;border-radius:3px;background:#ffffff2e;transition:width .35s,background-color .35s}
.ms-pips i.on{width:22px;background:var(--a)}
.ms-btn{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 20px;border-radius:14px;font-weight:700!important;font-size:15px;background:#ffffff22!important;color:var(--tx)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:transform .15s,background-color .15s,box-shadow .2s}
.ms-btn.pri{background:var(--a)!important;color:#fff!important;box-shadow:0 10px 26px -10px #ff5c3acc}
.ms-btn:active{transform:scale(.96)}
/* shelves */
.ms-shelf{margin:0 0 30px}
.ms-sh{display:flex;align-items:baseline;gap:10px;padding:0 var(--pad);margin-bottom:12px}
.ms-sh h3{font:700 clamp(19px,2.6vw,24px)/1.2 var(--serif);letter-spacing:-.01em}
.ms-sh small{color:var(--tx3);font-variant-numeric:tabular-nums}
.ms-link{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700!important;color:var(--a2)!important;white-space:nowrap;min-height:36px}
.ms-link i{font-size:10px}
.ms-row{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:0 var(--pad);scroll-padding:0 var(--pad)}
.ms-p{flex:none;width:clamp(116px,30vw,170px);display:flex;flex-direction:column;text-align:left;scroll-snap-align:start;color:var(--tx)}
.ms-grid .ms-p,.ms-bento .ms-p{width:auto}
.ms-art{position:relative;display:block;aspect-ratio:2/3;border-radius:var(--r);overflow:hidden;background:var(--ink3);transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
.ms-art>img{width:100%;height:100%;object-fit:cover}
.ms-art::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #ffffff14;pointer-events:none}
.ms-art.noimg::before{content:"\\f008";font:900 26px/1 "Font Awesome 6 Free";position:absolute;inset:0;display:grid;place-items:center;color:#ffffff2a}
.ms-art.gen img.bg{position:absolute;inset:0;filter:blur(16px) brightness(.5);transform:scale(1.3)}
.ms-art.gen img.fg{position:absolute;left:8%;top:14%;width:84%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:10px;box-shadow:0 10px 26px #0009}
.ms-art.gen b{position:absolute;left:10px;right:10px;bottom:12px;font:700 15px/1.15 var(--serif);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
.ms-p:active .ms-art{transform:scale(.96)}
@media (hover:hover){.ms-p:hover .ms-art{transform:translateY(-4px);box-shadow:0 18px 30px -16px #000,0 0 0 2px #ff5c3a99}}
.ms-tag{position:absolute;z-index:1;top:8px;left:8px;padding:3px 8px;border-radius:8px;background:#0d0c0bcc;font-size:11px;font-weight:700;font-style:normal;line-height:1.3;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.ms-pt{margin-top:8px;font-size:14px;font-weight:600;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ms-ps{margin-top:2px;font-size:12px;color:var(--tx3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.ms-ps i{color:var(--a2);font-size:10px;margin-right:3px}
.ms-bar,.ms-et u,.ms-go u{position:absolute;z-index:1;left:10px;right:10px;bottom:10px;height:4px;border-radius:2px;background:#ffffff38;overflow:hidden}
.ms-bar s,.ms-et u s,.ms-go u s{display:block;height:100%;background:linear-gradient(90deg,var(--a),var(--a2));border-radius:2px}
/* resume cards */
.ms-rc{flex:none;width:clamp(230px,62vw,300px);display:flex;flex-direction:column;text-align:left;scroll-snap-align:start;color:var(--tx)}
.ms-rt{position:relative;display:block;aspect-ratio:16/9;border-radius:var(--r);overflow:hidden;background:var(--ink3);transition:transform .2s}
.ms-rt img{width:100%;height:100%;object-fit:cover;filter:brightness(.78)}
.ms-rp{position:absolute;left:12px;bottom:12px;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:#0d0c0bb3;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.ms-rp i{position:relative;font-size:14px;margin-left:2px;color:#fff}
.ms-ring{position:absolute;inset:3px;width:40px;height:40px;transform:rotate(-90deg)}
.ms-ring circle{fill:none;stroke:#ffffff30;stroke-width:3}
.ms-ring circle+circle{stroke:var(--a);stroke-linecap:round}
.ms-rx{display:flex;flex-direction:column;padding:8px 2px 0;min-width:0}
.ms-rx b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-rx small{font-size:12px;color:var(--tx3);font-variant-numeric:tabular-nums}
.ms-rc:active .ms-rt{transform:scale(.97)}
/* moods */
.ms-moods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 var(--pad)}
@media (min-width:640px){.ms-moods{grid-template-columns:repeat(3,1fr)}}
@media (min-width:1280px){.ms-moods{grid-template-columns:repeat(6,1fr)}}
.ms-mood{display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-height:96px;padding:14px;border-radius:var(--r);text-align:left;color:var(--tx)!important;background:var(--ink2)!important;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 24%,var(--ink2)),var(--ink2) 72%)!important;border:1px solid var(--line)!important;border-color:color-mix(in srgb,var(--c) 30%,transparent)!important;transition:transform .2s cubic-bezier(.3,1.5,.5,1)}
.ms-mood i{align-self:flex-start;font-size:22px;color:var(--c)}
.ms-mood b{font-size:14px;line-height:1.2}
.ms-mood:active{transform:scale(.95)}
/* bento */
.ms-bento{display:grid;grid-template-columns:repeat(2,1fr);gap:16px 12px;padding:0 var(--pad)}
.ms-big{grid-column:1/-1;position:relative;aspect-ratio:16/9;border-radius:24px;overflow:hidden;text-align:left;background:var(--ink3);color:var(--tx)}
.ms-big img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.ms-big::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0000 40%,#0d0c0be6)}
.ms-big>span{position:absolute;z-index:1;left:18px;right:18px;bottom:16px;display:flex;flex-direction:column;gap:3px}
.ms-big em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--a2)}
.ms-big b{font:700 clamp(22px,3.6vw,34px)/1.05 var(--serif)}
.ms-big small{color:var(--tx2);font-size:13px}
@media (hover:hover){.ms-big:hover img{transform:scale(1.04)}}
@media (min-width:760px){.ms-bento{grid-template-columns:2.4fr repeat(4,1fr)}.ms-big{grid-column:1;aspect-ratio:auto}}
/* pages */
.ms-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:4px var(--pad) 14px}
.ms-head h1{font:700 clamp(28px,5vw,40px)/1.1 var(--serif);letter-spacing:-.02em}
.ms-filters{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
.ms-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 var(--pad)}
.ms-chip{flex:none;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 16px;border-radius:12px;font-size:14px;font-weight:600!important;color:var(--tx2)!important;background:#ffffff0d!important;border:1px solid var(--line)!important;transition:background-color .2s,color .2s,border-color .2s}
.ms-chip.sm{height:34px;padding:0 12px;font-size:13px;border-radius:10px}
.ms-chip.on{background:var(--tx)!important;color:var(--ink)!important;border-color:var(--tx)!important}
.ms-head .ms-chip.on{background:#ff5c3a26!important;color:var(--a2)!important;border-color:#ff5c3a66!important}
.ms-fl{display:flex;flex-wrap:wrap;gap:10px;padding:0 var(--pad)}
.ms-seg{display:inline-flex;gap:2px;padding:3px;border-radius:13px;background:#ffffff0d;border:1px solid var(--line);overflow-x:auto;scrollbar-width:none;max-width:100%}
.ms-seg button{flex:none;height:34px;padding:0 13px;border-radius:10px;font-size:13px;font-weight:600!important;color:var(--tx2)!important;white-space:nowrap;transition:background-color .2s,color .2s}
.ms-seg button.on{background:var(--ink3)!important;color:var(--tx)!important;box-shadow:0 1px 0 #ffffff1a inset,0 4px 10px -4px #000}
.ms-count{padding:0 var(--pad) 10px;color:var(--tx3);font-size:13px;font-variant-numeric:tabular-nums}
.ms-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(104px,29vw,158px),1fr));gap:18px 12px;padding:0 var(--pad)}
.ms-grid.sm{padding:0}
.ms-none{grid-column:1/-1;padding:40px 0;text-align:center;color:var(--tx3)}
.ms-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:16vh 28px 0;color:var(--tx2)}
.ms-empty.sm{padding-top:8vh}
.ms-empty>i{font-size:34px;color:var(--a);margin-bottom:6px}
.ms-empty b{font:700 22px/1.2 var(--serif);color:var(--tx)}
.ms-empty span{max-width:34ch;text-wrap:pretty}
.ms-empty .ms-btn{margin-top:10px}
.ms-foot{margin:0;padding:6px var(--pad) 0;color:var(--tx3);font-size:12px;text-align:center}
.ms-load .ms-row{margin-bottom:26px}
.ms-skc{flex:none;width:clamp(116px,30vw,170px);aspect-ratio:2/3;border-radius:var(--r);background:linear-gradient(110deg,var(--ink2) 30%,var(--ink3) 50%,var(--ink2) 70%) 0 0/200% 100%;animation:msSk 1.4s linear infinite}
@keyframes msSk{to{background-position:-200% 0}}
/* title page */
.ms-d{position:absolute;inset:0;z-index:8;background:var(--ink);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;transform:translateX(100%);transition:transform .38s cubic-bezier(.2,.8,.2,1);padding-bottom:calc(36px + env(safe-area-inset-bottom))}
.ms-d.open{transform:none}
.ms-dh{position:relative;height:min(56vw,440px);min-height:240px;overflow:hidden;background:var(--ink2)}
.ms-dbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ms-dh::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0d0c0b80,#0000 30%,#0000 50%,var(--ink))}
.ms-dx{position:absolute;z-index:2;top:calc(12px + env(safe-area-inset-top));left:var(--pad);background:#0d0c0b99!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.ms-db{position:relative;max-width:860px;margin:-70px auto 0;padding:0 var(--pad);display:flex;flex-direction:column;gap:16px}
.ms-di{display:flex;align-items:flex-end;gap:16px}
.ms-dp{flex:none;width:clamp(96px,24vw,150px);aspect-ratio:2/3;border-radius:16px;overflow:hidden;box-shadow:0 24px 40px -18px #000,0 0 0 1px #ffffff1c}
.ms-dp img{width:100%;height:100%;object-fit:cover}
.ms-dt{min-width:0;display:flex;flex-direction:column;gap:6px}
.ms-dt em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--a2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-dt h1{font:700 clamp(26px,5.6vw,46px)/1.04 var(--serif);letter-spacing:-.02em}
.ms-facts{display:flex;flex-wrap:wrap;gap:6px}
.ms-facts span{padding:3px 9px;border-radius:8px;background:#ffffff10;font-size:12.5px;font-weight:600;color:var(--tx2);font-variant-numeric:tabular-nums}
.ms-facts .ms-score{background:#ffb5471f;color:var(--a2)}
.ms-facts .ms-score i{font-size:10px;margin-right:4px}
.ms-gp{display:flex;flex-wrap:wrap;gap:8px}
.ms-gp span{font-size:13px;color:var(--tx2)}
.ms-gp span+span::before{content:"·";margin-right:8px;color:var(--tx3)}
.ms-go{position:relative;display:flex;align-items:center;gap:14px;width:100%;min-height:62px;padding:10px 18px;border-radius:18px;background:var(--a)!important;color:#fff!important;text-align:left;overflow:hidden;box-shadow:0 16px 34px -16px #ff5c3add;transition:transform .15s,filter .2s}
.ms-go:active{transform:scale(.98)}
.ms-go:disabled{filter:saturate(.3) brightness(.7);cursor:default}
.ms-go>i{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:50%;background:#ffffff2e;font-size:15px;padding-left:2px}
.ms-go>span{display:flex;flex-direction:column;min-width:0}
.ms-go b{font-size:16.5px}
.ms-go small{font-size:12.5px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.ms-go u{left:0;right:0;bottom:0;height:4px;border-radius:0;background:#0000002e}
.ms-go u s{background:#fff}
@media (min-width:640px){.ms-go{width:auto;align-self:flex-start;min-width:320px}}
.ms-tools{display:flex;gap:8px}
.ms-tool{flex:1;max-width:120px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px;border-radius:14px;background:#ffffff0b!important;border:1px solid var(--line)!important;font-size:12px;font-weight:600!important;color:var(--tx2)!important;transition:background-color .2s,transform .15s}
.ms-tool i{font-size:17px;color:var(--tx)}
.ms-tool.on i{color:var(--a)}
.ms-tool:active{transform:scale(.95)}
.ms-tagl{margin:0;font:italic 17px/1.4 var(--serif);color:var(--tx2)}
.ms-ovw p{margin:0;color:var(--tx);font-size:15px;line-height:1.6;text-wrap:pretty}
.ms-ovw.clamp p{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.ms-ovw .ms-link{margin:4px 0 0}
.ms-dl{display:grid;gap:8px;margin:0;padding:14px 16px;border-radius:16px;background:var(--ink2);border:1px solid var(--line)}
.ms-dl div{display:grid;grid-template-columns:96px 1fr;gap:10px;font-size:13.5px}
.ms-dl dt{color:var(--tx3)}
.ms-dl dd{margin:0;color:var(--tx2)}
.ms-err{margin:0;color:#fca5a5;font-size:14px}
.ms-skl{display:flex;flex-direction:column;gap:10px}
.ms-skl span{height:14px;border-radius:7px;background:linear-gradient(110deg,var(--ink2) 30%,var(--ink3) 50%,var(--ink2) 70%) 0 0/200% 100%;animation:msSk 1.4s linear infinite}
.ms-skl span:last-child{width:60%}
.ms-dtabs{align-self:flex-start;position:sticky;top:calc(8px + env(safe-area-inset-top));z-index:3;margin-top:6px;background:#191715eb;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.ms-dtabs button{height:38px;padding:0 16px;font-size:14px}
.ms-pane[hidden]{display:none}
.ms-cast{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:4px 0}
.ms-pp{flex:none;width:86px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.ms-pf{position:relative;width:76px;height:76px;border-radius:50%;overflow:hidden;background:var(--ink3);display:grid;place-items:center;margin-bottom:6px;box-shadow:0 0 0 2px var(--ink),0 0 0 3px #ffffff1c}
.ms-pf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ms-pf i{color:#ffffff33;font-size:24px}
.ms-pp b{font-size:12.5px;line-height:1.2}
.ms-pp small{font-size:11.5px;color:var(--tx3);line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ms-src{margin:0;color:var(--tx3);font-size:12px}
/* episodes */
.ms-eps{display:flex;flex-direction:column;gap:12px}
.ms-seas{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
.ms-seas button{flex:none;display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:12px;font-size:14px;font-weight:600!important;color:var(--tx2)!important;background:#ffffff0d!important;border:1px solid var(--line)!important}
.ms-seas button small{font-size:11.5px;padding:1px 7px;border-radius:7px;background:#ffffff14;font-variant-numeric:tabular-nums}
.ms-seas button.on{background:var(--tx)!important;color:var(--ink)!important;border-color:var(--tx)!important}
.ms-seas button.on small{background:#0d0c0b1f}
.ms-eh{display:flex;align-items:baseline;gap:10px}
.ms-eh b{font:700 19px/1.2 var(--serif)}
.ms-eh small{color:var(--tx3);font-size:13px;font-variant-numeric:tabular-nums}
.ms-el{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.ms-ep{width:100%;display:flex;align-items:center;gap:12px;padding:8px;border-radius:16px;text-align:left;color:var(--tx);transition:background-color .2s}
.ms-ep:active{background:#ffffff0d}
@media (hover:hover){.ms-ep:hover{background:#ffffff0a}.ms-ep:hover .ms-epp{opacity:1}}
.ms-ep.cur{background:#ff5c3a14;box-shadow:inset 0 0 0 1px #ff5c3a40}
.ms-en{flex:none;width:28px;height:28px;display:grid;place-items:center;border-radius:50%;font-size:12.5px;font-weight:700;color:var(--tx2);background:#ffffff0f;font-variant-numeric:tabular-nums}
.ms-ep.seen .ms-en{background:#ffb54726;color:var(--a2)}
.ms-ep.cur .ms-en{background:var(--a);color:#fff}
.ms-et{position:relative;flex:none;width:clamp(112px,30vw,150px);aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:var(--ink3)}
.ms-et img{width:100%;height:100%;object-fit:cover}
.ms-ep.seen .ms-et img{filter:brightness(.55) saturate(.7)}
.ms-et u{left:6px;right:6px;bottom:6px;height:3px}
.ms-ex{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.ms-ex b{font-size:14px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ms-ex small{font-size:12px;color:var(--tx3);font-variant-numeric:tabular-nums}
.ms-ep.cur .ms-ex small{color:var(--a2)}
.ms-epp{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#ffffff12;font-size:12px;opacity:.55;transition:opacity .2s}
.ms-ep.cur .ms-epp{opacity:1;background:var(--a);color:#fff}
@media (prefers-reduced-motion:reduce){#mo.on,#mo *{animation:none!important;transition:none!important}.ms-sc{transform:none;opacity:1}}
`;
        D.head.appendChild(s);
    }
})();
