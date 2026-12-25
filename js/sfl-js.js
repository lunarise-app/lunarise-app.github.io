/* ===== Suflyor: a private speaking prompter =====
   You answer real IELTS / CEFR speaking questions out loud. When you freeze, Suflyor shows how to go on,
   and you can say the missing word in your own language: it gives you the English at once.
   Its help fades as you need it less. Every answer is written down word for word.
   It reuses the speaking studio's listening, voice and question banks (window.SPK). */
(function () {
    'use strict';
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const words = (t) => (String(t || '').trim().match(/[A-Za-zÀ-ɏ0-9']+/g) || []).length;
    const aiOk = () => { try { return typeof aiReady === 'function' && aiReady() && typeof lrAIFetch === 'function'; } catch (e) { return false; } };
    const auth = () => { try { return 'Bearer ' + (typeof aiKey === 'function' ? aiKey() : ''); } catch (e) { return ''; } };
    const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
    const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const toast = (t) => { try { if (typeof showToast === 'function') return showToast(t); } catch (e) { } try { alert(t); } catch (e) { } };
    const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const SPK = () => window.SPK || null;
    const STT = () => (window.SPK && window.SPK._STT) || null;

    /* ---------- the learner's own language ---------- */
    const FALL = [['uz', 'Uzbek', 'Oʻzbekcha', '🇺🇿'], ['ru', 'Russian', 'Русский', '🇷🇺'], ['tr', 'Turkish', 'Türkçe', '🇹🇷'], ['kk', 'Kazakh', 'Қазақ тілі', '🇰🇿'], ['ky', 'Kyrgyz', 'Кыргызча', '🇰🇬'], ['tg', 'Tajik', 'Тоҷикӣ', '🇹🇯'], ['ar', 'Arabic', 'العربية', '🇸🇦'], ['zh-CN', 'Chinese', '中文', '🇨🇳'], ['ja', 'Japanese', '日本語', '🇯🇵'], ['ko', 'Korean', '한국어', '🇰🇷'], ['hi', 'Hindi', 'हिन्दी', '🇮🇳'], ['es', 'Spanish', 'Español', '🇪🇸'], ['fr', 'French', 'Français', '🇫🇷'], ['de', 'German', 'Deutsch', '🇩🇪']].map(x => ({ c: x[0], n: x[1], nat: x[2], f: x[3] }));
    /* what Suflyor says to you when you get stuck, in your language */
    const T = {
        uz: { stuck: 'Qotib qoldingizmi? Shu so‘zni o‘zbekcha ayting — inglizchasini beraman.', listen: 'O‘zbekcha ayting, eshityapman…', nothing: 'Hech narsa eshitilmadi. Qayta urinib ko‘ring yoki inglizcha davom eting.', now: 'Endi buni inglizcha ayting', btn: 'O‘zbekcha ayting' },
        ru: { stuck: 'Застряли? Скажите это слово по-русски — я дам английский вариант.', listen: 'Говорите по-русски, я слушаю…', nothing: 'Ничего не слышно. Попробуйте ещё раз или продолжайте по-английски.', now: 'Теперь скажите это по-английски', btn: 'Сказать по-русски' },
        tr: { stuck: 'Takıldınız mı? O kelimeyi Türkçe söyleyin, İngilizcesini vereyim.', listen: 'Türkçe söyleyin, dinliyorum…', nothing: 'Hiçbir şey duyulmadı. Tekrar deneyin ya da İngilizce devam edin.', now: 'Şimdi bunu İngilizce söyleyin', btn: 'Türkçe söyle' },
        kk: { stuck: 'Тұрып қалдыңыз ба? Сол сөзді қазақша айтыңыз — ағылшыншасын беремін.', listen: 'Қазақша айтыңыз, тыңдап тұрмын…', nothing: 'Ештеңе естілмеді. Қайта көріңіз немесе ағылшынша жалғастырыңыз.', now: 'Енді мұны ағылшынша айтыңыз', btn: 'Қазақша айту' },
        ky: { stuck: 'Токтоп калдыңызбы? Ошол сөздү кыргызча айтыңыз — англисчесин берем.', listen: 'Кыргызча айтыңыз, угуп жатам…', nothing: 'Эч нерсе угулган жок. Кайра аракет кылыңыз же англисче улантыңыз.', now: 'Эми муну англисче айтыңыз', btn: 'Кыргызча айтуу' },
        tg: { stuck: 'Монда шудед? Он калимаро тоҷикӣ гӯед — англисиашро медиҳам.', listen: 'Тоҷикӣ гӯед, гӯш карда истодаам…', nothing: 'Чизе шунида нашуд. Боз кӯшиш кунед ё бо англисӣ идома диҳед.', now: 'Акнун инро бо англисӣ гӯед', btn: 'Тоҷикӣ гуфтан' },
        ar: { stuck: 'هل توقفت؟ قل الكلمة بالعربية وسأعطيك الإنجليزية.', listen: 'تكلّم بالعربية، أنا أستمع…', nothing: 'لم أسمع شيئًا. حاول مرة أخرى أو تابع بالإنجليزية.', now: 'الآن قلها بالإنجليزية', btn: 'قلها بالعربية' },
        'zh-CN': { stuck: '卡住了？用中文说出这个词，我来告诉你英文。', listen: '请用中文说，我在听…', nothing: '没有听到声音。请再试一次，或继续用英语说。', now: '现在用英语说一遍', btn: '用中文说' },
        ja: { stuck: '言葉に詰まりましたか？日本語で言ってみてください。英語を教えます。', listen: '日本語でどうぞ。聞いています…', nothing: '何も聞こえませんでした。もう一度試すか、英語で続けてください。', now: 'では英語で言ってみましょう', btn: '日本語で言う' },
        ko: { stuck: '막혔나요? 그 단어를 한국어로 말해 보세요. 영어로 알려 드릴게요.', listen: '한국어로 말하세요. 듣고 있어요…', nothing: '아무것도 들리지 않았어요. 다시 해 보거나 영어로 계속하세요.', now: '이제 영어로 말해 보세요', btn: '한국어로 말하기' },
        hi: { stuck: 'अटक गए? वह शब्द हिन्दी में बोलिए — मैं अंग्रेज़ी बता दूँगा।', listen: 'हिन्दी में बोलिए, मैं सुन रहा हूँ…', nothing: 'कुछ सुनाई नहीं दिया। फिर से कोशिश करें या अंग्रेज़ी में जारी रखें।', now: 'अब इसे अंग्रेज़ी में बोलिए', btn: 'हिन्दी में बोलें' },
        es: { stuck: '¿Te has bloqueado? Di la palabra en español y te doy el inglés.', listen: 'Habla en español, te escucho…', nothing: 'No oí nada. Inténtalo de nuevo o sigue en inglés.', now: 'Ahora dilo en inglés', btn: 'Decirlo en español' },
        fr: { stuck: 'Bloqué ? Dites le mot en français, je vous donne l’anglais.', listen: 'Parlez en français, j’écoute…', nothing: 'Je n’ai rien entendu. Réessayez ou continuez en anglais.', now: 'Maintenant, dites-le en anglais', btn: 'Le dire en français' },
        de: { stuck: 'Hängst du fest? Sag das Wort auf Deutsch – ich gebe dir das Englische.', listen: 'Sprich Deutsch, ich höre zu…', nothing: 'Ich habe nichts gehört. Versuch es noch einmal oder sprich auf Englisch weiter.', now: 'Sag es jetzt auf Englisch', btn: 'Auf Deutsch sagen' }
    };
    /* the transcriber's language codes (Kyrgyz is recognised without a code) */
    const WCODE = { 'zh-CN': 'zh', ky: '' };
    function langs() { try { const l = window.LRLP && LRLP.std && LRLP.std(); if (l && l.length) return l.filter(x => T[x.c]); } catch (e) { } return FALL; }
    function lang() {
        let c = SET.lang;
        if (!T[c]) { try { c = window.LRLP && LRLP.main && LRLP.main(); } catch (e) { c = ''; } }
        if (!T[c]) { const n = String(navigator.language || '').toLowerCase(); c = Object.keys(T).find(k => n.indexOf(k.toLowerCase().slice(0, 2)) === 0) || 'uz'; }
        return c;
    }
    const L = () => langs().find(x => x.c === lang()) || FALL[0];
    /* the app speaks English: Suflyor's own words are English, naming the learner's language it listens for */
    const tx = (k) => { const n = (L() || FALL[0]).n || 'your language'; return ({ stuck: 'Stuck? Say the word in ' + n + ' and I will give you the English.', listen: 'Say it in ' + n + ', I am listening…', nothing: 'Nothing was heard. Try again or carry on in English.', now: 'Now say it in English', btn: 'Say it in ' + n })[k]; };

    /* ---------- settings and saved progress ---------- */
    const SET = Object.assign({ voice: true, auto: true, exam: 'ielts', part: 1, lang: '' }, lsGet('lr_sfl_set', {}));
    const saveSet = () => lsSet('lr_sfl_set', SET);
    const hist = () => lsGet('lr_sfl_hist', []);
    const bank = () => lsGet('lr_sfl_phr', []);
    function addPhrase(p) {
        const b = bank().filter(x => (x.en || '').toLowerCase() !== (p.en || '').toLowerCase());
        b.unshift({ n: p.n, en: p.en, l: p.l, t: Date.now() }); lsSet('lr_sfl_phr', b.slice(0, 150));
    }

    /* ---------- state ---------- */
    const S = { open: false, view: 'home', tok: 0, items: [], test: null, i: 0, ans: [], pend: [], st: 'idle', paused: false, cur: null, freeze: null, hintP: null, nat: null, lv: 0, resc: 0, raf: 0, watch: 0, clockT: 0 };

    /* ---------- AI helpers ---------- */
    async function aiJSON(sys, user, ms, maxTok) {
        if (!aiOk()) return null;
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 5000);
        try {
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', hi: true, signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: auth() }, body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .45, max_tokens: maxTok || 220, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
            if (!r.ok) return null; const j = await r.json(); return JSON.parse(j.choices[0].message.content);
        } catch (e) { return null; } finally { clearTimeout(to); }
    }
    const tail = (t, n) => { const w = String(t || '').trim().split(/\s+/); return w.slice(-n).join(' '); };
    const qText = (it) => it.card ? it.card.t + ' (You should say: ' + it.card.b.join('; ') + '; and explain ' + it.card.x + ')' : it.view && it.view.pic ? it.view.pic.t + ' ' + it.view.pic.q.join(' ') : it.view && it.view.arg ? 'Give a balanced argument for and against: "' + it.view.arg.s + '"' : it.q;
    const OPEN = ['Well, I would say that…', 'To be honest, I think…', 'That is an interesting question. In my opinion…'];
    const GOON = ['The main reason is that…', 'For example,…', 'What I mean is that…', 'On top of that,…', 'Another thing is that…', 'Because of this,…'];
    function offline(said) { const L0 = said ? GOON.slice().sort(() => Math.random() - .5).slice(0, 3) : OPEN; return { next: L0, word: '' }; }
    async function hints(it, said) {
        const sys = 'You are Suflyor, a live speaking prompter for an English learner practising the ' + (S.exam === 'ielts' ? 'IELTS' : 'CEFR multilevel') + ' speaking test. The learner has paused and needs a way to go on. Reply ONLY with JSON {"next":[string,string,string],"word":string}. Each "next" item continues their LAST sentence naturally (or opens the answer well if they have said nothing yet): 3 to 9 words, B1-B2 level, first person, fits the topic, ends with "…" when the idea goes on. Make the three items different (a reason, an example, a new point). "word" is one useful English word or collocation for this answer. No quotes, no explanations.';
        const usr = 'Question: ' + qText(it) + '\nWhat they have said so far: ' + (said ? '"' + tail(said, 70) + '"' : '(nothing yet)');
        const o = await aiJSON(sys, usr, 4500, 160);
        const nx = o && Array.isArray(o.next) ? o.next.map(x => String(x || '').trim()).filter(x => x && x.length < 90).slice(0, 3) : [];
        return nx.length ? { next: nx, word: String(o.word || '').trim().slice(0, 40) } : offline(said);
    }
    async function translate(it, said, heard) {
        const l = L();
        const sys = `You help an English learner who got stuck while answering a speaking question in English. They said a word or an idea in ${l.n}. Reply ONLY with JSON {"heard":string,"en":string,"alt":string,"word":string}. "heard": what they said, cleaned, in ${l.n}. "en": ONLY what they said, in natural English, shaped so it follows on from their last English words; do not add any idea they did not say; keep names of dishes, places, festivals and people as they are (for example "sumalak, which is made from wheat"); max 12 words. "alt": a simpler way to say the same thing, max 8 words. "word": the key English word. If they actually spoke English, correct it. If it is empty noise, return empty strings.`;
        const usr = 'Question: ' + qText(it) + '\nSaid so far in English: ' + (said ? '"' + tail(said, 50) + '"' : '(nothing yet)') + '\nThey said in ' + l.n + ': "' + heard + '"';
        return aiJSON(sys, usr, 7000, 160);
    }

    /* ---------- the overlay ---------- */
    const ICON = {
        x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>',
        pause: '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>',
        next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
        spk: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/></svg>'
    };
    function overlay() {
        let v = $('sfl'); if (v) return v;
        injectCss();
        v = D.createElement('div'); v.id = 'sfl'; v.className = 'sfl'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Suflyor speaking prompter');
        v.innerHTML = `<div class="sfl-bg" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i></div>
            <header class="sfl-top"><button class="sfl-ib" data-a="close" aria-label="Close">${ICON.x}</button><div class="sfl-ttl"><b>Suflyor</b><small id="sfl-sub">Your speaking prompter</small></div><span class="sfl-clock" id="sfl-clock"></span></header>
            <div class="sfl-body" id="sfl-body"></div>`;
        D.body.appendChild(v);
        v.addEventListener('click', onClick);
        return v;
    }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
        if (a === 'close') return askClose();
        if (a === 'start') return begin(b.dataset.src === 'test');
        if (a === 'exam') { SET.exam = b.dataset.v; saveSet(); return home(); }
        if (a === 'part') { SET.part = +b.dataset.v; saveSet(); return home(); }
        if (a === 'src') { S.useTest = b.dataset.v === 'test'; return home(); }
        if (a === 'lang') { SET.lang = b.dataset.v; saveSet(); try { window.LRLP && LRLP.set && LRLP.set(b.dataset.v); } catch (e) { } return home(); }
        if (a === 'tog') { SET[b.dataset.v] = !SET[b.dataset.v]; saveSet(); return home(); }
        if (a === 'say') return sayEn(b.dataset.t);
        if (a === 'save') return saveWord(b.dataset.t, b);
        if (a === 'native') return S.nat ? nativeStop() : nativeStart(false);
        if (a === 'mic') return togglePause();
        if (a === 'next') return nextQ();
        if (a === 'reveal') return reveal(3);
        if (a === 'again') return begin(S.lastSrc === 'test');
        if (a === 'home') return home();
        if (a === 'leave') { sheet(); return close(); }
        if (a === 'stay') { sheet(); if (S.paused && S.pauseBy === 'sheet') togglePause(); return; }
        if (a === 'end') { sheet(); return summary(); }
    }
    function sheet(html) {
        let s = $('sfl-sheet');
        if (!html) { if (s) s.remove(); return; }
        if (!s) { s = D.createElement('div'); s.id = 'sfl-sheet'; s.className = 'sfl-sheet'; $('sfl').appendChild(s); }
        s.innerHTML = `<div class="sfl-shbox">${html}</div>`;
    }

    /* ---------- open / close (the phone's back button closes it) ---------- */
    function open(o) {
        o = o || {};
        try { if (SPK() && SPK().isOpen && SPK().isOpen()) SPK()._stop(); } catch (e) { }
        const v = overlay(); v.classList.add('open'); D.body.classList.add('sfl-lock'); S.open = true;
        S.test = o.items && o.items.length ? { exam: o.exam === 'cefr' ? 'cefr' : 'ielts', items: o.items.slice(0, 10) } : null;
        S.useTest = !!S.test; if (S.test) SET.exam = S.test.exam;
        try { if (!(history.state && history.state.sfl)) history.pushState({ sfl: 1 }, ''); } catch (e) { }
        home();
    }
    function stopAll() {
        S.tok++; clearInterval(S.watch); clearInterval(S.clockT); cancelAnimationFrame(S.raf); S.raf = 0;
        const st = STT(); if (st) { try { st.stop(); } catch (e) { } }
        try { SPK() && SPK().hush(); } catch (e) { }
        natKill(); S.freeze = null; S.hintP = null; S.paused = false;
    }
    function close(fromPop) {
        if (!S.open) return;
        stopAll(); S.open = false; sheet(); wake(false);
        const v = $('sfl'); if (v) v.classList.remove('open'); D.body.classList.remove('sfl-lock');
        try { if (fromPop !== true && history.state && history.state.sfl) { S.skipPop = true; history.back(); } } catch (e) { }
        try { if (typeof cert !== 'undefined' && !cert.exam && typeof renderCert === 'function' && $('cert-root')) renderCert(); } catch (e) { }
    }
    function askClose() {
        if (S.view === 'run' && S.ans.filter(a => a.t || a.pending).length >= 1) {
            if (!S.paused) { togglePause(); S.pauseBy = 'sheet'; }
            return sheet(`<h3>Finish the session?</h3><p>You can see your summary now, with every answer written down word for word.</p><button class="sfl-btn p" data-a="end">See my summary</button><button class="sfl-btn" data-a="stay">Keep practising</button><button class="sfl-btn ghost" data-a="leave">Leave</button>`);
        }
        close();
    }
    window.addEventListener('popstate', () => {
        if (S.skipPop) { S.skipPop = false; return; }
        if (S.open && !(history.state && history.state.sfl)) close(true);
    });
    /* on a computer: Space pauses, Enter goes to the next question, L asks in your language, Esc closes */
    D.addEventListener('keydown', (e) => {
        if (!S.open || e.ctrlKey || e.metaKey || e.altKey) return;
        const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
        if (typing) return;
        if (e.key === 'Escape') { e.preventDefault(); if ($('sfl-sheet')) { sheet(); if (S.paused && S.pauseBy === 'sheet') togglePause(); } else askClose(); return; }
        if (S.view !== 'run' || $('sfl-sheet')) return;
        if (e.key === ' ' && !(tg && tg.tagName === 'BUTTON')) { e.preventDefault(); togglePause(); }
        else if (e.key === 'Enter' && !(tg && tg.tagName === 'BUTTON')) { e.preventDefault(); nextQ(); }
        else if ((e.key === 'l' || e.key === 'L') && aiOk()) { e.preventDefault(); S.nat ? nativeStop() : nativeStart(false); }
    });
    D.addEventListener('visibilitychange', () => { if (D.hidden && S.open && S.view === 'run' && !S.paused && S.st !== 'think') { togglePause(); S.pauseBy = 'hidden'; } });
    let WL = null;
    async function wake(on) { try { if (on && 'wakeLock' in navigator) { const w = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (WL === w) WL = null; }); if (!S.open) { w.release(); return; } WL = w; } else if (!on && WL) { WL.release(); WL = null; } } catch (e) { } }
    D.addEventListener('visibilitychange', () => { if (!D.hidden && S.open && S.view === 'run' && WL === null) wake(true); });

    /* ---------- launcher ---------- */
    function home() {
        stopAll(); S.view = 'home'; sheet(); $('sfl').dataset.v = 'home'; $('sfl-clock').textContent = ''; $('sfl-sub').textContent = 'Your speaking prompter';
        const l = L(), h = hist(), b = bank(), ielts = SET.exam === 'ielts', m = STT() ? STT().mode() : 'type';
        const parts = ielts ? [[1, 'Part 1', 'About you'], [2, 'Part 2', 'Cue card'], [3, 'Part 3', 'Discussion'], [0, 'Mixed', 'All parts']] : [[1, 'Part 1', 'About you · pictures'], [2, 'Part 2', 'One picture'], [3, 'Part 3', 'For and against'], [0, 'Mixed', 'All parts']];
        const last = h[h.length - 1];
        $('sfl-body').innerHTML = `<div class="sfl-home">
            <section class="sfl-hero"><div class="sfl-horb" aria-hidden="true"><i></i><i></i><i></i></div>
                <p class="sfl-k">Live speaking prompter</p><h2>Never freeze again</h2>
                <p>Answer real ${ielts ? 'IELTS' : 'CEFR multilevel'} questions out loud. When you get stuck, Suflyor shows you how to go on. Forgot a word? <b>Say it in ${esc(l.nat)}</b> and get the English at once. The help fades as you grow.</p></section>
            ${S.test ? `<div class="sfl-src"><button class="${S.useTest ? 'on' : ''}" data-a="src" data-v="test"><b>Questions from your test</b><small>${S.test.items.length} questions you just answered</small></button><button class="${S.useTest ? '' : 'on'}" data-a="src" data-v="new"><b>New questions</b><small>Choose a part below</small></button></div>` : ''}
            <div class="sfl-card${S.useTest ? ' dim' : ''}">
                <div class="sfl-row"><span>Exam</span><div class="sfl-seg"><button class="${ielts ? 'on' : ''}" data-a="exam" data-v="ielts">IELTS</button><button class="${ielts ? '' : 'on'}" data-a="exam" data-v="cefr">CEFR</button></div></div>
                <div class="sfl-parts" role="radiogroup" aria-label="Part">${parts.map(p => `<button role="radio" aria-checked="${SET.part === p[0]}" class="${SET.part === p[0] ? 'on' : ''}" data-a="part" data-v="${p[0]}"><b>${p[1]}</b><small>${p[2]}</small></button>`).join('')}</div>
            </div>
            <div class="sfl-card">
                <div class="sfl-row col"><span>When I get stuck, I say it in</span><div class="sfl-langs">${langs().map(x => `<button class="${x.c === l.c ? 'on' : ''}" data-a="lang" data-v="${esc(x.c)}" aria-pressed="${x.c === l.c}"><em>${x.f}</em>${esc(x.nat)}</button>`).join('')}</div></div>
                <div class="sfl-row"><span>Read the questions aloud</span><button class="sfl-tg${SET.voice ? ' on' : ''}" data-a="tog" data-v="voice" role="switch" aria-checked="${SET.voice}"><i></i></button></div>
                <div class="sfl-row"><span>Ask in ${esc(l.nat)} by itself when I freeze</span><button class="sfl-tg${SET.auto ? ' on' : ''}" data-a="tog" data-v="auto" role="switch" aria-checked="${SET.auto}"><i></i></button></div>
            </div>
            ${b.length ? `<div class="sfl-card"><div class="sfl-row col"><span>Your phrase bank · ${b.length}</span><div class="sfl-bank">${b.slice(0, 6).map(x => `<button data-a="say" data-t="${esc(x.en)}"><b>${esc(x.en)}</b><small>${esc(x.n)}</small></button>`).join('')}</div></div></div>` : ''}
            <button class="sfl-go" data-a="start" data-src="${S.useTest ? 'test' : 'new'}"><span>${ICON.mic}</span>Start with Suflyor</button>
            <p class="sfl-note">${last ? `Last time: <b>${last.n}</b> answers, <b>${last.fr}</b> freezes, <b>${last.res}</b> rescued.` : 'Your words are written down exactly as you say them, ums and all, so you can see how you really speak.'}${m === 'type' ? '<br><b>Voice input is not available in this browser. Please open the site in Chrome.</b>' : !aiOk() ? '<br>Connect to the internet for smart hints and translation.' : ''}</p>
        </div>`;
        $('sfl-body').scrollTop = 0;
    }

    /* ---------- a session ---------- */
    function pickItems() {
        const sp = SPK(); if (!sp || !sp.questions) return [];
        if (S.useTest && S.test) { S.exam = S.test.exam; return S.test.items.map(x => Object.assign({ t: x.card ? 120 : x.part === 3 ? 60 : 40 }, x)); }
        S.exam = SET.exam; const ielts = S.exam === 'ielts', p = SET.part;
        let Q = sp.questions(S.exam, p);
        if (!p) {
            if (ielts) { const p1 = Q.filter(x => x.part === 1).slice(0, 4), p2 = Q.filter(x => x.card).slice(0, 1), p3 = Q.filter(x => x.part === 3).slice(0, 2); Q = p1.concat(p2, p3); }
            else { const a = Q.filter(x => x.sec === '1.1'), b = Q.filter(x => x.sec === '1.2').slice(0, 1); Q = a.concat(b, Q.filter(x => x.part === 2), Q.filter(x => x.part === 3)); }
        }
        return Q.slice(0, ielts && p === 1 ? 6 : 8);
    }
    async function begin(fromTest) {
        const st = STT(); if (!st || !SPK()) return toast('Please wait a moment and try again.');
        if (st.mode() === 'type') return toast('Voice input is not available in this browser. Please open the site in Chrome.');
        try { SPK()._TTS.unlock(); } catch (e) { }
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try { const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); ms.getTracks().forEach(t => t.stop()); }
            catch (e) { if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) return sheet(`<h3>The microphone is blocked</h3><p>Tap the lock icon next to the website address, allow <b>Microphone</b>, then try again.</p><button class="sfl-btn p" data-a="stay">OK</button>`); }
        }
        if (!S.open) return;
        S.lastSrc = fromTest ? 'test' : 'new'; S.useTest = !!fromTest && !!S.test;
        S.items = pickItems(); if (!S.items.length) return toast('No questions found. Please try another part.');
        Object.assign(S, { view: 'run', i: 0, ans: [], pend: [], resc: 0, t0: Date.now(), natMs: 0, paused: false });
        runView(); wake(true); loop(); clock(); ask();
    }
    function clock() { clearInterval(S.clockT); S.clockT = setInterval(() => { const c = $('sfl-clock'); if (c && S.view === 'run' && !S.paused) c.textContent = mmss((Date.now() - S.t0) / 1000); }, 500); }
    function runView() {
        $('sfl').dataset.v = 'run'; $('sfl-sub').textContent = (S.exam === 'ielts' ? 'IELTS' : 'CEFR') + ' · practice with help';
        const l = L();
        $('sfl-body').innerHTML = `<div class="sfl-run">
            <div class="sfl-dots" id="sfl-dots" aria-hidden="true">${S.items.map(() => '<i></i>').join('')}</div>
            <section class="sfl-q" id="sfl-q"></section>
            <div class="sfl-stage"><div class="sfl-orb${window.CBall ? ' cb' : ''}" id="sfl-orb" data-s="idle" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><span class="core"></span><canvas class="sfl-ball" id="sfl-ball"></canvas></div><canvas class="sfl-wave" id="sfl-wave" aria-hidden="true"></canvas><p class="sfl-state" id="sfl-state" aria-live="polite"></p></div>
            <div class="sfl-cap" id="sfl-cap" aria-live="polite"><p class="sfl-you" id="sfl-you"></p></div>
            <section class="sfl-help" id="sfl-help" hidden aria-live="polite"></section>
            <nav class="sfl-bar">
                <button class="sfl-nat" data-a="native" id="sfl-natb" ${aiOk() ? '' : 'disabled'} aria-label="${esc(tx('btn'))}"><em>${l.f}</em><span>${esc(l.nat)}</span></button>
                <button class="sfl-mic" data-a="mic" id="sfl-mic" aria-label="Pause">${ICON.mic}</button>
                <button class="sfl-next" data-a="next" aria-label="Next question"><span>Next</span>${ICON.next}</button>
            </nav>
        </div>`;
    }
    function setState(s, label) {
        S.st = s; const o = $('sfl-orb'); if (o) o.dataset.s = s; const v = $('sfl'); if (v) v.dataset.s = s;
        const p = $('sfl-state'); if (p) p.textContent = label != null ? label : ({ ex: 'Listen to the question', lis: 'Your turn — speak in English', you: '', help: '', native: tx('listen'), think: 'One moment…', off: 'Paused — tap the microphone to go on' }[s] || '');
    }
    function paintQ(it) {
        const q = $('sfl-q'); if (!q) return; const sp = SPK();
        const media = (it.card || it.view) && sp && sp.media ? sp.media(it) : '';
        q.innerHTML = `<p class="sfl-lead">Question ${S.i + 1} of ${S.items.length} · Part ${esc(it.sec || it.part)}</p>${media ? `<div class="sfl-media">${media}</div>` : `<h3>${esc(it.q)}</h3>`}`;
        q.classList.remove('in'); void q.offsetWidth; q.classList.add('in');
        const d = $('sfl-dots'); if (d) [...d.children].forEach((x, i) => { x.className = i < S.i ? 'ok' : i === S.i ? 'on' : ''; });
        $('sfl-you').innerHTML = ''; hideHelp(true);
    }
    const sayLine = (it) => it.card ? it.card.t : it.view && it.view.pic ? it.view.pic.t + ' ' + it.view.pic.q.join(' ') : it.view && it.view.arg ? 'Give a balanced argument on this statement. ' + it.view.arg.s : it.q;
    async function ask() {
        const tok = ++S.tok, it = S.items[S.i]; if (!it) return summary();
        paintQ(it); S.paused = false; paintMic();
        if (SET.voice) { setState('ex'); await SPK().speak(sayLine(it)); if (tok !== S.tok || !S.open) return; }
        listen(tok, it);
    }
    function listen(tok, it) {
        const st = STT(); if (!st) return;
        const A = S.cur = { q: it.q, it, part: it.part, sec: it.sec, t: '', freezes: 0, rescued: 0, natives: [], t0: Date.now(), natMs: 0, dur: 0 };
        S.lastVoice = Date.now(); S.spoke = false; S.freeze = null; S.hintP = null; S.said = ''; S.lenSeen = 0;
        setState('lis');
        const long = !!it.card || (it.t || 0) >= 100;
        st.start({
            sil: 14000, max: long ? 180 : 100, idle: 45000, quiet: 9e9,
            onText: (t, intr) => { if (tok !== S.tok) return; S.said = t; caption(t, intr); if (t.length > S.lenSeen) { S.lenSeen = t.length; voice(true); } },
            onLevel: (l) => { if (tok !== S.tok) return; S.lv = Math.max(S.lv, l); voice(st.m === 'rec'); },
            onMode: (m, why) => {
                if (tok !== S.tok) return; clearInterval(S.watch);
                if (why === 'blocked') return sheet(`<h3>The microphone is blocked</h3><p>Tap the lock icon next to the website address, allow <b>Microphone</b>, then start again.</p><button class="sfl-btn p" data-a="leave">Close</button>`);
                if (m === 'type') return sheet(`<h3>Voice input stopped</h3><p>Please open the site in Chrome to practise with Suflyor.</p><button class="sfl-btn p" data-a="leave">Close</button>`);
                listen(tok, it);
            },
            onDone: (t, meta) => { if (tok !== S.tok) return; done(A, t, meta || {}); }
        });
        clearInterval(S.watch); S.watch = setInterval(() => tick(tok), 200);
    }
    /* the learner is speaking again */
    function voice(real) {
        const now = Date.now(); S.lastVoice = now;
        if (!real) return;
        if (!S.spoke) S.spoke = true;
        if (S.st !== 'native' && S.st !== 'think') setState('you');
        S.lv = Math.max(S.lv, .35);
        const f = S.freeze;
        if (f && !f.ok && now - f.t > 400) { f.ok = true; if (now - f.t < 15000) { S.cur.rescued++; S.resc++; } setTimeout(() => { if (S.freeze === f) { S.freeze = null; S.hintP = null; hideHelp(); } }, f.tr ? 4000 : 900); }
        else if (!f) S.hintP = null;
    }
    function tick(tok) {
        if (tok !== S.tok || S.paused || S.nat || S.st === 'ex') return;
        const now = Date.now(), sil = now - S.lastVoice;
        if (S.st === 'you' && sil > 900) setState('lis');
        if (!S.freeze) {
            if (S.spoke) { if (sil > 1100 && !S.hintP) S.hintP = hints(S.cur.it, S.said); if (sil > 2400) startFreeze(); }
            else { if (sil > 2600 && !S.hintP) S.hintP = hints(S.cur.it, ''); if (sil > 5000) startFreeze(); }
            return;
        }
        const f = S.freeze; if (f.ok) return;
        const ft = now - f.t;
        if (ft > 4000 && f.lvl < 3 && !f.more) { f.more = true; reveal(Math.min(3, f.lvl + 1)); }
        if (ft > 3800 && SET.auto && aiOk() && !f.natTried) { f.natTried = true; nativeStart(true); }
    }
    const helpLvl = () => S.resc < 3 ? 3 : S.resc < 6 ? 2 : 1;
    function startFreeze() {
        const f = S.freeze = { t: Date.now(), ok: false, lvl: helpLvl(), h: null };
        S.cur.freezes++; vib(12); setState('help', 'Stuck? Here is a way to go on');
        renderHelp();
        (S.hintP || (S.hintP = hints(S.cur.it, S.said))).then(h => { if (S.freeze !== f) return; f.h = h; renderHelp(); });
    }
    function reveal(lvl) { const f = S.freeze; if (!f) return; f.lvl = Math.max(f.lvl, lvl); renderHelp(); }
    /* the help card: phrases (fading with progress), your language, and any translation */
    function renderHelp() {
        const f = S.freeze, box = $('sfl-help'); if (!box || !f) return;
        const l = L(), h = f.h;
        const cut = (t) => { const w = t.replace(/…$/, '').split(/\s+/); return w.slice(0, Math.min(3, Math.max(1, w.length - 1))).join(' ') + ' …'; };
        let ph = '';
        if (!h) ph = '<div class="sfl-ph load"><i></i><i></i><i></i></div>';
        else if (f.lvl >= 3) ph = `<div class="sfl-ph">${h.next.map(t => `<button data-a="say" data-t="${esc(t.replace(/…$/, ''))}"><span>→</span>${esc(t)}</button>`).join('')}</div>`;
        else if (f.lvl === 2) ph = `<div class="sfl-ph">${h.next.slice(0, 2).map(t => `<button data-a="reveal"><span>→</span>${esc(cut(t))}</button>`).join('')}</div>`;
        else ph = `<div class="sfl-ph">${h.word ? `<button class="kw" data-a="reveal">💡 ${esc(h.word)}</button>` : ''}<button class="kw" data-a="reveal">Show a phrase</button></div>`;
        const tr = f.tr ? `<div class="sfl-tr"><p class="n"><em>${l.f}</em>${esc(f.tr.heard)}</p><button class="sfl-en" data-a="say" data-t="${esc(f.tr.en)}"><span>${ICON.spk}</span><b>${esc(f.tr.en)}</b></button>${f.tr.alt && f.tr.alt.toLowerCase() !== f.tr.en.toLowerCase() ? `<p class="alt">or simpler: <b>${esc(f.tr.alt)}</b></p>` : ''}<p class="now">${esc(tx('now'))} 👆</p>${f.tr.word ? `<div class="sfl-trs">${saveBtn(f.tr.word)}</div>` : ''}</div>` : '';
        const nat = aiOk() && !f.tr ? `<button class="sfl-ask" data-a="native"><em>${l.f}</em><span>${esc(tx('stuck'))}</span></button>` : '';
        box.innerHTML = `${tr}${f.tr ? '' : ph}${nat}${f.lvl < 3 && !f.tr ? '<p class="sfl-lvl">Less help now — you are getting stronger. Tap to see more.</p>' : ''}`;
        box.hidden = false; box.classList.remove('out');
        box.dir = 'auto';
    }
    function hideHelp(now) { const b = $('sfl-help'); if (!b) return; if (now) { b.hidden = true; b.innerHTML = ''; return; } b.classList.add('out'); setTimeout(() => { if (!S.freeze && b.classList.contains('out')) { b.hidden = true; b.innerHTML = ''; b.classList.remove('out'); } }, 320); }
    const FILL = /\b(u+m+|u+h+|e+r+m*|hmm+|a+h+|mm+)\b/gi;
    function markFill(t) { return esc(t).replace(FILL, '<mark>$&</mark>').replace(/\b(\w+)(,? \1\b)+/gi, '<mark class="rp">$&</mark>'); }
    function caption(t, intr) {
        const y = $('sfl-you'); if (!y) return;
        const full = String(t || ''), fin = intr && full.endsWith(intr) ? full.slice(0, full.length - intr.length) : full;
        const cutAt = Math.max(0, fin.length - 240), shown = (cutAt ? '…' : '') + fin.slice(cutAt);
        y.innerHTML = markFill(shown) + (intr ? `<span class="i">${esc(intr)}</span>` : '');
    }
    /* hear the English phrase; the microphone rests while it plays */
    async function sayEn(t) {
        if (!t) return; const st = STT(), run = S.view === 'run' && st && st.active && !S.paused;
        if (run) st.pause();
        try { await SPK().speak(t); } catch (e) { }
        if (run && S.open && !S.paused && st.active) { st.resume(); S.lastVoice = Date.now(); }
    }

    /* ---------- say it in your own language ---------- */
    async function nativeStart(auto) {
        if (S.nat || S.view !== 'run' || !aiOk() || S.paused) return;
        const st = STT(); if (!st || !st.active) return;
        const tok = S.tok, it = S.cur.it, said = S.said;
        if (!S.freeze) { S.freeze = { t: Date.now(), ok: false, lvl: helpLvl(), h: null, natTried: true }; S.cur.freezes++; }
        const f = S.freeze; f.natTried = true;
        const N = S.nat = { t0: Date.now(), auto, heard: false, speech: 0 };
        st.pause(); try { SPK().hush(); } catch (e) { }
        setState('native'); vib([10, 40, 10]);
        const nb = $('sfl-natb'); if (nb) nb.classList.add('on');
        let stream;
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
        catch (e) { return natEnd(tok, null); }
        if (S.nat !== N) { stream.getTracks().forEach(t => t.stop()); return; }
        const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; const mime = mimes.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
        let rec; try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); } catch (e) { stream.getTracks().forEach(t => t.stop()); return natEnd(tok, null); }
        const ch = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) ch.push(e.data); };
        Object.assign(N, { stream, rec, ch, mime: rec.mimeType || mime || 'audio/webm', last: Date.now() });
        try {
            const ctx = SPK()._TTS.ctx(); if (ctx && ctx.state === 'suspended') ctx.resume();
            const an = ctx.createAnalyser(); an.fftSize = 1024; const src = ctx.createMediaStreamSource(stream); src.connect(an); N.src = src;
            const buf = new Uint8Array(an.fftSize); let floor = 0, n = 0;
            N.vad = setInterval(() => {
                an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; } const rms = Math.sqrt(s / buf.length);
                if (n < 6) { floor = n ? Math.min(floor, rms) : rms; n++; if (n === 6) floor = Math.min(floor, .03); return; }
                const now = Date.now();
                if (rms > Math.max(.022, floor * 2.6 + .01)) { N.heard = true; N.speech += 80; N.last = now; S.lv = Math.max(S.lv, Math.min(1, rms * 6)); }
                if (N.heard && N.speech > 300 && now - N.last > 1300) nativeStop();
                else if (!N.heard && now - N.t0 > (auto ? 6500 : 9000)) nativeStop();
                else if (now - N.t0 > 12000) nativeStop();
            }, 80);
        } catch (e) { N.vad = setTimeout(() => nativeStop(), 6000); N.heard = true; N.speech = 999; }
        rec.onstop = async () => {
            const blob = ch.length ? new Blob(ch, { type: N.mime }) : null; natRelease(N);
            if (!N.heard || N.speech < 240 || !blob) return natEnd(tok, null);
            setState('think', 'Finding the English…');
            const heard = await STT().whisper(blob, { lang: WCODE[lang()] != null ? WCODE[lang()] : lang(), prompt: (T[lang()] || {}).listen || '', sec: (Date.now() - N.t0) / 1000, ms: 15000 });
            if (tok !== S.tok || !heard) return natEnd(tok, null);
            const o = await translate(it, said, heard);
            if (tok !== S.tok) return;
            natEnd(tok, o && o.en ? { heard: String(o.heard || heard).slice(0, 160), en: String(o.en).slice(0, 140), alt: String(o.alt || '').slice(0, 100), word: String(o.word || '') } : null);
        };
        try { rec.start(250); } catch (e) { natRelease(N); natEnd(tok, null); }
    }
    function nativeStop() { const N = S.nat; if (!N || N.stopping) return; N.stopping = true; clearInterval(N.vad); clearTimeout(N.vad); try { if (N.rec && N.rec.state !== 'inactive') N.rec.stop(); else natEnd(S.tok, null); } catch (e) { natEnd(S.tok, null); } }
    function natRelease(N) { clearInterval(N.vad); clearTimeout(N.vad); try { N.src && N.src.disconnect(); } catch (e) { } if (N.stream) N.stream.getTracks().forEach(t => t.stop()); N.stream = null; }
    function natKill() { const N = S.nat; if (!N) return; S.nat = null; try { if (N.rec) { N.rec.onstop = null; if (N.rec.state !== 'inactive') N.rec.stop(); } } catch (e) { } natRelease(N); const nb = $('sfl-natb'); if (nb) nb.classList.remove('on'); }
    function natEnd(tok, tr) {
        const N = S.nat; if (N) { S.natMs += Date.now() - N.t0; if (S.cur) S.cur.natMs += Date.now() - N.t0; }
        S.nat = null; const nb = $('sfl-natb'); if (nb) nb.classList.remove('on');
        if (tok !== S.tok || !S.open || S.view !== 'run') return;
        const f = S.freeze;
        if (tr && f) {
            f.tr = tr; f.ok = false; f.t = Date.now(); S.cur.natives.push(tr); addPhrase({ n: tr.heard, en: tr.en, l: lang() }); vib(15);
            renderHelp(); setState('lis', tx('now'));
        } else {
            setState('lis', tx('nothing'));
            if (f) { f.t = Date.now() - 2400; renderHelp(); }
        }
        const st = STT(); if (st && st.active && !S.paused) st.resume();
        S.lastVoice = Date.now();
    }

    /* ---------- answers ---------- */
    function done(A, t, meta) {
        clearInterval(S.watch); natKill();
        A.t = t || ''; A.dur = Math.round(meta.dur || 0); A.el = (Date.now() - A.t0 - A.natMs) / 1000;
        if (meta.later) { A.pending = true; A.verbatim = true; S.pend.push(meta.later.then(v => { A.t = (A.t + ' ' + (v || '')).trim(); A.pending = false; })); }
        else if (meta.verb) { const sr = A.t; A.pending = true; S.pend.push(meta.verb.then(v => { v = String(v || '').trim(); if (v && v !== sr) { A.t = v; A.verbatim = true; } A.pending = false; }, () => { A.pending = false; })); }
        S.ans.push(A); S.freeze = null; S.hintP = null; hideHelp(true);
        S.i++;
        if (S.i >= S.items.length) return summary();
        setState('think', 'Next question'); const tok = ++S.tok;
        setTimeout(() => { if (tok === S.tok && S.open && S.view === 'run') ask(); }, 650);
    }
    function nextQ() {
        if (S.view !== 'run') return;
        const st = STT();
        if (S.nat) { natKill(); }
        if (S.st === 'ex') { S.tok++; try { SPK().hush(); } catch (e) { } return listen(S.tok, S.items[S.i]); }
        if (S.paused) { S.paused = false; paintMic(); if (st && st.active) st.resume(); }
        if (st && st.active) { st.finish(); return; }
        if (S.cur && !S.ans.includes(S.cur)) return done(S.cur, S.said || '', {});
    }
    function togglePause() {
        if (S.view !== 'run') return;
        const st = STT(); S.paused = !S.paused; S.pauseBy = ''; vib(10);
        if (S.paused) { natKill(); try { SPK().hush(); } catch (e) { } if (st && st.active) st.pause(); else S.tok++; setState('off'); }
        else { if (st && st.active) { st.resume(); S.lastVoice = Date.now(); setState('lis'); } else ask(); }
        paintMic();
    }
    function paintMic() { const m = $('sfl-mic'); if (!m) return; m.innerHTML = S.paused ? ICON.mic : ICON.pause; m.classList.toggle('off', S.paused); m.setAttribute('aria-label', S.paused ? 'Continue' : 'Pause'); }

    /* ---------- the orb and the voice wave ---------- */
    const BCOL = { idle: [[236, 72, 153], [217, 70, 239], [244, 114, 182]], ex: [[34, 211, 238], [99, 102, 241], [168, 85, 247]], lis: [[52, 211, 153], [34, 211, 238], [129, 140, 248]], you: [[255, 95, 162], [255, 159, 67], [244, 63, 94]], help: [[167, 139, 250], [232, 121, 249], [221, 214, 254]], native: [[251, 191, 36], [249, 115, 22], [253, 230, 138]], think: [[167, 139, 250], [96, 165, 250], [240, 171, 252]], off: [[100, 116, 139], [71, 85, 105], [148, 163, 184]] };
    const BS = { col: BCOL.idle.map(c => c.slice()), b: null, e: 0 };
    function ball(t, lv, rm) {
        const c = $('sfl-ball'); if (!c || !window.CBall) return;
        const w = c.clientWidth; if (!w) return;
        const d = Math.min(2, devicePixelRatio || 1, 480 / w), px = Math.round(w * d);
        if (c.width !== px) { c.width = c.height = px; }
        if (!BS.b) BS.b = CBall.make({ n: 1400 });
        const P = BCOL[S.st] || BCOL.idle; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) BS.col[k][j] += (P[k][j] - BS.col[k][j]) * .08;
        const tg = Math.min(1, .08 + lv * 1.2); BS.e += (tg - BS.e) * (tg > BS.e ? .4 : .12);
        const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        BS.b.draw(g, w, rm ? 0 : t, BS.e, BS.col);
    }
    function loop() {
        cancelAnimationFrame(S.raf);
        const cv = $('sfl-wave'), orb = $('sfl-orb'); if (!cv || !orb) return;
        const H = new Array(48).fill(0); let lvS = 0, last = 0;
        const rm = RM();
        const fr = (ts) => {
            if (!S.open || S.view !== 'run') { S.raf = 0; return; }
            S.raf = requestAnimationFrame(fr);
            ball(ts / 1000, lvS, rm);
            if (ts - last < 32) return; last = ts;
            let lv = 0;
            if (S.st === 'ex') lv = SPK() ? SPK().voiceLevel() : 0;
            else if (S.st === 'you' || S.st === 'native' || S.st === 'help' || S.st === 'lis') { lv = S.lv; S.lv *= .82; }
            else if (S.st === 'think') lv = .18 + .12 * Math.abs(Math.sin(ts / 260));
            lvS += (lv - lvS) * .35;
            orb.style.setProperty('--lv', rm ? 0 : lvS.toFixed(3));
            H.push(lv); H.shift();
            const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
            const dpr = Math.min(2, devicePixelRatio || 1);
            if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
            const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
            const n = H.length, bw = w / n, col = S.st === 'native' ? '251,191,36' : S.st === 'ex' ? '125,211,252' : S.st === 'help' ? '196,181,253' : '244,114,182';
            for (let i = 0; i < n; i++) {
                const v = Math.max(.04, Math.min(1, H[i] * 1.4)), bh = v * h * .9, x = i * bw + bw * .2, a = .25 + .75 * (i / n);
                g.fillStyle = `rgba(${col},${a.toFixed(2)})`;
                const r = Math.min(bw * .3, 3); const y = (h - bh) / 2;
                g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw * .6, bh, r); else g.rect(x, y, bw * .6, bh); g.fill();
            }
        };
        S.raf = requestAnimationFrame(fr);
    }

    /* ---------- summary ---------- */
    async function summary() {
        const tok = ++S.tok; clearInterval(S.watch); natKill(); const st = STT(); if (st) { try { st.stop(); } catch (e) { } }
        try { SPK().hush(); } catch (e) { }
        S.view = 'sum'; $('sfl').dataset.v = 'sum'; clearInterval(S.clockT); wake(false); cancelAnimationFrame(S.raf); S.raf = 0;
        if (S.pend.length) {
            $('sfl-body').innerHTML = `<div class="sfl-wait"><div class="sfl-horb" aria-hidden="true"><i></i><i></i><i></i></div><h3>Writing down your answers word for word…</h3><p>Every um and every word, exactly as you said it.</p></div>`;
            await Promise.race([Promise.all(S.pend), sleep(20000)]);
            if (tok !== S.tok || !S.open) return;
        }
        const A = S.ans.filter(a => words(a.t) > 0), tot = A.length;   // a skipped question (nothing said) is not an answer
        const fr = A.reduce((s, a) => s + a.freezes, 0), res = A.reduce((s, a) => s + a.rescued, 0);
        const wds = A.reduce((s, a) => s + words(a.t), 0);
        const mins = Math.max(.25, A.reduce((s, a) => s + Math.max(0, a.el || 0), 0) / 60);
        const fpm = +(fr / mins).toFixed(1);
        const H = hist(), prev = H.length ? H[H.length - 1] : null;
        const nat = [].concat(...A.map(a => a.natives));
        if (tot) { H.push({ t: Date.now(), n: tot, fr, res, fpm, w: wds, ex: S.exam }); lsSet('lr_sfl_hist', H.slice(-40)); credit(tot, fr, res); }
        let trend = '';
        if (prev && prev.fpm != null && tot) {
            if (fpm < prev.fpm) trend = `<p class="sfl-trend up">▼ ${Math.round((1 - fpm / Math.max(.01, prev.fpm)) * 100)}% fewer freezes per minute than last time. Great progress!</p>`;
            else if (fpm > prev.fpm) trend = `<p class="sfl-trend">Last time: ${prev.fpm} freezes per minute. Keep going, it gets easier every session.</p>`;
            else trend = `<p class="sfl-trend">The same as last time. Try to say a little more after each prompt.</p>`;
        }
        const fills = A.map(a => (String(a.t).match(FILL) || []).length).reduce((s, x) => s + x, 0);
        $('sfl-body').innerHTML = `<div class="sfl-sum">
            <section class="sfl-sh"><div class="sfl-horb sm" aria-hidden="true"><i></i><i></i><i></i></div><p class="sfl-k">Session summary</p><h2>${!tot ? 'No answers yet' : fr === 0 ? 'No freezes at all!' : res >= fr * .6 ? 'You kept going!' : 'Good practice'}</h2>${trend}</section>
            <div class="sfl-stats"><span><b>${tot}</b>answers</span><span><b>${wds}</b>words</span><span><b>${fr}</b>freezes</span><span><b>${res}</b>rescued</span><span><b>${tot ? fpm : '—'}</b>freezes / min</span><span><b>${fills}</b>um / uh</span></div>
            ${nat.length ? `<section class="sfl-box"><h4>Words you needed</h4><p class="sfl-tip">Saved to your phrase bank. Say each one aloud twice, and tap ☆ to add the word to My words and Flashcards.</p>${nat.map(x => `<div class="sfl-nr"><p class="n">${esc(x.heard)}</p><div class="sfl-nrr"><button data-a="say" data-t="${esc(x.en)}"><span>${ICON.spk}</span><b>${esc(x.en)}</b></button>${saveBtn(x.word || '')}</div></div>`).join('')}</section>` : ''}
            <section class="sfl-box"><h4>Your answers, word for word</h4><p class="sfl-tip">Highlighted: fillers like um and uh, and words you repeated.</p>${A.map((a, i) => `<details class="sfl-a"${i < 2 ? ' open' : ''}><summary><span>${i + 1}</span>${esc(a.it.card ? a.it.card.t : a.q)}</summary><p class="you">${a.t ? markFill(a.t) : '<em>No answer</em>'}</p><small>${a.el ? mmss(a.el) + ' · ' : ''}${words(a.t)} words · ${a.freezes} ${a.freezes === 1 ? 'freeze' : 'freezes'}${a.rescued ? ', ' + a.rescued + ' rescued' : ''}${a.verbatim ? ' · word for word' : ''}</small></details>`).join('')}</section>
            <div class="sfl-btns"><button class="sfl-btn p" data-a="again">Practise again</button><button class="sfl-btn" data-a="home">New questions</button><button class="sfl-btn ghost" data-a="close">Close</button></div>
        </div>`;
        $('sfl-body').scrollTop = 0;
    }

    /* the session counts for the streak, the daily goal, XP and the activity feed, like every other practice */
    function credit(tot, fr, res) {
        try {
            if (typeof state === 'undefined' || !state.user) return; const u = state.user;
            if (typeof pfPrefs === 'function') pfPrefs();
            u.examLog = u.examLog || {}; const k = 'suflyor:speaking', e = u.examLog[k] || { n: 0, best: 0 };
            e.n++; e.best = Math.max(e.best, fr ? Math.round(res / fr * 90) : 90); u.examLog[k] = e;
            if (typeof pfFeed === 'function') pfFeed('exam', 'Suflyor speaking · ' + tot + (tot === 1 ? ' answer' : ' answers') + (fr ? ' · ' + res + '/' + fr + ' freezes rescued' : ' · no freezes'));
            if (typeof logLookup === 'function') logLookup(); else if (typeof pfSave === 'function') pfSave();
        } catch (er) { }
    }
    /* a word you needed goes to My words, so it comes back in Flashcards */
    function isSaved(w) { try { const l = String(w).toLowerCase(); return ((state.user && state.user.savedWords) || []).some(x => String(x).toLowerCase() === l); } catch (e) { return false; } }
    function saveWord(w, btn) {
        w = String(w || '').trim().replace(/[.!?,;:]+$/, ''); if (!w) return;
        try {
            const u = state.user; u.savedWords = Array.isArray(u.savedWords) ? u.savedWords : [];
            if (!isSaved(w)) { u.savedWords.push(w); if (typeof pfFeed === 'function') pfFeed('save', 'Saved “' + w + '”'); if (typeof pfSave === 'function') pfSave(); }
            if (btn) { btn.classList.add('on'); btn.textContent = '★ Saved'; btn.disabled = true; }
            try { if (typeof showToast === 'function') showToast('Saved to My words ★'); } catch (e) { }
        } catch (e) { }
    }
    const saveBtn = (w) => w ? (isSaved(w) ? `<button class="sfl-sv on" disabled>★ Saved</button>` : `<button class="sfl-sv" data-a="save" data-t="${esc(w)}" aria-label="Save ${esc(w)} to My words">☆ ${esc(w)}</button>`) : '';

    /* ---------- styles (the overlay is always dark, like the speaking studio) ---------- */
    function injectCss() {
        if ($('sfl-css')) return;
        const s = D.createElement('style'); s.id = 'sfl-css'; s.setAttribute('data-th-skip', '');
        s.textContent = `
body.sfl-lock{overflow:hidden}
.sfl{position:fixed;inset:0;z-index:141;display:none;flex-direction:column;overflow:hidden;color:#eef0ff;background:#04040c;font-family:'Plus Jakarta Sans',system-ui,sans-serif;-webkit-tap-highlight-color:transparent;overscroll-behavior:contain}
.sfl.open{display:flex}.sfl *{box-sizing:border-box}
.sfl button{font:inherit;color:inherit;cursor:pointer}
.sfl-bg{position:absolute;inset:-10%;pointer-events:none;filter:blur(40px) saturate(1.2)}
.sfl-bg i{position:absolute;border-radius:50%;opacity:.55;transition:background 1s ease;animation:sfldrift 24s ease-in-out infinite alternate}
.sfl-bg .a1{width:60vmax;height:60vmax;left:-15vmax;top:-20vmax;background:radial-gradient(circle,rgba(45,212,191,.42),transparent 65%)}
.sfl-bg .a2{width:55vmax;height:55vmax;right:-18vmax;top:10vmax;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 65%);animation-delay:-8s}
.sfl-bg .a3{width:50vmax;height:50vmax;left:10vmax;bottom:-25vmax;background:radial-gradient(circle,rgba(236,72,153,.32),transparent 65%);animation-delay:-14s}
.sfl[data-s=native] .sfl-bg .a1{background:radial-gradient(circle,rgba(251,191,36,.45),transparent 65%)}
.sfl[data-s=native] .sfl-bg .a3{background:radial-gradient(circle,rgba(249,115,22,.4),transparent 65%)}
.sfl[data-s=help] .sfl-bg .a2{background:radial-gradient(circle,rgba(167,139,250,.6),transparent 65%)}
@keyframes sfldrift{0%{transform:translate(0,0) scale(1)}50%{transform:translate(4vmax,-3vmax) scale(1.08)}100%{transform:translate(-3vmax,2vmax) scale(.96)}}
.sfl-top{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 14px 6px}
.sfl-ib{flex:none;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);display:grid;place-items:center;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.sfl svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sfl-ttl{flex:1;min-width:0;text-align:center}
.sfl-ttl b{display:block;font:800 16px/1.2 'Outfit',sans-serif;letter-spacing:.02em;background:linear-gradient(90deg,#5eead4,#c4b5fd,#f9a8d4);-webkit-background-clip:text;background-clip:text;color:transparent}
.sfl-ttl small{display:block;font-size:12px;font-weight:700;color:rgba(226,228,255,.6)}
.sfl-clock{flex:none;min-width:42px;text-align:right;font:700 14px 'Outfit',sans-serif;color:rgba(226,228,255,.7);font-variant-numeric:tabular-nums}
.sfl-body{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
.sfl-body::-webkit-scrollbar{display:none}
.sfl-home,.sfl-sum{max-width:680px;margin:0 auto;padding:8px 18px calc(env(safe-area-inset-bottom) + 28px);display:flex;flex-direction:column;gap:14px}
.sfl-hero{position:relative;overflow:hidden;padding:22px 20px;border-radius:26px;background:linear-gradient(140deg,rgba(20,184,166,.22),rgba(99,102,241,.2) 50%,rgba(236,72,153,.18));border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.4)}
.sfl-hero h2,.sfl-sh h2{margin:4px 0 8px;font:800 clamp(24px,4vw,32px)/1.15 'Outfit',sans-serif;color:#fff;max-width:16ch}
.sfl-hero p{margin:0;max-width:44ch;font-size:15px;line-height:1.55;color:rgba(232,234,255,.86)}
.sfl-hero p b{color:#fde68a}
.sfl-k{margin:0;font:800 11.5px 'Outfit',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5eead4}
.sfl-horb{position:absolute;right:-18px;top:-18px;width:130px;height:130px;opacity:.9}
.sfl-horb.sm{position:relative;right:auto;top:auto;width:84px;height:84px;margin:0 auto 6px}
.sfl-wait .sfl-horb{position:relative;right:auto;top:auto;margin:0 auto 18px}
.sfl-horb i{position:absolute;inset:0;border-radius:50%;mix-blend-mode:screen;filter:blur(6px);animation:sflspin 9s linear infinite}
.sfl-horb i:nth-child(1){background:conic-gradient(from 0deg,#2dd4bf,transparent 40%,#2dd4bf 70%,transparent);inset:8%}
.sfl-horb i:nth-child(2){background:conic-gradient(from 120deg,#a78bfa,transparent 45%,#a78bfa 75%,transparent);animation-duration:12s;animation-direction:reverse}
.sfl-horb i:nth-child(3){background:radial-gradient(circle,#fff 0,#f9a8d4 25%,transparent 60%);inset:28%;animation:sflpulse 3s ease-in-out infinite}
@keyframes sflspin{to{transform:rotate(360deg)}}
@keyframes sflpulse{0%,100%{transform:scale(.9);opacity:.85}50%{transform:scale(1.08);opacity:1}}
.sfl-src{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sfl-src button,.sfl-parts button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);text-align:left;transition:background .2s,border-color .2s,transform .15s}
.sfl-src button:active,.sfl-parts button:active,.sfl-langs button:active{transform:scale(.97)}
.sfl-src button.on,.sfl-parts button.on{background:linear-gradient(140deg,rgba(45,212,191,.22),rgba(139,92,246,.24));border-color:rgba(167,139,250,.6)}
.sfl-src b,.sfl-parts b{font:800 15px 'Outfit',sans-serif}
.sfl-src small,.sfl-parts small{font-size:12px;color:rgba(226,228,255,.6);font-weight:600}
.sfl-card{display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:22px;background:rgba(12,12,32,.62);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:opacity .25s}
.sfl-card.dim{opacity:.45;pointer-events:none}
.sfl-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px;font-weight:700;color:rgba(232,234,255,.88)}
.sfl-row.col{flex-direction:column;align-items:stretch}
.sfl-seg{display:flex;gap:4px;padding:4px;border-radius:99px;background:rgba(255,255,255,.07)}
.sfl-seg button{padding:7px 14px;border:0;border-radius:99px;background:none;font:800 13px 'Outfit',sans-serif;color:rgba(226,228,255,.7)}
.sfl-seg button.on{background:#fff;color:#1e1b4b}
.sfl-parts{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
@media (min-width:640px){.sfl-parts{grid-template-columns:repeat(4,1fr)}}
.sfl-langs{display:flex;flex-wrap:wrap;gap:6px}
.sfl-langs button{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);font-size:13px;font-weight:700;color:rgba(232,234,255,.85)}
.sfl-langs button em{font-style:normal}
.sfl-langs button.on{background:linear-gradient(135deg,#fbbf24,#f97316);border-color:transparent;color:#1c1917}
.sfl-tg{flex:none;position:relative;width:48px;height:28px;border-radius:99px;border:0;background:rgba(255,255,255,.16);transition:background .2s}
.sfl-tg i{position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.sfl-tg.on{background:linear-gradient(90deg,#14b8a6,#8b5cf6)}.sfl-tg.on i{transform:translateX(20px)}
.sfl-bank{display:flex;flex-wrap:wrap;gap:6px}
.sfl-bank button{display:flex;flex-direction:column;align-items:flex-start;padding:8px 12px;border-radius:14px;border:1px solid rgba(253,230,138,.25);background:rgba(251,191,36,.08);text-align:left}
.sfl-bank b{font-size:13.5px;color:#fde68a}.sfl-bank small{font-size:11.5px;color:rgba(226,228,255,.6)}
.sfl-go{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;border:0;border-radius:99px;background:linear-gradient(100deg,#14b8a6,#6366f1 55%,#d946ef);font:800 17px 'Outfit',sans-serif;color:#fff!important;box-shadow:0 16px 40px rgba(99,102,241,.45);transition:transform .15s}
.sfl-go:active{transform:scale(.97)}
.sfl-go span{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.2)}
.sfl-note{margin:0;text-align:center;font-size:13px;line-height:1.5;color:rgba(226,228,255,.6)}
.sfl-note b{color:#e0e7ff}
/* running */
.sfl-run{min-height:100%;max-width:760px;margin:0 auto;padding:4px 18px 0;display:flex;flex-direction:column}
.sfl-dots{display:flex;gap:6px;justify-content:center;padding:2px 0 10px}
.sfl-dots i{width:22px;height:4px;border-radius:4px;background:rgba(255,255,255,.14);transition:background .3s,width .3s}
.sfl-dots i.on{width:34px;background:linear-gradient(90deg,#5eead4,#a78bfa)}.sfl-dots i.ok{background:rgba(94,234,212,.6)}
.sfl-q{text-align:center}
.sfl-q.in{animation:sflin .45s ease-out both}
@keyframes sflin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.sfl-lead{margin:0 0 6px;font:800 11.5px 'Outfit',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(167,243,208,.75)}
.sfl-q h3{margin:0 auto;max-width:26ch;font:700 clamp(20px,2vw + 14px,30px)/1.28 'Outfit',sans-serif;color:#fff;text-wrap:balance}
.sfl-media{max-width:640px;margin:0 auto;text-align:left}
.sfl-stage{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;margin-top:6px}
.sfl-orb{--lv:0;position:relative;margin:clamp(12px,3vh,26px) 0;width:clamp(130px,24vh,200px);aspect-ratio:1;transform:scale(calc(.97 + var(--lv) * .08));transition:transform .08s linear}
.sfl-ball{position:absolute;inset:-14%;width:128%;height:128%;pointer-events:none}
.sfl-orb.cb i,.sfl-orb.cb .core{display:none}
.sfl-orb i{position:absolute;inset:0;border-radius:50%;mix-blend-mode:screen;filter:blur(10px);transition:background .6s ease}
.sfl-orb .b1{background:conic-gradient(from 0deg,var(--c1),transparent 35%,var(--c1) 60%,transparent 85%);inset:4%;animation:sflspin 7s linear infinite}
.sfl-orb .b2{background:conic-gradient(from 90deg,var(--c2),transparent 40%,var(--c2) 72%,transparent);animation:sflspin 10s linear infinite reverse}
.sfl-orb .b3{background:radial-gradient(circle at 40% 35%,var(--c3),transparent 62%);inset:14%;animation:sflspin 13s linear infinite}
.sfl-orb .core{position:absolute;inset:30%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,rgba(255,255,255,.55) 30%,transparent 70%);opacity:calc(.55 + var(--lv) * .45);filter:blur(2px)}
.sfl-orb{--c1:#2dd4bf;--c2:#818cf8;--c3:#c4b5fd}
.sfl-orb[data-s=ex]{--c1:#38bdf8;--c2:#818cf8;--c3:#a5f3fc}
.sfl-orb[data-s=lis]{--c1:#34d399;--c2:#22d3ee;--c3:#a7f3d0}
.sfl-orb[data-s=you]{--c1:#fb7185;--c2:#f97316;--c3:#f9a8d4}
.sfl-orb[data-s=help]{--c1:#a78bfa;--c2:#e879f9;--c3:#ddd6fe}
.sfl-orb[data-s=native]{--c1:#fbbf24;--c2:#f97316;--c3:#fde68a}
.sfl-orb[data-s=think]{--c1:#a78bfa;--c2:#60a5fa;--c3:#c7d2fe}
.sfl-orb[data-s=off]{--c1:#64748b;--c2:#475569;--c3:#94a3b8}
.sfl-wave{position:relative;width:min(320px,80%);height:30px;opacity:.9}
.sfl-state{position:relative;margin:2px 0 0;text-align:center;font-size:13px;font-weight:800;color:rgba(226,228,255,.72);min-height:18px}
.sfl-cap{min-height:62px;max-height:22vh;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;padding:14px 4px 4px;-webkit-mask:linear-gradient(transparent,#000 35%);mask:linear-gradient(transparent,#000 35%)}
.sfl-you{margin:0;text-align:center;font:600 clamp(17px,1.2vw + 13px,22px)/1.45 'Plus Jakarta Sans',sans-serif;color:#fff;max-width:36ch}
.sfl-you .i{color:rgba(255,255,255,.5)}
.sfl mark{background:rgba(251,191,36,.22);color:#fde68a;border-radius:6px;padding:0 3px}
.sfl mark.rp{background:rgba(244,114,182,.2);color:#fbcfe8}
.sfl-help{margin:8px auto 0;width:100%;max-width:560px;padding:14px;border-radius:22px;background:rgba(24,18,52,.78);border:1px solid rgba(196,181,253,.32);box-shadow:0 18px 50px rgba(76,29,149,.35);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:sflin .35s ease-out both;transition:opacity .3s,transform .3s}
.sfl-help.out{opacity:0;transform:translateY(8px)}
.sfl-ph{display:flex;flex-direction:column;gap:6px}
.sfl-ph button{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);text-align:left;font-size:15.5px;font-weight:700;color:#f5f3ff;transition:background .2s}
.sfl-ph button:active{background:rgba(255,255,255,.14)}
.sfl-ph button span{color:#5eead4;font-weight:900}
.sfl-ph .kw{align-self:flex-start;border-color:rgba(253,230,138,.3);color:#fde68a}
.sfl-ph.load{flex-direction:row;justify-content:center;padding:12px}
.sfl-ph.load i{width:8px;height:8px;border-radius:50%;background:#c4b5fd;animation:sflpulse 1s ease-in-out infinite}
.sfl-ph.load i:nth-child(2){animation-delay:.15s}.sfl-ph.load i:nth-child(3){animation-delay:.3s}
.sfl-ask{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:11px 12px;border-radius:14px;border:1px dashed rgba(253,230,138,.45);background:rgba(251,191,36,.08);text-align:start;font-size:14px;font-weight:700;line-height:1.4;color:#fef3c7}
.sfl-ask em{font-style:normal;font-size:20px}
.sfl-lvl{margin:8px 0 0;font-size:12px;color:rgba(226,228,255,.55);text-align:center}
.sfl-tr .n{margin:0 0 8px;font-size:14px;color:rgba(254,243,199,.85)}
.sfl-tr .n em{font-style:normal;margin-inline-end:6px}
.sfl-en{display:flex;align-items:center;gap:10px;width:100%;padding:12px 14px;border-radius:16px;border:0;background:linear-gradient(100deg,rgba(20,184,166,.3),rgba(99,102,241,.32));text-align:left}
.sfl-en span{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.16)}
.sfl-en b{font:800 18px/1.3 'Outfit',sans-serif;color:#fff}
.sfl-tr .alt{margin:8px 0 0;font-size:13.5px;color:rgba(226,228,255,.7)}.sfl-tr .alt b{color:#e0e7ff}
.sfl-tr .now{margin:8px 0 0;font-size:13px;font-weight:800;color:#5eead4}
.sfl-bar{position:sticky;bottom:0;margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 0 calc(env(safe-area-inset-bottom) + 16px)}
.sfl-nat,.sfl-next{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 12px;border-radius:99px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);font-size:14px;font-weight:800;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .15s,background .2s}
.sfl-nat span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sfl-nat em{font-style:normal;font-size:18px}
.sfl-nat.on{background:linear-gradient(135deg,#fbbf24,#f97316);color:#1c1917;border-color:transparent;animation:sflglow 1.2s ease-in-out infinite}
@keyframes sflglow{0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,.55)}50%{box-shadow:0 0 0 10px rgba(251,191,36,0)}}
.sfl-nat:disabled{opacity:.4}
.sfl-nat:active,.sfl-next:active,.sfl-mic:active{transform:scale(.95)}
.sfl-mic{flex:none;width:68px;height:68px;border-radius:50%;border:0;display:grid;place-items:center;background:linear-gradient(140deg,#14b8a6,#6366f1 60%,#d946ef);box-shadow:0 12px 34px rgba(99,102,241,.5);transition:transform .15s}
.sfl-mic svg{width:26px;height:26px;stroke:#fff}
.sfl-mic.off{background:rgba(255,255,255,.12);box-shadow:none}
.sfl-sheet{position:absolute;inset:0;z-index:5;display:grid;place-items:end center;background:rgba(2,2,10,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:sflin .25s ease-out both}
.sfl-shbox{width:100%;max-width:460px;margin:0 12px calc(env(safe-area-inset-bottom) + 14px);padding:20px;border-radius:24px;background:#11112a;border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:10px}
.sfl-shbox h3{margin:0;font:800 20px 'Outfit',sans-serif}.sfl-shbox p{margin:0 0 4px;color:rgba(226,228,255,.75);font-size:14.5px;line-height:1.5}
.sfl-btn{min-height:50px;border-radius:99px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);font-weight:800;font-size:15px}
.sfl-btn.p{border:0;background:linear-gradient(100deg,#14b8a6,#6366f1 55%,#d946ef);color:#fff}
.sfl-btn.ghost{background:none;border-color:transparent;color:rgba(226,228,255,.7)}
/* summary */
.sfl-wait{min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px}
.sfl-wait h3{margin:0 0 6px;font:800 20px 'Outfit',sans-serif}.sfl-wait p{margin:0;color:rgba(226,228,255,.65)}
.sfl-sh{text-align:center;padding-top:6px}
.sfl-sh h2{margin:4px auto 6px}
.sfl-trend{margin:0 auto;max-width:40ch;font-size:14px;font-weight:700;color:rgba(226,228,255,.75)}
.sfl-trend.up{color:#5eead4}
.sfl-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sfl-stats span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 6px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:12px;font-weight:700;color:rgba(226,228,255,.6);text-align:center}
.sfl-stats b{font:800 22px 'Outfit',sans-serif;color:#fff}
.sfl-box{padding:16px;border-radius:22px;background:rgba(12,12,32,.62);border:1px solid rgba(255,255,255,.1)}
.sfl-box h4{margin:0 0 4px;font:800 16px 'Outfit',sans-serif;color:#fff}
.sfl-tip{margin:0 0 10px;font-size:13px;color:rgba(226,228,255,.6)}
.sfl-nr{padding:10px 0;border-top:1px solid rgba(255,255,255,.07)}
.sfl-nr .n{margin:0 0 6px;font-size:13.5px;color:rgba(254,243,199,.8)}
.sfl-nr button{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;border:0;background:rgba(45,212,191,.14);text-align:left}
.sfl-nr button span{display:grid;place-items:center}
.sfl-nrr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sfl-trs{margin-top:8px}
.sfl .sfl-sv{padding:7px 12px;border-radius:99px;border:1px solid rgba(253,230,138,.35);background:rgba(251,191,36,.1);font-size:13px;font-weight:800;color:#fde68a}
.sfl .sfl-sv.on{opacity:.7;cursor:default}.sfl-nr button b{font-size:15px;color:#ccfbf1}
.sfl-a{border-top:1px solid rgba(255,255,255,.07);padding:10px 0}
.sfl-a summary{display:flex;gap:10px;align-items:baseline;cursor:pointer;font-weight:700;font-size:14.5px;line-height:1.4;color:#e0e7ff;list-style:none}
.sfl-a summary::-webkit-details-marker{display:none}
.sfl-a summary span{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(167,139,250,.2);font-size:12px;color:#ddd6fe}
.sfl-a .you{margin:8px 0 4px;font-size:15px;line-height:1.6;color:#fff}
.sfl-a small{font-size:12px;color:rgba(226,228,255,.55)}
.sfl-btns{display:flex;flex-direction:column;gap:8px}
@media (max-width:380px){.sfl-nat span{display:none}.sfl-stats b{font-size:19px}}
@media (max-height:640px){.sfl-stage{height:130px}}
@media (prefers-reduced-motion:reduce){.sfl-bg i,.sfl-orb i,.sfl-horb i,.sfl-nat.on,.sfl-ph.load i{animation:none}.sfl-q.in,.sfl-help,.sfl-sheet{animation:none}.sfl-orb{transition:none}}
`;
        D.head.appendChild(s);
    }

    /* ---------- the Exams page card ---------- */
    function doneText() { let n = hist().length; try { n = Math.max(n, ((state.user.examLog || {})['suflyor:speaking'] || {}).n || 0); } catch (e) { } return n ? n + (n === 1 ? ' session done' : ' sessions done') : 'Start your first session'; }
    window.SFL = { open, close, doneText, _S: S, _hints: hints, _tr: translate, _lang: lang };
})();
