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
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; try { history.pushState({ gs: 1 }, ''); } catch (e) { } back(); }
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
        $$(RVSEL, root).forEach((el) => { if (el.closest('.sv,.gs-qc,#gs-qz')) return; if (el.parentNode !== last) { last = el.parentNode; k = 0; } el.classList.add('gs-rv'); el.style.setProperty('--rd', Math.min(k++, 6) * 55 + 'ms'); RIO.observe(el); });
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
            '<button type="button" class="gs-vcta" data-a="tab" data-t="video"><span><i class="fa-solid fa-play"></i></span><b>Watch the short video</b><small>Luna & Max · a fun 1–2 minute story</small></button><i class="gs-blob" aria-hidden="true"></i><i class="gs-blob b2" aria-hidden="true"></i></section>';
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
        h += '<button type="button" class="gs-vcta wide" data-a="tab" data-t="video"><span><i class="fa-solid fa-play"></i></span><b>Now watch Luna & Max</b><small>A short, funny video with the story, the rule and a quick quiz</small></button>';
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

    /* ----- the video: Grammar Shorts -----
       Every topic has its own short film (gr/s/<id>.json): Luna and Max act out a little story, Max makes the classic
       mistake, Luna fixes it, then the rule, examples, a memory trick and a quick poll. Two recorded voices (gr/a/<id>.mp3,
       timed by gr/v/<id>.json) drive the pictures; without a recording the device voice reads it. */
    const VSAY = (t) => String(t).replace(/\[\[|\]\]/g, '').replace(/_{2,}/g, ' blank ').replace(/…/g, '...').replace(/—/g, ', ').replace(/\//g, ' or ').replace(/\s+/g, ' ').trim();
    function vTimeline(title) {
        const s = String(title).toLowerCase();
        if (s.includes('future perfect continuous')) return { k: 'span', lab: 'until then, still going' };
        if (s.includes('future perfect')) return { k: 'done', lab: 'finished before a future point' };
        if (s.includes('future continuous')) return { k: 'wave', lab: 'in progress at a future time' };
        if (s.includes('past perfect continuous')) return { k: 'span', lab: 'going on up to a past point' };
        if (s.includes('past perfect')) return { k: 'two', lab: 'the earlier past' };
        if (s.includes('present perfect continuous') || s.includes('present perfect simple vs continuous')) return { k: 'span', lab: 'started before, still going' };
        if (s.includes('present perfect')) return { k: 'arc', lab: 'past action, result now' };
        if (s.includes('past continuous')) return { k: 'wave', lab: 'in progress in the past' };
        if (s.includes('used to') || s.includes('would for past')) return { k: 'dots', lab: 'repeated in the past, not now' };
        if (s.includes('past simple') || s.includes('narrative')) return { k: 'point', lab: 'finished in the past' };
        if (s.includes('present continuous')) return { k: 'wave', lab: 'happening around now' };
        if (s.includes('present simple')) return { k: 'dots', lab: 'always, usually, every day' };
        if (s.includes('going to') || s.includes('will') || s.includes('future') || s.includes('about to')) return { k: 'point', lab: 'the future' };
        return null;
    }
    /* where each timeline shape sits on the line: past ... now ... future */
    const TLP = { point: { at: .22 }, two: { a: .12, b: .32 }, arc: { from: .22, to: .5 }, span: { from: .18, to: .5 }, wave: { from: .38, to: .62 }, dots: { from: .08, to: .92 }, done: { at: .8 } };
    function tlSvg(v, title) {
        const tl = Object.assign({}, TLP[v.k] || TLP.point), s = String(title || '').toLowerCase();
        if (v.k === 'point' && /future|will|going to|about to/.test(s)) tl.at = .78;
        if (v.k === 'span' && /future/.test(s)) { tl.from = .5; tl.to = .85; }
        if (v.k === 'span' && /past perfect/.test(s)) { tl.from = .08; tl.to = .3; }
        if (v.k === 'wave' && /past/.test(s)) { tl.from = .12; tl.to = .32; }
        if (v.k === 'wave' && /future/.test(s)) { tl.from = .66; tl.to = .86; }
        if (v.k === 'dots' && /used to|would/.test(s)) { tl.from = .06; tl.to = .34; }
        const X = (p) => (30 + 540 * p).toFixed(1), Y = 86; let m = '';
        if (v.k === 'point') m = '<circle class="tl-pt" cx="' + X(tl.at) + '" cy="' + Y + '" r="13"/><circle class="tl-pulse" cx="' + X(tl.at) + '" cy="' + Y + '" r="13"/>';
        else if (v.k === 'two') m = '<circle class="tl-pt b" cx="' + X(tl.a) + '" cy="' + Y + '" r="12"/><text x="' + X(tl.a) + '" y="' + (Y - 22) + '">1st</text><circle class="tl-pt" cx="' + X(tl.b) + '" cy="' + Y + '" r="12"/><text x="' + X(tl.b) + '" y="' + (Y - 22) + '">2nd</text>';
        else if (v.k === 'arc') m = '<circle class="tl-pt" cx="' + X(tl.from) + '" cy="' + Y + '" r="12"/><path class="tl-draw" d="M' + X(tl.from) + ' ' + (Y - 14) + ' Q' + ((+X(tl.from) + +X(tl.to)) / 2) + ' ' + (Y - 84) + ' ' + X(tl.to) + ' ' + (Y - 16) + '"/><circle class="tl-pulse" cx="' + X(tl.to) + '" cy="' + Y + '" r="11"/>';
        else if (v.k === 'span') m = '<rect class="tl-bar" x="' + X(tl.from) + '" y="' + (Y - 8) + '" width="' + (X(tl.to) - X(tl.from)) + '" height="16" rx="8"/><circle class="tl-pt" cx="' + X(tl.to) + '" cy="' + Y + '" r="11"/>';
        else if (v.k === 'wave') { let d = 'M' + X(tl.from) + ' ' + Y; const a = +X(tl.from), b = +X(tl.to); for (let x = a; x <= b; x += 4) d += ' L' + x.toFixed(1) + ' ' + (Y + Math.sin((x - a) / 7) * 10).toFixed(1); m = '<path class="tl-draw" d="' + d + '"/>'; }
        else if (v.k === 'dots') { const a = +X(tl.from), b = +X(tl.to); for (let i = 0; i < 7; i++) m += '<circle class="tl-dot" style="--i:' + i + '" cx="' + (a + (b - a) * i / 6).toFixed(1) + '" cy="' + Y + '" r="8"/>'; }
        else if (v.k === 'done') m = '<line class="tl-fut" x1="' + X(.9) + '" y1="' + (Y - 40) + '" x2="' + X(.9) + '" y2="' + (Y + 26) + '"/><circle class="tl-pt" cx="' + X(tl.at) + '" cy="' + Y + '" r="13"/><path class="tl-chk" d="M' + (X(tl.at) - 6) + ' ' + Y + ' l5 5 l8 -10"/>';
        return '<svg class="tl" viewBox="0 0 600 140" aria-hidden="true"><defs><linearGradient id="tlg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs>' +
            '<line class="tl-ax" x1="20" y1="' + Y + '" x2="580" y2="' + Y + '"/><path class="tl-ax" d="M568 ' + (Y - 8) + ' L582 ' + Y + ' L568 ' + (Y + 8) + '"/>' +
            '<line class="tl-now" x1="300" y1="' + (Y - 46) + '" x2="300" y2="' + (Y + 28) + '"/><text class="tl-lb" x="90" y="' + (Y + 44) + '">PAST</text><text class="tl-lb now" x="300" y="' + (Y + 50) + '">NOW</text><text class="tl-lb" x="510" y="' + (Y + 44) + '">FUTURE</text>' +
            '<g class="tl-m">' + m + '</g></svg>';
    }
    /* a film for topics that have no script file: built from the lesson itself */
    function vAuto(t) {
        const v = t.video || {}, E = t.examples, m = t.mistakes[0], q = t.quiz[0], B = [];
        B.push({ who: 'luna', say: v.hook || ('Let\'s learn ' + t.title + '!'), v: { t: 'hook', big: t.title, emoji: '✨' } });
        sentences(v.story || '').slice(0, 3).forEach((x, i) => B.push({ who: i % 2 ? 'max' : 'luna', say: x, v: { t: 'bubble' } }));
        B.push({ who: 'luna', say: t.summary, v: { t: 'bubble', emoji: '💡' } });
        const tl = (t.cat === 'Tenses' || t.cat === 'Future') ? vTimeline(t.title) : null;
        if (tl) B.push({ who: 'luna', say: 'Look at the timeline.', v: { t: 'timeline', k: tl.k, lab: tl.lab } });
        B.push({ who: 'luna', say: 'Here is the formula. For example: ' + t.forms[0].e, v: { t: 'formula', parts: String(t.forms[0].f).split(/\s\+\s/).slice(0, 5) } });
        B.push({ who: 'max', say: E.pos[0], v: { t: 'example', text: E.pos[0], tag: '+' } });
        B.push({ who: 'luna', say: E.neg[0], v: { t: 'example', text: E.neg[0], tag: '-' } });
        B.push({ who: 'max', say: E.q[0], v: { t: 'example', text: E.q[0], tag: '?' } });
        B.push({ who: 'max', say: m.w, v: { t: 'wrong', text: m.w } });
        B.push({ who: 'luna', say: 'Careful! We say: ' + m.r, v: { t: 'fix', text: '[[' + m.r + ']]' } });
        B.push({ who: 'luna', say: v.mnemonic || t.summary, v: { t: 'trick', text: v.mnemonic || t.summary, emoji: '🧠' } });
        B.push({ who: 'luna', say: 'Quick quiz! ' + q.q, v: { t: 'quiz', q: q.q, o: q.o, a: q.a } });
        B.push({ who: 'luna', say: 'The answer is ' + q.o[q.a] + '. ' + q.why, v: { t: 'reveal' } });
        B.push({ who: 'luna', say: (v.outro || '') + ' Now take the quiz!', v: { t: 'outro', big: 'You got this!', emoji: '🚀' } });
        return { id: t.id, title: t.title, vibe: 'school', beats: B, auto: 1 };
    }
    /* beats, plus a silent 3-second countdown after the poll: line for line the same list the recording was cut from */
    function vFlat(sc) { const f = []; sc.beats.forEach((b, i) => { f.push({ bi: i, b }); if ((b.v || {}).t === 'quiz') f.push({ bi: i, b, cd: 3 }); }); return f; }
    const vHL = (s) => esc(String(s)).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
    const VIBE = { party: ['🎉', '🎈', '🥳', '✨'], space: ['🚀', '🪐', '⭐', '🌙'], food: ['🍕', '🍩', '🍜', '☕'], sport: ['⚽', '🏀', '🏆', '🔥'], travel: ['✈️', '🧳', '🗺️', '🌴'], school: ['📚', '✏️', '💡', '⭐'], music: ['🎵', '🎤', '🎧', '🎶'], detective: ['🔍', '🕵️', '🗝️', '❓'], cinema: ['🎬', '🍿', '🎥', '⭐'], nature: ['🌿', '🌸', '🦋', '☀️'], city: ['🏙️', '🚕', '☕', '✨'], ocean: ['🌊', '🐠', '🐚', '🏝️'] };
    /* the cast: drawn here, no images to load */
    const CAST = {
        luna: '<svg viewBox="0 0 200 230" aria-hidden="true"><path d="M26 232c4-52 36-74 74-74s70 22 74 74z" fill="#8b5cf6"/><path d="M70 170c10 12 50 12 60 0" fill="none" stroke="#c4b5fd" stroke-width="6" stroke-linecap="round"/><rect x="88" y="136" width="24" height="26" rx="10" fill="#f6c9ad"/>' +
            '<path d="M44 104c-6-58 30-84 58-84s62 22 56 84c-2 22-8 40-12 46H56c-6-8-11-26-12-46z" fill="#2e1f5e"/><circle cx="100" cy="96" r="50" fill="#ffd8c2"/>' +
            '<path d="M50 92c2-40 26-58 52-58 30 0 50 22 50 52-18-4-40-16-50-32-8 18-30 34-52 38z" fill="#3b2a78"/><path d="M134 40a14 14 0 1 0 10 24 11 11 0 1 1-10-24z" fill="#fde047"/>' +
            '<g class="ch-eyes"><ellipse cx="80" cy="100" rx="7" ry="9" fill="#1e1b4b"/><ellipse cx="120" cy="100" rx="7" ry="9" fill="#1e1b4b"/><circle cx="82.5" cy="96.5" r="2.6" fill="#fff"/><circle cx="122.5" cy="96.5" r="2.6" fill="#fff"/></g>' +
            '<g class="ch-brow"><path d="M70 84q10-6 20 0M110 84q10-6 20 0" stroke="#3b2a78" stroke-width="4" fill="none" stroke-linecap="round"/></g><circle cx="68" cy="116" r="8" fill="#fb7185" opacity=".35"/><circle cx="132" cy="116" r="8" fill="#fb7185" opacity=".35"/>' +
            '<path class="ch-mc" d="M88 122q12 12 24 0" stroke="#9f1239" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse class="ch-mo" cx="100" cy="124" rx="11" ry="9" fill="#9f1239"/></svg>',
        max: '<svg viewBox="0 0 200 230" aria-hidden="true"><path d="M26 232c4-52 36-74 74-74s70 22 74 74z" fill="#0d9488"/><path d="M84 160l16 22 16-22" fill="#f0fdfa"/><rect x="88" y="136" width="24" height="26" rx="10" fill="#d9a07a"/><circle cx="100" cy="96" r="50" fill="#eab38c"/>' +
            '<path d="M48 88c-6-30 18-56 52-56 36 0 58 22 52 54-6-10-14-16-22-18 2 8 0 14-4 16-4-10-14-18-26-20 2 8-2 14-8 16-2-8-10-14-18-14-8 6-16 14-26 22z" fill="#3f2a1d"/>' +
            '<g class="ch-eyes"><ellipse cx="80" cy="100" rx="6.5" ry="8.5" fill="#1f2937"/><ellipse cx="120" cy="100" rx="6.5" ry="8.5" fill="#1f2937"/><circle cx="82" cy="96.5" r="2.4" fill="#fff"/><circle cx="122" cy="96.5" r="2.4" fill="#fff"/></g>' +
            '<g fill="none" stroke="#111827" stroke-width="3.5"><circle cx="80" cy="100" r="15"/><circle cx="120" cy="100" r="15"/><path d="M95 100h10"/></g>' +
            '<g class="ch-brow"><path d="M68 78q12-6 24 0M108 78q12-6 24 0" stroke="#3f2a1d" stroke-width="4.5" fill="none" stroke-linecap="round"/></g><g fill="#a16207" opacity=".35"><circle cx="70" cy="120" r="2"/><circle cx="76" cy="124" r="2"/><circle cx="130" cy="120" r="2"/><circle cx="124" cy="124" r="2"/></g>' +
            '<path class="ch-mc" d="M88 124q12 10 24 0" stroke="#7c2d12" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse class="ch-mo" cx="100" cy="126" rx="11" ry="9" fill="#7c2d12"/></svg>'
    };
    const WHO = { luna: 'Luna', max: 'Max' };
    function vCard(f, t) {
        const v = f.b.v || { t: 'bubble' }, who = f.b.who === 'max' ? 'max' : 'luna';
        switch (v.t) {
            case 'hook': return '<div class="sc sc-hook"><span class="sc-emo big">' + esc(v.emoji || '✨') + '</span><h3>' + String(v.big || '').split(/\s+/).map((w, i) => '<span style="--i:' + i + '">' + esc(w) + '</span>').join(' ') + '</h3></div>';
            case 'wrong': return '<div class="sc sc-wrong"><span class="sc-stamp no"><i class="fa-solid fa-xmark"></i></span><p>' + esc(v.text) + '</p><small>Hmm… is that right?</small></div>';
            case 'fix': return '<div class="sc sc-fix"><span class="sc-stamp ok"><i class="fa-solid fa-check"></i></span><p>' + vHL(v.text) + '</p><small>That’s it!</small></div>';
            case 'formula': return '<div class="sc sc-form"><span class="sc-tag"><i class="fa-solid fa-square-root-variable"></i> The formula</span><div class="sc-chips">' + (v.parts || []).map((p, i) => (i ? '<i class="sc-plus" style="--i:' + i + '">+</i>' : '') + '<span style="--i:' + i + '">' + esc(p) + '</span>').join('') + '</div></div>';
            case 'example': { const k = v.tag === '-' ? ['−', 'neg', 'Negative'] : v.tag === '?' ? ['?', 'q', 'Question'] : ['+', 'pos', 'Positive']; return '<div class="sc sc-ex ' + k[1] + '"><span class="sc-tag"><b>' + k[0] + '</b> ' + k[2] + '</span><p>' + vHL(v.text) + '</p></div>'; }
            case 'compare': return '<div class="sc sc-cmp"><div class="sc-c a"><small>' + esc(v.a.label) + '</small><p>' + vHL(v.a.text) + '</p></div><span class="sc-vs">VS</span><div class="sc-c b"><small>' + esc(v.b.label) + '</small><p>' + vHL(v.b.text) + '</p></div></div>';
            case 'timeline': return '<div class="sc sc-tl"><span class="sc-tag"><i class="fa-solid fa-clock"></i> On the timeline</span>' + tlSvg(v, t.title) + '<p class="sc-tll">' + esc(v.lab || '') + '</p></div>';
            case 'list': return '<div class="sc sc-list">' + (v.emoji ? '<span class="sc-emo">' + esc(v.emoji) + '</span>' : '') + (v.items || []).map((x, i) => '<span style="--i:' + i + '">' + esc(x) + '</span>').join('') + '</div>';
            case 'trick': return '<div class="sc sc-trick"><span class="sc-emo big">' + esc(v.emoji || '🧠') + '</span><span class="sc-tag"><i class="fa-solid fa-wand-magic-sparkles"></i> Remember</span><p>' + esc(v.text) + '</p><i class="sc-spk s1"></i><i class="sc-spk s2"></i><i class="sc-spk s3"></i></div>';
            case 'quiz': return '<div class="sc sc-quiz"><span class="sc-tag"><i class="fa-solid fa-square-poll-horizontal"></i> Quick poll</span><p>' + esc(String(v.q).replace(/_{2,}/g, '_____')) + '</p><div class="sc-opts">' + (v.o || []).map((o, i) => '<span class="' + (i === v.a ? 'ok' : '') + '" style="--i:' + i + '"><b>' + 'ABCD'[i] + '</b>' + esc(o) + '<em></em></span>').join('') + '</div><div class="sc-cd"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="p" cx="22" cy="22" r="19"/></svg><i>3</i></div></div>';
            case 'outro': return '<div class="sc sc-out"><span class="sc-emo big">' + esc(v.emoji || '🚀') + '</span><h3>' + esc(v.big || '') + '</h3><div class="sc-endb"><button type="button" class="gs-btn gs-pri" data-a="tab" data-t="quiz"><i class="fa-solid fa-circle-check"></i> Take the quiz</button><button type="button" class="gs-btn" data-a="vreplay"><i class="fa-solid fa-rotate-left"></i> Watch again</button></div></div>';
            default: return '<div class="sc sc-bub ' + who + '">' + (v.emoji ? '<span class="sc-emo">' + esc(v.emoji) + '</span>' : '') + '<div class="sc-bb"><b>' + WHO[who] + '</b><p class="kq"></p><small class="kt"></small></div></div>';
        }
    }

    /* ---- the player ---- */
    let VP = null, VPN = null, VTOK = 0;
    const RATES = [0.9, 1, 1.15, 1.3];
    const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    T.video = (t) => {
        if (RATES.indexOf(SP.rate) < 0) SP.rate = 1;
        VPN = { t, sc: null, flat: [], cues: null, dur: 0, audio: null, mode: 'tts', cur: -1, on: false, tok: ++VTOK, cc: LSg('gs_cc', true), sfx: LSg('gs_sfx', true), tr: {}, raf: 0, ended: false, dead: false, ready: false };
        const fs = (D.fullscreenEnabled || D.webkitFullscreenEnabled);
        return '<div class="sv" id="gsv" style="--c:' + cm(t.cat).c + '"><div class="sv-stage' + (VPN.cc ? ' cc' : '') + '" id="gsv-stage" data-vibe="school">' +
            '<div class="sv-bg" aria-hidden="true"><i></i><i></i><i></i><u></u></div><div class="sv-fx" id="sv-fx" aria-hidden="true"></div>' +
            '<div class="sv-top"><div class="sv-seg" id="sv-seg"></div><div class="sv-hd"><span class="sv-av"><i class="fa-solid fa-moon"></i></span><div><b id="sv-ttl">' + esc(t.title) + '</b><small>LunaRise Grammar · ' + esc(t.level) + '</small></div></div></div>' +
            '<div class="sv-card" id="sv-card"></div>' +
            '<div class="sv-cap" id="gsv-cap" aria-live="polite" hidden><p></p><small></small></div>' +
            '<div class="sv-cast" aria-hidden="true"><div class="sv-ch luna" id="ch-luna">' + CAST.luna + '<span class="sv-name">Luna</span><span class="sv-re"></span></div><div class="sv-ch max" id="ch-max">' + CAST.max + '<span class="sv-name">Max</span><span class="sv-re"></span></div></div>' +
            '<button type="button" class="sv-tap" data-a="vplay" aria-label="Play or pause"></button>' +
            '<div class="sv-rail"><button type="button" class="sv-rb' + (FAV.has(t.id) ? ' on' : '') + '" data-a="vfav" aria-label="Save topic" aria-pressed="' + FAV.has(t.id) + '"><i class="fa-solid fa-heart"></i><small>Save</small></button>' +
            '<button type="button" class="sv-rb' + (VPN.cc ? ' on' : '') + '" data-a="vcc" aria-label="Captions" aria-pressed="' + !!VPN.cc + '"><i class="fa-solid fa-closed-captioning"></i><small>CC</small></button>' +
            '<button type="button" class="sv-rb" data-a="vspeed" aria-label="Speed ' + SP.rate + '×"><i class="fa-solid fa-gauge-high"></i><small id="sv-rate">' + SP.rate + '×</small></button>' +
            '<button type="button" class="sv-rb' + (VPN.sfx ? ' on' : '') + '" data-a="vsfx" aria-label="Sound effects" aria-pressed="' + !!VPN.sfx + '"><i class="fa-solid fa-wand-magic-sparkles"></i><small>FX</small></button>' +
            (fs ? '<button type="button" class="sv-rb" data-a="vfs" aria-label="Full screen"><i class="fa-solid fa-expand"></i><small>Full</small></button>' : '') + '</div>' +
            '<button type="button" class="sv-big" data-a="vplay" aria-label="Play the video"><i class="fa-solid fa-play"></i></button>' +
            '<div class="sv-bar"><button type="button" class="sv-pp" id="gsv-pp" data-a="vplay" aria-label="Play or pause"><i class="fa-solid fa-play"></i></button><div class="sv-seek" id="gsv-seek" data-a="vseek" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><b id="gsv-fill"></b><u id="gsv-knob"></u></div><span class="sv-time" id="gsv-time">0:00</span></div>' +
            '</div><div class="sv-side"><h2 class="gs-h2"><i class="fa-solid fa-film"></i> <span id="sv-st">' + esc(t.title) + '</span></h2><div class="sv-scr" id="sv-scr"><div class="gs-load"><i></i><i></i><i></i></div></div>' +
            '<p class="gsv-note" id="gsv-note">' + (SP.ok ? '' : 'Captions only: this device has no English voice.') + '</p></div></div>';
    };
    TA.video = () => {
        if (!VPN) return; if (VP && VP !== VPN) { VP.dead = true; vPause(); } VP = VPN; VPN = null; const P0 = VP, id = encodeURIComponent(P0.t.id);
        fetchT('gr/s/' + id + '.json?v=' + DV, 8000).catch(() => null).then((sc) => {
            if (VP !== P0 || P0.dead || !EL || !$('#gsv', EL)) return;
            const okb = (b) => b && typeof b.say === 'string' && b.say.trim() && (!b.v || typeof b.v === 'object');
            P0.sc = sc && Array.isArray(sc.beats) && sc.beats.length && sc.beats.every(okb) ? sc : vAuto(P0.t); P0.flat = vFlat(P0.sc);
            try { P0.ready = true; vSetup(); } catch (e) { P0.sc = vAuto(P0.t); P0.flat = vFlat(P0.sc); vSetup(); return; }
            if (P0.sc.auto) return;
            return fetch('gr/v/' + id + '.json?v=' + DV).then((r) => r.ok ? r.json() : null).then((j) => {
                if (VP !== P0 || P0.dead || P0.on || !EL || !$('#gsv', EL) || !j || !Array.isArray(j.c) || j.c.length !== P0.flat.length) return;
                const a = new Audio(); a.preload = 'metadata'; a.src = 'gr/a/' + id + '.mp3?v=' + DV;
                try { a.preservesPitch = true; a.playbackRate = SP.rate; } catch (e) { }
                a.addEventListener('ended', () => { if (VP === P0) vEnd(); });
                a.addEventListener('error', () => { if (VP !== P0 || P0.dead || P0.mode !== 'audio') return; const was = P0.on; if (was) vPause(); P0.mode = 'tts'; P0.audio = null; P0.next = Math.max(0, P0.cur); vTime(0); if (was) vPlay(); });
                a.addEventListener('pause', () => { if (VP === P0 && P0.on && !a.ended) vPause(); });
                a.addEventListener('waiting', () => { const s = $('#gsv-stage', EL); if (s && VP === P0) s.classList.add('wait'); });
                a.addEventListener('playing', () => { const s = $('#gsv-stage', EL); if (s && VP === P0) s.classList.remove('wait'); });
                P0.cues = j.c; P0.dur = j.d || j.c[j.c.length - 1][1]; P0.audio = a; P0.mode = 'audio';
                const n = $('#gsv-note', EL); if (n) n.textContent = '';
                vTime(0);
            });
        }).catch(() => { });
    };
    function vSetup() {
        const P0 = VP, st = $('#gsv-stage', EL); if (!st) return;
        st.dataset.vibe = VIBE[P0.sc.vibe] ? P0.sc.vibe : 'school';
        const tt = $('#sv-ttl', EL); if (tt) tt.textContent = P0.sc.title || P0.t.title;
        const s2 = $('#sv-st', EL); if (s2) s2.textContent = P0.sc.title || P0.t.title;
        $('#sv-seg', EL).innerHTML = P0.sc.beats.map(() => '<i><b></b></i>').join('');
        const em = VIBE[st.dataset.vibe];
        $('#sv-fx', EL).innerHTML = REDUCED ? '' : Array.from({ length: 9 }, (_, i) => '<span style="--x:' + ((i * 37) % 100) + '%;--d:' + (i * 1.7).toFixed(1) + 's;--s:' + (0.7 + (i % 3) * 0.25) + '">' + em[i % em.length] + '</span>').join('');
        $('#sv-scr', EL).innerHTML = P0.flat.map((f, i) => f.cd ? '' : '<button type="button" class="sv-line ' + (f.b.who === 'max' ? 'max' : 'luna') + '" data-a="vgo" data-i="' + i + '"><b>' + WHO[f.b.who === 'max' ? 'max' : 'luna'] + '</b>' + X(VSAY(f.b.say), '', 'span') + '</button>').join('');
        applyTr(); vTrPrefetch();
        vBeat(0, true);
    }
    function vTrPrefetch() {
        const l = LG(S.lang); if (!l || !VP || !VP.ready) return; const P0 = VP, all = [];
        P0.flat.forEach((f) => { if (!f.cd) all.push(VSAY(f.b.say)); });
        trBatch(all, l.c).then((r) => { if (VP !== P0) return; all.forEach((t, i) => { if (r[i]) P0.tr[t] = r[i]; }); P0.capI = -1; });
    }
    /* sound effects, made on the spot */
    let AC = null;
    function sfx(k) {
        if (!VP || !VP.sfx || !VP.on || REDUCED) return;
        try {
            if (!AC) AC = new (W.AudioContext || W.webkitAudioContext)(); if (AC.state !== 'running') return;
            const t0 = AC.currentTime, g = AC.createGain(); g.connect(AC.destination);
            const tone = (type, f0, f1, dur, vol, at) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0 + (at || 0)); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + (at || 0) + dur); gg.gain.setValueAtTime(vol, t0 + (at || 0)); gg.gain.exponentialRampToValueAtTime(.0001, t0 + (at || 0) + dur); o.connect(gg); gg.connect(g); o.start(t0 + (at || 0)); o.stop(t0 + (at || 0) + dur + .02); };
            if (k === 'pop') tone('sine', 520, 260, .09, .07);
            else if (k === 'whoosh') { const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .35, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(3000, t0 + .3); const gg = AC.createGain(); gg.gain.value = .06; n.connect(f); f.connect(gg); gg.connect(g); n.start(t0); }
            else if (k === 'ding') { tone('sine', 880, 0, .45, .07); tone('sine', 1320, 0, .5, .05, .09); }
            else if (k === 'buzz') tone('square', 150, 120, .2, .03);
            else if (k === 'tick') tone('triangle', 1100, 0, .05, .05);
            else if (k === 'tada') { tone('triangle', 523, 0, .18, .06); tone('triangle', 659, 0, .18, .06, .1); tone('triangle', 784, 0, .4, .07, .2); }
        } catch (e) { }
    }
    const SFXOF = { hook: 'whoosh', wrong: 'buzz', fix: 'ding', formula: 'pop', example: 'pop', compare: 'whoosh', timeline: 'whoosh', list: 'pop', trick: 'ding', quiz: 'whoosh', reveal: 'tada', outro: 'tada' };
    const REACT = { wrong: ['max', '😅'], fix: ['luna', '✨'], reveal: ['luna', '🎉'], quiz: ['max', '🤔'], trick: ['max', '🤯'], outro: ['max', '🙌'], hook: ['max', '👀'] };
    /* a new moment of the film */
    function vBeat(idx, quiet) {
        if (!VP || !EL || !VP.ready) return; const f = VP.flat[idx]; if (!f) return;
        const st = $('#gsv-stage', EL), card = $('#sv-card', EL); if (!st || !card) return;
        const v = f.b.v || { t: 'bubble' }, kind = f.cd ? 'cd' : v.t || 'bubble';
        const who = f.b.who === 'max' ? 'max' : 'luna';
        ['luna', 'max'].forEach((w) => { const c = $('#ch-' + w, EL); if (c) { c.classList.toggle('talk', !f.cd && w === who); c.classList.toggle('dim', !f.cd && w !== who); } });
        st.dataset.k = kind;
        const quizCard = () => { let q = card.querySelector('.sc-quiz:not(.out)'); if (!q) { let qi = idx; while (qi > 0 && (VP.flat[qi].b.v || {}).t !== 'quiz') qi--; card.innerHTML = vCard(VP.flat[qi], VP.t); q = card.querySelector('.sc-quiz:not(.out)'); if (q) q.classList.add('in'); } return q; };
        if (kind === 'cd') { const q = quizCard(); if (q) { q.classList.add('cd'); q.classList.remove('rev'); } }
        else if (kind === 'reveal') { const q = quizCard(); if (q) { q.classList.remove('cd'); if (!q.classList.contains('rev')) { q.classList.add('rev'); if (!quiet) burstIn(); } } }
        else {
            $$(':scope > .sc', card).forEach((o) => { if (REDUCED) { o.remove(); return; } o.classList.add('out'); setTimeout(() => o.remove(), 380); });
            const w = D.createElement('div'); w.innerHTML = vCard(f, VP.t); const n = w.firstElementChild; card.appendChild(n);
            requestAnimationFrame(() => n.classList.add('in'));
        }
        const r = REACT[kind]; if (r && !quiet) { const e = $('#ch-' + r[0] + ' .sv-re', EL); if (e) { e.textContent = r[1]; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); } }
        if (!quiet) { sfx(SFXOF[kind] || (kind === 'bubble' ? 'pop' : '')); if (kind === 'cd') sfx('tick'); }
        $$('#sv-scr .sv-line', EL).forEach((b) => b.classList.toggle('on', +b.dataset.i === idx || (f.cd && +b.dataset.i === idx - 1)));
        const ln = $('#sv-scr .sv-line.on', EL); if (ln && VP.on) { const box = $('#sv-scr', EL); if (box && box.scrollHeight > box.clientHeight) box.scrollTop = ln.offsetTop - box.offsetTop - 40; }
        st.classList.toggle('end', kind === 'outro');
        VP.capI = -1;
    }
    /* captions: a few words at a time, the spoken word lights up */
    function vCap(idx, p) {
        const c = $('#gsv-cap', EL); if (!c || !VP) return; const f = VP.flat[idx];
        const bub = f && !f.cd && (!f.b.v || f.b.v.t === 'bubble' || !f.b.v.t);
        const text = f && !f.cd ? VSAY(f.b.say) : '';
        c.hidden = !text || bub || !VP.cc;
        const tq = bub ? $('#sv-card .sc-bub:not(.out) .kq', EL) : c.querySelector('p'), ts = bub ? $('#sv-card .sc-bub:not(.out) .kt', EL) : c.querySelector('small');
        if (!tq || !text) return;
        const ws = text.split(/\s+/), tot = text.length; let a = ws.length - 1;
        if (p != null) { let acc = 0; for (let i = 0; i < ws.length; i++) { acc += ws[i].length + 1; if (acc / tot > p + .02) { a = i; break; } } }
        const chunk = bub ? null : Math.floor(a / 6), from = bub ? 0 : chunk * 6, to = bub ? ws.length : Math.min(ws.length, from + 6), key = idx + ':' + from;
        if (VP.capI !== key) {
            VP.capI = key;
            tq.innerHTML = ws.slice(from, to).map((w, i) => '<i data-w="' + (from + i) + '">' + esc(w) + '</i>').join(' ');
            if (ts) { ts.textContent = VP.cc ? (VP.tr[text] || '') : ''; const l = LG(S.lang); ts.dir = l && l.rtl ? 'rtl' : 'auto'; }
        }
        tq.querySelectorAll('i').forEach((w) => { const k = +w.dataset.w; w.className = k < a ? 'on' : k === a ? 'on a' : ''; });
    }
    function vTime(tm) {
        if (!VP || !EL) return;
        const fill = $('#gsv-fill', EL), knob = $('#gsv-knob', EL), tl = $('#gsv-time', EL), sk = $('#gsv-seek', EL);
        let frac;
        if (VP.mode === 'audio' && VP.dur) { frac = Math.min(1, tm / VP.dur); if (tl) tl.textContent = mmss(tm) + ' / ' + mmss(VP.dur); }
        else { frac = VP.cur < 0 ? 0 : (VP.cur + 1) / Math.max(1, VP.flat.length); if (tl) tl.textContent = Math.max(1, (VP.cur < 0 ? 0 : VP.flat[VP.cur].bi) + 1) + ' / ' + (VP.sc ? VP.sc.beats.length : 1); }
        if (fill) fill.style.width = (frac * 100).toFixed(2) + '%'; if (knob) knob.style.left = (frac * 100).toFixed(2) + '%';
        if (sk) sk.setAttribute('aria-valuenow', Math.round(frac * 100));
    }
    function vSeg(bi, fr) { const s = $$('#sv-seg b', EL); s.forEach((b, i) => { b.style.transform = 'scaleX(' + (i < bi ? 1 : i > bi ? 0 : Math.max(0, Math.min(1, fr)).toFixed(3)) + ')'; }); }
    /* show line `idx` at audio time `tm` (null: device voice) */
    function vShow(idx, tm) {
        if (!VP || !EL || idx < 0 || !VP.ready) return;
        const f = VP.flat[idx]; if (!f) return;
        if (VP.cur !== idx) { VP.cur = idx; vBeat(idx); }
        let p = null;
        if (tm != null && VP.cues) { const c = VP.cues[idx]; p = Math.max(0, Math.min(1, (tm - c[0]) / Math.max(.2, c[1] - c[0]))); }
        else if (f.cd) p = VP.cdp || 0;
        else if (VP.p0) p = 0;
        if (f.cd) { const q = $('#sv-card .sc-quiz:not(.out)', EL); if (q) { const left = f.cd * (1 - (p || 0)); const i = q.querySelector('.sc-cd i'); const n = Math.max(1, Math.ceil(left)); if (i && i.textContent !== String(n)) { i.textContent = n; sfx('tick'); } q.style.setProperty('--p', Math.max(0, Math.min(1, left / f.cd)).toFixed(3)); } }
        vCap(idx, f.cd ? null : p);
        vSeg(f.bi, f.cd ? 1 : (p == null ? 1 : p));
        vTime(tm != null ? tm : 0);
    }
    function burstIn() {
        if (REDUCED || !EL) return; const st = $('#gsv-stage', EL); if (!st) return;
        const b = D.createElement('div'); b.className = 'gs-burst in'; b.setAttribute('aria-hidden', 'true');
        b.innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="--x:' + (Math.random() * 2 - 1).toFixed(2) + ';--y:' + (Math.random() * -1 - .2).toFixed(2) + ';--d:' + (i * 14) + 'ms;--h:' + Math.floor(Math.random() * 360) + '"></i>').join('');
        st.appendChild(b); setTimeout(() => b.remove(), 1600);
    }
    function cueAt(tm) { const c = VP.cues; let lo = 0, hi = c.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (c[m][0] <= tm + .01) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
    function vLoop() {
        if (!VP || !VP.on || VP.mode !== 'audio' || !EL) return;
        const tm = VP.audio.currentTime; vShow(cueAt(tm), tm); vLevel();
        VP.raf = requestAnimationFrame(vLoop);
    }
    /* the mouths move with the voice */
    function vMeter(a) {
        try {
            if (!AC) AC = new (W.AudioContext || W.webkitAudioContext)();
            if (AC.state !== 'running') { AC.resume().catch(() => { }); return; }
            if (!a.__an) { const src = AC.createMediaElementSource(a), an = AC.createAnalyser(); an.fftSize = 256; src.connect(an); an.connect(AC.destination); a.__an = an; a.__src = src; a.__buf = new Uint8Array(an.fftSize); }
        } catch (e) { }
    }
    function vLevel() {
        const a = VP && VP.audio, st = $('#gsv-stage', EL); if (!st) return;
        let v = 0; if (a && a.__an && !a.paused) { a.__an.getByteTimeDomainData(a.__buf); let s = 0; for (let i = 0; i < a.__buf.length; i += 4) { const x = (a.__buf[i] - 128) / 128; s += x * x; } v = Math.min(1, Math.sqrt(s / (a.__buf.length / 4)) * 5); }
        st.style.setProperty('--lv', v.toFixed(3)); st.classList.toggle('meter', !!(a && a.__an));
    }
    function ppIcon() { const p = $('#gsv-pp i', EL); if (p) p.className = 'fa-solid ' + (VP && VP.on ? 'fa-pause' : 'fa-play'); const s = $('#gsv-stage', EL); if (s) { s.classList.toggle('on', !!(VP && VP.on)); s.classList.toggle('tts', !!(VP && VP.mode !== 'audio')); } }
    function vPlay() {
        if (!VP || !VP.ready) return; const st = $('#gsv-stage', EL);
        if (st) { if (!st.classList.contains('started')) try { st.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { } st.classList.add('started'); }
        try { if (!AC) AC = new (W.AudioContext || W.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => { }); } catch (e) { }
        if (VP.ended) { VP.ended = false; vSeekLine(0); }
        if (VP.mode === 'audio' && VP.audio) {
            hush(); vMeter(VP.audio);
            const pr = VP.audio.play(); VP.on = true; VP.tok = ++VTOK; ppIcon(); cancelAnimationFrame(VP.raf); VP.raf = requestAnimationFrame(vLoop);
            const P0 = VP;
            if (pr && pr.catch) pr.catch((er) => { if (VP !== P0 || P0.dead || !P0.on || !er || (er.name !== 'NotAllowedError' && er.name !== 'NotSupportedError')) return; P0.mode = 'tts'; P0.audio = null; P0.on = false; vPlay(); });
            return;
        }
        vRunTts();
    }
    function vPause() { if (!VP) return; VP.tok = ++VTOK; VP.on = false; { const w = EL && $('#gsv-stage', EL); if (w) w.classList.remove('wait'); } if (VP.audio) try { VP.audio.pause(); } catch (e) { } hush(); cancelAnimationFrame(VP.raf); ppIcon(); const st = $('#gsv-stage', EL); if (st) st.style.setProperty('--lv', 0); }
    function vStop() { if (VP) { VP.dead = true; vPause(); if (VP.audio) { const a = VP.audio; try { if (a.__an) { a.__an.disconnect(); a.__src && a.__src.disconnect(); a.__an = null; } a.removeAttribute('src'); a.load(); } catch (e) { } } } hush(); const fe = D.fullscreenElement || D.webkitFullscreenElement; if (fe && EL && EL.contains(fe)) try { const r = D.exitFullscreen ? D.exitFullscreen() : D.webkitExitFullscreen(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
    function vEnd() {
        if (!VP) return; VP.on = false; VP.ended = true; cancelAnimationFrame(VP.raf); ppIcon();
        vShow(VP.flat.length - 1, VP.mode === 'audio' ? VP.dur : null); vSeg(VP.sc.beats.length, 1);
        const c = $('#gsv-cap', EL); if (c) c.hidden = true; const st = $('#gsv-stage', EL); if (st) st.classList.add('end', 'done');
        ['luna', 'max'].forEach((w) => { const e = $('#ch-' + w, EL); if (e) e.classList.remove('talk', 'dim'); });
        vTime(VP.dur || 0);
        P[VP.t.id] = Object.assign({}, P[VP.t.id], { v: 1 }); saveP();
    }
    function vSeekLine(idx) {
        if (!VP || !VP.ready) return; idx = Math.max(0, Math.min(VP.flat.length - 1, idx)); VP.ended = false;
        const st = $('#gsv-stage', EL); if (st) { st.classList.add('started'); st.classList.remove('done'); }
        if (VP.mode === 'audio' && VP.audio) { const tm = VP.cues[idx][0] + .01; try { VP.audio.currentTime = tm; } catch (e) { } VP.cur = -1; vShow(idx, tm); return; }
        const was = VP.on; vPause(); VP.cur = -1; vShow(idx, null); VP.next = idx; if (was) vRunTts(idx);
    }
    function vGo(i) { vSeekLine(i); if (VP && !VP.on) vPlay(); const st = $('#gsv-stage', EL); if (st) try { st.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { } }
    /* device voice: line by line (Max a little lower) */
    async function vRunTts(from) {
        if (!VP || !VP.ready) return; const tok = VP.tok = ++VTOK; VP.on = true; ppIcon();
        let i = from != null ? from : (VP.next != null ? VP.next : Math.max(0, VP.cur));
        while (VP && tok === VP.tok && i < VP.flat.length) {
            VP.next = i; const f = VP.flat[i]; VP.cdp = 0; VP.p0 = true; vShow(i, null); VP.p0 = false;
            if (f.cd) { for (let k = 0; k < f.cd * 10 && VP && tok === VP.tok; k++) { VP.cdp = k / (f.cd * 10); vShow(i, null); await sleep(100); } VP.cdp = 0; }
            else {
                const t0 = Date.now(), txt = VSAY(f.b.say), ws = txt.split(/\s+/).length;
                let k = 0; const tick = setInterval(() => { if (!VP || tok !== VP.tok) return clearInterval(tick); k++; const est = ws / 2.9 * 1000 / (SP.rate || 1); vCap(i, Math.min(1, k * 120 / est)); vSeg(f.bi, Math.min(1, k * 120 / est)); }, 120);
                for (const x of sentences(txt)) { if (!VP || tok !== VP.tok) { clearInterval(tick); return; } await say(x, SP.rate * 1.1, false, f.b.who === 'max' ? 0.85 : 1.15); }
                const need = ws / 2.9 * 1000 / (SP.rate || 1) - (Date.now() - t0); if (need > 400 && VP && tok === VP.tok) await sleep(need);
                clearInterval(tick); if (VP && tok === VP.tok) { vCap(i, 1); await sleep(220); }
            }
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
            case 'vgo': vGo(+b.dataset.i); break;
            case 'vseek': {
                if (!VP || !VP.ready) break; const r = b.getBoundingClientRect(); const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
                if (VP.mode === 'audio' && VP.audio && VP.dur) { const tm = fr * VP.dur; try { VP.audio.currentTime = tm; } catch (x) { } VP.ended = false; const st = $('#gsv-stage', EL); if (st) { st.classList.add('started'); st.classList.remove('done'); } vShow(cueAt(tm), tm); }
                else vSeekLine(Math.floor(fr * VP.flat.length));
                break;
            }
            case 'vcc': { if (!VP) break; VP.cc = !VP.cc; LSs('gs_cc', VP.cc); b.classList.toggle('on', VP.cc); b.setAttribute('aria-pressed', VP.cc); const st = $('#gsv-stage', EL); if (st) st.classList.toggle('cc', VP.cc); VP.capI = -1; if (VP.cur >= 0) vCap(VP.cur, null); break; }
            case 'vsfx': if (!VP) break; VP.sfx = !VP.sfx; LSs('gs_sfx', VP.sfx); b.classList.toggle('on', VP.sfx); b.setAttribute('aria-pressed', VP.sfx); break;
            case 'vfav': { if (!VP) break; const id = VP.t.id; if (FAV.has(id)) FAV.delete(id); else FAV.add(id); LSs('gs_fav', Array.from(FAV)); b.classList.toggle('on', FAV.has(id)); b.setAttribute('aria-pressed', FAV.has(id)); toast(FAV.has(id) ? 'Saved to your topics' : 'Removed from saved'); buzz(); break; }
            case 'vspeed': { const k = (RATES.indexOf(SP.rate) + 1) % RATES.length; SP.rate = RATES[k]; LSs('gs_rate', SP.rate); const l = $('#sv-rate', EL); if (l) l.textContent = SP.rate + '×'; b.setAttribute('aria-label', 'Speed ' + SP.rate + '×'); if (VP && VP.audio) try { VP.audio.playbackRate = SP.rate; } catch (x) { } break; }
            case 'vfs': { const s = $('#gsv-stage', EL); try { const fe = D.fullscreenElement || D.webkitFullscreenElement; let pr = null; if (fe) pr = D.exitFullscreen ? D.exitFullscreen() : D.webkitExitFullscreen && D.webkitExitFullscreen(); else if (s.requestFullscreen) pr = s.requestFullscreen(); else if (s.webkitRequestFullscreen) s.webkitRequestFullscreen(); if (pr && pr.catch) pr.catch(() => { }); } catch (x) { } break; }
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
/* video: Grammar Shorts */
.sv{margin-top:8px;display:flex;flex-direction:column;gap:14px;align-items:center}
@media(min-width:800px){.sv{flex-direction:row;align-items:flex-start}.sv-side{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column}.sv-side .sv-scr{flex:1;max-height:none}}
.sv-stage{--lv:0;position:relative;container-type:inline-size;width:min(100%,440px);width:min(100%,max(270px,calc((100vh - 150px) * 9 / 16)),440px);width:min(100%,max(270px,calc((100dvh - 150px) * 9 / 16)),440px);aspect-ratio:9/16;flex:none;border-radius:28px;overflow:hidden;isolation:isolate;color:#fff;background:#0b0a1f;border:1px solid rgba(255,255,255,.16);box-shadow:0 40px 80px -40px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.12);-webkit-user-select:none;user-select:none;touch-action:manipulation}
@media(max-width:560px){.sv-stage{width:min(100%,max(270px,calc((100vh - 120px) * 9 / 16)));width:min(100%,max(270px,calc((100dvh - 120px) * 9 / 16)));border-radius:22px}}
.sv-stage:fullscreen{width:auto;height:100vh;max-width:100vw;border-radius:0;border:0;margin:auto}
.sv-stage:-webkit-full-screen{width:auto;height:100vh;border-radius:0}
.sv-bg{position:absolute;inset:0;z-index:0;overflow:hidden;background:linear-gradient(170deg,var(--b1,#2a1b6e),var(--b2,#0b0a24) 62%)}
.sv-bg i{position:absolute;border-radius:50%;filter:blur(30px);opacity:.6;animation:svFloat 14s ease-in-out infinite alternate}
.sv-bg i:nth-child(1){width:90%;aspect-ratio:1;left:-35%;top:-18%;background:var(--g1,#7c3aed)}
.sv-bg i:nth-child(2){width:80%;aspect-ratio:1;right:-40%;top:28%;background:var(--g2,#db2777);opacity:.45;animation-duration:18s;animation-delay:-6s}
.sv-bg i:nth-child(3){width:85%;aspect-ratio:1;left:5%;bottom:-38%;background:var(--g3,#0891b2);opacity:.45;animation-duration:22s;animation-delay:-11s}
.sv-bg u{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.6) 1px,transparent 1.5px);background-size:9cqw 9cqw;opacity:.1;animation:svDrift 40s linear infinite}
@keyframes svFloat{to{transform:translate(10%,8%) scale(1.2)}}
@keyframes svDrift{to{background-position:90cqw 45cqw}}
.sv-stage[data-vibe=party]{--b1:#5b1a6e;--g1:#e11d48;--g2:#f59e0b;--g3:#7c3aed}
.sv-stage[data-vibe=space]{--b1:#0c1445;--b2:#02030f;--g1:#4338ca;--g2:#0ea5e9;--g3:#7c3aed}
.sv-stage[data-vibe=food]{--b1:#6b2a12;--b2:#1c0d08;--g1:#ea580c;--g2:#facc15;--g3:#db2777}
.sv-stage[data-vibe=sport]{--b1:#0f3d2a;--b2:#06140e;--g1:#16a34a;--g2:#facc15;--g3:#0891b2}
.sv-stage[data-vibe=travel]{--b1:#0b4a6e;--b2:#06131f;--g1:#06b6d4;--g2:#f97316;--g3:#22c55e}
.sv-stage[data-vibe=music]{--b1:#3b0a5e;--b2:#0e0418;--g1:#c026d3;--g2:#06b6d4;--g3:#f43f5e}
.sv-stage[data-vibe=detective]{--b1:#1f2937;--b2:#07090d;--g1:#a16207;--g2:#475569;--g3:#7c3aed}
.sv-stage[data-vibe=cinema]{--b1:#3f0d12;--b2:#0b0405;--g1:#dc2626;--g2:#f59e0b;--g3:#7c3aed}
.sv-stage[data-vibe=nature]{--b1:#14532d;--b2:#061409;--g1:#22c55e;--g2:#facc15;--g3:#06b6d4}
.sv-stage[data-vibe=city]{--b1:#1e1b4b;--b2:#05060f;--g1:#6366f1;--g2:#f59e0b;--g3:#ec4899}
.sv-stage[data-vibe=ocean]{--b1:#083344;--b2:#020b12;--g1:#0ea5e9;--g2:#14b8a6;--g3:#6366f1}
.sv-fx{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.sv-fx span{position:absolute;left:var(--x);bottom:-12%;font-size:calc(7cqw * var(--s));opacity:.35;animation:svRise 16s linear var(--d) infinite;filter:saturate(1.2)}
@keyframes svRise{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(-130cqh) rotate(40deg)}}
.sv-top{position:absolute;left:0;right:0;top:0;z-index:5;padding:3.2cqw 3.6cqw 0;pointer-events:none}
.sv-seg{display:flex;gap:1cqw}
.sv-seg i{flex:1;height:.9cqw;min-height:3px;border-radius:3px;background:rgba(255,255,255,.28);overflow:hidden}
.sv-seg b{display:block;height:100%;background:#fff;transform:scaleX(0);transform-origin:left;transition:transform .12s linear}
.sv-hd{display:flex;align-items:center;gap:2.4cqw;margin-top:2.6cqw}
.sv-av{width:9cqw;height:9cqw;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#a78bfa,#ec4899);font-size:4cqw;box-shadow:0 0 0 .6cqw rgba(255,255,255,.25)}
.sv-hd b{display:block;font-size:4cqw;font-weight:900;line-height:1.15;text-shadow:0 1px 6px rgba(0,0,0,.5)}
.sv-hd small{font-size:2.9cqw;opacity:.8;font-weight:700}
/* the card */
.sv-card{position:absolute;left:4cqw;right:17cqw;top:24cqw;bottom:84cqw;z-index:3;display:grid;place-items:center;pointer-events:none}
.sv-card .gs-btn{pointer-events:auto}
.sc{grid-area:1/1;width:100%;max-height:100%;text-align:center;opacity:0;transform:translateY(6cqw) scale(.9);transition:opacity .35s ease,transform .55s cubic-bezier(.2,1.4,.4,1)}
.sc.in{opacity:1;transform:none}
.sc.out{opacity:0;transform:translateY(-6cqw) scale(1.05);transition:opacity .3s,transform .35s ease-in}
.sc p{margin:0;font-weight:850;line-height:1.25;text-wrap:balance}
.sc mark{background:linear-gradient(transparent 55%,color-mix(in srgb,var(--hl,#facc15) 80%,transparent) 55%);color:inherit;padding:0 .4cqw;border-radius:.6cqw;background-size:0 100%;background-repeat:no-repeat;transition:background-size .6s .35s ease}
.sc.in mark{background-size:100% 100%}
.sc-emo{display:inline-block;font-size:9cqw;line-height:1;filter:drop-shadow(0 1cqw 2cqw rgba(0,0,0,.4))}
.sc-emo.big{font-size:17cqw;margin-bottom:3cqw}
.sc.in .sc-emo{animation:svBounce 1.6s cubic-bezier(.3,1.6,.5,1) both,svWob 3s 1.6s ease-in-out infinite}
@keyframes svBounce{0%{transform:scale(0) rotate(-30deg)}60%{transform:scale(1.2) rotate(8deg)}100%{transform:none}}
@keyframes svWob{50%{transform:rotate(-8deg) scale(1.05)}}
.sc-tag{display:inline-flex;align-items:center;gap:1.6cqw;padding:1.4cqw 3cqw;border-radius:99px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);font-size:3.2cqw;font-weight:850;letter-spacing:.04em;text-transform:uppercase;margin-bottom:3cqw}
.sc-tag b{font-size:4.4cqw}
.sc-hook h3{margin:0;font-size:10.5cqw;line-height:1.05;font-weight:950;letter-spacing:-.02em;text-transform:uppercase;text-shadow:0 1cqw 0 rgba(0,0,0,.25)}
.sc-hook h3 span{display:inline-block}
.sc-hook.in h3 span{animation:svSlam .55s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(.15s + var(--i) * .12s)}
.sc-hook h3 span:nth-child(3n+2){color:#fde047}
@keyframes svSlam{from{opacity:0;transform:scale(2.6) rotate(-6deg)}}
.sc-wrong,.sc-fix,.sc-ex,.sc-trick,.sc-quiz,.sc-form,.sc-tl,.sc-list,.sc-out{padding:5cqw 4.5cqw;border-radius:6cqw;background:linear-gradient(150deg,rgba(255,255,255,.2),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4cqw 10cqw -5cqw rgba(0,0,0,.6)}
.sc-wrong,.sc-fix{position:relative;padding-top:8cqw}
.sc-wrong p,.sc-fix p,.sc-ex p{font-size:7cqw}
.sc-wrong small,.sc-fix small{display:block;margin-top:2.6cqw;font-size:3.4cqw;font-weight:800;opacity:.8}
.sc-wrong{background:linear-gradient(150deg,rgba(244,63,94,.45),rgba(244,63,94,.12));border-color:rgba(253,164,175,.6)}
.sc-wrong p{text-decoration:line-through;text-decoration-thickness:.8cqw;text-decoration-color:transparent;transition:text-decoration-color .4s 1.1s}
.sc-wrong.in p{text-decoration-color:#fb7185}
.sc-wrong.in{animation:svShake .5s .25s}
@keyframes svShake{20%{transform:translateX(-3cqw) rotate(-2deg)}40%{transform:translateX(3cqw) rotate(2deg)}60%{transform:translateX(-2cqw)}80%{transform:translateX(2cqw)}}
.sc-fix{background:linear-gradient(150deg,rgba(34,197,94,.45),rgba(34,197,94,.12));border-color:rgba(134,239,172,.6);--hl:#22c55e}
.sc-stamp{position:absolute;top:-6cqw;left:50%;width:12cqw;height:12cqw;margin-left:-6cqw;border-radius:50%;display:grid;place-items:center;font-size:6cqw;border:1cqw solid rgba(255,255,255,.9);box-shadow:0 2cqw 5cqw rgba(0,0,0,.4)}
.sc-stamp.no{background:#f43f5e}.sc-stamp.ok{background:#22c55e}
.sc.in .sc-stamp{animation:svStamp .5s .1s cubic-bezier(.3,1.8,.5,1) both}
@keyframes svStamp{from{transform:scale(3) rotate(-25deg);opacity:0}}
.sc-chips{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:1.8cqw}
.sc-chips span{padding:2.2cqw 3.4cqw;border-radius:3.4cqw;background:#fff;color:#1e1b4b;font-weight:900;font-size:5cqw;box-shadow:0 1.2cqw 0 rgba(0,0,0,.22)}
.sc-chips span:nth-of-type(2n){background:#fde047}
.sc-chips span:nth-of-type(3n){background:#a5f3fc}
.sc-plus{font-style:normal;font-weight:950;font-size:6cqw;color:#fde047}
.sc-form.in .sc-chips span,.sc-form.in .sc-plus{animation:svFly .6s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(.15s + var(--i) * .35s)}
@keyframes svFly{from{opacity:0;transform:translateY(-14cqw) rotate(-12deg) scale(.5)}}
.sc-ex.pos{--hl:#22c55e}.sc-ex.neg{--hl:#f43f5e}.sc-ex.q{--hl:#38bdf8}
.sc-ex .sc-tag{background:color-mix(in srgb,var(--hl) 40%,transparent)}
.sc-cmp{display:flex;flex-direction:column;align-items:stretch;gap:2cqw}
.sc-c{padding:4cqw;border-radius:5cqw;background:linear-gradient(150deg,rgba(255,255,255,.2),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(12px)}
.sc-c small{display:block;font-size:3.2cqw;font-weight:900;letter-spacing:.06em;text-transform:uppercase;opacity:.85;margin-bottom:1.4cqw}
.sc-c p{font-size:6cqw}
.sc-c.a{--hl:#38bdf8}.sc-c.b{--hl:#f472b6}
.sc-cmp.in .sc-c.a{animation:svInL .6s .1s cubic-bezier(.2,1.3,.4,1) both}
.sc-cmp.in .sc-c.b{animation:svInR .6s .45s cubic-bezier(.2,1.3,.4,1) both}
@keyframes svInL{from{opacity:0;transform:translateX(-30cqw) rotate(-6deg)}}
@keyframes svInR{from{opacity:0;transform:translateX(30cqw) rotate(6deg)}}
.sc-vs{align-self:center;width:11cqw;height:11cqw;border-radius:50%;display:grid;place-items:center;background:#facc15;color:#1e1b4b;font-weight:950;font-size:4.2cqw;margin:-4cqw 0;position:relative;z-index:1;box-shadow:0 1cqw 4cqw rgba(0,0,0,.4)}
.sc-cmp.in .sc-vs{animation:svStamp .5s .3s both}
.tl{width:100%;height:auto;overflow:visible}
.tl text{fill:#fff;font:900 16px system-ui,sans-serif;text-anchor:middle}
.tl-ax{stroke:rgba(255,255,255,.6);stroke-width:4;fill:none;stroke-linecap:round}
.tl-now{stroke:#fde047;stroke-width:3;stroke-dasharray:6 6}
.tl-lb{fill:rgba(255,255,255,.75)!important;font-size:14px!important;letter-spacing:.12em}
.tl-lb.now{fill:#fde047!important}
.tl-pt{fill:url(#tlg);stroke:#fff;stroke-width:3}
.tl-pt.b{opacity:.7}
.tl-pulse{fill:none;stroke:#22d3ee;stroke-width:3;transform-box:fill-box;transform-origin:center;animation:svRing 1.6s ease-out infinite}
@keyframes svRing{from{transform:scale(.8);opacity:.9}to{transform:scale(1.8);opacity:0}}
.tl-draw{fill:none;stroke:url(#tlg);stroke-width:5;stroke-linecap:round;stroke-dasharray:900;stroke-dashoffset:900}
.sc.in .tl-draw{animation:svDraw 1.4s .3s ease forwards}
.tl-bar{fill:url(#tlg);transform-box:fill-box;transform-origin:left;transform:scaleX(0)}
.sc.in .tl-bar{animation:svGrow 1.3s .3s cubic-bezier(.2,.8,.2,1) forwards}
.tl-dot{fill:url(#tlg);opacity:0}
.sc.in .tl-dot{animation:svPop .45s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:calc(.3s + var(--i) * .14s)}
.tl-fut{stroke:#f472b6;stroke-width:3;stroke-dasharray:5 5}
.tl-chk{fill:none;stroke:#fff;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
@keyframes svDraw{to{stroke-dashoffset:0}}
@keyframes svGrow{to{transform:scaleX(1)}}
@keyframes svPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
.sc-tll{font-size:5cqw;color:#a5f3fc}
.sc-list{display:flex;flex-direction:column;align-items:center;gap:2cqw}
.sc-list>span:not(.sc-emo){padding:2.4cqw 4cqw;border-radius:4cqw;background:rgba(255,255,255,.92);color:#1e1b4b;font-weight:900;font-size:5cqw;box-shadow:0 1.2cqw 0 rgba(0,0,0,.2)}
.sc-list.in>span:not(.sc-emo){animation:svFly .55s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(.2s + var(--i) * .3s)}
.sc-trick{position:relative;background:linear-gradient(150deg,rgba(250,204,21,.4),rgba(236,72,153,.25));border-color:rgba(253,224,71,.6)}
.sc-trick p{font-size:7.4cqw;font-weight:950}
.sc-trick.in{animation:svGlow 2.4s ease-in-out infinite}
@keyframes svGlow{50%{box-shadow:0 0 12cqw -2cqw rgba(250,204,21,.8),inset 0 1px 0 rgba(255,255,255,.35)}}
.sc-spk{position:absolute;width:2.4cqw;height:2.4cqw;border-radius:50%;background:#fff;box-shadow:0 0 3cqw #fde047;animation:svSpark 1.8s ease-in-out infinite}
.sc-spk.s1{top:6%;left:8%}.sc-spk.s2{top:12%;right:10%;animation-delay:.6s}.sc-spk.s3{bottom:10%;left:16%;animation-delay:1.2s}
@keyframes svSpark{50%{transform:scale(2.2);opacity:.2}}
.sc-quiz{position:relative}
.sc-quiz p{font-size:6.6cqw;margin-bottom:3.4cqw}
.sc-opts{display:flex;flex-direction:column;gap:2cqw}
.sc-opts span{position:relative;overflow:hidden;display:flex;align-items:center;gap:2.6cqw;padding:2.8cqw 3.4cqw;border-radius:4cqw;background:rgba(255,255,255,.9);color:#1e1b4b;font-weight:850;font-size:5cqw;text-align:left;transition:opacity .4s,transform .4s,background .4s}
.sc-opts b{width:7cqw;height:7cqw;flex:none;border-radius:2cqw;display:grid;place-items:center;background:#1e1b4b;color:#fff;font-size:3.4cqw}
.sc-opts em{position:absolute;inset:0;background:rgba(34,197,94,.35);transform:scaleX(0);transform-origin:left;transition:transform .9s .2s cubic-bezier(.2,.8,.2,1)}
.sc-quiz.in .sc-opts span{animation:svFly .5s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(.3s + var(--i) * .2s)}
.sc-quiz.rev .sc-opts span{opacity:.4;transform:scale(.96)}
.sc-quiz.rev .sc-opts span.ok{opacity:1;transform:scale(1.06);background:#bbf7d0;box-shadow:0 0 0 1cqw #22c55e}
.sc-quiz.rev .sc-opts span.ok em{transform:scaleX(1)}
.sc-quiz.rev .sc-opts span.ok b{background:#16a34a}
.sc-cd{position:absolute;top:-6cqw;left:-2cqw;width:15cqw;height:15cqw;display:grid;place-items:center;opacity:0;transform:scale(.4);transition:opacity .3s,transform .4s cubic-bezier(.3,1.6,.5,1)}
.sc-quiz.cd .sc-cd{opacity:1;transform:none}
.sc-cd svg{position:absolute;inset:0;transform:rotate(-90deg)}
.sc-cd circle{fill:#1e1b4b;stroke:rgba(255,255,255,.2);stroke-width:4}
.sc-cd circle.p{fill:none;stroke:#fde047;stroke-dasharray:119.4;stroke-dashoffset:calc(119.4 * (1 - var(--p,1)));transition:stroke-dashoffset .15s linear}
.sc-cd i{position:relative;font-style:normal;font-size:7cqw;font-weight:950}
.sc-quiz.cd .sc-cd i{animation:svBeat 1s ease-in-out infinite}
@keyframes svBeat{50%{transform:scale(1.3)}}
.sc-out h3{margin:0 0 5cqw;font-size:8.5cqw;font-weight:950;line-height:1.1}
.sc-endb{display:flex;flex-direction:column;gap:2.4cqw;align-items:stretch}
.sc-endb .gs-btn{font-size:max(13px,3.8cqw)}
/* the speech bubble */
.sc-bub{display:flex;flex-direction:column;align-items:center;gap:2cqw}
.sc-bb{position:relative;max-width:100%;padding:4cqw 4.6cqw;border-radius:6cqw;background:#fff;color:#1e1b4b;text-align:left;box-shadow:0 3cqw 8cqw -3cqw rgba(0,0,0,.55)}
.sc-bb::after{content:"";position:absolute;bottom:-3.4cqw;left:18%;border:3.6cqw solid transparent;border-top-color:#fff;border-bottom:0}
.sc-bub.max .sc-bb{background:#ccfbf1}.sc-bub.max .sc-bb::after{left:auto;right:18%;border-top-color:#ccfbf1}
.sc-bb b{display:block;font-size:3.2cqw;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#7c3aed;margin-bottom:1cqw}
.sc-bub.max .sc-bb b{color:#0f766e}
.sc-bb p{font-size:5.6cqw;line-height:1.3;font-weight:800}
.sc-bb p i{font-style:normal;opacity:.35;transition:opacity .15s}
.sc-bb p i.on{opacity:1}
.sc-bb small{display:block;margin-top:1.6cqw;font-size:3.6cqw;color:#475569;font-weight:700}
.sc-bb small:empty{display:none}
/* the cast */
.sv-cast{position:absolute;left:0;right:0;bottom:12cqw;height:44cqw;z-index:2;pointer-events:none}
.sv-ch{position:absolute;bottom:0;width:44cqw;transition:transform .35s cubic-bezier(.3,1.5,.5,1),filter .3s,opacity .3s;transform-origin:50% 100%}
.sv-ch svg{display:block;width:100%;height:auto;filter:drop-shadow(0 2cqw 4cqw rgba(0,0,0,.45))}
.sv-ch.luna{left:-1cqw}.sv-ch.max{right:-1cqw}
.sv-ch.dim{transform:scale(.88);filter:brightness(.7) saturate(.8)}
.sv-ch.talk{transform:scale(1.04) translateY(-1cqw)}
.sv-stage.on .sv-ch.talk{animation:svTalk .5s ease-in-out infinite alternate}
@keyframes svTalk{to{transform:scale(1.05) translateY(-2.2cqw) rotate(-1.2deg)}}
.sv-ch .ch-mo{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);transition:transform .07s}
.sv-stage.on.meter .sv-ch.talk .ch-mo{transform:scaleY(min(1,calc(var(--lv) * 1.6)))}
.sv-stage.on:not(.meter) .sv-ch.talk .ch-mo{animation:svMouth .18s ease-in-out infinite alternate}
@keyframes svMouth{from{transform:scaleY(.1)}to{transform:scaleY(.85)}}
.sv-ch .ch-eyes{transform-box:fill-box;transform-origin:center;animation:svBlink 4.2s infinite}
.sv-ch.max .ch-eyes{animation-delay:-1.7s}
@keyframes svBlink{0%,94%,100%{transform:none}96%{transform:scaleY(.1)}}
.sv-ch .ch-brow{transition:transform .3s}
.sv-stage[data-k=wrong] .sv-ch.max .ch-brow,.sv-stage[data-k=quiz] .sv-ch.max .ch-brow,.sv-stage[data-k=hook] .sv-ch .ch-brow{transform:translateY(-4px)}
.sv-name{position:absolute;bottom:2cqw;left:50%;transform:translateX(-50%);padding:.8cqw 2.6cqw;border-radius:99px;background:rgba(0,0,0,.5);font-size:2.8cqw;font-weight:900;letter-spacing:.05em;opacity:0;transition:opacity .3s}
.sv-ch.talk .sv-name{opacity:1}
.sv-re{position:absolute;top:-4cqw;right:8cqw;font-size:10cqw;opacity:0}
.sv-re.go{animation:svReact 1.6s cubic-bezier(.3,1.6,.5,1) both}
@keyframes svReact{0%{opacity:0;transform:translateY(4cqw) scale(.3)}25%{opacity:1;transform:translateY(-2cqw) scale(1.2) rotate(-10deg)}75%{opacity:1;transform:translateY(-4cqw) scale(1)}100%{opacity:0;transform:translateY(-10cqw) scale(.8)}}
/* captions */
.sv-cap{position:absolute;left:4cqw;right:16cqw;bottom:58cqw;z-index:4;text-align:center;pointer-events:none}
.sv-cap p{margin:0;font-size:6.4cqw;line-height:1.25;font-weight:950;text-shadow:0 .6cqw 0 rgba(0,0,0,.55),0 0 3cqw rgba(0,0,0,.5);-webkit-text-stroke:.15cqw rgba(0,0,0,.35)}
.sv-cap p i{font-style:normal;display:inline-block;opacity:.55;transition:opacity .12s,transform .15s,color .15s}
.sv-cap p i.on{opacity:1}
.sv-cap p i.a{color:#fde047;transform:scale(1.15) translateY(-.4cqw)}
.sv-cap small{display:block;margin-top:1.6cqw;font-size:3.8cqw;font-weight:700;color:#a7f3d0;text-shadow:0 1px 4px #000}
.sv-cap small:empty{display:none}
/* controls */
.sv-tap{position:absolute;inset:0;z-index:4;background:none!important;cursor:pointer}
.sv-stage.end .sv-tap{display:none}
.sv-stage.end .sv-card{z-index:6}
.sv-rail{position:absolute;right:2.4cqw;top:30cqw;z-index:6;display:flex;flex-direction:column;gap:3cqw}
.sv-rb{display:flex;flex-direction:column;align-items:center;gap:.6cqw;width:11cqw;min-width:38px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.sv-rb i{width:11cqw;height:11cqw;min-width:38px;min-height:38px;border-radius:50%;display:grid;place-items:center;font-size:max(14px,4.6cqw);background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(8px);transition:transform .15s,background .2s}
.sv-rb:active i{transform:scale(.85)}
.sv-rb small{font-size:max(10px,2.6cqw);font-weight:850}
.sv-rb.on i{background:rgba(255,255,255,.92);color:#7c3aed}
.sv-rb[data-a=vfav].on i{background:#f43f5e;color:#fff}
.sv-big{position:absolute;z-index:7;left:50%;top:44%;width:22cqw;height:22cqw;min-width:70px;min-height:70px;margin:-11cqw 0 0 -11cqw;border-radius:50%!important;display:grid;place-items:center;font-size:max(24px,8cqw);background:rgba(255,255,255,.22)!important;border:1px solid rgba(255,255,255,.5)!important;backdrop-filter:blur(10px);box-shadow:0 0 0 4cqw rgba(255,255,255,.08);transition:opacity .3s,transform .3s;animation:svBreath 2.2s ease-in-out infinite}
.sv-big i{margin-left:1cqw}
@keyframes svBreath{50%{box-shadow:0 0 0 6cqw rgba(255,255,255,.05)}}
.sv-stage.on .sv-big,.sv-stage.end .sv-big{opacity:0;pointer-events:none;transform:scale(.6)}
.sv-stage.started:not(.on):not(.end) .sv-big{opacity:.9}
.sv-stage.wait .sv-big{opacity:1;animation:svSpin 1s linear infinite}
@keyframes svSpin{to{transform:rotate(360deg)}}
.sv-bar{position:absolute;left:0;right:0;bottom:0;z-index:6;display:flex;align-items:center;gap:2cqw;padding:6cqw 3cqw 2.4cqw;background:linear-gradient(transparent,rgba(0,0,0,.55))}
.sv-pp{width:9cqw;height:9cqw;min-width:34px;min-height:34px;flex:none;display:grid;place-items:center;font-size:max(13px,4cqw)}
.sv-seek{position:relative;flex:1;height:7cqw;min-height:24px;cursor:pointer;touch-action:none}
.sv-seek::before{content:"";position:absolute;left:0;right:0;top:50%;height:4px;margin-top:-2px;border-radius:3px;background:rgba(255,255,255,.3)}
#gsv-fill{position:absolute;left:0;top:50%;height:4px;margin-top:-2px;border-radius:3px;background:linear-gradient(90deg,#fde047,#f472b6);width:0;pointer-events:none}
#gsv-knob{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#fff;left:0;pointer-events:none;box-shadow:0 0 8px rgba(0,0,0,.5)}
.sv-time{font-size:max(11px,2.9cqw);font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;opacity:.9}
.sv-stage:not(.started) .sv-cast,.sv-stage:not(.started) .sv-card{filter:brightness(.85)}
.gs-burst.in{top:40%}
/* the script beside the video */
.sv-side{width:100%;max-width:520px}
.sv-side .gs-h2{display:flex;align-items:center;gap:8px;margin-top:4px}
.sv-scr{display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto;scrollbar-width:none;padding:2px}
.sv-scr::-webkit-scrollbar{display:none}
.sv-line{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:10px 12px!important;border-radius:14px!important;background:linear-gradient(135deg,rgba(255,255,255,.07),rgba(255,255,255,.02))!important;border:1px solid rgba(255,255,255,.08)!important;font-size:14px;line-height:1.45;color:#d6d8f0;transition:background .25s,border-color .25s,transform .2s}
.sv-line b{flex:none;width:44px;font-size:11px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:#c4b5fd;padding-top:2px}
.sv-line.max b{color:#5eead4}
.sv-line.on{background:linear-gradient(135deg,rgba(167,139,250,.28),rgba(236,72,153,.12))!important;border-color:rgba(167,139,250,.6)!important;color:#fff;transform:translateX(3px)}
.gsv-note{color:#a9acd0;font-size:13px;margin:8px 0 0}
.gsv-note:empty{display:none}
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
@media(prefers-reduced-motion:reduce){#gs *{animation:none!important;transition:none!important}.sc{transform:none}.sc.out{display:none}.tl-draw{stroke-dashoffset:0}.tl-bar{transform:none}.tl-dot{opacity:1}.sv-fx{display:none}.sc mark{background-size:100% 100%}.gs-rv{opacity:1;transform:none}}
@media(min-width:900px){.gs-wrap{padding-top:22px}.gs-tools{gap:12px}}
`;
        D.head.appendChild(s);
    }

    W.GS = { open, close, openOld, _idx: idx, _topic: topic };
})();
