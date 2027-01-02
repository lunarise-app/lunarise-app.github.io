/* ===== LunaRise Games 2.0: Math Sky Pop (id: math) =====
   A bright 3D sky. The puzzle floats as a glossy glass panel with the hidden number as a glowing "?" slot.
   Glossy latex balloons (clearcoat, strings with spring physics) rise in and sway in the wind, each with an answer printed on it.
   Pop the right one: it bursts into shards and confetti and its number flies into the slot. A wrong one wobbles and drifts away.
   The chosen plush friend (Bao the panda, Coco the bear, Kiki the koala) sits on a cloud and cheers, thinks and feels sad.
   Content, modes, levels, puzzle generators, 50:50, XP, stars, stickers, badges, spoken lines and saved progress
   come from the old game (js/mg-js.js, LRMG); the old game stays as the fallback when WebGL is missing. */
(function () {
    'use strict';
    if (window.G3G && window.G3G.math) return;
    const W = window, D = document;

    /* ===================== helpers (from the old game) ===================== */
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const U = () => { try { return W.state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { if (typeof W.pfSave === 'function') W.pfSave(); } catch (e) { } };
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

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
    const STICKERS = ['🦁', '🐯', '🐼', '🐨', '🦊', '🐸', '🐵', '🦄', '🐙', '🦋', '🐢', '🐬', '🦒', '🐘', '🦉', '🐧', '🦖', '🐳', '🦩', '🐝', '🐞', '🦔', '🐰', '🐶', '🐱', '🐹', '🦦', '🦜', '🐠', '🐲', '🦓', '🦘', '🐿️', '🦥', '🐊', '🦚', '🐌', '🦀', '🐡', '🦭'];
    const BADGES = [
        ['first', '🎈', 'First pop', 'Solve your first puzzle', s => s.solved >= 1], ['s100', '💯', '100 puzzles', 'Solve 100 puzzles', s => s.solved >= 100], ['s500', '🏅', '500 puzzles', 'Solve 500 puzzles', s => s.solved >= 500],
        ['fire', '🔥', 'On fire', '10 right in a row', s => s.combo >= 10], ['speed', '⚡', 'Speed star', '200 XP in a race', s => Object.values(s.ta).some(v => v >= 200)], ['surv', '❤️', 'Survivor', '20 right in Survival', s => Object.values(s.sv).some(v => v >= 20)],
        ['team', '🤝', 'Team player', 'Play Boys vs Girls', s => s.team >= 1], ['daily', '📅', 'Daily hero', 'Finish 3 daily challenges', s => (s.daily.n || 0) >= 3], ['tables', '✖️', 'Times master', '3 stars on 5 times tables', s => Object.values(s.tb).filter(v => v >= 3).length >= 5],
        ['stick', '📒', 'Collector', 'Collect 10 stickers', s => s.stk.length >= 10]
    ];

    /* ===================== THE FRIENDS (exact lines from the old game) ===================== */
    const FR = {
        bao: { name: 'Bao', what: 'panda', e: '🐼', K: 0, pitch: 1.05,
            intro: 'Hi, I\'m Bao the panda! Let\'s have a pan-tastic time with numbers!', catch: ['Pan-tastic!', 'Bamboo-tastic!', 'That\'s black-and-white brilliant!', 'Even my bamboo is clapping for you!', 'Panda power!'] },
        coco: { name: 'Coco', what: 'bear', e: '🐻', K: 1, pitch: 1.05,
            intro: 'Hey hey! I\'m Coco the bear. Ready for a beary fun game?', catch: ['Beary good!', 'Un-bear-lievable!', 'That\'s beary clever!', 'Big bear hug for you!', 'Roar-some!'] },
        kiki: { name: 'Kiki', what: 'koala', e: '🐨', K: 2, pitch: 1.05,
            intro: 'Hello hello! I\'m Kiki the koala. Let\'s climb the number tree together!', catch: ['Koala-ty work!', 'Eucalyp-tastic!', 'You\'re tree-mendous!', 'Koala-fied genius!', 'Hugs and high fives!'] }
    };
    const fid = () => { const f = LS.get('mg_friend', 'bao'); return FR[f] ? f : 'bao'; };
    const F = () => FR[fid()];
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

    /* ===================== SETTINGS + SAVED PROGRESS (same keys and save shape) ===================== */
    const on = (k) => LS.get('mg_' + k, '1') === '1';
    const tog = (k) => LS.set('mg_' + k, on(k) ? '0' : '1');
    function ST() {
        const u = U(); if (!u.mg || typeof u.mg !== 'object') u.mg = {}; const s = u.mg;
        s.best = s.best || {}; s.ta = s.ta || {}; s.sv = s.sv || {}; s.tb = s.tb || {}; s.daily = s.daily || {}; s.bdg = Array.isArray(s.bdg) ? s.bdg : [];
        s.stk = Array.isArray(s.stk) ? s.stk : []; s.solved = s.solved || 0; s.combo = s.combo || 0; s.games = s.games || 0; s.team = s.team || 0; return s;
    }
    const SET = {
        mode: LS.get('mg_mode', 'solo'), ops: (LS.get('mg_ops', 'add,sub') || 'add').split(',').filter(o => SG[o]), types: (LS.get('mg_types', Object.keys(TYPES).join(',')) || 'sums').split(',').filter(t => TYPES[t]),
        tA: LS.get('mg_tA', 'Boys'), tB: LS.get('mg_tB', 'Girls'), turns: +LS.get('mg_turns', '5') || 5
    };
    if (!SET.ops.length) SET.ops = ['add']; if (!SET.types.length) SET.types = ['sums']; if (!MODES.some(m => m[0] === SET.mode)) SET.mode = 'solo';

    /* ===================== PUZZLES (generators copied from the old game) ===================== */
    let G = null;
    const H = '<span class="mg-hole">?</span>', N = (v) => '<span class="mg-n">' + v + '</span>', O = (s) => '<span class="mg-o">' + s + '</span>', Wd = (s) => '<span class="mg-w">' + s + '</span>';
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
    function signQ(lv, ops) {
        if (!ops || ops.length < 2) return null;
        const e = eq(pick(ops), lv); if (!e) return null;
        const ok = ops.filter(o => sat(o, e.a, e.b, e.c)); if (ok.length !== 1) return null;
        return { kind: 'sign', e, ans: SG[e.op], opts: Object.keys(SG).filter(o => ops.includes(o)).map(o => SG[o]), key: 's' + e.a + '_' + e.b + '_' + e.c + ops.join(''), html: '<div class="mg-eq">' + N(e.a) + H + N(e.b) + O('=') + N(e.c) + '</div>', hint: 'Which sign is hiding?', say: e.a + ', what sign, ' + e.b + ', makes ' + e.c + '? Find the sign!' };
    }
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
        if (!ops.includes('add') || Math.random() < .45) { const n = R(3, lv === 10 ? 10 : 15); return { kind: 'count', n, ans: n, lo: 1, hi: LV[lv].max, key: 'n' + ob[0] + n, html: '<div class="mg-cnt"><span class="g">' + ob[2].repeat(n) + '</span></div><div class="mg-eq sm">' + Wd('How many?') + H + '</div>', hint: 'Count the ' + ob[1] + '!', say: 'How many ' + ob[1] + ' can you count?' }; }
        const a = R(1, lv === 10 ? 6 : 9), b = R(1, Math.min(9, (lv === 10 ? 10 : 18) - a));
        return { kind: 'count', a, b, ans: a + b, lo: 1, hi: LV[lv].max, key: 'g' + ob[0] + a + '_' + b, html: '<div class="mg-cnt"><span class="g">' + ob[2].repeat(a) + '</span><b>+</b><span class="g">' + ob[2].repeat(b) + '</span><b>=</b>' + H + '</div>', hint: 'Count them all together!', say: a + ' ' + (a === 1 ? ob[0] : ob[1]) + ' and ' + b + ' more. How many altogether?' };
    }
    function tensQ() {
        const t = R(1, 9), u = R(0, 9), c = t * 10 + u, r = Math.random(), pos = r < .6 ? 2 : r < .8 ? 0 : 1;
        const v = [t, u, c].map((x, i) => i === pos ? H : N(x));
        const vis = '<div class="mg-tens" aria-hidden="true">' + '<i class="rod"></i>'.repeat(t) + '<span class="cubes">' + '<i class="cube"></i>'.repeat(u) + '</span></div>';
        return { kind: 'tens', t, u, pos, ans: [t, u, c][pos], lo: pos === 0 ? 1 : 0, hi: pos === 2 ? 99 : 9, key: 'u' + t + '_' + u + '_' + pos,
            html: vis + '<div class="mg-eq sm">' + v[0] + Wd('tens') + O('+') + v[1] + Wd('ones') + O('=') + v[2] + '</div>', hint: 'Each tall stick is 10. Each little cube is 1.', say: [t, u, c].map((x, i) => i === pos ? 'what' : x).reduce((a, x, i) => a + x + ['  tens plus ', ' ones equals ', '?'][i], '') };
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
        return half ? { kind: 'dbl', half, x: 2 * x, ans: x, hi: max, key: 'b' + (2 * x), html: '<div class="mg-eq">' + Wd('Half of') + N(2 * x) + O('=') + H + '</div>', hint: 'Half means two equal parts.', say: 'What is half of ' + (2 * x) + '?' }
            : { kind: 'dbl', half, x, ans: 2 * x, hi: max, key: 'd' + x, html: '<div class="mg-eq">' + Wd('Double') + N(x) + O('=') + H + '</div>', hint: 'Double means two times.', say: 'What is double ' + x + '?' };
    }
    function tableQ(t) {
        const tt = t || R(2, 10), x = R(1, 10), f = R(0, 2);
        const e = f === 0 ? { op: 'mul', a: x, b: tt, c: x * tt } : f === 1 ? { op: 'mul', a: tt, b: x, c: x * tt } : { op: 'div', a: x * tt, b: tt, c: x };
        const pos = Math.random() < .6 ? 2 : (Math.random() < .5 ? 0 : 1);
        return eqQ(e, pos, 'T' + e.op + e.a + '_' + e.b + '_' + pos, 100);
    }
    function avail(lv) { return Object.keys(TYPES).filter(k => TYPES[k].lv.includes(lv)); }
    function typeOk(t, ops) { const has = (o) => ops.includes(o); if (t === 'seq') return has('add') || has('sub'); if (t === 'tens') return has('add'); return true; }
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
            S.clear(); G.used.forEach(k => S.add(k));
        }
        return finish(numQ(pick(G.ops), G.lv) || numQ(G.ops[0], G.lv) || numQ('add', G.lv));
    }
    function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function dailySet(lv) {
        const d = today(), seed = [...(d + '/' + lv)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
        const orig = Math.random; Math.random = seeded(seed); const out = [], used = new Set();
        try { for (let t = 0; out.length < 10 && t < 2000; t++) { const q = genOne(); if (!q || used.has(q.key)) continue; used.add(q.key); out.push(finish(q)); } } finally { Math.random = orig; }
        return out;
    }

    /* ===================== MUSIC + extra sounds (the old game's synth; G3.sfx for the rest) ===================== */
    const AU = { ctx: null, master: null, mus: null, sfx: null, noise: null, timer: 0, step: 0, next: 0, bpm: 120, tr: 0, playing: false };
    function actx() {
        try {
            if (!AU.ctx) {
                const C = W.AudioContext || W.webkitAudioContext; if (!C) return null;
                const c = AU.ctx = new C();
                AU.master = c.createGain(); AU.master.gain.value = 1; AU.master.connect(c.destination);
                AU.mus = c.createGain(); AU.mus.gain.value = 0; AU.mus.connect(AU.master);
                AU.sfx = c.createGain(); AU.sfx.gain.value = .5; AU.sfx.connect(AU.master);
                const b = c.createBuffer(1, c.sampleRate * .5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
            }
            if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { });
            return AU.ctx;
        } catch (e) { return null; }
    }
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
    const ROOTN = [-12, -15, -7, -5];
    const CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
    function schedStep(i, t) {
        const bar = Math.floor(i / 16) % 4, s = i % 16, tr = AU.tr, M = AU.mus, sp = 60 / AU.bpm / 4;
        const m = MEL[i % 64]; if (m != null) tone(t, hz(m + tr), sp * 1.8, G && G.lv === 100 ? 'sine' : 'triangle', .22, M);
        if (s === 0 || s === 6 || s === 8 || s === 14) tone(t, hz(ROOTN[bar] + tr), sp * 1.6, 'triangle', .3, M);
        if (s === 0 || s === 8) tone(t, 120, .16, 'sine', .45, M, 45);
        if (s === 4 || s === 12) noise(t, .09, .18, 1800, 'bandpass', M);
        if (s % 2 === 1) noise(t, .03, .06, 7000, 'highpass', M);
        if (s === 0) CH[bar].forEach(n => tone(t, hz(n + tr), sp * 7, 'sine', .05, M));
    }
    function musicTick() { const c = AU.ctx; if (!c || !AU.playing) return; while (AU.next < c.currentTime + .15) { schedStep(AU.step, AU.next); AU.step++; AU.next += 60 / AU.bpm / 4; } }
    function musicStart(bpm, tr) {
        AU.bpm = bpm || 116; AU.tr = tr || 0;
        if (!on('music') || G3.sfx.muted) return;
        if (D.hidden) { VIS.music = true; return; }
        const c = actx(); if (!c) return;
        if (!AU.playing) { AU.playing = true; AU.step = 0; AU.next = c.currentTime + .08; clearInterval(AU.timer); AU.timer = setInterval(musicTick, 30); }
        AU.mus.gain.cancelScheduledValues(c.currentTime); AU.mus.gain.setTargetAtTime(TALK.on ? .08 : .24, c.currentTime, .3);
    }
    function musicStop() { AU.playing = false; clearInterval(AU.timer); AU.timer = 0; if (AU.ctx && AU.mus) AU.mus.gain.setTargetAtTime(0, AU.ctx.currentTime, .05); }
    function duck(d) { if (AU.ctx && AU.mus && AU.playing) AU.mus.gain.setTargetAtTime(d ? .08 : .24, AU.ctx.currentTime, .15); }
    const XS = {
        combo(k) { const t = AU.ctx.currentTime;[0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(t + i * .05, hz(n + 12 + (k || 0)), .2, 'square', .12, AU.sfx)); },
        heart() { const t = AU.ctx.currentTime;[7, 4, 0, -5].forEach((n, i) => tone(t + i * .12, hz(n), .2, 'triangle', .25, AU.sfx)); },
        boing() { const t = AU.ctx.currentTime; tone(t, 200, .35, 'sine', .4, AU.sfx, 600); },
        chime() { const t = AU.ctx.currentTime;[0, 4, 7, 12].forEach((n, i) => tone(t + .02 + i * .07, hz(n + 12), .22, 'triangle', .3, AU.sfx)); },
        fanfare() { const t = AU.ctx.currentTime;[[0, 4, 7], [5, 9, 12], [7, 11, 14], [12, 16, 19, 24]].forEach((ch, i) => ch.forEach(n => tone(t + i * .18, hz(n + 12), i === 3 ? .9 : .2, 'triangle', .16, AU.sfx))); }
    };
    function sfx(k, arg) {
        if (G3.sfx.muted || D.hidden) return;
        if (XS[k]) { const c = actx(); if (!c) return; try { XS[k](arg); } catch (e) { } return; }
        try { G3.sfx[k] && G3.sfx[k](); } catch (e) { }
    }

    /* ===================== THE FRIEND'S VOICE ===================== */
    const TALK = { on: false, lv: 0 };
    let VT = 0, VOICES = [];
    function loadVoices() { try { VOICES = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { } }
    try { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { }
    function sysVoice(text, tok, done) {
        try {
            if (!W.speechSynthesis) { done(); return; }
            if (!VOICES.length) loadVoices(); const fr = F();
            const u = new SpeechSynthesisUtterance(text), v = fr.K === 1 ? (VOICES.find(v => /daniel|alex|fred|aaron|guy|david|male/i.test(v.name)) || VOICES[0]) : (VOICES.find(v => /samantha|karen|aria|jenny|libby|google us english|zira|moira|tessa|female/i.test(v.name)) || VOICES[0]);
            if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = .95; u.pitch = fr.pitch;
            u.onstart = () => { if (tok === VT) TALK.on = true; };
            u.onend = u.onerror = done; speechSynthesis.speak(u); setTimeout(done, text.split(' ').length * 520 + 1800);
        } catch (e) { done(); }
    }
    function say(text, o) {
        o = o || {}; if (!ROOT) return; bubble(text); stopVoice(); const tok = VT;
        if (!on('voice') || D.hidden) { TALK.on = true; setTimeout(() => { if (tok === VT) TALK.on = false; }, Math.min(2500, 300 + text.length * 40)); return; }
        duck(1);
        let fin = false, started = false, sys = false;
        const done = () => { if (fin) return; fin = true; if (tok === VT) { TALK.on = false; duck(0); } };
        const useSys = () => { if (sys || tok !== VT) return; sys = true; sysVoice(text, tok, done); };
        if (W.LRHV && typeof W.LRHV.speak === 'function') {
            let p; try { p = W.LRHV.speak(text, { start: () => { if (tok === VT) { started = true; TALK.on = true; } }, end: () => { if (!sys) done(); } }); } catch (e) { p = Promise.resolve(false); }
            const to = setTimeout(() => { if (tok === VT && !started && !fin) { try { W.LRHV.stop(); } catch (e) { } useSys(); } }, o.wait || 1800);
            Promise.resolve(p).then((ok) => { clearTimeout(to); if (tok !== VT) return; if (!ok && !started) useSys(); else if (!sys) done(); }, () => { clearTimeout(to); useSys(); });
        } else useSys();
    }
    function stopVoice() { VT++; try { W.LRHV && W.LRHV.stop && W.LRHV.stop(); } catch (e) { } try { W.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } TALK.on = false; }
    function hush() { stopVoice(); duck(0); }
    function warm() { try { if (W.LRHV && W.LRHV.pre) W.LRHV.pre([F().intro].concat(F().catch, L.start.slice(0, 4), L.ok.slice(0, 12), L.no.slice(0, 6), L.combo3)); } catch (e) { } }

    /* ===================== STATE ===================== */
    let ROOT = null, STG = null, SC = null, PH = 'home', TMR = 0, NUDGE = 0, BT = 0, closing = false, OPENING = false;
    const VIS = { music: false, tmr: false };
    const TIMERS = new Set();
    const later = (fn, ms) => { const h = setTimeout(() => { TIMERS.delete(h); fn(); }, ms); TIMERS.add(h); return h; };

    /* ===================== CSS ===================== */
    const CSS = `
@font-face{font-family:'Outfit';font-style:normal;font-weight:200 800;font-display:swap;src:url(/fonts/bri-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+2212,U+00D7,U+00F7}
@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:200 800;font-display:swap;src:url(/fonts/man-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+2212,U+00D7,U+00F7}
#g3-math{--g3a:#ff6b7a;--g3b:#e8405a;--g3c:#ffd23f;--ink:#111522;--ink2:#2b3a63;--ok:#2BD48F;--no:#FF3B4E;--gold:#FFC53D;background:#4fa8ff;font-family:'Plus Jakarta Sans',system-ui,Roboto,sans-serif}
#g3-math input{user-select:text;-webkit-user-select:text}
#g3-math .g3-canvas{z-index:0}
#g3-math .m3-ui{position:absolute;inset:0;pointer-events:none;z-index:2}
#g3-math .m3-ui>*:not(.m3-bub):not(.m3-tools){pointer-events:auto}
#g3-math .g3-top{z-index:4}
#g3-math .g3-pill{height:40px;background:rgba(14,18,32,.66);border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 28px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.14);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4);font-weight:800;font-size:16px;font-variant-numeric:tabular-nums}
#g3-math .g3-ib{background:rgba(14,18,32,.62);border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 28px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.14)}
.m3-low3 .g3-pill,.m3-low3 .g3-ib{backdrop-filter:none;-webkit-backdrop-filter:none;background:rgba(14,18,32,.84)}
.m3-ingame .m3-homeonly{display:none!important}
.m3-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.m3-ico{display:inline-block;width:24px;height:24px;flex:0 0 auto;vertical-align:middle}
.m3-ico svg,svg.m3-ico{width:100%;height:100%;display:block}
/* ---------- menus ---------- */
.m3-home{position:absolute;inset:0;pointer-events:none!important;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top,0px) + 68px) 12px calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;align-items:center}
.m3-home>*{pointer-events:auto}
.m3-side .m3-home{align-items:flex-end;padding-right:max(28px,env(safe-area-inset-right,0px))}
.m3-side .m3-home>.m3-card{width:min(720px,55vw);max-width:none}
.m3-home .m3-in{opacity:0;transform:translateY(24px)}
.m3-home.on .m3-in{opacity:1;transform:none;transition:opacity 350ms cubic-bezier(.22,1,.36,1),transform 350ms cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i,0) * 45ms)}
.m3-home.out>*{opacity:0;transform:scale(.98);transition:opacity 180ms cubic-bezier(.4,0,.2,1),transform 180ms cubic-bezier(.4,0,.2,1)}
.m3-card{width:min(560px,100%);padding:20px 18px 18px;border-radius:30px;color:var(--ink);background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(240,247,255,.88));border:1px solid rgba(255,255,255,.95);box-shadow:0 30px 70px rgba(18,40,100,.28),0 2px 0 #fff inset;backdrop-filter:blur(18px) saturate(1.35);-webkit-backdrop-filter:blur(18px) saturate(1.35)}
.m3-low3 .m3-card{backdrop-filter:none;-webkit-backdrop-filter:none;background:linear-gradient(180deg,#fff,#eef5ff)}
.m3-h{font-family:Outfit,'Plus Jakarta Sans',system-ui,sans-serif;font-size:30px;font-weight:800;letter-spacing:-.3px;line-height:1.05;margin:0 0 4px;text-align:center;color:var(--ink);text-wrap:balance}
.m3-sub{margin:0 0 12px;text-align:center;color:#3d4c74;font-size:15px;font-weight:600;text-wrap:pretty}
.m3-lab{font-size:13px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#46557d;margin:16px 4px 8px}
.m3-row{display:grid;gap:8px}
.m3-ops{grid-template-columns:repeat(4,1fr)}
.m3-tys{display:flex;flex-wrap:wrap;gap:8px}
.m3-tbs{grid-template-columns:repeat(5,minmax(0,1fr))}.m3-tbs .m3-ch{min-width:0;padding-left:4px;padding-right:4px}
.m3-ch{appearance:none;border:0;font:inherit;color:var(--ink);cursor:pointer;min-height:48px;border-radius:18px;background:#fff;box-shadow:0 1px 0 #fff inset,0 0 0 1.5px rgba(40,80,160,.14),0 4px 0 rgba(40,80,160,.10),0 8px 16px rgba(30,60,130,.08);transition-property:transform,box-shadow,background-color,color;transition-duration:160ms;transition-timing-function:ease-out;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 6px;text-align:center;position:relative}
.m3-ch:active{transform:translateY(3px) scale(.96)}
.m3-ch:focus-visible,.m3-play:focus-visible,.m3-node:focus-visible,.m3-mc:focus-visible,.m3-sb:focus-visible{outline:3px solid #1f6fe8;outline-offset:3px}
.m3-ch b{font-weight:750;font-size:15px;line-height:1.1}
.m3-ch small{font-size:12.5px;color:#46557d;font-weight:650;line-height:1.15}
.m3-ch.on{background:linear-gradient(180deg,#4d9bff,#2f74e8);color:#fff;box-shadow:0 0 0 2px #fff,0 0 0 4px #2f74e8,0 4px 0 #1d55b8,0 10px 22px rgba(47,116,232,.35)}
.m3-ch.on small{color:rgba(255,255,255,.92)}
.m3-ch.dim{opacity:.55}
.m3-tys .m3-ch{flex-direction:row;gap:7px;padding:8px 12px;min-height:46px}
.m3-tys .m3-ch .m3-ico{width:22px;height:22px}
.m3-ops .m3-ch b{font-size:26px;line-height:1}
.m3-hint{margin:8px 4px 0;font-size:13px;color:#46557d;font-weight:600}
.m3-st{display:inline-flex;gap:2px;margin:2px 0}
.m3-st i{width:16px;height:16px;display:block;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:rgba(40,60,110,.18)}
.m3-st i.on{background:linear-gradient(180deg,#ffe27a,#ffb01f)}
.m3-tbs .m3-ch b{font-size:19px}
/* title screen */
.m3-title{width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:min(100%,760px);gap:8px}
.m3-logo{width:min(92vw,520px);margin-top:2px;filter:drop-shadow(0 10px 18px rgba(10,30,90,.35))}
.m3-logo svg{width:100%;height:auto;display:block;overflow:visible}
.m3-logo .lt{animation:m3lb .7s cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--i) * 55ms);transform-box:fill-box;transform-origin:50% 100%}
@keyframes m3lb{0%{transform:translateY(-40px) scale(.6);opacity:0}60%{opacity:1}100%{transform:none;opacity:1}}
.m3-logo .shine{animation:m3sh 5s ease-in-out 1.2s infinite}
@keyframes m3sh{0%,70%{transform:translateX(-120%)}90%,100%{transform:translateX(120%)}}
.m3-tbot{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(520px,100%)}
.m3-prog{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.m3-chip{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px 0 10px;border-radius:999px;background:rgba(14,18,32,.66);color:#fff;font-weight:800;font-size:15px;font-variant-numeric:tabular-nums;border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 20px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.14);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.m3-chip .m3-ico{width:22px;height:22px}
.m3-chip span{font-weight:650;opacity:.86;font-size:13px}
.m3-play{appearance:none;border:0;cursor:pointer;font:inherit;min-width:240px;min-height:72px;padding:10px 34px 12px;border-radius:26px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:0;background:linear-gradient(180deg,#ff8a6b,#ff4f6d 55%,#e8355a);box-shadow:0 0 0 3px rgba(255,255,255,.85),0 5px 0 #b51f45,0 18px 36px rgba(232,53,90,.45),inset 0 2px 0 rgba(255,255,255,.45);animation:m3br 1.8s ease-in-out infinite;transition:transform 120ms ease-out}
.m3-play b{font-family:Outfit,system-ui,sans-serif;font-size:32px;font-weight:800;letter-spacing:1px;line-height:1.05;text-shadow:0 2px 0 rgba(120,10,40,.45)}
.m3-play small{font-size:14px;font-weight:750;color:#fff;opacity:1;text-shadow:0 1px 0 rgba(120,10,40,.55)}
.m3-play:active{animation:none;transform:translateY(4px) scale(.96)}
@keyframes m3br{50%{transform:scale(1.04)}}
.m3-sec{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
.m3-sb{appearance:none;border:0;cursor:pointer;font:inherit;min-height:56px;border-radius:20px;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 10px;color:var(--ink);font-weight:750;font-size:15px;background:linear-gradient(180deg,#fff,#eaf2ff);box-shadow:0 4px 0 rgba(30,60,140,.16),0 10px 22px rgba(18,40,100,.18),inset 0 1px 0 #fff;transition:transform 120ms ease-out}
.m3-sb:active{transform:translateY(3px) scale(.96)}
.m3-sb .m3-ico{width:28px;height:28px}
.m3-sb small{display:block;font-size:12px;color:#46557d;font-weight:650}
.m3-sb span{display:flex;flex-direction:column;align-items:flex-start;line-height:1.1;text-align:left}
/* mode cards */
.m3-modes{grid-template-columns:repeat(2,1fr)}
.m3-mc{appearance:none;border:0;cursor:pointer;font:inherit;color:var(--ink);min-height:112px;border-radius:24px;padding:12px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--mc) 12%,#fff));box-shadow:0 0 0 1.5px color-mix(in srgb,var(--mc) 30%,transparent),0 5px 0 color-mix(in srgb,var(--mc) 45%,#c9d6f0),0 12px 24px rgba(18,40,100,.14);transition:transform 120ms ease-out}
.m3-mc:active{transform:translateY(4px) scale(.96)}
.m3-mc .m3-ico{width:46px;height:46px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))}
.m3-mc b{font-size:17px;font-weight:800}
.m3-mc small{font-size:13px;color:#46557d;font-weight:650}
.m3-mc.on{box-shadow:0 0 0 3px var(--mc),0 5px 0 color-mix(in srgb,var(--mc) 70%,#000),0 12px 24px rgba(18,40,100,.2)}
/* level map */
.m3-map{position:relative;height:150px;margin:6px 0 2px}
.m3-map svg.path{position:absolute;inset:0;width:100%;height:100%}
.m3-node{appearance:none;border:0;cursor:pointer;font:inherit;position:absolute;transform:translate(-50%,-50%);width:76px;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;padding:0;color:var(--ink)}
.m3-node i{font-style:normal;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-family:Outfit,system-ui,sans-serif;font-size:24px;font-weight:800;color:#fff;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--lc) 55%,#fff),var(--lc) 60%,color-mix(in srgb,var(--lc) 70%,#000));box-shadow:0 0 0 4px #fff,0 5px 0 4px color-mix(in srgb,var(--lc) 60%,#000),0 14px 24px rgba(0,0,0,.22);text-shadow:0 2px 0 rgba(0,0,0,.25);font-variant-numeric:tabular-nums;transition:transform 140ms ease-out}
.m3-node:active i{transform:translateY(3px) scale(.95)}
.m3-node.cur i{animation:m3np 1.6s ease-in-out infinite}
@keyframes m3np{0%,100%{box-shadow:0 0 0 4px #fff,0 5px 0 4px color-mix(in srgb,var(--lc) 60%,#000),0 0 0 4px color-mix(in srgb,var(--lc) 0%,transparent)}50%{box-shadow:0 0 0 4px #fff,0 5px 0 4px color-mix(in srgb,var(--lc) 60%,#000),0 0 0 14px color-mix(in srgb,var(--lc) 30%,transparent)}}
.m3-node b{font-size:13px;font-weight:800;white-space:nowrap}
.m3-node small{font-size:12px;color:#46557d;font-weight:650;white-space:nowrap}
.m3-node .m3-st i{width:15px;height:15px}
/* team setup */
.m3-team{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin-top:4px}
.m3-tn{display:flex;align-items:center;gap:6px;padding:0 10px;min-height:50px;border-radius:16px;background:#fff;box-shadow:0 0 0 2px var(--tc)}
.m3-tn .m3-ico{width:26px;height:26px}
.m3-tn input{border:0;outline:0;background:none;font:inherit;font-weight:750;font-size:16px;color:var(--ink);width:100%;min-width:0}
.m3-vs{font-family:Outfit,system-ui,sans-serif;font-weight:800;color:#46557d}
.m3-turns{grid-column:1/-1;display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;color:#3d4c74;flex-wrap:wrap}
.m3-turns .m3-ch{min-width:52px;min-height:44px;flex-direction:row}
.m3-back{margin-top:16px;width:100%}
/* friends */
.m3-frs{grid-template-columns:repeat(3,1fr)}
.m3-frs .m3-mc .m3-ico{width:64px;height:64px}
/* book */
.m3-bdg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.m3-bg{padding:12px 10px;border-radius:18px;background:#fff;text-align:center;box-shadow:0 0 0 1.5px rgba(40,80,160,.12),0 4px 0 rgba(40,80,160,.08)}
.m3-bg .m3-ico{width:46px;height:46px;margin:0 auto}
.m3-bg b{display:block;font-size:15px;margin-top:4px}
.m3-bg small{font-size:12.5px;color:#46557d}
.m3-bg.off .m3-ico{opacity:.9}
.m3-bg.off b{color:#46557d}
.m3-stks{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:8px}
.m3-stk{height:58px;border-radius:50%;display:grid;place-items:center;font-size:30px;background:radial-gradient(circle at 35% 30%,#fff,#f2f6ff);box-shadow:0 0 0 3px #fff,0 0 0 4.5px rgba(40,80,160,.14),0 6px 12px rgba(18,40,100,.18);transform:rotate(var(--r,0deg))}
.m3-stk.off{font-size:0;background:rgba(255,255,255,.5);box-shadow:inset 0 0 0 2px rgba(40,80,160,.18)}
.m3-stk.off .m3-ico{width:22px;height:22px;opacity:.7}
/* ---------- HUD ---------- */
.m3-pill{gap:8px}
.m3-pill .lab{font-weight:650;opacity:.86;font-size:13px}
.m3-trk{display:flex;gap:3px;align-items:center}
.m3-trk i{width:14px;height:14px;display:block;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:rgba(255,255,255,.28);transition:transform 300ms cubic-bezier(.34,1.56,.64,1),background-color 200ms}
.m3-trk i.ok{background:linear-gradient(180deg,#ffe27a,#ffb01f);transform:scale(1.15)}
.m3-trk i.miss{background:rgba(255,120,135,.75)}
.m3-trk i.cur{background:#fff;animation:m3cur 1s ease-in-out infinite}
.m3-trk.dots i{width:9px;height:9px;clip-path:none;border-radius:50%}
@keyframes m3cur{50%{transform:scale(1.3)}}
.m3-fire{display:none;align-items:center;gap:2px;margin-left:2px;padding:0 9px 0 4px;height:28px;border-radius:999px;background:linear-gradient(180deg,var(--f1,#ffb347),var(--f2,#ff5a3d));font-size:15px;font-weight:850;box-shadow:0 0 0 1.5px rgba(255,255,255,.5) inset,0 4px 12px color-mix(in srgb,var(--f2,#ff5a3d) 55%,transparent)}
.m3-fire .m3-ico{width:22px;height:22px;transform-origin:50% 90%;animation:m3fl .5s ease-in-out infinite alternate}
@keyframes m3fl{to{transform:scale(1.12,.94) rotate(4deg)}}
.m3-fire.on{display:inline-flex;animation:m3pop .4s cubic-bezier(.34,1.56,.64,1)}
.m3-fire.l2{--f1:#ff8a4c;--f2:#ff2d55}
.m3-fire.l3{--f1:#c77dff;--f2:#5b4bff}
@keyframes m3pop{0%{transform:scale(.4)}100%{transform:scale(1)}}
.m3-ring{position:relative;width:30px;height:30px;margin-left:-6px}
.m3-ring svg{width:30px;height:30px;transform:rotate(-90deg)}
.m3-ring circle{fill:none;stroke-width:4}
.m3-ring .bg{stroke:rgba(255,255,255,.22)}
.m3-ring .fg{stroke:#5ef0c3;stroke-linecap:round;transition:stroke-dashoffset 900ms linear,stroke 300ms}
.m3-low .m3-ring .fg{stroke:#ff5a6e}
.m3-low{animation:m3beat 1s ease-in-out infinite}
@keyframes m3beat{50%{transform:scale(1.06)}}
.m3-hearts{display:inline-flex;gap:3px}
.m3-hearts i{width:22px;height:22px;display:block;color:#ff4d6d;transition:transform 300ms cubic-bezier(.34,1.56,.64,1),color 200ms,opacity 200ms}
.m3-hearts i svg{width:22px;height:22px;filter:drop-shadow(0 2px 4px rgba(255,60,90,.5))}
.m3-hearts i.off{color:transparent;transform:scale(.85)}
.m3-hearts i.off svg{filter:none;stroke:#fff;stroke-width:2.2;stroke-opacity:.85}
.m3-teams{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translateX(-50%);display:flex;gap:8px;z-index:3;pointer-events:none}
.m3-tp{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 8px;border-radius:999px;background:rgba(14,18,32,.66);color:#fff;font-weight:750;font-size:15px;border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);transition-property:transform,box-shadow,background-color;transition-duration:380ms;transition-timing-function:cubic-bezier(.34,1.56,.64,1);font-variant-numeric:tabular-nums;max-width:46vw}
.m3-tp .m3-ico{width:28px;height:28px}
.m3-tp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.m3-tp em{font-style:normal;font-weight:850;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.2)}
.m3-tp.a.on{background:linear-gradient(180deg,#4d9bff,#2f6fe0);box-shadow:0 0 0 2px #fff,0 10px 26px rgba(47,111,224,.5);transform:scale(1.07)}
.m3-tp.b.on{background:linear-gradient(180deg,#ff6fae,#e0337f);box-shadow:0 0 0 2px #fff,0 10px 26px rgba(224,51,127,.5);transform:scale(1.07)}
.m3-banner{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:10px;padding:14px 26px;border-radius:26px;font-family:Outfit,system-ui,sans-serif;font-size:clamp(26px,6.4vw,42px);font-weight:800;color:#fff;white-space:nowrap;box-shadow:0 20px 50px rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.35);animation:m3ban 1.1s cubic-bezier(.22,1,.36,1) forwards;pointer-events:none;z-index:5;text-shadow:0 2px 0 rgba(0,0,0,.2)}
.m3-banner .m3-ico{width:40px;height:40px}
.m3-banner.a{background:linear-gradient(180deg,#4d9bff,#2f6fe0)}
.m3-banner.b{background:linear-gradient(180deg,#ff6fae,#e0337f)}
@keyframes m3ban{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}30%{transform:translate(-50%,-50%) scale(1)}82%{opacity:1}100%{opacity:0;transform:translate(-50%,-58%) scale(.98)}}
.m3-combo{position:absolute;left:0;right:0;top:46%;transform:translateY(-50%);display:flex;justify-content:center;pointer-events:none;z-index:5}
.m3-combo div{display:flex;align-items:center;gap:10px;width:100%;justify-content:center;padding:12px 0;font-family:Outfit,system-ui,sans-serif;font-size:clamp(30px,8vw,54px);font-weight:800;color:#fff;letter-spacing:.5px;background:linear-gradient(90deg,transparent,var(--cb1) 18%,var(--cb2) 82%,transparent);text-shadow:0 3px 0 rgba(0,0,0,.25);animation:m3cmb 1.2s cubic-bezier(.22,1,.36,1) forwards}
.m3-combo .m3-ico{width:56px;height:56px}
@keyframes m3cmb{0%{opacity:0;transform:scale(1.6)}29%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1) translateY(-16px)}}
.m3-rsp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:5;font-family:Outfit,system-ui,sans-serif;font-weight:800;font-size:clamp(44px,12vw,84px);color:#fff;-webkit-text-stroke:7px #1b2350;paint-order:stroke fill;text-shadow:0 8px 0 rgba(10,20,60,.35)}
.m3-rsp i{font-style:normal;display:block;animation:m3rsp .38s cubic-bezier(.34,1.56,.64,1) both}
@keyframes m3rsp{0%{transform:scale(2);opacity:0}100%{transform:scale(1);opacity:1}}
.m3-wipe{position:absolute;inset:-10%;pointer-events:none;z-index:6;background:radial-gradient(closest-side,#fff 62%,rgba(255,255,255,0)) 0 0/34% 30%,radial-gradient(closest-side,#f4f8ff 60%,rgba(255,255,255,0)) 17% 15%/38% 34%;background-repeat:repeat;transform:translateX(110%);animation:m3wipe .9s cubic-bezier(.65,0,.35,1) forwards}
@keyframes m3wipe{0%{transform:translateX(110%)}45%,55%{transform:translateX(0)}100%{transform:translateX(-110%)}}
.m3-flash{position:absolute;inset:0;pointer-events:none;z-index:4;box-shadow:inset 0 0 0 0 rgba(255,59,78,0),inset 0 0 90px 10px rgba(255,59,78,.0);animation:m3fls 320ms ease-out forwards}
@keyframes m3fls{0%{box-shadow:inset 0 0 0 6px rgba(255,59,78,.0),inset 0 0 120px 20px rgba(255,59,78,0)}40%{box-shadow:inset 0 0 0 6px rgba(255,59,78,.45),inset 0 0 120px 20px rgba(255,59,78,.45)}100%{box-shadow:inset 0 0 0 6px rgba(255,59,78,0),inset 0 0 120px 20px rgba(255,59,78,0)}}
.m3-x{position:absolute;pointer-events:none;z-index:4;width:64px;height:64px;transform:translate(-50%,-50%);animation:m3xs .9s cubic-bezier(.34,1.56,.64,1) forwards}
@keyframes m3xs{0%{transform:translate(-50%,-50%) scale(2.2);opacity:0}25%{transform:translate(-50%,-50%) scale(1);opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(.9)}}
.m3-tools{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;gap:10px;z-index:3;opacity:0;transform:translateY(20px);transition:opacity 260ms ease-out,transform 480ms cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.m3-ingame .m3-tools{opacity:1;transform:none;pointer-events:auto}
.m3-ingame.m3-res .m3-tools{opacity:0;transform:translateY(20px);pointer-events:none}
.m3-tool{appearance:none;border:0;font:inherit;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 18px;border-radius:20px;font-weight:750;font-size:16px;color:var(--ink);background:linear-gradient(180deg,#fff,#e6efff);box-shadow:0 4px 0 rgba(30,60,140,.18),0 12px 26px rgba(18,40,100,.25),inset 0 1px 0 #fff;transition-property:transform,opacity;transition-duration:150ms;transition-timing-function:ease-out}
.m3-tool:active{transform:translateY(3px) scale(.95)}
.m3-tool:focus-visible{outline:3px solid #1f6fe8;outline-offset:2px}
.m3-tool:disabled{opacity:.5;cursor:default}
.m3-tool svg{width:22px;height:22px}
.m3-tool b{min-width:24px;height:24px;border-radius:12px;display:grid;place-items:center;background:#e8405a;color:#fff;font-size:13px;font-variant-numeric:tabular-nums}
.m3-bub{position:absolute;left:0;top:0;z-index:3;pointer-events:none;will-change:transform}
.m3-bubi{max-width:min(300px,62vw);padding:11px 15px;border-radius:20px;background:#fff;color:var(--ink);font-weight:700;font-size:16px;line-height:1.3;box-shadow:0 14px 34px rgba(18,40,100,.28);opacity:0;transform:scale(.7) translateY(8px);transition:opacity 180ms ease-out,transform 380ms cubic-bezier(.34,1.56,.64,1);text-wrap:pretty}
.m3-bub.tl .m3-bubi{border-bottom-left-radius:6px;transform-origin:0 100%}
.m3-bub.l .m3-bubi{border-top-left-radius:6px;transform-origin:0 0}
.m3-bub.on .m3-bubi{opacity:1;transform:none}
.m3-res .m3-bub{display:none}
.m3-port .m3-bubi{font-size:15px;max-width:min(230px,60vw)}
#g3-math .g3-float{font-family:Outfit,system-ui,sans-serif;font-size:34px;font-weight:800;color:#fff;-webkit-text-stroke:6px #1b2350;paint-order:stroke fill;text-shadow:0 5px 0 rgba(10,20,60,.35)}
#g3-math .g3-toast{top:calc(env(safe-area-inset-top,0px) + 112px)}
/* ---------- loader ---------- */
.m3-load{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(180deg,#1f6fe8,#8fe0ff);z-index:9;transition:opacity 320ms;opacity:0;animation:m3lin 200ms 250ms forwards}
@keyframes m3lin{to{opacity:1}}
.m3-load div{display:flex;flex-direction:column;align-items:center;gap:18px}
.m3-load svg{width:84px;height:110px;animation:m3lbb 1s cubic-bezier(.45,0,.55,1) infinite alternate;filter:drop-shadow(0 14px 16px rgba(0,30,90,.3))}
@keyframes m3lbb{to{transform:translateY(-18px) rotate(4deg)}}
.m3-load i{display:block;width:180px;height:12px;border-radius:99px;background:rgba(255,255,255,.35);overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.15)}
.m3-load i b{display:block;height:100%;width:8%;border-radius:99px;background:linear-gradient(90deg,#ffd23f,#ff6b7a);transition:width 400ms cubic-bezier(.22,1,.36,1)}
/* ---------- result ---------- */
#g3-math .g3-sheet{background:linear-gradient(180deg,rgba(10,20,60,0) 0,rgba(10,20,60,.10) 28%,rgba(10,20,60,.5) 62%);backdrop-filter:none;-webkit-backdrop-filter:none;align-content:end;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 14px)}
#g3-math .g3-sheet::before{content:'';position:absolute;inset:0;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);-webkit-mask-image:linear-gradient(180deg,transparent 0,transparent 34%,#000 60%);mask-image:linear-gradient(180deg,transparent 0,transparent 34%,#000 60%);pointer-events:none}
.m3-low3 .g3-sheet::before{display:none}
#g3-math .g3-card{position:relative;width:min(460px,100%);color:var(--ink);padding:44px 20px 18px;border-radius:30px;background:linear-gradient(180deg,#fffdf6,#fff3dc 60%,#ffe9c2);border:2px solid #fff;box-shadow:0 30px 70px rgba(10,20,60,.4),inset 0 -5px 0 rgba(200,140,40,.18),inset 0 2px 0 #fff;transform:translateY(80px) scale(.94)}
#g3-math .g3-sheet.on .g3-card{transform:none}
#g3-math .g3-card h2{position:absolute;left:50%;top:-24px;transform:translateX(-50%);margin:0;white-space:nowrap;display:flex;align-items:center;gap:8px;padding:10px 30px 12px;font-family:Outfit,system-ui,sans-serif;font-size:28px;font-weight:800;color:#fff;-webkit-text-stroke:5px #7a1c3a;paint-order:stroke fill;background:linear-gradient(180deg,#ff8a8f,#ff4f6d 55%,#d93356);border-radius:16px;box-shadow:0 6px 0 #a3203f,0 12px 22px rgba(160,30,60,.35),inset 0 2px 0 rgba(255,255,255,.45)}
#g3-math .g3-card h2::before,#g3-math .g3-card h2::after{content:'';position:absolute;top:14px;width:26px;height:40px;background:#c22a4b;z-index:-1;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}
#g3-math .g3-card h2::before{left:-16px}#g3-math .g3-card h2::after{right:-16px}
#g3-math .g3-card h2 .m3-ico{width:30px;height:30px;-webkit-text-stroke:0}
#g3-math .g3-card.m3-lose h2{background:linear-gradient(180deg,#8fb4ff,#5b7fe0);-webkit-text-stroke-color:#26346e;box-shadow:0 6px 0 #34479a,0 12px 22px rgba(30,50,140,.3)}
#g3-math .g3-card.m3-lose h2::before,#g3-math .g3-card.m3-lose h2::after{background:#3f56b3}
#g3-math .g3-card p{color:#3d4c74;font-weight:650;margin:0 0 10px}
#g3-math .g3-stars{gap:4px;margin:4px 0 8px;align-items:flex-end}
#g3-math .g3-stars i{width:64px;height:64px;background:linear-gradient(180deg,#e6dcc8,#cfc2a8);box-shadow:none;opacity:1;transform:scale(1);transition:none}
#g3-math .g3-stars i:nth-child(2){width:82px;height:82px;margin-bottom:10px}
#g3-math .g3-stars i.on{background:linear-gradient(180deg,#fff3a6,#ffd23f 45%,#ff9f1c);filter:drop-shadow(0 4px 0 #c46d00) drop-shadow(0 8px 14px rgba(255,160,30,.55));animation:m3stamp 420ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes m3stamp{0%{transform:scale(2.2) rotate(-25deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0)}}
#g3-math .g3-stats{gap:8px;margin:2px 0 12px}
#g3-math .g3-stats div{background:#fff;box-shadow:0 0 0 1.5px rgba(200,150,60,.25),0 3px 0 rgba(200,150,60,.18)}
#g3-math .g3-stats b{color:var(--ink);font-family:Outfit,system-ui,sans-serif;font-size:24px}
#g3-math .g3-stats span{color:#46557d;font-weight:650;font-size:12.5px}
#g3-math .g3-card .g3-btn{min-height:56px;font-size:18px}
#g3-math .g3-card .g3-btn.ghost{color:var(--ink);background:#fff;box-shadow:0 0 0 1.5px rgba(40,80,160,.2),0 4px 0 rgba(40,80,160,.15)}
#g3-math .g3-card .g3-row{display:flex;flex-direction:column;gap:10px}
#g3-math .g3-card .g3-row .pri{width:100%}
.m3-say{display:flex;gap:8px;align-items:flex-start;text-align:left;margin:0 0 10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.75);color:var(--ink);font-weight:650;font-size:14.5px;line-height:1.35;box-shadow:0 0 0 1.5px rgba(200,150,60,.2)}
.m3-say .m3-ico{width:30px;height:30px}
.m3-rw{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 12px}
.m3-rc{display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 14px 6px 8px;border-radius:18px;background:#fff;box-shadow:0 0 0 1.5px rgba(200,150,60,.25),0 4px 0 rgba(200,150,60,.2);font-weight:750;font-size:14px;text-align:left;animation:m3rc 520ms cubic-bezier(.34,1.56,.64,1) both;animation-delay:var(--d,1500ms)}
.m3-rc .m3-ico{width:34px;height:34px}
.m3-rc em{font-style:normal;font-size:28px;line-height:1}
.m3-rc b{display:block;font-size:15px;font-variant-numeric:tabular-nums}
.m3-rc small{display:block;font-size:12px;color:#46557d;font-weight:650}
.m3-rc.new{background:linear-gradient(180deg,#fff,#fff2c4);box-shadow:0 0 0 2px #ffc53d,0 4px 0 #e0a020}
@keyframes m3rc{0%{transform:scale(.4) rotateY(90deg);opacity:0}100%{transform:none;opacity:1}}
.m3-coin{position:absolute;z-index:8;width:26px;height:26px;pointer-events:none;transform:translate(-50%,-50%)}
.m3-spk{position:absolute;width:10px;height:10px;border-radius:50%;background:#ffe27a;pointer-events:none;z-index:2;animation:m3spk 600ms ease-out forwards}
@keyframes m3spk{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
/* ---------- tablet ---------- */
@media (min-width:900px) and (min-height:600px){
#g3-math .g3-pill{height:46px;font-size:18px;padding:0 16px}
#g3-math .g3-ib{width:48px;height:48px}
.m3-tool{min-height:60px;padding:0 22px;font-size:18px;border-radius:22px}
.m3-tool svg{width:26px;height:26px}
.m3-trk i{width:17px;height:17px}
.m3-h{font-size:40px}
.m3-modes{grid-template-columns:repeat(3,1fr)}
.m3-card{width:min(720px,100%);padding:24px 24px 22px}
.m3-logo{width:min(60vw,640px)}
.m3-bubi{font-size:18px}
}
@media (prefers-reduced-motion:reduce){.m3-low{animation:none}.m3-bubi{transition:opacity 150ms}.m3-play{animation:none}.m3-node.cur i{animation:none}.m3-logo .lt,.m3-logo .shine{animation:none}.m3-wipe{display:none}.m3-home.on .m3-in{transition:opacity 150ms}.m3-home .m3-in{transform:none}}
`;
    function css() { if (D.getElementById('g3-math-css')) return; const s = D.createElement('style'); s.id = 'g3-math-css'; s.textContent = CSS; D.head.appendChild(s); }
    const SVG = {
        back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
        music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/></svg>',
        nomusic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM3 3l18 18"/></svg>',
        talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
        notalk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4zM3 3l18 18"/></svg>',
        ear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 10a2 2 0 0 1 4 0"/></svg>',
        half: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h4M5 12h4M15 9l4 4M19 9l-4 4"/></svg>',
        book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/></svg>'
    };
    /* drawn icons (24 grid, filled, one 35% white highlight) - no emoji in the interface */
    const sv = (inner) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + '</svg>';
    const hl = (d) => '<path d="' + d + '" fill="#fff" opacity=".35"/>';
    const face = (base, ear, patch, nose, muzzle) => sv('<circle cx="5.2" cy="6" r="3.6" fill="' + ear + '"/><circle cx="18.8" cy="6" r="3.6" fill="' + ear + '"/>' + (patch === 'k' ? '<circle cx="4.6" cy="7" r="2" fill="#fff" opacity=".8"/><circle cx="19.4" cy="7" r="2" fill="#fff" opacity=".8"/>' : '') +
        '<circle cx="12" cy="13" r="9" fill="' + base + '"/>' + (patch === 'p' ? '<ellipse cx="8.3" cy="12.4" rx="2.4" ry="3" transform="rotate(-25 8.3 12.4)" fill="#1b1b20"/><ellipse cx="15.7" cy="12.4" rx="2.4" ry="3" transform="rotate(25 15.7 12.4)" fill="#1b1b20"/>' : '') +
        (muzzle ? '<ellipse cx="12" cy="16" rx="4" ry="3" fill="' + muzzle + '"/>' : '') + '<circle cx="8.6" cy="12.4" r="1.3" fill="' + (patch === 'p' ? '#fff' : '#1b1b20') + '"/><circle cx="15.4" cy="12.4" r="1.3" fill="' + (patch === 'p' ? '#fff' : '#1b1b20') + '"/>' +
        '<ellipse cx="12" cy="' + (patch === 'k' ? 15 : 14.8) + '" rx="' + (patch === 'k' ? 2.2 : 1.5) + '" ry="' + (patch === 'k' ? 2.6 : 1.1) + '" fill="' + nose + '"/><path d="M10.2 17.6q1.8 1.4 3.6 0" stroke="#3a1620" stroke-width="1.1" fill="none" stroke-linecap="round"/>' + hl('M6 9.5a7 7 0 0 1 6-4.6 1 1 0 0 1 0 1.6 5.6 5.6 0 0 0-4.6 3.6 .8 .8 0 0 1-1.4-.6z'));
    const ICO = {
        fire: sv('<path d="M12 2c1 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4 2.5-5.2.2 1.6.9 2.6 2 3.1C10.7 8 11 5 12 2z" fill="#ff5a3d"/><path d="M12 10c.5 1.8 3 3 3 5.6a3 3 0 0 1-6 0c0-1.3.6-2.1 1.4-2.8.1.8.5 1.4 1.1 1.6-.2-1.5.1-3 .5-4.4z" fill="#ffd23f"/>' + hl('M9.3 10.5c-.9 1-1.5 2.2-1.5 3.7 0 .5-.8.5-.8 0 0-1.7.7-3.1 1.7-4.2.4-.4 1 .1.6.5z')),
        star: sv('<path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4 5.9 20.8l1.4-6.8L2.2 9.3l6.9-.8z" fill="#ffc53d" stroke="#e0951a" stroke-width="1" stroke-linejoin="round"/>' + hl('M12 5l1.7 3.9-3.6.4z')),
        coin: sv('<circle cx="12" cy="12" r="9.5" fill="#f5a623"/><circle cx="12" cy="12" r="7.5" fill="#ffd23f"/><path d="M12 7.5l1.3 2.8 3 .3-2.3 2 .7 3L12 14l-2.7 1.6.7-3-2.3-2 3-.3z" fill="#e8951a"/>' + hl('M6.5 9a6 6 0 0 1 4-3.7.7.7 0 0 1 .4 1.3A4.6 4.6 0 0 0 7.8 9.5a.7.7 0 0 1-1.3-.5z')),
        abacus: sv('<rect x="3" y="3" width="18" height="18" rx="3.5" fill="#8a5a3c"/><rect x="5" y="5" width="14" height="14" rx="2" fill="#ffe9c7"/><path d="M5 8.5h14M5 12h14M5 15.5h14" stroke="#b08060" stroke-width="1"/><circle cx="8" cy="8.5" r="1.6" fill="#ff5a5f"/><circle cx="11.2" cy="8.5" r="1.6" fill="#ff5a5f"/><circle cx="13" cy="12" r="1.6" fill="#4d96ff"/><circle cx="16.2" cy="12" r="1.6" fill="#4d96ff"/><circle cx="8" cy="15.5" r="1.6" fill="#3ddc84"/>' + hl('M4.5 5a1.5 1.5 0 0 1 1.5-1.5h8v1H6a.5.5 0 0 0-.5.5v8h-1z')),
        trophy: sv('<path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffc53d"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" stroke="#e0951a" stroke-width="1.8" fill="none"/><path d="M10.5 12.5h3l.5 4h-4z" fill="#e0951a"/><rect x="7" y="16.5" width="10" height="4" rx="1.4" fill="#8a5a3c"/>' + hl('M8.5 4h1.5v4.5a3 3 0 0 0 1 2.2c-1.5-.2-2.5-1.3-2.5-2.7z')),
        crown: sv('<path d="M3 8l4.2 3.6L12 4.5l4.8 7.1L21 8l-1.8 10.5H4.8z" fill="#ffc53d" stroke="#e0951a" stroke-width="1" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.6" fill="#ff5a7a"/><circle cx="7.8" cy="15" r="1.2" fill="#4d96ff"/><circle cx="16.2" cy="15" r="1.2" fill="#3ddc84"/>' + hl('M5 10.5l1.8 1.6-1 4.6H5.2z')),
        lock: sv('<path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="#8792ad" stroke-width="2.4" fill="none"/><rect x="5" y="10" width="14" height="11" rx="3" fill="#a6b0c8"/><circle cx="12" cy="15" r="1.7" fill="#5d6680"/><path d="M11.3 15.5h1.4l.4 2.5h-2.2z" fill="#5d6680"/>' + hl('M6.5 11.5h4v1.2h-4a.6.6 0 0 1 0-1.2z')),
        balloon: (c) => sv('<path d="M12 2.5c4 0 6.8 3 6.8 7 0 4.4-3.7 8-6.8 8.4C8.9 17.5 5.2 13.9 5.2 9.5c0-4 2.8-7 6.8-7z" fill="' + (c || '#ff5a5f') + '"/><path d="M10.8 17.8h2.4l-1.2 1.6z" fill="' + (c || '#ff5a5f') + '"/><path d="M12 19.4c-1.2 1.2 1.2 1.6 0 3" stroke="#8a93ad" stroke-width="1.1" fill="none" stroke-linecap="round"/>' + hl('M8.4 6.2a4.6 4.6 0 0 1 2.8-2 .8.8 0 0 1 .4 1.5 3.2 3.2 0 0 0-1.9 1.4c-.4.7-1.6.1-1.3-.9z')),
        boy: sv('<circle cx="12" cy="13" r="8" fill="#ffcf9e"/><path d="M4.2 11.5C4.5 6.6 8 4 12 4s7.6 2.6 7.8 7.5c-2-.3-3.6-1.4-4.6-3-1.8 1.9-4.8 3-8.4 3z" fill="#6b3f22"/><circle cx="9.2" cy="13.6" r="1.1" fill="#1b1b20"/><circle cx="14.8" cy="13.6" r="1.1" fill="#1b1b20"/><path d="M9.8 17q2.2 1.6 4.4 0" stroke="#a33b3b" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="13" r="8" fill="none" stroke="#2f74e8" stroke-width="1.6"/>'),
        girl: sv('<path d="M4 13c0-6 3.6-9 8-9s8 3 8 9v6.5h-3.2V13H7.2v6.5H4z" fill="#3a2418"/><circle cx="12" cy="13" r="7" fill="#ffcf9e"/><path d="M5 12c.6-4.5 3.4-6.5 7-6.5s6.4 2 7 6.5c-3.2 0-5.6-1.2-7-3-1.4 1.8-3.8 3-7 3z" fill="#3a2418"/><circle cx="17.5" cy="6.5" r="2.4" fill="#ff5aa8"/><circle cx="9.4" cy="13.6" r="1.1" fill="#1b1b20"/><circle cx="14.6" cy="13.6" r="1.1" fill="#1b1b20"/><path d="M10 16.8q2 1.5 4 0" stroke="#a33b3b" stroke-width="1.2" fill="none" stroke-linecap="round"/>'),
        team: sv('<g transform="translate(-4.2 2) scale(.72)"><circle cx="12" cy="13" r="8" fill="#ffcf9e"/><path d="M4.2 11.5C4.5 6.6 8 4 12 4s7.6 2.6 7.8 7.5c-2-.3-3.6-1.4-4.6-3-1.8 1.9-4.8 3-8.4 3z" fill="#6b3f22"/><circle cx="9.2" cy="13.6" r="1.2" fill="#1b1b20"/><circle cx="14.8" cy="13.6" r="1.2" fill="#1b1b20"/></g><g transform="translate(10.6 2) scale(.72)"><path d="M4 13c0-6 3.6-9 8-9s8 3 8 9v6.5h-3.2V13H7.2v6.5H4z" fill="#3a2418"/><circle cx="12" cy="13" r="7" fill="#ffcf9e"/><path d="M5 12c.6-4.5 3.4-6.5 7-6.5s6.4 2 7 6.5c-3.2 0-5.6-1.2-7-3-1.4 1.8-3.8 3-7 3z" fill="#3a2418"/><circle cx="17.5" cy="6.5" r="2.4" fill="#ff5aa8"/><circle cx="9.4" cy="13.6" r="1.2" fill="#1b1b20"/><circle cx="14.6" cy="13.6" r="1.2" fill="#1b1b20"/></g><circle cx="7.6" cy="21" r="1.6" fill="#2f74e8"/><circle cx="16.6" cy="21" r="1.6" fill="#e0337f"/>'),
        watch: sv('<rect x="9.5" y="1.5" width="5" height="2.6" rx="1" fill="#5b6a8c"/><circle cx="12" cy="13.5" r="8.5" fill="#2ec4b6"/><circle cx="12" cy="13.5" r="6.6" fill="#fff"/><path d="M12 13.5V9.2" stroke="#e8405a" stroke-width="2" stroke-linecap="round"/><path d="M12 13.5l3 1.8" stroke="#111522" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="13.5" r="1.2" fill="#111522"/>' + hl('M6.3 10.5a6.6 6.6 0 0 1 3.4-3.6.7.7 0 0 1 .6 1.3 5.2 5.2 0 0 0-2.7 2.8.7.7 0 0 1-1.3-.5z')),
        heart: sv('<path d="M12 21s-7.6-4.6-9.6-9.2C.9 8.3 3.2 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.6 16.4 12 21 12 21z" fill="#ff3b5c"/>' + hl('M5.2 7.2c.6-.8 1.6-1.2 2.4-1 .7.1.6 1.1-.1 1.1-.6 0-1.1.3-1.4.8-.4.6-1.4 0-.9-.9z')),
        times: sv('<rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="#9b5de5"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + hl('M5 4.5h6v1.4H6.2a.8.8 0 0 0-.8.8v4.6H4V5.5a1 1 0 0 1 1-1z')),
        cal: sv('<rect x="3" y="4.5" width="18" height="16.5" rx="3.5" fill="#fff" stroke="#c9d3ea" stroke-width="1"/><path d="M3 8a3.5 3.5 0 0 1 3.5-3.5h11A3.5 3.5 0 0 1 21 8v2H3z" fill="#ff5a5f"/><rect x="7" y="2.5" width="2" height="4" rx="1" fill="#5b6a8c"/><rect x="15" y="2.5" width="2" height="4" rx="1" fill="#5b6a8c"/><path d="M12 12.2l1.2 2.5 2.7.3-2 1.8.6 2.6-2.5-1.4-2.5 1.4.6-2.6-2-1.8 2.7-.3z" fill="#ffc53d"/>'),
        seq: sv('<rect x="1.5" y="8" width="6.5" height="8" rx="2" fill="#4d96ff"/><rect x="8.8" y="8" width="6.5" height="8" rx="2" fill="#3ddc84"/><rect x="16" y="8" width="6.5" height="8" rx="2" fill="#ffc53d" stroke="#e0951a" stroke-dasharray="1.6 1.2"/><path d="M4.8 10.4v3.4M11.2 10.6c.4-.6 2.3-.6 2.3.6 0 1-2.3 1.4-2.3 2.6h2.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>'),
        cmp: sv('<path d="M12 3v16" stroke="#8a5a3c" stroke-width="2"/><path d="M4 7h16" stroke="#8a5a3c" stroke-width="2" stroke-linecap="round"/><path d="M4 7l-3 6h6zM20 7l-3 6h6z" fill="none" stroke="#5b6a8c" stroke-width="1.1"/><path d="M1 13a3 3 0 0 0 6 0zM17 13a3 3 0 0 0 6 0z" fill="#ffc53d"/><rect x="7.5" y="19" width="9" height="2.6" rx="1.2" fill="#8a5a3c"/>'),
        apple: sv('<path d="M12 7.2c-1.6-1.3-5.8-1.6-7 2.2-1.3 4.2 1.8 10.6 4.6 10.6 1 0 1.5-.5 2.4-.5s1.4.5 2.4.5c2.8 0 5.9-6.4 4.6-10.6-1.2-3.8-5.4-3.5-7-2.2z" fill="#ff4b4b"/><path d="M12 7.2c0-2 .6-3.6 2-4.6" stroke="#6b3f22" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M13 5c1.6-1.8 4-1.6 4.6-1.2-.6 1.8-2.6 2.6-4.6 1.2z" fill="#3ddc84"/>' + hl('M6.4 9.6c.5-1.3 1.6-1.8 2.6-1.7.7 0 .6 1-.1 1.1-.7.1-1.2.4-1.4 1.1-.3.7-1.4.4-1.1-.5z')),
        tens: sv('<rect x="2.5" y="3" width="4" height="18" rx="1.2" fill="#4d96ff"/><rect x="7.8" y="3" width="4" height="18" rx="1.2" fill="#4d96ff"/><path d="M2.5 6.6h4M2.5 10.2h4M2.5 13.8h4M2.5 17.4h4M7.8 6.6h4M7.8 10.2h4M7.8 13.8h4M7.8 17.4h4" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/><rect x="14" y="16.6" width="4" height="4" rx="1" fill="#ff9f1c"/><rect x="18.6" y="16.6" width="4" height="4" rx="1" fill="#ff9f1c"/><rect x="14" y="12" width="4" height="4" rx="1" fill="#ff9f1c"/>'),
        die: sv('<rect x="3" y="3" width="18" height="18" rx="5" fill="#fff" stroke="#c9d3ea" stroke-width="1.2"/><circle cx="8" cy="8" r="1.8" fill="#e8405a"/><circle cx="16" cy="8" r="1.8" fill="#e8405a"/><circle cx="12" cy="12" r="1.8" fill="#e8405a"/><circle cx="8" cy="16" r="1.8" fill="#e8405a"/><circle cx="16" cy="16" r="1.8" fill="#e8405a"/>'),
        dbl: sv('<circle cx="8.5" cy="12" r="6.5" fill="#2ec4b6"/><path d="M15.5 5.5a6.5 6.5 0 0 1 0 13z" fill="#ff9f1c"/><path d="M15.5 5.5a6.5 6.5 0 0 0 0 13" fill="none" stroke="#ff9f1c" stroke-width="1.2" stroke-dasharray="1.6 1.4"/><path d="M6.5 10.5h4M8.5 8.5v4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' + hl('M4.6 9.4a4.6 4.6 0 0 1 2.6-2.6.7.7 0 0 1 .5 1.3 3.2 3.2 0 0 0-1.8 1.8.7.7 0 0 1-1.3-.5z')),
        book: sv('<path d="M3 5.5C5.6 4 8.8 4 12 6c3.2-2 6.4-2 9-.5v14c-2.6-1.4-5.8-1.4-9 .5-3.2-1.9-6.4-1.9-9-.5z" fill="#4d96ff"/><path d="M12 6v14" stroke="#2f74e8" stroke-width="1.2"/><path d="M5 7.5c2-.8 4-.6 5.6.4v10.4c-1.6-.9-3.6-1.1-5.6-.4z" fill="#fff"/><path d="M19 7.5c-2-.8-4-.6-5.6.4v10.4c1.6-.9 3.6-1.1 5.6-.4z" fill="#fff"/><circle cx="16.2" cy="12" r="1.8" fill="#ffc53d"/>'),
        medal: sv('<path d="M7 2h4l2 6H9zM17 2h-4l-2 6h4z" fill="#4d96ff"/><circle cx="12" cy="14.5" r="7" fill="#ffc53d" stroke="#e0951a" stroke-width="1.2"/><path d="M12 10.5l1.2 2.5 2.7.3-2 1.8.6 2.6-2.5-1.4-2.5 1.4.6-2.6-2-1.8 2.7-.3z" fill="#fff"/>'),
        bolt: sv('<path d="M13.5 2L4.5 13.5h6L9.5 22l10-12h-6.2z" fill="#ffc53d" stroke="#e0951a" stroke-width="1" stroke-linejoin="round"/>' + hl('M12.4 4.5l-5.4 7h1.6z')),
        hundred: sv('<circle cx="12" cy="12" r="10" fill="#ff5a5f"/><text x="12" y="15.6" text-anchor="middle" font-family="Outfit,system-ui,sans-serif" font-size="10" font-weight="800" fill="#fff">100</text>' + hl('M5 9.5a7.6 7.6 0 0 1 4.5-5 .8.8 0 0 1 .6 1.4A6 6 0 0 0 6.5 10a.8.8 0 0 1-1.5-.5z')),
        check: sv('<circle cx="12" cy="12" r="10" fill="#2BD48F"/><path d="M7 12.3l3.3 3.2L17.2 8.6" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
        cross: sv('<circle cx="12" cy="12" r="10.5" fill="#fff"/><circle cx="12" cy="12" r="9" fill="#FF3B4E"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>'),
        grid: sv('<rect x="3" y="3" width="8" height="8" rx="2.4" fill="#ff6b7a"/><rect x="13" y="3" width="8" height="8" rx="2.4" fill="#ffc53d"/><rect x="3" y="13" width="8" height="8" rx="2.4" fill="#2ec4b6"/><rect x="13" y="13" width="8" height="8" rx="2.4" fill="#4d96ff"/>'),
        q: sv('<circle cx="12" cy="12" r="9" fill="#c7d0e6"/><path d="M9.4 9.4a2.7 2.7 0 1 1 3.8 2.5c-.8.4-1.2.9-1.2 1.8v.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="#fff"/>'),
        panda: face('#f6f5ef', '#1b1b20', 'p', '#1a1214', '#ffffff'),
        bear: face('#a8683a', '#8a5230', '', '#2a1612', '#efc697'),
        koala: face('#9ba0ad', '#8a8f9c', 'k', '#2b2b35', '')
    };
    const MICO = { solo: () => ICO.balloon('#ff5a5f'), team: () => ICO.team, time: () => ICO.watch, surv: () => ICO.heart, tables: () => ICO.times, daily: () => ICO.cal };
    const TICO = { sums: 'abacus', seq: 'seq', cmp: 'cmp', count: 'apple', tens: 'tens', eo: 'die', dbl: 'dbl' };
    const BICO = { first: () => ICO.balloon('#ff5a5f'), s100: () => ICO.hundred, s500: () => ICO.medal, fire: () => ICO.fire, speed: () => ICO.bolt, surv: () => ICO.heart, team: () => ICO.team, daily: () => ICO.cal, tables: () => ICO.times, stick: () => ICO.book };
    const FICO = { bao: 'panda', coco: 'bear', kiki: 'koala' };
    const MCOL = { solo: '#ff5a5f', team: '#4d96ff', time: '#2ec4b6', surv: '#ff3b5c', tables: '#9b5de5', daily: '#ffb01f' };
    const ic = (s, cls) => '<span class="m3-ico' + (cls ? ' ' + cls : '') + '">' + s + '</span>';
    const starRow = (n) => '<span class="m3-st">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>';

    /* ===================== 3D: textures ===================== */
    const FONT = "Outfit,'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
    function cnv(w, h) { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; }
    function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
    function radialTex(T, stops, size) {
        const S = size || 128, c = cnv(S, S), x = c.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
        stops.forEach(s => g.addColorStop(s[0], s[1])); x.fillStyle = g; x.fillRect(0, 0, S, S);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function puffTex(T) {
        const S = 128, c = cnv(S, S), x = c.getContext('2d');
        for (let i = 0; i < 14; i++) {
            const a = Math.random() * Math.PI * 2, d = Math.random() * S * .2, px = S / 2 + Math.cos(a) * d, py = S / 2 + Math.sin(a) * d * .8, r = S * (.18 + Math.random() * .18);
            const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g; x.fillRect(0, 0, S, S);
        }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function furTex(T) {
        const S = 128, c = cnv(S, S), x = c.getContext('2d'), im = x.createImageData(S, S);
        for (let i = 0; i < S * S; i++) { const v = 110 + Math.random() * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
        x.putImageData(im, 0, 0);
        const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5); return t;
    }
    /* a number printed on a balloon: embossed white ink, a light pattern, an optional red cross stamp */
    function drawNum(c, v, col, o) {
        o = o || {}; const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
        const s = String(v), sign = /^[+−×÷<>=]$/.test(s);
        if (o.pat != null && !o.fly) {
            x.save(); x.fillStyle = 'rgba(255,255,255,.22)'; const k = o.pat % 3;
            for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, rx = w * .43, ry = h * .42, px = w / 2 + Math.cos(a) * rx, py = h / 2 + Math.sin(a) * ry;
                if (k === 0) { x.beginPath(); x.arc(px, py, 7, 0, Math.PI * 2); x.fill(); }
                else if (k === 1) { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 4 : 10, b2 = j / 10 * Math.PI * 2; x.lineTo(Math.cos(b2) * r, Math.sin(b2) * r); } x.fill(); x.restore(); }
                else { x.save(); x.translate(px, py); x.rotate(a); x.fillRect(-3, -9, 6, 18); x.restore(); } }
            x.restore();
        }
        let fs = sign ? 190 : s.length >= 3 ? 118 : s.length === 2 ? 158 : 180;
        x.font = '800 ' + fs + 'px ' + FONT; while (x.measureText(s).width > w * .82 && fs > 40) { fs -= 6; x.font = '800 ' + fs + 'px ' + FONT; }
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
        const cy = h / 2 + fs * .05;
        if (o.fly) { x.lineWidth = fs * .26; x.strokeStyle = '#1b2350'; x.strokeText(s, w / 2, cy); x.fillStyle = '#fff'; x.fillText(s, w / 2, cy); return; }
        x.lineWidth = fs * .15; x.strokeStyle = col || 'rgba(20,30,70,.55)'; x.strokeText(s, w / 2, cy + fs * .035);
        x.fillStyle = col || 'rgba(20,30,70,.55)'; x.fillText(s, w / 2, cy + fs * .05);
        x.fillStyle = '#ffffff'; x.fillText(s, w / 2, cy);
        x.save(); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, cy - fs * .5, 0, cy + fs * .5); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(180,195,230,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore();
        if (o.x) {
            x.save(); x.translate(w / 2, h / 2); x.rotate(-.12); x.lineCap = 'round'; const r = Math.min(w, h) * .36;
            x.lineWidth = 64; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke();
            x.lineWidth = 40; x.strokeStyle = '#FF3B4E'; x.stroke(); x.restore();
        }
        if (o.ok) { /* green check badge: "this is the one" */
            const r = Math.min(w, h) * .17, bx = w * .8, by = h * .2; x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, r + 7, 0, Math.PI * 2); x.fill();
            x.fillStyle = '#2BD48F'; x.beginPath(); x.arc(bx, by, r, 0, Math.PI * 2); x.fill(); x.lineCap = x.lineJoin = 'round'; x.lineWidth = r * .32; x.strokeStyle = '#fff';
            x.beginPath(); x.moveTo(bx - r * .5, by + r * .02); x.lineTo(bx - r * .1, by + r * .42); x.lineTo(bx + r * .55, by - r * .38); x.stroke(); x.restore();
        }
    }
    function darker(hex, k) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')'; }

    /* counting objects, drawn (no emoji on the panel) */
    function drawObj(x, e, cx, cy, r) {
        e = String(e || '').replace(/\uFE0F/g, '');
        const P = Math.PI, C = (px, py, rr, f) => { x.beginPath(); x.arc(px, py, rr, 0, P * 2); x.fillStyle = f; x.fill(); }, E = (px, py, rx, ry, f, a) => { x.beginPath(); x.ellipse(px, py, rx, ry, a || 0, 0, P * 2); x.fillStyle = f; x.fill(); };
        const R2 = (X, Y, w, h, rr, f) => { rrect(x, X, Y, w, h, rr); x.fillStyle = f; x.fill(); };
        const shine = (px, py, rr) => { x.save(); x.globalAlpha = .45; E(px, py, rr, rr * .6, '#fff', -.6); x.restore(); };
        x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
        x.shadowColor = 'rgba(20,40,90,.22)'; x.shadowBlur = r * .18; x.shadowOffsetY = r * .1;
        switch (e) {
            case '🍎': E(cx, cy + r * .08, r * .82, r * .78, '#ff4b4b'); x.shadowBlur = 0; x.strokeStyle = '#6b3f22'; x.lineWidth = r * .12; x.beginPath(); x.moveTo(cx, cy - r * .6); x.quadraticCurveTo(cx + r * .05, cy - r * .9, cx + r * .2, cy - r * 1); x.stroke(); E(cx + r * .38, cy - r * .82, r * .28, r * .13, '#3ddc84', -.5); shine(cx - r * .35, cy - r * .2, r * .2); break;
            case '🎈': x.strokeStyle = '#8a93ad'; x.lineWidth = r * .06; x.beginPath(); x.moveTo(cx, cy + r * .7); x.quadraticCurveTo(cx - r * .2, cy + r * .9, cx, cy + r * 1.1); x.stroke(); E(cx, cy - r * .1, r * .62, r * .78, '#ff5a7a'); x.shadowBlur = 0; x.beginPath(); x.moveTo(cx - r * .12, cy + r * .74); x.lineTo(cx + r * .12, cy + r * .74); x.lineTo(cx, cy + r * .6); x.fill(); shine(cx - r * .25, cy - r * .4, r * .17); break;
            case '🌟': case '⭐': x.beginPath(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, rr = i % 2 ? r * .42 : r * .95; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr + r * .05); } x.closePath(); x.fillStyle = '#ffc53d'; x.fill(); x.shadowBlur = 0; x.lineWidth = r * .08; x.strokeStyle = '#e0951a'; x.stroke(); shine(cx - r * .15, cy - r * .3, r * .13); break;
            case '🍬': x.fillStyle = '#ff6fae'; [-1, 1].forEach(s2 => { x.beginPath(); x.moveTo(cx + s2 * r * .42, cy); x.lineTo(cx + s2 * r * .98, cy - r * .42); x.lineTo(cx + s2 * r * .98, cy + r * .42); x.closePath(); x.fill(); }); C(cx, cy, r * .5, '#ff3d8b'); x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = r * .1; x.beginPath(); x.arc(cx, cy, r * .3, -1, 1.4); x.stroke(); break;
            case '🍪': C(cx, cy, r * .85, '#d99a55'); x.shadowBlur = 0; [[-.35, -.3], [.3, -.38], [.05, .1], [-.4, .32], [.4, .3]].forEach(q => C(cx + q[0] * r, cy + q[1] * r, r * .12, '#5a3420')); shine(cx - r * .4, cy - r * .5, r * .14); break;
            case '📘': R2(cx - r * .7, cy - r * .85, r * 1.4, r * 1.7, r * .16, '#2f74e8'); x.shadowBlur = 0; R2(cx - r * .55, cy - r * .85, r * .12, r * 1.7, 0, '#1d55b8'); R2(cx - r * .3, cy - r * .5, r * .8, r * .26, r * .08, '#fff'); R2(cx + r * .52, cy - r * .78, r * .14, r * 1.56, r * .05, '#fff8e6'); break;
            case '🚗': R2(cx - r * .9, cy - r * .2, r * 1.8, r * .62, r * .2, '#ff5a5f'); x.shadowBlur = 0; x.beginPath(); x.moveTo(cx - r * .5, cy - r * .2); x.lineTo(cx - r * .3, cy - r * .62); x.lineTo(cx + r * .35, cy - r * .62); x.lineTo(cx + r * .6, cy - r * .2); x.fillStyle = '#ff5a5f'; x.fill(); R2(cx - r * .22, cy - r * .52, r * .5, r * .28, r * .06, '#bfe6ff'); C(cx - r * .5, cy + r * .45, r * .24, '#2b2f45'); C(cx + r * .5, cy + r * .45, r * .24, '#2b2f45'); C(cx - r * .5, cy + r * .45, r * .1, '#c9d3ea'); C(cx + r * .5, cy + r * .45, r * .1, '#c9d3ea'); break;
            case '🐟': x.beginPath(); x.moveTo(cx + r * .45, cy); x.lineTo(cx + r * .98, cy - r * .45); x.lineTo(cx + r * .98, cy + r * .45); x.closePath(); x.fillStyle = '#ff9f1c'; x.fill(); E(cx - r * .12, cy, r * .66, r * .46, '#ffb547'); x.shadowBlur = 0; C(cx - r * .45, cy - r * .08, r * .1, '#1b1b20'); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = r * .07; x.beginPath(); x.arc(cx + r * .05, cy, r * .3, -1.1, 1.1); x.stroke(); break;
            case '🌸': for (let i = 0; i < 5; i++) { const a = -P / 2 + i * P * .4; E(cx + Math.cos(a) * r * .45, cy + Math.sin(a) * r * .45, r * .36, r * .28, '#ff8fc0', a); } x.shadowBlur = 0; C(cx, cy, r * .22, '#ffd23f'); break;
            case '✏': case '✏️': x.translate(cx, cy); x.rotate(-.8); R2(-r * .95, -r * .2, r * 1.4, r * .4, r * .06, '#ffc53d'); x.shadowBlur = 0; R2(-r * 1.02, -r * .2, r * .2, r * .4, r * .06, '#ff8fa8'); x.beginPath(); x.moveTo(r * .45, -r * .2); x.lineTo(r * .9, 0); x.lineTo(r * .45, r * .2); x.fillStyle = '#f2d3a8'; x.fill(); C(r * .82, 0, r * .07, '#2b2f45'); break;
            case '🥚': E(cx, cy + r * .05, r * .62, r * .82, '#fff8ea'); x.shadowBlur = 0; shine(cx - r * .22, cy - r * .35, r * .14); break;
            case '⚽': C(cx, cy, r * .85, '#fff'); x.shadowBlur = 0; x.fillStyle = '#2b2f45'; x.beginPath(); for (let i = 0; i < 5; i++) { const a = -P / 2 + i * P * .4; x.lineTo(cx + Math.cos(a) * r * .3, cy + Math.sin(a) * r * .3); } x.fill(); for (let i = 0; i < 5; i++) { const a = -P / 2 + i * P * .4; C(cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72, r * .16, '#2b2f45'); } x.lineWidth = r * .06; x.strokeStyle = '#c9d3ea'; x.beginPath(); x.arc(cx, cy, r * .85, 0, P * 2); x.stroke(); break;
            case '🦆': E(cx + r * .1, cy + r * .3, r * .8, r * .5, '#ffd23f'); C(cx - r * .32, cy - r * .3, r * .38, '#ffd23f'); x.shadowBlur = 0; x.beginPath(); x.moveTo(cx - r * .62, cy - r * .32); x.lineTo(cx - r * 1, cy - r * .2); x.lineTo(cx - r * .62, cy - r * .1); x.fillStyle = '#ff8a1c'; x.fill(); C(cx - r * .38, cy - r * .38, r * .07, '#1b1b20'); E(cx + r * .25, cy + r * .25, r * .35, r * .2, '#ffc21a', -.3); break;
            case '🧁': x.beginPath(); x.moveTo(cx - r * .62, cy); x.lineTo(cx + r * .62, cy); x.lineTo(cx + r * .45, cy + r * .9); x.lineTo(cx - r * .45, cy + r * .9); x.closePath(); x.fillStyle = '#4d96ff'; x.fill(); x.shadowBlur = 0; E(cx, cy - r * .1, r * .72, r * .38, '#ffb3d1'); E(cx, cy - r * .38, r * .48, r * .3, '#ffc6dd'); C(cx, cy - r * .75, r * .16, '#ff3b4e'); break;
            case '🐚': x.beginPath(); x.moveTo(cx, cy + r * .75); for (let i = 0; i <= 10; i++) { const a = P + i * P / 10; x.lineTo(cx + Math.cos(a) * r * .9, cy + r * .2 + Math.sin(a) * r * .9); } x.closePath(); x.fillStyle = '#ffb08a'; x.fill(); x.shadowBlur = 0; x.strokeStyle = '#e8805a'; x.lineWidth = r * .07; for (let i = 1; i < 6; i++) { const a = P + i * P / 6; x.beginPath(); x.moveTo(cx, cy + r * .75); x.lineTo(cx + Math.cos(a) * r * .85, cy + r * .2 + Math.sin(a) * r * .85); x.stroke(); } break;
            case '🪁': x.beginPath(); x.moveTo(cx, cy - r * .95); x.lineTo(cx + r * .65, cy - r * .1); x.lineTo(cx, cy + r * .6); x.lineTo(cx - r * .65, cy - r * .1); x.closePath(); x.fillStyle = '#9b5de5'; x.fill(); x.shadowBlur = 0; x.beginPath(); x.moveTo(cx, cy - r * .95); x.lineTo(cx + r * .65, cy - r * .1); x.lineTo(cx, cy - r * .1); x.fillStyle = '#ffc53d'; x.fill(); x.strokeStyle = '#ff5a7a'; x.lineWidth = r * .06; x.beginPath(); x.moveTo(cx, cy + r * .6); x.quadraticCurveTo(cx + r * .3, cy + r * .8, cx, cy + r * 1); x.stroke(); break;
            case '🍌': x.beginPath(); x.moveTo(cx - r * .85, cy - r * .3); x.quadraticCurveTo(cx - r * .2, cy + r * 1.1, cx + r * .85, cy - r * .35); x.quadraticCurveTo(cx - r * .1, cy + r * .45, cx - r * .85, cy - r * .3); x.fillStyle = '#ffd23f'; x.fill(); x.shadowBlur = 0; C(cx + r * .84, cy - r * .36, r * .08, '#6b3f22'); break;
            case '🖍': case '🖍️': x.translate(cx, cy); x.rotate(-.8); R2(-r * .9, -r * .22, r * 1.3, r * .44, r * .08, '#ff5a5f'); x.shadowBlur = 0; R2(-r * .5, -r * .22, r * .5, r * .44, 0, '#ff9aa0'); x.beginPath(); x.moveTo(r * .4, -r * .18); x.lineTo(r * .85, 0); x.lineTo(r * .4, r * .18); x.fillStyle = '#e8405a'; x.fill(); break;
            case '🤖': R2(cx - r * .62, cy - r * .55, r * 1.24, r * 1.1, r * .26, '#9fb3d6'); x.shadowBlur = 0; R2(cx - r * .45, cy - r * .35, r * .9, r * .5, r * .14, '#2b2f45'); C(cx - r * .2, cy - r * .1, r * .1, '#5ef0c3'); C(cx + r * .2, cy - r * .1, r * .1, '#5ef0c3'); x.strokeStyle = '#7f8db0'; x.lineWidth = r * .07; x.beginPath(); x.moveTo(cx, cy - r * .55); x.lineTo(cx, cy - r * .85); x.stroke(); C(cx, cy - r * .9, r * .1, '#ff5a5f'); R2(cx - r * .25, cy + r * .28, r * .5, r * .1, r * .05, '#5b6a8c'); break;
            default: C(cx, cy, r * .7, '#4d96ff'); shine(cx - r * .25, cy - r * .25, r * .16);
        }
        x.restore();
    }
    /* ===================== 3D: the puzzle panel, drawn from the puzzle's own HTML ===================== */
    const PCW = 1024, PCH = 448;
    const OPC = { '+': '#18b26b', '−': '#ff6a3d', '×': '#8e4dff', '÷': '#2f86ff', '=': '#7f8db0', '>': '#ff4f8b', '<': '#ff4f8b' };
    function parseQ(html) {
        const t = D.createElement('template'); t.innerHTML = html; const out = [];
        const tok = (n) => {
            if (n.nodeType === 3) { const s = n.textContent.trim(); return s ? { k: 'w', s } : null; }
            const c = n.className || '';
            if (/mg-hole/.test(c)) return { k: 'slot' };
            if (/mg-n/.test(c)) return { k: 'n', s: n.textContent };
            if (/mg-o/.test(c)) return { k: 'op', s: n.textContent };
            if (/mg-w/.test(c)) return { k: 'w', s: n.textContent };
            if (/mg-cm/.test(c)) return { k: 'cm', s: ',' };
            return { k: 'w', s: n.textContent };
        };
        [...t.content.children].forEach((el) => {
            const c = el.className || '';
            if (/mg-eq/.test(c)) out.push({ t: 'eq', sm: /\bsm\b/.test(c), toks: [...el.childNodes].map(tok).filter(Boolean) });
            else if (/mg-cnt/.test(c)) out.push({ t: 'cnt', toks: [...el.childNodes].map((n) => { if (n.nodeType !== 1) return null; if (/mg-hole/.test(n.className)) return { k: 'slot' }; if (n.tagName === 'B') return { k: 'op', s: n.textContent }; const m = n.textContent.match(/\p{Extended_Pictographic}\uFE0F?/gu) || []; return { k: 'emo', e: m[0] || '●', n: m.length }; }).filter(Boolean) });
            else if (/mg-tens/.test(c)) out.push({ t: 'tens', rods: el.querySelectorAll('.rod').length, cubes: el.querySelectorAll('.cube').length });
            else if (/mg-eo/.test(c)) { const b = el.querySelector('b'); out.push({ t: 'eo', word: b ? b.textContent : '' }); }
        });
        return out;
    }
    function drawPanel(c, q, fill) {
        const x = c.getContext('2d'); x.clearRect(0, 0, PCW, PCH);
        /* frosted face */
        rrect(x, 10, 10, PCW - 20, PCH - 20, 64);
        let g = x.createLinearGradient(0, 0, 0, PCH); g.addColorStop(0, 'rgba(255,255,255,.90)'); g.addColorStop(1, 'rgba(236,245,255,.80)'); x.fillStyle = g; x.fill();
        x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.95)'; x.stroke();
        rrect(x, 22, 22, PCW - 44, PCH * .42, 52); g = x.createLinearGradient(0, 22, 0, PCH * .45); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fill();
        x.textAlign = 'left'; x.textBaseline = 'middle';
        const blocks = q ? parseQ(q.html) : [];
        const hintH = q && q.hint ? 84 : 0, top = 30, bot = PCH - 24 - hintH, availW = PCW - 100;
        let slot = null;
        const fillTxt = fill ? fill.v : null;
        const font = (wgt, s) => { x.font = wgt + ' ' + s + 'px ' + FONT; };
        function slotW(F) { font(800, F); return Math.max(F * .92, (fillTxt ? x.measureText(fillTxt).width : x.measureText('00').width * .8) + F * .42); }
        function drawSlot(cx, cy, w, h, F) {
            slot = { x: cx, y: cy, w, h };
            x.save(); rrect(x, cx - w / 2, cy - h / 2, w, h, h * .26);
            if (!fill) {
                x.shadowColor = 'rgba(255,184,0,.85)'; x.shadowBlur = 34; const gg = x.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gg.addColorStop(0, '#fff7d1'); gg.addColorStop(1, '#ffd65a'); x.fillStyle = gg; x.fill(); x.shadowBlur = 0;
                x.setLineDash([F * .16, F * .1]); x.lineWidth = 6; x.strokeStyle = '#ffae00'; x.stroke(); x.setLineDash([]);
                font(800, F * .9); x.textAlign = 'center'; x.fillStyle = '#c46d00'; x.fillText('?', cx, cy + F * .05);
            } else {
                const ok = fill.cls !== 'shown', gg = x.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
                if (ok) { gg.addColorStop(0, '#45e0a0'); gg.addColorStop(1, '#10a56b'); x.shadowColor = 'rgba(30,200,130,.7)'; } else { gg.addColorStop(0, '#ffc46b'); gg.addColorStop(1, '#ff9520'); x.shadowColor = 'rgba(255,150,30,.7)'; }
                x.shadowBlur = 30; x.fillStyle = gg; x.fill(); x.shadowBlur = 0; x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
                font(800, F * (fillTxt.length > 2 ? .78 : .9)); x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(fillTxt, cx, cy + F * .05);
            }
            x.restore(); x.textAlign = 'left';
        }
        /* measure + draw one equation row */
        function eqRow(toks, F0) {
            const gap = F0 * .16;
            const meas = (F) => toks.map((t) => {
                if (t.k === 'slot') return { t, w: slotW(F) };
                if (t.k === 'n') { font(800, F); return { t, w: x.measureText(t.s).width }; }
                if (t.k === 'op') { font(700, F * .86); return { t, w: x.measureText(t.s).width }; }
                if (t.k === 'cm') { font(800, F * .8); return { t, w: x.measureText(',').width * .8 }; }
                font(700, F * .5); return { t, w: x.measureText(t.s).width };
            });
            let F = F0, m = meas(F), tw = m.reduce((a, b) => a + b.w, 0) + gap * (m.length - 1);
            if (tw > availW) { F = F0 * availW / tw; m = meas(F); tw = m.reduce((a, b) => a + b.w, 0) + gap * F / F0 * (m.length - 1); }
            const g2 = gap * F / F0;
            return { h: F * 1.2, draw(cy) {
                let px = (PCW - tw) / 2;
                m.forEach((it) => {
                    const t = it.t;
                    if (t.k === 'slot') drawSlot(px + it.w / 2, cy, it.w, F * 1.08, F);
                    else if (t.k === 'n') { font(800, F); x.fillStyle = '#16305f'; x.fillText(t.s, px, cy + F * .05); }
                    else if (t.k === 'op') { font(700, F * .86); x.fillStyle = OPC[t.s] || '#7f8db0'; x.fillText(t.s, px, cy + F * .04); }
                    else if (t.k === 'cm') { font(800, F * .8); x.fillStyle = '#8b98b8'; x.fillText(',', px, cy + F * .12); }
                    else { font(700, F * .5); x.fillStyle = '#4a5d86'; x.fillText(t.s, px, cy + F * .04); }
                    px += it.w + g2;
                });
            } };
        }
        const rows = [];
        blocks.forEach((b) => {
            if (b.t === 'eq') rows.push(eqRow(b.toks, b.sm ? (blocks.length > 1 ? 92 : 120) : (b.toks.length > 7 ? 120 : 150)));
            else if (b.t === 'eo') {
                const F = 100; rows.push({ h: F * 1.3, draw(cy) {
                    const a = 'Pop the ', w = b.word, z = ' number!'; font(700, F); const wa = x.measureText(a).width, wz = x.measureText(z).width; font(800, F); const ww = x.measureText(w).width;
                    let sc = Math.min(1, availW / (wa + ww + wz)); const F2 = F * sc; font(700, F2); const A = x.measureText(a).width, Z = x.measureText(z).width; font(800, F2); const WW = x.measureText(w).width;
                    let px = (PCW - (A + WW + Z)) / 2; font(700, F2); x.fillStyle = '#16305f'; x.fillText(a, px, cy); px += A;
                    const col = w === 'odd' ? '#8e4dff' : '#13a96a'; rrect(x, px - 10, cy - F2 * .62, WW + 20, F2 * 1.2, F2 * .3); x.fillStyle = col + '22'; x.fill();
                    font(800, F2); x.fillStyle = col; x.fillText(w, px, cy); px += WW; font(700, F2); x.fillStyle = '#16305f'; x.fillText(z, px, cy);
                } });
            } else if (b.t === 'tens') {
                const rw = 30, rh = 150, gap = 12, cw = 30, cols = Math.min(5, Math.max(1, b.cubes));
                const wR = b.rods * (rw + gap), wC = b.cubes ? Math.ceil(b.cubes / 5) * 0 + cols * (cw + 6) : 0, tot = wR + (b.cubes ? 30 + wC : 0);
                rows.push({ h: rh + 16, draw(cy) {
                    let px = (PCW - tot) / 2; const y0 = cy - rh / 2;
                    for (let i = 0; i < b.rods; i++) {
                        rrect(x, px, y0, rw, rh, 8); const gg = x.createLinearGradient(px, 0, px + rw, 0); gg.addColorStop(0, '#7db6ff'); gg.addColorStop(1, '#2f74e8'); x.fillStyle = gg; x.fill();
                        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; for (let k = 1; k < 10; k++) { x.beginPath(); x.moveTo(px + 3, y0 + k * rh / 10); x.lineTo(px + rw - 3, y0 + k * rh / 10); x.stroke(); }
                        px += rw + gap;
                    }
                    if (b.cubes) {
                        px += 30; const rowsC = Math.ceil(b.cubes / 5), yb = cy + rh / 2;
                        for (let i = 0; i < b.cubes; i++) { const cx2 = px + (i % 5) * (cw + 6), cy2 = yb - (Math.floor(i / 5) + 1) * (cw + 6) + 6; rrect(x, cx2, cy2, cw, cw, 7); const gg = x.createLinearGradient(0, cy2, 0, cy2 + cw); gg.addColorStop(0, '#ffc15e'); gg.addColorStop(1, '#ff8a1c'); x.fillStyle = gg; x.fill(); }
                        void rowsC;
                    }
                } });
            } else if (b.t === 'cnt') {
                /* groups of objects in neat grids, with + = and the slot inline */
                const lay = (E) => b.toks.map((t) => {
                    if (t.k === 'emo') { const cols = Math.min(t.n, b.toks.length > 1 ? 3 : 5), rws = Math.ceil(t.n / cols); return { t, w: cols * E * 1.12, h: rws * E * 1.12, cols }; }
                    if (t.k === 'op') return { t, w: E * .9, h: E };
                    return { t, w: slotW(E * 1.3), h: E * 1.4 };
                });
                const maxH = (bot - top) - (blocks.length > 1 ? 150 : 0);
                let E = 64, L2 = lay(E), tw = L2.reduce((a, b) => a + b.w, 0) + 18 * (L2.length - 1), th = Math.max(...L2.map(l => l.h));
                const sc = Math.min(1.25, availW / tw, maxH / th); E *= sc; L2 = lay(E); tw = L2.reduce((a, b) => a + b.w, 0) + 18 * sc * (L2.length - 1); th = Math.max(...L2.map(l => l.h));
                rows.push({ h: th, draw(cy) {
                    let px = (PCW - tw) / 2;
                    L2.forEach((it) => {
                        const t = it.t;
                        if (t.k === 'emo') { for (let i = 0; i < t.n; i++) { const cx2 = px + (i % it.cols + .5) * E * 1.12, cy2 = cy - it.h / 2 + (Math.floor(i / it.cols) + .5) * E * 1.12; drawObj(x, t.e, cx2, cy2, E * .5); } }
                        else if (t.k === 'op') { font(800, E * 1.1); x.fillStyle = OPC[t.s] || '#7f8db0'; x.textAlign = 'center'; x.fillText(t.s, px + it.w / 2, cy + E * .04); x.textAlign = 'left'; }
                        else drawSlot(px + it.w / 2, cy, it.w, E * 1.36, E * 1.3);
                        px += it.w + 18 * sc;
                    });
                } });
            }
        });
        const gapY = 18, totH = rows.reduce((a, r) => a + r.h, 0) + gapY * Math.max(0, rows.length - 1);
        let cy = top + Math.max(0, (bot - top - totH) / 2);
        rows.forEach((r) => { r.draw(cy + r.h / 2); cy += r.h + gapY; });
        if (hintH) { font(700, 48); x.textAlign = 'center'; x.fillStyle = '#2b3a63'; let hs = q.hint; while (x.measureText(hs).width > PCW - 120 && hs.length > 10) hs = hs.slice(0, -2); x.fillText(hs, PCW / 2, PCH - 24 - hintH / 2); x.textAlign = 'left'; }
        return slot;
    }

    /* ===================== 3D: the scene ===================== */
    const PAL = {
        day: { top: 0x1766e0, bot: 0x9fe8ff, fog: 0xa6dcff, hill: [0x86c3b0, 0x5db86a, 0x49ad52], sun: 0xfff1c4, stars: 0, moon: 0, hemi: 0xdff1ff, gnd: 0x9bb7e8, key: 0xfff6e5, keyI: 2.3, hemiI: .62, cloud: 0xffffff, env: 'sunny', envI: .9 },
        dusk: { top: 0x3346ad, bot: 0xffa654, fog: 0xf5b07e, hill: [0xb7898f, 0x8f9157, 0x6f8c45], sun: 0xffb066, stars: .3, moon: 0, hemi: 0xffd6b8, gnd: 0x9a7ab8, key: 0xffc58a, keyI: 2.1, hemiI: .6, cloud: 0xffdcc6, env: 'sunset', envI: .85 },
        night: { top: 0x060b2e, bot: 0x2a3590, fog: 0x2b357c, hill: [0x2e3f72, 0x24405e, 0x1f4250], sun: 0xdfe6ff, stars: 1, moon: 1, hemi: 0x93a0ff, gnd: 0x2a2f5a, key: 0xb9c8ff, keyI: .9, hemiI: .55, cloud: 0x8a97cf, env: 'night_city', envI: .6 }
    };
    const CZ = 12, FOV = 40, TANH = Math.tan(FOV / 2 * Math.PI / 180), VH = 2 * CZ * TANH;
    /* painted cloud: lumpy top, flat bottom, warm rim on top, cool shade below */
    function cloudTex(T, seed) {
        const W2 = 512, H2 = 256, c = cnv(W2, H2), x = c.getContext('2d'), rnd = seeded(seed * 977 + 13), base = 196;
        x.save(); x.beginPath(); const n = 6 + Math.floor(rnd() * 3), bumps = [];
        for (let i = 0; i < n; i++) { const u = (i + .5) / n, cx = 60 + u * (W2 - 120), r = (34 + rnd() * 46) * (1 - Math.abs(u - .5) * .9) + 26; bumps.push([cx, base - r * .55 - rnd() * 20, r]); }
        bumps.forEach(b => { x.moveTo(b[0] + b[2], b[1]); x.arc(b[0], b[1], b[2], 0, Math.PI * 2); });
        x.rect(70, base - 70, W2 - 140, 70); x.moveTo(70, base); x.arc(70, base - 34, 34, 0, Math.PI * 2); x.moveTo(W2 - 70, base); x.arc(W2 - 70, base - 34, 34, 0, Math.PI * 2);
        x.clip(); const g = x.createLinearGradient(0, 30, 0, base); g.addColorStop(0, '#ffffff'); g.addColorStop(.62, '#f6f8ff'); g.addColorStop(1, '#c3cfec'); x.fillStyle = g; x.fillRect(0, 0, W2, base);
        bumps.forEach(b => { const gg = x.createRadialGradient(b[0] - b[2] * .3, b[1] - b[2] * .45, 2, b[0], b[1], b[2] * 1.1); gg.addColorStop(0, 'rgba(255,248,226,.9)'); gg.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(b[0] - b[2] * 1.2, b[1] - b[2] * 1.2, b[2] * 2.4, b[2] * 2.4); });
        const sh = x.createLinearGradient(0, base - 34, 0, base); sh.addColorStop(0, 'rgba(150,165,210,0)'); sh.addColorStop(1, 'rgba(150,165,210,.55)'); x.fillStyle = sh; x.fillRect(0, base - 34, W2, 34);
        x.restore();
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    /* soft round ring and a little star for flashes and trails */
    function ringTex(T) { return radialTex(T, [[0, 'rgba(255,255,255,0)'], [.62, 'rgba(255,255,255,0)'], [.76, 'rgba(255,255,255,1)'], [.86, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']], 128); }
    function starTex(T) {
        const S2 = 64, c = cnv(S2, S2), x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,240,190,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); x.fillStyle = g; x.fillRect(0, 0, S2, S2);
        x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 18; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fillStyle = '#fff'; x.fill();
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function moonTex(T) {
        const S2 = 256, c = cnv(S2, S2), x = c.getContext('2d');
        let g = x.createRadialGradient(128, 128, 40, 128, 128, 128); g.addColorStop(0, 'rgba(220,230,255,.55)'); g.addColorStop(.5, 'rgba(200,215,255,.12)'); g.addColorStop(1, 'rgba(200,215,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S2, S2);
        x.beginPath(); x.arc(128, 128, 46, 0, Math.PI * 2); g = x.createRadialGradient(112, 112, 6, 128, 128, 48); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe5f7'); x.fillStyle = g; x.fill();
        [[110, 118, 9], [142, 140, 12], [134, 104, 6], [116, 150, 5]].forEach(k => { x.beginPath(); x.arc(k[0], k[1], k[2], 0, Math.PI * 2); x.fillStyle = 'rgba(170,182,215,.5)'; x.fill(); });
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    /* the near meadow: grass noise, a winding sandy path and flowers, painted in the sphere's visible UV window */
    function meadowTex(T, path) {
        const W2 = 1024, H2 = 512, c = cnv(W2, H2), x = c.getContext('2d'), rnd = seeded(path ? 7 : 3);
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, W2, H2);
        for (let i = 0; i < 2600; i++) { const px = rnd() * W2, py = rnd() * H2 * .5, v = rnd(); x.fillStyle = v < .5 ? 'rgba(40,110,40,.10)' : 'rgba(255,255,200,.10)'; x.fillRect(px, py, 3 + rnd() * 5, 2 + rnd() * 3); }
        if (path) {
            x.strokeStyle = '#f2dcae'; x.lineCap = 'round'; x.beginPath(); x.moveTo(W2 * .3, H2 * .5); x.bezierCurveTo(W2 * .18, H2 * .36, W2 * .34, H2 * .22, W2 * .25, H2 * .05);
            x.lineWidth = 64; x.stroke(); x.strokeStyle = '#ffeccc'; x.lineWidth = 34; x.stroke();
        }
        /* grass tufts: short dark and light blades, then small flower clusters (no ring shapes) */
        for (let i = 0; i < 2200; i++) { const px = rnd() * W2, py = H2 * (.02 + rnd() * .48), hh = 4 + rnd() * 7; x.strokeStyle = rnd() < .6 ? 'rgba(30,90,30,.22)' : 'rgba(230,255,190,.22)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - .5) * 4, py - hh); x.stroke(); }
        const fc = ['#ffffff', '#ffd23f', '#ff9cc8', '#ff7a88', '#c3b2ff'];
        for (let i = 0; i < 70; i++) { const cx = rnd() * W2 * .5, cy = H2 * (.05 + rnd() * .42), col = fc[i % fc.length], n = 3 + (rnd() * 5 | 0); x.fillStyle = col; for (let k = 0; k < n; k++) { x.beginPath(); x.arc(cx + (rnd() - .5) * 26, cy + (rnd() - .5) * 12, 1.4 + rnd() * 1.6, 0, Math.PI * 2); x.fill(); } }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    const tintGeo = (T, g, hex) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), cc = new T.Color(hex); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    /* balloons: translucent latex (own colour glows a little, more at the bottom) + a thin fresnel rim */
    function latex(sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * (0.12 + 0.24 * clamp(-normal.y, 0.0, 1.0)) + vec3(1.0, 0.96, 0.92) * fr * 0.3; }');
    }
    function build(st) {
        const T = st.T, sc = st.scene, low = st.tier === 'low';
        const S = { T, st, low, t: 0, hs: 0, anims: [], balloons: [], pal: 'day', k: 0.01, port: false, wind: 0, envName: '', look: new T.Vector3(), tmpV: new T.Vector3(), tmpV2: new T.Vector3(), tmpV3: new T.Vector3(), tmpC: new T.Color(), m4: new T.Matrix4(), q4: new T.Quaternion(), e4: new T.Euler(), s4: new T.Vector3(), p4: new T.Vector3() };
        st.camera.fov = FOV; st.camera.far = 300; st.camera.position.set(0, 0, CZ); st.camera.lookAt(0, 0, 0); st.camera.updateProjectionMatrix();
        if (sc.environment) sc.environmentIntensity = .6;
        S.camX = G3.spring(0, 'gentle'); S.camY = G3.spring(0, 'gentle');
        /* sky + light */
        S.sky = G3.H.sky(st, PAL.day.top, PAL.day.bot, { pow: .55, r: 200 });
        S.skyA = S.sky.material.uniforms.a.value; S.skyB = S.sky.material.uniforms.b.value;
        sc.fog = new T.Fog(PAL.day.fog, 40, 200);
        S.li = G3.H.studio(st, { sky: PAL.day.hemi, ground: PAL.day.gnd, hemi: PAL.day.hemiI, key: PAL.day.key, keyI: PAL.day.keyI, rim: 0xffd1f0, rimI: .8 });
        S.li.key.position.set(6, 10, 8); S.li.key.castShadow = false;
        /* a small sun in the corner (no bloom wash) and a moon for the night */
        S.glowTex = radialTex(T, [[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,252,236,.95)'], [.3, 'rgba(255,240,200,.35)'], [.6, 'rgba(255,230,180,.08)'], [1, 'rgba(255,220,160,0)']], 256);
        S.sun = new T.Sprite(new T.SpriteMaterial({ map: S.glowTex, color: PAL.day.sun, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: .5 }));
        S.sun.scale.set(18, 18, 1); sc.add(S.sun);
        S.sunCore = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ color: 0xfffbe8, fog: false, transparent: true, opacity: .95 }));
        sc.add(S.sunCore);
        S.moon = new T.Sprite(new T.SpriteMaterial({ map: moonTex(T), transparent: true, depthWrite: false, fog: false, opacity: 0 })); S.moon.scale.set(14, 14, 1); sc.add(S.moon);
        /* twinkling stars */
        { const n = 320, p = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 280; p[i * 3 + 1] = Math.random() * 100 - 10; p[i * 3 + 2] = -120 - Math.random() * 40; ph[i] = Math.random() * 6.28; }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ph', new T.BufferAttribute(ph, 1));
            S.starU = { t: { value: 0 }, op: { value: 0 }, px: { value: 1 } };
            S.stars = new T.Points(g, new T.ShaderMaterial({ uniforms: S.starU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
                vertexShader: 'attribute float ph;uniform float t;uniform float px;varying float vA;void main(){vA=.45+.55*sin(t*(1.2+fract(ph)*2.)+ph*7.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.6+2.2*fract(ph*3.1))*px*(.7+.5*vA);}',
                fragmentShader: 'uniform float op;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=smoothstep(.5,.0,r);a+=smoothstep(.06,0.,abs(d.x))*smoothstep(.5,.1,abs(d.y))*.5+smoothstep(.06,0.,abs(d.y))*smoothstep(.5,.1,abs(d.x))*.5;gl_FragColor=vec4(vec3(1.,.97,.9)*a*vA*op,1.);}' }));
            S.stars.frustumCulled = false; sc.add(S.stars); }
        /* hills: far and middle layers instanced, the near meadow painted */
        const hg = new T.SphereGeometry(1, low ? 28 : 56, low ? 12 : 22);
        S.hills = [];
        const HL = [{ z: -100, n: 5, f: .3 }, { z: -68, n: 4, f: .22 }, { z: -42, n: 3, f: .14 }];
        S.hillMats = HL.map((l, li) => new T.MeshStandardMaterial({ color: PAL.day.hill[li], roughness: .95, metalness: 0 }));
        S.hillInst = [];
        HL.forEach((l, li) => {
            if (li < 2) { const im = new T.InstancedMesh(hg, S.hillMats[li], l.n); im.frustumCulled = false; sc.add(im); S.hillInst[li] = im; for (let i = 0; i < l.n; i++) S.hills.push({ userData: { li, i, n: l.n, z: l.z, f: l.f, r: .55 + Math.random() * .6, w: .8 + Math.random() * .5 }, position: new T.Vector3(), scale: new T.Vector3(1, 1, 1), im }); }
        });
        S.meadow = [meadowTex(T, false), meadowTex(T, true)];
        S.nearMats = [0, 1].map(k => new T.MeshStandardMaterial({ color: PAL.day.hill[2], map: S.meadow[k], roughness: .92, metalness: 0 }));
        for (let i = 0; i < 3; i++) { const h = new T.Mesh(hg, S.nearMats[i === 1 ? 1 : 0]); h.userData = { li: 2, i, n: 3, z: -42, f: .14, r: .55 + Math.random() * .5, w: .9 + Math.random() * .3 }; sc.add(h); S.hills.push(h); }
        G3.pbr(T, 'grass', { repeat: [10, 5] }).then((p) => { if (!p || !SC || SC !== S) return; S.nearMats.forEach(m => { if (p.normalMap) { m.normalMap = p.normalMap; m.normalScale = new T.Vector2(.6, .6); } if (p.roughnessMap) m.roughnessMap = p.roughnessMap; m.needsUpdate = true; }); });
        /* a windmill and a little village on the middle hills */
        { const parts = [];
            const tw = new T.CylinderGeometry(.55, .95, 4.2, 12); tw.translate(0, 2.1, 0); parts.push(tintGeo(T, tw, 0xf5ead8));
            const cap = new T.ConeGeometry(.85, 1.2, 12); cap.translate(0, 4.75, 0); parts.push(tintGeo(T, cap, 0xd9674f));
            const door = new T.BoxGeometry(.5, .8, .1); door.translate(0, .4, .86); parts.push(tintGeo(T, door, 0x7a4a2e));
            [[-3.2, 0, .9, 1.1, 0xfff2df, 0xe07a5f], [-4.9, 0, .7, .9, 0xffe7c9, 0x4d7bd6], [2.6, 0, .8, 1, 0xfff6ea, 0xe0a040]].forEach(h => { const b = new T.BoxGeometry(h[2] * 1.6, h[3], h[2] * 1.2); b.translate(h[0], h[3] / 2, 0); parts.push(tintGeo(T, b, h[4])); const r = new T.ConeGeometry(h[2] * 1.25, h[3] * .8, 4); r.rotateY(Math.PI / 4); r.scale(1.15, 1, .85); r.translate(h[0], h[3] + h[3] * .4, 0); parts.push(tintGeo(T, r, h[5])); });
            S.mill = new T.Mesh(T.mergeGeometries(parts), new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 })); parts.forEach(g => g.dispose()); sc.add(S.mill);
            const bl = []; for (let i = 0; i < 4; i++) { const g = new T.BoxGeometry(.32, 2.5, .06); g.translate(0, 1.4, 0); g.rotateZ(i * Math.PI / 2); bl.push(g); } const hub = new T.CylinderGeometry(.2, .2, .2, 10); hub.rotateX(Math.PI / 2); bl.push(hub);
            S.blades = new T.Mesh(T.mergeGeometries(bl), new T.MeshStandardMaterial({ color: 0xfaf3e6, roughness: .8 })); bl.forEach(g => g.dispose()); sc.add(S.blades); }
        /* trees with trunks: round clusters and pines, swaying */
        { const nT = low ? 8 : 14;
            const parts = [[0, 1.5, 0, .85], [-.55, 1.1, .1, .6], [.55, 1.15, -.05, .62], [.1, 2.05, 0, .55]].map(p => { const g = new T.IcosahedronGeometry(p[3], 1); g.translate(p[0], p[1], p[2]); return g; });
            const crownA = T.mergeGeometries(parts); parts.forEach(g => g.dispose());
            const c1 = new T.ConeGeometry(.85, 1.5, 9); c1.translate(0, 1.3, 0); const c2 = new T.ConeGeometry(.65, 1.2, 9); c2.translate(0, 2.1, 0); const crownB = T.mergeGeometries([c1, c2]); c1.dispose(); c2.dispose();
            const trunk = new T.CylinderGeometry(.11, .16, 1.1, 7); trunk.translate(0, .55, 0);
            const cm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, flatShading: true });
            S.treeA = new T.InstancedMesh(crownA, cm, nT); S.treeB = new T.InstancedMesh(crownB, cm, nT); S.trunks = new T.InstancedMesh(trunk, new T.MeshStandardMaterial({ color: 0x7a4f30, roughness: .9 }), nT);
            [S.treeA, S.treeB, S.trunks].forEach(m => { m.frustumCulled = false; sc.add(m); });
            const tc = [0x3f9b4f, 0x4aa85a, 0x2f8a4a, 0x5ab35a, 0x3a8f60];
            S.treeSeed = Array.from({ length: nT }, (_, i) => ({ u: Math.random(), s: .6 + Math.random() * .6, b: Math.random() < .35, ph: Math.random() * 6, x: 0, y: 0, z: 0 }));
            S.treeSeed.forEach((d, i) => { S.treeA.setColorAt(i, S.tmpC.set(tc[i % tc.length])); S.treeB.setColorAt(i, S.tmpC.set(tc[(i + 2) % tc.length]).multiplyScalar(.85)); });
            S.treeA.instanceColor.needsUpdate = true; S.treeB.instanceColor.needsUpdate = true; S.treeMat = cm; }
        /* painted clouds, one sprite each */
        S.cloudTex = [0, 1, 2, 3].map(i => cloudTex(T, i + 1));
        S.clouds = [];
        const nC = low ? 4 : 9;
        for (let i = 0; i < nC; i++) {
            const z = -24 - Math.random() * 60, wd = 10 + Math.random() * 9;
            const s = new T.Sprite(new T.SpriteMaterial({ map: S.cloudTex[i % 4], transparent: true, depthWrite: false, color: 0xffffff }));
            s.scale.set(wd, wd / 2, 1); s.renderOrder = -1;
            s.position.set((Math.random() - .5) * 80, 0, z); s.userData = { z, v: .25 + Math.random() * .45, fy: .3 + Math.random() * .62 };
            sc.add(s); S.clouds.push(s);
        }
        /* birds: one instanced mesh of wings */
        S.birds = [];
        { const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, .9, .14, -.1, .25, 0, .3]), 3)); wg.computeVertexNormals();
            const nb = low ? 3 : 5; S.birdIM = new T.InstancedMesh(wg, new T.MeshBasicMaterial({ color: 0x2a3657, side: T.DoubleSide }), nb * 2); S.birdIM.frustumCulled = false; sc.add(S.birdIM);
            for (let i = 0; i < nb; i++) { const z = -30 - Math.random() * 25; S.birds.push({ x: (Math.random() - .5) * 60, y: 0, z, s: .7 + Math.random() * .4, v: 1.4 + Math.random() * 1.2, ph: Math.random() * 6, fy: .6 + Math.random() * .28, dir: Math.random() < .5 ? 1 : -1 }); } }
        /* the glass puzzle panel: clear-coated glass, no transmission pass */
        S.pc = cnv(PCW, PCH); S.ptex = new T.CanvasTexture(S.pc); S.ptex.colorSpace = T.SRGBColorSpace; S.ptex.anisotropy = 8;
        S.panel = new T.Group(); sc.add(S.panel);
        S.glassMat = new T.MeshPhysicalMaterial({ color: 0xe6f2ff, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .55, envMapIntensity: 1.4, specularIntensity: 1 });
        S.glass = new T.Mesh(new T.BoxGeometry(1, 1, 1), S.glassMat); S.panel.add(S.glass);
        S.faceMat = new T.MeshBasicMaterial({ map: S.ptex, transparent: true, toneMapped: false, depthWrite: false });
        S.face = new T.Mesh(new T.PlaneGeometry(1, 1), S.faceMat); S.face.renderOrder = 2; S.panel.add(S.face);
        S.slotGlow = new T.Sprite(new T.SpriteMaterial({ map: S.glowTex, color: 0xffc83a, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: .4, fog: false }));
        S.slotGlow.renderOrder = 3; S.panel.add(S.slotGlow); S.sgO = 0; S.sgT = .4;
        S.snc = cnv(320, 256); S.sntex = new T.CanvasTexture(S.snc); S.sntex.colorSpace = T.SRGBColorSpace;
        S.sn = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: S.sntex, transparent: true, toneMapped: false, depthWrite: false, depthTest: false })); S.sn.renderOrder = 4; S.sn.visible = false; S.panel.add(S.sn);
        S.snS = G3.spring(1, { k: 260, c: 11 });
        S.pw = 1; S.ph = 1; S.slot = null; S.pSize = '';
        S.pX = G3.spring(0, 'gentle'); S.pY = G3.spring(6, 'gentle'); S.pS = G3.spring(0, 'gentle'); S.pO = 0; S.swap = null; S.pVis = 0;
        /* balloons: body + knot + lip in one mesh */
        const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30, th = t * Math.PI; const r = Math.max(.002, Math.sin(th) * (.8 + .2 * t) * (1 + .05 * Math.sin(th * 2))); const y = -Math.cos(th) * 1.1 - .1 * Math.pow(1 - t, 3); prof.push(new T.Vector2(r, y)); }
        { const lathe = new T.LatheGeometry(prof, low ? 24 : 40), kn = new T.ConeGeometry(.11, .16, 12); kn.rotateX(Math.PI); kn.translate(0, -1.26, 0);
            const lip = new T.TorusGeometry(.085, .035, 8, 16); lip.rotateX(Math.PI / 2); lip.translate(0, -1.2, 0);
            S.bGeo = T.mergeGeometries([lathe, kn, lip]); [lathe, kn, lip].forEach(g => g.dispose()); }
        const rAt = (y) => { for (let i = 1; i < prof.length; i++) { if (prof[i].y >= y) { const a = prof[i - 1], b = prof[i], k = (y - a.y) / Math.max(1e-5, b.y - a.y); return a.x + (b.x - a.x) * k; } } return 0; };
        S.dGeo = new T.PlaneGeometry(1.3, 1.08, 18, 14);
        { const p = S.dGeo.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i) + .06, r = rAt(Y); p.setXYZ(i, X, Y, Math.sqrt(Math.max(r * r - X * X, .0004)) + .014); } S.dGeo.computeVertexNormals(); }
        S.hitGeo = new T.SphereGeometry(1.3, 10, 8);
        S.hitMat = new T.MeshBasicMaterial({ visible: false });
        S.strMat = new T.MeshStandardMaterial({ color: 0xfff4e2, roughness: .55, side: T.DoubleSide, emissive: 0x302820 });
        const NS = 14; S.NS = NS;
        const idx = []; for (let i = 0; i < NS - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        for (let i = 0; i < 16; i++) {
            const mat = new T.MeshPhysicalMaterial({ color: 0xff5a5f, roughness: .18, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.1, emissive: 0x000000 });
            mat.onBeforeCompile = latex; mat.customProgramCacheKey = () => 'm3latex';
            const grp = new T.Group(), body = new T.Mesh(S.bGeo, mat);
            const dc = cnv(300, 256), dt = new T.CanvasTexture(dc); dt.colorSpace = T.SRGBColorSpace; dt.anisotropy = 4;
            const dm = new T.MeshStandardMaterial({ map: dt, transparent: true, roughness: .3, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
            const decal = new T.Mesh(S.dGeo, dm); decal.renderOrder = 1;
            const hit = new T.Mesh(S.hitGeo, S.hitMat);
            grp.add(body, decal, hit); grp.visible = false; sc.add(grp);
            const sg = new T.BufferGeometry(), sp = new Float32Array(NS * 2 * 3); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setIndex(idx);
            sg.setAttribute('normal', new T.BufferAttribute(new Float32Array(NS * 2 * 3).fill(0).map((v, j) => j % 3 === 2 ? 1 : 0), 3));
            const str = new T.Mesh(sg, S.strMat); str.frustumCulled = false; str.visible = false; sc.add(str);
            const b = { i, grp, body, decal, dc, dt, dm, mat, hit, str, sg, sp, P: new Float32Array(NS * 3), Q: new Float32Array(NS * 3),
                x: G3.spring(0, 'gentle'), y: G3.spring(-10, 'gentle'), rz: G3.spring(0, { k: 90, c: 5 }), sc: G3.spring(1, 'bouncy'),
                st: 'off', v: '', col: '#ff5a5f', s: .5, z: 0, f: 1, ph: 0, delay: 0, grey: 0, glow: 0, red: 0, shk: 0, sx: 1, sy: 1, fall: 0, clickable: false, deco: false };
            hit.userData.b = b; S.balloons.push(b);
        }
        /* pooled effects: latex strips, flash rings, star trail, puffs */
        { const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.1, .12, .06, .3); sh.lineTo(.13, .32); sh.quadraticCurveTo(.18, .12, .07, -.02); sh.closePath(); S.shardGeo = new T.ShapeGeometry(sh, 3); S.shardGeo.translate(-.08, -.15, 0); }
        S.bursts = [0, 1, 2].map(() => { const m = new T.MeshPhysicalMaterial({ color: 0xff5a5f, roughness: .25, clearcoat: 1, side: T.DoubleSide, transparent: true }); const im = new T.InstancedMesh(S.shardGeo, m, 30); im.frustumCulled = false; im.visible = false; sc.add(im); return { im, m, life: 0, on: false, n: 0, s: 1, P: Array.from({ length: 30 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, w: 0, s: 1 })) }; });
        S.ringT = ringTex(T); S.starT = starTex(T); S.puff = puffTex(T);
        const pool = (n, map, blend, col) => Array.from({ length: n }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, depthTest: false, blending: blend, fog: false })); s.visible = false; s.renderOrder = 9; sc.add(s); return { s, life: 0, dur: 1, on: false, vx: 0, vy: 0, s0: 1, s1: 1 }; });
        S.rings = pool(3, S.ringT, T.AdditiveBlending, new T.Color(2, 2, 2));
        S.trail = pool(14, S.starT, T.AdditiveBlending, new T.Color(2.2, 1.8, .9));
        S.puffs = pool(12, S.puff, T.NormalBlending, new T.Color(.95, .96, 1));
        /* the number that flies into the slot */
        S.fc = cnv(300, 256); S.ftex = new T.CanvasTexture(S.fc); S.ftex.colorSpace = T.SRGBColorSpace;
        S.fly = new T.Mesh(new T.PlaneGeometry(1.17, 1), new T.MeshBasicMaterial({ map: S.ftex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
        S.fly.renderOrder = 10; S.fly.visible = false; sc.add(S.fly);
        S.flyA = null;
        /* the friend's cloud (smooth, shaded underside) and the friend */
        S.fur = furTex(T);
        S.buddy = new T.Group(); sc.add(S.buddy);
        { const parts = [[0, 0, 0, .8], [.7, -.08, .1, .6], [-.7, -.08, .1, .6], [.34, .26, -.16, .6], [-.4, .22, -.1, .55], [1.2, -.2, 0, .44], [-1.2, -.2, 0, .44], [0, -.22, .38, .6], [.55, -.26, .32, .46], [-.55, -.26, .32, .46], [.95, .05, -.2, .42], [-.95, .05, -.2, .42], [1.5, -.32, .1, .3], [-1.5, -.32, .1, .3]];
            const gs = parts.map(p => { const g = new T.SphereGeometry(p[3], low ? 18 : 32, low ? 12 : 20); g.translate(p[0], p[1], p[2]); return g; });
            const cg = T.mergeGeometries(gs); gs.forEach(g => g.dispose()); cg.scale(1, .7, .9);
            { const p = cg.attributes.position, n = p.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = p.getY(i), k = clamp((y + .55) / .9, 0, 1), kk = k * k * (3 - 2 * k); col[i * 3] = .74 + .26 * kk; col[i * 3 + 1] = .79 + .21 * kk; col[i * 3 + 2] = .95 + .05 * kk; } cg.setAttribute('color', new T.BufferAttribute(col, 3)); }
            S.cloud = new T.Mesh(cg, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, emissive: 0x3a4466, emissiveIntensity: .35 }));
            S.cloud.position.y = -.42; S.buddy.add(S.cloud); }
        S.blob = new T.Mesh(new T.PlaneGeometry(2.2, 1.2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 'rgba(40,50,90,.55)'], [.5, 'rgba(40,50,90,.25)'], [1, 'rgba(40,50,90,0)']], 64), transparent: true, depthWrite: false }));
        S.blob.rotation.x = -1.25; S.blob.position.set(0, .02, .25); S.blob.renderOrder = 1; S.buddy.add(S.blob);
        S.fx = G3.spring(-3, 'gentle'); S.fy = G3.spring(-2, 'gentle'); S.fs = G3.spring(.001, 'gentle');
        S.buddyHit = new T.Mesh(new T.SphereGeometry(1.4, 10, 8), S.hitMat); S.buddyHit.position.y = 1; S.buddy.add(S.buddyHit);
        makeFriend(S, fid());
        return S;
    }

    /* ===================== the plush friend ===================== */
    /* merge the static meshes of a group by material (fewer draw calls); animated parts carry userData.keep */
    function mergeStatic(T, grp) {
        grp.children.slice().forEach((c) => { if (c.isGroup) mergeStatic(T, c); });
        const by = new Map();
        grp.children.forEach((c) => { if (c.isMesh && !c.userData.keep && c.geometry.index) { const k = c.material; if (!by.has(k)) by.set(k, []); by.get(k).push(c); } });
        by.forEach((list, m) => {
            if (list.length < 2) return;
            const gs = list.map((o) => { o.updateMatrix(); const g = o.geometry.clone(); g.applyMatrix4(o.matrix); return g; });
            const mg = T.mergeGeometries(gs); gs.forEach(g => g.dispose());
            if (!mg) return;
            list.forEach((o) => { grp.remove(o); o.geometry.dispose(); });
            grp.add(new T.Mesh(mg, m));
        });
    }
    function makeFriend(S, key) {
        const T = S.T;
        if (S.ani) { S.buddy.remove(S.ani.grp); const mats = new Set(); S.ani.grp.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material !== S.hitMat) mats.add(m.material); }); mats.forEach(m => m.dispose()); }
        const K = FR[key].K;
        const C1 = [0xf6f5ef, 0x9b5f34, 0x9ba0ad][K], C2 = [0x1b1b20, 0x6e4022, 0x6e7380][K], C3 = [0xffffff, 0xefc697, 0xf4f4f7][K], SCARF = [0xff4f6d, 0x2ec4b6, 0xffb01f][K];
        const fur = (c, sh) => new T.MeshPhysicalMaterial({ color: c, roughness: .9, metalness: 0, sheen: 1, sheenRoughness: .5, sheenColor: new T.Color(sh), bumpMap: S.fur, bumpScale: 1.2 });
        const mA = fur(C1, K === 0 ? 0xffffff : K === 1 ? 0xffd2a8 : 0xffffff), mB = fur(C2, K === 0 ? 0x666680 : 0xc89070), mC = fur(C3, 0xffffff);
        const scarfM = new T.MeshPhysicalMaterial({ color: SCARF, roughness: .75, sheen: 1, sheenRoughness: .4, sheenColor: new T.Color(0xffffff), bumpMap: S.fur, bumpScale: .6 });
        const gloss = new T.MeshPhysicalMaterial({ color: 0x0b0b10, roughness: .12, clearcoat: 1, clearcoatRoughness: .04 });
        const nose = new T.MeshPhysicalMaterial({ color: K === 2 ? 0x2b2b35 : 0x1a1214, roughness: .35, clearcoat: .8, clearcoatRoughness: .2 });
        const white = new T.MeshBasicMaterial({ color: 0xffffff });
        const thread = new T.MeshBasicMaterial({ color: K === 1 ? 0x5a3420 : 0x7d8296 });
        const cheek = new T.MeshStandardMaterial({ color: 0xff8fa8, roughness: 1, transparent: true, opacity: .55, depthWrite: false });
        const mouthM = new T.MeshBasicMaterial({ color: 0x3a1620, side: T.DoubleSide });
        const sph = (r, ws, hs) => new T.SphereGeometry(r, ws || 32, hs || 24);
        const mesh = (g, m, x, y, z, sx, sy, sz, par) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); (par || grp).add(o); return o; };
        const grp = new T.Group(), body = new T.Group(); grp.add(body);
        const isP = K === 0, armM = isP ? mB : mA, legM = isP ? mB : mA;
        mesh(sph(.62, 40, 28), mA, 0, .62, 0, 1.02, 1.04, .92, body);
        if (K > 0) mesh(sph(.46), mC, 0, .56, .28, 1, 1.05, .62, body);
        /* stitched seam down the tummy */
        for (let i = 0; i < 6; i++) { const y = .3 + i * .1, zz = .92 * .62 * Math.sqrt(Math.max(0, 1 - Math.pow((y - .62) / (.62 * 1.04), 2))) + (K > 0 ? .012 : .004); const st2 = mesh(new T.CapsuleGeometry(.009, .035, 2, 6), thread, 0, y, Math.max(zz, K > 0 ? .28 + .46 * .62 * Math.sqrt(Math.max(0, 1 - Math.pow((y - .56) / (.46 * 1.05), 2))) + .01 : zz), 1, 1, 1, body); st2.rotation.z = i % 2 ? .5 : -.5; }
        /* legs with foot pads */
        const padM = K === 0 ? new T.MeshStandardMaterial({ color: 0x3a3a46, roughness: .9 }) : mC;
        [-1, 1].forEach(s => { mesh(sph(.24), legM, s * .32, .2, .38, 1, .78, 1.25, body); mesh(sph(.13, 20, 14), padM, s * .33, .2, .66, 1, 1, .35, body); [-1, 0, 1].forEach(j => mesh(sph(.04, 10, 8), padM, s * .33 + j * .075, .33, .63, 1, 1, .5, body)); });
        /* scarf in the friend's colour */
        { const sc2 = mesh(new T.TorusGeometry(.42, .1, 12, 32), scarfM, 0, 1.08, .02, 1, 1, .92, body); sc2.rotation.x = Math.PI / 2 - .12;
            const tail = mesh(new T.CapsuleGeometry(.085, .34, 6, 12), scarfM, .2, .86, .36, 1.3, 1, .45, body); tail.rotation.z = .25; tail.rotation.x = -.35;
            const knot = mesh(sph(.12, 18, 12), scarfM, .16, 1.04, .4, 1, .85, .7, body); void knot; }
        /* arms on shoulder pivots, with paw pads */
        const arms = [-1, 1].map(s => { const pv = new T.Group(); pv.position.set(s * .52, .98, .08); body.add(pv); mesh(new T.CapsuleGeometry(.15, .34, 8, 16), armM, 0, -.3, 0, 1, 1, 1, pv); mesh(sph(.1, 18, 12), padM, 0, -.58, .08, 1, .8, .6, pv); return pv; });
        /* head */
        const neck = new T.Group(); neck.position.set(0, 1.1, 0); body.add(neck);
        const head = new T.Group(); head.position.set(0, .45, 0); neck.add(head);
        mesh(sph(.56, 44, 32), mA, 0, 0, 0, 1.08, .95, .96, head);
        const earGeo = sph(K === 2 ? .31 : .18, 28, 20);
        const ears = [-1, 1].map(s => {
            const pv = new T.Group(); pv.position.set(s * (K === 2 ? .56 : .42), K === 2 ? .3 : .42, -.02); head.add(pv);
            mesh(earGeo, isP ? mB : mA, 0, 0, 0, 1, 1, K === 2 ? .55 : .7, pv);
            if (K === 1) mesh(sph(.1, 20, 14), mC, 0, 0, .08, 1, 1, .4, pv);
            if (K === 2) mesh(sph(.21, 24, 16), mC, s * -.02, -.02, .1, 1, 1, .45, pv);
            return pv;
        });
        if (K !== 2) mesh(sph(.25), mC, 0, -.13, .42, 1.18, .82, .8, head);
        if (isP) [-1, 1].forEach(s => { const p = mesh(sph(.15, 24, 18), mB, s * .21, .04, .44, .82, 1.12, .45, head); p.rotation.z = s * -.55; });
        /* eyes with lids that really close */
        const lidM = isP ? mB : mA, lidG = new T.SphereGeometry(.094, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        const lids = [];
        const eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * .2, .06, .5); head.add(e); mesh(sph(.078, 24, 18), gloss, 0, 0, 0, 1, 1.12, .7, e); mesh(sph(.024, 10, 8), white, .025, .035, .05, 1, 1, 1, e); mesh(sph(.012, 8, 6), white, -.02, -.025, .05, 1, 1, 1, e); const l = mesh(lidG, lidM, 0, 0, -.004, 1, 1.12, .78, e); l.userData.keep = true; l.rotation.x = -1.5; lids.push(l); return e; });
        /* brows for sad and thinking faces */
        const browM = K === 0 ? mB : new T.MeshStandardMaterial({ color: K === 1 ? 0x4a2a16 : 0x4a4e5c, roughness: .9 });
        const brows = [-1, 1].map(s => { const b = mesh(new T.CapsuleGeometry(.024, .1, 4, 8), browM, s * .2, .22, .5, 1, 1, .6, head); b.rotation.z = Math.PI / 2; b.userData.keep = true; return b; });
        if (K === 2) mesh(sph(.13, 28, 20), nose, 0, -.08, .53, .86, 1.15, .7, head); else mesh(sph(.08, 24, 18), nose, 0, -.06, .62, 1.3, .88, .8, head);
        [-1, 1].forEach(s => mesh(sph(.08, 16, 12), cheek, s * .33, -.12, .44, 1, .7, .4, head));
        const mouth = new T.Mesh(new T.TorusGeometry(.065, .014, 8, 20, Math.PI), mouthM); mouth.position.set(0, K === 2 ? -.25 : -.2, K === 2 ? .52 : .61); mouth.userData.keep = true; head.add(mouth);
        const inner = new T.Mesh(sph(.05, 16, 12), new T.MeshBasicMaterial({ color: 0x8a2d3d })); inner.position.set(0, K === 2 ? -.27 : -.22, K === 2 ? .5 : .59); inner.scale.set(1, .2, .5); inner.userData.keep = true; head.add(inner);
        mergeStatic(T, grp);
        S.buddy.add(grp);
        const sp = (p) => G3.spring(0, p);
        S.ani = { grp, body, neck, head, arms, ears, eyes, lids, brows, mouth, inner, K,
            c: { jy: sp({ k: 260, c: 18 }), sq: sp({ k: 300, c: 14 }), lean: sp('gentle'), yaw: sp('gentle'), htz: sp({ k: 110, c: 12 }), hnx: sp({ k: 130, c: 14 }), hyy: sp({ k: 130, c: 15 }), aL: sp({ k: 95, c: 10 }), aR: sp({ k: 95, c: 10 }), fL: sp({ k: 95, c: 10 }), fR: sp({ k: 95, c: 10 }), ear: sp({ k: 150, c: 7 }), sm: sp({ k: 160, c: 18 }), mo: sp({ k: 400, c: 30 }), lid: sp({ k: 200, c: 22 }), bL: sp({ k: 160, c: 16 }), bR: sp({ k: 160, c: 16 }), bY: sp({ k: 160, c: 16 }) },
            mood: 'idle', ms: 0, mt: 0, bt: -1, nb: 1.5, lk: { x: 0, y: 0, tx: 0, ty: 0, until: 0, wt: 0 } };
    }
    function mood(m, ms) { if (!SC || !SC.ani) return; const a = SC.ani; a.mood = m; a.ms = SC.t; a.mt = ms ? SC.t + ms / 1000 : 0; }
    function friendStep(S, dt) {
        const a = S.ani; if (!a) return; const t = S.t, c = a.c, sn = Math.sin, PI = Math.PI, M = REDUCED ? .35 : 1;
        if (a.mt && t > a.mt) { a.mt = 0; a.mood = 'idle'; a.ms = t; }
        const m = a.mood, s = t - a.ms;
        const L = a.lk; if (t > L.until && t > L.wt) { L.wt = t + 2.2 + Math.random() * 2.5; L.tx = (Math.random() - .5) * .8; L.ty = (Math.random() - .2) * .5; }
        L.x += (L.tx - L.x) * Math.min(1, dt * 6); L.y += (L.ty - L.y) * Math.min(1, dt * 6);
        let ju = 0, sq = .025 * sn(t * 2.1), lean = 0, yaw = sn(t * .55) * .12 + L.x * .15, htz = sn(t * .7) * .06, hnx = -L.y * .3, hyy = L.x * .55, aL = .12 + .04 * sn(t * 1.3), aR = .12 + .04 * sn(t * 1.3 + 1), fL = .25, fR = .25, ear = 0, sm = .65;
        if (m === 'happy') {
            const u = s % 1.1;
            if (u < .14) sq = .16 * sn(u / .14 * PI / 2); else if (u < .64) { const k = (u - .14) / .5; ju = .55 * 4 * k * (1 - k); sq = -.1 * sn(k * PI); } else if (u < .88) { const k = (u - .64) / .24; sq = .14 * sn(k * PI); }
            hnx = -.18; hyy = 0; yaw = sn(s * 5) * .25; aL = aR = 2.5 + .25 * sn(s * 16); fL = fR = .2; sm = 1; ear = .6;
        } else if (m === 'clap') {
            const k = Math.abs(sn(s * 10)); ju = .05 * k; aL = aR = .55 + .3 * k; fL = fR = 1.35; yaw = sn(s * 3) * .15; hnx = -.1; sm = 1; ear = .4;
        } else if (m === 'dance') {
            const b = sn(t * 6); ju = Math.abs(b) * .2; sq = (1 - Math.abs(b)) * .05; yaw = sn(t * 3) * .6; htz = b * .18; hyy = sn(t * 3) * .3; aL = 1.4 + b * 1.1; aR = 1.4 - b * 1.1; fL = fR = .3; sm = 1; ear = b * .6;
        } else if (m === 'sad') {
            const k = Math.exp(-s * 2.4) * sn(s * 15); hyy = k * .45; hnx = .38; htz = .08; lean = .12; aL = aR = -.05; fL = fR = .1; sm = -1; ear = -1; sq = .04;
        } else if (m === 'think') {
            htz = .26; hnx = -.12; hyy = -.15; aR = .75; fR = 1.75 + .05 * sn(s * 9); aL = .2; sm = .1; L.x += (-.6 - L.x) * Math.min(1, dt * 4); L.y += (.7 - L.y) * Math.min(1, dt * 4);
        } else if (m === 'wave') {
            aR = 2.6; fR = .2 + .35 * sn(t * 11); htz = .12; yaw = .15; sm = 1; ear = .3;
        } else if (m === 'boing') {
            const e = Math.exp(-s * 3.2); ju = .14 * Math.abs(sn(s * 9)) * e; sq = .2 * e * Math.cos(s * 23); yaw = sn(s * 14) * .12 * e; aL = aR = 1 + .4 * e; fL = fR = .9; sm = 1; ear = .8 * e;
        }
        if (TALK.on) { hnx += .05 * sn(t * 5.2); if (m === 'idle') { aR = .45 + .2 * Math.max(0, sn(t * 1.25)); fR = .9; } }
        c.jy.to(ju * M); c.sq.to(sq * M); c.lean.to(lean * M); c.yaw.to(yaw * M); c.htz.to(htz * M); c.hnx.to(hnx * M); c.hyy.to(hyy * M); c.aL.to(aL); c.aR.to(aR); c.fL.to(fL); c.fR.to(fR); c.ear.to(ear * M); c.sm.to(sm);
        TALK.lv = TALK.on ? Math.max(0, .5 + .5 * sn(t * 17) * sn(t * 5.3 + 1)) : 0; c.mo.to(TALK.lv);
        for (const k in c) c[k].step(dt);
        /* blink, sometimes twice */
        if (a.bt < 0 && t > a.nb) { a.bt = t; a.nb = t + 2 + Math.random() * 3.2; a.dbl = Math.random() < .22; }
        let bl = 0; if (a.bt >= 0) { const x = (t - a.bt) / .15; bl = x < 1 ? sn(x * PI) : 0; if (x >= 1) { if (a.dbl) { a.dbl = false; a.bt = t + .03; } else a.bt = -1; } }
        const sqv = clamp(c.sq.x, -.2, .25);
        a.body.position.y = c.jy.x; a.body.scale.set(1 + sqv * .5, 1 - sqv, 1 + sqv * .5); a.body.rotation.x = c.lean.x; a.body.rotation.y = c.yaw.x;
        a.head.rotation.set(c.hnx.x, c.hyy.x, c.htz.x);
        a.arms[0].rotation.set(-c.fL.x, 0, -(.22 + c.aL.x)); a.arms[1].rotation.set(-c.fR.x, 0, .22 + c.aR.x);
        a.ears[0].rotation.z = .35 * c.ear.x; a.ears[1].rotation.z = -.35 * c.ear.x;
        /* lids: open -1.5, squint ~.15 for happy, closed 1.5 on blink; brows tilt for sad / think */
        const lidT = m === 'happy' || m === 'dance' ? -.15 : m === 'sad' ? -.55 : m === 'boing' ? -1.5 : -1.45;
        c.lid.to(lidT); c.lid.step(0);
        const lv = Math.max(c.lid.x, -1.5 + bl * 3.05);
        a.lids.forEach((l) => { l.rotation.x = lv; });
        a.eyes.forEach((e, i) => { e.position.x = (i ? .2 : -.2) + L.x * .025; e.position.y = .06 + L.y * .02; });
        const bT = m === 'sad' ? .42 : m === 'think' ? -.2 : m === 'happy' || m === 'dance' || m === 'boing' ? -.12 : 0;
        c.bL.to(bT); c.bR.to(m === 'think' ? .25 : bT); c.bY.to(m === 'boing' || m === 'happy' ? .05 : m === 'think' ? .03 : m === 'sad' ? .0 : 0);
        a.brows[0].rotation.z = Math.PI / 2 - c.bL.x; a.brows[1].rotation.z = Math.PI / 2 + c.bR.x;
        a.brows[0].position.y = .22 + c.bY.x + L.y * .015; a.brows[1].position.y = .22 + c.bY.x + (m === 'think' ? .05 : 0) + L.y * .015;
        const smv = c.sm.x, mo = c.mo.x;
        a.mouth.rotation.z = Math.PI; a.mouth.scale.set(1 + mo * .2, Math.abs(smv) < .2 ? (smv < 0 ? -.2 : .2) : smv, 1);
        a.inner.visible = mo > .06; a.inner.scale.set(1 + mo * .15, .15 + mo * .75, .5);
    }

    /* ===================== layout (screen px -> world) ===================== */
    function layout() {
        const S = SC; if (!S || !STG) return;
        const w = STG.w, h = STG.h, k = VH / h; S.k = k; S.w = w; S.h = h;
        const port = w / h < .9; S.port = port; ROOT.classList.toggle('m3-port', port); S.tab = Math.min(w, h) >= 700;
        ROOT.classList.toggle('m3-side', !port && (PH === 'modes' || PH === 'setup' || PH === 'friends' || PH === 'book'));
        const P = (px, py) => [(px - w / 2) * k, (h / 2 - py) * k];
        S.hw = w / 2 * k; S.hh = h / 2 * k;
        /* background: sun / moon in a corner clear of the panel, hills, village, trees */
        const atZ = (z) => ({ hh: (CZ - z) * TANH, hw: (CZ - z) * TANH * w / h });
        { const v = atZ(-110); S.sun.position.set(v.hw * (port ? .62 : .8), v.hh * (port ? .16 : .72), -110); S.sunCore.position.copy(S.sun.position); S.sunCore.position.z += .5; S.moon.position.copy(S.sun.position); S.moon.position.z += .8; }
        const m4 = S.m4;
        S.hills.forEach((m) => {
            const u = m.userData, v = atZ(u.z), span = v.hw * 2.5, wdt = span / u.n * 1.3 * u.w;
            const xx = -span / 2 + (u.i + .5) * span / u.n + (u.li % 2 ? span / u.n * .35 : 0);
            const top = -v.hh + v.hh * 2 * u.f * (.8 + u.r * .4);
            const hgt = wdt * (.26 + u.r * .14);
            m.scale.set(wdt * .6, hgt, u.li === 2 ? 14 : 10); m.position.set(xx, top - hgt, u.z);
            if (m.im) { m4.compose(m.position, S.q4.identity(), m.scale); m.im.setMatrixAt(u.i, m4); }
        });
        S.hillInst.forEach(im => { if (im) im.instanceMatrix.needsUpdate = true; });
        const surf = (li, xx, def) => { let top = def; S.hills.forEach(hh => { if (hh.userData.li !== li) return; const dx = (xx - hh.position.x) / hh.scale.x; if (Math.abs(dx) < 1) top = Math.max(top, hh.position.y + hh.scale.y * Math.sqrt(1 - dx * dx)); }); return top; };
        { const v = atZ(-68), ms = clamp(v.hw / 34, .5, 1.1), mx = -v.hw * (port ? .55 : .62); S.mill.scale.setScalar(ms); S.mill.position.set(mx, surf(1, mx, -v.hh) - .25 * ms, -68.5); S.blades.scale.setScalar(ms); S.blades.position.set(mx, S.mill.position.y + 4.35 * ms, -68.5 + .95 * ms); }
        { const v = atZ(-42), ts0 = clamp(v.hw / 34, .45, 1);
            S.treeSeed.forEach((d) => { d.x = (d.u - .5) * v.hw * 2.1; d.z = -40.5 + d.u * 2; d.y = surf(2, d.x, -v.hh) - .45; d.sc = d.s * ts0; }); S.treeUp = 1; }
        /* panel + friend + balloon field */
        const top = 62 + (G && G.mode === 'team' ? 54 : 0);
        let fh, fx, fyB;
        if (PH === 'game') {
            const pwpx = port ? Math.min(w - 20, 560) : Math.min(760, w * .55, (h - top) * .36 * PCW / PCH);
            const phpx = pwpx * PCH / PCW;
            const [px, py] = P(w / 2, top + 6 + phpx / 2);
            setPanelSize(pwpx * k * (CZ - .6) / CZ / 1.04, phpx * k * (CZ - .6) / CZ / 1.04);
            S.pX.to(px); S.pY.to(py); S.pS.to(1);
            fh = port ? Math.min(188, h * .22) : Math.min(290, h * .36); fx = port ? 84 : Math.max(130, Math.min(w * .12, 200)); fyB = h - (port ? 14 : 22);
            const fTop = top + 14 + phpx, fBot = h - (port ? fh * .9 + 22 : 96), fL = port ? 10 : fx + fh * .5, fR = w - (port ? 10 : 24);
            S.field = { l: fL, r: fR, t: fTop, b: Math.max(fTop + 170, fBot), k, P };
        } else {
            S.pS.to(0.001); S.pY.to(S.hh + 6);
            if (PH === 'result') { fh = port ? Math.min(190, h * .22) : Math.min(230, h * .27); fx = w / 2; fyB = port ? h + fh + 60 : 66 + fh; }
            else if (PH === 'home') { fh = port ? Math.min(270, h * .31) : Math.min(270, h * .31); fx = w / 2; fyB = h - (port ? 262 : 236); }
            else if (port && PH === 'friends') { fh = Math.min(280, h * .32); fx = w / 2; fyB = h - 36; }
            else if (!port) { const cardW = Math.min(720, w * .55); fh = Math.min(330, h * .44); fx = (w - cardW - 28) / 2; fyB = h * .5 + fh * .55; }
            else { fh = Math.min(120, h * .14); fx = w - 64; fyB = h + fh * .62; }
            S.homeArea = port ? { l: 10, r: w - 10, t: 230, b: h - 270, cx: w / 2 } : { l: 20, r: w - 20, t: 90, b: h - 250, cx: w / 2 };
        }
        const fs = fh * k / 3.3;
        const [bx, by] = P(fx, fyB); S.fx.to(bx); S.fy.to(by + 1.05 * fs); S.fs.to(fs);
        if (PH === 'home') decoBalloons();
    }
    function setPanelSize(pw, ph) {
        const S = SC, key = pw.toFixed(3) + 'x' + ph.toFixed(3); if (S.pSize === key) return; S.pSize = key;
        S.pw = pw; S.ph = ph;
        S.glass.geometry.dispose(); const dep = Math.max(.12, ph * .07);
        S.glass.geometry = new S.T.RoundedBoxGeometry(pw * 1.035, ph * 1.07, dep, 5, dep / 2 * .98);
        S.face.scale.set(pw, ph, 1); S.face.position.z = dep / 2 + .01;
        placeSlotGlow();
    }
    function placeSlotGlow() {
        const S = SC; if (!S.slot) { S.slotGlow.visible = false; return; }
        S.slotGlow.visible = true; const sl = S.slot;
        S.slotGlow.position.set((sl.x / PCW - .5) * S.pw, (.5 - sl.y / PCH) * S.ph, S.face.position.z + .02);
        S.slotGlowBase = sl.h / PCH * S.ph * 2.2;
        S.sn.position.set(S.slotGlow.position.x, S.slotGlow.position.y, S.face.position.z + .03);
    }
    /* balloons gather in the middle-lower part of the field, larger on tablets */
    function fieldSlots(n) {
        const f = SC.field, port = SC.port, W2 = f.r - f.l, H2 = f.b - f.t;
        let cols = port ? (n <= 4 ? 2 : 3) : (n <= 5 ? n : n <= 6 ? 3 : 4);
        const rows = Math.ceil(n / cols), Dmax = SC.tab ? 206 : 165;
        const D = Math.min(Dmax, W2 / (cols * 1.32), H2 / (rows * 1.42 + .1)), cw = D * 1.32, ch = D * 1.42;
        const gw = cw * cols, gh = ch * rows, gx = f.l + (W2 - gw) / 2, gy = f.t + Math.max(0, (H2 - gh) * .62);
        const out = [];
        for (let i = 0; i < n; i++) {
            const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols, off = (cols - inRow) * cw / 2;
            const px = gx + off + (c + .5) * cw + (Math.random() - .5) * cw * .06, py = gy + (r + .42) * ch + (c % 2 ? ch * .07 : -ch * .03) + (Math.random() - .5) * ch * .04;
            const [x, y] = f.P(px, py); out.push({ x, y, s: D / 2 * f.k / .92 });
        }
        return out;
    }

    /* ===================== balloons ===================== */
    const RISE = { k: 150, c: 17 };
    function freeBalloons(n) { return SC.balloons.filter(b => b.st === 'off').slice(0, n); }
    function showBalloon(b, v, col, p, delay, deco) {
        b.v = v; b.col = col; b.s = p.s; b.deco = !!deco; b.st = 'in'; b.clickable = !deco; b.grey = 0; b.glow = 0; b.red = 0; b.shk = 0; b.sx = 1; b.sy = 1;
        b.mat.color.set(col); b.mat.emissive.setRGB(0, 0, 0); b.mat.emissiveIntensity = 1;
        drawNum(b.dc, v, darker(col, .5), { pat: Math.max(0, COLS.indexOf(col)) }); b.dt.needsUpdate = true;
        b.decal.visible = v !== ''; b.decal.scale.setScalar(1);
        b.z = deco ? -1.5 - Math.random() : (Math.random() - .5) * .5;
        b.x.k = 120; b.x.c = 14; b.x.set(p.x + (Math.random() - .5) * .5); b.x.to(p.x);
        b.y.k = RISE.k; b.y.c = RISE.c; b.y.set(-SC.hh - 1.4 * p.s - .4); b.ty = p.y; b.delay = SC.t + (delay || 0) / 1000;
        b.rz.set((Math.random() - .5) * .4); b.rz.to(0); b.sc.set(.7); b.sc.to(1);
        b.f = .8 + Math.random() * .6; b.ph = Math.random() * 6.3;
        b.grp.visible = true; b.str.visible = true; b.grp.scale.setScalar(b.s); b.grp.position.set(b.x.x, b.y.x, b.z);
        b.grp.updateMatrixWorld();
        initString(b);
    }
    function initString(b) {
        const kx = b.grp.position.x, ky = b.grp.position.y - 1.3 * b.s, seg = .13 * b.s;
        for (let i = 0; i < SC.NS; i++) { b.P[i * 3] = b.Q[i * 3] = kx; b.P[i * 3 + 1] = b.Q[i * 3 + 1] = ky - i * seg; b.P[i * 3 + 2] = b.Q[i * 3 + 2] = b.z; }
    }
    /* spent balloons leave sideways at their own height: they never cross the puzzle or the HUD */
    function sendAway(b, fast) {
        if (b.st !== 'in') return; b.st = 'gone'; b.clickable = false; b.delay = 0;
        const dir = Math.abs(b.x.x) > .3 ? Math.sign(b.x.x) : (Math.random() < .5 ? -1 : 1);
        b.x.k = fast ? 60 : 32; b.x.c = fast ? 10 : 8; b.x.to(dir * (SC.hw + 3.2 * b.s + 1.2));
        b.y.k = 40; b.y.c = 9; b.ty = b.y.x + .5 * b.s; b.rz.v += dir * -1.5;
    }
    function hideBalloon(b) { b.st = 'off'; b.clickable = false; b.grp.visible = false; b.str.visible = false; b.y.k = RISE.k; b.y.c = RISE.c; b.x.k = 120; b.x.c = 14; }
    function clearBalloons(fast) { SC.balloons.forEach(b => { if (b.st === 'in') sendAway(b, fast); }); }
    function freeAll() { SC.balloons.forEach(b => { if (b.st === 'gone' || b.st === 'strfall' || b.st === 'deflate') hideBalloon(b); }); }
    function decoBalloons() {
        const S = SC; if (!S || PH !== 'home' || !S.homeArea) return;
        S.balloons.forEach(b => { if (b.st === 'in' && b.deco) sendAway(b, true); });
        const a = S.homeArea, n = S.port ? 4 : 6, fr = freeBalloons(n), cols = shuf(COLS);
        fr.forEach((b, i) => {
            const left = i % 2 === 0, j = Math.floor(i / 2), side = S.port ? 46 + j * 8 : 120 + j * 90;
            const px = left ? a.l + side + (S.port ? 0 : j * 20) : a.r - side - (S.port ? 0 : j * 20), py = a.t + 30 + j * (S.port ? 120 : 130) + Math.random() * 30;
            const [x, y] = [(px - S.w / 2) * S.k, (S.h / 2 - py) * S.k];
            showBalloon(b, String(R(1, 9)), cols[i], { x, y, s: (S.port ? 36 : 54) * S.k / .92 }, i * 110, true);
        });
    }
    function balloonStep(S, dt) {
        const t = S.t, wind = S.wind, NS = S.NS, red = REDUCED ? .3 : 1;
        for (const b of S.balloons) {
            if (b.st === 'off') continue;
            if (b.st === 'strfall') { b.fall += dt; if (b.fall > 1.1) { hideBalloon(b); continue; } stringStep(S, b, dt, null, null, true); continue; }
            if (t >= b.delay && b.y.target !== b.ty && b.st !== 'deflate') b.y.to(b.ty);
            b.x.step(dt); b.y.step(dt); b.rz.step(dt); b.sc.step(dt);
            let gx, gy, rz, sx = 1, sy = 1;
            if (b.st === 'deflate') {
                b.fall += dt; const f = b.fall;
                if (f < .35) { gx = b.x.x + Math.sin(f * 56) * .18 * b.s * (1 - f / .35) * red; gy = b.y.x; rz = b.rz.x; sx = 1 + .06 * Math.sin(f * 40); sy = 1 - .06 * Math.sin(f * 40); }
                else {
                    const u = f - .35; b.dvy -= 9 * b.s * dt; b.dx += Math.sin(u * 13 + b.ph) * 4.5 * b.s * dt; b.dy += b.dvy * dt;
                    gx = b.x.x + b.dx; gy = b.y.x + b.dy; rz = b.rz.x + u * 9 * b.dir; const k2 = Math.max(.25, 1 - u * .85); sx = k2 * (1 + .12 * Math.sin(u * 30)); sy = k2;
                    if ((b.pt -= dt) < 0) { b.pt = .07; puff(S, gx, gy - 1.1 * b.s * sy, b.z, b.s); }
                    if (gy < -S.hh - 2.5 * b.s || u > 1.6) { hideBalloon(b); continue; }
                }
            } else if (b.st === 'prepop') {
                const p = t - b.pt;
                if (p < .09) { const k2 = p / .09; sx = 1 + .18 * k2; sy = 1 - .15 * k2; } else { const k2 = Math.min(1, (p - .09) / .06); sx = 1.18 + (1.25 - 1.18) * k2; sy = .85 + (1.25 - .85) * k2; }
                gx = b.x.x; gy = b.y.x; rz = b.rz.x;
                if (p >= .15) { b.grp.position.set(gx, gy, b.z); doPop(S, b); continue; }
            } else {
                const bob = Math.sin(t * b.f + b.ph) * .12 * b.s * red, sway = (Math.sin(t * .7 * b.f + b.ph * 2) * .06 + wind * .05) * b.s * red;
                let shx = 0; if (b.shk > 0) { b.shk = Math.max(0, b.shk - dt); shx = Math.sin(b.shk * 56) * .18 * b.s * (b.shk / .35) * red; }
                gx = b.x.x + sway + shx; gy = b.y.x + bob;
                rz = b.rz.x + (wind * .05 - b.x.v * .04) * red + Math.sin(t * b.f * .9 + b.ph) * .03 * red;
                if (b.st === 'gone' && Math.abs(gx) > S.hw + 2.6 * b.s + .4) { hideBalloon(b); continue; }
            }
            b.grp.position.set(gx, gy, b.z);
            b.grp.rotation.set(0, Math.sin(t * .5 + b.ph) * .12 * red, rz);
            const s0 = b.s * b.sc.x; b.grp.scale.set(s0 * sx, s0 * sy, s0 * sx);
            if (b.grey > 0) { b.mat.color.set(b.col); b.mat.color.lerp(S.tmpC.setRGB(.66, .69, .78), b.grey); }
            if (b.red > 0) { b.red = Math.max(0, b.red - dt * 2.2); b.mat.emissive.setRGB(1, .14, .2); b.mat.emissiveIntensity = b.red * .9; }
            else if (b.glow > 0) { b.mat.emissive.set(b.col); b.mat.emissiveIntensity = b.glow * (.35 + .25 * Math.sin(t * 9)); }
            stringStep(S, b, dt, gx + Math.sin(rz) * 1.3 * b.s * b.sc.x * sy, gy - Math.cos(rz) * 1.3 * b.s * b.sc.x * sy, false);
        }
    }
    /* string: a curled ribbon on a verlet chain hanging from the knot (free when the balloon is gone) */
    function stringStep(S, b, dt, kx, ky, free) {
        const P = b.P, Q = b.Q, NS = S.NS, seg = .13 * b.s, t = S.t, wind = S.wind;
        if (!free) { P[0] = kx; P[1] = ky; P[2] = b.z; }
        const g = -9 * b.s * dt * dt * (free ? 2.2 : 1), wf = (wind * .8 + Math.sin(t * 2 + b.ph) * .3) * b.s * dt * dt;
        for (let i = free ? 0 : 1; i < NS; i++) { const j = i * 3, vx = (P[j] - Q[j]) * .94, vy = (P[j + 1] - Q[j + 1]) * .94; Q[j] = P[j]; Q[j + 1] = P[j + 1]; P[j] += vx + wf; P[j + 1] += vy + g; P[j + 2] = b.z; }
        for (let it = 0; it < 3; it++) for (let i = 1; i < NS; i++) {
            const a = (i - 1) * 3, j = i * 3, dx = P[j] - P[a], dy = P[j + 1] - P[a + 1], d = Math.sqrt(dx * dx + dy * dy) || 1e-5, df = (d - seg) / d;
            if (i === 1 && !free) { P[j] -= dx * df; P[j + 1] -= dy * df; } else { P[a] += dx * df * .5; P[a + 1] += dy * df * .5; P[j] -= dx * df * .5; P[j + 1] -= dy * df * .5; }
        }
        if (!free) for (let i = 1; i < NS; i++) { const j = i * 3, lim = P[j - 2] + seg * .35; if (P[j + 1] > lim) { P[j + 1] = lim; Q[j + 1] = Math.max(Q[j + 1], lim); } } /* a hanging ribbon never points up */
        const sp = b.sp, hw = Math.max(.02, 2 * S.k);
        for (let i = 0; i < NS; i++) { const j = i * 3, o = i * 6, cu = Math.sin(i * 1.5 + b.ph) * .06 * b.s * (i / NS), tw = hw * (.6 + .4 * Math.abs(Math.cos(i * 1.5 + b.ph))); sp[o] = P[j] - tw + cu; sp[o + 1] = P[j + 1]; sp[o + 2] = b.z - .02; sp[o + 3] = P[j] + tw + cu; sp[o + 4] = P[j + 1]; sp[o + 5] = b.z - .02; }
        b.sg.attributes.position.needsUpdate = true;
    }
    /* ---------- pooled effects ---------- */
    function spr(list) { let o = list.find(x => !x.on); if (!o) { o = list[0]; list.forEach(x => { if (x.life > o.life) o = x; }); } return o; }
    function ring(S, x, y, z, s0, s1, dur) { const o = spr(S.rings); o.on = true; o.life = 0; o.dur = dur || .35; o.s0 = s0; o.s1 = s1; o.s.position.set(x, y, z); o.s.visible = true; }
    function puff(S, x, y, z, s) { if (S.low && Math.random() < .5) return; const o = spr(S.puffs); o.on = true; o.life = 0; o.dur = .6; o.s0 = s * .5; o.s1 = s * 1.3; o.vx = (Math.random() - .5) * s; o.vy = .6 * s; o.s.position.set(x, y, z + .1); o.s.visible = true; }
    function trailStar(S, x, y, z, s) { const o = spr(S.trail); o.on = true; o.life = 0; o.dur = .5; o.s0 = s; o.s1 = s * .2; o.vx = (Math.random() - .5) * s * 2; o.vy = (Math.random() - .3) * s * 2; o.s.position.set(x, y, z); o.s.visible = true; }
    function poolStep(S, dt) {
        for (const list of [S.rings, S.puffs, S.trail]) for (const o of list) {
            if (!o.on) continue; o.life += dt; const p = o.life / o.dur;
            if (p >= 1) { o.on = false; o.s.visible = false; continue; }
            const e = 1 - Math.pow(1 - p, 3), sz = o.s0 + (o.s1 - o.s0) * e; o.s.scale.set(sz, sz, 1);
            o.s.material.opacity = list === S.puffs ? .55 * (1 - p) : (1 - p);
            if (o.vx || o.vy) { o.s.position.x += o.vx * dt; o.s.position.y += o.vy * dt; }
        }
        for (const B of S.bursts) {
            if (!B.on) continue; B.life += dt; const k = Math.max(0, 1 - B.life / .8), m4 = S.m4, q = S.q4, e = S.e4, v = S.p4, sv = S.s4;
            for (let i = 0; i < B.n; i++) { const p = B.P[i]; p.vy -= 12 * B.s * dt; p.vx *= .96; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt; e.set(p.r, p.r * .7, p.r * .3); q.setFromEuler(e); v.set(p.x, p.y, p.z); sv.set(p.s * (.5 + .5 * k), p.s * (.5 + .5 * k) * 1.4, p.s); m4.compose(v, q, sv); B.im.setMatrixAt(i, m4); }
            B.im.instanceMatrix.needsUpdate = true; B.m.opacity = Math.min(1, k * 1.6);
            if (B.life > .8) { B.on = false; B.im.visible = false; }
        }
    }
    function popFx(b, big) {
        const S = SC, n = S.low ? 14 : big ? 30 : 22, o = b.grp.position;
        let B = S.bursts.find(x => !x.on) || S.bursts[0];
        B.on = true; B.life = 0; B.n = n; B.s = b.s; B.im.count = n; B.im.visible = true; B.m.color.set(b.col); B.m.opacity = 1;
        for (let i = 0; i < n; i++) { const p = B.P[i], a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 4) * b.s; p.x = o.x + Math.cos(a) * .5 * b.s; p.y = o.y + Math.sin(a) * .6 * b.s; p.z = o.z; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp + 1.5 * b.s; p.vz = (Math.random() - .5) * 3; p.r = Math.random() * 6; p.w = (Math.random() - .5) * 18; p.s = b.s * (.7 + Math.random() * .7); }
        ring(S, o.x, o.y, o.z + .2, b.s * .8, b.s * 4.2, .34);
        G3.fx.sparks(S.st, o, 0xfff2b0, big ? 34 : 20);
        if (big && !S.low) G3.fx.confetti(S.st, o, { n: 50, speed: 3, up: .8 });
    }
    /* the pop itself: hit-stop, flash ring, strips, the string falls, neighbours get pushed, the camera dips */
    function doPop(S, b) {
        popFx(b, true); sfx('pop'); S.hs = REDUCED ? 0 : .06;
        b.grp.visible = false; b.st = 'strfall'; b.fall = 0; b.clickable = false;
        for (const o of S.balloons) { if (o === b || o.st !== 'in') continue; const dx = o.x.x - b.grp.position.x, dy = o.y.x - b.grp.position.y, d = Math.hypot(dx, dy) || 1, f = 3 * b.s / (d + .6); o.x.v += dx / d * f; o.y.v += dy / d * f * .5; o.rz.v -= dx / d * f * .6; o.sc.v += .6; }
        if (!REDUCED) S.camY.v -= .8;
        const cb = b.onPop; b.onPop = null; if (cb) cb();
    }
    /* the number flies from the balloon into the glowing slot, leaving a star trail */
    function flyTo(b, v, done) {
        const S = SC; if (!S.slot) { done(); return; }
        drawNum(S.fc, v, null, { fly: true }); S.ftex.needsUpdate = true;
        const A = S.flyA || (S.flyA = { from: new S.T.Vector3(), end: new S.T.Vector3(), ctl: new S.T.Vector3() });
        A.from.copy(b.grp.position); A.end.set((S.slot.x / PCW - .5) * S.pw, (.5 - S.slot.y / PCH) * S.ph, S.face.position.z + .05); S.panel.localToWorld(A.end);
        A.s0 = b.s * 1.6; A.s1 = S.slot.h / PCH * S.ph * 1.1;
        A.ctl.set((A.from.x + A.end.x) / 2 + (A.from.x < A.end.x ? -1 : 1) * .8, Math.max(A.from.y, A.end.y) + 1.2, 1.6);
        A.tt = 0; A.dur = REDUCED ? .2 : .45; A.done = done; A.on = true; A.tr = 0; A.land = -1;
        S.fly.visible = true; S.fly.position.copy(A.from); S.fly.scale.setScalar(A.s0);
    }
    function flyStep(S, dt) {
        const A = S.flyA; if (!A || !A.on) return;
        if (A.land >= 0) { A.land += dt; const p = Math.min(1, A.land / .16); S.fly.scale.set(A.s1 * (1 + .3 * Math.sin(p * Math.PI)), A.s1 * (1 - .28 * Math.sin(p * Math.PI)), 1); if (p >= 1) { A.on = false; S.fly.visible = false; } return; }
        A.tt += dt; const p = Math.min(1, A.tt / A.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, u = 1 - e;
        const x = u * u * A.from.x + 2 * u * e * A.ctl.x + e * e * A.end.x, y = u * u * A.from.y + 2 * u * e * A.ctl.y + e * e * A.end.y, z = u * u * A.from.z + 2 * u * e * A.ctl.z + e * e * A.end.z;
        S.fly.position.set(x, y, z);
        S.fly.scale.setScalar(A.s0 + (A.s1 - A.s0) * e + Math.sin(p * Math.PI) * .3 * A.s0); S.fly.rotation.z = Math.sin(p * Math.PI) * .35;
        if (!REDUCED && (A.tr -= dt) < 0) { A.tr = .03; trailStar(S, x, y, z - .05, A.s0 * .35); }
        if (p >= 1) { A.land = 0; S.fly.rotation.z = 0; ring(S, A.end.x, A.end.y, A.end.z + .05, A.s1 * .6, A.s1 * 2.6, .4); G3.fx.sparks(S.st, A.end, 0x7dffc9, 26); const d = A.done; A.done = null; if (d) d(); }
    }
    /* the slot's own pop: the filled slot region of the panel is copied to a plane that springs 1 -> 1.35 -> 1 */
    function slotPop() {
        const S = SC; if (!S || !S.slot) return; const sl = S.slot;
        /* copy only the rounded answer tile (transparent around it), so neighbouring digits are never chopped */
        const rw = sl.w + 6, rh = sl.h + 6, x = S.snc.getContext('2d'), rr = Math.min(320, 256) * .2;
        x.clearRect(0, 0, 320, 256); x.save(); x.beginPath(); if (x.roundRect) x.roundRect(0, 0, 320, 256, rr); else x.rect(0, 0, 320, 256); x.clip();
        x.drawImage(S.pc, sl.x - rw / 2, sl.y - rh / 2, rw, rh, 0, 0, 320, 256); x.restore(); S.sntex.needsUpdate = true;
        S.snW = rw / PCW * S.pw; S.snH = rh / PCH * S.ph; S.sn.visible = true; S.snS.set(1); S.snS.v = REDUCED ? 0 : 7.5;
    }
    /* the panel swaps puzzles with a fade-and-slide, never an edge-on sliver */
    function showPuzzle(q, fill, swap) {
        const S = SC; if (!S) return;
        if (!swap || REDUCED) { paintPanel(q, fill); return; }
        S.sn.visible = false; S.swap = { t0: S.t, q, fill, done: false };
    }
    function paintPanel(q, fill) {
        const S = SC; S.slot = drawPanel(S.pc, q, fill); S.ptex.needsUpdate = true; placeSlotGlow();
        S.slotGlow.material.color.set(0xffc83a).multiplyScalar(1.8); S.sgT = fill ? 0 : .42; S.slotPulse = fill ? 0 : 1;
        if (!fill) S.sn.visible = false;
    }
    function wrongSlot() { const S = SC; if (!S) return; S.sgRed = 1; }
    function setPal(name) {
        const S = SC; if (!S) return; S.pal = name; const P = PAL[name];
        if (P.env !== S.envName) { S.envName = P.env; const st = STG; G3.env(st, P.env, { intensity: P.envI }).then((ok) => { if (ok && SC === S && STG) STG.scene.environmentIntensity = PAL[S.pal].envI; }).catch(() => { }); }
        else if (STG) STG.scene.environmentIntensity = P.envI;
    }
    function deflate(b) { b.st = 'deflate'; b.clickable = false; b.fall = 0; b.dx = 0; b.dy = 0; b.dvy = .8 * b.s; b.dir = b.x.x > 0 ? 1 : -1; b.pt = .35; b.red = 1; b.grey = .55; drawNum(b.dc, b.v, darker(b.col, .5), { pat: Math.max(0, COLS.indexOf(b.col)), x: true }); b.dt.needsUpdate = true; }

    /* ===================== frame loop ===================== */
    function frame(dt) {
        const S = SC; if (!S) return; S.t += dt; const t = S.t;
        let gdt = dt; if (S.hs > 0) { S.hs -= dt; gdt = 0; } if (S.slowT > 0) { S.slowT -= dt; gdt *= .35; }
        S.wind = Math.sin(t * .37) * .6 + Math.sin(t * 1.13 + 1) * .25;
        /* palette and light ease toward the level's sky */
        const P = PAL[S.pal], ke = Math.min(1, dt * 2.2), C = S.tmpC;
        S.skyA.lerp(C.set(P.top), ke); S.skyB.lerp(C.set(P.bot), ke); S.st.scene.fog.color.lerp(C.set(P.fog), ke);
        S.sun.material.color.lerp(C.set(P.sun), ke); S.li.hemi.color.lerp(C.set(P.hemi), ke); S.li.hemi.groundColor.lerp(C.set(P.gnd), ke);
        S.li.key.color.lerp(C.set(P.key), ke); S.li.key.intensity += (P.keyI - S.li.key.intensity) * ke; S.li.hemi.intensity += (P.hemiI - S.li.hemi.intensity) * ke;
        S.hillMats[0].color.lerp(C.set(P.hill[0]), ke); S.hillMats[1].color.lerp(C.set(P.hill[1]), ke); S.nearMats.forEach(m => m.color.lerp(C.set(P.hill[2]), ke));
        const night = P.moon, tc = night ? 0x56649a : S.pal === 'dusk' ? 0xf0d2b0 : 0xffffff; S.treeMat.color.lerp(C.set(tc), ke); S.mill.material.color.lerp(C.set(tc), ke); S.blades.material.color.lerp(C.set(tc), ke);
        for (const c of S.clouds) c.material.color.lerp(C.set(P.cloud), ke);
        S.starU.op.value += (P.stars - S.starU.op.value) * ke; S.starU.t.value = t; S.starU.px.value = STG.renderer.getPixelRatio();
        S.moon.material.opacity += (P.moon - S.moon.material.opacity) * ke; S.sunCore.material.opacity = .95 * (1 - S.moon.material.opacity);
        S.sun.material.opacity = (.5 + Math.sin(t * .8) * .04) * (1 - .7 * S.moon.material.opacity);
        S.stars.visible = S.starU.op.value > .01; S.moon.visible = S.moon.material.opacity > .01; S.sunCore.visible = S.sunCore.material.opacity > .01; /* no draw calls for invisible sky bits */
        /* clouds, birds, windmill, trees */
        for (const c of S.clouds) { const u = c.userData, hw = (CZ - u.z) * TANH * S.w / S.h + 12; c.position.x += u.v * dt * (1 + S.wind * .2); if (c.position.x > hw) c.position.x = -hw; c.position.y = (CZ - u.z) * TANH * (u.fy * 2 - 1) * .9 + (u.fy - .5) * 2; }
        { const m4 = S.m4, q = S.q4, e = S.e4, v = S.p4, sv = S.s4;
            S.birds.forEach((b, i) => { const hw = (CZ - b.z) * TANH * S.w / S.h + 6; b.x += b.v * b.dir * dt; if (b.x > hw) b.x = -hw; if (b.x < -hw) b.x = hw; b.y = (CZ - b.z) * TANH * (b.fy * 2 - 1) + Math.sin(t * .8 + b.ph) * .6; const fl = Math.sin(t * 9 + b.ph) * .7;
                v.set(b.x, b.y, b.z); for (let w = 0; w < 2; w++) { e.set(0, b.dir < 0 ? Math.PI : 0, w ? -fl : fl); q.setFromEuler(e); sv.set(w ? -b.s : b.s, b.s, b.s); m4.compose(v, q, sv); S.birdIM.setMatrixAt(i * 2 + w, m4); } });
            S.birdIM.instanceMatrix.needsUpdate = true;
            S.blades.rotation.z -= dt * .7;
            const red = REDUCED ? .2 : 1; let na = 0, nb = 0;
            S.treeSeed.forEach((d) => { e.set(0, 0, Math.sin(t * 1.3 + d.ph) * .035 * red + S.wind * .015 * red); q.setFromEuler(e); v.set(d.x, d.y, d.z); sv.setScalar(d.sc); m4.compose(v, q, sv);
                if (d.b) S.treeB.setMatrixAt(nb++, m4); else S.treeA.setMatrixAt(na++, m4);
                if (S.treeUp) { e.set(0, 0, 0); q.setFromEuler(e); m4.compose(v, q, sv); S.trunks.setMatrixAt(na + nb - 1, m4); } });
            S.treeA.count = na; S.treeB.count = nb; S.treeA.instanceMatrix.needsUpdate = true; S.treeB.instanceMatrix.needsUpdate = true; if (S.treeUp) { S.trunks.instanceMatrix.needsUpdate = true; S.treeUp = 0; } }
        /* camera parallax */
        S.camX.step(dt); S.camY.step(dt); S.st.camera.position.x = S.camX.x; S.st.camera.position.y = S.camY.x; S.st.camera.lookAt(S.camX.x * .3, S.camY.x * .3, -6);
        /* panel, with the puzzle swap */
        S.pX.step(dt); S.pY.step(dt); S.pS.step(dt);
        const red = REDUCED ? .2 : 1; let off = 0, fa = 1, dip = 1;
        if (S.swap) { const sw = S.swap, p = (t - sw.t0) / .34; if (p >= .5 && !sw.done) { sw.done = true; paintPanel(sw.q, sw.fill); }
            if (p < .5) { const k2 = p / .5; fa = 1 - k2; off = -k2 * k2 * .5; dip = 1 - .05 * k2; } else if (p < 1) { const k2 = (p - .5) / .5, e2 = 1 - Math.pow(1 - k2, 3); fa = e2; off = (1 - e2) * .5; dip = .95 + .05 * e2; } else S.swap = null; }
        S.faceMat.opacity = fa; S.panel.position.set(S.pX.x + off * S.pw, S.pY.x + Math.sin(t * 1.1) * .05 * red, .6);
        S.panel.rotation.set(Math.sin(t * .8) * .02 * red, Math.sin(t * .6) * .03 * red - S.camX.x * .02, 0);
        const ps = Math.max(.001, S.pS.x * dip); S.panel.scale.setScalar(ps); S.panel.visible = ps > .01;
        if (S.slotGlow.visible) {
            S.slotPulse = Math.max(0, (S.slotPulse || 0) - dt * 1.4); S.sgRed = Math.max(0, (S.sgRed || 0) - dt * 2);
            S.sgO += (S.sgT + S.sgRed * .6 - S.sgO) * Math.min(1, dt * 10); S.slotGlow.material.opacity = S.sgO * fa; S.slotGlow.visible = S.sgT > 0 || S.sgRed > 0 || S.sgO * fa > .005;
            if (S.sgRed > 0) S.slotGlow.material.color.setRGB(2.2, .3 + (1 - S.sgRed) * 1.2, .35 + (1 - S.sgRed) * .1); else S.slotGlow.material.color.setRGB(1.8, 1.4, .4);
            const gs = S.slotGlowBase * (1 + .08 * Math.sin(t * 4) + S.slotPulse * .5 + S.sgRed * .35); S.slotGlow.scale.set(gs * 1.3, gs, 1);
        }
        if (S.sn.visible) { S.snS.step(dt); const k2 = Math.max(.5, S.snS.x); S.sn.scale.set(S.snW * k2, S.snH * k2, 1); S.sn.material.opacity = fa; if (Math.abs(S.snS.x - 1) < .004 && Math.abs(S.snS.v) < .02) { S.sn.visible = false; S.ptex.needsUpdate = true; } }
        /* friend */
        S.fx.step(gdt); S.fy.step(gdt); S.fs.step(gdt);
        S.buddy.position.set(S.fx.x, S.fy.x + Math.sin(t * 1.2) * .04 * S.fs.x * red * 3, 0.8); S.buddy.scale.setScalar(Math.max(.001, S.fs.x));
        S.cloud.rotation.z = Math.sin(t * .9) * .02 * red;
        friendStep(S, gdt);
        balloonStep(S, gdt);
        poolStep(S, gdt); flyStep(S, gdt);
        for (let i = S.anims.length - 1; i >= 0; i--) if (!S.anims[i](gdt)) S.anims.splice(i, 1);
        bubblePos();
    }

    /* ===================== DOM ===================== */
    let UI = null;
    function el(tag, cls, html) { return G3.ui.el(tag, cls, html); }
    function buildUI() {
        const ui = el('div', 'm3-ui'); ROOT.appendChild(ui);
        const musicB = el('button', 'g3-ib m3-homeonly', on('music') ? SVG.music : SVG.nomusic); musicB.setAttribute('aria-label', 'Music'); musicB.setAttribute('aria-pressed', on('music'));
        musicB.onclick = () => { tog('music'); musicB.innerHTML = on('music') ? SVG.music : SVG.nomusic; musicB.setAttribute('aria-pressed', on('music')); sfx('tap'); if (on('music')) musicStart(AU.bpm, AU.tr); else musicStop(); };
        const voiceB = el('button', 'g3-ib m3-homeonly', on('voice') ? SVG.talk : SVG.notalk); voiceB.setAttribute('aria-label', 'Your friend talks'); voiceB.setAttribute('aria-pressed', on('voice'));
        voiceB.onclick = () => { tog('voice'); voiceB.innerHTML = on('voice') ? SVG.talk : SVG.notalk; voiceB.setAttribute('aria-pressed', on('voice')); sfx('tap'); if (!on('voice')) hush(); else say('Yay! I can talk again!'); };
        const tb = G3.ui.topbar(ROOT, [], () => back(), { extra: [musicB, voiceB] });
        const xb = tb.bar.firstChild;
        const snd = tb.bar.lastChild; snd.addEventListener('click', () => { if (G3.sfx.muted) musicStop(); else musicStart(AU.bpm, AU.tr); });
        const prog = el('div', 'g3-pill m3-pill'), score = el('div', 'g3-pill m3-pill');
        prog.setAttribute('role', 'status'); prog.style.display = 'none'; score.style.display = 'none';
        tb.bar.insertBefore(score, xb.nextSibling); tb.bar.insertBefore(prog, xb.nextSibling);
        const teams = el('div', 'm3-teams'); teams.style.display = 'none'; ui.appendChild(teams);
        const tools = el('div', 'm3-tools', '<button type="button" class="m3-tool" data-a="hint" aria-label="Fifty fifty: remove half of the wrong balloons">' + SVG.half + '<span>50 : 50</span><b></b></button><button type="button" class="m3-tool" data-a="hear">' + SVG.ear + '<span>Hear it</span></button>');
        ui.appendChild(tools);
        const bub = el('div', 'm3-bub', '<div class="m3-bubi"></div>'); bub.setAttribute('aria-hidden', 'true'); ui.appendChild(bub);
        const homeEl = el('div', 'm3-home'); ui.appendChild(homeEl);
        const sr = el('div', 'm3-sr'); sr.setAttribute('aria-live', 'polite'); ui.appendChild(sr);
        const ans = el('div', 'm3-sr'); ui.appendChild(ans);
        ui.addEventListener('click', onClick); ui.addEventListener('input', onInput);
        UI = { ui, xb, prog, score, teams, tools, bub, bubi: bub.firstChild, home: homeEl, sr, ans, bx: -1, by: -1, bc: '' };
    }
    function sr(t) { if (UI) UI.sr.textContent = t; }
    function bubble(text) { if (!UI || PH === 'result' || (SC && SC.port && PH !== 'home' && PH !== 'game')) return; UI.bubi.textContent = text; UI.bub.classList.add('on'); clearTimeout(BT); BT = setTimeout(() => UI && UI.bub.classList.remove('on'), Math.max(2200, Math.min(5200, text.length * 70))); }
    function hideBubble() { if (UI) UI.bub.classList.remove('on'); clearTimeout(BT); }
    /* the speech bubble sits beside the friend's head (or above it when there is no room); never in the result */
    function bubblePos() {
        if (!UI || !SC || !UI.bub.classList.contains('on')) return;
        const S = SC, f = S.fs.x, hp = STG.toScreen(S.tmpV.set(S.buddy.position.x, S.buddy.position.y + 1.95 * f, S.buddy.position.z)), rp = STG.toScreen(S.tmpV.set(S.buddy.position.x + .75 * f, S.buddy.position.y + 1.95 * f, S.buddy.position.z));
        const bw = UI.bubi.offsetWidth || 200, bh = UI.bubi.offsetHeight || 50, room = S.w - rp.x - 10;
        let x, y, c;
        const above = PH === 'game' && !S.port; if (above) UI.bubi.style.maxWidth = Math.max(170, (S.field ? S.field.l : 300) - 24) + 'px'; else if (UI.bc === 'tla') UI.bubi.style.maxWidth = '';
        if (above) { c = 'tla'; x = 14; y = hp.y - f / S.k * .7 - bh; }
        else if (room >= Math.min(bw, 170)) { c = 'l'; x = rp.x + 4; y = hp.y - bh * .55; if (room < bw) UI.bubi.style.maxWidth = Math.max(150, room) + 'px'; }
        else { c = 'tl'; x = hp.x - 20; y = hp.y - f / S.k * .7 - bh; }
        x = Math.round(Math.max(8, Math.min(x, S.w - Math.min(bw, room > 150 ? room : bw) - 8))); y = Math.round(Math.max(66, Math.min(y, S.h - bh - 10)));
        if (c !== UI.bc) { UI.bc = c; UI.bub.className = 'm3-bub on ' + (c === 'tla' ? 'tl' : c); }
        if (x !== UI.bx || y !== UI.by) { UI.bx = x; UI.by = y; UI.bub.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    }

    /* ---------- MENUS: title, modes, setup, friends, book ---------- */
    const LCOL = { 10: '#2fcf7a', 20: '#ff9a1f', 100: '#9257e8' };
    const lastLv = () => { const v = +LS.get('mg_lastlv', '10'); return LV[v] ? v : 10; };
    const modeName = (m) => (MODES.find(x => x[0] === m) || MODES[0])[2];
    function logoSVG() {
        const L1 = [['M', 0, '#ff5a5f'], ['a', 1, '#ff9f1c'], ['t', 2, '#ffd23f'], ['h', 3, '#3ddc84']], L2 = [['S', 4, '#2ec4b6'], ['k', 5, '#4d96ff'], ['y', 6, '#9b5de5'], ['P', 7, '#ff5aa8'], ['o', 8, '#ff5a5f'], ['p', 9, '#ff9f1c']];
        const w1 = { M: 82, a: 58, t: 38, h: 58 }, w2 = { S: 56, k: 56, y: 54, P: 60, o: 60, p: 60 };
        const row = (L, W2, y, fs, gap, sp) => { let tot = L.reduce((a, l) => a + W2[l[0]], 0) + gap * (L.length - 1) + (sp || 0), x = (520 - tot) / 2, out = ''; L.forEach((l, i) => { if (sp && i === 3) x += sp; const cx = x + W2[l[0]] / 2; out += '<text class="lt" style="--i:' + l[1] + '" x="' + cx.toFixed(1) + '" y="' + y + '" font-size="' + fs + '" fill="' + l[2] + '">' + l[0] + '</text>'; x += W2[l[0]] + gap; }); return out; };
        const txt = row(L1, w1, 98, 104, 4) + row(L2, w2, 206, 112, 2, 30);
        return '<svg viewBox="0 0 520 230" role="img" aria-label="Math Sky Pop"><defs><linearGradient id="m3sg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="m3lc">' + txt.replace(/class="lt" style="--i:\d+" /g, '') + '</clipPath></defs>' +
            '<g font-family="Outfit,\'Plus Jakarta Sans\',system-ui,sans-serif" font-weight="800" text-anchor="middle" stroke="#1b2350" stroke-width="12" stroke-linejoin="round" paint-order="stroke fill">' + txt + '</g>' +
            '<g clip-path="url(#m3lc)" font-family="Outfit,system-ui,sans-serif" font-weight="800" text-anchor="middle"><rect class="shine" x="0" y="0" width="200" height="230" fill="url(#m3sg)" transform="skewX(-20)"/></g></svg>';
    }
    function totalStars(s) { return [10, 20, 100].reduce((a, k) => a + (s.best['s' + k] || 0), 0) + Object.values(s.tb).reduce((a, v) => a + (+v || 0), 0); }
    function titleHTML() {
        const s = ST(), md = SET.mode, lv = lastLv(), tbv = +LS.get('mg_lasttb', '0') || 0;
        const sub = modeName(md) + ' · ' + (md === 'tables' ? (tbv ? '×' + tbv : 'Mix') : LV[lv].name);
        return '<div class="m3-title"><h1 class="m3-logo m3-in" style="--i:0;margin:0">' + logoSVG() + '</h1><div style="flex:1"></div>' +
            '<div class="m3-tbot"><div class="m3-prog m3-in" style="--i:1"><span class="m3-chip">' + ic(ICO.star) + totalStars(s) + ' <span>stars</span></span><span class="m3-chip">' + ic(ICO.abacus) + s.solved + ' <span>solved</span></span><span class="m3-chip">' + ic(ICO.fire) + s.combo + ' <span>best streak</span></span></div>' +
            '<button type="button" class="m3-play m3-in" style="--i:2" data-a="play"><b>PLAY</b><small>' + esc(sub) + '</small></button>' +
            '<div class="m3-sec m3-in" style="--i:3"><button type="button" class="m3-sb" data-a="modes">' + ic(ICO.grid) + '<span>Modes<small>' + esc(modeName(md)) + '</small></span></button><button type="button" class="m3-sb" data-a="friends">' + ic(ICO[FICO[fid()]]) + '<span>Friend<small>' + esc(F().name) + '</small></span></button><button type="button" class="m3-sb" data-a="book">' + ic(ICO.medal) + '<span>Badges<small>' + (s.stk.length + s.bdg.length) + ' won</small></span></button></div></div></div>';
    }
    function modesHTML() {
        return '<div class="m3-card m3-in" style="--i:0"><h2 class="m3-h">How do you want to play?</h2><p class="m3-sub">Pick a mode, then a level.</p><div class="m3-row m3-modes">' +
            MODES.map((x, i) => '<button type="button" class="m3-mc m3-in' + (SET.mode === x[0] ? ' on' : '') + '" style="--i:' + Math.min(6, i + 1) + ';--mc:' + MCOL[x[0]] + '" data-a="mode" data-m="' + x[0] + '" aria-pressed="' + (SET.mode === x[0]) + '">' + ic(MICO[x[0]]()) + '<b>' + x[2] + '</b><small>' + x[3] + '</small></button>').join('') + '</div></div>';
    }
    function mapHTML(md) {
        const s = ST(), d = s.daily, cur = lastLv(), pos = [[17, 62], [50, 40], [83, 62]];
        const node = (k, i) => {
            const st = md === 'daily' ? (d[k] === today() ? 3 : 0) : (s.best['s' + k] || 0);
            const sub2 = md === 'time' ? (s.ta[k] ? 'Best ' + s.ta[k] + ' XP' : 'No race yet') : md === 'surv' ? (s.sv[k] ? 'Best ' + s.sv[k] + ' right' : 'Not played') : md === 'daily' ? (d[k] === today() ? 'Done today' : 'Ready') : (s.best[k] ? 'Best ' + s.best[k] + ' XP' : 'Not played');
            return '<button type="button" class="m3-node' + (k === cur ? ' cur' : '') + '" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;--lc:' + LCOL[k] + '" data-a="go" data-lv="' + k + '" aria-label="' + LV[k].name + ', ' + LV[k].nick + ', ' + sub2 + '"><i>' + k + '</i><b>' + LV[k].name + '</b>' + (md === 'daily' ? (d[k] === today() ? ic(ICO.crown) : '') : starRow(st)) + '<small>' + sub2 + '</small></button>';
        };
        return '<div class="m3-map m3-in" style="--i:1"><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 44 C 30 44, 34 22, 50 22 S 70 44, 83 44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:14px"/><path d="M17 44 C 30 44, 34 22, 50 22 S 70 44, 83 44" fill="none" stroke="#ffc53d" stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:6px"/></svg>' + [10, 20, 100].map(node).join('') + '</div>';
    }
    function setupHTML() {
        const s = ST(), md = SET.mode;
        let h = '<div class="m3-card m3-in" style="--i:0"><h2 class="m3-h">' + esc(modeName(md)) + '</h2>';
        if (md === 'tables') {
            h += '<p class="m3-sub">Choose a times table.</p><div class="m3-row m3-tbs m3-in" style="--i:1">' + [2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => '<button type="button" class="m3-ch" data-a="table" data-t="' + t + '"><b>×' + t + '</b>' + starRow(s.tb[t] || 0) + '</button>').join('') + '<button type="button" class="m3-ch" data-a="table" data-t="0"><b>Mix</b><small>2 to 10</small></button></div>';
            return h + '</div>';
        }
        h += '<p class="m3-sub">' + (md === 'daily' ? 'Today\'s challenge: pick a level.' : 'Tap a level to start.') + '</p>';
        if (md === 'team') h += '<div class="m3-team m3-in" style="--i:1"><label class="m3-tn" style="--tc:#2f74e8">' + ic(ICO.boy) + '<input id="m3-ta" maxlength="14" value="' + esc(SET.tA) + '" aria-label="Team one name"></label><span class="m3-vs">VS</span><label class="m3-tn" style="--tc:#e0337f">' + ic(ICO.girl) + '<input id="m3-tb" maxlength="14" value="' + esc(SET.tB) + '" aria-label="Team two name"></label>' +
            '<div class="m3-turns">Turns for each team: ' + [3, 5, 10].map(n => '<button type="button" class="m3-ch' + (SET.turns === n ? ' on' : '') + '" data-a="turns" data-n="' + n + '" aria-pressed="' + (SET.turns === n) + '"><b>' + n + '</b></button>').join('') + '</div></div>';
        h += mapHTML(md);
        if (md !== 'daily') h += '<div class="m3-lab m3-in" style="--i:2">Pick your signs</div><div class="m3-row m3-ops m3-in" style="--i:2">' + Object.keys(SG).map(o => '<button type="button" class="m3-ch' + (SET.ops.includes(o) ? ' on' : '') + '" data-a="op" data-o="' + o + '" aria-pressed="' + SET.ops.includes(o) + '"><b>' + SG[o] + '</b><small>' + OPN[o] + '</small></button>').join('') + '</div>' +
            '<p class="m3-hint m3-in" style="--i:3">Every puzzle uses only the signs you pick.</p><div class="m3-lab m3-in" style="--i:3">Puzzle types</div><div class="m3-tys m3-in" style="--i:4">' + Object.keys(TYPES).map(t => '<button type="button" class="m3-ch' + (SET.types.includes(t) ? ' on' : '') + (typeOk(t, SET.ops) ? '' : ' dim') + '" data-a="type" data-t="' + t + '" aria-pressed="' + SET.types.includes(t) + '">' + ic(ICO[TICO[t]]) + '<b>' + TYPES[t].n + '</b>' + (!typeOk(t, SET.ops) ? '<small>needs ' + (t === 'tens' ? '+' : '+ or −') + '</small>' : TYPES[t].lv.length < 3 ? '<small>' + TYPES[t].lv.map(x => 'to ' + x).join(', ') + '</small>' : '') + '</button>').join('') + '</div>';
        return h + '</div>';
    }
    function friendsHTML() {
        return '<div class="m3-card m3-in" style="--i:0"><h2 class="m3-h">Your math friend</h2><p class="m3-sub">Who will play with you today?</p><div class="m3-row m3-frs">' +
            Object.keys(FR).map((k, i) => '<button type="button" class="m3-mc m3-in' + (fid() === k ? ' on' : '') + '" style="--i:' + (i + 1) + ';--mc:' + ['#5b6a8c', '#c07a42', '#8a93ad'][FR[k].K] + '" data-a="friend" data-f="' + k + '" aria-pressed="' + (fid() === k) + '">' + ic(ICO[FICO[k]]) + '<b>' + FR[k].name + '</b><small>the ' + FR[k].what + '</small></button>').join('') + '</div><button type="button" class="g3-btn pri m3-back m3-in" style="--i:4" data-a="home">Done</button></div>';
    }
    function bookHTML() {
        const s = ST();
        return '<div class="m3-card m3-in" id="m3-book" style="--i:0"><h2 class="m3-h">My badges</h2><div class="m3-bdg m3-in" style="--i:1">' +
            BADGES.map(b => { const got = s.bdg.includes(b[0]); return '<div class="m3-bg' + (got ? '' : ' off') + '">' + ic(got ? BICO[b[0]]() : ICO.lock) + '<b>' + b[2] + '</b><small>' + b[3] + '</small></div>'; }).join('') + '</div>' +
            '<h2 class="m3-h m3-in" style="--i:2;margin-top:18px">My sticker book</h2><p class="m3-sub m3-in" style="--i:2">Win a sticker every time you get 2 or 3 stars.</p><div class="m3-stks m3-in" style="--i:3">' +
            STICKERS.map((e, i) => s.stk.includes(e) ? '<span class="m3-stk" style="--r:' + ((i * 37) % 17 - 8) + 'deg">' + e + '</span>' : '<span class="m3-stk off" aria-label="Locked sticker">' + ic(ICO.lock) + '</span>').join('') + '</div><button type="button" class="g3-btn pri m3-back m3-in" style="--i:4" data-a="home">Back</button></div>';
    }
    let SWT = 0;
    /* screen change: old content 180 ms sharp out, new content 350 ms in with a 45 ms stagger */
    function showHome(html, instant) {
        const hm = UI.home; clearTimeout(SWT); hm.style.display = '';
        if (instant || !hm.firstChild || REDUCED) { const sc = hm.scrollTop; hm.classList.remove('out'); hm.innerHTML = html; if (!instant) { hm.classList.remove('on'); void hm.offsetWidth; } hm.classList.add('on'); hm.scrollTop = instant ? sc : 0; return; }
        hm.classList.add('out');
        SWT = setTimeout(() => { if (!UI) return; hm.classList.remove('out', 'on'); hm.innerHTML = html; hm.scrollTop = 0; void hm.offsetWidth; hm.classList.add('on'); }, 180);
    }
    function menuUI(ph) {
        stopGame(); PH = ph; ROOT.classList.remove('m3-ingame', 'm3-res'); if (SC && SC.port && ph !== 'home') hideBubble();
        UI.prog.style.display = UI.score.style.display = 'none'; UI.teams.style.display = 'none';
        UI.xb.innerHTML = ph === 'home' ? G3.ui.ICON.close : SVG.back; UI.xb.setAttribute('aria-label', ph === 'home' ? 'Close' : 'Back');
        UI.ans.innerHTML = ''; const sh = ROOT.querySelector('.g3-sheet'); if (sh) sh.remove();
    }
    function home(first) {
        const fromGame = PH === 'game' || PH === 'result';
        menuUI('home'); showHome(titleHTML(), false);
        setPal('day'); clearBalloons(true); layout(); musicStart(112, 0);
        if (first) later(() => { mood('wave', 1800); say(F().intro); }, 600); else if (fromGame) mood('wave', 1200);
    }
    function modes() { menuUI('modes'); showHome(modesHTML()); clearBalloons(true); layout(); }
    function setup() { menuUI('setup'); showHome(setupHTML()); layout(); }
    function friends() { menuUI('friends'); showHome(friendsHTML()); clearBalloons(true); layout(); }
    function book() { menuUI('book'); showHome(bookHTML()); clearBalloons(true); layout(); }
    function back() { if (PH === 'home') close(true); else if (PH === 'setup') modes(); else home(); }

    /* ---------- GAME ---------- */
    function stopGame() { clearInterval(TMR); TMR = 0; clearTimeout(NUDGE); G = null; }
    function decoBurst() { if (!SC) return; let i = 0; SC.balloons.forEach(b => { if (b.st === 'in' && b.deco) { const bb = b; bb.clickable = false; later(() => { if (bb.st === 'in') { bb.st = 'prepop'; bb.pt = SC.t; } }, 60 * i++); } }); }
    function start(lv, tb) {
        lv = +lv || 100; if (!LV[lv]) return; G3.sfx.unlock(); actx();
        const sh = ROOT.querySelector('.g3-sheet'); if (sh) sh.remove();
        const md = SET.mode, team = md === 'team', time = md === 'time', surv = md === 'surv', tables = md === 'tables', daily = md === 'daily';
        if (!tables) LS.set('mg_lastlv', String(lv)); else LS.set('mg_lasttb', String(+tb || 0));
        stopGame(); hideBubble();
        G = { lv, ops: SET.ops.slice(), types: SET.types.slice(), mode: md, used: new Set(), q: null, i: 0, tries: 0, lock: true, n: LV[lv].n, marks: [],
            total: team ? SET.turns * 2 : (time || surv ? 9999 : 10), tb: tables ? +tb || 0 : 0, bucket: tables ? 'tb' + (+tb || 0) : String(lv),
            teams: team ? [{ name: SET.tA || 'Boys', ic: 'boy', pts: 0, ok: 0, streak: 0, hint: 1 }, { name: SET.tB || 'Girls', ic: 'girl', pts: 0, ok: 0, streak: 0, hint: 1 }] : [{ name: 'You', pts: 0, ok: 0, streak: 0, hint: time ? 3 : 2 }],
            turn: 0, best: 0, right: 0, asked: 0, left: 60, hurried: false, hearts: 3 };
        if (tables) { G.n = 5; G.types = ['sums']; G.ops = ['mul', 'div']; }
        if (daily) { G.types = avail(lv); G.ops = lv === 10 ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div']; G.pre = dailySet(lv); }
        const g = G, wasHome = PH !== 'game' && PH !== 'result';
        if (wasHome) decoBurst();
        /* cloud wipe into the round */
        if (!REDUCED) { const wp = el('div', 'm3-wipe'); ROOT.appendChild(wp); setTimeout(() => wp.remove(), 950); sfx('whoosh'); }
        UI.home.classList.add('out');
        const setupRound = () => {
            if (G !== g || !ROOT) return;
            PH = 'game'; ROOT.classList.add('m3-ingame'); ROOT.classList.remove('m3-res', 'm3-side'); UI.home.classList.remove('on', 'out'); UI.home.style.display = 'none'; UI.home.innerHTML = '';
            UI.xb.innerHTML = SVG.back; UI.xb.setAttribute('aria-label', 'Back to menu');
            UI.prog.style.display = ''; UI.score.style.display = team ? 'none' : ''; UI.teams.style.display = team ? '' : 'none';
            UI.prog.innerHTML = time ? '<span class="m3-ring"><svg viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="14"/><circle class="fg" cx="17" cy="17" r="14" stroke-dasharray="87.96" stroke-dashoffset="0"/></svg></span><b>60</b><span class="lab">s</span>'
                : surv ? '<span class="m3-hearts">' + [0, 1, 2].map(() => '<i>' + G3.ui.ICON.heart + '</i>').join('') + '</span><b>0</b>' : '<span class="m3-trk' + (G.total > 10 ? ' dots' : '') + '">' + Array.from({ length: G.total }, () => '<i></i>').join('') + '</span>';
            UI.score.innerHTML = G3.ui.ICON.star.replace('<svg', '<svg width="20" height="20" style="color:#ffd23f"') + '<b>0</b><span class="m3-fire">' + ic(ICO.fire) + '<b></b></span>';
            setPal(tables ? 'dusk' : LV[lv].sky); clearBalloons(true); SC.sn.visible = false;
            layout(); { const ty = SC.pY.target; SC.pY.set(SC.hh + 4); SC.pY.to(ty); SC.pS.set(.6); SC.pS.to(1); } showPuzzle(null, null, false);
            paintHud();
        };
        later(setupRound, REDUCED ? 0 : 380);
        musicStart((tables ? 122 : LV[lv].bpm) + (time ? 14 : 0), LV[lv].tr);
        mood('happy', 1200);
        say(team ? 'Boys and girls, get ready! ' + G.teams[0].name + ' go first!' : time ? 'You have sixty seconds. Pop as many as you can. Go!' : surv ? 'Survival! You have three hearts. How far can you go?' : tables ? (G.tb ? 'Let\'s practise the ' + G.tb + ' times table!' : 'Times tables mix! Let\'s go!') : daily ? 'Here is today\'s special challenge! Ten puzzles. Let\'s go!' : line('start'));
        /* "Ready, set, pop!" beat */
        if (!REDUCED) { const rs = el('div', 'm3-rsp'); rs.setAttribute('aria-hidden', 'true'); ['Ready', 'Set', 'Pop!'].forEach((w2, i) => later(() => { if (G !== g || !ROOT) { rs.remove(); return; } if (!rs.parentNode) ROOT.appendChild(rs); rs.innerHTML = '<i>' + w2 + '</i>'; sfx(i < 2 ? 'tick' : 'pop'); }, 520 + i * 330)); later(() => rs.remove(), 1600); }
        later(() => { if (G === g && time && !TMR) { if (!D.hidden) TMR = setInterval(tickTime, 1000); else VIS.tmr = true; } if (G === g) next(); }, REDUCED ? 400 : 1560);
    }
    function tickTime() {
        if (!G || G.mode !== 'time') return; G.left--;
        paintHud();
        if (G.left === 10 && !G.hurried) { G.hurried = true; say(line('hurry')); AU.bpm += 16; }
        if (G.left <= 10 && G.left > 0) sfx('tick');
        if (G.left <= 0) { clearInterval(TMR); TMR = 0; G.lock = true; say(line('timeup')); const g = G; later(() => { if (G === g) end(); }, 1500); }
    }
    const Pl = () => G.teams[G.mode === 'team' ? G.turn : 0];
    function paintHud() {
        if (!G || !UI || PH !== 'game') return; const p = Pl();
        if (G.mode === 'time') {
            const f = UI.prog.querySelector('.fg'); if (f) f.setAttribute('stroke-dashoffset', (87.96 * (1 - Math.max(0, G.left) / 60)).toFixed(2));
            UI.prog.querySelector('b').textContent = Math.max(0, G.left); UI.prog.classList.toggle('m3-low', G.left <= 10); UI.prog.setAttribute('aria-label', Math.max(0, G.left) + ' seconds left');
        } else if (G.mode === 'surv') {
            UI.prog.querySelectorAll('.m3-hearts i').forEach((h, i) => h.classList.toggle('off', i >= G.hearts)); UI.prog.querySelector('b').textContent = G.right; UI.prog.setAttribute('aria-label', G.hearts + ' of 3 lives, ' + G.right + ' right');
        } else { const segs = UI.prog.querySelectorAll('.m3-trk i'); segs.forEach((s2, i) => { s2.className = G.marks[i] || (i === G.i - 1 ? 'cur' : ''); }); UI.prog.setAttribute('aria-label', 'Puzzle ' + Math.min(G.i, G.total) + ' of ' + G.total); }
        const sb = UI.score.querySelector(':scope > b'); if (sb && sb.textContent !== String(p.pts)) { sb.textContent = p.pts; if (!REDUCED) UI.score.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 300, easing: G3.M.e.bounce }); }
        const fire = UI.score.querySelector('.m3-fire'); if (fire) { const mult = p.streak >= 6 ? 3 : p.streak >= 3 ? 2 : 1, txt = '×' + mult, fb = fire.querySelector('b'); if (p.streak >= 3) { fire.classList.toggle('l2', p.streak >= 6 && p.streak < 8); fire.classList.toggle('l3', p.streak >= 8); if (!fire.classList.contains('on') || fb.textContent !== txt) { fb.textContent = txt; fire.classList.remove('on'); void fire.offsetWidth; fire.classList.add('on'); } } else fire.classList.remove('on', 'l2', 'l3'); fire.setAttribute('aria-label', p.streak >= 3 ? 'Streak ' + p.streak + ', points times ' + mult : ''); }
        if (G.mode === 'team') UI.teams.innerHTML = G.teams.map((t, i) => '<div class="m3-tp ' + (i ? 'b' : 'a') + (i === G.turn ? ' on' : '') + '">' + ic(ICO[t.ic]) + '<b>' + esc(t.name) + '</b><em>' + t.pts + '</em></div>').join('');
        const hb = UI.tools.querySelector('[data-a="hint"]'); hb.querySelector('b').textContent = p.hint; hb.disabled = !p.hint;
    }
    async function next() {
        if (!G || !ROOT) return;
        if (G.mode !== 'time' && G.mode !== 'surv' && G.i >= G.total) return end();
        if (G.mode === 'time' && G.left <= 0) return;
        if (G.mode === 'surv' && G.hearts <= 0) return end();
        G.i++; G.tries = 0; G.lock = true; clearTimeout(NUDGE); hideBubble();
        if (G.mode === 'surv') G.n = Math.min(8, LV[G.lv].n + Math.floor(G.right / 6));
        clearBalloons(true);
        if (G.mode === 'team') {
            G.turn = (G.i - 1) % 2; paintHud();
            const t = Pl(), bn = el('div', 'm3-banner ' + (G.turn ? 'b' : 'a'), ic(ICO[t.ic]) + '<span>' + esc(t.name) + '\'s turn!</span>');
            UI.ui.appendChild(bn); sfx('whoosh'); if (G.i > 1) say(pick([t.name + ', your turn!', 'Go, ' + t.name + '!', t.name + ', show us your power!', 'Come on, ' + t.name + '!', 'All eyes on the ' + t.name + '!']));
            const g = G; await sleep(REDUCED ? 300 : 1100); bn.remove(); if (!G || G !== g) return;
        }
        const q = G.q = nextQ(); G.asked++;
        paintHud(); showPuzzle(q, null, G.i > 1);
        const cols = shuf(COLS), pos = fieldSlots(q.opts.length); let fr = freeBalloons(q.opts.length);
        if (fr.length < q.opts.length) { freeAll(); fr = freeBalloons(q.opts.length); }
        q.opts.forEach((v, i) => { if (fr[i]) { showBalloon(fr[i], v, cols[i % cols.length], pos[i], 40 + i * 70); fr[i].qi = i; } });
        G.bl = fr; sfx('whoosh');
        UI.ans.innerHTML = q.opts.map((v, i) => '<button type="button" data-a="ans" data-i="' + i + '">Answer ' + (i + 1) + ': ' + esc(SAYSIGN[v] || v) + '</button>').join('');
        sr('New puzzle: ' + q.say);
        lookAt(SC.panel.position.x, SC.panel.position.y, 2.5);
        later(() => { if (G && G.q === q) G.lock = false; }, REDUCED ? 80 : 300);
        mood('think', 1100);
        if (G.mode !== 'time' && G.mode !== 'daily' && G.i > 1 && G.i % 4 === 0) later(() => { if (G && G.q === q) say(line(Math.random() < .5 ? 'wise' : 'joke')); }, 500);
        if (G.mode !== 'time') NUDGE = setTimeout(() => { if (G && G.q === q && !G.lock) { say(line('nudge')); mood('wave', 1500); } }, 16000);
    }
    function lookAt(x, y, sec) {
        if (!SC || !SC.ani) return; const L = SC.ani.lk, b = SC.buddy.position, s = Math.max(.2, SC.fs.x * 3.3);
        L.tx = clamp((x - b.x) / (s * 2.2), -1, 1); L.ty = clamp((y - b.y - s * .6) / (s * 2.2), -1, 1); L.until = SC.t + (sec || 2);
    }
    function screenOf(b) { return STG.toScreen(SC.tmpV.copy(b.grp.position)); }
    const CMB = { 3: ['Combo ×3!', '#ff9f1c', '#ff5a3d'], 5: ['On fire!', '#ff4f6d', '#e0337f'], 8: ['Unstoppable!', '#9b5de5', '#4d5bff'] };
    function comboBanner(n) { const c = CMB[n >= 8 ? 8 : n >= 5 ? 5 : 3]; const bn = el('div', 'm3-combo', '<div style="--cb1:' + c[1] + ';--cb2:' + c[2] + '">' + ic(ICO.fire) + '<span>' + c[0] + '</span></div>'); bn.setAttribute('aria-hidden', 'true'); UI.ui.appendChild(bn); setTimeout(() => bn.remove(), 1250); }
    function wrongCue(sp) {
        if (!REDUCED) { const f = el('div', 'm3-flash'); UI.ui.appendChild(f); setTimeout(() => f.remove(), 340); }
        const x = el('div', 'm3-x', ICO.cross); x.style.left = sp.x + 'px'; x.style.top = sp.y + 'px'; x.setAttribute('aria-hidden', 'true'); UI.ui.appendChild(x); setTimeout(() => x.remove(), 950);
    }
    function choose(b) {
        if (!G || G.lock || !G.q || !b || !b.clickable || b.st !== 'in') return;
        const q = G.q, v = b.v, right = q.ans === v, p = Pl(); clearTimeout(NUDGE); lookAt(b.grp.position.x, b.grp.position.y, 1.5);
        const sp = screenOf(b);
        if (right) {
            G.lock = true; b.clickable = false; b.st = 'prepop'; b.pt = SC.t; G3.buzz(12); sfx('tap');
            G.marks[G.i - 1] = G.tries ? 'miss' : 'ok';
            p.streak++; p.ok++; G.right++; G.best = Math.max(G.best, p.streak);
            const mult = p.streak >= 6 ? 3 : p.streak >= 3 ? 2 : 1, gain = (G.tries ? 5 : 10) * mult; p.pts += gain;
            b.onPop = () => { if (!G || G.q !== q) return; G3.ui.float(ROOT, sp.x, sp.y - 30, '+' + gain + (mult > 1 ? ' ×' + mult : ''), '#fff3a6'); flyTo(b, v, () => { if (G && G.q === q) { paintPanel(q, { v }); slotPop(); sfx('chime'); } }); };
            let t = null; if (p.streak === 3) t = line('combo3'); else if (p.streak === 5) t = line('combo5'); else if (p.streak === 8 || (p.streak > 8 && p.streak % 5 === 0)) t = line('combo8');
            if (t) { later(() => { sfx('combo', p.streak >= 8 ? 4 : p.streak >= 5 ? 2 : 0); comboBanner(p.streak); }, 300); if (p.streak >= 5) { G3.fx.confetti(STG, SC.panel.position, { n: 90, speed: 4 }); mood('dance', 2600); } else mood('clap', 1500); } else mood('happy', 1200);
            if (G.mode === 'time') { if (t) say(t); else if (G.right % 3 === 0) say(okLine()); }
            else say(t || (G.mode === 'team' ? pick(['Point for the ' + p.name + '! ', 'Go ' + p.name + '! ', '', '']) + okLine() : okLine()));
            sr('Correct! ' + v);
            ST().solved++; paintHud();
            const g = G, go = () => { if (G !== g) return; if (SC && SC.flyA && SC.flyA.on) { later(go, 120); return; } next(); }; later(go, G.mode === 'time' ? 900 : 1700);
        } else {
            G.tries++; p.streak = 0; sfx('bad'); mood('sad', 1100); G3.buzz([30, 40, 30]);
            deflate(b); wrongSlot(); wrongCue(sp); STG.shake(.12);
            if (G.mode === 'time') { G.left = Math.max(1, G.left - 2); G3.ui.float(ROOT, sp.x, sp.y - 40, '−2s', '#ffd0d6'); sr('Not this one. Minus two seconds.'); paintHud(); return; }
            paintHud();
            if (G.mode === 'surv' || G.tries >= 2) {
                G.lock = true; G.marks[G.i - 1] = 'miss'; const ok = SC.balloons.find(x => x.st === 'in' && x.v === q.ans && !x.deco);
                if (ok) { /* teach: the right balloon grows, glows gold, moves to the middle and wears a check; the rest float away */
                    ok.glow = 1; ok.clickable = false; ok.sc.v += 3; ok.col0 = ok.col;
                    drawNum(ok.dc, ok.v, darker(ok.col, .5), { pat: Math.max(0, COLS.indexOf(ok.col)), ok: true }); ok.dt.needsUpdate = true;
                    SC.balloons.filter(x => x !== ok && x.st === 'in' && !x.deco).forEach((x, i) => later(() => sendAway(x), 120 + i * 70));
                    const f = SC.field; if (f) { const [cx, cy] = f.P((f.l + f.r) / 2, f.t + (f.b - f.t) * .45); ok.x.to(cx); ok.ty = cy; ok.y.to(cy); }
                    ok.s *= 1.25; ok.sc.x /= 1.25; }
                later(() => { if (G && G.q === q) { paintPanel(q, { v: q.ans, cls: 'shown' }); slotPop(); } }, 380); sr('Not this one. The answer is ' + (SAYSIGN[q.ans] || q.ans));
                if (G.mode === 'surv') { G.hearts--; sfx('heart'); paintHud(); say(line('heart', SAYSIGN[q.ans] || q.ans)); }
                else say(line('reveal', SAYSIGN[q.ans] || q.ans));
                const g = G; later(() => { if (G === g && ok && ok.st === 'in') { ok.st = 'prepop'; ok.pt = SC.t; } }, 2350);
                later(() => { if (G === g) next(); }, 2800);
            } else { say(line('no')); sr('Not this one. Try again.'); }
        }
    }
    function hint() {
        if (!G || G.lock || !G.q) return; const p = Pl(); if (!p.hint) return;
        const wrong = shuf(SC.balloons.filter(b => b.st === 'in' && !b.deco && b.v !== G.q.ans));
        const k = Math.floor((wrong.length + 1) / 2); if (!k) return;
        p.hint--; wrong.slice(0, k).forEach((b, i) => { b.clickable = false; later(() => { b.sc.v += 2; puff(SC, b.grp.position.x, b.grp.position.y, b.z, b.s * 1.4); sendAway(b, true); }, i * 120); });
        sfx('whoosh'); mood('happy', 900); say(pick(['Poof! Some balloons flew away.', 'Magic! Fewer balloons now.', 'There you go, a little help!', 'Abracadabra! Now it\'s easier.'])); paintHud();
    }
    function badgesCheck(s) { const got = []; BADGES.forEach(b => { if (!s.bdg.includes(b[0]) && b[4](s)) { s.bdg.push(b[0]); got.push(b); } }); return got; }
    /* count a number up inside an element */
    function countUp(e, to, ms, delay) { const n = +to; if (!e || !isFinite(n) || REDUCED) return; const pre = e.textContent.replace(/^[\d]+/, ''), suf = String(to).replace(/^[\d]+/, ''); e.textContent = '0' + suf; void pre; setTimeout(() => { const t0 = performance.now(); const tick = (now) => { if (!e.isConnected) return; const p = Math.min(1, (now - t0) / ms), v = Math.round(n * (1 - Math.pow(1 - p, 3))); e.textContent = v + suf; if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, delay); }
    function sparkle(host, cx, cy) { if (REDUCED) return; for (let i = 0; i < 8; i++) { const s2 = el('i', 'm3-spk'), a = i / 8 * Math.PI * 2; s2.style.left = (cx - 5) + 'px'; s2.style.top = (cy - 5) + 'px'; s2.style.setProperty('--dx', Math.cos(a) * 46 + 'px'); s2.style.setProperty('--dy', Math.sin(a) * 46 + 'px'); host.appendChild(s2); setTimeout(() => s2.remove(), 650); } }
    function end() {
        if (!G) return; clearInterval(TMR); TMR = 0; clearTimeout(NUDGE); const g = G; G = null; hush();
        PH = 'result'; ROOT.classList.add('m3-res'); clearBalloons(false); UI.ans.innerHTML = ''; SC.slowT = .3;
        const s = ST(); s.games++; s.combo = Math.max(s.combo, g.best);
        let o = {}, speech = '', lose = false, icon = null, stk = null, isBest = false;
        if (g.mode === 'team') {
            const [A, B] = g.teams, win = A.pts === B.pts ? -1 : A.pts > B.pts ? 0 : 1; s.team++;
            o = { title: (win < 0 ? 'It\'s a tie!' : g.teams[win].name + ' win!'), stats: [[A.pts + ' XP', A.name + ' · ' + A.ok + '/' + g.total / 2], [B.pts + ' XP', B.name + ' · ' + B.ok + '/' + g.total / 2], [g.best, 'best streak']] }; icon = ICO.trophy;
            speech = win < 0 ? 'It\'s a tie! Everyone is a winner! Great teamwork!' : 'The ' + g.teams[win].name + ' win! What a team! ' + g.teams[1 - win].name + ', you were super too. Let\'s play again!';
        } else {
            const p = g.teams[0], acc = g.asked ? g.right / (g.mode === 'time' || g.mode === 'surv' ? g.asked : g.total) : 0;
            let stars = g.mode === 'time' ? (p.pts >= 200 ? 3 : p.pts >= 110 ? 2 : p.pts >= 40 ? 1 : 0) : g.mode === 'surv' ? (g.right >= 25 ? 3 : g.right >= 12 ? 2 : g.right >= 5 ? 1 : 0) : (acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0);
            if (g.mode === 'time') { isBest = p.pts > (s.ta[g.lv] || 0) && p.pts > 0; if (isBest) s.ta[g.lv] = p.pts; }
            else if (g.mode === 'surv') { isBest = g.right > (s.sv[g.lv] || 0) && g.right > 0; if (isBest) s.sv[g.lv] = g.right; }
            else if (g.mode === 'daily') { if (s.daily[g.lv] !== today()) { s.daily[g.lv] = today(); s.daily.n = (s.daily.n || 0) + 1; } }
            else if (g.mode !== 'tables') { isBest = p.pts > (s.best[g.lv] || 0) && p.pts > 0; if (isBest) s.best[g.lv] = p.pts; }
            if (isBest && !stars) stars = 1;
            if (g.mode === 'tables') { if (g.tb) s.tb[g.tb] = Math.max(s.tb[g.tb] || 0, stars); }
            else if (g.mode === 'solo') s.best['s' + g.lv] = Math.max(s.best['s' + g.lv] || 0, stars);
            if (stars >= 2) { const free = STICKERS.filter(e => !s.stk.includes(e)); if (free.length) { stk = pick(free); s.stk.push(stk); } }
            const sv = g.mode === 'surv'; lose = stars === 0 && g.mode !== 'daily';
            o = { stars, title: g.mode === 'daily' ? 'Challenge done!' : stars === 3 ? 'Superstar!' : stars === 2 ? 'Great job!' : stars === 1 ? 'Good try!' : 'Keep going!',
                stats: [[p.pts, 'XP'], [g.right + (g.mode === 'time' || sv ? '' : '/' + g.total), g.mode === 'time' ? 'popped' : 'right'], [g.best, 'best streak']] };
            if (g.mode === 'daily') icon = ICO.crown;
            speech = (g.mode === 'daily' ? 'Daily challenge complete! You earned a golden crown! ' : '') + line('e' + stars) + (isBest ? ' ' + line('best') : '') + (stk ? ' ' + line('sticker') : '');
        }
        const nb = badgesCheck(s);
        if (nb.length) speech += ' And you got a new badge: ' + nb.map(b => b[2]).join(' and ') + '!';
        const pts = g.teams.reduce((a, t) => a + t.pts, 0), coins = Math.round(pts / 10); try { const u = U(); u.gamePts = (u.gamePts || 0) + coins; } catch (e) { }
        save(); paintCard();
        o.buttons = [{ t: lose ? 'Try again' : 'Play again', pri: true, on: () => start(g.lv, g.tb) }, { t: 'Menu', ghost: true, on: () => home() }];
        const zero = !lose && coins <= 0 && g.mode !== 'team'; if (!lose && !zero) { sfx('fanfare'); G3.fx.confetti(STG, SC.panel.position, { n: g.mode === 'team' ? 140 : 100, speed: 4.5 }); } mood(lose ? 'wave' : 'dance', 4000);
        layout();
        later(() => {
            if (PH !== 'result' || !ROOT) return;
            const r = G3.ui.result(ROOT, o), card = r.el.querySelector('.g3-card'); if (!card) return;
            if (lose) card.classList.add('m3-lose');
            const h2 = card.querySelector('h2'); if (h2 && icon) h2.insertAdjacentHTML('afterbegin', ic(icon));
            /* the friend's line printed in the sheet (the bubble never covers the buttons) */
            const say2 = el('div', 'm3-say', ic(ICO[FICO[fid()]]) + '<span>' + esc(speech) + '</span>'); const row = card.querySelector('.g3-row'); card.insertBefore(say2, row);
            /* rewards: coins, best, sticker, badges */
            let rw = '<div class="m3-rw">';
            if (coins > 0) rw += '<div class="m3-rc" style="--d:1500ms">' + ic(ICO.coin) + '<span><b class="m3-cn">+' + coins + '</b><small>coins</small></span></div>';
            if (isBest) rw += '<div class="m3-rc new" style="--d:1650ms">' + ic(ICO.trophy) + '<span><b>New best!</b><small>' + esc(modeName(g.mode)) + '</small></span></div>';
            if (stk) rw += '<div class="m3-rc new" style="--d:1800ms"><em>' + stk + '</em><span><b>New sticker</b><small>for your book</small></span></div>';
            nb.forEach((b, i) => { rw += '<div class="m3-rc new" style="--d:' + (1950 + i * 150) + 'ms">' + ic(BICO[b[0]]()) + '<span><b>' + esc(b[2]) + '</b><small>new badge</small></span></div>'; });
            card.insertBefore(el('div', '', rw + '</div>').firstChild, say2);
            card.querySelectorAll('.g3-stats b').forEach((e, i) => { const m = /^(\d+)/.exec(e.textContent); if (m) countUp(e, e.textContent, 700, 700 + i * 120); });
            countUp(card.querySelector('.m3-cn b') || null, 0, 0, 0);
            const stE = card.querySelectorAll('.g3-stars i'); stE.forEach((st2, i) => { if (i < (o.stars || 0)) setTimeout(() => { if (!st2.isConnected) return; const rr = st2.getBoundingClientRect(), rc = card.getBoundingClientRect(); sparkle(card, rr.left - rc.left + rr.width / 2, rr.top - rc.top + rr.height / 2); }, 380 + i * 260); });
            /* coins fly from the card into the coin counter */
            if (coins > 0 && !REDUCED) setTimeout(() => { const cn = card.querySelector('.m3-cn'); if (!cn || !ROOT) return; const tr = cn.getBoundingClientRect(), rr = ROOT.getBoundingClientRect(), sx = rr.width / 2, sy = rr.height * .45;
                for (let i = 0; i < Math.min(8, coins); i++) { const c2 = el('div', 'm3-coin', ICO.coin); c2.style.left = sx + 'px'; c2.style.top = sy + 'px'; ROOT.appendChild(c2); const dx = tr.left - rr.left + 10 - sx, dy = tr.top - rr.top + 10 - sy; c2.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(calc(-50% + ' + (dx * .3 + (i - 4) * 14) + 'px),calc(-50% + ' + (dy * .3 - 60) + 'px)) scale(1.2)', opacity: 1, offset: .4 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.8)', opacity: 1 }], { duration: 700, delay: i * 60, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }); setTimeout(() => { c2.remove(); try { G3.sfx.coin(); } catch (e) { } }, 760 + i * 60); }
                cn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 320, delay: 760 }); }, 1600);
        }, 1000);
        later(() => { if (PH === 'result') say(speech); }, 1100);
        SC.pS.to(.001);
    }

    /* ---------- input ---------- */
    function onInput(e) { if (e.target.id === 'm3-ta') { SET.tA = e.target.value.trim() || 'Boys'; LS.set('mg_tA', SET.tA); } if (e.target.id === 'm3-tb') { SET.tB = e.target.value.trim() || 'Girls'; LS.set('mg_tB', SET.tB); } }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !ROOT) return; const a = b.dataset.a; G3.sfx.unlock(); actx();
        if (a === 'ans') { if (G && G.bl) choose(G.bl.find(x => x.qi === +b.dataset.i && x.st === 'in')); return; }
        sfx('tap');
        if (a === 'friend') { LS.set('mg_friend', b.dataset.f); makeFriend(SC, fid()); SC.ani.c.sq.v = -3; showHome(friendsHTML(), true); mood('wave', 1800); say(F().intro); }
        else if (a === 'mode') { SET.mode = b.dataset.m; LS.set('mg_mode', SET.mode); setup(); }
        else if (a === 'turns') { SET.turns = +b.dataset.n; LS.set('mg_turns', SET.turns); showHome(setupHTML(), true); }
        else if (a === 'op') { const o = b.dataset.o, i = SET.ops.indexOf(o); if (i >= 0) { if (SET.ops.length > 1) SET.ops.splice(i, 1); else say('Pick at least one sign!'); } else SET.ops.push(o); LS.set('mg_ops', SET.ops.join(',')); showHome(setupHTML(), true); }
        else if (a === 'type') { const t = b.dataset.t, i = SET.types.indexOf(t); if (i >= 0) { if (SET.types.length > 1) SET.types.splice(i, 1); else say('Pick at least one puzzle type!'); } else SET.types.push(t); LS.set('mg_types', SET.types.join(',')); showHome(setupHTML(), true); }
        else if (a === 'go') start(b.dataset.lv);
        else if (a === 'table') start(100, b.dataset.t);
        else if (a === 'play') { if (SET.mode === 'tables') start(100, +LS.get('mg_lasttb', '0') || 0); else start(lastLv()); }
        else if (a === 'modes') modes();
        else if (a === 'friends') friends();
        else if (a === 'home') home();
        else if (a === 'book') book();
        else if (a === 'hint') hint();
        else if (a === 'hear') { if (G && G.q) say(G.q.say, { wait: 4000 }); }
    }
    function onPointer(e) {
        if (!SC || !STG) return; G3.sfx.unlock();
        /* the balloon whose centre is nearest the finger wins (hit areas are generous and may overlap) */
        const r0 = STG.canvas.getBoundingClientRect(), mx = e.clientX - r0.left, my = e.clientY - r0.top; let b = null, bd = 1e9;
        for (const x of SC.balloons) { if (x.st !== 'in') continue; const q = STG.toScreen(SC.tmpV.copy(x.grp.position)), rp = x.s * x.sc.x * 1.25 / SC.k, d = Math.hypot(q.x - mx, (q.y - my) * .85); if (d < rp && d < bd) { bd = d; b = x; } }
        if (!b) { if (STG.pick(e.clientX, e.clientY, [SC.buddyHit], false)) { sfx('boing'); mood('boing', 1200); say(Math.random() < .5 ? line('tap') : line('joke')); } return; }
        if (b.deco) { if (!b.clickable && PH !== 'home') return; b.st = 'prepop'; b.pt = SC.t; mood('clap', 900); later(() => { if (PH === 'home' && SC) { const fr = freeBalloons(1)[0]; if (fr) { const a = SC.homeArea; const left = Math.random() < .5, px = left ? a.l + 40 + Math.random() * 60 : a.r - 40 - Math.random() * 60, py = a.t + 30 + Math.random() * Math.max(40, a.b - a.t - 60); showBalloon(fr, String(R(1, 9)), pick(COLS), { x: (px - SC.w / 2) * SC.k, y: (SC.h / 2 - py) * SC.k, s: (SC.port ? 36 : 54) * SC.k / .92 }, 0, true); } } }, 1400); return; }
        choose(b);
    }
    function onMove(e) {
        if (!SC || !STG) return; const nx = e.clientX / STG.w * 2 - 1, ny = e.clientY / STG.h * 2 - 1;
        if (!REDUCED) { SC.camX.to(nx * .25); SC.camY.to(-ny * .15); }
        lookAt(nx * SC.hw, -ny * SC.hh, 2.4);
    }
    function onKey(e) {
        if (!ROOT) return;
        if (e.key === 'Escape') { if (ROOT.querySelector('.g3-sheet')) { home(); return; } back(); return; }
        if (G && G.q && !G.lock && /^[1-8]$/.test(e.key) && G.bl) { const list = G.bl.filter(b => b.st === 'in' && b.clickable).sort((a, b) => a.grp.position.x - b.grp.position.x || b.grp.position.y - a.grp.position.y); const b = list[+e.key - 1]; if (b) choose(b); }
    }
    function onPop() {
        if (!ROOT || closing) return;
        if (PH !== 'home') { try { history.pushState({ g3: 'math' }, ''); } catch (e) { } back(); }
        else close(false);
    }
    /* auto-pause when the app is hidden, resume when it is back */
    function onHidden() { if (!ROOT) return; if (TMR) { clearInterval(TMR); TMR = 0; VIS.tmr = true; } if (AU.playing) VIS.music = true; musicStop(); hush(); if (AU.ctx && AU.ctx.state === 'running') try { AU.ctx.suspend().catch(() => { }); } catch (e) { } }
    function onVis() {
        if (!ROOT || D.hidden) return;
        if (AU.ctx && AU.ctx.state !== 'running') try { AU.ctx.resume().catch(() => { }); } catch (e) { } if (VIS.tmr && !TMR && G && G.mode === 'time' && G.left > 0) TMR = setInterval(tickTime, 1000); if (VIS.music && on('music')) musicStart(AU.bpm, AU.tr); VIS.tmr = false; VIS.music = false;
    }

    /* ===================== open / close ===================== */
    function paintCard() { try { const e = D.getElementById('gm-mg-live'); if (e) { const s = ST(); e.textContent = s.solved ? s.solved + ' puzzles solved' : ''; } } catch (e) { } }
    function fallback() { try { if (W.LRMG && typeof W.LRMG.open === 'function') { W.LRMG.open(); return true; } } catch (e) { } return false; }
    /* branded loader: a bouncing balloon and a filling bar (only shown when loading takes over 250 ms) */
    function loader() {
        const l = el('div', 'm3-load', '<div>' + ICO.balloon('#ff6b7a').replace('<svg', '<svg width="84" height="110"') + '<i><b></b></i></div>'); l.setAttribute('role', 'status'); l.setAttribute('aria-label', 'Loading Math Sky Pop'); ROOT.appendChild(l);
        const bar = l.querySelector('i b');
        return { set(p) { bar.style.width = Math.round(p * 100) + '%'; }, done() { l.style.opacity = '0'; setTimeout(() => l.remove(), 340); } };
    }
    let unHide = null;
    async function open(opts) {
        if (ROOT || OPENING) return;
        if (!W.G3 || !G3.glOk()) { fallback(); return; }
        OPENING = true; closing = false;
        css();
        ROOT = G3.ui.root('g3-math', { label: 'Math Sky Pop' });
        const LD = loader();
        const fail = () => { LD.done(); OPENING = false; const r = ROOT; ROOT = null; W.removeEventListener('popstate', onPop); if (r) r.remove(); try { if (history.state && history.state.g3 === 'math') history.back(); } catch (x) { } fallback(); };
        try { history.pushState({ g3: 'math' }, ''); } catch (e) { }
        W.addEventListener('popstate', onPop);
        try { await G3.load(); } catch (e) { fail(); return; }
        LD.set(.35);
        try { if (D.fonts && D.fonts.load) await Promise.race([Promise.all([D.fonts.load('800 40px Outfit'), D.fonts.load('700 16px "Plus Jakarta Sans"')]), sleep(800)]); } catch (e) { }
        if (!ROOT) { OPENING = false; return; }
        try {
            STG = G3.stage(ROOT, { fov: FOV, far: 300, exposure: 1, shadows: false, post: true, bloom: { strength: .3, radius: .5, threshold: 1.05 }, vignette: { offset: 1.1, darkness: .3 } });
            if (STG.T.NeutralToneMapping != null) STG.renderer.toneMapping = STG.T.NeutralToneMapping;
        } catch (e) { fail(); return; }
        if (STG.tier === 'low') ROOT.classList.add('m3-low3');
        SC = build(STG); LD.set(.6);
        STG.add(frame);
        STG.onResize = () => { if (SC) { SC.pSize = ''; layout(); if (G && G.q && G.bl && PH === 'game') { const pos = fieldSlots(G.bl.length); G.bl.forEach((b, i) => { if (b.st === 'in') { b.x.to(pos[i].x); b.ty = pos[i].y; b.y.to(pos[i].y); b.s = pos[i].s; } }); } } };
        buildUI();
        STG.canvas.addEventListener('pointerdown', onPointer);
        ROOT.addEventListener('pointermove', onMove, { passive: true });
        D.addEventListener('keydown', onKey); D.addEventListener('visibilitychange', onVis); unHide = G3.ui.onHide(onHidden);
        SC.envName = 'sunny';
        try { await Promise.race([G3.env(STG, 'sunny', { intensity: PAL.day.envI }), sleep(1500)]); } catch (e) { }
        if (!ROOT || !SC) { OPENING = false; return; }
        LD.set(.8);
        layout();
        /* warm every shader the round will use (balloons, strips, number, slot) before the first frame */
        { const b0 = SC.balloons[0], B0 = SC.bursts[0], vis = [b0.grp, b0.str, B0.im, SC.fly, SC.sn, SC.rings[0].s, SC.trail[0].s, SC.puffs[0].s];
            b0.grp.position.set(0, 0, -2); vis.forEach(o => o.visible = true);
            try { if (STG.renderer.compileAsync) await Promise.race([STG.renderer.compileAsync(STG.scene, STG.camera), sleep(2500)]); } catch (e) { }
            if (SC) vis.forEach(o => o.visible = false); }
        if (!ROOT || !SC) { OPENING = false; return; }
        { const fx = SC.fx.target, fy = SC.fy.target, fs = SC.fs.target; SC.fx.set(fx); SC.fy.set(fy - 1.5); SC.fy.to(fy); SC.fs.set(fs * .6); SC.fs.to(fs); }
        STG.start(); LD.set(1);
        LD.done(); OPENING = false;
        if (opts && opts.mode && MODES.some(m => m[0] === opts.mode)) { SET.mode = opts.mode; LS.set('mg_mode', SET.mode); }
        home(true); warm();
    }
    function close(fromUI) {
        if (!ROOT || closing) return; closing = true;
        stopGame(); hush(); musicStop(); clearTimeout(BT); clearTimeout(SWT);
        TIMERS.forEach(h => clearTimeout(h)); TIMERS.clear();
        W.removeEventListener('popstate', onPop); D.removeEventListener('keydown', onKey); D.removeEventListener('visibilitychange', onVis); if (unHide) { unHide(); unHide = null; }
        try { if (STG) { STG.canvas.removeEventListener('pointerdown', onPointer); STG.dispose(); } } catch (e) { }
        STG = null; SC = null; UI = null;
        const r = ROOT; ROOT = null; PH = 'home';
        r.remove();
        if (fromUI) { try { if (history.state && history.state.g3 === 'math') history.back(); } catch (e) { } }
        paintCard();
        closing = false;
        try { W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'math' } })); } catch (e) { }
    }

    setTimeout(paintCard, 1500);
    W.G3G = W.G3G || {};
    W.G3G.math = { open, close, root: '#g3-math', _t: { get G() { return G; }, get SC() { return SC; }, get PH() { return PH; }, start, choose, hint, end, home, modes, setup, LV, TYPES } };
})();
