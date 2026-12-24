
/* ===== Words in every game: 14 languages and "tap any word"
   · English stays the main language; the learner's language (one of 14, the same one as in the Dictionary) shows the meaning.
   · In any game, tap a word (or hold a button) and a card opens: the meaning in the learner's language, the IPA transcription,
     British and American voices with speed, the English meaning, an example sentence, and "save to My words".
   · LRG.t(en, uz) gives a game's translation line in the learner's language (Uzbek comes with the game's own data). ===== */
(function () {
    'use strict';
    if (window.LRG) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    const W = () => window.LRW || null;
    const LANGS = () => (W() && W().langs) || [{ c: 'uz', n: 'Uzbek', f: '🇺🇿', sp: 'uz-UZ' }, { c: 'ru', n: 'Russian', f: '🇷🇺', sp: 'ru-RU' }];
    const byC = (c) => LANGS().find(l => l.c === c);
    function lang() { let c = ''; try { c = window.LRWX && LRWX.main ? LRWX.main() : ''; } catch (e) { } return byC(c) || byC('uz') || LANGS()[0]; }
    function setLang(c) { try { if (window.LRWX && LRWX.pick) LRWX.pick(c, 'game'); else { const u = U(); u.xLang = c; u.fcLang = c; pfSave(); } } catch (e) { } retranslate(); paintLangBtns(); }
    const TR = new Map();
    function trNow(en, c) { if (/^[A-Z][A-Z\s'-]*$/.test(en)) en = en.toLowerCase(); const k = c + '|' + String(en).toLowerCase(); if (TR.has(k)) return TR.get(k); try { const h = W() && W().hit(en, c); if (h && h.m) { TR.set(k, h); return h; } } catch (e) { } return null; }
    const pend = new Map();
    function tr(en, c) {
        if (/^[A-Z][A-Z\s'-]*$/.test(en)) en = en.toLowerCase();
        const k = c + '|' + String(en).toLowerCase(); const h = trNow(en, c); if (h) return Promise.resolve(h);
        if (pend.has(k)) return pend.get(k);
        const p = (W() ? W().tr(en, c) : Promise.resolve(null)).then(r => { pend.delete(k); if (r && r.m) TR.set(k, r); return r; }).catch(() => { pend.delete(k); return null; });
        pend.set(k, p); return p;
    }
    /* a translation line inside a game: <span class="lrg-t"> that fills in when the translation arrives */
    function t(en, uz) {
        const L = lang(); en = String(en || ''); uz = String(uz || '');
        let txt = '';
        if (L.c === 'uz' && uz) txt = uz; else { const h = trNow(en, L.c); txt = h ? h.m : (uz && L.c === 'uz' ? uz : '…'); if (!h && en) tr(en, L.c).then(r => fill(en, L.c, r)); }
        return '<span class="lrg-t" data-en="' + esc(en) + '" data-uz="' + esc(uz) + '" lang="' + L.c + '"' + (L.rtl ? ' dir="rtl"' : '') + '>' + esc(txt) + '</span>';
    }
    /* plain text (toasts, voice): what we have now */
    function ts(en, uz) { const L = lang(); if (L.c === 'uz' && uz) return uz; const h = trNow(en, L.c); if (!h) tr(en, L.c); return h ? h.m : (uz || ''); }
    function fill(en, c, r) { D.querySelectorAll('.lrg-t[lang="' + c + '"]').forEach(s => { if (s.dataset.en.toLowerCase() === en.toLowerCase()) s.textContent = r && r.m ? r.m : (s.dataset.uz || '—'); }); }
    function retranslate() {
        const L = lang();
        D.querySelectorAll('.lrg-t').forEach(s => {
            const en = s.dataset.en, uz = s.dataset.uz; s.setAttribute('lang', L.c); if (L.rtl) s.setAttribute('dir', 'rtl'); else s.removeAttribute('dir');
            if (L.c === 'uz' && uz) { s.textContent = uz; return; }
            const h = trNow(en, L.c); s.textContent = h ? h.m : '…'; if (!h) tr(en, L.c).then(r => fill(en, L.c, r));
        });
        try { window.dispatchEvent(new CustomEvent('lrg-lang', { detail: L.c })); } catch (e) { }
    }

    /* ---------- the language button in every game's top bar ---------- */
    function langBtn() { const L = lang(); return '<button type="button" class="lrg-lb" data-lrg="langs" aria-label="Translation language: ' + esc(L.n) + '" title="Translation language"><i>' + L.f + '</i><b>' + esc(L.c.toUpperCase()) + '</b></button>'; }
    function paintLangBtns() { const L = lang(); D.querySelectorAll('.lrg-lb').forEach(b => { b.innerHTML = '<i>' + L.f + '</i><b>' + esc(L.c.toUpperCase()) + '</b>'; b.setAttribute('aria-label', 'Translation language: ' + L.n); }); }
    function addLangBtn() {
        const top = D.querySelector('#kg .kg-top'); if (top && !top.querySelector('.lrg-lb')) { const x = top.querySelector('.kg-tt'); if (x) x.insertAdjacentHTML('afterend', langBtn()); else top.insertAdjacentHTML('beforeend', langBtn()); hintOnce(); }
        const lt = D.querySelector('#lf .lf-top'); if (lt && !lt.querySelector('.lrg-lb')) { const x = lt.querySelector('#lf-voice'); if (x) x.insertAdjacentHTML('beforebegin', langBtn()); hintOnce(); }
    }
    function hintOnce() { if (LS.get('lrg_hint') === '1') return; LS.set('lrg_hint', '1'); setTimeout(() => toast('Tip: tap any English word to see its meaning, sound and example'), 1200); }
    function toast(m) { let el = $('lrg-toast'); if (!el) { el = D.createElement('div'); el.id = 'lrg-toast'; el.className = 'lrg-toast'; el.setAttribute('role', 'status'); D.body.appendChild(el); } el.textContent = m; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3600); }
    let KEEP = '';
    function langSheet() {
        KEEP = CUR; closeCard(); pauseGame();
        LRLP.reg('lrg', { title: 'Translation language', sub: 'English stays the main language. Meanings show in:', pick: (c) => { setLang(c); const w = CUR || KEEP; KEEP = ''; closeCard(true); if (w) open(w); else toast('Meanings now in ' + lang().n); }, done: (p) => { if (!p) { KEEP = ''; closeCard(); } } });
        LRLP.open('lrg');
    }

    /* ---------- the word card ---------- */
    const INFO = new Map();
    async function info(w) {
        const k = w.toLowerCase(); if (INFO.has(k)) return INFO.get(k);
        const p = (async () => {
            const o = { w, ipa: '', uk: '', us: '', pos: '', def: '', ex: '' };
            const forms = [k]; if (/ies$/.test(k)) forms.push(k.slice(0, -3) + 'y'); if (/es$/.test(k)) forms.push(k.slice(0, -2)); if (/s$/.test(k)) forms.push(k.slice(0, -1)); if (/ed$/.test(k)) forms.push(k.slice(0, -2), k.slice(0, -1)); if (/ing$/.test(k)) forms.push(k.slice(0, -3), k.slice(0, -3) + 'e');
            for (const f of forms) {
                try {
                    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 5000);
                    const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(f), { signal: ctl.signal }); clearTimeout(to);
                    if (!r.ok) continue; const d = await r.json(); if (!Array.isArray(d) || !d.length) continue;
                    const ph = []; d.forEach(e => (e.phonetics || []).forEach(x => ph.push(x)));
                    o.ipa = (d.find(e => e.phonetic) || {}).phonetic || ((ph.find(x => x.text) || {}).text) || '';
                    o.uk = (ph.find(x => /-uk\.mp3$/.test(x.audio || '')) || {}).audio || ''; o.us = (ph.find(x => /-us\.mp3$/.test(x.audio || '')) || {}).audio || '';
                    const ms = []; d.forEach(e => (e.meanings || []).forEach(m => ms.push(m)));
                    const m = ms[0] || {}; o.pos = m.partOfSpeech || '';
                    const dd = (m.definitions || [])[0] || {}; o.def = dd.definition || '';
                    for (const mm of ms) { const x = (mm.definitions || []).find(z => z.example && z.example.length < 140); if (x) { o.ex = x.example; break; } }
                    if (f !== k) o.base = f;
                    break;
                } catch (e) { }
            }
            if ((!o.ex || !o.def || !o.ipa) && aiOk()) {
                try {
                    const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() },
                        body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .2, max_tokens: 160, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You help English learners. For the given English word reply JSON only: {"ipa":"British IPA with slashes","pos":"noun|verb|adjective|adverb|other","def":"a short simple English meaning","ex":"one short natural example sentence with the word"}' }, { role: 'user', content: k }] }) });
                    if (r.ok) { const j = await r.json(); const x = JSON.parse(j.choices[0].message.content || '{}'); o.ipa = o.ipa || String(x.ipa || '').slice(0, 40); o.pos = o.pos || String(x.pos || '').slice(0, 20); o.def = o.def || String(x.def || '').slice(0, 200); o.ex = o.ex || String(x.ex || '').slice(0, 160); }
                } catch (e) { }
            }
            return o;
        })();
        INFO.set(k, p); p.then(o => { if (!o.def && !o.ipa) INFO.delete(k); });
        return p;
    }
    function aiOk() { try { return typeof aiReady === 'function' && !!aiReady() && typeof lrAIFetch === 'function'; } catch (e) { return false; } }
    const speed = () => +LS.get('lrg_sp', '1') || 1;
    let AU = null;
    function stopVoice() { try { if (AU) AU.pause(); } catch (e) { } AU = null; try { speechSynthesis.cancel(); } catch (e) { } D.querySelectorAll('#lrg-card .lrg-pl.on').forEach(b => b.classList.remove('on')); }
    function speak(text, accent, url, btn) {
        stopVoice(); if (btn) btn.classList.add('on'); const done = () => { if (btn) btn.classList.remove('on'); };
        const sp = speed();
        if (url) { const a = new Audio(url); AU = a; a.playbackRate = sp; try { a.preservesPitch = true; } catch (e) { } a.onended = done; a.onerror = () => { done(); speak(text, accent, '', btn); }; a.play().catch(() => { done(); speak(text, accent, '', btn); }); return; }
        try {
            const u = new SpeechSynthesisUtterance(text); u.lang = accent === 'us' ? 'en-US' : 'en-GB';
            const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(u.lang.toLowerCase())); if (vs[0]) u.voice = vs.find(v => /google|natural|neural/i.test(v.name)) || vs[0];
            u.rate = Math.max(.5, Math.min(2, .92 * sp)); u.onend = done; u.onerror = done; speechSynthesis.speak(u);
        } catch (e) { done(); }
    }
    function sayTr(text, L, btn) { stopVoice(); try { const u = new SpeechSynthesisUtterance(text); u.lang = L.sp || L.c; const v = W() && W().voice ? W().voice(L) : null; if (v) u.voice = v; u.rate = .95 * speed(); if (btn) { btn.classList.add('on'); u.onend = () => btn.classList.remove('on'); } speechSynthesis.speak(u); } catch (e) { } }
    const PL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>';
    let CUR = '', paused = false;
    function pauseGame() { try { if (window.KGX && window.KG && KG.id && KG.g && KG.g.playing && KG.g.playing() && !KG.paused) { KGX.pause(); paused = true; } } catch (e) { } try { if (window.LRLF && LRLF._hush) LRLF._hush(); } catch (e) { } }
    async function open(word) {
        word = String(word || '').replace(/[’]/g, "'").replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '');
        if (!/^[A-Za-z][A-Za-z'-]{0,30}$/.test(word)) return;
        if (!D.querySelector('#lrg-card')) try { cardSt = history.state; } catch (e) { }
        if (/^(i|a)$/i.test(word) === false && word.length < 2) return;
        closeCard(true); CUR = word; pauseGame();
        const L = lang(), saved = (U().savedWords || []).some(x => String(x).toLowerCase() === word.toLowerCase());
        const el = D.createElement('div'); el.id = 'lrg-card'; el.className = 'lrg-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lrg-w');
        el.innerHTML = '<div class="lrg-bd" data-lrg="close"></div><div class="lrg-card"><div class="lrg-grab"></div>' +
            '<div class="lrg-top"><div class="lrg-wd"><h3 id="lrg-w">' + esc(word.toLowerCase()) + '</h3><p class="lrg-ipa" id="lrg-ipa"><span class="lrg-sk"></span></p></div><button type="button" class="lrg-x" data-lrg="close" aria-label="Close">✕</button></div>' +
            '<div class="lrg-voice"><button type="button" class="lrg-pl" data-lrg="say" data-a="uk">' + PL + '<span>UK</span></button><button type="button" class="lrg-pl" data-lrg="say" data-a="us">' + PL + '<span>US</span></button>' +
            '<div class="lrg-spd" role="radiogroup" aria-label="Voice speed">' + ['0.5', '0.75', '1', '1.25'].map(s => '<button type="button" role="radio" data-lrg="spd" data-s="' + s + '" aria-checked="' + (+s === speed()) + '"' + (+s === speed() ? ' class="on"' : '') + '>' + s + '×</button>').join('') + '</div></div>' +
            '<div class="lrg-tr" id="lrg-tr"><button type="button" class="lrg-fl" data-lrg="langs" aria-label="Change language">' + L.f + '</button><div><small>' + esc(L.n) + '</small><b id="lrg-trm"' + (L.rtl ? ' dir="rtl"' : '') + '><span class="lrg-sk w"></span></b><em id="lrg-tra"></em></div><button type="button" class="lrg-pl sm" data-lrg="saytr" aria-label="Hear it in ' + esc(L.n) + '">' + PL + '</button></div>' +
            '<div class="lrg-sec" id="lrg-def"><span class="lrg-sk w"></span></div>' +
            '<div class="lrg-sec lrg-ex" id="lrg-ex" hidden></div>' +
            '<div class="lrg-act"><button type="button" class="lrg-btn' + (saved ? ' done' : '') + '" data-lrg="save" id="lrg-save">' + (saved ? '✓ In My words · tap to remove' : '＋ Save to My words') + '</button></div></div>';
        D.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
        const k = word;
        tr(word, L.c).then(r => { if (CUR !== k) return; const m = $('lrg-trm'), a = $('lrg-tra'); if (m) m.textContent = r && r.m ? r.m : 'needs the internet'; if (a) a.textContent = r && r.a && r.a.length ? r.a.slice(0, 3).join(' · ') : (r && r.r && L.rom ? r.r : ''); });
        const o = await info(word); if (CUR !== k || !$('lrg-card')) return;
        const ipa = $('lrg-ipa'); if (ipa) ipa.innerHTML = (o.ipa ? '<span>' + esc(o.ipa) + '</span>' : '<span class="lrg-mu">transcription not found</span>') + (o.pos ? '<i>' + esc(o.pos) + '</i>' : '') + (o.base ? '<i>from “' + esc(o.base) + '”</i>' : '');
        const df = $('lrg-def'); if (df) df.innerHTML = o.def ? '<small>Meaning</small><p>' + esc(o.def) + '</p>' : '<p class="lrg-mu">No English meaning found.</p>';
        const ex = $('lrg-ex'); if (ex && o.ex) { const re = new RegExp('\\b(' + (o.base || word).replace(/[^A-Za-z'-]/g, '') + '[a-z]*)', 'i'); ex.hidden = false; ex.innerHTML = '<small>Example</small><p>“' + esc(o.ex).replace(re, '<b>$1</b>') + '”</p><button type="button" class="lrg-pl sm" data-lrg="sayex" aria-label="Hear the example">' + PL + '</button>'; }
        el._o = o;
    }
    function closeCard(fast) {
        stopVoice();
        ['lrg-card', 'lrg-ls'].forEach(id => { const el = $(id); if (!el) return; el.id = ''; el.classList.remove('in'); setTimeout(() => el.remove(), fast ? 0 : 260); });
        CUR = '';
    }
    function onClick(e) {
        const b = e.target.closest('[data-lrg]'); if (!b) return false;
        const a = b.dataset.lrg, card = b.closest('.lrg-sheet');
        e.preventDefault(); e.stopPropagation();
        if (a === 'close') closeCard();
        else if (a === 'langs') langSheet();
        else if (a === 'pick') { setLang(b.dataset.c); const w = CUR || KEEP; KEEP = ''; closeCard(true); if (w) open(w); else toast('Meanings now in ' + lang().n); }
        else if (a === 'spd') { LS.set('lrg_sp', b.dataset.s); card.querySelectorAll('[data-lrg="spd"]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); try { window.dispatchEvent(new CustomEvent('lrg-speed')); } catch (er) { } }
        else if (a === 'say') { const o = (card && card._o) || {}; speak(CUR, b.dataset.a, b.dataset.a === 'us' ? o.us : o.uk, b); }
        else if (a === 'sayex') { const o = (card && card._o) || {}; if (o.ex) speak(o.ex, 'uk', '', b); }
        else if (a === 'saytr') { const m = $('lrg-trm'); if (m && m.textContent && m.textContent !== '…') sayTr(m.textContent, lang(), b); }
        else if (a === 'save') {
            const u = U(); u.savedWords = Array.isArray(u.savedWords) ? u.savedWords : []; const w = CUR.toLowerCase();
            const i = u.savedWords.findIndex(x => String(x).toLowerCase() === w);
            if (i >= 0 && b.classList.contains('done')) { u.savedWords.splice(i, 1); try { pfSave(); updateHeaderUI(); } catch (er) { } b.classList.remove('done'); b.textContent = '＋ Save to My words'; toast('Removed from My words'); return true; }
            if (i < 0) { u.savedWords.push(w); try { const d = typeof dayKey === 'function' ? dayKey() : new Date().toISOString().slice(0, 10); u.savedLog = u.savedLog || {}; u.savedLog[d] = (u.savedLog[d] || 0) + 1; pfFeed('save', 'Saved “' + w + '”'); } catch (er) { } try { pfSave(); updateHeaderUI(); } catch (er) { } }
            b.classList.add('done'); b.textContent = '✓ In My words · tap to remove'; toast('“' + w + '” saved · ' + u.savedWords.length.toLocaleString('en') + ' words');
            try { navigator.vibrate && navigator.vibrate(10); } catch (er) { }
        }
        return true;
    }

    /* ---------- tap a word in a game ---------- */
    const ZONE = '#kg, #lf, [class*="grx"]';
    const NOT = 'button, a, input, textarea, select, canvas, [onclick], [data-a], [data-x], [role="button"], .lrg-sheet, .kg-kb';
    function wordAt(x, y) {
        let node = null, off = 0;
        if (D.caretPositionFromPoint) { const p = D.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
        else if (D.caretRangeFromPoint) { const r = D.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
        if (!node || node.nodeType !== 3) return '';
        const s = node.textContent; let a = off, b = off;
        while (a > 0 && /[A-Za-z'’-]/.test(s[a - 1])) a--;
        while (b < s.length && /[A-Za-z'’-]/.test(s[b])) b++;
        const w = s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
        // the tap must really be on the word
        try { const r = D.createRange(); r.setStart(node, a); r.setEnd(node, b); const rc = r.getBoundingClientRect(); if (x < rc.left - 4 || x > rc.right + 4 || y < rc.top - 6 || y > rc.bottom + 6) return ''; } catch (e) { }
        return w;
    }
    const isEnglishEl = (el) => { const l = el && el.closest && el.closest('[lang]'); const c = l ? (l.getAttribute('lang') || '').toLowerCase() : 'en'; return !c || c.startsWith('en'); };
    let P = null, swallow = 0;
    /* everywhere else on the site: hold a word (or double-click it with a mouse) to open the same card and save it */
    const GNOT = 'input, textarea, select, canvas, video, [contenteditable=""], [contenteditable="true"], button, a, [role="button"], [role="tab"], [role="option"], label, summary, [onclick], [oncontextmenu], [data-noword], #bk-app, .lrg-sheet, #lrg-ls, .modal-backdrop-x';
    const freeEl = (el) => el && el.closest && !el.closest(GNOT) && !(el.isContentEditable);
    function down(e) {
        if (!e.isPrimary || e.target.closest('.lrg-sheet')) return;
        const z = e.target.closest(ZONE); if (!z && (e.pointerType === 'mouse' || !freeEl(e.target))) return;
        P = { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target, long: 0, z: !!z };
        clearTimeout(P.tm);
        P.tm = setTimeout(() => {
            if (!P) return; const w = isEnglishEl(P.el) ? wordAt(P.x, P.y) : '';
            if (w && w.length >= 2) { P.long = 1; swallow = Date.now(); try { navigator.vibrate && navigator.vibrate(12); } catch (x) { } open(w); }
        }, 480);
    }
    function move(e) { if (P && Math.hypot(e.clientX - P.x, e.clientY - P.y) > 10) { clearTimeout(P.tm); P = null; } }
    function up(e) {
        if (!P) return; clearTimeout(P.tm); const p = P; P = null;
        if (p.long || Date.now() - p.t > 450 || !p.z) return;
        if (p.el.closest(NOT) || !isEnglishEl(p.el)) return;
        const w = wordAt(e.clientX, e.clientY);
        if (w && w.length >= 2) { swallow = Date.now(); open(w); }
    }
    D.addEventListener('pointerdown', down, true);
    D.addEventListener('pointermove', move, true);
    D.addEventListener('pointerup', up, true);
    D.addEventListener('pointercancel', () => { if (P) clearTimeout(P.tm); P = null; }, true);
    D.addEventListener('click', (e) => { if (Date.now() - swallow < 500) { e.preventDefault(); e.stopPropagation(); swallow = 0; return; } onClick(e); }, true);
    D.addEventListener('contextmenu', (e) => { if (Date.now() - swallow < 900) e.preventDefault(); }, true);
    D.addEventListener('dblclick', (e) => {
        if (e.target.closest(ZONE) || !freeEl(e.target) || !isEnglishEl(e.target) || D.querySelector('#lrg-card')) return;
        const w = wordAt(e.clientX, e.clientY); if (!w || w.length < 2) return;
        try { const sel = window.getSelection(); sel && sel.removeAllRanges(); } catch (x) { } open(w);
    });
    D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (D.querySelector('#lrg-card, #lrg-ls'))) { e.stopPropagation(); closeCard(); } }, true);
    /* Android Back with a word card open closes only the card: the page or game under it stays, and its history step is put back */
    let cardSt = null;
    addEventListener('popstate', (e) => { if (!D.querySelector('#lrg-card, #lrg-ls')) return; e.stopImmediatePropagation(); closeCard(); try { history.pushState(cardSt, ''); } catch (x) { } });
    new MutationObserver(() => addLangBtn()).observe(D.body || D.documentElement, { childList: true, subtree: false });
    setInterval(addLangBtn, 1500);
    window.lrgT = (en, uz) => t(en, uz); window.lrgS = (en, uz) => ts(en, uz);
    window.LRG = { t, ts, lang, setLang, open, close: closeCard, speed, tr, trNow, retranslate };
})();
