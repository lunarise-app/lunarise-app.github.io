
/* ===== Daily words with Luna (one of the day's coach tasks)
   Every day Luna picks new words for the learner's level, with translations in 14 languages (English stays the main language).
   1 Learn: flashcards.  2 Practise: match pairs, a grammar corner, sentence building, a speed round, writing checked by Luna.
   3 Check: a short test.  4 Say the words: Luna says each English word and the learner says its meaning aloud (microphone only).
   No fail and no restart: XP for every right word, and the missed words are shown to repeat. ===== */
(function () {
    'use strict';
    if (window.LRDW) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const today = () => { try { return dayKey(); } catch (e) { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const shuf = (a, r) => { a = a.slice(); r = r || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const XP = 80;
    const norm = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[ʻʼ‘’`´']/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

    /* ---------- icons ---------- */
    const P = {
        x: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', vol: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
        cards: 'M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5', match: 'M4 6h6v6H4zM14 12h6v6h-6zM10 9h4v6',
        grammar: 'M4 18 8.5 6l4.5 12M5.8 14h5.4M15.2 11.6c.5-.4 1.2-.6 2-.6 1.6 0 2.6.9 2.6 2.4V18m0-3.2c-1.3 0-5 .1-5 1.8 0 .9.7 1.5 1.8 1.5 1.6 0 3.2-1.1 3.2-3.3',
        build: 'M3.5 7.5h7v4h-7zM13.5 7.5h7v4h-7zM8.5 13.5h7v4h-7z', bolt: 'M13 3 5 13.5h6L10 21l8.5-11H12.5z', write: 'M4 20h16M14.5 5l3.5 3.5L9.5 17H6v-3.5z',
        check: 'M5 12.5 10 17.5 19 7', test: 'M8 4.5h8M9 3h6v3H9zM6 5.5h12V21H6zM9 11l2 2 4-4M9 17h6', cam: 'M3.5 7.5h3l1.5-2h8l1.5 2h3v11h-17zM12 10a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4z',
        lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2', eye: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z',
        heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z', mic: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
        star: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z', retry: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
        split: 'M4 4.5h16v15H4zM12 4.5v15', phone: 'M8 3.5h8v17H8zM11 17.5h2'
    };
    const I = (n, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'heart' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.spark) + '"/></svg>';

    /* ---------- languages: the 14 of the app, English is the main language ---------- */
    const LANGS = () => (window.LRW && Array.isArray(LRW.langs) && LRW.langs.length) ? LRW.langs : [{ c: 'uz', n: 'Uzbek', nat: 'Oʻzbekcha', f: '🇺🇿' }, { c: 'ru', n: 'Russian', nat: 'Русский', f: '🇷🇺' }];
    const langOf = (c) => LANGS().find(l => l.c === c) || LANGS()[0];
    function defaultLang() { try { const l = window.LRW && LRW.lang && LRW.lang(); if (l && l.c) return l.c; } catch (e) { } return (U().prefs || {}).lang === 'ru' ? 'ru' : 'uz'; }

    /* ---------- the learner's level ---------- */
    function level() {
        const u = U(), p = u.placement || {};
        if (CEFR.indexOf(p.cefr) >= 0) return p.cefr;
        const m = String(u.target || '').match(/CEFR ([ABC][12])/); if (m) return CEFR[Math.max(1, CEFR.indexOf(m[1]) - 1)];
        return 'B1';
    }
    const wordCount = () => { const i = CEFR.indexOf(level()); return i <= 1 ? 6 : i >= 4 ? 10 : 8; };

    /* ---------- saved data (kept with the profile) ---------- */
    const STEPS = ['match', 'grammar', 'build', 'speed', 'write'];
    let CTX = null;   // null = the daily lesson; { id, title, words, lang, onPass } = a teacher's word homework
    function S() {
        const u = U();
        if (CTX) {
            u.dwx = u.dwx && typeof u.dwx === 'object' ? u.dwx : {};
            const k = String(CTX.id).slice(0, 80); let c = u.dwx[k];
            if (!c || typeof c !== 'object') c = u.dwx[k] = { words: [], stage: 'intro', done: {}, checkOk: 0, fails: 0, passed: 0, xp: 0, tr: {}, learned: [] };
            c.learned = Array.isArray(c.learned) ? c.learned : []; c.tr = c.tr || {}; c.done = c.done || {};
            { const m = window.LRLP && LRLP.main(); if (m && LANGS().some(l => l.c === m)) c.lang = m; else if (!c.lang || !LANGS().some(l => l.c === c.lang)) c.lang = CTX.lang && LANGS().some(l => l.c === CTX.lang) ? CTX.lang : defaultLang(); }
            return c;
        }
        if (!u.dw || typeof u.dw !== 'object') u.dw = {};
        const s = u.dw; s.learned = Array.isArray(s.learned) ? s.learned : []; s.tr = s.tr || {}; s.done = s.done || {};
        { const m = window.LRLP && LRLP.main(); if (m && LANGS().some(l => l.c === m)) s.lang = m; else if (!s.lang || !LANGS().some(l => l.c === s.lang)) s.lang = defaultLang(); }
        if (s.day !== today()) Object.assign(s, { day: today(), words: [], g: null, b: [], wp: '', stage: 'intro', done: {}, checkOk: 0, fails: 0, passed: 0, xp: 0, tr: {}, made: 0 });
        return s;
    }
    const W = () => S().words || [];
    function trOf(w) { const s = S(), t = (s.tr[s.lang] || {})[w.toLowerCase()]; return t && t.m ? t : null; }
    const trText = (w) => { const t = trOf(w); return t ? t.m : '…'; };

    /* ---------- AI ---------- */
    async function aiJson(sys, user, o) {
        o = o || {};
        for (const model of o.models || ['gpt-4o-mini', 'gpt-4o']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 40000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: o.temp == null ? .6 : o.temp, max_tokens: o.max || 1200, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                if (!r.ok) continue;
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) return JSON.parse(m[0]);
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    const LESSON_SYS = `You are Luna, an expert English teacher. Make TODAY's word lesson for one learner.
1) Choose exactly N useful English words for the learner's CEFR level (single words; at most one two-word phrasal verb). Mix nouns, verbs and adjectives. Never use a word from "avoid". Prefer words people really use in conversation, study and IELTS.
For each word give: "w" (the word), "pos" (noun|verb|adjective|adverb|phrasal verb), "ipa" (British IPA with slashes), "def" (simple English, max 12 words), "ex" (a natural sentence, max 14 words, that contains the word exactly as written).
2) "grammar": ONE grammar point that fits these words at this level (for example word forms, verb + preposition, adjective + preposition, a tense, countable nouns). Give "title" (max 6 words), "rule" (clear and simple, max 45 words), "ex" (2 example sentences that use today's words), "qs" (4 gap-fill questions: "q" is a sentence with ___ that uses one of today's words, "o" 3 or 4 options, "a" the index of the right option, "why" max 18 words).
3) "build": 3 sentences of 6-11 words, each with a different one of today's words, for a sentence-building game.
4) "write": one short writing task asking for 2 sentences with at least 2 of today's words.
5) "hello": what Luna says first (2 short, warm, natural spoken sentences, mention that there are N new words).
Reply with JSON only: {"words":[{"w":"","pos":"","ipa":"","def":"","ex":""}],"grammar":{"title":"","rule":"","ex":["",""],"qs":[{"q":"","o":[""],"a":0,"why":""}]},"build":[""],"write":"","hello":""}`;
    const okWord = (w) => /^[A-Za-z][A-Za-z'-]{1,22}( [A-Za-z'-]{2,10})?$/.test(w);
    function localWords(n, avoid) {
        let pool = [];
        try {
            const lv = level(), near = [lv, CEFR[Math.max(0, CEFR.indexOf(lv) - 1)], CEFR[Math.min(5, CEFR.indexOf(lv) + 1)]];
            pool = Object.keys(miniLvl || {}).filter(w => /^[a-z]{3,14}$/.test(w) && near.indexOf(miniLvl[w]) >= 0);
            if (pool.length < n * 3) pool = Object.keys(miniUz || {}).filter(w => /^[a-z]{3,14}$/.test(w));
        } catch (e) { }
        if (!pool.length) pool = ['improve', 'achieve', 'decision', 'confident', 'opinion', 'require', 'describe', 'reliable', 'suggest', 'challenge', 'environment', 'benefit', 'curious', 'efficient', 'imagine', 'purpose'];
        const r = rng(hash(today() + (U().devId || U().name || '')));
        return shuf(pool.filter(w => avoid.indexOf(w) < 0), r).slice(0, n).map(w => {
            let pos = 'noun', def = '', ex = '';
            try { pos = guessPos(w, { main: (miniUz || {})[w] }) || 'noun'; } catch (e) { }
            try { const e = (offlineWords || {})[w] || (engCache || {})[w]; if (e && e.def) def = String(e.def).slice(0, 90); } catch (e) { }
            try { ex = String((lifeExamples(w, pos) || [])[0] || ''); } catch (e) { }
            return { w, pos, ipa: '', def, ex: new RegExp('\\b' + w + '\\b', 'i').test(ex) ? ex : '' };
        });
    }
    function offlineGrammar(words) {
        const withEx = words.filter(x => x.ex);
        const qs = shuf(withEx).slice(0, 4).map(x => {
            const o = shuf([x.w].concat(shuf(words.filter(y => y !== x)).slice(0, 2).map(y => y.w)));
            return { q: x.ex.replace(new RegExp('\\b' + x.w + '\\b', 'i'), '___'), o, a: o.indexOf(x.w), why: '“' + x.w + '” (' + x.pos + ') fits: ' + (x.def || 'it matches the meaning of the sentence') };
        });
        return { title: 'Words in the right place', rule: 'Nouns name things and usually follow a, the or an adjective. Verbs show actions and follow the subject. Adjectives describe nouns and come before them, or after be.', ex: withEx.slice(0, 2).map(x => x.ex), qs };
    }
    function cleanLesson(j, n, avoid) {
        const out = { words: [], g: null, b: [], wp: '', hello: '' }, seen = {};
        (Array.isArray(j && j.words) ? j.words : []).forEach(x => {
            if (!x || out.words.length >= n) return; const w = String(x.w || '').trim(); const lw = w.toLowerCase();
            if (!okWord(w) || seen[lw] || avoid.indexOf(lw) >= 0) return; seen[lw] = 1;
            const ex = String(x.ex || '').trim();
            out.words.push({ w, pos: String(x.pos || '').toLowerCase().slice(0, 14) || 'word', ipa: String(x.ipa || '').slice(0, 40), def: String(x.def || '').slice(0, 110), ex: ex.toLowerCase().indexOf(lw) >= 0 ? ex.slice(0, 140) : '' });
        });
        if (out.words.length < n) out.words = out.words.concat(localWords(n - out.words.length, avoid.concat(out.words.map(x => x.w.toLowerCase()))));
        const g = j && j.grammar;
        if (g && g.rule && Array.isArray(g.qs)) {
            const qs = g.qs.filter(q => q && /___/.test(q.q) && Array.isArray(q.o) && q.o.length >= 2 && q.o.length <= 5 && Number.isInteger(+q.a) && +q.a >= 0 && +q.a < q.o.length).slice(0, 4).map(q => ({ q: String(q.q), o: q.o.map(String), a: +q.a, why: String(q.why || '').slice(0, 160) }));
            if (qs.length >= 3) out.g = { title: String(g.title || 'Grammar corner').slice(0, 60), rule: String(g.rule).slice(0, 360), ex: (Array.isArray(g.ex) ? g.ex : []).map(String).slice(0, 2), qs };
        }
        if (!out.g) out.g = offlineGrammar(out.words);
        out.b = (Array.isArray(j && j.build) ? j.build : []).map(x => String(x || '').trim()).filter(x => { const k = x.split(/\s+/).length; return k >= 4 && k <= 13; }).slice(0, 3);
        if (out.b.length < 2) out.b = out.words.map(x => x.ex).filter(x => x && x.split(/\s+/).length <= 13).slice(0, 3);
        out.wp = String((j && j.write) || '').slice(0, 220) || 'Write 2 sentences about your day. Use at least 2 of today’s words.';
        out.hello = String((j && j.hello) || '').slice(0, 260);
        return out;
    }
    let making = null;
    function makeLesson() {
        const s = S(); if (s.words && s.words.length) return Promise.resolve(true);
        if (making) return making;
        const given = CTX ? (CTX.words || []).map(x => typeof x === 'string' ? { w: x } : x).filter(x => x && okWord(String(x.w || '').trim())).slice(0, 20) : null;
        const n = given ? given.length : wordCount(), avoid = given ? [] : s.learned.slice(-400).map(x => String(x).toLowerCase());
        making = (async () => {
            let j = null;
            if (aiOk()) j = await aiJson(given ? LESSON_SYS + '\nIMPORTANT: the teacher already chose the words. Use EXACTLY the words in "use", in this order, and do not add others.' : LESSON_SYS,
                JSON.stringify(given ? { N: n, level: level(), use: given.map(x => x.w), topic: CTX.title || '' } : { N: n, level: level(), goal: U().target || '', avoid: avoid.slice(-250), day: new Date().toLocaleDateString('en-GB', { weekday: 'long' }) }), { max: 2400, temp: given ? .4 : .75, ms: 50000 });
            if (given) {
                const got = {}; (Array.isArray(j && j.words) ? j.words : []).forEach(x => { if (x && x.w) got[String(x.w).trim().toLowerCase()] = x; });
                j = Object.assign({}, j || {}, { words: given.map(x => { const a = got[String(x.w).trim().toLowerCase()] || {}; return { w: String(x.w).trim(), pos: x.pos || a.pos || 'word', ipa: x.ipa || a.ipa || '', def: x.def || a.def || '', ex: x.ex || a.ex || '' }; }) });
            }
            const L = cleanLesson(j, n, avoid), s2 = S();
            Object.assign(s2, { words: L.words, g: L.g, b: L.b, wp: L.wp, hello: L.hello, made: Date.now(), ai: !!j });
            save(); fillTr(); return true;
        })().finally(() => { making = null; });
        return making;
    }
    /* translations in the chosen language (kept on the phone, so they work offline next time) */
    let trBusy = 0;
    async function fillTr(lang) {
        const s = S(); lang = lang || s.lang; s.tr[lang] = s.tr[lang] || {};
        const box = s.tr[lang], todo = W().filter(x => !(box[x.w.toLowerCase()] || {}).m);
        if (!todo.length || !window.LRW) return;
        trBusy++;
        await Promise.all(todo.map(async x => { try { const r = await LRW.tr(x.w, lang); if (r && r.m) box[x.w.toLowerCase()] = { m: String(r.m).slice(0, 60), a: (r.a || []).map(String).slice(0, 4) }; } catch (e) { } }));
        trBusy--; save();
        if (EL && S().lang === lang) refreshTr();
    }

    /* ---------- Luna's voice ---------- */
    const VO = { ctx: null, an: null, src: null, tok: 0, amp: 0, cache: new Map(), utter: null };
    function vctx() { try { VO.ctx = VO.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (VO.ctx.state !== 'running') VO.ctx.resume(); } catch (e) { VO.ctx = null; } return VO.ctx; }
    /* iPhone / Telegram browser: sound only works if it is switched on inside a tap. So on every tap we wake the audio
       (and the phone's speech voice) — after that Luna's voice can play by itself. */
    let unlocked = 0;
    function unlockAudio() {
        const c = vctx();
        try { if (c) { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } } catch (e) { }
        if (!unlocked && 'speechSynthesis' in window) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } }
        // iPhone: sound plays even when the silent switch is on, and the word player is allowed to play later by itself
        try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
        try { const a = wa(); if (!a.dataset.ok) { a.src = WSIL; const p = a.play(); if (p && p.then) p.then(() => { a.pause(); a.dataset.ok = '1'; }).catch(() => { }); } } catch (e) { }
        unlocked = 1;
    }
    ['touchend', 'pointerdown', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!VO.ctx || VO.ctx.state !== 'running' || !unlocked) unlockAudio(); }, { capture: true, passive: true }));
    const MOODV = {
        talk: 'You are Luna, a warm, lively young English teacher talking face to face with one student. Natural and human, clear, friendly, a smile in your voice, medium pace, small natural pauses.',
        happy: 'You are Luna, a warm young English teacher. Genuinely delighted and proud of your student, bright and encouraging, natural.',
        laugh: 'You are Luna, a warm young English teacher. Laugh softly and naturally where the text laughs, playful and happy, like a real person.',
        warn: 'You are Luna, an English teacher during an exam. Firm, serious and a little stern, slower, but still kind. A real warning.',
        sad: 'You are Luna, an English teacher. Gentle, calm and sympathetic, a little disappointed but encouraging.'
    };
    async function ttsBuf(text, mood) {
        const ck = mood + '|' + text; if (VO.cache.has(ck)) return VO.cache.get(ck);
        if (!aiOk()) throw 0;
        for (const [model, voice] of [['gpt-4o-mini-tts', 'coral'], ['tts-1', 'coral']]) {
            const body = { model, voice, input: text, response_format: 'mp3' };
            if (model === 'gpt-4o-mini-tts') body.instructions = MOODV[mood] || MOODV.talk; else body.speed = .97;
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
                if (r.ok) { const b = await r.arrayBuffer(); if (b.byteLength > 400) { if (VO.cache.size > 60) VO.cache.delete(VO.cache.keys().next().value); VO.cache.set(ck, b); return b; } }
            } catch (e) { }
        }
        throw 0;
    }
    const prefetch = (text, mood) => { ttsBuf(text, mood || 'talk').catch(() => { }); };
    function ampNow() {
        if (VO.an) { const a = new Uint8Array(VO.an.fftSize); VO.an.getByteTimeDomainData(a); let s = 0; for (let i = 0; i < a.length; i++) { const x = (a[i] - 128) / 128; s += x * x; } VO.amp = VO.amp * .5 + Math.min(1, Math.sqrt(s / a.length) * 4.5) * .5; }
        return VO.amp;
    }
    function hush() {
        VO.tok++; VO.amp = 0;
        try { VO.src && VO.src.stop(); } catch (e) { } VO.src = null; VO.an = null;
        try { if (VO.utter) speechSynthesis.cancel(); } catch (e) { } VO.utter = null;
    }
    function playBuf(buf, tok) {
        return new Promise(async (res) => {
            try {
                const c = vctx(); if (!c) return res(false);
                if (c.state !== 'running') { try { await Promise.race([c.resume(), new Promise(r => setTimeout(r, 600))]); } catch (e) { } }
                if (c.state !== 'running') return res(false);
                const ab = await new Promise((ok, no) => { const p = c.decodeAudioData(buf.slice(0), ok, no); if (p && p.then) p.then(ok, no); });
                if (tok !== VO.tok) return res(true);
                const s = c.createBufferSource(); s.buffer = ab;
                const an = c.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .55;
                s.connect(an); an.connect(c.destination);
                VO.src = s; VO.an = an; let fin = 0; const end = () => { if (fin) return; fin = 1; if (VO.src === s) { VO.an = null; VO.src = null; } res(true); }; s.onended = end; setTimeout(end, ab.duration * 1000 + 2500); s.start();
            } catch (e) { res(false); }
        });
    }
    function sysVoice(text, tok, lang) {
        return new Promise(res => {
            if (!('speechSynthesis' in window)) return res(false);
            try {
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(text), want = lang || 'en', vs = speechSynthesis.getVoices().filter(v => String(v.lang).toLowerCase().startsWith(want.split('-')[0]));
                const v = vs.find(v => /(female|samantha|aria|jenny|libby|sonia|google uk english female|google us english)/i.test(v.name)) || vs[0];
                if (v) u.voice = v; u.lang = (v && v.lang) || (want === 'en' ? 'en-GB' : want); u.rate = .95; u.pitch = 1.05;
                let k = 0; const tick = setInterval(() => { if (tok !== VO.tok) return; k += .5; VO.amp = .25 + .25 * Math.abs(Math.sin(k)); }, 90);
                const done = () => { clearInterval(tick); VO.amp = 0; res(true); };
                u.onend = done; u.onerror = done; VO.utter = u; speechSynthesis.speak(u);
                setTimeout(done, String(text).split(/\s+/).length * 600 + 2500);
            } catch (e) { res(false); }
        });
    }
    /* Luna says something: her face moves with the voice and the words show as captions */
    async function say(text, mood, after) {
        text = String(text || '').trim(); if (!text) return;
        mood = mood || 'talk'; hush(); const tok = VO.tok;
        caption(text);
        if (TEA) TEA.set(mood === 'talk' ? 'talk' : mood === 'happy' ? 'happy' : mood);
        let ok = false;
        try { const b = await ttsBuf(text, mood); if (tok !== VO.tok) return; if (TEA && mood === 'happy') TEA.set('happy'); ok = await playBuf(b, tok); } catch (e) { }
        if (!ok && tok === VO.tok) await sysVoice(text.replace(/\bha[- ]?ha\b[!.]*/gi, ''), tok);
        if (tok === VO.tok) { if (TEA) TEA.set(after || 'idle'); setTimeout(() => { if (tok === VO.tok) caption(''); }, 900); }
    }
    /* ---------- the word player: one <audio> element (works on iPhone, in Telegram, with the silent switch on) ---------- */
    const WSIL = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
    let WA = null; const WURL = new Map();
    function wa() { if (!WA) { WA = new Audio(); WA.preload = 'auto'; WA.setAttribute('playsinline', ''); WA.setAttribute('webkit-playsinline', ''); } return WA; }
    const wkey = (w) => String(w || '').trim().toLowerCase();
    /* get the AI voice for these words now, so a tap plays at once */
    function prepWords(words) {
        if (!aiOk()) return;
        words.filter(w => w && !WURL.has(wkey(w))).slice(0, 12).forEach(w => {
            WURL.set(wkey(w), null);
            ttsBuf(w, 'talk').then(b => { WURL.set(wkey(w), URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))); }).catch(() => { WURL.delete(wkey(w)); });
        });
    }
    function phoneVoice(w) {
        if (!('speechSynthesis' in window)) return false;
        try {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(w), vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
            const v = vs.find(v => /(samantha|daniel|karen|serena|aria|jenny|libby|sonia|google uk english female|google us english)/i.test(v.name)) || vs[0];
            if (v) u.voice = v; u.lang = (v && v.lang) || 'en-GB'; u.rate = .9; u.volume = 1;
            speechSynthesis.speak(u); return true;
        } catch (e) { return false; }
    }
    /* say one word: the prepared AI voice if it is ready, otherwise the phone's English voice right away (inside the tap) */
    function sayWord(w, btn) {
        hush(); const tok = VO.tok, k = wkey(w), url = WURL.get(k);
        if (btn) { btn.classList.add('on'); setTimeout(() => btn.classList.remove('on'), 1400); }
        if (url) {
            const a = wa(); try { speechSynthesis.cancel(); } catch (e) { }
            a.src = url; a.currentTime = 0;
            const p = a.play(); if (p && p.catch) p.catch(() => { if (tok === VO.tok && !phoneVoice(w)) playAi(); });
            return;
        }
        if (phoneVoice(w)) { prepWords([w]); return; }
        playAi();
        function playAi() { (async () => { let ok = false; try { const b = await ttsBuf(w, 'talk'); if (tok !== VO.tok) return; const u = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); WURL.set(k, u); const a = wa(); a.src = u; await a.play(); ok = true; } catch (e) { } if (!ok && tok === VO.tok) { try { const b = await ttsBuf(w, 'talk'); ok = await playBuf(b, tok); } catch (e) { } } if (!ok && tok === VO.tok) toast('🔇 No sound? Turn up the volume, or open LunaRise in Safari or Chrome.'); })(); }
    }
    function caption(t) { D.querySelectorAll('#dw .dw-cap').forEach(c => { if (t) { c.textContent = t; c.classList.add('on'); } else c.classList.remove('on'); }); const b = $('dw-bub'); if (b && t) b.textContent = t; }

    /* ---------- the teacher (one 3D view, moved between screens) ---------- */
    let TEA = null;
    function teacher(host) {
        if (!TEA && window.LRTeacher) { try { TEA = new LRTeacher(); TEA.amp = ampNow; } catch (e) { TEA = null; } }
        if (!host) return;
        if (TEA && TEA.ok) TEA.mount(host); else host.classList.add('flat');
    }

    /* ---------- the screen ---------- */
    let EL = null, VIEW = '', RET = null, closedAt = 0, OLD = null;
    function open(ctx) {
        const nc = ctx && ctx.id ? ctx : null;
        if (EL && (CTX ? CTX.id : '') !== (nc ? nc.id : '')) close(true);
        CTX = nc;
        if (!CTX && !(window.LC && LC.state)) { toast('Sign up first: then Luna plans your words every day'); }
        S(); if (EL) { paint(); return; }
        if (OLD) { OLD.remove(); OLD = null; }   // a closing copy must not keep the same ids
        RET = D.activeElement;
        EL = D.createElement('div'); EL.id = 'dw'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', CTX ? 'Words homework with Luna' : 'Daily words with Luna');
        EL.innerHTML = '<div class="dw-bg"></div><div class="dw-top" role="banner"><button type="button" class="dw-x" data-a="close" aria-label="Close">' + I('x') + '</button><div class="dw-steps" id="dw-steps"></div>' +
            '<div class="dw-xp" id="dw-xp" title="XP from today’s words"><b id="dw-xpv">0</b>XP</div></div><div class="dw-main" id="dw-main" tabindex="-1" role="main"></div>';
        D.body.appendChild(EL); D.documentElement.classList.add('dw-lock');
        EL.addEventListener('click', onClick); D.addEventListener('keydown', onKey);
        try { history.pushState({ dw: 1 }, ''); } catch (e) { } addEventListener('popstate', onPop);
        vctx();
        requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
        const s = S(); VIEW = s.passed ? 'passed' : s.stage === 'intro' || !W().length ? 'intro' : s.stage === 'learn' ? 'cards' : 'path';
        paint();
        if (!W().length) makeLesson().then(() => { if (EL && VIEW === 'intro') paint(); });
        else fillTr();
    }
    function close(force) {
        if (!EL) return;
        hush(); stopExam(true); stopTimers();
        EL.classList.remove('on'); D.documentElement.classList.remove('dw-lock');
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop);
        const el = EL; EL = null; VIEW = ''; OLD = el;
        setTimeout(() => { if (OLD !== el) return; if (TEA && TEA.cv && el.contains(TEA.cv)) TEA.stop(); el.remove(); OLD = null; }, REDUCED ? 0 : 360);
        try { if (history.state && history.state.dw) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; if (EX.on) { stopExam(); try { history.pushState({ dw: 1 }, ''); } catch (e) { } go('path'); return; } if (VIEW === 'cards' || VIEW === 'path' || VIEW === 'intro' || VIEW === 'passed') close(true); else { try { history.pushState({ dw: 1 }, ''); } catch (e) { } go('path'); } }
    function onKey(e) { if (!EL) return; if (e.key === 'Escape') { if (EX.on) { stopExam(); go('path'); return; } if (VIEW !== 'path' && VIEW !== 'intro' && VIEW !== 'cards' && VIEW !== 'passed') go('path'); else close(); } }
    function steps() {
        const s = S(), box = $('dw-steps'); if (!box) return;
        const pDone = STEPS.filter(k => s.done[k]).length / STEPS.length;
        const v = [s.stage === 'intro' ? 0 : s.done.cards ? 1 : .5, pDone, s.checkOk ? 1 : VIEW === 'check' ? .5 : 0, s.passed ? 1 : VIEW === 'exam' ? .5 : 0];
        const now = s.passed ? 3 : s.checkOk ? 3 : pDone === 1 ? 2 : s.done.cards ? 1 : 0;
        box.innerHTML = ['Learn', 'Practise', 'Check', 'Speak'].map((n, i) => '<div class="dw-st' + (i === now ? ' on' : '') + '"><i style="--p:' + Math.round(v[i] * 100) + '%"></i><span>' + n + '</span></div>').join('');
        const xv = $('dw-xpv'); if (xv) xv.textContent = String(s.xp || 0);
    }
    function go(v) { stopTimers(); hush(); VIEW = v; paint(); const m = $('dw-main'); if (m) m.scrollTop = 0; }
    function paint() {
        if (!EL) return; steps();
        const m = $('dw-main'); EL.classList.toggle('exam', VIEW === 'exam');
        const f = VIEWS[VIEW] || VIEWS.path; m.innerHTML = '<div class="dw-wrap">' + f() + '</div>';
        m.querySelectorAll('.dw-tea').forEach((h, i) => { if (i === 0) teacher(h); });
        const after = AFTER[VIEW]; if (after) after();
    }
    const mini = (t) => '<div class="dw-mini"><div class="dw-tea"></div><p class="dw-bub" id="dw-bub">' + esc(t || '') + '</p></div>';
    const backBtn = () => '<button type="button" class="dw-back" data-a="path">' + I('back') + 'Lesson plan</button>';
    /* the translation languages, A to Z by English name */
    const sortedLangs = () => LANGS().slice().sort((x, y) => String(x.n).localeCompare(String(y.n), 'en'));
    /* one button; tap it and the 14 languages open (A to Z) */
    const lbHtml = () => { const L = langOf(S().lang); return '<i>' + L.f + '</i><span><small>Translation language</small><b>' + esc(L.n) + '</b></span><em class="dw-chev" aria-hidden="true"></em>'; };
    function langStrip(grid) { return '<button type="button" class="dw-lb' + (grid ? '' : ' sm') + '" data-a="langmenu" aria-haspopup="dialog" aria-label="Translation language">' + lbHtml() + '</button>'; }
    function langSheetDW() {
        LRLP.reg('dw', { title: 'Translation language', sub: 'English stays the main language. Meanings show in:', pick: (c) => dwSetLang(c) });
        LRLP.open('dw');
    }
    function dwSetLang(c) {
        const s = S(); s.lang = c; save(); try { U().fcLang = c; } catch (x) { }
        EL.querySelectorAll('.dw-lb').forEach(x => x.innerHTML = lbHtml());
        fillTr(s.lang); if (VIEW === 'intro') { const p = EL.querySelector('.dw-card:nth-of-type(2) .dw-lab'); if (p) p.textContent = 'Translations in ' + langOf(s.lang).n + ' · English stays the main language'; } if (VIEW === 'cards') paintCard(true);
    }
    function refreshTr() {
        if (VIEW === 'intro') { const c = $('dw-wl'); if (c) c.innerHTML = wordChips(); }
        if (VIEW === 'cards') paintCard(true);
    }
    const wordChips = () => W().length ? W().map(x => '<span class="dw-chip">' + esc(x.w) + '</span>').join('') : '<span class="dw-chip sk"></span><span class="dw-chip sk"></span><span class="dw-chip sk"></span><span class="dw-chip sk"></span>';

    const VIEWS = {}, AFTER = {};
    /* --- intro --- */
    VIEWS.intro = () => {
        const s = S(), L = langOf(s.lang), ready = W().length > 0;
        return '<section class="dw-intro"><div class="dw-tea"><p class="dw-cap"></p></div><div class="dw-side">' +
            '<h1 class="dw-h1">' + (CTX ? esc(CTX.title || 'Words from your teacher') : ready ? W().length + ' new words for today' : 'Luna is choosing your words') + '</h1>' +
            '<p class="dw-p">Learn them with Luna, play with them, then say each one to her. Level ' + esc(level()) + '.</p>' +
            '<div class="dw-card"><p class="dw-lab">Today’s words</p><div class="dw-chips" id="dw-wl">' + wordChips() + '</div></div>' +
            '<div class="dw-card"><p class="dw-lab">Translations in ' + esc(L.n) + ' · English stays the main language</p>' + langStrip(true) + '</div>' +
            '<div class="dw-row">' + (ready ? '<button type="button" class="dw-btn pri" data-a="start">' + I('cards') + 'Start learning</button>' : '<p class="dw-think"><i></i>Luna is preparing the lesson…</p>') + '</div>' +
            '</div></section>';
    };
    AFTER.intro = () => {
        const s = S();
        if (W().length && !s.greeted) { s.greeted = 1; const n = W().length; setTimeout(() => say(s.hello || ((CTX ? 'Hi! Your teacher gave you ' + n + ' words.' : 'Hi! I’m Luna, your teacher. Today we have ' + n + ' new words.') + ' Let’s learn them together, and at the end you’ll tell them to me.'), 'happy'), 400); }
    };
    /* --- flashcards --- */
    const FC = { q: [], flip: false };
    VIEWS.cards = () => {
        if (!FC.q.length) FC.q = W().map((x, i) => i);
        return mini('Tap the card to see the meaning. Say the word with me.') +
            '<div class="dw-fcn"><span id="dw-fcn"></span>' + langStrip() + '</div>' +
            '<div class="dw-fc"><div class="dw-fcard" id="dw-card" data-a="flip"><div class="dw-face" id="dw-f1"></div><div class="dw-face b" id="dw-f2"></div></div></div>' +
            '<div class="dw-fcact"><button type="button" class="dw-btn no" data-a="again">' + I('retry') + 'Again</button><button type="button" class="dw-btn yes" data-a="know">' + I('check') + 'Got it</button></div>';
    };
    AFTER.cards = () => paintCard();
    function hl(ex, w) { const i = ex.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? esc(ex) : esc(ex.slice(0, i)) + '<b>' + esc(ex.slice(i, i + w.length)) + '</b>' + esc(ex.slice(i + w.length)); }
    function paintCard(keep) {
        const x = W()[FC.q[0]]; if (!x) return;
        const t = trOf(x.w), n = W().length, done = n - FC.q.length;
        $('dw-fcn').textContent = Math.min(n, done + 1) + ' / ' + n;
        $('dw-f1').innerHTML = '<span class="dw-pos">' + esc(x.pos) + '</span><p class="dw-word">' + esc(x.w) + '</p>' + (x.ipa ? '<p class="dw-ipa">' + esc(x.ipa) + '</p>' : '') +
            '<button type="button" class="dw-say" data-a="sayw" aria-label="Hear the word">' + I('vol') + '</button><p class="dw-sub">Tap to flip</p>';
        $('dw-f2').innerHTML = '<p class="dw-tr" lang="' + esc(S().lang) + '"' + (langOf(S().lang).rtl ? ' dir="rtl"' : '') + '>' + esc(t ? t.m : '…') + '</p>' +
            (t && t.a && t.a.length ? '<div class="dw-alts">' + t.a.slice(0, 3).map(a => '<span>' + esc(a) + '</span>').join('') + '</div>' : '') +
            (x.def ? '<p class="dw-def">' + esc(x.def) + '</p>' : '') + (x.ex ? '<p class="dw-ex">“' + hl(x.ex, x.w) + '”</p>' : '') +
            (x.ex ? '<button type="button" class="dw-say" data-a="sayex" aria-label="Hear the example">' + I('vol') + '</button>' : '');
        if (!keep) { $('dw-card').classList.remove('flip'); FC.flip = false; sayWord(x.w); }
    }
    /* --- the lesson plan --- */
    const ACT = {
        match: { ic: 'match', t: 'Match the pairs', s: 'Find each word’s meaning, fast' },
        grammar: { ic: 'grammar', t: 'Grammar corner', s: (s) => (s.g && s.g.title) || 'A rule with today’s words' },
        build: { ic: 'build', t: 'Build the sentence', s: 'Put the words in the right order' },
        speed: { ic: 'bolt', t: 'Speed round', s: '10 quick questions, 5 seconds each' },
        write: { ic: 'write', t: 'Write with Luna', s: 'Use the words, Luna checks you' }
    };
    VIEWS.path = () => {
        const s = S(), all = STEPS.every(k => s.done[k]);
        const msg = s.checkOk ? 'Check done. Now say the words to me.' : all ? 'Great practice! Now a short check to see what you remember.' : 'Here is our plan. Finish every step, then the check, then say the words to me.';
        return mini(msg) + '<div class="dw-path">' +
            row('cards', 'cards', 'Flashcards', W().length + ' words with meanings and examples', s.done.cards, false) +
            STEPS.map(k => row(k, ACT[k].ic, ACT[k].t, typeof ACT[k].s === 'function' ? ACT[k].s(s) : ACT[k].s, s.done[k], !s.done.cards)).join('') +
            row('check', 'test', 'Check test', s.checkPct != null ? 'Last time ' + s.checkPct + '%' : 'A short test', s.checkOk, !all) +
            '<button type="button" class="dw-act big' + (s.checkOk ? '' : ' lock') + '" data-a="examIntro"' + (s.checkOk ? '' : ' aria-disabled="true"') + '><span class="ic">' + I(s.checkOk ? 'mic' : 'lock') + '</span><span class="tx"><b>Say the words to Luna</b><small>Say every word’s meaning aloud. Up to +' + XP + ' XP</small></span><span class="go">' + (s.checkOk ? 'Start' : 'Locked') + '</span></button>' +
            '</div>';
    };
    const row = (k, ic, t, sub, done, lock) => '<button type="button" class="dw-act' + (done ? ' done' : '') + (lock ? ' lock' : '') + '" data-a="act" data-k="' + k + '"' + (lock ? ' aria-disabled="true"' : '') + '><span class="ic">' + I(done ? 'check' : lock ? 'lock' : ic) + '</span><span class="tx"><b>' + esc(t) + '</b><small>' + esc(sub) + '</small></span><span class="go">' + (done ? 'Done' : lock ? 'Locked' : 'Start') + '</span></button>';
    function finishStep(k, line) {
        const s = S(); if (!s.done[k]) { s.done[k] = 1; save(); }
        VIEW = 'path'; paint(); if (line) say(line, 'happy');
    }

    /* --- match the pairs --- */
    const MT = { sel: null, left: 0, mis: 0, t0: 0, tm: 0 };
    VIEWS.match = () => {
        const ws = shuf(W()).slice(0, Math.min(8, W().length)), a = shuf(ws.map(x => ({ k: x.w, t: x.w }))), b = shuf(ws.map(x => ({ k: x.w, t: trText(x.w) })));
        MT.left = ws.length; MT.mis = 0; MT.sel = null; MT.t0 = Date.now();
        return backBtn() + '<div class="dw-ex-h"><h2 class="dw-h2">Match the pairs</h2><p class="dw-sub">Tap an English word, then its meaning in ' + esc(langOf(S().lang).n) + '.</p></div>' +
            '<div class="dw-box"><p class="dw-stat"><span>Time <b id="dw-mt">0s</b></span><span>Mistakes <b id="dw-mm">0</b></span></p><div class="dw-grid">' +
            a.map((x, i) => '<button type="button" class="dw-tile" data-a="mt" data-s="a" data-k="' + esc(x.k) + '" style="grid-column:1;grid-row:' + (i + 1) + '">' + esc(x.t) + '</button>').join('') +
            b.map((x, i) => '<button type="button" class="dw-tile" data-a="mt" data-s="b" data-k="' + esc(x.k) + '" style="grid-column:2;grid-row:' + (i + 1) + '">' + esc(x.t) + '</button>').join('') + '</div></div>';
    };
    AFTER.match = () => { clearInterval(MT.tm); MT.tm = setInterval(() => { const e = $('dw-mt'); if (e) e.textContent = Math.round((Date.now() - MT.t0) / 1000) + 's'; }, 500); };
    function matchTap(b) {
        if (b.classList.contains('ok')) return;
        if (!MT.sel || MT.sel.dataset.s === b.dataset.s) { if (MT.sel) MT.sel.classList.remove('sel'); MT.sel = b; b.classList.add('sel'); if (b.dataset.s === 'a') sayWord(b.dataset.k); return; }
        const a = MT.sel; MT.sel = null; a.classList.remove('sel');
        if (a.dataset.k === b.dataset.k) {
            a.classList.add('ok'); b.classList.add('ok'); MT.left--;
            if (!MT.left) { clearInterval(MT.tm); const sec = Math.round((Date.now() - MT.t0) / 1000); setTimeout(() => finishStep('match', MT.mis === 0 ? 'Wow, no mistakes in ' + sec + ' seconds!' : 'All pairs matched. Nice work.'), 450); }
        } else { MT.mis++; $('dw-mm').textContent = MT.mis; [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 420); }); }
    }

    /* --- multiple choice (grammar corner, speed round and the check test share it) --- */
    const Q = { list: [], i: 0, ok: 0, picked: false, kind: '', combo: 0, tm: 0, wrong: [] };
    VIEWS.grammar = () => {
        const g = S().g || offlineGrammar(W());
        Q.list = g.qs.map(q => Object.assign({}, q)); Q.i = 0; Q.ok = 0; Q.kind = 'grammar'; Q.wrong = [];
        return backBtn() + '<div class="dw-box"><div class="dw-rule"><h3>' + esc(g.title) + '</h3><p>' + esc(g.rule) + '</p>' + (g.ex && g.ex.length ? '<ul>' + g.ex.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>' : '') +
            '<button type="button" class="dw-say" data-a="sayrule" aria-label="Hear Luna explain">' + I('vol') + '</button></div><div id="dw-q"></div></div>';
    };
    AFTER.grammar = () => { paintQ(); const g = S().g; if (g) say(g.title + '. ' + g.rule, 'talk'); };
    function paintQ() {
        const q = Q.list[Q.i], box = $('dw-q'); if (!box || !q) return;
        const timed = Q.kind === 'speed';
        box.innerHTML = '<p class="dw-stat"><span>Question <b>' + (Q.i + 1) + '/' + Q.list.length + '</b></span><span>Right <b>' + Q.ok + '</b></span>' + (timed && Q.combo > 1 ? '<span class="dw-combo">Combo ×' + Q.combo + '</span>' : '') + '</p>' +
            '<div class="dw-bar' + (timed ? ' tm' : '') + '"><i id="dw-qb" style="width:' + (timed ? 100 : Q.i / Q.list.length * 100) + '%"></i></div>' +
            (q.spell ? '<p class="dw-q">Listen and type the word' + (q.hint ? '<br><small class="dw-sub">' + esc(q.hint) + '</small>' : '') + '</p><div class="dw-row"><button type="button" class="dw-say" data-a="sayq" aria-label="Hear the word">' + I('vol') + '</button></div>' +
                '<form data-f="spell" style="margin-top:12px"><input class="dw-in" id="dw-sp" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the word"><div class="dw-row end" style="margin-top:12px"><button class="dw-btn pri" type="submit">Check' + I('next') + '</button></div></form>'
                : '<p class="dw-q"' + (q.dir ? ' dir="rtl"' : '') + '>' + esc(q.q).replace('___', '<u style="text-decoration-thickness:2px">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>') + '</p><div class="dw-opts">' + q.o.map((o, i) => '<button type="button" class="dw-opt" data-a="pick" data-i="' + i + '"><em>' + String.fromCharCode(65 + i) + '</em><span>' + esc(o) + '</span></button>').join('') + '</div>') +
            '<div id="dw-qf"></div>';
        Q.picked = false;
        if (q.spell) { prepWords(Q.list.filter(x => x.spell).map(x => x.ans)); sayWord(q.ans); setTimeout(() => { try { $('dw-sp').focus({ preventScroll: true }); } catch (e) { } }, 250); }
        if (timed) { const b = $('dw-qb'); requestAnimationFrame(() => { b.style.transitionDuration = '5s'; b.style.width = '0%'; }); clearTimeout(Q.tm); Q.tm = setTimeout(() => answer(-1), 5000); }
    }
    function answer(i, typed) {
        if (Q.picked) return; Q.picked = true; clearTimeout(Q.tm);
        const q = Q.list[Q.i];
        let ok;
        if (q.spell) { ok = norm(typed) === norm(q.ans); }
        else { ok = i === q.a; D.querySelectorAll('#dw .dw-opt').forEach((b, k) => { b.disabled = true; if (k === q.a && Q.kind !== 'check') b.classList.add('right'); if (k === i && !ok) b.classList.add('wrong'); if (k === i && ok) b.classList.add('right'); }); }
        if (ok) { Q.ok++; Q.combo++; } else { Q.combo = 0; Q.wrong.push(q); }
        const last = Q.i >= Q.list.length - 1, fb = $('dw-qf');
        if (Q.kind === 'check') { setTimeout(() => nextQ(), 650); return; }   // in the check test the answers are not shown
        if (Q.kind === 'speed') { fb.innerHTML = '<div class="dw-fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right!' : i < 0 ? 'Time is up. It was “' + esc(q.o[q.a]) + '”.' : 'It was “' + esc(q.o[q.a]) + '”.') + '</div>'; setTimeout(() => nextQ(), ok ? 550 : 1300); return; }
        fb.innerHTML = '<div class="dw-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Right!' : 'The answer is “' + esc(q.o[q.a]) + '”.') + '</b>' + (q.why ? ' ' + esc(q.why) : '') + '</div><div class="dw-row end" style="margin-top:12px"><button type="button" class="dw-btn pri" data-a="qnext">' + (last ? 'Finish' : 'Next') + I('next') + '</button></div>';
    }
    function nextQ() {
        if (Q.i < Q.list.length - 1) { Q.i++; paintQ(); return; }
        const n = Q.list.length, pct = Math.round(Q.ok / n * 100);
        if (Q.kind === 'grammar') { if (Q.ok >= n - 1) finishStep('grammar', Q.ok === n ? 'Perfect grammar!' : 'Good, you know this rule.'); else resultBox('grammar', Q.ok + ' of ' + n, 'Get at least ' + (n - 1) + ' right. Read the rule again and try once more.'); }
        else if (Q.kind === 'speed') { if (Q.ok >= 7) finishStep('speed', Q.ok >= 9 ? 'Ha ha, you are fast! ' + Q.ok + ' out of ten.' : Q.ok + ' out of ten. Well done.'); else resultBox('speed', Q.ok + ' / ' + n, 'You need 7 or more. Have another go, you are getting faster.'); }
        else if (Q.kind === 'check') checkDone(pct);
    }
    function resultBox(k, big, msg) {
        const m = $('dw-main'); m.innerHTML = '<div class="dw-wrap">' + backBtn() + '<div class="dw-res"><p class="dw-big">' + esc(big) + '</p><p class="dw-p">' + esc(msg) + '</p><div class="dw-row" style="justify-content:center;margin-top:16px"><button type="button" class="dw-btn pri" data-a="act" data-k="' + k + '">' + I('retry') + 'Try again</button></div></div></div>';
        say(msg, 'sad');
    }
    /* --- speed round --- */
    function mcqWord(x, rev) {
        const others = shuf(W().filter(y => y !== x)).slice(0, 3);
        if (rev) { const o = shuf([x].concat(others)); return { q: trText(x.w), o: o.map(y => y.w), a: o.indexOf(x), w: x.w, dir: langOf(S().lang).rtl }; }
        const o = shuf([x].concat(others)); return { q: x.w, o: o.map(y => trText(y.w)), a: o.indexOf(x), w: x.w };
    }
    VIEWS.speed = () => {
        const base = shuf(W()); Q.list = []; for (let i = 0; i < 10; i++) Q.list.push(mcqWord(base[i % base.length], i % 2 === 1));
        Q.i = 0; Q.ok = 0; Q.kind = 'speed'; Q.combo = 0; Q.wrong = [];
        return backBtn() + '<div class="dw-ex-h"><h2 class="dw-h2">Speed round</h2><p class="dw-sub">5 seconds for each one. Keep the combo going.</p></div><div class="dw-box" id="dw-q"></div>';
    };
    AFTER.speed = () => paintQ();
    /* --- build the sentence --- */
    const BD = { i: 0, list: [], ans: [], tries: 0 };
    VIEWS.build = () => {
        BD.list = (S().b || []).slice(0, 3); BD.i = 0;
        if (!BD.list.length) { setTimeout(() => finishStep('build'), 30); return ''; }
        return backBtn() + '<div class="dw-ex-h"><h2 class="dw-h2">Build the sentence</h2><p class="dw-sub">Tap the words in the right order.</p></div><div class="dw-box" id="dw-bd"></div>';
    };
    AFTER.build = () => paintBuild();
    const toks = (s) => String(s).replace(/\s+/g, ' ').trim().split(' ');
    function paintBuild() {
        const box = $('dw-bd'); if (!box) return; const s = BD.list[BD.i]; const tk = toks(s);
        let order = shuf(tk.map((t, i) => i)); if (order.every((v, i) => v === i) && tk.length > 2) order = order.reverse();
        BD.ans = []; BD.tries = 0;
        box.innerHTML = '<p class="dw-stat"><span>Sentence <b>' + (BD.i + 1) + '/' + BD.list.length + '</b></span></p><div class="dw-ans" id="dw-ba" aria-live="polite"></div><div class="dw-pool" id="dw-bp">' +
            order.map(i => '<button type="button" class="dw-tok" data-a="bt" data-i="' + i + '">' + esc(tk[i]) + '</button>').join('') + '</div><div id="dw-bf"></div>' +
            '<div class="dw-row end" style="margin-top:14px"><button type="button" class="dw-btn" data-a="bclear">' + I('retry') + 'Clear</button><button type="button" class="dw-btn pri" data-a="bcheck">Check' + I('check') + '</button></div>';
    }
    function buildPaintAns() {
        const tk = toks(BD.list[BD.i]); $('dw-ba').innerHTML = BD.ans.map((i, k) => '<button type="button" class="dw-tok" data-a="bu" data-k="' + k + '">' + esc(tk[i]) + '</button>').join('');
        D.querySelectorAll('#dw-bp .dw-tok').forEach(b => b.classList.toggle('used', BD.ans.indexOf(+b.dataset.i) >= 0));
    }
    function buildCheck() {
        const s = BD.list[BD.i], tk = toks(s), a = $('dw-ba');
        if (BD.ans.length < tk.length) { toast('Use all the words'); return; }
        const got = BD.ans.map(i => tk[i]).join(' ');
        if (norm(got) === norm(s)) {
            a.classList.add('ok'); sayWord(s);
            setTimeout(() => { a.classList.remove('ok'); if (BD.i < BD.list.length - 1) { BD.i++; paintBuild(); } else finishStep('build', 'Beautiful sentences!'); }, 1400);
        } else {
            BD.tries++; a.classList.add('no'); setTimeout(() => a.classList.remove('no'), 450);
            if (BD.tries >= 2) $('dw-bf').innerHTML = '<div class="dw-fb no">The right order: <b>' + esc(s) + '</b></div>';
        }
    }
    /* --- write with Luna --- */
    VIEWS.write = () => {
        const s = S();
        return backBtn() + '<div class="dw-ex-h"><h2 class="dw-h2">Write with Luna</h2><p class="dw-sub">' + esc(s.wp) + '</p></div><div class="dw-box"><div class="dw-chips" style="margin-bottom:12px">' + W().map(x => '<span class="dw-chip">' + esc(x.w) + '</span>').join('') + '</div>' +
            '<textarea class="dw-ta" id="dw-wt" maxlength="800" placeholder="Write here…" aria-label="Your sentences">' + esc(sessionStorage.getItem('dw_w') || '') + '</textarea>' +
            '<div class="dw-row end" style="margin-top:12px">' + (aiOk() ? '' : '<span class="dw-sub" style="flex:1">Luna needs the internet to check writing.</span>') + '<button type="button" class="dw-btn pri" data-a="wcheck">' + I('spark') + 'Check with Luna</button></div><div id="dw-wr" aria-live="polite"></div></div>';
    };
    AFTER.write = () => { const t = $('dw-wt'); if (t) t.addEventListener('input', () => { try { sessionStorage.setItem('dw_w', t.value); } catch (e) { } }); };
    async function writeCheck(btn) {
        const tx = ($('dw-wt').value || '').trim(), out = $('dw-wr');
        const used = W().filter(x => new RegExp('\\b' + x.w.replace(/[^a-z' -]/gi, '').slice(0, Math.max(3, x.w.length - 2)), 'i').test(tx));
        if (tx.split(/\s+/).length < 8 || used.length < 2) { toast('Write 2 sentences with at least 2 of today’s words'); return; }
        if (!aiOk()) { finishStep('write', 'Good. I will check your writing next time you are online.'); return; }
        btn.disabled = true; btn.innerHTML = '<span class="dw-think"><i></i></span>Luna is reading…';
        const sys = 'You are Luna, a kind but exact English teacher. The learner wrote sentences using today\'s words. Check grammar and whether each of today\'s words is used with the right meaning. "pass" is true when at least 2 of today\'s words are used correctly and there are no serious mistakes. Reply JSON only: {"pass":true|false,"used":["words used correctly"],"mistakes":[{"wrong":"","right":"","why":"max 16 words"}],"praise":"one short specific compliment","say":"one or two short spoken sentences of feedback"}';
        const j = await aiJson(sys, JSON.stringify({ words: W().map(x => x.w), task: S().wp, text: tx.slice(0, 800) }), { max: 700, temp: .3 });
        btn.disabled = false; btn.innerHTML = I('spark') + 'Check again';
        if (!j) { out.innerHTML = '<div class="dw-fb no">Luna could not check it right now. Try again.</div>'; return; }
        const mis = (j.mistakes || []).filter(m => m && m.wrong && m.right).slice(0, 6);
        out.innerHTML = '<div class="dw-fb ' + (j.pass ? 'ok' : 'no') + '"><b>' + (j.pass ? 'Luna says: well done!' : 'Almost. Fix these and check again.') + '</b> ' + esc(j.praise || '') + '</div>' +
            (mis.length ? '<ul class="dw-mis">' + mis.map(m => '<li><s>' + esc(m.wrong) + '</s> → <u>' + esc(m.right) + '</u>' + (m.why ? '<br><span class="dw-sub">' + esc(m.why) + '</span>' : '') + '</li>').join('') + '</ul>' : '') +
            (j.pass ? '<div class="dw-row end" style="margin-top:12px"><button type="button" class="dw-btn pri" data-a="wdone">Continue' + I('next') + '</button></div>' : '');
        if (j.say) say(String(j.say), j.pass ? 'happy' : 'talk');
        if (j.pass) { const s = S(); s.done.write = 1; save(); try { sessionStorage.removeItem('dw_w'); } catch (e) { } }
    }

    /* --- the check test --- */
    let checkHidden = null;
    VIEWS.check = () => {
        const ws = shuf(W()), list = [];
        ws.forEach((x, i) => {
            const k = i % 3;
            if (k === 2) list.push({ spell: 1, ans: x.w, hint: (x.def ? x.def : x.pos) });
            else list.push(mcqWord(x, k === 1));
        });
        Q.list = list.slice(0, Math.max(6, Math.min(10, list.length))); Q.i = 0; Q.ok = 0; Q.kind = 'check'; Q.wrong = [];
        prepWords(Q.list.filter(x => x.spell).map(x => x.ans));
        return '<div class="dw-ex-h"><h2 class="dw-h2">Check test</h2><p class="dw-sub">No hints on the way. See how many words you remember.</p></div><div class="dw-box" id="dw-q"></div>';
    };
    AFTER.check = () => {
        paintQ();
    };
    function checkDone(pct) {
        D.removeEventListener('visibilitychange', checkHidden);
        const s = S();
        s.checkOk = 1; s.checkPct = pct; save(); VIEW = 'path'; paint();
        say('You got ' + pct + ' percent! ' + (pct >= 80 ? 'Great!' : 'Good try.') + ' Now say the words to me.', pct >= 80 ? 'happy' : 'talk');
    }

    /* ===================== THE SPOKEN QUIZ: Luna says each word, the learner says its meaning. No camera, no fail. ===================== */
    const EX = { on: false, media: null, i: 0, order: [], res: [], abort: 0, wake: null };
    VIEWS.examIntro = () => {
        const s = S(), L = langOf(s.lang);
        return backBtn() + '<section class="dw-intro"><div class="dw-tea"><p class="dw-cap"></p></div><div class="dw-side"><h1 class="dw-h1">Say the words with Luna</h1>' +
            '<p class="dw-p">I say each English word. You say its meaning in ' + esc(L.n) + ', out loud.</p>' +
            '<div class="dw-card"><ul class="dw-rules">' +
            '<li>' + I('mic') + 'Only the microphone is used. Luna listens to your answer and nothing else.</li>' +
            '<li>' + I('retry') + 'Wrong answer? You get one more try. Then we go to the next word.</li>' +
            '<li>' + I('star') + 'Every right word gives you XP. At the end you see the words to repeat.</li></ul></div>' +
            '<div class="dw-row"><button type="button" class="dw-btn gold" data-a="examGo">' + I('mic') + 'Start</button></div>' +
            '<p class="dw-sub" id="dw-exerr" role="alert"></p></div></section>';
    };
    AFTER.examIntro = () => { setTimeout(() => say('Now I say the words and you tell me what they mean. Ready when you are.', 'talk'), 300); };
    VIEWS.exam = () => '<div class="dw-exam"><div class="dw-tea"></div><p class="dw-cap"></p>' +
        '<div class="dw-dock"><div class="dw-mic" id="dw-mic">' + I('mic') + '<span id="dw-mt">Luna is getting ready…</span><span class="dw-wave" id="dw-wv">' + '<i></i>'.repeat(9) + '</span></div><div class="dw-dots" id="dw-dots"></div>' +
        '<div class="dw-row" style="justify-content:center;margin-top:10px"><button type="button" class="dw-btn" data-a="exStop">' + I('back') + 'Stop</button></div></div></div>';
    function micState(on, txt) { const m = $('dw-mic'); if (m) m.classList.toggle('on', !!on); const t = $('dw-mt'); if (t) t.textContent = txt; }
    function dots() { const d = $('dw-dots'); if (!d) return; d.innerHTML = EX.order.map((x, k) => '<i class="' + (k === EX.i ? 'now' : EX.res[k] === true ? 'ok' : EX.res[k] === false ? 'no' : '') + '"></i>').join(''); }
    async function examGo(btn) {
        const err = $('dw-exerr');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { if (err) err.textContent = 'This browser cannot use the microphone. Open LunaRise in Chrome.'; return; }
        btn.disabled = true; btn.innerHTML = '<span class="dw-think"><i></i></span>Opening the microphone…';
        try { EX.media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
        catch (e) { btn.disabled = false; btn.innerHTML = I('mic') + 'Try again'; if (err) err.textContent = 'Luna needs your microphone. Allow it in the browser (the lock icon next to the address), then try again.'; return; }
        Object.assign(EX, { on: true, abort: 0, i: 0, res: [], t0: Date.now() });
        EX.order = shuf(W().map((x, i) => i));
        try { EX.wake = await navigator.wakeLock.request('screen'); } catch (e) { }
        VIEW = 'exam'; paint(); dots();
        micState(false, 'Listen to Luna');
        await say('Great. Let’s begin!', 'happy', 'listen');
        await runWords();
    }
    const ASK = ['What is “{w}” in {L}?', 'Next word: “{w}”. What does it mean in {L}?', 'Tell me, what is “{w}” in {L}?', 'Okay, “{w}”. Say it in {L}.', 'And “{w}”? In {L}, please.', 'How do you say “{w}” in {L}?'];
    const RIGHT = [['Yes! Exactly.', 'happy'], ['Perfect, well done.', 'happy'], ['That’s it. Lovely!', 'happy'], ['Correct! You really learned it.', 'happy'], ['Ha ha, too easy for you!', 'laugh'], ['Yes, great job.', 'happy']];
    const AGAIN = ['Hmm, not quite. Think again and try once more.', 'No, that’s not it. One more try.', 'Close, but no. Take a breath and try again.'];
    const MOVE = ['Not this time. We will look at it at the end. Next word.', 'Okay, let’s go on. You will see it at the end.', 'Not quite. Next one.'];
    const SILENT = ['I can’t hear you. Please say it a little louder.', 'Say it out loud for me, please.'];
    async function runWords() {
        const L = langOf(S().lang).n;
        for (EX.i = 0; EX.i < EX.order.length && EX.on; EX.i++) {
            const x = W()[EX.order[EX.i]]; dots();
            let tries = 0, silent = 0, done = false;
            const askLine = pick(ASK).replace('{w}', x.w).replace('{L}', L);
            if (EX.i + 1 < EX.order.length) { const nx = W()[EX.order[EX.i + 1]]; prefetch(ASK[0].replace('{w}', nx.w).replace('{L}', L)); }
            while (!done && EX.on) {
                const ab = EX.abort;
                micState(false, 'Listen to Luna');
                await say(tries || silent ? '“' + x.w + '”. In ' + L + '?' : askLine, 'talk', 'listen');
                if (!EX.on) return; if (ab !== EX.abort) continue;
                const r = await listen(ab);
                if (!EX.on) return; if (r.aborted || ab !== EX.abort) continue;
                if (!r.blob) { silent++; if (silent >= 3) { tries++; silent = 0; } if (tries >= 2) { EX.res[EX.i] = false; done = true; await say(pick(MOVE), 'talk', 'listen'); break; } await say(pick(SILENT), 'talk', 'listen'); continue; }
                micState(false, 'Luna is listening to your answer…'); if (TEA) TEA.set('think');
                const heard = await transcribe(r.blob);
                if (!EX.on) return; if (ab !== EX.abort) continue;
                if (!heard) { silent++; await say(pick(SILENT), 'talk', 'listen'); continue; }
                const ok = await judge(x, heard);
                if (!EX.on) return; if (ab !== EX.abort) continue;
                if (ok) { EX.res[EX.i] = true; done = true; const r2 = pick(RIGHT); dots(); await say(r2[0], r2[1], 'listen'); }
                else { tries++; if (tries >= 2) { EX.res[EX.i] = false; done = true; dots(); await say(pick(MOVE), 'talk', 'listen'); } else await say(pick(AGAIN), 'talk', 'listen'); }
            }
        }
        if (!EX.on) return;
        finishQuiz();
    }
    /* record one spoken answer: starts when the learner speaks, ends after a short silence */
    function listen(ab) {
        if (LOCAL && window.__dwListen) return window.__dwListen(ab);
        return new Promise((res) => {
            const tr = EX.media && EX.media.getAudioTracks()[0]; if (!tr) return res({ blob: null });
            const ms = new MediaStream([tr]);
            const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
            let rec; try { rec = new MediaRecorder(ms, mime ? { mimeType: mime } : undefined); } catch (e) { return res({ blob: null }); }
            const c = vctx(); let an = null, src = null; try { src = c.createMediaStreamSource(ms); an = c.createAnalyser(); an.fftSize = 512; src.connect(an); } catch (e) { }
            const ch = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) ch.push(e.data); };
            let spoke = 0, quietAt = 0, t0 = performance.now(), fin = false, floor = .012;
            const bars = D.querySelectorAll('#dw-wv i'), a = new Uint8Array(512);
            micState(true, 'Speak now');
            const end = (why) => {
                if (fin) return; fin = true; clearInterval(iv);
                try { src && src.disconnect(); } catch (e) { }
                bars.forEach(b => { b.style.height = '4px'; });
                const done = () => res(why === 'abort' ? { aborted: true } : { blob: spoke ? new Blob(ch, { type: rec.mimeType || 'audio/webm' }) : null });
                if (rec.state !== 'inactive') { rec.onstop = done; try { rec.stop(); } catch (e) { done(); } } else done();
            };
            const iv = setInterval(() => {
                if (!EX.on || ab !== EX.abort) return end('abort');
                let v = 0; if (an) { an.getByteTimeDomainData(a); let s = 0; for (let i = 0; i < a.length; i++) { const x = (a[i] - 128) / 128; s += x * x; } v = Math.sqrt(s / a.length); }
                bars.forEach((b, i) => { b.style.height = (4 + Math.min(18, v * 260 * (0.6 + 0.4 * Math.sin(i * 1.7 + performance.now() / 90)))) + 'px'; });
                const now = performance.now();
                if (now - t0 < 400) { floor = Math.max(floor, v * 1.6); return; }
                const loud = v > Math.max(.02, floor);
                if (loud) { if (!spoke) spoke = now; quietAt = 0; }
                else if (spoke) { quietAt = quietAt || now; if (now - quietAt > 1100 && now - spoke > 350) end('ok'); }
                if (!spoke && now - t0 > 7000) end('silent');
                if (now - t0 > 11000) end('max');
            }, 60);
            try { rec.start(250); } catch (e) { end('abort'); }
        });
    }
    const WLANG = { 'zh-CN': 'zh' };
    async function transcribe(blob) {
        if (!aiOk() || !blob || blob.size < 1200) return '';
        if (LOCAL && window.__dwHeard) return window.__dwHeard();
        const L = S().lang, lc = WLANG[L] || L.split('-')[0], ext = /mp4|m4a/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
        for (const [model, useLang] of [['gpt-4o-mini-transcribe', true], ['whisper-1', true], ['whisper-1', false]]) {
            try {
                const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); if (useLang) fd.append('language', lc); fd.append('response_format', 'json');
                fd.append('prompt', 'A student says one word or a short phrase in ' + langOf(L).n + '.');
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd });
                if (r.ok) { const j = await r.json(); const tx = String(j.text || '').trim(); return /^(thank you\.?|thanks for watching\.?|you\.?|\.|продолжение следует\.?)$/i.test(tx) ? '' : tx.slice(0, 120); }
            } catch (e) { }
        }
        return '';
    }
    function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
    /* is the answer right? A close match to a known translation is right at once; otherwise Luna (the AI) decides */
    async function judge(x, heard) {
        const t = trOf(x.w), h = norm(heard);
        if (!h || h === norm(x.w)) return false;
        const cands = t ? [t.m].concat(t.a || []).map(norm).filter(Boolean) : [];
        for (const c of cands) { if (h === c || (' ' + h + ' ').indexOf(' ' + c + ' ') >= 0) return true; if (c.length >= 5 && lev(h, c) <= Math.floor(c.length / 5)) return true; }
        if (!aiOk()) return false;
        const sys = 'You are an exact but fair English teacher. A learner was asked for the ' + langOf(S().lang).n + ' meaning of an English word and answered aloud (speech-to-text, it may have small spelling errors). ' +
            'Say correct=true only if the answer really means the English word here (synonyms and other correct translations are fine, other word forms of the right meaning are fine). Say false for a wrong meaning, the English word repeated, a guess with several different words, or nothing. Reply JSON only: {"correct":true|false}';
        const j = await aiJson(sys, JSON.stringify({ word: x.w, pos: x.pos, meaning: x.def, known_translations: t ? [t.m].concat(t.a || []) : [], answer: heard }), { max: 30, temp: 0, ms: 15000 });
        return !!(j && j.correct === true);
    }
    function stopExam(quiet) {
        if (!EX.on && !EX.media) return;
        EX.on = false; EX.abort++;
        try { EX.media && EX.media.getTracks().forEach(t => t.stop()); } catch (e) { } EX.media = null;
        try { EX.wake && EX.wake.release(); } catch (e) { } EX.wake = null;
        if (!quiet) hush();
    }
    /* the end of the quiz: never a fail. XP for every right word; the missed words are shown to repeat */
    function finishQuiz() {
        const s = S();
        stopExam(true);
        const n = EX.order.length, right = EX.res.filter(Boolean).length, pct = n ? Math.round(right / n * 100) : 0, xp = Math.round(XP * right / Math.max(1, n));
        const firstTime = !s.passed;
        s.passed = 1; s.stage = 'done'; s.checkOk = 1; s.last = { right, n, sec: Math.round((Date.now() - (EX.t0 || Date.now())) / 1000), miss: EX.order.filter((k, i) => EX.res[i] !== true).map(k => W()[k].w) };
        W().forEach((x, i) => { if (EX.res[EX.order.indexOf(i)] === true) { const lw = x.w.toLowerCase(); if (s.learned.indexOf(lw) < 0) s.learned.push(lw); } });
        if (s.learned.length > 1500) s.learned = s.learned.slice(-1200);
        try { const u = U(); u.savedWords = Array.isArray(u.savedWords) ? u.savedWords : []; W().forEach(x => { if (u.savedWords.indexOf(x.w) < 0) u.savedWords.push(x.w); }); } catch (e) { }
        let paid = false;
        if (firstTime) {
            if (CTX) { paid = true; try { CTX.onPass && CTX.onPass({ n, right, pct }); } catch (e) { } }
            else try { if (window.LC && LC._done) paid = !!LC._done('words', pct, right + ' of ' + n + ' words said right'); } catch (e) { }
            if (!paid && xp) { try { const u = U(); u.gamePts = (u.gamePts || 0) + xp; } catch (e) { } }
        }
        s.xp = firstTime ? xp : (s.xp || 0);
        save();
        VIEW = 'passed'; paint();
        if (firstTime) countXP(xp);
        if (right === n) try { triggerConfetti(); } catch (e) { }
        say(right === n ? 'Wonderful! You knew every single word. I’m really proud of you!' : 'Well done! You knew ' + right + ' of ' + n + ' words. Look at the others once more, and you will remember them.', right === n ? 'laugh' : 'happy');
    }
    function countXP(to) {
        const s = S(), xv = $('dw-xpv'), box = $('dw-xp'); const t0 = performance.now();
        const f = (now) => { const p = Math.min(1, (now - t0) / 1400); const v = Math.round(to * (1 - Math.pow(1 - p, 3))); if (xv) xv.textContent = v; if (p < 1) requestAnimationFrame(f); else { s.xp = to; save(); if (box) { box.classList.add('pop'); setTimeout(() => box.classList.remove('pop'), 700); } } };
        requestAnimationFrame(f);
    }
    VIEWS.passed = () => {
        const s = S(), L = s.last || { right: W().length, n: W().length, miss: [] }, miss = new Set((L.miss || []).map(w => w.toLowerCase()));
        return '<section class="dw-intro"><div class="dw-tea"><p class="dw-cap"></p></div><div class="dw-side"><h1 class="dw-h1">' + L.right + ' of ' + L.n + ' words right</h1>' +
            '<p class="dw-p">' + (miss.size ? 'Repeat the words in orange. They are in your flashcards too.' : 'Every word is right. The words are in your flashcards now.') + (CTX ? ' Your teacher can see it.' : ' New words tomorrow.') + '</p>' +
            '<div class="dw-xp" id="dw-xp"><b id="dw-xpv">' + (s.xp || 0) + '</b><span>XP</span></div>' +
            '<div class="dw-card"><p class="dw-lab">Today’s words</p><div class="dw-chips">' + W().map(x => '<span class="dw-chip"' + (miss.has(x.w.toLowerCase()) ? ' style="background:#fff1e0;color:#9a4a00;border-color:#f6b26b"' : '') + '>' + esc(x.w) + ' · ' + esc(trText(x.w)) + '</span>').join('') + '</div></div>' +
            '<div class="dw-row"><button type="button" class="dw-btn" data-a="examIntro">' + I('retry') + 'Say them again</button><button type="button" class="dw-btn pri" data-a="close">' + I('check') + 'Done</button></div></div></section>';
    };
    VIEWS.failed = () => VIEWS.intro();

    /* ---------- taps ---------- */
    function stopTimers() { clearInterval(MT.tm); clearTimeout(Q.tm); if (checkHidden) D.removeEventListener('visibilitychange', checkHidden); }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL || !EL.contains(b)) return;
        if (b.getAttribute('aria-disabled') === 'true') { toast(b.dataset.a === 'examIntro' ? 'Do the check test first' : 'Finish the earlier steps first'); return; }
        const a = b.dataset.a, s = S();
        switch (a) {
            case 'close': close(); break;
            case 'langmenu': langSheetDW(); break;
            case 'start': s.stage = 'learn'; save(); FC.q = []; go('cards'); break;
            case 'restart': FC.q = []; s.stage = 'learn'; save(); go('cards'); break;
            case 'flip': if (e.target.closest('.dw-say')) break; $('dw-card').classList.toggle('flip'); FC.flip = !FC.flip; break;
            case 'sayw': { const x = W()[FC.q[0]]; if (x) sayWord(x.w, b); break; }
            case 'sayex': { const x = W()[FC.q[0]]; if (x && x.ex) sayWord(x.ex, b); break; }
            case 'again': { if (!FC.flip) { $('dw-card').classList.add('flip'); FC.flip = true; break; } FC.q.push(FC.q.shift()); paintCard(); break; }
            case 'know': {
                if (!FC.flip) { $('dw-card').classList.add('flip'); FC.flip = true; break; }
                FC.q.shift();
                if (!FC.q.length) { s.done.cards = 1; s.stage = 'practice'; save(); finishStep('cards', 'You met all ' + W().length + ' words. Now let’s play with them!'); }
                else paintCard();
                break;
            }
            case 'path': go('path'); break;
            case 'act': { const k = b.dataset.k; if (k === 'cards') { FC.q = []; go('cards'); } else go(k); break; }
            case 'mt': matchTap(b); break;
            case 'pick': answer(+b.dataset.i); break;
            case 'qnext': nextQ(); break;
            case 'sayq': { const q = Q.list[Q.i]; if (q && q.ans) sayWord(q.ans, b); break; }
            case 'sayrule': { const g = s.g; if (g) say(g.title + '. ' + g.rule, 'talk'); break; }
            case 'bt': { const i = +b.dataset.i; if (BD.ans.indexOf(i) < 0) { BD.ans.push(i); buildPaintAns(); } break; }
            case 'bu': { BD.ans.splice(+b.dataset.k, 1); buildPaintAns(); break; }
            case 'bclear': BD.ans = []; buildPaintAns(); break;
            case 'bcheck': buildCheck(); break;
            case 'wcheck': writeCheck(b); break;
            case 'wdone': finishStep('write'); break;
            case 'examIntro': go('examIntro'); break;
            case 'examGo': examGo(b); break;
            case 'exStop': stopExam(); go('path'); break;
        }
    }
    D.addEventListener('submit', (e) => { const f = e.target; if (!EL || !EL.contains(f)) return; e.preventDefault(); if (f.dataset.f === 'spell') answer(-1, ($('dw-sp') || {}).value || ''); }, true);

    window.LRDW = { open, close: () => close(), state: S, ctx: () => CTX, _ex: EX, _judge: judge, _go: (v) => go(v) };
})();
