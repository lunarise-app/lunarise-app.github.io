
/* ===== Math Sky Pop: a maths game for children.
   A puzzle sits at the top with one number (or a sign) hidden; balloons float below, each with a different answer,
   and only one is right.
   Levels: up to 10, up to 20, up to 100. Signs: + − × ÷.
   Puzzle types: sums, patterns, bigger/smaller, counting, tens & ones, odd & even, double & half (no word problems).
   Every puzzle follows the signs the child picked: only + gives only adding puzzles, only − only take-away, and so on.
   Modes: Solo, Boys vs Girls, Time attack, Survival (3 hearts), Times tables, Daily challenge.
   Puzzles never repeat: every puzzle is remembered on this device until all puzzles of that kind have been used.
   A 3D animal friend (Bao the panda, Coco the bear or Kiki the koala) talks in English with the calm "Sage" AI voice
   (cached on the device; the phone's own voice is the fallback). Music and sounds are made by the code. ===== */
(function () {
    'use strict';
    if (window.LRMG) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    /* The game checks the screen by itself and picks a level, with no button and no message:
       'full' = everything, the 3D friend at the best picture; 'mid' = the 3D friend, but fewer glass and glow effects and a lighter picture;
       'lite' = the plain emoji friend and the simplest page. A level chosen after slow frames is remembered for three days, then tried again. */
    const TIER_KEY = 'mg_t2', TIER_TTL = 2 * 864e5;
    try { localStorage.removeItem('mg_lite'); } catch (e) { }
    function tier() {
        try { if (/[?&]lite\b/.test(location.search)) return 'lite'; if (/[?&]full\b/.test(location.search)) return 'full'; } catch (e) { }
        let t = 'full';
        try { const c = navigator.hardwareConcurrency || 8, m = navigator.deviceMemory || 8, d = window.devicePixelRatio || 1; if (m <= 2 || c <= 2) t = 'lite'; else if (c <= 4 || m <= 4 || screen.width * screen.height * d * d >= 6e6) t = 'mid'; } catch (e) { }
        try { const o = JSON.parse(LS.get(TIER_KEY, 'null')); if (o && o.k >= 2 && Date.now() - o.ts < TIER_TTL) { const rk = { full: 0, mid: 1, lite: 2 }; if (rk[o.v] > rk[t]) t = o.v; } } catch (e) { }
        return t;
    }
    function remember(v) { try { const o = JSON.parse(LS.get(TIER_KEY, 'null')); if (o && o.v === 'lite' && v === 'mid') return; const k = o && o.v === v && Date.now() - o.ts < TIER_TTL ? (o.k || 1) + 1 : 1; LS.set(TIER_KEY, JSON.stringify({ v, ts: Date.now(), k })); } catch (e) { } }
    const liteWanted = () => tier() === 'lite';
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const aiK = () => { try { return aiKey(); } catch (e) { return ''; } };
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

    const LV = {
        10: { max: 10, n: 4, name: 'Up to 10', nick: 'Little Stars', sky: 'day', bpm: 112, tr: 0 },
        20: { max: 20, n: 5, name: 'Up to 20', nick: 'Rocket Riders', sky: 'dusk', bpm: 120, tr: 2 },
        100: { max: 100, n: 6, name: 'Up to 100', nick: 'Math Masters', sky: 'night', bpm: 128, tr: -3 }
    };
    const SG = { add: '+', sub: '−', mul: '×', div: '÷' };
    const SW = { add: 'plus', sub: 'minus', mul: 'times', div: 'divided by' };
    const OPN = { add: 'Add', sub: 'Take away', mul: 'Times', div: 'Share' };
    const SAYSIGN = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '>': 'greater than', '<': 'less than', '=': 'equals' };
    const TYPES = {
        sums: { n: 'Sums', e: '🧮', lv: [10, 20, 100] }, seq: { n: 'Patterns', e: '🔢', lv: [10, 20, 100] },
        cmp: { n: 'Bigger or smaller', e: '⚖️', lv: [10, 20, 100] }, count: { n: 'Counting', e: '🍎', lv: [10, 20] }, tens: { n: 'Tens & ones', e: '🧱', lv: [100] },
        eo: { n: 'Odd & even', e: '🎲', lv: [10, 20, 100] }, dbl: { n: 'Double & half', e: '✌️', lv: [20, 100] }
    };
    const MODES = [['solo', '🎈', 'Solo', '10 puzzles'], ['team', '👦👧', 'Boys vs Girls', 'Take turns'], ['time', '⏱️', 'Time attack', '60 seconds'], ['surv', '❤️', 'Survival', '3 hearts'], ['tables', '✖️', 'Times tables', '1 to 10'], ['daily', '📅', 'Daily challenge', 'New every day']];
    const COLS = ['#ff5a5f', '#ff9f1c', '#ffd23f', '#3ddc84', '#2ec4b6', '#4d96ff', '#9b5de5', '#f15bb5'];
    const PATS = ['plain', 'stripes', 'dots', 'spark'];
    const STICKERS = ['🦁', '🐯', '🐼', '🐨', '🦊', '🐸', '🐵', '🦄', '🐙', '🦋', '🐢', '🐬', '🦒', '🐘', '🦉', '🐧', '🦖', '🐳', '🦩', '🐝', '🐞', '🦔', '🐰', '🐶', '🐱', '🐹', '🦦', '🦜', '🐠', '🐲', '🦓', '🦘', '🐿️', '🦥', '🐊', '🦚', '🐌', '🦀', '🐡', '🦭'];
    const BADGES = [
        ['first', '🎈', 'First pop', 'Solve your first puzzle', s => s.solved >= 1], ['s100', '💯', '100 puzzles', 'Solve 100 puzzles', s => s.solved >= 100], ['s500', '🏅', '500 puzzles', 'Solve 500 puzzles', s => s.solved >= 500],
        ['fire', '🔥', 'On fire', '10 right in a row', s => s.combo >= 10], ['speed', '⚡', 'Speed star', '200 XP in a race', s => Object.values(s.ta).some(v => v >= 200)], ['surv', '❤️', 'Survivor', '20 right in Survival', s => Object.values(s.sv).some(v => v >= 20)],
        ['team', '🤝', 'Team player', 'Play Boys vs Girls', s => s.team >= 1], ['daily', '📅', 'Daily hero', 'Finish 3 daily challenges', s => (s.daily.n || 0) >= 3], ['tables', '✖️', 'Times master', '3 stars on 5 times tables', s => Object.values(s.tb).filter(v => v >= 3).length >= 5],
        ['stick', '📒', 'Collector', 'Collect 10 stickers', s => s.stk.length >= 10]
    ];

    /* ===================== THE FRIENDS ===================== */
    const SERENE = 'Voice Affect: Soft, gentle and soothing; a calm, kind English teacher who talks to children aged 4 to 10. Tone: Calm, reassuring, warm and quietly encouraging; a happy little smile in the voice when praising. Pacing: Slow and unhurried, with a clear pause after every sentence; say numbers and signs slowly and very clearly. Pronunciation: Crisp and simple, every word easy to understand. Emotion: Patient and kind, never loud, never scary.';
    const FR = {
        bao: { name: 'Bao', what: 'panda', e: '🐼', K: 0, voice: 'coral', pitch: 1.05, rate: .92,
            instr: SERENE,
            intro: 'Hi, I\'m Bao the panda! Let\'s have a pan-tastic time with numbers!', catch: ['Pan-tastic!', 'Bamboo-tastic!', 'That\'s black-and-white brilliant!', 'Even my bamboo is clapping for you!', 'Panda power!'] },
        coco: { name: 'Coco', what: 'bear', e: '🐻', K: 1, voice: 'coral', pitch: 1.05, rate: .92,
            instr: SERENE,
            intro: 'Hey hey! I\'m Coco the bear. Ready for a beary fun game?', catch: ['Beary good!', 'Un-bear-lievable!', 'That\'s beary clever!', 'Big bear hug for you!', 'Roar-some!'] },
        kiki: { name: 'Kiki', what: 'koala', e: '🐨', K: 2, voice: 'coral', pitch: 1.05, rate: .92,
            instr: SERENE,
            intro: 'Hello hello! I\'m Kiki the koala. Let\'s climb the number tree together!', catch: ['Koala-ty work!', 'Eucalyp-tastic!', 'You\'re tree-mendous!', 'Koala-fied genius!', 'Hugs and high fives!'] }
    };
    const fid = () => { const f = LS.get('mg_friend', 'bao'); return FR[f] ? f : 'bao'; };
    const F = () => FR[fid()];

    /* ===================== WHAT THE FRIEND SAYS (all English) ===================== */
    const L = {
        start: ['Let\'s make some math magic!', 'Ready, set, pop!', 'Hello, superstar! Let\'s have fun with numbers!', 'Put on your thinking cap. Here we go!', 'Your brain is warming up. Let\'s go!', 'Math time! Let\'s make the numbers dance!', 'Big smiles, sharp minds. Let\'s start!', 'Balloons are ready. Are you ready? Let\'s go!', 'Today you are the number boss!', 'Let\'s pop, let\'s count, let\'s win!'],
        ok: ['Awesome!', 'You nailed it!', 'Super smart!', 'Boom! Correct!', 'High five!', 'You\'re a math wizard!', 'Brilliant thinking!', 'That\'s right! Amazing!', 'Fantastic!', 'You did it!', 'Perfect pop!', 'Your brain is super strong!', 'Great job, champion!', 'Woohoo! Correct!', 'Yes! You\'re a number ninja!', 'Splendid!', 'Nice one!', 'Smart cookie!', 'Excellent!', 'Bravo!', 'That was quick!', 'You make math look easy!', 'Wow, look at you go!', 'Right on target!', 'Superb!', 'You\'re a shining star!', 'Clever you!', 'Ka-pow! Correct!', 'Math magic!', 'Yes, yes, yes!', 'Ding ding ding! Winner!', 'Your teacher would be so proud!', 'Pop goes the right answer!', 'Super duper!', 'Nailed it like a pro!', 'Genius alert!', 'I\'m doing a happy dance for you!', 'That\'s the one!', 'Absolutely right!', 'Hip hip hooray!'],
        combo3: ['Three in a row! You\'re on fire!', 'Combo! Keep it going!', 'Hat trick! Three correct!', 'Three! Double XP is on!'],
        combo5: ['Five in a row! Super star!', 'Five! Your brain is blazing!', 'Wow, five in a row! Let\'s dance!'],
        combo8: ['Unstoppable! What a streak!', 'Incredible! You\'re a math rocket!', 'Legendary streak! Triple XP!'],
        no: ['Oops! Try another balloon.', 'Almost! You can do it.', 'Not this one. Think again!', 'Mistakes help your brain grow!', 'Good try! Look again.', 'Hmm, count once more.', 'No worries, try again!', 'Close! Have another go.', 'Every champion makes mistakes. Try again!', 'Take a deep breath and try again.', 'Use your fingers if you need to!', 'Keep going, you\'re learning!', 'Whoopsie daisy! One more try!', 'That balloon was sneaky! Try again.', 'Nope, but I believe in you!'],
        wise: ['Practice makes progress!', 'When something is hard, your brain is getting stronger.', 'Big things start with small steps.', 'Believe in yourself. You can do amazing things!', 'Never give up. Every try counts!', 'Be brave, be curious, be kind.', 'Smart is something you grow, like a tree.', 'A mistake is just a lesson in disguise.', 'Slow and steady wins the race.', 'Your effort is your superpower!', 'Champions keep trying.', 'Today\'s practice is tomorrow\'s magic.', 'You don\'t have to be perfect. Just keep going!', 'Every expert was once a beginner.', 'Your brain is like a muscle. Math makes it strong!'],
        joke: ['Why was six afraid of seven? Because seven ate nine!', 'Why did the math book look sad? It had too many problems!', 'Why is eight never hungry? Because it just ate!', 'Which snake is good at math? An adder!', 'What did zero say to eight? Nice belt!', 'What is a balloon\'s favorite music? Pop music!', 'Why do plants hate math? It gives them square roots!', 'Why did the cookie go to the doctor? It was feeling crummy!', 'What do you call a number that can\'t keep still? A roamin\' numeral!', 'Why was the equal sign so humble? It knew it wasn\'t less than or greater than anyone!', 'What did the triangle say to the circle? You\'re pointless!', 'Why did the teddy bear say no to dessert? It was already stuffed!', 'What do you call a sleeping dinosaur? A dino-snore!'],
        reveal: ['The answer was {x}. Now you know it!', 'It was {x}. You\'ll get the next one!', 'The right balloon was {x}. Let\'s keep going!'],
        hurry: ['Ten seconds left! Hurry!', 'Quick, quick! Ten seconds!'],
        timeup: ['Time\'s up! What a race!', 'Time\'s up! Great racing!'],
        heart: ['Oh no, we lost a heart! The answer was {x}.', 'One heart gone! It was {x}. Be careful now!'],
        e3: ['Wow! Three stars! You are a math superstar!', 'Three stars! Your brain is a rocket!', 'Perfect! Three shining stars!'],
        e2: ['Great work! Two shiny stars!', 'Two stars! You are getting better and better!'],
        e1: ['Good job! Keep practising and you\'ll shine even brighter!', 'One star! Every star counts. Let\'s try again!'],
        e0: ['Thanks for playing! Practice makes progress. Let\'s try again!', 'Good effort! Let\'s play again and grow those brains!'],
        sticker: ['You won a new sticker!', 'A new sticker for your book!'],
        best: ['New best score! Hooray!', 'That\'s your best ever!'],
        nudge: ['Psst! Pop the right balloon!', 'Take your time. I\'m right here.', 'Hmm, which balloon could it be?', 'You can tap Hear it if you want me to read it.', 'I\'m waiting... and doing a little dance!', 'Think, think, think!'],
        tap: ['Hee hee! That tickles!', 'Boop! You found my nose!', 'Hi there, friend!', 'Want to hear a joke? Pop a balloon first!', 'I love doing math with you!', 'Wheee! Do that again!', 'You are my favorite math buddy!']
    };
    const BAG = {};
    function line(k, x) { let b = BAG[k]; if (!b || !b.length) { const prev = b && b.last; b = BAG[k] = shuf(L[k]); if (b.length > 1 && b[b.length - 1] === prev) b.unshift(b.pop()); } const t = b.pop(); b.last = t; return x == null ? t : t.replace('{x}', x); }
    const okLine = () => Math.random() < .2 ? pick(F().catch) : line('ok');

    /* ===================== SETTINGS + SAVED PROGRESS ===================== */
    const on = (k) => LS.get('mg_' + k, '1') === '1';
    const tog = (k) => LS.set('mg_' + k, on(k) ? '0' : '1');
    function ST() {
        const u = U(); if (!u.mg || typeof u.mg !== 'object') u.mg = {}; const s = u.mg;
        s.best = s.best || {}; s.ta = s.ta || {}; s.sv = s.sv || {}; s.tb = s.tb || {}; s.daily = s.daily || {}; s.bdg = Array.isArray(s.bdg) ? s.bdg : [];
        s.stk = Array.isArray(s.stk) ? s.stk : []; s.solved = s.solved || 0; s.combo = s.combo || 0; s.games = s.games || 0; s.team = s.team || 0; return s;
    }

    /* ===================== PUZZLES ===================== */
    const H = '<span class="mg-hole">?</span>', N = (v) => '<span class="mg-n">' + v + '</span>', O = (s) => '<span class="mg-o">' + s + '</span>', W = (s) => '<span class="mg-w">' + s + '</span>';
    function pairs(max) { const p = []; for (let x = 1; x <= 10; x++) for (let y = 1; y <= 10; y++) if (x * y <= max) p.push([x, y]); return p; }
    const PAIRS = { 10: pairs(10), 20: pairs(20), 100: pairs(100) };
    function eq(op, lv) {
        const max = LV[lv].max, big = max >= 100;
        let a, b, c;
        if (op === 'add') { c = big && Math.random() < .8 ? R(20, 100) : R(2, max); a = R(1, c - 1); b = c - a; }
        else if (op === 'sub') { a = big && Math.random() < .8 ? R(20, 100) : R(2, max); b = R(1, a - 1); c = a - b; }
        else {
            let P = PAIRS[lv]; if (big && Math.random() < .9) P = P.filter(p => p[0] > 1 && p[1] > 1);
            const [x, y] = pick(P);
            if (op === 'mul') { a = x; b = y; c = x * y; } else { a = x * y; b = y; c = x; if (y === 1 && Math.random() < .7) return null; }
        }
        return { op, a, b, c };
    }
    const sat = (op, a, b, c) => op === 'add' ? a + b === c : op === 'sub' ? a - b === c : op === 'mul' ? a * b === c : (b !== 0 && a / b === c);
    const eqLong = (s) => s.replace(/<[^>]+>/g, '').length > 7 ? ' long' : '';
    function eqQ(e, pos, key, lim) {
        const v = [e.a, e.b, e.c].map((x, i) => i === pos ? H : N(x)), inner = v[0] + O(SG[e.op]) + v[1] + O('=') + v[2];
        const p = [e.a, e.b, e.c].map((x, i) => i === pos ? 'what' : x);
        return { kind: 'num', e, pos, ans: [e.a, e.b, e.c][pos], key, hi: lim, html: '<div class="mg-eq' + eqLong(inner) + '">' + inner + '</div>', hint: 'Which number is hiding?', say: p[0] + ' ' + SW[e.op] + ' ' + p[1] + ' equals ' + p[2] + '?' };
    }
    function numQ(op, lv) { const e = eq(op, lv); if (!e) return null; const pos = Math.random() < .45 ? 2 : (Math.random() < .5 ? 0 : 1); return eqQ(e, pos, e.op + e.a + '_' + e.b + '_' + pos, LV[lv].max); }
    /* "which sign is hiding": only the signs the child picked are used (and offered on the balloons) */
    function signQ(lv, ops) {
        if (!ops || ops.length < 2) return null;
        const e = eq(pick(ops), lv); if (!e) return null;
        const ok = ops.filter(o => sat(o, e.a, e.b, e.c)); if (ok.length !== 1) return null;
        return { kind: 'sign', e, ans: SG[e.op], opts: Object.keys(SG).filter(o => ops.includes(o)).map(o => SG[o]), key: 's' + e.a + '_' + e.b + '_' + e.c + ops.join(''), html: '<div class="mg-eq">' + N(e.a) + H + N(e.b) + O('=') + N(e.c) + '</div>', hint: 'Which sign is hiding?', say: e.a + ', what sign, ' + e.b + ', makes ' + e.c + '? Find the sign!' };
    }
    /* three numbers: all adding, all taking away, or one of each, depending on the signs picked */
    function threeQ(lv, ops) {
        const max = LV[lv].max, top = max >= 100 ? 40 : 9, A = ops.includes('add'), S = ops.includes('sub'); if (!A && !S) return null;
        const kinds = []; if (A) kinds.push('pp'); if (S) kinds.push('mm'); if (A && S) kinds.push('pm'); const kd = pick(kinds);
        let a, b, c, d, s1 = '+', s2 = '+';
        if (kd === 'pp') { a = R(1, top); b = R(1, top); c = R(1, top); d = a + b + c; }
        else if (kd === 'pm') { a = R(1, top); b = R(1, top); if (a + b < 2) return null; c = R(1, Math.min(top, a + b - 1)); d = a + b - c; s2 = '−'; }
        else { s1 = '−'; s2 = '−'; a = R(4, Math.min(max, max >= 100 ? 99 : 10)); b = R(1, Math.max(1, Math.floor((a - 1) / 2))); c = R(1, a - b - 1); d = a - b - c; if (c < 1 || d < 1) return null; }
        if (d > max || d < 0) return null;
        const pos = Math.random() < .7 ? 3 : 1, v = [a, b, c, d].map((x, i) => i === pos ? H : N(x));
        const inner = v[0] + O(s1) + v[1] + O(s2) + v[2] + O('=') + v[3];
        const p = [a, b, c, d].map((x, i) => i === pos ? 'what' : x);
        return { kind: 'three', v: [a, b, c, d], pos, ans: [a, b, c, d][pos], key: 'h' + a + '_' + b + '_' + c + kd + pos, hi: max, html: '<div class="mg-eq' + eqLong(inner) + '">' + inner + '</div>', hint: 'Three numbers! Which one is hiding?', say: p[0] + ' ' + SAYSIGN[s1] + ' ' + p[1] + ' ' + SAYSIGN[s2] + ' ' + p[2] + ' equals ' + p[3] + '?' };
    }
    const OBJ = [['apple', 'apples', '🍎'], ['balloon', 'balloons', '🎈'], ['star', 'stars', '🌟'], ['sweet', 'sweets', '🍬'], ['cookie', 'cookies', '🍪'], ['book', 'books', '📘'], ['toy car', 'toy cars', '🚗'], ['fish', 'fish', '🐟'], ['flower', 'flowers', '🌸'], ['pencil', 'pencils', '✏️'], ['egg', 'eggs', '🥚'], ['ball', 'balls', '⚽'], ['duck', 'ducks', '🦆'], ['cupcake', 'cupcakes', '🧁'], ['shell', 'shells', '🐚'], ['kite', 'kites', '🪁'], ['banana', 'bananas', '🍌'], ['crayon', 'crayons', '🖍️'], ['robot', 'robots', '🤖']];
    function seqQ(lv, ops) {
        const max = LV[lv].max, all = lv === 10 ? [1, 2, -1] : lv === 20 ? [1, 2, 3, 5, -1, -2, 4] : [2, 3, 4, 5, 10, -10, -5, -2, 11, 20];
        const A = !ops || ops.includes('add'), S = !ops || ops.includes('sub'); if (!A && !S) return null;
        const steps = all.filter(d => d > 0 ? A : S);
        const d = pick(steps), len = 5, span = Math.abs(d) * (len - 1); if (span > max) return null;
        const s = d > 0 ? R(0, max - span) : R(span, max), t = []; for (let i = 0; i < len; i++) t.push(s + d * i);
        const h = Math.random() < .5 ? len - 1 : R(0, len - 2);
        return { kind: 'seq', t, d, h, ans: t[h], key: 'q' + s + '_' + d + '_' + h, hi: max,
            html: '<div class="mg-eq mg-seq">' + t.map((v, i) => i === h ? H : N(v)).join('<span class="mg-cm">,</span>') + '</div>', hint: 'What number is missing in the pattern?', say: 'Find the missing number. ' + t.map((v, i) => i === h ? 'what' : v).join(', ') + '.' };
    }
    function cmpQ(lv, ops) {
        const max = LV[lv].max; let lh, ls, lv2, key;
        if (lv === 10 || Math.random() < .4) { lv2 = R(0, max); lh = N(lv2); ls = String(lv2); key = 'c' + lv2; }
        else { const o = pick(ops), e = eq(o, lv); if (!e) return null; lv2 = e.c; lh = N(e.a) + O(SG[o]) + N(e.b); ls = e.a + ' ' + SW[o] + ' ' + e.b; key = 'c' + e.a + o + e.b; }
        let r = Math.random() < .2 ? lv2 : Math.max(0, Math.min(max, lv2 + pick([-3, -2, -1, 1, 2, 3, 5, -5])));
        if (r === lv2 && Math.random() < .5 && lh.indexOf('mg-o') < 0) r = Math.min(max, lv2 + 1);
        const ans = lv2 > r ? '>' : lv2 < r ? '<' : '=';
        return { kind: 'cmp', l: lv2, r, ans, opts: ['>', '<', '='], key: key + '_' + r, html: '<div class="mg-eq' + eqLong(lh + r) + '">' + lh + H + N(r) + '</div>', hint: 'Bigger, smaller or the same?', say: 'Is ' + ls + ' greater than, less than, or equal to ' + r + '? Pop the right sign!' };
    }
    function countQ(lv, ops) {
        const ob = pick(OBJ);
        if (!ops.includes('add') || Math.random() < .45) { const n = R(3, lv === 10 ? 10 : 15); return { kind: 'count', n, ans: n, lo: 1, hi: LV[lv].max, key: 'n' + ob[0] + n, html: '<div class="mg-cnt"><span class="g">' + ob[2].repeat(n) + '</span></div><div class="mg-eq sm">' + W('How many?') + H + '</div>', hint: 'Count the ' + ob[1] + '!', say: 'How many ' + ob[1] + ' can you count?' }; }
        const a = R(1, lv === 10 ? 6 : 9), b = R(1, Math.min(9, (lv === 10 ? 10 : 18) - a));
        return { kind: 'count', a, b, ans: a + b, lo: 1, hi: LV[lv].max, key: 'g' + ob[0] + a + '_' + b, html: '<div class="mg-cnt"><span class="g">' + ob[2].repeat(a) + '</span><b>+</b><span class="g">' + ob[2].repeat(b) + '</span><b>=</b>' + H + '</div>', hint: 'Count them all together!', say: a + ' ' + (a === 1 ? ob[0] : ob[1]) + ' and ' + b + ' more. How many altogether?' };
    }
    function tensQ() {
        const t = R(1, 9), u = R(0, 9), c = t * 10 + u, r = Math.random(), pos = r < .6 ? 2 : r < .8 ? 0 : 1;
        const v = [t, u, c].map((x, i) => i === pos ? H : N(x));
        const vis = '<div class="mg-tens" aria-hidden="true">' + '<i class="rod"></i>'.repeat(t) + '<span class="cubes">' + '<i class="cube"></i>'.repeat(u) + '</span></div>';
        return { kind: 'tens', t, u, pos, ans: [t, u, c][pos], lo: pos === 0 ? 1 : 0, hi: pos === 2 ? 99 : 9, key: 'u' + t + '_' + u + '_' + pos,
            html: vis + '<div class="mg-eq sm">' + v[0] + W('tens') + O('+') + v[1] + W('ones') + O('=') + v[2] + '</div>', hint: 'Each tall stick is 10. Each little cube is 1.', say: [t, u, c].map((x, i) => i === pos ? 'what' : x).reduce((a, x, i) => a + x + ['  tens plus ', ' ones equals ', '?'][i], '') };
    }
    function eoQ(lv) {
        const max = LV[lv].max, want = Math.random() < .5 ? 0 : 1, n = LV[lv].n, P = [], Q = [];
        for (let x = 0; x <= max; x++) (x % 2 === want ? P : Q).push(x);
        const ans = pick(P), near = shuf(Q.filter(x => Math.abs(x - ans) <= 12)), rest = shuf(Q);
        const opts = [ans]; for (const x of near.concat(rest)) { if (opts.length >= n) break; if (!opts.includes(x)) opts.push(x); }
        const w = want ? 'odd' : 'even';
        return { kind: 'eo', want, ans, opts, key: 'e' + w + ans, html: '<div class="mg-eo">Pop the <b>' + w + '</b> number!</div>', hint: want ? 'Odd numbers end in 1, 3, 5, 7 or 9.' : 'Even numbers end in 0, 2, 4, 6 or 8.', say: 'Pop the ' + w + ' number!' };
    }
    function dblQ(lv, ops) {
        const max = LV[lv].max, x = R(1, Math.floor(max / 2));
        const canD = ops.includes('add') || ops.includes('mul'), canH = ops.includes('sub') || ops.includes('div'); if (!canD && !canH) return null;
        const half = canD && canH ? Math.random() < .45 : canH;
        return half ? { kind: 'dbl', half, x: 2 * x, ans: x, hi: max, key: 'b' + (2 * x), html: '<div class="mg-eq">' + W('Half of') + N(2 * x) + O('=') + H + '</div>', hint: 'Half means two equal parts.', say: 'What is half of ' + (2 * x) + '?' }
            : { kind: 'dbl', half, x, ans: 2 * x, hi: max, key: 'd' + x, html: '<div class="mg-eq">' + W('Double') + N(x) + O('=') + H + '</div>', hint: 'Double means two times.', say: 'What is double ' + x + '?' };
    }
    function tableQ(t) {
        const tt = t || R(2, 10), x = R(1, 10), f = R(0, 2);
        const e = f === 0 ? { op: 'mul', a: x, b: tt, c: x * tt } : f === 1 ? { op: 'mul', a: tt, b: x, c: x * tt } : { op: 'div', a: x * tt, b: tt, c: x };
        const pos = Math.random() < .6 ? 2 : (Math.random() < .5 ? 0 : 1);
        return eqQ(e, pos, 'T' + e.op + e.a + '_' + e.b + '_' + pos, 100);
    }
    function avail(lv) { return Object.keys(TYPES).filter(k => TYPES[k].lv.includes(lv)); }
    /* which puzzle types can be built from the signs the child picked */
    function typeOk(t, ops) {
        const has = (o) => ops.includes(o);
        if (t === 'seq') return has('add') || has('sub');
        if (t === 'tens') return has('add');
        return true;
    }
    function genOne() {
        if (G.mode === 'tables') return tableQ(G.tb);
        const lv = G.lv, ops = G.ops, av = avail(lv).filter(t => G.types.includes(t) && typeOk(t, ops)); const list = av.length ? av : ['sums'];
        const w = list.map(t => t === 'sums' ? 4 : 1.2), sum = w.reduce((a, b) => a + b, 0); let r = Math.random() * sum, ty = list[0];
        for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) { ty = list[i]; break; } }
        if (ty === 'sums') { const x = Math.random(); if (ops.length > 1 && x < .12) return signQ(lv, ops); if (lv >= 20 && x < .26 && (ops.includes('add') || ops.includes('sub'))) return threeQ(lv, ops); return numQ(pick(ops), lv); }
        if (ty === 'seq') return seqQ(lv, ops); if (ty === 'cmp') return cmpQ(lv, ops); if (ty === 'count') return countQ(lv, ops);
        if (ty === 'tens') return tensQ(); if (ty === 'eo') return eoQ(lv); if (ty === 'dbl') return dblQ(lv, ops);
        return numQ(pick(ops), lv);
    }
    function numOpts(x, n, lo, hi, q) {
        const set = new Set([x]), out = [x];
        const near = shuf([x + 1, x - 1, x + 2, x - 2]), far = [x + 3, x - 3];
        if (hi >= 20) far.push(x + 10, x - 10, x + 5, x - 5);
        if (x >= 12 && x <= 99) { const r = +String(x).split('').reverse().join(''); if (r !== x) far.push(r); }
        if (q && q.kind === 'num' && q.pos === 2) { const e = q.e; far.push(e.op === 'add' ? Math.abs(e.a - e.b) : e.op === 'sub' ? e.a + e.b : e.op === 'mul' ? e.a + e.b : e.a * e.b); }
        const C = near.slice(0, 2).concat(shuf(far.concat(near.slice(2))));
        for (const c of C) { if (out.length >= n) break; if (c >= lo && c <= hi && !set.has(c)) { set.add(c); out.push(c); } }
        for (let t = 0; out.length < n && t < 400; t++) { const c = t < 200 ? R(Math.max(lo, x - 9), Math.min(hi, x + 9)) : R(lo, hi); if (!set.has(c)) { set.add(c); out.push(c); } }
        return out;
    }
    function finish(q) {
        const n = G.n || LV[G.lv].n;
        q.opts = shuf((q.opts || numOpts(q.ans, n, q.lo || 0, q.hi != null ? q.hi : LV[G.lv].max, q)).map(String));
        q.ans = String(q.ans); return q;
    }
    const SEEN = {};
    function seen(bk) { if (SEEN[bk]) return SEEN[bk]; let a = []; try { a = JSON.parse(LS.get('mg_seen_' + bk, '[]')); } catch (e) { } SEEN[bk] = new Set(a); return SEEN[bk]; }
    function seenSave(bk) { LS.set('mg_seen_' + bk, JSON.stringify(Array.from(seen(bk)).slice(-6000))); }
    function nextQ() {
        if (G.pre) return G.pre[G.i - 1] || G.pre[G.pre.length - 1];
        const bk = G.bucket, S = seen(bk);
        for (let pass = 0; pass < 2; pass++) {
            for (let t = 0; t < 700; t++) {
                const q = genOne();
                if (!q || G.used.has(q.key) || (pass === 0 && S.has(q.key))) continue;
                S.add(q.key); G.used.add(q.key); seenSave(bk); return finish(q);
            }
            /* every puzzle of this kind has been used: start the list again (but never repeat inside this game) */
            S.clear(); G.used.forEach(k => S.add(k));
        }
        return finish(numQ(pick(G.ops), G.lv) || numQ(G.ops[0], G.lv) || numQ('add', G.lv));
    }
    /* a daily challenge is the same for everyone on the same day */
    function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function dailySet(lv) {
        const d = today(), seed = [...(d + '/' + lv)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
        const orig = Math.random; Math.random = seeded(seed); const out = [], used = new Set();
        try { for (let t = 0; out.length < 10 && t < 2000; t++) { const q = genOne(); if (!q || used.has(q.key)) continue; used.add(q.key); out.push(finish(q)); } } finally { Math.random = orig; }
        return out;
    }

    /* ===================== MUSIC + SOUNDS (made by the code) ===================== */
    const AU = { ctx: null, master: null, mus: null, sfx: null, voice: null, an: null, noise: null, timer: 0, step: 0, next: 0, bpm: 120, tr: 0, playing: false };
    function actx() {
        try {
            if (!AU.ctx) {
                const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
                const c = AU.ctx = new C();
                AU.master = c.createGain(); AU.master.gain.value = 1; AU.master.connect(c.destination);
                AU.mus = c.createGain(); AU.mus.gain.value = 0; AU.mus.connect(AU.master);
                AU.sfx = c.createGain(); AU.sfx.gain.value = .55; AU.sfx.connect(AU.master);
                AU.voice = c.createGain(); AU.voice.gain.value = 1.15; AU.an = c.createAnalyser(); AU.an.fftSize = 512; AU.voice.connect(AU.an); AU.an.connect(AU.master);
                const b = c.createBuffer(1, c.sampleRate * .5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
            }
            if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { });
            return AU.ctx;
        } catch (e) { return null; }
    }
    function unlock() { const c = actx(); if (!c) return; try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) { } }
    const hz = (semi) => 261.63 * Math.pow(2, semi / 12);
    function tone(t, f, dur, type, vol, dest, glide) {
        const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
    }
    function noise(t, dur, vol, freq, type, dest) {
        const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        s.buffer = AU.noise; f.type = type || 'highpass'; f.frequency.value = freq || 6000;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + .02);
    }
    const _ = null;
    const MEL = [12, _, 16, _, 19, _, 16, _, 21, _, 19, _, 16, _, 14, _, 12, _, 14, _, 16, _, 19, _, 16, _, _, _, 9, _, 12, _,
        19, _, 21, _, 24, _, 21, _, 19, _, 16, _, 19, _, _, _, 21, _, 19, _, 16, _, 14, _, 12, _, _, _, 14, _, 16, _];
    const ROOT = [-12, -15, -7, -5];
    const CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
    function schedStep(i, t) {
        const bar = Math.floor(i / 16) % 4, s = i % 16, tr = AU.tr, M = AU.mus, sp = 60 / AU.bpm / 4;
        const m = MEL[i % 64]; if (m != null) tone(t, hz(m + tr), sp * 1.8, G && G.lv === 100 ? 'sine' : 'triangle', .22, M);
        if (s === 0 || s === 6 || s === 8 || s === 14) tone(t, hz(ROOT[bar] + tr), sp * 1.6, 'triangle', .3, M);
        if (s === 0 || s === 8) tone(t, 120, .16, 'sine', .45, M, 45);
        if (s === 4 || s === 12) noise(t, .09, .18, 1800, 'bandpass', M);
        if (s % 2 === 1) noise(t, .03, .06, 7000, 'highpass', M);
        if (s === 0) CH[bar].forEach(n => tone(t, hz(n + tr), sp * 7, 'sine', .05, M));
    }
    function musicTick() { const c = AU.ctx; if (!c || !AU.playing) return; while (AU.next < c.currentTime + .15) { schedStep(AU.step, AU.next); AU.step++; AU.next += 60 / AU.bpm / 4; } }
    function musicStart(bpm, tr) {
        AU.bpm = bpm || 116; AU.tr = tr || 0;
        if (!on('music')) return;
        if (D.hidden) { VIS.music = true; return; }
        const c = actx(); if (!c) return;
        if (!AU.playing) { AU.playing = true; AU.step = 0; AU.next = c.currentTime + .08; clearInterval(AU.timer); AU.timer = setInterval(musicTick, 30); }
        AU.mus.gain.cancelScheduledValues(c.currentTime); AU.mus.gain.setTargetAtTime(SPK ? .1 : .3, c.currentTime, .3);
    }
    function musicStop() { AU.playing = false; clearInterval(AU.timer); AU.timer = 0; if (AU.ctx && AU.mus) AU.mus.gain.setTargetAtTime(0, AU.ctx.currentTime, .05); }
    function duck(d) { if (AU.ctx && AU.mus && AU.playing) AU.mus.gain.setTargetAtTime(d ? .1 : .3, AU.ctx.currentTime, .15); }
    const SFX = {
        pop() { const t = AU.ctx.currentTime; noise(t, .12, .7, 1200, 'highpass', AU.sfx); tone(t, 500, .12, 'sine', .4, AU.sfx, 1400); },
        ok() { const t = AU.ctx.currentTime;[0, 4, 7, 12].forEach((n, i) => tone(t + .07 + i * .07, hz(n + 12), .22, 'triangle', .35, AU.sfx)); },
        combo() { const t = AU.ctx.currentTime;[0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(t + i * .05, hz(n + 12), .2, 'square', .12, AU.sfx)); },
        no() { const t = AU.ctx.currentTime; tone(t, 330, .35, 'sawtooth', .16, AU.sfx, 110); tone(t + .02, 220, .3, 'sine', .3, AU.sfx, 90); },
        tap() { const t = AU.ctx.currentTime; tone(t, 880, .06, 'sine', .25, AU.sfx); },
        tick() { const t = AU.ctx.currentTime; tone(t, 1500, .05, 'square', .08, AU.sfx); },
        whoosh() { const t = AU.ctx.currentTime; noise(t, .35, .25, 900, 'bandpass', AU.sfx); },
        heart() { const t = AU.ctx.currentTime;[7, 4, 0, -5].forEach((n, i) => tone(t + i * .12, hz(n), .2, 'triangle', .25, AU.sfx)); },
        boing() { const t = AU.ctx.currentTime; tone(t, 200, .35, 'sine', .4, AU.sfx, 600); },
        win() { const t = AU.ctx.currentTime;[[0, 4, 7], [5, 9, 12], [7, 11, 14], [12, 16, 19, 24]].forEach((ch, i) => ch.forEach(n => tone(t + i * .18, hz(n + 12), i === 3 ? .9 : .2, 'triangle', .16, AU.sfx))); }
    };
    function sfx(k) { if (!on('sfx') || D.hidden) return; const c = actx(); if (!c) return; try { SFX[k](); } catch (e) { } }

    /* ===================== THE 3D FRIEND (ray-marched in a WebGL2 shader) =====================
       A chubby, soft animal: fur (noise bumps, fuzzy rim light, warm terminator), soft shadow and ambient occlusion, glossy wet eyes with
       catch-lights, brows, moving ears, two-bone arms (the shader solves the elbows, the code only says where the paws go) and a ground shadow.
       The code animates it with springs, so every move overshoots and settles like a real body: blink, breathing, weight shift, ear flicks,
       eyes and head that follow your finger, a crouch before every jump, a squash when it lands, and a mouth that follows the voice. */
    const BFS = `#version 300 es
precision highp float;
uniform vec2 R,EAR,LK;
uniform float T,JU,SQ,YA,TI,LN,HT,HY,HN,BL,HA,SAD,BRL,BRR,BA,MO,SM,CH,BR,K;
uniform vec3 HL,HR;
out vec4 o;
vec3 SLp,ELp,HLp,SRp,ERp,HRp,BIL,BOL,BIR,BOR;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sdE(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float sdC(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 loc(vec3 p){
  p.y-=JU-.06;
  p.yz=rot(LN)*p.yz;p.xy=rot(TI)*p.xy;p.xz=rot(YA)*p.xz;
  p.y+=.93;p.y/=(1.-SQ);p.xz/=(1.+.55*SQ);p.y-=.93;
  return p;
}
vec3 hsp(vec3 p){vec3 h=p-vec3(0.,.02,0.);h.xy=rot(HT)*h.xy;h.xz=rot(HY)*h.xz;h.yz=rot(HN)*h.yz;return h-vec3(0.,.34+.008*BR,0.);}
vec3 earq(vec3 h){float ea=h.x<0.?EAR.x:EAR.y;vec3 q=vec3(abs(h.x),h.y,h.z)-vec3(.335,.30+.035*ea,-.04);q.xy=rot(-ea*.5)*q.xy;return q;}
vec3 elbow(vec3 S,vec3 Tg,vec3 pole,float l1,float l2){
  vec3 d=Tg-S;float L=max(length(d),1e-3);vec3 dir=d/L;L=min(L,l1+l2-.01);
  float a=(l1*l1-l2*l2+L*L)/(2.*L);float h=sqrt(max(l1*l1-a*a,0.));
  vec3 pp=pole-dot(pole,dir)*dir;pp=normalize(pp+vec3(1e-4));
  return S+dir*a+pp*h;
}
vec3 brw(float x,float y,float br,float ba,float sg,float inner){
  float yy=inner>.5?.205+.05*br-.04*ba:.19+.05*br+.03*ba;
  float xx=sg*(inner>.5?.085:.245);
  float zz=.41*sqrt(max(.02,1.-(xx*xx)/(.46*.46)-(yy*yy)/(.4*.4)))-.012;
  return vec3(xx,yy,zz);
}
vec2 map(vec3 w){
  vec3 p=loc(w);vec3 h=hsp(p);
  float body=sdE(p-vec3(0.,-.38,0.),vec3(.43+.012*BR,.45,.38+.012*BR));
  body=smin(body,sdE(p-vec3(0.,-.47,.1),vec3(.34,.34,.32)),.1);
  float head=sdE(h,vec3(.46,.40,.41));
  if(K<1.5)head=smin(head,sdE(h-vec3(0.,-.115,.31),vec3(.2,.145,.15)),.07);
  vec2 r=vec2(smin(body,head,.08),1.);
  float es=K>1.5?.21:.155;
  float ear=sdE(earq(h),vec3(es,es,es*.55));if(ear<r.x)r=vec2(ear,2.);
  vec3 ey=vec3(abs(h.x),h.y,h.z)-vec3(.165,.06,.352);
  float eye=length(ey)-.068;if(eye<r.x)r=vec2(eye,3.);
  float nose=K>1.5?sdE(h-vec3(0.,-.045,.40),vec3(.09,.115,.08)):sdE(h-vec3(0.,-.045,.437),vec3(.068,.047,.042));
  if(nose<r.x)r=vec2(nose,4.);
  float bw=h.x<0.?sdC(h,BIL,BOL,.021):sdC(h,BIR,BOR,.021);
  if(bw<r.x+.02){float bb=smin(r.x,bw,.03);if(bw<r.x+.005)r.y=7.;r.x=bb;}
  float lim=min(min(sdC(p,SLp,ELp,.105),sdC(p,ELp,HLp,.097)),min(sdC(p,SRp,ERp,.105),sdC(p,ERp,HRp,.097)));
  float pawL=sdE(p-HLp,vec3(.118,.112,.118)),pawR=sdE(p-HRp,vec3(.118,.112,.118));
  lim=min(lim,min(pawL,pawR));
  if(lim<r.x+.07){float sm=smin(r.x,lim,.07);if(lim<r.x+.02)r.y=6.;r.x=sm;}
  vec3 lq=vec3(abs(p.x),p.y,p.z)-vec3(.23,-.80,.08);
  float leg=sdE(lq,vec3(.17,.14,.21));if(leg<r.x)r=vec2(leg,6.);
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.0025,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  SLp=vec3(-.33,-.15,.02);SRp=vec3(.33,-.15,.02);
  HLp=HL;HRp=HR;
  ELp=elbow(SLp,HLp,vec3(-.7,-.5,-.35),.27,.25);ERp=elbow(SRp,HRp,vec3(.7,-.5,-.35),.27,.25);
  BIL=brw(0.,0.,BRL,BA,-1.,1.);BOL=brw(0.,0.,BRL,BA,-1.,0.);BIR=brw(0.,0.,BRR,BA,1.,1.);BOR=brw(0.,0.,BRR,BA,1.,0.);
  vec3 ro=vec3(0.,.02,3.7),rd=normalize(vec3(uv,-1.55));
  vec3 oc=ro-vec3(0.,-.1,0.);float bq=dot(oc,rd),cq=dot(oc,oc)-2.1,ds=bq*bq-cq;
  float t=0.;vec2 hh=vec2(1.);bool hit=false;
  if(ds>0.){
    t=max(-bq-sqrt(ds),1.8);float tmax=-bq+sqrt(ds);
    for(int i=0;i<72;i++){hh=map(ro+rd*t);if(hh.x<.0015){hit=true;break;}t+=hh.x*.88;if(t>tmax)break;}
  }
  if(!hit){
    if(rd.y<-.01){float tg=(-1.0-ro.y)/rd.y;vec3 g=ro+rd*tg;vec2 q=g.xz/vec2(.62,.34);float a=exp(-dot(q,q)*1.7)*mix(.42,.14,clamp(JU*3.,0.,1.));o=vec4(.14,.09,.28,a);}
    else o=vec4(0.);
    return;
  }
  vec3 p=ro+rd*t,n0=nor(p),lp=loc(p),hp=hsp(lp);float m=hh.y;
  vec3 C1=K<.5?vec3(.97,.97,.95):K<1.5?vec3(.60,.37,.20):vec3(.60,.62,.68);
  vec3 C2=K<.5?vec3(.09,.09,.11):K<1.5?vec3(.40,.24,.13):vec3(.42,.44,.50);
  vec3 C3=K<.5?vec3(.98,.98,.96):K<1.5?vec3(.93,.77,.57):vec3(.95,.95,.98);
  vec3 PK=vec3(1.,.55,.62);
  vec3 col=C1;float gl=0.;
  float eye=0.;
  if(m<1.5){
    if(K>.5){float bl=length((lp-vec3(0.,-.46,.3))/vec3(.3,.3,.18));col=mix(col,C3,1.-smoothstep(.85,1.1,bl));}
    if(K>.5&&K<1.5){float mz=length((hp-vec3(0.,-.12,.33))/vec3(.25,.19,.22));col=mix(col,C3,(1.-smoothstep(.8,1.05,mz))*step(.15,hp.z));}
    if(K<.5){vec3 q=vec3(abs(hp.x),hp.y,hp.z)-vec3(.16,.035,.33);q.xy=rot(.55)*q.xy;float pd=length(q.xy/vec2(.1,.135));col=mix(col,C2,(1.-smoothstep(.9,1.05,pd))*step(.1,hp.z));}
    vec3 cq2=vec3(abs(hp.x),hp.y,hp.z)-vec3(.28,-.1,.28);
    col=mix(col,PK,(1.-smoothstep(0.,.1,length(cq2)))*(.3+.55*CH)*step(0.,hp.z));
    if(K<1.5){
      float my=-.185;vec2 mq=hp.xy-vec2(0.,my);float w=.095+.02*MO,ax=mq.x/w;
      if(hp.z>.3&&abs(ax)<1.){
        float cy=SM*.06*ax*ax-SM*.03,hg=.0035+MO*.07*(1.-ax*ax*.6);
        if(mq.y>cy-hg*1.7&&mq.y<cy+hg*.3+.0035){col=vec3(.33,.05,.09);if(MO>.2&&mq.y<cy-hg*.55)col=mix(col,vec3(.95,.45,.5),smoothstep(.2,.5,MO));gl=.3;}
      }
      if(hp.z>.3&&hp.y<-.095&&hp.y>my-.03&&abs(hp.x)<.006)col=vec3(.2,.07,.08);
    }else{
      float my=-.205;vec2 mq=hp.xy-vec2(0.,my);float w=.085+.02*MO,ax=mq.x/w;
      if(hp.z>.25&&abs(ax)<1.){
        float cy=SM*.055*ax*ax-SM*.025,hg=.0035+MO*.065*(1.-ax*ax*.6);
        if(mq.y>cy-hg*1.7&&mq.y<cy+hg*.3+.0035){col=vec3(.25,.05,.08);if(MO>.2&&mq.y<cy-hg*.55)col=mix(col,vec3(.95,.45,.5),smoothstep(.2,.5,MO));gl=.3;}
      }
    }
  }else if(m<2.5){
    col=C2;vec3 q=earq(hp);
    if(K>.5&&q.z>0.&&length(q.xy)<(K>1.5?.15:.095))col=K>1.5?C3:mix(C3,vec3(.8,.5,.4),.4);
  }else if(m<3.5){
    vec3 e=hp-vec3(hp.x<0.?-.165:.165,.06,.352);eye=1.;
    float la=max(BL,SAD*.35);
    float lidY=mix(.082,-.08,la);
    vec2 ic=LK*vec2(.016,.014);
    float rd2=length(e.xy-ic);
    vec3 sc=vec3(.95,.92,.9);
    vec3 ir=mix(vec3(.45,.24,.09),vec3(.15,.07,.03),smoothstep(.015,.05,rd2));
    vec3 ec=mix(sc,ir,1.-smoothstep(.046,.052,rd2));
    ec=mix(ec,vec3(.01,.008,.01),1.-smoothstep(.02,.027,rd2));
    col=ec;
    col=mix(col,vec3(1.),1.-smoothstep(.013,.019,length(e.xy-vec2(.022,.028))));
    col=mix(col,vec3(.65,.8,1.),.7*(1.-smoothstep(.005,.011,length(e.xy-vec2(-.02,-.03)))));
    float lid=step(lidY,e.y);
    float cu=-.075+HA*.17-e.x*e.x*HA*20.;
    lid=max(lid,max(step(e.y,cu),smoothstep(.5,.62,HA)));
    vec3 fc=K<.5?C2:C1;
    float arc=.006+.05*(1.-clamp(e.x*e.x/.0049,0.,1.));
    float stroke=step(abs(e.y-arc),.0085)*step(abs(e.x),.07)*smoothstep(.5,.65,HA);
    col=mix(col,fc,lid);
    col=mix(col,vec3(.12,.06,.05),stroke);
    gl=1.;
  }else if(m<4.5){col=vec3(.07,.05,.06);gl=1.;}
  else if(m<6.5){
    col=C1;
    if(m>5.5){
      if(K<.5)col=C2;
      vec3 lq=vec3(abs(lp.x),lp.y,lp.z)-vec3(.23,-.80,.08);
      if(lp.y<-.55&&lq.z>0.){float pad=length(lq.xy*vec2(1./.105,1./.085)-vec2(0.,.1));col=mix(col,K<.5?vec3(.2,.2,.22):C2*.8,1.-smoothstep(.85,1.,pad));}
    }
  }else col=K<.5?C2:C2*1.05;
  vec3 n=n0;
  bool fur=(m<2.5)||(m>5.5);
  if(fur){vec3 q=lp*46.;n=normalize(n0+.34*(vec3(nz(q),nz(q+4.3),nz(q+8.1))-.5));col*=.9+.2*nz(lp*30.+2.);}
  vec3 Lk=normalize(vec3(.55,.8,.9));
  float ndl=dot(n,Lk);
  float sh=1.,tt=.05;
  for(int i=0;i<12;i++){float d=map(p+n0*.004+Lk*tt).x;sh=min(sh,7.*d/tt);tt+=clamp(d,.03,.18);if(sh<.03||tt>1.6)break;}
  sh=clamp(sh,0.,1.);
  float ao=0.,sa=1.;
  for(int i=0;i<4;i++){float hh2=.03+.075*float(i);ao+=(hh2-map(p+n0*hh2).x)*sa;sa*=.72;}
  ao=clamp(1.-2.8*ao,0.,1.);
  float dif=clamp((ndl+.4)/1.4,0.,1.);dif*=dif;
  vec3 amb=mix(vec3(.42,.36,.40),vec3(.62,.74,.95),n.y*.5+.5)*.64;
  vec3 c=col*(amb*ao+vec3(1.,.93,.84)*1.08*dif*mix(.42,1.,sh));
  c+=col*vec3(.9,.34,.2)*.24*smoothstep(-.25,.2,ndl)*(1.-smoothstep(.2,.55,ndl))*ao;
  float ndv=max(dot(n,-rd),0.);float fr=pow(1.-ndv,2.6);
  c+=fr*(vec3(.75,.85,1.)*.34+col*.22)*(fur?.7+.6*nz(lp*38.):.6)*(.5+.5*ao);
  c+=pow(clamp(dot(n,normalize(vec3(-.7,.3,-.8))),0.,1.),2.)*vec3(.7,.5,1.)*.16;
  float shn=(m>2.5&&m<4.5)?(m<3.5?70.:36.):(gl>.2?20.:12.);
  float sps=(m>2.5&&m<4.5)?(m<3.5?1.5:.9):(gl>.2?.25:.045);
  c+=pow(max(dot(reflect(-Lk,n),-rd),0.),shn)*sps*mix(.3,1.,sh);
  if(m>2.5&&m<4.5){vec3 rf=reflect(rd,n);c+=mix(vec3(.12,.16,.26),vec3(.75,.88,1.),rf.y*.5+.5)*.32*pow(1.-ndv,2.)*ao;}
  c=c/(1.+c*.1);
  o=vec4(pow(clamp(c,0.,1.),vec3(.93)),1.);
}`;
    const UN = ['R', 'T', 'JU', 'SQ', 'YA', 'TI', 'LN', 'HT', 'HY', 'HN', 'BL', 'HA', 'SAD', 'BRL', 'BRR', 'BA', 'MO', 'SM', 'CH', 'BR', 'K', 'EAR', 'LK', 'HL', 'HR'];
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    class Buddy {
        constructor() {
            this.cv = D.createElement('canvas'); this.cv.className = 'mg-cv'; this.ok = false; this.t0 = performance.now(); this.last = this.t0;
            this.bad = 0; this.slow = 0; this.t1 = performance.now(); this.lastDraw = 0; this.mood = 'idle'; this.mt = 0; this.ms = 0; this.K = 0; this.talk = 0; this.raf = 0; this.S = {}; this.bt = -1; this.nb = 2; this.dbl = 0; this.earT = [3, 6]; this.q = 1; this.ftA = 0; this.ftN = 0; this.mo = 0;
            this.lk = { x: 0, y: 0, tx: 0, ty: 0, until: 0, wt: 0 }; this.stopAt = 0; this.cw = 0; this.ch = 0;
            /* the size is read only when it changes (no layout read in every frame) */
            try { this.ro = new ResizeObserver((es) => { const r = es[es.length - 1].contentRect; this.cw = r.width; this.ch = r.height; }); this.ro.observe(this.cv); } catch (e) { this.ro = null; }
            this.tier = tier(); if (this.tier === 'lite') return; if (this.tier === 'mid') this.q = .72;
            let gl = null; try { gl = this.cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) { }
            if (!gl) return;
            this.cv.addEventListener('webglcontextlost', (e) => { try { e.preventDefault(); } catch (x) { } this.dead(); }, false);
            /* The 3D picture is a big shader. A browser that builds it on the main thread (old school panels, weak tablets) can freeze
               the whole page for many seconds or crash its graphics, which shows as a black and white flicker. So the shader is built in the
               background (KHR_parallel_shader_compile) and used only when it is ready in time; without that ability, the emoji friend is used. */
            const ext = gl.getExtension('KHR_parallel_shader_compile'); if (!ext && this.tier !== 'full') return;
            const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
            const v = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, BFS);
            const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
            this.gl = gl; this.pending = true; const t0 = performance.now();
            const poll = () => {
                if (this.gone || gl.isContextLost()) return;
                let done = false; try { done = ext ? gl.getProgramParameter(pr, ext.COMPLETION_STATUS_KHR) : true; } catch (e) { }
                if (!done) { if (performance.now() - t0 > 6000) { this.pending = false; this.dead(true); return; } setTimeout(poll, 80); return; }
                this.pending = false;
                if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { try { console.warn('buddy shader', gl.getProgramInfoLog(pr)); } catch (e) { } this.dead(); return; }
                gl.useProgram(pr);
                const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
                const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
                this.u = {}; UN.forEach(n => this.u[n] = gl.getUniformLocation(pr, n)); this.ok = true;
                this.buf = new Uint8Array(512);
                try { const h = $('mg-bd'); if (h && EL && !this.cv.isConnected) { h.innerHTML = ''; this.mount(h); } } catch (e) { }
            };
            setTimeout(poll, 60);
        }
        mount(h) { h.appendChild(this.cv); this.loop(); }
        /* the picture cannot go on (slow screen or lost graphics): swap it for the plain emoji friend, the game goes on */
        dead(remember_) {
            this.ok = false; this.gone = true; cancelAnimationFrame(this.raf); this.raf = 0;
            try { this.cv.remove(); } catch (e) { }
            const bd = $('mg-bd'); if (bd && !$('mg-emo')) bd.innerHTML = '<span class="mg-emo" id="mg-emo">' + F().e + '</span>';
            if (remember_) remember('lite');
            try { if (EL) { EL.classList.add('mg-lite'); D.documentElement.classList.add('mg-lite-lock'); syncLite(); } } catch (e) { }
        }
        set(m, ms) { this.mood = m; this.ms = performance.now(); this.mt = ms ? performance.now() + ms : 0; }
        /* the eyes and the head follow a point on the screen (your finger, or the balloon you tapped) */
        lookPt(x, y, ms) {
            const r = this.cv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .35;
            this.lk.tx = clamp((x - cx) / (innerWidth * .5), -1, 1); this.lk.ty = clamp((cy - y) / (innerHeight * .5), -1, 1); this.lk.until = performance.now() + (ms || 2600);
        }
        lookEl(el, ms) { try { const r = el.getBoundingClientRect(); this.lookPt(r.left + r.width / 2, r.top + r.height / 2, ms); } catch (e) { } }
        /* after a pause (tab hidden, game closed) every clock moves on by the pause: no jump, and the pause is not taken for a slow screen */
        shift(d) { if (!(d > 0)) return; this.t0 += d; if (this.ms) this.ms += d; if (this.mt) this.mt += d; if (this.lk.until) this.lk.until += d; }
        loop() {
            if (!this.ok || this.raf || D.hidden) return;
            const n0 = performance.now(); if (this.stopAt) { this.shift(n0 - this.stopAt); this.stopAt = 0; }
            this.last = this.t1 = n0;
            const f = (now) => {
                this.raf = 0; if (!this.cv.isConnected || !this.ok) return;
                if (D.hidden) { this.stopAt = now; return; }
                /* a stall of a second or more is a pause, not a move to play at once (slow frames still count for the safety net below) */
                if (now - this.t1 > 1000) this.shift(now - this.t1 - 16);
                if (this.q >= 1 || now - this.lastDraw >= 30) { this.lastDraw = now; this.frame(now); }
                if (this.ok) this.raf = requestAnimationFrame(f);
            };
            this.raf = requestAnimationFrame(f);
        }
        level(t) {
            if (this.talk === 2 && AU.an) { AU.an.getByteTimeDomainData(this.buf); let s = 0; for (let i = 0; i < this.buf.length; i++) { const x = (this.buf[i] - 128) / 128; s += x * x; } return Math.min(1, Math.sqrt(s / this.buf.length) * 5.5); }
            if (this.talk === 1) return Math.max(0, .45 + .45 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1));
            return 0;
        }
        /* a spring that overshoots a little and settles: this is what makes the moves look alive */
        sp(n, tg, k, c, dt) { const s = this.S[n] || (this.S[n] = { x: tg, v: 0 }); s.v += ((tg - s.x) * k - s.v * c) * dt; s.x += s.v * dt; return s.x; }
        frame(now) {
            const gl = this.gl, dt = clamp((now - this.last) / 1000 || .016, .004, .04), t = (now - this.t0) / 1000; this.last = now;
            /* keep it smooth on slow phones: lower the picture size a little when frames take too long */
            const raw = Math.min(.6, (now - this.t1) / 1000 || .016); this.t1 = now; this.ftA += raw; this.ftN++;
            /* a frame that takes a quarter of a second, three times in a row, means the graphics cannot keep up: stop the 3D picture at once */
            if (raw > .25) { if (++this.slow >= 3) { this.dead(true); return; } } else this.slow = 0;
            if (this.ftN >= 20) { const a = this.ftA / this.ftN; if (a > .034 && this.q > .42) { this.q *= .78; this.bad = 0; } else if (a > .045) { if (++this.bad >= 2) { this.dead(true); return; } } else { this.bad = 0; if (a < .021 && this.q < 1) this.q = Math.min(1, this.q * 1.06); } this.ftA = 0; this.ftN = 0; }
            if (!this.ro || !this.cw) { const r = this.cv.getBoundingClientRect(); this.cw = r.width; this.ch = r.height; }
            const dpr = Math.max(1, Math.min(2, devicePixelRatio || 1)) * this.q;
            const w = Math.max(60, Math.round(this.cw * dpr)), h = Math.max(60, Math.round(this.ch * dpr)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
            if (this.mt && now > this.mt) { this.mt = 0; this.mood = 'idle'; this.ms = now; }
            const m = this.mood, s = (now - this.ms) / 1000, M = REDUCED ? .35 : 1, lv = this.level(t), talk = this.talk ? 1 : 0, sn = Math.sin, PI = Math.PI;
            /* where the eyes look */
            const L = this.lk; if (now > L.until) { if (t > L.wt) { L.wt = t + 2.2 + Math.random() * 2.5; L.tx = (Math.random() - .5) * .7; L.ty = (Math.random() - .3) * .35; } }
            L.x += (L.tx - L.x) * Math.min(1, dt * 7); L.y += (L.ty - L.y) * Math.min(1, dt * 7);
            const br = sn(t * (talk ? 2.6 : 1.9)) * .5 + .5;
            let T = { ju: 0, sq: 0, ya: sn(t * .55) * .13 + L.x * .12, ti: sn(t * .8) * .03, ln: 0, ht: sn(t * .7) * .05, hy: L.x * .5, hn: -L.y * .24,
                hl: [-.43, -.56, .1 + .01 * sn(t * 1.3)], hr: [.43, -.56, .1 + .01 * sn(t * 1.3 + 1)], lkx: L.x, lky: L.y, ha: 0, sad: 0, brl: 0, brr: 0, ba: 0, mo: 0, sm: .4, ch: 0, el: 0, er: 0 };
            const cam = () => { T.lkx = 0; T.lky = .05; T.hy = 0; T.hn = -.04; };
            if (m === 'happy') {
                const u = s % 1.25; let ju = 0, sq = 0;
                if (u < .14) sq = .15 * sn(u / .14 * PI / 2); else if (u < .66) { const k = (u - .14) / .52; ju = .36 * 4 * k * (1 - k); sq = -.09 * sn(k * PI); } else if (u < .9) { const k = (u - .66) / .24; sq = .13 * sn(k * PI); }
                T.ju = ju; T.sq = sq; cam(); T.hn = -.14; T.ln = -.06; T.ya = sn(s * 5) * .3;
                const fl = .04 * sn(s * 17); T.hl = [-.55, .6 + fl, .2]; T.hr = [.55, .6 - fl, .2];
                T.ha = 1; T.mo = .5 + .25 * sn(s * 13); T.sm = 1; T.brl = T.brr = .8; T.ch = 1; T.el = T.er = .7;
            } else if (m === 'clap') {
                const c = Math.abs(sn(s * 10)); cam(); T.ju = .05 * c; T.hl = [-(.04 + .14 * c), -.03, .5]; T.hr = [.04 + .14 * c, -.03, .5]; T.ya = sn(s * 3) * .2;
                T.ha = .9; T.mo = .45; T.sm = 1; T.brl = T.brr = .6; T.ch = 1; T.el = T.er = .4; T.ln = .06;
            } else if (m === 'dance') {
                const b = sn(t * 6); T.ju = Math.abs(b) * .13; T.sq = (1 - Math.abs(b)) * .04; T.ya = sn(t * 3) * .7; T.ti = b * .14; T.ht = b * .14; T.hn = sn(t * 12) * .05 - .06; T.hy = sn(t * 3) * .3;
                T.hl = [-.5, .1 + .5 * b, .14]; T.hr = [.5, .1 - .5 * b, .14]; T.lkx = 0; T.lky = .1;
                T.ha = .9; T.mo = .4 + .15 * sn(t * 9); T.sm = 1; T.brl = T.brr = .5; T.ch = 1; T.el = b * .5; T.er = -b * .5;
            } else if (m === 'sad') {
                const sk = Math.exp(-s * 2.4) * sn(s * 15); T.hy = sk * .42; T.sq = .05; T.ln = .1; T.hn = .22; T.ht = .05; T.lkx = sk * .6; T.lky = -.55;
                T.hl = [-.4, -.62, .06]; T.hr = [.4, -.62, .06]; T.sad = 1; T.ba = -1; T.brl = T.brr = .4; T.sm = -.85; T.mo = .12; T.el = T.er = -.9;
            } else if (m === 'think') {
                T.ht = .22; T.hn = -.06; T.hy = -.1; T.lkx = -.75; T.lky = .85; T.ln = .03; T.ya = -.12;
                T.hr = [.13 + .006 * sn(s * 9), .0 + .008 * sn(s * 11), .5]; T.hl = [-.3, -.42, .26];
                T.brl = .7; T.brr = -.1; T.ba = .25; T.sm = .05; T.mo = .06 + .03 * sn(s * 3); T.el = .3; T.er = 0;
            } else if (m === 'wave') {
                T.hr = [.54 + .13 * sn(t * 13), .5, .1]; T.ht = .1; T.ya = .15; cam(); T.ju = .01 * Math.abs(sn(t * 6)); T.ha = .25; T.mo = .3; T.sm = 1; T.brl = T.brr = .3; T.ch = .6;
            } else if (m === 'boing') {
                const e = Math.exp(-s * 3.2); T.ju = .08 * Math.abs(sn(s * 9)) * e; T.ya = sn(s * 14) * .1 * e; cam(); T.hl = [-.34, .12, .46]; T.hr = [.34, .12, .46];
                T.ha = .95; T.mo = .5 + .2 * sn(s * 20); T.sm = 1; T.ch = 1; T.brl = T.brr = .5; T.el = T.er = .5;
            }
            /* talking: the mouth follows the voice, small nods and one paw talks with the words */
            if (talk) {
                const g = Math.max(0, sn(t * 1.25)); if (m === 'idle') { T.hr = [.37 + .06 * g, -.22 + .26 * g, .34 + .06 * g]; T.hl = [-.43, -.56 + .03 * g, .1]; T.hn += .05 * sn(t * 5.2) * lv; T.ln += .03 * lv; T.ju += .006 * lv; T.sm = .5; }
                T.brl += lv * .35; T.brr += lv * .35;
                T.mo = Math.max(T.mo, Math.min(1, lv * 1.05 + .05)); T.sm = Math.min(T.sm, .6 - .35 * lv);
            }
            /* blink (sometimes twice), ear flicks */
            if (this.bt < 0 && t > this.nb) { this.bt = t; this.nb = t + 2 + Math.random() * 3.2; this.dbl = Math.random() < .22 ? 1 : 0; }
            let bl = 0; if (this.bt >= 0) { const x = (t - this.bt) / .15; bl = x < 1 ? sn(x * PI) : 0; if (x >= 1) { if (this.dbl) { this.dbl = 0; this.bt = t + .02; } else this.bt = -1; } }
            for (let i = 0; i < 2; i++) if (t > this.earT[i]) { this.earT[i] = t + 3 + Math.random() * 6; (this.S['e' + i] || (this.S['e' + i] = { x: 0, v: 0 })).v += 9 + Math.random() * 5; }
            /* springs */
            const B = (n, k, c) => this.sp(n, T[n] * M, k, c, dt), Bx = (n, v, k, c) => this.sp(n, v * M, k, c, dt);
            const o = {
                ju: T.ju * M, sq: m === 'boing' ? (.17 * Math.exp(-s * 4.2) * Math.cos(s * 23)) * M : T.sq * M,
                ya: B('ya', 90, 12), ti: B('ti', 90, 12), ln: B('ln', 90, 12), ht: B('ht', 110, 13), hy: B('hy', 130, 15), hn: B('hn', 130, 15),
                ha: B('ha', 160, 22), sad: B('sad', 130, 18), brl: B('brl', 200, 22), brr: B('brr', 200, 22), ba: B('ba', 180, 22), sm: B('sm', 160, 20), ch: B('ch', 80, 14)
            };
            const hl = T.hl.map((v, i) => this.sp('hl' + i, v, 95, 10.5, dt)), hr = T.hr.map((v, i) => this.sp('hr' + i, v, 95, 10.5, dt));
            const lkx = this.sp('lkx', T.lkx, 280, 30, dt), lky = this.sp('lky', T.lky, 280, 30, dt);
            this.mo += (T.mo * M - this.mo) * Math.min(1, dt * 26);
            const e0 = this.sp('e0', T.el * .5, 150, 7, dt), e1 = this.sp('e1', T.er * .5, 150, 7, dt);
            const u = this.u; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t); gl.uniform1f(u.JU, o.ju); gl.uniform1f(u.SQ, clamp(o.sq, -.2, .25)); gl.uniform1f(u.YA, o.ya); gl.uniform1f(u.TI, o.ti); gl.uniform1f(u.LN, o.ln); gl.uniform1f(u.HT, o.ht); gl.uniform1f(u.HY, o.hy); gl.uniform1f(u.HN, o.hn);
            gl.uniform1f(u.BL, bl); gl.uniform1f(u.HA, clamp(o.ha, 0, 1)); gl.uniform1f(u.SAD, clamp(o.sad, 0, 1)); gl.uniform1f(u.BRL, clamp(o.brl, -1, 1.2)); gl.uniform1f(u.BRR, clamp(o.brr, -1, 1.2)); gl.uniform1f(u.BA, clamp(o.ba, -1, 1));
            gl.uniform1f(u.MO, clamp(this.mo, 0, 1)); gl.uniform1f(u.SM, clamp(o.sm, -1, 1)); gl.uniform1f(u.CH, clamp(o.ch, 0, 1)); gl.uniform1f(u.BR, br); gl.uniform1f(u.K, this.K);
            gl.uniform2f(u.EAR, e0, e1); gl.uniform2f(u.LK, clamp(lkx, -1, 1), clamp(lky, -1, 1)); gl.uniform3f(u.HL, hl[0], hl[1], hl[2]); gl.uniform3f(u.HR, hr[0], hr[1], hr[2]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        stop() { if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } if (!this.stopAt) this.stopAt = performance.now(); }
    }
    let BD = null;
    const mood = (m, ms) => { if (BD && BD.ok) BD.set(m, ms); else { const e = $('mg-emo'); if (e) { e.className = 'mg-emo ' + m; clearTimeout(e._t); e._t = setTimeout(() => e.className = 'mg-emo', ms || 900); } } };

    /* ===================== THE FRIEND'S VOICE ===================== */
    /* the calm "Sage" AI voice (one request per sentence, kept on the device), else the phone's own voice */
    const VC = new Map(), VP = new Map(), AB = new Map(); let VT = 0, SRC = null, SPK = false, BT = 0, NUDGE = 0;
    async function ttsNet(text, fr) {
        /* Heart voice: the recorded clips (hv-js.js), joined into one sound */
        if (window.LRHV) { try { const l = await window.LRHV.bufs(text); if (l) return new Blob(l, { type: 'audio/mpeg' }); } catch (e) { } return null; }
        if (!aiOk() || typeof lrAIFetch !== 'function') return null;
        for (const [model, voice] of [['gpt-4o-mini-tts', 'coral'], ['tts-1', 'coral']]) {
            try {
                const body = { model, voice, input: text, response_format: 'mp3' };
                if (model === 'gpt-4o-mini-tts') body.instructions = SERENE; else body.speed = .92;
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiK() }, body: JSON.stringify(body) });
                if (r.ok) { const ab = await r.arrayBuffer(); if (ab.byteLength > 400) return new Blob([ab], { type: 'audio/mpeg' }); }
            } catch (e) { }
        }
        return null;
    }
    function ttsBlob(text) {
        const f = fid(), key = 'mgh_' + text;
        if (VC.has(key)) return Promise.resolve(VC.get(key));
        if (VP.has(key)) return VP.get(key);
        const p = (async () => {
            try { const x = typeof lrIDB !== 'undefined' && lrIDB && await lrIDB.get(key); if (x && x.size) return x; } catch (e) { }
            const b = await ttsNet(text, FR[f]); if (b) { try { typeof lrIDB !== 'undefined' && lrIDB && lrIDB.set(key, b); } catch (e) { } } return b;
        })();
        VP.set(key, p); p.then(b => { VP.delete(key); if (b) { VC.set(key, b); if (VC.size > 300) VC.delete(VC.keys().next().value); } });
        return p;
    }
    let VOICES = [];
    function loadVoices() { try { VOICES = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { } }
    try { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { }
    function sysVoice(text, tok) {
        return new Promise(res => {
            try {
                if (!VOICES.length) loadVoices(); const fr = F();
                const u = new SpeechSynthesisUtterance(text), v = fr.K === 1 ? (VOICES.find(v => /daniel|alex|fred|aaron|guy|david|male/i.test(v.name)) || VOICES[0]) : (VOICES.find(v => /samantha|karen|aria|jenny|libby|google us english|zira|moira|tessa|female/i.test(v.name)) || VOICES[0]);
                if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = fr.rate; u.pitch = fr.pitch;
                u.onstart = () => { if (tok === VT && BD) BD.talk = 1; };
                u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, (text.split(' ').length * 520 + 1800));
            } catch (e) { res(); }
        });
    }
    async function playBlob(b, tok) {
        const c = actx(); if (!c) return false;
        let buf = AB.get(b);
        if (!buf) { try { const ab = await b.arrayBuffer(); buf = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej)); AB.set(b, buf); if (AB.size > 120) AB.delete(AB.keys().next().value); } catch (e) { return false; } }
        if (tok !== VT) return true;
        if (c.state !== 'running') { try { await Promise.race([c.resume(), sleep(600)]); } catch (e) { } }
        if (c.state !== 'running') return false;
        return new Promise(res => {
            const s = c.createBufferSource(); s.buffer = buf; s.connect(AU.voice); SRC = s; if (BD) BD.talk = 2;
            let done = false; const fin = () => { if (done) return; done = true; res(true); };
            s.onended = fin; s.start(); setTimeout(fin, buf.duration * 1000 + 600);
        });
    }
    function bubble(text) { const b = $('mg-bub'); if (!b) return; b.textContent = text; b.classList.add('on'); clearTimeout(BT); BT = setTimeout(() => b.classList.remove('on'), Math.max(2400, text.length * 75)); }
    async function say(text, o) {
        o = o || {}; if (!EL) return; bubble(text); const tok = ++VT; stopVoice(true);
        if (!on('voice') || D.hidden) { if (BD) { BD.talk = 1; setTimeout(() => { if (tok === VT && BD) BD.talk = 0; }, Math.min(2500, 300 + text.length * 40)); } return; }
        SPK = true; duck(1);
        try {
            const b = await Promise.race([ttsBlob(text), sleep(o.wait || 1700).then(() => null)]);
            if (tok !== VT || !EL) return;
            let ok = false; if (b) ok = await playBlob(b, tok);
            if (!ok && tok === VT) await sysVoice(text, tok);
        } finally { if (tok === VT) { SPK = false; duck(0); if (BD) BD.talk = 0; } }
    }
    function stopVoice(keepTok) { if (!keepTok) VT++; try { if (SRC) SRC.stop(); } catch (e) { } SRC = null; try { speechSynthesis.cancel(); } catch (e) { } if (BD) BD.talk = 0; }
    function hush() { stopVoice(); SPK = false; duck(0); }
    /* fetch the most used sentences in the background so later they play at once */
    let WARM = 0;
    async function warm() {
        const my = ++WARM, f = fid(); if (!aiOk() && !window.LRHV) return;
        const list = [F().intro].concat(F().catch, L.ok, L.no, L.start, L.combo3, L.combo5, L.combo8, L.nudge, L.tap, L.wise, L.joke, L.hurry, L.timeup, L.e3, L.e2, L.e1, L.e0, L.sticker, L.best);
        for (const t of list) { if (my !== WARM || !EL || fid() !== f) return; await ttsBlob(t); await sleep(250); }
    }

    /* ===================== SCREEN ===================== */
    let EL = null, G = null, RET = null, closedAt = 0, TMR = 0, OLD = null;
    /* the tab or the app goes to the background: the friend, the race clock, the music and the voice all wait, and go on when the child comes back */
    const VIS = { music: false, tmr: false };
    function onVis() {
        if (!EL) return;
        if (D.hidden) {
            if (BD) BD.stop();
            if (TMR) { clearInterval(TMR); TMR = 0; VIS.tmr = true; }
            if (AU.playing) VIS.music = true;
            musicStop(); hush();
            if (AU.ctx && AU.ctx.state === 'running') try { AU.ctx.suspend().catch(() => { }); } catch (e) { }
        } else {
            if (AU.ctx && AU.ctx.state !== 'running') try { AU.ctx.resume().catch(() => { }); } catch (e) { }
            if (BD && BD.ok && BD.cv.isConnected) BD.loop();
            if (VIS.tmr && !TMR && G && G.mode === 'time' && G.left > 0) TMR = setInterval(tickTime, 1000);
            if (VIS.music && on('music')) musicStart(AU.bpm, AU.tr);
            VIS.tmr = false; VIS.music = false;
        }
    }
    /* press feedback: a small, quick squeeze on the balloons and the big buttons (transform and opacity only) */
    function feel() {
        if (D.getElementById('mg-feel')) return;
        const st = D.createElement('style'); st.id = 'mg-feel';
        const P = ['mg-lv', 'mg-btn', 'mg-tbb', 'mg-sg', 'mg-op', 'mg-fr', 'mg-ty', 'mg-tool', 'mg-chip', 'mg-ib'].map(c => 'html #mg .' + c);
        st.textContent = P.join(', ') + ' { transition: transform .16s cubic-bezier(.2, .8, .2, 1), opacity .15s ease; touch-action: manipulation; }' +
            P.map(x => x + ':active').join(', ') + ' { transition-duration: .08s; }' +
            'html #mg .mg-sg:active, html #mg .mg-op:active, html #mg .mg-fr:active, html #mg .mg-ty:active, html #mg .mg-chip:active, html #mg .mg-tool:active:not(:disabled) { transform: scale(.96); }' +
            'html #mg .mg-sg.on:active, html #mg .mg-op.on:active, html #mg .mg-fr.on:active { transform: translateY(-2px) scale(.96); }' +
            'html #mg .mg-lv:active, html #mg .mg-btn:active { transform: translateY(4px) scale(.96); }' +
            'html #mg .mg-tbb:active, html #mg .mg-ib:active { transform: translateY(3px) scale(.96); }' +
            'html #mg .mg-bb { transition: scale .14s cubic-bezier(.2, .8, .2, 1); }' +
            'html #mg .mg-b:active .mg-bb { scale: .95; transition-duration: .07s; }' +
            /* never "transition: all" */
            'html #mg .mg-combo { transition: opacity .25s, transform .25s; }' +
            'html #mg .mg-sun { transition: top .8s, width .8s, height .8s, box-shadow .8s; }' +
            '@media (hover: none) { html #mg .mg-b:hover .mg-bb { filter: none; } }' +
            '@media (prefers-reduced-motion: reduce) { ' + P.map(x => x + ':active').join(', ') + ', html #mg .mg-b:active .mg-bb { transform: none !important; scale: none !important; opacity: .8; } }';
        D.head.appendChild(st);
    }
    const SET = {
        mode: LS.get('mg_mode', 'solo'), ops: (LS.get('mg_ops', 'add,sub') || 'add').split(',').filter(o => SG[o]), types: (LS.get('mg_types', Object.keys(TYPES).join(',')) || 'sums').split(',').filter(t => TYPES[t]),
        tA: LS.get('mg_tA', 'Boys'), tB: LS.get('mg_tB', 'Girls'), turns: +LS.get('mg_turns', '5') || 5
    };
    if (!SET.ops.length) SET.ops = ['add']; if (!SET.types.length) SET.types = ['sums']; if (!MODES.some(m => m[0] === SET.mode)) SET.mode = 'solo';
    function icon(n) {
        const P = { back: 'M15 5l-7 7 7 7', music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', nomusic: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM3 3l18 18', vol: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11', mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5', talk: 'M4 5h16v11H9l-5 4z', notalk: 'M4 5h16v11H9l-5 4zM3 3l18 18', ear: 'M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 10a2 2 0 0 1 4 0', half: 'M12 3v18M5 7h4M5 12h4M15 9l4 4M19 9l-4 4', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5', star: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.6 9.6l5.8-.8z', skip: 'M5 5l8 7-8 7zM15 5v14' };
        return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'star' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[n] + '"/></svg>';
    }
    /* smooth mode on the page: no blur, no glow filters, no drifting clouds, and the busy page behind the game is hidden */
    function syncLite() {
        const on = !!(EL && EL.classList.contains('mg-lite'));
        D.documentElement.classList.toggle('mg-lite-lock', on);
        const b = $('mg-lite'); if (b) b.setAttribute('aria-pressed', on);
    }
    function setLite(on) {
        if (!EL) return;
        EL.classList.toggle('mg-lite', !!on); syncLite();
    }
    /* a quiet check of the first seconds: if the screen is slow, the page gets lighter effects (the 3D friend keeps its own safety net) */
    function perfWatch() {
        if (EL && EL.classList.contains('mg-lite')) return;
        const my = EL; let n = 0, last = 0, bad = 0, sum = 0;
        const f = (t) => {
            if (!EL || EL !== my) return;
            if (D.hidden) { last = 0; requestAnimationFrame(f); return; }
            if (last) { const d = t - last; n++; sum += d; if (d > 48) bad++; } last = t;
            if (n < 110) { requestAnimationFrame(f); return; }
            if (sum / n > 40 || bad / n > .35) { setLite(true); remember('mid'); }
        };
        setTimeout(() => requestAnimationFrame(f), 2200);
    }
    function open() {
        if (OLD) { OLD.remove(); OLD = null; }
        if (EL) return;
        if (!D.getElementById('lf-font') && !D.getElementById('mg-font')) { const l = D.createElement('link'); l.id = 'mg-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap'; D.head.appendChild(l); }
        RET = D.activeElement; unlock();
        EL = D.createElement('div'); EL.id = 'mg'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'Math Sky Pop');
        EL.innerHTML = '<div class="mg-sky" id="mg-sky" data-sky="day" aria-hidden="true"><i class="mg-sun"></i><i class="mg-cl c1"></i><i class="mg-cl c2"></i><i class="mg-cl c3"></i><i class="mg-hill h1"></i><i class="mg-hill h2"></i><b class="mg-stars"></b></div>' +
            '<div class="mg-top"><button type="button" class="mg-ib" data-a="back" aria-label="Back">' + icon('back') + '</button><div class="mg-tt" id="mg-tt">Math Sky Pop</div>' +
            '<button type="button" class="mg-ib" data-a="music" id="mg-music" aria-pressed="' + on('music') + '" aria-label="Music on or off">' + icon(on('music') ? 'music' : 'nomusic') + '</button>' +
            '<button type="button" class="mg-ib" data-a="sfx" id="mg-sfx" aria-pressed="' + on('sfx') + '" aria-label="Sounds on or off">' + icon(on('sfx') ? 'vol' : 'mute') + '</button>' +
            '<button type="button" class="mg-ib" data-a="voice" id="mg-voice" aria-pressed="' + on('voice') + '" aria-label="Your friend talks: on or off">' + icon(on('voice') ? 'talk' : 'notalk') + '</button>' +
            '</div>' +
            '<div class="mg-main" id="mg-main"></div>' +
            '<div class="mg-pal" id="mg-pal"><div class="mg-bub" id="mg-bub" aria-hidden="true"></div><button type="button" class="mg-bd" id="mg-bd" data-a="buddy" aria-label="Tap your friend"></button></div>' +
            '<div class="mg-fx" id="mg-fx" aria-hidden="true"></div><div class="mg-sr" id="mg-sr" aria-live="polite"></div>';
        D.body.appendChild(EL); D.documentElement.classList.add('mg-lock');
        if (tier() !== 'full') EL.classList.add('mg-lite'); syncLite();
        if (!BD || (!BD.ok && !BD.pending && !EL.classList.contains('mg-lite') && !BD.cv.isConnected && BD.gl && BD.gl.isContextLost && BD.gl.isContextLost())) BD = new Buddy(); BD.K = F().K;
        if (BD.ok) BD.mount($('mg-bd')); else $('mg-bd').innerHTML = '<span class="mg-emo" id="mg-emo">' + F().e + '</span>';
        perfWatch();
        D.addEventListener('pointermove', onPtr, { passive: true }); EL.addEventListener('click', onClick); EL.addEventListener('input', onInput); D.addEventListener('keydown', onKey); addEventListener('popstate', onPop); D.addEventListener('visibilitychange', onVis);
        feel(); VIS.music = false; VIS.tmr = false;
        try { history.pushState({ mg: 1 }, ''); } catch (e) { }
        requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on'))); setTimeout(() => EL && EL.classList.add('on'), 60);
        home(true); setTimeout(warm, 2500);
    }
    function close() {
        if (!EL) return; stopGame(); hush(); musicStop(); WARM++; if (BD) BD.stop(); clearTimeout(BT);
        EL.classList.remove('on'); D.documentElement.classList.remove('mg-lock', 'mg-lite-lock'); D.removeEventListener('keydown', onKey); D.removeEventListener('pointermove', onPtr); removeEventListener('popstate', onPop); D.removeEventListener('visibilitychange', onVis);
        const el = EL; EL = null; OLD = el; setTimeout(() => { if (OLD === el) { el.remove(); OLD = null; } }, REDUCED ? 0 : 320);
        try { if (history.state && history.state.mg) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
        paintCard();
    }
    const sub = () => G || $('mg-book');
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; try { history.pushState({ mg: 1 }, ''); } catch (e) { } if (sub()) home(); else close(); }
    function onPtr(e) { if (BD && BD.lookPt) BD.lookPt(e.clientX, e.clientY, 2600); }
    function onKey(e) {
        if (!EL) return;
        if (e.key === 'Escape') { if (sub()) home(); else close(); return; }
        if (G && G.q && !G.lock && /^[1-8]$/.test(e.key)) { const b = EL.querySelectorAll('.mg-b:not(.gone)')[+e.key - 1]; if (b) b.click(); }
    }
    function sky(k) { const s = $('mg-sky'); if (s) s.dataset.sky = k; }
    function sr(t) { const s = $('mg-sr'); if (s) s.textContent = t; }
    const starRow = (n, cls) => '<span class="' + (cls || 'mg-lvs') + '">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '">' + icon('star') + '</i>').join('') + '</span>';

    /* ---------- HOME ---------- */
    function home(first) {
        stopGame(); sky('day'); EL.classList.add('athome'); place(false); const s = ST(); const m = $('mg-main'); if (!m) return;
        $('mg-tt').textContent = 'Math Sky Pop'; const md = SET.mode, d = s.daily;
        const lvT = (k) => {
            const st = md === 'daily' ? (d[k] === today() ? 3 : 0) : (s.best['s' + k] || 0);
            const sub2 = md === 'time' ? (s.ta[k] ? 'Best race: ' + s.ta[k] + ' XP' : 'No race yet') : md === 'surv' ? (s.sv[k] ? 'Best: ' + s.sv[k] + ' right' : 'Not played yet') : md === 'daily' ? (d[k] === today() ? 'Done today 👑' : 'Today\'s challenge is ready') : (s.best[k] ? 'Best: ' + s.best[k] + ' XP' : 'Not played yet');
            return '<button type="button" class="mg-lv" data-a="go" data-lv="' + k + '" style="--lc:' + ({ 10: '#3ddc84', 20: '#ff9f1c', 100: '#9b5de5' })[k] + '"><span class="mg-lvn">' + k + '</span><span class="mg-lvt"><b>' + LV[k].name + '</b><em>' + LV[k].nick + '</em>' + (md === 'daily' ? '' : starRow(st)) + '<small>' + sub2 + '</small></span></button>';
        };
        const tables = '<div class="mg-blk"><div class="mg-lab">Choose a times table</div><div class="mg-tbs">' + [2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => '<button type="button" class="mg-tbb" data-a="table" data-t="' + t + '"><b>×' + t + '</b>' + starRow(s.tb[t] || 0, 'mg-lvs sm') + '</button>').join('') + '<button type="button" class="mg-tbb mix" data-a="table" data-t="0"><b>Mix</b><small>2 to 10</small></button></div></div>';
        m.innerHTML = '<div class="mg-home">' +
            '<div class="mg-hero"><div class="mg-logo"><span style="--c:#ff5a5f">M</span><span style="--c:#ff9f1c">a</span><span style="--c:#ffd23f">t</span><span style="--c:#3ddc84">h</span> <span style="--c:#4d96ff">S</span><span style="--c:#9b5de5">k</span><span style="--c:#f15bb5">y</span> <span style="--c:#2ec4b6">P</span><span style="--c:#ff5a5f">o</span><span style="--c:#ff9f1c">p</span></div>' +
            '<p class="mg-sub">Find the hidden number and pop the right balloon!</p></div><div class="mg-hslot" id="mg-hslot"></div>' +
            '<div class="mg-blk"><div class="mg-lab">Your math friend</div><div class="mg-frs">' + Object.keys(FR).map(k => '<button type="button" class="mg-fr' + (fid() === k ? ' on' : '') + '" data-a="friend" data-f="' + k + '" aria-pressed="' + (fid() === k) + '"><span>' + FR[k].e + '</span><b>' + FR[k].name + '</b><small>the ' + FR[k].what + '</small></button>').join('') + '</div></div>' +
            '<div class="mg-blk"><div class="mg-lab">How do you want to play?</div><div class="mg-seg" role="radiogroup">' +
            MODES.map(x => '<button type="button" role="radio" aria-checked="' + (md === x[0]) + '" class="mg-sg' + (md === x[0] ? ' on' : '') + '" data-a="mode" data-m="' + x[0] + '"><span class="mg-sge">' + x[1] + '</span><b>' + x[2] + '</b><small>' + x[3] + '</small></button>').join('') + '</div>' +
            (md === 'team' ? '<div class="mg-team"><label class="mg-tn a"><span>👦</span><input id="mg-ta" maxlength="14" value="' + esc(SET.tA) + '" aria-label="Team one name"></label><span class="mg-vs">VS</span><label class="mg-tn b"><span>👧</span><input id="mg-tb" maxlength="14" value="' + esc(SET.tB) + '" aria-label="Team two name"></label>' +
                '<div class="mg-turns">Turns for each team: ' + [3, 5, 10].map(n => '<button type="button" class="mg-chip' + (SET.turns === n ? ' on' : '') + '" data-a="turns" data-n="' + n + '" aria-pressed="' + (SET.turns === n) + '">' + n + '</button>').join('') + '</div></div>' : '') +
            '</div>' +
            (md === 'tables' ? tables :
                (md === 'daily' ? '' : '<div class="mg-blk"><div class="mg-lab">Pick your signs</div><div class="mg-ops">' + Object.keys(SG).map(o => '<button type="button" class="mg-op' + (SET.ops.includes(o) ? ' on' : '') + '" data-a="op" data-o="' + o + '" aria-pressed="' + SET.ops.includes(o) + '"><b>' + SG[o] + '</b><small>' + OPN[o] + '</small></button>').join('') + '</div>' +
                    '<p class="mg-hint">Every puzzle uses only the signs you pick.</p><div class="mg-lab mt">Puzzle types</div><div class="mg-tys">' + Object.keys(TYPES).map(t => '<button type="button" class="mg-ty' + (SET.types.includes(t) ? ' on' : '') + (typeOk(t, SET.ops) ? '' : ' dim') + '" data-a="type" data-t="' + t + '" aria-pressed="' + SET.types.includes(t) + '"><span>' + TYPES[t].e + '</span>' + TYPES[t].n + (!typeOk(t, SET.ops) ? '<small>needs ' + (t === 'tens' ? '+' : '+ or −') + '</small>' : TYPES[t].lv.length < 3 ? '<small>' + TYPES[t].lv.map(x => 'to ' + x).join(', ') + '</small>' : '') + '</button>').join('') + '</div></div>') +
                '<div class="mg-blk"><div class="mg-lab">' + (md === 'daily' ? 'Today\'s challenge: pick a level' : 'Choose a level to start') + '</div><div class="mg-lvs3">' + lvT(10) + lvT(20) + lvT(100) + '</div></div>') +
            '<div class="mg-stats"><span>🧮 ' + s.solved + ' solved</span><span>🔥 Best streak ' + s.combo + '</span><button type="button" class="mg-chip" data-a="book">' + icon('book') + ' Stickers & badges ' + (s.stk.length + s.bdg.length) + '</button></div>' +
            '</div>';
        place(true); musicStart(112, 0); if (BD) { BD.K = F().K; }
        if (first) setTimeout(() => { mood('wave', 1800); say(F().intro); }, 500);
    }
    /* on the menu the friend stands under the title; in a game it moves to the corner */
    function place(h) { const t = h ? $('mg-hslot') : $('mg-pal'), b = $('mg-bd'), u = $('mg-bub'); if (!t || !b) return; if (b.parentNode !== t) { t.appendChild(u); t.appendChild(b); } }
    function book() {
        place(false); const s = ST(), m = $('mg-main');
        m.innerHTML = '<div class="mg-home" id="mg-book"><h2 class="mg-h2">My badges</h2><div class="mg-bdg">' +
            BADGES.map(b => { const got = s.bdg.includes(b[0]); return '<div class="mg-bg' + (got ? '' : ' off') + '"><span>' + (got ? b[1] : '🔒') + '</span><b>' + b[2] + '</b><small>' + b[3] + '</small></div>'; }).join('') + '</div>' +
            '<h2 class="mg-h2">My sticker book</h2><p class="mg-sub">Win a sticker every time you get 2 or 3 stars.</p><div class="mg-bookg">' +
            STICKERS.map(e => s.stk.includes(e) ? '<span class="mg-stk">' + e + '</span>' : '<span class="mg-stk off">?</span>').join('') + '</div><button type="button" class="mg-btn" data-a="home">Back</button></div>';
    }

    /* ---------- GAME ---------- */
    function stopGame() { clearInterval(TMR); TMR = 0; clearTimeout(NUDGE); G = null; }
    function start(lv, tb) {
        lv = +lv || 100; if (!LV[lv]) return; unlock(); EL.classList.remove('athome'); place(false);
        const md = SET.mode, team = md === 'team', time = md === 'time', surv = md === 'surv', tables = md === 'tables', daily = md === 'daily';
        G = { lv, ops: SET.ops.slice(), types: SET.types.slice(), mode: md, used: new Set(), q: null, i: 0, tries: 0, lock: false, n: LV[lv].n,
            total: team ? SET.turns * 2 : (time || surv ? 9999 : 10), tb: tables ? +tb || 0 : 0, bucket: tables ? 'tb' + (+tb || 0) : String(lv),
            teams: team ? [{ name: SET.tA || 'Boys', e: '👦', pts: 0, ok: 0, streak: 0, hint: 1 }, { name: SET.tB || 'Girls', e: '👧', pts: 0, ok: 0, streak: 0, hint: 1 }] : [{ name: 'You', pts: 0, ok: 0, streak: 0, hint: time ? 3 : 2 }],
            turn: 0, best: 0, right: 0, asked: 0, left: 60, hurried: false, hearts: 3 };
        if (tables) { G.n = 5; G.types = ['sums']; G.ops = ['mul', 'div']; }
        if (daily) { G.types = avail(lv); G.ops = lv === 10 ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div']; G.pre = dailySet(lv); }
        sky(tables ? 'dusk' : LV[lv].sky); musicStart((tables ? 122 : LV[lv].bpm) + (time ? 14 : 0), LV[lv].tr);
        const m = $('mg-main');
        m.innerHTML = '<div class="mg-game">' +
            '<div class="mg-hud"><div class="mg-prog" id="mg-prog"></div><div class="mg-score" id="mg-score"></div></div>' +
            (team ? '<div class="mg-tb2" id="mg-tbar"></div>' : '') + (time ? '<div class="mg-timer"><i id="mg-tbarf"></i></div>' : '') +
            '<div class="mg-qc" id="mg-qc"></div><div class="mg-combo" id="mg-combo"></div>' +
            '<div class="mg-field" id="mg-field"></div>' +
            '<div class="mg-tools"><button type="button" class="mg-tool" data-a="hint" id="mg-hint">' + icon('half') + '<span>50 : 50</span><b id="mg-hn"></b></button><button type="button" class="mg-tool" data-a="hear">' + icon('ear') + '<span>Hear it</span></button></div></div>';
        $('mg-tt').textContent = tables ? (G.tb ? 'Times table ×' + G.tb : 'Times tables mix') : LV[lv].name + (team ? ' 👦👧' : time ? ' ⏱️' : surv ? ' ❤️' : daily ? ' 📅' : '');
        mood('happy', 1200);
        say(team ? 'Boys and girls, get ready! ' + G.teams[0].name + ' go first!' : time ? 'You have sixty seconds. Pop as many as you can. Go!' : surv ? 'Survival! You have three hearts. How far can you go?' : tables ? (G.tb ? 'Let\'s practise the ' + G.tb + ' times table!' : 'Times tables mix! Let\'s go!') : daily ? 'Here is today\'s special challenge! Ten puzzles. Let\'s go!' : line('start'));
        if (time && !D.hidden) TMR = setInterval(tickTime, 1000); else if (time) VIS.tmr = true;
        const g = G; setTimeout(() => { if (G === g) next(); }, team ? 1500 : 1000);
    }
    function tickTime() {
        if (!G || G.mode !== 'time') return; G.left--;
        const f = $('mg-tbarf'); if (f) { f.style.width = (G.left / 60 * 100) + '%'; f.classList.toggle('low', G.left <= 10); }
        paintHud();
        if (G.left === 10 && !G.hurried) { G.hurried = true; say(line('hurry')); AU.bpm += 16; }
        if (G.left <= 10 && G.left > 0) sfx('tick');
        if (G.left <= 0) { clearInterval(TMR); TMR = 0; G.lock = true; say(line('timeup')); const g = G; setTimeout(() => { if (G === g) end(); }, 1500); }
    }
    const P = () => G.teams[G.mode === 'team' ? G.turn : 0];
    function paintHud() {
        if (!G) return; const p = P();
        const pr = $('mg-prog'); if (pr) pr.innerHTML = G.mode === 'time' ? '⏱️ <b>' + Math.max(0, G.left) + '</b>s' : G.mode === 'surv' ? '<span class="mg-hearts">' + [0, 1, 2].map(i => '<i class="' + (i < G.hearts ? 'on' : '') + '">❤️</i>').join('') + '</span> <b>' + G.right + '</b>' : (G.mode === 'team' ? 'Turn <b>' + Math.min(G.i, G.total) + '</b> / ' + G.total : 'Puzzle <b>' + Math.min(G.i, G.total) + '</b> / ' + G.total);
        const sc = $('mg-score'); if (sc) sc.innerHTML = G.mode === 'team' ? '' : '⭐ <b>' + p.pts + '</b>';
        const tb = $('mg-tbar'); if (tb) tb.innerHTML = G.teams.map((t, i) => '<div class="mg-tp ' + (i ? 'b' : 'a') + (i === G.turn ? ' on' : '') + '"><span>' + t.e + '</span><b>' + esc(t.name) + '</b><em>' + t.pts + '</em></div>').join('');
        const hn = $('mg-hn'); if (hn) hn.textContent = p.hint; const h = $('mg-hint'); if (h) h.disabled = !p.hint;
    }
    async function next() {
        if (!G || !EL) return;
        if (G.mode !== 'time' && G.mode !== 'surv' && G.i >= G.total) return end();
        if (G.mode === 'time' && G.left <= 0) return;
        if (G.mode === 'surv' && G.hearts <= 0) return end();
        G.i++; G.tries = 0; G.lock = true; clearTimeout(NUDGE);
        if (G.mode === 'surv') G.n = Math.min(8, LV[G.lv].n + Math.floor(G.right / 6));
        if (G.mode === 'team') {
            G.turn = (G.i - 1) % 2; paintHud();
            const t = P(), bn = D.createElement('div'); bn.className = 'mg-banner ' + (G.turn ? 'b' : 'a'); bn.innerHTML = '<span>' + t.e + '</span>' + esc(t.name) + '\'s turn!';
            $('mg-fx').appendChild(bn); sfx('whoosh'); if (G.i > 1) say(pick([t.name + ', your turn!', 'Go, ' + t.name + '!', t.name + ', show us your power!', 'Come on, ' + t.name + '!', 'All eyes on the ' + t.name + '!']));
            await sleep(REDUCED ? 300 : 1100); bn.remove(); if (!G) return;
        }
        const q = G.q = nextQ(); G.asked++;
        paintHud(); paintQ(q); if (BD && BD.lookEl) BD.lookEl($('mg-qc'), 3000);
        const f = $('mg-field'), cols = shuf(COLS), sg = /^[+−×÷<>=]$/.test(q.ans);
        f.innerHTML = q.opts.map((v, i) => '<button type="button" class="mg-b p-' + pick(PATS) + '" data-a="b" data-v="' + esc(v) + '" style="--c:' + cols[i % cols.length] + ';--d:' + (i * .08).toFixed(2) + 's;--bd:' + (2.4 + Math.random() * 1.6).toFixed(2) + 's;--bo:' + (-Math.random() * 2).toFixed(2) + 's;--rt:' + R(-6, 6) + 'deg" aria-label="Answer ' + esc(SAYSIGN[v] || v) + '"><span class="mg-bb"><span class="mg-bn' + (sg ? ' sg' : v.length > 2 ? ' sm' : '') + '">' + esc(v) + '</span></span><i class="mg-str"></i></button>').join('');
        f.classList.toggle('many', q.opts.length > 6);
        sr('New puzzle: ' + q.say);
        setTimeout(() => { if (G && G.q === q) G.lock = false; }, REDUCED ? 50 : 350);
        mood('think', 900);
        if (G.mode !== 'time' && G.mode !== 'daily' && G.i > 1 && G.i % 4 === 0) setTimeout(() => { if (G && G.q === q) say(line(Math.random() < .5 ? 'wise' : 'joke')); }, 400);
        if (G.mode !== 'time') NUDGE = setTimeout(() => { if (G && G.q === q && !G.lock) { say(line('nudge')); mood('wave', 1500); } }, 16000);
    }
    function paintQ(q) {
        const c = $('mg-qc'); if (!c) return;
        c.className = 'mg-qc k-' + q.kind; c.innerHTML = q.html + '<div class="mg-qh">' + esc(q.hint) + '</div>';
        void c.offsetWidth; c.classList.add('in');
    }
    function burst(el, col, n) {
        const fx = $('mg-fx'); if (!fx || REDUCED) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .35;
        for (let i = 0; i < (n || 14); i++) { const p = D.createElement('i'); p.className = 'mg-pt'; const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90; p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--x:' + (Math.cos(a) * d).toFixed(0) + 'px;--y:' + (Math.sin(a) * d).toFixed(0) + 'px;background:' + (Math.random() < .5 ? col : pick(COLS)); fx.appendChild(p); setTimeout(() => p.remove(), 800); }
    }
    function confetti(n) {
        const fx = $('mg-fx'); if (!fx || REDUCED) return;
        for (let i = 0; i < (n || 80); i++) { const p = D.createElement('i'); p.className = 'mg-cf'; p.style.cssText = 'left:' + (Math.random() * 100) + '%;background:' + pick(COLS) + ';--dl:' + (Math.random() * .8).toFixed(2) + 's;--du:' + (2 + Math.random() * 1.6).toFixed(2) + 's;--sx:' + R(-80, 80) + 'px;--r:' + R(0, 360) + 'deg'; fx.appendChild(p); setTimeout(() => p.remove(), 4600); }
    }
    function floatText(el, t) { const fx = $('mg-fx'); if (!fx) return; const r = el.getBoundingClientRect(), s = D.createElement('b'); s.className = 'mg-ft'; s.textContent = t; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + 10) + 'px'; fx.appendChild(s); setTimeout(() => s.remove(), 1100); }
    function fillHole(v, cls) { const hole = $('mg-qc') && $('mg-qc').querySelector('.mg-hole'); if (hole) { hole.textContent = v; hole.classList.add('fill'); if (cls) hole.classList.add(cls); } }
    function choose(btn) {
        if (!G || G.lock || !G.q || btn.classList.contains('gone')) return;
        const q = G.q, v = btn.dataset.v, right = q.ans === v, p = P(); clearTimeout(NUDGE); if (BD && BD.lookEl) BD.lookEl(btn, 1500);
        if (right) {
            G.lock = true; btn.classList.add('pop'); burst(btn, btn.style.getPropertyValue('--c')); sfx('pop'); setTimeout(() => sfx('ok'), 60);
            p.streak++; p.ok++; G.right++; G.best = Math.max(G.best, p.streak);
            const mult = p.streak >= 6 ? 3 : p.streak >= 3 ? 2 : 1, gain = (G.tries ? 5 : 10) * mult; p.pts += gain;
            floatText(btn, '+' + gain + (mult > 1 ? ' ×' + mult : '')); fillHole(v);
            const cb = $('mg-combo'); if (cb) { cb.innerHTML = p.streak >= 3 ? '🔥 ' + p.streak + ' in a row! <b>×' + mult + '</b>' : ''; cb.classList.toggle('on', p.streak >= 3); }
            let t = null; if (p.streak === 3) t = line('combo3'); else if (p.streak === 5) t = line('combo5'); else if (p.streak === 8 || (p.streak > 8 && p.streak % 5 === 0)) t = line('combo8');
            if (t) { sfx('combo'); if (p.streak >= 5) { confetti(30); mood('dance', 2600); } else mood('clap', 1500); } else mood('happy', 1200);
            if (G.mode === 'time') { if (t) say(t); else if (G.right % 3 === 0) say(okLine()); }
            else say(t || (G.mode === 'team' ? pick(['Point for the ' + p.name + '! ', 'Go ' + p.name + '! ', '', '']) + okLine() : okLine()));
            sr('Correct! ' + v);
            ST().solved++; paintHud();
            const g = G; setTimeout(() => { if (G === g) next(); }, G.mode === 'time' ? 650 : 1400);
        } else {
            G.tries++; p.streak = 0; btn.classList.add('gone', 'no'); sfx('no'); mood('sad', 1100); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
            const cb = $('mg-combo'); if (cb) cb.classList.remove('on');
            if (G.mode === 'time') { G.left = Math.max(1, G.left - 2); floatText(btn, '−2s'); paintHud(); return; }
            if (G.mode === 'surv' || G.tries >= 2) {
                G.lock = true; const ok = [...EL.querySelectorAll('.mg-b')].find(b => b.dataset.v === q.ans);
                if (ok) ok.classList.add('glow'); fillHole(q.ans, 'shown'); sr('The answer is ' + q.ans);
                if (G.mode === 'surv') { G.hearts--; sfx('heart'); paintHud(); say(line('heart', SAYSIGN[q.ans] || q.ans)); }
                else say(line('reveal', SAYSIGN[q.ans] || q.ans));
                setTimeout(() => { if (ok) { ok.classList.add('pop'); burst(ok, ok.style.getPropertyValue('--c'), 8); sfx('pop'); } }, 1500);
                const g = G; setTimeout(() => { if (G === g) next(); }, 2700);
            } else { say(line('no')); sr('Not this one. Try again.'); }
        }
    }
    function hint() {
        if (!G || G.lock || !G.q) return; const p = P(); if (!p.hint) return;
        const wrong = shuf([...EL.querySelectorAll('.mg-b:not(.gone)')].filter(b => b.dataset.v !== G.q.ans));
        const k = Math.floor((wrong.length + 1) / 2); if (!k) return;
        p.hint--; wrong.slice(0, k).forEach((b, i) => setTimeout(() => { b.classList.add('gone', 'fly'); }, i * 120)); sfx('whoosh'); mood('happy', 900); say(pick(['Poof! Some balloons flew away.', 'Magic! Fewer balloons now.', 'There you go, a little help!', 'Abracadabra! Now it\'s easier.'])); paintHud();
    }
    function badgesCheck(s) { const got = []; BADGES.forEach(b => { if (!s.bdg.includes(b[0]) && b[4](s)) { s.bdg.push(b[0]); got.push(b); } }); return got; }
    function end() {
        if (!G) return; clearInterval(TMR); TMR = 0; clearTimeout(NUDGE); const g = G; G = null; hush();
        const s = ST(); s.games++; const m = $('mg-main'); let html = '', speech = '';
        s.combo = Math.max(s.combo, g.best);
        if (g.mode === 'team') {
            const [A, B] = g.teams, win = A.pts === B.pts ? -1 : A.pts > B.pts ? 0 : 1; s.team++;
            html = '<div class="mg-end"><div class="mg-cup">🏆</div><h2 class="mg-h2">' + (win < 0 ? 'It\'s a tie!' : esc(g.teams[win].name) + ' win!') + '</h2>' +
                '<div class="mg-pod">' + g.teams.map((t, i) => '<div class="mg-pc ' + (i ? 'b' : 'a') + (i === win ? ' win' : '') + '"><span>' + t.e + '</span><b>' + esc(t.name) + '</b><em>' + t.pts + ' XP</em><small>' + t.ok + ' / ' + (g.total / 2) + ' right</small>' + (i === win ? '<i>👑</i>' : '') + '</div>').join('') + '</div>';
            speech = win < 0 ? 'It\'s a tie! Everyone is a winner! Great teamwork!' : 'The ' + g.teams[win].name + ' win! What a team! ' + g.teams[1 - win].name + ', you were super too. Let\'s play again!';
        } else {
            const p = g.teams[0], acc = g.asked ? g.right / (g.mode === 'time' || g.mode === 'surv' ? g.asked : g.total) : 0;
            const stars = g.mode === 'time' ? (p.pts >= 200 ? 3 : p.pts >= 110 ? 2 : p.pts >= 40 ? 1 : 0) : g.mode === 'surv' ? (g.right >= 25 ? 3 : g.right >= 12 ? 2 : g.right >= 5 ? 1 : 0) : (acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0);
            let isBest = false;
            if (g.mode === 'time') { isBest = p.pts > (s.ta[g.lv] || 0) && p.pts > 0; if (isBest) s.ta[g.lv] = p.pts; }
            else if (g.mode === 'surv') { isBest = g.right > (s.sv[g.lv] || 0) && g.right > 0; if (isBest) s.sv[g.lv] = g.right; }
            else if (g.mode === 'tables') { if (g.tb) s.tb[g.tb] = Math.max(s.tb[g.tb] || 0, stars); }
            else if (g.mode === 'daily') { if (s.daily[g.lv] !== today()) { s.daily[g.lv] = today(); s.daily.n = (s.daily.n || 0) + 1; } }
            else { isBest = p.pts > (s.best[g.lv] || 0) && p.pts > 0; if (isBest) s.best[g.lv] = p.pts; s.best['s' + g.lv] = Math.max(s.best['s' + g.lv] || 0, stars); }
            let stk = null; if (stars >= 2) { const free = STICKERS.filter(e => !s.stk.includes(e)); if (free.length) { stk = pick(free); s.stk.push(stk); } }
            const sv = g.mode === 'surv';
            html = '<div class="mg-end"><div class="mg-bigst">' + [1, 2, 3].map(i => '<i class="' + (i <= stars ? 'on' : '') + '" style="--i:' + i + '">' + icon('star') + '</i>').join('') + '</div>' +
                '<h2 class="mg-h2">' + (g.mode === 'daily' ? 'Challenge done! 👑' : stars === 3 ? 'Superstar!' : stars === 2 ? 'Great job!' : stars === 1 ? 'Good try!' : 'Keep going!') + '</h2>' +
                '<div class="mg-res"><span><b>' + p.pts + '</b>XP</span><span><b>' + g.right + (g.mode === 'time' || sv ? '' : '/' + g.total) + '</b>' + (g.mode === 'time' ? 'popped' : 'right') + '</span><span><b>' + g.best + '</b>best streak</span></div>' +
                (isBest ? '<div class="mg-new">New best!</div>' : '') + (stk ? '<div class="mg-gotstk"><span>' + stk + '</span>New sticker for your book!</div>' : '');
            speech = (g.mode === 'daily' ? 'Daily challenge complete! You earned a golden crown! ' : '') + line('e' + stars) + (isBest ? ' ' + line('best') : '') + (stk ? ' ' + line('sticker') : '');
        }
        const nb = badgesCheck(s);
        if (nb.length) { html += '<div class="mg-newb">' + nb.map(b => '<span><i>' + b[1] + '</i>New badge: ' + b[2] + '</span>').join('') + '</div>'; speech += ' And you got a new badge: ' + nb.map(b => b[2]).join(' and ') + '!'; }
        const pts = g.teams.reduce((a, t) => a + t.pts, 0); try { const u = U(); u.gamePts = (u.gamePts || 0) + Math.round(pts / 10); } catch (e) { }
        save();
        html += '<div class="mg-endb"><button type="button" class="mg-btn" data-a="again" data-lv="' + g.lv + '" data-t="' + (g.tb || 0) + '">Play again</button><button type="button" class="mg-btn ghost" data-a="home">Back to menu</button></div></div>';
        m.innerHTML = html; sfx('win'); confetti(g.mode === 'team' ? 120 : 70); mood('dance', 4000); setTimeout(() => say(speech), 500);
    }

    /* ---------- clicks ---------- */
    function onInput(e) { if (e.target.id === 'mg-ta') { SET.tA = e.target.value.trim() || 'Boys'; LS.set('mg_tA', SET.tA); } if (e.target.id === 'mg-tb') { SET.tB = e.target.value.trim() || 'Girls'; LS.set('mg_tB', SET.tB); } }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL) return; const a = b.dataset.a; unlock();
        if (a === 'b') return choose(b);
        if (a !== 'back' && a !== 'buddy') sfx('tap');
        if (a === 'back') { if (sub()) home(); else close(); }
        else if (a === 'music') { tog('music'); b.innerHTML = icon(on('music') ? 'music' : 'nomusic'); b.setAttribute('aria-pressed', on('music')); if (on('music')) musicStart(AU.bpm, AU.tr); else musicStop(); }
        else if (a === 'sfx') { tog('sfx'); b.innerHTML = icon(on('sfx') ? 'vol' : 'mute'); b.setAttribute('aria-pressed', on('sfx')); }
        else if (a === 'voice') { tog('voice'); b.innerHTML = icon(on('voice') ? 'talk' : 'notalk'); b.setAttribute('aria-pressed', on('voice')); if (!on('voice')) hush(); else say('Yay! I can talk again!'); }
        else if (a === 'friend') { LS.set('mg_friend', b.dataset.f); if (BD) BD.K = F().K; const em = $('mg-emo'); if (em) em.textContent = F().e; home(); mood('wave', 1800); say(F().intro); setTimeout(warm, 1500); }
        else if (a === 'buddy') { sfx('boing'); mood('boing', 1200); say(Math.random() < .5 ? line('tap') : line('joke')); }
        else if (a === 'mode') { SET.mode = b.dataset.m; LS.set('mg_mode', SET.mode); home(); }
        else if (a === 'turns') { SET.turns = +b.dataset.n; LS.set('mg_turns', SET.turns); home(); }
        else if (a === 'op') { const o = b.dataset.o, i = SET.ops.indexOf(o); if (i >= 0) { if (SET.ops.length > 1) SET.ops.splice(i, 1); else say('Pick at least one sign!'); } else SET.ops.push(o); LS.set('mg_ops', SET.ops.join(',')); home(); }
        else if (a === 'type') { const t = b.dataset.t, i = SET.types.indexOf(t); if (i >= 0) { if (SET.types.length > 1) SET.types.splice(i, 1); else say('Pick at least one puzzle type!'); } else SET.types.push(t); LS.set('mg_types', SET.types.join(',')); home(); }
        else if (a === 'go') start(b.dataset.lv);
        else if (a === 'table') start(100, b.dataset.t);
        else if (a === 'again') start(b.dataset.lv, b.dataset.t);
        else if (a === 'home') home();
        else if (a === 'book') book();
        else if (a === 'hint') hint();
        else if (a === 'hear') { if (G && G.q) say(G.q.say, { wait: 4000 }); }
    }

    function paintCard() { try { const el = D.getElementById('gm-mg-live'); if (el) { const s = ST(); el.textContent = s.solved ? s.solved + ' puzzles solved' : ''; } } catch (e) { } }
    setTimeout(paintCard, 1500);
    window.LRMG = { open, close, _t: { numQ, signQ, threeQ, seqQ, cmpQ, countQ, tensQ, eoQ, dblQ, tableQ, finish, nextQ: () => nextQ(), dailySet, seen, LV, TYPES, avail, set G(v) { G = v; }, get G() { return G; }, get BD() { return BD; } } };
})();
