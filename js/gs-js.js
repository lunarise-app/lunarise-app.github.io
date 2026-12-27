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
    /* lesson data lives at the site root; the Play Store copy runs from /r/<n>/ */
    const GB = (/\/r\/\d+\//.test(location.pathname) ? '../../' : '') + 'gr/';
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
    const P = LSg('gs_p', {});            /* id -> { s: last opened, b: best quiz %, n: quizzes done, v: video watched, x: practice bests } */
    const FAV = new Set(LSg('gs_fav', []));
    const saveP = () => LSs('gs_p', P);
    const pOf = (id) => P[id] || {};
    const mastered = (id) => (pOf(id).b || 0) >= 80;

    /* ---------- data ---------- */
    let IDX = null, IDXP = null;
    function idx() {
        if (IDX) return Promise.resolve(IDX);
        if (!IDXP) IDXP = fetch(GB + 'index.json?v=' + DV).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
            .then((j) => { IDX = j.t.map((a) => ({ id: a[0], title: a[1], level: a[2], cat: a[3], sum: a[4], k: (a[1] + ' ' + a[3] + ' ' + a[5]).toLowerCase(), old: a[6] || [] })); return IDX; })
            .catch((e) => { IDXP = null; throw e; });
        return IDXP;
    }
    const TC = {};
    function topic(id) {
        if (TC[id]) return TC[id];
        const p = fetch(GB + encodeURIComponent(id) + '.json?v=' + DV).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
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
    /* ---------- Heart voice: every sentence the lessons read aloud is recorded ahead in one voice
       (audio/hv/<2>/<key>.mp3, the same clips and keys the games use). The device voice reads only what was not recorded. ---------- */
    const HVB = (/\/r\/\d+\//.test(location.pathname) ? '../../' : '') + 'audio/hv/';
    function hvKey(t) {
        const s = String(t == null ? '' : t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
    }
    const HVX = new Set(); let HA = null, HVT = 0, HVR = null;
    /* phones allow sound only after a tap: the first tap inside this screen unlocks the clip player and the device voice */
    function hvUnlock() {
        if (HA) return;
        try { HA = new Audio(); HA.preload = 'auto'; HA.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = HA.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
        try { if (SP.ok && !speechSynthesis.speaking) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { }
    }
    D.addEventListener('pointerdown', (e) => { if (!HA && e.target && e.target.closest && e.target.closest('#gs')) hvUnlock(); }, { capture: true, passive: true });
    /* resolves true when the clip played (or was stopped), false when there is no clip for this text */
    function hvPlay(text, rate) {
        const k = hvKey(text);
        if (!k || HVX.has(k)) return Promise.resolve(false);
        hvStop(); const my = ++HVT;
        if (!HA) { HA = new Audio(); HA.preload = 'auto'; }
        const a = HA;
        return new Promise((res) => {
            let done = false, wd = 0;
            const fin = (v) => { if (done) return; done = true; clearTimeout(wd); a.onended = a.onerror = a.onpause = a.ontimeupdate = a.onplaying = null; if (HVR === fin) HVR = null; res(v); };
            /* a load that stalls, or a clip that stops moving, gives up after 8 s; before any sound it falls back to the device voice */
            const arm = () => { clearTimeout(wd); wd = setTimeout(() => { try { a.pause(); } catch (e) { } fin(a.currentTime > 0); }, 8000); };
            HVR = fin; arm();
            a.ontimeupdate = arm; a.onplaying = arm;
            a.onended = () => fin(true);
            a.onpause = () => { if (!a.ended && a.currentTime > 0) fin(true); };
            a.onerror = () => { const er = a.error; if (er && er.code === 4 && navigator.onLine !== false) HVX.add(k); fin(my !== HVT); };
            a.src = HVB + k.slice(0, 2) + '/' + k + '.mp3';
            try { a.preservesPitch = true; a.playbackRate = rate || 1; a.defaultPlaybackRate = rate || 1; } catch (e) { }
            const p = a.play(); if (p && p.catch) p.catch((e) => { if (e && e.name !== 'AbortError' && !(e.name === 'NotSupportedError')) fin(false); });
        });
    }
    function hvStop() { HVT++; const r = HVR; HVR = null; if (r) r(true); if (HA) { try { HA.pause(); } catch (e) { } } }
    const words = (t) => String(t).split(/\s+/).filter(Boolean).length;
    /* speak one short text; resolves when done (with a watchdog, because some browsers never fire onend) */
    function say(text, rate, mute, pitch) {
        if (text && !mute && !pitch) return hvPlay(text, rate).then((ok) => ok ? undefined : sayDev(text, rate));
        return sayDev(text, rate, mute, pitch);
    }
    function sayDev(text, rate, mute, pitch) {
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
    function hush() { hvStop(); try { SP.ok && speechSynthesis.cancel(); } catch (e) { } }
    const sentences = (t) => (String(t).match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [String(t)]).map((x) => x.trim()).filter(Boolean);
    let SAYTOK = 0;
    async function sayAll(parts, onPart) { const tok = ++SAYTOK; hush(); for (let i = 0; i < parts.length; i++) { if (tok !== SAYTOK) return false; onPart && onPart(i); for (const s of sentences(parts[i])) { if (tok !== SAYTOK) return false; await say(s, SP.rate); } } if (tok === SAYTOK) onPart && onPart(-1); return true; }
    function stopSay() { SAYTOK++; hush(); }


    /* ---------- progress, streak and the mistake notebook (kept on the device) ---------- */
    const fmtD = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const ST = Object.assign({ qa: 0, ok: 0, d: [] }, LSg('gs_st', {}));
    if (!Array.isArray(ST.d)) ST.d = [];
    const saveST = () => LSs('gs_st', ST);
    function studied() { const t = fmtD(new Date()); if (ST.d[ST.d.length - 1] !== t) { ST.d.push(t); if (ST.d.length > 400) ST.d = ST.d.slice(-400); saveST(); } }
    function streak() { const set = new Set(ST.d), d = new Date(); let n = 0; if (!set.has(fmtD(d))) d.setDate(d.getDate() - 1); while (set.has(fmtD(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
    function answered(ok) { ST.qa++; if (ok) ST.ok++; studied(); saveST(); }
    let NB = LSg('gs_nb', []); if (!Array.isArray(NB)) NB = [];
    const nbKey = (q) => (q.tid || '') + '|' + q.q;
    function nbAdd(q) { if (!q || !q.o) return; const k = nbKey(q); if (NB.some((x) => x.k === k)) return; NB.unshift({ k, q: q.q, o: q.o.map((o) => o.t), a: q.o.findIndex((o) => o.ok), why: q.why, tid: q.tid, tt: q.tt }); if (NB.length > 400) NB.length = 400; LSs('gs_nb', NB); }
    function nbDel(q) { const k = nbKey(q), n = NB.length; NB = NB.filter((x) => x.k !== k); if (NB.length !== n) LSs('gs_nb', NB); }
    const TB = LSg('gs_tb', {});                       /* level test key -> best % */
    const CH = Object.assign({ best: 0, top: 0, runs: [] }, LSg('gs_ch', {}));
    const pctCol = (b) => b == null ? '#5b6478' : b >= 80 ? '#3ee6b4' : b >= 50 ? '#ffc145' : '#ff6b6b';

    /* the learning path: Lesson → Video → Practice → Quiz, topics from the learner's level upwards */
    function steps(id) { const p = pOf(id); return [['lesson', 'Lesson', 'fa-book-open', !!p.s], ['video', 'Video', 'fa-circle-play', !!p.v], ['practice', 'Practice', 'fa-pen', !!(p.x && Object.keys(p.x).length)], ['quiz', 'Quiz', 'fa-circle-check', (p.b || 0) >= 80]]; }
    function nextStep(id) { const s = steps(id).find((x) => !x[3]); return s ? s[0] : 'quiz'; }
    function pathOrder(I) {
        const lo = (t) => LVS.indexOf(t.level), sorted = I.slice().sort((a, b) => lo(a) - lo(b));
        if (S.lv === 'all') return sorted;
        const k = LVS.indexOf(S.lv); return sorted.filter((t) => lo(t) >= k).concat(sorted.filter((t) => lo(t) < k));
    }
    function nextTopic(I) { const last = meta(LSg('gs_last', '')); if (last && !mastered(last.id)) return last; return pathOrder(I).find((t) => !mastered(t.id)) || I[0]; }

    /* ---------- screen ---------- */
    let EL = null, NAV = [], VIEW = null, RET = null, closedAt = 0, PTOK = 0, PZ = null, QT = 0;
    const TABBAR = [['home', 'Learn', 'fa-book-open'], ['practice', 'Practice', 'fa-pen-to-square'], ['tests', 'Tests', 'fa-list-check'], ['challenge', 'Challenge', 'fa-trophy'], ['shorts', 'Shorts', 'fa-bolt']];
    const ROOT = { home: 1, practice: 1, tests: 1, challenge: 1, shorts: 1 };
    const NOBAR = { topic: 1, run: 1, ex: 1, chrun: 1 };
    let GLH = false;
    function open(id, tab) {
        css();
        if (!EL) {
            RET = D.activeElement;
            EL = D.createElement('div'); EL.id = 'gs'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'LunaRise Grammar');
            EL.innerHTML = '<div class="g-bg" aria-hidden="true"><i></i><i></i><i></i></div>' +
                '<header class="g-top" id="g-top"><button type="button" class="g-ib" data-a="back" id="g-back" aria-label="Back"><i class="fa-solid fa-chevron-left"></i></button>' +
                '<div class="g-tt"><b id="gs-title">Grammar</b><span id="gs-sub"></span></div>' +
                '<button type="button" class="g-lang" data-a="lang" aria-label="Translation language"><span id="gs-flag"></span><i class="fa-solid fa-chevron-down"></i></button>' +
                '<button type="button" class="g-ib" data-a="me" aria-label="My progress"><i class="fa-solid fa-chart-simple"></i></button></header>' +
                '<main id="gs-main" class="g-main" tabindex="-1"></main>' +
                '<nav class="g-bar" id="g-bar" aria-label="Grammar sections"><i class="g-lens" id="g-lens" aria-hidden="true"></i>' +
                TABBAR.map((x) => '<button type="button" data-a="tabv" data-v="' + x[0] + '" aria-label="' + x[1] + '"><i class="fa-solid ' + x[2] + '"></i><span>' + x[1] + '</span></button>').join('') + '</nav>' +
                '<div id="gs-sheet" class="g-sheet" hidden></div>';
            D.body.appendChild(EL); D.documentElement.classList.add('gs-lock'); /* the space background stops drawing behind this full screen and comes back on close */ try { if (W.LRGL && LRGL.hold && !GLH) { LRGL.hold(true); GLH = true; } } catch (e) { }
            EL.addEventListener('click', onClick); EL.addEventListener('input', onInput); EL.addEventListener('keydown', onKeyIn); EL.addEventListener('keydown', vKey);
            EL.addEventListener('pointerdown', onPress, { passive: true });
            $('#gs-main', EL).addEventListener('scroll', onScroll, { passive: true });
            D.addEventListener('keydown', onKey); addEventListener('popstate', onPop);
            ['pointerup', 'pointercancel'].forEach((ev) => D.addEventListener(ev, onRelease, { passive: true }));
            try { history.pushState({ gs: 1 }, ''); } catch (e) { }
            requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
            flag();
        }
        NAV = [];
        if (id) { VIEW = { v: 'home', a: {} }; go('topic', { id, tab: tab || 'lesson' }); } else go('home', {}, true);
    }
    function close() {
        if (!EL) return;
        stopAll();
        EL.classList.remove('on'); D.documentElement.classList.remove('gs-lock'); try { if (GLH) { GLH = false; W.LRGL && LRGL.hold(false); } } catch (e) { }
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop);
        ['pointerup', 'pointercancel'].forEach((ev) => D.removeEventListener(ev, onRelease));
        const el = EL; EL = null; VIEW = null;
        setTimeout(() => el.remove(), REDUCED ? 0 : 320);
        try { if (history.state && history.state.gs) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    /* springy press, like iOS: the button sinks while held and bounces back on release */
    function onPress(e) { const b = e.target.closest('button,.g-tile'); if (!b || !EL || !EL.contains(b) || b.disabled) return; if (PZ) PZ.classList.remove('pz'); PZ = b; b.classList.add('pz'); }
    function onRelease() { if (PZ) { PZ.classList.remove('pz'); PZ = null; } }
    function onScroll() { const m = $('#gs-main', EL), t = $('#g-top', EL); if (m && t) t.classList.toggle('sc', m.scrollTop > 44); }
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; try { history.pushState({ gs: 1 }, ''); } catch (e) { } const sh = $('#gs-sheet', EL); if (sh && !sh.hidden) { sheet(''); return; } back(); }
    function onKey(e) { if (!EL) return; if (e.key === 'Escape') { if (!$('#gs-sheet', EL).hidden) { sheet(''); return; } if (D.fullscreenElement) return; back(); } }
    function stopAll() { stopSay(); vStop(); clearInterval(QT); QT = 0; chStop(); shStop(); }
    function go(v, a, root) { stopAll(); if (root) NAV = []; else if (VIEW) NAV.push(VIEW); VIEW = { v, a: a || {} }; paint(true); }
    function back() { stopAll(); if (NAV.length) { VIEW = NAV.pop(); paint(true); } else close(); }
    function head(t, s) { const a = $('#gs-title', EL), b = $('#gs-sub', EL); if (a) a.textContent = t; if (b) b.textContent = s || ''; }
    function flag() { const f = $('#gs-flag', EL); if (!f) return; const l = LG(S.lang); f.innerHTML = l ? '<b>' + l.f + '</b><span>' + esc(l.nn) + '</span>' : '<b>🇬🇧</b><span>English</span>'; }
    function chrome() {
        const v = VIEW.v, root = !!ROOT[v] && !NAV.length;
        EL.classList.toggle('nobar', !!NOBAR[v]);
        const m = $('#gs-main', EL); m.classList.toggle('snap', v === 'shorts');
        const t = $('#g-top', EL); t.classList.toggle('fx', !!NOBAR[v] && v !== 'topic'); t.classList.remove('sc');
        const bk = $('#g-back', EL); bk.setAttribute('aria-label', root ? 'Back to the app' : 'Back');
        const tabRoot = ROOT[v] ? v : (NAV.find((x) => ROOT[x.v]) || { v: 'home' }).v, k = TABBAR.findIndex((x) => x[0] === tabRoot);
        $$('#g-bar button', EL).forEach((b, i) => { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
        const ln = $('#g-lens', EL); if (ln) ln.style.transform = 'translateX(' + (Math.max(0, k) * 100) + '%)';
    }
    async function paint(top) {
        if (!EL || !VIEW) return;
        const tok = ++PTOK, m = $('#gs-main', EL), f = V[VIEW.v];
        TS = []; TTok++; chrome();
        let html;
        try {
            html = f ? f(VIEW.a) : '';
            if (html && typeof html.then === 'function') { m.innerHTML = '<div class="gs-wrap"><div class="g-skel"><i></i><i></i><i></i><i></i></div></div>'; html = await html; }
        } catch (e) {
            html = '<div class="gs-wrap"><div class="g-empty"><span><i class="fa-solid fa-wifi"></i></span><b>Could not load this page</b><p>Check your internet connection and try again.</p><button type="button" class="gs-btn gs-pri" data-a="retry">Try again</button></div></div>';
        }
        if (tok !== PTOK || !EL) return;
        m.innerHTML = html; if (top) m.scrollTop = 0;
        const af = A[VIEW.v]; if (af) af(VIEW.a);
        reveal(m);
        if (top !== false) { const ae = D.activeElement; if (!ae || ae === D.body || !EL.contains(ae) || !ae.isConnected) try { m.focus({ preventScroll: true }); } catch (e) { } }
        applyTr();
    }

    /* cards rise into place as they scroll into view */
    let RIO = null;
    const RVSEL = '.g-card,.g-row,.g-tilecat,.g-use,.g-form,.g-exr,.g-mk,.g-tile,.g-mode,.g-run,.g-h2,.g-cmp,.g-upnext,.g-stat';
    function reveal(root) {
        if (REDUCED || !root || !('IntersectionObserver' in W)) return;
        if (RIO) RIO.disconnect();
        RIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); RIO.unobserve(e.target); } }), { root: $('#gs-main', EL), rootMargin: '0px 0px -4% 0px' });
        let k = 0, last = null;
        $$(RVSEL, root).forEach((el) => { if (el.closest('.gsv,#gs-qz,#gs-qx,#g-ex,#g-ch,.g-sh')) return; if (el.parentNode !== last) { last = el.parentNode; k = 0; } el.classList.add('gs-rv'); el.style.setProperty('--rd', Math.min(k++, 7) * 45 + 'ms'); RIO.observe(el); });
    }

    /* ---------- building blocks ---------- */
    const V = {}, A = {};
    /* a page that finishes loading after the learner has moved on does nothing */
    const live = (p) => { const tk = PTOK; return p.then((v) => tk === PTOK ? v : new Promise(() => { })); };
    const ring = (pct, sz, col, w) => { const r = 15.5, c = 2 * Math.PI * r; return '<svg class="g-ring" width="' + sz + '" height="' + sz + '" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="' + (w || 3.4) + '"/><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="' + (col || '#3ee6b4') + '" stroke-width="' + (w || 3.4) + '" stroke-linecap="round" stroke-dasharray="' + (c * Math.max(0, Math.min(100, pct)) / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg>'; };
    const lt = (t, s, right) => '<header class="g-lt"><div><h1>' + esc(t) + '</h1>' + (s ? '<p>' + s + '</p>' : '') + '</div>' + (right || '') + '</header>';
    const h2 = (t, more) => '<h2 class="g-h2"><span>' + esc(t) + '</span>' + (more || '') + '</h2>';
    const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    const Xq = (text, cls) => '<p class="gs-x ' + (cls || '') + '" data-tx="' + esc(text) + '">' + esc(String(text)).replace(/_{2,}/g, '<span class="g-blank"></span>') + '</p>';
    const seg = (items, cur, act, label) => '<div class="g-segc" role="tablist" aria-label="' + esc(label) + '">' + items.map((x) => '<button type="button" role="tab" class="' + (cur === x[0] ? 'on' : '') + '" aria-selected="' + (cur === x[0]) + '" data-a="' + act + '" data-v="' + esc(x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
    const sw = (on, act, label) => '<button type="button" class="g-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-a="' + act + '" aria-label="' + esc(label) + '"><i></i></button>';
    function row(t) {
        const p = pOf(t.id), c = cm(t.cat), b = p.b;
        const st = b != null ? '<span class="g-mini">' + ring(b, 30, pctCol(b)) + '<em>' + b + '</em></span>' : p.s ? '<span class="g-seen" title="Opened"><i class="fa-solid fa-eye"></i></span>' : '';
        return '<button type="button" class="g-row" data-a="topic" data-id="' + esc(t.id) + '" style="--c:' + c.c + '"><span class="g-ri"><i class="fa-solid ' + c.i + '"></i></span><span class="g-rt"><b>' + esc(t.title) + '</b><small>' + esc(t.sum) + '</small></span><span class="g-rr">' + lvTag(t.level) + st + '<i class="fa-solid fa-chevron-right g-chev"></i></span></button>';
    }
    const stepPills = (id, link) => '<div class="g-steps">' + steps(id).map((s, i) => '<' + (link ? 'button type="button" data-a="tab" data-t="' + s[0] + '"' : 'span') + ' class="g-step' + (s[3] ? ' ok' : '') + (s[0] === nextStep(id) && !s[3] ? ' nx' : '') + '"><i class="fa-solid ' + (s[3] ? 'fa-check' : s[2]) + '"></i><span>' + s[1] + '</span></' + (link ? 'button' : 'span') + '>' + (i < 3 ? '<u></u>' : '')).join('') + '</div>';

    /* ---------- Learn ---------- */
    V.home = () => live(idx()).then((I) => {
        head('Grammar', I.length + ' topics · A1 to C2');
        const done = I.filter((t) => mastered(t.id)).length, nx = nextTopic(I), lv = S.lv;
        const inLv = (t) => lv === 'all' || t.level === lv;
        const weak = I.filter((t) => pOf(t.id).b != null && pOf(t.id).b < 80), favs = I.filter((t) => FAV.has(t.id));
        const acc = ST.qa ? Math.round(ST.ok / ST.qa * 100) : null, stk = streak();
        let h = '<div class="gs-wrap">' + lt('Grammar', I.length + ' topics · every rule from A1 to C2');
        const ns = nextStep(nx.id), NSL = { lesson: 'Read the lesson', video: 'Watch the video', practice: 'Practise it', quiz: 'Take the quiz' };
        h += '<section class="g-upnext" style="--c:' + cm(nx.cat).c + '"><div class="g-unh"><span class="g-eyb"><i class="fa-solid fa-route"></i> Up next on your path</span>' + lvTag(nx.level) + '</div>' +
            '<h3>' + esc(nx.title) + '</h3><p>' + esc(nx.sum) + '</p>' + stepPills(nx.id) +
            '<div class="g-unb"><button type="button" class="gs-btn gs-pri" data-a="topic" data-id="' + esc(nx.id) + '" data-t="' + ns + '"><i class="fa-solid fa-play"></i> ' + NSL[ns] + '</button>' +
            '<button type="button" class="gs-btn" data-a="topic" data-id="' + esc(nx.id) + '" data-t="video" aria-label="Watch the video lesson"><i class="fa-solid fa-circle-play"></i> Video</button></div></section>';
        h += '<div class="g-stats"><div class="g-stat"><span class="g-sr">' + ring(Math.round(done / I.length * 100), 46, '#3ee6b4') + '<b>' + done + '</b></span><small>Mastered<br>of ' + I.length + '</small></div>' +
            '<div class="g-stat"><span class="g-si" style="--c:#ffc145"><i class="fa-solid fa-fire"></i></span><b class="g-sn">' + stk + '</b><small>Day' + (stk === 1 ? '' : 's') + '<br>streak</small></div>' +
            '<div class="g-stat"><span class="g-si" style="--c:#6cb6ff"><i class="fa-solid fa-bullseye"></i></span><b class="g-sn">' + (acc == null ? '–' : acc + '%') + '</b><small>Accuracy<br>' + plural(ST.qa, 'answer') + '</small></div></div>';
        h += '<div class="g-search"><i class="fa-solid fa-magnifying-glass"></i><input id="gs-q" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="Search: present perfect, if, who or whom…" aria-label="Search grammar" value="' + esc(S.q) + '"><button type="button" class="g-x0" data-a="qclear" aria-label="Clear search"' + (S.q ? '' : ' hidden') + '><i class="fa-solid fa-circle-xmark"></i></button></div>';
        h += '<div id="gs-res"></div><div id="gs-home"' + (S.q ? ' hidden' : '') + '>';
        h += '<div class="g-chips" role="tablist" aria-label="Level">' + ['all'].concat(LVS).map((l) => '<button type="button" role="tab" class="g-chip' + (lv === l ? ' on' : '') + '" aria-selected="' + (lv === l) + '" data-a="lv" data-v="' + l + '"' + (l !== 'all' ? ' style="--c:' + LVC[l] + '"' : '') + '>' + (l === 'all' ? 'All levels' : '<i></i>' + l + ' <small>' + LVN[l] + '</small>') + '</button>').join('') + '</div>';
        h += '<div class="g-quick"><button type="button" class="g-q1" data-a="list" data-k="weak" style="--c:#ff6b6b"><i class="fa-solid fa-bullseye"></i><b>Needs practice</b><small>' + plural(weak.length, 'topic') + '</small></button>' +
            '<button type="button" class="g-q1" data-a="list" data-k="fav" style="--c:#ffc145"><i class="fa-solid fa-star"></i><b>Saved</b><small>' + plural(favs.length, 'topic') + '</small></button>' +
            '<button type="button" class="g-q1" data-a="nbq" style="--c:#b49cff"><i class="fa-solid fa-book-bookmark"></i><b>Notebook</b><small>' + plural(NB.length, 'mistake') + '</small></button></div>';
        h += h2('Topics by area') + '<div class="g-cats">';
        CATS.forEach((c) => {
            const ts = I.filter((t) => t.cat === c[0] && inLv(t)); if (!ts.length) return;
            const d = ts.filter((t) => mastered(t.id)).length;
            h += '<button type="button" class="g-tilecat" data-a="cat" data-c="' + esc(c[0]) + '" style="--c:' + c[2] + '"><span class="g-ci"><i class="fa-solid ' + c[1] + '"></i></span><b>' + esc(c[0]) + '</b><small>' + plural(ts.length, 'topic') + (d ? ' · ' + d + ' done' : '') + '</small><span class="g-cb"><i style="width:' + Math.round(d / ts.length * 100) + '%"></i></span></button>';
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
        const box = $('#gs-res', EL), home = $('#gs-home', EL), x = $('[data-a="qclear"]', EL); if (!box || !IDX) return;
        q = String(q || '').toLowerCase().trim(); S.q = q; if (x) x.hidden = !q;
        if (!q) { box.innerHTML = ''; if (home) home.hidden = false; return; }
        if (home) home.hidden = true;
        const qq = (SYN[q] ? q + ' ' + SYN[q] : q), toks = qq.split(/[^a-z0-9'-]+/).filter((w) => w.length > 1 || /^[a-z]$/.test(w) && q.length === 1);
        const r = IDX.map((t) => ({ t, s: scoreT(t, q, toks) })).filter((o) => o.s > 0).sort((a, b) => b.s - a.s).slice(0, 30);
        box.innerHTML = r.length ? h2(plural(r.length, 'result')) + '<div class="g-list">' + r.map((o) => row(o.t)).join('') + '</div>'
            : '<div class="g-empty"><span><i class="fa-solid fa-magnifying-glass"></i></span><b>Nothing found for “' + esc(q) + '”</b><p>Try a shorter word: “perfect”, “passive”, “if”, “article”.</p></div>';
    }
    V.cat = (a) => live(idx()).then((I) => {
        const c = cm(a.c), ts = I.filter((t) => t.cat === a.c && (S.lv === 'all' || t.level === S.lv)), d = ts.filter((t) => mastered(t.id)).length;
        head(a.c, plural(ts.length, 'topic'));
        return '<div class="gs-wrap" style="--c:' + c.c + '">' + lt(a.c, d + ' of ' + plural(ts.length, 'topic') + ' mastered' + (S.lv !== 'all' ? ' · ' + S.lv : ''), '<span class="g-ltring">' + ring(ts.length ? d / ts.length * 100 : 0, 58, c.c) + '<i class="fa-solid ' + c.i + '"></i></span>') + '<div class="g-list">' + ts.map(row).join('') + '</div></div>';
    });
    V.list = (a) => live(idx()).then((I) => {
        const fav = a.k === 'fav', ts = fav ? I.filter((t) => FAV.has(t.id)) : I.filter((t) => pOf(t.id).b != null && pOf(t.id).b < 80).sort((x, y) => pOf(x.id).b - pOf(y.id).b);
        const ttl = fav ? 'Saved topics' : 'Needs practice'; head(ttl, plural(ts.length, 'topic'));
        if (!ts.length) return '<div class="gs-wrap">' + lt(ttl) + '<div class="g-empty"><span><i class="fa-solid ' + (fav ? 'fa-star' : 'fa-bullseye') + '"></i></span><b>' + (fav ? 'No saved topics yet' : 'Nothing to fix yet') + '</b><p>' + (fav ? 'Tap the star on any topic to keep it here.' : 'Topics where your quiz score is under 80% will appear here.') + '</p></div></div>';
        return '<div class="gs-wrap">' + lt(ttl, plural(ts.length, 'topic')) + '<div class="g-list">' + ts.map(row).join('') + '</div></div>';
    });

    /* ---------- a topic ---------- */
    const TABS = [['lesson', 'Lesson', 'fa-book-open'], ['video', 'Video', 'fa-circle-play'], ['formula', 'Formula', 'fa-square-root-variable'], ['examples', 'Examples', 'fa-list'], ['mistakes', 'Mistakes', 'fa-triangle-exclamation'], ['practice', 'Practice', 'fa-pen'], ['quiz', 'Quiz', 'fa-circle-check']];
    V.topic = (a) => live(Promise.all([idx(), topic(a.id)])).then(([, t]) => {
        const mt = meta(a.id) || t, c = cm(t.cat), tab = a.tab || 'lesson';
        P[t.id] = Object.assign({}, P[t.id], { s: Date.now() }); saveP(); LSs('gs_last', t.id); studied();
        head(t.title, t.level + ' · ' + t.cat);
        let h = '<div class="gs-wrap g-tp" style="--c:' + c.c + '">';
        h += '<section class="g-thero"><div class="g-tm">' + lvTag(t.level) + '<span class="g-tc"><i class="fa-solid ' + c.i + '"></i>' + esc(t.cat) + '</span><button type="button" class="g-fav' + (FAV.has(t.id) ? ' on' : '') + '" data-a="fav" aria-pressed="' + FAV.has(t.id) + '" aria-label="Save topic"><i class="fa-' + (FAV.has(t.id) ? 'solid' : 'regular') + ' fa-star"></i></button></div>' +
            '<h1>' + esc(t.title) + '</h1>' + X(t.summary, 'g-sum') + stepPills(t.id, true) + '</section>';
        if (tab !== 'video') h += '<button type="button" class="g-poster" data-a="tab" data-t="video"><span class="g-pp"><i class="fa-solid fa-play"></i></span><span class="g-pt"><small>Video lesson</small><b>' + esc(t.title) + '</b><em>' + vLen(t) + ' · voice, captions, translation</em></span><i class="g-pw" aria-hidden="true"></i></button>';
        h += '<nav class="g-tabs" role="tablist" aria-label="Lesson parts">' + TABS.map((x) => '<button type="button" role="tab" class="' + (tab === x[0] ? 'on' : '') + '" aria-selected="' + (tab === x[0]) + '" data-a="tab" data-t="' + x[0] + '"><i class="fa-solid ' + x[2] + '"></i><span>' + x[1] + '</span></button>').join('') + '</nav>';
        h += '<div class="g-pane" id="gs-pane">' + (T[tab] || T.lesson)(t, a) + '</div>';
        h += nextPrev(mt) + '</div>';
        return h;
    });
    A.topic = (a) => { const tb = $('.g-tabs .on', EL); if (tb && tb.scrollIntoView) try { tb.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { } if (a.tab === 'quiz') TA.quiz(); if (a.tab === 'video') TA.video(); };
    function nextPrev(t) {
        if (!IDX) return ''; const i = IDX.findIndex((x) => x.id === t.id); const p = IDX[i - 1], n = IDX[i + 1];
        return '<div class="g-np">' + (p ? '<button type="button" class="g-npb" data-a="topic" data-id="' + esc(p.id) + '" data-r="1"><i class="fa-solid fa-arrow-left"></i><span><small>Previous</small>' + esc(p.title) + '</span></button>' : '<span></span>') +
            (n ? '<button type="button" class="g-npb nx" data-a="topic" data-id="' + esc(n.id) + '" data-r="1"><span><small>Next topic</small>' + esc(n.title) + '</span><i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div>';
    }
    const T = {}, TA = {};
    const sayBtn = (text) => '<button type="button" class="g-say" data-a="say" data-s="' + esc(text) + '" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button>';
    const sayLine = (text, cls) => '<div class="g-ex ' + (cls || '') + '">' + sayBtn(text) + X(text, 'g-ext', 'span') + '</div>';
    const fchips = (f) => String(f).split(/\s\+\s/).map((p) => '<span class="g-fc">' + esc(p) + '</span>').join('<i class="g-plus">+</i>');
    const FK = { '+': ['Positive', '#3ee6b4', 'fa-plus'], '-': ['Negative', '#ff6b6b', 'fa-minus'], '?': ['Question', '#6cb6ff', 'fa-question'] };
    T.lesson = (t) => {
        const f0 = t.forms[0], sg = (t.signals || []).slice(0, 6);
        let h = '<div class="g-key"><div class="g-card g-kf"><small><i class="fa-solid fa-square-root-variable"></i> The formula</small><div class="g-fx">' + fchips(f0.f) + '</div>' + sayLine(f0.e) + '</div>' +
            '<div class="g-card g-km"><small><i class="fa-solid fa-brain"></i> Remember it</small>' + X(t.video.mnemonic, 'g-kmt', 'b') + '</div></div>';
        if (sg.length) h += '<div class="g-sig">' + sg.map((x) => '<span>' + esc(x) + '</span>').join('') + '</div>';
        h += '<div class="g-card g-teach"><div class="g-teacher"><span class="g-av"><i class="fa-solid fa-chalkboard-user"></i></span><div><b>Luna</b><small>Your grammar teacher</small></div><button type="button" class="gs-btn gs-sm" data-a="read" aria-label="Listen to the lesson"><i class="fa-solid fa-volume-high"></i> Listen</button></div>';
        h += t.teacher.map((p, i) => X(p, 'g-par', 'p').replace('<p ', '<p data-pi="' + i + '" ')).join('') + '</div>';
        h += h2('When do we use it?') + '<div class="g-uses">' + t.uses.map((u, i) => '<div class="g-use"><span class="g-n">' + (i + 1) + '</span><div>' + X(u.t, 'g-ut', 'b') + X(u.d, 'g-ud') + sayLine(u.e) + '</div></div>').join('') + '</div>';
        if (t.compare && t.compare.length) h += h2('Compare') + t.compare.map((c) => '<div class="g-card g-cmp"><div class="g-cmpab"><div><small>A</small>' + sayLine(c.a) + '</div><div><small>B</small>' + sayLine(c.b) + '</div></div>' + X(c.n, 'g-cmpn') + '</div>').join('');
        h += h2('Teacher’s tips') + '<div class="g-card">' + t.tips.map((x) => '<div class="g-tip"><i class="fa-solid fa-lightbulb"></i>' + X(x, '', 'div') + '</div>').join('') + '</div>';
        h += h2('Top 3 traps', '<button type="button" class="g-link" data-a="tab" data-t="mistakes">All ' + t.mistakes.length + ' <i class="fa-solid fa-chevron-right"></i></button>') + '<div class="g-card g-traps">' + t.mistakes.slice(0, 3).map((m) => '<div class="g-trap"><div class="g-w"><i class="fa-solid fa-xmark"></i><s>' + esc(m.w) + '</s></div><div class="g-r"><i class="fa-solid fa-check"></i>' + X(m.r, '', 'span') + '</div></div>').join('') + '</div>';
        h += h2('Check yourself') + '<div class="g-card g-chk" id="gs-chk" aria-live="polite">' + miniQ(t, null) + '</div>';
        h += '<div class="g-nextstep"><button type="button" class="gs-btn gs-pri gs-wide" data-a="tab" data-t="video"><i class="fa-solid fa-circle-play"></i> Next: watch the video lesson</button></div>';
        return h;
    };
    const optBtn = (txt, i, cls, act, dis) => '<button type="button" class="g-opt' + (cls || '') + '" data-a="' + act + '" data-o="' + i + '"' + (dis ? ' disabled' : '') + '><span class="g-ol">' + 'ABCD'[i] + '</span><span class="g-ot">' + esc(txt) + '</span><i class="fa-solid g-oi"></i></button>';
    function miniQ(t, ans) {
        const q = t.quiz[0];
        return Xq(q.q, 'g-qq sm') + '<div class="g-opts">' + q.o.map((o, i) => optBtn(o, i, ans == null ? '' : i === q.a ? ' ok' : i === ans ? ' no' : ' dim', 'mini', ans != null)).join('') + '</div>' +
            (ans == null ? '' : '<div class="g-why ' + (ans === q.a ? 'ok' : 'no') + '"><small>' + (ans === q.a ? 'Correct!' : 'The answer is: ' + esc(q.o[q.a])) + '</small>' + X(q.why, '') + '</div><button type="button" class="gs-btn gs-pri gs-wide" data-a="tab" data-t="quiz">Full quiz · ' + t.quiz.length + ' questions <i class="fa-solid fa-arrow-right"></i></button>');
    }
    T.formula = (t) => {
        let h = '<div class="g-forms">' + t.forms.map((f) => { const k = FK[f.k] || FK['+']; return '<div class="g-card g-form" style="--k:' + k[1] + '"><div class="g-fk"><span><i class="fa-solid ' + k[2] + '"></i></span><b>' + k[0] + '</b></div><div class="g-fx">' + fchips(f.f) + '</div>' + sayLine(f.e) + '</div>'; }).join('') + '</div>';
        if (t.table && t.table.rows && t.table.rows.length) h += h2('At a glance') + '<div class="g-tw"><table class="g-tbl"><thead><tr>' + t.table.head.map((x) => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + t.table.rows.map((r) => '<tr>' + r.map((x, i) => i ? '<td>' + esc(x) + '</td>' : '<th scope="row">' + esc(x) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
        if (t.signals && t.signals.length) h += h2('Signal words') + '<div class="g-sig">' + t.signals.map((s) => '<span>' + esc(s) + '</span>').join('') + '</div>';
        return h;
    };
    T.examples = (t, a) => {
        const f = a.ex || 'all', E = t.examples, list = [];
        if (f === 'all' || f === 'pos') E.pos.forEach((x) => list.push(['+', x])); if (f === 'all' || f === 'neg') E.neg.forEach((x) => list.push(['-', x])); if (f === 'all' || f === 'q') E.q.forEach((x) => list.push(['?', x]));
        return seg([['all', 'All ' + (E.pos.length + E.neg.length + E.q.length)], ['pos', '+ ' + E.pos.length], ['neg', '− ' + E.neg.length], ['q', '? ' + E.q.length]], f, 'exf', 'Sentence type') +
            '<div class="g-list g-exs">' + list.map((x, i) => '<div class="g-exr" style="--k:' + FK[x[0]][1] + '"><span class="g-exk">' + (x[0] === '-' ? '−' : x[0]) + '</span>' + sayLine(x[1]) + '<span class="g-exn">' + (i + 1) + '</span></div>').join('') + '</div>' +
            '<button type="button" class="gs-btn gs-wide" data-a="readex"><i class="fa-solid fa-headphones"></i> Listen to all examples</button>';
    };
    T.mistakes = (t) => '<p class="g-lead">The mistakes learners make most often, and how to fix them.</p><div class="g-mks">' + t.mistakes.map((m, i) => '<div class="g-card g-mk"><span class="g-mkn">' + (i + 1) + '</span><div class="g-w"><i class="fa-solid fa-xmark"></i><s>' + esc(m.w) + '</s></div><div class="g-r"><i class="fa-solid fa-check"></i>' + X(m.r, '', 'span') + sayBtn(m.r) + '</div>' + X(m.why, 'g-mky') + '</div>').join('') + '</div>' +
        '<button type="button" class="gs-btn gs-pri gs-wide" data-a="exs" data-m="fix" data-id="' + esc(t.id) + '"><i class="fa-solid fa-magnifying-glass"></i> Practise: spot the error</button>';
    T.practice = (t) => {
        const p = pOf(t.id).x || {}, n = { gap: gapItems(t).length, fix: t.mistakes.length, build: buildItems(t).length };
        return '<p class="g-lead">Three kinds of practice, made from this lesson. Each round has up to 10 tasks.</p><div class="g-modes">' + EXM.map((m) => {
            const ok = n[m[0]] >= 3, b = p[m[0]];
            return '<button type="button" class="g-mode" data-a="exs" data-m="' + m[0] + '" data-id="' + esc(t.id) + '" style="--c:' + m[3] + '"' + (ok ? '' : ' disabled') + '><span class="g-mi"><i class="fa-solid ' + m[2] + '"></i></span><span class="g-mt"><b>' + m[1] + '</b><small>' + (ok ? esc(m[4]) : 'Not available for this topic') + '</small></span>' +
                (b != null ? '<span class="g-mini">' + ring(b, 34, pctCol(b)) + '<em>' + b + '</em></span>' : '<i class="fa-solid fa-chevron-right g-chev"></i>') + '</button>';
        }).join('') + '</div><button type="button" class="gs-btn gs-pri gs-wide" data-a="tab" data-t="quiz"><i class="fa-solid fa-circle-check"></i> Then: the full quiz</button>';
    };

    /* ---------- quiz engine: a topic quiz, level tests, mixed tests and the notebook ---------- */
    let QZ = null;
    function makeQ(items) { return items.map((q) => { const o = q.o.map((t, i) => ({ t, ok: i === q.a })); return { q: q.q, o: shuffle(o), why: q.why, tid: q.tid, tt: q.tt }; }); }
    const unQ = (q) => ({ q: q.q, o: q.o.map((o) => o.t), a: q.o.findIndex((o) => o.ok), why: q.why, tid: q.tid, tt: q.tt });
    T.quiz = (t) => { if (!QZ || QZ.id !== t.id) QZ = { id: t.id, mode: 'topic', title: t.title, list: makeQ(shuffle(t.quiz.map((q) => Object.assign({}, q, { tid: t.id, tt: t.title })))), i: 0, ok: 0, wrong: [], ans: null }; return '<div id="gs-qz"></div>'; };
    TA.quiz = () => qPaint();
    function qTimer() {
        clearInterval(QT); QT = 0; if (!QZ || !QZ.end) return;
        const tick = () => { if (!QZ || !EL) { clearInterval(QT); return; } const left = Math.max(0, Math.round((QZ.end - Date.now()) / 1000)), el = $('#g-timer', EL); if (el) { el.textContent = mmss(left); el.classList.toggle('low', left < 60); } if (!left) { clearInterval(QT); QT = 0; QZ.list.slice(QZ.i).forEach((q) => { if (q.res == null) { q.res = 0; QZ.wrong.push(q); } }); QZ.i = QZ.list.length; QZ.ans = null; qDone(); qPaint(); toast('Time is up'); } };
        QT = setInterval(tick, 1000); tick();
    }
    function qPaint() {
        const box = $('#gs-qz', EL) || $('#gs-qx', EL); if (!box || !QZ) return;
        if (QZ.i >= QZ.list.length) { clearInterval(QT); QT = 0; box.innerHTML = qEnd(); applyTr(); return; }
        const q = QZ.list[QZ.i], n = QZ.list.length, ans = QZ.ans, ex = !!QZ.exam;
        let h = '<div class="g-qhead"><div><small>' + esc(QZ.sub || (QZ.mode === 'topic' ? 'Topic quiz' : 'Test')) + '</small><b>Question <em>' + (QZ.i + 1) + '</em> of ' + n + '</b></div>' +
            (QZ.end ? '<span class="g-timer" id="g-timer" aria-label="Time left"></span>' : '<span class="g-qsc"><span class="ok"><i class="fa-solid fa-check"></i>' + QZ.ok + '</span><span class="no"><i class="fa-solid fa-xmark"></i>' + QZ.wrong.length + '</span></span>') + '</div>';
        h += '<div class="g-dots" aria-hidden="true">' + QZ.list.map((x, i) => '<i class="' + (i === QZ.i ? 'cur' : x.res == null ? '' : ex ? 'done' : x.res ? 'ok' : 'no') + '"></i>').join('') + '</div>';
        h += '<div class="g-qcard">' + (q.tt && QZ.mode !== 'topic' ? '<span class="g-qt">' + esc(q.tt) + '</span>' : '') + Xq(q.q, 'g-qq') + '</div><div class="g-opts">' + q.o.map((o, i) => {
            let c = ''; if (ans != null) { if (ex) c = i === ans ? ' pick' : ' dim'; else if (o.ok) c = ' ok'; else if (i === ans) c = ' no'; else c = ' dim'; }
            return optBtn(o.t, i, c, 'qopt', ans != null);
        }).join('') + '</div>';
        if (ans != null && !ex) { const good = q.o[ans].ok; h += '<div class="g-why ' + (good ? 'ok' : 'no') + '"><small>' + (good ? 'Correct · explanation' : 'Not quite · the answer is “' + esc(q.o.find((o) => o.ok).t) + '”') + '</small>' + X(q.why, '') + '</div><div class="g-fabw"><button type="button" class="g-fab" data-a="qnext">' + (QZ.i + 1 < n ? 'Next question <i class="fa-solid fa-angles-right"></i>' : 'See my result <i class="fa-solid fa-flag-checkered"></i>') + '</button></div>'; }
        box.innerHTML = h; applyTr();
        if (QZ.end && !QT) qTimer(); else if (QZ.end) { const el = $('#g-timer', EL); if (el) el.textContent = mmss(Math.max(0, Math.round((QZ.end - Date.now()) / 1000))); }
        if (ans != null && !ex) { const f = $('.g-fab', EL); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }
    }
    function qEnd() {
        const n = QZ.list.length, pct = Math.round(QZ.ok / n * 100), col = pctCol(pct);
        const msg = pct === 100 ? 'Perfect score!' : pct >= 80 ? 'Excellent: mastered' : pct >= 50 ? 'Good effort' : 'Let’s review and try again';
        const sub = pct >= 80 ? 'You really know this.' : pct >= 50 ? 'Look at the mistakes below, then try again.' : 'Go back to the lesson and the video, then try again.';
        let h = '<div class="g-card g-res"><div class="g-rring">' + ring(pct, 132, col, 3) + '<div><b>' + pct + '%</b><small>' + QZ.ok + ' of ' + n + '</small></div></div><h2>' + msg + '</h2><p>' + sub + '</p>';
        if (QZ.mode === 'topic' && P[QZ.id] && P[QZ.id].b != null) h += '<p class="g-muted">Your best: ' + P[QZ.id].b + '%</p>';
        if (QZ.mode === 'set' && TB[QZ.key] != null) h += '<p class="g-muted">Your best on this test: ' + TB[QZ.key] + '%</p>';
        h += '<div class="g-resb">' + (QZ.wrong.length ? '<button type="button" class="gs-btn" data-a="qretrywrong"><i class="fa-solid fa-rotate-left"></i> Retry my ' + plural(QZ.wrong.length, 'mistake') + '</button>' : '') +
            '<button type="button" class="gs-btn gs-pri" data-a="qretry"><i class="fa-solid fa-shuffle"></i> New attempt</button>' +
            (QZ.mode === 'set' && QZ.k < SETS ? '<button type="button" class="gs-btn" data-a="set" data-l="' + QZ.lv + '" data-k="' + (QZ.k + 1) + '">Next test <i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div></div>';
        if (QZ.wrong.length) h += h2('Review your mistakes') + '<div class="g-mks">' + QZ.wrong.map((q) => '<div class="g-card g-mk">' + (q.tt && QZ.mode !== 'topic' ? '<span class="g-qt">' + esc(q.tt) + '</span>' : '') + Xq(q.q, 'g-qq sm') + '<div class="g-r"><i class="fa-solid fa-check"></i><span>' + esc(q.o.find((o) => o.ok).t) + '</span></div>' + X(q.why, 'g-mky') + (q.tid && QZ.mode !== 'topic' ? '<button type="button" class="g-link" data-a="topic" data-id="' + esc(q.tid) + '">Study this topic <i class="fa-solid fa-chevron-right"></i></button>' : '') + '</div>').join('') + '</div>';
        return h;
    }
    function qDone() {
        const n = QZ.list.length, pct = Math.round(QZ.ok / n * 100);
        if (QZ.mode === 'topic' && !QZ.retry) {
            const p = P[QZ.id] = Object.assign({}, P[QZ.id]); p.n = (p.n || 0) + 1; p.b = Math.max(p.b || 0, pct); saveP();
            try { const m = meta(QZ.id); if (m && m.old && m.old.length) { const sc = LSg('lunarise_grammar_scores', {}); m.old.forEach((o) => { sc[o] = Math.max(Number(sc[o]) || 0, pct); }); LSs('lunarise_grammar_scores', sc); } } catch (e) { }
        }
        if (QZ.mode === 'set' && !QZ.retry) { TB[QZ.key] = Math.max(TB[QZ.key] || 0, pct); LSs('gs_tb', TB); }
        if (n >= 10 && pct >= 40) try { W.LRXP && W.LRXP.earn('grammar'); } catch (e) { }
        if (pct >= 80) burst();
    }
    function burst() {
        if (REDUCED || !EL) return; const b = D.createElement('div'); b.className = 'gs-burst'; b.setAttribute('aria-hidden', 'true');
        b.innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="--x:' + (Math.random() * 2 - 1).toFixed(2) + ';--y:' + (Math.random() * -1 - .2).toFixed(2) + ';--d:' + (i * 18) + 'ms;--h:' + [160, 200, 45, 0, 265][i % 5] + '"></i>').join('');
        EL.appendChild(b); setTimeout(() => b.remove(), 1600);
    }
    V.run = (a) => { if (a.qz) QZ = a.qz; head(QZ && QZ.title || 'Test', QZ ? plural(QZ.list.length, 'question') : ''); return '<div class="gs-wrap g-runw"><div id="gs-qx"></div></div>'; };
    A.run = () => qPaint();
    function startQuiz(o) { QZ = Object.assign({ i: 0, ok: 0, wrong: [], ans: null }, o); if (QZ.exam) QZ.end = Date.now() + QZ.list.length * 40000; go('run', { qz: QZ }); }

    /* ----- Tests: 12 numbered tests per level, a mixed test you build, exam mode ----- */
    const TL = [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1+']];
    const SETS = 12;
    function seeded(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
    function sshuf(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    const inBand = (t, lv) => lv === 'C1' ? (t.level === 'C1' || t.level === 'C2') : t.level === lv;
    function setTopics(I, lv, k) { return sshuf(I.filter((t) => inBand(t, lv)), seeded(k * 977 + lv.charCodeAt(0) * 31 + lv.charCodeAt(1))).slice(0, 20); }
    async function startSet(lv, k, replace) {
        const v0 = VIEW;
        const I = await idx(), ts = setTopics(I, lv, k);
        const btn = $('.g-tile[data-k="' + k + '"]', EL); if (btn) btn.classList.add('busy');
        const all = await Promise.all(ts.map((t) => topic(t.id).catch(() => null)));
        const items = []; all.forEach((t, i) => { if (!t || !t.quiz.length) return; const q = t.quiz[(k - 1 + i * 3) % t.quiz.length]; items.push(Object.assign({}, q, { tid: t.id, tt: t.title })); });
        if (btn) btn.classList.remove('busy');
        if (!items.length) { toast('Could not load the questions. Check your connection.'); return; }
        if (!EL || VIEW !== v0) return;
        if (replace) VIEW = NAV.pop() || { v: 'tests', a: {} };
        startQuiz({ id: 'set', mode: 'set', key: lv + '-' + k, lv, k, exam: !!S.exam, title: (lv === 'C1' ? 'C1–C2' : lv) + ' · Test ' + k, sub: (lv === 'C1' ? 'Advanced' : LVN[lv]) + (S.exam ? ' · exam mode' : ''), list: makeQ(shuffle(items)) });
    }
    S.tl = LSg('gs_tl', S.lv !== 'all' ? (S.lv === 'C2' ? 'C1' : S.lv) : 'B1'); S.exam = LSg('gs_exam', false);
    V.tests = () => live(idx()).then((I) => {
        head('Tests', SETS + ' tests per level');
        const lv = S.tl, name = lv === 'C1' ? 'Advanced' : LVN[lv], done = Array.from({ length: SETS }, (_, i) => TB[lv + '-' + (i + 1)]).filter((x) => x != null);
        let h = '<div class="gs-wrap">' + lt('Tests', 'Pick a test at your level. Every question comes from a different topic.');
        h += seg(TL, lv, 'tl', 'Test level');
        h += '<div class="g-card g-examrow"><span class="g-si" style="--c:#b49cff"><i class="fa-solid fa-stopwatch"></i></span><div><b>Exam mode</b><small>A timer, no hints. You see the answers at the end.</small></div>' + sw(S.exam, 'exam', 'Exam mode') + '</div>';
        h += h2(name + ' tests', '<span class="g-h2n">' + done.length + ' / ' + SETS + ' done</span>') + '<div class="g-tiles" style="--c:' + LVC[lv] + '">';
        for (let k = 1; k <= SETS; k++) { const b = TB[lv + '-' + k]; h += '<button type="button" class="g-tile' + (b != null ? ' done' : '') + '" data-a="set" data-l="' + lv + '" data-k="' + k + '" aria-label="' + esc(name) + ' test ' + k + (b != null ? ', best ' + b + '%' : '') + '"><small>20 questions</small><b>' + k + '</b><span class="g-tb">' + (b != null ? '<span class="g-mini">' + ring(b, 28, pctCol(b)) + '</span>Best ' + b + '%' : 'Not taken') + '</span></button>'; }
        h += '</div>' + h2('More ways to test yourself') + '<div class="g-list">' +
            '<button type="button" class="g-row" data-a="test" style="--c:#ffc145"><span class="g-ri"><i class="fa-solid fa-sliders"></i></span><span class="g-rt"><b>Build your own test</b><small>Choose the level, the area and the number of questions.</small></span><span class="g-rr"><i class="fa-solid fa-chevron-right g-chev"></i></span></button>' +
            '<button type="button" class="g-row" data-a="nbq" style="--c:#b49cff"><span class="g-ri"><i class="fa-solid fa-book-bookmark"></i></span><span class="g-rt"><b>Mistake notebook</b><small>' + plural(NB.length, 'question') + ' you got wrong. Answer one right and it leaves the notebook.</small></span><span class="g-rr"><i class="fa-solid fa-chevron-right g-chev"></i></span></button></div></div>';
        return h;
    });
    V.test = () => live(idx()).then((I) => {
        head('Build a test', 'Questions from many topics');
        const a = VIEW.a; a.lv = a.lv || (S.lv === 'all' ? 'all' : S.lv); a.n = a.n || 20; a.cat = a.cat || 'all';
        const pool = I.filter((t) => (a.lv === 'all' || t.level === a.lv) && (a.cat === 'all' || t.cat === a.cat));
        const chips = (k, list) => '<div class="g-chips wrap">' + list.map((x) => '<button type="button" class="g-chip' + (String(a[k]) === String(x[0]) ? ' on' : '') + '" data-a="tset" data-k="' + k + '" data-v="' + esc(x[0]) + '"' + (x[2] ? ' style="--c:' + x[2] + '"' : '') + '>' + (x[2] ? '<i></i>' : '') + esc(x[1]) + '</button>').join('') + '</div>';
        return '<div class="gs-wrap">' + lt('Build a test', 'Every question comes from a different topic. At the end you see what to study.') +
            h2('Level') + chips('lv', [['all', 'All levels']].concat(LVS.map((l) => [l, l, LVC[l]]))) +
            h2('Area') + chips('cat', [['all', 'All areas']].concat(CATS.map((c) => [c[0], c[0], c[2]]))) +
            h2('Questions') + chips('n', [[10, '10'], [20, '20'], [30, '30']]) +
            '<div class="g-card g-examrow"><span class="g-si" style="--c:#b49cff"><i class="fa-solid fa-stopwatch"></i></span><div><b>Exam mode</b><small>A timer, answers at the end.</small></div>' + sw(S.exam, 'exam', 'Exam mode') + '</div>' +
            '<button type="button" class="gs-btn gs-pri gs-wide" data-a="tstart"' + (pool.length ? '' : ' disabled') + '><i class="fa-solid fa-play"></i> Start · ' + plural(pool.length, 'topic') + ' in the mix</button></div>';
    });
    async function startMix() {
        const a = VIEW.a, I = await idx();
        const pool = shuffle(I.filter((t) => (a.lv === 'all' || t.level === a.lv) && (a.cat === 'all' || t.cat === a.cat)));
        if (!pool.length) return;
        const btn = $('[data-a="tstart"]', EL); if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing questions…'; }
        const pick = []; let k = 0;
        while (pick.length < a.n && k < pool.length * 3) { pick.push(pool[k % pool.length]); k++; }
        const ts = await Promise.all(pick.map((t) => topic(t.id).catch(() => null)));
        const used = {}, items = [];
        ts.forEach((t) => { if (!t) return; const qs = t.quiz.filter((q, j) => !used[t.id + j]); if (!qs.length) return; const j = t.quiz.indexOf(qs[Math.floor(Math.random() * qs.length)]); used[t.id + j] = 1; items.push(Object.assign({}, t.quiz[j], { tid: t.id, tt: t.title })); });
        if (!items.length) { toast('Could not load the questions. Check your connection.'); if (btn) { btn.disabled = false; btn.textContent = 'Try again'; } return; }
        if (!EL || !VIEW || VIEW.v !== 'test') return;
        startQuiz({ id: 'mix', mode: 'mix', exam: !!S.exam, title: 'Mixed test' + (a.lv !== 'all' ? ' · ' + a.lv : ''), sub: 'Mixed test' + (S.exam ? ' · exam mode' : ''), list: makeQ(shuffle(items)) });
    }
    function startNb() {
        if (!NB.length) { toast('Your notebook is empty. Wrong answers are saved here.'); return; }
        startQuiz({ id: 'nb', mode: 'nb', title: 'Mistake notebook', sub: 'Notebook · ' + plural(NB.length, 'question'), list: makeQ(shuffle(NB).slice(0, 20)) });
    }

    /* ---------- Practice: fill the gap, spot the error, build the sentence ---------- */
    const EXM = [['gap', 'Fill the gap', 'fa-i-cursor', '#3ee6b4', 'Type the missing word'], ['fix', 'Spot the error', 'fa-magnifying-glass', '#ff8f6b', 'Correct or wrong? Decide fast'], ['build', 'Build the sentence', 'fa-cubes-stacked', '#6cb6ff', 'Put the words in order']];
    const EXN = { gap: 'Fill the gap', fix: 'Spot the error', build: 'Build the sentence' };
    function gapItems(t) { return t.quiz.filter((q) => (String(q.q).match(/_{2,}/g) || []).length === 1 && /^[A-Za-z' -]+$/.test(q.o[q.a]) && words(q.o[q.a]) <= 4).map((q) => ({ k: 'gap', s: q.q, a: q.o[q.a], r: String(q.q).replace(/_{2,}/, q.o[q.a]), opts: q.o.slice(), why: q.why, tid: t.id, tt: t.title })); }
    function fixItems(t) { return t.mistakes.map((m) => { const ok = Math.random() < .45; return { k: 'fix', s: ok ? m.r : m.w, ok, r: m.r, w: m.w, why: m.why, tid: t.id, tt: t.title }; }); }
    function buildItems(t) { const E = t.examples; return E.pos.concat(E.neg, E.q).filter((s) => { const n = words(s); return n >= 4 && n <= 11; }).map((s) => ({ k: 'build', s, tid: t.id, tt: t.title })); }
    const MAKE = { gap: gapItems, fix: fixItems, build: buildItems };
    const norm = (s) => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:]+$/g, '').replace(/\s+/g, ' ').trim();
    let EX = null;
    async function startEx(mode, tid, opt) {
        const v0 = VIEW;
        let items = [], title = EXN[mode], sub = '';
        if (tid) { const t = await topic(tid); items = shuffle(MAKE[mode](t)).slice(0, 10); sub = t.title; }
        else {
            const I = await idx(), lv = S.pl || 'mine';
            let pool = lv === 'mine' ? I.filter((t) => pOf(t.id).s) : I.filter((t) => t.level === lv);
            if (lv === 'mine' && pool.length < 3) pool = I.filter((t) => S.lv === 'all' ? t.level === 'A1' || t.level === 'A2' : t.level === S.lv);
            const ts = await Promise.all(shuffle(pool).slice(0, 8).map((t) => topic(t.id).catch(() => null)));
            ts.forEach((t) => { if (t) items = items.concat(shuffle(MAKE[mode](t)).slice(0, 2)); });
            items = shuffle(items).slice(0, 10); sub = lv === 'mine' ? 'From topics you have opened' : 'Level ' + lv;
        }
        if (!items.length) { toast('No tasks of this kind here yet.'); return; }
        items.forEach((x) => { if (x.k === 'build') { const w = x.s.split(/\s+/); let s = shuffle(w); for (let k = 0; k < 6 && s.join(' ') === x.s; k++) s = shuffle(w); x.pool = s.map((t, i) => ({ t, i })); x.got = []; } });
        if (!EL || VIEW !== v0) return;
        EX = { mode, tid, title, sub, items, i: 0, ok: 0, wrong: [], st: null };
        if (opt && opt.replace) VIEW = NAV.pop() || { v: 'practice', a: {} };
        go('ex', { ex: EX });
    }
    V.ex = (a) => { if (a.ex) EX = a.ex; head(EX ? EX.title : 'Practice', EX ? EX.sub : ''); return '<div class="gs-wrap g-runw"><div id="g-ex"></div></div>'; };
    A.ex = () => exPaint();
    function exPaint() {
        const box = $('#g-ex', EL); if (!box || !EX) return;
        if (EX.i >= EX.items.length) { box.innerHTML = exEnd(); applyTr(); return; }
        const it = EX.items[EX.i], n = EX.items.length, st = EX.st, m = EXM.find((x) => x[0] === EX.mode);
        let h = '<div class="g-qhead"><div><small style="color:' + m[3] + '"><i class="fa-solid ' + m[2] + '"></i> ' + esc(EX.title) + '</small><b>Task <em>' + (EX.i + 1) + '</em> of ' + n + '</b></div><span class="g-qsc"><span class="ok"><i class="fa-solid fa-check"></i>' + EX.ok + '</span><span class="no"><i class="fa-solid fa-xmark"></i>' + EX.wrong.length + '</span></span></div>';
        h += '<div class="g-dots" aria-hidden="true">' + EX.items.map((x, i) => '<i class="' + (i === EX.i ? 'cur' : x.res == null ? '' : x.res ? 'ok' : 'no') + '"></i>').join('') + '</div>';
        h += '<div class="g-qcard' + (st ? ' ' + st : '') + '">' + (!EX.tid ? '<span class="g-qt">' + esc(it.tt) + '</span>' : '');
        if (it.k === 'gap') {
            const parts = String(it.s).split(/_{2,}/);
            h += '<p class="gs-x g-qq g-gapq" data-tx="' + esc(it.s) + '">' + esc(parts[0]) + '<span class="g-gapw"><input id="g-gin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Missing word" value="' + esc(EX.val || '') + '"' + (st ? ' disabled' : '') + ' size="' + Math.max(4, it.a.length + 1) + '"></span>' + esc(parts[1] || '') + '</p>';
            h += '</div>' + (st ? '' : '<div class="g-hint"><button type="button" class="g-link" data-a="exhint"><i class="fa-solid fa-lightbulb"></i> ' + (EX.hint ? 'Choose one:' : 'Show options') + '</button>' + (EX.hint ? '<div class="g-hintc">' + shuffle(it.opts).map((o) => '<button type="button" class="g-word" data-a="exopt" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' : '') + '</div>');
        } else if (it.k === 'fix') {
            h += '<small class="g-qlab">Is this sentence correct?</small>' + X(it.s, 'g-qq g-fixq') + '</div>';
            if (!st) h += '<div class="g-yn"><button type="button" class="g-ynb y" data-a="exfix" data-v="1"><i class="fa-solid fa-check"></i>Correct</button><button type="button" class="g-ynb n" data-a="exfix" data-v="0"><i class="fa-solid fa-xmark"></i>Has a mistake</button></div>';
        } else {
            h += '<small class="g-qlab">Tap the words in the right order</small><div class="g-built" aria-live="polite">' + (it.got.length ? it.got.map((g, k) => '<button type="button" class="g-word on" data-a="exun" data-i="' + k + '"' + (st ? ' disabled' : '') + '>' + esc(g.t) + '</button>').join('') : '<span class="g-ph">Your sentence appears here</span>') + '</div></div>';
            if (!st) h += '<div class="g-pool">' + it.pool.map((p, k) => '<button type="button" class="g-word" data-a="extile" data-i="' + k + '">' + esc(p.t) + '</button>').join('') + '</div>';
        }
        if (st) {
            const good = st === 'ok';
            let ans = '';
            if (it.k === 'gap') ans = good ? '' : 'The answer is “' + esc(it.a) + '”';
            else if (it.k === 'fix') ans = it.ok ? (good ? 'Yes, this one is correct.' : 'This sentence was correct.') : 'Correct version: “' + esc(it.r) + '”';
            else ans = good ? '' : 'The sentence is: “' + esc(it.s) + '”';
            h += '<div class="g-why ' + (good ? 'ok' : 'no') + '"><small>' + (good ? 'Correct!' : 'Not quite') + '</small>' + (ans ? '<p class="g-ans">' + ans + '</p>' : '') + (it.why ? X(it.why, '') : '') + (it.k === 'build' || it.k === 'gap' || (it.k === 'fix' && !it.ok) ? '<div class="g-ex g-exw">' + sayBtn(it.k === 'build' ? it.s : it.r) + '<span>Listen</span></div>' : '') + '</div>';
            h += '<div class="g-fabw"><button type="button" class="g-fab" data-a="exnext">' + (EX.i + 1 < n ? 'Next task <i class="fa-solid fa-angles-right"></i>' : 'See my result <i class="fa-solid fa-flag-checkered"></i>') + '</button></div>';
        } else if (it.k !== 'fix') h += '<div class="g-fabw"><button type="button" class="g-fab" data-a="exchk"' + (it.k === 'build' && it.pool.length ? ' disabled' : '') + '><i class="fa-solid fa-check"></i> Check</button></div>';
        box.innerHTML = h; applyTr();
        const inp = $('#g-gin', EL); if (inp && !st) try { inp.focus({ preventScroll: true }); } catch (e) { }
        if (st) { const f = $('.g-fab', EL); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }
    }
    function exMark(good) {
        const it = EX.items[EX.i]; EX.st = good ? 'ok' : 'no'; it.res = good ? 1 : 0;
        if (good) { EX.ok++; buzz(10); } else {
            EX.wrong.push(it); buzz([30, 40, 30]);
            if (it.k === 'gap') nbAdd({ q: it.s, o: it.opts.map((t) => ({ t, ok: t === it.a })), why: it.why, tid: it.tid, tt: it.tt });
            else if (it.k === 'fix') nbAdd({ q: 'Is this sentence correct? “' + it.s + '”', o: [{ t: 'Correct', ok: it.ok }, { t: 'It has a mistake', ok: !it.ok }], why: (it.ok ? '' : 'Correct version: ' + it.r + '. ') + (it.why || ''), tid: it.tid, tt: it.tt });
        }
        answered(good); exPaint();
    }
    function exCheck() {
        if (!EX || EX.st) return; const it = EX.items[EX.i];
        if (it.k === 'gap') { const inp = $('#g-gin', EL), v = inp ? inp.value : ''; if (!norm(v)) { if (inp) { inp.classList.remove('shk'); void inp.offsetWidth; inp.classList.add('shk'); } return; } EX.val = v; exMark(norm(v) === norm(it.a)); }
        else if (it.k === 'build') { if (it.pool.length) return; exMark(norm(it.got.map((g) => g.t).join(' ')) === norm(it.s)); }
    }
    function exEnd() {
        const n = EX.items.length, pct = Math.round(EX.ok / n * 100);
        if (EX.tid && !EX.retry) { const p = P[EX.tid] = Object.assign({}, P[EX.tid]); p.x = Object.assign({}, p.x); p.x[EX.mode] = Math.max(p.x[EX.mode] || 0, pct); saveP(); }
        if (pct >= 80) burst();
        let h = '<div class="g-card g-res"><div class="g-rring">' + ring(pct, 132, pctCol(pct), 3) + '<div><b>' + pct + '%</b><small>' + EX.ok + ' of ' + n + '</small></div></div><h2>' + (pct >= 80 ? 'Great practice!' : pct >= 50 ? 'Nice work' : 'Keep going') + '</h2><p>' + esc(EX.title) + ' · ' + esc(EX.sub) + '</p>' +
            '<div class="g-resb">' + (EX.wrong.length ? '<button type="button" class="gs-btn" data-a="exretryw"><i class="fa-solid fa-rotate-left"></i> Retry my ' + plural(EX.wrong.length, 'mistake') + '</button>' : '') + '<button type="button" class="gs-btn gs-pri" data-a="exagain"><i class="fa-solid fa-shuffle"></i> New round</button>' +
            (EX.tid ? '<button type="button" class="gs-btn" data-a="topic" data-id="' + esc(EX.tid) + '" data-t="quiz">Take the quiz <i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div></div>';
        if (EX.wrong.length) h += h2('Review') + '<div class="g-mks">' + EX.wrong.map((it) => '<div class="g-card g-mk"><span class="g-qt">' + esc(it.tt) + '</span>' + (it.k === 'gap' ? Xq(it.s, 'g-qq sm') + '<div class="g-r"><i class="fa-solid fa-check"></i><span>' + esc(it.a) + '</span></div>' : it.k === 'fix' ? (it.ok ? '<div class="g-r"><i class="fa-solid fa-check"></i><span>' + esc(it.r) + '</span></div><p class="g-mky">This sentence was already correct.</p>' : '<div class="g-w"><i class="fa-solid fa-xmark"></i><s>' + esc(it.w) + '</s></div><div class="g-r"><i class="fa-solid fa-check"></i><span>' + esc(it.r) + '</span></div>') : '<div class="g-r"><i class="fa-solid fa-check"></i><span>' + esc(it.s) + '</span></div>') + (it.why ? X(it.why, 'g-mky') : '') + '</div>').join('') + '</div>';
        return h;
    }
    S.pl = LSg('gs_pl', 'mine');
    V.practice = () => live(idx()).then((I) => {
        head('Practice', 'Exercises made from every lesson');
        const opened = I.filter((t) => pOf(t.id).s).sort((a, b) => (pOf(b.id).s || 0) - (pOf(a.id).s || 0));
        let h = '<div class="gs-wrap">' + lt('Practice', 'Short rounds of 10 tasks. Mistakes go to your notebook.');
        h += seg([['mine', 'My topics']].concat(LVS.slice(0, 5).map((l) => [l, l])), S.pl, 'pl', 'Practice from');
        h += '<div class="g-modes big">' + EXM.map((m) => '<button type="button" class="g-mode" data-a="exs" data-m="' + m[0] + '" style="--c:' + m[3] + '"><span class="g-mi"><i class="fa-solid ' + m[2] + '"></i></span><span class="g-mt"><b>' + m[1] + '</b><small>' + esc(m[4]) + '</small></span><i class="fa-solid fa-play g-chev"></i></button>').join('') +
            '<button type="button" class="g-mode" data-a="nbq" style="--c:#b49cff"><span class="g-mi"><i class="fa-solid fa-book-bookmark"></i></span><span class="g-mt"><b>Mistake notebook</b><small>' + plural(NB.length, 'question') + ' to fix</small></span><i class="fa-solid fa-play g-chev"></i></button></div>';
        h += h2(opened.length ? 'Practise a topic you opened' : 'Start with a topic') + '<div class="g-list">' + (opened.length ? opened.slice(0, 12) : pathOrder(I).slice(0, 6)).map(row).join('') + '</div></div>';
        return h;
    });

    /* ---------- Challenge: endless levels, 3 lives, 20 seconds a question ---------- */
    const CHQ = 5, CHT = 20;
    const chBand = (L) => L <= 2 ? ['A1'] : L <= 4 ? ['A1', 'A2'] : L <= 6 ? ['A2'] : L <= 9 ? ['A2', 'B1'] : L <= 12 ? ['B1'] : L <= 15 ? ['B1', 'B2'] : L <= 19 ? ['B2'] : L <= 24 ? ['B2', 'C1'] : ['B2', 'C1', 'C2'];
    const BADGES = [[3, 'Starter', '#6cb6ff'], [5, 'Rising', '#3ee6b4'], [10, 'Strong', '#ffc145'], [15, 'Expert', '#ff8f6b'], [20, 'Master', '#b49cff'], [30, 'Legend', '#ff6b6b']];
    let CR = null;
    function chStop() { if (CR) { CR.dead = true; clearInterval(CR.iv); } }
    V.challenge = () => {
        /* warm up the first level while the learner reads this page */
        idx().then((I) => { const band = chBand(1); shuffle(I.filter((t) => band.indexOf(t.level) >= 0)).slice(0, 4).forEach((t) => topic(t.id).catch(() => { })); }).catch(() => { });
        head('Challenge', 'Endless levels');
        const runs = (CH.runs || []).slice().sort((a, b) => b.s - a.s).slice(0, 10);
        let h = '<div class="gs-wrap">' + lt('Challenge', 'How far can you go? Levels never end, and they get harder.');
        h += '<section class="g-chero"><div class="g-chi"><i class="fa-solid fa-trophy"></i></div><div class="g-chs"><div><small>Best level</small><b>' + (CH.best || 0) + '</b></div><div><small>Best score</small><b>' + (CH.top || 0) + '</b></div></div>' +
            '<ul class="g-rules"><li><i class="fa-solid fa-heart"></i>3 lives</li><li><i class="fa-solid fa-stopwatch"></i>' + CHT + ' s a question</li><li><i class="fa-solid fa-layer-group"></i>' + CHQ + ' questions a level</li><li><i class="fa-solid fa-arrow-trend-up"></i>A1 → C2</li></ul>' +
            '<button type="button" class="gs-btn gs-pri gs-wide" data-a="chplay"><i class="fa-solid fa-play"></i> ' + (CH.best ? 'Play again' : 'Start the challenge') + '</button></section>';
        h += h2('Badges') + '<div class="g-badges">' + BADGES.map((b) => '<div class="g-badge' + ((CH.best || 0) >= b[0] ? ' on' : '') + '" style="--c:' + b[2] + '"><span><i class="fa-solid fa-medal"></i></span><b>' + b[1] + '</b><small>Level ' + b[0] + '</small></div>').join('') + '</div>';
        h += h2('Your best runs') + (runs.length ? '<div class="g-list">' + runs.map((r, i) => '<div class="g-run"><span class="g-rk' + (i < 3 ? ' k' + i : '') + '">' + (i + 1) + '</span><span class="g-rt"><b>Level ' + r.L + '</b><small>' + new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + r.c + ' correct</small></span><b class="g-rsc">' + r.s + '</b></div>').join('') + '</div>' : '<div class="g-empty sm"><span><i class="fa-solid fa-ranking-star"></i></span><b>No runs yet</b><p>Your 10 best runs are kept here, on this device.</p></div>');
        return h + '</div>';
    };
    function chFill() { if (!CR) return Promise.resolve(); if (!CR.filling) { const C0 = CR, L0 = CR.L; CR.filling = chFill1(C0, L0).finally(() => { C0.filling = null; }); } return CR.filling; }
    async function chFill1(C0, L0) {
        {
            const I = await idx(), band = chBand(L0), ts = shuffle(I.filter((t) => band.indexOf(t.level) >= 0)).sort((a, b) => (TC[b.id] ? 1 : 0) - (TC[a.id] ? 1 : 0)).slice(0, 4);
            const all = await Promise.all(ts.map((t) => topic(t.id).catch(() => null)));
            if (CR !== C0 || C0.L !== L0) return;
            all.forEach((t) => { if (!t) return; shuffle(t.quiz).slice(0, 4).forEach((q) => { const k = t.id + '|' + q.q; if (C0.used.has(k) || C0.pool.some((x) => x.k === k)) return; C0.pool.push(Object.assign({}, q, { tid: t.id, tt: t.title, lv: t.level, k })); }); });
            C0.pool = shuffle(C0.pool);
        }
    }
    async function chStart() {
        chStop(); if (!VIEW || VIEW.v !== 'chrun') go('chrun', {}); else paint(true);
        CR = { L: 1, inL: 0, lives: 3, s: 0, c: 0, streak: 0, pool: [], used: new Set(), q: null, ans: null, left: CHT };
        const C0 = CR; await chFill(); if (CR === C0) chNext();
    }
    V.chrun = () => { head('Challenge', 'Level 1'); return '<div class="gs-wrap g-runw"><div id="g-ch"><div class="g-skel"><i></i><i></i></div></div></div>'; };
    A.chrun = () => { if (CR && CR.over) chPaint(); };
    async function chNext() {
        if (!CR || CR.dead) return;
        if (CR.pool.length < 3) { if (!CR.pool.length) { await chFill(); if (CR && !CR.pool.length) await chFill(); } else chFill(); }
        if (!CR || CR.dead) return;
        const raw = CR.pool.shift(); if (!raw) { const b = $('#g-ch', EL); if (b) b.innerHTML = '<div class="g-empty"><span><i class="fa-solid fa-wifi"></i></span><b>Could not load questions</b><p>Check your connection.</p><button type="button" class="gs-btn gs-pri" data-a="chplay">Try again</button></div>'; return; }
        CR.used.add(raw.k); CR.q = makeQ([raw])[0]; CR.q.lv = raw.lv; CR.ans = null; CR.left = CHT; CR.t0 = Date.now();
        chPaint(); clearInterval(CR.iv);
        CR.iv = setInterval(() => { if (!CR || CR.dead || CR.ans != null) { clearInterval(CR && CR.iv); return; } CR.left = Math.max(0, CHT - (Date.now() - CR.t0) / 1000); const r = $('#g-cht', EL); if (r) { r.style.setProperty('--p', (CR.left / CHT).toFixed(3)); r.querySelector('b').textContent = Math.ceil(CR.left); r.classList.toggle('low', CR.left < 6); } if (CR.left <= 0) chAnswer(-1); }, 100);
    }
    function chPaint() {
        const box = $('#g-ch', EL); if (!box || !CR) return;
        if (CR.over) { box.innerHTML = chOver(); return; }
        const q = CR.q, ans = CR.ans; head('Challenge', 'Level ' + CR.L);
        let h = '<div class="g-chbar"><div class="g-lvb"><small>Level</small><b>' + CR.L + '</b></div><div class="g-hearts" aria-label="' + CR.lives + ' lives left">' + [0, 1, 2].map((i) => '<i class="fa-solid fa-heart' + (i < CR.lives ? '' : ' off') + '"></i>').join('') + '</div>' +
            '<div class="g-chsc"><small>Score</small><b>' + CR.s + '</b>' + (CR.streak > 1 ? '<em><i class="fa-solid fa-fire"></i>' + CR.streak + '</em>' : '') + '</div></div>';
        h += '<div class="g-chp">' + Array.from({ length: CHQ }, (_, i) => '<i class="' + (i < CR.inL ? 'ok' : i === CR.inL ? 'cur' : '') + '"></i>').join('') + '</div>';
        h += '<div class="g-qcard"><div class="g-cht' + (ans != null ? ' stop' : '') + '" id="g-cht" style="--p:' + (CR.left / CHT).toFixed(3) + '"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="p" cx="22" cy="22" r="19"/></svg><b>' + Math.ceil(CR.left) + '</b></div><span class="g-qt">' + esc(q.lv) + ' · ' + esc(q.tt) + '</span>' + Xq(q.q, 'g-qq') + '</div>';
        h += '<div class="g-opts">' + q.o.map((o, i) => optBtn(o.t, i, ans == null ? '' : o.ok ? ' ok' : i === ans ? ' no' : ' dim', 'chopt', ans != null)).join('') + '</div>';
        if (ans != null) {
            const good = ans >= 0 && q.o[ans].ok;
            h += '<div class="g-why ' + (good ? 'ok' : 'no') + '"><small>' + (good ? 'Correct · +' + CR.gain : ans < 0 ? 'Time is up · the answer is “' + esc(q.o.find((o) => o.ok).t) + '”' : 'Wrong · the answer is “' + esc(q.o.find((o) => o.ok).t) + '”') + '</small>' + X(q.why, '') + '</div>' +
                '<div class="g-fabw"><button type="button" class="g-fab" data-a="chnext">' + (CR.lives <= 0 ? 'See my result <i class="fa-solid fa-flag-checkered"></i>' : 'Next <i class="fa-solid fa-angles-right"></i>') + '</button></div>';
        }
        box.innerHTML = h; applyTr();
        if (ans != null) { const f = $('.g-fab', EL); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }
    }
    function chAnswer(i) {
        if (!CR || CR.ans != null) return; clearInterval(CR.iv);
        CR.ans = i; const good = i >= 0 && CR.q.o[i].ok; CR.gain = 0;
        if (good) { CR.streak++; CR.c++; CR.gain = 10 * CR.L + Math.min(CR.streak, 5) * 2 + Math.floor(CR.left / 2); CR.s += CR.gain; buzz(10); }
        else { CR.streak = 0; CR.lives--; buzz([30, 40, 30]); nbAdd(Object.assign({}, CR.q)); }
        answered(good); CR.inL++; chPaint();
    }
    function chGo() {
        if (!CR) return;
        if (CR.lives <= 0) { chFinish(); return; }
        if (CR.inL >= CHQ) { CR.L++; CR.inL = 0; CR.pool = []; chLevelUp(); return; }
        chNext();
    }
    function chLevelUp() {
        const box = $('#g-ch', EL); if (!box) return;
        box.innerHTML = '<div class="g-lvup"><span><i class="fa-solid fa-arrow-up"></i></span><small>Level up</small><b>' + CR.L + '</b><p>' + chBand(CR.L).join(' · ') + ' questions</p></div>';
        buzz([10, 40, 10]); if (CR.L > (CH.best || 0)) burst();
        const C0 = CR; (C0.filling || Promise.resolve()).then(() => chFill()).then(() => setTimeout(() => { if (CR === C0 && !C0.dead) chNext(); }, REDUCED ? 300 : 1100));
    }
    function chFinish() {
        const L = CR.L, newBest = CR.c > 0 && L > (CH.best || 0), newTop = CR.s > (CH.top || 0);
        CH.best = Math.max(CH.best || 0, L); CH.top = Math.max(CH.top || 0, CR.s);
        CH.runs = (CH.runs || []).concat([{ L, s: CR.s, c: CR.c, at: Date.now() }]).sort((a, b) => b.s - a.s).slice(0, 10); LSs('gs_ch', CH);
        CR.over = { newBest, newTop }; if (newBest || newTop) burst();
        try { if (CR.c >= 10) W.LRXP && W.LRXP.earn('grammar'); } catch (e) { }
        chPaint();
    }
    function chOver() {
        const o = CR.over;
        return '<div class="g-card g-res"><div class="g-chi big"><i class="fa-solid fa-trophy"></i></div><h2>' + (o.newBest ? 'New record: level ' + CR.L + '!' : 'You reached level ' + CR.L) + '</h2><p>' + CR.s + ' points · ' + plural(CR.c, 'correct answer') + (o.newTop && !o.newBest ? ' · new best score!' : '') + '</p>' +
            '<div class="g-chs"><div><small>Best level</small><b>' + CH.best + '</b></div><div><small>Best score</small><b>' + CH.top + '</b></div></div>' +
            '<div class="g-resb"><button type="button" class="gs-btn gs-pri" data-a="chplay"><i class="fa-solid fa-rotate-right"></i> Play again</button><button type="button" class="gs-btn" data-a="nbq"><i class="fa-solid fa-book-bookmark"></i> Fix my mistakes</button></div></div>';
    }

    /* ---------- Shorts: one topic per screen, swipe up for the next ---------- */
    let SHO = null, SIO = null;
    let SHR = null;
    function shStop() { if (SIO) { SIO.disconnect(); SIO = null; } if (SHR) { removeEventListener('resize', SHR); SHR = null; } }
    V.shorts = () => live(idx()).then((I) => {
        head('Shorts', 'One rule per screen');
        if (!SHO) { const r = seeded(+fmtD(new Date()).replace(/-/g, '')), mine = S.lv === 'all' ? [] : I.filter((t) => t.level === S.lv); SHO = sshuf(mine, r).concat(sshuf(I.filter((t) => mine.indexOf(t) < 0), r)).map((t) => t.id); }
        return SHO.map((id, i) => { const m = meta(id) || {}; return '<article class="g-sh" data-id="' + esc(id) + '" data-i="' + i + '" style="--c:' + cm(m.cat).c + '" aria-label="' + esc(m.title || '') + '"><div class="g-shin"><div class="g-shtop"><span class="g-tc"><i class="fa-solid ' + cm(m.cat).i + '"></i>' + esc(m.cat || '') + '</span>' + lvTag(m.level) + '<span class="g-shn">' + (i + 1) + ' / ' + SHO.length + '</span></div><h2>' + esc(m.title || '') + '</h2><div class="g-shbody"><div class="g-skel"><i></i><i></i></div></div></div>' + (i === 0 ? '<span class="g-shswipe" aria-hidden="true"><i class="fa-solid fa-chevron-up"></i>Swipe up</span>' : '') + '</article>'; }).join('');
    });
    A.shorts = () => {
        const m = $('#gs-main', EL); if (!m) return; shStop();
        const fit = () => { if (m.isConnected) m.style.setProperty('--shh', m.clientHeight + 'px'); }; fit(); SHR = fit; addEventListener('resize', fit);
        const load = (el) => { if (!el || el.dataset.ok) return; el.dataset.ok = '1'; topic(el.dataset.id).then((t) => { if (!el.isConnected) return; const b = el.querySelector('.g-shbody'); b.innerHTML = shBody(t, null); applyTr(); }).catch(() => { el.dataset.ok = ''; }); };
        const all = $$('.g-sh', m);
        if (!('IntersectionObserver' in W)) { all.slice(0, 4).forEach(load); return; }
        SIO = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const i = +e.target.dataset.i; for (let k = i; k < i + 3; k++) load(all[k]); if (e.intersectionRatio > .55 || (e.rootBounds && e.intersectionRect.height > e.rootBounds.height * .55)) { all.forEach((x) => x.classList.toggle('cur', x === e.target)); S.shid = e.target.dataset.id; stopSay(); } }), { root: m, threshold: [.01, .6] });
        const at = S.shid ? all.find((x) => x.dataset.id === S.shid) : null; if (at) { m.scrollTop = at.offsetTop; load(at); }
        all.forEach((el) => SIO.observe(el)); load(all[0]); load(all[1]);
    };
    function shBody(t, ans) {
        const q = t.quiz[1] || t.quiz[0], f0 = t.forms[0], ex = t.examples.pos[0];
        return '<div class="g-shtrick"><small><i class="fa-solid fa-wand-magic-sparkles"></i> The trick</small>' + X(t.video.mnemonic, 'g-shm', 'b') + '</div>' +
            '<div class="g-fx">' + fchips(f0.f) + '</div>' + sayLine(ex) +
            '<div class="g-shq" data-id="' + esc(t.id) + '">' + Xq(q.q, 'g-qq sm') + '<div class="g-opts sm">' + q.o.map((o, i) => optBtn(o, i, ans == null ? '' : i === q.a ? ' ok' : i === ans ? ' no' : ' dim', 'shopt', ans != null)).join('') + '</div>' + (ans != null ? X(q.why, 'g-shwhy') : '') + '</div>' +
            '<div class="g-shact"><button type="button" class="g-sha" data-a="shsay" data-id="' + esc(t.id) + '" aria-label="Listen"><i class="fa-solid fa-volume-high"></i><span>Listen</span></button>' +
            '<button type="button" class="g-sha" data-a="topic" data-id="' + esc(t.id) + '" data-t="video"><i class="fa-solid fa-circle-play"></i><span>Video</span></button>' +
            '<button type="button" class="g-sha" data-a="topic" data-id="' + esc(t.id) + '"><i class="fa-solid fa-book-open"></i><span>Lesson</span></button>' +
            '<button type="button" class="g-sha' + (FAV.has(t.id) ? ' on' : '') + '" data-a="shfav" data-id="' + esc(t.id) + '" aria-pressed="' + FAV.has(t.id) + '"><i class="fa-' + (FAV.has(t.id) ? 'solid' : 'regular') + ' fa-star"></i><span>Save</span></button></div>';
    }

    /* ---------- my progress ---------- */
    async function meSheet() {
        let I = []; try { I = await idx(); } catch (e) { }
        const acc = ST.qa ? Math.round(ST.ok / ST.qa * 100) : null, vids = I.filter((t) => pOf(t.id).v).length, stk = streak();
        sheet('<div class="g-shbg" data-a="shx"></div><div class="g-shp" role="dialog" aria-label="My progress"><i class="g-grab" aria-hidden="true"></i><div class="g-shh"><b>My progress</b><small>Kept on this device</small></div>' +
            '<div class="g-mes"><div><b>' + stk + '</b><small>day streak</small></div><div><b>' + I.filter((t) => mastered(t.id)).length + '</b><small>mastered</small></div><div><b>' + vids + '</b><small>videos watched</small></div><div><b>' + (acc == null ? '–' : acc + '%') + '</b><small>accuracy</small></div></div>' +
            '<div class="g-lvl">' + LVS.map((l) => { const ts = I.filter((t) => t.level === l), d = ts.filter((t) => mastered(t.id)).length; return '<div style="--c:' + LVC[l] + '"><b>' + l + '</b><span><i style="width:' + (ts.length ? d / ts.length * 100 : 0) + '%"></i></span><small>' + d + '/' + ts.length + '</small></div>'; }).join('') + '</div>' +
            '<div class="g-shrow"><span>Voice speed</span>' + seg(RATES.map((r) => [String(r), r + '×']), String(SP.rate), 'rate', 'Voice speed') + '</div>' +
            '<button type="button" class="gs-btn gs-wide" data-a="lang"><i class="fa-solid fa-language"></i> Translation language: ' + esc(LG(S.lang) ? LG(S.lang).n : 'English only') + '</button></div>');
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
        fetch(GB + 'v/' + encodeURIComponent(P0.t.id) + '.json?v=' + DV).then((r) => r.ok ? r.json() : null).then((j) => {
            if (VP !== P0 || P0.dead || P0.on || !EL || !$('#gsv', EL) || !j || !Array.isArray(j.c) || j.c.length !== P0.flat.length) return;
            const a = new Audio(); a.preload = 'auto'; a.src = GB + 'a/' + encodeURIComponent(P0.t.id) + '.mp3?v=' + DV;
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
    function vSeen() { if (!VP || !VP.t) return; const id = VP.t.id; if (!pOf(id).v) { P[id] = Object.assign({}, P[id], { v: 1 }); saveP(); studied(); } }
    function vEnd() { if (!VP) return; VP.on = false; VP.ended = true; vSeen(); cancelAnimationFrame(VP.raf); ppIcon(); vShow(VP.flat.length - 1, VP.dur); vCap(-1); const c = $('#gsv-cap', EL); if (c) c.hidden = true; const st = $('#gsv-stage', EL); if (st) st.classList.add('end'); vTime(VP.dur || 0); }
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
    function onInput(e) { if (e.target.id === 'gs-q') search(e.target.value); else if (e.target.id === 'g-gin' && EX) EX.val = e.target.value; }
    function onKeyIn(e) {
        if (e.target.id === 'gs-q' && e.key === 'Enter') { const f = $('#gs-res .g-row', EL); if (f) f.click(); }
        else if (e.target.id === 'g-gin' && e.key === 'Enter') { e.preventDefault(); exCheck(); }
    }
    let SRET = null;
    function sheet(html) { const s = $('#gs-sheet', EL); if (!s) return; if (html && s.hidden) SRET = D.activeElement; s.innerHTML = html; s.hidden = !html; if (!html && SRET) { const r = SRET; SRET = null; if (r.isConnected) try { r.focus({ preventScroll: true }); } catch (e) { } } if (html) { const b = s.querySelector('.on') || s.querySelector('button:not(.g-shbg)'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } } }
    function langSheet() {
        sheet('<div class="g-shbg" data-a="shx"></div><div class="g-shp" role="dialog" aria-label="Translation language"><i class="g-grab" aria-hidden="true"></i><div class="g-shh"><b>Translation language</b><small>Lessons stay in English. A translation appears under each part: lessons, examples, questions and explanations.</small></div><div class="g-langs">' +
            '<button type="button" class="' + (!S.lang ? 'on' : '') + '" data-a="setlang" data-l=""><b>🇬🇧</b><span>English only<small>No translation</small></span></button>' +
            LANGS.map((l) => '<button type="button" class="' + (S.lang === l.c ? 'on' : '') + '" data-a="setlang" data-l="' + l.c + '"><b>' + l.f + '</b><span>' + esc(l.nn) + '<small>' + l.n + '</small></span></button>').join('') + '</div></div>');
    }
    async function readLesson() {
        const t = VIEW && VIEW.a && await topic(VIEW.a.id); if (!t) return;
        const b = $('[data-a="read"]', EL);
        if (b && b.classList.contains('on')) { stopSay(); b.classList.remove('on'); b.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen'; $$('.g-par', EL).forEach((p) => p.classList.remove('cur')); return; }
        if (b) { b.classList.add('on'); b.innerHTML = '<i class="fa-solid fa-stop"></i> Stop'; }
        await sayAll(t.teacher, (i) => { $$('.g-par', EL).forEach((p) => p.classList.toggle('cur', +p.dataset.pi === i)); const p = $('.g-par[data-pi="' + i + '"]', EL); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); });
        if (b && b.isConnected) { b.classList.remove('on'); b.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen'; }
    }
    function openTab(t) {
        if (!VIEW || VIEW.v !== 'topic') return;
        stopSay(); vStop(); VIEW.a = { id: VIEW.a.id, tab: t };
        if (t === 'quiz' && QZ && (QZ.mode !== 'topic' || QZ.i >= QZ.list.length)) QZ = null;
        paint(false).then(() => { const tb = $('.g-tabs', EL), m = $('#gs-main', EL); if (tb && m) { const y = tb.offsetTop - 4; if (m.scrollTop > y || t !== 'lesson') m.scrollTop = Math.min(m.scrollTop, y) || y; } });
    }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL.contains(b)) return;
        const a = b.dataset.a;
        switch (a) {
            case 'back': back(); break;
            case 'retry': paint(); break;
            case 'tabv': if (VIEW && VIEW.v === b.dataset.v && !NAV.length) { const m = $('#gs-main', EL); if (m) m.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); } else go(b.dataset.v, {}, true); buzz(4); break;
            case 'lang': langSheet(); break;
            case 'me': meSheet(); break;
            case 'shx': sheet(''); break;
            case 'rate': SP.rate = +b.dataset.v; LSs('gs_rate', SP.rate); $$('[data-a="rate"]', EL).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); stopSay(); if (typeof VP !== 'undefined' && VP && VP.on) vPause(); say('This is the voice speed.', SP.rate); break;
            case 'setlang': S.lang = b.dataset.l; LSs('gs_lang', S.lang); flag(); sheet(''); if (VIEW && VIEW.v === 'topic' && VIEW.a.tab === 'video') vStop(); if (VIEW && (VIEW.v === 'run' || VIEW.v === 'ex' || VIEW.v === 'chrun')) { $$('.gs-tl,.gs-trw', EL).forEach((x) => { if (x.classList.contains('gs-tl')) x.remove(); else x.classList.remove('gs-trw'); }); applyTr(); } else paint(); if (S.lang) toast('Translation: ' + LG(S.lang).n); break;
            case 'lv': S.lv = b.dataset.v; LSs('gs_lv', S.lv); SHO = null; paint(); break;
            case 'qclear': { const i = $('#gs-q', EL); if (i) { i.value = ''; i.focus(); } search(''); break; }
            case 'cat': go('cat', { c: b.dataset.c }); break;
            case 'list': go('list', { k: b.dataset.k }); break;
            case 'topic': { const tab = b.dataset.t || 'lesson'; if (b.dataset.r && VIEW && VIEW.v === 'topic') { stopSay(); vStop(); VIEW = { v: 'topic', a: { id: b.dataset.id, tab } }; paint(true); } else go('topic', { id: b.dataset.id, tab }); break; }
            case 'tab': openTab(b.dataset.t); break;
            case 'fav': { const id = VIEW.a.id; if (FAV.has(id)) FAV.delete(id); else FAV.add(id); LSs('gs_fav', Array.from(FAV)); b.classList.toggle('on', FAV.has(id)); b.setAttribute('aria-pressed', FAV.has(id)); b.innerHTML = '<i class="fa-' + (FAV.has(id) ? 'solid' : 'regular') + ' fa-star"></i>'; toast(FAV.has(id) ? 'Saved to your topics' : 'Removed from saved'); buzz(); break; }
            case 'say': stopSay(); say(b.dataset.s, SP.rate); buzz(4); break;
            case 'read': readLesson(); break;
            case 'readex': topic(VIEW.a.id).then((t) => { const f = VIEW.a.ex || 'all', E = t.examples; const l = f === 'all' ? E.pos.concat(E.neg, E.q) : E[f]; sayAll(l, (i) => { $$('.g-exr', EL).forEach((r, k) => r.classList.toggle('cur', k === i)); }); }); break;
            case 'mini': { const o = +b.dataset.o; topic(VIEW.a.id).then((t) => { const c = $('#gs-chk', EL); if (!c) return; c.innerHTML = miniQ(t, o); applyTr(); answered(o === t.quiz[0].a); buzz(o === t.quiz[0].a ? 10 : [30, 40, 30]); }); break; }
            case 'exf': VIEW.a.ex = b.dataset.v; topic(VIEW.a.id).then((t) => { const p = EL && $('#gs-pane', EL); if (!p || !VIEW || VIEW.v !== 'topic') return; p.innerHTML = T.examples(t, VIEW.a); applyTr(); }); break;
            case 'qopt': {
                if (!QZ || QZ.ans != null) break; const q = QZ.list[QZ.i], i = +b.dataset.o; QZ.ans = i;
                const good = q.o[i].ok; q.res = good ? 1 : 0; answered(good);
                if (good) { QZ.ok++; buzz(10); if (QZ.mode === 'nb') nbDel(q); } else { QZ.wrong.push(q); buzz([30, 40, 30]); if (QZ.mode !== 'nb') nbAdd(q); }
                qPaint();
                if (QZ.exam) { const Q0 = QZ; setTimeout(() => { if (QZ !== Q0 || !EL || QZ.i >= QZ.list.length) return; QZ.i++; QZ.ans = null; if (QZ.i >= QZ.list.length) qDone(); qPaint(); }, REDUCED ? 120 : 380); }
                break;
            }
            case 'qnext': if (!QZ) break; QZ.i++; QZ.ans = null; if (QZ.i >= QZ.list.length) qDone(); qPaint(); { const m = $('#gs-main', EL), c = $('#gs-qz,#gs-qx', EL); if (m && c) { const y = c.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 70; if (m.scrollTop > y) m.scrollTop = Math.max(0, y); } } break;
            case 'qretry': if (!QZ) break; if (QZ.mode === 'topic') { QZ = null; paint(false); } else { const full = QZ.full || QZ.list, ex = QZ.full ? !!QZ.wasExam : !!QZ.exam; QZ = Object.assign({}, QZ, { retry: 0, full: null, exam: ex, list: makeQ(shuffle(full.map(unQ))), i: 0, ok: 0, wrong: [], ans: null, end: ex ? Date.now() + full.length * 40000 : 0 }); if (VIEW && VIEW.v === 'run') VIEW.a.qz = QZ; qPaint(); } break;
            case 'qretrywrong': if (!QZ) break; QZ = Object.assign({}, QZ, { retry: 1, full: QZ.full || QZ.list, wasExam: QZ.full ? QZ.wasExam : QZ.exam, exam: false, end: 0, list: makeQ(QZ.wrong.map(unQ)), i: 0, ok: 0, wrong: [], ans: null }); if (VIEW && VIEW.v === 'run') VIEW.a.qz = QZ; qPaint(); break;
            case 'test': go('test', {}); break;
            case 'tset': { const k = b.dataset.k; VIEW.a[k] = k === 'n' ? +b.dataset.v : b.dataset.v; paint(false); break; }
            case 'tstart': startMix(); break;
            case 'tl': S.tl = b.dataset.v; LSs('gs_tl', S.tl); paint(false); break;
            case 'exam': S.exam = !S.exam; LSs('gs_exam', S.exam); b.classList.toggle('on', S.exam); b.setAttribute('aria-checked', S.exam); buzz(6); break;
            case 'set': if (b.classList.contains('busy') || b.disabled) break; { const rep = VIEW.v === 'run'; if (rep) b.disabled = true; startSet(b.dataset.l, +b.dataset.k, rep).finally(() => { if (b.isConnected) b.disabled = false; }); } break;
            case 'nbq': startNb(); break;
            case 'pl': S.pl = b.dataset.v; LSs('gs_pl', S.pl); paint(false); break;
            case 'exs': { const id = b.dataset.id || ''; b.disabled = true; startEx(b.dataset.m, id).catch(() => toast('Could not load the tasks. Check your connection.')).finally(() => { if (b.isConnected) b.disabled = false; }); break; }
            case 'exchk': exCheck(); break;
            case 'exnext': if (!EX) break; EX.i++; EX.st = null; EX.val = ''; EX.hint = false; exPaint(); { const m = $('#gs-main', EL); if (m) m.scrollTop = 0; } break;
            case 'exhint': if (!EX) break; EX.hint = true; { const i = $('#g-gin', EL); if (i) EX.val = i.value; } exPaint(); break;
            case 'exopt': { const i = $('#g-gin', EL); if (i) { i.value = b.dataset.v; EX.val = b.dataset.v; i.focus(); } break; }
            case 'extile': { const it = EX && EX.items[EX.i]; if (!it || EX.st) break; const k = +b.dataset.i; it.got.push(it.pool[k]); it.pool.splice(k, 1); buzz(4); exPaint(); break; }
            case 'exun': { const it = EX && EX.items[EX.i]; if (!it || EX.st) break; const k = +b.dataset.i; it.pool.push(it.got[k]); it.got.splice(k, 1); exPaint(); break; }
            case 'exfix': { const it = EX && EX.items[EX.i]; if (!it || EX.st) break; exMark((b.dataset.v === '1') === it.ok); break; }
            case 'exagain': if (!EX || b.disabled) break; { const m = EX.mode, id = EX.tid; b.disabled = true; startEx(m, id, { replace: true }).catch(() => toast('Could not load the tasks. Check your connection.')).finally(() => { if (b.isConnected) b.disabled = false; }); } break;
            case 'exretryw': if (!EX) break; EX = Object.assign({}, EX, { retry: 1, items: EX.wrong.map((x) => { const y = Object.assign({}, x, { res: null }); if (y.k === 'build') { y.pool = shuffle(y.s.split(/\s+/)).map((t, i) => ({ t, i })); y.got = []; } return y; }), i: 0, ok: 0, wrong: [], st: null, val: '', hint: false }); if (VIEW && VIEW.v === 'ex') VIEW.a.ex = EX; exPaint(); break;
            case 'chplay': chStart(); break;
            case 'chopt': chAnswer(+b.dataset.o); break;
            case 'chnext': chGo(); break;
            case 'shsay': topic(b.dataset.id).then((t) => { stopSay(); sayAll([t.title + '.', t.video.mnemonic, t.examples.pos[0]]); }); buzz(4); break;
            case 'shopt': { const box = b.closest('.g-sh'), id = box && box.dataset.id; if (!id) break; const o = +b.dataset.o; topic(id).then((t) => { const body = box.querySelector('.g-shbody'); if (!body) return; body.innerHTML = shBody(t, o); applyTr(); const q = t.quiz[1] || t.quiz[0]; answered(o === q.a); buzz(o === q.a ? 10 : [30, 40, 30]); }); break; }
            case 'shfav': { const id = b.dataset.id; if (FAV.has(id)) FAV.delete(id); else FAV.add(id); LSs('gs_fav', Array.from(FAV)); const on = FAV.has(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('i').className = 'fa-' + (on ? 'solid' : 'regular') + ' fa-star'; buzz(); break; }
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
#gs{--bg:#0a0d13;--s1:#121722;--s2:#1a2130;--s3:#252e40;--hl:rgba(255,255,255,.075);--hl2:rgba(255,255,255,.13);--tx:#f2f5fb;--mu:#93a0b8;--mint:#3ee6b4;--mintd:#0b3b2e;--sky:#6cb6ff;--cor:#ff6b6b;--amb:#ffc145;--lil:#b49cff;--spr:cubic-bezier(.3,1.65,.5,1);--ease:cubic-bezier(.2,.8,.2,1);
position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;color:var(--tx);background:var(--bg);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased;opacity:0;transform:scale(.985);transition:opacity .28s ease,transform .4s var(--ease);-webkit-tap-highlight-color:transparent}
#gs.on{opacity:1;transform:none}
#gs *{box-sizing:border-box}
:where(#gs) button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
:where(#gs) button{touch-action:manipulation;transition-property:scale,transform,background-color,border-color,box-shadow,color,opacity;transition-duration:.55s,.55s,.2s,.2s,.25s,.2s,.2s;transition-timing-function:var(--spr),var(--spr),ease,ease,ease,ease,ease}
#gs button.pz:not(:disabled){scale:.94;transition-duration:.12s,.12s,.2s,.2s,.25s,.2s,.2s;transition-timing-function:ease-out}
#gs button:disabled{cursor:default}
#gs button:focus-visible,#gs input:focus-visible{outline:3px solid rgba(62,230,180,.75);outline-offset:2px}
.g-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(90% 60% at 0% -10%,rgba(62,230,180,.13),transparent 60%),radial-gradient(80% 60% at 110% 0%,rgba(108,182,255,.12),transparent 60%),radial-gradient(70% 50% at 50% 120%,rgba(180,156,255,.1),transparent 60%),var(--bg)}
.g-bg i{position:absolute;border-radius:50%;filter:blur(70px);opacity:.18;animation:gDrift 26s ease-in-out infinite alternate}
.g-bg i:nth-child(1){width:42vmax;height:42vmax;left:-16vmax;top:-20vmax;background:#1fbf91}
.g-bg i:nth-child(2){width:34vmax;height:34vmax;right:-14vmax;top:30vh;background:#2f6fd6;animation-delay:-9s}
.g-bg i:nth-child(3){width:30vmax;height:30vmax;left:30vw;bottom:-20vmax;background:#7c5cff;opacity:.12;animation-delay:-17s}
@keyframes gDrift{to{transform:translate(6vmax,5vmax) scale(1.12)}}
/* top bar: transparent, turns to glass when the page scrolls */
.g-top{position:relative;z-index:5;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;border-bottom:1px solid transparent;transition:background-color .25s,border-color .25s,backdrop-filter .25s}
.g-top.sc,.g-top.fx{background:rgba(12,15,22,.72);backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);border-bottom-color:var(--hl)}
.g-ib{width:40px;height:40px;border-radius:50%!important;display:grid;place-items:center;background:rgba(255,255,255,.08)!important;border:1px solid var(--hl)!important;flex:none;font-size:15px}
.g-tt{min-width:0;flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;opacity:0;transform:translateY(6px);transition:opacity .22s,transform .35s var(--spr)}
.g-top.sc .g-tt,.g-top.fx .g-tt{opacity:1;transform:none}
.g-tt b{font-size:16px;font-weight:700;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g-tt span{font-size:11.5px;color:var(--mu);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g-lang{display:flex;align-items:center;gap:6px;height:40px;padding:0 12px!important;border-radius:999px!important;background:rgba(255,255,255,.08)!important;border:1px solid var(--hl)!important;font-size:13px;font-weight:650;flex:none;max-width:40%}
.g-lang #gs-flag{display:flex;align-items:center;gap:6px;min-width:0}
.g-lang #gs-flag span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g-lang>i{font-size:9px;opacity:.6}
@media(max-width:380px){.g-lang #gs-flag span{display:none}}
.g-main:focus{outline:none}
.g-main{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}
.g-main::-webkit-scrollbar{display:none}
.gs-wrap{max-width:780px;margin:0 auto;padding:4px 16px calc(env(safe-area-inset-bottom,0px) + 112px);animation:gIn .42s var(--ease) both}
#gs.nobar .gs-wrap{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 110px)}
@keyframes gIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
/* large title, like iOS */
.g-lt{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:6px 2px 18px}
.g-lt h1{margin:0;font-size:clamp(30px,8.4vw,40px);line-height:1.05;font-weight:800;letter-spacing:-.035em;text-wrap:balance}
.g-lt p{margin:6px 0 0;color:var(--mu);font-size:14.5px;line-height:1.45;text-wrap:pretty}
.g-ltring{position:relative;display:grid;place-items:center;flex:none}
.g-ltring i{position:absolute;color:var(--c);font-size:18px}
.g-h2{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:26px 2px 10px;font-size:20px;font-weight:750;letter-spacing:-.02em}
.g-h2n{font-size:13px;font-weight:650;color:var(--mu);font-variant-numeric:tabular-nums}
.g-link{display:inline-flex;align-items:center;gap:6px;color:var(--mint)!important;font-weight:650;font-size:14px;padding:6px 2px!important}
.g-link i{font-size:11px}
.g-muted{color:var(--mu);font-size:13.5px}
.g-lead{color:var(--mu);font-size:14.5px;line-height:1.5;margin:4px 2px 14px}
/* buttons */
.gs-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:12px 18px!important;border-radius:16px!important;background:var(--s2)!important;border:1px solid var(--hl)!important;font-weight:700;font-size:15px;letter-spacing:-.01em}
.gs-btn:disabled{opacity:.5}
.gs-pri{background:linear-gradient(180deg,#5af0c3,#2fd6a3)!important;color:#05261c!important;border-color:rgba(255,255,255,.25)!important;box-shadow:0 12px 26px -12px rgba(62,230,180,.75),inset 0 1px 0 rgba(255,255,255,.45)}
.gs-sm{min-height:36px;padding:6px 13px!important;font-size:13px;border-radius:999px!important}
.gs-sm.on{background:var(--cor)!important;color:#fff!important}
.gs-wide{width:100%;margin-top:14px}
.g-fabw{position:sticky;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;justify-content:flex-end;margin-top:16px;z-index:3;pointer-events:none}
.g-fab{pointer-events:auto;display:inline-flex;align-items:center;gap:10px;height:54px;padding:0 24px!important;border-radius:999px!important;background:linear-gradient(180deg,#5af0c3,#2fd6a3)!important;color:#05261c!important;font-weight:800;font-size:15.5px;box-shadow:0 16px 34px -12px rgba(62,230,180,.8),0 2px 0 rgba(255,255,255,.35) inset;animation:gPop .5s var(--spr) both}
.g-fab:disabled{background:var(--s3)!important;color:var(--mu)!important;box-shadow:none}
@keyframes gPop{from{opacity:0;transform:scale(.7) translateY(12px)}}
/* bottom tab bar with a sliding lens */
.g-bar{position:absolute;z-index:6;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);width:min(calc(100% - 24px),520px);transform:translateX(-50%);display:grid;grid-template-columns:repeat(5,1fr);padding:6px;border-radius:28px;background:rgba(16,20,30,.9);backdrop-filter:blur(26px) saturate(180%);-webkit-backdrop-filter:blur(26px) saturate(180%);border:1px solid var(--hl2);box-shadow:0 20px 44px -14px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .45s var(--spr),opacity .25s}
#gs.nobar .g-bar{transform:translate(-50%,140%);opacity:0;pointer-events:none}
.g-bar button{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:54px;border-radius:22px!important;color:#8f9ab0;font-size:10.5px;font-weight:650}
.g-bar button i{font-size:18px}
.g-bar button.on{color:var(--mint)}
.g-bar button.on i{animation:gBob .5s var(--spr)}
@keyframes gBob{40%{transform:translateY(-3px) scale(1.15)}}
.g-lens{position:absolute;z-index:0;left:6px;top:6px;height:54px;width:calc((100% - 12px)/5);border-radius:22px;background:rgba(62,230,180,.13);border:1px solid rgba(62,230,180,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);transition:transform .55s var(--spr)}
/* search, chips, segmented control, switch */
.g-search{position:relative;margin:18px 0 12px}
.g-search>i{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:var(--mu);font-size:14px}
.g-search input{box-shadow:none!important;width:100%;height:46px;border-radius:14px;padding:0 44px 0 40px;background:rgba(118,128,150,.16);border:1px solid transparent;color:var(--tx);font:inherit;font-size:16px;outline:none;-webkit-appearance:none;appearance:none;transition:background-color .2s,border-color .2s}
.g-search input::placeholder{color:#7f8aa1}
.g-search input:focus{border-color:rgba(62,230,180,.55);background:rgba(118,128,150,.22)}
.g-search input::-webkit-search-cancel-button{display:none}
.g-x0{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%!important;display:grid;place-items:center;color:var(--mu)}
.g-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;margin:0 -16px 6px;padding-left:16px;padding-right:16px}
.g-chips::-webkit-scrollbar{display:none}
.g-chips.wrap{flex-wrap:wrap;overflow:visible;margin:0 0 6px;padding:0}
.g-chip{flex:none;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px!important;border-radius:999px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;font-size:13.5px;font-weight:650;white-space:nowrap}
.g-chip i{width:8px;height:8px;border-radius:50%;background:var(--c,var(--mint))}
.g-chip small{color:var(--mu);font-weight:550}
.g-chip.on{background:var(--tx)!important;color:#0a0d13!important;border-color:transparent!important}
.g-chip.on small{color:#4b5568}
.g-segc{display:flex;gap:2px;padding:3px;border-radius:13px;background:rgba(118,128,150,.16);overflow-x:auto;scrollbar-width:none;margin-bottom:14px}
.g-segc::-webkit-scrollbar{display:none}
.g-segc button{flex:1 0 auto;min-width:52px;height:34px;padding:0 12px!important;border-radius:10px!important;font-size:13.5px;font-weight:650;color:#c3cad8;white-space:nowrap}
.g-segc button.on{background:var(--s3)!important;color:#fff;box-shadow:0 3px 10px -2px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08)}
.g-sw{position:relative;flex:none;width:52px;height:32px;border-radius:999px!important;background:rgba(118,128,150,.3)!important}
.g-sw i{position:absolute;left:2px;top:2px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.35);transition:transform .45s var(--spr)}
.g-sw.on{background:var(--mint)!important}
.g-sw.on i{transform:translateX(20px)}
/* surfaces */
.g-card{position:relative;padding:16px;border-radius:22px;background:var(--s1);border:1px solid var(--hl);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.g-card+.g-card{margin-top:10px}
.g-list{border-radius:20px;background:var(--s1);border:1px solid var(--hl);overflow:hidden}
.g-row{position:relative;width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px!important;text-align:left;border-radius:0!important}
.g-row+.g-row::before,.g-run+.g-run::before{content:"";position:absolute;left:64px;right:0;top:0;height:1px;background:var(--hl)}
.g-row.pz:not(:disabled){scale:1!important;background:rgba(255,255,255,.05)!important}
.g-ri{width:38px;height:38px;flex:none;border-radius:11px;display:grid;place-items:center;font-size:16px;color:var(--c);background:color-mix(in srgb,var(--c) 17%,transparent)}
.g-rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.g-rt b{font-size:15.5px;font-weight:650;letter-spacing:-.01em;line-height:1.3}
.g-rt small{color:var(--mu);font-size:12.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.g-rr{display:flex;align-items:center;gap:8px;flex:none}
.g-chev{color:#5d6880;font-size:12px}
.gs-lv{display:inline-grid;place-items:center;min-width:30px;height:22px;padding:0 6px;border-radius:7px;font-size:11px;font-weight:800;letter-spacing:.02em;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
.g-mini{position:relative;display:grid;place-items:center;flex:none}
.g-mini em{position:absolute;font-style:normal;font-size:9.5px;font-weight:800;font-variant-numeric:tabular-nums}
.g-seen{color:#5d6880;font-size:12px}
.g-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:46px 20px}
.g-empty.sm{padding:26px 16px;border-radius:20px;background:var(--s1);border:1px solid var(--hl)}
.g-empty span{width:64px;height:64px;border-radius:22px;display:grid;place-items:center;font-size:26px;color:var(--mint);background:rgba(62,230,180,.1);margin-bottom:6px}
.g-empty b{font-size:18px}
.g-empty p{margin:0 0 8px;color:var(--mu);max-width:340px;line-height:1.5}
.g-skel{display:grid;gap:10px;padding-top:10px}
.g-skel i{display:block;height:84px;border-radius:20px;background:linear-gradient(90deg,var(--s1),var(--s2),var(--s1));background-size:200% 100%;animation:gSk 1.2s linear infinite}
.g-skel i:first-child{height:150px}
@keyframes gSk{to{background-position:-200% 0}}
/* Learn */
.g-upnext{position:relative;padding:18px;border-radius:26px;background:linear-gradient(var(--s1),var(--s1)) padding-box,linear-gradient(135deg,rgba(62,230,180,.7),rgba(108,182,255,.35) 45%,rgba(180,156,255,.5)) border-box;border:1.5px solid transparent;overflow:hidden;box-shadow:0 26px 50px -30px rgba(62,230,180,.55)}
.g-upnext::before{content:"";position:absolute;right:-70px;top:-80px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 35%,transparent),transparent 70%);pointer-events:none}
.g-unh{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative}
.g-eyb{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--mint)}
.g-upnext h3{position:relative;margin:10px 0 4px;font-size:23px;line-height:1.2;font-weight:800;letter-spacing:-.025em;text-wrap:balance}
.g-upnext>p{position:relative;margin:0;color:var(--mu);font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.g-unb{position:relative;display:flex;gap:8px;margin-top:14px}
.g-unb .gs-pri{flex:1}
.g-steps{position:relative;display:flex;align-items:center;margin-top:14px}
.g-steps u{flex:1;height:2px;min-width:6px;margin:0 2px;background:var(--hl2);border-radius:2px}
.g-step{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px!important;border-radius:999px!important;background:rgba(255,255,255,.06)!important;border:1px solid var(--hl)!important;font-size:12px;font-weight:650;color:#b7c0d1;white-space:nowrap}
.g-step i{font-size:11px}
.g-step.ok{background:rgba(62,230,180,.14)!important;border-color:rgba(62,230,180,.4)!important;color:#bff7e5}
.g-step.nx{border-color:var(--sky)!important;color:#fff;box-shadow:0 0 0 3px rgba(108,182,255,.15)}
@media(max-width:400px){.g-step span{display:none}.g-step{width:34px;justify-content:center;padding:0!important}}
.g-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.g-stat{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;border-radius:20px;background:var(--s1);border:1px solid var(--hl)}
.g-stat small{color:var(--mu);font-size:11.5px;line-height:1.3}
.g-sr{position:relative;display:grid;place-items:center}
.g-sr b{position:absolute;font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
.g-si{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.g-sn{font-size:22px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1}
.g-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 0}
.g-q1{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px!important;border-radius:20px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;text-align:left}
.g-q1 i{color:var(--c);font-size:17px;margin-bottom:6px}
.g-q1 b{font-size:14px}
.g-q1 small{color:var(--mu);font-size:12px}
.g-cats{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(min-width:640px){.g-cats{grid-template-columns:repeat(3,1fr)}}
.g-tilecat{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px!important;border-radius:22px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;text-align:left;min-height:132px;overflow:hidden}
.g-tilecat::after{content:"";position:absolute;right:-30px;bottom:-40px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 22%,transparent),transparent 70%);pointer-events:none}
.g-ci{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font-size:17px;color:#0a0d13;background:var(--c);box-shadow:0 8px 18px -8px var(--c);margin-bottom:auto}
.g-tilecat b{font-size:15px;line-height:1.25;letter-spacing:-.01em;margin-top:12px}
.g-tilecat small{color:var(--mu);font-size:12px}
.g-cb{display:block;width:100%;height:4px;border-radius:4px;background:var(--hl);margin-top:6px;overflow:hidden}
.g-cb i{display:block;height:100%;background:var(--c);border-radius:4px}
/* topic */
.g-thero{padding:4px 2px 4px}
.g-tm{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.g-tc{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:7px;font-size:12px;font-weight:650;color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent)}
.g-fav{margin-left:auto;width:40px;height:40px;border-radius:50%!important;display:grid;place-items:center;background:rgba(255,255,255,.07)!important;border:1px solid var(--hl)!important;color:#c3cad8}
.g-fav.on{color:var(--amb);background:rgba(255,193,69,.14)!important;border-color:rgba(255,193,69,.4)!important}
.g-thero h1{margin:12px 0 6px;font-size:clamp(28px,7.6vw,38px);line-height:1.08;font-weight:800;letter-spacing:-.035em;text-wrap:balance}
.g-sum{margin:0;color:#c6cddb;font-size:15px;line-height:1.55}
.g-poster{position:relative;width:100%;display:flex;align-items:center;gap:14px;margin-top:16px;padding:16px!important;border-radius:24px!important;text-align:left;overflow:hidden;background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--c) 40%,#0b0f18),#0d121c 70%)!important;border:1px solid var(--hl2)!important;box-shadow:0 22px 44px -26px color-mix(in srgb,var(--c) 70%,transparent)}
.g-pp{position:relative;z-index:1;width:58px;height:58px;flex:none;border-radius:50%;display:grid;place-items:center;background:#fff;color:#0a0d13;font-size:19px;box-shadow:0 10px 26px -8px rgba(0,0,0,.6),0 0 0 8px rgba(255,255,255,.1)}
.g-pp i{margin-left:3px}
.g-poster:hover .g-pp{transform:scale(1.05)}
.g-pt{position:relative;z-index:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.g-pt small{font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.g-pt b{font-size:16.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g-pt em{font-style:normal;font-size:12.5px;color:rgba(255,255,255,.65)}
.g-pw{position:absolute;right:-20px;top:-30px;width:160px;height:160px;border-radius:50%;border:22px solid rgba(255,255,255,.05);pointer-events:none}
.g-tabs{position:sticky;top:0;z-index:4;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:16px -16px 14px;padding:8px 16px;background:none}
.g-tabs::-webkit-scrollbar{display:none}
.g-tabs button{flex:none;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px!important;border-radius:999px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;font-size:13.5px;font-weight:650;color:#c3cad8}
.g-tabs button i{font-size:12px}
.g-tabs button.on{background:var(--tx)!important;color:#0a0d13;border-color:transparent!important}
@media(min-width:760px){.g-tabs{flex-wrap:wrap;overflow:visible}}
.g-pane{animation:gIn .35s var(--ease) both}
.g-key{display:grid;gap:10px}
@media(min-width:680px){.g-key{grid-template-columns:1.3fr 1fr}}
.g-key .g-card+.g-card{margin-top:0}
.g-key small,.g-shtrick small{display:flex;align-items:center;gap:7px;color:var(--mu);font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;margin-bottom:10px}
.g-key small i{color:var(--c)}
.g-km{background:linear-gradient(150deg,color-mix(in srgb,var(--c) 22%,var(--s1)),var(--s1))}
.g-kmt{display:block;font-size:18px;line-height:1.4;font-weight:750;letter-spacing:-.01em}
.g-fx{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:10px}
.g-fc{display:inline-block;padding:7px 11px;border-radius:10px;background:var(--s2);border:1px solid var(--hl2);font-size:14px;font-weight:650;line-height:1.3}
.g-fc:first-child{background:color-mix(in srgb,var(--c,var(--mint)) 18%,var(--s2));border-color:color-mix(in srgb,var(--c,var(--mint)) 40%,transparent)}
.g-plus{font-style:normal;color:var(--mu);font-weight:800}
.g-sig{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}
.g-sig span{padding:6px 11px;border-radius:999px;background:rgba(108,182,255,.1);border:1px solid rgba(108,182,255,.25);color:#cfe5ff;font-size:13px;font-weight:600}
.g-ex{display:flex;align-items:flex-start;gap:10px;line-height:1.45}
.g-ext{flex:1;min-width:0;font-size:15px;padding-top:6px}
.g-say{width:34px;height:34px;flex:none;border-radius:50%!important;display:grid;place-items:center;background:rgba(62,230,180,.12)!important;color:var(--mint);font-size:13px}
.g-teach{margin-top:12px}
.g-teacher{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.g-teacher>div{flex:1;display:flex;flex-direction:column}
.g-teacher small{color:var(--mu);font-size:12px}
.g-av{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,var(--mint),var(--sky));color:#05261c;font-size:17px}
.g-par{font-size:15.5px;line-height:1.7;color:#dfe4ee;margin:10px 0;padding:2px 0 2px 12px;border-left:3px solid transparent;border-radius:2px;transition:border-color .2s,background-color .2s}
.g-par.cur{border-left-color:var(--mint);background:rgba(62,230,180,.06)}
.g-uses{display:grid;gap:10px}
.g-use{display:flex;gap:12px;padding:14px;border-radius:20px;background:var(--s1);border:1px solid var(--hl)}
.g-use>div{flex:1;min-width:0}
.g-n{width:28px;height:28px;flex:none;border-radius:9px;display:grid;place-items:center;background:var(--s3);font-size:13px;font-weight:800;color:var(--c)}
.g-ut{display:block;font-size:15.5px;margin-bottom:3px}
.g-ud{margin:0 0 8px;color:var(--mu);font-size:14px;line-height:1.5}
.g-cmpab{display:grid;gap:10px}
@media(min-width:600px){.g-cmpab{grid-template-columns:1fr 1fr}}
.g-cmpab>div{padding:10px;border-radius:14px;background:var(--s2)}
.g-cmpab small{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;background:var(--s3);font-size:11px;font-weight:800;margin-bottom:4px}
.g-cmpn{margin:10px 0 0;color:#c6cddb;font-size:14px;line-height:1.5}
.g-tip{display:flex;gap:10px;align-items:flex-start;padding:8px 0;font-size:14.5px;line-height:1.55}
.g-tip+.g-tip{border-top:1px solid var(--hl)}
.g-tip>i{color:var(--amb);margin-top:4px}
.g-trap{padding:8px 0}
.g-trap+.g-trap{border-top:1px solid var(--hl)}
.g-w,.g-r{display:flex;align-items:flex-start;gap:9px;font-size:15px;line-height:1.45;padding:3px 0}
.g-w i{color:var(--cor);margin-top:4px;font-size:13px}
.g-w s{color:#ffb3b3;text-decoration-color:rgba(255,107,107,.7)}
.g-r i{color:var(--mint);margin-top:4px;font-size:13px}
.g-r>span{flex:1}
.g-mks{display:grid;gap:10px}
.g-mks .g-card+.g-card{margin-top:0}
.g-mk{padding-top:14px}
.g-mkn{position:absolute;right:14px;top:12px;font-size:12px;font-weight:800;color:#5d6880;font-variant-numeric:tabular-nums}
.g-mky{margin:6px 0 0;color:var(--mu);font-size:13.5px;line-height:1.5}
.g-forms{display:grid;gap:10px}
.g-forms .g-card+.g-card{margin-top:0}
.g-form{border-left:3px solid var(--k)!important}
.g-fk{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.g-fk span{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:color-mix(in srgb,var(--k) 18%,transparent);color:var(--k);font-size:12px}
.g-tw{overflow-x:auto;border-radius:18px;border:1px solid var(--hl);background:var(--s1)}
.g-tbl{width:100%;border-collapse:collapse;font-size:14px}
.g-tbl th,.g-tbl td{padding:11px 13px;text-align:left;border-bottom:1px solid var(--hl);vertical-align:top}
.g-tbl thead th{background:var(--s2);font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--mu)}
.g-tbl tbody th{color:var(--mint);font-weight:700}
.g-tbl tr:last-child>*{border-bottom:0}
.g-exs{margin-bottom:4px}
.g-exr{position:relative;display:flex;align-items:flex-start;gap:10px;padding:11px 14px}
.g-exr+.g-exr::before{content:"";position:absolute;left:52px;right:0;top:0;height:1px;background:var(--hl)}
.g-exr .g-ex{flex:1}
.g-exr.cur{background:rgba(62,230,180,.07)}
.g-exk{width:26px;height:26px;margin-top:4px;flex:none;border-radius:8px;display:grid;place-items:center;font-weight:900;color:var(--k);background:color-mix(in srgb,var(--k) 15%,transparent)}
.g-exn{font-size:11px;color:#5d6880;margin-top:9px;font-variant-numeric:tabular-nums}
.g-np{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px}
.g-npb{display:flex;align-items:center;gap:10px;padding:14px!important;border-radius:20px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;text-align:left;font-size:14px;font-weight:650;min-width:0}
.g-npb span{display:flex;flex-direction:column;min-width:0;overflow:hidden}
.g-npb small{color:var(--mu);font-size:11.5px;font-weight:600}
.g-npb.nx{justify-content:flex-end;text-align:right;grid-column:2}
.g-nextstep{margin-top:8px}
/* practice modes */
.g-modes{display:grid;gap:10px}
.g-modes.big{grid-template-columns:1fr}
@media(min-width:640px){.g-modes.big{grid-template-columns:1fr 1fr}}
.g-mode{display:flex;align-items:center;gap:14px;padding:16px!important;border-radius:22px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;text-align:left;width:100%}
.g-mode:disabled{opacity:.45}
.g-mi{width:48px;height:48px;flex:none;border-radius:15px;display:grid;place-items:center;font-size:19px;color:#0a0d13;background:var(--c);box-shadow:0 10px 20px -10px var(--c)}
.g-mt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.g-mt b{font-size:16px}
.g-mt small{color:var(--mu);font-size:13px}
/* quiz + exercise runner */
.g-runw{padding-top:12px;max-width:680px}
.g-qhead{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-bottom:10px}
.g-qhead small{display:block;color:var(--mint);font-size:12px;font-weight:750;letter-spacing:.02em;margin-bottom:3px}
.g-qhead>div>b{font-size:22px;font-weight:800;letter-spacing:-.02em}
.g-qhead em{font-style:normal;color:var(--mint);font-variant-numeric:tabular-nums}
.g-qsc{display:flex;gap:6px}
.g-qsc span{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 10px;border-radius:999px;font-size:13px;font-weight:750;font-variant-numeric:tabular-nums}
.g-qsc .ok{background:rgba(62,230,180,.13);color:var(--mint)}
.g-qsc .no{background:rgba(255,107,107,.13);color:var(--cor)}
.g-timer{height:34px;padding:0 13px;border-radius:999px;display:inline-grid;place-items:center;background:rgba(180,156,255,.14);color:var(--lil);font-weight:800;font-variant-numeric:tabular-nums}
.g-timer.low{background:rgba(255,107,107,.16);color:var(--cor);animation:gPulse 1s ease infinite}
@keyframes gPulse{50%{transform:scale(1.06)}}
.g-dots{display:flex;gap:4px;margin-bottom:14px}
.g-dots i{flex:1;height:5px;border-radius:4px;background:var(--hl2);transition:background-color .25s}
.g-dots i.ok{background:var(--mint)}
.g-dots i.no{background:var(--cor)}
.g-dots i.done{background:var(--lil)}
.g-dots i.cur{background:#fff;animation:gGrow .5s var(--spr)}
@keyframes gGrow{from{transform:scaleY(.2)}}
.g-qcard{position:relative;padding:18px;border-radius:24px;background:linear-gradient(160deg,var(--s2),var(--s1));border:1px solid var(--hl);margin-bottom:12px;animation:gCard .5s var(--spr) both}
@keyframes gCard{from{opacity:0;transform:translateY(16px) scale(.97)}}
.g-qcard.ok{border-color:rgba(62,230,180,.55);box-shadow:0 0 0 4px rgba(62,230,180,.1)}
.g-qcard.no{border-color:rgba(255,107,107,.55);animation:gShake .45s ease}
@keyframes gShake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.g-qt{display:inline-block;margin-bottom:8px;padding:4px 9px;border-radius:7px;background:rgba(108,182,255,.12);color:#cfe5ff;font-size:12px;font-weight:650}
.g-qlab{display:block;color:var(--mu);font-size:12.5px;font-weight:700;margin-bottom:6px}
.g-qq{margin:0;font-size:20px;line-height:1.45;font-weight:650;letter-spacing:-.01em;text-wrap:pretty}
.g-qq.sm{font-size:16.5px}
.g-blank{display:inline-block;width:3.2em;height:1.05em;vertical-align:-.15em;margin:0 3px;border-bottom:2.5px dashed var(--mint);border-radius:2px}
.g-opts{display:grid;gap:8px}
.g-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px!important;border-radius:18px!important;background:var(--s1)!important;border:1.5px solid var(--hl)!important;text-align:left;font-size:16px;font-weight:600}
.g-ol{width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--s3);font-size:12.5px;font-weight:800;color:#c3cad8}
.g-ot{flex:1;min-width:0;line-height:1.35}
.g-oi{font-size:15px;opacity:0}
.g-opt.ok{border-color:var(--mint)!important;background:rgba(62,230,180,.11)!important;color:#d9fff2;animation:gPop .5s var(--spr)}
.g-opt.ok .g-ol{background:var(--mint);color:#05261c}
.g-opt.ok .g-oi{opacity:1;color:var(--mint)}
.g-opt.ok .g-oi::before{content:"\\f00c"}
.g-opt.no{border-color:var(--cor)!important;background:rgba(255,107,107,.11)!important;color:#ffd6d6;animation:gShake .42s ease}
.g-opt.no .g-ol{background:var(--cor);color:#fff}
.g-opt.no .g-oi{opacity:1;color:var(--cor)}
.g-opt.no .g-oi::before{content:"\\f00d"}
.g-opt.pick{border-color:var(--lil)!important;background:rgba(180,156,255,.12)!important}
.g-opt.dim{opacity:.42}
.g-opts.sm .g-opt{min-height:46px;font-size:14.5px;border-radius:14px!important}
.g-why{margin-top:12px;padding:14px 16px;border-radius:20px;animation:gCard .45s var(--spr) both}
.g-why small{display:block;font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;margin-bottom:6px}
.g-why p{margin:0;font-size:15px;line-height:1.55}
.g-why.ok{background:rgba(62,230,180,.1);border:1px solid rgba(62,230,180,.3)}
.g-why.ok small{color:var(--mint)}
.g-why.no{background:rgba(255,107,107,.09);border:1px solid rgba(255,107,107,.3)}
.g-why.no small{color:var(--cor)}
.g-why .g-ans{font-weight:700;margin-bottom:6px}
.g-exw{align-items:center;margin-top:10px;font-size:13px;color:var(--mint);font-weight:650}
.g-chk .g-opts{margin-top:12px}
.g-res{text-align:center;padding:26px 18px}
.g-res h2{margin:14px 0 4px;font-size:24px;letter-spacing:-.02em}
.g-res>p{margin:0;color:var(--mu)}
.g-rring{position:relative;display:inline-grid;place-items:center;animation:gPop .7s var(--spr)}
.g-rring>div{position:absolute;display:flex;flex-direction:column}
.g-rring b{font-size:32px;font-weight:850;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.g-rring small{color:var(--mu);font-size:12.5px}
.g-resb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px}
.g-resb .gs-btn{flex:1 1 180px}
/* gap, words, yes/no */
.g-gapq{line-height:2}
.g-gapw{display:inline-block;vertical-align:baseline}
#gs #g-gin{font:inherit;font-weight:750;color:var(--mint)!important;background:rgba(62,230,180,.08)!important;border:0!important;border-bottom:2.5px solid var(--mint)!important;border-radius:8px 8px 3px 3px!important;padding:2px 8px!important;min-width:4.5em;max-width:100%;outline:none;text-align:center;box-shadow:none!important;-webkit-appearance:none;appearance:none}
#g-gin:disabled{opacity:1;-webkit-text-fill-color:currentColor}
#gs .g-qcard.no #g-gin{color:var(--cor)!important;border-bottom-color:var(--cor)!important;background:rgba(255,107,107,.08)!important}
#g-gin.shk{animation:gShake .4s ease}
.g-hint{margin-top:4px}
.g-hintc,.g-pool,.g-built{display:flex;flex-wrap:wrap;gap:8px}
.g-hintc{margin-top:6px}
.g-word{min-height:44px;padding:8px 14px!important;border-radius:13px!important;background:var(--s2)!important;border:1px solid var(--hl2)!important;border-bottom-width:3px!important;font-size:16px;font-weight:650;animation:gPop .45s var(--spr) both}
.g-word.on{background:rgba(108,182,255,.14)!important;border-color:rgba(108,182,255,.45)!important;color:#e2f0ff}
.g-built{min-height:64px;padding:10px;border-radius:16px;background:rgba(0,0,0,.18);border:1.5px dashed var(--hl2);align-items:flex-start}
.g-ph{color:#5d6880;font-size:14px;padding:10px 4px}
.g-pool{margin-top:6px}
.g-fixq{font-size:21px}
.g-yn{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g-ynb{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 10px!important;border-radius:22px!important;font-size:15.5px;font-weight:750;border:1.5px solid!important}
.g-ynb i{font-size:22px}
.g-ynb.y{background:rgba(62,230,180,.09)!important;border-color:rgba(62,230,180,.4)!important;color:#bff7e5}
.g-ynb.n{background:rgba(255,107,107,.08)!important;border-color:rgba(255,107,107,.4)!important;color:#ffd0d0}
/* tests */
.g-examrow{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.g-examrow>div{flex:1;display:flex;flex-direction:column;gap:2px}
.g-examrow small{color:var(--mu);font-size:12.5px;line-height:1.4}
.g-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
@media(min-width:520px){.g-tiles{grid-template-columns:repeat(3,1fr)}}
@media(min-width:760px){.g-tiles{grid-template-columns:repeat(4,1fr)}}
.g-tile{position:relative;display:flex;flex-direction:column;align-items:flex-start;min-height:146px;padding:14px!important;border-radius:24px!important;background:var(--s1)!important;border:1px solid var(--hl)!important;text-align:left;overflow:hidden}
.g-tile::before{content:"";position:absolute;left:14px;right:14px;top:0;height:3px;border-radius:0 0 3px 3px;background:var(--c);opacity:.7}
.g-tile small{color:var(--mu);font-size:11.5px;font-weight:650}
.g-tile>b{font-size:52px;font-weight:850;letter-spacing:-.05em;line-height:1;margin:auto 0 6px;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--c) 60%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent}
.g-tb{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mu);font-weight:650}
.g-tile.done{border-color:color-mix(in srgb,var(--c) 40%,transparent)!important;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 12%,var(--s1)),var(--s1))!important}
.g-tile.done .g-tb{color:#dfe4ee}
.g-tile.busy{opacity:.6}
.g-tile.busy>b{animation:gPulse .8s ease infinite}
/* challenge */
.g-chero{position:relative;padding:20px;border-radius:28px;background:radial-gradient(120% 100% at 100% 0%,rgba(255,193,69,.2),transparent 55%),radial-gradient(100% 100% at 0% 100%,rgba(255,107,107,.16),transparent 55%),var(--s1);border:1px solid var(--hl2);overflow:hidden}
.g-chi{width:58px;height:58px;border-radius:19px;display:grid;place-items:center;font-size:25px;color:#3a1d00;background:linear-gradient(160deg,#ffd76a,#ff9f43);box-shadow:0 14px 28px -12px rgba(255,159,67,.8)}
.g-chi.big{width:76px;height:76px;font-size:32px;margin:0 auto;border-radius:24px;animation:gPop .7s var(--spr)}
.g-chs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.g-chs>div{padding:12px 14px;border-radius:18px;background:rgba(0,0,0,.2);border:1px solid var(--hl)}
.g-chs small{display:block;color:var(--mu);font-size:12px}
.g-chs b{font-size:28px;font-weight:850;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.g-rules{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.g-rules li{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;background:rgba(255,255,255,.06);font-size:12.5px;font-weight:650;color:#dfe4ee}
.g-rules i{color:var(--amb);font-size:11px}
.g-badges{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
@media(min-width:620px){.g-badges{grid-template-columns:repeat(6,1fr)}}
.g-badge{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 8px;border-radius:20px;background:var(--s1);border:1px solid var(--hl);text-align:center;opacity:.45;filter:grayscale(1)}
.g-badge span{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:18px;color:#0a0d13;background:var(--c)}
.g-badge b{font-size:13.5px}
.g-badge small{color:var(--mu);font-size:11.5px}
.g-badge.on{opacity:1;filter:none;border-color:color-mix(in srgb,var(--c) 40%,transparent)}
.g-run{position:relative;display:flex;align-items:center;gap:12px;padding:12px 14px}
.g-rk{width:30px;height:30px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800;background:var(--s3)}
.g-rk.k0{background:linear-gradient(160deg,#ffd76a,#ff9f43);color:#3a1d00}
.g-rk.k1{background:linear-gradient(160deg,#eef2f8,#aab4c4);color:#1c2330}
.g-rk.k2{background:linear-gradient(160deg,#f1b98b,#b8703f);color:#2a1406}
.g-rsc{font-size:18px;font-variant-numeric:tabular-nums}
.g-chbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.g-lvb,.g-chsc{display:flex;flex-direction:column}
.g-lvb small,.g-chsc small{color:var(--mu);font-size:11.5px;font-weight:700}
.g-lvb b,.g-chsc b{font-size:26px;font-weight:850;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.g-chsc{align-items:flex-end}
.g-chsc em{font-style:normal;font-size:12px;font-weight:800;color:var(--amb);margin-top:2px}
.g-hearts{display:flex;gap:6px;font-size:22px;color:var(--cor)}
.g-hearts .off{color:#3a4255;animation:gShake .4s ease}
.g-chp{display:flex;gap:5px;margin-bottom:14px}
.g-chp i{flex:1;height:6px;border-radius:4px;background:var(--hl2)}
.g-chp i.ok{background:var(--amb)}
.g-chp i.cur{background:#fff}
.g-cht{position:absolute;right:14px;top:14px;width:44px;height:44px;display:grid;place-items:center}
.g-cht svg{position:absolute;inset:0;transform:rotate(-90deg)}
.g-cht circle{fill:none;stroke:var(--hl2);stroke-width:3.5}
.g-cht circle.p{stroke:var(--amb);stroke-linecap:round;stroke-dasharray:119.4;stroke-dashoffset:calc(119.4 * (1 - var(--p,1)));transition:stroke-dashoffset .1s linear}
.g-cht.low circle.p{stroke:var(--cor)}
.g-cht b{font-size:14px;font-variant-numeric:tabular-nums}
.g-chi+h2{margin-top:16px}
#g-ch .g-qcard{padding-right:68px}
.g-lvup{display:flex;flex-direction:column;align-items:center;text-align:center;padding:60px 10px;animation:gPop .7s var(--spr)}
.g-lvup span{width:84px;height:84px;border-radius:28px;display:grid;place-items:center;font-size:34px;color:#3a1d00;background:linear-gradient(160deg,#ffd76a,#ff9f43);box-shadow:0 20px 40px -14px rgba(255,159,67,.8)}
.g-lvup small{margin-top:18px;color:var(--amb);font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.g-lvup b{font-size:72px;font-weight:900;letter-spacing:-.05em;line-height:1}
.g-lvup p{color:var(--mu)}
/* shorts */
.g-main.snap{scroll-snap-type:y mandatory}
.g-sh{position:relative;min-height:var(--shh,100%);scroll-snap-align:start;scroll-snap-stop:always;display:flex;flex-direction:column;justify-content:flex-end;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 112px);overflow:clip}
.g-sh::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 60% at 80% 10%,color-mix(in srgb,var(--c) 30%,transparent),transparent 65%),radial-gradient(80% 60% at 0% 100%,color-mix(in srgb,var(--c) 16%,transparent),transparent 60%);pointer-events:none}
.g-shin{position:relative;max-width:620px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.g-shin::-webkit-scrollbar{display:none}
.g-shtop{display:flex;align-items:center;gap:8px}
.g-shn{margin-left:auto;font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums}
.g-sh h2{margin:0;font-size:clamp(28px,8vw,40px);line-height:1.05;font-weight:850;letter-spacing:-.035em;text-wrap:balance}
.g-sh.cur h2{animation:gIn .6s var(--ease)}
.g-shbody{display:flex;flex-direction:column;gap:12px}
.g-shtrick{padding:14px 16px;border-radius:20px;background:rgba(0,0,0,.25);border:1px solid var(--hl2)}
.g-shtrick small i{color:var(--c)}
.g-shm{display:block;font-size:18px;line-height:1.4;font-weight:750}
.g-shq{padding:14px;border-radius:20px;background:rgba(18,23,34,.75);border:1px solid var(--hl)}
.g-shq .g-opts{margin-top:10px}
.g-shwhy{margin:10px 0 0;color:#c6cddb;font-size:14px;line-height:1.5}
.g-shact{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.g-sha{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px!important;border-radius:18px!important;background:rgba(255,255,255,.07)!important;border:1px solid var(--hl)!important;font-size:11.5px;font-weight:650}
.g-sha i{font-size:18px}
.g-sha.on{color:var(--amb)}
.g-shswipe{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;color:var(--mu);animation:gSw 1.6s ease-in-out infinite}
@keyframes gSw{50%{transform:translate(-50%,-6px)}}
/* sheet */
.g-sheet{position:absolute;inset:0;z-index:10}
.g-shbg{position:absolute;inset:0;background:rgba(0,0,0,.55);animation:gFade .25s ease both}
@keyframes gFade{from{opacity:0}}
.g-shp{position:absolute;left:0;right:0;bottom:0;max-height:88%;overflow-y:auto;margin:0 auto;max-width:640px;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 20px);border-radius:28px 28px 0 0;background:#141a26;border:1px solid var(--hl2);border-bottom:0;box-shadow:0 -20px 60px rgba(0,0,0,.6);animation:gUp .5s var(--spr) both;scrollbar-width:none}
@keyframes gUp{from{transform:translateY(100%)}}
.g-grab{display:block;width:40px;height:5px;border-radius:3px;background:var(--hl2);margin:0 auto 12px}
.g-shh{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}
.g-shh b{font-size:20px;letter-spacing:-.02em}
.g-shh small{color:var(--mu);font-size:13px;line-height:1.45}
.g-langs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.g-langs button{display:flex;align-items:center;gap:10px;padding:10px 12px!important;border-radius:16px!important;background:var(--s2)!important;border:1.5px solid var(--hl)!important;text-align:left}
.g-langs button b{font-size:22px}
.g-langs button span{display:flex;flex-direction:column;font-weight:700;font-size:14px;min-width:0}
.g-langs button small{font-weight:550;color:var(--mu);font-size:11.5px}
.g-langs button.on{border-color:var(--mint)!important;background:rgba(62,230,180,.1)!important}
.g-mes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.g-mes div{padding:12px 6px;border-radius:16px;background:var(--s2);text-align:center}
.g-mes b{display:block;font-size:20px;font-weight:850;font-variant-numeric:tabular-nums}
.g-mes small{color:var(--mu);font-size:11px}
.g-lvl{display:grid;gap:8px;margin:16px 0}
.g-lvl div{display:grid;grid-template-columns:32px 1fr 52px;align-items:center;gap:10px}
.g-lvl b{font-size:13px;color:var(--c)}
.g-lvl span{height:8px;border-radius:5px;background:var(--hl)}
.g-lvl span i{display:block;height:100%;border-radius:5px;background:var(--c)}
.g-lvl small{color:var(--mu);font-size:12px;text-align:right;font-variant-numeric:tabular-nums}
.g-shrow{display:flex;flex-direction:column;gap:8px}
.g-shrow>span{font-size:13px;color:var(--mu);font-weight:700}
/* translation under each part */
.gs-tl{display:block;margin-top:4px;color:#8fe9cf;font-size:.86em;font-weight:500;line-height:1.45;font-style:normal}
.gs-trw{position:relative}
.gs-trw::after{content:"";display:block;width:60px;height:8px;margin-top:6px;border-radius:4px;background:linear-gradient(90deg,var(--s2),var(--s3),var(--s2));background-size:200% 100%;animation:gSk 1s linear infinite}
/* reveal */
.gs-rv{opacity:0;transform:translateY(14px) scale(.985);transition:opacity .45s ease var(--rd,0ms),transform .7s var(--spr) var(--rd,0ms)}
.gs-rv.in{opacity:1;transform:none;transition-delay:0s}
.gs-burst{position:absolute;left:50%;top:40%;z-index:20;pointer-events:none}
.gs-burst i{position:absolute;width:9px;height:14px;border-radius:3px;background:hsl(var(--h) 85% 62%);animation:gsB 1.3s cubic-bezier(.2,.7,.3,1) var(--d) both}
@keyframes gsB{from{transform:translate(0,0) rotate(0)}to{transform:translate(calc(var(--x) * 46vw),calc(var(--y) * 60vh + 40vh)) rotate(720deg);opacity:0}}
@media(min-width:900px){.gs-wrap{padding-left:24px;padding-right:24px}.g-lt{margin-top:14px}}
.g-shbody>.g-shtrick{order:0}.g-shbody>.g-shact{order:1}.g-shbody>.g-fx{order:2;margin:0}.g-shbody>.g-ex{order:3}.g-shbody>.g-shq{order:4}
@media(max-height:860px){.g-shbody>.g-fx{display:none}.g-shswipe{display:none}.g-sh h2{font-size:clamp(24px,6.6vw,34px)}.g-shbody{gap:10px}.g-sha{padding:8px 4px!important}}

/* the app's tablet rule pads every <main>; the grammar screen is full-bleed */
html #gs #gs-main{padding:0!important;max-width:none!important;margin:0!important;width:100%!important}
#gs #g-back{width:36px;height:36px;font-size:15px;background:rgba(255,255,255,.07)!important}
#gs #g-back i{margin-left:-2px}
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
.gsv-luna span{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:16px;background:linear-gradient(135deg,#3ee6b4,#ec4899);box-shadow:0 0 0 calc(2px + var(--lv,0)*9px) rgba(167,139,250,.35),0 6px 18px rgba(0,0,0,.4);transition:box-shadow .08s}
.gsv-luna b{position:absolute;inset:-6px;border-radius:50%;border:1.5px solid rgba(236,72,153,.6);opacity:0}
.gsv-stage.talk .gsv-luna b{animation:gvRing 2s ease-out infinite}
.gsv-stage.talk .gsv-luna b+b{animation-delay:1s}
.gsv-cap{position:absolute;left:64px;right:5%;bottom:76px;z-index:3;text-align:center;pointer-events:none}
.gsv-cap span{display:inline;padding:4px 10px;border-radius:10px;background:rgba(5,4,20,.72);font-size:clamp(13px,2.9vw,17px);line-height:1.75;-webkit-box-decoration-break:clone;box-decoration-break:clone;font-weight:600;backdrop-filter:blur(6px)}
.gsv-cap span i{font-style:normal;color:rgba(255,255,255,.55);transition:color .15s}
.gsv-cap span i.on{color:#fff}
.gsv-cap small{display:block;margin-top:4px;color:#a7f3d0;font-size:clamp(12px,2.6vw,15px);text-shadow:0 1px 4px #000}
.gsv-cap small:empty{display:none}
.gsv-big{position:absolute;z-index:4;left:50%;top:46%;transform:translate(-50%,-50%);width:86px;height:86px;border-radius:50%!important;background:linear-gradient(135deg,#f43f5e,#3ee6b4)!important;font-size:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 0 0 12px rgba(255,255,255,.1),0 0 0 24px rgba(255,255,255,.05),0 16px 44px rgba(0,0,0,.6);transition:opacity .3s,transform .3s;animation:gvBreath 2.4s ease-in-out infinite}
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
.gsv-scn button.on{background:rgba(167,139,250,.2)!important;border-color:#3ee6b4!important;color:#fff}
.gsv-note{color:#a9acd0;font-size:13px;margin:6px 0 0}
.gsv-note:empty{display:none}
.gs-burst.in{top:45%}
@media(prefers-reduced-motion:reduce){#gs *{animation:none!important;transition:none!important}.vs{transition:none;transform:none}.v-mo{transition:none}.gs-rv{opacity:1;transform:none}#gs button.pz:not(:disabled){scale:none}}
`;
        D.head.appendChild(s);
    }

    W.GS = { open, close, openOld, _idx: idx, _topic: topic };
})();
