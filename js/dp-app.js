/* ================= Daily Task (Daily Path): app shell =================
   Time picker, path map, task runner, results, and the shared kit (sound, voice, mic, AI check) used by dp-eng.js. */
(function () {
    'use strict';
    var D = document, W = window, C = W.LRDP, esc = C.esc;
    function $(id) { return D.getElementById(id); }
    function U() { try { return state.user || {}; } catch (e) { return {}; } }
    var DATA = W.DPDATA;

    /* ---------- random ---------- */
    function hash(str) { var h = 2166136261; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pick(a, r) { return a[Math.floor(r() * a.length)]; }
    /* n distinct items for task variant v: consecutive variants get different slices */
    function slice(a, n, v, salt) { var r = rng(hash((salt || '') + ':' + (C.S().cyc || 0))), order = shuffle(a.map(function (_, i) { return i; }), r), out = []; for (var i = 0; i < n; i++) out.push(a[order[(v * n + i) % a.length]]); return out; }

    /* ---------- text helpers ---------- */
    function norm(s) { return String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
    var NUMW = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '20': 'twenty', '30': 'thirty' };
    function wEq(a, b) { if (a === b) return true; if (NUMW[a] === b || NUMW[b] === a) return true; a = a.replace(/'/g, ''); b = b.replace(/'/g, ''); if (a === b) return true; var L = Math.max(a.length, b.length); return L > 3 && lev(a, b) <= (L > 7 ? 2 : 1); }
    /* which target words were heard (LCS alignment) */
    function align(target, heard) {
        var t = norm(target).split(' ').filter(Boolean), h = norm(heard).split(' ').filter(Boolean), m = t.length, n = h.length, L = [], i, j;
        for (i = 0; i <= m; i++) { L[i] = []; for (j = 0; j <= n; j++) L[i][j] = 0; }
        for (i = m - 1; i >= 0; i--) for (j = n - 1; j >= 0; j--) L[i][j] = wEq(t[i], h[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
        var ok = t.map(function () { return false; }); i = 0; j = 0;
        while (i < m && j < n) { if (wEq(t[i], h[j])) { ok[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
        var hit = ok.filter(Boolean).length;
        return { words: t, ok: ok, score: m ? hit / m : 0, extra: Math.max(0, n - hit) };
    }
    /* the target sentence with original casing, each word coloured */
    function paintWords(target, res) {
        var parts = String(target).split(/\s+/).filter(Boolean), k = 0;
        return parts.map(function (p) { var nw = norm(p); if (!nw) return esc(p); var ok = res.ok[k++]; return '<span class="dp-w ' + (ok ? 'ok' : 'no') + '" data-say="' + esc(nw) + '">' + esc(p) + '</span>'; }).join(' ');
    }

    /* ---------- sound effects (WebAudio, tiny) ---------- */
    var AC = null;
    function ac() { try { if (!AC) AC = new (W.AudioContext || W.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; }
    function tone(f, d, type, vol, when) { var a = ac(); if (!a) return; var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .12, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02); }
    var SFX = {
        tap: function () { tone(520, .06, 'triangle', .06); },
        ok: function () { tone(660, .12, 'sine', .12); tone(990, .18, 'sine', .1, .09); },
        no: function () { tone(220, .18, 'sawtooth', .05); tone(170, .22, 'sawtooth', .04, .1); },
        win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .22, 'triangle', .1, i * .1); }); },
        coin: function () { tone(988, .08, 'square', .05); tone(1319, .16, 'square', .05, .07); },
        pop: function () { tone(880, .05, 'sine', .08); }
    };
    function buzz(n) { try { navigator.vibrate && navigator.vibrate(n || 10); } catch (e) { } }

    /* ---------- voice out ---------- */
    var TTSC = {}, CUR_AUDIO = null, CUR_RES = null, VTOK = 0, PLAYING = [];
    function aiOn() { try { return typeof aiReady === 'function' && aiReady(); } catch (e) { return false; } }
    function stopVoice() { VTOK++; try { if (CUR_AUDIO) { CUR_AUDIO.pause(); CUR_AUDIO = null; } } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } var r = CUR_RES; CUR_RES = null; if (r) r(); PLAYING.splice(0).forEach(function (a) { try { a.pause(); } catch (e) { } }); }
    /* play a recording; stopVoice() pauses it */
    function playUrl(url, cap) { return new Promise(function (res) { if (!url) return res(); var a = new Audio(url); PLAYING.push(a); var fin = function () { var i = PLAYING.indexOf(a); if (i >= 0) PLAYING.splice(i, 1); res(); }; a.onended = fin; a.onerror = fin; a.onpause = fin; a.play().catch(fin); if (cap) setTimeout(fin, cap); }); }
    function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
    /* returns an object URL (mp3) or null */
    function ttsUrl(text, voice, style) {
        var k = (voice || 'nova') + '|' + (style || '') + '|' + text;
        if (TTSC[k]) return TTSC[k];
        if (!aiOn() || typeof luxTTS !== 'function') return Promise.resolve(null);
        TTSC[k] = withTimeout(luxTTS(text, voice || 'nova', style || 'Warm, clear, friendly teacher voice. Natural pace.'), 12000)
            .then(function (b) { return b ? URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })) : null; })
            .catch(function () { delete TTSC[k]; return null; });
        return TTSC[k];
    }
    function speakBrowser(text, rate) {
        return new Promise(function (res) {
            try {
                speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = (U().prefs && U().prefs.accent) || 'en-US'; u.rate = rate || .95;
                var done = false, fin = function () { if (!done) { done = true; res(); } }; u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 90); speechSynthesis.speak(u);
            } catch (e) { res(); }
        });
    }
    /* say(text) → Promise that resolves when speech ends; o: {voice, style, rate, onStart(duration)} */
    function say(text, o) {
        o = o || {}; stopVoice(); text = String(text == null ? '' : text); var my = VTOK;
        return Promise.resolve(ttsUrl(text, o.voice, o.style)).then(function (url) {
            if (my !== VTOK) return;
            if (!url) { if (o.onStart) o.onStart(Math.max(1.2, text.split(' ').length * .38)); return speakBrowser(text, o.rate); }
            return new Promise(function (res) {
                var a = new Audio(url); CUR_AUDIO = a; a.playbackRate = o.rate && o.rate < 1 ? Math.max(.7, o.rate) : 1;
                var fin = function () { if (CUR_AUDIO === a) CUR_AUDIO = null; if (CUR_RES === fin) CUR_RES = null; res(); }; CUR_RES = fin;
                a.onended = fin; a.onerror = fin; a.onloadedmetadata = function () { if (o.onStart) o.onStart(a.duration / a.playbackRate); };
                a.play().catch(function () { speakBrowser(text, o.rate).then(fin); });
            });
        });
    }

    /* ---------- voice in ---------- */
    var STREAM = null;
    function micStream() {
        if (STREAM && STREAM.active) return Promise.resolve(STREAM);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('nomic'));
        return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) { STREAM = s; return s; });
    }
    function releaseMic() { try { if (STREAM) STREAM.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } STREAM = null; }
    async function whisper(blob, prompt) {
        if (!aiOn() || typeof lrAIFetch !== 'function' || !blob || blob.size < 1500) return '';
        var ext = /mp4|m4a|aac/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : /wav/.test(blob.type) ? 'wav' : 'webm';
        var models = ['gpt-4o-mini-transcribe', 'whisper-1'];
        for (var i = 0; i < models.length; i++) {
            try {
                var fd = new FormData(); fd.append('file', blob, 'speech.' + ext); fd.append('model', models[i]); fd.append('language', 'en'); fd.append('response_format', 'json');
                fd.append('prompt', 'Transcribe exactly what the English learner says, word for word, including mistakes. Do not correct grammar. ' + (prompt || ''));
                var r = await withTimeout(lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + aiKey() }, body: fd }), 25000);
                if (r.ok) { var t = String(((await r.json()) || {}).text || '').trim(); if (/^(thank you\.?|thanks for watching\.?|you\.?|\.)$/i.test(t)) t = ''; return t; }
            } catch (e) { }
        }
        return '';
    }
    /* a recorder that gives back {blob, url, text, dur}; falls back to live browser recognition when AI is off */
    function Recorder() {
        var self = this, mr = null, chunks = [], sr = null, srText = '', t0 = 0, an = null, src = null, raf = 0;
        function unhook() { try { if (src) src.disconnect(); if (an) an.disconnect(); } catch (e) { } src = an = null; }
        self.on = false;
        self.start = async function (onLevel) {
            var s = await micStream(); chunks = []; srText = '';
            var mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].filter(function (m) { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } })[0];
            mr = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
            mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
            mr.start(250); t0 = Date.now(); self.on = true;
            if (!aiOn()) { var SR = W.SpeechRecognition || W.webkitSpeechRecognition; if (SR) { try { sr = new SR(); sr.lang = 'en-US'; sr.interimResults = false; sr.continuous = true; sr.onresult = function (e) { srText = Array.prototype.map.call(e.results, function (r) { return r[0].transcript; }).join(' '); }; sr.start(); } catch (e) { sr = null; } } }
            if (onLevel) { try { var a = ac(); src = a.createMediaStreamSource(s); an = a.createAnalyser(); an.fftSize = 256; src.connect(an); var buf = new Uint8Array(an.frequencyBinCount); (function lv() { if (!self.on) return; an.getByteTimeDomainData(buf); var mx = 0; for (var i = 0; i < buf.length; i++) mx = Math.max(mx, Math.abs(buf[i] - 128)); onLevel(Math.min(1, mx / 64)); raf = requestAnimationFrame(lv); })(); } catch (e) { } }
        };
        self.stop = function (prompt) {
            return new Promise(function (res) {
                if (!mr) return res({ blob: null, url: '', text: '', dur: 0 });
                self.on = false; cancelAnimationFrame(raf); unhook();
                try { if (sr) sr.stop(); } catch (e) { }
                mr.onstop = async function () {
                    var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), dur = (Date.now() - t0) / 1000;
                    var text = await whisper(blob, prompt); if (!text) { await new Promise(function (r) { setTimeout(r, 300); }); text = srText; }
                    res({ blob: blob, url: URL.createObjectURL(blob), text: text, dur: dur });
                };
                try { mr.stop(); } catch (e) { res({ blob: null, url: '', text: srText, dur: 0 }); }
            });
        };
        self.cancel = function () { self.on = false; cancelAnimationFrame(raf); unhook(); try { if (sr) sr.abort(); } catch (e) { } try { if (mr && mr.state !== 'inactive') { mr.onstop = null; mr.stop(); } } catch (e) { } };
    }
    /* big mic button: tap to record, tap to stop (or auto-stop) → cb(result) */
    function micUI(host, o) {
        o = o || {};
        var rec = new Recorder(), timer = null, busy = false, starting = false, cancelled = false;
        CLEAN.push(function () { cancelled = true; clearTimeout(timer); rec.cancel(); });
        host.innerHTML = '<div class="dp-mic"><button class="dp-micb" type="button" aria-label="Record"><span class="dp-ring"></span><span class="dp-mi">🎙️</span></button><div class="dp-mict">' + esc(o.label || 'Tap and speak') + '</div></div>';
        var b = host.querySelector('.dp-micb'), t = host.querySelector('.dp-mict'), ring = host.querySelector('.dp-ring');
        async function stop() {
            clearTimeout(timer); if (!rec.on) return; busy = true; b.classList.remove('on'); b.classList.add('wait'); t.textContent = 'Listening to you…';
            var r = await rec.stop(o.prompt); if (cancelled) { try { URL.revokeObjectURL(r.url); } catch (e) { } return; } busy = false; b.classList.remove('wait'); t.textContent = o.again || 'Tap to try again';
            if (o.cb) o.cb(r);
        }
        b.onclick = async function () {
            if (busy || starting || cancelled) return; SFX.tap(); buzz(12);
            if (rec.on) return stop();
            stopVoice();
            starting = true;
            try { await rec.start(function (lv) { ring.style.transform = 'scale(' + (1 + lv * .55).toFixed(3) + ')'; }); }
            catch (e) { starting = false; t.textContent = 'Microphone is blocked. Allow it in your browser settings.'; if (o.onFail) o.onFail(); return; }
            starting = false; if (cancelled) { rec.cancel(); return; }
            b.classList.add('on'); t.textContent = 'Recording… tap to stop';
            if (o.max) timer = setTimeout(stop, o.max * 1000);
        };
        return { stop: stop, cancel: function () { clearTimeout(timer); rec.cancel(); }, rec: rec, btn: b };
    }

    /* ---------- photos ---------- */
    function photo(cb, gallery) {
        var inp = D.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (!gallery) inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; D.body.appendChild(inp); inp.addEventListener('cancel', function () { inp.remove(); }); Array.prototype.forEach.call(D.querySelectorAll('input.dp-photo-in'), function (x) { if (x !== inp) x.remove(); }); inp.className = 'dp-photo-in';
        inp.onchange = function () {
            var f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
            var img = new Image(), u = URL.createObjectURL(f);
            img.onload = function () { var m = 768, s = Math.min(1, m / Math.max(img.width, img.height)), c = D.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', .78)); };
            img.onerror = function () { URL.revokeObjectURL(u); toast('This picture could not be opened.'); };
            img.src = u;
        };
        inp.click();
    }

    /* ---------- AI ---------- */
    function level() { try { return LAB.level(); } catch (e) { return 'B1'; } }
    function ai(sys, user, o) { if (typeof LAB === 'undefined' || !LAB.ai || !aiOn()) return Promise.reject(new Error('noai')); return LAB.ai(sys, user, Object.assign({ t: .3, max: 1200, ms: 40000 }, o || {})); }
    function visionName(dataUrl, letter) {
        return ai('You look at a photo taken by an English learner. Reply JSON {"name":"the main object in 1-3 simple English words, lowercase","alt":["up to 3 other objects you can see"]}. If a word starting with the letter "' + letter + '" fits an object in the photo, prefer it as name.', [{ role: 'user', content: [{ type: 'text', text: 'What is in this photo?' }, { type: 'image_url', image_url: { url: dataUrl, detail: 'low' } }] }], { max: 120, ms: 25000 });
    }
    var TENSE = Object.assign(Object.create(null), {
        ps: ['Present Simple', 1], pc: ['Present Continuous', 2], pp: ['Present Perfect', 4], ppc: ['Present Perfect Continuous', 23], pas: ['Past Simple', 3], pac: ['Past Continuous', 5], pap: ['Past Perfect', 17],
        fs: ['Future Simple (will)', 6], gt: ['Going to', 6], fc: ['Future Continuous', 30], fp: ['Future Perfect', 27], mod: ['Modal Verbs', 9], cond: ['Conditionals', 8], pass: ['Passive Voice', 7], rep: ['Reported Speech', 10],
        rel: ['Relative Clauses', 11], cmp: ['Comparatives & Superlatives', 16], ger: ['Gerunds & Infinitives', 12], art: ['Articles', 13], prep: ['Prepositions', 14], q: ['Question Forms', 15]
    });
    /* rough tense detector, used offline and to double-check the AI */
    function tensesIn(s) {
        var x = ' ' + norm(s) + ' ', out = [];
        if (/ will be \w+ing /.test(x)) out.push('fc'); else if (/ will have \w+(ed|en|t|wn) /.test(x)) out.push('fp'); else if (/ (will|won't|'ll) /.test(x) || /\w'll /.test(x)) out.push('fs');
        if (/ (am|is|are|'m|'re|'s) going to /.test(x)) out.push('gt');
        if (/ (has|have|'ve) been \w+ing /.test(x)) out.push('ppc'); else if (/ (has|have|'ve|hasn't|haven't) (\w+ )?(\w+ed|been|done|gone|seen|made|eaten|written|taken|had|got|known|given|bought|found|met|left|lost|read|won|felt|heard|built|sent) /.test(x)) out.push('pp');
        if (/ had (\w+ed|been|done|gone|seen|made|eaten|written|taken|had|left|finished) /.test(x)) out.push('pap');
        if (/ (was|were) \w+ing /.test(x)) out.push('pac'); else if (/ (am|is|are|'m|'re) (not )?\w+ing /.test(x) && out.indexOf('gt') < 0) out.push('pc');
        if (/ (yesterday|ago|last \w+) /.test(x) || / (went|saw|ate|bought|made|took|gave|found|was|were|had|did|got|came|wrote|\w+ed) /.test(x) && !/ (has|have|had|will|would) /.test(x)) { if (out.indexOf('pac') < 0 && out.indexOf('pap') < 0) out.push('pas'); }
        if (/ (can|could|should|must|might|may|have to|has to) /.test(x)) out.push('mod');
        if (/ if /.test(x)) out.push('cond');
        if (/ (er|more \w+) than /.test(x) || / the (most|best|worst|\w+est) /.test(x)) out.push('cmp');
        if (!out.length) out.push('ps');
        return out;
    }
    function offlineCheck(list) {
        var items = list.map(function (s) {
            var errs = [], t = String(s).trim(), fix = t;
            if (t && /^[a-z]/.test(t)) { errs.push({ wrong: t.split(' ')[0], right: t.charAt(0).toUpperCase() + t.split(' ')[0].slice(1), why: 'Start a sentence with a capital letter.' }); fix = t.charAt(0).toUpperCase() + t.slice(1); }
            if (/ i /.test(' ' + t + ' ')) { errs.push({ wrong: 'i', right: 'I', why: '“I” is always a capital letter.' }); fix = (' ' + fix + ' ').replace(/ i /g, ' I ').trim(); }
            var m = t.match(/\b(he|she|it)\s+(go|do|have|like|want|play|watch|live|work|need|love|eat|drink|make|take|get|read|study)\b(?!\s*(to|ing))/i);
            if (m && !/\b(will|can|does|did|doesn't|didn't|should|must|might|would|could)\b/i.test(t)) { var v = m[2].toLowerCase(), v3 = v === 'have' ? 'has' : v === 'go' || v === 'do' ? v + 'es' : v === 'study' ? 'studies' : /(ch|sh|s|x)$/.test(v) ? v + 'es' : v + 's'; errs.push({ wrong: m[1] + ' ' + m[2], right: m[1] + ' ' + v3, why: 'With he/she/it, add -s in Present Simple.' }); fix = fix.replace(m[0], m[1] + ' ' + v3); }
            var an = t.match(/\ba ([aeiou]\w+)/i); if (an && !/^(uni|use|euro|one)/i.test(an[1])) { errs.push({ wrong: 'a ' + an[1], right: 'an ' + an[1], why: 'Use “an” before a vowel sound.' }); fix = fix.replace(an[0], 'an ' + an[1]); }
            if (t && !/[.!?]$/.test(t)) { errs.push({ wrong: t.split(' ').pop(), right: t.split(' ').pop() + '.', why: 'End the sentence with a full stop.' }); fix = fix + '.'; }
            return { ok: !errs.length, fix: fix, errors: errs, tense: tensesIn(t)[0] };
        });
        var bad = items.filter(function (x) { return !x.ok; }).length;
        return { items: items, score: Math.round(100 * (1 - bad / Math.max(1, items.length)) * .9 + 10), praise: 'Nice effort! These are quick automatic checks. Connect AI for a full teacher review.', tip: 'Read each sentence aloud before you check it.', offline: 1 };
    }
    /* checks numbered sentences. ctx: what the learner was asked to do */
    async function check(list, ctx) {
        list = list.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
        var r;
        try {
            r = await ai('You are a warm but precise English teacher. Learner level: ' + level() + '. Task given to the learner: ' + (ctx || 'write sentences') + '\nCheck every numbered sentence for grammar, spelling, word choice and punctuation. Do not rewrite style if it is correct. Reply JSON only:\n{"items":[{"n":1,"ok":true,"fix":"the corrected sentence with minimal changes","errors":[{"wrong":"exact wrong words copied from the sentence","right":"the correction","why":"reason in max 12 simple words"}],"tense":"main tense id"}],"score":0-100,"work_on":[{"id":"tense id","why":"max 14 words: why this learner should practise it, based on their mistakes or on tenses they avoided"}],"praise":"one specific, encouraging sentence","tip":"one practical tip, max 20 words"}\nTense ids: ps pc pp ppc pas pac pap fs gt fc fp mod cond pass rep rel cmp ger art prep q. work_on: 2 or 3 ids. Include the grammar the learner got wrong first; if there were no mistakes, suggest tenses they did not use yet (for example if they only used present simple, suggest past simple and future continuous). All text in English.',
                list.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'), { max: 1800 });
            if (!r || !Array.isArray(r.items)) throw new Error('bad');
            r.items = list.map(function (s, i) { var it = r.items.filter(function (x) { return +x.n === i + 1; })[0] || r.items[i] || { ok: true, fix: s, errors: [] }; it.errors = Array.isArray(it.errors) ? it.errors.filter(function (e) { return e && e.wrong; }) : []; if (!it.errors.length && it.fix && norm(it.fix) !== norm(s)) it.errors = [{ wrong: s, right: it.fix, why: 'A better way to say it.' }]; it.ok = !it.errors.length; if (!TENSE[it.tense]) it.tense = tensesIn(s)[0]; return it; });
            r.score = Math.max(0, Math.min(100, Math.round(+r.score || 0)));
        } catch (e) { r = offlineCheck(list); }
        /* make sure work_on is useful and valid */
        var used = {}; r.items.forEach(function (it, i) { tensesIn(list[i]).forEach(function (t) { used[t] = 1; }); });
        var w = (Array.isArray(r.work_on) ? r.work_on : []).filter(function (x) { return x && TENSE[x.id]; });
        r.items.forEach(function (it) { if (!it.ok && TENSE[it.tense] && !w.some(function (x) { return x.id === it.tense; })) w.unshift({ id: it.tense, why: 'You made a mistake with this form.' }); });
        ['pas', 'fc', 'pp', 'gt', 'pc', 'cond'].forEach(function (t) { if (w.length < 2 && !used[t] && !w.some(function (x) { return x.id === t; })) w.push({ id: t, why: 'You did not use it today. Try it next time.' }); });
        r.work_on = w.slice(0, 3); r.list = list;
        /* every mistake also goes to the Error Bank for spaced review */
        try { r.items.forEach(function (it, i) { it.errors.slice(0, 2).forEach(function (er) { LAB.err.add({ t: er.wrong, fix: er.right, why: er.why || '', src: 'Daily Task', k: 'grammar' }); }); }); } catch (e) { }
        return r;
    }
    function hiErr(s, it) {
        var out = esc(s);
        (it.errors || []).forEach(function (er) { var w = esc(er.wrong); if (w && out.indexOf(w) >= 0 && w !== esc(s)) out = out.replace(w, function () { return '<del>' + w + '</del><ins>' + esc(er.right) + '</ins>'; }); });
        return out;
    }
    function checkHTML(r) {
        var good = r.items.filter(function (x) { return x.ok; }).length;
        var h = '<div class="dp-chk"><div class="dp-chk-h"><div class="dp-score" style="--p:' + r.score + '"><b>' + r.score + '</b><small>/100</small></div><div><b>' + good + ' of ' + r.items.length + ' sentences are correct</b><p>' + esc(r.praise || '') + '</p></div></div>';
        h += r.items.map(function (it, i) {
            var s = r.list[i];
            return '<div class="dp-sent ' + (it.ok ? 'ok' : 'no') + '"><i>' + (it.ok ? '✓' : '!') + '</i><div><p>' + (it.ok ? esc(s) : hiErr(s, it)) + '</p>' + (it.ok ? '' : '<p class="fx">✏️ ' + esc(it.fix || '') + '</p>' + it.errors.map(function (er) { return '<small>' + esc(er.why || '') + '</small>'; }).join('')) + '</div><span class="tg">' + esc((TENSE[it.tense] || ['', 0])[0]) + '</span></div>';
        }).join('');
        if (r.tip) h += '<p class="dp-tip">💡 ' + esc(r.tip) + '</p>';
        h += '</div>';
        return h;
    }

    /* ---------- toast ---------- */
    function toast(m) { try { showToast(m); } catch (e) { } }

    /* ---------- overlay ---------- */
    var OV = null, VIEW = '', TASK = null, CLEAN = [];
    function cleanup() { CLEAN.forEach(function (f) { try { f(); } catch (e) { } }); CLEAN = []; stopVoice(); releaseMic(); }
    function build() {
        if (OV) return;
        css();
        OV = D.createElement('div'); OV.id = 'dp'; OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true'); OV.setAttribute('aria-label', 'Daily Task');
        OV.innerHTML = '<div class="dp-bg"></div><header class="dp-top"><button class="dp-x" data-a="x" aria-label="Close">✕</button><div class="dp-tm" id="dp-tm"></div><div class="dp-stats" id="dp-stats"></div></header><main class="dp-main" id="dp-main"></main><div class="dp-sheet" id="dp-sheet" hidden></div>';
        D.body.appendChild(OV);
        OV.addEventListener('click', onClick);
        D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { if (!$('dp-sheet').hidden) hideSheet(); else back(); } });
        /* Back steps out one level: a sheet closes, a task returns to the path (asking first if answers would be lost), the path closes Daily Task */
        W.addEventListener('popstate', function () {
            if (!isOpen()) return;
            if (IGN) { IGN = 0; return; }
            var st = history.state || {};
            if (!st.dp) { closeNow(true); return; }
            if (st.dps) return;
            var sh = $('dp-sheet');
            if (sh && !sh.hidden) { hideSheet(); if (VIEW === 'task') stepIn(); return; }
            if (VIEW === 'task' || VIEW === 'result') {
                if (VIEW === 'task' && TASK && TASK.dirty) { stepIn(); quitTask(); return; }
                cleanup(); map();
            }
        });
    }
    var IGN = 0;
    function stepIn() { try { if (!(history.state && history.state.dps)) history.pushState({ dp: 1, dps: 1 }, ''); } catch (e) { } }
    function stepOut() { try { if (history.state && history.state.dps) { IGN = 1; history.back(); } } catch (e) { } }
    function isOpen() { return !!(OV && OV.classList.contains('on')); }
    function open(taskId) {
        build(); DATA = W.DPDATA; var was = isOpen();
        OV.classList.add('on'); D.documentElement.classList.add('dp-open');
        if (!was) { try { history.pushState({ dp: 1 }, ''); } catch (e) { } }
        else if (VIEW === 'task' && !taskId) return;
        requestAnimationFrame(function () { OV.classList.add('in'); });
        C.fetchWx();
        var d = C.day();
        if (!d.min && !d.over) return picker();
        if (taskId && d.path.indexOf(taskId) >= 0 && !d.over) { map(); return startTask(taskId); }
        map();
        if (d.over) setTimeout(function () { C.showEnd(); }, 400);
    }
    function closeNow(fromPop) {
        if (!OV) return; cleanup(); hideSheet(); VIEW = ''; TASK = null;
        OV.classList.remove('in'); D.documentElement.classList.remove('dp-open');
        setTimeout(function () { OV.classList.remove('on'); }, 200);
        if (!fromPop) { try { if (history.state && history.state.dp) history.go(history.state.dps ? -2 : -1); } catch (e) { } }
        C.save(); C.paintCard(); C.paintChip(); releaseMic();
        try { if (W.DL && DL.refresh) DL.refresh(); } catch (e) { }
    }
    function back() { if (VIEW === 'task') { quitTask(); } else closeNow(); }
    function quitTask() {
        if (TASK && TASK.dirty) { sheet('<b class="dp-sh-t">Leave this task?</b><p class="dp-sh-p">Your answers in this task will be lost.</p><div class="dp-row"><button class="dp-btn ghost" data-a="sh-x">Stay</button><button class="dp-btn red" data-a="leave">Leave</button></div>'); return; }
        cleanup(); map();
    }
    function refresh() { if (!isOpen()) return; var d0 = C.day(); if (VIEW !== 'task' && VIEW !== 'result' && !d0.min && !d0.over) return picker(); if (VIEW === 'map') map(); else if (VIEW === 'picker') picker(); }

    /* ---------- top bar ---------- */
    function paintTop() {
        var d = C.day(), s = C.S(), tm = $('dp-tm'), st = $('dp-stats'); if (!tm) return;
        if (d.min) { var l = C.left(), tot = d.min * 60, p = tot ? l / tot : 0, R = 15, Cc = 2 * Math.PI * R; tm.innerHTML = '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="' + R + '" stroke="rgba(255,255,255,.14)" stroke-width="4" fill="none"/><circle cx="18" cy="18" r="' + R + '" stroke="' + (l <= 60 ? '#fb7185' : '#ffd54a') + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="' + Cc.toFixed(1) + '" stroke-dashoffset="' + (Cc * (1 - p)).toFixed(1) + '" transform="rotate(-90 18 18)"/></svg><b>' + (d.over ? 'Done' : C.fmt(l)) + '</b>'; tm.className = 'dp-tm' + (l <= 60 && !d.over ? ' low' : ''); tm.setAttribute('aria-label', d.over ? 'Time is over for today' : C.fmt(l) + ' left today'); }
        else tm.innerHTML = '';
        st.innerHTML = '<span title="Streak">🔥<b>' + C.streak() + '</b></span><span title="Coins">🪙<b id="dp-coins">' + s.coins + '</b></span><span title="XP">⚡<b>' + s.xp + '</b></span>';
    }
    function onTick() { if (isOpen()) paintTop(); }
    function onTimeUp() {
        if (!isOpen()) return;
        /* a task in progress is stopped at once, as the learner asked: time is time */
        if (VIEW === 'task') { cleanup(); }
        map();
    }
    function onWx() { if (isOpen() && (VIEW === 'map' || VIEW === 'picker')) { var b = $('dp-wxm'); if (b) b.outerHTML = wxMini(); } }
    function wxMini() {
        var w = C.wx(); if (!w) return '<span id="dp-wxm" class="dp-wxm">' + (C.wxErr && C.wxErr() ? '🌍 Weather is offline' : '🌡️ Loading weather…') + '</span>';
        return '<span id="dp-wxm" class="dp-wxm"><i>' + w.ic + '</i><b>' + w.temp + '°</b> ' + esc(w.label) + ' in ' + esc(w.city) + '</span>';
    }

    /* ---------- time picker ---------- */
    var TIMES = [[5, 'Quick bite'], [10, 'Coffee break'], [15, 'Focus'], [20, 'Strong'], [30, 'Pro'], [45, 'Hero'], [60, 'Legend']];
    function nTasks(min) { return Math.max(2, Math.min(15, Math.round(min / 4))); }
    function picker() {
        VIEW = 'picker'; cleanup(); paintTop();
        var last = +C.S().lastMin || 15, w = C.wx();
        var mood = !w ? '' : w.kind === 'rain' || w.kind === 'storm' ? 'Rainy outside? Perfect weather to learn inside. ☔' : w.kind === 'snow' ? 'Snow outside — warm tea and English inside. ❄️' : w.kind === 'sun' ? 'Sunny day! Let’s make your brain shine too. ☀️' : w.kind === 'night' ? 'A calm evening is great for learning. 🌙' : 'Good weather for good English. 🌤️';
        $('dp-main').innerHTML = '<div class="dp-pick"><div class="dp-masc big">' + C.mascot('happy') + '</div>' + wxMini() +
            '<h1>How much time can you study today?</h1><p class="dp-lead">' + esc(mood || 'Pick your time. Your path is built to fit it.') + '</p>' +
            '<div class="dp-times">' + TIMES.map(function (t) { return '<button class="dp-time' + (t[0] === last ? ' on' : '') + '" data-a="tm" data-m="' + t[0] + '"><b>' + t[0] + '</b><small>min</small><em>' + t[1] + '</em></button>'; }).join('') + '</div>' +
            '<label class="dp-cust">Or choose exactly: <b id="dp-cv">' + last + ' min</b><input type="range" id="dp-cr" min="5" max="120" step="5" value="' + last + '"></label>' +
            '<div class="dp-est" id="dp-est"></div>' +
            '<button class="dp-btn big" data-a="go-time">Build my path</button><p class="dp-fine">The timer runs while the app is open. When time is up, you rest until tomorrow.</p></div>';
        var cr = $('dp-cr');
        function est(m) { $('dp-cv').textContent = m + ' min'; var n = nTasks(m); $('dp-est').innerHTML = '<span>🗺️ <b>' + n + '</b> tasks</span><span>🎁 <b>' + Math.floor((n - 1) / 3) + '</b> chest' + (Math.floor((n - 1) / 3) === 1 ? '' : 's') + '</span><span>⚡ up to <b>' + n * 45 + '</b> XP</span>'; Array.prototype.forEach.call(D.querySelectorAll('.dp-time'), function (b) { b.classList.toggle('on', +b.dataset.m === m); }); }
        cr.oninput = function () { est(+cr.value); }; est(last);
    }

    /* ---------- path selection ---------- */
    var SKILLS = ['writing', 'speaking', 'listening', 'grammar', 'vocab', 'reading'];
    function seenSet() { var s = C.S(); if (s.seen.length < 500) s.seen = s.seen + new Array(501 - s.seen.length).join('0'); return s; }
    function isSeen(i) { return C.S().seen.charCodeAt(i) === 49; }
    function markSeen(i) { var s = seenSet(); s.seen = s.seen.slice(0, i) + '1' + s.seen.slice(i + 1); if (s.seen.indexOf('0') < 0) { s.seen = ''; s.cyc = (s.cyc || 0) + 1; seenSet(); } }
    function buildPath(n, extra) {
        seenSet();
        var d = C.day(), cat = DATA.cat, r = rng(hash(C.today() + ':' + (extra || 0) + ':' + d.path.length)), out = [], used = {};
        d.path.forEach(function (id) { var t = DATA.byId[id]; if (t) used[t.e] = (used[t.e] || 0) + 1; });
        /* yesterday's engines are avoided as the first pick */
        var y = new Date(); y.setDate(y.getDate() - 1); var yd = C.S().days[(function () { try { return dayKey(y); } catch (e) { return ''; } })()];
        var yUsed = {}; if (yd) yd.path.forEach(function (id) { var t = DATA.byId[id]; if (t) yUsed[t.e] = 1; });
        var off = Math.floor(r() * SKILLS.length);
        var first = !C.seenCount() && !d.path.length;
        for (var i = 0; i < n; i++) {
            var want = SKILLS[(off + i + d.path.length) % SKILLS.length];
            var cands = cat.filter(function (t) { return !isSeen(t.i) && d.path.indexOf(t.id) < 0 && out.indexOf(t.id) < 0; });
            if (!cands.length) break;
            if (first && i < 2) { var sh = cands.filter(function (t) { return t.id === (i === 0 ? 'snap-1' : 'sing-1'); })[0]; if (sh) { out.push(sh.id); used[sh.e] = 1; continue; } }
            var pool = cands.filter(function (t) { return t.sk === want && !used[t.e] && !(i === 0 && yUsed[t.e]); });
            if (!pool.length) pool = cands.filter(function (t) { return !used[t.e]; });
            if (!pool.length) pool = cands;
            /* one engine at random, then its earliest unseen variant: tasks get harder over the weeks */
            var engines = Object.keys(pool.reduce(function (a, t) { a[t.e] = 1; return a; }, {})), e = pick(engines, r);
            var t = pool.filter(function (x) { return x.e === e; }).sort(function (a, b) { return a.v - b.v; })[0];
            out.push(t.id); used[t.e] = (used[t.e] || 0) + 1;
        }
        return out;
    }

    /* ---------- path map ---------- */
    var SKC = { writing: ['#34d399', '#059669', '#047857'], speaking: ['#fb7185', '#e11d48', '#9f1239'], listening: ['#60a5fa', '#2563eb', '#1e40af'], grammar: ['#a78bfa', '#7c3aed', '#5b21b6'], vocab: ['#fbbf24', '#f59e0b', '#b45309'], reading: ['#22d3ee', '#0891b2', '#155e75'] };
    var SKN = { writing: 'Writing', speaking: 'Speaking', listening: 'Listening', grammar: 'Grammar', vocab: 'Vocabulary', reading: 'Reading' };
    function nodes() {
        var d = C.day(), list = [];
        d.path.forEach(function (id, i) { list.push({ k: 'task', id: id, i: i }); if ((i + 1) % 3 === 0 && i < d.path.length - 1) list.push({ k: 'chest', ci: (i + 1) / 3, after: i }); });
        list.push({ k: 'trophy' });
        return list;
    }
    function curIndex() { var d = C.day(); for (var i = 0; i < d.path.length; i++) if (!d.done[d.path[i]]) return i; return d.path.length; }
    function map(anim) {
        if (VIEW !== 'map' && VIEW !== '') stepOut();
        VIEW = 'map'; cleanup(); paintTop();
        var d = C.day(), list = nodes(), cur = curIndex(), OFF = [0, -62, -92, -62, 0, 62, 92, 62], html = '';
        var dn = C.doneN(d), N = d.path.length;
        html += '<div class="dp-unit"><div><small>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</small><b>Today’s path · ' + d.min + ' min</b><span>' + dn + ' / ' + N + ' tasks done</span></div>' + wxMini() + '</div>';
        html += '<div class="dp-path">';
        var curNodeIdx = -1;
        list.forEach(function (nd, k) {
            var x = OFF[k % OFF.length], cls = 'dp-node', inner = '', lab = '', aria = '';
            if (nd.k === 'task') {
                var t = DATA.byId[nd.id] || { ic: '⭐', sk: 'vocab', t: 'Task' }, c = SKC[t.sk] || SKC.vocab, done = d.done[nd.id], isCur = nd.i === cur && !d.over;
                cls += done ? ' done' : isCur ? ' cur' : ' lock'; if (isCur) curNodeIdx = k;
                inner = done ? '<span class="dp-ni">✓</span>' + '<span class="dp-stars">' + [1, 2, 3].map(function (s) { return '<i class="' + (done.s >= s ? 'on' : '') + '">★</i>'; }).join('') + '</span>' : isCur ? '<span class="dp-ni">' + t.ic + '</span>' : '<span class="dp-ni">' + (d.over ? '🌙' : '🔒') + '</span>';
                aria = t.t + (done ? ', done' : isCur ? ', start' : ', locked');
                html += '<div class="dp-slot" style="--x:' + x + 'px"><button class="' + cls + '" data-a="node" data-id="' + esc(nd.id) + '" style="--c1:' + c[0] + ';--c2:' + c[1] + ';--c3:' + c[2] + '" aria-label="' + esc(aria) + '">' + (isCur ? '<span class="dp-start">START</span><svg class="dp-ring2" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>' : '') + inner + '</button>' + (isCur || done ? '<span class="dp-lab">' + esc(t.short || t.t) + '</span>' : '') + '</div>';
            } else if (nd.k === 'chest') {
                var open = d.chest[nd.ci], ready = !open && d.done[d.path[nd.after]];
                html += '<div class="dp-slot" style="--x:' + x + 'px"><button class="dp-chest' + (open ? ' open' : ready ? ' ready' : '') + '" data-a="chest" data-ci="' + nd.ci + '" aria-label="' + (open ? 'Opened chest' : ready ? 'Open the chest' : 'Locked chest') + '">' + (open ? '🪙' : '🎁') + '</button>' + (open ? '<span class="dp-lab">+' + open + ' coins</span>' : '') + '</div>';
            } else {
                var all = N && dn >= N;
                html += '<div class="dp-slot" style="--x:' + x + 'px"><button class="dp-trophy' + (all ? ' won' : '') + '" data-a="trophy" aria-label="' + (all ? 'Path complete' : 'Finish the path to win the trophy') + '">🏆</button></div>';
            }
        });
        html += '</div>';
        if (!d.over && N && dn >= N) html += '<div class="dp-bonus"><div class="dp-masc">' + C.mascot('wow') + '</div><b>You finished the path!</b><p>' + C.fmt(C.left()) + ' still on the clock. Play 3 bonus tasks?</p><button class="dp-btn" data-a="bonus">Bonus round</button></div>';
        if (d.over) html += '<div class="dp-bonus rest"><div class="dp-masc">' + C.mascot('sad') + '</div><b>Time is up for today</b><p>Great job. Rest your brain — a new path opens tomorrow.</p></div>';
        html += '<div class="dp-foot">' + C.seenCount() + ' of 500 tasks discovered · every task is different</div>';
        var main = $('dp-main'); main.innerHTML = html;
        /* the mascot sits beside the current node */
        if (curNodeIdx >= 0) {
            var slot = main.querySelectorAll('.dp-slot')[curNodeIdx], x = OFF[curNodeIdx % OFF.length];
            var m = D.createElement('div'); m.className = 'dp-pmasc ' + (x <= 0 ? 'r' : 'l'); m.innerHTML = C.mascot(C.left() < 120 ? 'wow' : 'happy') + '<span class="dp-bub">' + esc(pick(['You can do it!', 'Let’s go!', 'New task inside!', 'I believe in you!', 'One step at a time!'], Math.random)) + '</span>'; slot.appendChild(m);
            setTimeout(function () { try { slot.scrollIntoView({ block: 'center', behavior: anim ? 'smooth' : 'auto' }); } catch (e) { } }, 60);
        }
        if (anim) { var dnEl = main.querySelector('[data-id="' + anim + '"]'); if (dnEl) dnEl.classList.add('pop'); }
    }

    /* ---------- sheet ---------- */
    function sheet(html) { stepIn(); var s = $('dp-sheet'); s.innerHTML = '<div class="dp-sh-in">' + html + '</div>'; s.hidden = false; requestAnimationFrame(function () { s.classList.add('on'); }); }
    function hideSheet() { var s = $('dp-sheet'); if (!s) return; s.classList.remove('on'); s.hidden = true; }
    function taskSheet(id) {
        var t = DATA.byId[id]; if (!t) return; var d = C.day(), done = d.done[id], c = SKC[t.sk];
        var isCur = d.path[curIndex()] === id && !d.over;
        var body = '<div class="dp-sh-ic" style="--c1:' + c[0] + ';--c2:' + c[1] + '">' + t.ic + '</div><b class="dp-sh-t">' + esc(t.t) + '</b><p class="dp-sh-p">' + esc(t.d) + '</p><div class="dp-meta"><span>' + esc(SKN[t.sk]) + '</span><span>⏱️ ~' + t.min + ' min</span><span>⚡ ' + t.xp + ' XP</span><span>#' + (t.i + 1) + ' of 500</span></div>';
        if (done) body += '<p class="dp-sh-p">Done: ' + '★★★'.slice(0, done.s) + '☆☆☆'.slice(done.s) + ' · +' + done.x + ' XP</p><button class="dp-btn ghost" data-a="sh-x">Close</button>';
        else if (isCur) body += '<button class="dp-btn big" data-a="start" data-id="' + esc(id) + '">Start +' + t.xp + ' XP</button>';
        else body += '<p class="dp-sh-p">🔒 Finish the tasks before this one to unlock it.</p><button class="dp-btn ghost" data-a="sh-x">OK</button>';
        sheet(body);
    }

    /* ---------- run a task ---------- */
    function startTask(id) {
        var d = C.day(); if (d.over) { C.showEnd(); return; }
        var t = DATA.byId[id], eng = t && W.DPK.E[t.e]; if (!eng) { toast('This task is not ready yet.'); return; }
        hideSheet(); cleanup(); VIEW = 'task'; stepIn();
        if (!d.run) { d.run = 1; C.save(); }
        TASK = { t: t, dirty: false, t0: Date.now() };
        var main = $('dp-main'), c = SKC[t.sk];
        main.innerHTML = '<div class="dp-task" style="--c1:' + c[0] + ';--c2:' + c[1] + ';--c3:' + c[2] + '"><div class="dp-th"><span class="dp-tic">' + t.ic + '</span><div><small>' + esc(SKN[t.sk]) + ' · ' + esc(t.en) + '</small><b>' + esc(t.short || t.t) + '</b></div></div><div class="dp-bar"><i id="dp-prog"></i></div><div id="dp-body" class="dp-body"></div></div>';
        main.scrollTop = 0;
        var ctx = {
            t: t, v: t.v, el: $('dp-body'), A: DATA.A, B: DATA.B, r: rng(hash(t.id + ':' + (C.S().cyc || 0))),
            prog: function (f) { var p = $('dp-prog'); if (p) p.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; },
            dirty: function () { if (TASK) TASK.dirty = true; },
            onClean: function (f) { CLEAN.push(f); },
            done: function (res) { if (VIEW === 'task' && TASK && TASK.t === t) finish(t, res || {}); },
            alive: function () { return VIEW === 'task' && TASK && TASK.t === t; }
        };
        try { eng(ctx); } catch (e) { console.error(e); ctx.el.innerHTML = '<div class="dp-empty">Something went wrong with this task. <button class="dp-btn" data-a="skip">Skip it</button></div>'; }
    }
    function stars(score) { return score >= .9 ? 3 : score >= .6 ? 2 : 1; }
    function finish(t, res) {
        var d = C.day(), s = C.S(); if (VIEW !== 'task') return;
        var sc = Math.max(0, Math.min(1, +res.score || 0)), st = stars(sc), xp = Math.round(t.xp * (.4 + .6 * sc)), coins = st * 5 + (sc >= .99 ? 5 : 0);
        var first = !d.done[t.id] && d.path.indexOf(t.id) >= 0;
        if (first) {
            d.done[t.id] = { s: st, x: xp, c: coins, sc: Math.round(sc * 100) }; markSeen(t.i); s.xp += xp; s.coins += coins; s.lastTask = t.id;
            /* Daily Task keeps its own XP: it is not mixed into Daily Luna */
            try { if (typeof pfFeed === 'function') pfFeed('game', 'Daily Task: ' + t.t); } catch (e) { }
            C.save();
        }
        cleanup(); VIEW = 'result'; TASK = null;
        if (st === 3) SFX.win(); else SFX.ok(); buzz([15, 40, 15]);
        var chips = (Array.isArray(res.chips) ? res.chips : []).filter(function (x) { return x && TENSE[x.id || x]; }).map(function (x) { return typeof x === 'string' ? { id: x } : x; });
        var main = $('dp-main'), c = SKC[t.sk];
        main.innerHTML = '<div class="dp-res" style="--c1:' + c[0] + ';--c2:' + c[1] + ';--c3:' + c[2] + '"><div class="dp-rstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (st >= i ? 'on' : '') + '" style="animation-delay:' + (i * .18) + 's">★</i>'; }).join('') + '</div>' +
            '<h2>' + esc(st === 3 ? pick(['Amazing!', 'Perfect!', 'Brilliant!', 'Superstar!'], Math.random) : st === 2 ? pick(['Great job!', 'Well done!', 'Nice work!'], Math.random) : pick(['Good try!', 'You did it!', 'Keep going!'], Math.random)) + '</h2>' +
            (res.sum ? '<p class="dp-rsum">' + esc(res.sum) + '</p>' : '') +
            '<div class="dp-rwd"><div><b id="dp-rx">0</b><small>XP</small></div><div><b id="dp-rc">0</b><small>coins</small></div><div><b>' + Math.round(sc * 100) + '%</b><small>score</small></div></div>' +
            (res.html || '') +
            (chips.length ? '<div class="dp-chips"><b>Work on these next</b><p>Tap one to open the lesson in Grammar.</p>' + chips.map(function (x) { return '<button class="dp-chip2" data-a="gram" data-g="' + TENSE[x.id][1] + '"><span>' + esc(TENSE[x.id][0]) + '</span>' + (x.why ? '<small>' + esc(x.why) + '</small>' : '') + '<i>→</i></button>'; }).join('') + '</div>' : '') +
            ((res.words = (Array.isArray(res.words) ? res.words : []).map(function (w) { return String(w || '').trim().toLowerCase(); }).filter(function (w) { return /^[a-z][a-z' -]{1,29}$/.test(w); })).length ? '<button class="dp-btn ghost" data-a="savew" data-w="' + esc(res.words.slice(0, 12).join('|')) + '">⭐ Save ' + Math.min(12, res.words.length) + ' new words to flashcards</button>' : '') +
            '<button class="dp-btn big" data-a="cont" data-id="' + esc(t.id) + '">Continue</button></div>';
        main.scrollTop = 0;
        count($('dp-rx'), first ? xp : 0); count($('dp-rc'), first ? coins : 0, true);
        try { if (st === 3 && typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) { }
        paintTop();
    }
    function count(el, to, coin) {
        if (!el) return; var t0 = performance.now(), last = -1;
        (function st(n) { var p = Math.min(1, (n - t0) / 900), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = '+' + v; if (coin && v !== last && v % 5 === 0 && v) SFX.coin(); last = v; if (p < 1) requestAnimationFrame(st); })(t0);
    }

    /* ---------- clicks ---------- */
    function onClick(e) {
        var b = e.target.closest('[data-a]'); if (!b) { var w = e.target.closest('[data-say]'); if (w) { say(w.getAttribute('data-say')); } return; }
        var a = b.getAttribute('data-a'), d = C.day();
        if (a !== 'x') SFX.tap();
        if (a === 'x') back();
        else if (a === 'tm') { var m = +b.dataset.m; $('dp-cr').value = m; $('dp-cr').oninput(); buzz(8); }
        else if (a === 'go-time') {
            var min = +$('dp-cr').value || 15; d.min = min; d.used = 0; d.run = 1; d.over = 0; d.path = buildPath(nTasks(min)); C.S().lastMin = min; C.save(); C.startTimer();
            SFX.win(); map(); C.paintCard();
        }
        else if (a === 'node') { if (d.over) { C.showEnd(); return; } taskSheet(b.dataset.id); }
        else if (a === 'start') startTask(b.dataset.id);
        else if (a === 'sh-x') { hideSheet(); if (VIEW !== 'task') stepOut(); }
        else if (a === 'leave') { hideSheet(); cleanup(); map(); }
        else if (a === 'chest') {
            var ci = +b.dataset.ci; if (d.chest[ci]) return;
            var after = ci * 3 - 1; if (!d.done[d.path[after]]) { sheet('<div class="dp-sh-ic">🎁</div><b class="dp-sh-t">A treasure chest</b><p class="dp-sh-p">Finish the 3 tasks before it to open it.</p><button class="dp-btn ghost" data-a="sh-x">OK</button>'); return; }
            var got = 10 + Math.floor(Math.random() * 4) * 5; d.chest[ci] = got; C.S().coins += got; C.save();
            b.classList.add('boom'); SFX.coin(); setTimeout(SFX.coin, 120); setTimeout(SFX.win, 260); buzz([20, 30, 20]);
            setTimeout(function () { sheet('<div class="dp-sh-ic big">🪙</div><b class="dp-sh-t">+' + got + ' coins!</b><p class="dp-sh-p">Coins show how hard you work. Keep your streak to collect more.</p><button class="dp-btn" data-a="sh-x">Collect</button>'); map(); }, 650);
        }
        else if (a === 'trophy') { var all = d.path.length && C.doneN(d) >= d.path.length; sheet('<div class="dp-sh-ic big">🏆</div><b class="dp-sh-t">' + (all ? 'Path complete!' : 'The trophy') + '</b><p class="dp-sh-p">' + (all ? 'You finished every task on today’s path.' : 'Finish every task on today’s path to win it.') + '</p><button class="dp-btn ghost" data-a="sh-x">OK</button>'); }
        else if (a === 'bonus') { if (d.over) return; d.path = d.path.concat(buildPath(3, (d.extra = (d.extra || 0) + 1))); C.save(); map(); }
        else if (a === 'cont') { map(b.dataset.id); C.paintCard(); }
        else if (a === 'skip') { cleanup(); map(); }
        else if (a === 'gram') {
            var g = +b.dataset.g; closeNow();
            setTimeout(function () { try { W.navigateTo('grammar'); } catch (x) { } setTimeout(function () { try { openGrammarLesson(g); } catch (x) { } }, 250); }, 260);
        }
        else if (a === 'savew') {
            var ws = String(b.dataset.w || '').split('|').filter(Boolean), st0 = W.showToast, cf = W.triggerConfetti, n = 0;
            try { W.showToast = function () { }; W.triggerConfetti = function () { }; ws.forEach(function (w) { w = w.toLowerCase(); if ((U().savedWords || []).indexOf(w) < 0 && typeof saveWord === 'function') { saveWord(w); n++; } }); } catch (x) { } finally { W.showToast = st0; W.triggerConfetti = cf; }
            b.disabled = true; b.textContent = n ? '⭐ ' + n + ' words saved' : '⭐ Already in your flashcards'; SFX.coin();
        }
    }

    /* ---------- CSS ---------- */
    function css() {
        if ($('dp-css')) return;
        var st = D.createElement('style'); st.id = 'dp-css';
        st.textContent = [
            '#dp{position:fixed;inset:0;z-index:9500;display:none;flex-direction:column;color:#eef1ff;font-family:"Nunito","Inter",system-ui,-apple-system,sans-serif;opacity:0;transition:opacity .2s;-webkit-tap-highlight-color:transparent}',
            '#dp.on{display:flex}#dp.in{opacity:1}#dp *{box-sizing:border-box}',
            'html.dp-open body{overflow:hidden}html body #dp :is(header,main,nav,aside){opacity:1!important}',
            '#dp button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}',
            'html body #dp input:focus,html body #dp textarea:focus{box-shadow:0 0 0 3px rgba(124,140,255,.35)!important;outline:none}',
            '#dp .dp-bg{position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 50% at 50% 0%,#1c2456 0%,transparent 70%),radial-gradient(60% 40% at 100% 100%,rgba(20,184,166,.12),transparent 70%),#0a0d1f}',
            '#dp .dp-top{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:rgba(10,13,31,.85);border-bottom:1px solid rgba(255,255,255,.07);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
            '#dp .dp-x{width:40px;height:40px;border-radius:14px;background:rgba(255,255,255,.07);font-size:16px;font-weight:900;color:#aab3d6}',
            '#dp .dp-tm{display:flex;align-items:center;gap:6px;font-weight:900;font-size:16px;font-variant-numeric:tabular-nums}#dp .dp-tm.low{color:#fda4af;animation:dpBeat 1s infinite}',
            '#dp .dp-stats{margin-left:auto;display:flex;gap:12px;font-size:15px}#dp .dp-stats span{display:flex;align-items:center;gap:3px}#dp .dp-stats b{font-weight:900}',
            '#dp .dp-main{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:14px 16px calc(40px + env(safe-area-inset-bottom,0px))}',
            '#dp .dp-btn{display:block;width:100%;border-radius:18px;padding:14px 16px;font-size:15.5px;font-weight:900;letter-spacing:.03em;text-transform:uppercase;color:#fff;background:linear-gradient(180deg,#7c8cff,#5865f2);box-shadow:0 5px 0 #3b44b8;transition:transform .07s,box-shadow .07s;margin-top:12px;text-align:center}',
            '#dp .dp-btn:active{transform:translateY(4px);box-shadow:0 1px 0 #3b44b8}#dp .dp-btn:disabled{opacity:.5;transform:none}',
            '#dp .dp-btn.big{padding:17px;font-size:17px}#dp .dp-btn.ghost{background:rgba(255,255,255,.07);box-shadow:0 4px 0 rgba(0,0,0,.35);color:#dfe3ff;text-transform:none;letter-spacing:0}',
            '#dp .dp-btn.green{background:linear-gradient(180deg,#4ade80,#16a34a);box-shadow:0 5px 0 #15803d}#dp .dp-btn.red{background:linear-gradient(180deg,#fb7185,#e11d48);box-shadow:0 5px 0 #9f1239}',
            '#dp .dp-row{display:flex;gap:10px}#dp .dp-row>*{flex:1}',
            /* picker */
            '#dp .dp-pick{max-width:520px;margin:0 auto;text-align:center}#dp .dp-pick h1{font-size:26px;line-height:1.15;margin:12px 0 6px;font-weight:900}',
            '#dp .dp-masc{width:76px;height:76px;margin:0 auto}#dp .dp-masc.big{width:110px;height:110px;animation:dpFloat2 3s ease-in-out infinite}',
            '#dp .dp-lead{color:#aab3d6;margin:0 0 18px;font-size:14.5px}#dp .dp-wxm{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.07);color:#dfe3ff}#dp .dp-wxm i{font-style:normal;font-size:18px}',
            '#dp .dp-times{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#dp .dp-time{border-radius:20px;padding:12px 4px 10px;background:#1a2045;box-shadow:0 5px 0 #0f1430;display:flex;flex-direction:column;align-items:center;transition:transform .07s}',
            '#dp .dp-time:active{transform:translateY(4px);box-shadow:0 1px 0 #0f1430}#dp .dp-time b{font-size:24px;font-weight:900;line-height:1}#dp .dp-time small{font-size:11px;color:#8b93b8;font-weight:800}#dp .dp-time em{font-style:normal;font-size:10.5px;margin-top:4px;color:#c3c9ea;font-weight:700}',
            '#dp .dp-time.on{background:linear-gradient(180deg,#ffd54a,#f59e0b);color:#4a2a00;box-shadow:0 5px 0 #b45309}#dp .dp-time.on small,#dp .dp-time.on em{color:#5b3300}',
            '#dp .dp-cust{display:block;margin:18px 0 6px;font-size:13.5px;color:#aab3d6;font-weight:700}#dp .dp-cust input{display:block;width:100%;margin-top:10px;accent-color:#ffd54a}',
            '#dp .dp-est{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0 4px}#dp .dp-est span{font-size:13px;padding:7px 11px;border-radius:12px;background:rgba(255,255,255,.06)}',
            '#dp .dp-fine{font-size:12px;color:#7d86ad;margin-top:12px}',
            /* path */
            '#dp .dp-unit{max-width:520px;margin:0 auto 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-radius:22px;background:linear-gradient(135deg,#5865f2,#7c3aed);box-shadow:0 6px 0 #3b2b9a}',
            '#dp .dp-unit small{display:block;font-size:11.5px;opacity:.85;font-weight:800;text-transform:uppercase;letter-spacing:.06em}#dp .dp-unit b{display:block;font-size:18px;font-weight:900}#dp .dp-unit>div>span{font-size:13px;opacity:.9}',
            '#dp .dp-unit .dp-wxm{background:rgba(0,0,0,.22);flex-direction:column;gap:0;padding:8px 10px;border-radius:14px;font-size:11px;max-width:120px;text-align:center}#dp .dp-unit .dp-wxm b{font-size:16px}',
            '#dp .dp-path{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px;padding:22px 0 10px}',
            '#dp .dp-slot{position:relative;transform:translateX(var(--x));display:flex;flex-direction:column;align-items:center}',
            '#dp .dp-node{position:relative;width:78px;height:72px;border-radius:50%;background:radial-gradient(circle at 50% 30%,var(--c1),var(--c2));box-shadow:0 8px 0 var(--c3),0 14px 24px -6px rgba(0,0,0,.6);display:grid;place-items:center;transition:transform .08s,box-shadow .08s}',
            '#dp .dp-node:active{transform:translateY(6px);box-shadow:0 2px 0 var(--c3)}#dp .dp-ni{font-size:30px;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}',
            '#dp .dp-node.lock{background:radial-gradient(circle at 50% 30%,#3b4268,#2a3052);box-shadow:0 8px 0 #1b2040}#dp .dp-node.lock .dp-ni{font-size:24px;opacity:.75}',
            '#dp .dp-node.done{background:radial-gradient(circle at 50% 30%,#ffe27a,#f5b324);box-shadow:0 8px 0 #c07a06,0 14px 24px -6px rgba(0,0,0,.6)}#dp .dp-node.done .dp-ni{color:#7a4a00;font-weight:900;font-size:32px}',
            '#dp .dp-stars{position:absolute;bottom:-26px;display:flex;gap:1px;font-size:13px}#dp .dp-stars i{font-style:normal;color:#3b4268}#dp .dp-stars i.on{color:#ffd54a}',
            '#dp .dp-node.cur{animation:dpBob2 1.8s ease-in-out infinite}#dp .dp-ring2{position:absolute;inset:-12px;width:calc(100% + 24px);height:calc(100% + 24px);pointer-events:none}#dp .dp-ring2 circle{fill:none;stroke:rgba(255,255,255,.22);stroke-width:6}',
            '#dp .dp-start{position:absolute;top:-46px;left:50%;transform:translateX(-50%);background:#fff;color:#5865f2;font-weight:900;font-size:14px;padding:8px 14px;border-radius:12px;letter-spacing:.06em;box-shadow:0 4px 0 #c9ceff;white-space:nowrap;animation:dpBob2 1.8s ease-in-out infinite}',
            '#dp .dp-start:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#fff}',
            '#dp .dp-lab{margin-top:14px;font-size:12px;font-weight:800;color:#c3c9ea;max-width:150px;text-align:center;line-height:1.2}#dp .dp-node.done+.dp-lab{margin-top:30px}',
            '#dp .dp-chest,#dp .dp-trophy{width:74px;height:66px;border-radius:20px;font-size:38px;display:grid;place-items:center;background:linear-gradient(180deg,#3a3f63,#272c4d);box-shadow:0 7px 0 #1a1e3a;filter:grayscale(.75) brightness(.8);transition:transform .08s}',
            '#dp .dp-chest.ready{filter:none;background:linear-gradient(180deg,#ffcf5a,#f08c00);box-shadow:0 7px 0 #a85d00;animation:dpWiggle 1.6s ease-in-out infinite}#dp .dp-chest.open{filter:none;background:linear-gradient(180deg,#2a3052,#1d2240);box-shadow:0 7px 0 #12162e}',
            '#dp .dp-chest.boom{animation:dpBoom .6s ease}#dp .dp-trophy.won{filter:none;background:linear-gradient(180deg,#ffe27a,#f5b324);box-shadow:0 7px 0 #c07a06;animation:dpWiggle 2s ease-in-out infinite}',
            '#dp .dp-node.pop{animation:dpPopIn .7s cubic-bezier(.2,.9,.3,1.4)}',
            '#dp .dp-pmasc{position:absolute;top:-6px;width:74px;height:74px;pointer-events:none;animation:dpFloat2 3s ease-in-out infinite}#dp .dp-pmasc.r{left:calc(100% + 26px)}#dp .dp-pmasc.l{right:calc(100% + 26px)}',
            '#dp .dp-bub{position:absolute;top:-30px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:11.5px;font-weight:800;background:#fff;color:#2a2f55;padding:5px 9px;border-radius:10px}',
            '#dp .dp-bonus{max-width:420px;margin:26px auto 0;text-align:center;padding:18px;border-radius:24px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}#dp .dp-bonus b{display:block;font-size:18px;margin-top:6px}#dp .dp-bonus p{color:#aab3d6;margin:6px 0 0;font-size:14px}',
            '#dp .dp-foot{text-align:center;font-size:12px;color:#6f789f;margin-top:26px}',
            /* sheet */
            '#dp .dp-sheet{position:absolute;inset:0;z-index:5;display:flex;align-items:flex-end;justify-content:center;background:rgba(4,6,16,.55)}#dp .dp-sheet[hidden]{display:none}',
            '#dp .dp-sh-in{width:min(520px,100%);border-radius:28px 28px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));background:#151a3a;border-top:1px solid rgba(255,255,255,.12);text-align:center;animation:dpUp2 .28s cubic-bezier(.2,.9,.3,1.1)}',
            '#dp .dp-sh-ic{width:68px;height:68px;margin:0 auto 10px;border-radius:22px;display:grid;place-items:center;font-size:34px;background:linear-gradient(180deg,var(--c1,#ffcf5a),var(--c2,#f08c00))}#dp .dp-sh-ic.big{font-size:44px;width:84px;height:84px}',
            '#dp .dp-sh-t{display:block;font-size:20px;font-weight:900}#dp .dp-sh-p{color:#b7bfe3;font-size:14.5px;line-height:1.45;margin:8px 0}',
            '#dp .dp-meta{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0 4px}#dp .dp-meta span{font-size:12px;font-weight:800;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.07)}',
            /* task */
            '#dp .dp-task{max-width:620px;margin:0 auto}#dp .dp-th{display:flex;align-items:center;gap:12px}#dp .dp-tic{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;font-size:26px;background:linear-gradient(180deg,var(--c1),var(--c2));box-shadow:0 4px 0 var(--c3);flex:0 0 auto}',
            '#dp .dp-th small{display:block;font-size:11.5px;color:#9aa3cc;font-weight:800;text-transform:uppercase;letter-spacing:.05em}#dp .dp-th b{display:block;font-size:19px;font-weight:900;line-height:1.2}',
            '#dp .dp-bar{height:12px;border-radius:99px;background:rgba(255,255,255,.08);margin:14px 0 16px;overflow:hidden}#dp .dp-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,var(--c1),var(--c2));transition:width .4s cubic-bezier(.2,.9,.3,1)}',
            '#dp .dp-card{border-radius:22px;padding:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);margin-bottom:12px}',
            '#dp .dp-ins{font-size:15px;line-height:1.45;color:#dfe3ff;margin:0 0 12px}#dp .dp-ins b{color:#fff}#dp .dp-hint{font-size:13px;color:#9aa3cc;margin:6px 0 0}',
            '#dp .dp-q{font-size:21px;font-weight:800;line-height:1.4;margin:6px 0 14px}#dp .dp-q u{text-decoration:none;border-bottom:3px dashed var(--c1);padding:0 18px}',
            '#dp .dp-opts{display:grid;gap:10px}#dp .dp-opts.g2{grid-template-columns:1fr 1fr}',
            '#dp .dp-o{border-radius:16px;padding:14px;font-size:16px;font-weight:800;text-align:left;background:#1a2045;box-shadow:0 4px 0 #0f1430;border:2px solid transparent;transition:transform .07s}#dp .dp-o:active{transform:translateY(3px);box-shadow:0 1px 0 #0f1430}',
            '#dp .dp-o.ok{background:#0f3d2a;border-color:#34d399;box-shadow:0 4px 0 #065f46;color:#a7f3d0}#dp .dp-o.bad{background:#4a1424;border-color:#fb7185;box-shadow:0 4px 0 #881337;color:#fecdd3;animation:dpShake .35s}',
            '#dp .dp-o.sel{border-color:#7c8cff;background:#252c63}#dp .dp-o:disabled{cursor:default}',
            '#dp .dp-fb{border-radius:16px;padding:12px 14px;margin-top:12px;font-size:14px;line-height:1.4}#dp .dp-fb.ok{background:rgba(52,211,153,.12);color:#a7f3d0}#dp .dp-fb.no{background:rgba(251,113,133,.12);color:#fecdd3}',
            '#dp textarea,#dp input[type=text]{width:100%;border-radius:16px;border:2px solid rgba(255,255,255,.12);background:#0e1230;color:#fff;padding:12px 14px;font:600 15.5px/1.4 inherit;resize:vertical}',
            '#dp textarea{min-height:70px}#dp .dp-lbl{display:block;font-size:12.5px;font-weight:800;color:#9aa3cc;margin:10px 0 6px}',
            '#dp .dp-mic{display:flex;flex-direction:column;align-items:center;gap:10px;margin:14px 0}#dp .dp-micb{position:relative;width:92px;height:92px;border-radius:50%;background:linear-gradient(180deg,#fb7185,#e11d48);box-shadow:0 7px 0 #9f1239;display:grid;place-items:center;transition:transform .07s}',
            '#dp .dp-micb:active{transform:translateY(5px);box-shadow:0 2px 0 #9f1239}#dp .dp-micb .dp-mi{font-size:38px;position:relative;z-index:1}#dp .dp-micb .dp-ring{position:absolute;inset:0;border-radius:50%;background:rgba(251,113,133,.35);transition:transform .08s;z-index:0}',
            '#dp .dp-micb.on{background:linear-gradient(180deg,#f43f5e,#be123c);animation:dpBeat 1.2s infinite}#dp .dp-micb.wait{opacity:.6;animation:dpSpin 1s linear infinite}#dp .dp-mict{font-size:13.5px;color:#b7bfe3;font-weight:700;text-align:center}',
            '#dp .dp-w{border-radius:6px;padding:0 2px;cursor:pointer}#dp .dp-w.ok{color:#6ee7b7}#dp .dp-w.no{color:#fda4af;text-decoration:underline wavy rgba(251,113,133,.7)}',
            '#dp .dp-play{display:inline-flex;align-items:center;gap:8px;border-radius:14px;padding:10px 14px;background:rgba(255,255,255,.08);font-weight:800;font-size:14px;margin:4px 4px 0 0}',
            '#dp .dp-big{font-size:46px;text-align:center;margin:8px 0}#dp .dp-empty{text-align:center;color:#aab3d6;padding:30px 10px}',
            '#dp .dp-chips{margin:18px 0 6px;text-align:left}#dp .dp-chips>b{font-size:16px}#dp .dp-chips>p{font-size:13px;color:#9aa3cc;margin:2px 0 10px}',
            '#dp .dp-chip2{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border-radius:16px;padding:12px 14px;margin-bottom:8px;background:linear-gradient(135deg,rgba(167,139,250,.2),rgba(88,101,242,.18));border:1px solid rgba(167,139,250,.35);box-shadow:0 4px 0 rgba(0,0,0,.3)}',
            '#dp .dp-chip2 span{font-weight:900;font-size:15px}#dp .dp-chip2 small{display:block;font-size:12px;color:#c3c9ea;flex:1}#dp .dp-chip2 i{font-style:normal;margin-left:auto;font-weight:900;color:#c4b5fd}#dp .dp-chip2:active{transform:translateY(3px)}',
            '#dp .dp-chk{text-align:left;margin-top:8px}#dp .dp-chk-h{display:flex;gap:14px;align-items:center;margin-bottom:12px}#dp .dp-chk-h p{margin:4px 0 0;font-size:13.5px;color:#b7bfe3}',
            '#dp .dp-score{flex:0 0 auto;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;align-content:center;background:conic-gradient(#34d399 calc(var(--p)*1%),rgba(255,255,255,.1) 0);position:relative}',
            '#dp .dp-score:before{content:"";position:absolute;inset:7px;border-radius:50%;background:#12163a}#dp .dp-score b,#dp .dp-score small{position:relative;line-height:1}#dp .dp-score b{font-size:22px}#dp .dp-score small{font-size:10px;color:#9aa3cc}',
            '#dp .dp-sent{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:16px;margin-bottom:8px;background:rgba(255,255,255,.04)}#dp .dp-sent>i{flex:0 0 auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:13px}',
            '#dp .dp-sent.ok>i{background:#065f46;color:#a7f3d0}#dp .dp-sent.no>i{background:#9f1239;color:#fecdd3}#dp .dp-sent p{margin:0;font-size:14.5px;line-height:1.45}#dp .dp-sent p.fx{color:#a7f3d0;margin-top:4px}#dp .dp-sent small{display:block;font-size:12px;color:#9aa3cc;margin-top:2px}',
            '#dp .dp-sent>div{flex:1;min-width:0}#dp .dp-sent .tg{flex:0 0 auto;font-size:10.5px;font-weight:800;color:#c4b5fd;background:rgba(167,139,250,.14);padding:4px 7px;border-radius:8px;max-width:96px;text-align:center}',
            '#dp del{color:#fda4af;text-decoration:line-through}#dp ins{color:#6ee7b7;text-decoration:none;font-weight:800;margin-left:4px}#dp .dp-tip{font-size:13.5px;color:#fde68a;background:rgba(253,230,138,.08);padding:10px 12px;border-radius:14px}',
            /* result */
            '#dp .dp-res{max-width:560px;margin:0 auto;text-align:center}#dp .dp-rstars{display:flex;justify-content:center;gap:6px;margin-top:14px}#dp .dp-rstars i{font-style:normal;font-size:54px;color:#2a3052;transform:scale(.4);opacity:0;animation:dpStar .5s cubic-bezier(.2,.9,.3,1.5) forwards}#dp .dp-rstars i:nth-child(2){font-size:66px;margin-top:-10px}#dp .dp-rstars i.on{color:#ffd54a;text-shadow:0 4px 0 #c07a06}',
            '#dp .dp-res h2{font-size:28px;font-weight:900;margin:6px 0}#dp .dp-rsum{color:#c3c9ea;font-size:15px;margin:0 0 14px}',
            '#dp .dp-rwd{display:flex;gap:10px;margin:8px 0 14px}#dp .dp-rwd div{flex:1;border-radius:18px;padding:12px 6px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}#dp .dp-rwd b{display:block;font-size:24px;font-weight:900;font-variant-numeric:tabular-nums}#dp .dp-rwd small{font-size:11.5px;color:#9aa3cc;font-weight:800}',
            '@keyframes dpFloat2{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes dpBob2{0%,100%{transform:translate(var(--bx,0),0)}50%{transform:translate(var(--bx,0),-4px)}}',
            '#dp .dp-start{--bx:-50%}',
            '@keyframes dpWiggle{0%,100%{transform:rotate(0)}10%{transform:rotate(-6deg)}20%{transform:rotate(6deg)}30%{transform:rotate(0)}}@keyframes dpBoom{0%{transform:scale(1)}40%{transform:scale(1.35) rotate(-8deg)}100%{transform:scale(1)}}',
            '@keyframes dpPopIn{0%{transform:scale(.6)}60%{transform:scale(1.18)}100%{transform:scale(1)}}@keyframes dpUp2{from{transform:translateY(60px);opacity:.3}}@keyframes dpStar{to{transform:scale(1);opacity:1}}',
            '@keyframes dpShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}@keyframes dpBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}@keyframes dpSpin{to{transform:rotate(360deg)}}',
            '@media(min-width:760px){#dp .dp-main{padding-top:22px}#dp .dp-times{grid-template-columns:repeat(7,1fr)}}',
            '@media(prefers-reduced-motion:reduce){#dp *{animation:none!important;transition:none!important}#dp .dp-rstars i{opacity:1;transform:none}}'
        ].join('\n');
        D.head.appendChild(st);
    }

    /* ---------- kit for the engines ---------- */
    W.DPK = {
        E: (W.DPK && W.DPK.E) || {}, esc: esc, $: $, rng: rng, hash: hash, shuffle: shuffle, pick: pick, slice: slice, norm: norm, lev: lev, align: align, paintWords: paintWords,
        SFX: SFX, buzz: buzz, say: say, playUrl: playUrl, ttsUrl: ttsUrl, stopVoice: stopVoice, aiOn: aiOn, ai: ai, check: check, checkHTML: checkHTML, tensesIn: tensesIn, TENSE: TENSE,
        Recorder: Recorder, micUI: micUI, whisper: whisper, photo: photo, visionName: visionName, toast: toast, level: level, ac: ac, U: U, C: C
    };
    W.LRDP_APP = { open: open, close: function () { closeNow(); }, isOpen: isOpen, refresh: refresh, onTick: onTick, onTimeUp: onTimeUp, onWx: onWx, _build: buildPath, _finish: finish, _start: startTask };
})();
