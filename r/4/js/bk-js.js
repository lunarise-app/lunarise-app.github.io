
/* ===================== BOOK MAKER (Reading Lab) =====================
   The learner writes any topic, in any language, and gets a long illustrated book in English at their level.
   The AI plans the book (characters, arc, chapters), then writes the chapters three at a time; real photos come
   from Wikimedia Commons. Books are kept on this device. Tap any word: it is spoken aloud and shown in the
   site's 14 languages. No questions, no exercises — just a book to enjoy. */
(function () {
    'use strict';
    const MODEL = 'gpt-4o', FAST = 'gpt-4o-mini';
    const $ = (id) => document.getElementById(id);
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 400);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const LANGS = (window.LRW && LRW.langs && LRW.langs.length >= 14) ? LRW.langs : [
        { c: 'uz', n: 'Uzbek', nat: 'Oʻzbekcha', f: '🇺🇿' }, { c: 'ru', n: 'Russian', nat: 'Русский', f: '🇷🇺' },
        { c: 'tr', n: 'Turkish', nat: 'Türkçe', f: '🇹🇷' }, { c: 'kk', n: 'Kazakh', nat: 'Қазақ тілі', f: '🇰🇿' },
        { c: 'ky', n: 'Kyrgyz', nat: 'Кыргызча', f: '🇰🇬' }, { c: 'tg', n: 'Tajik', nat: 'Тоҷикӣ', f: '🇹🇯' },
        { c: 'ar', n: 'Arabic', nat: 'العربية', f: '🇸🇦', rtl: 1, rom: 1 }, { c: 'zh-CN', n: 'Chinese', nat: '中文', f: '🇨🇳', rom: 1 },
        { c: 'ja', n: 'Japanese', nat: '日本語', f: '🇯🇵', rom: 1 }, { c: 'ko', n: 'Korean', nat: '한국어', f: '🇰🇷', rom: 1 },
        { c: 'hi', n: 'Hindi', nat: 'हिन्दी', f: '🇮🇳', rom: 1 }, { c: 'es', n: 'Spanish', nat: 'Español', f: '🇪🇸' },
        { c: 'fr', n: 'French', nat: 'Français', f: '🇫🇷' }, { c: 'de', n: 'German', nat: 'Deutsch', f: '🇩🇪' }];
    const LN = (c) => LANGS.find((l) => l.c === c);
    function mainLang() {
        try { if (window.LRWX && LRWX.main) { const c = LRWX.main(); if (LN(c)) return c; } } catch (e) { }
        const u = U(); return [u.xLang, u.ntLang].find((c) => LN(c)) || ((u.prefs || {}).lang === 'ru' ? 'ru' : 'uz');
    }
    /* words per chapter, paragraphs and reading speed for each level */
    const LV = {
        A2: { n: 'Elementary', w: 650, p: 10, wpm: 100 },
        B1: { n: 'Intermediate', w: 850, p: 11, wpm: 130 },
        B2: { n: 'Upper-intermediate', w: 1000, p: 12, wpm: 160 },
        C1: { n: 'Advanced', w: 1150, p: 12, wpm: 190 }
    };
    const LV_RULE = {
        A2: 'Very simple grammar: present simple and continuous, past simple, can, must, going to, comparatives. Sentences of at most 14 words. Only the 1500 most common English words, plus a few topic words explained by the context.',
        B1: 'Clear everyday English: past and present perfect, first conditional, simple passive, linking words (however, because, although). Sentences of 10-20 words. Mostly common vocabulary with some topic words.',
        B2: 'Natural, detailed English: all conditionals, passive, relative clauses, reported speech, collocations and some idioms. Sentences of 12-28 words. Some less common vocabulary.',
        C1: 'Rich, sophisticated English: complex sentences, inversion, hedging, precise and low-frequency vocabulary, irony and implied meaning. Varied sentence length.'
    };
    const lvRule = (lv) => { try { if (typeof RL_LV !== 'undefined' && RL_LV[lv] && RL_LV[lv].g) return RL_LV[lv].g; } catch (e) { } return LV_RULE[lv] || LV_RULE.B1; };
    const SIZES = [8, 12, 20], BATCH = 8, MORE = 4;
    const IDEAS = ['A robot who wants to be human', 'The Silk Road', 'Life on Mars in 2080', 'Amir Temur', 'A detective cat in Samarkand', 'The secrets of the ocean', 'How the internet works', 'A girl who becomes a football star', 'Dinosaurs', 'The last dragon of the mountains', 'Ancient Egypt', 'A time machine in Tashkent', 'Black holes', 'The first day at a new school', 'Coffee: a world story', 'A lost dog finds its way home'];
    const ICON = {
        back: '<path d="M15 5l-7 7 7 7"/>',
        x: '<path d="M6 6l12 12M18 6L6 18"/>',
        aa: '<path d="M3 18l4.5-12h1L13 18M4.6 14h6.8M15 18l3-8 3 8M15.9 15.6h4.2"/>',
        list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
        play: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 13"/>',
        slow: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9.5a3.4 3.4 0 0 1 0 5"/>',
        mark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
        marked: '<path d="M6 4h12v17l-6-4-6 4z" fill="currentColor"/>',
        pen: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
        next: '<path d="M9 5l7 7-7 7"/>',
        retry: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>'
    };
    const ic = (k, cls) => `<svg class="bk-ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

    /* ---------- preferences ---------- */
    const P = (() => { let p = {}; try { p = JSON.parse(localStorage.getItem('lr_bk_prefs') || '{}') || {}; } catch (e) { } return { fs: p.fs >= 15 && p.fs <= 28 ? p.fs : 19, th: ['night', 'paper', 'day'].includes(p.th) ? p.th : 'night', lv: LV[p.lv] ? p.lv : null, n: SIZES.includes(p.n) ? p.n : 12, mw: !!p.mw }; })();
    const prefSave = () => { try { localStorage.setItem('lr_bk_prefs', JSON.stringify(P)); } catch (e) { } };
    /* the learner's saved words (no limit on how many) */
    const SW = () => { const a = U().savedWords; return Array.isArray(a) ? a : []; };
    let svN = '', svS = new Set();
    const svSet = () => { const a = SW(); const key = a.length + '|' + a[0] + '|' + a[a.length - 1]; if (key !== svN) { svN = key; svS = new Set(a.map((x) => String(x).toLowerCase())); } return svS; };
    const usable = () => { const out = [], seen = new Set(), a = SW(); for (let i = a.length - 1; i >= 0 && out.length < 400; i--) { const w = String(a[i]).trim(); const k = w.toLowerCase(); if (/^[A-Za-z][A-Za-z' -]{1,24}$/.test(w) && !seen.has(k)) { seen.add(k); out.push(w); } } return out; };
    const curLv = () => P.lv || (() => { try { return LV[rl.gl] ? rl.gl : 'B1'; } catch (e) { return 'B1'; } })();

    /* ---------- storage: IndexedDB on this device (memory only if the browser blocks it) ---------- */
    let dbp = null;
    function db() {
        if (!dbp) dbp = new Promise((res, rej) => { try { const r = indexedDB.open('lunarise_books', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('b')) d.createObjectStore('b'); if (!d.objectStoreNames.contains('v')) d.createObjectStore('v'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
        return dbp;
    }
    async function idb(store, mode, fn) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction(store, mode), q = fn(tx.objectStore(store)); let out; if (q) q.onsuccess = () => { out = q.result; }; tx.oncomplete = () => res(out); tx.onerror = tx.onabort = () => rej(tx.error); }); }
    const BOOKS = new Map();
    let loaded = null;
    function loadAll() {
        if (!loaded) loaded = idb('b', 'readonly', (s) => s.getAll()).then((list) => { (list || []).forEach((b) => { if (!b || !b.id || BOOKS.has(b.id)) return; (b.ch || []).forEach((c) => { if (c.st === 'busy') c.st = 'wait'; }); if (b.st === 'plan' || b.st === 'write') b.st = 'pause'; BOOKS.set(b.id, b); }); }).catch(() => { });
        return loaded;
    }
    const saveT = {};
    function save(b, now) {
        clearTimeout(saveT[b.id]);
        const go = () => { if (BOOKS.get(b.id) !== b) return; idb('b', 'readwrite', (s) => s.put(b, b.id)).catch(() => { }); };
        if (now) go(); else saveT[b.id] = setTimeout(go, 600);
    }
    const sorted = () => [...BOOKS.values()].sort((a, b) => (b.created || 0) - (a.created || 0));

    /* ---------- AI ---------- */
    const aiOK = () => { try { return typeof aiKey === 'function' && !!aiKey(); } catch (e) { return false; } };
    const HARD = ['noai', 'key', 'quota', 'limit'];
    const errText = (e) => { try { return aiErrText(e); } catch (x) { return 'Could not reach the AI. Check your internet and try again.'; } };
    async function ai(sys, usr, max, temp, model) {
        if (!aiOK()) throw { code: 'noai' };
        const key = aiKey();
        const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model: model || MODEL, temperature: temp, max_tokens: max, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }] }) });
        if (!r.ok) {
            let c = ''; try { const j = await r.json(); c = String((j && j.error && j.error.code) || ''); } catch (e) { }
            if (c === 'limit') throw { code: 'limit' };
            if (r.status === 401 || c === 'key' || c === 'invalid_api_key') throw { code: 'key' };
            if (c === 'insufficient_quota' || (r.status === 429 && c !== 'rate_limit_exceeded')) throw { code: 'quota' };
            throw { code: r.status === 404 ? 'model' : 'upstream' };
        }
        const j = await r.json(); const m = j && j.choices && j.choices[0] && j.choices[0].message;
        return JSON.parse((m && m.content) || '{}');
    }
    async function aiTry(sys, usr, max, temp, ok) {
        let last = null;
        for (let t = 0; t < 3; t++) {
            try { const o = await ai(sys, usr, t === 2 ? Math.round(max * 0.8) : max, t ? Math.max(0.5, temp - 0.15) : temp, t === 2 ? FAST : MODEL); if (!ok || ok(o)) return o; }
            catch (e) { last = e; if (e && HARD.includes(e.code)) throw e; }
            await sleep(600 + t * 900);
        }
        throw last || { code: 'upstream' };
    }

    /* ---------- planning ---------- */
    const KIND = (b) => b.kind === 'nonfiction' ? 'narrative non-fiction (true and accurate)' : 'a novel';
    const PHOTO = 'Photo search words: 2-4 simple English words that name a REAL, photographable thing in the scene: a landscape, place, building, landmark, animal, plant, object, food or weather (e.g. "desert caravan camels", "old library shelves", "night sky stars", "Registan Samarkand"). Never character names, never actions or feelings. "q2": 1-2 broader words (e.g. "desert", "library").';
    const CH_SHAPE = '{"t": chapter title (2-6 words), "s": 2-3 sentences: exactly what happens or what is explained, with concrete details, "end": one sentence: how the chapter ends — a hook into the next chapter, "img": {"q": photo search words for this chapter, "q2": broader photo search words, "cap": a short picture caption (max 9 words)}}';
    function planFirstSys(b, k) {
        return `You are an award-winning author of graded readers (like Penguin Readers and Oxford Bookworms) for learners of English. The learner gives a TOPIC, in any language. Plan a long, gripping and meaningful book in English that is entirely about that topic, for CEFR ${b.lv} (${LV[b.lv].n}) readers.
- If the topic is factual (a science, a period of history, a place, a real person, a skill, a sport, a hobby…), write NARRATIVE NON-FICTION: true, accurate and specific — real people, places, dates, discoveries and short true stories told like an adventure. Never invent false facts.
- Otherwise write a NOVEL: memorable named characters, a clear goal, rising problems, surprises, an emotional climax and a satisfying ending with a meaningful message.
- Never refuse and never drift away from the topic. Keep it family-friendly.
The whole book has ${b.n} chapters. Return the book details and ONLY chapters 1-${k}; the rest will be planned later from your arc.
Reply ONLY with JSON: {"title": short catchy English title, "subtitle": one line, "kind": "novel" or "nonfiction", "genre": 1-3 words, "emoji": one emoji for the book, "blurb": 2-3 sentences of back-cover text that make people want to read it, "message": the book's meaningful idea in one sentence, "bible": 70-130 words: the main characters (name, age, look, personality) or the key real people and facts, the setting and the tone — everything that must stay consistent, "arc": 3-5 sentences: the shape of the whole book across all ${b.n} chapters (beginning, middle, turning point, climax near chapter ${Math.max(2, b.n - 1)}, ending in chapter ${b.n}), "cover": {"q": photo search words for the cover, "q2": broader words}, "chapters": [exactly ${k} objects ${CH_SHAPE}]}
${PHOTO}`;
    }
    function outline(b, focus) {
        return b.ch.map((c, i) => { const near = focus == null || Math.abs(i - focus) <= 1; const s = near ? c.s : (c.s.replace(/([.!?])\s/g, '$1\u0001').split('\u0001')[0] || c.s); return `${i + 1}. ${c.t} — ${s}`; }).join('\n');
    }
    function bookHead(b) {
        return `BOOK: "${b.title}"${b.subtitle ? ' — ' + b.subtitle : ''}. ${KIND(b)}, ${b.genre || 'story'}, for CEFR ${b.lv} readers. Topic asked for: ${b.topic}
MESSAGE: ${b.message}
STORY BIBLE (keep names, facts and details exactly consistent): ${b.bible}
ARC: ${b.arc}${b.arc2 ? '\nNEW PART: ' + b.arc2 : ''}${b.words && b.words.length ? '\nLEARNER\'S SAVED WORDS: ' + b.words.join(', ') + '. These are words the learner is studying: use several of them naturally in every chapter (in any grammatical form) so that across the book each one appears at least once, in a context that makes its meaning clear.' : ''}`;
    }
    function planNextSys(b, a, z) {
        return `You are the author of this graded reader and you are planning the rest of it.
${bookHead(b)}
CHAPTERS SO FAR:
${outline(b)}
Plan chapters ${a}-${z} of ${b.n}. Follow the arc closely; ${z >= b.n ? 'chapter ' + b.n + ' is the last one and must give a satisfying, meaningful ending' : 'keep building towards the climax'}. Do not repeat events that already happened.
Reply ONLY with JSON: {"chapters": [exactly ${z - a + 1} objects ${CH_SHAPE}]}
${PHOTO}`;
    }
    function planMoreSys(b, k) {
        return `You are the author of this graded reader. The reader loved it and wants more.
${bookHead(b)}
CHAPTERS SO FAR:
${outline(b)}
Plan ${k} NEW chapters (${b.ch.length + 1}-${b.ch.length + k}) that continue the book as a new part: for a novel, a fresh challenge for the same characters that grows naturally from the ending; for non-fiction, new and fascinating sides of the topic that were not covered yet. The last new chapter must close this part well.
Reply ONLY with JSON: {"arc2": 2-3 sentences: the shape of this new part, "chapters": [exactly ${k} objects ${CH_SHAPE}]}
${PHOTO}`;
    }
    function normCh(x) {
        x = x || {}; const im = x.img || {};
        return { t: str(x.t || x.title, 70) || 'Chapter', s: str(x.s || x.summary, 700), end: str(x.end, 260), img: { q: str(im.q, 60), q2: str(im.q2, 40), cap: str(im.cap, 80) }, img2: { q: str(im.q2, 40) }, st: 'wait' };
    }
    const chOk = (o) => o && Array.isArray(o.chapters) && o.chapters.length && o.chapters.every((c) => c && (c.t || c.title));
    async function planBatch(b) {
        const have = b.ch.length;
        if (!have) {
            const k = Math.min(BATCH, b.n);
            const o = await aiTry(planFirstSys(b, k), `Topic: ${b.topic}\nLevel: ${b.lv}\nChapters in the whole book: ${b.n}${b.words && b.words.length ? '\nThe book must use these words the learner saved (plan the story so they fit naturally): ' + b.words.join(', ') : ''}`, 2600, 0.9, (o) => chOk(o) && o.title);
            Object.assign(b, { title: str(o.title, 80), subtitle: str(o.subtitle, 140), kind: o.kind === 'nonfiction' ? 'nonfiction' : 'novel', genre: str(o.genre, 40), emoji: str(o.emoji, 8) || '📖', blurb: str(o.blurb, 600), message: str(o.message, 300), bible: str(o.bible, 1400), arc: str(o.arc, 900) });
            b.cover = { q: str((o.cover || {}).q, 60), q2: str((o.cover || {}).q2, 40) };
            b.ch = o.chapters.slice(0, k).map(normCh);
            return;
        }
        const a = have + 1, z = Math.min(b.n, have + BATCH);
        const o = await aiTry(planNextSys(b, a, z), `Plan chapters ${a}-${z} now.`, 2300, 0.85, chOk);
        b.ch = b.ch.concat(o.chapters.slice(0, z - a + 1).map(normCh));
    }

    /* ---------- writing a chapter ---------- */
    function chSys(b, i, short) {
        const c = b.ch[i], L = LV[b.lv], W = Math.round(L.w * (short ? 0.75 : 1)), prev = i ? b.ch[i - 1] : null, last = i === b.n - 1;
        return `You are a gifted author of graded readers (like Penguin Readers and Oxford Bookworms) for learners of English.
LEVEL: CEFR ${b.lv} (${L.n}). ${lvRule(b.lv)}
${bookHead(b)}
OUTLINE:
${outline(b, i)}
YOUR TASK: write chapter ${i + 1} of ${b.n}: "${c.t}".
In this chapter: ${c.s}
${c.end ? 'End the chapter like this: ' + c.end : ''}
${prev ? 'The chapter before ended like this: ' + (prev.end || prev.s) + ' Continue naturally from there, without repeating it.' : 'This is the first chapter: open with a strong hook in the first two sentences and bring in the main characters (or the main question) and the setting.'}
${last ? 'This is the final chapter: give a satisfying, meaningful ending.' : ''}
STYLE: about ${W} words in ${L.p} paragraphs of 50-110 words. Show, don't tell: vivid sensory details, feelings and natural dialogue in double quotes for a novel; real facts, names, places, numbers and short true stories for non-fiction (never invent facts). Mix short and long sentences. Make hard topic words clear from the context. Only the events of THIS chapter — do not jump ahead.
DO NOT write: the chapter title or number, headings, lists, bullet points, questions to the reader, exercises, vocabulary notes, a spelled-out moral, or a summary.
Reply ONLY with JSON: {"paras": [${L.p} paragraph strings]}`;
    }
    function smart(t) {
        return String(t).replace(/\*\*|__|^#+\s*/g, '').replace(/(^|[\s([{—–-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([{—–-])'/g, '$1‘').replace(/'/g, '’').replace(/\s+/g, ' ').trim();
    }
    function cleanParas(o) {
        let a = o && (o.paras || o.paragraphs || o.text);
        if (typeof a === 'string') a = a.split(/\n\s*\n/);
        if (!Array.isArray(a)) return [];
        a = a.map((p) => smart(typeof p === 'string' ? p : (p && (p.text || p.p)) || '')).filter((p) => p && !/^chapter\s+\d+\b[^.]{0,60}$/i.test(p));
        if (a.length === 1) a = a[0].replace(/([.!?”])\s+(?=[A-Z“])/g, '$1\u0001').split('\u0001').reduce((acc, s) => { const l = acc[acc.length - 1]; if (l && l.split(' ').length < 70) acc[acc.length - 1] = l + ' ' + s; else acc.push(s); return acc; }, []);
        return a;
    }
    const wc = (paras) => paras.join(' ').split(/\s+/).filter(Boolean).length;
    async function writeCh(b, i) {
        const L = LV[b.lv];
        let last = null;
        for (let t = 0; t < 3; t++) {
            try {
                const short = t > 0, W = L.w * (short ? 0.75 : 1);
                const o = await ai(chSys(b, i, short), `Write chapter ${i + 1} of ${b.n} now: "${b.ch[i].t}".`, Math.round(W * 1.6) + 220, t ? 0.75 : 0.85, t === 2 ? FAST : MODEL);
                const p = cleanParas(o);
                if (p.length && wc(p) >= L.w * 0.4) return p;
            } catch (e) { last = e; if (e && HARD.includes(e.code)) throw e; }
            await sleep(700 + t * 1200);
        }
        if (last && last.code === 'model') throw last;
        return null;
    }

    /* ---------- the job: plan → write (3 at a time) → photos ---------- */
    const JOBS = {};
    let paintT = null;
    function emit() { clearTimeout(paintT); paintT = setTimeout(() => { paintT = null; try { paintShelf(); } catch (e) { } try { if (R.open) refreshView(); } catch (e) { console.warn('[bk]', e); } }, 120); }
    const running = (b) => !!JOBS[b.id];
    const needsWork = (b) => b.ch.length < b.n || b.ch.some((c) => !c.paras && c.st !== 'fail');
    async function run(b) {
        if (JOBS[b.id] || !BOOKS.has(b.id)) return;
        const J = JOBS[b.id] = { stop: false }; b.err = ''; b.st = b.ch.length ? 'write' : 'plan'; emit();
        let planning = b.ch.length < b.n;
        try {
            if (!b.ch.length) { await planBatch(b); if (J.stop) return; b.st = 'write'; save(b); emit(); }
            pics(b);
            const planner = (async () => { try { while (!J.stop && b.ch.length < b.n) { await planBatch(b); save(b); emit(); pics(b); } } finally { planning = false; } })();
            const worker = async () => {
                while (!J.stop) {
                    const i = b.ch.findIndex((c) => !c.paras && c.st === 'wait');
                    if (i < 0) { if (planning) { await sleep(700); continue; } return; }
                    const c = b.ch[i]; c.st = 'busy'; emit();
                    let p = null;
                    try { p = await writeCh(b, i); } catch (e) { c.st = 'wait'; throw e; }
                    if (!BOOKS.has(b.id)) return;
                    if (p) { c.paras = p; c.w = wc(p); c.st = 'ok'; } else c.st = 'fail';
                    save(b); emit();
                }
            };
            await Promise.all([planner, worker(), worker(), worker()]);
            b.st = b.ch.length >= b.n && b.ch.every((c) => c.paras) ? 'done' : 'pause';
            if (b.st === 'done') { try { pfFeed('exam', 'Reading Lab · book · ' + b.title); } catch (e) { } toast('📖 “' + b.title + '” is ready — ' + b.ch.length + ' chapters'); }
        } catch (e) {
            J.stop = true; b.st = 'err'; b.err = e && e.code === 'model' ? 'This AI model is not available on your key. Try again later.' : errText(e);
            b.ch.forEach((c) => { if (c.st === 'busy') c.st = 'wait'; });
        } finally { delete JOBS[b.id]; if (BOOKS.has(b.id)) { save(b, true); emit(); } }
    }

    /* ---------- photos: Wikimedia Commons, then Wikipedia; nothing found → a painted cover ---------- */
    const BAD = /\b(map|maps|logo|diagram|chart|graph|flag|coat of arms|emblem|seal|icon|symbol|scan|page|pdf|djvu|document|manuscript|letter|newspaper|poster|stamp|coin|banner|screenshot|signature|plan|blueprint|table|infographic|label|text|cover|title|font|ticket|certificate|chess problem|x-ray|microscop)/i;
    async function getJ(u, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 9000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } }
    const small = (u) => /\/thumb\//.test(u) ? u.replace(/\/\d+px-/, '/330px-') : u;
    const strip = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
    async function commons(q) {
        const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '24', gsrsearch: q + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1280', iiextmetadatafilter: 'Artist|LicenseShortName' });
        const j = await getJ('https://commons.wikimedia.org/w/api.php?' + p, 9000);
        const pages = ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)), out = [];
        pages.forEach((pg) => {
            const ii = (pg.imageinfo || [])[0]; if (!ii || !/jpe?g|webp|png/i.test(ii.mime || '')) return;
            const w = ii.width || 0, h = ii.height || 1, r = w / h; if (w < 900 || r < 1.15 || r > 2.4) return;
            if (BAD.test(String(pg.title || '').replace(/^File:/, ''))) return;
            const m = ii.extmetadata || {}, who = strip(m.Artist && m.Artist.value).slice(0, 42), lic = strip(m.LicenseShortName && m.LicenseShortName.value).slice(0, 24);
            const u = ii.thumburl || ii.url; if (!u) return;
            out.push({ u, th: small(u), cr: [who, lic, 'Wikimedia Commons'].filter(Boolean).join(' · '), href: ii.descriptionurl || '', png: /png/i.test(ii.mime) ? 1 : 0 });
        });
        return out.sort((a, b) => a.png - b.png);
    }
    async function wiki(q) {
        const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: q, gsrlimit: '8', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '1280', pilicense: 'free' });
        const j = await getJ('https://en.wikipedia.org/w/api.php?' + p, 9000);
        return ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)).filter((pg) => pg.thumbnail && pg.thumbnail.width >= 600 && pg.thumbnail.width / pg.thumbnail.height >= 1.05)
            .map((pg) => ({ u: pg.thumbnail.source, th: small(pg.thumbnail.source), cr: 'Wikipedia · ' + pg.title, href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_')) }));
    }
    async function findImg(qs, used) {
        qs = [...new Set(qs.map((q) => str(q, 60)).filter(Boolean))];
        for (const src of [commons, wiki]) for (const q of qs) {
            let a = []; try { a = await src(q); } catch (e) { }
            const hit = a.find((x) => !used.has(x.u)); if (hit) { used.add(hit.u); return { u: hit.u, th: hit.th, cr: hit.cr, href: hit.href }; }
        }
        return null;
    }
    const PICS = {};
    function pics(b) {
        if (PICS[b.id]) { PICS[b.id].again = true; return; }
        const job = PICS[b.id] = { again: false };
        (async () => {
            try {
                do {
                    job.again = false;
                    const used = new Set(); const all = [b.cover].concat(...b.ch.map((c) => [c.img, c.img2]));
                    all.forEach((s) => { if (s && s.im && s.im.u) used.add(s.im.u); });
                    const todo = [];
                    if (b.cover && !b.cover.im) todo.push([b.cover, [b.cover.q, b.cover.q2, b.topic.length < 50 ? b.topic : '']]);
                    b.ch.forEach((c) => { if (c.img && !c.img.im) todo.push([c.img, [c.img.q, c.img.q2]]); });
                    b.ch.forEach((c) => { if (c.img2 && !c.img2.im && c.img2.q) todo.push([c.img2, [c.img2.q + ' landscape', c.img2.q]]); });
                    let k = 0;
                    const go = async () => { while (k < todo.length) { const [slot, qs] = todo[k++]; if (!BOOKS.has(b.id)) return; const im = await findImg(qs, used); slot.im = im || { none: 1 }; save(b); emit(); } };
                    await Promise.all([go(), go()]);
                } while (job.again && BOOKS.has(b.id));
            } finally { delete PICS[b.id]; }
        })();
    }
    const hue = (s) => { let h = 7; for (const ch of String(s || '')) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };

    /* ---------- Reading Lab home: the Book Maker card and the shelf ---------- */
    let draft = '';
    function card() {
        const lv = curLv();
        const seg = (k, arr, on) => arr.map((x) => `<button type="button" class="${String(x[0]) === String(on) ? 'on' : ''}" aria-pressed="${String(x[0]) === String(on)}" onclick="BK.seg('${k}','${x[0]}',this)">${x[1]}</button>`).join('');
        const ideas = IDEAS.slice().sort(() => Math.random() - 0.5).slice(0, 5);
        return `<section class="bk-mk" id="bk-mk" aria-labelledby="bk-mk-h">
            <div class="bk-mk-top"><div class="bk-mk-books" aria-hidden="true"><i></i><i></i><i></i></div>
              <div><h3 id="bk-mk-h">Book Maker</h3><p>Write any topic — get a whole illustrated book at your level. Tap any word to hear it and see it in ${LANGS.length} languages.</p></div></div>
            <label class="bk-mk-in"><span class="bk-sr">Topic of your book</span><textarea id="bk-topic" class="lq-raw" rows="2" maxlength="160" placeholder="Any topic, any language — e.g. Amir Temur, okean sirlari" oninput="BK._draft(this.value)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();BK.create()}">${E(draft)}</textarea></label>
            <div class="bk-mk-ideas" aria-label="Ideas">${ideas.map((t) => `<button type="button" onclick="BK.idea(this)">${E(t)}</button>`).join('')}</div>
            ${mwHTML()}
            <div class="bk-mk-act"><div class="bk-mk-opts"><div><span>Level</span><div class="bk-seg" role="group" aria-label="Level">${seg('lv', Object.keys(LV).map((l) => [l, l]), lv)}</div></div>
              <div><span>Size</span><div class="bk-seg" role="group" aria-label="Number of chapters">${seg('n', SIZES.map((n) => [n, n + ' ch']), P.n)}</div></div></div>
            <button type="button" class="bk-mk-go" id="bk-go" onclick="BK.create()">${ic('pen')}<span>Write my book</span></button></div>
            <p class="bk-mk-msg" id="bk-msg" role="status"></p>
            <div class="bk-shelf-h"><h4>My books</h4><small>kept on this device</small></div>
            <div class="bk-shelf" id="bk-shelf">${shelfHTML()}</div>
        </section>`;
    }
    function mwHTML() {
        const all = SW(), list = usable(), n = all.length;
        if (!n) return `<div class="bk-mw" id="bk-mw"><div class="bk-mw-h"><b>My words</b><small>0 saved</small></div><p class="bk-mw-0">Hold any English word anywhere in LunaRise (or tap it in a book) and save it. Your saved words show up here, and Book Maker can write a whole book around them.</p></div>`;
        return `<div class="bk-mw" id="bk-mw"><div class="bk-mw-h"><b>My words</b><small>${n.toLocaleString('en')} saved</small><button type="button" class="bk-mw-all" onclick="BK.words()">See all</button></div>
            <div class="bk-mw-chips">${list.slice(0, 12).map((w) => `<button type="button" onclick="BK.word(this.textContent)">${E(w)}</button>`).join('')}</div>
            <label class="bk-mw-use"><input type="checkbox" id="bk-mw-on" ${P.mw ? 'checked' : ''} onchange="BK.useWords(this.checked)"><span class="bk-mw-sw" aria-hidden="true"></span><span><b>Build the book from my words</b><small>Up to 30 of your newest saved words appear in the story, so you meet them again in context.</small></span></label></div>`;
    }
    function coverHTML(b, size) {
        const im = b.cover && b.cover.im && b.cover.im.u ? b.cover.im : null, h = hue(b.title || b.topic);
        const t = b.title || b.topic;
        return `<span class="bk-book ${size || ''}" style="--h:${h}">${im ? `<img src="${E(size === 'sm' ? im.th : im.u)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : `<i class="bk-book-e">${E(b.emoji || '📖')}</i>`}
            <span class="bk-book-by">A LunaRise book · ${E(b.lv)}</span><span class="bk-book-t"><b>${E(t)}</b>${b.subtitle && size !== 'sm' ? `<small>${E(b.subtitle)}</small>` : ''}</span></span>`;
    }
    function shelfState(b) {
        const done = b.ch.filter((c) => c.paras).length;
        if (running(b) && !b.ch.length) return '<span class="bk-st live">Planning…</span>';
        if (running(b)) return `<span class="bk-st live">Writing ${done}/${b.n}</span>`;
        if (b.st === 'err' || (needsWork(b) && b.st !== 'done')) return `<span class="bk-st warn">${b.ch.length ? 'Paused · ' + done + '/' + b.n : 'Paused'}</span>`;
        const pos = b.pos || {};
        return pos.c || pos.y > 0.02 ? `<span class="bk-st">Chapter ${Math.min(b.ch.length, (pos.c || 0) + 1)} of ${b.ch.length}</span>` : `<span class="bk-st new">New · ${b.ch.length} chapters</span>`;
    }
    function shelfHTML() {
        const list = sorted();
        return list.length ? list.map((b) => `<button type="button" class="bk-shelf-b" onclick="BK.open('${b.id}')" aria-label="${E(b.title || b.topic)}">${coverHTML(b, 'sm')}${shelfState(b)}</button>`).join('') : '<p class="bk-shelf-0">Your books will appear here — write a topic above and tap “Write my book”.</p>';
    }
    function paintShelf() { const el = $('bk-shelf'); if (el) el.innerHTML = shelfHTML(); const m = $('bk-mw'); if (m) m.outerHTML = mwHTML(); }
    function mountCard() { loadAll().then(paintShelf); }

    async function create() {
        const inp = $('bk-topic'), msg = $('bk-msg'), t = str(inp ? inp.value : '', 160);
        const say = (m) => { if (msg) msg.textContent = m; };
        if (!t) { say('Write a topic first — any language is fine.'); if (inp) inp.focus(); return; }
        if (!aiOK()) { say(errText({ code: 'noai' })); return; }
        if (Object.keys(JOBS).length >= 2) { say('Two books are being written right now. Wait until one is ready, then start another.'); return; }
        await loadAll();
        const b = { id: 'bk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), v: 1, topic: t, lv: curLv(), n: P.n, created: Date.now(), st: 'plan', ch: [], cover: {}, pos: { c: 0, y: 0 }, title: '' };
        if (P.mw) { const ws = usable().slice(0, 30); if (ws.length >= 3) b.words = ws; }
        BOOKS.set(b.id, b); save(b, true); draft = ''; if (inp) inp.value = ''; say('');
        paintShelf(); openBook(b.id); run(b);
    }

    /* ---------- the reader ---------- */
    const R = { open: false, id: null, view: 'cover', ci: 0, depth: 0, sheet: null, aa: false, sig: '', del: 0 };
    const cur = () => BOOKS.get(R.id);
    let fontsOn = false;
    function fonts() { if (fontsOn) return; fontsOn = true; try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap'; document.head.appendChild(l); } catch (e) { } }
    function app() {
        let a = $('bk-app'); if (a) return a;
        a = document.createElement('div'); a.id = 'bk-app'; a.setAttribute('role', 'dialog'); a.setAttribute('aria-modal', 'true'); a.setAttribute('aria-label', 'Book reader'); a.hidden = true;
        a.addEventListener('scroll', onScroll, { passive: true });
        a.addEventListener('click', onTap);
        document.body.appendChild(a); return a;
    }
    /* a book's steps keep Reading Lab's own mark, so Reading Lab knows the learner is still inside Book Maker */
    function keep(o) { const st = history.state || {}; return st.rls ? Object.assign({ rls: st.rls }, o) : o; }
    function push(tag) { try { history.pushState(keep({ bk: tag }), ''); R.depth++; } catch (e) { } }
    function goBack() { if (R.depth > 0) { try { history.back(); return; } catch (e) { } } uiBack(); }
    function uiBack() {
        if (R.sheet) { closeSheetUI(); return; }
        R.aa = false;
        if (R.view === 'ch') { savePos(true); R.view = 'cover'; render(); const t = document.querySelector('#bk-app .bk-tc[data-i="' + R.ci + '"]'); if (t) t.scrollIntoView({ block: 'center' }); return; }
        closeUI();
    }
    addEventListener('popstate', () => { if (!R.open) return; R.depth = Math.max(0, R.depth - 1); uiBack(); });
    function openBook(id) {
        const b = BOOKS.get(id); if (!b) return;
        fonts(); stopVoice(); R.id = id; R.view = 'cover'; R.aa = false; R.del = 0;
        const a = app(); a.hidden = false; a.className = 'bk th-' + P.th;
        document.documentElement.classList.add('bk-lock');
        if (!R.open) { R.open = true; push('bk'); }
        render(); a.scrollTop = 0; requestAnimationFrame(() => a.classList.add('in'));
        if (!running(b) && b.st !== 'err' && needsWork(b)) run(b);
    }
    function closeUI() {
        savePos(true); stopVoice(); R.open = false; R.sheet = null; R.depth = 0;
        const a = $('bk-app'); if (a) { a.classList.remove('in'); setTimeout(() => { if (!R.open) { a.hidden = true; a.innerHTML = ''; } }, 260); }
        document.documentElement.classList.remove('bk-lock'); paintShelf();
    }
    const barSub = (b) => `Chapter ${R.ci + 1} of ${Math.max(b.n, b.ch.length)}`;
    function bar(b, inCh) {
        return `<header class="bk-bar"><button type="button" class="bk-ib" onclick="BK.back()" aria-label="${inCh ? 'Back to contents' : 'Close the book'}">${ic(inCh ? 'list' : 'back')}</button>
            <p class="bk-bar-t">${inCh ? `<b>${E(b.title)}</b><small id="bk-bsub">${barSub(b)}</small>` : '<b>My books</b>'}</p>
            <button type="button" class="bk-ib bk-aa-b${R.aa ? ' on' : ''}" onclick="BK.aa()" aria-label="Text size and colours" aria-expanded="${R.aa}">${ic('aa')}</button>
            ${inCh ? '<span class="bk-prog" aria-hidden="true"><i id="bk-pg"></i></span>' : ''}</header>${R.aa ? aaPanel() : ''}`;
    }
    function aaPanel() {
        return `<div class="bk-aa" role="group" aria-label="Reading settings"><div class="bk-aa-r"><button type="button" onclick="BK.fs(-1)" aria-label="Smaller text">A−</button><input type="range" min="15" max="28" step="1" value="${P.fs}" oninput="BK.fs(0,this.value)" aria-label="Text size"><button type="button" onclick="BK.fs(1)" aria-label="Bigger text" class="big">A+</button></div>
            <div class="bk-aa-t">${[['night', 'Night'], ['paper', 'Paper'], ['day', 'Day']].map((t) => `<button type="button" class="sw-${t[0]}${P.th === t[0] ? ' on' : ''}" onclick="BK.th('${t[0]}')" aria-pressed="${P.th === t[0]}"><i></i>${t[1]}</button>`).join('')}</div></div>`;
    }
    const mins = (b, w) => Math.max(1, Math.round(w / LV[b.lv].wpm));
    const fmtMin = (m) => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '') : m + ' min';
    function vCover(b) {
        const done = b.ch.filter((c) => c.paras).length, words = b.ch.reduce((a, c) => a + (c.w || 0), 0), pos = b.pos || {};
        const live = running(b), hasStart = b.ch[0] && b.ch[0].paras;
        const cont = (pos.c || pos.y > 0.02) && b.ch[pos.c] ? `Continue · Chapter ${pos.c + 1}` : 'Start reading';
        const im = b.cover && b.cover.im && b.cover.im.u ? b.cover.im : null;
        let status = '';
        if (b.st === 'err') status = `<div class="bk-note err" role="alert"><p>${E(b.err || 'Something went wrong.')}</p><button type="button" class="bk-btn" onclick="BK.retry()">${ic('retry')}Try again</button></div>`;
        else if (live && !b.ch.length) status = `<div class="bk-note live"><p><b>Planning your book…</b> Choosing the story, the chapters and the pictures. This takes about half a minute.</p><span class="bk-bar2"><i style="width:8%"></i></span></div>`;
        else if (live) status = `<div class="bk-note live"><p><b>Writing chapters… ${done} of ${b.n} ready.</b> You can start reading as soon as chapter 1 is ready — the rest keep coming.</p><span class="bk-bar2"><i style="width:${Math.round(100 * done / b.n)}%"></i></span></div>`;
        else if (needsWork(b)) status = `<div class="bk-note"><p>${done} of ${b.n} chapters are written.</p><button type="button" class="bk-btn" onclick="BK.retry()">${ic('pen')}Finish writing</button></div>`;
        const toc = b.ch.map((c, i) => {
            const t = c.img && c.img.im && c.img.im.th, st = c.paras ? fmtMin(mins(b, c.w || 0)) : c.st === 'busy' ? '<em class="live">Writing…</em>' : c.st === 'fail' ? '<em class="warn">Not written — tap to retry</em>' : '<em>Waiting</em>';
            const on = (pos.c || 0) === i && (pos.c || pos.y > 0.02);
            return `<li><button type="button" class="bk-tc${c.paras ? '' : ' wait'}${on ? ' here' : ''}" data-i="${i}" onclick="BK.ch(${i})"><span class="bk-tc-i">${t ? `<img src="${E(t)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<b>${i + 1}</b></span><span class="bk-tc-t"><b>${E(c.t)}</b><small>${st}</small></span></button></li>`;
        }).join('') + (b.ch.length < b.n ? Array.from({ length: Math.min(3, b.n - b.ch.length) }, (_, k) => `<li><div class="bk-tc ghost"><span class="bk-tc-i"><b>${b.ch.length + k + 1}</b></span><span class="bk-tc-t"><i class="bk-sk"></i><small><em>Planning…</em></small></span></div></li>`).join('') + (b.n - b.ch.length > 3 ? `<li class="bk-tc-more">+ ${b.n - b.ch.length - 3} more chapters on the way</li>` : '') : '');
        return bar(b, false) + `<div class="bk-cv">${im ? `<div class="bk-cv-bg" style="background-image:url('${E(im.th)}')" aria-hidden="true"></div>` : ''}
            <div class="bk-cv-in"><div class="bk-cv-book">${coverHTML(b, 'lg')}${im && im.cr ? `<a class="bk-cr" href="${E(im.href)}" target="_blank" rel="noopener">Cover photo: ${E(im.cr)}</a>` : ''}</div>
            <div class="bk-cv-txt">${b.title ? `<h1>${E(b.title)}</h1>${b.subtitle ? `<p class="bk-sub">${E(b.subtitle)}</p>` : ''}` : `<h1 class="bk-pl">${E(b.topic)}</h1>`}
              <p class="bk-meta"><span>${E(b.lv)} · ${E(LV[b.lv].n)}</span><span>${b.n} chapters</span>${words ? `<span>${words.toLocaleString('en-US')} words</span><span>${fmtMin(mins(b, words))}</span>` : ''}${b.genre ? `<span>${E(b.genre)}</span>` : ''}</p>
              ${b.blurb ? `<p class="bk-blurb">${E(b.blurb)}</p>` : ''}
              ${status}
              ${b.ch.length ? `<button type="button" class="bk-go" ${hasStart || (pos.c && b.ch[pos.c] && b.ch[pos.c].paras) ? '' : 'disabled'} onclick="BK.go()">${ic('next')}<span>${hasStart ? cont : 'Chapter 1 is being written…'}</span></button>` : ''}
            </div></div></div>
            ${b.ch.length ? `<section class="bk-toc" aria-label="Contents"><h2>Contents</h2><ol>${toc}</ol></section>` : ''}
            ${b.st === 'done' || (!live && !needsWork(b) && b.ch.length) ? `<div class="bk-foot"><button type="button" class="bk-btn" onclick="BK.more()">${ic('plus')}Write ${MORE} more chapters</button></div>` : ''}
            <div class="bk-foot del"><button type="button" class="bk-del${R.del ? ' sure' : ''}" onclick="BK.del()">${ic('trash')}${R.del ? 'Tap again to delete this book' : 'Delete book'}</button></div>`;
    }
    function fig(im, cap, cls) {
        if (!im || im.none || !im.u) return '';
        return `<figure class="bk-fig ${cls || ''}"><img src="${E(im.u)}" alt="${E(cap || '')}" loading="lazy" decoding="async" onerror="this.closest('figure').classList.add('gone')">${cap || im.cr ? `<figcaption>${cap ? `<span>${E(cap)}</span>` : ''}${im.cr ? `<a href="${E(im.href)}" target="_blank" rel="noopener">${E(im.cr)}</a>` : ''}</figcaption>` : ''}</figure>`;
    }
    function words(s) { const sv = svSet(); return s.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/).map((x, i) => i % 2 ? `<span class="w${sv.has(x.toLowerCase()) ? ' sv' : ''}">${E(x)}</span>` : E(x)).join(''); }
    /* a chapter page is built from parts, so pictures and the "next chapter" card can arrive without moving the text */
    function heroHTML(c) {
        const img = c.img && c.img.im;
        return img && !img.none ? fig(img, c.img.cap, 'hero') : !img ? '<div class="bk-fig hero sk" aria-hidden="true"></div>' : '<div class="bk-orn" aria-hidden="true">✦ ✦ ✦</div>';
    }
    const midAt = (c) => c.paras && c.img2 && c.img2.im && !c.img2.im.none && c.paras.length >= 8 ? Math.floor(c.paras.length / 2) : -1;
    function endHTML(b, i) {
        const c = b.ch[i], nx = b.ch[i + 1]; if (!c.paras) return '';
        let end;
        if (nx) end = `<button type="button" class="bk-next" onclick="BK.ch(${i + 1})">${nx.img && nx.img.im && nx.img.im.th ? `<img src="${E(nx.img.im.th)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span><small>Next · Chapter ${i + 2}</small><b>${E(nx.t)}</b>${nx.paras ? '' : '<em>Being written…</em>'}</span>${ic('next')}</button>`;
        else if (b.ch.length < b.n || running(b)) end = `<div class="bk-wr"><p><b>The next chapter is being planned…</b></p></div>`;
        else end = `<div class="bk-fin"><p class="bk-fin-t">The End</p>${b.message ? `<p class="bk-fin-m">${E(b.message)}</p>` : ''}<div class="bk-fin-b"><button type="button" class="bk-btn" onclick="BK.more()">${ic('plus')}Write ${MORE} more chapters</button><button type="button" class="bk-btn ghost" onclick="BK.back()">${ic('list')}Contents</button></div></div>`;
        return `<p class="bk-hint">Tap any word to hear it and see it in ${LANGS.length} languages.</p>${i ? `<button type="button" class="bk-prev" onclick="BK.ch(${i - 1})">${ic('back')}Chapter ${i}</button>` : ''}${end}`;
    }
    function vCh(b, i) {
        const c = b.ch[i]; if (!c) return vCover(b);
        const head = `<p class="bk-chn">Chapter ${i + 1}</p><h2 class="bk-cht">${E(c.t)}</h2>`;
        let main;
        if (!c.paras) {
            main = c.st === 'fail' ? `<div class="bk-note err"><p>This chapter could not be written.</p><button type="button" class="bk-btn" onclick="BK.retryCh(${i})">${ic('retry')}Try again</button></div>`
                : b.st === 'err' ? `<div class="bk-note err"><p>${E(b.err)}</p><button type="button" class="bk-btn" onclick="BK.retry()">${ic('retry')}Try again</button></div>`
                    : `<div class="bk-wr" role="status"><p><b>Writing this chapter…</b> It appears here by itself in a moment.</p>${'<i class="bk-sk"></i>'.repeat(6)}</div>`;
        } else {
            const mid = midAt(c);
            main = `<div class="bk-text" id="bk-text">${c.paras.map((p, k) => (k === mid ? fig(c.img2.im, '', 'mid').replace('<figure ', '<figure id="bk-mid" ') : '') +`<p class="bk-p${k ? '' : ' first'}">${words(p)}</p>`).join('')}</div>`;
        }
        return bar(b, true) + `<article class="bk-page" style="--fs:${P.fs}px"><div id="bk-hero">${heroHTML(c)}</div>${head}${main}<div id="bk-end">${endHTML(b, i)}</div></article>`;
    }
    function sigs(b) {
        if (R.view !== 'ch') return { main: 'c|' + JSON.stringify([b.st, b.err, b.title, b.ch.map((c) => [c.st, !!c.paras, c.img && c.img.im ? 1 : 0]), b.cover && b.cover.im ? 1 : 0, b.n, R.del, running(b)]) };
        const c = b.ch[R.ci] || {}, n = b.ch[R.ci + 1] || {}, im = (s) => s && s.im ? (s.im.u || 'none') : '';
        return { main: 'h|' + R.ci + '|' + JSON.stringify([!!c.paras, c.st, !c.paras && b.st === 'err' ? b.err : '']), hero: im(c.img), mid: im(c.img2), end: JSON.stringify([b.ch.length, b.n, n.t, !!n.paras, im(n.img), running(b)]) };
    }
    function render() {
        const a = $('bk-app'), b = cur(); if (!a || !b) return;
        a.className = 'bk th-' + P.th + (a.classList.contains('in') ? ' in' : '');
        a.innerHTML = R.view === 'ch' ? vCh(b, R.ci) : vCover(b);
        R.sig = sigs(b); prog();
    }
    function refreshView() {
        const b = cur(); if (!b || !R.open) return;
        const s = sigs(b), o = R.sig || {}, a = $('bk-app');
        if (s.main !== o.main) { const y = a.scrollTop; render(); a.scrollTop = y; return; }
        if (R.view !== 'ch') return;
        const c = b.ch[R.ci];
        if (s.hero !== o.hero) { const h = $('bk-hero'); if (h) h.innerHTML = heroHTML(c); }
        if (s.mid !== o.mid && c.paras && !$('bk-mid')) {
            const k = midAt(c), p = k >= 0 && document.querySelectorAll('#bk-text .bk-p')[k];
            if (p) { const above = p.getBoundingClientRect().top < 60, h0 = a.scrollHeight; p.insertAdjacentHTML('beforebegin', fig(c.img2.im, '', 'mid').replace('<figure ', '<figure id="bk-mid" ')); if (above) a.scrollTop += a.scrollHeight - h0; }
        }
        if (s.end !== o.end) { const e = $('bk-end'); if (e) e.innerHTML = endHTML(b, R.ci); const t = $('bk-bsub'); if (t) t.textContent = barSub(b); }
        R.sig = s;
    }
    function chapter(i) {
        const b = cur(); if (!b || !b.ch[i]) return;
        if (b.ch[i].st === 'fail') { retryCh(i); }
        closeSheetUI(true); stopVoice(); R.aa = false;
        if (R.view !== 'ch') push('ch');
        R.view = 'ch'; R.ci = i; render();
        const a = $('bk-app'), pos = b.pos || {};
        a.scrollTop = 0;
        if (pos.c === i && pos.y > 0.02 && R.restore) requestAnimationFrame(() => { a.scrollTop = pos.y * (a.scrollHeight - a.clientHeight); });
        R.restore = false; b.pos = { c: i, y: pos.c === i ? pos.y || 0 : 0 }; save(b);
    }
    function go() { const b = cur(); if (!b) return; const pos = b.pos || {}; R.restore = true; chapter(pos.c && b.ch[pos.c] && b.ch[pos.c].paras ? pos.c : 0); }
    let posT = null;
    function savePos(now) {
        const b = cur(), a = $('bk-app'); if (!b || !a || R.view !== 'ch') return;
        const max = a.scrollHeight - a.clientHeight, y = max > 0 ? Math.min(1, a.scrollTop / max) : 0;
        b.pos = { c: R.ci, y: Math.round(y * 1000) / 1000 };
        clearTimeout(posT); if (now) save(b); else posT = setTimeout(() => save(b), 1200);
    }
    function prog() { const a = $('bk-app'), p = $('bk-pg'); if (!a || !p) return; const max = a.scrollHeight - a.clientHeight; p.style.width = (max > 0 ? Math.min(100, 100 * a.scrollTop / max) : 0) + '%'; }
    function onScroll() { prog(); if (R.view === 'ch') savePos(); }
    function onTap(e) {
        const w = e.target.closest && e.target.closest('#bk-text .w'); if (!w) return;
        if (window.getSelection && String(window.getSelection()).trim().length > 1) return;
        openSheet(w);
    }

    /* ---------- word sheet: pronunciation + 14 languages ---------- */
    const DIC = {};
    async function dict(word) {
        const k = word.toLowerCase(); if (k in DIC) return DIC[k];
        const one = async (q) => { try { const j = await getJ('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q), 5000); return Array.isArray(j) ? j[0] : null; } catch (e) { return null; } };
        let e = await one(k);
        if (!e) for (const s of [k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k.replace(/ied$/, 'y'), k.replace(/ed$/, ''), k.replace(/d$/, ''), k.replace(/ing$/, ''), k.replace(/ing$/, 'e'), k.replace(/’s$|'s$/, '')]) { if (s !== k && s.length > 2) { e = await one(s); if (e) break; } }
        let out = null;
        if (e) { const ph = (e.phonetics || []).find((p) => p.text) || {}, au = (e.phonetics || []).find((p) => /-us\.mp3$/.test(p.audio || '')) || (e.phonetics || []).find((p) => p.audio) || {}, m = (e.meanings || [])[0] || {}; out = { ipa: ph.text || e.phonetic || '', audio: au.audio || '', pos: m.partOfSpeech || '', def: ((m.definitions || [])[0] || {}).definition || '' }; }
        return (DIC[k] = out);
    }
    const TRM = {};
    async function gtxLine(t, c) {
        const k = c + '|' + t; if (TRM[k]) return TRM[k];
        try { const d = await getJ('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(c) + '&dt=t&q=' + encodeURIComponent(t), 7000); const m = ((d && d[0]) || []).map((x) => x && x[0]).filter(Boolean).join('').trim(); return m ? (TRM[k] = m) : null; } catch (e) { return null; }
    }
    function trWord(w, c) {
        try { if (window.LRW && LRW.tr) return LRW.tr(w, c).then((t) => t || null).catch(() => null); } catch (e) { }
        return gtxLine(w, c).then((m) => m ? { m, a: [] } : null);
    }
    function sentenceAt(span) {
        const p = span.closest('.bk-p'); if (!p) return '';
        try { const r = document.createRange(); r.setStart(p, 0); r.setEndBefore(span); const off = r.toString().length, t = p.textContent, re = /[^.!?…]+(?:[.!?…]+[”’)]*|$)\s*/g; let m; while ((m = re.exec(t)) && m[0]) { if (off >= m.index && off < m.index + m[0].length) return m[0].trim(); } } catch (e) { }
        return '';
    }
    function openSheet(span) {
        const raw = span.textContent, sen = sentenceAt(span);
        const startOf = sen && sen.replace(/^[“‘"'(\s]+/, '').startsWith(raw);
        const w = raw === 'I' || (/^[A-Z][a-z]/.test(raw) && !startOf) ? raw : raw.toLowerCase();
        document.querySelectorAll('#bk-text .w.on').forEach((x) => x.classList.remove('on')); span.classList.add('on');
        if (!R.sheet) push('sh');
        R.sheet = { w, raw, sen, span, seq: (R.sheet ? R.sheet.seq : 0) + 1 };
        paintSheet(true);
    }
    function paintSheet(speak) {
        const S = R.sheet; if (!S) return;
        const main = mainLang(), M = LN(main), others = LANGS.filter((l) => l.c !== main).sort((x, y) => String(x.n).localeCompare(String(y.n), 'en')), me = S;
        let ov = $('bk-sh');
        if (!ov) { ov = document.createElement('div'); ov.id = 'bk-sh'; ov.className = 'bk-sh-ov th-' + P.th; ov.addEventListener('click', (e) => { if (e.target === ov) goBack(); }); document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in')); }
        ov.className = 'bk-sh-ov th-' + P.th + (ov.classList.contains('in') ? ' in' : '');
        const re = new RegExp('(^|[^A-Za-z’\'])(' + S.raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])');
        const ctx = S.sen ? E(S.sen).replace(re, (m0, a, b) => a + '<mark>' + b + '</mark>') : '';
        const saved = (U().savedWords || []).includes(S.w);
        const sd = (l) => l.rtl ? ' dir="rtl"' : '';
        ov.innerHTML = `<div class="bk-sh" role="dialog" aria-modal="true" aria-label="${E(S.w)} — pronunciation and translations"><i class="bk-grab" aria-hidden="true"></i>
            <div class="bk-sh-top"><div class="bk-sh-w"><h3>${E(S.w)}</h3><p id="bk-ipa">&nbsp;</p></div>
              <div class="bk-sh-b"><button type="button" class="bk-say" onclick="BK.say()" aria-label="Listen">${ic('play')}</button><button type="button" class="bk-say slow" onclick="BK.say(1)" aria-label="Listen slowly">${ic('slow')}<small>slow</small></button><button type="button" class="bk-ib" onclick="BK.back()" aria-label="Close">${ic('x')}</button></div></div>
            <p class="bk-def" id="bk-def"></p>
            ${ctx ? `<div class="bk-ctx"><p>${ctx}</p><small id="bk-ctxt"${sd(M)}>${M.f} …</small></div>` : ''}
            ${(LRLP.reg('bk', { title: 'Translation language', sub: 'Meanings show first in this language.', items: () => LANGS.map(l => ({ c: l.c, f: l.f, n: l.n, nat: l.nat, rtl: l.rtl })), cur: () => main, pick: (c) => BK.pick(c) }), '')}<div class="lp-row">${LRLP.btn('bk', 1)}</div><div class="bk-main"><span class="f">${M.f}</span><span class="n">${E(M.nat)}</span><b id="bk-tm"${sd(M)} lang="${M.c}"><i class="bk-dots"></i></b><small id="bk-ta"${sd(M)}></small></div>
            <div class="bk-sh-lab">In ${LANGS.length - 1} more languages <small>tap one to make it your main language</small></div>
            <div class="bk-langs">${others.map((l) => `<button type="button" class="bk-lang" onclick="BK.pick('${l.c}')"><span class="f">${l.f}</span><span class="n">${E(l.nat)}</span><b data-l="${l.c}"${sd(l)} lang="${l.c}"><i class="bk-dots"></i></b></button>`).join('')}</div>
            <button type="button" class="bk-btn bk-save${saved ? ' on' : ''}" id="bk-save" onclick="BK.save()">${ic(saved ? 'marked' : 'mark')}${saved ? 'Saved to My words' : 'Save to My words'}</button></div>`;
        const live = () => R.sheet === me;
        dict(S.w).then((d) => { if (!live()) return; me.d = d; const ip = $('bk-ipa'), df = $('bk-def'); if (ip) ip.textContent = d ? [d.ipa, d.pos].filter(Boolean).join(' · ') || ' ' : ' '; if (df) df.textContent = d ? d.def : ''; });
        trWord(S.w, main).then((t) => { if (!live()) return; const b = $('bk-tm'), a = $('bk-ta'); if (b) b.innerHTML = t ? E(t.m) + (t.r && M.rom ? `<small>${E(t.r)}</small>` : '') : '—'; if (a) a.textContent = t && t.a && t.a.length ? t.a.join(' · ') : ''; });
        if (ctx) gtxLine(S.sen, main).then((m) => { if (!live()) return; const s = $('bk-ctxt'); if (s) s.textContent = M.f + ' ' + (m || '—'); });
        others.forEach((l) => trWord(S.w, l.c).then((t) => { if (!live()) return; const b = document.querySelector('#bk-sh b[data-l="' + l.c + '"]'); if (b) b.innerHTML = t ? E(t.m) + (t.r && l.rom ? `<small>${E(t.r)}</small>` : '') : '—'; }));
        if (speak) say(false, true);
    }
    function closeSheetUI(quiet) {
        const ov = $('bk-sh'); R.sheet = null; stopVoice();
        document.querySelectorAll('#bk-text .w.on').forEach((x) => x.classList.remove('on'));
        if (ov) { ov.id = ''; ov.classList.remove('in'); setTimeout(() => ov.remove(), 240); }
        if (quiet && R.depth > 0 && history.state && history.state.bk === 'sh') { try { history.replaceState(keep({ bk: R.view === 'ch' ? 'ch' : 'bk' }), ''); R.depth--; } catch (e) { } }
    }
    function pick(c) {
        if (!LN(c)) return;
        try { if (window.LRWX && LRWX.pick) LRWX.pick(c, 'bk'); else { const u = U(); u.xLang = c; u.ntLang = c; pfSave(); } } catch (e) { }
        paintSheet(false); const sh = document.querySelector('#bk-sh .bk-sh'); if (sh) sh.scrollTop = 0;
        toast(LN(c).f + ' ' + LN(c).n + ' is now your main language');
    }
    function saveWord() {
        const S = R.sheet; if (!S) return; const u = U(); u.savedWords = u.savedWords || [];
        const lw = String(S.w).toLowerCase();
        if (!u.savedWords.some((x) => String(x).toLowerCase() === lw)) { u.savedWords.push(S.w); try { const d = typeof dayKey === 'function' ? dayKey() : new Date().toISOString().slice(0, 10); u.savedLog = u.savedLog || {}; u.savedLog[d] = (u.savedLog[d] || 0) + 1; pfFeed('save', 'Saved “' + S.w + '” from a book'); } catch (e) { } }
        try { pfSave(); } catch (e) { } try { updateHeaderUI(); } catch (e) { }
        document.querySelectorAll('#bk-text .w').forEach((el) => { if (el.textContent.toLowerCase() === lw) el.classList.add('sv'); });
        const b = $('bk-save'); if (b) { b.classList.add('on'); b.innerHTML = ic('marked') + 'Saved to My words'; }
        toast('Saved “' + S.w + '” 📌');
    }

    /* ---------- pronunciation: a natural AI voice (kept on the device), the dictionary recording, or the phone's voice ---------- */
    const VO = {}; let player = null, vseq = 0;
    function halt() { try { if (player) player.pause(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
    function stopVoice() { vseq++; halt(); }
    function devVoice() {
        try { const vs = speechSynthesis.getVoices() || [], en = vs.filter((v) => /^en[-_]/i.test(v.lang)); return en.find((v) => /natural|neural|google us|samantha|aria|jenny/i.test(v.name) && /us/i.test(v.lang)) || en.find((v) => /en[-_]us/i.test(v.lang)) || en[0] || null; } catch (e) { return null; }
    }
    function sayDev(w, slow) { try { halt(); const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; const v = devVoice(); if (v) u.voice = v; u.rate = slow ? 0.55 : 0.9; speechSynthesis.speak(u); return true; } catch (e) { return false; } }
    function playUrl(u, slow) { return new Promise((res) => { try { halt(); const a = player || (player = new Audio()); a.src = u; a.playbackRate = slow ? 0.7 : 1; try { a.preservesPitch = true; } catch (e) { } const p = a.play(); if (p && p.then) p.then(() => res(true), () => res(false)); else res(true); } catch (e) { res(false); } }); }
    const vkey = (w) => 'w1|' + w.toLowerCase();
    async function natural(w) {
        const k = vkey(w); if (VO[k]) return VO[k];
        let buf = null; try { buf = await idb('v', 'readonly', (s) => s.get(k)); } catch (e) { }
        if (!buf && aiOK()) {
            for (const model of ['gpt-4o-mini-tts', 'tts-1']) {
                const body = { model, voice: 'coral', input: w, response_format: 'mp3' };
                if (model === 'gpt-4o-mini-tts') body.instructions = 'Say only this one English word, once, clearly and naturally, in a General American accent, like a dictionary recording.';
                try { const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify(body) }); if (r.ok) { buf = await r.arrayBuffer(); if (buf && buf.byteLength > 200) { idb('v', 'readwrite', (s) => s.put(buf, k)).catch(() => { }); break; } buf = null; } else if (r.status === 401 || r.status === 429) break; } catch (e) { }
            }
        }
        if (!buf) return null;
        return (VO[k] = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' })));
    }
    /* auto = the word was just tapped: speak at once; the natural voice is fetched for the next time */
    async function say(slow, auto) {
        const S = R.sheet; if (!S) return; const w = S.w, my = ++vseq;
        const fresh = () => my === vseq && R.sheet && R.sheet.w === w;
        if (VO[vkey(w)]) { await playUrl(VO[vkey(w)], slow); return; }
        if (auto) {
            const dev = devVoice();
            if (dev) { sayDev(w, slow); natural(w).catch(() => { }); return; }
        }
        const btns = document.querySelectorAll('#bk-sh .bk-say'); btns.forEach((b) => b.classList.add('busy'));
        let u = null; try { u = await Promise.race([natural(w), sleep(7000).then(() => null)]); } catch (e) { }
        btns.forEach((b) => b.classList.remove('busy'));
        if (!fresh()) return;
        if (u && await playUrl(u, slow)) return;
        const d = S.d || await dict(w); if (!fresh()) return;
        if (d && d.audio && await playUrl(d.audio, slow)) return;
        sayDev(w, slow);
    }

    /* ---------- settings, more chapters, deleting ---------- */
    function setFs(d, v) { P.fs = Math.max(15, Math.min(28, v != null ? +v : P.fs + d)); prefSave(); document.querySelectorAll('#bk-app .bk-page').forEach((p) => p.style.setProperty('--fs', P.fs + 'px')); const r = document.querySelector('#bk-app .bk-aa input'); if (r && v == null) r.value = P.fs; }
    function setTh(t) { P.th = t; prefSave(); const a = $('bk-app'); if (a) { a.classList.remove('th-night', 'th-paper', 'th-day'); a.classList.add('th-' + t); } document.querySelectorAll('#bk-app .bk-aa-t button').forEach((b) => { const on = b.classList.contains('sw-' + t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    function toggleAa() {
        R.aa = !R.aa; const old = document.querySelector('#bk-app .bk-aa'); if (old) old.remove();
        const btn = document.querySelector('#bk-app .bk-aa-b'); if (btn) { btn.classList.toggle('on', R.aa); btn.setAttribute('aria-expanded', R.aa); }
        const h = document.querySelector('#bk-app .bk-bar'); if (R.aa && h) h.insertAdjacentHTML('afterend', aaPanel());
    }
    async function more() {
        const b = cur(); if (!b || running(b)) return;
        if (!aiOK()) { toast(errText({ code: 'noai' })); return; }
        const J = JOBS[b.id] = { stop: false }; b.st = 'plan'; b.err = ''; R.view = 'cover'; render();
        try {
            const o = await aiTry(planMoreSys(b, MORE), `Plan ${MORE} more chapters now.`, 1800, 0.9, chOk);
            b.arc2 = str(o.arc2, 600); b.ch = b.ch.concat(o.chapters.slice(0, MORE).map(normCh)); b.n = b.ch.length; save(b, true);
        } catch (e) { b.st = 'err'; b.err = errText(e); }
        delete JOBS[b.id]; emit();
        if (b.st !== 'err') { run(b); setTimeout(() => { const t = document.querySelector('#bk-app .bk-tc[data-i="' + (b.n - MORE) + '"]'); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); }
    }
    function retry() { const b = cur(); if (!b) return; b.err = ''; b.st = 'pause'; b.ch.forEach((c) => { if (c.st === 'fail') c.st = 'wait'; }); run(b); }
    function retryCh(i) { const b = cur(); if (!b || !b.ch[i]) return; b.ch[i].st = 'wait'; b.err = ''; if (!running(b)) run(b); else emit(); }
    function del() {
        const b = cur(); if (!b) return;
        if (!R.del) { R.del = 1; render(); setTimeout(() => { if (R.del) { R.del = 0; if (R.open && R.view === 'cover') refreshView(); } }, 4000); return; }
        if (JOBS[b.id]) JOBS[b.id].stop = true;
        BOOKS.delete(b.id); idb('b', 'readwrite', (s) => s.delete(b.id)).catch(() => { });
        R.del = 0; toast('Book deleted'); goBack();
    }

    window.BK = {
        create, open: openBook, ch: chapter, go, back: goBack, close() { if (R.open) { closeSheetUI(); closeUI(); } }, say: (slow) => say(!!slow, false), pick, save: saveWord,
        aa: toggleAa, fs: setFs, th: setTh, more, retry, retryCh, del,
        seg(k, v, el) { if (k === 'lv' && LV[v]) P.lv = v; if (k === 'n' && SIZES.includes(+v)) P.n = +v; prefSave(); if (el) el.parentNode.querySelectorAll('button').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
        idea(el) { const i = $('bk-topic'); if (i) { i.value = el.textContent; draft = i.value; i.focus(); } },
        _draft(v) { draft = v; },
        useWords(on) { P.mw = !!on; prefSave(); toast(on ? 'Your next book will use your saved words' : 'Your next book is written from the topic only'); },
        word(w) { try { if (window.LRG && LRG.open) LRG.open(w); } catch (e) { } },
        words() { try { if (typeof showSavedWords === 'function') { showSavedWords(); return; } if (typeof openProfileModal === 'function') { openProfileModal(); setTimeout(() => { try { if (typeof pfTab === 'function') pfTab('words'); } catch (e) { } const el = document.getElementById('pf-words-list'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350); } } catch (e) { } },
        card, mount: mountCard, _books: BOOKS, _R: R, _load: loadAll, _commons: commons, _wiki: wiki
    };

    /* ---------- hook into Reading Lab ---------- */
    const H0 = window.rlHome, R0 = window.rlRender;
    // Reading Lab has two parts (Passages and Book Maker); its own section script shows this card. Without it, the card goes on the home page.
    if (typeof H0 === 'function' && !window.__rlSections) window.rlHome = function () { const h = H0.apply(this, arguments); return h.includes('<div class="rl-bar">') ? h.replace('<div class="rl-bar">', card() + '<div class="rl-bar">') : card() + h; };
    if (typeof R0 === 'function') window.rlRender = function () { const r = R0.apply(this, arguments); try { if (window.rl && rl.screen === 'home') mountCard(); } catch (e) { } return r; };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && R.open) { e.stopPropagation(); goBack(); } }, true);
    loadAll().then(() => { paintShelf(); });
})();
