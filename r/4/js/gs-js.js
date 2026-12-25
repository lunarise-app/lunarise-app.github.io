/* ===== LunaRise Grammar: its own full-screen app inside LunaRise =====
   Every topic of English grammar, A1 to C2: a teacher's lesson, when to use it, formulas for + / - / ?,
   20 examples, 20 common mistakes, tips, a 20-question quiz and an animated video lesson with a voice.
   Content is English; the learner can add a translation in one of 14 languages (machine translated, kept on the device).
   Data: gr/index.json (the list) and gr/<id>.json (one file per topic, loaded only when opened). */
(function () {
    'use strict';
    if (window.GS) return;
    const D = document, W = window;
    const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const buzz = (n) => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) { } };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const DV = (D.currentScript && D.currentScript.getAttribute('data-dv')) || '1';
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    const LANGS = [
        { c: 'uz', n: 'Uzbek', nn: "O'zbekcha", f: '🇺🇿' }, { c: 'ru', n: 'Russian', nn: 'Русский', f: '🇷🇺' },
        { c: 'tr', n: 'Turkish', nn: 'Türkçe', f: '🇹🇷' }, { c: 'ar', n: 'Arabic', nn: 'العربية', f: '🇸🇦', rtl: 1 },
        { c: 'es', n: 'Spanish', nn: 'Español', f: '🇪🇸' }, { c: 'fr', n: 'French', nn: 'Français', f: '🇫🇷' },
        { c: 'de', n: 'German', nn: 'Deutsch', f: '🇩🇪' }, { c: 'zh-CN', n: 'Chinese', nn: '中文', f: '🇨🇳' },
        { c: 'ja', n: 'Japanese', nn: '日本語', f: '🇯🇵' }, { c: 'ko', n: 'Korean', nn: '한국어', f: '🇰🇷' },
        { c: 'hi', n: 'Hindi', nn: 'हिन्दी', f: '🇮🇳' }, { c: 'pt', n: 'Portuguese', nn: 'Português', f: '🇧🇷' },
        { c: 'it', n: 'Italian', nn: 'Italiano', f: '🇮🇹' }, { c: 'kk', n: 'Kazakh', nn: 'Қазақша', f: '🇰🇿' }];
    const LG = (c) => LANGS.find((x) => x.c === c) || null;
    const CATS = [['Basics', 'fa-cubes', '#22d3ee'], ['Tenses', 'fa-clock', '#8b5cf6'], ['Future', 'fa-rocket', '#6366f1'], ['Modals', 'fa-key', '#f59e0b'],
        ['Conditionals', 'fa-code-branch', '#ec4899'], ['Passive', 'fa-arrows-rotate', '#14b8a6'], ['Reported speech', 'fa-comment-dots', '#0ea5e9'], ['Verb patterns', 'fa-link', '#a855f7'],
        ['Articles & determiners', 'fa-font', '#f97316'], ['Nouns & pronouns', 'fa-user-group', '#84cc16'], ['Adjectives & adverbs', 'fa-wand-magic-sparkles', '#e879f9'], ['Clauses', 'fa-diagram-project', '#38bdf8'],
        ['Questions', 'fa-circle-question', '#facc15'], ['Advanced & emphasis', 'fa-gem', '#f43f5e'], ['Writing grammar', 'fa-pen-nib', '#10b981']];
    const CM = {}; CATS.forEach((c) => { CM[c[0]] = { i: c[1], c: c[2] }; });
    const cm = (c) => CM[c] || { i: 'fa-layer-group', c: '#8b5cf6' };
    const LVS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const LVC = { A1: '#34d399', A2: '#4ade80', B1: '#60a5fa', B2: '#818cf8', C1: '#f472b6', C2: '#fb7185' };
    const LVN = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-intermediate', C1: 'Advanced', C2: 'Proficient' };
    const lvTag = (l) => '<span class="gs-lv" style="--c:' + (LVC[l] || '#94a3b8') + '">' + esc(l) + '</span>';

    /* ---------- state kept on the device ---------- */
    const S = { lang: LSg('gs_lang', ''), lv: LSg('gs_lv', 'all'), q: '' };
    if (S.lang && !LG(S.lang)) S.lang = '';
    const P = LSg('gs_p', {});            /* id -> { s: last opened, b: best quiz %, n: quizzes done } */
    const FAV = new Set(LSg('gs_fav', []));
    const saveP = () => LSs('gs_p', P);
    const pOf = (id) => P[id] || {};
    const mastered = (id) => (pOf(id).b || 0) >= 80;

    /* ---------- data ---------- */
    let IDX = null, IDXP = null;
    function idx() {
        if (IDX) return Promise.resolve(IDX);
        if (!IDXP) IDXP = fetch('gr/index.json?v=' + DV).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
            .then((j) => { IDX = j.t.map((a) => ({ id: a[0], title: a[1], level: a[2], cat: a[3], sum: a[4], k: (a[1] + ' ' + a[3] + ' ' + a[5]).toLowerCase(), old: a[6] || [] })); return IDX; })
            .catch((e) => { IDXP = null; throw e; });
        return IDXP;
    }
    const TC = {};
    function topic(id) {
        if (TC[id]) return TC[id];
        const p = fetch('gr/' + encodeURIComponent(id) + '.json?v=' + DV).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
        TC[id] = p; p.catch(() => { delete TC[id]; }); return p;
    }
    const meta = (id) => (IDX || []).find((t) => t.id === id) || null;

    /* ---------- translation (machine translation into the learner's language, kept on the device) ---------- */
    let TRS = LSg('gs_tr', {}); let trT = 0;
    const hk = (l, t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return l + '|' + h.toString(36) + t.length; };
    const trGet = (l, t) => TRS[hk(l, t)];
    function trPut(l, t, v) {
        TRS[hk(l, t)] = v; clearTimeout(trT);
        trT = setTimeout(() => { let ks = Object.keys(TRS); while (ks.length > 40 && JSON.stringify(TRS).length > 1500000) { ks.slice(0, Math.ceil(ks.length / 4)).forEach((k) => delete TRS[k]); ks = Object.keys(TRS); } try { localStorage.setItem('gs_tr', JSON.stringify(TRS)); } catch (e) { TRS = {}; try { localStorage.removeItem('gs_tr'); } catch (x) { } } }, 700);
    }
    function fetchT(u, ms) {
        const c = W.AbortController ? new AbortController() : null; const t = setTimeout(() => { try { c && c.abort(); } catch (e) { } }, ms || 9000);
        return fetch(u, c ? { signal: c.signal } : {}).then((r) => { clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }, (e) => { clearTimeout(t); throw e; });
    }
    const gUrl = (q, tl) => 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(q);
    const gText = (d) => ((d && d[0]) || []).map((x) => (x && x[0]) || '').join('');
    let trDown = 0;
    async function trBatch(list, tl) {
        const out = list.map((t) => trGet(tl, t));
        if (Date.now() < trDown) return out;
        const need = []; list.forEach((t, i) => { if (out[i] == null && t && t.trim()) need.push(i); });
        const chunks = []; let ch = [], len = 0;
        need.forEach((i) => { const n = list[i].length + 1; if (ch.length && len + n > 1300) { chunks.push(ch); ch = []; len = 0; } ch.push(i); len += n; });
        if (ch.length) chunks.push(ch);
        let fails = 0;
        async function one(c) {
            const q = c.map((i) => list[i].replace(/\s*\n\s*/g, ' ')).join('\n');
            try {
                const parts = gText(await fetchT(gUrl(q, tl))).split('\n');
                if (parts.length === c.length) { c.forEach((i, k) => { const v = parts[k].trim(); if (v) { out[i] = v; trPut(tl, list[i], v); } }); return; }
            } catch (e) { fails++; if (fails > 2) { trDown = Date.now() + 60000; return; } }
            for (const i of c) { try { const v = gText(await fetchT(gUrl(list[i], tl))).trim(); if (v) { out[i] = v; trPut(tl, list[i], v); } } catch (e) { fails++; break; } }
        }
        for (let k = 0; k < chunks.length; k += 3) await Promise.all(chunks.slice(k, k + 3).map(one));
        return out;
    }
    /* every translatable bit of the current screen is registered here: X(text) */
    let TS = [], TTok = 0;
    function X(text, cls, tag) { tag = tag || 'p'; return '<' + tag + ' class="gs-x ' + (cls || '') + '" data-tx="' + esc(text) + '">' + esc(text) + '</' + tag + '>'; }
    async function applyTr() {
        const l = LG(S.lang); if (!l || !EL) return;
        const tok = ++TTok, els = $$('.gs-x[data-tx]', EL).filter((e) => !e.querySelector('.gs-tl'));
        if (!els.length) return;
        els.forEach((e) => e.classList.add('gs-trw'));
        const list = els.map((e) => e.dataset.tx || '');
        const res = await trBatch(list, l.c);
        if (tok !== TTok || !EL) return;
        let miss = 0;
        els.forEach((e, k) => {
            e.classList.remove('gs-trw'); if (!e.isConnected) return;
            const v = res[k]; if (!v) { miss++; return; }
            const s = D.createElement('span'); s.className = 'gs-tl'; s.lang = l.c; if (l.rtl) s.dir = 'rtl'; s.textContent = v; e.appendChild(s);
        });
        if (miss && miss === els.length && Date.now() - (applyTr.t || 0) > 60000 && (applyTr.t = Date.now())) toast('Translation is not available right now. Try again later.');
    }

    /* ---------- the voice (device speech, best English voice it has) ---------- */
    const SP = { ok: 'speechSynthesis' in W, v: null, rate: LSg('gs_rate', 1) };
    function pickVoice() {
        if (!SP.ok) return null;
        const vs = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)); if (!vs.length) return null;
        const pref = [/(sonia|libby|maisie|ryan).*natural/i, /natural/i, /google uk english female/i, /(serena|kate|stephanie|martha|daniel)/i, /en[-_]gb/i, /google us english/i, /(samantha|ava|allison|aria|jenny)/i];
        for (const re of pref) { const v = vs.find((x) => re.test(x.name) || re.test(x.lang)); if (v) return v; }
        return vs[0];
    }
    if (SP.ok) { try { speechSynthesis.onvoiceschanged = () => { SP.v = pickVoice(); }; SP.v = pickVoice(); } catch (e) { SP.ok = false; } }
    const words = (t) => String(t).split(/\s+/).filter(Boolean).length;
    /* speak one short text; resolves when done (with a watchdog, because some browsers never fire onend) */
    function say(text, rate, mute, pitch) {
        return new Promise((res) => {
            const est = Math.max(1200, words(text) / (2.6 * (rate || 1)) * 1000 + 600);
            if (!SP.ok || mute || !text) { setTimeout(res, est); return; }
            let done = false; const fin = () => { if (done) return; done = true; clearTimeout(wd); res(); };
            const wd = setTimeout(fin, est * 1.8 + 1500);
            try {
                const u = new SpeechSynthesisUtterance(text); if (!SP.v) SP.v = pickVoice(); if (SP.v) { u.voice = SP.v; u.lang = SP.v.lang; } else u.lang = 'en-GB';
                u.rate = rate || 1; u.pitch = pitch || 1; u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
            } catch (e) { fin(); }
        });
    }
    function hush() { try { SP.ok && speechSynthesis.cancel(); } catch (e) { } }
    const sentences = (t) => (String(t).match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [String(t)]).map((x) => x.trim()).filter(Boolean);
    let SAYTOK = 0;
    async function sayAll(parts, onPart) { const tok = ++SAYTOK; hush(); for (let i = 0; i < parts.length; i++) { if (tok !== SAYTOK) return false; onPart && onPart(i); for (const s of sentences(parts[i])) { if (tok !== SAYTOK) return false; await say(s, SP.rate); } } if (tok === SAYTOK) onPart && onPart(-1); return true; }
    function stopSay() { SAYTOK++; hush(); }

    /* ---------- screen ---------- */
    let EL = null, NAV = [], VIEW = null, RET = null, closedAt = 0, PTOK = 0;
    function open(id, tab) {
        css();
        if (!EL) {
            RET = D.activeElement;
            EL = D.createElement('div'); EL.id = 'gs'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'LunaRise Grammar');
            EL.innerHTML = '<div class="gs-bg" aria-hidden="true"><i></i><i></i><i></i></div>' +
                '<header class="gs-top"><button type="button" class="gs-ib" data-a="back" aria-label="Back"><i class="fa-solid fa-chevron-left"></i></button>' +
                '<div class="gs-tt"><b id="gs-title">Grammar</b><span id="gs-sub"></span></div>' +
                '<button type="button" class="gs-lang" data-a="lang" aria-label="Translation language"><span id="gs-flag"></span><i class="fa-solid fa-chevron-down"></i></button></header>' +
                '<main id="gs-main" class="gs-main" tabindex="-1"></main><div id="gs-sheet" class="gs-sheet" hidden></div>';
            D.body.appendChild(EL); D.documentElement.classList.add('gs-lock');
            EL.addEventListener('click', onClick); EL.addEventListener('input', onInput); EL.addEventListener('keydown', onKeyIn); EL.addEventListener('keydown', vKey);
            D.addEventListener('keydown', onKey); addEventListener('popstate', onPop);
            try { history.pushState({ gs: 1 }, ''); } catch (e) { }
            requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
            flag();
        }
        NAV = [];
        if (id) { VIEW = { v: 'home', a: {} }; go('topic', { id, tab: tab || 'lesson' }); } else go('home', {}, true);
    }
    function close() {
        if (!EL) return;
        stopSay(); vStop();
        EL.classList.remove('on'); D.documentElement.classList.remove('gs-lock');
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop);
        const el = EL; EL = null; VIEW = null;
        setTimeout(() => el.remove(), REDUCED ? 0 : 320);
        try { if (history.state && history.state.gs) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; try { history.pushState({ gs: 1 }, ''); } catch (e) { } const sh = $('#gs-sheet', EL); if (sh && !sh.hidden) { sheet(''); return; } back(); }
    function onKey(e) { if (!EL) return; if (e.key === 'Escape') { if (!$('#gs-sheet', EL).hidden) { sheet(''); return; } if (D.fullscreenElement) return; back(); } }
    function go(v, a, root) { stopSay(); vStop(); if (VIEW && !root) NAV.push(VIEW); VIEW = { v, a: a || {} }; paint(true); }
    function back() { stopSay(); vStop(); if (NAV.length) { VIEW = NAV.pop(); paint(true); } else close(); }
    function head(t, s) { const a = $('#gs-title', EL), b = $('#gs-sub', EL); if (a) a.textContent = t; if (b) b.textContent = s || ''; }
    function flag() { const f = $('#gs-flag', EL); if (!f) return; const l = LG(S.lang); f.innerHTML = l ? '<b>' + l.f + '</b><span>' + esc(l.nn) + '</span>' : '<b>🇬🇧</b><span>English</span>'; }
    async function paint(top) {
        if (!EL || !VIEW) return;
        const tok = ++PTOK, m = $('#gs-main', EL), f = V[VIEW.v];
        TS = []; TTok++;
        let html;
        try {
            html = f ? f(VIEW.a) : '';
            if (html && typeof html.then === 'function') { m.innerHTML = '<div class="gs-wrap"><div class="gs-load"><i></i><i></i><i></i></div></div>'; html = await html; }
        } catch (e) {
            html = '<div class="gs-wrap"><div class="gs-empty"><i class="fa-solid fa-wifi"></i><b>Could not load this page</b><p>Check your internet connection and try again.</p><button type="button" class="gs-btn" data-a="retry">Try again</button></div></div>';
        }
        if (tok !== PTOK || !EL) return;
        m.innerHTML = html; if (top) m.scrollTop = 0;
        const af = A[VIEW.v]; if (af) af(VIEW.a);
        reveal(m);
        applyTr();
    }

    /* cards glide in as they scroll into view */
    let RIO = null;
    const RVSEL = '.gs-card,.gs-use,.gs-cmpi,.gs-form,.gs-exr,.gs-mk,.gs-qv>div,.gs-h2,.gs-row,.gs-cat,.gs-tw,.gs-sig,.gs-np,.gs-vcta.wide,.gs-chk,.gs-mkp';
    function reveal(root) {
        if (REDUCED || !root || !('IntersectionObserver' in W)) return;
        if (RIO) RIO.disconnect();
        RIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); RIO.unobserve(e.target); } }), { root: $('#gs-main', EL), rootMargin: '0px 0px -6% 0px' });
        let k = 0, last = null;
        $$(RVSEL, root).forEach((el) => { if (el.closest('.gsv,.gs-qc,#gs-qz')) return; if (el.parentNode !== last) { last = el.parentNode; k = 0; } el.classList.add('gs-rv'); el.style.setProperty('--rd', Math.min(k++, 6) * 55 + 'ms'); RIO.observe(el); });
    }

    /* ---------- views ---------- */
    const V = {}, A = {};
    const ring = (pct, sz, col) => { const r = 15.5, c = 2 * Math.PI * r; return '<svg class="gs-ring" width="' + sz + '" height="' + sz + '" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3.2"/><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="' + (col || '#a78bfa') + '" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + (c * pct / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg>'; };
    function row(t) {
        const p = pOf(t.id), st = mastered(t.id) ? '<span class="gs-st ok"><i class="fa-solid fa-circle-check"></i>' + p.b + '%</span>' : p.b != null ? '<span class="gs-st mid">' + p.b + '%</span>' : p.s ? '<span class="gs-st seen">Opened</span>' : '';
        return '<button type="button" class="gs-row" data-a="topic" data-id="' + esc(t.id) + '" style="--c:' + cm(t.cat).c + '"><span class="gs-ri"><i class="fa-solid ' + cm(t.cat).i + '"></i></span><span class="gs-rt"><b>' + esc(t.title) + '</b><small>' + esc(t.sum) + '</small></span><span class="gs-rr">' + lvTag(t.level) + st + '</span></button>';
    }
    V.home = () => idx().then((I) => {
        head('Grammar', I.length + ' topics · A1 to C2');
        const done = I.filter((t) => mastered(t.id)).length, pct = Math.round(done / I.length * 100);
        const last = meta(LSg('gs_last', '')), lv = S.lv;
        const inLv = (t) => lv === 'all' || t.level === lv;
        const weak = I.filter((t) => pOf(t.id).b != null && pOf(t.id).b < 80);
        const favs = I.filter((t) => FAV.has(t.id));
        let h = '<div class="gs-wrap">';
        h += '<section class="gs-hero"><div class="gs-hl"><span class="gs-eyb"><i class="fa-solid fa-graduation-cap"></i> LunaRise Grammar</span><h1>Every English grammar rule, explained like a great teacher</h1>' +
            '<p>Lessons, formulas, 20 examples, 20 common mistakes, a quiz and a video lesson for every topic.</p>' +
            (last ? '<button type="button" class="gs-btn gs-pri" data-a="topic" data-id="' + esc(last.id) + '"><i class="fa-solid fa-play"></i> Continue: ' + esc(last.title) + '</button>' : '<button type="button" class="gs-btn gs-pri" data-a="topic" data-id="' + esc(I[0].id) + '"><i class="fa-solid fa-play"></i> Start with ' + esc(I[0].title) + '</button>') +
            '</div><div class="gs-hr">' + ring(pct, 92) + '<div class="gs-hrn"><b>' + done + '</b><small>of ' + I.length + '<br>mastered</small></div></div></section>';
        h += '<div class="gs-search"><i class="fa-solid fa-magnifying-glass"></i><input id="gs-q" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="Find any grammar: present perfect, if, who or whom…" aria-label="Search grammar" value="' + esc(S.q) + '"><button type="button" class="gs-x0" data-a="qclear" aria-label="Clear search"' + (S.q ? '' : ' hidden') + '><i class="fa-solid fa-xmark"></i></button></div>';
        h += '<div id="gs-res"></div><div id="gs-home"' + (S.q ? ' hidden' : '') + '>';
        h += '<div class="gs-chips" role="tablist" aria-label="Level">' + ['all'].concat(LVS).map((l) => '<button type="button" role="tab" class="gs-chip' + (lv === l ? ' on' : '') + '" aria-selected="' + (lv === l) + '" data-a="lv" data-v="' + l + '"' + (l !== 'all' ? ' style="--c:' + LVC[l] + '"' : '') + '>' + (l === 'all' ? 'All levels' : l + ' <small>' + LVN[l] + '</small>') + '</button>').join('') + '</div>';
        h += '<div class="gs-tools"><button type="button" class="gs-tool" data-a="test"><span style="--c:#f59e0b"><i class="fa-solid fa-bolt"></i></span><b>Mixed test</b><small>Questions from many topics</small></button>' +
            '<button type="button" class="gs-tool" data-a="list" data-k="weak"><span style="--c:#f43f5e"><i class="fa-solid fa-bullseye"></i></span><b>Needs practice</b><small>' + weak.length + ' topic' + (weak.length === 1 ? '' : 's') + ' under 80%</small></button>' +
            '<button type="button" class="gs-tool" data-a="list" data-k="fav"><span style="--c:#facc15"><i class="fa-solid fa-star"></i></span><b>Saved</b><small>' + favs.length + ' topic' + (favs.length === 1 ? '' : 's') + '</small></button></div>';
        h += '<h2 class="gs-h2">Topics by area</h2><div class="gs-cats">';
        CATS.forEach((c) => {
            const ts = I.filter((t) => t.cat === c[0] && inLv(t)); if (!ts.length) return;
            const d = ts.filter((t) => mastered(t.id)).length;
            h += '<button type="button" class="gs-cat" data-a="cat" data-c="' + esc(c[0]) + '" style="--c:' + c[2] + '"><span class="gs-ci"><i class="fa-solid ' + c[1] + '"></i></span><b>' + esc(c[0]) + '</b><small>' + ts.length + ' topics' + (d ? ' · ' + d + ' mastered' : '') + '</small><span class="gs-cb"><i style="width:' + Math.round(d / ts.length * 100) + '%"></i></span></button>';
        });
        h += '</div></div></div>';
        return h;
    });
    A.home = () => { if (S.q) search(S.q); };
    function scoreT(t, q, toks) {
        const ti = t.title.toLowerCase(); let s = 0;
        if (ti === q) s += 100; if (ti.startsWith(q)) s += 40; if (ti.includes(q)) s += 25;
        toks.forEach((w) => { if (new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(ti)) s += 12; else if (t.k.includes(w)) s += 4; else s -= 6; });
        return s;
    }
    const SYN = { 'if': 'conditional', 'will': 'future simple will', 'passive voice': 'passive', 'tense': 'tenses', 'articles': 'a an the article', 'modal': 'modals', 'reported': 'reported speech', 'indirect speech': 'reported speech', 'gerund': '-ing verb', 'infinitive': 'to-infinitive', 'tag': 'question tags', 'perfect': 'perfect' };
    function search(q) {
        const box = $('#gs-res', EL), home = $('#gs-home', EL), x = $('[data-a="qclear"]', EL); if (!box) return;
        q = String(q || '').toLowerCase().trim(); S.q = q; if (x) x.hidden = !q;
        if (!q) { box.innerHTML = ''; if (home) home.hidden = false; return; }
        if (home) home.hidden = true;
        const qq = (SYN[q] ? q + ' ' + SYN[q] : q), toks = qq.split(/[^a-z0-9'-]+/).filter((w) => w.length > 1 || /^[a-z]$/.test(w) && q.length === 1);
        const r = IDX.map((t) => ({ t, s: scoreT(t, q, toks) })).filter((o) => o.s > 0).sort((a, b) => b.s - a.s).slice(0, 30);
        box.innerHTML = r.length ? '<h2 class="gs-h2">' + r.length + ' result' + (r.length === 1 ? '' : 's') + '</h2><div class="gs-list">' + r.map((o) => row(o.t)).join('') + '</div>'
            : '<div class="gs-empty"><i class="fa-solid fa-magnifying-glass"></i><b>Nothing found for “' + esc(q) + '”</b><p>Try a shorter word: “perfect”, “passive”, “if”, “article”.</p></div>';
    }
    V.cat = (a) => idx().then((I) => {
        const c = cm(a.c), ts = I.filter((t) => t.cat === a.c && (S.lv === 'all' || t.level === S.lv));
        head(a.c, ts.length + ' topics' + (S.lv !== 'all' ? ' · ' + S.lv : ''));
        return '<div class="gs-wrap"><section class="gs-band" style="--c:' + c.c + '"><span class="gs-ci big"><i class="fa-solid ' + c.i + '"></i></span><div><h1>' + esc(a.c) + '</h1><p>' + ts.filter((t) => mastered(t.id)).length + ' of ' + ts.length + ' mastered</p></div></section><div class="gs-list">' + ts.map(row).join('') + '</div></div>';
    });
    V.list = (a) => idx().then((I) => {
        const fav = a.k === 'fav', ts = fav ? I.filter((t) => FAV.has(t.id)) : I.filter((t) => pOf(t.id).b != null && pOf(t.id).b < 80).sort((x, y) => pOf(x.id).b - pOf(y.id).b);
        head(fav ? 'Saved topics' : 'Needs practice', ts.length + ' topics');
        if (!ts.length) return '<div class="gs-wrap"><div class="gs-empty"><i class="fa-solid ' + (fav ? 'fa-star' : 'fa-bullseye') + '"></i><b>' + (fav ? 'No saved topics yet' : 'Nothing to fix yet') + '</b><p>' + (fav ? 'Tap the star on any topic to keep it here.' : 'Topics where your quiz score is under 80% will appear here.') + '</p></div></div>';
        return '<div class="gs-wrap"><div class="gs-list">' + ts.map(row).join('') + '</div></div>';
    });

    /* ----- a topic ----- */
    const TABS = [['lesson', 'Lesson', 'fa-chalkboard-user'], ['formula', 'Formula', 'fa-square-root-variable'], ['examples', 'Examples', 'fa-list'], ['mistakes', 'Mistakes', 'fa-triangle-exclamation'], ['quiz', 'Quiz', 'fa-circle-check'], ['video', 'Video', 'fa-circle-play']];
    V.topic = (a) => Promise.all([idx(), topic(a.id)]).then(([, t]) => {
        const mt = meta(a.id) || t, c = cm(t.cat), tab = a.tab || 'lesson';
        P[t.id] = Object.assign({}, P[t.id], { s: Date.now() }); saveP(); LSs('gs_last', t.id);
        head(t.title, t.level + ' · ' + t.cat);
        let h = '<div class="gs-wrap gs-tp" style="--c:' + c.c + '">';
        h += '<section class="gs-thero"><div class="gs-tm">' + lvTag(t.level) + '<span class="gs-tc"><i class="fa-solid ' + c.i + '"></i>' + esc(t.cat) + '</span><button type="button" class="gs-fav' + (FAV.has(t.id) ? ' on' : '') + '" data-a="fav" aria-pressed="' + FAV.has(t.id) + '" aria-label="Save topic"><i class="fa-' + (FAV.has(t.id) ? 'solid' : 'regular') + ' fa-star"></i></button></div>' +
            '<h1>' + esc(t.title) + '</h1>' + X(t.summary, 'gs-sum') + heroStats(t) +
            '<button type="button" class="gs-vcta" data-a="tab" data-t="video"><span><i class="fa-solid fa-play"></i></span><b>Watch the video lesson</b><small>' + vLen(t) + ' · voice & captions</small></button><i class="gs-blob" aria-hidden="true"></i><i class="gs-blob b2" aria-hidden="true"></i></section>';
        h += '<nav class="gs-tabs" role="tablist" aria-label="Lesson parts">' + TABS.map((x) => '<button type="button" role="tab" class="gs-tab' + (tab === x[0] ? ' on' : '') + '" aria-selected="' + (tab === x[0]) + '" data-a="tab" data-t="' + x[0] + '"><i class="fa-solid ' + x[2] + '"></i><span>' + x[1] + '</span></button>').join('') + '</nav>';
        h += '<div class="gs-pane" id="gs-pane">' + (T[tab] || T.lesson)(t, a) + '</div>';
        h += nextPrev(mt) + '</div>';
        return h;
    });
    function heroStats(t) {
        const p = pOf(t.id), best = p.b != null ? p.b : null, col = best == null ? '#64748b' : best >= 80 ? '#22c55e' : best >= 50 ? '#f59e0b' : '#f43f5e';
        const st = [['fa-book-open', 'Lesson', true], ['fa-circle-play', 'Video', !!p.v], ['fa-circle-check', 'Quiz', best != null && best >= 80]];
        return '<div class="gs-hs"><div class="gs-hring">' + ring(best || 0, 54, col) + '<b>' + (best == null ? '–' : best + '%') + '</b></div><div class="gs-hsd"><small>Your progress</small><div class="gs-hst">' +
            st.map((x) => '<span class="' + (x[2] ? 'ok' : '') + '"><i class="fa-solid ' + (x[2] ? 'fa-check' : x[0]) + '"></i>' + x[1] + '</span>').join('') + '</div></div>' +
            '<div class="gs-hnum"><span><b>20</b>examples</span><span><b>' + t.mistakes.length + '</b>mistakes</span><span><b>' + t.quiz.length + '</b>questions</span></div></div>';
    }
    A.topic = (a) => { const tb = $('.gs-tab.on', EL); if (tb && tb.scrollIntoView) tb.scrollIntoView({ block: 'nearest', inline: 'center' }); if (a.tab === 'quiz') TA.quiz(); if (a.tab === 'video') TA.video(); };
    function nextPrev(t) {
        if (!IDX) return ''; const i = IDX.findIndex((x) => x.id === t.id); const p = IDX[i - 1], n = IDX[i + 1];
        return '<div class="gs-np">' + (p ? '<button type="button" class="gs-npb" data-a="topic" data-id="' + esc(p.id) + '" data-r="1"><i class="fa-solid fa-arrow-left"></i><span><small>Previous</small>' + esc(p.title) + '</span></button>' : '<span></span>') +
            (n ? '<button type="button" class="gs-npb nx" data-a="topic" data-id="' + esc(n.id) + '" data-r="1"><span><small>Next topic</small>' + esc(n.title) + '</span><i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div>';
    }
    const T = {}, TA = {};
    T.lesson = (t) => {
        const f0 = t.forms[0], sg = (t.signals || []).slice(0, 5);
        let h = '<div class="gs-qv"><div class="gs-qvf"><small><i class="fa-solid fa-square-root-variable"></i> The formula</small><div class="gs-fx">' + fchips(f0.f) + '</div>' + sayLine(f0.e) + '</div>' +
            '<div class="gs-qvm"><small><i class="fa-solid fa-brain"></i> Remember it</small>' + X(t.video.mnemonic, 'gs-qvt', 'b') + '</div>' +
            (sg.length ? '<div class="gs-qvs"><small><i class="fa-solid fa-signs-post"></i> Signal words</small><div class="gs-sig">' + sg.map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>' : '') + '</div>';
        h += '<div class="gs-card gs-teach"><div class="gs-teacher"><span class="gs-av"><i class="fa-solid fa-chalkboard-user"></i></span><div><b>Luna</b><small>Your grammar teacher</small></div><button type="button" class="gs-btn gs-sm" data-a="read" aria-label="Listen to the lesson"><i class="fa-solid fa-volume-high"></i> Listen</button></div>';
        h += t.teacher.map((p, i) => X(p, 'gs-par', 'p').replace('<p ', '<p data-pi="' + i + '" ')).join('') + '</div>';
        h += '<h2 class="gs-h2">When do we use it?</h2><div class="gs-uses">' + t.uses.map((u, i) => '<div class="gs-use"><span class="gs-n">' + (i + 1) + '</span><div>' + X(u.t, 'gs-ut', 'b') + X(u.d, 'gs-ud') + sayLine(u.e) + '</div></div>').join('') + '</div>';
        if (t.compare && t.compare.length) h += '<h2 class="gs-h2">Compare</h2><div class="gs-cmp">' + t.compare.map((c) => '<div class="gs-cmpi"><div class="gs-cmpab"><div>' + sayLine(c.a) + '</div><div>' + sayLine(c.b) + '</div></div>' + X(c.n, 'gs-cmpn') + '</div>').join('') + '</div>';
        h += '<h2 class="gs-h2">Teacher’s tips</h2><div class="gs-card">' + t.tips.map((x) => '<div class="gs-tip"><i class="fa-solid fa-lightbulb"></i>' + X(x, '', 'div') + '</div>').join('') + '</div>';
        h += '<h2 class="gs-h2">Top 3 traps</h2><div class="gs-mkp">' + t.mistakes.slice(0, 3).map((m) => '<div class="gs-mkpi"><div class="gs-mkw"><i class="fa-solid fa-xmark"></i><s>' + esc(m.w) + '</s></div><div class="gs-mkr"><i class="fa-solid fa-check"></i>' + X(m.r, '', 'span') + '</div></div>').join('') +
            '<button type="button" class="gs-link" data-a="tab" data-t="mistakes">See all ' + t.mistakes.length + ' mistakes <i class="fa-solid fa-arrow-right"></i></button></div>';
        h += '<h2 class="gs-h2">Check yourself</h2><div class="gs-chk" id="gs-chk" aria-live="polite">' + miniQ(t, null) + '</div>';
        h += '<button type="button" class="gs-vcta wide" data-a="tab" data-t="video"><span><i class="fa-solid fa-play"></i></span><b>Now watch the video lesson</b><small>The story, the formula and the trick to remember it</small></button>';
        return h;
    };
    function miniQ(t, ans) {
        const q = t.quiz[0];
        return X(q.q.replace(/_{2,}/g, '_____'), 'gs-qq sm') + '<div class="gs-opts">' + q.o.map((o, i) => '<button type="button" class="gs-opt' + (ans == null ? '' : i === q.a ? ' ok' : i === ans ? ' no' : ' dim') + '" data-a="mini" data-o="' + i + '"' + (ans != null ? ' disabled' : '') + '><span>' + 'ABCD'[i] + '</span>' + esc(o) + '</button>').join('') + '</div>' +
            (ans == null ? '' : '<div class="gs-why ' + (ans === q.a ? 'ok' : 'no') + '"><b>' + (ans === q.a ? '<i class="fa-solid fa-circle-check"></i> Correct!' : '<i class="fa-solid fa-circle-xmark"></i> The answer is: ' + esc(q.o[q.a])) + '</b>' + X(q.why, '') + '</div><button type="button" class="gs-btn gs-pri gs-wide" data-a="tab" data-t="quiz">Take the full quiz · ' + t.quiz.length + ' questions <i class="fa-solid fa-arrow-right"></i></button>');
    }
    const sayBtn = (text) => '<button type="button" class="gs-say" data-a="say" data-s="' + esc(text) + '" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button>';
    const sayLine = (text, cls) => '<div class="gs-ex ' + (cls || '') + '">' + sayBtn(text) + X(text, 'gs-ext', 'span') + '</div>';
    const fchips = (f) => String(f).split(/\s\+\s/).map((p) => '<span class="gs-fc">' + esc(p) + '</span>').join('<i class="gs-plus">+</i>');
    const FK = { '+': ['Positive', '#22c55e', 'fa-plus'], '-': ['Negative', '#f43f5e', 'fa-minus'], '?': ['Question', '#38bdf8', 'fa-question'] };
    T.formula = (t) => {
        let h = '<div class="gs-forms">' + t.forms.map((f) => { const k = FK[f.k] || FK['+']; return '<div class="gs-form" style="--k:' + k[1] + '"><div class="gs-fk"><span><i class="fa-solid ' + k[2] + '"></i></span><b>' + k[0] + '</b></div><div class="gs-fx">' + fchips(f.f) + '</div>' + sayLine(f.e, 'gs-fe') + '</div>'; }).join('') + '</div>';
        if (t.table && t.table.rows && t.table.rows.length) h += '<h2 class="gs-h2">At a glance</h2><div class="gs-tw"><table class="gs-tbl"><thead><tr>' + t.table.head.map((x) => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + t.table.rows.map((r) => '<tr>' + r.map((x, i) => i ? '<td>' + esc(x) + '</td>' : '<th scope="row">' + esc(x) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
        if (t.signals && t.signals.length) h += '<h2 class="gs-h2">Signal words</h2><div class="gs-sig">' + t.signals.map((s) => '<span>' + esc(s) + '</span>').join('') + '</div>';
        return h;
    };
    T.examples = (t, a) => {
        const f = a.ex || 'all', E = t.examples, list = [];
        if (f === 'all' || f === 'pos') E.pos.forEach((x) => list.push(['+', x])); if (f === 'all' || f === 'neg') E.neg.forEach((x) => list.push(['-', x])); if (f === 'all' || f === 'q') E.q.forEach((x) => list.push(['?', x]));
        const seg = [['all', 'All 20'], ['pos', '+ ' + E.pos.length], ['neg', '− ' + E.neg.length], ['q', '? ' + E.q.length]];
        return '<div class="gs-seg" role="tablist" aria-label="Sentence type">' + seg.map((s) => '<button type="button" role="tab" class="' + (f === s[0] ? 'on' : '') + '" aria-selected="' + (f === s[0]) + '" data-a="exf" data-f="' + s[0] + '">' + s[1] + '</button>').join('') + '</div>' +
            '<div class="gs-exs">' + list.map((x, i) => '<div class="gs-exr" style="--k:' + FK[x[0]][1] + '"><span class="gs-exn">' + (i + 1) + '</span><span class="gs-exk">' + (x[0] === '-' ? '−' : x[0]) + '</span>' + sayLine(x[1]) + '</div>').join('') + '</div>' +
            '<button type="button" class="gs-btn gs-wide" data-a="readex"><i class="fa-solid fa-headphones"></i> Listen to all examples</button>';
    };
    T.mistakes = (t) => '<p class="gs-lead">The 20 mistakes learners make most often — and how to fix them.</p><div class="gs-mks">' + t.mistakes.map((m, i) => '<div class="gs-mk"><span class="gs-mkn">' + (i + 1) + '</span><div class="gs-mkw"><i class="fa-solid fa-xmark"></i><s>' + esc(m.w) + '</s></div><div class="gs-mkr"><i class="fa-solid fa-check"></i>' + X(m.r, '', 'span') + sayBtn(m.r) + '</div>' + X(m.why, 'gs-mky') + '</div>').join('') + '</div>';

    /* ----- quiz (one topic) and mixed tests ----- */
    let QZ = null;
    function makeQ(items) { return items.map((q) => { const o = q.o.map((t, i) => ({ t, ok: i === q.a })); return { q: q.q, o: shuffle(o), why: q.why, tid: q.tid, tt: q.tt }; }); }
    T.quiz = (t) => { if (!QZ || QZ.id !== t.id) QZ = { id: t.id, mode: 'topic', list: makeQ(shuffle(t.quiz)), i: 0, ok: 0, wrong: [], ans: null }; return '<div id="gs-qz"></div>'; };
    TA.quiz = () => qPaint();
    function qPaint() {
        const box = $('#gs-qz', EL) || $('#gs-qx', EL); if (!box || !QZ) return;
        if (QZ.i >= QZ.list.length) { box.innerHTML = qEnd(); applyTr(); return; }
        const q = QZ.list[QZ.i], n = QZ.list.length, ans = QZ.ans;
        let h = '<div class="gs-qhd"><span>Question ' + (QZ.i + 1) + ' of ' + n + '</span><span class="gs-qsc"><i class="fa-solid fa-circle-check"></i> ' + QZ.ok + '</span></div><div class="gs-qbar"><i style="width:' + (QZ.i / n * 100) + '%"></i></div>';
        h += '<div class="gs-card gs-qc">' + (q.tt ? '<span class="gs-qt">' + esc(q.tt) + '</span>' : '') + X(q.q.replace(/_{2,}/g, '_____'), 'gs-qq') + '<div class="gs-opts">' + q.o.map((o, i) => {
            let c = ''; if (ans != null) { if (o.ok) c = ' ok'; else if (i === ans) c = ' no'; else c = ' dim'; }
            return '<button type="button" class="gs-opt' + c + '" data-a="qopt" data-o="' + i + '"' + (ans != null ? ' disabled' : '') + '><span>' + 'ABCD'[i] + '</span>' + esc(o.t) + '</button>';
        }).join('') + '</div>';
        if (ans != null) { const good = q.o[ans].ok; h += '<div class="gs-why ' + (good ? 'ok' : 'no') + '"><b>' + (good ? '<i class="fa-solid fa-circle-check"></i> Correct!' : '<i class="fa-solid fa-circle-xmark"></i> Not quite. The answer is: ' + esc(q.o.find((o) => o.ok).t)) + '</b>' + X(q.why, '') + '</div><button type="button" class="gs-btn gs-pri gs-wide" data-a="qnext">' + (QZ.i + 1 < n ? 'Next question <i class="fa-solid fa-arrow-right"></i>' : 'See my result <i class="fa-solid fa-flag-checkered"></i>') + '</button>'; }
        h += '</div>';
        box.innerHTML = h; applyTr();
    }
    function qEnd() {
        const n = QZ.list.length, pct = Math.round(QZ.ok / n * 100), col = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#f43f5e';
        const msg = pct === 100 ? 'Perfect score! You have mastered this.' : pct >= 80 ? 'Excellent work — this topic is mastered.' : pct >= 50 ? 'Good effort. Review the mistakes and try again.' : 'Let’s go back to the lesson and try again.';
        let h = '<div class="gs-card gs-res"><div class="gs-rring">' + ring(pct, 120, col) + '<div><b>' + pct + '%</b><small>' + QZ.ok + ' / ' + n + '</small></div></div><h2>' + msg + '</h2>';
        if (QZ.mode === 'topic' && P[QZ.id] && P[QZ.id].b != null) h += '<p class="gs-muted">Your best: ' + P[QZ.id].b + '%</p>';
        h += '<div class="gs-resb">' + (QZ.wrong.length ? '<button type="button" class="gs-btn" data-a="qretrywrong"><i class="fa-solid fa-rotate-left"></i> Retry my ' + QZ.wrong.length + ' mistakes</button>' : '') + '<button type="button" class="gs-btn gs-pri" data-a="qretry"><i class="fa-solid fa-shuffle"></i> New attempt</button></div></div>';
        if (QZ.wrong.length) h += '<h2 class="gs-h2">Review</h2><div class="gs-mks">' + QZ.wrong.map((q) => '<div class="gs-mk">' + (q.tt ? '<span class="gs-qt">' + esc(q.tt) + '</span>' : '') + X(q.q, 'gs-qq sm') + '<div class="gs-mkr"><i class="fa-solid fa-check"></i><span>' + esc(q.o.find((o) => o.ok).t) + '</span></div>' + X(q.why, 'gs-mky') + (q.tid && QZ.mode !== 'topic' ? '<button type="button" class="gs-link" data-a="topic" data-id="' + esc(q.tid) + '">Study this topic <i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div>').join('') + '</div>';
        return h;
    }
    function qDone() {
        const n = QZ.list.length, pct = Math.round(QZ.ok / n * 100);
        if (QZ.mode === 'topic' && !QZ.retry) {
            const p = P[QZ.id] = Object.assign({}, P[QZ.id]); p.n = (p.n || 0) + 1; p.b = Math.max(p.b || 0, pct); saveP();
            try { const m = meta(QZ.id); if (m && m.old && m.old.length) { const sc = LSg('lunarise_grammar_scores', {}); m.old.forEach((o) => { sc[o] = Math.max(Number(sc[o]) || 0, pct); }); LSs('lunarise_grammar_scores', sc); } } catch (e) { }
        }
        if (n >= 10 && pct >= 40) try { W.LRXP && W.LRXP.earn('grammar'); } catch (e) { }
        if (pct >= 80) burst();
    }
    function burst() {
        if (REDUCED || !EL) return; const b = D.createElement('div'); b.className = 'gs-burst'; b.setAttribute('aria-hidden', 'true');
        b.innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="--x:' + (Math.random() * 2 - 1).toFixed(2) + ';--y:' + (Math.random() * -1 - .2).toFixed(2) + ';--d:' + (i * 18) + 'ms;--h:' + Math.floor(Math.random() * 360) + '"></i>').join('');
        EL.appendChild(b); setTimeout(() => b.remove(), 1600);
    }
    V.test = () => idx().then((I) => {
        head('Mixed test', 'Questions from many topics');
        const a = VIEW.a; a.lv = a.lv || (S.lv === 'all' ? 'all' : S.lv); a.n = a.n || 20; a.cat = a.cat || 'all';
        const pool = I.filter((t) => (a.lv === 'all' || t.level === a.lv) && (a.cat === 'all' || t.cat === a.cat));
        return '<div class="gs-wrap"><section class="gs-band" style="--c:#f59e0b"><span class="gs-ci big"><i class="fa-solid fa-bolt"></i></span><div><h1>Mixed grammar test</h1><p>Every question comes from a different topic. At the end you see which topics to study.</p></div></section>' +
            '<h2 class="gs-h2">Level</h2><div class="gs-chips wrap">' + ['all'].concat(LVS).map((l) => '<button type="button" class="gs-chip' + (a.lv === l ? ' on' : '') + '" data-a="tset" data-k="lv" data-v="' + l + '"' + (l !== 'all' ? ' style="--c:' + LVC[l] + '"' : '') + '>' + (l === 'all' ? 'All levels' : l) + '</button>').join('') + '</div>' +
            '<h2 class="gs-h2">Area</h2><div class="gs-chips wrap"><button type="button" class="gs-chip' + (a.cat === 'all' ? ' on' : '') + '" data-a="tset" data-k="cat" data-v="all">All areas</button>' + CATS.map((c) => '<button type="button" class="gs-chip' + (a.cat === c[0] ? ' on' : '') + '" data-a="tset" data-k="cat" data-v="' + esc(c[0]) + '" style="--c:' + c[2] + '">' + esc(c[0]) + '</button>').join('') + '</div>' +
            '<h2 class="gs-h2">Questions</h2><div class="gs-chips wrap">' + [10, 20, 30].map((n) => '<button type="button" class="gs-chip' + (a.n === n ? ' on' : '') + '" data-a="tset" data-k="n" data-v="' + n + '">' + n + ' questions</button>').join('') + '</div>' +
            '<button type="button" class="gs-btn gs-pri gs-wide" data-a="tstart"' + (pool.length ? '' : ' disabled') + '><i class="fa-solid fa-play"></i> Start · ' + pool.length + ' topics in the mix</button></div>';
    });
    V.run = () => { head(QZ && QZ.title || 'Test', QZ ? QZ.list.length + ' questions' : ''); return '<div class="gs-wrap"><div id="gs-qx"></div></div>'; };
    A.run = () => qPaint();
    async function startMix() {
        const a = VIEW.a, I = await idx();
        const pool = shuffle(I.filter((t) => (a.lv === 'all' || t.level === a.lv) && (a.cat === 'all' || t.cat === a.cat)));
        if (!pool.length) return;
        const btn = $('[data-a="tstart"]', EL); if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing questions…'; }
        const pick = []; let k = 0;
        while (pick.length < a.n && k < pool.length * 3) { pick.push(pool[k % pool.length]); k++; }
        const ts = await Promise.all(pick.map((t) => topic(t.id).catch(() => null)));
        const used = {}, items = [];
        ts.forEach((t, i) => { if (!t) return; const qs = t.quiz.filter((q, j) => !used[t.id + j]); if (!qs.length) return; const j = t.quiz.indexOf(qs[Math.floor(Math.random() * qs.length)]); used[t.id + j] = 1; items.push(Object.assign({}, t.quiz[j], { tid: t.id, tt: t.title })); });
        if (!items.length) { toast('Could not load the questions. Check your connection.'); if (btn) { btn.disabled = false; btn.textContent = 'Try again'; } return; }
        QZ = { id: 'mix', mode: 'mix', title: 'Mixed test' + (a.lv !== 'all' ? ' · ' + a.lv : ''), list: makeQ(shuffle(items)), i: 0, ok: 0, wrong: [], ans: null };
        if (!EL || !VIEW || VIEW.v !== 'test') return;
        go('run', {});
    }

    /* ----- the video lesson -----
       Every topic has its own lesson film: a story, the big idea (a timeline for tenses), when to use it, the formula,
       a sentence changing shape (+ / − / ?), real examples, the classic mistakes, a memory trick and a quick check.
       The voice is a real recorded teacher (gr/a/<id>.mp3, timed by gr/v/<id>.json); without it the device voice reads it. */
    const VSAY = (t) => String(t).replace(/_{2,}/g, ' blank ').replace(/…/g, '...').replace(/—/g, ', ').replace(/\//g, ' or ').replace(/\s+/g, ' ').trim();
    function vTimeline(title) {
        const s = String(title).toLowerCase();
        if (s.includes('future perfect continuous')) return { k: 'span', from: .5, to: .85, lab: 'until then, still going' };
        if (s.includes('future perfect')) return { k: 'done', at: .82, lab: 'finished before a future point' };
        if (s.includes('future continuous')) return { k: 'wave', from: .66, to: .86, lab: 'in progress at a future time' };
        if (s.includes('past perfect continuous')) return { k: 'span', from: .08, to: .3, lab: 'going on up to a past point' };
        if (s.includes('past perfect')) return { k: 'two', a: .12, b: .3, lab: 'the earlier past' };
        if (s.includes('present perfect continuous') || s.includes('present perfect simple vs continuous')) return { k: 'span', from: .2, to: .5, lab: 'started before, still going now' };
        if (s.includes('present perfect')) return { k: 'arc', from: .22, to: .5, lab: 'past action, result now' };
        if (s.includes('past continuous')) return { k: 'wave', from: .12, to: .32, lab: 'in progress in the past' };
        if (s.includes('used to') || s.includes('would for past')) return { k: 'dots', from: .06, to: .34, lab: 'repeated in the past, not now' };
        if (s.includes('past simple') || s.includes('narrative')) return { k: 'point', at: .22, lab: 'finished in the past' };
        if (s.includes('present continuous') && s.includes('future')) return { k: 'point', at: .75, lab: 'a fixed plan' };
        if (s.includes('present continuous')) return { k: 'wave', from: .44, to: .56, lab: 'happening around now' };
        if (s.includes('present simple') && s.includes('timetable')) return { k: 'dots', from: .6, to: .92, lab: 'a timetable' };
        if (s.includes('present simple')) return { k: 'dots', from: .08, to: .92, lab: 'always, usually, every day' };
        if (s.includes('going to') || s.includes('will') || s.includes('future') || s.includes('about to')) return { k: 'point', at: .78, lab: 'the future' };
        return null;
    }
    /* the same script the recording was made from: line for line, in the same order */
    function vScript(t) {
        const v = t.video || {}, E = t.examples, S = [];
        const sc = (k, d, lines, ttl) => S.push({ k, d, lines, ttl });
        sc('intro', {}, [{ t: "Hello! I'm Luna, and today we're learning " + String(t.title).replace(/\//g, ' or ') + '.', s: 0 }, { t: v.hook, s: 1 }], 'Intro');
        const st = sentences(v.story);
        sc('story', { s: st }, [{ t: 'Let me tell you a little story.', s: 0 }].concat(st.map((x, i) => ({ t: x, s: i + 1 }))), 'Story');
        sc('idea', { tl: (t.cat === 'Tenses' || t.cat === 'Future') ? vTimeline(t.title) : null }, [{ t: 'So here is the big idea.', s: 0 }, { t: t.summary, s: 1 }], 'Big idea');
        const us = t.uses.slice(0, 4), ORD = ['First', 'Second', 'Third', 'Fourth'];
        sc('uses', { u: us }, [{ t: 'When do we use it?', s: 0 }].concat(us.map((u, i) => ({ t: ORD[i] + ': ' + u.t + '. For example: ' + u.e, s: i + 1 }))), 'When');
        const NM = { '+': 'the positive', '-': 'the negative', '?': 'the question' };
        sc('form', { f: t.forms }, [{ t: 'Now, the formula. Watch how the sentence is built.', s: 0 }].concat(t.forms.map((x, i) => ({ t: 'Here is ' + (NM[x.k] || 'the positive') + ' form. For example: ' + x.e, s: i + 1 }))), 'Formula');
        const tr = [E.pos[0], E.neg[0], E.q[0]];
        sc('morph', { x: tr }, [{ t: 'Listen to how one idea changes shape.', s: 0 }, { t: 'Positive. ' + tr[0], s: 1 }, { t: 'Negative. ' + tr[1], s: 2 }, { t: 'And a question. ' + tr[2], s: 3 }], '+ − ?');
        const ex = [E.pos[1], E.pos[2], E.neg[1], E.q[1]];
        sc('ex', { x: ex }, [{ t: 'Here are some more real examples. Say them with me.', s: 0 }].concat(ex.map((x, i) => ({ t: x, s: i + 1 }))), 'Examples');
        const mk = t.mistakes.slice(0, 3), ml = [{ t: 'Careful now! These are the mistakes learners make most often.', s: 0 }];
        mk.forEach((m, i) => { ml.push({ t: 'Not: ' + m.w, s: 2 * i + 1 }); ml.push({ t: 'We say: ' + m.r + ' ' + m.why, s: 2 * i + 2 }); });
        sc('mk', { m: mk }, ml, 'Mistakes');
        sc('mn', {}, [{ t: 'Here is a little trick to remember it forever.', s: 0 }, { t: v.mnemonic, s: 1 }], 'Trick');
        const q = t.quiz[0];
        sc('qz', { q }, [{ t: 'Quick check! ' + q.q, s: 0 }, { t: 'Is it ' + q.o.map((o, i) => 'ABCD'[i] + ', ' + o).join('; ') + '?', s: 1 }, { t: '', s: 2, cd: 3 }, { t: 'The answer is ' + 'ABCD'[q.a] + ': ' + q.o[q.a] + '. ' + q.why, s: 3, rev: 1 }], 'Check');
        sc('out', {}, [{ t: v.outro, s: 0 }, { t: "Now try the quiz. You've got this!", s: 1 }], 'Recap');
        return S;
    }
    /* real lengths of the recorded lessons (seconds, from gr/v/<id>.json d), so the cards show the true time */
    const VDUR = {"a-an-the-full-rules":164,"a-an":140,"a-few-a-little-few-little":165,"adjective-infinitive":161,"adjective-or-adverb-good-well-hard-hardly":161,"adjective-order":169,"adjective-preposition":146,"adjectives-position-and-use":151,"advanced-grammar-for-ielts-7":204,"adverb-position":168,"adverbs-of-degree-quite-rather-pretty-fairly":163,"adverbs-of-frequency":162,"adverbs-of-manner":160,"all-both-either-neither":158,"already-still-yet":161,"and-but-or-so-because":161,"another-other-the-other-others":161,"apostrophes":156,"articles-with-institutions-school-hospital-priso":182,"articles-with-places-and-geographical-names":161,"as-as":164,"as-long-as-provided-that-on-condition-that":189,"basic-word-order":166,"be-about-to-be-due-to-be-on-the-point-of":169,"be-allowed-to":159,"be-going-to":157,"be-supposed-to":165,"be-used-to-get-used-to":162,"can-cant-for-ability":145,"capital-letters":170,"cleft-sentences-it-is-that":167,"cleft-sentences-what-i-need-is":172,"collective-nouns":165,"commas":175,"common-phrasal-verbs":158,"comparative-adjectives":166,"comparative-modifiers-much-far-a-bit":163,"compound-nouns":158,"contrast-although-despite-in-spite-of":174,"contrast-whereas-while-however":195,"could-be-able-to-for-ability":168,"countable-and-uncountable-nouns":158,"dangling-modifiers":194,"dare-and-need-as-modal-verbs":167,"deduction-in-the-past-must-have-might-have-cant":181,"deduction-in-the-present-must-might-cant":164,"defining-relative-clauses":166,"double-possessive-a-friend-of-mine":160,"each-every":154,"each-other-one-another":164,"echo-questions-and-short-responses":168,"ed-and-ing-adjectives":154,"ellipsis-and-substitution":168,"emphatic-do":171,"even-if-vs-even-though":178,"extraposition":163,"first-conditional":163,"formal-and-informal-grammar":206,"fronting":172,"future-continuous":170,"future-in-the-past-was-going-to":172,"future-perfect-continuous":195,"future-perfect":179,"future-simple-will":155,"future-time-clauses-when-as-soon-as-until":166,"generic-you-and-one":163,"get-passive":158,"getting-better-and-better":179,"gradable-and-extreme-adjectives":175,"had-better":162,"hardly-barely-scarcely":157,"have-got-has-got":143,"have-something-done":170,"hedging-may-appear-tend-to":176,"i-wish-if-only-past":171,"i-wish-if-only-present":151,"if-vs-when":163,"imperatives":146,"in-case":173,"indefinite-pronouns-someone-anything-nowhere":162,"indirect-questions":164,"infinitive-of-purpose":161,"inversion-after-negative-adverbials":179,"inversion-hardly-no-sooner-not-until-only":185,"inversion-with-so-and-such":194,"inverted-conditionals-should-were-had":178,"irregular-plural-nouns":149,"it-as-an-empty-subject":158,"its-time-past":163,"just-recently-lately":170,"leaving-out-relative-pronouns":169,"lets-verb":144,"like-love-hate-ing":145,"linking-words-and-discourse-markers":196,"make-let-have-object-verb":166,"may-might-for-possibility":153,"mixed-conditionals":191,"modal-verbs-in-reported-speech":161,"modal-verbs-review":156,"much-many-a-lot-of":149,"must-have-to":165,"mustnt-vs-dont-have-to":170,"narrative-tenses":186,"need-ing-need-to-be-done":162,"neednt-didnt-need-to-neednt-have":171,"negative-questions":165,"no-none-not-any":151,"nominalisation-in-academic-english":193,"non-defining-relative-clauses":190,"noun-clauses":160,"noun-preposition":163,"object-pronouns":143,"of-phrase-vs-possessive-s":171,"one-ones":168,"otherwise-or-else":173,"parallel-structure":175,"participle-clauses":182,"partitives-a-piece-of-a-cup-of":157,"passive-all-tenses":166,"passive-infinitives-and-gerunds":166,"passive-past-simple":164,"passive-present-simple":167,"passive-reporting-it-is-said-that":175,"passive-with-modal-verbs":167,"passive-with-two-objects":165,"past-continuous":160,"past-perfect-continuous":178,"past-perfect-vs-past-simple":175,"past-perfect":175,"past-simple-irregular-verbs":148,"past-simple-regular-verbs":151,"past-simple-vs-past-continuous":178,"perception-verbs-see-someone-do-doing":164,"perfect-and-continuous-infinitives":178,"permission-can-could-may":154,"phrasal-verbs-separable-and-inseparable":164,"plural-nouns-regular":156,"position-of-only-and-even":157,"possessive-adjectives":145,"possessive-pronouns":152,"possessive-s":146,"preposition-ing":161,"prepositions-in-relative-clauses":172,"prepositions-of-movement":156,"prepositions-of-place-in-on-at":143,"prepositions-of-place-under-next-to-between":154,"prepositions-of-time-in-on-at":152,"present-continuous-for-future-plans":166,"present-continuous":152,"present-perfect-already-yet-just":156,"present-perfect-continuous":171,"present-perfect-ever-never":154,"present-perfect-for-since":165,"present-perfect-simple-vs-continuous":177,"present-perfect-vs-past-simple":166,"present-perfect":160,"present-simple-for-timetables":171,"present-simple-vs-present-continuous":166,"present-simple":152,"pronoun-agreement":168,"purpose-so-that-in-order-to":173,"quantifiers-plenty-of-a-great-deal-of-a-number-o":181,"question-formation":143,"question-tags":152,"question-words":149,"questions-with-prepositions-at-the-end":146,"reason-because-as-since-due-to":162,"reduced-relative-clauses":177,"reflexive-pronouns":154,"relative-adverbs-where-when-why":166,"relative-pronouns-who-which-that-whose-whom":164,"reported-commands-and-requests":166,"reported-questions":167,"reported-statements":159,"reporting-verbs-patterns":176,"requests-and-offers-could-you-shall-i-would-you":163,"result-so-that-such-that":185,"run-on-sentences-and-comma-splices":190,"say-vs-tell":147,"second-conditional":174,"semicolons-and-colons":203,"sentence-adverbs-clearly-apparently":173,"shall-for-offers-and-suggestions":151,"should-have-could-have-would-have":164,"should-ought-to-for-advice":154,"simple-compound-and-complex-sentences":177,"so-do-i-neither-do-i":165,"so-vs-such":160,"some-any":151,"stative-verbs":146,"subject-and-object-questions":151,"subject-pronouns":148,"subject-verb-agreement":165,"superlative-adjectives":167,"the-adjective-the-rich-the-young":176,"the-more-the-more":168,"the-subjunctive":188,"the":151,"there-is-there-are":147,"there-was-there-were":151,"third-conditional":169,"this-that-these-those":141,"time-and-place-changes-in-reported-speech":178,"time-clauses-when-while-before-after":167,"too-and-enough-infinitive":166,"too-vs-enough":155,"unless":164,"used-to":163,"verb-ing":153,"verb-object-to-infinitive":164,"verb-preposition":148,"verb-to-be-am-is-are":142,"verb-to-be-was-were":139,"verb-to-infinitive":148,"verbs-that-change-meaning-remember-stop-try":166,"were-to-if-it-were-not-for-but-for":183,"whether-vs-if":165,"whoever-whatever-wherever":165,"will-vs-going-to":179,"wish-would":169,"would-for-past-habits":175,"would-like":142,"would-rather-past":167,"would-rather-would-prefer":160,"yes-no-questions-and-short-answers":139,"zero-article":154,"zero-conditional":159};
    function vLen(t) { const s = VDUR[t && t.id]; if (s) return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); return Math.max(2, Math.round(vEstimate(t) / 60)) + ' min'; }
    function vEstimate(t) { try { let w = 0; vScript(t).forEach((s) => s.lines.forEach((l) => { w += words(l.t) + 2; })); return w / 2.6 + 20; } catch (e) { return 150; } }

    /* ---- scene pictures ---- */
    const vs = (st, cls, inner, tag) => '<' + (tag || 'div') + ' class="vs ' + (cls || '') + '" data-st="' + st + '">' + inner + '</' + (tag || 'div') + '>';
    function tlSvg(tl) {
        const X = (p) => (30 + 540 * p).toFixed(1), Y = 86; let m = '';
        if (tl.k === 'point') m = '<circle class="tl-pt" cx="' + X(tl.at) + '" cy="' + Y + '" r="11"/><circle class="tl-pulse" cx="' + X(tl.at) + '" cy="' + Y + '" r="11"/>';
        else if (tl.k === 'two') m = '<circle class="tl-pt b" cx="' + X(tl.a) + '" cy="' + Y + '" r="10"/><text x="' + X(tl.a) + '" y="' + (Y - 20) + '">1st</text><circle class="tl-pt" cx="' + X(tl.b) + '" cy="' + Y + '" r="10"/><text x="' + X(tl.b) + '" y="' + (Y - 20) + '">2nd</text><path class="tl-draw" d="M' + X(tl.a) + ' ' + (Y - 34) + ' Q' + ((+X(tl.a) + +X(tl.b)) / 2) + ' ' + (Y - 62) + ' ' + X(tl.b) + ' ' + (Y - 34) + '"/>';
        else if (tl.k === 'arc') m = '<circle class="tl-pt" cx="' + X(tl.from) + '" cy="' + Y + '" r="10"/><path class="tl-draw arrow" d="M' + X(tl.from) + ' ' + (Y - 12) + ' Q' + ((+X(tl.from) + +X(tl.to)) / 2) + ' ' + (Y - 78) + ' ' + X(tl.to) + ' ' + (Y - 14) + '"/><circle class="tl-pulse" cx="' + X(tl.to) + '" cy="' + Y + '" r="9"/>';
        else if (tl.k === 'span') m = '<rect class="tl-bar" x="' + X(tl.from) + '" y="' + (Y - 7) + '" width="' + (X(tl.to) - X(tl.from)) + '" height="14" rx="7"/><circle class="tl-pt" cx="' + X(tl.to) + '" cy="' + Y + '" r="9"/>';
        else if (tl.k === 'wave') { let d = 'M' + X(tl.from) + ' ' + Y; const a = +X(tl.from), b = +X(tl.to); for (let x = a; x <= b; x += 4) d += ' L' + x.toFixed(1) + ' ' + (Y + Math.sin((x - a) / 7) * 9).toFixed(1); m = '<path class="tl-draw wave" d="' + d + '"/>'; }
        else if (tl.k === 'dots') { const a = +X(tl.from), b = +X(tl.to), n = 7; for (let i = 0; i < n; i++) m += '<circle class="tl-dot" style="--i:' + i + '" cx="' + (a + (b - a) * i / (n - 1)).toFixed(1) + '" cy="' + Y + '" r="7"/>'; }
        else if (tl.k === 'done') m = '<line class="tl-fut" x1="' + X(.9) + '" y1="' + (Y - 40) + '" x2="' + X(.9) + '" y2="' + (Y + 26) + '"/><circle class="tl-pt" cx="' + X(tl.at) + '" cy="' + Y + '" r="11"/><path class="tl-chk" d="M' + (X(tl.at) - 5) + ' ' + Y + ' l4 4 l7 -8"/>';
        return '<svg class="tl" viewBox="0 0 600 150" aria-hidden="true"><defs><linearGradient id="tlg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>' +
            '<line class="tl-ax" x1="20" y1="' + Y + '" x2="580" y2="' + Y + '"/><path class="tl-ax" d="M570 ' + (Y - 7) + ' L582 ' + Y + ' L570 ' + (Y + 7) + '"/>' +
            '<line class="tl-now" x1="300" y1="' + (Y - 44) + '" x2="300" y2="' + (Y + 30) + '"/><text class="tl-lb" x="90" y="' + (Y + 42) + '">PAST</text><text class="tl-lb now" x="300" y="' + (Y + 50) + '">NOW</text><text class="tl-lb" x="510" y="' + (Y + 42) + '">FUTURE</text>' +
            '<g class="tl-m">' + m + '</g></svg><div class="tl-cap">' + esc(tl.lab) + '</div>';
    }
    function vSceneHtml(s, t) {
        const d = s.d, c = cm(t.cat);
        switch (s.k) {
            case 'intro': return '<div class="v-intro"><div class="v-orb"><i class="fa-solid ' + c.i + '"></i><b></b><b></b></div>' +
                vs(0, 'v-chip', esc(t.level) + ' · ' + esc(t.cat), 'span') +
                vs(0, 'v-title', String(t.title).split(' ').map((w, i) => '<span style="--i:' + i + '">' + esc(w) + '</span>').join(' '), 'h2') +
                vs(1, 'v-hook', esc(t.video.hook), 'p') + '</div>';
            case 'story': return '<div class="v-story">' + vs(0, 'v-tag', '<i class="fa-solid fa-book-open"></i> A little story', 'span') + '<div class="v-page">' + d.s.map((x, i) => vs(i + 1, 'v-sent', esc(x), 'p')).join('') + '</div></div>';
            case 'idea': return '<div class="v-idea">' + vs(0, 'v-tag', '<i class="fa-solid fa-lightbulb"></i> The big idea', 'span') + (d.tl ? vs(0, 'v-tl', tlSvg(d.tl)) : vs(0, 'v-bigi', '<i class="fa-solid ' + c.i + '"></i>')) + vs(1, 'v-sum', esc(t.summary), 'p') + '</div>';
            case 'uses': return '<div class="v-uses">' + vs(0, 'v-tag', '<i class="fa-solid fa-compass"></i> When do we use it?', 'span') + d.u.map((u, i) => vs(i + 1, 'v-use', '<b>' + (i + 1) + '</b><div><strong>' + esc(u.t) + '</strong><em>' + esc(u.e) + '</em></div>')).join('') + '</div>';
            case 'form': return '<div class="v-form">' + vs(0, 'v-tag', '<i class="fa-solid fa-square-root-variable"></i> The formula', 'span') + d.f.map((f, i) => { const k = FK[f.k] || FK['+']; return vs(i + 1, 'v-frow" style="--k:' + k[1], '<span class="v-fk"><i class="fa-solid ' + k[2] + '"></i></span><div><div class="v-chips">' + String(f.f).split(/\s\+\s/).map((p, j) => '<span style="--j:' + j + '">' + esc(p) + '</span>').join('<i>+</i>') + '</div><em>' + esc(f.e) + '</em></div>'); }).join('') + '</div>';
            case 'morph': return '<div class="v-morph">' + vs(0, 'v-tag', '<i class="fa-solid fa-shuffle"></i> One idea, three shapes', 'span') + '<div class="v-mos" data-solo="1">' + d.x.map((x, i) => vs(i + 1, 'v-mo k' + i, '<span class="v-mok">' + ['+', '−', '?'][i] + '</span><p>' + esc(x) + '</p><small>' + ['Positive', 'Negative', 'Question'][i] + '</small>')).join('') + '</div><div class="v-mdots">' + d.x.map((x, i) => vs(i + 1, 'k' + i, '', 'i')).join('') + '</div></div>';
            case 'ex': return '<div class="v-ex">' + vs(0, 'v-tag', '<i class="fa-solid fa-list"></i> Say them with me', 'span') + d.x.map((x, i) => vs(i + 1, 'v-exr" style="--k:' + (i < 2 ? '#22c55e' : i < 3 ? '#f43f5e' : '#38bdf8'), '<b>' + (i < 2 ? '+' : i < 3 ? '−' : '?') + '</b><span>' + esc(x) + '</span><i class="fa-solid fa-volume-high"></i>')).join('') + '</div>';
            case 'mk': return '<div class="v-mk">' + vs(0, 'v-tag', '<i class="fa-solid fa-triangle-exclamation"></i> Don’t fall into these traps', 'span') + d.m.map((m, i) => '<div class="v-mkr">' + vs(2 * i + 1, 'v-w', '<i class="fa-solid fa-xmark"></i><s>' + esc(m.w) + '</s>') + vs(2 * i + 2, 'v-r', '<i class="fa-solid fa-check"></i><span>' + esc(m.r) + '</span>') + '</div>').join('') + '</div>';
            case 'mn': return '<div class="v-mn">' + vs(0, 'v-brain', '<i class="fa-solid fa-brain"></i><b></b><b></b><b></b>') + vs(0, 'v-tag c', '<i class="fa-solid fa-wand-magic-sparkles"></i> The trick to remember it', 'span') + vs(1, 'v-mnb', esc(t.video.mnemonic)) + '</div>';
            case 'qz': return '<div class="v-qz">' + vs(0, 'v-tag', '<i class="fa-solid fa-circle-question"></i> Quick check', 'span') + vs(0, 'v-q', esc(d.q.q.replace(/_{2,}/g, '_____')), 'p') + vs(1, 'v-opts', d.q.o.map((o, i) => '<span class="' + (i === d.q.a ? 'ok' : '') + '"><b>' + 'ABCD'[i] + '</b>' + esc(o) + '</span>').join('')) +
                vs(2, 'v-cd', '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="p" cx="22" cy="22" r="19"/></svg><i>3</i>') + vs(3, 'v-why', esc(d.q.why), 'p') + '</div>';
            case 'out': return '<div class="v-out">' + vs(0, 'v-star', '<i class="fa-solid fa-star"></i>') + vs(0, 'v-big2', esc(t.video.outro), 'p') + vs(1, 'v-endb', '<button type="button" class="gs-btn gs-pri" data-a="tab" data-t="quiz"><i class="fa-solid fa-circle-check"></i> Take the quiz</button><button type="button" class="gs-btn" data-a="vreplay"><i class="fa-solid fa-rotate-left"></i> Watch again</button>') + '</div>';
        }
        return '';
    }

    /* ---- the player ---- */
    let VP = null, VTOK = 0;
    const RATES = [0.85, 1, 1.15, 1.3];
    const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    T.video = (t) => {
        const sc = vScript(t), flat = [];
        sc.forEach((s, si) => s.lines.forEach((l, li) => flat.push({ si, li, l })));
        if (RATES.indexOf(SP.rate) < 0) SP.rate = 1;
        VP = { t, sc, flat, cues: null, dur: 0, audio: null, mode: 'tts', cur: -1, scene: -1, on: false, tok: ++VTOK, cc: LSg('gs_cc', true), tr: {}, capI: -1, raf: 0, ended: false };
        return '<div class="gsv" id="gsv" style="--c:' + cm(t.cat).c + '"><div class="gsv-stage' + (VP.cc ? ' cc' : '') + '" id="gsv-stage">' +
            '<div class="gsv-bg" aria-hidden="true"><i></i><i></i><i></i><u></u></div>' +
            '<div class="gsv-top"><span class="gsv-brand"><i class="fa-solid fa-moon"></i> LunaRise Grammar</span><span class="gsv-lvl">' + esc(t.level) + '</span></div>' +
            '<div class="gsv-scene" id="gsv-scene"></div>' +
            '<div class="gsv-luna" id="gsv-luna" aria-hidden="true"><span><i class="fa-solid fa-chalkboard-user"></i></span><b></b><b></b></div>' +
            '<div class="gsv-cap" id="gsv-cap" aria-live="polite" hidden><span></span><small></small></div>' +
            '<button type="button" class="gsv-big" data-a="vplay" aria-label="Play the video lesson"><i class="fa-solid fa-play"></i><small id="gsv-len">' + vLen(t) + '</small></button>' +
            '<div class="gsv-bar"><div class="gsv-seek" id="gsv-seek" data-a="vseek" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="gsv-track">' + sc.map(() => '<i></i>').join('') + '</div><b id="gsv-fill"></b><u id="gsv-knob"></u></div>' +
            '<div class="gsv-ctl"><button type="button" class="gsv-b" data-a="vplay" aria-label="Play or pause" id="gsv-pp"><i class="fa-solid fa-play"></i></button><button type="button" class="gsv-b" data-a="vprev" aria-label="Previous scene"><i class="fa-solid fa-backward-step"></i></button><button type="button" class="gsv-b" data-a="vnext" aria-label="Next scene"><i class="fa-solid fa-forward-step"></i></button>' +
            '<span class="gsv-time" id="gsv-time">0:00</span><span class="gsv-sn" id="gsv-sn"></span>' +
            '<button type="button" class="gsv-b gsv-t" data-a="vspeed" aria-label="Speed">' + SP.rate + '×</button><button type="button" class="gsv-b' + (VP.cc ? ' on' : '') + '" data-a="vcc" aria-label="Captions" aria-pressed="' + !!VP.cc + '"><i class="fa-solid fa-closed-captioning"></i></button>' + ((D.fullscreenEnabled || D.webkitFullscreenEnabled) ? '<button type="button" class="gsv-b" data-a="vfs" aria-label="Full screen"><i class="fa-solid fa-expand"></i></button>' : '') + '</div></div></div>' +
            '<div class="gsv-scn" id="gsv-scn">' + sc.map((s, i) => '<button type="button" data-a="vgo" data-i="' + i + '"><b>' + (i + 1) + '</b>' + esc(s.ttl) + '</button>').join('') + '</div>' +
            '<p class="gsv-note" id="gsv-note">' + (SP.ok ? '' : 'Captions only: this device has no English voice.') + '</p></div>';
    };
    TA.video = () => {
        if (!VP) return; const P0 = VP;
        vScene(0, true); vTrPrefetch();
        fetch('gr/v/' + encodeURIComponent(P0.t.id) + '.json?v=' + DV).then((r) => r.ok ? r.json() : null).then((j) => {
            if (VP !== P0 || P0.dead || P0.on || !EL || !$('#gsv', EL) || !j || !Array.isArray(j.c) || j.c.length !== P0.flat.length) return;
            const a = new Audio(); a.preload = 'auto'; a.src = 'gr/a/' + encodeURIComponent(P0.t.id) + '.mp3?v=' + DV;
            try { a.preservesPitch = true; a.playbackRate = SP.rate; } catch (e) { }
            a.addEventListener('ended', () => { if (VP === P0) vEnd(); });
            a.addEventListener('error', () => { if (VP !== P0 || P0.dead || P0.mode !== 'audio') return; const was = P0.on; if (was) vPause(); P0.mode = 'tts'; P0.audio = null; P0.next = Math.max(0, P0.cur); vTime(0); if (was) vPlay(); });
            a.addEventListener('pause', () => { if (VP === P0 && P0.on && !a.ended) vPause(); });
            a.addEventListener('waiting', () => { const s = $('#gsv-stage', EL); if (s && VP === P0) s.classList.add('wait'); });
            a.addEventListener('playing', () => { const s = $('#gsv-stage', EL); if (s && VP === P0) s.classList.remove('wait'); });
            P0.cues = j.c; P0.dur = j.d || j.c[j.c.length - 1][1]; P0.audio = a; P0.mode = 'audio';
            if (P0.cur > 0) { const at = j.c[P0.cur][0] + .01; a.addEventListener('loadedmetadata', () => { try { a.currentTime = at; } catch (e) { } }, { once: true }); }
            const l = $('#gsv-len', EL); if (l) l.textContent = mmss(P0.dur);
            const n = $('#gsv-note', EL); if (n) n.textContent = '';
            vTime(0);
        }).catch(() => { });
    };
    function vTrPrefetch() {
        const l = LG(S.lang); if (!l || !VP) return; const P0 = VP, all = [];
        P0.flat.forEach((f) => { if (f.l.t) all.push(f.l.t); });
        trBatch(all, l.c).then((r) => { if (VP !== P0) return; all.forEach((t, i) => { if (r[i]) P0.tr[t] = r[i]; }); P0.capI = -1; });
    }
    /* draw a scene; with `all` every part is shown at once (a still frame) */
    function vScene(i, all) {
        if (!VP || !EL) return; const box = $('#gsv-scene', EL); if (!box) return;
        VP.scene = i; VP.step = -1; const s = VP.sc[i];
                const nw = D.createElement('div'); nw.className = 'gsv-sc v-k-' + s.k; nw.innerHTML = vSceneHtml(s, VP.t);
        $$(':scope > .gsv-sc:not(.out)', box).forEach((o) => { if (REDUCED) { o.remove(); return; } o.classList.add('out'); setTimeout(() => o.remove(), 450); });
        box.appendChild(nw);
        if (all) vStep(99);
        fitScene(nw);
        $$('#gsv-scn button', EL).forEach((b, k) => b.classList.toggle('on', k === i));
        const sn = $('#gsv-sn', EL); if (sn) sn.textContent = (i + 1) + '/' + VP.sc.length + ' · ' + s.ttl;
        const scn = $('#gsv-scn button.on', EL); if (scn && scn.scrollIntoView && VP.on) try { scn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) { }
    }
    function vStep(n) {
        if (!VP || !EL) return; const box = $('#gsv-scene .gsv-sc:not(.out)', EL); if (!box) return;
        VP.step = n;
        $$('.vs', box).forEach((e) => { const st = +e.dataset.st; e.classList.toggle('on', st <= n); e.classList.toggle('cur', st === n); });
        $$('[data-solo]', box).forEach((g) => { const its = $$(':scope > .vs', g); let top = null; its.forEach((e) => { if (+e.dataset.st <= n) top = e; }); its.forEach((e) => e.classList.toggle('show', e === top)); });
    }
    function fitScene(sc) {
        const box = $('#gsv-scene', EL); sc = sc || (box && box.querySelector('.gsv-sc:not(.out)')); const inner = sc && sc.firstElementChild; if (!inner) return;
        inner.style.transform = '';
        const cs = getComputedStyle(sc), avail = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const h = inner.scrollHeight; if (h <= avail || avail <= 0) return;
        inner.style.transform = 'scale(' + Math.max(.55, avail / h).toFixed(3) + ')';
    }
    addEventListener('resize', () => { if (VP && EL) fitScene(); });
    /* captions, word by word in time with the voice */
    function vCap(idx, p) {
        const c = $('#gsv-cap', EL); if (!c || !VP) return; const f = VP.flat[idx], t = f && f.l.t;
        c.hidden = !VP.cc || !t; if (c.hidden) { VP.capI = -1; return; }
        if (VP.capI !== idx) {
            VP.capI = idx;
            c.querySelector('span').innerHTML = String(t).split(/\s+/).map((w) => '<i>' + esc(w) + '</i>').join(' ');
            c.querySelector('small').textContent = VP.tr[t] || '';
            const l = LG(S.lang); const sm = c.querySelector('small'); sm.dir = l && l.rtl ? 'rtl' : 'auto';
        }
        const ws = c.querySelectorAll('span i'); if (!ws.length) return;
        if (p == null) { ws.forEach((w) => w.classList.add('on')); return; }
        const tot = t.length; let acc = 0;
        ws.forEach((w) => { acc += w.textContent.length + 1; w.classList.toggle('on', acc / tot <= p + .04); });
    }
    function vTime(tm) {
        if (!VP || !EL) return;
        const fill = $('#gsv-fill', EL), knob = $('#gsv-knob', EL), tl = $('#gsv-time', EL), sk = $('#gsv-seek', EL);
        let frac;
        if (VP.mode === 'audio' && VP.dur) { frac = Math.min(1, tm / VP.dur); if (tl) tl.textContent = mmss(tm) + ' / ' + mmss(VP.dur); }
        else { frac = VP.cur < 0 ? 0 : (VP.cur + 1) / VP.flat.length; if (tl) tl.textContent = (VP.scene + 1) + ' / ' + VP.sc.length; }
        if (fill) fill.style.width = (frac * 100).toFixed(2) + '%'; if (knob) knob.style.left = (frac * 100).toFixed(2) + '%';
        if (sk) sk.setAttribute('aria-valuenow', Math.round(frac * 100));
    }
    /* show the moment of the lesson for line `idx` (at audio time `tm`, or null in device-voice mode) */
    function vShow(idx, tm) {
        if (!VP || !EL || idx < 0) return;
        const f = VP.flat[idx]; if (!f) return;
        if (f.si !== VP.scene) vScene(f.si);
        if (VP.step !== f.l.s || VP.cur !== idx) vStep(f.l.s);
        VP.cur = idx;
        const box = $('#gsv-scene .gsv-sc:not(.out)', EL);
        let p = null;
        if (tm != null && VP.cues) { const c = VP.cues[idx]; p = Math.max(0, Math.min(1, (tm - c[0]) / Math.max(.2, c[1] - c[0]))); }
        if (f.l.cd && box) { const i = box.querySelector('.v-cd i'), pr = box.querySelector('.v-cd'); const left = tm != null && VP.cues ? VP.cues[idx][1] - tm : f.l.cd * (1 - (VP.cdp || 0)); if (i) i.textContent = Math.max(1, Math.ceil(left)); if (pr) pr.style.setProperty('--p', Math.max(0, Math.min(1, left / f.l.cd)).toFixed(3)); }
        if (box) { const o = box.querySelector('.v-opts'); if (o) { const r = !!f.l.rev; if (r && !o.classList.contains('rev')) burstIn(); o.classList.toggle('rev', r); } }
        vCap(idx, f.l.cd ? null : p);
        vTime(tm != null ? tm : 0);
        { const st = $('#gsv-stage', EL); if (st) st.classList.toggle('end', f.si === VP.sc.length - 1 && f.l.s === 1); }
    }
    function burstIn() {
        if (REDUCED || !EL) return; const st = $('#gsv-stage', EL); if (!st) return;
        const b = D.createElement('div'); b.className = 'gs-burst in'; b.setAttribute('aria-hidden', 'true');
        b.innerHTML = Array.from({ length: 22 }, (_, i) => '<i style="--x:' + (Math.random() * 2 - 1).toFixed(2) + ';--y:' + (Math.random() * -1 - .2).toFixed(2) + ';--d:' + (i * 15) + 'ms;--h:' + Math.floor(Math.random() * 360) + '"></i>').join('');
        st.appendChild(b); setTimeout(() => b.remove(), 1600);
    }
    function cueAt(tm) { const c = VP.cues; let lo = 0, hi = c.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (c[m][0] <= tm + .01) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
    /* the voice drives the picture: each frame reads the audio clock */
    function vLoop() {
        if (!VP || !VP.on || VP.mode !== 'audio' || !EL) return;
        const tm = VP.audio.currentTime; vShow(cueAt(tm), tm); vLevel();
        VP.raf = requestAnimationFrame(vLoop);
    }
    /* Luna's ring breathes with the voice */
    let AC = null;
    function vMeter(a) {
        try {
            if (!AC) AC = new (W.AudioContext || W.webkitAudioContext)();
            if (AC.state !== 'running') { AC.resume().catch(() => { }); return; }
            if (!a.__an) { const src = AC.createMediaElementSource(a), an = AC.createAnalyser(); an.fftSize = 256; src.connect(an); an.connect(AC.destination); a.__an = an; a.__buf = new Uint8Array(an.fftSize); }
        } catch (e) { }
    }
    function vLevel() {
        const a = VP && VP.audio, l = $('#gsv-luna', EL); if (!l) return;
        let v = 0; if (a && a.__an && !a.paused) { a.__an.getByteTimeDomainData(a.__buf); let s = 0; for (let i = 0; i < a.__buf.length; i += 4) { const x = (a.__buf[i] - 128) / 128; s += x * x; } v = Math.min(1, Math.sqrt(s / (a.__buf.length / 4)) * 4); }
        l.style.setProperty('--lv', v.toFixed(3));
    }
    function ppIcon() { const p = $('#gsv-pp i', EL); if (p) p.className = 'fa-solid ' + (VP && VP.on ? 'fa-pause' : 'fa-play'); const s = $('#gsv-stage', EL); if (s) { s.classList.toggle('on', !!(VP && VP.on)); s.classList.toggle('talk', !!(VP && VP.on)); } }
    function vPlay() {
        if (!VP) return; const st = $('#gsv-stage', EL); if (st) { if (!st.classList.contains('started')) try { st.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { } st.classList.add('started'); setTimeout(() => fitScene(), 30); st.classList.remove('end'); }
        if (VP.ended) { VP.ended = false; vSeekLine(0); }
        if (VP.mode === 'audio' && VP.audio) {
            hush(); vMeter(VP.audio);
            if (VP.cur < 0) vShow(0, 0);
            const pr = VP.audio.play(); VP.on = true; VP.tok = ++VTOK; ppIcon(); cancelAnimationFrame(VP.raf); VP.raf = requestAnimationFrame(vLoop);
            const P0 = VP;
            if (pr && pr.catch) pr.catch((er) => { if (VP !== P0 || P0.dead || !P0.on || !er || (er.name !== 'NotAllowedError' && er.name !== 'NotSupportedError')) return; P0.mode = 'tts'; P0.audio = null; P0.on = false; vPlay(); });
            return;
        }
        vRunTts();
    }
    function vPause() { if (!VP) return; VP.tok = ++VTOK; VP.on = false; if (VP.audio) try { VP.audio.pause(); } catch (e) { } hush(); cancelAnimationFrame(VP.raf); ppIcon(); }
    function vStop() { if (VP) { VP.dead = true; vPause(); if (VP.audio) { try { VP.audio.removeAttribute('src'); VP.audio.load(); } catch (e) { } } } hush(); if (D.fullscreenElement && EL && EL.contains(D.fullscreenElement)) try { D.exitFullscreen(); } catch (e) { } }
    function vEnd() { if (!VP) return; VP.on = false; VP.ended = true; cancelAnimationFrame(VP.raf); ppIcon(); vShow(VP.flat.length - 1, VP.dur); vCap(-1); const c = $('#gsv-cap', EL); if (c) c.hidden = true; const st = $('#gsv-stage', EL); if (st) st.classList.add('end'); vTime(VP.dur || 0); }
    function vSeekLine(idx) {
        if (!VP) return; idx = Math.max(0, Math.min(VP.flat.length - 1, idx)); VP.ended = false;
        const st = $('#gsv-stage', EL); if (st) { st.classList.add('started'); st.classList.remove('end'); }
        if (VP.mode === 'audio' && VP.audio) { const tm = VP.cues[idx][0] + .01; try { VP.audio.currentTime = tm; } catch (e) { } VP.cur = -1; vShow(idx, tm); return; }
        const was = VP.on; vPause(); VP.cur = idx - 1; vShow(idx, null); VP.cur = idx; VP.next = idx; if (was) vRunTts(idx);
    }
    function vGo(si) { if (!VP) return; si = Math.max(0, Math.min(VP.sc.length - 1, si)); const idx = VP.flat.findIndex((f) => f.si === si); vSeekLine(idx); }
    /* device voice: line by line */
    async function vRunTts(from) {
        if (!VP) return; const tok = VP.tok = ++VTOK; VP.on = true; ppIcon();
        let i = from != null ? from : (VP.next != null ? VP.next : Math.max(0, VP.cur));
        while (VP && tok === VP.tok && i < VP.flat.length) {
            VP.next = i; const f = VP.flat[i]; vShow(i, null);
            if (f.l.cd) { for (let k = 0; k < f.l.cd * 10 && VP && tok === VP.tok; k++) { VP.cdp = k / (f.l.cd * 10); vShow(i, null); await sleep(100); } VP.cdp = 0; }
            else { const t0 = Date.now(); for (const x of sentences(VSAY(f.l.t))) { if (!VP || tok !== VP.tok) return; await say(x, SP.rate); }
                /* no voice on this device: the captions still need time to be read */
                const need = words(f.l.t) / 2.6 * 1000 / (SP.rate || 1) - (Date.now() - t0); if (need > 400 && VP && tok === VP.tok) await sleep(need);
                if (VP && tok === VP.tok) await sleep(f.li === VP.sc[f.si].lines.length - 1 ? 700 : 300); }
            if (!VP || tok !== VP.tok) return;
            i++; VP.next = i;
        }
        if (VP && tok === VP.tok) { VP.next = 0; vEnd(); }
    }

    /* ---------- events ---------- */
    function vKey(e) {
        if (!VP || !e.target || e.target.id !== 'gsv-seek') return; const k = e.key; let i = VP.cur < 0 ? 0 : VP.cur;
        if (k === 'ArrowRight') i++; else if (k === 'ArrowLeft') i--; else if (k === 'Home') i = 0; else if (k === 'End') i = VP.flat.length - 1; else return;
        e.preventDefault(); vSeekLine(i);
    }
    function onInput(e) { if (e.target.id === 'gs-q') search(e.target.value); }
    function onKeyIn(e) { if (e.target.id === 'gs-q' && e.key === 'Enter') { const f = $('#gs-res .gs-row', EL); if (f) f.click(); } }
    function sheet(html) { const s = $('#gs-sheet', EL); if (!s) return; s.innerHTML = html; s.hidden = !html; if (html) { const b = s.querySelector('.on') || s.querySelector('button'); if (b) b.focus(); } }
    function langSheet() {
        sheet('<div class="gs-shbg" data-a="shx"></div><div class="gs-shp" role="dialog" aria-label="Translation language"><div class="gs-shh"><b>Translation language</b><small>Lessons stay in English. A translation appears under each part.</small></div><div class="gs-langs">' +
            '<button type="button" class="' + (!S.lang ? 'on' : '') + '" data-a="setlang" data-l=""><b>🇬🇧</b><span>English only<small>No translation</small></span></button>' +
            LANGS.map((l) => '<button type="button" class="' + (S.lang === l.c ? 'on' : '') + '" data-a="setlang" data-l="' + l.c + '"><b>' + l.f + '</b><span>' + esc(l.nn) + '<small>' + l.n + '</small></span></button>').join('') + '</div></div>');
    }
    async function readLesson() {
        const t = VIEW && VIEW.a && await topic(VIEW.a.id); if (!t) return;
        const b = $('[data-a="read"]', EL);
        if (b && b.classList.contains('on')) { stopSay(); b.classList.remove('on'); b.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen'; $$('.gs-par', EL).forEach((p) => p.classList.remove('cur')); return; }
        if (b) { b.classList.add('on'); b.innerHTML = '<i class="fa-solid fa-stop"></i> Stop'; }
        await sayAll(t.teacher, (i) => { $$('.gs-par', EL).forEach((p) => p.classList.toggle('cur', +p.dataset.pi === i)); const p = $('.gs-par[data-pi="' + i + '"]', EL); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); });
        if (b && b.isConnected) { b.classList.remove('on'); b.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen'; }
    }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL.contains(b)) return;
        const a = b.dataset.a;
        switch (a) {
            case 'back': back(); break;
            case 'retry': paint(); break;
            case 'lang': langSheet(); break;
            case 'shx': sheet(''); break;
            case 'setlang': S.lang = b.dataset.l; LSs('gs_lang', S.lang); flag(); sheet(''); if (VIEW && VIEW.v === 'topic' && VIEW.a.tab === 'video') { vStop(); paint(); } else paint(); if (S.lang) toast('Translation: ' + LG(S.lang).n); break;
            case 'lv': S.lv = b.dataset.v; LSs('gs_lv', S.lv); paint(); break;
            case 'qclear': { const i = $('#gs-q', EL); if (i) { i.value = ''; i.focus(); } search(''); break; }
            case 'cat': go('cat', { c: b.dataset.c }); break;
            case 'list': go('list', { k: b.dataset.k }); break;
            case 'topic': if (b.dataset.r && VIEW && VIEW.v === 'topic') { stopSay(); vStop(); VIEW = { v: 'topic', a: { id: b.dataset.id, tab: 'lesson' } }; paint(true); } else go('topic', { id: b.dataset.id, tab: 'lesson' }); break;
            case 'tab': if (VIEW && VIEW.v === 'topic') { stopSay(); vStop(); VIEW.a = { id: VIEW.a.id, tab: b.dataset.t }; if (b.dataset.t === 'quiz' && QZ && (QZ.mode !== 'topic' || QZ.i >= QZ.list.length)) QZ = null; paint(false); const tb = $('.gs-tabs', EL); if (tb) { const m = $('#gs-main', EL); const y = tb.offsetTop - 8; if (m.scrollTop > y) m.scrollTop = y; } } break;
            case 'fav': { const id = VIEW.a.id; if (FAV.has(id)) FAV.delete(id); else FAV.add(id); LSs('gs_fav', Array.from(FAV)); b.classList.toggle('on', FAV.has(id)); b.setAttribute('aria-pressed', FAV.has(id)); b.innerHTML = '<i class="fa-' + (FAV.has(id) ? 'solid' : 'regular') + ' fa-star"></i>'; toast(FAV.has(id) ? 'Saved to your topics' : 'Removed from saved'); buzz(); break; }
            case 'say': stopSay(); say(b.dataset.s, SP.rate); buzz(4); break;
            case 'read': readLesson(); break;
            case 'readex': topic(VIEW.a.id).then((t) => { const f = VIEW.a.ex || 'all', E = t.examples; const l = f === 'all' ? E.pos.concat(E.neg, E.q) : E[f]; sayAll(l, (i) => { $$('.gs-exr', EL).forEach((r, k) => r.classList.toggle('cur', k === i)); }); }); break;
            case 'mini': { const o = +b.dataset.o; topic(VIEW.a.id).then((t) => { const c = $('#gs-chk', EL); if (!c) return; c.innerHTML = miniQ(t, o); applyTr(); { const f = c.querySelector('.gs-pri'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } } if (o === t.quiz[0].a) { buzz(); } }); break; }
            case 'exf': VIEW.a.ex = b.dataset.f; topic(VIEW.a.id).then((t) => { const p = EL && $('#gs-pane', EL); if (!p || !VIEW || VIEW.v !== 'topic') return; p.innerHTML = T.examples(t, VIEW.a); applyTr(); }); break;
            case 'qopt': {
                if (!QZ || QZ.ans != null) break; const q = QZ.list[QZ.i], i = +b.dataset.o; QZ.ans = i;
                if (q.o[i].ok) { QZ.ok++; q.res = 1; buzz(10); } else { QZ.wrong.push(q); q.res = 0; buzz([30, 40, 30]); }
                qPaint(); break;
            }
            case 'qnext': if (!QZ) break; QZ.i++; QZ.ans = null; if (QZ.i >= QZ.list.length) qDone(); qPaint(); { const m = $('#gs-main', EL), c = $('#gs-qz,#gs-qx', EL); if (m && c) { const y = c.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 70; if (m.scrollTop > y) m.scrollTop = Math.max(0, y); } } break;
            case 'qretry': if (!QZ) break; if (QZ.mode === 'topic') { QZ = null; paint(false); } else { QZ = Object.assign({}, QZ, { list: makeQ(shuffle(QZ.list.map((q) => ({ q: q.q, o: q.o.map((o) => o.t), a: q.o.findIndex((o) => o.ok), why: q.why, tid: q.tid, tt: q.tt })))), i: 0, ok: 0, wrong: [], ans: null }); qPaint(); } break;
            case 'qretrywrong': if (!QZ) break; QZ = Object.assign({}, QZ, { retry: 1, list: makeQ(QZ.wrong.map((q) => ({ q: q.q, o: q.o.map((o) => o.t), a: q.o.findIndex((o) => o.ok), why: q.why, tid: q.tid, tt: q.tt }))), i: 0, ok: 0, wrong: [], ans: null }); qPaint(); break;
            case 'test': go('test', {}); break;
            case 'tset': { const k = b.dataset.k; VIEW.a[k] = k === 'n' ? +b.dataset.v : b.dataset.v; paint(false); break; }
            case 'tstart': startMix(); break;
            case 'vplay': if (!VP) break; if (VP.on) vPause(); else vPlay(); break;
            case 'vreplay': if (!VP) break; vSeekLine(0); if (!VP.on) vPlay(); break;
            case 'vprev': if (VP) vGo((VP.scene < 0 ? 0 : VP.scene) - 1); break;
            case 'vnext': if (VP) vGo((VP.scene < 0 ? 0 : VP.scene) + 1); break;
            case 'vgo': vGo(+b.dataset.i); break;
            case 'vseek': {
                if (!VP) break; const r = b.getBoundingClientRect(); const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
                if (VP.mode === 'audio' && VP.audio && VP.dur) { const tm = fr * VP.dur; try { VP.audio.currentTime = tm; } catch (x) { } VP.ended = false; const st = $('#gsv-stage', EL); if (st) { st.classList.add('started'); st.classList.remove('end'); } vShow(cueAt(tm), tm); }
                else vSeekLine(Math.floor(fr * VP.flat.length));
                break;
            }
            case 'vcc': if (!VP) break; VP.cc = !VP.cc; LSs('gs_cc', VP.cc); b.classList.toggle('on', VP.cc); b.setAttribute('aria-pressed', VP.cc); { const st = $('#gsv-stage', EL); if (st) { st.classList.toggle('cc', VP.cc); setTimeout(() => fitScene(), 50); } } VP.capI = -1; if (!VP.cc) { const c = $('#gsv-cap', EL); if (c) c.hidden = true; } else if (VP.cur >= 0) vCap(VP.cur, null); break;
            case 'vspeed': { const k = (RATES.indexOf(SP.rate) + 1) % RATES.length; SP.rate = RATES[k]; LSs('gs_rate', SP.rate); b.textContent = SP.rate + '×'; b.setAttribute('aria-label', 'Speed ' + SP.rate + '×'); if (VP && VP.audio) try { VP.audio.playbackRate = SP.rate; } catch (x) { } break; }
            case 'vfs': { const s = $('#gsv-stage', EL); try { const fe = D.fullscreenElement || D.webkitFullscreenElement; let pr = null; if (fe) pr = D.exitFullscreen ? D.exitFullscreen() : D.webkitExitFullscreen && D.webkitExitFullscreen(); else if (s.requestFullscreen) pr = s.requestFullscreen(); else if (s.webkitRequestFullscreen) s.webkitRequestFullscreen(); if (pr && pr.catch) pr.catch(() => { }); } catch (x) { } setTimeout(() => fitScene(), 300); break; }
        }
    }

    /* ---------- links from the rest of LunaRise ---------- */
    async function openOld(oldId) {
        let I = null; try { I = await idx(); } catch (e) { }
        const t = I && I.find((x) => x.old.indexOf(+oldId) >= 0);
        if (t) { open(t.id); return; }
        try { const m = (typeof grammarModules !== 'undefined' ? grammarModules : []).find((x) => String(x.id) === String(oldId)); if (m) S.q = String(m.title).toLowerCase().replace(/\(.*?\)/g, '').trim(); } catch (e) { }
        open();
    }
    /* the rest of LunaRise opens Grammar through these */
    function hook() {
        const nv = W.navigateTo;
        if (typeof nv === 'function' && !nv.__gs) {
            const w = function (v) { if (v === 'grammar') { open(); return; } return nv.apply(this, arguments); };
            w.__gs = 1; W.navigateTo = w;
        }
        if (typeof W.openGrammarLesson === 'function' && !W.openGrammarLesson.__gs) { const f = function (id) { openOld(id); }; f.__gs = 1; W.openGrammarLesson = f; }
        if (typeof W.practiceWeakGrammar === 'function' && !W.practiceWeakGrammar.__gs) { const f = function () { open(); idx().then(() => { if (EL && Object.keys(P).some((k) => P[k].b != null && P[k].b < 80)) go('list', { k: 'weak' }); }).catch(() => { }); }; f.__gs = 1; W.practiceWeakGrammar = f; }
    }
    hook();
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook); else setTimeout(hook, 0);
    addEventListener('load', () => setTimeout(hook, 50));

    /* ---------- styles ---------- */
    let CSSD = false;
    function css() {
        if (CSSD) return; CSSD = true;
        const s = D.createElement('style'); s.id = 'gs-css'; s.setAttribute('data-th-skip', '');
        s.textContent = `
html.gs-lock,html.gs-lock body{overflow:hidden!important}
#gs{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;color:#eef0ff;background:#070814;font-family:inherit;opacity:0;transform:translateY(14px) scale(.99);transition:opacity .28s ease,transform .32s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent}
#gs.on{opacity:1;transform:none}
#gs *{box-sizing:border-box}
#gs button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
#gs button:focus-visible,#gs input:focus-visible{outline:2px solid #a78bfa;outline-offset:2px}
.gs-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(120% 80% at 10% -10%,#1d1450 0,transparent 55%),radial-gradient(90% 70% at 110% 10%,#0c2a4a 0,transparent 55%),linear-gradient(#090a1c,#06070f)}
.gs-bg i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.35}
.gs-bg i:nth-child(1){width:46vmax;height:46vmax;left:-14vmax;top:-18vmax;background:#6d28d9}
.gs-bg i:nth-child(2){width:36vmax;height:36vmax;right:-12vmax;top:20vh;background:#0e7490;opacity:.22}
.gs-bg i:nth-child(3){width:40vmax;height:40vmax;left:20vw;bottom:-26vmax;background:#be185d;opacity:.16}
.gs-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:linear-gradient(rgba(7,8,20,.92),rgba(7,8,20,.7));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.06)}
.gs-ib{width:42px;height:42px;border-radius:14px!important;display:grid;place-items:center;background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.08)!important;flex:none;transition:transform .15s}
.gs-ib:active{transform:scale(.92)}
.gs-tt{min-width:0;flex:1;display:flex;flex-direction:column}
.gs-tt b{font-size:17px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gs-tt span{font-size:12px;color:#a5a9c9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gs-lang{display:flex;align-items:center;gap:7px;height:40px;padding:0 12px!important;border-radius:999px!important;background:linear-gradient(135deg,rgba(139,92,246,.22),rgba(99,102,241,.14))!important;border:1px solid rgba(167,139,250,.35)!important;font-size:13px;font-weight:700;flex:none;max-width:46%}
.gs-lang #gs-flag{display:flex;align-items:center;gap:6px;min-width:0}
.gs-lang #gs-flag span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gs-lang>i{font-size:10px;opacity:.7}
.gs-main{position:relative;z-index:1;flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}
.gs-main::-webkit-scrollbar{display:none}
.gs-wrap{max-width:860px;margin:0 auto;padding:16px 14px calc(env(safe-area-inset-bottom,0px) + 40px);animation:gsIn .35s ease both}
@keyframes gsIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.gs-hero{display:flex;gap:16px;align-items:center;padding:20px;border-radius:26px;background:linear-gradient(135deg,rgba(124,58,237,.38),rgba(37,99,235,.2) 60%,rgba(236,72,153,.18));border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 50px -20px rgba(124,58,237,.55),inset 0 1px 0 rgba(255,255,255,.12);overflow:hidden;position:relative}
.gs-hero::after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 70%);pointer-events:none}
.gs-hl{flex:1;min-width:0}
.gs-eyb{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#d8ccff}
.gs-hero h1{margin:8px 0 6px;font-size:clamp(21px,5.4vw,30px);line-height:1.15;font-weight:900;letter-spacing:-.02em}
.gs-hero p{margin:0 0 14px;color:#d6d8f0;font-size:14px;line-height:1.5}
.gs-hr{position:relative;flex:none;display:grid;place-items:center}
.gs-hrn{position:absolute;text-align:center}
.gs-hrn b{display:block;font-size:22px;font-weight:900}
.gs-hrn small{font-size:9.5px;color:#cfd2ee;line-height:1.15;display:block}
.gs-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 16px!important;border-radius:14px!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.12)!important;font-weight:750;font-size:14px;transition:transform .15s,background .2s}
.gs-btn:active{transform:scale(.97)}
.gs-btn:disabled{opacity:.55;cursor:default}
.gs-pri{background:linear-gradient(135deg,#8b5cf6,#6366f1)!important;border-color:rgba(255,255,255,.2)!important;box-shadow:0 10px 24px -10px rgba(124,58,237,.9)}
.gs-sm{min-height:36px;padding:6px 12px!important;font-size:13px}
.gs-sm.on{background:#f43f5e!important}
.gs-wide{width:100%;margin-top:14px}
.gs-search{position:relative;margin:16px 0 12px}
.gs-search>i{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:#9fa3c7}
.gs-search input{width:100%;height:52px;border-radius:18px;padding:0 46px 0 44px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#fff;font:inherit;font-size:15px;outline:none;-webkit-appearance:none;appearance:none}
.gs-search input::placeholder{color:#8f93b8}
.gs-search input:focus{border-color:rgba(167,139,250,.7);background:rgba(255,255,255,.1)}
.gs-search input::-webkit-search-cancel-button{display:none}
.gs-x0{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:12px!important;display:grid;place-items:center;color:#c7c9e6}
.gs-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none;margin-bottom:12px}
.gs-chips::-webkit-scrollbar{display:none}
.gs-chips.wrap{flex-wrap:wrap;overflow:visible}
.gs-chip{flex:none;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px!important;border-radius:999px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;font-size:13px;font-weight:700;color:#d9dbf2!important;white-space:nowrap}
.gs-chip small{font-weight:600;opacity:.7;font-size:11px}
.gs-chip.on{background:var(--c,#8b5cf6)!important;border-color:transparent!important;color:#0b0b18!important}
.gs-chip:not([style]).on{color:#fff!important}
.gs-tools{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:8px}
.gs-tool{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px!important;border-radius:18px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.09)!important;text-align:left;min-width:0}
.gs-tool span{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c);margin-bottom:4px}
.gs-tool b{font-size:13.5px}
.gs-tool small{font-size:11px;color:#9fa3c7;line-height:1.3}
.gs-h2{font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a9acd0;margin:22px 2px 10px}
.gs-cats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
@media(min-width:640px){.gs-cats{grid-template-columns:repeat(3,1fr)}}
.gs-cat{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:14px!important;border-radius:20px!important;text-align:left;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 20%,rgba(255,255,255,.04)),rgba(255,255,255,.03))!important;border:1px solid color-mix(in srgb,var(--c) 30%,rgba(255,255,255,.06))!important;min-height:118px;overflow:hidden;transition:transform .15s}
.gs-cat:active{transform:scale(.97)}
.gs-ci{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 26%,transparent);color:var(--c);font-size:17px;margin-bottom:6px;flex:none}
.gs-ci.big{width:56px;height:56px;border-radius:18px;font-size:24px;margin:0}
.gs-cat b{font-size:15px;line-height:1.2}
.gs-cat small{font-size:11.5px;color:#a9acd0}
.gs-cb{position:absolute;left:14px;right:14px;bottom:10px;height:4px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
.gs-cb i{display:block;height:100%;background:var(--c);border-radius:4px}
.gs-band{display:flex;align-items:center;gap:14px;padding:18px;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 28%,transparent),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--c) 30%,transparent);margin-bottom:14px}
.gs-band h1{margin:0;font-size:22px;font-weight:900}
.gs-band p{margin:4px 0 0;color:#c9cbe6;font-size:13.5px;line-height:1.45}
.gs-list{display:flex;flex-direction:column;gap:8px}
.gs-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px!important;border-radius:18px!important;background:rgba(255,255,255,.045)!important;border:1px solid rgba(255,255,255,.08)!important;text-align:left;transition:transform .15s,background .2s}
.gs-row:active{transform:scale(.985);background:rgba(255,255,255,.08)!important}
.gs-ri{width:40px;height:40px;flex:none;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 20%,transparent);color:var(--c)}
.gs-rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.gs-rt b{font-size:15px;line-height:1.25}
.gs-rt small{font-size:12px;color:#9fa3c7;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gs-rr{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none}
.gs-lv{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;font-size:11px;font-weight:900;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent);border:1px solid color-mix(in srgb,var(--c) 40%,transparent)}
.gs-st{font-size:11px;font-weight:800;display:inline-flex;gap:4px;align-items:center}
.gs-st.ok{color:#4ade80}.gs-st.mid{color:#fbbf24}.gs-st.seen{color:#8f93b8;font-weight:600}
.gs-empty{text-align:center;padding:40px 18px;color:#b9bcdb}
.gs-empty>i{font-size:30px;color:#a78bfa;margin-bottom:12px}
.gs-empty b{display:block;font-size:17px;color:#fff;margin-bottom:6px}
.gs-empty p{margin:0 0 14px;font-size:14px}
.gs-load{display:flex;gap:8px;justify-content:center;padding:70px 0}
.gs-load i{width:10px;height:10px;border-radius:50%;background:#a78bfa;animation:gsDot 1s ease-in-out infinite}
.gs-load i:nth-child(2){animation-delay:.15s}.gs-load i:nth-child(3){animation-delay:.3s}
@keyframes gsDot{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}
.gs-thero{position:relative;padding:18px 18px 16px;border-radius:24px;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 30%,rgba(20,18,50,.9)),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--c) 30%,rgba(255,255,255,.08));overflow:hidden}
.gs-tm{display:flex;align-items:center;gap:8px}
.gs-tc{font-size:12px;font-weight:700;color:#d3d5ef;display:inline-flex;gap:6px;align-items:center}
.gs-tc i{color:var(--c)}
.gs-fav{margin-left:auto;width:40px;height:40px;border-radius:13px!important;display:grid;place-items:center;background:rgba(255,255,255,.08)!important;color:#cfd2ee;font-size:17px}
.gs-fav.on{color:#facc15}
.gs-thero h1{margin:10px 0 6px;font-size:clamp(24px,6.4vw,34px);line-height:1.1;font-weight:900;letter-spacing:-.02em}
.gs-sum{margin:0;color:#dfe1f6;font-size:15px;line-height:1.55}
.gs-vcta{display:flex;align-items:center;gap:12px;width:100%;margin-top:14px;padding:10px 12px!important;border-radius:16px!important;background:rgba(0,0,0,.28)!important;border:1px solid rgba(255,255,255,.12)!important;text-align:left;flex-wrap:wrap}
.gs-vcta span{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#f43f5e,#8b5cf6);box-shadow:0 0 0 6px rgba(244,63,94,.14);flex:none}
.gs-vcta b{flex:1;font-size:14.5px}
.gs-vcta small{width:100%;padding-left:54px;margin-top:-10px;color:#b9bcdb;font-size:12px}
.gs-vcta.wide{margin-top:22px;background:linear-gradient(135deg,rgba(244,63,94,.2),rgba(139,92,246,.2))!important}
.gs-tabs{position:relative;display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin:16px -14px 2px;padding:4px 14px 6px;background:none}
.gs-tabs::-webkit-scrollbar{display:none}
.gs-tab{flex:none;display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px!important;border-radius:13px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.08)!important;font-size:13.5px;font-weight:750;color:#c4c7e4!important}
.gs-tab.on{background:#fff!important;color:#151432!important;border-color:#fff!important}
.gs-tab.on i{color:var(--c)}
.gs-pane{padding-top:8px;animation:gsIn .3s ease both}
.gs-card{padding:16px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}
.gs-teach{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.03))}
.gs-teacher{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.gs-teacher>div{flex:1}
.gs-teacher b{display:block;font-size:15px}
.gs-teacher small{color:#a9acd0;font-size:12px}
.gs-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#a78bfa,#ec4899);font-size:19px;box-shadow:0 0 0 3px rgba(167,139,250,.25)}
.gs-par{margin:0 0 14px;font-size:15.5px;line-height:1.72;color:#e4e6f8;padding:2px 0 2px 12px;border-left:3px solid transparent;transition:border-color .3s,background .3s;border-radius:2px}
.gs-par:first-of-type{font-size:16.5px;color:#fff}
.gs-par.cur{border-left-color:#a78bfa;background:rgba(167,139,250,.08)}
.gs-tl{display:block;margin-top:6px;font-size:.88em;line-height:1.55;color:#b6f0d8;opacity:.95;font-weight:500}
.gs-trw::after{content:"";display:block;width:60%;height:8px;margin-top:6px;border-radius:4px;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.12),rgba(255,255,255,.04));background-size:200% 100%;animation:gsSh 1.2s linear infinite}
@keyframes gsSh{from{background-position:100% 0}to{background-position:-100% 0}}
.gs-uses{display:flex;flex-direction:column;gap:10px}
.gs-use{display:flex;gap:12px;padding:14px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}
.gs-n{width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;font-weight:900;font-size:14px;background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c)}
.gs-use>div{flex:1;min-width:0}
.gs-ut{display:block;font-size:15px;margin-bottom:2px}
.gs-ud{margin:0 0 8px;font-size:13.5px;color:#b9bcdb;line-height:1.5}
.gs-ex{display:flex;align-items:flex-start;gap:8px}
.gs-ext{flex:1;font-size:15px;line-height:1.5;color:#fff;font-weight:600}
.gs-say{flex:none;width:32px;height:32px;border-radius:10px!important;display:grid;place-items:center;background:rgba(167,139,250,.16)!important;color:#c4b5fd;font-size:13px;margin-top:-3px}
.gs-say:active{transform:scale(.9)}
.gs-cmp{display:flex;flex-direction:column;gap:10px}
.gs-cmpi{padding:14px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}
.gs-cmpab{display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:8px}
@media(min-width:600px){.gs-cmpab{grid-template-columns:1fr 1fr}}
.gs-cmpab>div{padding:10px;border-radius:12px;background:rgba(0,0,0,.22)}
.gs-cmpn{margin:0;font-size:13.5px;color:#fcd34d;line-height:1.5}
.gs-tip{display:flex;gap:10px;align-items:flex-start;padding:8px 0;font-size:14.5px;line-height:1.55;color:#e4e6f8}
.gs-tip+.gs-tip{border-top:1px solid rgba(255,255,255,.06)}
.gs-tip>i{color:#facc15;margin-top:4px}
.gs-forms{display:flex;flex-direction:column;gap:12px}
.gs-form{padding:14px;border-radius:20px;background:linear-gradient(150deg,color-mix(in srgb,var(--k) 14%,transparent),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--k) 35%,transparent)}
.gs-fk{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.gs-fk span{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--k);color:#06101a;font-size:13px}
.gs-fk b{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--k)}
.gs-fx{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:12px}
.gs-fc{padding:7px 11px;border-radius:11px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12);font-weight:800;font-size:14px}
.gs-plus{font-style:normal;font-weight:900;color:var(--k)}
.gs-fe{padding:10px;border-radius:12px;background:rgba(0,0,0,.22)}
.gs-tw{overflow-x:auto;border-radius:16px;border:1px solid rgba(255,255,255,.1)}
.gs-tbl{width:100%;border-collapse:collapse;font-size:14px;min-width:420px}
.gs-tbl th,.gs-tbl td{padding:11px 12px;text-align:left;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top}
.gs-tbl thead th{background:rgba(255,255,255,.07);font-size:12px;letter-spacing:.04em;color:#c8cbe8}
.gs-tbl tbody th{color:var(--c);font-weight:900}
.gs-tbl tr:last-child td,.gs-tbl tr:last-child th{border-bottom:0}
.gs-sig{display:flex;flex-wrap:wrap;gap:8px}
.gs-sig span{padding:7px 12px;border-radius:999px;background:rgba(250,204,21,.12);border:1px solid rgba(250,204,21,.3);color:#fde68a;font-weight:700;font-size:13px}
.gs-seg{display:flex;gap:4px;padding:4px;border-radius:15px;background:rgba(255,255,255,.06);margin-bottom:12px}
.gs-seg button{flex:1;height:38px;border-radius:11px!important;font-size:13.5px;font-weight:800;color:#c4c7e4}
.gs-seg button.on{background:#fff;color:#151432}
.gs-exs{display:flex;flex-direction:column;gap:8px}
.gs-exr{display:flex;align-items:flex-start;gap:10px;padding:12px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);border-left:3px solid var(--k);transition:background .3s}
.gs-exr.cur{background:rgba(167,139,250,.14)}
.gs-exn{font-size:11px;color:#8f93b8;font-weight:800;width:16px;padding-top:7px;flex:none}
.gs-exk{width:24px;height:24px;flex:none;border-radius:8px;display:grid;place-items:center;font-weight:900;background:color-mix(in srgb,var(--k) 22%,transparent);color:var(--k);margin-top:4px}
.gs-exr .gs-ex{flex:1;min-width:0}
.gs-lead{margin:4px 2px 12px;color:#b9bcdb;font-size:14px}
.gs-mks{display:flex;flex-direction:column;gap:10px}
.gs-mk{position:relative;padding:14px 14px 12px 44px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}
.gs-mkn{position:absolute;left:12px;top:14px;width:22px;height:22px;border-radius:7px;display:grid;place-items:center;font-size:11px;font-weight:900;background:rgba(255,255,255,.08);color:#a9acd0}
.gs-mkw,.gs-mkr{display:flex;align-items:flex-start;gap:8px;font-size:15px;line-height:1.45}
.gs-mkw{color:#fda4af;margin-bottom:6px}
.gs-mkw s{text-decoration-thickness:2px;text-decoration-color:rgba(244,63,94,.8)}
.gs-mkw>i{color:#f43f5e;margin-top:4px}
.gs-mkr{color:#bbf7d0;font-weight:700}
.gs-mkr>i{color:#22c55e;margin-top:4px}
.gs-mkr>span{flex:1}
.gs-mky{margin:8px 0 0;font-size:13px;color:#b9bcdb;line-height:1.5}
.gs-qhd{display:flex;justify-content:space-between;font-size:13px;font-weight:800;color:#c4c7e4;margin:4px 2px 8px}
.gs-qsc{color:#4ade80}
.gs-qbar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:12px}
.gs-qbar i{display:block;height:100%;background:linear-gradient(90deg,#8b5cf6,#22d3ee);border-radius:6px;transition:width .4s}
.gs-qt{display:inline-block;font-size:11px;font-weight:800;color:#c4b5fd;background:rgba(167,139,250,.14);padding:4px 9px;border-radius:8px;margin-bottom:10px}
.gs-qq{margin:0 0 14px;font-size:18px;font-weight:800;line-height:1.45}
.gs-qq.sm{font-size:15px;margin-bottom:8px}
.gs-opts{display:flex;flex-direction:column;gap:9px}
.gs-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:10px 12px!important;border-radius:15px!important;background:rgba(255,255,255,.06)!important;border:1.5px solid rgba(255,255,255,.1)!important;text-align:left;font-size:15.5px;font-weight:650;transition:transform .15s,background .2s,border-color .2s}
.gs-opt span{width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.08);font-weight:900;font-size:13px}
.gs-opt:not(:disabled):active{transform:scale(.98)}
.gs-opt.ok{background:rgba(34,197,94,.18)!important;border-color:#22c55e!important}
.gs-opt.ok span{background:#22c55e;color:#04120a}
.gs-opt.no{background:rgba(244,63,94,.16)!important;border-color:#f43f5e!important;animation:gsShake .35s}
.gs-opt.no span{background:#f43f5e}
.gs-opt.dim{opacity:.5}
.gs-opt:disabled{cursor:default}
@keyframes gsShake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.gs-why{margin-top:12px;padding:12px;border-radius:14px;font-size:14px;line-height:1.5}
.gs-why b{display:flex;gap:7px;align-items:center;margin-bottom:4px}
.gs-why p{margin:0;color:#dfe1f6}
.gs-why.ok{background:rgba(34,197,94,.12);color:#86efac}
.gs-why.no{background:rgba(244,63,94,.12);color:#fda4af}
.gs-res{text-align:center}
.gs-rring{position:relative;display:inline-grid;place-items:center;margin:6px 0 8px}
.gs-rring>div{position:absolute}
.gs-rring b{display:block;font-size:30px;font-weight:900}
.gs-rring small{color:#b9bcdb;font-weight:700}
.gs-res h2{font-size:18px;margin:6px 0 4px}
.gs-muted{color:#a9acd0;font-size:13px;margin:6px 0}
.gs-resb{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.gs-link{margin-top:8px;color:#c4b5fd;font-weight:800;font-size:13px;display:inline-flex;gap:6px;align-items:center}
.gs-np{display:flex;justify-content:space-between;gap:10px;margin-top:26px}
.gs-npb{display:flex;align-items:center;gap:10px;max-width:49%;padding:12px!important;border-radius:16px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.08)!important;text-align:left;font-size:13.5px;font-weight:750}
.gs-npb.nx{margin-left:auto;text-align:right}
.gs-npb small{display:block;font-size:11px;color:#8f93b8;font-weight:700}
.gs-sheet{position:absolute;inset:0;z-index:10}
.gs-shbg{position:absolute;inset:0;background:rgba(0,0,0,.55);animation:gsFade .2s both}
@keyframes gsFade{from{opacity:0}}
.gs-shp{position:absolute;left:0;right:0;bottom:0;max-height:82%;overflow:auto;padding:18px 14px calc(env(safe-area-inset-bottom,0px) + 18px);border-radius:26px 26px 0 0;background:#12132a;border-top:1px solid rgba(255,255,255,.12);animation:gsUp .3s cubic-bezier(.2,.8,.2,1) both;max-width:620px;margin:0 auto}
@keyframes gsUp{from{transform:translateY(40px);opacity:0}}
.gs-shh b{display:block;font-size:18px}
.gs-shh small{color:#a9acd0;font-size:13px}
.gs-langs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.gs-langs button{display:flex;align-items:center;gap:10px;padding:10px 12px!important;border-radius:14px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.08)!important;text-align:left}
.gs-langs button b{font-size:22px}
.gs-langs button span{display:flex;flex-direction:column;font-weight:750;font-size:14px}
.gs-langs button small{font-weight:600;color:#9fa3c7;font-size:11.5px}
.gs-langs button.on{border-color:#a78bfa!important;background:rgba(167,139,250,.16)!important}
.gs-burst{position:absolute;left:50%;top:40%;z-index:20;pointer-events:none}
.gs-burst i{position:absolute;width:9px;height:14px;border-radius:3px;background:hsl(var(--h),90%,62%);animation:gsB 1.4s cubic-bezier(.2,.7,.3,1) var(--d) both}
@keyframes gsB{from{transform:translate(0,0) rotate(0)}to{transform:translate(calc(var(--x)*46vw),calc(var(--y)*-1*50vh + 30vh)) rotate(720deg);opacity:0}}
/* video */
.gsv{margin-top:6px}
.gsv-stage{position:relative;aspect-ratio:16/10;border-radius:24px;overflow:hidden;background:#07061a;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 70px -30px rgba(0,0,0,.95),0 0 0 1px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.08);isolation:isolate;color:#fff;-webkit-user-select:none;user-select:none}
@media(max-width:560px){.gsv-stage{aspect-ratio:4/5}}
.gsv-stage:fullscreen{aspect-ratio:auto;border-radius:0;width:100vw;height:100vh;border:0}
.gsv-bg{position:absolute;inset:0;z-index:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 120%,color-mix(in srgb,var(--c) 30%,transparent),transparent 60%),linear-gradient(160deg,#120f33,#06051a 70%)}
.gsv-bg i{position:absolute;border-radius:50%;filter:blur(40px);opacity:.55;animation:gvFloat 16s ease-in-out infinite alternate}
.gsv-bg i:nth-child(1){width:60%;aspect-ratio:1;left:-15%;top:-25%;background:color-mix(in srgb,var(--c) 70%,#6d28d9)}
.gsv-bg i:nth-child(2){width:50%;aspect-ratio:1;right:-18%;top:20%;background:#db2777;opacity:.32;animation-duration:21s;animation-delay:-6s}
.gsv-bg i:nth-child(3){width:45%;aspect-ratio:1;left:25%;bottom:-35%;background:#0891b2;opacity:.3;animation-duration:25s;animation-delay:-11s}
.gsv-bg u{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.55) 1px,transparent 1.4px);background-size:46px 46px;opacity:.12;-webkit-mask:radial-gradient(70% 60% at 50% 45%,#000,transparent);mask:radial-gradient(70% 60% at 50% 45%,#000,transparent);animation:gvDrift 60s linear infinite}
@keyframes gvFloat{to{transform:translate(8%,10%) scale(1.15)}}
@keyframes gvDrift{to{background-position:460px 230px}}
.gsv-top{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;justify-content:space-between;align-items:center;padding:12px 14px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7);pointer-events:none}
.gsv-brand i{color:#fde68a;margin-right:4px}
.gsv-lvl{padding:3px 8px;border-radius:7px;background:rgba(255,255,255,.12)}
.gsv-scene{position:absolute;inset:0;z-index:1}
.gsv-sc{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:44px 7% 150px;animation:gvIn .6s cubic-bezier(.2,.8,.2,1) both}
.gsv-sc.out{animation:gvOut .45s ease both;pointer-events:none}
@keyframes gvIn{from{opacity:0;transform:translateY(22px) scale(.97);filter:blur(6px)}}
@keyframes gvOut{to{opacity:0;transform:translateY(-16px) scale(1.03);filter:blur(6px)}}
.gsv-sc>div{transform-origin:50% 50%}
.vs{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .7s cubic-bezier(.2,.8,.2,1),background .4s,box-shadow .4s,filter .4s}
.vs.on{opacity:1;transform:none}
.v-tag{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);font-weight:800;font-size:clamp(11px,2.3vw,14px);margin-bottom:14px;backdrop-filter:blur(8px)}
.v-tag i{color:var(--c)}
.v-tag.c{align-self:center}
/* intro */
.v-intro{display:flex;flex-direction:column;align-items:center;text-align:center}
.v-orb{position:relative;width:clamp(64px,15vw,96px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(26px,6vw,40px);background:radial-gradient(circle at 30% 30%,color-mix(in srgb,var(--c) 80%,#fff),var(--c) 60%,color-mix(in srgb,var(--c) 50%,#000));box-shadow:0 0 60px -6px var(--c);margin-bottom:16px;animation:gvBob 4s ease-in-out infinite}
.v-orb b{position:absolute;inset:-12px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--c) 60%,transparent);animation:gvRing 3s ease-out infinite}
.v-orb b+b{animation-delay:1.5s}
@keyframes gvBob{50%{transform:translateY(-6px)}}
@keyframes gvRing{from{transform:scale(.8);opacity:.9}to{transform:scale(1.5);opacity:0}}
.v-chip{padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.12);font-weight:800;font-size:clamp(11px,2.3vw,13px);letter-spacing:.08em;text-transform:uppercase}
.v-title{margin:12px 0 10px;font-size:clamp(28px,7.4vw,56px);font-weight:900;line-height:1.05;letter-spacing:-.03em}
.v-title span{display:inline-block;background:linear-gradient(120deg,#fff 30%,color-mix(in srgb,var(--c) 55%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent}
.v-title.on span{animation:gvWord .7s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:calc(var(--i)*90ms)}
@keyframes gvWord{from{opacity:0;transform:translateY(.5em) rotate(4deg)}}
.v-hook{font-size:clamp(15px,3.5vw,22px);line-height:1.45;color:#e9e6ff;max-width:30em;margin:0}
/* story */
.v-page{position:relative;padding:18px 20px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
.v-sent{margin:0 0 8px;font-size:clamp(15px,3.5vw,22px);line-height:1.5;font-weight:600;color:rgba(255,255,255,.55)}
.v-sent:last-child{margin:0}
.v-sent.cur{color:#fff;text-shadow:0 0 24px color-mix(in srgb,var(--c) 50%,transparent)}
/* idea */
.v-idea{display:flex;flex-direction:column}
.v-tl{width:100%;margin-bottom:8px}
.tl{width:100%;height:auto;overflow:visible}
.tl text{fill:#fff;font:800 15px system-ui,sans-serif;text-anchor:middle}
.tl-ax{stroke:rgba(255,255,255,.5);stroke-width:3;fill:none;stroke-linecap:round}
.tl-now{stroke:#fde68a;stroke-width:2.5;stroke-dasharray:6 6}
.tl-lb{fill:rgba(255,255,255,.65)!important;font-size:13px!important;letter-spacing:.12em}
.tl-lb.now{fill:#fde68a!important}
.tl-pt{fill:url(#tlg);stroke:#fff;stroke-width:3}
.tl-pt.b{opacity:.7}
.tl-pulse{fill:none;stroke:#22d3ee;stroke-width:3;transform-box:fill-box;transform-origin:center;animation:gvRing 1.8s ease-out infinite}
.tl-draw{fill:none;stroke:url(#tlg);stroke-width:4;stroke-linecap:round;stroke-dasharray:800;stroke-dashoffset:800}
.v-tl.on .tl-draw{animation:gvDraw 1.6s .3s ease forwards}
.tl-bar{fill:url(#tlg);transform-box:fill-box;transform-origin:left;transform:scaleX(0)}
.v-tl.on .tl-bar{animation:gvGrow 1.4s .3s cubic-bezier(.2,.8,.2,1) forwards}
.tl-dot{fill:url(#tlg);opacity:0}
.v-tl.on .tl-dot{animation:gvPop .5s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:calc(.3s + var(--i)*.15s)}
.tl-fut{stroke:#f472b6;stroke-width:2.5;stroke-dasharray:5 5}
.tl-chk{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.v-tl.on .tl-m{animation:gvPop .6s .2s both}
@keyframes gvDraw{to{stroke-dashoffset:0}}
@keyframes gvGrow{to{transform:scaleX(1)}}
@keyframes gvPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
.tl-cap{text-align:center;font-weight:800;color:#a5f3fc;font-size:clamp(12px,2.6vw,15px);margin-top:-2px}
.v-bigi{align-self:center;width:clamp(70px,16vw,110px);aspect-ratio:1;border-radius:28px;display:grid;place-items:center;font-size:clamp(30px,7vw,48px);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 60%,transparent),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.2);margin-bottom:16px;box-shadow:0 0 60px -10px var(--c)}
.v-sum{margin:0;font-size:clamp(16px,3.8vw,25px);line-height:1.45;font-weight:800;text-align:center;padding:14px 16px;border-radius:20px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.1)}
/* uses */
.v-use{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);margin-bottom:8px}
.v-use>b{width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--c);color:#0b0820;font-weight:900}
.v-use strong{display:block;font-size:clamp(14px,3.1vw,19px)}
.v-use em{font-style:normal;color:#d4d0f5;font-size:clamp(13px,2.8vw,17px)}
.v-use.cur,.v-exr.cur,.v-frow.cur{background:color-mix(in srgb,var(--c) 22%,rgba(255,255,255,.06));border-color:color-mix(in srgb,var(--c) 60%,transparent);box-shadow:0 10px 30px -14px var(--c);transform:scale(1.02)}
/* formula */
.v-frow{display:flex;gap:12px;align-items:flex-start;margin-bottom:10px;padding:10px;border-radius:16px;border:1px solid transparent}
.v-fk{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;background:var(--k);color:#06101a;box-shadow:0 0 22px -4px var(--k)}
.v-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.v-chips span{padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.12);font-weight:800;font-size:clamp(12px,2.8vw,17px)}
.v-frow.on .v-chips span{animation:gvFly .55s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--j)*140ms)}
@keyframes gvFly{from{opacity:0;transform:translateX(-24px) scale(.6)}}
.v-chips i{font-style:normal;color:var(--k);font-weight:900}
.v-frow em{display:block;font-style:normal;margin-top:6px;color:#d4d0f5;font-size:clamp(13px,2.8vw,17px)}
/* morph */
.v-morph{display:flex;flex-direction:column;align-items:center}
.v-mos{position:relative;width:100%;min-height:clamp(150px,30vw,210px);perspective:900px}
.v-mo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;border-radius:24px;opacity:0!important;transform:rotateX(70deg) scale(.9)!important;transition:opacity .5s,transform .7s cubic-bezier(.2,.8,.2,1)}
.v-mo.show{opacity:1!important;transform:none!important}
.v-mo.k0{background:linear-gradient(150deg,rgba(34,197,94,.3),rgba(34,197,94,.06));border:1px solid rgba(34,197,94,.55)}
.v-mo.k1{background:linear-gradient(150deg,rgba(244,63,94,.3),rgba(244,63,94,.06));border:1px solid rgba(244,63,94,.55)}
.v-mo.k2{background:linear-gradient(150deg,rgba(56,189,248,.3),rgba(56,189,248,.06));border:1px solid rgba(56,189,248,.55)}
.v-mok{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900;background:rgba(255,255,255,.16);margin-bottom:10px}
.v-mo p{margin:0;font-size:clamp(18px,4.4vw,30px);font-weight:800;line-height:1.3}
.v-mo small{margin-top:8px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.75}
.v-mdots{display:flex;gap:8px;margin-top:14px}
.v-mdots i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.2);opacity:1;transform:none}
.v-mdots i.k0.on{background:#22c55e}.v-mdots i.k1.on{background:#f43f5e}.v-mdots i.k2.on{background:#38bdf8}
/* examples */
.v-exr{display:flex;gap:12px;align-items:center;padding:11px 14px;border-radius:15px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);border-left:4px solid var(--k);margin-bottom:9px;font-size:clamp(15px,3.3vw,21px);font-weight:700}
.v-exr b{color:var(--k);font-size:1.2em;width:18px;text-align:center}
.v-exr span{flex:1}
.v-exr>i{opacity:0;color:var(--c);transition:opacity .3s}
.v-exr.cur>i{opacity:1;animation:gvBeat .8s ease-in-out infinite}
@keyframes gvBeat{50%{transform:scale(1.25)}}
/* mistakes */
.v-mkr{margin-bottom:12px}
.v-w,.v-r{display:flex;gap:10px;align-items:center;font-size:clamp(14px,3.2vw,20px);padding:6px 12px;border-radius:12px}
.v-w{color:#fda4af}.v-w i{color:#f43f5e}
.v-w s{text-decoration:line-through;text-decoration-thickness:3px;text-decoration-color:transparent;transition:text-decoration-color .6s .5s}
.v-w.on s{text-decoration-color:#f43f5e}
.v-w.cur{animation:gvShake .5s .2s}
@keyframes gvShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.v-r{color:#bbf7d0;font-weight:800}.v-r i{color:#22c55e}
.v-r.cur{background:rgba(34,197,94,.14);box-shadow:0 0 0 1px rgba(34,197,94,.45)}
/* trick */
.v-mn{display:flex;flex-direction:column;align-items:center;text-align:center}
.v-brain{position:relative;width:70px;height:70px;border-radius:50%;display:grid;place-items:center;font-size:30px;color:#f0abfc;background:rgba(240,171,252,.14);margin-bottom:12px}
.v-brain b{position:absolute;width:6px;height:6px;border-radius:50%;background:#fde68a;animation:gvSpark 2.4s ease-in-out infinite}
.v-brain b:nth-of-type(1){top:-4px;left:30px}.v-brain b:nth-of-type(2){right:-6px;top:24px;animation-delay:.8s}.v-brain b:nth-of-type(3){left:-6px;bottom:10px;animation-delay:1.6s}
@keyframes gvSpark{50%{transform:scale(2);opacity:.2}}
.v-mnb{font-size:clamp(20px,4.8vw,34px);font-weight:900;line-height:1.3;padding:18px 22px;border-radius:24px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 45%,transparent),rgba(236,72,153,.3));border:1px solid rgba(255,255,255,.22);box-shadow:0 0 60px -12px var(--c)}
.v-mnb.on{animation:gvGlow 3s ease-in-out infinite}
@keyframes gvGlow{50%{box-shadow:0 0 80px -6px var(--c)}}
/* quick check */
.v-q{font-size:clamp(17px,4vw,26px);font-weight:800;margin:0 0 14px}
.v-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.v-opts span{display:flex;gap:8px;align-items:center;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1);font-weight:700;font-size:clamp(13px,2.9vw,18px);transition:background .4s,opacity .4s,transform .4s,box-shadow .4s}
.v-opts span b{width:26px;height:26px;flex:none;border-radius:8px;display:grid;place-items:center;background:rgba(255,255,255,.14);font-size:12px}
.v-opts.rev span{opacity:.35}
.v-opts.rev span.ok{opacity:1;background:rgba(34,197,94,.3);transform:scale(1.05);box-shadow:0 0 0 2px #22c55e,0 12px 30px -10px #22c55e}
.v-cd{position:absolute;right:7%;top:46px;width:64px;height:64px;display:grid;place-items:center}
.v-cd svg{position:absolute;inset:0;transform:rotate(-90deg)}
.v-cd circle{fill:rgba(0,0,0,.3);stroke:rgba(255,255,255,.15);stroke-width:4}
.v-cd circle.p{fill:none;stroke:#fde68a;stroke-dasharray:119.4;stroke-dashoffset:calc(119.4 * (1 - var(--p,1)));transition:stroke-dashoffset .2s linear}
.v-cd i{position:relative;font-style:normal;font-size:28px;font-weight:900}
.v-cd.on:not(.cur){opacity:0}
.v-why{margin:14px 0 0;color:#d4d0f5;font-size:clamp(13px,2.9vw,18px)}
/* recap */
.v-out{display:flex;flex-direction:column;align-items:center;text-align:center}
.v-star{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;font-size:32px;color:#facc15;background:rgba(250,204,21,.14);margin-bottom:14px;box-shadow:0 0 50px -8px #facc15}
.v-star.on{animation:gvSpinIn 1s cubic-bezier(.3,1.5,.5,1) both}
@keyframes gvSpinIn{from{transform:rotate(-180deg) scale(.2)}}
.v-big2{font-size:clamp(18px,4.4vw,30px);font-weight:900;line-height:1.35;margin:0 0 18px;max-width:22em}
.v-endb{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
/* Luna, captions, controls */
.gsv-luna{position:absolute;left:14px;bottom:78px;z-index:3;width:40px;height:40px;opacity:0;transition:opacity .4s;pointer-events:none}
.gsv-stage.started .gsv-luna{opacity:1}
.gsv-luna span{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:16px;background:linear-gradient(135deg,#a78bfa,#ec4899);box-shadow:0 0 0 calc(2px + var(--lv,0)*9px) rgba(167,139,250,.35),0 6px 18px rgba(0,0,0,.4);transition:box-shadow .08s}
.gsv-luna b{position:absolute;inset:-6px;border-radius:50%;border:1.5px solid rgba(236,72,153,.6);opacity:0}
.gsv-stage.talk .gsv-luna b{animation:gvRing 2s ease-out infinite}
.gsv-stage.talk .gsv-luna b+b{animation-delay:1s}
.gsv-cap{position:absolute;left:64px;right:5%;bottom:76px;z-index:3;text-align:center;pointer-events:none}
.gsv-cap span{display:inline;padding:4px 10px;border-radius:10px;background:rgba(5,4,20,.72);font-size:clamp(13px,2.9vw,17px);line-height:1.75;-webkit-box-decoration-break:clone;box-decoration-break:clone;font-weight:600;backdrop-filter:blur(6px)}
.gsv-cap span i{font-style:normal;color:rgba(255,255,255,.55);transition:color .15s}
.gsv-cap span i.on{color:#fff}
.gsv-cap small{display:block;margin-top:4px;color:#a7f3d0;font-size:clamp(12px,2.6vw,15px);text-shadow:0 1px 4px #000}
.gsv-cap small:empty{display:none}
.gsv-big{position:absolute;z-index:4;left:50%;top:46%;transform:translate(-50%,-50%);width:86px;height:86px;border-radius:50%!important;background:linear-gradient(135deg,#f43f5e,#8b5cf6)!important;font-size:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 0 0 12px rgba(255,255,255,.1),0 0 0 24px rgba(255,255,255,.05),0 16px 44px rgba(0,0,0,.6);transition:opacity .3s,transform .3s;animation:gvBreath 2.4s ease-in-out infinite}
.gsv-big i{margin-left:4px}
.gsv-big small{font-size:10px;font-weight:800;letter-spacing:.06em;opacity:.85}
@keyframes gvBreath{50%{box-shadow:0 0 0 16px rgba(255,255,255,.12),0 0 0 32px rgba(255,255,255,.04),0 16px 44px rgba(0,0,0,.6)}}
.gsv-stage.started .gsv-big{opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.7)}
.gsv-stage.started:not(.on):not(.end) .gsv-big{opacity:.92;pointer-events:auto;transform:translate(-50%,-50%) scale(.85)}
.gsv-stage:not(.started) .gsv-sc{filter:brightness(.75)}
@media(min-width:700px){.gsv-sc{padding-bottom:128px}}
.gsv-stage:not(.started) .gsv-sc,.gsv-stage:not(.cc) .gsv-sc{padding-bottom:96px}
.gsv-stage.wait .gsv-luna span{animation:gvBeat .8s infinite}
.gsv-bar{position:absolute;left:0;right:0;bottom:0;z-index:5;padding:18px 10px 8px;background:linear-gradient(transparent,rgba(3,2,14,.88))}
.gsv-seek{position:relative;height:20px;cursor:pointer;margin:0 6px;touch-action:none}
.gsv-track{position:absolute;left:0;right:0;top:8px;height:4px;display:flex;gap:3px}
.gsv-track i{flex:1;border-radius:3px;background:rgba(255,255,255,.22)}
#gsv-fill{position:absolute;left:0;top:8px;height:4px;border-radius:3px;background:linear-gradient(90deg,#22d3ee,var(--c),#f472b6);width:0;pointer-events:none}
#gsv-knob{position:absolute;top:4px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;box-shadow:0 0 10px var(--c);left:0;pointer-events:none}
.gsv-ctl{display:flex;align-items:center;gap:2px}
.gsv-b{width:38px;height:38px;flex:none;border-radius:11px!important;display:grid;place-items:center;color:#fff;font-size:14px}
.gsv-b:active{transform:scale(.9)}
.gsv-b.gsv-t{width:auto;padding:0 8px!important;font-weight:800;font-size:12.5px}
.gsv-b.on{color:#a7f3d0}
.gsv-time{font-size:12px;font-weight:700;color:rgba(255,255,255,.8);margin-left:4px;font-variant-numeric:tabular-nums;white-space:nowrap}
.gsv-sn{flex:1;min-width:0;font-size:12px;color:rgba(255,255,255,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px}
@media(max-width:420px){.gsv-sn{display:none}.gsv-time{flex:1}}
@media(max-width:340px){.gsv-b{width:32px}.gsv-time{font-size:11px}}
.gsv-scn{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-top:10px;padding-bottom:4px}
.gsv-scn::-webkit-scrollbar{display:none}
.gsv-scn button{flex:none;display:flex;gap:6px;align-items:center;height:34px;padding:0 11px!important;border-radius:11px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.08)!important;font-size:12.5px;font-weight:750;color:#c4c7e4}
.gsv-scn button b{font-size:11px;color:#8f93b8}
.gsv-scn button.on{background:rgba(167,139,250,.2)!important;border-color:#a78bfa!important;color:#fff}
.gsv-note{color:#a9acd0;font-size:13px;margin:6px 0 0}
.gsv-note:empty{display:none}
.gs-burst.in{top:45%}
/* liquid glass */
.gs-tab{background:linear-gradient(135deg,rgba(255,255,255,.11),rgba(255,255,255,.03))!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 6px 18px -10px rgba(0,0,0,.7);transition:transform .2s,background .25s,color .25s,box-shadow .25s}
.gs-tab:active{transform:scale(.95)}
.gs-tab.on{background:linear-gradient(135deg,#fff,#e9e6ff)!important;box-shadow:inset 0 1px 0 #fff,0 8px 24px -8px color-mix(in srgb,var(--c) 70%,transparent)}
@media(min-width:700px){.gs-tabs{flex-wrap:wrap;overflow:visible}}
.gs-tp .gs-card,.gs-tp .gs-use,.gs-tp .gs-cmpi,.gs-tp .gs-exr,.gs-tp .gs-mk,.gs-qv>div,.gs-mkp,.gs-chk{position:relative;overflow:hidden;background:linear-gradient(140deg,rgba(255,255,255,.085),rgba(255,255,255,.022) 60%,rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.13),inset 0 -1px 0 rgba(0,0,0,.25),0 14px 34px -22px rgba(0,0,0,.9)}
.gs-tp .gs-exr{border-left:3px solid var(--k)}
.gs-tp .gs-card::after,.gs-tp .gs-use::after,.gs-qv>div::after,.gs-tp .gs-form::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.09) 47%,transparent 58%);transform:translateX(-110%);pointer-events:none}
.gs-rv.in::after{animation:gsSheen 1.4s .25s ease both}
@keyframes gsSheen{to{transform:translateX(110%)}}
.gs-thero{backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 24px 60px -30px color-mix(in srgb,var(--c) 70%,#000)}
.gs-thero>*:not(.gs-blob){position:relative;z-index:1}
.gs-blob{position:absolute;z-index:0;width:220px;height:220px;right:-60px;top:-70px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 70%,transparent),transparent 65%);filter:blur(10px);opacity:.55;animation:gsBlob 12s ease-in-out infinite alternate;pointer-events:none}
.gs-blob.b2{left:-80px;right:auto;top:auto;bottom:-90px;background:radial-gradient(circle,rgba(236,72,153,.55),transparent 65%);animation-duration:15s;animation-delay:-5s}
@keyframes gsBlob{to{transform:translate(-30px,40px) scale(1.25)}}
/* reveal */
.gs-rv{opacity:0;transform:translateY(16px) scale(.985);transition:opacity .5s ease var(--rd,0ms),transform .65s cubic-bezier(.2,.8,.2,1) var(--rd,0ms)}
.gs-rv.in{opacity:1;transform:none;transition-delay:0s}
.gs-rv.in:active{transform:scale(.98)}
/* hero progress */
.gs-hs{display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap}
.gs-hring{position:relative;width:54px;height:54px;flex:none}
.gs-hring b{position:absolute;inset:0;display:grid;place-items:center;font-size:12.5px;font-weight:900}
.gs-hsd{flex:1;min-width:170px}
.gs-hsd small{display:block;color:#b9bcdb;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:5px}
.gs-hst{display:flex;gap:6px;flex-wrap:wrap}
.gs-hst span{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.1);font-size:12.5px;font-weight:750;color:#c9cbe6}
.gs-hst span.ok{background:rgba(34,197,94,.18);border-color:rgba(34,197,94,.5);color:#bbf7d0}
.gs-hnum{display:flex;gap:6px}
.gs-hnum span{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:6px 8px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);font-size:11px;color:#b9bcdb}
.gs-hnum b{font-size:17px;color:#fff;line-height:1.1}
@media(max-width:520px){.gs-hnum{width:100%}.gs-hnum span{flex:1}}
/* quick view */
.gs-qv{display:grid;gap:10px;margin-bottom:14px}
@media(min-width:700px){.gs-qv{grid-template-columns:1.3fr 1fr}.gs-qvs{grid-column:1/-1}}
.gs-qv>div{padding:14px;border-radius:20px}
.gs-qv small{display:flex;align-items:center;gap:7px;color:#b9bcdb;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px}
.gs-qv small i{color:var(--c)}
.gs-qvf .gs-fx{margin-bottom:10px}
.gs-qvm{background:linear-gradient(140deg,color-mix(in srgb,var(--c) 28%,transparent),rgba(236,72,153,.12))!important}
.gs-qvt{display:block;font-size:18px;line-height:1.35;font-weight:900}
.gs-qvs .gs-sig{margin:0}
/* top traps + check yourself */
.gs-mkp{padding:12px 14px;border-radius:20px}
.gs-mkpi{padding:8px 0}
.gs-mkpi+.gs-mkpi{border-top:1px solid rgba(255,255,255,.07)}
.gs-mkp .gs-link{margin-top:6px}
.gs-chk{padding:16px;border-radius:20px}
.gs-chk .gs-opts{margin-top:10px}
@media(prefers-reduced-motion:reduce){#gs *{animation:none!important;transition:none!important}.vs{transition:none;transform:none}.v-mo{transition:none}.gs-rv{opacity:1;transform:none}}
@media(min-width:900px){.gs-wrap{padding-top:22px}.gs-tools{gap:12px}}
`;
        D.head.appendChild(s);
    }

    W.GS = { open, close, openOld, _idx: idx, _topic: topic };
})();
