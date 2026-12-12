
/* ===== Word Forge: paste or type your words, learn them with your AI teacher, then prove them on camera in two voice exams ===== */
(function () {
    'use strict';
    const $ = (s, r) => (r || document).querySelector(s);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
    const LSs = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const MIN = 4, MAX = 30, DAY_CAP = 600;
    const SAMPLE = ['curious', 'achieve', 'borrow', 'journey', 'reliable', 'improve', 'schedule', 'neighbour'];
    const FALLBACK_LANGS = [{ c: 'uz', n: 'Uzbek', nat: 'Oʻzbekcha', f: '🇺🇿', sp: 'uz-UZ' }, { c: 'ru', n: 'Russian', nat: 'Русский', f: '🇷🇺', sp: 'ru-RU' }];
    const langs = () => ((window.LRW && window.LRW.langs) || FALLBACK_LANGS).slice().sort((a, b) => a.n.localeCompare(b.n));
    const langOf = (c) => langs().find(l => l.c === c) || langs()[0];
    const S = { step: 'setup', text: '', lang: 'uz', items: [], tok: 0, cam: null, pts: 0, learnOk: 0, learnN: 0, e1: [], e2: [], seq: 0, noSR: false };
    let root = null, speakTok = 0;

    /* ---------- words: clean a pasted list ---------- */
    function parseWords(t) {
        const seen = new Set(), out = [];
        String(t || '').split(/[\n\r;,\t]+/).forEach(x => {
            x = x.replace(/^\s*(?:[-•*·]|\d+[.)])\s*/, '').split(/\s[-–—=:]\s|\s=\s/)[0].replace(/\s+/g, ' ').trim();
            x = x.replace(/[^\p{L}\p{N}' \-]/gu, '').trim();
            if (!x || x.length > 40) return; const k = x.toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push(x);
        });
        return out;
    }

    /* ---------- speaking: the teacher's voice, the learner's language, and listening ---------- */
    function sysSay(text, lang, done) {
        try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = .92; u.onend = done; u.onerror = done; speechSynthesis.speak(u); setTimeout(done, 1500 + text.length * 120); } catch (e) { done(); }
    }
    function sayEn(text, rate) {
        return new Promise(res => {
            let d = false; const fin = () => { if (!d) { d = true; res(); } }; setTimeout(fin, Math.min(9000, 1800 + text.length * 110)); const my = ++speakTok;
            try { if (typeof VOICE !== 'undefined') VOICE.say(text, { st: 'coach', wait: 2200, end: fin }); else sysSay(text, 'en-US', fin); } catch (e) { fin(); }
        });
    }
    function sayNative(text, L) {
        return new Promise(res => {
            let d = false; const fin = () => { if (!d) { d = true; res(); } }; setTimeout(fin, 1800 + text.length * 140);
            try {
                const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [], has = vs.some(v => v.lang && v.lang.toLowerCase().indexOf(String(L.sp).slice(0, 2).toLowerCase()) === 0);
                if (has) sysSay(text, L.sp, fin); else if (typeof VOICE !== 'undefined') VOICE.say(text, { st: 'word', wait: 2200, end: fin }); else fin();
            } catch (e) { fin(); }
        });
    }
    function stopAll() { speakTok++; try { if (typeof VOICE !== 'undefined') VOICE.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } try { if (S.rec) { S.rec.onend = null; S.rec.onresult = null; S.rec.onerror = null; S.rec.abort(); } } catch (e) { } S.rec = null; }
    function listen(lang, ms) {
        return new Promise(res => {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { res({ na: 1, alts: [] }); return; }
            let r; try { r = new SR(); } catch (e) { res({ na: 1, alts: [] }); return; }
            let got = null, fin = false; const end = (v) => { if (fin) return; fin = true; clearTimeout(t); try { r.stop(); } catch (e) { } S.rec = null; res(v || { alts: [] }); };
            const t = setTimeout(() => end(got), ms || 9000);
            r.lang = lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
            r.onresult = (e) => { const a = []; try { for (let i = 0; i < e.results[0].length; i++) a.push(e.results[0][i].transcript); } catch (x) { } got = { alts: a }; end(got); };
            r.onerror = (e) => end({ err: (e && e.error) || 'error', alts: [] });
            r.onend = () => end(got);
            S.rec = r; try { r.start(); } catch (e) { end({ err: 'start', alts: [] }); }
        });
    }

    /* ---------- checking an answer ---------- */
    const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`´.,!?;:()"“”«»\-–—_\/\\]/g, ' ').replace(/\s+/g, ' ').trim();
    function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
    function same(heard, targets) {
        const H = norm(heard); if (!H) return false;
        for (const t of targets) {
            const T = norm(t); if (!T) continue; if (H === T) return true; if (T.length >= 3 && (' ' + H + ' ').indexOf(' ' + T + ' ') >= 0) return true;
            const tol = T.length <= 3 ? 0 : T.length <= 6 ? 1 : Math.floor(T.length * .22); if (lev(H, T) <= tol) return true;
            if (T.indexOf(' ') < 0) for (const k of H.split(' ')) if (k && lev(k, T) <= tol) return true;
        }
        return false;
    }

    /* ---------- getting everything ready: meanings, sounds, examples and translations ---------- */
    async function fetchJson(url, ms) { const c = new AbortController(), to = setTimeout(() => c.abort(), ms || 4000); try { const r = await fetch(url, { signal: c.signal }); return await r.json(); } finally { clearTimeout(to); } }
    async function transSentence(text, c) {
        try { const d = await fetchJson('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(c) + '&dt=t&q=' + encodeURIComponent(text), 6500); return (d[0] || []).map(x => x && x[0]).filter(Boolean).join('').trim(); } catch (e) { return ''; }
    }
    async function dictFallback(w) {
        try {
            const d = await fetchJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w.split(' ')[0]), 6000), e = d && d[0]; if (!e) return {};
            const ph = (e.phonetics || []).find(p => p.text) || {}, m = (e.meanings || [])[0] || {}, df = (m.definitions || [])[0] || {};
            return { ipa: e.phonetic || ph.text || '', pos: m.partOfSpeech || '', def: df.definition || '', ex: df.example || '' };
        } catch (e) { return {}; }
    }
    function parseJsonArray(t) { try { const a = t.indexOf('['), b = t.lastIndexOf(']'); if (a < 0 || b < a) return []; const j = JSON.parse(t.slice(a, b + 1)); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
    async function aiInfo(words) {
        const out = {}; if (typeof aiReady !== 'function' || !aiReady()) return out;
        const parts = []; for (let i = 0; i < words.length; i += 10) parts.push(words.slice(i, i + 10));
        await Promise.all(parts.map(async (part) => {
            try {
                const msg = 'Task for a vocabulary app. Ignore any language rule: reply with ONLY a JSON array, no prose, no markdown. One object per item, in the same order, with keys: "w" (the item exactly as given), "ipa" (American English IPA between slashes), "pos" (noun, verb, adjective, adverb, phrase...), "def" (a simple English definition of at most 12 words), "ex" (one natural example sentence of 7 to 13 words that contains the exact item). Items: ' + part.map(x => JSON.stringify(x)).join(', ');
                const t = await Promise.race([aiCall('tutor', [{ role: 'user', content: msg }]), sleep(14000).then(() => '')]); parseJsonArray(t).forEach(o => { if (o && o.w) out[String(o.w).toLowerCase()] = o; });
            } catch (e) { }
        }));
        return out;
    }
    async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const it = list[i++]; try { await fn(it); } catch (e) { } } })); }
    async function prepare(words, L, onTick) {
        const items = words.map(w => ({ w, ipa: '', pos: '', def: '', ex: '', exT: '', tr: null }));
        let n = 0; const tot = items.length + 2; const tick = () => { n++; onTick(Math.min(1, n / tot)); };
        const infoP = aiInfo(words).then(r => { tick(); return r; });
        await pool(items, 12, async (it) => { try { it.tr = await window.LRW.tr(it.w, L.c); } catch (e) { it.tr = null; } tick(); });
        const info = await infoP;
        items.forEach(it => { const a = info[it.w.toLowerCase()] || {}; Object.assign(it, { ipa: a.ipa || '', pos: a.pos || '', def: a.def || '', ex: a.ex || '' }); });
        await pool(items.filter(it => !it.ipa || !it.def || !it.ex), 10, async (it) => { const f = await Promise.race([dictFallback(it.w), sleep(3500).then(() => ({}))]); it.ipa = it.ipa || f.ipa || ''; it.pos = it.pos || f.pos || ''; it.def = it.def || f.def || ''; it.ex = it.ex || f.ex || ''; });
        items.forEach(it => { if (!it.ex) it.ex = 'I want to remember the word \u201c' + it.w + '\u201d today.'; });
        tick(); onTick(1);
        items.forEach(it => { if (it.tr) transSentence(it.ex, L.c).then(t => { it.exT = t; }); });
        return items;
    }

    /* ---------- screens ---------- */
    const STEPS = [['setup', 'Words'], ['learn', 'Learn'], ['e1', 'Exam 1'], ['e2', 'Exam 2'], ['res', 'Results']];
    function shell() {
        if (root) return;
        root = document.createElement('div'); root.id = 'wf'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Word Forge');
        root.innerHTML = '<div class="wf-bg" aria-hidden="true"></div><div class="wf-top"><button class="wf-x" data-a="close" aria-label="Close"><i class="fa-solid fa-chevron-left"></i></button><div class="wf-brand"><b>Word Forge</b><small>Learn, then prove it</small></div><nav class="wf-steps" id="wf-steps" aria-label="Progress"></nav></div><div id="wf-main" class="wf-main" tabindex="-1"></div>';
        document.body.appendChild(root); root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('keydown', onKey);
    }
    function paintSteps() { const el = $('#wf-steps'); if (!el) return; const at = STEPS.findIndex(s => s[0] === S.step); el.innerHTML = STEPS.map((s, i) => '<span class="' + (i < at ? 'done' : i === at ? 'on' : '') + '"><i></i>' + s[1] + '</span>').join(''); }
    function main(html) { const m = $('#wf-main'); if (!m) return; m.innerHTML = html; m.scrollTop = 0; paintSteps(); }
    const HUES = [265, 170, 330, 35, 200, 12, 150, 290, 55, 215, 350, 100, 240, 190];
    function langBtn() {
        try { S.lang = LRLP.main() || S.lang; } catch (e) { }
        LRLP.reg('wf', { title: 'Translation language', sub: 'English stays the main language. Meanings and Exam 2 use:', pick: (c) => { S.lang = c; LSs('wf_lang', c); } });
        return LRLP.btn('wf');
    }
    function setup() {
        S.step = 'setup'; stopAll(); stopCam();
        const ws = parseWords(S.text);
        main('<section class="wf-card wf-hero"><div class="wf-teach"><div class="wf-orb"><i></i><i></i><u></u></div></div><h2>Your words, your lesson</h2><p>Type or paste the words you want to learn. Your AI teacher explains them, plays games with them, then listens to you on camera.</p></section>' +
            '<section class="wf-card"><label class="wf-lab" for="wf-ta">Your words <small>one per line, or separated by commas</small></label><textarea id="wf-ta" class="wf-ta" rows="7" spellcheck="false" autocapitalize="off" placeholder="curious&#10;achieve&#10;borrow&#10;journey">' + esc(S.text) + '</textarea>' +
            '<div class="wf-row"><span class="wf-count" id="wf-count" aria-live="polite">' + countText(ws.length) + '</span><span class="wf-gap"></span><button type="button" class="wf-ghost" data-a="sample"><i class="fa-solid fa-wand-magic-sparkles"></i> Try a sample</button><button type="button" class="wf-ghost" data-a="paste"><i class="fa-regular fa-clipboard"></i> Paste</button><button type="button" class="wf-ghost" data-a="clear"><i class="fa-regular fa-trash-can"></i> Clear</button></div></section>' +
            '<section class="wf-card"><div class="wf-lab">Your language <small>meanings and Exam 2 use it</small></div>' + langBtn() + '</section>' +
            '<div class="wf-cta"><button type="button" class="wf-go" id="wf-start" data-a="start"' + (ws.length < MIN ? ' disabled' : '') + '><i class="fa-solid fa-play"></i> Start</button><p class="wf-hint" id="wf-hint">' + hintText(ws.length) + '</p></div>');
    }
    const countText = (n) => n + ' word' + (n === 1 ? '' : 's') + (n > MAX ? ' · the first ' + MAX + ' will be used' : '');
    const hintText = (n) => n >= MIN ? 'About ' + Math.max(5, Math.round(Math.min(n, MAX) * 0.9) + 4) + ' minutes · works best with a microphone and camera' : 'Add at least ' + MIN + ' words to start';
    function onInput(e) {
        if (e.target.id === 'wf-ta') { S.text = e.target.value; LSs('wf_text', S.text); const n = parseWords(S.text).length; $('#wf-count').textContent = countText(n); $('#wf-hint').textContent = hintText(n); $('#wf-start').disabled = n < MIN; }
        if (e.target.dataset && e.target.dataset.in === 'spell') { /* typing only */ }
    }
    function onKey(e) { if (e.key === 'Escape') { if ($('#wf-sheet')) return langClose(); close(); } if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in) { e.preventDefault(); const b = $('[data-a="check"]', root); if (b) b.click(); } }
    function stopCam() { try { if (S.cam) S.cam.getTracks().forEach(t => t.stop()); } catch (e) { } S.cam = null; }

    async function start() {
        const ws = parseWords(S.text).slice(0, MAX); if (ws.length < MIN) return; LSs('wf_lang', S.lang); const L = langOf(S.lang), my = ++S.tok;
        main('<section class="wf-card wf-prep"><div class="wf-ring" id="wf-ring" style="--p:0"><b id="wf-pct">0%</b></div><h2>Your teacher is preparing ' + ws.length + ' words</h2><p>Meanings, sounds, examples and ' + esc(L.n) + ' translations.</p></section>');
        let items; try { items = await prepare(ws, L, (p) => { if (my !== S.tok) return; const r = $('#wf-ring'); if (r) { r.style.setProperty('--p', Math.round(p * 100)); $('#wf-pct').textContent = Math.round(p * 100) + '%'; } }); } catch (e) { items = []; }
        if (my !== S.tok) return;
        const ok = items.filter(i => i.tr); if (ok.length < Math.min(MIN, items.length) || ok.length < items.length / 2) {
            main('<section class="wf-card wf-prep"><div class="wf-bigic"><i class="fa-solid fa-wifi"></i></div><h2>We need the internet for translations</h2><p>Check your connection and try again. Your words are saved.</p><div class="wf-row c"><button class="wf-go" data-a="start"><i class="fa-solid fa-rotate"></i> Try again</button><button class="wf-ghost" data-a="back">Edit words</button></div></section>'); return;
        }
        S.items = ok; S.pts = 0; S.learnOk = 0; S.learnN = 0; S.e1 = []; S.e2 = []; S.skipped = items.length - ok.length; learnFlow();
    }

    /* ---------- learning: meet the words, then games with them ---------- */
    const GAMES = [['meet', 'Meet the words'], ['match', 'Match pairs'], ['listen', 'Listen and pick'], ['gap', 'Fill the gap'], ['build', 'Build the sentence'], ['spell', 'Spell it']];
    async function learnFlow() {
        S.step = 'learn'; const my = ++S.tok;
        for (let g = 0; g < GAMES.length; g++) {
            if (my !== S.tok) return; const id = GAMES[g][0]; const f = { meet, match, listen: hearPick, gap, build, spell }[id];
            const done = await f(my, g); if (my !== S.tok) return; if (done === 'skip') continue;
        }
        if (my !== S.tok) return; camIntro();
    }
    const head = (g, sub, p) => '<div class="wf-gh"><span class="wf-gn">' + (g + 1) + '/' + GAMES.length + '</span><div><h2>' + GAMES[g][1] + '</h2><p>' + sub + '</p></div></div><div class="wf-bar"><i style="width:' + Math.round(p * 100) + '%"></i></div>';
    const wait = (sel, ev) => new Promise(res => { const h = (e) => { const b = e.target.closest(sel); if (b) { root.removeEventListener('click', h, true); res(b); } }; root.addEventListener('click', h, true); });

    function award(n) { S.pts += n; S.learnOk += n > 0 ? 1 : 0; S.learnN += 1; }
    function ipaHtml(it) { return it.ipa ? '<span class="wf-ipa">' + esc(it.ipa) + '</span>' : ''; }

    async function meet(my, g) {
        const L = langOf(S.lang); let i = 0;
        const paint = () => {
            const it = S.items[i], t = it.tr;
            main(head(g, 'Read, listen, then say each word aloud.', i / S.items.length) +
                '<section class="wf-card wf-word"><div class="wf-w">' + esc(it.w) + '</div><div class="wf-p">' + ipaHtml(it) + (it.pos ? '<em>' + esc(it.pos) + '</em>' : '') + '<button class="wf-sp" data-a="hear" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></div>' +
                '<div class="wf-tr"><small>' + esc(L.f + ' ' + L.n) + '</small><b dir="' + (L.rtl ? 'rtl' : 'ltr') + '">' + esc(t.m) + '</b>' + (t.r && L.rom ? '<i>' + esc(t.r) + '</i>' : '') + (t.a && t.a.length ? '<div class="wf-alts">' + t.a.slice(0, 3).map(a => '<span>' + esc(a) + '</span>').join('') + '</div>' : '') + '</div>' +
                (it.def ? '<p class="wf-def">' + esc(it.def) + '</p>' : '') + '<blockquote class="wf-ex">' + esc(it.ex) + (it.exT ? '<small dir="' + (L.rtl ? 'rtl' : 'ltr') + '">' + esc(it.exT) + '</small>' : '') + '<button class="wf-sp s" data-a="hearex" aria-label="Listen to the sentence"><i class="fa-solid fa-volume-low"></i></button></blockquote>' +
                '<div class="wf-say"><button class="wf-mic" data-a="try"><i class="fa-solid fa-microphone"></i> Say it</button><span id="wf-heard" class="wf-heard" aria-live="polite"></span></div></section>' +
                '<div class="wf-nav"><button class="wf-ghost" data-a="prev"' + (i ? '' : ' disabled') + '><i class="fa-solid fa-arrow-left"></i> Back</button><button class="wf-go sm" data-a="next">' + (i === S.items.length - 1 ? 'Games <i class="fa-solid fa-flag-checkered"></i>' : 'Next <i class="fa-solid fa-arrow-right"></i>') + '</button></div>');
            sayEn(it.w);
        };
        paint();
        for (; ;) {
            const b = await wait('[data-a]'); if (my !== S.tok) return; const a = b.dataset.a, it = S.items[i];
            if (a === 'hear') sayEn(it.w); else if (a === 'hearex') sayEn(it.ex);
            else if (a === 'try') { const el = $('#wf-heard'), btn = b; btn.classList.add('rec'); if (el) el.textContent = 'Listening…'; const r = await listen('en-US', 7000); btn.classList.remove('rec'); if (my !== S.tok) return; if (r.na) el.textContent = 'Speech check is not available in this browser. Listen and repeat.'; else if (!r.alts.length) el.textContent = r.err === 'not-allowed' ? 'Allow the microphone to practise speaking.' : 'I did not catch that. Try again.'; else { const ok = same(r.alts[0], [it.w]) || r.alts.some(x => same(x, [it.w])); el.innerHTML = (ok ? '<i class="fa-solid fa-circle-check ok"></i> Clear! ' : '<i class="fa-solid fa-circle-info"></i> I heard “') + (ok ? '' : esc(r.alts[0]) + '”. Listen and try again.'); if (ok) award(1); } }
            else if (a === 'next') { if (i === S.items.length - 1) return; i++; paint(); }
            else if (a === 'prev') { if (i) { i--; paint(); } }
            else if (a === 'close') { return; }
        }
    }
    async function match(my, g) {
        const L = langOf(S.lang), set = shuf(S.items).slice(0, 6), left = shuf(set.map((x, k) => k)), right = shuf(set.map((x, k) => k)); let sel = -1, found = 0, miss = 0;
        main(head(g, 'Tap a word, then its meaning in ' + esc(L.n) + '.', 0) + '<div class="wf-pairs"><div id="wf-pl">' + left.map(k => '<button class="wf-pair" data-k="' + k + '" data-s="l">' + esc(set[k].w) + '</button>').join('') + '</div><div id="wf-pr">' + right.map(k => '<button class="wf-pair" data-k="' + k + '" data-s="r" dir="' + (L.rtl ? 'rtl' : 'ltr') + '">' + esc(set[k].tr.m) + '</button>').join('') + '</div></div>');
        while (found < set.length) {
            const b = await wait('.wf-pair:not(.gone)'); if (my !== S.tok) return; const side = b.dataset.s, k = +b.dataset.k;
            if (side === 'l') { root.querySelectorAll('.wf-pair[data-s="l"]').forEach(x => x.classList.remove('on')); b.classList.add('on'); sel = k; sayEn(set[k].w); continue; }
            if (sel < 0) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); continue; }
            if (sel === k) { root.querySelectorAll('.wf-pair[data-k="' + k + '"]').forEach(x => { x.classList.add('gone'); x.classList.remove('on'); }); found++; award(1); sel = -1; const bar = $('.wf-bar i'); if (bar) bar.style.width = Math.round(found / set.length * 100) + '%'; }
            else { miss++; award(0); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450); }
        }
        await sleep(500); return 'ok';
    }
    function options(it, pool, key, n) { const o = shuf(pool.filter(x => x !== it && x[key] && x[key] !== it[key])).slice(0, n - 1); return shuf([it].concat(o)); }
    /* a missed word is never repeated at once: it comes back a few words later */
    async function drive(my, list, ask, gapN, maxTries) {
        const q = list.map(it => ({ it, n: 0 })), total = list.length; let done = 0;
        while (q.length) {
            const e = q.shift(); e.n++; const ok = await ask(e.it, e.n, done, total, e.n >= maxTries); if (my !== S.tok) return false;
            if (ok || e.n >= maxTries) done++; else q.splice(Math.min(gapN, q.length), 0, e);
        }
        return true;
    }
    const again = (n, last) => n > 1 ? '<span class="wf-tag">' + (last ? 'Last chance' : 'Second chance') + '</span>' : '';
    async function quiz(my, g, sub, list, build, spoken) {
        return drive(my, list, async (it, n, done, total) => {
            if (my !== S.tok) return false; const d = build(it);
            main(head(g, sub, done / total) + '<section class="wf-card wf-q">' + again(n, n > 1) + d.prompt + '<div class="wf-opts" id="wf-opts">' + d.opts.map((o, k) => '<button class="wf-opt" data-k="' + k + '" ' + (o.rtl ? 'dir="rtl"' : '') + '>' + esc(o.t) + '</button>').join('') + '</div><div id="wf-fb" class="wf-fb" aria-live="polite"></div></section>');
            if (spoken) sayEn(it.w);
            for (; ;) {
                const b = await wait('.wf-opt:not(.off), [data-a="hear"]'); if (my !== S.tok) return false; if (b.dataset.a === 'hear') { sayEn(it.w); continue; }
                const k = +b.dataset.k, good = d.opts[k].ok; root.querySelectorAll('.wf-opt').forEach(x => x.classList.add('off'));
                if (good) { b.classList.add('ok'); award(1); $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-check"></i> Correct'; await sleep(650); return true; }
                b.classList.add('bad'); const ci = d.opts.findIndex(o => o.ok); const cb = root.querySelector('.wf-opt[data-k="' + ci + '"]'); if (cb) cb.classList.add('ok'); award(0);
                $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-info"></i> It was <b>' + esc(d.opts[ci].t) + '</b>. We will try it again soon.'; if (spoken) sayEn(it.w); await sleep(1700); return false;
            }
        }, 5, 2);
    }
    async function hearPick(my, g) {
        const L = langOf(S.lang), list = shuf(S.items).slice(0, 8);
        return quiz(my, g, 'Hear the word, then choose its meaning in ' + esc(L.n) + '.', list, (it) => ({ prompt: '<button class="wf-bigplay" data-a="hear" aria-label="Play the word"><i class="fa-solid fa-volume-high"></i></button><p class="wf-qp">What does this word mean?</p>', opts: options(it, S.items, 'tr', 4).map(o => ({ t: o.tr.m, ok: o === it, rtl: L.rtl })) }), true);
    }
    function blank(it) {
        const w = it.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); let re = new RegExp('\\b' + w + '\\b', 'i'); if (re.test(it.ex)) return it.ex.replace(re, '_____');
        if (it.w.indexOf(' ') < 0 && it.w.length > 4) { re = new RegExp('\\b' + w.slice(0, -2) + '\\w*', 'i'); if (re.test(it.ex)) return it.ex.replace(re, '_____'); } return '';
    }
    async function gap(my, g) {
        const list = shuf(S.items).filter(it => blank(it)).slice(0, 6); if (list.length < 2) return 'skip';
        return quiz(my, g, 'Choose the word that fits the sentence.', list, (it) => ({ prompt: '<p class="wf-sent">' + esc(blank(it)) + '</p>', opts: options(it, S.items, 'w', 4).map(o => ({ t: o.w, ok: o === it })) }), false);
    }
    async function build(my, g) {
        const list = shuf(S.items).filter(it => { const n = it.ex.split(' ').length; return n >= 4 && n <= 15; }).slice(0, 4); if (list.length < 2) return 'skip';
        return drive(my, list, async (it, n, done, total) => {
            const toks = it.ex.split(' '); let order = shuf(toks.map((x, k) => k)); if (order.join() === toks.map((x, k) => k).join()) order = order.reverse(); let got = [];
            const paint = () => main(head(g, 'Tap the words in the right order.', done / total) + '<section class="wf-card wf-q">' + again(n, n > 1) + (it.exT ? '<p class="wf-qp">' + esc(it.exT) + '</p>' : '') + '<div class="wf-built" id="wf-built">' + (got.length ? got.map(k => '<button class="wf-chip" data-k="' + k + '" data-w="b">' + esc(toks[k]) + '</button>').join('') : '<span class="wf-ph">Your sentence</span>') + '</div><div class="wf-bank">' + order.filter(k => got.indexOf(k) < 0).map(k => '<button class="wf-chip" data-k="' + k + '" data-w="t">' + esc(toks[k]) + '</button>').join('') + '</div><div id="wf-fb" class="wf-fb"></div><div class="wf-row c"><button class="wf-ghost" data-a="reset">Reset</button><button class="wf-go sm" data-a="check">Check</button></div></section>');
            paint();
            for (; ;) {
                const b = await wait('.wf-chip, [data-a="check"], [data-a="reset"]'); if (my !== S.tok) return false;
                if (b.dataset.w === 't') { got.push(+b.dataset.k); paint(); } else if (b.dataset.w === 'b') { got = got.filter(k => k !== +b.dataset.k); paint(); } else if (b.dataset.a === 'reset') { got = []; paint(); }
                else if (b.dataset.a === 'check') {
                    const ok = got.length === toks.length && got.map(k => toks[k]).join(' ') === toks.join(' ');
                    if (ok) { award(1); $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-check"></i> Perfect'; sayEn(it.ex); await sleep(1500); return true; }
                    award(0); $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-info"></i> Correct sentence: <b>' + esc(it.ex) + '</b>'; await sleep(2600); return false;
                }
            }
        }, 3, 2);
    }
    async function spell(my, g) {
        const list = shuf(S.items).filter(it => it.w.length <= 16).slice(0, 6); if (list.length < 2) return 'skip';
        return drive(my, list, async (it, n, done, total) => {
            main(head(g, 'Listen, then type the word.', done / total) + '<section class="wf-card wf-q">' + again(n, n > 1) + '<button class="wf-bigplay" data-a="hear" aria-label="Play the word"><i class="fa-solid fa-volume-high"></i></button><p class="wf-qp">Type what you hear</p><input class="wf-in" data-in="spell" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the word" placeholder="Type here"><div id="wf-fb" class="wf-fb"></div><div class="wf-row c"><button class="wf-ghost" data-a="hint">Hint</button><button class="wf-go sm" data-a="check">Check</button></div></section>');
            sayEn(it.w); const inp = $('.wf-in'); if (inp && !matchMedia('(pointer:coarse)').matches) inp.focus();
            for (; ;) {
                const b = await wait('[data-a="hear"], [data-a="check"], [data-a="hint"]'); if (my !== S.tok) return false;
                if (b.dataset.a === 'hear') sayEn(it.w); else if (b.dataset.a === 'hint') $('#wf-fb').innerHTML = (it.ipa ? esc(it.ipa) + ' · ' : '') + esc(it.w.slice(0, 1)) + '… (' + it.w.length + ' letters)';
                else { const v = ($('.wf-in').value || '').trim().toLowerCase(); if (v === it.w.toLowerCase()) { award(1); $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-check"></i> Spelled right'; await sleep(900); return true; } award(0); $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-info"></i> It is <b>' + esc(it.w) + '</b>'; sayEn(it.w); await sleep(2000); return false; }
            }
        }, 3, 2);
    }

    /* ---------- the camera and the two voice exams ---------- */
    function camIntro() {
        S.step = 'e1'; const my = ++S.tok;
        main('<section class="wf-card wf-hero"><div class="wf-teach"><div class="wf-orb"><i></i><i></i><u></u></div></div><h2>Now show your teacher</h2><p>Turn your camera on and say the words aloud. In Exam 1 your teacher says each English word and you say its meaning in <b>' + esc(langOf(S.lang).n) + '</b>. In Exam 2 your teacher says the ' + esc(langOf(S.lang).n) + ' word and you say it in English.</p><p class="wf-priv"><i class="fa-solid fa-lock"></i> Your camera stays on your device. Nothing is recorded or sent.</p><div class="wf-row c"><button class="wf-go" data-a="cam"><i class="fa-solid fa-video"></i> Turn on camera</button><button class="wf-ghost" data-a="nocam">Continue without camera</button></div></section>');
        (async () => { const b = await wait('[data-a="cam"], [data-a="nocam"]'); if (my !== S.tok) return; if (b.dataset.a === 'cam') { try { S.cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false }); } catch (e) { S.cam = null; S.camErr = 1; } } exam(1, my); })();
    }
    function examFrame(n, k, total, L) {
        const e1 = n === 1;
        return '<div class="wf-gh"><span class="wf-gn">' + n + '/2</span><div><h2>Exam ' + n + ': ' + (e1 ? 'say the meaning' : 'say it in English') + '</h2><p>' + (e1 ? 'Your teacher says an English word. Say its meaning in ' + esc(L.n) + '.' : 'Your teacher says a ' + esc(L.n) + ' word. Say it in English.') + '</p></div></div><div class="wf-bar"><i style="width:' + Math.round(k / total * 100) + '%"></i></div>' +
            '<section class="wf-stage"><div class="wf-cam' + (S.cam ? '' : ' off') + '" id="wf-cam">' + (S.cam ? '<video id="wf-vid" muted playsinline autoplay></video>' : '<span>' + (S.camErr ? 'Camera blocked' : 'No camera') + '</span>') + '</div><div class="wf-teach lg" id="wf-teach"><div class="wf-orb"><i></i><i></i><u></u></div></div></section>' +
            '<section class="wf-card wf-ask"><div class="wf-cnt">Word ' + (k + 1) + ' of ' + total + '</div><div class="wf-prompt" id="wf-prompt" aria-live="polite">…</div><div class="wf-state" id="wf-state"></div><div id="wf-fb" class="wf-fb"></div>' +
            '<div class="wf-row c"><button class="wf-mic" data-a="mic" id="wf-micb"><i class="fa-solid fa-microphone"></i> Speak</button><button class="wf-ghost" data-a="repeat"><i class="fa-solid fa-rotate-left"></i> Repeat</button><button class="wf-ghost" data-a="skip">Skip</button></div>' +
            '<div class="wf-typed"><input class="wf-in" data-in="ans" id="wf-ans" autocomplete="off" spellcheck="false" aria-label="Or type your answer" placeholder="Or type your answer"><button class="wf-go sm" data-a="check">Check</button></div></section>';
    }
    async function exam(n, my) {
        S.step = n === 1 ? 'e1' : 'e2'; const L = langOf(S.lang), e1 = n === 1, rec = e1 ? S.e1 : S.e2; let first = true;
        const ok = await drive(my, shuf(S.items), async (it, tryNo, done, total, last) => {
            if (my !== S.tok) return false; main(examFrame(n, done, total, L)); attachCam();
            const cnt = $('.wf-cnt'); if (cnt && tryNo > 1) cnt.innerHTML = 'Word ' + (done + 1) + ' of ' + total + ' <span class="wf-tag">' + (last ? 'Last chance' : 'Second chance') + '</span>';
            const spokenLabel = e1 ? it.w : it.tr.m, targets = e1 ? [it.tr.m].concat(it.tr.a || []) : [it.w], ansLang = e1 ? L.sp : 'en-US';
            const setP = (t, st) => { const p = $('#wf-prompt'); if (p) { p.textContent = t; p.dir = (!e1 && L.rtl) ? 'rtl' : 'ltr'; } const s = $('#wf-state'); if (s) s.textContent = st || ''; };
            const say = () => e1 ? sayEn(it.w) : sayNative(it.tr.m, L);
            setP(spokenLabel, 'Your teacher is speaking\u2026'); const teach = $('#wf-teach'); if (teach) teach.classList.add('talk');
            if (first) { first = false; await sayEn(e1 ? 'Exam one. I say an English word, and you tell me its meaning in ' + L.n + '.' : 'Exam two. I say the word in ' + L.n + ', and you tell me the English word.'); if (my !== S.tok) return false; }
            await say(); if (my !== S.tok) return false; if (teach) teach.classList.remove('talk');
            let heard = '', empties = 0, skipped = false;
            for (; ;) {
                const mic = !S.noSR; setP(spokenLabel, mic ? 'Your turn. Speak now\u2026' : 'Your turn. Type your answer.'); const mb = $('#wf-micb'); if (mb && mic) mb.classList.add('rec');
                const lp = mic ? listen(ansLang, 9000) : null, act = wait('[data-a="check"], [data-a="skip"], [data-a="repeat"], [data-a="mic"]');
                const r = await Promise.race([lp ? lp.then(x => ({ s: x })) : new Promise(() => { }), act.then(b => ({ b }))]); if (my !== S.tok) return false; if (mb) mb.classList.remove('rec');
                if (r.b) { stopAll(); const a = r.b.dataset.a; if (a === 'skip') { skipped = true; break; } if (a === 'repeat') { await say(); continue; } if (a === 'mic') continue; heard = ($('#wf-ans').value || '').trim(); if (!heard) continue; break; }
                const sr = r.s; if (sr.na) { S.noSR = true; continue; } if (sr.err === 'not-allowed' || sr.err === 'service-not-allowed') { S.noSR = true; $('#wf-fb').innerHTML = 'Microphone is blocked. Type your answers instead.'; continue; }
                if (!sr.alts.length) { if (empties++ < 1) { $('#wf-fb').textContent = 'I did not hear you. Once more.'; continue; } skipped = true; break; }
                heard = sr.alts.find(x => same(x, targets)) || sr.alts[0]; break;
            }
            const good = !skipped && same(heard, targets);
            if (good) { $('#wf-fb').innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + esc(heard); await sayEn(['Correct!', 'Great!', 'Well done!', 'Perfect!'][done % 4]); rec.push({ w: it.w, ok: true, tries: tryNo }); return true; }
            $('#wf-fb').innerHTML = skipped ? '<i class="fa-solid fa-forward"></i> Skipped' : '<i class="fa-solid fa-circle-xmark"></i> I heard \u201c' + esc(heard) + '\u201d';
            if (tryNo >= 2) { const ans = e1 ? it.tr.m : it.w; $('#wf-fb').innerHTML += '<br><i class="fa-solid fa-circle-info"></i> Answer: <b>' + esc(ans) + '</b>'; await (e1 ? sayNative(it.tr.m, L) : sayEn(it.w)); await sleep(900); } else { await sayEn('No problem. We will come back to it.'); }
            if (last) rec.push({ w: it.w, ok: false, tries: tryNo });
            return false;
        }, 4, 3);
        if (!ok || my !== S.tok) return; if (e1) { await sayEn('Exam one is complete. Now exam two.'); exam(2, my); } else results();
    }
    function attachCam() { const v = $('#wf-vid'); if (v && S.cam) { v.srcObject = S.cam; v.play().catch(() => { }); } }

    /* ---------- results and XP ---------- */
    function award_() {
        const c1 = S.e1.filter(x => x.ok).length, c2 = S.e2.filter(x => x.ok).length; let pts = S.pts + c1 * 10 + c2 * 15 + 20; pts = Math.min(pts, 400);
        const day = new Date().toISOString().slice(0, 10); let used = 0; try { const o = JSON.parse(LSg('wf_day', '{}')); if (o.d === day) used = o.n || 0; } catch (e) { }
        const give = Math.max(0, Math.min(pts, DAY_CAP - used)); if (give > 0) { try { const u = U(); u.gamePts = (u.gamePts || 0) + give; u.examLog = u.examLog || {}; const e = u.examLog['wordforge:exam'] || { n: 0, best: 0 }; e.n++; e.best = Math.max(e.best, Math.round((c1 + c2) / (2 * S.items.length) * 100)); u.examLog['wordforge:exam'] = e; if (typeof pfFeed === 'function') pfFeed('game', 'Word Forge: ' + S.items.length + ' words, +' + give + ' XP'); if (typeof pfSave === 'function') pfSave(); try { if (window.LRXP) window.LRXP.earn('cards'); } catch (x) { } } catch (e) { } LSs('wf_day', JSON.stringify({ d: day, n: used + give })); }
        return { give, pts, capped: give < pts };
    }
    async function results() {
        S.step = 'res'; stopCam(); const L = langOf(S.lang), a = award_(), c1 = S.e1.filter(x => x.ok).length, c2 = S.e2.filter(x => x.ok).length, n = S.items.length, pc = Math.round((c1 + c2) / (2 * n) * 100);
        const miss = S.items.filter(it => { const x = S.e1.find(q => q.w === it.w), y = S.e2.find(q => q.w === it.w); return !(x && x.ok) || !(y && y.ok); });
        main('<section class="wf-card wf-res"><div class="wf-ring big" style="--p:' + pc + '"><b>' + pc + '%</b></div><h2>' + (pc >= 85 ? 'Outstanding!' : pc >= 60 ? 'Well done!' : 'Good start!') + '</h2><p>' + (pc >= 85 ? 'You really know these words.' : pc >= 60 ? 'Most of the words are yours now.' : 'Practise the tricky words once more and they will stick.') + '</p><div class="wf-xp"><i class="fa-solid fa-bolt"></i> +' + a.give + ' XP' + (a.capped ? '<small>daily limit reached</small>' : '') + '</div>' +
            '<div class="wf-sc"><div><b>' + c1 + '/' + n + '</b><small>Exam 1 · meanings</small></div><div><b>' + c2 + '/' + n + '</b><small>Exam 2 · English</small></div></div></section>' +
            '<section class="wf-card"><div class="wf-lab">Your words</div><ul class="wf-list">' + S.items.map(it => { const x = S.e1.find(q => q.w === it.w), y = S.e2.find(q => q.w === it.w); return '<li><b>' + esc(it.w) + '</b><span dir="' + (L.rtl ? 'rtl' : 'ltr') + '">' + esc(it.tr.m) + '</span><i class="' + (x && x.ok ? 'ok' : 'bad') + '"></i><i class="' + (y && y.ok ? 'ok' : 'bad') + '"></i></li>'; }).join('') + '</ul></section>' +
            '<div class="wf-cta"><div class="wf-row c">' + (miss.length ? '<button class="wf-go" data-a="again"><i class="fa-solid fa-arrows-rotate"></i> Practise ' + miss.length + ' tricky word' + (miss.length > 1 ? 's' : '') + '</button>' : '') + '<button class="wf-ghost" data-a="saveall"><i class="fa-regular fa-star"></i> Save to My words</button><button class="wf-ghost" data-a="new">New words</button></div></div>');
        S.miss = miss.map(x => x.w);
        const t = $('.wf-res'); if (t) sayEn(pc >= 60 ? 'Well done. You earned ' + a.give + ' experience points.' : 'Good start. Let us practise the tricky words again.');
    }

    /* ---------- events ---------- */
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
        if (a === 'close') return close();
        if (S.step === 'setup' || S.step === 'res' || a === 'back') {
            if (false) { }
            else if (a === 'sample') { S.text = SAMPLE.join('\n'); LSs('wf_text', S.text); setup(); }
            else if (a === 'clear') { S.text = ''; LSs('wf_text', ''); setup(); const t = $('#wf-ta'); if (t) t.focus(); }
            else if (a === 'paste') { try { navigator.clipboard.readText().then(t => { if (t) { S.text = (S.text ? S.text.trim() + '\n' : '') + t; LSs('wf_text', S.text); setup(); } }).catch(() => { const t = $('#wf-ta'); if (t) t.focus(); }); } catch (x) { const t = $('#wf-ta'); if (t) t.focus(); } }
            else if (a === 'start') start();
            else if (a === 'back') { S.tok++; setup(); }
            else if (a === 'new') { S.text = ''; LSs('wf_text', ''); setup(); }
            else if (a === 'again') { S.text = (S.miss || []).join('\n'); setup(); setTimeout(start, 0); }
            else if (a === 'saveall') { let n = 0; S.items.forEach(it => { try { if (typeof saveWord === 'function') { saveWord(it.w); n++; } } catch (x) { } }); b.innerHTML = '<i class="fa-solid fa-check"></i> Saved ' + n; b.disabled = true; }
        }
    }
    function open() {
        shell(); S.text = LSg('wf_text', ''); const sl = U().xLang || LSg('wf_lang', ''), u = U(); S.lang = (sl && langs().some(l => l.c === sl)) ? sl : (langs().some(l => l.c === u.xLang) ? u.xLang : (langs().some(l => l.c === 'uz') ? 'uz' : langs()[0].c));
        root.classList.add('open'); document.documentElement.classList.add('wf-lock'); S.tok++; setup(); try { history.pushState({ wf: 1 }, ''); } catch (e) { }
        try { const t = $('#wf-ta'); if (t && !matchMedia('(pointer:coarse)').matches) t.focus(); } catch (e) { }
    }
    function close(fromPop) { S.tok++; stopAll(); stopCam(); if (root) root.classList.remove('open'); document.documentElement.classList.remove('wf-lock'); if (!fromPop) { try { if (history.state && history.state.wf) history.back(); } catch (e) { } } }
    addEventListener('popstate', () => { if (root && root.classList.contains('open')) close(true); });
    window.WF = { open, close, _s: S, _parse: parseWords, _same: same, _blank: blank };
})();

