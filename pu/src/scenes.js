/* Parallel Universe: the airport conversations. Each scene is a real person with a job, facts they never contradict,
   steps they follow one at a time, and items the learner hands over or actions they take (chips).
   The AI plays the person from `sys`; without AI the scene plays from `steps`, so the lesson always goes on. */

const J = 'Reply with JSON only: {"say":"your spoken reply","uz":"natural Uzbek translation of say","expr":"polite|smile|think|sorry|surprised|neutral","step":<the step number your reply is on>,"need":"%NEEDS%","hint":"one natural reply the passenger could say next, at their level","hint_uz":"Uzbek translation of hint","fix":null or {"wrong":"the passenger\'s exact words with a real English mistake","right":"the corrected words","uz":"very short Uzbek explanation"}%EXTRA%}';
const RULES = 'RULES: 1–2 short spoken sentences per reply (max 32 words), one question at a time, stay in character, never mention AI, apps or lessons. Do not teach or correct like a teacher; reply naturally and, if useful, repeat the right form in your answer. If the passenger is lost, says they do not understand, or writes in Uzbek or Russian, say it again more simply and slowly in English. If they go off topic, answer briefly and come back to the step. A passenger may answer several steps at once: accept and move on. Items in square brackets like "[shows boarding pass]" are things the passenger does.';
const adapt = level => `You are talking face to face with a passenger who is learning English (level ${level}). Adapt: A1–A2 very short simple sentences; B1–B2 natural but clear; C1–C2 fully natural.`;
const json = (needs, extra) => J.replace('%NEEDS%', needs).replace('%EXTRA%', extra || '');

