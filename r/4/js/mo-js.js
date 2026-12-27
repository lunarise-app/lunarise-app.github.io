/* ===== Movies: a full-screen streaming app =====
   Every title is a whole film or a whole series that its owner shares for free (studio and TV channels on YouTube,
   public-domain films on the Internet Archive). Posters, story, rating, cast and trailers come from TMDB; series are
   split into seasons and episodes in order. The catalog is built offline into mo/i.json (all titles) and
   mo/d/NN.json (story, cast, episodes), so the app opens at once.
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
    const hm = (m) => !m ? '' : m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? (m % 60) + 'm' : '') : m + 'm';

    /* ---------- the viewer's country (some channels share a film only in some countries) ---------- */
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
    W.__moImg = function (im) { const s = im.getAttribute('src') || ''; if (/maxresdefault/.test(s)) { im.src = s.replace('maxresdefault', 'hqdefault'); return; } im.onerror = null; im.closest('.mo-ph') ? im.closest('.mo-ph').classList.add('noimg') : (im.style.visibility = 'hidden'); };

    /* ---------- my list, what I watched ---------- */
    const KL = 'lr_mo_list', KH = 'lr_mo_hist';
    const myList = () => LSg(KL, []);
    const inList = (id) => myList().indexOf(id) >= 0;
    function toggleList(id) { let L = myList(); if (L.indexOf(id) >= 0) { L = L.filter((x) => x !== id); toast('Removed from My List'); } else { L.unshift(id); toast('Added to My List'); } LSs(KL, L.slice(0, 300)); }
    const hist = () => LSg(KH, {});      // id -> { t: last time, e: [season index, episode index], w: { 's:e': 1 } }
    function mark(id, si, ei) { const H = hist(); const h = H[id] || { w: {}, f: {} }; if (!h.f) { h.f = Object.assign({}, h.w || {}); if (h.e) delete h.f[h.e[0] + ':' + h.e[1]]; } h.t = Date.now(); if (si != null) { h.e = [si, ei]; h.w[si + ':' + ei] = 1; } H[id] = h; const keys = Object.keys(H).sort((a, b) => H[b].t - H[a].t); keys.slice(80).forEach((k) => delete H[k]); LSs(KH, H); }
    /* where the viewer stopped: h.p['s:e' | 'm'] = [seconds, duration]; h.f = finished */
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
        h.t = now; LSs(KH, H);
    }
    function onPos(t, d) { if (!POS || !(t >= 0)) return; if (t > 0) POS.t = t; if (d > 0) POS.d = d; savePos(); }

    /* ---------- the app frame ---------- */
    const TABS = [['home', 'Home'], ['movies', 'Movies'], ['series', 'Series'], ['kids', 'Kids'], ['anime', 'Anime'], ['docs', 'Documentaries'], ['classics', 'Classics'], ['sport', 'Sport']];
    const S = { tab: 'home', q: '', hero: 0, grid: { sort: 'pop', n: 48, g: 0 } };
    let EL = null, MAIN = null, OPEN = false, depth = 0, heroT = 0, GLH = false;
    function frame() {
        if (EL) return;
        css();
        EL = D.createElement('div'); EL.id = 'mo'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-label', 'Movies');
        EL.innerHTML = `<header class="mo-top" id="mo-top">
            <button type="button" class="mo-ib mo-back" data-a="close" aria-label="Back to the app"><i class="fa-solid fa-chevron-left"></i></button>
            <div class="mo-brand" aria-hidden="true"><span class="mo-logo"><i class="fa-solid fa-moon"></i></span><b>Luna</b><span>Cinema</span></div>
            <nav class="mo-tabs" id="mo-tabs" aria-label="Sections">${TABS.map(([k, n]) => `<button type="button" data-a="tab" data-t="${k}">${n}</button>`).join('')}</nav>
            <div class="mo-tr"><button type="button" class="mo-ib" data-a="search" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button><button type="button" class="mo-ib" data-a="mylist" aria-label="My List"><i class="fa-solid fa-bookmark"></i></button></div>
            <div class="mo-sbar" id="mo-sbar"><i class="fa-solid fa-magnifying-glass"></i><input id="mo-q" type="search" placeholder="Films, series, cartoons…" autocomplete="off" enterkeyhint="search" aria-label="Search titles"><button type="button" class="mo-ib" data-a="sclose" aria-label="Close search"><i class="fa-solid fa-xmark"></i></button></div>
        </header><div class="mo-main" id="mo-main" tabindex="-1"></div>`;
        D.body.appendChild(EL);
        MAIN = $('#mo-main', EL);
        EL.addEventListener('click', onClick);
        MAIN.addEventListener('scroll', () => { EL.classList.toggle('solid', MAIN.scrollTop > 24); if (S.tab === 'grid' || $('#mo-grid', EL)) moreGrid(); }, { passive: true });
        $('#mo-q', EL).addEventListener('input', (e) => { S.q = e.target.value; clearTimeout(S.qt); S.qt = setTimeout(paintSearch, 120); });
    }
    function open(tab) {
        frame();
        if (!OPEN) {
            OPEN = true; EL.classList.add('on'); D.documentElement.classList.add('mo-lock');
            try { if (W.LRGL && LRGL.hold && !GLH) { LRGL.hold(true); GLH = true; } } catch (e) { }
            push('app');
        }
        if (tab) S.tab = tab;
        paint();
    }
    function close() {
        if (!OPEN) return;
        TOK++; closeDetail(true); stopPlayer(true);
        OPEN = false; EL.classList.remove('on'); D.documentElement.classList.remove('mo-lock'); clearInterval(heroT);
        try { if (GLH) { GLH = false; W.LRGL && LRGL.hold(false); } } catch (e) { }
        if (depth > 0) { const n = depth; depth = 0; history.go(-n); }
    }
    function push(tag) { try { history.pushState({ mo: tag }, ''); depth++; } catch (e) { } }
    addEventListener('popstate', () => {
        if (!OPEN) return;
        depth = Math.max(0, depth - 1);
        if ($('#mv-play')) { stopPlayer(true); return; }
        if ($('#mo-d', EL)) { closeDetail(true); return; }
        if (EL.classList.contains('srch')) { searchOff(true); return; }
        OPEN = true; depth = 0; close();
    });
    D.addEventListener('keydown', (e) => {
        if (!OPEN || e.key !== 'Escape') return;
        if ($('#mv-play')) return;
        history.back();
    });

    function paintList() {
        if (!ALL) { load().then(paintList).catch(() => { }); return; }
        clearInterval(heroT); $$('#mo-tabs button', EL).forEach((b) => b.classList.remove('on'));
        const L = myList().map((k) => BY[k]).filter(Boolean);
        MAIN.innerHTML = L.length ? `<div class="mo-sres"><div class="mo-rh"><h3><i class="fa-solid fa-bookmark"></i>My List</h3><small>${L.length}</small></div><div class="mo-grid">${L.map((x) => card(x, { grid: 1 })).join('')}</div></div>` : `<div class="mo-empty"><i class="fa-solid fa-bookmark"></i><b>Your list is empty</b><span>Tap + on any film or series to keep it here.</span><button type="button" class="mo-btn" data-a="tab" data-t="home">Browse</button></div>`; MAIN.scrollTop = 0;
    }
    /* ---------- painting ---------- */
    function setTabs() { $$('#mo-tabs button', EL).forEach((b) => { const on = b.dataset.t === S.tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); }); }
    function paint() {
        if (S.mylist) { paintList(); return; }
        setTabs();
        if (!ALL) {
            MAIN.innerHTML = `<div class="mo-hero sk"></div>${'<div class="mo-row"><div class="mo-rh"><span class="mo-skt"></span></div><div class="mo-sc">' + '<span class="mo-skc"></span>'.repeat(8) + '</div></div>'.repeat(3)}`;
            load().then(paint).catch(() => { MAIN.innerHTML = `<div class="mo-empty"><i class="fa-solid fa-wifi"></i><b>Could not open Movies</b><span>Check your internet connection.</span><button type="button" class="mo-btn" data-a="retry">Try again</button></div>`; });
            return;
        }
        clearInterval(heroT);
        const P = pageOf(S.tab); P.gridF = P.grid; S.page = P;
        MAIN.innerHTML = heroHtml(P.hero) + P.rows.map(rowHtml).join('') + (P.grid ? gridHtml(P.grid) : '') + '<div class="mo-foot">Films and series from their official channels. Posters, story and cast from TMDB.</div>';
        MAIN.scrollTop = 0; EL.classList.remove('solid');
        S.page = P;
        heroStart(P.hero);
        fillGrid(true);
    }
    /* what each section shows */
    const byPop = (a, b) => (b.v - a.v) || (b.r - a.r);
    const rated = (x) => isT(x.p);
    function daySeed(salt) { let h = 2166136261; const s = new Date().toISOString().slice(0, 10) + salt; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619) >>> 0; return h; }
    function shuffleDay(L, salt) { const h = daySeed(salt); return L.map((x, k) => [((h ^ Math.imul(k + 1, 2654435761)) >>> 0), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]); }
    function pick(f, n, sort) { const L = ALL.filter(f); L.sort(sort || byPop); return n ? L.slice(0, n) : L; }
    const G = { action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80, docu: 99, drama: 18, family: 10751, fantasy: 14, history: 36, horror: 27, music: 10402, mystery: 9648, romance: 10749, scifi: 878, thriller: 53, war: 10752, western: 37 };
    const hasG = (x, g) => x.g.indexOf(g) >= 0;
    function heroPick(f, salt) { const L = pick((x) => f(x) && isT(x.b) && isT(x.p) && x.v >= 20, 40); return shuffleDay(L, salt).slice(0, 6); }
    function continueRow() {
        const H = hist(); const L = Object.keys(H).sort((a, b) => H[b].t - H[a].t).map((id) => BY[id]).filter(Boolean).slice(0, 20);
        return L.length ? { t: 'Continue watching', ic: 'fa-clock-rotate-left', L, wide: 1, cont: 1, min: 1 } : null;
    }
    function listRow() { const L = myList().map((id) => BY[id]).filter(Boolean); return L.length ? { t: 'My List', ic: 'fa-bookmark', L, min: 1 } : null; }
    function pageOf(t) {
        const R = [];
        const add = (r) => { if (r && r.L && r.L.length >= (r.min || 4)) R.push(r); };
        if (t === 'home') {
            add(continueRow()); add(listRow());
            add({ t: 'Top 10 today', L: shuffleDay(pick((x) => rated(x) && x.c !== 'sport', 40), 'top').slice(0, 10), top: 1 });
            add({ t: 'Popular films', L: pick((x) => x.k === 'm' && x.c === 'movies' && rated(x), 24) });
            add({ t: 'Cartoons and kids series', L: pick((x) => x.c === 'kids' && x.k === 's', 30) });
            add({ t: 'Series to binge', L: pick((x) => x.k === 's' && x.c === 'series', 24) });
            add({ t: 'Action and adventure', L: pick((x) => rated(x) && (hasG(x, G.action) || hasG(x, G.adventure)), 24) });
            add({ t: 'Anime', L: pick((x) => x.c === 'anime', 24) });
            add({ t: 'Comedy', L: pick((x) => rated(x) && hasG(x, G.comedy), 24) });
            add({ t: 'Thrillers', L: pick((x) => rated(x) && (hasG(x, G.thriller) || hasG(x, G.crime)), 24) });
            add({ t: 'Documentaries', L: pick((x) => x.c === 'docs' && rated(x), 24) });
            add({ t: 'Family films', L: pick((x) => x.k === 'm' && rated(x) && hasG(x, G.family), 24) });
            add({ t: 'Romance', L: pick((x) => rated(x) && hasG(x, G.romance), 24) });
            add({ t: 'Timeless classics', L: pick((x) => x.c === 'classics' && rated(x), 24) });
            add({ t: 'Horror nights', L: pick((x) => rated(x) && hasG(x, G.horror), 24) });
            add({ t: 'Science fiction', L: pick((x) => rated(x) && hasG(x, G.scifi), 24) });
            add({ t: 'New this year', L: pick((x) => x.c !== 'sport' && x.y >= new Date().getFullYear() - 1, 24, (a, b) => (b.y - a.y) || byPop(a, b)), wide: 1 });
            return { hero: heroPick((x) => x.c !== 'sport', 'home'), rows: R };
        }
        const inT = (x) => x.c === t || (t === 'movies' && x.k === 'm' && x.c === 'movies') || (t === 'series' && x.k === 's' && x.c === 'series');
        if (t === 'series') {
            add({ t: 'Popular series', L: pick((x) => x.k === 's' && x.c === 'series' && rated(x), 30) });
            add({ t: 'Cartoon series', L: pick((x) => x.k === 's' && x.c === 'kids', 30) });
            add({ t: 'Anime series', L: pick((x) => x.k === 's' && x.c === 'anime', 30) });
            add({ t: 'Documentary series', L: pick((x) => x.k === 's' && x.c === 'docs', 20), min: 3 });
            add({ t: 'Romance series', L: pick((x) => x.k === 's' && hasG(x, G.drama) && x.c === 'series', 30) });
            return { hero: heroPick((x) => x.k === 's', 'series'), rows: R, grid: (x) => x.k === 's' };
        }
        if (t === 'kids') {
            add({ t: 'Cartoon series', L: pick((x) => x.c === 'kids' && x.k === 's', 40) });
            add({ t: 'Animated films', L: pick((x) => x.k === 'm' && hasG(x, G.animation) && x.c !== 'anime', 30) });
            add({ t: 'Family films', L: pick((x) => x.k === 'm' && hasG(x, G.family), 30) });
        } else if (t === 'movies') {
            add({ t: 'Popular films', L: pick((x) => inT(x) && rated(x), 24) });
            [['Action', G.action], ['Comedy', G.comedy], ['Thriller', G.thriller], ['Drama', G.drama], ['Crime', G.crime], ['Horror', G.horror], ['Romance', G.romance], ['Science fiction', G.scifi], ['Family', G.family], ['War', G.war], ['Western', G.western], ['Mystery', G.mystery]].forEach(([n, g]) => add({ t: n, L: pick((x) => inT(x) && hasG(x, g), 24) }));
        } else if (t === 'anime') {
            add({ t: 'Anime series', L: pick((x) => x.c === 'anime' && x.k === 's', 40) });
            add({ t: 'Anime films', L: pick((x) => x.c === 'anime' && x.k === 'm', 30) });
        } else if (t === 'docs') {
            add({ t: 'Most watched', L: pick((x) => x.c === 'docs' && rated(x), 24) });
            add({ t: 'Documentary series', L: pick((x) => x.c === 'docs' && x.k === 's', 20), min: 3 });
            add({ t: 'History', L: pick((x) => x.c === 'docs' && hasG(x, G.history), 24) });
            add({ t: 'Our world', L: shuffleDay(pick((x) => x.c === 'docs' && !rated(x)), 'docs').slice(0, 24), wide: 1 });
        } else if (t === 'classics') {
            add({ t: 'Best rated', L: pick((x) => x.c === 'classics' && rated(x), 24, (a, b) => b.r - a.r || byPop(a, b)) });
            [['Comedy', G.comedy], ['Crime and mystery', G.crime], ['Horror', G.horror], ['Western', G.western], ['Romance', G.romance], ['Science fiction', G.scifi]].forEach(([n, g]) => add({ t: n, L: pick((x) => x.c === 'classics' && hasG(x, g), 24) }));
        } else if (t === 'sport') {
            add({ t: 'Latest', L: pick((x) => x.c === 'sport', 30, (a, b) => b.y - a.y), wide: 1 });
        }
        return { hero: heroPick(inT, t), rows: R, grid: inT };
    }

    /* ---------- hero ---------- */
    function heroHtml(L) {
        if (!L || !L.length) return '';
        return `<div class="mo-hero" id="mo-hero" aria-roledescription="carousel">${L.map((x, k) => `<div class="mo-hs${k === S.hero % L.length ? ' on' : ''}" data-k="${k}"><img src="${E(pic(x.b, 'w1280'))}" alt="" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" onerror="__moImg(this)"></div>`).join('')}
            <div class="mo-hc" id="mo-hc">${heroInfo(L[S.hero % L.length])}</div>
            <div class="mo-dots">${L.map((x, k) => `<button type="button" data-a="hero" data-k="${k}" class="${k === S.hero % L.length ? 'on' : ''}" aria-label="Show ${E(x.n)}"></button>`).join('')}</div></div>`;
    }
    function heroInfo(x) {
        const d = DET[x.i];
        if (!d) det(x.i).then(() => { const h = $('#mo-hc', EL); if (h && h.dataset.i === x.i) h.innerHTML = heroInner(x); }).catch(() => { });
        return heroInner(x);
    }
    function heroInner(x) {
        const d = DET[x.i] || {};
        const gp = x.g.slice(0, 3).map((k) => GN[k]).filter(Boolean);
        return `<div data-i="${E(x.i)}"><span class="mo-eb"><i></i>${x.k === 's' ? 'Series' : x.c === 'docs' ? 'Documentary' : 'Film'}</span><h2 class="mo-ht">${E(x.n)}</h2><div class="mo-meta">${metaHtml(x, 0, 1)}</div>${gp.length ? `<div class="mo-gp">${gp.map((g) => `<span>${E(g)}</span>`).join('')}</div>` : ''}${d.ov ? `<p class="mo-hov">${E(d.ov)}</p>` : '<p class="mo-hov sk"></p>'}
            <div class="mo-acts"><button type="button" class="mo-btn pri" data-a="play" data-i="${E(x.i)}"><i class="fa-solid fa-play"></i>Play</button>${d.tr ? `<button type="button" class="mo-btn" data-a="trailer" data-i="${E(x.i)}"><i class="fa-solid fa-clapperboard"></i>Trailer</button>` : ''}<button type="button" class="mo-btn ic" data-a="info" data-i="${E(x.i)}" aria-label="More about ${E(x.n)}"><i class="fa-solid fa-circle-info"></i></button></div></div>`;
    }
    function heroStart(L) {
        clearInterval(heroT);
        const hc = $('#mo-hc', EL); if (hc) hc.dataset.i = L && L.length ? L[S.hero % L.length].i : '';
        if (!L || L.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        heroT = setInterval(() => { if (!OPEN || D.hidden || $('#mo-d', EL) || $('#mv-play') || MAIN.scrollTop > 300) return; heroGo(S.hero + 1); }, 8000);
    }
    function heroGo(k) {
        const L = S.page && S.page.hero; if (!L || !L.length) return;
        S.hero = (k + L.length) % L.length;
        $$('#mo-hero .mo-hs', EL).forEach((s, j) => s.classList.toggle('on', j === S.hero));
        $$('#mo-hero .mo-dots button', EL).forEach((s, j) => { s.classList.remove('on'); if (j === S.hero) { void s.offsetWidth; s.classList.add('on'); } });
        const hc = $('#mo-hc', EL); if (hc) { hc.dataset.i = L[S.hero].i; hc.classList.remove('in'); void hc.offsetWidth; hc.innerHTML = heroInfo(L[S.hero]); hc.classList.add('in'); }
    }
    function metaHtml(x, long, noG) {
        const o = [];
        if (x.r) o.push(`<span class="mo-star"><i class="fa-solid fa-star"></i>${(x.r / 10).toFixed(1)}</span>`);
        if (x.y) o.push(`<span>${x.y}</span>`);
        if (x.k === 's') o.push(`<span>${x.d} episode${x.d === 1 ? '' : 's'}</span>`); else if (x.d) o.push(`<span>${hm(x.d)}</span>`);
        const g = x.g.slice(0, long ? 3 : 2).map((k) => GN[k]).filter(Boolean);
        if (g.length && !noG) o.push(`<span>${E(g.join(' · '))}</span>`);
        o.push('<span class="mo-hd">HD</span>');
        return o.join('<i class="mo-sep"></i>');
    }

    /* ---------- rows and cards ---------- */
    function card(x, o) {
        o = o || {};
        const wide = o.wide || (!isT(x.p) && !o.grid);
        if (!wide && !isT(x.p)) { const u = E(pic(x.p, 'mid')); return `<button type="button" class="mo-c${x.k === 's' ? ' stk' : ''}" data-a="info" data-i="${E(x.i)}" aria-label="${E(x.n)}"><span class="mo-ph gen"><img class="bg" src="${u}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><img class="fg" src="${u}" alt="" loading="lazy" decoding="async"><b class="mo-gt">${E(x.n)}</b><small class="mo-gs">${x.y || ''}${x.k === 's' ? ' · ' + x.d + ' episodes' : x.d ? ' · ' + hm(x.d) : ''}</small>${x.k === 's' ? `<em class="mo-tag">${x.d} ep</em>` : ''}</span></button>`; }
        const h = o.cont ? hist()[x.i] : null;
        let sub = '';
        let bar = '';
        if (h) { const k = x.k === 's' ? (h.e ? pkey(h.e[0], h.e[1]) : '') : 'm', r = k && h.p && h.p[k]; if (r) bar = `<u class="mo-cb"><s style="width:${pct(r, x.k === 's' ? 0 : x.d)}%"></s></u>`; if (x.k === 's' && h.e) sub = `<small class="mo-cs">S${h.e[0] + 1}:E${h.e[1] + 1}${r && leftMin(r) ? ' · ' + leftMin(r) + 'm left' : ''}</small>`; else if (r) sub = `<small class="mo-cs">${leftMin(r, x.d)}m left</small>`; }
        const rt = !wide && x.r >= 10 && x.v >= 20 ? `<span class="mo-rt"><i class="fa-solid fa-star"></i>${(x.r / 10).toFixed(1)}</span>` : '';
        return `<button type="button" class="mo-c${wide ? ' w' : ''}${x.k === 's' && !wide ? ' stk' : ''}" data-a="info" data-i="${E(x.i)}" aria-label="${E(x.n)}">${o.rank ? `<span class="mo-rk" aria-hidden="true">${o.rank}</span>` : ''}<span class="mo-ph"><img src="${E(wide ? pic(isT(x.b) ? x.b : x.p, isT(x.b) ? 'w500' : 'm') : pic(x.p, 'w342'))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><b class="mo-pn">${E(x.n)}</b>${x.k === 's' ? `<em class="mo-tag">${x.d} ep</em>` : ''}${rt}${bar}</span>${wide || o.cont ? `<span class="mo-cx"><b>${E(x.n)}</b>${sub || `<small>${x.y || ''}${x.k === 's' ? ' · ' + x.d + ' ep' : x.d ? ' · ' + hm(x.d) : ''}</small>`}</span>` : ''}</button>`;
    }
    function rowHtml(R) {
        const cards = R.top ? R.L.map((x, k) => card(x, { rank: k + 1 })).join('') : R.L.map((x) => card(x, { wide: R.wide, cont: R.cont })).join('');
        return `<div class="mo-row${R.top ? ' top' : ''}"><div class="mo-rh"><h3>${R.ic ? `<i class="fa-solid ${R.ic}"></i>` : ''}${E(R.t)}</h3></div><div class="mo-sc">${cards}</div></div>`;
    }
    /* the whole section, sortable, filled as you scroll */
    let GL = null;
    function gridList() {
        if (GL) return GL;
        const f = S.page && S.page.gridF; if (!f) return [];
        let L = ALL.filter(f); if (S.grid.g) L = L.filter((x) => hasG(x, S.grid.g));
        const s = S.grid.sort;
        GL = L; L.sort(s === 'new' ? (a, b) => (b.y - a.y) || byPop(a, b) : s === 'az' ? (a, b) => a.s.localeCompare(b.s) : s === 'rate' ? (a, b) => (b.r - a.r) || byPop(a, b) : (a, b) => (rated(b) - rated(a)) || byPop(a, b));
        return L;
    }
    function gridHtml(f) {
        S.grid.n = 48;
        const gs = {}; ALL.filter(f).forEach((x) => x.g.forEach((g) => { gs[g] = (gs[g] || 0) + 1; }));
        const gl = Object.keys(gs).filter((g) => gs[g] >= 6 && GN[g]).sort((a, b) => gs[b] - gs[a]).slice(0, 14);
        return `<div class="mo-all" id="mo-all"><div class="mo-rh"><h3>Everything in ${E((TABS.find((t) => t[0] === S.tab) || [, ''])[1])}</h3><small id="mo-cnt"></small></div>
            <div class="mo-fil"><div class="mo-seg" role="group" aria-label="Sort">${[['pop', 'Popular'], ['new', 'Newest'], ['rate', 'Top rated'], ['az', 'A–Z']].map(([k, n]) => `<button type="button" data-a="sort" data-s="${k}" class="${S.grid.sort === k ? 'on' : ''}">${n}</button>`).join('')}</div>
            <div class="mo-chips"><button type="button" data-a="gen" data-g="0" class="${!S.grid.g ? 'on' : ''}">All</button>${gl.map((g) => `<button type="button" data-a="gen" data-g="${g}" class="${+S.grid.g === +g ? 'on' : ''}">${E(GN[g])}</button>`).join('')}</div></div>
            <div class="mo-grid" id="mo-grid"></div></div>`;
    }
    function fillGrid(reset) {
        const g = $('#mo-grid', EL); if (!g) return;
        if (reset) { GL = null; g.innerHTML = ''; S.grid.n = 48; }
        const L = gridList();
        const have = g.children.length, to = Math.min(L.length, S.grid.n);
        if (to > have) g.insertAdjacentHTML('beforeend', L.slice(have, to).map((x) => card(x, { grid: 1 })).join(''));
        const c = $('#mo-cnt', EL); if (c) c.textContent = L.length + ' titles';
    }
    function moreGrid() { const g = $('#mo-grid', EL); if (!g) return; if (MAIN.scrollTop + MAIN.clientHeight > MAIN.scrollHeight - 900) { if (g.children.length >= gridList().length) return; S.grid.n = g.children.length + 48; fillGrid(); } }

    /* ---------- search ---------- */
    function searchOn() { EL.classList.add('srch'); push('s'); const i = $('#mo-q', EL); i.value = S.q; setTimeout(() => i.focus(), 60); paintSearch(); }
    function searchOff(fromPop) { if (!EL.classList.contains('srch')) return; EL.classList.remove('srch'); S.q = ''; if (!fromPop) { depth = Math.max(0, depth - 1); history.back(); } paint(); }
    function paintSearch() {
        if (!EL.classList.contains('srch')) return;
        if (!ALL) { load().then(paintSearch).catch(() => { }); return; }
        const q = nm(S.q); clearInterval(heroT);
        if (!q) {
            const L = pick((x) => rated(x) && x.c !== 'sport', 60); const sh = shuffleDay(L, 'srch').slice(0, 18);
            MAIN.innerHTML = `<div class="mo-sres"><div class="mo-rh"><h3>Popular right now</h3></div><div class="mo-grid">${sh.map((x) => card(x, { grid: 1 })).join('')}</div></div>`;
            return;
        }
        const ws = q.split(' ');
        const L = ALL.filter((x) => ws.every((w) => x.s.indexOf(w) >= 0) || nm(x.ch).indexOf(q) === 0);
        L.sort((a, b) => ((b.s.indexOf(q) === 0) - (a.s.indexOf(q) === 0)) || (rated(b) - rated(a)) || byPop(a, b));
        MAIN.innerHTML = L.length ? `<div class="mo-sres"><div class="mo-rh"><h3>Results for “${E(S.q)}”</h3><small>${L.length}</small></div><div class="mo-grid">${L.slice(0, 120).map((x) => card(x, { grid: 1 })).join('')}</div></div>`
            : `<div class="mo-empty"><i class="fa-solid fa-film"></i><b>Nothing found for “${E(S.q)}”</b><span>Try another word, or the English title.</span></div>`;
        MAIN.scrollTop = 0;
    }

    /* ---------- the title page ---------- */
    let CUR = null, TOK = 0;
    function showDetail(id) {
        const x = BY[id]; if (!x) return;
        CUR = { x, si: 0, tab: x.k === 's' ? 'eps' : 'cast', rev: 0 };
        let p = $('#mo-d', EL);
        if (!p) { p = D.createElement('div'); p.id = 'mo-d'; p.className = 'mo-d'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); EL.appendChild(p); push('d'); requestAnimationFrame(() => p.classList.add('open')); }
        const h = hist()[id]; if (h && h.e) CUR.si = h.e[0];
        p.innerHTML = detailHtml(x, DET[id]); p.scrollTop = 0;
        p.setAttribute('aria-label', x.n);
        if (!DET[id]) det(id).then(() => { if (CUR && CUR.x === x) { const y = p.scrollTop; p.innerHTML = detailHtml(x, DET[id]); p.scrollTop = y; } }).catch(() => { if (CUR && CUR.x === x) { const b = $('.mo-dbody', p); if (b) b.insertAdjacentHTML('afterbegin', '<p class="mo-err"><i class="fa-solid fa-wifi"></i> Could not load the details. Check your internet connection.</p>'); } });
        setTimeout(() => { const b = $('.mo-dx', p); if (b) b.focus({ preventScroll: true }); }, 30);
    }
    function closeDetail(fromPop) { TOK++; const p = $('#mo-d', EL); if (!p) return; p.id = ''; p.classList.remove('open'); setTimeout(() => p.remove(), 260); CUR = null; if (!fromPop) { depth = Math.max(0, depth - 1); history.back(); } }
    function epsHere(d) { return (d.s || []).map(([lab, L]) => [lab, L.filter((e) => okHere(e[3], e[4]))]).filter((s) => s[1].length); }
    function seasonName(lab, k, all) { return /^Season/.test(lab) ? lab : /^\d{4}$/.test(lab) ? 'Season ' + (k + 1) : lab; }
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
        let playLbl = 'Play', nx = null;
        let mprog = '';
        if (x.k === 's' && ready) { nx = nextEp(x, d); const h = hist()[x.i]; if (h && h.e && nx) playLbl = `${posOf(x.i, pkey(nx[0], nx[1])) ? 'Resume' : 'Play'} S${nx[0] + 1}:E${nx[1] + 1}`; else if (nx) playLbl = 'Play S1:E1'; }
        if (x.k !== 's') { const r = posOf(x.i, 'm'); if (r) { playLbl = 'Resume'; mprog = `<div class="mo-prog"><u><s style="width:${pct(r, x.d)}%"></s></u><span>${leftMin(r, x.d)}m left</span></div>`; } }
        const cast = (d.ca || []).filter((c) => c[0]);
        const sim = similar(x);
        let h = `<div class="mo-dhero"><img src="${E(pic(isT(x.b) ? x.b : x.p, isT(x.b) ? 'w1280' : 'big'))}" alt="" decoding="async" onerror="__moImg(this)"><button type="button" class="mo-ib mo-dx" data-a="dclose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
            <div class="mo-dbody"><div class="mo-dtop">${isT(x.p) ? `<img class="mo-dpost" src="${E(pic(x.p, 'w342'))}" alt="" decoding="async">` : ''}<div class="mo-dti"><h2>${E(x.n)}</h2>${d.tg ? `<p class="mo-tg">${E(d.tg)}</p>` : ''}<div class="mo-meta">${metaHtml(x, 1)}${x.k === 's' && SS.length ? `<i class="mo-sep"></i><span>${SS.length} season${SS.length === 1 ? '' : 's'}</span>` : ''}</div></div></div>
            <div class="mo-acts"><button type="button" class="mo-btn pri big" data-a="play" data-i="${E(x.i)}" ${ready ? '' : 'disabled'}><i class="fa-solid fa-play"></i>${playLbl}</button>${d.tr ? `<button type="button" class="mo-btn" data-a="trailer" data-i="${E(x.i)}"><i class="fa-solid fa-clapperboard"></i>Trailer</button>` : ''}<button type="button" class="mo-btn ic${inList(x.i) ? ' on' : ''}" data-a="list" data-i="${E(x.i)}" aria-pressed="${inList(x.i)}" aria-label="${inList(x.i) ? 'Remove from' : 'Add to'} My List"><i class="fa-solid ${inList(x.i) ? 'fa-check' : 'fa-plus'}"></i></button><button type="button" class="mo-btn ic" data-a="share" data-i="${E(x.i)}" aria-label="Share"><i class="fa-solid fa-share-nodes"></i></button></div>${mprog}`;
        if (!ready) h += '<p class="mo-ov sk"></p><p class="mo-ov sk s"></p>';
        else if (d.ov) h += `<div class="mo-ovw${d.ov.length > 240 ? ' clamp' : ''}"><p class="mo-ov">${E(d.ov)}</p>${d.ov.length > 240 ? '<button type="button" class="mo-more" data-a="more">More</button>' : ''}</div>`;
        const facts = [];
        if (cast.length) facts.push(['Starring', cast.slice(0, 3).map((c) => c[0]).join(', ')]);
        if (d.di) facts.push([x.k === 's' ? 'Created by' : 'Director', d.di]);
        if (d.co) facts.push(['Country', d.co]);
        if (d.la) facts.push(['Language', String(d.la).toUpperCase()]);
        if (facts.length) h += `<dl class="mo-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>`;
        const tabs = [];
        if (x.k === 's' && ready && SS.length) tabs.push(['eps', 'Episodes']);
        if (cast.length) tabs.push(['cast', 'Cast']);
        if (sim.length) tabs.push(['sim', 'More like this']);
        if (tabs.length) {
            let on = CUR ? CUR.tab : tabs[0][0];
            if (!tabs.some((t) => t[0] === on)) { on = tabs[0][0]; if (CUR && ready) CUR.tab = on; }
            h += `<div class="mo-dtabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" data-a="dtab" data-t="${k}" aria-selected="${k === on}" class="${k === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
            if (x.k === 's' && ready && SS.length) h += `<div class="mo-pane" data-p="eps"${on === 'eps' ? '' : ' hidden'}>${upNextHtml(x, SS, nx)}${episodesHtml(x, SS)}</div>`;
            if (cast.length) h += `<div class="mo-pane" data-p="cast"${on === 'cast' ? '' : ' hidden'}><div class="mo-cast">${cast.map((c) => `<div class="mo-pp"><span class="mo-pf">${c[2] ? `<img src="${IMG}w185${E(c[2])}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<i class="fa-solid fa-user"></i></span><b>${E(c[0])}</b>${c[1] ? `<small>${E(c[1])}</small>` : ''}</div>`).join('')}</div>${d.di ? `<p class="mo-crew"><span>${x.k === 's' ? 'Created by' : 'Directed by'}</span> ${E(d.di)}</p>` : ''}</div>`;
            if (sim.length) h += `<div class="mo-pane" data-p="sim"${on === 'sim' ? '' : ' hidden'}><div class="mo-grid sm">${sim.map((y) => card(y, { grid: 1 })).join('')}</div></div>`;
        }
        if (d.tm) h += `<p class="mo-src">Story and cast: TMDB</p>`;
        return h + '</div>';
    }
    function upNextHtml(x, SS, nx) {
        if (!nx || !SS[nx[0]] || !SS[nx[0]][1][nx[1]]) return '';
        const e = SS[nx[0]][1][nx[1]], h = hist()[x.i], resume = !!(h && h.e), r = posOf(x.i, pkey(nx[0], nx[1]));
        return `<button type="button" class="mo-up" data-a="ep" data-s="${nx[0]}" data-e="${nx[1]}"><span class="mo-upt"><img src="${E(vThumb(e[0]).replace('mqdefault', 'hqdefault'))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><i class="fa-solid fa-play"></i>${r ? `<u><s style="width:${pct(r, e[2])}%"></s></u>` : ''}</span><span class="mo-upx"><small>${r ? 'Continue watching' : resume ? 'Up next' : 'Start watching'}</small><b>S${nx[0] + 1}:E${nx[1] + 1} · ${E(e[1] || 'Episode ' + (nx[1] + 1))}</b><em>${r ? `Stopped at ${clock(r[0])} · ${leftMin(r, e[2])}m left` : e[2] ? hm(e[2]) : ''}</em></span></button>`;
    }
    function episodesHtml(x, SS) {
        if (!SS.length) return '';
        const si = Math.min(CUR ? CUR.si : 0, SS.length - 1); if (CUR) CUR.si = si;
        const H = hist()[x.i] || {}, w = H.w || {}, cur = H.e && H.e[0] === si ? H.e[1] : -1;
        const tabs = SS.length > 1 ? `<div class="mo-seas" role="tablist" aria-label="Seasons">${SS.map(([lab, L], k) => `<button type="button" role="tab" data-a="season" data-k="${k}" aria-selected="${k === si}" class="${k === si ? 'on' : ''}"><b>${E(seasonName(lab, k))}</b><small>${/^\d{4}$/.test(lab) ? lab + ' · ' : ''}${L.length} ep</small></button>`).join('')}</div>` : '';
        const L = SS[si][1];
        const idx = L.map((e, k) => k); if (CUR && CUR.rev) idx.reverse();
        return `<div class="mo-eps"><div class="mo-eh"><h3>${SS.length > 1 ? L.length + ' episodes' : E(seasonName(SS[si][0], si))}</h3><button type="button" class="mo-sort" data-a="rev" aria-label="Change episode order"><i class="fa-solid fa-arrow-down-wide-short"></i>${CUR && CUR.rev ? 'Newest first' : 'Oldest first'}</button></div>${tabs}<ol class="mo-el">${idx.map((k) => { const e = L[k], seen = w[si + ':' + k]; const ky = si + ':' + k, r = H.p && H.p[ky], fin = done(H, ky) || (seen && !r && k !== cur && !H.f);
            return `<li><button type="button" class="mo-ep${fin ? ' seen' : ''}${k === cur ? ' cur' : ''}" data-a="ep" data-s="${si}" data-e="${k}"><span class="mo-enum">${k + 1}</span><span class="mo-et"><img src="${E(vThumb(e[0]))}" alt="" loading="lazy" decoding="async" onerror="__moImg(this)"><i class="fa-solid fa-play"></i>${e[2] ? `<em>${hm(e[2])}</em>` : ''}${r ? `<u><s style="width:${pct(r, e[2])}%"></s></u>` : fin ? '<u><s style="width:100%"></s></u>' : ''}</span><span class="mo-ex"><b>${E(e[1] || 'Episode ' + (k + 1))}</b><small>${k === cur && !fin ? '<span class="mo-now">Watching</span>' : ''}${r ? `<span class="mo-left">${leftMin(r, e[2])}m left</span>` : fin ? '<span class="mo-done"><i class="fa-solid fa-check"></i>Watched</span>' : ''}${e[5] ? new Date(e[5]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</small></span></button></li>`; }).join('')}</ol></div>`;
    }
    function similar(x) {
        if (!rated(x) && x.k === 'm') return ALL.filter((y) => y !== x && y.c === x.c && y.ch === x.ch).slice(0, 9);
        const sc = (y) => y.g.filter((g) => x.g.indexOf(g) >= 0).length * 10 + (y.c === x.c ? 6 : 0) + (y.k === x.k ? 3 : 0) + Math.min(5, Math.log10(1 + y.v));
        return ALL.filter((y) => y !== x && rated(y) && y.c !== 'sport').map((y) => [sc(y), y]).filter((p) => p[0] >= 12).sort((a, b) => b[0] - a[0]).slice(0, 9).map((p) => p[1]);
    }

    /* ---------- the player (shared cinema player: smart subtitles, word cards) ---------- */
    let KEEP = false, NEXT = null, nextT = 0;
    function player(html) {
        let p = $('#mv-play');
        if (!p) {
            p = D.createElement('div'); p.id = 'mv-play'; p.className = 'mv-play'; D.body.appendChild(p); if (!KEEP) push('p');
            p.addEventListener('click', (e) => { if (!p.id) return; const b = e.target.closest('[data-a="pstop"]'); if (b) { e.preventDefault(); history.back(); return; } if (e.target.closest('.mo-next')) { e.preventDefault(); goNext(); } });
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
        if (CUR && $('#mo-d', EL)) setTimeout(() => { if (CUR) { const hh = hist()[CUR.x.i]; if (hh && hh.e) CUR.si = hh.e[0]; const d = $('#mo-d', EL), y = d.scrollTop; d.innerHTML = detailHtml(CUR.x, DET[CUR.x.i]); d.scrollTop = y; } }, 60);
    }
    const ytSrc = (id) => (W.CN2 && CN2.ytSrc) ? CN2.ytSrc(id) : 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&cc_lang_pref=en&hl=en';
    function playYT(id, title) {
        const st = RES > 0 ? '&start=' + Math.floor(RES) : ''; RES = 0;
        const p = player(`<div class="mv-frame"><iframe src="${ytSrc(id)}${st}" title="${E(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`);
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
            mark(id, si, ei);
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
    /* the next episode starts by itself when one ends (YouTube tells the page through postMessage; files fire 'ended') */
    function goNext() {
        const now = Date.now(); if (!NEXT || now - nextT < 3000) return; nextT = now;
        const old = $('#mv-play'); if (!old) return;
        const n = NEXT; NEXT = null;
        { const H = hist(), h = H[n[0]]; if (h && h.e) { const k = h.e[0] + ':' + h.e[1]; h.f = h.f || {}; h.f[k] = 1; if (h.p) delete h.p[k]; LSs(KH, H); } POS = null; }
        old.id = ''; old.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { } }); old.remove();
        KEEP = true; play(n[0], n[1], n[2]);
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
    D.addEventListener('ended', (e) => { if (e.target && e.target.closest && e.target.closest('#mv-play') && !NEXT && POS && POS.d) { POS.t = POS.d; savePos(true); } }, true);
    D.addEventListener('ended', (e) => { if (NEXT && e.target && e.target.closest && e.target.closest('#mv-play')) goNext(); }, true);
    async function trailer(id) { NEXT = null; POS = null; RES = 0; const x = BY[id]; const tk = ++TOK; let d; try { d = await det(id); } catch (e) { return; } if (tk !== TOK || !OPEN) return; if (d.tr) playYT(d.tr, x.n + ' · Trailer'); else toast('No trailer for this title'); }

    /* ---------- taps ---------- */
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL.contains(b)) return;
        const a = b.dataset.a, id = b.dataset.i;
        switch (a) {
            case 'close': history.back(); break;
            case 'retry': paint(); break;
            case 'tab': S.mylist = 0; if (EL.classList.contains('srch')) searchOff(true); S.tab = b.dataset.t; S.hero = 0; S.grid = { sort: 'pop', n: 48, g: 0 }; paint(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); break;
            case 'search': if (EL.classList.contains('srch')) $('#mo-q', EL).focus(); else searchOn(); break;
            case 'sclose': history.back(); break;
            case 'mylist': S.mylist = 1; paintList(); break;
            case 'hero': heroGo(+b.dataset.k); heroStart(S.page && S.page.hero); break;
            case 'info': showDetail(id); break;
            case 'dclose': history.back(); break;
            case 'play': play(id); break;
            case 'trailer': trailer(id); break;
            case 'ep': if (CUR) play(CUR.x.i, +b.dataset.s, +b.dataset.e); break;
            case 'season': if (CUR) { CUR.si = +b.dataset.k; const sec = $('.mo-eps', EL); if (sec) sec.outerHTML = episodesHtml(CUR.x, epsHere(DET[CUR.x.i] || {})); const t = $('.mo-seas .on', EL); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest' }); } break;
            case 'dtab': if (CUR) { CUR.tab = b.dataset.t; $$('.mo-dtabs button', EL).forEach((z) => { const on = z === b; z.classList.toggle('on', on); z.setAttribute('aria-selected', on); }); $$('.mo-pane', EL).forEach((z) => { z.hidden = z.dataset.p !== CUR.tab; }); } break;
            case 'rev': if (CUR) { CUR.rev = !CUR.rev; const sec = $('.mo-eps', EL); if (sec) sec.outerHTML = episodesHtml(CUR.x, epsHere(DET[CUR.x.i] || {})); } break;
            case 'more': { const w = b.closest('.mo-ovw'); if (w) { w.classList.remove('clamp'); b.remove(); } break; }
            case 'list': toggleList(id); { const on = inList(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' My List'); b.innerHTML = `<i class="fa-solid ${on ? 'fa-check' : 'fa-plus'}"></i>`; } break;
            case 'share': { const x = BY[id]; const t = x.n + (x.y ? ' (' + x.y + ')' : '') + ' on LunaRise Movies'; const u = location.origin + location.pathname.replace(/r\/\d+\/app\.html$/, 'app.html') + '#movies'; if (navigator.share) navigator.share({ title: x.n, text: t, url: u }).catch(() => { }); else { try { navigator.clipboard.writeText(t + ' ' + u); toast('Link copied'); } catch (er) { } } break; }
            case 'sort': S.grid.sort = b.dataset.s; $$('.mo-seg button', EL).forEach((z) => z.classList.toggle('on', z === b)); fillGrid(true); break;
            case 'gen': S.grid.g = +b.dataset.g; $$('.mo-chips button', EL).forEach((z) => z.classList.toggle('on', z === b)); fillGrid(true); break;
        }
    }

    /* ---------- open from the rest of LunaRise ---------- */
    function hook() {
        const nv = W.navigateTo;
        if (typeof nv === 'function' && !nv.__mo) { const w = function (v) { if (v === 'movies') { open(); return; } if (OPEN) { TOK++; closeDetail(true); stopPlayer(true); OPEN = false; depth = 0; EL.classList.remove('on'); D.documentElement.classList.remove('mo-lock'); clearInterval(heroT); try { if (GLH) { GLH = false; W.LRGL && LRGL.hold(false); } } catch (e) { } } return nv.apply(this, arguments); }; w.__mo = 1; W.navigateTo = w; }
    }
    hook();
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook); else setTimeout(hook, 0);
    addEventListener('load', () => setTimeout(hook, 50));

    /* Luna (the voice helper) asks for a film by name */
    async function playByName(q) {
        open(); await load(); const n = nm(q); if (!n) return false;
        const L = ALL.filter((x) => x.s === n).concat(ALL.filter((x) => x.s.indexOf(n) === 0), ALL.filter((x) => n.split(' ').every((w) => x.s.indexOf(w) >= 0)));
        const x = L.sort((a, b) => (a.s === n ? -1 : 0) - (b.s === n ? -1 : 0) || byPop(a, b))[0];
        if (!x) return false;
        showDetail(x.i); await det(x.i).catch(() => { }); play(x.i); return true;
    }
    W.MO = { open, close, play: (id, si, ei) => { open(); return play(id, si, ei); }, info: (id) => { open(); showDetail(id); }, playByName, _load: load };

    /* ---------- styles ---------- */
    function css() {
        if ($('#lrmo-css')) return;
        const s = D.createElement('style'); s.id = 'lrmo-css';
        s.textContent = `
html.mo-lock,html.mo-lock body{overflow:hidden!important}
#mo{position:fixed;inset:0;z-index:3000;display:none;background:#0a0a0d;color:#f5f5f7;font:15px/1.4 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;--mo-a:#fbbf24;--mo-pad:clamp(14px,4vw,48px);--mo-card:clamp(108px,28vw,176px)}
#mo.on{display:block;animation:moIn .28s cubic-bezier(.2,.8,.2,1)}
@keyframes moIn{from{opacity:0;transform:scale(1.015)}to{opacity:1;transform:none}}
#mo button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#mo :focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:8px}
#mo img{display:block}
.mo-main{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;padding-bottom:calc(32px + env(safe-area-inset-bottom))}
.mo-main::-webkit-scrollbar{display:none}
.mo-main:focus{outline:none}
.mo-top{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) var(--mo-pad) 8px;background:linear-gradient(#0a0a0dcc,#0a0a0d00);transition:background-color .25s,box-shadow .25s}
#mo.solid .mo-top{background:#0a0a0df0;box-shadow:0 1px 0 #ffffff12;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mo-ib{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:16px;color:#fff!important;transition:background-color .15s,transform .15s}
.mo-ib:active{transform:scale(.92)}
.mo-back{background:#ffffff14!important}
.mo-back i{margin-left:-2px}
.mo-tabs{flex:1;min-width:0;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent);padding-right:24px}
.mo-tabs::-webkit-scrollbar{display:none}
.mo-tabs button{flex:none;height:32px;padding:0 13px;border-radius:999px;font-size:14px;font-weight:600;color:#ffffffb8!important;white-space:nowrap;transition:background-color .2s,color .2s}
.mo-tabs button.on{background:#fff!important;color:#0a0a0d!important}
.mo-tr{display:flex;gap:2px}
.mo-sbar{display:none;flex:1;align-items:center;gap:8px;height:40px;padding:0 4px 0 14px;border-radius:999px;background:#ffffff1a}
.mo-sbar>i{opacity:.6;font-size:14px}
.mo-sbar input{flex:1;min-width:0;height:100%;background:none!important;border:0!important;outline:none;color:#fff!important;font:inherit;font-size:16px;box-shadow:none!important;padding:0!important}
#mo.srch .mo-tabs,#mo.srch .mo-tr{display:none}
#mo.srch .mo-sbar{display:flex}
#mo.srch .mo-top{background:#0a0a0df0}
#mo.srch .mo-main{padding-top:calc(64px + env(safe-area-inset-top))}
/* hero */
.mo-hero{position:relative;height:min(78vh,700px);min-height:420px;overflow:hidden;background:#111}
.mo-hero.sk{background:linear-gradient(110deg,#141418 30%,#1d1d22 50%,#141418 70%) 0 0/200% 100%;animation:moSk 1.4s linear infinite}
.mo-hs{position:absolute;inset:0;opacity:0;transition:opacity .9s ease}
.mo-hs.on{opacity:1}
.mo-hs img{width:100%;height:100%;object-fit:cover;object-position:center 22%;transform:scale(1.04);transition:transform 9s ease-out}
.mo-hs.on img{transform:scale(1)}
.mo-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0a0a0d 0%,#0a0a0dd9 22%,#0a0a0d33 55%,#0a0a0d66 100%),linear-gradient(90deg,#0a0a0dcc 0%,#0a0a0d00 60%);pointer-events:none}
.mo-hc{position:absolute;z-index:2;left:var(--mo-pad);right:var(--mo-pad);bottom:44px;max-width:620px}
.mo-hc.in>div{animation:moUp .45s cubic-bezier(.2,.8,.2,1)}
@keyframes moUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.mo-ht{margin:0 0 8px;font-size:clamp(30px,6.2vw,56px);line-height:1.02;font-weight:800;letter-spacing:-.02em;text-wrap:balance;text-shadow:0 2px 24px #0008}
.mo-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font-size:13.5px;color:#ffffffcc;font-variant-numeric:tabular-nums}
.mo-sep{width:3px;height:3px;border-radius:50%;background:#ffffff70}
.mo-star{color:#fff;font-weight:700}
.mo-star i{color:var(--mo-a);margin-right:4px;font-size:12px}
.mo-hd{font-size:10.5px;font-weight:800;letter-spacing:.04em;padding:1px 5px;border:1px solid #ffffff66;border-radius:4px}
.mo-hov{margin:10px 0 0;color:#ffffffd9;font-size:15px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}
.mo-hov.sk,.mo-ov.sk{height:3.2em;border-radius:8px;background:#ffffff12}
.mo-ov.sk.s{height:1.4em;width:60%}
.mo-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.mo-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:44px;padding:0 20px;border-radius:10px;font-weight:700!important;font-size:15.5px;background:#ffffff2b!important;color:#fff!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:transform .15s,background-color .15s,opacity .15s}
.mo-btn:active{transform:scale(.96)}
.mo-btn.pri{background:#fff!important;color:#0a0a0d!important}
.mo-btn.big{height:48px;flex:1;min-width:0;max-width:340px}
.mo-dbody .mo-acts{flex-wrap:nowrap}
.mo-dbody .mo-acts .mo-btn:not(.ic){padding:0 14px;white-space:nowrap}
.mo-btn.ic{width:44px;padding:0;border-radius:50%}
.mo-btn.ic.on{background:#ffffff40!important}
.mo-btn:disabled{opacity:.55}
.mo-dots{position:absolute;z-index:2;right:var(--mo-pad);bottom:20px;display:flex;gap:6px}
.mo-dots button{width:7px;height:7px;padding:0;border-radius:4px;background:#ffffff55!important;transition:width .3s,background-color .3s}
.mo-dots button.on{width:20px;background:#fff!important}
/* rows */
.mo-row{margin-top:22px}
.mo-hero+.mo-row{margin-top:4px}
.mo-rh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:0 var(--mo-pad);margin-bottom:10px}
.mo-rh h3{margin:0;font-size:clamp(17px,2.2vw,21px);font-weight:750;letter-spacing:-.01em;display:flex;align-items:center;gap:8px}
.mo-rh h3 i{font-size:.8em;opacity:.7}
.mo-rh small{color:#ffffff80;font-variant-numeric:tabular-nums}
.mo-sc{display:flex;gap:10px;overflow-x:auto;padding:4px var(--mo-pad) 8px;scroll-snap-type:x mandatory;scroll-padding:0 var(--mo-pad);scrollbar-width:none;overscroll-behavior-x:contain}
.mo-sc::-webkit-scrollbar{display:none}
.mo-c{flex:none;width:var(--mo-card);scroll-snap-align:start;text-align:left;position:relative;transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.mo-c:active{transform:scale(.96)}
.mo-c.w{width:calc(var(--mo-card) * 1.62)}
.mo-ph{position:relative;display:block;aspect-ratio:2/3;border-radius:10px;overflow:hidden;background:#1a1a1f;box-shadow:inset 0 0 0 1px #ffffff10}
.mo-c.w .mo-ph{aspect-ratio:16/9}
.mo-ph img{width:100%;height:100%;object-fit:cover}
.mo-pn{display:none}
.mo-ph.gen{background:#16161b}
.mo-ph.gen .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(18px) saturate(1.3) brightness(.55);transform:scale(1.3)}
.mo-ph.gen .fg{position:relative;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;margin-top:18%;box-shadow:0 8px 20px #0008}
.mo-gt{position:absolute;left:8px;right:8px;bottom:26px;font-size:13px;font-weight:750;line-height:1.2;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 1px 6px #000}
.mo-gs{position:absolute;left:8px;right:8px;bottom:9px;font-size:11px;color:#ffffffa0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mo-ph.noimg .mo-pn{display:flex;position:absolute;inset:0;align-items:center;justify-content:center;padding:10px;text-align:center;font-size:13px;font-weight:700;background:linear-gradient(160deg,#26262d,#15151a)}
.mo-tag{position:absolute;left:6px;top:6px;font-style:normal;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:2px 6px;border-radius:5px;background:#0a0a0dcc;color:#fff}
.mo-cx{display:block;padding:7px 2px 0}
.mo-cx b{display:block;font-size:13.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mo-cx small{display:block;font-size:12px;color:#ffffff80;margin-top:1px;font-variant-numeric:tabular-nums}
.mo-cs{color:var(--mo-a)!important;font-weight:700}
.mo-row.top .mo-c{width:calc(var(--mo-card) * 1.32);display:flex;align-items:flex-end}
.mo-row.top .mo-ph{width:72%;margin-left:auto}
.mo-rk{position:absolute;left:-2px;bottom:-10px;font-size:calc(var(--mo-card) * .95);line-height:1;font-weight:900;letter-spacing:-.08em;color:#0a0a0d;-webkit-text-stroke:2px #ffffffb0;z-index:0;font-family:Inter,system-ui,sans-serif}
.mo-row.top .mo-ph{z-index:1}
.mo-skt{display:block;width:160px;height:18px;border-radius:6px;background:#ffffff14}
.mo-skc{flex:none;width:var(--mo-card);aspect-ratio:2/3;border-radius:10px;background:linear-gradient(110deg,#141418 30%,#1e1e24 50%,#141418 70%) 0 0/200% 100%;animation:moSk 1.4s linear infinite}
@keyframes moSk{to{background-position:-200% 0}}
/* section grid */
.mo-all{margin-top:30px}
.mo-fil{padding:0 var(--mo-pad);display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
.mo-seg{display:inline-flex;align-self:flex-start;padding:3px;border-radius:999px;background:#ffffff12}
.mo-seg button{height:30px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:650;color:#ffffffb0!important;transition:background-color .2s,color .2s}
.mo-seg button.on{background:#ffffff26!important;color:#fff!important}
.mo-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 calc(var(--mo-pad) * -1);padding:0 var(--mo-pad)}
.mo-chips::-webkit-scrollbar{display:none}
.mo-chips button{flex:none;height:30px;padding:0 12px;border-radius:999px;font-size:13px;font-weight:600;box-shadow:inset 0 0 0 1px #ffffff2a;color:#ffffffc0!important}
.mo-chips button.on{background:#fff!important;color:#0a0a0d!important;box-shadow:none}
.mo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--mo-card),1fr));gap:14px 10px;padding:0 var(--mo-pad)}
.mo-grid .mo-c{width:auto}
.mo-grid .mo-c.w .mo-ph{aspect-ratio:2/3}
.mo-grid .mo-c.w .mo-cx{display:none}
.mo-grid.sm{--mo-card:clamp(96px,26vw,140px);padding:0}
.mo-sres{padding-top:6px}
.mo-empty{min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:40px var(--mo-pad)}
.mo-empty>i{font-size:34px;opacity:.5;margin-bottom:6px}
.mo-empty span{color:#ffffff99}
.mo-empty .mo-btn{margin-top:12px}
.mo-foot{margin:40px var(--mo-pad) 0;font-size:12px;color:#ffffff59;text-align:center}
/* title page */
.mo-d{position:absolute;inset:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;background:#0a0a0d;scrollbar-width:none;transform:translateY(24px);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .25s}
.mo-d::-webkit-scrollbar{display:none}
.mo-d.open{transform:none;opacity:1}
.mo-dhero{position:relative;height:min(56vh,520px);min-height:240px;overflow:hidden;background:#141418}
.mo-dhero img{width:100%;height:100%;object-fit:cover;object-position:center 20%}
.mo-dhero::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0a0a0d 0%,#0a0a0d00 60%),linear-gradient(180deg,#0a0a0d99 0%,#0a0a0d00 22%);pointer-events:none}
.mo-dx{position:absolute;z-index:2;right:var(--mo-pad);top:calc(10px + env(safe-area-inset-top));background:#0a0a0d99!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.mo-dbody{position:relative;z-index:1;margin-top:-90px;padding:0 var(--mo-pad) calc(40px + env(safe-area-inset-bottom));max-width:1100px}
.mo-dtop{display:flex;align-items:flex-end;gap:16px}
.mo-dpost{width:clamp(92px,18vw,150px);aspect-ratio:2/3;object-fit:cover;border-radius:10px;box-shadow:0 10px 30px #000a,inset 0 0 0 1px #ffffff14;flex:none}
.mo-dti{min-width:0}
.mo-dti h2{margin:0 0 6px;font-size:clamp(26px,5vw,44px);line-height:1.05;font-weight:800;letter-spacing:-.02em;text-wrap:balance}
.mo-tg{margin:0 0 8px;color:#ffffffa8;font-style:italic;font-size:14px}
.mo-ov{margin:16px 0 0;font-size:15.5px;line-height:1.55;color:#ffffffe0;max-width:760px;text-wrap:pretty}
.mo-err{color:#fca5a5;font-size:14px}
.mo-facts{margin:16px 0 0;display:grid;gap:6px;max-width:760px}
.mo-facts div{display:flex;gap:10px;font-size:14px}
.mo-facts dt{color:#ffffff80;min-width:84px;flex:none}
.mo-facts dd{margin:0;color:#ffffffd9}
.mo-sec{margin-top:28px}
.mo-sec h3{margin:0 0 12px;font-size:19px;font-weight:750}
.mo-cast{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;margin:0 calc(var(--mo-pad) * -1);padding:2px var(--mo-pad) 6px}
.mo-cast::-webkit-scrollbar{display:none}
.mo-pp{flex:none;width:86px;text-align:center}
.mo-pf{position:relative;display:grid;place-items:center;width:76px;height:76px;margin:0 auto 7px;border-radius:50%;overflow:hidden;background:#1e1e24;color:#ffffff40;font-size:26px}
.mo-pf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mo-pp b{display:block;font-size:12.5px;font-weight:650;line-height:1.25}
.mo-pp small{display:block;font-size:11.5px;color:#ffffff80;line-height:1.25;margin-top:2px}
.mo-eh{display:flex;align-items:baseline;justify-content:space-between}
.mo-eh small{color:#ffffff80}
.mo-seas{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 calc(var(--mo-pad) * -1) 12px;padding:0 var(--mo-pad)}
.mo-seas::-webkit-scrollbar{display:none}
.mo-seas button{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:36px;padding:4px 14px;border-radius:10px;font-size:13.5px;font-weight:650;box-shadow:inset 0 0 0 1px #ffffff2a;color:#ffffffc8!important;line-height:1.1}
.mo-seas button small{font-size:10.5px;font-weight:600;opacity:.65;margin-top:2px}
.mo-seas button.on{background:#fff!important;color:#0a0a0d!important;box-shadow:none}
.mo-el{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.mo-ep{width:100%;display:flex;gap:12px;align-items:center;text-align:left;padding:8px;margin:0 -8px;border-radius:12px;transition:background-color .15s}
.mo-ep:active{background:#ffffff10!important}
.mo-et{position:relative;flex:none;width:clamp(124px,30vw,176px);aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#1a1a1f}
.mo-et img{width:100%;height:100%;object-fit:cover}
.mo-et>i{position:absolute;inset:0;margin:auto;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:#0a0a0d99;font-size:12px;padding-left:2px}
.mo-et em{position:absolute;right:5px;bottom:5px;font-style:normal;font-size:11px;font-weight:700;padding:1px 5px;border-radius:4px;background:#0a0a0dcc;font-variant-numeric:tabular-nums}
.mo-et u{position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--mo-a)}
.mo-ex{min-width:0}
.mo-ex b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14.5px;font-weight:650;line-height:1.3}
.mo-en{color:#ffffff80;font-variant-numeric:tabular-nums}
.mo-ex small{display:block;margin-top:3px;font-size:12px;color:#ffffff70}
.mo-ep.seen b{color:#ffffffa0}
.mo-next{position:fixed;z-index:3500;right:calc(14px + env(safe-area-inset-right));bottom:calc(112px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;height:40px;padding:0 14px;border:0;border-radius:999px;background:#fff;color:#0a0a0d;font:700 14px/1 Inter,system-ui,sans-serif;box-shadow:0 6px 20px #0006;cursor:pointer;transition:transform .15s}
.mo-next:active{transform:scale(.96)}
.mo-next small{font-weight:600;opacity:.6;font-variant-numeric:tabular-nums}
.mo-src{margin-top:30px;font-size:11.5px;color:#ffffff4d}
@media (min-width:900px){
 #mo{--mo-card:clamp(150px,13vw,196px)}
 .mo-hc{bottom:70px}
 .mo-c:hover .mo-ph{box-shadow:inset 0 0 0 2px #ffffffb0}
 .mo-ep:hover{background:#ffffff0c!important}
 .mo-btn:hover{background:#ffffff40!important}
 .mo-btn.pri:hover{background:#ffffffd9!important}
 .mo-dbody{margin-top:-140px}
}
@media (max-width:520px){
 .mo-hero{height:72vh;min-height:440px}
 .mo-hc{bottom:36px}
 .mo-hov{-webkit-line-clamp:2;font-size:14px}
 .mo-acts .mo-btn:not(.ic){flex:1}
 .mo-dbody{margin-top:-60px}
 .mo-dtop{gap:12px}
 .mo-tabs button{padding:0 11px;font-size:13.5px}
}
html.th-light #mo,html.light #mo{color-scheme:dark}
@media (prefers-reduced-motion:reduce){#mo *,#mo{animation:none!important;transition:none!important}.mo-hs img{transform:none!important}}
/* v2: Luna Cinema look */
#mo{background:#07070b;--mo-g:linear-gradient(135deg,#a78bfa,#f472b6)}
#mo::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(1100px 560px at 85% -10%,#7c3aed1f,transparent 60%),radial-gradient(900px 500px at -10% 110%,#db277712,transparent 60%)}
.mo-top{flex-wrap:wrap;row-gap:4px;background:linear-gradient(#07070bf0,#07070b00)}
#mo.solid .mo-top{background:#07070bd9}
.mo-brand{display:flex;align-items:center;gap:6px;flex:none;margin:0 6px 0 2px;font-size:18px;letter-spacing:-.02em}
.mo-logo{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#ec4899);font-size:12px;box-shadow:0 4px 14px #8b5cf655}
.mo-brand b{font-weight:800}
.mo-brand>span:last-child{font-weight:500;color:#ffffffb0}
.mo-tabs button{position:relative}
.mo-tabs button.on{background:#ffffff1f!important;color:#fff!important;box-shadow:inset 0 0 0 1px #ffffff24}
.mo-tabs button.on::after{content:"";position:absolute;left:50%;bottom:3px;width:14px;height:2px;margin-left:-7px;border-radius:2px;background:var(--mo-g)}
#mo.srch .mo-brand{display:none}
.mo-eb{display:inline-flex;align-items:center;gap:8px;margin-bottom:10px;font-size:11.5px;font-weight:800;letter-spacing:.18em;text-transform:uppercase}
.mo-eb i{width:18px;height:3px;border-radius:3px;background:var(--mo-g)}
.mo-gp{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.mo-gp span{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:#ffffff1a;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px #ffffff1f}
.mo-btn{border-radius:12px;box-shadow:inset 0 0 0 1px #ffffff1a}
.mo-btn.pri{background:#fff!important;color:#07070b!important;box-shadow:0 10px 30px #a78bfa38}
.mo-btn.ic{border-radius:50%}
.mo-dots button{position:relative;overflow:hidden;width:20px;height:4px;border-radius:4px;background:#ffffff33!important;transition:width .3s}
.mo-dots button.on{width:40px;background:#ffffff33!important}
.mo-dots button.on::after{content:"";position:absolute;inset:0;transform-origin:left;background:#fff;animation:moDot 8s linear forwards}
@keyframes moDot{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.mo-rh h3::before{content:"";flex:none;width:4px;height:.95em;border-radius:2px;background:var(--mo-g)}
.mo-sc{padding-top:14px}
.mo-row{margin-top:16px}
.mo-ph{border-radius:12px}
.mo-rt{position:absolute;right:6px;bottom:6px;display:flex;align-items:center;gap:3px;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:800;background:#07070bb8;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-variant-numeric:tabular-nums}
.mo-rt i{color:#fbbf24;font-size:9px}
.mo-tag{top:auto!important;bottom:6px;background:linear-gradient(135deg,#8b5cf6,#ec4899);text-transform:none;letter-spacing:0;font-size:10.5px}
.mo-c.stk::before,.mo-c.stk::after{content:"";position:absolute;z-index:0;left:7%;right:7%;top:-5px;height:24px;border-radius:10px 10px 0 0;background:#ffffff26}
.mo-c.stk::after{left:14%;right:14%;top:-10px;background:#ffffff12}
.mo-c .mo-ph{z-index:1}
.mo-grid{row-gap:20px}
.mo-d{background:#07070b}
.mo-ovw.clamp .mo-ov{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.mo-more{margin-top:4px;padding:4px 0;font-size:14px;font-weight:700;color:#c4b5fd!important}
.mo-facts dt{min-width:96px}
.mo-dtabs{position:sticky;top:0;z-index:3;display:flex;gap:24px;margin:26px calc(var(--mo-pad) * -1) 18px;padding:env(safe-area-inset-top) var(--mo-pad) 0;overflow-x:auto;scrollbar-width:none;background:#07070bf2;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 -1px 0 #ffffff14}
.mo-dtabs::-webkit-scrollbar{display:none}
.mo-dtabs button{position:relative;flex:none;height:50px;font-size:15px;font-weight:700;color:#ffffff7a!important;white-space:nowrap;transition:color .2s}
.mo-dtabs button.on{color:#fff!important}
.mo-dtabs button.on::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:3px 3px 0 0;background:var(--mo-g)}
.mo-pane[hidden]{display:none}
.mo-up{width:100%;display:flex;align-items:center;gap:14px;margin-bottom:22px;padding:10px;text-align:left;border-radius:18px;background:linear-gradient(135deg,#8b5cf61f,#ec48991a)!important;box-shadow:inset 0 0 0 1px #a78bfa40;transition:transform .15s}
.mo-up:active{transform:scale(.98)}
.mo-upt{position:relative;flex:none;width:clamp(140px,40vw,260px);aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#1a1a22}
.mo-upt img{width:100%;height:100%;object-fit:cover}
.mo-upt i{position:absolute;inset:0;margin:auto;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#07070b;font-size:15px;padding-left:3px;box-shadow:0 6px 18px #0008}
.mo-upx{min-width:0;display:flex;flex-direction:column;gap:4px}
.mo-upx small{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#c4b5fd}
.mo-upx b{font-size:16px;font-weight:700;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mo-upx em{font-style:normal;font-size:12.5px;color:#ffffff80}
.mo-eh{align-items:center;margin-bottom:12px}
.mo-eh h3{margin:0;font-size:20px}
.mo-sort{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 12px;border-radius:999px;font-size:12.5px;font-weight:650;color:#ffffffc8!important;box-shadow:inset 0 0 0 1px #ffffff2a}
.mo-seas{margin-bottom:14px}
.mo-seas button{align-items:flex-start;min-height:50px;padding:7px 15px;border-radius:14px;background:#ffffff0d!important;box-shadow:inset 0 0 0 1px #ffffff1a;color:#fff!important}
.mo-seas button b{font-size:14px;font-weight:700}
.mo-seas button small{margin-top:3px;font-size:11px;opacity:.6}
.mo-seas button.on{background:linear-gradient(135deg,#8b5cf6,#ec4899)!important;box-shadow:0 6px 20px #8b5cf645;color:#fff!important}
.mo-seas button.on small{opacity:.85}
.mo-el{gap:2px}
.mo-ep{gap:12px;padding:10px 8px;border-radius:14px}
.mo-enum{flex:none;width:28px;text-align:center;font-size:20px;font-weight:800;color:#ffffff4d;font-variant-numeric:tabular-nums}
.mo-ep.cur{background:#a78bfa14!important;box-shadow:inset 0 0 0 1px #a78bfa55}
.mo-ep.cur .mo-enum{color:#c4b5fd}
.mo-et{border-radius:10px}
.mo-et u{background:var(--mo-g)}
.mo-ex small{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}
.mo-now{font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#07070b;background:#c4b5fd;padding:1px 6px;border-radius:4px}
.mo-done{color:#86efac;font-weight:600}
.mo-done i{margin-right:4px;font-size:10px}
.mo-crew{margin:16px 0 0;font-size:14px;color:#ffffffd0}
.mo-crew span{color:#ffffff80}
.mo-cast{flex-wrap:wrap;overflow:visible;margin:0;padding:0;gap:18px 12px}
.mo-pp{width:calc((100% - 36px) / 4);max-width:110px}
.mo-pf{width:min(76px,100%);height:auto;aspect-ratio:1}
@media (max-width:719px){
 .mo-tr{margin-left:auto}
 .mo-tabs{order:3;flex:1 0 100%;margin:0 calc(var(--mo-pad) * -1);padding:0 var(--mo-pad);-webkit-mask:none;mask:none}
 .mo-hero{min-height:540px}
 .mo-enum{width:20px;font-size:16px}
}
@media (min-width:900px){
 .mo-pp{width:110px}
 .mo-c:hover .mo-ph{box-shadow:0 0 0 2px #c4b5fd}
 .mo-up:hover{box-shadow:inset 0 0 0 1px #c4b5fd}
}
.mo-et u,.mo-upt u,.mo-ph u.mo-cb,.mo-prog u{position:absolute;left:0;right:0;bottom:0;height:4px;background:#ffffff38;z-index:2;text-decoration:none}
.mo-et u s,.mo-upt u s,.mo-ph u.mo-cb s,.mo-prog u s{display:block;height:100%;border-radius:0 2px 2px 0;background:var(--mo-g);text-decoration:none}
.mo-prog{display:flex;align-items:center;gap:12px;margin-top:14px;font-size:13px;font-weight:600;color:#ffffffb0}
.mo-prog u{position:relative;flex:1;max-width:260px;border-radius:3px;overflow:hidden}
.mo-left{color:#c4b5fd;font-weight:700}
.mo-ep.seen .mo-et img{opacity:.72}
@media (prefers-reduced-motion:reduce){.mo-dots button.on::after{animation:none!important;transform:none}}`;
        D.head.appendChild(s);
    }
})();
