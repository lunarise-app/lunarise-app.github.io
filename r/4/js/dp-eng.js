/* ================= Daily Task (Daily Path): the 29 task engines =================
   Each engine gets ctx = {t, v, el, A, B, r, prog(f), dirty(), onClean(fn), done(result), alive()}
   and ends with ctx.done({score 0..1, sum, html, chips:[{id,why}], words:[...]}). */
(function () {
    'use strict';
    var K = window.DPK, E = K.E, esc = K.esc, $ = K.$, SFX = K.SFX;

    /* ---------- small shared pieces ---------- */
    function lvls() { var l = K.level(); return /A1|A2/.test(l) ? [0] : /B1/.test(l) ? [0, 1] : /B2/.test(l) ? [1, 2] : [1, 2]; }
    function sents(c, n, salt) { var L = lvls(), pool = c.A.sent.filter(function (x) { return L.indexOf(x[0]) >= 0; }); if (pool.length < n * 3) pool = c.A.sent; return K.slice(pool, n, c.v, salt || c.t.e).map(function (x) { return x[2]; }); }
    function wordsOf(s) { return String(s).split(/\s+/).filter(Boolean); }
    function speakBtn(text, label, slow) { return '<button class="dp-play" type="button" data-sp="' + esc(text) + '"' + (slow ? ' data-slow="1"' : '') + '>' + (label || '🔊 Listen') + '</button>'; }
    /* listen buttons inside an engine */
    function wireSpeak(el) { el.addEventListener('click', function (e) { var b = e.target.closest('[data-sp]'); if (!b) return; K.SFX.tap(); b.classList.add('on'); K.say(b.getAttribute('data-sp'), { rate: b.getAttribute('data-slow') ? .72 : 1 }).then(function () { b.classList.remove('on'); }); }); }
    function vals(el, sel) { return Array.prototype.map.call(el.querySelectorAll(sel), function (x) { return x.value.trim(); }); }
    function loading(el, msg) { el.innerHTML = '<div class="dp-empty"><div class="dp-masc" style="animation:dpFloat2 1.2s ease-in-out infinite">' + K.C.mascot('wow') + '</div><b style="display:block;margin-top:8px">' + esc(msg || 'Luna is checking your English…') + '</b><p style="font-size:13px">This takes a few seconds.</p></div>'; }
    function sentenceSplit(t) { return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) ? String(t).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g).map(function (s) { return s.trim(); }).filter(function (s) { return s.split(' ').length >= 2; }) : []; }
    function bigWords(text, n) { var seen = {}, out = []; (String(text).toLowerCase().match(/[a-z]{7,}/g) || []).forEach(function (w) { if (!seen[w] && out.length < (n || 6)) { seen[w] = 1; out.push(w); } }); return out; }

    /* generic multiple-choice series: items → {q(html), opts[], ans, note(html)} */
    function quiz(c, items, o) {
        o = o || {}; var i = 0, good = 0, tries = 0;
        function show() {
            var it = items[i]; c.prog(i / items.length); tries = 0;
            var opts = K.shuffle(it.opts, c.r);
            c.el.innerHTML = (o.ins ? '<p class="dp-ins">' + o.ins + '</p>' : '') + '<div class="dp-card">' + (it.pre || '') + '<div class="dp-q">' + it.q + '</div><div class="dp-opts' + (opts.every(function (x) { return String(x).length < 14; }) && opts.length === 4 ? ' g2' : '') + '">' + opts.map(function (x) { return '<button class="dp-o" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div><div id="dpq-fb"></div></div>';
            if (it.say) K.say(it.say);
        }
        c.el.onclick = function (e) {
            var b = e.target.closest('.dp-o'); if (b && !b.disabled) {
                var it = items[i], ok = b.dataset.v === String(it.ans); c.dirty();
                if (ok) { if (!tries) good++; else good += .5; SFX.ok(); K.buzz(10); }
                else { SFX.no(); K.buzz([20, 40, 20]); }
                tries++;
                if (ok || tries >= 2 || it.opts.length <= 2) {
                    Array.prototype.forEach.call(c.el.querySelectorAll('.dp-o'), function (x) { x.disabled = true; if (x.dataset.v === String(it.ans)) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
                    $('dpq-fb').innerHTML = '<div class="dp-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✓ Correct!' : '✗ The answer: ' + esc(it.ans)) + '</b>' + (it.note ? '<div style="margin-top:4px">' + it.note + '</div>' : '') + '</div><button class="dp-btn" id="dpq-nx">' + (i + 1 < items.length ? 'Next' : 'Finish') + '</button>';
                } else { b.classList.add('bad'); b.disabled = true; $('dpq-fb').innerHTML = '<div class="dp-fb no">Not quite. Try once more!</div>'; }
                return;
            }
            if (e.target.id === 'dpq-nx') { i++; if (i < items.length) show(); else { c.prog(1); o.end(good / items.length, good); } }
        };
        show();
    }
    /* sentence building with word chips */
    function builder(c, list, o) {
        var i = 0, good = 0;
        function show() {
            c.prog(i / list.length);
            var target = list[i].s, ws = wordsOf(target.replace(/[.?!]$/, '')), tail = (target.match(/[.?!]$/) || [''])[0], chips = K.shuffle(ws.map(function (w, k) { return { w: w, k: k }; }), c.r), built = [], tries = 0;
            if (chips.map(function (x) { return x.k; }).join() === ws.map(function (_, k) { return k; }).join()) chips.reverse();
            function paint() {
                $('dpb-b').innerHTML = built.length ? built.map(function (x, n) { return '<button class="dp-chipw on" data-n="' + n + '">' + esc(x.w) + '</button>'; }).join('') + '<span class="dp-tail">' + esc(tail) + '</span>' : '<span class="dp-ph">Tap the words in the right order</span>';
                $('dpb-p').innerHTML = chips.map(function (x) { return '<button class="dp-chipw' + (built.indexOf(x) >= 0 ? ' gone' : '') + '" data-k="' + x.k + '"' + (built.indexOf(x) >= 0 ? ' disabled' : '') + '>' + esc(x.w) + '</button>'; }).join('');
                $('dpb-ok').disabled = built.length !== chips.length;
            }
            c.el.innerHTML = (o.ins ? '<p class="dp-ins">' + o.ins + '</p>' : '') + '<div class="dp-card">' + (list[i].pre || '') + '<div class="dp-built" id="dpb-b"></div><div class="dp-pool" id="dpb-p"></div><div id="dpb-fb"></div><button class="dp-btn" id="dpb-ok">Check</button></div>' + (o.scene ? o.scene(i) : '');
            paint();
            c.el.onclick = function (e) {
                var p = e.target.closest('#dpb-p .dp-chipw'); if (p && !p.disabled) { SFX.pop(); c.dirty(); built.push(chips.filter(function (x) { return String(x.k) === p.dataset.k; })[0]); paint(); return; }
                var q = e.target.closest('#dpb-b .dp-chipw'); if (q) { built.splice(+q.dataset.n, 1); paint(); return; }
                if (e.target.id === 'dpb-ok' && !e.target.disabled) {
                    var ans = built.map(function (x) { return x.w; }).join(' ') + tail, ok = K.norm(ans) === K.norm(target) || (list[i].alt || []).some(function (a) { return K.norm(a) === K.norm(ans); });
                    tries++;
                    if (ok) { if (tries === 1) good++; else good += .5; SFX.ok(); if (o.onRight) o.onRight(i); $('dpb-fb').innerHTML = '<div class="dp-fb ok"><b>✓ Correct!</b> ' + speakBtn(target, '🔊') + '</div>'; e.target.outerHTML = '<button class="dp-btn green" id="dpb-nx">' + (i + 1 < list.length ? 'Next' : 'Finish') + '</button>'; }
                    else if (tries >= 2) { SFX.no(); $('dpb-fb').innerHTML = '<div class="dp-fb no"><b>The right order:</b> ' + esc(target) + '</div>'; e.target.outerHTML = '<button class="dp-btn" id="dpb-nx">' + (i + 1 < list.length ? 'Next' : 'Finish') + '</button>'; }
                    else { SFX.no(); K.buzz([20, 40, 20]); $('dpb-fb').innerHTML = '<div class="dp-fb no">Almost! Look at the word order again.</div>'; }
                    return;
                }
                if (e.target.id === 'dpb-nx') { i++; if (i < list.length) show(); else { c.prog(1); o.end(good / list.length); } }
                var sp = e.target.closest('[data-sp]'); if (sp) K.say(sp.getAttribute('data-sp'));
            };
        }
        show();
    }
    /* writing + AI check → result */
    async function checkAndFinish(c, list, ctxText, extra) {
        extra = extra || {}; loading(c.el);
        var r = await K.check(list, ctxText); if (!c.alive()) return;
        var bonus = extra.bonus || 0, score = Math.min(1, (r.score / 100) * (extra.mult || 1) + bonus);
        r.score = Math.round(score * 100);   // the ring and the result card show the same score
        c.done({ score: score, sum: extra.sum || (r.items.filter(function (x) { return x.ok; }).length + ' of ' + r.items.length + ' sentences correct'), html: (extra.pre || '') + K.checkHTML(r), chips: r.work_on, words: extra.words });
    }
    function tenseHintPair(v) { var P = [['Present Simple', 'Future Simple (will)'], ['Past Simple', 'Present Perfect'], ['Present Continuous', 'Going to'], ['Past Continuous', 'Past Simple'], ['Present Perfect', 'Future Continuous'], ['a comparative', 'a modal verb (can / should / must)'], ['Past Simple', 'a first conditional (If …, will …)']]; return P[v % P.length]; }

    /* ======================= WRITING ======================= */
    /* 1. Letter Hunt: photograph things that start with 5 letters, write 2 sentences for each */
    E.snap = function (c) {
        var tw = c.B.snapT[c.v % c.B.snapT.length], pool = 'ABCDEFGHIKLMNOPRSTW'.split(''), letters = K.shuffle(pool, c.r).slice(0, 5), hp = tenseHintPair(c.v);
        var S = letters.map(function (l) { return { l: l, img: '', name: '', s1: '', s2: '', ai: '' }; }), i = 0;
        function step() {
            var it = S[i]; c.prog(i / 5);
            c.el.innerHTML = '<p class="dp-ins"><b>' + esc(tw[0]) + ':</b> ' + esc(tw[1]) + ' Find something that starts with each letter, take a photo, then write 2 sentences about it.</p>' +
                '<div class="dp-letters">' + S.map(function (x, k) { return '<span class="' + (k === i ? 'cur' : x.name ? 'ok' : '') + '">' + x.l + '</span>'; }).join('') + '</div>' +
                '<div class="dp-card"><div class="dp-snap"><div class="dp-big-l">' + it.l + '</div><div class="dp-ph-box" id="sn-ph">' + (it.img ? '<img src="' + it.img + '" alt="Your photo">' : '<span>📷</span>') + '</div></div>' +
                '<div class="dp-row"><button class="dp-btn" data-s="cam">' + (it.img ? 'Retake' : 'Take photo') + '</button><button class="dp-btn ghost" data-s="gal">Gallery</button></div><p class="dp-hint" id="sn-ai">' + (it.ai ? esc(it.ai) : 'No camera? You can type the word and skip the photo.') + '</p>' +
                '<label class="dp-lbl">What is it? (starts with ' + it.l + ')</label><input type="text" id="sn-n" value="' + esc(it.name) + '" placeholder="e.g. ' + esc(({ A: 'apple', B: 'book', C: 'coffee', D: 'door', E: 'eraser', F: 'fork', G: 'glass', H: 'hat', I: 'ice cream', K: 'key', L: 'lamp', M: 'mirror', N: 'notebook', O: 'orange', P: 'pen', R: 'remote', S: 'spoon', T: 'telephone', W: 'watch' })[it.l] || '') + '" autocomplete="off">' +
                '<label class="dp-lbl">Sentence 1 — try ' + esc(hp[0]) + '</label><textarea id="sn-1" rows="2">' + esc(it.s1) + '</textarea>' +
                '<label class="dp-lbl">Sentence 2 — try ' + esc(hp[1]) + '</label><textarea id="sn-2" rows="2">' + esc(it.s2) + '</textarea><p class="dp-hint" id="sn-err"></p>' +
                '<button class="dp-btn big" data-s="nx">' + (i < 4 ? 'Next letter' : 'Check my English') + '</button>' + (i ? '<button class="dp-btn ghost" data-s="bk">Back</button>' : '') + '</div>';
        }
        function grab() { var it = S[i]; it.name = $('sn-n').value.trim(); it.s1 = $('sn-1').value.trim(); it.s2 = $('sn-2').value.trim(); }
        c.el.onclick = function (e) {
            var b = e.target.closest('[data-s]'); if (!b) return; var a = b.dataset.s, it = S[i];
            if (a === 'cam' || a === 'gal') {
                grab(); K.photo(async function (url) {
                    if (!c.alive()) return;
                    c.dirty(); it.img = url; step(); SFX.pop();
                    if (!K.aiOn()) return; $('sn-ai').textContent = '🔎 Luna is looking at your photo…';
                    try { var r = await K.visionName(url, it.l); if (!c.alive() || S[i] !== it) return; var nm = String(r.name || '').toLowerCase().trim(); it.ai = '👀 Luna sees: ' + (nm || 'something') + ((r.alt || []).length ? ' · also: ' + r.alt.slice(0, 3).join(', ') : ''); var ai0 = $('sn-ai'); if (ai0) ai0.textContent = it.ai; if (nm && $('sn-n') && nm.charAt(0).toUpperCase() === it.l && !$('sn-n').value.trim()) { $('sn-n').value = nm; } }
                    catch (x) { if ($('sn-ai')) $('sn-ai').textContent = 'Nice photo! Now name it and write about it.'; }
                }, a === 'gal'); return;
            }
            if (a === 'bk') { grab(); i--; step(); return; }
            if (a === 'nx') {
                grab(); var err = '';
                if (!it.name || it.name.charAt(0).toUpperCase() !== it.l) err = 'The word must start with “' + it.l + '”.';
                else if (wordsOf(it.s1).length < 3 || wordsOf(it.s2).length < 3) err = 'Write two full sentences (3 words or more each).';
                if (err) { $('sn-err').textContent = '⚠️ ' + err; SFX.no(); return; }
                c.dirty(); SFX.ok();
                if (i < 4) { i++; step(); c.el.scrollIntoView ? c.el.parentNode.parentNode.scrollTop = 0 : 0; return; }
                c.prog(1);
                var photos = S.filter(function (x) { return x.img; }).length;
                var col = '<div class="dp-collage">' + S.map(function (x) { return '<figure>' + (x.img ? '<img src="' + x.img + '" alt="">' : '<span>' + x.l + '</span>') + '<figcaption><b>' + x.l + '</b> ' + esc(x.name) + '</figcaption></figure>'; }).join('') + '</div>';
                var list = []; S.forEach(function (x) { list.push(x.s1, x.s2); });
                checkAndFinish(c, list, 'Letter Hunt: the learner photographed objects (' + S.map(function (x) { return x.name; }).join(', ') + ') and wrote two sentences about each, trying ' + hp[0] + ' and ' + hp[1] + '.', { mult: .9 + .02 * photos, pre: col, words: S.map(function (x) { return x.name; }), sum: photos + ' photos · ' + list.length + ' sentences' });
            }
        };
        step();
    };

    /* 2. Story Dice */
    var DICE_RULES = ['Tell it in the Past Simple — it happened yesterday.', 'Start with “Once upon a time…” and use Past Continuous once.', 'It is happening right now: use Present Continuous.', 'It will happen tomorrow: use will and going to.', 'Write it as a news report with the Present Perfect.', 'Make it a dream: “Last night I dreamt that…”', 'Use at least one “If …, …” sentence.', 'A mystery story: finish with a question.', 'Write it as a diary entry for today.', 'Make the dice talk to each other!', 'Use three adjectives and one comparative.', 'Write it as a text message to your best friend.', 'A funny story with a surprising ending.', 'Use “had” + past participle once (Past Perfect).', 'Tell it from the point of view of one of the objects.'];
    E.dice = function (c) {
        var rolls = 0, faces;
        function roll() { faces = K.shuffle(c.B.dice, K.rng(K.hash(c.t.id + ':' + rolls))).slice(0, 3); }
        roll();
        var rule = DICE_RULES[c.v % DICE_RULES.length];
        function paint(anim) {
            c.prog(.2);
            c.el.innerHTML = '<p class="dp-ins">Roll the dice, then write a short story (4–6 sentences) using <b>all three things</b>. ' + esc(rule) + '</p>' +
                '<div class="dp-dice' + (anim ? ' roll' : '') + '">' + faces.map(function (f) { return '<div><span>' + f[0] + '</span><small>' + esc(f[1]) + '</small></div>'; }).join('') + '</div>' +
                (rolls < 1 ? '<button class="dp-btn ghost" data-d="re">🎲 Roll again (once)</button>' : '') +
                '<label class="dp-lbl">Your story</label><textarea id="dc-t" rows="6" placeholder="Write 4–6 sentences…"></textarea><p class="dp-hint" id="dc-e">Words: <span id="dc-n">0</span></p><button class="dp-btn big" data-d="ok">Check my story</button>';
            $('dc-t').oninput = function () { c.dirty(); $('dc-n').textContent = wordsOf(this.value).length; };
        }
        c.el.onclick = function (e) {
            var b = e.target.closest('[data-d]'); if (!b) return;
            if (b.dataset.d === 're') { rolls++; roll(); SFX.pop(); paint(true); return; }
            var txt = $('dc-t').value.trim(), ss = sentenceSplit(txt);
            if (ss.length < 3) { $('dc-e').textContent = '⚠️ Write at least 3 sentences.'; SFX.no(); return; }
            var low = txt.toLowerCase(), used = faces.filter(function (f) { return low.indexOf(f[1].toLowerCase().slice(0, Math.max(3, f[1].length - 1))) >= 0; }).length;
            checkAndFinish(c, ss.slice(0, 8), 'Story Dice: write a story using ' + faces.map(function (f) { return f[1]; }).join(', ') + '. Rule: ' + rule, { mult: .85, bonus: used / 3 * .15, sum: 'You used ' + used + ' of 3 dice words', pre: '<div class="dp-dice sm">' + faces.map(function (f) { return '<div><span>' + f[0] + '</span><small>' + esc(f[1]) + '</small></div>'; }).join('') + '</div>' });
        };
        paint(true);
    };

    /* 3. Color Hunt */
    var COLF = { comparatives: 'Compare things: “My cup is bigger than my phone.”', superlatives: 'Use superlatives: “This is the oldest thing in my room.”', 'adjective order': 'Use two adjectives: “a small round red ball”.', 'prepositions of place': 'Say where it is: on, under, next to, between.', 'present perfect': 'Use Present Perfect: “I have had this bag for two years.”', 'there is / there are': 'Use “There is / There are…”.' };
    E.color = function (c) {
        var col = c.B.colorT[c.v % c.B.colorT.length], items = [{}, {}, {}], i = 0;
        function step() {
            c.prog(i / 3); var it = items[i];
            c.el.innerHTML = '<div class="dp-colhead" style="--cc:' + esc(col[1]) + '"><span></span><div><b>' + esc(col[0]) + ' hunt</b><small>Find 3 ' + esc(col[0].toLowerCase()) + ' things · ' + esc(col[2]) + '</small></div></div>' +
                '<p class="dp-ins">' + esc(COLF[col[2]] || '') + '</p><div class="dp-card"><div class="dp-snap"><div class="dp-big-l" style="background:' + esc(col[1]) + '">' + (i + 1) + '</div><div class="dp-ph-box">' + (it.img ? '<img src="' + it.img + '" alt="">' : '<span>📷</span>') + '</div></div>' +
                '<div class="dp-row"><button class="dp-btn" data-c="cam">' + (it.img ? 'Retake' : 'Take photo') + '</button><button class="dp-btn ghost" data-c="gal">Gallery</button></div>' +
                '<label class="dp-lbl">What is it?</label><input type="text" id="co-n" value="' + esc(it.name || '') + '" placeholder="e.g. my ' + esc(col[0].toLowerCase()) + ' mug"><label class="dp-lbl">Your sentence (' + esc(col[2]) + ')</label><textarea id="co-s" rows="2">' + esc(it.s || '') + '</textarea><p class="dp-hint" id="co-e"></p><button class="dp-btn big" data-c="nx">' + (i < 2 ? 'Next thing' : 'Check my English') + '</button></div>';
        }
        c.el.onclick = function (e) {
            var b = e.target.closest('[data-c]'); if (!b) return; var it = items[i];
            it.name = $('co-n').value.trim(); it.s = $('co-s').value.trim();
            if (b.dataset.c === 'cam' || b.dataset.c === 'gal') { K.photo(function (u) { if (!c.alive()) return; it.img = u; c.dirty(); step(); }, b.dataset.c === 'gal'); return; }
            if (!it.name || wordsOf(it.s).length < 4) { $('co-e').textContent = '⚠️ Name the thing and write a sentence (4+ words).'; SFX.no(); return; }
            SFX.ok(); c.dirty(); if (i < 2) { i++; step(); return; }
            var pre = '<div class="dp-collage c3">' + items.map(function (x) { return '<figure>' + (x.img ? '<img src="' + x.img + '" alt="">' : '<span style="background:' + esc(col[1]) + '"></span>') + '<figcaption>' + esc(x.name) + '</figcaption></figure>'; }).join('') + '</div>';
            checkAndFinish(c, items.map(function (x) { return x.s; }), 'Color Hunt: describe three ' + col[0] + ' objects using ' + col[2] + '.', { pre: pre, words: items.map(function (x) { return x.name.replace(/^(my|a|an|the)\s+/i, ''); }) });
        };
        step();
    };

    /* 4. Weather Reporter — uses the real weather outside */
    E.weather = function (c) {
        var tw = c.B.weatherT[c.v % c.B.weatherT.length], w = K.C.wx();
        var card = w ? '<div class="dp-wxcard" ><span>' + w.ic + '</span><div><b>' + w.temp + '° · ' + esc(w.label) + '</b><small>' + esc(w.city) + ' · feels like ' + w.feel + '° · wind ' + w.wind + ' km/h · humidity ' + w.hum + '%</small>' + (w.tmr ? '<small>Tomorrow: ' + Math.round(w.tmr.lo) + '° to ' + Math.round(w.tmr.hi) + '°</small>' : '') + '</div></div>' : '<div class="dp-wxcard"><span>🌍</span><div><b>Look out of the window</b><small>Describe the weather you can see now.</small></div></div>';
        var words = ['sunny', 'cloudy', 'chilly', 'freezing', 'humid', 'breeze', 'forecast', 'shower', 'degrees', 'gloomy', 'scorching', 'drizzle'];
        c.prog(.2);
        c.el.innerHTML = '<p class="dp-ins"><b>' + esc(tw[0]) + ':</b> ' + esc(tw[1]) + '</p>' + card + '<div class="dp-wbank">' + words.map(function (x) { return '<span data-sp="' + x + '">' + x + '</span>'; }).join('') + '</div><label class="dp-lbl">Your report (3–5 sentences)</label><textarea id="wx-t" rows="5"></textarea><p class="dp-hint" id="wx-e"></p><button class="dp-btn big" id="wx-ok">Check my report</button>';
        wireSpeak(c.el);
        $('wx-t').oninput = function () { c.dirty(); };
        $('wx-ok').onclick = function () {
            var ss = sentenceSplit($('wx-t').value); if (ss.length < 3) { $('wx-e').textContent = '⚠️ Write at least 3 sentences.'; SFX.no(); return; }
            var facts = w ? ('Real weather now in ' + w.city + ': ' + w.temp + '°C, ' + w.label + ', wind ' + w.wind + ' km/h.') : '';
            checkAndFinish(c, ss.slice(0, 7), 'Weather report. ' + tw[1] + ' ' + facts, { words: words.filter(function (x) { return $('wx-t').value.toLowerCase().indexOf(x) < 0; }).slice(0, 5) });
        };
    };

    /* 5. Diary */
    E.diary = function (c) {
        var p = c.B.diary[c.v % c.B.diary.length]; c.prog(.2);
        c.el.innerHTML = '<div class="dp-diary"><small>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</small><b>' + esc(p) + '</b><textarea id="di-t" rows="7" placeholder="Dear diary…"></textarea></div><p class="dp-hint" id="di-e">3–6 sentences. Only you and Luna will read it.</p><button class="dp-btn big" id="di-ok">Check my writing</button>';
        $('di-t').oninput = function () { c.dirty(); };
        $('di-ok').onclick = function () { var ss = sentenceSplit($('di-t').value); if (ss.length < 3) { $('di-e').textContent = '⚠️ Write at least 3 sentences.'; SFX.no(); return; } checkAndFinish(c, ss.slice(0, 8), 'Diary prompt: ' + p); };
    };

    /* 6. Headline Writer */
    E.headline = function (c) {
        var n = c.B.news[c.v % c.B.news.length], tw = c.B.headT[c.v % c.B.headT.length]; c.prog(.2);
        c.el.innerHTML = '<p class="dp-ins">Read the news, then write a <b>headline</b> (' + esc(tw) + ') and one sentence that sums it up.</p><div class="dp-news"><small>📰 LunaRise News</small><p>' + esc(n.s) + '</p>' + speakBtn(n.s) + '</div><label class="dp-lbl">Headline</label><input type="text" id="hl-h" maxlength="90"><label class="dp-lbl">One-sentence summary</label><textarea id="hl-s" rows="2"></textarea><p class="dp-hint" id="hl-e"></p><button class="dp-btn big" id="hl-ok">Publish</button>';
        wireSpeak(c.el);
        $('hl-ok').onclick = async function () {
            var h = $('hl-h').value.trim(), s = $('hl-s').value.trim(); c.dirty();
            if (wordsOf(h).length < 3 || wordsOf(s).length < 5) { $('hl-e').textContent = '⚠️ Write a headline (3+ words) and a summary (5+ words).'; SFX.no(); return; }
            loading(c.el, 'The editor is reading your headline…');
            var j = null; try { j = await K.ai('You are a friendly newspaper editor and English teacher. Learner level ' + K.level() + '. Judge the learner headline for the story and the rule "' + tw + '". Reply JSON {"score":0-100,"comment":"max 25 words, specific","better":"an improved headline, max 10 words","summary_fix":"the summary corrected (minimal changes)","summary_errors":[{"wrong":"","right":"","why":""}]}', 'Story: ' + n.s + '\nHeadline: ' + h + '\nSummary: ' + s, { max: 500 }); } catch (e) { }
            if (!c.alive()) return;
            var kw = K.norm(n.h).split(' ').filter(function (x) { return x.length > 3; }), hit = kw.filter(function (x) { return K.norm(h).indexOf(x.slice(0, 4)) >= 0; }).length;
            var sc = j ? (+j.score || 60) / 100 : Math.min(1, .5 + hit / Math.max(1, kw.length) * .5);
            var html = '<div class="dp-news"><small>Your front page</small><h3 style="margin:4px 0;font-size:20px">' + esc(h) + '</h3><p>' + esc(s) + '</p></div>' + (j && j.comment ? '<div class="dp-fb ok">✍️ ' + esc(j.comment) + '</div>' : '') + '<div class="dp-fb ok"><b>Editor’s headline:</b> ' + esc((j && j.better) || n.h) + '</div>' + (j && j.summary_fix && K.norm(j.summary_fix) !== K.norm(s) ? '<div class="dp-fb no"><b>Better summary:</b> ' + esc(j.summary_fix) + '</div>' : '');
            c.done({ score: sc, sum: 'Headline published', html: html, chips: j && j.summary_errors && j.summary_errors.length ? K.tensesIn(s).slice(0, 1).map(function (t) { return { id: t, why: 'Check this form in your summary.' }; }) : [], words: bigWords(n.s, 5) });
        };
    };

    /* ======================= SPEAKING ======================= */
    /* 7. Sing & Repeat: an original song, a live beat, karaoke lyrics, your voice recorded and played back */
    function Beat(bpm, key, mood) {
        var a = K.ac(), out = a.createGain(), timer = 0, step = 0, next = 0, on = false, vol = .32;
        out.gain.value = vol; out.connect(a.destination);
        var ROOT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9 }[key] || 0, base = 130.81 * Math.pow(2, ROOT / 12);
        var prog = mood === 'dreamy' || mood === 'chill' ? [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]] : [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];
        var noise = (function () { var b = a.createBuffer(1, a.sampleRate * .5, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
        var sixteenth = 60 / bpm / 4;
        function env(g, t, peak, dec) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dec); }
        function kick(t) { var o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(g, t, .9, .3); o.connect(g); g.connect(out); o.start(t); o.stop(t + .32); }
        function snare(t) { var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1800; env(g, t, .45, .18); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + .2); }
        function hat(t, v) { var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000; env(g, t, v || .12, .05); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + .06); }
        function note(t, semi, dur, type, v, oct) { var o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = type; o.frequency.value = base * Math.pow(2, semi / 12) * (oct || 1); f.type = 'lowpass'; f.frequency.value = type === 'sawtooth' ? 1400 : 3000; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .04); g.gain.setValueAtTime(v, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); }
        function sched() {
            while (next < a.currentTime + .12) {
                var s = step % 16, bar = Math.floor(step / 16) % 4, ch = prog[bar];
                if (s === 0 || s === 8 || (mood === 'epic' && s === 10)) kick(next);
                if (s === 4 || s === 12) snare(next);
                if (s % 2 === 0) hat(next, s % 4 === 2 ? .14 : .07);
                if (s === 0) ch.forEach(function (n) { note(next, n, sixteenth * 15, 'sawtooth', .035, 1); });
                if (s === 0 || s === 6 || s === 8 || s === 14) note(next, ch[0], sixteenth * 2, 'triangle', .22, .5);
                if (mood === 'happy' || mood === 'funny') { if (s % 4 === 2) note(next, ch[(s / 2) % ch.length | 0] + 12, sixteenth, 'square', .025, 1); }
                next += sixteenth; step++;
            }
        }
        return {
            barDur: 16 * sixteenth,
            start: function () { if (on) return; on = true; step = 0; next = a.currentTime + .05; sched(); timer = setInterval(sched, 25); },
            stop: function () { on = false; clearInterval(timer); },
            vol: function (v) { out.gain.setTargetAtTime(v * vol / .32, a.currentTime, .08); },
            kill: function () { on = false; clearInterval(timer); try { out.disconnect(); } catch (e) { } }
        };
    }
    function karaoke(el, line, dur) {
        var ws = wordsOf(line), total = ws.reduce(function (a, w) { return a + w.length + 2; }, 0), t = 0;
        el.innerHTML = ws.map(function (w, i) { return '<span data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ');
        var spans = el.querySelectorAll('span'), timers = [];
        ws.forEach(function (w, i) { timers.push(setTimeout(function () { if (spans[i]) spans[i].classList.add('lit'); }, t * 1000)); t += dur * (w.length + 2) / total; });
        return function () { timers.forEach(clearTimeout); };
    }
    E.sing = function (c) {
        var song = c.B.songs[c.v % c.B.songs.length], beat = null, phase = 'intro', li = 0, recs = [], stopK = null, alive = true;
        var VOICE = 'coral', STYLE = 'Sing-song and rhythmic, like a cheerful pop chant for kids. Clear, bright pronunciation, steady beat, smiling voice.';
        (K.singUrls || []).forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) { } }); K.singUrls = [];
        c.onClean(function () { alive = false; if (beat) beat.kill(); if (stopK) stopK(); K.stopVoice(); recs.forEach(function (r) { if (r && r.url) K.singUrls.push(r.url); }); });
        function frame(inner) { c.el.innerHTML = '<div class="dp-stage" data-mood="' + esc(song.mood) + '"><div class="dp-eq"><i></i><i></i><i></i><i></i><i></i></div><small>' + esc(song.mood) + ' · ' + song.bpm + ' bpm · ' + esc(song.focus) + '</small><h3>🎵 ' + esc(song.t) + '</h3>' + inner + '</div>'; }
        function intro() {
            c.prog(0);
            frame('<div class="dp-lyrics">' + song.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div><p class="dp-hint">An original LunaRise song. First listen to Luna sing it with the beat. Then sing each line yourself — Luna records you and checks your pronunciation. 🎧 Headphones help!</p><button class="dp-btn big" data-g="listen">▶ Play the song</button><button class="dp-btn ghost" data-g="skipl">Skip to my turn</button>');
            /* warm up the voice in the background */
            song.lines.forEach(function (l) { K.ttsUrl(l, VOICE, STYLE); });
        }
        async function listen() {
            phase = 'listen'; c.dirty();
            frame('<div class="dp-kara" id="sg-k"></div><div class="dp-lyrics small" id="sg-all">' + song.lines.map(function (l, i) { return '<p data-l="' + i + '">' + esc(l) + '</p>'; }).join('') + '</div><button class="dp-btn ghost" data-g="skipl">Skip to my turn</button>');
            beat = beat || Beat(song.bpm, song.key, song.mood); beat.start();
            await new Promise(function (r) { setTimeout(r, beat.barDur * 1000); });
            for (var i = 0; i < song.lines.length && alive && phase === 'listen'; i++) {
                c.prog(i / song.lines.length * .3);
                Array.prototype.forEach.call(c.el.querySelectorAll('#sg-all p'), function (p) { p.classList.toggle('on', +p.dataset.l === i); });
                var t0 = Date.now();
                await K.say(song.lines[i], { voice: VOICE, style: STYLE, onStart: function (d) { var k = $('sg-k'); if (k) { if (stopK) stopK(); stopK = karaoke(k, song.lines[i], d); } } });
                var wait = beat.barDur * 2 * 1000 - (Date.now() - t0); if (wait > 0) await new Promise(function (r) { setTimeout(r, Math.min(wait, 1500)); });
            }
            if (alive && phase === 'listen') turn(0);
        }
        function turn(i) {
            phase = 'turn'; li = i; if (beat) beat.stop(); K.stopVoice(); c.prog(.3 + i / song.lines.length * .6);
            var line = song.lines[i], r = recs[i];
            frame('<div class="dp-linecount">Line ' + (i + 1) + ' of ' + song.lines.length + '</div><div class="dp-kara big" id="sg-k">' + (r ? K.paintWords(line, r.al) : esc(line)) + '</div>' +
                (r ? '<div class="dp-lscore"><b>' + Math.round(r.al.score * 100) + '%</b> ' + (r.al.score >= .85 ? 'Beautiful! 🎉' : r.al.score >= .6 ? 'Nice! Tap a red word to hear it.' : 'Try again — tap red words to hear them.') + (r.text ? '<small>Luna heard: “' + esc(r.text) + '”</small>' : '') + '</div>' : '') +
                '<div class="dp-row"><button class="dp-btn ghost" data-g="hear">🔊 Luna sings</button>' + (r ? '<button class="dp-btn ghost" data-g="me">▶ My voice</button>' : '') + '</div><div id="sg-mic"></div>' +
                (r ? '<button class="dp-btn big" data-g="next">' + (i + 1 < song.lines.length ? 'Next line' : 'Hear my performance') + '</button>' : ''));
            K.micUI($('sg-mic'), {
                label: r ? 'Tap to sing it again' : 'Tap, sing the line, tap again', max: 12, prompt: 'Song lyric: ' + line, cb: function (res) {
                    if (beat) { beat.vol(1); beat.stop(); }
                    var al = K.align(line, res.text || ''); if (recs[i]) { try { URL.revokeObjectURL(recs[i].url); } catch (e) { } }
                    recs[i] = { url: res.url, al: al, text: res.text }; if (al.score >= .85) SFX.ok(); else if (al.score < .5) SFX.no();
                    turn(i);
                }
            });
            /* the beat plays quietly while you sing */
            var mb = c.el.querySelector('.dp-micb'); if (mb) mb.addEventListener('click', function () { setTimeout(function () { if (mb.classList.contains('on')) { beat = beat || Beat(song.bpm, song.key, song.mood); beat.vol(.35); beat.start(); } }, 300); });
        }
        async function finale() {
            phase = 'final'; c.prog(.95);
            frame('<div class="dp-kara big" id="sg-k">🎤 Your performance</div><p class="dp-hint">Luna plays your voice over the beat.</p><button class="dp-btn ghost" data-g="stopf">Stop</button>');
            beat = beat || Beat(song.bpm, song.key, song.mood); beat.vol(1); beat.start();
            await new Promise(function (r) { setTimeout(r, beat.barDur * 1000); });
            for (var i = 0; i < song.lines.length && alive && phase === 'final'; i++) {
                var rr = recs[i]; var k = $('sg-k'); if (k) k.innerHTML = rr ? K.paintWords(song.lines[i], rr.al) : esc(song.lines[i]);
                if (rr && rr.url) await K.playUrl(rr.url, 14000);
            }
            if (beat) beat.stop();
            if (alive) results();
        }
        function results() {
            var sc = recs.reduce(function (a, r) { return a + (r ? r.al.score : 0); }, 0) / song.lines.length, miss = {};
            recs.forEach(function (r) { if (r) r.al.words.forEach(function (w, k) { if (!r.al.ok[k] && w.length > 2) miss[w] = 1; }); });
            var mw = Object.keys(miss).slice(0, 10);
            var html = '<div class="dp-card" style="text-align:left"><b>Line by line</b>' + song.lines.map(function (l, i) { var r = recs[i]; return '<p style="margin:8px 0 0">' + (r ? K.paintWords(l, r.al) + ' <small style="color:#9aa3cc">' + Math.round(r.al.score * 100) + '%</small>' : esc(l) + ' <small>skipped</small>') + '</p>'; }).join('') + '</div>' +
                (mw.length ? '<div class="dp-card" style="text-align:left"><b>Practise these sounds</b><p class="dp-hint">Tap a word to hear it, then say it three times.</p><div class="dp-wbank">' + mw.map(function (w) { return '<span data-say="' + esc(w) + '">' + esc(w) + '</span>'; }).join('') + '</div></div>' : '<div class="dp-fb ok">Every word was clear. You are a star! 🌟</div>') +
                (recs.some(Boolean) ? '<button class="dp-btn ghost" data-g="replay">▶ Play my performance again</button>' : '');
            c.done({ score: sc, sum: 'Pronunciation ' + Math.round(sc * 100) + '% · ' + recs.filter(Boolean).length + ' of ' + song.lines.length + ' lines sung', html: html, words: mw.slice(0, 6) });
            /* replay button lives on the result screen */
            var rb = document.querySelector('#dp [data-g="replay"]'); if (rb) rb.onclick = async function () { rb.disabled = true; for (var i = 0; i < recs.length; i++) if (recs[i] && recs[i].url) await K.playUrl(recs[i].url, 14000); rb.disabled = false; };
        }
        c.el.onclick = function (e) {
            var b = e.target.closest('[data-g]'); if (!b) return; var g = b.dataset.g;
            if (g === 'listen') listen();
            else if (g === 'skipl') { phase = 'x'; if (beat) beat.stop(); K.stopVoice(); turn(0); }
            else if (g === 'hear') { b.disabled = true; beat = beat || Beat(song.bpm, song.key, song.mood); beat.vol(1); beat.start(); K.say(song.lines[li], { voice: VOICE, style: STYLE, onStart: function (d) { var k = $('sg-k'); if (k) { if (stopK) stopK(); stopK = karaoke(k, song.lines[li], d); } } }).then(function () { setTimeout(function () { if (beat) beat.stop(); b.disabled = false; }, 400); }); }
            else if (g === 'me') { var r = recs[li]; if (r) { K.stopVoice(); K.playUrl(r.url); } }
            else if (g === 'next') { if (li + 1 < song.lines.length) turn(li + 1); else finale(); }
            else if (g === 'stopf') { phase = 'x'; if (beat) beat.stop(); results(); }
        };
        intro();
    };

    /* 8. Shadow Speaker */
    E.shadow = function (c) {
        var list = sents(c, 5, 'shadow'), i = 0, best = [];
        function show() {
            c.prog(i / list.length); var s = list[i], b = best[i];
            c.el.innerHTML = '<p class="dp-ins">Listen, then <b>copy the speaker</b>: the same words, rhythm and melody.</p><div class="dp-card"><div class="dp-q" id="sh-s">' + (b ? K.paintWords(s, b) : esc(s)) + '</div><div>' + speakBtn(s, '🔊 Normal') + speakBtn(s, '🐢 Slow', 1) + '</div>' + (b ? '<div class="dp-lscore"><b>' + Math.round(b.score * 100) + '%</b>' + (b.score >= .9 ? ' Perfect copy!' : ' Tap red words to hear them.') + '</div>' : '') + '<div id="sh-mic"></div>' + (b ? '<button class="dp-btn big" id="sh-nx">' + (i + 1 < list.length ? 'Next' : 'Finish') + '</button>' : '') + '</div>';
            K.micUI($('sh-mic'), { max: 10, prompt: s, cb: function (r) { c.dirty(); var al = K.align(s, r.text); if (!best[i] || al.score > best[i].score) best[i] = al; SFX[al.score >= .8 ? 'ok' : 'no'](); show(); } });
            var nx = $('sh-nx'); if (nx) nx.onclick = function () { i++; if (i < list.length) show(); else fin(); };
            if (!b) setTimeout(function () { if (c.alive()) K.say(s); }, 350);
        }
        function fin() { var sc = best.reduce(function (a, b) { return a + (b ? b.score : 0); }, 0) / list.length; c.done({ score: sc, sum: 'You copied ' + list.length + ' sentences · ' + Math.round(sc * 100) + '% clear', html: '<div class="dp-card" style="text-align:left">' + list.map(function (s, k) { return '<p>' + (best[k] ? K.paintWords(s, best[k]) : esc(s)) + '</p>'; }).join('') + '</div>' }); }
        wireSpeak(c.el); show();
    };

    /* 9. Tongue Twister */
    E.twister = function (c) {
        var raw = c.B.twist[c.v % c.B.twist.length], m = raw.match(/^\[([^\]]+)\]\s*(.*)$/), snd = m ? m[1] : '', text = m ? m[2] : raw, tries = [], best = null;
        function show() {
            c.prog(tries.length / 3);
            c.el.innerHTML = '<p class="dp-ins">Sound of the day: <b>' + esc(snd) + '</b>. Listen slowly, then say it <b>fast and clear</b>. You have 3 tries.</p><div class="dp-card"><div class="dp-q tw">' + (best ? K.paintWords(text, best.al) : esc(text)) + '</div>' + speakBtn(text, '🐢 Slow', 1) + speakBtn(text, '🔊 Fast') +
                '<div class="dp-tries">' + [0, 1, 2].map(function (k) { var t = tries[k]; return '<div class="' + (t ? 'on' : '') + '"><b>' + (t ? Math.round(t.al.score * 100) + '%' : '—') + '</b><small>' + (t ? t.wps.toFixed(1) + ' words/s' : 'try ' + (k + 1)) + '</small></div>'; }).join('') + '</div>' +
                (tries.length < 3 ? '<div id="tw-mic"></div>' : '') + (tries.length ? '<button class="dp-btn big" id="tw-done">' + (tries.length < 3 ? 'I’m happy — finish' : 'Finish') + '</button>' : '') + '</div>';
            if (tries.length < 3) K.micUI($('tw-mic'), { max: 10, prompt: text, label: 'Tap and say it as fast as you can', cb: function (r) { c.dirty(); var al = K.align(text, r.text), wps = r.dur > .5 ? wordsOf(text).length / Math.max(.8, r.dur - .6) : 0; var t = { al: al, wps: wps, pts: al.score * .75 + Math.min(1, wps / 2.6) * .25 * al.score }; tries.push(t); if (!best || t.pts > best.pts) best = t; SFX[al.score > .8 ? 'ok' : 'no'](); show(); } });
            var d = $('tw-done'); if (d) d.onclick = function () { c.done({ score: best ? best.pts : 0, sum: 'Best: ' + Math.round(best.al.score * 100) + '% clear at ' + best.wps.toFixed(1) + ' words a second', html: '<div class="dp-card">' + K.paintWords(text, best.al) + '</div>' }); };
        }
        wireSpeak(c.el); show();
    };

    /* 10. Hot Seat interview (voice answers, AI feedback) */
    E.interview = function (c) {
        var set = c.B.interview[c.v % c.B.interview.length], i = 0, ans = [];
        function show() {
            c.prog(i / 3); var q = set.qs[i];
            c.el.innerHTML = '<div class="dp-hot"><span>🎙️</span><div><small>Hot seat · ' + esc(set.t) + '</small><b>Question ' + (i + 1) + ' of 3</b></div></div><div class="dp-card"><div class="dp-q">' + esc(q) + '</div>' + speakBtn(q, '🔊 Hear it again') + '<p class="dp-hint">Answer in 2–4 sentences. Speak naturally — it’s OK to pause.</p><div id="iv-mic"></div><div id="iv-a"></div></div>';
            K.micUI($('iv-mic'), { max: 45, prompt: 'Answer to: ' + q, label: 'Tap to answer (up to 45 s)', cb: function (r) { c.dirty(); if (!r.text) { $('iv-a').innerHTML = '<div class="dp-fb no">I could not hear you. Try again a bit louder.</div>'; return; } ans[i] = r.text; $('iv-a').innerHTML = '<div class="dp-fb ok">“' + esc(r.text) + '”</div><button class="dp-btn big" id="iv-nx">' + (i < 2 ? 'Next question' : 'Get my feedback') + '</button>'; $('iv-nx').onclick = function () { i++; if (i < 3) show(); else fin(); }; } });
            setTimeout(function () { if (c.alive()) K.say(q, { voice: 'onyx' }); }, 300);
        }
        async function fin() {
            loading(c.el, 'The interviewer is writing your feedback…');
            var r = null; try { r = await K.ai('You are a friendly English speaking coach. Learner level ' + K.level() + '. Interview theme: ' + set.t + '. For each answer, correct grammar with minimal changes. Reply JSON {"score":0-100,"fluency":"max 20 words","answers":[{"fix":"corrected answer","errors":[{"wrong":"","right":"","why":""}]}],"phrases":["3 useful natural phrases for these answers"],"work_on":[{"id":"tense id: ps pc pp ppc pas pac pap fs gt fc fp mod cond pass rep rel cmp ger art prep q","why":"max 14 words"}],"tip":"max 20 words"}', set.qs.map(function (q, k) { return 'Q' + (k + 1) + ': ' + q + '\nA' + (k + 1) + ': ' + (ans[k] || ''); }).join('\n'), { max: 1400 }); } catch (e) { }
            if (!c.alive()) return;
            var words = ans.join(' ').split(/\s+/).length, sc = r ? (+r.score || 60) / 100 : Math.min(1, words / 60);
            var html = '<div class="dp-card" style="text-align:left">' + set.qs.map(function (q, k) { var a = r && r.answers && r.answers[k]; return '<p style="margin:0 0 4px;color:#9aa3cc;font-size:13px">' + esc(q) + '</p><p style="margin:0 0 4px">🗣️ ' + esc(ans[k] || '') + '</p>' + (a && a.fix && K.norm(a.fix) !== K.norm(ans[k]) ? '<p style="margin:0 0 12px;color:#a7f3d0">✏️ ' + esc(a.fix) + '</p>' : '<p style="margin:0 0 12px;color:#6ee7b7">✓ Good English</p>'); }).join('') + '</div>' +
                (r && r.fluency ? '<div class="dp-fb ok">🎧 ' + esc(r.fluency) + '</div>' : '') + (r && Array.isArray(r.phrases) ? '<div class="dp-card" style="text-align:left"><b>Phrases to steal</b>' + r.phrases.map(function (p) { return '<p style="margin:6px 0 0">💬 ' + esc(p) + ' ' + speakBtn(p, '🔊') + '</p>'; }).join('') + '</div>' : '') + (r && r.tip ? '<p class="dp-tip">💡 ' + esc(r.tip) + '</p>' : '') + (!r ? '<div class="dp-fb no">AI feedback is offline right now. You spoke ' + words + ' words — great practice!</div>' : '');
            c.done({ score: sc, sum: words + ' words spoken in 3 answers', html: html, chips: r && r.work_on });
        }
        wireSpeak(c.el); show();
    };

    /* 11. 60-second debate */
    E.debate = function (c) {
        var topic = c.B.debate[c.v % c.B.debate.length], side = '', prepT = null;
        c.onClean(function () { clearInterval(prepT); });
        c.prog(.1);
        c.el.innerHTML = '<div class="dp-debate"><small>The motion</small><b>“' + esc(topic) + '”</b></div><p class="dp-ins">Pick a side. You get 20 seconds to think, then speak for up to 60 seconds.</p><div class="dp-row"><button class="dp-btn green" data-s="for">👍 For</button><button class="dp-btn red" data-s="against">👎 Against</button></div>';
        c.el.onclick = function (e) {
            var b = e.target.closest('[data-s]'); if (!b || side) return; side = b.dataset.s; c.dirty();
            var left = 20;
            c.el.innerHTML = '<div class="dp-debate"><small>You are ' + side.toUpperCase() + '</small><b>“' + esc(topic) + '”</b></div><div class="dp-card"><b>Useful starters</b><p class="dp-hint">• In my opinion, … because …<br>• Firstly, … Secondly, …<br>• Some people say …, but …<br>• For example, …<br>• To sum up, …</p><div class="dp-big" id="db-t">20</div><button class="dp-btn" id="db-go">I’m ready</button></div>';
            function go() { clearInterval(prepT); c.prog(.4); $('db-go') && ($('db-go').outerHTML = ''); $('db-t').textContent = '🎤'; var host = document.createElement('div'); $('db-t').after(host); K.micUI(host, { max: 60, label: 'Tap and speak (60 s max)', prompt: 'Debate: ' + topic, cb: fin }); }
            prepT = setInterval(function () { left--; var t = $('db-t'); if (t) t.textContent = left; if (left <= 0) go(); }, 1000);
            $('db-go').onclick = go;
        };
        async function fin(r) {
            if (!r.text) { K.toast('I could not hear you. Try again.'); return; }
            loading(c.el, 'The judges are thinking…');
            var j = null; try { j = await K.ai('You judge a learner\'s 60-second debate speech. Level ' + K.level() + '. Reply JSON {"score":0-100,"argument":"max 25 words on how convincing it was","structure":"max 15 words","fixes":[{"wrong":"","right":"","why":""}],"phrases":["3 strong debate phrases they could use"],"work_on":[{"id":"tense id: ps pc pp ppc pas pac pap fs gt fc fp mod cond pass rep rel cmp ger art prep q","why":"max 14 words"}]}', 'Motion: ' + topic + '\nSide: ' + side + '\nSpeech: ' + r.text, { max: 1000 }); } catch (e) { }
            if (!c.alive()) return;
            var n = wordsOf(r.text).length, sc = j ? (+j.score || 60) / 100 : Math.min(1, n / 90);
            c.done({ score: sc, sum: n + ' words in ' + Math.round(r.dur) + ' seconds', chips: j && j.work_on, html: '<div class="dp-card" style="text-align:left"><b>Your speech</b><p>' + esc(r.text) + '</p><button class="dp-play" data-say="">▶</button></div>'.replace('<button class="dp-play" data-say="">▶</button>', '') + (j ? '<div class="dp-fb ok">⚖️ ' + esc(j.argument || '') + '</div><div class="dp-fb ok">🧱 ' + esc(j.structure || '') + '</div>' + (Array.isArray(j.fixes) ? j.fixes : []).filter(function (f) { return f && f.wrong; }).slice(0, 4).map(function (f) { return '<div class="dp-fb no"><del>' + esc(f.wrong) + '</del> <ins>' + esc(f.right) + '</ins><br><small>' + esc(f.why || '') + '</small></div>'; }).join('') + (Array.isArray(j.phrases) ? '<div class="dp-card" style="text-align:left"><b>Power phrases</b>' + j.phrases.map(function (p) { return '<p style="margin:6px 0 0">💬 ' + esc(p) + '</p>'; }).join('') + '</div>' : '') : '<div class="dp-fb no">AI judges are offline. You spoke ' + n + ' words — well done!</div>') });
        }
    };

    /* ======================= LISTENING ======================= */
    /* 12. Audio Detective */
    E.detect = function (c) {
        var m = c.B.myst[c.v % c.B.myst.length], peek = false, played = false;
        c.prog(.1);
        c.el.innerHTML = '<div class="dp-case"><small>🕵️ Case file #' + (c.v + 1) + '</small><b>' + esc(m.t) + '</b></div><p class="dp-ins">Listen to the witness carefully. The text is hidden — detectives use their ears!</p><div class="dp-card" style="text-align:center"><div class="dp-big" id="dt-ic">🎧</div><button class="dp-btn big" id="dt-play">▶ Play the evidence</button><button class="dp-btn ghost" id="dt-peek">Show the text (−1 star)</button><div id="dt-tx"></div></div><div id="dt-q"></div>';
        async function play() { $('dt-play').disabled = true; $('dt-ic').textContent = '🔊'; for (var i = 0; i < m.story.length && c.alive(); i++) await K.say(m.story[i], { voice: 'fable' }); if (!c.alive()) return; $('dt-play').disabled = false; $('dt-play').textContent = '↻ Play again'; $('dt-ic').textContent = '🎧'; if (!played) { played = true; ask(); } }
        function ask() {
            c.prog(.5);
            quizInto($('dt-q'), { q: m.q, opts: [m.a].concat(m.w), ans: m.a }, function (ok, first) {
                var sc = (ok ? (first ? 1 : .5) : 0) * (peek ? .7 : 1);
                c.done({ score: sc, sum: ok ? 'Case closed! 🔍' : 'The case went cold…', html: '<div class="dp-card" style="text-align:left"><b>The clue</b><p>' + esc(m.why) + '</p><b>The evidence</b>' + m.story.map(function (s) { return '<p style="margin:4px 0">' + esc(s) + '</p>'; }).join('') + '</div>', words: bigWords(m.story.join(' '), 5) });
            });
        }
        $('dt-play').onclick = function () { c.dirty(); play(); };
        $('dt-peek').onclick = function () { peek = true; this.remove(); $('dt-tx').innerHTML = '<div class="dp-fb ok" style="text-align:left">' + m.story.map(esc).join('<br>') + '</div>'; if (!played) { played = true; ask(); } };
    };
    /* one question rendered into a box (2 tries) */
    function quizInto(host, it, cb) {
        var tries = 0, opts = K.shuffle(it.opts, Math.random);
        host.innerHTML = '<div class="dp-card"><div class="dp-q" style="font-size:18px">' + esc(it.q) + '</div><div class="dp-opts">' + opts.map(function (x) { return '<button class="dp-o" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div><div class="qi-fb"></div></div>';
        host.onclick = function (e) {
            var b = e.target.closest('.dp-o'); if (!b || b.disabled) return; var ok = b.dataset.v === it.ans; tries++;
            if (ok) { SFX.ok(); Array.prototype.forEach.call(host.querySelectorAll('.dp-o'), function (x) { x.disabled = true; }); b.classList.add('ok'); setTimeout(function () { cb(true, tries === 1); }, 700); }
            else { SFX.no(); b.classList.add('bad'); b.disabled = true; if (tries >= 2) { Array.prototype.forEach.call(host.querySelectorAll('.dp-o'), function (x) { x.disabled = true; if (x.dataset.v === it.ans) x.classList.add('ok'); }); setTimeout(function () { cb(false, false); }, 1100); } else host.querySelector('.qi-fb').innerHTML = '<div class="dp-fb no">Not that one. Listen again and try once more.</div>'; }
        };
    }

    /* 13. Dictation Sprint */
    E.dictation = function (c) {
        var list = sents(c, 5, 'dict'), i = 0, tot = 0, rows = [];
        function show() {
            c.prog(i / list.length); var s = list[i];
            c.el.innerHTML = '<p class="dp-ins">Listen and type exactly what you hear. Sentence <b>' + (i + 1) + '/' + list.length + '</b>.</p><div class="dp-card" style="text-align:center">' + speakBtn(s, '🔊 Play') + speakBtn(s, '🐢 Slow', 1) + '<input type="text" id="dd-i" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type here…" style="margin-top:12px"><div id="dd-fb"></div><button class="dp-btn big" id="dd-ok">Check</button></div>';
            setTimeout(function () { if (c.alive()) K.say(s); }, 300);
            $('dd-i').onkeydown = function (e) { if (e.key === 'Enter') $('dd-ok').click(); };
            $('dd-ok').onclick = function () {
                if (this.dataset.n) { i++; if (i < list.length) show(); else c.done({ score: tot / list.length, sum: Math.round(tot / list.length * 100) + '% of words right', html: '<div class="dp-card" style="text-align:left">' + rows.join('') + '</div>' }); return; }
                var v = $('dd-i').value.trim(); if (!v) return; c.dirty(); var al = K.align(s, v); tot += al.score; rows.push('<p>' + K.paintWords(s, al) + '</p>');
                SFX[al.score >= .9 ? 'ok' : 'no'](); $('dd-fb').innerHTML = '<div class="dp-fb ' + (al.score >= .9 ? 'ok' : 'no') + '" style="text-align:left"><b>' + Math.round(al.score * 100) + '%</b> ' + K.paintWords(s, al) + '</div>';
                this.dataset.n = 1; this.textContent = i + 1 < list.length ? 'Next' : 'Finish';
            };
        }
        wireSpeak(c.el); show();
    };

    /* 14. Minimal Pair Ears */
    E.pairs = function (c) {
        var items = K.slice(c.A.pairs, 6, c.v, 'pairs').map(function (p, k) { var useA = c.r() < .5; return { q: '<div class="dp-big">👂</div>Which word did you hear?', say: useA ? p[2] : p[3], opts: [p[0], p[1]], ans: useA ? p[0] : p[1], note: speakBtn(p[2], '🔊 ' + p[0]) + speakBtn(p[3], '🔊 ' + p[1]), pre: speakBtn(useA ? p[2] : p[3], '↻ Play again') }; });
        wireSpeak(c.el);
        quiz(c, items, { ins: 'These words sound almost the same. Listen to the sentence and choose the word you heard.', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 6) + ' of 6 sounds caught', words: [] }); } });
    };

    /* 15. Numbers & Times */
    E.numbers = function (c) {
        var items = K.slice(c.A.num, 6, c.v, 'num'), i = 0, good = 0, rows = [];
        function nn(x) { return String(x).toLowerCase().replace(/\s+/g, '').replace(/[$£€,]/g, '').replace(/^0+(?=\d)/, '').replace(/\.00$/, '').replace(/(\d)(st|nd|rd|th)/g, '$1'); }
        function show() {
            c.prog(i / items.length); var it = items[i];
            c.el.innerHTML = '<p class="dp-ins">Listen and write the <b>' + esc(it[2]) + '</b> in numbers. (' + (i + 1) + '/' + items.length + ')</p><div class="dp-card" style="text-align:center">' + speakBtn(it[0], '🔊 Play') + speakBtn(it[0], '🐢 Slow', 1) + '<input type="text" id="nm-i" inputmode="' + (it[2] === 'date' ? 'text' : 'decimal') + '" autocomplete="off" placeholder="' + ({ price: 'e.g. 12.50', time: 'e.g. 7:15', date: 'e.g. 14 March', phone: 'digits only', year: 'e.g. 1998', big: 'e.g. 3400', measure: 'e.g. 2.5' }[it[2]] || '') + '" style="margin-top:12px;text-align:center;font-size:22px"><div id="nm-fb"></div><button class="dp-btn big" id="nm-ok">Check</button></div>';
            setTimeout(function () { if (c.alive()) K.say(it[0]); }, 300);
            $('nm-i').onkeydown = function (e) { if (e.key === 'Enter') $('nm-ok').click(); };
            $('nm-ok').onclick = function () {
                if (this.dataset.n) { i++; if (i < items.length) show(); else c.done({ score: good / items.length, sum: good + ' of ' + items.length + ' numbers right', html: '<div class="dp-card" style="text-align:left">' + rows.join('') + '</div>' }); return; }
                var v = $('nm-i').value; if (!v.trim()) return; c.dirty(); var ok = nn(v) === nn(it[1]) || K.norm(v) === K.norm(it[1]); if (ok) good++;
                rows.push('<p>' + (ok ? '✓' : '✗') + ' ' + esc(it[0]) + ' → <b>' + esc(it[1]) + '</b></p>'); SFX[ok ? 'ok' : 'no']();
                $('nm-fb').innerHTML = '<div class="dp-fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ Correct!' : '✗ It was <b>' + esc(it[1]) + '</b>') + '<br><small>“' + esc(it[0]) + '”</small></div>'; this.dataset.n = 1; this.textContent = i + 1 < items.length ? 'Next' : 'Finish';
            };
        }
        wireSpeak(c.el); show();
    };

    /* 16. Spelling Bee */
    E.spell = function (c) {
        var ws = K.slice(c.A.spell, 8, c.v, 'spell'), i = 0, good = 0, miss = [];
        var defs = {}; c.A.words.forEach(function (w) { defs[w[0]] = w; });
        function show() {
            c.prog(i / ws.length); var w = ws[i], d = defs[w.toLowerCase()];
            c.el.innerHTML = '<div class="dp-bee"><span>🐝</span><b>Word ' + (i + 1) + ' of ' + ws.length + '</b></div><div class="dp-card" style="text-align:center">' + speakBtn(w, '🔊 Say the word') + speakBtn(w.split('').join(', '), '🔤 Letters (−½ point)') + (d ? '<p class="dp-hint">Meaning: ' + esc(d[2]) + '</p>' : '') + '<input type="text" id="sp-i" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:12px;text-align:center;font-size:24px;letter-spacing:.08em"><div id="sp-fb"></div><button class="dp-btn big" id="sp-ok">Check</button></div>';
            var usedHint = false; c.el.querySelectorAll('[data-sp]')[1].addEventListener('click', function () { usedHint = true; });
            setTimeout(function () { if (c.alive()) K.say(w); }, 300);
            $('sp-i').onkeydown = function (e) { if (e.key === 'Enter') $('sp-ok').click(); };
            $('sp-ok').onclick = function () {
                if (this.dataset.n) { i++; if (i < ws.length) show(); else c.done({ score: good / ws.length, sum: Math.round(good) + ' of ' + ws.length + ' words spelt right', words: miss, html: miss.length ? '<div class="dp-card"><b>Words to practise</b><div class="dp-wbank">' + miss.map(function (x) { return '<span data-say="' + esc(x) + '">' + esc(x) + '</span>'; }).join('') + '</div></div>' : '' }); return; }
                var v = $('sp-i').value.trim(); if (!v) return; c.dirty(); var ok = v.toLowerCase() === w.toLowerCase(); if (ok) good += usedHint ? .5 : 1; else miss.push(w);
                SFX[ok ? 'ok' : 'no'](); var diff = w.split('').map(function (ch, k) { return '<span style="color:' + ((v[k] || '').toLowerCase() === ch.toLowerCase() ? '#6ee7b7' : '#fda4af') + '">' + esc(ch) + '</span>'; }).join('');
                $('sp-fb').innerHTML = '<div class="dp-fb ' + (ok ? 'ok' : 'no') + '" style="font-size:22px;letter-spacing:.06em">' + diff + '</div>'; this.dataset.n = 1; this.textContent = i + 1 < ws.length ? 'Next' : 'Finish';
            };
        }
        wireSpeak(c.el); show();
    };

    /* ======================= GRAMMAR ======================= */
    function parseBr(t) { var m = String(t).match(/^(.*)\[([^\]]+)\](.*)$/); if (!m) return null; var o = m[2].split('|'); return { pre: m[1], post: m[3], ok: o[0], wrong: o.slice(1) }; }
    var TNAME = function (id) { return (K.TENSE[id] || ['Grammar'])[0]; };
    /* 17. Time Machine */
    E.time = function (c) {
        var raw = K.slice(c.A.br, 6, c.v, 'time'), tags = {}, items = raw.map(function (x) { var p = parseBr(x[1]); tags[x[0]] = (tags[x[0]] || 0); return { tag: x[0], q: '<span class="dp-tpill">⏳ ' + esc(TNAME(x[0])) + '</span><br>' + esc(p.pre) + '<u></u>' + esc(p.post), opts: [p.ok].concat(p.wrong), ans: p.ok, note: '<i>' + esc(p.pre + p.ok + p.post) + '</i>' }; });
        var wrongT = [];
        quiz(c, items, {
            ins: 'Your time machine is broken! Fix each sentence with the right verb form to travel through time.', end: function (sc) {
                c.done({ score: sc, sum: Math.round(sc * 6) + ' of 6 time jumps fixed', chips: items.map(function (x) { return x.tag; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).slice(0, 3).map(function (t) { return { id: t, why: 'You practised it in this task.' }; }) });
            }
        });
    };
    /* 18. Error Hunter: tap the wrong word, then fix it */
    E.hunter = function (c) {
        var raw = K.slice(c.A.br, 6, c.v, 'hunt'), i = 0, pts = 0, missT = {};
        function show() {
            c.prog(i / raw.length); var x = raw[i], p = parseBr(x[1]), wrongOpt = p.wrong[0], pre = wordsOf(p.pre), mid = wordsOf(wrongOpt), post = wordsOf(p.post), stage = 0, ptsHere = 0;
            var all = pre.map(function (w) { return { w: w, bad: 0 }; }).concat(mid.map(function (w) { return { w: w, bad: 1 }; })).concat(post.map(function (w) { return { w: w, bad: 0 }; }));
            c.el.innerHTML = '<p class="dp-ins">🔍 One part of this sentence is wrong. <b>Tap the mistake.</b> (' + (i + 1) + '/' + raw.length + ')</p><div class="dp-card"><div class="dp-hunt">' + all.map(function (a, k) { return '<button class="dp-hw" data-k="' + k + '">' + esc(a.w) + '</button>'; }).join(' ') + '</div><div id="hn-fx"></div></div>';
            c.el.onclick = function (e) {
                var b = e.target.closest('.dp-hw'); if (b && stage === 0) {
                    c.dirty(); var a = all[+b.dataset.k];
                    if (a.bad) { SFX.ok(); ptsHere += .5; } else { SFX.no(); b.classList.add('miss'); missT[x[0]] = 1; }
                    stage = 1; Array.prototype.forEach.call(c.el.querySelectorAll('.dp-hw'), function (h) { if (all[+h.dataset.k].bad) h.classList.add('bad'); });
                    var opts = K.shuffle([p.ok].concat(p.wrong.slice(1)).concat(p.wrong.length < 2 ? [] : []), c.r);
                    $('hn-fx').innerHTML = '<p class="dp-hint">' + (a.bad ? 'Found it! ' : 'The mistake was here. ') + 'Now choose the fix:</p><div class="dp-opts g2">' + opts.map(function (o) { return '<button class="dp-o" data-f="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
                    return;
                }
                var f = e.target.closest('[data-f]'); if (f && stage === 1) {
                    stage = 2; var ok = f.dataset.f === p.ok; if (ok) { ptsHere += .5; SFX.ok(); } else { SFX.no(); missT[x[0]] = 1; }
                    Array.prototype.forEach.call(c.el.querySelectorAll('[data-f]'), function (o) { o.disabled = true; if (o.dataset.f === p.ok) o.classList.add('ok'); else if (o === f) o.classList.add('bad'); });
                    pts += ptsHere; $('hn-fx').insertAdjacentHTML('beforeend', '<div class="dp-fb ok"><b>✓</b> ' + esc(p.pre + p.ok + p.post) + '<br><small>' + esc(TNAME(x[0])) + '</small></div><button class="dp-btn big" id="hn-nx">' + (i + 1 < raw.length ? 'Next' : 'Finish') + '</button>');
                    $('hn-nx').onclick = function () { i++; if (i < raw.length) show(); else c.done({ score: pts / raw.length, sum: Math.round(pts * 10) / 10 + ' of ' + raw.length + ' mistakes hunted', chips: Object.keys(missT).slice(0, 3).map(function (t) { return { id: t, why: 'You missed a mistake with this form.' }; }) }); };
                }
            };
        }
        show();
    };
    /* 19. Sentence Rocket */
    E.rocket = function (c) {
        var list = sents(c, 5, 'rocket').map(function (s) { return { s: s }; }), fuel = 0;
        builder(c, list, {
            ins: 'Build each sentence to fuel the rocket. 5 sentences = lift-off! 🚀',
            scene: function () { return '<div class="dp-rocket"><div class="dp-fuel"><i style="height:' + (fuel / 5 * 100) + '%"></i></div><span>🚀</span></div>'; },
            onRight: function () { fuel++; var f = document.querySelector('#dp .dp-fuel i'); if (f) f.style.height = (fuel / 5 * 100) + '%'; },
            end: function (sc) { var rk = document.querySelector('#dp .dp-rocket span'); if (rk) rk.classList.add('go'); SFX.win(); setTimeout(function () { c.done({ score: sc, sum: fuel >= 5 ? 'Lift-off! All 5 sentences built.' : fuel + ' of 5 fuel cells filled' }); }, 900); }
        });
    };
    /* 20. Question Maker */
    E.qmaker = function (c) {
        var list = K.slice(c.A.qa, 5, c.v, 'qa').map(function (x) { return { s: x[1], pre: '<p class="dp-hint">The answer is:</p><div class="dp-ans">💬 ' + esc(x[0]) + '</div><p class="dp-hint">Build the question:</p>' }; });
        builder(c, list, { ins: 'A reporter lost the questions! Build the question for each answer.', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 5) + ' of 5 questions rebuilt', chips: sc < .8 ? [{ id: 'q', why: 'Questions need the helper verb before the subject.' }] : [] }); } });
    };

    /* ======================= VOCABULARY ======================= */
    /* 21. Word Chain Rush */
    E.chain = function (c) {
        var ch = c.A.chain[c.v % c.A.chain.length], words = [ch[1].toLowerCase()], left = 90, T = null, over = false;
        c.onClean(function () { clearInterval(T); });
        c.el.innerHTML = '<p class="dp-ins"><b>' + esc(ch[0]) + '.</b> Each new word must start with the <b>last letter</b> of the word before. No repeats! You have 90 seconds.</p><div class="dp-card" style="text-align:center"><div class="dp-big" id="wc-t">90</div><div class="dp-chain" id="wc-l"></div><input type="text" id="wc-i" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Next word…" style="text-align:center;font-size:20px"><p class="dp-hint" id="wc-h"></p><button class="dp-btn big" id="wc-go">Start</button></div>';
        function paint() { $('wc-l').innerHTML = words.map(function (w, k) { return '<span' + (k === words.length - 1 ? ' class="last"' : '') + '>' + esc(w) + '</span>'; }).join('<i>→</i>'); var last = words[words.length - 1]; $('wc-h').innerHTML = 'Next word starts with <b>' + esc(last.slice(-1).toUpperCase()) + '</b>'; }
        paint(); $('wc-i').disabled = true;
        $('wc-go').onclick = function () {
            if (this.dataset.on) { end(); return; } this.dataset.on = 1; this.textContent = 'Stop'; c.dirty(); $('wc-i').disabled = false; $('wc-i').focus();
            T = setInterval(function () { left--; $('wc-t').textContent = left; c.prog(1 - left / 90); if (left <= 0) end(); }, 1000);
        };
        $('wc-i').onkeydown = function (e) {
            if (e.key !== 'Enter') return; var w = this.value.trim().toLowerCase().replace(/[^a-z' -]/g, ''); this.value = '';
            var last = words[words.length - 1];
            if (w.length < 3) { SFX.no(); $('wc-h').textContent = 'Use words with 3+ letters.'; return; }
            if (w.charAt(0) !== last.slice(-1)) { SFX.no(); $('wc-h').innerHTML = 'It must start with <b>' + last.slice(-1).toUpperCase() + '</b>.'; return; }
            if (words.indexOf(w) >= 0) { SFX.no(); $('wc-h').textContent = 'Already used!'; return; }
            words.push(w); SFX.ok(); K.buzz(8); paint();
        };
        async function end() {
            if (over) return; over = true; clearInterval(T); var list = words.slice(1);
            loading(c.el, 'Checking your words…'); var bad = [];
            if (list.length) { try { var j = await K.ai('Check whether each item is a real English word (any part of speech, common spelling). Reply JSON {"invalid":["items that are not real English words"]}', list.join(', '), { max: 300 }); bad = (j.invalid || []).map(function (x) { return String(x).toLowerCase(); }); } catch (e) { } }
            if (!c.alive()) return; var good = list.filter(function (w) { return bad.indexOf(w) < 0; });
            c.done({ score: Math.min(1, good.length / 12), sum: good.length + ' real words in your chain', html: '<div class="dp-card"><div class="dp-chain">' + words.map(function (w, k) { return '<span' + (bad.indexOf(w) >= 0 ? ' style="text-decoration:line-through;opacity:.6"' : '') + '>' + esc(w) + '</span>'; }).join('<i>→</i>') + '</div></div>' });
        }
    };
    /* 22. Emoji Decoder */
    E.emoji = function (c) {
        var items = K.slice(c.B.emoji, 5, c.v, 'emoji'), i = 0, pts = 0, mine = [];
        function show() {
            c.prog(i / items.length); var it = items[i];
            c.el.innerHTML = '<p class="dp-ins">Decode the emoji message into <b>one English sentence</b>. (' + (i + 1) + '/' + items.length + ')</p><div class="dp-card" style="text-align:center"><div class="dp-emoji">' + esc(it[0]) + '</div><input type="text" id="em-i" autocomplete="off" placeholder="Write the sentence…"><div id="em-fb"></div><button class="dp-btn big" id="em-ok">Check</button></div>';
            $('em-i').onkeydown = function (e) { if (e.key === 'Enter') $('em-ok').click(); };
            $('em-ok').onclick = function () {
                if (this.dataset.n) { i++; if (i < items.length) show(); else fin(); return; }
                var v = $('em-i').value.trim(); if (wordsOf(v).length < 3) return; c.dirty(); mine.push(v);
                var kw = String(it[2]).split(' '), nv = K.norm(v), hit = kw.filter(function (k) { return nv.indexOf(k) >= 0; }).length, sc = hit / kw.length; pts += sc;
                SFX[sc >= .99 ? 'ok' : sc > 0 ? 'pop' : 'no']();
                $('em-fb').innerHTML = '<div class="dp-fb ' + (sc >= .5 ? 'ok' : 'no') + '"><b>' + (sc >= .99 ? '✓ You cracked it!' : sc > 0 ? 'Close!' : 'Not this time.') + '</b><br>Luna’s answer: <i>' + esc(it[1]) + '</i></div>'; this.dataset.n = 1; this.textContent = i + 1 < items.length ? 'Next' : 'Check my grammar';
            };
        }
        function fin() { checkAndFinish(c, mine, 'Emoji Decoder: the learner turned emoji messages into sentences.', { mult: .5, bonus: pts / items.length * .5, sum: Math.round(pts * 10) / 10 + ' of ' + items.length + ' messages decoded' }); }
        show();
    };
    /* 23. Synonym Memory */
    E.memory = function (c) {
        var pairs = K.slice(c.A.syn, 6, c.v, 'syn'), cards = [], open = [], moves = 0, found = 0, lock = false;
        pairs.forEach(function (p, k) { cards.push({ k: k, w: p[0] }); cards.push({ k: k, w: p[1] }); });
        cards = K.shuffle(cards, c.r);
        c.el.innerHTML = '<p class="dp-ins">Flip two cards. Find the <b>words with the same meaning</b>.</p><div class="dp-mem">' + cards.map(function (x, i) { return '<button class="dp-mc" data-i="' + i + '"><span class="b">?</span><span class="f">' + esc(x.w) + '</span></button>'; }).join('') + '</div><p class="dp-hint" style="text-align:center">Moves: <b id="mm-m">0</b></p>';
        c.el.onclick = function (e) {
            var b = e.target.closest('.dp-mc'); if (!b || lock || b.classList.contains('up')) return; c.dirty();
            b.classList.add('up'); SFX.pop(); open.push(b);
            if (open.length === 2) {
                moves++; $('mm-m').textContent = moves; var a = cards[+open[0].dataset.i], z = cards[+open[1].dataset.i];
                if (a.k === z.k) { SFX.ok(); open.forEach(function (x) { x.classList.add('ok'); }); open = []; found++; c.prog(found / 6); if (found === 6) setTimeout(function () { c.done({ score: Math.max(.3, Math.min(1, 9 / moves)), sum: 'All pairs in ' + moves + ' moves', words: pairs.map(function (p) { return p[0]; }), html: '<div class="dp-card">' + pairs.map(function (p) { return '<p><b>' + esc(p[0]) + '</b> = ' + esc(p[1]) + '</p>'; }).join('') + '</div>' }); }, 600); }
                else { lock = true; SFX.no(); setTimeout(function () { open.forEach(function (x) { x.classList.remove('up'); }); open = []; lock = false; }, 800); }
            }
        };
    };
    /* 24. Idiom Detective */
    E.idiom = function (c) {
        var items = K.slice(c.A.idiom, 4, c.v, 'idiom').map(function (x) { return { pre: '<p class="dp-hint">What does <b>“' + esc(x[0]) + '”</b> mean here?</p>', q: esc(x[1]).replace(esc(x[0]), '<mark>' + esc(x[0]) + '</mark>'), opts: [x[2], x[3], x[4]], ans: x[2] }; });
        quiz(c, items, { ins: 'English speakers love idioms. Read the clue and guess the meaning.', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 4) + ' of 4 idioms solved' }); } });
    };
    /* 25. Collocation Kitchen */
    var VERBS = ['make', 'do', 'take', 'have', 'give', 'pay', 'catch', 'keep', 'break', 'save'];
    E.colloc = function (c) {
        var items = K.slice(c.A.colloc, 8, c.v, 'col').map(function (x) { var third = K.shuffle(VERBS.filter(function (v) { return v !== x[0] && v !== x[2]; }), c.r)[0]; return { q: '<span class="dp-pot">🍲</span> ___ <b>' + esc(x[1]) + '</b>', opts: [x[0], x[2], third], ans: x[0], note: esc(x[0] + ' ' + x[1]) }; });
        quiz(c, items, { ins: 'Cook the perfect word pair! Which verb goes with each phrase?', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 8) + ' of 8 pairs cooked', words: [] }); } });
    };
    /* 26. Phrasal Verb Lab */
    E.phrasal = function (c) {
        var items = K.slice(c.A.phr, 6, c.v, 'phr').map(function (x) { return { q: esc(x[0]).replace('___', '<u></u>'), opts: [x[1], x[2], x[3]], ans: x[1], note: 'Meaning: ' + esc(x[4]) }; });
        quiz(c, items, { ins: '🧪 Mix the right particle into each phrasal verb.', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 6) + ' of 6 experiments worked' }); } });
    };
    /* 27. Odd One Out */
    E.odd = function (c) {
        var items = K.slice(c.A.odd, 6, c.v, 'odd').map(function (x) { return { q: 'Which one does not belong?', opts: [x[0], x[1], x[2], x[3]], ans: x[0], note: esc(x[4]) }; });
        quiz(c, items, { ins: 'Find the odd one out — then read why.', end: function (sc) { c.done({ score: sc, sum: Math.round(sc * 6) + ' of 6 found' }); } });
    };

    /* ======================= READING ======================= */
    /* 28. Spot the Lie */
    E.lie = function (c) {
        var p = c.B.lie[c.v % c.B.lie.length], st = K.shuffle(p.s, c.r), ans = st.filter(function (x) { return !x[1]; })[0][0];
        c.prog(.2);
        c.el.innerHTML = '<p class="dp-ins">Read the text. Two statements are true and <b>one is a lie</b>. Find the lie!</p><div class="dp-news"><small>📖 ' + esc(p.t) + '</small><p>' + esc(p.p) + '</p>' + speakBtn(p.p, '🔊 Listen') + '</div><div id="li-q"></div>';
        wireSpeak(c.el);
        quizInto($('li-q'), { q: 'Which sentence is the lie?', opts: st.map(function (x) { return x[0]; }), ans: ans }, function (ok, first) { c.done({ score: ok ? (first ? 1 : .5) : 0, sum: ok ? 'Lie detected! 🤥' : 'The lie fooled you this time', words: bigWords(p.p, 6), html: '<div class="dp-fb no"><b>The lie:</b> ' + esc(ans) + '</div>' }); });
    };
    /* 29. Role-play chat */
    E.roleplay = function (c) {
        var sc = c.B.role[c.v % c.B.role.length], hist = [{ role: 'assistant', content: sc.open }], fixes = [], turns = 0, done = false, busy = false;
        function paint() {
            c.prog(Math.min(1, turns / 5));
            c.el.innerHTML = '<div class="dp-role"><small>🎭 ' + esc(sc.who) + '</small><b>Your goal: ' + esc(sc.goal) + '</b></div><div class="dp-chat" id="rp-c">' + hist.map(function (m, k) { return '<div class="' + (m.role === 'user' ? 'me' : 'ai') + '">' + esc(m.content) + (m.role === 'user' && fixes[k] ? '<small>✏️ ' + esc(fixes[k]) + '</small>' : '') + '</div>'; }).join('') + (busy ? '<div class="ai typing">…</div>' : '') + '</div>' +
                (done ? '<button class="dp-btn big" id="rp-end">See my feedback</button>' : '<div class="dp-send"><input type="text" id="rp-i" placeholder="Type your reply…" autocomplete="off"><button id="rp-s" aria-label="Send">➤</button></div><button class="dp-btn ghost" id="rp-end">Finish the conversation</button>');
            var cc = $('rp-c'); cc.scrollTop = cc.scrollHeight;
            var inp = $('rp-i'); if (inp) { inp.onkeydown = function (e) { if (e.key === 'Enter') send(); }; $('rp-s').onclick = send; }
            $('rp-end').onclick = fin;
        }
        async function send() {
            var v = $('rp-i').value.trim(); if (!v || busy) return; c.dirty(); turns++; hist.push({ role: 'user', content: v }); busy = true; paint(); SFX.pop();
            var j = null;
            try { j = await K.ai('Role-play for an English learner (level ' + K.level() + '). You are ' + sc.who + '. The learner\'s goal: ' + sc.goal + '. Stay in character, reply in 1-2 short natural sentences, and move the situation forward. Also correct the learner\'s LAST message. Reply JSON {"reply":"your line","fix":"the learner\'s last message corrected, or empty string if it was correct","goal_done":true|false}', hist.map(function (m) { return (m.role === 'user' ? 'Learner: ' : 'You: ') + m.content; }).join('\n'), { max: 300 }); } catch (e) { }
            busy = false; if (!c.alive()) return;
            if (j && j.fix && K.norm(j.fix) !== K.norm(v)) fixes[hist.length - 1] = j.fix;
            if (j && typeof j.reply !== 'string') j = null;
            hist.push({ role: 'assistant', content: j ? j.reply : 'Sorry, my connection is bad. Can you say that again?' });
            if (j && j.goal_done || turns >= 6) done = true;
            paint(); if (j) K.say(j.reply, { voice: 'shimmer' });
        }
        async function fin() {
            var mine = hist.filter(function (m) { return m.role === 'user'; }).map(function (m) { return m.content; });
            if (!mine.length) { K.toast('Write at least one message first.'); return; }
            checkAndFinish(c, mine, 'Role-play: ' + sc.t + '. Goal: ' + sc.goal, { mult: done ? 1 : .85, sum: done ? 'Goal reached in ' + turns + ' messages 🎯' : turns + ' messages sent' });
        }
        paint(); setTimeout(function () { if (c.alive()) K.say(sc.open, { voice: 'shimmer' }); }, 300);
    };

    /* ---------- engine CSS ---------- */
    (function () {
        if (document.getElementById('dp-eng-css')) return; var st = document.createElement('style'); st.id = 'dp-eng-css';
        st.textContent = [
            '#dp .dp-letters{display:flex;gap:8px;justify-content:center;margin:0 0 12px}#dp .dp-letters span{width:44px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:22px;font-weight:900;background:#1a2045;box-shadow:0 4px 0 #0f1430;color:#8b93b8}',
            '#dp .dp-letters span.cur{background:linear-gradient(180deg,#ffd54a,#f59e0b);color:#4a2a00;box-shadow:0 4px 0 #b45309;transform:translateY(-3px)}#dp .dp-letters span.ok{background:#0f3d2a;color:#6ee7b7;box-shadow:0 4px 0 #065f46}',
            '#dp .dp-snap{display:flex;gap:12px;align-items:stretch;margin-bottom:4px}#dp .dp-big-l{flex:0 0 96px;border-radius:20px;display:grid;place-items:center;font-size:64px;font-weight:900;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 5px 0 var(--c3);color:#fff}',
            '#dp .dp-ph-box{flex:1;min-height:130px;border-radius:20px;border:2px dashed rgba(255,255,255,.18);display:grid;place-items:center;overflow:hidden;font-size:40px;background:rgba(0,0,0,.2)}#dp .dp-ph-box img{width:100%;height:100%;object-fit:cover;max-height:200px}',
            '#dp .dp-collage{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0 14px}#dp .dp-collage.c3{grid-template-columns:repeat(3,1fr)}#dp .dp-collage figure{margin:0;border-radius:14px;overflow:hidden;background:#1a2045;transform:rotate(var(--rt,0))}',
            '#dp .dp-collage figure:nth-child(odd){--rt:-2deg}#dp .dp-collage figure:nth-child(even){--rt:2deg}#dp .dp-collage img,#dp .dp-collage figure>span{display:grid;place-items:center;width:100%;aspect-ratio:1;object-fit:cover;font-size:26px;font-weight:900}#dp .dp-collage figcaption{font-size:10.5px;padding:4px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '#dp .dp-dice{display:flex;justify-content:center;gap:12px;margin:6px 0 10px}#dp .dp-dice div{width:92px;height:96px;border-radius:22px;background:#f4f5ff;color:#1a1f44;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 6px 0 #a9b0dc}',
            '#dp .dp-dice span{font-size:40px}#dp .dp-dice small{font-size:12px;font-weight:900}#dp .dp-dice.roll div{animation:dpRoll .7s cubic-bezier(.2,.9,.3,1.3)}#dp .dp-dice.roll div:nth-child(2){animation-delay:.08s}#dp .dp-dice.roll div:nth-child(3){animation-delay:.16s}#dp .dp-dice.sm div{width:70px;height:72px}#dp .dp-dice.sm span{font-size:28px}',
            '@keyframes dpRoll{0%{transform:rotate(-200deg) scale(.4);opacity:0}100%{transform:none;opacity:1}}',
            '#dp .dp-colhead{display:flex;gap:12px;align-items:center;margin-bottom:10px}#dp .dp-colhead span{width:46px;height:46px;border-radius:50%;background:var(--cc);box-shadow:0 0 0 4px rgba(255,255,255,.12),0 0 30px var(--cc)}#dp .dp-colhead b{display:block;font-size:20px}#dp .dp-colhead small{color:#9aa3cc}',
            '#dp .dp-wxcard{display:flex;gap:12px;align-items:center;padding:14px;border-radius:20px;background:linear-gradient(135deg,#1e3a8a,#312e81);margin-bottom:12px}#dp .dp-wxcard>span{font-size:44px}#dp .dp-wxcard b{display:block;font-size:18px}#dp .dp-wxcard small{display:block;font-size:12.5px;color:#c7d2fe;margin-top:2px}',
            '#dp .dp-wbank{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#dp .dp-wbank span{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:13px;font-weight:700;cursor:pointer}',
            '#dp .dp-diary{border-radius:22px;padding:16px;background:#fdf6e3;color:#3b3220;box-shadow:0 6px 0 #c9b98a}#dp .dp-diary small{display:block;font-size:12px;color:#8a7a52;font-weight:800}#dp .dp-diary b{display:block;font-size:17px;margin:6px 0 10px}',
            '#dp .dp-diary textarea{background:repeating-linear-gradient(#fdf6e3 0 27px,#e8dcb8 27px 28px);color:#3b3220;border:0;font-size:16px;line-height:28px;padding:0 4px}',
            '#dp .dp-news{border-radius:20px;padding:14px 16px;background:#f5f3ee;color:#22201b;margin-bottom:10px;text-align:left}#dp .dp-news small{font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#a33}#dp .dp-news p{font-family:Georgia,serif;font-size:15.5px;line-height:1.5}#dp .dp-news .dp-play{background:#22201b;color:#fff}',
            '#dp .dp-stage{border-radius:26px;padding:18px 16px;text-align:center;background:radial-gradient(120% 80% at 50% 0%,rgba(236,72,153,.35),transparent 60%),linear-gradient(170deg,#2a1450,#120a2a);border:1px solid rgba(255,255,255,.1)}#dp .dp-stage[data-mood=chill],#dp .dp-stage[data-mood=dreamy]{background:radial-gradient(120% 80% at 50% 0%,rgba(56,189,248,.3),transparent 60%),linear-gradient(170deg,#0c2a4a,#08142a)}',
            '#dp .dp-stage[data-mood=epic]{background:radial-gradient(120% 80% at 50% 0%,rgba(251,146,60,.35),transparent 60%),linear-gradient(170deg,#3a1508,#150806)}#dp .dp-stage h3{margin:4px 0 12px;font-size:22px}#dp .dp-stage>small{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#d8b4fe;font-weight:800}',
            '#dp .dp-eq{display:flex;gap:4px;justify-content:center;height:26px;align-items:flex-end}#dp .dp-eq i{width:6px;border-radius:3px;background:#f0abfc;animation:dpEq 1s ease-in-out infinite}#dp .dp-eq i:nth-child(2){animation-delay:.15s}#dp .dp-eq i:nth-child(3){animation-delay:.3s}#dp .dp-eq i:nth-child(4){animation-delay:.45s}#dp .dp-eq i:nth-child(5){animation-delay:.6s}',
            '@keyframes dpEq{0%,100%{height:6px}50%{height:26px}}',
            '#dp .dp-lyrics p{margin:6px 0;font-size:16px;font-weight:700;color:#e9d5ff}#dp .dp-lyrics.small p{font-size:13px;opacity:.45;transition:opacity .2s}#dp .dp-lyrics.small p.on{opacity:1;color:#fff}',
            '#dp .dp-kara{min-height:64px;font-size:22px;font-weight:900;line-height:1.35;margin:8px 0 12px}#dp .dp-kara.big{font-size:25px}#dp .dp-kara span{color:rgba(255,255,255,.35);transition:color .15s}#dp .dp-kara span.lit{color:#fff;text-shadow:0 0 18px rgba(240,171,252,.8)}',
            '#dp .dp-linecount{font-size:12px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#d8b4fe}#dp .dp-lscore{margin:6px 0;font-size:14px}#dp .dp-lscore b{font-size:24px;color:#fde68a;margin-right:4px}#dp .dp-lscore small{display:block;color:#c4b5fd;margin-top:4px}',
            '#dp .dp-tries{display:flex;gap:8px;margin:12px 0}#dp .dp-tries div{flex:1;border-radius:14px;padding:8px;background:rgba(255,255,255,.05);text-align:center}#dp .dp-tries div.on{background:rgba(52,211,153,.12)}#dp .dp-tries b{display:block;font-size:18px}#dp .dp-tries small{font-size:11px;color:#9aa3cc}',
            '#dp .dp-q.tw{font-size:22px}#dp .dp-hot,#dp .dp-case,#dp .dp-role,#dp .dp-debate{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:20px;margin-bottom:12px;background:linear-gradient(135deg,#7f1d1d,#4c1d95)}#dp .dp-hot>span{font-size:34px}',
            '#dp .dp-hot small,#dp .dp-case small,#dp .dp-role small,#dp .dp-debate small{display:block;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.85}#dp .dp-hot b,#dp .dp-case b,#dp .dp-role b,#dp .dp-debate b{display:block;font-size:17px}',
            '#dp .dp-case{background:linear-gradient(135deg,#292524,#57534e);display:block}#dp .dp-debate{display:block;text-align:center;background:linear-gradient(135deg,#1e3a8a,#7c2d12)}#dp .dp-debate b{font-size:20px;margin-top:4px}#dp .dp-role{display:block;background:linear-gradient(135deg,#0f766e,#1e3a8a)}',
            '#dp .dp-chat{display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow-y:auto;padding:4px 2px 10px}#dp .dp-chat>div{max-width:82%;padding:10px 13px;border-radius:18px;font-size:15px;line-height:1.4}#dp .dp-chat .ai{align-self:flex-start;background:#1f2650;border-bottom-left-radius:6px}',
            '#dp .dp-chat .me{align-self:flex-end;background:linear-gradient(180deg,#7c8cff,#5865f2);border-bottom-right-radius:6px}#dp .dp-chat .me small{display:block;margin-top:4px;font-size:12px;color:#d1fae5}#dp .dp-chat .typing{opacity:.6;animation:dpBeat 1s infinite}',
            '#dp .dp-send{display:flex;gap:8px}#dp .dp-send input{flex:1}#dp .dp-send button{width:52px;border-radius:16px;background:linear-gradient(180deg,#7c8cff,#5865f2);box-shadow:0 4px 0 #3b44b8;font-size:20px}',
            '#dp .dp-chipw{display:inline-block;margin:4px;padding:10px 13px;border-radius:14px;background:#1f2650;box-shadow:0 4px 0 #0f1430;font-weight:800;font-size:16px;transition:transform .07s}#dp .dp-chipw:active{transform:translateY(3px);box-shadow:0 1px 0 #0f1430}',
            '#dp .dp-chipw.on{background:#2d3577}#dp .dp-chipw.gone{opacity:.15;box-shadow:none}#dp .dp-built{min-height:64px;border-bottom:2px solid rgba(255,255,255,.12);margin-bottom:12px;padding-bottom:6px}#dp .dp-pool{min-height:50px}#dp .dp-ph{color:#6f789f;font-size:14px}#dp .dp-tail{font-weight:900;font-size:18px}',
            '#dp .dp-ans{font-size:18px;font-weight:800;padding:12px 14px;border-radius:16px;background:rgba(52,211,153,.1);margin:4px 0 10px}',
            '#dp .dp-rocket{display:flex;align-items:flex-end;gap:12px;justify-content:center;margin-top:10px}#dp .dp-fuel{width:18px;height:80px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;display:flex;align-items:flex-end}#dp .dp-fuel i{display:block;width:100%;background:linear-gradient(0deg,#f97316,#fde047);transition:height .5s}',
            '#dp .dp-rocket span{font-size:54px;transition:transform 1s cubic-bezier(.5,0,.8,.3)}#dp .dp-rocket span.go{transform:translateY(-120vh) rotate(-10deg)}',
            '#dp .dp-hunt{font-size:20px;line-height:2;font-weight:700}#dp .dp-hw{padding:2px 6px;border-radius:10px;background:rgba(255,255,255,.05);margin:2px 0}#dp .dp-hw.bad{background:rgba(251,113,133,.25);color:#fecdd3;text-decoration:line-through}#dp .dp-hw.miss{animation:dpShake .35s}',
            '#dp .dp-tpill{display:inline-block;font-size:12px;font-weight:900;padding:4px 10px;border-radius:999px;background:rgba(167,139,250,.2);color:#ddd6fe;margin-bottom:8px}#dp mark{background:rgba(253,224,71,.25);color:#fef08a;border-radius:6px;padding:0 3px}',
            '#dp .dp-chain{display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:center;margin:10px 0}#dp .dp-chain span{padding:6px 10px;border-radius:12px;background:#1f2650;font-weight:800}#dp .dp-chain span.last{background:linear-gradient(180deg,#ffd54a,#f59e0b);color:#4a2a00}#dp .dp-chain i{font-style:normal;color:#6f789f}',
            '#dp .dp-emoji{font-size:50px;letter-spacing:6px;margin:6px 0 14px}#dp .dp-pot{font-size:28px;margin-right:6px}',
            '#dp .dp-mem{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(min-width:520px){#dp .dp-mem{grid-template-columns:repeat(4,1fr)}}#dp .dp-mc{position:relative;height:84px;perspective:600px}#dp .dp-mc span{position:absolute;inset:0;border-radius:16px;display:grid;place-items:center;font-weight:900;backface-visibility:hidden;transition:transform .35s;padding:4px;font-size:15px}',
            '#dp .dp-mc .b{background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 5px 0 var(--c3);font-size:28px}#dp .dp-mc .f{background:#f4f5ff;color:#1a1f44;transform:rotateY(180deg);box-shadow:0 5px 0 #a9b0dc}#dp .dp-mc.up .b{transform:rotateY(180deg)}#dp .dp-mc.up .f{transform:rotateY(0)}#dp .dp-mc.ok .f{background:#bbf7d0;box-shadow:0 5px 0 #4ade80}',
            '#dp .dp-bee{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:16px}#dp .dp-bee span{font-size:34px;animation:dpFloat2 2s ease-in-out infinite}',
            '#dp .dp-play.on{background:rgba(124,140,255,.35)}'
        ].join('\n');
        document.head.appendChild(st);
    })();
})();
