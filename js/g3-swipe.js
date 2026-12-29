/* ===== LunaRise Games 2.0: REAL OR WRONG? — the TV quiz show of English mistakes =====
   A real 3D TV studio (glossy reflective stage, LED video wall, moving spotlights with light cones,
   audience in the dark, host podium, strike lamps). The sentence is a physical glossy card you drag:
   right = REAL, left = WRONG. Three rounds per show: Real or Wrong, Spot the Error, 30-second Lightning.
   Card content, rules, scoring and the save shape (state.user.kg.swipe) are kept from the old game. */
(function () {
    'use strict';
    if (window.G3G && window.G3G.swipe) return;
    const W = window, D = document;

    /* ---------- the card deck (kept exactly from the old game) ---------- */
    const DECKS = {
        gram: { n: 'Grammar', ic: '🧩' }, vocab: { n: 'Vocabulary', ic: '📚' }, idiom: { n: 'Idioms & phrasal verbs', ic: '💬' }, coll: { n: 'Collocations', ic: '🔗' }, fact: { n: 'Fact or fake', ic: '🌍' }
    };
    // [deck, sentence, ok(1/0), correct version (if wrong), why]
    const CARDS = [
        ['gram', "She doesn't like coffee.", 1], ['gram', "He don't like coffee.", 0, "He doesn't like coffee.", "He / she / it → doesn't."],
        ['gram', 'I have lived here since 2019.', 1], ['gram', 'I am living here since 2019.', 0, 'I have lived (or have been living) here since 2019.', "With 'since' use the present perfect."],
        ['gram', 'If I were you, I would call her.', 1], ['gram', 'If I will see him, I will tell him.', 0, 'If I see him, I will tell him.', "No 'will' after 'if' in the first conditional."],
        ['gram', 'There are less people here today.', 0, 'There are fewer people here today.', "Use 'fewer' with countable nouns."], ['gram', "I'm looking forward to meeting you.", 1],
        ['gram', "I'm looking forward to meet you.", 0, "I'm looking forward to meeting you.", "'Look forward to' is followed by -ing."], ['gram', 'She suggested me to go.', 0, 'She suggested that I go. / She suggested going.', "'Suggest' is not followed by object + to-infinitive."],
        ['gram', 'He has been working here for ten years.', 1], ['gram', "I didn't went to school yesterday.", 0, "I didn't go to school yesterday.", "After did / didn't use the base form."],
        ['gram', 'The news is good.', 1], ['gram', 'The informations are useful.', 0, 'The information is useful.', "'Information' is uncountable."],
        ['gram', 'She is good at playing chess.', 1], ['gram', 'I am agree with you.', 0, 'I agree with you.', "'Agree' is a verb — no 'am'."],
        ['gram', 'Despite the rain, we went out.', 1], ['gram', 'Despite of the rain, we went out.', 0, 'Despite the rain (or In spite of the rain), we went out.', "'Despite' never takes 'of'."],
        ['gram', 'He asked me where I lived.', 1], ['gram', 'He asked me where do I live.', 0, 'He asked me where I lived.', 'Reported questions use normal word order.'],
        ['gram', "I've never seen such a beautiful view.", 1], ['gram', 'This is the most biggest house.', 0, 'This is the biggest house.', "Don't use 'most' with -est."],
        ['gram', 'Everybody knows the answer.', 1], ['gram', 'Everybody know the answer.', 0, 'Everybody knows the answer.', "'Everybody' takes a singular verb."],
        ['gram', 'I wish I had more time.', 1], ['gram', 'She can sings very well.', 0, 'She can sing very well.', 'After modal verbs use the base form.'],
        ['gram', 'We discussed the problem.', 1], ['gram', 'We discussed about the problem.', 0, 'We discussed the problem.', "'Discuss' is not followed by 'about'."],
        ['gram', 'By the time we arrived, the film had started.', 1], ["gram", "It's a 10-minutes walk.", 0, "It's a 10-minute walk.", 'A number + noun used as an adjective stays singular.'],
        ['gram', 'Hardly had I arrived when it started to rain.', 1], ['gram', 'Neither of my brothers is married.', 1],
        ['vocab', '“Ubiquitous” means found everywhere.', 1], ['vocab', '“Reluctant” means very excited to do something.', 0, '“Reluctant” means unwilling or hesitant.', 'Example: He was reluctant to admit his mistake.'],
        ['vocab', '“Eloquent” means able to speak clearly and persuasively.', 1], ['vocab', '“Frugal” means spending a lot of money.', 0, '“Frugal” means careful with money, not wasteful.', 'Example: a frugal student who cooks at home.'],
        ['vocab', '“Ambiguous” means having more than one possible meaning.', 1], ['vocab', '“Meticulous” means careless and quick.', 0, '“Meticulous” means very careful about small details.', 'Example: meticulous research.'],
        ['vocab', '“Resilient” means able to recover quickly from difficulties.', 1], ['vocab', '“Obsolete” means brand new and modern.', 0, '“Obsolete” means no longer used; out of date.', 'Example: Fax machines are almost obsolete.'],
        ['vocab', '“Candid” means honest and direct.', 1], ['vocab', '“Lethargic” means full of energy.', 0, '“Lethargic” means tired and without energy.', 'Example: I feel lethargic after a big lunch.'],
        ['vocab', '“Vivid” means very bright, clear or detailed.', 1], ['vocab', '“Scarce” means available in large amounts.', 0, '“Scarce” means in short supply; not enough.', 'Example: Water is scarce in the desert.'],
        ['vocab', '“Diligent” means hard-working and careful.', 1], ['vocab', '“Hostile” means friendly and welcoming.', 0, '“Hostile” means unfriendly or aggressive.', 'Example: a hostile reaction.'],
        ['vocab', '“To postpone” means to move something to a later time.', 1], ['vocab', '“To deteriorate” means to get better.', 0, '“To deteriorate” means to become worse.', 'Example: His health deteriorated.'],
        ['vocab', '“Inevitable” means certain to happen.', 1], ['vocab', '“Tedious” means exciting and fun.', 0, '“Tedious” means long and boring.', 'Example: a tedious task.'],
        ['vocab', '“Abundant” means existing in large quantities.', 1], ['vocab', '“Naive” means having a lot of life experience.', 0, '“Naive” means lacking experience; too trusting.', 'Example: It was naive to believe him.'],
        ['vocab', '“To mitigate” means to make something less serious.', 1], ['vocab', '“Gregarious” means preferring to be alone.', 0, '“Gregarious” means sociable; enjoying company.', 'Example: a gregarious host.'],
        ['vocab', '“Concise” means short and clear.', 1], ['vocab', '“Arrogant” means modest and humble.', 0, '“Arrogant” means thinking you are better than others.', 'The opposite is “humble”.'],
        ['vocab', '“To thrive” means to grow and do well.', 1], ['vocab', '“Trivial” means very important.', 0, '“Trivial” means unimportant; of little value.', 'Example: a trivial mistake.'],
        ['vocab', '“Benevolent” means kind and generous.', 1], ['vocab', '“To exaggerate” means to make something seem smaller than it is.', 0, '“To exaggerate” means to make something seem bigger or more than it is.', 'Example: Don’t exaggerate — it wasn’t that bad!'],
        ['vocab', '“Feasible” means possible and practical.', 1], ['vocab', '“Transparent” means impossible to see through.', 0, '“Transparent” means easy to see through — or open and honest.', 'Example: a transparent process.'],
        ['idiom', '“Break the ice” means to help people relax at the start of a meeting.', 1], ['idiom', '“Hit the sack” means to start a fight.', 0, '“Hit the sack” means to go to bed.', 'Example: I’m exhausted — time to hit the sack.'],
        ['idiom', '“A piece of cake” means something very easy.', 1], ['idiom', '“Under the weather” means feeling very happy.', 0, '“Under the weather” means feeling a bit ill.', 'Example: I’m a bit under the weather today.'],
        ['idiom', '“Spill the beans” means to reveal a secret.', 1], ['idiom', '“Cost an arm and a leg” means to be very cheap.', 0, '“Cost an arm and a leg” means to be very expensive.', 'Example: That phone cost an arm and a leg.'],
        ['idiom', '“Once in a blue moon” means very rarely.', 1], ['idiom', '“Call it a day” means to stop working for now.', 1],
        ['idiom', '“To give up” means to start something new.', 0, '“To give up” means to stop trying; to quit.', 'Example: Never give up!'], ['idiom', '“To look after” someone means to take care of them.', 1],
        ['idiom', '“To run out of” something means to have a lot of it.', 0, '“To run out of” means to have none left.', 'Example: We ran out of milk.'], ['idiom', '“To put off” means to postpone.', 1],
        ['idiom', '“To turn down” an offer means to accept it.', 0, '“To turn down” an offer means to refuse it.', 'Example: She turned down the job.'], ['idiom', '“To figure out” means to understand or solve.', 1],
        ['idiom', '“Bite the bullet” means to do something difficult that you have been avoiding.', 1], ['idiom', '“Let the cat out of the bag” means to let a pet escape.', 0, 'It means to reveal a secret by mistake.', 'Example: Who let the cat out of the bag about the party?'],
        ['idiom', '“To get along with” someone means to have a good relationship with them.', 1], ['idiom', '“Beat around the bush” means to speak very directly.', 0, 'It means to avoid saying something directly.', 'Example: Stop beating around the bush!'],
        ['idiom', '“To bring up” a topic means to mention it.', 1], ['idiom', '“Hit the books” means to study hard.', 1], ['idiom', '“To come across” something means to find it by chance.', 1],
        ['idiom', '“Over the moon” means very sad.', 0, '“Over the moon” means extremely happy.', 'Example: She was over the moon with her results.'], ['idiom', '“To carry on” means to continue.', 1],
        ['idiom', '“Kill two birds with one stone” means to achieve two things with one action.', 1], ['idiom', '“To look up to” someone means to think they are worse than you.', 0, '“To look up to” someone means to admire and respect them.', 'The opposite is “to look down on”.'],
        ['idiom', '“In hot water” means in trouble.', 1], ['idiom', '“The ball is in your court” means it is your decision now.', 1],
        ['idiom', 'When a plane “takes off”, it lands.', 0, 'When a plane takes off, it leaves the ground.', '“Land” is the opposite of “take off”.'], ['idiom', '“Sit on the fence” means to avoid choosing a side.', 1],
        ['coll', 'I need to make a decision.', 1], ['coll', 'I need to do a decision.', 0, 'I need to make a decision.', 'We MAKE decisions.'],
        ['coll', 'She made a mistake in the test.', 1], ['coll', 'She did a big mistake.', 0, 'She made a big mistake.', 'We MAKE mistakes.'],
        ['coll', 'Can you take a photo of us?', 1], ['coll', 'Can you make a photo of us?', 0, 'Can you take a photo of us?', 'In English we TAKE photos.'],
        ['coll', 'He paid a visit to his grandmother.', 1], ['coll', 'I do my homework every evening.', 1],
        ['coll', 'I make my homework every evening.', 0, 'I do my homework every evening.', 'We DO homework.'], ['coll', 'Heavy rain caused floods.', 1],
        ['coll', 'Strong rain caused floods.', 0, 'Heavy rain caused floods.', 'Rain is HEAVY, not strong.'], ['coll', 'She has a strong accent.', 1],
        ['coll', 'He committed a crime.', 1], ['coll', 'He made a crime.', 0, 'He committed a crime.', 'We COMMIT crimes.'],
        ['coll', 'The government should take measures.', 1], ['coll', 'The government should make measures.', 0, 'The government should take measures.', 'We TAKE measures (or steps).'],
        ['coll', 'We need to raise awareness.', 1], ['coll', 'We need to rise awareness.', 0, 'We need to raise awareness.', 'RAISE something (transitive); prices RISE.'],
        ['coll', 'She gave a speech at the conference.', 1], ['coll', 'This plays an important role.', 1], ['coll', 'Prices have increased significantly.', 1],
        ['coll', 'I said a lie.', 0, 'I told a lie.', 'We TELL lies, stories and jokes.'], ['coll', 'Can you say me the time?', 0, 'Can you tell me the time?', 'TELL someone something; SAY something.'],
        ['coll', 'She keeps a diary.', 1], ['coll', "Let's make a break.", 0, "Let's take a break.", 'We TAKE a break.'], ['coll', "I'm doing a big effort.", 0, "I'm making a big effort.", 'We MAKE an effort.'],
        ['coll', 'We ate fast food for lunch.', 1], ['coll', 'We ate quick food for lunch.', 0, 'We ate fast food for lunch.', 'The fixed phrase is FAST food.'],
        ['fact', 'The Great Wall of China is easy to see from the Moon.', 0, 'You cannot see it from the Moon with the naked eye.', 'It is long, but far too narrow.'], ['fact', 'Octopuses have three hearts.', 1],
        ['fact', 'At sea level, water boils at 100 °C.', 1], ['fact', 'Lightning never strikes the same place twice.', 0, 'Lightning often strikes the same place again.', 'Tall buildings are hit many times a year.'],
        ['fact', 'Botanically, bananas are berries.', 1], ['fact', 'Botanically, strawberries are true berries.', 0, 'Botanically, strawberries are not true berries.', 'Their seeds are on the outside.'],
        ['fact', 'The Sun is a star.', 1], ['fact', 'Humans use only 10% of their brains.', 0, 'We use virtually all of our brain.', 'Brain scans show activity almost everywhere.'],
        ['fact', 'Samarkand is one of the oldest cities in Central Asia.', 1], ['fact', 'Mount Everest is the highest mountain above sea level.', 1],
        ['fact', 'Bats are completely blind.', 0, 'Bats can see; many also use echolocation.', '“Blind as a bat” is a myth.'], ['fact', 'Sound travels faster in water than in air.', 1],
        ['fact', 'Goldfish only remember things for three seconds.', 0, 'Goldfish can remember things for months.', 'Scientists have trained them to respond to sounds.'], ['fact', 'Venus is the hottest planet in our Solar System.', 1],
        ['fact', 'Wild penguins live at the North Pole.', 0, 'Wild penguins live in the Southern Hemisphere.', 'Polar bears live in the Arctic; penguins don’t.'], ['fact', 'Honey can stay edible for a very long time.', 1],
        ['fact', 'The Pacific is the largest ocean on Earth.', 1], ['fact', 'Spiders are insects.', 0, 'Spiders are arachnids, not insects.', 'They have eight legs; insects have six.'],
        ['fact', 'A day on Venus is longer than a year on Venus.', 1], ['fact', 'Diamonds are made of carbon.', 1],
        ['fact', 'Adults have 206 bones in their body.', 1], ['fact', 'Sharks are mammals.', 0, 'Sharks are fish.', 'Dolphins and whales are mammals.'],
        ['fact', 'Uzbekistan is one of only two doubly landlocked countries in the world.', 1], ['fact', 'A group of lions is called a pride.', 1],
        ['fact', 'The capital of Australia is Sydney.', 0, 'The capital of Australia is Canberra.', 'Sydney is the biggest city, not the capital.'], ['fact', 'Sunlight takes about 8 minutes to reach Earth.', 1],
        ['fact', 'Camels store water in their humps.', 0, 'Camels store fat in their humps.', 'The fat gives them energy when food is scarce.'], ['fact', 'Your heart beats about 100,000 times a day.', 1],
        ['fact', 'The word “alphabet” comes from the first two Greek letters, alpha and beta.', 1]
    ];

    const MORE = [
        ['gram', 'I have been to London twice.', 1], ['gram', 'I have went to London twice.', 0, 'I have gone to London twice.', 'The past participle of “go” is “gone”.'],
        ['gram', 'She is married with a doctor.', 0, 'She is married to a doctor.', 'We say “married to” someone.'], ['gram', 'We discussed about the plan.', 0, 'We discussed the plan.', '“Discuss” takes no “about”.'],
        ['gram', "I'm interested in history.", 1], ['gram', "I'm interesting in history.", 0, "I'm interested in history.", 'Use -ed for how you feel, -ing for what causes it.'],
        ['gram', 'Everybody knows the answer.', 1], ['gram', 'Everybody know the answer.', 0, 'Everybody knows the answer.', '“Everybody” takes a singular verb.'],
        ['gram', 'She can speak three languages.', 1], ['gram', 'She can speaks three languages.', 0, 'She can speak three languages.', 'After “can” use the base form.'],
        ['gram', 'My father is an engineer.', 1], ['gram', 'My father is engineer.', 0, 'My father is an engineer.', 'Use a / an before a job.'],
        ['gram', 'It depends on the weather.', 1], ['gram', 'It depends of the weather.', 0, 'It depends on the weather.', 'We say “depend on”.'],
        ['gram', 'How long have you known her?', 1], ['gram', 'How long do you know her?', 0, 'How long have you known her?', 'With “how long” up to now, use the present perfect.'],
        ['gram', 'There is a lot of traffic today.', 1], ['gram', 'There are a lot of traffics today.', 0, 'There is a lot of traffic today.', '“Traffic” is uncountable.'],
        ['vocab', 'Can you borrow me your pen?', 0, 'Can you lend me your pen?', 'You lend something to someone; you borrow it from someone.'], ['vocab', 'I made my homework.', 0, 'I did my homework.', 'We “do” homework.'],
        ['vocab', 'The film was so boring that I fell asleep.', 1], ['vocab', 'He said me the truth.', 0, 'He told me the truth.', 'Tell someone something; say something.'],
        ['vocab', 'I lost the bus this morning.', 0, 'I missed the bus this morning.', 'You “miss” a bus when it leaves without you.'], ['vocab', 'Please open the light.', 0, 'Please turn on the light.', 'Lights are turned on and off.'],
        ['vocab', 'Please turn off the lights.', 1], ['idiom', "It's a piece of cake.", 1], ['idiom', "It's a slice of cake.", 0, "It's a piece of cake.", 'The idiom is “a piece of cake” (very easy).'],
        ['coll', 'She takes a shower every morning.', 1], ['coll', "Let's do a party on Friday.", 0, "Let's have a party on Friday.", 'We “have” or “throw” a party.'],
        ['coll', 'He has a strong accent.', 1], ['coll', 'They made a big mistake.', 1], ['coll', 'They did a big mistake.', 0, 'They made a big mistake.', 'We “make” a mistake.']
    ];
    const ALL = CARDS.concat(MORE).map((c, i) => ({ id: i, d: c[0], s: c[1], ok: !!c[2], fix: c[3] || '', why: c[4] || '' }));
    /* which words are wrong? compare the sentence with its correct version */
    const norm = w => w.toLowerCase().replace(/[.,!?;:“”"]/g, '');
    function errSpan(c) {
        if (c.ok || !c.fix || /\s\/\s|\(|\bor\b/.test(c.fix)) return null; const A = c.s.split(/\s+/), B = c.fix.split(/\s+/);
        let i = 0; while (i < A.length && i < B.length && norm(A[i]) === norm(B[i])) i++;
        let j = A.length - 1, k = B.length - 1; while (j >= i && k >= i && norm(A[j]) === norm(B[k])) { j--; k--; }
        if (i >= A.length) return null; const span = j - i + 1; if (span > 3) return null;
        return span <= 0 ? { a: Math.max(0, i - 1), b: Math.min(A.length - 1, i), ins: B.slice(i, k + 1).join(' ') } : { a: i, b: j, ins: B.slice(i, k + 1).join(' ') };
    }
    ALL.forEach(c => { c.span = errSpan(c); });

    /* ---------- rules kept from the old game ---------- */
    const RANKS = [[0, 'Contestant'], [1500, 'Rising star'], [3500, 'Quiz champ'], [6000, 'Word wizard'], [9000, 'Hall of fame']];
    const rank = (s) => RANKS.filter((r) => s >= r[0]).pop()[1];
    /* studio themes (ids kept from the old game, so purchases carry over) */
    const THEMES = {
        classic: { n: 'Prime time', a: '#2f6bff', b: '#8a3dff', wall: ['#0a0b2e', '#1a1660'] }, ocean: { n: 'Ocean', a: '#16c2c2', b: '#2f6bff', wall: ['#041c2c', '#0b3c52'] },
        paper: { n: 'Daytime TV', a: '#ff9f1c', b: '#2f6bff', wall: ['#1c2230', '#2d3a55'] }, neon: { n: 'Neon night', a: '#ff2e9a', b: '#7b2cff', wall: ['#12051f', '#2e0b45'] },
        galaxy: { n: 'Galaxy', a: '#a78bfa', b: '#ff5fa2', wall: ['#0c0a26', '#2a1050'] }, gold: { n: 'Gold finale', a: '#ffc93c', b: '#ff7a1a', wall: ['#1c1206', '#3a2608'] }
    };
    const SHOP = [
        { n: '⚡ Power-ups', note: 'Use them during an episode (not in the daily show).', items: [
            { id: 'time', kind: 'use', ic: '⏱️', n: '+10 seconds', d: 'More time in the Lightning round', p: 20, max: 30 },
            { id: 'skip', kind: 'use', ic: '⏭️', n: 'Skip', d: 'Skip a hard question, no penalty', p: 10, max: 30 },
            { id: 'save', kind: 'use', ic: '🛡️', n: 'Second chance', d: 'Cancels your next strike', p: 25, max: 30 }] },
        { n: '🎨 Studio', note: 'Change the lights of your studio.', items: Object.keys(THEMES).map((k, i) => ({ id: k, kind: 'look', slot: 'card', ic: ['📺', '🌊', '☀️', '💜', '🌌', '👑'][i], bg: 'linear-gradient(135deg,' + THEMES[k].wall[1] + ',' + THEMES[k].a + ')', n: THEMES[k].n, d: ['Blue and violet', 'Calm teal', 'Warm and bright', 'Pink neon', 'Purple stars', 'For the finale'][i], p: [0, 80, 100, 120, 150, 250][i] })) }
    ];
    const ROUNDS = [{ n: 'Real or Wrong', d: 'Is the English correct? Press REAL or WRONG.' }, { n: 'Spot the Error', d: 'Each sentence has a mistake. Tap the wrong word.' }, { n: 'Lightning Round', d: '30 seconds. Answer as many as you can. No strikes.' }];
    const GIFT = 20;

    /* same helpers as the old app (seeded daily show = the same episode as before) */
    const seeded = (seed) => { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
    const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const daySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
    function KD() { let u; try { u = W.state && W.state.user; } catch (e) { u = null; } if (!u) { W.__kgMem = W.__kgMem || {}; u = W.__kgMem; } u.kg = u.kg || {}; u.kg.swipe = u.kg.swipe || {}; return u.kg.swipe; }
    function SD() { const d = KD(); d.best = d.best || {}; d.games = d.games || 0; d.daily = d.daily || {}; d.seen = d.seen || 0; d.gems = d.gems || 0; d.inv = d.inv || {}; d.own = d.own || []; d.eq = d.eq || {}; return d; }
    function save() { try { if (typeof W.kgSave === 'function') W.kgSave(); else if (typeof W.pfSave === 'function') W.pfSave(); } catch (e) { } }
    function points(n, label) {
        try {
            if (typeof W.kgPoints === 'function') { W.kgPoints(n, label); return; }
            const u = W.state && W.state.user; if (!u) return; u.gamePts = (u.gamePts || 0) + Math.max(0, Math.round(n)); if (label && typeof W.pfFeed === 'function') W.pfFeed('game', label);
        } catch (e) { }
    }
    function streakDay(d) {
        try { if (typeof W.streakHit === 'function') return W.streakHit(d); } catch (e) { }
        const t = dayKey(); d.streak = d.streak || { d: '', n: 0 }; if (d.streak.d === t) return d.streak.n; const y = new Date(); y.setDate(y.getDate() - 1); const yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate(); d.streak.n = d.streak.d === yk ? d.streak.n + 1 : 1; d.streak.d = t; return d.streak.n;
    }
    function useItem(d, id) { d.inv = d.inv || {}; if ((d.inv[id] || 0) <= 0) return false; d.inv[id]--; save(); return true; }
    const TH = () => THEMES[SD().eq.card] || THEMES.classic;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, fmt = (n) => Number(n || 0).toLocaleString('en-US');
    const shuffle = (a, R) => { R = R || Math.random; a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

    /* ---------- session ---------- */
    let S = null, G = null;   // S = game state, G = 3D refs (both null while closed)
    const mult = () => S.streak >= 10 ? 4 : S.streak >= 6 ? 3 : S.streak >= 3 ? 2 : 1;
    const pool = () => S.deck === 'mix' ? ALL.slice() : ALL.filter((c) => c.d === S.deck);
    function episode(src, rnd0) {
        const R = rnd0 || Math.random, sh = (a) => shuffle(a, R);
        const P = sh(src), right = P.filter((c) => c.ok), wrong = P.filter((c) => !c.ok), spot = sh(ALL.filter((c) => c.span && (S.deck === 'mix' || c.d === S.deck))).filter((c) => !c.used);
        const r1 = sh(right.slice(0, 4).concat(wrong.slice(0, 4))), used = new Set(r1.map((c) => c.id)), r2 = (spot.filter((c) => !used.has(c.id)).length >= 4 ? spot.filter((c) => !used.has(c.id)) : sh(ALL.filter((c) => c.span))).slice(0, 4);
        r2.forEach((c) => used.add(c.id)); const r3 = sh(P.filter((c) => !used.has(c.id))).concat(sh(ALL.filter((c) => !used.has(c.id))));
        return [r1, r2, r3];
    }

    /* timers that live in the game loop, so pausing freezes them */
    function later(ms, f) { S.tm.push({ t: ms / 1000, f }); }
    function clearLater() { S.tm.length = 0; }

    /* ---------- sound: applause and a game-show buzzer (own tiny synth, respects the kit's mute) ---------- */
    let AX = null, clapBuf = null;
    function actx() {
        if (G3.sfx.muted) return null;
        if (!AX) { try { AX = new (W.AudioContext || W.webkitAudioContext)(); } catch (e) { return null; } }
        if (AX.state === 'suspended') AX.resume().catch(() => { });
        return AX;
    }
    function applause(power) {
        const a = actx(); if (!a) return;
        if (!clapBuf) {
            const sr = a.sampleRate, n = Math.floor(sr * 1.9), b = a.createBuffer(2, n, sr);
            for (let ch = 0; ch < 2; ch++) {
                const d = b.getChannelData(ch);
                for (let k = 0; k < 300; k++) {
                    const t0 = Math.pow(Math.random(), 1.7) * 1.55, i0 = Math.floor(t0 * sr), len = Math.floor(sr * (.004 + Math.random() * .009)), amp = (.2 + Math.random() * .5) * (1 - t0 / 1.8);
                    for (let i = 0; i < len * 5 && i0 + i < n; i++) d[i0 + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / len);
                }
            }
            clapBuf = b;
        }
        const s = a.createBufferSource(); s.buffer = clapBuf; s.playbackRate.value = .9 + Math.random() * .2;
        const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = .5;
        const g = a.createGain(); g.gain.value = .26 * (power || 1); s.connect(f); f.connect(g); g.connect(a.destination); s.start();
    }
    function buzzer() {
        const a = actx(); if (!a) return; const t = a.currentTime, g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.setValueAtTime(.16, t + .42); g.gain.exponentialRampToValueAtTime(.0005, t + .58);
        [[92, 'sawtooth'], [138, 'square'], [93.5, 'sawtooth']].forEach(([f, ty]) => { const o = a.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + .6); });
        lp.connect(g); g.connect(a.destination);
    }
    function ding() {
        const a = actx(); if (!a) return; const t = a.currentTime;
        [[1046.5, 0], [1568, .07], [2093, .14]].forEach(([f, d]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.14, t + d + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d + .7); o.connect(g); g.connect(a.destination); o.start(t + d); o.stop(t + d + .75); });
    }
    function stopVoice() { try { if (W.LRHV && W.LRHV.stop) W.LRHV.stop(); } catch (e) { } try { if (W.speechSynthesis) W.speechSynthesis.cancel(); } catch (e) { } }

    /* ---------- canvas helpers ---------- */
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    function canvasTex(T, w, h) { const c = D.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t }; }
    function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

    /* ===================================================================
       3D STUDIO
       =================================================================== */
    const CONE_VS = 'varying vec3 vN;varying vec3 vV;varying float vY;void main(){vY=uv.y;vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*mv;}';
    const CONE_FS = 'uniform vec3 uC;uniform float uI;varying vec3 vN;varying vec3 vV;varying float vY;void main(){float f=abs(dot(normalize(vN),normalize(vV)));float e=pow(f,2.2);float l=mix(.18,1.,pow(vY,1.4));gl_FragColor=vec4(uC*e*l*uI,1.);}';
    const GLOW_VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    const GLOW_FS = 'uniform vec3 uC;uniform float uA;uniform float uS;uniform vec2 uH;uniform vec2 uG;varying vec2 vU;' +
        'float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
        'void main(){vec2 p=(vU-.5)*uG;float d=sd(p,uH,.16);float g=exp(-max(d,0.)*3.4)*smoothstep(-.06,.02,d);float s=mix(.12,1.,smoothstep(-uH.x*.9,uH.x*1.1,p.x*uS));gl_FragColor=vec4(uC*g*uA*s,1.);}';

    function build3D() {
        const T = W.THREE, th = TH();
        const st = G3.stage(S.root, { bg: 0x04050b, fov: 46, far: 120, bloom: { strength: .7, radius: .55, threshold: .8 }, exposure: 1.05, envIntensity: .5 });
        const sc = st.scene, low = st.tier === 'low';
        G = { st, T, low, spots: [], strikes: [], cards: [], tmpV: new T.Vector3(), tmpV2: new T.Vector3(), tmpQ: new T.Quaternion(), tmpC: new T.Color(), green: new T.Color('#2bff9a'), red: new T.Color('#ff2a4a'), white: new T.Color('#ffffff') };
        sc.fog = new T.Fog(0x04050b, 16, 46);
        G3.H.sky(st, 0x0a0c22, 0x020306, { r: 80 });
        const L = G3.H.studio(st, { hemi: .22, sky: 0x9fb0ff, ground: 0x060608, keyI: 1.7, rim: th.a, rimI: 1.6, shadowSize: 7 });
        L.key.position.set(2.5, 8, 9); G.L = L;
        const front = new T.DirectionalLight(0xffffff, .55); front.position.set(0, 3, 12); sc.add(front);

        /* --- glossy LED stage floor + mirror world below it (cheap real reflection) --- */
        G.mirror = new T.Group(); G.mirror.scale.y = -1; sc.add(G.mirror);
        const ring = canvasTex(T, low ? 512 : 1024, low ? 512 : 1024); G.ringTex = ring; drawRings(ring);
        G.floorMat = new T.MeshPhysicalMaterial({ color: 0x07080d, roughness: .14, metalness: .15, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .8, emissive: new T.Color(th.a), emissiveMap: ring.t, emissiveIntensity: .75 });
        const floor = new T.Mesh(new T.CircleGeometry(17, 96), G.floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1); floor.receiveShadow = true; floor.renderOrder = 2; sc.add(floor); G.floor = floor;
        const under = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshBasicMaterial({ color: 0x020205 })); under.rotation.x = -Math.PI / 2; under.position.y = -9; sc.add(under);

        /* --- curved LED video wall --- */
        const ww = low ? 768 : 1280, wh = Math.round(ww * 7.4 / 19);
        const wall = canvasTex(T, ww, wh); wall.t.wrapS = T.RepeatWrapping; wall.t.repeat.x = -1; wall.t.offset.x = 1; G.wall = wall; G.wallT = 0;
        G.wallMask = ledMask(ww, wh);
        const wmat = new T.MeshBasicMaterial({ map: wall.t, side: T.BackSide, fog: false }); wmat.color.setScalar(1.25);
        const wgeo = new T.CylinderGeometry(15, 15, 7.4, 64, 1, true, Math.PI - .64, 1.28);
        const wallM = new T.Mesh(wgeo, wmat); wallM.position.set(0, 3.7, 9.6); sc.add(wallM);
        const wallR = wallM.clone(); G.mirror.add(wallR);
        /* wall frame (top + bottom bezel) */
        const metal = new T.MeshStandardMaterial({ color: 0x2a2e3a, metalness: .85, roughness: .32 });
        const bez = new T.TorusGeometry(15.05, .09, 8, 64, 1.28);
        [0, 7.4].forEach((y) => { const b = new T.Mesh(bez, metal); b.rotation.x = Math.PI / 2; b.rotation.z = -Math.PI / 2 - .64; b.position.set(0, y, 9.6); sc.add(b); });

        /* --- lighting truss + moving heads with additive light cones --- */
        const trussG = new T.CylinderGeometry(.07, .07, 14, 10); trussG.rotateZ(Math.PI / 2);
        [-1.6, 1.4].forEach((z) => { [7.5, 7.9].forEach((y) => { const m = new T.Mesh(trussG, metal); m.position.set(0, y, z); sc.add(m); }); });
        const strut = new T.CylinderGeometry(.03, .03, .4, 6);
        for (let x = -6.5; x <= 6.5; x += .8) [-1.6, 1.4].forEach((z) => { const m = new T.Mesh(strut, metal); m.position.set(x, 7.7, z); m.rotation.z = (x * 1.25 % 2 > 1) ? .7 : -.7; sc.add(m); });
        const coneG = new T.ConeGeometry(1.55, 8.6, 40, 1, true); coneG.translate(0, -4.3, 0);
        const headG = new T.CylinderGeometry(.2, .28, .52, 20); const yokeG = new T.TorusGeometry(.34, .04, 6, 20, Math.PI);
        const lensG = new T.CircleGeometry(.23, 24); lensG.rotateX(Math.PI / 2);
        const poolTex = radialTex(T, 256);
        const headMat = new T.MeshStandardMaterial({ color: 0x15171f, metalness: .7, roughness: .35 });
        const nSpots = low ? 4 : 6;
        for (let i = 0; i < nSpots; i++) {
            const x = (i - (nSpots - 1) / 2) * (12 / nSpots) * 1.05, z = i % 2 ? 1.4 : -1.6;
            const g = new T.Group(); g.position.set(x, 7.25, z); sc.add(g);
            const yoke = new T.Mesh(yokeG, metal); yoke.rotation.z = Math.PI; yoke.position.y = .25; g.add(yoke);
            const pv = new T.Group(); g.add(pv);
            const hd = new T.Mesh(headG, headMat); pv.add(hd);
            const lensM = new T.MeshBasicMaterial({ color: 0xffffff }); const lens = new T.Mesh(lensG, lensM); lens.position.y = -.265; pv.add(lens);
            const cm = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(i % 2 ? th.b : th.a) }, uI: { value: .5 } }, vertexShader: CONE_VS, fragmentShader: CONE_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
            const cone = new T.Mesh(coneG, cm); cone.position.y = -.25; cone.renderOrder = 5; pv.add(cone);
            const pm = new T.MeshBasicMaterial({ map: poolTex, color: new T.Color(i % 2 ? th.b : th.a), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: .9 });
            const pool = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), pm); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 3; sc.add(pool);
            G.spots.push({ g: pv, cone: cm, pool, poolM: pm, lens: lensM, ph: i * 1.37, base: i % 2 ? 'b' : 'a' });
        }

        /* --- dust motes in the beams --- */
        const nm = low ? 120 : 360, mp = new Float32Array(nm * 3);
        for (let i = 0; i < nm; i++) { mp[i * 3] = (Math.random() - .5) * 14; mp[i * 3 + 1] = Math.random() * 7.5; mp[i * 3 + 2] = (Math.random() - .5) * 8 - .5; }
        const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3));
        G.motes = new T.Points(mg, new T.PointsMaterial({ size: .05, map: poolTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xc8d4ff, opacity: .55 })); sc.add(G.motes);

        /* --- host podium (left) and contestant podium (right) --- */
        const podBody = new T.RoundedBoxGeometry(1.5, 1.12, .9, 4, .12), podTop = new T.RoundedBoxGeometry(1.72, .09, 1.08, 3, .04), stripG = new T.RoundedBoxGeometry(1.5, .05, .03, 2, .012);
        const podMat = new T.MeshPhysicalMaterial({ color: 0x151826, metalness: .45, roughness: .26, clearcoat: 1, clearcoatRoughness: .08 });
        const topMat = new T.MeshPhysicalMaterial({ color: 0x0c0d14, metalness: .2, roughness: .12, clearcoat: 1 });
        G.stripMat = new T.MeshBasicMaterial({ color: new T.Color(th.a) }); G.stripMat.color.multiplyScalar(1.6);
        function podium() {
            const g = new T.Group();
            const b = new T.Mesh(podBody, podMat); b.position.y = .56; b.castShadow = true; b.receiveShadow = true; g.add(b);
            const t = new T.Mesh(podTop, topMat); t.position.y = 1.16; t.castShadow = true; g.add(t);
            [.95, .22].forEach((y) => { const s = new T.Mesh(stripG, G.stripMat); s.position.set(0, y, .46); g.add(s); });
            return g;
        }
        G.host = podium(); sc.add(G.host);
        const suit = new T.MeshStandardMaterial({ color: 0x10121b, roughness: .55, metalness: .1 }), skin = new T.MeshStandardMaterial({ color: 0x2a211f, roughness: .6 });
        const hostG = new T.Group(); hostG.position.set(0, 0, -.62); G.host.add(hostG); G.hostFig = hostG;
        const torso = new T.Mesh(new T.CapsuleGeometry(.3, .75, 6, 16), suit); torso.position.y = 1.45; torso.castShadow = true; hostG.add(torso);
        const head = new T.Mesh(new T.SphereGeometry(.21, 24, 18), skin); head.position.y = 2.17; head.castShadow = true; hostG.add(head); G.hostHead = head;
        const legs = new T.Mesh(new T.CapsuleGeometry(.22, .75, 4, 10), suit); legs.position.y = .5; hostG.add(legs);
        const mic = new T.Mesh(new T.CylinderGeometry(.015, .015, .5, 6), metal); mic.position.set(.2, 1.42, .28); mic.rotation.x = -.5; G.host.add(mic);
        const micH = new T.Mesh(new T.SphereGeometry(.05, 12, 10), headMat); micH.position.set(.2, 1.64, .4); G.host.add(micH);
        G.con = podium(); sc.add(G.con);
        const btnG = new T.CylinderGeometry(.2, .22, .1, 28);
        G.btnN = new T.Mesh(btnG, new T.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff1a3c, emissiveIntensity: .5, roughness: .22 })); G.btnN.position.set(-.38, 1.24, 0); G.con.add(G.btnN);
        G.btnY = new T.Mesh(btnG, new T.MeshStandardMaterial({ color: 0x18d47b, emissive: 0x10e070, emissiveIntensity: .5, roughness: .22 })); G.btnY.position.set(.38, 1.24, 0); G.con.add(G.btnY);
        G.hostR = G.host.clone(); G.conR = G.con.clone(); G.mirror.add(G.hostR, G.conR);

        /* --- strike lamps hanging over the stage --- */
        const su = new T.Group(); sc.add(su); G.strikeUnit = su;
        const box = new T.Mesh(new T.RoundedBoxGeometry(2.3, .74, .34, 4, .14), new T.MeshPhysicalMaterial({ color: 0x0f1118, metalness: .6, roughness: .3, clearcoat: 1 })); su.add(box);
        const domeG = new T.SphereGeometry(.27, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2); domeG.rotateX(Math.PI / 2);
        const xTex = xMarkTex(T);
        for (let i = 0; i < 3; i++) {
            const m = new T.MeshPhysicalMaterial({ color: 0x14070a, emissive: new T.Color('#ff1236'), emissiveIntensity: 0, roughness: .18, metalness: .1, clearcoat: 1, clearcoatRoughness: .05 });
            const dm = new T.Mesh(domeG, m); dm.position.set((i - 1) * .72, 0, .17); su.add(dm);
            const xm = new T.Mesh(new T.PlaneGeometry(.3, .3), new T.MeshBasicMaterial({ map: xTex, transparent: true, depthWrite: false, opacity: .35 })); xm.position.set((i - 1) * .72, 0, .45); su.add(xm);
            G.strikes.push({ m, x: xm.material, v: 0 });
        }
        [-.9, .9].forEach((x) => { const c = new T.Mesh(new T.CylinderGeometry(.012, .012, 3, 4), metal); c.position.set(x, 1.85, 0); su.add(c); });
        G.strikeLight = new T.PointLight(0xff2238, 0, 7, 1.6); G.strikeLight.position.set(0, -.2, 1); su.add(G.strikeLight);

        /* --- audience silhouettes in the dark --- */
        const bodyG = new T.CapsuleGeometry(.25, .42, 4, 10); bodyG.translate(0, .48, 0);
        const hG = new T.SphereGeometry(.19, 14, 10); hG.translate(0, 1.07, 0);
        const persG = T.mergeGeometries([bodyG.toNonIndexed(), hG.toNonIndexed()]);
        const seats = [];
        const nf = low ? 10 : 15, sp = 10 / nf;
        for (let r = 0; r < 3; r++) for (let k = 0; k < nf; k++) seats.push([-5 + k * sp + (r % 2) * sp * .5 + (Math.random() - .5) * .16, -.8 + r * .26, 5.5 + r * .8]);
        for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 3; r++) for (let k = 0; k < (low ? 3 : 5); k++) seats.push([s * (5.3 + r * .8), -.1 + r * .42, -1.2 + k * .75 + (r % 2) * .35]);
        G.aud = new T.InstancedMesh(persG, new T.MeshStandardMaterial({ color: 0x0d0f16, roughness: .85, metalness: .05 }), seats.length);
        G.seats = seats.map((p) => ({ p, ph: Math.random() * 6.28, s: (p[2] > 4 ? .8 : .95) + Math.random() * .18, ry: (Math.random() - .5) * .5 }));
        G.m4 = new T.Matrix4(); G.e = new T.Euler(); G.sv = new T.Vector3(); sc.add(G.aud); placeAudience(0, 0);
        /* phone screens glowing in the crowd */
        const ph = []; G.seats.forEach((s) => { if (Math.random() < .1) ph.push(s.p[0] + .18, s.p[1] + .82 * s.s, s.p[2] - .28); });
        const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(ph), 3));
        G.phones = new T.Points(pg, new T.PointsMaterial({ size: .09, map: poolTex, color: 0xdfe8ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sc.add(G.phones);

        /* --- the cards (two, so one can fly off while the next deals in) --- */
        G.anchor = new T.Group(); sc.add(G.anchor);
        G.cardLight = new T.PointLight(0xffffff, 0, 9, 1.4); G.anchor.add(G.cardLight);
        G.stampReal = stampTex(T, 'REAL', '#18c97a'); G.stampWrong = stampTex(T, 'WRONG', '#ff3b5c');
        G.backTex = canvasTex(T, 1024, 640);
        G.bodyMat = new T.MeshPhysicalMaterial({ color: 0xf2f0ea, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, metalness: 0 });
        for (let i = 0; i < 2; i++) G.cards.push(makeCard(T));
        G.layoutCam = new T.PerspectiveCamera(46, 1, .1, 120);
        G.dims = null;
        st.onResize = () => layout();
        layout();
        applyTheme();
        st.add(frame);
        st.start();
    }

    function makeCard(T) {
        const root = new T.Group(); root.visible = false; G.anchor.add(root);
        const piv = new T.Group(); root.add(piv);
        const body = new T.Mesh(new T.BufferGeometry(), G.bodyMat); body.castShadow = true; piv.add(body);
        const face = canvasTex(T, 1024, 640);
        const faceM = new T.MeshPhysicalMaterial({ map: face.t, emissive: 0xffffff, emissiveMap: face.t, emissiveIntensity: .32, roughness: .36, clearcoat: 1, clearcoatRoughness: .05, metalness: 0 });
        const fm = new T.Mesh(new T.BufferGeometry(), faceM); piv.add(fm);
        const bm = new T.Mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ map: G.backTex.t, roughness: .3, clearcoat: 1, metalness: .1 })); bm.rotation.y = Math.PI; piv.add(bm);
        const gu = { uC: { value: new T.Color('#2bff9a') }, uA: { value: 0 }, uS: { value: 1 }, uH: { value: new T.Vector2(1.6, 1) }, uG: { value: new T.Vector2(4, 3) } };
        const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: gu, vertexShader: GLOW_VS, fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        glow.renderOrder = 6; piv.add(glow);
        const sr = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: G.stampReal, transparent: true, opacity: 0, depthWrite: false }));
        const sw = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: G.stampWrong, transparent: true, opacity: 0, depthWrite: false }));
        sr.renderOrder = sw.renderOrder = 7; piv.add(sr, sw);
        return {
            root, piv, body, face, fm, bm, glow, gu, sr, sw, st: 'none', c: null, words: null, wst: null, dim: null,
            x: G3.spring(0, 'release'), y: G3.spring(0, 'gentle'), z: G3.spring(0, 'gentle'), rz: G3.spring(0, { k: 260, c: 13 }), ry: G3.spring(0, { k: 150, c: 15 }), rx: G3.spring(0, 'gentle'), sc: G3.spring(1, 'gentle'),
            vx: 0, vy: 0, vz: 0, vr: 0, life: 0, amt: 0, side: 1
        };
    }

    function setCardDims() {
        const T = G.T, port = (G.st.w / Math.max(1, G.availH)) < 1.15;
        const CW = port ? 3 : 3.4, CH = port ? 2.55 : 2.1, key = CW + 'x' + CH;
        if (G.dims && G.dims.key === key) return false;
        G.dims = { CW, CH, CD: .07, key };
        const bodyG = new T.RoundedBoxGeometry(CW, CH, .07, 5, .16), faceG = new T.PlaneGeometry(CW - .16, CH - .16), ch = Math.round(1024 * (CH - .16) / (CW - .16));
        G.cards.forEach((k, i) => {
            k.body.geometry.dispose(); k.body.geometry = i ? bodyG : bodyG;
            k.fm.geometry.dispose(); k.fm.geometry = faceG; k.fm.position.z = .0365;
            k.bm.geometry = faceG; k.bm.position.z = -.0365;
            k.face.c.height = ch; k.face.t.dispose(); k.face.t.needsUpdate = true;
            k.glow.scale.set(CW + 1.8, CH + 1.8, 1); k.glow.position.z = -.05; k.gu.uH.value.set(CW / 2, CH / 2); k.gu.uG.value.set(CW + 1.8, CH + 1.8);
            k.sr.scale.set(1.5, .58, 1); k.sr.position.set(-CW * .26, CH * .22, .05); k.sr.rotation.z = .2;
            k.sw.scale.set(1.5, .58, 1); k.sw.position.set(CW * .26, CH * .22, .05); k.sw.rotation.z = -.2;
            if (k.c) drawFace(k);
        });
        G.backTex.c.height = ch; drawBack();
        return true;
    }

    /* screen layout: the card always sits in the free space between the HUD rows */
    function layout() {
        if (!G || !S) return;
        const st = G.st, w = st.w, h = st.h, asp = w / h, port = asp < .8;
        const top = S.ui && S.ui.mid ? (S.ui.mid.getBoundingClientRect().bottom - S.root.getBoundingClientRect().top + 8) : 120;
        const bot = S.ui && S.ui.bottom ? (S.ui.bottom.offsetHeight + 14) : 170;
        G.topH = top; G.botH = bot; G.availH = Math.max(160, h - top - bot);
        setCardDims();
        const fov = port ? 56 : 46; G.fov = fov;
        const lc = G.layoutCam; lc.fov = fov; lc.aspect = asp; lc.position.set(0, 2.25, 10); lc.lookAt(0, 2.55, 0); lc.updateProjectionMatrix(); lc.updateMatrixWorld();
        const tf = Math.tan(fov * Math.PI / 360), { CW, CH } = G.dims;
        const wp = Math.min(w * .9, G.availH * .86 * CW / CH, 700);
        const d = CW * h / (2 * tf * wp), cy = top + G.availH / 2;
        const v = G.tmpV.set(0, 1 - 2 * cy / h, .5).unproject(lc).sub(lc.position).normalize(), fw = G.tmpV2.set(0, 0, -1).applyQuaternion(lc.quaternion);
        const t = d / v.dot(fw); G.anchor.position.copy(lc.position).addScaledVector(v, t); G.anchor.quaternion.copy(lc.quaternion);
        G.wpp = 2 * d * tf / h; G.cardPx = wp;
        /* side podiums at the edge of the frame */
        const hw = 9 * tf * asp, px = clamp(hw * .8, 2.4, 4.8);
        G.host.position.set(-px, 0, .9); G.host.rotation.y = .35; G.con.position.set(px, 0, .9); G.con.rotation.y = -.35;
        G.hostR.position.copy(G.host.position); G.hostR.rotation.copy(G.host.rotation); G.conR.position.copy(G.con.position); G.conR.rotation.copy(G.con.rotation);
        /* strike lamps just above the card, under the HUD */
        const su = G.strikeUnit, cardTop = cy - wp * CH / CW / 2, gap = cardTop - top + 8;
        const v2 = G.tmpV.set(0, 1 - 2 * (top - 8 + gap / 2) / h, .5).unproject(lc).sub(lc.position).normalize();
        const t2 = 8.2 / v2.dot(fw); su.position.copy(lc.position).addScaledVector(v2, t2); su.quaternion.copy(lc.quaternion);
        su.scale.setScalar(clamp(gap / 120, .4, .62));
        G.suOk = gap > 40;
    }

    function placeAudience(t, cheer) {
        const m4 = G.m4, e = G.e, q = G.tmpQ, s = G.sv, p = G.tmpV2;
        for (let i = 0; i < G.seats.length; i++) {
            const k = G.seats[i], j = cheer > 0 ? Math.abs(Math.sin(t * 11 + k.ph * 3)) * .14 * Math.min(1, cheer) : Math.sin(t * .8 + k.ph) * .012;
            p.set(k.p[0], k.p[1] + j, k.p[2]); e.set(cheer > 0 ? Math.sin(t * 9 + k.ph) * .06 : 0, k.ry + Math.sin(t * .3 + k.ph) * .1, 0); q.setFromEuler(e); s.setScalar(k.s); m4.compose(p, q, s); G.aud.setMatrixAt(i, m4);
        }
        G.aud.instanceMatrix.needsUpdate = true;
    }

    /* textures */
    function drawRings(R) {
        const x = R.x, w = R.c.width, c = w / 2; x.fillStyle = '#000'; x.fillRect(0, 0, w, w);
        for (let i = 1; i <= 9; i++) { x.strokeStyle = 'rgba(255,255,255,' + (i === 3 ? .85 : i === 9 ? .6 : .26 - i * .012) + ')'; x.lineWidth = (i === 3 ? 7 : i === 9 ? 10 : 2.5) * w / 1024; x.beginPath(); x.arc(c, c * .88, i * w * .052, 0, Math.PI * 2); x.stroke(); }
        x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1.5 * w / 1024; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; x.beginPath(); x.moveTo(c + Math.cos(a) * w * .16, c * .88 + Math.sin(a) * w * .16); x.lineTo(c + Math.cos(a) * w * .5, c * .88 + Math.sin(a) * w * .5); x.stroke(); }
        const g = x.createRadialGradient(c, c * .88, 0, c, c * .88, w * .16); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
        R.t.needsUpdate = true;
    }
    function radialTex(T, n) { const c = D.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    function xMarkTex(T) { const c = D.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(30, 30); x.lineTo(98, 98); x.moveTo(98, 30); x.lineTo(30, 98); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    function stampTex(T, word, col) {
        const c = D.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d');
        x.strokeStyle = col; x.lineWidth = 14; rr(x, 14, 14, 484, 172, 26); x.stroke();
        x.fillStyle = col; x.font = '900 118px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word, 256, 106);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function ledMask(w, h) {
        const c = D.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), s = Math.max(4, Math.round(w / 220));
        x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
        for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) x.fillRect(i + .8, j + .8, s - 1.6, s - 1.6);
        return c;
    }
    function drawBack() {
        const B = G.backTex, x = B.x, w = B.c.width, h = B.c.height, th = TH();
        const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, th.wall[1]); g.addColorStop(.55, th.b); g.addColorStop(1, th.a); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.globalAlpha = .12; x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = -h; i < w; i += 46) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); } x.globalAlpha = 1;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '900 ' + Math.round(h * .2) + 'px ' + FONT; x.fillText('REAL', w / 2, h * .36);
        x.font = '800 italic ' + Math.round(h * .1) + 'px ' + FONT; x.fillText('or', w / 2, h * .53); x.font = '900 ' + Math.round(h * .2) + 'px ' + FONT; x.fillText('WRONG?', w / 2, h * .7);
        B.t.needsUpdate = true;
    }

    /* the sentence card face */
    function drawFace(k) {
        const c = k.c, x = k.face.x, w = k.face.c.width, h = k.face.c.height, th = TH(), R = S.round;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9ecf3'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        const sh = x.createLinearGradient(0, 0, w, h); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.42, 'rgba(255,255,255,.55)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 0, w, h);
        x.strokeStyle = hexA(th.a, .28); x.lineWidth = 4; rr(x, 14, 14, w - 28, h - 28, 30); x.stroke();
        const pad = w * .065, top = h * .2, foot = h * .15;
        /* deck tag + counter */
        const dk = DECKS[c.d] ? DECKS[c.d].ic + '  ' + DECKS[c.d].n : '';
        x.font = '800 ' + Math.round(h * .062) + 'px ' + FONT; x.textBaseline = 'middle'; x.textAlign = 'left';
        const tw = x.measureText(dk).width + 44; x.fillStyle = hexA(th.a, .13); rr(x, pad, h * .065, tw, h * .1, h * .05); x.fill(); x.fillStyle = th.a === '#ffc93c' || th.a === '#ff9f1c' ? '#9a5a00' : th.a; x.fillText(dk, pad + 22, h * .117);
        x.textAlign = 'right'; x.fillStyle = '#6b7186'; x.font = '750 ' + Math.round(h * .058) + 'px ' + FONT;
        x.fillText(R === 2 ? 'Lightning · ' + k.num : k.num + ' / ' + k.tot, w - pad, h * .117);
        /* sentence */
        const words = c.s.split(/\s+/), boxW = w - pad * 2, boxH = h - top - foot, chips = R === 1;
        let fs = Math.round(h * (chips ? .105 : .125)), lines;
        for (; fs > 26; fs -= 2) {
            x.font = '800 ' + fs + 'px ' + FONT; const sp = chips ? fs * .5 : x.measureText(' ').width, cp = chips ? fs * .26 : 0; lines = [[]]; let lw = 0;
            for (let i = 0; i < words.length; i++) { const ww = x.measureText(words[i]).width + cp * 2; if (lw && lw + sp + ww > boxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ i, ww }); lw += (lw ? sp : 0) + ww; }
            if (lines.length * fs * (chips ? 1.62 : 1.24) <= boxH) break;
        }
        x.font = '800 ' + fs + 'px ' + FONT; x.textBaseline = 'middle'; x.textAlign = 'left';
        const sp = chips ? fs * .5 : x.measureText(' ').width, cp = chips ? fs * .26 : 0, lh = fs * (chips ? 1.62 : 1.24), y0 = top + (boxH - lines.length * lh) / 2 + lh / 2;
        k.words = [];
        lines.forEach((ln, li) => {
            const lw = ln.reduce((a, o, j) => a + o.ww + (j ? sp : 0), 0); let xx = w / 2 - lw / 2; const yy = y0 + li * lh;
            ln.forEach((o) => {
                const s = k.wst ? k.wst[o.i] : 0, dim = k.dim && !k.dim.has(o.i);
                if (chips) {
                    const bh = fs * 1.34; x.globalAlpha = dim ? .28 : 1;
                    x.fillStyle = s === 2 ? '#d9fbe9' : s === 3 ? '#ffe1e6' : s === 1 ? '#fff1d6' : '#ffffff'; rr(x, xx, yy - bh / 2, o.ww, bh, fs * .32); x.fill();
                    x.lineWidth = s ? 5 : 3; x.strokeStyle = s === 2 ? '#18c97a' : s === 3 ? '#ff3b5c' : s === 1 ? '#f59e0b' : 'rgba(30,36,60,.16)'; x.stroke();
                    x.fillStyle = s === 3 ? '#b4123a' : s === 2 ? '#0b7a49' : '#12141d'; x.fillText(words[o.i], xx + cp, yy + fs * .04);
                    k.words.push({ i: o.i, x: xx, y: yy - bh / 2, w: o.ww, h: bh });
                    x.globalAlpha = 1;
                } else { x.fillStyle = '#12141d'; x.fillText(words[o.i], xx, yy + fs * .04); }
                xx += o.ww + sp;
            });
        });
        /* footer hint */
        x.font = '800 ' + Math.round(h * .052) + 'px ' + FONT; x.textAlign = 'center';
        if (chips) { x.fillStyle = '#6b7186'; x.fillText('Tap the word that is wrong', w / 2, h - foot * .55); }
        else { x.fillStyle = '#e0244a'; x.textAlign = 'left'; x.fillText('◀ WRONG', pad, h - foot * .55); x.fillStyle = '#0e9e5e'; x.textAlign = 'right'; x.fillText('REAL ▶', w - pad, h - foot * .55); x.fillStyle = '#9aa0b4'; x.textAlign = 'center'; x.fillText('drag the card', w / 2, h - foot * .55); }
        k.face.t.needsUpdate = true;
    }

    /* the LED wall picture, redrawn ~15 times a second */
    function drawWall(t) {
        const Wl = G.wall, x = Wl.x, w = Wl.c.width, h = Wl.c.height, th = TH();
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.wall[0]); g.addColorStop(1, th.wall[1]); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 14; i++) {
            const a = -1.25 + i * .18 + Math.sin(t * .5 + i * 1.7) * .06, len = h * 1.5, sw = .045;
            x.fillStyle = hexA(i % 2 ? th.a : th.b, .1 + (i % 3) * .035); x.beginPath(); x.moveTo(w / 2, h * 1.02); x.lineTo(w / 2 + Math.sin(a - sw) * len, h - Math.cos(a - sw) * len); x.lineTo(w / 2 + Math.sin(a + sw) * len, h - Math.cos(a + sw) * len); x.closePath(); x.fill();
        }
        const by = ((t * .12) % 1.3 - .15) * h, bg = x.createLinearGradient(0, by - h * .12, 0, by + h * .12); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(.5, hexA(th.a, .2)); bg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = bg; x.fillRect(0, by - h * .12, w, h * .24);
        if (S.flashA > .01) { x.globalCompositeOperation = 'source-over'; x.fillStyle = S.flashGood ? 'rgba(20,230,130,' + (.7 * S.flashA) + ')' : 'rgba(235,20,50,' + (.78 * S.flashA) + ')'; x.fillRect(0, 0, w, h); }
        x.globalCompositeOperation = 'source-over';
        /* text */
        const wt = S.wallTxt || {}; x.textAlign = 'center'; x.textBaseline = 'middle';
        const glow = (c, b) => { if (!G.low) { x.shadowColor = c; x.shadowBlur = b; } };
        if (wt.top) { x.font = '800 ' + Math.round(h * .055) + 'px ' + FONT; x.fillStyle = 'rgba(255,255,255,.85)'; glow(th.a, 18); x.fillText(wt.top, w / 2, h * .2); }
        if (wt.big) { let fs = Math.round(h * (wt.huge ? .42 : .2)); x.font = '900 ' + fs + 'px ' + FONT; while (x.measureText(wt.big).width > w * (wt.huge ? .5 : .46) && fs > 20) { fs -= 4; x.font = '900 ' + fs + 'px ' + FONT; } x.fillStyle = wt.col || '#ffffff'; glow(wt.col || th.a, 40); x.fillText(wt.big, w / 2, h * (wt.huge ? .5 : .38)); }
        if (wt.sub) { x.font = '700 ' + Math.round(h * .045) + 'px ' + FONT; x.fillStyle = 'rgba(255,255,255,.8)'; glow(th.b, 14); x.fillText(wt.sub, w / 2, h * .56); }
        if (wt.live) { const on = (t % 1.4) < 1; x.shadowBlur = 0; x.fillStyle = on ? '#ff2d4a' : 'rgba(255,45,74,.35)'; x.beginPath(); x.arc(w * .08, h * .1, h * .025, 0, 7); x.fill(); x.font = '800 ' + Math.round(h * .05) + 'px ' + FONT; x.textAlign = 'left'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText('LIVE', w * .08 + h * .045, h * .102); x.textAlign = 'center'; }
        x.shadowBlur = 0;
        x.drawImage(G.wallMask, 0, 0);
        Wl.t.needsUpdate = true;
    }

    function applyTheme() {
        if (!G) return; const th = TH(), T = G.T;
        S.root.style.setProperty('--g3a', th.a); S.root.style.setProperty('--g3b', th.b); S.root.style.setProperty('--swa', th.a); S.root.style.setProperty('--swb', th.b);
        G.themeA = new T.Color(th.a); G.themeB = new T.Color(th.b);
        G.spots.forEach((s) => { s.baseC = s.base === 'a' ? G.themeA : G.themeB; });
        G.floorBase = G.themeA.clone(); G.L.rim.color.set(th.a);
        G.stripMat.color.set(th.a).multiplyScalar(1.6);
        drawBack(); G.wallT = 0;
    }

    /* ===================================================================
       CARD MOTION
       =================================================================== */
    let cardIx = 0;
    function dealCard(c, num, tot) {
        const k = G.cards[cardIx]; cardIx = 1 - cardIx;
        k.c = c; k.num = num; k.tot = tot; k.wst = null; k.dim = null; k.amt = 0; k.st = 'enter'; k.life = 0;
        drawFace(k); k.root.visible = true;
        const R = G3.REDUCED;
        k.x.set(0); k.y.set(R ? 0 : -.4); k.z.set(R ? 0 : -5.5); k.ry.set(R ? 0 : Math.PI); k.rz.set(R ? 0 : -.35); k.rx.set(R ? 0 : .5); k.sc.set(R ? 1 : .55);
        k.y.to(0); k.z.to(0); k.ry.to(0); k.rz.to(0); k.rx.to(0); k.sc.to(1);
        k.sr.material.opacity = 0; k.sw.material.opacity = 0;
        later(R ? 60 : 420, () => { if (k.st === 'enter') k.st = 'idle'; });
        G3.sfx.whoosh();
        S.card = k; return k;
    }
    function flyCard(k, dir, vx) {
        if (!k || k.st === 'fly' || k.st === 'none') return;
        k.st = 'fly'; k.life = 0;
        const sp = Math.max(Math.abs(vx || 0), 9);
        k.vx = dir * sp; k.vy = 1.6 + Math.random() * .6; k.vz = 1.2; k.vr = -dir * (2.5 + sp * .25);
        if (S.card === k) S.card = null;
    }
    function dropCard(k) {   /* after Spot-the-Error: the card sinks back into the stage */
        if (!k || k.st === 'fly' || k.st === 'none') return;
        k.st = 'fly'; k.life = 0; k.vx = 0; k.vy = -2.4; k.vz = -7; k.vr = .4; if (S.card === k) S.card = null;
    }
    function stepCards(dt) {
        let la = 0, lside = 1;
        for (let i = 0; i < G.cards.length; i++) {
            const k = G.cards[i]; if (k.st === 'none') continue;
            const p = k.piv;
            if (k.st === 'fly') {
                k.life += dt; k.vy -= 9.5 * dt; p.position.x += k.vx * dt; p.position.y += k.vy * dt; p.position.z += k.vz * dt; p.rotation.z += k.vr * dt; p.rotation.y += k.vx * .05 * dt;
                k.amt *= Math.pow(.02, dt);
                if (k.life > 1.1) { k.st = 'none'; k.root.visible = false; k.amt = 0; }
            } else {
                if (k.st === 'drag') {
                    const tx = S.drag.dx * G.wpp; k.x.set(tx);
                    k.rz.to(clamp(-tx * .17 - S.drag.v * G.wpp * .018, -.6, .6)); k.ry.to(clamp(tx * .22, -.5, .5)); k.y.to(-Math.abs(tx) * .06 + .05); k.sc.to(1.03);
                    k.amt = clamp(Math.abs(S.drag.dx) / S.drag.th, 0, 1.25); k.side = S.drag.dx >= 0 ? 1 : -1;
                } else { k.amt += (0 - k.amt) * Math.min(1, dt * 8); }
                k.x.step(dt); k.y.step(dt); k.z.step(dt); k.rz.step(dt); k.ry.step(dt); k.rx.step(dt); k.sc.step(dt);
                const idle = (k.st === 'idle' || k.st === 'hold') && !G3.REDUCED ? 1 : 0, tt = S.time3 || 0;
                p.position.set(k.x.x, k.y.x + idle * Math.sin(tt * 1.6) * .025, k.z.x); p.rotation.set(k.rx.x + idle * Math.sin(tt * 1.1) * .02, k.ry.x + idle * Math.sin(tt * .9) * .03, k.rz.x); p.scale.setScalar(k.sc.x);
            }
            const a = Math.min(1, k.amt);
            k.gu.uA.value = a * 1.15; k.gu.uS.value = k.side; k.gu.uC.value.copy(k.side > 0 ? G.green : G.red);
            k.sr.material.opacity = k.side > 0 ? clamp(a * 1.3 - .15, 0, 1) : 0; k.sw.material.opacity = k.side < 0 ? clamp(a * 1.3 - .15, 0, 1) : 0;
            if (k.amt > la) { la = k.amt; lside = k.side; }
        }
        G.cardLight.intensity = Math.min(1, la) * 6; G.cardLight.color.copy(lside > 0 ? G.green : G.red);
        G.cardLight.position.set(lside * (G.dims ? G.dims.CW * .8 : 2), -.3, -.7);
    }

    /* ===================================================================
       FRAME
       =================================================================== */
    function frame(dt, now) {
        if (!S || !G) return;
        const t = now / 1000; S.time3 = t;
        /* game timers + lightning clock */
        if (!S.paused) {
            if (S.tm.length) { const due = []; for (let i = S.tm.length - 1; i >= 0; i--) { const o = S.tm[i]; o.t -= dt; if (o.t <= 0) { S.tm.splice(i, 1); due.push(o.f); } } for (let i = due.length - 1; i >= 0; i--) due[i](); if (!S) return; }
            if (S.mode === 'play' && S.round === 2) {
                const was = Math.ceil(S.time); S.time -= dt; const now2 = Math.ceil(Math.max(0, S.time));
                if (now2 !== was) { if (S.ui.sec) S.ui.sec.textContent = now2; if (now2 <= 5 && now2 > 0) G3.sfx.tick(); S.wallTxt = { top: 'LIGHTNING ROUND', big: String(now2), huge: 1, col: now2 <= 5 ? '#ff5a74' : '#ffffff', live: 1 }; }
                ringSet(Math.max(0, S.time) / Math.max(30, S.timeMax));
                if (S.time <= 0 && !S.busy) { S.busy = true; if (S.card) flyCard(S.card, 1, 6); nextRound(); }
            }
        }
        /* camera: wide orbit in the menu, eased into the contestant view in play */
        const inMenu = S.mode === 'menu' || S.mode === 'shop';
        S.camK += ((inMenu ? 1 : 0) - S.camK) * Math.min(1, dt * 1.8);
        const k = S.camK * S.camK * (3 - 2 * S.camK), cam = G.st.camera, R = G3.REDUCED ? 0 : 1;
        const ox = Math.sin(t * .09) * 3.2 * R, mpx = ox, mpy = 3.3, mpz = 12.6 - Math.abs(ox) * .2;
        cam.position.set(lerp(Math.sin(t * .23) * .14 * R, mpx, k), lerp(2.25 + Math.sin(t * .31) * .05 * R, mpy, k), lerp(10, mpz, k));
        G.tmpV.set(lerp(0, 0, k), lerp(2.55, 3.1, k), lerp(0, -1.5, k)); cam.lookAt(G.tmpV);
        if (cam.fov !== G.fov) { cam.fov = G.fov; cam.updateProjectionMatrix(); }
        /* flashes */
        S.flashA = Math.max(0, S.flashA - dt * 1.15); const fa = S.flashA, fc = S.flashGood ? G.green : G.red;
        /* moving heads */
        const rush = S.cheer > 0 ? 1.8 : 1;
        for (let i = 0; i < G.spots.length; i++) {
            const s = G.spots[i]; s.ph += dt * (rush - 1) * .6;
            s.g.rotation.z = Math.sin(t * .42 + s.ph) * .42 * R; s.g.rotation.x = Math.sin(t * .31 + s.ph * 1.7) * .26 * R - .08;
            G.tmpC.copy(s.baseC).lerp(fc, fa); s.cone.uniforms.uC.value.copy(G.tmpC); s.cone.uniforms.uI.value = .42 + fa * .5 + (S.cheer > 0 ? .1 : 0); s.poolM.color.copy(G.tmpC); s.lens.color.copy(G.tmpC).lerp(G.white, .6);
            /* where the beam meets the floor */
            s.g.updateWorldMatrix(true, false); const o = G.tmpV.setFromMatrixPosition(s.g.matrixWorld), d = G.tmpV2.set(0, -1, 0).transformDirection(s.g.matrixWorld);
            const tt = o.y / Math.max(.2, -d.y); s.pool.position.set(o.x + d.x * tt, .015, o.z + d.z * tt); s.pool.scale.setScalar(.8 + tt * .1); s.poolM.opacity = .7 + fa * .3;
        }
        G.floorMat.emissive.copy(G.floorBase).lerp(fc, fa); G.floorMat.emissiveIntensity = .7 + Math.sin(t * 2) * .12 + fa * .9 + (S.mode === 'play' && S.streak >= 3 ? .35 : 0);
        if (G.motes && R) { G.motes.rotation.y = t * .015; G.motes.position.y = Math.sin(t * .2) * .15; }
        /* audience */
        if (S.cheer > 0) S.cheer -= dt; placeAudience(t, S.cheer);
        /* host looks at the card */
        if (G.hostHead) { G.hostHead.rotation.y = Math.sin(t * .5) * .2 - .45; G.hostFig.rotation.z = Math.sin(t * .7) * .015 * R; }
        /* strike lamps */
        for (let i = 0; i < 3; i++) { const sl = G.strikes[i], on = i < S.strikes ? 1 : 0; sl.v += (on - sl.v) * Math.min(1, dt * 10); sl.m.emissiveIntensity = sl.v * (1.3 + Math.sin(t * 8) * .15); sl.x.opacity = .18 + sl.v * .8; }
        G.strikeLight.intensity = Math.max(0, G.strikeLight.intensity - dt * 30);
        G.strikeUnit.visible = G.suOk && (S.mode === 'play' || S.mode === 'intro' || S.mode === 'over') && S.kind !== 'practice' && S.round < 2;
        /* podium buttons spring back */
        [G.btnN, G.btnY].forEach((b) => { b.position.y += (1.24 - b.position.y) * Math.min(1, dt * 10); b.material.emissiveIntensity += (.5 - b.material.emissiveIntensity) * Math.min(1, dt * 4); });
        stepCards(dt);
        /* LED wall */
        G.wallT -= dt; if (G.wallT <= 0) { G.wallT = G.low ? 1 / 8 : 1 / 15; drawWall(t); }
    }

    /* ===================================================================
       HUD
       =================================================================== */
    const ICO = {
        star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="#ffd24a"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>',
        fire: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#ff8a3d" d="M12 2s5 4.6 5 10a5 5 0 01-10 0c0-2.2 1.2-3.6 1.2-3.6S9 11 11 11c0-4 1-9 1-9z"/><path fill="#ffd24a" d="M12 13s2 1.6 2 3.4a2 2 0 01-4 0c0-1.4 2-3.4 2-3.4z"/></svg>',
        left: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
        right: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
    };
    const CSS = `
#g3-swipe{--swa:#2f6bff;--swb:#8a3dff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#g3-swipe .g3-top{z-index:4}
#g3-swipe .sw-pill-hot{box-shadow:0 0 0 1px rgba(255,170,60,.6),0 0 24px rgba(255,140,40,.45),inset 0 1px 0 rgba(255,255,255,.14)}
#g3-swipe .sw-mul{display:inline-grid;place-items:center;min-width:30px;height:24px;padding:0 6px;border-radius:8px;background:linear-gradient(180deg,#ffb23f,#ff6a2a);color:#1b0b00;font-size:13px;font-weight:900;margin-left:2px}
#g3-swipe .sw-mul:empty{display:none}
.sw-mid{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 60px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;z-index:3;pointer-events:none;transition:opacity 200ms ease-out}
.sw-round{display:flex;flex-direction:column;align-items:center;padding:6px 16px 7px;border-radius:16px;background:rgba(10,12,24,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 20px rgba(0,0,0,.25);white-space:nowrap}
.sw-round small{font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.sw-round b{font-size:15px;font-weight:850;letter-spacing:.2px}
.sw-x{display:flex;gap:6px}
.sw-x i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:900;color:rgba(255,255,255,.28);background:rgba(40,10,16,.6);box-shadow:inset 0 0 0 1.5px rgba(255,80,100,.3);transition-property:background-color,color,box-shadow,transform;transition-duration:250ms;transition-timing-function:cubic-bezier(.34,1.56,.64,1)}
.sw-x i.on{color:#fff;background:radial-gradient(circle at 40% 35%,#ff8a9a,#e8123a 60%,#8a0820);box-shadow:0 0 16px rgba(255,40,70,.8),inset 0 0 0 1.5px rgba(255,200,210,.6);transform:scale(1.08)}
.sw-ring{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 56px);width:108px;height:108px;transform:translateX(-50%) scale(.6);opacity:0;z-index:3;pointer-events:none;transition:opacity 250ms ease-out,transform 500ms cubic-bezier(.34,1.56,.64,1)}
.sw-ring.on{opacity:1;transform:translateX(-50%) scale(1)}
.sw-ring svg{width:100%;height:100%;transform:rotate(-90deg);filter:drop-shadow(0 0 12px color-mix(in srgb,var(--rc,#5ef0c3) 60%,transparent))}
.sw-ring circle{fill:none;stroke-width:9}
.sw-ring .bg{stroke:rgba(255,255,255,.12)}
.sw-ring .fg{stroke:var(--rc,#5ef0c3);stroke-linecap:round}
.sw-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:38px;font-weight:900;font-variant-numeric:tabular-nums;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.sw-ring span{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:11px;font-weight:800;letter-spacing:1.4px;color:rgba(255,255,255,.65)}
.sw-bottom{position:absolute;left:0;right:0;bottom:0;padding:0 14px calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;flex-direction:column;align-items:center;gap:10px;z-index:3;pointer-events:none}
.sw-bottom>*{pointer-events:auto}
.sw-life{display:flex;gap:10px;justify-content:center;min-height:48px}
.sw-lb{position:relative;width:48px;height:48px;border-radius:50%;border:0;display:grid;place-items:center;font-size:21px;color:#fff;background:rgba(14,18,30,.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 6px 18px rgba(0,0,0,.3);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);cursor:pointer;transition-property:transform,opacity;transition-duration:150ms;transition-timing-function:ease-out}
.sw-lb:active{transform:scale(.92)}
.sw-lb em{position:absolute;right:-3px;top:-3px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--swa);font-style:normal;font-size:12px;font-weight:900;display:grid;place-items:center;font-variant-numeric:tabular-nums;box-shadow:0 2px 8px rgba(0,0,0,.4)}
.sw-lb.z{opacity:.42}
.sw-lb.z em{background:#555b6e}
.sw-lb:focus-visible,.sw-ab:focus-visible,.sw-chip:focus-visible{outline:3px solid #9ad8ff;outline-offset:2px}
.sw-ans{display:flex;gap:12px;width:min(560px,100%)}
.sw-ab{flex:1;appearance:none;border:0;height:64px;border-radius:22px;display:flex;align-items:center;justify-content:center;gap:10px;font:inherit;font-size:20px;font-weight:900;letter-spacing:1.5px;color:#fff;cursor:pointer;transition-property:transform,filter,box-shadow;transition-duration:140ms;transition-timing-function:ease-out;touch-action:manipulation}
.sw-ab:active,.sw-ab.dn{transform:translateY(2px) scale(.96);filter:brightness(1.12)}
.sw-no{background:linear-gradient(180deg,#ff5a76,#d61d45);box-shadow:0 12px 30px rgba(230,30,70,.4),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -4px 0 rgba(0,0,0,.18)}
.sw-yes{background:linear-gradient(180deg,#2ee59a,#0fae6b);box-shadow:0 12px 30px rgba(20,200,120,.4),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -4px 0 rgba(0,0,0,.18)}
.sw-tapnote{height:64px;display:grid;place-items:center;padding:0 22px;border-radius:22px;font-weight:800;font-size:16px;color:rgba(255,255,255,.85);background:rgba(14,18,30,.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
#g3-swipe.sw-r1 .sw-ans{display:none}
#g3-swipe:not(.sw-r1) .sw-tapnote{display:none}
.sw-fb{position:absolute;left:50%;width:min(520px,calc(100% - 28px));bottom:var(--fbb,170px);transform:translate(-50%,24px) scale(.97);opacity:0;z-index:3;padding:14px 16px 14px 18px;border-radius:22px;background:linear-gradient(180deg,rgba(26,30,48,.92),rgba(14,17,30,.94));border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 50px rgba(0,0,0,.45);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);pointer-events:none;transition:opacity 160ms ease-out,transform 160ms ease-out;text-wrap:pretty}
.sw-fb.on{opacity:1;transform:translate(-50%,0) scale(1);pointer-events:auto;transition:opacity 220ms ease-out,transform 480ms cubic-bezier(.34,1.56,.64,1)}
.sw-fb::before{content:'';position:absolute;left:0;top:14px;bottom:14px;width:5px;border-radius:0 4px 4px 0;background:var(--fc,#18c97a)}
.sw-fb.bad{--fc:#ff3b5c}
.sw-fb b{display:block;font-size:18px;font-weight:900;color:var(--fc,#18c97a);margin-bottom:3px}
.sw-fb .fx{display:block;font-size:16px;font-weight:750;line-height:1.35}
.sw-fb small{display:block;margin-top:4px;font-size:14px;line-height:1.4;color:rgba(255,255,255,.7)}
.sw-fb button{margin-top:10px;min-height:46px;width:100%}
.sw-poll{position:absolute;left:50%;width:min(420px,calc(100% - 40px));bottom:var(--fbb,170px);transform:translate(-50%,20px);opacity:0;z-index:3;padding:12px 14px;border-radius:20px;display:grid;gap:8px;background:rgba(14,17,30,.88);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);pointer-events:none;transition:opacity 200ms ease-out,transform 420ms cubic-bezier(.34,1.56,.64,1)}
.sw-poll.on{opacity:1;transform:translate(-50%,0)}
.sw-poll div{display:grid;grid-template-columns:70px 1fr 46px;align-items:center;gap:8px;font-weight:850;font-size:14px;font-variant-numeric:tabular-nums}
.sw-poll i{height:14px;border-radius:7px;background:rgba(255,255,255,.1);overflow:hidden;position:relative}
.sw-poll i::after{content:'';position:absolute;inset:0;transform-origin:left;transform:scaleX(var(--v,0));background:var(--pc);border-radius:inherit;transition:transform 900ms cubic-bezier(.22,1,.36,1)}
.sw-poll .pw{--pc:linear-gradient(90deg,#ff5a76,#d61d45)}
.sw-poll .pr{--pc:linear-gradient(90deg,#2ee59a,#0fae6b)}
.sw-poll h4{margin:0;font-size:12px;letter-spacing:1.3px;text-transform:uppercase;color:rgba(255,255,255,.6);font-weight:800}
.sw-slam{position:absolute;inset:0;display:grid;place-items:center;z-index:6;pointer-events:none}
.sw-slam>div{padding:22px 34px 24px;border-radius:28px;text-align:center;background:linear-gradient(135deg,color-mix(in srgb,var(--swa) 88%,#000),color-mix(in srgb,var(--swb) 82%,#000));border:2px solid rgba(255,255,255,.35);box-shadow:0 30px 90px rgba(0,0,0,.55),0 0 60px color-mix(in srgb,var(--swa) 50%,transparent),inset 0 1px 0 rgba(255,255,255,.4);max-width:calc(100% - 40px)}
.sw-slam small{display:block;font-size:13px;font-weight:850;letter-spacing:2.4px;text-transform:uppercase;color:rgba(255,255,255,.8)}
.sw-slam b{display:block;font-size:clamp(34px,9vw,56px);font-weight:950;letter-spacing:-.5px;line-height:1.05;margin:4px 0 8px;text-shadow:0 4px 20px rgba(0,0,0,.35);text-wrap:balance}
.sw-slam span{display:block;font-size:16px;font-weight:650;color:rgba(255,255,255,.88);text-wrap:balance}
.sw-menu{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:80px 16px calc(env(safe-area-inset-bottom,0px) + 18px);z-index:3;opacity:0;transition:opacity 260ms ease-out;pointer-events:none}
.sw-menu.on{opacity:1;pointer-events:auto}
.sw-mp{width:min(460px,100%);display:flex;flex-direction:column;gap:12px;transform:translateY(16px);transition:transform 520ms cubic-bezier(.22,1,.36,1)}
.sw-menu.on .sw-mp{transform:none}
.sw-logo{text-align:center;margin-bottom:4px}
.sw-logo small{display:inline-block;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:850;letter-spacing:1.6px;text-transform:uppercase;background:rgba(255,45,74,.18);color:#ff9aa9;box-shadow:inset 0 0 0 1px rgba(255,80,100,.35)}
.sw-logo small::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff2d4a;margin-right:7px;vertical-align:1px;box-shadow:0 0 8px #ff2d4a;animation:swlive 1.4s steps(1) infinite}
@keyframes swlive{60%{opacity:.25}}
.sw-logo h1{margin:10px 0 0;font-size:clamp(40px,11vw,62px);line-height:.95;font-weight:950;letter-spacing:-1.5px;text-shadow:0 6px 40px color-mix(in srgb,var(--swa) 70%,transparent),0 2px 0 rgba(0,0,0,.35);text-wrap:balance}
.sw-logo h1 i{font-style:italic;font-weight:800;font-size:.55em;color:color-mix(in srgb,var(--swa) 55%,#fff);margin:0 .08em}
.sw-play{min-height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:22px}
.sw-play b{font-size:21px;font-weight:900}
.sw-play small{font-size:13px;font-weight:700;color:rgba(255,255,255,.88);font-variant-numeric:tabular-nums}
.sw-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sw-modes .g3-opt{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:64px;padding:10px}
.sw-modes .g3-opt b{font-size:16px}
.sw-modes .g3-opt small{font-size:12.5px;font-weight:650;color:rgba(255,255,255,.65)}
.sw-decks{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
.sw-decks::-webkit-scrollbar{display:none}
.sw-chip{flex:none;appearance:none;border:0;min-height:44px;padding:0 15px;border-radius:999px;font:inherit;font-size:14px;font-weight:800;color:#fff;background:rgba(18,22,36,.62);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition-property:transform,background-color,box-shadow;transition-duration:150ms;transition-timing-function:ease-out;white-space:nowrap}
.sw-chip:active{transform:scale(.95)}
.sw-chip.on{background:color-mix(in srgb,var(--swa) 70%,#101320);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4),0 6px 18px color-mix(in srgb,var(--swa) 40%,transparent)}
.sw-mrow{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sw-mrow .g3-btn{min-height:48px;padding:0 18px;font-size:15px}
.sw-rank{font-size:14px;color:rgba(255,255,255,.7);font-weight:650}
.sw-rank b{color:#fff}
.sw-gem{font-variant-numeric:tabular-nums}
.sw-pause{position:absolute;inset:0;display:grid;place-items:center;z-index:8;background:rgba(3,5,10,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity 200ms ease-out}
.sw-pause.on{opacity:1}
.sw-pause .g3-card{opacity:1;transform:none}
.sw-pause .g3-row{flex-direction:column}
.sw-pause .g3-btn{width:100%}
#g3-swipe .g3-sheet{z-index:8}
#g3-swipe .g3-card{max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain}
.sw-score{font-size:54px;font-weight:950;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1;margin:2px 0 2px;text-shadow:0 4px 30px color-mix(in srgb,var(--swa) 60%,transparent)}
.sw-best{display:inline-block;margin:6px 0 0;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;background:linear-gradient(180deg,#ffe27a,#ffb01f);color:#2a1700}
.sw-earn{margin:-6px 0 14px;font-weight:850;font-size:15px}
.sw-earn small{color:rgba(255,255,255,.6);font-weight:650}
.sw-rev{display:grid;gap:8px;margin:0 0 16px;text-align:left;max-height:min(30vh,260px);overflow-y:auto;overscroll-behavior:contain;padding-right:2px}
.sw-rev h3{margin:0;font-size:12px;letter-spacing:1.3px;text-transform:uppercase;color:rgba(255,255,255,.6);text-align:center}
.sw-rev div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.sw-rev s{display:block;text-decoration:line-through;text-decoration-color:rgba(255,90,118,.7);color:rgba(255,255,255,.62);font-size:14px}
.sw-rev b{display:block;font-size:15px;color:#7dffc9}
.sw-rev small{display:block;font-size:13px;color:rgba(255,255,255,.6);margin-top:2px}
.sw-shop{position:absolute;inset:0;z-index:7;display:grid;place-items:center;padding:16px;background:rgba(3,5,10,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity 220ms ease-out}
.sw-shop.on{opacity:1}
.sw-shop .g3-card{opacity:1;transform:none;width:min(520px,100%);text-align:left;padding:20px 18px 16px}
.sw-sh-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.sw-sh-h h2{margin:0;font-size:24px}
.sw-bal{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font-weight:900;font-variant-numeric:tabular-nums}
.sw-gift{width:100%;display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 14px;border:0;border-radius:18px;font:inherit;color:#fff;text-align:left;cursor:pointer;background:linear-gradient(135deg,color-mix(in srgb,var(--swa) 60%,#111),color-mix(in srgb,var(--swb) 60%,#111));box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);margin-bottom:12px}
.sw-gift.off{background:rgba(255,255,255,.06);opacity:.75}
.sw-gift i{font-style:normal;font-size:26px}
.sw-gift b{display:block;font-size:15px}
.sw-gift small{font-size:12.5px;color:rgba(255,255,255,.72)}
.sw-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);margin-bottom:8px}
.sw-tabs button{min-height:44px;border:0;border-radius:12px;font:inherit;font-weight:800;color:rgba(255,255,255,.7);background:transparent;cursor:pointer}
.sw-tabs button.on{background:rgba(255,255,255,.14);color:#fff}
.sw-note{margin:2px 0 10px;font-size:13px;color:rgba(255,255,255,.6)}
.sw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-bottom:12px}
.sw-it{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px;min-height:120px;border:0;border-radius:16px;font:inherit;color:#fff;text-align:left;cursor:pointer;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition-property:transform;transition-duration:150ms}
.sw-it:active{transform:scale(.96)}
.sw-it.on{box-shadow:inset 0 0 0 2px #7dffc9}
.sw-it i{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-style:normal;font-size:22px;background:rgba(255,255,255,.08);margin-bottom:4px}
.sw-it b{font-size:14px}
.sw-it small{font-size:12px;color:rgba(255,255,255,.6);line-height:1.3}
.sw-it em{margin-top:auto;padding-top:6px;font-style:normal;font-weight:900;font-size:13px;color:#ffd24a}
.sw-it.on em{color:#7dffc9}
.sw-it u{position:absolute;right:8px;top:8px;text-decoration:none;font-weight:900;font-size:12px;padding:2px 7px;border-radius:8px;background:rgba(255,255,255,.12)}
.sw-shop .g3-btn{width:100%}
@media (min-aspect-ratio:4/3) and (min-width:900px){
 .sw-menu{justify-content:flex-start;align-items:center;padding-left:max(48px,6vw)}
 .sw-mp{width:420px}
 .sw-logo{text-align:left}
}
@media (max-height:700px) and (orientation:landscape){.sw-logo h1{font-size:46px}.sw-play{min-height:62px}}
@media (prefers-reduced-motion:reduce){.sw-fb,.sw-fb.on,.sw-poll,.sw-ring,.sw-mp{transition:opacity 150ms!important;transform:translate(-50%,0)}.sw-mp{transform:none}.sw-logo small::before{animation:none}}
`;
    function css() { if (D.getElementById('g3-swipe-css')) return; const s = D.createElement('style'); s.id = 'g3-swipe-css'; s.textContent = CSS; D.head.appendChild(s); }
    const el = (t, c, h) => G3.ui.el(t, c, h), esc = (s) => G3.ui.esc(s);

    function buildHUD() {
        const root = S.root, U = S.ui = {};
        const pause = el('button', 'g3-ib', G3.ui.ICON.pause); pause.setAttribute('aria-label', 'Pause'); pause.onclick = () => { G3.sfx.tap(); doPause(); }; U.pauseB = pause;
        const tb = G3.ui.topbar(root, [{ k: 'score', icon: ICO.star, v: 0 }, { k: 'streak', icon: ICO.fire, v: 0 }], () => close(false), { extra: [pause] });
        U.tb = tb; U.score = tb.pills.score; U.streak = tb.pills.streak;
        const mu = el('span', 'sw-mul', ''); U.streak.el.appendChild(mu); U.mul = mu;
        U.mid = el('div', 'sw-mid', '<div class="sw-round"><small>Round 1 of 3</small><b>Real or Wrong</b></div><div class="sw-x" aria-label="Strikes"><i>✕</i><i>✕</i><i>✕</i></div>');
        root.appendChild(U.mid); U.rSmall = U.mid.querySelector('small'); U.rName = U.mid.querySelector('.sw-round b'); U.xs = U.mid.querySelectorAll('.sw-x i'); U.xWrap = U.mid.querySelector('.sw-x');
        U.ring = el('div', 'sw-ring', '<svg viewBox="0 0 108 108"><circle class="bg" cx="54" cy="54" r="46"/><circle class="fg" cx="54" cy="54" r="46" stroke-dasharray="289.03" stroke-dashoffset="0"/></svg><b>30</b><span>SECONDS</span>');
        root.appendChild(U.ring); U.ringFg = U.ring.querySelector('.fg'); U.sec = U.ring.querySelector('b');
        U.fb = el('div', 'sw-fb'); U.fb.setAttribute('role', 'status'); U.fb.setAttribute('aria-live', 'polite'); root.appendChild(U.fb);
        U.poll = el('div', 'sw-poll'); root.appendChild(U.poll);
        U.bottom = el('div', 'sw-bottom', '<div class="sw-life"></div><div class="sw-ans"><button class="sw-ab sw-no" aria-label="Wrong (left arrow)">' + ICO.left + 'WRONG</button><button class="sw-ab sw-yes" aria-label="Real (right arrow)">REAL' + ICO.right + '</button></div><div class="sw-tapnote">Tap the wrong word on the card</div>');
        root.appendChild(U.bottom); U.life = U.bottom.querySelector('.sw-life');
        const no = U.bottom.querySelector('.sw-no'), yes = U.bottom.querySelector('.sw-yes'); U.no = no; U.yes = yes;
        no.addEventListener('pointerdown', (e) => { e.preventDefault(); G3.sfx.unlock(); answerBtn(false); });
        yes.addEventListener('pointerdown', (e) => { e.preventDefault(); G3.sfx.unlock(); answerBtn(true); });
        no.addEventListener('click', (e) => { if (e.detail === 0) answerBtn(false); }); yes.addEventListener('click', (e) => { if (e.detail === 0) answerBtn(true); });
        U.menu = el('div', 'sw-menu'); root.appendChild(U.menu);
        /* drag + tap on the 3D canvas */
        const cv = G.st.canvas;
        cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
        S.onKey = onKey; W.addEventListener('keydown', onKey);
    }
    function ringSet(p) {
        const U = S.ui; U.ringFg.setAttribute('stroke-dashoffset', String(289.03 * (1 - clamp(p, 0, 1))));
        const rc = S.time <= 5 ? '#ff4d6a' : S.time <= 10 ? '#ffb23f' : '#5ef0c3'; if (U._rc !== rc) { U._rc = rc; U.ring.style.setProperty('--rc', rc); }
    }
    function hud() {
        if (!S || !S.ui) return; const U = S.ui, R = S.round, d = SD(), light = R === 2, pu = S.kind !== 'daily';
        U.score.set(fmt(S.score)); U.streak.set(S.streak); const m = mult(); U.mul.textContent = m > 1 ? '×' + m : ''; U.streak.el.classList.toggle('sw-pill-hot', m > 1);
        U.rSmall.textContent = (S.kind === 'daily' ? 'Daily show · ' : S.kind === 'practice' ? 'Practice · ' : '') + 'Round ' + Math.max(1, R + 1) + ' of 3';
        U.rName.textContent = ROUNDS[Math.max(0, R)].n;
        U.xWrap.style.display = S.kind === 'practice' ? 'none' : '';
        U.xs.forEach((x, i) => x.classList.toggle('on', i < S.strikes));
        U.mid.style.opacity = light ? '0' : '1'; U.ring.classList.toggle('on', light && S.mode === 'play');
        S.root.classList.toggle('sw-r1', R === 1);
        /* lifelines */
        const lb = (cls, ic, n, lab, f) => { const b = el('button', 'sw-lb' + (n ? '' : ' z'), ic + '<em>' + n + '</em>'); b.setAttribute('aria-label', lab + ' (' + n + ' left)'); b.onclick = () => { G3.sfx.tap(); f(); }; return b; };
        U.life.textContent = '';
        if (R !== 1) U.life.appendChild(lb('', '👥', S.aud, 'Ask the audience', audience)); else U.life.appendChild(lb('', '🔍', S.hint, 'Hint', hint));
        if (pu) U.life.appendChild(lb('', '⏭️', d.inv.skip || 0, 'Skip', skip));
        if (pu && light) U.life.appendChild(lb('', '⏱️', d.inv.time || 0, 'Add 10 seconds', addTime));
        if (pu && (d.inv.save || 0) > 0 && S.kind !== 'practice' && R < 2) { const b = lb('', '🛡️', d.inv.save, 'Second chance (used automatically)', () => G3.ui.toast(S.root, '🛡️ Cancels your next strike automatically')); U.life.appendChild(b); }
    }
    function playUI(on) {
        const U = S.ui; [U.mid, U.bottom].forEach((e) => { e.style.display = on ? '' : 'none'; });
        U.tb.pills.score.el.style.display = U.tb.pills.streak.el.style.display = on ? '' : 'none'; U.pauseB.style.display = on ? '' : 'none';
        if (!on) { U.ring.classList.remove('on'); fbHide(); U.poll.classList.remove('on'); }
        requestAnimationFrame(() => { if (S) { S.root.style.setProperty('--fbb', (U.bottom.offsetHeight + 12) + 'px'); layout(); } });
    }
    function fbShow(good, c) {
        const U = S.ui, pr = S.kind === 'practice', R = S.round;
        U.fb.className = 'sw-fb on ' + (good ? 'good' : 'bad');
        U.fb.innerHTML = '<b>' + (good ? (R === 1 ? 'You found it!' : 'Correct!') : R === 1 ? 'Not that word' : 'Not quite') + '</b>' +
            (c.ok ? '<span class="fx">This sentence is correct.</span>' : '<span class="fx">✓ ' + esc(c.fix) + '</span>' + (c.why ? '<small>' + esc(c.why) + '</small>' : '')) +
            (pr ? '<button class="g3-btn pri">Next</button>' : '');
        if (pr) { const b = U.fb.querySelector('button'); b.onclick = () => { G3.sfx.tap(); next(); }; setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) { } }, 50); }
    }
    function fbHide() { if (S && S.ui) S.ui.fb.className = 'sw-fb'; }
    /* round title card slamming in on a spring */
    function slam(small, big, sub) {
        const e = el('div', 'sw-slam', '<div><small>' + esc(small) + '</small><b>' + esc(big) + '</b><span>' + esc(sub) + '</span></div>'); S.root.appendChild(e);
        const card = e.firstChild;
        if (G3.REDUCED) card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' });
        else {
            const sp = G3.spring(0, { k: 380, c: 17 }).to(1), keys = []; for (let i = 0; i <= 54; i++) { const v = sp.x; keys.push({ transform: 'scale(' + (2.3 - 1.3 * v).toFixed(4) + ') rotate(' + ((1 - v) * -9).toFixed(3) + 'deg)', opacity: Math.min(1, v * 4) }); sp.step(1 / 60); }
            card.animate(keys, { duration: 900, fill: 'forwards', easing: 'linear' });
            setTimeout(() => { if (S) { G3.sfx.thud(); G.st.shake(.12); G3.buzz(18); } }, 110);
        }
        setTimeout(() => { if (!e.isConnected) return; card.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: G3.REDUCED ? 'scale(1)' : 'translateY(-40px) scale(.92)', opacity: 0 }], { duration: 240, fill: 'forwards', easing: 'cubic-bezier(.4,0,1,1)' }); setTimeout(() => e.remove(), 260); }, 1900);
    }

    /* ===================================================================
       INPUT
       =================================================================== */
    function canJudge() { return S && S.mode === 'play' && !S.paused && !S.busy && S.cur && S.round !== 1 && S.card && (S.card.st === 'idle' || S.card.st === 'enter' || S.card.st === 'drag'); }
    function onDown(e) {
        if (!S) return; G3.sfx.unlock();
        if (S.mode !== 'play' || S.paused) return;
        if (S.round === 1) { tapAt(e.clientX, e.clientY); return; }
        if (!canJudge() || S.drag) return;
        const hit = G.st.pick(e.clientX, e.clientY, [S.card.body, S.card.fm], false), b = G.st.canvas.getBoundingClientRect();
        /* touch anywhere around the card works, so a thumb does not need to hit the card exactly */
        if (!hit && (e.clientY - b.top < G.topH - 10 || e.clientY - b.top > G.st.h - G.botH + 6)) return;
        S.drag = { id: e.pointerId, x0: e.clientX, dx: 0, v: 0, lx: e.clientX, lt: performance.now(), th: Math.min(130, G.st.w * .22) };
        S.card.st = 'drag'; try { G.st.canvas.setPointerCapture(e.pointerId); } catch (er) { }
    }
    function onMove(e) {
        const dr = S && S.drag; if (!dr || e.pointerId !== dr.id) return;
        const n = performance.now(), dtm = Math.max(1, n - dr.lt); dr.dx = e.clientX - dr.x0; const iv = (e.clientX - dr.lx) / dtm * 1000; dr.v += (iv - dr.v) * .45; dr.lx = e.clientX; dr.lt = n;
        if (Math.abs(dr.dx) > dr.th && !dr.ticked) { dr.ticked = 1; G3.sfx.tick(); G3.buzz(8); } else if (Math.abs(dr.dx) < dr.th * .8) dr.ticked = 0;
    }
    function onUp(e) {
        const dr = S && S.drag; if (!dr || e.pointerId !== dr.id) return; S.drag = null;
        const k = S.card; if (!k || k.st !== 'drag') return;
        if (performance.now() - dr.lt > 90) dr.v *= .3;   /* finger stopped before lifting */
        const fling = Math.abs(dr.v) > 900 && Math.sign(dr.v) === Math.sign(dr.dx) && Math.abs(dr.dx) > 24;
        if ((Math.abs(dr.dx) > dr.th || fling) && canJudgeDrag()) {
            const dir = dr.dx > 0 ? 1 : -1; flyCard(k, dir, Math.abs(dr.v) * G.wpp); judge(dir > 0);
        } else { k.st = 'idle'; k.x.to(0); k.x.v = dr.v * G.wpp * .3; k.rz.to(0); k.ry.to(0); k.y.to(0); k.sc.to(1); }
    }
    function canJudgeDrag() { return S.mode === 'play' && !S.paused && !S.busy && S.cur && S.round !== 1; }
    function answerBtn(real) {
        if (!canJudge()) return; const k = S.card, b = real ? S.ui.yes : S.ui.no;
        b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 120);
        k.amt = 1; k.side = real ? 1 : -1; flyCard(k, real ? 1 : -1, 11); judge(real);
    }
    function tapAt(cx, cy) {
        if (!S.card || S.busy || !S.cur || S.card.st === 'fly') return;
        const hit = G.st.pick(cx, cy, [S.card.fm], false); if (!hit || !hit.uv || !S.card.words) return;
        const k = S.card, px = hit.uv.x * k.face.c.width, py = (1 - hit.uv.y) * k.face.c.height, pad = k.face.c.height * .02;
        let best = null, bd = 1e9;
        k.words.forEach((o) => { const dx = Math.max(o.x - pad - px, 0, px - o.x - o.w - pad), dy = Math.max(o.y - pad - py, 0, py - o.y - o.h - pad), dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = o; } });
        if (best && bd < Math.pow(k.face.c.height * .05, 2)) tap(best.i);
    }
    function onKey(e) {
        if (!S) return;
        if (e.key === 'Escape') { if (S.mode === 'play') { e.preventDefault(); S.paused ? resume() : doPause(); } return; }
        if (S.mode !== 'play' || S.paused) return;
        if (S.waitNext && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); return; }
        if (S.round !== 1) {
            if (e.key === 'ArrowRight' || e.key === 'r' || e.key === 'R') { e.preventDefault(); answerBtn(true); }
            else if (e.key === 'ArrowLeft' || e.key === 'w' || e.key === 'W') { e.preventDefault(); answerBtn(false); }
        }
    }

    /* ===================================================================
       GAME FLOW (rules from the old game)
       =================================================================== */
    function startEp(eps) {
        clearLater(); fbHide(); closeOverlays();
        Object.assign(S, { mode: 'intro', eps, round: -1, qi: 0, score: 0, streak: 0, best: 0, n: 0, ok: 0, strikes: 0, review: [], gems: 0, aud: 1, hint: 1, time: 30, timeMax: 30, busy: false, cur: null, waitNext: false, usedHint: false, paused: false });
        G.cards.forEach((k) => { if (k.st !== 'none') flyCard(k, 1, 8); });
        S.ui.menu.classList.remove('on'); playUI(true); hud(); nextRound();
    }
    function nextRound() {
        S.round++; S.qi = 0; S.cur = null; if (S.round > 2) { over(true); return; }
        S.mode = 'intro'; const R = ROUNDS[S.round]; hud(); fbHide(); G3.sfx.coin(); S.cheer = 1.2; applause(.6);
        S.wallTxt = { top: 'ROUND ' + (S.round + 1) + ' OF 3', big: R.n.toUpperCase(), sub: S.round === 2 ? '30 SECONDS' : '', live: 1 };
        slam('Round ' + (S.round + 1) + ' of 3', R.n, R.d);
        if (S.round === 2) { S.time = 30; S.timeMax = 30; ringSet(1); S.ui.sec.textContent = '30'; }
        later(2300, () => { if (S.mode !== 'intro') return; S.mode = 'play'; hud(); if (S.round === 2) S.wallTxt = { top: 'LIGHTNING ROUND', big: '30', huge: 1, live: 1 }; else S.wallTxt = { top: ROUNDS[S.round].n.toUpperCase(), big: '', live: 1 }; nextQ(); });
    }
    function nextQ() {
        S.busy = false; S.waitNext = false; const list = S.eps[S.round];
        if (S.card && S.card.st !== 'fly') { if (S.round === 1) dropCard(S.card); else flyCard(S.card, Math.random() < .5 ? -1 : 1, 7); }
        if (S.round < 2 && S.qi >= list.length) { nextRound(); return; }
        if (S.round === 2 && (S.qi >= list.length || S.time <= 0)) { nextRound(); return; }
        S.cur = list[S.qi++]; hud();
        dealCard(S.cur, S.qi, list.length);
        if (S.round === 1) { S.card.wst = {}; drawFace(S.card); }
    }
    function judge(sayReal) {
        if (S.mode !== 'play' || S.busy || !S.cur || S.round === 1) return; const c = S.cur, good = sayReal === c.ok; S.busy = true; S.n++;
        press(sayReal);
        if (good) right(c, S.round === 2 ? 80 : 100); else wrongA(c);
        S.review.push({ c, good }); after(good, c);
    }
    function tap(i) {
        if (S.mode !== 'play' || S.busy || !S.cur || S.round !== 1) return; const c = S.cur, sp = c.span, k = S.card; S.busy = true; S.n++;
        const good = sp && i >= sp.a && i <= sp.b;
        k.wst = {}; if (sp) for (let j = sp.a; j <= sp.b; j++) k.wst[j] = 1; k.wst[i] = good ? 2 : 3; k.dim = null; k.st = 'hold'; drawFace(k);
        k.sc.v = good ? 1.6 : 0; if (!good) { k.rz.v = 2.4; } k.amt = 1; k.side = good ? 1 : -1;
        if (good) right(c, S.usedHint ? 150 : 250); else wrongA(c);
        S.usedHint = false; S.review.push({ c, good }); after(good, c);
    }
    function right(c, base) {
        const before = mult();
        S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); const m = mult(), pts = base * m; S.score += pts; S.gems = (S.gems || 0) + 1; SD().gems++;
        G3.sfx.ok(); ding(); applause(S.round === 2 ? .6 : 1); S.cheer = 1.1; G3.buzz(14);
        S.flashA = 1; S.flashGood = true;
        const at = G.anchor.position; G3.fx.confetti(G.st, { x: at.x, y: at.y + .4, z: at.z - .6 }, { n: S.round === 2 ? 60 : 110, speed: 3.2, up: .8 });
        const sp = G.st.toScreen(G.tmpV.copy(at).add(G.tmpV2.set(0, (G.dims ? G.dims.CH : 2) * .45, 0).applyQuaternion(G.anchor.quaternion)));
        G3.ui.float(S.root, sp.x, Math.max(G.topH + 10, sp.y), '+' + pts + (m > 1 ? ' ×' + m : ''), '#ffd24a');
        if (m > before) { G3.ui.toast(S.root, '🔥 Streak ×' + m + '!', 1300); G3.sfx.coin(); }
        if (S.streak % 5 === 0) { G3.fx.confetti(G.st, { x: 0, y: 6.5, z: at.z - 1 }, { n: 140, speed: 5, up: .2 }); G3.sfx.win(); }
    }
    function wrongA() {
        const pr = S.kind !== 'practice' && S.round < 2; S.streak = 0; buzzer(); G3.sfx.bad(); G3.buzz([30, 40, 30]);
        S.flashA = 1; S.flashGood = false; G.st.shake(.22);
        if (pr) { if (useItem(SD(), 'save')) G3.ui.toast(S.root, '🛡️ Second chance used: no strike', 1600); else { S.strikes++; G.strikeLight.intensity = 22; } }
    }
    function after(good, c) {
        hud(); const pr = S.kind === 'practice';
        fbShow(good, c);
        if (S.strikes >= 3) { later(1600, () => over(false)); return; }
        if (pr) { S.waitNext = true; return; }
        later(S.round === 2 ? (good ? 650 : 1600) : c.ok && good ? 1100 : 2400, () => { fbHide(); nextQ(); });
    }
    function next() { if (!S.waitNext) return; S.waitNext = false; fbHide(); if (S.strikes >= 3) return; nextQ(); }
    function press(real) { const b = real ? G.btnY : G.btnN; b.position.y = 1.18; b.material.emissiveIntensity = 3; }
    function audience() {
        if (S.mode !== 'play' || S.busy || !S.cur || S.round === 1 || S.audShown === S.cur) return;
        if (S.aud <= 0) { G3.ui.toast(S.root, 'You already asked the audience in this episode', 1800); return; }
        S.aud--; S.audShown = S.cur; G3.sfx.pop(); applause(.35);
        const k = .62 + Math.random() * .25, real = S.cur.ok ? k : 1 - k, P = S.ui.poll, rw = Math.round((1 - real) * 100), rl = 100 - rw;
        P.innerHTML = '<h4>The audience says</h4><div><span>WRONG</span><i class="pw" style="--v:0"></i><b>' + rw + '%</b></div><div><span>REAL</span><i class="pr" style="--v:0"></i><b>' + rl + '%</b></div>';
        P.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => { P.querySelector('.pw').style.setProperty('--v', rw / 100); P.querySelector('.pr').style.setProperty('--v', rl / 100); }));
        later(3200, () => P.classList.remove('on')); hud();
    }
    function hint() {
        if (S.mode !== 'play' || S.busy || !S.cur || S.round !== 1) return; if (S.hint <= 0) { G3.ui.toast(S.root, 'You already used your hint in this episode', 1800); return; }
        S.hint--; S.usedHint = true; G3.sfx.pop();
        const n = S.cur.s.split(/\s+/).length, sp = S.cur.span, keep = new Set([sp.a]); while (keep.size < Math.min(3, n)) keep.add((Math.random() * n) | 0);
        S.card.dim = keep; drawFace(S.card); hud();
    }
    function skip() {
        if (S.mode !== 'play' || S.busy || !S.cur) return; if (S.kind === 'daily') { G3.ui.toast(S.root, 'Power-ups are off in the daily show', 1800); return; }
        if (!useItem(SD(), 'skip')) { G3.ui.toast(S.root, 'No skips left. Get more in the shop.', 1800); return; }
        G3.sfx.whoosh(); S.ui.poll.classList.remove('on'); nextQ();
    }
    function addTime() {
        if (S.mode !== 'play' || S.round !== 2) { G3.ui.toast(S.root, '+10 seconds works in the Lightning round', 1800); return; } if (S.kind === 'daily') return;
        if (!useItem(SD(), 'time')) { G3.ui.toast(S.root, 'No time boosts left. Get more in the shop.', 1800); return; }
        S.time += 10; S.timeMax = Math.max(S.timeMax, S.time); G3.sfx.coin(); G3.ui.toast(S.root, '⏱️ +10 seconds', 1000); hud();
    }
    function doPause() {
        if (!S || S.mode !== 'play' && S.mode !== 'intro' || S.paused) return; S.paused = true; if (S.drag) { S.drag = null; if (S.card && S.card.st === 'drag') { S.card.st = 'idle'; S.card.x.to(0); S.card.rz.to(0); S.card.ry.to(0); } }
        const p = el('div', 'sw-pause', '<div class="g3-card" role="dialog" aria-modal="true" aria-label="Paused"><h2>Paused</h2><p>The show waits for you.</p><div class="g3-row"></div></div>'); S.ui.pause = p;
        const row = p.querySelector('.g3-row');
        [['Resume', 'pri', resume], ['Restart episode', 'ghost', () => { resume(); go(S.kind); }], ['Back to menu', 'ghost', () => { resume(); menu(); }]].forEach(([t, c, f]) => { const b = el('button', 'g3-btn ' + c, esc(t)); b.onclick = () => { G3.sfx.tap(); f(); }; row.appendChild(b); });
        S.root.appendChild(p); requestAnimationFrame(() => { p.classList.add('on'); row.firstChild.focus({ preventScroll: true }); });
    }
    function resume() { if (!S || !S.paused) return; S.paused = false; const p = S.ui.pause; S.ui.pause = null; if (p) { p.classList.remove('on'); setTimeout(() => p.remove(), 220); } }
    function closeOverlays() { if (!S || !S.ui) return; S.root.querySelectorAll('.g3-sheet,.sw-shop,.sw-pause,.sw-slam').forEach((e) => e.remove()); S.ui.pause = null; S.paused = false; }

    function go(kind) {
        G3.sfx.tap(); G3.sfx.unlock(); const d = SD(); S.kind = kind;
        if (kind === 'daily') { if (d.daily[dayKey()]) G3.ui.toast(S.root, "You already played today's show. You can play it again for fun.", 2400); startEp(episode(ALL, seeded(daySeed()))); return; }
        startEp(episode(pool()));
    }
    function over(done) {
        if (S.mode === 'over') return; S.mode = 'over'; clearLater(); S.busy = true; fbHide();
        G.cards.forEach((k) => { if (k.st !== 'none') flyCard(k, Math.random() < .5 ? -1 : 1, 7); });
        if (done) G3.sfx.win(); else G3.sfx.lose();
        const d = SD(), acc = S.n ? Math.round(S.ok / S.n * 100) : 0, key = S.kind === 'practice' ? 'show' : S.kind;
        if (done && S.kind !== 'practice') { const b = S.strikes === 0 ? 300 : S.strikes === 1 ? 150 : 50; S.score += b; S.fin = b; } else S.fin = 0;
        const isBest = S.kind !== 'practice' && S.score > (d.best[key] || 0); if (isBest) d.best[key] = S.score; d.games++; d.seen += S.n;
        if (S.kind === 'daily' && !d.daily[dayKey()]) { d.daily[dayKey()] = { score: S.score, acc }; const ks = Object.keys(d.daily); if (ks.length > 40) delete d.daily[ks[0]]; streakDay(d); d.gems += 10; S.gems += 10; }
        if (isBest && S.score > 0) { d.gems += 5; S.gems += 5; }
        points(Math.round(S.score / 30), 'Real or Wrong · ' + S.score + ' XP · ' + acc + '% accuracy'); save();
        const stars = !done ? (acc >= 60 ? 1 : 0) : acc >= 90 ? 3 : acc >= 70 ? 2 : 1, wrong = S.review.filter((r) => !r.good);
        S.wallTxt = { top: done ? "THAT'S THE SHOW!" : 'THREE STRIKES', big: fmt(S.score), huge: 1, col: done ? '#ffffff' : '#ff8a9a', live: 1 };
        if (done) { S.cheer = 3; applause(1.3); later(500, () => applause(1)); const at = G.anchor.position; G3.fx.confetti(G.st, { x: 0, y: 6.8, z: at.z - 1.5 }, { n: 200, speed: 6, up: .2 }); S.flashA = .8; S.flashGood = true; }
        else { S.flashA = 1; S.flashGood = false; }
        playUI(false);
        const again = S.kind === 'daily' ? 'show' : S.kind;
        const res = G3.ui.result(S.root, {
            stars, title: done ? "That's the show!" : 'Three strikes', text: 'Rank: ' + rank(S.score) + (S.fin ? ' · finale bonus +' + S.fin : ''),
            stats: [[S.ok + '/' + S.n, 'Correct'], [acc + '%', 'Accuracy'], ['🔥 ' + S.best, 'Best streak']],
            buttons: [{ t: 'Play again', pri: 1, on: () => go(again) }, { t: 'Menu', ghost: 1, on: () => menu() }]
        });
        const card = res.el.querySelector('.g3-card'), h2 = card.querySelector('h2'), sc = el('div', 'sw-score', fmt(S.score)); card.insertBefore(sc, h2);
        if (isBest) card.insertBefore(el('div', '', '<span class="sw-best">New best</span>'), h2);
        const er = el('div', 'sw-earn', '+' + S.gems + ' 💎 <small>You have ' + d.gems + '</small>'); card.insertBefore(er, card.querySelector('.g3-row'));
        if (wrong.length) { const rv = el('div', 'sw-rev', '<h3>Learn from your mistakes</h3>' + wrong.map((r) => '<div><s>' + esc(r.c.s) + '</s><b>' + (r.c.ok ? 'This sentence is correct.' : '✓ ' + esc(r.c.fix)) + '</b>' + (r.c.why ? '<small>' + esc(r.c.why) + '</small>' : '') + '</div>').join('')); card.insertBefore(rv, card.querySelector('.g3-row')); }
        else if (S.n) card.insertBefore(el('p', '', 'No mistakes. Perfect!'), card.querySelector('.g3-row'));
        const shb = el('button', 'g3-btn ghost', 'Challenge a friend'); shb.onclick = (e) => { e.stopPropagation(); G3.sfx.tap(); share(); }; card.querySelector('.g3-row').appendChild(shb);
        S.res = res;
    }
    function share() {
        const acc = S.n ? Math.round(S.ok / S.n * 100) : 0, text = 'I scored ' + S.score + ' on “Real or Wrong?” on LunaRise 🎬 (' + acc + '% accuracy, best streak ' + S.best + '). Think your English is better? Prove it!';
        try {
            if (navigator.share) { navigator.share({ title: 'LunaRise', text }).catch(() => { }); return; }
            if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => S && G3.ui.toast(S.root, 'Copied. Paste it to a friend!', 1600)).catch(() => { });
        } catch (e) { }
    }

    /* ---------- menu + shop ---------- */
    function menu() {
        clearLater(); closeOverlays(); fbHide();
        S.mode = 'menu'; S.round = -1; S.strikes = 0; S.streak = 0; S.busy = false; S.cur = null;
        G.cards.forEach((k) => { if (k.st !== 'none') flyCard(k, 1, 7); });
        playUI(false); S.wallTxt = { top: 'TONIGHT ON LUNARISE', big: 'ON AIR', sub: 'THE QUIZ SHOW OF ENGLISH MISTAKES', live: 1 };
        const d = SD(), dd = d.daily[dayKey()], best = d.best.show || d.best.blitz || 0;
        const decks = [['mix', '🎲 Mixed']].concat(Object.keys(DECKS).map((k) => [k, DECKS[k].ic + ' ' + DECKS[k].n]));
        S.ui.menu.innerHTML = '<div class="sw-mp"><div class="sw-logo"><small>Tonight on LunaRise</small><h1>Real <i>or</i> Wrong?</h1></div>' +
            '<button class="g3-btn pri sw-play" data-go="show"><b>Play the show</b><small>3 rounds · 3 strikes · best ' + fmt(best) + '</small></button>' +
            '<div class="sw-modes"><button class="g3-opt" data-go="daily"><b>📅 Daily show</b><small>' + (dd ? 'Done · ' + fmt(dd.score) : 'New today') + '</small></button><button class="g3-opt" data-go="practice"><b>🎓 Practice</b><small>No strikes, full notes</small></button></div>' +
            '<div class="sw-decks" role="group" aria-label="Topic">' + decks.map(([k, n]) => '<button class="sw-chip' + (S.deck === k ? ' on' : '') + '" data-deck="' + k + '" aria-pressed="' + (S.deck === k) + '">' + esc(n) + '</button>').join('') + '</div>' +
            '<div class="sw-mrow"><button class="g3-btn ghost sw-shopb">🛒 Shop · <span class="sw-gem">💎 ' + fmt(d.gems) + '</span></button><span class="sw-rank">Rank: <b>' + esc(rank(Math.max(d.best.show || 0, d.best.blitz || 0))) + '</b></span></div></div>';
        S.ui.menu.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
        S.ui.menu.querySelectorAll('[data-deck]').forEach((b) => { b.onclick = () => { G3.sfx.tap(); S.deck = b.dataset.deck; S.ui.menu.querySelectorAll('[data-deck]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); }; });
        S.ui.menu.querySelector('.sw-shopb').onclick = () => { G3.sfx.tap(); shop(0); };
        requestAnimationFrame(() => { if (S) S.ui.menu.classList.add('on'); });
    }
    function shop(tab) {
        S.mode = 'shop'; S.shopTab = tab || 0; let p = S.root.querySelector('.sw-shop');
        if (!p) { p = el('div', 'sw-shop'); S.root.appendChild(p); requestAnimationFrame(() => p.classList.add('on')); }
        const d = SD(), coins = d.gems || 0, today = dayKey(), giftOk = d.gift !== today, T = SHOP[S.shopTab];
        const own = (it) => !it.p || d.own.indexOf(it.id) >= 0, on = (it) => { const e = d.eq[it.slot]; return e ? e === it.id : !it.p; };
        p.innerHTML = '<div class="g3-card" role="dialog" aria-modal="true" aria-label="Show shop"><div class="sw-sh-h"><h2>🛒 Show shop</h2><div class="sw-bal">💎 ' + fmt(coins) + '</div></div>' +
            '<button class="sw-gift ' + (giftOk ? '' : 'off') + '"><i>🎁</i><span><b>' + (giftOk ? 'Free daily gift' : 'Gift collected today') + '</b><small>' + (giftOk ? 'Tap to open: +' + GIFT + ' 💎' : 'Come back tomorrow for a new gift') + '</small></span></button>' +
            '<div class="sw-tabs">' + SHOP.map((t, i) => '<button class="' + (i === S.shopTab ? 'on' : '') + '" data-tab="' + i + '">' + esc(t.n) + '</button>').join('') + '</div><p class="sw-note">' + esc(T.note) + '</p>' +
            '<div class="sw-grid">' + T.items.map((it) => { const have = d.inv[it.id] || 0, o = it.kind === 'look' && own(it), u = it.kind === 'look' && on(it), price = it.p ? '💎 ' + it.p : 'Free'; return '<button class="sw-it' + (u ? ' on' : '') + '" data-it="' + it.id + '"><i style="' + (it.bg ? 'background:' + it.bg : '') + '">' + it.ic + '</i><b>' + esc(it.n) + '</b><small>' + esc(it.d) + '</small><em>' + (it.kind === 'look' ? (u ? '✓ Using' : o ? 'Use' : price) : price) + '</em>' + (it.kind === 'use' ? '<u>×' + have + '</u>' : '') + '</button>'; }).join('') + '</div>' +
            '<p class="sw-note">Earn 💎 for every right answer, 10 for the daily show and 5 for a new best score.</p><button class="g3-btn">Back</button></div>';
        p.querySelector('.sw-gift').onclick = () => { if (d.gift === today) { G3.sfx.tap(); G3.ui.toast(S.root, 'Your next gift is ready tomorrow 🎁'); return; } d.gift = today; d.gems = (d.gems || 0) + GIFT; G3.sfx.win(); G3.ui.toast(S.root, '🎁 +' + GIFT + ' 💎!'); G3.fx.confetti(G.st, { x: 0, y: 4, z: 3 }, { n: 80 }); save(); shop(S.shopTab); };
        p.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { G3.sfx.tap(); shop(+b.dataset.tab); }; });
        p.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => shopAct(b.dataset.it); });
        p.querySelector('.g3-btn').onclick = () => { G3.sfx.tap(); p.classList.remove('on'); setTimeout(() => p.remove(), 220); menu(); };
    }
    function shopAct(id) {
        const d = SD(), it = SHOP.reduce((a, t) => a || t.items.find((x) => x.id === id), null); if (!it) return;
        const coins = d.gems || 0, need = (n) => { G3.sfx.bad(); G3.ui.toast(S.root, 'You need 💎 ' + (n - coins) + ' more'); };
        if (it.kind === 'look') {
            const owned = !it.p || d.own.indexOf(it.id) >= 0;
            if (owned) { if ((d.eq.card || 'classic') === it.id) return; G3.sfx.tap(); }
            else { if (coins < it.p) return need(it.p); d.gems = coins - it.p; d.own.push(it.id); G3.sfx.win(); G3.ui.toast(S.root, '🎉 ' + it.n + ' unlocked!'); }
            d.eq.card = it.id; applyTheme();
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); G3.ui.toast(S.root, 'You can hold up to ' + it.max); return; }
            if (coins < it.p) return need(it.p); d.gems = coins - it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); G3.ui.toast(S.root, it.ic + ' ' + it.n + ' +1', 1200);
        }
        save(); shop(S.shopTab);
    }

    /* ===================================================================
       OPEN / CLOSE
       =================================================================== */
    function onPop() { if (S) close(true); }
    async function open(opts) {
        if (S) return;
        if (!W.G3 || !G3.glOk()) { if (typeof W.kgOpen === 'function') W.kgOpen('swipe'); return; }
        css();
        const root = G3.ui.root('g3-swipe', { label: 'Real or Wrong? quiz show', bg: '#04050b' });
        S = { root, tm: [], deck: 'mix', kind: 'show', mode: 'load', round: -1, strikes: 0, streak: 0, score: 0, camK: 1, flashA: 0, flashGood: true, cheer: 0, wallTxt: {}, prevPause: W.__spPause, hist: false };
        const stopLoad = G3.ui.loading(root);
        try { history.pushState({ g3: 'swipe' }, ''); S.hist = true; } catch (e) { }
        W.addEventListener('popstate', onPop);
        W.__spPause = true;
        try { await G3.load(); } catch (e) { const s = S; close(false); if (s && typeof W.kgOpen === 'function') W.kgOpen('swipe'); return; }
        if (!S || S.root !== root) return;
        try { build3D(); } catch (e) { console.error(e); close(false); if (typeof W.kgOpen === 'function') W.kgOpen('swipe'); return; }
        buildHUD(); stopLoad();
        if (opts && opts.deck && (opts.deck === 'mix' || DECKS[opts.deck])) S.deck = opts.deck;
        menu();
        if (opts && opts.kind && /^(show|daily|practice)$/.test(opts.kind)) go(opts.kind);
    }
    function close(fromPop) {
        if (!S) return; const s = S; S = null;
        W.removeEventListener('popstate', onPop); if (s.onKey) W.removeEventListener('keydown', s.onKey);
        stopVoice();
        try { if (G && G.st) G.st.dispose(); } catch (e) { }
        G = null; cardIx = 0;
        s.root.remove();
        W.__spPause = s.prevPause;
        if (!fromPop && s.hist && history.state && history.state.g3 === 'swipe') { try { history.back(); } catch (e) { } }
        try { if (typeof W.gmRender === 'function') W.gmRender(); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'swipe' } }));
    }

    W.G3G = W.G3G || {};
    W.G3G.swipe = { open, close: () => close(false), root: '#g3-swipe', _s: () => S, _g: () => G, _cards: ALL };
})();
