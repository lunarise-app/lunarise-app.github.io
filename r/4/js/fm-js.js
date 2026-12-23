
/* ===== FullMock: 80 full IELTS Academic mock tests, in the order of the real exam:
   Listening (4 parts, 40 questions, real voices and accents, a narrator, played once) -> Reading (3 passages, 40 questions, 60 min)
   -> Writing (Task 1 with a chart, table, process or map + Task 2 essay, 60 min) -> Speaking (Parts 1-3 with Luna as the examiner).
   Tests are original (written by the AI in the exact IELTS format, never copied), made once and shared with every learner.
   Listening and Reading are marked with the official band tables; Writing and Speaking are marked by the AI on the IELTS criteria,
   and Speaking is marked once, after all three parts. Low band: Luna encourages and gives a plan to go up. High band: congratulations + XP. ===== */
(function () {
    'use strict';
    if (window.LRFM) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const num = (x, a, b, d) => { x = +x; return isFinite(x) ? clamp(x, a, b) : d; };
    const s_ = (x, n) => String(x == null ? '' : x).slice(0, n);
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const VER = 'v1', N = 80;
    const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const P = {
        x: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', check: 'M5 12.5 10 17.5 19 7', play: 'M8 5.5v13l10.5-6.5z', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
        listen: 'M4.5 15v-3a7.5 7.5 0 0 1 15 0v3M4.5 15a2 2 0 0 1 2-2h1v7h-1a2 2 0 0 1-2-2zM19.5 15a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z', read: 'M12 6.6C10.3 5.3 8 4.6 4.5 4.6v13c3.5 0 5.8.7 7.5 2 1.7-1.3 4-2 7.5-2v-13c-3.5 0-5.8.7-7.5 2zM12 6.6v13',
        write: 'M4 20h16M14.5 5l3.5 3.5L9.5 17H6v-3.5z', speak: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21', star: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z',
        spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2', retry: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8', stop: 'M7 7h10v10H7z', warn: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17h.01', up: 'M5 15l7-7 7 7'
    };
    const I = (n) => '<svg class="fm-i" viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'play' || n === 'stop' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.spark) + '"/></svg>';

    /* ---------- the 40 tests: what each one is about (the AI writes the content in the IELTS format) ---------- */
    const L1 = ['a woman joining a sports centre', 'a man booking a holiday cottage', 'a student renting a room in a shared house', 'a caller registering at an employment agency', 'a parent enrolling a child at a summer camp', 'a tourist reporting lost luggage', 'a customer ordering furniture for delivery', 'a woman booking a table for a family celebration', 'a man hiring a car for a week', 'a volunteer signing up at a community garden', 'a caller asking about evening language classes', 'a student joining the city library', 'a customer arranging a house move with a removal company', 'a woman booking a guided cycling tour', 'a man enquiring about a cookery course', 'a caller arranging home insurance', 'a parent registering for a children’s swimming club', 'a traveller booking an airport shuttle', 'a woman ordering a birthday cake', 'a man applying for a part-time job at a café'];
    const L2 = ['a guide at a historic house and gardens (with a map)', 'a radio talk about a new city festival', 'an introduction to a new leisure centre (with a plan)', 'a talk to new volunteers at a nature reserve (with a map)', 'an announcement about changes to the town’s bus routes', 'a tour of a science museum (with a floor plan)', 'a talk about a farmers’ market (with a map)', 'a presentation for new staff at a hotel', 'a guide on a walking tour of an old harbour (with a map)', 'a radio programme about safety in the home', 'an introduction to a university sports facility (with a plan)', 'a talk about a charity fun run (with a route map)', 'a tour of a wildlife park (with a map)', 'a talk about a local theatre’s new season', 'an introduction to an adventure activity centre (with a site map)', 'a talk about the history of a town’s market square (with a map)', 'a podcast about saving energy at home', 'a guide at a botanical garden (with a map)', 'an orientation talk at a new shopping centre (with a plan)', 'a talk to parents about a school trip'];
    const L3 = ['two students planning a presentation on urban transport', 'a student and a tutor discussing a dissertation on bees', 'three students reviewing a group project on food waste', 'two students discussing a field trip to a river', 'a tutor giving feedback on an essay about tourism', 'two students preparing a survey about sleep habits', 'students discussing a business case study', 'a student and a tutor talking about work experience', 'two students comparing research on recycling', 'students planning a marketing project for a museum', 'two students discussing a psychology experiment on memory', 'a student and a librarian about research sources', 'two students evaluating a design for a playground', 'students discussing a seminar on climate and farming', 'two students analysing children’s TV advertising', 'a tutor and student discussing a science report on plastics', 'students planning a documentary about local history', 'two students talking about a course on animal behaviour', 'students discussing the results of a reading study', 'two students preparing a talk on renewable energy'];
    const L4 = ['the history of chocolate', 'how cities create heat islands', 'the navigation of migrating birds', 'the design of early lighthouses', 'coral reefs and ocean warming', 'the psychology of habits', 'the invention of paper money', 'how volcanoes affect the climate', 'the economics of fast fashion', 'sleep and memory', 'the history of the bicycle', 'desert plants and water', 'the Silk Road trade', 'noise pollution in the ocean', 'the development of maps', 'honey bees and pollination', 'the science of earthquakes', 'early writing systems', 'glaciers and sea level', 'the history of public parks'];
    const RP = ['The history of glass', 'Why we yawn', 'The return of the wolves', 'Vertical farming', 'The language of whales', 'Ancient Roman roads', 'Light pollution', 'The science of laughter', 'Tea: a global drink', 'The Great Barrier Reef', 'Robots in the workplace', 'Child language learning', 'The invention of the printing press', 'Desert locusts', 'Electric cars and batteries', 'The psychology of colour', 'Antarctic exploration', 'The life of the honey bee', 'Plastic in the oceans', 'Urban gardening', 'The origins of chess', 'Sleep and productivity', 'The Panama Canal', 'Microplastics', 'Memory and the brain', 'Rice: a staple crop', 'The history of timekeeping', 'Volcanic islands', 'Social media and attention', 'The decline of frogs', 'Space tourism', 'Ancient Egyptian medicine', 'The economics of happiness', 'Mangrove forests', 'Artificial intelligence in medicine', 'The history of coffee', 'Bird migration', 'Earthquake-proof buildings', 'The power of music', 'Wind energy', 'Fossil discoveries', 'The four-day working week', 'Cities of the future', 'The Silk Road', 'Animal intelligence', 'Water scarcity', 'The history of photography', 'Lie detection', 'Coral bleaching', 'Online learning', 'The Inca empire', 'Food miles', 'Placebo effect', 'Deep sea creatures', 'Language extinction', 'Tunnels under cities', 'Ageing populations', 'Bamboo as a building material', 'Twins and genetics', 'The history of the umbrella'];
    const W1T = ['bar', 'line', 'pie', 'table', 'process', 'map', 'line', 'bar', 'pie', 'table'];
    const W1S = ['household spending in four countries', 'internet use by age group 2000-2020', 'sources of electricity in one country in two years', 'visitors to five museums', 'how chocolate is made', 'changes to a town centre between 1990 and now', 'car ownership in three cities', 'student numbers by subject', 'how people travel to work', 'average rainfall in four cities', 'the life cycle of a frog', 'a park before and after redevelopment', 'coffee and tea consumption', 'water use by sector', 'how glass bottles are recycled', 'an island before and after tourism', 'unemployment rates in five countries', 'book sales by format', 'how electricity is produced in a hydro plant', 'a university campus in 2000 and today'];
    const W2T = ['opinion (agree or disagree)', 'discuss both views and give your opinion', 'advantages and disadvantages', 'problem and solution', 'two-part question'];
    const W2S = ['working from home', 'children and mobile phones', 'free university education', 'city traffic', 'online shopping', 'learning a foreign language at school', 'space exploration funding', 'fast food and health', 'tourism and local culture', 'public transport', 'social media and young people', 'living abroad', 'renewable energy', 'museums and the arts', 'zoos', 'school uniforms', 'ageing populations', 'working long hours', 'advertising to children', 'cash and digital money'];
    const SPK = ['your home town', 'work or studies', 'music', 'food and cooking', 'weather', 'friends', 'reading', 'sport', 'travel', 'shopping', 'the internet', 'free time', 'clothes', 'animals', 'transport', 'birthdays', 'photos', 'the sky and stars', 'gifts', 'noise'];
    const CARD = ['a place you visited that you would like to go back to', 'a person who has influenced you', 'a skill you learned that was difficult', 'a time you helped someone', 'a book you enjoyed reading', 'a memorable trip', 'an important decision you made', 'a piece of technology you use every day', 'a time you were proud of yourself', 'a festival or celebration', 'a teacher you remember', 'a goal you want to achieve', 'a time you received good news', 'a café or restaurant you like', 'an interesting conversation you had', 'a building you find beautiful', 'a habit you want to change', 'a film that made you think', 'a time you tried something new', 'a gift you gave someone'];
    /* ---------- tests 41-80: built around topics test-takers reported in 2026 and the big events of 2026 ---------- */
    const L1b = ['a fan booking tickets for a World Cup 2026 fan zone', 'a student joining an e-scooter sharing scheme', 'a man registering at a community repair café', 'a parent enrolling a teenager in a coding club', 'a woman booking a trip to see the August 2026 solar eclipse', 'a customer ordering a weekly vegetable box', 'a caller enrolling on an evening AI skills course', 'a homeowner arranging a heat pump installation', 'a freelancer booking a co-working desk', 'a beginner joining a running club', 'a driver ordering a home electric car charger', 'a woman booking a pet-sitter', 'a volunteer applying to help at the Glasgow 2026 Commonwealth Games', 'a man joining a café book club', 'a family booking a photography session', 'a tenant reporting a smart meter problem', 'a tourist renting bikes for a cycling holiday', 'a student booking a language exchange evening', 'a crafter booking a market stall', 'a woman booking a first climbing session', 'a parent registering a child for a robotics camp', 'a couple booking a guided stargazing walk', 'a man joining a community choir', 'a student applying for a railcard', 'a manager booking hotel rooms for a conference', 'a woman enrolling in first-aid training', 'a man hiring equipment for a garden party', 'a resident joining a tool library', 'a caller booking a plant-based cookery class', 'a woman booking a digital detox retreat', 'a student booking a removal van', 'a man registering at a new dentist', 'a family renting a flat for the Winter Olympics', 'a volunteer joining a park-run team', 'an adult booking swimming lessons', 'a homeowner booking an energy check', 'a woman joining a film society', 'a parent ordering a graduation cake', 'a group booking a kayak tour', 'a runner registering for a city marathon'];
    const L2b = ['a guide introducing a new wildlife bridge (with a map)', 'a radio talk about solar eclipse viewing events', 'a talk to volunteers at a beach clean-up (with a map)', 'an introduction to a library with a maker space (with a floor plan)', 'a manager welcoming staff at a World Cup fan festival', 'a talk about changes to recycling collections', 'a guide at a rewilded country estate (with a map)', 'a podcast about saving money on energy', 'a talk about a new bike-sharing scheme', 'an introduction to a community food garden (with a plan)', 'a talk for parents about screen time', 'a guide at a new science centre (with a floor plan)', 'an announcement about a car-free day', 'a talk about a sleep-better programme', 'a radio programme about Commonwealth Games volunteers', 'a talk introducing a repair café', 'a guide on a street-art walk (with a map)', 'a talk to residents of a smart housing estate', 'a museum guide at a space-travel exhibition (with a floor plan)', 'a talk about a summer reading challenge', 'an orientation talk at a university open day (with a campus map)', 'a talk about a new electric bus network', 'a radio talk about a food festival', 'a talk about a coastal path project (with a map)', 'a talk for tourists on a river cruise', 'a manager talking to café staff about waste', 'a talk about an adventure park (with a site map)', 'a talk about a tree-planting programme', 'an introduction to an online learning platform', 'a guide at a heritage railway (with a map)', 'a guide at a vertical farm (with a plan)', 'a talk about a charity cycle ride (with a route map)', 'a talk to new members of a sports centre (with a plan)', 'a radio talk on staying cool in a heatwave', 'a guide at a botanical glasshouse (with a map)', 'a talk about a community energy co-operative', 'a guide to a park on an old railway line (with a map)', 'a talk at a dark-sky reserve', 'a talk about safety at a music festival (with a site map)', 'a talk introducing a children’s farm (with a map)'];
    const L3b = ['two students planning a presentation on AI tutors', 'a tutor and student discussing a survey on the four-day week', 'students reviewing a project on microplastics in rivers', 'two students preparing a report on e-scooters', 'a tutor giving feedback on an essay about remote work', 'students discussing a case study on lab-grown meat', 'two students planning research on social media and sleep', 'students analysing data on urban heat and trees', 'a student and tutor discussing a placement at a start-up', 'students preparing a seminar on space debris', 'two students comparing online and classroom learning', 'students discussing a green roof design', 'a tutor and students discussing fast fashion', 'students planning a survey on the cost of living', 'two students discussing an experiment on attention and phones', 'students evaluating a recycling app', 'two students preparing a talk on rewilding', 'students discussing a report on EV batteries', 'a tutor and student discussing coral restoration', 'two students planning a documentary about a market', 'students discussing a plan for a sustainable café', 'two students reviewing research on bilingual children', 'students preparing a poster on saving water', 'a tutor and student discussing digital money', 'two students analysing a survey about bus fares', 'students discussing a field trip to a wind farm', 'two students preparing a debate on phone bans in schools', 'students reviewing research on music and memory', 'a tutor and student discussing ageing populations', 'two students planning research on food delivery apps', 'students discussing noise in cities', 'two students comparing museums’ use of virtual reality', 'students preparing a presentation on the Artemis missions', 'a tutor and student discussing gaming and learning', 'two students planning a community garden project', 'students discussing a case study of a tourist town', 'two students analysing a plant growth experiment', 'students evaluating a healthy eating campaign', 'a tutor and students discussing sport and wellbeing', 'two students studying language-learning apps'];
    const L4b = ['the science of total solar eclipses', 'microplastics in the human body', 'rewilding and the beaver', 'the Artemis programme', 'urban heat islands and street trees', 'the history of the World Cup', 'deep-sea mining', 'quantum computing', 'the psychology of procrastination', 'space debris', 'the decline of insects', 'battery recycling', 'sleep and teenagers', 'coral reef restoration', 'the gig economy', 'carbon capture', 'heat pumps', 'citizen science', 'dolphin communication', 'smart cities', 'cocoa farming and chocolate', 'noise and wildlife', 'the Great Green Wall', 'nuclear fusion', 'seaweed farming', 'glacier loss', 'desalination', 'bilingual brains', 'the placebo effect', 'mangroves', 'e-sports', 'Roman engineering', 'farm drones', 'light pollution', 'fungal networks', 'robots in hospitals', 'textile recycling', 'the origins of writing', 'crow intelligence', 'fermentation'];
    const RPb = ['AI tutors in the classroom', 'Chasing the 2026 eclipse', 'Plastic inside us', 'The four-day week experiment', 'The return of the beaver', 'Meat without animals', 'Back to the Moon', 'Cooling cities with trees', 'A century of the World Cup', 'Mining the deep sea', 'How bees find their way', 'Quantum computers', 'Why we put things off', 'Farming upwards', 'Junk in orbit', 'The silent decline of insects', 'Second life for batteries', 'The Winter Olympics through history', 'Teenagers and sleep', 'Gardening the reef', 'The gig economy', 'Catching carbon', 'The heat pump revolution', 'Science by everyone', 'Do dolphins have names?', 'Caravans of the Sahara', 'The power of habit', 'Cities that think', 'The bitter history of chocolate', 'A noisy world for animals', 'Living roofs', 'The Great Green Wall', 'Islands born of fire', 'Teens and the scroll', 'The promise of fusion', 'Seaweed: food of the future?', 'Colour and choice', 'Rivers of ice', 'The printing revolution', 'Birds on the move', 'Turning seawater into drinking water', 'Growing up with two languages', 'Tiny houses', 'Libraries reinvented', 'The mind cure', 'Mangroves: nature’s sea walls', 'Sport on a screen', 'Roads to Rome', 'Drones over the fields', 'The science of laughing', 'Losing the dark', 'From paper maps to GPS', 'Can plants think?', 'Money and happiness', 'Wind at sea', 'The wood wide web', 'Working longer lives', 'Saving dying languages', 'Robots on the ward', 'Fashion’s waste problem', 'How memories are made', 'Shaking but standing: safe buildings', 'Clever crows', 'Too many tourists', 'The science of fermentation', 'Cars without drivers', 'Coffee’s journey', 'Bogs and the climate', 'Nudging behaviour', 'Silk Road stories', 'Does a digital detox work?', 'Cleaning the oceans', 'Measuring time', 'Sweeteners under scrutiny', 'Wolves come home', 'Music and the young brain', 'Hydrogen power', 'Evolution on islands', 'Faces that lie', 'The rise of the electric bike'];
    const W1Sb = ['electric car sales in four countries 2020-2026', 'time spent on social media by age group', 'household energy sources before and after heat pumps', 'visitors to three World Cup host cities', 'how lab-grown meat is produced', 'a city centre before and after becoming car-free', 'university enrolment in three countries 2000-2025', 'energy use by source in two regions', 'weekly leisure hours by age group', 'how a heat pump warms a house', 'remote working rates in five countries', 'plastic recycling rates 2010-2025', 'how a solar eclipse happens', 'a riverside area before and after rewilding', 'average rent in four cities', 'smartphone ownership among children', 'how batteries are recycled', 'a high street in 2005 and 2026', 'spending on food delivery apps', 'sources of electricity 2000 vs 2025'];
    const W2Qb = ['should governments spend more on public transport than on new roads', 'should primary schools teach children coding', 'is advertising on social media good or bad for society', 'should university education be free for everyone', 'will artificial intelligence replace most workers, and do the benefits outweigh the problems', 'are individual actions or government policies more effective against climate change', 'should governments tax unhealthy food and drinks', 'do longer prison sentences or rehabilitation reduce crime more', 'should public money go to the arts or to public services', 'should companies move to a four-day working week', 'should children’s screen time be limited by law', 'is the rising cost of housing a problem for young people, and what can be done', 'should mobile phones be banned in schools', 'should cities replace petrol cars with electric vehicles', 'is working from home better for employees and companies', 'should people be encouraged to buy fewer clothes', 'is international tourism good for local communities', 'should space exploration be funded by governments or private companies', 'is social media harmful to mental health', 'should older people be encouraged to keep working'];
    const SPKb = ['learning new skills', 'celebrations', 'photography', 'animals and nature', 'future plans', 'travel', 'weather and seasons', 'sport and exercise', 'shopping', 'music', 'your home', 'work or studies', 'your neighbourhood', 'daily routine', 'hobbies', 'food', 'friends', 'apps you use', 'public transport', 'sleep'];
    const CARDb = ['an important change in your life', 'a public figure you admire', 'a piece of technology you use every day', 'a festival or celebration you enjoyed', 'a natural place you have visited', 'a time you had to adapt to something new', 'a memorable journey', 'a building you find impressive', 'an environmental problem in your area', 'a time you helped someone', 'a book or film that affected you', 'a goal you are working towards', 'an app that is useful to you', 'a sports event you watched', 'a time you learned something online', 'a person who is good at their job', 'a place where you like to relax', 'a time you saved money', 'a tradition in your country', 'a skill you would like to learn with AI'];
    function seed(n) {
        const i = n - 1;
        if (n > 40) { const j = n - 41; return { n, y: 2026, L: [L1b[j % 40], L2b[(j * 7 + 3) % 40], L3b[(j * 3 + 5) % 40], L4b[(j * 11 + 2) % 40]], R: [RPb[j], RPb[j + 40], RPb[(j + 20) % 40 + 40 * ((j + 1) % 2)]], W1: (() => { const a = W1Sb[(j * 3) % 20], t = /^how /.test(a) ? 'process' : /before and after|in 2005 and/.test(a) ? 'map' : ['bar', 'line', 'pie', 'table'][j % 4]; return { type: t, about: a }; })(), W2: { type: W2T[j % 5], about: W2Qb[(j * 7 + 1) % 20] }, S: { p1: SPKb[j % 20], p2: CARDb[(j * 9 + 4) % 20] } }; }
        return {
            n, L: [L1[i % 20], L2[(i * 7 + 3) % 20], L3[(i * 3 + 5) % 20], L4[(i * 11 + 2) % 20]],
            R: [RP[i % 60], RP[(i + 20) % 60], RP[(i + 40) % 60]],
            W1: { type: W1T[i % W1T.length], about: W1S[(i * 3) % 20] }, W2: { type: W2T[i % 5], about: W2S[(i * 7 + 1) % 20] },
            S: { p1: SPK[i % 20], p2: CARD[(i * 9 + 4) % 20] }
        };
    }
    const testName = (n) => { const s = seed(n); return s.R[0]; };

    /* ---------- AI ---------- */
    async function ai(sys, user, o) {
        o = o || {};
        for (const model of o.models || ['gpt-4o', 'gpt-4o-mini']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 150000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: o.temp == null ? .7 : o.temp, max_tokens: o.max || 6000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                if (!r.ok) continue;
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) { const v = JSON.parse(m[0]); if (!o.check || o.check(v)) return v; }
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    const COMMON = 'You write ORIGINAL IELTS Academic test material that feels exactly like the real Cambridge IELTS exam (the same structure, instructions, difficulty and question types). Never copy a real test. British spelling. Reply with JSON only.';
    const LSYS = (p) => COMMON + `
Write LISTENING PART ${p} (questions ${p * 10 - 9}-${p * 10}).
` + ({
            1: 'Part 1: a conversation between two people in an everyday situation. Questions 1-10 are form, note or table completion: "Write ONE WORD AND/OR A NUMBER for each answer." Names that are answers are spelled out letter by letter in the script; numbers, dates, prices and postcodes are said naturally; include a realistic distractor (a speaker first says one thing, then corrects it).',
            2: 'Part 2: one speaker in an everyday social context. Questions 11-20: one group of 4-6 MAP or PLAN labelling questions (type "map") AND multiple choice (A, B or C). In the script, describe locations clearly using the labelled places on the map (north is at the top).',
            3: 'Part 3: a conversation between two or three speakers in an education or training context. Questions 21-30: multiple choice (A, B or C), a "choose TWO letters A-E" question (type "multi", counts as two questions) and a matching task with a box of options.',
            4: 'Part 4: an academic lecture by one speaker. Questions 31-40: note completion: "Write ONE WORD ONLY for each answer."'
        })[p] + `
The script is 600-800 words of natural spoken English (short turns, "um", "right", self-corrections, polite phrases). Every answer is clearly heard in the script, in question order. Wrong options are also mentioned, as in the real test.
Schema: {"title":"short title","intro":"what the narrator says first, e.g. You will hear a woman phoning a sports centre.","speakers":[{"id":"A","name":"role or first name","sex":"f|m","accent":"British|Australian|American|Canadian|New Zealand|Irish"}],
"script":[{"s":"speaker id","t":"one turn"}],
"groups":[{"type":"form|notes|table|sentence|mcq|multi|match|map","from":first,"to":last,"instr":"the exact IELTS instruction","title":"heading of the form or notes, if any","opts":["A text","B text"] (match only),"map":{"places":[{"l":"A","x":0-100,"y":0-100}],"marks":[{"name":"labelled building","x":0-100,"y":0-100}],"roads":[[x1,y1,x2,y2]]} (map only),
"items":[completion: {"n":1,"pre":"words before the gap","post":"words after","ans":"answer/other accepted spelling"} | mcq: {"n":11,"q":"question","o":["A text","B text","C text"],"a":"B"} | multi: {"n":[21,22],"q":"Which TWO ...?","o":["A text","B text","C text","D text","E text"],"a":["A","D"]} | match or map: {"n":14,"q":"item or place name","a":"E"}]}]}
Use 7-9 letters (A-I) in "places" and 4-6 labelled "marks" on a map. Exactly 10 questions in total, numbered ${p * 10 - 9}-${p * 10}.`;
    const RSYS = (p) => COMMON + `
Write READING PASSAGE ${p} with its questions.
` + ({
            1: 'Passage 1: 750-850 words, factual and descriptive. 13 questions (1-13): TRUE/FALSE/NOT GIVEN (5-7) and note, sentence or summary completion "Choose ONE WORD ONLY from the passage" or "NO MORE THAN TWO WORDS".',
            2: 'Passage 2: 800-900 words in paragraphs A-G. 13 questions (14-26): matching headings (a list of headings i-x, more headings than paragraphs) or matching information to paragraphs, plus multiple choice or sentence completion.',
            3: 'Passage 3: 850-950 words, academic and argumentative, with the writer\'s views. 14 questions (27-40): multiple choice (A-D), YES/NO/NOT GIVEN about the writer\'s claims, and summary completion with a box of words or matching sentence endings.'
        })[p] + `
Questions in each group follow the order of the passage where the real test does. Answers must be clearly correct from the passage.
Schema: {"title":"","sub":"one-line subtitle or empty","paras":[{"l":"A","t":"paragraph text"}],
"groups":[{"type":"tfng|ynng|headings|mcq|sentence|summary|notes|matchinfo|matchfeat|endings","from":first,"to":last,"instr":"the exact IELTS instruction","title":"title of the notes/summary if any","opts":["i heading","ii heading"] (headings) or ["A option","B option"] (matchfeat, endings, summary word box),
"items":[tfng: {"n":1,"q":"statement","a":"TRUE|FALSE|NOT GIVEN"} | ynng: {"n":30,"q":"","a":"YES|NO|NOT GIVEN"} | headings: {"n":14,"q":"Paragraph B","a":"iv"} | mcq: {"n":27,"q":"","o":["A text","B text","C text","D text"],"a":"C"} | completion: {"n":8,"pre":"","post":"","ans":"answer/also accepted"} | matchinfo, matchfeat, endings, summary with a box: {"n":20,"q":"","a":"D"}]}]}
Exactly ${p === 3 ? 14 : 13} questions numbered ${p === 1 ? '1-13' : p === 2 ? '14-26' : '27-40'}.`;
    const WSYS = COMMON + `
Write the IELTS Academic WRITING test.
Task 1: a chart/diagram with realistic data and the standard prompt ("The ... below shows ... Summarise the information by selecting and reporting the main features, and make comparisons where relevant." Write at least 150 words.)
Task 2: an essay question in the standard form ("Write about the following topic: ... Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.").
Schema: {"t1":{"type":"bar|line|pie|table|process|map","title":"chart title","prompt":"full task text","unit":"e.g. % or millions or empty",
"chart": bar/line {"x":["labels on the x axis"],"series":[{"name":"","v":[numbers]}]} | pie {"pies":[{"title":"","slices":[{"name":"","v":number}]}]} | table {"cols":["first column title","..."],"rows":[["row name","value"]]} | process {"steps":["short step text"]} (6-10 steps, may loop) | map {"maps":[{"title":"1990","items":[{"name":"","x":0-100,"y":0-100,"w":5-40,"h":5-40}]},{"title":"Now","items":[...]}]} },
"t2":{"prompt":"full task text"}}
Bar and line charts: 2-4 series, 4-8 x labels. Pie: 2 pies with 4-6 slices each adding to 100.`;
    const SSYS = COMMON + `
Write the IELTS SPEAKING test. Schema: {"p1":{"topic":"","qs":["5 Part 1 questions on the topic, short and personal"]},"p2":{"card":"Describe ...","points":["You should say:","what ...","when ...","who ...","and explain ..."],"follow":"one short rounding-off question"},"p3":{"theme":"","qs":["5 Part 3 discussion questions linked to Part 2, more abstract"]}}`;

    /* ---------- checking what the AI wrote, so a broken test is never shown ---------- */
    const LET = (x) => String(x || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
    function cleanGroups(gs, from, to, reading) {
        const out = [], seen = {};
        (Array.isArray(gs) ? gs : []).forEach(g => {
            if (!g || !g.type) return; const t = String(g.type).toLowerCase(); const items = [];
            (g.items || []).forEach(it => {
                if (!it) return;
                if (t === 'multi') { const ns = (Array.isArray(it.n) ? it.n : [it.n]).map(x => +x).filter(x => x >= from && x <= to && !seen[x]); const a = (it.a || []).map(LET).filter(Boolean); const o = (it.o || []).map(x => s_(x, 200)).slice(0, 7); if (ns.length < 2 || a.length < ns.length || o.length < 4) return; ns.forEach(x => seen[x] = 1); items.push({ n: ns, q: s_(it.q, 300), o, a: a.slice(0, ns.length) }); return; }
                const n = +it.n; if (!(n >= from && n <= to) || seen[n]) return;
                const o = { n };
                if (it.ans != null && /form|notes|table|sentence|summary|flow/.test(t) && !(g.opts && g.opts.length && t === 'summary')) { o.pre = s_(it.pre, 300); o.post = s_(it.post, 200); o.ans = s_(it.ans, 80); if (!o.ans.trim()) return; }
                else if (t === 'mcq') { o.q = s_(it.q, 400); o.o = (it.o || []).map(x => s_(x, 240)).slice(0, 5); o.a = LET(it.a); if (o.o.length < 3 || !o.a) return; }
                else if (t === 'tfng' || t === 'ynng') { o.q = s_(it.q, 400); const a = String(it.a || '').toUpperCase().trim(); o.a = /NOT/.test(a) ? 'NOT GIVEN' : t === 'tfng' ? (/^T/.test(a) ? 'TRUE' : 'FALSE') : (/^Y/.test(a) ? 'YES' : 'NO'); }
                else if (t === 'headings') { o.q = s_(it.q, 100); o.a = String(it.a || '').trim().toLowerCase().replace(/[^ivx]/g, ''); if (!o.a) return; }
                else { o.q = s_(it.q || it.pre, 400); o.a = LET(it.a); if (!o.a) { if (it.ans) { o.pre = s_(it.pre || it.q, 300); o.post = s_(it.post, 200); o.ans = s_(it.ans, 80); delete o.q; } else return; } }
                seen[n] = 1; items.push(o);
            });
            if (!items.length) return;
            const gg = { type: t, instr: s_(g.instr, 300), title: s_(g.title, 120), items };
            if (g.opts) gg.opts = g.opts.map(x => s_(x, 200)).slice(0, 14);
            if (t === 'map' && g.map) gg.map = { places: (g.map.places || []).slice(0, 10).map(p => ({ l: LET(p.l), x: num(p.x, 0, 100, 50), y: num(p.y, 0, 100, 50) })).filter(p => p.l), marks: (g.map.marks || []).slice(0, 8).map(p => ({ name: s_(p.name, 30), x: num(p.x, 0, 100, 50), y: num(p.y, 0, 100, 50) })), roads: (g.map.roads || []).slice(0, 10).filter(r => Array.isArray(r) && r.length === 4).map(r => r.map(v => num(v, 0, 100, 50))) };
            if (t === 'map' && (!gg.map || gg.map.places.length < 4)) return;
            out.push(gg);
        });
        const count = Object.keys(seen).length;
        return { groups: out, count };
    }
    function cleanL(j, p) {
        if (!j || !Array.isArray(j.script)) return null;
        const sp = (j.speakers || []).slice(0, 4).map(s => ({ id: s_(s.id, 4), name: s_(s.name, 30), sex: /^m/i.test(s.sex) ? 'm' : 'f', accent: s_(s.accent || 'British', 20) }));
        const script = j.script.filter(x => x && x.t).map(x => ({ s: s_(x.s, 4), t: s_(x.t, 900) })).slice(0, 120);
        const words = script.reduce((a, x) => a + x.t.split(/\s+/).length, 0);
        const g = cleanGroups(j.groups, p * 10 - 9, p * 10);
        if (script.length < 3 || words < 250 || g.count < 8 || !sp.length) return null;
        return { title: s_(j.title, 80), intro: s_(j.intro, 300), speakers: sp, script, groups: g.groups, count: g.count };
    }
    function cleanR(j, p) {
        if (!j || !Array.isArray(j.paras)) return null;
        const paras = j.paras.filter(x => x && x.t).map((x, i) => ({ l: s_(x.l || String.fromCharCode(65 + i), 2), t: s_(x.t, 3000) })).slice(0, 12);
        const words = paras.reduce((a, x) => a + x.t.split(/\s+/).length, 0);
        const r = p === 1 ? [1, 13] : p === 2 ? [14, 26] : [27, 40];
        const g = cleanGroups(j.groups, r[0], r[1], true);
        if (words < 450 || g.count < r[1] - r[0] - 1) return null;
        return { title: s_(j.title, 100), sub: s_(j.sub, 200), paras, groups: g.groups, count: g.count };
    }
    function cleanW(j) {
        if (!j || !j.t1 || !j.t2 || !j.t1.prompt || !j.t2.prompt) return null;
        const t1 = { type: String(j.t1.type || 'bar'), title: s_(j.t1.title, 140), prompt: s_(j.t1.prompt, 900), unit: s_(j.t1.unit, 20), chart: j.t1.chart || {} };
        return { t1, t2: { prompt: s_(j.t2.prompt, 1200) } };
    }
    function cleanS(j) {
        if (!j || !j.p1 || !j.p2 || !j.p3) return null;
        const qs = (a) => (Array.isArray(a) ? a : []).map(x => s_(x, 240)).filter(Boolean).slice(0, 6);
        const o = { p1: { topic: s_(j.p1.topic, 60), qs: qs(j.p1.qs) }, p2: { card: s_(j.p2.card, 200), points: qs(j.p2.points), follow: s_(j.p2.follow, 200) }, p3: { theme: s_(j.p3.theme, 60), qs: qs(j.p3.qs) } };
        return o.p1.qs.length >= 3 && o.p2.card && o.p3.qs.length >= 3 ? o : null;
    }

    /* ---------- the shared library: each part is made once, kept on the phone and in the database for everyone ---------- */
    const MEM = new Map();
    const idb = () => (typeof lrIDB !== 'undefined' && lrIDB) ? lrIDB : null;
    async function fbGet(k) { try { if (LOCAL && window.__fmStore) return window.__fmStore.get(k); if (typeof lrFbBase !== 'function') return null; await lrFbBase(); const s = await firebase.database().ref('fm/' + VER + '/' + k).once('value'); return s.val(); } catch (e) { return null; } }
    async function fbPut(k, v) { try { if (LOCAL && window.__fmStore) return window.__fmStore.set(k, v); if (typeof lrFbBase !== 'function') return; await lrFbBase(); await firebase.database().ref('fm/' + VER + '/' + k).set(v); } catch (e) { } }
    const BUSY = {};
    function part(n, sec, p) {
        const k = n + '_' + sec + (p || '');
        if (MEM.has(k)) return Promise.resolve(MEM.get(k));
        if (BUSY[k]) return BUSY[k];
        const clean = sec === 'L' ? (j) => cleanL(j, p) : sec === 'R' ? (j) => cleanR(j, p) : sec === 'W' ? cleanW : cleanS;
        return BUSY[k] = (async () => {
            let v = null;
            try { const x = idb() && await idb().get('fm_' + VER + '_' + k); if (x) v = clean(JSON.parse(x)); } catch (e) { }
            if (!v) { const x = await fbGet(k); if (x) { try { v = clean(JSON.parse(x)); if (v && idb()) idb().set('fm_' + VER + '_' + k, x); } catch (e) { } } }
            if (!v) {
                if (!aiOk()) throw { code: 'offline' };
                const sd = seed(n);
                const user = sec === 'L' ? JSON.stringify({ test: n, part: p, situation: sd.L[p - 1] }) : sec === 'R' ? JSON.stringify({ test: n, passage: p, topic: sd.R[p - 1] }) : sec === 'W' ? JSON.stringify({ test: n, task1_type: sd.W1.type, task1_about: sd.W1.about, task2_type: sd.W2.type, task2_about: sd.W2.about }) : JSON.stringify({ test: n, part1_topic: sd.S.p1, part2_card: sd.S.p2 });
                const sys = sec === 'L' ? LSYS(p) : sec === 'R' ? RSYS(p) : sec === 'W' ? WSYS : SSYS;
                for (let t = 0; t < 2 && !v; t++) { const j = await ai(sys, user, { max: sec === 'L' || sec === 'R' ? 7000 : 2500, temp: .75, check: (x) => !!clean(x) }); if (j) { v = clean(j); if (v) { const raw = JSON.stringify(j); fbPut(k, raw); if (idb()) idb().set('fm_' + VER + '_' + k, raw); } } }
                if (!v) throw { code: 'gen' };
            }
            MEM.set(k, v); return v;
        })().finally(() => { delete BUSY[k]; });
    }

    /* ---------- voices: every speaker gets a real voice and accent; a neutral narrator reads the instructions ---------- */
    const FV = ['coral', 'sage', 'shimmer', 'nova'], MV = ['ash', 'echo', 'onyx', 'ballad'];
    function voiceOf(L, id) {
        const sp = L.speakers.find(s => s.id === id) || L.speakers[0]; const i = Math.max(0, L.speakers.indexOf(sp));
        const sameSex = L.speakers.filter(s => s.sex === sp.sex), k = sameSex.indexOf(sp);
        return { v: (sp.sex === 'm' ? MV : FV)[(k + i) % 4], ins: 'Speak with a natural ' + sp.accent + ' English accent as ' + (sp.name || 'a speaker') + ' in a real ' + (L.speakers.length > 1 ? 'conversation' : 'talk') + ' from an IELTS listening test. Natural pace and intonation, like a real person, not an announcer.', sp };
    }
    const NARR = { v: 'fable', ins: 'You are the narrator of an IELTS listening test recording: calm, clear, neutral British English, steady pace.' };
    const ACACHE = new Map();
    async function ttsBlob(text, v, ins, ck) {
        if (ACACHE.has(ck)) return ACACHE.get(ck);
        try { const x = idb() && await idb().get('fma_' + ck); if (x && x.size) { ACACHE.set(ck, x); return x; } } catch (e) { }
        for (const [model, voice] of [['gpt-4o-mini-tts', v], ['tts-1', /ash|echo|onyx|ballad|fable/.test(v) ? (v === 'fable' ? 'fable' : 'onyx') : 'nova']]) {
            try {
                const body = { model, voice, input: text, response_format: 'mp3' }; if (model === 'gpt-4o-mini-tts') body.instructions = ins;
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
                if (r.ok) { const ab = await r.arrayBuffer(); if (ab.byteLength > 400) { const b = new Blob([ab], { type: 'audio/mpeg' }); ACACHE.set(ck, b); try { idb() && idb().set('fma_' + ck, b); } catch (e) { } return b; } }
            } catch (e) { }
        }
        return null;
    }
    /* the full recording of one part: narrator + every turn, made before it plays so there are no gaps */
    function partTrack(n, p, L) {
        const lines = [{ t: 'Part ' + p + '. ' + (L.intro || ''), voice: NARR }, { pause: p === 1 ? 20 : 25, t: 'First, you have some time to look at questions ' + (p * 10 - 9) + ' to ' + (p * 10) + '.', voice: NARR }];
        L.script.forEach(x => { lines.push({ t: x.t, voice: voiceOf(L, x.s), s: x.s }); });
        lines.push({ t: 'That is the end of Part ' + p + '.' + (p < 4 ? ' You now have half a minute to check your answers.' : ' You now have two minutes to check your answers.'), voice: NARR, pauseAfter: p < 4 ? 20 : 0 });
        return lines;
    }
    /* one preparation per part: it starts as soon as the Listening page opens, and Start only waits for what is not ready yet */
    const PT = new Map();
    function prepTrack(n, p, L, onp) {
        const k = n + '_' + p; let job = PT.get(k);
        if (!job) {
            const lines = partTrack(n, p, L); job = { lines, done: 0, subs: new Set() };
            const jobs = lines.map((l, i) => async () => { l.blob = await ttsBlob(l.t, l.voice.v, l.voice.ins, n + '_' + p + '_' + i + '_' + VER); job.done++; job.subs.forEach(f => { try { f(job.done / lines.length); } catch (e) { } }); });
            const q = jobs.slice(); job.p = Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await q.shift()(); })).then(() => lines);
            job.p.catch(() => PT.delete(k)); PT.set(k, job);
            if (PT.size > 8) PT.delete(PT.keys().next().value);
        }
        if (onp) { job.subs.add(onp); onp(job.done / job.lines.length); job.p.then(() => job.subs.delete(onp), () => job.subs.delete(onp)); }
        return job.p;
    }
    function prepAll(n, from) { (async () => { for (let p = from; p <= 4; p++) { if (!T || T.n !== n) return; try { await prepTrack(n, p, T.parts[p - 1], null); } catch (e) { } } })(); }

    /* ---------- marking: the official IELTS Academic band tables ---------- */
    const LB = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
    const RB = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
    const band = (raw, total, T) => { const r = Math.round(raw / Math.max(1, total) * 40); return (T.find(x => r >= x[0]) || [0, 0])[1]; };
    const roundBand = (x) => { const f = x - Math.floor(x); return f < .25 ? Math.floor(x) : f < .75 ? Math.floor(x) + .5 : Math.ceil(x); };
    /* calibrated marking: official key features, temperature 0, two independent examiners, a third when they disagree by more than one band */
    const CAL = 'Calibrate exactly like a trained, certificated examiner: for each criterion pick the band whose descriptor fits BEST. Do not drag marks towards the middle: a genuinely strong candidate must get 7, 7.5, 8 or higher, a weak one 4-5. Never inflate and never deflate; your mark must be within 0.5 of an official examiner. A half band means most, but not all, features of the higher band are shown. ';
    const WBANDS = 'Key features. TA/TR 9 fully satisfies all requirements; 8 covers all requirements, well-developed ideas; 7 all parts addressed, clear position/overview, main ideas extended and supported; 6 all parts addressed but some more fully, some ideas underdeveloped; 5 partial, limited development, position or overview unclear; 4 minimal or tangential. CC 9 cohesion attracts no attention; 8 logical sequencing, all aspects of cohesion managed well; 7 clear progression, range of devices with some under/over-use; 6 coherent but cohesion faulty or mechanical; 5 lacks overall progression, devices inaccurate or over-used; 4 not arranged coherently. LR 9 wide, natural, sophisticated; 8 wide and flexible, skilful uncommon items, rare slips; 7 enough range for precision, less common items with awareness of collocation, occasional errors; 6 adequate range, attempts less common words with some inaccuracy; 5 limited, noticeable errors; 4 basic and repetitive. GRA 9 full flexibility and accuracy; 8 wide range, majority of sentences error-free; 7 variety of complex structures, frequent error-free sentences; 6 mix of simple and complex, errors rarely impede; 5 limited range, complex sentences less accurate, frequent errors; 4 very limited, errors predominate. ';
    const SBANDS = 'Key features. FC 9 fluent, hesitation only to find ideas, fully coherent; 8 fluent, rare repetition or self-correction, develops topics coherently and appropriately; 7 speaks at length without noticeable effort, some hesitation or repetition, flexible connectives; 6 willing to speak at length but loses coherence at times, some repetition or hesitation; 5 keeps going but relies on repetition, self-correction or slow speech, over-uses simple connectives; 4 cannot respond without noticeable pauses, simple sentences. LR 9 full flexibility and precision, idiomatic; 8 wide resource, uses less common and idiomatic items skilfully, occasional inaccuracies; 7 flexible on various topics, some less common/idiomatic vocabulary with awareness of style and collocation; 6 wide enough to discuss at length, meaning clear despite inappropriacies, paraphrases successfully; 5 manages familiar topics, limited flexibility, paraphrase attempts mixed; 4 basic vocabulary, frequent inappropriate choices. GRA 9 full range, naturally and accurately; 8 wide range flexibly, majority of sentences error-free; 7 range of complex structures with some flexibility, frequent error-free sentences; 6 mix of simple and complex, limited flexibility, errors rarely impede; 5 basic forms fairly accurate, limited complex structures with errors; 4 basic sentences, subordinate structures rare, frequent errors. PR (estimate from the transcript: recognisable words, garbled or mis-heard words, fluency and length) 8-9 easy to understand throughout; 7 generally easy to understand; 6 generally understood, some mispronunciation; 5 some words unclear; 4 often unclear. ';
    async function mark(sys, user, keys, o) {
        const one = (tag) => ai(sys + ' ' + tag, user, Object.assign({}, o, { temp: 0, check: (v) => keys.every(k => isFinite(+v[k])) }));
        const P = (await Promise.all([one('Examiner A: assess the criteria in the order given.'), one('Examiner B: assess the criteria in reverse order, then fill the other fields.')])).filter(Boolean);
        if (!P.length) return null;
        if (P.length === 2 && keys.some(k => Math.abs(+P[0][k] - +P[1][k]) > 1)) { const c = await one('Senior examiner, deciding vote: read everything twice, then assess each criterion with care.'); if (c) P.push(c); }
        const out = Object.assign({}, P[0]);
        keys.forEach(k => { const v = P.map(x => num(x[k], 0, 9, 0)).sort((a, b) => a - b); out[k] = v.length === 3 ? v[1] : v.reduce((a, b) => a + b, 0) / v.length; });
        out.passes = P.length; return out;
    }
    const bandStr = (b) => b == null ? '–' : (+b).toFixed(1);
    const nrm = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[’'`]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\b(a|an|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
    function gapRight(ans, key) {
        const a = nrm(ans); if (!a) return false;
        return String(key).split('/').some(k => { k = k.trim(); const opt = k.replace(/\(([^)]*)\)/g, '').trim(); const full = k.replace(/[()]/g, ''); return a === nrm(opt) || a === nrm(full); });
    }
    function markGroups(groups, ans) {
        let raw = 0, total = 0; const rows = [];
        groups.forEach(g => g.items.forEach(it => {
            if (Array.isArray(it.n)) { const got = it.n.map(n => LET(ans[n])).filter(Boolean); const good = it.a.slice(); it.n.forEach((n, i) => { total++; const x = got[i]; const ok = !!x && good.indexOf(x) >= 0 && got.indexOf(x) === i; if (ok) raw++; rows.push({ n, ok, you: ans[n] || '', key: it.a.join(' + ') }); }); return; }
            total++; const y = ans[it.n] || '';
            const ok = it.ans != null ? gapRight(y, it.ans) : g.type === 'headings' ? String(y).toLowerCase() === it.a : String(y).toUpperCase() === it.a || LET(y) === it.a && it.a.length === 1;
            if (ok) raw++; rows.push({ n: it.n, ok, you: y, key: it.ans != null ? String(it.ans).split('/')[0] : it.a });
        }));
        return { raw, total, rows };
    }

    /* ---------- the learner's mock data ---------- */
    function FMS() { const u = U(); if (!u.fm || typeof u.fm !== 'object') u.fm = {}; u.fm.t = u.fm.t || {}; return u.fm; }
    function TS(n) { const f = FMS(); f.t[n] = f.t[n] || { st: 'L', ans: {}, lp: 1 }; return f.t[n]; }

    /* ===================== THE SCREEN ===================== */
    let EL = null, VIEW = '', T = null, CUR = 0, RET = null, OLD = null, TEA = null, closedAt = 0;
    function open() {
        if (OLD) { OLD.remove(); OLD = null; }
        if (EL) return;
        RET = D.activeElement;
        EL = D.createElement('div'); EL.id = 'fm'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'FullMock IELTS tests');
        EL.innerHTML = '<div class="fm-top" role="banner"><button type="button" class="fm-ib" data-a="close" aria-label="Close">' + I('x') + '</button><div class="fm-tt"><b id="fm-title">FullMock</b><span id="fm-sub">80 full IELTS Academic tests</span></div><div id="fm-timer" class="fm-timer" hidden></div></div><div class="fm-main" id="fm-main" role="main" tabindex="-1"></div><div id="fm-nav" class="fm-nav" hidden></div>';
        D.body.appendChild(EL); D.documentElement.classList.add('fm-lock');
        EL.addEventListener('click', onClick); EL.addEventListener('input', onInput, true); EL.addEventListener('change', onInput, true);
        D.addEventListener('keydown', onKey); addEventListener('popstate', onPop); D.addEventListener('visibilitychange', onVis);
        try { history.pushState({ fm: 1 }, ''); } catch (e) { }
        requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
        go('lib');
    }
    function close() {
        if (!EL) return; stopAll(); persist();
        EL.classList.remove('on'); D.documentElement.classList.remove('fm-lock');
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop); D.removeEventListener('visibilitychange', onVis);
        const el = EL; EL = null; OLD = el; VIEW = '';
        setTimeout(() => { if (OLD !== el) return; if (TEA) TEA.stop(); el.remove(); OLD = null; }, REDUCED ? 0 : 340);
        try { if (history.state && history.state.fm) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; try { history.pushState({ fm: 1 }, ''); } catch (e) { } if (VIEW === 'lib') close(); else leaveTest(); }
    function onKey(e) { if (!EL) return; if (e.key === 'Escape' && VIEW === 'lib') close(); }
    function onVis() { if (D.hidden) persist(); }
    function head(t, s) { $('fm-title').textContent = t; $('fm-sub').textContent = s || ''; }
    const V = {};
    function go(v, a) { stopAll(); VIEW = v; EL.className = 'on v-' + v; $('fm-timer').hidden = true; $('fm-nav').hidden = true; const m = $('fm-main'); m.innerHTML = V[v](a || {}); m.scrollTop = 0; mountTea(); }
    function mountTea() { const h = EL && EL.querySelector('#fm-main .fm-tea'); if (!h) return; if (!TEA && window.LRTeacher) { try { TEA = new LRTeacher(); TEA.amp = () => AMP.v; } catch (e) { } } if (TEA && TEA.ok) TEA.mount(h); else h.classList.add('flat'); }
    function leaveTest() { stopAll(); persist(); go('lib'); }

    /* ---------- the library of 40 tests ---------- */
    V.lib = () => {
        head('FullMock', '80 full IELTS Academic tests · 41–80 use 2026 topics'); const f = FMS();
        const best = Object.keys(f.t).map(k => f.t[k]).filter(x => x.res).map(x => x.res.overall);
        const hist = best.length ? '<div class="fm-stat"><span>' + I('check') + best.length + ' done</span><span>' + I('star') + 'Best ' + bandStr(Math.max.apply(null, best)) + '</span></div>' : '';
        return '<section class="fm-hero"><div class="fm-hx"><h1 class="fm-h1">The real IELTS, from start to finish</h1><p class="fm-p">Listening with real voices and accents, Reading, both Writing tasks and a Speaking test with Luna as your examiner. Same order, same timing and the same question types as the exam. Your band at the end.</p>' + hist + '</div>' +
            '<ol class="fm-order"><li>' + I('listen') + '<b>Listening</b><span>4 parts · 40 questions · about 30 min</span></li><li>' + I('read') + '<b>Reading</b><span>3 passages · 40 questions · 60 min</span></li><li>' + I('write') + '<b>Writing</b><span>Task 1 + Task 2 · 60 min</span></li><li>' + I('speak') + '<b>Speaking</b><span>3 parts · 11–14 min</span></li></ol></section>' +
            '<div class="fm-grid">' + Array.from({ length: N }, (_, i) => i + 1).map(n => {
                const t = f.t[n], st = t && t.res ? 'done' : t && (t.st !== 'L' || Object.keys(t.ans || {}).length) ? 'wip' : '';
                return '<button type="button" class="fm-card ' + st + '" data-a="test" data-n="' + n + '"><span class="fm-n">Test ' + n + (n > 40 ? ' <i class="fm-new">2026</i>' : '') + '</span><b>' + esc(testName(n)) + '</b><small>' + esc(seed(n).L[0]) + '</small>' +
                    '<span class="fm-cs">' + (st === 'done' ? '<em class="b">' + bandStr(t.res.overall) + '</em>Band' : st === 'wip' ? '<em>' + ({ L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' }[t.st] || '') + '</em>Continue' : 'Start') + '</span></button>';
            }).join('') + '</div>';
    };
    V.cover = (a) => {
        const n = a.n, t = TS(n), sd = seed(n); head('Test ' + n, testName(n));
        const step = ['L', 'R', 'W', 'S'].indexOf(t.st);
        return '<section class="fm-cover"><div class="fm-tea big"></div><div><h1 class="fm-h1">Test ' + n + '</h1><p class="fm-p">Reading: ' + esc(sd.R.join(' · ')) + '. Writing Task 2: ' + esc(sd.W2.about) + '. Speaking: ' + esc(sd.S.p1) + '.</p>' +
            '<ol class="fm-steps">' + [['L', 'listen', 'Listening', 'Plays once, like the real exam. Use headphones.'], ['R', 'read', 'Reading', '60 minutes for 3 passages.'], ['W', 'write', 'Writing', '60 minutes: Task 1 (150+ words), Task 2 (250+ words).'], ['S', 'speak', 'Speaking', 'Microphone on. Luna asks, you answer aloud.']].map((x, i) => '<li class="' + (i < step ? 'ok' : i === step ? 'now' : '') + '">' + I(i < step ? 'check' : x[1]) + '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span></li>').join('') + '</ol>' +
            '<p class="fm-note">' + I('warn') + 'Like the real test: the timer keeps running, the audio plays once, and you cannot go back to a finished section.</p>' +
            '<div class="fm-row"><button type="button" class="fm-btn pri big" data-a="startSec" data-n="' + n + '">' + I('play') + (step > 0 || Object.keys(t.ans).length ? 'Continue: ' : 'Start: ') + ['Listening', 'Reading', 'Writing', 'Speaking'][step] + '</button>' +
            (t.res ? '<button type="button" class="fm-btn" data-a="result" data-n="' + n + '">See your result</button><button type="button" class="fm-btn" data-a="redo" data-n="' + n + '">' + I('retry') + 'Take it again</button>' : '') + '</div><p class="fm-err" id="fm-err" role="alert"></p></div></section>';
    };
    V.wait = (a) => '<div class="fm-wait"><div class="fm-tea"></div><p class="fm-think"><i class="fm-spin"></i><span id="fm-wt">' + esc(a.t || 'Preparing the test…') + '</span></p><div class="fm-bar"><i id="fm-wb"></i></div><p class="fm-small">The first time anyone opens a test, Luna writes it. After that it opens at once for everyone.</p></div>';
    async function startSec(n) {
        CUR = n; const t = TS(n);
        if (t.res && t.st === 'done') { go('result', { n }); return; }
        if (!t.t0) { t.t0 = Date.now(); persist(); }
        if (t.st === 'L') return runListening(n);
        if (t.st === 'R') return runReading(n);
        if (t.st === 'W') return runWriting(n);
        if (t.st === 'S') return runSpeaking(n);
        if (t.st === 'mark') return markAll(n);
    }
    function failLoad(e) { go('cover', { n: CUR }); const er = $('fm-err'); if (er) er.textContent = e && e.code === 'offline' ? 'FullMock needs the internet to open a test for the first time.' : 'Luna could not prepare this part right now. Try again in a minute.'; }
    function persist() { save(); }
    const AMP = { v: 0 };

    /* ---------- timer ---------- */
    const TM = { iv: 0 };
    function timer(deadline, onEnd, label) {
        clearInterval(TM.iv); const el = $('fm-timer'); el.hidden = false;
        const f = () => { const left = (deadline - Date.now()) / 1000; el.innerHTML = I('clock') + '<b>' + mmss(left) + '</b><span>' + esc(label || '') + '</span>'; el.classList.toggle('low', left < 300); if (left <= 0) { clearInterval(TM.iv); onEnd(); } };
        f(); TM.iv = setInterval(f, 500);
    }
    function stopAll() { clearInterval(TM.iv); stopAudio(); stopRec(); }

    /* ---------- drawing questions ---------- */
    function qInput(n, it, g, ans) {
        const v = ans[n] == null ? '' : ans[n];
        if (it.ans != null) return '<input class="fm-gap" data-q="' + n + '" id="fm-q' + n + '" value="' + esc(v) + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Question ' + n + '">';
        let opts = [];
        if (g.type === 'tfng') opts = ['TRUE', 'FALSE', 'NOT GIVEN']; else if (g.type === 'ynng') opts = ['YES', 'NO', 'NOT GIVEN'];
        else if (g.type === 'headings') opts = (g.opts || []).map(o => (String(o).match(/^\s*([ivx]+)\b/i) || [])[1]).filter(Boolean).map(x => x.toLowerCase());
        else if (g.type === 'map') opts = (g.map.places || []).map(p => p.l);
        else opts = (g.opts || []).map(o => LET(o)).filter(Boolean);
        if (!opts.length) opts = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
        return '<select class="fm-sel" data-q="' + n + '" id="fm-q' + n + '" aria-label="Question ' + n + '"><option value=""></option>' + opts.map(o => '<option' + (String(v) === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    }
    function groupHTML(g, ans) {
        const ns = g.items.map(it => Array.isArray(it.n) ? it.n : [it.n]).flat(); const from = Math.min.apply(null, ns), to = Math.max.apply(null, ns);
        let h = '<section class="fm-grp"><h3 class="fm-gh">Questions ' + from + (to > from ? '–' + to : '') + '</h3><p class="fm-ins">' + esc(g.instr) + '</p>' + (g.title ? '<h4 class="fm-gt">' + esc(g.title) + '</h4>' : '');
        if (g.opts && g.opts.length && g.type !== 'mcq') h += '<div class="fm-box">' + g.opts.map(o => '<p>' + esc(o) + '</p>').join('') + '</div>';
        if (g.type === 'map') h += mapSVG(g.map);
        h += '<div class="fm-items' + (/form|notes|table/.test(g.type) ? ' form' : '') + '">' + g.items.map(it => {
            if (Array.isArray(it.n)) return '<div class="fm-it" id="fm-i' + it.n[0] + '"><p class="fm-q"><b>' + it.n.join(' and ') + '</b> ' + esc(it.q) + '</p><div class="fm-multi" data-qs="' + it.n.join(',') + '">' + it.o.map(o => { const l = LET(o); const on = it.n.some(n => ans[n] === l); return '<label class="fm-ch"><input type="checkbox" value="' + l + '"' + (on ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div></div>';
            if (g.type === 'mcq') return '<div class="fm-it" id="fm-i' + it.n + '"><p class="fm-q"><b>' + it.n + '</b> ' + esc(it.q) + '</p><div class="fm-mcq">' + it.o.map(o => { const l = LET(o); return '<label class="fm-ch"><input type="radio" name="fm-r' + it.n + '" data-q="' + it.n + '" value="' + l + '"' + (ans[it.n] === l ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div></div>';
            if (it.ans != null) return '<div class="fm-it fm-line" id="fm-i' + it.n + '"><span class="fm-qn">' + it.n + '</span><span>' + esc(it.pre) + ' ' + qInput(it.n, it, g, ans) + ' ' + esc(it.post) + '</span></div>';
            return '<div class="fm-it fm-line" id="fm-i' + it.n + '"><span class="fm-qn">' + it.n + '</span><span class="fm-qt">' + esc(it.q) + '</span>' + qInput(it.n, it, g, ans) + '</div>';
        }).join('') + '</div></section>';
        return h;
    }
    function mapSVG(m) {
        const X = (v) => 20 + v * 5.6, Y = (v) => 20 + v * 3.6;
        return '<figure class="fm-map"><svg viewBox="0 0 600 400" role="img" aria-label="Map for the questions">' +
            '<rect x="6" y="6" width="588" height="388" rx="14" class="bg"/>' + (m.roads || []).map(r => '<line x1="' + X(r[0]) + '" y1="' + Y(r[1]) + '" x2="' + X(r[2]) + '" y2="' + Y(r[3]) + '" class="road"/>').join('') +
            (m.marks || []).map(k => { const w = Math.max(70, k.name.length * 7.4 + 16); return '<g><rect x="' + (X(k.x) - w / 2) + '" y="' + (Y(k.y) - 16) + '" width="' + w + '" height="32" rx="7" class="bld"/><text x="' + X(k.x) + '" y="' + (Y(k.y) + 5) + '" class="lbl">' + esc(k.name) + '</text></g>'; }).join('') +
            (m.places || []).map(p => '<g><circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="15" class="pl"/><text x="' + X(p.x) + '" y="' + (Y(p.y) + 5.5) + '" class="plt">' + esc(p.l) + '</text></g>').join('') +
            '<g transform="translate(560 44)"><path d="M0-22 7 0H-7z" class="n"/><text y="18" class="nt">N</text></g></svg></figure>';
    }
    function navHTML(ns, ans) { return ns.map(n => '<button type="button" class="' + (ans[n] != null && String(ans[n]).trim() ? 'on' : '') + '" data-a="jump" data-q="' + n + '">' + n + '</button>').join(''); }
    function showNav(from, to, ans) { const nv = $('fm-nav'); nv.hidden = false; const ns = []; for (let i = from; i <= to; i++) ns.push(i); nv.innerHTML = navHTML(ns, ans); }
    function refreshNav(ans) { EL.querySelectorAll('#fm-nav button').forEach(b => b.classList.toggle('on', ans[b.dataset.q] != null && String(ans[b.dataset.q]).trim() !== '')); }
    function onInput(e) {
        const t = e.target; if (!EL || !EL.contains(t) || !CUR) return; const ts = TS(CUR);
        if (t.dataset && t.dataset.q) { ts.ans[t.dataset.q] = t.value; refreshNav(ts.ans); }
        const mw = t.closest && t.closest('.fm-multi');
        if (mw) { const ns = mw.dataset.qs.split(',').map(Number), on = [...mw.querySelectorAll('input:checked')].map(x => x.value); if (on.length > ns.length) { t.checked = false; toast('Choose ' + ns.length + ' letters only'); return; } ns.forEach((n, i) => { ts.ans[n] = on[i] || ''; }); refreshNav(ts.ans); }
        if (t.id === 'fm-w1' || t.id === 'fm-w2') { ts[t.id === 'fm-w1' ? 'w1' : 'w2'] = t.value; wcount(); }
        if (t.id === 'fm-notes') ts.notes = t.value;
        clearTimeout(onInput.t); onInput.t = setTimeout(persist, 800);
    }

    /* ===================== LISTENING ===================== */
    const AU = { el: null, tok: 0 };
    function stopAudio() { AU.tok++; AU.on = 0; if (AU.el) { try { AU.el.pause(); } catch (e) { } AU.el = null; } try { speechSynthesis.cancel(); } catch (e) { } AMP.v = 0; }
    /* one audio element for the whole recording, switched on by the Start tap: phones (iPhone above all) then let every part play */
    const SIL = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAA2AAVVVVVVVVVVVVVVVVVVVxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Oqqqqqqqqqqqqqqqqqqqqx8fHx8fHx8fHx8fHx8fj4+Pj4+Pj4+Pj4+Pj4///////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAANgmVBi7QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
    function player() {
        if (AU.p) return AU.p;
        const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', ''); AU.p = a;
        try { const ctx = window.__fmCtx = window.__fmCtx || new (window.AudioContext || window.webkitAudioContext)(); const src = ctx.createMediaElementSource(a); const an = ctx.createAnalyser(); an.fftSize = 256; src.connect(an); an.connect(ctx.destination); AU.an = an; } catch (e) { AU.an = null; }
        return a;
    }
    function unlock() { try { const a = player(); if (window.__fmCtx && window.__fmCtx.state === 'suspended') window.__fmCtx.resume(); a.src = SIL; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { } }
    async function runListening(n) {
        const t = TS(n);
        go('wait', { t: 'Preparing the Listening test…' });
        let parts;
        try { parts = []; for (let p = 1; p <= 4; p++) { $('fm-wt').textContent = 'Luna is preparing Listening Part ' + p + ' of 4…'; $('fm-wb').style.width = (p - 1) * 25 + '%'; parts.push(await part(n, 'L', p)); } }
        catch (e) { failLoad(e); return; }
        T = { n, parts }; part(n, 'R', 1).catch(() => { }); part(n, 'R', 2).catch(() => { });
        VIEW = 'listen'; EL.className = 'on v-listen'; head('Test ' + n + ' · Listening', 'The recording plays once');
        const all = parts.map((L, i) => '<div class="fm-lpart" id="fm-lp' + (i + 1) + '"><h2 class="fm-ph">Part ' + (i + 1) + '</h2>' + L.groups.map(g => groupHTML(g, t.ans)).join('') + '</div>').join('');
        $('fm-main').innerHTML = '<div class="fm-lwrap"><div class="fm-player" id="fm-pl"><span class="fm-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><b id="fm-pst">Ready</b><small id="fm-psub">Put on your headphones and press Start.</small></div><div class="fm-pbar"><i id="fm-ppos"></i></div><button type="button" class="fm-btn pri" data-a="lplay">' + I('play') + 'Start the recording</button></div>' + all + '<div class="fm-row end"><button type="button" class="fm-btn" data-a="lsubmit">Finish Listening' + I('next') + '</button></div></div>';
        showNav(1, 40, t.ans);
        EL.querySelectorAll('.fm-lpart').forEach((e, i) => { e.hidden = i + 1 < (t.lp || 1); });
        if (t.lp > 1) $('fm-psub').textContent = 'You left during Part ' + t.lp + '. It starts again from the beginning of Part ' + t.lp + '.';
        const first = Math.min(4, t.lp || 1);
        prepTrack(n, first, parts[first - 1], (f) => { const e = $('fm-ppos'); if (e && !AU.on) e.style.width = (f * 100) + '%'; const st = $('fm-pst'); if (st && !AU.on) st.textContent = f >= 1 ? 'Ready · the recording is loaded' : 'Loading the recording… ' + Math.round(f * 100) + '%'; }).catch(() => { });
        prepAll(n, first);
    }
    async function playListening(btn) {
        const n = T.n, t = TS(n), tok = ++AU.tok; btn.remove(); AU.on = 1; unlock();
        for (let p = t.lp || 1; p <= 4; p++) {
            if (tok !== AU.tok) return;
            t.lp = p; persist();
            EL.querySelectorAll('.fm-lpart').forEach((e, i) => { e.hidden = i + 1 < p; });
            const el = $('fm-lp' + p); if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
            $('fm-pst').textContent = 'Part ' + p + ' · preparing the recording…';
            const lines = await prepTrack(n, p, T.parts[p - 1], (f) => { const e = $('fm-ppos'); if (e) e.style.width = (f * 100) + '%'; });
            if (p < 4) prepAll(n, p + 1);
            if (tok !== AU.tok) return;
            for (let i = 0; i < lines.length; i++) {
                if (tok !== AU.tok) return; const l = lines[i];
                $('fm-pst').textContent = 'Part ' + p + (l.voice === NARR ? '' : ' · ' + (l.voice.sp && l.voice.sp.name || ''));
                $('fm-psub').textContent = l.voice === NARR ? l.t : 'Listen and answer questions ' + (p * 10 - 9) + '–' + (p * 10);
                $('fm-ppos').style.width = (i / lines.length * 100) + '%';
                await playLine(l, tok);
                if (l.pause) await countdown(l.pause, tok, 'Look at questions ' + (p * 10 - 9) + '–' + (p * 10));
                if (l.pauseAfter) await countdown(l.pauseAfter, tok, 'Check your answers');
                await sleep(l.voice === NARR ? 600 : 280);
            }
        }
        if (tok !== AU.tok) return;
        t.lp = 5; persist();
        $('fm-pst').textContent = 'The recording has finished'; $('fm-psub').textContent = 'Check your answers. Listening ends automatically.';
        t.ldl = t.ldl || Date.now() + (LOCAL && window.__fmFast ? 1500 : 120000); timer(t.ldl, () => submitListening(), 'to check');
    }
    function countdown(s, tok, label) { if (LOCAL && window.__fmFast) s = s * .02; return new Promise(res => { const t0 = Date.now(); const iv = setInterval(() => { if (tok !== AU.tok) { clearInterval(iv); return res(); } const left = s - (Date.now() - t0) / 1000; const e = $('fm-psub'); if (e) e.textContent = label + ' · ' + Math.ceil(Math.max(0, left)) + ' s'; if (left <= 0) { clearInterval(iv); res(); } }, 250); }); }
    function playLine(l, tok) {
        return new Promise(res => {
            if (!l.blob) return sysSpeak(l, tok).then(res);
            const a = player(); AU.el = a; try { if (a._u) URL.revokeObjectURL(a._u); } catch (e) { } a._u = URL.createObjectURL(l.blob); a.src = a._u;
            let raf = 0; const an = AU.an;
            const buf = new Uint8Array(256);
            const f = () => { if (an) { an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; s += x * x; } AMP.v = Math.min(1, Math.sqrt(s / buf.length) * 4.5); } EL && EL.querySelectorAll('.fm-eq i').forEach((b, i) => { b.style.transform = 'scaleY(' + (.25 + AMP.v * (1 + .6 * Math.sin(Date.now() / 90 + i))) + ')'; }); raf = requestAnimationFrame(f); }; f();
            const end = () => { cancelAnimationFrame(raf); AMP.v = 0; res(); };
            a.onended = end; a.onerror = end;
            try { if (window.__fmCtx && window.__fmCtx.state === 'suspended') window.__fmCtx.resume(); } catch (e) { }
            const pr = a.play(); if (pr && pr.catch) pr.catch((err) => { if (err && err.name === 'NotAllowedError') { a.onended = a.onerror = null; cancelAnimationFrame(raf); sysSpeak(l, tok).then(end); } else if (!(err && err.name === 'AbortError')) end(); });
        });
    }
    function sysSpeak(l, tok) {
        return new Promise(res => {
            try {
                const u = new SpeechSynthesisUtterance(l.t), vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); const male = l.voice.sp && l.voice.sp.sex === 'm';
                const pick = vs.filter(v => male ? /male|daniel|george|david|guy|ryan/i.test(v.name) && !/female/i.test(v.name) : /female|samantha|libby|sonia|aria|jenny|karen|serena/i.test(v.name));
                u.voice = pick[0] || vs[0] || null; u.rate = .95; u.pitch = male ? .9 : 1.08; u.onend = res; u.onerror = res; speechSynthesis.speak(u);
                setTimeout(res, l.t.split(/\s+/).length * 520 + 2500);
            } catch (e) { res(); }
        });
    }
    function submitListening() {
        const t = TS(CUR); stopAll(); const ans = t.ans;
        const groups = T.parts.map(L => L.groups).flat(); const m = markGroups(groups, ans);
        t.L = { raw: m.raw, total: m.total, band: band(m.raw, m.total, LB), rows: m.rows };
        t.st = 'R'; t.rdl = 0; persist();
        go('between', { n: CUR, done: 'Listening', next: 'Reading', info: '3 passages, 40 questions, 60 minutes. The timer starts when you press Start.' });
    }
    V.between = (a) => '<section class="fm-cover"><div class="fm-tea big"></div><div><h1 class="fm-h1">' + esc(a.done) + ' finished</h1><p class="fm-p">Your answers are saved. Next: <b>' + esc(a.next) + '</b>. ' + esc(a.info) + '</p><div class="fm-row"><button type="button" class="fm-btn pri big" data-a="startSec" data-n="' + a.n + '">' + I('play') + 'Start ' + esc(a.next) + '</button><button type="button" class="fm-btn" data-a="lib">Take a break</button></div><p class="fm-err" id="fm-err" role="alert"></p></div></section>';

    /* ===================== READING ===================== */
    async function runReading(n) {
        const t = TS(n); go('wait', { t: 'Preparing the Reading test…' });
        let ps; try { ps = []; for (let p = 1; p <= 3; p++) { $('fm-wt').textContent = 'Luna is preparing Reading Passage ' + p + ' of 3…'; $('fm-wb').style.width = (p - 1) * 33 + '%'; ps.push(await part(n, 'R', p)); } } catch (e) { failLoad(e); return; }
        T = { n, ps, cur: t.rp || 1 }; part(n, 'W').catch(() => { }); part(n, 'S').catch(() => { });
        VIEW = 'read'; EL.className = 'on v-read'; head('Test ' + n + ' · Reading', '60 minutes · 40 questions');
        t.rdl = t.rdl || Date.now() + 60 * 60000; persist();
        paintReading(); showNav(1, 40, t.ans);
        timer(t.rdl, () => { toast('Time is up'); submitReading(); }, 'left');
    }
    function paintReading() {
        const t = TS(T.n), p = T.cur, P2 = T.ps[p - 1];
        $('fm-main').innerHTML = '<div class="fm-rtabs" role="tablist">' + [1, 2, 3].map(i => '<button type="button" role="tab" aria-selected="' + (i === p) + '" data-a="rtab" data-p="' + i + '">Passage ' + i + '</button>').join('') + '<span class="fm-flex"></span><button type="button" class="fm-btn sm" data-a="rsubmit">Finish Reading' + I('next') + '</button></div>' +
            '<div class="fm-split"><article class="fm-paper fm-pass"><p class="fm-rlab">Reading Passage ' + p + '</p><h2 class="fm-ptitle">' + esc(P2.title) + '</h2>' + (P2.sub ? '<p class="fm-psub">' + esc(P2.sub) + '</p>' : '') +
            P2.paras.map(x => '<p class="fm-para">' + (P2.groups.some(g => /headings|matchinfo/.test(g.type)) ? '<b class="fm-pl">' + esc(x.l) + '</b>' : '') + esc(x.t) + '</p>').join('') + '</article>' +
            '<div class="fm-paper fm-qs">' + P2.groups.map(g => groupHTML(g, t.ans)).join('') + (p < 3 ? '<div class="fm-row end"><button type="button" class="fm-btn pri" data-a="rtab" data-p="' + (p + 1) + '">Passage ' + (p + 1) + I('next') + '</button></div>' : '<div class="fm-row end"><button type="button" class="fm-btn pri" data-a="rsubmit">Finish Reading' + I('check') + '</button></div>') + '</div></div>';
        $('fm-main').scrollTop = 0;
    }
    function submitReading(sure) {
        const t = TS(CUR);
        const groups = T.ps.map(x => x.groups).flat(); const m = markGroups(groups, t.ans);
        const empty = m.rows.filter(r => !String(r.you).trim()).length;
        if (!sure && empty && Date.now() < t.rdl) { modal('<h3>Finish Reading?</h3><p>' + empty + ' questions have no answer. You cannot come back to Reading.</p><div class="fm-row end"><button type="button" class="fm-btn" data-a="mclose">Keep working</button><button type="button" class="fm-btn pri" data-a="rsure">Finish</button></div>'); return; }
        stopAll();
        t.R = { raw: m.raw, total: m.total, band: band(m.raw, m.total, RB), rows: m.rows }; t.st = 'W'; persist();
        go('between', { n: CUR, done: 'Reading', next: 'Writing', info: 'Task 1 and Task 2, 60 minutes in total. Spend about 20 minutes on Task 1 and 40 on Task 2.' });
    }

    /* ===================== WRITING ===================== */
    const PAL = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300'];
    function chartSVG(t1) {
        const c = t1.chart || {}, ty = t1.type, W = 640, H = 380, pad = { l: 58, r: 20, t: 40, b: 60 };
        const title = '<text x="' + W / 2 + '" y="24" class="ct">' + esc(t1.title) + '</text>';
        if ((ty === 'bar' || ty === 'line') && Array.isArray(c.x) && Array.isArray(c.series)) {
            const ser = c.series.slice(0, 5).map(s => ({ name: s_(s.name, 30), v: (s.v || []).map(Number) })), xs = c.x.slice(0, 10).map(x => s_(x, 14));
            const max = Math.max(1, ...ser.map(s => Math.max(...s.v.filter(isFinite))));
            const step = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / step * 1.05) * step / (max / step > 5 ? 1 : 2) * (max / step > 5 ? 1 : 2);
            const ymax = Math.ceil(max / (step / 2)) * (step / 2) || 1;
            const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b, X = (i) => pad.l + (xs.length === 1 ? iw / 2 : ty === 'bar' ? (i + .5) * iw / xs.length : i * iw / (xs.length - 1)), Y = (v) => pad.t + ih - v / ymax * ih;
            let g = ''; for (let k = 0; k <= 5; k++) { const v = ymax * k / 5; g += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="grid"/><text x="' + (pad.l - 8) + '" y="' + (Y(v) + 4) + '" class="ax e">' + (+v.toFixed(2)) + '</text>'; }
            xs.forEach((x, i) => { g += '<text x="' + X(i) + '" y="' + (H - pad.b + 18) + '" class="ax">' + esc(x) + '</text>'; });
            if (ty === 'bar') { const bw = Math.min(34, iw / xs.length / (ser.length + 1)); ser.forEach((s, k) => s.v.forEach((v, i) => { if (!isFinite(v)) return; const x = X(i) - bw * ser.length / 2 + k * bw; g += '<rect x="' + (x + 1) + '" y="' + Y(v) + '" width="' + (bw - 2) + '" height="' + (pad.t + ih - Y(v)) + '" rx="3" fill="' + PAL[k] + '"/>'; })); }
            else ser.forEach((s, k) => { g += '<polyline fill="none" stroke="' + PAL[k] + '" stroke-width="2.5" points="' + s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ') + '"/>' + s.v.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="4" fill="' + PAL[k] + '" stroke="#fff" stroke-width="2"/>').join(''); });
            const leg = ser.map((s, k) => '<g transform="translate(' + (pad.l + k * 150) + ' ' + (H - 18) + ')"><rect width="12" height="12" rx="3" fill="' + PAL[k] + '"/><text x="18" y="10" class="lg">' + esc(s.name) + '</text></g>').join('');
            return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="fm-chart" role="img" aria-label="' + esc(t1.title) + '">' + title + g + (t1.unit ? '<text x="14" y="' + (pad.t + ih / 2) + '" class="ax u" transform="rotate(-90 14 ' + (pad.t + ih / 2) + ')">' + esc(t1.unit) + '</text>' : '') + '<line x1="' + pad.l + '" x2="' + pad.l + '" y1="' + pad.t + '" y2="' + (pad.t + ih) + '" class="axis"/><line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + (pad.t + ih) + '" y2="' + (pad.t + ih) + '" class="axis"/>' + leg + '</svg>';
        }
        if (ty === 'pie' && Array.isArray(c.pies)) {
            const pies = c.pies.slice(0, 3), r = 92, names = []; pies.forEach(p => (p.slices || []).forEach(s => { if (names.indexOf(s.name) < 0) names.push(s.name); }));
            let g = ''; pies.forEach((p, k) => {
                const cx = W / (pies.length + 1) * (k + 1), cy = 168, tot = (p.slices || []).reduce((a, s) => a + (+s.v || 0), 0) || 1; let a0 = -Math.PI / 2;
                (p.slices || []).forEach(s => { const a1 = a0 + (+s.v || 0) / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, col = PAL[names.indexOf(s.name) % 6]; g += '<path d="M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(a0)) + ' ' + (cy + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + (cx + r * Math.cos(a1)) + ' ' + (cy + r * Math.sin(a1)) + 'Z" fill="' + col + '" stroke="#fff" stroke-width="2"/>'; const am = (a0 + a1) / 2; if (a1 - a0 > .25) g += '<text x="' + (cx + r * .62 * Math.cos(am)) + '" y="' + (cy + r * .62 * Math.sin(am) + 4) + '" class="pv">' + esc(s.v) + '%</text>'; a0 = a1; });
                g += '<text x="' + cx + '" y="' + (cy + r + 24) + '" class="pt">' + esc(p.title) + '</text>';
            });
            const leg = names.slice(0, 6).map((nm, k) => '<g transform="translate(' + (30 + (k % 3) * 200) + ' ' + (H - 34 + Math.floor(k / 3) * 18) + ')"><rect width="12" height="12" rx="3" fill="' + PAL[k] + '"/><text x="18" y="10" class="lg">' + esc(nm) + '</text></g>').join('');
            return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="fm-chart" role="img" aria-label="' + esc(t1.title) + '">' + title + g + leg + '</svg>';
        }
        if (ty === 'table' && Array.isArray(c.cols) && Array.isArray(c.rows)) return '<div class="fm-tbl"><p class="ct">' + esc(t1.title) + '</p><table><thead><tr>' + c.cols.slice(0, 7).map(x => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + c.rows.slice(0, 10).map(r => '<tr>' + (r || []).slice(0, 7).map((x, i) => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</tbody></table>' + (t1.unit ? '<p class="u">' + esc(t1.unit) + '</p>' : '') + '</div>';
        if (ty === 'process' && Array.isArray(c.steps)) return '<div class="fm-proc"><p class="ct">' + esc(t1.title) + '</p><ol>' + c.steps.slice(0, 12).map(s => '<li><span>' + esc(s) + '</span></li>').join('') + '</ol></div>';
        if (ty === 'map' && Array.isArray(c.maps)) return '<div class="fm-maps"><p class="ct">' + esc(t1.title) + '</p><div>' + c.maps.slice(0, 2).map(m => '<figure><figcaption>' + esc(m.title) + '</figcaption><svg viewBox="0 0 300 220" role="img" aria-label="' + esc(m.title) + '"><rect x="3" y="3" width="294" height="214" rx="10" class="bg"/>' + (m.items || []).slice(0, 14).map((it, k) => { const x = 10 + num(it.x, 0, 100, 0) * 2.6, y = 10 + num(it.y, 0, 100, 0) * 1.8, w = num(it.w, 4, 60, 18) * 2.6, h = num(it.h, 4, 60, 14) * 1.8; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + PAL[k % 6] + '" opacity=".22" stroke="' + PAL[k % 6] + '"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4) + '" class="ml">' + esc(it.name) + '</text>'; }).join('') + '</svg></figure>').join('') + '</div></div>';
        return '<p class="fm-p">' + esc(t1.title) + '</p>';
    }
    const words = (s) => (String(s || '').trim().match(/[A-Za-z’'-]+/g) || []).length;
    function wcount() { [1, 2].forEach(k => { const e = $('fm-wc' + k), t = $('fm-w' + k); if (e && t) { const n = words(t.value); e.textContent = n + ' words'; e.classList.toggle('ok', n >= (k === 1 ? 150 : 250)); } }); }
    async function runWriting(n) {
        const t = TS(n); go('wait', { t: 'Preparing the Writing test…' });
        let w; try { w = await part(n, 'W'); } catch (e) { failLoad(e); return; }
        T = { n, w, tab: t.wt || 1 }; part(n, 'S').catch(() => { });
        VIEW = 'write'; EL.className = 'on v-write'; head('Test ' + n + ' · Writing', '60 minutes · 2 tasks');
        t.wdl = t.wdl || Date.now() + 60 * 60000; persist();
        paintWriting(); timer(t.wdl, () => { toast('Time is up'); submitWriting(true); }, 'left');
    }
    function paintWriting() {
        const t = TS(T.n), k = T.tab, w = T.w;
        $('fm-main').innerHTML = '<div class="fm-rtabs" role="tablist">' + [1, 2].map(i => '<button type="button" role="tab" aria-selected="' + (i === k) + '" data-a="wtab" data-p="' + i + '">Task ' + i + '</button>').join('') + '<span class="fm-flex"></span><button type="button" class="fm-btn sm" data-a="wsubmit">Finish Writing' + I('next') + '</button></div>' +
            '<div class="fm-split"><div class="fm-paper"><p class="fm-rlab">Writing Task ' + k + '</p><p class="fm-small">' + (k === 1 ? 'You should spend about 20 minutes on this task.' : 'You should spend about 40 minutes on this task.') + '</p><p class="fm-task">' + esc(k === 1 ? w.t1.prompt : w.t2.prompt).replace(/\n/g, '<br>') + '</p>' + (k === 1 ? chartSVG(w.t1) : '') + '</div>' +
            '<div class="fm-paper fm-wbox"><textarea id="fm-w' + k + '" class="fm-ta" spellcheck="false" autocorrect="off" autocapitalize="sentences" data-nopaste="1" placeholder="Write your answer here…" aria-label="Your answer for Task ' + k + '">' + esc(k === 1 ? t.w1 || '' : t.w2 || '') + '</textarea><div class="fm-row"><span class="fm-wc" id="fm-wc' + k + '">0 words</span><span class="fm-flex"></span>' + (k === 1 ? '<button type="button" class="fm-btn pri" data-a="wtab" data-p="2">Task 2' + I('next') + '</button>' : '<button type="button" class="fm-btn pri" data-a="wsubmit">Finish Writing' + I('check') + '</button>') + '</div></div></div>';
        wcount();
    }
    async function submitWriting(force) {
        const t = TS(CUR);
        if (!force && (words(t.w1) < 50 || words(t.w2) < 80)) { modal('<h3>Finish Writing?</h3><p>Task 1 has ' + words(t.w1) + ' words and Task 2 has ' + words(t.w2) + '. Short answers lose marks. You cannot come back.</p><div class="fm-row end"><button type="button" class="fm-btn" data-a="mclose">Keep writing</button><button type="button" class="fm-btn pri" data-a="wsure">Finish</button></div>'); return; }
        stopAll(); t.st = 'S'; t.W = { pending: 1 }; persist();
        gradeWriting(CUR);   // marked in the background while the learner does Speaking
        go('between', { n: CUR, done: 'Writing', next: 'Speaking', info: 'Luna is your examiner. Use the microphone in a quiet place. It takes 11–14 minutes, and Luna marks it when all three parts are done.' });
    }
    const WG = {};
    function gradeWriting(n) {
        if (WG[n]) return WG[n];
        const t = TS(n);
        return WG[n] = (async () => {
            const w = await part(n, 'W');
            const sys = 'You are a senior IELTS Writing examiner. Mark this Academic Writing Task exactly like the official public band descriptors (Task Achievement/Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), each 0-9 in half bands. ' + CAL + WBANDS + 'Under the word limit is penalised under TA/TR; for Task 1 check figures against the chart and require an overview. Reply JSON only: {"tr":0-9,"cc":0-9,"lr":0-9,"gra":0-9,"band":0-9,"good":["2 strengths"],"fix":["3 most important improvements"],"errors":[{"wrong":"","right":"","why":"max 14 words"}],"better":"a band-8 rewrite of the first paragraph"}';
            const [a, b] = await Promise.all([
                mark(sys, JSON.stringify({ task: 'Task 1 (Academic, at least 150 words)', prompt: w.t1.prompt, chart: w.t1, words: words(t.w1), answer: s_(t.w1, 6000) }), ['tr', 'cc', 'lr', 'gra'], { max: 1500, models: ['gpt-4o', 'gpt-4o-mini'] }),
                mark(sys, JSON.stringify({ task: 'Task 2 (essay, at least 250 words)', prompt: w.t2.prompt, words: words(t.w2), answer: s_(t.w2, 8000) }), ['tr', 'cc', 'lr', 'gra'], { max: 1500, models: ['gpt-4o', 'gpt-4o-mini'] })
            ]);
            const fix = (j, wn, min) => { if (!j) return null; const c = ['tr', 'cc', 'lr', 'gra'].map(k => num(j[k], 0, 9, 0)); let b = roundBand(c.reduce((p, q) => p + q, 0) / 4); if (wn < 20) b = Math.min(b, 1); return Object.assign(j, { band: b, crit: c }); };
            const A = fix(a, words(t.w1), 150), B = fix(b, words(t.w2), 250);
            t.W = A && B ? { t1: A, t2: B, band: roundBand((A.band + 2 * B.band) / 3) } : { err: 1 };
            persist(); return t.W;
        })().finally(() => { setTimeout(() => { delete WG[n]; }, 100); });
    }

    /* ===================== SPEAKING (Luna is the examiner) ===================== */
    const RC = { rec: null, mic: null, ch: [], t0: 0, iv: 0 };
    function stopRec() { clearInterval(RC.iv); if (RC.rec) { try { RC.rec.onstop = null; RC.rec.stop(); } catch (e) { } RC.rec = null; } if (RC.mic) { try { RC.mic.getTracks().forEach(t => t.stop()); } catch (e) { } RC.mic = null; } }
    let examTTS = new Map();
    async function exSay(text, tok) {
        const cap = $('fm-cap'); if (cap) { cap.textContent = text; cap.classList.add('on'); }
        if (TEA) TEA.set('talk');
        const b = await ttsBlob(text, 'coral', 'You are an IELTS speaking examiner: friendly, professional, clear British English, natural pace.', 'ex_' + text.slice(0, 80));
        if (tok !== AU.tok) return;
        await playLine({ blob: b, t: text, voice: { sp: { sex: 'f' } } }, tok);
        if (TEA) TEA.set('listen');
    }
    async function runSpeaking(n) {
        go('wait', { t: 'Preparing the Speaking test…' });
        let s; try { s = await part(n, 'S'); } catch (e) { failLoad(e); return; }
        try { RC.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
        catch (e) { go('between', { n, done: 'Writing', next: 'Speaking', info: 'Luna needs your microphone for Speaking. Allow it in the browser (the lock icon next to the address), then start again.' }); return; }
        T = { n, s }; const t = TS(n); t.sp = []; persist();
        VIEW = 'speak'; EL.className = 'on v-speak'; head('Test ' + n + ' · Speaking', 'Luna is your examiner');
        $('fm-main').innerHTML = '<div class="fm-exam"><div class="fm-tea"></div><p class="fm-cap" id="fm-cap"></p><div class="fm-dock"><div class="fm-mic" id="fm-mic">' + I('speak') + '<span id="fm-mt">Listen to Luna</span><span class="fm-lv" id="fm-lv"><i></i><i></i><i></i><i></i><i></i></span></div><button type="button" class="fm-btn" data-a="spdone" id="fm-spdone" hidden>' + I('check') + 'I’ve finished my answer</button><p class="fm-small" id="fm-sp-part"></p></div><div id="fm-card"></div></div>';
        mountTea();
        const tok = ++AU.tok;
        const seq = [{ say: 'Good afternoon. My name is Luna, and I will be your examiner today. Can you tell me your full name, please?', rec: 12, part: 0 },
        { say: 'Thank you. In this first part, I’d like to ask you some questions about ' + s.p1.topic + '.', part: 1 }]
            .concat(s.p1.qs.map(q => ({ say: q, rec: 35, part: 1, q })))
            .concat([{ say: 'Now, I’m going to give you a topic, and I’d like you to talk about it for one to two minutes. Before you talk, you’ll have one minute to think about what you’re going to say. You can make some notes if you wish. Here is your topic.', part: 2, card: 1 }, { prep: 60, part: 2 }, { say: 'All right? Remember you have one to two minutes for this. I’ll tell you when the time is up. Can you start speaking now, please?', rec: 120, long: 1, part: 2, q: s.p2.card }, { say: s.p2.follow || 'Thank you.', rec: 20, part: 2, q: s.p2.follow }])
            .concat([{ say: 'We’ve been talking about ' + s.p2.card.replace(/^Describe /i, '') + ', and I’d like to discuss with you some more general questions related to this.', part: 3 }])
            .concat(s.p3.qs.map(q => ({ say: q, rec: 60, part: 3, q })))
            .concat([{ say: 'Thank you very much. That is the end of the speaking test.', part: 3, end: 1 }]);
        for (const x of seq) {
            if (tok !== AU.tok) return;
            $('fm-sp-part').textContent = x.part ? 'Part ' + x.part + ' of 3' : 'Introduction';
            if (x.say) await exSay(x.say, tok);
            if (tok !== AU.tok) return;
            if (x.card) $('fm-card').innerHTML = '<div class="fm-cue"><b>' + esc(s.p2.card) + '</b><ul>' + s.p2.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul><textarea id="fm-notes" class="fm-ta sm" placeholder="Your notes (only for you)"></textarea></div>';
            if (x.prep) { micState(false, 'Prepare: 1 minute'); if (LOCAL && window.__fmFast) x.prep = 1; await new Promise(res => { const t0 = Date.now(); const iv = setInterval(() => { if (tok !== AU.tok) { clearInterval(iv); return res(); } const left = x.prep - (Date.now() - t0) / 1000; micState(false, 'Prepare your talk · ' + Math.ceil(Math.max(0, left)) + ' s'); if (left <= 0) { clearInterval(iv); res(); } }, 300); }); }
            if (x.rec) { const r = await record(x.rec, tok, x.long); if (tok !== AU.tok) return; t.sp.push({ part: x.part, q: x.q || 'name', dur: r.dur, blob: r.blob }); if (x.long) $('fm-card').innerHTML = ''; if (x.long && r.dur >= x.rec - 1) await exSay('Thank you.', tok); }
            if (x.end) break;
        }
        stopRec(); if (TEA) TEA.set('happy', 2000);
        t.st = 'mark'; persist();
        markAll(n);
    }
    function micState(on, txt) { const m = $('fm-mic'); if (m) m.classList.toggle('on', !!on); const e = $('fm-mt'); if (e) e.textContent = txt; const d = $('fm-spdone'); if (d) d.hidden = !on; }
    function record(max, tok, long) {
        if (LOCAL && window.__fmRec) return window.__fmRec(max, long);
        return new Promise((res) => {
            const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
            let rec; try { rec = new MediaRecorder(RC.mic, mime ? { mimeType: mime } : undefined); } catch (e) { return res({ dur: 0, blob: null }); }
            RC.rec = rec; RC.ch = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) RC.ch.push(e.data); };
            let an = null, src = null; try { const c = window.__fmCtx = window.__fmCtx || new (window.AudioContext || window.webkitAudioContext)(); src = c.createMediaStreamSource(RC.mic); an = c.createAnalyser(); an.fftSize = 512; src.connect(an); } catch (e) { }
            const a = new Uint8Array(512), t0 = Date.now(); let spoke = 0, quiet = 0, fin = false;
            const end = () => { if (fin) return; fin = true; clearInterval(RC.iv); try { src && src.disconnect(); } catch (e) { } RC.done = null; micState(false, 'Listen to Luna'); const dur = (Date.now() - t0) / 1000; rec.onstop = () => res({ dur, blob: new Blob(RC.ch, { type: rec.mimeType || 'audio/webm' }) }); try { rec.stop(); } catch (e) { res({ dur, blob: null }); } RC.rec = null; };
            RC.done = end;
            RC.iv = setInterval(() => {
                if (tok !== AU.tok) return end();
                const s = (Date.now() - t0) / 1000; let v = 0;
                if (an) { an.getByteTimeDomainData(a); let q = 0; for (let i = 0; i < a.length; i++) { const x = (a[i] - 128) / 128; q += x * x; } v = Math.sqrt(q / a.length); }
                EL && EL.querySelectorAll('#fm-lv i').forEach((b, i) => { b.style.transform = 'scaleY(' + (.2 + Math.min(1, v * 9) * (1 + .5 * Math.sin(Date.now() / 80 + i))) + ')'; });
                if (v > .03) { spoke = spoke || s; quiet = 0; } else if (spoke) quiet = quiet || s;
                micState(true, (long ? 'Speak for up to 2 minutes · ' : 'Your answer · ') + mmss(s) + (long ? ' / 2:00' : ''));
                if (s >= max) end();
                if (!long && spoke && quiet && s - quiet > 3.2) end();
                if (long && spoke && quiet && s - quiet > 8 && s > 60) end();
                if (!spoke && s > 12) end();
            }, 100);
            try { rec.start(500); } catch (e) { end(); }
        });
    }

    /* ===================== MARKING EVERYTHING ===================== */
    async function markAll(n) {
        const t = TS(n); CUR = n;
        go('wait', { t: 'Luna is marking your Speaking…' }); $('fm-wb').style.width = '15%';
        let S = t.S && !t.S.err ? t.S : null;
        if (!S) {
            const answers = [];
            const blobs = (t.sp || []).filter(x => x.blob && x.blob.size > 1500);
            if (!blobs.length && !(t.sp || []).length) { t.S = { err: 1 }; }
            let k = 0;
            await Promise.all((t.sp || []).map(async (x, i) => { const tx = x.blob && x.blob.size > 1500 ? await whisper(x.blob) : ''; answers[i] = { part: x.part, q: x.q, seconds: Math.round(x.dur), said: tx }; k++; const e = $('fm-wb'); if (e) e.style.width = (15 + k / (t.sp.length || 1) * 55) + '%'; }));
            const sys = 'You are a senior IELTS Speaking examiner. Below are a candidate\'s full answers (speech-to-text transcripts with the seconds they spoke) for Parts 1-3. Mark them ONCE, together, exactly like the official band descriptors: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation (estimated from what the transcript shows). ' + CAL + SBANDS + 'Very short or empty answers lower Fluency and every criterion; an answer that is long, coherent, with less common vocabulary and mostly error-free complex sentences is band 7-8 or higher. Each criterion 0-9 in half bands. Reply JSON only: {"fc":0-9,"lr":0-9,"gra":0-9,"pr":0-9,"good":["2-3 strengths"],"fix":["3-4 most important improvements"],"errors":[{"said":"","better":"","why":"max 14 words"}],"model":"a band-8 answer to the Part 2 card, 120 words"}';
            const j = aiOk() ? await mark(sys, JSON.stringify({ card: (await part(n, 'S').catch(() => ({ p2: {} }))).p2.card, answers }), ['fc', 'lr', 'gra', 'pr'], { max: 1800, models: ['gpt-4o', 'gpt-4o-mini'] }) : null;
            if (j) { const c = ['fc', 'lr', 'gra', 'pr'].map(k2 => num(j[k2], 0, 9, 0)); const said = answers.reduce((a, x) => a + (x.said || '').split(/\s+/).filter(Boolean).length, 0); let b = roundBand(c.reduce((p, q) => p + q, 0) / 4); if (said < 40) b = Math.min(b, 2); S = Object.assign(j, { crit: c, band: b, answers }); }
            else S = { err: 1, answers };
            t.S = S; t.sp = (t.sp || []).map(x => ({ part: x.part, q: x.q, dur: x.dur })); persist();
        }
        $('fm-wt').textContent = 'Luna is marking your Writing…'; $('fm-wb').style.width = '75%';
        if (!t.W || t.W.pending || t.W.err) await gradeWriting(n);
        $('fm-wb').style.width = '92%';
        const b = [t.L && t.L.band, t.R && t.R.band, t.W && t.W.band, t.S && t.S.band].map(x => x == null ? null : +x);
        if (b.some(x => x == null || !isFinite(x))) { go('cover', { n }); const er = $('fm-err'); if (er) er.textContent = 'Luna could not finish marking (no internet?). Open the test again to try again.'; return; }
        const overall = roundBand(b.reduce((p, q) => p + q, 0) / 4);
        const target = parseFloat((String(U().target || '').match(/(\d(?:\.\d)?)/) || [])[1]) || 6.5;
        const high = overall >= Math.max(7, target) || overall >= 7.5;
        let coach = null;
        if (aiOk()) coach = await ai('You are Luna, a warm, expert IELTS coach. The learner just finished a full mock test. ' + (high ? 'The band is high: congratulate them warmly and specifically, and give 2 tips to stay at this level or go higher.' : 'The band is below their goal: be warm and motivating (never discouraging), show it is possible, and give a clear 7-day plan to raise the band, focusing on the weakest skills and the real mistakes.') + ' Reply JSON only: {"title":"short headline","msg":"2-3 sentences to the learner","plan":[{"day":"Day 1","do":"specific task, 1 sentence"}],"say":"2 short spoken sentences"}',
            JSON.stringify({ overall, goal: target, listening: b[0], reading: b[1], writing: b[2], speaking: b[3], listening_raw: t.L.raw, reading_raw: t.R.raw, writing_fix: ((t.W.t2 || {}).fix || []).concat((t.W.t1 || {}).fix || []).slice(0, 4), speaking_fix: (t.S.fix || []).slice(0, 4) }), { max: 900, temp: .5, models: ['gpt-4o-mini', 'gpt-4o'] });
        const first = !t.paidXp;
        const xp = high ? Math.round(overall * 30) : 0;
        if (high && first) { try { const u = U(); u.gamePts = (u.gamePts || 0) + xp; } catch (e) { } t.paidXp = xp; }
        t.res = { overall, b, high, xp: high && first ? xp : 0, target, coach, at: Date.now(), min: t.t0 ? Math.round((Date.now() - t.t0) / 60000) : 0 };
        t.st = 'done'; try { const E = window.LAB && LAB.err; if (E) { [].concat(((t.W || {}).t2 || {}).errors || [], ((t.W || {}).t1 || {}).errors || []).slice(0, 8).forEach(x => { if (x && x.wrong && x.right) E.add({ k: 'phrase', t: String(x.wrong).slice(0, 200), fix: String(x.right).slice(0, 200), why: String(x.why || '').slice(0, 200), src: 'Full mock · Writing' }); }); ((t.S || {}).errors || []).slice(0, 6).forEach(x => { if (x && x.said && x.better) E.add({ k: 'phrase', t: String(x.said).slice(0, 200), fix: String(x.better).slice(0, 200), why: String(x.why || '').slice(0, 200), src: 'Full mock · Speaking' }); }); } } catch (e) { }
        try { const u = U(); u.examLog = u.examLog || {}; const kx = 'ielts:fullmock'; u.examLog[kx] = u.examLog[kx] || { n: 0, best: 0 }; u.examLog[kx].n++; u.examLog[kx].best = Math.max(u.examLog[kx].best || 0, Math.round(overall / 9 * 100)); } catch (e) { }
        persist();
        go('result', { n, fresh: 1 });
    }
    async function whisper(blob) {
        const ext = /mp4/.test(blob.type) ? 'm4a' : 'webm';
        for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
            try { const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); fd.append('language', 'en'); fd.append('response_format', 'json'); fd.append('prompt', 'An IELTS speaking test answer. Keep hesitations like um and uh.'); const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd }); if (r.ok) { const j = await r.json(); return String(j.text || '').trim(); } } catch (e) { }
        }
        return '';
    }

    /* ---------- the result ---------- */
    V.result = (a) => {
        const n = a.n, t = TS(n), r = t.res; head('Test ' + n + ' · Result', testName(n));
        if (!r) return V.cover({ n });
        const sk = [['Listening', 'listen', t.L.raw + '/' + t.L.total], ['Reading', 'read', t.R.raw + '/' + t.R.total], ['Writing', 'write', 'Task 1 ' + bandStr(t.W.t1 && t.W.t1.band) + ' · Task 2 ' + bandStr(t.W.t2 && t.W.t2.band)], ['Speaking', 'speak', 'marked after Part 3']];
        const c = r.coach || {};
        const crit = (o, keys, names) => o && o.crit ? '<div class="fm-crit">' + o.crit.map((v, i) => '<span>' + names[i] + ' <b>' + bandStr(v) + '</b></span>').join('') + '</div>' : '';
        const list = (a2) => Array.isArray(a2) && a2.length ? '<ul>' + a2.slice(0, 5).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
        const errs = (a2, k1, k2) => Array.isArray(a2) && a2.length ? '<ul class="fm-errs">' + a2.slice(0, 8).map(e => '<li><s>' + esc(e[k1]) + '</s><u>' + esc(e[k2]) + '</u><small>' + esc(e.why || '') + '</small></li>').join('') + '</ul>' : '';
        return '<section class="fm-res ' + (r.high ? 'high' : 'low') + '"><div class="fm-tea big"></div><div class="fm-resx"><p class="fm-kick">Overall band · practice estimate</p><p class="fm-band">' + bandStr(r.overall) + '</p>' +
            '<h1 class="fm-h1 sm">' + esc(c.title || (r.high ? 'Excellent result!' : 'You can go higher, and I will help you')) + '</h1><p class="fm-p">' + esc(c.msg || (r.high ? 'This is a strong IELTS score. Well done!' : 'Every full mock makes you stronger. Follow the plan below.')) + '</p>' +
            (r.high ? '<p class="fm-xp">' + I('star') + (r.xp ? '+' + r.xp + ' XP' : 'XP already received for this test') + '</p>' : '<p class="fm-small">' + I('spark') + 'Score ' + Math.max(7, r.target) + ' or higher to earn XP.</p>') + '</div></section>' +
            '<div class="fm-skills">' + sk.map((s, i) => '<div class="fm-sk">' + I(s[1]) + '<b>' + bandStr(r.b[i]) + '</b><span>' + s[0] + '</span><small>' + esc(s[2]) + '</small></div>').join('') + '</div>' +
            (!r.high && Array.isArray(c.plan) && c.plan.length ? '<div class="fm-paper"><h3 class="fm-gh">Luna’s 7-day plan to raise your band</h3><ol class="fm-plan">' + c.plan.slice(0, 7).map(p => '<li><b>' + esc(p.day) + '</b><span>' + esc(p.do) + '</span></li>').join('') + '</ol><div class="fm-row"><button type="button" class="fm-btn" data-a="goGrammar">Grammar topics</button><button type="button" class="fm-btn" data-a="goNotes">Note-taking</button><button type="button" class="fm-btn" data-a="goTutor">Ask the AI Tutor</button></div></div>' : '') +
            (r.high && Array.isArray(c.plan) && c.plan.length ? '<div class="fm-paper"><h3 class="fm-gh">Stay at the top</h3><ol class="fm-plan">' + c.plan.slice(0, 3).map(p => '<li><b>' + esc(p.day) + '</b><span>' + esc(p.do) + '</span></li>').join('') + '</ol></div>' : '') +
            '<details class="fm-paper fm-dt" open><summary>Writing feedback</summary>' + ['t1', 't2'].map((k, i) => { const o = t.W[k]; return o ? '<h4>Task ' + (i + 1) + ' · band ' + bandStr(o.band) + '</h4>' + crit(o, 0, i ? ['Task Response', 'Coherence', 'Vocabulary', 'Grammar'] : ['Task Achievement', 'Coherence', 'Vocabulary', 'Grammar']) + '<p class="fm-lab">Strengths</p>' + list(o.good) + '<p class="fm-lab">Improve</p>' + list(o.fix) + errs(o.errors, 'wrong', 'right') + (o.better ? '<p class="fm-lab">A band-8 version</p><p class="fm-model">' + esc(o.better) + '</p>' : '') : ''; }).join('') + '</details>' +
            '<details class="fm-paper fm-dt" open><summary>Speaking feedback</summary>' + crit(t.S, 0, ['Fluency', 'Vocabulary', 'Grammar', 'Pronunciation']) + '<p class="fm-lab">Strengths</p>' + list(t.S.good) + '<p class="fm-lab">Improve</p>' + list(t.S.fix) + errs(t.S.errors, 'said', 'better') +
            (t.S.model ? '<p class="fm-lab">A band-8 Part 2 answer</p><p class="fm-model">' + esc(t.S.model) + '</p>' : '') + ((t.S.answers || []).length ? '<p class="fm-lab">What you said</p><ul class="fm-said">' + t.S.answers.filter(x => x.q !== 'name').map(x => '<li><b>' + esc(x.q) + '</b><span>' + esc(x.said || '(nothing heard)') + '</span><small>' + x.seconds + ' s</small></li>').join('') + '</ul>' : '') + '</details>' +
            '<details class="fm-paper fm-dt"><summary>Listening answers · ' + t.L.raw + '/' + t.L.total + '</summary>' + reviewRows(t.L.rows) + '</details>' +
            '<details class="fm-paper fm-dt"><summary>Reading answers · ' + t.R.raw + '/' + t.R.total + '</summary>' + reviewRows(t.R.rows) + '</details>' +
            '<div class="fm-row center"><button type="button" class="fm-btn" data-a="lib">All tests</button>' + (n < N ? '<button type="button" class="fm-btn pri" data-a="test" data-n="' + (n + 1) + '">Test ' + (n + 1) + I('next') + '</button>' : '') + '</div>';
    };
    const reviewRows = (rows) => '<div class="fm-rev">' + rows.map(r => '<span class="' + (r.ok ? 'ok' : 'no') + '"><b>' + r.n + '</b>' + (r.ok ? esc(r.you) : '<s>' + esc(r.you || '–') + '</s> ' + esc(r.key)) + '</span>').join('') + '</div>';
    const AFTER_RESULT = (n) => { const t = TS(n), r = t.res; if (!r) return; if (TEA) TEA.set(r.high ? 'laugh' : 'happy', 2500); if (r.high) { try { triggerConfetti(); } catch (e) { } } const c = r.coach || {}; const line = c.say || (r.high ? 'Wonderful! Band ' + bandStr(r.overall) + '. I am so proud of you.' : 'Band ' + bandStr(r.overall) + '. Don’t worry, we will raise it together. Look at your plan.'); try { window.LC && LC.say && LC.say(line, null, true); } catch (e) { } };

    function modal(h) { let m = $('fm-modal'); if (!m) { m = D.createElement('div'); m.id = 'fm-modal'; EL.appendChild(m); } m.innerHTML = h ? '<div class="fm-mbg" data-a="mclose"></div><div class="fm-mbox" role="dialog" aria-modal="true">' + h + '</div>' : ''; }

    /* ---------- taps ---------- */
    async function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL || !EL.contains(b)) return;
        const a = b.dataset.a;
        switch (a) {
            case 'close': if (VIEW === 'lib' || VIEW === 'cover' || VIEW === 'between' || VIEW === 'result') close(); else { modal('<h3>Leave the test?</h3><p>Your answers are saved, but the timer keeps running, and Listening restarts from the beginning of the part.</p><div class="fm-row end"><button type="button" class="fm-btn" data-a="mclose">Stay</button><button type="button" class="fm-btn pri" data-a="leave">Leave</button></div>'); } break;
            case 'leave': modal(''); leaveTest(); break;
            case 'mclose': modal(''); break;
            case 'lib': go('lib'); break;
            case 'test': CUR = +b.dataset.n; go('cover', { n: CUR }); break;
            case 'startSec': CUR = +b.dataset.n; startSec(CUR); break;
            case 'result': go('result', { n: +b.dataset.n }); AFTER_RESULT(+b.dataset.n); break;
            case 'redo': { const n = +b.dataset.n, f = FMS(); const paid = (f.t[n] || {}).paidXp; f.t[n] = { st: 'L', ans: {}, lp: 1, paidXp: paid }; persist(); go('cover', { n }); break; }
            case 'lplay': playListening(b); break;
            case 'lsubmit': if (TS(CUR).lp < 5) { modal('<h3>Finish Listening now?</h3><p>The recording has not finished. You cannot come back to Listening.</p><div class="fm-row end"><button type="button" class="fm-btn" data-a="mclose">Keep listening</button><button type="button" class="fm-btn pri" data-a="lsure">Finish</button></div>'); } else submitListening(); break;
            case 'lsure': modal(''); submitListening(); break;
            case 'rtab': T.cur = +b.dataset.p; TS(T.n).rp = T.cur; paintReading(); refreshNav(TS(T.n).ans); break;
            case 'rsubmit': submitReading(false); break;
            case 'rsure': modal(''); submitReading(true); break;
            case 'wtab': T.tab = +b.dataset.p; TS(T.n).wt = T.tab; paintWriting(); break;
            case 'wsubmit': submitWriting(false); break;
            case 'wsure': modal(''); submitWriting(true); break;
            case 'spdone': if (RC.done) RC.done(); break;
            case 'jump': {
                const q = +b.dataset.q;
                if (VIEW === 'read') { const p = q <= 13 ? 1 : q <= 26 ? 2 : 3; if (p !== T.cur) { T.cur = p; paintReading(); } }
                if (VIEW === 'listen') { const lp = $('fm-lp' + Math.ceil(q / 10)); if (lp && lp.hidden) { toast('That part has finished'); break; } }
                const it = $('fm-i' + q) || EL.querySelector('[id^="fm-i"][id$="' + q + '"]'); const f = $('fm-q' + q);
                if (it) it.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (x) { } }, 300);
                break;
            }
            case 'goGrammar': close(); try { navigateTo('grammar'); } catch (x) { } break;
            case 'goNotes': close(); try { NT.open(); } catch (x) { } break;
            case 'goTutor': close(); try { navigateTo('ai-chat'); } catch (x) { } break;
        }
    }
    D.addEventListener('paste', (e) => { const t = e.target; if (!EL || !t || !EL.contains(t) || !t.dataset || !t.dataset.nopaste) return; e.preventDefault(); toast('Pasting is turned off, like in the real exam'); }, true);
    const _go = go; go = function (v, a) { _go(v, a); if (v === 'result' && a && a.fresh) AFTER_RESULT(a.n); };
    window.LRFM = { open, close, _seed: seed, _part: part, _ts: TS, _mark: markGroups, _band: band, _round: roundBand, LB, RB };
})();
