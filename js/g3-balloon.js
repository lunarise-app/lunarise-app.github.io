/* ===== LunaRise Games 2.0: Lumi's Balloon Party (kids 4+, listening) =====
   A real 3D carnival dart booth. Lumi the penguin says "Pop the red cat!", the child taps the matching
   balloon and a dart flies. Modes one / all / count / combo / mixed, a balloon rush every 4th level,
   24 levels that loop, tickets, 3 stars per level, stickers, helpers and a prize stand.
   Content and spoken lines are copied unchanged from the old game (kg-script.js, GAMES.balloon). */
(function () {
    'use strict';
    if (window.G3G && window.G3G.balloon) return;
    const W = window, D = document, TAU = Math.PI * 2;

    /* ================= content (exactly as in the old game) ================= */
    const T1 = {
        colors: { n: 'Colors', ic: '🎨', items: [['red', '', '', '#e53935'], ['blue', '', '', '#1e6fd9'], ['green', '', '', '#2fa84f'], ['yellow', '', '', '#fdd835'], ['orange', '', '', '#fb8c00'], ['purple', '', '', '#8e44ad'], ['pink', '', '', '#f06292'], ['brown', '', '', '#8d5a34'], ['black', '', '', '#26272b'], ['white', '', '', '#f4f4f4']] },
        animals: { n: 'Animals', ic: '🐶', items: [['cat', '🐱', ''], ['dog', '🐶', ''], ['cow', '🐮', ''], ['duck', '🦆', ''], ['frog', '🐸', ''], ['lion', '🦁', ''], ['monkey', '🐵', ''], ['rabbit', '🐰', ''], ['horse', '🐴', ''], ['fish', '🐟', ''], ['bird', '🐦', ''], ['elephant', '🐘', ''], ['bear', '🐻', ''], ['chicken', '🐔', ''], ['sheep', '🐑', ''], ['tiger', '🐯', ''], ['giraffe', '🦒', ''], ['turtle', '🐢', ''], ['bee', '🐝', ''], ['penguin', '🐧', '']] },
        food: { n: 'Food', ic: '🍎', items: [['apple', '🍎', ''], ['banana', '🍌', ''], ['grapes', '🍇', ''], ['strawberry', '🍓', ''], ['watermelon', '🍉', ''], ['pear', '🍐', ''], ['cherry', '🍒', ''], ['lemon', '🍋', ''], ['carrot', '🥕', ''], ['bread', '🍞', ''], ['milk', '🥛', ''], ['cheese', '🧀', ''], ['cookie', '🍪', ''], ['ice cream', '🍦', ''], ['egg', '🥚', ''], ['cake', '🎂', '']] },
        numbers: { n: 'Numbers', ic: '🔢', items: [['one', '1', ''], ['two', '2', ''], ['three', '3', ''], ['four', '4', ''], ['five', '5', ''], ['six', '6', ''], ['seven', '7', ''], ['eight', '8', ''], ['nine', '9', ''], ['ten', '10', '']] },
        shapes: { n: 'Shapes', ic: '🔺', items: [['circle', 'circle', ''], ['square', 'square', ''], ['triangle', 'triangle', ''], ['star', 'star', ''], ['heart', 'heart', ''], ['diamond', 'diamond', ''], ['rectangle', 'rectangle', ''], ['oval', 'oval', '']] },
        letters: { n: 'ABC', ic: '🔤', items: 'A apple 🍎|B ball ⚽|C cat 🐱|D dog 🐶|E egg 🥚|F fish 🐟|G grapes 🍇|H house 🏠|I ice cream 🍦|J juice 🧃|K kite 🪁|L lion 🦁|M moon 🌙|N nose 👃|O orange 🍊|P penguin 🐧|Q queen 👸|R rabbit 🐰|S sun ☀️|T tree 🌳|U umbrella ☂️|V violin 🎻|W whale 🐳|X box 📦|Y yellow 💛|Z zebra 🦓'.split('|').map(s => { const p = s.split(' '), em = p.pop(); return [p[0], p[0], p.slice(1).join(' '), em]; }) },
        things: { n: 'Toys & things', ic: '🚗', items: [['car', '🚗', ''], ['bus', '🚌', ''], ['train', '🚂', ''], ['plane', '✈️', ''], ['bike', '🚲', ''], ['boat', '⛵', ''], ['ball', '⚽', ''], ['teddy bear', '🧸', ''], ['house', '🏠', ''], ['tree', '🌳', ''], ['sun', '☀️', ''], ['moon', '🌙', ''], ['flower', '🌸', ''], ['rocket', '🚀', ''], ['book', '📖', ''], ['clock', '⏰', '']] },
        body: { n: 'My body', ic: '👀', items: [['eye', '👁️', ''], ['ear', '👂', ''], ['nose', '👃', ''], ['mouth', '👄', ''], ['hand', '✋', ''], ['foot', '🦶', ''], ['tooth', '🦷', ''], ['leg', '🦵', '']] }
    };
    const STICK = '🦄 🐬 🦋 🌈 🍭 🚀 🐼 🦖 🐙 🦊 🐧 🍩 🎠 🌻 🐳 🦁 🐨 🍉 🎨 🧁 🦜 🐞 🌟 🎈 🏰 🐠 🦕 🍓 🚒 🎡 🐹 🦉 🐣 🌙 ⚽ 🎁'.split(' ');
    const BC = [['red', '#e53935'], ['blue', '#1e6fd9'], ['green', '#2fa84f'], ['yellow', '#fdd835'], ['orange', '#fb8c00'], ['purple', '#8e44ad'], ['pink', '#f06292']];
    const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
    const NOART = new Set(['grapes', 'milk', 'bread', 'cheese', 'ice cream', 'juice', 'cake']);
    const art = w => NOART.has(w) ? '' : /^[aeiou]/.test(w) ? 'an ' : 'a ';
    const thatIs = (col, w) => !w ? `That's ${art(col)}${col} balloon.` : NOART.has(w) && w !== 'cake' ? `That's ${col}. That's ${w}.` : `That's ${art(col)}${col} ${w}.`;
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const PRAISE = ['Yes!', 'Great job!', 'Well done!', 'Super!', 'Amazing!', 'You got it!'];
    const HELLO = ["Hi! I'm Lumi. Welcome to the balloon party!", 'Hi friend!', "Let's pop some balloons!", 'Hoo hoo!'];
    const PLAN = [
        ['colors', 'one', 6], ['animals', 'one', 6], ['food', 'one', 6], ['sky'],
        ['numbers', 'one', 8], ['colors', 'all', 8], ['animals', 'count', 8], ['sky'],
        ['shapes', 'one', 9], ['letters', 'one', 9], ['animals', 'combo', 9], ['sky'],
        ['things', 'one', 9], ['body', 'one', 9], ['food', 'combo', 10], ['sky'],
        ['mix', 'one', 12], ['colors', 'all', 12], ['letters', 'one', 12], ['sky'],
        ['mix', 'combo', 12], ['numbers', 'one', 12], ['mix', 'mixed', 12], ['sky']
    ];
    const level = n => { const p = PLAN[(n - 1) % PLAN.length], loop = Math.floor((n - 1) / PLAN.length); return { n, topic: p[0], mode: p[1] || 'sky', k: p[2] || 0, world: Math.floor(((n - 1) % 24) / 8), loop }; };
    const lvIcon = L => L.mode === 'sky' ? '🎈' : L.mode === 'all' ? '🎨' : L.mode === 'count' ? '🔢' : L.mode === 'combo' ? '🧩' : L.topic === 'mix' ? '🎪' : T1[L.topic].ic;
    const lvName = L => L.mode === 'sky' ? 'Balloon rush' : L.topic === 'mix' ? 'Mixed fun' : T1[L.topic].n;
    const SHOP = [
        { n: '🪄 Magic', note: 'Magic helpers appear as buttons while you play.', items: [
            { id: 'wand', kind: 'use', ic: '🪄', n: 'Magic wand', d: 'The right balloon sparkles', p: 10, max: 30 },
            { id: 'popper', kind: 'use', ic: '💥', n: 'Party popper', d: 'Pops all the wrong balloons', p: 20, max: 30 },
            { id: 'slow', kind: 'use', ic: '🐢', n: 'Slow rush', d: 'Balloons rise slowly in the next rush', p: 15, max: 30 }] },
        { n: '🐧 Lumi', note: "Dress up Lumi! Tap to wear what you've got.", items: [
            { id: 'cap', kind: 'look', slot: 'hat', ic: '🎓', n: 'School cap', d: "Lumi's favourite", p: 0 },
            { id: 'party', kind: 'look', slot: 'hat', ic: '🥳', n: 'Party hat', d: 'Every day is a party', p: 40 },
            { id: 'bow', kind: 'look', slot: 'hat', ic: '🎀', n: 'Pink bow', d: 'Cute and sweet', p: 40 },
            { id: 'flower', kind: 'look', slot: 'hat', ic: '🌸', n: 'Flower', d: 'Smells like spring', p: 50 },
            { id: 'crown', kind: 'look', slot: 'hat', ic: '👑', n: 'Golden crown', d: 'For the king or queen', p: 70 },
            { id: 'wizard', kind: 'look', slot: 'hat', ic: '🧙', n: 'Wizard hat', d: 'A magic penguin!', p: 90 },
            { id: 'purple', kind: 'look', slot: 'col', ic: '🐧', bg: 'linear-gradient(160deg,#f4efe6 45%,#16181d 46%)', n: 'Classic Lumi', d: 'Black and white', p: 0 },
            { id: 'blue', kind: 'look', slot: 'col', ic: '🐧', bg: 'linear-gradient(160deg,#f1f5fb 45%,#1f3d78 46%)', n: 'Little Blue', d: 'Like the real blue penguin', p: 30 },
            { id: 'pink', kind: 'look', slot: 'col', ic: '🐧', bg: 'linear-gradient(160deg,#fdf1f6 45%,#b83a76 46%)', n: 'Pink Lumi', d: 'Sweet as candy', p: 30 },
            { id: 'orange', kind: 'look', slot: 'col', ic: '🐧', bg: 'linear-gradient(160deg,#fbf3e8 45%,#7a4e2a 46%)', n: 'Cocoa Lumi', d: 'Warm and fluffy', p: 30 },
            { id: 'green', kind: 'look', slot: 'col', ic: '🐧', bg: 'linear-gradient(160deg,#eefaf4 45%,#1e5e4c 46%)', n: 'Mint Lumi', d: 'Fresh and cool', p: 30 }] },
        { n: '📒 Stickers', note: 'Get a surprise sticker for your book.', items: [
            { id: 'stk', kind: 'now', ic: '🎁', n: 'Surprise sticker', d: 'A new sticker for your book', p: 25, lockTxt: 'All collected', lockMsg: 'You have every sticker! 🌟' }] }
    ];
    const LUMICOL = { purple: ['#1b1d24', '#f6f1e7'], blue: ['#24468a', '#f1f5fb'], pink: ['#c0427f', '#fdf1f6'], orange: ['#7d5130', '#fbf3e8'], green: ['#226a56', '#eefaf4'] };
    const GIFT = 15, TASKS = 5, RUSH = 25;
    const SHAPEIC = { circle: '⚪', square: '⬜', triangle: '🔺', star: '⭐', heart: '❤️', diamond: '🔷', rectangle: '▬', oval: '⬭' };

    /* worlds: how the fair looks (day 1–8, sunset 9–16, night 17–24) */
    const WORLDS = [
        { n: 'Day fair', top: '#3d8fe8', bot: '#d9efff', fog: '#cfe5fb', fn: 60, ff: 190, key: '#fff3df', keyI: 2.6, kp: [9, 16, 12], hs: '#dcecff', hg: '#6f8f4a', hI: .75, exp: 1.0, env: .85, bulb: 1.15, pt: 0, stars: 0, sun: '#fff6d8', sunS: 34, sp: [34, 46, -130], cloud: '#ffffff', bloom: .2, bt: .95 },
        { n: 'Sunset fair', top: '#4a3a92', bot: '#ffb486', fog: '#f0a98e', fn: 50, ff: 170, key: '#ffb46e', keyI: 2.3, kp: [-14, 7, 10], hs: '#ffc9a8', hg: '#4b3a3a', hI: .6, exp: 1.02, env: .62, bulb: 2.1, pt: 10, stars: .15, sun: '#ffb067', sunS: 46, sp: [-46, 14, -130], cloud: '#ffc1a0', bloom: .2, bt: .95 },
        { n: 'Night fair', top: '#050a1f', bot: '#23316c', fog: '#141d44', fn: 45, ff: 150, key: '#a9bcff', keyI: .55, kp: [12, 18, 8], hs: '#4859a8', hg: '#0b1226', hI: .42, exp: 1.08, env: .3, bulb: 3.6, pt: 18, stars: 1, sun: '#dfe6ff', sunS: 16, sp: [30, 50, -130], cloud: '#334273', bloom: .4, bt: .9 }
    ];

    /* ================= small helpers ================= */
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const today = () => { try { if (typeof dayKey === 'function') return dayKey(); } catch (e) { } const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

    /* ================= save (same shape as the old game: state.user.kg.balloon) ================= */
    function data() {
        let u = null; try { u = state.user; } catch (e) { u = null; }
        if (!u) { W.__kgMem = W.__kgMem || {}; u = W.__kgMem; }
        u.kg = u.kg || {}; const d = u.kg.balloon = u.kg.balloon || {};
        d.stickers = d.stickers || []; d.coins = d.coins || 0; d.inv = d.inv || {}; d.own = d.own || []; d.eq = d.eq || {}; d.lv = d.lv || 1; d.ls = d.ls || {};
        return d;
    }
    function save() { try { if (typeof pfSave === 'function') pfSave(); } catch (e) { } }
    function useItem(d, id) { if ((d.inv[id] || 0) <= 0) return false; d.inv[id]--; save(); return true; }

    /* ================= voice ================= */
    let vTok = 0, vTimer = 0, sysVoice = null;
    function voiceOn() { try { return localStorage.getItem('kg_voice') !== '0'; } catch (e) { return true; } }
    function chooseVoice() {
        try { const vs = speechSynthesis.getVoices() || [], en = vs.filter(v => /^en(-|_|$)/i.test(v.lang)), us = en.filter(v => /en[-_]US/i.test(v.lang)); sysVoice = us.find(v => /natural|neural/i.test(v.name)) || us.find(v => /google/i.test(v.name)) || us.find(v => /samantha|aria|jenny|zira|female/i.test(v.name)) || us[0] || en[0] || null; } catch (e) { sysVoice = null; }
    }
    function stopVoice() { vTok++; clearTimeout(vTimer); try { W.LRHV && W.LRHV.stop(); } catch (e) { } try { W.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } S.talk = false; }
    function say(text) {
        const items = (Array.isArray(text) ? text : [text]).filter(Boolean).map(String); if (!items.length || !S.open) return;
        stopVoice(); const my = vTok;
        const start = () => { if (my === vTok) S.talk = true; }, end = () => { if (my === vTok) { S.talk = false; clearTimeout(vTimer); } };
        clearTimeout(vTimer); vTimer = setTimeout(end, 4000 + items.join(' ').length * 120);
        if (!voiceOn()) { start(); vTimer = setTimeout(end, Math.min(2400, 300 + items.join(' ').length * 50)); return; }
        const sys = () => {
            if (my !== vTok) return; const t = items.join(' ');
            try {
                if (!('speechSynthesis' in W) || typeof SpeechSynthesisUtterance === 'undefined') throw 0;
                if (!sysVoice) chooseVoice(); speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(t); u.lang = (sysVoice && sysVoice.lang) || 'en-US'; if (sysVoice) u.voice = sysVoice; u.rate = .95; u.pitch = 1.1;
                u.onstart = start; u.onend = end; u.onerror = end; speechSynthesis.speak(u);
            } catch (e) { start(); vTimer = setTimeout(end, Math.min(2600, 300 + t.length * 55)); }
        };
        if (W.LRHV && W.LRHV.speak) { try { W.LRHV.speak(items, { start, end }).then(ok => { if (!ok) sys(); }, sys); } catch (e) { sys(); } } else sys();
    }
    function preVoice(list) { try { W.LRHV && W.LRHV.pre && W.LRHV.pre(list); } catch (e) { } }

    /* ================= sound: rubber pop, squeak, dart swish (synth, no downloads) ================= */
    let AC = null, OUT = null, NB = null;
    function ac() {
        if (!AC) { try { AC = new (W.AudioContext || W.webkitAudioContext)(); OUT = AC.createGain(); OUT.gain.value = .55; OUT.connect(AC.destination); const n = AC.sampleRate | 0; NB = AC.createBuffer(1, n, AC.sampleRate); const c = NB.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; } catch (e) { AC = null; return null; } }
        if (AC.state === 'suspended') AC.resume().catch(() => { }); return AC;
    }
    function nz(dur, type, f0, f1, q, vol, dl) {
        const a = ac(); if (!a || G3.sfx.muted) return; const t = a.currentTime + (dl || 0);
        const s = a.createBufferSource(); s.buffer = NB; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || .7;
        const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
        s.connect(fl); fl.connect(g); g.connect(OUT); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
    }
    function osc(type, f0, f1, dur, vol, dl, vib) {
        const a = ac(); if (!a || G3.sfx.muted) return; const t = a.currentTime + (dl || 0);
        const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
        if (vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .02); }
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
        o.connect(g); g.connect(OUT); o.start(t); o.stop(t + dur + .03);
    }
    const SFX = {
        pop() { nz(.07, 'highpass', 1800, 0, .7, .9); nz(.16, 'bandpass', 900, 260, 1.2, .5); osc('sine', 190, 48, .16, .55); osc('square', 2600, 900, .02, .08); },
        squeak() { osc('triangle', 640, 420, .26, .22, 0, [26, 55]); osc('sine', 1280, 840, .2, .06, .01, [26, 90]); },
        swish() { nz(.2, 'bandpass', 700, 2800, 1.4, .28); },
        thunk() { osc('sine', 240, 90, .07, .3); nz(.05, 'lowpass', 700, 0, .7, .25); },
        boom() { osc('sine', 95, 38, .5, .5); nz(.45, 'lowpass', 420, 120, .7, .45); },
        chime(k) { k = k || 1; osc('sine', 1568 * k, 0, .5, .12); osc('sine', 2093 * k, 0, .6, .09, .07); },
        twinkle() { [2637, 3136, 3951].forEach((f, i) => osc('sine', f, 0, .25, .05, i * .05)); }
    };

    /* ================= state ================= */
    const S = { envTok: 0, loose: [], streak: 0, hs: 0, open: false, mode: 'menu', balloons: [], darts: [], L: null, task: null, ti: 0, miss: 0, talk: false, mood: '', moodT: 0, hintT: 0, hinted: false, earn: 0, gold: 0, busy: false, wand: false, paused: false, rushT: 0, spawnT: 0, slow: false, t: 0, world: -1 };
    let st = null, T = null, root = null, ui = null, top = null, G = null, LU = null, popHandler = null, keyHandler = null, hideHandler = null, prevPause, timers = [];
    const later = (fn, ms) => { const h = setTimeout(() => { timers = timers.filter(x => x !== h); if (S.open) fn(); }, ms); timers.push(h); return h; };
    const texCache = new Map();

    /* ================= textures (all drawn on canvas) ================= */
    function cvs(w, h, draw) { const c = D.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
    function tex(key, w, h, draw, o) {
        if (texCache.has(key)) return texCache.get(key);
        o = o || {}; const t = new T.CanvasTexture(cvs(w, h, draw)); if (!o.data) t.colorSpace = T.SRGBColorSpace;
        if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; if (o.rep.length) t.repeat.set(o.rep[0], o.rep[1]); }
        t.anisotropy = 8; t.userData.cached = 1; texCache.set(key, t); return t;
    }
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    const EMOJI = '"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",system-ui,sans-serif', ROUND = '"Baloo 2",ui-rounded,"SF Pro Rounded","Nunito",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    const TX = {
        cork: () => tex('cork', 512, 512, (x, w, h) => {
            x.fillStyle = '#b8814c'; x.fillRect(0, 0, w, h);
            const C = ['#8d5a2f', '#cf9a62', '#a36d3c', '#e2b27a', '#6f4523'];
            for (let i = 0; i < 9000; i++) { x.fillStyle = C[i % 5]; x.globalAlpha = .25 + Math.random() * .5; const r = Math.random() * 2.2 + .4; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r, 0, TAU); x.fill(); }
            x.globalAlpha = 1;
        }, { rep: true }),
        wood: () => tex('wood', 512, 256, (x, w, h) => {
            for (let p = 0; p < 4; p++) {
                const y0 = p * h / 4, g = x.createLinearGradient(0, y0, 0, y0 + h / 4); const b = 150 + (p * 23) % 30;
                g.addColorStop(0, `rgb(${b + 40},${b - 10},${b - 60})`); g.addColorStop(1, `rgb(${b + 20},${b - 30},${b - 75})`); x.fillStyle = g; x.fillRect(0, y0, w, h / 4);
                for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(70,35,10,${.08 + Math.random() * .12})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const yy = y0 + Math.random() * h / 4; x.moveTo(0, yy); for (let u = 0; u <= w; u += 32) x.lineTo(u, yy + Math.sin(u * .02 + i) * 3); x.stroke(); }
                x.fillStyle = 'rgba(40,18,5,.55)'; x.fillRect(0, y0, w, 3);
            }
        }, { rep: true }),
        stripes: (a, b, n, k) => tex('st' + a + b + n + (k || ''), 256, 32, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / n, 0, w / n + 1, h); } if (k) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } }, { rep: true }),
        candy: () => tex('candy', 128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e63946'; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 32 + 128, h); x.lineTo(i * 64 + 128, h); x.closePath(); x.fill(); } }, { rep: true }),
        valance: () => tex('val', 512, 128, (x, w, h) => {
            x.clearRect(0, 0, w, h); const n = 8, sw = w / n;
            for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#fdfaf2' : '#e2323f'; x.beginPath(); x.moveTo(i * sw, 0); x.lineTo(i * sw + sw, 0); x.lineTo(i * sw + sw, 52); x.arc(i * sw + sw / 2, 52, sw / 2, 0, Math.PI); x.closePath(); x.fill(); }
            const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
            x.fillStyle = '#ffcf3a'; x.fillRect(0, 0, w, 12); x.fillStyle = '#c99716'; x.fillRect(0, 10, w, 3);
        }, { rep: true }),
        /* marquee crest: no words (the title lives in the HUD), Lumi's face between balloons, bulb rim */
        sign: () => tex('sign', 820, 256, (x, w, h) => {
            x.fillStyle = '#1b1740'; x.fillRect(0, 0, w, h);
            const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a3192'); g.addColorStop(1, '#1d1a52'); x.fillStyle = g; rr(x, 6, 6, w - 12, h - 12, 64); x.fill();
            x.lineWidth = 14; x.strokeStyle = '#ffcf3a'; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#a8740e'; rr(x, 20, 20, w - 40, h - 40, 52); x.stroke();
            const bulb = (u, y) => { const rg = x.createRadialGradient(u, y, 1, u, y, 12); rg.addColorStop(0, '#fffbe6'); rg.addColorStop(.55, '#ffe08a'); rg.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = rg; x.beginPath(); x.arc(u, y, 12, 0, TAU); x.fill(); };
            for (let i = 0; i < 19; i++) { const u = 62 + i * (w - 124) / 18; bulb(u, 36); bulb(u, h - 36); }
            for (let i = 1; i < 4; i++) { const v = 36 + i * (h - 72) / 4; bulb(36, v); bulb(w - 36, v); }
            const bal = (cx, cy, r, c1, c2, tilt) => {
                x.save(); x.translate(cx, cy); x.rotate(tilt);
                x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, r * 1.2); x.quadraticCurveTo(r * .3, r * 1.7, -r * .1, r * 2.1); x.stroke();
                const bg = x.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.2); bg.addColorStop(0, c1); bg.addColorStop(1, c2); x.fillStyle = bg;
                x.beginPath(); x.ellipse(0, 0, r, r * 1.18, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-r * .16, r * 1.12); x.lineTo(r * .16, r * 1.12); x.lineTo(0, r * 1.26); x.fill();
                x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(-r * .38, -r * .45, r * .18, r * .3, -.5, 0, TAU); x.fill(); x.restore();
            };
            bal(170, 112, 46, '#ff8a8f', '#d61f36', -.18); bal(268, 96, 38, '#fff2a8', '#f5b800', .1);
            bal(w - 170, 112, 46, '#8ff0e4', '#139c8f', .18); bal(w - 268, 96, 38, '#d9b8ff', '#7a4cd6', -.1);
            /* Lumi's face */
            const cx = w / 2, cy = h / 2 + 4;
            x.fillStyle = '#ffcf3a'; x.beginPath(); x.arc(cx, cy, 86, 0, TAU); x.fill();
            x.fillStyle = '#1b1d24'; x.beginPath(); x.arc(cx, cy, 76, 0, TAU); x.fill();
            x.fillStyle = '#f6f1e7'; x.beginPath(); x.ellipse(cx, cy + 12, 58, 54, 0, 0, TAU); x.fill();
            [-1, 1].forEach(sg => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + sg * 22, cy - 2, 15, 18, 0, 0, TAU); x.fill(); x.fillStyle = '#14141c'; x.beginPath(); x.ellipse(cx + sg * 22, cy, 9, 11, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + sg * 22 + 3, cy - 5, 3.5, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,120,160,.55)'; x.beginPath(); x.ellipse(cx + sg * 40, cy + 22, 10, 6, 0, 0, TAU); x.fill(); });
            x.fillStyle = '#ff9f1c'; x.beginPath(); x.moveTo(cx - 12, cy + 18); x.lineTo(cx + 12, cy + 18); x.lineTo(cx, cy + 34); x.closePath(); x.fill();
            /* stars */
            x.fillStyle = '#ffe27a'; [[cx - 120, 52, 10], [cx + 120, 52, 10], [cx - 104, h - 64, 8], [cx + 104, h - 64, 8]].forEach(([u, v, r]) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; x.lineTo(u + Math.cos(a) * rr2, v + Math.sin(a) * rr2); } x.closePath(); x.fill(); });
        }),
        /* painted navy plank wall: every balloon colour stands out on it, day or night */
        wall: () => tex('wall', 512, 512, (x, w, h) => {
            const n = 6, pw = w / n;
            for (let i = 0; i < n; i++) {
                const b = [43, 47, 107], k = (i * 37) % 11 - 5, g = x.createLinearGradient(i * pw, 0, i * pw + pw, 0);
                g.addColorStop(0, `rgb(${b[0] + k + 6},${b[1] + k + 6},${b[2] + k + 10})`); g.addColorStop(1, `rgb(${b[0] + k - 4},${b[1] + k - 4},${b[2] + k})`); x.fillStyle = g; x.fillRect(i * pw, 0, pw, h);
                for (let j = 0; j < 14; j++) { x.strokeStyle = `rgba(255,255,255,${.018 + Math.random() * .03})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const u = i * pw + Math.random() * pw; x.moveTo(u, 0); x.bezierCurveTo(u + 6, h * .3, u - 6, h * .6, u + 3, h); x.stroke(); }
                x.fillStyle = 'rgba(8,8,30,.55)'; x.fillRect(i * pw, 0, 4, h); x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(i * pw + 4, 0, 2, h);
                x.fillStyle = 'rgba(200,200,230,.35)'; [h * .12, h * .88].forEach(v => { x.beginPath(); x.arc(i * pw + pw / 2, v, 4, 0, TAU); x.fill(); });
            }
            /* hand-painted stars, faint */
            x.fillStyle = 'rgba(255,226,122,.10)'; for (let i = 0; i < 9; i++) { const u = Math.random() * w, v = Math.random() * h, r = 10 + Math.random() * 12; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * .45 : r; x.lineTo(u + Math.cos(a) * rr2, v + Math.sin(a) * rr2); } x.closePath(); x.fill(); }
        }, { rep: true }),
        grass: () => tex('grass', 256, 256, (x, w, h) => { x.fillStyle = '#7fb257'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = Math.random(); x.fillStyle = v < .5 ? 'rgba(60,110,40,.35)' : v < .8 ? 'rgba(160,205,110,.3)' : 'rgba(110,150,60,.4)'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 2 + Math.random() * 4); } }, { rep: [70, 70] }),
        pave: () => tex('pave', 256, 256, (x, w, h) => { x.fillStyle = '#d8bf96'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const o = (j % 2) * 16; x.fillStyle = `rgba(${150 + Math.random() * 60},${120 + Math.random() * 50},${80 + Math.random() * 40},.55)`; rr(x, i * 32 + o + 2, j * 32 + 2, 28, 28, 6); x.fill(); } }, { rep: [6, 4] }),
        glow: () => tex('glow', 128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.4, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
        blob: () => tex('blob', 64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
        env: k => tex('env' + k, 512, 64, (x, w, h) => { const C = [['#e63946', '#ffd23f', '#2ec4b6'], ['#6a4c93', '#ff9f1c', '#ffffff'], ['#1e6fd9', '#ffffff', '#e63946']][k]; for (let i = 0; i < 18; i++) { x.fillStyle = C[i % 3]; x.fillRect(i * w / 18, 0, w / 18 + 1, h); } })
    };
    function shapePath(x, s) {
        x.beginPath();
        if (s === 'circle') x.arc(128, 128, 92, 0, TAU); else if (s === 'square') x.rect(44, 44, 168, 168); else if (s === 'rectangle') x.rect(24, 74, 208, 108); else if (s === 'oval') x.ellipse(128, 128, 104, 66, 0, 0, TAU);
        else if (s === 'triangle') { x.moveTo(128, 30); x.lineTo(230, 210); x.lineTo(26, 210); x.closePath(); } else if (s === 'diamond') { x.moveTo(128, 20); x.lineTo(216, 128); x.lineTo(128, 236); x.lineTo(40, 128); x.closePath(); }
        else if (s === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 44 : 106; x.lineTo(128 + Math.cos(a) * r, 138 + Math.sin(a) * r); } x.closePath(); }
        else if (s === 'heart') { x.moveTo(128, 216); x.bezierCurveTo(-20, 112, 64, 8, 128, 76); x.bezierCurveTo(192, 8, 276, 112, 128, 216); }
    }
    /* the printed picture on a balloon */
    function labelTex(item, topic) {
        return tex('lb:' + topic + ':' + (item ? item[0] : ''), 256, 256, (x) => {
            x.clearRect(0, 0, 256, 256); x.textAlign = 'center'; x.textBaseline = 'middle';
            const disc = () => { x.fillStyle = '#1d1b3a'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 114, 0, TAU); x.fill(); };
            if (topic === 'numbers') { disc(); x.fillStyle = '#1d1b3a'; x.font = '900 140px ' + ROUND; x.fillText(item[1], 128, 112); const n = +item[1]; x.fillStyle = '#f59e0b'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(128 + (i - (n - 1) / 2) * (n > 6 ? 19 : 26), 204, n > 6 ? 8 : 10, 0, TAU); x.fill(); } return; }
            if (topic === 'shapes') { disc(); x.save(); x.translate(128, 128); x.scale(.78, .78); x.translate(-128, -128); shapePath(x, item[0]); x.fillStyle = '#f472b6'; x.fill(); x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = '#1d1b3a'; x.stroke(); x.restore(); return; }
            if (topic === 'letters') { disc(); x.fillStyle = '#1d1b3a'; x.font = '900 118px ' + ROUND; x.fillText(item[0] + item[0].toLowerCase(), 128, 136); return; }
            if (topic === 'gold') { x.font = '168px ' + EMOJI; x.fillText('⭐', 128, 142); return; }
            if (topic === 'storm') { x.font = '160px ' + EMOJI; x.fillText('⛈️', 128, 142); return; }
            disc(); x.font = '168px ' + EMOJI; x.fillText(item[1], 128, 140);
        });
    }

    /* ================= geometry ================= */
    const BPROF = [[0, -1.34], [.07, -1.33], [.1, -1.27], [.085, -1.21], [.045, -1.17], [.05, -1.12], [.1, -1.05], [.2, -.96], [.36, -.82], [.56, -.62], [.76, -.36], [.92, -.06], [.99, .22], [.98, .48], [.9, .72], [.74, .92], [.52, 1.06], [.28, 1.14], [0, 1.17]];
    const bR = y => { for (let i = 1; i < BPROF.length; i++) if (y <= BPROF[i][1]) { const a = BPROF[i - 1], b = BPROF[i], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return 0; };
    const GEO = {};
    function geos() {
        /* smooth balloon profile: resample with a spline for a soft latex silhouette */
        const pts = BPROF.map(p => new T.Vector2(p[0], p[1])), curve = new T.SplineCurve(pts), sm = curve.getPoints(st.tier === 'low' ? 26 : 64); sm[0].x = 0; sm[sm.length - 1].x = 0;
        GEO.balloon = new T.LatheGeometry(sm, st.tier === 'low' ? 22 : 48);
        /* label patch hugging the front of the balloon */
        const n = st.tier === 'low' ? 10 : 16, y0 = -.4, y1 = .86, aw = .7, P = [], N = [], U = [], I = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const y = y1 - (y1 - y0) * j / n, a = (i / n - .5) * 2 * aw, r = bR(y) + .014, dr = (bR(y + .01) - bR(y - .01)) / .02, l = Math.hypot(1, dr); P.push(Math.sin(a) * r, y, Math.cos(a) * r); N.push(Math.sin(a) / l, -dr / l, Math.cos(a) / l); U.push(i / n, 1 - j / n); }
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); lg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); lg.setIndex(I); GEO.label = lg;
        GEO.sph = st.tier === 'low' ? new T.SphereGeometry(1, 18, 12) : new T.SphereGeometry(1, 32, 24); GEO.sphLo = new T.SphereGeometry(1, 12, 8);
        GEO.str = new T.CylinderGeometry(.013, .013, 1, 5, 1, true); GEO.str.translate(0, .5, 0);
        GEO.shard = new T.SphereGeometry(.32, 5, 3, 0, 1.1, .9, .9);
        GEO.shaft = new T.CylinderGeometry(.026, .026, .72, 8); GEO.barrel = new T.CylinderGeometry(.06, .048, .3, 14); GEO.barrel.translate(0, .2, 0);
        GEO.tip = new T.ConeGeometry(.028, .26, 8); GEO.tip.translate(0, .49, 0);
        const fin = new T.BoxGeometry(.22, .3, .008); fin.translate(.12, -.34, 0); GEO.fins = T.mergeGeometries([fin, fin.clone().rotateY(TAU / 3), fin.clone().rotateY(-TAU / 3)]);
        GEO.bulb = st.tier === 'low' ? new T.SphereGeometry(.075, 6, 4) : new T.SphereGeometry(.075, 10, 8); GEO.flag = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.28, 0, 0, .28, 0, 0, 0, -.5, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; })();
        GEO.rbox = new T.RoundedBoxGeometry(1, 1, 1, st.tier === 'low' ? 1 : 3, .12);
        GEO.cyl = new T.CylinderGeometry(1, 1, 1, st.tier === 'low' ? 14 : 24); GEO.cone = new T.ConeGeometry(1, 1, st.tier === 'low' ? 14 : 24);
    }
    const MAT = {};
    function std(o) { return new T.MeshStandardMaterial(o); }
    function phys(o) { return new T.MeshPhysicalMaterial(o); }
    function mesh(g, m, o) { const x = new T.Mesh(g, m); o = o || {}; if (o.p) x.position.set(o.p[0], o.p[1], o.p[2]); if (o.r) x.rotation.set(o.r[0], o.r[1], o.r[2]); if (o.s) { if (typeof o.s === 'number') x.scale.setScalar(o.s); else x.scale.set(o.s[0], o.s[1], o.s[2]); } x.castShadow = o.cast !== false && st.tier !== 'low'; x.receiveShadow = !!o.recv; return x; }

    function RB(w, h, d, r) { const g = new T.RoundedBoxGeometry(w, h, d, st.tier === 'low' ? 1 : 3, Math.min(r || .08, w / 2.2, h / 2.2, d / 2.2)); g.userData.own = 1; return g; }
    function bmesh(w, h, d, r, m, o) { const x = mesh(RB(w, h, d, r), m, o); x.userData.own = 1; return x; }
    /* ================= world: sky, fair, lights ================= */
    const WV = {};
    function buildWorld() {
        const sc = st.scene;
        WV.sky = G3.H.sky(st, WORLDS[0].top, WORLDS[0].bot, { r: 160, pow: .55 });
        sc.fog = new T.Fog(WORLDS[0].fog, 60, 190);
        const L = G3.H.studio(st, { shadowSize: 13 }); WV.hemi = L.hemi; WV.key = L.key; WV.rim = L.rim; WV.key.target.position.set(0, 4, 0); sc.add(WV.key.target); if (WV.key.shadow) { WV.key.shadow.radius = 5; WV.key.shadow.blurSamples = 12; if ('intensity' in WV.key.shadow) WV.key.shadow.intensity = .62; } if (WV.rim) WV.rim.color.set(0xffd6a0);
        WV.pts = [-1, 1].map(s => { const p = new T.PointLight(0xffc27a, 0, 16, 2); p.position.set(s * 4, 9, 4); sc.add(p); return p; });
        /* sun / moon */
        WV.sun = new T.Sprite(new T.SpriteMaterial({ map: TX.glow(), color: 0xfff6d8, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); WV.sun.renderOrder = -0.5; sc.add(WV.sun);
        WV.sunCore = new T.Sprite(new T.SpriteMaterial({ map: TX.glow(), color: 0xffffff, transparent: true, depthWrite: false, fog: false })); sc.add(WV.sunCore);
        /* stars */
        const N = st.tier === 'low' ? 260 : 520, sp = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) { const a = Math.random() * TAU, y = .12 + Math.random() * .88, r = Math.sqrt(1 - y * y); sp[i * 3] = Math.cos(a) * r * 150; sp[i * 3 + 1] = y * 150; sp[i * 3 + 2] = Math.sin(a) * r * 150 - 20; }
        const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
        WV.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.1, transparent: true, opacity: 0, depthWrite: false, fog: false })); sc.add(WV.stars);
        /* ground + plaza */
        const gm = std({ map: TX.grass(), color: 0xffffff, roughness: 1 });
        const gr = mesh(new T.CircleGeometry(170, 64), gm, { r: [-Math.PI / 2, 0, 0], cast: false, recv: true }); sc.add(gr);
        const pm = std({ map: TX.pave(), roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        WV.plaza = mesh(new T.CircleGeometry(1, 48), pm, { r: [-Math.PI / 2, 0, 0], p: [0, .01, 2.5], cast: false, recv: true }); WV.plaza.scale.set(14, 7, 1); sc.add(WV.plaza);
        /* clouds */
        WV.cloudMat = std({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: .25, fog: false });
        const cg = T.mergeGeometries([[0, 0, 0, 3], [3, -.6, .3, 2.3], [-3, -.7, 0, 2.2], [1.4, 1.4, -.4, 2.2], [-1.6, 1, .3, 1.8]].map(([x, y, z, r]) => { const g = new T.SphereGeometry(r, st.tier === 'low' ? 9 : 14, st.tier === 'low' ? 6 : 10); g.translate(x, y, z); return g; })); cg.userData.own = 1;
        WV.cloudIM = new T.InstancedMesh(cg, WV.cloudMat, 5); WV.cloudIM.castShadow = false; WV.cloudIM.frustumCulled = false; sc.add(WV.cloudIM);
        WV.clouds = [[-50, 38, -120], [10, 46, -135], [60, 34, -115], [-15, 30, -105], [90, 50, -140]].map(([x, y, z], i) => ({ x, y, z, sx: 1.4 + i % 2 * .5, sp: .4 + i * .13 }));
        if (!GV.m4) { GV.m4 = new T.Matrix4(); GV.q = new T.Quaternion(); GV.v = new T.Vector3(); GV.s1 = new T.Vector3(1.5, 1.25, 1.5); GV.s2 = new T.Vector3(1.05, .55, 1.05); }
        buildFair();
    }
    /* merge static meshes that share a material into one draw (keeps the low tier inside its draw budget) */
    function mergeStatic(group, skip) {
        group.updateMatrixWorld(true); const inv = new T.Matrix4().copy(group.matrixWorld).invert(), by = new Map(), m = new T.Matrix4();
        group.traverse(o => {
            if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || (skip && skip(o))) return;
            for (let p = o.parent; p && p !== group; p = p.parent) if (skip && skip(p)) return;
            const k = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : ''); if (!by.has(k)) by.set(k, []); by.get(k).push(o);
        });
        by.forEach(list => {
            if (list.length < 2) return; const gs = [];
            for (const o of list) { let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); m.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(m); gs.push(g); }
            const mg = T.mergeGeometries(gs); gs.forEach(g => g.dispose()); if (!mg) return; mg.userData.own = 1;
            const o0 = list[0], mm = new T.Mesh(mg, o0.material); mm.castShadow = o0.castShadow; mm.receiveShadow = o0.receiveShadow; mm.userData.own = 1;
            list.forEach(o => { o.parent.remove(o); if (o.userData.own || o.geometry.userData.own) o.geometry.dispose(); }); group.add(mm);
        });
    }
    function buildFair() {
        const sc = st.scene, g = new T.Group(); sc.add(g); WV.fair = g; const low = st.tier === 'low';
        const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), c = new T.Color();
        /* ferris wheel */
        const fw = new T.Group(); fw.position.set(-26, 13.5, -40); g.add(fw); WV.wheel = fw;
        const metal = std({ color: 0xf1f2f7, metalness: .6, roughness: .32 });
        const rimG = new T.Group(); fw.add(rimG); WV.rimG = rimG; const R = 11;
        { const t1 = new T.TorusGeometry(R, .17, low ? 5 : 8, low ? 40 : 72), t2 = t1.clone(); t1.translate(0, 0, -1); t2.translate(0, 0, 1); const spoke = new T.CylinderGeometry(.07, .07, R, 5); spoke.translate(0, R / 2, 0); const parts = [t1, t2];
          for (let i = 0; i < 32; i++) { const sg = spoke.clone(); sg.rotateZ((i % 16) / 16 * TAU); sg.translate(0, 0, i < 16 ? -1 : 1); parts.push(sg); }
          const mg = T.mergeGeometries(parts.map(x => x.index ? x.toNonIndexed() : x)); mg.userData.own = 1; rimG.add(mesh(mg, metal, { cast: false })); }
        { const legG = new T.CylinderGeometry(.22, .3, 15.6, 6), parts = [new T.CylinderGeometry(.7, .7, 2.8, 12).rotateX(Math.PI / 2)];
          [-1, 1].forEach(s => [-1.5, 1.5].forEach(z => { const l = legG.clone(); l.rotateZ(s * .25); l.translate(s * 3.7, -7.2, z); parts.push(l); }));
          const mg = T.mergeGeometries(parts.map(x => x.index ? x.toNonIndexed() : x)); mg.userData.own = 1; fw.add(mesh(mg, metal, { cast: false })); }
        const rl = new T.InstancedMesh(GEO.bulb, WV.bulbMatB = new T.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false, fog: false }), 48);
        for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; m4.makeScale(2.4, 2.4, 2.4); m4.setPosition(Math.cos(a) * R, Math.sin(a) * R, 1.25); rl.setMatrixAt(i, m4); } rimG.add(rl);
        /* gondolas: two instanced meshes, moved every frame */
        const GC = [0xe63946, 0xffd23f, 0x2ec4b6, 0x6a4c93];
        WV.gbox = new T.InstancedMesh(GEO.rbox, std({ color: 0xffffff, roughness: .4, metalness: .1 }), 12); WV.groof = new T.InstancedMesh(GEO.cone, metal, 12);
        for (let i = 0; i < 12; i++) WV.gbox.setColorAt(i, c.set(GC[i % 4])); [WV.gbox, WV.groof].forEach(x => { x.castShadow = false; x.frustumCulled = false; fw.add(x); });
        WV.gond = { n: 12 };
        /* striped tents: instanced body, roof, pole and flag */
        const TN = [[17, -26, 3.4, '#e63946'], [-6, -46, 4.2, '#2ec4b6'], [30, -50, 5, '#6a4c93'], [-40, -24, 3.6, '#ff9f1c'], [44, -30, 3.2, '#1e6fd9']];
        const tm = std({ map: TX.stripes('#ffffff', '#9a9a9a', 16, 1), roughness: .75, color: 0xffffff });
        const tb = new T.InstancedMesh(GEO.cyl, tm, 5), tr = new T.InstancedMesh(GEO.cone, tm, 5), tp = new T.InstancedMesh(GEO.cyl, metal, 5), tf = new T.InstancedMesh(GEO.flag, std({ color: 0xffd23f, side: T.DoubleSide, roughness: .6 }), 5);
        TN.forEach(([x, z, r, col], i) => {
            c.set(col).lerp(new T.Color(0xffffff), .12); tb.setColorAt(i, c); tr.setColorAt(i, c);
            v.set(r, r * .9, r); m4.compose(new T.Vector3(x, r * .45, z), q.identity(), v); tb.setMatrixAt(i, m4);
            v.set(r * 1.18, r, r * 1.18); m4.compose(new T.Vector3(x, r * 1.4, z), q, v); tr.setMatrixAt(i, m4);
            v.set(.06, 1.1, .06); m4.compose(new T.Vector3(x, r * 2.2, z), q, v); tp.setMatrixAt(i, m4);
            e.set(0, 0, Math.PI / 2); v.set(1.2, 1.2, 1); m4.compose(new T.Vector3(x, r * 2.72, z), new T.Quaternion().setFromEuler(e), v); tf.setMatrixAt(i, m4);
        });
        [tb, tr, tp, tf].forEach(x => { x.castShadow = false; g.add(x); });
        /* trees: instanced trunks and leaf clumps */
        const det = low ? 1 : 2, crownG = T.mergeGeometries([[0, 3.6, 0, 1.7], [1, 3.1, .3, 1.2], [-.9, 3.2, -.3, 1.25], [.1, 4.4, -.2, 1.15], [.7, 4.1, .6, .9], [-.6, 2.7, .7, .9]].map(([x, y, z, r]) => { const s = new T.IcosahedronGeometry(r, det); s.translate(x, y, z); return s; }));
        crownG.userData.own = 1; const trunkG = new T.CylinderGeometry(.16, .26, 3.2, 6); trunkG.translate(0, 1.6, 0); trunkG.userData.own = 1;
        const TR = [[-12, -10], [12.5, -12], [-24, -18], [24, -20], [-15, -55], [9, -60], [36, -36], [-42, -44], [-19, -8], [19, -6]];
        const ti = new T.InstancedMesh(trunkG, std({ color: 0x7a5a40, roughness: .95 }), TR.length), ci = new T.InstancedMesh(crownG, std({ color: 0xffffff, roughness: .85, flatShading: true }), TR.length);
        TR.forEach(([x, z], i) => { e.set(0, i * 1.3, 0); q.setFromEuler(e); const sc2 = 1.15 + (i % 3) * .2; v.set(sc2, sc2, sc2); m4.compose(new T.Vector3(x, 0, z), q, v); ti.setMatrixAt(i, m4); ci.setMatrixAt(i, m4); ci.setColorAt(i, c.set(i % 2 ? 0x5f9e3f : 0x4f8a37)); });
        ti.castShadow = ci.castShadow = !low; g.add(ti); g.add(ci);
        /* hot air balloons (fewer on low) */
        WV.hab = [[-36, 32, -100, 0], [30, 40, -125, 1], [6, 52, -150, 2]].slice(0, low ? 0 : 3).map(([x, y, z, k]) => { const h = new T.Group(); h.position.set(x, y, z); h.scale.setScalar(4.2); g.add(h); h.add(mesh(GEO.balloon, std({ map: TX.env(k), roughness: .55 }), { s: [1.25, 1.3, 1.25], cast: false })); h.add(mesh(GEO.rbox, std({ color: 0x8a5a32, roughness: .9 }), { p: [0, -2.15, 0], s: [.42, .34, .42], cast: false })); return { g: h, x, y, ph: k * 2 }; });
    }
    function gondFrame(t) {
        if (!WV.gbox) return; const m4 = GV.m4, q = GV.q, v = GV.v, s1 = GV.s1, s2 = GV.s2;
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .06, x = Math.cos(a) * 11, y = Math.sin(a) * 11; v.set(x, y - 1.1, 0); m4.compose(v, q, s1); WV.gbox.setMatrixAt(i, m4); v.set(x, y - .22, 0); m4.compose(v, q, s2); WV.groof.setMatrixAt(i, m4); }
        WV.gbox.instanceMatrix.needsUpdate = WV.groof.instanceMatrix.needsUpdate = true;
    }
    const GV = {};
    /* change look per world, smoothly blended over ~1.2 s */
    const WB = { k: 1, from: null, to: null };
    const CK = ['top', 'bot', 'fog', 'key', 'hs', 'hg', 'sun', 'cloud'], NK = ['fn', 'ff', 'keyI', 'hI', 'exp', 'env', 'bulb', 'pt', 'stars', 'sunS', 'bloom', 'bt'];
    function wSnap(w) { const o = {}; CK.forEach(k => o[k] = new T.Color(w[k])); NK.forEach(k => o[k] = w[k]); o.kp = w.kp.slice(); o.sp = w.sp.slice(); return o; }
    const WCUR = {};
    function setWorld(i, instant) {
        if (S.world === i && !instant) return; S.world = i; const w = WORLDS[i] || WORLDS[0];
        WB.from = WB.cur ? wCopy(WB.cur) : wSnap(w); WB.to = wSnap(w); WB.k = instant || G3.REDUCED ? 1 : 0; if (!WB.cur) WB.cur = wSnap(w); applyWorld(WB.k);
        if (root) WORLDS.forEach((x, k) => root.classList.toggle('lb3-w' + k, k === i));
        /* real CC0 photo light for reflections on the latex (procedural room light stays as the fallback) */
        const my = st, tok = ++S.envTok;
        if (G3.env) G3.env(st, ['sunny', 'sunset', 'carnival_evening'][i] || 'sunny').then(ok => { if (ok && my === st && tok === S.envTok) S.envOk = true; }).catch(() => { });
    }
    function wCopy(o) { const c = {}; CK.forEach(k => c[k] = o[k].clone()); NK.forEach(k => c[k] = o[k]); c.kp = o.kp.slice(); c.sp = o.sp.slice(); return c; }
    function applyWorld(k) {
        const a = WB.from, b = WB.to, c = WB.cur, e = k * k * (3 - 2 * k);
        CK.forEach(n => c[n].copy(a[n]).lerp(b[n], e)); NK.forEach(n => c[n] = lerp(a[n], b[n], e)); for (let i = 0; i < 3; i++) { c.kp[i] = lerp(a.kp[i], b.kp[i], e); c.sp[i] = lerp(a.sp[i], b.sp[i], e); }
        const u = WV.sky.material.uniforms; u.a.value.copy(c.top); u.b.value.copy(c.bot);
        st.scene.fog.color.copy(c.fog); st.scene.fog.near = c.fn * 1.6; st.scene.fog.far = c.ff * 1.25;
        WV.key.color.copy(c.key); WV.key.intensity = c.keyI; WV.key.position.set(c.kp[0], c.kp[1], c.kp[2]);
        WV.hemi.color.copy(c.hs); WV.hemi.groundColor.copy(c.hg); WV.hemi.intensity = c.hI; WV.rim.intensity = .5 + c.stars * .5;
        st.renderer.toneMappingExposure = c.exp; st.scene.environmentIntensity = c.env;
        WV.pts.forEach(p => p.intensity = c.pt); WV.stars.material.opacity = c.stars;
        WV.sun.material.color.copy(c.sun); WV.sun.scale.setScalar(c.sunS * (st.tier === 'low' ? .95 : 2.4)); WV.sun.position.set(c.sp[0], c.sp[1], c.sp[2]);
        WV.sunCore.material.color.copy(c.sun); WV.sunCore.scale.setScalar(c.sunS * (st.tier === 'low' ? .3 : .55)); WV.sunCore.position.set(c.sp[0], c.sp[1], c.sp[2] + 1);
        WV.cloudMat.color.copy(c.cloud); WV.cloudMat.emissive.copy(c.cloud); WV.cloudMat.emissiveIntensity = .2 + (1 - c.stars) * .15;
        WCUR.bulb = c.bulb; if (WV.bulbMatB) WV.bulbMatB.color.setRGB(1, .86, .5).multiplyScalar(.6 + c.bulb * .55);
        if (st.bloom) { st.bloom.strength = c.bloom; st.bloom.threshold = c.bt; }
    }

    /* ================= booth (sized to the balloon grid) ================= */
    function layoutGrid() {
        const w = st.w, h = st.h, asp = w / h, port = asp < .95;
        const cols = port ? 3 : asp > 1.38 ? 6 : 4, rows = port ? 4 : asp > 1.38 ? 2 : 3, sx = 2.3, sy = 2.62;
        const bw = cols * sx + .8, hw = bw / 2, wallBot = 1.75, y0 = wallBot + 1.32, bh = 1.32 + (rows - 1) * sy + 1.28, wallTop = wallBot + bh;
        const slots = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([(c - (cols - 1) / 2) * sx, y0 + (rows - 1 - r) * sy, .78]);
        const signW = Math.min(bw * .5, 5.6), signH = signW / 3.2, signY = wallTop + 1.25 + signH / 2;
        /* Lumi hosts from the counter, at the front-left corner of the opening */
        const ls = port ? 1.0 : 1.25, lumi = { x: -(hw - (port ? .5 : .65)), y: .62, z: 1.95, s: ls, w: 1.95 * ls, h: 2.45 * ls };
        /* slot under Lumi stays free (the old game had 12 slots: keep at least 11) */
        const free = slots.filter(p => !(p[0] < lumi.x + lumi.w * .5 + .6 && p[1] < lumi.y + lumi.h));
        return { cols, rows, sx, sy, bw, bh, wallBot, wallTop, slots: free.length >= 11 ? free : slots, signW, signH, signY, port, asp, lumi, key: cols + 'x' + rows };
    }
    /* fit a world box into a screen rectangle (px) and return a camera */
    function fitRect(xmin, xmax, ymin, ymax, L, R, Tp, B, tilt) {
        const t = Math.tan(20 * Math.PI / 180), w = st.w, h = st.h, asp = w / h, fw = Math.max(.2, (R - L) / w), fh = Math.max(.2, (B - Tp) / h);
        const d = Math.max((ymax - ymin) / 2 / (t * fh), (xmax - xmin) / 2 / (t * asp * fw)) + 1.0, hh = d * t, hwv = hh * asp;
        const nx = (L + R) / w - 1, ny = 1 - (Tp + B) / h, cx = (xmin + xmax) / 2 - nx * hwv, cy = (ymin + ymax) / 2 - ny * hh;
        return { p: [cx, cy + d * (tilt == null ? .08 : tilt), d], tg: [cx, cy, 0], d, t };
    }
    function fitCamera() {
        const w = st.w, h = st.h, hw = G.bw / 2;
        st.camera.fov = 40; st.camera.near = .5; st.camera.far = 400; st.camera.updateProjectionMatrix();
        /* play: the balloon wall fills the screen under the prompt card; sign and fair scenery are cropped */
        const top = G.port ? 176 : 168, bot = G.port ? 12 : 8;
        G.cam = fitRect(-(hw + .62), hw + .62, 1.0, G.wallTop + .62, 0, w, top, h - bot);
        G.rcam = fitRect(-(hw + .62), hw + .62, 1.0, G.wallTop + .62, 0, w, top, h - bot); G.rcam.p[2] *= 1.08; G.rcam.d *= 1.08;
        /* menu: the whole booth sits between the logo and the buttons (phone) or left of the panel (tablet) */
        const signTop = G.signY + G.signH / 2 + .2;
        if (G.port) G.mcam = fitRect(-(hw + 1), hw + 1, -.2, signTop, 0, w, Math.min(h * .25, 210), h - Math.max(250, h * .3), .05);
        else if (w >= 900) G.mcam = fitRect(-(hw + 1.2), hw + 1.2, -.2, signTop, 10, w - 490, 70, h - 14, .05);
        else G.mcam = fitRect(-(hw + 1), hw + 1, -.2, signTop, 0, w, 150, h - 250, .05);
    }
    function buildBooth() {
        if (WV.booth) { st.scene.remove(WV.booth); WV.booth.traverse(o => { if (o.geometry && (o.userData.own || o.geometry.userData.own)) o.geometry.dispose(); const m = o.material; if (m && !m.userData.keep) { if (m.map && !m.map.userData.cached) m.map.dispose(); m.dispose(); } }); }
        const b = new T.Group(); WV.booth = b; st.scene.add(b); const bw = G.bw, hw = bw / 2, wb = G.wallBot, wt = G.wallTop, bh = G.bh;
        const cork = TX.wall().clone(); cork.needsUpdate = true; cork.userData.cached = 0; cork.repeat.set(bw / 4.2, 1); cork.wrapS = cork.wrapT = T.RepeatWrapping;
        const own = o => { o.userData.own = 1; return o; };
        b.add(bmesh(bw, bh, .26, .06, std({ map: cork, roughness: .62, metalness: 0, color: 0xffffff }), { p: [0, wb + bh / 2, 0], recv: true }));
        const red = phys({ color: 0xc92b3a, roughness: .35, clearcoat: .8, clearcoatRoughness: .2 }), gold = std({ color: 0xf2bd3c, metalness: .85, roughness: .28 });
        const woodT = TX.wood().clone(); woodT.needsUpdate = true; woodT.userData.cached = 0; woodT.wrapS = woodT.wrapT = T.RepeatWrapping; woodT.repeat.set(2.5, 1);
        const wood = std({ map: woodT, roughness: .62, color: 0xffffff });
        b.add(bmesh(bw + .5, .34, .5, .1, red, { p: [0, wt + .14, .05] })); b.add(bmesh(bw + .5, .3, .5, .1, red, { p: [0, wb - .1, .05] }));
        [-1, 1].forEach(s => b.add(bmesh(.34, bh + .3, .5, .1, red, { p: [s * (hw + .1), wb + bh / 2, .05] })));
        /* candy posts with gold finials */
        const candy = TX.candy().clone(); candy.needsUpdate = true; candy.userData.cached = 0; candy.wrapS = candy.wrapT = T.RepeatWrapping; candy.repeat.set(2, (wt + 1.6) / .9);
        const pm = phys({ map: candy, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }), ph = wt + 1.9;
        [-1, 1].forEach(s => { b.add(mesh(GEO.cyl, pm, { p: [s * (hw + .55), ph / 2, 2.35], s: [.17, ph, .17] })); b.add(mesh(GEO.sph, gold, { p: [s * (hw + .55), ph + .2, 2.35], s: .27 })); b.add(mesh(GEO.cyl, gold, { p: [s * (hw + .55), .08, 2.35], s: [.28, .16, .28] })); });
        /* counter */
        b.add(bmesh(bw + 1.5, .2, 2.4, .06, wood, { p: [0, 1.5, 1.35], recv: true }));
        const front = TX.stripes('#fdf6ea', '#e63946', 16, 1).clone(); front.needsUpdate = true; front.userData.cached = 0; front.wrapS = front.wrapT = T.RepeatWrapping; front.repeat.set((bw + 1.3) / 4, 1);
        b.add(bmesh(bw + 1.3, 1.36, .16, .05, phys({ map: front, roughness: .45, clearcoat: .4 }), { p: [0, .72, 2.45], recv: true }));
        b.add(bmesh(bw + 1.4, .1, .06, .02, gold, { p: [0, 1.38, 2.55] })); b.add(bmesh(bw + 1.4, .1, .06, .02, gold, { p: [0, .1, 2.55] }));
        b.add(bmesh(bw + 1.2, 1.4, .1, .03, std({ color: 0x8a5532, roughness: .8 }), { p: [0, .72, .9], cast: false }));
        /* a tin cup of darts on the counter (decor) */
        const cupX = hw - .2, cup = new T.Group(); cup.position.set(cupX, 1.6, 2.0); if (st.tier !== 'low') b.add(cup);
        cup.add(mesh(new T.CylinderGeometry(.22, .18, .42, 18, 1, true), std({ color: 0xc8ced8, metalness: .9, roughness: .3, side: T.DoubleSide }), { p: [0, .21, 0] }));
        for (let i = 0; i < 4; i++) { const d = dartMesh(i); d.scale.setScalar(.8); d.position.set(Math.cos(i * 1.7) * .07, .45, Math.sin(i * 1.7) * .07); d.rotation.set(Math.PI + rnd(-.15, .15), 0, rnd(-.2, .2)); cup.add(d); }
        /* awning: sloped striped canvas + scalloped valance */
        const aw = bw + 1.7, ab = wt + .55, az = 2.75;
        const aT = TX.stripes('#fffaf0', '#e2323f', 16, 1).clone(); aT.needsUpdate = true; aT.userData.cached = 0; aT.wrapS = aT.wrapT = T.RepeatWrapping; aT.repeat.set(aw / 4.2, 1);
        const ag = own(new T.PlaneGeometry(aw, 3.1, 24, 6)); { const p = ag.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (y + 1.55) / 3.1; p.setZ(i, -Math.cos(x / aw * Math.PI * 16) * .045 - Math.sin(k * Math.PI) * .12); } ag.computeVertexNormals(); }
        const awm = mesh(ag, std({ map: aT, roughness: .72, side: T.DoubleSide }), { p: [0, ab + .7, az / 2 - .05], r: [-Math.PI / 2 + .42, 0, 0] }); b.add(awm); WV.awm = awm; WV.awR = awm.rotation.x;
        const vT = TX.valance().clone(); vT.needsUpdate = true; vT.userData.cached = 0; vT.wrapS = vT.wrapT = T.RepeatWrapping; vT.repeat.set(aw / 2.6, 1);
        const vy = ab + .03, vz = az + .02;
        b.add(mesh(own(new T.PlaneGeometry(aw, .66)), std({ map: vT, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), { p: [0, vy - .33, vz] }));
        b.add(mesh(own(new T.CylinderGeometry(.07, .07, aw, 10)), gold, { p: [0, vy, vz], r: [0, 0, Math.PI / 2] }));
        /* fairy lights: a sagging wire with warm bulbs, two alternating sets that chase */
        const pts = []; const NB2 = Math.round(aw / .42), drop = .32;
        for (let i = 0; i <= NB2; i++) { const t = i / NB2; pts.push(new T.Vector3(-aw / 2 + .1 + (aw - .2) * t, vy - .72 - Math.sin(t * Math.PI * 3) * drop * .5 - Math.sin(t * Math.PI) * .12, vz + .08)); }
        const curve = new T.CatmullRomCurve3(pts); b.add(mesh(own(new T.TubeGeometry(curve, NB2 * 4, .012, 4)), std({ color: 0x23262d, roughness: .6 }), { cast: false }));
        const BCOL = [0xfff1c4, 0xffd27a, 0xffb4a6, 0xc4f0ff, 0xd9ffb8]; WV.bulbs = [];
        for (let s = 0; s < 2; s++) {
            const n = Math.ceil((NB2 + 1) / 2), im = new T.InstancedMesh(GEO.bulb, new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n), m4 = new T.Matrix4(), c = new T.Color(); let k = 0;
            for (let i = s; i <= NB2; i += 2) { const p = curve.getPoint(i / NB2); m4.makeTranslation(p.x, p.y - .06, p.z); im.setMatrixAt(k, m4); im.setColorAt(k, c.set(BCOL[i % BCOL.length])); k++; }
            im.count = k; im.castShadow = false; b.add(im); WV.bulbs.push(im);
        }
        /* glow halos around the bulbs (sprites) for evening/night */
        if (st.tier !== 'low') { const hm = new T.SpriteMaterial({ map: TX.glow(), color: 0xffc46b, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .0 }); WV.haloMat = hm; for (let i = 0; i <= NB2; i += 2) { const p = curve.getPoint(i / NB2), sp = new T.Sprite(hm); sp.position.set(p.x, p.y - .06, p.z + .02); sp.scale.setScalar(.7); b.add(sp); } }
        /* sign */
        const sgn = new T.Group(); sgn.position.set(0, G.signY, .5); b.add(sgn);
        sgn.add(bmesh(G.signW + .1, G.signH + .1, .14, .3, std({ color: 0x1b1740, roughness: .5 }), { p: [0, 0, -.09] }));
        const sm = std({ map: TX.sign(), roughness: .4, emissive: 0xffffff, emissiveMap: TX.sign(), emissiveIntensity: .22 }); WV.signMat = sm;
        sgn.add(mesh(own(new T.PlaneGeometry(G.signW, G.signH)), sm, { cast: false }));
        { const y0 = ab + .9, y1 = G.signY - G.signH / 2 + .05; [-1, 1].forEach(s => b.add(mesh(GEO.cyl, gold, { p: [s * G.signW * .36, (y0 + y1) / 2, .42], s: [.05, Math.max(.05, y1 - y0), .05] }))); }
        /* bunting from the posts out to the fair */
        if (true) {
            const FC = [0xe63946, 0xffd23f, 0x2ec4b6, 0x6a4c93, 0xff9f1c], fm = std({ side: T.DoubleSide, roughness: .7, color: 0xffffff }), n = 18, im = new T.InstancedMesh(GEO.flag, fm, n * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1), c = new T.Color(); let k = 0;
            [-1, 1].forEach(s => { const a = new T.Vector3(s * (hw + .55), ph + .05, 2.35), z = new T.Vector3(s * (hw + 12), ph + 3.5, -8); for (let i = 1; i <= n; i++) { const t = i / (n + 1); v.lerpVectors(a, z, t); v.y -= Math.sin(t * Math.PI) * 1.3; e.set(0, s * .6, 0); q.setFromEuler(e); m4.compose(v, q, sc); im.setMatrixAt(k, m4); im.setColorAt(k, c.set(FC[k % 5])); k++; } });
            im.castShadow = false; b.add(im);
        }
        /* soft blob shadow for low tier */
        b.add(mesh(own(new T.PlaneGeometry(bw + 2.5, 4)), new T.MeshBasicMaterial({ map: TX.blob(), transparent: true, depthWrite: false, opacity: .5 }), { p: [0, .02, 1.4], r: [-Math.PI / 2, 0, 0], cast: false }));
        mergeStatic(b, o => o === WV.awm);
        WV.plaza.scale.set(bw * .9 + 4, 6.5, 1);
        WV.pts.forEach((p, i) => p.position.set((i ? 1 : -1) * hw * .55, wt + .2, 4.6));
    }

    /* ================= Lumi: a procedural 3D penguin ================= */
    function buildLumi() {
        const d = data(), col = LUMICOL[d.eq.col] || LUMICOL.purple;
        if (LU) { st.scene.remove(LU.root); LU.root.traverse(o => { if (o.material && !o.material.userData.keep) o.material.dispose(); if (o.geometry && (o.userData.own || o.geometry.userData.own)) o.geometry.dispose(); }); }
        const L = LU = { root: new T.Group(), body: new T.Group(), sp: {} }; L.root.add(L.body); st.scene.add(L.root);
        const back = phys({ color: col[0], roughness: .62, sheen: 1, sheenColor: new T.Color(col[0]).lerp(new T.Color(0xffffff), .35), sheenRoughness: .45 });
        const belly = phys({ color: col[1], roughness: .7, sheen: .8, sheenColor: 0xffffff, sheenRoughness: .5 });
        const orange = phys({ color: 0xff9a1f, roughness: .38, clearcoat: .6, clearcoatRoughness: .3 });
        const eyeW = phys({ color: 0xffffff, roughness: .15, clearcoat: 1 }), pup = phys({ color: 0x14141c, roughness: .1, clearcoat: 1, clearcoatRoughness: .05 });
        const hi = new T.MeshBasicMaterial({ color: 0xffffff }), cheek = std({ color: 0xff8fb1, roughness: .6, transparent: true, opacity: .75 });
        const pr = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pr.push(new T.Vector2(Math.max(.0001, .84 * Math.pow(Math.sin(Math.PI * Math.pow(u, .82)), .72)), u * 1.78)); }
        pr[0].x = 0; pr[24].x = 0; const eg = new T.LatheGeometry(pr, 40); eg.userData = {};
        const bodyM = mesh(eg, back); bodyM.userData.own = 1; L.body.add(bodyM); L.bodyMesh = bodyM;
        L.body.add(mesh(GEO.sph, belly, { p: [0, .8, .4], s: [.62, .74, .47] }));
        L.body.add(mesh(GEO.sph, belly, { p: [0, 1.23, .42], s: [.5, .4, .4] }));
        /* eyes */
        L.eyes = new T.Group(); L.eyes.position.set(0, 1.25, .74); L.body.add(L.eyes); L.pup = [];
        [-1, 1].forEach(s => { const e = new T.Group(); e.position.set(s * .19, 0, 0); L.eyes.add(e); e.add(mesh(GEO.sph, eyeW, { s: [.16, .19, .1], cast: false })); const p = new T.Group(); p.position.set(0, -.01, .07); e.add(p); p.add(mesh(GEO.sph, pup, { s: [.1, .12, .06], cast: false })); p.add(mesh(GEO.sphLo, hi, { p: [.035, .05, .05], s: .032, cast: false })); p.add(mesh(GEO.sphLo, hi, { p: [-.03, -.04, .05], s: .015, cast: false })); L.pup.push(p); });
        L.brows = [-1, 1].map(s => { const b = mesh(new T.CapsuleGeometry(.025, .13, 4, 8), back, { p: [s * .19, 1.5, .76], r: [0, 0, Math.PI / 2 + s * .1], cast: false }); b.geometry.userData = {}; b.userData.own = 1; L.body.add(b); return b; });
        /* beak: upper + hinged lower */
        { const ub = mesh(new T.ConeGeometry(.1, .24, 18), orange, { p: [0, 1.07, .9], r: [Math.PI / 2, 0, 0], s: [1.15, 1, .8] }); ub.userData.own = 1; L.body.add(ub); }
        L.jaw = new T.Group(); L.jaw.position.set(0, 1.03, .8); L.body.add(L.jaw);
        const lowB = mesh(new T.ConeGeometry(.075, .17, 16), orange, { p: [0, -.01, .1], r: [Math.PI / 2, 0, 0], s: [1.1, 1, .7] }); lowB.userData.own = 1; L.jaw.add(lowB);
        [-1, 1].forEach(s => L.body.add(mesh(GEO.sph, cheek, { p: [s * .37, 1.06, .66], s: [.1, .065, .04], cast: false })));
        /* flippers */
        L.fl = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .72, 1.08, .02); L.body.add(g); g.add(mesh(GEO.sph, back, { p: [s * .05, -.38, 0], s: [.13, .45, .27] })); return g; });
        /* feet */
        L.root.add(mesh(GEO.sph, orange, { p: [-.27, .05, .36], s: [.22, .075, .3] })); L.root.add(mesh(GEO.sph, orange, { p: [.27, .05, .36], s: [.22, .075, .3] }));
        L.blob = mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: TX.blob(), transparent: true, depthWrite: false, opacity: .45 }), { p: [0, .015, .1], r: [-Math.PI / 2, 0, 0], s: [.75, .6, 1], cast: false }); L.blob.userData.own = 1; L.root.add(L.blob);
        L.hat = new T.Group(); L.hat.position.set(0, 1.72, 0); L.body.add(L.hat); hat(L, d.eq.hat || 'cap');
        L.sp.hop = G3.spring(0, 'bouncy'); L.sp.fl0 = G3.spring(.18, 'gentle'); L.sp.fl1 = G3.spring(.18, 'gentle'); L.sp.tilt = G3.spring(0, 'gentle'); L.sp.yaw = G3.spring(0, 'gentle'); L.sp.sq = G3.spring(1, 'bouncy'); L.sp.brow = G3.spring(0, 'gentle');
        if (st.tier === 'low') { mergeStatic(L.hat, o => o === L.tassel); mergeStatic(L.eyes, o => L.pup.indexOf(o) >= 0); mergeStatic(L.body, o => o.isGroup || L.brows.indexOf(o) >= 0); mergeStatic(L.root, o => o.isGroup); L.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); }
        L.blink = 0; L.nextBlink = 2; L.hopT = 0;
        if (G) placeLumi(true);
        return L;
    }
    function hat(L, id) {
        const H = L.hat, m = o => phys(o), ad = (g, mt, o) => { const x = mesh(g, mt, o); H.add(x); return x; };
        if (id === 'party') { H.rotation.z = -.22; H.position.x = .08; const s = TX.stripes('#ec4899', '#facc15', 8); ad(GEO.cone, m({ map: s, roughness: .4, clearcoat: .6 }), { p: [0, .32, 0], s: [.28, .62, .28] }); L.tassel = ad(GEO.sph, m({ color: 0x38bdf8, roughness: .8, sheen: 1 }), { p: [0, .66, 0], s: .1 }); }
        else if (id === 'bow') { H.position.set(.38, -.08, .32); H.rotation.set(0, .3, -.35); const pk = m({ color: 0xec4899, roughness: .35, clearcoat: .8 });[-1, 1].forEach(s => ad(GEO.sph, pk, { p: [s * .17, 0, 0], s: [.17, .12, .07] })); L.tassel = ad(GEO.sph, m({ color: 0xf472b6, roughness: .3, clearcoat: 1 }), { p: [0, 0, .03], s: .07 }); }
        else if (id === 'flower') { H.position.set(-.36, -.1, .36); H.rotation.set(-.35, -.3, .2); L.tassel = H; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ad(GEO.sph, m({ color: i % 2 ? 0xf9a8d4 : 0xf472b6, roughness: .5, sheen: .6 }), { p: [Math.cos(a) * .13, Math.sin(a) * .13, 0], s: [.09, .09, .045] }); } ad(GEO.sph, m({ color: 0xfacc15, roughness: .5 }), { p: [0, 0, .03], s: [.075, .075, .05] }); }
        else if (id === 'crown') { H.rotation.z = -.08; const g = std({ color: 0xf6c445, metalness: 1, roughness: .2 }); ad(new T.CylinderGeometry(.3, .3, .2, 24, 1, true), new T.MeshStandardMaterial({ color: 0xf6c445, metalness: 1, roughness: .2, side: T.DoubleSide }), { p: [0, .06, 0] }).userData.own = 1; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ad(GEO.cone, g, { p: [Math.cos(a) * .27, .24, Math.sin(a) * .27], s: [.07, .2, .07] }); } L.tassel = ad(GEO.sph, m({ color: 0xdc2626, roughness: .05, clearcoat: 1 }), { p: [0, .08, .31], s: [.05, .05, .035] }); }
        else if (id === 'wizard') { H.rotation.z = -.16; const iv = m({ color: 0x4338ca, roughness: .6, sheen: .5 }); ad(GEO.cyl, m({ color: 0x312e81, roughness: .6 }), { s: [.62, .04, .62] }); ad(GEO.cone, iv, { p: [0, .48, 0], s: [.34, .95, .34] }); L.tassel = ad(new T.IcosahedronGeometry(.08, 0), std({ color: 0xfde047, metalness: 1, roughness: .2, emissive: 0xfde047, emissiveIntensity: .5 }), { p: [.1, .42, .24] }); }
        else { const nv = m({ color: 0x1e1b4b, roughness: .85, sheen: .4 }); ad(GEO.cyl, nv, { p: [0, .06, 0], s: [.34, .16, .34] }); ad(RB(.88, .05, .88, .02), nv, { p: [0, .16, 0], r: [0, .78, 0] }).userData.own = 1; ad(GEO.sph, m({ color: 0xfacc15, roughness: .5 }), { p: [0, .2, 0], s: [.05, .03, .05] }); L.tassel = new T.Group(); L.tassel.position.set(.42, .18, .18); H.add(L.tassel); const ts = mesh(GEO.cyl, m({ color: 0xfacc15, roughness: .7, sheen: 1 }), { p: [0, -.16, 0], s: [.025, .32, .025] }); L.tassel.add(ts); }
    }
    function lumiPos() {
        if (S.mode === 'menu' || S.mode === 'panel') return { x: G.lumi.x + .2, y: G.lumi.y, z: G.lumi.z + .3, s: G.lumi.s * 1.15 };
        return { x: G.lumi.x, y: G.lumi.y, z: G.lumi.z, s: G.lumi.s };
    }
    const PK = ['x', 'y', 'z', 's'], SPK = ['fl0', 'fl1', 'tilt', 'brow', 'hop', 'sq'];
    function placeLumi(instant) { const p = lumiPos(); if (!LU.pos) LU.pos = { x: G3.spring(p.x, 'gentle'), y: G3.spring(p.y, 'gentle'), z: G3.spring(p.z, 'gentle'), s: G3.spring(p.s, 'gentle') }; for (const k of PK) instant ? LU.pos[k].set(p[k]) : LU.pos[k].to(p[k]); }
    function lumiFrame(dt, t) {
        const L = LU; if (!L) return; const P = L.pos;
        for (const k of PK) P[k].step(dt);
        L.root.position.set(P.x.x, P.y.x, P.z.x); L.root.scale.setScalar(P.s.x);
        if (S.moodT > 0) S.moodT -= dt; else if (S.mood) S.mood = '';
        const menu = S.mode === 'menu' || S.mode === 'panel', m = S.mood;
        /* targets per pose */
        let f0 = .18, f1 = .18, tilt = 0, brow = 0;
        if (m === 'cheer') { f0 = 2.3 + Math.sin(t * 16) * .35; f1 = 2.3 + Math.sin(t * 16 + 1) * .35; L.hopT -= dt; if (L.hopT <= 0) { L.hopT = .51; L.sqT = .09; } }
        else if (m === 'oops') { f0 = 1.5 + Math.sin(t * 20) * .12; f1 = 1.5 + Math.sin(t * 20 + 1) * .12; tilt = .1; brow = 1; }
        else if (S.talk && !menu) { f1 = 1.25 + Math.sin(t * 5) * .08; }
        else if (menu && Math.sin(t * .7) > .55) { f1 = 2.5 + Math.sin(t * 9) * .45; }
        if (S.talk) { f0 += Math.sin(t * 7) * .12; f1 += Math.sin(t * 7 + 2) * .12; }
        /* squash 90 ms, then the hop */
        if (L.sqT > 0) { L.sqT -= dt; L.sp.sq.to(.8); if (L.sqT <= 0) { L.sp.hop.v += 6; L.sp.sq.v += 2; } } else L.sp.sq.to(1);
        L.sp.fl0.to(f0); L.sp.fl1.to(f1); L.sp.tilt.to(tilt); L.sp.brow.to(brow); L.sp.hop.to(0);
        L.body.rotation.z = m === 'oops' ? Math.sin(t * 3) * .03 + .22 : L.body.rotation.z * .9;
        for (const k of SPK) L.sp[k].step(dt);
        L.fl[0].rotation.z = -L.sp.fl0.x; L.fl[1].rotation.z = L.sp.fl1.x;
        const breathe = G3.REDUCED ? 0 : Math.sin(t * 2.4) * .022, sq = L.sp.sq.x + breathe + (S.talk ? Math.abs(Math.sin(t * 15)) * .02 : 0);
        L.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); L.body.position.y = Math.max(0, L.sp.hop.x * .25); L.body.rotation.x = L.sp.tilt.x;
        /* look at the target balloon (or the camera) */
        let lx = 0, ly = 0, tb = null; if (S.mode === 'play' && S.L && S.L.mode !== 'sky' && (S.hintT > 6 || S.wand)) for (const b of S.balloons) if (b.spec.ok && b.st === 'idle') { tb = b; break; }
        if (tb) { lx = clamp((tb.g.position.x - L.root.position.x) / 6, -1, 1); ly = clamp((tb.g.position.y - L.root.position.y - 1.6) / 5, -1, 1); }
        else if (!menu) { lx = .35; ly = .1; }
        L.sp.yaw.to(menu ? Math.sin(t * .5) * .18 : .35 + lx * .2); L.sp.yaw.step(dt); L.root.rotation.y = L.sp.yaw.x;
        L.pup.forEach(p => { p.position.x = lx * .045; p.position.y = -.01 + ly * .05 - (m === 'oops' ? .04 : 0); });
        L.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = Math.PI / 2 + s * (.1 - L.sp.brow.x * .45); b.position.y = 1.5 + (m === 'cheer' ? .04 : 0) - L.sp.brow.x * .03; });
        /* blink */
        L.nextBlink -= dt; if (L.nextBlink <= 0) { L.blink = .16; L.nextBlink = 2 + Math.random() * 3; }
        let eyS = 1; if (L.blink > 0) { L.blink -= dt; eyS = .12 + Math.abs(L.blink / .08 - 1) * .88; } if (m === 'cheer') eyS *= .8; L.eyes.scale.y = eyS;
        /* talk: beak opens and closes with the voice */
        L.jaw.rotation.x = S.talk ? .12 + Math.abs(Math.sin(t * 13)) * .42 : (m === 'cheer' ? .35 : 0);
        if (L.tassel) L.tassel.rotation.z = Math.sin(t * 3) * .25;
        if (L.hatT != null) { L.hatT += dt; const k = L.hatT / .9; if (k >= 1) { L.hatT = null; L.hat.position.set(0, 1.72, 0); L.hat.rotation.set(0, 0, 0); } else { L.hat.position.set(Math.sin(k * Math.PI) * .25, 1.72 + Math.sin(k * Math.PI) * 1.6, 0); L.hat.rotation.set(0, 0, -k * TAU); } }
        L.blob.scale.set(.75 * (1 - L.body.position.y * .3), .6 * (1 - L.body.position.y * .3), 1);
    }

    /* ================= balloons ================= */
    const BS = .95, SEG = 5, SEGL = .16;
    /* colour-blind aid: every colour also has its own printed pattern */
    const PAT = { red: 'dots', blue: 'stripes', green: 'waves', yellow: 'stars', orange: 'checks', purple: 'hearts', pink: 'rings', brown: 'zigzag', white: 'dots' };
    function drawPat(x, k, w, ink) {
        x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = w * .07; x.lineCap = 'round'; const u = w / 4;
        const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
        const heart = (cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy + r * .9); x.bezierCurveTo(cx - r * 1.5, cy - r * .1, cx - r * .6, cy - r * 1.2, cx, cy - r * .4); x.bezierCurveTo(cx + r * .6, cy - r * 1.2, cx + r * 1.5, cy - r * .1, cx, cy + r * .9); x.fill(); };
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
            const cx = (i + .5) * u + (j % 2 ? u / 2 : 0), cy = (j + .5) * u;
            if (k === 'dots') { x.beginPath(); x.arc(cx % w, cy, u * .2, 0, TAU); x.fill(); }
            else if (k === 'stars') star(cx % w, cy, u * .28);
            else if (k === 'hearts') heart(cx % w, cy, u * .24);
            else if (k === 'rings') { x.beginPath(); x.arc(cx % w, cy, u * .22, 0, TAU); x.stroke(); }
            else if (k === 'checks' && (i + j) % 2) x.fillRect(i * u, j * u, u, u);
        }
        if (k === 'stripes') for (let i = 0; i < 4; i++) x.fillRect(0, i * u + u * .3, w, u * .36);
        if (k === 'waves' || k === 'zigzag') for (let j = 0; j < 4; j++) { x.beginPath(); for (let i = 0; i <= 16; i++) { const px = i / 16 * w, py = (j + .5) * u + (k === 'waves' ? Math.sin(i / 16 * TAU * 2) * u * .18 : (i % 2 ? 1 : -1) * u * .15); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    }
    function patTex(k) { const t = tex('pat:' + k, 128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); drawPat(x, k, w, 'rgba(20,16,50,.34)'); }, { rep: true }); t.repeat.set(5, 2.5); return t; }
    const PATCSS = {};
    function patCss(cname) {
        const k = PAT[cname]; if (!k || !data().pat) return '';
        if (!PATCSS[k]) { const c = D.createElement('canvas'); c.width = c.height = 64; drawPat(c.getContext('2d'), k, 64, cname === 'white' ? 'rgba(20,16,50,.45)' : 'rgba(255,255,255,.6)'); PATCSS[k] = c.toDataURL(); }
        return `;background-image:url(${PATCSS[k]});background-size:18px 18px`;
    }
    function balloonMat(col, gold) { return phys(gold ? { color: 0xffd23f, metalness: .75, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, emissive: 0xffb300, emissiveIntensity: .25 } : { color: col, roughness: .38, clearcoat: 1, clearcoatRoughness: .1, sheen: .5, sheenColor: new T.Color(col).lerp(new T.Color(0xffffff), .5), sheenRoughness: .35, emissive: col, emissiveIntensity: .06 }); }
    function makeBalloon(spec, slot, i, pos, bs) {
        const g = new T.Group(), gold = spec.topic === 'gold', sl = pos || G.slots[slot] || [0, 5, .78];
        g.position.set(sl[0], sl[1], sl[2]); g.scale.setScalar(.001);
        const mat = balloonMat(spec.col, gold), shell = mesh(GEO.balloon, mat); g.add(shell);
        if (!gold && spec.topic !== 'storm' && spec.topic !== 'plain' && data().pat && PAT[spec.cname]) mat.map = patTex(PAT[spec.cname]);
        let lab = null;
        if (spec.item || gold || spec.topic === 'storm') { lab = mesh(GEO.label, new T.MeshBasicMaterial({ map: labelTex(spec.item, spec.topic), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: S.world === 2 ? 0xe8e4f4 : 0xffffff }), { cast: false }); g.add(lab); }
        if (spec.topic === 'storm') {
            /* a spiky storm cloud silhouette: easy to tell apart without colour */
            if (!GEO.spikes) { const parts = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, cg = new T.ConeGeometry(.16, .42, 6); cg.translate(0, .2, 0); cg.rotateZ(-a + Math.PI / 2); cg.translate(Math.cos(a) * .9, .1 + Math.sin(a) * 1.0, 0); parts.push(cg); } GEO.spikes = T.mergeGeometries(parts); }
            g.add(mesh(GEO.spikes, std({ color: 0x2e3340, roughness: .5, metalness: .2 })));
        }
        st.scene.add(g);
        const b = { g, shell, mat, lab, spec, slot, base: sl.slice(), ph: rnd(0, TAU), st: 'in', delay: i * .07, s: G3.spring(0, 'bouncy'), wob: 0, wobV: 0, hint: 0, vy: 0, x0: sl[0], str: new Float32Array((SEG + 1) * 3), strP: new Float32Array((SEG + 1) * 3), bs: bs || BS, sc: (bs || BS) / BS };
        initString(b); return b;
    }
    function knot(b, out) { const s = b.g.scale.x; out.set(Math.sin(b.g.rotation.z) * 1.3 * s + b.g.position.x, b.g.position.y - Math.cos(b.g.rotation.z) * 1.3 * s, b.g.position.z); return out; }
    const _v = new (function () { this.x = 0; this.y = 0; this.z = 0; this.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; }; })();
    function initString(b) { knot(b, _v); for (let i = 0; i <= SEG; i++) { b.str[i * 3] = b.strP[i * 3] = _v.x; b.str[i * 3 + 1] = b.strP[i * 3 + 1] = _v.y - i * SEGL; b.str[i * 3 + 2] = b.strP[i * 3 + 2] = _v.z - i * .02; } }
    function stepString(b, dt, t) {
        const p = b.str, q = b.strP; knot(b, _v); p[0] = q[0] = _v.x; p[1] = q[1] = _v.y; p[2] = q[2] = _v.z;
        const dd = dt * dt, wind = Math.sin(t * 1.3 + b.ph) * .6, rise = b.st === 'rise' || b.st === 'away';
        for (let i = 1; i <= SEG; i++) {
            const k = i * 3; for (let a = 0; a < 3; a++) { const cur = p[k + a], vel = (cur - q[k + a]) * .94; q[k + a] = cur; p[k + a] = cur + vel + (a === 1 ? -6 : a === 0 ? wind : (rise ? 0 : -1.2)) * dd; }
            if (!rise && p[k + 2] < .2) p[k + 2] = .2;
        }
        for (let it = 0; it < 3; it++) for (let i = 1; i <= SEG; i++) { const a = (i - 1) * 3, c = i * 3, dx = p[c] - p[a], dy = p[c + 1] - p[a + 1], dz = p[c + 2] - p[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (l - SEGL * b.sc) / l; if (i > 1) { p[a] += dx * f * .5; p[a + 1] += dy * f * .5; p[a + 2] += dz * f * .5; p[c] -= dx * f * .5; p[c + 1] -= dy * f * .5; p[c + 2] -= dz * f * .5; } else { p[c] -= dx * f; p[c + 1] -= dy * f; p[c + 2] -= dz * f; } }
    }
    /* all strings: one instanced mesh of thin segments */
    const STR = { im: null, m4: null, q: null, a: null, d: null, s: null, up: null, max: 40 * SEG };
    function buildStrings() {
        STR.im = new T.InstancedMesh(GEO.str, std({ color: 0xf3efe6, roughness: .6 }), STR.max); STR.im.count = 0; STR.im.frustumCulled = false; STR.im.castShadow = false; st.scene.add(STR.im);
        STR.m4 = new T.Matrix4(); STR.q = new T.Quaternion(); STR.a = new T.Vector3(); STR.d = new T.Vector3(); STR.s = new T.Vector3(); STR.up = new T.Vector3(0, 1, 0);
    }
    function drawStrings() {
        let k = 0; const { m4, q, a, d, s, up } = STR;
        for (const b of S.balloons) { if (b.st === 'pop' || b.g.scale.x < .05) continue; const p = b.str; for (let i = 0; i < SEG && k < STR.max; i++) { const j = i * 3; a.set(p[j + 3], p[j + 4], p[j + 5]); d.set(p[j] - a.x, p[j + 1] - a.y, p[j + 2] - a.z); const l = d.length(); if (l < 1e-5) continue; d.divideScalar(l); q.setFromUnitVectors(up, d); s.set(b.g.scale.x / BS, l, b.g.scale.x / BS); m4.compose(a, q, s); STR.im.setMatrixAt(k++, m4); } }
        for (const l of S.loose) { const p = l.str, sz = l.s / BS * Math.min(1, l.life * 2); for (let i = 0; i < SEG && k < STR.max; i++) { const j = i * 3; a.set(p[j + 3], p[j + 4], p[j + 5]); d.set(p[j] - a.x, p[j + 1] - a.y, p[j + 2] - a.z); const ln = d.length(); if (ln < 1e-5) continue; d.divideScalar(ln); q.setFromUnitVectors(up, d); s.set(sz, ln, sz); m4.compose(a, q, s); STR.im.setMatrixAt(k++, m4); } }
        STR.im.count = k; STR.im.instanceMatrix.needsUpdate = true;
    }
    function removeBalloon(b) { st.scene.remove(b.g); b.g.traverse(o => { if (o.material && !o.material.userData.keep) o.material.dispose(); }); }
    function clearBoard() { S.balloons.forEach(removeBalloon); S.balloons = []; S.darts.forEach(d => { st.scene.remove(d.g); if (d.tr) st.scene.remove(d.tr); }); S.darts = []; S.loose = []; FXP.forEach(f => f.life = 0); }
    function fillBoard(task) {
        const L = taskLayout(task.specs.length, task.lay);
        S.balloons.forEach(b => { if (b.st !== 'pop' && b.st !== 'swell') { b.st = 'away'; b.t = 0; b.vy = rnd(2.5, 3.5); } });
        task.specs.forEach((sp, i) => S.balloons.push(makeBalloon(sp, L.idx[i % L.idx.length], i, L.pos[i % L.pos.length], L.bs)));
    }
    /* spread n balloons over the whole board: the fewer there are, the bigger they get; never behind Lumi */
    function taskLayout(n, o) {
        o = o || {};
        const iw = G.bw - .8, top = G.wallTop - .45, bot = Math.max(G.wallBot + .05, o.minY || 0), ih = top - bot, lu = G.lumi; let best = null;
        const blocked = (x, y, f, ign) => !ign && !o.menu && x - f * .85 < lu.x + lu.w * .45 && y - f * .7 < lu.y + lu.h;
        const cellsOf = (c, r, f, ign) => { const cw = iw / c, ch = ih / r, out = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const x = -iw / 2 + cw * (i + .5), y = top - ch * (j + .5) + .3 * f * BS; if (!blocked(x, y, f, ign)) out.push([x, y, i, j]); } return out; };
        for (let r = 1; r <= G.rows; r++) for (let c = 1; c <= G.cols + 1; c++) {
            const f = Math.min(1.3, iw / c / 2.3, ih / r / 2.62), cells = cellsOf(c, r, f);
            if (cells.length < n || cells.length - n >= Math.max(c, r) + 1) continue;
            const sc = f * 100 - (cells.length - n) * 4;
            if (!best || sc > best.sc) best = { c, r, f, sc, cells };
        }
        if (!best) { const f = Math.min(1, iw / G.cols / 2.3, ih / G.rows / 2.62); let cells = cellsOf(G.cols, G.rows, f); if (cells.length < n) cells = cellsOf(G.cols, G.rows, f, 1); best = { c: G.cols, r: G.rows, f, cells }; }
        const f = best.f, use = shuffle(best.cells).slice(0, n), pos = [], idx = [];
        /* a little jitter keeps it hand-made */
        use.forEach(([x, y, i, j]) => { pos.push([x + rnd(-.1, .1) * f, y + rnd(-.07, .07), .78]); idx.push(Math.min(G.slots.length - 1, j * G.cols + i)); });
        while (pos.length < n) { const k = pos.length % use.length; pos.push(pos[k].slice()); idx.push(idx[k]); }
        return { pos, idx, bs: BS * f };
    }

    /* ================= pop shards (instanced latex pieces) ================= */
    const SH = { im: null, P: [], max: 140, i: 0 };
    function buildShards() {
        SH.im = new T.InstancedMesh(GEO.shard, phys({ side: T.DoubleSide, roughness: .35, clearcoat: 1, clearcoatRoughness: .15, color: 0xffffff }), SH.max); SH.im.frustumCulled = false; SH.im.castShadow = false;
        const c = new T.Color(1, 1, 1), z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < SH.max; i++) { SH.im.setMatrixAt(i, z); SH.im.setColorAt(i, c); SH.P.push({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, wx: 0, wy: 0, s: 1 }); } st.scene.add(SH.im);
        SH.m4 = new T.Matrix4(); SH.q = new T.Quaternion(); SH.e = new T.Euler(); SH.v = new T.Vector3(); SH.sv = new T.Vector3(); SH.c = new T.Color();
    }
    function burst(b) {
        const n = 14, o = b.g.position, r = b.g.scale.x;
        SH.c.copy(b.mat.color);
        for (let k = 0; k < n; k++) { const p = SH.P[SH.i], a = k / n * TAU + rnd(-.3, .3), up = rnd(-.8, 1); p.life = 1; p.x = o.x + Math.cos(a) * r * .5; p.y = o.y + up * r * .5; p.z = o.z + Math.sin(a) * r * .3; p.vx = Math.cos(a) * rnd(3, 7); p.vy = up * 5 + 3; p.vz = Math.sin(a) * rnd(1, 3) + 2; p.rx = rnd(0, TAU); p.ry = rnd(0, TAU); p.wx = rnd(-12, 12); p.wy = rnd(-12, 12); p.s = rnd(1.5, 2.7) * r; SH.im.setColorAt(SH.i, SH.c); SH.i = (SH.i + 1) % SH.max; }
        SH.im.instanceColor.needsUpdate = true;
    }
    /* big paper confetti for the level-end cannons (one instanced mesh, reused) */
    const CF = { im: null, P: [], max: 0 };
    function cannon(x, y, z, dir, n) {
        if (G3.REDUCED || !st) return;
        if (!CF.im) {
            CF.max = st.tier === 'low' ? 60 : 160; const g = new T.PlaneGeometry(.2, .32); g.userData.own = 1;
            CF.im = new T.InstancedMesh(g, std({ side: T.DoubleSide, roughness: .55, color: 0xffffff }), CF.max); CF.im.frustumCulled = false; CF.im.castShadow = false; st.scene.add(CF.im);
            const z0 = new T.Matrix4().makeScale(0, 0, 0), cs = ['#E5484D', '#FFC53D', '#2EC4B6', '#ffffff', '#ff5d8f', '#7a5cff'].map(c => new T.Color(c));
            for (let i = 0; i < CF.max; i++) { CF.im.setMatrixAt(i, z0); CF.im.setColorAt(i, cs[i % cs.length]); CF.P.push({ life: 0 }); } CF.i = 0;
        }
        n = Math.min(n, CF.max);
        for (let k = 0; k < n; k++) { const p = CF.P[CF.i]; CF.i = (CF.i + 1) % CF.max; const a = rnd(-.5, .5); Object.assign(p, { life: 1, x, y, z, vx: dir * rnd(2, 7) + a, vy: rnd(6, 11), vz: rnd(1, 4), rx: rnd(0, TAU), ry: rnd(0, TAU), w: rnd(4, 10) }); }
    }
    function cannonFrame(dt) {
        if (!CF.im) return; let any = false;
        for (let i = 0; i < CF.max; i++) { const p = CF.P[i]; if (p.life <= 0) continue; any = true; p.life -= dt / 3; p.vy -= 9 * dt; if (p.vy < -1.6) p.vy = -1.6 + Math.sin(p.rx) * .3; p.vx *= .98; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.w * dt; p.ry += p.w * .7 * dt;
            const sc = p.life > 0 ? Math.min(1, p.life * 4) : 0; SH.e.set(p.rx, p.ry, 0); SH.q.setFromEuler(SH.e); SH.v.set(p.x, p.y, p.z); SH.sv.set(sc, sc, sc); SH.m4.compose(SH.v, SH.q, SH.sv); CF.im.setMatrixAt(i, SH.m4); }
        if (any) CF.im.instanceMatrix.needsUpdate = true;
    }
    function shardsFrame(dt) {
        let any = false;
        for (let i = 0; i < SH.max; i++) {
            const p = SH.P[i]; if (p.life <= 0) continue; any = true; p.life -= dt / 1.1;
            p.vy -= 9 * dt; p.vx *= .97; p.vz *= .97; if (p.vy < -3) p.vy = -3; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.ry += p.wy * dt;
            const s = p.life > 0 ? p.s * Math.min(1, p.life * 3) : 0; SH.e.set(p.rx, p.ry, 0); SH.q.setFromEuler(SH.e); SH.v.set(p.x, p.y, p.z); SH.sv.set(s, s, s); SH.m4.compose(SH.v, SH.q, SH.sv); SH.im.setMatrixAt(i, SH.m4);
        }
        if (any) SH.im.instanceMatrix.needsUpdate = true;
    }

    /* ================= darts ================= */
    const DM = {};
    function dartMesh(i) {
        if (!DM.metal) {
            DM.metal = std({ color: 0xd9dde3, metalness: 1, roughness: .26 }); DM.barrel = std({ color: 0x3b4252, metalness: .9, roughness: .34 });
            DM.fin = [0xe63946, 0xffd23f, 0x2ec4b6, 0x6a4c93].map(c => std({ color: c, roughness: .45, side: T.DoubleSide, emissive: c, emissiveIntensity: .25 }));
            DM.white = std({ color: 0xffffff, roughness: .5, side: T.DoubleSide });
            DM.trail = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
            [DM.metal, DM.barrel, DM.white, DM.trail].concat(DM.fin).forEach(m => m.userData.keep = 1);
            /* two-tone flights: a big coloured fin with a white tip band */
            const f1 = new T.BoxGeometry(.3, .36, .01); f1.translate(.16, -.33, 0); GEO.fin1 = T.mergeGeometries([f1, f1.clone().rotateY(TAU / 3), f1.clone().rotateY(-TAU / 3)]);
            const f2 = new T.BoxGeometry(.3, .08, .012); f2.translate(.16, -.53, 0); GEO.fin2 = T.mergeGeometries([f2, f2.clone().rotateY(TAU / 3), f2.clone().rotateY(-TAU / 3)]);
        }
        const g = new T.Group(); g.add(mesh(GEO.shaft, DM.metal)); g.add(mesh(GEO.barrel, DM.barrel)); g.add(mesh(GEO.tip, DM.metal)); g.add(mesh(GEO.fin1, DM.fin[i % 4])); g.add(mesh(GEO.fin2, DM.white)); return g;
    }
    const DV = { a: null };
    const DSZ = 2.2;
    function throwDart(b) {
        if (!DV.a) { DV.a = new T.Vector3(); DV.b = new T.Vector3(); DV.up = new T.Vector3(0, 1, 0); }
        /* launch point: bottom centre of the screen, in front of the counter, so the child sees the throw start */
        const g = dartMesh((Math.random() * 4) | 0), c = G.cam, z0 = Math.min(c.d - 5, 7.5), hh = (c.d - z0) * c.t;
        const from = [CAM.tg.x + rnd(-.25, .25) * hh * .3, CAM.tg.y - hh * .72, z0], to = [b.g.position.x, b.g.position.y + .1 * b.sc, b.g.position.z + .95 * b.sc];
        g.position.set(from[0], from[1], from[2]); g.scale.setScalar(.001); st.scene.add(g); const dist = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
        const tr = mesh(GEO.str, DM.trail, { cast: false }); tr.visible = false; st.scene.add(tr);
        DV.b.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); g.quaternion.setFromUnitVectors(DV.up, DV.b);
        S.darts.push({ g, tr, from, to, b, t: 0, T: G3.REDUCED ? .2 : .26, st: 'wind', arc: dist * .06 }); SFX.swish(); G3.buzz(6);
    }
    function dartPos(d, k, out) { out.set(lerp(d.from[0], d.to[0], k), lerp(d.from[1], d.to[1], k) + Math.sin(k * Math.PI) * d.arc, lerp(d.from[2], d.to[2], k)); return out; }
    function killDart(i) { const d = S.darts[i]; st.scene.remove(d.g); if (d.tr) st.scene.remove(d.tr); S.darts.splice(i, 1); }
    function dartsFrame(dt) {
        for (let i = S.darts.length - 1; i >= 0; i--) {
            const d = S.darts[i];
            if (d.st === 'wind') {
                /* 140 ms wind-up: pops in big and pulls back */
                d.t += dt; const k = Math.min(1, d.t / .14), e = Math.sin(k * Math.PI / 2);
                d.g.scale.setScalar(DSZ * (.4 + .6 * e)); d.g.position.set(d.from[0], d.from[1] - .35 * e, d.from[2] + .5 * e);
                if (k >= 1) { d.st = 'fly'; d.t = 0; d.from[1] -= .35; d.from[2] += .5; }
            } else if (d.st === 'fly') {
                d.t += dt; const k = Math.min(1, d.t / d.T), ke = k * k * (3 - 2 * k) * .35 + k * .65; dartPos(d, ke, DV.a); dartPos(d, Math.min(1.02, ke + .03), DV.b); d.g.position.copy(DV.a); DV.b.sub(DV.a).normalize(); d.g.quaternion.setFromUnitVectors(DV.up, DV.b);
                d.g.scale.setScalar(DSZ * (1 - k * .25));
                /* speed trail: a glowing streak from where the dart was */
                const kb = Math.max(0, ke - .16); dartPos(d, kb, DV.b); const len = DV.a.distanceTo(DV.b);
                if (len > .05) { d.tr.visible = true; d.tr.position.copy(DV.b); DV.b.subVectors(DV.a, DV.b).normalize(); d.tr.quaternion.setFromUnitVectors(DV.up, DV.b); d.tr.scale.set(3.2, len, 3.2); }
                if (k >= 1) {
                    d.tr.visible = false; const ok = judge(d.b);
                    if (ok) { d.st = 'stick'; d.t = 0; d.z0 = d.g.position.z; d.y0 = d.g.position.y; }
                    else { d.st = 'drop'; d.t = 0; d.v = [rnd(-1.2, 1.2), 4.5, 8.5]; d.w = rnd(-10, 10); SFX.thunk(); }
                }
            } else if (d.st === 'stick') {
                d.t += dt; const k = Math.min(1, d.t / .07); d.g.position.z = lerp(d.z0, .3, k); if (k >= 1) { d.st = 'stuck'; d.t = 0; SFX.thunk(); }
            } else if (d.st === 'stuck') {
                d.t += dt; const w = Math.exp(-d.t * 7) * Math.sin(d.t * 50) * .08; d.g.rotation.z += w * dt * 30;
                /* fade out after a second so the wall stays readable */
                if (d.t > 1) { const k = Math.min(1, (d.t - 1) / .3); d.g.scale.setScalar(DSZ * .75 * (1 - k)); if (k >= 1) killDart(i); }
            } else if (d.st === 'drop') {
                /* wrong balloon: the dart bounces off, back toward the child, big and clear */
                d.t += dt; d.v[1] -= 16 * dt; d.g.position.x += d.v[0] * dt; d.g.position.y += d.v[1] * dt; d.g.position.z += d.v[2] * dt; d.g.rotation.x += d.w * dt; d.g.rotation.z += d.w * .4 * dt;
                d.g.scale.setScalar(DSZ * (.75 + Math.min(1, d.t / .3) * .75)); if (d.t > .9) killDart(i);
            }
        }
    }

    /* ================= tasks (same rules as the old game) ================= */
    const itemsOf = t => T1[t].items;
    function pickTopic(L, mode) {
        let t = L.topic === 'mix' ? pick(['animals', 'food', 'things', 'numbers', 'shapes', 'letters', 'body', 'colors']) : L.topic;
        if (mode === 'all') t = 'colors';
        if (mode === 'combo' && ['numbers', 'letters', 'colors', 'shapes', 'body'].indexOf(t) >= 0) t = pick(['animals', 'food', 'things']);
        if (mode === 'count' && t === 'colors') t = 'animals';
        return t;
    }
    const descItem = (it, t) => t === 'colors' ? it[0] : t === 'numbers' ? 'number ' + it[0] : t === 'letters' ? 'the letter ' + it[0] : art(it[0]) + it[0];
    function iconOf(it, t) { return t === 'shapes' ? SHAPEIC[it[0]] || '' : t === 'letters' ? it[0] : it[1]; }
    const sw = (c, sm, cn) => `<i class="lb3-sw${sm ? ' sm' : ''}${c.toLowerCase() === '#f4f4f4' ? ' wh' : ''}" style="background-color:${c}${patCss(cn || (BC.find(q => q[1] === c) || [])[0] || (T1.colors.items.find(q => q[3] === c) || [])[0])}"></i>`;
    function makeTask() {
        const L = S.L, k = Math.min(G.slots.length, L.k + (L.loop ? 2 : 0)), mode = L.mode === 'mixed' ? pick(['one', 'one', 'combo', 'count', 'all']) : L.mode, topic = pickTopic(L, mode), items = itemsOf(topic);
        const rc = ex => pick(BC.filter(c => !ex || ex.indexOf(c[0]) < 0)), specs = []; let line, need = 1, icon = '';
        if (mode === 'one') {
            const pool = shuffle(items), tg = pool[0];
            if (topic === 'colors') { pool.slice(0, k).forEach((it, i) => specs.push({ col: it[3], cname: it[0], item: null, topic, ok: i === 0 })); line = `Pop the ${tg[0]} balloon!`; icon = sw(tg[3]); }
            else { pool.slice(0, k).forEach((it, i) => { const c = rc(); specs.push({ col: c[1], cname: c[0], item: it, topic, ok: i === 0 }); }); line = topic === 'numbers' ? `Pop number ${tg[0]}!` : topic === 'letters' ? `Pop the letter ${tg[0]}!` : `Pop the ${tg[0]}!`; icon = `<b>${esc(iconOf(tg, topic))}</b>`; }
        } else if (mode === 'all') {
            const c = rc(), m = Math.min(k - 2, 2 + (k >= 9 ? 1 : 0)), pics = k >= 12 ? shuffle(itemsOf('animals')) : null;
            for (let i = 0; i < k; i++) { const cc = i < m ? c : rc([c[0]]); specs.push({ col: cc[1], cname: cc[0], item: pics ? pics[i] : null, topic: pics ? 'animals' : 'colors', ok: i < m }); }
            need = m; line = `Pop all the ${c[0]} balloons!`; icon = sw(c[1]) + `<em class="lb3-x">×${m}</em>`;
        } else if (mode === 'count') {
            need = 2 + ((Math.random() * Math.min(4, k - 2)) | 0); const pool = shuffle(items);
            for (let i = 0; i < k; i++) { const c = rc(); specs.push({ col: c[1], cname: c[0], item: pool[i % pool.length], topic, ok: true }); }
            line = `Pop ${NUMW[need]} balloons!`; icon = `<b class="lb3-num">${need}</b>`;
        } else {
            const pool = shuffle(items), tg = pool[0], c = rc(), o1 = rc([c[0]]), o2 = rc([c[0], o1[0]]);
            specs.push({ col: c[1], cname: c[0], item: tg, topic, ok: true }, { col: o1[1], cname: o1[0], item: tg, topic }, { col: o2[1], cname: o2[0], item: tg, topic }, { col: c[1], cname: c[0], item: pool[1], topic }, { col: c[1], cname: c[0], item: pool[2], topic });
            for (let i = 5; i < k; i++) { const cc = rc(); specs.push({ col: cc[1], cname: cc[0], item: pool[3 + (i - 5) % (pool.length - 3)], topic }); }
            line = `Pop the ${c[0]} ${tg[0]}!`; icon = sw(c[1], 1) + `<b>${esc(iconOf(tg, topic))}</b>`;
        }
        return { mode, topic, line, icon, need, got: 0, specs: shuffle(specs.slice(0, k)) };
    }
    /* world position -> screen px */
    let PV = null;
    function scr(x, y, z) { PV.set(x, y, z).project(st.camera); return { x: (PV.x + 1) / 2 * st.w, y: (1 - PV.y) / 2 * st.h }; }
    /* ---- pop FX pool: shock ring + white flash, reused ---- */
    const FXP = [];
    function fxPool() {
        if (FXP.length) return; const rg = own0(new T.RingGeometry(.82, 1, st.tier === 'low' ? 24 : 40));
        for (let i = 0; i < 3; i++) {
            const rm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T.DoubleSide }), r = new T.Mesh(rg, rm); r.visible = false; r.frustumCulled = false; st.scene.add(r);
            const fm = new T.SpriteMaterial({ map: TX.glow(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), f = new T.Sprite(fm); f.visible = false; st.scene.add(f);
            FXP.push({ r, f, life: 0, s: 1 });
        }
    }
    function own0(g) { g.userData.own = 1; return g; }
    let fxI = 0;
    function popFx(b) {
        fxPool(); const f = FXP[fxI = (fxI + 1) % FXP.length], o = b.g.position; f.life = 1; f.s = b.bs; f.col = b.mat.color.clone().lerp(new T.Color(0xffffff), .45);
        f.r.position.set(o.x, o.y + .25 * b.bs, o.z + .4); f.f.position.set(o.x, o.y + .25 * b.bs, o.z + .6); f.r.material.color.copy(f.col); f.r.visible = f.f.visible = true;
    }
    function fxFrame(dt) {
        for (const f of FXP) {
            if (f.life <= 0) { if (f.r.visible) { f.r.visible = f.f.visible = false; } continue; }
            f.life -= dt / .42; const k = 1 - Math.max(0, f.life), e = 1 - Math.pow(1 - k, 3);
            f.r.scale.setScalar(f.s * (.5 + e * 2.3)); f.r.material.opacity = Math.max(0, f.life) * .9;
            const fk = Math.min(1, k * .42 / .1); f.f.material.opacity = Math.max(0, 1 - fk); f.f.scale.setScalar(f.s * (2.2 + fk * 2.4));
        }
    }
    /* ---- freed strings fall after a pop ---- */
    function looseString(b) { S.loose.push({ str: b.str, strP: b.strP, sc: b.sc, s: b.g.scale.x, life: 1.1 }); }
    function looseFrame(dt) {
        const dd = dt * dt;
        for (let j = S.loose.length - 1; j >= 0; j--) {
            const l = S.loose[j], p = l.str, q = l.strP; l.life -= dt; if (l.life <= 0) { S.loose.splice(j, 1); continue; }
            for (let i = 0; i <= SEG; i++) { const k = i * 3; for (let a = 0; a < 3; a++) { const cur = p[k + a], vel = (cur - q[k + a]) * .96; q[k + a] = cur; p[k + a] = cur + vel + (a === 1 ? -9 : 0) * dd; } }
            for (let it = 0; it < 2; it++) for (let i = 1; i <= SEG; i++) { const a = (i - 1) * 3, c = i * 3, dx = p[c] - p[a], dy = p[c + 1] - p[a + 1], dz = p[c + 2] - p[a + 2], ln = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (ln - SEGL * l.sc) / ln * .5; p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[c] -= dx * f; p[c + 1] -= dy * f; p[c + 2] -= dz * f; }
        }
    }
    /* ---- DOM juice: the picture jumps out of the balloon and flies to the progress pip; a big red cross on a miss ---- */
    function picOf(b) { const it = b.spec.item; if (b.spec.topic === 'gold') return '⭐'; if (it && it[1] && b.spec.topic !== 'colors' && b.spec.topic !== 'numbers' && b.spec.topic !== 'letters' && b.spec.topic !== 'shapes') return it[1]; if (it && (b.spec.topic === 'numbers' || b.spec.topic === 'letters')) return it[0]; return ''; }
    function jumpOut(b, p) {
        if (!root || !ui) return; const pic = picOf(b), el = G3.ui.el('div', 'lb3-jump', pic ? esc(pic) : `<i style="background:${b.spec.col}"></i>`); el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; root.appendChild(el);
        const pip = ui.scr.querySelector('.lb3-dots i.cur') || ui.scr.querySelector('.lb3-bub .ic') || ui.scr.querySelector('.lb3-rush .gd'), rb = root.getBoundingClientRect();
        let tx = 0, ty = -120; if (pip) { const r = pip.getBoundingClientRect(); tx = r.left + r.width / 2 - rb.left - p.x; ty = r.top + r.height / 2 - rb.top - p.y; }
        if (G3.REDUCED || !el.animate) { setTimeout(() => el.remove(), 700); return; }
        el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-80%) scale(2.1)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-80%) scale(2)', opacity: 1, offset: .62 }, { transform: `translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(.5)`, opacity: .9 }], { duration: 950, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).onfinish = () => { el.remove(); const d = ui && ui.scr.querySelector('.lb3-dots'); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } };
    }
    function crossBadge(p) {
        if (!root) return; const el = G3.ui.el('div', 'lb3-xb', '<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="#FF3B4E" stroke="#fff" stroke-width="5"/><path d="M24 24 48 48M48 24 24 48" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>');
        el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; root.appendChild(el); setTimeout(() => el.remove(), 640);
    }
    function streakBadge() {
        if (!root || S.streak < 2) return; const el = G3.ui.el('div', 'lb3-streak', `<b>${S.streak >= 5 ? 'Amazing!' : S.streak >= 3 ? 'Super!' : 'Great!'}</b><span>${'★'.repeat(Math.min(5, S.streak))}</span>`); root.appendChild(el); setTimeout(() => el.remove(), 1300);
    }
    function judge(b) {
        if (b.st !== 'idle' && b.st !== 'in') return false; const Tk = S.task; if (!Tk || S.mode !== 'play') return false;
        const p = scr(b.g.position.x, b.g.position.y, b.g.position.z), ok = !!b.spec.ok && Tk.got < Tk.need;
        if (ok) {
            const first = !Tk.missed; S.streak = first ? (S.streak || 0) + 1 : 0;
            pop(b); Tk.got++; S.hintT = 0; const d = data(); d.coins += 1; S.earn += 1;
            if (Tk.mode === 'count') say(cap(NUMW[Tk.got]) + '!');
            else if (Tk.mode === 'all') say(Tk.got >= Tk.need ? pick(PRAISE) + ' All the ' + b.spec.cname + ' balloons!' : cap(b.spec.cname) + '!');
            else say([pick(PRAISE), cap(Tk.topic === 'colors' ? b.spec.cname : Tk.mode === 'combo' ? 'the ' + b.spec.cname + ' ' + b.spec.item[0] : descItem(b.spec.item, Tk.topic).replace(/^an? /, 'the ')) + '!']);
            S.mood = 'cheer'; S.moodT = 1.2; jumpOut(b, p);
            G3.ui.float(root, p.x + 40, p.y + 10, '+1', '#ffd23f');
            hudTask(); bub('ok'); G3.buzz(14); if (S.streak >= 2) { streakBadge(); SFX.chime(1 + Math.min(6, S.streak) * .06); }
            if (Tk.got >= Tk.need) { S.busy = true; later(() => { if (S.mode === 'play' && S.task === Tk) nextTask(); }, 1500); }
            return true;
        }
        Tk.missed = 1; S.streak = 0;
        b.wrongT = 0; b.wobV += 4; S.miss++; SFX.squeak(); S.mood = 'oops'; S.moodT = 1.1; bub('no'); G3.buzz([10, 40, 10]); st.shake(.12);
        crossBadge(p);
        /* half a second later the right balloon glows and bobs once */
        later(() => { if (S.task === Tk) S.balloons.forEach(x => { if (x.spec.ok && (x.st === 'idle' || x.st === 'in')) x.cue = 1; }); }, 500);
        const that = Tk.mode === 'combo' || (Tk.mode === 'all' && b.spec.item) ? thatIs(b.spec.cname, b.spec.item && b.spec.item[0]) : Tk.topic === 'colors' || !b.spec.item ? `That's ${b.spec.cname}.` : `That's ${descItem(b.spec.item, b.spec.topic)}.`;
        say(['Oops!', that, Tk.line]);
        return false;
    }
    /* pop: 90 ms swell, then burst with a 60 ms hit-stop */
    function pop(b) { b.st = 'swell'; b.t = 0; b.pre = 1; }
    function popNow(b) {
        b.st = 'pop'; b.t = 0; SFX.pop(); setTimeout(() => S.open && G3.sfx.ok(), 120); burst(b); popFx(b); looseString(b); st.shake(.11); S.hs = G3.REDUCED ? 0 : .06;
        const n = st.tier === 'low' ? 30 : 60;
        G3.fx.confetti(st, b.g.position, { n, speed: 3.6, up: .8, colors: ['#' + b.mat.color.getHexString(), '#ffd23f', '#ffffff', '#2ec4b6', '#ff5d8f'] });
        G3.fx.sparks(st, b.g.position, 0xfff1b0, st.tier === 'low' ? 14 : 26);
    }

    /* ================= balloon rush ================= */
    function rushSpawn() {
        /* balloons float up from behind the counter, inside the booth opening, away from Lumi and the edges */
        const hw = G.bw / 2, x0 = Math.max(-hw + 1.1, G.lumi.x + G.lumi.w * .5 + .7), x1 = hw - 1.1, r = Math.random();
        const storms = S.balloons.filter(b => b.spec.storm && b.st === 'rise').length;
        const sp = r < .4 ? { col: '#ffd23f', cname: 'gold', topic: 'gold', gold: 1 } : (r < .54 && !storms) ? { col: '#4a5161', cname: 'grey', topic: 'storm', storm: 1 } : (cc => ({ col: cc[1], cname: cc[0], topic: 'plain' }))(pick(BC));
        const b = makeBalloon(sp, 0, 0, null, BS * (sp.gold ? 1.15 : 1) * (G.port ? 1.05 : 1.1)); b.st = 'rise'; b.s.set(.9); b.g.scale.setScalar(.9 * b.bs);
        /* keep apart from the last one */
        let x = rnd(x0, x1); if (S.lastX != null && Math.abs(x - S.lastX) < 1.6) x = x0 + ((x - x0 + (x1 - x0) / 2) % (x1 - x0 || 1));
        S.lastX = x; b.g.position.set(x, .2, rnd(1.05, 1.5)); b.x0 = x; b.base[2] = b.g.position.z;
        b.vy = Math.max(1.8, G.wallTop - 2.4) / rnd(2.5, 3.3) * (S.slow ? .6 : 1) * (1 + (S.L.loop || 0) * .12); b.spin = sp.gold ? 1 : 0; initString(b); S.balloons.push(b);
        if (sp.gold && b.lab) { /* sparkle halo */ const h = new T.Sprite(goldHalo()); h.scale.setScalar(2.9); h.position.set(0, .2, -.1); b.g.add(h); }
    }
    function goldHalo() { if (!DM.halo) { DM.halo = new T.SpriteMaterial({ map: TX.glow(), color: 0xffe27a, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }); DM.halo.userData.keep = 1; } return DM.halo; }
    function rushTap(b) {
        if (b.st !== 'rise') return; const p = scr(b.g.position.x, b.g.position.y, b.g.position.z); pop(b);
        if (b.spec.gold) {
            S.gold++; const d = data(); d.coins++; S.earn++; SFX.twinkle(); jumpOut(b, p); hudRush(); if (top) top.pills.tk.set(d.coins);
            if (S.gold === 3 || S.gold === 5 || S.gold === 8 || (S.gold > 8 && S.gold % 4 === 0)) { S.streak = S.gold; streakBadge(); }
            if (S.gold % 5 === 0) say(pick(PRAISE));
        }
        else if (b.spec.storm) { S.rushT = Math.max(0, S.rushT - 2); SFX.boom(); st.shake(.25); S.mood = 'oops'; S.moodT = .8; flash(); crossBadge(p); G3.ui.float(root, p.x, p.y - 50, '−2 s', '#ffffff'); }
    }
    function flash() { const f = G3.ui.el('div', 'lb3-flash'); root.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); setTimeout(() => f.classList.remove('on'), 90); setTimeout(() => f.remove(), 600); }

    /* ================= per frame ================= */
    const CAM = { p: null, tg: null };
    function frame(dt, t) {
        S.t = t; if (!G) return; if (S.slowmo > 0) { S.slowmo -= dt; dt *= .35; }
        if (WB.k < 1) { WB.k = Math.min(1, WB.k + dt / 1.2); applyWorld(WB.k); }
        /* camera eases between the menu view and the play view */
        const menu = S.mode === 'menu' || S.mode === 'panel', tgt = menu ? G.mcam : S.mode === 'done' && G.dcam ? G.dcam : (S.L && S.L.mode === 'sky' && S.mode === 'play') ? G.rcam : G.cam, e = 1 - Math.exp(-dt * (G3.REDUCED ? 30 : 2.6));
        const sway = menu && !G3.REDUCED ? Math.sin(t * .25) * .8 : 0;
        CAM.p.x += (tgt.p[0] + sway - CAM.p.x) * e; CAM.p.y += (tgt.p[1] - CAM.p.y) * e; CAM.p.z += (tgt.p[2] - CAM.p.z) * e;
        CAM.tg.x += (tgt.tg[0] - CAM.tg.x) * e; CAM.tg.y += (tgt.tg[1] - CAM.tg.y) * e; CAM.tg.z += (tgt.tg[2] - CAM.tg.z) * e;
        st.camera.position.copy(CAM.p); st.camera.lookAt(CAM.tg);
        lumiFrame(dt, t);
        /* fair life */
        WV.rimG.rotation.z = t * .06; gondFrame(t);
        { const m4 = GV.m4, v = GV.v; WV.clouds.forEach((c, i) => { v.set(c.sx, 1, 1); m4.makeScale(c.sx, 1, 1); m4.setPosition(c.x + ((t * c.sp + 160) % 320) - 160, c.y, c.z); WV.cloudIM.setMatrixAt(i, m4); }); WV.cloudIM.instanceMatrix.needsUpdate = true; }
        WV.hab.forEach(h => { h.g.position.x = h.x + Math.sin(t * .05 + h.ph) * 7; h.g.position.y = h.y + Math.sin(t * .3 + h.ph) * .9; });
        if (WV.awm) { const fl = (S.L && S.L.mode === 'sky' && S.mode === 'play' && !G3.REDUCED) ? 1 : 0; WV.awF = (WV.awF || 0) + (fl - (WV.awF || 0)) * Math.min(1, dt * 3); WV.awm.rotation.x = WV.awR + Math.sin(t * 9) * .035 * WV.awF; }
        if (WV.bulbs) { const b = WCUR.bulb || 1, ch = G3.REDUCED ? 0 : Math.sin(t * (S.mode === 'done' || S.streak >= 3 ? 9 : 2.6)) * .22; WV.bulbs[0].material.color.setScalar(b * (1 + ch)); WV.bulbs[1].material.color.setScalar(b * (1 - ch)); if (WV.haloMat) WV.haloMat.opacity = clamp((b - 1.2) * .3, 0, .7); }
        if (WV.signMat) WV.signMat.emissiveIntensity = .15 + (WCUR.bulb || 1) * .16;
        /* 60 ms hit-stop after a pop: the world holds still for a beat */
        let wdt = dt; if (S.hs > 0) { S.hs -= dt; wdt = 0; }
        shardsFrame(wdt); dartsFrame(wdt); fxFrame(dt); looseFrame(wdt); cannonFrame(dt);
        const topY = CAM.tg.y + G.cam.d * G.cam.t + 5;
        for (let i = S.balloons.length - 1; i >= 0; i--) {
            const b = S.balloons[i], g = b.g;
            if (b.st === 'swell') { b.t += dt; const k = Math.min(1, b.t / .09); g.scale.setScalar(b.bs * (1 + .18 * k * k)); b.mat.emissiveIntensity = .06 + k * .5; if (k >= 1) popNow(b); continue; }
            if (b.st === 'pop') { b.t += dt; g.scale.setScalar(b.bs * 1.22); if (b.t > .02) { removeBalloon(b); S.balloons.splice(i, 1); } continue; }
            if (b.st === 'away' || b.st === 'rise') {
                if (b.st === 'away') {
                    /* leave forward first (clear of the awning), then float up while shrinking */
                    b.t = (b.t || 0) + wdt; if (b.z0 == null) b.z0 = g.position.z; const k = Math.min(1, b.t / .25); g.position.z = lerp(b.z0, Math.max(3.5, b.z0), k * k * (3 - 2 * k));
                    if (b.t > .2) g.position.y += b.vy * wdt; b.vy += wdt * 4; b.s.to(Math.max(.35, 1 - b.t * .5));
                } else { g.position.y += b.vy * wdt; if (g.position.y > G.wallTop - .9 * b.sc) { b.st = 'away'; b.t = .2; b.z0 = g.position.z; b.vy *= .6; } }
                g.position.x = b.x0 + Math.sin(t * .9 + b.ph) * .35; g.rotation.z = Math.sin(t * 1.3 + b.ph) * .12;
                if (b.spin) g.rotation.y += wdt * 2.2;
                b.s.step(wdt); g.scale.setScalar(b.bs * Math.max(.001, b.s.x)); stepString(b, wdt, t);
                if (g.position.y > topY) { removeBalloon(b); S.balloons.splice(i, 1); } continue;
            }
            if (b.st === 'in') { b.delay -= dt; if (b.delay <= 0) { b.s.to(1); if (b.s.x > .97 && Math.abs(b.s.v) < .4) b.st = 'idle'; } }
            b.s.step(wdt);
            /* wobble: damped spring */
            b.wobV += (-120 * b.wob - 7 * b.wobV) * wdt; b.wob += b.wobV * wdt;
            const hintOn = S.mode === 'play' && b.spec.ok && (S.hintT > 9 || S.wand) && S.task && S.task.mode !== 'count';
            b.hint += ((hintOn ? 1 : 0) - b.hint) * Math.min(1, dt * 6);
            const pulse = b.hint * (Math.sin(t * 8) * .5 + .5);
            /* wrong tap: squash 1.25 / .75, then three swings of 15 degrees over 420 ms */
            let sqx = 1, sqy = 1, sw = 0;
            if (b.wrongT != null) { b.wrongT += wdt; const w = b.wrongT; if (w < .12) { const q = Math.sin(w / .12 * Math.PI); sqx = 1 + .25 * q; sqy = 1 - .25 * q; } if (w < .42) sw = Math.sin(w / .42 * 3 * TAU) * .26 * (1 - w / .42); else b.wrongT = null; }
            /* cue: the right balloon glows and bobs once after a miss */
            let cy = 0, cue = 0; if (b.cue > 0) { b.cue -= dt / 1.1; cue = Math.max(0, b.cue); cy = Math.sin((1 - cue) * Math.PI) * .45 * b.sc; }
            const sc = b.bs * Math.max(.001, b.s.x) * (1 + pulse * .06 + cue * .08);
            g.scale.set(sc * (1 - b.wob * .05) * sqx, sc * (1 + Math.abs(b.wob) * .04) * sqy, sc);
            g.position.set(b.base[0] + Math.sin(t * .8 + b.ph) * .06, b.base[1] + Math.sin(t * 2.6 + b.ph) * .08 + cy, b.base[2]);
            g.rotation.z = Math.sin(t * 1.0 + b.ph) * .05 + b.wob * .5 + sw; g.rotation.x = -.1 + Math.sin(t * .7 + b.ph) * .04; g.rotation.y = Math.sin(t * .5 + b.ph) * .12;
            b.mat.emissiveIntensity = (b.spec.gold ? .25 : .06) + pulse * .55 + cue * .6;
            stepString(b, wdt, t);
        }
        drawStrings();
        if (S.mode === 'play' && !S.paused && S.L) {
            if (S.L.mode !== 'sky') { if (!S.busy) { S.hintT += dt; if (S.hintT > 9 && !S.hinted) { S.hinted = true; if (S.task) say(S.task.line); } } if (S.hintT < 9) S.hinted = false; }
            else {
                if (S.cd > 0) {
                    /* 3-2-1 with a gold "yes" and a storm "no" example */
                    S.cd -= dt; const n = Math.ceil(S.cd - .3), el = ui.scr.querySelector('.lb3-cd .num');
                    if (n !== S.cdN && el) { S.cdN = n; el.textContent = n > 0 ? n : 'Go!'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); G3.sfx.tap(); }
                    if (S.cd <= 0) { const c = ui.scr.querySelector('.lb3-cd'); if (c) c.remove(); }
                } else {
                    S.rushT -= dt; S.spawnT -= dt; if (S.spawnT <= 0) { rushSpawn(); S.spawnT = rnd(.45, .7) * (S.slow ? 1.3 : 1); }
                }
                const tp = Math.round(clamp(S.rushT / RUSH, 0, 1) * 100);
                if (ui.time && tp !== ui.tp) { ui.tp = tp; ui.time.style.setProperty('--p', (tp / 100).toFixed(2)); if (ui.rush) ui.rush.classList.toggle('low', S.rushT < 5); }
                if (S.rushT <= 0) { S.balloons.forEach(b => { if (b.st === 'rise') { b.st = 'away'; b.vy = 6; } }); levelDone(); }
            }
        }
    }

    /* ================= input ================= */
    function pickAt(cx, cy, states) {
        const bx = st.canvas.getBoundingClientRect(), x = cx - bx.left, y = cy - bx.top; let best = null, bd = 1e9;
        for (const b of S.balloons) {
            if (states.indexOf(b.st) < 0) continue; const g = b.g, s = g.scale.x, c = scr(g.position.x, g.position.y + .05 * s, g.position.z), e = scr(g.position.x + s, g.position.y, g.position.z), r = Math.max(24, Math.abs(e.x - c.x)) * 1.12;
            const d = Math.hypot(x - c.x, (y - c.y) * .88) / r; if (d < 1 && d < bd) { bd = d; best = b; }
        }
        return best;
    }
    function hitLumi(cx, cy) { if (!LU) return false; const bx = st.canvas.getBoundingClientRect(), s = LU.root.scale.x, p = LU.root.position, c = scr(p.x, p.y + .95 * s, p.z), e = scr(p.x + .9 * s, p.y + .95 * s, p.z), r = Math.abs(e.x - c.x) * 1.1; return Math.hypot(cx - bx.left - c.x, (cy - bx.top - c.y) * .6) < r; }
    /* keyboard: 1-9 pick balloons left to right, top to bottom (rush: lowest gold first) */
    function keyPick(n) {
        if (!S.L) return; ac(); G3.sfx.unlock();
        if (S.L.mode === 'sky') { const g = S.balloons.filter(b => b.st === 'rise').sort((a, b) => a.g.position.y - b.g.position.y); const b = g[n - 1]; if (b) rushTap(b); return; }
        const l = S.balloons.filter(b => b.st === 'idle' || b.st === 'in').sort((a, b) => (Math.abs(a.base[1] - b.base[1]) > .5 ? b.base[1] - a.base[1] : a.base[0] - b.base[0])), b = l[n - 1];
        if (b && !S.busy && S.darts.filter(d => d.st === 'fly').length < 2 && !S.darts.some(d => d.st === 'fly' && d.b === b)) throwDart(b);
    }
    function onDown(ev) {
        ac(); G3.sfx.unlock();
        if (S.mode !== 'play' || S.paused) { if ((S.mode === 'menu') && hitLumi(ev.clientX, ev.clientY)) { S.mood = 'cheer'; S.moodT = 1; SFX.squeak(); say(pick(['Hi friend!', "Let's play!", 'Hoo hoo!'])); } return; }
        if (S.L.mode === 'sky') { const b = pickAt(ev.clientX, ev.clientY, ['rise']); if (b) rushTap(b); return; }
        const b = pickAt(ev.clientX, ev.clientY, ['idle', 'in']);
        if (b) { if (S.busy || S.darts.filter(d => d.st === 'fly').length > 1 || S.darts.some(d => d.st === 'fly' && d.b === b)) return; throwDart(b); }
        else if (hitLumi(ev.clientX, ev.clientY) && S.task) { S.mood = 'cheer'; S.moodT = .6; say(S.task.line); }
    }

    /* ================= HUD + screens ================= */
    const CSS = `
#g3-balloon{--ink:#1d1b3a;--cream:#fff8ec;--red:#e63946;--yel:#ffd23f;--teal:#2ec4b6;--g3a:#d6244a;--g3b:#b0183a;--g3c:#ffd23f;font-family:${ROUND};background:#9fd0ff}
#g3-balloon .lb3-scr{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;align-items:center}
#g3-balloon .lb3-scr>*{pointer-events:auto}
#g3-balloon .lb3-in{animation:lb3in 420ms cubic-bezier(.22,1,.36,1) both}
@keyframes lb3in{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
#g3-balloon .lb3-logo{margin-top:calc(env(safe-area-inset-top,0px) + 66px);text-align:center;pointer-events:none;filter:drop-shadow(0 10px 24px rgba(20,16,60,.35))}
#g3-balloon .lb3-logo span{display:block;font-size:clamp(22px,5.2vw,34px);font-weight:800;color:#fff;letter-spacing:.5px;transform:rotate(-4deg);text-shadow:0 2px 0 #c2284a,0 4px 0 rgba(0,0,0,.15)}
#g3-balloon .lb3-logo b{display:block;font-size:clamp(40px,10.5vw,74px);line-height:.95;font-weight:900;letter-spacing:-.5px;color:#fff;-webkit-text-stroke:2px #1d1b3a;paint-order:stroke fill;text-shadow:0 5px 0 #1d1b3a,0 10px 24px rgba(0,0,0,.25)}
#g3-balloon .lb3-logo b i{font-style:normal;display:inline-block;animation:lb3bob 2.6s ease-in-out infinite}
@keyframes lb3bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
#g3-balloon .lb3-mbot{margin-top:auto;width:min(560px,100% - 28px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;gap:12px;align-items:stretch}
#g3-balloon .lb3-play{appearance:none;border:0;cursor:pointer;display:flex;align-items:center;gap:14px;min-height:84px;padding:10px 22px 10px 12px;border-radius:30px;font:inherit;color:#fff;text-align:left;background:linear-gradient(180deg,#ff6f7f,#e2324a);box-shadow:0 14px 34px rgba(226,50,74,.45),inset 0 2px 0 rgba(255,255,255,.4),inset 0 -5px 0 rgba(0,0,0,.18);transition-property:transform,box-shadow;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-play:active{transform:translateY(2px) scale(.97)}
#g3-balloon .lb3-play .tk{flex:none;width:64px;height:64px;border-radius:22px;background:var(--cream);color:var(--ink);display:grid;place-items:center;align-content:center;box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)}
#g3-balloon .lb3-play .tk small{font-size:12px;font-weight:800;opacity:.6;line-height:1}
#g3-balloon .lb3-play .tk b{font-size:28px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-play .tx b{display:block;font-size:30px;font-weight:900;line-height:1}
#g3-balloon .lb3-play .tx small{display:block;font-size:16px;font-weight:700;opacity:.92;margin-top:4px}
#g3-balloon .lb3-play .go{margin-left:auto;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center}
#g3-balloon .lb3-play .go svg{width:24px;height:24px;margin-left:3px}
#g3-balloon .lb3-dock{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#g3-balloon .lb3-dock button,#g3-balloon .lb3-tile{appearance:none;border:0;cursor:pointer;position:relative;min-height:76px;border-radius:24px;font:inherit;font-weight:800;font-size:15px;color:var(--ink);background:var(--cream);box-shadow:0 10px 26px rgba(20,16,60,.25),inset 0 -4px 0 rgba(0,0,0,.08);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition-property:transform;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-dock button:active,#g3-balloon .lb3-tile:active{transform:scale(.95)}
#g3-balloon .lb3-dock i{font-style:normal;font-size:30px;line-height:1}
#g3-balloon .lb3-dock u{position:absolute;top:8px;right:10px;text-decoration:none;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:var(--red);color:#fff;font-size:13px;display:grid;place-items:center;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-fine{margin:0;text-align:center;font-size:13px;font-weight:700;color:rgba(255,255,255,.92);text-shadow:0 1px 6px rgba(0,0,0,.45);text-wrap:balance}
#g3-balloon .lb3-bub{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);width:min(560px,100% - 24px);min-height:76px;display:flex;align-items:center;gap:12px;padding:8px 10px 8px 8px;border-radius:28px;background:var(--cream);color:var(--ink);box-shadow:0 14px 36px rgba(20,16,60,.3),inset 0 -4px 0 rgba(0,0,0,.07);border:0;font:inherit;text-align:left;cursor:pointer}
#g3-balloon .lb3-bub .ic{flex:none;min-width:60px;height:60px;padding:0 6px;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 2px rgba(29,27,58,.08);display:flex;align-items:center;justify-content:center;gap:4px;font-size:38px;line-height:1}
#g3-balloon .lb3-bub .ic b{font-weight:900;font-size:36px;font-family:${EMOJI.replace('system-ui', ROUND)}}
#g3-balloon .lb3-bub .tx{flex:1;font-size:clamp(20px,5vw,26px);font-weight:850;line-height:1.1;text-wrap:balance}
#g3-balloon .lb3-bub .cnt{flex:none;padding:6px 12px;border-radius:14px;background:var(--ink);color:#fff;font-weight:900;font-size:18px;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-bub .spk{flex:none;width:52px;height:52px;border-radius:50%;background:linear-gradient(180deg,#45d6c6,#1fa89a);color:#fff;display:grid;place-items:center;box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)}
#g3-balloon .lb3-bub .spk svg{width:24px;height:24px}
#g3-balloon .lb3-bub.pop{animation:lb3pop 520ms cubic-bezier(.34,1.56,.64,1)}
#g3-balloon .lb3-bub.ok{animation:lb3ok 480ms cubic-bezier(.34,1.56,.64,1)}
#g3-balloon .lb3-bub.no{animation:lb3no 420ms cubic-bezier(.36,.07,.19,.97)}
@keyframes lb3pop{0%{transform:translateX(-50%) scale(.85);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
@keyframes lb3ok{0%{transform:translateX(-50%) scale(1)}40%{transform:translateX(-50%) scale(1.05);box-shadow:0 0 0 4px #7dffc9,0 14px 36px rgba(34,197,139,.45)}100%{transform:translateX(-50%) scale(1)}}
@keyframes lb3no{20%,60%{transform:translateX(calc(-50% - 7px))}40%,80%{transform:translateX(calc(-50% + 7px))}}
#g3-balloon .lb3-sw{display:inline-block;width:40px;height:48px;border-radius:50% 50% 48% 48%/56% 56% 44% 44%;box-shadow:inset -6px -8px 0 rgba(0,0,0,.14),inset 6px 6px 0 rgba(255,255,255,.35),0 0 0 2px rgba(29,27,58,.12)}
#g3-balloon .lb3-sw.sm{width:28px;height:34px}
#g3-balloon .lb3-x{font-style:normal;font-weight:900;font-size:22px}
#g3-balloon .lb3-num{font-weight:900}
#g3-balloon .lb3-dots{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 148px);transform:translateX(-50%);display:flex;gap:7px;padding:6px 10px;border-radius:99px;background:rgba(14,18,30,.38);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#g3-balloon .lb3-dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.35);transition-property:transform,background-color;transition-duration:300ms;transition-timing-function:cubic-bezier(.34,1.56,.64,1)}
#g3-balloon .lb3-dots i.on{background:var(--yel)}
#g3-balloon .lb3-dots i.cur{background:#fff;transform:scale(1.35)}
#g3-balloon .lb3-helpers{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;gap:10px}
#g3-balloon .lb3-helpers button{appearance:none;border:0;cursor:pointer;position:relative;width:66px;height:66px;border-radius:50%;font-size:32px;background:var(--cream);box-shadow:0 10px 24px rgba(20,16,60,.3),inset 0 -4px 0 rgba(0,0,0,.1);transition-property:transform;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-helpers button:active{transform:scale(.92)}
#g3-balloon .lb3-helpers em{position:absolute;top:-2px;right:-2px;min-width:24px;height:24px;border-radius:12px;padding:0 6px;background:var(--red);color:#fff;font-style:normal;font-size:13px;font-weight:900;display:grid;place-items:center;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-rush{position:absolute;left:12px;right:12px;margin:0 auto;max-width:520px;top:calc(env(safe-area-inset-top,0px) + 64px);display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:26px;background:var(--cream);color:var(--ink);box-shadow:0 14px 36px rgba(20,16,60,.3)}
#g3-balloon .lb3-rush .gd{display:flex;align-items:center;gap:6px;font-size:28px;font-weight:900;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-rush .gd.up{animation:lb3bump 380ms cubic-bezier(.34,1.56,.64,1)}
@keyframes lb3bump{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}
#g3-balloon .lb3-rush .tm{flex:1;height:16px;border-radius:99px;background:rgba(29,27,58,.12);overflow:hidden;position:relative}
#g3-balloon .lb3-rush .tm i{position:absolute;inset:0;border-radius:inherit;transform-origin:left;transform:scaleX(var(--p,1));background:linear-gradient(90deg,#ff9f1c,#ffd23f)}
#g3-balloon .lb3-rush .lbl{font-size:16px;font-weight:850;white-space:nowrap}
#g3-balloon .lb3-panel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 64px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);background:radial-gradient(120% 80% at 50% 0%,rgba(20,24,60,.25),rgba(8,10,30,.6));backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
#g3-balloon .lb3-card{width:min(620px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;border-radius:30px;padding:20px 16px 16px;background:var(--cream);color:var(--ink);box-shadow:0 30px 70px rgba(0,0,0,.4),inset 0 -5px 0 rgba(0,0,0,.06)}
#g3-balloon .lb3-card h2{margin:0 0 4px;font-size:30px;font-weight:900;text-align:center;letter-spacing:-.3px;text-wrap:balance}
#g3-balloon .lb3-card .sub{margin:0 0 14px;text-align:center;font-size:15px;font-weight:650;color:rgba(29,27,58,.68);text-wrap:pretty}
#g3-balloon .lb3-wd{margin:0 0 14px;padding:12px;border-radius:24px}
#g3-balloon .lb3-wd>b{display:block;margin:0 0 10px 4px;font-size:18px;font-weight:900;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3)}
#g3-balloon .lb3-wd0{background:linear-gradient(160deg,#59aef7,#9ed5ff)}
#g3-balloon .lb3-wd1{background:linear-gradient(160deg,#7b5bd0,#ffa77d)}
#g3-balloon .lb3-wd2{background:linear-gradient(160deg,#0f1638,#33449a)}
#g3-balloon .lb3-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#g3-balloon .lb3-cell{appearance:none;border:0;cursor:pointer;min-height:84px;border-radius:20px;background:var(--cream);color:var(--ink);font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 6px 14px rgba(0,0,0,.18),inset 0 -4px 0 rgba(0,0,0,.08);transition-property:transform;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-cell:active{transform:scale(.94)}
#g3-balloon .lb3-cell span{font-size:24px;line-height:1.1}
#g3-balloon .lb3-cell b{font-size:18px;font-weight:900;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-cell em{font-style:normal;font-size:13px;letter-spacing:1px;color:rgba(29,27,58,.2)}
#g3-balloon .lb3-cell em i{font-style:normal}
#g3-balloon .lb3-cell em i.on{color:#f5a700}
#g3-balloon .lb3-cell.lock{opacity:.55;cursor:default;box-shadow:inset 0 -4px 0 rgba(0,0,0,.08)}
#g3-balloon .lb3-cell.now{box-shadow:0 0 0 4px var(--yel),0 8px 20px rgba(0,0,0,.25);animation:lb3bob 1.8s ease-in-out infinite}
#g3-balloon .lb3-cell.sky{background:linear-gradient(180deg,#fff3c4,#ffe08a)}
#g3-balloon .lb3-btn{appearance:none;border:0;cursor:pointer;min-height:56px;padding:0 26px;border-radius:20px;font:inherit;font-weight:900;font-size:18px;color:#fff;background:linear-gradient(180deg,#3b3772,#1d1b3a);box-shadow:0 10px 24px rgba(20,16,60,.3),inset 0 -4px 0 rgba(0,0,0,.25);transition-property:transform;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-btn:active{transform:scale(.96)}
#g3-balloon .lb3-btn.pri{background:linear-gradient(180deg,#ff6f7f,#e2324a)}
#g3-balloon .lb3-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px}
#g3-balloon .lb3-book{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin-bottom:14px}
#g3-balloon .lb3-book span{aspect-ratio:1;border-radius:18px;display:grid;place-items:center;font-size:34px;background:rgba(29,27,58,.07);color:rgba(29,27,58,.25);font-weight:900;box-shadow:inset 0 0 0 2px rgba(29,27,58,.06)}
#g3-balloon .lb3-book span.got{background:#fff;color:inherit;box-shadow:0 4px 10px rgba(0,0,0,.12)}
#g3-balloon .lb3-tabs{display:flex;gap:6px;margin:0 0 12px;padding:5px;border-radius:20px;background:rgba(29,27,58,.07)}
#g3-balloon .lb3-tabs button{appearance:none;border:0;flex:1;min-height:48px;border-radius:16px;font:inherit;font-weight:850;font-size:15px;background:transparent;color:var(--ink);cursor:pointer;transition-property:background-color,box-shadow;transition-duration:160ms;transition-timing-function:ease-out}
#g3-balloon .lb3-tabs button.on{background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.12)}
#g3-balloon .lb3-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:14px}
#g3-balloon .lb3-it{appearance:none;border:0;cursor:pointer;text-align:center;border-radius:22px;padding:12px 10px;background:#fff;color:var(--ink);font:inherit;box-shadow:0 6px 16px rgba(0,0,0,.1);display:flex;flex-direction:column;align-items:center;gap:3px;transition-property:transform,box-shadow;transition-duration:150ms;transition-timing-function:ease-out}
#g3-balloon .lb3-it:active{transform:scale(.96)}
#g3-balloon .lb3-it .ic{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:32px;background:rgba(29,27,58,.06)}
#g3-balloon .lb3-it b{font-size:16px;font-weight:900}
#g3-balloon .lb3-it small{font-size:12.5px;font-weight:650;color:rgba(29,27,58,.62);text-wrap:pretty;min-height:30px}
#g3-balloon .lb3-it .pr{margin-top:2px;padding:5px 12px;border-radius:12px;background:var(--ink);color:#fff;font-size:14px;font-weight:900;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-it.on{box-shadow:0 0 0 3px var(--teal),0 6px 16px rgba(0,0,0,.1)}
#g3-balloon .lb3-it.on .pr{background:var(--teal)}
#g3-balloon .lb3-gift{appearance:none;border:0;width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;margin:0 0 12px;border-radius:22px;font:inherit;text-align:left;cursor:pointer;color:#fff;background:linear-gradient(180deg,#ff9f1c,#f07a12);box-shadow:0 8px 20px rgba(240,122,18,.35),inset 0 -4px 0 rgba(0,0,0,.15)}
#g3-balloon .lb3-gift.off{background:rgba(29,27,58,.1);color:rgba(29,27,58,.6);box-shadow:none}
#g3-balloon .lb3-gift i{font-style:normal;font-size:34px}
#g3-balloon .lb3-gift b{display:block;font-size:17px;font-weight:900}
#g3-balloon .lb3-gift small{font-size:13px;font-weight:700;opacity:.9}
#g3-balloon .lb3-wal{display:flex;justify-content:center;margin:-2px 0 12px}
#g3-balloon .lb3-wal b{padding:6px 16px;border-radius:14px;background:var(--ink);color:#fff;font-size:18px;font-weight:900;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-stk{width:120px;height:120px;margin:4px auto 10px;perspective:600px}
#g3-balloon .lb3-stk>div{position:relative;width:100%;height:100%;transform-style:preserve-3d;animation:lb3flip 900ms 500ms cubic-bezier(.34,1.56,.64,1) both}
#g3-balloon .lb3-stk span{position:absolute;inset:0;display:grid;place-items:center;font-size:72px;border-radius:28px;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(180deg,#fff,#ffe9b0);box-shadow:0 10px 30px rgba(0,0,0,.3)}
#g3-balloon .lb3-stk span.b{transform:rotateY(180deg)}
@keyframes lb3flip{from{transform:rotateY(0)}to{transform:rotateY(180deg)}}
#g3-balloon .g3-card .lb3-stk span{background:linear-gradient(180deg,#fff,#ffe9b0)}
#g3-balloon .lb3-flash{position:absolute;inset:0;pointer-events:none;background:#fff;opacity:0;transition:opacity 400ms ease-out}
#g3-balloon .lb3-flash.on{opacity:.55;transition-duration:60ms}
#g3-balloon .lb3-pill{font-family:${ROUND}}
#g3-balloon .g3-top .g3-pill{font-size:16px}
#g3-balloon .lb3-hidden{display:none!important}
/* ---- round 1: contrast (page styles leak h2 yellow and small grey into the game) ---- */
#g3-balloon h2,#g3-balloon .lb3-card h2,#g3-balloon .g3-card h2{color:#2b2f6b}
#g3-balloon small{color:inherit}
#g3-balloon .lb3-play small,#g3-balloon .lb3-gift small{color:#fff;opacity:1}
#g3-balloon .lb3-play .tk small{color:#1d1b3a;opacity:1}
#g3-balloon .lb3-play{background:linear-gradient(180deg,#e8384f,#b81d36)}
#g3-balloon .lb3-gift{background:linear-gradient(180deg,#c2410c,#9a3412)}
#g3-balloon .lb3-gift.off small{color:#3b3860}
#g3-balloon .lb3-card .sub{color:#45426a}
#g3-balloon .lb3-fine{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.5)}
#g3-balloon svg{display:block}
#g3-balloon .lb3-ti{display:inline-grid;place-items:center;width:1.25em;height:1.25em;vertical-align:-.28em}
#g3-balloon .lb3-ti svg{width:100%;height:100%}
#g3-balloon .g3-pill .lb3-ti{width:24px;height:24px;margin-right:2px}
/* transitions: 350 ms in, 180 ms out */
#g3-balloon .lb3-in{animation:lb3in 350ms cubic-bezier(.22,1,.36,1) both}
#g3-balloon .lb3-ghost{z-index:1;pointer-events:none!important;animation:lb3out 180ms ease-in forwards}
#g3-balloon .lb3-ghost *{pointer-events:none!important;animation:none!important}
@keyframes lb3out{to{opacity:0;transform:translateY(-8px) scale(.985)}}
/* logo: latex lettering */
#g3-balloon .lb3-logo{width:min(440px,92vw);margin-top:calc(env(safe-area-inset-top,0px) + 58px);filter:drop-shadow(0 8px 18px rgba(20,16,60,.35))}
#g3-balloon .lb3-lsvg{width:100%;height:auto;overflow:visible}
#g3-balloon .lb3-lsvg text{font-family:${ROUND};font-weight:900}
#g3-balloon .lb3-lsvg .s{font-size:40px;fill:#fff;stroke:#2B2F6B;stroke-width:8px;paint-order:stroke;text-anchor:middle}
#g3-balloon .lb3-lsvg .l{font-size:100px;stroke:#2B2F6B;stroke-width:9px;paint-order:stroke;text-anchor:middle;letter-spacing:-1px;animation:lb3bob 2.6s var(--d) ease-in-out infinite}
#g3-balloon .lb3-lsvg .str{fill:none;stroke:#2B2F6B;stroke-width:3}
#g3-balloon .lb3-frow{display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap}
#g3-balloon .lb3-pat{appearance:none;border:0;cursor:pointer;display:flex;align-items:center;gap:6px;min-height:44px;padding:4px 14px 4px 6px;border-radius:22px;font:inherit;font-weight:850;font-size:14px;color:#1d1b3a;background:#fff8ec;box-shadow:0 6px 16px rgba(20,16,60,.25)}
#g3-balloon .lb3-pat svg{width:32px;height:32px}
#g3-balloon .lb3-pat[aria-pressed=true]{box-shadow:0 0 0 3px #2EC4B6,0 6px 16px rgba(20,16,60,.25)}
#g3-balloon .lb3-dock i{width:40px;height:40px}
#g3-balloon .lb3-dock i svg{width:40px;height:40px}
/* prompt card */
#g3-balloon .lb3-bub.no{animation:lb3no 420ms cubic-bezier(.36,.07,.19,.97);box-shadow:0 0 0 6px #FF3B4E,0 14px 36px rgba(255,59,78,.45)}
#g3-balloon .lb3-sw.wh{box-shadow:inset -6px -8px 0 rgba(0,0,0,.14),inset 6px 6px 0 rgba(255,255,255,.35),0 0 0 3px #1d1b3a}
#g3-balloon .lb3-sw.gold{background:radial-gradient(circle at 35% 30%,#fff6c8,#ffd23f 45%,#e0a800)}
#g3-balloon .lb3-sw.storm{background:#4a5161;position:relative}
#g3-balloon .lb3-sw.storm::after{content:'';position:absolute;inset:-10px;background:linear-gradient(45deg,transparent 44%,#FF3B4E 44%,#FF3B4E 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#FF3B4E 44%,#FF3B4E 56%,transparent 56%)}
#g3-balloon .lb3-bub::after{content:'';position:absolute;left:34px;bottom:-15px;border:16px solid transparent;border-top-color:var(--cream);border-bottom:0;filter:drop-shadow(0 4px 3px rgba(20,16,60,.15))}
/* progress: five mini balloons */
#g3-balloon .lb3-dots{gap:4px;padding:2px 10px;background:rgba(14,18,30,.42)}
#g3-balloon .lb3-dots i{width:28px;height:28px;border-radius:0;background:none!important;opacity:.4;filter:grayscale(1) brightness(1.6);transform:scale(.72);transition-property:transform,opacity,filter;transition-duration:360ms}
#g3-balloon .lb3-dots i svg{width:28px;height:28px}
#g3-balloon .lb3-dots i.on{opacity:1;filter:none;transform:scale(1)}
#g3-balloon .lb3-dots i.cur{opacity:1;filter:grayscale(.2) brightness(1.15);transform:scale(.9);animation:lb3bob 1.4s ease-in-out infinite}
#g3-balloon .lb3-dots.hit{animation:lb3hit 380ms cubic-bezier(.34,1.56,.64,1)}
@keyframes lb3hit{40%{transform:translateX(-50%) scale(1.18)}}
#g3-balloon .lb3-helpers button{display:grid;place-items:center}
#g3-balloon .lb3-helpers button svg{width:40px;height:40px}
/* juice */
#g3-balloon .lb3-xb{position:absolute;z-index:5;pointer-events:none;transform:translate(-50%,-50%);animation:lb3xb 600ms cubic-bezier(.34,1.56,.64,1) forwards;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}
@keyframes lb3xb{0%{transform:translate(-50%,-50%) scale(.3) rotate(-30deg);opacity:0}25%{transform:translate(-50%,-50%) scale(1.15) rotate(0);opacity:1}80%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(.9);opacity:0}}
#g3-balloon .lb3-jump{position:absolute;z-index:5;pointer-events:none;font-size:56px;line-height:1;font-weight:900;color:#1d1b3a;width:72px;height:72px;display:grid;place-items:center;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #1d1b3a,0 10px 24px rgba(0,0,0,.3);transform:translate(-50%,-50%)}
#g3-balloon .lb3-jump i{width:40px;height:48px;border-radius:50% 50% 48% 48%/56% 56% 44% 44%;display:block}
#g3-balloon .lb3-streak{position:absolute;z-index:5;left:50%;top:44%;pointer-events:none;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;animation:lb3stk 1.3s cubic-bezier(.34,1.56,.64,1) forwards}
#g3-balloon .lb3-streak b{font-size:54px;font-weight:900;color:#fff;-webkit-text-stroke:3px #2B2F6B;paint-order:stroke fill;text-shadow:0 6px 0 #2B2F6B}
#g3-balloon .lb3-streak span{font-size:26px;color:#FFC53D;-webkit-text-stroke:2px #2B2F6B;paint-order:stroke fill;letter-spacing:2px}
@keyframes lb3stk{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}18%{transform:translate(-50%,-50%) scale(1.15);opacity:1}75%{transform:translate(-50%,-60%) scale(1);opacity:1}100%{transform:translate(-50%,-80%) scale(.9);opacity:0}}
/* rush */
#g3-balloon .lb3-rush .gd .lb3-ti{width:34px;height:34px}
#g3-balloon .lb3-rush.low .tm i{background:linear-gradient(90deg,#FF3B4E,#ff7a59);animation:lb3low 500ms ease-in-out infinite alternate}
#g3-balloon .lb3-rush.low{box-shadow:0 0 0 4px #FF3B4E,0 14px 36px rgba(255,59,78,.35)}
@keyframes lb3low{to{filter:brightness(1.35)}}
#g3-balloon .lb3-cd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;pointer-events:none;background:rgba(14,18,40,.25)}
#g3-balloon .lb3-cd .ex{display:flex;gap:16px}
#g3-balloon .lb3-cd .ex>span{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 18px;border-radius:24px;background:#fff8ec;box-shadow:0 12px 30px rgba(0,0,0,.3)}
#g3-balloon .lb3-cd .ex .lb3-sw{width:64px;height:76px}
#g3-balloon .lb3-cd .ex b{font-size:22px;font-weight:900;color:#1d1b3a}
#g3-balloon .lb3-cd .ex .n b{color:#b4122a}
#g3-balloon .lb3-cd .num{font-size:120px;font-weight:900;color:#fff;-webkit-text-stroke:5px #2B2F6B;paint-order:stroke fill;text-shadow:0 8px 0 #2B2F6B;min-height:140px}
#g3-balloon .lb3-cd .num.on{animation:lb3cdn 900ms cubic-bezier(.34,1.56,.64,1)}
@keyframes lb3cdn{0%{transform:scale(1.8);opacity:0}30%{transform:scale(1);opacity:1}100%{transform:scale(.9);opacity:.9}}
/* panels: sticky header with a round Back */
#g3-balloon .lb3-card{padding:0 14px 16px}
#g3-balloon .lb3-hd{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:52px 1fr auto;align-items:center;gap:8px;margin:0 -14px 12px;padding:12px 14px 10px;background:#fff8ec;border-bottom:2px solid rgba(43,47,107,.08)}
#g3-balloon .lb3-hd h2{margin:0;text-align:center}
#g3-balloon .lb3-hd>i{width:52px}
#g3-balloon .lb3-rb{appearance:none;border:0;cursor:pointer;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:#fff;background:#2B2F6B;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25)}
#g3-balloon .lb3-rb svg{width:26px;height:26px}
#g3-balloon .lb3-rb:disabled{opacity:.3;cursor:default}
#g3-balloon .lb3-rb.nx svg{transform:scaleX(-1)}
#g3-balloon .lb3-cnt{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:16px;background:#2B2F6B;color:#fff;font-weight:900;font-size:17px;font-variant-numeric:tabular-nums}
#g3-balloon .lb3-cnt svg{width:26px;height:26px}
#g3-balloon .lb3-cnt .lb3-ti{width:26px;height:26px}
/* map: a winding fair path */
#g3-balloon .lb3-wd>b{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6),0 0 8px rgba(0,0,0,.35);font-size:20px}
#g3-balloon .lb3-wd0{background:linear-gradient(160deg,#2f7fd1,#5aa9ec)}
#g3-balloon .lb3-wd1{background:linear-gradient(160deg,#5b3fb0,#c25e7a)}
#g3-balloon .lb3-path{position:relative;margin:0 6px}
#g3-balloon .lb3-path svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#g3-balloon .lb3-path polyline{fill:none;stroke:rgba(255,255,255,.85);stroke-width:9px;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:2 16;vector-effect:non-scaling-stroke}
#g3-balloon .lb3-path .lb3-cell{position:absolute;width:68px;height:68px;min-height:0;border-radius:50%;transform:translate(-50%,-50%);padding:0;gap:0;box-shadow:0 0 0 4px #2B2F6B,0 6px 14px rgba(0,0,0,.25)}
#g3-balloon .lb3-path .lb3-cell:active{transform:translate(-50%,-50%) scale(.92)}
#g3-balloon .lb3-path .lb3-cell span{font-size:22px}
#g3-balloon .lb3-path .lb3-cell b{font-size:17px;line-height:1}
#g3-balloon .lb3-path .lb3-cell em{position:absolute;bottom:-14px;display:flex;gap:1px}
#g3-balloon .lb3-path .lb3-cell em i{width:16px;height:16px;background:#2B2F6B;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
#g3-balloon .lb3-path .lb3-cell em i.on{background:#FFC53D}
#g3-balloon .lb3-path .lb3-cell.lock{opacity:1;background:#d9d5e8;box-shadow:0 0 0 4px #6b6890}
#g3-balloon .lb3-path .lb3-cell.lock b{color:#4a476b}
#g3-balloon .lb3-path .lb3-cell .lk{display:block;width:28px;height:28px}
#g3-balloon .lb3-path .lb3-cell .lk svg{width:28px;height:28px}
#g3-balloon .lb3-path .lb3-cell.now{box-shadow:0 0 0 5px #FFC53D,0 0 0 9px #2B2F6B,0 8px 20px rgba(0,0,0,.3);animation:none}
#g3-balloon .lb3-path .lb3-cell .me{position:absolute;left:-30px;top:-22px;width:40px;height:40px;animation:lb3bob 1.6s ease-in-out infinite}
#g3-balloon .lb3-path .lb3-cell .me svg{width:40px;height:40px}
#g3-balloon .lb3-tent{display:flex;align-items:center;gap:10px;margin:14px 4px 0;padding:8px 12px;border-radius:18px;background:rgba(255,248,236,.95);color:#1d1b3a;font-weight:900}
#g3-balloon .lb3-tent i svg{width:40px;height:40px}
#g3-balloon .lb3-tent em{margin-left:auto;display:flex;align-items:center;gap:4px;font-style:normal}
#g3-balloon .lb3-tent em svg{width:28px;height:28px}
/* sticker book: paged spread with silhouettes */
#g3-balloon .lb3-spread{padding:14px;border-radius:22px;background:linear-gradient(90deg,#fff 0,#fff 49.6%,#e9dfcc 50%,#fff 50.4%);box-shadow:inset 0 0 0 3px rgba(43,47,107,.12)}
#g3-balloon .lb3-book{grid-template-columns:repeat(4,1fr);gap:10px;margin:0}
#g3-balloon .lb3-book span{font-size:40px;background:rgba(43,47,107,.05);box-shadow:inset 0 0 0 2px rgba(43,47,107,.1);border-radius:50%}
#g3-balloon .lb3-book span.sil{filter:brightness(0);opacity:.16}
#g3-balloon .lb3-book span.got{background:#fff;box-shadow:0 0 0 3px #FFC53D,0 4px 10px rgba(0,0,0,.12);transform:rotate(-4deg)}
#g3-balloon .lb3-book span.got:nth-child(2n){transform:rotate(5deg)}
#g3-balloon .lb3-pager{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:12px}
#g3-balloon .lb3-pager span{display:flex;gap:6px}
#g3-balloon .lb3-pager span i{width:10px;height:10px;border-radius:50%;background:rgba(43,47,107,.2)}
#g3-balloon .lb3-pager span i.on{background:#2B2F6B}
/* shop */
#g3-balloon .lb3-it .ic{position:relative;width:72px;height:72px;font-size:40px}
#g3-balloon .lb3-it .ic svg{width:48px;height:48px}
#g3-balloon .lb3-it .ic em{position:absolute;right:-4px;bottom:-2px;min-width:26px;height:26px;padding:0 6px;border-radius:13px;background:#2B2F6B;color:#fff;font-style:normal;font-size:14px;font-weight:900;display:grid;place-items:center}
#g3-balloon .lb3-it .pr{display:flex;align-items:center;gap:4px;background:#2B2F6B}
#g3-balloon .lb3-it .pr .lb3-ti{width:22px;height:22px}
#g3-balloon .lb3-it.on .pr{background:#0e7c70}
#g3-balloon .lb3-gift i{width:44px;height:44px}
#g3-balloon .lb3-gift i svg{width:44px;height:44px}
/* result: painted booth card */
#g3-balloon .lb3-res .g3-card{background:#fff8ec;color:#1d1b3a;border:0;box-shadow:0 0 0 6px #E5484D,0 0 0 10px #FFC53D,0 30px 80px rgba(0,0,0,.5);padding-top:30px;position:relative;overflow:visible}
#g3-balloon .lb3-res .lb3-rib{position:absolute;left:-18px;right:-18px;top:-22px;height:56px;background:linear-gradient(180deg,#ef4a5a,#c22238);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);box-shadow:0 6px 0 rgba(0,0,0,.15)}
#g3-balloon .lb3-res h2{position:relative;margin-top:-58px;margin-bottom:26px;color:#fff;font-size:32px;text-shadow:0 2px 0 #8c1527}
#g3-balloon .lb3-res .g3-stars{order:2;gap:4px;align-items:flex-end;margin:0 0 10px}
#g3-balloon .lb3-res .g3-stars i{width:64px;height:64px;background:rgba(43,47,107,.15)}
#g3-balloon .lb3-res .g3-stars i:nth-child(2){width:84px;height:84px}
#g3-balloon .lb3-res .g3-stars i.on{background:linear-gradient(180deg,#ffe27a,#ffb01f);filter:drop-shadow(0 0 0 #2B2F6B) drop-shadow(0 4px 10px rgba(255,170,30,.6));animation:lb3slam 420ms cubic-bezier(.34,1.56,.64,1)}
@keyframes lb3slam{0%{transform:scale(2.2);opacity:0}60%{transform:scale(.92);opacity:1}100%{transform:scale(1)}}
#g3-balloon .lb3-res .g3-card{display:flex;flex-direction:column}
#g3-balloon .lb3-res .g3-card>*{order:3}
#g3-balloon .lb3-res .lb3-rib,#g3-balloon .lb3-res h2{order:1}
#g3-balloon .lb3-res .g3-card p{color:#45426a;font-weight:700;font-size:16px}
#g3-balloon .lb3-earn{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto 16px;padding:8px 18px;border-radius:20px;background:#2B2F6B;color:#fff;font-weight:900}
#g3-balloon .lb3-earn .lb3-ti{width:40px;height:40px}
#g3-balloon .lb3-earn b{font-size:30px;font-variant-numeric:tabular-nums;min-width:2.2ch}
#g3-balloon .lb3-earn span{font-size:16px}
#g3-balloon .lb3-earn.done{animation:lb3bump 380ms cubic-bezier(.34,1.56,.64,1)}
#g3-balloon .lb3-res .g3-row{order:9;display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center}
#g3-balloon .lb3-res .g3-btn{min-height:64px;border-radius:22px;font-size:24px;font-weight:900}
#g3-balloon .lb3-res .g3-btn.pri{display:flex;align-items:center;justify-content:center;gap:10px;color:#fff;background:linear-gradient(180deg,#e8384f,#b81d36);box-shadow:0 10px 24px rgba(200,30,60,.4),inset 0 -5px 0 rgba(0,0,0,.2)}
#g3-balloon .lb3-res .g3-btn.pri svg{width:30px;height:30px}
#g3-balloon .lb3-res .g3-btn.rd{width:64px;padding:0;border-radius:50%;display:grid;place-items:center;color:#fff;background:#2B2F6B;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25)}
#g3-balloon .lb3-res .g3-btn.rd svg{width:30px;height:30px}
#g3-balloon .lb3-stk span svg{width:64px;height:64px}
#g3-balloon .g3-card h2{color:#fff}
#g3-balloon .g3-sheet:not(.lb3-res) .g3-card h2{color:#fff}
@media (orientation:landscape) and (max-height:520px){#g3-balloon .lb3-logo{margin-top:52px;width:300px}#g3-balloon .lb3-play{min-height:68px}#g3-balloon .lb3-dock button{min-height:60px}}
@media (min-width:900px) and (orientation:landscape){#g3-balloon .lb3-mbot{margin-left:auto;margin-right:24px;width:440px}#g3-balloon .lb3-logo{margin-left:auto;margin-right:24px;width:440px}}
@media (prefers-reduced-motion:reduce){#g3-balloon .lb3-lsvg .l,#g3-balloon .lb3-cell.now,#g3-balloon .lb3-dots i.cur{animation:none}}
`;
    /* one icon family: filled shapes, 2 px navy outline, art-bible palette */
    const SV = (b, vb) => `<svg viewBox="${vb || '0 0 48 48'}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`, NV = '#2B2F6B';
    const ICO = {
        play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 001.5.86l12.5-7.5a1 1 0 000-1.72L8.5 3.64A1 1 0 007 4.5z"/></svg>', spk: G3.ui.ICON.sound,
        tk: SV(`<path d="M5 13a3 3 0 013-3h32a3 3 0 013 3v5a5 5 0 000 12v5a3 3 0 01-3 3H8a3 3 0 01-3-3v-5a5 5 0 000-12z" fill="#FFC53D" stroke="${NV}" stroke-width="3"/><path d="M31 11v26" stroke="${NV}" stroke-width="2.5" stroke-dasharray="3 3"/><path d="M18 17l2 4.4 4.8.5-3.6 3.2 1 4.7L18 27.4l-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#E5484D"/>`),
        bal: SV(`<path d="M24 32c-8 0-13-7-13-14S16 4 24 4s13 7 13 14-5 14-13 14z" fill="#E5484D" stroke="${NV}" stroke-width="3"/><path d="M21 32h6l-3 4z" fill="#E5484D" stroke="${NV}" stroke-width="2"/><path d="M24 36c-3 3 3 5 0 9" fill="none" stroke="${NV}" stroke-width="2.5"/><ellipse cx="18.5" cy="13" rx="3" ry="5" fill="#fff" opacity=".7" transform="rotate(25 18.5 13)"/>`),
        map: SV(`<path d="M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z" fill="#2EC4B6" stroke="${NV}" stroke-width="3"/><path d="M17 6v31M31 11v31" stroke="${NV}" stroke-width="2.5"/><path d="M10 30c4-4 8 2 12-3s7-8 12-5" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/><circle cx="35" cy="21" r="3.5" fill="#E5484D" stroke="${NV}" stroke-width="2"/>`),
        gift: SV(`<rect x="7" y="19" width="34" height="23" rx="3" fill="#E5484D" stroke="${NV}" stroke-width="3"/><rect x="4" y="12" width="40" height="9" rx="3" fill="#FF6B6F" stroke="${NV}" stroke-width="3"/><path d="M24 12v30" stroke="#FFC53D" stroke-width="6"/><path d="M24 12c-4-8-13-8-11-2 1 2 6 2 11 2zm0 0c4-8 13-8 11-2-1 2-6 2-11 2z" fill="#FFC53D" stroke="${NV}" stroke-width="2.5"/>`),
        book: SV(`<path d="M6 9c6-2 12-2 18 2 6-4 12-4 18-2v30c-6-2-12-2-18 2-6-4-12-4-18-2z" fill="#FFF1DC" stroke="${NV}" stroke-width="3"/><path d="M24 11v30" stroke="${NV}" stroke-width="2.5"/><circle cx="15" cy="21" r="4.5" fill="#FFC53D"/><path d="M30 25l3-7 3 7-3 4z" fill="#2EC4B6"/><circle cx="15" cy="32" r="3" fill="#E5484D"/>`),
        lock: SV(`<rect x="9" y="21" width="30" height="22" rx="5" fill="#FFC53D" stroke="${NV}" stroke-width="3"/><path d="M15 21v-6a9 9 0 0118 0v6" fill="none" stroke="${NV}" stroke-width="4"/><circle cx="24" cy="31" r="3" fill="${NV}"/><path d="M24 33v4" stroke="${NV}" stroke-width="3"/>`),
        star: SV(`<path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17z" fill="#FFC53D" stroke="${NV}" stroke-width="3"/>`),
        wand: SV(`<path d="M8 40l22-22" stroke="${NV}" stroke-width="7"/><path d="M8 40l22-22" stroke="#9b6bff" stroke-width="3.5"/><path d="M33 4l2.5 6 6.5.5-5 4.3 1.5 6.2-5.5-3.3-5.5 3.3 1.5-6.2-5-4.3 6.5-.5z" fill="#FFC53D" stroke="${NV}" stroke-width="2.5"/>`),
        popper: SV(`<path d="M6 42l8-24 16 16z" fill="#E5484D" stroke="${NV}" stroke-width="3"/><path d="M10 30l8 8M12 24l12 12" stroke="#FFC53D" stroke-width="3"/><circle cx="34" cy="10" r="3" fill="#2EC4B6"/><circle cx="41" cy="20" r="2.5" fill="#FFC53D"/><circle cx="26" cy="6" r="2.5" fill="#E5484D"/><path d="M30 18l8-8M33 25l9-2" stroke="${NV}" stroke-width="2.5"/>`),
        slow: SV(`<path d="M8 34c0-10 7-17 16-17s14 6 14 13v4z" fill="#2EC4B6" stroke="${NV}" stroke-width="3"/><path d="M38 30h4a3 3 0 000-6h-2" fill="#8de0d4" stroke="${NV}" stroke-width="3"/><path d="M14 34v5M30 34v5" stroke="${NV}" stroke-width="4"/><path d="M15 26l5-5 5 5 5-5" fill="none" stroke="#fff" stroke-width="2.5"/>`),
        next: SV(`<path d="M10 24h26M26 13l11 11-11 11" fill="none" stroke="currentColor" stroke-width="6"/>`),
        again: SV(`<path d="M37 24a13 13 0 11-4-9.4" fill="none" stroke="currentColor" stroke-width="5.5"/><path d="M36 6v10H26" fill="none" stroke="currentColor" stroke-width="5.5"/>`),
        home: SV(`<path d="M6 23L24 7l18 16" fill="none" stroke="currentColor" stroke-width="5"/><path d="M11 20v20h26V20" fill="none" stroke="currentColor" stroke-width="5"/>`),
        back: SV(`<path d="M30 10L16 24l14 14" fill="none" stroke="currentColor" stroke-width="6"/>`),
        pat: SV(`<circle cx="24" cy="24" r="19" fill="#fff" stroke="${NV}" stroke-width="3"/><circle cx="17" cy="17" r="3.5" fill="#E5484D"/><circle cx="31" cy="17" r="3.5" fill="#E5484D"/><path d="M10 28h28M10 34h28" stroke="#2EC4B6" stroke-width="3.5"/>`),
        tent: SV(`<path d="M4 40L24 6l20 34z" fill="#FFF1DC" stroke="${NV}" stroke-width="3"/><path d="M24 6L14 40M24 6l10 34" stroke="#E5484D" stroke-width="5"/><path d="M19 40l5-11 5 11z" fill="${NV}"/><path d="M24 6V1l6 2.5-6 2.5" fill="#FFC53D" stroke="${NV}" stroke-width="2"/>`),
        lumi: SV(`<ellipse cx="24" cy="26" rx="17" ry="19" fill="#5a3fa8" stroke="${NV}" stroke-width="3"/><ellipse cx="24" cy="30" rx="11" ry="12" fill="#FFF1DC"/><circle cx="18.5" cy="21" r="3.6" fill="#fff"/><circle cx="29.5" cy="21" r="3.6" fill="#fff"/><circle cx="19" cy="22" r="2" fill="#141420"/><circle cx="29" cy="22" r="2" fill="#141420"/><path d="M20.5 27h7l-3.5 4z" fill="#FF9F1C"/>`)
    };
    const TKI = `<span class="lb3-ti">${ICO.tk}</span>`;
    function css() { if (D.getElementById('lb3-css')) return; const s = D.createElement('style'); s.id = 'lb3-css'; s.textContent = CSS; D.head.appendChild(s); }
    function setScreen(html, cls) {
        /* the old screen fades out over 180 ms on a ghost layer while the new one comes in (350 ms) */
        if (ui.scr.childElementCount && !G3.REDUCED) { const gh = ui.scr.cloneNode(true); gh.classList.add('lb3-ghost'); gh.removeAttribute('id'); gh.querySelectorAll('[data-a]').forEach(e => e.removeAttribute('data-a')); gh.setAttribute('aria-hidden', 'true'); root.insertBefore(gh, ui.scr.nextSibling); setTimeout(() => gh.remove(), 200); }
        ui.scr.className = 'lb3-scr' + (cls ? ' ' + cls : ''); ui.scr.innerHTML = html;
    }
    function toast(m) { G3.ui.toast(root, m, 1600); }
    function tickets() { if (top) top.pills.tk.set(data().coins); }
    function showTop(play) { ui.pauseB.classList.toggle('lb3-hidden', !play); }

    function menu() {
        S.mode = 'menu'; S.task = null; S.L = null; S.paused = false; clearBoard(); closeSheets(); showTop(false); tickets();
        const d = data(), L = level(d.lv), stars = d.ls[d.lv] || 0; setWorld(L.world); placeLumi();
        const pics = shuffle(T1.animals.items.concat(T1.food.items)); fillBoard({ lay: { menu: 1 }, specs: G.slots.map((_, i) => { const c = pick(BC); return { col: c[1], cname: c[0], item: i % 3 === 1 ? null : pics[i], topic: 'animals' }; }) });
        setScreen(`<div class="lb3-logo lb3-in" role="img" aria-label="Lumi's Balloon Party">${logoSvg()}</div>
            <div class="lb3-mbot lb3-in" style="animation-delay:120ms">
            <button class="lb3-play" data-a="go" data-n="${d.lv}"><span class="tk"><small>Level</small><b>${d.lv}</b></span><span class="tx"><b>Play</b><small>${lvIcon(L)} ${esc(lvName(L))}${stars ? ' · ' + '★'.repeat(stars) : ''}</small></span><span class="go">${ICO.play}</span></button>
            <div class="lb3-dock"><button data-a="map"><i>${ICO.map}</i><span>Levels</span></button><button data-a="shop"><i>${ICO.gift}</i><span>Prizes</span></button><button data-a="book"><i>${ICO.book}</i><span>Stickers</span><u>${d.stickers.length}</u></button></div>
            <div class="lb3-frow"><p class="lb3-fine">For parents: say each word together with your child.</p><button class="lb3-pat" data-a="pat" aria-pressed="${d.pat ? 'true' : 'false'}">${ICO.pat}<span>Patterns ${d.pat ? 'on' : 'off'}</span></button></div></div>`);
        if (!S.helloDone) { S.helloDone = true; later(() => { if (S.mode === 'menu') say(HELLO[0]); }, 700); }
    }
    /* title lettering: inflated latex letters with a navy stroke, a knot and a string */
    function logoSvg() {
        const cols = ['#E5484D', '#FFC53D', '#2EC4B6', '#E5484D', '#FFC53D', '#2EC4B6', '#E5484D'], w = 'Balloon', p2 = 'Party';
        const word = (txt, y, k) => `<text x="270" y="${y}" class="l" style="--d:${k * .4}s">${txt.split('').map((c, i) => `<tspan fill="url(#lg${(i + k * 2) % 3})">${c}</tspan>`).join('')}</text>`;
        return `<svg viewBox="0 0 560 230" class="lb3-lsvg"><defs>${['#E5484D', '#FFC53D', '#2EC4B6'].map((c, i) => `<linearGradient id="lg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".92"/></linearGradient>`).join('')}</defs>
            <text x="282" y="44" class="s">Lumi's</text>
            ${word(w, 128, 0)}${word(p2, 214, 1)}
            <path d="M505 178c6 10-8 18 0 30" class="str"/><ellipse cx="505" cy="150" rx="22" ry="27" fill="#E5484D" stroke="#2B2F6B" stroke-width="5"/><path d="M500 176h10l-5 6z" fill="#E5484D" stroke="#2B2F6B" stroke-width="3"/><ellipse cx="497" cy="140" rx="5" ry="9" fill="#fff" opacity=".75" transform="rotate(25 497 140)"/></svg>`;
    }
    function panel(html, title, extra) { S.mode = S.mode === 'play' ? 'play' : 'panel'; setScreen(`<div class="lb3-panel"><div class="lb3-card lb3-in">${title ? `<div class="lb3-hd"><button class="lb3-rb" data-a="menu" aria-label="Back">${ICO.back}</button><h2>${title}</h2>${extra || '<i></i>'}</div>` : ''}${html}</div></div>`); }
    function map() {
        S.mode = 'panel'; clearBoard(); showTop(false); G3.sfx.tap(); const d = data(), N = Math.max(24, Math.ceil((d.lv + 2) / 8) * 8); let h = '';
        const XS = [50, 74, 80, 62, 38, 20, 26, 50], RH = 86;
        for (let w = 0; w < N / 8; w++) {
            const Wd = WORLDS[w % 3], pts = XS.map((x, i) => `${x},${i * RH + RH / 2}`).join(' ');
            let nodes = '';
            for (let k = 0; k < 8; k++) {
                const i = w * 8 + k + 1, L = level(i), s = d.ls[i] || 0, open = i <= d.lv, cur = i === d.lv;
                nodes += `<button class="lb3-cell ${open ? '' : 'lock'} ${cur ? 'now' : ''} ${L.mode === 'sky' ? 'sky' : ''}" style="left:${XS[k]}%;top:${k * RH + RH / 2}px" ${open ? `data-a="go" data-n="${i}"` : 'disabled'} aria-label="Level ${i}${open ? '' : ', locked'}${s ? ', ' + s + ' stars' : ''}"><span>${open ? lvIcon(L) : `<i class="lk">${ICO.lock}</i>`}</span><b>${i}</b>${open ? `<em>${[0, 1, 2].map(q => `<i class="${q < s ? 'on' : ''}"></i>`).join('')}</em>` : ''}${cur ? `<u class="me">${ICO.lumi}</u>` : ''}</button>`;
            }
            const got = STICK.slice(w * 6 % STICK.length, w * 6 % STICK.length + 6).filter(x => d.stickers.indexOf(x) >= 0).length;
            h += `<section class="lb3-wd lb3-wd${w % 3}"><b>${Wd.n}${w >= 3 ? ' ' + (Math.floor(w / 3) + 1) : ''}</b><div class="lb3-path" style="height:${8 * RH}px"><svg viewBox="0 0 100 ${8 * RH}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" /></svg>${nodes}</div><div class="lb3-tent"><i>${ICO.tent}</i><span>Sticker tent</span><em>${ICO.book}<b>${d.stickers.length}</b></em></div></section>`;
        }
        panel(h, 'Levels');
        setTimeout(() => { const e = root && root.querySelector('.lb3-scr .lb3-cell.now'); if (e) e.scrollIntoView({ block: 'center' }); }, 60);
    }
    let bookPg = -1;
    function book(pg) {
        S.mode = 'panel'; G3.sfx.tap(); const d = data(), per = 12, pages = Math.ceil(STICK.length / per);
        if (pg == null) pg = bookPg >= 0 ? bookPg : 0; bookPg = pg = Math.max(0, Math.min(pages - 1, pg));
        const cells = STICK.slice(pg * per, pg * per + per).map(x => d.stickers.indexOf(x) >= 0 ? `<span class="got">${x}</span>` : `<span class="sil" aria-label="Not found yet">${x}</span>`).join('');
        panel(`<div class="lb3-spread"><div class="lb3-book">${cells}</div></div>
            <div class="lb3-pager"><button class="lb3-rb" data-a="pg" data-n="${pg - 1}" ${pg ? '' : 'disabled'} aria-label="Previous page">${ICO.back}</button><span>${[...Array(pages)].map((_, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</span><button class="lb3-rb nx" data-a="pg" data-n="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'} aria-label="Next page">${ICO.back}</button></div>`, 'My stickers', `<span class="lb3-cnt">${ICO.book}<b>${d.stickers.length}/${STICK.length}</b></span>`);
    }
    let shopTab = 0;
    const SHOPIC = { wand: ICO.wand, popper: ICO.popper, slow: ICO.slow, stk: ICO.gift };
    function shop(tab) {
        S.mode = 'panel'; if (tab != null) shopTab = tab; const d = data(), coins = d.coins, giftOk = d.gift !== today(), Tb = SHOP[shopTab];
        const items = Tb.items.map(it => {
            let pr = `${TKI}${it.p}`, on = false, have = '';
            if (it.kind === 'use') have = `<em>${d.inv[it.id] || 0}</em>`;
            else if (it.kind === 'look') { const owned = it.p === 0 || d.own.indexOf(it.id) >= 0, eq = (d.eq[it.slot] || (it.slot === 'hat' ? 'cap' : 'purple')) === it.id; on = eq; pr = eq ? 'Wearing' : owned ? 'Wear' : pr; }
            else if (it.kind === 'now' && !STICK.some(s => d.stickers.indexOf(s) < 0)) pr = esc(it.lockTxt);
            const ic = SHOPIC[it.id] || it.ic;
            return `<button class="lb3-it ${on ? 'on' : ''}" data-a="buy" data-id="${it.id}" aria-label="${esc(it.n)}: ${esc(it.d)}"><span class="ic" ${it.bg ? `style="background:${it.bg}"` : ''}>${ic}${have}</span><b>${esc(it.n)}</b><span class="pr">${pr}</span></button>`;
        }).join('');
        panel(`<button class="lb3-gift ${giftOk ? '' : 'off'}" data-a="gift"><i>${ICO.gift}</i><span><b>${giftOk ? 'Free daily gift' : 'Gift collected today'}</b><small>${giftOk ? `Tap to open: +${GIFT} tickets` : 'Come back tomorrow for a new gift'}</small></span></button>
            <div class="lb3-tabs">${SHOP.map((t, i) => `<button class="${i === shopTab ? 'on' : ''}" data-a="tab" data-n="${i}">${esc(t.n.replace(/^\S+\s/, ''))}</button>`).join('')}</div>
            <div class="lb3-items">${items}</div>`, 'Prize stand', `<span class="lb3-cnt">${TKI}<b>${coins}</b></span>`);
        const c = ui.scr.querySelector('.lb3-card'); if (c && shop._sc) c.scrollTop = shop._sc; shop._sc = 0;
    }
    function buy(id) {
        const d = data(), it = SHOP.reduce((a, t) => a.concat(t.items), []).find(x => x.id === id); if (!it) return;
        const need = n => { G3.sfx.bad(); toast(`You need ${n - d.coins} more tickets`); };
        if (it.kind === 'look') {
            const owned = it.p === 0 || d.own.indexOf(it.id) >= 0;
            if (!owned) { if (d.coins < it.p) return need(it.p); d.coins -= it.p; d.own.push(it.id); G3.sfx.win(); toast(`${it.n} unlocked!`); } else G3.sfx.tap();
            d.eq[it.slot] = it.id; buildLumi(); S.mood = 'cheer'; S.moodT = 1.2;
        } else if (it.kind === 'now') {
            if (!STICK.some(s => d.stickers.indexOf(s) < 0)) { G3.sfx.tap(); toast(it.lockMsg); return; }
            if (d.coins < it.p) return need(it.p); d.coins -= it.p; const miss = STICK.filter(s => d.stickers.indexOf(s) < 0), s = pick(miss); d.stickers.push(s); G3.sfx.win(); G3.fx.confetti(st, LU.root.position.clone().setY(3), { n: 80 });
            save(); tickets(); stickerSheet(s, d); shop(); return;
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); toast(`You can hold up to ${it.max}`); return; }
            if (d.coins < it.p) return need(it.p); d.coins -= it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); toast(`${it.n} +1`);
        }
        save(); tickets(); const c = ui.scr.querySelector('.lb3-card'); shop._sc = c ? c.scrollTop : 0; shop();
    }
    function stickerSheet(s, d) {
        const sh = G3.ui.result(root, { title: 'New sticker!', text: `${d.stickers.length}/${STICK.length} in your book`, buttons: [{ t: 'Yay!', pri: 1 }] });
        const h = sh.el.querySelector('h2'); if (h) h.insertAdjacentHTML('beforebegin', `<div class="lb3-stk"><div><span>${ICO.gift}</span><span class="b">${s}</span></div></div>`); sh.el.classList.add('lb3-res');
    }
    function gift() { const d = data(), t = today(); if (d.gift === t) { G3.sfx.tap(); toast('Your next gift is ready tomorrow'); return; } d.gift = t; d.coins += GIFT; G3.sfx.win(); G3.fx.confetti(st, LU.root.position.clone().setY(3), { n: 70 }); toast(`+${GIFT} tickets!`); save(); tickets(); shop(); }

    /* play */
    function go(n) {
        G3.sfx.tap(); closeSheets(); clearBoard(); const L = S.L = level(n); setWorld(L.world);
        Object.assign(S, { mode: 'play', ti: 0, miss: 0, earn: 0, task: null, busy: false, gold: 0, rushT: RUSH, slow: false, spawnT: .4, cd: L.mode === 'sky' ? 3.3 : 0, cdN: 0, streak: 0, lastX: null, slowmo: 0, hintT: 0, hinted: false, wand: false, paused: false });
        placeLumi(); showTop(true); setScreen('');
        if (L.mode === 'sky') { const d = data(); if (d.inv.slow > 0 && useItem(d, 'slow')) { S.slow = true; later(() => toast('Slow rush!'), 400); } hudRush(); say('Pop the gold balloons! Ready? Go!'); return; }
        S.ti = -1; nextTask();
    }
    function nextTask() {
        S.ti++; S.busy = false; S.hintT = 0; S.wand = false;
        if (S.ti >= TASKS) { levelDone(); return; }
        const Tk = S.task = makeTask(); fillBoard(Tk); hudTask(true); bub('pop');
        preVoice([Tk.line, 'Oops!'].concat(PRAISE.slice(0, 3))); later(() => { if (S.task === Tk && S.mode === 'play') say(Tk.line); }, 450);
    }
    function hudTask(fresh) {
        const d = data(), Tk = S.task, L = S.L; if (!L || !Tk) return; tickets();
        const dots = Array.from({ length: TASKS }, (_, i) => `<i class="${i < S.ti ? 'on' : i === S.ti ? 'cur' : ''}">${ICO.bal}</i>`).join('');
        const items = [['wand', ICO.wand, 'Magic wand'], ['popper', ICO.popper, 'Party popper']].filter(([k]) => (d.inv[k] || 0) > 0);
        const html = `<button class="lb3-bub" data-a="again" aria-label="Hear it again"><span class="ic">${Tk.icon}</span><span class="tx">${esc(Tk.line)}</span>${Tk.need > 1 ? `<span class="cnt">${Tk.got}/${Tk.need}</span>` : ''}<span class="spk">${ICO.spk}</span></button>
            <div class="lb3-dots" aria-label="Task ${S.ti + 1} of ${TASKS}">${dots}</div>
            <div class="lb3-helpers">${items.map(([k, ic, n]) => `<button data-a="use" data-id="${k}" aria-label="${n}">${ic}<em>${d.inv[k]}</em></button>`).join('')}</div>`;
        if (fresh || !ui.scr.querySelector('.lb3-bub')) setScreen(html);
        else { const c = ui.scr.querySelector('.lb3-bub .cnt'); if (c) c.textContent = Tk.got + '/' + Tk.need; const hp = ui.scr.querySelector('.lb3-helpers'); if (hp) hp.innerHTML = items.map(([k, ic, n]) => `<button data-a="use" data-id="${k}" aria-label="${n}">${ic}<em>${d.inv[k]}</em></button>`).join(''); }
        if (top) top.pills.lv.set(L.n);
    }
    function hudRush() {
        if (!S.L) return; tickets(); if (top) top.pills.lv.set(S.L.n);
        const g = ui.scr.querySelector('.lb3-rush .gd b');
        if (g) { g.textContent = S.gold; const p = g.parentNode; p.classList.remove('up'); void p.offsetWidth; p.classList.add('up'); return; }
        setScreen(`<div class="lb3-rush lb3-in"><span class="gd"><span class="lb3-ti">${ICO.star}</span><b>${S.gold}</b></span><span class="lbl">Pop the gold balloons!</span><span class="tm"><i></i></span></div>
            ${S.cd > 0 ? `<div class="lb3-cd" aria-hidden="true"><div class="ex"><span class="g"><i class="lb3-sw gold"></i><b>Yes!</b></span><span class="n"><i class="lb3-sw storm"></i><b>No!</b></span></div><div class="num"></div></div>` : ''}`);
        ui.time = ui.scr.querySelector('.lb3-rush .tm i'); ui.rush = ui.scr.querySelector('.lb3-rush'); ui.tp = -1;
    }
    function bub(s) { const b = ui.scr.querySelector('.lb3-bub'); if (!b) return; b.classList.remove('ok', 'no', 'pop'); void b.offsetWidth; b.classList.add(s); }
    function useHelper(k) {
        if (S.mode !== 'play' || S.busy || !S.task || S.paused) return; const d = data(); if (!useItem(d, k)) return; SFX.chime();
        if (k === 'wand') { S.wand = true; say(S.task.line); }
        else if (k === 'popper') { S.balloons.forEach(b => { if (!b.spec.ok && (b.st === 'idle' || b.st === 'in')) pop(b); }); }
        hudTask();
    }
    function levelDone() {
        S.mode = 'done'; S.task = null; showTop(false); const d = data(), L = S.L, sky = L.mode === 'sky';
        const stars = sky ? (S.gold >= 12 ? 3 : S.gold >= 7 ? 2 : 1) : (S.miss <= 1 ? 3 : S.miss <= 4 ? 2 : 1), prev = d.ls[L.n] || 0, bonus = stars * 4;
        d.ls[L.n] = Math.max(prev, stars); d.rounds = (d.rounds || 0) + 1; d.coins += bonus; S.earn += bonus; if (L.n >= d.lv) d.lv = L.n + 1;
        let stk = null, isNew = false; if (stars === 3 && prev < 3) { const miss = STICK.filter(s => d.stickers.indexOf(s) < 0); stk = miss.length ? pick(miss) : pick(STICK); isNew = miss.length > 0; if (isNew) d.stickers.push(stk); }
        try { if (typeof kgPoints === 'function') kgPoints(6 + stars * 3, `Balloon Party · level ${L.n} · ${'★'.repeat(stars)}`); } catch (e) { }
        try { if (typeof streakHit === 'function') streakHit(d); } catch (e) { }
        save(); tickets();
        G3.sfx.win(); S.mood = 'cheer'; S.moodT = 2.5; say(stars === 3 ? 'Hooray! Three stars! You are a superstar!' : stars === 2 ? 'Great job! Two stars!' : 'Good job! Try again for more stars!');
        /* the beat: slow-mo, camera push to Lumi, hat toss, fast bulb chase, confetti cannons from both posts */
        const c = G.cam, lu = G.lumi, hw = G.bw / 2, big = st.tier === 'low' ? 50 : 110; S.slowmo = G3.REDUCED ? 0 : .3;
        G.dcam = { p: [lerp(c.p[0], lu.x, .28), c.p[1] - .4, c.p[2] * .86], tg: [lerp(c.tg[0], lu.x, .28), c.tg[1] - .5, 0] };
        if (LU && LU.hat && !G3.REDUCED) { LU.hatT = 0; }
        [-1, 1].forEach((sg, i) => later(() => { if (S.open && st) { cannon(sg * (hw + .55), G.wallTop + 1.2, 3.0, -sg, big / 2 + 10); SFX.pop(); } }, 120 + i * 140));
        later(() => { if (S.open && st) G3.fx.confetti(st, { x: c.tg[0], y: G.wallTop, z: 3.4 }, { n: big, speed: 4.5, up: 1 }); }, 520);
        S.balloons.forEach(b => { if (b.st !== 'pop' && b.st !== 'swell') { b.st = 'away'; b.t = 0; b.vy = rnd(2.5, 3.5); } });
        setScreen('');
        later(() => {
            if (S.mode !== 'done') return;
            const text = stk ? (isNew ? 'A new sticker for your book!' : 'You have every sticker!') + ` ${d.stickers.length}/${STICK.length}` : sky ? `You popped ${S.gold} gold balloon${S.gold === 1 ? '' : 's'}.` : stars < 3 ? 'Get three stars to win a sticker.' : 'You already won the sticker here.';
            const sh = G3.ui.result(root, {
                title: stars === 3 ? 'Superstar!' : stars === 2 ? 'Great job!' : 'Good try!', text, stars,
                buttons: [{ t: 'Next level', pri: 1, on: () => go(L.n + 1) }, { t: 'Play again', ghost: 1, on: () => go(L.n) }, { t: 'Levels', ghost: 1, on: () => map() }]
            });
            sh.el.classList.add('lb3-res'); S.sheet = sh;
            const card = sh.el.querySelector('.g3-card'), bt = card.querySelectorAll('.g3-btn');
            if (bt[0]) bt[0].innerHTML = `<span>Next</span>${ICO.next}`;
            if (bt[1]) { bt[1].innerHTML = ICO.again; bt[1].setAttribute('aria-label', 'Play again'); bt[1].classList.add('rd'); }
            if (bt[2]) { bt[2].innerHTML = ICO.map; bt[2].setAttribute('aria-label', 'Levels'); bt[2].classList.add('rd'); }
            const h2 = card.querySelector('h2'); if (h2) h2.insertAdjacentHTML('beforebegin', '<div class="lb3-rib" aria-hidden="true"></div>');
            const p = card.querySelector('p'); if (p) p.insertAdjacentHTML('afterend', `<div class="lb3-earn">${TKI}<b>+0</b><span>tickets</span></div>`);
            /* ticket count-up */
            const eb = card.querySelector('.lb3-earn b'), tot = S.earn, t0 = performance.now() + 900;
            const tick = () => { if (!eb.isConnected) return; const k = clamp((performance.now() - t0) / 800, 0, 1); eb.textContent = '+' + Math.round(tot * k); if (k < 1) requestAnimationFrame(tick); else { SFX.chime(1.2); const e = card.querySelector('.lb3-earn'); e.classList.add('done'); } };
            requestAnimationFrame(tick);
            if (stk) { const h = sh.el.querySelector('h2'); if (h) h.insertAdjacentHTML('afterend', `<div class="lb3-stk"><div><span>${ICO.gift}</span><span class="b">${stk}</span></div></div>`); later(() => SFX.chime(), 1100); }
        }, 1500);
    }
    function closeSheets() { root && root.querySelectorAll('.g3-sheet').forEach(s => s.remove()); S.sheet = null; }
    function pause() {
        if (S.mode !== 'play' || S.paused) return; S.paused = true; stopVoice();
        G3.ui.result(root, { title: 'Paused', text: S.L ? `Level ${S.L.n} · ${lvName(S.L)}` : '', buttons: [{ t: 'Resume', pri: 1, on: () => { S.paused = false; if (S.task) say(S.task.line); } }, { t: 'Levels', ghost: 1, on: () => { S.paused = false; map(); } }, { t: 'Home', ghost: 1, on: () => { S.paused = false; menu(); } }] });
    }
    function onClick(ev) {
        const b = ev.target.closest('[data-a]'); if (!b || !root.contains(b)) return; const a = b.getAttribute('data-a'), n = +b.getAttribute('data-n'), id = b.getAttribute('data-id'); ac();
        if (a === 'go') go(n); else if (a === 'map') map(); else if (a === 'shop') { G3.sfx.tap(); shop(0); } else if (a === 'book') book(); else if (a === 'menu') { G3.sfx.tap(); menu(); }
        else if (a === 'tab') { G3.sfx.tap(); shop(n); } else if (a === 'pg') book(n); else if (a === 'pat') { const d = data(); d.pat = !d.pat; save(); G3.sfx.tap(); menu(); } else if (a === 'buy') buy(id); else if (a === 'gift') gift();
        else if (a === 'again') { if (S.task) { say(S.task.line); S.mood = 'cheer'; S.moodT = .5; } } else if (a === 'use') useHelper(id);
    }
    function onX() { if (S.mode === 'play' || S.mode === 'done' || S.mode === 'panel') { if (S.mode === 'play') { stopVoice(); } menu(); } else close(); }

    /* ================= open / close ================= */
    async function open(opts) {
        opts = opts || {};
        if (S.open) return;
        if (!G3.glOk()) { if (typeof W.kgOpen === 'function') W.kgOpen('balloon'); return; }
        css(); root = G3.ui.root('g3-balloon', { label: "Lumi's Balloon Party", a: '#d6244a', b: '#b0183a', c: '#ffd23f' });
        S.open = true; const doneL = G3.ui.loading(root);
        prevPause = W.__spPause; W.__spPause = true;
        try { history.pushState({ g3: 'balloon' }, ''); } catch (e) { }
        popHandler = () => close(true); W.addEventListener('popstate', popHandler);
        keyHandler = (e) => { if (/^[1-9]$/.test(e.key) && S.mode === 'play' && !S.paused && !root.querySelector('.g3-sheet')) { e.preventDefault(); keyPick(+e.key); return; } if (e.key === 'Escape') { e.preventDefault(); const s = root.querySelector('.g3-sheet'); if (s) { const b = s.querySelector('.g3-btn'); if (b) b.click(); } else onX(); } }; W.addEventListener('keydown', keyHandler); hideHandler = () => { if (D.hidden) pause(); }; D.addEventListener('visibilitychange', hideHandler);
        try { await G3.load(); } catch (e) { doneL(); close(); if (typeof W.kgOpen === 'function') W.kgOpen('balloon'); return; }
        if (!S.open) return;
        T = W.THREE; PV = new T.Vector3();
        try {
            st = G3.stage(root, { fov: 40, post: true, vignette: { offset: 1.05, darkness: 1.0 }, bloom: { strength: .2, radius: .5, threshold: .95 }, exposure: 1 });
        } catch (e) { console.error(e); doneL(); close(); if (typeof W.kgOpen === 'function') W.kgOpen('balloon'); return; }
        geos(); buildWorld(); buildStrings(); buildShards();
        G = layoutGrid(); buildBooth(); fitCamera(); setWorld(level(data().lv).world, true);
        CAM.p = new T.Vector3(G.mcam.p[0], G.mcam.p[1] + 3, G.mcam.p[2] + 6); CAM.tg = new T.Vector3(G.mcam.tg[0], G.mcam.tg[1], 0);
        buildLumi(); placeLumi(true);
        st.onResize = () => { if (!G) return; const ng = layoutGrid(); const rebuild = ng.key !== G.key; G = ng; if (rebuild) { buildBooth(); const bl = S.balloons.filter(b => b.st !== 'rise' && b.st !== 'away' && b.st !== 'pop'), L = taskLayout(bl.length || 1); bl.forEach((b, i) => { b.slot = L.idx[i]; b.base = L.pos[i].slice(); b.bs = L.bs; b.sc = L.bs / BS; }); } fitCamera(); placeLumi(); };
        /* HUD */
        ui = {}; const pauseB = G3.ui.el('button', 'g3-ib', G3.ui.ICON.pause); pauseB.setAttribute('aria-label', 'Pause'); pauseB.onclick = () => { G3.sfx.tap(); pause(); }; ui.pauseB = pauseB;
        ui.scr = G3.ui.el('div', 'lb3-scr'); root.appendChild(ui.scr);
        top = G3.ui.topbar(root, [{ k: 'lv', icon: `<span class="lb3-ti">${ICO.bal}</span>`, v: data().lv, label: '' }, { k: 'tk', icon: TKI, v: data().coins }], onX, { extra: [pauseB] });
        top.pills.lv.el.setAttribute('aria-label', 'Level'); top.pills.tk.el.setAttribute('aria-label', 'Tickets');
        root.addEventListener('click', onClick); st.canvas.addEventListener('pointerdown', onDown);
        st.add(frame); st.start(); preVoice(HELLO);
        S.helloDone = false; menu();
        if (opts.level) go(+opts.level);
        setTimeout(doneL, 200);
    }
    function close(fromPop) {
        if (!S.open) return; S.open = false;
        timers.forEach(clearTimeout); timers = []; stopVoice();
        if (popHandler) W.removeEventListener('popstate', popHandler); popHandler = null;
        if (keyHandler) W.removeEventListener('keydown', keyHandler); keyHandler = null; if (hideHandler) D.removeEventListener('visibilitychange', hideHandler); hideHandler = null;
        try { if (st) { st.canvas.removeEventListener('pointerdown', onDown); clearBoard(); st.dispose(); } } catch (e) { console.error(e); }
        texCache.forEach(t => t.dispose()); texCache.clear();
        Object.keys(GEO).forEach(k => { try { GEO[k].dispose(); } catch (e) { } delete GEO[k]; }); Object.keys(DM).forEach(k => delete DM[k]); Object.keys(WV).forEach(k => delete WV[k]);
        STR.im = null; SH.im = null; SH.P = []; SH.i = 0; CF.im = null; CF.P = []; FXP.length = 0; S.loose = []; LU = null; G = null; st = null; WB.cur = null; WB.k = 1; S.world = -1; S.balloons = []; S.darts = []; S.mode = 'menu'; S.L = null; S.task = null;
        if (AC) { try { AC.close(); } catch (e) { } AC = null; }
        if (root) { root.removeEventListener('click', onClick); root.remove(); } root = null; ui = null; top = null;
        W.__spPause = prevPause;
        if (!fromPop) { try { if (history.state && history.state.g3 === 'balloon') history.back(); } catch (e) { } }
        try { if (typeof W.gmRender === 'function') W.gmRender(); else if (typeof gmRender === 'function') gmRender(); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'balloon' } }));
    }

    W.G3G = W.G3G || {};
    W.G3G.balloon = { open, close: () => close(false), root: '#g3-balloon', _fs: () => st && st.frameStats, _s: S, _level: level, _pos: (b) => { const bx = st.canvas.getBoundingClientRect(), p = scr(b.g.position.x, b.g.position.y, b.g.position.z); return { x: p.x + bx.left, y: p.y + bx.top }; } };
})();
