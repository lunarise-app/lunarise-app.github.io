
/* ===== Listen & Find: a picture game for children.
   Pip the 3D penguin reads a short story about ONE picture; the child taps the right one.
   Easy: 2 pictures, 2 sentences, big differences. Normal: 4 pictures, 4 sentences, smaller differences.
   Hard: 6 pictures, 8 sentences, each wrong picture differs by one tiny detail.
   Every picture is drawn by the code from parts (animal, clothes, hat, toy, face, glasses, place...), so a picture never repeats.
   Everything is in English; the voice can be switched off. ===== */
(function () {
    'use strict';
    if (window.LRLF) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

    /* ===================== THE PICTURE PARTS ===================== */
    const COL = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15', purple: '#a855f7', orange: '#fb923c', pink: '#f472b6' };
    const CN = Object.keys(COL);
    const AN = {
        cat: { fur: '#ef9f4c', f2: '#fde7cc', ear: 'tri', nose: '#e57a92', iris: '#62a83c' },
        dog: { fur: '#c8935c', f2: '#f2dfc4', ear: 'flop', earC: '#8a5a33', nose: '#2b211c', iris: '#6b4423' },
        bear: { fur: '#93643f', f2: '#dcb990', ear: 'round', nose: '#2b211c', iris: '#4a2e1b' },
        rabbit: { fur: '#eceef4', f2: '#ffffff', ear: 'long', nose: '#ef8aa6', iris: '#6b4f8a' },
        fox: { fur: '#ec8233', f2: '#ffffff', ear: 'fox', nose: '#2b211c', iris: '#c27a14', limb: '#5a3524' },
        panda: { fur: '#f6f6f2', f2: '#ffffff', ear: 'panda', nose: '#222', iris: '#3a2a1e', limb: '#2b2b30' },
        pig: { fur: '#f5aec1', f2: '#f9cad7', ear: 'pig', nose: '#e88aa5', iris: '#5b3a22' },
        frog: { fur: '#74c552', f2: '#c9efb2', ear: 'frog', nose: '#3b7a2a', iris: '#7a5a12' }
    };
    const HATS = ['none', 'cap', 'party', 'crown', 'beanie', 'tophat'];
    const HOLD = ['none', 'balloon', 'apple', 'icecream', 'book', 'flower', 'ball', 'umbrella'];
    const COLORED = { balloon: 1, book: 1, ball: 1, umbrella: 1 };
    const EXPR = ['happy', 'sad', 'surprised', 'sleeping', 'wink'];
    const GLASS = ['none', 'round', 'sun'];
    const NECK = ['none', 'scarf', 'bowtie'];
    const PLACE = ['park', 'beach', 'snow', 'night'];
    const FRIEND = ['none', 'butterfly', 'bird'];
    const PAT = ['none', 'stripes', 'dots', 'star'];
    /* one extra thing in the background, by place */
    const TH = { park: ['house', 'kite', 'swing'], beach: ['castle', 'boat', 'crab'], snow: ['snowman', 'sled', 'house'], night: ['house', 'owl', 'lamp'] };
    function randPic(an) {
        const p = { an: an || pick(Object.keys(AN)), shirt: pick(CN), pat: pick(PAT), hat: pick(HATS), hatC: pick(CN), hold: pick(HOLD), holdC: pick(CN), expr: pick(['happy', 'happy', 'surprised', 'wink', 'sad', 'sleeping']), glass: pick(GLASS), neck: pick(NECK), neckC: pick(CN), shoe: pick(CN), place: pick(PLACE), th: Math.floor(Math.random() * 3), n: 1 + Math.floor(Math.random() * 3), friend: pick(FRIEND), bag: pick(['none', 'none'].concat(CN)), watch: pick(['none', 'none'].concat(CN)), sky: Math.floor(Math.random() * 4), pocket: Math.random() < .5 };
        while (p.neckC === p.shirt) p.neckC = pick(CN);
        while (p.bag === p.shirt) p.bag = pick(CN);
        return p;
    }
    const sig = (p) => [p.an, p.shirt, p.pat, p.hat, p.hat === 'none' || p.hat === 'crown' ? '' : p.hatC, p.hold, COLORED[p.hold] ? p.holdC : '', p.expr, p.glass, p.neck, p.neck === 'none' ? '' : p.neckC, p.shoe, p.place, p.th, p.n, p.friend, p.bag, p.watch, p.sky, p.pocket ? 1 : 0].join('|');
    /* what can change between the pictures, by level */
    const OTHER = (arr, v) => pick(arr.filter(x => x !== v));
    const CHANGE = {
        shirt: (p) => { p.shirt = pick(CN.filter(x => x !== p.shirt && x !== p.neckC)); }, hold: (p) => { p.hold = OTHER(HOLD, p.hold); }, place: (p) => { p.place = OTHER(PLACE, p.place); },
        hat: (p) => { p.hat = OTHER(HATS, p.hat); }, expr: (p) => { p.expr = OTHER(EXPR, p.expr); }, glass: (p) => { p.glass = OTHER(GLASS, p.glass); }, neck: (p) => { p.neck = OTHER(NECK, p.neck); },
        holdC: (p) => { if (!COLORED[p.hold]) p.hold = pick(Object.keys(COLORED)); p.holdC = OTHER(CN, p.holdC); },
        hatC: (p) => { if (p.hat === 'none' || p.hat === 'crown') p.hat = pick(['cap', 'party', 'beanie', 'tophat']); p.hatC = OTHER(CN, p.hatC); },
        neckC: (p) => { if (p.neck === 'none') p.neck = pick(['scarf', 'bowtie']); p.neckC = pick(CN.filter(x => x !== p.neckC && x !== p.shirt)); },
        shoe: (p) => { p.shoe = OTHER(CN, p.shoe); }, n: (p) => { p.n = OTHER([1, 2, 3], p.n); }, friend: (p) => { p.friend = OTHER(FRIEND, p.friend); },
        wink: (p) => { p.expr = p.expr === 'wink' ? 'happy' : 'wink'; },
        pat: (p) => { p.pat = OTHER(PAT, p.pat); }, bag: (p) => { p.bag = pick(['none'].concat(CN).filter(x => x !== p.bag && x !== p.shirt)); }, watch: (p) => { p.watch = pick(['none'].concat(CN).filter(x => x !== p.watch)); }, sky: (p) => { p.sky = OTHER([0, 1, 2, 3], p.sky); }, pocket: (p) => { p.pocket = !p.pocket; }, th: (p) => { p.th = OTHER([0, 1, 2], p.th); }
    };
    const SENT_OF = { shirt: 'shirt', hold: 'hold', holdC: 'hold', place: 'place', hat: 'hat', hatC: 'hat', expr: 'expr', wink: 'expr', glass: 'glass', neck: 'neck', neckC: 'neck', shoe: 'shoe', n: 'n', friend: 'friend', pat: 'pat', th: 'th', bag: 'bag', watch: 'watch', sky: 'sky', pocket: 'pocket' };
    /* every level: the same scene and the same animal in every picture; only the size of the difference changes */
    const LEVELS = {
        easy: { name: 'Easy', pics: 2, sents: 2, emo: '🌱', ch: ['hold', 'hat', 'glass', 'pat', 'th', 'bag'], k: 1, col: '#22c55e' },
        normal: { name: 'Normal', pics: 4, sents: 4, emo: '⭐', ch: ['expr', 'neck', 'holdC', 'pat', 'th', 'hatC', 'bag', 'pocket', 'hat'], k: 1, col: '#f59e0b' },
        hard: { name: 'Hard', pics: 6, sents: 8, emo: '🚀', ch: ['n', 'shoe', 'friend', 'wink', 'neckC', 'watch', 'sky', 'pocket'], k: 1, col: '#a855f7' }
    };
    function makeAnimal(lvKey) {
        const L = LEVELS[lvKey], seen = SEEN();
        let target, tries = 0;
        do { target = randPic(); if (lvKey === 'hard') { if (target.hat === 'none') target.hat = pick(['cap', 'party', 'beanie']); if (target.neck === 'none') target.neck = pick(['scarf', 'bowtie']); if (!COLORED[target.hold]) target.hold = pick(Object.keys(COLORED)); if (target.expr !== 'wink') target.expr = 'happy'; } if (target.glass === 'sun' && (L.ch.indexOf('expr') >= 0 || L.ch.indexOf('wink') >= 0)) target.glass = pick(['none', 'round']); tries++; } while (seen.has(sig(target)) && tries < 50);
        const pics = [target], used = [], sigs = new Set([sig(target)]);
        const pool = shuf(L.ch);
        for (let d = 1; d < L.pics; d++) {
            let q = null, ch = null;
            for (let t = 0; t < 30 && !q; t++) {
                const c = [pool[(d - 1 + t) % pool.length]];
                if (used.indexOf(c[0]) >= 0 && t < pool.length) continue;
                const x = Object.assign({}, target); c.forEach(a => CHANGE[a](x));
                if (!sigs.has(sig(x)) && c.every(a => describe(x, SENT_OF[a]) !== describe(target, SENT_OF[a]))) { q = x; ch = c; }
            }
            if (!q) { q = Object.assign({}, target); CHANGE.shirt(q); ch = ['shirt']; }
            sigs.add(sig(q)); used.push(...ch); pics.push(q);
        }
        /* the story: where it is first, then every sentence that tells the target apart, then other true details */
        const need = []; used.forEach(a => { const s = SENT_OF[a]; if (need.indexOf(s) < 0) need.push(s); });
        const order = ['place', 'th', 'sky', 'shirt', 'pat', 'pocket', 'bag', 'hat', 'hold', 'watch', 'expr', 'glass', 'neck', 'shoe', 'n', 'friend'];
        let keys = ['place'].concat(need.filter(k => k !== 'place')).slice(0, L.sents);
        shuf(order).forEach(k => { if (keys.length < L.sents && keys.indexOf(k) < 0) keys.push(k); });
        keys.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        const sents = keys.map((k, i) => describe(target, k, i === 0));
        seen.add(sig(target)); SEENSAVE();
        return { target: 0, pics, order: shuf(pics.map((_, i) => i)), sents, keys, tp: 'animal' };
    }
    /* English sentences for one detail of a picture */
    function describe(p, k, first) { if (p.tp) return k === 'intro' ? TOP[p.tp].intro(p) : fixA(TOP[p.tp].A[k].say(p)); return said(p, k, first).replace(/\b([Aa]) ([aeiou])/g, '$1n $2'); }
    function said(p, k, first) {
        const A = first ? 'The ' + p.an : 'It', a = 'the ' + p.an, Its = first ? 'The ' + p.an + '’s' : 'Its';
        const num = ['no', 'one', 'two', 'three'][p.n];
        switch (k) {
            case 'shirt': return A + ' is wearing a ' + p.shirt + ' T-shirt.';
            case 'pat': return p.pat === 'none' ? Its + ' T-shirt is plain.' : p.pat === 'stripes' ? Its + ' T-shirt has white stripes.' : p.pat === 'dots' ? Its + ' T-shirt has white dots.' : 'There is a star on ' + (first ? a + '’s' : 'its') + ' T-shirt.';
            case 'hat': return p.hat === 'none' ? A + ' has no hat.' : p.hat === 'crown' ? A + ' is wearing a golden crown.' : p.hat === 'cap' ? A + ' has a ' + p.hatC + ' cap.' : p.hat === 'party' ? A + ' is wearing a ' + p.hatC + ' party hat.' : p.hat === 'beanie' ? A + ' has a warm ' + p.hatC + ' hat.' : A + ' has a tall ' + p.hatC + ' top hat.';
            case 'hold': return p.hold === 'none' ? (first ? Its + ' hands are empty.' : 'Its hands are empty.') : p.hold === 'balloon' ? A + ' is holding a ' + p.holdC + ' balloon.' : p.hold === 'apple' ? A + ' has a red apple.' : p.hold === 'icecream' ? A + ' has a pink ice cream.' : p.hold === 'book' ? A + ' is holding a ' + p.holdC + ' book.' : p.hold === 'flower' ? A + ' is holding a flower.' : p.hold === 'ball' ? A + ' has a ' + p.holdC + ' ball.' : A + ' is holding a ' + p.holdC + ' umbrella.';
            case 'expr': return p.expr === 'happy' ? A + ' is smiling.' : p.expr === 'sad' ? A + ' looks sad.' : p.expr === 'surprised' ? A + ' looks surprised.' : p.expr === 'sleeping' ? A + ' is sleeping with its eyes closed.' : A + ' is winking with one eye.';
            case 'glass': return p.glass === 'none' ? A + ' isn’t wearing glasses.' : p.glass === 'round' ? A + ' is wearing round glasses.' : A + ' is wearing sunglasses.';
            case 'neck': return p.neck === 'none' ? 'There is nothing around ' + (first ? a + '’s' : 'its') + ' neck.' : p.neck === 'scarf' ? A + ' has a ' + p.neckC + ' scarf.' : A + ' has a ' + p.neckC + ' bow tie.';
            case 'shoe': return Its + ' shoes are ' + p.shoe + '.';
            case 'bag': return p.bag === 'none' ? A + ' has no backpack.' : A + ' has a ' + p.bag + ' backpack.';
            case 'watch': return p.watch === 'none' ? A + ' isn’t wearing a watch.' : A + ' is wearing a ' + p.watch + ' watch.';
            case 'pocket': return p.pocket ? Its + ' T-shirt has a pocket.' : Its + ' T-shirt has no pocket.';
            case 'sky': { const w = p.place === 'night' ? ['bat', 'bats'] : ['bird', 'birds']; return p.sky === 0 ? 'There are no ' + w[1] + ' in the sky.' : p.sky === 1 ? 'There is one ' + w[0] + ' in the sky.' : 'There are ' + ['', '', 'two', 'three'][p.sky] + ' ' + w[1] + ' in the sky.'; }
            case 'place': return p.place === 'park' ? (first ? 'The ' + p.an + ' is in the park.' : 'It is in the park.') : p.place === 'beach' ? (first ? 'The ' + p.an + ' is at the beach.' : 'It is at the beach.') : p.place === 'snow' ? (first ? 'It is snowing, and the ' + p.an + ' is outside.' : 'It is snowing.') : (first ? 'It is night, and the ' + p.an + ' is outside.' : 'It is night time.');
            case 'th': {
                const t = TH[p.place][p.th];
                return ({ park: { house: 'There is a little red house behind it.', kite: 'A kite is flying in the sky.', swing: 'There is a swing behind it.' },
                    beach: { castle: 'There is a sandcastle on the sand.', boat: 'A little boat is sailing on the sea.', crab: 'A red crab is walking on the sand.' },
                    snow: { snowman: 'There is a snowman behind it.', sled: 'There is a red sled in the snow.', house: 'There is a little house in the snow.' },
                    night: { house: 'There is a house with a yellow window.', owl: 'An owl is sitting in the tree.', lamp: 'There is a street lamp behind it.' } })[p.place][t];
            }
            case 'n': {
                const thing = p.place === 'park' ? ['flower', 'flowers', 'on the grass'] : p.place === 'beach' ? ['shell', 'shells', 'on the sand'] : p.place === 'snow' ? ['snowball', 'snowballs', 'on the snow'] : ['big star', 'big stars', 'in the sky'];
                return 'There ' + (p.n === 1 ? 'is ' + num + ' ' + thing[0] : 'are ' + num + ' ' + thing[1]) + ' ' + thing[2] + '.';
            }
            case 'friend': return p.friend === 'none' ? (first ? 'The ' + p.an + ' is all alone.' : 'It is all alone.') : p.friend === 'butterfly' ? 'A butterfly is flying next to ' + (first ? a : 'it') + '.' : 'A little bird is sitting next to ' + (first ? a : 'it') + '.';
        }
        return '';
    }

    /* ===================== DRAWING A PICTURE (SVG, storybook style with soft light) ===================== */
    let UID = 0;
    const hx = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const tone = (h, a) => '#' + hx(h).map(v => Math.max(0, Math.min(255, Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a))))).map(v => v.toString(16).padStart(2, '0')).join('');
    function star(cx, cy, r1, r2) { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; }
    function draw(p) {
        const id = 'lf' + (++UID), A = AN[p.an], defs = [];
        const K = {
            id, A, defs, c: (n) => COL[n] || n,
            rg: (col, cx, cy) => { const k = id + 'g' + defs.length; defs.push('<radialGradient id="' + k + '" cx="' + (cx || .36) + '" cy="' + (cy || .3) + '" r=".85"><stop offset="0" stop-color="' + tone(col, .42) + '"/><stop offset=".55" stop-color="' + col + '"/><stop offset="1" stop-color="' + tone(col, -.3) + '"/></radialGradient>'); return 'url(#' + k + ')'; },
            lg: (a, b) => { const k = id + 'g' + defs.length; defs.push('<linearGradient id="' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'); return 'url(#' + k + ')'; },
            ol: (col, w) => ' stroke="' + tone(col, -.48) + '" stroke-width="' + (w || 1.4) + '" stroke-linejoin="round" stroke-linecap="round"'
        };
        const night = p.place === 'night' || p.time === 'night' || p.tp === 'space', lk = id + 'L', vk = id + 'V', bk = id + 'B';
        defs.push('<radialGradient id="' + lk + '" cx=".88" cy=".08" r=".9"><stop offset="0" stop-color="' + (night ? '#fff6c9' : '#fff7d6') + '" stop-opacity="' + (night ? '.12' : '.32') + '"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="' + vk + '" cx=".5" cy=".5" r=".72"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="' + (night ? '#000010' : '#20304a') + '" stop-opacity="' + (night ? '.45' : '.22') + '"/></radialGradient><filter id="' + bk + '" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.6"/></filter>');
        K.blur = 'url(#' + bk + ')';
        const body = (p.tp ? TOP[p.tp].draw(p, K) : scene(p, K) + animal(p, K)) + '<rect width="200" height="200" fill="url(#' + lk + ')"/><rect width="200" height="200" fill="url(#' + vk + ')"/>';
        return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' + defs.join('') + '</defs>' + body + '</svg>';
    }
    const cloud = (x, y, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="2" cy="4" rx="21" ry="6" fill="#cfe3f3" opacity=".7"/><g fill="#fff"><ellipse cx="0" cy="0" rx="20" ry="8"/><circle cx="-7" cy="-5" r="8"/><circle cx="5" cy="-8" r="10"/></g></g>';
    function grass(n, y0, col) { let s = '<g stroke="' + col + '" stroke-width="1.2" stroke-linecap="round" fill="none">'; for (let i = 0; i < n; i++) { const x = (i * 37) % 196 + 2, y = y0 + (i * 17) % 44; s += '<path d="M' + x + ' ' + y + 'l-2 -6M' + x + ' ' + y + 'l1 -7M' + x + ' ' + y + 'l4 -5"/>'; } return s + '</g>'; }
    function scene(p, K) {
        const { rg, lg, ol } = K, th = TH[p.place][p.th];
        let s = '';
        const sky = { park: ['#69b8ee', '#e2f4ff'], beach: ['#57aeea', '#e8f8ff'], snow: ['#9db1d3', '#edf2fa'], night: ['#0f1745', '#3d4898'] }[p.place];
        s += '<rect width="200" height="200" fill="' + lg(sky[0], sky[1]) + '"/>';
        if (p.place === 'park' || p.place === 'beach') s += '<circle cx="172" cy="30" r="27" fill="#ffe680" opacity=".28"/><circle cx="172" cy="30" r="15" fill="' + rg('#ffd23f') + '"/>' + cloud(112, 30, .8) + cloud(70, 52, .55);
        /* birds or bats in the sky */
        const SK = p.place === 'night' ? [[58, 46], [118, 8], [78, 16]] : [[60, 14], [96, 7], [132, 16]];
        for (let i = 0; i < p.sky; i++) { const [x, y] = SK[i]; s += p.place === 'night' ? '<path d="M' + x + ' ' + y + ' q-4 -4 -9 -2 q2 2 1 4 q3 -1 4 1 q2 -3 4 -3 q2 0 4 3 q1 -2 4 -1 q-1 -2 1 -4 q-5 -2 -9 2z" fill="#0b0f2a" stroke="#7a84c8" stroke-width=".5"/>' : '<path d="M' + (x - 7) + ' ' + y + ' q3.5 -4 7 0 q3.5 -4 7 0" stroke="#2c3550" stroke-width="1.6" fill="none" stroke-linecap="round"/>'; }
        const fence = (y, col) => { let f = '<g fill="' + col + '" stroke="' + tone(col, -.4) + '" stroke-width=".8">'; for (let x = 46; x < 150; x += 12) f += '<path d="M' + x + ' ' + (y + 16) + ' v-14 l3 -3 l3 3 v14z"/>'; return f + '<rect x="44" y="' + (y + 4) + '" width="108" height="3" rx="1"/><rect x="44" y="' + (y + 10) + '" width="108" height="3" rx="1"/></g>'; };
        if (p.place === 'park') {
            if (th === 'kite') s += '<path d="M40 52 q-6 14 4 24 q-8 8 -2 20" stroke="#6b5a4a" stroke-width="1" fill="none"/><path d="M40 18 L52 32 L40 52 L28 32z" fill="' + rg('#ef4444') + '"' + ol('#ef4444') + '/><path d="M40 18 V52 M28 32 H52" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/><path d="M44 78 l4 -2 l-1 4z M42 92 l4 -2 l-1 4z" fill="#facc15"/>';
            s += '<path d="M0 134 Q40 108 92 126 Q140 104 200 122 V160 H0z" fill="' + lg('#a4dc8e', '#7cc66b') + '"/>';
            if (th === 'house') s += '<rect x="156" y="104" width="34" height="30" fill="' + rg('#f4e3c3') + '"' + ol('#f4e3c3') + '/><path d="M151 106 L173 86 L195 106z" fill="' + rg('#d94b3b') + '"' + ol('#d94b3b') + '/><rect x="161" y="111" width="10" height="9" fill="#8fd3ff" stroke="#fff" stroke-width="1.6"/><rect x="176" y="116" width="9" height="18" rx="1.5" fill="#8a5a36"/>';
            if (th === 'swing') s += '<path d="M156 140 L164 92 L188 92 L196 140" stroke="#8a5a36" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M170 92 V126 M182 92 V126" stroke="#6b5a4a" stroke-width="1"/><rect x="167" y="125" width="18" height="4" rx="1.5" fill="#ef4444"/>';
            s += fence(128, '#e8cfa6');
            s += '<path d="M0 146 Q100 132 200 146 V200 H0z" fill="' + lg('#86d06f', '#4ea545') + '"/><path d="M60 200 Q96 170 98 146 L104 146 Q110 172 150 200z" fill="#d9c49a" opacity=".55"/>' + grass(30, 152, '#3a8e37');
            s += '<ellipse cx="141" cy="178" rx="5" ry="3.4" fill="' + rg('#a3a7b0') + '"/><ellipse cx="148" cy="181" rx="3.4" ry="2.4" fill="' + rg('#b5b9c2') + '"/><g transform="translate(152 196)"><rect x="-1.4" y="-6" width="2.8" height="6" fill="#f4ead8"/><path d="M-6 -5 q6 -9 12 0z" fill="#e5483a"/><circle cx="-2" cy="-7" r="1" fill="#fff"/><circle cx="2" cy="-6" r=".8" fill="#fff"/></g>';
            s += '<path d="M18 160 L22 102 L30 102 L34 160z" fill="' + lg('#9a6a42', '#6b4226') + '"/><circle cx="26" cy="88" r="22" fill="' + rg('#4fae52') + '"/><circle cx="10" cy="102" r="13" fill="' + rg('#46a14a') + '"/><circle cx="42" cy="100" r="14" fill="' + rg('#58b85b') + '"/><circle cx="18" cy="84" r="2.6" fill="#e53935"/><circle cx="34" cy="94" r="2.6" fill="#e53935"/><circle cx="12" cy="104" r="2.4" fill="#e53935"/>';
        }
        if (p.place === 'beach') {
            s += '<rect y="116" width="200" height="34" fill="' + lg('#2f9fdc', '#6fcbf0') + '"/><path d="M8 126 q8 -4 16 0 M60 132 q8 -4 16 0 M120 124 q8 -4 16 0 M160 136 q8 -4 16 0" stroke="#fff" stroke-opacity=".75" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
            if (th === 'boat') s += '<path d="M24 128 H58 L52 138 H30z" fill="' + rg('#9a5b34') + '"' + ol('#9a5b34') + '/><path d="M41 126 V98 L58 124z" fill="' + rg('#ffffff') + '"' + ol('#c9d6ea') + '/><path d="M41 98 L28 124 H41z" fill="#f87171"/>';
            s += '<path d="M104 116 h14 l-2 3 h-10z" fill="#5b6b86"/><path d="M110 116 v-6 l5 5z" fill="#fff" opacity=".9"/>';
            s += '<path d="M0 146 Q100 134 200 148 V200 H0z" fill="' + lg('#f8e2ad', '#e7c07a') + '"/>';
            s += '<g transform="translate(146 184)"><path d="M-6 -8 h12 l-2 10 h-8z" fill="' + rg('#3b82f6') + '"' + ol('#3b82f6', 1) + '/><path d="M-6 -8 q6 -7 12 0" stroke="#1e3a8a" stroke-width="1" fill="none"/><path d="M8 2 l6 -14" stroke="#8a5a36" stroke-width="1.6"/><path d="M12 -15 l5 1 l-2 5 l-4 -2z" fill="#facc15"/></g><path d="' + star(128, 195, 6, 2.6) + '" fill="#fb923c" stroke="#c2410c" stroke-width=".6"/>';
            for (let i = 0; i < 26; i++) s += '<circle cx="' + ((i * 41) % 196 + 2) + '" cy="' + (154 + (i * 23) % 44) + '" r=".9" fill="#c99a52" opacity=".6"/>';
            s += '<path d="M24 162 Q20 130 30 92" stroke="#9b6b3e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M24 160 Q21 130 30 94" stroke="#c4935f" stroke-width="2" fill="none" stroke-dasharray="3 4"/>' +
                ['M30 92 Q10 82 2 96 Q14 86 30 92', 'M30 92 Q50 78 62 92 Q46 84 30 92', 'M30 92 Q22 70 6 70 Q22 76 30 92', 'M30 92 Q40 68 58 70 Q40 76 30 92'].map(d => '<path d="' + d + '" fill="#3fa34d" stroke="#2c7a37" stroke-width="1.2"/>').join('') + '<circle cx="28" cy="96" r="3.4" fill="#8b5a2b"/><circle cx="33" cy="97" r="3.2" fill="#7a4e24"/>';
            if (th === 'castle') s += '<rect x="158" y="130" width="34" height="22" fill="' + rg('#e9c47e') + '"' + ol('#e9c47e') + '/><path d="M156 130 h8 v-14 h-3 v3 h-2 v-3 h-3z M186 130 h8 v-14 h-3 v3 h-2 v-3 h-3z" fill="' + rg('#e3b96c') + '"' + ol('#e3b96c') + '/><path d="M171 152 v-9 a4 4 0 0 1 8 0 v9z" fill="#b8874a"/><path d="M190 116 v-10 l7 3 l-7 3" fill="#ef4444" stroke="#6b5a4a" stroke-width=".8"/>';
            if (th === 'crab') s += '<g transform="translate(172 168)"><ellipse rx="11" ry="7" fill="' + rg('#e5483a') + '"' + ol('#e5483a') + '/><path d="M-10 2 l-6 4 M-9 4 l-5 6 M10 2 l6 4 M9 4 l5 6" stroke="#b53328" stroke-width="1.6" stroke-linecap="round"/><circle cx="-13" cy="-8" r="4" fill="#e5483a"/><circle cx="13" cy="-8" r="4" fill="#e5483a"/><path d="M-4 -6 v-5 M4 -6 v-5" stroke="#b53328" stroke-width="1.2"/><circle cx="-4" cy="-12" r="1.8" fill="#111"/><circle cx="4" cy="-12" r="1.8" fill="#111"/></g>';
        }
        if (p.place === 'snow') {
            s += '<path d="M0 130 Q60 110 120 128 Q160 114 200 126 V160 H0z" fill="' + lg('#f5f8ff', '#d7e2f3') + '"/>';
            const pine = (x, y, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-3" y="0" width="6" height="10" fill="#6b4226"/><path d="M-18 2 L0 -22 L18 2z M-15 -12 L0 -34 L15 -12z M-11 -26 L0 -44 L11 -26z" fill="#3c7a57"/><path d="M-9 -9 L0 -22 L9 -9 Q0 -12 -9 -9z M-7 -24 L0 -34 L7 -24 Q0 -26 -7 -24z M-5 -37 L0 -44 L5 -37z" fill="#fff"/></g>';
            s += pine(22, 140, 1.15) + pine(48, 138, .8) + pine(140, 132, .55) + fence(130, '#b98a5e');
            if (th === 'snowman') s += '<circle cx="174" cy="138" r="13" fill="' + rg('#ffffff') + '"' + ol('#c9d6ea') + '/><circle cx="174" cy="116" r="9" fill="' + rg('#ffffff') + '"' + ol('#c9d6ea') + '/><circle cx="171" cy="114" r="1.3" fill="#222"/><circle cx="177" cy="114" r="1.3" fill="#222"/><path d="M174 117 l7 1.5 l-7 1.5z" fill="#fb923c"/><path d="M166 124 q8 4 16 0" stroke="#ef4444" stroke-width="3" fill="none"/><path d="M162 134 l-10 -8 M186 134 l10 -8" stroke="#6b4226" stroke-width="1.6"/><circle cx="174" cy="134" r="1.2" fill="#222"/><circle cx="174" cy="140" r="1.2" fill="#222"/>';
            if (th === 'house') s += '<rect x="156" y="108" width="34" height="28" fill="' + rg('#c98b5a') + '"' + ol('#c98b5a') + '/><path d="M151 110 L173 90 L195 110z" fill="' + rg('#7a4b2e') + '"/><path d="M151 110 L173 90 L195 110 Q173 104 151 110z" fill="#fff"/><rect x="161" y="115" width="10" height="9" fill="#ffd970" stroke="#fff" stroke-width="1.4"/><rect x="176" y="118" width="9" height="18" rx="1.5" fill="#5a3524"/>';
            s += '<path d="M0 148 Q100 134 200 148 V200 H0z" fill="' + lg('#ffffff', '#d9e4f5') + '"/><ellipse cx="60" cy="170" rx="30" ry="4" fill="#c9d8ee" opacity=".6"/><ellipse cx="150" cy="186" rx="34" ry="4" fill="#c9d8ee" opacity=".6"/>';
            for (let i = 0; i < 6; i++) s += '<ellipse cx="' + (30 + i * 9) + '" cy="' + (164 + (i % 2) * 4) + '" rx="2" ry="3" fill="#c3d3ea"/>';
            s += '<ellipse cx="145" cy="176" rx="9" ry="6" fill="' + rg('#ffffff') + '"' + ol('#d5e0f0', 1) + '/><circle cx="141" cy="174" r="1.4" fill="#e53935"/><circle cx="147" cy="173" r="1.4" fill="#e53935"/>';
            if (th === 'sled') s += '<path d="M156 166 h32 q6 0 6 -6" stroke="#6b5a4a" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="158" y="154" width="28" height="7" rx="2" fill="' + rg('#ef4444') + '"' + ol('#ef4444') + '/><path d="M162 161 v5 M182 161 v5" stroke="#6b5a4a" stroke-width="1.6"/>';
            for (let i = 0; i < 30; i++) s += '<circle cx="' + ((i * 53) % 196 + 4) + '" cy="' + ((i * 37) % 150 + 4) + '" r="' + (1.2 + (i % 3) * .6) + '" fill="#fff" opacity=".9"/>';
        }
        if (p.place === 'night') {
            for (let i = 0; i < 18; i++) s += '<circle cx="' + ((i * 47) % 190 + 5) + '" cy="' + ((i * 29) % 96 + 6) + '" r="' + (i % 4 ? .8 : 1.3) + '" fill="#fff" opacity=".8"/>';
            s += '<circle cx="162" cy="34" r="26" fill="#fff6c9" opacity=".12"/><circle cx="162" cy="34" r="14" fill="#fff4bf"/><circle cx="168" cy="29" r="12" fill="#262f6f"/>';
            s += '<path d="M0 132 Q50 112 110 128 Q160 112 200 126 V160 H0z" fill="' + lg('#2f5f6e', '#22475a') + '"/>';
            if (th === 'house') s += '<rect x="156" y="104" width="34" height="30" fill="' + lg('#5a4a6e', '#3f3352') + '"/><path d="M151 106 L173 86 L195 106z" fill="#2c2440"/><rect x="161" y="111" width="11" height="10" fill="#ffd54a"/><rect x="157" y="107" width="19" height="18" fill="#ffd54a" opacity=".2"/><rect x="178" y="116" width="9" height="18" rx="1.5" fill="#2a1f33"/>';
            if (th === 'lamp') s += '<circle cx="178" cy="88" r="18" fill="#ffe680" opacity=".22"/><rect x="176.5" y="90" width="3" height="58" fill="#30364f"/><path d="M170 90 h16 l-3 -8 h-10z" fill="#30364f"/><circle cx="178" cy="91" r="4" fill="#ffe680"/>';
            s += fence(130, '#5b4a46');
            s += '<path d="M0 148 Q100 136 200 150 V200 H0z" fill="' + lg('#2f6b4c', '#1d4632') + '"/>' + grass(24, 154, '#245a3c');
            [[60, 120], [140, 104], [150, 170], [36, 150], [128, 186]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#f9f871" opacity=".25"/><circle cx="' + x + '" cy="' + y + '" r="1.4" fill="#f9f871"/>'; });
            s += '<g transform="translate(150 194)"><rect x="-1.4" y="-6" width="2.8" height="6" fill="#e9e2d0"/><path d="M-6 -5 q6 -9 12 0z" fill="#7c6cf0"/><circle cx="0" cy="-6" r="7" fill="#a99bff" opacity=".18"/></g>';
            s += '<path d="M18 160 L22 104 L30 104 L34 160z" fill="#3b2a22"/><path d="M30 112 L46 104" stroke="#3b2a22" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="90" r="21" fill="' + rg('#2f6644') + '"/><circle cx="10" cy="102" r="12" fill="#2a5c3d"/>';
            if (th === 'owl') s += '<g transform="translate(44 96)"><ellipse rx="7" ry="9" fill="' + rg('#9a7350') + '"/><circle cx="-3" cy="-3" r="3" fill="#fff6c9"/><circle cx="3" cy="-3" r="3" fill="#fff6c9"/><circle cx="-3" cy="-3" r="1.4" fill="#111"/><circle cx="3" cy="-3" r="1.4" fill="#111"/><path d="M-1 0 l1 2 l1 -2z" fill="#f59e0b"/><path d="M-6 -8 l2 3 M6 -8 l-2 3" stroke="#9a7350" stroke-width="2"/></g>';
        }
        /* the small things to count */
        const spots = [[20, 186], [180, 188], [48, 194]], stars = [[34, 24], [96, 16], [126, 44]];
        for (let i = 0; i < p.n; i++) {
            const [x, y] = spots[i];
            if (p.place === 'park') s += '<path d="M' + x + ' ' + y + ' v-11" stroke="#2f7d2e" stroke-width="2"/><path d="M' + x + ' ' + (y - 4) + ' q-5 -1 -6 -5 q5 0 6 5" fill="#3a8e37"/>' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (x + 4.4 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (y - 14 + 4.4 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="3.8" fill="' + rg('#ff6f9f') + '"/>').join('') + '<circle cx="' + x + '" cy="' + (y - 14) + '" r="2.6" fill="#ffd23f"/>';
            if (p.place === 'beach') s += '<path d="M' + (x - 8) + ' ' + y + ' q8 -16 16 0z" fill="' + rg('#ffc2b0') + '"' + ol('#ffc2b0') + '/><path d="M' + x + ' ' + (y - 9) + ' v9 M' + (x - 4) + ' ' + (y - 7) + ' l1.6 7 M' + (x + 4) + ' ' + (y - 7) + ' l-1.6 7" stroke="#d98a72" stroke-width="1"/>';
            if (p.place === 'snow') s += '<circle cx="' + x + '" cy="' + (y - 6) + '" r="7.5" fill="' + rg('#f4f8ff') + '" stroke="#7f97c4" stroke-width="1.8"/>';
            if (p.place === 'night') { const [sx, sy] = stars[i]; s += '<circle cx="' + sx + '" cy="' + sy + '" r="10" fill="#ffe066" opacity=".18"/><path d="' + star(sx, sy, 8, 3.6) + '" fill="#ffe066"/>'; }
        }
        /* a friend */
        if (p.friend === 'butterfly') s += '<g transform="translate(60 58) rotate(-12)"><path d="M0 0 Q-12 -14 -14 -2 Q-12 4 0 0 Q-10 10 -4 12 Q0 10 0 0" fill="' + rg('#ff8fd2') + '" stroke="#b04a8e" stroke-width=".8"/><path d="M0 0 Q12 -14 14 -2 Q12 4 0 0 Q10 10 4 12 Q0 10 0 0" fill="' + rg('#8fd0ff') + '" stroke="#3f7fb8" stroke-width=".8"/><rect x="-1.2" y="-6" width="2.4" height="14" rx="1.2" fill="#3a2a4a"/><path d="M0 -6 q-2 -4 -4 -5 M0 -6 q2 -4 4 -5" stroke="#3a2a4a" stroke-width=".8" fill="none"/></g>';
        if (p.friend === 'bird') s += '<g transform="translate(62 170)"><ellipse cx="0" cy="0" rx="9" ry="7" fill="' + rg('#ffd23f') + '"' + ol('#ffd23f', 1) + '/><circle cx="6" cy="-6" r="5" fill="' + rg('#ffd23f') + '"' + ol('#ffd23f', 1) + '/><circle cx="7.6" cy="-7" r="1.2" fill="#222"/><path d="M10.5 -6 l4.5 1.4 l-4.5 1.4z" fill="#ff8a00"/><path d="M-4 -2 q-6 4 -1 7" fill="#f2b100"/><path d="M-2 7 v3 M2 7 v3" stroke="#ff8a00" stroke-width="1.3"/></g>';
        return s;
    }
    function animal(p, K) {
        const { A, rg, ol, c, id, defs } = K, limb = A.limb || A.fur, sh = c(p.shirt), up = p.hold !== 'none';
        let s = '<ellipse cx="102" cy="186" rx="44" ry="7" fill="#1a2030" opacity=".32" filter="' + K.blur + '"/>';
        s += tail(p, K);
        // legs and shoes
        s += '<rect x="83" y="150" width="13" height="30" rx="6.5" fill="' + rg(limb) + '"' + ol(limb) + '/><rect x="104" y="150" width="13" height="30" rx="6.5" fill="' + rg(limb) + '"' + ol(limb) + '/>';
        const shoe = (x, d) => { const k = c(p.shoe); return '<path d="M' + (x - d * 7) + ' 186 H' + (x + d * 11) + ' Q' + (x + d * 13) + ' 177 ' + (x + d * 2) + ' 176 Q' + (x - d * 7) + ' 175 ' + (x - d * 7) + ' 186z" fill="' + rg(k) + '"' + ol(k) + '/><path d="M' + (x - d * 6) + ' 185 H' + (x + d * 10) + '" stroke="#fff" stroke-width="1.8" stroke-opacity=".8"/><circle cx="' + (x + d * 2) + '" cy="179.5" r="1.3" fill="#fff"/>'; };
        s += shoe(89.5, -1) + shoe(110.5, 1);
        const bagC = p.bag !== 'none' ? c(p.bag) : '';
        if (bagC) s += '<path d="M88 112 q12 -14 24 0" stroke="' + tone(bagC, -.3) + '" stroke-width="3" fill="none"/><rect x="59" y="110" width="82" height="46" rx="14" fill="' + rg(bagC) + '"' + ol(bagC) + '/><rect x="59" y="138" width="82" height="4" fill="' + tone(bagC, -.25) + '"/>';
        // arms
        const arm = (d) => '<path d="' + d + '" stroke="' + tone(limb, -.48) + '" stroke-width="13" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="' + limb + '" stroke-width="10.4" stroke-linecap="round" fill="none"/>';
        s += arm('M74 124 Q62 142 66 157') + '<circle cx="66" cy="159" r="6.6" fill="' + rg(limb) + '"' + ol(limb) + '/>';
        if (p.watch !== 'none') { const wc = c(p.watch); s += '<rect x="58.5" y="147" width="14" height="6.4" rx="2.4" fill="' + rg(wc) + '"' + ol(wc, 1) + ' transform="rotate(-12 65.5 150)"/><circle cx="65.5" cy="150" r="3.1" fill="#fff" stroke="#555" stroke-width=".8"/><path d="M65.5 150 v-1.8 M65.5 150 h1.4" stroke="#333" stroke-width=".6"/>'; }
        s += up ? arm('M126 124 Q142 122 143 110') : arm('M126 124 Q138 142 134 157') + '<circle cx="134" cy="159" r="6.6" fill="' + rg(limb) + '"' + ol(limb) + '/>';
        // the T-shirt with its pattern
        const shirt = 'M70 124 Q72 105 100 105 Q128 105 130 124 L133 156 Q100 168 67 156z', cp = id + 'c';
        defs.push('<clipPath id="' + cp + '"><path d="' + shirt + '"/></clipPath>');
        s += '<path d="' + shirt + '" fill="' + rg(sh, .4, .25) + '"' + ol(sh) + '/>';
        let pat = '';
        if (p.pat === 'stripes') for (let y = 115; y < 166; y += 9) pat += '<rect x="60" y="' + y + '" width="80" height="3.6" fill="#fff" opacity=".7"/>';
        if (p.pat === 'dots') for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) pat += '<circle cx="' + (74 + q * 10 + (r % 2) * 5) + '" cy="' + (116 + r * 9) + '" r="2.2" fill="#fff" opacity=".8"/>';
        if (p.pat === 'star') pat += '<path d="' + star(100, 136, 10, 4.4) + '" fill="#fff6c2" stroke="#fff" stroke-width="1"/>';
        s += '<g clip-path="url(#' + cp + ')">' + pat + '<path d="M67 150 Q100 162 133 150 L133 170 H67z" fill="#000" opacity=".1"/></g>';
        if (p.pocket) s += '<path d="M80 121 h14 v10 q-7 4 -14 0z" fill="' + tone(sh, -.14) + '" stroke="' + tone(sh, -.45) + '" stroke-width="1"/><path d="M81.5 123.5 h11" stroke="#fff" stroke-opacity=".7" stroke-width=".9" stroke-dasharray="2 1.6"/>';
        if (bagC) s += '<path d="M79 109 Q84 130 81 154 M121 109 Q116 130 119 154" stroke="' + tone(bagC, -.2) + '" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M79 109 Q84 130 81 154 M121 109 Q116 130 119 154" stroke="#fff" stroke-opacity=".25" stroke-width="1.2" fill="none"/>';
        s += '<circle cx="75" cy="118" r="9" fill="' + rg(sh) + '"' + ol(sh) + '/><circle cx="125" cy="118" r="9" fill="' + rg(sh) + '"' + ol(sh) + '/>';
        s += '<path d="M90 107 q10 9 20 0" stroke="' + tone(sh, -.35) + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        // head
        s += ears(p, K);
        const fur = rg(A.fur, .38, .28);
        if (p.an === 'frog') s += '<circle cx="85" cy="64" r="12" fill="' + fur + '"' + ol(A.fur) + '/><circle cx="115" cy="64" r="12" fill="' + fur + '"' + ol(A.fur) + '/><ellipse cx="100" cy="88" rx="33" ry="26" fill="' + fur + '"' + ol(A.fur) + '/><ellipse cx="100" cy="98" rx="22" ry="11" fill="' + A.f2 + '" opacity=".8"/>';
        else {
            s += '<path d="M72 90 l-7 3 l6 3 l-5 4 l8 -1z M128 90 l7 3 l-6 3 l5 4 l-8 -1z" fill="' + A.fur + '"' + ol(A.fur, 1.1) + '/>';
            s += '<circle cx="100" cy="84" r="30" fill="' + fur + '"' + ol(A.fur) + '/>';
            if (p.an !== 'pig') { let f = '<g stroke="' + tone(A.fur, -.3) + '" stroke-width=".9" stroke-linecap="round" opacity=".45">'; for (let i = 0; i < 26; i++) { const a = (i * 13.8 + 4) * Math.PI / 180 * 1, r1 = 23 + (i % 3), r2 = r1 + 4; const x1 = 100 + r1 * Math.cos(a), y1 = 84 + r1 * Math.sin(a), x2 = 100 + r2 * Math.cos(a + .08), y2 = 84 + r2 * Math.sin(a + .08); if (y1 > 92 && x1 > 82 && x1 < 118) continue; f += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>'; } s += f + '</g>'; }
            s += '<path d="M76 68 A30 30 0 0 1 106 54.6" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        }
        if (p.hat === 'none' && p.an !== 'frog') s += '<path d="M91 56 q4 -7 9 -1 q4 -7 9 1" fill="' + A.fur + '"' + ol(A.fur, 1.2) + '/>';
        if (p.an === 'cat') s += '<path d="M100 57 v8 M92 59 l2 6 M108 59 l-2 6" stroke="' + tone(A.fur, -.28) + '" stroke-width="2.6" stroke-linecap="round"/><circle cx="93" cy="99" r="7.5" fill="' + A.f2 + '"/><circle cx="107" cy="99" r="7.5" fill="' + A.f2 + '"/>';
        if (p.an === 'dog' || p.an === 'bear') s += '<ellipse cx="100" cy="99" rx="15" ry="11" fill="' + rg(A.f2) + '"/>';
        if (p.an === 'fox') s += '<path d="M71 88 Q84 112 100 108 Q116 112 129 88 Q120 100 100 100 Q80 100 71 88z" fill="#fff"/>';
        if (p.an === 'rabbit') s += '<circle cx="94" cy="99" r="7" fill="#fff"/><circle cx="106" cy="99" r="7" fill="#fff"/>';
        if (p.an === 'panda') s += '<ellipse cx="88" cy="85" rx="9" ry="11.5" fill="#2b2b30" transform="rotate(-22 88 85)"/><ellipse cx="112" cy="85" rx="9" ry="11.5" fill="#2b2b30" transform="rotate(22 112 85)"/>';
        s += face(p, K);
        const ey = p.an === 'frog' ? 64 : 84;
        if (p.glass === 'round') s += '<circle cx="89" cy="' + ey + '" r="9" fill="#dff3ff" fill-opacity=".22" stroke="#3a2a1a" stroke-width="2.4"/><circle cx="111" cy="' + ey + '" r="9" fill="#dff3ff" fill-opacity=".22" stroke="#3a2a1a" stroke-width="2.4"/><path d="M98 ' + ey + ' h4" stroke="#3a2a1a" stroke-width="2.4"/><path d="M84 ' + (ey - 4) + ' l3 -2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';
        if (p.glass === 'sun') s += '<rect x="78" y="' + (ey - 6) + '" width="21" height="13" rx="6" fill="' + K.lg('#3a4256', '#12151f') + '"/><rect x="101" y="' + (ey - 6) + '" width="21" height="13" rx="6" fill="' + K.lg('#3a4256', '#12151f') + '"/><path d="M99 ' + (ey - 1) + ' h2" stroke="#12151f" stroke-width="2.6"/><path d="M82 ' + (ey - 3) + ' l5 -1 M105 ' + (ey - 3) + ' l5 -1" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>';
        s += neck(p, K) + hat(p, K) + hold(p, K);
        if (up) s += '<circle cx="143" cy="108" r="6.6" fill="' + rg(limb) + '"' + ol(limb) + '/>';
        if (p.expr === 'sleeping') { const zc = p.place === 'night' ? '#fff' : '#4b5bb0'; s += '<text x="130" y="60" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="' + zc + '">z</text><text x="138" y="48" font-family="Fredoka,sans-serif" font-weight="700" font-size="10" fill="' + zc + '">z</text>'; }
        return s;
    }
    function tail(p, K) {
        const { A, rg, ol } = K, f = A.fur, dk = tone(f, -.48);
        const st = (d, w, col) => '<path d="' + d + '" stroke="' + dk + '" stroke-width="' + (w + 2.6) + '" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="' + (col || f) + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
        switch (p.an) {
            case 'cat': return st('M124 150 Q152 152 152 126 Q152 108 142 100', 7);
            case 'dog': return st('M126 150 Q148 142 148 122', 8);
            case 'fox': return '<path d="M118 160 Q166 164 166 118 Q156 136 126 142z" fill="' + rg(f) + '"' + ol(f) + '/><path d="M166 118 Q164 134 154 142 Q160 128 158 120z" fill="#fff"/>';
            case 'pig': return '<path d="M128 150 q10 -2 8 -9 q-2 -6 -7 -2 q-3 4 2 7" stroke="#e88aa5" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
            case 'rabbit': return '<circle cx="129" cy="156" r="8" fill="' + rg('#ffffff') + '"' + ol('#e6e8f0') + '/>';
            case 'bear': return '<circle cx="127" cy="156" r="6" fill="' + rg(f) + '"' + ol(f) + '/>';
            case 'panda': return '<circle cx="127" cy="156" r="5.5" fill="#2b2b30"/>';
        }
        return '';
    }
    function ears(p, K) {
        const { A, rg, ol } = K, f = rg(A.fur), o = ol(A.fur);
        switch (A.ear) {
            case 'tri': return '<path d="M73 74 L77 44 L97 62z" fill="' + f + '"' + o + '/><path d="M127 74 L123 44 L103 62z" fill="' + f + '"' + o + '/><path d="M79 66 L80 52 L90 62z" fill="#ffb4c6"/><path d="M121 66 L120 52 L110 62z" fill="#ffb4c6"/>';
            case 'fox': return '<path d="M71 76 L75 40 L99 62z" fill="' + f + '"' + o + '/><path d="M129 76 L125 40 L101 62z" fill="' + f + '"' + o + '/><path d="M77 66 L77 48 L90 60z" fill="#3b2418"/><path d="M123 66 L123 48 L110 60z" fill="#3b2418"/>';
            case 'flop': return '<ellipse cx="70" cy="88" rx="10" ry="21" fill="' + rg(A.earC) + '"' + ol(A.earC) + ' transform="rotate(16 70 88)"/><ellipse cx="130" cy="88" rx="10" ry="21" fill="' + rg(A.earC) + '"' + ol(A.earC) + ' transform="rotate(-16 130 88)"/>';
            case 'round': return '<circle cx="76" cy="61" r="11" fill="' + f + '"' + o + '/><circle cx="124" cy="61" r="11" fill="' + f + '"' + o + '/><circle cx="76" cy="61" r="6" fill="' + A.f2 + '"/><circle cx="124" cy="61" r="6" fill="' + A.f2 + '"/>';
            case 'long': return '<ellipse cx="88" cy="42" rx="8.5" ry="25" fill="' + f + '"' + o + ' transform="rotate(-8 88 42)"/><ellipse cx="112" cy="42" rx="8.5" ry="25" fill="' + f + '"' + o + ' transform="rotate(8 112 42)"/><ellipse cx="88" cy="44" rx="4" ry="18" fill="#ffc4d6" transform="rotate(-8 88 44)"/><ellipse cx="112" cy="44" rx="4" ry="18" fill="#ffc4d6" transform="rotate(8 112 44)"/>';
            case 'panda': return '<circle cx="76" cy="61" r="11" fill="#2b2b30"/><circle cx="124" cy="61" r="11" fill="#2b2b30"/>';
            case 'pig': return '<path d="M75 68 L76 48 L93 60z" fill="' + rg('#ee9ab2') + '"' + ol('#ee9ab2') + '/><path d="M125 68 L124 48 L107 60z" fill="' + rg('#ee9ab2') + '"' + ol('#ee9ab2') + '/>';
        }
        return '';
    }
    function face(p, K) {
        const { A } = K, frog = p.an === 'frog', ey = frog ? 64 : 84, x1 = frog ? 85 : 89, x2 = frog ? 115 : 111, dk = '#1f1a17';
        let s = '';
        const eye = (x, big) => { const r = big ? 1.3 : 1; return '<ellipse cx="' + x + '" cy="' + ey + '" rx="' + (5.4 * r) + '" ry="' + (6.2 * r) + '" fill="#fff" stroke="' + tone(A.fur, -.5) + '" stroke-width="1"/><circle cx="' + (x + .5) + '" cy="' + (ey + .8) + '" r="' + (3.9 * (big ? .9 : 1)) + '" fill="' + A.iris + '"/><circle cx="' + (x + .5) + '" cy="' + (ey + .8) + '" r="' + (2.1 * (big ? .8 : 1)) + '" fill="#111"/><circle cx="' + (x + 2) + '" cy="' + (ey - 1.4) + '" r="1.4" fill="#fff"/><circle cx="' + (x - 1.2) + '" cy="' + (ey + 2.6) + '" r=".7" fill="#fff" opacity=".8"/>'; };
        const shut = (x) => '<path d="M' + (x - 5.5) + ' ' + ey + ' q5.5 5 11 0" stroke="' + dk + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M' + (x - 4) + ' ' + (ey + 2.4) + ' l-1.4 2 M' + x + ' ' + (ey + 3.6) + ' v2.2 M' + (x + 4) + ' ' + (ey + 2.4) + ' l1.4 2" stroke="' + dk + '" stroke-width="1.1" stroke-linecap="round"/>';
        if (p.expr === 'sleeping') s += shut(x1) + shut(x2);
        else if (p.expr === 'surprised') s += eye(x1, 1) + eye(x2, 1);
        else if (p.expr === 'wink') s += eye(x1) + '<path d="M' + (x2 - 5.5) + ' ' + (ey + 1) + ' q5.5 -6 11 0" stroke="' + dk + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        else s += eye(x1) + eye(x2);
        if (p.expr === 'sad' && p.glass !== 'sun') s += '<path d="M' + (x1 - 6) + ' ' + (ey - 10) + ' l9 3 M' + (x2 + 6) + ' ' + (ey - 10) + ' l-9 3" stroke="' + dk + '" stroke-width="2" stroke-linecap="round"/>';
        if (p.expr === 'sad' && p.glass === 'none') s += '<path d="M' + (x1 - 2) + ' ' + (ey + 8) + ' q-2.6 4 0 5.4 q2.6 -1.4 0 -5.4z" fill="#7cc8ff"/>';
        // nose
        const my = frog ? 100 : p.an === 'pig' ? 108 : 102;
        if (p.an === 'pig') s += '<ellipse cx="100" cy="98" rx="11" ry="8" fill="' + K.rg('#f08fac') + '"' + K.ol('#f08fac', 1) + '/><ellipse cx="96" cy="98" rx="2" ry="3" fill="#a8405f"/><ellipse cx="104" cy="98" rx="2" ry="3" fill="#a8405f"/>';
        else if (!frog) s += '<path d="M94.5 94 Q100 92 105.5 94 Q103 99.5 100 99.5 Q97 99.5 94.5 94z" fill="' + A.nose + '"/><ellipse cx="98.6" cy="94.6" rx="2" ry="1" fill="#fff" opacity=".55"/><path d="M100 99.5 v2.5" stroke="#3a2a22" stroke-width="1.6"/>';
        else s += '<circle cx="96" cy="88" r="1" fill="#2f6a22"/><circle cx="104" cy="88" r="1" fill="#2f6a22"/>';
        // mouth
        const w = frog ? 14 : 7;
        if (p.expr === 'sad') s += '<path d="M' + (100 - w) + ' ' + (my + 4) + ' Q100 ' + (my - 2) + ' ' + (100 + w) + ' ' + (my + 4) + '" stroke="#3a2a22" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
        else if (p.expr === 'surprised') s += '<ellipse cx="100" cy="' + (my + 3) + '" rx="4" ry="5" fill="#7a2e3a"/><ellipse cx="100" cy="' + (my + 5.5) + '" rx="2.4" ry="1.6" fill="#ff8a9a"/>';
        else if (p.expr === 'sleeping') s += '<path d="M96 ' + (my + 2) + ' q4 2.4 8 0" stroke="#3a2a22" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
        else s += '<path d="M' + (100 - w) + ' ' + my + ' Q100 ' + (my + (frog ? 14 : 10)) + ' ' + (100 + w) + ' ' + my + ' Z" fill="#8a2f3f" stroke="#3a2a22" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="100" cy="' + (my + (frog ? 6.5 : 5)) + '" rx="' + (frog ? 6 : 3.4) + '" ry="2" fill="#ff8a9a"/>';
        if (p.an === 'cat' || p.an === 'fox' || p.an === 'rabbit') s += '<path d="M68 95 l17 1 M68 101 l17 -2 M132 95 l-17 1 M132 101 l-17 -2" stroke="' + tone(A.fur, -.55) + '" stroke-width="1" stroke-opacity=".55" stroke-linecap="round"/>';
        if (p.an === 'rabbit') s += '<rect x="97" y="' + (my + 1) + '" width="6" height="5" rx="1.2" fill="#fff" stroke="#d9d9e0" stroke-width=".8"/>';
        if (p.expr !== 'sleeping') s += '<ellipse cx="' + (frog ? 76 : 79) + '" cy="' + (frog ? 92 : 96) + '" rx="6" ry="3.6" fill="#ff7f9f" opacity=".4"/><ellipse cx="' + (frog ? 124 : 121) + '" cy="' + (frog ? 92 : 96) + '" rx="6" ry="3.6" fill="#ff7f9f" opacity=".4"/>';
        return s;
    }
    function neck(p, K) {
        const { rg, ol, c } = K, k = c(p.neckC);
        if (p.neck === 'scarf') return '<path d="M73 109 Q100 124 127 109 L128 118 Q100 133 72 118z" fill="' + rg(k) + '"' + ol(k) + '/><path d="M110 119 l12 22 l-9 3 l-9 -21z" fill="' + rg(k) + '"' + ol(k) + '/><path d="M113 138 l-3 6 M117 137 l-1 6 M121 136 l1 6" stroke="' + tone(k, -.3) + '" stroke-width="1.4"/><path d="M80 115 h40" stroke="#fff" stroke-opacity=".45" stroke-width="1.8" stroke-dasharray="4 4"/>';
        if (p.neck === 'bowtie') return '<path d="M100 114 L85 105 Q82 114 85 123z" fill="' + rg(k) + '"' + ol(k) + '/><path d="M100 114 L115 105 Q118 114 115 123z" fill="' + rg(k) + '"' + ol(k) + '/><rect x="96" y="110" width="8" height="8" rx="2.5" fill="' + rg(k) + '"' + ol(k) + '/>';
        return '';
    }
    function hat(p, K) {
        const { rg, ol, c } = K, kk = c(p.hatC), k = rg(kk), o = ol(kk), top = p.an === 'frog' ? 54 : 56;
        if (p.hat === 'cap') return '<path d="M71 ' + (top + 12) + ' Q71 ' + (top - 13) + ' 100 ' + (top - 13) + ' Q129 ' + (top - 13) + ' 129 ' + (top + 12) + 'z" fill="' + k + '"' + o + '/><path d="M117 ' + (top + 10) + ' q23 -3 31 6 q-14 5 -31 2z" fill="' + k + '"' + o + '/><path d="M100 ' + (top - 13) + ' V' + (top + 11) + '" stroke="' + tone(kk, -.3) + '" stroke-width="1"/><circle cx="100" cy="' + (top - 13) + '" r="3" fill="' + tone(kk, .5) + '"/>';
        if (p.hat === 'party') return '<path d="M83 ' + (top + 6) + ' L100 ' + (top - 32) + ' L117 ' + (top + 6) + 'z" fill="' + k + '"' + o + '/><path d="M88 ' + (top - 6) + ' L112 ' + (top - 2) + ' M93 ' + (top - 17) + ' L107 ' + (top - 14) + '" stroke="#fff" stroke-width="3" stroke-opacity=".75"/><circle cx="100" cy="' + (top - 33) + '" r="5" fill="' + rg('#ffffff') + '"' + ol('#e2e8f0') + '/>';
        if (p.hat === 'crown') return '<path d="M77 ' + (top + 6) + ' L79 ' + (top - 15) + ' L90 ' + (top - 4) + ' L100 ' + (top - 19) + ' L110 ' + (top - 4) + ' L121 ' + (top - 15) + ' L123 ' + (top + 6) + 'z" fill="' + rg('#ffcc33') + '" stroke="#c98a00" stroke-width="1.6" stroke-linejoin="round"/><circle cx="100" cy="' + (top - 1) + '" r="3.2" fill="#ef4444"/><circle cx="87" cy="' + (top + 1) + '" r="2" fill="#3b82f6"/><circle cx="113" cy="' + (top + 1) + '" r="2" fill="#22c55e"/>';
        if (p.hat === 'beanie') return '<path d="M71 ' + (top + 10) + ' Q71 ' + (top - 19) + ' 100 ' + (top - 19) + ' Q129 ' + (top - 19) + ' 129 ' + (top + 10) + 'z" fill="' + k + '"' + o + '/><path d="M84 ' + (top - 12) + ' v20 M100 ' + (top - 18) + ' v24 M116 ' + (top - 12) + ' v20" stroke="' + tone(kk, -.22) + '" stroke-width="1.4"/><rect x="69" y="' + (top + 3) + '" width="62" height="11" rx="5.5" fill="' + rg(tone(kk, -.1)) + '"' + o + '/><circle cx="100" cy="' + (top - 21) + '" r="7" fill="' + rg('#ffffff') + '"' + ol('#e2e8f0') + '/>';
        if (p.hat === 'tophat') return '<rect x="73" y="' + (top + 1) + '" width="54" height="8" rx="4" fill="' + k + '"' + o + '/><rect x="83" y="' + (top - 31) + '" width="34" height="34" rx="4" fill="' + k + '"' + o + '/><rect x="83" y="' + (top - 7) + '" width="34" height="6" fill="#000" opacity=".28"/>';
        return '';
    }
    function hold(p, K) {
        const { rg, ol, c } = K, kc = c(p.holdC), k = rg(kc), o = ol(kc);
        switch (p.hold) {
            case 'balloon': return '<path d="M143 108 Q150 88 152 68" stroke="#666" stroke-width="1.1" fill="none"/><ellipse cx="154" cy="48" rx="16" ry="20" fill="' + k + '"' + o + '/><ellipse cx="148" cy="40" rx="4" ry="7" fill="#fff" opacity=".5"/><path d="M151 68 l3 -4 l3 4z" fill="' + kc + '"/>';
            case 'apple': return '<circle cx="148" cy="103" r="11" fill="' + rg('#e53935') + '"' + ol('#e53935') + '/><path d="M148 92 q2 -6 6 -7" stroke="#6b3e1f" stroke-width="2" fill="none"/><ellipse cx="154" cy="89" rx="5" ry="2.5" fill="#3fae49" transform="rotate(-25 154 89)"/>';
            case 'icecream': return '<path d="M140 102 L148 126 L156 102z" fill="' + rg('#e8b46a') + '"' + ol('#e8b46a') + '/><path d="M142 106 l10 4 M144 112 l8 3 M152 106 l-8 6" stroke="#c98c3e" stroke-width="1"/><circle cx="148" cy="96" r="10" fill="' + rg('#ff9ec7') + '"' + ol('#ff9ec7') + '/><circle cx="150" cy="86" r="2.4" fill="#ef4444"/>';
            case 'book': return '<g transform="rotate(-10 148 112)"><rect x="136" y="96" width="24" height="31" rx="3" fill="' + k + '"' + o + '/><rect x="139" y="98" width="3" height="27" fill="#fff" opacity=".55"/><rect x="145" y="104" width="11" height="4" rx="1" fill="#fff" opacity=".7"/></g>';
            case 'flower': return '<path d="M143 112 v-28" stroke="#2f7d2e" stroke-width="2.6"/><path d="M143 100 q-7 -2 -9 -7 q7 0 9 7" fill="#3a8e37"/>' + [0, 60, 120, 180, 240, 300].map(a => '<circle cx="' + (143 + 7 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (78 + 7 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="5" fill="' + rg('#ff6f9f') + '"/>').join('') + '<circle cx="143" cy="78" r="4.5" fill="#ffd23f"/>';
            case 'ball': return '<circle cx="150" cy="100" r="13" fill="' + k + '"' + o + '/><path d="M137 100 q13 7 26 0 M150 87 q-6 13 0 26" stroke="#fff" stroke-width="2.6" fill="none"/>';
            case 'umbrella': return '<path d="M143 112 V64" stroke="#5b4636" stroke-width="2.4"/><path d="M118 66 Q143 28 168 66 q-6 -5 -12.5 0 q-6 -5 -12.5 0 q-6 -5 -12.5 0 q-6 -5 -12.5 0z" fill="' + k + '"' + o + '/><path d="M143 32 Q134 48 130.5 66 M143 32 Q152 48 155.5 66" stroke="' + tone(kc, -.3) + '" stroke-width="1" fill="none"/><path d="M143 112 q0 6 -5 6" stroke="#5b4636" stroke-width="2.4" fill="none"/>';
        }
        return '';
    }

    /* ===================== MORE TOPICS: school, castle, bedroom, street, space ===================== */
    const CC = (n) => COL[n] || ({ grey: '#a3a9b6', white: '#f4f4f6' })[n] || n;
    const NUM = ['no', 'one', 'two', 'three', 'four', 'five'];
    const B = (a, b) => (p, k) => p[k] ? a : b;
    const WEATHER = { o: ['sunny', 'cloudy', 'rain'], l: 'n', say: (p) => p.weather === 'sunny' ? 'It is a sunny day.' : p.weather === 'cloudy' ? 'It is a cloudy day.' : 'It is raining.' };
    function skyBg(w, K) {
        const { lg, rg } = K;
        if (w === 'sunny') return '<rect width="200" height="200" fill="' + lg('#69b8ee', '#e2f4ff') + '"/><circle cx="174" cy="26" r="26" fill="#ffe680" opacity=".28"/><circle cx="174" cy="26" r="14" fill="' + rg('#ffd23f') + '"/>' + cloud(62, 28, .7) + cloud(118, 46, .5);
        if (w === 'cloudy') return '<rect width="200" height="200" fill="' + lg('#9fb3cb', '#e7eef6') + '"/>' + cloud(40, 30, 1) + cloud(112, 22, 1.15) + cloud(176, 40, .9) + cloud(80, 54, .7) + cloud(150, 62, .6);
        let s = '<rect width="200" height="200" fill="' + lg('#76839c', '#cdd6e4') + '"/>';
        [[40, 26, 1.1], [112, 20, 1.2], [176, 34, 1], [84, 48, .8]].forEach(([x, y, k]) => { s += '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="#8e99ad"><ellipse rx="20" ry="8"/><circle cx="-7" cy="-5" r="8"/><circle cx="5" cy="-8" r="10"/></g>'; });
        return s;
    }
    function rainFx(w) { if (w !== 'rain') return ''; let s = '<g stroke="#e6f2ff" stroke-width="1.2" stroke-linecap="round" opacity=".75">'; for (let i = 0; i < 46; i++) { const x = (i * 43) % 200, y = (i * 71) % 190 + 4; s += '<path d="M' + x + ' ' + y + ' l-2.4 7"/>'; } return s + '</g>'; }
    const treeS = (x, y, k, K) => '<path d="M' + (x - 2.5) + ' ' + y + ' h5 l-1 -' + (22 * k) + ' h-3z" fill="#7a4e2c"/><circle cx="' + x + '" cy="' + (y - 30 * k) + '" r="' + 13 * k + '" fill="' + K.rg('#4fae52') + '"/><circle cx="' + (x - 8 * k) + '" cy="' + (y - 22 * k) + '" r="' + 9 * k + '" fill="' + K.rg('#46a14a') + '"/><circle cx="' + (x + 8 * k) + '" cy="' + (y - 23 * k) + '" r="' + 9 * k + '" fill="' + K.rg('#58b85b') + '"/>';
    const kid = (x, y, c, hair, K) => '<g transform="translate(' + x + ' ' + y + ')"><ellipse cy="9" rx="7" ry="1.8" fill="#000" opacity=".18"/><path d="M-3 0 v8 M3 0 v8" stroke="#34364a" stroke-width="2.8" stroke-linecap="round"/><path d="M-6.5 1 Q-7 -12 0 -12 Q7 -12 6.5 1z" fill="' + K.rg(c) + '"' + K.ol(c, 1) + '/><circle cy="-17.5" r="5.8" fill="' + K.rg('#f1c49c') + '"' + K.ol('#e7b07f', .8) + '/><path d="M-5.8 -18 q.6 -6.6 5.8 -6.6 q5.4 0 5.8 6.6 q-3 -3.4 -5.8 -2.4 q-3 -1 -5.8 2.4z" fill="' + hair + '"/><circle cx="-2" cy="-17" r=".85" fill="#222"/><circle cx="2" cy="-17" r=".85" fill="#222"/><path d="M-2 -14.6 q2 1.6 4 0" stroke="#7a2e3a" stroke-width=".8" fill="none"/></g>';
    const TOP = {
        school: {
            intro: () => 'This is a school.',
            A: {
                wall: { o: ['yellow', 'orange', 'red', 'blue', 'green', 'pink'], l: 'e', say: (p) => 'The school is ' + p.wall + '.' },
                floors: { o: [2, 3], l: 'e', say: (p) => 'The school has ' + NUM[p.floors] + ' floors.' },
                bus: { o: [0, 1], l: 'e', say: (p) => p.bus ? 'A yellow school bus is in front of the school.' : 'There is no bus in front of the school.' },
                door: { o: CN, l: 'n', say: (p) => 'The door is ' + p.door + '.' },
                clock: { o: [0, 1], l: 'n', say: (p) => p.clock ? 'There is a clock on the roof.' : 'There is no clock on the roof.' },
                weather: WEATHER,
                flag: { o: CN, l: 'h', say: (p) => 'The flag on the roof is ' + p.flag + '.' },
                kids: { o: [0, 1, 2, 3], l: 'h', say: (p) => p.kids === 0 ? 'There are no children in front of the school.' : p.kids === 1 ? 'There is one child in front of the school.' : 'There are ' + NUM[p.kids] + ' children in front of the school.' },
                tree: { o: [1, 2, 3], l: 'h', say: (p) => p.tree === 1 ? 'There is one tree next to the school.' : 'There are ' + NUM[p.tree] + ' trees next to the school.' },
                bell: { o: [0, 1], l: 'h', say: (p) => p.bell ? 'There is a bell on the roof.' : 'There is no bell on the roof.' },
                bike: { o: [0, 1], l: 'h', say: (p) => p.bike ? 'A bike is standing near the door.' : 'There is no bike near the door.' }
            },
            ok: (p) => p.door !== p.wall,
            draw(p, K) {
                const { rg, lg, ol } = K, wc = CC(p.wall);
                let s = skyBg(p.weather, K);
                s += '<path d="M0 150 Q100 140 200 150 V200 H0z" fill="' + lg('#86d06f', '#4ea545') + '"/>' + grass(24, 160, '#3a8e37');
                [[20, 152, 1], [182, 150, .9], [164, 156, .7]].slice(0, p.tree).forEach(([x, y, k]) => { s += treeS(x, y, k, K); });
                const top = p.floors === 3 ? 60 : 86, bot = 156;
                s += '<rect x="40" y="' + top + '" width="120" height="' + (bot - top) + '" fill="' + rg(wc, .3, .2) + '"' + ol(wc) + '/>';
                for (let y = top + 4; y < bot; y += 7) s += '<path d="M41 ' + y + ' H159" stroke="' + tone(wc, -.12) + '" stroke-width=".6" opacity=".6"/>';
                if (p.bell) s += '<rect x="95" y="' + (top - 42) + '" width="10" height="14" fill="' + rg(tone(wc, -.1)) + '"' + ol(wc, 1) + '/><path d="M92 ' + (top - 42) + ' L100 ' + (top - 50) + ' L108 ' + (top - 42) + 'z" fill="' + rg('#9a3b2f') + '"/><path d="M97 ' + (top - 31) + ' q0 -8 3 -8 q3 0 3 8z" fill="' + rg('#f2c230') + '" stroke="#a87b00" stroke-width=".6"/>';
                s += '<path d="M68 ' + (top - 4) + ' L100 ' + (top - 30) + ' L132 ' + (top - 4) + 'z" fill="' + rg(tone(wc, -.08)) + '"' + ol(wc) + '/>';
                s += '<rect x="35" y="' + (top - 6) + '" width="130" height="8" rx="2" fill="' + rg('#8a4b3a') + '"' + ol('#8a4b3a', 1) + '/>';
                if (p.clock) s += '<circle cx="100" cy="' + (top - 14) + '" r="7" fill="' + rg('#ffffff') + '"' + ol('#c9ced8', 1.2) + '/><path d="M100 ' + (top - 14) + ' v-4.6 M100 ' + (top - 14) + ' h3.4" stroke="#222" stroke-width="1.1" stroke-linecap="round"/>';
                s += '<path d="M44 ' + (top - 6) + ' V' + (top - 38) + '" stroke="#5b5f6b" stroke-width="1.6"/><path d="M44 ' + (top - 38) + ' h18 q-3 5 0 10 h-18z" fill="' + rg(CC(p.flag)) + '"' + ol(CC(p.flag), .8) + '/>';
                const win = (x, y) => '<rect x="' + x + '" y="' + y + '" width="15" height="15" rx="1.5" fill="#fff"/><rect x="' + (x + 1.6) + '" y="' + (y + 1.6) + '" width="11.8" height="11.8" fill="' + lg('#d4efff', '#7cc3ef') + '"/><path d="M' + (x + 7.5) + ' ' + (y + 1.6) + ' v11.8 M' + (x + 1.6) + ' ' + (y + 7.5) + ' h11.8" stroke="#fff" stroke-width="1.2"/><path d="M' + (x + 3) + ' ' + (y + 11) + ' l5 -7" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>';
                for (let y = top + 8; y < bot - 44; y += 26) [50, 74, 111, 135].forEach(x => { s += win(x, y); });
                s += win(50, bot - 34) + win(135, bot - 34);
                s += '<rect x="76" y="' + (bot - 46) + '" width="48" height="11" rx="2" fill="#fff"' + ol('#c9ced8', .8) + '/><text x="100" y="' + (bot - 37.6) + '" text-anchor="middle" font-family="Fredoka,Arial,sans-serif" font-weight="700" font-size="8.5" fill="#1e2a5a">SCHOOL</text>';
                const dc = CC(p.door);
                s += '<path d="M89 ' + bot + ' V' + (bot - 24) + ' a11 6 0 0 1 22 0 V' + bot + 'z" fill="' + rg(dc) + '"' + ol(dc) + '/><path d="M100 ' + (bot - 29) + ' V' + bot + '" stroke="' + tone(dc, -.4) + '" stroke-width="1"/><circle cx="97" cy="' + (bot - 12) + '" r="1.2" fill="#ffd23f"/><circle cx="103" cy="' + (bot - 12) + '" r="1.2" fill="#ffd23f"/>';
                s += '<rect x="84" y="' + bot + '" width="32" height="4" fill="#b8bcc6"/><path d="M88 160 L112 160 L134 200 L66 200z" fill="#dcc9a0" opacity=".85"/>';
                if (p.bike) s += '<g stroke-linecap="round" fill="none"><circle cx="118" cy="174" r="5.5" stroke="#2b2b30" stroke-width="1.6"/><circle cx="134" cy="174" r="5.5" stroke="#2b2b30" stroke-width="1.6"/><path d="M118 174 L124 165 L134 174 M124 165 H131 L134 174 M124 165 L122 161 M131 165 L132 161 h3" stroke="#e5483a" stroke-width="1.8"/></g>';
                [[56, 180, '#ef4444', '#5a3a22'], [70, 184, '#3b82f6', '#222'], [84, 180, '#22c55e', '#c27a14']].slice(0, p.kids).forEach(([x, y, c, h]) => { s += kid(x, y, c, h, K); });
                if (p.bus) s += '<g transform="translate(140 160)"><rect x="0" y="0" width="58" height="26" rx="5" fill="' + rg('#facc15') + '"' + ol('#facc15') + '/>' + [4, 16, 28, 40].map(x => '<rect x="' + x + '" y="4" width="9" height="8" rx="1.5" fill="' + lg('#d4efff', '#7cc3ef') + '"/>').join('') + '<rect x="51" y="4" width="5" height="11" rx="1" fill="' + lg('#d4efff', '#7cc3ef') + '"/><rect x="0" y="15" width="58" height="2" fill="#2b2b30"/><circle cx="13" cy="26" r="5.6" fill="#26262c"/><circle cx="13" cy="26" r="2.2" fill="#b8bcc6"/><circle cx="46" cy="26" r="5.6" fill="#26262c"/><circle cx="46" cy="26" r="2.2" fill="#b8bcc6"/><circle cx="56.5" cy="20" r="1.6" fill="#fff6c9"/></g>';
                return s + rainFx(p.weather);
            }
        },
        castle: {
            intro: () => 'This is a castle.',
            A: {
                towers: { o: [2, 3], l: 'e', say: (p) => 'The castle has ' + NUM[p.towers] + ' towers.' },
                wallC: { o: ['grey', 'pink', 'yellow', 'purple'], l: 'e', say: (p) => 'The castle is ' + p.wallC + '.' },
                dragon: { o: [0, 1], l: 'e', say: (p) => p.dragon ? 'A green dragon is flying over the castle.' : 'There is no dragon in the sky.' },
                flag: { o: CN, l: 'n', say: (p) => 'The flags on the towers are ' + p.flag + '.' },
                bridge: { o: ['down', 'up'], l: 'n', say: (p) => 'The bridge is ' + p.bridge + '.' },
                time: { o: ['day', 'night'], l: 'n', say: (p) => p.time === 'day' ? 'It is day time.' : 'It is night time.' },
                win: { o: [2, 3, 4], l: 'h', say: (p) => 'There are ' + NUM[p.win] + ' windows on the castle wall.' },
                knight: { o: [0, 1], l: 'h', say: (p) => p.knight ? 'A knight is standing near the water.' : 'There is no knight near the water.' },
                birds: { o: [0, 1, 2, 3], l: 'h', say: (p) => { const w = p.time === 'night' ? ['bat', 'bats'] : ['bird', 'birds']; return p.birds === 0 ? 'There are no ' + w[1] + ' in the sky.' : p.birds === 1 ? 'There is one ' + w[0] + ' in the sky.' : 'There are ' + NUM[p.birds] + ' ' + w[1] + ' in the sky.'; } },
                roofC: { o: ['red', 'blue', 'green', 'purple'], l: 'h', say: (p) => 'The tower roofs are ' + p.roofC + '.' },
                boat: { o: [0, 1], l: 'h', say: (p) => p.boat ? 'A little boat is on the water.' : 'There is no boat on the water.' }
            },
            ok: (p) => p.roofC !== p.flag,
            draw(p, K) {
                const { rg, lg, ol } = K, night = p.time === 'night', wc = CC(p.wallC), rc = CC(p.roofC), fc = CC(p.flag);
                let s = night ? '<rect width="200" height="200" fill="' + lg('#0f1745', '#3d4898') + '"/>' : '<rect width="200" height="200" fill="' + lg('#6cb9ee', '#e4f5ff') + '"/>' + cloud(150, 60, .6) + cloud(26, 70, .5);
                if (night) { for (let i = 0; i < 22; i++) s += '<circle cx="' + ((i * 47) % 190 + 5) + '" cy="' + ((i * 29) % 90 + 6) + '" r="' + (i % 4 ? .8 : 1.3) + '" fill="#fff" opacity=".8"/>'; s += '<circle cx="180" cy="20" r="18" fill="#fff6c9" opacity=".14"/><circle cx="180" cy="20" r="9" fill="#fff4bf"/><circle cx="184" cy="17" r="8" fill="#252e6c"/>'; }
                else s += '<circle cx="182" cy="18" r="20" fill="#ffe680" opacity=".3"/><circle cx="182" cy="18" r="10" fill="' + rg('#ffd23f') + '"/>';
                const BD = night ? [[132, 14], [20, 22], [168, 52]] : [[132, 14], [20, 22], [168, 52]];
                for (let i = 0; i < p.birds; i++) { const [x, y] = BD[i]; s += night ? '<path d="M' + x + ' ' + y + ' q-4 -4 -9 -2 q2 2 1 4 q3 -1 4 1 q2 -3 4 -3 q2 0 4 3 q1 -2 4 -1 q-1 -2 1 -4 q-5 -2 -9 2z" fill="#0b0f2a" stroke="#7a84c8" stroke-width=".5"/>' : '<path d="M' + (x - 7) + ' ' + y + ' q3.5 -4 7 0 q3.5 -4 7 0" stroke="#2c3550" stroke-width="1.6" fill="none" stroke-linecap="round"/>'; }
                if (p.dragon) s += '<g transform="translate(70 30) scale(.9)"><path d="M-4 -2 Q-14 -20 -24 -12 Q-16 -10 -14 -2z M6 -2 Q14 -22 26 -14 Q18 -10 14 -2z" fill="' + rg('#7ed957') + '" stroke="#3f8f2a" stroke-width=".8"/><ellipse rx="16" ry="6" fill="' + rg('#5cc04a') + '" stroke="#3f8f2a" stroke-width=".8"/><path d="M-16 0 q-10 2 -14 8 q6 -2 8 0z" fill="#5cc04a"/><circle cx="18" cy="-3" r="5.6" fill="' + rg('#5cc04a') + '" stroke="#3f8f2a" stroke-width=".8"/><circle cx="20" cy="-4" r="1.1" fill="#111"/><path d="M15 -8 l1 -4 l2 3.4 M19 -8.4 l2 -3.6 l1 3.8" fill="#ffd23f"/><path d="M-6 -5 l2 -3 l2 3 l2 -3 l2 3" fill="#ffd23f"/></g>';
                s += '<path d="M0 140 Q50 118 100 134 Q150 116 200 132 V172 H0z" fill="' + (night ? lg('#2f5f6e', '#22475a') : lg('#a4dc8e', '#79c468')) + '"/>';
                const crn = (x0, x1, y) => { let c = ''; for (let x = x0; x < x1 - 2; x += 10) c += '<rect x="' + x + '" y="' + (y - 7) + '" width="6" height="8" fill="' + rg(wc) + '"' + ol(wc, .9) + '/>'; return c; };
                const stones = (x0, y0, x1, y1) => { let c = '<g stroke="' + tone(wc, -.25) + '" stroke-width=".7" opacity=".6">'; for (let y = y0 + 8, r = 0; y < y1; y += 8, r++) { c += '<path d="M' + x0 + ' ' + y + ' H' + x1 + '"/>'; for (let x = x0 + (r % 2 ? 6 : 12); x < x1; x += 12) c += '<path d="M' + x + ' ' + (y - 8) + ' v8"/>'; } return c + '</g>'; };
                const tower = (x0, x1, y0, cx) => '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (160 - y0) + '" fill="' + rg(wc, .3, .3) + '"' + ol(wc) + '/>' + stones(x0, y0, x1, 160) + '<path d="M' + (x0 - 4) + ' ' + y0 + ' L' + cx + ' ' + (y0 - 36) + ' L' + (x1 + 4) + ' ' + y0 + 'z" fill="' + rg(rc) + '"' + ol(rc) + '/><path d="M' + cx + ' ' + (y0 - 36) + ' v-12" stroke="#5b5f6b" stroke-width="1.4"/><path d="M' + cx + ' ' + (y0 - 48) + ' h12 q-2 3.4 0 7 h-12z" fill="' + rg(fc) + '"' + ol(fc, .7) + '/>';
                if (p.towers === 3) s += tower(84, 116, 52, 100);
                s += '<rect x="50" y="98" width="100" height="62" fill="' + rg(wc, .4, .2) + '"' + ol(wc) + '/>' + stones(50, 98, 150, 160) + crn(50, 150, 98);
                s += tower(28, 60, 70, 44) + tower(140, 172, 70, 156);
                const WP = [[68, 110], [132, 110], [80, 110], [120, 110]].slice(0, p.win).sort((a, b) => a[0] - b[0]);
                WP.forEach(([x, y]) => { s += '<path d="M' + (x - 4) + ' ' + (y + 13) + ' V' + (y + 4) + ' a4 4 0 0 1 8 0 V' + (y + 13) + 'z" fill="' + (night ? '#ffd54a' : '#2b2f45') + '" stroke="' + tone(wc, -.45) + '" stroke-width="1"/>' + (night ? '<circle cx="' + x + '" cy="' + (y + 8) + '" r="8" fill="#ffd54a" opacity=".18"/>' : ''); });
                s += '<path d="M88 160 V136 a12 12 0 0 1 24 0 V160z" fill="#2e2320"' + ol('#2e2320', 1) + '/>';
                s += '<rect y="158" width="200" height="18" fill="' + (night ? lg('#1f4f86', '#173c66') : lg('#45b0e6', '#2b86c4')) + '"/><path d="M10 165 q6 -3 12 0 M40 170 q6 -3 12 0 M140 166 q6 -3 12 0 M170 171 q6 -3 12 0" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
                const plank = (x, y, w, h) => { let c = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + rg('#9a6a42') + '"' + ol('#9a6a42', 1) + '/>'; for (let i = x + 6; i < x + w; i += 6) c += '<path d="M' + i + ' ' + y + ' v' + h + '" stroke="#6b4226" stroke-width=".8"/>'; return c; };
                if (p.bridge === 'down') s += plank(88, 158, 24, 20).replace(/v20/g, 'v20');
                else s += plank(88, 130, 24, 30) + '<path d="M88 131 L74 108 M112 131 L126 108" stroke="#4a4f5c" stroke-width="1.2" stroke-dasharray="2 1.2"/>';
                if (p.boat) s += '<g transform="translate(46 166)"><path d="M-10 0 H10 L6 6 H-6z" fill="' + rg('#c4733b') + '"' + ol('#c4733b', .8) + '/><path d="M0 0 V-14 L9 -1z" fill="#fff" stroke="#c9d6ea" stroke-width=".6"/></g>';
                s += '<path d="M0 175 Q100 168 200 176 V200 H0z" fill="' + (night ? lg('#2f6b4c', '#1d4632') : lg('#86d06f', '#4ea545')) + '"/>' + grass(14, 180, night ? '#245a3c' : '#3a8e37');
                if (p.knight) s += '<g transform="translate(150 190)"><ellipse cy="5" rx="8" ry="2" fill="#000" opacity=".2"/><path d="M-3 0 v4 M3 0 v4" stroke="#7d8594" stroke-width="3" stroke-linecap="round"/><path d="M-6 1 Q-7 -12 0 -12 Q7 -12 6 1z" fill="' + rg('#c9ced8') + '"' + ol('#c9ced8', .8) + '/><circle cy="-17" r="6" fill="' + rg('#d6dae2') + '"' + ol('#c9ced8', .8) + '/><path d="M-4 -17 h8" stroke="#2b2f45" stroke-width="1.6"/><path d="M0 -23 q5 -6 9 -3 q-4 0 -6 4z" fill="#ef4444"/><path d="M10 6 V-30" stroke="#8a5a36" stroke-width="1.4"/><path d="M8 -30 l2 -6 l2 6z" fill="#c9ced8"/><path d="M-10 -10 h8 v8 q-4 4 -8 0z" fill="' + rg('#3b82f6') + '" stroke="#1e3a8a" stroke-width=".7"/></g>';
                return s;
            }
        },
        room: {
            intro: () => 'This is a bedroom.',
            A: {
                bed: { o: CN, l: 'e', say: (p) => 'The bed is ' + p.bed + '.' },
                win: { o: ['sun', 'moon'], l: 'e', say: (p) => 'You can see the ' + p.win + ' in the window.' },
                lamp: { o: [0, 1], l: 'e', say: (p) => p.lamp ? 'There is a lamp on the little table.' : 'There is no lamp on the little table.' },
                rug: { o: CN, l: 'n', say: (p) => 'The rug is ' + p.rug + '.' },
                pic: { o: ['boat', 'tree', 'house'], l: 'n', say: (p) => 'There is a picture of a ' + p.pic + ' on the wall.' },
                cat: { o: [0, 1], l: 'n', say: (p) => p.cat ? 'A cat is sleeping on the bed.' : 'There is no cat on the bed.' },
                books: { o: [1, 2, 3, 4], l: 'h', say: (p) => p.books === 1 ? 'There is one book on the shelf.' : 'There are ' + NUM[p.books] + ' books on the shelf.' },
                pillow: { o: CN, l: 'h', say: (p) => 'The pillow is ' + p.pillow + '.' },
                ball: { o: ['none'].concat(CN), l: 'h', say: (p) => p.ball === 'none' ? 'There is no ball on the floor.' : 'There is a ' + p.ball + ' ball on the floor.' },
                clock: { o: [0, 1], l: 'h', say: (p) => p.clock ? 'There is a clock on the wall.' : 'There is no clock on the wall.' },
                slip: { o: [0, 1], l: 'h', say: (p) => p.slip ? 'There are slippers under the bed.' : 'There are no slippers under the bed.' }
            },
            ok: (p) => p.pillow !== p.bed && p.rug !== p.bed,
            draw(p, K) {
                const { rg, lg, ol } = K, bc = CC(p.bed);
                let s = '<rect width="200" height="200" fill="' + lg('#fdf3e4', '#f3dfc4') + '"/>';
                for (let x = 8; x < 200; x += 16) s += '<path d="M' + x + ' 0 V140" stroke="#efd9b8" stroke-width="5" opacity=".55"/>';
                s += '<rect y="140" width="200" height="60" fill="' + lg('#c98f5a', '#a8713f') + '"/>';
                for (let y = 148; y < 200; y += 10) s += '<path d="M0 ' + y + ' H200" stroke="#8f5e33" stroke-width=".8" opacity=".6"/>';
                for (let i = 0; i < 10; i++) s += '<path d="M' + ((i * 47) % 196) + ' ' + (140 + (i % 5) * 10) + ' v10" stroke="#8f5e33" stroke-width=".8" opacity=".6"/>';
                s += '<rect y="137" width="200" height="4" fill="#e9d3b0"/>';
                // window
                s += '<rect x="128" y="20" width="60" height="58" rx="3" fill="#fff"' + ol('#e2e8f0', 1) + '/>';
                s += '<rect x="132" y="24" width="52" height="50" fill="' + (p.win === 'sun' ? lg('#6cb9ee', '#d8f0ff') : lg('#121a4a', '#3d4898')) + '"/>';
                s += p.win === 'sun' ? '<circle cx="168" cy="38" r="12" fill="#ffe680" opacity=".35"/><circle cx="168" cy="38" r="7" fill="' + rg('#ffd23f') + '"/>' + cloud(146, 58, .4) : '<circle cx="166" cy="40" r="7" fill="#fff4bf"/><circle cx="169" cy="37" r="6" fill="#26306f"/><circle cx="142" cy="32" r=".9" fill="#fff"/><circle cx="150" cy="56" r=".9" fill="#fff"/><circle cx="176" cy="62" r=".9" fill="#fff"/>';
                s += '<path d="M158 24 V74 M132 49 H184" stroke="#fff" stroke-width="2.4"/><path d="M124 16 h68" stroke="#8a5a36" stroke-width="2.4" stroke-linecap="round"/><path d="M126 17 q4 30 -2 66 h10 q4 -36 2 -66z M190 17 q-4 30 2 66 h-10 q-4 -36 -2 -66z" fill="' + rg('#7fb3e8') + '" stroke="#4f7fb3" stroke-width=".7"/>';
                // shelf with books
                s += '<rect x="22" y="46" width="64" height="4" rx="1" fill="' + rg('#9a6a42') + '"/><path d="M28 50 v5 M80 50 v5" stroke="#6b4226" stroke-width="2"/>';
                const BK = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7'];
                for (let i = 0; i < p.books; i++) s += '<rect x="' + (30 + i * 9) + '" y="' + (31 - (i % 2) * 2) + '" width="7" height="' + (15 + (i % 2) * 2) + '" rx="1" fill="' + rg(BK[i]) + '"' + ol(BK[i], .6) + '/><rect x="' + (31 + i * 9) + '" y="' + (35 - (i % 2) * 2) + '" width="5" height="1.4" fill="#fff" opacity=".7"/>';
                s += '<path d="M66 46 q2 -10 8 -10 q6 0 6 10z" fill="' + rg('#e8b46a') + '"/><path d="M71 36 q2 -6 6 -6" stroke="#3a8e37" stroke-width="1.6" fill="none"/>';
                // picture
                s += '<rect x="94" y="24" width="26" height="22" rx="1.5" fill="' + rg('#d9a441') + '"' + ol('#d9a441', .8) + '/><rect x="97" y="27" width="20" height="16" fill="' + lg('#bfe6ff', '#eaf7ff') + '"/>';
                if (p.pic === 'boat') s += '<rect x="97" y="38" width="20" height="5" fill="#5fb4ec"/><path d="M101 38 h12 l-2 3 h-8z" fill="#9a5b34"/><path d="M107 38 V29 l5 8z" fill="#fff" stroke="#c9d6ea" stroke-width=".4"/>';
                if (p.pic === 'tree') s += '<rect x="97" y="39" width="20" height="4" fill="#7cc66b"/><rect x="106" y="33" width="2" height="7" fill="#7a4e2c"/><circle cx="107" cy="32" r="5" fill="#4fae52"/>';
                if (p.pic === 'house') s += '<rect x="97" y="39" width="20" height="4" fill="#7cc66b"/><rect x="102" y="33" width="10" height="7" fill="#f4e3c3"/><path d="M100 34 L107 28 L114 34z" fill="#d94b3b"/><rect x="106" y="36" width="2.6" height="4" fill="#8a5a36"/>';
                if (p.clock) s += '<circle cx="158" cy="100" r="9" fill="' + rg('#ffffff') + '"' + ol('#c98f5a', 1.4) + '/><path d="M158 100 v-5.4 M158 100 h4" stroke="#222" stroke-width="1.1" stroke-linecap="round"/>';
                // bed
                s += '<rect x="14" y="92" width="10" height="66" rx="3" fill="' + rg('#9a6a42') + '"' + ol('#9a6a42', 1) + '/><rect x="112" y="118" width="7" height="40" rx="2" fill="' + rg('#9a6a42') + '"' + ol('#9a6a42', 1) + '/>';
                s += '<rect x="22" y="118" width="96" height="22" rx="4" fill="' + rg('#ffffff') + '"' + ol('#d6dae2', 1) + '/>';
                s += '<path d="M48 114 h66 q6 0 6 6 v22 q-36 8 -72 0z" fill="' + rg(bc, .3, .2) + '"' + ol(bc) + '/><path d="M56 122 h58 M56 130 h58" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';
                const pc = CC(p.pillow); s += '<path d="M24 108 q12 -6 24 0 q3 7 0 14 q-12 4 -24 0 q-3 -7 0 -14z" fill="' + rg(pc) + '"' + ol(pc) + '/>';
                if (p.cat) s += '<g transform="translate(86 110)"><ellipse rx="14" ry="7" fill="' + rg('#9aa0aa') + '"' + ol('#9aa0aa', .9) + '/><circle cx="-12" cy="-4" r="6.4" fill="' + rg('#9aa0aa') + '"' + ol('#9aa0aa', .9) + '/><path d="M-17 -8 l1 -6 l4 4z M-11 -9 l3 -5 l2 5z" fill="#9aa0aa" stroke="#5e636c" stroke-width=".6"/><path d="M-15 -4 q1.6 1.4 3 0 M-11 -4 q1.6 1.4 3 0" stroke="#333" stroke-width=".8" fill="none"/><path d="M12 2 q8 2 6 -6" stroke="#9aa0aa" stroke-width="3" fill="none" stroke-linecap="round"/><text x="-4" y="-12" font-size="6" font-family="Fredoka,Arial" fill="#5b6bb8">z</text></g>';
                if (p.slip) s += '<ellipse cx="54" cy="166" rx="7" ry="3" fill="' + rg('#f472b6') + '"' + ol('#f472b6', .7) + '/><ellipse cx="68" cy="167" rx="7" ry="3" fill="' + rg('#f472b6') + '"' + ol('#f472b6', .7) + '/>';
                // table and lamp
                s += '<rect x="124" y="122" width="30" height="5" rx="1.5" fill="' + rg('#b07a48') + '"/><rect x="127" y="127" width="24" height="31" fill="' + rg('#9a6a42') + '"' + ol('#9a6a42', 1) + '/><circle cx="139" cy="140" r="1.4" fill="#ffd23f"/>';
                if (p.lamp) s += '<circle cx="139" cy="104" r="16" fill="#ffe680" opacity=".25"/><path d="M137 122 v-12 h4 v12z" fill="#7a5a3a"/><path d="M131 110 L134 98 h10 l3 12z" fill="' + rg('#fde68a') + '" stroke="#d9a441" stroke-width=".8"/><rect x="133" y="120" width="12" height="3" rx="1" fill="#7a5a3a"/>';
                const ruc = CC(p.rug); s += '<ellipse cx="100" cy="182" rx="56" ry="12" fill="' + rg(ruc, .5, .3) + '"' + ol(ruc) + '/><ellipse cx="100" cy="182" rx="44" ry="8" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="4 3"/>';
                if (p.ball !== 'none') { const k = CC(p.ball); s += '<circle cx="172" cy="174" r="9" fill="' + rg(k) + '"' + ol(k) + '/><path d="M163 174 q9 5 18 0" stroke="#fff" stroke-width="2" fill="none"/><ellipse cx="172" cy="185" rx="9" ry="2" fill="#000" opacity=".18"/>'; }
                s += '<path d="M10 200 q4 -16 0 -30 q8 8 6 30z M14 200 q6 -20 14 -28 q-4 14 -8 28z" fill="#3fa34d"/><path d="M2 200 h26 l-3 -10 h-20z" fill="' + rg('#e46d4a') + '"/>';
                return s;
            }
        },
        street: {
            intro: () => 'There is a car on the street.',
            A: {
                car: { o: CN, l: 'e', say: (p) => 'The car is ' + p.car + '.' },
                roof: { o: [0, 1], l: 'e', say: (p) => p.roof ? 'There are two bags on top of the car.' : 'There is nothing on top of the car.' },
                dog: { o: [0, 1], l: 'e', say: (p) => p.dog ? 'A dog is looking out of the car window.' : 'There is no dog in the car.' },
                light: { o: ['red', 'green'], l: 'n', say: (p) => 'The traffic light is ' + p.light + '.' },
                weather: WEATHER,
                house: { o: CN, l: 'n', say: (p) => 'The house behind the car is ' + p.house + '.' },
                wheel: { o: ['yellow', 'white', 'red', 'blue'], l: 'h', say: (p) => 'The car has ' + p.wheel + ' wheels.' },
                plate: { o: [12, 25, 38, 47, 56, 71, 83, 94], l: 'h', say: (p) => 'The number on the car is ' + p.plate + '.' },
                birds: { o: [0, 1, 2, 3], l: 'h', say: (p) => p.birds === 0 ? 'There are no birds on the wire.' : p.birds === 1 ? 'There is one bird on the wire.' : 'There are ' + NUM[p.birds] + ' birds on the wire.' },
                cones: { o: [0, 1, 2], l: 'h', say: (p) => p.cones === 0 ? 'There are no cones on the road.' : p.cones === 1 ? 'There is one cone on the road.' : 'There are two cones on the road.' },
                star: { o: [0, 1], l: 'h', say: (p) => p.star ? 'There is a star on the car door.' : 'There is no star on the car door.' }
            },
            ok: (p) => p.car !== p.house && p.wheel !== p.car,
            draw(p, K) {
                const { rg, lg, ol } = K, cc = CC(p.car), hc = CC(p.house);
                let s = skyBg(p.weather, K);
                s += '<path d="M0 40 Q100 52 200 44" stroke="#2b2b30" stroke-width="1" fill="none"/><path d="M6 40 V140 M194 44 V140" stroke="#7a5a3a" stroke-width="3"/>';
                [[48, 44], [80, 46], [126, 47]].slice(0, p.birds).forEach(([x, y]) => { s += '<g transform="translate(' + x + ' ' + (y - 5) + ')"><ellipse rx="5" ry="4" fill="' + rg('#5b6b86') + '"/><circle cx="3.6" cy="-3.4" r="2.8" fill="#5b6b86"/><circle cx="4.4" cy="-3.8" r=".7" fill="#fff"/><path d="M6.2 -3.4 l2.4 .8 l-2.4 .8z" fill="#f59e0b"/><path d="M-1 4 v2 M1 4 v2" stroke="#f59e0b" stroke-width=".8"/></g>'; });
                s += '<rect x="16" y="70" width="70" height="70" fill="' + rg(hc, .3, .2) + '"' + ol(hc) + '/><path d="M10 72 L51 42 L92 72z" fill="' + rg('#8a4b3a') + '"' + ol('#8a4b3a') + '/>';
                [[24, 82], [62, 82], [24, 108]].forEach(([x, y]) => { s += '<rect x="' + x + '" y="' + y + '" width="15" height="15" fill="#fff"/><rect x="' + (x + 1.6) + '" y="' + (y + 1.6) + '" width="11.8" height="11.8" fill="' + lg('#d4efff', '#7cc3ef') + '"/><path d="M' + (x + 7.5) + ' ' + y + ' v15 M' + x + ' ' + (y + 7.5) + ' h15" stroke="#fff" stroke-width="1.2"/>'; });
                s += '<rect x="58" y="106" width="16" height="34" rx="1.5" fill="' + rg('#7a4e2c') + '"/><circle cx="70" cy="124" r="1.2" fill="#ffd23f"/>';
                s += '<rect x="96" y="80" width="56" height="60" fill="' + rg('#c98a6a') + '"' + ol('#c98a6a') + '/>';
                for (let y = 84; y < 140; y += 6) s += '<path d="M96 ' + y + ' H152" stroke="#a96b4c" stroke-width=".6"/>';
                [[102, 88], [120, 88], [138, 88], [102, 112], [120, 112], [138, 112]].forEach(([x, y]) => { s += '<rect x="' + x + '" y="' + y + '" width="10" height="13" fill="' + lg('#d4efff', '#7cc3ef') + '" stroke="#fff" stroke-width="1"/>'; });
                s += treeS(168, 140, 1.1, K);
                s += '<rect x="181" y="70" width="3" height="72" fill="#4a4f5c"/><rect x="175" y="62" width="15" height="28" rx="3" fill="' + rg('#2b2f3a') + '"/>';
                s += '<circle cx="182.5" cy="69" r="4.2" fill="' + (p.light === 'red' ? '#ff3b30' : '#5a2a2a') + '"/><circle cx="182.5" cy="82" r="4.2" fill="' + (p.light === 'green' ? '#34d058' : '#1f4a2c') + '"/>' + '<circle cx="182.5" cy="' + (p.light === 'red' ? 69 : 82) + '" r="8" fill="' + (p.light === 'red' ? '#ff3b30' : '#34d058') + '" opacity=".25"/>';
                s += '<rect y="138" width="200" height="14" fill="' + lg('#d6d9e0', '#b8bcc6') + '"/><rect y="150" width="200" height="3" fill="#8e939e"/><rect y="153" width="200" height="47" fill="' + lg('#535865', '#3a3e48') + '"/>';
                for (let x = 4; x < 200; x += 28) s += '<rect x="' + x + '" y="186" width="16" height="3" rx="1" fill="#f4f4f6" opacity=".85"/>';
                // car
                s += '<ellipse cx="100" cy="182" rx="64" ry="5" fill="#000" opacity=".3" filter="' + K.blur + '"/>';
                if (p.roof) s += '<rect x="80" y="114" width="54" height="3" rx="1" fill="#2b2b30"/><rect x="86" y="102" width="20" height="12" rx="2" fill="' + rg('#9a5b34') + '"' + ol('#9a5b34', .8) + '/><rect x="110" y="104" width="18" height="10" rx="2" fill="' + rg('#3b82f6') + '"' + ol('#3b82f6', .8) + '/>';
                s += '<path d="M64 146 L78 122 Q82 117 90 117 H126 Q133 117 137 123 L152 146z" fill="' + rg(cc, .35, .2) + '"' + ol(cc) + '/>';
                s += '<path d="M76 144 L86 125 Q88 122 92 122 H106 V144z" fill="' + lg('#cfeaff', '#6fb4e6') + '"/><path d="M110 144 V122 H124 Q129 122 132 127 L141 144z" fill="' + lg('#cfeaff', '#6fb4e6') + '"/>';
                if (p.dog) s += '<g transform="translate(96 136)"><circle r="7" fill="' + rg('#c8935c') + '"' + ol('#c8935c', .8) + '/><ellipse cx="-6" cy="1" rx="3" ry="6" fill="#8a5a33"/><ellipse cx="6" cy="1" rx="3" ry="6" fill="#8a5a33"/><circle cx="-2.4" cy="-1" r="1.1" fill="#111"/><circle cx="2.4" cy="-1" r="1.1" fill="#111"/><ellipse cy="2.6" rx="2" ry="1.4" fill="#222"/><path d="M0 4 q0 3 1.6 3" stroke="#e57a92" stroke-width="1.2" fill="none"/></g>';
                s += '<path d="M83 128 l6 -4" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>';
                s += '<path d="M38 166 V154 Q38 146 48 145 L152 144 Q164 146 164 158 V166 Q164 172 156 172 H46 Q38 172 38 166z" fill="' + rg(cc, .3, .15) + '"' + ol(cc) + '/>';
                s += '<path d="M108 146 V170" stroke="' + tone(cc, -.4) + '" stroke-width="1"/><rect x="96" y="154" width="7" height="2" rx="1" fill="' + tone(cc, -.5) + '"/><rect x="113" y="154" width="7" height="2" rx="1" fill="' + tone(cc, -.5) + '"/>';
                if (p.star) s += '<path d="' + star(128, 160, 5.6, 2.5) + '" fill="#fff" stroke="' + tone(cc, -.55) + '" stroke-width="1"/>';
                s += '<rect x="158" y="151" width="6" height="5" rx="2" fill="#fff6c9"/><rect x="38" y="151" width="5" height="5" rx="1.5" fill="#ef4444"/>';
                s += '<rect x="44" y="159" width="18" height="8" rx="1" fill="#fff"' + ol('#c9ced8', .6) + '/><text x="53" y="165.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="6.6" fill="#1e2a5a">' + p.plate + '</text>';
                const wh = (x) => '<circle cx="' + x + '" cy="172" r="12" fill="' + rg('#2b2b30') + '"/><circle cx="' + x + '" cy="172" r="6" fill="' + rg(CC(p.wheel)) + '"' + ol(CC(p.wheel), .8) + '/><circle cx="' + x + '" cy="172" r="1.6" fill="#555"/>';
                s += wh(66) + wh(136);
                [[18, 192], [186, 192]].slice(0, p.cones).forEach(([x, y]) => { s += '<path d="M' + (x - 5) + ' ' + y + ' L' + x + ' ' + (y - 16) + ' L' + (x + 5) + ' ' + y + 'z" fill="' + rg('#fb923c') + '"' + ol('#fb923c', .7) + '/><path d="M' + (x - 2.6) + ' ' + (y - 8) + ' h5.2" stroke="#fff" stroke-width="2"/><rect x="' + (x - 7) + '" y="' + y + '" width="14" height="2.6" fill="#ea580c"/>'; });
                return s + rainFx(p.weather);
            }
        },
        space: {
            intro: () => 'A rocket is flying in space.',
            A: {
                body: { o: CN, l: 'e', say: (p) => 'The rocket is ' + p.body + '.' },
                planet: { o: ['ring', 'moon'], l: 'e', say: (p) => p.planet === 'ring' ? 'There is a purple planet with a ring.' : 'There is a big grey moon.' },
                astro: { o: [0, 1], l: 'e', say: (p) => p.astro ? 'An astronaut is floating next to the rocket.' : 'There is no astronaut outside the rocket.' },
                fire: { o: [0, 1], l: 'n', say: (p) => p.fire ? 'Fire is coming out of the rocket.' : 'There is no fire under the rocket.' },
                win: { o: [1, 2, 3], l: 'n', say: (p) => p.win === 1 ? 'The rocket has one window.' : 'The rocket has ' + NUM[p.win] + ' windows.' },
                alien: { o: [0, 1], l: 'n', say: (p) => p.alien ? 'A little green alien is waving from a UFO.' : 'There is no UFO in the sky.' },
                stars: { o: [2, 3, 4, 5], l: 'h', say: (p) => 'There are ' + NUM[p.stars] + ' big yellow stars.' },
                fins: { o: CN, l: 'h', say: (p) => 'The fins of the rocket are ' + p.fins + '.' },
                comet: { o: [0, 1], l: 'h', say: (p) => p.comet ? 'A comet is flying past.' : 'There is no comet.' },
                flag: { o: ['none'].concat(CN), l: 'h', say: (p) => p.flag === 'none' ? 'There is no flag on the rocket.' : 'There is a ' + p.flag + ' flag on the rocket.' },
                sat: { o: [0, 1], l: 'h', say: (p) => p.sat ? 'There is a satellite near the rocket.' : 'There is no satellite.' }
            },
            ok: (p) => p.fins !== p.body && p.flag !== p.body,
            draw(p, K) {
                const { rg, lg, ol } = K, bc = CC(p.body), fc = CC(p.fins);
                let s = '<rect width="200" height="200" fill="' + lg('#070b24', '#2b1d5e') + '"/><ellipse cx="150" cy="140" rx="70" ry="40" fill="#e879f9" opacity=".12"/><ellipse cx="40" cy="60" rx="50" ry="30" fill="#60a5fa" opacity=".1"/>';
                for (let i = 0; i < 44; i++) s += '<circle cx="' + ((i * 53) % 198 + 1) + '" cy="' + ((i * 31) % 198 + 1) + '" r="' + (i % 5 ? .6 : 1.1) + '" fill="#fff" opacity="' + (.4 + (i % 3) * .2) + '"/>';
                [[20, 20], [86, 12], [186, 100], [18, 112], [146, 150]].slice(0, p.stars).forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#ffe066" opacity=".2"/><path d="' + star(x, y, 7, 3) + '" fill="#ffe066"/>'; });
                if (p.planet === 'ring') s += '<circle cx="44" cy="58" r="17" fill="' + rg('#b57bf5') + '"/><path d="M28 54 q16 6 32 0" stroke="#9a5fe0" stroke-width="2" fill="none" opacity=".6"/><ellipse cx="44" cy="58" rx="28" ry="7" fill="none" stroke="#f5d0fe" stroke-width="2.4" transform="rotate(-14 44 58)"/>';
                else s += '<circle cx="44" cy="58" r="19" fill="' + rg('#c9ced8') + '"/><circle cx="38" cy="52" r="4" fill="#a3a9b6"/><circle cx="50" cy="64" r="3" fill="#a3a9b6"/><circle cx="52" cy="50" r="2" fill="#a3a9b6"/>';
                if (p.alien) s += '<g transform="translate(160 34)"><ellipse rx="22" ry="6" fill="' + rg('#b8bcc6') + '"' + ol('#b8bcc6', .8) + '/><path d="M-10 -3 q0 -14 10 -14 q10 0 10 14z" fill="#bfe6ff" opacity=".55" stroke="#fff" stroke-width=".6"/><circle cy="-8" r="5" fill="' + rg('#7ed957') + '"/><circle cx="-1.8" cy="-8.6" r="1.2" fill="#111"/><circle cx="1.8" cy="-8.6" r="1.2" fill="#111"/><path d="M-2 -13 l-2 -4 M2 -13 l2 -4" stroke="#7ed957" stroke-width=".9"/><path d="M5 -6 l5 -6" stroke="#7ed957" stroke-width="1.8" stroke-linecap="round"/><circle cx="-12" cy="1" r="1.4" fill="#ffd23f"/><circle cx="0" cy="3" r="1.4" fill="#ffd23f"/><circle cx="12" cy="1" r="1.4" fill="#ffd23f"/></g>';
                if (p.comet) s += '<path d="M26 150 L60 172" stroke="#bfe6ff" stroke-width="5" opacity=".25" stroke-linecap="round"/><path d="M36 157 L60 172" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/><circle cx="62" cy="173" r="4.4" fill="' + rg('#e0f2ff') + '"/>';
                if (p.sat) s += '<g transform="translate(170 176) rotate(-20)"><rect x="-4" y="-4" width="8" height="8" fill="' + rg('#d6dae2') + '"/><rect x="-18" y="-3" width="12" height="6" fill="#3b5bdb" stroke="#9fb3ff" stroke-width=".5"/><rect x="6" y="-3" width="12" height="6" fill="#3b5bdb" stroke="#9fb3ff" stroke-width=".5"/><path d="M0 -4 v-5" stroke="#d6dae2" stroke-width="1"/><circle cy="-10" r="1.4" fill="#ff6b6b"/></g>';
                if (p.fire) s += '<path d="M94 140 Q104 190 114 140z" fill="' + lg('#ff9f1c', '#ff3b30') + '" opacity=".95"/><path d="M99 140 Q104 168 109 140z" fill="#ffe066"/>';
                s += '<rect x="96" y="136" width="16" height="6" rx="1" fill="' + rg('#8e939e') + '"/>';
                s += '<path d="M92 120 L74 146 L92 140z" fill="' + rg(fc) + '"' + ol(fc) + '/><path d="M116 120 L134 146 L116 140z" fill="' + rg(fc) + '"' + ol(fc) + '/>';
                s += '<path d="M92 140 V66 Q92 44 104 26 Q116 44 116 66 V140z" fill="' + rg(bc, .3, .3) + '"' + ol(bc) + '/><path d="M96.6 46 Q100 34 104 26 Q108 34 111.4 46z" fill="' + rg('#f4f4f6') + '"' + ol('#c9ced8', .8) + '/><path d="M96 70 V132" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>';
                s += '<path d="M104 140 V140" />' + '<path d="M101 120 L104 142 L107 120z" fill="' + rg(fc) + '"' + ol(fc, .8) + '/>';
                [[60], [80], [100]].slice(0, p.win).forEach(([y]) => { s += '<circle cx="104" cy="' + y + '" r="6.4" fill="' + rg('#d6dae2') + '"' + ol('#a3a9b6', .8) + '/><circle cx="104" cy="' + y + '" r="4.4" fill="' + lg('#9ad8ff', '#2b6cb0') + '"/><circle cx="102.4" cy="' + (y - 1.6) + '" r="1.2" fill="#fff" opacity=".8"/>'; });
                if (p.flag !== 'none') { const k = CC(p.flag); s += '<rect x="97" y="110" width="14" height="9" rx="1" fill="' + rg(k) + '"' + ol(k, .7) + '/><path d="M97 114.5 h14" stroke="#fff" stroke-width="1.6"/>'; }
                if (p.astro) s += '<path d="M116 96 Q140 84 152 104" stroke="#d6dae2" stroke-width="1" fill="none" stroke-dasharray="2 1.6"/><g transform="translate(160 112) rotate(14)"><rect x="-8" y="-6" width="16" height="18" rx="6" fill="' + rg('#f4f4f6') + '"' + ol('#c9ced8', .8) + '/><path d="M-8 0 l-6 6 M8 0 l6 -6 M-4 12 v7 M4 12 v7" stroke="#e7e9ee" stroke-width="5" stroke-linecap="round"/><circle cy="-12" r="8" fill="' + rg('#f4f4f6') + '"' + ol('#c9ced8', .8) + '/><ellipse cy="-12" rx="5.4" ry="4.4" fill="' + lg('#ffd27a', '#c2410c') + '"/><path d="M-3 -14 l2.6 -1.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><rect x="-3" y="0" width="6" height="4" rx="1" fill="#3b82f6"/></g>';
                return s;
            }
        }
    };
    const TOPICS = ['animal', 'animal', 'school', 'castle', 'room', 'street', 'space'];
    let LASTTOP = '';
    function makeTopicRound(lvKey, name) {
        const t = TOP[name], L = LEVELS[lvKey], lv = { easy: 'e', normal: 'n', hard: 'h' }[lvKey], seen = SEEN();
        const keysAll = Object.keys(t.A), gen = () => { let p; do { p = { tp: name }; keysAll.forEach(k => { p[k] = pick(t.A[k].o); }); } while (t.ok && !t.ok(p)); return p; };
        const sg = (p) => name + '|' + keysAll.map(k => p[k]).join('|');
        let target, tries = 0; do { target = gen(); tries++; } while (seen.has(sg(target)) && tries < 60);
        const pics = [target], used = [], sigs = new Set([sg(target)]), pool = shuf(keysAll.filter(k => t.A[k].l === lv));
        for (let d = 1; d < L.pics; d++) {
            let q = null, uk = null;
            for (let tr = 0; tr < 40 && !q; tr++) {
                const k = pool[(d - 1 + tr) % pool.length];
                if (used.indexOf(k) >= 0 && tr < pool.length) continue;
                const x = Object.assign({}, target); x[k] = pick(t.A[k].o.filter(v => v !== target[k]));
                if ((!t.ok || t.ok(x)) && !sigs.has(sg(x)) && t.A[k].say(x) !== t.A[k].say(target)) { q = x; uk = k; }
            }
            if (!q) { const k = pool[0]; q = Object.assign({}, target); q[k] = pick(t.A[k].o.filter(v => v !== target[k])); uk = k; }
            sigs.add(sg(q)); if (used.indexOf(uk) < 0) used.push(uk); pics.push(q);
        }
        let keys = used.slice(0, L.sents - 1);
        shuf(keysAll).forEach(k => { if (keys.length < L.sents - 1 && keys.indexOf(k) < 0) keys.push(k); });
        keys.sort((a, b) => keysAll.indexOf(a) - keysAll.indexOf(b));
        const sents = [t.intro(target)].concat(keys.map(k => fixA(t.A[k].say(target))));
        seen.add(sg(target)); SEENSAVE();
        return { target: 0, pics, order: shuf(pics.map((_, i) => i)), sents, keys: ['intro'].concat(keys), tp: name };
    }
    const fixA = (s) => s.replace(/\b([Aa]) ([aeiou])/g, '$1n $2');
    function makeRound(lvKey) {
        const name = (TOPICS.indexOf(window.__lfTopic) >= 0 && window.__lfTopic) || pick(TOPICS.filter(x => x !== LASTTOP)); LASTTOP = name;
        return name === 'animal' ? makeAnimal(lvKey) : makeTopicRound(lvKey, name);
    }

    /* ===================== PIP THE 3D PENGUIN ===================== */
    const PFS = `#version 300 es
precision highp float;uniform vec2 R;uniform float T,JU,SQ,YA,FL,FR,TI,HA,BL,SAD;out vec4 o;
float sdE(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 map(vec3 p){
  p.y-=JU; p.xz*=rot(YA);
  vec3 q=p; q.y/=1.+SQ; q.xz/=1.-SQ*.4;
  float b=sdE(q-vec3(0.,-.15,0.),vec3(.62,.78,.56));
  vec3 h=q-vec3(0.,.62,.02); h.xy*=rot(TI);
  float hd=sdE(h,vec3(.46,.42,.42));
  float d=smin(b,hd,.2);
  vec2 r=vec2(d,1.);
  // flippers
  vec3 fl=q-vec3(-.62,.05,0.); fl.xy*=rot(-.35-FL); fl-=vec3(0.,-.28,0.);
  vec3 fr=q-vec3(.62,.05,0.); fr.xy*=rot(.35+FR); fr-=vec3(0.,-.28,0.);
  float f=min(sdE(fl,vec3(.12,.36,.2)),sdE(fr,vec3(.12,.36,.2)));
  if(f<r.x)r=vec2(f,1.);
  // feet
  float ft=min(sdE(p-vec3(-.22,-.93,.18),vec3(.2,.08,.26)),sdE(p-vec3(.22,-.93,.18),vec3(.2,.08,.26)));
  if(ft<r.x)r=vec2(ft,3.);
  // beak
  vec3 bk=h-vec3(0.,-.06,.42); float be=sdE(bk,vec3(.11,.07,.14));
  if(be<r.x)r=vec2(be,3.);
  // eyes
  vec3 e=vec3(abs(h.x),h.y,h.z)-vec3(.17,.08,.34); float ey=length(e)-.1;
  if(ey<r.x)r=vec2(ey,4.);
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
  vec3 ro=vec3(0.,.1,3.6),rd=normalize(vec3(uv*.8,-1.6));
  float t=0.;float m=0.;bool hit=false;
  for(int i=0;i<80;i++){vec2 h=map(ro+rd*t);if(h.x<.001){hit=true;m=h.y;break;}t+=h.x;if(t>8.)break;}
  if(!hit){o=vec4(0.);return;}
  vec3 p=ro+rd*t,n=nor(p);
  vec3 q=p;q.y-=JU;q.xz*=rot(YA);
  vec3 L=normalize(vec3(-.5,.8,.7));
  float dif=max(dot(n,L),0.)*.8+.25, rim=pow(1.-max(dot(n,-rd),0.),2.5);
  vec3 col=vec3(.12,.14,.22);
  if(m<1.5){
    // white belly and face
    vec3 hq=q-vec3(0.,.62,.02);hq.xy*=rot(TI);
    float belly=step(0.,q.z)*smoothstep(.02,0.,length((q.xy-vec2(0.,-.2))/vec2(.42,.6))-1.);
    float facew=step(.05,hq.z)*smoothstep(.02,0.,length((hq.xy-vec2(0.,-.04))/vec2(.34,.27))-1.);
    col=mix(col,vec3(.97,.97,1.),max(belly,facew));
    // cheeks
    vec2 ck=vec2(abs(hq.x)-.25,hq.y+.12); col=mix(col,vec3(1.,.55,.65),smoothstep(.09,.0,length(ck))*step(0.,hq.z)*.8);
  } else if(m<3.5) col=vec3(1.,.62,.15);
  else {
    vec3 hq=q-vec3(0.,.62,.02);hq.xy*=rot(TI);
    vec3 e=vec3(abs(hq.x),hq.y,hq.z)-vec3(.17,.08,.34);
    col=vec3(.05);
    float hl=smoothstep(.04,.02,length(e.xy-vec2(.03,.04)));col=mix(col,vec3(1.),hl);
    float lid=step(mix(.11,-.11,BL),e.y); col=mix(col,vec3(.12,.14,.22),lid);
    float happy=HA*step(e.y,-.0)*step(.0,e.z);col=mix(col,vec3(.12,.14,.22),happy*step(-.04,e.y)*0.);
  }
  vec3 c2=col*dif+rim*vec3(.4,.6,1.)*.35+pow(max(dot(reflect(-L,n),-rd),0.),24.)*.25;
  o=vec4(pow(c2,vec3(.9)),1.);
}`;
    const PK = ['ju', 'sq', 'ya', 'fl', 'fr', 'ti', 'sad'];
    class Penguin {
        constructor() {
            this.cv = D.createElement('canvas'); this.cv.className = 'lf-peng'; this.cv.setAttribute('aria-hidden', 'true'); this.ok = false; this.t0 = performance.now();
            this.mood = 'idle'; this.mt = 0; this.ms = 0; this.k = { ju: 0, sq: 0, ya: 0, fl: 0, fr: 0, ti: 0, sad: 0 }; this.nb = 2; this.bt = -1; this.raf = 0; this.last = 0; this.stopAt = 0; this.w = 0; this.h = 0;
            /* the size is read only when it changes, not every frame */
            try { this.ro = new ResizeObserver((es) => { const r = es[es.length - 1].contentRect; this.w = r.width; this.h = r.height; }); this.ro.observe(this.cv); } catch (e) { this.ro = null; }
            /* phones may drop the graphics while the app is in the background: give them back and go on */
            this.cv.addEventListener('webglcontextlost', (e) => { try { e.preventDefault(); } catch (x) { } this.ok = false; this.stop(); }, false);
            this.cv.addEventListener('webglcontextrestored', () => { this.init(); if (this.ok && this.cv.isConnected && !D.hidden) this.loop(); }, false);
            this.init();
        }
        init() {
            this.ok = false;
            let gl = this.gl || null; if (!gl) { try { gl = this.cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: true }); } catch (e) { } }
            if (!gl || gl.isContextLost()) return;
            const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
            const v = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, PFS); if (!v || !f) return;
            const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
            const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
            const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
            this.gl = gl; this.u = {}; ['R', 'T', 'JU', 'SQ', 'YA', 'FL', 'FR', 'TI', 'HA', 'BL', 'SAD'].forEach(n => this.u[n] = gl.getUniformLocation(pr, n)); this.ok = true;
        }
        mount(h) { h.appendChild(this.cv); this.loop(); }
        set(m, ms) { this.mood = m; this.ms = performance.now(); this.mt = ms ? performance.now() + ms : 0; }
        /* after a pause (tab hidden, game closed) the clocks move on by the pause, so Pip goes on where he stopped */
        shift(d) { if (!(d > 0)) return; this.t0 += d; if (this.ms) this.ms += d; if (this.mt) this.mt += d; }
        loop() {
            if (!this.ok || this.raf || D.hidden) return;
            if (this.stopAt) { this.shift(performance.now() - this.stopAt); this.stopAt = 0; }
            this.last = 0;
            const f = (now) => { this.raf = 0; if (!this.cv.isConnected || !this.ok) return; if (D.hidden) { this.stopAt = now; return; } this.frame(now); this.raf = requestAnimationFrame(f); };
            this.raf = requestAnimationFrame(f);
        }
        frame(now) {
            /* a long stall between frames (a throttled tab, a frozen phone) is not played as a jump; slow frames still run in real time */
            if (this.last && now - this.last > 500) this.shift(now - this.last - 16);
            const dt = this.last ? Math.min(50, Math.max(1, now - this.last)) : 16; this.last = now;
            const gl = this.gl, t = (now - this.t0) / 1000, k = this.k, dpr = Math.min(2, devicePixelRatio || 1);
            if (!this.ro || !this.w) { const r = this.cv.getBoundingClientRect(); this.w = r.width; this.h = r.height; }
            const w = Math.max(60, Math.round(this.w * dpr)), h = Math.max(60, Math.round(this.h * dpr)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
            if (this.mt && now > this.mt) { this.mt = 0; this.mood = 'idle'; }
            const m = this.mood, s = (now - (this.ms || 0)) / 1000, M = REDUCED ? .3 : 1;
            let T = { ju: Math.abs(Math.sin(t * 2)) * .03, sq: 0, ya: Math.sin(t * .7) * .25, fl: .1 + .08 * Math.sin(t * 2.2), fr: .1 + .08 * Math.sin(t * 2.2 + 1), ti: Math.sin(t * .9) * .06, sad: 0 };
            if (m === 'happy') { const j = Math.abs(Math.sin(s * 7)); T = { ju: j * .35, sq: (1 - j) * .12 - .05, ya: s * 7, fl: 1.3 + .5 * Math.sin(s * 18), fr: 1.3 + .5 * Math.sin(s * 18 + 1), ti: 0, sad: 0 }; }
            if (m === 'dance') T = { ju: Math.abs(Math.sin(t * 6)) * .12, sq: 0, ya: Math.sin(t * 3) * .7, fl: .8 + .7 * Math.sin(t * 6), fr: .8 - .7 * Math.sin(t * 6), ti: Math.sin(t * 6) * .25, sad: 0 };
            if (m === 'sad') T = { ju: 0, sq: .06, ya: Math.sin(s * 14) * .35 * Math.max(0, 1 - s), fl: -.15, fr: -.15, ti: .18, sad: 1 };
            if (m === 'wave') { T.fr = 1.8 + .5 * Math.sin(t * 14); T.ya = .25; }
            if (m === 'think') { T.ti = .3; T.fr = 1.1; }
            /* the same easing at any frame rate (it was tuned for 60 frames a second) */
            const a = 1 - Math.pow(.82, dt / 16.667);
            for (let i = 0; i < PK.length; i++) { const n = PK[i]; k[n] += (T[n] * M - k[n]) * a; }
            if (this.bt < 0 && t > this.nb) { this.bt = t; this.nb = t + 2 + Math.random() * 3; }
            let bl = 0; if (this.bt >= 0) { const x = (t - this.bt) / .15; bl = x < 1 ? Math.sin(x * Math.PI) : 0; if (x >= 1) this.bt = -1; }
            const u = this.u; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t); gl.uniform1f(u.JU, k.ju); gl.uniform1f(u.SQ, k.sq); gl.uniform1f(u.YA, k.ya); gl.uniform1f(u.FL, k.fl); gl.uniform1f(u.FR, k.fr); gl.uniform1f(u.TI, k.ti); gl.uniform1f(u.HA, m === 'happy' ? 1 : 0); gl.uniform1f(u.BL, bl); gl.uniform1f(u.SAD, k.sad);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        stop() { if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } if (!this.stopAt) this.stopAt = performance.now(); }
    }

    /* ===================== SOUND AND VOICE ===================== */
    let AC = null; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
    const sfxOn = () => LS.get('lf_sfx', '1') === '1', voiceOn = () => LS.get('lf_voice', '1') === '1';
    function beep(f, d, type, vol, at) { if (D.hidden || !sfxOn()) return; const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .18, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02); return o; }
    const SFX = {
        tap: () => beep(660, .08, 'triangle', .12),
        good: () => { [523, 659, 784, 1046].forEach((f, i) => beep(f, .25, 'triangle', .16, i * .08)); beep(1568, .4, 'sine', .06, .34); },
        bad: () => { const o = beep(300, .32, 'sawtooth', .07); if (o) o.frequency.exponentialRampToValueAtTime(140, AC.currentTime + .3); },
        win: () => { [523, 587, 659, 784, 880, 1046, 1318].forEach((f, i) => beep(f, .3, 'triangle', .14, i * .09)); },
        pop: () => { const o = beep(900, .12, 'sine', .14); if (o) o.frequency.exponentialRampToValueAtTime(300, AC.currentTime + .1); }
    };
    const VC = new Map(), VP = new Map(); let VT = 0, CUR = null;
    async function ttsNet(text) {
        /* Heart voice: the recorded clips (hv-js.js), joined into one sound */
        if (window.LRHV) { try { const l = await window.LRHV.bufs(text); if (l) return new Blob(l, { type: 'audio/mpeg' }); } catch (e) { } return null; }
        if (!aiOk()) return null;
        for (const [model, voice] of [['gpt-4o-mini-tts', 'coral'], ['tts-1', 'coral']]) {
            try {
                const body = { model, voice, input: text, response_format: 'mp3' };
                if (model === 'gpt-4o-mini-tts') body.instructions = 'You are Pip, a cheerful little penguin reading a picture story to a young child (4-8 years old). Warm, smiley and very clear English at a natural, easy pace, with a short pause between sentences.'; else body.speed = .95;
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
                if (r.ok) { const ab = await r.arrayBuffer(); if (ab.byteLength > 400) return new Blob([ab], { type: 'audio/mpeg' }); }
            } catch (e) { }
        }
        return null;
    }
    /* one request per text, shared by everyone who asks; kept in memory and in the device's storage */
    function ttsBlob(text) {
        if (VC.has(text)) return Promise.resolve(VC.get(text));
        if (VP.has(text)) return VP.get(text);
        const p = (async () => {
            try { const x = typeof lrIDB !== 'undefined' && lrIDB && await lrIDB.get('lfh_' + text); if (x && x.size) return x; } catch (e) { }
            const b = await ttsNet(text); if (b) { try { lrIDB && lrIDB.set('lfh_' + text, b); } catch (e) { } } return b;
        })();
        VP.set(text, p); p.then(b => { VP.delete(text); if (b) VC.set(text, b); });
        return p;
    }
    const LINES = ['Yes! You found it!', 'Well done!', 'Good job!', 'Wow, super!', 'Great job!', 'You are a star!', 'Amazing!', 'Yes! Perfect!', 'Oops! Listen again.', 'Hmm, not this one. Try again!', 'Almost! Look closely.'];
    let linesP = false;
    async function warmLines() { if (linesP || (!aiOk() && !window.LRHV)) return; linesP = true; for (const t of LINES) { if (!EL) return; await ttsBlob(t); } }
    function synth(text, tok, rate) {
        return new Promise(res => {
            try {
                const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
                u.voice = vs.find(v => /female|samantha|karen|aria|jenny|libby|google uk english female/i.test(v.name)) || vs[0] || null; u.lang = 'en-GB'; u.rate = rate || .9; u.pitch = 1.2;
                u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, (text.split(' ').length * 620 + 1600) / (rate || .9));
            } catch (e) { res(); }
        });
    }
    function hush() { VT++; stopStory(); if (CUR) { try { CUR.pause(); if (CUR._done) CUR._done(); } catch (e) { } CUR = null; } try { speechSynthesis.cancel(); } catch (e) { } }
    async function say(text, tok) {
        if (!voiceOn() || D.hidden) return;
        const b = await Promise.race([ttsBlob(text), sleep(1800).then(() => null)]); if (tok !== VT) return;
        await new Promise(res => {
            if (b) {
                /* the game always moves on: when the sound ends, fails, is stopped (voice off) or the phone interrupts it */
                const url = URL.createObjectURL(b), a = new Audio(url); let fin = false;
                const done = () => { if (fin) return; fin = true; clearTimeout(cap); try { URL.revokeObjectURL(url); } catch (e) { } res(); };
                const cap = setTimeout(done, 15000); a._done = done; CUR = a; a.playbackRate = Math.min(1.25, spd());
                a.onended = done; a.onerror = done; a.onpause = () => setTimeout(() => { if (a.paused && !a.ended) done(); }, 400); a.play().catch(done); return;
            }
            synth(text, tok, .9 * spd()).then(res);
        });
    }

    /* ---------- the story player: works like a voice message (tap to play, tap to pause, speed) ---------- */
    const SPEEDS = [0.75, 1, 1.25, 1.5];
    const spd = () => { const v = +LS.get('lf_spd', '1'); return SPEEDS.indexOf(v) >= 0 ? v : 1; };
    const PLY = { a: null, url: '', r: null, st: 'idle', tts: false, si: 0, raf: 0, tok: 0 };
    const storyOf = (r) => r.sents.join(' ');
    function prep(r) { if (r && !r.au) { r.au = ttsBlob(storyOf(r)); } return r ? r.au : Promise.resolve(null); }
    const IC_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>', IC_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.4" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.4" fill="currentColor"/></svg>', IC_AGAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function vmHTML(r) {
        let h = 0; const s = storyOf(r); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
        const bars = Array.from({ length: 34 }, (_, i) => { h = (h * 1103515245 + 12345) | 0; const v = 28 + (Math.abs(h) % 60) * (i % 7 === 0 ? .5 : 1); return '<i style="--h:' + Math.round(v) + '%"></i>'; }).join('');
        return '<div class="lf-vm" id="lf-vm"><button type="button" class="lf-vp" data-a="vplay" id="lf-vp" aria-label="Play the story">' + IC_PLAY + '</button><div class="lf-vw" id="lf-vw" aria-hidden="true">' + bars + '</div><span class="lf-vt" id="lf-vt">0:00</span><button type="button" class="lf-vs" data-a="vspeed" id="lf-vs" aria-label="Voice speed">' + spd() + '×</button></div>';
    }
    const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    function vmState(st) {
        PLY.st = st; const b = $('lf-vp');
        if (b) { b.classList.toggle('load', st === 'load'); b.classList.toggle('on', st === 'play'); b.innerHTML = st === 'play' ? IC_PAUSE : st === 'load' ? '<i class="lf-spin"></i>' : st === 'end' ? IC_AGAIN : IC_PLAY; b.setAttribute('aria-label', st === 'play' ? 'Pause' : st === 'end' ? 'Listen again' : 'Play the story'); }
        const vm = $('lf-vm'); if (vm) vm.classList.toggle('on', st === 'play');
        if (PG) { if (st === 'play') PG.set('talk'); else if (PG.mood === 'talk') PG.set('idle'); }
    }
    /* the player runs every frame while the story plays: the elements are found once per round and only what changed is touched */
    let HLB = null, VMB = null;
    function hl(i) {
        const box = HLB && HLB.el.isConnected ? HLB.el : (EL && EL.querySelector('.lf-sents')); if (!box) { HLB = null; return; }
        if (!HLB || HLB.el !== box) HLB = { el: box, i: -2 };
        if (HLB.i === i) return; HLB.i = i; const k = box.children; for (let j = 0; j < k.length; j++) k[j].classList.toggle('now', j === i);
    }
    const clearHl = () => hl(-1);
    function vmProgress(p) {
        if (!EL) return;
        const vw = VMB && VMB.el.isConnected ? VMB.el : $('lf-vw');
        if (vw) {
            if (!VMB || VMB.el !== vw) VMB = { el: vw, on: -1, t: null, tt: '' };
            const bars = vw.children, n = bars.length, c = Math.max(0, Math.min(n, Math.ceil(p * n)));
            if (c !== VMB.on) { VMB.on = c; for (let i = 0; i < n; i++) bars[i].classList.toggle('on', i < c); }
        }
        const r = PLY.r; if (r && PLY.st === 'play') { if (!r._L) { r._L = r.sents.map(s => s.length + 1); r._tot = r._L.reduce((a, b) => a + b, 0); } const L = r._L, tot = r._tot; let acc = 0, idx = 0; for (let i = 0; i < L.length; i++) { acc += L[i]; if (p * tot <= acc) { idx = i; break; } idx = i; } hl(idx); }
        const t = $('lf-vt'); if (t) { const d = PLY.a && PLY.a.duration && isFinite(PLY.a.duration) ? PLY.a.duration / (PLY.a.playbackRate || 1) : 0; const x = d ? mmss(PLY.st === 'end' ? d : (PLY.a.currentTime / (PLY.a.playbackRate || 1))) + ' / ' + mmss(d) : (PLY.st === 'load' ? '…' : ''); if (t.textContent !== x) t.textContent = x; }
    }
    function tick() { cancelAnimationFrame(PLY.raf); const f = () => { if (!PLY.a || PLY.st !== 'play') return; const d = PLY.a.duration; if (d && isFinite(d)) vmProgress(PLY.a.currentTime / d); PLY.raf = requestAnimationFrame(f); }; PLY.raf = requestAnimationFrame(f); }
    function stopStory() { PLY.tok++; cancelAnimationFrame(PLY.raf); try { PLY.a && PLY.a.pause(); } catch (e) { } if (PLY.url) try { URL.revokeObjectURL(PLY.url); } catch (e) { } Object.assign(PLY, { a: null, url: '', r: null, st: 'idle', tts: false, si: 0 }); clearHl(); vmState('idle'); }
    async function ttsRun(r, from) {
        try { speechSynthesis.cancel(); } catch (e) { }
        const tok = ++PLY.tok; PLY.tts = true; PLY.r = r; vmState('play');
        for (let i = from; i < r.sents.length; i++) { if (tok !== PLY.tok) return; PLY.si = i; vmProgress(i / r.sents.length); hl(i); await synth(r.sents[i], tok, .9 * spd()); if (tok !== PLY.tok) return; }
        PLY.si = 0; vmState('end'); vmProgress(1); clearHl();
    }
    async function playStory() {
        const g = G; if (!g || !g.r) return; const r = g.r; ac();
        if (PLY.r === r && PLY.a) {
            if (PLY.st === 'play') { PLY.a.pause(); vmState('pause'); clearHl(); return; }
            if (PLY.a.ended || PLY.st === 'end') PLY.a.currentTime = 0;
            PLY.a.playbackRate = spd(); const a = PLY.a; a.play().then(() => { if (D.hidden) return holdStory(a); vmState('play'); tick(); }).catch(() => vmState('pause')); return;
        }
        if (PLY.r === r && PLY.tts) {
            if (PLY.st === 'play') { PLY.tok++; try { speechSynthesis.cancel(); } catch (e) { } vmState('pause'); clearHl(); return; }
            return ttsRun(r, PLY.st === 'pause' ? PLY.si : 0);
        }
        if (PLY.r === r && PLY.st === 'load') { stopStory(); return; }
        stopStory(); PLY.r = r; vmState('load'); vmProgress(0); const tok = PLY.tok;
        const b = (aiOk() || window.LRHV) ? await Promise.race([prep(r), sleep(8000).then(() => null)]) : null;
        if (tok !== PLY.tok || G !== g || g.r !== r) return;
        if (b) {
            const a = new Audio(URL.createObjectURL(b)); PLY.a = a; PLY.url = a.src; a.playbackRate = spd();
            try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { }
            a.onended = () => { vmState('end'); vmProgress(1); clearHl(); };
            a.onloadedmetadata = () => vmProgress(0);
            /* the story got ready while the app was in the background: it starts when the child comes back */
            if (D.hidden) { vmState('pause'); VIS.story = true; return; }
            a.play().then(() => { if (D.hidden) return holdStory(a); vmState('play'); tick(); }).catch(() => vmState('pause'));
        } else if (D.hidden) { PLY.tts = true; PLY.si = 0; vmState('pause'); VIS.story = true; }
        else ttsRun(r, 0);
    }
    /* the sound started just as the app went to the background: stop it there, it goes on when the child comes back */
    function holdStory(a) { if (PLY.a !== a) return; try { a.pause(); } catch (e) { } cancelAnimationFrame(PLY.raf); vmState('pause'); clearHl(); VIS.story = true; }
    function setSpeed() {
        const v = SPEEDS[(SPEEDS.indexOf(spd()) + 1) % SPEEDS.length]; LS.set('lf_spd', String(v));
        const b = $('lf-vs'); if (b) b.textContent = v + '×';
        if (PLY.a) PLY.a.playbackRate = v;
    }
    /* the story in the learner's language (English stays on top) */
    const trOn = () => LS.get('lf_tr', '0') === '1';
    function paintTr() {
        const box = $('lf-trs'), btn = EL && EL.querySelector('[data-a="vtr"]'); if (!box || !G || !G.r) return;
        if (btn) btn.setAttribute('aria-pressed', String(trOn()));
        if (!trOn()) { box.hidden = true; return; }
        const r = G.r, L = window.LRG ? LRG.lang() : null; if (!L) { box.hidden = true; return; }
        box.hidden = false; box.setAttribute('lang', L.c); if (L.rtl) box.setAttribute('dir', 'rtl'); else box.removeAttribute('dir');
        box.innerHTML = '<i>' + L.f + '</i><span class="lf-trw">…</span>';
        LRG.tr(storyOf(r), L.c).then(x => { if (G && G.r === r && $('lf-trs')) { const w = $('lf-trs').querySelector('.lf-trw'); if (w) w.textContent = x && x.m ? x.m : 'The translation needs the internet.'; } });
    }
    addEventListener('lrg-lang', () => { if (EL && G && G.r) paintTr(); });

    /* ===================== THE GAME ===================== */
    function ST() { const u = U(); if (!u.lf || typeof u.lf !== 'object') u.lf = {}; const s = u.lf; s.lv = s.lv || {}; s.stk = Array.isArray(s.stk) ? s.stk : []; return s; }
    let _seen = null;
    const SEEN = () => { if (_seen) return _seen; let a = []; try { a = JSON.parse(LS.get('lf_seen', '[]')); } catch (e) { } _seen = new Set(a); return _seen; };
    const SEENSAVE = () => { const a = Array.from(SEEN()).slice(-6000); LS.set('lf_seen', JSON.stringify(a)); };
    let EL = null, PG = null, G = null, RET = null, closedAt = 0, OLD = null;
    const ROUNDS = 10, PRE = {};
    /* the tab or the app goes to the background: Pip, the story and the sounds wait, and go on when the child comes back */
    const VIS = { story: false, auto: null };
    function onVis() {
        if (!EL) return;
        if (D.hidden) {
            if (PG) PG.stop();
            VIS.story = PLY.st === 'play' || !!(PLY.a && !PLY.a.paused);
            if (VIS.story) {
                if (PLY.a) { cancelAnimationFrame(PLY.raf); try { PLY.a.pause(); } catch (e) { } }
                else if (PLY.tts) { PLY.tok++; try { speechSynthesis.cancel(); } catch (e) { } }
                vmState('pause'); clearHl();
            }
            /* a short "well done" line is just stopped: the game moves on as it does when the voice is switched off */
            VT++; if (CUR) { try { CUR.pause(); if (CUR._done) CUR._done(); } catch (e) { } CUR = null; }
            try { speechSynthesis.cancel(); } catch (e) { }
            if (AC && AC.state === 'running') try { AC.suspend().catch(() => { }); } catch (e) { }
        } else {
            if (AC && AC.state === 'suspended') try { AC.resume().catch(() => { }); } catch (e) { }
            if (PG && PG.ok && PG.cv.isConnected) PG.loop();
            const g = G, story = VIS.story, auto = VIS.auto; VIS.story = false; VIS.auto = null;
            if (!g || !g.r || !voiceOn()) return;
            if (story && PLY.r === g.r && PLY.st === 'pause') playStory();
            else if (auto === g.r && PLY.r !== g.r) playStory();
        }
    }
    /* press feedback: a small, quick squeeze on the big buttons and the pictures (transform and opacity only) */
    function feel() {
        if (D.getElementById('lf-feel')) return;
        const st = D.createElement('style'); st.id = 'lf-feel';
        const P = 'html #lf .lf-lv, html #lf .lf-pic, html #lf .lf-btn, html #lf .lf-ib, html #lf .lf-chip, html #lf .lf-vs, html #lf .lf-vp';
        st.textContent = P + ' { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }' +
            'html #lf .lf-ib, html #lf .lf-btn, html #lf .lf-chip, html #lf .lf-vs, html #lf .lf-vp { transition: transform .16s cubic-bezier(.2, .8, .2, 1), opacity .2s ease; }' +
            'html #lf .lf-lv { transition: transform .22s cubic-bezier(.34, 1.56, .64, 1), opacity .2s ease; }' +
            /* the pictures: no filter transition (costly); the pop-in animation keeps only its start, so it never holds the press transform back */
            'html #lf .lf-pic { transition: transform .22s cubic-bezier(.34, 1.56, .64, 1), opacity .3s ease; animation-fill-mode: backwards; }' +
            '@media (hover: none) { html #lf .lf-lv:hover, html #lf .lf-pic:hover { transform: none; } }' +
            'html #lf .lf-lv:active, html #lf .lf-pic:active:not(:disabled), html #lf .lf-ib:active, html #lf .lf-btn:active, html #lf .lf-chip:active:not(:disabled), html #lf .lf-vs:active, html #lf .lf-vp:active { transition-duration: .08s; }' +
            'html #lf .lf-pic:active:not(:disabled), html #lf .lf-chip:active:not(:disabled), html #lf .lf-vp:active { transform: scale(.96); }' +
            'html #lf .lf-lv:active { transform: translateY(4px) scale(.96); }' +
            'html #lf .lf-btn:active { transform: translateY(3px) scale(.96); }' +
            'html #lf .lf-ib:active { transform: translateY(2px) scale(.96); }' +
            'html #lf .lf-vs:active { transform: translateY(2px) scale(.96); }' +
            'html #lf .lf-pic.ok, html #lf .lf-pic.ok:hover, html #lf .lf-pic.ok:active { transform: scale(1.05) rotate(-1.5deg); }' +
            '@media (prefers-reduced-motion: reduce) { ' + P.split(', ').map(x => x + ':active').join(', ') + ' { transform: none !important; opacity: .8; } }';
        D.head.appendChild(st);
    }
    function open() {
        if (OLD) { OLD.remove(); OLD = null; }
        if (EL) return;
        if (!D.getElementById('lf-font')) { const l = D.createElement('link'); l.id = 'lf-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap'; D.head.appendChild(l); }
        RET = D.activeElement;
        EL = D.createElement('div'); EL.id = 'lf'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'Listen and Find');
        EL.innerHTML = '<div class="lf-sky" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="lf-top"><button type="button" class="lf-ib" data-a="back" aria-label="Back">' + svgI('back') + '</button><div class="lf-tt" id="lf-tt">Listen &amp; Find</div>' +
            '<button type="button" class="lf-ib" data-a="voice" id="lf-voice" aria-pressed="' + voiceOn() + '" aria-label="Pip reads by himself: on or off">' + svgI(voiceOn() ? 'vol' : 'mute') + '</button><button type="button" class="lf-ib" data-a="sfx" id="lf-sfx" aria-pressed="' + sfxOn() + '" aria-label="Sounds on or off">' + svgI(sfxOn() ? 'note' : 'nonote') + '</button></div><div class="lf-main" id="lf-main"></div><div class="lf-pip" id="lf-pip"></div><div class="lf-fx" id="lf-fx" aria-hidden="true"></div>';
        D.body.appendChild(EL); D.documentElement.classList.add('lf-lock');
        EL.addEventListener('click', onClick); D.addEventListener('keydown', onKey); addEventListener('popstate', onPop); D.addEventListener('visibilitychange', onVis);
        feel(); VIS.story = false; VIS.auto = null;
        try { history.pushState({ lf: 1 }, ''); } catch (e) { }
        if (!PG) PG = new Penguin(); if (PG.ok) PG.mount($('lf-pip')); else $('lf-pip').innerHTML = '<span class="lf-pip2">🐧</span>';
        requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
        home();
    }
    function close() {
        if (!EL) return; hush(); if (PG) PG.stop();
        EL.classList.remove('on'); D.documentElement.classList.remove('lf-lock'); D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop); D.removeEventListener('visibilitychange', onVis);
        const el = EL; EL = null; OLD = el; G = null; setTimeout(() => { if (OLD === el) { el.remove(); OLD = null; } }, REDUCED ? 0 : 320);
        try { if (history.state && history.state.lf) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; if (D.querySelector('#lrg-card, #lrg-ls')) { try { history.pushState({ lf: 1 }, ''); } catch (e) { } window.LRG && LRG.close(); return; } try { history.pushState({ lf: 1 }, ''); } catch (e) { } if (G) home(); else close(); }
    function onKey(e) { if (!EL || D.querySelector('#lrg-card, #lrg-ls')) return; if (e.key === 'Escape') { if (G) home(); else close(); } else if (e.key === ' ' && G && !/INPUT|TEXTAREA|BUTTON/.test((e.target || {}).tagName || '')) { e.preventDefault(); playStory(); } }
    function svgI(n) { const P = { back: 'M15 5l-7 7 7 7', vol: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11', mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5', note: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', nonote: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM3 3l18 18', play: 'M8 5.5v13l10.5-6.5z', star: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.6 9.6l5.8-.8z' }; return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'play' || n === 'star' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[n] + '"/></svg>'; }
    function home() {
        G = null; hush(); const s = ST();
        $('lf-tt').innerHTML = 'Listen &amp; Find'; EL.classList.remove('play');
        const stars = (k) => (s.lv[k] || {}).best || 0;
        $('lf-main').innerHTML = '<section class="lf-home"><h1 class="lf-h1">Listen &amp; Find</h1><p class="lf-p">Pip reads a little story. Find the picture it tells about! Tap any word to see what it means.</p>' +
            '<div class="lf-levels">' + Object.keys(LEVELS).map(k => { const L = LEVELS[k], b = stars(k); return '<button type="button" class="lf-lv lf-' + k + '" data-a="level" data-l="' + k + '"><span class="lf-emo">' + L.emo + '</span><b>' + L.name + '</b><span class="lf-mini">' + Array.from({ length: L.pics }, () => '<i></i>').join('') + '</span><small>' + L.pics + ' pictures · ' + L.sents + ' sentences</small><span class="lf-stars" aria-label="Best ' + b + ' of 30 stars">' + svgI('star') + b + ' / 30</span></button>'; }).join('') + '</div>' +
            (s.stk.length ? '<div class="lf-album"><b>My stickers</b><div>' + s.stk.slice(-12).map(x => '<span class="lf-stk">' + draw(x) + '</span>').join('') + '</div></div>' : '<p class="lf-hint">Finish a level to win a sticker!</p>') + '</section>';
        if (PG) PG.set('wave', 2400);
        /* the first story of every level is made now, so it starts at once */
        if (aiOk() || window.LRHV) Object.keys(LEVELS).forEach((k, i) => { if (!PRE[k]) { PRE[k] = makeRound(k); setTimeout(() => prep(PRE[k]), 600 + i * 400); } });
        setTimeout(() => { if (!G && EL) { const t = VT; say('Hi! I am Pip. Let’s play Listen and Find!', t); } }, 500);
    }
    function startLevel(k) { G = { k, L: LEVELS[k], i: 0, stars: 0, tries: 0, r: null, next: null, lock: false, firstOk: 0, combo: 0 }; EL.classList.add('play'); nextRound(); setTimeout(warmLines, 4000); }
    function nextRound() {
        const g = G; if (!g) return;
        if (g.i >= ROUNDS) return finish();
        hush();
        g.r = g.next || PRE[g.k] || makeRound(g.k); if (PRE[g.k] === g.r) PRE[g.k] = null; g.next = null; g.tries = 0; g.lock = false; g.hint = 0;
        const n = g.L.pics;
        $('lf-tt').innerHTML = g.L.emo + ' ' + g.L.name;
        $('lf-main').innerHTML = '<section class="lf-round"><div class="lf-prog" aria-label="Round ' + (g.i + 1) + ' of ' + ROUNDS + '">' + Array.from({ length: ROUNDS }, (_, i) => '<i class="' + (i < g.i ? 'ok' : i === g.i ? 'now' : '') + '"></i>').join('') + '<span>' + svgI('star') + g.stars + '</span>' + (g.combo >= 2 ? '<span class="lf-combo">🔥 ' + g.combo + '</span>' : '') + '</div>' +
            '<div class="lf-story"><div class="lf-sents" lang="en">' + g.r.sents.map(t => '<span class="lf-sent">' + esc(t) + '</span>').join(' ') + '</div><div class="lf-trs" id="lf-trs" hidden></div>' + vmHTML(g.r) +
            '<div class="lf-tools"><button type="button" class="lf-chip" data-a="vtr" aria-pressed="' + trOn() + '">🌐 Translate</button><button type="button" class="lf-chip" data-a="hint" id="lf-hint">💡 Hint</button><span class="lf-tip">Tap a word to see its meaning</span></div></div>' +
            '<div class="lf-pics n' + n + '">' + g.r.order.map((pi, k) => '<button type="button" class="lf-pic" data-a="pick" data-p="' + pi + '" aria-label="Picture ' + (k + 1) + '" style="--d:' + (k * 60) + 'ms">' + draw(g.r.pics[pi]) + '</button>').join('') + '</div></section>';
        SFX.pop(); if (PG) PG.set('think', 1200);
        paintTr();
        prep(g.r);
        if (voiceOn()) setTimeout(() => { if (G === g && PLY.r !== g.r) { if (D.hidden) VIS.auto = g.r; else playStory(); } }, 300);
        /* the next story is made while this one plays */
        setTimeout(() => { if (G === g && !g.next && g.i + 1 < ROUNDS) { g.next = makeRound(g.k); prep(g.next); } }, 1200);
    }
    function useHint(btn) {
        const g = G; if (!g || g.lock || g.hint) return;
        const wrong = [...EL.querySelectorAll('.lf-pic')].filter(b => +b.dataset.p !== g.r.target && !b.disabled);
        if (wrong.length < 1) return;
        g.hint = 1; const b = pick(wrong); b.classList.add('no', 'hinted'); b.disabled = true; btn.disabled = true; btn.classList.add('used');
        SFX.pop(); if (PG) PG.set('wave', 1200);
    }
    async function pickPic(btn) {
        const g = G; if (!g || g.lock) return;
        const ok = +btn.dataset.p === g.r.target;
        if (ok) {
            g.lock = true; hush(); let got = g.tries === 0 ? 3 : g.tries === 1 ? 2 : 1; if (g.hint) got = Math.min(got, 2); g.stars += got; if (!g.tries) g.firstOk++;
            g.combo = !g.tries && !g.hint ? g.combo + 1 : 0;
            btn.classList.add('ok'); SFX.good(); burst(btn, got); if (PG) PG.set(g.tries ? 'happy' : pick(['happy', 'dance']), 1800);
            try { const u = U(); u.gamePts = (u.gamePts || 0) + got; save(); } catch (e) { }
            EL.querySelectorAll('.lf-pic').forEach(b => { if (b !== btn) b.classList.add('dim'); });
            if (g.combo >= 3 && g.combo % 3 === 0) { try { confetti(); } catch (e) { } }
            const line = pick(g.tries ? ['Yes! You found it!', 'Well done!', 'Good job!'] : ['Wow, super!', 'Great job!', 'You are a star!', 'Amazing!', 'Yes! Perfect!']);
            const t = VT; await say(line, t); await sleep(450);
            g.i++; if (G === g) nextRound();
        } else {
            g.tries++; g.combo = 0; btn.classList.add('no'); btn.disabled = true; SFX.bad(); if (PG) PG.set('sad', 1400);
            hush(); const t = VT; await say(pick(['Oops! Listen again.', 'Hmm, not this one. Try again!', 'Almost! Look closely.']), t);
        }
    }
    function finish() {
        const g = G, s = ST(), k = g.k, lv = s.lv[k] = s.lv[k] || {};
        lv.best = Math.max(lv.best || 0, g.stars); lv.n = (lv.n || 0) + 1;
        const stk = randPic(); stk.place = pick(PLACE); stk.expr = 'happy'; s.stk.push(stk); if (s.stk.length > 60) s.stk = s.stk.slice(-60); save();
        G = null; hush(); SFX.win(); if (PG) PG.set('dance', 4000);
        $('lf-main').innerHTML = '<section class="lf-end"><p class="lf-big">' + svgI('star') + g.stars + '<small>/ 30</small></p><h2 class="lf-h1 sm">' + (g.stars >= 26 ? 'You are a superstar!' : g.stars >= 18 ? 'Great listening!' : 'Well done!') + '</h2><p class="lf-p">You found ' + ROUNDS + ' pictures' + (g.firstOk ? ', ' + g.firstOk + ' on the first try' : '') + '. Here is a new sticker for you!</p>' +
            '<div class="lf-new"><span class="lf-stk big">' + draw(stk) + '</span></div><div class="lf-row"><button type="button" class="lf-btn" data-a="home">All levels</button><button type="button" class="lf-btn pri" data-a="level" data-l="' + k + '">' + svgI('play') + 'Play again</button></div></section>';
        confetti();
        const t = VT; say(g.stars >= 26 ? 'Wow! You are a superstar! Here is your sticker!' : 'Hooray! You did it! Here is your sticker!', t);
    }
    function burst(el, n) { const fx = $('lf-fx'), r = el.getBoundingClientRect(); for (let i = 0; i < 10 + n * 4; i++) { const s = D.createElement('i'); s.textContent = pick(['⭐', '✨', '🌟', '💛']); s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; s.style.setProperty('--x', (Math.random() * 260 - 130) + 'px'); s.style.setProperty('--y', (-60 - Math.random() * 180) + 'px'); s.style.setProperty('--r', (Math.random() * 360) + 'deg'); fx.appendChild(s); setTimeout(() => s.remove(), 1300); } }
    function confetti() { try { triggerConfetti(); } catch (e) { } }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL || !EL.contains(b)) return; ac();
        const a = b.dataset.a;
        if (a !== 'pick' && a !== 'vplay') SFX.tap();
        if (a === 'back') { if (G) home(); else close(); }
        else if (a === 'home') home();
        else if (a === 'level') startLevel(b.dataset.l);
        else if (a === 'pick') pickPic(b);
        else if (a === 'vplay') playStory();
        else if (a === 'vspeed') setSpeed();
        else if (a === 'vtr') { LS.set('lf_tr', trOn() ? '0' : '1'); paintTr(); }
        else if (a === 'hint') useHint(b);
        else if (a === 'voice') { const on = !voiceOn(); LS.set('lf_voice', on ? '1' : '0'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = svgI(on ? 'vol' : 'mute'); if (!on) hush(); }
        else if (a === 'sfx') { const on = !sfxOn(); LS.set('lf_sfx', on ? '1' : '0'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = svgI(on ? 'note' : 'nonote'); }
    }
    window.LRLF = { open, close, _round: makeRound, _draw: draw, _describe: describe, _g: () => G, _hush: () => hush(), _ply: PLY, _play: () => playStory(), _topic: makeTopicRound, _animal: makeAnimal, _TOP: TOP };
})();
