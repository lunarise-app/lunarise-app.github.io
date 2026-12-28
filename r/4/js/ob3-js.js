
/* ===== LunaRise welcome: sign up (name or Google) -> goal (IELTS or CEFR) -> level test -> AI result =====
   The level test: 8 grammar questions (A2 to C2), one short reading with 3 questions, and 3 speaking questions that an AI
   examiner asks out loud (IELTS Part 1, a short Part 2 talk, Part 3). Nothing is marked on the way: at the end the AI
   reads every answer together and gives an IELTS band and a CEFR level. Premium liquid glass over the real Earth. */
(function () {
    'use strict';
    const root = document.getElementById('modal-onboarding'); if (!root) return;
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = () => document.documentElement.classList.contains('lite');
    const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    /* ---------- the questions ---------- */
    const GQ = [
        { l: 'A2', q: 'She ___ to school every day.', o: ['go', 'goes', 'going', 'is go'], a: 1 },
        { l: 'A2', q: 'There ___ any milk in the fridge.', o: ["isn't", "aren't", "haven't", "doesn't"], a: 0 },
        { l: 'A2', q: 'How ___ money do you need for the trip?', o: ['many', 'much', 'lot', 'few'], a: 1 },
        { l: 'B1', q: 'If it ___ tomorrow, we will stay at home.', o: ['rains', 'will rain', 'rained', 'would rain'], a: 0 },
        { l: 'B1', q: 'I have lived in this city ___ 2019.', o: ['for', 'since', 'from', 'during'], a: 1 },
        { l: 'B1', q: 'This is the ___ film I have ever seen.', o: ['more interesting', 'most interesting', 'interestingest', 'much interesting'], a: 1 },
        { l: 'B1', q: "He's used to ___ up early for work.", o: ['get', 'getting', 'got', 'gets'], a: 1 },
        { l: 'B2', q: 'By the time we arrived, the film ___.', o: ['already started', 'had already started', 'has already started', 'was already start'], a: 1 },
        { l: 'B2', q: 'I wish I ___ more time to travel this year.', o: ['have', 'had', 'will have', 'am having'], a: 1 },
        { l: 'B2', q: 'The report ___ by the manager next week.', o: ['will review', 'will be reviewed', 'is reviewing', 'reviews'], a: 1 },
        { l: 'B2', q: "You ___ have bought milk — we've got plenty.", o: ["mustn't", "needn't", "couldn't", "wouldn't"], a: 1 },
        { l: 'C1', q: 'Not only ___ late, but he also forgot the tickets.', o: ['he was', 'was he', 'he is', 'did he be'], a: 1 },
        { l: 'C1', q: 'Had I known about the traffic, I ___ earlier.', o: ['would leave', 'would have left', 'had left', 'will leave'], a: 1 },
        { l: 'C1', q: 'The committee recommended that the plan ___ postponed.', o: ['is', 'be', 'was', 'will be'], a: 1 },
        { l: 'B2', q: 'She suggested ___ a taxi because it was getting late.', o: ['to take', 'taking', 'take', 'that taking'], a: 1 },
        { l: 'B2', q: 'Hardly anyone came to the meeting, ___?', o: ['didn’t they', 'did they', 'wasn’t it', 'did it'], a: 1 },
        { l: 'C1', q: 'It’s high time the government ___ something about pollution.', o: ['does', 'did', 'will do', 'has done'], a: 1 },
        { l: 'C1', q: '___ the bad weather, the match went ahead as planned.', o: ['Although', 'Despite', 'However', 'Even'], a: 1 },
        { l: 'C1', q: 'Little ___ that the decision would change his life.', o: ['he knew', 'did he know', 'he did know', 'knew he'], a: 1 },
        { l: 'C1', q: 'She is thought ___ the company before the scandal broke.', o: ['to leave', 'to have left', 'having left', 'that she left'], a: 1 },
        { l: 'C2', q: 'Were the proposal ___ , thousands of jobs would be lost.', o: ['rejects', 'to be rejected', 'rejecting', 'being rejected'], a: 1 },
        { l: 'C2', q: 'The results, ___ were far from conclusive, were nevertheless published.', o: ['that', 'which', 'what', 'they'], a: 1 },
        { l: 'C2', q: 'So ___ was the storm that the ferry was cancelled.', o: ['severe', 'severely', 'much severe', 'a severe'], a: 0 },
        { l: 'C2', q: 'Only after the audit ___ how much money had gone missing.', o: ['they realised', 'did they realise', 'they did realise', 'realised they'], a: 1 },
        { l: 'C2', q: 'He made a point ___ every employee by name.', o: ['to greet', 'of greeting', 'for greeting', 'greeting'], a: 1 }
    ];
    const RP = [
        { t: 'The four-day week', x: 'A growing number of companies are testing a four-day working week. In one large trial in the United Kingdom, more than sixty firms let their staff work four days for the same pay. After six months, most companies said that productivity had stayed the same or even improved, and almost all of them decided to continue. Employees reported less stress and better sleep, and fewer people left their jobs. However, the idea does not suit every business. Hospitals and shops, for example, must stay open every day, so they need extra staff or careful planning. Critics also warn that squeezing five days of work into four can make each day longer and more tiring. Supporters reply that the key is not working faster, but cutting unnecessary meetings.',
          q: [{ q: 'What happened to productivity in most of the companies?', o: ['It fell sharply', 'It stayed the same or improved', 'It doubled', 'Nobody measured it'], a: 1 },
              { q: 'Why is a four-day week harder for hospitals?', o: ['They pay their staff less', 'They must stay open every day', 'Their workers prefer five days', 'They have too many meetings'], a: 1 },
              { q: 'According to supporters, what makes a four-day week work?', o: ['Working faster', 'Making each day longer', 'Cutting unnecessary meetings', 'Hiring more managers'], a: 2 }] },
        { t: 'Bees in the city', x: 'Bees are disappearing from many farms, but some of them are finding a new home in cities. In London, Paris and New York, beekeepers now keep hives on rooftops, in parks and even on the roofs of famous hotels. City bees often produce more honey than country bees, because parks and gardens offer a wide variety of flowers and fewer pesticides are used. Still, experts are cautious. Too many hives in one area can leave wild bees without enough food, and wild species are more important for pollinating many plants. Scientists say the best way to help is not to buy a hive, but to plant flowers that bloom at different times of the year.',
          q: [{ q: 'Why do city bees often make more honey?', o: ['The weather is warmer', 'There are more kinds of flowers and fewer pesticides', 'Beekeepers feed them sugar', 'City hives are bigger'], a: 1 },
              { q: 'What is the risk of keeping too many hives in one area?', o: ['Honey becomes cheaper', 'Wild bees may not have enough food', 'Hotels may close their roofs', 'Bees become aggressive'], a: 1 },
              { q: 'What do scientists recommend?', o: ['Buying a hive', 'Moving bees back to farms', 'Planting flowers that bloom at different times', 'Using more pesticides'], a: 2 }] },
        { t: 'Learning while you sleep', x: 'Many people dream of learning a language while they sleep, simply by playing recordings at night. Researchers have tested this idea for decades. The results are mixed. Sleeping people cannot learn completely new words from audio, because the brain is not paying attention in the same way. However, some studies show that listening to words you studied during the day can help your memory keep them, especially during deep sleep. The effect is small, and it disappears if the sound wakes you up. So experts suggest a simpler plan: study in short sessions, review before bed, and get enough sleep. Good sleep, they say, helps memory far more than any recording.',
          q: [{ q: 'Can people learn completely new words while they sleep?', o: ['Yes, easily', 'No, the brain is not paying attention in the same way', 'Only children can', 'Only during light sleep'], a: 1 },
              { q: 'When can night-time listening help a little?', o: ['With words studied that day, in deep sleep', 'With any new language', 'When the sound wakes you up', 'Only with music'], a: 0 },
              { q: 'What do experts say helps memory most?', o: ['Recordings at night', 'Studying all night', 'Getting enough sleep', 'Long study sessions'], a: 2 }] }
    ];
    /* ---------- Listening and Writing material ---------- */
    const LQ = [
        { t: 'Library announcement', s: 'Good morning, everyone. This is a short announcement from the university library. From Monday, the library will open at eight o’clock instead of nine, and during exam weeks it will close at ten in the evening. The third floor, which is the quiet study area, is being repaired, so it will be closed until the end of the month. Students who need a quiet place can use the new reading room on the second floor. Please remember that you must show your student card at the entrance, and that food is not allowed anywhere in the building, although you may bring water. Thank you.',
          q: [{ q: 'When will the library open from Monday?', o: ['At seven', 'At eight', 'At nine', 'At ten'], a: 1 },
              { q: 'Why is the third floor closed?', o: ['It is being repaired', 'It is only for teachers', 'It is too noisy', 'It is full of books'], a: 0 },
              { q: 'What may students bring into the library?', o: ['Sandwiches', 'Hot drinks', 'Water', 'Nothing at all'], a: 2 }] },
        { t: 'Sports centre', s: 'Hello, and welcome to Greenfield Sports Centre. Let me quickly explain our membership options. The standard membership costs thirty pounds a month and includes the gym and the swimming pool. If you also want to join fitness classes, such as yoga or dance, you need the premium membership, which costs forty-five pounds. Students get a twenty percent discount on both, but only if they bring a valid student card. You can cancel at any time, but you must tell us in writing at least two weeks before. Finally, please note that the pool is closed every Wednesday morning for cleaning.',
          q: [{ q: 'What does the standard membership include?', o: ['Gym only', 'Gym and swimming pool', 'Gym and classes', 'Pool and classes'], a: 1 },
              { q: 'How much would a student pay for the premium membership?', o: ['£45', '£36', '£30', '£24'], a: 1 },
              { q: 'When is the pool closed?', o: ['Every Monday evening', 'Every Wednesday morning', 'Every Friday', 'At weekends'], a: 1 }] },
        { t: 'School trip', s: 'Before we leave for the museum tomorrow, I need to give you some important information. The coach will leave from the main gate at half past eight, so please arrive ten minutes early. Don’t forget to bring a packed lunch, because the museum café is very expensive. The tour is about two hours long, and after that you will have some free time in the gift shop. If it rains, we will still go, so please wear a coat. We expect to be back at school by four o’clock.',
          q: [{ q: 'What time will the coach leave?', o: ['8.00', '8.20', '8.30', '9.00'], a: 2 },
              { q: 'Why should students bring their own lunch?', o: ['The café is closed', 'The café is too expensive', 'There is no café', 'Lunch is not allowed'], a: 1 },
              { q: 'What time will they be back at school?', o: ['At two', 'At three', 'At four', 'At five'], a: 2 }] }
    ];
    const WQ = ['Some people think children should start learning a foreign language at the age of five. Do you agree or disagree? Give reasons for your answer.',
        'Many people now work from home. What are the advantages and the disadvantages of this?',
        'Describe a person who has helped you in your life, and explain how they helped you.'];
    const SPQ = [
        { p1: 'Let’s talk about where you live. What do you like most about your hometown?', p2: { topic: 'Describe a person who has influenced you.', points: ['who this person is', 'how you know them', 'what they did'], explain: 'and explain why they influenced you.' }, p3: 'Do you think young people today have more role models than in the past? Why?' },
        { p1: 'Do you prefer studying in the morning or in the evening? Why?', p2: { topic: 'Describe a place you would like to visit in the future.', points: ['where it is', 'how you learned about it', 'what you would do there'], explain: 'and explain why you want to go there.' }, p3: 'How has tourism changed the places people like to visit?' },
        { p1: 'What kind of music do you enjoy, and when do you usually listen to it?', p2: { topic: 'Describe a skill you learned recently.', points: ['what the skill is', 'how you learned it', 'how often you use it'], explain: 'and explain why it is useful to you.' }, p3: 'Should schools teach more practical skills instead of academic subjects? Why?' }
    ];
    const SPMAX = [60, 120, 90], SPLAB = ['Part 1: about you', 'Part 2: a short talk', 'Part 3: discussion'];

    /* ---------- state (kept for this visit, so a reload does not lose the answers) ---------- */
    const SK = 'lr_ob3';
    let S = (() => { try { return JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch (e) { return null; } })() || {};
    S = Object.assign({ st: 'acc', first: '', last: '', exam: 'ielts', target: 'IELTS 7.0 Target', g: null, gi: 0, ga: [], rp: null, ra: [], sq: null, si: 0, sp: [], res: null, gUser: null, lp: null, la: [], lplays: 0, lskip: 0, wp: null, wt: '', wskip: 0 }, S);
    if (S.st === 'speak' || S.st === 'anal') { S.st = S.sp.length >= 3 ? 'anal' : 'speak'; S.si = S.sp.length; }
    const save = () => { try { sessionStorage.setItem(SK, JSON.stringify(Object.assign({}, S, { photo: undefined }))); } catch (e) { } };
    let transcribing = [];   // promises for the spoken answers (this visit only)

    /* ---------- AI: the strongest model through the LunaRise AI server ---------- */
    const aiOk = () => { try { return typeof lrAIFetch === 'function' && (typeof aiReady !== 'function' || aiReady()); } catch (e) { return false; } };
    const key = () => { try { return typeof aiKey === 'function' ? aiKey() : ''; } catch (e) { return ''; } };
    async function aiJson(sys, user, o) {
        o = o || {};
        for (const model of o.models || ['gpt-4o', 'gpt-4o-mini']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 30000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(Object.assign({ model, temperature: o.temp == null ? .3 : o.temp, max_tokens: o.max || 900 }, o.json ? { response_format: { type: 'json_object' } } : {}, { messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] })) });
                if (!r.ok) continue;
                const j = await r.json(), t = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = t.match(/\{[\s\S]*\}/);
                if (m) return JSON.parse(m[0]);
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    /* the examiner's voice: a natural British voice from AI, the phone's own voice if AI is not reachable */
    const TTS = new Map();
    function ttsUrl(text) {
        if (!aiOk() || !text) return Promise.resolve(null);
        if (TTS.has(text)) return TTS.get(text);
        const p = (async () => {
            for (const model of ['gpt-4o-mini-tts', 'tts-1']) {
                const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
                try {
                    const body = { model, voice: 'coral', input: text, response_format: 'mp3' };
                    if (model === 'gpt-4o-mini-tts') body.instructions = 'You are a friendly, professional British IELTS speaking examiner. Clear British English, warm but neutral, natural pace.';
                    const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
                    if (!r || !r.ok) continue; const b = await r.blob(); if (b && b.size > 600) return URL.createObjectURL(b);
                } catch (e) { } finally { clearTimeout(to); }
            }
            return null;
        })();
        TTS.set(text, p); return p;
    }
    async function whisper(blob) {
        if (!aiOk() || !blob || blob.size < 1500) return '';
        const ext = /mp4|m4a/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
        for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
            try {
                const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); fd.append('language', 'en'); fd.append('response_format', 'json'); fd.append('prompt', 'An English learner answering IELTS speaking questions.');
                /* each try ends within 25 s, so a slow server cannot hold the test up (the second model is the retry) */
                const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 25000);
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd, signal: ctl.signal }).finally(() => clearTimeout(tm));
                if (r.ok) { const j = await r.json(); const t = String(j.text || '').trim(); return /^(thank you\.?|thanks for watching\.?|you\.?|\.)$/i.test(t) ? '' : t; }
            } catch (e) { }
        }
        return '';
    }

    /* ---------- sound: one audio context for the examiner's voice and your microphone ---------- */
    let AC = null; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
    let levelRaf = 0, levelSrc = null;
    function meter(node) {
        cancelAnimationFrame(levelRaf); levelSrc = null; const a = ac(); if (!a || !node) return;
        const an = a.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .6; node.connect(an); levelSrc = an; const buf = new Uint8Array(an.fftSize);
        let last = -1, cur = 0;
        const tick = () => {
            if (levelSrc !== an) return; an.getByteTimeDomainData(buf); let pk = 0; for (let i = 0; i < buf.length; i += 4) pk = Math.max(pk, Math.abs(buf[i] - 128));
            cur = Math.max(Math.min(1, pk / 64), cur * .86);   // rises with the voice at once, falls back softly
            const lv = Math.round(cur * 20) / 20; if (lv !== last) { last = lv; root.style.setProperty('--lv', lv); }
            levelRaf = requestAnimationFrame(tick);
        };
        tick();
    }
    function meterOff() { cancelAnimationFrame(levelRaf); levelSrc = null; root.style.setProperty('--lv', 0); }
    let voice = null;
    function stopVoice() { try { if (voice) { voice.pause(); voice.src = ''; } } catch (e) { } voice = null; try { speechSynthesis.cancel(); } catch (e) { } meterOff(); }
    async function say(text, onEnd) {
        stopVoice(); const url = await ttsUrl(text); let done = false; const end = () => { if (done) return; done = true; meterOff(); setOrb(''); onEnd && onEnd(); };
        setOrb('talk');
        if (url) {
            const a = new Audio(); a.src = url; voice = a;
            try { const x = ac(); if (x) { const src = x.createMediaElementSource(a); src.connect(x.destination); meter(src); } } catch (e) { }
            a.onended = end; a.onerror = end;
            try { await a.play(); return; } catch (e) { }
        }
        try {
            const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1;
            const v = speechSynthesis.getVoices().find(x => /en-GB/i.test(x.lang)); if (v) u.voice = v;
            u.onend = end; u.onerror = end; speechSynthesis.speak(u);
            let k = 0; const fake = () => { if (done) return; root.style.setProperty('--lv', (.25 + .35 * Math.abs(Math.sin(k++ / 3))).toFixed(2)); setTimeout(fake, 90); }; fake();
            setTimeout(end, Math.min(30000, 1500 + text.length * 75));
        } catch (e) { end(); }
    }
    const setOrb = (m) => { const o = $('o3-orb'); if (o) o.dataset.m = m || ''; };

    /* ---------- the window ---------- */
    root.className = 'o3' + (root.classList.contains('hidden') ? ' hidden' : '');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Welcome to LunaRise');
    root.innerHTML = `<section class="o3-shade" aria-hidden="true"></section>
        <section class="o3-top"><span class="o3-brand"><i class="o3-moon"></i>LunaRise</span><span class="o3-prog" id="o3-prog" aria-hidden="true"><i id="o3-progf"></i></span><span class="o3-step" id="o3-step"></span></section>
        <section class="o3-panel" id="o3-panel"><span class="o3-spec" aria-hidden="true"></span><div class="o3-body" id="o3-body" aria-live="polite"></div></section>
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="o3goo"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
        <radialGradient id="o3og" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff7e0"/><stop offset=".35" stop-color="#ffd08a"/><stop offset=".7" stop-color="#ff8a6b"/><stop offset="1" stop-color="#7c5cff"/></radialGradient>
        <radialGradient id="o3ob" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e0f4ff"/><stop offset=".5" stop-color="#7cc8ff"/><stop offset="1" stop-color="#5b5bff"/></radialGradient></defs></svg>`;
    const body = $('o3-body'), panel = $('o3-panel');
    /* liquid light: the glass catches a soft highlight where your finger or mouse is */
    let lr = 0;
    panel.addEventListener('pointermove', (e) => { if (lr) return; lr = requestAnimationFrame(() => { lr = 0; const r = panel.getBoundingClientRect(); panel.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); panel.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); }); }, { passive: true });

    const STEPS = ['acc', 'sex', 'goal', 'intro', 'gram', 'read', 'spk', 'speak', 'anal', 'done'];
    function head(n, t) { $('o3-step').textContent = t || ''; const f = $('o3-progf'); if (f) f.style.transform = `scaleX(${Math.max(.04, n).toFixed(3)})`; }
    function paint(html, cls) {
        body.classList.remove('in'); void body.offsetWidth;
        body.className = 'o3-body' + (cls ? ' o3-s-' + cls : ''); body.innerHTML = html; requestAnimationFrame(() => body.classList.add('in'));
        body.querySelectorAll('.o3-opts').forEach(lensFor);
        const f = body.querySelector('[autofocus]'); if (f && matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus(), 250);
    }
    /* liquid lens: a glass drop slides under the answer you pick */
    function lensFor(box) {
        let L = box.querySelector(':scope > .o3-lens'); if (!L) { L = document.createElement('i'); L.className = 'o3-lens'; L.setAttribute('aria-hidden', 'true'); box.prepend(L); }
        const on = box.querySelector('.on'); if (!on) { L.style.opacity = 0; return; }
        const b = box.getBoundingClientRect(), r = on.getBoundingClientRect();
        const moved = L._y != null && Math.abs(L._y - (r.top - b.top)) > 3;
        L.style.width = r.width + 'px'; L.style.height = r.height + 'px'; L.style.transform = `translate(${(r.left - b.left).toFixed(1)}px,${(r.top - b.top).toFixed(1)}px)`; L.style.opacity = 1;
        if (moved && !reduce) { L.classList.remove('go'); void L.offsetWidth; L.classList.add('go'); }
        L._y = r.top - b.top;
    }
    addEventListener('resize', () => body.querySelectorAll('.o3-opts').forEach(lensFor));
    const btn = (a, t, cls, extra) => `<button type="button" class="o3-btn ${cls || ''}" data-a="${a}" ${extra || ''}>${t}</button>`;
    const optHtml = (o, sel, name) => `<div class="o3-opts" role="radiogroup" aria-label="${esc(name || 'Answers')}">${o.map((x, i) => `<button type="button" role="radio" class="o3-opt${sel === i ? ' on' : ''}" aria-checked="${sel === i}" data-a="pick" data-i="${i}"><b>${'ABCD'[i]}</b><span>${esc(x)}</span></button>`).join('')}</div>`;

    /* ---------- 1 · who are you ---------- */
    function vAcc() {
        head(.06, '');
        const g = S.gUser;
        paint(`<h1 class="o3-h">Welcome to LunaRise</h1><p class="o3-p">Create your profile, then take a short level test (about 12 minutes). An AI examiner gives you your IELTS band at the end.</p>
            ${g ? `<div class="o3-gme">${g.photo ? `<img src="${esc(g.photo)}" alt="">` : '<i class="fa-brands fa-google"></i>'}<span><b>${esc(g.name || '')}</b><small>${esc(g.email || 'Google account')}</small></span><i class="fa-solid fa-circle-check"></i></div>` : ''}
            <div class="o3-two"><label class="o3-field"><span>First name</span><input id="o3-first" autocomplete="given-name" maxlength="24" value="${esc(S.first)}" placeholder="e.g. Aziza" autofocus></label>
            <label class="o3-field"><span>Last name</span><input id="o3-last" autocomplete="family-name" maxlength="24" value="${esc(S.last)}" placeholder="e.g. Karimova"></label></div>
            <p class="o3-err" id="o3-err" role="alert"></p>
            ${btn('acc', 'Continue', 'pri wide')}
            ${g ? '' : `<div class="o3-or"><i></i>or<i></i></div><button type="button" class="o3-btn o3-glass wide o3-google" data-a="google" id="o3-google"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg><span>Continue with Google</span></button>`}
            <button type="button" class="o3-link" data-a="restore">Already have an account? Restore it</button>`, 'acc');
        body.addEventListener('keydown', accKey);
        if (!g) setTimeout(() => { if (S.st === 'acc' && navigator.onLine && window.LR_FB) fbAuth().catch(() => { }); }, 900);   // ready before the tap, so the Google window may open
    }
    function accKey(e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && S.st === 'acc') { e.preventDefault(); if (e.target.id === 'o3-first' && !$('o3-last').value.trim()) $('o3-last').focus(); else act('acc'); } }
    function accNext() {
        const f = $('o3-first'), l = $('o3-last'), er = $('o3-err');
        const first = f.value.trim().replace(/\s+/g, ' '), last = l.value.trim().replace(/\s+/g, ' ');
        const bad = (el, m) => { er.textContent = m; el.closest('.o3-field').classList.add('bad'); el.focus(); vib(30); setTimeout(() => el.closest('.o3-field').classList.remove('bad'), 600); };
        if (first.length < 2 || !/\p{L}/u.test(first)) return bad(f, 'Please write your first name');
        if (last.length < 2 || !/\p{L}/u.test(last)) return bad(l, 'Please write your last name too');
        S.first = first.slice(0, 24); S.last = last.slice(0, 24); go('sex');
    }
    /* Google: the same Firebase project the club uses (Authentication -> Google must be on in the Firebase console) */
    const FBV = '10.14.1', FB = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
    const loadS = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s); });
    let fbP = null;
    function fbAuth() {
        if (fbP) return fbP;
        fbP = (async () => { if (!window.firebase) await loadS(FB + 'firebase-app-compat.js'); if (!firebase.auth) await loadS(FB + 'firebase-auth-compat.js'); if (!firebase.apps.length) firebase.initializeApp(window.LR_FB); if (window.lrAppCheck) await lrAppCheck(); return firebase.auth(); })();
        fbP.catch(() => { fbP = null; }); return fbP;
    }
    async function photoData(url) {
        if (!url) return null;
        try {
            const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => res(i); i.onerror = rej; i.src = url.replace(/=s\d+(-c)?$/, '=s192-c'); });
            const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const s = Math.min(img.naturalWidth, img.naturalHeight);
            x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 128, 128); return c.toDataURL('image/jpeg', .86);
        } catch (e) { return null; }
    }
    function google() {
        const b = $('o3-google'), er = $('o3-err'); if (!b || b.disabled) return;
        if (!navigator.onLine) { er.textContent = 'You are offline. Type your name to continue.'; return; }
        b.disabled = true; b.querySelector('span').textContent = 'Opening Google…';
        const run = (auth) => { if (window.LRShell && window.LRShell.google) return window.LRShell.google(auth, auth.currentUser); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); const cu = auth.currentUser; return cu && cu.isAnonymous ? cu.linkWithPopup(p).catch(e => { if (e && /already-in-use/.test(e.code || '') && e.credential) return auth.signInWithCredential(e.credential); throw e; }) : auth.signInWithPopup(p); };
        const fin = async (res) => {
            const u = (res && res.user) || {}, pd = (u.providerData || []).find(p => p && p.providerId === 'google.com') || {}, pr = (res && res.additionalUserInfo && res.additionalUserInfo.profile) || {};
            const name = String(u.displayName || pd.displayName || pr.name || '').trim(), email = u.email || pd.email || pr.email || '';
            const parts = name.split(/\s+/); S.first = (pr.given_name || parts[0] || '').slice(0, 24); S.last = (pr.family_name || parts.slice(1).join(' ') || '').slice(0, 24);
            S.gUser = { uid: u.uid, email, name };
            try { state.user.google = { uid: u.uid, email, at: Date.now() }; } catch (e) { }
            const ph = await photoData(u.photoURL || pd.photoURL || pr.picture || ''); if (ph) { S.gUser.photo = ph; try { state.user.avatar = ph; state.user.avatarSet = true; } catch (e) { } }
            vib(20); if (S.first && S.last) go('sex'); else { save(); vAcc(); }
        };
        const failG = (e) => {
            const c = (e && e.code) || ''; if (!$('o3-google')) return; b.disabled = false; b.querySelector('span').textContent = 'Continue with Google';
            er.textContent = /popup-closed|cancelled/.test(c) ? '' : /popup-blocked/.test(c) ? 'Your browser blocked the Google window. Tap the button again.' : /unauthorized-domain|operation-not-allowed|configuration-not-found/.test(c) ? 'Google sign-in is not switched on for this site yet. Type your name to continue.' : /network/.test(c) || !c ? 'Could not reach Google. Check your internet and try again.' : 'Google sign-in did not finish. Try again or type your name.';
        };
        fbAuth().then(run).then(fin).catch(failG);
    }

    /* ---------- 1b · woman or man (asked once, before the test; the owner sees who uses LunaRise) ---------- */
    const SEXI = { f: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.2"/><path d="M12 14.2V21M8.8 18h6.4"/></svg>', m: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="14" r="5.2"/><path d="M13.7 10.3L20 4M15 4h5v5"/></svg>' };
    function vSex() {
        head(.11, 'About you');
        paint(`<h1 class="o3-h">Nice to meet you, ${esc(S.first)}.</h1><p class="o3-p">Are you a woman or a man? It helps us build LunaRise for the people who use it.</p>
            <div class="o3-opts o3-exams o3-sex" role="radiogroup" aria-label="Woman or man">
                <button type="button" role="radio" class="o3-ex${S.sex === 'f' ? ' on' : ''}" aria-checked="${S.sex === 'f'}" data-a="sex" data-v="f">${SEXI.f}<b>Woman</b></button>
                <button type="button" role="radio" class="o3-ex${S.sex === 'm' ? ' on' : ''}" aria-checked="${S.sex === 'm'}" data-a="sex" data-v="m">${SEXI.m}<b>Man</b></button></div>
            <p class="o3-err" id="o3-err" role="alert"></p>
            <div class="o3-row">${btn('back', 'Back', 'o3-glass')}${btn('sexok', 'Continue', 'pri', S.sex ? '' : 'disabled')}</div>`, 'sex');
    }
    function setSex(u) { if (S.sex === 'f' || S.sex === 'm') { u.gender = S.sex === 'f' ? 'female' : 'male'; u.genderAt = u.genderAt || Date.now(); } }

    /* ---------- 2 · your goal ---------- */
    const TGT = { ielts: [['IELTS 6.0 Target', '6.0'], ['IELTS 6.5 Target', '6.5'], ['IELTS 7.0 Target', '7.0'], ['IELTS 7.5 Target', '7.5'], ['IELTS 8.0 Target', '8.0+']], cefr: [['CEFR B1 Intermediate', 'B1'], ['CEFR B2 Upper-Intermediate', 'B2'], ['CEFR C1 Advanced', 'C1'], ['CEFR C2 Proficiency', 'C2']] };
    function vGoal() {
        head(.16, 'Your goal');
        const t = TGT[S.exam];
        paint(`<h1 class="o3-h">Your goal</h1><p class="o3-p">What are you preparing for, ${esc(S.first)}?</p>
            <div class="o3-opts o3-exams" role="radiogroup" aria-label="Exam">
                <button type="button" role="radio" class="o3-ex${S.exam === 'ielts' ? ' on' : ''}" aria-checked="${S.exam === 'ielts'}" data-a="exam" data-v="ielts"><b>IELTS</b><span>Band score from 1 to 9 — for study, work and visas</span></button>
                <button type="button" role="radio" class="o3-ex${S.exam === 'cefr' ? ' on' : ''}" aria-checked="${S.exam === 'cefr'}" data-a="exam" data-v="cefr"><b>CEFR</b><span>Levels A1 to C2 — the European scale</span></button></div>
            <p class="o3-lab">Your target</p>
            <div class="o3-opts o3-chips" role="radiogroup" aria-label="Target">${t.map(([v, l]) => `<button type="button" role="radio" class="o3-chip${S.target === v ? ' on' : ''}" aria-checked="${S.target === v}" data-a="tgt" data-v="${v}">${l}</button>`).join('')}</div>
            <div class="o3-row">${btn('back', 'Back', 'o3-glass')}${btn('goalok', 'Continue', 'pri')}</div>`, 'goal');
    }

    /* ---------- 3 · about the test ---------- */
    function vIntro() {
        head(.24, 'Level test');
        paint(`<h1 class="o3-h">Let’s find your level</h1><p class="o3-p">Answer naturally. Nothing is marked while you go: at the end the AI examiner reads all your answers together and gives your result.</p>
            <ol class="o3-plan"><li><b>Grammar</b><span>8 questions</span></li><li><b>Reading</b><span>a short text, 3 questions</span></li><li><b>Listening</b><span>a short recording, 3 questions</span></li><li><b>Writing</b><span>a short answer, 60–100 words</span></li><li><b>Speaking</b><span>3 questions from an AI examiner — answer out loud</span></li></ol>
            <p class="o3-note"><i class="fa-solid fa-headphones"></i>About 12 minutes. Headphones and a quiet place help for listening and speaking.</p>
            ${btn('start', 'Start the test', 'pri wide')}
            <button type="button" class="o3-link" data-a="skip">Skip for now</button>`, 'intro');
    }
    function prepTest() {
        if (!S.g) { const by = (l) => shuffle(GQ.filter(q => q.l === l)); const pick = [by('A2')[0], by('B1')[0], ...by('B2').slice(0, 2), ...by('C1').slice(0, 2), ...by('C2').slice(0, 2)]; S.g = pick.map(q => GQ.indexOf(q)); S.gi = 0; S.ga = []; }
        if (S.rp == null) { S.rp = Math.floor(Math.random() * RP.length); S.ra = []; }
        if (!S.sq) S.sq = SPQ[Math.floor(Math.random() * SPQ.length)];
        if (S.lp == null || !LQ[S.lp]) { S.lp = Math.floor(Math.random() * LQ.length); S.la = []; S.lplays = 0; }
        if (S.wp == null || !WQ[S.wp]) S.wp = Math.floor(Math.random() * WQ.length);
        save(); makeQuestions();
    }
    /* the AI examiner writes three fresh speaking questions while you do grammar (the ready-made ones are the back-up) */
    let qP = null;
    function makeQuestions() {
        if (qP || S.sqAI || !aiOk()) { prefetchVoice(); return; }
        const sys = 'You are an IELTS speaking examiner preparing a short placement test. Write 3 questions: "p1" a simple Part 1 question about the candidate\'s own life (one sentence); "p2" a Part 2 cue card: "topic" starting with "Describe", three short "points" (what to say), and "explain" starting with "and explain"; "p3" one Part 3 discussion question linked to the Part 2 topic. Everyday, friendly topics only (no politics, religion, health or money worries). Reply with JSON only: {"p1": "...", "p2": {"topic": "...", "points": ["...", "...", "..."], "explain": "..."}, "p3": "..."}';
        qP = aiJson(sys, 'Candidate goal: ' + S.target + '. Make the questions different from common textbook ones.', { temp: .9, max: 400, ms: 12000 }).then(j => {
            if (j && typeof j.p1 === 'string' && j.p2 && typeof j.p2.topic === 'string' && Array.isArray(j.p2.points) && typeof j.p3 === 'string' && S.si === 0 && S.st !== 'speak') {
                S.sq = { p1: j.p1.slice(0, 220), p2: { topic: j.p2.topic.slice(0, 160), points: j.p2.points.slice(0, 3).map(x => String(x).slice(0, 80)), explain: String(j.p2.explain || 'and explain why.').slice(0, 120) }, p3: j.p3.slice(0, 220) }; S.sqAI = 1; save();
            }
            prefetchVoice();
        });
    }
    const spText = (i) => { const q = S.sq; if (i === 0) return 'Hello ' + S.first + '. In this part, I’d like to ask you about yourself. ' + q.p1; if (i === 1) return 'Now I’m going to give you a topic. ' + q.p2.topic + ' You should say: ' + q.p2.points.join(', ') + ', ' + q.p2.explain + ' You have fifteen seconds to think, and then please talk for about one minute.'; return 'Thank you. Now let’s discuss something related. ' + q.p3; };
    function prefetchVoice() { if (!S.sq) return; for (let i = 0; i < 3; i++) ttsUrl(spText(i)); }

    /* ---------- 4 · grammar ---------- */
    function vGram() {
        const i = S.gi, q = GQ[S.g[i]], sel = S.ga[i];
        head(.28 + i * .3 / S.g.length, 'Grammar ' + (i + 1) + ' of ' + S.g.length);
        paint(`<p class="o3-kick">Choose the best answer</p><h2 class="o3-q">${esc(q.q).replace('___', '<span class="o3-gap">_____</span>')}</h2>
            ${optHtml(q.o, sel, 'Answers')}
            <div class="o3-row">${btn('gback', 'Back', 'o3-glass', i === 0 ? 'disabled' : '')}${btn('gnext', i < S.g.length - 1 ? 'Next' : 'Go to reading', 'pri', sel == null ? 'disabled' : '')}</div>`, 'gram');
    }
    /* ---------- 5 · reading ---------- */
    function vRead() {
        const p = RP[S.rp];
        head(.6, 'Reading');
        paint(`<article class="o3-text"><h2>${esc(p.t)}</h2><p>${esc(p.x)}</p></article>
            ${p.q.map((q, k) => `<div class="o3-rq"><p class="o3-rqq"><b>${k + 1}</b>${esc(q.q)}</p>${optHtml(q.o, S.ra[k], 'Question ' + (k + 1)).replace(/data-a="pick"/g, `data-a="rpick" data-k="${k}"`)}</div>`).join('')}
            <div class="o3-row">${btn('rback', 'Back', 'o3-glass')}${btn('rnext', 'Go to listening', 'pri', S.ra.filter(x => x != null).length < 3 ? 'disabled' : '')}</div>`, 'read');
    }
    /* ---------- 5b · listening ---------- */
    let lPlaying = false;
    const canListen = () => aiOk() || ('speechSynthesis' in window);
    const wcount = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
    const lblPlay = () => S.lplays === 0 ? '<i class="fa-solid fa-play"></i> Play the recording' : S.lplays === 1 ? 'Play again (last time)' : 'Played twice';
    function lisPrep() { if (S.lp == null || !LQ[S.lp]) { S.lp = Math.floor(Math.random() * LQ.length); S.la = []; S.lplays = 0; } if (S.wp == null || !WQ[S.wp]) S.wp = Math.floor(Math.random() * WQ.length); }
    function vListen() {
        lisPrep(); const p = LQ[S.lp], n = S.la.filter(x => x != null).length;
        head(.66, 'Listening');
        paint(`${orbHtml()}<h1 class="o3-h center">Listening</h1><p class="o3-p center">Listen to the recording, then answer three questions. You can play it twice, like in the real test.</p>
            <div class="o3-row" style="justify-content:center">${btn('lplay', lblPlay(), 'pri', S.lplays >= 2 ? 'disabled' : '')}</div>
            ${p.q.map((q, k) => `<div class="o3-rq"><p class="o3-rqq"><b>${k + 1}</b>${esc(q.q)}</p>${optHtml(q.o, S.la[k], 'Question ' + (k + 1)).replace(/data-a="pick"/g, `data-a="lpick" data-k="${k}"`)}</div>`).join('')}
            <div class="o3-row">${btn('lback', 'Back', 'o3-glass')}${btn('lnext', 'Go to writing', 'pri', n < 3 ? 'disabled' : '')}</div>`, 'listen');
    }
    /* ---------- 5c · writing ---------- */
    const wcLabel = (n) => n + ' words' + (n < 25 ? ' · write at least 25 words to continue' : n < 60 ? ' · a little more would be better (60–100)' : n <= 100 ? ' · good length' : ' · you can stop here');
    function vWrite() {
        lisPrep(); const t = WQ[S.wp], n = wcount(S.wt);
        head(.74, 'Writing');
        paint(`<p class="o3-kick">Writing · about 5 minutes</p><h2 class="o3-q sm">${esc(t)}</h2><p class="o3-p">Write 60–100 words. Use full sentences and give reasons or examples.</p>
            <label class="o3-field area"><span>Your answer</span><textarea id="o3-wt" rows="7" maxlength="1200" placeholder="Start writing here…" spellcheck="true">${esc(S.wt)}</textarea></label>
            <p class="o3-wc" id="o3-wc">${wcLabel(n)}</p>
            <div class="o3-row">${btn('wback', 'Back', 'o3-glass')}${btn('wnext', 'Go to speaking', 'pri', n < 25 ? 'disabled' : '')}</div>
            <button type="button" class="o3-link" data-a="wskip">Skip writing</button>`, 'write');
        const ta = $('o3-wt'); if (ta) ta.addEventListener('input', () => { S.wt = ta.value; const k = wcount(ta.value), c = $('o3-wc'); if (c) c.textContent = wcLabel(k); const b = body.querySelector('[data-a="wnext"]'); if (b) b.disabled = k < 25; save(); });
    }
    /* ---------- 6 · speaking ---------- */
    let mic = null, rec = null, chunks = [], recT0 = 0, recTimer = 0, prepTimer = 0;
    function vSpkIntro() {
        head(.82, 'Speaking');
        paint(`${orbHtml()}<h1 class="o3-h center">Speaking with the AI examiner</h1><p class="o3-p center">The examiner asks three questions out loud. Tap the microphone and answer as you would in the real IELTS test.</p>
            ${btn('mic', 'Allow the microphone and begin', 'pri wide')}
            <button type="button" class="o3-link" data-a="typemode">I can’t speak now — let me type</button>`, 'spk');
    }
    const orbHtml = () => `<div class="o3-orbw"><svg class="o3-orb" id="o3-orb" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#o3goo)"><circle class="o3-b o3-b0" cx="100" cy="100" r="44"/><circle class="o3-b o3-b1" cx="100" cy="100" r="26"/><circle class="o3-b o3-b2" cx="100" cy="100" r="22"/><circle class="o3-b o3-b3" cx="100" cy="100" r="18"/><circle class="o3-b o3-b4" cx="100" cy="100" r="16"/></g></svg></div>`;
    async function micStart() {
        const b = body.querySelector('[data-a="mic"]'); if (b) { b.disabled = true; b.textContent = 'Asking for the microphone…'; }
        try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); S.typed = false; }
        catch (e) { S.typed = true; toast('🎙 The microphone is blocked — you can type your answers'); }
        ac(); S.st = 'speak'; save(); vSpeak();
    }
    function vSpeak() {
        const i = S.si; if (i >= 3) return go('anal');
        const q = S.sq, typed = S.typed;
        head(.84 + i * .045, 'Speaking ' + (i + 1) + ' of 3');
        const card = i === 1 ? `<div class="o3-card"><b>${esc(q.p2.topic)}</b><span>You should say:</span><ul>${q.p2.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul><span>${esc(q.p2.explain)}</span></div>` : `<h2 class="o3-q sm">${esc(i === 0 ? q.p1 : q.p3)}</h2>`;
        paint(`${orbHtml()}<p class="o3-kick center">${SPLAB[i]}</p>${card}
            <div class="o3-spk" id="o3-spk">${typed ? `<label class="o3-field area"><span>Your answer</span><textarea id="o3-typed" rows="4" maxlength="900" placeholder="Write as if you were speaking…"></textarea></label>${btn('typednext', i < 2 ? 'Next question' : 'Finish the test', 'pri wide')}`
                : `<p class="o3-sst" id="o3-sst">The examiner is speaking…</p><button type="button" class="o3-mic" id="o3-micb" data-a="rec" disabled aria-label="Start answering"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg><i class="o3-ring"></i></button><p class="o3-tm" id="o3-tm"></p>`}</div>
            <button type="button" class="o3-link" data-a="replay">Hear the question again</button>`, 'speak');
        if (typed) return;
        say(spText(i), () => { if (S.si !== i || S.st !== 'speak') return; readyToRec(i); });
    }
    function readyToRec(i) {
        const b = $('o3-micb'), st = $('o3-sst'); if (!b) return; b.disabled = false;
        if (i === 1) {
            let left = 15; st.innerHTML = 'Think for <b id="o3-left">15</b> seconds — or tap the microphone when ready';
            clearInterval(prepTimer); prepTimer = setInterval(() => { left--; const l = $('o3-left'); if (l) l.textContent = left; if (left <= 0) { clearInterval(prepTimer); if (S.si === i && !rec) recStart(); } }, 1000);
        } else st.textContent = 'Tap the microphone and answer';
    }
    function recStart() {
        clearInterval(prepTimer); stopVoice(); if (!mic || rec) return;
        const i = S.si, max = SPMAX[i];
        const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
        try { rec = new MediaRecorder(mic, mime ? { mimeType: mime } : undefined); } catch (e) { S.typed = true; return vSpeak(); }
        chunks = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.start(500); recT0 = Date.now(); setOrb('listen'); vib(15);
        try { const x = ac(); if (x) meter(x.createMediaStreamSource(mic)); } catch (e) { }
        const b = $('o3-micb'); if (b) { b.classList.add('on'); b.setAttribute('aria-label', 'Finish answering'); b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor" stroke="none"/></svg><i class="o3-ring"></i>'; }
        const st = $('o3-sst'); if (st) st.textContent = 'Listening… tap when you finish';
        const tm = $('o3-tm');
        clearInterval(recTimer); recTimer = setInterval(() => { const s = Math.floor((Date.now() - recT0) / 1000); if (tm) tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' / ' + Math.floor(max / 60) + ':' + String(max % 60).padStart(2, '0'); root.style.setProperty('--rp', Math.min(1, s / max).toFixed(3)); if (s >= max) recStop(); }, 250);
    }
    function recStop() {
        if (!rec) return; const r = rec, i = S.si, dur = Math.round((Date.now() - recT0) / 1000); rec = null;
        clearInterval(recTimer); meterOff(); setOrb('');
        if (dur < 2) { try { r.stop(); } catch (e) { } toast('Hold on — say a little more 🙂'); const b = $('o3-micb'); if (b) { b.classList.remove('on'); } return readyToRec(i); }
        const p = new Promise(res => { r.onstop = () => res(new Blob(chunks, { type: r.mimeType || 'audio/webm' })); try { r.stop(); } catch (e) { res(new Blob(chunks)); } }).then(whisper);
        transcribing[i] = p; S.sp[i] = { dur, t: '' }; p.then(t => { if (S.sp[i]) { S.sp[i].t = t; save(); } });
        vib(10); S.si = i + 1; save(); root.style.setProperty('--rp', 0);
        if (S.si >= 3) go('anal'); else vSpeak();
    }
    function typedNext() {
        const t = ($('o3-typed') || {}).value || ''; if (t.trim().split(/\s+/).length < 4) { toast('Write a few sentences 🙂'); return; }
        S.sp[S.si] = { dur: 0, t: t.trim().slice(0, 900), typed: 1 }; S.si++; save(); if (S.si >= 3) go('anal'); else vSpeak();
    }

    /* ---------- 7 · the AI examiner reads everything ---------- */
    const SAYING = ['Checking your grammar…', 'Reading your answers…', 'Listening to your speaking…', 'Comparing with IELTS band descriptors…', 'Working out your band…'];
    async function vAnal() {
        head(.95, 'Your result');
        stopVoice(); if (mic) { mic.getTracks().forEach(t => t.stop()); mic = null; }
        paint(`${orbHtml()}<h1 class="o3-h center">The examiner is reading your test</h1><p class="o3-p center o3-saying" id="o3-saying">${SAYING[0]}</p>`, 'anal');
        setOrb('think');
        let k = 0; const tick = setInterval(() => { const e = $('o3-saying'); if (!e) return clearInterval(tick); k = (k + 1) % SAYING.length; e.classList.remove('in'); void e.offsetWidth; e.textContent = SAYING[k]; e.classList.add('in'); }, 1800);
        const t0 = Date.now();
        await Promise.race([Promise.all(transcribing.map(p => p && p.catch(() => ''))), new Promise(r => setTimeout(r, 55000))]); /* both transcription tries (25 s each) fit inside this wait, so no spoken answer is scored as empty just for being slow */
        S.sp.forEach((x, i) => { if (x && !x.t && transcribing[i]) transcribing[i].then(t => { x.t = t; }); });
        let res = null;
        try { res = S.res || await analyse(); } catch (e) { console.warn('[level test]', e); }
        if (!res) { try { res = localScore(); } catch (e) { console.warn('[level test]', e); } }
        if (!res) { clearInterval(tick); toast('Something went wrong with the test. You can take it again from your Profile.'); return skip(); }
        await new Promise(r => setTimeout(r, Math.max(0, 3200 - (Date.now() - t0))));
        clearInterval(tick); S.res = res; save(); go('done');
    }
    function facts() {
        const G = S.g.map((gi, k) => { const q = GQ[gi]; return { level: q.l, question: q.q, options: q.o, chosen: S.ga[k] == null ? null : q.o[S.ga[k]], correct: q.o[q.a] }; });
        const p = RP[S.rp], R = { title: p.t, text: p.x, questions: p.q.map((q, k) => ({ question: q.q, options: q.o, chosen: S.ra[k] == null ? null : q.o[S.ra[k]], correct: q.o[q.a] })) };
        const Q = [S.sq.p1, S.sq.p2.topic + ' You should say: ' + S.sq.p2.points.join('; ') + '; ' + S.sq.p2.explain, S.sq.p3];
        const P = Q.map((q, i) => { const a = S.sp[i] || {}; const words = (a.t || '').split(/\s+/).filter(Boolean).length; return { part: i + 1, question: q, answer: a.t || '', seconds: a.dur || null, words, wpm: a.dur ? Math.round(words / a.dur * 60) : null, typed: !!a.typed, unheard: !words && !a.typed && a.dur > 0 }; });
        let L = null; if (!S.lskip && S.lp != null && LQ[S.lp]) { const lq = LQ[S.lp]; L = { title: lq.t, timesPlayed: S.lplays, questions: lq.q.map((q, k) => ({ question: q.q, options: q.o, chosen: S.la[k] == null ? null : q.o[S.la[k]], correct: q.o[q.a] })) }; }
        const wtxt = String(S.wt || '').trim(), W = { task: WQ[S.wp] || '', text: wtxt, words: wcount(wtxt), skipped: !wtxt };
        return { G, R, P, L, W };
    }
    async function analyse() {
        if (!aiOk()) return null;
        const f = facts();
        const sys = `You are a senior IELTS examiner and CEFR assessor. A new learner has just taken a short placement test: 8 grammar multiple-choice questions from A2 to C2 (each has its "level"), a short reading text with 3 questions, a short listening recording with 3 questions ("listening" is null if the device could not play audio: then do not score it), a short written answer of 60-100 words ("writing"; if "skipped" is true do not score it), and 3 IELTS speaking questions (Part 1, a 1-minute Part 2 talk, Part 3). Judge the writing with the IELTS writing criteria (task response, coherence and cohesion, lexical resource, grammatical range and accuracy); it is a short sample, but mark what it shows: a short text with C1-level control still deserves 7+; quote the learner's own words in the note. Speaking answers are speech-to-text transcripts (if "typed" is true the learner wrote instead of speaking). Calibrate exactly like a trained, certificated IELTS examiner: for each skill pick the band whose descriptor fits BEST. Do not drag marks towards the middle: a strong candidate must get 7, 7.5, 8 or higher, a weak one 4-5. Never inflate and never deflate; your bands must be within 0.5 of an official examiner's. Speaking key features: band 8 = fluent with rare hesitation, wide and precise vocabulary incl. idiomatic items, majority of sentences error-free; band 7 = speaks at length without effort, some less common vocabulary and collocation, a range of complex structures with frequent error-free sentences; band 6 = willing to speak at length but loses coherence at times, adequate vocabulary, mix of simple and complex forms with errors; band 5 = relies on repetition and simple connectives, limited vocabulary, frequent errors in complex structures; band 4 = noticeable pauses, basic vocabulary, mostly simple sentences. Writing uses the same logic (8: wide range, majority error-free; 7: clear progression, less common vocabulary, frequent error-free complex sentences; 6: adequate, mix of forms, some errors; 5: limited, frequent errors). Speaking matters most: use the IELTS speaking band descriptors (fluency and coherence, lexical resource, grammatical range and accuracy, pronunciation). Pronunciation can only be estimated from the transcript (recognisable words, garbled words) and speaking speed: if the transcript is clear and fluent, pronunciation is usually close to the fluency band. If an answer has "unheard": true the recording could not be transcribed: ignore that answer completely, it is NOT a weak answer. A very short or empty answer must lower the speaking band. The reading and listening items are only B1-B2 level and the grammar items go up to C2, so full marks there show AT LEAST that level and must never cap a higher speaking or writing band; mistakes on easy items do lower the receptive bands. Give each skill its own band from its own evidence. The overall band is a whole or half band from 1 to 9. Map to CEFR: below 4.0 A2 or lower, 4.0-5.0 B1, 5.5-6.5 B2, 7.0-8.0 C1, 8.5-9 C2. Write all feedback in simple, warm, specific English, quoting the learner's own words where useful. Reply with JSON only:
{"band": 6.5, "cefr": "B2", "grammar": {"band": 6.5, "note": "one sentence"}, "reading": {"band": 7, "note": "one sentence"}, "listening": {"band": 6.5, "note": "one sentence"}, "writing": {"band": 6, "note": "one sentence about the written answer"}, "speaking": {"band": 6, "fluency": 6, "vocabulary": 6, "grammar": 5.5, "pronunciation": 6, "note": "one sentence"}, "strengths": ["...", "..."], "improve": ["...", "...", "..."], "answers": [{"part": 1, "tip": "one concrete tip for this answer"}, {"part": 2, "tip": "..."}, {"part": 3, "tip": "..."}], "better": "one sentence from the learner's speaking, rewritten at a higher level", "plan": "one sentence: what to practise first in LunaRise", "summary": "two encouraging sentences"}`;
        const user = JSON.stringify({ goal: S.target, exam: S.exam, grammar: f.G, reading: f.R, listening: f.L, writing: f.W, speaking: f.P });
        /* two independent examiners at temperature 0; their bands are averaged, so one odd reading cannot move the result */
        const P = (await Promise.all([aiJson(sys + ' Examiner A.', user, { max: 1500, ms: 50000, temp: 0, json: 1 }), aiJson(sys + ' Examiner B: judge speaking first, then the other skills.', user, { max: 1500, ms: 50000, temp: 0, json: 1 })])).filter(x => x && typeof x.band === 'number');
        if (!P.length) return null;
        const j = P[0], num = (x) => { x = +x; return isFinite(x) ? Math.max(1, Math.min(9, x)) : null; };
        const avg = (get) => { const v = P.map(get).map(num).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
        const ir = (x) => { x += 1e-9; const fl = Math.floor(x), d = x - fl; return d < .25 ? fl : d < .75 ? fl + .5 : fl + 1; };   /* the official IELTS rounding */
        const hb = (x) => x == null ? null : Math.max(1, Math.min(9, ir(x)));
        const spk = j.speaking = j.speaking || {};
        ['fluency', 'vocabulary', 'grammar', 'pronunciation'].forEach(k => { const v = avg(x => (x.speaking || {})[k]); spk[k] = v == null ? undefined : hb(v); });
        const crit = ['fluency', 'vocabulary', 'grammar', 'pronunciation'].map(k => avg(x => (x.speaking || {})[k])).filter(x => x != null);
        const unheard = f.P.every(x => x.unheard);
        spk.band = crit.length === 4 ? hb(crit.reduce((a, b) => a + b, 0) / 4) : hb(avg(x => (x.speaking || {}).band));
        ['grammar', 'reading'].forEach(k => { j[k] = j[k] || {}; j[k].band = hb(avg(x => (x[k] || {}).band)); });
        ['listening', 'writing'].forEach(k => { const has = k === 'listening' ? !!f.L : !f.W.skipped; if (has) { j[k] = j[k] || {}; j[k].band = hb(avg(x => (x[k] || {}).band)); } else j[k] = null; });
        /* the overall band is worked out here, not guessed: speaking and writing carry most weight, the short receptive sections confirm */
        const parts = []; if (!unheard && spk.band) parts.push([spk.band, .4]); if (j.writing && j.writing.band) parts.push([j.writing.band, .25]); if (j.grammar.band) parts.push([j.grammar.band, .1]); if (j.reading.band) parts.push([j.reading.band, .125]); if (j.listening && j.listening.band) parts.push([j.listening.band, .125]);
        const ws = parts.reduce((a, x) => a + x[1], 0);
        j.band = ws ? hb(parts.reduce((a, x) => a + x[0] * x[1], 0) / ws) : hb(avg(x => x.band));
        if (!j.grammar.band) j.grammar.band = j.band; if (!j.reading.band) j.reading.band = j.band; if (!spk.band) spk.band = j.band;
        if (unheard) { spk.band = j.band; spk.note = 'Your recordings could not be checked (no connection), so speaking is not counted in this band. Try the speaking test again later.'; }
        j.cefr = cefrOf(j.band); j.ai = 1; j.passes = P.length; return j;
    }
    const cefrOf = (b) => b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : 'A2';
    /* without AI: an honest estimate from the right answers and how much was said */
    function localScore() {
        const f = facts(); const g = f.G.filter(x => x.chosen === x.correct).length, r = f.R.questions.filter(x => x.chosen === x.correct).length;
        const words = f.P.reduce((a, x) => a + x.words, 0), uniq = new Set(f.P.map(x => x.answer.toLowerCase()).join(' ').split(/\W+/).filter(Boolean)).size;
        const gn = f.G.length || 5, gb = [3, 3.5, 4, 4.5, 5.5, 6, 7, 8, 8.5][Math.round(g * 8 / gn)], rb = [3.5, 5, 6.5, 8][r];
        const lc = f.L ? f.L.questions.filter(x => x.chosen === x.correct).length : 0, lis = f.L ? { band: [3.5, 5, 6.5, 8][lc], note: lc + ' of 3 listening answers were right.' } : null;
        const ww = f.W.words, wu = new Set(f.W.text.toLowerCase().split(/\W+/).filter(Boolean)).size;
        let wb = ww < 30 ? 4 : ww < 50 ? 4.5 : ww < 70 ? 5.5 : ww < 90 ? 6 : 6.5; if (ww >= 50 && wu / ww > .6) wb += .5;
        const wri = f.W.skipped ? null : { band: wb, note: 'This is a rough estimate from the length and variety of your ' + ww + ' words. The AI examiner could not read it.' };
        let sb = words < 20 ? 3.5 : words < 60 ? 4.5 : words < 120 ? 5.5 : words < 200 ? 6 : 6.5; if (words > 60 && uniq / Math.max(1, words) > .55) sb += .5;
        /* the learner spoke but the recordings could not be written down (no internet, server busy): speaking is not counted, rather than scored as silence */
        const unheard = !words && (S.sp || []).some(x => x && x.dur > 0 && !x.typed);
        const parts = unheard ? [[gb, .15], [rb, .15]] : [[gb, .15], [rb, .15], [sb, .35]]; if (lis) parts.push([lis.band, .15]); if (wri) parts.push([wri.band, .2]); const wsum = parts.reduce((a, x) => a + x[1], 0), band = Math.round(parts.reduce((a, x) => a + x[0] * x[1], 0) / wsum * 2) / 2;
        return { band, cefr: cefrOf(band), listening: lis, writing: wri, grammar: { band: gb, note: g + ' of ' + gn + ' grammar answers were right.' }, reading: { band: rb, note: r + ' of 3 reading answers were right.' }, speaking: { band: unheard ? band : sb, note: words ? 'You spoke about ' + words + ' words in total.' : unheard ? 'Your recordings could not be checked (no connection), so speaking is not counted in this band. Try the speaking test again later.' : 'Your speaking could not be heard, so this part is a rough guess.' }, strengths: [], improve: ['Speak for longer: aim for 3–4 sentences in every answer.', 'Use linking words: because, however, for example.'], answers: [], summary: 'This is an estimate made on your device, because the AI examiner could not be reached. Take the test again later in Profile for a full AI result.', local: 1 };
    }

    /* ---------- 8 · the result ---------- */
    function vDone() {
        const R = S.res || localScore(); head(1, 'Your result');
        const bar = (lab, b) => `<div class="o3-sk"><span>${lab}</span><i style="--w:${(b / 9 * 100).toFixed(1)}%"></i><b>${b.toFixed(1)}</b></div>`;
        const sp = R.speaking || {};
        const sub = ['fluency', 'vocabulary', 'grammar', 'pronunciation'].filter(k => typeof sp[k] === 'number').map(k => `<span>${k[0].toUpperCase() + k.slice(1)} <b>${(+sp[k]).toFixed(1)}</b></span>`).join('');
        const li = (a) => (a || []).filter(Boolean).slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('');
        paint(`<div class="o3-score"><svg viewBox="0 0 120 120" class="o3-ring2" aria-hidden="true"><defs><linearGradient id="o3rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2cf"/><stop offset=".5" stop-color="#ffc56b"/><stop offset="1" stop-color="#ff7a8a"/></linearGradient></defs><circle cx="60" cy="60" r="52" class="k"/><circle cx="60" cy="60" r="52" class="a" pathLength="100" style="--p:${(R.band / 9 * 100).toFixed(1)}"/></svg>
                <div class="o3-band"><small>Estimated IELTS band</small><b id="o3-bandn">${reduce ? R.band.toFixed(1) : '0.0'}</b><span class="o3-cefr">CEFR ${esc(R.cefr)}</span></div></div>
            <p class="o3-p center o3-sum">${esc(R.summary || '')}</p>
            <div class="o3-skills">${bar('Grammar', R.grammar.band)}${bar('Reading', R.reading.band)}${R.listening && R.listening.band ? bar('Listening', R.listening.band) : ''}${R.writing && R.writing.band ? bar('Writing', R.writing.band) : ''}${bar('Speaking', R.speaking.band)}</div>
            ${R.writing && R.writing.note ? `<p class="o3-note"><i class="fa-solid fa-pen"></i>${esc(R.writing.note)}</p>` : ''}
            ${sub ? `<div class="o3-sub">${sub}</div>` : ''}
            ${R.strengths && R.strengths.length ? `<div class="o3-fb good"><h3>What you do well</h3><ul>${li(R.strengths)}</ul></div>` : ''}
            ${R.improve && R.improve.length ? `<div class="o3-fb"><h3>What to work on</h3><ul>${li(R.improve)}</ul></div>` : ''}
            ${R.better ? `<div class="o3-fb up"><h3>Say it at a higher level</h3><p>${esc(R.better)}</p></div>` : ''}
            ${R.plan ? `<p class="o3-note"><i class="fa-solid fa-route"></i>${esc(R.plan)}</p>` : ''}
            ${btn('finish', 'Start learning', 'pri wide')}`, 'done');
        if (!reduce) { const n = $('o3-bandn'), t0 = performance.now(), T = 1400; const step = (t) => { const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 3); if (n) n.textContent = (R.band * e).toFixed(1); if (k < 1) requestAnimationFrame(step); }; setTimeout(() => requestAnimationFrame(step), 350); }
        setTimeout(() => body.classList.add('lit'), 60);
    }
    function finish() {
        const R = S.res;
        try {
            const u = state.user; u.name = (S.first + ' ' + S.last).trim().slice(0, 40); u.first = S.first; u.last = S.last; u.registered = true; u.regAt = u.regAt || Date.now();
            u.target = S.target; u.exam = S.exam; setSex(u);
            if (R) { const cut = (a, n, m) => (Array.isArray(a) ? a : []).slice(0, n).map(x => String(x || '').slice(0, m)).filter(Boolean), sp = R.speaking || {};
                u.placement = { band: R.band, cefr: R.cefr, g: R.grammar.band, r: R.reading.band, l: (R.listening && R.listening.band) || 0, w: (R.writing && R.writing.band) || 0, s: R.speaking.band, ai: !!R.ai, at: Date.now(),
                    imp: cut(R.improve, 3, 160), str: cut(R.strengths, 2, 140), plan: String(R.plan || '').slice(0, 200),
                    sp: { f: +sp.fluency || 0, v: +sp.vocabulary || 0, g: +sp.grammar || 0, p: +sp.pronunciation || 0 } };
                try { document.dispatchEvent(new CustomEvent('lr-placement')); } catch (e) { } }
            pfSave(); updateHeaderUI();
        } catch (e) { console.warn('[welcome]', e); }
        try { sessionStorage.removeItem(SK); sessionStorage.setItem('lr_reg_asked', '1'); } catch (e) { }
        close(); try { triggerConfetti(); } catch (e) { } try { window.__sp && window.__sp.warp && window.__sp.warp(); } catch (e) { }
        try { navigateTo('dashboard'); } catch (e) { } try { pfLvl(); } catch (e) { }
        setTimeout(() => toast('Welcome, ' + S.first + '! 🎉'), 400);
    }
    function skip() {
        try { const u = state.user; u.name = (S.first + ' ' + S.last).trim().slice(0, 40); u.first = S.first; u.last = S.last; u.registered = true; u.regAt = u.regAt || Date.now(); u.target = S.target; u.exam = S.exam; setSex(u); pfSave(); updateHeaderUI(); } catch (e) { }
        try { sessionStorage.removeItem(SK); sessionStorage.setItem('lr_reg_asked', '1'); } catch (e) { }
        close(); toast('You can take the level test any time in Profile');
    }

    /* ---------- moving between steps ---------- */
    function go(st) { stopVoice(); lPlaying = false; clearInterval(prepTimer); clearInterval(recTimer); S.st = st; save(); show(); try { body.scrollTop = 0; } catch (e) { } }
    function show() {
        body.removeEventListener('keydown', accKey);
        ({ acc: vAcc, sex: () => { if (!S.first) return vAcc(); vSex(); }, goal: vGoal, intro: vIntro, gram: vGram, read: vRead, listen: vListen, write: vWrite, spk: vSpkIntro, speak: () => { if (!mic && !S.typed) return vSpkIntro(); vSpeak(); }, anal: vAnal, done: vDone })[S.st]();
    }
    function act(a, el) {
        switch (a) {
            case 'acc': return accNext();
            case 'google': return google();
            case 'restore': { if (window.LRACCT) return LRACCT.ui(); const f = document.getElementById('pf-import'); if (f) f.click(); return; }
            case 'exam': {
                if (S.exam === el.dataset.v) return; S.exam = el.dataset.v; S.target = S.exam === 'ielts' ? 'IELTS 7.0 Target' : 'CEFR B2 Upper-Intermediate'; save();
                el.parentNode.querySelectorAll('.o3-ex').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8);
                const ch = body.querySelector('.o3-chips'); if (ch) { ch.querySelectorAll('.o3-chip').forEach(b => b.remove()); ch.insertAdjacentHTML('beforeend', TGT[S.exam].map(([v, l]) => `<button type="button" role="radio" class="o3-chip${S.target === v ? ' on' : ''}" aria-checked="${S.target === v}" data-a="tgt" data-v="${v}">${l}</button>`).join('')); lensFor(ch); }
                return;
            }
            case 'tgt': { S.target = el.dataset.v; save(); el.parentNode.querySelectorAll('.o3-chip').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8); return; }
            case 'sex': {
                S.sex = el.dataset.v === 'm' ? 'm' : 'f'; save();
                el.parentNode.querySelectorAll('.o3-ex').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8);
                const n = body.querySelector('[data-a="sexok"]'); if (n) n.disabled = false; return;
            }
            case 'sexok': if (S.sex !== 'f' && S.sex !== 'm') { const er = $('o3-err'); if (er) er.textContent = 'Please choose one'; return; } try { setSex(state.user); pfSave(); } catch (e) { } return go('goal');
            case 'back': return go(S.st === 'sex' ? 'acc' : S.st === 'goal' ? 'sex' : 'goal');
            case 'goalok': return go('intro');
            case 'start': ac(); prepTest(); return go('gram');
            case 'skip': return skip();
            case 'pick': {
                S.ga[S.gi] = +el.dataset.i; save();
                el.parentNode.querySelectorAll('.o3-opt').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8);
                const n = body.querySelector('[data-a="gnext"]'); if (n) n.disabled = false; return;
            }
            case 'gnext': if (S.ga[S.gi] == null) return; if (S.gi < S.g.length - 1) { S.gi++; save(); return vGram(); } return go('read');
            case 'gback': if (S.gi > 0) { S.gi--; save(); vGram(); } return;
            case 'rpick': {
                S.ra[+el.dataset.k] = +el.dataset.i; save();
                el.parentNode.querySelectorAll('.o3-opt').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8);
                const n = body.querySelector('[data-a="rnext"]'); if (n) n.disabled = S.ra.filter(x => x != null).length < 3; return;
            }
            case 'rback': S.gi = 4; save(); return go('gram');
            case 'rnext': S.lskip = canListen() ? 0 : 1; save(); return go(S.lskip ? 'write' : 'listen');
            case 'lplay': {
                if (lPlaying || S.lplays >= 2) return; lPlaying = true; S.lplays++; save();
                const b = body.querySelector('[data-a="lplay"]'); if (b) { b.disabled = true; b.textContent = 'Playing…'; }
                ac(); say(LQ[S.lp].s, () => { lPlaying = false; const b2 = body.querySelector('[data-a="lplay"]'); if (b2) { b2.innerHTML = lblPlay(); b2.disabled = S.lplays >= 2; } }); return;
            }
            case 'lpick': {
                S.la[+el.dataset.k] = +el.dataset.i; save();
                el.parentNode.querySelectorAll('.o3-opt').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); lensFor(el.parentNode); vib(8);
                const n = body.querySelector('[data-a="lnext"]'); if (n) n.disabled = S.la.filter(x => x != null).length < 3; return;
            }
            case 'lback': return go('read');
            case 'lnext': return go('write');
            case 'wback': return go(S.lskip ? 'read' : 'listen');
            case 'wnext': if (wcount(S.wt) < 25) return; S.wskip = 0; save(); return go('spk');
            case 'wskip': S.wt = ''; S.wskip = 1; save(); return go('spk');
            case 'mic': ac(); return micStart();
            case 'typemode': S.typed = true; S.st = 'speak'; save(); return vSpeak();
            case 'rec': return rec ? recStop() : recStart();
            case 'replay': if (rec) return; ac(); return say(spText(S.si), () => { if (S.st === 'speak' && !S.typed) readyToRec(S.si); });
            case 'typednext': return typedNext();
            case 'finish': return finish();
        }
    }
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || !root.contains(b)) return; act(b.dataset.a, b); });

    /* ---------- opening and closing ---------- */
    /* opened by a signed-up learner (level test from Profile): one history step, so the phone's Back closes it */
    function isReg() { try { return typeof lrRegistered === 'function' ? lrRegistered() : !!(state.user && state.user.registered); } catch (e) { return false; } }
    function open() { if (root.classList.contains('hidden') && isReg()) { try { const st = history.state || {}; history.pushState(Object.assign({}, st, { ob: 1, i: (st.i || 0) + 1 }), ''); } catch (e) { } } root.classList.remove('hidden'); document.documentElement.classList.add('o3-open'); show(); }
    addEventListener('popstate', () => { if (!root.classList.contains('hidden') && isReg() && !(history.state && history.state.ob)) close(); });
    function close() { if (history.state && history.state.ob) { try { history.replaceState(Object.assign({}, history.state, { ob: 0 }), ''); } catch (e) { } } stopVoice(); if (rec) { try { rec.stop(); } catch (e) { } rec = null; } if (mic) { mic.getTracks().forEach(t => t.stop()); mic = null; } root.classList.add('hidden'); document.documentElement.classList.remove('o3-open'); }
    const registered = () => { try { return typeof lrRegistered === 'function' ? lrRegistered() : !!(state.user && state.user.registered); } catch (e) { return false; } };
    /* the header profile button: a registered learner goes to Profile; anyone else signs up */
    window.openProfileModal = function () { if (registered()) { try { navigateTo('profile'); } catch (e) { } return; } open(); };
    window.LRWelcome = { open, close, test() { S = Object.assign(S, { st: 'intro', g: null, gi: 0, ga: [], rp: null, ra: [], sq: null, sqAI: 0, si: 0, sp: [], res: null, lp: null, la: [], lplays: 0, lskip: 0, wp: null, wt: '', wskip: 0 }); const u = state.user || {}; if (!S.first) { const n = String(u.first ? u.first + ' ' + (u.last || '') : (u.name || '')).trim().split(/\s+/); S.first = n[0] || ''; S.last = n.slice(1).join(' '); }
        const tg = String(u.target || ''); if (TGT.ielts.some(x => x[0] === tg)) { S.exam = 'ielts'; S.target = tg; } else if (TGT.cefr.some(x => x[0] === tg)) { S.exam = 'cefr'; S.target = tg; } transcribing = []; qP = null; save(); open(); }, _S: () => S };
    /* Profile > Settings: the last level-test result and a button to take it (again) */
    function pfLvl() {
        const v = $('pf-lvl-v'), b = $('pf-lvl-b'); if (!v) return; const p = state.user && state.user.placement;
        if (p && p.band) { const d = new Date(p.at || Date.now()); v.textContent = 'IELTS ' + Number(p.band).toFixed(1) + ' (CEFR ' + (p.cefr || '') + '), ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); if (b) b.textContent = 'Take it again'; }
        else { v.textContent = 'Grammar, reading, listening, writing and speaking with an AI examiner, about 12 minutes'; if (b) b.textContent = 'Take the test'; }
    }
    if (typeof window.renderProfile === 'function') { const rp = window.renderProfile; window.renderProfile = function () { const r = rp.apply(this, arguments); try { pfLvl(); } catch (e) { } return r; }; }
    /* everyone who has not signed up yet sees it as soon as the site opens */
    function boot() { if (!registered()) open(); else if (!root.classList.contains('hidden')) close(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 30)); else setTimeout(boot, 30);
})();
