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
        chime() { osc('sine', 1568, 0, .5, .12); osc('sine', 2093, 0, .6, .09, .07); }
    };

    /* ================= state ================= */
    const S = { envTok: 0, open: false, mode: 'menu', balloons: [], darts: [], L: null, task: null, ti: 0, miss: 0, talk: false, mood: '', moodT: 0, hintT: 0, hinted: false, earn: 0, gold: 0, busy: false, wand: false, paused: false, rushT: 0, spawnT: 0, slow: false, t: 0, world: -1 };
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
        sign: () => tex('sign', 1024, 256, (x, w, h) => {
            x.fillStyle = '#1b1740'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#30246e'); g.addColorStop(1, '#1b1740'); x.fillStyle = g; rr(x, 6, 6, w - 12, h - 12, 70); x.fill();
            x.lineWidth = 16; x.strokeStyle = '#ffcf3a'; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#a8740e'; rr(x, 22, 22, w - 44, h - 44, 56); x.stroke();
            for (let i = 0; i < 24; i++) { const u = 70 + i * (w - 140) / 23;[38, h - 38].forEach(y => { const rg = x.createRadialGradient(u, y, 1, u, y, 11); rg.addColorStop(0, '#fffbe6'); rg.addColorStop(.6, '#ffe08a'); rg.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = rg; x.beginPath(); x.arc(u, y, 11, 0, TAU); x.fill(); }); }
            x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 96; x.font = '900 ' + fs + 'px ' + ROUND; while (x.measureText("LUMI'S BALLOON PARTY").width > w - 250 && fs > 40) { fs -= 3; x.font = '900 ' + fs + 'px ' + ROUND; } x.lineJoin = 'round';
            x.lineWidth = 22; x.strokeStyle = '#9e1c2c'; x.strokeText("LUMI'S BALLOON PARTY", w / 2, h / 2 + 4);
            x.lineWidth = 10; x.strokeStyle = '#e63946'; x.strokeText("LUMI'S BALLOON PARTY", w / 2, h / 2 + 4);
            const tg = x.createLinearGradient(0, h / 2 - 40, 0, h / 2 + 40); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#ffe7a3'); x.fillStyle = tg; x.fillText("LUMI'S BALLOON PARTY", w / 2, h / 2 + 4);
        }),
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
            const disc = (a) => { x.save(); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 8; x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.fill(); x.restore(); };
            if (topic === 'numbers') { disc(.95); x.fillStyle = '#1d1b3a'; x.font = '900 130px ' + ROUND; x.fillText(item[1], 128, 116); const n = +item[1]; x.fillStyle = '#f59e0b'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(128 + (i - (n - 1) / 2) * (n > 6 ? 19 : 26), 204, n > 6 ? 8 : 10, 0, TAU); x.fill(); } return; }
            if (topic === 'shapes') { disc(.9); x.save(); x.translate(128, 128); x.scale(.78, .78); x.translate(-128, -128); shapePath(x, item[0]); x.fillStyle = '#f472b6'; x.fill(); x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = '#1d1b3a'; x.stroke(); x.restore(); return; }
            if (topic === 'letters') { disc(.95); x.fillStyle = '#1d1b3a'; x.font = '900 118px ' + ROUND; x.fillText(item[0] + item[0].toLowerCase(), 128, 136); return; }
            if (topic === 'gold') { x.font = '168px ' + EMOJI; x.fillText('⭐', 128, 142); return; }
            if (topic === 'storm') { x.font = '160px ' + EMOJI; x.fillText('⛈️', 128, 142); return; }
            disc(.82); x.font = '150px ' + EMOJI; x.fillText(item[1], 128, 140);
        });
    }

    /* ================= geometry ================= */
    const BPROF = [[0, -1.34], [.07, -1.33], [.1, -1.27], [.085, -1.21], [.045, -1.17], [.05, -1.12], [.1, -1.05], [.2, -.96], [.36, -.82], [.56, -.62], [.76, -.36], [.92, -.06], [.99, .22], [.98, .48], [.9, .72], [.74, .92], [.52, 1.06], [.28, 1.14], [0, 1.17]];
    const bR = y => { for (let i = 1; i < BPROF.length; i++) if (y <= BPROF[i][1]) { const a = BPROF[i - 1], b = BPROF[i], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return 0; };
    const GEO = {};
    function geos() {
        /* smooth balloon profile: resample with a spline for a soft latex silhouette */
        const pts = BPROF.map(p => new T.Vector2(p[0], p[1])), curve = new T.SplineCurve(pts), sm = curve.getPoints(64); sm[0].x = 0; sm[sm.length - 1].x = 0;
        GEO.balloon = new T.LatheGeometry(sm, st.tier === 'low' ? 32 : 48);
        /* label patch hugging the front of the balloon */
        const n = 16, y0 = -.34, y1 = .76, aw = .58, P = [], N = [], U = [], I = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const y = y1 - (y1 - y0) * j / n, a = (i / n - .5) * 2 * aw, r = bR(y) + .014, dr = (bR(y + .01) - bR(y - .01)) / .02, l = Math.hypot(1, dr); P.push(Math.sin(a) * r, y, Math.cos(a) * r); N.push(Math.sin(a) / l, -dr / l, Math.cos(a) / l); U.push(i / n, 1 - j / n); }
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); lg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); lg.setIndex(I); GEO.label = lg;
        GEO.sph = new T.SphereGeometry(1, 32, 24); GEO.sphLo = new T.SphereGeometry(1, 12, 8);
        GEO.str = new T.CylinderGeometry(.013, .013, 1, 5, 1, true); GEO.str.translate(0, .5, 0);
        GEO.shard = new T.SphereGeometry(.32, 5, 3, 0, 1.1, .9, .9);
        GEO.shaft = new T.CylinderGeometry(.026, .026, .72, 8); GEO.barrel = new T.CylinderGeometry(.06, .048, .3, 14); GEO.barrel.translate(0, .2, 0);
        GEO.tip = new T.ConeGeometry(.028, .26, 8); GEO.tip.translate(0, .49, 0);
        const fin = new T.BoxGeometry(.22, .3, .008); fin.translate(.12, -.34, 0); GEO.fins = T.mergeGeometries([fin, fin.clone().rotateY(TAU / 3), fin.clone().rotateY(-TAU / 3)]);
        GEO.bulb = new T.SphereGeometry(.075, 10, 8); GEO.flag = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.28, 0, 0, .28, 0, 0, 0, -.5, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; })();
        GEO.rbox = new T.RoundedBoxGeometry(1, 1, 1, 3, .12);
        GEO.cyl = new T.CylinderGeometry(1, 1, 1, 24); GEO.cone = new T.ConeGeometry(1, 1, 24);
    }
    const MAT = {};
    function std(o) { return new T.MeshStandardMaterial(o); }
    function phys(o) { return new T.MeshPhysicalMaterial(o); }
    function mesh(g, m, o) { const x = new T.Mesh(g, m); o = o || {}; if (o.p) x.position.set(o.p[0], o.p[1], o.p[2]); if (o.r) x.rotation.set(o.r[0], o.r[1], o.r[2]); if (o.s) { if (typeof o.s === 'number') x.scale.setScalar(o.s); else x.scale.set(o.s[0], o.s[1], o.s[2]); } x.castShadow = o.cast !== false && st.tier !== 'low'; x.receiveShadow = !!o.recv; return x; }

    function RB(w, h, d, r) { const g = new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r || .08, w / 2.2, h / 2.2, d / 2.2)); g.userData.own = 1; return g; }
    function bmesh(w, h, d, r, m, o) { const x = mesh(RB(w, h, d, r), m, o); x.userData.own = 1; return x; }
    /* ================= world: sky, fair, lights ================= */
    const WV = {};
    function buildWorld() {
        const sc = st.scene;
        WV.sky = G3.H.sky(st, WORLDS[0].top, WORLDS[0].bot, { r: 160, pow: .55 });
        sc.fog = new T.Fog(WORLDS[0].fog, 60, 190);
        const L = G3.H.studio(st, { shadowSize: 13 }); WV.hemi = L.hemi; WV.key = L.key; WV.rim = L.rim; WV.key.target.position.set(0, 4, 0); sc.add(WV.key.target);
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
        const cg = T.mergeGeometries([[0, 0, 0, 3], [3, -.6, .3, 2.3], [-3, -.7, 0, 2.2], [1.4, 1.4, -.4, 2.2], [-1.6, 1, .3, 1.8]].map(([x, y, z, r]) => { const g = new T.SphereGeometry(r, 14, 10); g.translate(x, y, z); return g; }));
        WV.clouds = [[-50, 38, -120], [10, 46, -135], [60, 34, -115], [-15, 30, -105], [90, 50, -140]].map(([x, y, z], i) => { const c = mesh(cg, WV.cloudMat, { p: [x, y, z], s: [1.4 + i % 2 * .5, 1, 1], cast: false }); sc.add(c); return { m: c, x, sp: .4 + i * .13 }; });
        buildFair();
    }
    function buildFair() {
        const sc = st.scene, g = new T.Group(); sc.add(g); WV.fair = g;
        /* ferris wheel */
        const fw = new T.Group(); fw.position.set(-26, 13.5, -40); g.add(fw); WV.wheel = fw;
        const metal = std({ color: 0xf1f2f7, metalness: .6, roughness: .32 });
        const rimG = new T.Group(); fw.add(rimG); WV.rimG = rimG; const R = 11;
        [-1, 1].forEach(z => rimG.add(mesh(new T.TorusGeometry(R, .17, 8, 72), metal, { p: [0, 0, z], cast: false })));
        const spoke = new T.CylinderGeometry(.07, .07, R, 6); spoke.translate(0, R / 2, 0);
        const spokes = new T.InstancedMesh(spoke, metal, 32), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
        for (let i = 0; i < 32; i++) { e.set(0, 0, (i % 16) / 16 * TAU); q.setFromEuler(e); v.set(0, 0, i < 16 ? -1 : 1); m4.compose(v, q, one); spokes.setMatrixAt(i, m4); } rimG.add(spokes);
        fw.add(mesh(GEO.cyl, metal, { r: [Math.PI / 2, 0, 0], s: [.7, 2.8, .7], cast: false }));
        const legG = new T.CylinderGeometry(.22, .3, 15.6, 8);[-1, 1].forEach(s => [-1.5, 1.5].forEach(z => { const l = mesh(legG, metal, { p: [s * 3.7, -7.2, z], r: [0, 0, s * .25], cast: false }); fw.add(l); }));
        const rl = new T.InstancedMesh(GEO.bulb, WV.bulbMatB = new T.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false, fog: false }), 48);
        for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; m4.makeScale(2.4, 2.4, 2.4); m4.setPosition(Math.cos(a) * R, Math.sin(a) * R, 1.25); rl.setMatrixAt(i, m4); } rimG.add(rl);
        const GC = [0xe63946, 0xffd23f, 0x2ec4b6, 0x6a4c93]; WV.gond = [];
        for (let i = 0; i < 12; i++) { const gd = new T.Group(); fw.add(gd); const m = std({ color: GC[i % 4], roughness: .4, metalness: .1 }); gd.add(mesh(GEO.rbox, m, { p: [0, -1.1, 0], s: [1.5, 1.25, 1.5], cast: false })); gd.add(mesh(GEO.cone, metal, { p: [0, -.22, 0], s: [1.05, .55, 1.05], cast: false })); WV.gond.push(gd); }
        /* striped tents */
        [[17, -26, 3.4, '#e63946'], [-6, -46, 4.2, '#2ec4b6'], [30, -50, 5, '#6a4c93'], [-40, -24, 3.6, '#ff9f1c'], [44, -30, 3.2, '#1e6fd9']].forEach(([x, z, r, c]) => {
            const t = new T.Group(); t.position.set(x, 0, z); g.add(t); const m = std({ map: TX.stripes('#fffaf0', c, 16, 1), roughness: .75 });
            t.add(mesh(GEO.cyl, m, { p: [0, r * .45, 0], s: [r, r * .9, r], cast: false })); t.add(mesh(GEO.cone, m, { p: [0, r * .9 + r * .5, 0], s: [r * 1.18, r, r * 1.18], cast: false }));
            t.add(mesh(GEO.cyl, metal, { p: [0, r * 2.2, 0], s: [.06, 1.1, .06], cast: false })); t.add(mesh(GEO.flag, std({ color: 0xffd23f, side: T.DoubleSide, roughness: .6 }), { p: [.0, r * 2.72, 0], r: [0, 0, Math.PI / 2], s: [1.2, 1.2, 1], cast: false }));
        });
        /* trees */
        const crownG = T.mergeGeometries([[0, 3.6, 0, 1.7], [1, 3.1, .3, 1.2], [-.9, 3.2, -.3, 1.25], [.1, 4.4, -.2, 1.15]].map(([x, y, z, r]) => { const s = new T.IcosahedronGeometry(r, 2); s.translate(x, y, z); return s; }));
        const trunkG = new T.CylinderGeometry(.16, .26, 3.2, 8); trunkG.translate(0, 1.6, 0);
        const leafA = std({ color: 0x5f9e3f, roughness: .85 }), leafB = std({ color: 0x4f8a37, roughness: .85 }), bark = std({ color: 0x7a5a40, roughness: .95 });
        [[-12, -10], [12.5, -12], [-24, -18], [24, -20], [-15, -55], [9, -60], [36, -36], [-42, -44], [-19, -8], [19, -6]].forEach(([x, z], i) => { const t = new T.Group(); t.position.set(x, 0, z); t.rotation.y = i * 1.3; t.scale.setScalar(1.15 + (i % 3) * .2); g.add(t); t.add(mesh(trunkG, bark, { cast: i < 4 })); t.add(mesh(crownG, i % 2 ? leafA : leafB, { cast: i < 4 })); });
        /* hot air balloons */
        WV.hab = [[-36, 32, -100, 0], [30, 40, -125, 1], [6, 52, -150, 2]].map(([x, y, z, k]) => { const h = new T.Group(); h.position.set(x, y, z); h.scale.setScalar(4.2); g.add(h); h.add(mesh(GEO.balloon, std({ map: TX.env(k), roughness: .55 }), { s: [1.25, 1.3, 1.25], cast: false })); h.add(mesh(GEO.rbox, std({ color: 0x8a5a32, roughness: .9 }), { p: [0, -2.15, 0], s: [.42, .34, .42], cast: false })); return { g: h, x, y, ph: k * 2 }; });
    }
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
        st.scene.fog.color.copy(c.fog); st.scene.fog.near = c.fn; st.scene.fog.far = c.ff;
        WV.key.color.copy(c.key); WV.key.intensity = c.keyI; WV.key.position.set(c.kp[0], c.kp[1], c.kp[2]);
        WV.hemi.color.copy(c.hs); WV.hemi.groundColor.copy(c.hg); WV.hemi.intensity = c.hI; WV.rim.intensity = .5 + c.stars * .5;
        st.renderer.toneMappingExposure = c.exp; st.scene.environmentIntensity = c.env;
        WV.pts.forEach(p => p.intensity = c.pt); WV.stars.material.opacity = c.stars;
        WV.sun.material.color.copy(c.sun); WV.sun.scale.setScalar(c.sunS * 2.4); WV.sun.position.set(c.sp[0], c.sp[1], c.sp[2]);
        WV.sunCore.material.color.copy(c.sun); WV.sunCore.scale.setScalar(c.sunS * .55); WV.sunCore.position.set(c.sp[0], c.sp[1], c.sp[2] + 1);
        WV.cloudMat.color.copy(c.cloud); WV.cloudMat.emissive.copy(c.cloud); WV.cloudMat.emissiveIntensity = .2 + (1 - c.stars) * .15;
        WCUR.bulb = c.bulb; if (WV.bulbMatB) WV.bulbMatB.color.setRGB(1, .86, .5).multiplyScalar(.6 + c.bulb * .55);
        if (st.bloom) { st.bloom.strength = c.bloom; st.bloom.threshold = c.bt; }
    }

    /* ================= booth (sized to the balloon grid) ================= */
    function layoutGrid() {
        const w = st.w, h = st.h, asp = w / h, port = asp < .95;
        const cols = port ? 3 : asp > 1.38 ? 5 : 4, rows = port ? 4 : 3, sx = 2.3, sy = 2.62;
        const bw = cols * sx + .8, wallBot = 1.75, y0 = wallBot + 1.32, bh = 1.32 + (rows - 1) * sy + 1.28, wallTop = wallBot + bh;
        const slots = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([(c - (cols - 1) / 2) * sx, y0 + (rows - 1 - r) * sy, .78]);
        const signW = Math.min(bw * .92, 10.5), signH = signW / 4, signY = wallTop + 1.35 + signH / 2;
        const lumi = port ? { x: -bw / 2 + 1.0, z: 3.6, s: 1.05 } : { x: -(bw / 2 + 2.0), z: 2.6, s: 1.35 };
        const xmin = port ? -(bw / 2 + .85) : lumi.x - 1.25, xmax = bw / 2 + .85, ymin = port ? -.75 : -.35, ymax = signY + signH / 2 + .15;
        return { cols, rows, sx, sy, bw, bh, wallBot, wallTop, slots, signW, signH, signY, port, asp, lumi, xmin, xmax, ymin, ymax, key: cols + 'x' + rows };
    }
    function fitCamera() {
        const fov = 40, t = Math.tan(fov * Math.PI / 360), h = st.h, asp = st.w / h, rt = (G.port ? 182 : 178), rb = G.port ? 20 : 16, f = Math.max(.5, 1 - (rt + rb) / h);
        const Hh = (G.ymax - G.ymin) / 2, Ww = (G.xmax - G.xmin) / 2, d = Math.max(Hh / (t * f * .97), Ww / (t * asp * .95)) + 1.2;
        const hh = d * t, off = (rt - rb) / 2 / (h / 2) * hh, cx = (G.xmin + G.xmax) / 2, cy = (G.ymin + G.ymax) / 2 + off;
        st.camera.fov = fov; st.camera.near = .5; st.camera.far = 400; st.camera.updateProjectionMatrix();
        G.cam = { p: [cx, cy + d * .08, d], tg: [cx, cy, 0], d, t };
        const wide = asp > 1.2; G.mcam = G.port ? { p: [0, 6.4, 30], tg: [0, 5.2, 0] } : wide ? { p: [5.6, 6.2, 27], tg: [5.0, 6.2, 0] } : { p: [1.5, 5.6, 26], tg: [1.2, 5.6, 0] };
    }
    function buildBooth() {
        if (WV.booth) { st.scene.remove(WV.booth); WV.booth.traverse(o => { if (o.geometry && (o.userData.own || o.geometry.userData.own)) o.geometry.dispose(); const m = o.material; if (m && !m.userData.keep) { if (m.map && !m.map.userData.cached) m.map.dispose(); m.dispose(); } }); }
        const b = new T.Group(); WV.booth = b; st.scene.add(b); const bw = G.bw, hw = bw / 2, wb = G.wallBot, wt = G.wallTop, bh = G.bh;
        const cork = TX.cork().clone(); cork.needsUpdate = true; cork.userData.cached = 0; cork.repeat.set(bw / 3, bh / 3); cork.wrapS = cork.wrapT = T.RepeatWrapping;
        const own = o => { o.userData.own = 1; return o; };
        b.add(bmesh(bw, bh, .26, .06, std({ map: cork, bumpMap: cork, bumpScale: 1.2, roughness: .92, color: 0xf2dcc0 }), { p: [0, wb + bh / 2, 0], recv: true }));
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
        const cupX = hw - .2, cup = new T.Group(); cup.position.set(cupX, 1.6, 2.0); b.add(cup);
        cup.add(mesh(new T.CylinderGeometry(.22, .18, .42, 18, 1, true), std({ color: 0xc8ced8, metalness: .9, roughness: .3, side: T.DoubleSide }), { p: [0, .21, 0] }));
        for (let i = 0; i < 4; i++) { const d = dartMesh(i); d.scale.setScalar(.8); d.position.set(Math.cos(i * 1.7) * .07, .45, Math.sin(i * 1.7) * .07); d.rotation.set(Math.PI + rnd(-.15, .15), 0, rnd(-.2, .2)); cup.add(d); }
        /* awning: sloped striped canvas + scalloped valance */
        const aw = bw + 1.7, ab = wt + .55, az = 2.75;
        const aT = TX.stripes('#fffaf0', '#e2323f', 16, 1).clone(); aT.needsUpdate = true; aT.userData.cached = 0; aT.wrapS = aT.wrapT = T.RepeatWrapping; aT.repeat.set(aw / 4.2, 1);
        const ag = own(new T.PlaneGeometry(aw, 3.1, 24, 6)); { const p = ag.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (y + 1.55) / 3.1; p.setZ(i, -Math.cos(x / aw * Math.PI * 16) * .045 - Math.sin(k * Math.PI) * .12); } ag.computeVertexNormals(); }
        const awm = mesh(ag, std({ map: aT, roughness: .72, side: T.DoubleSide }), { p: [0, ab + .7, az / 2 - .05], r: [-Math.PI / 2 + .42, 0, 0] }); b.add(awm);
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
        if (st.tier === 'low') b.add(mesh(own(new T.PlaneGeometry(bw + 2.5, 4)), new T.MeshBasicMaterial({ map: TX.blob(), transparent: true, depthWrite: false, opacity: .5 }), { p: [0, .02, 1.4], r: [-Math.PI / 2, 0, 0], cast: false }));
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
    function lumiPos() { if (S.mode === 'menu' || S.mode === 'panel') return G.port ? { x: 0, y: 1.6, z: 4.4, s: 1.3 } : { x: G.asp > 1.2 ? -1.2 : 0, y: 1.6, z: 4.4, s: 1.45 }; return { x: G.lumi.x, y: 0, z: G.lumi.z, s: G.lumi.s }; }
    function placeLumi(instant) { const p = lumiPos(); if (!LU.pos) LU.pos = { x: G3.spring(p.x, 'gentle'), y: G3.spring(p.y, 'gentle'), z: G3.spring(p.z, 'gentle'), s: G3.spring(p.s, 'gentle') }; ['x', 'y', 'z', 's'].forEach(k => instant ? LU.pos[k].set(p[k]) : LU.pos[k].to(p[k])); }
    function lumiFrame(dt, t) {
        const L = LU; if (!L) return; const P = L.pos;
        ['x', 'y', 'z', 's'].forEach(k => P[k].step(dt));
        L.root.position.set(P.x.x, P.y.x, P.z.x); L.root.scale.setScalar(P.s.x);
        if (S.moodT > 0) S.moodT -= dt; else if (S.mood) S.mood = '';
        const menu = S.mode === 'menu' || S.mode === 'panel', m = S.mood;
        /* targets per pose */
        let f0 = .18, f1 = .18, tilt = 0, brow = 0;
        if (m === 'cheer') { f0 = 2.3 + Math.sin(t * 16) * .35; f1 = 2.3 + Math.sin(t * 16 + 1) * .35; L.hopT -= dt; if (L.hopT <= 0) { L.hopT = .45; L.sp.hop.v += 5.5; L.sp.sq.v -= 3; } }
        else if (m === 'oops') { f0 = -.05; f1 = -.05; tilt = .16; brow = 1; }
        else if (menu && Math.sin(t * .7) > .55) { f1 = 2.5 + Math.sin(t * 9) * .45; }
        if (S.talk) { f0 += Math.sin(t * 7) * .12; f1 += Math.sin(t * 7 + 2) * .12; }
        L.sp.fl0.to(f0); L.sp.fl1.to(f1); L.sp.tilt.to(tilt); L.sp.brow.to(brow); L.sp.hop.to(0); L.sp.sq.to(1);
        ['fl0', 'fl1', 'tilt', 'brow', 'hop', 'sq'].forEach(k => L.sp[k].step(dt));
        L.fl[0].rotation.z = -L.sp.fl0.x; L.fl[1].rotation.z = L.sp.fl1.x;
        const breathe = G3.REDUCED ? 0 : Math.sin(t * 2.4) * .022, sq = L.sp.sq.x + breathe + (S.talk ? Math.abs(Math.sin(t * 15)) * .02 : 0);
        L.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); L.body.position.y = Math.max(0, L.sp.hop.x * .25); L.body.rotation.x = L.sp.tilt.x;
        /* look at the target balloon (or the camera) */
        let lx = 0, ly = 0; const tb = S.mode === 'play' && S.L && S.L.mode !== 'sky' ? S.balloons.find(b => b.spec.ok && b.st === 'idle' && (S.hintT > 6 || S.wand)) : null;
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
        L.blob.scale.set(.75 * (1 - L.body.position.y * .3), .6 * (1 - L.body.position.y * .3), 1);
    }

    /* ================= balloons ================= */
    const BS = .95, SEG = 5, SEGL = .16;
    function balloonMat(col, gold) { return phys(gold ? { color: 0xf6c445, metalness: .9, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 } : { color: col, roughness: .38, clearcoat: 1, clearcoatRoughness: .1, sheen: .5, sheenColor: new T.Color(col).lerp(new T.Color(0xffffff), .5), sheenRoughness: .35, emissive: col, emissiveIntensity: .06 }); }
    function makeBalloon(spec, slot, i, pos, bs) {
        const g = new T.Group(), gold = spec.topic === 'gold', sl = pos || G.slots[slot] || [0, 5, .78];
        g.position.set(sl[0], sl[1], sl[2]); g.scale.setScalar(.001);
        const mat = balloonMat(spec.col, gold), shell = mesh(GEO.balloon, mat); g.add(shell);
        let lab = null;
        if (spec.item || gold || spec.topic === 'storm') { lab = mesh(GEO.label, std({ map: labelTex(spec.item, spec.topic), transparent: true, roughness: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), { cast: false }); g.add(lab); }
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
        STR.im.count = k; STR.im.instanceMatrix.needsUpdate = true;
    }
    function removeBalloon(b) { st.scene.remove(b.g); b.mat.dispose(); if (b.lab) b.lab.material.dispose(); }
    function clearBoard() { S.balloons.forEach(removeBalloon); S.balloons = []; S.darts.forEach(d => st.scene.remove(d.g)); S.darts = []; }
    function fillBoard(task) {
        const L = taskLayout(task.specs.length);
        S.balloons.forEach(b => { if (b.st !== 'pop') { b.st = 'away'; b.vy = rnd(2.5, 3.5); } });
        task.specs.forEach((sp, i) => S.balloons.push(makeBalloon(sp, L.idx[i % L.idx.length], i, L.pos[i % L.pos.length], L.bs)));
    }
    /* spread n balloons over the whole board: the fewer there are, the bigger they get */
    function taskLayout(n) {
        const iw = G.bw - .8, top = G.wallTop - .45, bot = G.wallBot + .05, ih = top - bot; let best = null;
        for (let r = 1; r <= G.rows; r++) for (let c = 1; c <= G.cols; c++) {
            if (c * r < n || c * r - n >= Math.max(c, r)) continue;
            const f = Math.min(iw / c / 2.3, ih / r / 2.62), sc = f * 100 - (c * r - n) * 4;
            if (!best || sc > best.sc) best = { c, r, f, sc };
        }
        if (!best) best = { c: G.cols, r: G.rows, f: 1 };
        const { c, r } = best, f = Math.min(best.f, 1.3), cw = iw / c, ch = ih / r, cells = [];
        for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) cells.push([i, j]);
        const use = shuffle(cells).slice(0, n), pos = [], idx = [];
        use.forEach(([i, j]) => {
            /* a little jitter keeps it hand-made */
            const x = -iw / 2 + cw * (i + .5) + rnd(-.12, .12) * f, y = top - ch * (j + .5) + .3 * f * BS + rnd(-.08, .08);
            pos.push([x, y, .78]); idx.push(Math.min(G.slots.length - 1, j * G.cols + i));
        });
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
        const n = st.tier === 'low' ? 8 : 14, o = b.g.position, r = b.g.scale.x;
        SH.c.copy(b.mat.color);
        for (let k = 0; k < n; k++) { const p = SH.P[SH.i], a = k / n * TAU + rnd(-.3, .3), up = rnd(-.8, 1); p.life = 1; p.x = o.x + Math.cos(a) * r * .5; p.y = o.y + up * r * .5; p.z = o.z + Math.sin(a) * r * .3; p.vx = Math.cos(a) * rnd(2, 5.5); p.vy = up * 4 + 2.5; p.vz = Math.sin(a) * rnd(1, 3) + 1; p.rx = rnd(0, TAU); p.ry = rnd(0, TAU); p.wx = rnd(-12, 12); p.wy = rnd(-12, 12); p.s = rnd(.6, 1.25) * r; SH.im.setColorAt(SH.i, SH.c); SH.i = (SH.i + 1) % SH.max; }
        SH.im.instanceColor.needsUpdate = true;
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
        if (!DM.metal) { DM.metal = std({ color: 0xd9dde3, metalness: 1, roughness: .26 }); DM.barrel = std({ color: 0x7d8796, metalness: 1, roughness: .38 }); DM.fin = [0xe63946, 0xffd23f, 0x2ec4b6, 0x6a4c93].map(c => std({ color: c, roughness: .45, side: T.DoubleSide })); [DM.metal, DM.barrel].concat(DM.fin).forEach(m => m.userData.keep = 1); }
        const g = new T.Group(); g.add(mesh(GEO.shaft, DM.metal)); g.add(mesh(GEO.barrel, DM.barrel)); g.add(mesh(GEO.tip, DM.metal)); g.add(mesh(GEO.fins, DM.fin[i % 4])); return g;
    }
    const DV = { a: null };
    function throwDart(b) {
        if (!DV.a) { DV.a = new T.Vector3(); DV.b = new T.Vector3(); DV.up = new T.Vector3(0, 1, 0); }
        const g = dartMesh((Math.random() * 4) | 0), c = G.cam, from = [c.tg[0] + rnd(-.8, .8), c.tg[1] - c.d * c.t * .62, Math.min(c.d - 3, 9)], to = [b.g.position.x, b.g.position.y + .15, b.g.position.z + .9];
        g.position.set(from[0], from[1], from[2]); st.scene.add(g); const dist = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
        S.darts.push({ g, from, to, b, t: 0, T: clamp(dist / 34, .2, .34), st: 'fly', arc: dist * .07 }); SFX.swish(); G3.buzz(6);
    }
    function dartPos(d, k, out) { out.set(lerp(d.from[0], d.to[0], k), lerp(d.from[1], d.to[1], k) + Math.sin(k * Math.PI) * d.arc, lerp(d.from[2], d.to[2], k)); return out; }
    function dartsFrame(dt) {
        for (let i = S.darts.length - 1; i >= 0; i--) {
            const d = S.darts[i];
            if (d.st === 'fly') {
                d.t += dt; const k = Math.min(1, d.t / d.T); dartPos(d, k, DV.a); dartPos(d, Math.min(1.02, k + .03), DV.b); d.g.position.copy(DV.a); DV.b.sub(DV.a).normalize(); d.g.quaternion.setFromUnitVectors(DV.up, DV.b);
                if (k >= 1) { const ok = judge(d.b); if (ok) { d.st = 'stick'; d.t = 0; d.dir = DV.b.clone(); d.z0 = d.g.position.z; d.y0 = d.g.position.y; } else { d.st = 'drop'; d.t = 0; d.v = [rnd(-1.5, 1.5), 2.5, 3.5]; d.w = rnd(-12, 12); } }
            } else if (d.st === 'stick') {
                d.t += dt; const k = Math.min(1, d.t / .07); d.g.position.z = lerp(d.z0, .32, k); d.g.position.y = d.y0 - (d.z0 - d.g.position.z) * .05; if (k >= 1) { d.st = 'stuck'; d.t = 0; SFX.thunk(); }
            } else if (d.st === 'stuck') { d.t += dt; const w = Math.exp(-d.t * 7) * Math.sin(d.t * 50) * .08; d.g.rotation.z += w * dt * 30; }
            else if (d.st === 'drop') { d.t += dt; d.v[1] -= 18 * dt; d.g.position.x += d.v[0] * dt; d.g.position.y += d.v[1] * dt; d.g.position.z += d.v[2] * dt; d.g.rotation.x += d.w * dt; d.g.rotation.z += d.w * .4 * dt; if (d.t > 1.3) { st.scene.remove(d.g); S.darts.splice(i, 1); } }
        }
        let stuck = 0; for (let i = S.darts.length - 1; i >= 0; i--) if (S.darts[i].st === 'stuck' && ++stuck > 12) { st.scene.remove(S.darts[i].g); S.darts.splice(i, 1); }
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
    const sw = (c, sm) => `<i class="lb3-sw${sm ? ' sm' : ''}" style="background:${c}"></i>`;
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
    function judge(b) {
        if (b.st !== 'idle' && b.st !== 'in') return false; const Tk = S.task; if (!Tk || S.mode !== 'play') return false;
        const p = scr(b.g.position.x, b.g.position.y, b.g.position.z), ok = !!b.spec.ok && Tk.got < Tk.need;
        if (ok) {
            pop(b); Tk.got++; S.hintT = 0; const d = data(); d.coins += 1; S.earn += 1;
            if (Tk.mode === 'count') say(cap(NUMW[Tk.got]) + '!');
            else if (Tk.mode === 'all') say(Tk.got >= Tk.need ? pick(PRAISE) + ' All the ' + b.spec.cname + ' balloons!' : cap(b.spec.cname) + '!');
            else say([pick(PRAISE), cap(Tk.topic === 'colors' ? b.spec.cname : Tk.mode === 'combo' ? 'the ' + b.spec.cname + ' ' + b.spec.item[0] : descItem(b.spec.item, Tk.topic).replace(/^an? /, 'the ')) + '!']);
            S.mood = 'cheer'; S.moodT = 1.2; G3.ui.float(root, p.x, p.y - 40, Tk.mode === 'count' ? String(Tk.got) : '★', '#ffd23f');
            G3.ui.float(root, p.x + 34, p.y - 4, '+1 🎟️', '#fff');
            hudTask(); bub('ok'); G3.buzz(14);
            if (Tk.got >= Tk.need) { S.busy = true; later(() => { if (S.mode === 'play' && S.task === Tk) nextTask(); }, 1500); }
            return true;
        }
        b.wobV += 9; S.miss++; SFX.squeak(); S.mood = 'oops'; S.moodT = .9; bub('no'); G3.buzz([10, 40, 10]);
        const that = Tk.mode === 'combo' || (Tk.mode === 'all' && b.spec.item) ? thatIs(b.spec.cname, b.spec.item && b.spec.item[0]) : Tk.topic === 'colors' || !b.spec.item ? `That's ${b.spec.cname}.` : `That's ${descItem(b.spec.item, b.spec.topic)}.`;
        say(['Oops!', that, Tk.line]); G3.ui.float(root, p.x, p.y - 30, '✗', '#ffffff');
        return false;
    }
    function pop(b) {
        b.st = 'pop'; b.t = 0; SFX.pop(); setTimeout(() => S.open && G3.sfx.ok(), 120); burst(b); st.shake(.07);
        G3.fx.confetti(st, b.g.position, { n: 46, speed: 3.2, up: .7, colors: ['#' + b.mat.color.getHexString(), '#ffd23f', '#ffffff', '#2ec4b6', '#ff5d8f'] });
        G3.fx.sparks(st, b.g.position, 0xfff1b0, 26);
    }

    /* ================= balloon rush ================= */
    function rushSpawn() {
        const c = G.cam, dz = rnd(2.4, 3.6), hw = (c.d - dz) * c.t * (st.w / st.h) * .8, r = Math.random();
        const sp = r < .38 ? { col: '#f6c445', cname: 'gold', topic: 'gold', gold: 1 } : r < .52 ? { col: '#4a5161', cname: 'grey', topic: 'storm', storm: 1 } : (cc => ({ col: cc[1], cname: cc[0], topic: 'plain' }))(pick(BC));
        const b = makeBalloon(sp, 0, 0); b.st = 'rise'; b.s.set(.82); b.g.scale.setScalar(.82 * b.bs);
        b.g.position.set(c.tg[0] + rnd(-hw, hw), c.tg[1] - (c.d - dz) * c.t - 2.8, dz); b.x0 = b.g.position.x; b.vy = rnd(2.6, 3.6) * (S.slow ? .6 : 1) * (1 + (S.L.loop || 0) * .15); initString(b); S.balloons.push(b);
    }
    function rushTap(b) {
        if (b.st !== 'rise') return; const p = scr(b.g.position.x, b.g.position.y, b.g.position.z); pop(b);
        if (b.spec.gold) { S.gold++; const d = data(); d.coins++; S.earn++; G3.ui.float(root, p.x, p.y - 30, '+1 🎟️', '#ffd23f'); hudRush(); if (top) top.pills.tk.set(d.coins); if (S.gold % 5 === 0) say(pick(PRAISE)); }
        else if (b.spec.storm) { S.rushT = Math.max(0, S.rushT - 2); SFX.boom(); st.shake(.25); S.mood = 'oops'; S.moodT = .8; flash(); G3.ui.float(root, p.x, p.y - 30, '−2 s', '#ffffff'); }
    }
    function flash() { const f = G3.ui.el('div', 'lb3-flash'); root.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); setTimeout(() => f.classList.remove('on'), 90); setTimeout(() => f.remove(), 600); }

    /* ================= per frame ================= */
    const CAM = { p: null, tg: null };
    function frame(dt, t) {
        S.t = t; if (!G) return;
        if (WB.k < 1) { WB.k = Math.min(1, WB.k + dt / 1.2); applyWorld(WB.k); }
        /* camera eases between the menu view and the play view */
        const menu = S.mode === 'menu' || S.mode === 'panel', tgt = menu ? G.mcam : G.cam, e = 1 - Math.exp(-dt * (G3.REDUCED ? 30 : 2.6));
        const sway = menu && !G3.REDUCED ? Math.sin(t * .25) * .8 : 0;
        CAM.p.x += (tgt.p[0] + sway - CAM.p.x) * e; CAM.p.y += (tgt.p[1] - CAM.p.y) * e; CAM.p.z += (tgt.p[2] - CAM.p.z) * e;
        CAM.tg.x += (tgt.tg[0] - CAM.tg.x) * e; CAM.tg.y += (tgt.tg[1] - CAM.tg.y) * e; CAM.tg.z += (tgt.tg[2] - CAM.tg.z) * e;
        st.camera.position.copy(CAM.p); st.camera.lookAt(CAM.tg);
        lumiFrame(dt, t);
        /* fair life */
        WV.rimG.rotation.z = t * .06; WV.gond.forEach((g, i) => { const a = i / 12 * TAU + t * .06; g.position.set(Math.cos(a) * 11, Math.sin(a) * 11, 0); });
        WV.clouds.forEach(c => { c.m.position.x = c.x + ((t * c.sp + 160) % 320) - 160; });
        WV.hab.forEach(h => { h.g.position.x = h.x + Math.sin(t * .05 + h.ph) * 7; h.g.position.y = h.y + Math.sin(t * .3 + h.ph) * .9; });
        if (WV.bulbs) { const b = WCUR.bulb || 1, ch = G3.REDUCED ? 0 : Math.sin(t * 2.6) * .22; WV.bulbs[0].material.color.setScalar(b * (1 + ch)); WV.bulbs[1].material.color.setScalar(b * (1 - ch)); if (WV.haloMat) WV.haloMat.opacity = clamp((b - 1.2) * .3, 0, .7); }
        if (WV.signMat) WV.signMat.emissiveIntensity = .15 + (WCUR.bulb || 1) * .16;
        shardsFrame(dt); dartsFrame(dt);
        const topY = CAM.tg.y + G.cam.d * G.cam.t + 5;
        for (let i = S.balloons.length - 1; i >= 0; i--) {
            const b = S.balloons[i], g = b.g;
            if (b.st === 'pop') { b.t += dt; const k = 1 + b.t / .08 * .35; g.scale.setScalar(b.bs * k); b.mat.opacity = 1; if (b.t > .07) { removeBalloon(b); S.balloons.splice(i, 1); } continue; }
            if (b.st === 'away' || b.st === 'rise') {
                g.position.y += b.vy * dt; g.position.x = b.x0 + Math.sin(t * .9 + b.ph) * .35; g.rotation.z = Math.sin(t * 1.3 + b.ph) * .12; if (b.st === 'away') { b.vy += dt * 4; b.s.to(1); }
                b.s.step(dt); g.scale.setScalar(b.bs * Math.max(.001, b.s.x)); stepString(b, dt, t);
                if (g.position.y > topY) { removeBalloon(b); S.balloons.splice(i, 1); } continue;
            }
            if (b.st === 'in') { b.delay -= dt; if (b.delay <= 0) { b.s.to(1); if (b.s.x > .97 && Math.abs(b.s.v) < .4) b.st = 'idle'; } }
            b.s.step(dt);
            /* wobble (wrong tap): damped spring */
            b.wobV += (-120 * b.wob - 7 * b.wobV) * dt; b.wob += b.wobV * dt;
            const hintOn = S.mode === 'play' && b.spec.ok && (S.hintT > 9 || S.wand) && S.task && S.task.mode !== 'count';
            b.hint += ((hintOn ? 1 : 0) - b.hint) * Math.min(1, dt * 6);
            const pulse = b.hint * (Math.sin(t * 8) * .5 + .5);
            const sc = b.bs * Math.max(.001, b.s.x) * (1 + pulse * .06);
            g.scale.set(sc * (1 - b.wob * .05), sc * (1 + Math.abs(b.wob) * .04), sc);
            g.position.set(b.base[0] + Math.sin(t * .8 + b.ph) * .06, b.base[1] + Math.sin(t * 1.1 + b.ph) * .09, b.base[2]);
            g.rotation.z = Math.sin(t * 1.0 + b.ph) * .05 + b.wob * .5; g.rotation.x = -.1 + Math.sin(t * .7 + b.ph) * .04; g.rotation.y = Math.sin(t * .5 + b.ph) * .12;
            b.mat.emissiveIntensity = .06 + pulse * .55;
            stepString(b, dt, t);
        }
        drawStrings();
        if (S.mode === 'play' && !S.paused && S.L) {
            if (S.L.mode !== 'sky') { if (!S.busy) { S.hintT += dt; if (S.hintT > 9 && !S.hinted) { S.hinted = true; if (S.task) say(S.task.line); } } if (S.hintT < 9) S.hinted = false; }
            else {
                S.rushT -= dt; S.spawnT -= dt; if (S.spawnT <= 0) { rushSpawn(); S.spawnT = rnd(.32, .55) * (S.slow ? 1.3 : 1); }
                if (ui.time) ui.time.style.setProperty('--p', clamp(S.rushT / RUSH, 0, 1).toFixed(3));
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
@media (orientation:landscape) and (max-height:520px){#g3-balloon .lb3-logo{margin-top:56px}#g3-balloon .lb3-logo b{font-size:44px}#g3-balloon .lb3-play{min-height:68px}#g3-balloon .lb3-dock button{min-height:60px}}
@media (min-width:900px) and (orientation:landscape){#g3-balloon .lb3-mbot{margin-left:auto;margin-right:24px;width:440px}#g3-balloon .lb3-logo{margin-left:auto;margin-right:24px;width:440px}#g3-balloon .lb3-logo b{font-size:62px;white-space:nowrap}}
@media (prefers-reduced-motion:reduce){#g3-balloon .lb3-logo b i,#g3-balloon .lb3-cell.now{animation:none}}
`;
    const ICO = { play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 001.5.86l12.5-7.5a1 1 0 000-1.72L8.5 3.64A1 1 0 007 4.5z"/></svg>', spk: G3.ui.ICON.sound };
    function css() { if (D.getElementById('lb3-css')) return; const s = D.createElement('style'); s.id = 'lb3-css'; s.textContent = CSS; D.head.appendChild(s); }
    function setScreen(html, cls) { ui.scr.className = 'lb3-scr' + (cls ? ' ' + cls : ''); ui.scr.innerHTML = html; }
    function toast(m) { G3.ui.toast(root, m, 1600); }
    function tickets() { if (top) top.pills.tk.set(data().coins); }
    function showTop(play) { ui.pauseB.classList.toggle('lb3-hidden', !play); }

    function menu() {
        S.mode = 'menu'; S.task = null; S.L = null; S.paused = false; clearBoard(); closeSheets(); showTop(false); tickets();
        const d = data(), L = level(d.lv), stars = d.ls[d.lv] || 0; setWorld(L.world); placeLumi();
        const pics = shuffle(T1.animals.items.concat(T1.food.items)); fillBoard({ specs: G.slots.map((_, i) => { const c = pick(BC); return { col: c[1], cname: c[0], item: i % 3 === 1 ? null : pics[i], topic: 'animals' }; }) });
        const word = 'Balloon Party'.split('').map((c, i) => c === ' ' ? ' ' : `<i style="animation-delay:${(i * .09).toFixed(2)}s">${c}</i>`).join('');
        setScreen(`<div class="lb3-logo lb3-in"><span>Lumi's</span><b>${word}</b></div>
            <div class="lb3-mbot lb3-in" style="animation-delay:120ms">
            <button class="lb3-play" data-a="go" data-n="${d.lv}"><span class="tk"><small>Level</small><b>${d.lv}</b></span><span class="tx"><b>Play</b><small>${lvIcon(L)} ${esc(lvName(L))}${stars ? ' · ' + '★'.repeat(stars) : ''}</small></span><span class="go">${ICO.play}</span></button>
            <div class="lb3-dock"><button data-a="map"><i>🗺️</i><span>Levels</span></button><button data-a="shop"><i>🎁</i><span>Prizes</span></button><button data-a="book"><i>📒</i><span>Stickers</span><u>${d.stickers.length}</u></button></div>
            <p class="lb3-fine">For parents: say each word together with your child.</p></div>`);
        if (!S.helloDone) { S.helloDone = true; later(() => { if (S.mode === 'menu') say(HELLO[0]); }, 700); }
    }
    function panel(html) { S.mode = S.mode === 'play' ? 'play' : 'panel'; setScreen(`<div class="lb3-panel"><div class="lb3-card lb3-in">${html}</div></div>`); }
    function map() {
        S.mode = 'panel'; clearBoard(); showTop(false); G3.sfx.tap(); const d = data(), N = Math.max(24, Math.ceil((d.lv + 2) / 8) * 8); let h = '';
        for (let w = 0; w < N / 8; w++) {
            const Wd = WORLDS[w % 3]; h += `<div class="lb3-wd lb3-wd${w % 3}"><b>${Wd.n}${w >= 3 ? ' · ' + (Math.floor(w / 3) + 1) : ''}</b><div class="lb3-grid">`;
            for (let i = w * 8 + 1; i <= w * 8 + 8; i++) { const L = level(i), s = d.ls[i] || 0, open = i <= d.lv; h += `<button class="lb3-cell ${open ? '' : 'lock'} ${i === d.lv ? 'now' : ''} ${L.mode === 'sky' ? 'sky' : ''}" ${open ? `data-a="go" data-n="${i}"` : 'disabled'} aria-label="Level ${i}${open ? '' : ', locked'}"><span>${open ? lvIcon(L) : '🔒'}</span><b>${i}</b><em>${[0, 1, 2].map(k => `<i class="${k < s ? 'on' : ''}">★</i>`).join('')}</em></button>`; }
            h += '</div></div>';
        }
        panel(`<h2>Levels</h2><p class="sub">Finish a level to open the next one. Three stars win a sticker.</p>${h}<div class="lb3-row"><button class="lb3-btn" data-a="menu">Back</button></div>`);
        setTimeout(() => { const e = root && root.querySelector('.lb3-cell.now'); if (e) e.scrollIntoView({ block: 'center' }); }, 60);
    }
    function book() {
        S.mode = 'panel'; G3.sfx.tap(); const d = data();
        panel(`<h2>My sticker book</h2><p class="sub">Win a sticker for every level you finish with three stars. ${d.stickers.length}/${STICK.length}</p><div class="lb3-book">${STICK.map(s => d.stickers.indexOf(s) >= 0 ? `<span class="got">${s}</span>` : '<span>?</span>').join('')}</div><div class="lb3-row"><button class="lb3-btn" data-a="menu">Back</button></div>`);
    }
    let shopTab = 0;
    function shop(tab) {
        S.mode = 'panel'; if (tab != null) shopTab = tab; const d = data(), coins = d.coins, giftOk = d.gift !== today(), Tb = SHOP[shopTab];
        const items = Tb.items.map(it => {
            let pr = `🎟️ ${it.p}`, on = false;
            if (it.kind === 'use') pr = `🎟️ ${it.p} · ${(d.inv[it.id] || 0)}/${it.max}`;
            else if (it.kind === 'look') { const owned = it.p === 0 || d.own.indexOf(it.id) >= 0, eq = (d.eq[it.slot] || (it.slot === 'hat' ? 'cap' : 'purple')) === it.id; on = eq; pr = eq ? 'Wearing' : owned ? 'Wear' : `🎟️ ${it.p}`; }
            else if (it.kind === 'now' && !STICK.some(s => d.stickers.indexOf(s) < 0)) pr = it.lockTxt;
            return `<button class="lb3-it ${on ? 'on' : ''}" data-a="buy" data-id="${it.id}"><span class="ic" ${it.bg ? `style="background:${it.bg}"` : ''}>${it.ic}</span><b>${esc(it.n)}</b><small>${esc(it.d)}</small><span class="pr">${esc(pr)}</span></button>`;
        }).join('');
        panel(`<h2>Prize stand</h2><div class="lb3-wal"><b>🎟️ ${coins}</b></div>
            <button class="lb3-gift ${giftOk ? '' : 'off'}" data-a="gift"><i>🎁</i><span><b>${giftOk ? 'Free daily gift' : 'Gift collected today'}</b><small>${giftOk ? `Tap to open: +${GIFT} 🎟️` : 'Come back tomorrow for a new gift'}</small></span></button>
            <div class="lb3-tabs">${SHOP.map((t, i) => `<button class="${i === shopTab ? 'on' : ''}" data-a="tab" data-n="${i}">${esc(t.n)}</button>`).join('')}</div>
            <p class="sub">${esc(Tb.note)}</p><div class="lb3-items">${items}</div>
            <p class="sub">Win 🎟️ tickets for every right balloon, for stars and for gold balloons in the rush.</p><div class="lb3-row"><button class="lb3-btn" data-a="menu">Back</button></div>`);
        const c = ui.scr.querySelector('.lb3-card'); if (c && shop._sc) c.scrollTop = shop._sc; shop._sc = 0;
    }
    function buy(id) {
        const d = data(), it = SHOP.reduce((a, t) => a.concat(t.items), []).find(x => x.id === id); if (!it) return;
        const need = n => { G3.sfx.bad(); toast(`You need 🎟️ ${n - d.coins} more`); };
        if (it.kind === 'look') {
            const owned = it.p === 0 || d.own.indexOf(it.id) >= 0;
            if (!owned) { if (d.coins < it.p) return need(it.p); d.coins -= it.p; d.own.push(it.id); G3.sfx.win(); toast(`🎉 ${it.n} unlocked!`); } else G3.sfx.tap();
            d.eq[it.slot] = it.id; buildLumi(); S.mood = 'cheer'; S.moodT = 1.2;
        } else if (it.kind === 'now') {
            if (!STICK.some(s => d.stickers.indexOf(s) < 0)) { G3.sfx.tap(); toast(it.lockMsg); return; }
            if (d.coins < it.p) return need(it.p); d.coins -= it.p; const miss = STICK.filter(s => d.stickers.indexOf(s) < 0), s = pick(miss); d.stickers.push(s); G3.sfx.win(); G3.fx.confetti(st, LU.root.position.clone().setY(3), { n: 80 });
            save(); tickets(); stickerSheet(s, d); shop(); return;
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); toast(`You can hold up to ${it.max}`); return; }
            if (d.coins < it.p) return need(it.p); d.coins -= it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); toast(`${it.ic} ${it.n} +1`);
        }
        save(); tickets(); const c = ui.scr.querySelector('.lb3-card'); shop._sc = c ? c.scrollTop : 0; shop();
    }
    function stickerSheet(s, d) {
        const sh = G3.ui.result(root, { title: 'New sticker!', text: `${d.stickers.length}/${STICK.length} in your book`, buttons: [{ t: 'Yay!', pri: 1 }] });
        const h = sh.el.querySelector('h2'); if (h) h.insertAdjacentHTML('beforebegin', `<div class="lb3-stk"><div><span>🎁</span><span class="b">${s}</span></div></div>`);
    }
    function gift() { const d = data(), t = today(); if (d.gift === t) { G3.sfx.tap(); toast('Your next gift is ready tomorrow 🎁'); return; } d.gift = t; d.coins += GIFT; G3.sfx.win(); G3.fx.confetti(st, LU.root.position.clone().setY(3), { n: 70 }); toast(`🎁 +${GIFT} 🎟️!`); save(); tickets(); shop(); }

    /* play */
    function go(n) {
        G3.sfx.tap(); closeSheets(); clearBoard(); const L = S.L = level(n); setWorld(L.world);
        Object.assign(S, { mode: 'play', ti: 0, miss: 0, earn: 0, task: null, busy: false, gold: 0, rushT: RUSH, slow: false, spawnT: .4, hintT: 0, hinted: false, wand: false, paused: false });
        placeLumi(); showTop(true); setScreen('');
        if (L.mode === 'sky') { const d = data(); if (d.inv.slow > 0 && useItem(d, 'slow')) { S.slow = true; later(() => toast('🐢 Slow rush!'), 400); } hudRush(); say('Pop the gold balloons! Ready? Go!'); return; }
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
        const dots = Array.from({ length: TASKS }, (_, i) => `<i class="${i < S.ti ? 'on' : i === S.ti ? 'cur' : ''}"></i>`).join('');
        const items = [['wand', '🪄', 'Magic wand'], ['popper', '💥', 'Party popper']].filter(([k]) => (d.inv[k] || 0) > 0);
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
        setScreen(`<div class="lb3-rush lb3-in"><span class="gd"><span>⭐</span><b>${S.gold}</b></span><span class="lbl">Pop the gold balloons!</span><span class="tm"><i></i></span></div>`);
        ui.time = ui.scr.querySelector('.lb3-rush .tm i');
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
        const c = G.cam; G3.fx.confetti(st, { x: c.tg[0], y: G.wallTop + 1, z: 2 }, { n: 160, speed: 5, up: 1.2 }); later(() => G3.fx.confetti(st, { x: c.tg[0] + 3, y: G.wallTop, z: 2 }, { n: 90, speed: 4 }), 350);
        S.balloons.forEach(b => { if (b.st !== 'pop') { b.st = 'away'; b.vy = rnd(2.5, 3.5); } });
        setScreen('');
        later(() => {
            if (S.mode !== 'done') return;
            const text = stk ? (isNew ? 'A new sticker for your book!' : 'You have every sticker!') + ` ${d.stickers.length}/${STICK.length}` : sky ? `You popped ${S.gold} gold balloon${S.gold === 1 ? '' : 's'}.` : stars < 3 ? 'Get three stars to win a sticker.' : 'You already won the sticker here.';
            const sh = G3.ui.result(root, {
                title: stars === 3 ? 'Superstar!' : stars === 2 ? 'Great job!' : 'Good try!', text, stars,
                stats: [['+' + S.earn, 'tickets'], [sky ? S.gold : S.miss, sky ? 'gold' : 'oops'], [L.n, sky ? 'balloon rush' : 'level']],
                buttons: [{ t: 'Next level', pri: 1, on: () => go(L.n + 1) }, { t: 'Play again', ghost: 1, on: () => go(L.n) }, { t: 'Levels', ghost: 1, on: () => map() }]
            });
            sh.el.classList.add('lb3-res'); S.sheet = sh;
            if (stk) { const h = sh.el.querySelector('h2'); if (h) h.insertAdjacentHTML('afterend', `<div class="lb3-stk"><div><span>🎁</span><span class="b">${stk}</span></div></div>`); later(() => SFX.chime(), 1100); }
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
        else if (a === 'tab') { G3.sfx.tap(); shop(n); } else if (a === 'buy') buy(id); else if (a === 'gift') gift();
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
        top = G3.ui.topbar(root, [{ k: 'lv', icon: '🎈', v: data().lv, label: '' }, { k: 'tk', icon: '🎟️', v: data().coins }], onX, { extra: [pauseB] });
        top.pills.lv.el.setAttribute('aria-label', 'Level');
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
        STR.im = null; SH.im = null; SH.P = []; SH.i = 0; LU = null; G = null; st = null; WB.cur = null; WB.k = 1; S.world = -1; S.balloons = []; S.darts = []; S.mode = 'menu'; S.L = null; S.task = null;
        if (AC) { try { AC.close(); } catch (e) { } AC = null; }
        if (root) { root.removeEventListener('click', onClick); root.remove(); } root = null; ui = null; top = null;
        W.__spPause = prevPause;
        if (!fromPop) { try { if (history.state && history.state.g3 === 'balloon') history.back(); } catch (e) { } }
        try { if (typeof W.gmRender === 'function') W.gmRender(); else if (typeof gmRender === 'function') gmRender(); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'balloon' } }));
    }

    W.G3G = W.G3G || {};
    W.G3G.balloon = { open, close: () => close(false), root: '#g3-balloon', _s: S, _level: level, _pos: (b) => { const bx = st.canvas.getBoundingClientRect(), p = scr(b.g.position.x, b.g.position.y, b.g.position.z); return { x: p.x + bx.left, y: p.y + bx.top }; } };
})();
