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
        { n: 'Power-ups', note: 'Use them during an episode (not in the daily show).', items: [
            { id: 'time', kind: 'use', ic: 'clock', n: '+10 seconds', d: 'More time in the Lightning round', p: 20, max: 30 },
            { id: 'skip', kind: 'use', ic: 'skip', n: 'Skip', d: 'Skip a hard question, no penalty', p: 10, max: 30 },
            { id: 'save', kind: 'use', ic: 'shield', n: 'Second chance', d: 'Cancels your next strike', p: 25, max: 30 }] },
        { n: 'Studio', note: 'Change the lights of your studio.', items: Object.keys(THEMES).map((k, i) => ({ id: k, kind: 'look', slot: 'card', ic: 'tv', bg: 'linear-gradient(135deg,' + THEMES[k].wall[1] + ',' + THEMES[k].a + ')', n: THEMES[k].n, d: ['Blue and violet', 'Calm teal', 'Warm and bright', 'Pink neon', 'Purple stars', 'For the finale'][i], p: [0, 80, 100, 120, 150, 250][i] })) }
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

    /* inline SVG icon set (replaces emoji in the interface) */
    const svg = (d, f) => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="' + (f ? 'currentColor' : 'none') + '" stroke="' + (f ? 'none' : 'currentColor') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    const SV = {
        gem: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="vertical-align:-2px"><path fill="#7ee0ff" d="M6 3h12l4 6-10 12L2 9z"/><path fill="#c8f4ff" d="M6 3l3 6h6l3-6z"/><path fill="#3aa8e0" d="M9 9l3 12 3-12z"/></svg>',
        people: svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/>'),
        search: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),
        skip: svg('<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>'),
        clock: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>'),
        shield: svg('<path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
        cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
        cap: svg('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.2V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.8M21 9.5V15"/>'),
        cart: svg('<path d="M3 4h2.5l2.2 11h10.6L21 7.5H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>'),
        trophy: svg('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H3.5v1.5A3.5 3.5 0 007 11M17 6h3.5v1.5A3.5 3.5 0 0117 11M12 14v4M8 21h8M9.5 18h5"/>'),
        gift: svg('<rect x="3.5" y="9" width="17" height="11.5" rx="2"/><path d="M2.5 9h19v-2.5h-19zM12 6.5v14M12 6.5C10.5 3 7 3 7 5s3 1.5 5 1.5c2 0 5 .5 5-1.5s-3.5-2-5 1.5"/>'),
        bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', 1),
        brush: svg('<path d="M14 4l6 6-8.5 8.5a3 3 0 01-4.2 0l-1.8-1.8a3 3 0 010-4.2z"/><path d="M3 21c1.5-.5 2.5-1.6 2.5-3"/>'),
        tv: svg('<rect x="3" y="6" width="18" height="12.5" rx="2.5"/><path d="M8 3l4 3 4-3"/>')
    };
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
    const PAT = { classic: 'rays', ocean: 'waves', paper: 'tiles', neon: 'grid', galaxy: 'stars', gold: 'burst' };
    const DECKC = { gram: '#2f6bff', vocab: '#18c97a', idiom: '#ff8a3d', coll: '#a78bfa', fact: '#16c2c2' };
    const deckCol = (d) => DECKC[d] || '#2f6bff';
    const C_RED = '#ff2a3c', C_GREEN = '#1fe08a', C_GOLD = '#ffd24a';
    const CONE_VS = 'varying vec3 vN;varying vec3 vV;varying vec2 vU;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*mv;}';
    const CONE_FS = 'uniform vec3 uC;uniform float uI;uniform float uT;varying vec3 vN;varying vec3 vV;varying vec2 vU;' +
        'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
        'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}' +
        'void main(){float f=abs(dot(normalize(vN),normalize(vV)));float e=pow(f,2.6);float l=mix(.05,1.,pow(vU.y,1.7));' +
        'float d=n2(vec2(vU.x*16.,vU.y*4.-uT*.3))*.6+n2(vec2(vU.x*38.+uT*.15,vU.y*10.+uT*.2))*.4;' +
        'gl_FragColor=vec4(uC*e*l*uI*(.45+d*.9),1.);}';
    const GLOW_VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    const SDF = 'float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
    const GLOW_FS = 'uniform vec3 uC;uniform float uA;uniform float uS;uniform vec2 uH;uniform vec2 uG;varying vec2 vU;' + SDF +
        'void main(){vec2 p=(vU-.5)*uG;float d=sd(p,uH,.2);float g=exp(-max(d,0.)*3.4)*smoothstep(-.06,.02,d);float s=mix(.12,1.,smoothstep(-uH.x*.9,uH.x*1.1,p.x*uS));gl_FragColor=vec4(uC*g*uA*s,1.);}';
    /* inner edge tint in the stamp colour (normal blending, sits over the face) */
    const EDGE_FS = 'uniform vec3 uC;uniform float uA;uniform vec2 uH;uniform float uR;varying vec2 vU;' + SDF +
        'void main(){vec2 p=(vU-.5)*uH*2.;float d=sd(p,uH,uR);float g=exp(d*26.)*(1.-smoothstep(-.004,.004,d));gl_FragColor=vec4(uC,g*uA*.85);}';
    /* backlit acrylic podium front: gradient, fine lines, a rising scanline */
    const DESK_FS = 'uniform vec3 uA;uniform vec3 uB;uniform float uT;uniform float uF;varying vec2 vU;' +
        'void main(){float y=vU.y;vec3 c=mix(uB*.18,uA*1.05,smoothstep(0.,1.,y));float ln=step(.55,fract(y*46.))*.1;' +
        'float sc=exp(-pow((fract(uT*.22)-y)*10.,2.));float ed=pow(abs(vU.x-.5)*2.,4.);' +
        'c=c*(.7+ln)+uA*sc*.55;c*=1.-ed*.55;c+=uF*mix(uA,vec3(1.),.4);gl_FragColor=vec4(c,1.);}';

    function rrShape(T, w, h, r) {
        const s = new T.Shape(), x = -w / 2, y = -h / 2;
        s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
    }
    function faceGeo(T, w, h, r) {
        const g = new T.ShapeGeometry(rrShape(T, w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
        uv.needsUpdate = true; return g;
    }

    /* merge many small parts into one vertex-coloured mesh (one draw call) */
    function vcGeo(T, parts) {
        const gs = parts.map(([g, pos, rot, scl, col]) => {
            let q = g.index ? g.toNonIndexed() : g.clone(); const keep = { position: 1, normal: 1 };
            Object.keys(q.attributes).forEach((a) => { if (!keep[a]) q.deleteAttribute(a); });
            const m = new T.Matrix4().compose(new T.Vector3().fromArray(pos || [0, 0, 0]), new T.Quaternion().setFromEuler(new T.Euler().fromArray(rot || [0, 0, 0])), new T.Vector3().fromArray(scl || [1, 1, 1]));
            q.applyMatrix4(m); const c = new T.Color(col), n = q.attributes.position.count, ca = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } q.setAttribute('color', new T.BufferAttribute(ca, 3)); return q;
        });
        return T.mergeGeometries(gs);
    }
    /* merge the static meshes of a group that share a material (desks, rig) */
    function mergeByMat(T, g) {
        const by = new Map();
        g.children.slice().forEach((o) => { if (!o.isMesh || o.userData.keep || Array.isArray(o.material)) return; o.updateMatrix(); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); });
        by.forEach((list, mat) => {
            if (list.length < 2) return;
            const gs = list.map((o) => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); Object.keys(q.attributes).forEach((a) => { if (a !== 'position' && a !== 'normal' && a !== 'uv') q.deleteAttribute(a); }); q.applyMatrix4(o.matrix); return q; });
            if (gs.some((q) => !q.attributes.uv)) gs.forEach((q) => { if (q.attributes.uv) q.deleteAttribute('uv'); });
            const m = new T.Mesh(T.mergeGeometries(gs), mat); m.castShadow = list.some((o) => o.castShadow); list.forEach((o) => g.remove(o)); g.add(m);
        });
    }
    /* a stylised cartoon presenter: body, head, eyes and each arm are one mesh each (5 draws) */
    let PMAT = null;
    function person(T, o) {
        const g = new T.Group(), P = { g, o, act: '', at: 0, blink: 2 + Math.random() * 2, press: 0, pside: 1 };
        if (!PMAT || PMAT.T !== T) { PMAT = { T, m: G.low ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .55 }) : new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, sheen: .6, sheenRoughness: .5, sheenColor: new T.Color(0x9aa6ff) }) }; }
        const M = PMAT.m, pants = o.pants || 0x15161e, W0 = 0xf6f6f2, lo = G.low;
        const prof = [[0, 0], [.25, .02], [.29, .2], [.32, .48], [.35, .64], [.3, .76], [.13, .83], [0, .84]].map((p) => new T.Vector2(p[0], p[1]));
        const vs = new T.Shape(); vs.moveTo(-.12, .8); vs.lineTo(.12, .8); vs.lineTo(0, o.tie ? .44 : .56); vs.closePath();
        const bp = [
            [new T.CapsuleGeometry(.1, .62, 3, 8), [-.12, .42, 0], 0, 0, pants], [new T.CapsuleGeometry(.1, .62, 3, 8), [.12, .42, 0], 0, 0, pants],
            [new T.LatheGeometry(prof, lo ? 18 : 26), [0, .92, 0], 0, [1, 1, .74], o.suit],
            [new T.ShapeGeometry(vs), [0, .92, .255], [-.12, 0, 0], 0, o.tie ? W0 : (o.shirt || 0xffffff)],
            [new T.CylinderGeometry(.07, .08, .12, 10), [0, 1.78, 0], 0, 0, o.skin]];
        if (o.tie) {
            [-1, 1].forEach((s) => bp.push([new T.ConeGeometry(.05, .1, 4), [-s * .045, 1.69, .265], [0, 0, s * Math.PI / 2], 0, o.tie]));
            bp.push([new T.SphereGeometry(.024, 8, 6), [0, 1.69, .275], 0, 0, o.tie]);
            [-1, 1].forEach((s) => bp.push([new T.BoxGeometry(.035, .36, .012), [s * .075, 1.54, .262], [-.12, 0, s * .32], 0, 0x2a2d40]));
        }
        const body = new T.Mesh(vcGeo(T, bp), M); body.castShadow = true; g.add(body); P.torso = body;
        const head = new T.Group(); head.position.y = 1.99; g.add(head); P.head = head;
        const hp = [[new T.SphereGeometry(.205, lo ? 20 : 26, lo ? 14 : 18), 0, 0, [1, 1.08, .98], o.skin],
            [new T.SphereGeometry(.045, 8, 6), [-.2, 0, 0], 0, [1, 1, .6], o.skin], [new T.SphereGeometry(.045, 8, 6), [.2, 0, 0], 0, [1, 1, .6], o.skin],
            [new T.SphereGeometry(.215, lo ? 18 : 24, 10, 0, Math.PI * 2, 0, Math.PI * .5), [0, .03, -.02], [-.32, 0, 0], 0, o.hair],
            [new T.SphereGeometry(.09, 12, 8), [o.quiff || .05, .19, .1], 0, [1.5, .7, 1], o.hair],
            [new T.SphereGeometry(.03, 8, 6), [0, -.01, .205], 0, 0, o.skin],
            [new T.TorusGeometry(.055, .013, 5, 14, Math.PI), [0, -.06, .178], [0, 0, Math.PI], 0, 0x5a1820]];
        [-1, 1].forEach((s) => hp.push([new T.BoxGeometry(.075, .018, .02), [s * .078, .105, .185], [0, 0, -s * .12], 0, o.hair]));
        const hm = new T.Mesh(vcGeo(T, hp), M); hm.castShadow = true; head.add(hm);
        const ep = []; [-1, 1].forEach((s) => { ep.push([new T.SphereGeometry(.048, 12, 9), [s * .075, 0, .168], 0, [1, 1, .55], W0], [new T.SphereGeometry(.024, 10, 8), [s * .075, 0, .19], 0, 0, 0x0c0c12], [new T.SphereGeometry(.007, 5, 4), [s * .075 + .008, .01, .205], 0, 0, 0xffffff]); });
        const eyes = new T.Mesh(vcGeo(T, ep), M); eyes.position.y = .035; head.add(eyes); P.eyes = [eyes];
        P.arms = [-1, 1].map((s, i) => {
            const a = new T.Group(); a.position.set(s * .33, 1.62, 0); g.add(a);
            const ap = [[new T.CapsuleGeometry(.075, .42, 3, 8), [0, -.27, 0], 0, 0, o.suit], [new T.CylinderGeometry(.07, .07, .04, 10), [0, -.52, 0], 0, 0, W0], [new T.SphereGeometry(.075, 10, 8), [0, -.6, 0], 0, [1, 1.1, .8], o.skin]];
            if (o.cue && i === 0) ap.push([new T.BoxGeometry(.13, .18, .012), [0, -.62, .07], [.6, 0, 0], 0, 0x3c7bff]);
            a.add(new T.Mesh(vcGeo(T, ap), M)); return a;
        });
        P.rest = o.rest; P.arms.forEach((a, i) => { a.rotation.set(o.rest[0], 0, (i ? -1 : 1) * o.rest[1]); });
        return P;
    }
    function animPerson(P, t, dt, look) {
        const R = G3.REDUCED ? 0 : 1, k = Math.min(1, dt * 12);
        P.torso.scale.y = 1 + Math.sin(t * 2.1 + P.o.ph) * .006 * R;
        let ax = [P.rest[0], P.rest[0]], az = [P.rest[1], -P.rest[1]], hop = 0, hy = look * .55 + Math.sin(t * .6 + P.o.ph) * .07 * R, hz = Math.sin(t * .5 + P.o.ph) * .035 * R;
        if (P.act) {
            P.at += dt; const a = P.at;
            if (P.act === 'yay') { ax = [-2.9, -2.9]; az = [-.45, .45]; hop = Math.sin(Math.PI * Math.min(1, a / .45)) * .13; if (a > .9) { ax = [P.rest[0], P.rest[0]]; az = [P.rest[1], -P.rest[1]]; } if (a > 1.2) P.act = ''; }
            else if (P.act === 'doh') { ax = [P.rest[0], -2.35]; az = [P.rest[1], -.95]; hy += Math.sin(a * 20) * .22 * Math.max(0, 1 - a / 1.1); if (a > 1.3) P.act = ''; }
        }
        if (P.press > 0) { P.press -= dt; const i = P.pside > 0 ? 1 : 0; ax[i] = P.o.hit; }
        P.arms.forEach((A, i) => { A.rotation.x += (ax[i] - A.rotation.x) * k; A.rotation.z += (az[i] - A.rotation.z) * k; });
        P.g.position.y = hop * R;
        P.head.rotation.y += (hy - P.head.rotation.y) * k; P.head.rotation.z = hz;
        P.blink -= dt; const bl = P.blink < 0 ? .12 : 1; if (P.blink < -.12) P.blink = 2.5 + Math.random() * 3; P.eyes.forEach((e) => { e.scale.y = bl; });
    }

    function build3D() {
        const T = W.THREE, th = TH();
        const st = G3.stage(S.root, { bg: 0x05060f, fov: 46, far: 120, post: true, bloom: { strength: .45, radius: .45, threshold: 1.05, mid: true }, vignette: { offset: 1.0, darkness: 1.15 }, exposure: 1.05, envIntensity: .5 });
        const sc = st.scene, low = st.tier === 'low', high = st.tier === 'high'; PMAT = null;
        G = { st, T, low, high, spots: [], strikes: [], cards: [], halos: [], tmpV: new T.Vector3(), tmpV2: new T.Vector3(), tmpV3: new T.Vector3(), tmpQ: new T.Quaternion(), tmpC: new T.Color(), tmpM: new T.Matrix4(), tmpM2: new T.Matrix4(), green: new T.Color(C_GREEN), red: new T.Color(C_RED), redX: new T.Color('#FF3B4E'), gold: new T.Color(C_GOLD), white: new T.Color('#ffffff') };
        sc.fog = new T.Fog(0x0a0c22, 18, 50);
        G3.H.sky(st, 0x1a1040, 0x05060f, { r: 80, pow: .9 });
        const L = G3.H.studio(st, { hemi: .26, sky: 0x9fb0ff, ground: 0x0a0a14, keyI: 1.5, rim: th.a, rimI: 1.5, shadowSize: 7 });
        L.key.position.set(2.5, 8, 9); G.L = L;
        const front = new T.DirectionalLight(0xffffff, .5); front.position.set(0, 3, 12); sc.add(front);
        /* soft key for the card from high on the left: its highlight falls outside the card, never on the text */
        G.cardKey = new T.DirectionalLight(0xfff3e4, 1.7); sc.add(G.cardKey); sc.add(G.cardKey.target);
        /* warm rim from the stage onto the crowd */
        const crowdRim = new T.DirectionalLight(0xffb27a, 1.1); crowdRim.position.set(0, 5, -4); crowdRim.target.position.set(0, 0, 7); sc.add(crowdRim, crowdRim.target);
        /* red strobe for wrong answers */
        G.strobe = new T.DirectionalLight(0xff2a3c, 0); G.strobe.position.set(0, 6, 8); sc.add(G.strobe);

        /* --- glossy LED stage floor + mirror world below it (cheap real reflection) --- */
        G.mirror = new T.Group(); G.mirror.scale.y = -1; if (high) sc.add(G.mirror);
        const ring = canvasTex(T, low ? 512 : 1024, low ? 512 : 1024); G.ringTex = ring; drawRings(ring);
        G.floorMat = new T.MeshPhysicalMaterial({ color: 0x07080d, roughness: .14, metalness: .15, clearcoat: .5, clearcoatRoughness: .08, transparent: true, opacity: .8, emissive: new T.Color(th.a), emissiveMap: ring.t, emissiveIntensity: .75, envMapIntensity: .03 });
        const floor = new T.Mesh(new T.CircleGeometry(17, 96), G.floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1); floor.receiveShadow = true; floor.renderOrder = 2; sc.add(floor); G.floor = floor;
        { const under = new T.Mesh(new T.CircleGeometry(30, 32), new T.MeshBasicMaterial({ color: 0x020205 })); under.rotation.x = -Math.PI / 2; under.position.y = -9; sc.add(under); }

        /* --- curved LED video wall --- */
        const ww = low ? 768 : 1280, wh = Math.round(ww * 7.4 / 19);
        const wall = canvasTex(T, ww, wh); wall.t.wrapS = T.RepeatWrapping; wall.t.repeat.x = -1; wall.t.offset.x = 1; G.wall = wall; G.wallT = 0;
        G.wallMask = ledMask(ww, wh);
        const wmat = new T.MeshBasicMaterial({ map: wall.t, side: T.BackSide, fog: false }); wmat.color.setScalar(1.25);
        const wgeo = new T.CylinderGeometry(15, 15, 7.4, 64, 1, true, Math.PI - .64, 1.28);
        const wallM = new T.Mesh(wgeo, wmat); wallM.position.set(0, 3.7, 9.6); sc.add(wallM);
        const wallR = wallM.clone(); G.mirror.add(wallR);
        const metal = new T.MeshStandardMaterial({ color: 0x2a2e3a, metalness: .85, roughness: .32 }); G.metal = metal;
        const bez = new T.TorusGeometry(15.05, .09, 8, 64, 1.28);
        { const bg = new T.Group(); [0, 7.4].forEach((y) => { const b = new T.Mesh(bez, metal); b.rotation.x = Math.PI / 2; b.rotation.z = -Math.PI / 2 - .64; b.position.set(0, y, 9.6); bg.add(b); }); mergeByMat(T, bg); sc.add(bg); }
        /* purple haze above the rig and a low glow behind the set, so the ceiling is not a void */
        const poolTex = radialTex(T, 256); G.poolTex = poolTex;
        G.haze = new T.Mesh(new T.PlaneGeometry(36, 12), new T.MeshBasicMaterial({ map: poolTex, color: new T.Color(th.b), transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        G.haze.position.set(0, 8.6, -4.6); G.haze.renderOrder = 1; sc.add(G.haze);
        G.haze2 = new T.Mesh(new T.PlaneGeometry(30, 4.5), new T.MeshBasicMaterial({ map: poolTex, color: new T.Color(th.a), transparent: true, opacity: .16, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        G.haze2.position.set(0, 1.6, -3.6); G.haze2.renderOrder = 1; if (!low) sc.add(G.haze2);

        /* --- lighting rig: truss + moving heads with volumetric-looking cones --- */
        const rig = new T.Group(); sc.add(rig); G.rig = rig;
        const trussG = new T.CylinderGeometry(.07, .07, 14, 10); trussG.rotateZ(Math.PI / 2);
        const truss = new T.Group(); rig.add(truss);
        [-1.6, 1.4].forEach((z) => { [7.5, 7.9].forEach((y) => { const m = new T.Mesh(trussG, metal); m.position.set(0, y, z); truss.add(m); }); });
        const strut = new T.CylinderGeometry(.03, .03, .4, 6);
        for (let x = -6.5; x <= 6.5; x += .8) [-1.6, 1.4].forEach((z) => { const m = new T.Mesh(strut, metal); m.position.set(x, 7.7, z); m.rotation.z = (x * 1.25 % 2 > 1) ? .7 : -.7; truss.add(m); });
        mergeByMat(T, truss);
        const coneG = new T.ConeGeometry(1.55, 8.6, 40, 1, true); coneG.translate(0, -4.3, 0);
        const headG = new T.CylinderGeometry(.2, .28, .52, 20); const yokeG = new T.TorusGeometry(.34, .04, 6, 20, Math.PI);
        const lensG = new T.CircleGeometry(.23, 24); lensG.rotateX(Math.PI / 2);
        const headMat = new T.MeshStandardMaterial({ color: 0x15171f, metalness: .7, roughness: .35 });
        const nSpots = low ? 4 : 6;
        for (let i = 0; i < nSpots; i++) {
            const x = (i - (nSpots - 1) / 2) * (12 / nSpots) * 1.05, z = i % 2 ? 1.4 : -1.6;
            const g = new T.Group(); g.position.set(x, 7.25, z); rig.add(g);
            const pv = new T.Group(); g.add(pv);
            const hb = new T.Group(); const yoke = new T.Mesh(yokeG, headMat); yoke.rotation.z = Math.PI; yoke.position.y = .25; hb.add(yoke, new T.Mesh(headG, headMat)); mergeByMat(T, hb); pv.add(hb.children[0]);
            const lensM = new T.MeshBasicMaterial({ color: 0xffffff }); if (high) { const lens = new T.Mesh(lensG, lensM); lens.position.y = -.265; pv.add(lens); }
            const cm = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(i % 2 ? th.b : th.a) }, uI: { value: .5 }, uT: { value: 0 } }, vertexShader: CONE_VS, fragmentShader: CONE_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
            const cone = new T.Mesh(coneG, cm); cone.position.y = -.25; cone.renderOrder = 5; pv.add(cone);
            const pm = new T.MeshBasicMaterial({ map: poolTex, color: new T.Color(i % 2 ? th.b : th.a), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: .6 });
            const pool = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), pm); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 3; if (high) sc.add(pool);
            const halo = new T.Sprite(new T.SpriteMaterial({ map: poolTex, color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: low ? .9 : .5 }));
            halo.scale.setScalar(low ? 1.3 : .8); halo.position.y = -.34; pv.add(halo);
            G.spots.push({ g: pv, cone: cm, pool, poolM: pm, lens: lensM, halo: halo.material, ph: i * 1.37, fan: -x * .035, base: i % 2 ? 'b' : 'a' });
        }

        /* --- dust motes caught in the beams --- */
        const nm = low ? 160 : 620, mp = new Float32Array(nm * 3);
        for (let i = 0; i < nm; i++) { mp[i * 3] = (Math.random() - .5) * 14; mp[i * 3 + 1] = Math.random() * 7.5; mp[i * 3 + 2] = (Math.random() - .5) * 8 - .5; }
        const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3));
        G.motes = new T.Points(mg, new T.PointsMaterial({ size: .045, sizeAttenuation: true, map: poolTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xd0dcff, opacity: .6 })); sc.add(G.motes);

        /* --- show desks: curved acrylic front, metal top, thick LED bands, name plate --- */
        const shellG = new T.CylinderGeometry(.86, .74, 1.1, 48, 1, true, -Math.PI / 2, Math.PI); shellG.translate(0, .55, 0);
        const topG = new T.CylinderGeometry(.96, .96, .09, 48, 1, false, -Math.PI / 2, Math.PI), topBack = new T.BoxGeometry(1.92, .09, .34);
        const baseG = new T.CylinderGeometry(.79, .84, .1, 48, 1, false, -Math.PI / 2, Math.PI), backG = new T.BoxGeometry(1.72, 1.1, .1);
        const bandG = new T.TorusGeometry(1, .03, 8, 48, Math.PI);
        G.deskU = { uA: { value: new T.Color(th.a) }, uB: { value: new T.Color(th.b) }, uT: { value: 0 }, uF: { value: 0 } };
        const deskMat = new T.ShaderMaterial({ uniforms: G.deskU, vertexShader: GLOW_VS, fragmentShader: DESK_FS });
        G.topMat = new T.MeshPhysicalMaterial({ color: 0xb6bed2, metalness: .85, roughness: .35, clearcoat: .4, clearcoatRoughness: .2 });
        const darkM = new T.MeshStandardMaterial({ color: 0x0b0c12, metalness: .5, roughness: .4 });
        G.stripMat = new T.MeshBasicMaterial({ color: new T.Color(th.a) }); G.stripMat.color.multiplyScalar(1.6);
        function desk(label) {
            const g = new T.Group();
            const sh = new T.Mesh(shellG, deskMat); g.add(sh);
            const bk = new T.Mesh(backG, darkM); bk.position.set(0, .55, -.06); g.add(bk);
            const tp = new T.Mesh(topG, G.topMat); tp.position.y = 1.145; tp.castShadow = true; g.add(tp);
            const tb = new T.Mesh(topBack, G.topMat); tb.position.set(0, 1.145, -.17); g.add(tb);
            const bs = new T.Mesh(baseG, darkM); bs.position.y = .05; g.add(bs);
            [[1.1, .865], [.11, .75]].forEach(([y, r]) => { const b = new T.Mesh(bandG, G.stripMat); b.scale.setScalar(r); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); });
            const pl = canvasTex(T, 256, 64); const plate = new T.Mesh(new T.PlaneGeometry(.92, .23), new T.MeshBasicMaterial({ map: pl.t, fog: false })); plate.position.set(0, .7, .835); g.add(plate);
            const fr = new T.Mesh(new T.PlaneGeometry(.98, .29), darkM); fr.position.set(0, .7, .83); g.add(fr);
            g.userData.plate = pl; drawPlate(pl, label, '#ffb23f'); plate.userData.keep = 1; mergeByMat(T, g);
            return g;
        }
        G.host = desk('HOST'); sc.add(G.host);
        G.con = desk('0');
        const btnG = new T.CylinderGeometry(.2, .22, .1, 28);
        G.btnN = new T.Mesh(btnG, new T.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff1a3c, emissiveIntensity: .5, roughness: .22 })); G.btnN.position.set(-.4, 1.24, .25); G.con.add(G.btnN);
        G.btnY = new T.Mesh(btnG, new T.MeshStandardMaterial({ color: 0x18d47b, emissive: 0x10e070, emissiveIntensity: .5, roughness: .22 })); G.btnY.position.set(.4, 1.24, .25); G.con.add(G.btnY);
        if (!low) [G.btnN, G.btnY].forEach((b) => { const h = new T.Sprite(new T.SpriteMaterial({ map: poolTex, color: b.material.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: low ? .7 : .35 })); h.scale.setScalar(.9); h.position.y = .08; b.add(h); b.userData.halo = h.material; });
        sc.add(G.con);
        /* the host (left) and the contestant (right) */
        G.hostP = person(T, { suit: 0x1b2140, sheen: 0x8f9be0, skin: 0xd99a72, hair: 0x2a1a12, tie: th.a, cue: 1, rest: [-.95, .28], hit: -.95, ph: 0, quiff: .06 });
        G.hostP.g.position.set(0, 0, -.5); G.host.add(G.hostP.g);
        G.conP = person(T, { suit: 0x0f6e66, sheen: 0x7fffe0, skin: 0x8a5a3c, hair: 0x120c0a, shirt: 0xffd24a, pants: 0x1d2440, rest: [-1.25, .1], hit: -.9, ph: 1.7, quiff: -.05 });
        G.conP.g.scale.setScalar(.92); G.conP.g.position.set(0, 0, -.36); G.con.add(G.conP.g);
        G.hostLight = new T.SpotLight(0xffd2a6, 16, 10, .42, .7, 1.4); sc.add(G.hostLight, G.hostLight.target);
        G.conLight = new T.SpotLight(0xd8e6ff, 10, 10, .42, .7, 1.4); sc.add(G.conLight, G.conLight.target);
        G3.pbr(T, 'metal_painted', { repeat: [2, 1] }).then((m) => { if (!m || !G || G.st !== st) return; G.topMat.normalMap = m.normalMap || null; G.topMat.roughnessMap = m.roughnessMap || null; G.topMat.needsUpdate = true; }).catch(() => { });

        /* --- strike lamps hanging over the card --- */
        const su = new T.Group(); sc.add(su); G.strikeUnit = su;
        const box = new T.Mesh(new T.RoundedBoxGeometry(2.3, .74, .34, 3, .14), new T.MeshStandardMaterial({ color: 0x0f1118, metalness: .6, roughness: .4 })); su.add(box);
        const domeG = new T.SphereGeometry(.27, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2); domeG.rotateX(Math.PI / 2);
        const xTex = xMarkTex(T);
        for (let i = 0; i < 3; i++) {
            const lg = new T.Group(); lg.position.set((i - 1) * .72, 0, .17); su.add(lg);
            const m = new T.MeshStandardMaterial({ color: 0x2a0b12, emissive: new T.Color(C_RED), emissiveIntensity: 0, roughness: .6, metalness: 0, envMapIntensity: .15 });
            const dm = new T.Mesh(domeG, m); lg.add(dm);
            const xm = new T.Mesh(new T.PlaneGeometry(.3, .3), new T.MeshBasicMaterial({ map: xTex, color: 0x8a8f9c, transparent: true, depthWrite: false, opacity: .5 })); xm.position.z = .28; lg.add(xm);
            const hm = new T.SpriteMaterial({ map: poolTex, color: new T.Color(C_RED), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 });
            const hs = new T.Sprite(hm); hs.scale.setScalar(1.25); hs.position.z = .32; lg.add(hs);
            G.strikes.push({ g: lg, m, x: xm.material, h: hm, v: 0, pop: G3.spring(1, 'bouncy') });
        }
        G.strikeLight = new T.PointLight(0xff2238, 0, 7, 1.6); G.strikeLight.position.set(0, -.2, 1); su.add(G.strikeLight);

        /* --- audience: coloured shirts, varied builds, arms for the wave --- */
        const shirtA = (g, v) => { g = g.index ? g.toNonIndexed() : g; Object.keys(g.attributes).forEach((a) => { if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); }); const n = g.attributes.position.count; g.setAttribute('aShirt', new T.BufferAttribute(new Float32Array(n).fill(v[0]), 1)); const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = v[1]; c[i * 3 + 1] = v[2]; c[i * 3 + 2] = v[3]; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
        const ag = (g, x, y, z, sx, sy, sz) => { g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); return g; };
        const persG = T.mergeGeometries([
            shirtA(ag(new T.CapsuleGeometry(.25, .36, 3, 8), 0, .46, 0, 1.12, 1, .9), [1, 1, 1, 1]),
            shirtA(ag(new T.SphereGeometry(.19, 10, 7), 0, 1.05, 0), [2, 1, 1, 1]),
            shirtA(ag(new T.SphereGeometry(.2, 10, 5, 0, Math.PI * 2, 0, Math.PI * .45), 0, 1.09, -.01), [3, .2, .13, .09]),
            shirtA(ag(new T.SphereGeometry(.026, 5, 4), -.065, 1.08, -.17), [0, .04, .04, .06]), shirtA(ag(new T.SphereGeometry(.026, 5, 4), .065, 1.08, -.17), [0, .04, .04, .06]),
            shirtA(ag(new T.BoxGeometry(.09, .022, .02), 0, .99, -.175), [0, .35, .08, .1])]);
        const armG = shirtA(ag(new T.CapsuleGeometry(.06, .3, 3, 6), 0, -.2, 0), [1, 1, 1, 1]);
        const seats = [];
        const nf = low ? 10 : 15, sp = 10 / nf;
        for (let r = 0; r < 3; r++) for (let k = 0; k < nf; k++) seats.push([-5 + k * sp + (r % 2) * sp * .5 + (Math.random() - .5) * .16, -.8 + r * .26, 5.5 + r * .8]);
        for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 3; r++) for (let k = 0; k < (low ? 3 : 5); k++) seats.push([s * (5.3 + r * .8), -.1 + r * .42, -1.2 + k * .75 + (r % 2) * .35]);
        const audMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .75, metalness: 0, vertexColors: true });
        /* aShirt: 1 = shirt (instance colour), 2 = skin (tone picked per person), 3 = hair, 0 = eyes/mouth */
        audMat.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aShirt;\n' + sh.vertexShader.replace('#include <color_vertex>', 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\nfloat sk = fract(instanceColor.r * 7.13 + instanceColor.b * 3.7);\nvec3 skin = mix(vec3(.93,.66,.5), vec3(.38,.23,.15), sk);\nvec3 hair = mix(vec3(.16,.1,.07), vec3(.55,.36,.2), step(.8, fract(sk * 5.)));\nvColor = aShirt > 2.5 ? hair : aShirt > 1.5 ? skin : aShirt > .5 ? instanceColor.rgb : color;\n#endif'); };
        G.aud = new T.InstancedMesh(persG, audMat, seats.length); G.arms = new T.InstancedMesh(armG, audMat, seats.length * 2);
        const PAL = [[.48, .8, .36], [.02, .78, .42], [.12, .85, .45], [.76, .7, .42], [.58, .8, .4], [.93, .75, .45], [.33, .7, .34]];
        G.seats = seats.map((p, i) => {
            const c = PAL[(Math.random() * PAL.length) | 0], col = new T.Color().setHSL(c[0] + (Math.random() - .5) * .03, c[1], c[2] * (p[2] > 4 ? .85 : 1));
            G.aud.setColorAt(i, col); G.arms.setColorAt(i * 2, col); G.arms.setColorAt(i * 2 + 1, col);
            const v = (Math.random() * 3) | 0;
            return { p, ph: Math.random() * 6.28, s: (p[2] > 4 ? .8 : .95) + Math.random() * .12, sx: [1, 1.14, .9][v], sy: [1, .92, 1.12][v], ry: (Math.random() - .5) * .5 };
        });
        G.aud.instanceColor.needsUpdate = true; G.arms.instanceColor.needsUpdate = true;
        G.m4 = new T.Matrix4(); G.e = new T.Euler(); G.sv = new T.Vector3(); G.audY = 0; sc.add(G.aud, G.arms); placeAudience(0, 0, 0);
        const ph = []; G.seats.forEach((s) => { if (Math.random() < .1) ph.push(s.p[0] + .18, s.p[1] + .82 * s.s, s.p[2] - .28); });
        const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(ph), 3));
        G.phones = new T.Points(pg, new T.PointsMaterial({ size: .09, map: poolTex, color: 0xdfe8ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); if (high) sc.add(G.phones);

        /* --- confetti cannons (own pool: bigger pieces, aimed at the card) --- */
        const NC = low ? 110 : 280;
        G.conf = new T.InstancedMesh(new T.PlaneGeometry(.14, .24), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .45, metalness: .3, color: 0xffffff }), NC);
        G.conf.frustumCulled = false; G.confP = []; G.confQ = new T.Quaternion(); G.confE = new T.Euler(); G.confS = new T.Vector3(1, 1, 1);
        for (let i = 0; i < NC; i++) { G.confP.push({ l: 0 }); G.conf.setColorAt(i, G.white); G.tmpM.makeScale(0, 0, 0); G.conf.setMatrixAt(i, G.tmpM); }
        G.confN = 0; G.conf.visible = false; sc.add(G.conf);

        /* --- the cards (two, so one can fly off while the next deals in) --- */
        G.anchor = new T.Group(); sc.add(G.anchor);
        G.cardLight = new T.PointLight(0xffffff, 0, 9, 1.4); G.anchor.add(G.cardLight);
        G.stampReal = stampTex(T, 'REAL', '#0fb56c'); G.stampWrong = stampTex(T, 'WRONG', C_RED);
        G.backTex = canvasTex(T, 1024, 640);
        G.capMat = new T.MeshPhysicalMaterial({ envMapIntensity: .5, color: 0xf4f2ec, roughness: .5, clearcoat: .35, clearcoatRoughness: .25 });
        G.shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: poolTex, color: 0x000000, transparent: true, opacity: 0, depthWrite: false })); G.xTex = xTex;
        G.shadow.rotation.x = -Math.PI / 2; G.shadow.renderOrder = 3; sc.add(G.shadow);
        for (let i = 0; i < 2; i++) G.cards.push(makeCard(T));
        /* with bloom on, keep the white card below the glow threshold so it never blows out */
        if (st.composer) { G.cardKey.intensity = .95; G.capMat.color.setScalar(.82); G.cards.forEach((k) => { k.fm.material.emissiveIntensity = 0; k.fm.material.color.setScalar(.86); k.fm.material.envMapIntensity = .25; k.gu.uA.value = 0; }); G.glowK = .55; }
        G.layoutCam = new T.PerspectiveCamera(46, 1, .1, 120);
        G.dims = null; G.fovK = 0; G.hitStop = 0;
        st.onResize = () => layout();
        layout();
        applyTheme();
        st.add(frame);
        st.start();
    }
    function drawPlate(P, txt, col) {
        const x = P.x, w = P.c.width, h = P.c.height; x.fillStyle = '#07080c'; x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < w; i += 6) for (let j = 0; j < h; j += 6) x.fillRect(i, j, 4, 4);
        x.font = '900 ' + Math.round(h * .72) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.fillText(txt, w / 2, h * .54); x.shadowBlur = 0;
        P.t.needsUpdate = true;
    }

    function makeCard(T) {
        const root = new T.Group(); root.visible = false; G.anchor.add(root);
        const piv = new T.Group(); root.add(piv);
        const sideMat = new T.MeshPhysicalMaterial({ color: 0x2f6bff, roughness: .35, clearcoat: .6, emissive: 0x2f6bff, emissiveIntensity: .25 });
        const body = new T.Mesh(new T.BufferGeometry(), [G.capMat, sideMat]); body.castShadow = true; piv.add(body);
        const face = canvasTex(T, 1024, 640);
        const faceM = new T.MeshPhysicalMaterial({ envMapIntensity: .45, map: face.t, emissive: 0xffffff, emissiveMap: face.t, emissiveIntensity: .1, roughness: .55, clearcoat: .35, clearcoatRoughness: .25, metalness: 0 });
        const fm = new T.Mesh(new T.BufferGeometry(), faceM); piv.add(fm);
        const bm = new T.Mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ map: G.backTex.t, roughness: .4, clearcoat: .6, metalness: .1 })); bm.rotation.y = Math.PI; piv.add(bm);
        const gu = { uC: { value: new T.Color(C_GREEN) }, uA: { value: 0 }, uS: { value: 1 }, uH: { value: new T.Vector2(1.6, 1) }, uG: { value: new T.Vector2(4, 3) } };
        const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: gu, vertexShader: GLOW_VS, fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        glow.renderOrder = 6; piv.add(glow);
        const eu = { uC: { value: new T.Color(C_GREEN) }, uA: { value: 0 }, uH: { value: new T.Vector2(1.5, 1) }, uR: { value: .2 } };
        const edge = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: eu, vertexShader: GLOW_VS, fragmentShader: EDGE_FS, transparent: true, depthWrite: false, fog: false }));
        edge.renderOrder = 7; piv.add(edge);
        const sr = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: G.stampReal, transparent: true, opacity: 0, depthWrite: false }));
        const sw = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: G.stampWrong, transparent: true, opacity: 0, depthWrite: false }));
        const sx = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: G.xTex, color: new T.Color(C_RED).multiplyScalar(1.2), transparent: true, opacity: 0, depthWrite: false }));
        sr.renderOrder = sw.renderOrder = 8; sx.renderOrder = 9; sx.visible = false; piv.add(sr, sw, sx);
        const ghosts = G.low ? [] : [.25, .12].map((o) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: face.t, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 4; G.anchor.add(m); return m; });
        return {
            root, piv, body, sideMat, face, fm, bm, glow, gu, edge, eu, sr, sw, sx, ghosts, hist: [], st: 'none', c: null, words: null, wst: null, dim: null, ink: 1,
            x: G3.spring(0, 'release'), y: G3.spring(0, 'gentle'), z: G3.spring(0, 'gentle'), rz: G3.spring(0, { k: 260, c: 13 }), ry: G3.spring(0, { k: 150, c: 15 }), rx: G3.spring(0, 'gentle'), sc: G3.spring(1, 'gentle'),
            vx: 0, vy: 0, vz: 0, vr: 0, life: 0, amt: 0, side: 1, shk: 0
        };
    }

    function setCardDims() {
        const T = G.T, port = (G.st.w / Math.max(1, G.availH)) < 1.15;
        const CW = port ? 3 : 3.4, CH = port ? 2.55 : 2.1, key = CW + 'x' + CH;
        if (G.dims && G.dims.key === key) return false;
        const R = CW * .07; G.dims = { CW, CH, CD: .07, R, key };
        const bodyG = new T.ExtrudeGeometry(rrShape(T, CW - .02, CH - .02, R), { depth: .08, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, curveSegments: 10 }); bodyG.translate(0, 0, -.04);
        const fg = faceGeo(T, CW - .16, CH - .16, R - .08), ch = Math.round(1024 * (CH - .16) / (CW - .16));
        G.cards.forEach((k) => {
            k.body.geometry.dispose(); k.body.geometry = bodyG;
            k.fm.geometry.dispose(); k.fm.geometry = fg; k.fm.position.z = .0525;
            k.bm.geometry = fg; k.bm.position.z = -.0525;
            k.ghosts.forEach((g) => { g.geometry = fg; });
            k.face.c.height = ch; k.face.t.dispose(); k.face.t.needsUpdate = true;
            k.glow.scale.set(CW + 1.8, CH + 1.8, 1); k.glow.position.z = -.07; k.gu.uH.value.set(CW / 2, CH / 2); k.gu.uG.value.set(CW + 1.8, CH + 1.8);
            k.edge.scale.set(CW, CH, 1); k.edge.position.z = .055; k.eu.uH.value.set(CW / 2, CH / 2); k.eu.uR.value = R;
            const sw = CW * .38, sy = CH / 2 - .08 - (CH - .16) * .12;
            [k.sr, k.sw].forEach((s, i) => { s.scale.set(sw, sw * 200 / 512, 1); s.position.set(0, sy, .061); s.rotation.z = i ? .21 : -.21; s.userData.b = sw; });
            k.sx.scale.setScalar(CH * .62); k.sx.position.set(0, 0, .066); k.sx.userData.b = CH * .62;
            if (k.c) drawFace(k);
        });
        G.backTex.c.height = ch; drawBack();
        return true;
    }

    /* screen layout: the card always sits in the free space between the HUD rows */
    function layout() {
        if (!G || !S) return;
        const st = G.st, w = st.w, h = st.h, asp = w / h, port = asp < .8; G.port = port;
        const short = h < 500 && asp > 1.2; G.short = short;
        const lamps = !short && S.kind !== 'practice' && S.round < 2 && (S.mode === 'play' || S.mode === 'intro' || S.mode === 'over') ? 58 : 0;
        const top0 = S.ui && S.ui.mid ? (S.ui.mid.getBoundingClientRect().bottom - S.root.getBoundingClientRect().top + 8) : 120, top = top0 + lamps;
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
        G.cardKey.position.copy(G.anchor.position).add(G.tmpV3.set(-6, 7, 9)); G.cardKey.target.position.copy(G.anchor.position);
        /* side desks at the edge of the frame */
        /* phones: podiums move in and shrink so both stand whole inside the frame */
        const hw = 9 * tf * asp, ds = port ? .74 : 1, px = port ? Math.max(1.05, hw - 1.05 * ds) : clamp(hw * .8, 2.4, 4.8);
        G.host.position.set(-px, 0, .9); G.host.rotation.y = port ? .2 : .35; G.con.position.set(px, 0, .9); G.con.rotation.y = port ? -.2 : -.35; G.host.scale.setScalar(ds); G.con.scale.setScalar(ds);
        G.hostLight.position.set(-px + 1.4, 5.2, 4.2); G.hostLight.target.position.set(-px, 1.8, .4);
        G.conLight.position.set(px - 1.4, 5.2, 4.2); G.conLight.target.position.set(px, 1.7, .5);
        /* portrait: lift the rig out of the HUD, keep the crowd below the buttons */
        G.rig.position.y = port ? 2.3 : 0; G.audY = port ? -.5 : 0;
        /* strike lamps fill the reserved zone right above the card */
        const su = G.strikeUnit, zy = top0 + lamps / 2 - 2;
        const v2 = G.tmpV.set(0, 1 - 2 * zy / h, .5).unproject(lc).sub(lc.position).normalize();
        const t2 = 8.2 / v2.dot(fw); su.position.copy(lc.position).addScaledVector(v2, t2); su.quaternion.copy(lc.quaternion);
        const wpp2 = 2 * 8.2 * tf / h; su.scale.setScalar(Math.min(46 * wpp2 / .74, w * .62 * wpp2 / 2.3));
        G.suOk = lamps > 0;
        /* menu: pan the camera so the stage sits to the right of the glass panel */
        const panel = w >= 900 && asp >= 4 / 3 ? 420 + Math.max(48, w * .06) : short ? Math.min(430, w * .52) + 16 : 0;
        const mp = port && S.ui && S.ui.menu && S.ui.menu.querySelector('.sw-mp'); G.menuTy = mp && mp.offsetHeight ? clamp(-.6 - 16 * (mp.offsetHeight / h - .45), -3.2, 1.2) : -.6;
        G.menuPan = -panel / 2.9 * (2 * 14.2 * Math.tan(46 * Math.PI / 360) / h);
    }

    function placeAudience(t, cheer, slump) {
        const m4 = G.m4, e = G.e, q = G.tmpQ, s = G.sv, p = G.tmpV2, A = G.tmpM, B = G.tmpM2, R = G3.REDUCED ? 0 : 1;
        for (let i = 0; i < G.seats.length; i++) {
            const k = G.seats[i], c = Math.min(1, cheer), j = cheer > 0 ? Math.abs(Math.sin(t * 11 + k.ph * 3)) * .14 * c : Math.sin(t * .8 + k.ph) * .012 * R;
            p.set(k.p[0], k.p[1] + j - slump * .05 + G.audY, k.p[2]); e.set((cheer > 0 ? Math.sin(t * 9 + k.ph) * .06 : 0) + slump * .18, k.ry + Math.sin(t * .3 + k.ph) * .1 * R, 0); q.setFromEuler(e); s.set(k.s * k.sx, k.s * k.sy, k.s * k.sx); m4.compose(p, q, s); G.aud.setMatrixAt(i, m4);
            /* staggered wave: hands go up from left to right */
            const wv = cheer > 0 ? clamp(Math.sin(t * 7 - k.p[0] * .55 + k.ph * .3) * .5 + .5, 0, 1) * c : 0;
            for (let a = 0; a < 2; a++) {
                const sd = a ? 1 : -1, ang = sd * (.12 + wv * 2.7 - slump * .05);
                A.makeRotationZ(ang); A.setPosition(sd * .26, .78, 0); B.multiplyMatrices(m4, A); G.arms.setMatrixAt(i * 2 + a, B);
            }
        }
        G.aud.instanceMatrix.needsUpdate = true; G.arms.instanceMatrix.needsUpdate = true;
    }

    /* ---------- confetti cannons ---------- */
    function confetti(at, n, mode) {
        const T = G.T, P = G.confP, cols = [TH().a, TH().b, C_GOLD, '#ffffff', C_GREEN, '#ff5fa2'];
        if (G3.REDUCED) return; n = G.low ? Math.round(n * .45) : n;
        for (let s = 0; s < n; s++) {
            const i = G.confN = (G.confN + 1) % P.length, o = P[i];
            let ox = at.x, oy = at.y, oz = at.z, vx, vy, vz;
            if (mode === 'cannon') {
                const side = s % 2 ? 1 : -1; ox = side * 6.4; oy = .5; oz = at.z - .4;
                const dx = at.x - ox, dy = at.y + 1.2 - oy, dz = at.z - oz, l = Math.hypot(dx, dy, dz), sp = 9 + Math.random() * 3.5;
                vx = dx / l * sp + (Math.random() - .5) * 2; vy = dy / l * sp + Math.random() * 3; vz = dz / l * sp + (Math.random() - .5) * 2;
            } else if (mode === 'rain') { ox = (Math.random() - .5) * 12; oy = 7.5 + Math.random(); oz = at.z - 1 - Math.random() * 3; vx = (Math.random() - .5) * 1.5; vy = -Math.random(); vz = (Math.random() - .5); }
            else { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), sp = 3 + Math.random() * 3.5; vx = r * Math.cos(a) * sp; vy = Math.abs(u) * sp + 2; vz = r * Math.sin(a) * sp * .6; }
            Object.assign(o, { l: 3 + Math.random() * 1.2, x: ox, y: oy, z: oz, vx, vy, vz, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: (Math.random() - .5) * 14, wy: (Math.random() - .5) * 10, wz: (Math.random() - .5) * 12, ph: Math.random() * 6 });
            G.conf.setColorAt(i, G.tmpC.set(cols[(Math.random() * cols.length) | 0]));
        }
        G.conf.instanceColor.needsUpdate = true; G.confLive = 4.5; G.conf.visible = true;
    }
    function stepConfetti(dt) {
        if (!(G.confLive > 0)) { G.conf.visible = false; return; } G.confLive -= dt;
        const P = G.confP, M = G.tmpM, Q = G.confQ, E = G.confE, Sc = G.confS, V = G.tmpV3, dr = Math.pow(.25, dt);
        for (let i = 0; i < P.length; i++) {
            const o = P[i];
            if (o.l <= 0) { if (o.z !== undefined) { M.makeScale(0, 0, 0); G.conf.setMatrixAt(i, M); o.z = undefined; } continue; }
            o.l -= dt; o.vy -= 7 * dt; o.vx *= dr; o.vy *= Math.pow(.55, dt); o.vz *= dr; if (o.vy < -2.2) o.vy = -2.2;
            o.x += (o.vx + Math.sin(o.l * 7 + o.ph) * .6) * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
            const sc = o.l < .5 ? o.l / .5 : 1; E.set(o.rx, o.ry, o.rz); Q.setFromEuler(E); Sc.setScalar(o.y < 0 ? 0 : sc); M.compose(V.set(o.x, o.y, o.z), Q, Sc); G.conf.setMatrixAt(i, M);
        }
        G.conf.instanceMatrix.needsUpdate = true;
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
    /* rubber-stamp look: double border, heavy word, ink speckle knocked out */
    function stampTex(T, word, col) {
        const c = D.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d');
        x.strokeStyle = col; x.lineWidth = 13; rr(x, 12, 12, 488, 176, 28); x.stroke(); x.lineWidth = 4; rr(x, 32, 32, 448, 136, 16); x.stroke();
        x.fillStyle = col; x.font = '950 112px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word, 256, 106, 410);
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 520; i++) { x.globalAlpha = .25 + Math.random() * .6; const r = Math.random() * 2.6 + .4; x.beginPath(); x.arc(Math.random() * 512, Math.random() * 200, r, 0, 7); x.fill(); }
        for (let i = 0; i < 9; i++) { x.globalAlpha = .18; x.fillRect(Math.random() * 512, 0, 2 + Math.random() * 4, 200); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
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
        const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b0d1c'); g.addColorStop(.6, th.wall[1]); g.addColorStop(1, th.b); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.globalAlpha = .08; x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = -h; i < w; i += 46) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); } x.globalAlpha = 1;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '950 ' + Math.round(h * .2) + 'px ' + FONT; x.fillStyle = C_GREEN; x.fillText('REAL', w / 2, h * .36);
        x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '800 italic ' + Math.round(h * .1) + 'px ' + FONT; x.fillText('or', w / 2, h * .53); x.font = '950 ' + Math.round(h * .2) + 'px ' + FONT; x.fillStyle = '#ff4a5c'; x.fillText('WRONG?', w / 2, h * .7);
        B.t.needsUpdate = true;
    }
    /* paper grain, drawn once */
    let GRAIN = null;
    function grain() {
        if (GRAIN) return GRAIN; const c = D.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = x.createImageData(256, 256);
        for (let i = 0; i < im.data.length; i += 4) { const v = 120 + Math.random() * 135; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
        x.putImageData(im, 0, 0); GRAIN = c; return c;
    }
    function fixIns(c) {
        if (!c.fix || !c.span) return ''; const a = c.s.split(/\s+/), b = c.fix.split(/\s+/); let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
        let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
        const s = b.slice(p, b.length - q).join(' '); return s.length > 24 || /[()]/.test(s) ? '' : s;
    }

    /* the sentence card face */
    function drawFace(k) {
        const c = k.c, x = k.face.x, w = k.face.c.width, h = k.face.c.height, th = TH(), R = S.round, chips = R === 1;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.globalAlpha = 1;
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fbfaf6'); g.addColorStop(1, '#eeece6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.globalAlpha = .07; x.globalCompositeOperation = 'multiply'; const gp = x.createPattern(grain(), 'repeat'); x.fillStyle = gp; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        const dc = deckCol(c.d);
        x.strokeStyle = hexA(dc, .3); x.lineWidth = 4; rr(x, 16, 16, w - 32, h - 32, 46); x.stroke();
        const pad = w * .065, top = h * .24, foot = h * .17;
        /* top band: kept clear for the stamp (only a quiet rule) */
        x.fillStyle = hexA(dc, .5); x.beginPath(); x.arc(w / 2, h * .1, 6, 0, 7); x.fill();
        x.strokeStyle = 'rgba(20,22,28,.1)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * .3, h * .1); x.lineTo(w / 2 - 22, h * .1); x.moveTo(w / 2 + 22, h * .1); x.lineTo(w * .7, h * .1); x.stroke();
        /* sentence */
        const words = c.s.split(/\s+/), boxW = w - pad * 2, boxH = h - top - foot;
        const ans = chips && k.wst && Object.keys(k.wst).some((j) => k.wst[j] >= 2), ins = ans ? fixIns(c) : '', rs = ins ? 1.35 : 0;
        let fs = Math.round(h * (chips ? .1 : .125)), lines;
        for (; fs > 26; fs -= 2) {
            x.font = '800 ' + fs + 'px ' + FONT; const sp = chips ? fs * .5 : x.measureText(' ').width, cp = chips ? fs * .3 : 0; lines = [[]]; let lw = 0;
            for (let i = 0; i < words.length; i++) { const ww = x.measureText(words[i]).width + cp * 2; if (lw && lw + sp + ww > boxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ i, ww }); lw += (lw ? sp : 0) + ww; }
            if ((lines.length * (chips ? 1.75 : 1.24) + rs) * fs <= boxH) break;
        }
        x.font = '800 ' + fs + 'px ' + FONT; x.textBaseline = 'middle'; x.textAlign = 'left';
        const sp = chips ? fs * .5 : x.measureText(' ').width, cp = chips ? fs * .3 : 0, lh = fs * (chips ? 1.75 : 1.24), y0 = top + (boxH - lines.length * lh - rs * fs) / 2 + lh / 2 + (chips ? fs * .1 : 0);
        k.words = []; let spanBox = null;
        lines.forEach((ln, li) => {
            const lw = ln.reduce((a, o, j) => a + o.ww + (j ? sp : 0), 0); let xx = w / 2 - lw / 2; const yy = y0 + li * lh;
            ln.forEach((o) => {
                const s = k.wst ? k.wst[o.i] : 0, dim = k.dim && !k.dim.has(o.i);
                if (chips) {
                    const bh = fs * 1.36, lip = fs * .12; x.globalAlpha = dim ? .28 : 1;
                    /* raised keycap: darker lip under a light top face */
                    x.fillStyle = s === 2 ? '#0e9e5e' : s === 3 ? '#c81c38' : s === 1 ? '#c81c38' : '#c3c8d6'; rr(x, xx, yy - bh / 2 + lip, o.ww, bh, fs * .3); x.fill();
                    const kg = x.createLinearGradient(0, yy - bh / 2, 0, yy + bh / 2); if (s === 2) { kg.addColorStop(0, '#e9fff3'); kg.addColorStop(1, '#c9f6dd'); } else if (s === 3) { kg.addColorStop(0, '#fff0f2'); kg.addColorStop(1, '#ffd3da'); } else if (s === 1) { kg.addColorStop(0, '#fff0f2'); kg.addColorStop(1, '#ffd3da'); } else { kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#eef0f6'); }
                    x.fillStyle = kg; rr(x, xx, yy - bh / 2, o.ww, bh, fs * .3); x.fill();
                    x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(xx + fs * .3, yy - bh / 2 + 2); x.lineTo(xx + o.ww - fs * .3, yy - bh / 2 + 2); x.stroke();
                    x.fillStyle = s === 3 || s === 1 ? '#9c0f2a' : s === 2 ? '#0b6b40' : '#14161c'; x.fillText(words[o.i], xx + cp, yy + fs * .04);
                    if (s === 1 || s === 2) { const e = clamp(k.ink * 1.6, 0, 1); x.strokeStyle = C_RED; x.lineWidth = fs * .11; x.lineCap = 'round'; x.beginPath(); x.moveTo(xx + cp * .5, yy + fs * .04); x.lineTo(xx + cp * .5 + (o.ww - cp) * e, yy + fs * .04 - fs * .08 * e); x.stroke(); }
                    if ((s === 1 || s === 2) && c.span && o.i >= c.span.a && o.i <= c.span.b) { if (!spanBox) spanBox = { x: xx, y: yy - bh / 2, x2: xx + o.ww, y2: yy + bh / 2 + lip, li }; else if (spanBox.li === li) spanBox.x2 = xx + o.ww; }
                    k.words.push({ i: o.i, x: xx, y: yy - bh / 2, w: o.ww, h: bh + lip });
                    x.globalAlpha = 1;
                } else { x.fillStyle = '#14161c'; x.fillText(words[o.i], xx, yy + fs * .04); }
                xx += o.ww + sp;
            });
        });
        /* answer shown: the error is struck through in red and the correction gets its own line below */
        if (chips && spanBox && ins) {
            const e = clamp((k.ink - .25) / .6, 0, 1), fz = Math.round(fs * .78); x.globalAlpha = e; x.font = '900 ' + fz + 'px ' + FONT; x.textAlign = 'center';
            const lbl = '\u2192 ' + ins, tw = Math.min(boxW, x.measureText(lbl).width + fs * .9), ty = y0 + (lines.length - .5) * lh + fs * .72 - (1 - e) * fs * .3;
            x.fillStyle = '#0c9a5c'; rr(x, w / 2 - tw / 2, ty - fs * .52, tw, fs * 1.04, fs * .36); x.fill();
            x.fillStyle = '#ffffff'; x.fillText(lbl, w / 2, ty + fs * .03, boxW - fs * .6); x.globalAlpha = 1; x.textAlign = 'left';
        }
        /* footer: deck chip in the middle, direction hints at the sides */
        x.font = '800 ' + Math.round(h * .05) + 'px ' + FONT; x.textBaseline = 'middle';
        const dk = DECKS[c.d] ? DECKS[c.d].n : '', fy = h - foot * .55;
        x.textAlign = 'center'; const tw = x.measureText(dk).width + 64; x.fillStyle = hexA(dc, .13); rr(x, w / 2 - tw / 2, fy - h * .045, tw, h * .09, h * .045); x.fill(); x.fillStyle = dc; x.beginPath(); x.arc(w / 2 - tw / 2 + 24, fy, h * .016, 0, 7); x.fill(); x.fillStyle = '#2a3045'; x.fillText(dk, w / 2 + 10, fy + 1);
        if (chips) { x.fillStyle = '#6b7186'; x.font = '750 ' + Math.round(h * .046) + 'px ' + FONT; x.fillText('Tap the wrong word', w / 2, h * .1 + 34); }
        else { x.font = '850 ' + Math.round(h * .05) + 'px ' + FONT; } if (!chips && w / 2 - tw / 2 > pad + x.measureText('◀ WRONG').width + 24) { x.fillStyle = '#e0244a'; x.textAlign = 'left'; x.fillText('◀ WRONG', pad, fy); x.fillStyle = '#0e9e5e'; x.textAlign = 'right'; x.fillText('REAL ▶', w - pad, fy); }
        k.face.t.needsUpdate = true;
    }

    /* the LED wall picture, redrawn ~15 times a second */
    function wallPattern(x, w, h, t, th) {
        const pat = PAT[SD().eq.card] || 'rays';
        x.globalCompositeOperation = 'lighter';
        if (pat === 'rays' || pat === 'burst') {
            const n = pat === 'burst' ? 22 : 14, rot = pat === 'burst' ? t * .12 : 0;
            for (let i = 0; i < n; i++) {
                const a = -1.25 + i * (2.5 / n) + rot % (2.5 / n) + Math.sin(t * .5 + i * 1.7) * .05, len = h * 1.5, sw = pat === 'burst' ? .03 : .045;
                x.fillStyle = hexA(i % 2 ? th.a : th.b, .1 + (i % 3) * .035); x.beginPath(); x.moveTo(w / 2, h * 1.02); x.lineTo(w / 2 + Math.sin(a - sw) * len, h - Math.cos(a - sw) * len); x.lineTo(w / 2 + Math.sin(a + sw) * len, h - Math.cos(a + sw) * len); x.closePath(); x.fill();
            }
            if (pat === 'burst') for (let i = 0; i < 26; i++) { const px = (i * 97.3 % 1) * w, py = (i * 53.7 % 1) * h, a = .5 + .5 * Math.sin(t * 3 + i); x.fillStyle = hexA(C_GOLD, .5 * a); x.beginPath(); x.arc((px + i * 131) % w, py, 2 + a * 4, 0, 7); x.fill(); }
        } else if (pat === 'waves') {
            for (let l = 0; l < 5; l++) {
                x.fillStyle = hexA(l % 2 ? th.a : th.b, .1 + l * .03); x.beginPath(); x.moveTo(0, h);
                const base = h * (.42 + l * .12), amp = h * (.05 + l * .012), f = (2 + l * .7) * Math.PI * 2 / w;
                for (let i = 0; i <= w; i += 16) x.lineTo(i, base + Math.sin(i * f + t * (.8 + l * .35) + l) * amp);
                x.lineTo(w, h); x.closePath(); x.fill();
            }
            for (let i = 0; i < 18; i++) { const bx = (i * 0.618 % 1) * w, by = h - ((t * (20 + i % 5 * 8) + i * 40) % (h * 1.1)); x.strokeStyle = 'rgba(200,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.arc(bx + Math.sin(t + i) * 10, by, 4 + i % 4 * 2, 0, 7); x.stroke(); }
        } else if (pat === 'tiles') {
            const s = Math.round(h / 6); for (let j = 0; j < 6; j++) for (let i = 0; i < Math.ceil(w / s); i++) { const a = .5 + .5 * Math.sin(t * 1.6 - (i + j) * .5); x.fillStyle = hexA((i + j) % 2 ? th.a : th.b, .05 + a * .16); rr(x, i * s + 4, j * s + 4, s - 8, s - 8, 10); x.fill(); }
        } else if (pat === 'grid') {
            const hz = h * .55; const sg = x.createLinearGradient(0, h * .15, 0, hz); sg.addColorStop(0, hexA(th.a, .55)); sg.addColorStop(1, hexA(th.b, .2)); x.fillStyle = sg; x.beginPath(); x.arc(w / 2, hz, h * .3, Math.PI, 0); x.fill();
            x.strokeStyle = hexA(th.a, .45); x.lineWidth = 2; for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(w / 2 + i * w * .01, hz); x.lineTo(w / 2 + i * w * .09, h); x.stroke(); }
            for (let j = 0; j < 9; j++) { const u = ((j + (t * .6) % 1) / 9), y = hz + (h - hz) * u * u; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
        } else if (pat === 'stars') {
            const ng = x.createRadialGradient(w * .35, h * .45, 0, w * .35, h * .45, w * .35); ng.addColorStop(0, hexA(th.b, .3)); ng.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = ng; x.fillRect(0, 0, w, h);
            const ng2 = x.createRadialGradient(w * .68, h * .6, 0, w * .68, h * .6, w * .28); ng2.addColorStop(0, hexA(th.a, .28)); ng2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = ng2; x.fillRect(0, 0, w, h);
            for (let i = 0; i < 90; i++) { const a = .4 + .6 * Math.abs(Math.sin(t * (1 + i % 3) + i * 7.1)); x.fillStyle = 'rgba(255,255,255,' + a * .9 + ')'; x.fillRect((i * 0.6180339 % 1) * w, (i * 0.4142 % 1) * h, 2 + i % 3, 2 + i % 3); }
        }
        x.globalCompositeOperation = 'source-over';
    }
    function drawWall(t) {
        const Wl = G.wall, x = Wl.x, w = Wl.c.width, h = Wl.c.height, th = TH(), F = S.fx;
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.wall[0]); g.addColorStop(1, th.wall[1]); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, w, h);
        wallPattern(x, w, h, t, th);
        x.globalCompositeOperation = 'lighter';
        const by = ((t * .12) % 1.3 - .15) * h, bg = x.createLinearGradient(0, by - h * .12, 0, by + h * .12); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(.5, hexA(th.a, .16)); bg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = bg; x.fillRect(0, by - h * .12, w, h * .24);
        /* answer beats: rings burst from the centre (right) or a big red cross (wrong) */
        if (F && F.k === 'good' && F.t < .9) { for (let i = 0; i < 4; i++) { const u = F.t / .7 - i * .12; if (u <= 0 || u >= 1) continue; x.strokeStyle = hexA(i % 2 ? C_GOLD : C_GREEN, (1 - u) * .9); x.lineWidth = h * .05 * (1 - u) + 4; x.beginPath(); x.arc(w / 2, h * .5, u * w * .42, 0, 7); x.stroke(); } }
        x.globalCompositeOperation = 'source-over';
        if (F && F.k === 'bad' && F.t < .7) { const u = F.t / .7, s = h * (G.port ? .1 : .13) * (u < .15 ? .7 + u * 2 : 1), cy = h * (G.port ? .2 : .19); x.strokeStyle = hexA(C_RED, 1 - Math.max(0, u - .7) / .3); x.lineWidth = h * .06; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 - s, cy - s); x.lineTo(w / 2 + s, cy + s); x.moveTo(w / 2 + s, cy - s); x.lineTo(w / 2 - s, cy + s); x.stroke(); }
        if (F && F.k === 'bad' && F.t < .5) { const u = F.t / .5, s = h * .3 * (u < .15 ? .7 + u * 2 : 1); x.strokeStyle = hexA(C_RED, 1 - Math.max(0, u - .7) / .3); x.lineWidth = h * .09; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 - s, h / 2 - s); x.lineTo(w / 2 + s, h / 2 + s); x.moveTo(w / 2 + s, h / 2 - s); x.lineTo(w / 2 - s, h / 2 + s); x.stroke(); }
        if (F && F.k === 'bad' && (F.t < .09 || (F.t > .18 && F.t < .27))) { x.fillStyle = 'rgba(255,42,60,.35)'; x.fillRect(0, 0, w, h); }
        /* text */
        const wt = S.wallTxt || {}, tw = G.port ? .3 : .46, cardUp = G.port && S.card && S.mode === 'play'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const glow = (c, b) => { if (!G.low) { x.shadowColor = c; x.shadowBlur = b; } };
        if (wt.attract) {
            const n = Math.floor(t / 3.4), ph = t / 3.4 - n, c = ALL[(n * 37) % ALL.length], a = Math.min(1, ph * 6, (1 - ph) * 6);
            x.globalAlpha = a; const fs = Math.round(h * (G.port ? .07 : .085)); x.font = '850 ' + fs + 'px ' + FONT;
            const lns = [''], wds = (/^["“]/.test(c.s) ? c.s : '“' + c.s + '”').split(' '); wds.forEach((wd) => { const tr = lns[lns.length - 1] ? lns[lns.length - 1] + ' ' + wd : wd; if (lns[lns.length - 1] && x.measureText(tr).width > w * tw) lns.push(wd); else lns[lns.length - 1] = tr; });
            x.fillStyle = '#ffffff'; glow(th.a, 16); lns.forEach((l, i) => x.fillText(l, w / 2, h * .42 + (i - (lns.length - 1) / 2) * fs * 1.15 - (lns.length > 1 ? fs * .3 : 0))); x.shadowBlur = 0;
            if (ph > .38) { const u = Math.min(1, (ph - .38) / .08), sc = 1.6 - .6 * u, col = c.ok ? C_GREEN : C_RED; x.save(); x.translate(w / 2, h * .6 + Math.max(0, lns.length - 2) * fs * .7); x.rotate(c.ok ? -.12 : .12); x.scale(sc, sc); x.globalAlpha = a * u; x.strokeStyle = col; x.lineWidth = 6; rr(x, -h * .2, -h * .065, h * .4, h * .13, 12); x.stroke(); x.fillStyle = col; x.font = '950 ' + Math.round(h * .08) + 'px ' + FONT; glow(col, 18); x.fillText(c.ok ? 'REAL' : 'WRONG', 0, 2); x.restore(); x.shadowBlur = 0; }
            x.globalAlpha = 1;
        }
        const boxUp = G.strikeUnit && G.strikeUnit.visible;
        if (wt.top && !cardUp && !boxUp) { x.font = '800 ' + Math.round(h * .055) + 'px ' + FONT; x.fillStyle = 'rgba(255,255,255,.85)'; glow(th.a, 18); x.fillText(wt.top, w / 2, h * .16); }
        if (wt.big && !(cardUp && !wt.huge)) {
            let fs = Math.round(h * (wt.huge ? .42 : .2)); const pulse = wt.pulse ? 1 + .1 * Math.pow(1 - ((S.time || 0) % 1), 3) : 1; fs = Math.round(fs * pulse);
            x.font = '900 ' + fs + 'px ' + FONT; while (x.measureText(wt.big).width > w * (wt.huge ? .5 : tw) && fs > 20) { fs -= 4; x.font = '900 ' + fs + 'px ' + FONT; } x.fillStyle = wt.col || '#ffffff'; glow(wt.col || th.a, 40); x.fillText(wt.big, w / 2, h * (wt.huge ? .5 : .38));
        }
        if (wt.sub && !cardUp) { x.font = '700 ' + Math.round(h * .045) + 'px ' + FONT; x.fillStyle = 'rgba(255,255,255,.8)'; glow(th.b, 14); x.fillText(wt.sub, w / 2, h * .56); }
        if (wt.live && !boxUp) { const on = (t % 1.4) < 1; x.shadowBlur = 0; x.fillStyle = on ? '#ff2d4a' : 'rgba(255,45,74,.35)'; x.beginPath(); x.arc(w * .5 - h * .07, h * .08, h * .022, 0, 7); x.fill(); x.font = '800 ' + Math.round(h * .045) + 'px ' + FONT; x.textAlign = 'left'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText('LIVE', w * .5 - h * .03, h * .082); x.textAlign = 'center'; }
        x.shadowBlur = 0;
        x.drawImage(G.wallMask, 0, 0);
        /* shimmer crawl */
        const sy = (t * 60) % h; x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, sy, w, 3);
        Wl.t.needsUpdate = true;
    }

    function applyTheme() {
        if (!G) return; const th = TH(), T = G.T;
        S.root.style.setProperty('--g3a', th.a); S.root.style.setProperty('--g3b', th.b); S.root.style.setProperty('--swa', th.a); S.root.style.setProperty('--swb', th.b);
        G.themeA = new T.Color(th.a); G.themeB = new T.Color(th.b);
        G.spots.forEach((s) => { s.baseC = s.base === 'a' ? G.themeA : G.themeB; });
        G.floorBase = G.themeA.clone(); G.L.rim.color.set(th.a); G.floorMat.color.set(th.wall[0]).multiplyScalar(.6);
        G.stripMat.color.set(th.a).multiplyScalar(1.6); G.deskU.uA.value.set(th.a); G.deskU.uB.value.set(th.b);
        G.haze.material.color.set(th.b); G.haze2.material.color.set(th.a);
        G.hostP && G.hostP.g.traverse((o) => { if (o.material && o.material.emissive && o.geometry && o.geometry.type === 'ConeGeometry') { o.material.color.set(th.a); o.material.emissive.set(th.a); } });
        drawBack(); G.wallT = 0;
    }

    /* ===================================================================
       CARD MOTION
       =================================================================== */
    let cardIx = 0;
    function dealCard(c, num, tot) {
        const k = G.cards[cardIx]; cardIx = 1 - cardIx;
        k.c = c; k.spot = S.round === 1; k.num = num; k.tot = tot; k.wst = null; k.dim = null; k.amt = 0; k.st = 'enter'; k.life = 0; k.ink = 1; k.shk = 0; k.hist.length = 0;
        const dc = deckCol(c.d); k.sideMat.color.set(dc); k.sideMat.emissive.set(dc);
        drawFace(k); k.root.visible = true; k.piv.scale.setScalar(1);
        const R = G3.REDUCED;
        k.x.set(0); k.y.set(R ? 0 : -.4); k.z.set(R ? 0 : -5.5); k.ry.set(R ? 0 : Math.PI); k.rz.set(R ? 0 : -.35); k.rx.set(R ? 0 : .5); k.sc.set(R ? 1 : .55);
        k.y.to(0); k.z.to(0); k.ry.to(0); k.rz.to(0); k.rx.to(0); k.sc.to(1);
        k.sr.material.opacity = 0; k.sw.material.opacity = 0;
        later(R ? 60 : 420, () => { if (k.st === 'enter') k.st = 'idle'; });
        G3.sfx.whoosh();
        S.card = k; S.cardT = S.time3; return k;
    }
    /* commit: optional hit (60 ms freeze + 240 ms shake), 80 ms anticipation, then ease-in-cubic out of the frame */
    function flyCard(k, dir, vx, hit, judged) {
        if (!k || k.st === 'fly' || k.st === 'none') return;
        k.st = 'fly'; k.mode = 'exit'; k.life = 0; k.dir = dir; k.hitT = hit && !G3.REDUCED ? .16 : 0; k.verd = judged ? (hit ? -1 : 1) : 0; k.v0 = Math.max(0, Math.min(1, (vx || 0) / 14));
        k.p0 = k.piv.position.clone(); k.r0 = k.piv.rotation.z; k.ry0 = k.piv.rotation.y;
        k.dist = (G.st.w / 2) * G.wpp + G.dims.CW * 1.1 - dir * k.p0.x; k.dy = .35 + Math.random() * .35;
        if (k.amt < .9) { k.amt = 1; k.side = dir; }
        k.hist.length = 0;
        if (S.card === k) S.card = null;
    }
    function dropCard(k) {   /* after Spot-the-Error: the card sinks back into the stage */
        if (!k || k.st === 'fly' || k.st === 'none') return;
        k.st = 'fly'; k.mode = 'drop'; k.life = 0; k.vx = 0; k.vy = -2.4; k.vz = -7; k.vr = .4; if (S.card === k) S.card = null;
    }
    function stepCards(dt) {
        let la = 0, lside = 1, vis = null;
        for (let i = 0; i < G.cards.length; i++) {
            const k = G.cards[i]; if (k.st === 'none') continue;
            const p = k.piv;
            if (k.st === 'fly' && k.mode === 'drop') {
                k.life += dt; k.vy -= 9.5 * dt; p.position.x += k.vx * dt; p.position.y += k.vy * dt; p.position.z += k.vz * dt; p.rotation.z += k.vr * dt;
                k.amt *= Math.pow(.02, dt);
                if (k.life > 1.1) { k.st = 'none'; k.root.visible = false; k.amt = 0; }
            } else if (k.st === 'fly') {
                /* wrong: 60 ms freeze + 100 ms shake; then the card leaves at once, carrying the release speed (done in 300 ms) */
                k.life += dt; const dir = k.dir, Dn = .3, u = k.life - k.hitT;
                if (k.life < k.hitT) {
                    const s = k.life < .06 ? 0 : (k.life - .06) / .1; p.position.x = k.p0.x + Math.sin(s * Math.PI * 4) * 7 * G.wpp * (1 - s * .5);
                } else {
                    const e = Math.min(1, u / Dn), v = .35 + k.v0 * .4, c = v * e + (1 - v) * e * e * e;
                    p.position.set(k.p0.x + dir * k.dist * c, k.p0.y + k.dy * c, k.p0.z + .5 * c); p.rotation.z = k.r0 - dir * 1.1 * c; p.rotation.y = k.ry0 + dir * .35 * c; p.scale.setScalar(1);
                    k.hist.unshift([p.position.x, p.position.y, p.position.z, p.rotation.y, p.rotation.z]); if (k.hist.length > 6) k.hist.pop();
                    if (e >= 1) { k.st = 'none'; k.root.visible = false; k.amt = 0; }
                }
            } else {
                if (k.st === 'drag') {
                    const tx = S.drag.dx * G.wpp; k.x.set(tx);
                    k.rz.to(clamp(-tx * .17 - S.drag.v * G.wpp * .018, -.6, .6)); k.ry.to(clamp(tx * .22, -.5, .5)); k.y.to(-Math.abs(tx) * .06 + .05); k.sc.to(1.03);
                    k.amt = clamp(Math.abs(S.drag.dx) / S.drag.th, 0, 1.25); k.side = S.drag.dx >= 0 ? 1 : -1;
                } else if (k.st !== 'hold') { k.amt += (0 - k.amt) * Math.min(1, dt * 8); }
                k.x.step(dt); k.y.step(dt); k.z.step(dt); k.rz.step(dt); k.ry.step(dt); k.rx.step(dt); k.sc.step(dt);
                const idle = (k.st === 'idle' || k.st === 'hold') && !G3.REDUCED ? 1 : 0, tt = S.time3 || 0;
                let sx = 0; if (k.shk > 0) { k.shk = Math.max(0, k.shk - dt); const s = 1 - k.shk / .24; sx = Math.sin(s * Math.PI * 6) * 8 * G.wpp * (1 - s * .5); }
                p.position.set(k.x.x + sx, k.y.x + idle * Math.sin(tt * 1.6) * 3 * G.wpp, k.z.x); p.rotation.set(k.rx.x + idle * Math.sin(tt * 1.1) * .02, k.ry.x + idle * Math.sin(tt * .9) * .026, k.rz.x + idle * Math.sin(tt * .7) * .012); p.scale.setScalar(k.sc.x);
                if (k.ink < 1) { k.ink = Math.min(1, k.ink + dt * 2.2); drawFace(k); }
                if (!vis) vis = k;
            }
            /* stamp: fades in from 15% of the threshold, full at commit, with a little slam scale */
            const a = Math.min(1, k.amt), so = k.spot ? 0 : clamp((a - .15) / .85, 0, 1), eo = clamp((a - .15) / .85, 0, 1), fade = k.st === 'fly' && k.mode === 'exit' ? clamp(1 - (k.life - k.hitT - .2) / .1, 0, 1) : 1;
            /* colour follows the verdict once judged: red for a wrong answer (from the hit-stop on), green only for a right one */
            const judged = k.st === 'fly' && k.mode === 'exit' && k.verd && k.life >= .06, gc = judged ? (k.verd > 0 ? G.green : G.redX) : (k.side > 0 ? G.green : G.red);
            k.gu.uA.value = a * 1.1 * fade * (G.glowK || 1); k.gu.uS.value = judged ? 0 : k.side; k.gu.uC.value.copy(gc);
            k.eu.uA.value = eo * fade; k.eu.uC.value.copy(gc);
            const ss = 1 + (1 - so) * .35, grey = judged && k.verd < 0 ? .3 : 1;
            k.sr.material.opacity = (k.side > 0 ? so : 0) * grey; k.sw.material.opacity = (k.side < 0 ? so : 0) * grey;
            k.sr.material.color.setScalar(grey < 1 ? .45 : 1); k.sw.material.color.setScalar(grey < 1 ? .45 : 1);
            [k.sr, k.sw].forEach((s) => { const b = s.userData.b || 1; s.scale.set(b * ss, b * ss * 200 / 512, 1); s.visible = s.material.opacity > .005; });
            const xu = judged && k.verd < 0 ? clamp((k.life - .06) / .12, 0, 1) : 0; k.sx.visible = xu > 0; if (xu > 0) { k.sx.material.opacity = xu * fade; k.sx.scale.setScalar(k.sx.userData.b * (1.6 - .6 * xu)); }
            k.glow.visible = k.gu.uA.value > .003; k.edge.visible = k.eu.uA.value > .003; k.bm.visible = Math.cos(p.rotation.y) < .35;
            /* motion trail */
            k.ghosts.forEach((gm, j) => { const hh = k.hist[(j + 1) * 2]; if (k.st === 'fly' && k.mode === 'exit' && hh && Math.abs(hh[0] - p.position.x) < G.dims.CW * .35) { gm.visible = true; gm.position.set(hh[0], hh[1], hh[2] + .0525); gm.rotation.set(0, hh[3], hh[4]); gm.material.opacity = j ? .12 : .25; } else gm.visible = false; });
            if (k.amt > la) { la = k.amt; lside = k.side; }
        }
        G.cardLight.intensity = Math.min(1, la) * 3; G.cardLight.color.copy(lside > 0 ? G.green : G.red);
        G.cardLight.position.set(lside * (G.dims ? G.dims.CW * .9 : 2), -(G.dims ? G.dims.CH * .7 : 1.4), .9);
        /* soft contact shadow on the floor under the card */
        const sh = G.shadow;
        if (vis && G.dims) { G.tmpV.copy(vis.piv.position); G.anchor.localToWorld(G.tmpV); sh.position.set(G.tmpV.x, .03, G.tmpV.z); const ks = vis.piv.scale.x; sh.scale.set(G.dims.CW * 1.2 * ks, G.dims.CH * .6 * ks, 1); sh.material.opacity += (.35 - sh.material.opacity) * Math.min(1, dt * 6); sh.visible = true; }
        else { sh.material.opacity *= Math.pow(.01, dt); sh.visible = sh.material.opacity > .01; }
    }

    /* stage-light beats for an answer (replaces the old colour filter) */
    function stageFx(k) { S.fx = { k, t: 0 }; if (k === 'bad') { G.fovK = 1; } }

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
                const was = S.time; S.time -= dt; const n2 = Math.ceil(Math.max(0, S.time));
                if (n2 !== Math.ceil(was)) S.wallTxt = { top: 'LIGHTNING ROUND', big: String(n2), huge: 1, col: n2 <= 10 ? C_RED : '#ffffff', live: 1, pulse: n2 <= 10 };
                const step = S.time <= 5 ? .5 : 1; if (S.time > 0 && S.time <= 10 && Math.floor(was / step) !== Math.floor(S.time / step)) G3.sfx.tick();
                barSet();
                if (S.time <= 0 && !S.busy) { S.busy = true; if (S.card) flyCard(S.card, 1, 6); nextRound(); }
            }
            /* count-up on the result sheet */
            if (S.cu) { S.cu.t += dt; const e = 1 - Math.pow(1 - Math.min(1, S.cu.t / 1.1), 3); S.cu.els.forEach(([el2, v, pre]) => { el2.textContent = pre + fmt(Math.round(v * e)); }); if (S.cu.t >= 1.1) S.cu = null; }
            /* idle hint: pulse the answer buttons after 5 s without input */
            const hint = S.mode === 'play' && S.round !== 1 && S.card && S.card.st === 'idle' && t - Math.max(S.lastIn || t, S.cardT || t) > 5; if (hint !== !!S._hint) { S._hint = hint; S.root.classList.toggle('sw-hintb', hint); }
        }
        const lightLow = S.mode === 'play' && S.round === 2 && S.time <= 10 ? 1 : 0, beat = lightLow ? Math.pow(1 - ((S.time % 1) + 1) % 1, 3) : 0;
        if (S.ui && S.ui.redv) S.ui.redv.style.opacity = lightLow ? String((.35 + clamp((10 - S.time) / 10, 0, 1) * .4) * (.6 + .4 * beat)) : '0';
        /* camera: wide slow orbit in the menu, eased into the contestant view in play */
        const inMenu = S.mode === 'menu' || S.mode === 'shop';
        S.camK += ((inMenu ? 1 : 0) - S.camK) * Math.min(1, dt * 1.8);
        const k = S.camK * S.camK * (3 - 2 * S.camK), cam = G.st.camera, R = G3.REDUCED ? 0 : 1;
        const ang = Math.sin(t * Math.PI * 2 / 12) * .07 * R, pan = G.menuPan || 0, md = G.port ? 15 : 14.1, ty = G.port ? (G.menuTy || -.6) : 3.1;
        const mpx = pan + Math.sin(ang) * md, mpz = -1.5 + Math.cos(ang) * md, mpy = G.port ? 3.6 : 3.3;
        cam.position.set(lerp(Math.sin(t * .23) * .14 * R, mpx, k), lerp(2.25 + Math.sin(t * .31) * .05 * R, mpy, k), lerp(10, mpz, k));
        G.tmpV.set(lerp(0, pan, k), lerp(2.55, ty, k), lerp(0, -1.5, k)); cam.lookAt(G.tmpV);
        G.fovK = Math.max(0, G.fovK - dt * 4); const fv = G.fov - 2.2 * Math.sin(Math.PI * (1 - G.fovK)) * (G.fovK > 0 ? 1 : 0) * R;
        if (cam.fov !== fv) { cam.fov = fv; cam.updateProjectionMatrix(); }
        /* answer beats */
        const F = S.fx; if (F) { F.t += dt; if (F.t > 1.4) S.fx = null; }
        const good = F && F.k === 'good' ? Math.pow(Math.max(0, 1 - F.t / .9), 1.5) : 0, bad = F && F.k === 'bad' ? Math.max(0, 1 - F.t / 1.1) : 0;
        const strobe = F && F.k === 'bad' && (F.t < .09 || (F.t > .18 && F.t < .27)) ? 1 : 0;
        G.strobe.intensity = strobe * 4; G.deskU.uF.value = strobe * .5 + good * .25; G.deskU.uT.value = t;
        /* moving heads: slow pan in idle, sweep on right, drop and dim on wrong */
        for (let i = 0; i < G.spots.length; i++) {
            const s = G.spots[i];
            s.g.rotation.z = s.fan + Math.sin(t * .35 + s.ph) * .105 * R + good * Math.sin(t * 9 + s.ph * 2) * .5 * R;
            s.g.rotation.x = -.1 + Math.sin(t * .27 + s.ph * 1.7) * .06 * R - bad * .17;
            G.tmpC.copy(s.baseC); if (good) G.tmpC.lerp(i % 2 ? G.gold : G.green, Math.min(1, good * 1.4)); if (bad) G.tmpC.lerp(G.red, Math.min(1, bad * 1.6)); if (lightLow) G.tmpC.lerp(G.red, .55 + beat * .3);
            s.cone.uniforms.uC.value.copy(G.tmpC); s.cone.uniforms.uT.value = t;
            s.cone.uniforms.uI.value = (.42 + good * .55 + (S.cheer > 0 ? .08 : 0)) * (1 - bad * .65) + strobe * 1.4 + beat * .4;
            s.poolM.color.copy(G.tmpC); s.lens.color.copy(G.tmpC).lerp(G.white, .6); s.halo.color.copy(G.tmpC).lerp(G.white, .4);
            s.g.updateWorldMatrix(true, false); const o = G.tmpV.setFromMatrixPosition(s.g.matrixWorld), d = G.tmpV2.set(0, -1, 0).transformDirection(s.g.matrixWorld);
            const tt = o.y / Math.max(.2, -d.y); s.pool.position.set(o.x + d.x * tt, .015, o.z + d.z * tt); s.pool.scale.setScalar(.8 + tt * .1); s.poolM.opacity = (.42 + good * .25) * (1 - bad * .5);
        }
        G.floorMat.emissive.copy(G.floorBase); if (good) G.floorMat.emissive.lerp(G.green, good * .6);
        G.floorMat.emissiveIntensity = Math.min(G.st.composer ? .85 : 1.6, .7 + Math.sin(t * 2) * .12 * R + good * 1.1 * (.6 + .4 * Math.sin(F ? F.t * 18 : 0)) - bad * .3 + (S.mode === 'play' && S.streak >= 3 ? .35 : 0)) * (G.st.composer ? .7 : 1);
        if (G.motes && R) { G.motes.rotation.y = t * .015; G.motes.position.y = Math.sin(t * .2) * .15; }
        G.haze.material.opacity = (G.st.composer ? .22 : .32) + Math.sin(t * .4) * .04 + good * .15;
        /* audience */
        if (S.cheer > 0) S.cheer -= dt; S.slump = Math.max(0, (S.slump || 0) - dt); placeAudience(t, S.cheer, S.slump > 0 ? Math.min(1, S.slump / .2) : 0);
        /* host + contestant look at the card */
        const cx = S.card ? G.anchor.position.x + S.card.piv.position.x : 0;
        animPerson(G.hostP, t, dt, clamp((cx - G.host.position.x) * .25 - .35, -.9, .9));
        animPerson(G.conP, t, dt, clamp((cx - G.con.position.x) * .25 + .35, -.9, .9));
        /* strike lamps */
        for (let i = 0; i < 3; i++) {
            const sl = G.strikes[i], on = i < S.strikes ? 1 : 0; sl.v += (on - sl.v) * Math.min(1, dt * 10); sl.pop.step(dt);
            sl.m.emissiveIntensity = sl.v * (1.45 + Math.sin(t * 8) * .15); sl.x.opacity = .5 + sl.v * .5; sl.x.color.setRGB(.54 + sl.v * .46, .56 + sl.v * .44, .61 + sl.v * .39); sl.h.opacity = sl.v * (G.low ? .95 : .6); sl.h.visible = sl.v > .01; sl.g.scale.setScalar(Math.max(.2, sl.pop.x));
        }
        G.strikeLight.intensity = Math.max(0, G.strikeLight.intensity - dt * 30);
        G.strikeUnit.visible = G.suOk && (S.mode === 'play' || S.mode === 'intro' || S.mode === 'over') && S.kind !== 'practice' && S.round < 2;
        /* podium buttons spring back */
        [G.btnN, G.btnY].forEach((b) => { b.position.y += (1.24 - b.position.y) * Math.min(1, dt * 10); b.material.emissiveIntensity += (.5 - b.material.emissiveIntensity) * Math.min(1, dt * 4); if (b.userData.halo) b.userData.halo.opacity = .2 + (b.material.emissiveIntensity - .5) * .2; });
        if (G.hitStop > 0) G.hitStop -= dt; else stepCards(dt);
        stepConfetti(dt);
        /* drag direction lights the matching button */
        if (S.ui && S.ui.yes) { const d = S.drag && S.card && S.card.amt > .15 ? S.card.side : 0; if (d !== S._hl) { S._hl = d; S.ui.yes.classList.toggle('hl', d > 0); S.ui.no.classList.toggle('hl', d < 0); } }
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

