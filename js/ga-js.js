/* ===== LunaRise Arcade: the games of LunaRise in their own full-screen app =====
   A store-like home (featured games, game of the day, shelves by skill), a page for every game
   (screenshots, what you learn, how to play, your stats, achievements, your rating), Top picks, Library and Search.
   Everything is in English; the game texts can be read in one of 14 languages (ga/i18n.json, loaded when asked).
   Games are opened through their own launchers; the Arcade hides while a game runs and comes back when it closes. */
(function () {
    'use strict';
    if (window.GA) return;
    const D = document, W = window;
    const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const buzz = (n) => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) { } };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const DV = (D.currentScript && D.currentScript.getAttribute('data-dv')) || '1';

    const LANGS = [
        { c: 'uz', n: 'Uzbek', nn: "O'zbekcha", f: '🇺🇿' }, { c: 'ru', n: 'Russian', nn: 'Русский', f: '🇷🇺' },
        { c: 'tr', n: 'Turkish', nn: 'Türkçe', f: '🇹🇷' }, { c: 'ar', n: 'Arabic', nn: 'العربية', f: '🇸🇦', rtl: 1 },
        { c: 'es', n: 'Spanish', nn: 'Español', f: '🇪🇸' }, { c: 'fr', n: 'French', nn: 'Français', f: '🇫🇷' },
        { c: 'de', n: 'German', nn: 'Deutsch', f: '🇩🇪' }, { c: 'zh-CN', n: 'Chinese', nn: '中文', f: '🇨🇳' },
        { c: 'ja', n: 'Japanese', nn: '日本語', f: '🇯🇵' }, { c: 'ko', n: 'Korean', nn: '한국어', f: '🇰🇷' },
        { c: 'hi', n: 'Hindi', nn: 'हिन्दी', f: '🇮🇳' }, { c: 'pt', n: 'Portuguese', nn: 'Português', f: '🇧🇷' },
        { c: 'it', n: 'Italian', nn: 'Italiano', f: '🇮🇹' }, { c: 'kk', n: 'Kazakh', nn: 'Қазақша', f: '🇰🇿' }];
    const LG = (c) => LANGS.find((x) => x.c === c) || null;

    /* ---------- the games ---------- */
    const call = (n, ...a) => () => { const f = n.split('.').reduce((o, k) => o && o[k], W); if (typeof f === 'function') return f.apply(null, a); throw new Error('not ready: ' + n); };
    const G = [
        {
            id: 'balloon', name: "Lumi's Balloon Party", tag: 'Listen and pop the right balloon', icon: '🎈', c1: '#f472b6', c2: '#fde047',
            cats: ['kids', 'listening'], ages: '4+', lv: 'Pre-A1 – A1', players: '1 player', time: '5 min', run: call('kgOpen', 'balloon'), root: '#kg',
            about: 'A 3D carnival dart booth. Lumi says “Pop the red cat!”, your child taps the balloon and a dart flies. Levels go from a sunny day fair to a glowing night fair, with balloon rush rounds, tickets, prizes and stickers. No reading needed.',
            learn: [['Listening', 90], ['Colours & animals', 80], ['Vocabulary', 60]],
            how: ['Listen to Lumi.', 'Find the balloon she names.', 'Tap it and the dart flies.', 'Pop them all to win tickets and stickers.'],
            feats: ['3D carnival', 'No reading needed', 'Balloon rush', 'Stickers']
        },
        {
            id: 'listen', name: 'Listen & Find', tag: 'Hear a short story, find the picture', icon: '🐧', c1: '#2fd3a0', c2: '#ffcf3f',
            cats: ['kids', 'listening', 'reading'], ages: '5+', lv: 'A1 – A2', players: '1 player', time: '5 min', run: call('LRLF.open'), root: '#lf',
            about: 'Pip the 3D penguin reads a short English story about one picture. Listen, look closely and tap the right one. Easy has 2 pictures, Normal 4, and Hard 6 with tiny differences. Every picture is new.',
            learn: [['Listening', 95], ['Reading', 60], ['Attention to detail', 80]],
            how: ['Pip reads a short story.', 'Look at every picture.', 'Tap the one the story is about.', 'Earn stickers as you go.'],
            feats: ['3D penguin', '3 levels', 'New pictures every time', 'Voice on or off']
        },
        {
            id: 'math', name: 'Math Sky Pop', tag: 'Pop the balloon with the right answer', icon: '🧮', c1: '#4d96ff', c2: '#ffd23f',
            cats: ['kids', 'maths'], ages: '5+', lv: 'Numbers in English', players: '1–2 teams', time: '5 min', run: call('LRMG.open'), root: '#mg',
            about: 'A puzzle with a hidden number floats in the sky. Pop the one balloon with the right answer! Sums, story sums, patterns, counting, tens and ones, odd and even, up to 10, 20 or 100. A 3D panda, bear or koala cheers you on in English. Play solo, Boys vs Girls, Survival, Times tables or the Daily challenge.',
            learn: [['Maths', 95], ['Numbers in English', 80], ['Listening', 50]],
            how: ['Read or hear the puzzle.', 'Work out the hidden number.', 'Pop the balloon with the answer.', 'Keep your streak going.'],
            feats: ['3D animal friend', '8 puzzle types', 'Boys vs Girls', 'Daily challenge']
        },
        {
            id: 'dash', name: 'Word Dash', tag: 'Run, jump and spell in a 3D metro', icon: '🏃', c1: '#6366f1', c2: '#a3e635',
            cats: ['action', 'spelling'], ages: '8+', lv: 'A1 – B1', players: '1 player', time: '3 min', run: call('kgOpen', 'dash'), root: '#kg',
            about: 'A 3D metro runner at sunset: switch tracks, jump hurdles, roll under barriers and ride on train roofs. Hear a word, see it in your language, then grab its English letters in order. Every word you spell raises your score multiplier.',
            learn: [['Spelling', 90], ['Vocabulary', 80], ['Listening', 60]],
            how: ['Swipe left or right to switch tracks.', 'Swipe up to jump, down to roll.', 'Grab the letters of the word in order.', 'Spell words to raise your multiplier.'],
            feats: ['3D runner', 'Missions & levels', 'Upgrades', 'Voice']
        },
        {
            id: 'typer', name: 'Neon Typer', tag: 'Type words to stop the drones', icon: '⌨️', c1: '#ec4899', c2: '#67e8f9',
            cats: ['action', 'spelling'], ages: '10+', lv: 'A2 – C1', players: '1 player', time: '4 min', run: call('kgOpen', 'typer'), root: '#kg',
            about: 'A rainy cyberpunk rooftop at night. Drones fly between the towers: type their words to shoot them down. Translate mode shows the word in your language and you type the English. Sentinel bosses, overdrive and a new perk after every wave.',
            learn: [['Spelling', 90], ['Typing speed', 85], ['Translation', 60]],
            how: ['Read the word on a drone.', 'Type it to lock on and fire.', 'Clear the wave before they land.', 'Pick a perk after every wave.'],
            feats: ['WPM & accuracy', 'Translate mode', 'Dictation', 'Boss waves']
        },
        {
            id: 'swipe', name: 'Real or Wrong?', tag: 'A TV quiz show of English mistakes', icon: '🎤', c1: '#7c3aed', c2: '#4ade80',
            cats: ['quiz', 'grammar'], ages: '10+', lv: 'A2 – C1', players: '1 player', time: '4 min', run: call('kgOpen', 'swipe'), root: '#kg',
            about: 'A TV quiz show under the spotlights. Round 1: press REAL or WRONG. Round 2: tap the wrong word. Round 3: a 30-second lightning round. Three strikes and you are out. Ask the audience, use a hint, or play the daily show.',
            learn: [['Grammar', 90], ['Idioms', 60], ['Reading', 70]],
            how: ['Read the sentence.', 'Decide: real English or wrong?', 'In round 2, tap the wrong word.', 'Beat the lightning round.'],
            feats: ['3 rounds', 'Spot the error', 'Daily show', 'Power-ups']
        },
        {
            id: 'voyage', name: 'Word Voyage', tag: 'A crossword trip around the world', icon: '🧭', c1: '#f59e0b', c2: '#fde68a',
            cats: ['puzzle', 'spelling'], ages: '8+', lv: 'A1 – B2', players: '1 player', time: '5 min', run: call('kgOpen', 'voyage'), root: '#kg',
            about: 'A hot-air balloon trip around a 3D globe. Swipe the letters on the compass to fill each crossword. Find treasure squares, fill your sail with quick words, beat the storm on the last level of every country and collect postcards and passport stamps.',
            learn: [['Vocabulary', 90], ['Spelling', 80], ['Word building', 85]],
            how: ['Swipe across the letters to make a word.', 'Fill every word in the crossword.', 'Find the treasure squares.', 'Collect a stamp in every country.'],
            feats: ['3D globe', '240 levels', '20 countries', 'Passport & postcards']
        },
        {
            id: 'galaxy', name: 'Galaxy Rush', tag: 'A live space quiz for the whole class', icon: '🚀', c1: '#ffab3d', c2: '#ffd75e',
            cats: ['quiz', 'party'], ages: '8+', lv: 'A1 – C1', players: '1–30 players', time: '10 min', run: () => W.grOpen && W.grOpen({ preventDefault() { }, stopPropagation() { } }), root: '#gr-ovl',
            about: 'A live 3D space race for the whole class. Pick a planet, star, rocket or meteor, answer in 25 seconds and fly toward a burning Sun. Use power-ups (Double, Shield, 50/50) and win big on Supernova questions. Play solo, host a room or join one with a code.',
            learn: [['Vocabulary', 70], ['Grammar', 70], ['Quick thinking', 90]],
            how: ['Host a room or join with a code.', 'Pick your planet, star, rocket or meteor.', 'Answer before the 25 seconds run out.', 'Use power-ups and win the Supernova.'],
            feats: ['2–30 players', 'Teams', 'Power-ups', 'AI quiz maker']
        },
        {
            id: 'chess', name: 'Chess Arena', tag: 'Chess with every move said in English', icon: '♞', c1: '#67e8f9', c2: '#818cf8',
            cats: ['strategy', 'party'], ages: '6+', lv: 'All levels', players: '1–2 players', time: '15 min', run: () => { let done = false; const go = () => { if (done) return; done = true; removeEventListener('popstate', pop); W.navigateTo('chess'); }, pop = () => setTimeout(go, 40); const back = !!(history.state && history.state.ga); if (back) addEventListener('popstate', pop); closeNow(); if (back) setTimeout(go, 700); else go(); }, root: 'body[data-view="chess"]',
            about: 'A classic wooden board with smooth moves and real piece sounds, with a 3D view one tap away. Play the engine from easy to grandmaster, challenge a friend online, race the clock in Puzzle Rush, and hear every move in English.',
            learn: [['Strategy', 95], ['Listening', 50], ['Focus', 80]],
            how: ['Pick a level or play a friend.', 'Drag or tap a piece to move.', 'Listen to every move in English.', 'Try Puzzle Rush against the clock.'],
            feats: ['Wooden & 3D board', 'Puzzle Rush', 'Easy to grandmaster', 'Play a friend online']
        }
    ];
    const GM = {}; G.forEach((g) => { GM[g.id] = g; });

    /* ---------- Games 2.0: the 3D versions, loaded on demand (map of file hashes in app.html #g3-map) ---------- */
    const G3MAP = (() => { try { const e = D.getElementById('g3-map'); return e ? JSON.parse(e.textContent) : null; } catch (e) { return null; } })();
    const G3_IDS = { balloon: 1, listen: 1, math: 1, dash: 1, typer: 1, swipe: 1, voyage: 1 };
    let G3K = null; const G3F = {};
    function g3gl() { try { if (LS_('g3_off') === '1') return false; const c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
    function LS_(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function g3js(src, id, three) {
        return new Promise((res, rej) => {
            const s = D.createElement('script'); s.src = src; s.async = true; if (id) s.id = id; if (three) s.setAttribute('data-three', three);
            s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error('load ' + src)); }; D.head.appendChild(s);
        });
    }
    function g3get(id) {
        if (!G3MAP || !G3MAP.kit || !G3MAP[id] || !g3gl()) return Promise.reject(new Error('no 3d'));
        if (!G3K) G3K = (W.G3 ? Promise.resolve() : g3js('js/g3-kit.js?v=' + G3MAP.kit, 'g3-kit', G3MAP.three)).catch((e) => { G3K = null; throw e; });
        return G3K.then(() => G3F[id] || (G3F[id] = g3js('js/g3-' + id + '.js?v=' + G3MAP[id]).catch((e) => { delete G3F[id]; throw e; })));
    }
    W.LRG3 = { get: g3get, ids: G3_IDS };
    Object.keys(G3_IDS).forEach((id) => {
        const g = GM[id], old = g.run, oldRoot = g.root;
        g.root = '#g3-' + id + ', ' + oldRoot;
        g.run = () => {
            const fall = () => { if (!RUN || RUN.id !== id) return; RUN.g3 = false; bk(true); try { old(); } catch (e) { toast('The game is still loading. Try again in a moment.'); back2(); } };
            g3get(id).then(() => {
                if (!RUN || RUN.id !== id) return;
                const x = W.G3G && W.G3G[id]; if (!x) { fall(); return; }
                RUN.g3 = true;
                Promise.resolve().then(() => x.open()).catch((e) => { console.error(e); fall(); });
            }, fall);
        };
    });
    { const gx = GM.galaxy, old = gx.run; gx.run = () => { const go = () => { if (RUN && RUN.id === 'galaxy') old(); }; g3get('galaxy').then(go, go); }; }
    const CATS = [['all', 'All', 'fa-border-all'], ['kids', 'Kids', 'fa-child-reaching'], ['listening', 'Listening', 'fa-headphones'], ['spelling', 'Spelling', 'fa-spell-check'],
        ['grammar', 'Grammar', 'fa-pen-nib'], ['quiz', 'Quiz', 'fa-circle-question'], ['action', 'Action', 'fa-bolt'], ['puzzle', 'Puzzle', 'fa-puzzle-piece'],
        ['maths', 'Maths', 'fa-calculator'], ['strategy', 'Strategy', 'fa-chess-knight'], ['party', 'With friends', 'fa-user-group'], ['reading', 'Reading', 'fa-book-open']];
    const CN = {}; CATS.forEach((c) => { CN[c[0]] = c[1]; });

    /* pictures: real screenshots from each game (img/ga/<id>-1.webp …) */
    const SHOTS = { n: 3 };
    const shot = (id, i) => 'img/ga/' + id + '-' + i + '.webp?v=' + DV;

    /* ---------- state kept on the device ---------- */
    const S = { lang: LSg('ga_lang', ''), tab: 'home', cat: 'all', q: '' };
    if (S.lang && !LG(S.lang)) S.lang = '';
    const ST = LSg('ga_st', {});     /* id -> { n: plays, t: seconds, l: last play, d: [days], r: rating 1-5 } */
    const REC = LSg('ga_rec', []);   /* recent searches */
    const st = (id) => ST[id] || (ST[id] = { n: 0, t: 0, l: 0, d: [] });
    const save = () => LSs('ga_st', ST);
    const day = (t) => new Date(t || Date.now()).toISOString().slice(0, 10);
    const fmtT = (s) => s < 60 ? (s > 0 ? '<1 min' : '0 min') : s < 3600 ? Math.round(s / 60) + ' min' : (s / 3600).toFixed(1).replace('.0', '') + ' h';
    const ago = (t) => { if (!t) return ''; const m = (Date.now() - t) / 6e4; return m < 2 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
    const gotd = () => { const d = day(); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; return G[h % G.length]; };

    /* ---------- 14 languages (texts translated ahead, kept in ga/i18n.json) ---------- */
    let I18N = null, I18P = null;
    function i18n() { if (I18N) return Promise.resolve(I18N); if (!I18P) I18P = fetch('ga/i18n.json?v=' + DV).then((r) => r.ok ? r.json() : {}).catch(() => ({})).then((j) => (I18N = j || {})); return I18P; }
    const tr = (g, k) => { if (!S.lang || !I18N || !I18N[S.lang] || !I18N[S.lang][g.id]) return null; return I18N[S.lang][g.id][k] || null; };

    /* ---------- achievements, worked out from what the player did ---------- */
    function ach(g) {
        const s = st(g.id), days = (s.d || []).length;
        return [
            ['fa-flag-checkered', 'First play', 'Open the game once', s.n >= 1],
            ['fa-repeat', 'Regular', 'Play 5 times', s.n >= 5, Math.min(1, s.n / 5)],
            ['fa-calendar-check', 'Three days', 'Play on 3 different days', days >= 3, Math.min(1, days / 3)],
            ['fa-hourglass-half', 'Marathon', 'Play for 1 hour in all', s.t >= 3600, Math.min(1, s.t / 3600)],
            ['fa-star', 'Critic', 'Rate the game', !!s.r]
        ];
    }

    /* ---------- screen ---------- */
    let EL = null, NAV = [], VIEW = null, RET = null, closedAt = 0, RUN = null, HERO_T = 0;
    function open(id) {
        css();
        if (!EL) {
            RET = D.activeElement;
            EL = D.createElement('div'); EL.id = 'ga'; EL.setAttribute('data-no-guard', ''); EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'LunaRise Arcade');
            EL.innerHTML = '<div class="ga-bg" aria-hidden="true"><i></i><i></i></div>' +
                '<header class="ga-top"><button type="button" class="ga-ib" data-a="back" aria-label="Back"><i class="fa-solid fa-chevron-left"></i></button>' +
                '<div class="ga-brand" id="ga-title"><span class="ga-logo" aria-hidden="true"><i class="fa-solid fa-gamepad"></i></span><b>Arcade</b></div>' +
                '<label class="ga-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="ga-q" type="search" placeholder="Search games, skills…" autocomplete="off" enterkeyhint="search" aria-label="Search games"></label>' +
                '<button type="button" class="ga-lang" data-a="lang" aria-label="Language for game texts"><span id="ga-flag"></span></button></header>' +
                '<nav class="ga-tabs" role="tablist" aria-label="Arcade sections">' +
                tabB('home', 'fa-compass', 'Discover') + tabB('top', 'fa-trophy', 'Top picks') + tabB('kids', 'fa-child-reaching', 'Kids') + tabB('lib', 'fa-layer-group', 'Library') +
                '</nav><main id="ga-main" class="ga-main" tabindex="-1"></main><div id="ga-sheet" class="ga-sheet" hidden></div>';
            D.body.appendChild(EL); D.documentElement.classList.add('ga-lock');
            EL.addEventListener('click', onClick); EL.addEventListener('input', onInput); EL.addEventListener('keydown', onKeyIn);
            D.addEventListener('keydown', onKey); addEventListener('popstate', onPop);
            try { history.pushState({ ga: 1 }, ''); } catch (e) { }
            requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
            flag();
            if (S.lang) i18n().then(() => { if (EL && VIEW && VIEW.v === 'game') paint(false); });
            try { W.LRKG && W.LRKG.load && W.LRKG.load(); } catch (e) { }
        }
        NAV = [];
        if (id && GM[id]) { VIEW = { v: 'home', a: {} }; go('game', { id }); } else go(S.tab || 'home', {}, true);
    }
    const tabB = (t, i, n) => '<button type="button" role="tab" class="ga-tab" data-a="tab" data-t="' + t + '"><i class="fa-solid ' + i + '" aria-hidden="true"></i><span>' + n + '</span></button>';
    function closeNow() {
        if (!EL) return;
        clearInterval(HERO_T); EL.classList.remove('on'); D.documentElement.classList.remove('ga-lock');
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop);
        const el = EL; EL = null; VIEW = null;
        setTimeout(() => el.remove(), REDUCED ? 0 : 300);
        try { if (history.state && history.state.ga) { closedAt = Date.now(); history.back(); } } catch (e) { }
    }
    function close() { closeNow(); if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { } }
    function onPop() { if (EL && RUN && RUN.id === 'galaxy' && Date.now() - closedAt > 1500) { exitGame(true); return; } if (!EL || RUN || Date.now() - closedAt < 1500) return; try { history.pushState({ ga: 1 }, ''); } catch (e) { } back(); }
    function onKey(e) { if (!EL || RUN) return; if (e.key === 'Escape') { if (!$('#ga-sheet', EL).hidden) { sheet(''); return; } back(); } }
    function onKeyIn(e) { const t = e.target; if (e.key === 'Enter' && t.id === 'ga-q') { remember(t.value); t.blur(); } if ((e.key === 'Enter' || e.key === ' ') && t.matches('[data-a][role="link"]')) { e.preventDefault(); t.click(); } }
    function go(v, a, root) { if (VIEW && !root) NAV.push(VIEW); VIEW = { v, a: a || {} }; if (root) NAV = []; paint(true); }
    function back() { if (!$('#ga-sheet', EL).hidden) { sheet(''); return; } if (S.q && VIEW && VIEW.v === 'search') { S.q = ''; $('#ga-q', EL).value = ''; go(S.tab, {}, true); return; } if (NAV.length) { VIEW = NAV.pop(); paint(true); } else close(); }
    function flag() { const f = $('#ga-flag', EL); if (!f) return; const l = LG(S.lang); f.innerHTML = l ? '<b>' + l.f + '</b><span>' + esc(l.nn) + '</span>' : '<b>🇬🇧</b><span>EN</span>'; }

    function paint(top) {
        if (!EL || !VIEW) return;
        clearInterval(HERO_T);
        const m = $('#ga-main', EL), v = VIEW.v;
        $$('.ga-tab', EL).forEach((b) => { const on = b.dataset.t === (v === 'game' ? S.tab : v); b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
        EL.classList.toggle('ga-detail', v === 'game');
        let h = '';
        if (v === 'home') h = vHome(); else if (v === 'top') h = vTop(); else if (v === 'kids') h = vKids(); else if (v === 'lib') h = vLib(); else if (v === 'search') h = vSearch(); else if (v === 'game') h = vGame(GM[VIEW.a.id]);
        m.innerHTML = '<div class="ga-page">' + h + '</div>';
        if (top) m.scrollTop = 0;
        if (v === 'home') heroGo();
        reveal(m);
        imgs(m);
    }
    /* a picture that is missing falls back to the game's own colours and icon */
    function imgs(r) { $$('img[data-g]', r).forEach((i) => { i.addEventListener('error', () => { const p = i.parentElement; if (p) p.classList.add('noimg'); i.remove(); }, { once: true }); }); }
    function reveal(r) {
        if (REDUCED || !('IntersectionObserver' in W)) return;
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: r, rootMargin: '0px 0px -6% 0px' });
        $$('.ga-rv', r).forEach((x) => io.observe(x));
    }

    /* ---------- pieces ---------- */
    const gv = (g) => 'style="--c1:' + g.c1 + ';--c2:' + g.c2 + '"';
    const icon = (g, cls) => '<span class="ga-icon ' + (cls || '') + '" ' + gv(g) + ' aria-hidden="true"><img data-g alt="" loading="lazy" decoding="async" src="' + shot(g.id, 'i') + '"><em>' + g.icon + '</em></span>';
    const meta = (g) => { const s = st(g.id); return s.n ? 'Played ' + s.n + (s.n === 1 ? ' time' : ' times') : esc(CN[g.cats[0]] || '') + ' · ' + esc(g.ages); };
    const tile = (g) => '<button type="button" class="ga-tile ga-rv" data-a="game" data-id="' + g.id + '" ' + gv(g) + '>' +
        '<span class="ga-cover"><img data-g alt="" loading="lazy" decoding="async" src="' + shot(g.id, 1) + '"><em aria-hidden="true">' + g.icon + '</em></span>' +
        '<span class="ga-trow">' + icon(g, 'sm') + '<span class="ga-tt"><b>' + esc(g.name) + '</b><small>' + meta(g) + '</small></span></span></button>';
    const row = (g, n) => '<button type="button" class="ga-row ga-rv" data-a="game" data-id="' + g.id + '">' + (n ? '<span class="ga-rank">' + n + '</span>' : '') + icon(g) +
        '<span class="ga-tt"><b>' + esc(g.name) + '</b><small>' + esc(g.tag) + '</small><i>' + g.cats.slice(0, 2).map((c) => esc(CN[c])).join(' · ') + ' · ' + esc(g.ages) + (st(g.id).r ? ' · ' + st(g.id).r + '★' : '') + '</i></span>' +
        '<span class="ga-get" data-a="play" data-id="' + g.id + '" role="link" tabindex="0" aria-label="Play ' + esc(g.name) + '">Play</span></button>';
    const shelf = (t, sub, list, k) => list.length ? '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>' + esc(t) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
        (k ? '<button type="button" class="ga-more" data-a="cat" data-c="' + k + '" aria-label="See all ' + esc(t) + '"><i class="fa-solid fa-arrow-right"></i></button>' : '') + '</div>' +
        '<div class="ga-shelf">' + list.map(tile).join('') + '</div></section>' : '';
    const recent = () => G.filter((g) => st(g.id).l).sort((a, b) => st(b.id).l - st(a.id).l);
    const inCat = (c) => c === 'all' ? G.slice() : G.filter((g) => g.cats.includes(c));

    function vHome() {
        const feat = ['voyage', 'dash', 'chess', 'galaxy', 'balloon'].map((i) => GM[i]);
        const r = recent(), d = gotd();
        let h = '<section class="ga-hero" aria-roledescription="carousel" aria-label="Featured games"><div class="ga-hs" id="ga-hs">' +
            feat.map((g, i) => '<article class="ga-hcard" ' + gv(g) + ' aria-label="' + esc(g.name) + '"><span class="ga-hart"><img data-g alt="" ' + (i ? 'loading="lazy"' : 'fetchpriority="high"') + ' decoding="async" src="' + shot(g.id, 'c') + '"><em aria-hidden="true">' + g.icon + '</em></span>' +
                '<div class="ga-hin"><small>' + (i ? 'Featured' : 'Editors’ choice') + '</small><h2>' + esc(g.name) + '</h2><p>' + esc(g.tag) + '</p>' +
                '<div class="ga-hbtn"><button type="button" class="ga-play" data-a="play" data-id="' + g.id + '"><i class="fa-solid fa-play"></i> Play</button><button type="button" class="ga-ghost" data-a="game" data-id="' + g.id + '">Details</button></div></div></article>').join('') +
            '</div><div class="ga-dots" role="tablist" aria-label="Featured">' + feat.map((g, i) => '<button type="button" role="tab" data-a="hdot" data-i="' + i + '" aria-label="' + esc(g.name) + '"' + (i ? '' : ' class="on"') + '></button>').join('') + '</div></section>';
        if (r.length) h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>Continue playing</h2></div></div><div class="ga-cont">' +
            r.slice(0, 6).map((g) => '<button type="button" class="ga-ci" data-a="play" data-id="' + g.id + '">' + icon(g) + '<span><b>' + esc(g.name) + '</b><small>' + ago(st(g.id).l) + '</small></span><i class="fa-solid fa-play" aria-hidden="true"></i></button>').join('') + '</div></section>';
        h += '<section class="ga-day ga-rv" ' + gv(d) + '><span class="ga-dart"><img data-g alt="" loading="lazy" decoding="async" src="' + shot(d.id, 2) + '"><em aria-hidden="true">' + d.icon + '</em></span>' +
            '<div class="ga-din"><small><i class="fa-solid fa-sun"></i> Game of the day</small><h3>' + esc(d.name) + '</h3><p>' + esc(d.tag) + '</p>' +
            '<button type="button" class="ga-play" data-a="play" data-id="' + d.id + '"><i class="fa-solid fa-play"></i> Play now</button></div></section>';
        h += '<div class="ga-chips ga-rv" role="list">' + CATS.map((c) => '<button type="button" role="listitem" class="ga-chip' + (S.cat === c[0] ? ' on' : '') + '" data-a="cat" data-c="' + c[0] + '"><i class="fa-solid ' + c[2] + '" aria-hidden="true"></i>' + esc(c[1]) + '</button>').join('') + '</div>';
        if (S.cat !== 'all') h += '<section class="ga-sec"><div class="ga-list">' + inCat(S.cat).map((g) => row(g)).join('') + '</div></section>';
        else {
            h += shelf('Made for kids', 'Big pictures, voices and no reading needed', inCat('kids'), 'kids');
            h += shelf('Words & spelling', 'Build your vocabulary while you play', inCat('spelling'), 'spelling');
            h += shelf('Quiz night', 'Test your English, alone or with your class', G.filter((g) => g.cats.includes('quiz') || g.cats.includes('party')), 'quiz');
            h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>All games</h2><p>' + G.length + ' games, all free</p></div></div><div class="ga-list">' + G.map((g) => row(g)).join('') + '</div></section>';
        }
        return h;
    }
    function heroGo() {
        const hs = $('#ga-hs', EL); if (!hs) return;
        const dots = $$('.ga-dots button', EL); let i = 0, hold = 0;
        const set = (n) => { i = n; dots.forEach((d, k) => d.classList.toggle('on', k === n)); };
        hs.addEventListener('scroll', () => { const n = Math.round(hs.scrollLeft / Math.max(1, hs.clientWidth)); if (n !== i) set(n); }, { passive: true });
        ['pointerdown', 'touchstart', 'focusin'].forEach((ev) => hs.addEventListener(ev, () => { hold = Date.now(); }, { passive: true }));
        if (REDUCED) return;
        HERO_T = setInterval(() => { if (!EL || D.hidden || RUN || Date.now() - hold < 9000) return; const n = (i + 1) % dots.length; hs.scrollTo({ left: n * hs.clientWidth, behavior: 'smooth' }); }, 6000);
    }
    function vTop() {
        const order = ['voyage', 'dash', 'chess', 'swipe', 'typer', 'galaxy', 'math', 'listen', 'balloon'];
        const mine = G.filter((g) => st(g.id).n).sort((a, b) => st(b.id).t - st(a.id).t || st(b.id).n - st(a.id).n);
        let h = '<div class="ga-head ga-rv"><h1>Top picks</h1><p>The games our teachers like best, and the ones you play most.</p></div>';
        h += '<section class="ga-sec"><div class="ga-sh"><div><h2>Editors’ top ' + order.length + '</h2></div></div><div class="ga-list">' + order.map((id, n) => row(GM[id], n + 1)).join('') + '</div></section>';
        if (mine.length) h += '<section class="ga-sec"><div class="ga-sh"><div><h2>Your most played</h2></div></div><div class="ga-list">' + mine.map((g, n) => row(g, n + 1)).join('') + '</div></section>';
        return h;
    }
    function vKids() {
        const k = inCat('kids');
        return '<div class="ga-head ga-kidsh ga-rv"><span aria-hidden="true">🧸</span><div><h1>Kids corner</h1><p>Games for ages 4 to 8 with friendly voices, big buttons and no reading needed. Grown-ups can sit with them and listen too.</p></div></div>' +
            '<div class="ga-grid">' + k.map(tile).join('') + '</div>' +
            '<section class="ga-sec ga-rv"><div class="ga-tip"><i class="fa-solid fa-shield-heart" aria-hidden="true"></i><div><b>Safe for children</b><p>No ads, no chat with strangers and nothing to buy in these games.</p></div></div></section>';
    }
    function vLib() {
        const r = recent();
        const tot = G.reduce((a, g) => a + (st(g.id).t || 0), 0), plays = G.reduce((a, g) => a + (st(g.id).n || 0), 0);
        let h = '<div class="ga-head ga-rv"><h1>Library</h1><p>Every game you have played on this device.</p></div>' +
            '<div class="ga-stats ga-rv"><div><b>' + r.length + '<small>/' + G.length + '</small></b><span>Games played</span></div><div><b>' + plays + '</b><span>Plays</span></div><div><b>' + fmtT(tot) + '</b><span>Play time</span></div></div>';
        if (!r.length) return h + '<div class="ga-empty ga-rv"><i class="fa-solid fa-gamepad" aria-hidden="true"></i><b>No games yet</b><p>Games you play will show up here with your time and achievements.</p><button type="button" class="ga-play" data-a="tab" data-t="home">Find a game</button></div>';
        return h + '<section class="ga-sec"><div class="ga-list">' + r.map((g) => { const s = st(g.id), a = ach(g), done = a.filter((x) => x[3]).length; return '<button type="button" class="ga-row ga-rv" data-a="game" data-id="' + g.id + '">' + icon(g) +
            '<span class="ga-tt"><b>' + esc(g.name) + '</b><small>' + ago(s.l) + ' · ' + fmtT(s.t) + '</small><i><span class="ga-pb"><span style="width:' + Math.round(done / a.length * 100) + '%"></span></span>' + done + '/' + a.length + ' achievements</i></span>' +
            '<span class="ga-get" data-a="play" data-id="' + g.id + '" role="link" tabindex="0" aria-label="Play ' + esc(g.name) + '">Play</span></button>'; }).join('') + '</div></section>';
    }
    function score(g, q) {
        const t = q.toLowerCase().trim(); if (!t) return 0;
        const hay = [g.name, g.tag, g.about, g.cats.map((c) => CN[c]).join(' '), g.learn.map((l) => l[0]).join(' '), g.feats.join(' ')].join(' ').toLowerCase();
        let s = 0; if (g.name.toLowerCase().startsWith(t)) s += 10; if (g.name.toLowerCase().includes(t)) s += 6;
        t.split(/\s+/).forEach((w) => { if (w && hay.includes(w)) s += 2; });
        return s;
    }
    function vSearch() {
        const q = S.q.trim();
        if (!q) return '<div class="ga-head"><h1>Search</h1></div>' + (REC.length ? '<section class="ga-sec"><div class="ga-sh"><div><h2>Recent</h2></div><button type="button" class="ga-more" data-a="clrrec" aria-label="Clear recent searches"><i class="fa-solid fa-xmark"></i></button></div><div class="ga-chips">' +
            REC.map((r) => '<button type="button" class="ga-chip" data-a="rec" data-q="' + esc(r) + '"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>' + esc(r) + '</button>').join('') + '</div></section>' : '') +
            '<section class="ga-sec"><div class="ga-sh"><div><h2>Try</h2></div></div><div class="ga-chips">' + ['spelling', 'listening', 'kids', 'with friends', 'grammar', 'maths', 'chess'].map((r) => '<button type="button" class="ga-chip" data-a="rec" data-q="' + r + '">' + r + '</button>').join('') + '</div></section>';
        const res = G.map((g) => [g, score(g, q)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
        return '<div class="ga-head"><h1>“' + esc(q) + '”</h1><p>' + res.length + (res.length === 1 ? ' game' : ' games') + '</p></div>' +
            (res.length ? '<div class="ga-list">' + res.map((g) => row(g)).join('') + '</div>' : '<div class="ga-empty"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><b>No games found</b><p>Try a skill like “spelling” or “listening”.</p></div>');
    }
    function vGame(g) {
        if (!g) return '';
        const s = st(g.id), a = ach(g), L = LG(S.lang);
        const about = tr(g, 'about'), how = tr(g, 'how'), tag = tr(g, 'tag');
        let h = '<div class="ga-dhero" ' + gv(g) + '><img data-g alt="" fetchpriority="high" decoding="async" src="' + shot(g.id, 'c') + '"><em aria-hidden="true">' + g.icon + '</em></div>' +
            '<div class="ga-dtop">' + icon(g, 'lg') + '<div class="ga-dt"><h1>' + esc(g.name) + '</h1><p>' + esc(g.tag) + '</p>' + (tag ? '<p class="ga-tr" lang="' + S.lang + '"' + (L && L.rtl ? ' dir="rtl"' : '') + '>' + esc(tag) + '</p>' : '') + '<small>LunaRise Games · Free · No ads</small></div></div>' +
            '<div class="ga-facts">' +
            '<div><b>' + (s.r ? s.r + '<i class="fa-solid fa-star"></i>' : '—') + '</b><span>Your rating</span></div>' +
            '<div><b>' + esc(g.ages) + '</b><span>Ages</span></div><div><b>' + esc(g.lv) + '</b><span>English level</span></div>' +
            '<div><b>' + esc(g.players) + '</b><span>Players</span></div><div><b>' + esc(g.time) + '</b><span>A round</span></div></div>' +
            '<div class="ga-cta"><button type="button" class="ga-play big" data-a="play" data-id="' + g.id + '"><i class="fa-solid fa-play"></i> ' + (s.n ? 'Play again' : 'Play') + '</button></div>';
        h += '<section class="ga-sec ga-rv"><div class="ga-shots" role="list" aria-label="Screenshots">' + [1, 2, 3].map((i) => '<button type="button" role="listitem" class="ga-shot" data-a="zoom" data-i="' + i + '" ' + gv(g) + ' aria-label="Screenshot ' + i + '"><img data-g alt="Screenshot ' + i + ' of ' + esc(g.name) + '" loading="lazy" decoding="async" src="' + shot(g.id, i) + '"><em aria-hidden="true">' + g.icon + '</em></button>').join('') + '</div></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>About this game</h2></div>' + langBtn() + '</div><p class="ga-about">' + esc(g.about) + '</p>' +
            (about ? '<p class="ga-about ga-tr" lang="' + S.lang + '"' + (L && L.rtl ? ' dir="rtl"' : '') + '>' + esc(about) + '</p>' : '') +
            '<div class="ga-tags">' + g.feats.map((f) => '<span>' + esc(f) + '</span>').join('') + g.cats.map((c) => '<button type="button" data-a="cat" data-c="' + c + '">' + esc(CN[c]) + '</button>').join('') + '</div></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>What you practise</h2></div></div><div class="ga-learn">' + g.learn.map((l) => '<div><span>' + esc(l[0]) + '</span><span class="ga-pb"><span style="--w:' + l[1] + '%"></span></span></div>').join('') + '</div></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>How to play</h2></div></div><ol class="ga-how">' + g.how.map((x, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(x) + (how && how[i] ? '<small lang="' + S.lang + '"' + (L && L.rtl ? ' dir="rtl"' : '') + '>' + esc(how[i]) + '</small>' : '') + '</span></li>').join('') + '</ol></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>Your stats</h2></div></div><div class="ga-stats"><div><b>' + s.n + '</b><span>Plays</span></div><div><b>' + fmtT(s.t) + '</b><span>Play time</span></div><div><b>' + ((s.d || []).length) + '</b><span>Days played</span></div></div></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>Achievements</h2><p>' + a.filter((x) => x[3]).length + ' of ' + a.length + '</p></div></div><div class="ga-ach">' +
            a.map((x) => '<div class="' + (x[3] ? 'on' : '') + '"><span class="ga-ai" aria-hidden="true"><i class="fa-solid ' + x[0] + '"></i></span><span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small>' + (!x[3] && x[4] != null ? '<span class="ga-pb"><span style="--w:' + Math.round(x[4] * 100) + '%"></span></span>' : '') + '</span>' + (x[3] ? '<i class="fa-solid fa-circle-check" aria-label="Done"></i>' : '') + '</div>').join('') + '</div></section>';
        h += '<section class="ga-sec ga-rv"><div class="ga-sh"><div><h2>Rate this game</h2><p>Your rating stays on this device.</p></div></div><div class="ga-rate" role="radiogroup" aria-label="Your rating">' +
            [1, 2, 3, 4, 5].map((n) => '<button type="button" role="radio" aria-checked="' + (s.r === n) + '" data-a="rate" data-n="' + n + '" data-id="' + g.id + '" class="' + (s.r >= n ? 'on' : '') + '" aria-label="' + n + (n === 1 ? ' star' : ' stars') + '"><i class="fa-solid fa-star"></i></button>').join('') + '</div></section>';
        const sim = G.filter((x) => x !== g && x.cats.some((c) => g.cats.includes(c)));
        h += shelf('You may also like', '', (sim.length ? sim : G.filter((x) => x !== g)).slice(0, 6));
        return h;
    }
    const langBtn = () => '<button type="button" class="ga-ltag" data-a="lang">' + (S.lang ? LG(S.lang).f + ' ' + esc(LG(S.lang).nn) : '<i class="fa-solid fa-language"></i> Translate') + '</button>';

    /* ---------- sheets: language, screenshot viewer ---------- */
    function sheet(h) {
        const s = $('#ga-sheet', EL); if (!s) return;
        if (!h) { s.classList.remove('on'); setTimeout(() => { if (!s.classList.contains('on')) { s.hidden = true; s.innerHTML = ''; } }, REDUCED ? 0 : 220); return; }
        s.innerHTML = '<div class="ga-scrim" data-a="shut"></div>' + h; s.hidden = false;
        requestAnimationFrame(() => s.classList.add('on'));
        const f = $('button,[tabindex]', s.lastElementChild); if (f) f.focus({ preventScroll: true });
    }
    function langSheet() {
        sheet('<div class="ga-panel" role="dialog" aria-label="Language for game texts"><div class="ga-grab"></div><h3>Read game texts in</h3><p>The games stay in English. This adds a translation under the descriptions.</p><div class="ga-langs">' +
            '<button type="button" class="' + (S.lang ? '' : 'on') + '" data-a="setlang" data-l=""><b>🇬🇧</b><span>English only<small>No translation</small></span></button>' +
            LANGS.map((l) => '<button type="button" class="' + (S.lang === l.c ? 'on' : '') + '" data-a="setlang" data-l="' + l.c + '"><b>' + l.f + '</b><span>' + esc(l.nn) + '<small>' + l.n + '</small></span></button>').join('') + '</div></div>');
    }
    function zoom(g, i) {
        sheet('<div class="ga-lb" role="dialog" aria-label="Screenshots"><button type="button" class="ga-ib ga-lbx" data-a="shut" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div class="ga-lbs" id="ga-lbs">' +
            [1, 2, 3].map((n) => '<figure ' + gv(g) + '><img data-g alt="Screenshot ' + n + ' of ' + esc(g.name) + '" decoding="async" src="' + shot(g.id, n) + '"><em aria-hidden="true">' + g.icon + '</em></figure>').join('') + '</div></div>');
        const s = $('#ga-lbs', EL); imgs(s); requestAnimationFrame(() => { s.scrollLeft = (i - 1) * s.clientWidth; });
    }

    /* ---------- playing: hide the Arcade, start the game, come back when it closes ---------- */
    function play(id) {
        const g = GM[id]; if (!g || RUN) return;
        buzz(10);
        const s = st(id), t0 = Date.now(); s.n++; s.l = t0; const d = day(t0); if (!(s.d || (s.d = [])).includes(d)) s.d.push(d); if (s.d.length > 60) s.d = s.d.slice(-60); save();
        if (id === 'chess') { RUN = null; const go = () => { g.run(); chessWatch(); }; g3get('chess').then(go, go); return; }
        RUN = { id, t0, seen: false, n: 0 };
        try { g.run(); } catch (e) { RUN = null; s.n--; save(); toast('The game is still loading. Try again in a moment.'); return; }
        if (BK_IDS[id] && !G3_IDS[id]) bk(true);
        if (id === 'galaxy') try { history.pushState({ ga: 1, run: 1 }, ''); } catch (e) { }
        EL && EL.classList.add('away');
        const tick = () => {
            if (!RUN) return;
            const alive = isAlive(g);
            if (alive) RUN.seen = true;
            RUN.n++;
            /* the game never showed (blocked or failed): come back after 12 s; it closed: come back now */
            if ((RUN.seen && !alive) || (!RUN.seen && RUN.n > 24)) { back2(); return; }
            setTimeout(tick, 500);
        };
        setTimeout(tick, 600);
    }
    function isAlive(g) {
        try {
            const els = $$(g.root);
            return els.some((e) => { if (e === D.body) return true; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; });
        } catch (e) { return false; }
    }
    function back2() {
        if (!RUN) return;
        const s = st(RUN.id); s.t = (s.t || 0) + Math.min(4 * 3600, Math.round((Date.now() - RUN.t0) / 1000)); save();
        RUN = null; bk(false);
        if (EL) { EL.classList.remove('away'); paint(false); }
    }

    /* ---------- one back arrow over every game: always returns to the Arcade ---------- */
    const BK_IDS = { balloon: 1, dash: 1, typer: 1, swipe: 1, voyage: 1, galaxy: 1 };
    let BK = null, CHW = 0;
    function bk(on) {
        if (!on) { if (BK) { BK.remove(); BK = null; } D.documentElement.classList.remove('ga-run'); return; }
        if (!$('#ga-bk-css')) { const st = D.createElement('style'); st.id = 'ga-bk-css'; st.textContent = '#ga-bk{position:fixed;left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:2147483600;width:44px;height:44px;margin:0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(14,17,30,.74);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition-property:transform,background-color;transition-duration:.15s;transition-timing-function:ease-out;animation:gaBkIn .25s ease-out}#ga-bk:active{transform:scale(.92);background:rgba(14,17,30,.9)}#ga-bk svg{width:22px;height:22px;margin-left:-2px}html.ga-run .kg-x,html.ga-run .grx-x{visibility:hidden!important;pointer-events:none!important}@keyframes gaBkIn{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}'; D.head.appendChild(st); }
        D.documentElement.classList.add('ga-run');
        if (BK) return;
        BK = D.createElement('button'); BK.type = 'button'; BK.id = 'ga-bk'; BK.setAttribute('aria-label', 'Back to games'); BK.setAttribute('data-no-guard', ''); BK.setAttribute('data-th-skip', '');
        BK.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
        BK.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); buzz(8); exitGame(); });
        D.body.appendChild(BK);
    }
    function exitGame(popped) {
        if (CHW) { chessDone(true); return; }
        if (!RUN) { bk(false); return; }
        const id = RUN.id;
        if (id === 'galaxy' && !popped) try { if (history.state && history.state.run) { closedAt = Date.now(); history.back(); } } catch (e) { }
        try { if (id === 'galaxy') { W.GRX && W.GRX.close(); } else if (RUN.g3 && W.G3G && W.G3G[id]) { W.G3G[id].close(); } else if (W.KGX) { W.KGX.close(); } else if (id === 'math' && W.LRMG && W.LRMG.close) { W.LRMG.close(); } else if (id === 'listen' && W.LRLF && W.LRLF.close) { W.LRLF.close(); } } catch (e) { }
        setTimeout(() => { if (RUN && RUN.id === id) back2(); }, 450);
    }
    /* chess is a page, not an overlay: show the arrow, and when the player leaves the chess page by any way, open the Arcade again */
    function chessWatch() {
        clearInterval(CHW); let seen = false, n = 0;
        CHW = setInterval(() => {
            const on = D.body.dataset.view === 'chess';
            if (on && !seen) { seen = true; const rb = D.getElementById('rd-bar'); if (!(rb && rb.getClientRects().length && getComputedStyle(rb).visibility !== 'hidden')) bk(true); }   // the page's own header back is enough
            if ((seen && !on) || (!seen && ++n > 30)) chessDone(false);
        }, 400);
    }
    function chessDone(leave) {
        clearInterval(CHW); CHW = 0; bk(false);
        if (leave && D.body.dataset.view === 'chess') { try { W.navigateTo('dashboard'); } catch (e) { } }
        setTimeout(() => open(), 60);
    }

    /* ---------- events ---------- */
    function remember(q) { q = (q || '').trim(); if (!q) return; const i = REC.indexOf(q); if (i >= 0) REC.splice(i, 1); REC.unshift(q); REC.length = Math.min(REC.length, 8); LSs('ga_rec', REC); }
    let qT = 0;
    function onInput(e) {
        if (e.target.id !== 'ga-q') return;
        clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; if (S.q.trim()) { if (VIEW.v !== 'search') go('search'); else paint(false); } else if (VIEW.v === 'search') { VIEW = NAV.pop() || { v: S.tab, a: {} }; paint(true); } }, 120);
    }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL.contains(b)) return;
        const a = b.dataset.a;
        if (a === 'play' || a === 'game') e.stopPropagation();
        switch (a) {
            case 'back': back(); break;
            case 'tab': S.tab = b.dataset.t; S.q = ''; $('#ga-q', EL).value = ''; go(S.tab, {}, true); break;
            case 'game': go('game', { id: b.dataset.id }); break;
            case 'play': play(b.dataset.id); break;
            case 'cat': S.cat = b.dataset.c; if (VIEW.v !== 'home') { S.tab = 'home'; go('home', {}, true); } else paint(false); setTimeout(() => { const c = $('.ga-chips', EL); if (c) c.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); }, 30); break;
            case 'hdot': { const hs = $('#ga-hs', EL); if (hs) hs.scrollTo({ left: +b.dataset.i * hs.clientWidth, behavior: REDUCED ? 'auto' : 'smooth' }); break; }
            case 'rec': { const q = $('#ga-q', EL); q.value = b.dataset.q; S.q = b.dataset.q; remember(S.q); paint(false); break; }
            case 'clrrec': REC.length = 0; LSs('ga_rec', REC); paint(false); break;
            case 'rate': { const s = st(b.dataset.id), n = +b.dataset.n; s.r = s.r === n ? 0 : n; save(); buzz(6); paint(false); toast(s.r ? 'Thanks! You rated it ' + s.r + (s.r === 1 ? ' star' : ' stars') + '.' : 'Rating removed'); break; }
            case 'lang': langSheet(); break;
            case 'setlang': S.lang = b.dataset.l; LSs('ga_lang', S.lang); flag(); sheet(''); if (S.lang) i18n().then(() => { if (EL) paint(false); }); else paint(false); break;
            case 'zoom': zoom(GM[VIEW.a.id], +b.dataset.i); break;
            case 'shut': sheet(''); break;
        }
    }

    /* ---------- the rest of LunaRise opens the Arcade through these ---------- */
    function hook() {
        const nv = W.navigateTo;
        if (typeof nv === 'function' && !nv.__ga) {
            const w = function (v) { if (v === 'games') { open(); return; } return nv.apply(this, arguments); };
            w.__ga = 1; for (const k in nv) { try { w[k] = nv[k]; } catch (e) { } } W.navigateTo = w;
        }
    }
    hook();
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook); else setTimeout(hook, 0);
    addEventListener('load', () => setTimeout(hook, 60));

    /* ---------- styles ---------- */
    let CSSD = false;
    function css() {
        if (CSSD) return; CSSD = true;
        const s = D.createElement('style'); s.id = 'ga-css'; s.setAttribute('data-th-skip', '');
        s.textContent = `
html.ga-lock,html.ga-lock body{overflow:hidden!important}
#ga{--bg:#07081a;--bg2:#0e1030;--card:rgba(255,255,255,.055);--card2:rgba(255,255,255,.09);--line:rgba(255,255,255,.09);--tx:#f2f3ff;--tx2:rgba(226,229,255,.68);--tx3:rgba(226,229,255,.46);--ac:#8b7cff;--ac2:#5eead4;--sh:0 1px 0 rgba(255,255,255,.06) inset,0 10px 30px -12px rgba(0,0,0,.6);
position:fixed;inset:0;z-index:2147482900;display:flex;flex-direction:column;color:var(--tx);background:var(--bg);font-family:inherit;opacity:0;transform:translateY(12px) scale(.995);transition:opacity .26s ease,transform .32s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased}
#ga.on{opacity:1;transform:none}
#ga.away{opacity:0;pointer-events:none;transform:scale(.985);transition-duration:.18s}
html.lm #ga{--bg:#f4f5fb;--bg2:#e9ebf7;--card:#fff;--card2:#f1f2fa;--line:rgba(15,23,42,.08);--tx:#12142b;--tx2:rgba(18,20,43,.7);--tx3:rgba(18,20,43,.5);--sh:0 1px 2px rgba(15,23,42,.05),0 10px 28px -14px rgba(15,23,42,.22)}
html.th-nature #ga{--ac:#34d399;--ac2:#a3e635}html.th-sakura #ga{--ac:#f472b6;--ac2:#fda4af}html.th-kitten #ga{--ac:#fb923c;--ac2:#fcd34d}
html.th-shark #ga{--ac:#38bdf8;--ac2:#22d3ee}html.th-husky #ga{--ac:#f97316;--ac2:#fbbf24}html.th-mono #ga{--ac:#a1a1aa;--ac2:#e4e4e7}
html.lm.th-space #ga{--ac:#6d5dfc}html.lm.th-nature #ga{--ac:#059669}html.lm.th-sakura #ga{--ac:#db2777}html.lm.th-kitten #ga{--ac:#ea580c}html.lm.th-shark #ga{--ac:#0284c7}html.lm.th-husky #ga{--ac:#c2410c}html.lm.th-mono #ga{--ac:#3f3f46}
:where(#ga) button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#ga :focus-visible{outline:2px solid var(--ac);outline-offset:2px;border-radius:12px}
.ga-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ga-bg i{position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(80px);opacity:.22}
.ga-bg i:nth-child(1){left:-25vmax;top:-30vmax;background:var(--ac)}.ga-bg i:nth-child(2){right:-30vmax;bottom:-35vmax;background:var(--ac2);opacity:.14}
html.lm .ga-bg i{opacity:.14}
.ga-top{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 8px}
.ga-ib{width:42px;height:42px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--card);box-shadow:var(--sh);transition:transform .15s ease,background-color .15s}
.ga-ib:active{transform:scale(.94)}
.ga-brand{display:flex;align-items:center;gap:9px;font-size:19px;letter-spacing:-.02em;flex:none}
.ga-logo{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#fff;font-size:15px;background:linear-gradient(135deg,var(--ac),var(--ac2));box-shadow:0 6px 18px -6px var(--ac)}
.ga-search{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:42px;padding:0 14px;border-radius:999px;background:var(--card);box-shadow:var(--sh);color:var(--tx3);transition:box-shadow .2s}
.ga-search:focus-within{box-shadow:0 0 0 2px var(--ac),var(--sh)}
.ga-search input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--tx);font:inherit;font-size:15px}
.ga-search input::placeholder{color:var(--tx3)}
.ga-search input::-webkit-search-cancel-button{display:none}
.ga-lang{height:42px;padding:0 12px;border-radius:999px;display:flex;align-items:center;gap:6px;background:var(--card);box-shadow:var(--sh);flex:none;font-size:13px;font-weight:700}
.ga-lang b{font-size:17px}
.ga-tabs{position:relative;z-index:3;display:flex;gap:6px;padding:4px 14px 10px;overflow-x:auto;scrollbar-width:none}
.ga-tabs::-webkit-scrollbar{display:none}
.ga-tab{display:flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:999px;font-size:14px;font-weight:700;color:var(--tx2);white-space:nowrap;transition:background-color .2s,color .2s,transform .15s}
.ga-tab:active{transform:scale(.96)}
.ga-tab.on{background:var(--tx);color:var(--bg)}
#ga.ga-detail .ga-tabs{display:none}
.ga-main{position:relative;z-index:1;flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}
.ga-main::-webkit-scrollbar{display:none}
.ga-page{max-width:1120px;margin:0 auto;padding:4px 0 calc(env(safe-area-inset-bottom,0px) + 40px);animation:gaIn .35s cubic-bezier(.2,.8,.2,1)}
@keyframes gaIn{from{opacity:0;transform:translateY(8px)}}
.ga-rv{opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
.ga-rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.ga-rv{opacity:1;transform:none}.ga-page{animation:none}}
.ga-sec{padding:0 14px;margin-top:26px}
.ga-sh{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-bottom:12px}
.ga-sh h2{margin:0;font-size:19px;font-weight:800;letter-spacing:-.015em;text-wrap:balance}
.ga-sh p{margin:2px 0 0;font-size:13px;color:var(--tx3);text-wrap:pretty}
.ga-more{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--card);box-shadow:var(--sh);flex:none;transition:transform .15s}
.ga-more:active{transform:scale(.92)}
.ga-head{padding:8px 16px 0}
.ga-head h1{margin:0;font-size:28px;font-weight:850;letter-spacing:-.03em;text-wrap:balance}
.ga-head p{margin:6px 0 0;color:var(--tx2);font-size:14.5px;line-height:1.5;text-wrap:pretty;max-width:60ch}
/* hero */
.ga-hero{position:relative;margin:4px 0 0}
.ga-hs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth}
.ga-hs::-webkit-scrollbar{display:none}
.ga-hcard{flex:0 0 100%;scroll-snap-align:center;padding:0 14px;position:relative}
.ga-hart{position:relative;display:block;height:clamp(230px,46vw,420px);border-radius:28px;overflow:hidden;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 24px 50px -24px var(--c1)}
.ga-hart img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ga-hart::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(4,5,18,.88));pointer-events:none}
.ga-hart em,.ga-cover em,.ga-dart em,.ga-dhero em,.ga-shot em,.ga-lbs em{display:none;position:absolute;inset:0;place-items:center;font-style:normal;font-size:min(30vw,120px);filter:drop-shadow(0 10px 30px rgba(0,0,0,.35))}
.noimg>em{display:grid!important}
.ga-hin{position:absolute;left:30px;right:30px;bottom:22px;color:#fff;z-index:1}
.ga-hin small{font-size:11.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.ga-hin h2{margin:4px 0 4px;font-size:clamp(26px,5vw,44px);font-weight:900;letter-spacing:-.03em;line-height:1.02;text-wrap:balance;text-shadow:0 2px 20px rgba(0,0,0,.4)}
.ga-hin p{margin:0 0 14px;font-size:15px;opacity:.88;text-wrap:pretty}
.ga-hbtn{display:flex;gap:8px}
.ga-play{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;border-radius:999px;font-weight:800;font-size:15px;color:#fff!important;background:linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 60%,var(--ac2)));box-shadow:0 10px 26px -10px var(--ac),0 1px 0 rgba(255,255,255,.25) inset;transition:transform .15s ease,box-shadow .2s}
.ga-play:active{transform:scale(.96)}
.ga-play i{font-size:13px;margin-left:-2px}
.ga-play.big{width:100%;height:52px;font-size:17px}
.ga-ghost{height:44px;padding:0 18px;border-radius:999px;font-weight:700;color:#fff!important;background:rgba(255,255,255,.16)!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:transform .15s}
.ga-ghost:active{transform:scale(.96)}
.ga-dots{display:flex;justify-content:center;gap:6px;margin-top:12px}
.ga-dots button{width:7px;height:7px;padding:0;border-radius:99px;background:var(--tx3)!important;opacity:.5;transition:width .3s cubic-bezier(.2,.8,.2,1),opacity .3s;position:relative}
.ga-dots button::before{content:"";position:absolute;inset:-12px -6px}
.ga-dots button.on{width:22px;opacity:1;background:var(--ac)!important}
/* continue */
.ga-cont{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:2px 14px 6px}
.ga-cont::-webkit-scrollbar{display:none}
.ga-ci{flex:none;display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:20px;background:var(--card);box-shadow:var(--sh);text-align:left;transition:transform .15s}
.ga-ci:active{transform:scale(.97)}
.ga-ci b{display:block;font-size:14px;white-space:nowrap}.ga-ci small{font-size:12px;color:var(--tx3)}
.ga-ci>i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:#fff;font-size:11px;margin-left:4px}
/* game of the day */
.ga-day{margin:26px 14px 0;border-radius:26px;overflow:hidden;display:grid;grid-template-columns:1.1fr 1fr;background:linear-gradient(135deg,color-mix(in srgb,var(--c1) 30%,var(--bg2)),var(--bg2));box-shadow:var(--sh);min-height:190px}
html.lm .ga-day{background:linear-gradient(135deg,color-mix(in srgb,var(--c1) 22%,#fff),#fff)}
.ga-dart{position:relative;background:linear-gradient(135deg,var(--c1),var(--c2))}
.ga-dart img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ga-din{padding:20px 20px 20px 18px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px}
.ga-din small{font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--ac)}
.ga-din h3{margin:0;font-size:22px;font-weight:850;letter-spacing:-.02em;text-wrap:balance}
.ga-din p{margin:0 0 8px;color:var(--tx2);font-size:14px;text-wrap:pretty}
/* chips */
.ga-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 14px 4px;margin-top:24px;scroll-margin-top:10px}
.ga-sec .ga-chips{margin:0 -14px}
.ga-chips::-webkit-scrollbar{display:none}
.ga-chip{flex:none;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:999px;background:var(--card);box-shadow:var(--sh);font-size:14px;font-weight:650;color:var(--tx2);transition:background-color .2s,color .2s,transform .15s}
.ga-chip:active{transform:scale(.96)}
.ga-chip i{font-size:12.5px;opacity:.75}
.ga-chip.on{background:var(--ac);color:#fff}
/* shelves */
.ga-shelf{display:grid;grid-auto-flow:column;grid-auto-columns:min(72vw,300px);gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:2px 14px 8px;scroll-padding:0 14px}
.ga-shelf::-webkit-scrollbar{display:none}
.ga-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;padding:16px 14px 0}
.ga-tile{scroll-snap-align:start;display:flex;flex-direction:column;gap:10px;text-align:left;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.ga-tile:active{transform:scale(.97)}
.ga-cover{position:relative;display:block;aspect-ratio:16/10;border-radius:20px;overflow:hidden;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:var(--sh)}
.ga-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.ga-cover::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);pointer-events:none}
html.lm .ga-cover::after{box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.ga-cover em{font-size:64px!important}
@media (hover:hover){.ga-tile:hover .ga-cover img{transform:scale(1.04)}}
.ga-trow{display:flex;align-items:center;gap:10px;padding:0 2px}
.ga-tt{min-width:0;flex:1;display:flex;flex-direction:column}
.ga-tt b{font-size:15px;font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ga-tt small{font-size:12.5px;color:var(--tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ga-tt i{font-style:normal;font-size:12px;color:var(--tx3);display:flex;align-items:center;gap:8px;margin-top:2px}
/* icons */
.ga-icon{position:relative;flex:none;width:58px;height:58px;border-radius:17px;overflow:hidden;display:grid;place-items:center;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 6px 16px -8px var(--c1),inset 0 0 0 1px rgba(255,255,255,.18)}
.ga-icon img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ga-icon em{font-style:normal;font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}
.ga-icon img+em{display:none}.ga-icon.noimg em{display:block}
.ga-icon.sm{width:40px;height:40px;border-radius:12px}.ga-icon.sm em{font-size:20px}
.ga-icon.lg{width:96px;height:96px;border-radius:26px}.ga-icon.lg em{font-size:46px}
/* list rows */
.ga-list{display:flex;flex-direction:column;gap:4px;margin:0 -6px}
.ga-row{display:flex;align-items:center;gap:13px;padding:9px 8px;border-radius:20px;text-align:left;transition:background-color .2s,transform .15s}
@media (hover:hover){.ga-row:hover{background:var(--card)}}
.ga-row:active{transform:scale(.985);background:var(--card)}
.ga-rank{width:22px;flex:none;text-align:center;font-weight:850;font-size:16px;color:var(--tx3);font-variant-numeric:tabular-nums}
.ga-get{flex:none;height:34px;padding:0 18px;border-radius:999px;display:inline-flex;align-items:center;font-weight:800;font-size:13.5px;color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent);transition:transform .15s,background-color .2s}
.ga-get:active{transform:scale(.94)}
.ga-pb{position:relative;display:inline-block;width:64px;height:5px;border-radius:9px;background:var(--card2);overflow:hidden;vertical-align:middle}
.ga-pb>span{position:absolute;left:0;top:0;bottom:0;width:var(--w,0);border-radius:inherit;background:linear-gradient(90deg,var(--ac),var(--ac2));transition:width .8s cubic-bezier(.2,.8,.2,1)}
/* detail */
.ga-dhero{position:relative;height:clamp(180px,40vw,360px);margin:0 14px;border-radius:28px;overflow:hidden;background:linear-gradient(135deg,var(--c1),var(--c2))}
.ga-dhero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ga-dhero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,color-mix(in srgb,var(--bg) 70%,transparent))}
.ga-dtop{display:flex;align-items:flex-end;gap:16px;padding:0 22px;margin-top:-48px;position:relative;z-index:1}
.ga-dtop .ga-icon{box-shadow:0 14px 30px -12px var(--c1),0 0 0 4px var(--bg)}
.ga-dt{min-width:0;padding-bottom:4px}
.ga-dt h1{margin:0;font-size:clamp(23px,4vw,32px);font-weight:900;letter-spacing:-.03em;line-height:1.08;text-wrap:balance}
.ga-dt p{margin:4px 0 0;color:var(--tx2);font-size:14.5px;text-wrap:pretty}
.ga-dt small{display:block;margin-top:6px;font-size:12px;color:var(--ac);font-weight:700}
.ga-tr{color:var(--tx3)!important;font-style:italic}
.ga-facts{display:flex;overflow-x:auto;scrollbar-width:none;margin:20px 14px 0;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.ga-facts::-webkit-scrollbar{display:none}
.ga-facts>div{flex:1 0 auto;min-width:96px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:0 12px;text-align:center}
.ga-facts>div+div{border-left:1px solid var(--line)}
.ga-facts b{font-size:15px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.ga-facts b i{font-size:12px;color:#fbbf24;margin-left:3px}
.ga-facts span{font-size:11.5px;color:var(--tx3)}
.ga-cta{padding:16px 14px 0;max-width:520px}
.ga-shots{display:grid;grid-auto-flow:column;grid-auto-columns:min(78vw,420px);gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px 6px}
.ga-shots::-webkit-scrollbar{display:none}
.ga-shot{position:relative;scroll-snap-align:start;aspect-ratio:16/10;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:var(--sh);transition:transform .15s}
.ga-shot:active{transform:scale(.98)}
.ga-shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ga-shot em{font-size:60px!important}
.ga-about{margin:0;font-size:15px;line-height:1.6;color:var(--tx2);text-wrap:pretty;max-width:70ch}
.ga-about+.ga-about{margin-top:10px}
.ga-ltag{flex:none;height:34px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:700;background:var(--card);box-shadow:var(--sh);display:inline-flex;align-items:center;gap:6px}
.ga-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.ga-tags>*{height:32px;padding:0 13px;border-radius:999px;display:inline-flex;align-items:center;font-size:13px;font-weight:650;background:var(--card);border:1px solid var(--line);color:var(--tx2)}
.ga-tags button{color:var(--ac)!important}
.ga-learn{display:grid;gap:12px;max-width:560px}
.ga-learn>div{display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;font-size:14px;font-weight:600}
.ga-learn .ga-pb{width:100%;height:8px}
.ga-how{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.ga-how li{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;background:var(--card);box-shadow:var(--sh);font-size:14.5px;line-height:1.45}
.ga-how li>b{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:13px;color:#fff;background:linear-gradient(135deg,var(--ac),var(--ac2))}
.ga-how small{display:block;margin-top:4px;color:var(--tx3);font-size:13px}
.ga-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 14px 0}
.ga-sec .ga-stats{margin:0}
.ga-stats>div{padding:14px;border-radius:18px;background:var(--card);box-shadow:var(--sh);display:flex;flex-direction:column;gap:2px}
.ga-stats b{font-size:22px;font-weight:850;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ga-stats b small{font-size:14px;color:var(--tx3);font-weight:700}
.ga-stats span{font-size:12.5px;color:var(--tx3)}
.ga-ach{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.ga-ach>div{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:var(--card);box-shadow:var(--sh);opacity:.72}
.ga-ach>div.on{opacity:1}
.ga-ach>div>span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ga-ach b{font-size:14px}.ga-ach small{font-size:12px;color:var(--tx3)}
.ga-ach .ga-pb{width:100%;margin-top:4px}
.ga-ai{width:40px;height:40px;flex:none;border-radius:13px;display:grid;place-items:center;background:var(--card2);color:var(--tx3)}
.ga-ach .on .ga-ai{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#fff;box-shadow:0 6px 16px -8px #f59e0b}
.ga-ach .fa-circle-check{color:#22c55e}
.ga-rate{display:flex;gap:6px}
.ga-rate button{width:46px;height:46px;border-radius:14px;font-size:22px;color:var(--tx3);background:var(--card)!important;box-shadow:var(--sh);transition:transform .2s cubic-bezier(.3,1.6,.5,1),color .2s}
.ga-rate button.on{color:#fbbf24}
.ga-rate button:active{transform:scale(.86)}
/* kids, empty, tip */
.ga-kidsh{display:flex;gap:16px;align-items:center}
.ga-kidsh>span{font-size:54px;filter:drop-shadow(0 8px 16px rgba(0,0,0,.25))}
.ga-tip{display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:20px;background:color-mix(in srgb,#22c55e 12%,var(--card));box-shadow:var(--sh)}
.ga-tip>i{font-size:22px;color:#22c55e;margin-top:2px}.ga-tip b{font-size:15px}.ga-tip p{margin:3px 0 0;color:var(--tx2);font-size:14px}
.ga-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:50px 20px;color:var(--tx2)}
.ga-empty>i{font-size:40px;color:var(--tx3);margin-bottom:6px}.ga-empty b{font-size:17px;color:var(--tx)}.ga-empty p{margin:0 0 10px;max-width:34ch;text-wrap:pretty}
/* sheets */
.ga-sheet{position:absolute;inset:0;z-index:10}
.ga-scrim{position:absolute;inset:0;background:rgba(3,4,14,.55);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .22s}
.ga-sheet.on .ga-scrim{opacity:1}
.ga-panel{position:absolute;left:0;right:0;bottom:0;max-height:82%;overflow:auto;margin:0 auto;max-width:640px;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 20px);border-radius:28px 28px 0 0;background:var(--bg2);box-shadow:0 -20px 60px rgba(0,0,0,.4);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);scrollbar-width:none}
html.lm .ga-panel{background:#fff}
.ga-sheet.on .ga-panel{transform:none}
.ga-grab{width:40px;height:5px;border-radius:9px;background:var(--line);margin:0 auto 12px}
.ga-panel h3{margin:0;font-size:19px;font-weight:850}.ga-panel>p{margin:4px 0 14px;color:var(--tx2);font-size:14px}
.ga-langs{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.ga-langs button{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:var(--card)!important;border:1px solid var(--line)!important;text-align:left;transition:transform .15s,border-color .2s}
.ga-langs button:active{transform:scale(.97)}
.ga-langs button.on{border-color:var(--ac)!important;box-shadow:0 0 0 1px var(--ac)}
.ga-langs b{font-size:22px}.ga-langs span{display:flex;flex-direction:column;font-weight:700;font-size:14px}.ga-langs small{font-weight:500;color:var(--tx3);font-size:12px}
.ga-lb{position:absolute;inset:0;display:flex;align-items:center;opacity:0;transition:opacity .22s}
.ga-sheet.on .ga-lb{opacity:1}
.ga-lbx{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;z-index:2}
.ga-lbs{display:flex;width:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.ga-lbs::-webkit-scrollbar{display:none}
.ga-lbs figure{position:relative;flex:0 0 100%;margin:0;padding:0 16px;scroll-snap-align:center;aspect-ratio:16/10;max-height:86vh;display:grid;place-items:center}
.ga-lbs img{max-width:100%;max-height:86vh;border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.6)}
/* wider screens */
@media (min-width:760px){
.ga-top{padding-left:22px;padding-right:22px}.ga-tabs{padding-left:22px;padding-right:22px}
.ga-sec{padding:0 22px}.ga-chips{padding-left:22px;padding-right:22px}.ga-sec .ga-chips,.ga-shelf,.ga-cont,.ga-shots{margin:0 -22px;padding-left:22px;padding-right:22px}
.ga-hcard{padding:0 22px}.ga-day{margin:26px 22px 0}.ga-dhero{margin:0 22px}.ga-facts{margin:20px 22px 0}.ga-cta{padding:16px 22px 0}.ga-head{padding:8px 24px 0}.ga-grid{padding:16px 22px 0}.ga-stats{margin:16px 22px 0}
.ga-shelf{grid-auto-columns:300px}.ga-list{display:grid;grid-template-columns:1fr 1fr;column-gap:16px}
.ga-search{max-width:520px;margin:0 auto}
}
@media (max-width:520px){
.ga-brand b{display:none}.ga-lang{padding:0 10px}
.ga-day{grid-template-columns:1fr}.ga-dart{height:150px}
.ga-hin{left:26px;right:26px;bottom:18px}.ga-hin p{font-size:14px}
.ga-learn>div{grid-template-columns:120px 1fr}
.ga-dtop{margin-top:-40px;padding:0 18px}.ga-icon.lg{width:84px;height:84px;border-radius:23px}
}
`;
        D.head.appendChild(s);
    }

    W.GA = { open, close, play, _G: G, _st: () => ST };
})();