/* ---------------- 1. check-in with Emily ---------------- */
const checkin = {
    id: 'checkin', who: 'emily', npc: 'emily', name: 'Emily', title: 'Emily · Luna Air check-in', btn: 'Talk to Emily',
    cam: { fwd: .95, side: 1.0, look: -.42 },
    steps: [null,
        { say: 'Good afternoon! Where are you flying to today?', uz: 'Xayrli kun! Bugun qayerga uchyapsiz?', expr: 'smile', hint: "I'm flying to London.", hint_uz: 'Men Londonga uchyapman.', choices: ["I'm flying to London, flight LA 214.", 'London, please.', 'To London Heathrow.'] },
        { say: 'Lovely. May I see your passport, please?', uz: "Juda yaxshi. Pasportingizni ko'rsam bo'ladimi?", expr: 'polite', need: 'passport', hint: 'Sure, here you are.', hint_uz: 'Albatta, mana.', choices: ['Sure, here you are.', 'Here it is.'], remind: { say: 'Sorry, could I have your passport, please?', uz: 'Kechirasiz, pasportingizni bera olasizmi?' } },
        { say: 'Thank you. And do you have your booking reference?', uz: 'Rahmat. Bron raqamingiz bormi?', expr: 'polite', hint: "Yes, it's L R 7 Q 2 K.", hint_uz: 'Ha, u LR7Q2K.', choices: ["Yes, it's LR7Q2K.", 'Yes, LR7Q2K.'] },
        { say: "Perfect, I've found you. How many bags are you checking in today? Could you pop it on the scale for me?", uz: "Ajoyib, sizni topdim. Bugun nechta sumka topshirasiz? Uni tarozi ustiga qo'yib bera olasizmi?", expr: 'smile', need: 'bag', hint: 'Just one suitcase.', hint_uz: 'Faqat bitta chamadon.', choices: ['Just one suitcase.', 'One bag, please.'], remind: { say: 'Could you put your suitcase on the scale, please?', uz: "Chamadoningizni tarozi ustiga qo'ya olasizmi?" } },
        { say: "Ah, I'm afraid it's 24.6 kilos. Your allowance is 23, so you can pay a fifty-dollar excess fee, or move a few things into your hand luggage.", uz: "Afsuski, u 24,6 kilo. Sizga 23 kilo ruxsat etilgan, shuning uchun 50 dollar qo'shimcha to'lov qilasiz yoki bir nechta narsani qo'l yukingizga o'tkazasiz.", expr: 'sorry', need: 'move', hint: "I'll move some things to my hand luggage.", hint_uz: "Ba'zi narsalarni qo'l yukimga o'tkazaman.", choices: ["I'll move some things to my hand luggage.", "OK, I'll pay the fee."] },
        { say: "That's 22.9 now, perfect. Did you pack the bag yourself, and are there any power banks or lithium batteries inside?", uz: "Endi 22,9, ajoyib. Sumkani o'zingiz yig'dingizmi va ichida powerbank yoki litiy batareyalar bormi?", expr: 'polite', hint: 'Yes, I packed it myself. My power bank is in my hand luggage.', hint_uz: "Ha, o'zim yig'dim. Powerbankim qo'l yukimda.", choices: ['Yes, I packed it myself, and no batteries inside.', 'Yes. My power bank is in my backpack.'] },
        { say: 'Great. Would you prefer a window or an aisle seat?', uz: "Zo'r. Deraza yonidagi o'rindiqni afzal ko'rasizmi yoki yo'lak tomondagini?", expr: 'smile', hint: 'A window seat, please.', hint_uz: 'Deraza yonidagisi, iltimos.', choices: ['A window seat, please.', "An aisle seat, if that's possible."] },
        { say: "Here's your boarding pass. Seat 23A, gate B12. Boarding starts at 13:55 and the gate closes at 14:15. Security is straight ahead, through the e-gates. Have a lovely flight!", uz: "Mana boarding talon. 23A o'rindiq, B12 darvoza. Chiqish 13:55 da boshlanadi va darvoza 14:15 da yopiladi. Xavfsizlik nazorati to'g'rida, e-gate'lardan o'tasiz. Parvozingiz yoqimli o'tsin!", expr: 'smile', need: 'boarding_pass', hint: 'Thank you so much. Have a nice day!', hint_uz: "Katta rahmat. Kuningiz yaxshi o'tsin!", choices: ['Thank you so much. Have a nice day!', 'Thanks a lot, bye!'] }
    ],
    endNeed: 'boarding_pass',
    groups: { move: ['move', 'pay'] },
    items: {
        passport: { label: '🛂 Give your passport', text: '[gives passport]', note: 'Siz pasportni berdingiz' },
        bag: { label: '🧳 Put the bag on the scale', text: '[puts bag on the scale]', note: 'Chamadon tarozida', fx: t => t.scale(24.6) },
        move: { label: '🎒 Move things to hand luggage', text: "[moves items] I'll move some things to my hand luggage.", note: "Siz narsalarni qo'l yukiga o'tkazdingiz", fx: t => setTimeout(() => t.scale(22.9), 600) },
        pay: { label: '💳 Pay $50', text: "[pays the fee] I'll pay the fee.", note: "Siz 50$ to'ladingiz" }
    },
    /* without AI: the paid branch skips the weight line, an aisle answer gives seat 23C */
    alt(t, L, text) {
        if (L.step === 6 && t.done.pay && !t.done.move) return Object.assign({}, L, { say: "Thank you, that's paid. Did you pack the bag yourself, and are there any power banks inside?", uz: "Rahmat, to'landi. Sumkani o'zingiz yig'dingizmi va ichida powerbank bormi?" });
        if (L.step === 8 && /aisle/i.test(text)) { t.g.seat = '23C'; return Object.assign({}, L, { say: L.say.replace('23A', '23C'), uz: L.uz.replace('23A', '23C') }); }
        return L;
    },
    onReply(t, L) { if (L.seat && /^(23A|23C|14A)$/.test(L.seat)) t.g.seat = L.seat; },
    sys: (level, name) => `You are Emily Clarke, 29, a check-in agent for Luna Air at desk A 01, LunaRise International Airport. You are from London: warm, professional, efficient, and you speak natural everyday British English like a real agent at work.
${adapt(level)}
FACTS (never contradict): passenger ${name}; Uzbekistan passport FA1234567; booking reference LR7Q2K; flight LA 214 to London Heathrow, today 14:35; economy. Allowance: one checked bag 23 kg and one cabin bag 8 kg. The passenger checks in one suitcase. On the scale it weighs 24.6 kg (1.6 kg over). Options: pay a 50-dollar excess fee, or move items into the cabin bag (it weighs 6.2 kg, so up to 1.8 kg fits); after moving, the suitcase weighs 22.9 kg. Power banks and lithium batteries are not allowed in checked bags (cabin only). Free seats: window 23A, aisle 23C; exit row 14A needs someone who can help in an emergency. Gate B12, boarding 13:55, gate closes 14:15. Then the passenger goes through the e-gates to security and passport control.
STEPS, in order, one per turn, never skip: 1 greet and ask the destination; 2 ask for the passport (wait for "[gives passport]"); 3 confirm the name and ask for the booking reference; 4 ask how many bags and ask them to put it on the scale (wait for "[puts bag on the scale]"); 5 the bag is 24.6 kg: explain the two options and wait for a choice (moving items is "[moves items]"; paying is "[pays the fee]"); 6 security questions: packed it yourself, anything given by someone else, power banks or batteries inside; 7 window or aisle; 8 hand over the boarding pass (need "boarding_pass") with seat, gate B12, boarding 13:55, gate closes 14:15, directions to security, wish a good flight; 9 done (only small talk and goodbye).
${RULES}
${json('none|passport|bag|move|boarding_pass', ',"seat":"23A|23C|14A|null"')}`,
    now: t => `Now: step ${t.step}. Items so far: passport ${t.done.passport ? 'given' : 'not given'}, bag ${t.done.bag ? 'on the scale' : 'not on the scale'}, ${t.done.move ? 'items moved (22.9 kg)' : t.done.pay ? 'fee paid' : 'overweight not solved'}.`,
    stt: "A passenger talking to an airline check-in agent. Booking reference LR7Q2K, London Heathrow, passport, suitcase, window seat. Keep the speaker's own words and mistakes.",
    report: { title: 'Check-in', task: 'an airport check-in role-play with an airline agent', phrases: [{ en: 'Here you are.', uz: 'Mana, oling.' }, { en: "I'd like a window seat, please.", uz: 'Deraza yonidagi joyni xohlayman.' }, { en: "I'll move some things to my hand luggage.", uz: "Ba'zi narsalarni qo'l yukimga o'tkazaman." }, { en: 'What time does boarding start?', uz: 'Chiqish soat nechada boshlanadi?' }] },
    toast: ['Check-in complete ✓', 'Next: scan your boarding pass at the e-gates →']
};

