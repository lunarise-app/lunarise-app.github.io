
/* ===== Mock Studio expansion (v68): Listening + Reading mocks 39–80 for IELTS and CEFR.
   Each new mock is ORIGINAL (written by the AI in exactly the same format as the hand-made mocks, never copied from a real paper),
   built around topics that test-takers reported in 2026. A mock is written once, the first time anyone opens it,
   checked by code (structure, number of questions, every answer really in the audio / text), then saved for everyone
   (Firebase mk/v1, write-once) and on this device (lrIDB). Also: reading highlighter (like the computer-delivered exam),
   "next new test" button and a 2026 badge. ===== */
(function () {
    'use strict';
    if (window.LRMK) return;
    const VER = 'v1', FIRST = 39, LAST = 80;
    const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const idb = () => (typeof lrIDB !== 'undefined' && lrIDB) ? lrIDB : null;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const low = (s) => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

    /* ---------- 2026 topics (from topics test-takers reported in 2026 + the big events of 2026) ---------- */
    const S1 = ['booking tickets for a FIFA World Cup 2026 fan zone', 'registering for an e-scooter sharing scheme', 'joining a community repair café', 'signing up for a coding club for teenagers', 'booking a viewing trip for the August 2026 solar eclipse in Spain', 'ordering a weekly vegetable box', 'enrolling on an evening AI skills course', 'arranging a heat pump installation', 'booking a co-working desk', 'joining a running club for beginners', 'registering a new electric car charger at home', 'booking a pet-sitter for a holiday', 'applying to volunteer at the Glasgow 2026 Commonwealth Games', 'joining a book club at a local café', 'booking a family photography session', 'reporting a problem with a smart meter', 'renting a bike for a cycling holiday', 'signing up for a language exchange app meet-up', 'booking a stand at a weekend craft market', 'joining a climbing wall for the first time', 'ordering a made-to-measure desk', 'registering a child for a robotics holiday camp', 'booking a guided night walk to see stars', 'joining a community choir', 'applying for a student discount railcard', 'booking a hotel for a work conference', 'enrolling in first-aid training', 'hiring equipment for a garden party', 'joining a tool library', 'booking a cookery class on plant-based food', 'signing up for a ‘digital detox’ weekend retreat', 'ordering school uniform online and changing a size', 'booking a removal van for a student move', 'registering at a new dental practice', 'renting a holiday flat for the Winter Olympics', 'joining a park-run volunteer team', 'booking swimming lessons for adults', 'arranging a home energy check', 'joining a film society', 'ordering a cake for a graduation party', 'booking a kayak tour', 'registering for a city marathon'];
    const S2 = ['a guide introducing a new wildlife bridge over a motorway', 'a radio talk about the 2026 solar eclipse viewing events', 'a talk to volunteers at a beach clean-up', 'an introduction to a new public library with a maker space', 'a manager welcoming new staff at a World Cup fan festival', 'a talk about changes to a town’s recycling collections', 'a guide at a rewilded country estate', 'a podcast about saving money on household energy', 'a talk about a new city bike-sharing scheme', 'an introduction to a community food garden', 'a talk for parents about children’s screen time', 'a guide at a newly opened science centre', 'an announcement about a car-free day in the city centre', 'a talk about a sleep-better programme at a gym', 'a radio programme about volunteering at the Commonwealth Games', 'a talk introducing a repair café', 'a guide on a street-art walking tour', 'a talk to new residents about a smart housing estate', 'a museum guide introducing an exhibition on space travel', 'a talk about a summer reading challenge for children', 'an orientation talk at a university open day', 'a talk about a new electric bus network', 'a radio talk about a local food festival', 'an introduction to a coastal path restoration project', 'a talk for tourists on a river cruise', 'a manager talking to café staff about reducing waste', 'a talk about a new climbing and adventure park', 'a talk about a town’s tree-planting programme', 'an introduction to an online learning platform for adults', 'a talk about a heritage railway', 'a guide at a vertical farm', 'a talk about a charity cycle ride', 'a talk to new members of a sports centre', 'a radio talk on staying cool in a heatwave', 'a guide at a botanical glasshouse', 'a talk about a community energy co-operative', 'an introduction to a new city park built on an old railway', 'a talk to visitors at a dark-sky reserve', 'a talk about safety at a music festival', 'a talk introducing a children’s farm', 'a talk about a new hospital volunteers’ scheme', 'a guide at a recycling centre'];
    const S3 = ['two students planning a presentation on AI tutors', 'a tutor and student discussing a survey on the four-day working week', 'students reviewing a project on microplastics in rivers', 'two students preparing a report on e-scooters in cities', 'a tutor giving feedback on an essay about remote work', 'students discussing a case study on lab-grown meat', 'two students planning research on social media and sleep', 'students analysing data on urban heat and trees', 'a student and a tutor discussing a placement at a tech start-up', 'students preparing a seminar on space debris', 'two students comparing studies on online versus classroom learning', 'students discussing a design for a green roof', 'a tutor and two students discussing a project on fast fashion', 'students planning a survey about cost of living and students', 'two students discussing an experiment on attention and smartphones', 'students evaluating a recycling app they designed', 'two students preparing a talk on rewilding', 'students discussing a report on electric vehicle batteries', 'a tutor and student discussing a dissertation on coral restoration', 'two students planning a documentary about a local market', 'students discussing a business plan for a sustainable café', 'two students reviewing research on bilingual children', 'students preparing a poster on water saving in homes', 'a tutor and student discussing a project on digital money', 'two students analysing a survey about public transport fares', 'students discussing a field trip to a wind farm', 'two students preparing a debate on school mobile phone bans', 'students reviewing research on music and memory', 'a tutor and student discussing a study on ageing populations', 'two students planning research on food delivery apps', 'students discussing a project on noise in cities', 'two students comparing museums’ use of virtual reality', 'students preparing a presentation on the Artemis moon missions', 'a tutor and student discussing a study on gaming and learning', 'two students planning a project on community gardens', 'students discussing a case study of a tourist town', 'two students analysing an experiment on plant growth under LED light', 'students evaluating a campaign about healthy eating', 'a tutor and students discussing a report on sports and wellbeing', 'two students preparing a study of language apps', 'students discussing research on citizen science', 'two students planning a presentation on deep-sea mining'];
    const ACAD = ['how AI chatbots are changing education', 'the science of total solar eclipses', 'microplastics in the human body', 'the four-day working week trials', 'rewilding and the return of the beaver', 'lab-grown meat', 'the Artemis programme and the return to the Moon', 'urban heat islands and street trees', 'the history of the football World Cup', 'deep-sea mining and ocean life', 'how bees navigate', 'quantum computers explained simply', 'the psychology of procrastination', 'vertical farming', 'space debris around the Earth', 'the decline of insect populations', 'electric vehicle batteries and recycling', 'the history of the Winter Olympics', 'sleep and learning in teenagers', 'restoring coral reefs', 'the economics of the gig economy', 'carbon capture technology', 'heat pumps and home heating', 'citizen science projects', 'the language of dolphins', 'ancient trade routes across the desert', 'the science of habits', 'smart cities and data', 'the history of chocolate and cocoa farming', 'the effects of noise on wildlife', 'green roofs and living walls', 'the Great Green Wall of Africa', 'how volcanoes create new land', 'social media and teenage wellbeing', 'the future of nuclear fusion', 'seaweed as food and fuel', 'the psychology of colour in marketing', 'glaciers and melting ice', 'the invention of the printing press', 'bird migration and climate change', 'water scarcity and desalination', 'children learning two languages', 'tiny houses and the housing crisis', 'the history of public libraries', 'the placebo effect', 'mangroves as coastal protection', 'the rise of e-sports', 'ancient Roman engineering', 'drones in farming', 'the science of laughter', 'light pollution and the night sky', 'the history of maps and GPS', 'plant intelligence', 'the economics of happiness', 'wind energy at sea', 'fungi and the ‘wood wide web’', 'ageing populations and work', 'lost languages and how they are saved', 'robots in hospitals', 'the history of the bicycle', 'desert locust swarms', 'the benefits of urban parks', 'recycling textiles', 'memory and the brain', 'the origins of writing', 'earthquake-proof buildings', 'animal intelligence: crows and octopuses', 'tourism and overcrowded cities', 'the science of fermentation', 'self-driving cars and road safety', 'the history of coffee', 'peatlands and carbon', 'nudge theory and behaviour', 'the Silk Road', 'digital detox: does it work?', 'cleaning the oceans of plastic', 'the history of timekeeping', 'artificial sweeteners', 'the return of wolves to Europe', 'music and the developing brain', 'hydrogen as a fuel', 'island species and evolution', 'the history of photography', 'lie detection and the face'];
    const CEF = ['shopping and online orders', 'travel and holidays', 'food and healthy eating', 'school and learning', 'sport and keeping fit', 'technology in daily life', 'the weather and seasons', 'music and concerts', 'animals and pets', 'festivals and celebrations', 'jobs and part-time work', 'cities and transport', 'friends and family', 'films and series', 'the environment at home', 'hobbies and free time', 'health and doctors', 'photography and social media', 'the World Cup 2026', 'nature and parks', 'housing and moving home', 'restaurants and cafés', 'learning new skills', 'volunteering', 'future plans', 'money and saving', 'books and libraries', 'games and apps', 'art and museums', 'clothes and fashion', 'science and space', 'cooking at home', 'sleep and routines', 'neighbours and community', 'cars, bikes and scooters', 'climate and energy', 'languages and travel', 'competitions and prizes', 'workplaces and offices', 'gardens and plants', 'weekend trips', 'phones and screen time'];

    /* ---------- the part recipes ---------- */
    const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
    const RULES = {
        S1: 'Section 1: a natural phone or face-to-face conversation between two people (roles "Name:f"/"Name:m"; A speaks first). 10 form/note lines, each with exactly ONE answer in [[answer|alternative]] (ONE WORD AND/OR A NUMBER), and every answer must be said clearly in that beat\'s dialogue, spelled out letter by letter for names. Include realistic distractors (the speaker first says something, then corrects it). Lines in the dialogue are "A:...|B:...".',
        S2: 'Section 2: a monologue by ONE speaker. kind must be "match". 5 multiple-choice beats [sentence said, question, correct answer, wrong, wrong], then a matching task with 6 or 7 options and exactly 5 items [label, option index, "A:what the speaker says"], plus one distractor line (dsaid) about an option that is not used. Wrong options must be mentioned or plausible, as in the real test.',
        S3: 'Section 3: a discussion between 2 students (and maybe a tutor). Names "Name:f"/"Name:m". 5 multiple-choice beats ["A:...|B:...", question, correct, wrong, wrong] where speakers change their minds or reject an idea, then a matching task: instruction, 6 options, exactly 5 items [label, option index, "C:..." or "A:..."], one distractor line, closing.',
        S4: 'Section 4: an academic lecture by ONE lecturer, about 700 words. Exactly 10 facts [sentence the lecturer says with the answer inside {answer}, note line with [[answer|alternative]]]. Each answer is ONE WORD ONLY and appears exactly inside the spoken sentence.',
        C1: 'CEFR Part 1: exactly 8 very short everyday dialogues ("A:...|B:..."), each [question, dialogue, correct, wrong, wrong]; the wrong options are mentioned in the dialogue too, so the listener must really understand.',
        C2: 'CEFR Part 2: one conversation between two people. [context sentence beginning "Part 2. You will hear ...", opening dialogue, 6 beats ["A:...|B:...", question, correct, wrong, wrong]].',
        C3: 'CEFR Part 3: four different speakers. Write exactly 4 short monologues (40-70 words each), each one clearly about ONE different option (use the option index 0-5) without saying the option word itself. Two options are not used.',
        C5: 'CEFR Part 5: exactly 3 extracts [intro sentence "You hear ...", the speech ("A:..." or a dialogue "A:...|B:..."), [question, correct, wrong, wrong], [question, correct, wrong, wrong]].',
        C6: 'CEFR Part 6: a talk. [topic (short noun phrase), intro sentence, exactly 6 facts [spoken sentence with the answer inside {answer}, gap sentence with [[answer|alternative]]], outro]. ONE WORD per gap and the word appears exactly in the spoken sentence.',
        R1: 'IELTS Reading Passage 1: [title, 5-6 paragraphs (about 750-850 words in total, factual, B2-C1), 7 TRUE/FALSE/NOT GIVEN statements ["statement","T"|"F"|"N"], 6 sentence-completion lines with [[answer]] (NO MORE THAN TWO WORDS taken exactly from the passage)]. 13 questions in total.',
        R2: 'IELTS Reading Passage 2: [title, EXACTLY 5 paragraphs (A-E, about 800-900 words in total), 7 headings (the first 5 are the correct headings for paragraphs A-E in order, 2 are extra distractors), 4 multiple-choice questions [question, correct, wrong, wrong, wrong], 4 sentence-completion lines with [[answer]] (NO MORE THAN TWO WORDS from the passage)]. 13 questions in total.',
        R3: 'IELTS Reading Passage 3: [title, 6-7 paragraphs (about 900-1000 words, academic, argumentative, with the writer\'s views), 5 YES/NO/NOT GIVEN statements ["statement","Y"|"N"|"NG"] about the writer\'s views (use exactly the answer codes of the example), 5 multiple-choice [question, correct, wrong, wrong, wrong], 4 summary-completion lines with [[answer]] from the passage]. 14 questions in total.',
        Q1: 'CEFR Reading Part 1: exactly 6 short real-life texts (notices, messages, emails, adverts), each [text, question, correct, wrong, wrong, wrong].',
        Q2: 'CEFR Reading Part 2: [title, one text of 120-170 words with exactly 6 gaps written ___, 6 items [correct word, wrong, wrong, wrong]] testing grammar and vocabulary (word forms, linkers, prepositions, tenses).',
        Q3: 'CEFR Reading Part 3: [[4 short texts by 4 different people, 50-70 words each], exactly 6 statements [statement, index 0-3 of the text it matches]]. Each text is used at least once.',
        Q4: 'CEFR Reading Part 4: [title, 4-5 paragraphs (350-450 words), exactly 6 TRUE/FALSE/NOT GIVEN statements ["statement","T"|"F"|"N"]].',
        Q5: 'CEFR Reading Part 5: [title, 5-6 paragraphs (450-550 words), exactly 6 multiple-choice [question, correct, wrong, wrong, wrong]].',
        Q6: 'CEFR Reading Part 6: [title, 4-5 paragraphs (350-450 words), exactly 5 sentences with [[answer]] where the answer is ONE WORD taken exactly from the text].'
    };
    /* k = mock number (39..80); i = k - FIRST (0..41) */
    const R = {
        lx_ielts: [
            { c: 'S1', ex: (i) => pick(LX_S1, i), about: (i) => pick(S1, i), build: (d, k) => ieS1(d, 100 + k) },
            { c: 'S2', ex: (i) => { const a = LX_S2.filter(r => r[0] !== 'map'); return pick(a, i); }, about: (i) => pick(S2, i), build: (d, k) => ieS2(d, 200 + k), fix: (d) => { if (Array.isArray(d)) d[0] = 'match'; return d; } },
            { c: 'S3', ex: (i) => pick(LX_S3, i), about: (i) => pick(S3, i), build: (d, k) => ieS3(d, 300 + k) },
            { c: 'S4', ex: (i) => pick(LX_S4, i), about: (i) => pick(ACAD, i * 2 + 1), build: (d) => ieS4(d) }
        ],
        lx_cefr: [
            { c: 'C1', ex: (i) => pick(LX_C1, i), about: (i) => pick(CEF, i) + ' (8 different everyday situations)', build: (d, k) => ceP1(d, 400 + k) },
            { c: 'C2', ex: (i) => pick(LX_C2, i), about: (i) => pick(CEF, i + 9), build: (d, k) => ceP2(d, 500 + k) },
            { c: 'C3', theme: (i) => i % LX_THEMES.length, about: (i) => LX_THEMES[i % LX_THEMES.length][0], build: (d) => ceP3(d) },
            { c: 'P4', proc: (k) => ceP4(ceP4gen(k + 100), 600 + k) },
            { c: 'C5', ex: (i) => pick(LX_C5, i + 2), about: (i) => pick(CEF, i + 17) + ', ' + pick(CEF, i + 23) + ' and ' + pick(CEF, i + 31), build: (d, k) => ceP5(d, 700 + k) },
            { c: 'C6', ex: (i) => pick(LX_C6, i), about: (i) => pick(CEF, i + 5), build: (d) => ceP6(d) }
        ],
        rd_ielts: [
            { c: 'R1', ex: (i) => pick(RD_I, i)[0], about: (i) => pick(ACAD, i * 2), build: (d) => ieR1(d) },
            { c: 'R2', ex: (i) => pick(RD_I, i)[1], about: (i) => pick(ACAD, i * 2 + 41), build: (d, k) => ieR2(d, 800 + k) },
            { c: 'R3', ex: (i) => pick(RD_I, i)[2], about: (i) => pick(ACAD, i * 2 + 18), build: (d, k) => ieR3(d, 900 + k) }
        ],
        rd_cefr: [
            { c: 'Q1', ex: (i) => pick(RD_C, i)[0], about: (i) => pick(CEF, i), build: (d, k) => ceR1(d, 1000 + k) },
            { c: 'Q2', ex: (i) => pick(RD_C, i)[1], about: (i) => pick(CEF, i + 7), build: (d, k) => ceR2(d, 1100 + k) },
            { c: 'Q3', ex: (i) => pick(RD_C, i)[2], about: (i) => pick(CEF, i + 14), build: (d) => ceR3(d) },
            { c: 'Q4', ex: (i) => pick(RD_C, i)[3], about: (i) => pick(ACAD, i + 7), build: (d) => ceR4(d) },
            { c: 'Q5', ex: (i) => pick(RD_C, i)[4], about: (i) => pick(ACAD, i + 29), build: (d, k) => ceR5(d, 1200 + k) },
            { c: 'Q6', ex: (i) => pick(RD_C, i)[5], about: (i) => pick(ACAD, i + 53), build: (d) => ceR6(d) }
        ]
    };

    /* ---------- checking (a generated part is used only if it passes every check) ---------- */
    const qcount = (part, exam, isLx) => { const m = { exam, parts: [part] }; (isLx ? luxBuild : rdBuild)(m); return part.qs.length; };
    const gapAns = (lines) => { const out = []; (lines || []).forEach(l => String(l).replace(/\[\[(.+?)\]\]/g, (_, a) => { out.push(a.split('|').map(x => x.trim()).filter(Boolean)); return ''; })); return out; };
    const has = (txt, alts) => { const t = low(txt).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' '); return alts.some(a => { const w = low(a).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); return w && (' ' + t + ' ').includes(' ' + w + ' '); }); };
    const codeLike = (alts) => alts.some(a => /\d/.test(a) || /^[A-Z0-9 -]{3,}$/.test(a));
    function check(c, d, part, want) {
        if (!part || !Array.isArray(part.groups) || !part.qs || part.qs.length !== want) return 'count';
        const words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
        const mcqOk = (g) => (g.items || []).every(it => Array.isArray(it.o) && it.o.length >= 3 && new Set(it.o.map(low)).size === it.o.length && it.o.every(x => String(x).trim()));
        if (!part.groups.filter(g => g.kind === 'mcq').every(mcqOk)) return 'mcq';
        if (c === 'S1') { let miss = 0; d[4].forEach(b => gapAns([b[0]]).forEach(a => { if (!has(b[1], a) && !codeLike(a)) miss++; })); if (miss > 1) return 'gap-audio'; }
        if (c === 'S4' || c === 'C6') { const fx = c === 'S4' ? d[3] : d[2]; let miss = 0; fx.forEach(f => gapAns([f[1]]).forEach(a => { if (!has(String(f[0]).replace(/[{}]/g, ''), a) && !codeLike(a)) miss++; if (!/\{[^}]+\}/.test(f[0])) miss++; })); if (miss) return 'gap-audio'; }
        if (c === 'S2' || c === 'S3') { const g = part.groups.find(x => x.kind === 'match'); if (!g || !g.opts || g.opts.length < 5 || g.items.some(it => !it.a || 'ABCDEFGH'.indexOf(it.a) >= g.opts.length)) return 'match'; }
        if (c === 'C3') { if (!Array.isArray(d[1]) || d[1].length !== 4 || new Set(d[1].map(x => x[0])).size !== 4 || d[1].some(x => !(x[0] >= 0 && x[0] < 6) || words(x[1]) < 20)) return 'speakers'; }
        if (/^R[123]$|^Q[46]$/.test(c)) {
            const text = (part.paras || []).map(p => p.t).join(' ');
            if (words(text) < (c[0] === 'R' ? 450 : 130)) return 'short';
            const g = part.groups.find(x => x.kind === 'gap'); if (g) { const miss = gapAns(g.lines).filter(a => !has(text, a)).length; if (miss) return 'gap-text'; }
            const tf = part.groups.find(x => x.kind === 'tfng'); if (tf) { const ok = new Set(c === 'R3' ? want3 : ['T', 'F', 'N']); if (tf.items.some(it => !ok.has(String(it.a)))) return 'tfng'; if (new Set(tf.items.map(it => it.a)).size < 3) return 'tfng-mix'; }
        }
        if (c === 'R2' && (!Array.isArray(d[1]) || d[1].length !== 5 || !Array.isArray(d[2]) || d[2].length < 7)) return 'headings';
        if (c === 'Q2') { const gaps = (String(d[1]).match(/___/g) || []).length; if (gaps !== d[2].length) return 'cloze'; }
        if (c === 'Q3' && (!Array.isArray(d[0]) || d[0].length !== 4 || d[1].some(x => !(x[1] >= 0 && x[1] < 4)))) return 'match';
        return '';
    }
    let want3 = ['Y', 'N', 'NG'];
    try { const ex = (typeof RD_I !== 'undefined' && RD_I[0] && RD_I[0][2]) ? RD_I[0][2][2] : null; if (Array.isArray(ex)) { const s = Array.from(new Set(ex.map(x => String(x[1])))); if (s.length) want3 = s.length >= 3 ? s : want3; } } catch (e) { }

    /* ---------- AI ---------- */
    async function ai(sys, user) {
        for (const model of ['gpt-4o', 'gpt-4o-mini']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 150000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: .8, max_tokens: 6500, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                if (!r.ok) continue;
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) { const v = JSON.parse(m[0]); if (v && Array.isArray(v.d)) return v.d; }
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    const SYS = (ex) => 'You write ORIGINAL ' + (ex === 'ielts' ? 'IELTS' : 'CEFR (Uzbekistan Multilevel style)') + ' exam material that feels exactly like the real exam in 2026: same structure, instructions, difficulty, natural spoken English, realistic distractors, British spelling. Never copy a real test or the example: new people, places, numbers and facts. Reply with JSON only: {"d": <the data array in EXACTLY the same shape as the example>}.';
    function userMsg(rc, i, k) {
        if (rc.c === 'C3') {
            const T = LX_THEMES[rc.theme(i)];
            return RULES.C3 + '\nTheme: ' + T[0] + '. Options (index: option): ' + T[1].map((o, j) => j + ': ' + o).join('; ') + '.\nReturn {"d": [' + rc.theme(i) + ', [[optionIndex, "speech"], [optionIndex, "speech"], [optionIndex, "speech"], [optionIndex, "speech"]]]} with 4 different option indexes in random order. Mock ' + k + '.';
        }
        return RULES[rc.c] + '\nTopic for this new one: ' + rc.about(i) + '. Make it feel current (2026).\nExample of the exact JSON shape (do NOT reuse its content):\n' + JSON.stringify(rc.ex(i)) + '\nMock ' + k + '. Return {"d": [...]}.';
    }

    /* ---------- cache: memory -> device -> Firebase (shared) -> AI ---------- */
    const MEM = {};
    async function fbGet(k) { try { if (LOCAL && window.__mkStore) return window.__mkStore.get(k); if (typeof lrFbBase !== 'function') return null; await lrFbBase(); const s = await firebase.database().ref('mk/' + VER + '/' + k).once('value'); return s.val(); } catch (e) { return null; } }
    async function fbPut(k, v) { try { if (LOCAL && window.__mkStore) return window.__mkStore.set(k, v); if (typeof lrFbBase !== 'function') return; await lrFbBase(); await firebase.database().ref('mk/' + VER + '/' + k).set(v); } catch (e) { } }
    function tryBuild(rc, d, k, exam, isLx, want) {
        try { if (rc.fix) d = rc.fix(d); const part = rc.build(JSON.parse(JSON.stringify(d)), k); const n = qcount(part, exam, isLx); const bad = check(rc.c, d, part, want); return bad || n !== want ? null : rc.build(JSON.parse(JSON.stringify(d)), k); } catch (e) { return null; }
    }
    async function getPart(ent, pi, gen) {
        const rc = R[ent.kind][pi], k = ent.n, i = k - FIRST, isLx = ent.kind.startsWith('lx'), ck = ent.id + '_' + pi;
        if (rc.proc) return rc.proc(k);
        const want = ent.want[pi];
        if (MEM[ck]) return tryBuild(rc, MEM[ck], k, ent.exam, isLx, want);
        const fromRaw = (raw) => { try { const d = JSON.parse(raw); const p = tryBuild(rc, d, k, ent.exam, isLx, want); if (p) MEM[ck] = d; return p; } catch (e) { return null; } };
        try { const x = idb() && await idb().get('mk_' + VER + '_' + ck); if (x) { const p = fromRaw(x); if (p) return p; } } catch (e) { }
        { const x = await fbGet(ck); if (x) { const p = fromRaw(x); if (p) { try { idb() && idb().set('mk_' + VER + '_' + ck, x); } catch (e) { } return p; } } }
        if (!gen) return null;
        for (let t = 0; t < 3; t++) {
            const d = await ai(SYS(ent.exam), userMsg(rc, i, k)); if (!d) continue;
            const p = tryBuild(rc, d, k, ent.exam, isLx, want);
            if (p) { const raw = JSON.stringify(rc.fix ? rc.fix(d) : d); MEM[ck] = JSON.parse(raw); fbPut(ck, raw); try { idb() && idb().set('mk_' + VER + '_' + ck, raw); } catch (e) { } return p; }
        }
        return null;
    }
    const BUSY = {};
    async function ensure(ent, gen, onp) {
        if (ent.parts) return true;
        if (BUSY[ent.id]) { const ok0 = await BUSY[ent.id].p; if (ok0 || ent.parts) return true; if (BUSY[ent.id] && BUSY[ent.id].gen) return BUSY[ent.id].p; if (!gen) return false; }
        const job = (async () => {
            const n = R[ent.kind].length; let done = 0;
            const parts = await Promise.all(R[ent.kind].map((_, pi) => getPart(ent, pi, gen).then(p => { done++; onp && onp(done / n); return p; })));
            if (parts.every(Boolean)) { ent.parts = parts; delete ent._b; return true; }
            return false;
        })();
        const me = BUSY[ent.id] = { p: job, gen }; const ok = await job; if (BUSY[ent.id] === me) delete BUSY[ent.id]; return ok;
    }

    /* ---------- the new entries ---------- */
    function wantCounts(kind, exam, isLx) {
        const list = isLx ? luxMocks(exam) : rdMocks(exam), ref = (isLx ? luxBuild : rdBuild)(list[0]);
        return ref.parts.map(p => p.qs.length);
    }
    const ENT = [];
    function add() {
        const defs = [['lx_ielts', 'ielts', 'ie', 'IELTS Listening Mock ', 'Academic & General Training format · 2026 topics', LUX_IELTS, true],
        ['lx_cefr', 'cefr', 'ce', 'CEFR Listening Mock ', 'Multilevel format · 2026 topics', LUX_CEFR, true],
        ['rd_ielts', 'ielts', 'ri', 'IELTS Reading Mock ', 'Academic format · 3 passages · 2026 topics', RD_IELTS, false],
        ['rd_cefr', 'cefr', 'rc', 'CEFR Reading Mock ', 'Multilevel format · 6 parts · 2026 topics', RD_CEFR, false]];
        defs.forEach(([kind, exam, pre, title, sub, list, isLx]) => {
            if (list.some(x => x.lazy)) return;
            const want = wantCounts(kind, exam, isLx), total = want.reduce((a, b) => a + b, 0);
            for (let n = list.length + 1; n <= LAST; n++) {
                const e = { id: pre + n, exam, title: title + n, sub, lazy: 1, kind, n, want, total, nw: 1 };
                if (n < FIRST) continue; list.push(e); ENT.push(e);
            }
        });
    }

    /* ---------- hooks into the studios ---------- */
    const stub = (m) => ({ id: m.id, exam: m.exam, title: m.title, sub: m.sub, total: m.total, parts: [], lazy: 1, _b: 1 });
    const oLB = window.luxBuild, oRB = window.rdBuild;
    window.luxBuild = function (m) { return m && m.lazy && !m.parts ? stub(m) : oLB(m); };
    window.rdBuild = function (m) { return m && m.lazy && !m.parts ? stub(m) : oRB(m); };
    try { luxBuild = window.luxBuild; rdBuild = window.rdBuild; } catch (e) { }

    let OV = null;
    function overlay(on, txt, f) {
        if (!on) { if (OV) { OV.remove(); OV = null; } return; }
        if (!OV) { OV = document.createElement('div'); OV.className = 'mk-ov'; OV.setAttribute('role', 'status'); OV.setAttribute('aria-live', 'polite'); document.body.appendChild(OV); }
        OV.innerHTML = '<div class="mk-card"><div class="mk-orb"><span></span></div><b>' + esc(txt) + '</b><p>A brand-new test is being written for you, checked and saved. Next time it opens instantly — for every learner.</p><div class="mk-bar"><i style="width:' + Math.round((f || 0) * 100) + '%"></i></div><small>' + Math.round((f || 0) * 100) + '%</small></div>';
    }
    async function startLazy(ent, go) {
        if (!key()) { toast('Connect to the internet and AI to open the new 2026 tests'); return; }
        overlay(true, 'Preparing ' + ent.title + '…', 0.03);
        const ok = await ensure(ent, true, (f) => overlay(true, 'Preparing ' + ent.title + '…', Math.max(.05, f)));
        overlay(false);
        if (ok) go(); else toast('Could not prepare this test right now. Please try again in a minute.');
    }
    const oLS = window.luxStart, oRS = window.rdStart;
    window.luxStart = function (mi, scope) { const e = luxMocks(cert.exam)[mi]; if (e && e.lazy && !e.parts) return startLazy(e, () => oLS(mi, scope)); return oLS(mi, scope); };
    window.rdStart = function (mi, scope) { const e = rdMocks(cert.exam)[mi]; if (e && e.lazy && !e.parts) return startLazy(e, () => oRS(mi, scope)); return oRS(mi, scope); };
    try { luxStart = window.luxStart; rdStart = window.rdStart; } catch (e) { }

    const PEEK = {};
    function peek(e) { if (!e || !e.lazy || e.parts || PEEK[e.id]) return; PEEK[e.id] = 1; ensure(e, false).then(ok => { if (ok) try { renderCert(); } catch (x) { } }); }
    function decorate(h, list, sel, isLx) {
        const e = list[sel];
        if (e && e.lazy && !e.parts) {
            peek(e);
            h = h.replace('<div class="lx-pl"></div>', '<div class="mk-note"><b>New 2026 test</b><span>Written in the real exam format around topics from 2026. It is prepared the first time it is opened (about a minute), then it opens instantly for everyone.</span></div>');
        }
        let ci = 0; h = h.replace(/<button class="lx-chip ([^"]*)"/g, (m, cls) => { const x = list[ci++]; return '<button class="lx-chip ' + cls + (x && x.nw ? ' mk-nw' : '') + '"'; });
        const nxt = list.findIndex((x, i) => i > sel && !doneSet(isLx).has(x.title)); const n2 = nxt >= 0 ? nxt : list.findIndex(x => !doneSet(isLx).has(x.title));
        if (n2 >= 0 && n2 !== sel) h = h.replace(/(<div class="lx-nav">)/, '$1<button onclick="' + (isLx ? 'luxSel2' : 'rdSel2') + '(' + n2 + ')"><i class="fa-solid fa-forward"></i> Next new</button>');
        return h;
    }
    function doneSet(isLx) { const s = new Set(); try { (isLx ? luxLog() : rdLog()).filter(h => h.exam === cert.exam).forEach(h => s.add(h.mock)); } catch (e) { } return s; }
    const oLM = window.luxMenu, oRM = window.rdMenu;
    window.luxMenu = function () { const h = oLM(); const all = luxMocks(cert.exam), sel = Math.min(Math.max(lx.sel[cert.exam] || 0, 0), all.length - 1); return decorate(h, all, sel, true); };
    window.rdMenu = function () { const h = oRM(); const all = rdMocks(cert.exam), sel = Math.min(Math.max(rd.sel[cert.exam] || 0, 0), all.length - 1); return decorate(h, all, sel, false); };
    try { luxMenu = window.luxMenu; rdMenu = window.rdMenu; } catch (e) { }

    /* ---------- Reading highlighter (like the computer-delivered IELTS): select words in the passage -> Highlight ---------- */
    const HL = {}; let HB = null;
    function hlKey() { try { return rd.mock.id + '_' + rd.pi; } catch (e) { return ''; } }
    function hideHB() { if (HB) HB.hidden = true; }
    function wrapRange(r) { try { const mk = document.createElement('mark'); mk.className = 'rd-hl'; mk.appendChild(r.extractContents()); r.insertNode(mk); return true; } catch (e) { return false; } }
    function applyHL() {
        const box = document.querySelector('.rd-pass'); if (!box) return; const list = HL[hlKey()] || [];
        list.forEach(t => {
            const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let nd;
            while ((nd = w.nextNode())) { if (nd.parentNode.closest && nd.parentNode.closest('mark.rd-hl')) continue; const ix = nd.nodeValue.indexOf(t); if (ix >= 0) { const r = document.createRange(); r.setStart(nd, ix); r.setEnd(nd, ix + t.length); wrapRange(r); break; } }
        });
    }
    function onSel() {
        const s = window.getSelection && window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return hideHB();
        const r = s.getRangeAt(0), box = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode;
        if (!box || !box.closest || !box.closest('.rd-pass') || r.startContainer !== r.endContainer || r.startContainer.nodeType !== 3) return hideHB();
        const t = s.toString(); if (t.trim().length < 2 || t.length > 300) return hideHB();
        if (!HB) { HB = document.createElement('button'); HB.type = 'button'; HB.className = 'mk-hb'; HB.innerHTML = '<i class="fa-solid fa-highlighter"></i> Highlight'; document.body.appendChild(HB); HB.addEventListener('mousedown', e => e.preventDefault()); HB.addEventListener('click', () => { const s2 = window.getSelection(); if (s2 && s2.rangeCount) { const rr = s2.getRangeAt(0), tx = s2.toString(); if (wrapRange(rr)) { (HL[hlKey()] = HL[hlKey()] || []).push(tx); } s2.removeAllRanges(); } hideHB(); }); }
        const b = r.getBoundingClientRect(); HB.hidden = false; HB.style.left = Math.max(8, Math.min(innerWidth - 130, b.left + b.width / 2 - 60)) + 'px'; HB.style.top = Math.max(8, b.top - 46) + 'px';
    }
    document.addEventListener('selectionchange', () => { clearTimeout(onSel.t); onSel.t = setTimeout(onSel, 180); });
    document.addEventListener('click', (e) => { const m = e.target.closest && e.target.closest('mark.rd-hl'); if (!m) return; const t = m.textContent, l = HL[hlKey()] || []; const ix = l.indexOf(t); if (ix >= 0) l.splice(ix, 1); m.replaceWith(document.createTextNode(t)); try { m.parentNode && m.parentNode.normalize(); } catch (x) { } });
    const oRC = window.renderCert;
    if (typeof oRC === 'function') { window.renderCert = function () { const r = oRC.apply(this, arguments); try { if (rd.stage === 'run') { hideHB(); applyHL(); } } catch (e) { } return r; }; try { renderCert = window.renderCert; } catch (e) { } }

    try { add(); } catch (e) { console.warn('mk', e); }
    window.LRMK = { ensure, getPart, ENT, R, check, _fb: { get: fbGet }, applyHL, HL };
})();