.sw-round{flex-direction:row;gap:8px;padding:7px 14px;align-items:baseline}
.sw-round b{font-size:16px;font-variant-numeric:tabular-nums}
.sw-dots{display:flex;gap:6px;align-items:center;padding:8px 12px;border-radius:999px;background:rgba(10,12,24,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.sw-dots:empty{display:none}
.sw-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.22);transition:transform 300ms cubic-bezier(.34,1.56,.64,1),background-color 200ms}
.sw-dots i.g{background:#1fe08a;box-shadow:0 0 8px rgba(31,224,138,.7)}
.sw-dots i.b{background:#ff2a3c;box-shadow:0 0 8px rgba(255,42,60,.7)}
.sw-dots i.c{background:#fff;transform:scale(1.3);animation:swdot 1.2s ease-in-out infinite}
@keyframes swdot{50%{box-shadow:0 0 0 4px rgba(255,255,255,.2)}}
.sw-tbar{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 66px);transform:translateX(-50%);width:min(520px,calc(100% - 32px));display:flex;align-items:center;gap:10px;z-index:3;pointer-events:none;opacity:0;transition:opacity 250ms}
.sw-tbar.on{opacity:1}
.sw-tbar i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.sw-tbar i::after{content:'';position:absolute;inset:0;border-radius:inherit;transform-origin:left;transform:scaleX(var(--p,1));background:linear-gradient(90deg,#5ef0c3,#2fd4ff);box-shadow:0 0 12px rgba(94,240,195,.6)}
.sw-tbar.lo i::after{background:linear-gradient(90deg,#ff2a3c,#ff7a5a);box-shadow:0 0 12px rgba(255,42,60,.7)}
.sw-tbar b{min-width:48px;text-align:right;font-size:20px;font-weight:950;font-variant-numeric:tabular-nums;text-shadow:0 2px 10px rgba(0,0,0,.5)}
.sw-tbar.lo b{color:#ff4a5c}
.sw-redv{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at center,transparent 42%,rgba(255,20,40,.6) 100%);transition:opacity 300ms}
.sw-ab{position:relative}
.sw-no{background:linear-gradient(180deg,#ff5a6c,#e01a32);box-shadow:0 5px 0 #8e0b1d,0 14px 30px rgba(230,30,60,.38),inset 0 1px 0 rgba(255,255,255,.4)}
.sw-yes{background:linear-gradient(180deg,#34eda2,#0fae6b);box-shadow:0 5px 0 #08653d,0 14px 30px rgba(20,200,120,.38),inset 0 1px 0 rgba(255,255,255,.4)}
.sw-ab:active,.sw-ab.dn{transform:translateY(3px);filter:brightness(1.2)}
.sw-no:active,.sw-no.dn{box-shadow:0 2px 0 #8e0b1d,0 6px 16px rgba(230,30,60,.3),inset 0 1px 0 rgba(255,255,255,.4)}
.sw-yes:active,.sw-yes.dn{box-shadow:0 2px 0 #08653d,0 6px 16px rgba(20,200,120,.3),inset 0 1px 0 rgba(255,255,255,.4)}
.sw-ab.hl{transform:scale(1.06);filter:brightness(1.15)}
.sw-no.hl{box-shadow:0 5px 0 #8e0b1d,0 0 36px 6px rgba(255,42,60,.6),inset 0 1px 0 rgba(255,255,255,.4)}
.sw-yes.hl{box-shadow:0 5px 0 #08653d,0 0 36px 6px rgba(31,224,138,.6),inset 0 1px 0 rgba(255,255,255,.4)}
#g3-swipe.sw-hintb .sw-ab{animation:swhint 1s ease-in-out infinite}
@keyframes swhint{50%{filter:brightness(1.35) saturate(1.2)}}
.sw-fb{--fc:#1fe08a;padding:0;overflow:hidden;background:rgba(12,15,28,.8);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);transform:translate(-50%,24px);filter:blur(6px)}
.sw-fb.bad{--fc:#ff2a3c}
.sw-fb.on{transform:translate(-50%,0);filter:blur(0);transition:opacity 220ms ease-out,transform 520ms cubic-bezier(.34,1.56,.64,1),filter 280ms ease-out}
.sw-fb::before{display:none}
.sw-fh{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--fc) 36%,transparent),color-mix(in srgb,var(--fc) 6%,transparent));border-bottom:1px solid color-mix(in srgb,var(--fc) 40%,transparent)}
.sw-fh i{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:950;font-size:16px;color:#04150c;background:var(--fc);box-shadow:0 0 14px color-mix(in srgb,var(--fc) 60%,transparent)}
.sw-fb.bad .sw-fh i{color:#fff}
.sw-fb .sw-fh b{margin:0;font-size:18px;font-weight:900;color:#fff}
.sw-fbd{padding:10px 16px 12px}
.sw-ft{display:flex;justify-content:flex-end;padding:0 12px 12px;margin-top:-4px}
.sw-fb .sw-next{margin:0;width:auto;min-height:44px;padding:0 20px;border:0;border-radius:14px;font:inherit;font-weight:900;font-size:16px;color:#fff;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);cursor:pointer;transition:transform 120ms ease-out}
.sw-fb .sw-next:active{transform:scale(.96)}
.sw-fb .sw-next:focus-visible{outline:3px solid #9ad8ff;outline-offset:2px}
.sw-prog{display:block;height:3px;background:rgba(255,255,255,.08)}
.sw-prog s{display:block;height:100%;background:var(--fc);transform-origin:left;animation:swprog linear forwards}
@keyframes swprog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#g3-swipe.sw-paused .sw-prog s{animation-play-state:paused}
.sw-pts{position:absolute;z-index:6;pointer-events:none;left:0;top:0;font-size:46px;font-weight:950;letter-spacing:-1px;color:#ffd24a;-webkit-text-stroke:3px #3a1d00;paint-order:stroke fill;text-shadow:0 6px 22px rgba(0,0,0,.45);white-space:nowrap;font-variant-numeric:tabular-nums}
.sw-pts small{font-size:.5em;margin-left:6px;color:#fff;-webkit-text-stroke:2px #3a1d00}
.sw-menu{padding:0;align-items:flex-end}
.sw-mp{width:100%;max-width:560px;gap:11px;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);border-radius:28px 28px 0 0;background:rgba(8,10,24,.72);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.12);border-bottom:0;box-shadow:0 -20px 60px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.08)}
.sw-decks{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none;justify-content:center;gap:7px}
.sw-chip{padding:0 13px;font-size:13.5px}
.sw-rank{display:inline-flex;align-items:center;gap:6px;padding:9px 13px;border-radius:999px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:13px;white-space:nowrap}
.sw-logo{text-align:center}
.sw-lcard{position:relative;display:inline-flex;align-items:center;gap:.16em;margin:8px 0 2px;padding:10px 20px 12px;border-radius:20px;background:linear-gradient(160deg,#ffffff 0%,#eef0f6 58%,#d9deea 100%);box-shadow:0 18px 44px rgba(0,0,0,.5),0 0 54px color-mix(in srgb,var(--swa) 35%,transparent),inset 0 -4px 0 rgba(0,0,0,.1),inset 0 1px 0 #fff;transform:rotate(-3deg);overflow:hidden;font-size:clamp(32px,9vw,50px);font-weight:950;letter-spacing:-1px;line-height:1;white-space:nowrap}
.sw-lcard .r{color:#0fb56c}
.sw-lcard i{font-style:italic;font-weight:800;font-size:.46em;color:#5a6178}
.sw-lcard .w{color:#ff2a3c;padding:2px 8px 4px;border:4px solid #ff2a3c;border-radius:10px;transform:rotate(5deg);display:inline-block;box-shadow:inset 0 0 0 2px rgba(255,42,60,.2)}
.sw-lcard::after{content:'';position:absolute;top:-30%;bottom:-30%;width:36%;left:0;background:linear-gradient(100deg,transparent,rgba(255,255,255,.9),transparent);transform:translateX(-160%) skewX(-14deg);animation:swshine 4s ease-in-out infinite;pointer-events:none}
@keyframes swshine{0%,68%{transform:translateX(-160%) skewX(-14deg)}100%{transform:translateX(380%) skewX(-14deg)}}
.sw-play{position:relative;overflow:hidden;animation:swbreath 2.6s ease-in-out infinite}
.sw-play::after{content:'';position:absolute;top:0;bottom:0;width:30%;left:0;background:linear-gradient(100deg,transparent,rgba(255,255,255,.42),transparent);transform:translateX(-160%) skewX(-14deg);animation:swshine 4s 1.3s ease-in-out infinite;pointer-events:none}
@keyframes swbreath{50%{box-shadow:0 10px 46px 4px color-mix(in srgb,var(--swa) 65%,transparent),inset 0 1px 0 rgba(255,255,255,.35)}}
#g3-swipe .g3-sheet .g3-card{display:flex;flex-direction:column;max-height:calc(100% - 16px);overflow:hidden;padding-bottom:0}
.sw-rbody{overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1 1 auto;padding:0 2px 6px}
#g3-swipe .g3-sheet .g3-row{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 -22px;padding:12px 22px calc(env(safe-area-inset-bottom,0px) + 18px);background:linear-gradient(180deg,rgba(14,18,30,0),rgba(14,18,30,.95) 28%);position:sticky;bottom:0}
#g3-swipe .g3-sheet .g3-row .g3-btn{width:100%;min-width:0;margin:0}
#g3-swipe .g3-sheet .g3-row .g3-btn.pri{grid-column:1/-1;min-height:56px;font-size:18px}
#g3-swipe .g3-btn:focus:not(:focus-visible){outline:none}
#g3-swipe .g3-btn:focus-visible{outline:2px solid rgba(255,255,255,.65);outline-offset:3px}
#g3-swipe .g3-stars i.on{animation:swstar 900ms ease-out}
@keyframes swstar{0%{filter:brightness(2.4) drop-shadow(0 0 18px #fff)}100%{filter:drop-shadow(0 4px 12px rgba(255,190,40,.55))}}
@media (max-aspect-ratio:4/5){.sw-decks{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;margin:0 -16px;padding:2px 16px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 16px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 16px,#000 calc(100% - 28px),transparent)}}
#g3-swipe .g3-sheet .g3-row .g3-btn.ghost{font-size:15px;white-space:nowrap;padding:0 10px}
@media (max-height:760px) and (max-aspect-ratio:4/5){.sw-mp{gap:9px}.sw-lcard{font-size:30px}.sw-play{min-height:62px}}
@media (min-aspect-ratio:4/3) and (min-width:900px){
 .sw-menu{justify-content:flex-start;align-items:center;padding:24px 0 24px max(24px,env(safe-area-inset-left,0px))}
 .sw-mp{width:420px;border-radius:28px;border-bottom:1px solid rgba(255,255,255,.12);padding:20px 20px 18px;max-height:calc(100% - 48px);overflow-y:auto}
 .sw-decks{justify-content:flex-start}
 .sw-lcard{font-size:40px}
}
@media (max-height:700px) and (orientation:landscape){.sw-lcard{font-size:40px}.sw-play{min-height:62px}}
@media (prefers-reduced-motion:reduce){.sw-fb,.sw-fb.on,.sw-poll,.sw-ring,.sw-mp{transition:opacity 150ms!important;transform:translate(-50%,0)}.sw-mp{transform:none}.sw-logo small::before,.sw-lcard::after,.sw-play,.sw-play::after,.sw-dots i.c,#g3-swipe.sw-hintb .sw-ab{animation:none}}
/* round 2: contrast, icons, a11y sizes, phone layouts */
.sw-no{background:linear-gradient(180deg,#d81f49,#a80f35);box-shadow:0 5px 0 #6a0820,0 14px 30px rgba(200,20,60,.32),inset 0 1px 0 rgba(255,255,255,.28)}
.sw-yes{background:linear-gradient(180deg,#087a4b,#055c38);box-shadow:0 5px 0 #023a23,0 14px 30px rgba(10,140,80,.32),inset 0 1px 0 rgba(255,255,255,.28)}
.sw-no:active,.sw-no.dn{box-shadow:0 2px 0 #6a0820,0 6px 16px rgba(200,20,60,.3)}
.sw-yes:active,.sw-yes.dn{box-shadow:0 2px 0 #023a23,0 6px 16px rgba(10,140,80,.3)}
.sw-no.hl{box-shadow:0 5px 0 #6a0820,0 0 30px 4px rgba(255,42,60,.45)}
.sw-yes.hl{box-shadow:0 5px 0 #023a23,0 0 30px 4px rgba(31,224,138,.4)}
.sw-ab{text-shadow:0 1px 2px rgba(0,0,0,.35)}
.sw-ab.hl,.sw-ab:active,.sw-ab.dn{filter:none}
#g3-swipe.sw-hintb .sw-ab{animation:swhint2 1s ease-in-out infinite}
@keyframes swhint2{50%{outline:3px solid rgba(255,255,255,.75);outline-offset:3px}}
#g3-swipe .g3-ib{width:44px;height:44px}
.sw-round small{font-size:13px}
.sw-modes .g3-opt small,.sw-gift small,.sw-it small,.sw-note,.sw-rank{font-size:13px}
.sw-chip{font-size:14px;display:inline-flex;align-items:center;gap:7px}
.sw-dc{width:9px;height:9px;border-radius:50%;background:var(--dc);box-shadow:0 0 8px color-mix(in srgb,var(--dc) 70%,transparent)}
.sw-poll h4,.sw-rev h3,.sw-ring span{font-size:13px}
.sw-modes .g3-opt b{display:inline-flex;align-items:center;gap:7px}
.sw-mrow .g3-btn,.sw-rank{display:inline-flex;align-items:center;gap:7px}
.sw-sk{display:flex;gap:5px;padding:7px 10px;border-radius:999px;background:rgba(10,12,24,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.sw-sk i{width:16px;height:16px;border-radius:50%;position:relative;background:rgba(60,14,22,.8);box-shadow:inset 0 0 0 1.5px rgba(160,165,180,.45)}
.sw-sk i::before,.sw-sk i::after{content:'';position:absolute;left:3px;right:3px;top:7px;height:2px;border-radius:1px;background:rgba(170,175,190,.6);transform:rotate(45deg)}
.sw-sk i::after{transform:rotate(-45deg)}
.sw-sk i.on{background:radial-gradient(circle at 40% 35%,#ff8a9a,#e8123a 60%,#8a0820);box-shadow:0 0 12px rgba(255,40,70,.8)}
.sw-sk i.on::before,.sw-sk i.on::after{background:#fff}
.sw-life{gap:12px;min-height:60px}
.sw-lb{width:56px;height:60px;border-radius:18px;flex-direction:column;gap:1px;font-size:11px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),inset 0 1px 0 rgba(255,255,255,.3),0 8px 20px rgba(0,0,0,.35)}
.sw-lb span{font-size:13px;font-weight:800;line-height:1}
.sw-lb em{font-size:13px;min-width:24px;height:22px;right:-6px;top:-7px}
.sw-lb.z{opacity:1;background:rgba(20,22,32,.55);color:rgba(255,255,255,.45);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.sw-lb.z svg{opacity:.45}
.sw-fb.chip{width:auto;min-width:0;border-radius:999px}
.sw-fb.chip .sw-fbd,.sw-fb.chip .sw-ft,.sw-fb.chip .sw-prog{display:none}
.sw-fb.chip .sw-fh{border:0;padding:8px 16px}
#g3-swipe .g3-toast{top:calc(env(safe-area-inset-top,0px) + 96px)}
.sw-tbar.lo b{font-size:30px;color:#ff4a5c;text-shadow:0 0 18px rgba(255,40,60,.7)}
.sw-tbar.lo{animation:swlo 1s ease-in-out infinite}
@keyframes swlo{50%{transform:translateX(-50%) scale(1.04)}}
.sw-shop .g3-card{display:flex;flex-direction:column;overflow:hidden;max-height:calc(100% - 8px);padding-bottom:0}
.sw-shb{overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1 1 auto;margin:0 -4px;padding:0 4px}
.sw-shf{flex:none;padding:10px 0 calc(env(safe-area-inset-bottom,0px) + 14px);background:linear-gradient(180deg,rgba(14,18,30,0),rgba(14,18,30,.95) 30%)}
.sw-it i{color:#fff}
.sw-gift i svg{width:26px;height:26px}
#g3-swipe .g3-sheet .g3-row .g3-btn.ghost{padding:0 12px;font-size:14px}
#g3-swipe .g3-sheet .g3-btn:focus:not(:focus-visible){outline:none;box-shadow:none}
#g3-swipe .g3-stars i:not(.on){opacity:1;background:transparent;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}
.sw-rbody{-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 28px),transparent)}
@media (max-aspect-ratio:4/5) and (max-height:700px){.sw-modes .g3-opt small{display:none}.sw-modes .g3-opt{min-height:46px!important}.sw-lcard{font-size:26px!important}.sw-play{min-height:52px!important}.sw-play small{display:none}}
.sw-mrow .g3-btn{white-space:nowrap}
@media (max-aspect-ratio:4/5){.sw-mp{gap:8px;padding-top:12px}.sw-lcard{font-size:30px;margin:4px 0 0}.sw-logo small{display:none}.sw-play{min-height:58px}.sw-modes .g3-opt{min-height:54px;padding:8px}}
@media (max-height:500px) and (min-aspect-ratio:6/5){
 .sw-menu{justify-content:flex-start;align-items:stretch;padding:8px 0 8px max(64px,env(safe-area-inset-left,0px))}
 .sw-mp{width:min(430px,52%);max-height:100%;overflow-y:auto;border-radius:22px;border-bottom:1px solid rgba(255,255,255,.12);padding:10px 12px;gap:7px}
 .sw-logo small{display:none}.sw-lcard{font-size:24px;margin:2px 0 0;padding:6px 14px 8px}
 .sw-play{min-height:50px}.sw-play b{font-size:18px}.sw-modes .g3-opt{min-height:46px;padding:6px}
 .sw-decks{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.sw-chip{min-height:44px;padding:0 8px;justify-content:center}
 .sw-bottom{padding-bottom:8px;gap:0}.sw-ans{width:min(460px,calc(100% - 180px))}.sw-ab,.sw-tapnote{height:50px}
 .sw-life{position:absolute;left:max(10px,env(safe-area-inset-left,0px));bottom:8px;flex-direction:column;gap:10px}
 .sw-mid{top:calc(env(safe-area-inset-top,0px) + 8px)}.sw-tbar{top:calc(env(safe-area-inset-top,0px) + 14px);width:min(360px,calc(100% - 300px))}
 #g3-swipe .g3-toast{top:auto;bottom:70px}
 .sw-fb{bottom:66px;left:auto;right:10px;transform:translate(0,24px);width:min(300px,34%)}.sw-fb.on{transform:none}
}
@media (min-aspect-ratio:4/3) and (min-width:900px){.sw-decks{display:grid;grid-template-columns:repeat(2,1fr)}.sw-chip{justify-content:center;padding:0 8px}}
`;
    function css() { if (D.getElementById('g3-swipe-css')) return; const s = D.createElement('style'); s.id = 'g3-swipe-css'; s.textContent = CSS; D.head.appendChild(s); }
    const el = (t, c, h) => G3.ui.el(t, c, h), esc = (s) => G3.ui.esc(s);

    function buildHUD() {
        const root = S.root, U = S.ui = {};
        const pause = el('button', 'g3-ib', G3.ui.ICON.pause); pause.setAttribute('aria-label', 'Pause'); pause.onclick = () => { G3.sfx.tap(); doPause(); }; U.pauseB = pause;
        const tb = G3.ui.topbar(root, [{ k: 'score', icon: ICO.star, v: 0 }, { k: 'streak', icon: ICO.fire, v: 0 }], () => close(false), { extra: [pause] });
        U.tb = tb; U.score = tb.pills.score; U.streak = tb.pills.streak;
        const mu = el('span', 'sw-mul', ''); U.streak.el.appendChild(mu); U.mul = mu;
        U.redv = el('div', 'sw-redv'); root.appendChild(U.redv);
        U.mid = el('div', 'sw-mid', '<div class="sw-round"><small>Round</small><b>1/3</b></div><div class="sw-dots" aria-hidden="true"></div><div class="sw-sk" role="img" aria-label="Strikes: 0 of 3"><i></i><i></i><i></i></div>');
        root.appendChild(U.mid); U.rSmall = U.mid.querySelector('small'); U.rName = U.mid.querySelector('.sw-round b'); U.dots = U.mid.querySelector('.sw-dots'); U.sk = U.mid.querySelector('.sw-sk');
        U.tbar = el('div', 'sw-tbar', '<i></i><b>30s</b>'); U.tbar.setAttribute('aria-hidden', 'true'); root.appendChild(U.tbar); U.sec = U.tbar.querySelector('b');
        U.fb = el('div', 'sw-fb'); U.fb.setAttribute('role', 'status'); U.fb.setAttribute('aria-live', 'polite'); root.appendChild(U.fb);
        U.poll = el('div', 'sw-poll'); root.appendChild(U.poll);
        U.bottom = el('div', 'sw-bottom', '<div class="sw-life"></div><div class="sw-ans"><button class="sw-ab sw-no" aria-label="Wrong (left arrow)">' + ICO.left + 'WRONG</button><button class="sw-ab sw-yes" aria-label="Real (right arrow)">REAL' + ICO.right + '</button></div>');
        root.appendChild(U.bottom); U.life = U.bottom.querySelector('.sw-life');
        const no = U.bottom.querySelector('.sw-no'), yes = U.bottom.querySelector('.sw-yes'); U.no = no; U.yes = yes;
        no.addEventListener('pointerdown', (e) => { e.preventDefault(); G3.sfx.unlock(); answerBtn(false); });
        yes.addEventListener('pointerdown', (e) => { e.preventDefault(); G3.sfx.unlock(); answerBtn(true); });
        no.addEventListener('click', (e) => { if (e.detail === 0) answerBtn(false); }); yes.addEventListener('click', (e) => { if (e.detail === 0) answerBtn(true); });
        U.menu = el('div', 'sw-menu'); root.appendChild(U.menu);
        /* drag + tap on the 3D canvas */
        const cv = G.st.canvas;
        cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
        S.onKey = onKey; W.addEventListener('keydown', onKey); root.addEventListener('pointerdown', () => { if (S) S.ptr = true; }, true);
    }
    function barSet() {
        const U = S.ui; if (!U || !U.tbar) return; U.tbar.style.setProperty('--p', clamp(S.time / Math.max(30, S.timeMax), 0, 1).toFixed(4));
        const n = Math.ceil(Math.max(0, S.time)); if (U._sec !== n) { U._sec = n; U.sec.textContent = n + 's'; U.tbar.classList.toggle('lo', n <= 10); }
    }
    /* "+100" that springs out of the card */
    function ptsFloat(x, y, big, small) {
        const e = el('div', 'sw-pts', esc(big) + (small ? '<small>' + esc(small) + '</small>' : '')); S.root.appendChild(e);
        const tr = (s, dy) => 'translate(' + x.toFixed(1) + 'px,' + (y + dy).toFixed(1) + 'px) translate(-50%,-50%) scale(' + s + ')';
        if (G3.REDUCED) e.animate([{ opacity: 0, transform: tr(1, 0) }, { opacity: 1, transform: tr(1, 0), offset: .2 }, { opacity: 0, transform: tr(1, 0) }], { duration: 900, fill: 'forwards' });
        else e.animate([{ opacity: 0, transform: tr(.6, 10) }, { opacity: 1, transform: tr(1.15, -14), offset: .22 }, { opacity: 1, transform: tr(1, -22), offset: .34 }, { opacity: 1, transform: tr(1, -60), offset: .75 }, { opacity: 0, transform: tr(.96, -90) }], { duration: 1050, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
        setTimeout(() => e.remove(), 1100);
    }
    function pop(e) { if (!e || G3.REDUCED) return; const sp = G3.spring(1.45, 'bouncy').to(1), k = []; for (let i = 0; i <= 30; i++) { k.push({ transform: 'scale(' + sp.x.toFixed(3) + ')' }); sp.step(1 / 60); } e.animate(k, { duration: 500, easing: 'linear' }); }
    function hud() {
        if (!S || !S.ui) return; const U = S.ui, R = S.round, d = SD(), light = R === 2, pu = S.kind !== 'daily';
        U.score.set(fmt(S.score)); U.streak.set(S.streak); const m = mult(); U.mul.textContent = m > 1 ? '×' + m : ''; U.streak.el.classList.toggle('sw-pill-hot', m > 1);
        U.rSmall.textContent = (S.kind === 'daily' ? 'Daily · ' : S.kind === 'practice' ? 'Practice · ' : '') + 'Round';
        U.rName.textContent = Math.max(1, R + 1) + '/3';
        let dh = ''; if (R >= 0 && R < 2 && S.eps) { const n = S.eps[R].length; for (let i = 0; i < n; i++) dh += '<i class="' + (S.rres[i] === true ? 'g' : S.rres[i] === false ? 'b' : i === S.qi - 1 && S.mode === 'play' ? 'c' : '') + '"></i>'; }
        if (U._dh !== dh) { U._dh = dh; U.dots.innerHTML = dh; }
        const skOn = S.kind !== 'practice' && R >= 0 && R < 2; U.sk.style.display = skOn ? '' : 'none';
        if (U._sk !== S.strikes) { U._sk = S.strikes; U.sk.setAttribute('aria-label', 'Strikes: ' + S.strikes + ' of 3'); U.sk.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < S.strikes)); }
        U.mid.style.opacity = light ? '0' : '1'; U.tbar.classList.toggle('on', light && (S.mode === 'play' || S.mode === 'intro'));
        if (G && G.con && S._plate !== S.score) { S._plate = S.score; drawPlate(G.con.userData.plate, fmt(S.score), '#ffb23f'); }
        if (S.streak > (S._stk || 0)) pop(U.streak.el); S._stk = S.streak;
        S.root.classList.toggle('sw-r1', R === 1);
        /* lifelines */
        const lb = (cls, ic, n, lab, f, short) => { const b = el('button', 'sw-lb' + (n ? '' : ' z'), SV[ic] + '<span>' + esc(short) + '</span><em>×' + n + '</em>'); b.setAttribute('aria-label', lab + ' (' + n + ' left)'); if (!n) b.setAttribute('aria-disabled', 'true'); b.onclick = () => { G3.sfx.tap(); f(); }; return b; };
        U.life.textContent = '';
        if (R !== 1) U.life.appendChild(lb('', 'people', S.aud, 'Ask the audience', audience, 'Audience')); else U.life.appendChild(lb('', 'search', S.hint, 'Hint', hint, 'Hint'));
        if (pu) U.life.appendChild(lb('', 'skip', d.inv.skip || 0, 'Skip', skip, 'Skip'));
        if (pu && light) U.life.appendChild(lb('', 'clock', d.inv.time || 0, 'Add 10 seconds', addTime, '+10s'));
        if (pu && (d.inv.save || 0) > 0 && S.kind !== 'practice' && R < 2) { const b = lb('', 'shield', d.inv.save, 'Second chance (used automatically)', () => G3.ui.toast(S.root, 'Cancels your next strike automatically'), 'Shield'); U.life.appendChild(b); }
    }
    function playUI(on) {
        const U = S.ui; [U.mid, U.bottom].forEach((e) => { e.style.display = on ? '' : 'none'; });
        U.tb.pills.score.el.style.display = U.tb.pills.streak.el.style.display = on ? '' : 'none'; U.pauseB.style.display = on ? '' : 'none';
        if (!on) { U.tbar.classList.remove('on'); fbHide(); U.poll.classList.remove('on'); }
        requestAnimationFrame(() => { if (S) { S.root.style.setProperty('--fbb', (U.bottom.offsetHeight + 12) + 'px'); layout(); } });
    }
    function fbShow(good, c, delay, btn, chip) {
        const U = S.ui, pr = S.kind === 'practice', R = S.round;
        U.fb.className = 'sw-fb on ' + (good ? 'good' : 'bad') + (chip ? ' chip' : '');
        U.fb.innerHTML = '<div class="sw-fh"><i aria-hidden="true">' + (good ? '✓' : '✕') + '</i><b>' + (good ? (R === 1 ? 'You found it!' : 'Correct!') : R === 1 ? 'Not that word' : 'Not quite') + '</b></div><div class="sw-fbd">' +
            (c.ok ? '<span class="fx">This sentence is correct.</span>' : '<span class="fx">✓ ' + esc(c.fix) + '</span>' + (c.why ? '<small>' + esc(c.why) + '</small>' : '')) + '</div>' +
            (btn ? '<div class="sw-ft"><button class="sw-next">Next ›</button></div>' : '') + (delay ? '<u class="sw-prog"><s style="animation-duration:' + delay + 'ms"></s></u>' : '');
        if (btn) { const b = U.fb.querySelector('.sw-next'); b.onclick = () => { G3.sfx.tap(); next(); }; if (pr) setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) { } }, 50); }
        if (chip) { clearTimeout(U._chipT); U._chipT = setTimeout(() => { if (S && S.ui && U.fb.classList.contains('chip')) fbHide(); }, 700); }
        if (S.card && S.card.st !== 'fly') liftCard(S.card);
    }
    /* keep the card clear of the feedback sheet: lift it and, if needed, scale it down */
    function liftCard(k) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!S || !G || S.card !== k || !S.ui.fb.classList.contains('on')) return;
            const fr = S.ui.fb.getBoundingClientRect(), rr0 = S.root.getBoundingClientRect(), cardH = G.cardPx * G.dims.CH / G.dims.CW, cy = G.topH + G.availH / 2;
            const over = cy + cardH / 2 - (fr.top - rr0.top) + 22; if (over <= 0) return;
            const top = (S.ui.mid.getBoundingClientRect().bottom - rr0.top) + 6, room = Math.max(0, cy - cardH / 2 - top);
            let sc = 1, sh = Math.min(over, room); if (over > room) { sc = Math.max(.55, (fr.top - rr0.top - 22 - top) / cardH); sh = (cy - top) - cardH * sc / 2; }
            k.y.to(sh * G.wpp); k.sc.to(sc);
        }));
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
        if (!S) return; G3.sfx.unlock(); S.lastIn = S.time3;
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
            const dir = dr.dx > 0 ? 1 : -1; flyCard(k, dir, Math.abs(dr.v) * G.wpp, (dir > 0) !== S.cur.ok, true); judge(dir > 0);
        } else { k.st = 'idle'; k.x.to(0); k.x.v = dr.v * G.wpp * .3; k.rz.to(0); k.ry.to(0); k.y.to(0); k.sc.to(1); }
    }
    function canJudgeDrag() { return S.mode === 'play' && !S.paused && !S.busy && S.cur && S.round !== 1; }
    function answerBtn(real) {
        if (!canJudge()) return; const k = S.card, b = real ? S.ui.yes : S.ui.no; S.lastIn = S.time3;
        b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 140);
        k.amt = 1; k.side = real ? 1 : -1; flyCard(k, real ? 1 : -1, 11, real !== S.cur.ok, true); judge(real);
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
        if (!S) return; S.lastIn = S.time3; S.ptr = false;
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
        Object.assign(S, { mode: 'intro', eps, round: -1, qi: 0, score: 0, streak: 0, best: 0, n: 0, ok: 0, strikes: 0, review: [], gems: 0, aud: 1, hint: 1, time: 30, timeMax: 30, busy: false, cur: null, waitNext: false, usedHint: false, paused: false, rres: [], lastIn: S.time3, fx: null, slump: 0, _stk: 0 });
        G.cards.forEach((k) => { if (k.st !== 'none') flyCard(k, 1, 8); });
        S.ui.menu.classList.remove('on'); playUI(true); hud(); nextRound();
    }
    function nextRound() {
        S.round++; S.qi = 0; S.cur = null; S.rres = []; if (S.round > 2) { over(true); return; }
        S.mode = 'intro'; const R = ROUNDS[S.round]; hud(); fbHide(); layout(); G3.sfx.coin(); S.cheer = 1.2; applause(.6);
        S.wallTxt = { top: 'ROUND ' + (S.round + 1) + ' OF 3', big: R.n.toUpperCase(), sub: S.round === 2 ? '30 SECONDS' : '', live: 1 };
        slam('Round ' + (S.round + 1) + ' of 3', R.n, R.d);
        if (S.round === 2) { S.time = 30; S.timeMax = 30; barSet(); }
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
        S.review.push({ c, good }); S.rres.push(good); after(good, c);
    }
    function tap(i) {
        if (S.mode !== 'play' || S.busy || !S.cur || S.round !== 1) return; const c = S.cur, sp = c.span, k = S.card; S.busy = true; S.n++;
        const good = sp && i >= sp.a && i <= sp.b;
        k.wst = {}; if (sp) for (let j = sp.a; j <= sp.b; j++) k.wst[j] = 1; k.wst[i] = good ? 2 : 3; k.dim = null; k.st = 'hold'; drawFace(k);
        k.sc.v = good ? 1.6 : 0; if (!good) { k.rz.v = 2.4; k.shk = .24; } k.amt = 1; k.side = good ? 1 : -1; k.ink = 0;
        if (good) right(c, S.usedHint ? 150 : 250); else wrongA(c);
        S.usedHint = false; S.review.push({ c, good }); S.rres.push(good); after(good, c);
    }
    function right(c, base) {
        const before = mult();
        S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); const m = mult(), pts = base * m; S.score += pts; S.gems = (S.gems || 0) + 1; SD().gems++;
        G3.sfx.ok(); ding(); applause(S.round === 2 ? .6 : 1); S.cheer = 1.1; G3.buzz(14);
        stageFx('good'); G.hostP.act = 'yay'; G.hostP.at = 0; G.conP.act = 'yay'; G.conP.at = 0;
        const at = G.anchor.position, ex = (S.lastDir || 0) * (G.dims ? G.dims.CW * .6 : 1.5);
        confetti(at, S.round === 2 ? 50 : 120, 'cannon'); confetti({ x: at.x + ex, y: at.y + .2, z: at.z - .3 }, S.round === 2 ? 18 : 40, 'burst');
        const sp = G.st.toScreen(G.tmpV.copy(at)), pt = '+' + pts, ms = m > 1 ? '×' + m : '';
        if (S.round === 1) { const yy = Math.max(96, G.topH - 20); setTimeout(() => { if (S) ptsFloat(sp.x, yy, pt, ms); }, 650); } else ptsFloat(sp.x, Math.max(G.topH + 30, sp.y), pt, ms);
        if (m > before) { G3.ui.toast(S.root, 'Streak ×' + m + '!', 1300); G3.sfx.coin(); }
        if (S.streak % 5 === 0) { confetti(at, 150, 'rain'); G3.sfx.win(); }
    }
    function wrongA() {
        const pr = S.kind !== 'practice' && S.round < 2; S.streak = 0; buzzer(); G3.sfx.bad(); G3.buzz([30, 40, 30]);
        stageFx('bad'); G.st.shake(.18); S.slump = .5; G.hostP.act = 'doh'; G.hostP.at = 0; G.conP.act = 'doh'; G.conP.at = 0;
        if (pr) {
            if (useItem(SD(), 'save')) G3.ui.toast(S.root, 'Second chance used: no strike', 1600);
            else { S.strikes++; G.strikeLight.intensity = 22; const sl = G.strikes[S.strikes - 1]; if (sl) { sl.pop.v = 16; if (G.strikeUnit.visible) { sl.g.getWorldPosition(G.tmpV); G3.fx.sparks(G.st, { x: G.tmpV.x, y: G.tmpV.y, z: G.tmpV.z }, 0xff5a6a, 30); } } }
        }
    }
    function after(good, c) {
        hud(); const pr = S.kind === 'practice', L = S.round === 2;
        if (S.strikes >= 3) { fbShow(good, c, 0, false); later(1600, () => over(false)); return; }
        const delay = pr ? 0 : L ? (good ? 230 : 1300) : (!good || c.why) ? 3500 : (c.ok ? 1300 : 2200);
        fbShow(good, c, L ? 0 : delay, !L && (pr || !good || !!c.why), L && good);
        S.waitNext = true; const tok = S.adv = {};
        if (delay) later(delay, () => { if (S && S.adv === tok && S.waitNext) next(); });
    }
    function next() { if (!S.waitNext) return; S.waitNext = false; S.adv = null; fbHide(); if (S.strikes >= 3) return; nextQ(); }
    function press(real) { const b = real ? G.btnY : G.btnN; b.position.y = 1.18; b.material.emissiveIntensity = 3; G.conP.press = .3; G.conP.pside = real ? 1 : -1; S.lastDir = real ? 1 : -1; }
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
        S.time += 10; S.timeMax = Math.max(S.timeMax, S.time); G3.sfx.coin(); G3.ui.toast(S.root, '+10 seconds', 1000); hud();
    }
    function doPause() {
        if (!S || S.mode !== 'play' && S.mode !== 'intro' || S.paused) return; S.paused = true; if (S.drag) { S.drag = null; if (S.card && S.card.st === 'drag') { S.card.st = 'idle'; S.card.x.to(0); S.card.rz.to(0); S.card.ry.to(0); } }
        S.root.classList.add('sw-paused');
        const p = el('div', 'sw-pause', '<div class="g3-card" role="dialog" aria-modal="true" aria-label="Paused"><h2>Paused</h2><p>The show waits for you.</p><div class="g3-row"></div></div>'); S.ui.pause = p;
        const row = p.querySelector('.g3-row');
        [['Resume', 'pri', resume], ['Restart episode', 'ghost', () => { resume(); go(S.kind); }], ['Back to menu', 'ghost', () => { resume(); menu(); }]].forEach(([t, c, f]) => { const b = el('button', 'g3-btn ' + c, esc(t)); b.onclick = () => { G3.sfx.tap(); f(); }; row.appendChild(b); });
        S.pauseRet = D.activeElement;
        p.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const bs = [...row.querySelectorAll('button')], i = bs.indexOf(D.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); });
        S.root.appendChild(p); requestAnimationFrame(() => { p.classList.add('on'); row.firstChild.focus({ preventScroll: true }); });
    }
    function resume() { if (!S || !S.paused) return; S.paused = false; S.root.classList.remove('sw-paused'); const p = S.ui.pause; S.ui.pause = null; if (p) { p.classList.remove('on'); setTimeout(() => p.remove(), 220); } const rf = S.pauseRet; S.pauseRet = null; try { if (rf && rf.isConnected && rf.focus) rf.focus({ preventScroll: true }); } catch (e) { } }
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
        if (done) { S.cheer = 3; applause(1.3); later(500, () => applause(1)); const at = G.anchor.position; confetti(at, 200, 'rain'); confetti(at, 120, 'cannon'); stageFx('good'); G.hostP.act = 'yay'; G.hostP.at = 0; G.conP.act = 'yay'; G.conP.at = 0; }
        else { stageFx('bad'); S.slump = .6; G.hostP.act = 'doh'; G.hostP.at = 0; }
        playUI(false);
        const again = S.kind === 'daily' ? 'show' : S.kind;
        const res = G3.ui.result(S.root, {
            stars, title: done ? "That's the show!" : 'Three strikes', text: 'Rank: ' + rank(S.score) + (S.fin ? ' · finale bonus +' + S.fin : ''),
            stats: [[S.ok + '/' + S.n, 'Correct'], [acc + '%', 'Accuracy'], [String(S.best), 'Best streak']],
            buttons: [{ t: 'Play again', pri: 1, on: () => go(again) }, { t: 'Menu', ghost: 1, on: () => menu() }]
        });
        const card = res.el.querySelector('.g3-card'), h2 = card.querySelector('h2'), sc = el('div', 'sw-score', '0'); card.insertBefore(sc, h2);
        if (isBest) card.insertBefore(el('div', '', '<span class="sw-best">New best</span>'), h2);
        const er = el('div', 'sw-earn', '<span>+0</span> ' + SV.gem + ' <small>You have ' + fmt(d.gems) + '</small>'); card.insertBefore(er, card.querySelector('.g3-row'));
        if (wrong.length) { const rv = el('div', 'sw-rev', '<h3>Learn from your mistakes</h3>' + wrong.map((r) => '<div><s>' + esc(r.c.s) + '</s><b>' + (r.c.ok ? 'This sentence is correct.' : '✓ ' + esc(r.c.fix)) + '</b>' + (r.c.why ? '<small>' + esc(r.c.why) + '</small>' : '') + '</div>').join('')); card.insertBefore(rv, card.querySelector('.g3-row')); }
        else if (S.n) card.insertBefore(el('p', '', 'No mistakes. Perfect!'), card.querySelector('.g3-row'));
        const shb = el('button', 'g3-btn ghost', 'Challenge a friend'); shb.onclick = (e) => { e.stopPropagation(); G3.sfx.tap(); share(); }; card.querySelector('.g3-row').appendChild(shb);
        /* scrolling body + sticky footer */
        const rb = el('div', 'sw-rbody'), row = card.querySelector('.g3-row'); [...card.children].forEach((ch) => { if (ch !== row) rb.appendChild(ch); }); card.insertBefore(rb, row);
        S.cu = { t: G3.REDUCED ? 9 : -.35, els: [[sc, S.score, ''], [er.firstChild, S.gems, '+']] };
        S.res = res; setTimeout(() => { if (S && S.ptr && D.activeElement && card.contains(D.activeElement)) D.activeElement.blur(); }, 340);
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
        playUI(false); S.wallTxt = { attract: 1, live: 1 };
        const d = SD(), dd = d.daily[dayKey()], best = d.best.show || d.best.blitz || 0;
        const decks = [['mix', 'Mixed']].concat(Object.keys(DECKS).map((k) => [k, DECKS[k].n]));
        S.ui.menu.innerHTML = '<div class="sw-mp"><div class="sw-logo"><small>Tonight on LunaRise</small><br><h1 class="sw-lcard" aria-label="Real or Wrong?"><span class="r">REAL</span><i>or</i><span class="w">WRONG?</span></h1></div>' +
            '<button class="g3-btn pri sw-play" data-go="show"><b>Play the show</b><small>3 rounds · 3 strikes · best ' + fmt(best) + '</small></button>' +
            '<div class="sw-modes"><button class="g3-opt" data-go="daily"><b>' + SV.cal + 'Daily show</b><small>' + (dd ? 'Done · ' + fmt(dd.score) : 'New today') + '</small></button><button class="g3-opt" data-go="practice"><b>' + SV.cap + 'Practice</b><small>No strikes, full notes</small></button></div>' +
            '<div class="sw-decks" role="group" aria-label="Topic">' + decks.map(([k, n]) => '<button class="sw-chip' + (S.deck === k ? ' on' : '') + '" data-deck="' + k + '" aria-pressed="' + (S.deck === k) + '" style="--dc:' + (k === 'mix' ? '#ffffff' : deckCol(k)) + '"><i class="sw-dc"></i>' + esc(n) + '</button>').join('') + '</div>' +
            '<div class="sw-mrow"><button class="g3-btn ghost sw-shopb">' + SV.cart + 'Shop · <span class="sw-gem">' + SV.gem + ' ' + fmt(d.gems) + '</span></button><span class="sw-rank">' + SV.trophy + 'Rank <b>' + esc(rank(Math.max(d.best.show || 0, d.best.blitz || 0))) + '</b></span></div></div>';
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
        p.innerHTML = '<div class="g3-card" role="dialog" aria-modal="true" aria-label="Show shop"><div class="sw-sh-h"><h2>Show shop</h2><div class="sw-bal">' + SV.gem + ' ' + fmt(coins) + '</div></div><div class="sw-shb">' +
            '<button class="sw-gift ' + (giftOk ? '' : 'off') + '"><i>' + SV.gift + '</i><span><b>' + (giftOk ? 'Free daily gift' : 'Gift collected today') + '</b><small>' + (giftOk ? 'Tap to open: +' + GIFT + ' gems' : 'Come back tomorrow for a new gift') + '</small></span></button>' +
            '<div class="sw-tabs">' + SHOP.map((t, i) => '<button class="' + (i === S.shopTab ? 'on' : '') + '" data-tab="' + i + '">' + esc(t.n) + '</button>').join('') + '</div><p class="sw-note">' + esc(T.note) + '</p>' +
            '<div class="sw-grid">' + T.items.map((it) => { const have = d.inv[it.id] || 0, o = it.kind === 'look' && own(it), u = it.kind === 'look' && on(it), price = it.p ? SV.gem + ' ' + it.p : 'Free'; return '<button class="sw-it' + (u ? ' on' : '') + '" data-it="' + it.id + '"><i style="' + (it.bg ? 'background:' + it.bg : '') + '">' + SV[it.ic] + '</i><b>' + esc(it.n) + '</b><small>' + esc(it.d) + '</small><em>' + (it.kind === 'look' ? (u ? '✓ Using' : o ? 'Use' : price) : price) + '</em>' + (it.kind === 'use' ? '<u>×' + have + '</u>' : '') + '</button>'; }).join('') + '</div>' +
            '<p class="sw-note">Earn a gem for every right answer, 10 for the daily show and 5 for a new best score.</p></div><div class="sw-shf"><button class="g3-btn">Back</button></div></div>';
        p.querySelector('.sw-gift').onclick = () => { if (d.gift === today) { G3.sfx.tap(); G3.ui.toast(S.root, 'Your next gift is ready tomorrow'); return; } d.gift = today; d.gems = (d.gems || 0) + GIFT; G3.sfx.win(); G3.ui.toast(S.root, '+' + GIFT + ' gems!'); confetti({ x: 0, y: 3, z: 3 }, 80, 'burst'); save(); shop(S.shopTab); };
        p.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { G3.sfx.tap(); shop(+b.dataset.tab); }; });
        p.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => shopAct(b.dataset.it); });
        p.querySelector('.g3-btn').onclick = () => { G3.sfx.tap(); p.classList.remove('on'); setTimeout(() => p.remove(), 220); menu(); };
    }
    function shopAct(id) {
        const d = SD(), it = SHOP.reduce((a, t) => a || t.items.find((x) => x.id === id), null); if (!it) return;
        const coins = d.gems || 0, need = (n) => { G3.sfx.bad(); G3.ui.toast(S.root, 'You need ' + (n - coins) + ' more gems'); };
        if (it.kind === 'look') {
            const owned = !it.p || d.own.indexOf(it.id) >= 0;
            if (owned) { if ((d.eq.card || 'classic') === it.id) return; G3.sfx.tap(); }
            else { if (coins < it.p) return need(it.p); d.gems = coins - it.p; d.own.push(it.id); G3.sfx.win(); G3.ui.toast(S.root, it.n + ' unlocked!'); }
            d.eq.card = it.id; applyTheme();
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); G3.ui.toast(S.root, 'You can hold up to ' + it.max); return; }
            if (coins < it.p) return need(it.p); d.gems = coins - it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); G3.ui.toast(S.root, it.n + ' +1', 1200);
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
        const g0 = G; try { if (g0) await G3.env(g0.st, 'studio', { background: false, intensity: .6 }); } catch (e) { }
        if (!S || S.root !== root || !G) return;
        buildHUD(); stopLoad();
        S.offHide = G3.ui.onHide ? G3.ui.onHide(() => { if (S && (S.mode === 'play' || S.mode === 'intro') && !S.paused) doPause(); }) : null;
        if (opts && opts.deck && (opts.deck === 'mix' || DECKS[opts.deck])) S.deck = opts.deck;
        menu();
        if (opts && opts.kind && /^(show|daily|practice)$/.test(opts.kind)) go(opts.kind);
    }
    function close(fromPop) {
        if (!S) return; const s = S; S = null;
        W.removeEventListener('popstate', onPop); if (s.onKey) W.removeEventListener('keydown', s.onKey); try { if (s.offHide) s.offHide(); } catch (e) { }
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
