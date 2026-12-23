
/* Luna Coach: an AI coach on the Hub.
   Every day Luna (the AI) plans 4-5 tasks from the learner's level-test result, their scores and their recent mistakes.
   Nobody ticks a task by hand: the app sees the work (a grammar quiz score, an exam practice, words looked up...)
   and Luna marks it done; writing, speaking and quiz tasks inside the coach are graded by the AI itself.
   Every mistake (grammar quizzes, exam questions, the coach's own tasks) is kept, and Luna explains the right answer.
   Until the day's tasks are done: a reminder in the middle of the screen in the app, and phone notifications
   (the alerts server repeats them every few hours while tasks are left). Luna speaks in a soft, gentle voice. */
(function () {
    'use strict';
    if (window.LC) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const today = () => { try { return dayKey(); } catch (e) { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } };
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const num = (x, a, b, d) => { x = Math.round(+x); return isFinite(x) ? clamp(x, a, b) : d; };
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const registered = () => { try { return typeof lrRegistered === 'function' ? !!lrRegistered() : !!U().registered; } catch (e) { return false; } };
    const firstName = () => { const n = String(U().first || U().name || '').trim().split(/\s+/)[0] || ''; return /^(guest|learner)$/i.test(n) ? '' : n.slice(0, 20); };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const learnLang = () => { try { return typeof aiLang === 'function' ? aiLang() : 'en'; } catch (e) { return 'en'; } };
    const LANG_N = { uz: 'Uzbek (Latin script)', ru: 'Russian', tr: 'Turkish', kk: 'Kazakh', ky: 'Kyrgyz', tg: 'Tajik', ar: 'Arabic', fa: 'Persian', zh: 'Chinese', ko: 'Korean', ja: 'Japanese', es: 'Spanish', de: 'German', fr: 'French', hi: 'Hindi' };
    const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

    /* ---------- the coach's own data, kept with the learner's profile ---------- */
    function C() {
        const u = U(); if (!u.coach || typeof u.coach !== 'object') u.coach = {};
        const c = u.coach; c.hist = c.hist || {}; c.mis = Array.isArray(c.mis) ? c.mis : []; c.ev = c.ev || {}; c.tasks = Array.isArray(c.tasks) ? c.tasks : [];
        c.diff = num(c.diff, -3, 6, 0); c.xp = +c.xp || 0; return c;
    }
    function ev() { const c = C(), t = today(); if (c.ev.day !== t) c.ev = { day: t, n: {}, best: {} }; c.ev.n = c.ev.n || {}; c.ev.best = c.ev.best || {}; return c.ev; }

    /* the level Luna plans for: the level test result, nudged up or down by how the last days went */
    function baseLevel() {
        const u = U(), p = u.placement || {};
        if (CEFR.indexOf(p.cefr) >= 0) return CEFR.indexOf(p.cefr);
        const t = String(u.target || ''); const m = t.match(/CEFR ([ABC][12])/); if (m) return Math.max(1, CEFR.indexOf(m[1]) - 1);
        const b = parseFloat((t.match(/(\d\.\d)/) || [])[1]); return b >= 7.5 ? 3 : b >= 6.5 ? 3 : 2;
    }
    function level() { const c = C(), d = c.diff; return clamp(baseLevel() + (d >= 3 ? 1 : 0) + (d >= 6 ? 1 : 0) - (d <= -3 ? 1 : 0), 1, 5); }
    const examKind = () => { const u = U(); return u.exam === 'cefr' || /^CEFR/.test(String(u.target || '')) ? 'cefr' : 'ielts'; };
    const minPct = () => clamp(70 + 5 * clamp(C().diff, -2, 4), 60, 90);

    /* ---------- what Luna can ask for: every type here is something the app can see being done ---------- */
    const GAMES = ['Word Dash', 'Neon Typer', 'Real or Wrong', 'Word Voyage', 'Balloon Party', 'Galaxy Rush'];
    const SKILLS = ['reading', 'listening', 'writing', 'speaking'];
    const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
    function mods() { try { return Array.isArray(grammarModules) ? grammarModules : []; } catch (e) { return []; } }
    function modById(id) { return mods().find(m => m && m.id === +id) || null; }
    function modRange(m) { const L = String(m.level || '').match(/[ABC][12]/g) || []; const ix = L.map(x => CEFR.indexOf(x)).filter(x => x >= 0); return ix.length ? [Math.min.apply(null, ix), Math.max.apply(null, ix)] : [0, 5]; }
    function gScores() { try { return JSON.parse(localStorage.getItem('lunarise_grammar_scores') || '{}') || {}; } catch (e) { return {}; } }
    const bandPct = (b) => Math.round(b / 9 * 100) - 1;
    const bandOf = (pct) => Math.round(pct / 100 * 9 * 2) / 2;

    const TYPES = {
        grammar: { ic: 'grammar', xp: 30, inside: 0, title: (p) => { const m = modById(p.mod); return (m ? m.title : 'Grammar') + ' quiz'; }, sub: (p) => 'Score ' + p.min + '% or more' },
        exam: { ic: (p) => p.skill, xp: 40, inside: 0, title: (p) => (p.exam === 'cefr' ? 'CEFR ' : 'IELTS ') + cap(p.skill), sub: (p) => (p.skill === 'writing' || p.skill === 'speaking') ? (p.exam === 'ielts' ? 'Get band ' + bandOf(p.min).toFixed(1) + ' or higher' : 'Finish one task and get feedback') : 'Score ' + p.min + '% or more' },
        write: { ic: 'write', xp: 35, inside: 1, title: (p) => 'Write: ' + p.short, sub: (p) => (p.focus ? 'Use ' + p.focus + '. ' : '') + 'Luna checks every sentence' },
        speak: { ic: 'speaking', xp: 35, inside: 1, title: (p) => 'Speak ' + p.sec + ' s: ' + p.short, sub: () => 'Luna listens and corrects you' },
        fix: { ic: 'fix', xp: 30, inside: 1, title: () => 'Fix your mistakes', sub: () => '5 questions made from your own mistakes' },
        vocab: { ic: 'vocab', xp: 25, inside: 1, title: (p) => 'Word quiz: ' + p.topic, sub: () => '5 questions, 4 right to pass' },
        lookup: { ic: 'lookup', xp: 15, inside: 0, title: (p) => 'Look up ' + p.n + ' words', sub: () => 'In the Dictionary' },
        save: { ic: 'save', xp: 15, inside: 0, title: (p) => 'Save ' + p.n + ' new word' + (p.n === 1 ? '' : 's'), sub: () => 'Add them to your flashcards' },
        cards: { ic: 'cards', xp: 20, inside: 0, title: () => 'Review your flashcards', sub: () => 'Finish one round' },
        read: { ic: 'book', xp: 25, inside: 0, title: () => 'Read in Reading Lab', sub: () => 'Finish one passage' },
        shadow: { ic: 'shadow', xp: 25, inside: 0, title: () => 'Shadowing practice', sub: (p) => 'Match ' + p.min + '% or more' },
        tutor: { ic: 'tutor', xp: 20, inside: 0, title: () => 'Talk to the AI Tutor', sub: (p) => p.topic ? 'Ask about ' + p.topic : 'Ask one real question' },
        game: { ic: 'game', xp: 15, inside: 0, title: (p) => 'Play ' + p.g, sub: () => 'One full round' },
        timer: { ic: 'timer', xp: 20, inside: 0, title: (p) => 'Study ' + p.min + ' minutes', sub: () => 'With the Study timer on the Hub' },
        words: { ic: 'cards', xp: 80, inside: 1, title: (p) => 'Daily words with Luna', sub: (p) => p.n + ' new words · learn, play, then say them to Luna' }
    };
    const shortOf = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim().replace(/[.?!]+$/, ''); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(' '), n - 12)) + '…'; };
    /* a task from the AI is kept only if the app can check it */
    function valid(t, mis) {
        if (!t || !TYPES[t.type]) return null;
        const lv = level(), p = {}, mp = minPct(), ty = t.type;
        if (ty === 'grammar') { const m = modById(t.mod); if (!m) return null; p.mod = m.id; p.min = num(t.min, 60, 95, mp); }
        else if (ty === 'exam') {
            p.exam = t.exam === 'cefr' ? 'cefr' : 'ielts'; p.skill = SKILLS.indexOf(t.skill) >= 0 ? t.skill : 'reading';
            if (p.skill === 'writing' || p.skill === 'speaking') { const b = clamp(Math.round((+t.band || (lv >= 4 ? 6.5 : lv >= 3 ? 6 : 5.5)) * 2) / 2, 4, 8); p.min = p.exam === 'ielts' ? bandPct(b) : 0; }
            else p.min = num(t.min, 40, 95, mp - 10);
        }
        else if (ty === 'write') { const pr = String(t.prompt || '').trim(); if (pr.length < 12) return null; p.prompt = pr.slice(0, 220); p.short = shortOf(t.short || pr, 34); p.focus = String(t.focus || '').slice(0, 40); p.n = num(t.n, 3, 6, 4); }
        else if (ty === 'speak') { const pr = String(t.prompt || '').trim(); if (pr.length < 8) return null; p.prompt = pr.slice(0, 200); p.short = shortOf(t.short || pr, 30); p.sec = num(t.sec, 30, 90, 45); }
        else if (ty === 'fix') { if ((mis || C().mis).length < 3) return null; }
        else if (ty === 'vocab') { p.topic = shortOf(t.topic || 'useful words', 26); }
        else if (ty === 'lookup') p.n = num(t.n, 3, 15, 5);
        else if (ty === 'save') p.n = num(t.n, 1, 10, 3);
        else if (ty === 'shadow') p.min = num(t.min, 50, 95, mp);
        else if (ty === 'tutor') p.topic = shortOf(t.topic || '', 40);
        else if (ty === 'game') { p.g = GAMES.indexOf(t.g) >= 0 ? t.g : GAMES[0]; }
        else if (ty === 'timer') p.min = num(t.min, 10, 60, 20);
        else if (ty === 'words') { if (!window.LRDW) return null; p.n = wordsN(); }
        return { type: ty, p, why: shortOf(t.why || '', 110), xp: TYPES[ty].xp };
    }
    const sig = (t) => t.type + ':' + (t.p.mod || t.p.skill || t.p.g || '');
    /* the daily words lesson is part of every day's plan */
    function wordsN() { const i = CEFR.indexOf((U().placement || {}).cefr || 'B1'); return i <= 1 ? 6 : i >= 4 ? 10 : 8; }
    function finalize(list) {
        const out = [], seen = {};
        const w = valid({ type: 'words' }); if (w && !list.some(t => t && t.type === 'words')) list = [w].concat(list);
        list.forEach(t => { if (t && !seen[sig(t)] && out.length < (seen['words:'] || t.type === 'words' ? 6 : 5)) { seen[sig(t)] = 1; out.push(t); } });
        out.forEach((t, i) => { t.id = 't' + i + '_' + hash(today() + sig(t)).toString(36).slice(0, 4); t.done = 0; });
        return out;
    }

    /* ---------- a good plan without the AI (offline, or while the AI is thinking) ---------- */
    const PROMPTS = {
        write: [
            ['Write about your perfect weekend.', 'your perfect weekend', 'future forms'], ['Describe a person who inspires you and why.', 'a person who inspires you', 'relative clauses'],
            ['Write about a problem in your city and one way to solve it.', 'a problem in your city', 'should / could'], ['Tell the story of a funny day you remember.', 'a funny day', 'past simple and past continuous'],
            ['Compare learning online and learning in a classroom.', 'online vs classroom', 'comparatives'], ['Write about a skill you want to learn this year.', 'a skill to learn', 'present perfect'],
            ['Describe your favourite place to relax.', 'a place to relax', 'adjectives'], ['Give advice to someone who is starting IELTS preparation.', 'advice for IELTS', 'modal verbs'],
            ['Write about how technology changed your daily life.', 'technology and you', 'used to'], ['Describe a tradition in your country.', 'a tradition', 'the passive']
        ],
        speak: [
            ['Talk about your hometown. What do you like about it?', 'your hometown'], ['Describe a book or film you enjoyed recently.', 'a book or film'],
            ['What do you usually do in the evenings? Why?', 'your evenings'], ['Talk about a goal you want to reach this year.', 'a goal this year'],
            ['Describe a teacher who helped you.', 'a helpful teacher'], ['Is it better to live in a city or in the countryside?', 'city or countryside'],
            ['Talk about your favourite food and how to make it.', 'your favourite food'], ['Describe a trip you would like to take.', 'a dream trip'],
            ['How do young people in your country spend free time?', 'free time'], ['Talk about a time you learned something difficult.', 'learning something hard']
        ],
        vocab: ['education', 'travel', 'environment', 'work and careers', 'health', 'technology', 'feelings', 'city life', 'food', 'money', 'media', 'sport']
    };
    function fallbackPlan() {
        const c = C(), u = U(), t = today(), s = hash(t + (u.devId || u.name || '')), lv = level(), mp = minPct(), ex = examKind(), p = u.placement || {}, list = [];
        const yest = ((c.prev || {}).sig || []);
        // 1 · grammar near the learner's level, the weakest or newest first
        const sc = gScores();
        const fit = mods().filter(m => { const r = modRange(m); return r[0] <= lv && r[1] >= lv - 1; });
        const pool = (fit.length ? fit : mods()).slice().sort((a, b) => ((sc[a.id] || 0) - (sc[b.id] || 0)) || (hash(t + a.id) - hash(t + b.id)));
        const gm = pool.find(m => yest.indexOf('grammar:' + m.id) < 0) || pool[0];
        if (gm) list.push(valid({ type: 'grammar', mod: gm.id, min: mp }));
        // 2 · the weakest exam skill, rotating
        const log = u.examLog || {}, best = (k) => (log[ex + ':' + k] || {}).best;
        const weak = SKILLS.slice().sort((a, b) => {
            const sa = best(a) == null ? (a === 'reading' && p.r ? p.r / 9 * 100 : a === 'speaking' && p.s ? p.s / 9 * 100 : 55) : best(a);
            const sb = best(b) == null ? (b === 'reading' && p.r ? p.r / 9 * 100 : b === 'speaking' && p.s ? p.s / 9 * 100 : 55) : best(b);
            return sa - sb;
        });
        const skill = weak[(s >>> 3) % 2] || 'reading';
        list.push(valid({ type: 'exam', exam: ex, skill, min: mp - 10 }));
        // 3 · one task inside the coach, graded by the AI
        const inside = ['speak', 'write', 'vocab', 'fix'][s % 4];
        if (inside === 'write') { const w = PROMPTS.write[s % PROMPTS.write.length]; list.push(valid({ type: 'write', prompt: w[0] + ' Write 4 or 5 sentences.', short: w[1], focus: w[2] })); }
        else if (inside === 'speak') { const w = PROMPTS.speak[s % PROMPTS.speak.length]; list.push(valid({ type: 'speak', prompt: w[0], short: w[1], sec: lv >= 3 ? 60 : 45 })); }
        else if (inside === 'fix' && c.mis.length >= 3) list.push(valid({ type: 'fix' }));
        else list.push(valid({ type: 'vocab', topic: PROMPTS.vocab[s % PROMPTS.vocab.length] }));
        // 4 · a light one, different every day
        const light = [{ type: 'lookup', n: 4 + lv }, { type: 'save', n: 3 }, { type: 'cards' }, { type: 'game', g: GAMES[(s >>> 5) % GAMES.length] }, { type: 'timer', min: 15 + 5 * lv }, { type: 'read' }, { type: 'tutor' }];
        list.push(valid(light[(s >>> 7) % light.length]));
        if (c.diff >= 2) list.push(valid(light[((s >>> 7) + 3) % light.length]));
        return finalize(list.filter(Boolean));
    }

    /* ---------- the AI's plan ---------- */
    async function aiJson(sys, user, o) {
        o = o || {};
        for (const model of o.models || ['gpt-4o-mini', 'gpt-4o']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 35000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: o.temp == null ? .6 : o.temp, max_tokens: o.max || 900, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                if (!r.ok) continue;
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) return JSON.parse(m[0]);
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    function learnerFacts() {
        const u = U(), c = C(), p = u.placement || {}, lv = level(), sc = gScores(), log = u.examLog || {};
        const days = Object.keys(c.hist).sort().slice(-7).map(d => Object.assign({ day: d }, c.hist[d]));
        const fit = mods().filter(m => { const r = modRange(m); return r[0] <= lv + 1 && r[1] >= lv - 1; }).slice(0, 40).map(m => ({ id: m.id, t: m.title, lv: m.level, best: sc[m.id] == null ? null : sc[m.id] }));
        return {
            name: firstName(), goal: u.target || '', exam: examKind(), weekday: new Date().toLocaleDateString('en-GB', { weekday: 'long' }),
            level_test: p.band ? { band: p.band, cefr: p.cefr, grammar: p.g, reading: p.r, speaking: p.s, speaking_parts: p.sp || null, improve: p.imp || [], strengths: p.str || [], advice: p.plan || '' } : null,
            plan_level: CEFR[lv], difficulty: c.diff, last_days: days, yesterday_tasks: (c.prev || {}).sig || [],
            exam_best: Object.keys(log).reduce((o, k) => { o[k] = log[k].best; return o; }, {}),
            recent_mistakes: c.mis.slice(0, 10).map(m => ({ topic: m.top, q: shortOf(m.q, 90), you: m.you, right: m.ok })),
            saved_words: (u.savedWords || []).length, recent_saved_words: (u.savedWords || []).slice(-15), due_words: (window.SRS ? SRS.list().slice(0, 12) : []), error_bank: (window.LAB ? LAB.err.active().slice(0, 8).map(e => e.fix || e.t) : []), path_day: (window.LAB && LAB.pathDay ? LAB.pathDay() : null), film_words: (function () { try { return JSON.parse(localStorage.getItem('lr_cinema_cards') || '[]').slice(0, 12).map(c => ({ w: c.w, meaning: c.en || '', line: c.line })); } catch (e) { return []; } })(), grammar_modules: fit, games: GAMES
        };
    }
    const PLAN_SYS = `You are Luna, a warm and expert English coach inside the LunaRise app. Plan TODAY's practice for one learner so their level rises step by step.
Choose 4 tasks (5 if difficulty is 2 or more). Use ONLY these task types and fields, because the app checks them automatically:
{"type":"grammar","mod":<id from grammar_modules>,"min":<70-90 % to pass>}
{"type":"exam","exam":"ielts"|"cefr","skill":"reading"|"listening"|"writing"|"speaking","min":<50-85 % for reading/listening>,"band":<IELTS band to reach for writing/speaking, 5-7.5>}
{"type":"write","prompt":"<one clear task asking for 4-5 sentences>","short":"<topic in 2-4 words>","focus":"<the grammar or vocabulary point to use>"}
{"type":"speak","prompt":"<one speaking question>","short":"<topic in 2-4 words>","sec":<30-90>}
{"type":"fix"}  (only when recent_mistakes has 3 or more items: a quiz made from them)
{"type":"vocab","topic":"<word topic>"}
{"type":"lookup","n":<3-12>} {"type":"save","n":<2-8>} {"type":"cards"} {"type":"read"} {"type":"shadow","min":<60-90>} {"type":"tutor","topic":"<what to ask>"} {"type":"game","g":"<one of games>"} {"type":"timer","min":<10-45>}
Rules: work on the weakest areas first (level_test.improve, low exam_best, recent_mistakes); mix skills; include 1 or 2 of write/speak/fix/vocab; do not repeat yesterday_tasks exactly; make it a little harder after a fully done day with good scores, easier after a missed day; the whole plan should take 25-40 minutes.
If recent_saved_words or film_words exist, use those exact words in the vocab, write, speak or tutor tasks (put them in the prompt or topic) so the learner revises words met in films, and say so in "why".
Each task gets "why": one short personal sentence to the learner (max 14 words).
Also write: "focus" (today's theme, max 6 words), "hello" (what you say aloud: 2 short warm natural sentences, use the first name once if given), "tip" (one practical sentence), "cheers" (4 different short praise lines, max 9 words each).
Reply with JSON only: {"focus":"...","hello":"...","tip":"...","cheers":["..."],"tasks":[{...,"why":"..."}]}`;
    async function aiPlan() {
        if (window.DL) return null;
        if (!aiOk()) return null;
        const j = await aiJson(PLAN_SYS, JSON.stringify(learnerFacts()), { max: 1100, temp: .7 });
        if (!j || !Array.isArray(j.tasks)) return null;
        const mis = C().mis, list = j.tasks.map(t => valid(t, mis)).filter(Boolean);
        if (list.length < 3) return null;
        if (!list.some(t => TYPES[t.type].inside)) { const fb = fallbackPlan().find(t => TYPES[t.type].inside); if (fb) list.splice(2, 0, fb); }
        return { tasks: finalize(list), focus: shortOf(j.focus, 48), hello: String(j.hello || '').slice(0, 260), tip: String(j.tip || '').slice(0, 200), cheers: (Array.isArray(j.cheers) ? j.cheers : []).map(x => shortOf(x, 70)).filter(Boolean).slice(0, 6) };
    }

    /* ---------- one plan a day ---------- */
    let planning = null;
    function rollover() {
        const c = C(); if (!c.day || c.day === today() || !c.tasks.length) return;
        const n = c.tasks.length, d = c.tasks.filter(t => t.done).length, sc = c.tasks.filter(t => t.done && t.score != null).map(t => t.score);
        const avg = sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : null;
        c.hist[c.day] = { n, d, xp: c.tasks.reduce((a, t) => a + (t.done ? t.xp : 0), 0) + (d === n ? 50 : 0), s: avg };
        Object.keys(c.hist).sort().slice(0, -60).forEach(k => delete c.hist[k]);
        if (d === n && (avg == null || avg >= 75)) c.diff = clamp(c.diff + 1, -3, 6); else if (d / n < .5) c.diff = clamp(c.diff - 1, -3, 6);
        c.prev = { day: c.day, sig: c.tasks.map(sig) };
        c.tasks = []; c.day = ''; c.report = null;
    }
    function addWords(c) {
        if (!c.tasks.length || c.tasks.some(x => x.type === 'words')) return;
        const w = valid({ type: 'words' }); if (!w) return;
        w.id = 'tw_' + hash(today() + 'words').toString(36).slice(0, 4); w.done = 0; c.tasks.unshift(w); save();
    }
    function ensurePlan(force) {
        if (!registered()) return Promise.resolve(false);
        const c = C(), t = today();
        if (c.day !== t) rollover();
        if (c.day === t) addWords(c);
        if (c.day === t && c.tasks.length && !force && (c.ai || c.aiTries >= 2 || !aiOk())) return Promise.resolve(true);
        if (planning) return planning;
        if (c.day !== t || !c.tasks.length || force) {
            Object.assign(c, { day: t, tasks: fallbackPlan(), ai: false, aiTries: 0, focus: '', hello: '', tip: '', cheers: [], report: null, made: Date.now() });
            save();
        }
        if (!aiOk()) { afterPlan(); return Promise.resolve(true); }
        c.pending = true; render();
        planning = aiPlan().then(r => {
            const c2 = C(); c2.pending = false; c2.aiTries = (c2.aiTries || 0) + 1;
            if (r && c2.day === t) {
                const kept = c2.tasks.filter(x => x.done);   // anything already done stays done
                const add = r.tasks.filter(x => !kept.some(k => sig(k) === sig(x)));
                c2.tasks = kept.concat(add).slice(0, Math.max(kept.length, add.some(x => x.type === 'words') || kept.some(x => x.type === 'words') ? 6 : 5));
                Object.assign(c2, { ai: true, focus: r.focus, hello: r.hello, tip: r.tip, cheers: r.cheers });
            }
            save(); afterPlan(); return true;
        }).catch(() => { C().pending = false; afterPlan(); return false; }).finally(() => { planning = null; });
        return planning;
    }
    function afterPlan() { check(true); render(); syncCP(); }

    /* ---------- the app tells Luna what was done ---------- */
    function studyMinutes() { try { const s = JSON.parse(localStorage.getItem('lr_study_timer') || 'null'); if (!s || !s.day) return 0; const d = new Date(); return s.day === d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() ? +s.min || 0 : 0; } catch (e) { return 0; } }
    /* how far a task is: { v, of, ok, score, note } */
    function prog(t) {
        const u = U(), e = ev(), p = t.p, k = today();
        switch (t.type) {
            case 'grammar': { const b = e.best['g' + p.mod]; return { v: b == null ? 0 : b, of: 100, pct: 1, ok: b != null && b >= p.min, score: b, note: b == null ? '' : 'Quiz score ' + b + '%' }; }
            case 'exam': {
                const b = e.best['e:' + p.exam + ':' + p.skill], ws = p.skill === 'writing' || p.skill === 'speaking';
                return { v: b == null ? 0 : b, of: 100, pct: 1, ok: b != null && b >= p.min, score: b, note: b == null ? '' : ws && p.exam === 'ielts' ? 'Band ' + bandOf(b).toFixed(1) : 'Score ' + Math.round(b) + '%' };
            }
            case 'lookup': { const v = ((u.activity || {})[k]) || 0; return { v, of: p.n, ok: v >= p.n, note: v + ' words looked up' }; }
            case 'save': { const v = ((u.savedLog || {})[k]) || 0; return { v, of: p.n, ok: v >= p.n, note: v + ' words saved' }; }
            case 'cards': { const v = e.n.cards || 0; return { v, of: 1, ok: v >= 1, note: 'Flashcard round finished' }; }
            case 'read': { const v = e.n.read || 0; return { v, of: 1, ok: v >= 1, note: 'Passage finished' }; }
            case 'shadow': { const b = e.best.sh; return { v: b || 0, of: 100, pct: 1, ok: b != null && b >= p.min, score: b, note: b == null ? '' : b + '% match' }; }
            case 'tutor': { const v = e.n.tutor || 0; return { v, of: 1, ok: v >= 1, note: 'Talked with the AI Tutor' }; }
            case 'game': { const v = (e.n['game:' + p.g] || 0); return { v, of: 1, ok: v >= 1, note: p.g + ' played' }; }
            case 'timer': { const v = studyMinutes(); return { v, of: p.min, ok: v >= p.min, note: v + ' minutes studied' }; }
            default: return { v: t.done ? 1 : 0, of: 1, ok: !!t.done };
        }
    }
    let checking = false;
    function check(quiet) {
        if (checking) return; checking = true;
        try {
            const c = C(); if (c.day !== today()) { checking = false; if (c.day) ensurePlan(); return; }
            let changed = false;
            c.tasks.forEach(t => { if (t.done || TYPES[t.type].inside) return; const r = prog(t); if (r.ok) { complete(t, r.score, r.note, quiet); changed = true; } });
            if (changed) { save(); render(); syncCP(); }
        } finally { checking = false; }
    }
    function complete(t, score, note, quiet) {
        const c = C(), u = U(); if (t.done) return;
        t.done = 1; t.at = Date.now(); t.score = score == null ? null : Math.round(score); t.note = note || 'Done';
        c.xp += t.xp; try { u.gamePts = (u.gamePts || 0) + t.xp; } catch (e) { }
        try { pfFeed('mission', 'Luna Coach · ' + TYPES[t.type].title(t.p) + ' ✓'); } catch (e) { }
        const left = c.tasks.filter(x => !x.done).length;
        if (!left) { c.xp += 50; try { u.gamePts = (u.gamePts || 0) + 50; } catch (e) { } }
        save();
        if (!quiet) celebrate(t, left);
        if (!left) setTimeout(dayReport, 1200);
    }
    function onEv(kind, d) {
        const e = ev();
        if (kind === 'grammar' && d && d.id != null) e.best['g' + d.id] = Math.max(e.best['g' + d.id] || 0, num(d.pct, 0, 100, 0));
        if (kind === 'exam' && d) { const kx = 'e:' + (d.exam === 'cefr' ? 'cefr' : 'ielts') + ':' + d.skill; e.best[kx] = Math.max(e.best[kx] || 0, Math.round(+d.pct || 0)); }
        save(); later();
    }
    function onFeed(k, x) {
        const e = ev();
        if (k === 'cards') e.n.cards = (e.n.cards || 0) + 1;
        else if (k === 'ai') e.n.tutor = (e.n.tutor || 0) + 1;
        else if (k === 'game') { const g = GAMES.find(n => x.indexOf(n) === 0); if (g) e.n['game:' + g] = (e.n['game:' + g] || 0) + 1; }
        else if (k === 'exam') {
            if (/^Reading Lab/.test(x)) e.n.read = (e.n.read || 0) + 1;
            else if (/^Shadowing/.test(x)) { const m = x.match(/(\d+)%/); if (m) e.best.sh = Math.max(e.best.sh || 0, +m[1]); }
        } else if (k === 'mission' || k === 'profile') return;
        later();
    }
    let lt = 0; function later() { clearTimeout(lt); lt = setTimeout(() => check(false), 250); }

    /* ---------- mistakes: everything the learner got wrong, so Luna can explain the right answer ---------- */
    function addMistakes(list) {
        const c = C(); let n = 0;
        (list || []).forEach(m => {
            if (!m || !m.q) return;
            const it = { id: 'm' + Date.now().toString(36) + (n++), t: Date.now(), src: m.src || 'practice', top: shortOf(m.top || '', 40), q: String(m.q).slice(0, 240), you: String(m.you == null ? '' : m.you).slice(0, 160), ok: String(m.ok == null ? '' : m.ok).slice(0, 160), why: m.why ? String(m.why).slice(0, 300) : '', tr: m.tr ? String(m.tr).slice(0, 300) : '' };
            if (c.mis.some(x => x.q === it.q && x.you === it.you)) return;
            c.mis.unshift(it);
        });
        c.mis = c.mis.slice(0, 60); save(); render();
    }
    const MIS_SYS = (lang) => `You are Luna, a kind and exact English teacher. For each mistake the learner made, explain in simple English why their answer is wrong and why the right answer is right (max 30 words), give the rule in a few words, and one short memory tip.${lang !== 'en' && LANG_N[lang] ? ' Also give "tr": the same explanation in ' + LANG_N[lang] + '.' : ''} Then one sentence of personal advice about the pattern in these mistakes, and one warm motivating sentence.
Reply JSON only: {"items":[{"id":"...","why":"...","rule":"...","tip":"..."${lang !== 'en' && LANG_N[lang] ? ',"tr":"..."' : ''}}],"advice":"...","cheer":"..."}`;
    async function explainMistakes() {
        const c = C(), todo = c.mis.filter(m => !m.why).slice(0, 8); if (!todo.length) return { advice: c.misAdvice || '', cheer: '' };
        if (!aiOk()) throw new Error('ai');
        const lang = learnLang();
        const j = await aiJson(MIS_SYS(lang), JSON.stringify(todo.map(m => ({ id: m.id, topic: m.top, question: m.q, learner: m.you, right: m.ok }))), { max: 1400, temp: .4 });
        if (!j || !Array.isArray(j.items)) throw new Error('ai');
        j.items.forEach(x => { const m = c.mis.find(y => y.id === x.id); if (m) { m.why = String(x.why || '').slice(0, 300); m.rule = String(x.rule || '').slice(0, 80); m.tip = String(x.tip || '').slice(0, 160); m.tr = String(x.tr || '').slice(0, 300); } });
        c.misAdvice = String(j.advice || '').slice(0, 240); save();
        return { advice: c.misAdvice, cheer: String(j.cheer || '').slice(0, 160) };
    }
    /* the report Luna gives when every task is done */
    async function dayReport() {
        const c = C(); if (c.report || !aiOk()) { render(); return; }
        const facts = { name: firstName(), tasks: c.tasks.map(t => ({ task: TYPES[t.type].title(t.p), result: t.note || '', score: t.score })), mistakes_today: c.mis.filter(m => m.t > Date.now() - 864e5).slice(0, 8).map(m => ({ q: shortOf(m.q, 80), you: m.you, right: m.ok })) };
        const j = await aiJson('You are Luna, a warm English coach. The learner finished every task today. Write a short day report: "good" (one specific thing they did well), "fix" (the one thing to work on tomorrow, specific), "say" (2 short spoken sentences of praise and encouragement, use the first name once). Reply JSON only: {"good":"...","fix":"...","say":"..."}', JSON.stringify(facts), { max: 400, temp: .7 });
        if (j && j.say) { c.report = { good: String(j.good || '').slice(0, 200), fix: String(j.fix || '').slice(0, 200), say: String(j.say).slice(0, 260) }; save(); render(); }
    }

    /* ---------- notifications: the alerts server keeps reminding while tasks are left ---------- */
    let cpBusy = false;
    async function syncCP() {
        try {
            if (cpBusy || !window.LRRemind || !LRRemind.on || typeof lrFbBase !== 'function') return;
            const c = C(); if (!c.day) return;
            const left = c.tasks.filter(t => !t.done), next = left[0];
            const v = { d: c.day, l: left.length, n: c.tasks.length, t: next ? shortOf(TYPES[next.type].title(next.p), 60) : '' };
            const sk = JSON.stringify(v); if (LS.get('lc_cp', '') === sk) return;
            cpBusy = true; const uid = await lrFbBase(); await firebase.database().ref('rm/' + uid + '/cp').set(v); LS.set('lc_cp', sk);
        } catch (e) { } finally { cpBusy = false; }
    }

    /* ---------- Luna's voice: soft and gentle (OpenAI voice through the AI server; the phone's own voice if that fails) ---------- */
    const VOICE = 'Voice: a soft, gentle, warm young woman speaking close to the microphone. Calm, kind and unhurried, smooth and quiet, with a light smile. ' +
        'Clear, natural English pronunciation that a language learner can follow. Never loud, never sharp, never robotic. Short natural pauses between sentences.';
    const V = { on: LS.get('lc_voice', '1') === '1', ctx: null, src: null, an: null, gain: null, cache: new Map(), tok: 0, amp: 0, utter: null, busy: false };
    function vctx() { try { V.ctx = V.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (V.ctx.state === 'suspended') V.ctx.resume(); } catch (e) { V.ctx = null; } return V.ctx; }
    async function ttsBuf(text) {
        if (V.cache.has(text)) return V.cache.get(text);
        if (!aiOk()) throw 0;
        for (const [model, voice] of [['gpt-4o-mini-tts', 'shimmer'], ['tts-1', 'shimmer']]) {
            const body = { model, voice, input: text, response_format: 'mp3' };
            if (model === 'gpt-4o-mini-tts') body.instructions = VOICE; else body.speed = .94;
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
                if (r.ok) { const b = await r.arrayBuffer(); if (b.byteLength > 400) { if (V.cache.size > 24) V.cache.delete(V.cache.keys().next().value); V.cache.set(text, b); return b; } }
            } catch (e) { }
        }
        throw 0;
    }
    function playBuf(buf, tok) {
        return new Promise(async (res) => {
            try {
                const c = vctx(); if (!c) return res(false);
                const ab = await new Promise((ok, no) => { const p = c.decodeAudioData(buf.slice(0), ok, no); if (p && p.then) p.then(ok, no); });
                if (tok !== V.tok) return res(true);
                const s = c.createBufferSource(); s.buffer = ab;
                const g = c.createGain(); g.gain.value = .92;
                const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9500;   // takes the edge off "s" sounds: softer on the ear
                const an = c.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .7;
                s.connect(lp); lp.connect(g); g.connect(an); an.connect(c.destination);
                V.src = s; V.an = an; s.onended = () => { V.an = null; res(true); }; s.start();
            } catch (e) { res(false); }
        });
    }
    function sysVoice(text, tok) {
        return new Promise(res => {
            if (!('speechSynthesis' in window)) return res(false);
            try {
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
                const v = vs.find(v => /(samantha|google uk english female|aria|jenny|libby|sonia|serena|karen|moira|tessa|female)/i.test(v.name)) || vs.find(v => /en-GB/i.test(v.lang)) || vs[0];
                if (v) u.voice = v; u.lang = (v && v.lang) || 'en-GB'; u.rate = .9; u.pitch = 1.06; u.volume = .85;
                let fake = 0; const tick = setInterval(() => { if (tok !== V.tok) return; fake += .45; V.amp = .25 + .2 * Math.abs(Math.sin(fake)); }, 90);
                const done = () => { clearInterval(tick); V.amp = 0; res(true); };
                u.onend = done; u.onerror = done; V.utter = u; speechSynthesis.speak(u);
                setTimeout(done, String(text).split(/\s+/).length * 620 + 3000);
            } catch (e) { res(false); }
        });
    }
    function stopVoice() {
        V.tok++; V.amp = 0; V.busy = false;
        try { V.src && V.src.stop(); } catch (e) { } V.src = null; V.an = null;
        try { if (V.utter) speechSynthesis.cancel(); } catch (e) { } V.utter = null;
        D.querySelectorAll('.lc-say.on').forEach(b => b.classList.remove('on'));
    }
    /* say(text): speak now (only after a tap somewhere, as phones require). force: even when the voice is switched off */
    async function say(text, btn, force) {
        text = String(text || '').replace(/[*_#`]/g, '').trim(); if (!text) return;
        if (!V.on && !force) return;
        stopVoice(); const tok = V.tok; V.busy = true;
        if (btn) btn.classList.add('on'); orbLoop();
        let ok = false;
        try { const b = await ttsBuf(text); if (tok !== V.tok) return; ok = await playBuf(b, tok); } catch (e) { }
        if (!ok && tok === V.tok) await sysVoice(text, tok);
        if (tok === V.tok) { V.busy = false; if (btn) btn.classList.remove('on'); }
    }
    function voiceToggle() { V.on = !V.on; LS.set('lc_voice', V.on ? '1' : '0'); if (!V.on) stopVoice(); D.querySelectorAll('.lc-vt').forEach(b => { b.classList.toggle('off', !V.on); b.innerHTML = I(V.on ? 'vol' : 'mute'); b.setAttribute('aria-label', V.on ? 'Turn Luna’s voice off' : 'Turn Luna’s voice on'); }); toast(V.on ? '🔊 Luna will speak' : '🔇 Luna is quiet now'); }
    const canAutoSpeak = () => V.on && D.visibilityState === 'visible' && (!navigator.userActivation || navigator.userActivation.hasBeenActive);
    function ampNow() {
        if (V.an) { const a = new Uint8Array(V.an.fftSize); V.an.getByteTimeDomainData(a); let s = 0; for (let i = 0; i < a.length; i++) { const x = (a[i] - 128) / 128; s += x * x; } V.amp = V.amp * .6 + Math.min(1, Math.sqrt(s / a.length) * 4.2) * .4; }
        return V.amp;
    }

    /* ---------- icons ---------- */
    const P = {
        grammar: 'M4 18 8.5 6l4.5 12M5.8 14h5.4M15.2 11.6c.5-.4 1.2-.6 2-.6 1.6 0 2.6.9 2.6 2.4V18m0-3.2c-1.3 0-5 .1-5 1.8 0 .9.7 1.5 1.8 1.5 1.6 0 3.2-1.1 3.2-3.3',
        reading: 'M12 6.6C10.3 5.3 8 4.6 4.5 4.6v13c3.5 0 5.8.7 7.5 2 1.7-1.3 4-2 7.5-2v-13c-3.5 0-5.8.7-7.5 2zM12 6.6v13',
        listening: 'M4.5 15v-3a7.5 7.5 0 0 1 15 0v3M4.5 15a2 2 0 0 1 2-2h1v7h-1a2 2 0 0 1-2-2zM19.5 15a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z',
        writing: 'M15.5 4.5l4 4L9 19H5v-4zM13.5 6.5l4 4', write: 'M4 20h16M14.5 5l3.5 3.5L9.5 17H6v-3.5z',
        speaking: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
        lookup: 'M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5', save: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z',
        cards: 'M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5', book: 'M5 4.5h11a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2zM5 17.5a2 2 0 0 1 2-2h11M9 8.5h5',
        shadow: 'M3 12h2.2l2-5 3 10 3-14 3 12 2-6 1 3H21', tutor: 'M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5zM8.5 11h.01M12 11h.01M15.5 11h.01',
        game: 'M7 8.5h10a4 4 0 0 1 4 4V14a3 3 0 0 1-5.3 1.9l-1.2-1.4h-5l-1.2 1.4A3 3 0 0 1 3 14v-1.5a4 4 0 0 1 4-4zM7.5 11v3M6 12.5h3M15.5 12h.01M17.5 13.5h.01',
        timer: 'M12 8.5v4l2.5 1.5M9.5 3h5M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15z', fix: 'M12 3.5l1.6 4.4L18 9.5l-4.4 1.6L12 15.5l-1.6-4.4L6 9.5l4.4-1.6zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
        vocab: 'M4.5 7h11v13h-11zM8.5 4h11v12.5M7.5 12.5h5M7.5 15.5h3', check: 'M5 12.5 10 17.5 19 7', lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2',
        vol: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11', mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
        bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0', x: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
        play: 'M8 5.5v13l10.5-6.5z', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', warn: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17h.01',
        mic: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21', stop: 'M7 7h10v10H7z', retry: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8'
    };
    const I = (n) => '<svg class="lc-i" viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'play' || n === 'stop' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.spark) + '"/></svg>';
    const icOf = (t) => { const x = TYPES[t.type].ic; return typeof x === 'function' ? x(t.p) : x; };

    /* ---------- Luna: a small liquid moon, drawn in 3D on the graphics chip, that ripples while she speaks ---------- */
    const FS = `#version 300 es
precision highp float;
uniform vec2 R;uniform float T;uniform float A;out vec4 o;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
 float ang=atan(uv.y,uv.x),r=length(uv);
 float rad=.7+.01*sin(T*1.1)+A*.045;
 float wob=.007*sin(ang*3.+T*1.6)+.005*sin(ang*5.-T*2.1)+A*.035*sin(ang*7.+T*7.);
 float e=r-(rad+wob);
 vec3 col=vec3(0.);float al=0.;
 if(e<.01){
  vec2 s=uv/(rad+wob);float z=sqrt(max(0.,1.-dot(s,s)));vec3 N=normalize(vec3(s,z));
  float t=T*.11;vec3 q=N*1.7+vec3(t,t*.7,-t*.5);
  float w=fb(q+fb(q*1.6+vec3(T*.09))*1.3+A*.6);
  vec3 Np=normalize(N+(vec3(fb(q+3.1),fb(q+7.7),0.)-.5)*(.32+A*.4));
  vec3 L=normalize(vec3(-.55,.62,.6));
  float dif=max(dot(Np,L),0.),fr=pow(1.-N.z,2.2);
  vec3 deep=vec3(.24,.21,.58),mid=vec3(.56,.5,1.),pearl=vec3(.97,.95,1.),gold=vec3(1.,.82,.52);
  vec3 b=mix(deep,mid,smoothstep(.25,.7,w));b=mix(b,pearl,smoothstep(.55,.85,w)*.7);
  col=b*(.5+.7*dif)+vec3(.35,.3,.7)*pow(z,3.)*.25;
  vec3 H=normalize(L+vec3(0,0,1));col+=pow(max(dot(Np,H),0.),46.)*.95;
  col+=gold*fr*smoothstep(-.3,.7,dot(N.xy,normalize(vec2(.55,-.84))))*(.75+.25*sin(T*.6));
  col+=vec3(.55,.5,1.)*fr*.45+A*vec3(.55,.5,1.)*smoothstep(.5,.9,w)*.5;
  al=smoothstep(.006,-.01,e);col*=al;
 }
 float g=exp(-max(e,0.)*8.)*(.45+A*.5)*(1.-al)*smoothstep(1.,.82,r);
 vec3 gc=mix(vec3(.45,.4,1.),vec3(1.,.78,.5),.3+.2*sin(ang+T*.4))*g;
 o=vec4(col+gc,max(al,g));
}`;
    const VSH = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const ORBS = new Set();
    let orbRaf = 0, orbT0 = performance.now();
    function lowEnd() { try { if (LS.get('lc_gl', '') === '1') return false; return (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || LS.get('lunarise_lite', '') === '1'; } catch (e) { return false; } }
    function orbHTML(size, cls) { return '<span class="lc-orb ' + (cls || '') + '" style="--s:' + size + 'px" aria-hidden="true"><canvas width="' + size * 2 + '" height="' + size * 2 + '"></canvas><i class="lc-orbf"></i></span>'; }
    function mountOrbs(root) {
        (root || D).querySelectorAll('.lc-orb:not([data-on])').forEach(w => {
            w.setAttribute('data-on', '1');
            const cv = w.querySelector('canvas'); if (!cv) return;
            if (REDUCED || lowEnd()) { w.classList.add('flat'); return; }
            let gl = null; try { gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { }
            if (!gl) { w.classList.add('flat'); return; }
            const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : null; };
            const vs = sh(gl.VERTEX_SHADER, VSH), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) { w.classList.add('flat'); return; }
            const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { w.classList.add('flat'); return; }
            gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
            const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
            const o = { w, cv, gl, uR: gl.getUniformLocation(pr, 'R'), uT: gl.getUniformLocation(pr, 'T'), uA: gl.getUniformLocation(pr, 'A'), vis: true, a: 0 };
            try { o.io = new IntersectionObserver(es => { o.vis = es[0].isIntersecting; if (o.vis) orbLoop(); }); o.io.observe(w); } catch (e) { }
            w.classList.add('gl'); ORBS.add(o); orbLoop();
        });
    }
    function unmountOrbs(root) { ORBS.forEach(o => { if (!root.contains(o.w)) return; try { o.io && o.io.disconnect(); const x = o.gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (e) { } ORBS.delete(o); }); }
    let lastF = 0;
    function orbLoop() {
        if (orbRaf) return;
        const f = (now) => {
            orbRaf = 0;
            ORBS.forEach(o => { if (!o.w.isConnected) { ORBS.delete(o); try { o.io && o.io.disconnect(); } catch (e) { } } });
            const live = [...ORBS].filter(o => o.vis), flats = D.querySelectorAll('.lc-orb.flat');
            if ((!live.length && !(V.busy && flats.length)) || D.hidden) { flats.forEach(w => w.style.setProperty('--amp', '0')); return; }
            orbRaf = requestAnimationFrame(f);
            if (now - lastF < 30) return; lastF = now;      // about 30 frames a second is plenty for a slow liquid
            const amp = ampNow();
            live.forEach(o => {
                o.a += (amp - o.a) * .35;
                const g = o.gl; g.viewport(0, 0, o.cv.width, o.cv.height); g.uniform2f(o.uR, o.cv.width, o.cv.height); g.uniform1f(o.uT, (now - orbT0) / 1000); g.uniform1f(o.uA, o.a);
                g.drawArrays(g.TRIANGLES, 0, 3);
            });
            flats.forEach(w => w.style.setProperty('--amp', amp.toFixed(3)));
        };
        orbRaf = requestAnimationFrame(f);
    }
    D.addEventListener('visibilitychange', () => { if (!D.hidden) orbLoop(); });

    /* ---------- the Hub card ---------- */
    const left = () => C().tasks.filter(t => !t.done);
    const LOCAL_CHEERS = ['Beautiful work. That one is done.', 'Yes! Luna checked it, well done.', 'Lovely, you are getting stronger.', 'Great job, keep this rhythm.', 'That was excellent, truly.'];
    function rowHTML(t, big) {
        const ty = TYPES[t.type], r = t.done ? null : prog(t), pc = r && r.of > 1 && !r.pct ? Math.min(100, r.v / r.of * 100) : r && r.pct && r.v ? r.v : 0;
        const sub = t.done ? '<span class="lc-chk">' + I('check') + 'Checked by Luna</span>' + (t.note ? ' · ' + esc(t.note) : '') : esc(ty.sub(t.p)) + (r && r.of > 1 && !r.pct ? ' · <b>' + Math.min(r.v, r.of) + '/' + r.of + '</b>' : '');
        return '<li class="lc-t' + (t.done ? ' done' : '') + (ty.inside ? ' in' : '') + '" data-id="' + t.id + '">' +
            '<button type="button" class="lc-tb" data-go="' + t.id + '"' + (t.done ? ' aria-disabled="true"' : '') + '>' +
            '<span class="lc-tic">' + (t.done ? I('check') : I(icOf(t))) + '</span>' +
            '<span class="lc-tx"><b>' + esc(ty.title(t.p)) + '</b><span class="lc-ts">' + sub + '</span>' +
            (big && t.why && !t.done ? '<span class="lc-tw">' + esc(t.why) + '</span>' : '') +
            (!t.done && pc > 0 ? '<span class="lc-tp"><i style="width:' + pc.toFixed(0) + '%"></i></span>' : '') + '</span>' +
            (t.done ? '<span class="lc-xp">+' + t.xp + ' XP</span>' : '<span class="lc-go">' + (ty.inside ? 'Start' : 'Go') + I('next') + '</span>') +
            '</button></li>';
    }
    function liquid(done, n) {
        const p = n ? done / n : 0;
        return '<div class="lc-liq" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + done + '" aria-label="Tasks done">' +
            '<div class="lc-lf" style="--p:' + (p * 100).toFixed(1) + '%"><svg class="lc-wv" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 V12 H0Z"/></svg><svg class="lc-wv b" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q15 12 30 6 T60 6 T90 6 T120 6 V12 H0Z"/></svg></div></div>';
    }
    function planLabel() { const d = new Date(); return d.toLocaleDateString('en-GB', { weekday: 'long' }) + ' plan · level ' + CEFR[level()]; }
    function cardHTML() {
        if (registered() && window.DL) return DL.card();
        if (!registered()) return '<div class="lc-in lc-intro">' + orbHTML(84, 'lc-o-card') + '<div class="lc-hx"><p class="lc-kick">Luna Coach</p><h2 class="lc-h">Meet Luna, your AI coach</h2><p class="lc-hello">Take the 8-minute level test. Then Luna plans your day every morning, checks your work and explains every mistake.</p><button type="button" class="lc-btn pri" data-a="test">' + I('spark') + 'Take the level test</button></div></div>';
        const c = C(), n = c.tasks.length, d = n - left().length, xp = c.tasks.reduce((a, t) => a + (t.done ? t.xp : 0), 0) + (n && d === n ? 50 : 0);
        const head = !n ? 'Planning your day…' : d === n ? 'All done for today' : c.focus ? 'Today: ' + c.focus : n - d + ' task' + (n - d === 1 ? '' : 's') + ' for today';
        const hello = d === n && n ? (c.report ? c.report.say : 'Every task is checked. See you tomorrow for a new plan.') : (c.hello || 'Here is your plan for today. I check every task myself, so just do the work.');
        const misN = c.mis.filter(m => !m.seen).length;
        const remind = window.LRRemind && !LRRemind.on ? '<button type="button" class="lc-chip" data-a="remind">' + I('bell') + 'Remind me until done</button>' : '';
        const noTest = !(U().placement || {}).band ? '<button type="button" class="lc-chip" data-a="retest">' + I('spark') + 'Take the level test for a sharper plan</button>' : '';
        return '<div class="lc-in">' +
            '<div class="lc-side">' +
            '<div class="lc-hd">' + orbHTML(76, 'lc-o-card') + '<div class="lc-hx"><p class="lc-kick">Luna Coach <span>· ' + esc(planLabel()) + '</span></p><h2 class="lc-h">' + esc(head) + '</h2></div>' +
            '<button type="button" class="lc-say" data-a="hello" aria-label="Hear Luna">' + I('vol') + '</button></div>' +
            '<p class="lc-hello">' + esc(hello) + '</p>' +
            '<div class="lc-pr">' + liquid(d, n) + '<div class="lc-prt"><b>' + d + ' of ' + n + ' done</b><span>+' + xp + ' XP today</span></div></div>' +
            (c.pending ? '<p class="lc-think"><i></i>Luna is making today’s plan for you…</p>' : '') +
            '<div class="lc-ft">' + (misN ? '<button type="button" class="lc-chip warn" data-a="mis">' + I('warn') + misN + ' mistake' + (misN === 1 ? '' : 's') + ' to review</button>' : '') + remind + noTest +
            '<button type="button" class="lc-chip" data-a="open">' + I('spark') + 'Open coach</button></div>' +
            '</div>' +
            '<div class="lc-main"><ul class="lc-list">' + c.tasks.map(t => rowHTML(t, false)).join('') + '</ul>' +
            '<p class="lc-lock">' + I('lock') + 'You can’t tick these yourself: Luna sees your work and marks it.</p></div>' +
            '</div>';
    }
    let cardEl = null;
    function insertCard() {
        const v = $('view-dashboard'); if (!v) return null;
        if (cardEl && cardEl.isConnected) return cardEl;
        cardEl = D.createElement('section'); cardEl.id = 'lc-card'; cardEl.className = 'lc-card dl-card'; cardEl.setAttribute('aria-label', 'Luna Coach, today’s plan');
        const hero = v.querySelector('.hb-hero'); if (hero && hero.nextSibling) v.insertBefore(cardEl, hero.nextSibling); else v.insertBefore(cardEl, v.firstChild);
        cardEl.addEventListener('click', onCardClick);
        // the old fixed "Today's mission" list is replaced by Luna's plan
        const old = $('hb-missions'), oc = old && old.closest('.hb-card'); if (oc) { oc.style.display = 'none'; const g = oc.parentElement; if (g) g.classList.add('lc-solo'); }
        return cardEl;
    }
    function render() {
        const el = insertCard(); if (el) { const keep = el.querySelector('.lc-orb'); el.innerHTML = cardHTML(); if (keep && keep.classList.contains('gl')) { const n = el.querySelector('.lc-orb'); if (n) n.replaceWith(keep); } mountOrbs(el); }
        if ($('lc-pn') && PN.view === 'tabs') paintPanel();
        try { const nx = left()[0], b = $('hb-continue-t'), bt = $('hb-continue'); if (nx && b && bt && registered()) { b.textContent = TYPES[nx.type].title(nx.p); bt.dataset.go = 'LC.next()'; } } catch (e) { }
    }
    function onCardClick(e) {
        const g = e.target.closest('[data-go]'); if (g) { const t = C().tasks.find(x => x.id === g.dataset.go); if (t && !t.done) go(t); else if (t) toast('✓ Luna already checked this one'); return; }
        const a = e.target.closest('[data-a]'); if (!a) return;
        const k = a.dataset.a;
        if (k === 'hello') { const c = C(); say(c.report && !left().length ? c.report.say : (c.hello || 'Here is your plan for today. ' + left().map(t => TYPES[t.type].title(t.p)).slice(0, 3).join('. ') + '.') + (c.tip && left().length ? ' ' + c.tip : ''), a, true); }
        else if (k === 'open') openPanel('today');
        else if (k === 'mis') openPanel('mis');
        else if (k === 'remind') { try { LRRemind.toggle(); setTimeout(() => { render(); syncCP(); }, 2500); } catch (x) { } }
        else if (k === 'test') { try { LRWelcome.open(); } catch (x) { } }
        else if (k === 'retest') { try { LRWelcome.test(); } catch (x) { } }
    }

    /* ---------- open the right place for a task ---------- */
    function go(t) {
        closeNag();
        if (t.type === 'words') { closePanel(); try { LRDW.open(); } catch (e) { } return; }
        if (TYPES[t.type].inside) { openPanel('today'); runTask(t); return; }
        closePanel(); const p = t.p;
        try {
            if (t.type === 'grammar') { navigateTo('grammar'); setTimeout(() => { try { openGrammarLesson(p.mod); setTimeout(() => { try { setGrammarTab('quiz'); } catch (e) { } }, 160); } catch (e) { } }, 120); }
            else if (t.type === 'exam') { try { pfPractice(p.exam, p.skill); } catch (e) { navigateTo('certificates'); } }
            else if (t.type === 'lookup' || t.type === 'save') navigateTo('dictionary');
            else if (t.type === 'cards') fcOpen();
            else if (t.type === 'read') navigateTo('reading');
            else if (t.type === 'shadow') { try { pfPractice('ielts', 'shadowing'); } catch (e) { navigateTo('certificates'); } }
            else if (t.type === 'tutor') navigateTo('ai-chat');
            else if (t.type === 'game') navigateTo('games');
            else if (t.type === 'timer') { navigateTo('dashboard'); setTimeout(() => { const s = $('st-card'); if (s) s.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); }, 80); }
        } catch (e) { }
        toast(TYPES[t.type].title(t.p) + ' · Luna will check it when you finish');
    }
    function next() { const t = left()[0]; if (t) go(t); else openPanel('today'); }

    /* ---------- a task is done: a ripple on its row, the XP, and a soft word from Luna ---------- */
    function celebrate(t, n) {
        const c = C(), list = (c.cheers && c.cheers.length ? c.cheers : LOCAL_CHEERS);
        const line = list[(hash(t.id) + c.tasks.filter(x => x.done).length) % list.length];
        const msg = n ? line + ' ' + (n === 1 ? 'One task to go.' : n + ' tasks to go.') : 'Every task is done today. I am so proud of you' + (firstName() ? ', ' + firstName() : '') + '.';
        render();
        const row = D.querySelector('#lc-card [data-id="' + t.id + '"], #lc-pn [data-id="' + t.id + '"]');
        const onScreen = row && row.getBoundingClientRect().bottom > 0 && row.getBoundingClientRect().top < innerHeight && row.offsetParent;
        D.querySelectorAll('[data-id="' + t.id + '"]').forEach(r => { r.classList.add('just'); setTimeout(() => r.classList.remove('just'), 1600); });
        if (!onScreen) toast('✓ Luna checked: ' + TYPES[t.type].title(t.p) + (t.note ? ' · ' + t.note : ''));
        if (!n) { try { triggerConfetti(); } catch (e) { } }
        if (canAutoSpeak()) setTimeout(() => say(msg), 350);
    }

    /* ---------- the coach panel: Today · Mistakes · Week, and the tasks Luna grades herself ---------- */
    const PN = { tab: 'today', view: 'tabs', task: null, last: null };
    function openPanel(tab) {
        PN.tab = tab || PN.tab || 'today'; PN.view = 'tabs'; closeNag();
        let el = $('lc-pn');
        if (!el) {
            PN.last = D.activeElement;
            el = D.createElement('div'); el.id = 'lc-pn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Luna Coach');
            el.innerHTML = '<div class="lc-pbd" data-a="close"></div><div class="lc-ps" tabindex="-1"><header class="lc-ph">' + orbHTML(48, 'lc-o-pn') +
                '<div class="lc-pt"><b>Luna Coach</b><span id="lc-pst"></span></div><button type="button" class="lc-ib lc-vt' + (V.on ? '' : ' off') + '" data-a="voice" aria-label="' + (V.on ? 'Turn Luna’s voice off' : 'Turn Luna’s voice on') + '">' + I(V.on ? 'vol' : 'mute') + '</button>' +
                '<button type="button" class="lc-ib" data-a="close" aria-label="Close">' + I('x') + '</button></header>' +
                '<nav class="lc-tabs" role="tablist"><button type="button" role="tab" data-tab="today">Today</button><button type="button" role="tab" data-tab="mis">Mistakes<i id="lc-misn"></i></button><button type="button" role="tab" data-tab="week">Week</button><span class="lc-tabi"></span></nav>' +
                '<div class="lc-pb" id="lc-pb"></div></div>';
            D.body.appendChild(el); D.documentElement.classList.add('lc-lock');
            el.addEventListener('click', onPanelClick); D.addEventListener('keydown', onPanelKey);
            mountOrbs(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
        }
        paintPanel();
        setTimeout(() => { const f = el.querySelector('.lc-ps'); if (f && !f.contains(D.activeElement)) try { f.focus({ preventScroll: true }); } catch (e) { } }, 60);
    }
    function closePanel() {
        const el = $('lc-pn'); if (!el) return; stopVoice(); stopRec();
        el.classList.remove('on'); D.documentElement.classList.remove('lc-lock'); D.removeEventListener('keydown', onPanelKey);
        setTimeout(() => { unmountOrbs(el); el.remove(); }, REDUCED ? 0 : 380);
        if (PN.last && PN.last.focus) try { PN.last.focus({ preventScroll: true }); } catch (e) { }
    }
    function onPanelKey(e) { if (e.key === 'Escape') { if (PN.view !== 'tabs') { PN.view = 'tabs'; stopRec(); paintPanel(); } else closePanel(); } }
    function paintPanel() {
        const el = $('lc-pn'); if (!el) return; const c = C(), pb = $('lc-pb');
        $('lc-pst').textContent = registered() ? 'Level ' + CEFR[level()] + (c.diff ? ' · step ' + (c.diff > 0 ? '+' : '') + c.diff : '') + ' · ' + c.xp + ' XP with Luna' : 'Your AI coach';
        const mn = c.mis.filter(m => !m.seen).length; $('lc-misn').textContent = mn ? String(mn) : '';
        el.querySelectorAll('.lc-tabs [data-tab]').forEach((b, i) => { const on = b.dataset.tab === PN.tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on) el.querySelector('.lc-tabi').style.transform = 'translateX(' + (i * 100) + '%)'; });
        el.querySelector('.lc-tabs').hidden = PN.view !== 'tabs';
        if (PN.view !== 'tabs') return;
        const st = PN.painted === PN.tab ? pb.scrollTop : 0;
        pb.innerHTML = PN.tab === 'mis' ? misHTML() : PN.tab === 'week' ? weekHTML() : todayHTML();
        pb.scrollTop = st; PN.painted = PN.tab; mountOrbs(pb);
        if (PN.tab === 'mis' && c.mis.some(m => !m.seen)) { c.mis.forEach(m => { m.seen = 1; }); save(); setTimeout(() => { const x = $('lc-misn'); if (x) x.textContent = ''; if (cardEl) render(); }, 1200); }
    }
    function todayHTML() {
        if (!registered()) return '<div class="lc-empty">' + orbHTML(96, '') + '<h3>Meet Luna</h3><p>Take the level test and Luna plans every day for you.</p><button type="button" class="lc-btn pri" data-a="test">Take the level test</button></div>';
        const c = C(), n = c.tasks.length, d = n - left().length;
        return (c.report && d === n ? '<div class="lc-rep"><p class="lc-kick">Luna’s report for today</p><p><b>Well done:</b> ' + esc(c.report.good) + '</p><p><b>Tomorrow:</b> ' + esc(c.report.fix) + '</p><button type="button" class="lc-say sm" data-say="' + esc(c.report.say) + '" aria-label="Hear Luna">' + I('vol') + 'Hear Luna</button></div>' : '') +
            '<div class="lc-hi"><p>' + esc(c.hello || 'Here is your plan for today. I check every task myself, so just do the work.') + '</p>' + (c.tip ? '<p class="lc-tip">' + I('spark') + esc(c.tip) + '</p>' : '') +
            '<button type="button" class="lc-say sm" data-say="' + esc((c.hello || 'Here is your plan for today.') + (c.tip ? ' ' + c.tip : '')) + '" aria-label="Hear Luna">' + I('vol') + 'Hear Luna</button></div>' +
            '<div class="lc-pr big">' + liquid(d, n) + '<div class="lc-prt"><b>' + d + ' of ' + n + ' done</b><span>' + (d === n && n ? 'Bonus +50 XP' : 'All done = +50 XP bonus') + '</span></div></div>' +
            '<ul class="lc-list big">' + c.tasks.map(t => rowHTML(t, true)).join('') + '</ul>' +
            '<p class="lc-lock">' + I('lock') + 'Only Luna can mark a task done. She sees quiz scores, exam practice, words and games, and grades writing and speaking herself.</p>';
    }
    function misHTML() {
        const c = C();
        if (!c.mis.length) return '<div class="lc-empty">' + orbHTML(84, '') + '<h3>No mistakes yet</h3><p>When you get an answer wrong in a grammar quiz, an exam practice or a Luna task, it appears here with the right answer and why.</p></div>';
        const need = c.mis.filter(m => !m.why).length;
        return '<div class="lc-mact">' + (need ? '<button type="button" class="lc-btn pri" data-a="explain">' + I('spark') + 'Explain ' + Math.min(8, need) + ' with Luna</button>' : '') +
            (c.mis.length >= 3 ? '<button type="button" class="lc-btn" data-a="practise">' + I('fix') + 'Practise these</button>' : '') + '</div>' +
            '<div id="lc-madv">' + (c.misAdvice ? '<p class="lc-adv">' + I('spark') + esc(c.misAdvice) + '</p>' : '') + '</div>' +
            '<ul class="lc-mis">' + c.mis.slice(0, 40).map(m => '<li class="lc-m">' +
                '<div class="lc-mh"><span class="lc-src">' + esc(m.top || m.src) + '</span><time>' + esc(ago(m.t)) + '</time></div>' +
                '<p class="lc-mq">' + esc(m.q) + '</p>' +
                (m.you ? '<p class="lc-my"><i>' + I('x') + '</i><span>' + esc(m.you) + '</span></p>' : '') + '<p class="lc-mo"><i>' + I('check') + '</i><span>' + esc(m.ok) + '</span></p>' +
                (m.why ? '<div class="lc-mw"><p>' + esc(m.why) + '</p>' + (m.rule ? '<p class="lc-rule">Rule: ' + esc(m.rule) + '</p>' : '') + (m.tip ? '<p class="lc-rule">Tip: ' + esc(m.tip) + '</p>' : '') + (m.tr ? '<p class="lc-tr">' + esc(m.tr) + '</p>' : '') +
                    '<button type="button" class="lc-say xs" data-say="' + esc((m.ok ? 'The right answer is: ' + m.ok + '. ' : '') + m.why) + '" aria-label="Hear the explanation">' + I('vol') + '</button></div>' : '') +
                '</li>').join('') + '</ul>';
    }
    const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 3600 ? Math.max(1, Math.round(s / 60)) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };
    function weekHTML() {
        const c = C(), days = [], tk = today();
        for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dayKeyOf(d); const h = k === tk ? { n: c.tasks.length, d: c.tasks.length - left().length } : c.hist[k]; days.push({ k, w: d.toLocaleDateString('en-GB', { weekday: 'short' }), h, me: k === tk }); }
        let run = 0; { const d = new Date(); if (!(c.tasks.length && !left().length)) d.setDate(d.getDate() - 1); for (; ;) { const k = dayKeyOf(d), h = k === tk ? { n: c.tasks.length, d: c.tasks.length - left().length } : c.hist[k]; if (h && h.n && h.d === h.n) { run++; d.setDate(d.getDate() - 1); } else break; } }
        const full = Object.keys(c.hist).filter(k => c.hist[k].n && c.hist[k].d === c.hist[k].n).length + (c.tasks.length && !left().length ? 1 : 0);
        return '<div class="lc-wk" role="img" aria-label="Tasks done in the last 7 days">' + days.map(x => { const p = x.h && x.h.n ? x.h.d / x.h.n : 0; return '<div class="lc-wd' + (x.me ? ' me' : '') + (p === 1 ? ' full' : '') + '"><span class="lc-wb"><i style="height:' + Math.max(p ? 8 : 0, p * 100).toFixed(0) + '%"></i></span><b>' + (x.h && x.h.n ? x.h.d + '/' + x.h.n : '–') + '</b><small>' + x.w + '</small></div>'; }).join('') + '</div>' +
            '<div class="lc-stats"><div><b>' + run + '</b><span>full days in a row</span></div><div><b>' + full + '</b><span>full days so far</span></div><div><b>' + c.xp + '</b><span>XP with Luna</span></div><div><b>' + CEFR[level()] + '</b><span>today’s plan level</span></div></div>' +
            '<p class="lc-lock">' + I('spark') + (c.diff > 0 ? 'You finished whole days, so Luna made the plan a little harder.' : c.diff < 0 ? 'Some days were missed, so Luna made the plan lighter. Finish a whole day to go up again.' : 'Finish every task in a day and Luna raises the level step by step.') + '</p>';
    }
    const dayKeyOf = (d) => { try { return dayKey(d); } catch (e) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } };
    async function onPanelClick(e) {
        const tab = e.target.closest('[data-tab]'); if (tab) { PN.tab = tab.dataset.tab; PN.view = 'tabs'; stopVoice(); paintPanel(); return; }
        const g = e.target.closest('[data-go]'); if (g) { const t = C().tasks.find(x => x.id === g.dataset.go); if (t && !t.done) go(t); else if (t) toast('✓ Luna already checked this one'); return; }
        const s = e.target.closest('[data-say]'); if (s) { if (s.classList.contains('on')) stopVoice(); else say(s.dataset.say, s, true); return; }
        const a = e.target.closest('[data-a]'); if (!a) return;
        const k = a.dataset.a;
        if (k === 'close') closePanel();
        else if (k === 'voice') voiceToggle();
        else if (k === 'test') { closePanel(); try { LRWelcome.open(); } catch (x) { } }
        else if (k === 'back') { stopRec(); stopVoice(); PN.view = 'tabs'; paintPanel(); }
        else if (k === 'explain') {
            a.disabled = true; a.innerHTML = '<i class="lc-dots"><i></i><i></i><i></i></i>Luna is reading your mistakes…';
            try { const r = await explainMistakes(); paintPanel(); if (r.advice || r.cheer) { const t = [r.advice, r.cheer].filter(Boolean).join(' '); const box = $('lc-madv'); if (box) box.innerHTML = '<p class="lc-adv">' + I('spark') + esc(t) + '</p>'; say(t); } }
            catch (x) { a.disabled = false; a.textContent = 'Try again'; toast('Luna could not answer right now. Check the internet and try again.'); }
        }
        else if (k === 'practise') { runTask({ id: 'practice', type: 'fix', p: {}, xp: 0, practice: 1 }); }
        else if (RUN[k]) RUN[k](a, e);
    }

    /* ---------- tasks Luna grades herself ---------- */
    const RUN = {};
    function runTask(t) {
        if (t.type === 'words') { closePanel(); try { LRDW.open(); } catch (e) { } return; }
        PN.view = 'run'; PN.task = t; PN.painted = ''; paintPanel(); stopVoice();
        const pb = $('lc-pb'); if (!pb) return;
        if (t.type === 'write') runWrite(t, pb); else if (t.type === 'speak') runSpeak(t, pb); else runQuiz(t, pb);
        pb.scrollTop = 0;
    }
    const runHead = (kick, h, p, sayTxt) => '<button type="button" class="lc-back" data-a="back">' + I('back') + 'Today’s plan</button>' +
        '<div class="lc-rq"><p class="lc-kick">' + esc(kick) + '</p><h3>' + esc(h) + '</h3>' + (p ? '<p>' + p + '</p>' : '') + (sayTxt ? '<button type="button" class="lc-say xs" data-say="' + esc(sayTxt) + '" aria-label="Hear the task">' + I('vol') + '</button>' : '') + '</div>';
    const wc = (s) => (String(s).trim().match(/[A-Za-z’']+/g) || []).length;
    function scoreRing(v, of) { const p = clamp(v / of, 0, 1); return '<div class="lc-ring" style="--p:' + p.toFixed(3) + '"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="f" cx="32" cy="32" r="27" pathLength="100"/></svg><b>' + v + '<small>/' + of + '</small></b></div>'; }
    function resultHTML(j, extra) {
        const mis = (j.mistakes || []).slice(0, 10);
        return '<div class="lc-res ' + (j.pass ? 'ok' : 'no') + '">' +
            '<div class="lc-rtop">' + scoreRing(num(j.score, 0, 10, 0), 10) + '<div><b class="lc-badge">' + (j.pass ? I('check') + 'Luna marked it done' : I('retry') + 'Not yet: fix it and check again') + '</b>' +
            (j.praise ? '<p>' + esc(j.praise) + '</p>' : '') + '</div>' + (j.say ? '<button type="button" class="lc-say xs" data-say="' + esc(j.say) + '" aria-label="Hear Luna">' + I('vol') + '</button>' : '') + '</div>' +
            (extra || '') +
            (mis.length ? '<p class="lc-kick">Your mistakes and the right way</p><ul class="lc-fix">' + mis.map(m => '<li><p class="lc-my"><i>' + I('x') + '</i><span>' + esc(m.wrong) + '</span></p><p class="lc-mo"><i>' + I('check') + '</i><span>' + esc(m.right) + '</span></p>' + (m.why ? '<p class="lc-why">' + esc(m.why) + '</p>' : '') + '</li>').join('') + '</ul>' : '<p class="lc-adv">' + I('check') + 'No mistakes found. Beautiful.</p>') +
            (j.corrected ? '<p class="lc-kick">Corrected version</p><p class="lc-corr">' + esc(j.corrected) + '</p>' : '') +
            (j.better ? '<p class="lc-kick">Say it at a higher level</p><p class="lc-corr">' + esc(j.better) + '</p>' : '') +
            (j.next ? '<p class="lc-tip">' + I('spark') + esc(j.next) + '</p>' : '') + '</div>';
    }
    function finishInside(t, j, srcName) {
        const mis = (j.mistakes || []).filter(m => m && m.wrong && m.right).map(m => ({ src: srcName, top: srcName === 'writing' ? 'Writing · ' + (t.p.short || '') : 'Speaking · ' + (t.p.short || ''), q: m.wrong, you: m.wrong, ok: m.right, why: m.why }));
        if (mis.length) addMistakes(mis);
        if (j.pass && !t.done && t.type) { complete(t, num(j.score, 0, 10, 0) * 10, (srcName === 'writing' ? 'Writing ' : 'Speaking ') + num(j.score, 0, 10, 0) + '/10', true); save(); syncCP(); celebrate(t, left().length); }
    }
    const langNote = () => { const l = learnLang(); return l !== 'en' && LANG_N[l] ? ' Write "why" in simple English.' : ''; };

    /* writing */
    function runWrite(t, pb) {
        const p = t.p, draft = sessionStorage.getItem('lc_w_' + t.id) || '';
        pb.innerHTML = '<div class="lc-run">' + runHead('Writing task · Luna checks it', p.prompt, (p.focus ? 'Try to use <b>' + esc(p.focus) + '</b>. ' : '') + 'Write ' + p.n + ' or more sentences.', p.prompt) +
            '<label class="lc-ta"><span class="lc-sr">Your writing</span><textarea id="lc-wt" rows="7" maxlength="1500" placeholder="Write here…">' + esc(draft) + '</textarea></label>' +
            '<div class="lc-rrow"><span id="lc-wc">' + wc(draft) + ' words</span><button type="button" class="lc-btn pri" data-a="wcheck">' + I('spark') + 'Check with Luna</button></div><div id="lc-wres" aria-live="polite"></div></div>';
        const ta = $('lc-wt'); ta.addEventListener('input', () => { $('lc-wc').textContent = wc(ta.value) + ' words'; try { sessionStorage.setItem('lc_w_' + t.id, ta.value); } catch (e) { } });
        setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) { } }, 200);
    }
    RUN.wcheck = async (btn) => {
        const t = PN.task, ta = $('lc-wt'), txt = (ta && ta.value || '').trim(), res = $('lc-wres');
        if (wc(txt) < 12 || (txt.match(/[.!?]/g) || []).length < 2) { toast('Write a few full sentences first 🙂'); return; }
        if (!aiOk()) { res.innerHTML = '<p class="lc-adv">' + I('warn') + 'Luna needs the internet to read your writing. Connect and try again.</p>'; return; }
        btn.disabled = true; btn.innerHTML = '<i class="lc-dots"><i></i><i></i><i></i></i>Luna is reading…';
        const sys = 'You are Luna, a kind but exact English teacher. Check the learner\'s writing for this task. Find every grammar, word choice, spelling and punctuation mistake. ' +
            'Be fair for level ' + CEFR[level()] + '. "pass" is true when the task is really done (on topic, at least ' + t.p.n + ' sentences) and score is 6 or more.' + langNote() +
            ' Reply JSON only: {"score":0-10,"pass":true|false,"mistakes":[{"wrong":"exact words from the text","right":"the correction","why":"short rule, max 18 words"}],"corrected":"the whole text corrected","praise":"one specific compliment","next":"one tip to improve","say":"2 short spoken sentences of feedback, warm"}';
        const j = await aiJson(sys, JSON.stringify({ task: t.p.prompt, focus: t.p.focus, text: txt.slice(0, 1500) }), { max: 1300, temp: .3, ms: 45000 });
        btn.disabled = false; btn.innerHTML = I('spark') + 'Check again';
        if (!j || j.score == null) { res.innerHTML = '<p class="lc-adv">' + I('warn') + 'Luna could not check it right now. Try again in a moment.</p>'; return; }
        j.pass = !!j.pass && num(j.score, 0, 10, 0) >= 6;
        res.innerHTML = resultHTML(j); finishInside(t, j, 'writing');
        if (j.say) say(j.say);
        setTimeout(() => res.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }), 60);
    };

    /* speaking */
    const RC = { mic: null, rec: null, chunks: [], t0: 0, tm: 0, raf: 0, an: null };
    function runSpeak(t, pb) {
        const p = t.p;
        pb.innerHTML = '<div class="lc-run">' + runHead('Speaking task · Luna listens', p.prompt, 'Talk for about <b>' + p.sec + ' seconds</b>. Don’t worry about mistakes: Luna corrects them for you.', p.prompt) +
            '<div class="lc-mic"><button type="button" class="lc-micb" data-a="rec" aria-label="Start speaking"><span class="lc-mlv" id="lc-mlv"></span>' + I('mic') + '</button>' +
            '<p id="lc-mst">Tap the microphone and start talking</p><p class="lc-mt" id="lc-mt">0:00 / ' + fmtS(p.sec) + '</p></div>' +
            '<button type="button" class="lc-link" data-a="typed">I can’t speak now: let me type</button><div id="lc-sres" aria-live="polite"></div></div>';
    }
    const fmtS = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    function stopRec(keep) {
        clearInterval(RC.tm); cancelAnimationFrame(RC.raf);
        if (RC.rec && !keep) { try { RC.rec.onstop = null; RC.rec.stop(); } catch (e) { } RC.rec = null; }
        if (RC.mic && !keep) { try { RC.mic.getTracks().forEach(x => x.stop()); } catch (e) { } RC.mic = null; }
    }
    RUN.rec = async (btn) => {
        if (RC.rec) return speakStop();
        if (RC.starting) return;   // a second tap while the phone asks for the microphone
        stopVoice(); RC.starting = true;
        try { RC.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
        catch (e) { RC.starting = false; toast('🎙 The microphone is blocked: you can type instead'); return RUN.typed(); }
        RC.starting = false;
        const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
        try { RC.rec = new MediaRecorder(RC.mic, mime ? { mimeType: mime } : undefined); } catch (e) { stopRec(); return RUN.typed(); }
        RC.chunks = []; RC.rec.ondataavailable = (e) => { if (e.data && e.data.size) RC.chunks.push(e.data); };
        RC.rec.start(500); RC.t0 = Date.now(); btn.classList.add('on'); btn.setAttribute('aria-label', 'Finish speaking'); btn.querySelector('.lc-i').outerHTML = I('stop');
        $('lc-mst').textContent = 'Luna is listening… tap again when you finish';
        const sec = PN.task.p.sec, mt = $('lc-mt');
        RC.tm = setInterval(() => { const s = Math.floor((Date.now() - RC.t0) / 1000); if (mt) mt.textContent = fmtS(s) + ' / ' + fmtS(sec); if (s >= sec + 30) speakStop(); }, 250);
        try {
            const c = vctx(), src = c.createMediaStreamSource(RC.mic), an = c.createAnalyser(); an.fftSize = 512; src.connect(an); const a = new Uint8Array(an.fftSize), lv = $('lc-mlv');
            const f = () => { an.getByteTimeDomainData(a); let s = 0; for (let i = 0; i < a.length; i++) { const x = (a[i] - 128) / 128; s += x * x; } const v = Math.min(1, Math.sqrt(s / a.length) * 5); V.amp = V.amp * .6 + v * .4; if (lv) lv.style.transform = 'scale(' + (1 + v * .7).toFixed(3) + ')'; RC.raf = requestAnimationFrame(f); };
            f(); orbLoop();
        } catch (e) { }
    };
    async function speakStop() {
        const t = PN.task, r = RC.rec; if (!r) return; RC.rec = null;
        const dur = Math.round((Date.now() - RC.t0) / 1000); clearInterval(RC.tm); cancelAnimationFrame(RC.raf); V.amp = 0;
        const blob = await new Promise(res => { r.onstop = () => res(new Blob(RC.chunks, { type: r.mimeType || 'audio/webm' })); try { r.stop(); } catch (e) { res(new Blob(RC.chunks)); } });
        stopRec();
        const b = D.querySelector('.lc-micb'); if (b) { b.classList.remove('on'); b.disabled = true; }
        const st = $('lc-mst'); if (st) st.innerHTML = '<i class="lc-dots"><i></i><i></i><i></i></i>Luna is listening to your answer…';
        if (dur < 4) { if (st) st.textContent = 'That was very short. Tap and try again 🙂'; if (b) b.disabled = false; return; }
        const text = await whisper(blob);
        if (!text) { if (st) st.textContent = 'Luna could not hear words. Check the microphone, or type instead.'; if (b) b.disabled = false; return; }
        gradeSpeech(t, text, dur, false);
    }
    async function whisper(blob) {
        if (!aiOk() || !blob || blob.size < 1500) return '';
        const ext = /mp4|m4a/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
        for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
            try {
                const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); fd.append('language', 'en'); fd.append('response_format', 'json'); fd.append('prompt', 'An English learner answering a speaking question.');
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd });
                if (r.ok) { const j = await r.json(); const tx = String(j.text || '').trim(); return /^(thank you\.?|thanks for watching\.?|you\.?|\.)$/i.test(tx) ? '' : tx; }
            } catch (e) { }
        }
        return '';
    }
    RUN.typed = () => {
        stopRec(); const m = D.querySelector('.lc-mic'); if (!m) return;
        m.outerHTML = '<label class="lc-ta"><span class="lc-sr">Your answer</span><textarea id="lc-st" rows="6" maxlength="1200" placeholder="Write as if you were speaking…"></textarea></label><div class="lc-rrow"><span></span><button type="button" class="lc-btn pri" data-a="tcheck">' + I('spark') + 'Check with Luna</button></div>';
        const l = D.querySelector('[data-a="typed"]'); if (l) l.remove();
    };
    RUN.tcheck = (btn) => { const tx = ($('lc-st') || {}).value || ''; if (wc(tx) < 25) { toast('Write a little more, about 25 words or more 🙂'); return; } btn.disabled = true; btn.innerHTML = '<i class="lc-dots"><i></i><i></i><i></i></i>Luna is reading…'; gradeSpeech(PN.task, tx.trim(), 0, true); };
    async function gradeSpeech(t, text, dur, typed) {
        const out = $('lc-sres'), st = $('lc-mst');
        const sys = 'You are Luna, a warm IELTS speaking coach. The learner answered the question below' + (typed ? ' in writing (they could not speak)' : ' aloud (speech-to-text transcript, ' + dur + ' seconds; target ' + t.p.sec + ' seconds)') + '. ' +
            'Judge content, fluency, vocabulary and grammar fairly for level ' + CEFR[level()] + '. List the real grammar and word-choice mistakes (ignore missing punctuation in a transcript). ' +
            '"pass" is true when the answer is on topic, long enough (at least half the target time, or 25+ words when typed) and score is 5 or more.' + langNote() +
            ' Reply JSON only: {"score":0-10,"pass":true|false,"mistakes":[{"wrong":"words the learner said","right":"correct version","why":"max 18 words"}],"better":"one or two of their sentences rewritten at a higher level","praise":"one specific compliment","next":"one tip","say":"2 short warm spoken sentences of feedback"}';
        const j = await aiJson(sys, JSON.stringify({ question: t.p.prompt, answer: text.slice(0, 1600) }), { max: 1100, temp: .3, ms: 45000 });
        if (!j || j.score == null) { if (st) st.textContent = 'Luna could not check it right now. Try again in a moment.'; const b = D.querySelector('.lc-micb'); if (b) b.disabled = false; const tb = D.querySelector('[data-a="tcheck"]'); if (tb) { tb.disabled = false; tb.innerHTML = I('spark') + 'Check with Luna'; } if (typed) toast(navigator.onLine === false ? 'No internet: Luna can check it when you are online' : 'Luna could not check it right now. Try again in a moment.'); return; }
        j.pass = !!j.pass && num(j.score, 0, 10, 0) >= 5 && (typed ? wc(text) >= 25 : dur >= t.p.sec * .5);
        if (st) st.textContent = j.pass ? 'Done! Here is Luna’s feedback' : 'Here is Luna’s feedback. Try once more to finish the task';
        const b = D.querySelector('.lc-micb'); if (b) { b.disabled = false; b.querySelector('.lc-i').outerHTML = I('retry'); b.setAttribute('aria-label', 'Try again'); }
        out.innerHTML = resultHTML(j, '<p class="lc-kick">What Luna heard</p><p class="lc-heard">“' + esc(text) + '”</p>');
        finishInside(t, j, 'speaking'); if (j.say) say(j.say);
        setTimeout(() => out.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }), 60);
    }

    /* quiz: from your own mistakes (fix) or about words (vocab) */
    const QZ = { qs: [], i: 0, ok: 0, picked: false, wrong: [] };
    async function runQuiz(t, pb) {
        const fix = t.type === 'fix';
        pb.innerHTML = '<div class="lc-run">' + runHead(fix ? 'Quiz from your mistakes' : 'Word quiz', fix ? 'Fix your mistakes' : 'Words: ' + (t.p.topic || 'useful words'), '5 questions. Get 4 right and Luna marks it done.') +
            '<div id="lc-qz" aria-live="polite"><p class="lc-think"><i></i>Luna is writing your questions…</p></div></div>';
        let qs = null;
        if (aiOk()) {
            const lv = CEFR[level()];
            const sys = fix ? 'You are Luna, an English teacher. Make 5 multiple-choice questions that practise exactly the rules behind these learner mistakes (new sentences, not copies). Each has 3 or 4 options, one correct. "why" explains the answer in max 20 words.' + langNote() + ' Reply JSON only: {"qs":[{"q":"...","o":["...","..."],"a":<index of correct option>,"why":"..."}]}'
                : 'You are Luna, an English teacher. Make 5 multiple-choice vocabulary questions about "' + (t.p.topic || 'useful words') + '" for level ' + lv + ': meaning, collocation, or the right word in a sentence. 3 or 4 options, one correct. "why" max 20 words, with an example.' + langNote() + ' Reply JSON only: {"qs":[{"q":"...","o":["...","..."],"a":<index>,"why":"..."}]}';
            const j = await aiJson(sys, fix ? JSON.stringify(C().mis.slice(0, 8).map(m => ({ topic: m.top, q: m.q, wrong: m.you, right: m.ok }))) : JSON.stringify({ level: lv, saved_words: (U().savedWords || []).slice(-15) }), { max: 1200, temp: .5 });
            if (j && Array.isArray(j.qs)) qs = j.qs.filter(q => q && q.q && Array.isArray(q.o) && q.o.length >= 2 && q.o.length <= 5 && Number.isInteger(+q.a) && +q.a >= 0 && +q.a < q.o.length).slice(0, 5).map(q => ({ q: String(q.q), o: q.o.map(String), a: +q.a, why: String(q.why || '') }));
        }
        if (!qs || qs.length < 3) qs = localQuiz(fix);
        if (!qs || qs.length < 3) { $('lc-qz').innerHTML = '<p class="lc-adv">' + I('warn') + 'Luna needs the internet to make this quiz. Connect and open it again.</p>'; return; }
        Object.assign(QZ, { qs, i: 0, ok: 0, picked: false, wrong: [], t });
        paintQ();
    }
    function localQuiz(fix) {
        const sh = (a) => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
        if (fix) {
            const m = C().mis.filter(x => x.ok && x.you && x.ok !== x.you).slice(0, 5);
            return m.map(x => { const o = sh([x.ok, x.you].concat(C().mis.filter(y => y !== x && y.you && y.you !== x.ok).slice(0, 1).map(y => y.you))); return { q: x.q, o, a: o.indexOf(x.ok), why: x.why || '' }; });
        }
        try {
            const lv = CEFR[level()], words = Object.keys(miniUz || {}).filter(w => /^[a-z]+$/.test(w) && (!miniLvl || !miniLvl[w] || miniLvl[w] === lv || miniLvl[w] === CEFR[level() - 1]));
            const pick = sh(words).slice(0, 20); if (pick.length < 8) return null;
            return pick.slice(0, 5).map((w, i) => { const o = sh([miniUz[w]].concat(pick.slice(5 + i * 3, 8 + i * 3).map(x => miniUz[x]))); return { q: 'What does “' + w + '” mean?', o, a: o.indexOf(miniUz[w]), why: w + ' = ' + miniUz[w] }; });
        } catch (e) { return null; }
    }
    function paintQ() {
        const q = QZ.qs[QZ.i], box = $('lc-qz'); if (!box) return;
        box.innerHTML = '<div class="lc-qh"><span>Question ' + (QZ.i + 1) + ' of ' + QZ.qs.length + '</span><span>' + QZ.ok + ' right</span></div><div class="lc-qbar"><i style="width:' + (QZ.i / QZ.qs.length * 100) + '%"></i></div>' +
            '<p class="lc-qq">' + esc(q.q) + '</p><div class="lc-qo">' + q.o.map((o, i) => '<button type="button" class="lc-opt" data-a="pick" data-i="' + i + '"><b>' + String.fromCharCode(65 + i) + '</b><span>' + esc(o) + '</span></button>').join('') + '</div><div id="lc-qf"></div>';
        QZ.picked = false;
    }
    RUN.pick = (btn) => {
        if (QZ.picked) return; QZ.picked = true;
        const q = QZ.qs[QZ.i], i = +btn.dataset.i, ok = i === q.a;
        D.querySelectorAll('.lc-opt').forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
        if (ok) QZ.ok++; else QZ.wrong.push({ src: 'quiz', top: QZ.t.type === 'fix' ? 'Mistake practice' : 'Word quiz', q: q.q, you: q.o[i], ok: q.o[q.a], why: q.why });
        const last = QZ.i >= QZ.qs.length - 1;
        $('lc-qf').innerHTML = '<div class="lc-qfb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Right!' : 'Not quite. The answer is ' + esc(q.o[q.a])) + '</b>' + (q.why ? '<p>' + esc(q.why) + '</p>' : '') + '</div><button type="button" class="lc-btn pri" data-a="qnext">' + (last ? 'See my score' : 'Next question') + I('next') + '</button>';
    };
    RUN.qnext = () => {
        if (QZ.i < QZ.qs.length - 1) { QZ.i++; paintQ(); return; }
        const t = QZ.t, n = QZ.qs.length, pass = QZ.ok >= Math.ceil(n * .8) - (n < 5 ? 1 : 0);
        if (QZ.wrong.length) addMistakes(QZ.wrong);
        const line = pass ? (QZ.ok === n ? 'Perfect score. Wonderful!' : 'You passed. Great work!') : 'Almost. Try again and you will get it.';
        $('lc-qz').innerHTML = '<div class="lc-res ' + (pass ? 'ok' : 'no') + '"><div class="lc-rtop">' + scoreRing(QZ.ok, n) + '<div><b class="lc-badge">' + (pass ? I('check') + (t.practice ? 'Well practised' : 'Luna marked it done') : I('retry') + 'Not yet: ' + Math.ceil(n * .8) + ' right needed') + '</b><p>' + esc(line) + '</p></div></div>' +
            (pass ? '' : '<button type="button" class="lc-btn pri" data-a="qagain">' + I('retry') + 'Try a new set</button>') + '</div>';
        if (pass && !t.practice && !t.done) { complete(t, QZ.ok / n * 100, QZ.ok + '/' + n + ' right', true); save(); syncCP(); celebrate(t, left().length); }
        else say(line);
    };
    RUN.qagain = () => runTask(QZ.t);

    /* ---------- the reminder in the middle of the screen ---------- */
    function busyScreen() {
        const h = D.documentElement;
        if (h.classList.contains('lr-open-on') || h.classList.contains('o3-open') || $('lc-pn') || $('lc-nag') || $('lr-ibs') || $('lr-news') || $('lr-gift') || $('adm') || document.querySelector('#lyt-pick.on') || $('mv-play')) return true;
        const gm = $('grammar-lesson-modal'); if (gm && !gm.classList.contains('hidden')) return true;
        if (D.querySelector('.sc-call.on, .sc-incall, #sc-call.on, .ch-modal.show, .fc-modal:not(.hidden)')) return true;
        return false;
    }
    function maybeNag(reason) {
        if (window.DL) return;
        if (!registered() || D.hidden) return;
        if (window.LR_FLAGS && LR_FLAGS.coachNag === false && reason !== 'first') return;   // the owner switched the pop-up off
        const c = C(); if (c.day !== today() || !c.tasks.length || !left().length || busyScreen()) return;
        const view = (D.body && D.body.getAttribute('data-view')) || '';
        if (reason === 'idle' && view && view !== 'dashboard') return;
        const last = +LS.get('lc_nag', '0') || 0, gap = reason === 'first' ? 0 : reason === 'open' ? 45 * 60e3 : 2 * 3600e3;
        if (Date.now() - last < gap) return;
        showNag();
    }
    function showNag() {
        const c = C(), l = left(), nx = l[0], n = c.tasks.length, d = n - l.length; if (!nx) return;
        LS.set('lc_nag', String(Date.now()));
        const h = d === 0 ? 'Your plan for today is ready' : l.length === 1 ? 'One task left today' : l.length + ' tasks left today';
        const lines = [c.hello && d === 0 ? c.hello : '', 'Just ' + (l.length === 1 ? 'one more task' : l.length + ' small tasks') + ' and today is complete. You can do it.', 'Every day you practise, English gets easier. Let’s finish today’s plan together.', 'Small steps every day make a big band score. I will check everything for you.'].filter(Boolean);
        const line = lines[(hash(today()) + d) % lines.length];
        const el = D.createElement('div'); el.id = 'lc-nag'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lc-ng-h');
        el.innerHTML = '<div class="lc-nbd" data-a="later"></div><div class="lc-nc">' + orbHTML(124, 'lc-o-nag') +
            '<h3 id="lc-ng-h">' + esc(h) + '</h3><p class="lc-nl">' + esc(line) + '</p>' +
            liquid(d, n) +
            '<button type="button" class="lc-nt" data-a="cont"><span class="lc-tic">' + I(icOf(nx)) + '</span><span class="lc-tx"><b>' + esc(TYPES[nx.type].title(nx.p)) + '</b><span class="lc-ts">' + esc(nx.why || TYPES[nx.type].sub(nx.p)) + '</span></span>' + I('next') + '</button>' +
            '<div class="lc-nb"><button type="button" class="lc-btn pri" data-a="cont">Continue</button><button type="button" class="lc-btn" data-a="later">Later</button></div>' +
            '<button type="button" class="lc-say sm" data-say="' + esc(h + '. ' + line + ' Next: ' + TYPES[nx.type].title(nx.p) + '.') + '" aria-label="Hear Luna">' + I('vol') + 'Hear Luna</button></div>';
        D.body.appendChild(el); mountOrbs(el);
        el.addEventListener('click', (e) => {
            const s = e.target.closest('[data-say]'); if (s) { if (s.classList.contains('on')) stopVoice(); else say(s.dataset.say, s, true); return; }
            const a = e.target.closest('[data-a]'); if (!a) return;
            if (a.dataset.a === 'cont') go(nx); else closeNag();
        });
        el._key = (e) => { if (e.key === 'Escape') closeNag(); }; D.addEventListener('keydown', el._key);
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
        setTimeout(() => { const b = el.querySelector('.lc-btn.pri'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } }, 80);
        if (canAutoSpeak() && navigator.userActivation && navigator.userActivation.isActive) say(h + '. ' + line);
    }
    function closeNag() {
        const el = $('lc-nag'); if (!el) return; stopVoice(); D.removeEventListener('keydown', el._key);
        el.classList.remove('on'); setTimeout(() => { unmountOrbs(el); el.remove(); }, REDUCED ? 0 : 320);
    }

    /* ---------- listening to the app ---------- */
    function hook(name, wrap) { const f = window[name]; if (typeof f !== 'function' || f.__lc) return; const w = wrap(f); w.__lc = 1; window[name] = w; }
    function certMistakes(skill) {
        if (!(skill === 'reading' || skill === 'listening') || typeof certQuizData !== 'function' || !cert || !cert.checked || !cert.ans) return null;
        const d = certQuizData(); if (!d || !Array.isArray(d.qs)) return null;
        return d.qs.map((q, i) => (cert.ans[i] != null && cert.ans[i] !== q.a) ? { src: 'exam', top: String(cert.exam || '').toUpperCase() + ' ' + skill, q: q.q, you: q.o[cert.ans[i]], ok: q.o[q.a] } : null).filter(Boolean);
    }
    function hookAll() {
        hook('pfFeed', f => function (k, x) { const r = f.apply(this, arguments); try { onFeed(String(k || ''), String(x || '')); } catch (e) { } return r; });
        hook('certLog', f => function (skill, pct) { let m = null; try { m = certMistakes(skill); } catch (e) { } const r = f.apply(this, arguments); try { onEv('exam', { exam: cert && cert.exam, skill: String(skill), pct: +pct }); if (m && m.length) addMistakes(m); } catch (e) { } return r; });
        hook('answerGrammarQuestion', f => function (oi) {
            let info = null;
            try { if (!currentGrammarAnswered) { const m = currentGrammarModule, q = (currentGrammarSet || m.quiz)[currentGrammarQuizIndex], ci = ['A', 'B', 'C'].indexOf(q[4]); if (+oi !== ci && ci >= 0) info = { src: 'grammar', top: 'Grammar · ' + (m.title || ''), q: q[0], you: q[+oi + 1], ok: q[ci + 1] }; } } catch (e) { }
            const r = f.apply(this, arguments); if (info) addMistakes([info]); return r;
        });
        hook('nextGrammarQuestion', f => function () {
            let fin = null;
            try { const m = currentGrammarModule, QZx = currentGrammarSet || m.quiz; if (currentGrammarQuizIndex >= QZx.length - 1) fin = { id: m.id, pct: Math.round(currentGrammarScore / QZx.length * 100) }; } catch (e) { }
            const r = f.apply(this, arguments); if (fin) onEv('grammar', fin); return r;
        });
        hook('logLookup', f => function () { const r = f.apply(this, arguments); later(); return r; });
        hook('renderHub', f => function () { const r = f.apply(this, arguments); try { render(); } catch (e) { } return r; });
    }

    /* ---------- start ---------- */
    let hiddenAt = 0;
    function boot() {
        hookAll(); insertCard();
        ensurePlan().then(() => { render(); });
        render();
        D.addEventListener('lr-placement', () => { setTimeout(() => { ensurePlan(true).then(() => { render(); setTimeout(() => maybeNag('first'), 1800); }); }, 400); });
        D.addEventListener('visibilitychange', () => {
            if (D.hidden) { hiddenAt = Date.now(); return; }
            if (C().day && C().day !== today()) ensurePlan().then(render); else check(false);
            if (hiddenAt && Date.now() - hiddenAt > 30 * 60e3) setTimeout(() => maybeNag('open'), 1500);
        });
        setInterval(() => { if (D.hidden) return; if (C().day && C().day !== today()) ensurePlan().then(render); else check(false); maybeNag('idle'); }, 5 * 60e3);
        // the first reminder of the visit waits for the opening film and the sign-up to finish
        let tries = 0; const first = () => { tries++; if (busyScreen() && tries < 40) return setTimeout(first, 3000); maybeNag('open'); };
        setTimeout(first, 7000);
        if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'lr-remind') setTimeout(() => maybeNag('first'), 900); });
        if (/[?&]remind=1\b/.test(location.search)) setTimeout(() => maybeNag('first'), 4000);
        syncCP();
    }
    window.LC = { open: openPanel, close: closePanel, next, nag: () => maybeNag('first'), say, plan: () => ensurePlan(true), state: () => C(), check: () => check(false), _ev: onEv, _feed: onFeed, _mis: addMistakes, _run: (id) => { const t = C().tasks.find(x => x.id === id); if (t) { openPanel('today'); runTask(t); } }, _tts: ttsBuf,
        _done: (type, score, note) => { const t = C().tasks.find(x => x.type === type && !x.done); if (!t) return false; complete(t, score, note, true); save(); syncCP(); celebrate(t, left().length); return true; } };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', () => setTimeout(boot, 300)); else setTimeout(boot, 300);
})();
