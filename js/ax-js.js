
/* ===== LunaRise AI+ : a smarter, more modern AI Tutor =====
   - answers every question in depth (Smart = GPT-4o, or Fast), modes (tutor, homework, deep explainer, IELTS speaking,
     word coach, translator), richer formatting (headings, tables, numbered steps, code);
   - real photos from the internet (Wikipedia / Wikimedia Commons) under an answer when they help or when asked;
   - attach photos, take a photo with the camera, attach files (PDF, Word, PowerPoint, text and code);
   - a side panel ("backside"): chats saved under a name that says what they are about, grouped by day, pinned chats,
     search, saved answers, modes, settings, share/copy a chat, delete;
   - under every answer: listen, copy, save, pictures, try again; follow-up question chips. */
(function () {
    'use strict';
    if (typeof sendChatMessage !== 'function' || typeof aiChats !== 'function') return;
    const $ = (id) => document.getElementById(id);
    const E = (s) => escHtml(s == null ? '' : String(s));
    const MAX_IMG = 4, MAX_FILE = 3, FILE_CHARS = 40000, KEEP_CHARS = 8000;
    const LIVE = new WeakMap();   // pictures attached in this session (not saved: too big for the device storage)
    const CDN_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

    /* ---------- settings and modes ---------- */
    const SET = () => Object.assign({ q: 'smart', len: 'long', pics: 'auto', pm: 'tutor' }, (state.user && state.user.axSet) || {});
    function setSet(k, v) { state.user.axSet = Object.assign(SET(), { [k]: v }); pfSave(); }
    const PERS = {
        tutor: { fa: 'fa-comments', ic: '💬', n: 'All-round tutor', d: 'Any question, any subject', p: '' },
        homework: { fa: 'fa-pen-ruler', ic: '📝', n: 'Homework helper', d: 'Step-by-step solutions', p: 'MODE — Homework helper: solve the task step by step and number the steps; explain WHY each step works; check the final answer; then give one similar practice task and put its answer at the very end under "Answer:".' },
        teacher: { fa: 'fa-graduation-cap', ic: '🎓', n: 'Deep explainer', d: 'Full lessons with examples', p: 'MODE — Deep explainer: teach the topic like the best teacher. Start with a one-sentence simple definition, then explain step by step under ### headings with real-life examples, one analogy, a small table when it helps, common mistakes or misconceptions, a short summary, and a 3-question mini quiz with the answers at the end.' },
        speaking: { fa: 'fa-microphone-lines', ic: '🎤', n: 'IELTS Speaking', d: 'Examiner + band score', p: 'MODE — IELTS Speaking examiner: ask ONE question or cue card at a time. After each answer give "🎯 Estimated band" (Fluency, Lexical Resource, Grammar, Pronunciation hints), "✅ Corrections", "🚀 Band-8 version", then ask the next question. Stay in examiner mode until the learner stops.' },
        vocab: { fa: 'fa-book-open', ic: '📚', n: 'Word coach', d: 'Meaning, examples, level', p: 'MODE — Word coach: for any word, phrase or topic give the simple meaning, translation, CEFR level, pronunciation tip, 3 natural example sentences, collocations, synonyms and antonyms, and one common mistake.' },
        translate: { fa: 'fa-language', ic: '🌐', n: 'Translator', d: 'Natural translations + notes', p: 'MODE — Translator: translate the user\'s text between English and the learner\'s language (detect the direction). Give the best natural translation first, then 1-2 alternatives with nuance notes, and explain tricky words or grammar briefly.' }
    };
    const persOf = (c) => PERS[c && c.pm] ? c.pm : 'tutor';

    /* ---------- the brain ---------- */
    function sysPrompt(chat, first) {
        const s = SET(), L = trL(aiLang()).n, p = PERS[persOf(chat)];
        const d = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        return AI_PROMPTS.tutor + `
Today is ${d}. If a fact may have changed recently, say so briefly.
QUALITY: think carefully before you answer; be accurate, complete and genuinely helpful. ${s.len === 'long'
                ? 'Explain everything clearly and in depth: the key idea first, then the details, steps, reasons and examples, so a learner fully understands. Short questions still get a short answer.'
                : 'Keep answers short and clear (about 120 words) unless the user asks for more detail.'}
FORMAT (Markdown): use ### headings for sections in longer answers, short paragraphs, bullet and numbered lists, **bold** key words, Markdown tables for comparisons, and \`\`\` code blocks for code. Write maths with plain symbols (×, ÷, ², ³, √, ½, π, →, ≤, ≥) — never LaTeX.
FILES: when the user attaches a file, its text is between <<<FILE and FILE>>>. Read all of it carefully and use it in your answer.
PICTURES: the app shows real photos from the internet (Wikipedia and Wikimedia Commons) under your answer. ${s.pics === 'auto' ? 'When pictures would really help (animals, plants, places, buildings, people, objects, food, art, inventions, science phenomena, historical things) or' : 'Only'} when the user asks to see pictures, photos or images (e.g. "rasm", "rasmlar bilan", "surat", "ko'rsat", "фото", "картинки", "покажи", "show me", "picture"), add ONE line at the very end exactly like: [[IMG: query one | query two]] with 1-3 short English search queries that name concrete things (e.g. "snow leopard", "Registan Samarkand", "plant cell diagram"). Never say that you cannot show images, and never mention this line.
${first ? `TITLE: this is the first message of a new chat. Add a line [[TITLE: one emoji + a 2-5 word title in ${L} that names the topic of the question]], e.g. [[TITLE: 🧪 Photosynthesis basics]].\n` : ''}FOLLOW-UPS: add a line [[NEXT: question | question | question]] with 2-3 short follow-up questions the learner may want to ask next, written in ${L}.
${p.p}`;
    }
    function parse(t) {
        const o = { imgs: [], title: '', next: [] };
        let s = String(t || '').replace(/\[\[\s*(IMG|IMAGES?|TITLE|NEXT)\s*:\s*([\s\S]*?)\]\]/gi, (m, k, v) => {
            k = k.toUpperCase();
            if (k === 'TITLE') o.title = v.trim().replace(/^["“]|["”]$/g, '').slice(0, 60);
            else if (k === 'NEXT') o.next = v.split('|').map((x) => x.trim()).filter((x) => x.length > 2).slice(0, 3);
            else o.imgs = v.split('|').map((x) => x.trim().replace(/^["“]|["”]$/g, '')).filter(Boolean).slice(0, 3);
            return '';
        });
        s = s.replace(/\[\[\s*(IMG|IMAGES?|TITLE|NEXT)\s*:[^\n]*$/gim, '');   // a line cut off at the end
        o.text = s.replace(/\n{3,}/g, '\n\n').trim();
        return o;
    }
    const PIC_ASK = /(rasm|surat|tasvir|ko['ʻ’`‘]?rsat|foto|photo|picture|\bpics?\b|image|show me|покажи|фото|картин|изображ|تصویر|صورة|छवि|तस्वीर|图片|照片|imagen)/iu;
    function msgText(m) {
        let t = String(m.t || '');
        const ft = LIVE.get(m) && LIVE.get(m).ft || m.ft;
        if (ft) t = ft + '\n\n' + t;
        return t;
    }
    let AB = null, STOPPED = false;   // the request in flight, and whether the learner stopped it
    async function ask(chat) {
        const s = SET(), ctx = aiCtx(), userN = chat.msgs.filter((m) => m.r === 'u').length, first = userN === 1;
        const last = chat.msgs[chat.msgs.length - 1], imgs = (LIVE.get(last) || {}).imgs || [];
        let msgs = chat.msgs.slice(-18).map((m) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: msgText(m) }));
        const sys = sysPrompt(chat, first) + aiLangRule('tutor', ctx) + '\nLearner: ' + ctx.name + '; goal: ' + ctx.target + '.';
        const budget = 54000 - sys.length;
        while (msgs.length > 1 && JSON.stringify(msgs).length > budget) msgs.shift();
        if (JSON.stringify(msgs).length > budget) msgs[msgs.length - 1].content = String(msgs[msgs.length - 1].content).slice(0, budget - 2000);
        if (imgs.length) msgs[msgs.length - 1].content = [{ type: 'text', text: String(msgs[msgs.length - 1].content) }].concat(imgs.map((u) => ({ type: 'image_url', image_url: { url: u } })));
        msgs = aiTail('tutor', msgs, ctx);
        { const L = msgs[msgs.length - 1], note = '\n[Write any [[IMG: …]] search words in English.]'; if (L && typeof L.content === 'string') L.content += note; else if (L && Array.isArray(L.content)) L.content = L.content.concat([{ type: 'text', text: note.trim() }]); }
        const key = aiKey(); if (!key) throw { code: 'noai' };
        if (imgs.length && !aiOwnKey() && LR_AI_PROXY) {
            // pictures go through the server's tutor route (it accepts big images); the extra rules ride along as a system message
            const extra = (sysPrompt(chat, first).replace(AI_PROMPTS.tutor, '') + aiLangRule('tutor', ctx)).slice(0, 6800);
            const r = await fetch(LR_AI_PROXY, { method: 'POST', signal: AB && AB.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ mode: 'tutor', messages: [{ role: 'system', content: extra }].concat(msgs.slice(-11)), ctx, device: promoDevice() }) });
            const j = await r.json(); if (!j.ok) throw { code: j.error || 'upstream' }; return j.text || '';
        }
        const body = { model: s.q === 'fast' ? 'gpt-4o-mini' : 'gpt-4o', temperature: .6, max_tokens: s.len === 'long' ? 3500 : 1200, messages: [{ role: 'system', content: sys }].concat(msgs) };
        const c = AB || new AbortController(), to = setTimeout(() => c.abort(), 90000); let r;
        try { r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) }); } finally { clearTimeout(to); }
        if (!r.ok) { if (r.status === 404 && body.model === 'gpt-4o') { setSet('q', 'fast'); return ask(chat); } throw { code: r.status === 401 ? 'key' : r.status === 429 ? 'quota' : 'upstream' }; }
        const j = await r.json(); return (j.choices && j.choices[0] && j.choices[0].message.content) || '';
    }
    async function askQueries(q, a) {
        try {
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .2, max_tokens: 120, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'Give 1-3 short English image-search queries (concrete things that can be photographed or drawn) that illustrate this question and answer. Reply ONLY with JSON {"q":["..."]}.' }, { role: 'user', content: ('Question: ' + q + '\nAnswer: ' + a).slice(0, 3000) }] }) });
            if (!r.ok) return []; const j = await r.json(), o = JSON.parse(j.choices[0].message.content); return (o.q || []).map((x) => String(x).slice(0, 60)).filter(Boolean).slice(0, 3);
        } catch (e) { return []; }
    }

    /* ---------- pictures from the internet ---------- */
    const strip = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
    const BAD = /\b(logo|flag|coat of arms|emblem|seal|icon|symbol|signature|scan|page \d|pdf|djvu|stamp|coin|banner|screenshot|ticket|certificate|font)\b/i;
    async function getJ(u, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 9000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } }
    const big = (u) => /\/thumb\//.test(u) ? u.replace(/\/\d+px-/, '/1280px-') : u;
    async function wikiPics(q) {
        const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: q, gsrlimit: '4', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '640', pilicense: 'free' });
        const j = await getJ('https://en.wikipedia.org/w/api.php?' + p);
        return ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)).filter((pg) => pg.thumbnail && pg.thumbnail.width >= 220 && !BAD.test(pg.thumbnail.source))
            .map((pg) => ({ th: pg.thumbnail.source, t: pg.title, src: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_')) }));
    }
    async function commonsPics(q) {
        const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '14', gsrsearch: q + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '640', iiextmetadatafilter: 'Artist|LicenseShortName' });
        const j = await getJ('https://commons.wikimedia.org/w/api.php?' + p);
        const out = [], want = /map|diagram|chart/i.test(q);
        ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)).forEach((pg) => {
            const ii = (pg.imageinfo || [])[0]; if (!ii || !/jpe?g|webp|png/i.test(ii.mime || '')) return;
            if ((ii.width || 0) < 400) return; const r = (ii.width || 1) / (ii.height || 1); if (r < .45 || r > 3) return;
            const title = String(pg.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_]+/g, ' ');
            if (BAD.test(title) || (!want && /\b(map|diagram|chart|graph|plan)\b/i.test(title))) return;
            const m = ii.extmetadata || {}, by = [strip(m.Artist && m.Artist.value).slice(0, 40), strip(m.LicenseShortName && m.LicenseShortName.value).slice(0, 20)].filter(Boolean).join(' · ');
            const u = ii.thumburl || ii.url; if (!u) return;
            out.push({ th: u, t: title.slice(0, 80), src: 'Wikimedia Commons', by, href: ii.descriptionurl || '' });
        });
        return out;
    }
    async function findPics(qs) {
        const all = [], seen = new Set();
        const per = await Promise.all(qs.map(async (q) => { let a = [], b = []; try { a = await wikiPics(q); } catch (e) { } try { b = await commonsPics(q); } catch (e) { } return { q, items: a.slice(0, 2).concat(b) }; }));
        const take = qs.length === 1 ? 6 : qs.length === 2 ? 4 : 3;
        per.forEach((o) => { let n = 0; o.items.forEach((x) => { if (n >= take || seen.has(x.th)) return; seen.add(x.th); all.push(Object.assign({ q: o.q }, x)); n++; }); });
        return all.slice(0, 8);
    }
    function galHtml(m, idx) {
        if (m.galq && !m.gal) return `<div class="ax-gal load"><div class="ax-gh"><i class="fa-solid fa-circle-notch fa-spin"></i> Finding pictures: ${E(m.galq.join(', '))}</div><div class="ax-gg">${'<i class="ax-gs"></i>'.repeat(4)}</div></div>`;
        if (!m.gal) return '';
        if (!m.gal.length) return `<div class="ax-gal none"><i class="fa-regular fa-image"></i> No free pictures found for “${E((m.galq || []).join(', '))}”.</div>`;
        return `<div class="ax-gal"><div class="ax-gh"><i class="fa-regular fa-images"></i> Pictures from the internet</div><div class="ax-gg">${m.gal.map((x, k) => `<button type="button" class="ax-gi" onclick="AX.lb(${idx},${k})" aria-label="${E(x.t)}"><img src="${E(x.th)}" alt="${E(x.t)}" loading="lazy" decoding="async" onerror="this.parentNode.remove()"><span>${E(x.t)}</span></button>`).join('')}</div><div class="ax-gsrc">Wikipedia · Wikimedia Commons — tap a picture to see it big and its source</div></div>`;
    }
    async function picsFor(chat, m, qs) {
        m.galq = qs; m.gal = null; paintMsg(chat, m);
        let r = []; try { r = await findPics(qs); } catch (e) { }
        m.gal = r; delete m._busy; pfSave(); paintMsg(chat, m);
    }
    function lightbox(i, k) {
        const chat = aiChatObj(), m = chat.msgs[i], x = m && m.gal && m.gal[k]; if (!x) return;
        let el = $('ax-lb'); if (!el) { el = document.createElement('div'); el.id = 'ax-lb'; el.className = 'ax-lb'; document.body.appendChild(el); }
        const n = m.gal.length;
        el.innerHTML = `<div class="ax-lbg" onclick="AX.lbClose()"></div><figure><button class="ax-lbx" onclick="AX.lbClose()" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
            <img src="${E(big(x.th))}" alt="${E(x.t)}" data-fb="${E(x.th)}" onerror="this.onerror=null;this.src=this.dataset.fb">
            <figcaption><b>${E(x.t)}</b><span>${E([x.by, x.src].filter(Boolean).join(' · '))}</span>${x.href ? `<a href="${E(x.href)}" target="_blank" rel="noopener">Open source page <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}</figcaption>
            ${n > 1 ? `<button class="ax-lbn p" onclick="AX.lb(${i},${(k + n - 1) % n})" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button class="ax-lbn n" onclick="AX.lb(${i},${(k + 1) % n})" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>` : ''}</figure>`;
        if (!el.classList.contains('open')) { try { history.pushState({ axlb: 1 }, ''); } catch (e) { } }
        requestAnimationFrame(() => el.classList.add('open'));
    }

    /* ---------- richer Markdown ---------- */
    function inline(h) {
        return h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s.,!?:;)]|$)/gm, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\[([^\]\n]{1,80})\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
            .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    }
    function md(t) {
        const code = [];
        t = String(t).replace(/```([\w+#.-]*)\n?([\s\S]*?)```/g, (m, lang, c) => { code.push([lang, c.replace(/\n$/, '')]); return '\n\u0000' + (code.length - 1) + '\u0000\n'; });
        const lines = escHtml(t).split('\n'), out = []; let list = null, tbl = null;
        const close = () => { if (list) { out.push('</' + list + '>'); list = null; } if (tbl) { out.push(tableHtml(tbl)); tbl = null; } };
        for (let i = 0; i < lines.length; i++) {
            const l = lines[i], tl = l.trim();
            if (/^\|.*\|$/.test(tl)) { if (list) { out.push('</' + list + '>'); list = null; } (tbl = tbl || []).push(tl); continue; } else if (tbl) { out.push(tableHtml(tbl)); tbl = null; }
            let m;
            if ((m = /^\u0000(\d+)\u0000$/.exec(tl))) { close(); const c = code[+m[1]]; out.push(`<div class="ax-code"><div class="ax-ch"><span>${escHtml(c[0] || 'code')}</span><button type="button" onclick="AX.copyCode(this)"><i class="fa-regular fa-copy"></i> Copy</button></div><pre class="ai-pre"><code>${escHtml(c[1])}</code></pre></div>`); continue; }
            if ((m = /^(#{1,6})\s+(.+)$/.exec(tl))) { close(); out.push(`<h4 class="ax-h${m[1].length <= 2 ? ' big' : ''}">${inline(m[2])}</h4>`); continue; }
            if (/^(-{3,}|\*{3,}|_{3,})$/.test(tl)) { close(); out.push('<hr class="ax-hr">'); continue; }
            if ((m = /^&gt;\s?(.*)$/.exec(tl))) { close(); out.push(`<blockquote class="ax-q">${inline(m[1])}</blockquote>`); continue; }
            if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(l))) { if (list !== 'ol') { close(); out.push(`<ol start="${+m[1]}">`); list = 'ol'; } out.push('<li>' + inline(m[2]) + '</li>'); continue; }
            if ((m = /^\s*[-•*]\s+(.*)$/.exec(l))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
            if (!tl) { if (list) { const nx = (lines[i + 1] || '').trim(); if (!/^(\d+[.)]|[-•*])\s/.test(nx)) close(); } continue; }
            close(); out.push('<p>' + inline(l) + '</p>');
        }
        close();
        return out.join('');
    }
    function tableHtml(rows) {
        const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const sep = rows.length > 1 && /^\|?\s*:?-{2,}/.test(rows[1]);
        const head = sep ? cells(rows[0]) : null, body = rows.slice(sep ? 2 : 0).map(cells);
        return `<div class="ax-tw"><table class="ax-t">${head ? '<thead><tr>' + head.map((c) => '<th>' + inline(c) + '</th>').join('') + '</tr></thead>' : ''}<tbody>${body.map((r) => '<tr>' + r.map((c) => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
    }
    window.aiMdHtml = md;

    /* ---------- messages ---------- */
    const FICON = (n) => /\.pdf$/i.test(n) ? 'fa-file-pdf' : /\.docx?$/i.test(n) ? 'fa-file-word' : /\.pptx?$/i.test(n) ? 'fa-file-powerpoint' : /\.(csv|xlsx?)$/i.test(n) ? 'fa-file-csv' : /\.(js|py|java|c|cpp|cs|html?|css|json|ts|php|rb|go|rs|sql|kt|swift)$/i.test(n) ? 'fa-file-code' : 'fa-file-lines';
    function msgHtml(chat, m, i) {
        const u = m.r === 'u', live = LIVE.get(m) || {};
        if (u) {
            const att = (m.att || []).map((a) => a.k === 'img' ? '' : `<span class="ax-fc"><i class="fa-solid ${FICON(a.n)}"></i><b>${E(a.n)}</b>${a.info ? `<small>${E(a.info)}</small>` : ''}</span>`).join('');
            const pics = (live.imgs || []).map((s) => `<img class="ai-pic ax-up" src="${s}" alt="photo">`).join('') || ((m.att || []).some((a) => a.k === 'img') ? `<span class="ax-fc img"><i class="fa-solid fa-image"></i><b>${(m.att || []).filter((a) => a.k === 'img').length} photo${(m.att || []).filter((a) => a.k === 'img').length > 1 ? 's' : ''}</b></span>` : '');
            return `<div dir="auto" class="ai-b">${pics ? `<div class="ax-ups">${pics}</div>` : ''}${att ? `<div class="ax-fcs">${att}</div>` : ''}${E(String(m.t || '').replace(/^📷\s*/, '')).replace(/\n/g, '<br>')}</div><div class="tu-uacts"><button type="button" onclick="AX.copy(${i})" aria-label="Copy message"><i class="fa-regular fa-copy"></i></button><button type="button" onclick="AX.edit(${i})" aria-label="Edit and send again"><i class="fa-solid fa-pen"></i></button></div>`;
        }
        const lastA = i === chat.msgs.length - 1;
        return `<div class="ai-av tu-av" aria-hidden="true"><i class="fa-solid fa-moon"></i></div><div class="ax-col"><div dir="auto" class="ai-b ax-ans">${md(m.t)}${galHtml(m, i)}</div>
            <div class="ax-acts"><button type="button" onclick="AX.say(${i})" aria-label="Listen"><i class="fa-solid fa-volume-high"></i><span>Listen</span></button><button type="button" onclick="AX.copy(${i})" aria-label="Copy"><i class="fa-regular fa-copy"></i><span>Copy</span></button><button type="button" class="${m.bm ? 'on' : ''}" onclick="AX.save(${i})" aria-label="Save answer"><i class="fa-${m.bm ? 'solid' : 'regular'} fa-bookmark"></i><span>${m.bm ? 'Saved' : 'Save'}</span></button>${!m.gal && !m.galq ? `<button type="button" onclick="AX.pics(${i})" aria-label="Show pictures"><i class="fa-regular fa-image"></i><span>Pictures</span></button>` : ''}${lastA ? `<button type="button" onclick="AX.again()" aria-label="Try again"><i class="fa-solid fa-rotate-right"></i><span>Again</span></button>` : ''}</div>
            ${lastA && m.nx && m.nx.length ? `<div class="ax-nx">${m.nx.map((q, k) => `<button type="button" dir="auto" onclick="AX.next(${k})"><i class="fa-solid fa-arrow-turn-down-right"></i>${E(q)}</button>`).join('')}</div>` : ''}</div>`;
    }
    function paint(chat, m, i) {
        const st = $('ai-chat-stream'); if (!st) return null;
        let d = st.querySelector(`.ai-m[data-i="${i}"]`);
        const html = msgHtml(chat, m, i), cls = 'ai-m ' + (m.r === 'u' ? 'u' : 'ax-a');
        if (!d) { d = document.createElement('div'); d.dataset.i = i; st.appendChild(d); }
        d.className = cls; d.innerHTML = html; d.dataset.raw = m.t;
        return d;
    }
    function paintMsg(chat, m) { if (aiChatObj() !== chat) return; const i = chat.msgs.indexOf(m); if (i >= 0) paint(chat, m, i); }
    function render() {
        const st = $('ai-chat-stream'); if (!st) return; st.innerHTML = ''; st.dataset.ready = 1; const c = aiChatObj();
        c.msgs.forEach((m, i) => paint(c, m, i)); if (!c.msgs.length) aiWelcome(); titleBar(); st.scrollTop = st.scrollHeight;
        if (DOCK) drawRender();
    }
    window.aiRender = render;
    // the old single-message painter (used for errors and the typing dots)
    const add0 = window.aiAdd;
    window.aiAdd = function (role, text, err, img) { const d = add0.apply(this, arguments); if (d && role !== 'user') d.classList.add('ax-tmp'); return d; };
    function titleBar() {
        const e = $('ai-ttl'), c = aiChatObj(); if (!e) return; const p = PERS[persOf(c)];
        e.innerHTML = `<span class="ax-tt">${E(c.title || 'New chat')}</span><span class="ax-pmc"><i class="fa-solid ${p.fa}"></i> ${E(p.n)}</span>`;
    }
    window.aiTitleBar = titleBar;

    /* ---------- attachments ---------- */
    let ATT = [];   // {k:'img'|'file', n, url?, ft?, info?, busy?}
    function prev() {
        const pv = $('ai-prev'); if (!pv) return;
        if (!ATT.length) { pv.innerHTML = ''; pv.classList.add('hidden'); return; }
        pv.classList.remove('hidden');
        pv.innerHTML = ATT.map((a, k) => a.k === 'img' ? `<div class="ax-pv img"><img src="${a.url}" alt=""><button onclick="AX.rm(${k})" aria-label="Remove">✕</button></div>`
            : `<div class="ax-pv file ${a.busy ? 'busy' : ''}"><i class="fa-solid ${a.busy ? 'fa-circle-notch fa-spin' : FICON(a.n)}"></i><span><b>${E(a.n)}</b><small>${E(a.busy ? 'Reading…' : a.info || '')}</small></span><button onclick="AX.rm(${k})" aria-label="Remove">✕</button></div>`).join('');
    }
    window.aiImgClear = function () { ATT = []; aiImg = null; prev(); };
    async function addImage(f) {
        if (ATT.filter((a) => a.k === 'img').length >= MAX_IMG) { showToast('Up to ' + MAX_IMG + ' photos in one message'); return; }
        let url; try { url = await aiResize(f, 1280, 0.82); } catch (e) { showToast('Could not read that image'); return; }
        ATT.push({ k: 'img', n: f.name || 'photo.jpg', url }); prev();
    }
    async function addFile(f) {
        if (ATT.filter((a) => a.k === 'file').length >= MAX_FILE) { showToast('Up to ' + MAX_FILE + ' files in one message'); return; }
        if (f.size > 25 * 1024 * 1024) { showToast('That file is too big (max 25 MB)'); return; }
        const a = { k: 'file', n: f.name || 'file', busy: true }; ATT.push(a); prev();
        try { const r = await readFile(f); a.ft = r.text; a.info = r.info; if (r.pics) for (const u of r.pics) if (ATT.filter((x) => x.k === 'img').length < MAX_IMG) ATT.push({ k: 'img', n: a.n + ' page', url: u }); }
        catch (e) { ATT.splice(ATT.indexOf(a), 1); showToast(e && e.msg ? e.msg : 'Could not read “' + a.n + '”'); }
        a.busy = false; prev();
    }
    window.aiPickImage = function (f) { if (!f) return; if (/^image\//.test(f.type)) return addImage(f); return addFile(f); };
    function pickFiles(list) { Array.from(list || []).forEach((f) => window.aiPickImage(f)); }
    /* file reading: text and code, PDF (pdf.js; scanned pages become pictures), Word .docx, PowerPoint .pptx */
    const TEXTY = /\.(txt|md|markdown|csv|tsv|json|xml|html?|css|js|mjs|ts|tsx|jsx|py|java|c|cc|cpp|h|hpp|cs|php|rb|go|rs|sql|kt|swift|sh|yml|yaml|ini|log|srt|vtt|tex)$/i;
    async function readFile(f) {
        const n = f.name || '';
        if (TEXTY.test(n) || /^text\//.test(f.type) || f.type === 'application/json') { const t = await f.text(); return { text: t.slice(0, FILE_CHARS), info: kb(f) + (t.length > FILE_CHARS ? ' · first part' : '') }; }
        if (/\.pdf$/i.test(n) || f.type === 'application/pdf') return readPdf(f);
        if (/\.docx$/i.test(n)) { const x = await unzip(await f.arrayBuffer(), (p) => p === 'word/document.xml'); const t = xmlText(x[0] || '', 'w'); if (!t.trim()) throw { msg: 'This Word file has no text' }; return { text: t.slice(0, FILE_CHARS), info: kb(f) + ' · Word' }; }
        if (/\.pptx$/i.test(n)) { const x = await unzip(await f.arrayBuffer(), (p) => /^ppt\/slides\/slide\d+\.xml$/.test(p), true); const t = x.map((s, i) => '— Slide ' + (i + 1) + ' —\n' + xmlText(s, 'a')).join('\n\n'); return { text: t.slice(0, FILE_CHARS), info: x.length + ' slides' }; }
        if (/\.(doc|ppt|xls|xlsx)$/i.test(n)) throw { msg: 'Save it as PDF or .docx first — this old format cannot be read here' };
        throw { msg: 'This file type is not supported. Try PDF, Word (.docx), PowerPoint (.pptx) or a text file.' };
    }
    const kb = (f) => f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
    function xmlText(xml, ns) {
        const p = ns === 'w' ? xml.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br\/>/g, '\n') : xml.replace(/<\/a:p>/g, '\n');
        return p.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
    }
    async function unzip(buf, want, many) {
        const dv = new DataView(buf), dec = new TextDecoder(); let e = buf.byteLength - 22;
        while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw { msg: 'This file looks damaged' };
        const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const hits = [];
        for (let i = 0; i < n; i++) {
            if (dv.getUint32(p, true) !== 0x02014b50) break;
            const method = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
            const name = dec.decode(new Uint8Array(buf, p + 46, nl)); p += 46 + nl + el + cl;
            if (!want(name)) continue;
            const ln = dv.getUint16(lo + 26, true), le = dv.getUint16(lo + 28, true), data = new Uint8Array(buf, lo + 30 + ln + le, cs);
            let out; if (method === 0) out = data; else if (method === 8 && typeof DecompressionStream === 'function') out = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); else throw { msg: 'This file cannot be opened on this device' };
            hits.push([name, dec.decode(out)]); if (!many) break;
        }
        hits.sort((a, b) => (parseInt(a[0].replace(/\D+/g, ''), 10) || 0) - (parseInt(b[0].replace(/\D+/g, ''), 10) || 0));
        return hits.map((h) => h[1]);
    }
    let pdfP = null;
    function pdfLib() {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (!pdfP) pdfP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = CDN_PDF + 'pdf.min.js'; s.onload = () => { try { pdfjsLib.GlobalWorkerOptions.workerSrc = CDN_PDF + 'pdf.worker.min.js'; res(pdfjsLib); } catch (e) { rej(e); } }; s.onerror = () => { pdfP = null; rej({ msg: 'Connect to the internet once to read PDF files' }); }; document.head.appendChild(s); });
        return pdfP;
    }
    async function readPdf(f) {
        const lib = await pdfLib(), doc = await lib.getDocument({ data: await f.arrayBuffer() }).promise, N = doc.numPages, parts = []; let len = 0;
        for (let i = 1; i <= Math.min(N, 60) && len < FILE_CHARS; i++) { const pg = await doc.getPage(i), tc = await pg.getTextContent(); const t = tc.items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+\n/g, '\n').trim(); parts.push('— Page ' + i + ' —\n' + t); len += t.length; }
        const text = parts.join('\n\n');
        if (text.replace(/— Page \d+ —/g, '').trim().length > 40) return { text: text.slice(0, FILE_CHARS), info: N + ' page' + (N > 1 ? 's' : '') + (len >= FILE_CHARS || N > 60 ? ' · first part' : '') };
        // a scanned PDF: send the first pages as pictures
        const pics = [];
        for (let i = 1; i <= Math.min(N, 3); i++) { const pg = await doc.getPage(i), vp0 = pg.getViewport({ scale: 1 }), k = Math.min(2, 1280 / Math.max(vp0.width, vp0.height)), vp = pg.getViewport({ scale: k }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; pics.push(cv.toDataURL('image/jpeg', .8)); }
        return { text: '', info: N + ' scanned page' + (N > 1 ? 's' : '') + ' (sent as pictures)', pics };
    }

    /* ---------- sending ---------- */
    window.sendChatMessage = async function (textOverride) {
        if (aiBusy) return;
        if (typeof textOverride !== 'string' && window.aiMicFlush) await window.aiMicFlush();
        const inp = $('ai-chat-input');
        let msg = String(typeof textOverride === 'string' ? textOverride : inp.value).trim();
        if (ATT.some((a) => a.busy)) { showToast('Wait a moment — the file is still being read'); return; }
        const att = ATT.slice(); if (!msg && !att.length) return;
        const imgs = att.filter((a) => a.k === 'img').map((a) => a.url), files = att.filter((a) => a.k === 'file');
        if (!msg) msg = imgs.length && !files.length ? 'Please look at this picture carefully and help me with it: read any text, explain what it shows, solve any task step by step and correct any English.' : 'Please read the attached file carefully, summarise it and explain the most important points.';
        aiInit(); inp.value = ''; aiGrow(inp); ATT = []; prev();
        const chat = aiChatObj(); if (!chat.pm) chat.pm = SET().pm;
        const m = { r: 'u', t: msg };
        if (att.length) m.att = att.map((a) => ({ k: a.k, n: a.n, info: a.info || '' }));
        if (files.length) { const ft = files.map((a) => `<<<FILE ${a.n}${a.info ? ' (' + a.info + ')' : ''}\n${a.ft}\nFILE>>>`).join('\n\n'); m.ft = ft.slice(0, KEEP_CHARS); LIVE.set(m, Object.assign(LIVE.get(m) || {}, { ft: ft.slice(0, FILE_CHARS + 2000) })); }
        if (imgs.length) LIVE.set(m, Object.assign(LIVE.get(m) || {}, { imgs }));
        const st = $('ai-chat-stream'); const w = st && st.querySelector('.ai-welcome'); if (w) w.remove();
        chat.msgs.push(m); chat.ts = Date.now(); paint(chat, m, chat.msgs.length - 1);
        if (!chat.saved) { chat.saved = 1; chat.title = aiTitleOf(msg); chat.mode = 'tutor'; aiChats().unshift(chat); aiDraft = null; trim(); titleBar(); if (DOCK) drawRender(); }
        pfSave();
        if (!aiReady()) { aiAdd('assistant', aiErrText({ code: 'noai' }), true); aiSetupOpen(); return; }
        await answer(chat, PIC_ASK.test(msg));
    };
    async function answer(chat, wantPics) {
        const st = $('ai-chat-stream');
        // the follow-up chips belong to the newest answer only
        chat.msgs.forEach((x, i) => { if (x.nx && x.r === 'a') { const d = st && st.querySelector(`.ai-m[data-i="${i}"] .ax-nx`); if (d) d.remove(); } });
        const typing = aiAdd('assistant', '…', true); typing.querySelector('.ai-b').className = 'ai-b'; typing.querySelector('.ai-b').innerHTML = `<div class="ai-typing"><i></i><i></i><i></i></div><span class="ax-think">${SET().q === 'fast' ? 'Thinking…' : 'Thinking carefully…'}</span>`;
        st.scrollTop = st.scrollHeight;
        aiBusy = true; const sb = $('ai-send'); busyUi(true);
        AB = new AbortController(); STOPPED = false;
        try {
            let out;
            try { out = await ask(chat); } catch (e) { if (STOPPED) throw { code: 'stopped' }; if (e && e.name === 'AbortError') throw { code: 'timeout' }; throw e; }
            if (STOPPED) throw { code: 'stopped' };
            const o = parse(out);
            typing.remove();
            const a = { r: 'a', t: o.text || '…' }; if (o.next.length) a.nx = o.next;
            chat.msgs.push(a); chat.msgs = chat.msgs.slice(-80); chat.ts = Date.now();
            if (o.title && chat.msgs.filter((x) => x.r === 'u').length === 1 && !chat.named) { const em = /^\p{Extended_Pictographic}️?/u.exec(o.title); chat.ic = em ? em[0] : ''; chat.title = o.title.replace(/^\p{Extended_Pictographic}️?\s*/u, '').slice(0, 48) || chat.title; titleBar(); }
            pfSave(); const i = chat.msgs.indexOf(a); const d = paint(chat, a, i); reveal(d);
            if (d && st) { const top = d.getBoundingClientRect().top - st.getBoundingClientRect().top + st.scrollTop - 12; st.scrollTop = Math.min(top, st.scrollHeight); }
            try { pfFeed('ai', 'Practised with AI Tutor'); } catch (e) { }
            /* the text is in: the learner can type again while pictures load in the background */
            aiBusy = false; AB = null; busyUi(false);
            (async () => { try { let qs = o.imgs; if (!qs.length && wantPics) { const q = (chat.msgs[i - 1] || {}).t || ''; qs = await askQueries(q, a.t.slice(0, 1500)); } if (qs && qs.length) picsFor(chat, a, qs); } catch (x) { } })();
            if (drawerOpen()) drawRender();
        } catch (e) {
            typing.remove();
            if (e && e.code === 'stopped') { aiBusy = false; AB = null; busyUi(false); const n = aiAdd('assistant', 'Stopped. Tap “Try again” for a new answer.', true); if (n) { n.classList.add('tu-stopped'); n.querySelector('.ai-b').insertAdjacentHTML('beforeend', '<button type="button" class="ax-retry" onclick="AX.retry(this)"><i class="fa-solid fa-rotate-right"></i> Try again</button>'); } return; }
            if (e && e.code === 'timeout') e = { code: 'net' };
            const eb = aiAdd('assistant', aiErrText(e), true); if (eb) eb.querySelector('.ai-b').insertAdjacentHTML('beforeend', '<button type="button" class="ax-retry" onclick="AX.retry(this)"><i class="fa-solid fa-rotate-right"></i> Try again</button>'); pfSave(); if (e && (e.code === 'key' || e.code === 'noai')) aiSetupOpen();
        }
        aiBusy = false; AB = null; busyUi(false); const inp = $('ai-chat-input'); if (inp && matchMedia('(pointer:fine)').matches) inp.focus();
    }
    /* the send button turns into a stop button while the AI is writing */
    function busyUi(on) {
        const b = $('ai-send'); if (!b) return;
        b.disabled = false; b.classList.toggle('tu-stop', !!on);
        b.setAttribute('aria-label', on ? 'Stop the answer' : 'Send');
        b.innerHTML = on ? '<i class="fa-solid fa-stop"></i>' : '<i class="fa-solid fa-arrow-up"></i>';
        const v = $('view-ai-chat'); if (v) v.classList.toggle('tu-busy', !!on);
    }
    /* a new answer comes in block by block (headings, paragraphs, lists, tables), quickly and smoothly */
    function reveal(d) {
        if (!d || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const box = d.querySelector('.ax-ans'); if (!box) return;
        const kids = Array.from(box.children).slice(0, 40), step = Math.max(28, Math.min(70, 900 / Math.max(1, kids.length)));
        kids.forEach((k, n) => { k.style.setProperty('--tu-d', Math.round(n * step) + 'ms'); k.classList.add('tu-rv'); });
        const acts = d.querySelectorAll('.ax-acts,.ax-nx'); acts.forEach((k) => { k.style.setProperty('--tu-d', Math.round(kids.length * step) + 'ms'); k.classList.add('tu-rv'); });
        setTimeout(() => { kids.concat(Array.from(acts)).forEach((k) => { k.classList.remove('tu-rv'); k.style.removeProperty('--tu-d'); }); }, kids.length * step + 900);
    }
    function trim() { const L = aiChats(); if (L.length <= 80) return; const keep = L.filter((c) => c.pin), rest = L.filter((c) => !c.pin).sort((a, b) => b.ts - a.ts).slice(0, Math.max(0, 80 - keep.length)); state.user.aiChats = keep.concat(rest); }

    /* ---------- the side panel ---------- */
    let DV = 'main', menuFor = null, DOCK = false;
    const drawerOpen = () => { const d = $('ax-dr'); return !!(d && d.classList.contains('open')); };
    /* wide screens (tablet landscape, computer): the chat list stays docked on the left, like a desktop chat app */
    const wideMQ = matchMedia('(min-width: 1000px)');
    function dockSync() {
        const pane = $('ai-p-tutor'); if (!pane) return;
        let d = $('ax-dr');
        if (wideMQ.matches) {
            if (!d) { d = document.createElement('div'); d.id = 'ax-dr'; d.className = 'ax-dr'; d.innerHTML = '<div class="ax-dbg" onclick="AX.close()"></div><aside class="ax-dp" aria-label="Chats and settings"></aside>'; }
            if (d.parentNode !== pane) pane.insertBefore(d, pane.firstChild);
            const was = DOCK; DOCK = true; d.classList.add('dock', 'open'); pane.classList.add('tu-dock');
            if (!was) { try { pane.classList.toggle('tu-col', !!localStorage.getItem('tu_col')); } catch (e) { } }
            document.documentElement.classList.remove('ax-lock');
            if (!was) DV = 'main';
            drawRender();
        } else if (DOCK) {
            DOCK = false; pane.classList.remove('tu-dock', 'tu-col');
            if (d) { d.classList.remove('dock', 'open'); document.body.appendChild(d); }
        }
    }
    let dockRaf = 0; wideMQ.addEventListener ? wideMQ.addEventListener('change', () => { cancelAnimationFrame(dockRaf); dockRaf = requestAnimationFrame(dockSync); }) : wideMQ.addListener(dockSync);
    function drOpen() {
        if (DOCK) { AX.dockToggle(); return; }
        let d = $('ax-dr');
        if (!d) { d = document.createElement('div'); d.id = 'ax-dr'; d.className = 'ax-dr'; d.innerHTML = '<div class="ax-dbg" onclick="AX.close()"></div><aside class="ax-dp" role="dialog" aria-modal="true" aria-label="AI menu"></aside>'; document.body.appendChild(d); }
        DV = 'main'; menuFor = null; drawRender(); requestAnimationFrame(() => d.classList.add('open')); document.documentElement.classList.add('ax-lock');
        try { history.pushState({ axdr: 1 }, ''); } catch (e) { }
    }
    function drClose(fromPop) { if (DOCK) return; const d = $('ax-dr'); if (!d || !d.classList.contains('open')) return; d.classList.remove('open'); document.documentElement.classList.remove('ax-lock'); if (!fromPop) { try { if (history.state && history.state.axdr) history.back(); } catch (e) { } } }
    addEventListener('popstate', () => { const lb = $('ax-lb'); if (lb && lb.classList.contains('open') && !(history.state && history.state.axlb)) { lb.classList.remove('open'); return; } if (drawerOpen() && !(history.state && history.state.axdr)) drClose(true); });
    window.aiHistOpen = drOpen; window.aiHistClose = () => drClose(false); window.aiHistRender = () => { if (drawerOpen()) drawRender(); };
    function groupOf(ts) { const d = new Date(ts), t = new Date(); t.setHours(0, 0, 0, 0); const day = 864e5; if (d >= t) return 'Today'; if (d >= t - day) return 'Yesterday'; if (d >= t - 7 * day) return 'Previous 7 days'; if (d >= t - 30 * day) return 'Previous 30 days'; return 'Earlier'; }
    function chatRow(c) {
        const last = c.msgs[c.msgs.length - 1], sn = last ? String(last.t).replace(/[*#`>|_]/g, '').replace(/\s+/g, ' ').slice(0, 64) : '';
        const p = PERS[persOf(c)], on = c.id === aiCurId;
        return `<div class="ax-ci ${on ? 'on' : ''}"><button type="button" class="ax-cm" onclick="AX.open('${c.id}')"><span class="ax-cic">${E(c.ic || p.ic)}</span><span class="ax-ctx"><b>${E(c.title)}</b><small>${E(sn)}</small></span>${c.pin ? '<i class="fa-solid fa-thumbtack ax-pin"></i>' : ''}</button>
            <button type="button" class="ax-cmore" onclick="AX.menu('${c.id}')" aria-label="More"><i class="fa-solid fa-ellipsis"></i></button>
            ${menuFor === c.id ? `<div class="ax-cmn"><button type="button" onclick="AX.pin('${c.id}')"><i class="fa-solid fa-thumbtack"></i> ${c.pin ? 'Unpin' : 'Pin'}</button><button type="button" onclick="AX.rename('${c.id}')"><i class="fa-solid fa-pen"></i> Rename</button><button type="button" onclick="AX.share('${c.id}')"><i class="fa-solid fa-share-nodes"></i> Share</button><button type="button" class="del" onclick="AX.del('${c.id}')"><i class="fa-regular fa-trash-can"></i> Delete</button></div>` : ''}</div>`;
    }
    function drawRender() {
        const P = document.querySelector('#ax-dr .ax-dp'); if (!P) return;
        const L = aiChats(), s = SET(), q = ((($('ax-dq') || {}).value) || '').trim().toLowerCase();
        if (DV === 'saved') {
            const saved = []; L.forEach((c) => c.msgs.forEach((m, i) => { if (m.bm && m.r === 'a') saved.push({ c, m, i }); }));
            P.innerHTML = `<div class="ax-dh"><button type="button" class="ax-db" onclick="AX.view('main')" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><b>Saved answers</b><button type="button" class="ax-db" onclick="AX.close()" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
                <div class="ax-dbody">${saved.length ? saved.map((x) => `<button type="button" class="ax-sv" onclick="AX.open('${x.c.id}',${x.i})"><small>${E(x.c.ic || PERS[persOf(x.c)].ic)} ${E(x.c.title)}</small><span>${E(String(x.m.t).replace(/[*#`>|]/g, '').replace(/\s+/g, ' ').slice(0, 180))}</span></button>`).join('') : '<div class="ax-empty"><i class="fa-regular fa-bookmark"></i><p>Tap “Save” under any answer to keep it here.</p></div>'}</div>`;
            return;
        }
        const list = L.slice().sort((a, b) => b.ts - a.ts).filter((c) => !q || (c.title + ' ' + c.msgs.map((m) => m.t).join(' ')).toLowerCase().includes(q));
        const groups = {}; const order = ['Pinned', 'Today', 'Yesterday', 'Previous 7 days', 'Previous 30 days', 'Earlier'];
        list.forEach((c) => { const g = c.pin ? 'Pinned' : groupOf(c.ts); (groups[g] = groups[g] || []).push(c); });
        const nSaved = L.reduce((n, c) => n + c.msgs.filter((m) => m.bm).length, 0), nMsg = L.reduce((n, c) => n + c.msgs.length, 0);
        const seg = (k, opts) => `<div class="ax-seg">${opts.map(([v, t]) => `<button type="button" class="${s[k] === v ? 'on' : ''}" onclick="AX.set('${k}','${v}')">${t}</button>`).join('')}</div>`;
        const cur = aiChatObj();
        const hadFocus = document.activeElement && document.activeElement.id === 'ax-dq', qv = (($('ax-dq') || {}).value) || '';
        P.innerHTML = `<div class="ax-dh"><div class="ax-brand">${aiCoreHtml(false)}<span><b>LunaRise AI</b><small>${L.length} chat${L.length === 1 ? '' : 's'} · ${nMsg} messages</small></span></div><button type="button" class="ax-db" onclick="AX.close()" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
            <div class="ax-dbody">
            <button type="button" class="ax-new" onclick="AX.newChat()"><i class="fa-solid fa-pen-to-square"></i> New chat</button>
            <label class="ax-ds"><i class="fa-solid fa-magnifying-glass"></i><input id="ax-dq" class="lq-raw" placeholder="Search chats" value="${E(qv)}" oninput="AX.find()"></label>
            <div class="ax-dl">${list.length ? order.filter((g) => groups[g]).map((g) => `<div class="ax-g">${g === 'Pinned' ? '<i class="fa-solid fa-thumbtack"></i> ' : ''}${g}</div>` + groups[g].map(chatRow).join('')).join('') : `<div class="ax-empty"><i class="fa-regular fa-comments"></i><p>${q ? 'No chats match.' : 'Your chats will be saved here, named by their topic.'}</p></div>`}</div>
            <div class="ax-g">Tools</div>
            <button type="button" class="ax-tool" onclick="AX.view('saved')"><span class="ax-ti" style="--c:#f59e0b"><i class="fa-solid fa-bookmark"></i></span><span><b>Saved answers</b><small>${nSaved} saved</small></span><i class="fa-solid fa-chevron-right"></i></button>
            <div class="ax-box"><div class="ax-bh"><i class="fa-solid fa-wand-magic-sparkles"></i> Mode for this chat</div><div class="ax-modes">${Object.keys(PERS).map((k) => `<button type="button" class="${persOf(cur) === k ? 'on' : ''}" onclick="AX.mode('${k}')"><span><i class="fa-solid ${PERS[k].fa}"></i></span><b>${PERS[k].n}</b><small>${PERS[k].d}</small></button>`).join('')}</div></div>
            <div class="ax-box"><div class="ax-bh"><i class="fa-solid fa-sliders"></i> Answers</div>
              <div class="ax-row"><span>Brain</span>${seg('q', [['smart', 'Smart'], ['fast', 'Fast']])}</div>
              <div class="ax-row"><span>Length</span>${seg('len', [['long', 'Detailed'], ['short', 'Short']])}</div>
              <div class="ax-row"><span>Pictures</span>${seg('pics', [['auto', 'When useful'], ['ask', 'When I ask']])}</div></div>
            <div class="ax-two"><button type="button" class="ax-tool sm" onclick="AX.share()"><i class="fa-solid fa-share-nodes"></i> Share this chat</button><button type="button" class="ax-tool sm" onclick="AX.copyChat()"><i class="fa-regular fa-copy"></i> Copy this chat</button></div>
            <button type="button" class="ax-delall" onclick="AX.delAll()"><i class="fa-regular fa-trash-can"></i> Delete all chats</button>
            </div>`;
        if (hadFocus) { const i = $('ax-dq'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } } }
    }
    function chatText(c) { return (c.ic ? c.ic + ' ' : '') + c.title + '\n' + new Date(c.ts).toLocaleString() + '\n\n' + c.msgs.map((m) => (m.r === 'u' ? 'You: ' : 'LunaRise AI: ') + String(m.t).replace(/\*\*/g, '')).join('\n\n'); }
    async function copyText(t, okMsg) { try { await navigator.clipboard.writeText(t); showToast(okMsg || 'Copied'); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); showToast(okMsg || 'Copied'); } catch (er) { showToast('Could not copy'); } a.remove(); } }

    /* ---------- composer: + (camera, photos, files) ---------- */
    function composer() {
        const row = document.querySelector('#view-ai-chat .ai-inrow'); if (!row || row.dataset.ax) return; row.dataset.ax = 1;
        const old = row.querySelector('button[onclick*="ai-file"]');
        const fi = $('ai-file'); if (fi) { fi.multiple = true; fi.setAttribute('onchange', ''); fi.onchange = function () { pickFiles(this.files); this.value = ''; }; }
        const html = `<div class="ax-plus"><button type="button" class="ai-ib ax-pb" onclick="AX.plus()" aria-label="Add photo or file" aria-expanded="false"><i class="fa-solid fa-plus"></i></button>
            <div class="ax-pm" id="ax-pm" hidden><button type="button" onclick="AX.pick('cam')"><i class="fa-solid fa-camera"></i><span><b>Take a photo</b><small>Use the camera</small></span></button><button type="button" onclick="AX.pick('img')"><i class="fa-solid fa-image"></i><span><b>Photos</b><small>Up to ${MAX_IMG} pictures</small></span></button><button type="button" onclick="AX.pick('doc')"><i class="fa-solid fa-paperclip"></i><span><b>File</b><small>PDF, Word, PowerPoint, text</small></span></button></div>
            <input id="ax-cam" type="file" accept="image/*" capture="environment" hidden><input id="ax-doc" type="file" accept=".pdf,.docx,.pptx,.txt,.md,.csv,.json,.html,.htm,.xml,.js,.ts,.py,.java,.c,.cpp,.cs,.php,.sql,.srt,application/pdf,text/*" multiple hidden></div>`;
        if (old) old.outerHTML = html; else row.insertAdjacentHTML('afterbegin', html);
        $('ax-cam').onchange = function () { pickFiles(this.files); this.value = ''; };
        $('ax-doc').onchange = function () { pickFiles(this.files); this.value = ''; };
        const z = $('ai-dropzone'); if (z && !z.dataset.ax) { z.dataset.ax = 1; z.addEventListener('drop', (e) => { const fs = e.dataTransfer && e.dataTransfer.files; if (fs && fs.length > 1) { e.preventDefault(); e.stopImmediatePropagation(); z.classList.remove('drag'); pickFiles(fs); } }, true); }
        const top = document.querySelector('#view-ai-chat .ai-top button[onclick="aiHistOpen()"]'); if (top) { top.innerHTML = '<i class="fa-solid fa-bars-staggered"></i>'; top.setAttribute('aria-label', 'Menu and chat history'); top.classList.add('ax-menu'); }
        const inp = $('ai-chat-input'); if (inp && !inp.placeholder) inp.placeholder = 'Ask anything…';
        const sb = $('ai-send'); if (sb && !sb.dataset.tu) { sb.dataset.tu = 1; sb.removeAttribute('onclick'); sb.type = 'button'; sb.setAttribute('aria-label', 'Send'); sb.addEventListener('click', () => { if (aiBusy) AX.stop(); else sendChatMessage(); }); }
        if (z) z.addEventListener('scroll', () => { if (z.scrollLeft) z.scrollLeft = 0; }, { passive: true });   // its glow is wider than the card: never let it slide sideways
        document.addEventListener('click', (e) => { const pm = $('ax-pm'); if (pm && !pm.hidden && !e.target.closest('.ax-plus')) plusMenu(false); });
    }
    function plusMenu(on) { const pm = $('ax-pm'), b = document.querySelector('.ax-pb'); if (!pm) return; pm.hidden = on == null ? !pm.hidden : !on; if (b) b.setAttribute('aria-expanded', String(!pm.hidden)); }
    window.aiPaste = function (e) { const fs = Array.from((e.clipboardData || {}).items || []).filter((x) => x.kind === 'file').map((x) => x.getAsFile()).filter(Boolean); if (fs.length) { e.preventDefault(); pickFiles(fs); } };
    const enter0 = window.aiEnter, init0 = window.aiInit;
    if (typeof enter0 === 'function') window.aiEnter = function () { const r = enter0.apply(this, arguments); composer(); titleBar(); dockSync(); return r; };
    if (typeof init0 === 'function') window.aiInit = function () { const r = init0.apply(this, arguments); composer(); return r; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', composer); else composer();

    /* ---------- the welcome screen: a greeting, the six modes and ideas for the chosen mode ---------- */
    const SUG = {
        tutor: [{ fa: 'fa-spell-check', t: 'Fix my sentence', d: 'Grammar, words and style', fill: 'Please correct my English and explain each change: ' },
            { fa: 'fa-scale-balanced', t: 'Compare two tenses', d: 'With a clear table', send: 'Compare present perfect and past simple in a table: form, use, time words and two examples each.' },
            { fa: 'fa-lightbulb', t: 'Explain anything', d: 'Any subject, step by step', fill: 'Explain simply: ' },
            { fa: 'fa-camera', t: 'Photo of homework', d: 'I read it and help', photo: 1 }],
        homework: [{ fa: 'fa-camera', t: 'Photo of a task', d: 'Solved step by step', photo: 1 },
            { fa: 'fa-square-root-variable', t: 'Maths problem', d: 'Every step explained', fill: 'Solve step by step: ' },
            { fa: 'fa-flask', t: 'Science question', d: 'Clear and correct', fill: 'Help me with this science question: ' },
            { fa: 'fa-file-lines', t: 'Check my essay', d: 'Mistakes and a better version', fill: 'Check my essay, list the mistakes in a table and give an improved version:\n\n' }],
        teacher: [{ fa: 'fa-layer-group', t: 'Conditionals', d: 'Zero to third, in one table', send: 'Teach me all English conditionals (zero, first, second, third, mixed) with a summary table and examples.' },
            { fa: 'fa-shuffle', t: 'Passive voice', d: 'Every tense, with a table', send: 'Teach me the passive voice in every tense with a table of forms and real examples.' },
            { fa: 'fa-list-check', t: 'Articles a / an / the', d: 'Rules and common mistakes', send: 'Teach me when to use a, an, the and no article, with a rules table and common mistakes.' },
            { fa: 'fa-book', t: 'Any topic', d: 'A full lesson', fill: 'Give me a full lesson on: ' }],
        speaking: [{ fa: 'fa-microphone-lines', t: 'Part 1 interview', d: 'Short questions about you', send: "Let's practise IELTS Speaking Part 1. Act as the examiner and ask me the first question." },
            { fa: 'fa-id-card', t: 'Part 2 cue card', d: '1–2 minute long turn', send: 'Give me an IELTS Speaking Part 2 cue card and time me: I will answer in my next message.' },
            { fa: 'fa-comments', t: 'Part 3 discussion', d: 'Deeper questions', send: "Let's practise IELTS Speaking Part 3. Ask me one discussion question." },
            { fa: 'fa-chart-simple', t: 'Band score table', d: 'What each band needs', send: 'Show the IELTS Speaking band descriptors for bands 5 to 8 in a simple table.' }],
        vocab: [{ fa: 'fa-magnifying-glass', t: 'Explain a word', d: 'Meaning, level, examples', fill: 'Explain the word: ' },
            { fa: 'fa-arrows-left-right', t: 'Synonyms', d: 'Which one to use, in a table', fill: 'Give me synonyms of this word in a table with the difference and an example: ' },
            { fa: 'fa-link', t: 'Collocations', d: 'Words that go together', fill: 'Give me common collocations with: ' },
            { fa: 'fa-star', t: 'Topic words', d: 'Useful IELTS vocabulary', fill: 'Give me 15 useful IELTS words for the topic: ' }],
        translate: [{ fa: 'fa-language', t: 'Translate a text', d: 'Natural, with notes', fill: 'Translate naturally: ' },
            { fa: 'fa-comment-dots', t: 'How do I say…', d: 'In natural English', fill: 'How do I say this in natural English: ' },
            { fa: 'fa-envelope', t: 'Formal letter', d: 'Polite and correct', fill: 'Translate this into a polite formal English letter: ' },
            { fa: 'fa-table', t: 'Phrase table', d: 'Everyday phrases', send: 'Give me 12 everyday English phrases with translations in a table.' }]
    };
    window.aiWelcome = function () {
        const st = $('ai-chat-stream'); if (!st || st.querySelector('.ai-m')) return;
        let w = st.querySelector('.ai-welcome'); if (!w) { w = document.createElement('div'); w.className = 'ai-welcome tu-wel'; st.appendChild(w); }
        const c = aiChatObj(), k = c.pm && PERS[c.pm] ? c.pm : SET().pm, mode = PERS[k] ? k : 'tutor';
        const h = new Date().getHours(), hi = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
        const nm = String((state.user && state.user.firstName) || '').trim().split(/\s+/)[0];
        w.innerHTML = `<div class="tu-hero"><div class="tu-mark" aria-hidden="true"><i class="fa-solid fa-moon"></i></div><h3>${E(hi)}${nm ? ', ' + E(nm) : ''}</h3><p>Ask about English, IELTS, homework or any subject. Pick a mode or just type.</p></div>
            <div class="tu-modes" role="tablist" aria-label="Mode">${Object.keys(PERS).map((x) => `<button type="button" role="tab" aria-selected="${x === mode}" class="${x === mode ? 'on' : ''}" onclick="AX.wmode('${x}')"><i class="fa-solid ${PERS[x].fa}"></i><span>${E(PERS[x].n)}</span></button>`).join('')}</div>
            <div class="tu-sugs">${SUG[mode].map((x, n) => `<button type="button" class="tu-sug" style="--d:${n * 50}ms" onclick="AX.sug(${n})"><span class="tu-si"><i class="fa-solid ${x.fa}"></i></span><span class="tu-st"><b>${E(x.t)}</b><small>${E(x.d)}</small></span><i class="fa-solid fa-arrow-right tu-sa" aria-hidden="true"></i></button>`).join('')}</div>`;
    };
    function curMode() { const c = aiChatObj(); return c.pm && PERS[c.pm] ? c.pm : (PERS[SET().pm] ? SET().pm : 'tutor'); }

    /* ---------- public actions ---------- */
    const at = (i) => { const c = aiChatObj(); return [c, c.msgs[i]]; };
    window.AX = {
        lb: lightbox, lbClose() { const el = $('ax-lb'); if (el && el.classList.contains('open')) { el.classList.remove('open'); try { if (history.state && history.state.axlb) history.back(); } catch (e) { } } },
        retry(b) { if (aiBusy) return; const m = b && b.closest('.ai-m'); if (m) m.remove(); const c = aiChatObj(), last = c.msgs[c.msgs.length - 1]; if (last && last.r === 'u') answer(c, PIC_ASK.test(last.t)); },
        say(i) { const [, m] = at(i); if (!m || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); const t = String(m.t).replace(/```[\s\S]*?```/g, ' ').replace(/[*`#>|_]/g, '').replace(/\p{Extended_Pictographic}/gu, ''); const u = new SpeechSynthesisUtterance(t.slice(0, 1600)); u.lang = aiLang() === 'en' ? 'en-US' : (trL(aiLang()).sp || 'en-US'); u.rate = .97; speechSynthesis.speak(u); },
        copy(i) { const [, m] = at(i); if (m) copyText(String(m.t), 'Answer copied'); },
        save(i) { const [c, m] = at(i); if (!m) return; m.bm = m.bm ? 0 : 1; pfSave(); paint(c, m, i); showToast(m.bm ? '🔖 Saved — find it in the menu' : 'Removed from saved'); },
        pics(i) { const [c, m] = at(i); if (!m || m.galq) return; const q = (c.msgs[i - 1] || {}).t || ''; m.galq = ['…']; paint(c, m, i); askQueries(q, String(m.t).slice(0, 1500)).then((qs) => { if (!qs.length) qs = [String(q).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 4).join(' ')].filter(Boolean); if (!qs.length) { m.galq = null; m.gal = []; paint(c, m, i); return; } picsFor(c, m, qs); }); },
        again() { if (aiBusy) return; const c = aiChatObj(); const last = c.msgs[c.msgs.length - 1]; if (!last || last.r !== 'a') return; c.msgs.pop(); const st = $('ai-chat-stream'), d = st && st.querySelector(`.ai-m[data-i="${c.msgs.length}"]`); if (d) d.remove(); answer(c, false); },
        next(k) { const c = aiChatObj(), last = c.msgs[c.msgs.length - 1]; const q = last && last.nx && last.nx[k]; if (q) sendChatMessage(q); },
        rm(k) { ATT.splice(k, 1); prev(); },
        plus() { plusMenu(); },
        pick(w) { plusMenu(false); const el = $(w === 'cam' ? 'ax-cam' : w === 'doc' ? 'ax-doc' : 'ai-file'); if (el) el.click(); },
        close() { drClose(false); },
        view(v) { DV = v; drawRender(); },
        find() { drawRender(); },
        newChat() { drClose(false); if (aiBusy) return; const c = aiChatObj(); if (!c.msgs.length) { const i = $('ai-chat-input'); if (i) i.focus(); return; } aiCurId = null; aiDraft = null; render(); },
        open(id, i) { if (aiBusy) return; const c = aiChats().find((x) => x.id === id); if (!c) return; aiCurId = id; aiDraft = null; render(); drClose(false); if (i != null) setTimeout(() => { const d = document.querySelector(`#ai-chat-stream .ai-m[data-i="${i}"]`); if (d) { d.scrollIntoView({ block: 'start' }); d.classList.add('ax-flash'); setTimeout(() => d.classList.remove('ax-flash'), 1600); } }, 60); },
        menu(id) { menuFor = menuFor === id ? null : id; drawRender(); },
        pin(id) { const c = aiChats().find((x) => x.id === id); if (!c) return; c.pin = c.pin ? 0 : 1; menuFor = null; pfSave(); drawRender(); },
        rename(id) { const c = aiChats().find((x) => x.id === id); if (!c) return; const n = prompt('Chat name', c.title); if (n == null) return; c.title = aiTitleOf(n) || c.title; c.named = 1; menuFor = null; pfSave(); titleBar(); drawRender(); },
        del(id) { const L = aiChats(), i = L.findIndex((x) => x.id === id); if (i < 0) return; if (!confirm('Delete “' + L[i].title + '”?')) return; L.splice(i, 1); pfSave(); if (aiCurId === id) { aiCurId = null; aiDraft = null; render(); } menuFor = null; drawRender(); },
        delAll() { if (!confirm('Delete all saved chats? This cannot be undone.')) return; state.user.aiChats = []; pfSave(); aiCurId = null; aiDraft = null; render(); drawRender(); },
        share(id) { const c = id ? aiChats().find((x) => x.id === id) : aiChatObj(); if (!c || !c.msgs.length) { showToast('This chat is empty'); return; } const t = chatText(c); menuFor = null; if (navigator.share) navigator.share({ title: c.title, text: t }).catch(() => { }); else copyText(t, 'Chat copied — paste it anywhere'); },
        copyChat() { const c = aiChatObj(); if (!c.msgs.length) { showToast('This chat is empty'); return; } copyText(chatText(c), 'Chat copied'); },
        copyCode(b) { const c = b.closest('.ax-code'); if (c) copyText(c.querySelector('code').textContent, 'Code copied'); },
        set(k, v) { setSet(k, v); drawRender(); },
        mode(k) { if (!PERS[k]) return; const c = aiChatObj(); c.pm = k; setSet('pm', k); pfSave(); titleBar(); drawRender(); showToast(PERS[k].n + ' mode'); if (!c.msgs.length) render(); },
        wmode(k) { if (!PERS[k]) return; const c = aiChatObj(); c.pm = k; setSet('pm', k); titleBar(); window.aiWelcome(); if (DOCK) drawRender(); },
        sug(n) { const x = (SUG[curMode()] || [])[n]; if (!x) return; if (x.photo) { const f = $('ai-file'); if (f) f.click(); return; } if (x.send) { sendChatMessage(x.send); return; } const i = $('ai-chat-input'); if (!i) return; i.value = x.fill; aiGrow(i); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } },
        stop() { if (!aiBusy || !AB) return; STOPPED = true; try { AB.abort(); } catch (e) { } },
        edit(i) { if (aiBusy) return; const c = aiChatObj(), m = c.msgs[i]; if (!m || m.r !== 'u') return; const inp = $('ai-chat-input'); c.msgs = c.msgs.slice(0, i); c.ts = Date.now(); pfSave(); render(); if (inp) { inp.value = String(m.t || ''); aiGrow(inp); inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { } } },
        dockToggle() { const p = $('ai-p-tutor'); if (!p) return; const col = !p.classList.contains('tu-col'); p.classList.toggle('tu-col', col); try { localStorage.setItem('tu_col', col ? '1' : ''); } catch (e) { } },
        _parse: parse, _md: md, _find: findPics, _read: readFile, _dock: () => DOCK
    };
})();
