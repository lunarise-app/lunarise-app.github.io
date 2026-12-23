/* ===== Tenses: an instant question engine and an "All 12 tenses" map =====
   - The engine builds correct gap-fill questions for every English tense from a verb table, on the device,
     with no internet and no waiting. Each question has exactly one correct option: the wrong options break
     a form rule (agreement, auxiliary, participle, time word), never a matter of style.
   - The grammar tests of the tense topics use it, so a tense test always has 20 fresh questions at once.
   - The Tenses and Future filters show a map of all 12 tenses (use, formula, signal words, timeline, example
     with its translation in the 14 lesson languages) with a one-tap practice for every tense. English first. */
(function () {
    'use strict';
    if (window.LRTZ) return;
    const D = document, $ = (id) => D.getElementById(id);
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const R = (a) => a[Math.floor(Math.random() * a.length)];
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

    /* ---------- people and verbs ---------- */
    const SUBJ = [['I', '1'], ['You', 'p'], ['We', 'p'], ['They', 'p'], ['He', '3'], ['She', '3'], ['My sister', '3'], ['Tom', '3', 1], ['Anna', '3', 1], ['Our teacher', '3'], ['My parents', 'p'], ['The students', 'p'], ['My best friend', '3'], ['Ali', '3', 1]];
    /* base, -s, past, past participle, -ing, the words after the verb, d = can last for years, a = can last for hours */
    const VERBS = [
        ['work', 'works', 'worked', 'worked', 'working', 'at the hospital', 'daL'],
        ['live', 'lives', 'lived', 'lived', 'living', 'in London', 'dL'],
        ['learn', 'learns', 'learned', 'learned', 'learning', 'English', 'daL'],
        ['teach', 'teaches', 'taught', 'taught', 'teaching', 'maths', 'daL'],
        ['play', 'plays', 'played', 'played', 'playing', 'the piano', 'da'],
        ['study', 'studies', 'studied', 'studied', 'studying', 'medicine', 'daL'],
        ['sing', 'sings', 'sang', 'sung', 'singing', 'in a choir', 'da'],
        ['clean', 'cleans', 'cleaned', 'cleaned', 'cleaning', 'the kitchen', 'a'],
        ['cook', 'cooks', 'cooked', 'cooked', 'cooking', 'dinner', 'a'],
        ['write', 'writes', 'wrote', 'written', 'writing', 'emails', 'a'],
        ['read', 'reads', 'read', 'read', 'reading', 'a book', 'a'],
        ['watch', 'watches', 'watched', 'watched', 'watching', 'a film', 'a'],
        ['paint', 'paints', 'painted', 'painted', 'painting', 'the fence', 'a'],
        ['fix', 'fixes', 'fixed', 'fixed', 'fixing', 'the car', 'a'],
        ['wash', 'washes', 'washed', 'washed', 'washing', 'the dishes', 'a'],
        ['make', 'makes', 'made', 'made', 'making', 'a cake', 'a'],
        ['build', 'builds', 'built', 'built', 'building', 'a website', 'a'],
        ['drive', 'drives', 'drove', 'driven', 'driving', 'to work', ''],
        ['buy', 'buys', 'bought', 'bought', 'buying', 'a new phone', ''],
        ['send', 'sends', 'sent', 'sent', 'sending', 'the letter', ''],
        ['eat', 'eats', 'ate', 'eaten', 'eating', 'breakfast', ''],
        ['drink', 'drinks', 'drank', 'drunk', 'drinking', 'green tea', ''],
        ['take', 'takes', 'took', 'taken', 'taking', 'photos', 'a'],
        ['speak', 'speaks', 'spoke', 'spoken', 'speaking', 'to the manager', ''],
        ['run', 'runs', 'ran', 'run', 'running', 'in the park', 'a'],
        ['swim', 'swims', 'swam', 'swum', 'swimming', 'in the lake', 'a'],
        ['draw', 'draws', 'drew', 'drawn', 'drawing', 'a map', 'a'],
        ['choose', 'chooses', 'chose', 'chosen', 'choosing', 'a present', ''],
        ['prepare', 'prepares', 'prepared', 'prepared', 'preparing', 'the presentation', 'a'],
        ['tidy', 'tidies', 'tidied', 'tidied', 'tidying', 'the room', 'a'],
        ['plan', 'plans', 'planned', 'planned', 'planning', 'the trip', 'a'],
        ['visit', 'visits', 'visited', 'visited', 'visiting', 'the museum', ''],
        ['finish', 'finishes', 'finished', 'finished', 'finishing', 'the report', ''],
        ['repair', 'repairs', 'repaired', 'repaired', 'repairing', 'the roof', 'a']
    ];
    const EXP = ['been to Japan', 'seen a whale', 'eaten sushi', 'ridden a horse', 'met a famous person', 'flown in a helicopter', 'climbed a mountain', 'won a prize', 'written a poem', 'driven a truck'];
    const V = (f) => ({ b: f[0], s: f[1], p: f[2], pp: f[3], g: f[4], c: f[5], d: f[6].indexOf('d') >= 0, a: f[6].indexOf('a') >= 0 || f[6].indexOf('d') >= 0, L: f[6].indexOf('L') >= 0 });
    const subj = () => { const s = R(SUBJ); return { t: s[0], l: s[0] === 'I' || s[2] ? s[0] : s[0].charAt(0).toLowerCase() + s[0].slice(1), p: s[1] }; };
    const subjNotI = () => { let s; do s = subj(); while (s.t === 'I'); return s; };
    /* need: 'd' = lasts years, 'a' = lasts hours, 'e' = an event (not a long-term state like living or working somewhere) */
    const verb = (need, ev) => { let v; do v = V(R(VERBS)); while ((need === 'd' && !v.d) || (need === 'a' && !v.a) || (ev && v.L)); return v; };
    const be = (p) => p === '1' ? 'am' : p === '3' ? 'is' : 'are';
    const beX = (p) => p === '1' ? 'is' : p === '3' ? 'are' : 'is';
    const was = (p) => p === 'p' ? 'were' : 'was';
    const wasX = (p) => p === 'p' ? 'was' : 'were';
    const has = (p) => p === '3' ? 'has' : 'have';
    const hasX = (p) => p === '3' ? 'have' : 'has';
    const does = (p) => p === '3' ? 'does' : 'do';
    const doesX = (p) => p === '3' ? 'do' : 'does';
    const pres = (p, v) => p === '3' ? v.s : v.b;
    const presX = (p, v) => p === '3' ? v.b : v.s;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    /* the rule shown after every answer, in plain English */
    const WHY = {
        ps: 'Present Simple — habits, routines and facts. He / she / it + verb-s; don’t / doesn’t + base verb.',
        pc: 'Present Continuous — an action happening now. am / is / are + verb-ing.',
        pst: 'Past Simple — a finished action at a finished time (yesterday, last week, ago). Verb-ed or the 2nd form; didn’t + base verb.',
        pstc: 'Past Continuous — an action in progress at a moment in the past. was / were + verb-ing.',
        pp: 'Present Perfect — from the past until now, or experience. have / has + past participle (3rd form).',
        ppc: 'Present Perfect Continuous — an activity that started in the past and is still going on. have / has been + verb-ing.',
        pap: 'Past Perfect — the earlier of two past actions. had + past participle.',
        papc: 'Past Perfect Continuous — how long an activity had been going on before a past moment. had been + verb-ing.',
        fs: 'Future Simple — decisions, predictions and promises. will + base verb (no "to", no -s).',
        fgt: 'be going to — plans and intentions. am / is / are going to + base verb.',
        fc: 'Future Continuous — an action in progress at a moment in the future. will be + verb-ing.',
        fp: 'Future Perfect — finished before a moment in the future. will have + past participle.',
        fpc: 'Future Perfect Continuous — how long an activity will have been going on at a future moment. will have been + verb-ing.',
        tc: 'Future time clauses — after when, as soon as, before, after and until we use the present, not will.'
    };

    /* each maker returns [sentence with ___, right answer, wrong, wrong] or null */
    const MK = {
        ps() {
            const s = subj(), v = verb(), k = Math.random(), often = v.L ? '' : ' ' + R(['every day', 'every week', 'on Sundays', 'twice a week', 'every morning']);
            if (k < .45) return [`${s.t} ___ ${v.c}${often}.`, pres(s.p, v), presX(s.p, v), R([`${be(s.p)} ${v.b}`, v.g])];
            if (k < .75) return [`${s.t} ___ ${v.c}${v.L ? '' : ' on Mondays'}.`, `${does(s.p)}n't ${v.b}`, `${doesX(s.p)}n't ${v.b}`, `${does(s.p)}n't ${v.s}`];
            const q = subjNotI(); return [`___ ${q.l} ${v.b} ${v.c}${often}?`, cap(does(q.p)), cap(doesX(q.p)), cap(be(q.p))];
        },
        pc() {
            const s = subj(), v = verb(), k = Math.random();
            if (k < .7) { const lead = R(['Look!', 'Listen!', 'Right now,', 'At the moment,', 'Be quiet!']), st = /,$/.test(lead) ? s.l : s.t; return [`${lead} ${st} ___ ${v.c}.`, `${be(s.p)} ${v.g}`, `${beX(s.p)} ${v.g}`, R([pres(s.p, v), `${be(s.p)} ${v.b}`])]; }
            const q = subjNotI(); return [`___ ${q.l} ${v.g} ${v.c} right now?`, cap(be(q.p)), cap(beX(q.p)), cap(does(q.p))];
        },
        pst() {
            const s = subj(), v = verb(), k = Math.random(), when = v.L ? R(['in 2019', 'last year', 'two years ago', 'in 2015']) : R(['yesterday', 'last week', 'two days ago', 'last Saturday', 'last night']);
            if (k < .5) return [`${s.t} ___ ${v.c} ${when}.`, v.p, `${has(s.p)} ${v.pp}`, pres(s.p, v) === v.p ? v.g : pres(s.p, v)];
            if (k < .75) return [`${s.t} ___ ${v.c} ${when}.`, `didn't ${v.b}`, v.p !== v.b ? `didn't ${v.p}` : `didn't ${v.g}`, `${does(s.p)}n't ${v.b}`];
            const q = subjNotI(); return [`___ ${q.l} ${v.b} ${v.c} ${when}?`, 'Did', cap(does(q.p)), cap(was(q.p))];
        },
        pstc() {
            const s = subj(), v = verb('a', 1), k = Math.random();
            if (k < .5) return [`${R(['At 8 o’clock last night,', 'At this time yesterday,', 'At midnight yesterday,'])} ${s.l} ___ ${v.c}.`, `${was(s.p)} ${v.g}`, `${wasX(s.p)} ${v.g}`, `${be(s.p)} ${v.g}`];
            if (k < .8) return [`${s.t} ___ ${v.c} when the phone rang.`, `${was(s.p)} ${v.g}`, `${wasX(s.p)} ${v.g}`, `${was(s.p)} ${v.b}`];
            const q = subjNotI(); return [`What ___ ${q.l} doing at 9 o’clock last night?`, was(q.p), wasX(q.p), R(['did', 'have'])];
        },
        pp() {
            const s = subj(), k = Math.random();
            if (k < .4) { const v = verb('d'); return [`${s.t} ___ ${v.c} ${R(['since 2020', 'since last summer', 'for three years', 'for a long time', 'since 2015'])}.`, `${has(s.p)} ${v.pp}`, v.p, `${hasX(s.p)} ${v.pp}`]; }
            if (k < .7) { const v = verb(0, 1); return [`${s.t} ${has(s.p)} just ___ ${v.c}.`, v.pp, v.pp !== v.p ? v.p : v.s, v.g]; }
            const q = subjNotI(); return [`___ ${q.l} ever ${R(EXP)}?`, cap(has(q.p)), cap(hasX(q.p)), 'Did'];
        },
        ppc() {
            const s = subj(), v = verb('a'), k = Math.random();
            if (k < .65) return [`${s.t} ___ ${v.c} ${R(['for two hours', 'since 9 o’clock', 'all morning', 'for forty minutes'])}.`, `${has(s.p)} been ${v.g}`, `${hasX(s.p)} been ${v.g}`, R([`${be(s.p)} ${v.g}`, `${has(s.p)} ${v.g}`])];
            const q = subjNotI(); return [`How long ___ ${q.l} been ${v.g} ${v.c}?`, has(q.p), hasX(q.p), be(q.p)];
        },
        pap() {
            const s = subj(), v = verb(0, 1), k = Math.random();
            if (k < .6) return [`By the time we arrived, ${s.l} ___ ${v.c}.`, `had ${v.pp}`, `${has(s.p)} ${v.pp}`, v.pp !== v.b ? `had ${v.b}` : `had ${v.g}`];
            return [`${s.t} ___ already ${v.pp} ${v.c} before the guests came.`, 'had', has(s.p), was(s.p)];
        },
        papc() {
            const s = subj(), v = verb('a');
            return [`${s.t} ___ ${v.c} for ${R(['two hours', 'a long time', 'all day', 'an hour'])} when we ${R(['arrived', 'called', 'came in'])}.`, `had been ${v.g}`, `${has(s.p)} been ${v.g}`, R([`had ${v.g}`, `was been ${v.g}`])];
        },
        fs() {
            const s = subj(), v = verb(0, 1), k = Math.random();
            if (k < .5) return [`I think ${s.l} ___ ${v.c} tomorrow.`, `will ${v.b}`, R([`will to ${v.b}`, `will ${v.g}`]), v.s !== v.b ? `will ${v.s}` : `wills ${v.b}`];
            if (k < .8) return [`Sorry, ${s.l} ___ ${v.c} next week. There’s no time.`, `won’t ${v.b}`, `won’t to ${v.b}`, `won’t ${v.g}`];
            return [`It’s late. I promise I ___ you tomorrow.`, 'will call', 'will calling', 'will to call'];
        },
        fgt() {
            const s = subj(), v = verb(0, 1);
            return [`${s.t} ___ ${v.c} next weekend. It’s already planned.`, `${be(s.p)} going to ${v.b}`, `${beX(s.p)} going to ${v.b}`, R([`${be(s.p)} going to ${v.g}`, `${be(s.p)} go to ${v.b}`])];
        },
        fc() {
            const s = subj(), v = verb('a', 1), k = Math.random();
            if (k < .7) return [`${R(['This time tomorrow,', 'At 9 o’clock tomorrow,', 'At this time next week,'])} ${s.l} ___ ${v.c}.`, `will be ${v.g}`, `will ${v.g}`, R([`will be ${v.b}`, `${be(s.p)} be ${v.g}`])];
            const q = subjNotI(); return [`___ ${q.l} be ${v.g} ${v.c} at 9 o’clock tomorrow?`, 'Will', cap(be(q.p)), cap(does(q.p))];
        },
        fp() {
            const s = subj(), v = verb(0, 1);
            return [`${R(['By next Friday,', 'By the end of the month,', 'By 6 o’clock,'])} ${s.l} ___ ${v.c}.`, `will have ${v.pp}`, `will has ${v.pp}`, R([`will ${v.pp}`, `will have ${v.g}`])];
        },
        fpc() {
            const s = subj(), v = verb('d');
            return [`By next June, ${s.l} ___ ${v.c} for five years.`, `will have been ${v.g}`, `will has been ${v.g}`, R([`will have ${v.g}`, `will been ${v.g}`])];
        },
        tc() {
            const s = subjNotI(), v = verb(0, 1), con = R(['when', 'as soon as', 'after', 'before']);
            return [`We will call you ${con} ${s.l} ___ ${v.c}.`, pres(s.p, v), `will ${v.b}`, R([v.g, `${be(s.p)} ${v.b}`])];
        }
    };

    /* which tenses each grammar topic tests */
    const TOPIC = { 1: ['ps'], 2: ['pc'], 3: ['pst'], 4: ['pp'], 5: ['pstc'], 6: ['fs', 'fgt', 'fc', 'fp'], 17: ['pap'], 21: ['ps', 'pc'], 22: ['pst', 'pp'], 23: ['pp', 'ppc'], 24: ['pst', 'pstc'], 25: ['pap', 'pst'], 26: ['papc', 'pap'], 27: ['fs', 'fgt', 'fc'], 28: ['tc'], 30: ['fc'], 181: ['ps', 'pc', 'pst', 'pstc', 'pp', 'ppc', 'pap', 'papc', 'fs', 'fgt', 'fc', 'fp', 'fpc'] };
    const WHYQ = new Map(); /* sentence → rule, for the answer card */
    function one(t) {
        for (let n = 0; n < 12; n++) {
            const r = MK[t](); if (!r) continue;
            const opts = r.slice(1).map((x) => String(x).trim());
            if (new Set(opts.map((x) => x.toLowerCase())).size !== 3) continue;
            const q = [r[0].replace(/\s+/g, ' '), opts[0], opts[1], opts[2], 'A', 1];
            WHYQ.set(q[0], WHY[t]); if (WHYQ.size > 3000) WHYQ.delete(WHYQ.keys().next().value);
            return q;
        }
        return null;
    }
    function make(ts, n, avoid) {
        const seen = new Set((avoid || []).map((q) => String(q[0]).toLowerCase())), out = [];
        for (let k = 0; out.length < n && k < n * 8; k++) { const q = one(ts[k % ts.length]); if (q && !seen.has(q[0].toLowerCase())) { seen.add(q[0].toLowerCase()); out.push(q); } }
        return shuf(out);
    }
    window.LRTZ = {
        has: (id) => !!TOPIC[+id],
        make: (id, n, avoid) => TOPIC[+id] ? make(TOPIC[+id], n, avoid) : [],
        tense: (t, n) => MK[t] ? make([t], n) : [],
        why: (s) => WHYQ.get(String(s || '').replace(/\s+/g, ' ')) || ''
    };

    /* the answer card of a grammar test also shows the rule of an engine question */
    try {
        const old = answerGrammarQuestion;
        answerGrammarQuestion = function (i) {
            const r = old.apply(this, arguments);
            try { const q = (currentGrammarSet || currentGrammarModule.quiz)[currentGrammarQuizIndex], w = LRTZ.why(q && q[0]), fb = $('grammar-answer-feedback'); if (w && fb && !fb.querySelector('.tz-why')) fb.insertAdjacentHTML('beforeend', `<div class="tz-why"><i class="fa-solid fa-lightbulb"></i> ${E(w)}</div>`); } catch (e) { }
            return r;
        };
    } catch (e) { }

    /* ---------- All 12 tenses ---------- */
    /* id, name, group, use, +, −, ?, signal words, example, lesson id, timeline [from%, to%, point] (now = 50%) */
    const TN = [
        ['ps', 'Present Simple', 'Present', 'Habits, routines, facts, timetables', 'She works', 'She doesn’t work', 'Does she work?', 'always, usually, every day, never', 'She works in a bank.', 1, [8, 92, 0]],
        ['pc', 'Present Continuous', 'Present', 'Happening now; temporary situations; fixed plans', 'She is working', 'She isn’t working', 'Is she working?', 'now, right now, at the moment, Look!', 'She is working now.', 2, [42, 58, 0]],
        ['pp', 'Present Perfect', 'Present', 'Past to now; life experience; result now', 'She has worked', 'She hasn’t worked', 'Has she worked?', 'since, for, ever, never, just, already, yet', 'She has lived here since 2020.', 4, [18, 50, 0]],
        ['ppc', 'Present Perfect Continuous', 'Present', 'An activity from the past still going on now', 'She has been working', 'She hasn’t been working', 'Has she been working?', 'for two hours, since 9, all day, How long…?', 'She has been working for three hours.', 23, [26, 52, 0]],
        ['pst', 'Past Simple', 'Past', 'A finished action at a finished time', 'She worked', 'She didn’t work', 'Did she work?', 'yesterday, last week, ago, in 2019', 'She worked yesterday.', 3, [24, 24, 1]],
        ['pstc', 'Past Continuous', 'Past', 'In progress at a past moment; the background', 'She was working', 'She wasn’t working', 'Was she working?', 'while, when, at 8 pm yesterday', 'She was working at 8 pm yesterday.', 5, [16, 32, 0]],
        ['pap', 'Past Perfect', 'Past', 'The earlier of two past actions', 'She had worked', 'She hadn’t worked', 'Had she worked?', 'before, after, by the time, already', 'She had left before I arrived.', 17, [10, 10, 1]],
        ['papc', 'Past Perfect Continuous', 'Past', 'How long an activity went on before a past moment', 'She had been working', 'She hadn’t been working', 'Had she been working?', 'for hours, since, when, before', 'She had been working for hours when I called.', 26, [6, 26, 0]],
        ['fs', 'Future Simple', 'Future', 'Decisions now, predictions, promises, offers', 'She will work', 'She won’t work', 'Will she work?', 'tomorrow, next week, I think, probably', 'She will help you tomorrow.', 6, [76, 76, 1]],
        ['fc', 'Future Continuous', 'Future', 'In progress at a future moment', 'She will be working', 'She won’t be working', 'Will she be working?', 'this time tomorrow, at 9 tomorrow', 'She will be working at this time tomorrow.', 30, [68, 84, 0]],
        ['fp', 'Future Perfect', 'Future', 'Finished before a future moment', 'She will have worked', 'She won’t have worked', 'Will she have worked?', 'by Friday, by then, by the time', 'She will have finished by 6 pm.', 0, [86, 86, 1]],
        ['fpc', 'Future Perfect Continuous', 'Future', 'How long an activity will have gone on at a future moment', 'She will have been working', 'She won’t have been working', 'Will she have been working?', 'by June … for five years', 'By June, she will have been working here for five years.', 0, [50, 90, 0]]
    ];
    /* the example sentence in the 14 lesson languages (same order as TN) */
    const TRX = {
        uz: ['U bankda ishlaydi.', 'U hozir ishlayapti.', 'U 2020-yildan beri shu yerda yashaydi.', 'U uch soatdan beri ishlayapti.', 'U kecha ishladi.', 'U kecha soat 8 da ishlayotgan edi.', 'Men kelishimdan oldin u ketib bo‘lgan edi.', 'Men qo‘ng‘iroq qilganimda, u bir necha soatdan beri ishlayotgan edi.', 'U ertaga sizga yordam beradi.', 'Ertaga shu vaqtda u ishlayotgan bo‘ladi.', 'U soat 6 ga qadar tugatgan bo‘ladi.', 'Iyunga kelib, u bu yerda besh yildan beri ishlayotgan bo‘ladi.'],
        ru: ['Она работает в банке.', 'Она сейчас работает.', 'Она живёт здесь с 2020 года.', 'Она работает уже три часа.', 'Она работала вчера.', 'Вчера в 8 вечера она работала.', 'Она ушла до того, как я пришёл.', 'Когда я позвонил, она работала уже несколько часов.', 'Она поможет тебе завтра.', 'Завтра в это время она будет работать.', 'Она закончит к 6 вечера.', 'К июню она будет работать здесь уже пять лет.'],
        tr: ['O bir bankada çalışır.', 'O şu anda çalışıyor.', 'O, 2020’den beri burada yaşıyor.', 'O üç saattir çalışıyor.', 'O dün çalıştı.', 'Dün akşam saat 8’de çalışıyordu.', 'Ben gelmeden önce o gitmişti.', 'Ben aradığımda saatlerdir çalışıyordu.', 'O yarın sana yardım edecek.', 'Yarın bu saatte çalışıyor olacak.', 'Saat 6’ya kadar bitirmiş olacak.', 'Hazirana kadar burada beş yıldır çalışıyor olacak.'],
        kk: ['Ол банкте жұмыс істейді.', 'Ол қазір жұмыс істеп жатыр.', 'Ол 2020 жылдан бері осында тұрады.', 'Ол үш сағаттан бері жұмыс істеп жатыр.', 'Ол кеше жұмыс істеді.', 'Кеше кешкі сағат 8-де ол жұмыс істеп жатқан еді.', 'Мен келгенге дейін ол кетіп қалған еді.', 'Мен қоңырау шалғанда, ол бірнеше сағат бойы жұмыс істеп жатқан еді.', 'Ол ертең саған көмектеседі.', 'Ертең осы уақытта ол жұмыс істеп жатқан болады.', 'Ол сағат 6-ға дейін бітіріп қойған болады.', 'Маусымға қарай ол мұнда бес жыл жұмыс істеген болады.'],
        ky: ['Ал банкта иштейт.', 'Ал азыр иштеп жатат.', 'Ал 2020-жылдан бери ушул жерде жашайт.', 'Ал үч сааттан бери иштеп жатат.', 'Ал кечээ иштеди.', 'Кечээ кечки саат 8де ал иштеп жаткан.', 'Мен келгенге чейин ал кетип калган эле.', 'Мен чалганда, ал бир нече сааттан бери иштеп жаткан эле.', 'Ал эртең сага жардам берет.', 'Эртең ушул убакта ал иштеп жаткан болот.', 'Ал саат 6га чейин бүтүрүп коёт.', 'Июнга чейин ал бул жерде беш жыл иштеген болот.'],
        tg: ['Вай дар бонк кор мекунад.', 'Вай ҳозир кор карда истодааст.', 'Вай аз соли 2020 инҷо зиндагӣ мекунад.', 'Вай се соат боз кор карда истодааст.', 'Вай дирӯз кор кард.', 'Дирӯз соати 8-и шом вай кор карда истода буд.', 'Пеш аз омадани ман вай рафта буд.', 'Вақте ки ман занг задам, вай чанд соат боз кор карда истода буд.', 'Вай пагоҳ ба шумо кумак мекунад.', 'Пагоҳ дар ҳамин вақт вай кор карда истода хоҳад буд.', 'Вай то соати 6 корро тамом карда хоҳад буд.', 'То моҳи июн вай панҷ сол боз инҷо кор карда хоҳад буд.'],
        ar: ['هي تعمل في بنك.', 'هي تعمل الآن.', 'هي تعيش هنا منذ عام 2020.', 'هي تعمل منذ ثلاث ساعات.', 'عملت أمس.', 'كانت تعمل في الثامنة مساء أمس.', 'كانت قد غادرت قبل أن أصل.', 'كانت تعمل منذ ساعات عندما اتصلت.', 'ستساعدك غدًا.', 'ستكون تعمل في مثل هذا الوقت غدًا.', 'ستكون قد انتهت بحلول السادسة مساءً.', 'بحلول يونيو، ستكون قد عملت هنا لمدة خمس سنوات.'],
        'zh-CN': ['她在银行工作。', '她现在正在工作。', '她从2020年起就住在这里。', '她已经工作了三个小时了。', '她昨天工作了。', '昨天晚上8点她正在工作。', '我到之前她已经离开了。', '我打电话时，她已经连续工作了好几个小时。', '她明天会帮你。', '明天这个时候她将正在工作。', '她将在6点前完成。', '到六月，她在这里工作就满五年了。'],
        ja: ['彼女は銀行で働いています。', '彼女は今働いています。', '彼女は2020年からここに住んでいます。', '彼女は3時間ずっと働いています。', '彼女は昨日働きました。', '昨日の夜8時、彼女は働いていました。', '私が着く前に、彼女はもう出発していました。', '私が電話したとき、彼女は何時間も働き続けていました。', '彼女は明日あなたを手伝うでしょう。', '明日の今ごろ、彼女は働いているでしょう。', '彼女は6時までに終えているでしょう。', '6月で、彼女はここで5年間働いていることになります。'],
        ko: ['그녀는 은행에서 일한다.', '그녀는 지금 일하고 있다.', '그녀는 2020년부터 여기에 살고 있다.', '그녀는 세 시간째 일하고 있다.', '그녀는 어제 일했다.', '어제 저녁 8시에 그녀는 일하고 있었다.', '내가 도착하기 전에 그녀는 이미 떠났었다.', '내가 전화했을 때 그녀는 몇 시간째 일하고 있었다.', '그녀는 내일 너를 도와줄 것이다.', '내일 이 시간에 그녀는 일하고 있을 것이다.', '그녀는 6시까지 끝냈을 것이다.', '6월이면 그녀는 여기서 5년 동안 일한 셈이 될 것이다.'],
        hi: ['वह एक बैंक में काम करती है।', 'वह अभी काम कर रही है।', 'वह 2020 से यहाँ रह रही है।', 'वह तीन घंटे से काम कर रही है।', 'उसने कल काम किया।', 'कल रात 8 बजे वह काम कर रही थी।', 'मेरे पहुँचने से पहले वह जा चुकी थी।', 'जब मैंने फ़ोन किया, वह कई घंटों से काम कर रही थी।', 'वह कल तुम्हारी मदद करेगी।', 'कल इस समय वह काम कर रही होगी।', 'वह शाम 6 बजे तक काम ख़त्म कर चुकी होगी।', 'जून तक उसे यहाँ काम करते हुए पाँच साल हो जाएँगे।'],
        es: ['Ella trabaja en un banco.', 'Ella está trabajando ahora.', 'Ella vive aquí desde 2020.', 'Ella lleva tres horas trabajando.', 'Ella trabajó ayer.', 'Ayer a las 8 de la noche ella estaba trabajando.', 'Ella se había ido antes de que yo llegara.', 'Cuando la llamé, llevaba horas trabajando.', 'Ella te ayudará mañana.', 'Mañana a esta hora ella estará trabajando.', 'Ella habrá terminado para las 6.', 'Para junio, ella llevará cinco años trabajando aquí.'],
        fr: ['Elle travaille dans une banque.', 'Elle est en train de travailler.', 'Elle habite ici depuis 2020.', 'Elle travaille depuis trois heures.', 'Elle a travaillé hier.', 'Hier à 20 heures, elle travaillait.', 'Elle était partie avant que j’arrive.', 'Quand j’ai appelé, elle travaillait depuis des heures.', 'Elle t’aidera demain.', 'Demain à cette heure-ci, elle sera en train de travailler.', 'Elle aura fini avant 18 heures.', 'En juin, cela fera cinq ans qu’elle travaille ici.'],
        de: ['Sie arbeitet in einer Bank.', 'Sie arbeitet gerade.', 'Sie wohnt seit 2020 hier.', 'Sie arbeitet schon seit drei Stunden.', 'Sie hat gestern gearbeitet.', 'Gestern um 20 Uhr war sie gerade bei der Arbeit.', 'Sie war schon gegangen, bevor ich ankam.', 'Als ich anrief, arbeitete sie schon seit Stunden.', 'Sie wird dir morgen helfen.', 'Morgen um diese Zeit wird sie gerade arbeiten.', 'Sie wird bis 18 Uhr fertig sein.', 'Im Juni wird sie seit fünf Jahren hier arbeiten.']
    };
    const lang = () => { try { return gLang(); } catch (e) { return 'uz'; } };
    const meta = () => { try { return gMeta(); } catch (e) { return { f: '🌐', rtl: false }; } };
    const hlx = (s) => E(s).replace(/\b(am|is|are|was|were|has|have|had|will|won’t|does|doesn’t|did|didn’t)( been| have been| have| be)?( [a-z]+(ing|ed|en|ne|wn|ht|lt|nt|ft))?\b|\b(works|worked|lived|left)\b/g, (m) => `<b>${m}</b>`);
    function tl(t) { const [a, b, pt] = t[10]; return `<span class="tz-tl" aria-hidden="true"><em class="past">past</em><em class="nowl">now</em><em class="fut">future</em><i class="now"></i>${pt ? `<b class="pt" style="left:${a}%"></b>` : `<b class="rg" style="left:${a}%;width:${Math.max(4, b - a)}%"></b>`}</span>`; }
    function mapHTML() {
        const lg = lang(), tr = TRX[lg] || [], mt = meta(), groups = ['Present', 'Past', 'Future'];
        return `<div class="tz-map" id="tz-map">
            <div class="tz-hd"><div><b>All 12 English tenses</b><small>Use, formula, signal words and an example — with ${E(mt.f)} translation. Tap a tense to practise it: questions are ready at once, even offline.</small></div>
            <button type="button" class="tz-mix" onclick="LRTZ.practise('mix')"><i class="fa-solid fa-shuffle"></i> Mixed tenses · 20</button></div>
            ${groups.map((g) => `<div class="tz-g tz-${g.toLowerCase()}"><div class="tz-gh">${g}</div>
                ${TN.map((t, i) => t[2] !== g ? '' : `<div class="tz-row">
                    <div class="tz-n"><b>${E(t[1])}</b><span>${E(t[3])}</span>${tl(t)}</div>
                    <div class="tz-f"><code><i>+</i>${E(t[4])}</code><code><i>−</i>${E(t[5])}</code><code><i>?</i>${E(t[6])}</code></div>
                    <div class="tz-e"><p class="en">${hlx(t[8])} <button type="button" class="tz-sp" onclick="LRTZ.say(${i})" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></p>${tr[i] ? `<p class="tr" dir="${mt.rtl ? 'rtl' : 'ltr'}"><span>${E(mt.f)}</span>${E(tr[i])}</p>` : ''}<small><i class="fa-solid fa-key"></i> ${E(t[7])}</small></div>
                    <div class="tz-b"><button type="button" class="p" onclick="LRTZ.practise('${t[0]}')"><i class="fa-solid fa-bolt"></i> Practise</button>${t[9] ? `<button type="button" onclick="openGrammarLesson(${t[9]})"><i class="fa-solid fa-book-open"></i> Lesson</button>` : ''}</div>
                </div>`).join('')}</div>`).join('')}
        </div>`;
    }
    function place() {
        const grid = $('grammar-modules-grid'); if (!grid) return;
        let cat = 'All'; try { cat = activeGrammarCategory; } catch (e) { }
        const q = (($('grammar-search') || {}).value || '').trim(), old = $('tz-map');
        const want = (cat === 'Tenses' || cat === 'Future') && !q;
        if (!want) { if (old) old.remove(); return; }
        const box = D.createElement('div'); box.innerHTML = mapHTML(); const el = box.firstElementChild;
        if (old) old.replaceWith(el); else grid.parentNode.insertBefore(el, grid);
    }
    try { const oldG = renderGrammarGrid; renderGrammarGrid = function () { const r = oldG.apply(this, arguments); try { place(); } catch (e) { } return r; }; } catch (e) { }
    LRTZ.say = (i) => { const t = TN[i]; if (!t) return; try { gSay(t[8], 'en'); } catch (e) { try { const u = new SpeechSynthesisUtterance(t[8]); u.lang = 'en-GB'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) { } } };
    LRTZ.refresh = place;

    /* ---------- one-tap practice ---------- */
    let P = null;
    function el() {
        let v = $('tzp'); if (v) return v;
        v = D.createElement('div'); v.id = 'tzp'; v.className = 'tzp'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
        v.innerHTML = `<div class="tzp-in"><div class="tzp-top"><button type="button" class="tzp-x" onclick="LRTZ.close()" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><b id="tzp-t"></b><span id="tzp-n"></span></div><div class="tzp-bar"><i id="tzp-bar"></i></div><div id="tzp-body"></div></div>`;
        D.body.appendChild(v);
        v.addEventListener('click', (e) => { if (e.target === v) LRTZ.close(); });
        return v;
    }
    LRTZ.practise = (t) => {
        const ts = t === 'mix' ? Object.keys(MK).filter((k) => k !== 'tc') : [t], n = t === 'mix' ? 20 : 10;
        const items = make(ts, n).map((q) => { const o = shuf([q[1], q[2], q[3]]); return { s: q[0], o, a: o.indexOf(q[1]), why: LRTZ.why(q[0]) }; });
        const name = t === 'mix' ? 'Mixed tenses' : (TN.find((x) => x[0] === t) || [0, t === 'fgt' ? 'be going to' : 'Tenses'])[1];
        P = { t, name, items, i: 0, ok: 0, ans: -1 };
        el().classList.add('open'); D.body.classList.add('overflow-hidden'); draw();
    };
    LRTZ.close = () => { const v = $('tzp'); if (v) v.classList.remove('open'); if (!$('grammar-lesson-modal') || $('grammar-lesson-modal').classList.contains('hidden')) D.body.classList.remove('overflow-hidden'); P = null; };
    function draw() {
        if (!P) return; const b = $('tzp-body'), it = P.items[P.i];
        $('tzp-t').textContent = P.name;
        if (!it) {
            const pct = Math.round(P.ok / P.items.length * 100);
            $('tzp-n').textContent = ''; $('tzp-bar').style.width = '100%';
            b.innerHTML = `<div class="tzp-done"><div class="tzp-tr"><i class="fa-solid ${pct >= 80 ? 'fa-trophy' : 'fa-dumbbell'}"></i></div><h3>${pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good work — keep going' : 'Keep practising'}</h3><p>You scored <b>${P.ok} / ${P.items.length}</b> (${pct}%).</p>
                <div class="tzp-btns"><button type="button" class="p" onclick="LRTZ.practise('${P.t}')"><i class="fa-solid fa-rotate-right"></i> 10 new questions</button>${P.t !== 'mix' ? `<button type="button" onclick="LRTZ.practise('mix')"><i class="fa-solid fa-shuffle"></i> Mixed tenses</button>` : ''}<button type="button" onclick="LRTZ.close()">Done</button></div></div>`;
            if (pct >= 80) try { triggerConfetti(); } catch (e) { }
            try { window.LRDAILY && LRDAILY.mark('gram'); } catch (e) { }
            return;
        }
        $('tzp-n').textContent = (P.i + 1) + ' / ' + P.items.length; $('tzp-bar').style.width = Math.round(P.i / P.items.length * 100) + '%';
        const a = P.ans, full = it.s.replace(/_{2,}/, it.o[it.a]);
        b.innerHTML = `<p class="tzp-s">${E(it.s).replace(/_{2,}/, '<span class="gap">' + (a >= 0 ? E(it.o[it.a]) : '&nbsp;') + '</span>')}</p>
            <div class="tzp-o">${it.o.map((o, k) => `<button type="button" ${a >= 0 ? 'disabled' : ''} class="${a >= 0 ? (k === it.a ? 'right' : k === a ? 'wrong' : 'dim') : ''}" onclick="LRTZ.pick(${k})"><b>${'ABC'[k]}</b>${E(o)}</button>`).join('')}</div>
            ${a >= 0 ? `<div class="tzp-fb ${a === it.a ? 'ok' : 'bad'}"><b><i class="fa-solid ${a === it.a ? 'fa-circle-check' : 'fa-circle-xmark'}"></i> ${a === it.a ? 'Correct!' : 'Not quite — the answer is “' + E(it.o[it.a]) + '”.'}</b>
                <p class="en">${E(full)} <button type="button" class="tz-sp" onclick="LRTZ.sayFull()" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></p><p class="tr" id="tzp-tr" dir="${meta().rtl ? 'rtl' : 'ltr'}"></p>
                <p class="why"><i class="fa-solid fa-lightbulb"></i> ${E(it.why)}</p></div>
                <button type="button" class="tzp-next" onclick="LRTZ.next()">${P.i === P.items.length - 1 ? 'See my score' : 'Next question'} <i class="fa-solid fa-arrow-right"></i></button>` : ''}`;
        if (a >= 0) { const lg = lang(), mt = meta(); try { gGtx(full, lg).then((t) => { const e = $('tzp-tr'); if (e && P && P.items[P.i] === it && t) e.innerHTML = `<span>${E(mt.f)}</span>${E(t)}`; }).catch(() => { }); } catch (e) { } }
    }
    LRTZ.pick = (k) => { if (!P || P.ans >= 0) return; const it = P.items[P.i]; P.ans = k; if (k === it.a) { P.ok++; try { triggerConfetti(); } catch (e) { } } else { try { window.LAB && LAB.err && LAB.err.add({ k: 'grammar', t: it.s.replace(/_{2,}/, it.o[k]).slice(0, 200), fix: it.s.replace(/_{2,}/, it.o[it.a]).slice(0, 200), why: 'Tenses · ' + P.name }); } catch (e) { } } draw(); };
    LRTZ.next = () => { if (!P) return; P.i++; P.ans = -1; draw(); const b = $('tzp-body'); if (b) b.scrollTop = 0; };
    LRTZ.sayFull = () => { if (!P) return; const it = P.items[P.i]; if (!it) return; const s = it.s.replace(/_{2,}/, it.o[it.a]); try { gSay(s, 'en'); } catch (e) { } };
    D.addEventListener('keydown', (e) => { const v = $('tzp'); if (!v || !v.classList.contains('open')) return; if (e.key === 'Escape') LRTZ.close(); else if (P && P.ans < 0 && /^[1-3abcABC]$/.test(e.key)) LRTZ.pick('123'.indexOf(e.key) >= 0 ? '123'.indexOf(e.key) : 'abc'.indexOf(e.key.toLowerCase())); else if (P && P.ans >= 0 && e.key === 'Enter') { e.preventDefault(); LRTZ.next(); } });

    /* ---------- styles ---------- */
    const css = D.createElement('style'); css.id = 'tz-css';
    css.textContent = `.tz-why{margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(250,204,21,.08);border:1px solid rgba(250,204,21,.22);color:#fde68a;font-size:13px;line-height:1.45}.tz-why i{margin-right:6px}
.tz-map{margin:0 0 18px;padding:16px;border-radius:22px;background:linear-gradient(180deg,rgba(139,92,246,.10),rgba(15,23,42,.55));border:1px solid rgba(167,139,250,.22)}
.tz-hd{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-bottom:12px}.tz-hd b{display:block;font-size:18px;color:#fff}.tz-hd small{display:block;color:#a5b4fc;font-size:12.5px;line-height:1.45;margin-top:3px;max-width:560px}
.tz-mix{border:0;border-radius:14px;padding:10px 14px;font-weight:800;font-size:13px;color:#1b1030;background:linear-gradient(135deg,#fcd34d,#f472b6);white-space:nowrap}
.tz-g{margin-top:12px}.tz-gh{font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;margin:0 0 8px 2px}.tz-present .tz-gh{color:#c4b5fd}.tz-past .tz-gh{color:#fcd34d}.tz-future .tz-gh{color:#5eead4}
.tz-row{display:grid;grid-template-columns:1.1fr 1.1fr 1.5fr auto;gap:12px;align-items:center;padding:12px;border-radius:16px;background:rgba(2,6,23,.45);border:1px solid rgba(148,163,184,.14);margin-bottom:8px}
.tz-present .tz-row{border-left:3px solid #8b5cf6}.tz-past .tz-row{border-left:3px solid #f59e0b}.tz-future .tz-row{border-left:3px solid #14b8a6}
.tz-n b{display:block;color:#fff;font-size:14.5px}.tz-n span{display:block;color:#94a3b8;font-size:12px;line-height:1.35;margin:2px 0 6px}
.tz-tl{position:relative;display:block;height:20px;margin-top:2px}.tz-tl:before{content:"";position:absolute;left:0;right:0;top:9px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(245,158,11,.5),rgba(148,163,184,.5) 50%,rgba(20,184,166,.5))}
.tz-tl em{position:absolute;top:-3px;font-size:8.5px;font-style:normal;color:#64748b;text-transform:uppercase;letter-spacing:.08em}.tz-tl .past{left:0}.tz-tl .nowl{left:50%;transform:translateX(-50%)}.tz-tl .fut{right:0}
.tz-tl .now{position:absolute;left:50%;top:5px;width:2px;height:10px;margin-left:-1px;background:#e2e8f0}.tz-tl .pt{position:absolute;top:5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#f472b6;box-shadow:0 0 10px #f472b6}.tz-tl .rg{position:absolute;top:6px;height:8px;border-radius:6px;background:linear-gradient(90deg,#a78bfa,#f472b6);box-shadow:0 0 10px rgba(244,114,182,.5)}
.tz-f{display:flex;flex-direction:column;gap:4px}.tz-f code{font-family:inherit;font-size:12.5px;color:#e2e8f0;background:rgba(255,255,255,.04);border-radius:8px;padding:3px 8px}.tz-f code i{display:inline-block;width:14px;font-style:normal;font-weight:900;color:#a78bfa}
.tz-e p{margin:0;font-size:13.5px;line-height:1.45}.tz-e .en{color:#fff}.tz-e .en b{color:#f9a8d4}.tz-e .tr{color:#a5b4fc;font-size:12.5px;margin-top:2px}.tz-e .tr span{margin-right:5px}.tz-e small{display:block;color:#64748b;font-size:11.5px;margin-top:4px}.tz-e small i{color:#fbbf24;margin-right:3px}
.tz-sp{border:0;background:rgba(167,139,250,.16);color:#c4b5fd;width:26px;height:26px;border-radius:50%;font-size:11px;vertical-align:middle;margin-left:4px}
.tz-b{display:flex;flex-direction:column;gap:6px}.tz-b button{border:1px solid rgba(167,139,250,.3);background:rgba(139,92,246,.1);color:#ddd6fe;border-radius:12px;padding:8px 12px;font-size:12.5px;font-weight:700;white-space:nowrap}.tz-b button.p{border:0;background:linear-gradient(135deg,#8b5cf6,#ec4899);color:#fff}
@media(max-width:860px){.tz-row{grid-template-columns:1fr 1fr}.tz-e{grid-column:1/-1}.tz-b{grid-column:1/-1;flex-direction:row}.tz-b button{flex:1}}
@media(max-width:520px){.tz-row{grid-template-columns:1fr}.tz-map{padding:12px}.tz-hd b{font-size:16px}.tz-mix{width:100%}}
.tzp{position:fixed;inset:0;z-index:140;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(3,5,16,.62);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}.tzp.open{display:flex}
.tzp-in{width:min(560px,100%);max-height:calc(100% - 8px);overflow:auto;border-radius:24px;padding:16px;background:linear-gradient(180deg,rgba(30,27,75,.96),rgba(15,23,42,.97));border:1px solid rgba(167,139,250,.28);box-shadow:0 30px 80px rgba(0,0,0,.5)}
.tzp-top{display:flex;align-items:center;gap:10px}.tzp-top b{flex:1;color:#fff;font-size:16px}.tzp-top span{color:#a5b4fc;font-size:13px;font-weight:700}.tzp-x{border:0;width:36px;height:36px;border-radius:12px;background:rgba(255,255,255,.07);color:#e2e8f0}
.tzp-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin:12px 0 16px;overflow:hidden}.tzp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8b5cf6,#ec4899);transition:width .3s}
.tzp-s{font-size:19px;line-height:1.5;color:#fff;font-weight:600;margin:4px 0 14px}.tzp-s .gap{display:inline-block;min-width:70px;border-bottom:2px dashed #f472b6;color:#f9a8d4;text-align:center;padding:0 4px}
.tzp-o{display:flex;flex-direction:column;gap:8px}.tzp-o button{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid rgba(148,163,184,.22);background:rgba(2,6,23,.5);color:#e2e8f0;border-radius:14px;padding:12px 14px;font-size:15px}
.tzp-o button b{width:26px;height:26px;flex:none;border-radius:8px;display:grid;place-items:center;background:rgba(139,92,246,.2);color:#c4b5fd;font-size:12px}.tzp-o button.right{border-color:#22c55e;background:rgba(34,197,94,.14)}.tzp-o button.wrong{border-color:#ef4444;background:rgba(239,68,68,.14)}.tzp-o button.dim{opacity:.5}
.tzp-fb{margin-top:12px;padding:12px 14px;border-radius:14px}.tzp-fb.ok{background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3)}.tzp-fb.bad{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.28)}.tzp-fb b{color:#fff;font-size:14px}.tzp-fb p{margin:6px 0 0;font-size:14px}.tzp-fb .en{color:#fff}.tzp-fb .tr{color:#a5b4fc}.tzp-fb .tr span{margin-right:5px}.tzp-fb .why{color:#fde68a;font-size:13px;line-height:1.45}.tzp-fb .why i{margin-right:5px}
.tzp-next{margin-top:12px;width:100%;border:0;border-radius:14px;padding:13px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
.tzp-done{text-align:center;padding:10px 4px}.tzp-tr{width:64px;height:64px;margin:0 auto 10px;border-radius:20px;display:grid;place-items:center;font-size:28px;color:#1b1030;background:linear-gradient(135deg,#fcd34d,#f472b6)}.tzp-done h3{color:#fff;font-size:20px;margin:0}.tzp-done p{color:#cbd5e1;margin:6px 0 14px}
.tzp-btns{display:flex;flex-direction:column;gap:8px}.tzp-btns button{border:1px solid rgba(167,139,250,.3);background:rgba(139,92,246,.1);color:#ddd6fe;border-radius:14px;padding:12px;font-weight:700}.tzp-btns button.p{border:0;color:#fff;background:linear-gradient(135deg,#8b5cf6,#ec4899)}`;
    D.head.appendChild(css);
    try { if ($('grammar-modules-grid') && $('grammar-modules-grid').children.length) place(); } catch (e) { }
})();