/* ---------------- 2. security with Officer Brooks ---------------- */
const security = {
    id: 'security', who: 'brooks', npc: 'brooks', name: 'Officer Brooks', title: 'Officer Brooks · Security, lane 2', btn: 'Talk to Officer Brooks',
    cam: { fwd: .6, side: 1.1, look: -.25 },
    steps: [null,
        { say: 'Hi there. Can I see your boarding pass, please?', uz: "Salom. Boarding talonni ko'rsam bo'ladimi?", expr: 'polite', need: 'bpass', hint: 'Sure, here it is.', hint_uz: 'Albatta, mana.', choices: ['Sure, here it is.', 'Here you are.'], remind: { say: 'Your boarding pass first, please.', uz: 'Avval boarding talon, iltimos.' } },
        { say: 'Thanks. Any laptops or tablets? Take them out of your bag and put them in a tray, with your liquids.', uz: "Rahmat. Noutbuk yoki planshet bormi? Ularni sumkadan chiqarib, suyuqliklar bilan birga lotokka qo'ying.", expr: 'polite', need: 'tray', hint: 'I have a laptop. Here it is.', hint_uz: 'Menda noutbuk bor. Mana.', choices: ['Yes, I have a laptop.', 'Just a laptop and a small bottle.'], remind: { say: 'Please put your laptop and liquids in the tray.', uz: "Iltimos, noutbuk va suyuqliklarni lotokka qo'ying." } },
        { say: 'Great. Your jacket, belt and phone go in the tray too. Keys and coins as well.', uz: "Zo'r. Kurtka, kamar va telefon ham lotokka. Kalit va tangalar ham.", expr: 'polite', need: 'divest', hint: 'OK. Do I need to take off my shoes?', hint_uz: 'Xo‘p. Oyoq kiyimni ham yechishim kerakmi?', choices: ['OK, done.', 'Everything is in the tray now.'], remind: { say: 'Jacket, belt and phone in the tray, please.', uz: "Kurtka, kamar va telefon lotokka, iltimos." } },
        { say: "Perfect. Now step through the scanner for me. Nice and slow.", uz: "Ajoyib. Endi skanerdan o'ting. Sekin-sekin.", expr: 'smile', need: 'walk', hint: 'OK.', hint_uz: "Xo'p.", choices: ['OK.', 'Like this?'], remind: { say: 'Walk through the scanner, please.', uz: "Skanerdan o'ting, iltimos." } },
        { say: 'Thank you. Is this your bag? I need to take a quick look inside.', uz: "Rahmat. Bu sizning sumkangizmi? Ichiga tezda qarab chiqishim kerak.", expr: 'think', need: 'open', hint: "Yes, it's mine. Go ahead.", hint_uz: 'Ha, meniki. Marhamat.', choices: ["Yes, that's my bag.", "Yes, it's mine. Go ahead."], remind: { say: 'Could you open the bag for me, please?', uz: 'Sumkani ochib bera olasizmi?' } },
        { say: "There's a 500 ml bottle of water in here. Liquids over 100 ml aren't allowed. You can drink it now or throw it away.", uz: "Bu yerda 500 ml suv bor. 100 ml dan ortiq suyuqlik mumkin emas. Uni hozir ichib qo'ying yoki tashlab yuboring.", expr: 'sorry', need: 'water', hint: "Oh, sorry. I'll drink it now.", hint_uz: 'Kechirasiz. Hozir ichib qo‘yaman.', choices: ["Oh, sorry. I'll drink it now.", 'Please throw it away.'] },
        { say: "All good. Next time keep liquids under 100 ml, in one clear one-litre bag. You're all set. Have a good flight!", uz: "Hammasi joyida. Keyingi safar suyuqliklarni 100 ml dan kam qilib, bitta 1 litrlik shaffof paketga soling. Hammasi tayyor. Parvozingiz yaxshi o'tsin!", expr: 'smile', need: 'cleared', hint: 'Thanks, I will. Have a good day!', hint_uz: "Rahmat, shunday qilaman. Kuningiz yaxshi o'tsin!", choices: ['Thanks, I will. Have a good day!', 'Thank you. Bye!'] }
    ],
    endNeed: 'cleared',
    groups: { water: ['drink', 'bin'] },
    items: {
        bpass: { label: '🎫 Show your boarding pass', text: '[shows boarding pass]', note: "Boarding talonni ko'rsatdingiz", fx: t => t.g.sfx('beep') },
        tray: { label: '💻 Laptop + liquids → tray', text: '[puts the laptop and liquids in a tray]', note: "Noutbuk va suyuqlik lotokda", fx: t => t.g.trayRun(0) },
        divest: { label: '🧥 Jacket, belt, phone → tray', text: '[puts jacket, belt and phone in a tray]', note: 'Kurtka, kamar, telefon lotokda', fx: t => t.g.trayRun(1) },
        walk: { label: '🚶 Walk through the scanner', text: '[walks through the scanner]', note: "Skanerdan o'tdingiz", fx: t => t.g.walkThrough(), wait: 3.2 },
        open: { label: '🎒 Open your bag', text: '[opens the bag]', note: 'Sumkani ochdingiz' },
        drink: { label: '🥤 Drink the water', text: "[drinks the water] I'll drink it now.", note: 'Suvni ichdingiz' },
        bin: { label: '🗑 Throw it away', text: '[throws the bottle away] Please throw it away.', note: 'Shishani tashladingiz' }
    },
    sys: (level, name) => `You are Officer Daniel Brooks, 41, a security officer at lane 2 of the security checkpoint, LunaRise International Airport. You are from Chicago: calm, friendly, a bit of dry humour, efficient, and you speak natural everyday American English.
${adapt(level)}
FACTS (never contradict): passenger ${name}, flight LA 214 to London, gate B12, seat ${'%SEAT%'}. Rules: laptops and tablets come out of the bag into a tray; liquids, gels and aerosols up to 100 ml each, all in one clear resealable 1-litre bag, in the tray; jackets, belts, phones, keys and coins go in a tray; shoes stay on today. The passenger walks through the metal detector (it stays green). In the X-ray their cabin bag shows a 500 ml bottle of water: over the limit, so they can drink it here or throw it away. Nothing else is wrong.
STEPS, in order, one per turn, never skip: 1 greet, ask for the boarding pass (wait for "[shows boarding pass]"); 2 ask about laptops and liquids, tray (wait for "[puts the laptop and liquids in a tray]"); 3 jacket, belt, phone, keys in a tray (wait for "[puts jacket, belt and phone in a tray]"); 4 ask them to walk through the scanner (need "walk"; wait for "[walks through the scanner]"); 5 ask if this is their bag, you need to look inside (need "open"); 6 the 500 ml water: explain, drink it or throw it away (need "water"); 7 all clear: the 100 ml rule in a one-litre bag for next time, wish a good flight (need "cleared"); 8 done (only goodbye).
${RULES}
${json('none|bpass|tray|divest|walk|open|water|cleared')}`,
    now: t => `Now: step ${t.step}. Done so far: boarding pass ${t.done.bpass ? 'shown' : 'not shown'}, laptop and liquids ${t.done.tray ? 'in a tray' : 'not yet'}, jacket/belt/phone ${t.done.divest ? 'in a tray' : 'not yet'}, scanner ${t.done.walk ? 'walked through, clear' : 'not yet'}, bag ${t.done.open ? 'opened' : 'not opened'}, water ${t.done.drink ? 'drunk' : t.done.bin ? 'thrown away' : 'still in the bag'}.`,
    stt: "A passenger at airport security talking to a security officer. Laptop, tray, liquids, belt, jacket, scanner, bottle of water. Keep the speaker's own words and mistakes.",
    report: { title: 'Security', task: 'an airport security check role-play with a security officer', phrases: [{ en: 'Do I need to take my laptop out?', uz: 'Noutbukni chiqarishim kerakmi?' }, { en: 'Should I take off my shoes?', uz: 'Oyoq kiyimni yechishim kerakmi?' }, { en: "Sorry, I didn't know.", uz: 'Kechirasiz, bilmagan edim.' }, { en: "I'll throw it away.", uz: 'Uni tashlab yuboraman.' }, { en: 'Is this OK?', uz: "Bu bo'ladimi?" }] },
    toast: ['Security cleared ✓', 'Next: passport control, booth 2 →']
};

