/* ===== Movies 2: tappable subtitles, the word card (14 languages, picture, 4 examples), swipe volume and brightness ===== */
(function () {
    'use strict';
    var D = document;
    function lg(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
    function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function jl(k, d) { try { return JSON.parse(lg(k, '')) || d; } catch (e) { return d; } }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function ft(u, ms) { var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 6000); return fetch(u, { signal: c.signal }).then(function (r) { clearTimeout(t); return r.ok ? r.json() : null; }, function () { clearTimeout(t); return null; }); }
    var SIZES = [.85, 1, 1.2, 1.45];
    var CFG = { sz: clamp(+lg('lr_mv_sz', 1) || 1, 0, 3) | 0, tr: lg('lr_mv_tr', '0') === '1', ap: lg('lr_mv_ap', '0') === '1', vol: clamp(+lg('lr_mv_vol', 1), 0, 1), br: clamp(+lg('lr_mv_br', 1), .2, 1.7) };
    if (isNaN(CFG.vol)) CFG.vol = 1; if (isNaN(CFG.br)) CFG.br = 1;
    var ICON = {
        size: '<svg viewBox="0 0 24 24"><path d="M3 18 8.5 5h1L15 18h-2l-1.2-3H6.2L5 18zm3.8-4.6h4.4L9 7.6zM17 18v-1.6h-1.2V14H17v-2.4h1.7V14H20v2.4h-1.3V18z"/></svg>',
        tr: '<svg viewBox="0 0 24 24"><path d="M12.9 15.1 10.4 12.6c1.7-1.9 3-4.1 3.7-6.6H17V4H10V2H8v2H1v2h11.2c-.6 1.9-1.6 3.6-2.9 5.1-.9-1-1.6-2.1-2.2-3.1H5.1c.7 1.4 1.7 2.9 3 4.3L3 16.4 4.4 17.8 9.5 12.7l3.1 3.1zM18.5 10h-2L12 22h2l1.1-3h4.8L21 22h2zm-2.6 7 1.6-4.3 1.6 4.3z"/></svg>',
        lock: '<svg viewBox="0 0 24 24"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4V7zm2 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>',
        rep: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6.5 12 11V8a5 5 0 1 1-5 5H5a7 7 0 1 0 7-8z"/></svg>',
        ap: '<svg viewBox="0 0 24 24"><path d="M6 5h3v14H6zm9 0h3v14h-3z"/><path d="M11 12h2" stroke="currentColor" stroke-width="2"/></svg>',
        say: '<svg viewBox="0 0 24 24"><path d="M3 10v4h4l5 4V6L7 10zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4z"/></svg>',
        ok: '<svg viewBox="0 0 24 24"><path d="m9.5 16.6-4.1-4.1L4 13.9l5.5 5.5L20 8.9 18.6 7.5z"/></svg>',
        play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>'
    };
    /* ---------------- small data helpers ---------------- */
    function st() { try { return window.state && state.user ? state.user : {}; } catch (e) { return {}; } }
    function savedSet() { var o = {}; (st().savedWords || []).forEach(function (w) { o[String(w).toLowerCase()] = 1; }); return o; }
    function silentSave(w) {
        var had = (st().savedWords || []).some(function (x) { return String(x).toLowerCase() === w; }); if (had) return false;
        var a = window.showToast, b = window.triggerConfetti;
        try { window.showToast = function () { }; window.triggerConfetti = function () { }; saveWord(w); } catch (e) { return false; }
        finally { if (a) window.showToast = a; if (b) window.triggerConfetti = b; }
        return true;
    }
    function mainLang() { try { var c = window.LRLP ? LRLP.main() : ''; if (c && c !== 'en') return c; } catch (e) { } try { return LRW.lang().c; } catch (e) { return 'uz'; } }
    var FN = {};
    ('the a an and or but if so of to in on at by for with from as is are was were be been am do does did has have had it its this that these those i you he she we they me him her us them my your his our their not no yes oh uh um ah just very too can could will would shall should may might must than then there here what who whom which when where why how all any some one two ok okay yeah hey hi hello into out up down off over about after before again also only own same such more most other than now get got go going gonna wanna let lets').split(' ').forEach(function (w) { FN[w] = 1; });
    var langsCache = null;
    function langs() { try { return LRW.langs; } catch (e) { return []; } }

    /* ---------------- speech ---------------- */
    function sayText(txt, code) {
        try {
            speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt), L = null;
            if (code) { L = langs().filter(function (l) { return l.c === code; })[0]; u.lang = L ? L.sp : code; var v = L && LRW.voice ? LRW.voice(L) : null; if (v) u.voice = v; }
            else { u.lang = 'en-US'; u.rate = .92; }
            speechSynthesis.speak(u);
        } catch (e) { }
    }

    /* ---------------- picture: Wikipedia, then Openverse ---------------- */
    var PIC = jl('lr_mv_pic', {});
    function picSave() { try { var ks = Object.keys(PIC); if (ks.length > 160) ks.slice(0, 60).forEach(function (k) { delete PIC[k]; }); ls('lr_mv_pic', JSON.stringify(PIC)); } catch (e) { } }
    async function findPic(w) {
        if (PIC[w] !== undefined) return PIC[w];
        var out = null, tries = [w];
        if (/ies$/.test(w)) tries.push(w.slice(0, -3) + 'y'); else if (/(ing|ed)$/.test(w) && w.length > 5) tries.push(w.replace(/(ing|ed)$/, '')); else if (/s$/.test(w) && w.length > 3) tries.push(w.slice(0, -1));
        for (var i = 0; i < tries.length && !out; i++) {
            var j = await ft('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages|description&piprop=thumbnail&pithumbsize=640&titles=' + encodeURIComponent(tries[i]), 5000);
            var p = j && j.query && j.query.pages; if (p) { var a = Object.keys(p).map(function (k) { return p[k]; }).filter(function (x) { return x.thumbnail && x.thumbnail.source && x.thumbnail.width >= 240 && !/disambiguation/i.test(x.description || ''); })[0]; if (a) out = { src: a.thumbnail.source, cr: 'Wikipedia · ' + a.title, href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(a.title).replace(/ /g, '_')) }; }
        }
        if (!out) {
            var o = await ft('https://api.openverse.org/v1/images/?q=' + encodeURIComponent(tries[0]) + '&page_size=6&mature=false&category=photograph&license_type=commercial', 6500);
            var r = o && o.results && o.results.filter(function (x) { return x.thumbnail && (x.width || 800) >= 400; })[0];
            if (r) out = { src: r.thumbnail, cr: ((r.creator ? r.creator + ' · ' : '') + (r.source || 'Openverse')).slice(0, 48), href: r.foreign_landing_url || '' };
        }
        PIC[w] = out; if (out) picSave(); return out;
    }

    /* ---------------- meaning, examples ---------------- */
    var EXC = jl('lr_mv_ex', {});
    function exSave() { try { var ks = Object.keys(EXC); if (ks.length > 260) ks.slice(0, 80).forEach(function (k) { delete EXC[k]; }); ls('lr_mv_ex', JSON.stringify(EXC)); } catch (e) { } }
    var MEAN = {};
    async function aiCard(w, line, title) {
        var k = w + '|' + line; if (MEAN[k]) return MEAN[k];
        var out = null;
        try {
            var key = aiKey(); if (!key) throw 0; var c = new AbortController(), to = setTimeout(function () { c.abort(); }, 15000);
            var r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model: LR_AI_MODEL, temperature: .5, max_tokens: 420, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You are a precise English teacher. Reply JSON only: {"pos":"part of speech","ipa":"IPA like /ˈwɜːrd/","en":"simple English meaning of the word AS USED in this exact subtitle line (max 14 words)","ex":["4 natural, different sentences (6-14 words, B1 level, different everyday situations) that each contain the exact word or its inflection; none may copy the subtitle line"]}' }, { role: 'user', content: 'Word: ' + w + '\nSubtitle line: ' + line + (title ? '\nFrom: ' + title : '') }] }) });
            clearTimeout(to); var j = await r.json(), t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; out = JSON.parse(t);
            if (out && Array.isArray(out.ex)) out.ex = out.ex.map(String).filter(function (x) { return x.length > 8; }).slice(0, 4);
        } catch (e) { out = null; }
        MEAN[k] = out; return out;
    }
    async function tatoeba(w) {
        var j = await ft('https://tatoeba.org/en/api_v0/search?from=eng&query=' + encodeURIComponent(w) + '&orphans=no&unapproved=no&sort=relevance&word_count_min=5&word_count_max=14', 6000);
        var re = new RegExp('\\b' + w.replace(/[^a-z\']/g, '') + '[a-z\']*', 'i');
        return ((j && j.results) || []).map(function (x) { return String(x.text || '').trim(); }).filter(function (t) { return t && re.test(t) && t.length < 110; }).slice(0, 8);
    }
    async function dict(w) { try { var e = normEng(await lookupEnglish(w)); return e || null; } catch (e) { return null; } }
    function pickEx(w, line, lists) {
        var seen = {}, out = [], ln = String(line || '').toLowerCase().replace(/[^a-z ]/g, '');
        lists.forEach(function (L) { (L || []).forEach(function (t) { t = String(t || '').trim(); var k = t.toLowerCase().replace(/[^a-z ]/g, ''); if (!t || seen[k] || k === ln || out.length >= 4) return; seen[k] = 1; out.push(t); }); });
        return out;
    }

    /* ---------------- translating a sentence ---------------- */
    var TS = {};
    function trSentence(t, code) {
        var k = code + '|' + t; if (TS[k]) return TS[k];
        return TS[k] = ft('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(code) + '&dt=t&q=' + encodeURIComponent(t), 6500).then(function (d) { var ch = (d && d[0]) || []; var s = ch.filter(function (x) { return x && x[0] != null; }).map(function (x) { return x[0]; }).join('').trim(); if (!s) delete TS[k]; return s; }).catch(function () { delete TS[k]; return ''; });
    }

    /* ---------------- hooking into the player ---------------- */
    setInterval(function () {
        var p = D.getElementById('mv-play');
        if (p && p.__cn && !p.__cn.mv2 && p.__cn.stage) { try { enhance(p.__cn); } catch (e) { try { console.error('mv2', e); } catch (_) { } } }
    }, 250);

    function idxAt(a, t) { var lo = 0, hi = a.length - 1, r = -1; while (lo <= hi) { var m = (lo + hi) >> 1; if (a[m].s <= t) { r = m; lo = m + 1; } else hi = m - 1; } if (r >= 0 && a[r].e >= t - .25) return r; return -1; }

    function enhance(C) {
        var p = C.p, stage = C.stage, box = C.box, M = C.mv2 = { ui: true, lock: false, tapT: 0, idx: -2, n: -1, sheet: null, resume: false, openedAt: 0, apDone: -2, replay: null, lastTap: 0, volT: 0, calm: 0, noPlay: 0, trTok: 0 };
        p.classList.add('mv2', 'pclosed');
        /* subtitle layer */
        var ov = D.createElement('div'); ov.className = 'mv2-sub'; ov.setAttribute('aria-live', 'off');
        ov.innerHTML = '<div class="mv2-en"></div><div class="mv2-tr"></div><div class="mv2-pill" hidden></div>';
        stage.appendChild(ov); M.ov = ov; M.en = ov.firstChild; M.trl = ov.children[1]; M.pill = ov.children[2];
        ov.style.setProperty('--mv2-s', SIZES[CFG.sz]);
        /* toolbar buttons */
        var bar = stage.querySelector('.cn-tr');
        if (bar) bar.insertAdjacentHTML('afterbegin',
            '<button type="button" class="cn-b cn-bt mv2-b" data-m="rep" aria-label="Repeat this line" title="Repeat this line">' + ICON.rep + '</button>' +
            '<button type="button" class="cn-b cn-bt mv2-b' + (CFG.ap ? ' on' : '') + '" data-m="ap" aria-label="Pause after every line" title="Pause after every line">' + ICON.ap + '</button>' +
            '<button type="button" class="cn-b cn-bt mv2-b' + (CFG.tr ? ' on' : '') + '" data-m="tr" aria-label="Show translation under subtitles" title="Translate subtitles">' + ICON.tr + '</button>' +
            '<button type="button" class="cn-b cn-bt mv2-b" data-m="size" aria-label="Subtitle size" title="Subtitle size">' + ICON.size + '</button>');
        var fsb = stage.querySelector('.cn-row [data-a=fs]');
        if (fsb) fsb.insertAdjacentHTML('beforebegin', '<button type="button" class="cn-b mv2-lb" data-m="lock" aria-label="Lock screen" title="Lock screen">' + ICON.lock + '</button>');
        stage.insertAdjacentHTML('beforeend', '<button type="button" class="cn-b mv2-lk" data-m="unlock" aria-label="Unlock screen" title="Unlock screen">' + ICON.lock + '<span>Tap to unlock</span></button>');
        p.classList.add('mv2-ui');
        stage.addEventListener('click', function (e) {
            var b = e.target.closest && e.target.closest('[data-m]'); if (!b) return; var m = b.dataset.m;
            if (m === 'size') { CFG.sz = (CFG.sz + 1) % SIZES.length; ls('lr_mv_sz', CFG.sz); ov.style.setProperty('--mv2-s', SIZES[CFG.sz]); }
            else if (m === 'tr') { CFG.tr = !CFG.tr; ls('lr_mv_tr', CFG.tr ? '1' : '0'); b.classList.toggle('on', CFG.tr); M.n = -1; }
            else if (m === 'ap') { CFG.ap = !CFG.ap; ls('lr_mv_ap', CFG.ap ? '1' : '0'); b.classList.toggle('on', CFG.ap); M.apDone = M.idx; try { showToast(CFG.ap ? 'Pauses after every line' : 'Plays without pausing'); } catch (x) { } }
            else if (m === 'rep') { repeatLine(C); }
            else if (m === 'lock') { setLock(C, true); }
            else if (m === 'unlock') { setLock(C, false); }
        });
        /* tapping a word */
        var pd = null;
        ov.addEventListener('pointerdown', function (e) { var w = e.target.closest && e.target.closest('.mv2-w'); pd = w ? { w: w, x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId } : null; });
        ov.addEventListener('pointerup', function (e) { var q = pd; pd = null; if (!q || q.id !== e.pointerId) return; if (Math.abs(e.clientX - q.x) < 28 && Math.abs(e.clientY - q.y) < 28 && Date.now() - q.t < 1200) { M.tapAt = Date.now(); openCard(C, q.w.dataset.w, M.idx); } });
        ov.addEventListener('pointercancel', function () { var q = pd; pd = null; if (q && Date.now() - q.t < 1200 && (!M.tapAt || Date.now() - M.tapAt > 700)) { M.tapAt = Date.now(); openCard(C, q.w.dataset.w, M.idx); } });
        ov.addEventListener('click', function (e) { var w = e.target.closest && e.target.closest('.mv2-w'); if (w) { e.stopPropagation(); if (!M.tapAt || Date.now() - M.tapAt > 700) { M.tapAt = Date.now(); openCard(C, w.dataset.w, M.idx); } return; } var a = e.target.closest && e.target.closest('[data-k]'); if (a) { var k = a.dataset.k, x = p.querySelector('[data-a=' + k + ']'); if (x) x.click(); } });
        /* a touch on the screen never pauses; the pause button does that */
        p.addEventListener('click', function (e) { var v = e.target.closest && e.target.closest('[data-a="veil"]'); if (v) { e.stopImmediatePropagation(); e.stopPropagation(); } }, true);
        wireGestures(C);
        M.tm = setInterval(function () { tick(C); }, 100);
        C.timers.push(M.tm);
        applyVolume(C, true); applyBright(C);
    }

    /* ---------------- invisible swipe zones: right = volume, left = brightness ---------------- */
    function applyVolume(C) {
        var v = C.video, a = C.ad && C.ad.raw;
        try { if (v) { v.volume = CFG.vol; v.muted = CFG.vol <= 0.001; } } catch (e) { }
        try { if (a && a.setVolume) { a.setVolume(Math.round(CFG.vol * 100)); if (CFG.vol <= 0.001) a.mute(); else a.unMute(); } } catch (e) { }
        C.mv2.vApplied = CFG.vol; C.mv2.vVideo = v; C.mv2.vAd = a;
    }
    function applyBright(C) { var f = C.fr; if (f) f.style.filter = Math.abs(CFG.br - 1) < .015 ? '' : 'brightness(' + CFG.br.toFixed(3) + ')'; }
    function setUI(C, on) { C.mv2.ui = !!on; C.p.classList.toggle('mv2-ui', !!on); }
    function setLock(C, on) {
        var M = C.mv2; M.lock = !!on; clearTimeout(M.tapT); C.p.classList.toggle('mv2-lock', !!on); setUI(C, !on);
        try { showToast(on ? 'Screen locked. Subtitles still work.' : 'Screen unlocked'); } catch (x) { }
    }
    function wireGestures(C) {
        var M = C.mv2, veil = C.stage.querySelector('.cn-veil'); if (!veil) return;
        veil.style.touchAction = 'none';
        var g = null;
        veil.addEventListener('pointerdown', function (e) {
            if (C.p.classList.contains('cn-native') || M.lock) return;
            var r = C.stage.getBoundingClientRect(), right = (e.clientX - r.left) >= r.width / 2;
            g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), right: right, h: Math.max(160, r.height), mode: 0, v0: right ? CFG.vol : CFG.br };
            try { veil.setPointerCapture(e.pointerId); } catch (x) { }
        });
        veil.addEventListener('pointermove', function (e) {
            if (!g || e.pointerId !== g.id) return; var dy = g.y - e.clientY, dx = e.clientX - g.x;
            if (!g.mode) { if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.15) g.mode = 1; else if (Math.abs(dx) > 16) g.mode = 2; }
            if (g.mode !== 1) return; e.preventDefault();
            if (g.right) { CFG.vol = clamp(g.v0 + dy / (g.h * .7), 0, 1); applyVolume(C); }
            else { CFG.br = clamp(g.v0 + dy / (g.h * .7) * 1.5, .2, 1.7); applyBright(C); }
        });
        function end(e) {
            if (!g || (e && e.pointerId !== g.id)) return; var q = g; g = null; try { veil.releasePointerCapture(q.id); } catch (x) { }
            if (q.mode === 1) { ls(q.right ? 'lr_mv_vol' : 'lr_mv_br', String(q.right ? CFG.vol : CFG.br)); return; }
            if (q.mode === 0 && Date.now() - q.t < 380) {
                var now = Date.now(), a = C.ad;
                if (now - M.lastTap < 340 && a) { M.lastTap = 0; clearTimeout(M.tapT); var d = q.right ? 10 : -10; try { a.seek(Math.max(0, a.t() + d)); } catch (x) { } M.apDone = -2; }
                else { M.lastTap = now; clearTimeout(M.tapT); M.tapT = setTimeout(function () { if (!M.lock) setUI(C, !M.ui); }, 300); }
            }
        }
        veil.addEventListener('pointerup', end); veil.addEventListener('pointercancel', end);
    }

    /* ---------------- the subtitle layer ---------------- */
    function lineHtml(t, K) {
        return esc(t).replace(/([A-Za-z][A-Za-z'’-]*)/g, function (w) {
            var lw = w.toLowerCase().replace(/’/g, "'").replace(/^[-']+|[-']+$/g, ''); if (!lw) return w;
            return '<span class="mv2-w' + (K[lw.replace(/'s$/, '')] || K[lw] ? ' sv' : '') + '" data-w="' + esc(lw.replace(/'s$/, '')) + '">' + w + '</span>';
        });
    }
    function render(C, i) {
        var M = C.mv2, c = i >= 0 ? C.cues[i] : null; M.idx = i; M.n = C.cues.length;
        if (!c) { M.ov.classList.remove('on'); M.en.innerHTML = ''; M.trl.textContent = ''; return; }
        M.en.innerHTML = lineHtml(c.t, savedSet()); M.ov.classList.add('on');
        M.trl.textContent = '';
        if (CFG.tr) { var my = ++M.trTok; M.trTok = my; trSentence(c.t, mainLang()).then(function (s) { if (M.trTok === my && M.idx === i) M.trl.textContent = s; }); }
    }
    function repeatLine(C) {
        var M = C.mv2, a = C.ad; if (!a) return; var i = M.idx; if (i < 0) { var t = a.t(); i = idxAt(C.cues, t); if (i < 0) { for (var k = C.cues.length - 1; k >= 0; k--) if (C.cues[k].s <= t) { i = k; break; } } }
        if (i < 0) return; M.apDone = -2; a.seek(Math.max(0, C.cues[i].s - .05)); a.play(); if (M.sheet) closeCard(C, false);
    }
    function pillText(C) {
        if (!/[?&]dbg=1/.test(location.search)) return '';   /* the loading message is hidden from viewers; it is only for debugging */
        if (C.cues.length) return '';
        if (C.p.classList.contains('cn-native')) return '';
        var t = Date.now() - (C.mv2.born || (C.mv2.born = Date.now()));
        if (t < 3000) return '';
        if (t < 45000) return 'Preparing tappable subtitles…';
        return 'Tappable subtitles couldn’t be loaded' + (window.__capWhy ? ' · ' + String(window.__capWhy).slice(0, 90) : '');
    }
    function tick(C) {
        var M = C.mv2; if (C.dead || !D.body.contains(C.p)) { clearInterval(M.tm); closeCard(C, false, true); return; }
        var a = C.ad, t = 0, paused = true; try { if (a) { t = a.t() || 0; paused = a.paused(); } } catch (e) { }
        if (M.vApplied !== CFG.vol || M.vVideo !== C.video || M.vAd !== (C.ad && C.ad.raw)) applyVolume(C);
        var fr = C.fr; if (fr && !fr.__mvb && CFG.br !== 1) { applyBright(C); fr.__mvb = 1; }
        /* auto-pause at the end of a line */
        if (CFG.ap && !paused && M.idx >= 0 && C.cues[M.idx] && !M.replay && M.apDone !== M.idx && t >= C.cues[M.idx].e - .06) { M.apDone = M.idx; try { a.pause(); } catch (e) { } }
        if (M.replay && !paused && t >= M.replay.end) { try { a.pause(); } catch (e) { } M.replay.btn && M.replay.btn.classList.remove('run'); M.replay = null; }
        if (!C.cues.length && C.video && C.video.textTracks && C.video.textTracks.length && Date.now() - (M.ttT || 0) > 1500) {
            M.ttT = Date.now(); try {
                var tl = [].slice.call(C.video.textTracks).filter(function (x) { return x.kind === 'subtitles' || x.kind === 'captions'; });
                tl.sort(function (a, b) { return (/^en/.test(a.language) ? 0 : 1) - (/^en/.test(b.language) ? 0 : 1); });
                var tk = tl[0]; if (tk) { if (tk.mode === 'disabled') tk.mode = 'hidden'; var cs = tk.cues ? [].slice.call(tk.cues) : []; if (cs.length) { C.cues = cs.map(function (q) { return { s: q.startTime, e: q.endTime, t: String(q.text || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() }; }).filter(function (q) { return q.t; }); C.p.classList.add('cn-has'); } }
            } catch (e) { }
        }
        var i = idxAt(C.cues, t);
        if (i !== M.idx || C.cues.length !== M.n) { if (!(M.sheet && paused && M.idx >= 0 && i !== M.idx && !M.replay)) render(C, i); }
        /* subtitles move up when the controls are showing */
        var pill = pillText(C); if (M.pillT !== pill) { M.pillT = pill; if (pill) { M.pill.hidden = false; M.pill.innerHTML = '<span>' + esc(pill) + '</span>' + (/couldn’t be loaded/.test(pill) ? '<button type="button" data-k="retry">Try again</button><button type="button" data-k="file">Load .srt</button>' : ''); } else M.pill.hidden = true; }
        /* a word card closes by itself when the viewer starts the film */
        if (M.sheet) { if (!paused && !M.replay) { M.noPlay++; if (Date.now() - M.openedAt < 2600) { try { C.ad.pause(); } catch (x) { } } else if (M.noPlay > 6) closeCard(C, false); } else M.noPlay = 0; }
    }

    /* ---------------- the word card ---------------- */
    function openCard(C, w, ci) {
        var M = C.mv2, a = C.ad, c = C.cues[ci] || C.cues[M.idx]; if (!w || !c) return;
        w = String(w).toLowerCase();
        var playing = a && !a.paused(); if (!M.sheet) M.resume = !!playing; if (a && playing) { try { a.pause(); } catch (e) { } }
        if (M.sheet) { try { M.sheet.remove(); } catch (e) { } M.sheet = null; }
        M.replay = null;
        var isNew = silentSave(w); M.noPlay = 0; M.openedAt = Date.now(); M.w = w;
        var K = savedSet();
        var re = new RegExp('\\b(' + w.replace(/[^a-z\']/g, '') + '[a-z\']*)', 'i');
        var sc = esc(c.t).replace(re, '<mark>$1</mark>');
        var s = D.createElement('aside'); s.className = 'mv2-sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Word card: ' + w);
        var L = langs(), main = mainLang(), order = L.filter(function (l) { return l.c === main; }).concat(L.filter(function (l) { return l.c !== main; }));
        var fn = !!FN[w];
        s.innerHTML =
            '<div class="mv2-grab"></div><div class="mv2-scroll">' +
            '<header class="mv2-wh"><div class="mv2-wt"><h3>' + esc(w) + '</h3><div class="mv2-meta"><span class="ipa"></span><span class="pos"></span><span class="lv" hidden></span></div></div>' +
            '<button type="button" class="mv2-ib" data-w="say" aria-label="Pronounce">' + ICON.say + '</button><button type="button" class="mv2-ib" data-w="close" aria-label="Close">' + ICON.x + '</button></header>' +
            '<div class="mv2-saved' + (isNew ? ' new' : '') + '"><i>' + ICON.ok + '</i><span>' + (isNew ? 'Saved to My Words and Flashcards' : 'Already in My Words and Flashcards') + '</span><button type="button" data-w="undo">Undo</button></div>' +
            (fn ? '' : '<figure class="mv2-pic"><div class="mv2-pk"></div></figure>') +
            '<section class="mv2-scene"><small>In this scene</small><p>“' + sc + '”</p><div class="mv2-mean"></div><button type="button" class="mv2-pill2" data-w="clip">' + ICON.play + ' Replay the scene</button></section>' +
            '<section><h4>Translations <em>14 languages</em></h4><div class="mv2-langs">' +
            order.map(function (l, n) { return '<button type="button" class="mv2-lg' + (l.c === main ? ' main' : '') + '" data-c="' + esc(l.c) + '"><span class="f">' + l.f + '</span><span class="n">' + esc(l.n) + '</span><b class="m"><i class="sk"></i></b></button>'; }).join('') +
            '</div></section>' +
            '<section><h4>Examples <em>tap to listen</em></h4><div class="mv2-exs">' + [0, 1, 2, 3].map(function () { return '<div class="mv2-ex"><div class="sk"></div></div>'; }).join('') + '</div></section>' +
            '</div><footer class="mv2-ft"><button type="button" class="mv2-fb" data-w="know">I know this word</button><button type="button" class="mv2-fb go" data-w="go">Continue</button></footer>';
        C.box.appendChild(s); M.sheet = s; C.p.classList.add('mv2-so');
        requestAnimationFrame(function () { s.classList.add('in'); });
        /* buttons */
        s.addEventListener('click', function (e) {
            var b = e.target.closest('[data-w],[data-c],[data-say]'); if (!b) return;
            if (b.dataset.say) { sayText(b.dataset.say); return; }
            if (b.dataset.c) { var m = b.querySelector('.m'); if (m && m.dataset.t) sayText(m.dataset.t, b.dataset.c); return; }
            var k = b.dataset.w;
            if (k === 'close' || k === 'go') closeCard(C, true);
            else if (k === 'say') sayText(w);
            else if (k === 'undo') { try { removeSavedWord(w); } catch (x) { } var sv = s.querySelector('.mv2-saved'); sv.classList.remove('new'); sv.classList.add('rm'); sv.querySelector('span').textContent = 'Removed from My Words'; sv.querySelector('button').hidden = true; M.n = -1; }
            else if (k === 'know') { try { var u = st(); u.known = u.known || []; if (u.known.indexOf(w) < 0) u.known.push(w); pfSave(); } catch (x) { } try { showToast('Got it, “' + w + '” is marked as known'); } catch (x) { } closeCard(C, true); }
            else if (k === 'clip') { var cl = clip(c); try { C.ad.seek(cl.s); C.ad.play(); } catch (x) { } M.replay = { end: cl.e, btn: b }; M.noPlay = 0; b.classList.add('run'); }
        });
        sayText(w);
        M.n = -1;
        fill(C, s, w, c, order, main);
    }
    function clip(c) { var mid = (c.s + c.e) / 2, s = Math.max(0, Math.min(c.s - .3, mid - 2.5)); return { s: +s.toFixed(1), e: +Math.max(c.e + .15, s + 3).toFixed(1) }; }
    function closeCard(C, resume, quiet) {
        var M = C.mv2; if (!M || !M.sheet) return; var s = M.sheet; M.sheet = null; M.replay = null; var r = M.resume; M.resume = false;
        s.classList.remove('in'); setTimeout(function () { try { s.remove(); } catch (e) { } }, 260);
        C.p.classList.remove('mv2-so'); if (!quiet) M.n = -1;
        if (resume && r && C.ad) { try { C.ad.play(); } catch (e) { } }
    }
    async function fill(C, s, w, c, order, main) {
        var M = C.mv2, alive = function () { return M.sheet === s && M.w === w; };
        /* picture */
        var fig = s.querySelector('.mv2-pic');
        if (fig) findPic(w).then(function (p) {
            if (!alive()) return;
            if (!p) { fig.classList.add('none'); fig.innerHTML = '<div class="mv2-pn"><b>' + esc(w.charAt(0).toUpperCase()) + '</b><span>No photo for this word</span></div>'; return; }
            var img = new Image(); img.alt = w; img.decoding = 'async';
            img.onload = function () { if (!alive()) return; fig.innerHTML = ''; fig.appendChild(img); fig.insertAdjacentHTML('beforeend', '<figcaption>' + (p.href ? '<a href="' + esc(p.href) + '" target="_blank" rel="noopener">' + esc(p.cr) + '</a>' : esc(p.cr)) + '</figcaption>'); img.classList.add('in'); };
            img.onerror = function () { if (!alive()) return; fig.classList.add('none'); fig.innerHTML = '<div class="mv2-pn"><b>' + esc(w.charAt(0).toUpperCase()) + '</b><span>No photo for this word</span></div>'; };
            img.src = p.src;
        });
        /* translations: the main language first, then the rest, a few at a time */
        var rows = {}; [].forEach.call(s.querySelectorAll('.mv2-lg'), function (b) { rows[b.dataset.c] = b; });
        var q = order.map(function (l) { return l.c; }), n = 0;
        function paintRow(code, r) {
            var b = rows[code]; if (!b) return; var m = b.querySelector('.m'), L = langs().filter(function (l) { return l.c === code; })[0] || {};
            if (!r || !r.m) { m.innerHTML = '<span class="dim">—</span>'; return; }
            m.dataset.t = r.m; if (L.rtl) m.dir = 'rtl';
            m.innerHTML = '<span class="t">' + esc(r.m) + '</span>' + (r.r && L.rom ? '<small>' + esc(r.r) + '</small>' : '') + (r.a && r.a.length ? '<small class="alt">' + esc(r.a.slice(0, 2).join(' · ')) + '</small>' : '');
            b.classList.add('ready');
        }
        async function worker() { while (n < q.length && alive()) { var code = q[n++], r = null; try { r = await LRW.tr(w, code); } catch (e) { } if (alive()) paintRow(code, r); } }
        var tr14 = Promise.all([worker(), worker(), worker(), worker(), worker()]);
        /* meaning and examples */
        var dictP = dict(w), taP = tatoeba(w).catch(function () { return []; });
        var aiP = aiCard(w, c.t, C.src && C.src.title);
        var lvP = (function () { try { return getLevel(w); } catch (e) { return Promise.resolve(null); } })();
        var ai = await aiP; if (!alive()) return;
        var eng = await dictP; if (!alive()) return;
        var meta = s.querySelector('.mv2-meta');
        var ipa = (ai && ai.ipa) || (eng && eng.ipa) || ''; var pos = (ai && ai.pos) || (eng && eng.pos && eng.pos !== 'word' ? eng.pos : '');
        if (!ipa) { try { var ip = await ft('https://api.dictionaryapi.dev/v2/entries/en/' + encodeURIComponent(w), 4500); if (ip && ip[0]) ipa = ip[0].phonetic || ((ip[0].phonetics || []).filter(function (x) { return x.text; })[0] || {}).text || ''; } catch (e) { } if (!alive()) return; }
        if (ipa) meta.querySelector('.ipa').textContent = ipa; if (pos) meta.querySelector('.pos').textContent = pos;
        var mean = s.querySelector('.mv2-mean'), def = (ai && ai.en) || (eng && eng.def) || '';
        if (def) mean.innerHTML = '<b>' + esc(pos || 'meaning') + '</b> ' + esc(def);
        lvP.then(function (lv) { if (alive() && lv) { var e = meta.querySelector('.lv'); e.hidden = false; e.textContent = lv; } });
        var ta = await taP; if (!alive()) return;
        var posG = pos || 'other';
        var life = []; try { life = lifeExamples(w, posG); } catch (e) { }
        var cached = EXC[w] && EXC[w].length >= 4 ? EXC[w] : null;
        var list = pickEx(w, c.t, [ai && ai.ex, cached, ta, eng && eng.examples, life]);
        if (list.length >= 4 && (ai && ai.ex && ai.ex.length >= 3)) { EXC[w] = list; exSave(); }
        var box = s.querySelector('.mv2-exs'), reW = new RegExp('\\b(' + w.replace(/[^a-z\']/g, '') + '[a-z\']*)', 'i');
        box.innerHTML = list.map(function (t) { return '<div class="mv2-ex"><button type="button" class="mv2-ib sm" data-say="' + esc(t) + '" aria-label="Listen">' + ICON.say + '</button><div><p class="en">' + esc(t).replace(reW, '<mark>$1</mark>') + '</p><p class="tr"></p></div></div>'; }).join('');
        await tr14; if (!alive()) return;
        var ps = [].slice.call(box.querySelectorAll('.mv2-ex')); for (var i = 0; i < ps.length; i++) { if (!alive()) return; var t2 = await trSentence(list[i], main); if (alive() && t2) ps[i].querySelector('.tr').textContent = t2; }
    }
})();
