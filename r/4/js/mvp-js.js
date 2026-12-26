/* mvp-js: "LunaRise Picks" for Movies — 50 hand-picked free videos with English audio in every category.
   Every pick is a whole film or episode from its owner's official YouTube channel, or a public-domain
   film from the Internet Archive. Adds: a featured carousel, filters and sorting, Continue watching
   (with resume), watched marks, "Surprise me" and "Learn the words". Works on top of mv-js.js (window.MV). */
(function () {
    'use strict';
    if (window.MVP || !window.MV) return;
    var DATA_URL = 'js/mv-picks.json?v=fb8481e22e', HK = 'lr_mv_hist', PAGE = 12;
    var CAT = { movies: 'movies', drama: 'drama', series: 'series', cartoons: 'cartoons', anime: 'anime', docs: 'docs', sport: 'sport' };
    var NAME = { movies: 'movies', drama: 'drama films', series: 'classic TV episodes', cartoons: 'cartoons', anime: 'anime episodes, English dub', docs: 'documentaries', sport: 'full matches & events' };
    var DATA = null, LOADING = null, FAIL = false, ST = {};
    var $ = function (id) { return document.getElementById(id); };
    var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var hm = function (m) { m = Math.round(m || 0); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? (m % 60) + 'm' : '') : m > 0 ? m + ' min' : ''; };
    var clock = function (s) { s = Math.floor(s || 0); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; };
    function toast(t) { try { if (typeof showToast === 'function') showToast(t); } catch (e) { } }

    /* ---------- watch history: position, length, watched ---------- */
    function hist() { try { var h = JSON.parse(localStorage.getItem(HK)); return h && typeof h === 'object' ? h : {}; } catch (e) { return {}; } }
    function histSet(v, o) {
        var h = hist(), x = h[v] || {}; for (var k in o) x[k] = o[k]; x.at = Date.now(); h[v] = x;
        var ks = Object.keys(h); if (ks.length > 400) { ks.sort(function (a, b) { return (h[a].at || 0) - (h[b].at || 0); }); ks.slice(0, ks.length - 400).forEach(function (k) { delete h[k]; }); }
        try { localStorage.setItem(HK, JSON.stringify(h)); } catch (e) { }
    }
    function prog(h, x) { var r = h[x.v]; if (!r) return 0; if (r.w) return 1; var d = r.d || (x.m || 0) * 60; return d > 0 ? Math.min(1, (r.t || 0) / d) : 0; }

    /* ---------- data ---------- */
    function region() { try { return MV._region(); } catch (e) { return ''; } }
    function ok(x, me) {
        if (x.a && me && (' ' + x.a + ' ').indexOf(' ' + me + ' ') < 0) return false;
        if (x.x && me && (' ' + x.x + ' ').indexOf(' ' + me + ' ') >= 0) return false;
        return true;
    }
    function load() {
        if (DATA || LOADING) return LOADING;
        LOADING = fetch(DATA_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
            var me = region(), out = {};
            Object.keys(j.cats || {}).forEach(function (k) {
                out[k] = (j.cats[k] || []).filter(function (x) { return x && x.v && ok(x, me); }).map(function (x, i) { x.c = k; x.i = i; return x; });
            });
            DATA = out; FAIL = false;
        }).catch(function () { FAIL = true; }).then(function () { LOADING = null; paint(); });
        return LOADING;
    }
    function all() { var L = []; if (DATA) Object.keys(DATA).forEach(function (k) { L = L.concat(DATA[k]); }); return L; }
    function find(v) { var L = all(); for (var i = 0; i < L.length; i++) if (L[i].v === v) return L[i]; return null; }

    /* ---------- what a card says ---------- */
    var film = function (x) { return x.c === 'movies' || x.c === 'drama'; };
    function level(x) {
        var c = x.c, ch = x.ch || '';
        if (c === 'cartoons') return /Peppa|Cocomelon|Sesame/.test(ch) ? 'A1' : 'A2';
        if (c === 'docs') return /BBC Earth|Smithsonian/.test(ch) ? 'B1' : 'B2';
        if (film(x)) return (x.g || []).some(function (g) { return g === 'Family' || g === 'Animation' || g === 'Comedy'; }) ? 'B1' : 'B2';
        return 'B1';
    }
    function img(x, big) {
        var v = String(x.v);
        if (x.b) return 'https://image.tmdb.org/t/p/' + (big ? 'w1280' : 'w780') + x.b;
        if (v.indexOf('ia:') === 0) return 'https://archive.org/services/img/' + encodeURIComponent(v.slice(3));
        return 'https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/' + (big ? 'maxresdefault' : 'mqdefault') + '.jpg';
    }
    function fallback(x) { var v = String(x.v); return v.indexOf('ia:') === 0 || x.b ? '' : 'https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/hqdefault.jpg'; }
    function sub(x) {
        if (film(x)) return [x.y || '', (x.g || [])[0] || '', x.ch === 'Public domain classic' ? 'Classic' : ''].filter(Boolean).join(' · ');
        if (x.c === 'series') return x.s || '';
        return x.u ? x.u : x.ch;
    }
    function group(x) { return film(x) ? null : x.c === 'series' ? x.s : x.ch; }

    /* ---------- filters ---------- */
    function chips(k) {
        var L = (DATA && DATA[k]) || [], cnt = {}, out = [['all', 'All'], ['new', 'Not watched'], ['short', 'Under 30 min'], ['long', 'Feature length']];
        L.forEach(function (x) { (film(x) ? (x.g || []).slice(0, 2) : [group(x)]).forEach(function (g) { if (g) cnt[g] = (cnt[g] || 0) + 1; }); });
        out = out.filter(function (c) { return c[0] === 'all' || c[0] === 'new' || L.some(function (x) { return c[0] === 'short' ? x.m > 0 && x.m < 30 : x.m >= 60; }); });
        Object.keys(cnt).filter(function (g) { return cnt[g] >= 3; }).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, film({ c: k }) ? 5 : 6).forEach(function (g) { out.push(['g:' + g, g]); });
        return out;
    }
    function list(k) {
        var s = st(k), h = hist(), L = ((DATA && DATA[k]) || []).slice();
        if (s.f === 'new') L = L.filter(function (x) { return prog(h, x) < 0.9; });
        else if (s.f === 'short') L = L.filter(function (x) { return x.m > 0 && x.m < 30; });
        else if (s.f === 'long') L = L.filter(function (x) { return x.m >= 60; });
        else if (s.f.indexOf('g:') === 0) { var g = s.f.slice(2); L = L.filter(function (x) { return film(x) ? (x.g || []).indexOf(g) >= 0 : group(x) === g; }); }
        if (s.s === 'new') L.sort(function (a, b) { return (b.y || 0) - (a.y || 0) || a.i - b.i; });
        else if (s.s === 'short') L.sort(function (a, b) { return (a.m || 999) - (b.m || 999); });
        else if (s.s === 'long') L.sort(function (a, b) { return (b.m || 0) - (a.m || 0); });
        else if (s.s === 'top') L.sort(function (a, b) { return (b.r || 0) - (a.r || 0) || a.i - b.i; });
        return L;
    }
    function st(k) { return ST[k] || (ST[k] = { f: 'all', s: 'pick', n: PAGE }); }

    /* ---------- HTML ---------- */
    function badge(x) { return '<span class="mvp-bd"><em class="en">EN</em><em class="lv">' + level(x) + '</em></span>'; }
    function card(x, h) {
        var p = prog(h, x), fb = fallback(x);
        return '<button type="button" class="mvp-c" data-play="' + E(x.v) + '" aria-label="' + E('Watch ' + x.t + (x.m ? ', ' + hm(x.m) : '') + (p >= 0.9 ? ', watched' : '')) + '">' +
            '<span class="mvp-t"><img src="' + E(img(x)) + '" alt="" loading="lazy" decoding="async"' + (fb ? ' data-fb="' + E(fb) + '"' : '') + '>' + badge(x) +
            (x.m ? '<em class="mvp-dur">' + hm(x.m) + '</em>' : '') + (p >= 0.9 ? '<em class="mvp-done"><i class="fa-solid fa-check"></i> Watched</em>' : '') +
            '<i class="mvp-pl fa-solid fa-play" aria-hidden="true"></i>' + (p > 0.02 && p < 0.9 ? '<span class="mvp-pb"><i style="width:' + Math.round(p * 100) + '%"></i></span>' : '') + '</span>' +
            '<span class="mvp-x"><b>' + E(x.t) + '</b><small>' + E(sub(x)) + (x.r ? ' · <i class="fa-solid fa-star"></i> ' + x.r.toFixed(1) : '') + '</small></span></button>';
    }
    function feat(x) {
        var meta = [x.y && film(x) ? x.y : '', hm(x.m), film(x) ? (x.g || []).slice(0, 2).join(' · ') : sub(x)].filter(Boolean).join(' · ');
        return '<article class="mvp-f" role="listitem" style="--bg:url(\'' + E(img(x, 1)) + '\')"><div class="mvp-fbg" data-fb="' + E(fallback(x)) + '"></div>' +
            '<div class="mvp-fc">' + badge(x) + '<h3>' + E(x.t) + '</h3><p class="mvp-fm">' + E(meta) + (x.r ? ' · <i class="fa-solid fa-star"></i> ' + x.r.toFixed(1) : '') + '</p>' +
            (x.o ? '<p class="mvp-fo">' + E(x.o) + '</p>' : '') +
            '<div class="mvp-fb"><button type="button" class="mvp-btn p" data-play="' + E(x.v) + '"><i class="fa-solid fa-play"></i> Watch free</button>' +
            '<button type="button" class="mvp-btn" data-learn="' + E(x.v) + '"><i class="fa-solid fa-graduation-cap"></i><span class="lw">Learn the words</span><span class="ls">Learn</span></button>' +
            (x.id && film(x) ? '<button type="button" class="mvp-btn i" data-info="' + x.id + '" aria-label="Details"><i class="fa-solid fa-circle-info"></i></button>' : '') + '</div></div></article>';
    }
    function contRow(h) {
        var L = all().filter(function (x) { var r = h[x.v]; return r && !r.w && (r.t || 0) > 20; }).sort(function (a, b) { return (h[b.v].at || 0) - (h[a.v].at || 0); }).slice(0, 12);
        if (!L.length) return '';
        return '<div class="mvp-cw"><div class="mvp-sh"><h4><i class="fa-solid fa-clock-rotate-left"></i> Continue watching</h4></div><div class="mvp-sc">' + L.map(function (x) {
            var r = h[x.v], d = r.d || x.m * 60, left = d ? Math.max(0, d - r.t) : 0;
            return '<button type="button" class="mvp-c w" data-play="' + E(x.v) + '" aria-label="' + E('Continue ' + x.t) + '"><span class="mvp-t"><img src="' + E(img(x)) + '" alt="" loading="lazy"' + (fallback(x) ? ' data-fb="' + E(fallback(x)) + '"' : '') + '><i class="mvp-pl fa-solid fa-play" aria-hidden="true"></i><span class="mvp-pb"><i style="width:' + Math.round(prog(h, x) * 100) + '%"></i></span></span>' +
                '<span class="mvp-x"><b>' + E(x.t) + '</b><small>' + (left ? Math.ceil(left / 60) + ' min left' : 'Resume at ' + clock(r.t)) + '</small></span></button>';
        }).join('') + '</div></div>';
    }
    function html(k) {
        if (FAIL) return '<section class="mvp" id="mvp" data-c="' + k + '"><div class="mvp-err"><i class="fa-solid fa-wifi"></i> Could not load LunaRise Picks. <button type="button" data-retry="1">Try again</button></div></section>';
        if (!DATA) return '<section class="mvp" id="mvp" data-c="' + k + '" aria-busy="true"><div class="mvp-hd"><div class="mvp-ttl"><span class="mvp-ic"><i class="fa-solid fa-wand-magic-sparkles"></i></span><div><h3>LunaRise Picks</h3><p>Loading…</p></div></div></div><div class="mvp-sk f"></div><div class="mvp-g">' + '<span class="mvp-sk"></span>'.repeat(4) + '</div></section>';
        var L0 = DATA[k] || []; if (!L0.length) return '';
        var h = hist(), s = st(k), L = list(k), done = L0.filter(function (x) { return prog(h, x) >= 0.9; }).length;
        var F = L0.filter(function (x) { return prog(h, x) < 0.9; }).slice(0, 5); if (F.length < 3) F = L0.slice(0, 5);
        var sorts = [['pick', 'Our order'], ['new', 'Newest'], ['short', 'Shortest'], ['long', 'Longest']]; if (film({ c: k })) sorts.push(['top', 'Top rated']);
        return '<section class="mvp" id="mvp" data-c="' + k + '" aria-label="LunaRise Picks">' +
            '<div class="mvp-hd"><div class="mvp-ttl"><span class="mvp-ic"><i class="fa-solid fa-wand-magic-sparkles"></i></span><div><h3>LunaRise Picks</h3><p>' + L0.length + ' free ' + E(NAME[k] || 'videos') + ' · English audio · the whole thing, here</p></div></div>' +
            '<div class="mvp-ha"><span class="mvp-ring" style="--p:' + Math.round(done / L0.length * 100) + '" title="Watched"><b>' + done + '</b><small>/' + L0.length + '</small></span><button type="button" class="mvp-btn s" data-rand="1"><i class="fa-solid fa-shuffle"></i> Surprise me</button></div></div>' +
            contRow(h) +
            '<div class="mvp-fs" role="list">' + F.map(feat).join('') + '</div>' +
            '<div class="mvp-bar"><div class="mvp-ch" role="toolbar" aria-label="Filter">' + chips(k).map(function (c) { return '<button type="button" class="' + (s.f === c[0] ? 'on' : '') + '" aria-pressed="' + (s.f === c[0]) + '" data-f="' + E(c[0]) + '">' + E(c[1]) + '</button>'; }).join('') + '</div>' +
            '<label class="mvp-so"><i class="fa-solid fa-arrow-down-wide-short" aria-hidden="true"></i><span class="sr">Sort</span><select data-sort="1">' + sorts.map(function (o) { return '<option value="' + o[0] + '"' + (s.s === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
            '<div class="mvp-g">' + (L.length ? L.slice(0, s.n).map(function (x) { return card(x, h); }).join('') : '<p class="mvp-e">Nothing here yet. <button type="button" data-f="all">Show all ' + L0.length + '</button></p>') + '</div>' +
            (L.length > s.n ? '<button type="button" class="mvp-more" data-more="1">Show more <span>' + (L.length - s.n) + ' left</span></button>' : '') + '</section>';
    }

    /* ---------- placing it on the Movies page ---------- */
    function cur() { try { return MV._S.c; } catch (e) { return 'movies'; } }
    function searching() { try { return !!MV._S.q; } catch (e) { return false; } }
    function place() {
        var r = $('mv-root'); if (!r) return;
        var old = $('mvp'), k = CAT[cur()];
        if (searching() || !k) { if (old) old.remove(); return; }
        if (old && old.getAttribute('data-c') === k && old.parentNode === r) return;
        var at = r.querySelector('.mv-err') || r.querySelector('.mv-note') || r.querySelector('.mv-cats');
        if (!at) return;
        var tmp = document.createElement('div'); tmp.innerHTML = html(k); var n = tmp.firstChild; if (!n) { if (old) old.remove(); return; }
        if (old) old.replaceWith(n); else at.after(n);
        fixImgs(n);
        if (!DATA && !FAIL) load();
    }
    function paint() { var o = $('mvp'); if (o) o.remove(); place(); }
    function repaintKeep() {
        var o = $('mvp'); if (!o) return place();
        var y = o.getBoundingClientRect().top, fs = o.querySelector('.mvp-fs'), sx = fs ? fs.scrollLeft : 0, ch = o.querySelector('.mvp-ch'), cx = ch ? ch.scrollLeft : 0;
        var ae = document.activeElement, fk = ae && o.contains(ae) ? (ae.getAttribute('data-f') ? '[data-f="' + ae.getAttribute('data-f') + '"]' : ae.hasAttribute('data-sort') ? '[data-sort]' : '') : '', more = ae && ae.hasAttribute && ae.hasAttribute('data-more'), nc = o.querySelectorAll('.mvp-g .mvp-c').length;
        o.remove(); place(); var n = $('mvp'); if (!n) return;
        try { var fe = fk ? n.querySelector(fk) : more ? n.querySelectorAll('.mvp-g .mvp-c')[nc] : null; if (fe) fe.focus({ preventScroll: true }); } catch (e) { }
        var d = n.getBoundingClientRect().top - y; if (d) window.scrollBy(0, d);
        var f2 = n.querySelector('.mvp-fs'); if (f2) f2.scrollLeft = sx; var c2 = n.querySelector('.mvp-ch'); if (c2) c2.scrollLeft = cx;
    }
    function fixImgs(n) {
        n.querySelectorAll('img[data-fb]').forEach(function (im) { im.addEventListener('error', function () { var f = im.getAttribute('data-fb'); if (f && im.src !== f) { im.removeAttribute('data-fb'); im.src = f; } }, { once: true }); });
        n.querySelectorAll('.mvp-f').forEach(function (a) {   /* maxres thumbnails are missing for some videos: check, then fall back */
            var bg = a.querySelector('.mvp-fbg'), fb = bg && bg.getAttribute('data-fb'), u = (a.getAttribute('style') || '').match(/url\('([^']+)'\)/);
            if (!fb || !u) return; var t = new Image(); t.onload = function () { if (t.naturalWidth <= 120) a.style.setProperty('--bg', "url('" + fb + "')"); }; t.onerror = function () { a.style.setProperty('--bg', "url('" + fb + "')"); }; t.src = u[1];
        });
    }

    /* ---------- playing, with resume and progress ---------- */
    var TR = null;
    function play(v) {
        var x = find(v); if (!x) return;
        if (String(v).indexOf('ia:') === 0) MV.fp(v); else MV.play(v);
        histSet(v, { c: x.c, t: (hist()[v] || {}).t || 0 });
        var q = $('mv-play'), C = q && q.__cn;
        if (C) { C.src.title = x.t; var ti = q.querySelector('.cn-ti'); if (ti) ti.textContent = x.t; }
        track(v);
    }
    function track(v) {
        if (TR) clearInterval(TR.i);
        var r0 = hist()[v] || {}, t0 = r0.w ? 0 : (r0.t || 0), sought = false, tries = 0, last = 0, pl = $('mv-play'), key = String(v).replace(/^ia:/, '');
        TR = { v: v, i: setInterval(function () {
            var p = $('mv-play');
            if (!pl || p !== pl || (pl.__cn && pl.__cn.src && pl.__cn.src.id !== key)) { clearInterval(TR.i); TR = null; repaintKeep(); return; }
            var ad = pl.__cn && pl.__cn.ad;
            if (!ad) return;
            var t = ad.t() || 0, d = ad.dur() || 0;
            if (!sought) {
                if (d > 0 || tries > 12) {
                    sought = true;
                    if (t0 > 15 && (!d || t0 < d - 30) && t < t0 - 10) { try { ad.seek(t0); toast('▶ Resumed at ' + clock(t0)); } catch (e) { } }
                } else { tries++; return; }
            }
            if (t > 5 && Math.abs(t - last) >= 4) { last = t; histSet(v, { t: Math.floor(t), d: Math.floor(d), w: d > 0 && t / d > 0.9 ? 1 : 0 }); }
        }, 2000) };
    }
    function learn(v) {
        var x = find(v); if (!x) return;
        var lv = (typeof state !== 'undefined' && state && state.user && state.user.target) || 'IELTS', what = film(x) ? 'film' : x.c === 'sport' ? 'sports broadcast' : x.c === 'docs' ? 'documentary' : 'episode';
        var msg = 'I am going to watch the ' + what + ' "' + x.t + '"' + (x.y ? ' (' + x.y + ')' : '') + (x.c === 'series' && x.s ? ' from the TV series "' + x.s + '"' : '') + ' in English. Teach me 12 useful English words and phrases I will probably hear in it. For each: meaning in simple English, translation, and a short example line. Then give me 3 questions to answer out loud after watching. My goal: ' + lv + '.';
        try { navigateTo('ai-chat'); } catch (e) { return; }
        setTimeout(function () { try { sendChatMessage(msg); } catch (e) { } }, 450);
    }
    function surprise(k) {
        var h = hist(), L = ((DATA && DATA[k]) || []).filter(function (x) { return prog(h, x) < 0.05; });
        if (!L.length) L = (DATA && DATA[k]) || []; if (!L.length) return;
        var x = L[Math.floor(Math.random() * L.length)]; toast('🎲 ' + x.t); play(x.v);
    }

    /* ---------- taps ---------- */
    document.addEventListener('click', function (e) {
        var sec = e.target.closest && e.target.closest('#mvp'); if (!sec) return;
        var b = e.target.closest('button'); if (!b) return;
        var k = sec.getAttribute('data-c'), s = st(k), a;
        if ((a = b.getAttribute('data-play'))) { play(a); return; }
        if ((a = b.getAttribute('data-learn'))) { learn(a); return; }
        if ((a = b.getAttribute('data-info'))) { try { MV.open(+a, '', 'movie'); } catch (x) { } return; }
        if ((a = b.getAttribute('data-f'))) { s.f = a; s.n = PAGE; repaintKeep(); return; }
        if (b.hasAttribute('data-more')) { s.n += PAGE; repaintKeep(); return; }
        if (b.hasAttribute('data-rand')) { surprise(k); return; }
        if (b.hasAttribute('data-retry')) { FAIL = false; paint(); load(); }
    });
    document.addEventListener('change', function (e) {
        var t = e.target; if (!t || !t.hasAttribute || !t.hasAttribute('data-sort')) return;
        var sec = t.closest('#mvp'); if (!sec) return; st(sec.getAttribute('data-c')).s = t.value; repaintKeep();
    });

    /* ---------- watch the Movies page re-render ---------- */
    function hook() {
        var r = $('mv-root'); if (!r || r.__mvp) return !!r; r.__mvp = 1;
        new MutationObserver(function () { if (!$('mvp') || $('mvp').parentNode !== r || $('mvp').getAttribute('data-c') !== CAT[cur()] || searching()) place(); }).observe(r, { childList: true });
        place(); return true;
    }
    if (!hook()) { var n = 0, iv = setInterval(function () { if (hook() || ++n > 60) clearInterval(iv); }, 500); }

    /* ---------- look ---------- */
    var M = '#view-movies .mvp', L = ':is(html.lm,html.light) ';
    var css = [
        '#view-movies .mv-cats{grid-template-columns:repeat(4,minmax(0,1fr))}',
        '@media (max-width:899px){#view-movies .mv-cats button{flex-direction:column;gap:4px;min-height:58px;padding:6px 4px;font-size:12px}#view-movies .mv-cats button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}}',
        '@media (min-width:900px){#view-movies .mv-cats{grid-template-columns:repeat(7,minmax(0,1fr))}}',
        M + '{display:flex;flex-direction:column;gap:16px;min-height:120px}',
        M + ' .mvp-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
        M + ' .mvp-ttl{display:flex;align-items:center;gap:12px;min-width:0}',
        M + ' .mvp-ic{flex:0 0 auto;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;background:var(--rx-ac);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 8px 20px -8px rgba(124,92,255,.8)}',
        M + ' h3{margin:0;font-size:19px;font-weight:800;letter-spacing:-.01em;color:var(--rx-tx);text-wrap:balance}',
        M + ' .mvp-ttl p{margin:2px 0 0;font-size:13px;line-height:1.35;color:var(--rx-mu);text-wrap:pretty}',
        M + ' .mvp-ha{display:flex;align-items:center;gap:10px}',
        M + ' .mvp-ring{--p:0;position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#a78bfa calc(var(--p)*1%),var(--rx-gl2) 0);font-variant-numeric:tabular-nums}',
        M + ' .mvp-ring::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--rx-cbg,#14162a)}',
        L + M + ' .mvp-ring::before{background:#fff}',
        M + ' .mvp-ring b,' + M + ' .mvp-ring small{position:relative;line-height:1;color:var(--rx-tx)}' + M + ' .mvp-ring b{font-size:13px;font-weight:800}' + M + ' .mvp-ring small{font-size:9px;color:var(--rx-mu)}',
        M + ' .mvp-ring{flex-direction:row}' + M + ' .mvp-ring{display:flex;align-items:center;justify-content:center}',
        M + ' .mvp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 16px;border-radius:12px;font-size:14px;font-weight:700;color:var(--rx-tx);background:var(--rx-gl);border:1px solid var(--rx-bd);box-shadow:var(--rx-hl),var(--rx-sh);cursor:pointer;transition-property:transform,background-color,box-shadow;transition-duration:.15s;transition-timing-function:ease-out;-webkit-tap-highlight-color:transparent}',
        M + ' .mvp-btn:hover{background:var(--rx-gl2)}' + M + ' .mvp-btn:active{transform:scale(.96)}' + M + ' button:focus-visible,' + M + ' select:focus-visible{outline:3px solid #a5b4fc;outline-offset:2px}',
        M + ' .mvp-btn.p{color:#fff;background:var(--rx-ac);border-color:transparent;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 24px -10px rgba(124,92,255,.85)}',
        M + ' .mvp-btn.i{width:42px;padding:0}' + M + ' .mvp-btn{white-space:nowrap}' + M + ' .ls{display:none}',
        M + ' h3,' + M + ' h4,' + M + ' p,' + M + ' small{text-shadow:none!important}',
        M + ' .mvp-sc,' + M + ' .mvp-fs,' + M + ' .mvp-ch{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}',
        M + ' .mvp-sc::-webkit-scrollbar,' + M + ' .mvp-fs::-webkit-scrollbar,' + M + ' .mvp-ch::-webkit-scrollbar{display:none}',
        M + ' .mvp-fs{scroll-snap-type:x mandatory;margin:0 -16px;padding:0 16px;scroll-padding:0 16px}',
        M + ' .mvp-f{position:relative;flex:0 0 88%;scroll-snap-align:start;aspect-ratio:16/9;min-height:210px;border-radius:20px;overflow:hidden;isolation:isolate;background:#0c0d18;box-shadow:var(--rx-sh2);outline:1px solid rgba(255,255,255,.08);outline-offset:-1px}',
        M + ' .mvp-fbg{position:absolute;inset:0;z-index:-1;background:var(--bg) center/cover no-repeat}',
        M + ' .mvp-fbg::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,7,16,.94) 8%,rgba(6,7,16,.55) 48%,rgba(6,7,16,.05) 80%),linear-gradient(90deg,rgba(6,7,16,.55),transparent 65%)}',
        M + ' .mvp-fc{position:absolute;left:0;right:0;bottom:0;padding:18px;display:flex;flex-direction:column;gap:6px;color:#fff}',
        M + ' .mvp-fc h3{color:#fff;font-size:21px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
        M + ' .mvp-fm{margin:0;font-size:13px;color:rgba(255,255,255,.78)}' + M + ' .mvp-fm i,' + M + ' .mvp-x i{color:var(--rx-gold)}',
        M + ' .mvp-fo{margin:0;font-size:13px;line-height:1.4;color:rgba(255,255,255,.72);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:60ch}',
        M + ' .mvp-fb{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}' + M + ' .mvp-fc .mvp-btn:not(.p){color:#fff;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
        M + ' .mvp-fc .mvp-bd{position:static;align-self:flex-start}',
        '@media (max-width:639px){' + M + ' .mvp-f{aspect-ratio:auto;height:240px}' + M + ' .mvp-fo,' + M + ' .lw{display:none}' + M + ' .ls{display:inline}' + M + ' .mvp-fc{padding:16px}' + M + ' .mvp-fb{flex-wrap:nowrap}' + M + ' .mvp-fc h3{font-size:20px}}',
        M + ' .mvp-bd{position:absolute;left:8px;top:8px;display:flex;gap:4px;z-index:1}',
        M + ' .mvp-bd em{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.04em;padding:3px 6px;border-radius:6px;color:#fff;background:rgba(10,12,24,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}',
        M + ' .mvp-bd em.lv{background:rgba(124,92,255,.85)}',
        M + ' .mvp-bar{display:flex;align-items:center;gap:10px}' + M + ' .mvp-ch{flex:1;min-width:0;gap:8px}',
        M + ' .mvp-ch button{flex:0 0 auto;min-height:38px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:650;white-space:nowrap;color:var(--rx-tx);background:var(--rx-gl);border:1px solid var(--rx-bd);cursor:pointer;transition-property:background-color,color,transform;transition-duration:.15s}',
        M + ' .mvp-ch button:active{transform:scale(.96)}' + M + ' .mvp-ch button.on{color:#fff;background:var(--rx-ac);border-color:transparent}',
        M + ' .mvp-so{position:relative;flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:38px;padding:0 10px;border-radius:12px;color:var(--rx-mu);background:var(--rx-gl);border:1px solid var(--rx-bd)}',
        M + ' .mvp-so select{appearance:none;-webkit-appearance:none;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--rx-tx)!important;font:inherit;font-size:13px;font-weight:650;padding:6px 2px!important;min-height:0!important;width:auto!important;cursor:pointer;max-width:110px;border-radius:0!important}',
        M + ' .mvp-so option{color:#141627}' + M + ' .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}',
        M + ' .mvp-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 12px}',
        '@media (min-width:640px){' + M + ' .mvp-g{grid-template-columns:repeat(3,minmax(0,1fr))}}',
        '@media (min-width:900px){' + M + ' .mvp-g{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 16px}' + M + ' .mvp-f{flex-basis:62%;min-height:300px}' + M + ' .mvp-fc{padding:26px;max-width:640px}' + M + ' .mvp-fc h3{font-size:28px}' + M + ' .mvp-fo{-webkit-line-clamp:3;font-size:14px}}',
        M + ' .mvp-c{display:flex;flex-direction:column;gap:8px;padding:0;border:0;background:none;text-align:left;color:var(--rx-tx);cursor:pointer;min-width:0;-webkit-tap-highlight-color:transparent;border-radius:14px}',
        M + ' .mvp-c.w{flex:0 0 200px}' + '@media (min-width:900px){' + M + ' .mvp-c.w{flex-basis:240px}}',
        M + ' .mvp-t{position:relative;display:block;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:var(--rx-gl2);box-shadow:var(--rx-sh);transition-property:transform,box-shadow;transition-duration:.2s;transition-timing-function:ease-out}',
        M + ' .mvp-t img{width:100%;height:100%;object-fit:cover;display:block;outline:1px solid rgba(255,255,255,.08);outline-offset:-1px;border-radius:inherit}',
        M + ' .mvp-c:hover .mvp-t{transform:translateY(-2px);box-shadow:var(--rx-sh2)}' + M + ' .mvp-c:active .mvp-t{transform:scale(.97)}',
        M + ' .mvp-dur{position:absolute;right:6px;bottom:6px;font-style:normal;font-size:11px;font-weight:700;padding:2px 6px;border-radius:6px;color:#fff;background:rgba(10,12,24,.78);font-variant-numeric:tabular-nums}',
        M + ' .mvp-done{position:absolute;right:6px;top:6px;font-style:normal;font-size:10.5px;font-weight:800;padding:3px 7px;border-radius:6px;color:#062b17;background:#4ade80}',
        M + ' .mvp-pl{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;display:grid;place-items:center;padding-left:3px;font-size:15px;color:#fff;background:rgba(10,12,24,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transform:scale(.9);transition-property:opacity,transform;transition-duration:.18s}',
        M + ' .mvp-c:hover .mvp-pl,' + M + ' .mvp-c:focus-visible .mvp-pl,' + M + ' .mvp-c.w .mvp-pl{opacity:1;transform:none}',
        M + ' .mvp-pb{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.22)}' + M + ' .mvp-pb i{display:block;height:100%;background:#a78bfa}',
        M + ' .mvp-x{display:flex;flex-direction:column;gap:3px;min-width:0;padding:0 2px}',
        M + ' .mvp-x b{font-size:14px;font-weight:700;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}',
        M + ' .mvp-x small{font-size:12px;color:var(--rx-mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        M + ' .mvp-sh h4{margin:0 0 10px;font-size:15px;font-weight:750;color:var(--rx-tx)}' + M + ' .mvp-sh h4 i{color:#a78bfa;margin-right:4px}',
        M + ' .mvp-more{align-self:center;min-height:44px;padding:0 22px;border-radius:999px;font-size:14px;font-weight:700;color:var(--rx-tx);background:var(--rx-gl);border:1px solid var(--rx-bd);box-shadow:var(--rx-hl),var(--rx-sh);cursor:pointer}',
        M + ' .mvp-more span{color:var(--rx-mu);font-weight:600;margin-left:4px}',
        M + ' .mvp-e{grid-column:1/-1;margin:8px 0;color:var(--rx-mu);font-size:14px}' + M + ' .mvp-e button,' + M + ' .mvp-err button{margin-left:6px;color:#a78bfa;background:none;border:0;font:inherit;font-weight:700;cursor:pointer;text-decoration:underline}',
        M + ' .mvp-err{padding:14px 16px;border-radius:14px;color:var(--rx-tx);background:var(--rx-gl);border:1px solid var(--rx-bd);font-size:14px}',
        M + ' .mvp-sk{display:block;aspect-ratio:16/9;border-radius:14px;background:linear-gradient(100deg,var(--rx-gl) 30%,var(--rx-gl2) 50%,var(--rx-gl) 70%);background-size:300% 100%;animation:mvp-sk 1.4s linear infinite}',
        M + ' .mvp-sk.f{aspect-ratio:auto;height:220px;border-radius:20px}',
        '@keyframes mvp-sk{to{background-position:-150% 0}}',
        '@media (prefers-reduced-motion:reduce){' + M + ' *{transition:none!important;animation:none!important}}',
        L + M + ' .mvp-f{outline-color:rgba(20,22,39,.08)}' + L + M + ' .mvp-so option{color:#141627}'
    ].join('\n');
    var el = document.createElement('style'); el.id = 'mvp-css'; el.textContent = css; document.head.appendChild(el);

    window.MVP = { load: load, play: play, _hist: hist, _data: function () { return DATA; }, _place: place };
})();