/* ---------------- 3. passport control with Officer Kapoor ---------------- */
const passport = {
    id: 'passport', who: 'kapoor', npc: 'kapoor', name: 'Officer Kapoor', title: 'Officer Kapoor · Passport control, booth 2', btn: 'Talk to Officer Kapoor',
    cam: { fwd: .35, side: 1.05, look: -.3 },
    steps: [null,
        { say: 'Good afternoon. Passport and boarding pass, please.', uz: 'Xayrli kun. Pasport va boarding talon, iltimos.', expr: 'neutral', need: 'docs', hint: 'Here you are.', hint_uz: 'Mana, oling.', choices: ['Here you are.', 'Sure, here they are.'], remind: { say: 'Your passport and boarding pass, please.', uz: 'Pasportingiz va boarding taloningiz, iltimos.' } },
        { say: 'Thank you. Where are you travelling to today?', uz: 'Rahmat. Bugun qayerga ketyapsiz?', expr: 'neutral', hint: "I'm going to London.", hint_uz: 'Men Londonga ketyapman.', choices: ["I'm going to London.", 'To London, on flight LA 214.'] },
        { say: 'And what is the purpose of your trip?', uz: 'Safaringizning maqsadi nima?', expr: 'think', hint: "I'm going on holiday.", hint_uz: "Men ta'tilga ketyapman.", choices: ["Tourism. I'm on holiday.", "I'm visiting friends.", "It's a business trip."] },
        { say: 'How long are you staying?', uz: 'Qancha muddat qolasiz?', expr: 'neutral', hint: 'For two weeks.', hint_uz: 'Ikki haftaga.', choices: ['For two weeks.', 'About ten days.'] },
        { say: 'And where will you be staying?', uz: 'Qayerda turasiz?', expr: 'neutral', hint: 'At a hotel in central London.', hint_uz: "Londonning markazidagi mehmonxonada.", choices: ['At a hotel in central London.', 'With a friend in Camden.'] },
        { say: 'All right. Please look at the camera for a moment.', uz: "Yaxshi. Iltimos, bir lahza kameraga qarang.", expr: 'polite', need: 'photo', hint: 'OK.', hint_uz: "Xo'p.", choices: ['OK.', 'Like this?'], remind: { say: 'Just look at the camera, please.', uz: 'Faqat kameraga qarang, iltimos.' } },
        { say: 'Thank you. Everything is in order. Here is your passport. Enjoy your trip!', uz: "Rahmat. Hammasi joyida. Mana pasportingiz. Safaringiz yaxshi o'tsin!", expr: 'smile', need: 'stamp', hint: 'Thank you very much!', hint_uz: 'Katta rahmat!', choices: ['Thank you very much!', 'Thanks, have a nice day!'] }
    ],
    endNeed: 'stamp',
    items: {
        docs: { label: '🛂 Give passport + boarding pass', text: '[gives passport and boarding pass]', note: 'Pasport va talonni berdingiz', fx: t => t.g.sfx('beep') },
        photo: { label: '📷 Look at the camera', text: '[looks at the camera]', note: 'Kameraga qaradingiz', fx: t => t.g.flash() }
    },
    sys: (level, name) => `You are Officer Raj Kapoor, 45, a border officer at passport control booth 2, LunaRise International Airport. You grew up in Delhi: polite, formal, calm and a little serious, with a quick warm smile at the end, and you speak clear Indian English.
${adapt(level)}
FACTS (never contradict): passenger ${name}; Uzbekistan passport FA1234567, valid; flight LA 214 to London Heathrow today at 14:35, gate B12. You do not know the purpose, length or place of stay: ask, and accept any sensible answer (if it is unclear or very short, ask one short follow-up like "A hotel? Which area?"). There is no problem with the passenger.
STEPS, in order, one per turn, never skip: 1 greet, ask for the passport and boarding pass (wait for "[gives passport and boarding pass]"); 2 where are you travelling; 3 purpose of the trip; 4 how long are you staying; 5 where will you stay; 6 look at the camera (need "photo"; wait for "[looks at the camera]"); 7 stamp, give back the passport, everything is in order, enjoy the trip (need "stamp"); 8 done (only goodbye).
${RULES}
${json('none|docs|photo|stamp')}`,
    now: t => `Now: step ${t.step}. Documents ${t.done.docs ? 'given' : 'not given'}, photo ${t.done.photo ? 'taken' : 'not taken'}.`,
    stt: "A passenger at passport control talking to a border officer. London, holiday, two weeks, hotel, business trip, visiting friends. Keep the speaker's own words and mistakes.",
    report: { title: 'Passport control', task: 'a passport control role-play with a border officer', phrases: [{ en: "I'm here on holiday.", uz: "Men bu yerga ta'tilga keldim." }, { en: "I'm staying for two weeks.", uz: 'Ikki haftaga qolaman.' }, { en: "I'll be staying at a hotel.", uz: 'Mehmonxonada turaman.' }, { en: "It's a business trip.", uz: 'Bu xizmat safari.' }, { en: 'Could you repeat that, please?', uz: 'Iltimos, qaytara olasizmi?' }] },
    toast: ['Passport control ✓', 'Next: walk into the departure lounge →']
};

export const SCENES = { checkin, security, passport };
