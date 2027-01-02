/* ===== Listen & Find 3D (LunaRise Games 2.0)
   Pip the penguin reads a short story about ONE picture; the child taps the right one.
   Every picture is now a little 3D toy diorama on its own pedestal in a sunny meadow:
   a cute animal built from parts (clothes, hat, glasses, toy, face, friend, place...), or a
   school / castle / bedroom / street / rocket scene. Same stories, levels, stars and stickers
   as the old game (js/lf-js.js); the sentence texts are unchanged (the voice clips are keyed by them). ===== */
(function () {
    'use strict';
    if (window.G3G && window.G3G.listen) return;
    const D = document, W = window;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { if (typeof pfSave === 'function') pfSave(); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return typeof aiKey === 'function' ? aiKey() : ''; } catch (e) { return ''; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    let _seen = null;
    const SEEN = () => { if (_seen) return _seen; let a = []; try { a = JSON.parse(LS.get('lf_seen', '[]')); } catch (e) { } _seen = new Set(a); return _seen; };
    const SEENSAVE = () => { const a = Array.from(SEEN()).slice(-6000); LS.set('lf_seen', JSON.stringify(a)); };

    /* ===================== THE PICTURE PARTS AND THE STORIES (copied from lf-js.js, unchanged) ===================== */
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
    const CC = (n) => COL[n] || ({ grey: '#a3a9b6', white: '#f4f4f6' })[n] || n;
    const NUM = ['no', 'one', 'two', 'three', 'four', 'five'];
    const B = (a, b) => (p, k) => p[k] ? a : b;
    const WEATHER = { o: ['sunny', 'cloudy', 'rain'], l: 'n', say: (p) => p.weather === 'sunny' ? 'It is a sunny day.' : p.weather === 'cloudy' ? 'It is a cloudy day.' : 'It is raining.' };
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

    /* ===================== SOUND AND VOICE (same approach as lf-js.js: Heart voice clips, cache, speech fallback) ===================== */
    const sfxOn = () => LS.get('lf_sfx', '1') === '1', voiceOn = () => LS.get('lf_voice', '1') === '1';
    const SX = (n) => { if (!sfxOn() || D.hidden) return; try { G3.sfx[n](); } catch (e) { } };
    const VC = new Map(), VP = new Map(); let VT = 0, CUR = null;
    async function ttsNet(text) {
        /* Heart voice: the recorded clips (hv-js.js), joined into one sound */
        if (W.LRHV) { try { const l = await W.LRHV.bufs(text); if (l) return new Blob(l, { type: 'audio/mpeg' }); } catch (e) { } return null; }
        if (!aiOk() || typeof lrAIFetch !== 'function') return null;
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
            const b = await ttsNet(text); if (b) { try { typeof lrIDB !== 'undefined' && lrIDB && lrIDB.set('lfh_' + text, b); } catch (e) { } } return b;
        })();
        VP.set(text, p); p.then(b => { VP.delete(text); if (b) VC.set(text, b); });
        return p;
    }
    const LINES = ['Yes! You found it!', 'Well done!', 'Good job!', 'Wow, super!', 'Great job!', 'You are a star!', 'Amazing!', 'Yes! Perfect!', 'Oops! Listen again.', 'Hmm, not this one. Try again!', 'Almost! Look closely.'];
    let linesP = false;
    async function warmLines() { if (linesP || (!aiOk() && !W.LRHV)) return; linesP = true; for (const t of LINES) { if (!EL) return; await ttsBlob(t); } }
    function synth(text, tok, rate) {
        return new Promise(res => {
            try {
                const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
                u.voice = vs.find(v => /female|samantha|karen|aria|jenny|libby|google uk english female/i.test(v.name)) || vs[0] || null; u.lang = 'en-GB'; u.rate = rate || .9; u.pitch = 1.2;
                u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, (text.split(' ').length * 620 + 1600) / (rate || .9));
            } catch (e) { res(); }
        });
    }
    function hush() { VT++; stopStory(); if (CUR) { try { CUR.pause(); if (CUR._done) CUR._done(); } catch (e) { } CUR = null; } try { speechSynthesis.cancel(); } catch (e) { } talk(false); }
    /* a short line (well done, try again): Pip's beak moves while it plays */
    async function say(text, tok) {
        if (!voiceOn() || D.hidden) return;
        const b = await Promise.race([ttsBlob(text), sleep(1800).then(() => null)]); if (tok !== VT) return;
        talk(true);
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
        if (tok === VT && PLY.st !== 'play') talk(false);
    }

    /* ---------- the story player: tap to play, tap to pause, speed (same behaviour as the old game) ---------- */
    const SPEEDS = [0.75, 1, 1.25, 1.5];
    const spd = () => { const v = +LS.get('lf_spd', '1'); return SPEEDS.indexOf(v) >= 0 ? v : 1; };
    const PLY = { a: null, url: '', r: null, st: 'idle', tts: false, si: 0, raf: 0, tok: 0 };
    const storyOf = (r) => r.sents.join(' ');
    function prep(r) { if (r && !r.au) { r.au = ttsBlob(storyOf(r)); } return r ? r.au : Promise.resolve(null); }
    const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    function vmState(st) { PLY.st = st; UI.vm(st); talk(st === 'play'); }
    function vmProgress(p) {
        if (!EL) return;
        let idx = -1; const r = PLY.r;
        if (r && PLY.st === 'play') { if (!r._L) { r._L = r.sents.map(s => s.length + 1); r._tot = r._L.reduce((a, b) => a + b, 0); } const L = r._L, tot = r._tot; let acc = 0; idx = 0; for (let i = 0; i < L.length; i++) { acc += L[i]; if (p * tot <= acc) { idx = i; break; } idx = i; } }
        const d = PLY.a && PLY.a.duration && isFinite(PLY.a.duration) ? PLY.a.duration / (PLY.a.playbackRate || 1) : 0;
        const t = d ? mmss(PLY.st === 'end' ? d : (PLY.a.currentTime / (PLY.a.playbackRate || 1))) + ' / ' + mmss(d) : (PLY.st === 'load' ? '…' : '');
        UI.prog(p, t); if (PLY.st === 'play') UI.hl(idx);
    }
    function tick() { cancelAnimationFrame(PLY.raf); const f = () => { if (!PLY.a || PLY.st !== 'play') return; const d = PLY.a.duration; if (d && isFinite(d)) vmProgress(PLY.a.currentTime / d); PLY.raf = requestAnimationFrame(f); }; PLY.raf = requestAnimationFrame(f); }
    function stopStory() { PLY.tok++; cancelAnimationFrame(PLY.raf); try { PLY.a && PLY.a.pause(); } catch (e) { } if (PLY.url) try { URL.revokeObjectURL(PLY.url); } catch (e) { } Object.assign(PLY, { a: null, url: '', r: null, st: 'idle', tts: false, si: 0 }); UI.hl(-1); vmState('idle'); UI.prog(0, ''); }
    async function ttsRun(r, from) {
        try { speechSynthesis.cancel(); } catch (e) { }
        const tok = ++PLY.tok; PLY.tts = true; PLY.r = r; vmState('play');
        for (let i = from; i < r.sents.length; i++) { if (tok !== PLY.tok) return; PLY.si = i; UI.prog(i / r.sents.length, ''); UI.hl(i); await synth(r.sents[i], tok, .9 * spd()); if (tok !== PLY.tok) return; }
        PLY.si = 0; vmState('end'); UI.prog(1, ''); UI.hl(-1);
    }
    async function playStory() {
        const g = G; if (!g || !g.r) return; const r = g.r; G3.sfx.unlock();
        if (PLY.r === r && PLY.a) {
            if (PLY.st === 'play') { PLY.a.pause(); vmState('pause'); UI.hl(-1); return; }
            if (PLY.a.ended || PLY.st === 'end') PLY.a.currentTime = 0;
            PLY.a.playbackRate = spd(); const a = PLY.a; a.play().then(() => { if (D.hidden) return holdStory(a); vmState('play'); tick(); }).catch(() => vmState('pause')); return;
        }
        if (PLY.r === r && PLY.tts) {
            if (PLY.st === 'play') { PLY.tok++; try { speechSynthesis.cancel(); } catch (e) { } vmState('pause'); UI.hl(-1); return; }
            return ttsRun(r, PLY.st === 'pause' ? PLY.si : 0);
        }
        if (PLY.r === r && PLY.st === 'load') { stopStory(); return; }
        stopStory(); PLY.r = r; vmState('load'); vmProgress(0); const tok = PLY.tok;
        const b = (aiOk() || W.LRHV) ? await Promise.race([prep(r), sleep(8000).then(() => null)]) : null;
        if (tok !== PLY.tok || G !== g || g.r !== r) return;
        if (b) {
            const a = new Audio(URL.createObjectURL(b)); PLY.a = a; PLY.url = a.src; a.playbackRate = spd();
            try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { }
            a.onended = () => { vmState('end'); vmProgress(1); UI.hl(-1); };
            a.onloadedmetadata = () => vmProgress(0);
            /* the story got ready while the app was in the background: it starts when the child comes back */
            if (D.hidden) { vmState('pause'); VIS.story = true; return; }
            a.play().then(() => { if (D.hidden) return holdStory(a); vmState('play'); tick(); }).catch(() => vmState('pause'));
        } else if (D.hidden) { PLY.tts = true; PLY.si = 0; vmState('pause'); VIS.story = true; }
        else ttsRun(r, 0);
    }
    function holdStory(a) { if (PLY.a !== a) return; try { a.pause(); } catch (e) { } cancelAnimationFrame(PLY.raf); vmState('pause'); UI.hl(-1); VIS.story = true; }
    function setSpeed() {
        const v = SPEEDS[(SPEEDS.indexOf(spd()) + 1) % SPEEDS.length]; LS.set('lf_spd', String(v));
        UI.speed(v); if (PLY.a) PLY.a.playbackRate = v;
    }
    const trOn = () => LS.get('lf_tr', '0') === '1';
    function paintTr() {
        const box = EL && EL.querySelector('.gl-tr'), btn = EL && EL.querySelector('[data-a="vtr"]'); if (!box || !G || !G.r) return;
        if (btn) btn.setAttribute('aria-pressed', String(trOn()));
        if (!trOn()) { box.hidden = true; return; }
        const r = G.r, L = W.LRG && LRG.lang ? LRG.lang() : null;
        box.hidden = false;
        if (!L) { box.innerHTML = '<span>Choose your language in the app to see a translation.</span>'; return; }
        box.setAttribute('lang', L.c); if (L.rtl) box.setAttribute('dir', 'rtl'); else box.removeAttribute('dir');
        box.innerHTML = '<i>' + esc(L.f || '') + '</i><span class="gl-trw">…</span>';
        LRG.tr(storyOf(r), L.c).then(x => { if (G && G.r === r && EL) { const w = EL.querySelector('.gl-trw'); if (w) w.textContent = x && x.m ? x.m : 'The translation needs the internet.'; } }).catch(() => { });
    }
    function onLang() { if (EL && G && G.r) paintTr(); }

    /* ===================== 3D TOY KIT: shared geometry, materials, textures ===================== */
    let T = null, STG = null, TIER = 'mid';
    const GEO = new Map(), MAT = new Map(), TEX = new Map(), PBRM = {};
    const PI = Math.PI, TAU = PI * 2;
    function cg(k, f) { let g = GEO.get(k); if (!g) { g = f(); GEO.set(k, g); } return g; }
    const r2 = (v) => Math.round(v * 100) / 100;
    const LQ = () => TIER === 'low' ? 0 : TIER === 'mid' ? 1 : 2;
    const G_ = {
        sph: () => cg('sph', () => new T.SphereGeometry(1, [11, 16, 20][LQ()], [8, 11, 13][LQ()])),
        sphL: () => cg('sphL', () => new T.SphereGeometry(1, [7, 10, 12][LQ()], [5, 7, 8][LQ()])),
        hemi: () => cg('hemi', () => new T.SphereGeometry(1, [14, 20, 24][LQ()], 8, 0, TAU, 0, PI / 2)),
        cyl: (seg) => cg('cyl' + (seg || 18), () => new T.CylinderGeometry(1, 1, 1, Math.max(8, Math.round((seg || 18) * [.6, .8, 1][LQ()])))),
        cylO: () => cg('cylO', () => new T.CylinderGeometry(1, 1, 1, 18, 1, true)),
        cone: (seg) => cg('cone' + (seg || 16), () => new T.ConeGeometry(1, 1, Math.max(6, Math.round((seg || 16) * [.6, .8, 1][LQ()])))),
        frus: (t) => cg('fr' + r2(t), () => new T.CylinderGeometry(t, 1, 1, [12, 16, 20][LQ()])),
        cap: (r, l) => cg('cap' + r2(r) + '_' + r2(l), () => new T.CapsuleGeometry(r, l, [2, 3, 4][LQ()], [7, 9, 12][LQ()])),
        box: (w, h, d, rad) => cg('box' + r2(w) + '_' + r2(h) + '_' + r2(d) + '_' + r2(rad || 0), () => T.RoundedBoxGeometry ? new T.RoundedBoxGeometry(w, h, d, TIER === 'low' ? 1 : 2, Math.min(rad == null ? .04 : rad, Math.min(w, h, d) / 2 - .001)) : new T.BoxGeometry(w, h, d)),
        tor: (R, t, arc, seg) => cg('tor' + r2(R) + '_' + r2(t) + '_' + r2(arc || TAU) + (seg || ''), () => new T.TorusGeometry(R, t, [4, 6, 8][LQ()], Math.round((seg || 24) * [.5, .75, 1][LQ()]), arc || TAU)),
        plane: () => cg('plane', () => new T.PlaneGeometry(1, 1)),
        circ: () => cg('circ', () => new T.CircleGeometry(1, 24)),
        star: (n) => cg('star' + (n || 5), () => { const s = new T.Shape(), N = n || 5; for (let i = 0; i < N * 2; i++) { const r = i % 2 ? .45 : 1, a = PI / 2 + i * PI / N; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 2 }); g.translate(0, 0, -.15); return g; })
    };
    /* materials: one per (kind, colour), shared by every figure */
    const PHYS = { fur: { roughness: .78, sheen: 1, sheenRoughness: .55 }, cloth: { roughness: .72, sheen: .6, sheenRoughness: .7 }, plastic: { roughness: .32, clearcoat: 1, clearcoatRoughness: .12 }, gloss: { roughness: .08, clearcoat: 1, clearcoatRoughness: .04 } };
    const LOWR = { fur: .82, cloth: .76, plastic: .34, gloss: .16 };
    function mkMat(kind, c, o, vc) {
        let m;
        if (PHYS[kind]) {
            if (TIER === 'low') m = new T.MeshStandardMaterial({ color: c, roughness: LOWR[kind] });
            else { m = new T.MeshPhysicalMaterial(Object.assign({ color: c }, PHYS[kind])); if (m.sheen) m.sheenColor = vc ? new T.Color('#d8d8d8') : c.clone().lerp(new T.Color('#ffffff'), kind === 'fur' ? .45 : .3); }
        } else switch (kind) {
            case 'metal': m = new T.MeshStandardMaterial({ color: c, roughness: .28, metalness: 1 }); break;
            case 'emis': m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: (o && o.i) || 1.2, roughness: .5 }); break;
            case 'basic': m = new T.MeshBasicMaterial({ color: c }); break;
            case 'glass': m = TIER === 'low' ? new T.MeshStandardMaterial({ color: c, roughness: .1, transparent: true, opacity: .45 }) : new T.MeshPhysicalMaterial({ color: c, roughness: .05, transmission: .9, opacity: .5, thickness: .2, ior: 1.4 }); break;
            case 'soft': m = new T.MeshStandardMaterial({ color: c, roughness: .95, transparent: true, opacity: (o && o.op) || .55, depthWrite: false }); break;
            default: m = new T.MeshStandardMaterial({ color: c, roughness: (o && o.r) != null ? o.r : .6, metalness: (o && o.m) || 0 });
        }
        if (vc) m.vertexColors = true;
        if (o && o.side) m.side = T.DoubleSide;
        return m;
    }
    /* materials: one per (kind, colour); plain ones also have a vertex-colour twin so baked parts of any colour share one draw */
    function mt(kind, col, o) {
        const k = kind + '|' + col + (o ? JSON.stringify(o) : ''); let m = MAT.get(k); if (m) return m;
        m = mkMat(kind, new T.Color(col), o, false);
        if (o && o.map) m.map = o.map;
        else if (UBK[kind]) { m.userData.vk = 'U|' + ((o && o.side) ? 1 : ''); const P = UBK[kind]; m.userData.pbr = [P[0] != null ? P[0] : ((o && o.r) != null ? o.r : .6), P[1], P[2], kind === 'metal' ? 1 : ((o && o.m) || 0)]; }
        else if (kind === 'basic') m.userData.vk = 'basic|||' + ((o && o.side) ? 1 : '');
        MAT.set(k, m); return m;
    }
    /* the uber material: every plain opaque kind in one shader; roughness, clearcoat, sheen and metalness come per vertex */
    const UBK = { fur: [.78, 0, 1], cloth: [.72, 0, .6], plastic: [.32, 1, 0], gloss: [.1, 1, 0], metal: [.28, 0, 0], std: [null, 0, 0] };
    function mtU(side) {
        const k = 'UBER' + side; let m = MAT.get(k); if (m) return m;
        const lo = TIER === 'low';
        m = lo ? new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1, metalness: 1 }) : new T.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .08, sheen: 1, sheenRoughness: .6, sheenColor: new T.Color('#cfcfcf') });
        if (side) m.side = T.DoubleSide;
        m.onBeforeCompile = (sh) => {
            sh.vertexShader = 'attribute vec4 pbr;\nvarying vec4 vPbr;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = pbr;');
            let f = 'varying vec4 vPbr;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vPbr.x;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vPbr.w;');
            if (!lo) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= vPbr.y;\nmaterial.sheenColor *= vPbr.z;');
            sh.fragmentShader = f;
        };
        m.customProgramCacheKey = () => 'uber' + (lo ? 'L' : 'H');
        MAT.set(k, m); return m;
    }
    function mtV(vk) {
        if (vk[0] === 'U') return mtU(vk.split('|')[1] ? 1 : 0);
        let m = MAT.get('V' + vk); if (m) return m;
        const [kind, r, mm, side] = vk.split('|'), o = {}; if (r !== '') o.r = +r; if (mm) o.m = +mm; if (side) o.side = 1;
        m = mkMat(kind, new T.Color('#ffffff'), o, true); MAT.set('V' + vk, m); return m;
    }
    /* canvas textures, cached by key */
    function ctex(k, w, h, draw, rep) {
        let t = TEX.get(k); if (t) return t;
        const c = D.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
        t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
        if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
        TEX.set(k, t); return t;
    }
    const COLX = (n) => COL[n] || ({ grey: '#a3a9b6', white: '#f4f4f6', gold: '#f5c542' })[n] || n;
    const shade = (h, a) => { const c = new T.Color(h); if (a > 0) c.lerp(new T.Color('#ffffff'), a); else c.multiplyScalar(1 + a); return '#' + c.getHexString(); };
    /* the T-shirt: colour + pattern painted on a texture */
    function shirtTex(col, pat) {
        return ctex('shirt' + col + pat, 256, 128, (x, w, h) => {
            x.fillStyle = col; x.fillRect(0, 0, w, h);
            x.fillStyle = 'rgba(255,255,255,.96)';
            if (pat === 'stripes') for (let y = 14; y < h; y += 26) x.fillRect(0, y, w, 10);
            if (pat === 'dots') for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 21.3 + (r % 2) * 10.6 + 5, r * 21 + 14, 5.2, 0, TAU); x.fill(); }
            x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 1400; i++) x.fillRect(Math.random() * w, Math.random() * h, 1, 1);
        });
    }
    /* make an object part of the scene graph quickly: mesh(geometry, material, parent, position, scale, rotation) */
    function mesh(g, m, par, p, s, r) {
        const o = new T.Mesh(g, m);
        if (p) o.position.set(p[0], p[1], p[2]);
        if (s != null) { if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(s[0], s[1], s[2]); }
        if (r) o.rotation.set(r[0], r[1], r[2]);
        o.castShadow = false; o.receiveShadow = true;
        if (par) par.add(o); return o;
    }
    const grp = (par, p, r) => { const g = new T.Group(); if (p) g.position.set(p[0], p[1], p[2]); if (r) g.rotation.set(r[0], r[1], r[2]); if (par) par.add(g); return g; };
    const ball = (m, par, p, s, r) => mesh((typeof s === 'number' ? s : Math.max(s[0], s[1], s[2])) < .13 ? G_.sphL() : G_.sph(), m, par, p, s, r);
    const ballL = (m, par, p, s, r) => mesh(G_.sphL(), m, par, p, s, r);
    const cyl = (m, par, p, rad, h, r, seg) => mesh(G_.cyl(seg), m, par, p, [rad, h, rad], r);
    const cone = (m, par, p, rad, h, r) => mesh(G_.cone(), m, par, p, [rad, h, rad], r);
    const box = (m, par, p, w, h, d, r, rad) => mesh(G_.box(w, h, d, rad), m, par, p, null, r);
    const ring = (m, par, p, R, t, r, arc) => mesh(G_.tor(R, t, arc), m, par, p, null, r);
    const _v1 = { x: 0, y: 0, z: 0 };
    /* a capsule from point a to point b */
    function limb(m, par, a, b, rad) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const o = mesh(G_.cap(rad, Math.max(.001, L)), m, par, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
        o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / L, dy / L, dz / L)); return o;
    }
    /* a thin tube along points (strings, stems, handles) */
    function tube(m, par, pts, rad) {
        const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])));
        const g = new T.TubeGeometry(c, Math.max(6, pts.length * 4), rad, TIER === 'low' ? 4 : 5, false); g.userData.own = 1;
        return mesh(g, m, par);
    }
    function textMesh(text, o, par, p, w, h) {
        const t = G3.H.textTex(T, String(text), o); t.userData = { own: 1 };
        const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); m.userData.own = 1;
        const me = mesh(G_.plane(), m, par, p, [w, h, 1]); me.castShadow = false; me.userData.keep = 1; return me;
    }
    /* bake: flatten every still part under g (down to the moving joints marked userData.anim) and merge them per material kind,
       colours go into a vertex attribute, so a whole figure is a handful of draws; returns nothing, edits g in place */
    const _m4 = () => new T.Matrix4();
    function relM(c, root, out) { c.updateMatrix(); out.copy(c.matrix); for (let p = c.parent; p && p !== root; p = p.parent) { p.updateMatrix(); out.premultiply(p.matrix); } return out; }
    function geoHash(g) {
        if (g.userData.h) return g.userData.h; if (!g.userData.own) return g.uuid;
        const p = g.attributes.position.array, c = g.attributes.color ? g.attributes.color.array : null, n = p.length; let h = n + (g.index ? g.index.count * 7 : 0);
        const st = Math.max(1, Math.floor(n / 97)); for (let i = 0; i < n; i += st) h = (h * 31 + Math.round(p[i] * 1000)) | 0;
        if (c) for (let i = 0; i < c.length; i += Math.max(1, Math.floor(c.length / 61))) h = (h * 31 + Math.round(c[i] * 255)) | 0;
        return (g.userData.h = 'h' + h);
    }
    function bake(g) {
        const buckets = new Map(), kids = [];
        const walk = (o) => {
            for (const c of o.children.slice()) {
                if (c.userData.anim) { kids.push(c); continue; }
                if (c.isMesh && !c.userData.keep && !c.isInstancedMesh && !c.isPoints && c.geometry.attributes.normal) {
                    const vk = c.material.userData.vk, k = (vk ? 'V' + vk : c.material.uuid) + (c.castShadow ? 's' : '');
                    let b = buckets.get(k); if (!b) buckets.set(k, b = { vk, m: c.material, sh: c.castShadow, list: [] }); b.list.push(c);
                }
                if (c.children.length) walk(c);
            }
        };
        walk(g);
        const M = _m4();
        for (const b of buckets.values()) {
            if (!T.mergeGeometries || (b.list.length < 2 && !b.vk)) continue;
            const gs = b.list.map(c => {
                const src = c.geometry, q = new T.BufferGeometry(), n = src.attributes.position.count;
                q.setAttribute('position', src.attributes.position.clone()); q.setAttribute('normal', src.attributes.normal.clone());
                q.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new T.BufferAttribute(new Float32Array(n * 2), 2));
                if (b.vk) { const a = new Float32Array(n * 3), col = c.material.color; for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } q.setAttribute('color', new T.BufferAttribute(a, 3)); }
                if (b.vk && b.vk[0] === 'U') { const P = c.material.userData.pbr, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(P, i * 4); q.setAttribute('pbr', new T.BufferAttribute(a, 4)); }
                if (src.index) q.setIndex(src.index.clone()); else { const ix = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) ix[i] = i; q.setIndex(new T.BufferAttribute(ix, 1)); }
                q.applyMatrix4(relM(c, g, M)); return q;
            });
            let mg = null; try { mg = T.mergeGeometries(gs, false); } catch (e) { mg = null; }
            gs.forEach(q => q.dispose()); if (!mg) continue;
            mg.userData.own = 1; b.list.forEach(c => { c.parent.remove(c); if (c.geometry.userData.own) c.geometry.dispose(); });
            const o = new T.Mesh(mg, b.vk ? mtV(b.vk) : b.m); o.castShadow = b.sh; o.receiveShadow = true; g.add(o); geoHash(mg);
        }
        /* drop the still groups that are empty now */
        const prune = (o) => { for (const c of o.children.slice()) { if (c.userData.anim) continue; if (c.children.length) prune(c); if (!c.isMesh && !c.isPoints && !c.isLine && !c.isLight && !c.children.length && c.type === 'Group') o.remove(c); } };
        prune(g);
        kids.forEach(bake);
    }
    const A_ = (...os) => os.forEach(o => { if (o && o.isObject3D) o.userData.anim = 1; });
    const SHAD = (o) => o && o.traverse(c => { if (c.isMesh && !c.material.transparent && !c.userData.keep) c.castShadow = true; });
    function freeObj(o) {
        if (!o) return; if (o.parent) o.parent.remove(o);
        o.traverse(c => { if (c.geometry && c.geometry.userData.own) c.geometry.dispose(); if (c.material && c.material.userData.own) { if (c.material.map && c.material.map.userData && c.material.map.userData.own) c.material.map.dispose(); c.material.dispose(); } });
    }

    /* ===================== THE PEDESTAL DIORAMA (base, backdrop and frame) ===================== */
    const TOPY = .34, BR = 1.0, BH = 2.05;
    const SKY = {
        park: ['#5fb0ef', '#dff3ff', 'hills'], beach: ['#53a9ea', '#e6f7ff', 'sea'], snow: ['#9fb4d6', '#eef3fb', 'snowhills'], night: ['#0e1744', '#3a4796', 'night'],
        sunny: ['#5fb0ef', '#e2f4ff', 'hills'], cloudy: ['#93a8c4', '#e5ecf5', 'clouds'], rain: ['#6f7d97', '#c9d3e2', 'clouds'], day: ['#62b3ef', '#e4f5ff', 'hills'], space: ['#060a22', '#1b1650', 'space'], room: ['#ffe8c9', '#fff6e6', 'wall']
    };
    function skyTex(k) {
        const S = SKY[k] || SKY.park;
        return ctex('sky' + k, 512, 256, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, S[0]); g.addColorStop(1, S[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
            const puff = (cx, cy, s, c) => { x.fillStyle = c; x.beginPath(); [[0, -.25, .85], [-.85, .15, .6], [.85, .15, .65], [-.4, -.1, .7], [.45, -.05, .7]].forEach(([a, b, r]) => { x.moveTo(cx + a * s + r * s, cy + b * s); x.arc(cx + a * s, cy + b * s, r * s, 0, TAU); }); x.rect(cx - 1.1 * s, cy + .1 * s, 2.2 * s, .62 * s); x.fill(); };
            if (S[2] === 'hills' || S[2] === 'sea' || S[2] === 'snowhills') { puff(110, 64, 22, 'rgba(255,255,255,.85)'); puff(370, 50, 17, 'rgba(255,255,255,.75)'); }
            if (S[2] === 'clouds') { const c = k === 'rain' ? 'rgba(120,132,154,.95)' : 'rgba(255,255,255,.92)'; puff(90, 60, 30, c); puff(260, 42, 34, c); puff(420, 66, 28, c); }
            if (S[2] === 'hills' || S[2] === 'snowhills') {
                const c1 = S[2] === 'hills' ? '#8fd17a' : '#ffffff', c2 = S[2] === 'hills' ? '#6fbf5f' : '#e3ebf7';
                x.fillStyle = c1; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h - 54 - Math.sin(i / 60) * 16 - Math.sin(i / 23) * 5); x.lineTo(w, h); x.fill();
                x.fillStyle = c2; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h - 30 - Math.sin(i / 45 + 2) * 12); x.lineTo(w, h); x.fill();
            }
            if (S[2] === 'sea') { const g2 = x.createLinearGradient(0, h - 70, 0, h); g2.addColorStop(0, '#2f9fdc'); g2.addColorStop(1, '#73cdf1'); x.fillStyle = g2; x.fillRect(0, h - 66, w, 66); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 60 + 20, h - 40 + (i % 3) * 12, 9, PI * 1.1, PI * 1.9); x.stroke(); } }
            if (S[2] === 'night' || S[2] === 'space') { x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(Math.random() * w, Math.random() * h * .9, Math.random() * 1.1 + .3, 0, TAU); x.fill(); } }
            if (S[2] === 'night') { x.fillStyle = 'rgba(70,90,160,.6)'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h - 40 - Math.sin(i / 50) * 12); x.lineTo(w, h); x.fill(); }
            if (S[2] === 'space') { const n = x.createRadialGradient(140, 90, 0, 140, 90, 160); n.addColorStop(0, 'rgba(180,90,255,.35)'); n.addColorStop(1, 'rgba(180,90,255,0)'); x.fillStyle = n; x.fillRect(0, 0, w, h); }
            if (S[2] === 'wall') { x.fillStyle = 'rgba(255,170,120,.18)'; for (let i = 0; i < w; i += 32) x.fillRect(i, 0, 12, h); }
            /* baked occlusion: darker at the floor seam and the side edges, so the wall has depth */
            const ao = x.createLinearGradient(0, h, 0, h * .7); ao.addColorStop(0, 'rgba(30,40,60,.32)'); ao.addColorStop(1, 'rgba(30,40,60,0)'); x.fillStyle = ao; x.fillRect(0, 0, w, h);
            const sd = x.createLinearGradient(0, 0, w, 0); sd.addColorStop(0, 'rgba(30,40,60,.28)'); sd.addColorStop(.14, 'rgba(30,40,60,0)'); sd.addColorStop(.86, 'rgba(30,40,60,0)'); sd.addColorStop(1, 'rgba(30,40,60,.28)'); x.fillStyle = sd; x.fillRect(0, 0, w, h);
        });
    }
    function noiseTex(k, base, var1, rep) {
        return ctex('n' + k, 128, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = var1[i % var1.length]; x.globalAlpha = .25 + Math.random() * .35; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } x.globalAlpha = 1; }, rep || [3, 3]);
    }
    const TOPM = {
        park: () => mt('std', '#ffffff', { map: noiseTex('grass', '#79c95c', ['#5fae46', '#9ae07a', '#68b94f'], [3, 3]), r: .95 }),
        night: () => mt('std', '#ffffff', { map: noiseTex('ngrass', '#3c7a52', ['#2f6644', '#4f9466'], [3, 3]), r: .95 }),
        beach: () => mt('std', '#ffffff', { map: noiseTex('sand', '#f1d49a', ['#e3bd78', '#f8e4b8', '#d8b06c'], [3, 3]), r: .9 }),
        snow: () => mt('std', '#ffffff', { map: noiseTex('snow', '#f6f9ff', ['#e2e9f6', '#ffffff'], [3, 3]), r: .7 }),
        road: () => mt('std', '#ffffff', { map: noiseTex('road', '#62666f', ['#555963', '#70747d'], [3, 3]), r: .85 }),
        wood: () => mt('std', '#ffffff', { map: ctex('wood', 256, 256, (x, w, h) => { x.fillStyle = '#d9a46a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#cf9a5f' : '#e2ae74'; x.fillRect(0, i * 32, w, 31); x.fillStyle = 'rgba(90,50,20,.25)'; x.fillRect(0, i * 32 + 31, w, 1); } }, [2, 2]), r: .55 }),
        moon: () => mt('std', '#ffffff', { map: noiseTex('rock', '#5b5f7a', ['#4a4e68', '#6d7290', '#3e4158'], [3, 3]), r: .9 })
    };
    function pedGeo() {
        return cg('ped', () => {
            /* a stepped, bevelled plinth: wide foot, slim waist, rounded top lip */
            const pts = [], rr = .05, H = TOPY, P = (x, y) => pts.push(new T.Vector2(x, y));
            P(0, 0); P(1.2, 0); P(1.24, .025); P(1.24, .07); P(1.2, .095); P(1.13, .1);
            for (let i = 0; i <= 3; i++) { const a = -PI / 2 + i / 3 * PI / 2; P(1.13 - rr + Math.cos(a) * rr + .02, .1 + rr + Math.sin(a) * rr); }
            for (let i = 0; i <= 3; i++) { const a = i / 3 * PI / 2; P(1.15 - rr + Math.cos(a) * rr, H - rr + Math.sin(a) * rr); }
            P(0, H);
            return new T.LatheGeometry(pts, [24, 30, 36][LQ()]);
        });
    }
    function frameGeo() {
        return cg('frame', () => {
            const a0 = PI - 1.75, a1 = PI + 1.75, pts = [];
            pts.push(new T.Vector3(BR * Math.sin(a0), TOPY, BR * Math.cos(a0)));
            for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; pts.push(new T.Vector3(BR * Math.sin(a), TOPY + BH, BR * Math.cos(a))); }
            pts.push(new T.Vector3(BR * Math.sin(a1), TOPY, BR * Math.cos(a1)));
            const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', .05);
            return new T.TubeGeometry(c, [36, 48, 64][LQ()], .05, [5, 6, 8][LQ()], false);
        });
    }
    /* shared diorama materials: wooden plinth and frame, gold trim, the rim that shows the state (tinted per slot by instance colour) */
    function woodM() {
        let m = MAT.get('wood_p'); if (m) return m;
        const W_ = PBRM.wood; m = new T.MeshStandardMaterial({ color: W_ ? '#fff1dc' : '#e9c99a', roughness: .55, map: W_ ? W_.map : null });
        if (W_ && TIER !== 'low') { if (W_.normalMap) { m.normalMap = W_.normalMap; m.normalScale.set(.5, .5); } if (W_.roughnessMap) m.roughnessMap = W_.roughnessMap; }
        MAT.set('wood_p', m); return m;
    }
    function rimM() { let m = MAT.get('rim_p'); if (!m) { m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .3, metalness: .35, emissive: '#ffffff', emissiveIntensity: .08 }); MAT.set('rim_p', m); } return m; }
    function backM(skyKey) {
        let m = MAT.get('bd' + skyKey); if (m) return m;
        const t = skyTex(skyKey), dark = skyKey === 'night' || skyKey === 'space';
        m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: dark ? .9 : .5, roughness: .95, side: T.DoubleSide, color: dark ? '#ffffff' : '#e8e8e8' });
        MAT.set('bd' + skyKey, m); return m;
    }
    /* d = { g, ped, hero, upd[] }: one diorama on its plinth */
    function diorama(topKey, skyKey) {
        const g = new T.Group(), ped = grp(g), hero = grp(g), d = { g, ped, hero, upd: [] };
        mesh(pedGeo(), woodM(), ped);
        ring(mt('metal', '#e7bf62'), ped, [0, .098, 0], 1.17, .018, [PI / 2, 0, 0], null);
        /* the number plaque on the front */
        const pl = box(mt('plastic', '#fff4de'), ped, [0, .2, 1.13], .36, .15, .05, [-.12, 0, 0], .03); pl.userData.plaque = 1;
        mesh(G_.cyl(48), (TOPM[topKey] || TOPM.park)(), ped, [0, TOPY - .01, 0], [1.07, .03, 1.07]);
        const rim = ring(rimM(), ped, [0, TOPY - .005, 0], 1.11, .045, [PI / 2, 0, 0]); rim.userData.rim = 1;
        if (skyKey) {
            const bg = cg('bd', () => new T.CylinderGeometry(BR, BR, BH, [24, 32, 40][LQ()], 1, true, PI - 1.75, 3.5));
            mesh(bg, backM(skyKey), ped, [0, TOPY + BH / 2, 0]);
            mesh(frameGeo(), woodM(), ped);
        }
        return d;
    }
    /* little shared props */
    function flower3(par, p, col, s) {
        const f = grp(par, p); f.scale.setScalar(s || 1);
        cyl(mt('std', '#3f9a3a'), f, [0, .09, 0], .012, .18);
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ballL(mt('cloth', col), f, [Math.cos(a) * .045, .19, Math.sin(a) * .045], [.04, .022, .04]); }
        ballL(mt('cloth', '#ffd23f'), f, [0, .2, 0], .025);
        ballL(mt('std', '#4fae4a'), f, [.035, .06, 0], [.04, .012, .02], [0, 0, .5]);
        return f;
    }
    function bird3(par, p, col, bat) {
        const b = grp(par, p), body = mt(bat ? 'std' : 'cloth', bat ? '#2a2440' : col);
        ballL(body, b, [0, 0, 0], [.07, .06, .06]);
        ballL(body, b, [.06, .03, 0], .045);
        if (!bat) cone(mt('plastic', '#ffb02e'), b, [.11, .03, 0], .015, .04, [0, 0, -PI / 2]);
        ballL(mt('gloss', '#111'), b, [.08, .045, .03], .01); ballL(mt('gloss', '#111'), b, [.08, .045, -.03], .01);
        const wl = grp(b, [0, .02, .03]), wr = grp(b, [0, .02, -.03]);
        ballL(body, wl, [0, 0, .07], [.05, .012, .08]); ballL(body, wr, [0, 0, -.07], [.05, .012, .08]);
        if (bat) { cone(body, b, [.05, .08, .02], .015, .04); cone(body, b, [.05, .08, -.02], .015, .04); }
        b.rotation.y = -PI / 2; const ph = Math.random() * 6; A_(wl, wr); b.userData.wings = [wl, wr];
        b.userData.flap = (t) => { const a = Math.sin(t * 14 + ph) * .7; wl.rotation.x = -a; wr.rotation.x = a; b.position.y = p[1] + Math.sin(t * 2 + ph) * .03; };
        return b;
    }
    function house3(par, p, wallC, roofC, lit) {
        const h = grp(par, p);
        box(mt('cloth', wallC), h, [0, .17, 0], .42, .34, .36, null, .03);
        const rm = mt('plastic', roofC);
        box(rm, h, [-.12, .43, 0], .3, .04, .44, [0, 0, .72], .015); box(rm, h, [.12, .43, 0], .3, .04, .44, [0, 0, -.72], .015);
        box(mt('cloth', wallC), h, [0, .37, 0], .3, .1, .34, [0, 0, PI / 4], .01);
        box(mt('plastic', '#8a5a36'), h, [-.08, .1, .185], .1, .18, .02, null, .01);
        const wm = lit ? mt('emis', '#ffd75e', { i: 2.2 }) : mt('gloss', '#9fdcff');
        box(wm, h, [.1, .2, .185], .1, .09, .02, null, .01);
        return h;
    }
    function tree3(par, p, s, dark) {
        const t = grp(par, p); t.scale.setScalar(s || 1);
        cyl(mt('std', '#7a4e2c'), t, [0, .3, 0], .05, .6, null, 10);
        const fm = mt('fur', dark ? '#2f6b3f' : '#4fae52');
        ball(fm, t, [0, .72, 0], .26); ball(fm, t, [-.16, .58, .05], .17); ball(fm, t, [.17, .6, -.02], .18);
        return t;
    }
    function snowman3(par, p) {
        const s = grp(par, p), w = mt('std', '#ffffff', { r: .5 });
        ball(w, s, [0, .12, 0], .13); ball(w, s, [0, .31, 0], .1); ball(w, s, [0, .46, 0], .075);
        cone(mt('plastic', '#ff8a1f'), s, [0, .46, .09], .018, .08, [PI / 2, 0, 0]);
        [[-.025, .48], [.025, .48], [0, .33], [0, .28]].forEach(([x, y], i) => ballL(mt('gloss', '#1d1d24'), s, [x, y, i < 2 ? .068 : .095], .012));
        limb(mt('std', '#7a4e2c'), s, [.08, .33, 0], [.24, .42, 0], .01); limb(mt('std', '#7a4e2c'), s, [-.08, .33, 0], [-.24, .42, 0], .01);
        cyl(mt('cloth', '#ef4444'), s, [0, .4, 0], .08, .035);
        return s;
    }
    function snowfall(d, n) {
        if (REDUCED) return; n = TIER === 'low' ? Math.round(n / 2) : n;
        const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() * 2 - 1) * .9; pos[i * 3 + 1] = TOPY + Math.random() * 2; pos[i * 3 + 2] = (Math.random() * 1.5 - .9); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.userData.own = 1;
        const pm =MAT.get('ptsnow') || (() => { const x = new T.PointsMaterial({ color: '#ffffff', size: .05, transparent: true, opacity: .9, depthWrite: false }); MAT.set('ptsnow', x); return x; })();
        const pts = new T.Points(g, pm); pts.frustumCulled = false; d.hero.add(pts);
        d.upd.push((dt, t) => { for (let i = 0; i < n; i++) { pos[i * 3 + 1] -= dt * (.25 + (i % 5) * .05); pos[i * 3] += Math.sin(t + i) * dt * .05; if (pos[i * 3 + 1] < TOPY) pos[i * 3 + 1] = TOPY + 2; } g.attributes.position.needsUpdate = true; });
    }
    function rainfall(d) {
        if (REDUCED) return; const n = TIER === 'low' ? 30 : 60;
        const pos = new Float32Array(n * 6); const seed = []; for (let i = 0; i < n; i++) seed.push([(Math.random() * 2 - 1) * .9, Math.random() * 2, Math.random() * 1.5 - .9]);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.userData.own = 1;
        const lm = MAT.get('rainL') || (() => { const x = new T.LineBasicMaterial({ color: '#dbeaff', transparent: true, opacity: .7 }); MAT.set('rainL', x); return x; })();
        const L = new T.LineSegments(g, lm); L.frustumCulled = false; d.hero.add(L);
        d.upd.push((dt) => { for (let i = 0; i < n; i++) { const s = seed[i]; s[1] -= dt * 2.2; if (s[1] < 0) s[1] = 2; const y = TOPY + s[1]; pos.set([s[0], y, s[2], s[0] - .015, y - .09, s[2]], i * 6); } g.attributes.position.needsUpdate = true; });
    }

    /* ===================== THE ANIMAL FIGURE (every part of the old picture is a 3D part) ===================== */
    function animal3(p, par) {
        const A = AN[p.an], fig = grp(par, [0, TOPY, .12]);
        const fur = mt('fur', A.fur), f2 = mt('fur', A.f2), limbC = mt('fur', A.limb || A.fur);
        const dark = mt('gloss', '#2a1d1a'), white = mt('cloth', '#ffffff');
        const shirtM = mt('cloth', '#ffffff', { map: shirtTex(COL[p.shirt], p.pat) });
        const body = grp(fig);
        /* legs and shoes */
        [-1, 1].forEach(s => {
            limb(limbC, body, [s * .15, .26, 0], [s * .15, .1, 0], .085);
            ball(mt('plastic', COL[p.shoe]), body, [s * .16, .075, .05], [.13, .085, .18]);
            box(white, body, [s * .16, .014, .05], .22, .03, .32, null, .014);
        });
        ball(limbC, body, [0, .3, 0], [.34, .22, .3]);
        /* T-shirt (pattern on the texture), sleeves, pocket, star */
        const torso = ball(shirtM, body, [0, .58, 0], [.41, .42, .35]);
        torso.rotation.y = -PI / 2;
        if (p.pocket) { box(mt('cloth', shade(COL[p.shirt], -.22)), body, [.17, .62, .315], .14, .12, .03, [-.3, .42, 0], .02); box(mt('cloth', shade(COL[p.shirt], .35)), body, [.17, .675, .33], .14, .015, .02, [-.3, .42, 0], .006); }
        if (p.pat === 'star') { const st = mesh(G_.star(), mt('plastic', '#ffffff'), body, [-.02, .56, .34], [.11, .11, .1], [-.12, 0, 0]); st.userData.keep = 0; }
        /* backpack: straps in front, the bag behind */
        if (p.bag !== 'none') {
            const bm = mt('cloth', COL[p.bag]);
            [-1, 1].forEach(s => box(bm, body, [s * .2, .62, .3], .065, .42, .03, [-.35, 0, s * .08], .015));
            box(bm, body, [0, .6, -.36], .52, .5, .24, null, .1); box(mt('cloth', shade(COL[p.bag], -.2)), body, [0, .52, -.49], .34, .22, .06, null, .04);
        }
        /* neck: scarf or bow tie */
        if (p.neck === 'scarf') { const nm = mt('cloth', COL[p.neckC]); ring(nm, body, [0, .92, .02], .27, .075, [PI / 2 - .12, 0, 0]); box(nm, body, [.15, .76, .3], .12, .28, .05, [-.15, 0, .18], .03); }
        else if (p.neck === 'bowtie') { const nm = mt('plastic', COL[p.neckC]); [-1, 1].forEach(s => cone(nm, body, [s * .085, .92, .34], .075, .15, [0, 0, s * PI / 2])); ball(nm, body, [0, .92, .35], .045); }
        /* arms: each one a pivot at the shoulder, so they can wave and dance */
        const mkArm = (s, hand) => {
            const a = grp(body, [s * .36, .8, 0]);
            ball(shirtM, a, [0, 0, 0], .14);
            limb(limbC, a, [0, 0, 0], hand, .075); ball(limbC, a, hand, .09);
            return a;
        };
        const hold = p.hold, up = hold === 'balloon' || hold === 'umbrella', front = hold !== 'none' && !up;
        const hR = up ? [-.1, .2, .16] : front ? [-.04, -.2, .3] : [-.14, -.36, .06];
        const armR = mkArm(-1, hR), armL = mkArm(1, [.14, -.36, .06]);
        /* the watch on the left wrist */
        if (p.watch !== 'none') {
            const wg = grp(armL, [.11, -.28, .05]); wg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.14, -.36, .06).normalize());
            ring(mt('plastic', COL[p.watch]), wg, [0, 0, 0], .085, .032);
            const face = grp(armL, [.17, -.27, .12]); cyl(mt('plastic', '#ffffff'), face, [0, 0, 0], .055, .03, [PI / 2, 0, 0]); ring(mt('metal', '#c9ced8'), face, [0, 0, .015], .055, .012);
        }
        /* the thing in the hand */
        const hand = grp(armR, hR);
        if (hold === 'apple') { ball(mt('gloss', '#e53935'), hand, [0, .02, .08], .11); cyl(mt('std', '#6b4226'), hand, [0, .14, .08], .012, .06); ballL(mt('cloth', '#43a047'), hand, [.04, .15, .08], [.05, .015, .025], [0, 0, .5]); }
        if (hold === 'icecream') { cone(mt('std', '#d9a35b', { r: .8 }), hand, [0, .02, .08], .075, .2, [PI, 0, 0]); ball(mt('cloth', '#ff9ec7'), hand, [0, .15, .08], .095); ballL(mt('gloss', '#e53935'), hand, [0, .25, .08], .03); }
        if (hold === 'book') { box(mt('plastic', COL[p.holdC]), hand, [0, .08, .1], .28, .34, .07, [0, .3, 0], .02); box(mt('cloth', '#fbf6ea'), hand, [.012, .08, .1], .26, .32, .072, [0, .3, 0], .01); }
        if (hold === 'flower') { tube(mt('std', '#3f9a3a'), hand, [[0, -.03, .06], [0, .15, .07], [.02, .34, .08]], .014); const fl = grp(hand, [.02, .36, .08]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ballL(mt('cloth', '#ff6fae'), fl, [Math.cos(a) * .06, Math.sin(a) * .06, 0], [.05, .05, .02]); } ballL(mt('cloth', '#ffd23f'), fl, [0, 0, .01], .035); }
        if (hold === 'ball') { const b = grp(hand, [0, .03, .13]); ball(mt('plastic', COL[p.holdC]), b, [0, 0, 0], .15); ring(mt('plastic', '#ffffff'), b, [0, 0, 0], .15, .022, [0, PI / 2 - .3, 0]); }
        let balloon = null;
        if (hold === 'balloon') {
            balloon = grp(fig, [-.62, 1.92, .3]);
            ball(mt('gloss', COL[p.holdC]), balloon, [0, 0, 0], [.2, .24, .2]); cone(mt('gloss', COL[p.holdC]), balloon, [0, -.25, 0], .03, .04, [PI, 0, 0]);
            ballL(mt('basic', '#ffffff'), balloon, [-.07, .09, .15], [.035, .05, .02]);
            tube(mt('std', '#f2f2f2'), fig, [[-.5, 1.03, .28], [-.56, 1.35, .3], [-.62, 1.66, .3]], .006);
        }
        if (hold === 'umbrella') {
            const um = mt('cloth', COL[p.holdC], { side: 1 }), u = grp(fig, [-.12, 1.98, .12], [.06, 0, .12]);
            const can = mesh(G_.hemi(), um, u, [0, 0, 0], [.62, .3, .62]);
            for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ballL(um, u, [Math.cos(a) * .6, -.01, Math.sin(a) * .6], [.06, .03, .06]); }
            ballL(mt('plastic', '#ffffff'), u, [0, .32, 0], .04); void can;
            tube(mt('metal', '#6b6f7a'), fig, [[-.12, 1.98, .12], [-.38, 1.1, .24], [-.42, .98, .25], [-.36, .92, .26]], .016);
        }
        /* tail */
        const tl = grp(body, [0, .3, -.3]);
        if (p.an === 'cat') tube(fur, tl, [[0, 0, 0], [.18, .08, -.12], [.3, .32, -.14], [.26, .5, -.08]], .045);
        if (p.an === 'dog') limb(fur, tl, [0, 0, 0], [.12, .22, -.12], .05);
        if (p.an === 'bear' || p.an === 'panda') ball(p.an === 'panda' ? limbC : fur, tl, [0, 0, 0], .08);
        if (p.an === 'rabbit') ball(f2, tl, [0, 0, -.02], .11);
        if (p.an === 'fox') { ball(fur, tl, [.22, .16, -.14], [.13, .24, .13], [0, 0, -.7]); ball(f2, tl, [.36, .34, -.16], .085); }
        if (p.an === 'pig') ring(fur, tl, [0, .05, -.03], .05, .015, [0, PI / 2, 0], PI * 1.6);
        /* head */
        const head = grp(body, [0, 1.12, .02]);
        ball(fur, head, [0, 0, 0], [.45, .41, .42]);
        const earIn = mt('fur', A.nose === '#2b211c' || A.nose === '#222' ? '#f3b7b0' : A.nose);
        if (A.ear === 'tri') [-1, 1].forEach(s => { cone(fur, head, [s * .25, .36, 0], .14, .27, [0, 0, -s * .35]); cone(earIn, head, [s * .245, .34, .05], .08, .17, [0, 0, -s * .35]); });
        if (A.ear === 'fox') [-1, 1].forEach(s => { cone(fur, head, [s * .26, .38, 0], .16, .32, [0, 0, -s * .38]); cone(mt('fur', '#3a2418'), head, [s * .32, .52, 0], .07, .11, [0, 0, -s * .38]); cone(f2, head, [s * .25, .35, .06], .09, .18, [0, 0, -s * .38]); });
        if (A.ear === 'flop') [-1, 1].forEach(s => ball(mt('fur', A.earC), head, [s * .41, .02, -.02], [.11, .25, .07], [0, 0, s * .28]));
        if (A.ear === 'round') [-1, 1].forEach(s => { ball(fur, head, [s * .3, .32, -.02], .13); ball(f2, head, [s * .3, .32, .06], [.07, .07, .04]); });
        if (A.ear === 'panda') [-1, 1].forEach(s => ball(limbC, head, [s * .3, .32, -.02], .13));
        if (A.ear === 'long') [-1, 1].forEach(s => { const e = grp(head, [s * .14, .32, -.02], [0, 0, -s * .12]); ball(fur, e, [0, .26, 0], [.08, .27, .055]); ball(earIn, e, [0, .26, .04], [.045, .2, .02]); });
        if (A.ear === 'pig') [-1, 1].forEach(s => cone(fur, head, [s * .26, .33, .05], .1, .18, [.6, 0, -s * .4]));
        const frog = A.ear === 'frog';
        if (frog) [-1, 1].forEach(s => ball(fur, head, [s * .19, .3, .14], .15));
        /* muzzle, nose, cheeks */
        if (p.an === 'pig') { cyl(mt('fur', A.nose), head, [0, -.08, .41], .12, .09, [PI / 2, 0, 0]); [-1, 1].forEach(s => ballL(dark, head, [s * .045, -.08, .456], [.022, .03, .01])); }
        else if (!frog) {
            if (p.an === 'fox') [-1, 1].forEach(s => ball(f2, head, [s * .16, -.13, .27], [.18, .13, .14]));
            if (p.an === 'panda') [-1, 1].forEach(s => ball(limbC, head, [s * .16, .03, .37], [.1, .13, .05], [0, 0, s * .55]));
            ball(f2, head, [0, -.1, .34], [.21, .15, .14]);
            ball(mt('gloss', A.nose), head, [0, -.04, .475], [.06, .045, .045]);
        }
        const blush = mt('soft', '#ff7f9e', { op: .5 });
        [-1, 1].forEach(s => { const b = ballL(blush, head, [s * .27, -.11, .32], [.075, .045, .03], [0, s * .6, 0]); b.castShadow = false; b.userData.keep = 1; });
        /* eyes and expression */
        const eyes = grp(head, [0, frog ? .36 : .04, frog ? .27 : .37]), ex = p.expr;
        const iris = mt('gloss', '#' + new T.Color(A.iris).lerp(new T.Color('#120c0a'), .55).getHexString()), shine = mt('basic', '#ffffff'), lid = mt('std', '#2a1d1a');
        const eyeX = frog ? .19 : .165, big = ex === 'surprised' ? 1.18 : 1;
        const openEye = (s) => { const e = grp(eyes, [s * eyeX, 0, 0]); if (frog) ball(mt('cloth', '#ffffff'), e, [0, 0, -.03], .085); ball(iris, e, [0, 0, 0], [.085 * big, .095 * big, .05]); ballL(shine, e, [.028, .035, .045], .024 * big).userData.keep = 1; ballL(shine, e, [-.025, -.03, .045], .011).userData.keep = 1; };
        const shutEye = (s, happyArc) => { const e = grp(eyes, [s * eyeX, 0, .02]); ring(lid, e, [0, 0, 0], .06, .014, [0, 0, happyArc ? 0 : PI], PI); };
        if (ex === 'sleeping') { shutEye(-1, false); shutEye(1, false); }
        else if (ex === 'wink') { openEye(1); shutEye(-1, true); }
        else { openEye(-1); openEye(1); }
        const mY = frog ? -.08 : -.155, mZ = frog ? .4 : .47, mouthM = mt('std', '#3a2420');
        if (ex === 'happy' || ex === 'wink') ring(mouthM, head, [0, mY + .02, mZ], frog ? .14 : .07, .016, [0, 0, PI], PI);
        else if (ex === 'sad') ring(mouthM, head, [0, mY - .035, mZ - .005], .06, .016, [0, 0, 0], PI);
        else if (ex === 'surprised') { ring(mouthM, head, [0, mY - .02, mZ], .04, .016); cyl(mt('std', '#6b2a35'), head, [0, mY - .02, mZ - .005], .035, .01, [PI / 2, 0, 0]); }
        else ring(mouthM, head, [0, mY + .01, mZ], .035, .013, [0, 0, PI], PI);
        if (ex === 'sad' || ex === 'surprised') [-1, 1].forEach(s => limb(mt('fur', shade(A.fur, -.45)), head, [s * .1, ex === 'sad' ? .2 : .25, .37], [s * .23, ex === 'sad' ? .15 : .26, .33], .018));
        let zz = null; if (ex === 'sleeping') zz = textMesh('z Z', { color: '#5b6bd6', stroke: '#ffffff', size: 128, aspect: 2 }, head, [.42, .5, .1], .4, .2);
        if (p.an === 'rabbit') box(white, head, [0, -.2, .45], .06, .05, .02, null, .01);
        /* glasses */
        if (p.glass !== 'none') {
            const gg = grp(head, [0, frog ? .36 : .04, frog ? .35 : .44]), fm = mt('metal', '#2e2f3a');
            [-1, 1].forEach(s => { ring(fm, gg, [s * eyeX, 0, 0], .105, .016); if (p.glass === 'sun') cyl(mt('gloss', '#151a2b'), gg, [s * eyeX, 0, -.004], .1, .015, [PI / 2, 0, 0]); box(fm, gg, [s * .29, .01, -.16], .02, .02, .32, [0, s * .2, 0], .008); });
            limb(fm, gg, [-.07, .01, 0], [.07, .01, 0], .014);
        }
        /* hat */
        if (p.hat !== 'none') {
            const hg = grp(head, [0, .33, 0]), hc = COL[p.hatC];
            if (p.hat === 'cap') { const m = mt('cloth', hc); mesh(G_.hemi(), m, hg, [0, -.08, 0], [.42, .3, .42], [-.08, 0, 0]); cyl(m, hg, [0, -.06, .34], .3, .025, null).scale.set(.3, .025, .24); ballL(m, hg, [0, .22, -.02], .04); }
            if (p.hat === 'party') { const m = mt('cloth', '#ffffff', { map: ctex('party' + hc, 64, 64, (x, w, h) => { x.fillStyle = hc; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 16 + 6, w, 5); }) }); cone(m, hg, [.04, .22, 0], .17, .44, [0, 0, -.18]); ballL(mt('cloth', '#ffffff'), hg, [.12, .45, 0], .06); }
            if (p.hat === 'crown') { const gm = mt('metal', '#f5c542'); mesh(G_.cylO(), mt('metal', '#f5c542', { side: 1 }), hg, [0, .02, 0], [.26, .15, .26]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; cone(gm, hg, [Math.cos(a) * .25, .14, Math.sin(a) * .25], .05, .12); ballL(mt('gloss', i % 2 ? '#e53935' : '#3b82f6'), hg, [Math.cos(a) * .26, .03, Math.sin(a) * .26], .03); } }
            if (p.hat === 'beanie') { const m = mt('cloth', hc); mesh(G_.hemi(), m, hg, [0, -.22, 0], [.47, .44, .47]); ring(mt('cloth', shade(hc, .25)), hg, [0, -.2, 0], .45, .065, [PI / 2, 0, 0]); ball(mt('cloth', shade(hc, .35)), hg, [0, .24, 0], .1); }
            if (p.hat === 'tophat') { const m = mt('cloth', hc); cyl(m, hg, [0, .2, 0], .22, .42); cyl(m, hg, [0, 0, 0], .36, .035); cyl(mt('cloth', '#20202a'), hg, [0, .06, 0], .225, .08); }
        }
        /* soft contact shadow under the feet (low tier has no shadow maps) */
        const sh = mesh(G_.circ(), MAT.get('blob') || (() => { const m = new T.MeshBasicMaterial({ map: ctex('blob', 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }); MAT.set('blob', m); return m; })(), fig, [0, .006, 0], [.5, .5, .5], [-PI / 2, 0, 0]);
        sh.castShadow = false; sh.receiveShadow = false; sh.userData.keep = 1;
        const ph = Math.random() * 10, rig = { fig, body, head, eyes, armL, armR, balloon, zz, tl, blinkT: 2 + Math.random() * 3, ph, open: ex !== 'sleeping' };
        return rig;
    }
    /* the animal's place: ground, backdrop, the extra thing, the counted things, the sky and the friend */
    function animalDiorama(p) {
        const d = diorama(p.place, p.place), H = d.hero, night = p.place === 'night';
        const th = TH[p.place][p.th];
        /* grass tufts on the park */
        if (p.place === 'park' || night) { const gm = mt('fur', night ? '#2f6a45' : '#5cb446'); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .55 + (i % 4) * .13; cone(gm, d.ped, [Math.cos(a) * r, TOPY + .04, Math.sin(a) * r * .9], .025, .09, [(i % 3 - 1) * .2, 0, (i % 2 - .5) * .3]); } }
        /* background thing */
        if (th === 'house') house3(H, [.6, TOPY, -.5], p.place === 'snow' ? '#f4e3c3' : '#f4e3c3', p.place === 'park' ? '#d94b3b' : p.place === 'snow' ? '#ffffff' : '#7b5ea7', night);
        if (th === 'house' && p.place === 'snow') ball(mt('std', '#ffffff'), H, [.6, TOPY + .45, -.5], [.24, .06, .26]);
        if (th === 'kite') { const k = grp(H, [-.6, 2.0, -.55], [0, 0, .2]); cone(mt('plastic', '#ef4444'), k, [0, .1, 0], .17, .2, [0, PI / 4, 0], 4).scale.set(.17, .14, .04); mesh(G_.cone(4), mt('plastic', '#ef4444'), k, [0, -.09, 0], [.17, .2, .04], [PI, PI / 4, 0]); tube(mt('std', '#6b5a4a'), H, [[-.6, 1.86, -.55], [-.42, 1.4, -.4], [-.3, .9, -.2], [-.32, .45, .05]], .005); d.kite = k; }
        if (th === 'swing') { const s = grp(H, [.6, TOPY, -.5]), wm = mt('plastic', '#8a5a36'); [-1, 1].forEach(q => { limb(wm, s, [q * .26, 0, -.12], [q * .2, .62, 0], .022); limb(wm, s, [q * .26, 0, .12], [q * .2, .62, 0], .022); }); limb(wm, s, [-.22, .62, 0], [.22, .62, 0], .022); const sw = grp(s, [0, .62, 0]); limb(mt('std', '#6b5a4a'), sw, [-.09, 0, 0], [-.09, -.42, 0], .006); limb(mt('std', '#6b5a4a'), sw, [.09, 0, 0], [.09, -.42, 0], .006); box(mt('plastic', '#ef4444'), sw, [0, -.43, 0], .24, .03, .1, null, .01); d.swing = sw; }
        if (th === 'castle') { const c = grp(H, [.58, TOPY, -.48]), sm = mt('std', '#e9c47e', { r: .9 }); box(sm, c, [0, .1, 0], .36, .2, .26, null, .02); [-1, 1].forEach(q => { cyl(sm, c, [q * .17, .16, 0], .07, .32, null, 12); for (let i = 0; i < 4; i++) box(sm, c, [q * .17 + Math.cos(i * PI / 2) * .05, .35, Math.sin(i * PI / 2) * .05], .035, .05, .035, null, .005); }); box(mt('std', '#b88a4a'), c, [0, .07, .13], .08, .12, .01, null, .02); limb(mt('std', '#555'), c, [.17, .36, 0], [.17, .5, 0], .006); box(mt('cloth', '#ef4444'), c, [.21, .47, 0], .08, .05, .005, null, .002); }
        if (th === 'boat') { const b = grp(H, [-.5, TOPY + .25, -.82]); box(mt('plastic', '#9a5b34'), b, [0, 0, 0], .36, .08, .14, null, .03); limb(mt('std', '#6b4226'), b, [0, 0, 0], [0, .34, 0], .008); const sl = mesh(G_.cone(3), mt('cloth', '#ffffff', { side: 1 }), b, [.07, .2, 0], [.12, .28, .01]); void sl; mesh(G_.cone(3), mt('cloth', '#f87171', { side: 1 }), b, [-.07, .18, 0], [.08, .22, .01]); d.boat = b; }
        if (th === 'crab') { const c = grp(H, [.76, TOPY, .05], [0, -.4, 0]), cm = mt('gloss', '#e5483a'); ball(cm, c, [0, .07, 0], [.12, .06, .09]); [-1, 1].forEach(q => { ball(cm, c, [q * .15, .1, .07], [.045, .035, .03]); limb(cm, c, [q * .1, .06, .04], [q * .14, .09, .07], .015); limb(cm, c, [q * .03, .1, .04], [q * .04, .16, .05], .008); ballL(mt('gloss', '#111'), c, [q * .04, .17, .05], .018); for (let i = 0; i < 3; i++) limb(cm, c, [q * .08, .05, -.03 + i * .03], [q * .17, .0, -.04 + i * .035], .01); }); d.crab = c; }
        if (th === 'snowman') snowman3(H, [.6, TOPY, -.5]);
        if (th === 'sled') { const s = grp(H, [.6, TOPY, -.4], [0, -.5, 0]), rm = mt('plastic', '#e53935'); box(rm, s, [0, .08, 0], .42, .04, .2, null, .015); [-1, 1].forEach(q => tube(mt('metal', '#9aa3b5'), s, [[-.22, .02, q * .08], [.2, .02, q * .08], [.26, .08, q * .08]], .012)); limb(mt('std', '#8a5a36'), s, [.2, .1, 0], [.3, .2, 0], .01); }
        if (th === 'owl') { tree3(H, [.62, TOPY, -.55], .95, true); const o = grp(H, [.5, TOPY + .5, -.42]), om = mt('fur', '#9b6b45'); ball(om, o, [0, 0, 0], [.1, .12, .09]); ball(om, o, [0, .13, 0], .08); [-1, 1].forEach(q => { ball(mt('cloth', '#fff4d6'), o, [q * .035, .14, .065], .03); ballL(mt('gloss', '#111'), o, [q * .035, .14, .09], .014); cone(om, o, [q * .05, .21, 0], .02, .05); }); cone(mt('plastic', '#ffb02e'), o, [0, .11, .08], .012, .03, [PI / 2 + .3, 0, 0]); d.owl = o; }
        if (th === 'lamp') { const l = grp(H, [.62, TOPY, -.5]); cyl(mt('metal', '#3a3f4f'), l, [0, .45, 0], .022, .9, null, 10); cyl(mt('metal', '#3a3f4f'), l, [0, .02, 0], .07, .04); box(mt('metal', '#3a3f4f'), l, [0, .97, 0], .14, .03, .14, null, .01); ball(mt('emis', '#ffe08a', { i: 3 }), l, [0, .9, 0], .07); }
        /* the counted things: flowers, shells, snowballs (on the ground) or big stars (in the sky) */
        const spots = [[-.45, .8], [.45, .8], [0, .98]];
        for (let i = 0; i < p.n; i++) {
            const [x, z] = spots[i];
            if (p.place === 'park') flower3(H, [x, TOPY, z], ['#ff6fae', '#ffd23f', '#b388ff'][i], 1.15);
            if (p.place === 'beach') { const s = grp(H, [x, TOPY + .01, z], [-.3, i, 0]); mesh(G_.hemi(), mt('plastic', ['#ffc6a8', '#ffe3c2', '#ffb3c6'][i]), s, [0, 0, 0], [.1, .06, .085]); for (let k = 0; k < 4; k++) limb(mt('plastic', '#e59a7a'), s, [0, .0, -.06], [(k - 1.5) * .045, .05, .05], .006); }
            if (p.place === 'snow') ball(mt('std', '#ffffff', { r: .5 }), H, [x, TOPY + .08, z], .09);
        }
        if (night) { const sp = [[-.62, 2.16], [-.12, 2.24], [.42, 2.18]]; for (let i = 0; i < p.n; i++) { const st = mesh(G_.star(), mt('emis', '#ffd84d', { i: 2.4 }), H, [sp[i][0], sp[i][1], -.7], [.1, .1, .06]); st.castShadow = false; } ball(mt('emis', '#fff4c2', { i: 1.6 }), H, [-.72, 1.75, -.66], .11).castShadow = false; }
        /* birds (bats at night) in the sky */
        const sk = night ? [[-.4, 1.9], [.12, 1.98], [.62, 1.86]] : [[.0, 2.12], [.38, 1.96], [.74, 2.16]];
        d.birds = [];
        for (let i = 0; i < p.sky; i++) { const b = bird3(H, [sk[i][0], sk[i][1], -.62], night ? '#2a2440' : '#334155', night); b.rotation.y = 0; b.scale.setScalar(.85); d.birds.push(b); }
        /* friend */
        if (p.friend === 'bird') { const b = bird3(H, [-.8, TOPY + .06, .28], '#4cc9f0'); b.rotation.y = -.4; b.scale.setScalar(1.2); d.friendB = b; }
        if (p.friend === 'butterfly') {
            const bf = grp(H, [-.62, 1.3, .35]), wm = mt('cloth', '#ff8ad8', { side: 1 }), wm2 = mt('cloth', '#ffc94d', { side: 1 });
            limb(mt('std', '#2a1d1a'), bf, [0, -.06, 0], [0, .06, 0], .012);
            const L = grp(bf), R = grp(bf);
            ballL(wm, L, [-.08, .04, 0], [.08, .07, .008]); ballL(wm2, L, [-.06, -.05, 0], [.05, .05, .008]);
            ballL(wm, R, [.08, .04, 0], [.08, .07, .008]); ballL(wm2, R, [.06, -.05, 0], [.05, .05, .008]);
            d.fly = { bf, L, R };
        }
        if (p.place === 'snow') snowfall(d, 46);
        d.rig = animal3(p, H);
        d.rig.fig.rotation.y = -.18;
        return d;
    }

    /* ===================== THE TOPIC SCENES (school, castle, bedroom, street, rocket) ===================== */
    const wallPt = (a, y, inset) => [Math.sin(a) * (BR - (inset || .05)), y, Math.cos(a) * (BR - (inset || .05))];
    function weatherFx(d, w) {
        const H = d.hero;
        if (w === 'sunny') { ball(mt('emis', '#ffd23f', { i: 2 }), H, [.7, 2.05, -.62], .15).castShadow = false; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; cone(mt('emis', '#ffd23f', { i: 1.6 }), H, [.7 + Math.cos(a) * .23, 2.05 + Math.sin(a) * .23, -.62], .025, .07, [0, 0, a - PI / 2]).castShadow = false; } }
        if (w === 'cloudy' || w === 'rain') { const cm = mt('std', w === 'rain' ? '#9aa6ba' : '#ffffff', { r: 1 }); [[-.5, 2.1, -.55, 1], [.45, 2.15, -.6, .9], [0, 1.95, -.72, .7]].forEach(([x, y, z, s]) => { const c = grp(H, [x, y, z]); c.scale.setScalar(s); ball(cm, c, [0, 0, 0], [.2, .13, .12]); ball(cm, c, [-.16, -.03, 0], .1); ball(cm, c, [.16, -.03, 0], .11); ball(cm, c, [.04, .08, 0], .12); }); }
        if (w === 'rain') rainfall(d);
    }
    function kid3(par, p, col, hair) {
        const k = grp(par, p), sk = mt('cloth', '#f1c49c');
        limb(mt('cloth', '#34364a'), k, [-.035, .0, 0], [-.035, .1, 0], .025); limb(mt('cloth', '#34364a'), k, [.035, .0, 0], [.035, .1, 0], .025);
        ball(mt('cloth', col), k, [0, .17, 0], [.07, .09, .06]);
        ball(sk, k, [0, .3, 0], .065); ball(mt('fur', hair), k, [0, .33, -.01], [.068, .05, .066]);
        ballL(mt('gloss', '#222'), k, [-.022, .3, .058], .009); ballL(mt('gloss', '#222'), k, [.022, .3, .058], .009);
        return k;
    }
    function wheel3(par, p, rimC, r, axisZ) {
        const w = grp(par, p, axisZ ? [PI / 2, 0, 0] : [0, 0, PI / 2]);
        cyl(mt('std', '#1d1f26', { r: .8 }), w, [0, 0, 0], r, r * .55, null, 20); cyl(mt('plastic', rimC), w, [0, 0, 0], r * .58, r * .6, null, 16);
        return w;
    }
    function school3(p) {
        const d = diorama('park', p.weather), H = d.hero, wc = COLX(p.wall), wm = mt('cloth', wc), F = p.floors, fh = .3;
        const b = grp(H, [0, TOPY, -.3]);
        box(wm, b, [0, F * fh / 2, 0], .96, F * fh, .5, null, .03);
        box(mt('plastic', '#f4f1ea'), b, [0, F * fh + .025, 0], 1.04, .05, .56, null, .02);
        for (let f = 0; f < F; f++) for (let i = 0; i < 4; i++) { if (f === 0 && (i === 1 || i === 2)) continue; box(mt('gloss', '#9fdcff'), b, [-.33 + i * .22, f * fh + .16, .252], .12, .13, .02, null, .015); box(mt('plastic', '#ffffff'), b, [-.33 + i * .22, f * fh + .085, .262], .15, .02, .03, null, .008); }
        box(mt('plastic', COLX(p.door)), b, [0, .12, .255], .2, .24, .03, null, .02); ballL(mt('metal', '#f5c542'), b, [.06, .12, .275], .015);
        const top = F * fh + .05;
        const gab = grp(b, [0, top, .1]); box(wm, gab, [0, .11, 0], .36, .22, .26, null, .03); mesh(G_.cone(4), mt('plastic', '#d94b3b'), gab, [0, .3, 0], [.28, .16, .2], [0, PI / 4, 0]);
        if (p.clock) { const c = grp(gab, [0, .12, .135]); cyl(mt('plastic', '#ffffff'), c, [0, 0, 0], .085, .02, [PI / 2, 0, 0]); ring(mt('metal', '#3a3f4f'), c, [0, 0, .012], .085, .012); box(mt('std', '#222'), c, [0, .025, .016], .01, .05, .005, null, 0); box(mt('std', '#222'), c, [.02, 0, .016], .04, .01, .005, null, 0); }
        if (p.bell) { const be = grp(b, [-.34, top, .05]); [-1, 1].forEach(s => limb(mt('plastic', '#ffffff'), be, [s * .08, 0, 0], [s * .08, .2, 0], .015)); box(mt('plastic', '#d94b3b'), be, [0, .22, 0], .22, .03, .1, null, .01); mesh(G_.frus(.45), mt('metal', '#f5c542'), be, [0, .1, 0], [.06, .1, .06]); ballL(mt('metal', '#c9a227'), be, [0, .04, 0], .02); }
        if (true) { const fg = grp(b, [.38, top, .05]); cyl(mt('metal', '#c9ced8'), fg, [0, .25, 0], .01, .5, null, 8); const fl = box(mt('cloth', COLX(p.flag)), fg, [.1, .43, 0], .19, .12, .012, null, .005); d.flag = fl; fl.userData.keep = 1; }
        const tp = [[-.78, -.3], [.8, -.32], [-.82, .2]];
        for (let i = 0; i < p.tree; i++) tree3(H, [tp[i][0], TOPY, tp[i][1]], .75);
        if (p.bus) { const bs = grp(H, [-.42, TOPY, .52], [0, -.25, 0]), ym = mt('plastic', '#ffc61a'); box(ym, bs, [0, .16, 0], .62, .22, .26, null, .06); for (let i = 0; i < 4; i++) box(mt('gloss', '#9fdcff'), bs, [-.2 + i * .13, .21, .132], .1, .08, .01, null, .01); box(mt('std', '#222'), bs, [0, .12, .133], .6, .02, .005, null, 0); [-.2, .2].forEach(x => [-1, 1].forEach(z => wheel3(bs, [x, .06, z * .12], '#c9ced8', .06, true))); }
        const kc = ['#ef4444', '#3b82f6', '#22c55e'], hc = ['#3a2418', '#f2c14e', '#111'];
        for (let i = 0; i < p.kids; i++) kid3(H, [.22 + i * .2, TOPY, .62 - (i % 2) * .1], kc[i], hc[i]);
        if (p.bike) { const bk = grp(H, [.32, TOPY, .1], [0, -.3, 0]), fm = mt('plastic', '#e53935'); [-1, 1].forEach(s => ring(mt('std', '#1d1f26'), bk, [s * .1, .07, 0], .065, .01)); limb(fm, bk, [-.1, .07, 0], [0, .16, 0], .01); limb(fm, bk, [0, .16, 0], [.1, .07, 0], .01); limb(fm, bk, [-.1, .07, 0], [.02, .07, 0], .01); limb(fm, bk, [.08, .2, 0], [.1, .07, 0], .01); box(mt('std', '#222'), bk, [0, .17, 0], .05, .015, .03, null, .005); }
        weatherFx(d, p.weather);
        d.main = b; return d;
    }
    function castle3(p) {
        const night = p.time === 'night', d = diorama(night ? 'night' : 'park', night ? 'night' : 'day'), H = d.hero, wm = mt('std', COLX(p.wallC), { r: .85 });
        box(mt('gloss', '#2f8fd8'), H, [0, TOPY + .008, .3], 1.9, .02, .3, null, .01);
        const c = grp(H, [0, TOPY, -.32]);
        box(wm, c, [0, .24, 0], 1.0, .48, .3, null, .02);
        for (let i = 0; i < 6; i++) box(wm, c, [-.42 + i * .168, .52, 0], .08, .08, .3, null, .01);
        const winM = night ? mt('emis', '#ffd75e', { i: 2 }) : mt('gloss', '#2a2f45');
        for (let i = 0; i < p.win; i++) { const x = p.win === 1 ? 0 : -.32 + i * (.64 / (p.win - 1)); if (Math.abs(x) < .1) continue; box(winM, c, [x, .32, .152], .08, .12, .01, null, .03); }
        if (p.win === 3 || p.win === 1) box(winM, c, [0, .4, .152], .08, .1, .01, null, .03);
        box(mt('std', '#3b2a1e'), c, [0, .11, .152], .2, .22, .01, null, .05);
        const wood = mt('plastic', '#8a5a36');
        if (p.bridge === 'down') box(wood, H, [0, TOPY + .02, .25], .2, .02, .4, null, .01);
        else { box(wood, c, [0, .16, .175], .22, .3, .03, null, .01); limb(mt('metal', '#555'), c, [-.1, .3, .17], [-.12, .45, .16], .005); limb(mt('metal', '#555'), c, [.1, .3, .17], [.12, .45, .16], .005); }
        const tx = p.towers === 2 ? [-.55, .55] : [-.55, 0, .55], rm = mt('plastic', COLX(p.roofC)), flm = mt('cloth', COLX(p.flag)); d.flags = [];
        tx.forEach((x, i) => {
            const mid = p.towers === 3 && i === 1, t = grp(c, [x, 0, mid ? -.08 : 0]), h = mid ? .95 : .78;
            cyl(wm, t, [0, h / 2, 0], .15, h, null, 20); cone(rm, t, [0, h + .14, 0], .19, .3); cyl(mt('metal', '#9aa3b5'), t, [0, h + .4, 0], .008, .2, null, 6);
            const fq = box(flm, t, [.07, h + .45, 0], .13, .08, .01, null, .004); fq.userData.keep = 1; d.flags.push(fq);
            box(winM, t, [0, h * .65, .148], .05, .09, .01, null, .02);
        });
        if (p.dragon) {
            const dg = grp(H, [-.45, 1.95, -.45]), gm = mt('fur', '#3fae4a'); ball(gm, dg, [0, 0, 0], [.2, .1, .1]); ball(gm, dg, [.22, .07, 0], [.09, .08, .07]); cone(mt('plastic', '#ffd23f'), dg, [.22, .15, 0], .02, .06); ballL(mt('gloss', '#111'), dg, [.27, .1, .05], .014);
            tube(gm, dg, [[-.18, 0, 0], [-.32, -.06, 0], [-.42, .02, 0]], .025);
            const wl = grp(dg, [0, .05, .05]), wr = grp(dg, [0, .05, -.05]); const wgm = mt('cloth', '#7ee081', { side: 1 });
            mesh(G_.cone(3), wgm, wl, [0, 0, .14], [.12, .2, .01], [PI / 2, 0, 0]); mesh(G_.cone(3), wgm, wr, [0, 0, -.14], [.12, .2, .01], [-PI / 2, 0, 0]);
            d.dragon = { dg, wl, wr };
        }
        if (p.knight) { const k = grp(H, [.62, TOPY, .62]), am = mt('metal', '#b9c0cc'); limb(am, k, [-.03, 0, 0], [-.03, .1, 0], .025); limb(am, k, [.03, 0, 0], [.03, .1, 0], .025); ball(am, k, [0, .18, 0], [.075, .09, .06]); ball(am, k, [0, .31, 0], .065); box(mt('gloss', '#222'), k, [0, .31, .055], .06, .015, .02, null, .005); cone(mt('cloth', '#e53935'), k, [0, .4, 0], .015, .08); limb(mt('metal', '#dfe3ea'), k, [.09, .12, .02], [.09, .42, .02], .008); box(mt('plastic', '#3b82f6'), k, [-.08, .18, .04], .04, .12, .1, null, .02); }
        if (p.boat) { const bt = grp(H, [-.55, TOPY + .03, .3]); box(mt('plastic', '#9a5b34'), bt, [0, .02, 0], .26, .06, .12, null, .025); limb(mt('std', '#6b4226'), bt, [0, .02, 0], [0, .24, 0], .006); mesh(G_.cone(3), mt('cloth', '#ffffff', { side: 1 }), bt, [.05, .15, 0], [.08, .18, .01]); }
        const sk = [[-.1, 2.18], [.3, 2.02], [.7, 2.2]];
        d.birds = []; for (let i = 0; i < p.birds; i++) { const b = bird3(H, [sk[i][0], sk[i][1], -.65], night ? '#2a2440' : '#334155', night); b.rotation.y = 0; b.scale.setScalar(.85); d.birds.push(b); }
        if (night) ball(mt('emis', '#fff4c2', { i: 1.6 }), H, [.75, 1.75, -.62], .1).castShadow = false;
        d.main = c; return d;
    }
    function room3(p) {
        const d = diorama('wood', 'room'), H = d.hero;
        /* window with the sun or the moon */
        const wa = PI, w = grp(H, wallPt(wa, 1.5, .07), [0, wa + PI, 0]);
        box(mt('plastic', '#ffffff'), w, [0, 0, 0], .56, .46, .04, null, .02);
        const sun = p.win === 'sun';
        const pane = mesh(G_.plane(), mt('basic', sun ? '#8fd3ff' : '#1a2460'), w, [0, 0, .022], [.48, .38, 1]); pane.castShadow = false;
        if (sun) ball(mt('emis', '#ffd23f', { i: 2 }), w, [.1, .06, .04], .07); else { ball(mt('emis', '#fff4c2', { i: 1.8 }), w, [-.08, .07, .04], .07); ball(mt('basic', '#1a2460'), w, [-.05, .09, .07], .065); }
        box(mt('plastic', '#ffffff'), w, [0, 0, .03], .02, .4, .02, null, .005); box(mt('plastic', '#ffffff'), w, [0, 0, .03], .5, .02, .02, null, .005);
        /* bed with pillow, maybe a cat, maybe slippers */
        const bed = grp(H, [-.36, TOPY, -.38], [0, .35, 0]), bm = mt('plastic', COLX(p.bed));
        box(bm, bed, [0, .12, 0], .52, .1, .8, null, .03); box(bm, bed, [0, .3, -.4], .54, .5, .06, null, .03);
        [-1, 1].forEach(s => [-1, 1].forEach(z => cyl(bm, bed, [s * .22, .04, z * .34], .025, .08, null, 8)));
        box(mt('cloth', '#ffffff'), bed, [0, .2, 0], .5, .08, .78, null, .03);
        box(mt('cloth', shade(COLX(p.bed), .25)), bed, [0, .24, .12], .52, .04, .5, null, .02);
        ball(mt('cloth', COLX(p.pillow)), bed, [0, .27, -.27], [.18, .06, .1]);
        if (p.cat) { const c = grp(bed, [.05, .3, .05]), cf = mt('fur', '#ef9f4c'); ball(cf, c, [0, 0, 0], [.13, .07, .1]); ball(cf, c, [.11, .03, .03], .065); cone(cf, c, [.1, .1, .05], .022, .05); cone(cf, c, [.14, .09, .01], .022, .05); tube(cf, c, [[-.1, 0, 0], [-.12, 0, .1], [-.02, 0, .13]], .02); ring(mt('std', '#2a1d1a'), c, [.15, .04, .08], .012, .004, [0, 0, PI], PI); }
        if (p.slip) [-1, 1].forEach(s => { const sl = grp(H, [-.26 + s * .07, TOPY, .1], [0, .35, 0]); ball(mt('cloth', '#ff9ec7'), sl, [0, .025, 0], [.035, .025, .07]); ballL(mt('cloth', '#ffffff'), sl, [0, .05, .02], .022); });
        /* little table with or without a lamp */
        const tb = grp(H, [.58, TOPY, -.42]), tw = mt('plastic', '#c08552');
        box(tw, tb, [0, .3, 0], .32, .04, .26, null, .015); [-1, 1].forEach(s => [-1, 1].forEach(z => cyl(tw, tb, [s * .13, .15, z * .1], .015, .3, null, 8)));
        if (p.lamp) { cyl(mt('metal', '#c9a227'), tb, [0, .34, 0], .05, .02); cyl(mt('metal', '#c9a227'), tb, [0, .43, 0], .01, .18, null, 8); mesh(G_.frus(.6), mt('emis', '#ffe7a8', { i: 1.4 }), tb, [0, .55, 0], [.11, .12, .11]); }
        /* rug, ball */
        cyl(mt('cloth', COLX(p.rug)), H, [.08, TOPY + .008, .42], .5, .012, null, 40).scale.set(.5, .012, .32);
        ring(mt('cloth', shade(COLX(p.rug), .4)), H, [.08, TOPY + .016, .42], .4, .012, [PI / 2, 0, 0]).scale.set(1, .64, 1);
        if (p.ball !== 'none') { const b = grp(H, [.5, TOPY + .09, .62]); ball(mt('plastic', COLX(p.ball)), b, [0, 0, 0], .09); ring(mt('plastic', '#ffffff'), b, [0, 0, 0], .09, .015, [0, 1, 0]); }
        /* picture on the wall */
        const pa = PI + .8, pg = grp(H, wallPt(pa, 1.45, .06), [0, pa + PI, 0]);
        box(mt('plastic', '#a0703e'), pg, [0, 0, 0], .34, .28, .03, null, .01);
        const pt = ctex('pic' + p.pic, 128, 104, (x, w, h) => {
            x.fillStyle = '#cfeaff'; x.fillRect(0, 0, w, h); x.fillStyle = '#8fd17a'; x.fillRect(0, h * .7, w, h * .3);
            if (p.pic === 'boat') { x.fillStyle = '#3d9be0'; x.fillRect(0, h * .62, w, h * .38); x.fillStyle = '#9a5b34'; x.beginPath(); x.moveTo(30, 66); x.lineTo(98, 66); x.lineTo(86, 80); x.lineTo(42, 80); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(64, 20); x.lineTo(64, 62); x.lineTo(92, 62); x.fill(); x.fillStyle = '#ef4444'; x.beginPath(); x.moveTo(62, 26); x.lineTo(62, 62); x.lineTo(40, 62); x.fill(); }
            if (p.pic === 'tree') { x.fillStyle = '#7a4e2c'; x.fillRect(58, 48, 12, 30); x.fillStyle = '#3f9a3a'; [[64, 36, 24], [46, 48, 16], [82, 48, 16]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }); }
            if (p.pic === 'house') { x.fillStyle = '#f4e3c3'; x.fillRect(36, 44, 56, 36); x.fillStyle = '#d94b3b'; x.beginPath(); x.moveTo(30, 46); x.lineTo(64, 18); x.lineTo(98, 46); x.fill(); x.fillStyle = '#8a5a36'; x.fillRect(56, 58, 16, 22); }
        });
        const pm = new T.MeshBasicMaterial({ map: pt, toneMapped: false }); pm.userData.own = 1;
        const pl = mesh(G_.plane(), pm, pg, [0, 0, .017], [.28, .22, 1]); pl.castShadow = false;
        /* clock on the wall and the shelf with books */
        if (p.clock) { const ca = PI - .78, cg2 = grp(H, wallPt(ca, 1.7, .06), [0, ca + PI, 0]); cyl(mt('plastic', '#ffffff'), cg2, [0, 0, 0], .1, .03, [PI / 2, 0, 0]); ring(mt('plastic', '#3b82f6'), cg2, [0, 0, .016], .1, .015); box(mt('std', '#222'), cg2, [0, .03, .02], .012, .06, .005, null, 0); box(mt('std', '#222'), cg2, [.025, 0, .02], .05, .012, .005, null, 0); }
        const sa = PI - .45, sg = grp(H, wallPt(sa, 1.12, .12), [0, sa + PI, 0]);
        box(mt('plastic', '#c08552'), sg, [0, 0, 0], .42, .03, .14, null, .01);
        const bcol = ['#ef4444', '#3b82f6', '#22c55e', '#facc15'];
        for (let i = 0; i < p.books; i++) box(mt('plastic', bcol[i]), sg, [-.14 + i * .09, .09, 0], .07, .16 - (i % 2) * .02, .11, [0, 0, i === p.books - 1 && p.books > 1 ? -.15 : 0], .01);
        d.main = bed; return d;
    }
    function street3(p) {
        const d = diorama('road', p.weather), H = d.hero;
        box(mt('std', '#d6d2c8', { r: .9 }), H, [0, TOPY + .02, -.62], 1.8, .04, .4, null, .01);
        for (let i = 0; i < 4; i++) box(mt('std', '#ffffff'), H, [-.72 + i * .48, TOPY + .004, .55], .26, .006, .05, null, 0);
        const hs = house3(H, [-.15, TOPY + .04, -.66], COLX(p.house), '#7a4a3a'); hs.scale.setScalar(1.5);
        /* traffic light */
        const tl = grp(H, [.74, TOPY + .04, -.5]); cyl(mt('metal', '#3a3f4f'), tl, [0, .45, 0], .02, .9, null, 8); box(mt('plastic', '#2a2d36'), tl, [0, .95, .03], .12, .28, .1, null, .03);
        const red = p.light === 'red';
        ball(red ? mt('emis', '#ff3b30', { i: 3 }) : mt('gloss', '#5a1d1d'), tl, [0, 1.03, .085], .04); ball(!red ? mt('emis', '#34e06b', { i: 3 }) : mt('gloss', '#1d4a2a'), tl, [0, .89, .085], .04);
        /* wire with birds */
        const wy = 1.95, wz = -.66; [-1, 1].forEach(s => cyl(mt('std', '#7a5a3a'), H, [s * .82, TOPY + (wy - TOPY + .1) / 2, wz + .1], .025, wy - TOPY + .1, null, 8));
        tube(mt('std', '#2a2a30'), H, [[-.82, wy, wz + .1], [0, wy - .08, wz + .1], [.82, wy, wz + .1]], .006);
        d.birds = []; [-.42, .02, .4].slice(0, p.birds).forEach((x, i) => { const b = bird3(H, [x, wy - .02 - (1 - Math.abs(x) / .82) * .06, wz + .1], '#334155'); b.rotation.y = -PI / 2 + (i % 2 ? .4 : -.4); d.birds.push(b); b.userData.sit = 1; });
        /* the car */
        const car = grp(H, [0, TOPY, .3], [0, -.5, 0]), cm = mt('plastic', COLX(p.car));
        box(cm, car, [0, .15, 0], .78, .18, .4, null, .07); box(cm, car, [-.04, .3, 0], .44, .16, .36, null, .06);
        [-1, 1].forEach(s => { box(mt('gloss', '#a9dcf5'), car, [-.04, .31, s * .182], .36, .1, .01, null, .02); });
        box(mt('gloss', '#a9dcf5'), car, [.18, .31, 0], .01, .1, .3, null, .02);
        [-.24, .24].forEach(x => [-1, 1].forEach(z => wheel3(car, [x, .08, z * .19], COLX(p.wheel), .085, true)));
        [-1, 1].forEach(z => ball(mt('emis', '#fff4c2', { i: 1.5 }), car, [.39, .17, z * .13], [.012, .03, .03]));
        const pl = textMesh(String(p.plate), { bg: '#ffffff', color: '#1d2233', size: 128, aspect: 2.2, radius: 14, weight: 900 }, car, [.395, .11, 0], .26, .12); pl.rotation.y = PI / 2;
        if (p.star) { const st = mesh(G_.star(), mt('plastic', '#ffffff'), car, [.06, .15, .203], [.06, .06, .03]); st.castShadow = false; }
        if (p.roof) { box(mt('cloth', '#8a5a36'), car, [-.12, .42, -.06], .16, .08, .12, null, .02); box(mt('cloth', '#3b82f6'), car, [.06, .42, .04], .14, .08, .12, null, .02); }
        if (p.dog) { const dg = grp(car, [-.12, .3, .19]), df = mt('fur', '#c8935c'); ball(df, dg, [0, 0, 0], .07); ball(mt('fur', '#f2dfc4'), dg, [0, -.02, .05], [.04, .03, .03]); ballL(mt('gloss', '#2b211c'), dg, [0, -.01, .08], .012); [-1, 1].forEach(s => { ballL(mt('gloss', '#111'), dg, [s * .025, .02, .06], .01); ball(mt('fur', '#8a5a33'), dg, [s * .065, 0, 0], [.02, .045, .015]); }); }
        /* cones */
        for (let i = 0; i < p.cones; i++) { const c = grp(H, [i ? .62 : -.6, TOPY, .78]); cone(mt('plastic', '#ff7a1a'), c, [0, .1, 0], .06, .2); cyl(mt('plastic', '#ffffff'), c, [0, .1, 0], .042, .03); box(mt('plastic', '#ff7a1a'), c, [0, .008, 0], .14, .016, .14, null, .005); }
        weatherFx(d, p.weather);
        d.main = car; return d;
    }
    function space3(p) {
        const d = diorama('moon', 'space'), H = d.hero;
        for (let i = 0; i < 5; i++) { const a = i * 1.7, r = .3 + (i % 3) * .25; ring(mt('std', '#4a4e68'), d.ped, [Math.cos(a) * r, TOPY + .005, Math.sin(a) * r * .8 + .2], .05 + (i % 2) * .03, .015, [PI / 2, 0, 0]); }
        const rk = grp(H, [0, .72, 0], [0, 0, -.12]), bc = COLX(p.body), bm = mt('plastic', bc);
        const lathe = cg('rocket', () => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, y = t * 1.05, r = t < .7 ? .2 + Math.sin(t / .7 * PI / 2) * .02 - (t < .08 ? (.08 - t) * 1.2 : 0) : .22 * Math.cos((t - .7) / .3 * PI / 2); pts.push(new T.Vector2(Math.max(.001, r), y)); } return new T.LatheGeometry(pts, 32); });
        mesh(lathe, bm, rk);
        mesh(G_.frus(.7), mt('metal', '#9aa3b5'), rk, [0, -.04, 0], [.15, .1, .15]);
        const fm = mt('plastic', COLX(p.fins));
        for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 6, f = grp(rk, [Math.sin(a) * .2, .12, Math.cos(a) * .2], [0, a, 0]); box(fm, f, [0, 0, .07], .03, .26, .16, [-.2, 0, 0], .015); }
        ballL(mt('plastic', COLX(p.fins)), rk, [0, 1.06, 0], .03);
        const wy = [.72, .52, .32];
        for (let i = 0; i < p.win; i++) { const y = wy[i]; cyl(mt('gloss', '#7fd4ff'), rk, [0, y, .2], .06, .03, [PI / 2, 0, 0]); ring(mt('metal', '#dfe3ea'), rk, [0, y, .215], .065, .014); }
        if (p.flag !== 'none') { box(mt('cloth', COLX(p.flag)), rk, [.16, .6, .13], .1, .07, .012, [0, .85, 0], .004); }
        if (p.fire) { const fl = grp(rk, [0, -.1, 0]); const f1 = cone(mt('emis', '#ff8a1f', { i: 3 }), fl, [0, -.14, 0], .11, .3, [PI, 0, 0]); const f2 = cone(mt('emis', '#ffe066', { i: 3 }), fl, [0, -.1, 0], .06, .2, [PI, 0, 0]); f1.castShadow = f2.castShadow = false; f1.userData.keep = f2.userData.keep = 1; d.fire = fl; }
        if (p.planet === 'ring') { const pl = grp(H, [-.58, 1.95, -.58]); ball(mt('plastic', '#a855f7'), pl, [0, 0, 0], .17); ring(mt('plastic', '#e9d5ff'), pl, [0, 0, 0], .27, .025, [PI / 2 - .4, 0, .3]).scale.set(1, 1, .3); }
        else { const mo = grp(H, [-.58, 1.95, -.58]); ball(mt('std', '#b8bcc8', { r: .95 }), mo, [0, 0, 0], .21); [[.06, .07], [-.08, -.02], [.02, -.1]].forEach(([x, y]) => ball(mt('std', '#9097a6'), mo, [x, y, .17], [.045, .045, .02])); }
        if (p.astro) { const a = grp(H, [.62, 1.2, .25], [0, -.4, .3]), sw = mt('cloth', '#f4f6fb'); ball(sw, a, [0, 0, 0], [.09, .11, .08]); ball(sw, a, [0, .15, 0], .085); ball(mt('gloss', '#f5b942'), a, [0, .15, .04], [.06, .05, .05]); limb(sw, a, [-.09, .04, 0], [-.17, .12, 0], .03); limb(sw, a, [.09, .04, 0], [.16, -.04, 0], .03); limb(sw, a, [-.04, -.1, 0], [-.06, -.22, 0], .032); limb(sw, a, [.04, -.1, 0], [.06, -.22, 0], .032); box(mt('cloth', '#c9ced8'), a, [0, .01, -.09], .12, .14, .06, null, .02); d.astro = a; }
        if (p.alien) { const u = grp(H, [.55, 2.05, -.5]); ball(mt('metal', '#c9ced8'), u, [0, 0, 0], [.22, .05, .22]); ring(mt('emis', '#7dffc9', { i: 2 }), u, [0, 0, 0], .2, .012, [PI / 2, 0, 0]); ball(mt('fur', '#7ed957'), u, [0, .07, 0], .06); ballL(mt('gloss', '#111'), u, [-.02, .08, .05], .012); ballL(mt('gloss', '#111'), u, [.02, .08, .05], .012); mesh(G_.hemi(), mt('glass', '#cfefff'), u, [0, .03, 0], .1); const arm = grp(u, [.05, .07, 0]); limb(mt('fur', '#7ed957'), arm, [0, 0, 0], [.08, .08, 0], .012); d.ufo = { u, arm }; }
        const sp = [[-.12, 2.28], [.22, 2.3], [-.86, 1.45], [.86, 1.7], [-.84, .9]];
        for (let i = 0; i < p.stars; i++) { const st = mesh(G_.star(), mt('emis', '#ffd84d', { i: 2.4 }), H, [sp[i][0], sp[i][1], -.68 + (i > 1 ? .15 : 0)], [.1, .1, .06], [0, i > 1 ? (sp[i][0] > 0 ? -.6 : .6) : 0, 0]); st.castShadow = false; }
        if (p.comet) { const c = grp(H, [-.22, 1.62, -.78], [0, 0, .5]); ball(mt('emis', '#bfe9ff', { i: 3 }), c, [0, 0, 0], .05).castShadow = false; const tl = cone(mt('emis', '#7cc8ff', { i: 1.5 }), c, [-.2, 0, 0], .045, .4, [0, 0, PI / 2]); tl.castShadow = false; }
        if (p.sat) { const s = grp(H, [-.62, 1.0, .3], [.3, .5, .2]); box(mt('metal', '#f5c542'), s, [0, 0, 0], .1, .1, .1, null, .015); [-1, 1].forEach(q => box(mt('gloss', '#2f5bd8'), s, [q * .15, 0, 0], .16, .07, .01, null, .005)); limb(mt('metal', '#c9ced8'), s, [0, .05, 0], [0, .13, 0], .006); d.sat = s; }
        d.main = rk; return d;
    }
    const TOPB = { school: school3, castle: castle3, room: room3, street: street3, space: space3 };
    /* everything that moves on its own is a joint for bake(); the rest is merged */
    function markAnim(d) {
        const r = d.rig; if (r) A_(r.fig, r.body, r.head, r.eyes, r.armL, r.armR, r.balloon, r.zz);
        if (d.fly) A_(d.fly.bf, d.fly.L, d.fly.R);
        (d.birds || []).forEach(b => A_(b));
        A_(d.friendB, d.kite, d.swing, d.boat, d.crab, d.owl, d.flag, d.fire, d.astro, d.sat, d.main);
        (d.flags || []).forEach(f => A_(f));
        if (d.dragon) A_(d.dragon.wl, d.dragon.wr, d.dragon.dg);
        if (d.ufo) A_(d.ufo.arm, d.ufo.u);
    }
    function buildPic(p) {
        const d = p.tp ? TOPB[p.tp](p) : animalDiorama(p); d.p = p; if (!p._still) markAnim(d); else if (d.rig) A_(d.rig.balloon);
        d.ped.traverse(c => { if (c.isMesh && c.material === woodM() && TIER !== 'low') c.castShadow = true; });
        if (TIER === 'high' && d.rig) SHAD(d.rig.fig);
        bake(d.ped); bake(d.hero); return d;
    }

    /* ===================== PIP THE PENGUIN (narrator; the beak moves while he talks) ===================== */
    function penguin3() {
        const root = new T.Group(), g = grp(root), navy = mt('fur', '#26344f'), wh = mt('fur', '#fbfbf7'), or = mt('plastic', '#ff9f1c');
        /* the cloud he stands on */
        const cl = grp(root, [0, -.02, 0]), cm = mt('std', '#ffffff', { r: 1 });
        [[0, 0, 0, .42], [-.38, -.04, .05, .3], [.4, -.03, .02, .32], [-.15, -.06, .3, .28], [.2, -.06, .28, .27], [.05, -.05, -.25, .3]].forEach(([x, y, z, r]) => ball(cm, cl, [x, y, z], [r * 1.2, r * .55, r]));
        const body = grp(g, [0, .2, 0]);
        ball(navy, body, [0, .5, 0], [.46, .56, .42]); ball(wh, body, [0, .46, .14], [.36, .45, .32]);
        [-1, 1].forEach(s => ball(or, body, [s * .17, .02, .14], [.13, .05, .19]));
        const scarf = mt('cloth', '#ef4444'); ring(scarf, body, [0, .92, .02], .3, .07, [PI / 2 - .1, 0, 0]); box(scarf, body, [-.16, .76, .3], .11, .24, .05, [-.2, 0, -.15], .03);
        const head = grp(body, [0, 1.14, 0]);
        ball(navy, head, [0, 0, 0], [.4, .37, .38]);
        [-1, 1].forEach(s => ball(wh, head, [s * .12, -.03, .2], [.19, .21, .18]));
        const eyes = grp(head, [0, .03, .34]);
        [-1, 1].forEach(s => { const e = grp(eyes, [s * .12, 0, 0]); ball(mt('gloss', '#14110f'), e, [0, 0, 0], [.065, .08, .04]); ballL(mt('basic', '#ffffff'), e, [.022, .03, .03], .02); ballL(mt('basic', '#ffffff'), e, [-.015, -.025, .03], .009); });
        cone(or, head, [0, -.08, .42], .075, .16, [PI / 2, 0, 0]);
        const jaw = grp(head, [0, -.11, .36]); cone(mt('plastic', '#f08a0c'), jaw, [0, -.01, .05], .055, .11, [PI / 2, 0, 0]);
        [-1, 1].forEach(s => { const b = ballL(mt('soft', '#ff7f9e', { op: .5 }), head, [s * .24, -.1, .26], [.06, .035, .02], [0, s * .7, 0]); b.userData.keep = 1; b.castShadow = false; });
        const fl = [-1, 1].map(s => { const f = grp(body, [s * .44, .72, 0]); ball(navy, f, [s * .06, -.26, 0], [.09, .3, .17], [0, 0, s * .15]); return f; });
        A_(g, body, head, eyes, jaw, fl[0], fl[1]); if (TIER !== 'low') SHAD(g); bake(root);
        const P = { root, g, body, head, jaw, fl, eyes, mood: 'idle', until: 0, talk: false, t: 0, hop: 0, blink: 2,
            set(m, ms) { P.mood = m; P.until = ms ? P.t + ms / 1000 : 0; if (m === 'happy' || m === 'dance') P.hop = 0; } };
        P.update = (dt) => {
            P.t += dt; const t = P.t, R = REDUCED ? .2 : 1;
            if (P.until && t > P.until) { P.mood = 'idle'; P.until = 0; }
            const m = P.mood;
            let y = Math.sin(t * 2) * .02 * R, ry = Math.sin(t * .5) * .15 * R, hx = 0, hz = Math.sin(t * .7) * .05 * R, fL = .15, fR = .15, sq = 1 + Math.sin(t * 2.2) * .012 * R;
            if (m === 'wave') { fR = 2.5 + Math.sin(t * 12) * .35 * R; hz = .12; }
            if (m === 'think') { hz = .22; hx = -.08; fL = 1.4; ry = .2; }
            if (m === 'sad') { hx = .32; fL = .02; fR = .02; y -= .03; }
            if (m === 'happy' || m === 'dance') { const k = Math.abs(Math.sin(t * (m === 'dance' ? 7 : 9))); y += k * .22 * R; sq = 1 - (1 - k) * .1 * R + k * .04; fL = 1.3 + Math.sin(t * 14) * .5 * R; fR = 1.3 - Math.sin(t * 14) * .5 * R; if (m === 'dance') ry = Math.sin(t * 3.5) * .8 * R; }
            if (P.talk) { hx += Math.sin(t * 5.3) * .05 * R; fL = Math.max(fL, .4 + Math.sin(t * 4) * .25 * R); }
            g.position.y = y; g.rotation.y = ry; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
            head.rotation.x += (hx - head.rotation.x) * Math.min(1, dt * 8); head.rotation.z += (hz - head.rotation.z) * Math.min(1, dt * 8);
            fl[0].rotation.z += (-fL - fl[0].rotation.z) * Math.min(1, dt * 10); fl[1].rotation.z += (fR - fl[1].rotation.z) * Math.min(1, dt * 10);
            const j = P.talk ? (.15 + .85 * Math.abs(Math.sin(t * 13.5))) * (.6 + .4 * Math.sin(t * 3.1)) * .55 : 0;
            jaw.rotation.x += (j - jaw.rotation.x) * Math.min(1, dt * 25);
            P.blink -= dt; const bl = P.blink < .12 ? Math.max(.1, Math.abs(P.blink - .06) / .06) : 1; if (P.blink < 0) P.blink = 2 + Math.random() * 3; eyes.scale.y = bl;
        };
        return P;
    }

    /* ===================== THE MEADOW (sky, sun, clouds, hills, grass and flowers in the wind) ===================== */
    const WT = { value: 0 };
    function windify(m) {
        m.onBeforeCompile = (sh) => {
            sh.uniforms.uT = WT;
            sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .45;\nfloat k = position.y * position.y;\ntransformed.x += (sin(uT * 1.7 + ph) * .55 + sin(uT * 3.1 + ph * 1.7) * .2) * .35 * k;\ntransformed.z += cos(uT * 1.3 + ph) * .15 * k;\n#endif');
        };
        m.customProgramCacheKey = () => 'wind1'; return m;
    }
    /* a grass tuft: three curved tapered blades crossed at 60 degrees, dark at the root and light at the tip */
    function tuftGeo(lo) {
        const P = [], C = [], I = [], cr = new T.Color('#3f8a2e'), ct = new T.Color('#a6e070'), seg = lo ? 1 : 2;
        for (let b = 0; b < 3; b++) {
            const a = b * PI / 3 + .3, ca = Math.cos(a), sa = Math.sin(a), h = .34 + b * .07, lean = .06 + b * .03, base = P.length / 3;
            for (let j = 0; j <= seg; j++) {
                const v = j / seg, w = .035 * (1 - v * .92), y = h * v, off = lean * v * v;
                P.push(-w * ca + off * sa, y, -w * sa - off * ca, w * ca + off * sa, y, w * sa - off * ca);
                const c = cr.clone().lerp(ct, v); C.push(c.r, c.g, c.b, c.r, c.g, c.b);
            }
            for (let j = 0; j < seg; j++) { const k = base + j * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
        const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * .3, 1, n.getZ(i) * .3); n.needsUpdate = true; g.normalizeNormals && g.normalizeNormals();
        g.userData.own = 1; return g;
    }
    function world(st) {
        const S = st.scene, lo = TIER === 'low', hi = TIER === 'high';
        /* sky dome: vertex-colour gradient on a basic material, so it is colour-managed the same with or without the post pipeline */
        { const sg = new T.SphereGeometry(170, 24, 16), n = sg.attributes.position.count, ca = new Float32Array(n * 3), top = new T.Color('#3d97e6'), mid = new T.Color('#8cc8f2'), hor = new T.Color('#fdf0d6'), c = new T.Color();
          for (let i = 0; i < n; i++) { const y = sg.attributes.position.getY(i) / 170; if (y > .12) c.copy(mid).lerp(top, Math.min(1, Math.pow((y - .12) / .7, .7))); else c.copy(hor).lerp(mid, Math.max(0, (y + .05) / .17)); ca.set([c.r, c.g, c.b], i * 3); }
          sg.setAttribute('color', new T.BufferAttribute(ca, 3)); sg.userData.own = 1;
          const sky = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -10; S.add(sky); S.background = new T.Color('#8cc8f2'); }
        S.fog = new T.Fog('#d6eaf5', 48, 150);
        const L = G3.H.studio(st, { sky: '#cfe9ff', ground: '#5d8a3a', hemi: .8, key: '#fff1d6', keyI: 2.2, rim: '#ffffff', rimI: .5, shadowSize: 12 });
        L.key.position.set(5, 9, 7); L.rim.position.set(-8, 6, -14);
        const kt = new T.Object3D(); kt.position.set(0, 0, -4); S.add(kt); L.key.target = kt;
        /* ground: real grass texture where we have it */
        const gm = new T.MeshStandardMaterial({ color: '#b5e08f', map: noiseTex('meadow', '#7fc85f', ['#69b44e', '#93d872', '#5ea846', '#a5e08a'], [70, 70]), roughness: 1 });
        if (PBRM.grass) { gm.map = PBRM.grass.map; gm.color.set('#d2f0a8'); if (!lo && PBRM.grass.normalMap) { gm.normalMap = PBRM.grass.normalMap; gm.normalScale.set(.6, .6); } }
        const ground = new T.Mesh(new T.CircleGeometry(160, 48), gm); ground.rotation.x = -PI / 2; ground.receiveShadow = !lo; S.add(ground);
        /* rolling hills (one draw) */
        const hills = grp(S);
        [[-60, -95, 42, '#7cc35e'], [-10, -110, 55, '#6db552'], [50, -100, 46, '#86cc66'], [95, -80, 40, '#79c05c'], [-100, -70, 38, '#82c862'], [20, -70, 26, '#8fd36f'], [-38, -62, 22, '#93d673']].forEach(([x, z, r, c]) => ballL(mt('std', c, { r: 1 }), hills, [x, -r * .62, z], [r, r * .95, r * .7]));
        bake(hills);
        /* trees: one tree baked, then instanced (2 draws for all of them) */
        const tg = grp(null); { const fm = mt('fur', '#4fae52'), ico = cg('ico1t', () => new T.IcosahedronGeometry(1, 1)); cyl(mt('std', '#7a4e2c'), tg, [0, .3, 0], .05, .6, null, 8); [[0, .72, 0, .26], [-.16, .58, .05, .17], [.17, .6, -.02, .18]].forEach(([x, y, z, r]) => mesh(ico, fm, tg, [x, y, z], r)); } bake(tg); const tm = new T.Matrix4(), tq = new T.Quaternion(), tv = new T.Vector3(), ts = new T.Vector3(), TN = 16;
        tg.children.filter(o => o.isMesh).forEach(o => {
            const im = new T.InstancedMesh(o.geometry, o.material, TN);
            for (let i = 0; i < TN; i++) { const x = -48 + i * 6.4 + Math.sin(i * 7) * 2, z = -34 - (i % 4) * 5, sc = 2.6 + (i % 3) * .6; tq.setFromAxisAngle(tv.set(0, 1, 0), i); im.setMatrixAt(i, tm.compose(tv.set(x, 0, z), tq, ts.set(sc, sc, sc))); }
            S.add(im);
        });
        /* grass tufts that sway; WORLD.clear(zones) keeps them out of the pedestals */
        const N = lo ? 260 : hi ? 1100 : 600;
        const bm = windify(new T.MeshStandardMaterial({ color: '#ffffff', roughness: .85, vertexColors: true, side: T.DoubleSide }));
        const blades = new T.InstancedMesh(tuftGeo(lo), bm, N), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sv = new T.Vector3(), pv = new T.Vector3(), cc = new T.Color();
        const base = [];
        for (let i = 0; i < N; i++) {
            const z = 4 - Math.pow(Math.random(), .75) * 30, x = (Math.random() * 2 - 1) * (8 + (7 - z) * .55);
            e.set((Math.random() - .5) * .3, Math.random() * PI, (Math.random() - .5) * .3); q.setFromEuler(e); const s = (.5 + Math.random() * .55) * (z > -2 ? .8 : 1);
            base.push(m4.compose(pv.set(x, 0, z), q, sv.set(s, s * (.75 + Math.random() * .6), s)).clone()); blades.setMatrixAt(i, m4); blades.setColorAt(i, cc.setHSL(.27 + Math.random() * .05, .5, .42 + Math.random() * .14).multiplyScalar(2.1));
        }
        blades.receiveShadow = !lo; blades.frustumCulled = false; S.add(blades);
        /* flowers: a stem and a flat five-petal head */
        const FN = lo ? 70 : hi ? 260 : 150;
        const sg = new T.CylinderGeometry(.012, .016, .34, 4, 1, true); sg.translate(0, .17, 0); sg.userData.own = 1;
        const hg = new T.ConeGeometry(.08, .035, 5, 1); hg.translate(0, .35, 0); hg.userData.own = 1;
        const stems = new T.InstancedMesh(sg, windify(new T.MeshStandardMaterial({ color: '#3f9a3a', roughness: .8 })), FN);
        const heads = new T.InstancedMesh(hg, windify(new T.MeshStandardMaterial({ color: '#ffffff', roughness: .6 })), FN);
        const fc = ['#ff6fae', '#ffd23f', '#ffffff', '#b388ff', '#ff8a5c', '#7cc8ff'].map(c => new T.Color(c)), fbase = [];
        for (let i = 0; i < FN; i++) {
            const z = 3 - Math.pow(Math.random(), .9) * 27, x = (Math.random() * 2 - 1) * (8 + (6 - z) * .6), s = .8 + Math.random() * .8;
            fbase.push(m4.compose(pv.set(x, 0, z), q.identity(), sv.set(s, s, s)).clone()); stems.setMatrixAt(i, m4); heads.setMatrixAt(i, m4); heads.setColorAt(i, fc[i % fc.length]);
        }
        stems.frustumCulled = heads.frustumCulled = false; S.add(stems); S.add(heads);
        /* clouds: every puff of every cloud in one instanced mesh */
        const cm = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .35, roughness: 1, fog: false });
        const puffs = []; for (let i = 0; i < 8; i++) { const cx = -70 + i * 20 + Math.random() * 6, cy = 13 + (i % 3) * 4 + Math.random() * 2, cz = -60 - (i % 3) * 14, n = 5 + (i % 3), v = .25 + Math.random() * .35; for (let k = 0; k < n; k++) puffs.push({ c: i, x: cx + (k - n / 2) * 2.4 + Math.random(), y: cy + Math.random() * 1.5 - Math.abs(k - n / 2) * .4, z: cz + Math.random() * 2, sx: 2.6 + Math.random() * 1.2, sy: 1.8 + Math.random() * .8, v }); }
        const clouds = new T.InstancedMesh(cg('ico1', () => new T.IcosahedronGeometry(1, hi ? 2 : 1)), cm, puffs.length); clouds.frustumCulled = false; S.add(clouds);
        const cloudPos = () => { puffs.forEach((p, i) => clouds.setMatrixAt(i, m4.compose(pv.set(p.x, p.y, p.z), q.identity(), sv.set(p.sx, p.sy, 2)))); clouds.instanceMatrix.needsUpdate = true; };
        cloudPos();
        /* the warm sun with a soft glow */
        const glow = ctex('sunglow', 128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,236,170,.95)'); g.addColorStop(.45, 'rgba(255,214,120,.28)'); g.addColorStop(1, 'rgba(255,200,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
        const sun = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
        sun.position.set(34, 30, -95); sun.scale.setScalar(36); S.add(sun);
        let ct = 0;
        return {
            L,
            /* zones: [{x, z, r}] in world units; tufts and flowers inside a zone are hidden */
            clear(zones) {
                const Z = new T.Matrix4().makeScale(0, 0, 0), p = new T.Vector3();
                const out = (mm) => { p.setFromMatrixPosition(mm); for (const z of zones) { const dx = p.x - z.x, dz = p.z - z.z; if (dx * dx + dz * dz < z.r * z.r) return true; } return false; };
                base.forEach((mm, i) => blades.setMatrixAt(i, out(mm) ? Z : mm)); blades.instanceMatrix.needsUpdate = true;
                fbase.forEach((mm, i) => { const o = out(mm); stems.setMatrixAt(i, o ? Z : mm); heads.setMatrixAt(i, o ? Z : mm); }); stems.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
            },
            update(dt, t) {
                WT.value = t;
                ct += dt; if (ct > .05) { const k = ct * (REDUCED ? .2 : 1); ct = 0; for (const p of puffs) { p.x += p.v * k; if (p.x > 95) p.x -= 190; } cloudPos(); }
                sun.material.rotation = t * .02;
            }
        };
    }

    /* ===================== LAYOUT: every diorama fits a slot on the screen, standing on the meadow ===================== */
    let RAYC = null, PLANE = null, VA = null, VB = null;
    function lazyMath() { if (RAYC) return; RAYC = new T.Raycaster(); PLANE = new T.Plane(new T.Vector3(0, 1, 0), 0); VA = new T.Vector3(); VB = new T.Vector3(); }
    function groundAt(sx, sy, out) {
        const w = STG.w, h = STG.h; RAYC.setFromCamera({ x: sx / w * 2 - 1, y: -(sy / h * 2 - 1) }, STG.camera);
        const hit = RAYC.ray.intersectPlane(PLANE, out);
        if (!hit || out.distanceTo(STG.camera.position) > 45) { RAYC.ray.at(15, out); return false; } return true;
    }
    const PROBE_D = [[-1.15, 0, 1.0], [1.15, 0, 1.0], [-1.15, .34, 0], [1.15, .34, 0], [-1.05, 2.42, -.35], [1.05, 2.42, -.35], [0, 2.47, -1], [0, 0, 1.15]];
    const PROBE_P = [[-.8, -.1, .1], [.8, -.1, .1], [0, 1.85, 0], [-.55, .9, .3], [.55, .9, .3], [0, -.15, .4]];
    function bbox(o, probe) {
        o.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const p of probe) { VA.set(p[0], p[1], p[2]).applyMatrix4(o.matrixWorld).project(STG.camera); const x = (VA.x + 1) / 2 * STG.w, y = (1 - VA.y) / 2 * STG.h; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    /* place object o (origin on its base) so its screen box fills rect; returns the screen box */
    function fit(o, rect, probe, fill) {
        lazyMath(); let tx = rect.x + rect.w / 2, ty = rect.y + rect.h * .8, s = 1, bb = null; const cam = STG.camera.position;
        const put = () => { groundAt(tx, ty, VB); o.position.copy(VB); o.rotation.y = Math.atan2(cam.x - VB.x, cam.z - VB.z); o.scale.setScalar(s); bb = bbox(o, probe); s = Math.max(.05, s * Math.min(rect.w / bb.w, rect.h / bb.h) * (fill || .97)); o.scale.setScalar(s); bb = bbox(o, probe); };
        for (let it = 0; it < 6; it++) { put(); tx += (rect.x + rect.w / 2) - (bb.x + bb.w / 2); ty += (rect.y + rect.h / 2) - (bb.y + bb.h / 2); }
        put();
        o.userData.s = s; return bb;
    }
    /* the best grid for n slots inside an area */
    function grid(n, A, land) {
        const AW = 1.0, AH = 1.12; let best = null;
        for (let c = 1; c <= n; c++) {
            const r = Math.ceil(n / c); if (c * r - n >= c) continue;
            const sw = A.w / c, sh = A.h / r, f = Math.min(sw / AW, sh / AH);
            const score = f * (land && r === 1 ? 1.22 : 1) * (r * c === n ? 1 : .96);
            if (!best || score > best.score) best = { c, r, sw, sh, score };
        }
        const out = []; const { c, r, sw, sh } = best, gap = Math.min(14, sw * .05);
        for (let i = 0; i < n; i++) {
            const row = Math.floor(i / c), inRow = row === r - 1 ? n - row * c : c, col = i - row * c, off = (c - inRow) * sw / 2;
            const arc = land && r === 1 && n > 2 ? Math.pow((col - (inRow - 1) / 2) / ((inRow - 1) / 2), 2) * sh * .06 : 0;
            out.push({ x: A.x + off + col * sw + gap / 2, y: A.y + row * sh + gap / 2 - arc, w: sw - gap, h: sh - gap });
        }
        return out;
    }

    /* ===================== HUD: warm storybook glass, big kid-friendly targets ===================== */
    const CSS = `
#g3-listen{font-family:Fredoka,ui-rounded,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#bfe3ff;color:#2b2350;--ink:#2b2350;--lc:#f59e0b;--paper:rgba(255,251,242,.86)}
#g3-listen .g3-stats b{color:#fff}
#g3-listen .gl-ui{position:absolute;inset:0;pointer-events:none}
#g3-listen .gl-ui>*{pointer-events:auto}
#g3-listen .g3-top{z-index:3}
#g3-listen .gl-ui>.g3-top{pointer-events:none}
#g3-listen .g3-ib{background:rgba(255,251,242,.78);color:var(--ink);border:1px solid rgba(255,255,255,.85);box-shadow:0 6px 18px rgba(40,30,80,.16),inset 0 1px 0 #fff;width:46px;height:46px}
#g3-listen .g3-pill{background:rgba(255,251,242,.8);color:var(--ink);border:1px solid rgba(255,255,255,.85);box-shadow:0 6px 18px rgba(40,30,80,.14),inset 0 1px 0 #fff;height:42px;font-size:16px}
#g3-listen .gl-star{color:#f59e0b;width:20px;height:20px}
#g3-listen .gl-combo{color:#e8590c}
#g3-listen .gl-scr{position:absolute;left:0;right:0;top:0;bottom:0;padding:calc(env(safe-area-inset-top,0px) + 64px) 12px 10px;display:flex;flex-direction:column;gap:10px;pointer-events:none;transition:opacity 260ms ease-out,transform 420ms cubic-bezier(.22,1,.36,1)}
#g3-listen .gl-scr>*{pointer-events:auto}
#g3-listen .gl-scr.off{opacity:0;transform:translateY(12px);pointer-events:none}
#g3-listen .gl-scr.off>*{pointer-events:none}
#g3-listen.land .gl-scr{padding-left:max(21vw,170px)}
#g3-listen .gl-card{background:var(--paper);border:1px solid rgba(255,255,255,.9);border-radius:26px;box-shadow:0 16px 40px rgba(50,40,90,.18),inset 0 1px 0 #fff;backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3)}
#g3-listen .gl-head{padding:14px 18px;text-align:left}
#g3-listen:not(.land) .gl-home .gl-head{margin-left:96px;padding:12px 14px}
#g3-listen h1{margin:0;font-size:clamp(26px,4.4vw,40px);font-weight:700;letter-spacing:-.3px;line-height:1.05;text-wrap:balance;color:var(--ink)}
#g3-listen h1 em{font-style:normal;color:#ff7a3d}
#g3-listen .gl-head p{margin:6px 0 0;font-size:16px;line-height:1.35;color:rgba(43,35,80,.72);text-wrap:pretty}
#g3-listen .gl-show{flex:1;min-height:120px;pointer-events:none!important}
#g3-listen .gl-levels{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#g3-listen .gl-lv{appearance:none;border:0;font:inherit;color:var(--ink);text-align:left;padding:14px 14px 12px;border-radius:24px;background:var(--paper);box-shadow:0 14px 30px rgba(50,40,90,.18),inset 0 1px 0 #fff,inset 0 -4px 0 color-mix(in srgb,var(--c) 35%,transparent);cursor:pointer;display:flex;flex-direction:column;gap:3px;min-height:112px;transition-property:transform,box-shadow;transition-duration:160ms;transition-timing-function:ease-out;position:relative;overflow:hidden;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
#g3-listen .gl-lv:active{transform:translateY(3px) scale(.96)}
#g3-listen .gl-lv:focus-visible,#g3-listen .gl-chip:focus-visible,#g3-listen .gl-listen:focus-visible,#g3-listen .gl-pick:focus-visible{outline:3px solid #3b82f6;outline-offset:3px}
#g3-listen .gl-lv .e{font-size:28px;line-height:1}
#g3-listen .gl-lv b{font-size:21px;font-weight:700}
#g3-listen .gl-lv small{font-size:13px;color:rgba(43,35,80,.66);line-height:1.2}
#g3-listen .gl-lv .s{margin-top:auto;display:inline-flex;align-items:center;gap:4px;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums}
#g3-listen .gl-lv .s svg{width:17px;height:17px;color:#f59e0b}
#g3-listen .gl-lv i.dot{position:absolute;right:12px;top:14px;display:grid;grid-template-columns:repeat(3,9px);gap:3px}
#g3-listen .gl-lv i.dot u{width:9px;height:9px;border-radius:3px;background:var(--c);opacity:.85}
#g3-listen .gl-album{padding:10px 12px;display:flex;align-items:center;gap:10px;min-height:66px}
#g3-listen .gl-album b{font-size:14px;white-space:nowrap}
#g3-listen .gl-album .row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
#g3-listen .gl-album img,#g3-listen .gl-stk{width:52px;height:52px;border-radius:50%;flex:none;background:#fff3da;outline:1px solid rgba(0,0,0,.08);outline-offset:-1px;box-shadow:0 3px 10px rgba(50,40,90,.16)}
#g3-listen .gl-album span{font-size:14px;color:rgba(43,35,80,.7)}
#g3-listen .gl-story{padding:10px 14px 12px;display:flex;flex-direction:column;gap:8px;max-height:46vh}
#g3-listen:not(.land) .gl-story{margin-left:92px;max-height:40vh}
#g3-listen.land .gl-story{max-width:880px;align-self:stretch}
#g3-listen .gl-dots{display:flex;align-items:center;gap:5px}
#g3-listen .gl-dots i{width:10px;height:10px;border-radius:50%;background:rgba(43,35,80,.14);transition:transform 300ms cubic-bezier(.34,1.56,.64,1),background-color 200ms}
#g3-listen .gl-dots i.ok{background:#f5b301}
#g3-listen .gl-dots i.now{background:var(--lc);transform:scale(1.35)}
#g3-listen .gl-dots span{margin-left:auto;font-size:13px;font-weight:600;color:rgba(43,35,80,.6);font-variant-numeric:tabular-nums}
#g3-listen .gl-sents{font-size:clamp(16px,2.1vw,21px);line-height:1.45;font-weight:500;overflow-y:auto;text-wrap:pretty;scrollbar-width:thin}
#g3-listen .gl-s{border-radius:8px;padding:0 2px;transition:background-color 200ms ease-out,color 200ms}
#g3-listen .gl-s.now{background:#ffe27a;color:#1d1640;box-shadow:0 0 0 2px #ffe27a}
#g3-listen .gl-tr{font-size:15px;line-height:1.4;color:rgba(43,35,80,.75);background:rgba(59,130,246,.08);border-radius:12px;padding:6px 10px}
#g3-listen .gl-tr i{font-style:normal;margin-right:6px}
#g3-listen .gl-ctl{display:flex;gap:8px;align-items:center}
#g3-listen .gl-listen{appearance:none;border:0;font:inherit;flex:1;min-width:0;min-height:58px;border-radius:20px;display:flex;align-items:center;gap:10px;padding:0 14px 0 8px;color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--lc) 82%,#fff),var(--lc));box-shadow:0 10px 24px color-mix(in srgb,var(--lc) 45%,transparent),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.14);cursor:pointer;transition-property:transform,box-shadow;transition-duration:150ms;transition-timing-function:ease-out}
#g3-listen .gl-listen:active{transform:translateY(2px) scale(.97)}
#g3-listen .gl-listen .ic{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.95);color:var(--lc)}
#g3-listen .gl-listen .ic svg{width:22px;height:22px}
#g3-listen .gl-listen .ic .pl{margin-left:3px}
#g3-listen .gl-listen b{font-size:19px;font-weight:700;white-space:nowrap}
#g3-listen .gl-wave{flex:1;display:flex;align-items:center;gap:2px;height:30px;min-width:30px;overflow:hidden}
#g3-listen .gl-wave i{flex:1;max-width:5px;height:var(--h);border-radius:3px;background:rgba(255,255,255,.45);transition:background-color 120ms}
#g3-listen .gl-wave i.on{background:#fff}
#g3-listen .gl-listen.play .gl-wave i.on:last-of-type{animation:glw .5s ease-in-out infinite alternate}
#g3-listen .gl-time{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;opacity:.95}
#g3-listen .gl-spin{width:22px;height:22px;border-radius:50%;border:3px solid color-mix(in srgb,var(--lc) 30%,transparent);border-top-color:var(--lc);animation:g3s .8s linear infinite}
#g3-listen .gl-chip{appearance:none;border:0;font:inherit;font-size:15px;font-weight:600;color:var(--ink);min-width:50px;min-height:50px;padding:0 12px;border-radius:16px;background:#fff;box-shadow:0 4px 12px rgba(50,40,90,.12),inset 0 0 0 1px rgba(43,35,80,.1);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;font-variant-numeric:tabular-nums;transition-property:transform,background-color,opacity;transition-duration:150ms;transition-timing-function:ease-out}
#g3-listen .gl-chip:active{transform:scale(.95)}
#g3-listen .gl-chip[aria-pressed=true]{background:#dbeafe;box-shadow:inset 0 0 0 2px #3b82f6}
#g3-listen .gl-chip:disabled{opacity:.45}
#g3-listen:not(.land) .gl-ctl{flex-wrap:wrap}
#g3-listen:not(.land) .gl-listen{flex:1 1 100%;min-height:54px}
#g3-listen:not(.land) .gl-chip{flex:1;min-height:46px;padding:0 8px;font-size:14px}
#g3-listen:not(.land) .gl-time{font-size:12px}
#g3-listen:not(.land) .gl-listen b{font-size:17px}
#g3-listen .gl-pa{flex:1;min-height:100px;pointer-events:none!important}
#g3-listen .gl-pick{position:absolute;appearance:none;border:0;background:transparent;border-radius:28px;cursor:pointer;padding:0;touch-action:manipulation}
#g3-listen .gl-pick .n{position:absolute;left:8px;top:8px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:15px;color:var(--ink);background:rgba(255,251,242,.92);box-shadow:0 3px 10px rgba(50,40,90,.18);transition:opacity 200ms,transform 300ms cubic-bezier(.34,1.56,.64,1)}
#g3-listen .gl-pick.ok .n{background:#22c55e;color:#fff;transform:scale(1.15)}
#g3-listen .gl-pick.no .n{background:#f87171;color:#fff}
#g3-listen .gl-pick:disabled{cursor:default}
#g3-listen .gl-res-stk{display:flex;justify-content:center;margin:-4px 0 12px}
#g3-listen .gl-res-stk img{width:120px;height:120px;border-radius:50%;box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 0 4px rgba(255,255,255,.85)}
#g3-listen .g3-float{color:#fff;text-shadow:0 3px 12px rgba(60,40,10,.45),0 0 2px rgba(0,0,0,.4);font-size:26px}
#g3-listen .g3-toast{background:rgba(255,251,242,.92);color:var(--ink);border-color:#fff}
@keyframes glw{from{transform:scaleY(.6)}to{transform:scaleY(1.1)}}
@media (prefers-reduced-motion:reduce){#g3-listen .gl-scr{transition:opacity 150ms}#g3-listen .gl-lv:active,#g3-listen .gl-listen:active,#g3-listen .gl-chip:active{transform:none}}
@media (max-height:560px){#g3-listen .gl-lv{min-height:90px;padding:10px 12px}#g3-listen .gl-album{min-height:56px;padding:6px 10px}#g3-listen .gl-album img{width:44px;height:44px}}
#g3-listen .g3-ib[aria-pressed=false]{color:rgba(43,35,80,.7)}
#g3-listen .gl-logo{display:flex;align-items:center;gap:12px}
#g3-listen .gl-logo h1{font-size:clamp(34px,6.4vw,58px);font-weight:700;color:#ffd166;background:linear-gradient(180deg,#fff3b0 0%,#ffc53d 55%,#ff9f1c 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:3px #4a3b5c;paint-order:stroke fill;filter:drop-shadow(0 4px 0 #4a3b5c));}
#g3-listen .gl-logo h1 em{-webkit-text-fill-color:#ff7a3d;color:#ff7a3d}
#g3-listen .gl-ear{flex:none;width:54px;height:54px;border-radius:18px;display:grid;place-items:center;background:#fff4de;box-shadow:inset 0 -3px 0 rgba(74,59,92,.18),0 6px 14px rgba(40,30,80,.14)}
#g3-listen .gl-ear svg{width:34px;height:34px;color:#4a3b5c}
#g3-listen .gl-ear .w{transform-origin:12px 12px;animation:glw2 1.6s ease-in-out 4}
#g3-listen .gl-ear .w2{animation-delay:.25s}
#g3-listen .gl-go{appearance:none;border:0;font:inherit;align-self:center;min-width:220px;min-height:68px;border-radius:24px;padding:0 34px;display:inline-flex;align-items:center;justify-content:center;gap:12px;font-size:24px;font-weight:700;color:#fff;cursor:pointer;background:linear-gradient(180deg,#ffb347,#ff8a1f);box-shadow:0 14px 30px rgba(255,138,31,.42),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -4px 0 rgba(150,60,0,.35);animation:glbr 1.8s ease-in-out 4;transition:transform 120ms;will-change:transform}
#g3-listen .gl-go svg{width:26px;height:26px}
#g3-listen .gl-go:active{transform:translateY(3px) scale(.96);animation:none}
#g3-listen .gl-go small{font-size:14px;font-weight:700;color:#fff;background:rgba(120,50,0,.28);padding:3px 8px;border-radius:9px}
#g3-listen .gl-lv{background:rgba(255,251,242,.93);border-top:5px solid var(--c)}
#g3-listen .gl-lv .s3{margin-top:auto;display:flex;align-items:center;gap:3px}
#g3-listen .gl-lv .s3 svg{width:20px;height:20px;color:#e3dccd}
#g3-listen .gl-lv .s3 svg.on{color:#ffc53d;filter:drop-shadow(0 1px 0 #b7791f)}
#g3-listen .gl-lv .s3 em{font-style:normal;margin-left:6px;font-size:13px;font-weight:600;color:rgba(43,35,80,.66);font-variant-numeric:tabular-nums}
#g3-listen .gl-shelf{padding:8px 12px;display:flex;align-items:center;gap:10px;min-height:66px}
#g3-listen .gl-shelf b{font-size:15px;white-space:nowrap}
#g3-listen .gl-shelf .row{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;flex:1}
#g3-listen .gl-shelf img,#g3-listen .gl-shelf .lk{width:50px;height:50px;border-radius:50%;flex:none}
#g3-listen .gl-shelf img{background:#fff3da;box-shadow:0 3px 10px rgba(50,40,90,.16),0 0 0 3px #fff}
#g3-listen .gl-shelf .lk{display:grid;place-items:center;background:rgba(74,59,92,.08);box-shadow:inset 0 0 0 2px rgba(74,59,92,.14)}
#g3-listen .gl-shelf .lk svg{width:20px;height:20px;color:rgba(74,59,92,.4)}
#g3-listen .gl-shelf span{font-size:13px;color:rgba(43,35,80,.7);white-space:nowrap}
#g3-listen .gl-story{transition:opacity 260ms ease-out,transform 360ms cubic-bezier(.22,1,.36,1)}
#g3-listen .gl-story.pre{opacity:0;transform:translateY(-10px)}
#g3-listen .gl-story.out{opacity:0;transform:translateY(-8px) scale(.98);transition-duration:180ms}
#g3-listen .gl-sents{mask-image:linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent 100%);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent 100%);padding:6px 0}
#g3-listen .gl-s{scroll-margin:10px}
#g3-listen .gl-s .kw{font-weight:600;box-shadow:inset 0 -.32em 0 color-mix(in srgb,var(--k) 38%,transparent);border-radius:3px}
#g3-listen .gl-s.now .kw{box-shadow:inset 0 -.5em 0 color-mix(in srgb,var(--k) 60%,transparent)}
#g3-listen .gl-s .kn{font-weight:700;color:#7a3dd6}
#g3-listen .gl-sents.veil .gl-s{filter:blur(6px);user-select:none}
#g3-listen .gl-sents.veil .gl-s.now{filter:blur(5px)}
#g3-listen .gl-sw{appearance:none;border:0;font:inherit;align-self:flex-start;margin-top:-4px;padding:6px 12px;min-height:40px;border-radius:12px;background:#fff;color:var(--ink);font-weight:600;font-size:14px;box-shadow:inset 0 0 0 1px rgba(43,35,80,.14);cursor:pointer}
#g3-listen .gl-ctl{display:grid;grid-template-columns:1fr repeat(4,auto);gap:8px}
#g3-listen:not(.land) .gl-ctl{grid-template-columns:repeat(4,1fr)}
#g3-listen:not(.land) .gl-listen{grid-column:1/-1;min-height:56px}
#g3-listen:not(.land) .gl-chip{min-width:0;min-height:46px;padding:0 6px;font-size:14px}
#g3-listen:not(.land) .gl-chip .t{font-size:13px}
#g3-listen:not(.land) .gl-chip[data-a=vtr]>span:first-child,#g3-listen:not(.land) .gl-chip[data-a=lf1]>span:first-child{display:none}
#g3-listen .gl-listen.pulse{animation:glpu .5s ease-in-out 2}
#g3-listen:not(.land) .gl-play .gl-story{margin-left:0;max-height:38vh}
#g3-listen:not(.land) .gl-title.inplay{visibility:hidden}
#g3-listen .gl-dots em{font-style:normal;font-weight:700;color:var(--lc);margin-left:auto;font-size:13px}
#g3-listen .gl-dots em+span{margin-left:6px}
#g3-listen .gl-pick .n{left:50%;top:auto;bottom:6px;transform:translateX(-50%);width:32px;height:32px;font-size:16px}
#g3-listen .gl-pick:hover:not(:disabled) .n,#g3-listen .gl-pick.hov .n{transform:translateX(-50%) scale(1.15);background:var(--lc);color:#fff}
#g3-listen .gl-pick.ok .n{background:#16a34a;color:#fff;transform:translateX(-50%) scale(1.25)}
#g3-listen .gl-pick.no .n{background:#e2483d;color:#fff;transform:translateX(-50%) scale(1.1)}
#g3-listen .gl-fly{position:absolute;left:0;top:0;z-index:6;width:30px;height:30px;margin:-15px 0 0 -15px;pointer-events:none;color:#ffc53d;filter:drop-shadow(0 2px 0 #b7791f) drop-shadow(0 4px 8px rgba(120,70,0,.35))}
#g3-listen .gl-fly svg{width:100%;height:100%}
#g3-listen .gl-starp.glow{box-shadow:0 0 0 3px #ffc53d,0 0 24px rgba(255,197,61,.7)}
#g3-listen .gl-res .g3-card{background:linear-gradient(180deg,rgba(255,251,242,.96),rgba(255,243,222,.96));color:var(--ink);border:1px solid #fff;box-shadow:0 24px 60px rgba(60,40,10,.3),inset 0 1px 0 #fff}
#g3-listen .gl-res .g3-card h2{color:transparent;background:linear-gradient(180deg,#ffb020,#f07c12);-webkit-background-clip:text;background-clip:text;-webkit-text-stroke:2px #4a3b5c;paint-order:stroke fill;font-size:clamp(28px,4vw,38px)}
#g3-listen .gl-res .g3-card p{color:rgba(43,35,80,.78)}
#g3-listen .gl-res .g3-stats div{background:#fff;box-shadow:inset 0 0 0 1px rgba(43,35,80,.1),0 4px 10px rgba(60,40,10,.08)}
#g3-listen .gl-res .g3-stats b{color:var(--ink)}
#g3-listen .gl-res .g3-stats span{color:rgba(43,35,80,.68)}
#g3-listen .gl-res .g3-btn.ghost{color:var(--ink);background:#fff;box-shadow:inset 0 0 0 1px rgba(43,35,80,.16)}
#g3-listen .gl-res.g3-sheet{background:rgba(255,236,200,.18);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}
#g3-listen .gl-res-stk img{box-shadow:0 10px 24px rgba(60,40,10,.25),0 0 0 4px #fff;animation:glflip .7s cubic-bezier(.34,1.56,.64,1) .2s both}
@keyframes glbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes glbr{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
@keyframes glw2{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes glpu{50%{transform:scale(1.04);box-shadow:0 0 0 6px color-mix(in srgb,var(--lc) 35%,transparent)}}
@keyframes glflip{from{transform:rotateY(90deg) scale(.6)}to{transform:none}}
@media (prefers-reduced-motion:reduce){#g3-listen .gl-logo h1,#g3-listen .gl-go,#g3-listen .gl-ear .w{animation:none}}
`;
    const ICON = {
        play: '<svg viewBox="0 0 24 24" class="pl" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
        pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.4" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.4" fill="currentColor"/></svg>',
        again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/></svg>',
        voice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
        voiceOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
        note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/></svg>',
        noteOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><path d="M3 3l18 18"/></svg>'
    };
    const $ = (s) => EL && EL.querySelector(s);
    const UI = {
        vm(st) {
            const b = $('.gl-listen'); if (!b) return;
            b.classList.toggle('play', st === 'play');
            const ic = b.querySelector('.ic'), lb = b.querySelector('b');
            ic.innerHTML = st === 'play' ? ICON.pause : st === 'load' ? '<i class="gl-spin"></i>' : st === 'end' ? ICON.again : ICON.play;
            lb.textContent = st === 'play' ? 'Pause' : st === 'load' ? 'Wait…' : (G && G.heard) || st === 'end' ? 'Listen again' : 'Listen';
            if (st === 'end' && G) { G.heard = 1; unveil(); }
            b.setAttribute('aria-label', st === 'play' ? 'Pause' : 'Listen to the story');
        },
        prog(p, t) {
            const w = $('.gl-wave'); if (w) { const k = w.children, n = k.length, c = Math.max(0, Math.min(n, Math.ceil(p * n))); if (w._c !== c) { w._c = c; for (let i = 0; i < n; i++) k[i].classList.toggle('on', i < c); } }
            const tt = $('.gl-time'); if (tt && tt.textContent !== t) tt.textContent = t;
        },
        hl(i) {
            const box = $('.gl-sents'); if (!box) return; if (box._i === i) return; box._i = i;
            const k = box.children; for (let j = 0; j < k.length; j++) k[j].classList.toggle('now', j === i);
            if (i >= 0 && k[i] && box.scrollHeight > box.clientHeight + 4) { const top = k[i].offsetTop - box.offsetTop - 8; box.scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' }); }
        },
        speed(v) { const b = $('[data-a="vspeed"]'); if (b) b.textContent = v + '×'; }
    };
    function unveil() { const v = $('.gl-sents.veil'); if (v) v.classList.remove('veil'); const b = $('.gl-sw'); if (b) b.remove(); }
    function talk(on) { if (PG) PG.talk = !!on; }

    /* ===================== GAME STATE ===================== */
    function ST_() { const u = U(); if (!u.lf || typeof u.lf !== 'object') u.lf = {}; const s = u.lf; s.lv = s.lv || {}; s.stk = Array.isArray(s.stk) ? s.stk : []; return s; }
    let EL = null, G = null, PG = null, WORLD = null, RET = null, OFF = [], SCR = 'home', LAND = false;
    const ROUNDS = 10, PRE = {};
    const VIS = { story: false, auto: null };
    let SL = [], QUEUE = [], SHOW = [], SNAPQ = [], SNAPS = new Map(), CLOCK = 0, FX = [];

    /* ---------- slots: a diorama with its motion state ---------- */
    function mkSlot(p, idx, rect, opt) {
        opt = opt || {};
        if (opt.still) p = Object.assign({}, p, { _still: 1 });
        const d = buildPic(p); STG.scene.add(d.g);
        const s = { tc: new T.Color(1, 1, 1), tv: 0, rc: new T.Color(RIMC.idle), rv: 0, rs: 'idle', d, p, idx, rect, en: G3.spring(REDUCED ? 1 : .55, { k: 240, c: 18 }), sq: G3.spring(1, { k: 380, c: 14 }), dim: G3.spring(1, { k: 190, c: 24 }),
            yo: G3.spring(0, { k: 200, c: 20 }), pop: G3.spring(0, { k: 190, c: 13 }), hov: G3.spring(0, { k: 420, c: 26 }), dy: REDUCED || opt.noDrop ? 0 : 1.7, dv: 0, shk: 0, fl: 0,
            hy: 0, vy: 0, air: false, mode: 'idle', mt: 0, ph: Math.random() * 9, dead: false, opt };
        s.en.to(1); refit(s, rect); d.g.scale.setScalar(0.0001);
        return s;
    }
    const _cf = { v: null };
    function refit(s, r) {
        s.rect = r; s.bb = fit(s.d.g, r, PROBE_D); s.s = s.d.g.userData.s; s.bp = s.d.g.position.clone(); s.br = s.d.g.rotation.y;
        const c = STG.camera.position, dx = c.x - s.bp.x, dz = c.z - s.bp.z, L = Math.hypot(dx, dz) || 1; s.cf = [dx / L, dz / L];
    }
    function dust(s) { if (REDUCED || !STG) return; const v = slotTop(s, .3); G3.fx.sparks(STG, v, 0xf3e6c4, 10); }
    function hop(s, big) { if (REDUCED) { s.sq.x = .96; return; } if (s.air) return; s.sq.v -= big ? 7 : 5; setTimeout(() => { if (s.dead) return; s.air = true; s.vy = big ? 3.4 : 2.6; }, 70); }
    function slotTick(s, dt, t) {
        const d = s.d, R = REDUCED ? .15 : 1;
        s.en.step(dt); s.dim.step(dt); s.sq.step(dt);
        s.yo.step(dt); s.pop.step(dt); s.hov.step(dt);
        const k = Math.max(0, s.en.x) * s.dim.x * (1 + .2 * s.pop.x + .06 * s.hov.x); d.g.scale.setScalar(Math.max(.0001, s.s * k));
        if (s.bp) {
            if (s.dy > 0 || s.dv) { s.dv -= 30 * dt; s.dy += s.dv * dt; if (s.dy <= 0) { s.dy = 0; if (s.dv < -2) { s.sq.v -= Math.min(5, -s.dv * .6); dust(s); } s.dv = 0; } }
            let sx = 0; if (s.shk > 0) { s.shk -= dt; sx = Math.sin((.3 - s.shk) * 63) * Math.max(0, s.shk) / .3 * .09 * s.s; }
            const S_ = s.s, f = s.pop.x * .65 * S_, cf = s.cf;
            d.g.position.set(s.bp.x + sx * cf[1] + f * cf[0], s.bp.y + (s.yo.x + s.dy + .12 * s.hov.x + .1 * s.pop.x) * S_, s.bp.z - sx * cf[0] + f * cf[1]);
            d.g.rotation.y = s.br + .26 * s.hov.x * (REDUCED ? 0 : 1);
        }
        { const tb = Math.max(.5, 1 - (1 - s.dim.x) * 2.8); let f = 0; if (s.fl > 0) { s.fl -= dt; f = Math.max(0, s.fl) / .45 * .55; }
          const key = Math.round(tb * 100) + Math.round(f * 100) * 1000; if (key !== s.tk) { s.tk = key; s.tc.setRGB(tb + (1 - tb) * f, tb * (1 - f) + .62 * f, tb * (1 - f) + .55 * f); s.tv++; } }
        if (s.air) { s.vy -= 20 * dt; s.hy += s.vy * dt; if (s.hy <= 0) { s.hy = 0; s.air = false; s.sq.v -= 4; } }
        s.mt += dt; const m = s.mode, rig = d.rig;
        if (m === 'dance' && s.mt > 2.4) s.mode = 'win';
        if (m === 'dance' && !s.air && s.mt < 2.2 && !REDUCED) { s.air = true; s.vy = 2.4; }
        const sq = s.sq.x; d.hero.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); d.hero.position.y = s.hy;
        const shake = m === 'no' && s.mt < 1 ? Math.sin(s.mt * 26) * Math.exp(-s.mt * 3.2) : 0;
        if (rig) {
            const ph = s.ph, br = 1 + Math.sin(t * 2.1 + ph) * .018 * R;
            rig.body.scale.set(1, br, 1);
            rig.head.rotation.z = Math.sin(t * .9 + ph) * .06 * R + (m === 'win' ? Math.sin(t * 3) * .1 * R : 0);
            rig.head.rotation.x = Math.sin(t * .7 + ph) * .04 * R + (m === 'no' ? .12 : 0);
            rig.head.rotation.y = shake * .5 * R + Math.sin(t * .5 + ph) * .08 * R;
            const dance = m === 'dance' || m === 'win', wv = dance ? Math.sin(t * 11) * R : 0;
            rig.armL.rotation.z = dance ? 2.2 + wv * .5 : Math.sin(t * 1.3 + ph) * .05 * R;
            rig.armR.rotation.z = dance && !rig.balloon && d.p.hold !== 'umbrella' ? -2.2 + wv * .5 : Math.sin(t * 1.1 + ph) * .04 * R;
            rig.fig.rotation.y = -.18 + (m === 'dance' ? Math.sin(s.mt * 6) * .7 * R : m === 'win' ? Math.sin(t * 2) * .25 * R : 0);
            rig.fig.rotation.z = m === 'no' ? -.08 : 0;
            if (rig.open) { rig.blinkT -= dt; const b = rig.blinkT < .12 ? Math.max(.08, Math.abs(rig.blinkT - .06) / .06) : 1; if (rig.blinkT < 0) rig.blinkT = 1.8 + Math.random() * 3.5; rig.eyes.scale.y = b; }
            if (rig.balloon) { rig.balloon.rotation.z = Math.sin(t * 1.3 + ph) * .08 * R; rig.balloon.position.y = 1.92 + Math.sin(t * 1.7 + ph) * .03 * R; }
            if (rig.zz) { rig.zz.position.y = .5 + Math.sin(t * 1.5) * .04 * R; rig.zz.material.opacity = .6 + Math.sin(t * 1.5) * .4; }
        } else {
            d.hero.rotation.z = shake * .07 * R;
            d.hero.rotation.y = m === 'dance' ? Math.sin(s.mt * 7) * .35 * R : m === 'win' ? Math.sin(t * 2) * .08 * R : 0;
        }
        if (d.fly) { const f = d.fly; f.bf.position.set(-.62 + Math.cos(t * 1.1 + s.ph) * .14 * R, 1.3 + Math.sin(t * 2.3) * .09 * R, .35 + Math.sin(t * 1.1 + s.ph) * .1 * R); const a = Math.sin(t * 22) * .9; f.L.rotation.y = a; f.R.rotation.y = -a; }
        if (d.birds) for (const b of d.birds) { if (b.userData.sit) b.position.y += Math.sin(t * 3 + b.position.x * 9) * .0004; else b.userData.flap(t * (REDUCED ? .2 : 1)); }
        if (d.friendB) d.friendB.rotation.y = -.4 + Math.sin(t * 1.5) * .3 * R;
        if (d.kite) d.kite.position.y = 2.0 + Math.sin(t * 1.4) * .05 * R;
        if (d.swing) d.swing.rotation.z = Math.sin(t * 1.6) * .25 * R;
        if (d.boat) d.boat.rotation.z = Math.sin(t * 1.5) * .06 * R;
        if (d.crab) d.crab.position.x = .76 + Math.sin(t * 1.2) * .05 * R;
        if (d.owl) d.owl.rotation.y = Math.sin(t * .8) * .4 * R;
        if (d.flag) d.flag.rotation.y = Math.sin(t * 4) * .25 * R;
        if (d.flags) d.flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 4 + i) * .25 * R; });
        if (d.dragon) { const a = Math.sin(t * 7) * .6 * R; d.dragon.wl.rotation.x = -a; d.dragon.wr.rotation.x = a; d.dragon.dg.position.y = 1.95 + Math.sin(t * 1.6) * .05 * R; }
        if (d.fire) d.fire.scale.y = 1 + Math.sin(t * 30) * .12 * R + Math.sin(t * 17) * .08 * R;
        if (d.ufo) { d.ufo.arm.rotation.z = Math.sin(t * 6) * .6 * R; d.ufo.u.position.y = 2.05 + Math.sin(t * 1.3) * .04 * R; }
        if (d.astro) d.astro.position.y = 1.2 + Math.sin(t * 1.1) * .06 * R;
        if (d.sat) d.sat.rotation.y += dt * .6 * R;
        if (d.main && d.p && d.p.tp === 'space') d.main.position.y = .72 + Math.sin(t * 1.4) * .04 * R;
        for (const f of d.upd) f(dt, t);
    }
    function killSlot(s, now) {
        s.dead = true; s.en.to(0);
        if (s.btn) { s.btn.remove(); s.btn = null; }
        const go = () => { s.gone = true; freeObj(s.d.g); };
        if (now || REDUCED) go(); else setTimeout(go, 380);
    }
    /* ---------- instancing: every (material, shape) that repeats across the board is drawn once ----------
       the dioramas keep their scene graph for motion; their meshes are hidden and copied into InstancedMeshes each frame */
    let INSTS = [];
    const _ic = { c: null, z: null };
    function mkInst(slots) {
        if (!slots.length) return null;
        const map = new Map(), I = { slots, ims: [] };
        slots.forEach(s => { s.d.g.updateMatrixWorld(true); s.d.g.traverse(o => {
            if (!o.isMesh || o.isInstancedMesh || o.material.transparent || !o.visible || o.userData.noInst) return;
            const k = o.material.uuid + '|' + geoHash(o.geometry) + '|' + (o.castShadow ? 1 : 0);
            let b = map.get(k); if (!b) map.set(k, b = []); b.push({ o, s });
        }); });
        if (!_ic.c) { _ic.c = new T.Color(); _ic.z = new T.Matrix4().makeScale(0, 0, 0); }
        for (const list of map.values()) {
            const f = list[0].o, im = new T.InstancedMesh(f.geometry, f.material, list.length);
            im.castShadow = f.castShadow; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage);
            im.userData = { list, rim: !!f.userData.rim, cv: new Float32Array(list.length).fill(-1) };
            for (let i = 0; i < list.length; i++) { im.setColorAt(i, _ic.c.set(1, 1, 1)); list[i].o.visible = false; }
            STG.scene.add(im); I.ims.push(im);
        }
        INSTS.push(I); syncInst(I); return I;
    }
    function dropInst(I) { I.ims.forEach(im => { STG.scene.remove(im); im.dispose(); }); I.ims = []; INSTS = INSTS.filter(x => x !== I); }
    function syncInst(I) {
        let alive = 0; for (const s of I.slots) if (!s.gone) { alive++; s.d.g.updateMatrixWorld(true); }
        if (!alive) return dropInst(I);
        for (const im of I.ims) {
            const L = im.userData.list, cv = im.userData.cv, rim = im.userData.rim; let cc = false;
            for (let i = 0; i < L.length; i++) {
                const e = L[i], s = e.s; im.setMatrixAt(i, s.gone ? _ic.z : e.o.matrixWorld);
                const v = rim ? s.rv : s.tv; if (cv[i] !== v) { cv[i] = v; im.setColorAt(i, rim ? s.rc : s.tc); cc = true; }
            }
            im.instanceMatrix.needsUpdate = true; if (cc) im.instanceColor.needsUpdate = true;
        }
    }
    /* per-slot tint (dims the others, warms the winner) and rim colour */
    function tint(s, v, c) { if (!s.tc) return; if (c) s.tc.set(c); else s.tc.setScalar(v); s.tv++; }
    function rimC(s, c) { if (!s.rc) return; s.rc.set(c); s.rv++; }
    function clearSlots(now) { SL.forEach(s => killSlot(s, now)); OFF.push(...SL.filter(s => !now)); SL = []; QUEUE = []; }
    const RIMC = { ok: '#3ddc97', no: '#ff8a7a', dim: '#9aa3b2', hover: null, idle: '#f2cf86' };
    function rimState(s, st) { if (st !== 'hover') s.rs = st; rimC(s, st === 'hover' ? (EL ? getComputedStyle(EL).getPropertyValue('--lc').trim() || '#f59e0b' : '#f59e0b') : RIMC[st] || RIMC.idle); }
    function glowRing(s) {
        if (REDUCED) return; const m = new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }); m.userData.own = 1;
        const r = new T.Mesh(G_.tor(1, .05, TAU), m); r.rotation.x = PI / 2; r.position.y = TOPY + .02; s.d.g.add(r);
        FX.push({ t: 0, f: (f, dt) => { f.t += dt; const k = f.t / .8; r.scale.setScalar(1 + k * .9); m.opacity = Math.max(0, .9 * (1 - k)); if (k >= 1) { s.d.g.remove(r); m.dispose(); return true; } } });
    }
    function slotTop(s, h) { const v = new T.Vector3(0, h == null ? 1.6 : h, 0); s.d.g.localToWorld(v); return v; }

    /* ---------- layout ---------- */
    function rectOf(sel) { const e = $(sel); if (!e) return null; const b = e.getBoundingClientRect(), r = EL.getBoundingClientRect(); return { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height }; }
    function penRect() {
        const w = STG.w, h = STG.h;
        if (LAND) return { x: 22, y: Math.max(76, h * .3), w: Math.max(150, w * .2) - 34, h: h * .58 };
        if (SCR === 'play') return { x: 60, y: 2, w: 96, h: 64 };
        const a = rectOf('.gl-home .gl-head');
        if (a) return { x: 2, y: a.y - 4, w: 92, h: Math.min(170, Math.max(120, a.h + 8)) };
        return { x: 2, y: 62, w: 92, h: 150 };
    }
    function layout() {
        if (!EL || !STG) return;
        LAND = STG.w > STG.h * 1.08; EL.classList.toggle('land', LAND);
        if (PG) fit(PG.root, penRect(), PROBE_P, .92);
        if (SCR === 'home') {
            const A = rectOf('.gl-show'); if (A && SHOW.length) { const rs = grid(SHOW.length, { x: A.x, y: A.y, w: A.w, h: A.h }, LAND); rs.forEach((r, i) => refit(SHOW[i], r)); }
        } else {
            const A = rectOf('.gl-pa'); if (A && SL.length) {
                const rs = grid(SL.length, A, LAND);
                SL.forEach((s, i) => { refit(s, rs[i]); placeBtn(s); });
            }
        }
        shadowsFit(); clearGrass();
    }
    function clearGrass() {
        if (!WORLD || !WORLD.clear) return; const z = [];
        SL.concat(SHOW).forEach(s => { if (!s.dead) z.push({ x: s.d.g.position.x, z: s.d.g.position.z, r: 1.45 * (s.s || 1) }); });
        if (PG) { const p = PG.root.position; z.push({ x: p.x, z: p.z, r: .9 * (PG.root.userData.s || 1) }); }
        WORLD.clear(z);
    }
    function placeBtn(s) { if (!s.btn) return; const b = s.bb, r = s.rect, x = Math.max(r.x, b.x), y = Math.max(r.y, b.y), w = Math.min(r.x + r.w, b.x + b.w) - x, h = Math.min(r.y + r.h, b.y + b.h) - y; Object.assign(s.btn.style, { left: x + 'px', top: y + 'px', width: Math.max(44, w) + 'px', height: Math.max(44, h) + 'px' }); }
    function shadowsFit() {
        const L = WORLD && WORLD.L; if (!L || !L.key.castShadow) return;
        const all = SL.concat(SHOW); if (PG) all.push({ d: { g: PG.root }, s: PG.root.userData.s || 1 });
        if (!all.length) return; let cx = 0, cz = 0, n = 0;
        all.forEach(s => { cx += s.d.g.position.x; cz += s.d.g.position.z; n++; }); cx /= n; cz /= n;
        let rad = 2; all.forEach(s => { const dx = s.d.g.position.x - cx, dz = s.d.g.position.z - cz; rad = Math.max(rad, Math.sqrt(dx * dx + dz * dz) + 2.6 * (s.s || 1)); });
        const c = L.key.shadow.camera; L.key.target.position.set(cx, 0, cz); L.key.position.set(cx + 7, 14, cz + 12); c.left = -rad; c.right = rad; c.top = rad; c.bottom = -rad; c.far = 60; c.updateProjectionMatrix();
    }

    /* ---------- photo booth: a sticker image of any picture ---------- */
    let PH = null;
    function snap(p) {
        if (!STG) return ''; const r = STG.renderer, cv = r.domElement;
        if (!PH) { PH = { sc: new T.Scene(), cam: new T.PerspectiveCamera(28, 1, .1, 50) }; PH.sc.environment = STG.scene.environment; PH.sc.environmentIntensity = .8; PH.sc.background = new T.Color('#fff1d2'); PH.sc.add(new T.HemisphereLight('#ffffff', '#8a7a5a', 1.1)); const k = new T.DirectionalLight('#fff3df', 2.4); k.position.set(3, 6, 6); PH.sc.add(k); }
        const d = buildPic(p); PH.sc.add(d.g);
        const W2 = cv.width, H2 = cv.height; PH.cam.aspect = W2 / H2; PH.cam.updateProjectionMatrix();
        const dist = 2.0 / Math.tan(14 * PI / 180) / Math.min(1, PH.cam.aspect) * .62; PH.cam.position.set(0, 1.7, dist); PH.cam.lookAt(0, 1.28, 0);
        let url = '';
        try {
            const sm = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setRenderTarget(null); r.render(PH.sc, PH.cam); r.shadowMap.enabled = sm;
            const S = Math.min(W2, H2) * .98, c = D.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d');
            x.beginPath(); x.arc(96, 96, 95, 0, TAU); x.clip(); x.drawImage(cv, (W2 - S) / 2, (H2 - S) / 2, S, S, 0, 0, 192, 192);
            url = c.toDataURL('image/jpeg', .86);
        } catch (e) { url = ''; }
        PH.sc.remove(d.g); freeObj(d.g); STG.render();
        return url;
    }
    const stkKey = (p) => JSON.stringify(p);
    function stkImg(p, img) { const k = stkKey(p); if (SNAPS.has(k)) { img.src = SNAPS.get(k); return; } SNAPQ.push({ p, img, k }); }

    /* ===================== SCREENS ===================== */
    function shell() {
        EL.innerHTML = '';
        const ui = D.createElement('div'); ui.className = 'gl-ui'; EL.appendChild(ui);
        const tb = G3.ui.el('div', 'g3-top');
        tb.innerHTML = '<button type="button" class="g3-ib" data-a="back" aria-label="Back">' + G3.ui.ICON.close + '</button><div class="g3-pill gl-title"><b>Listen &amp; Find</b></div><div class="g3-sp"></div>' +
            '<div class="g3-pill gl-starp" hidden>' + ICON.star.replace('<svg', '<svg class="gl-star"') + '<b class="gl-sv">0</b><span class="gl-combo"></span></div>' +
            '<button type="button" class="g3-ib" data-a="voice" aria-label="Pip reads the story by himself" aria-pressed="' + voiceOn() + '">' + (voiceOn() ? ICON.voice : ICON.voiceOff) + '</button>' +
            '<button type="button" class="g3-ib" data-a="sfx" aria-label="Sounds" aria-pressed="' + sfxOn() + '">' + (sfxOn() ? ICON.note : ICON.noteOff) + '</button>';
        ui.appendChild(tb);
        const hm = G3.ui.el('section', 'gl-scr gl-home'); ui.appendChild(hm);
        const pl = G3.ui.el('section', 'gl-scr gl-play off'); ui.appendChild(pl);
    }
    function setScreen(n) { SCR = n; EL.querySelector('.gl-home').classList.toggle('off', n !== 'home'); EL.querySelector('.gl-play').classList.toggle('off', n !== 'play'); EL.querySelector('.gl-starp').style.display = n === 'play' ? '' : 'none'; }
    function home() {
        G = null; hush(); const s = ST_(); clearSlots(); clearShow();
        const tt = EL.querySelector('.gl-title b'); tt.innerHTML = 'Listen &amp; Find'; EL.querySelector('.gl-title').classList.remove('inplay'); EL.style.setProperty('--lc', '#f59e0b');
        const hm = EL.querySelector('.gl-home');
        const best = (k) => (s.lv[k] || {}).best || 0;
        const n3 = (b) => b >= 26 ? 3 : b >= 18 ? 2 : b > 0 ? 1 : 0, ks = Object.keys(LEVELS), nextK = ks.find(k => best(k) < 26) || ks[ks.length - 1];
        const lock = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10H7zm2 0h6V8a3 3 0 0 0-6 0v2z"/></svg>';
        const ear = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 18c0 1.7 1.3 3 3 3s3-1.6 3-3c0-2 3-3 3-7a6 6 0 0 0-12 0" /><path d="M9 11a3 3 0 0 1 6 0c0 1.5-1.5 2-1.5 3.5" /><path class="w" d="M19.5 6.5a8 8 0 0 1 0 9" /><path class="w w2" d="M22 4a12 12 0 0 1 0 14" /></svg>';
        hm.innerHTML = '<div class="gl-card gl-head"><div class="gl-logo"><span class="gl-ear">' + ear + '</span><h1>Listen <em>&amp;</em> Find</h1></div><p>Pip reads a little story. Find the picture it tells about!</p></div><div class="gl-show"></div>' +
            '<button type="button" class="gl-go" data-a="go" data-l="' + nextK + '">' + ICON.play + 'Play <small>' + esc(LEVELS[nextK].name) + '</small></button>' +
            '<div class="gl-levels">' + ks.map(k => { const L = LEVELS[k], b = best(k), n = n3(b); return '<button type="button" class="gl-lv" data-a="level" data-l="' + k + '" style="--c:' + L.col + '"><span class="e" aria-hidden="true">' + L.emo + '</span><b>' + L.name + '</b><small>' + L.pics + ' pictures · ' + L.sents + ' sentences</small><span class="s3" role="img" aria-label="' + n + ' of 3 stars, best ' + b + '">' + [0, 1, 2].map(i => ICON.star.replace('<svg', '<svg class="' + (i < n ? 'on' : '') + '"')).join('') + (b ? '<em>' + b + '</em>' : '') + '</span><i class="dot" aria-hidden="true">' + Array.from({ length: L.pics }, () => '<u></u>').join('') + '</i></button>'; }).join('') + '</div>' +
            '<div class="gl-card gl-shelf"><b>Stickers</b><div class="row"></div><span>' + s.stk.length + '</span></div>';
        setScreen('home');
        const row = hm.querySelector('.gl-shelf .row'), last = s.stk.slice(-6).reverse();
        for (let i = 0; i < 6; i++) { if (last[i]) { const im = D.createElement('img'); im.alt = 'Sticker: ' + (last[i].an || 'picture'); im.width = 50; im.height = 50; row.appendChild(im); stkImg(last[i], im); } else { const e = D.createElement('i'); e.className = 'lk'; e.innerHTML = lock; e.setAttribute('aria-hidden', 'true'); row.appendChild(e); } }
        /* three friends on their pedestals */
        const ans = shuf(Object.keys(AN)).slice(0, 3), plc = pick(PLACE);
        requestAnimationFrame(() => {
            if (!EL || SCR !== 'home') return;
            const A = rectOf('.gl-show'); if (!A) return;
            const rs = grid(3, A, LAND);
            ans.forEach((an, i) => setTimeout(() => { if (!EL || SCR !== 'home' || G) return; const p = randPic(an); p.place = plc; p.expr = pick(['happy', 'wink', 'happy']); const sl = mkSlot(p, i, rs[i], { still: 1 }); SHOW.push(sl); sl.en.v = 2; if (SHOW.length === 3) { mkInst(SHOW.slice()); clearGrass(); } }, 120 + i * 90));
            setTimeout(() => { if (EL && SCR === 'home') layout(); }, 520);
        });
        if (PG) PG.set('wave', 2400);
        layout();
        if (aiOk() || W.LRHV) Object.keys(LEVELS).forEach((k, i) => { if (!PRE[k]) { PRE[k] = makeRound(k); setTimeout(() => prep(PRE[k]), 600 + i * 400); } });
        setTimeout(() => { if (!G && EL) { const t = VT; say('Hi! I am Pip. Let’s play Listen and Find!', t); } }, 500);
    }
    function clearShow() { SHOW.forEach(s => killSlot(s)); OFF.push(...SHOW); SHOW = []; }
    function startLevel(k) {
        G = { k, L: LEVELS[k], i: 0, stars: 0, tries: 0, r: null, next: null, lock: false, firstOk: 0, combo: 0, heard: 0 };
        EL.style.setProperty('--lc', LEVELS[k].col);
        clearShow(); setScreen('play'); nextRound(); setTimeout(warmLines, 4000);
    }
    const KWR = new RegExp('\\b(' + Object.keys(COL).join('|') + ')\\b|\\b(\\d+|one|two|three|four|five|six|seven|eight|nine|ten)\\b', 'gi');
    function kw(t) { return esc(t).replace(KWR, (m, c, n) => c ? '<b class="kw" style="--k:' + (COL[c.toLowerCase()] || '#ffd84d') + '">' + m + '</b>' : '<b class="kn">' + m + '</b>'); }
    function nextRound() {
        const g = G; if (!g) return;
        if (g.i >= ROUNDS) return finish();
        hush();
        g.r = g.next || PRE[g.k] || makeRound(g.k); if (PRE[g.k] === g.r) PRE[g.k] = null; g.next = null; g.tries = 0; g.lock = false; g.hint = 0; g.heard = 0;
        EL.querySelector('.gl-title b').textContent = g.L.emo + ' ' + g.L.name; EL.querySelector('.gl-title').classList.add('inplay');
        paintStars();
        const pl = EL.querySelector('.gl-play');
        let h = 0; const st = storyOf(g.r); for (let i = 0; i < st.length; i++) h = (h * 31 + st.charCodeAt(i)) | 0;
        const bars = Array.from({ length: 26 }, (_, i) => { h = (h * 1103515245 + 12345) | 0; const v = 30 + (Math.abs(h) % 60) * (i % 7 === 0 ? .5 : 1); return '<i style="--h:' + Math.round(v) + '%"></i>'; }).join('');
        const lf1 = !!ST_().lf1;
        pl.innerHTML = '<div class="gl-card gl-story' + (REDUCED ? '' : ' pre') + '"><div class="gl-dots" aria-label="Round ' + (g.i + 1) + ' of ' + ROUNDS + '">' + Array.from({ length: ROUNDS }, (_, i) => '<i class="' + (i < g.i ? 'ok' : i === g.i ? 'now' : '') + '"></i>').join('') + '<em>' + esc(g.L.name) + '</em><span>' + (g.i + 1) + ' / ' + ROUNDS + '</span></div>' +
            '<div class="gl-sents' + (lf1 ? ' veil' : '') + '" lang="en">' + g.r.sents.map(t => '<span class="gl-s">' + kw(t) + '</span>').join(' ') + '</div>' + (lf1 ? '<button type="button" class="gl-sw" data-a="showw">Show words</button>' : '') + '<div class="gl-tr" hidden></div>' +
            '<div class="gl-ctl"><button type="button" class="gl-listen" data-a="vplay" aria-label="Listen to the story"><span class="ic">' + ICON.play + '</span><b>Listen</b><span class="gl-wave" aria-hidden="true">' + bars + '</span><span class="gl-time"></span></button>' +
            '<button type="button" class="gl-chip" data-a="vspeed" aria-label="Voice speed">' + spd() + '×</button><button type="button" class="gl-chip" data-a="vtr" aria-pressed="' + trOn() + '" aria-label="Translate"><span aria-hidden="true">🌐</span><span class="t">Translate</span></button><button type="button" class="gl-chip" data-a="lf1" aria-pressed="' + lf1 + '" aria-label="Listen first, hide the words"><span aria-hidden="true">👂</span><span class="t">Listen first</span></button><button type="button" class="gl-chip" data-a="hint" aria-label="Hint"><span aria-hidden="true">💡</span><span class="t">Hint</span></button></div></div><div class="gl-pa"></div>';
        paintTr();
        /* the new pictures arrive one by one; the old ones hop away */
        clearSlots();
        requestAnimationFrame(() => {
            if (G !== g || !EL) return; layout();
            const A = rectOf('.gl-pa'), rs = grid(g.r.order.length, A, LAND);
            g.r.order.forEach((pi, k) => QUEUE.push({ g, pi, k, rect: rs[k], at: CLOCK + .12 + k * .08 }));
        });
        SX('whoosh'); if (PG) PG.set('think', 1200);
        prep(g.r);
        setTimeout(() => { if (G === g && !g.next && g.i + 1 < ROUNDS) { g.next = makeRound(g.k); prep(g.next); } }, 1600);
    }
    /* a spoken description of one picture: the same facts the story is made of, so a screen-reader user can choose */
    function picText(r, p) { try { return r.keys.map((k, j) => describe(p, k, j === 0)).join(' '); } catch (e) { return ''; } }
    /* the story card shows only once the new board has landed; then Pip reads it */
    function reveal(g) {
        if (G !== g || !EL) return; const c = EL.querySelector('.gl-story'); if (!c || !c.classList.contains('pre')) return;
        c.classList.remove('pre'); const sb = c.querySelector('.gl-sents'); if (sb) sb.scrollTop = 0;
        if (voiceOn()) setTimeout(() => { if (G === g && PLY.r !== g.r) { if (D.hidden) VIS.auto = g.r; else playStory(); } }, 160);
    }
    /* stars fly from the picture to the counter, which bumps and counts as each one lands */
    function flyStars(n, from, done) {
        const pill = EL && EL.querySelector('.gl-starp'); if (!pill || REDUCED) { done && done(); return; }
        const r = pill.getBoundingClientRect(), R0 = EL.getBoundingClientRect(), tx = r.left - R0.left + 24, ty = r.top - R0.top + r.height / 2;
        for (let i = 0; i < n; i++) {
            const e = D.createElement('i'); e.className = 'gl-fly'; e.innerHTML = ICON.star; EL.appendChild(e);
            const sx = from.x + (i - (n - 1) / 2) * 26, mx = (sx + tx) / 2 + 40, my = Math.min(from.y, ty) - 70;
            const a = e.animate([{ transform: 'translate(' + sx + 'px,' + from.y + 'px) scale(0)' }, { transform: 'translate(' + sx + 'px,' + (from.y - 30) + 'px) scale(1.4)', offset: .18 }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.1)', offset: .55 }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.6)' }], { duration: 760, delay: 120 + i * 130, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both' });
            a.onfinish = () => { e.remove(); SX('coin'); if (i === n - 1) done && done(); else paintStars(1); };
        }
    }
    function addPick(q) {
        const g = q.g; if (G !== g || !EL) return;
        const s = mkSlot(g.r.pics[q.pi], q.pi, q.rect); SL.push(s); SX('pop');
        const b = D.createElement('button'); b.type = 'button'; b.className = 'gl-pick'; b.dataset.a = 'pick'; b.dataset.k = String(q.k);
        s.lab = 'Picture ' + (q.k + 1) + ': ' + picText(g.r, g.r.pics[q.pi]); b.setAttribute('aria-label', s.lab);
        b.innerHTML = '<span class="n" aria-hidden="true">' + (q.k + 1) + '</span>';
        const on = () => { if (s.dead || b.disabled) return; s.hov.to(1); b.classList.add('hov'); rimState(s, 'hover'); },
            off = () => { s.hov.to(0); b.classList.remove('hov'); if (!s.dead) rimState(s, s.rs); };
        b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !b.disabled) { on(); SX('tick'); } });
        b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
        b.addEventListener('pointerdown', () => { if (!s.dead && !b.disabled) { s.sq.v -= 2.5; on(); } });
        b.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') off(); });
        EL.querySelector('.gl-ui').appendChild(b); s.btn = b; placeBtn(s);
        if (SL.length === g.r.order.length) { shadowsFit(); mkInst(SL.slice()); clearGrass(); setTimeout(() => reveal(g), REDUCED ? 60 : 420); }
    }
    function paintStars(step) {
        const g = G; if (!g) return; const v = EL.querySelector('.gl-sv'), c = EL.querySelector('.gl-combo');
        const cur = +(v && v.textContent) || 0, tgt = step ? Math.min(g.stars, cur + step) : g.stars;
        if (v && cur !== tgt) { v.textContent = tgt; if (!REDUCED) v.parentNode.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 320, easing: G3.M.e.bounce }); }
        if (c) c.textContent = g.combo >= 2 ? ' ' + g.combo + '×' : '';
    }
    function useHint(btn) {
        const g = G; if (!g || g.lock || g.hint) return;
        const wrong = SL.filter(s => s.idx !== g.r.target && s.btn && !s.btn.disabled);
        if (wrong.length < 1 || SL.length < g.r.order.length) return;
        g.hint = 1; const s = pick(wrong); s.btn.disabled = true; s.btn.classList.add('no'); btn.disabled = true;
        s.dim.to(.86); s.yo.to(-.12); dust(s); rimState(s, 'dim'); s.mode = 'no'; s.mt = 0; s.btn.querySelector('.n').textContent = '✕'; s.btn.setAttribute('aria-label', s.lab + ', ruled out'); SX('pop'); if (PG) PG.set('wave', 1200);
    }
    async function pickPic(k) {
        const g = G; if (!g || g.lock) return; const s = SL.find(x => x.btn && x.btn.dataset.k === String(k)); if (!s || s.btn.disabled) return;
        G3.sfx.unlock(); s.hov.to(0);
        const ok = s.idx === g.r.target;
        if (ok) {
            /* 0: lock, flash, sound; the winner springs forward and dances; the others sink and dim; stars fly to the counter */
            g.lock = true; hush(); let got = g.tries === 0 ? 3 : g.tries === 1 ? 2 : 1; if (g.hint) got = Math.min(got, 2); g.stars += got; if (!g.tries) g.firstOk++;
            g.combo = !g.tries && !g.hint ? g.combo + 1 : 0;
            s.btn.classList.add('ok'); s.btn.querySelector('.n').textContent = '✓'; s.btn.setAttribute('aria-label', s.lab + ', correct');
            s.mode = 'dance'; s.mt = 0; rimState(s, 'ok'); s.pop.to(1); s.sq.v -= 5; setTimeout(() => hop(s, true), 90); glowRing(s); SX('ok'); G3.buzz(12);
            SL.forEach(x => { if (x !== s) { x.dim.to(.84); x.yo.to(-.15); if (x.btn) x.btn.disabled = true; if (x.mode !== 'no') rimState(x, 'dim'); } });
            const top = slotTop(s, 2.0);
            setTimeout(() => { if (G !== g || !STG) return; G3.fx.sparks(STG, top, 0xffe08a, 40); G3.fx.confetti(STG, top, { n: 70 + got * 20, speed: 3 * (s.s || 1), up: .9 * (s.s || 1) }); SX('win'); }, 120);
            const sp = STG.toScreen(top); flyStars(got, sp, () => paintStars());
            if (PG) PG.set('happy', 1600);
            try { const u = U(); u.gamePts = (u.gamePts || 0) + got; save(); } catch (e) { }
            const dots = EL.querySelectorAll('.gl-dots i'); if (dots[g.i]) dots[g.i].className = 'ok';
            /* streaks: 3, 5, 8 in a row */
            if (g.combo === 3 || g.combo === 5 || g.combo === 8 || (g.combo > 8 && g.combo % 5 === 0)) setTimeout(() => {
                if (G !== g || !EL) return; G3.ui.toast(EL, g.combo + ' in a row!'); SX('win'); if (PG) PG.set('dance', 1600);
                const p = EL.querySelector('.gl-starp'); if (p) { p.classList.add('glow'); setTimeout(() => p.classList.remove('glow'), 1400); }
                if (g.combo >= 5) G3.fx.confetti(STG, slotTop(s, 2.6), { n: 140 });
            }, 700);
            const line = pick(g.tries ? ['Yes! You found it!', 'Well done!', 'Good job!'] : ['Wow, super!', 'Great job!', 'You are a star!', 'Amazing!', 'Yes! Perfect!']);
            const t = VT; await Promise.all([say(line, t), clk(1.4)]);
            if (G !== g) return;
            /* the board and the card leave together, quietly; then the next story */
            const c = EL.querySelector('.gl-story'); if (c) c.classList.add('out');
            SL.forEach(x => { x.en.to(0); if (x.btn) x.btn.style.opacity = '0'; });
            await clk(REDUCED ? .06 : .24); if (G !== g) return; g.i++; nextRound();
        } else {
            g.tries++; g.combo = 0; s.btn.classList.add('no'); s.btn.disabled = true; s.btn.querySelector('.n').textContent = '✕'; s.btn.setAttribute('aria-label', s.lab + ', not correct');
            s.mode = 'no'; s.mt = 0; rimState(s, 'no'); s.shk = .3; s.fl = .45; s.sq.v += 2; s.dim.to(.9); setTimeout(() => { if (!s.dead) s.yo.to(-.08); }, 300);
            SX('bad'); G3.buzz([30, 40, 30]); if (PG) PG.set('think', 1400); paintStars();
            const lb = EL.querySelector('.gl-listen'); if (lb) { lb.classList.remove('pulse'); void lb.offsetWidth; lb.classList.add('pulse'); }
            hush(); const t = VT; await say(pick(['Oops! Listen again.', 'Hmm, not this one. Try again!', 'Almost! Look closely.']), t);
        }
    }
    function nextLv(k) { const ks = Object.keys(LEVELS), i = ks.indexOf(k); return ks[i + 1] || null; }
    function finish() {
        const g = G, s = ST_(), k = g.k, lv = s.lv[k] = s.lv[k] || {};
        lv.best = Math.max(lv.best || 0, g.stars); lv.n = (lv.n || 0) + 1;
        const stk = randPic(); stk.place = pick(PLACE); stk.expr = 'happy'; s.stk.push(stk); if (s.stk.length > 60) s.stk = s.stk.slice(-60); save();
        G = null; hush(); SX('win'); if (PG) PG.set('dance', 4000);
        clearSlots();
        const pl = EL.querySelector('.gl-play'); pl.innerHTML = '<div class="gl-pa"></div>';
        requestAnimationFrame(() => {
            if (!EL) return; const A = rectOf('.gl-pa'); if (!A) return;
            const sl = mkSlot(stk, 0, { x: A.x + A.w * .2, y: A.y, w: A.w * .6, h: A.h }); sl.mode = 'dance'; SL.push(sl);
            setTimeout(() => { if (EL && SL.includes(sl)) { G3.fx.confetti(STG, slotTop(sl, 2.2), { n: 200, speed: 4 * sl.s, up: sl.s }); G3.fx.sparks(STG, slotTop(sl, 2), 0xffe08a, 60); } }, 300);
        });
        const n3 = g.stars >= 26 ? 3 : g.stars >= 18 ? 2 : 1;
        setTimeout(() => {
            if (!EL) return;
            const res = G3.ui.result(EL, {
                title: g.stars >= 26 ? 'You are a superstar!' : g.stars >= 18 ? 'Great listening!' : 'Well done!',
                text: 'You found ' + ROUNDS + ' pictures' + (g.firstOk ? ', ' + g.firstOk + ' on the first try' : '') + '. Here is a new sticker for you!', stars: n3,
                stats: [[g.stars + ' / 30', 'Stars'], [g.firstOk, 'First try'], [lv.best, 'Best']],
                buttons: (n3 >= 2 && nextLv(k) ? [{ t: 'Next level', pri: true, on: () => startLevel(nextLv(k)) }, { t: 'Play again', ghost: true, on: () => startLevel(k) }] : [{ t: 'Play again', pri: true, on: () => startLevel(k) }]).concat([{ t: 'All levels', ghost: true, on: () => home() }])
            });
            res.el.classList.add('gl-res'); const card = res.el.querySelector('.g3-card'), h2 = card.querySelector('h2');
            const w = D.createElement('div'); w.className = 'gl-res-stk'; const im = D.createElement('img'); im.alt = 'Your new sticker'; im.width = 120; im.height = 120; w.appendChild(im); card.insertBefore(w, h2); stkImg(stk, im);
            if (!REDUCED) card.querySelectorAll('.g3-stats b').forEach((b, i) => { const m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return; const to = +m[1], rest = m[2], t0 = performance.now() + 500 + i * 120; b.style.fontVariantNumeric = 'tabular-nums'; b.textContent = '0' + rest; const st = (now) => { if (!b.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / 700)); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + rest; if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
        }, 1100);
        const t = VT; say(g.stars >= 26 ? 'Wow! You are a superstar! Here is your sticker!' : 'Hooray! You did it! Here is your sticker!', t);
    }

    /* ===================== EVENTS ===================== */
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL || !EL.contains(b)) return; G3.sfx.unlock();
        const a = b.dataset.a;
        if (a !== 'pick' && a !== 'vplay') SX('tap');
        if (a === 'back') { if (G || SCR === 'play') home(); else close(); }
        else if (a === 'level') startLevel(b.dataset.l);
        else if (a === 'pick') pickPic(+b.dataset.k);
        else if (a === 'vplay') playStory();
        else if (a === 'vspeed') setSpeed();
        else if (a === 'vtr') { LS.set('lf_tr', trOn() ? '0' : '1'); paintTr(); setTimeout(layout, 30); }
        else if (a === 'hint') useHint(b);
        else if (a === 'showw') unveil();
        else if (a === 'lf1') { const st = ST_(); st.lf1 = !st.lf1; save(); b.setAttribute('aria-pressed', String(st.lf1)); const v = $('.gl-sents'); if (v) v.classList.toggle('veil', st.lf1 && !(G && G.heard)); if (!st.lf1) unveil(); }
        else if (a === 'go') startLevel(b.dataset.l);
        else if (a === 'voice') { const on = !voiceOn(); LS.set('lf_voice', on ? '1' : '0'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? ICON.voice : ICON.voiceOff; if (!on) hush(); }
        else if (a === 'sfx') { const on = !sfxOn(); LS.set('lf_sfx', on ? '1' : '0'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? ICON.note : ICON.noteOff; }
    }
    function onKey(e) {
        if (!EL || D.querySelector('#lrg-card, #lrg-ls')) return;
        if (e.key === 'Escape') { const sh = EL.querySelector('.g3-sheet'); if (sh) { const bs = sh.querySelectorAll('.g3-row button'); if (bs.length) bs[bs.length - 1].click(); return; } if (G) home(); else close(); }
        else if (e.key === ' ' && G && !/INPUT|TEXTAREA|BUTTON/.test((e.target || {}).tagName || '')) { e.preventDefault(); playStory(); }
        else if (G && /^[1-6]$/.test(e.key)) pickPic(+e.key - 1);
    }
    let popOn = false;
    function onPop() {
        if (!EL) return;
        if (D.querySelector('#lrg-card, #lrg-ls')) { try { history.pushState({ g3: 'listen' }, ''); } catch (e) { } W.LRG && LRG.close && LRG.close(); return; }
        if (G || SCR === 'play') { try { history.pushState({ g3: 'listen' }, ''); } catch (e) { } const sh = EL.querySelector('.g3-sheet'); if (sh) sh.remove(); home(); return; }
        close(true);
    }
    function onVis() {
        if (!EL) return;
        if (D.hidden) {
            VIS.story = PLY.st === 'play' || !!(PLY.a && !PLY.a.paused);
            if (VIS.story) { if (PLY.a) { cancelAnimationFrame(PLY.raf); try { PLY.a.pause(); } catch (e) { } } else if (PLY.tts) { PLY.tok++; try { speechSynthesis.cancel(); } catch (e) { } } vmState('pause'); UI.hl(-1); }
            VT++; if (CUR) { try { CUR.pause(); if (CUR._done) CUR._done(); } catch (e) { } CUR = null; }
            try { speechSynthesis.cancel(); } catch (e) { } talk(false);
        } else {
            const g = G, story = VIS.story, auto = VIS.auto; VIS.story = false; VIS.auto = null;
            if (!g || !g.r || !voiceOn()) return;
            if (story && PLY.r === g.r && PLY.st === 'pause') playStory();
            else if (auto === g.r && PLY.r !== g.r) playStory();
        }
    }

    /* ===================== OPEN / CLOSE ===================== */
    let opening = false;
    /* waits measured in game time, so a slow device still sees the whole celebration */
    let WAITS = [];
    const clk = (sec) => new Promise(r => WAITS.push({ t: CLOCK + sec, r }));
    function loop(dt) {
        CLOCK += dt; const t = CLOCK;
        if (WAITS.length) WAITS = WAITS.filter(w => (CLOCK >= w.t ? (w.r(), false) : true));
        if (WORLD) WORLD.update(dt, t);
        if (PG) PG.update(dt);
        /* build at most one new diorama per frame: no long frame */
        if (QUEUE.length && QUEUE[0].at <= t) addPick(QUEUE.shift());
        else if (SNAPQ.length) { const q = SNAPQ.shift(); let u = SNAPS.get(q.k); if (!u) { u = snap(q.p); if (u) SNAPS.set(q.k, u); } if (u && q.img.isConnected) q.img.src = u; }
        for (const s of SL) slotTick(s, dt, t);
        for (const s of SHOW) slotTick(s, dt, t);
        for (let i = OFF.length - 1; i >= 0; i--) { const s = OFF[i]; s.en.step(dt); s.d.g.scale.setScalar(Math.max(.0001, s.s * Math.max(0, s.en.x))); if (s.en.x < .02 || !s.d.g.parent) OFF.splice(i, 1); }
        for (let i = FX.length - 1; i >= 0; i--) if (FX[i].f(FX[i], dt)) FX.splice(i, 1);
        for (let i = INSTS.length - 1; i >= 0; i--) syncInst(INSTS[i]);
        /* mid tier: redraw the shadow map only while something big moves, and every 8th frame otherwise */
        const sm = STG.renderer.shadowMap;
        if (sm.enabled && TIER === 'mid') {
            sm.autoUpdate = false;
            const busy = OFF.length || SL.some(s => s.dy > 0 || s.air || Math.abs(s.en.v) + Math.abs(s.pop.v) + Math.abs(s.yo.v) + Math.abs(s.hov.v) > .03);
            if (busy || (loop.f = (loop.f || 0) + 1) % 8 === 0) sm.needsUpdate = true;
        }
    }
    async function open(opts) {
        if (EL || opening) return;
        if (!W.G3 || !G3.glOk()) { if (W.LRLF) return LRLF.open(); return; }
        opening = true; RET = D.activeElement;
        if (!D.getElementById('lf-font')) { const l = D.createElement('link'); l.id = 'lf-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap'; D.head.appendChild(l); }
        if (!D.getElementById('gl-css')) { const st = D.createElement('style'); st.id = 'gl-css'; st.textContent = CSS; D.head.appendChild(st); }
        EL = G3.ui.root('g3-listen', { label: 'Listen and Find', a: '#f59e0b', b: '#ea7c0c' });
        const done = G3.ui.loading(EL);
        try { await G3.load(); } catch (e) { opening = false; EL.remove(); EL = null; if (W.LRLF) LRLF.open(); return; }
        if (!EL) { opening = false; return; }
        T = W.THREE; TIER = G3.tier();
        shell();
        STG = G3.stage(EL, { fov: 44, post: true, vignette: { offset: .62, darkness: 1 }, exposure: 1.0, envIntensity: .6 });
        { const lim = (p) => Promise.race([p.catch(() => null), sleep(3500).then(() => null)]);
          const [wd, gr] = await Promise.all([lim(G3.pbr(T, 'wood_light', { repeat: [3, 1] })), TIER === 'low' ? null : lim(G3.pbr(T, 'grass', { repeat: [44, 44] })), lim(G3.env(STG, 'meadow', { intensity: .7 }))]);
          if (!EL || !STG) { opening = false; return; }
          if (wd) PBRM.wood = wd; if (gr) PBRM.grass = gr; }
        EL.insertBefore(STG.canvas, EL.firstChild);
        STG.camera.position.set(0, 2.7, 11.5); STG.camera.lookAt(0, 1.45, 0);
        WORLD = world(STG);
        PG = penguin3(); STG.scene.add(PG.root);
        STG.onResize = (w, h) => { STG.camera.fov = w > h * 1.08 ? 40 : 50; STG.camera.updateProjectionMatrix(); clearTimeout(open._rz); open._rz = setTimeout(layout, 60); };
        STG.onResize(STG.w, STG.h);
        STG.add(loop); STG.start(); done();
        EL.addEventListener('click', onClick); D.addEventListener('keydown', onKey); D.addEventListener('visibilitychange', onVis); W.addEventListener('lrg-lang', onLang);
        try { history.pushState({ g3: 'listen' }, ''); } catch (e) { }
        W.addEventListener('popstate', onPop); popOn = true;
        opening = false;
        LAND = STG.w > STG.h * 1.08; EL.classList.toggle('land', LAND);
        home();
        if (opts && opts.level && LEVELS[opts.level]) startLevel(opts.level);
    }
    function close(fromPop) {
        if (!EL) return;
        hush(); G = null; QUEUE = []; SNAPQ = []; FX = []; INSTS = []; WAITS.forEach(w => w.r()); WAITS = [];
        D.removeEventListener('keydown', onKey); D.removeEventListener('visibilitychange', onVis); W.removeEventListener('lrg-lang', onLang);
        if (popOn) { W.removeEventListener('popstate', onPop); popOn = false; }
        try { if (STG) STG.dispose(); } catch (e) { }
        if (PH) { PH.sc.traverse(o => { if (o.geometry) o.geometry.dispose(); }); PH = null; }
        GEO.forEach(g => g.dispose()); MAT.forEach(m => m.dispose()); TEX.forEach(t => t.dispose()); GEO.clear(); MAT.clear(); TEX.clear(); for (const k in PBRM) { const p = PBRM[k]; if (p) for (const t in p) p[t].dispose(); delete PBRM[k]; }
        SL = []; SHOW = []; OFF = []; PG = null; WORLD = null; STG = null; RAYC = null;
        EL.removeEventListener('click', onClick); EL.remove(); EL = null; SCR = 'home';
        if (fromPop !== true) { try { if (history.state && history.state.g3 === 'listen') history.back(); } catch (e) { } }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'listen' } }));
    }
    W.G3G = W.G3G || {};
    W.G3G.listen = { open, close, root: '#g3-listen', _g: () => G, _slots: () => SL, _round: makeRound, _describe: describe, _build: (p) => buildPic(p), _snap: (p) => snap(p), _dbg: () => ({ show: SHOW.length, sl: SL.length, off: OFF.length, kids: STG ? STG.scene.children.length : -1, scr: SCR }), _sl: () => SL.map(s => ({ r: s.rect, bb: s.bb, s: +s.s.toFixed(3), pos: s.d.g.position.toArray().map(v => +v.toFixed(2)) })), _show: () => SHOW.map(s => ({ r: s.rect, bb: s.bb, s: s.s, pos: s.d.g.position.toArray() })), _stg: () => STG, _stats: () => STG && STG.frameStats, _insts: () => INSTS.length };
})();
