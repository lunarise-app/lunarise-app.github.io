/* ===== LunaRise Games 2.0 — WORD VOYAGE 3D =====
   A hot-air balloon trip around a real-looking 3D globe. Every stop is a crossword: swipe the letters on the
   compass to fill it. 240 levels in 20 countries (+ endless Voyage+), treasure squares, tailwind, storm crossings,
   bonus words, coins, boosters, a daily puzzle, postcards and passport stamps.
   Puzzles come from the shared Word Voyage engine (WVE / WV_DATA / WV_POOL / WV_DICT in wv-script.js), generated
   exactly as before, and progress lives in state.user.wv with the same shape as the first Word Voyage. */
(function () {
    'use strict';
    if (window.G3G && window.G3G.voyage) return;
    const D = document, Wn = window;
    const TAU = Math.PI * 2, RAD = Math.PI / 180;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
    const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const pick = (a) => a[(Math.random() * a.length) | 0];
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    function seeded(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
    const fmt = (n) => Number(n || 0).toLocaleString('en-US');
    const DB = (() => { try { if (typeof KGDB !== 'undefined' && KGDB && KGDB.get) return KGDB; } catch (e) { } return { get: async () => null, put: async () => { } }; })();

    /* ---------- the route: 20 countries · 4 landmarks · 3 levels each (same data as the old game) ---------- */
    const TRIPS = [
        { id: 'egypt', n: 'Egypt', c: '#e07a4f', iso: '818', ll: [29.98, 31.13], lm: ['Giza', 'Sphinx', 'Nile', 'Red Sea'], f: ['The Great Pyramid of Giza was the tallest human-made structure in the world for more than 3,800 years.', 'The Great Sphinx has the body of a lion and the head of a human.', 'The Nile is one of the longest rivers in the world. It flows north into the Mediterranean Sea.', 'The Red Sea is famous for its colourful coral reefs and tropical fish.'] },
        { id: 'france', n: 'France', c: '#8b5cf6', iso: '250', ll: [48.86, 2.35], lm: ['Eiffel Tower', 'Louvre', 'Seine', 'Provence'], f: ['The Eiffel Tower was finished in 1889 for a world fair in Paris.', 'The Louvre is the most visited art museum in the world and is home to the Mona Lisa.', 'The river Seine flows through the centre of Paris, and dozens of bridges cross it.', 'Provence, in the south of France, is famous for its purple lavender fields.'] },
        { id: 'japan', n: 'Japan', c: '#db5c8e', iso: '392', ll: [35.36, 138.73], lm: ['Mount Fuji', 'Kyoto', 'Sakura', 'Tokyo'], f: ['Mount Fuji is the highest mountain in Japan, about 3,776 metres tall.', 'Kyoto was the capital of Japan for more than a thousand years and has many old temples.', 'In spring, people in Japan meet under cherry trees to enjoy the blossoms. This is called hanami.', 'Tokyo is one of the largest cities in the world.'] },
        { id: 'uzbek', n: 'Uzbekistan', c: '#0e94a8', iso: '860', ll: [39.65, 66.96], lm: ['Registan', 'Bukhara', 'Khiva', 'Chimgan'], f: ['The Registan in Samarkand is a square surrounded by three beautiful madrasahs.', 'Bukhara is more than 2,000 years old and was an important stop on the Silk Road.', 'The old town of Khiva, Itchan Kala, is surrounded by thick clay walls.', 'The Chimgan mountains near Tashkent are popular for hiking in summer and skiing in winter.'] },
        { id: 'italy', n: 'Italy', c: '#c2643a', iso: '380', ll: [41.89, 12.49], lm: ['Colosseum', 'Venice', 'Pisa', 'Amalfi'], f: ['The Colosseum in Rome could hold tens of thousands of people watching games and shows.', 'Venice is built on more than 100 small islands, and people travel by boat on its canals.', 'The Leaning Tower of Pisa started to lean while it was still being built.', 'The Amalfi Coast is famous for colourful villages on steep cliffs above the sea.'] },
        { id: 'uk', n: 'United Kingdom', c: '#3b5ea8', iso: '826', ll: [51.5, -0.12], lm: ['Big Ben', 'Tower Bridge', 'Stonehenge', 'Highlands'], f: ['Big Ben is the name of the great bell inside the clock tower in London.', 'Tower Bridge in London opens in the middle to let tall ships pass.', 'Stonehenge is a circle of huge stones that was built thousands of years ago.', 'The Scottish Highlands are known for mountains, lakes called lochs and wild nature.'] },
        { id: 'usa', n: 'USA', c: '#d9532b', iso: '840', ll: [40.71, -74.0], lm: ['Golden Gate', 'Grand Canyon', 'Liberty', 'Times Square'], f: ['The Golden Gate Bridge in San Francisco is painted a colour called International Orange.', 'The Grand Canyon was carved by the Colorado River over millions of years.', 'The Statue of Liberty was a gift from France to the United States.', 'Times Square in New York is famous for its bright screens and the New Year ball drop.'] },
        { id: 'brazil', n: 'Brazil', c: '#16a34a', iso: '076', ll: [-22.95, -43.21], lm: ['Rio', 'Amazon', 'Iguazu', 'Copacabana'], f: ['Rio de Janeiro is famous for its beaches, mountains and colourful carnival.', 'The Amazon is the largest rainforest on Earth.', 'The Iguazu Falls are made of hundreds of waterfalls on the border of Brazil and Argentina.', 'Copacabana is one of the most famous beaches in the world.'] },
        { id: 'india', n: 'India', c: '#e0862a', iso: '356', ll: [27.17, 78.04], lm: ['Taj Mahal', 'Jaipur', 'Kerala', 'Himalaya'], f: ['The Taj Mahal is a white marble building that Emperor Shah Jahan built in memory of his wife.', 'Jaipur is called the Pink City because many of its old buildings are painted pink.', 'Kerala is known for its backwaters, calm canals and lakes where people travel by houseboat.', 'The Himalayas include Mount Everest, the highest mountain on Earth.'] },
        { id: 'china', n: 'China', c: '#0f8a73', iso: '156', ll: [40.43, 116.57], lm: ['Great Wall', 'Guilin', 'Forbidden City', 'Shanghai'], f: ['The Great Wall of China is a series of walls that together stretch for thousands of kilometres.', 'Guilin is famous for its tall green limestone hills along the Li River.', 'The Forbidden City in Beijing was the home of Chinese emperors for about 500 years.', 'Shanghai is one of the biggest cities in the world and has one of the busiest ports.'] },
        { id: 'turkey', n: 'Türkiye', c: '#e0455d', iso: '792', ll: [41.01, 28.98], lm: ['Cappadocia', 'Istanbul', 'Pamukkale', 'Ephesus'], f: ['In Cappadocia, hot-air balloons fly over strange rock towers at sunrise.', 'Istanbul is a city on two continents, Europe and Asia.', 'Pamukkale means "cotton castle" because its white terraces look like cotton.', 'Ephesus is an ancient city with a famous library building, the Library of Celsus.'] },
        { id: 'greece', n: 'Greece', c: '#1d6fd8', iso: '300', ll: [37.97, 23.73], lm: ['Santorini', 'Acropolis', 'Mykonos', 'Meteora'], f: ['Santorini is famous for its white houses with blue domes and its beautiful sunsets.', 'The Acropolis in Athens is an ancient hill with the Parthenon temple on top.', 'Mykonos is known for its windmills, which once ground wheat into flour.', 'At Meteora, old monasteries stand on top of tall rock pillars.'] },
        { id: 'spain', n: 'Spain', c: '#d9480f', iso: '724', ll: [41.4, 2.17], lm: ['Barcelona', 'Alhambra', 'Madrid', 'Ibiza'], f: ['The Sagrada Família church in Barcelona has been under construction since 1882.', 'The Alhambra in Granada is a palace and fortress famous for its beautiful Islamic art.', 'Madrid is the capital of Spain and is home to the famous Prado Museum.', 'Ibiza is a Spanish island in the Mediterranean Sea, famous for its beaches.'] },
        { id: 'mexico', n: 'Mexico', c: '#15803d', iso: '484', ll: [20.68, -88.57], lm: ['Chichén Itzá', 'Mexico City', 'Cancún', 'Oaxaca'], f: ['Chichén Itzá is an ancient Maya city with a famous step pyramid called El Castillo.', 'Mexico City was built on the site of Tenochtitlan, the old Aztec capital.', 'Cancún is a resort city on the Caribbean coast with white sand beaches.', 'Oaxaca is famous for its food, colourful crafts and traditional festivals.'] },
        { id: 'peru', n: 'Peru', c: '#4d7c3a', iso: '604', ll: [-13.16, -72.55], lm: ['Machu Picchu', 'Cusco', 'Lima', 'Titicaca'], f: ['Machu Picchu is a 15th-century Inca city high in the Andes mountains.', 'Cusco was the capital of the Inca Empire.', 'Lima is the capital of Peru and is famous for its food.', 'Lake Titicaca, between Peru and Bolivia, is one of the highest lakes in the world where boats can travel.'] },
        { id: 'australia', n: 'Australia', c: '#2563eb', iso: '036', ll: [-33.86, 151.21], lm: ['Sydney', 'Uluru', 'Great Barrier Reef', 'Melbourne'], f: ['The roof of the Sydney Opera House looks like huge white sails.', 'Uluru is a giant red sandstone rock in the centre of Australia. It is sacred to the local Aboriginal people.', 'The Great Barrier Reef is the largest coral reef system in the world.', 'Melbourne is famous for its coffee culture, street art and sport.'] },
        { id: 'morocco', n: 'Morocco', c: '#c2410c', iso: '504', ll: [31.63, -7.99], lm: ['Marrakech', 'Sahara', 'Chefchaouen', 'Fes'], f: ['Marrakech is known for its busy markets, called souks, and its huge main square.', 'The Sahara is the largest hot desert in the world.', 'Chefchaouen is a mountain town where many buildings are painted blue.', 'Fes has one of the largest old walled cities in the world, with narrow streets and no cars.'] },
        { id: 'kenya', n: 'Kenya', c: '#b45309', iso: '404', ll: [-1.5, 35.1], lm: ['Maasai Mara', 'Nairobi', 'Mount Kenya', 'Mombasa'], f: ['Every year, huge herds of wildebeest cross the Maasai Mara in the Great Migration.', 'Nairobi National Park is so close to the city that you can see giraffes in front of tall buildings.', 'Mount Kenya is the second highest mountain in Africa.', 'Mombasa is an old port city on the coast of the Indian Ocean.'] },
        { id: 'canada', n: 'Canada', c: '#0f766e', iso: '124', ll: [51.18, -115.57], lm: ['Banff', 'Niagara Falls', 'Toronto', 'Vancouver'], f: ['Banff is Canada\'s oldest national park, with turquoise lakes in the Rocky Mountains.', 'Niagara Falls is on the border between Canada and the United States.', 'Toronto\'s CN Tower was the tallest free-standing structure in the world for more than 30 years.', 'Vancouver is a coastal city surrounded by mountains and the Pacific Ocean.'] },
        { id: 'norway', n: 'Norway', c: '#0e7490', iso: '578', ll: [60.39, 5.32], lm: ['Fjords', 'Northern Lights', 'Bergen', 'Lofoten'], f: ['Norway\'s fjords are long, deep bays of sea water between high cliffs, made by glaciers.', 'The northern lights, or aurora, are colourful lights in the night sky near the North Pole.', 'Bergen is famous for its colourful wooden houses by the old harbour, called Bryggen.', 'The Lofoten Islands have dramatic mountains rising straight out of the sea.'] }
    ];
    /* boosters keep the ids of the first Word Voyage so saved inventories still work */
    const BOOST = {
        hint: { ic: '💡', n: 'Letter', d: 'Opens one letter', pack: 3, price: 75, start: 3 },
        pick: { ic: '🎯', n: 'Target', d: 'You choose a square to open', pack: 3, price: 110, start: 2 },
        rocket: { ic: '🚀', n: 'Rocket', d: 'Opens 5 letters at once', pack: 2, price: 150, start: 1 },
        clue: { ic: '📖', n: 'Meaning', d: 'Shows the meaning of a hidden word', pack: 3, price: 45, start: 3 },
        ear: { ic: '🔊', n: 'Listen', d: 'Says a hidden word out loud', pack: 3, price: 45, start: 2 }
    };
    const BUNDLES = [{ id: 'explorer', n: 'Explorer pack', ic: '🧭', g: { hint: 3, pick: 2, rocket: 1 }, price: 260, was: 375 }, { id: 'scholar', n: 'Scholar pack', ic: '🎓', g: { clue: 5, ear: 5, hint: 2 }, price: 190, was: 300 }];
    const SKINS = [
        { id: 'classic', n: 'Classic', p: 0, cols: ['#e63946', '#f8f1e5'] },
        { id: 'sunset', n: 'Sunset', p: 300, cols: ['#ff7b00', '#ffd23f', '#ee4266'] },
        { id: 'ocean', n: 'Ocean', p: 300, cols: ['#0077b6', '#48cae4', '#f1faee'] },
        { id: 'ikat', n: 'Ikat', p: 500, cols: ['#1d3fbb', '#f2efe6', '#d62839', '#0f9d58'], ikat: true },
        { id: 'royal', n: 'Royal', p: 600, cols: ['#5b21b6', '#f5c542'] },
        { id: 'rainbow', n: 'Rainbow', p: 800, cols: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'] }
    ];
    const QUESTS = [
        { k: 'words', n: 'Find words', ic: '🔤', t: [25, 100, 250, 500, 1000, 2500], r: [30, 50, 80, 120, 200, 400] },
        { k: 'bonus', n: 'Find bonus words', ic: '🍾', t: [10, 40, 120, 300, 700], r: [40, 70, 110, 180, 300] },
        { k: 'levels', n: 'Complete levels', ic: '🏁', t: [5, 20, 50, 100, 180, 240], r: [40, 70, 110, 160, 250, 500] },
        { k: 'perfect', n: 'Perfect levels (3 ★)', ic: '🌟', t: [3, 10, 30, 80], r: [50, 90, 150, 250] },
        { k: 'storms', n: 'Beat a storm', ic: '⛈️', t: [1, 5, 12, 20], r: [50, 100, 160, 300] },
        { k: 'treasure', n: 'Collect treasure', ic: '💰', t: [5, 25, 80, 200], r: [30, 70, 120, 220] },
        { k: 'dailies', n: 'Daily puzzles', ic: '📅', t: [1, 5, 15, 40], r: [30, 60, 120, 250] },
        { k: 'learned', n: 'Learn word meanings', ic: '📖', t: [5, 25, 75, 200], r: [30, 60, 100, 180] },
        { k: 'countries', n: 'Passport stamps', ic: '🛂', t: [1, 3, 8, 15, 20], r: [60, 120, 200, 300, 600] }
    ];
    const SPIN = [{ t: '30', c: 30, col: '#f59e0b' }, { t: '💡×2', b: ['hint', 2], col: '#8b5cf6' }, { t: '60', c: 60, col: '#10b981' }, { t: '🎯×1', b: ['pick', 1], col: '#ef4444' }, { t: '20', c: 20, col: '#3b82f6' }, { t: '🚀×1', b: ['rocket', 1], col: '#ec4899' }, { t: '100', c: 100, col: '#f97316' }, { t: '📖×3', b: ['clue', 3], col: '#14b8a6' }];
    const FLAG = { egypt: 'EG', france: 'FR', japan: 'JP', uzbek: 'UZ', italy: 'IT', uk: 'GB', usa: 'US', brazil: 'BR', india: 'IN', china: 'CN', turkey: 'TR', greece: 'GR', spain: 'ES', mexico: 'MX', peru: 'PE', australia: 'AU', morocco: 'MA', kenya: 'KE', canada: 'CA', norway: 'NO' };
    const flag = (t) => String.fromCodePoint(...FLAG[t.id].split('').map((c) => 127397 + c.charCodeAt(0)));

    /* ---------- the look of every country: sky, ground, water, light ---------- */
    const LOOK = {
        egypt: { top: '#3f7fd0', mid: '#f3d3a2', bot: '#e2b98a', g1: '#e0bd84', g2: '#c99a5c', mtn: '#d1a56c', sun: [-.5, .35, -.8], dunes: 1 },
        france: { top: '#5a98e0', mid: '#f4e2d4', bot: '#cfd8c0', g1: '#7ea152', g2: '#9cb966', mtn: '#8ea4b8', sun: [.6, .45, -.7], water: '#3e7f9e' },
        japan: { top: '#6ea6e6', mid: '#ffe4ec', bot: '#e6eef2', g1: '#6fa257', g2: '#8fbc6e', mtn: '#8aa1c2', sun: [-.6, .4, -.7], water: '#3d86a8' },
        uzbek: { top: '#3a86d6', mid: '#f7e6c2', bot: '#e8d2a8', g1: '#d6bc8e', g2: '#bfa070', mtn: '#b8a89a', sun: [.5, .5, -.7] },
        italy: { top: '#5797de', mid: '#ffe3c0', bot: '#e9d7b8', g1: '#94ad5e', g2: '#b4bf72', mtn: '#a1a7b3', sun: [-.6, .35, -.7] },
        uk: { top: '#7f97b0', mid: '#dfe5ea', bot: '#cfd6dc', g1: '#5f8f4c', g2: '#79a45d', mtn: '#8d9aa6', sun: [.5, .5, -.6], water: '#4a6b7d', soft: 1 },
        usa: { top: '#4f90de', mid: '#ffd8b6', bot: '#f0d9c4', g1: '#7d9157', g2: '#9aa86a', mtn: '#9b8f9a', sun: [.7, .25, -.7], water: '#2f6f9a' },
        brazil: { top: '#2f8ee2', mid: '#d6f1ff', bot: '#e3f3f2', g1: '#3f8c40', g2: '#5aa64f', mtn: '#5b8f74', sun: [-.5, .55, -.6], water: '#1f8aa6' },
        india: { top: '#6e9fdc', mid: '#ffe5c4', bot: '#f0dcc0', g1: '#9cab62', g2: '#b6b874', mtn: '#b3a6a6', sun: [.55, .4, -.7], water: '#5f9fb6' },
        china: { top: '#76a8d6', mid: '#eaf0e2', bot: '#dfe6d6', g1: '#5f944a', g2: '#7aae5e', mtn: '#7f9a8a', sun: [-.6, .45, -.6] },
        turkey: { top: '#5b7fca', mid: '#ffc89a', bot: '#f3c9a2', g1: '#d8b48c', g2: '#c39a72', mtn: '#c2a08e', sun: [.7, .12, -.7] },
        greece: { top: '#2a80dc', mid: '#e6f5ff', bot: '#d9ecf6', g1: '#ddd2bb', g2: '#c9bb9c', mtn: '#a6a19a', sun: [-.6, .4, -.7], water: '#1c74b8' },
        spain: { top: '#5497de', mid: '#ffe5c2', bot: '#f0dcc0', g1: '#cfaa74', g2: '#b98f5c', mtn: '#b49e8e', sun: [.6, .4, -.7] },
        mexico: { top: '#4196dc', mid: '#e4f6dc', bot: '#d6ead0', g1: '#4f9040', g2: '#6aa752', mtn: '#76917c', sun: [-.5, .5, -.7] },
        peru: { top: '#6aa0d4', mid: '#e8eff0', bot: '#dde6e4', g1: '#5f9046', g2: '#79a75a', mtn: '#7f9384', sun: [.55, .45, -.6], tall: 1 },
        australia: { top: '#3389e2', mid: '#d4efff', bot: '#e2f1f6', g1: '#c9a46c', g2: '#b48b56', mtn: '#a0938a', sun: [-.6, .4, -.7], water: '#1f7fb6' },
        morocco: { top: '#5a88cc', mid: '#ffd8a8', bot: '#f2cfa0', g1: '#d8a066', g2: '#c3844c', mtn: '#c08e6c', sun: [.65, .25, -.7], dunes: 1 },
        kenya: { top: '#5577c0', mid: '#ffcf92', bot: '#efc68e', g1: '#c4a65c', g2: '#a98e48', mtn: '#9c8c9c', sun: [-.7, .2, -.7] },
        canada: { top: '#5698e2', mid: '#e4f1ff', bot: '#dbe9f0', g1: '#4f7f4b', g2: '#6a9a5c', mtn: '#8c9cb4', sun: [.55, .5, -.6], water: '#2aa6a8', tall: 1 },
        norway: { top: '#081634', mid: '#3a5c86', bot: '#22344a', g1: '#3c5d4c', g2: '#4f735c', mtn: '#3d4f66', sun: [.4, .15, -.9], water: '#1d3f5c', night: 1 }
    };
    const LAND = [
        /* North America */[[-168, 65.6, -164, 67.6, -157, 71.3, -148, 70.3, -140, 69.6, -133, 69.5, -125, 70, -117, 68.9, -110, 68, -98, 67.8, -95, 68, -89, 68.5, -82, 69.5, -86.5, 66, -88, 64, -93, 61, -94.5, 59, -92, 57, -88, 56, -82.3, 55, -80, 51.5, -79, 54.5, -77, 58.5, -78, 61.5, -73, 62.3, -70, 61, -65, 60.3, -64, 58.5, -61.5, 56, -57.5, 54, -55.8, 52, -60, 50.2, -66, 50.2, -70, 47.5, -64.8, 49, -64.5, 47, -61, 45.5, -66, 43.5, -70.5, 43, -70, 41.6, -74, 40.6, -75.5, 38.5, -76, 37, -75.5, 35.3, -78, 33.9, -81, 31.5, -81.5, 30, -80.1, 26.5, -80.4, 25.2, -81.8, 26.3, -82.8, 28, -84.3, 30, -86, 30.4, -89.5, 30.2, -89.2, 29, -91, 29.3, -94, 29.6, -97.2, 27.5, -97.4, 25.8, -97.7, 22.5, -96, 19, -94.5, 18.2, -91, 18.7, -90.4, 21, -87, 21.5, -87.6, 18.5, -88.3, 16, -84, 15.8, -83.3, 14.5, -83.8, 11, -82.2, 9, -79.5, 9.5, -77.3, 8.6, -77.9, 7.3, -80, 7.3, -83, 8.3, -85.7, 10, -87.5, 13, -91, 13.9, -94, 16, -97.5, 16, -101, 17.5, -105.5, 20.3, -105.7, 22.5, -108.9, 25.5, -112.7, 31.5, -114.8, 31.8, -113, 29, -110.3, 24.2, -109.9, 22.9, -112, 24.8, -114.2, 27.8, -115.7, 30.2, -117.1, 32.5, -118.5, 34, -120.6, 34.5, -121.9, 36.6, -122.5, 37.8, -124, 40.4, -124.5, 42.8, -124, 46.3, -124.7, 48.4, -127.5, 50.8, -130, 54.5, -133, 57.5, -137, 58.8, -140, 59.8, -146, 60.8, -150, 61, -151.8, 59.2, -154, 58.7, -156.5, 57.5, -162, 55, -164.5, 54.6, -161, 56.4, -157.5, 58.7, -162, 58.6, -165, 60.5, -163, 63.2, -161, 64.4, -166, 64.5]],
        [[-90, 74, -80, 73.8, -72, 71, -66, 68, -62, 66.6, -65, 64, -68.5, 62.5, -73, 64, -78, 65, -81, 68.5, -87, 70.5, -90, 72.5]],
        [[-118, 72.5, -110, 73, -103, 72, -101, 69.5, -108, 68.5, -115, 68.7, -118, 70]],
        [[-90, 76.5, -80, 76.5, -70, 78, -62, 82, -80, 83, -92, 81, -96, 79]],
        [[-125, 71.8, -120, 74.5, -115, 73.5, -118, 71]], [[-96, 76, -80, 76.3, -80, 74.5, -92, 74.6]],
        [[-59.4, 47.6, -56, 47.6, -53, 46.6, -52.6, 48, -55.5, 51.6, -57.5, 50.7, -59.4, 48.5]],
        /* Greenland, Iceland */[[-73, 78.2, -66, 80.5, -60, 82, -40, 83.5, -22, 82.5, -18, 79, -20, 75, -22, 72, -22, 70, -26, 68.4, -32, 68, -38, 65.5, -41, 63, -43.5, 60, -46, 60.7, -49, 62, -51, 64, -53, 66.3, -54, 69.5, -52, 70.7, -55, 72.5, -58, 75.5, -66, 76.2, -70, 77]],
        [[-24, 65.5, -22, 66.4, -16, 66.5, -13.5, 65.2, -15, 64.2, -18, 63.4, -22.5, 63.8]],
        /* Caribbean */[[-85, 21.8, -82, 23.2, -79, 23, -74.2, 20.2, -77.5, 19.8, -80.5, 21.7, -83.5, 22]], [[-74.4, 18.4, -72.8, 19.9, -69.6, 19.7, -68.4, 18.5, -71.5, 17.6]],
        /* South America */[[-77.3, 8.6, -75.5, 10.5, -73, 11.8, -71.5, 12.4, -71.6, 10.8, -68, 10.6, -64, 10.6, -61.8, 10.7, -60, 8.5, -57, 6, -54, 5.7, -51.5, 4.2, -50, 1.7, -50, -0.3, -48.4, -1.2, -44.5, -2.5, -41, -2.9, -37.2, -4.8, -35, -6.5, -35.1, -9, -37, -11, -38.9, -13.3, -39, -17.5, -40.3, -20.3, -41.9, -22.9, -43.2, -23, -46.6, -24, -48.5, -26.7, -48.7, -28.5, -50.7, -31, -52.2, -32.4, -53.4, -33.8, -54.9, -34.9, -56.2, -34.9, -58.4, -34.2, -57.3, -36.2, -56.7, -36.5, -57.6, -38.2, -62.2, -38.8, -62.4, -40.6, -65, -41, -63.7, -42.8, -65.2, -45, -67.3, -46.3, -65.8, -47.8, -68.3, -50.2, -69, -51.6, -68.4, -52.4, -67, -54.9, -68.5, -55.4, -71.5, -54.3, -74.5, -52.5, -75.5, -48.5, -74.6, -46.5, -73.5, -43.5, -73.6, -40, -73.2, -37.2, -72, -34.5, -71.5, -31, -71.3, -28, -70.6, -23.6, -70.2, -19.3, -71.3, -17.7, -76, -14.5, -77.2, -12.1, -79.6, -7.3, -81.2, -5.6, -81, -4.3, -80, -2.4, -80.9, -1, -80, 0.9, -78.9, 1.8, -77.6, 4, -77.4, 6.6, -77.9, 7.3]],
        /* Eurasia, with the Black Sea and the Caspian as holes */[[-5.6, 36, -6.3, 36.6, -7.4, 37.2, -8.9, 37, -8.8, 38.7, -9.5, 39.4, -8.7, 41.2, -9.3, 43, -8, 43.7, -5.7, 43.6, -3.8, 43.4, -1.8, 43.4, -1.2, 44.7, -1.2, 46.2, -2.2, 47.2, -4.8, 47.9, -3, 48.8, -1.6, 48.6, -1.3, 49.7, 0.2, 49.5, 1.6, 50.6, 2.5, 51.1, 3.6, 51.5, 4.5, 52.4, 5, 53.3, 7, 53.6, 8.5, 53.8, 8.6, 55.4, 8.2, 56.8, 10.5, 57.7, 10.3, 56.3, 10.9, 56, 10, 55, 11, 54, 13, 54.4, 14.3, 53.9, 18.5, 54.8, 19.9, 54.4, 21.2, 55.2, 21, 56.8, 22.6, 57.7, 23.9, 57.2, 24.3, 59, 23.4, 59.2, 28, 59.5, 30, 59.9, 28.5, 60.6, 22.9, 60, 21.4, 60.8, 21.4, 63, 25.4, 65, 25, 65.6, 22.2, 65.8, 21, 64.3, 18.3, 62.7, 17.2, 61, 18.9, 60, 18.3, 59.3, 16.6, 57.8, 16, 56.2, 14.2, 55.4, 12.9, 55.6, 12.5, 56.8, 11.7, 58, 11.1, 59, 10.2, 59, 8, 58.1, 5.6, 58.9, 5, 60.5, 5.2, 62, 7, 63, 10, 64, 12.5, 65.9, 14.5, 67.6, 16, 68.5, 18, 69.6, 21, 70.2, 25.8, 71.1, 28.5, 70.9, 31, 70, 33, 69.3, 36, 69, 41, 67.5, 44, 68.4, 46, 67.8, 53, 68.5, 54.6, 68.4, 58.5, 68.9, 60, 69.8, 64, 69.3, 66.5, 70.7, 69, 73, 73, 72.5, 75, 72.6, 80, 72.3, 82, 73.6, 87, 74, 96, 76, 100, 76.4, 104.3, 77.7, 107, 76.5, 112, 76, 113.5, 73.5, 119, 73, 126, 72.4, 128.7, 71.5, 131, 70.8, 136, 71.6, 140, 72.5, 146, 72.3, 151, 71.4, 157, 71, 160, 70.2, 164, 69.7, 170, 70, 176, 69.8, 180, 68.9, 180, 65, 178.5, 64.6, 177, 62.5, 174, 61.8, 170, 60, 166, 59.8, 163.5, 59.8, 162, 58, 163, 56, 161.5, 55, 160, 53, 158.5, 51.5, 156.7, 51, 156, 52.8, 155.5, 55.5, 156, 57.5, 160, 61, 154, 59.2, 148, 59.3, 143, 59.3, 140, 58.3, 137.2, 54, 140.5, 53.3, 141.4, 52, 140.5, 48.5, 138, 46.5, 135, 43.5, 132, 43.2, 130.7, 42.3, 129.7, 41, 128, 39.8, 129.4, 37, 129.4, 35.2, 126.5, 34.4, 126.2, 35.6, 126.6, 37.5, 125.2, 39.5, 124.4, 40, 121.6, 39, 121.2, 40.8, 119, 39.2, 117.7, 38.8, 118.9, 37.4, 119.8, 37.2, 122.6, 37.4, 120.3, 36, 119.3, 35, 120.8, 32, 121.9, 30.9, 121.9, 29.8, 120.8, 27.5, 119.6, 25.4, 117.5, 23.6, 114.2, 22.3, 111, 21.5, 110.3, 20.3, 109.7, 21.5, 108, 21.6, 106.7, 20.7, 105.8, 19, 106.6, 17.5, 108.8, 15.3, 109.3, 12, 107, 10.4, 105, 8.6, 104.8, 10.4, 103.4, 10.9, 102.5, 12.1, 100.9, 12.8, 100, 13.4, 99.2, 10.5, 100.3, 8, 101, 6.8, 102.2, 6.2, 103.4, 4.8, 103.5, 2.8, 104.2, 1.4, 103.4, 1.3, 101.3, 2.8, 100.4, 5.3, 98.3, 8.2, 98.6, 10, 98.5, 13, 97.6, 16.5, 95.4, 15.8, 94.2, 16.1, 94.4, 18.5, 92.4, 20.7, 91.8, 22.4, 90.6, 22.1, 89, 21.7, 87, 21.6, 86.9, 20.6, 85, 19.4, 82.3, 16.7, 80.3, 15.5, 80.2, 13, 79.9, 10.3, 78.9, 9.3, 77.5, 8.1, 76.3, 9.6, 75.7, 11.4, 74.7, 13.3, 73.5, 16.5, 72.8, 19, 72.6, 21.3, 70.2, 20.8, 68.8, 22.4, 67.4, 24.2, 66.5, 25.4, 64.5, 25.2, 61.6, 25.2, 58.8, 25.6, 57.3, 27.1, 56.4, 27.2, 54.8, 26.5, 52.5, 27.6, 50.8, 29, 49.6, 30, 48.5, 29.9, 48.3, 28.4, 49.6, 27, 50.2, 25.7, 51.6, 25.8, 51.6, 24.6, 52.6, 24.2, 54.5, 24.3, 56, 24.9, 56.4, 26.3, 56.6, 24.5, 58.5, 23.6, 59.8, 22.5, 58.5, 20.5, 57.6, 18.9, 56.3, 17.9, 55, 17, 52.2, 15.6, 49.3, 14.6, 45.6, 13.3, 43.5, 12.7, 42.7, 15.4, 42.6, 16.8, 40.8, 19.8, 39.2, 21.5, 38.4, 24, 37, 25.9, 35.1, 28.1, 34.9, 29.5, 34.3, 27.8, 33.5, 28.6, 32.6, 29.9, 32.3, 31.3, 34.2, 31.3, 34.9, 32.8, 35.6, 34.2, 35.9, 35.5, 36.2, 36.6, 34.6, 36.8, 32.6, 36.1, 30.5, 36.3, 28.2, 36.7, 27.3, 37.5, 26.7, 38.4, 26.3, 39.5, 26.2, 40.1, 26, 40.8, 24, 40.8, 23, 40.4, 22.7, 39.6, 23, 38.9, 24, 38.2, 23, 37.5, 22.6, 36.5, 21.7, 36.8, 21.3, 37.6, 21.1, 38.3, 20.2, 39.5, 19.4, 40.4, 19.4, 41.8, 18.5, 42.4, 17, 43.2, 15.9, 43.5, 14.4, 45.1, 13.7, 45.6, 12.4, 45.4, 12.3, 44.3, 13.6, 43.5, 14.8, 42, 16, 41.5, 17.2, 40.9, 18.5, 40.1, 17, 39.9, 16.6, 39.6, 17.1, 39, 16.5, 38.4, 15.7, 37.9, 16.2, 38.9, 15.6, 40.1, 14.3, 40.6, 12.8, 41.4, 11.2, 42.4, 10.3, 43.5, 8.9, 44.4, 7.5, 43.8, 6.2, 43.1, 4.8, 43.4, 3.2, 43.1, 3.2, 41.9, 0.9, 41, -0.2, 39.5, 0.2, 38.8, -0.7, 37.6, -2.1, 36.7, -4.4, 36.7],
        [27.6, 42, 28, 43.4, 28.6, 44.3, 29.7, 45.3, 30.8, 46.5, 31.6, 46.6, 33.2, 46, 32.5, 45.4, 33.5, 44.5, 35.4, 45.1, 36.6, 45.3, 38.2, 44.4, 39.7, 43.5, 41.6, 41.6, 40, 41, 37, 41.2, 35.2, 42, 33.3, 42, 31.2, 41.2, 29.1, 41.2, 28, 41.6],
        [49, 46.7, 51.3, 47.1, 53, 46.8, 53.2, 45.3, 51.3, 44.5, 50.5, 44, 51.7, 43.2, 52.7, 42, 52.8, 41.3, 52.8, 40, 53.9, 39.2, 53.9, 37.3, 51.8, 36.6, 50.2, 37.4, 49, 38.4, 49.5, 40.2, 48.7, 41.8, 47.5, 43, 47.2, 44.1, 46.7, 44.7, 47.6, 45.6]],
        [[-180, 68.9, -174, 67.2, -169.7, 66, -172, 64.4, -176, 65, -180, 65]],
        /* islands of Europe */[[-5.7, 50.1, -3, 50.7, 1.4, 51.2, 1.7, 52.6, 0.3, 53.4, -0.1, 54.5, -1.6, 55.6, -2.1, 57.1, -1.8, 57.6, -4, 57.6, -3.1, 58.6, -5, 58.6, -6.2, 57.4, -5.6, 56.3, -5, 55, -3.2, 54.9, -3.5, 54.2, -3, 53.4, -4.7, 53.3, -4.2, 52.7, -5.2, 51.8, -3, 51.5, -4.2, 51.2]],
        [[-6, 53.3, -6.2, 54.6, -7.3, 55.3, -8.5, 54.4, -10, 54.2, -9.8, 53.4, -10.4, 52, -9.6, 51.5, -8, 51.8, -6.4, 52.2]],
        [[12.4, 38.1, 15.6, 38.3, 15.1, 36.7, 12.6, 37.6]], [[8.4, 40.9, 9.8, 41.1, 9.6, 39.2, 8.5, 39]], [[8.6, 42.4, 9.4, 43, 9.5, 41.6, 8.8, 41.6]], [[23.5, 35.5, 26.3, 35.3, 24.5, 34.9]], [[32.3, 35, 34.6, 35.6, 33.9, 34.6, 32.5, 34.7]],
        [[51.5, 71.5, 55.5, 73.4, 57, 75.5, 63, 76.5, 68.5, 77, 65, 75.5, 59, 73.5, 57, 71, 53.5, 70.7]], [[11, 78.6, 16, 80, 22, 80.5, 27, 80, 20, 78, 16, 76.6]],
        /* islands of Asia */[[130.9, 34, 132, 35.4, 135.5, 35.7, 136.8, 37.3, 139, 38, 140, 40.8, 141.4, 41.4, 142, 39.4, 141, 37.5, 140.6, 35.7, 139.8, 35, 138.8, 34.6, 137, 34.6, 135.2, 33.8, 133, 34.2]],
        [[129.6, 33.5, 131, 33.9, 131.8, 32.6, 131, 31.3, 130.2, 31.2, 129.8, 32.7]], [[132.5, 33.2, 134.7, 33.8, 133.9, 34.4, 132.3, 33.9]], [[140, 41.5, 141.3, 43.2, 141.6, 45.4, 143, 44.4, 145.4, 43.3, 143.3, 42, 141, 41.8]],
        [[141.8, 46, 142.1, 49.5, 142.5, 54.2, 143.2, 53, 143.5, 49, 142.6, 46.8]], [[120.1, 23, 121, 25.2, 122, 25, 121.4, 22.7, 120.8, 21.9]], [[108.6, 19.2, 110, 20.1, 111, 19.6, 110, 18.3]],
        [[120.6, 18.5, 122.2, 18.5, 122, 16.2, 124, 13, 123, 13.6, 121, 13.8, 120, 14.8, 119.8, 16.3]], [[122, 7, 126.2, 9.2, 126.6, 7.2, 125.4, 5.6, 123.6, 7.7]], [[123, 10.9, 125.6, 11.3, 125, 9.6, 122.5, 9.7]],
        [[109, 1.6, 109.6, -1.2, 110.2, -2.9, 113, -3.2, 116, -3.8, 116.3, -1.3, 117.6, 0.8, 118.9, 1.4, 117.8, 3.2, 119.2, 5.4, 117, 7, 116, 6, 115.4, 4.9, 113.9, 4.5, 112.9, 3.2, 111.4, 2.6, 110.2, 1.7]],
        [[95.3, 5.6, 97.5, 5.2, 100.3, 2.4, 102, 1.1, 104.4, -1.7, 105.9, -5.8, 104.6, -5.9, 102.3, -4, 100.4, -1, 98.6, 1.8, 96.2, 3.9]], [[105.2, -6.8, 106.5, -6, 108.6, -6.6, 110.9, -6.4, 112.8, -6.9, 114.4, -7.8, 112, -8.4, 108.7, -7.8, 106.4, -7.4]],
        [[119.3, -5.6, 120.5, -5.5, 120.3, -2.9, 122.8, -4.7, 123.2, -4, 121.3, -1.8, 123.1, -0.8, 120.1, 0.6, 124.8, 1.4, 124.3, 0.4, 120.8, 1.3, 119.8, 0, 118.8, -2.6]],
        [[131, -1.4, 134, -0.9, 135.5, -3.4, 138, -1.7, 141, -2.6, 144.5, -3.9, 146.1, -5.9, 147.6, -6.1, 148.4, -8.8, 150.8, -10.3, 148, -10.3, 146.4, -8.7, 143.4, -9, 142.6, -9.4, 141, -9.1, 139, -8.1, 138, -8.3, 137.5, -7, 137.8, -5.3, 135.8, -4.6, 133.3, -4, 132, -2.9, 132.6, -2.6, 131.2, -1.6]],
        [[79.8, 7, 80, 9.6, 81.4, 8.5, 81.9, 7, 80.6, 5.9]],
        /* Africa, Madagascar */[[32.5, 30, 33.6, 27.3, 35.5, 23.9, 37.2, 21, 37.5, 18.6, 38.6, 17.9, 39.7, 15.1, 41.2, 13.9, 43.3, 12.4, 44.5, 10.4, 47, 11.1, 51.3, 11.8, 51, 10.4, 49.5, 6.8, 48, 4.6, 46.3, 2.6, 43.7, 0.3, 41.6, -1.7, 40.2, -2.8, 39.3, -4.7, 39.5, -6.9, 39.3, -8.3, 40.4, -10.3, 40.6, -14.2, 40.4, -15.9, 36.8, -18.1, 35, -20, 35.5, -23.7, 33, -25.6, 32.9, -26.9, 32.4, -29, 30.8, -30.8, 28.2, -32.8, 25.8, -33.8, 22.5, -34, 20, -34.8, 18.4, -34.2, 18.3, -32.4, 16.5, -28.6, 15.2, -26.8, 14.5, -22.9, 13.2, -20, 11.8, -17.3, 12.3, -13.5, 13.8, -10.8, 13.2, -8.6, 12.2, -6, 11.9, -4.5, 9.2, -1, 9.6, 1, 9.8, 3.2, 8.8, 4.4, 7.1, 4.4, 5.9, 4.3, 4.3, 6.3, 2, 6.3, -1, 5.1, -3.2, 5.1, -5, 5.2, -7.5, 4.4, -9.3, 5.5, -11.4, 6.9, -13.2, 8.3, -13.3, 9.5, -15, 10.9, -16.7, 12.4, -17.5, 14.7, -16.5, 16.2, -16.1, 18.5, -16.9, 21.3, -15.9, 23.7, -14.8, 25.3, -13.2, 27.6, -11.4, 28.1, -9.6, 29.9, -9.8, 31.4, -8.5, 33.3, -6.8, 34.1, -5.9, 35.8, -5.3, 35.9, -2.2, 35.1, 1, 36.6, 3.2, 36.8, 6.6, 37.1, 9.8, 37.3, 11.1, 37.1, 10.4, 36.2, 11.1, 35.2, 10.2, 34.2, 11.5, 33.1, 13.1, 32.9, 15.4, 31.9, 15.8, 30.6, 18.9, 30.4, 20, 31.1, 20.1, 32.2, 21.6, 32.9, 23.1, 32.6, 25.2, 31.6, 27.5, 31.3, 29.7, 31.1, 31.2, 31.6, 32.3, 31.3]],
        [[49.3, -12, 50.5, -15.5, 49.8, -17, 48.7, -20.5, 47.1, -24.9, 45.2, -25.5, 43.8, -23.5, 43.3, -21.8, 44.4, -19.6, 44, -17, 46.3, -15.8, 48, -13.7]],
        /* Oceania */[[113.6, -22, 114.1, -26.3, 115, -29.5, 115.7, -31.8, 115.1, -34.3, 117.9, -35.1, 121.9, -33.8, 124, -33, 126.2, -32.3, 129, -31.7, 131.2, -31.5, 134.2, -32.6, 135.6, -34.8, 137.5, -33.6, 137.8, -35.6, 139.6, -36.1, 141, -38, 143.6, -38.8, 146.3, -39.1, 148.3, -37.8, 150, -37.4, 150.8, -34.6, 151.3, -33.8, 152.5, -32.4, 153.6, -28.5, 153.1, -25.8, 151.3, -23.8, 149.5, -22.3, 148.7, -20.4, 146.3, -18.9, 145.4, -16.4, 145.3, -14.9, 143.7, -14.1, 143.5, -12.5, 142.5, -10.7, 141.6, -12.9, 141.6, -15.5, 140.6, -17.5, 139.2, -17.3, 137, -15.9, 135.4, -14.7, 136.7, -12.2, 136, -11.9, 132.6, -11.6, 131, -12.2, 129.4, -14.4, 128, -15.4, 126.6, -14, 124.4, -16.2, 123.4, -17.3, 122.2, -17.9, 121.2, -19.6, 118.8, -20.4, 116.7, -20.6, 114.7, -21.8]],
        [[144.6, -40.7, 148.3, -40.9, 148, -42.7, 147, -43.6, 145.9, -43.5, 145.2, -42.2]],
        [[172.7, -34.4, 174.5, -36, 175.9, -37.3, 178.5, -37.7, 177.9, -39.2, 176.9, -40, 175.3, -41.6, 174.7, -41.3, 175.2, -40.2, 173.8, -39.2, 174.6, -38, 174.3, -36.6]],
        [[172.7, -40.5, 174.3, -41.6, 173.4, -43, 172.7, -43.8, 171.2, -44.4, 170.6, -45.9, 169, -46.7, 166.5, -46, 167.7, -44.6, 169.5, -43.5, 171.3, -41.7]],
        /* Antarctica */[[-180, -90, -180, -78, -165, -78.5, -150, -77, -140, -75.5, -130, -74.5, -120, -73.8, -110, -74.5, -100, -73.2, -90, -72.8, -80, -73.3, -75, -72, -68, -71, -67, -67.5, -63, -65, -57, -63.3, -58, -64.8, -61, -66.5, -62, -69, -61, -72.5, -60, -75, -50, -77.8, -40, -78, -30, -76.5, -20, -74, -10, -71.5, 0, -70, 10, -70, 20, -70, 30, -69.5, 40, -68.6, 50, -67, 60, -67.5, 70, -68.5, 75, -69.5, 80, -67.5, 90, -66.5, 100, -66, 110, -66, 120, -67, 130, -66, 140, -66.5, 150, -68.5, 160, -70, 170, -71.5, 180, -78, 180, -90]]
    ].map(poly => poly.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i], r[i + 1]]); return o; }));
    /* TopoJSON → [{id, name, polys:[[ring,…],…]}] (rings are [lon,lat] lists) */
    function topoDecode(t, objName) {
        const tf = t.transform, arcs = t.arcs.map(a => { let x = 0, y = 0; return a.map(p => { if (!tf) return p; x += p[0]; y += p[1]; return [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]]; }); });
        const arc = i => i < 0 ? arcs[~i].slice().reverse() : arcs[i];
        const ring = r => { const o = []; r.forEach((i, k) => { const a = arc(i); for (let j = k ? 1 : 0; j < a.length; j++) o.push(a[j]); }); return o; };
        const obj = t.objects[objName] || t.objects[Object.keys(t.objects)[0]], gs = obj.type === 'GeometryCollection' ? obj.geometries : [obj], out = [];
        gs.forEach(g => { if (!g || !g.arcs) return; const polys = g.type === 'Polygon' ? [g.arcs.map(ring)] : g.type === 'MultiPolygon' ? g.arcs.map(p => p.map(ring)) : []; if (polys.length) out.push({ id: String(g.id == null ? '' : g.id), name: (g.properties && g.properties.name) || '', polys }); });
        return out;
    }
    const WORLD = { list: null, src: 'outline', p: null };
    const WA_URLS = ['https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json', 'https://unpkg.com/world-atlas@2.0.2/countries-110m.json'];
    function loadWorld() {
        if (WORLD.p) return WORLD.p;
        return WORLD.p = (async () => {
            let txt = null; try { txt = await DB.get('wa:countries110'); } catch (e) { }
            if (!txt && navigator.onLine !== false) for (const u of WA_URLS) {
                try { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, to = setTimeout(() => ac && ac.abort(), 20000); const r = await fetch(u, { mode: 'cors', signal: ac ? ac.signal : undefined }); clearTimeout(to); if (r.ok) { txt = await r.text(); if (txt && txt.length > 20000) { DB.put('wa:countries110', txt); break; } txt = null; } } catch (e) { }
            }
            if (!txt) { WORLD.p = null; return null; }
            try { const l = topoDecode(JSON.parse(txt), 'countries'); if (l.length > 50) { WORLD.list = l; WORLD.src = 'atlas'; return l; } } catch (e) { }
            return null;
        })();
    }
    const allPolys = () => WORLD.list ? WORLD.list.reduce((a, c) => a.concat(c.polys), []) : LAND;
    const polysOf = iso => { const c = WORLD.list && WORLD.list.find(x => x.id === iso || x.id === String(+iso)); return c ? c.polys : null; };

    /* draw rings in an equirectangular canvas, safe across the date line and around the poles */
    function tracePolys(x, polys, W, H) {
        const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H;
        polys.forEach(rings => rings.forEach(r => {
            if (r.length < 3) return; const u = [[r[0][0], r[0][1]]]; let off = 0;
            for (let i = 1; i < r.length; i++) { const d = r[i][0] - r[i - 1][0]; if (d > 180) off -= 360; else if (d < -180) off += 360; u.push([r[i][0] + off, r[i][1]]); }
            if (Math.abs(u[u.length - 1][0] - u[0][0]) > 180) { const avg = u.reduce((a, p) => a + p[1], 0) / u.length, pl = avg < 0 ? -90 : 90; u.push([u[u.length - 1][0], pl], [u[0][0], pl]); }
            let mn = 1e9, mx = -1e9; u.forEach(p => { mn = Math.min(mn, p[0]); mx = Math.max(mx, p[0]); });
            for (let k = -2; k <= 2; k++) {
                if (mx + k * 360 < -180 || mn + k * 360 > 180) continue;
                x.moveTo(X(u[0][0] + k * 360), Y(u[0][1])); for (let i = 1; i < u.length; i++) x.lineTo(X(u[i][0] + k * 360), Y(u[i][1])); x.closePath();
            }
        }));
    }
    /* periodic value noise (wraps left↔right so the globe has no seam) */
    function noiseField(w, h, cells, oct, seed) {
        const R = seeded(seed || 7), out = new Float32Array(w * h), tabs = [];
        for (let o = 0; o < oct; o++) { const cx = cells * (1 << o), cy = Math.max(2, Math.round(cx * h / w)), t = new Float32Array(cx * (cy + 1)); for (let i = 0; i < t.length; i++) t[i] = R(); tabs.push([cx, cy, t]); }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            let s = 0, a = .5, n = 0;
            for (let o = 0; o < oct; o++) { const [cx, cy, t] = tabs[o], fx = x / w * cx, fy = y / h * cy, ix = Math.floor(fx), iy = Math.min(cy - 1, Math.floor(fy)), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), i0 = ix % cx, i1 = (ix + 1) % cx, r0 = iy * cx, r1 = (iy + 1) * cx; s += a * ((t[r0 + i0] * (1 - sx) + t[r0 + i1] * sx) * (1 - sy) + (t[r1 + i0] * (1 - sx) + t[r1 + i1] * sx) * sy); n += a; a *= .5; }
            out[y * w + x] = s / n;
        }
        return out;
    }
    function noiseCanvas(w, h, cells, oct, seed, fn) { const f = noiseField(w, h, cells, oct, seed), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = fn(f[i], i % w, (i / w) | 0); im.data[i * 4] = v[0]; im.data[i * 4 + 1] = v[1]; im.data[i * 4 + 2] = v[2]; im.data[i * 4 + 3] = v[3]; } x.putImageData(im, 0, 0); return c; }
    const CAN_FILTER = (() => { try { const c = document.createElement('canvas').getContext('2d'); return 'filter' in c; } catch (e) { return false; } })();
    /* soft regions (lon, lat, radius lon, radius lat, colour) painted over the land: deserts, forests, ice */
    const BIOME = [
        [8, 23, 24, 8, '#d9b77a'], [44, 22, 10, 7, '#d3ab6e'], [58, 31, 8, 4, '#c9a46f'], [71, 27, 4, 3, '#cfae78'], [62, 43, 12, 4.5, '#b9a877'], [92, 41, 17, 5, '#c8ad80'], [80, 38, 6, 3, '#d1b78a'],
        [128, -25, 15, 7, '#c98a52'], [20, -24, 6, 6, '#c9a46f'], [-70, -22, 2.2, 8, '#c8a77a'], [-112, 33, 8, 5, '#c79b68'], [-69, -45, 4, 6, '#a99a6e'], [-105, 41, 6, 6, '#a59368'],
        [-62, -5, 15, 9, '#2f6b2f'], [21, 0, 10, 6, '#2c642c'], [110, 0, 16, 7, '#2e6a33'], [-86, 13, 6, 5, '#3a7a3a'], [80, 21, 8, 6, '#6f8c3f'], [-48, -18, 8, 8, '#7f9a46'],
        [-100, 57, 30, 6, '#3d5c3a'], [100, 60, 52, 7, '#3c5a3b'], [22, 62, 9, 4, '#3f5f3f'],
        [-100, 69, 38, 4, '#8b8a6c'], [110, 71, 70, 3.5, '#8d8b70'], [88, 33, 13, 4, '#8f8572'], [-95, 39, 9, 6, '#7d9645'], [30, 50, 18, 5, '#7f9248'], [0, 47, 8, 4, '#6f8d43']
    ];
    const RIDGES = [[[-77, 7], [-78, -2], [-76, -12], [-70, -20], [-70, -30], [-71, -40], [-73, -50]], [[-122, 58], [-117, 51], [-112, 45], [-108, 39], [-106, 34]], [[72, 36], [78, 34], [84, 29.5], [90, 28], [96, 28]], [[6, 45.5], [10, 46.5], [14, 47]], [[40, 43.5], [47, 41.5]], [[-8, 31], [-3, 32.5], [3, 34], [8, 35.5]], [[59, 51], [60, 58], [61, 66]], [[44, 37], [50, 34], [56, 29]], [[37, 7], [38, 11], [39, 14]]];

    function paintEarth(x, W, H, polys) {
        const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H, k = W / 2048, path = () => { x.beginPath(); tracePolys(x, polys, W, H); };
        let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c2a4f'); g.addColorStop(.3, '#0e3f73'); g.addColorStop(.5, '#125489'); g.addColorStop(.7, '#0e3f73'); g.addColorStop(1, '#0c2a4f');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        const on = noiseCanvas(256, 128, 6, 4, 11, v => [255, 255, 255, (v * 255) | 0]); x.globalAlpha = .07; x.globalCompositeOperation = 'overlay'; x.drawImage(on, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        /* continental shelves: shallow turquoise water around every coast */
        if (CAN_FILTER) { x.save(); x.filter = `blur(${14 * k}px)`; x.fillStyle = 'rgba(38,140,180,.55)'; path(); x.fill('evenodd'); x.filter = `blur(${5 * k}px)`; x.fillStyle = 'rgba(70,190,205,.45)'; path(); x.fill('evenodd'); x.restore(); }
        else { x.save(); x.strokeStyle = 'rgba(50,160,195,.45)'; x.lineWidth = 9 * k; path(); x.stroke(); x.restore(); }
        /* land */
        x.save(); path(); x.clip('evenodd');
        g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7d7c66'); g.addColorStop(.2, '#566f3c'); g.addColorStop(.42, '#647f3d'); g.addColorStop(.5, '#4e7a36'); g.addColorStop(.6, '#6b843f'); g.addColorStop(.8, '#6f7a4c'); g.addColorStop(1, '#8a8a78');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        if (CAN_FILTER) x.filter = `blur(${26 * k}px)`;
        BIOME.forEach(([lo, la, rx, ry, c]) => { x.fillStyle = c; x.globalAlpha = .9; x.beginPath(); x.ellipse(X(lo), Y(la), rx / 360 * W, ry / 180 * H, 0, 0, TAU); x.fill(); });
        x.globalAlpha = 1; if (CAN_FILTER) x.filter = `blur(${6 * k}px)`;
        x.lineCap = 'round'; x.lineJoin = 'round';
        RIDGES.forEach(r => { x.strokeStyle = 'rgba(92,76,58,.55)'; x.lineWidth = 16 * k; x.beginPath(); r.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke(); x.strokeStyle = 'rgba(235,232,225,.35)'; x.lineWidth = 4 * k; x.stroke(); });
        if (CAN_FILTER) x.filter = 'none';
        const tex = noiseCanvas(512, 256, 16, 5, 23, v => { const c = 90 + v * 140; return [c, c, c, 255]; }); x.globalAlpha = .35; x.globalCompositeOperation = 'overlay'; x.drawImage(tex, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        /* ice: Antarctica, Greenland and the far north */
        g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(240,246,252,1)'); g.addColorStop(.1, 'rgba(240,246,252,.85)'); g.addColorStop(.15, 'rgba(240,246,252,0)'); g.addColorStop(.8, 'rgba(240,246,252,0)'); g.addColorStop(.83, 'rgba(240,246,252,.95)'); g.addColorStop(1, 'rgba(250,252,255,1)');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = 'rgba(236,243,250,.95)'; x.beginPath(); x.ellipse(X(-41), Y(73), 15 / 360 * W, 10 / 180 * H, 0, 0, TAU); x.fill();
        x.restore();
        /* sea ice */
        g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(225,235,245,.9)'); g.addColorStop(.06, 'rgba(225,235,245,0)'); g.addColorStop(.93, 'rgba(225,235,245,0)'); g.addColorStop(1, 'rgba(225,235,245,.8)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        /* coastline + borders */
        x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,248,225,.35)'; x.lineWidth = 1.2 * k; path(); x.stroke();
        if (WORLD.list) { x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1 * k; WORLD.list.forEach(c => { x.beginPath(); tracePolys(x, c.polys, W, H); x.stroke(); }); }
    }
    function paintClouds(x, W, H, storm) {
        const w = 512, h = 256, f = noiseField(w, h, 5, 6, storm ? 97 : 41), c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'), im = cx.createImageData(w, h);
        for (let y = 0; y < h; y++) {
            const lat = 90 - (y + .5) / h * 180, a = Math.abs(lat), band = .1 * Math.exp(-Math.pow((lat - 6) / 7, 2)) - .1 * Math.exp(-Math.pow((a - 24) / 9, 2)) + .1 * Math.exp(-Math.pow((a - 55) / 12, 2)) - (a > 75 ? .08 : 0) + (storm ? .08 : 0);
            for (let xx = 0; xx < w; xx++) { const n = f[y * w + xx] + band, v = clamp((n - .5) / .2, 0, 1), al = Math.pow(v, 1.3) * 255, i = (y * w + xx) * 4, sh = storm ? 200 - v * 70 : 255 - v * 25; im.data[i] = sh; im.data[i + 1] = sh; im.data[i + 2] = Math.min(255, sh + 6); im.data[i + 3] = al; }
        }
        cx.putImageData(im, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H);
        const d = noiseCanvas(256, 128, 24, 3, 5, v => [0, 0, 0, Math.max(0, (v - .45)) * 300]); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .55; for (let i = 0; i < 2; i++) x.drawImage(d, i * W / 2, 0, W / 2, H / 2), x.drawImage(d, i * W / 2, H / 2, W / 2, H / 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    function paintStars(x, W, H) {
        x.fillStyle = '#01030a'; x.fillRect(0, 0, W, H); const R = seeded(19);
        const mw = noiseCanvas(256, 128, 8, 5, 3, (v, xx, yy) => { const t = xx / 256 * TAU, by = 64 + Math.sin(t) * 34, d = Math.abs(yy - by) / 20, a = Math.max(0, 1 - d) * Math.max(0, v - .35) * 1.6; return [120 + v * 80, 110 + v * 70, 170 + v * 60, a * 120]; });
        if (CAN_FILTER) x.filter = 'blur(6px)'; x.drawImage(mw, 0, 0, W, H); if (CAN_FILTER) x.filter = 'none';
        for (let i = 0; i < 2600; i++) { const px = R() * W, py = R() * H, s = Math.pow(R(), 6) * 2.2 + .35, b = .35 + R() * .65, t = R(); x.fillStyle = t < .15 ? `rgba(255,215,180,${b})` : t < .3 ? `rgba(180,205,255,${b})` : `rgba(255,255,255,${b})`; x.beginPath(); x.arc(px, py, s, 0, TAU); x.fill(); }
    }
    function paintHalo(x, W, H, inner) {
        const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
        if (inner) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.86, 'rgba(0,0,0,0)'); g.addColorStop(.955, 'rgba(110,180,255,.28)'); g.addColorStop(.985, 'rgba(170,215,255,.55)'); g.addColorStop(1, 'rgba(170,215,255,0)'); }
        else { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.78, 'rgba(0,0,0,0)'); g.addColorStop(.8, 'rgba(120,185,255,.75)'); g.addColorStop(.84, 'rgba(80,140,255,.32)'); g.addColorStop(.92, 'rgba(60,110,240,.08)'); g.addColorStop(1, 'rgba(40,80,220,0)'); }
        x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    function paintHighlight(x, W, H, iso, ll, col) {
        x.clearRect(0, 0, W, H); const p = polysOf(iso), X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H, k = W / 2048;
        if (p) {
            x.beginPath(); tracePolys(x, p, W, H); x.fillStyle = col + '40'; x.fill('evenodd');
            if (CAN_FILTER) { x.save(); x.filter = `blur(${4 * k}px)`; x.strokeStyle = col; x.lineWidth = 7 * k; x.stroke(); x.restore(); }
            x.strokeStyle = '#fff7da'; x.lineWidth = 2.2 * k; x.stroke();
        } else { const g = x.createRadialGradient(X(ll[1]), Y(ll[0]), 0, X(ll[1]), Y(ll[0]), 40 * k); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    }

    /* ---------- save data (state.user.wv — the same shape as the first Word Voyage) ---------- */
    function W() {
        let u; try { u = state.user; } catch (e) { u = null; } if (!u) { Wn.__kgMem = Wn.__kgMem || {}; u = Wn.__kgMem; }
        u.wv = u.wv || {}; const w = u.wv;
        if (w.lv == null) { w.lv = 0; w.coins = 150; w.jar = 0; w.bonus = 0; w.book = {}; w.snd = true; w.daily = ''; w.words = 0; }
        w.book = w.book || {}; w.inv = w.inv || {}; Object.keys(BOOST).forEach((k) => { if (w.inv[k] == null) w.inv[k] = BOOST[k].start; });
        w.stars = w.stars || {}; w.st = w.st || { levels: w.lv || 0, perfect: 0, dailies: 0, learned: 0, countries: 0 }; w.qc = w.qc || {};
        if (w.say == null) w.say = false; if (w.hap == null) w.hap = true; w.own = w.own || []; w.eq = w.eq || {}; if (w.coins == null) w.coins = 150;
        return w;
    }
    function save() { try { if (typeof kgSave === 'function') kgSave(); else if (typeof pfSave === 'function') pfSave(); } catch (e) { } }
    const wvDay = (o) => { const d = new Date(Date.now() + (o || 0) * 864e5); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
    const buzz = (p) => { if (!W().hap) return; G3.buzz(p); };

    /* ---------- levels (identical to the old game, so level N is the same puzzle) ---------- */
    const LPL = 3, LPT = LPL * 4; let LV = null, POOL = null, POOLSET = null, NPRE = TRIPS.length * LPT, DICT = null;
    function data() { if (LV) return true; try { LV = WV_DATA.split('\n'); POOL = WV_POOL.split(' '); POOLSET = new Set(POOL); NPRE = Math.min(TRIPS.length * LPT, LV.length); return typeof WVE !== 'undefined'; } catch (e) { LV = null; return false; } }
    function dict() { if (DICT) return DICT; DICT = new Set(); try { const s = WV_DICT; let prev = '', i = 0; while (i < s.length) { const k = s.charCodeAt(i) - 48; i++; let j = i; while (j < s.length) { const c = s.charCodeAt(j); if (c >= 48 && c <= 57) break; j++; } const w = prev.slice(0, k) + s.slice(i, j); DICT.add(w); prev = w; i = j; } } catch (e) { } return DICT; }
    function parse(line) { const p = line.split('|'); const [cols, rows] = p[2].split(',').map(Number); return { letters: p[0], words: p[1].split(';').map((s) => { const a = s.split(','); return { w: a[0], x: +a[1], y: +a[2], d: +a[3] }; }), cols, rows }; }
    function genLevel(seed, L, tgt) {
        const r = WVE.rng(seed), cands = WVE.shuffle(POOL.filter((w) => w.length === L && !/(.).*\1.*\1/.test(w) && !/(ed|ing|s|er)$/.test(w)), r);
        for (const base of cands) { const subs = WVE.sub(base, POOL, 3); if (subs.length < tgt + 1) continue; const b = WVE.build(base, POOL, { seed, target: tgt, min: tgt - 1, maxW: 9, maxH: 9, tries: 30 }); if (!b || b.words.length < tgt - 1) continue; return { letters: base.toUpperCase(), words: b.words.map((x) => ({ w: x[0], x: x[1], y: x[2], d: x[3] })), cols: b.cols, rows: b.rows }; }
        return parse(LV[seed % LV.length]);
    }
    const levelAt = (i) => i < NPRE ? parse(LV[i]) : genLevel(9000 + i * 31, i % 3 === 2 ? 7 : 6, i % 3 === 2 ? 9 : 8);
    function meta(i) {
        if (i === 'daily') { const ti = (+wvDay()) % TRIPS.length; return { trip: TRIPS[ti], ti, lmI: 0, title: 'Daily puzzle', sub: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), storm: false }; }
        const k = i % NPRE, ti = Math.floor(k / LPT), t = TRIPS[ti], lmI = Math.floor((k % LPT) / LPL), plus = i >= NPRE;
        return { trip: t, ti, lmI, lm: t.lm[lmI], j: k % LPL, title: plus ? 'Voyage+ ' + (i - NPRE + 1) : t.n, sub: plus ? 'Endless · ' + t.n : t.lm[lmI] + ' · ' + ((k % LPL) + 1) + '/' + LPL, storm: plus ? (i - NPRE) % 6 === 5 : k % LPT === LPT - 1 };
    }
    const curTrip = () => Math.min(TRIPS.length - 1, Math.floor(Math.min(W().lv, NPRE - 1) / LPT));
    const ck = (x, y) => x + ',' + y;
    const cellsOf = (o) => { const a = []; for (let k = 0; k < o.w.length; k++) a.push(ck(o.x + (o.d ? 0 : k), o.y + (o.d ? k : 0))); return a; };
    function letterAt(L) { const m = {}; L.words.forEach((o) => cellsOf(o).forEach((c, k) => { m[c] = o.w[k].toUpperCase(); })); return m; }
    function treasure(L, i) {
        const r = WVE.rng(typeof i === 'number' ? 7000 + i * 13 : +wvDay()), cnt = {}; L.words.forEach((o) => cellsOf(o).forEach((c) => cnt[c] = (cnt[c] || 0) + 1));
        const firsts = new Set(L.words.map((o) => cellsOf(o)[0])); let c = Object.keys(cnt).filter((k) => cnt[k] === 1 && !firsts.has(k)); if (c.length < 2) c = Object.keys(cnt);
        return WVE.shuffle(c, r).slice(0, L.words.length >= 7 ? 2 : 1);
    }

    /* ---------- sound: letter notes and thunder on a small audio context of our own; the rest is G3.sfx ---------- */
    let NAC = null, NOUT = null;
    function nac() {
        if (G3.sfx.muted) return null;
        if (!NAC) { try { NAC = new (Wn.AudioContext || Wn.webkitAudioContext)(); NOUT = NAC.createGain(); NOUT.gain.value = .5; NOUT.connect(NAC.destination); } catch (e) { return null; } }
        if (NAC.state === 'suspended') NAC.resume().catch(() => { });
        return NAC;
    }
    function note(i) {
        const ac = nac(); if (!ac) return;
        try {
            const t = ac.currentTime, f = 392 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, i)] / 12);
            [[f, .12, 'triangle'], [f * 2, .035, 'sine']].forEach(([fr, v, ty]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .34); o.connect(g); g.connect(NOUT); o.start(t); o.stop(t + .36); });
        } catch (e) { }
    }
    function boom() {
        const ac = nac(); if (!ac) return;
        try { const t = ac.currentTime, n = (ac.sampleRate * 1.6) | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4); const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; const g = ac.createGain(); g.gain.value = .55; s.connect(f); f.connect(g); g.connect(NOUT); s.start(t + .05); } catch (e) { }
    }
    function burnerSnd() {
        const ac = nac(); if (!ac) return;
        try { const t = ac.currentTime, n = (ac.sampleRate * .7) | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const e = i / n; d[i] = (Math.random() * 2 - 1) * Math.min(1, e * 12) * Math.pow(1 - e, 1.5); } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .6; const g = ac.createGain(); g.gain.value = .12; s.connect(f); f.connect(g); g.connect(NOUT); s.start(t); } catch (e) { }
    }

    /* ---------- voice: Heart voice clips first, then the phone's English voice ---------- */
    let enVoice = null;
    function pickVoice() { try { const vs = speechSynthesis.getVoices() || [], en = vs.filter((v) => /^en(-|_|$)/i.test(v.lang)), us = en.filter((v) => /en[-_]US/i.test(v.lang)); enVoice = us.find((v) => /natural|neural|google/i.test(v.name)) || us[0] || en[0] || null; } catch (e) { } }
    function sysSay(text) {
        try { if (!('speechSynthesis' in Wn)) return; speechSynthesis.cancel(); if (!enVoice) pickVoice(); const u = new SpeechSynthesisUtterance(text); u.lang = (enVoice && enVoice.lang) || 'en-US'; if (enVoice) u.voice = enVoice; u.rate = .95; speechSynthesis.speak(u); } catch (e) { }
    }
    function say(text) {
        if (!text || G3.sfx.muted) return; hush();
        try { if (Wn.LRHV && typeof LRHV.speak === 'function') { Promise.resolve(LRHV.speak(text)).then((ok) => { if (!ok && S.open) sysSay(text); }, () => { if (S.open) sysSay(text); }); return; } } catch (e) { }
        sysSay(text);
    }
    function hush() { try { if (Wn.LRHV && LRHV.stop) LRHV.stop(); } catch (e) { } try { if ('speechSynthesis' in Wn) speechSynthesis.cancel(); } catch (e) { } }

    /* =====================================================================
       3D: one stage, two worlds — the globe (map + travel) and a country diorama (puzzle)
       ===================================================================== */
    let st = null, T = null, R = null;
    const PAINT = {};   /* painted globe canvases are kept for the page, so reopening is quick */
    function canvasOf(slot, key, w, h, fn) { let p = PAINT[slot]; if (!p || p.key !== key) { const c = D.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); p = PAINT[slot] = { key, c }; } return p.c; }
    function ctex(c, srgb) { const t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.wrapS = T.RepeatWrapping; return t; }
    const ll2v = (lat, lon, out) => (out || new T.Vector3()).set(Math.cos(lon * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), -Math.sin(lon * RAD) * Math.cos(lat * RAD));
    const v2ll = (v) => [Math.asin(clamp(v.y, -1, 1)) / RAD, Math.atan2(-v.z, v.x) / RAD];
    const lonD = (a, b) => { let d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };
    function slerpV(a, b, t, out) { const d = clamp(a.dot(b), -1, 1), om = Math.acos(d); if (om < 1e-4) return out.copy(a); const s = Math.sin(om), ka = Math.sin((1 - t) * om) / s, kb = Math.sin(t * om) / s; return out.set(a.x * ka + b.x * kb, a.y * ka + b.y * kb, a.z * ka + b.z * kb); }
    const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

    /* real CC0 photo light (G3.env) rendered into our own PMREM target, cached per open */
    function photoEnv(name) {
        if (!R.penv[name]) R.penv[name] = (async () => { const tmp = { T, tier: st.tier, renderer: st.renderer, scene: { environment: null } }; let ok = false; try { ok = await G3.env(tmp, name, {}); } catch (e) { } return ok && R ? tmp.scene.environment : null; })();
        return R.penv[name];
    }
    function pbrInto(mat, name, rep, keys, extra) {
        if (!G3.pbr) return; const b = R.curBag; G3.pbr(T, name, { repeat: rep }).then((p) => { if (!p || !R || (b && b.dead)) { if (p) Object.values(p).forEach((t) => t.dispose()); return; } Object.keys(p).forEach((k) => { (b || R.xtex).push ? R.xtex.push(p[k]) : b.add(p[k]); if (!keys || keys.includes(k)) mat[k] = p[k]; }); if (extra) extra(mat); mat.needsUpdate = true; }).catch(() => { });
    }
    const ENVN = { egypt: 'sunset', turkey: 'sunset', morocco: 'sunset', kenya: 'sunset', usa: 'sunset', uzbek: 'sunset', india: 'sunset', italy: 'sunset', spain: 'sunset', norway: 'night_city', japan: 'meadow', china: 'meadow', mexico: 'meadow', peru: 'meadow', brazil: 'meadow', uk: 'meadow', canada: 'meadow', france: 'meadow' };

    function init3D(host) {
        T = Wn.THREE; R = { tier: G3.tier() };
        st = G3.stage(host, { fov: 36, far: 420, near: .02, post: true, bloom: { strength: .25, radius: .6, threshold: .92 }, vignette: { offset: .95, darkness: .8 }, exposure: .98, envIntensity: .55 });
        R.penv = {}; R.xtex = []; R.lmAnim = [];
        R.tier = st.tier; R.low = st.tier === 'low';
        R.envRoom = st.scene.environment; R.pm = new T.PMREMGenerator(st.renderer); R.envSky = null;
        R.v1 = new T.Vector3(); R.v2 = new T.Vector3(); R.v3 = new T.Vector3(); R.v4 = new T.Vector3(); R.q1 = new T.Quaternion(); R.up = new T.Vector3(0, 1, 0); R.c1 = new T.Color();
        makeSky(); makeLights(); makeStars(); buildGlobe();
        R.balG = makeBalloon(!R.low); R.balG.scale.setScalar(.085); st.scene.add(R.balG); scaleLight(R.balG);
        R.windU = { value: new T.Vector2(0, 1) };
        R.dio = new T.Group(); R.dio.visible = false; st.scene.add(R.dio); R.dioFor = null; R.dbag = null;
        R.fog = new T.Fog(0xffffff, 30, 140);
        makeRain();
        R.cam = { D: G3.spring(6, { k: 28, c: 10.6 }), x: G3.spring(0, { k: 28, c: 10.6 }), y: G3.spring(0, { k: 28, c: 10.6 }) };
        R.dc = { z: G3.spring(0, { k: 20, c: 9 }), y: G3.spring(0, { k: 20, c: 9 }) };
        R.world = 'globe';
        st.onResize = () => { layoutAll(); };
        st.add(frame); st.start();
    }

    /* ---------- sky dome (gradient + sun glow), lights, stars ---------- */
    function makeSky() {
        const u = { top: { value: new T.Color('#02040c') }, mid: { value: new T.Color('#071029') }, bot: { value: new T.Color('#02040c') }, sunDir: { value: new T.Vector3(.4, .3, -1) }, sunC: { value: new T.Color('#fff1d6') }, sunI: { value: 0 }, inv: { value: 0 } };
        const m = new T.ShaderMaterial({
            uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
            vertexShader: 'varying vec3 vw;void main(){vw=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: 'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunC;uniform float sunI;uniform float inv;varying vec3 vw;' +
                'void main(){vec3 d=normalize(vw);float h=d.y;vec3 c=h>0.?mix(mid,top,pow(smoothstep(0.,.45,h),.62)):mix(mid,bot,smoothstep(0.,.1,-h));c=mix(c,top*.8,smoothstep(.5,1.,h));' +
                'float s=max(dot(d,normalize(sunDir)),0.);c+=sunC*sunI*(pow(s,6.)*.2+pow(s,3.)*.16*(1.-smoothstep(0.,.35,abs(h))));c=max(mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.22),0.);' +
                'if(inv>.5){vec3 y=min(c,vec3(.95));vec3 a=1.-.983729*y;vec3 b=.0245786-.432951*y;vec3 k=-(.000090537+.238081*y);c=min((-b+sqrt(b*b-4.*a*k))/(2.*a)*.6,vec3(1.05));}' +
                'c+=sunC*sunI*(smoothstep(.9993,.9997,s)*6.+pow(s,90.)*.7);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
        });
        u.inv.value = st.composer ? 1 : 0; R.sky = new T.Mesh(new T.SphereGeometry(200, 40, 24), m); R.sky.renderOrder = -10; R.sky.frustumCulled = false; R.skyU = u; st.scene.add(R.sky);
        R.skyBase = { top: new T.Color(), mid: new T.Color(), bot: new T.Color() }; R.skyStorm = { top: new T.Color('#1d232e'), mid: new T.Color('#4a5260'), bot: new T.Color('#2c323b') };
    }
    function makeLights() {
        R.hemi = new T.HemisphereLight(0xcfe4ff, 0x3a2e22, .4); st.scene.add(R.hemi);
        R.key = new T.DirectionalLight(0xfff2dc, 2.6); R.key.position.set(-3.5, 2.3, 5); st.scene.add(R.key); st.scene.add(R.key.target);
        if (st.renderer.shadowMap.enabled) { const k = R.key; k.castShadow = true; const s = st.tier === 'high' ? 2048 : 1024; k.shadow.mapSize.set(s, s); k.shadow.bias = -.0005; k.shadow.normalBias = .03; const c = k.shadow.camera; c.left = -16; c.right = 16; c.top = 16; c.bottom = -10; c.near = 1; c.far = 80; k.shadow.radius = 5; }
        R.fill = new T.DirectionalLight(0x9ad0ff, .5); R.fill.position.set(5, 1, -4); st.scene.add(R.fill);
    }
    function makeStars() {
        const g = new T.Group(); R.stars = g; st.scene.add(g); const rr = seeded(19);
        [[R.low ? 700 : 1600, 1.4, .8], [R.low ? 90 : 220, 2.6, 1]].forEach(([n, size, op]) => {
            const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) { const u = rr() * 2 - 1, a = rr() * TAU, r = Math.sqrt(1 - u * u); p[i * 3] = r * Math.cos(a) * 150; p[i * 3 + 1] = u * 150; p[i * 3 + 2] = r * Math.sin(a) * 150; const t = rr(), b = .55 + rr() * .45; c[i * 3] = (t < .2 ? 1 : t < .35 ? .75 : .95) * b; c[i * 3 + 1] = (t < .2 ? .86 : t < .35 ? .84 : .95) * b; c[i * 3 + 2] = (t < .2 ? .74 : 1) * b; }
            const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('color', new T.BufferAttribute(c, 3));
            const pts = new T.Points(geo, new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: op, depthWrite: false, fog: false })); pts.frustumCulled = false; g.add(pts);
        });
        /* a faint milky way band */
        const c = D.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 70, 0, 186); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(120,130,190,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
        const nf = noiseField(256, 128, 8, 5, 3); const im = x.getImageData(0, 0, 512, 256); for (let y = 0; y < 256; y++) for (let xx = 0; xx < 512; xx++) { const v = nf[(y >> 1) * 256 + (xx >> 1)], i = (y * 512 + xx) * 4; im.data[i + 3] = im.data[i + 3] * clamp((v - .3) * 2.2, 0, 1); } x.putImageData(im, 0, 0);
        const mw = new T.Mesh(new T.SphereGeometry(160, 32, 16), new T.MeshBasicMaterial({ map: ctex(c), side: T.BackSide, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
        mw.rotation.set(.9, 0, .5); g.add(mw);
    }

    /* ---------- the globe ---------- */
    const texSize = () => st.tier === 'high' ? 4096 : 2048;
    function earthCanvas() { const w = texSize(); return canvasOf('earth', WORLD.src + w, w, w / 2, (x, W2, H2) => paintEarth(x, W2, H2, allPolys())); }
    function roughCanvas() { const w = 1024; return canvasOf('rough', WORLD.src + w, w, w / 2, (x, W2, H2) => { x.fillStyle = '#3c3c3c'; x.fillRect(0, 0, W2, H2); x.beginPath(); tracePolys(x, allPolys(), W2, H2); x.fillStyle = '#ececec'; x.fill('evenodd'); }); }
    function cloudCanvas(storm) { const w = 2048; return canvasOf(storm ? 'storm' : 'clouds', 'c' + w, w, w / 2, (x, W2, H2) => paintClouds(x, W2, H2, storm)); }
    function buildGlobe() {
        const g = R.globe = new T.Group(); st.scene.add(g); const spin = R.spin = new T.Group(); g.add(spin);
        const seg = st.tier === 'high' ? 128 : st.tier === 'mid' ? 96 : 64;
        R.earthTex = ctex(earthCanvas()); R.roughTex = ctex(roughCanvas(), false);
        R.earth = new T.Mesh(new T.SphereGeometry(1, seg, seg >> 1), new T.MeshStandardMaterial({ map: R.earthTex, roughnessMap: R.roughTex, roughness: 1, metalness: 0, bumpMap: R.earthTex, bumpScale: 1.2 }));
        spin.add(R.earth);
        R.hlTex = null; R.hl = new T.Mesh(new T.SphereGeometry(1.0018, seg, seg >> 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .95 })); R.hl.visible = false; spin.add(R.hl);
        R.cloudTex = ctex(cloudCanvas(false));
        R.cloudSh = new T.Mesh(new T.SphereGeometry(1.004, seg, seg >> 1), new T.MeshBasicMaterial({ map: R.cloudTex, color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); spin.add(R.cloudSh);
        R.clouds = new T.Mesh(new T.SphereGeometry(1.014, seg, seg >> 1), new T.MeshStandardMaterial({ map: R.cloudTex, transparent: true, depthWrite: false, roughness: 1, metalness: 0 })); spin.add(R.clouds);
        const fres = (back, col, a, b) => new T.ShaderMaterial({
            uniforms: { c: { value: new T.Color(col) }, a: { value: a }, b: { value: b } }, side: back ? T.BackSide : T.FrontSide, blending: T.AdditiveBlending, transparent: true, depthWrite: false,
            vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
            fragmentShader: back ? 'uniform vec3 c;uniform float a;uniform float b;varying vec3 vN;varying vec3 vV;void main(){float s=clamp(-dot(vN,vV),0.,1.);float i=pow(clamp(s/a,0.,1.),b)*smoothstep(1.,.55,s/a);gl_FragColor=vec4(c*i,1.);}'
                : 'uniform vec3 c;uniform float a;uniform float b;varying vec3 vN;varying vec3 vV;void main(){float s=1.-clamp(dot(vN,vV),0.,1.);float i=pow(s,b)*a;gl_FragColor=vec4(c*i,1.);}'
        });
        R.atmo = new T.Mesh(new T.SphereGeometry(1.055, 64, 32), fres(true, '#6cbcff', .34, 1.9)); g.add(R.atmo);
        R.rim = new T.Mesh(new T.SphereGeometry(1.016, 64, 32), fres(false, '#8fd0ff', .7, 3.6)); g.add(R.rim);
        /* ports */
        R.pinGeo = { stem: new T.CylinderGeometry(.0035, .0035, .05, 6).translate(0, .025, 0), head: new T.SphereGeometry(.016, 20, 14).scale(1, 1.15, 1).translate(0, .058, 0), halo: new T.CircleGeometry(.05, 32).rotateX(-Math.PI / 2).translate(0, .002, 0), ring: new T.TorusGeometry(.03, .0032, 8, 40).rotateX(Math.PI / 2) };
        const pm = (c, e, ei) => new T.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: ei, metalness: .35, roughness: .3 });
        R.pinMat = { done: pm('#ffd36a', '#ffb020', .7), now: pm('#7ff5df', '#2de0c0', .9), lock: pm('#9aa6bd', '#000000', 0), sel: pm('#ffffff', '#ffffff', .6) };
        R.metPin = new T.MeshStandardMaterial({ color: '#d9dde4', metalness: 1, roughness: .3 });
        { const c = D.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,120,.9)'); g.addColorStop(.35, 'rgba(255,190,80,.35)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); R.haloT = ctex(c); R.haloM = new T.MeshBasicMaterial({ map: R.haloT, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); }
        R.pins = TRIPS.map((t, i) => {
            const v = ll2v(t.ll[0], t.ll[1]), g2 = new T.Group(); g2.position.copy(v); g2.quaternion.setFromUnitVectors(R.up, v);
            const stem = new T.Mesh(R.pinGeo.stem, R.metPin), head = new T.Mesh(R.pinGeo.head, R.pinMat.lock), ring = new T.Mesh(R.pinGeo.ring, R.pinMat.lock), halo = new T.Mesh(R.pinGeo.halo, R.haloM);
            g2.add(stem, head, ring, halo); spin.add(g2); return { g: g2, stem, head, ring, halo, v, i, st: 'lock' };
        });
        R.arcs = []; R.arcMat = { past: new T.MeshStandardMaterial({ color: '#ffd36a', emissive: '#ffb020', emissiveIntensity: .9, roughness: .4 }), next: new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95 }), lock: new T.MeshBasicMaterial({ color: '#c7d2e3', transparent: true, opacity: .14, depthWrite: false }) };
        routes();
        R.V = { lat: 20, lon: 10, tlat: 20, tlon: 10 };
        loadWorld().then((l) => { if (!l || !R || !R.earth) return; const c = earthCanvas(); R.earthTex.image = c; R.earthTex.needsUpdate = true; R.roughTex.image = roughCanvas(); R.roughTex.needsUpdate = true; hlFor = null; highlight(); });
    }
    let hlFor = null;
    function highlight() {
        if (!R || !R.hl) return; const t = TRIPS[S.sel], key = WORLD.src + t.id; if (hlFor === key) return; hlFor = key;
        const c = D.createElement('canvas'); c.width = 2048; c.height = 1024; paintHighlight(c.getContext('2d'), 2048, 1024, t.iso, t.ll, t.c);
        if (R.hlTex) R.hlTex.dispose(); R.hlTex = ctex(c); R.hl.material.map = R.hlTex; R.hl.material.needsUpdate = true; R.hl.visible = true;
    }
    /* great-circle routes between ports: gold where you have been, white dashes to the next stop */
    function routes() {
        if (!R || !R.spin) return; R.arcs.forEach((a) => { R.spin.remove(a); a.geometry.dispose(); }); R.arcs = [];
        const cur = curTrip(), done = W().lv >= NPRE;
        for (let i = 0; i < TRIPS.length - 1; i++) {
            const a = ll2v(TRIPS[i].ll[0], TRIPS[i].ll[1]), b = ll2v(TRIPS[i + 1].ll[0], TRIPS[i + 1].ll[1]), om = Math.acos(clamp(a.dot(b), -1, 1)), N = Math.max(16, Math.round(om * 70)), past = i < cur || done, nxt = i === cur && !done;
            const pt = (k) => { const t = k / N, v = slerpV(a, b, t, new T.Vector3()); return v.multiplyScalar(1.012 + Math.sin(Math.PI * t) * (.015 + Math.min(om, 2) * .03)); };
            let geo;
            if (past || !nxt) { const P = []; for (let k = 0; k <= N; k++) P.push(pt(k)); geo = new T.TubeGeometry(new T.CatmullRomCurve3(P), N * 2, past ? .0042 : .0022, 6, false); }
            else { const parts = []; for (let k = 0; k < N; k += 2) parts.push(new T.TubeGeometry(new T.LineCurve3(pt(k), pt(Math.min(N, k + 1))), 1, .0034, 5, false)); geo = T.mergeGeometries(parts); parts.forEach((p) => p.dispose()); }
            const m = new T.Mesh(geo, past ? R.arcMat.past : nxt ? R.arcMat.next : R.arcMat.lock); R.spin.add(m); R.arcs.push(m);
        }
        R.pins.forEach((p) => { p.st = p.i < cur || done ? 'done' : p.i === cur ? 'now' : 'lock'; const m = R.pinMat[p.st]; p.head.material = p.ring.material = m; p.ring.visible = p.st === 'now'; p.halo.visible = p.st !== 'lock'; p.head.scale.setScalar(p.st === 'lock' ? .7 : 1); });
    }

    /* ---------- the balloon: twelve fabric gores, wicker basket, ropes, burner with a live flame ---------- */
    function paintEnvelope(x, w, h, skin) {
        const s = SKINS.find((k) => k.id === skin) || SKINS[0], n = 12, cw = w / n;
        for (let i = 0; i < n; i++) { x.fillStyle = s.cols[i % s.cols.length]; x.fillRect(i * cw, 0, cw + 1, h); }
        if (s.ikat) for (let i = 0; i < n; i++) { x.fillStyle = s.cols[(i + 2) % s.cols.length]; for (let y = h * .1; y < h * .85; y += 46) { x.beginPath(); x.moveTo(i * cw + cw * .15, y); x.lineTo(i * cw + cw / 2, y + 22); x.lineTo(i * cw + cw * .85, y); x.lineTo(i * cw + cw / 2, y + 9); x.closePath(); x.fill(); } }
        else if (s.cols.length === 2) { x.fillStyle = s.cols[1]; for (let i = 0; i < n; i += 2) { x.beginPath(); x.moveTo(i * cw, h * .12); x.lineTo(i * cw + cw, h * .3); x.lineTo(i * cw + cw, h * .36); x.lineTo(i * cw, h * .18); x.fill(); } x.fillStyle = s.cols[0]; for (let i = 1; i < n; i += 2) { x.beginPath(); x.moveTo(i * cw, h * .3); x.lineTo(i * cw + cw, h * .12); x.lineTo(i * cw + cw, h * .18); x.lineTo(i * cw, h * .36); x.fill(); } }
        /* seams + load tapes */
        x.fillStyle = 'rgba(40,20,10,.32)'; for (let i = 0; i < n; i++) x.fillRect(i * cw - 1.5, 0, 3, h);
        x.fillStyle = 'rgba(40,20,10,.18)'; for (let k = 1; k < 9; k++) x.fillRect(0, h * k / 9, w, 2);
        /* crown and skirt */
        let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.08, 'rgba(255,255,255,0)'); g.addColorStop(.86, 'rgba(0,0,0,0)'); g.addColorStop(.93, 'rgba(30,18,10,.55)'); g.addColorStop(1, 'rgba(30,18,10,.85)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < n; i++) { g = x.createLinearGradient(i * cw, 0, i * cw + cw, 0); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(i * cw, 0, cw, h); }
    }
    function wickerCanvas() {
        return canvasOf('wicker', 'w', 256, 256, (x) => {
            x.fillStyle = '#6b4423'; x.fillRect(0, 0, 256, 256);
            for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const o = (r + c) % 2, y = r * 16, xx = c * 16, g = x.createLinearGradient(xx, y, o ? xx + 16 : xx, o ? y : y + 16); g.addColorStop(0, '#7a4d26'); g.addColorStop(.5, '#c48a4e'); g.addColorStop(1, '#7a4d26'); x.fillStyle = g; x.fillRect(xx + 1, y + 1, 14, 14); }
            x.strokeStyle = 'rgba(40,22,8,.6)'; x.lineWidth = 2; for (let k = 0; k <= 256; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 256); x.moveTo(0, k); x.lineTo(256, k); x.stroke(); }
        });
    }
    function balloonParts() {
        if (R.bp) return R.bp;
        const prof = [[.1, .62], [.15, .7], [.27, .86], [.41, 1.07], [.51, 1.3], [.555, 1.52], [.54, 1.74], [.47, 1.93], [.35, 2.07], [.2, 2.15], [.07, 2.185], [0, 2.19]].map((p) => new T.Vector2(p[0], p[1]));
        const env = new T.LatheGeometry(prof, st.tier === 'low' ? 48 : 96); const P = env.attributes.position, U = env.attributes.uv;
        for (let k = 0; k < P.count; k++) { const u = U.getX(k), f = .955 + .045 * Math.pow(Math.abs(Math.sin(Math.PI * 12 * u)), .5); P.setX(k, P.getX(k) * f); P.setZ(k, P.getZ(k) * f); }
        env.computeVertexNormals();
        const envC = D.createElement('canvas'); envC.width = 1024; envC.height = 512; const envT = ctex(envC); R.envC = envC;
        const wk = ctex(wickerCanvas()); wk.wrapT = T.RepeatWrapping; wk.repeat.set(2, 1.4);
        const rope = new T.CylinderGeometry(.0045, .0045, 1, 5).translate(0, .5, 0);
        R.bp = {
            env, rope, basket: new T.RoundedBoxGeometry(.28, .22, .28, 2, .035), rim: new T.RoundedBoxGeometry(.31, .035, .31, 2, .015),
            ring: new T.TorusGeometry(.1, .008, 6, 28).rotateX(Math.PI / 2), burner: new T.CylinderGeometry(.045, .055, .07, 14), flame: new T.ConeGeometry(.045, .2, 14, 1, true), core: new T.ConeGeometry(.022, .12, 10),
            envM: new T.MeshPhysicalMaterial({ map: envT, roughness: .58, metalness: 0, clearcoat: .25, clearcoatRoughness: .5, sheen: 1, sheenRoughness: .45, sheenColor: new T.Color('#ffffff'), side: T.DoubleSide }),
            wickM: new T.MeshStandardMaterial({ map: wk, bumpMap: wk, bumpScale: 2, roughness: .9 }), rimM: new T.MeshStandardMaterial({ color: '#4a2c16', roughness: .55 }),
            ropeM: new T.MeshStandardMaterial({ color: '#3b2a1a', roughness: .8 }), metM: new T.MeshStandardMaterial({ color: '#c9ccd2', metalness: .9, roughness: .25 }),
            flM: new T.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false }), coM: new T.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }),
            envT
        };
        pbrInto(R.bp.envM, 'fabric_canvas', [10, 5], ['normalMap'], (m) => { m.normalScale.set(.5, .5); });
        skinBalloon();
        return R.bp;
    }
    function skinBalloon() { if (!R || !R.bp) return; const x = R.envC.getContext('2d'); x.clearRect(0, 0, 1024, 512); paintEnvelope(x, 1024, 512, W().eq.bal || 'classic'); R.bp.envT.needsUpdate = true; }
    function makeBalloon(withLight) {
        const b = balloonParts(), g = new T.Group(), mk = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y || 0; o.castShadow = true; g.add(o); return o; };
        mk(b.env, b.envM); mk(b.basket, b.wickM, .11); mk(b.rim, b.rimM, .225); mk(b.ring, b.metM, .62); mk(b.burner, b.metM, .45);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
            const a = R.v1.set(sx * .125, .24, sz * .125), c = R.v2.set(sx * .072, .62, sz * .072), len = a.distanceTo(c), r = new T.Mesh(b.rope, b.ropeM);
            r.position.copy(a); r.scale.set(1, len, 1); r.quaternion.setFromUnitVectors(R.up, R.v3.subVectors(c, a).normalize()); g.add(r);
        });
        const fl = mk(b.flame, b.flM, .57), co = mk(b.core, b.coM, .53); fl.castShadow = co.castShadow = false;
        let light = null; if (withLight) { light = new T.PointLight(0xff9440, 0, 3, 2); light.position.y = .8; g.add(light); }
        g.userData = { fl, co, light, fire: 0, next: 1 + Math.random() * 3, base: 1 };
        return g;
    }
    function scaleLight(b) { const u = b.userData; u.base = b.scale.x; if (u.light) u.light.distance = 3 * u.base; }
    function balloonTick(b, dt, t) {
        const u = b.userData; u.next -= dt; if (u.next < 0) { u.fire = 1; u.next = 2.5 + Math.random() * 4; if (b === R.dioBal && S.mode === 'play' && Math.random() < .5) burnerSnd(); }
        u.fire = Math.max(0, u.fire - dt * .9); const f = .25 + u.fire * .75, fl = f * (.85 + Math.sin(t * 37) * .1 + Math.sin(t * 23.3) * .08);
        u.fl.scale.set(.8 + fl * .3, .35 + fl * 1.1, .8 + fl * .3); u.co.scale.set(1, .4 + fl, 1); u.fl.material.opacity = .45 + fl * .5;
        if (u.light) u.light.intensity = (.15 + fl * 2.4) * u.base * u.base * (R.world === 'globe' ? 1 : 1.6);
    }

    /* ---------- storm rain ---------- */
    function makeRain() {
        const n = R.low ? 260 : 700, p = new Float32Array(n * 6), rr = seeded(5); R.rainN = n; R.rainP = p;
        for (let i = 0; i < n; i++) { const x = (rr() - .5) * 50, y = rr() * 30, z = (rr() - .5) * 40 + 2; p[i * 6] = x; p[i * 6 + 1] = y; p[i * 6 + 2] = z; p[i * 6 + 3] = x - .12; p[i * 6 + 4] = y - .9; p[i * 6 + 5] = z; }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3));
        R.rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: '#cfdcf0', transparent: true, opacity: 0, depthWrite: false })); R.rain.frustumCulled = false; R.rain.visible = false; st.scene.add(R.rain);
        R.boltP = new Float32Array(24 * 3); const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(R.boltP, 3));
        R.bolt = new T.Line(bg, new T.LineBasicMaterial({ color: '#eef4ff', transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, fog: false })); R.bolt.visible = false; R.bolt.frustumCulled = false; st.scene.add(R.bolt);
        R.boltL = new T.PointLight(0xd8e6ff, 0, 120, 1.2); R.boltL.position.set(0, 26, -30); st.scene.add(R.boltL);
    }

    /* ---------- world switching (globe <-> diorama) ---------- */
    function setWorld(wd, trip) {
        R.world = wd; const gl = wd === 'globe';
        R.globe.visible = R.stars.visible = R.balG.visible = gl; R.dio.visible = !gl;
        if (gl) {
            R.rain.visible = false; S.storm = 0; S.flash = 0;
            st.scene.fog = null; st.scene.environment = R.envRoom; st.scene.environmentIntensity = .5; st.renderer.toneMappingExposure = .98;
            R.skyBase.top.set('#02040c'); R.skyBase.mid.set('#071029'); R.skyBase.bot.set('#02040c'); R.skyU.sunI.value = 0;
            R.key.position.set(-3.5, 2.3, 5); R.key.target.position.set(0, 0, 0); R.key.intensity = 2.7; R.key.color.set('#fff3e0'); R.key.castShadow = false;
            R.hemi.intensity = .18; R.fill.intensity = .35;
        } else {
            buildDio(trip); const L = LOOK[trip.id];
            R.skyBase.top.set(L.top); R.skyBase.mid.set(L.mid); R.skyBase.bot.set(L.bot); R.skyU.sunDir.value.set(L.sun[0], L.sun[1], L.sun[2]); R.skyU.sunI.value = L.night ? .25 : 1; R.skyU.sunC.value.set(L.night ? '#cfe0ff' : '#fff0d0');
            R.fog.near = 55; R.fog.far = L.night ? 150 : 185; st.scene.fog = R.fog; st.renderer.toneMappingExposure = L.night ? 1.3 : .98;
            st.scene.environment = R.envSky; st.scene.environmentIntensity = L.night ? .35 : .75;
            R.key.position.set(L.sun[0] > 0 ? 17 : -17, L.night ? 14 : 11, 12); R.key.target.position.set(0, 2, -4); R.key.intensity = L.night ? 1.6 : L.soft ? 2 : 3.1; R.key.color.set(L.night ? '#b8ccff' : ENVN[trip.id] === 'sunset' ? '#ffd29a' : '#fff1dc'); R.key.castShadow = st.renderer.shadowMap.enabled;
            R.hemi.color.set(L.night ? '#38507a' : '#b9d2ff'); R.hemi.groundColor.set(L.g2); R.hemi.intensity = L.night ? .6 : .5; R.fill.intensity = .25; R.fill.color.set('#9cc4ff');
            const want = trip.id; photoEnv(ENVN[trip.id] || 'sunny').then((t) => { if (t && R && R.world === 'dio' && R.dioFor === want) { st.scene.environment = t; st.scene.environmentIntensity = L.night ? .45 : .8; } });
        }
        skyNow(0);
    }
    function skyNow(k) { const u = R.skyU, b = R.skyBase, s = R.skyStorm; u.top.value.copy(b.top).lerp(s.top, k); u.mid.value.copy(b.mid).lerp(s.mid, k); u.bot.value.copy(b.bot).lerp(s.bot, k); if (R.world !== 'globe') { const f = st.scene.fog.color.copy(u.mid.value).lerp(u.bot.value, .3); if (u.inv.value) { const iv = (y) => { y = Math.min(y, .95); const a = 1 - .983729 * y, b = .0245786 - .432951 * y, k = -(.000090537 + .238081 * y); return Math.min((-b + Math.sqrt(b * b - 4 * a * k)) / (2 * a) * .6, 1.05); }; f.setRGB(iv(f.r), iv(f.g), iv(f.b)); } } }

    /* ---------- country dioramas ---------- */
    function disposeDio() {
        if (!R.dbag) return; R.dio.children.slice().forEach((c) => R.dio.remove(c)); R.dbag.dead = true; if (R.lbag) { R.lbag.dead = true; R.lbag.forEach((x) => { try { x.dispose(); } catch (e) { } }); } R.lbag = null; R.lmG = null; R.lmAnim = []; R.lmBuild = null; R.lmFor = null;
        R.dbag.forEach((x) => { try { x.dispose(); } catch (e) { } }); R.dbag = null; R.dioFor = null; R.dioBal = null; R.dioClouds = null; R.aurora = null;
    }
    function buildDio(trip) {
        if (R.dioFor === trip.id) { if (R.lmFor !== (S.lmI | 0) && R.lmBuild) R.lmBuild(S.lmI | 0); return; } disposeDio();
        let bag = R.dbag = new Set(), rr = seeded(trip.id.length * 977 + trip.id.charCodeAt(0) * 31); const L = LOOK[trip.id], low = R.low; R.curBag = bag;
        const M = (c, o) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .82, metalness: 0 }, o || {})); bag.add(m); return m; };
        const Gm = (g) => { bag.add(g); return g; };
        let root = R.dio; const put = (geo, mat, x, y, z, par) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true; (par || root).add(m); return m; };
        const box = (w, h, d, mat, x, y, z, par) => put(Gm(new T.RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * .08)), mat, x, y + h / 2, z, par);
        const cyl = (rt, rb, h, mat, x, y, z, seg, par) => put(Gm(new T.CylinderGeometry(rt, rb, h, seg || 20)), mat, x, y + h / 2, z, par);
        const cone = (r, h, mat, x, y, z, seg, par) => put(Gm(new T.ConeGeometry(r, h, seg || 20)), mat, x, y + h / 2, z, par);
        const dome = (r, mat, x, y, z, sy, par) => { const m = put(Gm(new T.SphereGeometry(r, 28, 14, 0, TAU, 0, Math.PI / 2)), mat, x, y, z, par); m.scale.y = sy || 1; return m; };
        const onion = (r, mat, x, y, z, par) => put(Gm(new T.LatheGeometry([[0, 0], [r * .9, 0], [r * 1.05, r * .35], [r, r * .8], [r * .6, r * 1.25], [r * .2, r * 1.6], [r * .05, r * 1.9], [0, r * 2.05]].map((p) => new T.Vector2(p[0], p[1])), 28)), mat, x, y, z, par);
        const lattice = (c) => { const cv = D.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(0, 0, 128, 128); x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 128); x.moveTo(128, 0); x.lineTo(0, 128); x.stroke(); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; bag.add(t); const m = M(c, { alphaMap: t, alphaTest: .5, side: T.DoubleSide, metalness: .45, roughness: .5 }); return { m, t }; };
        const windows = (c, lit) => { const cv = D.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 128); for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { x.fillStyle = lit && Math.random() < .55 ? '#ffd98a' : 'rgba(30,40,60,.75)'; x.fillRect(5 + k * 15, 6 + r * 15, 9, 10); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; bag.add(t); return t; };
        /* terrain */
        const water = !!L.water, hgt = (x, z) => {
            const d = Math.hypot(x, z + 2); let h = (Math.sin(x * .11 + 1.3) + Math.sin(z * .09 + .4)) * .7 + Math.sin(x * .045 - z * .05) * 1.6 + Math.sin(x * .3 + z * .21) * .12;
            if (L.dunes) h = Math.sin(x * .16 + Math.sin(z * .08) * 2) * 1.1 + Math.sin(z * .23 + x * .05) * .5 + 1;
            h *= smooth(9, 26, d); h += smooth(30, 70, d) * (L.tall ? 7 : 3.5);
            if (water) h -= 3.2 * smooth(4, 9, z) * (1 - smooth(40, 60, Math.abs(x) + z * .2));
            return h;
        };
        const seg = low ? 70 : 120, tg = Gm(new T.PlaneGeometry(190, 190, seg, seg)); tg.rotateX(-Math.PI / 2);
        const tp = tg.attributes.position, col = new Float32Array(tp.count * 3), c1 = new T.Color(L.g1), c2 = new T.Color(L.g2), cs = new T.Color('#e8d6a8'), cc = new T.Color();
        for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), h = hgt(x, z); tp.setY(i, h); const n = .5 + .5 * Math.sin(x * .37 + Math.sin(z * .29) * 1.7) * Math.cos(z * .41 - x * .13); cc.copy(c1).lerp(c2, n); if (water && h < .25) cc.lerp(cs, clamp((.25 - h) * 2.2, 0, 1)); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
        tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals();
        const terM = M('#ffffff', { vertexColors: true, roughness: .96 }), ter = put(tg, terM); ter.castShadow = false; pbrInto(terM, L.dunes || L.g1 > '#b' ? 'dirt' : 'grass', [36, 36], ['normalMap', 'roughnessMap'], (m) => { m.normalScale.set(L.dunes ? 1.4 : 1, L.dunes ? 1.4 : 1); });
        if (water) { if (!R.ripT) R.ripT = ripTex(); const wm = new T.MeshPhysicalMaterial({ color: L.water, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, transparent: true, opacity: .92, normalMap: R.ripT, normalScale: new T.Vector2(.4, .4) }); bag.add(wm); const wg = Gm(new T.PlaneGeometry(400, 400)); wg.rotateX(-Math.PI / 2); const wv = put(wg, wm, 0, -.55, 0); wv.castShadow = false; }
        /* distant mountains */
        const mg = Gm(new T.ConeGeometry(1, 1, low ? 14 : 22, 6)); { const p = mg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5; if (y > .02 && y < .98) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + Math.sin(a * 5 + y * 7) * .12 + Math.sin(a * 11) * .05; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } } mg.computeVertexNormals(); }
        const mm = M(L.mtn, { roughness: 1, flatShading: false }), snow = M('#f4f7fb', { roughness: .7 });
        for (let k = 0; k < (low ? 7 : 11); k++) {
            const a = -Math.PI * (.08 + .84 * (k + rr() * .6) / (low ? 7 : 11)), dd = 62 + rr() * 40, r = 14 + rr() * 16, h = (L.tall ? 26 : L.dunes ? 7 : 14) * (.6 + rr() * .7);
            const m = put(mg, mm, Math.cos(a) * dd, h / 2 - 1.5, Math.sin(a) * dd - 10); m.scale.set(r, h, r * (.8 + rr() * .4)); m.castShadow = false;
            if (h > 16 || L.night) { const s2 = put(mg, snow, m.position.x, m.position.y + h * .36, m.position.z); s2.scale.set(r * .3, h * .29, r * .3 * (m.scale.z / r)); s2.castShadow = false; }
        }
        /* trees (instanced) */
        const trees = (kind, n, minR, maxR, spread) => {
            if (low) n = Math.ceil(n * .55); if (!n) return;
            const def = { round: ['#6b4a2e', '#4f8a3c', 'sph'], sakura: ['#5c3b28', '#f6b7cf', 'sph'], pine: ['#5a3d24', '#2f5f3a', 'cone'], palm: ['#8a6a44', '#4f9a3e', 'palm'], cypress: ['#5a3d24', '#2e5a32', 'cyp'], acacia: ['#5a3d24', '#6f8a3a', 'aca'] }[kind];
            if (kind === 'palm') return palms(n, minR, maxR, spread);
            const trunk = Gm(new T.CylinderGeometry(.06, .1, 1, 6).translate(0, .5, 0)), crown = Gm(def[2] === 'cone' ? new T.ConeGeometry(.55, 1.6, 9).translate(0, 1.6, 0) : def[2] === 'cyp' ? new T.SphereGeometry(.32, 10, 8).scale(1, 3.4, 1).translate(0, 1.6, 0) : def[2] === 'aca' ? new T.SphereGeometry(.9, 12, 6).scale(1, .22, 1).translate(0, 1.25, 0) : def[2] === 'palm' ? T.mergeGeometries([0, 1, 2, 3, 4, 5].map((i) => new T.ConeGeometry(.12, 1.1, 4).rotateZ(Math.PI / 2 + .5).translate(.5, 0, 0).rotateY(i * TAU / 6).translate(0, 1.45, 0))) : new T.IcosahedronGeometry(.6, 1).translate(0, 1.25, 0));
            const ti = new T.InstancedMesh(trunk, M(def[0]), n), ci = new T.InstancedMesh(crown, M(def[1], { roughness: .9 }), n), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), e = new T.Euler(), cvar = new T.Color();
            for (let i = 0; i < n; i++) {
                const a = (spread ? spread[0] + rr() * (spread[1] - spread[0]) : rr() * TAU), r = minR + rr() * (maxR - minR), x = Math.cos(a) * r, z = Math.sin(a) * r - 2, h = hgt(x, z); if (water && h < .1) { s.set(0, 0, 0); } else { const sc = .7 + rr() * .7; s.set(sc, sc * (kind === 'palm' ? 1.5 : 1), sc); }
                p.set(x, h - .05, z); e.set(0, rr() * TAU, kind === 'palm' ? (rr() - .5) * .25 : 0); q.setFromEuler(e); m4.compose(p, q, s); ti.setMatrixAt(i, m4); ci.setMatrixAt(i, m4); cvar.setHSL(0, 0, .85 + rr() * .3); ci.setColorAt(i, cvar);
            }
            ti.castShadow = ci.castShadow = true; ci.receiveShadow = true; root.add(ti, ci); bag.add(ti); bag.add(ci);
        };
        /* palms: curved ringed trunk + drooping leaflet fronds that sway in the wind (vertex shader) */
        const palms = (n, minR, maxR, spread) => {
            const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(new T.Vector3(Math.sin(t * 1.4) * .32, t * 2.3, 0)); }
            const tc = new T.CatmullRomCurve3(pts), trunk = Gm(new T.TubeGeometry(tc, 24, .085, 8, false)); { const p = trunk.attributes.position, u = trunk.attributes.uv; for (let i = 0; i < p.count; i++) { const t = u.getX(i), k = 1 - t * .35 + .07 * Math.pow(Math.abs(Math.sin(t * 60)), 4); const c = tc.getPointAt(t); p.setX(i, c.x + (p.getX(i) - c.x) * k); p.setZ(i, c.z + (p.getZ(i) - c.z) * k); } trunk.computeVertexNormals(); }
            const top = tc.getPointAt(1), fr = [];
            for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(1.45, .5, 12, 1).translate(.72, 0, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j); p.setY(j, -.55 * Math.pow(x / 1.45, 2) + .25 * x * .4); p.setZ(j, y * (1 - x / 1.6)); } g.rotateX(.25 * (i % 2 ? 1 : -1)); g.rotateZ(.35 - (i % 3) * .12); g.rotateY(i * TAU / 9 + (i % 2) * .2); g.translate(top.x, top.y, top.z); fr.push(g); }
            const crown = Gm(T.mergeGeometries(fr)); fr.forEach((g) => g.dispose()); crown.computeVertexNormals();
            if (!R.leafT) { const c = D.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 32); x.lineTo(256, 32); x.stroke(); x.lineWidth = 5; for (let k = 6; k < 250; k += 9) { const l = 28 * Math.sin(Math.PI * (k / 256) * .95 + .1); x.beginPath(); x.moveTo(k, 32); x.lineTo(k + 14, 32 - l); x.moveTo(k, 32); x.lineTo(k + 14, 32 + l); x.stroke(); } R.leafT = new T.CanvasTexture(c); R.xtex.push(R.leafT); }
            const bark = M('#7a5b3c', { roughness: .92 }), leaf = M('#4f9a3e', { alphaMap: R.leafT, alphaTest: .5, side: T.DoubleSide, roughness: .7 });
            pbrInto(bark, 'wood_dark', [1, 4], ['normalMap', 'roughnessMap']);
            leaf.onBeforeCompile = (sh) => { sh.uniforms.uW = R.windU; sh.vertexShader = 'uniform vec2 uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = 0.;\n#ifdef USE_INSTANCING\nph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .4;\n#endif\nfloat h = max(position.y - 1.6, 0.) + length(position.xz) * .5;\ntransformed.x += sin(uW.x * 1.7 + ph) * .07 * h * uW.y;\ntransformed.y += sin(uW.x * 2.3 + ph + position.x * 3.) * .05 * h * uW.y;'); };
            leaf.customProgramCacheKey = () => 'vy3leaf';
            const ti = new T.InstancedMesh(trunk, bark, n), ci = new T.InstancedMesh(crown, leaf, n), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), e = new T.Euler(), cv = new T.Color();
            for (let i = 0; i < n; i++) { const a = spread ? spread[0] + rr() * (spread[1] - spread[0]) : rr() * TAU, r = minR + rr() * (maxR - minR), x = Math.cos(a) * r, z = Math.sin(a) * r - 2, h = hgt(x, z); if (water && h < .1) s.set(0, 0, 0); else s.setScalar(.85 + rr() * .6); p.set(x, h - .05, z); e.set(0, rr() * TAU, 0); q.setFromEuler(e); m4.compose(p, q, s); ti.setMatrixAt(i, m4); ci.setMatrixAt(i, m4); cv.setHSL(.27 + rr() * .05, .45, .32 + rr() * .1); ci.setColorAt(i, cv); }
            ti.castShadow = ci.castShadow = true; ti.receiveShadow = ci.receiveShadow = true; root.add(ti, ci); bag.add(ti); bag.add(ci);
        };
        /* drifting clouds */
        const pg = Gm(T.mergeGeometries([[0, 0, 0, 1.6], [1.5, -.2, .2, 1.2], [-1.5, -.3, -.1, 1.15], [.6, .7, .1, 1.1], [-.7, .5, -.2, .95], [2.6, -.5, 0, .8], [-2.6, -.6, .1, .75]].map(([x, y, z, r]) => new T.IcosahedronGeometry(r, low ? 1 : 2).translate(x, y, z))));
        const cm = M('#ffffff', { roughness: 1, emissive: L.night ? '#111827' : '#c9d6e6', emissiveIntensity: L.night ? .4 : .28 });
        R.dioClouds = []; for (let k = 0; k < (low ? 5 : 9); k++) { const c = put(pg, cm, (rr() - .5) * 90, 17 + rr() * 12, -25 - rr() * 45); c.scale.set(1.6 + rr() * 1.6, 1 + rr() * .5, 1.4 + rr()); c.castShadow = false; c.receiveShadow = false; c.userData.v = .25 + rr() * .5; R.dioClouds.push(c); }
        R.dust = null; if (L.dunes || ENVN[trip.id] === 'sunset') { const n = low ? 16 : 70, dp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { dp[i * 3] = (rr() - .5) * 40; dp[i * 3 + 1] = rr() * 6; dp[i * 3 + 2] = (rr() - .5) * 26; } const dg = Gm(new T.BufferGeometry()); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const dm = new T.PointsMaterial({ color: '#fff0d0', size: .09, transparent: true, opacity: .55, depthWrite: false }); bag.add(dm); R.dust = new T.Points(dg, dm); R.dust.frustumCulled = false; root.add(R.dust); }
        /* the landmark */
        R.lmBuild = (li) => {
            if (R.lbag) { if (R.lmG && R.lmG.parent) R.lmG.parent.remove(R.lmG); R.lbag.dead = true; R.lbag.forEach((x) => { try { x.dispose(); } catch (e) { } }); }
            R.lmAnim = []; const kR = root, kB = bag, kRR = rr; root = R.lmG = new T.Group(); R.dio.add(root); bag = R.lbag = new Set(); R.curBag = bag; rr = seeded(trip.id.length * 977 + li * 131 + 7);
            const ctx = { root, M, Gm, put, box, cyl, cone, dome, onion, lattice, windows, trees, rr, hgt, L, bag, low }; lmKit(ctx);
            const set = LMK[trip.id] || LMK.egypt; try { (set[li] || set[0])(ctx); } catch (e) { console.error(e); }
            root = kR; bag = kB; rr = kRR; R.curBag = kB; R.lmFor = li;
        };
        R.lmBuild(S.lmI | 0);
        if (L.night) {
            const am = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
                vertexShader: 'varying vec2 vu;void main(){vu=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader: 'uniform float t;varying vec2 vu;void main(){float x=vu.x*6.;float w=sin(x*1.7+t*.4)*.12+sin(x*3.1-t*.7)*.06;float y=vu.y-.25-w;float band=smoothstep(0.,.08,y)*smoothstep(.75,.05,y);float rays=.6+.4*sin(vu.x*90.+sin(vu.x*13.+t)*3.);float a=band*rays*smoothstep(0.,.15,vu.x)*smoothstep(1.,.85,vu.x);vec3 c=mix(vec3(.1,1.,.55),vec3(.55,.3,1.),smoothstep(.25,.7,y));gl_FragColor=vec4(c*a*.9,1.);}' });
            bag.add(am); const ag = Gm(new T.PlaneGeometry(170, 50)); R.aurora = new T.Mesh(ag, am); R.aurora.position.set(0, 42, -95); R.aurora.rotation.x = .25; root.add(R.aurora);
        }
        R.dioBal = makeBalloon(!R.low); R.dioBal.scale.setScalar(2.5); root.add(R.dioBal); scaleLight(R.dioBal); R.dioBal.userData.home = new T.Vector3(-6.5, 9.5, -6);
        R.dioFor = trip.id;
        /* image based light from this sky, so water and glass reflect the right colors */
        const es = new T.Scene(), sk = new T.Mesh(R.sky.geometry, R.sky.material); es.add(sk);
        const keep = { t: R.skyU.top.value.clone(), m: R.skyU.mid.value.clone(), b: R.skyU.bot.value.clone() };
        R.skyU.top.value.set(L.top); R.skyU.mid.value.set(L.mid); R.skyU.bot.value.set(L.bot); const kInv = R.skyU.inv.value; R.skyU.inv.value = 0;
        if (R.envSky) R.envSky.dispose(); R.envSky = R.pm.fromScene(es, 0, .1, 300).texture;
        R.skyU.top.value.copy(keep.t); R.skyU.mid.value.copy(keep.m); R.skyU.bot.value.copy(keep.b); R.skyU.inv.value = kInv;
    }

    /* ---------- landmark kit: bevelled solids, arches, lathes, displaced rock, water, boats, animals ---------- */
    function ripTex() {
        const n = 128, cv = D.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), im = x.createImageData(n, n);
        const H = (i, j) => { const u = i / n * TAU, v = j / n * TAU; return Math.sin(u * 3 + Math.sin(v * 2) * 1.5) * .5 + Math.sin(v * 5 + u * 2) * .3 + Math.sin(u * 9 - v * 7) * .12 + Math.sin(u * 14 + v * 11) * .06; };
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * 6, dy = (H(i, j + 1) - H(i, j - 1)) * 6, l = Math.hypot(dx, dy, 1), o = (j * n + i) * 4; im.data[o] = (-dx / l * .5 + .5) * 255; im.data[o + 1] = (-dy / l * .5 + .5) * 255; im.data[o + 2] = (1 / l * .5 + .5) * 255; im.data[o + 3] = 255; }
        x.putImageData(im, 0, 0); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 9); return t;
    }
    function fallTex() {
        const cv = D.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#a9d3e6'; x.fillRect(0, 0, 64, 256);
        for (let k = 0; k < 150; k++) { const px = Math.random() * 64, w = 1 + Math.random() * 3, y = Math.random() * 256, h = 20 + Math.random() * 90; x.fillStyle = `rgba(255,255,255,${.35 + Math.random() * .6})`; x.fillRect(px, y, w, h); if (y + h > 256) x.fillRect(px, y - 256, w, h); }
        const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
    }
    function lmKit(c) {
        const { M, Gm, put, box, cyl } = c; c.mc = {};
        c.mat = (col, o) => { const k = col + (o ? JSON.stringify(o) : ''); return c.mc[k] || (c.mc[k] = M(col, o)); };
        c.stone = (col, tex, rep, o) => { const m = M(col, Object.assign({ roughness: .88 }, o || {})); pbrInto(m, tex || 'concrete', rep || [2, 2], ['normalMap', 'roughnessMap']); return m; };
        c.anim = (fn) => R.lmAnim.push(fn);
        c.shape = (pts) => { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); return s; };
        c.hole = (s, x, y, w, h, hs) => { const r = w / 2 * (hs ? 1.18 : 1), k = Math.sqrt(Math.max(0, r * r - w * w / 4)), cy = y + h - r, a = Math.atan2(k, w / 2), p = new T.Path(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, cy - k); p.absarc(x, cy, r, -a, Math.PI + a, false); p.lineTo(x - w / 2, y); s.holes.push(p); return s; };
        c.ex = (s, d, mat, x, y, z, ry, bev, par) => { const b = bev == null ? .05 : bev, g = Gm(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 16 })); g.translate(0, 0, -d / 2); const m = put(g, mat, x, y, z, par); m.rotation.y = ry || 0; return m; };
        c.wall = (w, h, d, holes, mat, x, y, z, ry, par) => { const s = c.shape([[-w / 2, -.3], [w / 2, -.3], [w / 2, h], [-w / 2, h]]); (holes || []).forEach((o) => c.hole(s, o[0], o[1], o[2], o[3], o[4])); return c.ex(s, d, mat, x, y, z, ry, .04, par); };
        c.arcs = (w, n, aw, ah, ay, hs) => { const o = []; for (let i = 0; i < n; i++) o.push([-w / 2 + w * (i + .5) / n, ay || 0, aw, ah, hs]); return o; };
        c.lathe = (pts, mat, x, y, z, seg, par) => put(Gm(new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), seg || 32)), mat, x, y, z, par);
        c.plinth = (w, d, mat, x, z, h) => { h = h || .4; box(w + 1, h, d + 1, mat, x, 0, z); box(w + .45, h, d + .45, mat, x, h, z); return 2 * h; };
        c.grp = (x, y, z, ry, s) => { const g = new T.Group(); g.position.set(x, y == null ? c.hgt(x, z) : y, z); g.rotation.y = ry || 0; if (s) g.scale.setScalar(s); c.root.add(g); return g; };
        c.inst = (geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(); list.forEach((o, i) => { p.set(o[0], o[1], o[2]); e.set(0, o[3] || 0, o[6] || 0); q.setFromEuler(e); s.set(o[4] || 1, o[5] || o[4] || 1, o[4] || 1); m4.compose(p, q, s); m.setMatrixAt(i, m4); }); m.castShadow = m.receiveShadow = true; c.root.add(m); c.bag.add(m); return m; };
        c.colGeo = (r, h) => { const a = [new T.CylinderGeometry(r * .84, r, h, 14).translate(0, h / 2, 0), new T.CylinderGeometry(r * 1.22, r * .84, r * .4, 14).translate(0, h + r * .2, 0), new T.BoxGeometry(r * 2.6, r * .3, r * 2.6).translate(0, h + r * .55, 0), new T.CylinderGeometry(r * 1.3, r * 1.4, r * .35, 14).translate(0, r * .17, 0)], g = T.mergeGeometries(a); a.forEach((x) => x.dispose()); return Gm(g); };
        c.cols = (pts, r, h, mat, y) => c.inst(c.colGeo(r, h), mat, pts.map((p) => [p[0], y || 0, p[1]]));
        c.ring = (n, rx, rz, x, z, a0, a1) => { const o = []; a0 = a0 || 0; a1 = a1 == null ? TAU : a1; const full = Math.abs(a1 - a0 - TAU) < 1e-6; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (full ? i / n : i / Math.max(1, n - 1)); o.push([x + Math.cos(a) * rx, z + Math.sin(a) * rz, a]); } return o; };
        c.row = (n, x0, x1, z0, z1) => { const o = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; o.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); } return o; };
        c.vc = () => c.vcM || (c.vcM = M('#ffffff', { vertexColors: true, roughness: .93 }));
        const fin = (g, cl) => { g.setAttribute('color', new T.BufferAttribute(cl, 3)); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const mg = T.mergeVertices(g, 1e-3); g.dispose(); mg.computeVertexNormals(); return Gm(mg); };
        /* displaced lathe: rocks, mesas, pillars, chimneys, dunes (col may be a function of height 0..1) */
        c.blob = (prof, x, z, col, amp, seg, y0, frq) => {
            const g = new T.LatheGeometry(prof.map((q) => new T.Vector2(q[0], q[1])), seg || 56), p = g.attributes.position, H = prof[prof.length - 1][1] || 1, cl = new Float32Array(p.count * 3), k = new T.Color(), o = c.rr() * 20, fn = typeof col === 'function' ? col : null, f2 = frq || 1; if (!fn) k.set(col);
            for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i), y = p.getY(i), an = Math.atan2(pz, px), n = Math.sin(an * 3 + o) * .45 + Math.sin(an * 7 + y * .9 * f2 + o) * .3 + Math.sin(an * 13 - y * 1.7 * f2) * .15 + Math.sin(y * 2.2 * f2 + an * 2) * .2 + Math.sin(an * 29 + y * 3 * f2) * .06, f = 1 + (amp == null ? .12 : amp) * n; p.setX(i, px * f); p.setZ(i, pz * f); if (fn) fn(y / H, k, n); cl[i * 3] = k.r; cl[i * 3 + 1] = k.g; cl[i * 3 + 2] = k.b; }
            return put(fin(g, cl), c.vc(), x, y0 == null ? c.hgt(x, z) - .3 : y0, z);
        };
        /* mountain: ridged cone, e = profile exponent (>1 concave), j = jaggedness, line = snow line 0..1 */
        c.peak = (x, z, r, h, rock, snow, line, e, j, y0) => {
            const g = new T.ConeGeometry(1, 1, 64, 30, true), p = g.attributes.position, cl = new Float32Array(p.count * 3), a = new T.Color(rock), b = new T.Color(snow || '#f2f6fb'), k = new T.Color(), o = c.rr() * 10; e = e || 1; j = j == null ? 1 : j;
            for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, an = Math.atan2(p.getZ(i), p.getX(i)), rid = .2 * Math.sin(an * 4 + o) + .1 * Math.sin(an * 9 + y * 5 + o) + .06 * Math.sin(an * 19 - y * 9) + .03 * Math.sin(an * 41 + y * 17), rad = Math.pow(1 - y, e) * (1 + rid * j * (.35 + y * .8)); p.setXYZ(i, Math.cos(an) * rad, y * (1 + .1 * Math.sin(an * 2 + o) * y * (1 - y) * 4), Math.sin(an) * rad); const sn = line == null ? 0 : smooth(line - .04, line + .06, y + rid * .5 + .03 * Math.sin(an * 23)); k.copy(a).lerp(b, sn); k.offsetHSL(0, 0, (rid - .1) * .14); cl[i * 3] = k.r; cl[i * 3 + 1] = k.g; cl[i * 3 + 2] = k.b; }
            const m = put(fin(g, cl), c.vc(), x, (y0 == null ? c.hgt(x, z) : y0) - .6, z); m.scale.set(r, h, r); m.castShadow = false; return m;
        };
        c.water = (w, d, x, z, col, y, ry) => { if (!R.ripT) R.ripT = ripTex(); const m = new T.MeshPhysicalMaterial({ color: col || c.L.water || '#2b88a8', roughness: .1, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, normalMap: R.ripT, normalScale: new T.Vector2(.45, .45), transparent: true, opacity: .94 }); c.bag.add(m); const g = Gm(new T.PlaneGeometry(w, d)); g.rotateX(-Math.PI / 2); const o = put(g, m, x, y == null ? .07 : y, z); o.rotation.y = ry || 0; o.castShadow = false; return o; };
        c.fall = (r, h, arc, x, y, z) => { const t = fallTex(); c.bag.add(t); t.repeat.set(Math.max(1, Math.round(r * arc / 2)), 1); const m = M('#ffffff', { map: t, transparent: true, opacity: .93, roughness: .3, emissive: '#d6ecf7', emissiveIntensity: .3, side: T.DoubleSide, depthWrite: false }); const o = put(Gm(new T.CylinderGeometry(r, r * 1.05, h, 40, 1, true, Math.PI - arc / 2, arc)), m, x, y + h / 2, z); o.castShadow = false; c.anim((tt) => { t.offset.y = (tt * .9) % 1; }); return o; };
        c.dot = () => { if (!c.dotT) { const cv = D.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); c.dotT = new T.CanvasTexture(cv); c.bag.add(c.dotT); } return c.dotT; };
        c.puffs = (x, y, z, w, n, col, size, rise, dep) => { n = R.low ? Math.ceil(n / 3) : n; const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = x + (c.rr() - .5) * w; pos[i * 3 + 1] = y + c.rr() * rise; pos[i * 3 + 2] = z + (c.rr() - .5) * (dep || 2); } const g = Gm(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const m = new T.PointsMaterial({ size: size || 3, map: c.dot(), transparent: true, opacity: .5, depthWrite: false, color: col || '#ffffff' }); c.bag.add(m); const pt = new T.Points(g, m); pt.frustumCulled = false; c.root.add(pt); c.anim((t, dt) => { for (let i = 0; i < n; i++) { let yy = pos[i * 3 + 1] + dt * .7; if (yy > y + rise) yy = y; pos[i * 3 + 1] = yy; } g.attributes.position.needsUpdate = true; }); return pt; };
        c.boat = (x, z, ry, s, col, sail, o) => {
            o = o || {}; const g = c.grp(x, o.y != null ? o.y : .08, z, ry, s || 1);
            c.ex(c.shape([[-1.25, .45], [-1, .1], [-.6, 0], [.7, 0], [1.15, .15], [1.5, .62], [1.1, .48]]), .75, c.mat(col || '#f2efe6', { roughness: .5 }), 0, 0, 0, 0, .12, g);
            box(2.1, .06, .6, c.mat('#a77b4f'), 0, .42, 0, g);
            if (sail) { cyl(.035, .045, 2.7, c.mat('#6b4a2e'), .1, .4, 0, 8, g); c.ex(c.shape(o.lateen ? [[-1.1, .5], [1, 3.3], [.2, .5]] : [[.14, .55], [.14, 3], [1.3, .55]]), .02, c.mat(o.sc || '#fbf6ea', { roughness: .8, side: T.DoubleSide }), 0, 0, 0, 0, 0, g); }
            if (o.cabin) { box(1.1, .55, .62, c.mat(o.cabin), -.15, .45, 0, g); box(1.3, .08, .75, c.mat(o.roof || '#f4f1ea'), -.15, 1, 0, g); }
            const ph = c.rr() * 6, y0 = g.position.y, sp = o.sp || 0, x0 = x; c.anim((t) => { g.position.y = y0 + Math.sin(t * 1.3 + ph) * .05; g.rotation.z = Math.sin(t * 1.1 + ph) * .04; g.rotation.x = Math.sin(t * .9 + ph) * .03; if (sp) g.position.x = x0 + ((((t * sp + ph * 3) % 44) + 44) % 44) - 22; }); return g;
        };
        c.flag = (x, y, z, cols, h, vert, par) => {
            h = h || 2.2; cyl(.04, .05, h, c.mat('#d9d9d9', { metalness: .6, roughness: .35 }), x, y, z, 8, par);
            const cv = D.createElement('canvas'); cv.width = 48; cv.height = 32; const q = cv.getContext('2d'); cols.forEach((cc, i) => { q.fillStyle = cc; if (vert) q.fillRect(i * 48 / cols.length, 0, 48 / cols.length + 1, 32); else q.fillRect(0, i * 32 / cols.length, 48, 32 / cols.length + 1); });
            const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; c.bag.add(t); const g = Gm(new T.PlaneGeometry(1.1, .7, 10, 1).translate(.55, 0, 0)), m = put(g, M('#ffffff', { map: t, side: T.DoubleSide, roughness: .8 }), x + .04, y + h - .4, z, par); m.castShadow = false;
            const p = g.attributes.position, ph = c.rr() * 6; c.anim((tt) => { for (let i = 0; i < p.count; i++) { const u = p.getX(i); p.setZ(i, Math.sin(u * 4 - tt * 6 + ph) * .1 * u); } p.needsUpdate = true; }); return m;
        };
        c.winTex = (bg, lit) => { const k = 'w' + bg + (lit ? 1 : 0); return c.mc[k] || (c.mc[k] = c.windows(bg, lit)); };
        c.facade = (bg, lit, rx, ry2) => { const t = c.winTex(bg, lit).clone(); t.repeat.set(rx || 1, ry2 || 1); t.needsUpdate = true; c.bag.add(t); return M('#ffffff', { map: t, roughness: .55, metalness: .15, emissive: lit ? '#ffcf86' : '#000000', emissiveMap: lit ? t : null, emissiveIntensity: lit ? .55 : 0 }); };
        c.house = (w, h, d, wall, roof, x, z, ry, o) => {
            o = o || {}; const g = c.grp(x, o.y, z, ry); box(w, h, d, c.mat(wall, { roughness: .85 }), 0, 0, 0, g);
            if (o.flat) box(w + .14, .16, d + .14, c.mat(roof), 0, h, 0, g); else c.ex(c.shape([[-w / 2 - .18, 0], [w / 2 + .18, 0], [0, o.rh || w * .45]]), d + .3, c.mat(roof, { roughness: .7 }), 0, h - .02, 0, 0, .03, g);
            if (o.win !== false) { const pg = Gm(new T.PlaneGeometry(w * .8, h * .64)), fm = c.facade(o.wc || wall, o.lit, Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 2.6))); [1, -1].forEach((sd) => { const f = put(pg, fm, 0, h * .5, sd * (d / 2 + .015), g); f.rotation.y = sd > 0 ? 0 : Math.PI; f.castShadow = false; }); }
            if (o.dome) c.dome(Math.min(w, d) * .38, c.mat(o.dome, { roughness: .4, metalness: .2 }), 0, h + (o.flat ? .16 : 0), 0, 1.1, g);
            return g;
        };
        c.tower = (w, h, d, bg, x, z, o) => { o = o || {}; const m = box(w, h, d, c.facade(bg, o.lit, Math.max(1, Math.round(w / 1.1)), Math.max(1, Math.round(h / 1.8))), x, o.y || 0, z); if (o.top) box(w * .7, .5, d * .7, c.mat(o.top, { metalness: .5, roughness: .3 }), x, (o.y || 0) + h, z); if (o.spire) cyl(.03, .09, o.spire, c.mat('#cfd4da', { metalness: .7, roughness: .3 }), x, (o.y || 0) + h + (o.top ? .5 : 0), z, 6); return m; };
        c.skyline = (n, x0, x1, z0, z1, h0, h1, cols, lit) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + c.rr() * .6) / n, z = z0 + (z1 - z0) * c.rr(), w = 1.4 + c.rr() * 1.6; c.tower(w, h0 + c.rr() * (h1 - h0), w * (.8 + c.rr() * .4), cols[i % cols.length], x, z, { lit, top: c.rr() < .4 ? '#9aa6b2' : null }); } };
        c.cap = (r, l, mat, x, y, z, rz, par, rx) => { const m = put(Gm(new T.CapsuleGeometry(r, l, 6, 14)), mat, x, y, z, par); m.rotation.set(rx || 0, 0, rz || 0); return m; };
        c.spotT = () => { if (c._sp) return c._sp; const cv = D.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d'); q.fillStyle = '#ecbb62'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#7a4418'; for (let i = 0; i < 46; i++) { const px = Math.random() * 128, py = Math.random() * 128, r = 4 + Math.random() * 6; q.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.random() * .4, r2 = r * (.7 + Math.random() * .5); k ? q.lineTo(px + Math.cos(a) * r2, py + Math.sin(a) * r2) : q.moveTo(px + Math.cos(a) * r2, py + Math.sin(a) * r2); } q.fill(); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); c.bag.add(t); return (c._sp = t); };
        c.giraffe = (x, z, ry, s) => {
            const g = c.grp(x, null, z, ry, s || 1), sk = c._gm || (c._gm = M('#ffffff', { map: c.spotT(), roughness: .8 })), dk = c.mat('#4a2e16');
            c.cap(.36, .85, sk, 0, 2.02, 0, Math.PI / 2 - .14, g);[[-.42, -.18], [-.42, .18], [.46, -.18], [.46, .18]].forEach(([lx, lz]) => c.cap(.08, 1.55, sk, lx, .86, lz, 0, g));
            const nk = new T.Group(); nk.position.set(.55, 2.2, 0); g.add(nk); c.cap(.15, 1.75, sk, .4, .92, 0, -.42, nk); c.cap(.14, .42, sk, .9, 1.86, 0, Math.PI / 2 + .45, nk); cyl(.025, .03, .24, dk, .76, 1.96, -.07, 6, nk); cyl(.025, .03, .24, dk, .76, 1.96, .07, 6, nk); c.cap(.04, .32, dk, -.62, 1.7, 0, .5, g);
            const ph = c.rr() * 6; c.anim((t) => { nk.rotation.z = Math.sin(t * .6 + ph) * .08; nk.rotation.y = Math.sin(t * .35 + ph) * .18; }); return g;
        };
        c.elephant = (x, z, ry, s) => {
            const g = c.grp(x, null, z, ry, s || 1), sk = c._em || (c._em = c.stone('#8f8680', 'concrete', [1, 1], { roughness: .95 })), iv = c.mat('#f3ead6');
            c.cap(.72, 1, sk, 0, 1.75, 0, Math.PI / 2, g);[[-.62, -.38], [-.62, .38], [.62, -.38], [.62, .38]].forEach(([lx, lz]) => cyl(.22, .25, 1.3, sk, lx, 0, lz, 14, g));
            const hd = c.put(Gm(new T.SphereGeometry(.58, 20, 14)), sk, 1.35, 2.05, 0, g);
            const ears = [-1, 1].map((sd) => { const e = new T.Group(); e.position.set(1.15, 2.1, sd * .42); g.add(e); const m = c.put(Gm(new T.SphereGeometry(.55, 16, 10)), sk, 0, 0, sd * .28, e); m.scale.set(.14, 1, .62); return e; });
            const tc = new T.CatmullRomCurve3([new T.Vector3(1.75, 1.95, 0), new T.Vector3(2.05, 1.4, 0), new T.Vector3(2.0, .7, 0), new T.Vector3(2.2, .45, 0)]); c.put(Gm(new T.TubeGeometry(tc, 16, .12, 8)), sk, 0, 0, 0, g);[-1, 1].forEach((sd) => { const t = c.put(Gm(new T.ConeGeometry(.06, .6, 8)), iv, 1.85, 1.65, sd * .22, g); t.rotation.z = -2.2; });
            const ph = c.rr() * 6; c.anim((t) => { ears[0].rotation.y = Math.sin(t * 1.7 + ph) * .25; ears[1].rotation.y = -Math.sin(t * 1.7 + ph) * .25; }); return g;
        };
        c.camel = (x, z, ry, s, walk) => {
            const g = c.grp(x, null, z, ry, s || 1), sk = c.mat('#c99b62', { roughness: .9 }), dk = c.mat('#8a2f24');
            c.cap(.36, .85, sk, 0, 1.6, 0, Math.PI / 2, g); c.put(Gm(new T.SphereGeometry(.36, 16, 12)), sk, -.05, 1.95, 0, g).scale.set(1.1, .9, .9); box(.9, .08, .8, dk, -.05, 1.9, 0, g);
            const legs = [[-.45, -.16], [-.45, .16], [.45, -.16], [.45, .16]].map(([lx, lz]) => { const lg = new T.Group(); lg.position.set(lx, 1.45, lz); g.add(lg); c.cap(.07, 1.2, sk, 0, -.72, 0, 0, lg); return lg; });
            c.cap(.11, .75, sk, .75, 1.95, 0, -.75, g); c.cap(.1, .32, sk, 1.08, 2.32, 0, Math.PI / 2 + .25, g);
            const ph = c.rr() * 6, x0 = g.position.x; c.anim((t) => { legs.forEach((l, i) => { l.rotation.z = walk ? Math.sin(t * 3 + ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .3 : 0; }); if (walk) g.position.x = x0 + ((t * walk + ph) % 30) - 15; }); return g;
        };
        c.llama = (x, z, ry) => { const g = c.grp(x, null, z, ry), sk = c.mat('#efe6d6', { roughness: .95 }); c.cap(.26, .5, sk, 0, 1, 0, Math.PI / 2, g);[[-.25, -.12], [-.25, .12], [.25, -.12], [.25, .12]].forEach(([lx, lz]) => c.cap(.05, .7, sk, lx, .42, lz, 0, g)); const nk = new T.Group(); nk.position.set(.32, 1.1, 0); g.add(nk); c.cap(.09, .5, sk, 0, .32, 0, 0, nk); c.cap(.08, .18, sk, .1, .64, 0, Math.PI / 2, nk); box(.08, .14, .05, sk, .02, .72, -.06, nk); box(.08, .14, .05, sk, .02, .72, .06, nk); const ph = c.rr() * 6; c.anim((t) => { nk.rotation.z = Math.sin(t * .8 + ph) * .12; }); return g; };
        c.sheep = (x, z, ry) => { const g = c.grp(x, null, z, ry), w = c.mat('#f2efe8', { roughness: 1 }), k = c.mat('#2b2522'); c.cap(.28, .35, w, 0, .55, 0, Math.PI / 2, g); const hd = c.cap(.1, .14, k, .42, .58, 0, Math.PI / 2 + .6, g);[[-.18, -.1], [-.18, .1], [.18, -.1], [.18, .1]].forEach(([lx, lz]) => cyl(.035, .035, .35, k, lx, 0, lz, 6, g)); const ph = c.rr() * 6; c.anim((t) => { hd.position.y = .58 - (Math.sin(t * .5 + ph) > .3 ? .18 : 0); }); return g; };
        c.bird = (cx, cy, cz, r, sp) => { const g = c.grp(cx, cy, cz), m = c.mat('#2b2622'), wg = Gm(new T.BufferGeometry()); wg.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, -.9, .35, 0, 0, 0, 0, .9, -.5, 0, 0, .35, 0, 0, 0, 0, .9]), 3)); wg.computeVertexNormals(); const b = c.put(wg, M('#2b2622', { side: T.DoubleSide }), r, 0, 0, g); b.castShadow = false; c.bag.add(b.material); const ph = c.rr() * 6; c.anim((t) => { g.rotation.y = t * (sp || .35) + ph; b.rotation.x = Math.sin(t * 3) * .1; b.position.y = Math.sin(t * .7) * .6; }); return g; };
        c.stepPyr = (n) => { const gs = []; for (let k = 0; k < n; k++) { const f = 1 - k / n, g = new T.BoxGeometry(f + .012, 1 / n * 1.02, f + .012); g.translate(0, (k + .5) / n, 0); gs.push(g); } const m = T.mergeGeometries(gs); gs.forEach((g) => g.dispose()); return Gm(m); };
        c.merlons = (w, x, y, z, ry, mat, n, sz) => { sz = sz || .35; n = n || Math.max(2, Math.round(w / (sz * 2))); const g = c.grp(x, y, z, ry); for (let i = 0; i < n; i++) box(sz, sz * 1.1, sz, mat, -w / 2 + sz / 2 + i * (w - sz) / Math.max(1, n - 1), 0, 0, g); return g; };
        c.minaret = (x, z, h, r, mat, cap, y) => { y = y || 0; c.lathe([[r * 1.25, 0], [r * 1.15, .3], [r, .35], [r * .78, h], [0, h]], mat, x, y, z, 20); cyl(r * 1.25, r * 1.05, .22, mat, x, y + h * .62, z, 20); cyl(r * 1.15, r, .2, mat, x, y + h * .86, z, 20); c.cone(r * .9, h * .16, cap || mat, x, y + h, z, 20); return y + h; };
        c.lantern = (x, y, z, col) => { const m = c.mat(col || '#e0412f', { emissive: col || '#e0412f', emissiveIntensity: .5, roughness: .5 }); const l = c.put(Gm(new T.SphereGeometry(.28, 14, 10)), m, x, y, z); l.scale.y = 1.25; const ph = c.rr() * 6; c.anim((t) => { l.rotation.z = Math.sin(t * 1.2 + ph) * .12; }); return l; };
        c.cactus = (x, z, h) => { const m = c.mat('#4f8a46', { roughness: .8 }); c.cap(.22, h, m, x, h / 2 + .22, z, 0); c.cap(.14, h * .3, m, x + .38, h * .55, z, 0); c.cap(.14, .3, m, x + .22, h * .38, z, Math.PI / 2); c.cap(.13, h * .25, m, x - .34, h * .45, z, 0); c.cap(.13, .26, m, x - .2, h * .3, z, Math.PI / 2); };
        c.umbrella = (x, z, col) => { cyl(.03, .03, 1.5, c.mat('#eeeeee'), x, 0, z, 6); c.cone(.75, .35, c.mat(col, { roughness: .7 }), x, 1.4, z, 10); };
        c.sail = c.boat;
    }

    /* one signature model per stage: LMK[country][landmark index] */
    const TC = ['#e8d9c0', '#d7c4a5', '#efe3cf', '#c9b08c'];
    const LMK = {
        egypt: [
            function giza(c) {
                const s = c.stone('#e7c48d', 'concrete', [3, 3]), pg = c.stepPyr(18);
                [[1, -12, 14, 9.6, .12], [11, -5.5, 9, 6.2, .32], [-9.5, -5, 6, 4.2, .05], [-4.5, -1.5, 2.4, 1.6, .1], [-2, -1.2, 2.1, 1.4, .1]].forEach(([x, z, w, h, ry]) => { const m = c.put(pg, s, x, c.hgt(x, z) - .25, z); m.scale.set(w, h, w); m.rotation.y = ry; });
                const cap = c.put(c.Gm(new T.ConeGeometry(.5, .55, 4)), c.mat('#f0d9a8', { metalness: .3, roughness: .45 }), 1, 9.35, -12); cap.rotation.y = Math.PI / 4 + .12;
                c.camel(5.5, 2, -.4, 1, .6); c.camel(7.5, 2.6, -.4, .95, .6); c.trees('palm', 10, 10, 24, [Math.PI * .05, Math.PI * .95]);
            },
            function sphinx(c) {
                const s = c.stone('#d9b27a', 'concrete', [2, 2]), g = c.grp(0, 0, -5, -.25); c.box(10, .6, 5, s, 0, 0, 0, g);
                c.box(6.5, 2.2, 2.6, s, -.6, .6, 0, g); c.box(3.4, 1, 1, s, 3.6, .6, -.75, g); c.box(3.4, 1, 1, s, 3.6, .6, .75, g); c.cap(.7, 2.5, s, -3.5, 1.6, 0, Math.PI / 2, g);
                c.box(1.9, 2.6, 2.2, s, 2.1, 2.2, 0, g); c.ex(c.shape([[-1.4, 0], [1.4, 0], [1.05, 2.4], [-1.05, 2.4]]), 1.7, c.stone('#d2a86c', 'concrete', [1, 1]), 2.15, 2.6, 0, Math.PI / 2, .06, g); c.box(1.3, 1.9, 1.5, s, 2.9, 3, 0, g); c.box(.5, .5, .6, s, 3.5, 3.6, 0, g);
                const pg = c.stepPyr(18), p = c.put(pg, c.stone('#e7c48d', 'concrete', [3, 3]), 6, -.3, -18); p.scale.set(15, 10, 15); p.rotation.y = .2; c.trees('palm', 8, 11, 22, [Math.PI * .1, Math.PI * .9]);
            },
            function nile(c) {
                c.water(80, 8, 0, -4.5, '#2f7f95'); c.boat(-4, -4, 0, 1.2, '#f4efe2', true, { lateen: 1, sp: .5 }); c.boat(5, -5.5, Math.PI, 1, '#e9e1cf', true, { lateen: 1, sp: -.4 });
                const s = c.stone('#dcb47c', 'concrete', [2, 3]); [-2.6, 2.6].forEach((x) => c.ex(c.shape([[-1.9, 0], [1.9, 0], [1.4, 7], [-1.4, 7]]), 2, s, x, 0, -12, 0, .06)); c.box(1.6, 4, 1.4, c.mat('#6a4c2e'), 0, 0, -11.2); c.box(1.8, .6, 2.1, s, 0, 4, -12);
                c.cols(c.row(6, -6, 6, -15, -15), .35, 4, s); c.trees('palm', 22, 6, 20); c.bird(0, 9, -6, 5);
            },
            function redSea(c) {
                c.water(140, 60, 0, -36, '#1e8fa6'); c.water(30, 8, 0, -4.5, '#3cc3c0', .06);
                const cols = ['#ff7a6b', '#ffb347', '#e86bb3', '#f5e27a', '#7ad0c2']; for (let k = 0; k < 9; k++) c.blob([[0, 0], [.8, .1], [1, .4], [.6, .8], [0, .9]], -8 + k * 2 + c.rr(), -3.5 - c.rr() * 2.5, cols[k % 5], .3, 20, -.4);
                c.peak(-14, -36, 11, 12, '#b5553a', '#d98a62', .8, 1.2, 1.3, 0); c.peak(6, -44, 14, 15, '#a6503a', '#d98a62', .8, 1.1, 1.3, 0); c.peak(24, -38, 9, 10, '#b96a48', '#e0a07a', .85, 1.2, 1.2, 0);
                c.boat(4, -9, Math.PI, 1.4, '#ffffff', false, { cabin: '#2f6f9a', sp: -.6 }); c.boat(-7, -14, 0, 1.2, '#f0e3c8', true, { lateen: 1 }); c.trees('palm', 9, 7, 13, [Math.PI * .15, Math.PI * .85]);
            }
        ],
        france: [
            function eiffel(c) {
                const l = c.lattice('#5e4634'); l.t.repeat.set(3, 6); const pr = []; for (let k = 0; k <= 26; k++) { const y = k / 26 * 12.4; pr.push([3.4 * Math.exp(-y / 2.7) + .1, y]); }
                const tw = c.put(c.Gm(new T.LatheGeometry(pr.map((p) => new T.Vector2(p[0], p[1])), 4, 0, TAU)), l.m, 0, 0, -6); tw.rotation.y = Math.PI / 4;
                const pm = c.mat('#5d4634', { metalness: .45, roughness: .45 }); c.box(3.6, .28, 3.6, pm, 0, 3.4, -6); c.box(2.2, .22, 2.2, pm, 0, 6.8, -6); c.box(.9, .5, .9, pm, 0, 12, -6); c.cyl(.03, .06, 1.6, pm, 0, 12.5, -6, 6);
                [[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const a = c.put(c.Gm(new T.TorusGeometry(1.6, .13, 8, 24, Math.PI)), pm, dx * 2.1, 1.25, -6 + dz * 2.1); a.rotation.y = ry; a.scale.y = 1.15; });
                c.flag(0, 13.9, -6, ['#1f4fa8', '#ffffff', '#e0342b'], 1.2, true);
                const lawn = c.mat('#79a84a'); c.box(5, .06, 14, lawn, 0, 0, 6); c.trees('round', 18, 6, 12, [Math.PI * .15, Math.PI * .85]); c.trees('round', 16, 10, 22, [-Math.PI, 0]);
            },
            function louvre(c) {
                const glass = new T.MeshPhysicalMaterial({ color: '#a9cbe0', metalness: .6, roughness: .06, transparent: true, opacity: .55, clearcoat: 1 }); c.bag.add(glass); const fr = c.lattice('#2f3a44'); fr.t.repeat.set(8, 8);
                [[0, -3, 3.6, 4.6], [-5.5, 1, 1.3, 1.6], [5.5, 1, 1.3, 1.6]].forEach(([x, z, r, h]) => { [glass, fr.m].forEach((m) => { const p = c.put(c.Gm(new T.ConeGeometry(r, h, 4)), m, x, h / 2, z); p.rotation.y = Math.PI / 4; }); });
                const w = c.stone('#e6d6b6', 'concrete', [6, 2]), roof = c.mat('#4e5a66', { metalness: .3, roughness: .5 });
                const wing = (L, x, z, ry) => { const g = c.grp(x, 0, z, ry); c.box(L, 4.2, 3, w, 0, 0, 0, g); const f = c.put(c.Gm(new T.PlaneGeometry(L * .96, 3.2)), c.facade('#e6d6b6', false, Math.round(L / 1.3), 2), 0, 2.1, 1.52, g); f.castShadow = false; c.ex(c.shape([[-L / 2, 0], [L / 2, 0], [L / 2 - .9, 1.5], [-L / 2 + .9, 1.5]]), 3, roof, 0, 4.2, 0, 0, .04, g); for (let k = -1; k <= 1; k++) { c.box(3, 5.2, 3.4, w, k * L / 2.2, 0, 0, g); c.ex(c.shape([[-1.6, 0], [1.6, 0], [0, 1.8]]), 3.6, roof, k * L / 2.2, 5.2, 0, 0, .04, g); } };
                wing(26, 0, -12, 0); wing(14, -12, -4, Math.PI / 2); wing(14, 12, -4, -Math.PI / 2);
                c.water(4, 3, -4, .5, '#5c8fa8', .1); c.water(4, 3, 4, .5, '#5c8fa8', .1); c.box(28, .05, 18, c.mat('#d8cdb8'), 0, 0, -3);
            },
            function seine(c) {
                c.water(90, 7, 0, -2.5, '#4a7f96'); const s = c.stone('#d8c7a6', 'concrete', [4, 1]); c.wall(9, 2.2, 2.2, c.arcs(9, 3, 2.2, 1.8, -.3), s, -7, -.3, -2.5, Math.PI / 2); c.box(2.4, .25, 9.4, s, -7, 1.9, -2.5);
                const n = c.stone('#d9cdb3', 'concrete', [2, 4]), g = c.grp(3, 0, -11); c.box(7, 6, 3, n, 0, 0, 0, g); c.box(2.4, 9.5, 3.2, n, -2.4, 0, 0, g); c.box(2.4, 9.5, 3.2, n, 2.4, 0, 0, g); c.put(c.Gm(new T.CircleGeometry(1, 24)), c.mat('#3c4a7a', { emissive: '#5f6fb8', emissiveIntensity: .25 }), 0, 4.6, 1.52, g); c.wall(6.6, 3, .3, c.arcs(6.6, 3, 1.3, 2.4, .1), n, 0, 0, 1.6, 0, g); c.box(7, .5, 12, n, 0, 0, -6, g); c.ex(c.shape([[-3.2, 0], [3.2, 0], [0, 3]]), 11, c.mat('#4d5866'), 0, 6, -6.5, 0, .04, g); c.cyl(.06, .35, 5, c.mat('#4d5866'), 0, 8.5, -7, 8, g);
                for (let k = 0; k < 6; k++) c.house(3, 4.6 + c.rr(), 3, '#e9dcc4', '#56606c', -14 + k * 3.2, -9.5, 0, { rh: 1.2 }); c.boat(6, -2, 0, 1.4, '#f5f2ea', false, { cabin: '#3b4b6b', sp: .7 }); c.trees('round', 12, 7, 15, [Math.PI * .1, Math.PI * .9]);
            },
            function provence(c) {
                const lav = c.mat('#8b6cc7', { roughness: .9 }), lg = c.Gm(new T.CapsuleGeometry(.26, 2.2, 4, 10).rotateZ(Math.PI / 2)), L = []; for (let r = 0; r < 12; r++) for (let k = -4; k <= 4; k++) L.push([k * 2.9, .12, 1 - r * .95, 0, 1, .75]); c.inst(lg, lav, L);
                const g = c.house(6, 3.4, 4, '#e3caa0', '#c26b45', -3, -10.5, .1, { rh: 1.6 }); c.house(3, 2.6, 3, '#e9d4ae', '#c26b45', 1.6, -10, .1, { rh: 1.2 });
                const mw = c.grp(6, 0, -9); c.cyl(1.1, 1.4, 4.4, c.stone('#e8dcc4', 'concrete', [2, 2]), 0, 0, 0, 16, mw); c.cone(1.3, 1.2, c.mat('#8a6a4a'), 0, 4.4, 0, 16, mw); const sails = c.grp(0, 4.2, 1.35, 0); mw.add(sails); for (let k = 0; k < 4; k++) { const b = c.box(.18, 3.2, .06, c.mat('#6b4a2e'), 0, 0, 0, sails); b.geometry = c.Gm(new T.BoxGeometry(.6, 3.2, .05).translate(0, 1.6, 0)); b.position.set(0, 0, 0); b.rotation.z = k * Math.PI / 2; } c.anim((t) => { sails.rotation.z = t * .8; });
                c.trees('cypress', 8, 8, 14, [-Math.PI * .9, -Math.PI * .1]); c.trees('round', 8, 13, 22, [-Math.PI, 0]);
            }
        ],
        japan: [
            function fuji(c) {
                c.peak(0, -34, 26, 17, '#5d6f92', '#f8fbff', .62, 1.35, .45, 0); c.water(40, 10, 0, -8, '#3d86a8');
                const red = c.mat('#d23a2a', { roughness: .45 }), blk = c.mat('#262120'); c.cyl(.2, .24, 4, red, -2, 0, -1.5, 14); c.cyl(.2, .24, 4, red, 2, 0, -1.5, 14); c.box(5.6, .34, .5, blk, 0, 4, -1.5); c.box(4.8, .26, .34, red, 0, 3.25, -1.5);
                const pg = c.mat('#3b3634', { roughness: .6 }), wm = c.mat('#c84a3a'); for (let k = 0; k < 5; k++) { c.box(2.4 - k * .36, .95, 2.4 - k * .36, wm, -9, k * 1.25, -6); c.put(c.Gm(new T.ConeGeometry(2.2 - k * .36, .5, 4)), pg, -9, k * 1.25 + 1.15, -6).rotation.y = Math.PI / 4; } c.cyl(.05, .07, 1.6, c.mat('#c9a646', { metalness: .6 }), -9, 6.3, -6, 6);
                c.trees('sakura', 14, 6, 16); c.trees('pine', 10, 14, 24);
            },
            function kyoto(c) {
                const wm = c.mat('#8a3a2c', { roughness: .6 }), rf = c.mat('#34302e', { roughness: .55 }), gd = c.mat('#c9a646', { metalness: .6, roughness: .35 }); c.plinth(5, 5, c.stone('#cfc6b6'), 0, -9);
                for (let k = 0; k < 5; k++) { const w = 3.4 - k * .42, y = .8 + k * 1.9; c.box(w, 1.3, w, wm, 0, y, -9); const r = c.put(c.Gm(new T.ConeGeometry(w * .95, .7, 4, 1, true)), rf, 0, y + 1.6, -9); r.rotation.y = Math.PI / 4; r.material.side = T.DoubleSide; }
                c.cyl(.07, .1, 3, gd, 0, 10.6, -9, 8); for (let k = 0; k < 7; k++) c.cyl(.22, .14, .1, gd, 0, 11 + k * .3, -9, 12);
                const red = c.mat('#e2501f', { roughness: .45 }), bk = c.mat('#1d1a19'); for (let k = 0; k < 6; k++) { const z = 3 - k * 1.3, x = 6 + k * .25; c.cyl(.12, .14, 2.6, red, x - 1.1, 0, z, 10); c.cyl(.12, .14, 2.6, red, x + 1.1, 0, z, 10); c.box(2.9, .2, .25, bk, x, 2.6, z); c.box(2.4, .16, .18, red, x, 2.1, z); }
                [-4, -2.2].forEach((x) => { c.box(.5, .9, .5, c.stone('#bdb5a6'), x, 0, -2); c.box(.8, .25, .8, c.stone('#bdb5a6'), x, .9, -2); c.lantern(x, 1.3, -2, '#ffcf86'); }); c.trees('sakura', 10, 9, 18); c.trees('pine', 12, 12, 24, [-Math.PI, 0]);
            },
            function sakura(c) {
                c.water(16, 7, 0, -6, '#4f8fa6'); const red = c.mat('#d8432c', { roughness: .45 }), br = c.put(c.Gm(new T.TorusGeometry(4.2, .3, 10, 32, Math.PI)), red, 0, -2.4, -6); br.scale.set(1, .8, 3);
                for (let k = -4; k <= 4; k++) { const x = k * .95, y = Math.sqrt(Math.max(0, 17.6 - x * x)) * .8 - 2.4; c.cyl(.06, .06, .8, red, x, y + .3, -4.95, 6); c.cyl(.06, .06, .8, red, x, y + .3, -7.05, 6); }
                c.trees('sakura', 24, 4, 14); c.trees('sakura', 12, 14, 22, [-Math.PI, 0]); [-6, 6].forEach((x) => { c.box(.5, 1, .5, c.stone('#bdb5a6'), x, 0, -1.5); c.box(.9, .3, .9, c.stone('#bdb5a6'), x, 1, -1.5); c.lantern(x, 1.5, -1.5, '#ffcf86'); });
                c.puffs(0, 1, -5, 18, 40, '#ffc4d8', .9, 9, 10);
            },
            function tokyo(c) {
                const pr = []; for (let k = 0; k <= 20; k++) { const y = k / 20 * 12; pr.push([2.6 * Math.exp(-y / 3.3) + .06, y]); } const l = c.lattice('#e2502a'); l.t.repeat.set(4, 10); const tw = c.put(c.Gm(new T.LatheGeometry(pr.map((p) => new T.Vector2(p[0], p[1])), 4)), l.m, 2, 0, -9); tw.rotation.y = Math.PI / 4;
                const wh = c.mat('#f4f4f4'), rd = c.mat('#e2502a'); c.box(2.6, .7, 2.6, wh, 2, 5.2, -9); c.box(1.5, .5, 1.5, rd, 2, 8.6, -9); c.cyl(.05, .12, 2.4, wh, 2, 12, -9, 6); const bl = c.put(c.Gm(new T.SphereGeometry(.12, 8, 6)), c.mat('#ff3b30', { emissive: '#ff3b30', emissiveIntensity: 2 }), 2, 14.5, -9); c.anim((t) => { bl.visible = Math.sin(t * 3) > 0; });
                c.skyline(12, -18, 18, -14, -22, 4, 11, ['#9fb3c8', '#c7d0d9', '#7f95ad', '#b6c1cc']); c.trees('round', 8, 6, 12, [Math.PI * .15, Math.PI * .85]);
            }
        ],
        uzbek: [
            function registan(c) {
                const sand = c.stone('#d8bb8c', 'brick', [4, 3]), tile = c.mat('#1aa3b5', { roughness: .3, metalness: .2 }), dk = c.mat('#2f5f8a', { roughness: .4 });
                [[-7.5, -3, .9, .5], [0, -8, 1.15, 0], [7.5, -3, .9, -.5]].forEach(([x, z, s, ry]) => { const g = c.grp(x, 0, z, ry, s); c.box(7, 4.6, 3, sand, 0, 0, 0, g); c.wall(4, 6.6, .9, [[0, 0, 2.4, 4.8]], sand, 0, 0, 1.6, 0, g); c.box(2.4, 4.8, .2, dk, 0, 0, 1.25, g); c.box(4.1, .5, .95, tile, 0, 6.6, 1.6, g); [-1, 1].forEach((sd) => c.minaret(sd * 3.3, 1.3, 7.8, .42, sand, tile, 0)); c.onion(1.5, tile, 0, 4.6, -.4, g); });
                c.box(22, .06, 14, c.stone('#cdb894', 'concrete', [8, 6]), 0, 0, -3); c.trees('round', 10, 13, 22);
            },
            function bukhara(c) {
                const br = c.stone('#c9a370', 'brick', [3, 8]), tile = c.mat('#1d9fb3', { roughness: .3, metalness: .2 });
                c.lathe([[1.9, 0], [1.8, .4], [1.25, 11.5], [0, 11.5]], br, 0, 0, -9, 28); for (let k = 1; k < 7; k++) c.cyl(1.9 - k * .1, 1.9 - k * .1, .22, tile, 0, k * 1.55, -9, 28);
                const ro = c.grp(0, 11.5, -9); c.cyl(1.4, 1.3, .3, br, 0, 0, 0, 28, ro); c.cols(c.ring(12, 1.15, 1.15, 0, -9).map((p) => [p[0], p[1]]), .1, 1.1, br, 11.8); c.cyl(1.45, 1.4, .35, br, 0, 12.9, -9, 28); c.dome(1.1, br, 0, 13.25, -9, .6);
                c.box(16, 4.5, 3, br, 0, 0, -3, null); c.wall(4, 6.2, .8, [[0, 0, 2.4, 4.6]], br, 0, 0, -1.2); [-5, 5].forEach((x) => { c.cyl(1.4, 1.4, 1, br, x, 4.5, -3.5, 24); c.onion(1.6, tile, x, 5.4, -3.5); }); c.trees('round', 8, 12, 22);
            },
            function khiva(c) {
                const mud = c.stone('#d2a874', 'concrete', [6, 2]); c.box(26, 4, 1.6, mud, 0, 0, -14); c.merlons(26, 0, 4, -14, 0, mud, 24, .5); [-12, -4, 4, 12].forEach((x) => { c.cyl(1.4, 1.6, 5, mud, x, 0, -13.4, 20); c.dome(1.4, mud, x, 5, -13.4, .5); });
                c.blob([[3.1, 0], [3.0, 3], [2.85, 6.5], [2.8, 6.5], [0, 6.5]], -3, -7, (h, k) => { const b = Math.floor(h * 13); k.set(b % 3 === 0 ? '#1f8fb0' : b % 3 === 1 ? '#3fae7a' : '#e8d8b0'); }, 0, 48, 0);
                c.lathe([[.95, 0], [.9, .3], [.55, 11], [0, 11]], c.stone('#cfa06a', 'brick', [2, 10]), 5, 0, -8, 20); for (let k = 1; k < 9; k++) c.cyl(.95 - k * .045, .95 - k * .045, .16, c.mat('#2a9cb6', { roughness: .3 }), 5, k * 1.2, -8, 20); c.dome(.6, c.mat('#2a9cb6'), 5, 11, -8);
                c.trees('round', 6, 9, 16, [Math.PI * .1, Math.PI * .9]);
            },
            function chimgan(c) {
                c.peak(-10, -30, 16, 15, '#6f7c8e', '#f5f8fc', .55, 1.3, 1.1, 0); c.peak(8, -34, 18, 18, '#77849a', '#f5f8fc', .5, 1.35, 1.1, 0); c.peak(24, -26, 11, 10, '#7d8a9c', '#f5f8fc', .6, 1.2, 1, 0);
                const y = c.grp(-3, 0, -4); c.cyl(2.2, 2.2, 1.7, c.mat('#f2ece0', { roughness: .95 }), 0, 0, 0, 24, y); c.cyl(2.25, 2.25, .3, c.mat('#b8322a'), 0, 1.1, 0, 24, y); c.dome(2.2, c.mat('#ece4d4', { roughness: .95 }), 0, 1.7, 0, .45, y); c.box(.9, 1.3, .1, c.mat('#c0392b'), 0, 0, 2.2, y);
                const pole = c.mat('#8a8f96', { metalness: .6, roughness: .4 }); [[4, 2, 4], [9, -8, 7], [14, -18, 10]].forEach(([x, z, h]) => { c.cyl(.12, .16, h, pole, x, 0, z, 8); c.box(1.4, .15, .15, pole, x, h, z); });
                const cab = new T.CatmullRomCurve3([new T.Vector3(4, 4, 2), new T.Vector3(9, 7, -8), new T.Vector3(14, 10, -18)]); c.put(c.Gm(new T.TubeGeometry(cab, 30, .025, 4)), pole, 0, 0, 0); const chairs = [0, .25, .5, .75].map(() => { const g = c.grp(0, 0, 0); c.box(.5, .08, .4, c.mat('#d33b2c'), 0, -.7, 0, g); c.cyl(.02, .02, .7, pole, 0, -.7, 0, 4, g); return g; });
                c.anim((t) => { chairs.forEach((g, i) => { const u = (t * .03 + i * .25) % 1; g.position.copy(cab.getPointAt(u)); }); }); c.trees('pine', 18, 7, 22);
            }
        ],
        italy: [
            function colosseum(c) {
                const st2 = c.stone('#d6b78f', 'concrete', [1, 1]), pg = c.shape([[-1.05, -.2], [1.05, -.2], [1.05, 2.4], [-1.05, 2.4]]); c.hole(pg, 0, .25, 1.15, 1.75); const ge = c.Gm(new T.ExtrudeGeometry(pg, { depth: .7, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 })); ge.translate(0, 0, -.35);
                const L = [], N = 30, rx = 7.2, rz = 5.8; for (let i = 0; i < N; i++) { const a = i / N * TAU, x = Math.cos(a) * rx, z = Math.sin(a) * rz - 6, front = Math.sin(a) > .35, tiers = front ? (Math.abs(Math.cos(a)) < .45 ? 1 : 2) : 3, ry = -Math.atan2(Math.sin(a) * rx, Math.cos(a) * rz) + Math.PI / 2; for (let t = 0; t < tiers; t++) L.push([x, t * 2.6, z, ry]); }
                c.inst(ge, st2, L); for (let t = 0; t < 2; t++) { const ri = c.put(c.Gm(new T.CylinderGeometry(1, 1, .9, 60, 1, true)), st2, 0, 1.3 + t * 2.6, -6); ri.scale.set(rx - 1.6, 1, rz - 1.6); ri.material.side = T.DoubleSide; }
                const back = c.put(c.Gm(new T.CylinderGeometry(1, 1, 1.6, 60, 1, true, Math.PI * .55, Math.PI * .9)), st2, 0, 8.6, -6); back.scale.set(rx, 1, rz); back.rotation.y = Math.PI;
                const ar = c.put(c.Gm(new T.CircleGeometry(1, 40)), c.mat('#c9a77a'), 0, .3, -6); ar.rotation.x = -Math.PI / 2; ar.scale.set(rx - 2, rz - 2, 1);
                c.trees('cypress', 10, 11, 20); c.trees('round', 10, 13, 24, [-Math.PI, 0]);
            },
            function venice(c) {
                c.water(9, 60, 0, -14, '#3f8a8a'); const cols = ['#d9784f', '#e8c27a', '#c9584a', '#f0d6b0', '#d99a6c', '#b86a5a']; for (let k = 0; k < 7; k++) { [-1, 1].forEach((sd) => c.house(3.2, 4 + c.rr() * 2.4, 3.6, cols[(k * 2 + (sd > 0 ? 1 : 0)) % 6], '#a8543a', sd * 6.5, 2 - k * 3.8, sd * -Math.PI / 2, { flat: c.rr() < .5, rh: 1 })); }
                const s = c.stone('#efe4cf', 'marble_white', [2, 1]), br = c.shape([[-5.2, 0], [5.2, 0], [5.2, 2.6], [-5.2, 2.6]]); c.hole(br, 0, -.2, 7, 2.4); const brm = c.ex(br, 3.4, s, 0, 0, -9, 0, .05); brm.scale.y = 1.2; c.wall(4, 1.6, 2.8, c.arcs(4, 3, .8, 1.2, .1), s, 0, 3.1, -9, 0);
                const bt = c.stone('#b4553e', 'brick', [1, 6]); c.box(1.9, 10, 1.9, bt, -2, 3, -22); c.box(2.2, 1.4, 2.2, c.stone('#efe4cf', 'marble_white'), -2, 13, -22); c.put(c.Gm(new T.ConeGeometry(1.4, 2.6, 4)), c.mat('#4f8a6a', { metalness: .4, roughness: .4 }), -2, 15.7, -22).rotation.y = Math.PI / 4;
                const gm = c.mat('#141414', { roughness: .3, clearcoat: 1 }); [[1, -2, .4], [-1.5, -14, -.35]].forEach(([x, z, sp]) => { const g = c.grp(x, .12, z, Math.PI / 2); const h = c.cap(.32, 2.6, gm, 0, 0, 0, Math.PI / 2, g); h.scale.set(1, 1, .5); const ph = c.rr() * 6; c.anim((t) => { g.position.z = z + ((t * sp * 2 + ph * 4) % 24 + 24) % 24 - 12; g.position.y = .12 + Math.sin(t * 1.4 + ph) * .04; }); });
            },
            function pisa(c) {
                const mb = c.stone('#f3ede0', 'marble_white', [2, 6]), g = c.grp(2, 0, -8); g.rotation.z = -.075; const tg = new T.Group(); g.add(tg);
                for (let k = 0; k < 7; k++) { const y = k * 1.45, r = 1.55; c.cyl(r * .82, r * .82, 1.45, mb, 0, y, 0, 28, tg); c.cyl(r + .12, r + .12, .14, mb, 0, y + 1.35, 0, 28, tg); }
                const cg = c.colGeo(.07, 1.1), L = []; for (let k = 1; k < 7; k++) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; L.push([Math.cos(a) * 1.5, k * 1.45 + .12, Math.sin(a) * 1.5]); } const ci = new T.InstancedMesh(cg, mb, L.length), m4 = new T.Matrix4(); L.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); ci.setMatrixAt(i, m4); }); ci.castShadow = true; tg.add(ci); c.bag.add(ci);
                c.cyl(1.05, 1.05, 1.3, mb, 0, 10.15, 0, 24, tg); c.dome(1.05, mb, 0, 11.4, 0, .35, tg);
                const d = c.grp(-7, 0, -10); c.box(3.6, 4.2, 10, mb, 0, 0, 0, d); c.wall(5.2, 5, .5, c.arcs(5.2, 5, .6, 1.6, 2.6), mb, 0, 0, 5.1, 0, d); c.box(9, 3.4, 2.6, mb, 0, 0, -1, d); c.cyl(1.4, 1.4, 1.2, mb, 0, 4.2, -1, 20, d); c.dome(1.4, c.mat('#b6c0c6', { metalness: .5, roughness: .3 }), 0, 5.4, -1, .8, d);
                c.box(26, .05, 16, c.mat('#6fa84e'), 0, 0, -6); c.trees('cypress', 8, 12, 20);
            },
            function amalfi(c) {
                c.water(140, 50, 0, -2, '#1f7fa0', -.2); c.blob([[11, 0], [10, 3], [8, 7], [5, 10], [0, 11]], 0, -20, (h, k) => k.set(h > .8 ? '#6e8f4e' : '#8f8070'), .18, 64, -.5);
                const cols = ['#f3d27a', '#f0a37a', '#f6e8c8', '#e47f6a', '#f7c9a0', '#efe0b8']; for (let k = 0; k < 26; k++) { const a = -Math.PI * (.08 + c.rr() * .84), rr2 = 6 + c.rr() * 3.5, y = (1 - rr2 / 11) * 9 + c.rr() * .6, x = Math.cos(a) * rr2 * 1.15, z = -20 - Math.sin(a) * rr2 * -.9 + 6; c.house(1.6 + c.rr(), 1.6 + c.rr() * 1.2, 1.6, cols[k % 6], '#c46a44', x, z, a + Math.PI / 2, { y: Math.max(0, y - 1), flat: c.rr() < .6 }); }
                const ch = c.grp(-2, 3, -11); c.box(3, 3, 3, c.mat('#f3ead8'), 0, 0, 0, ch); c.dome(1.4, c.mat('#2f8f6a', { roughness: .35 }), 0, 3, 0, 1.1, ch); c.box(1.2, 5.5, 1.2, c.mat('#f3ead8'), 2.2, 0, 0, ch); c.dome(.6, c.mat('#e3b23c', { roughness: .35 }), 2.2, 5.5, 0, 1.2, ch);
                c.boat(4, 3, 0, 1, '#ffffff', true, { sp: .3 }); c.boat(-6, 5, Math.PI, 1.1, '#2f6f9a', false, { cabin: '#f4f1ea' }); c.trees('round', 8, 8, 13, [-Math.PI * .9, -Math.PI * .1]);
            }
        ],
        uk: [
            function bigBen(c) {
                const sto = c.stone('#cdb487', 'concrete', [1, 4]), gold = c.mat('#d8b24c', { metalness: .65, roughness: .3 }), dk = c.mat('#2f3a44', { roughness: .5 });
                const g = c.grp(-1, 0, -6); c.box(2.2, 9.6, 2.2, sto, 0, 0, 0, g); for (let i = 0; i < 4; i++) for (let k = -1; k <= 1; k++) { const a = i * Math.PI / 2, v = c.box(.12, 9.2, .12, sto, 0, .2, 0, g); v.position.set(Math.sin(a) * 1.12 + Math.cos(a) * k * .7, .2 + 4.6, Math.cos(a) * 1.12 - Math.sin(a) * k * .7); }
                c.box(2.6, 2.5, 2.6, sto, 0, 9.6, 0, g);
                const cf = D.createElement('canvas'); cf.width = cf.height = 128; const x = cf.getContext('2d'); x.fillStyle = '#cdb487'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fdf6e0'; x.beginPath(); x.arc(64, 64, 54, 0, TAU); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 5; x.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.lineWidth = 3; x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.stroke(); }
                const ct = new T.CanvasTexture(cf); ct.colorSpace = T.SRGBColorSpace; c.bag.add(ct); const cm = c.M('#ffffff', { map: ct, emissive: '#fff1c0', emissiveMap: ct, emissiveIntensity: .3 }), hands = [];
                [[0, 1.31, 0], [0, -1.31, Math.PI], [1.31, 0, Math.PI / 2], [-1.31, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const f = new T.Group(); f.position.set(dx, 10.85, dz); f.rotation.y = ry; g.add(f); c.put(c.Gm(new T.PlaneGeometry(2, 2)), cm, 0, 0, 0, f); const hm = c.box(.07, .7, .03, dk, 0, 0, .03, f); hm.geometry = c.Gm(new T.BoxGeometry(.07, .75, .03).translate(0, .37, 0)); hm.position.set(0, 0, .03); const hh = c.box(.09, .5, .03, dk, 0, 0, .05, f); hh.geometry = c.Gm(new T.BoxGeometry(.09, .5, .03).translate(0, .25, 0)); hh.position.set(0, 0, .05); hands.push([hm, hh]); });
                c.anim((t) => hands.forEach(([m, h]) => { m.rotation.z = -t * .5; h.rotation.z = -t * .04 - 1; })); c.box(2.4, 1.6, 2.4, sto, 0, 12.1, 0, g); c.put(c.Gm(new T.ConeGeometry(1.75, 3.6, 4)), dk, 0, 15.5, 0, g).rotation.y = Math.PI / 4; c.cyl(.04, .08, 1.3, gold, 0, 17.3, 0, 6, g);
                const p = c.grp(7.5, 0, -7); c.box(13, 4.4, 3.4, sto, 0, 0, 0, p); const f2 = c.put(c.Gm(new T.PlaneGeometry(12.6, 3.4)), c.facade('#cdb487', false, 12, 3), 0, 2.2, 1.72, p); f2.castShadow = false; c.inst(c.Gm(new T.ConeGeometry(.16, 1.2, 6)), sto, c.row(14, -6.3, 6.3, 0, 0).map((q) => [q[0] + 7.5, 4.4, -5.3]));
                c.water(70, 6, 0, 1, '#4a6b7d'); c.trees('round', 10, 12, 22, [-Math.PI, 0]);
            },
            function towerBridge(c) {
                c.water(90, 12, 0, -6, '#4a6b7d'); const sto = c.stone('#d9caa8', 'concrete', [2, 4]), bl = c.mat('#5f8fc0', { metalness: .4, roughness: .45 }), slate = c.mat('#3c4652');
                [-4.5, 4.5].forEach((x) => { const g = c.grp(x, 0, -6); c.box(3.6, 1.2, 4, sto, 0, 0, 0, g); c.box(3, 8.6, 3, sto, 0, 1.2, 0, g); [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([a, b]) => { c.box(.7, 9.6, .7, sto, a, 1.2, b, g); c.put(c.Gm(new T.ConeGeometry(.5, 1.3, 4)), slate, a, 11.45, b, g).rotation.y = Math.PI / 4; }); c.put(c.Gm(new T.ConeGeometry(2.2, 2.4, 4)), slate, 0, 11, 0, g).rotation.y = Math.PI / 4; c.wall(2.6, 3.6, .2, [[0, 0, 1.4, 2.6]], sto, 0, 1.2, 1.55, 0, g); });
                c.box(6.4, .8, 1.4, bl, 0, 9.4, -6.3); c.box(6.4, .8, 1.4, bl, 0, 9.4, -5.1);
                const bs = [-1, 1].map((sd) => { const g = c.grp(sd * 3, 2.2, -6); c.box(3, .35, 2.6, bl, -sd * 1.5, 0, 0, g); return g; }); c.anim((t) => { const a = Math.max(0, Math.sin(t * .25)) * .7; bs[0].rotation.z = a; bs[1].rotation.z = -a; });
                [-1, 1].forEach((sd) => { c.box(10, .35, 2.6, bl, sd * 11.5, 2.2, -6); const cab = new T.CatmullRomCurve3([new T.Vector3(sd * 6, 9, -6), new T.Vector3(sd * 11, 4.5, -6), new T.Vector3(sd * 16, 2.5, -6)]); c.put(c.Gm(new T.TubeGeometry(cab, 20, .13, 6)), bl, 0, 0, 0); });
                c.skyline(8, -20, 20, -16, -22, 3, 7, ['#c7cfd6', '#a8b4bf', '#d6d0c4']); c.boat(-8, -3, 0, 1.2, '#f2efe6', false, { cabin: '#c0392b', sp: .6 });
            },
            function stonehenge(c) {
                const s = c.stone('#9d9a8e', 'concrete', [1, 1], { roughness: 1 }); const ring = c.ring(16, 6.2, 5.2, 0, -6);
                ring.forEach((p, i) => { if (i === 5 || i === 11) return; const u = c.box(1.1, 4.1, .8, s, p[0], -.2, p[1]); u.rotation.y = -p[2] + Math.PI / 2; u.rotation.z = (c.rr() - .5) * .05; if (i % 2 === 0 && i !== 4) { const q = ring[(i + 1) % 16], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, l = c.box(Math.hypot(q[0] - p[0], q[1] - p[1]) + 1.1, .7, .85, s, mx, 3.9, mz); l.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]); } });
                [[-2.5, -5.5, .5], [0, -8.5, 0], [2.5, -5.5, -.5]].forEach(([x, z, ry]) => { const g = c.grp(x, 0, z, ry); c.box(1.2, 5.4, .9, s, -.8, -.2, 0, g); c.box(1.2, 5.4, .9, s, .8, -.2, 0, g); c.box(3, .8, 1, s, 0, 5.1, 0, g); });
                const fl = c.box(1.2, 3.2, .8, s, 3, -.4, -2.5); fl.rotation.z = 1.35; [[6, 4], [8, 2], [-7, 3]].forEach(([x, z]) => c.sheep(x, z, c.rr() * 6)); c.trees('round', 4, 18, 26, [-Math.PI, 0]);
            },
            function highlands(c) {
                c.peak(-14, -30, 16, 11, '#6f7f5a', '#8a8a7a', .85, 1.1, .7, 0); c.peak(10, -34, 18, 13, '#5f7450', '#8f8f84', .8, 1.1, .7, 0); c.water(60, 22, 0, -12, '#4a6b7d', .05);
                const s = c.stone('#a89c88', 'concrete', [2, 2]), g = c.grp(1, 0, -12); c.blob([[3.4, 0], [3.2, .8], [2.4, 1.2], [0, 1.2]], 0, 0, '#7f8a66', .15, 32, -.2); c.box(3.6, 6, 3.6, s, 0, 1, 0, g); c.merlons(3.6, 0, 7, 1.62, 0, s, 6, .4); c.box(2.4, 4, 2.2, s, 2.4, 1, -.5, g); c.cyl(.75, .75, 6.4, s, -1.9, 1, 1.9, 16, g); c.cone(.9, 1.4, c.mat('#4a5560'), -1.9, 7.4, 1.9, 16, g); c.flag(.8, 7.4, 0, ['#1f4fa8', '#ffffff', '#1f4fa8'], 1.8, false, g);
                c.wall(7, 1.6, 1.1, c.arcs(7, 3, 1.3, 1.1, -.25), s, 1, -.1, -6, Math.PI / 2); c.sheep(-5, 2, 1); c.sheep(-6.5, 3.2, 2.5); c.trees('pine', 10, 10, 22, [-Math.PI * .8, -Math.PI * .2]);
            }
        ],
        usa: [
            function goldenGate(c) {
                const red = c.mat('#c0452f', { roughness: .45, metalness: .3 });
                [-5.5, 5.5].forEach((x) => { [-4.6, -3.4].forEach((z) => c.ex(c.shape([[-.32, 0], [.32, 0], [.24, 10.5], [-.24, 10.5]]), .45, red, x, 0, z, 0, .04)); [3.4, 6.2, 9, 10.4].forEach((y) => c.box(.5, .55, 1.6, red, x, y, -4)); c.box(1.6, .9, 2.4, c.stone('#9a9a9a'), x, -.4, -4); });
                c.box(26, .45, 1.6, red, 0, 3, -4); const sus = [];
                [-4.6, -3.4].forEach((z) => { const pts = []; for (let k = 0; k <= 44; k++) { const x = -13 + k * 26 / 44, ax = Math.abs(x); const y = ax < 5.5 ? 3.6 + Math.pow(ax / 5.5, 2) * 6.8 : 10.4 - (ax - 5.5) / 7.5 * 7; pts.push(new T.Vector3(x, y, z)); if (k % 2 === 0) sus.push(x, y, z, x, 3.3, z); } c.put(c.Gm(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, .07, 6)), red, 0, 0, 0); });
                const lg = c.Gm(new T.BufferGeometry()); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(sus), 3)); const lm = new T.LineBasicMaterial({ color: '#b5442f' }); c.bag.add(lm); c.root.add(new T.LineSegments(lg, lm));
                c.water(120, 30, 0, -8, '#2f6f9a', .02); c.boat(-10, -10, 0, 1.4, '#ffffff', true, { sp: .5 }); c.peak(-22, -30, 12, 7, '#7d9157', null, null, 1, .6, 0); c.trees('pine', 12, 13, 24, [-Math.PI, -Math.PI * .6]);
            },
            function grandCanyon(c) {
                const band = (h, k, n) => { const b = Math.floor(h * 9 + n * .6); k.set(['#b5532f', '#c96a3a', '#d98a52', '#e6b07a', '#c45f36', '#a8492c', '#e0a06a', '#cf7a45', '#b85a34'][(b % 9 + 9) % 9]); };
                [[-8, -10, 6, 7], [5, -14, 8, 9], [-16, -22, 9, 11], [16, -20, 8, 10], [0, -30, 12, 12], [-4, -4, 3, 3.2]].forEach(([x, z, r, h]) => c.blob([[r * 1.25, 0], [r * 1.05, h * .3], [r, h * .55], [r * .8, h * .75], [r * .75, h], [0, h]], x, z, band, .16, 56, -.4, 1.6));
                c.water(40, 2.2, 0, -19, '#3f7d6a', .1); const rl = c.mat('#5a4a3a', { metalness: .4 }); c.box(10, .12, .12, rl, 0, 1, 4); for (let k = -5; k <= 5; k += 2.5) c.cyl(.05, .05, 1, rl, k, 0, 4, 6); c.bird(0, 10, -10, 7, .25); c.bird(4, 12, -14, 5, -.3);
            },
            function liberty(c) {
                c.water(140, 50, 0, -10, '#2f6f9a', -.1); const st2 = c.stone('#cfc3a8', 'concrete', [2, 2]); c.ex(c.shape(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, r = i % 2 ? 4.2 : 5.4; return [Math.cos(a) * r, Math.sin(a) * r]; })), 1, st2, 0, .5, -7, 0, .05).rotation.x = -Math.PI / 2;
                c.box(4, 2.4, 4, st2, 0, .9, -7); c.box(3.2, 3.6, 3.2, st2, 0, 3.3, -7); c.box(3.6, .4, 3.6, st2, 0, 6.9, -7);
                const cu = c.mat('#5fa58f', { metalness: .35, roughness: .5 }), g = c.grp(0, 7.3, -7); c.lathe([[1.1, 0], [1.2, .4], [1, 2], [.8, 3.6], [.62, 4.6], [.5, 5.1], [0, 5.3]], cu, 0, 0, 0, 24, g); c.put(c.Gm(new T.SphereGeometry(.42, 16, 12)), cu, 0, 5.6, 0, g); for (let k = 0; k < 7; k++) { const a = -Math.PI * .1 - k * Math.PI * .8 / 6, sp = c.cyl(.02, .07, .5, cu, Math.cos(a) * .4, 5.75, Math.sin(a) * .4 + .1, 5, g); sp.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); }
                const arm = c.cap(.15, 1.6, cu, .6, 6.2, 0, -.15, g); c.cyl(.12, .16, .4, cu, .78, 7.1, 0, 10, g); const fl = c.put(c.Gm(new T.ConeGeometry(.2, .55, 10)), c.mat('#ffcf4a', { emissive: '#ffb020', emissiveIntensity: 1.6, metalness: .5 }), .8, 7.75, 0, g); c.anim((t) => { fl.scale.y = 1 + Math.sin(t * 9) * .1; }); c.box(.7, .9, .18, cu, -.55, 3.4, .5, g);
                c.skyline(10, -26, 26, -34, -40, 5, 14, ['#9fb3c8', '#c7d0d9', '#7f95ad']); c.boat(8, -2, Math.PI, 1.5, '#f4f1ea', false, { cabin: '#2f5d8a', sp: -.5 }); c.trees('round', 6, 4.5, 6, [-Math.PI, 0]);
            },
            function timesSquare(c) {
                const bb = []; const cols = ['#ff3b6b', '#3bb8ff', '#ffd23b', '#7a5cff', '#3bff9a', '#ff8a3b'];
                [[-7, -6, 3.4, 14], [-3, -12, 3.6, 17], [3, -12, 3.4, 15], [7, -6, 3.4, 13], [-10, -14, 3, 11], [10, -14, 3, 12]].forEach(([x, z, w, h], i) => { c.tower(w, h, w, '#8a94a0', x, z, {}); for (let k = 0; k < 3; k++) { const m = c.M(cols[(i + k) % 6], { emissive: cols[(i + k) % 6], emissiveIntensity: 1.1, roughness: .3 }), p = c.put(c.Gm(new T.PlaneGeometry(w * .9, 1.6)), m, x, 2.5 + k * 2.4, z + w / 2 + .03); p.castShadow = false; bb.push([m, i + k]); } });
                c.anim((t) => bb.forEach(([m, k]) => { m.emissive.setHSL(((t * .05 + k * .17) % 1), .85, .55); })); c.box(12, .05, 20, c.mat('#4a4a4e', { roughness: .6 }), 0, 0, -2);
                const ty = c.mat('#f2c230', { roughness: .4, metalness: .2 }); [[-1.2, 0, .5], [1.6, -3, -.6], [-.5, 3, .4]].forEach(([x, z, sp]) => { const g = c.grp(x, 0, z, Math.PI / 2); c.box(.9, .45, 1.9, ty, 0, .2, 0, g); c.box(.8, .35, 1, ty, 0, .65, -.1, g); c.anim((t) => { g.position.z = ((z + t * sp * 3) % 16 + 16) % 16 - 10; }); });
            }
        ],
        brazil: [
            function rio(c) {
                c.water(140, 40, 0, -2, '#1f8aa6', -.2); c.peak(-4, -14, 7, 12, '#3d7b3d', null, null, 1.6, .7, 0); c.blob([[0, 9.9], [.05, 9.9], [0, 9.9]].length ? [[3, 0], [2.4, 2], [1.2, 3.2], [0, 3.4]] : [], -4, -14, '#6f7d72', .1, 28, 9);
                const wh = c.stone('#eeeae0', 'marble_white', [1, 2]), g = c.grp(-4, 12.8, -14); c.lathe([[.5, 0], [.55, .3], [.42, 1.4], [.3, 2.2], [0, 2.3]], wh, 0, 0, 0, 16, g); c.box(3, .34, .34, wh, 0, 1.9, 0, g); c.put(c.Gm(new T.SphereGeometry(.24, 14, 10)), wh, 0, 2.5, 0, g);
                c.blob([[3.6, 0], [3.4, 2.5], [2.6, 5.5], [1.4, 7.2], [0, 7.6]], 10, -10, (h, k) => k.set(h < .35 ? '#4f8a46' : '#7a827a'), .08, 40, -.3); c.blob([[2.4, 0], [2.2, 2], [1.4, 3.6], [0, 4]], 4.5, -8, (h, k) => k.set(h < .4 ? '#4f8a46' : '#7a827a'), .08, 32, -.3);
                const cab = new T.LineCurve3(new T.Vector3(4.5, 3.8, -8), new T.Vector3(10, 7.4, -10)); c.put(c.Gm(new T.TubeGeometry(cab, 4, .02, 4)), c.mat('#333'), 0, 0, 0); const car = c.grp(0, 0, 0); c.box(.5, .4, .4, c.mat('#e8e8e8'), 0, -.45, 0, car); c.anim((t) => { car.position.copy(cab.getPoint((Math.sin(t * .15) + 1) / 2)); }); c.trees('palm', 10, 5, 12, [Math.PI * .1, Math.PI * .9]); c.skyline(8, -14, 2, 0, 2, 2, 5, ['#efe9dc', '#e2d8c4']);
            },
            function amazon(c) {
                c.water(110, 9, 0, -4, '#7a6a3a'); c.trees('round', 60, 5, 26); c.trees('palm', 16, 5, 16);
                for (let k = 0; k < 5; k++) { const x = -14 + k * 7 + c.rr() * 2, z = -12 - c.rr() * 6; c.cyl(.25, .4, 7, c.mat('#6b5240'), x, 0, z, 8); c.put(c.Gm(new T.SphereGeometry(2.6, 16, 10)), c.mat('#2f6f34', { roughness: .9 }), x, 7.6, z).scale.y = .45; }
                c.boat(-4, -4, 0, 1.6, '#e0d3b0', false, { cabin: '#2f7f6a', roof: '#d8462f', sp: .45 }); c.bird(0, 8, -8, 4, .5); c.bird(3, 10, -12, 6, -.4);
            },
            function iguazu(c) {
                const rk = c.stone('#6b5a4a', 'concrete', [6, 1], { roughness: .95 }), sh = c.shape([]); const s2 = new T.Shape(); s2.absarc(0, 0, 9.5, Math.PI * .05, Math.PI * .95, false); s2.absarc(0, 0, 6.5, Math.PI * .95, Math.PI * .05, true); const cl = c.ex(s2, 5.5, rk, 0, 0, -6, 0, .2); cl.rotation.x = Math.PI / 2; cl.position.y = 5.5;
                c.fall(6.6, 5.3, Math.PI * .85, 0, .2, -6); c.water(30, 12, 0, -3, '#4f8f86', .15); c.puffs(0, .5, -4, 10, 50, '#ffffff', 3.5, 3.5, 4);
                const rb = c.put(c.Gm(new T.TorusGeometry(7, .25, 8, 40, Math.PI)), c.M('#ffffff', { transparent: true, opacity: .28, emissive: '#ffd6a0', emissiveIntensity: .6, depthWrite: false }), 0, 0, -2.5); rb.castShadow = false;
                c.trees('round', 26, 9, 22, [-Math.PI, 0]); c.trees('palm', 6, 6, 10, [Math.PI * .2, Math.PI * .8]);
            },
            function copacabana(c) {
                c.water(140, 50, 0, -24, '#2a95b8', .02); c.box(60, .08, 8, c.mat('#f1dfb6', { roughness: 1 }), 0, 0, -3); const foam = c.box(60, .06, .5, c.mat('#ffffff', { roughness: .6 }), 0, .02, -7.3); c.anim((t) => { foam.position.z = -7.3 + Math.sin(t * .8) * .5; foam.scale.z = 1 + Math.sin(t * .8 + 1) * .5; });
                const cv = D.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'); q.fillStyle = '#f4f1ea'; q.fillRect(0, 0, 64, 64); q.strokeStyle = '#222'; q.lineWidth = 7; q.beginPath(); for (let x = 0; x <= 64; x += 2) q.lineTo(x, 32 + Math.sin(x / 64 * TAU) * 16); q.stroke(); const wt = new T.CanvasTexture(cv); wt.colorSpace = T.SRGBColorSpace; wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(30, 2); c.bag.add(wt); c.box(60, .06, 2, c.M('#ffffff', { map: wt }), 0, 0, 2);
                ['#e84a5f', '#ffd23b', '#3bb8ff', '#ff8a3b', '#7a5cff'].forEach((cc, i) => c.umbrella(-8 + i * 4, -3.5 + (i % 2), cc)); c.trees('palm', 12, 6, 12, [Math.PI * .15, Math.PI * .85]);
                c.blob([[4, 0], [3.6, 3], [2.6, 6.5], [1.2, 8.2], [0, 8.6]], 14, -26, (h, k) => k.set(h < .3 ? '#4f8a46' : '#7a827a'), .08, 40, -.3); c.skyline(9, -26, 26, 7, 9, 4, 8, ['#efe9dc', '#e2d8c4', '#d8e2e6']); c.boat(-6, -12, 0, 1.2, '#ffffff', true, { sp: .4 });
            }
        ],
        india: [
            function taj(c) {
                const mb = c.stone('#f6f1e8', 'marble_white', [2, 2], { roughness: .35 }), gd = c.mat('#d8b24c', { metalness: .6, roughness: .3 }); const y0 = c.plinth(11, 11, mb, 0, -8, .45);
                const body = c.put(c.Gm(new T.CylinderGeometry(4.1, 4.1, 4.6, 8)), mb, 0, y0 + 2.3, -8); body.rotation.y = Math.PI / 8; [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2; c.wall(3.2, 4.6, .4, [[0, .1, 1.7, 3.6]], mb, Math.sin(a) * 3.95, y0, -8 + Math.cos(a) * 3.95, a); });
                c.cyl(1.7, 1.7, 1.1, mb, 0, y0 + 4.6, -8, 28); c.onion(2.1, mb, 0, y0 + 5.7, -8); c.cyl(.04, .07, 1.2, gd, 0, y0 + 9.9, -8, 6); [[-2.4, -5.6], [2.4, -5.6], [-2.4, -10.4], [2.4, -10.4]].forEach(([x, z]) => { c.cyl(.85, .85, .6, mb, x, y0 + 4.6, z, 16); c.dome(.85, mb, x, y0 + 5.2, z, 1.2); });
                [[-5.6, -2.4], [5.6, -2.4], [-5.6, -13.6], [5.6, -13.6]].forEach(([x, z]) => { c.minaret(x, z, 7.8, .42, mb, mb, y0); c.dome(.45, mb, x, y0 + 7.8, z, 1.3); });
                c.water(1.8, 11, 0, 3.5, '#5f9fb6', .1); c.trees('cypress', 12, 6, 9.5, [Math.PI * .3, Math.PI * .7]); c.trees('round', 12, 13, 22);
            },
            function jaipur(c) {
                const pk = c.stone('#e07a5f', 'concrete', [3, 3]), lt = c.mat('#f0b49a'), g = c.grp(0, 0, -7); const tiers = [[14, 3], [12.5, 2.4], [10, 2], [7, 1.8], [4, 1.6]]; let y = 0;
                const bay = c.Gm(T.mergeGeometries([new T.CylinderGeometry(.32, .32, 1, 10, 1, false, 0, Math.PI).translate(0, .5, 0), new T.SphereGeometry(.32, 10, 6, 0, Math.PI, 0, Math.PI / 2).translate(0, 1, 0)])); const L = [];
                tiers.forEach(([w, h]) => { c.box(w, h, 2.2, pk, 0, y, 0, g); const n = Math.floor(w / .85); for (let i = 0; i < n; i++) L.push([-w / 2 + (i + .5) * w / n, y + .3, -7 + 1.1, -Math.PI / 2, 1, h * .7]); y += h; });
                c.inst(bay, lt, L); c.box(14.6, .3, 2.6, lt, 0, 3, -7); for (let i = 0; i < 5; i++) c.dome(.45, lt, -1.8 + i * .9, y, -7, 1.2);
                const kite = c.grp(5, 12, -2); c.ex(c.shape([[0, .6], [.45, 0], [0, -.7], [-.45, 0]]), .02, c.mat('#ff4f7a', { side: T.DoubleSide }), 0, 0, 0, 0, 0, kite); c.anim((t) => { kite.position.set(5 + Math.sin(t * .6) * 1.2, 12 + Math.sin(t * 1.1) * .8, -2); kite.rotation.z = Math.sin(t * 1.3) * .3; });
                c.peak(-16, -30, 12, 7, '#a89277', null, null, 1, .6, 0); c.trees('round', 10, 11, 20);
            },
            function kerala(c) {
                c.water(120, 14, 0, -5, '#3f8f7a'); const g = c.grp(-2, .1, -5); c.ex(c.shape([[-3, .7], [-2.6, .1], [-1.5, 0], [1.5, 0], [2.6, .1], [3.2, .9], [2.2, .55], [-2.2, .55]]), 1.6, c.mat('#5a3a22', { roughness: .7 }), 0, 0, 0, 0, .12, g);
                const rf = c.put(c.Gm(new T.CylinderGeometry(.95, .95, 3.6, 20, 1, true, -Math.PI / 2, Math.PI)), c.mat('#c6a46a', { side: T.DoubleSide, roughness: 1 }), 0, .9, 0, g); rf.rotation.z = Math.PI / 2; const ph = 0; c.anim((t) => { g.position.x = ((t * .35) % 40) - 20; g.position.y = .1 + Math.sin(t * 1.2) * .04; });
                c.trees('palm', 40, 6, 20); const pd = c.mat('#9bc85a'); for (let k = 0; k < 4; k++) c.box(5, .05, 3, pd, -10 + k * 6, 0, 4 + (k % 2)); c.boat(6, -3, Math.PI, .9, '#5a3a22', false, { sp: -.3 });
            },
            function himalaya(c) {
                c.peak(-8, -32, 16, 20, '#6b7486', '#f5f8fc', .42, 1.5, 1.3, 0); c.peak(10, -38, 20, 24, '#5f697c', '#f8fbff', .38, 1.6, 1.4, 0); c.peak(26, -30, 12, 15, '#727b8c', '#f5f8fc', .45, 1.4, 1.2, 0);
                const wh = c.stone('#f2eee6', 'concrete', [1, 1]), gd = c.mat('#d8b24c', { metalness: .6, roughness: .3 }); c.box(5, 1.2, 5, wh, 0, 0, -6); c.box(4, .8, 4, wh, 0, 1.2, -6); c.dome(1.9, wh, 0, 2, -6, .9); c.box(1, .8, 1, gd, 0, 3.6, -6); for (let k = 0; k < 9; k++) c.cyl(.5 - k * .045, .5 - k * .045, .12, gd, 0, 4.4 + k * .3, -6, 12);
                const fc = ['#1f6fd1', '#ffffff', '#d63a2f', '#2f9c4f', '#f2c230']; [[-1, 1], [1, 1]].forEach(([sd]) => { const n = 12, a = new T.Vector3(0, 7, -6), b = new T.Vector3(sd * 7, 1.6, -3); for (let k = 1; k < n; k++) { const t = k / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * .8; const f = c.put(c.Gm(new T.PlaneGeometry(.35, .45)), c.mat(fc[k % 5], { side: T.DoubleSide, roughness: .9 }), p.x, p.y - .25, p.z); f.castShadow = false; const ph = k; c.anim((tt) => { f.rotation.x = Math.sin(tt * 4 + ph) * .4; }); } });
                c.house(4, 2.4, 3, '#b8322a', '#e3b23c', 7, -10, -.3, { flat: true }); c.trees('pine', 10, 12, 22, [-Math.PI, 0]);
            }
        ],
        china: [
            function greatWall(c) {
                c.peak(-12, -18, 11, 7, '#4f8a42', null, null, .9, .5, 0); c.peak(6, -22, 14, 9, '#4a8040', null, null, .9, .5, 0); c.peak(20, -16, 10, 6, '#558f46', null, null, .9, .5, 0);
                const w = c.stone('#a89478', 'brick', [2, 1]), path = []; for (let k = 0; k <= 48; k++) { const t = k / 48, x = -24 + t * 48, z = -9 + Math.sin(t * 6.3) * 4, y = 1.2 + Math.max(0, Math.sin(t * Math.PI * 2.2 + .5)) * 4 + Math.abs(x) * .08; path.push([x, y, z]); }
                for (let k = 0; k < path.length - 1; k++) { const [x0, y0, z0] = path[k], [x1, y1, z1] = path[k + 1], len = Math.hypot(x1 - x0, z1 - z0) + .08, m = c.box(len, Math.max(y0, y1) + .3, 1.2, w, (x0 + x1) / 2, -.3, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); const g = c.merlons(len, (x0 + x1) / 2, Math.max(y0, y1), (z0 + z1) / 2 + .5, m.rotation.y, w, 3, .28); }
                [6, 18, 30, 42].forEach((k) => { const [x, y, z] = path[k]; c.box(2.4, y + 2.4, 2.4, w, x, -.3, z); c.merlons(2.4, x, y + 2.1, z + 1.1, 0, w, 4, .32); c.ex(c.shape([[-1.6, 0], [1.6, 0], [0, 1.1]]), 2.2, c.mat('#5a4a3e'), x, y + 2.1, z, 0, .04); });
                c.trees('round', 20, 8, 24);
            },
            function guilin(c) {
                c.water(140, 30, 0, -10, '#3f8f86', .02); const gr = (h, k, n) => k.set(h > .25 ? (n > .2 ? '#3f7f3a' : '#4f9046') : '#7a8274');
                [[-9, -10, 2.6, 11], [-3, -18, 3.2, 14], [5, -12, 2.8, 12], [12, -20, 3.4, 15], [-16, -22, 3, 13], [18, -10, 2.4, 10], [0, -28, 4, 16]].forEach(([x, z, r, h]) => c.blob([[r, 0], [r * 1.12, h * .25], [r * 1.05, h * .55], [r * .85, h * .8], [r * .5, h * .95], [0, h]], x, z, gr, .14, 40, -.3, .6));
                const g = c.grp(-2, .12, -3, .2); for (let k = 0; k < 6; k++) c.cyl(.12, .12, 3.4, c.mat('#c9b07a'), 0, 0, -.6 + k * .24, 8, g).rotation.z = Math.PI / 2; c.cap(.14, .5, c.mat('#2b3a5a'), .5, .45, 0, 0, g); c.cone(.45, .25, c.mat('#d8c48a'), .5, .95, 0, 12, g); c.anim((t) => { g.position.x = -2 + Math.sin(t * .12) * 5; g.position.y = .12 + Math.sin(t * 1.3) * .03; });
            },
            function forbidden(c) {
                const mb = c.stone('#eeeae2', 'marble_white', [3, 1]), red = c.mat('#b02a1f', { roughness: .6 }), yel = c.mat('#e3a826', { roughness: .4, metalness: .2 }); let y = 0; [[18, 9], [16, 7.6], [14.4, 6.4]].forEach(([w, d]) => { c.box(w, .55, d, mb, 0, y, -8); y += .55; });
                c.box(12.4, 3.6, 5, red, 0, y, -8); c.cols(c.row(10, -5.8, 5.8, -5.4, -5.4), .2, 3.6, red, y);
                const roof = (w, d, h, yy) => { const s = c.shape([[-d / 2 - 1, 0], [-d / 2 - .6, .35], [-d / 4, h * .75], [0, h], [d / 4, h * .75], [d / 2 + .6, .35], [d / 2 + 1, 0]]); c.ex(s, w, yel, 0, yy, -8, Math.PI / 2, .05); }; roof(13.6, 6, 1.6, y + 3.6); c.box(10, 1, 3.6, red, 0, y + 4.8, -8); roof(11, 4.4, 1.8, y + 5.8);
                c.box(30, 3.2, .8, red, 0, 0, -16); c.box(30, .3, 1.1, yel, 0, 3.2, -16); [-5, 5].forEach((x) => c.lantern(x, 3.4, -4.6)); c.box(24, .05, 16, c.stone('#d8cdb8', 'concrete', [8, 6]), 0, 0, -4); c.trees('round', 8, 14, 22, [-Math.PI, 0]);
            },
            function shanghai(c) {
                c.water(140, 10, 0, -4, '#4f7f8a'); const pk = c.mat('#e04a8a', { metalness: .4, roughness: .25, emissive: '#7a1a40', emissiveIntensity: .3 }), cm = c.stone('#d8d8d8', 'concrete', [1, 4]), x0 = -5, z0 = -14;
                [0, 1, 2].forEach((i) => { const a = i / 3 * TAU; c.cyl(.35, .45, 5, cm, x0 + Math.cos(a) * 1.4, 0, z0 + Math.sin(a) * 1.4, 10); }); c.cyl(.5, .55, 12, cm, x0, 0, z0, 14); c.put(c.Gm(new T.SphereGeometry(1.9, 24, 16)), pk, x0, 5.6, z0); c.put(c.Gm(new T.SphereGeometry(1.2, 20, 14)), pk, x0, 10.6, z0); c.put(c.Gm(new T.SphereGeometry(.5, 14, 10)), pk, x0, 13, z0); c.cyl(.05, .2, 3, c.mat('#cfd4da', { metalness: .7 }), x0, 13.4, z0, 6);
                const tg = new T.BoxGeometry(2.4, 15, 2.4, 1, 30, 1), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 7.5, a = y * .06, x = p.getX(i) * (1 - y * .025), z = p.getZ(i) * (1 - y * .025); p.setX(i, x * Math.cos(a) - z * Math.sin(a)); p.setZ(i, x * Math.sin(a) + z * Math.cos(a)); p.setY(i, y); } tg.computeVertexNormals(); c.put(c.Gm(tg), c.facade('#8fa6b8', false, 2, 10), 4, 0, -16);
                for (let k = 0; k < 6; k++) c.box(2.6 - k * .35, 2.2, 2.6 - k * .35, c.facade('#9aa8b0', false, 2, 1), 8.5, k * 2.2, -13); c.skyline(10, -20, 22, -20, -26, 4, 10, ['#9fb3c8', '#c7d0d9', '#7f95ad']); c.boat(0, -3, 0, 1.4, '#f4f1ea', false, { cabin: '#c0392b', sp: .5 });
            }
        ],
        turkey: [
            function cappadocia(c) {
                const tu = (h, k, n) => k.set(h > .86 ? '#7d5d48' : n > .3 ? '#e2c49c' : '#d3ae86');
                for (let k = 0; k < 13; k++) { const x = (k - 6) * 2.1 + (c.rr() - .5), z = -6 - c.rr() * 7, h = 3.5 + c.rr() * 4.5, r = .8 + c.rr() * .6; c.blob([[r * 1.5, 0], [r * 1.1, h * .3], [r * .75, h * .7], [r * .55, h * .86], [r * 1.05, h * .9], [r * .9, h * .97], [0, h]], x, z, tu, .1, 28, -.2, .9); if (k % 3 === 0) c.box(.3, .45, .1, c.mat('#2b1d14'), x, h * .35, z + r * .95); }
                const cols = ['#e84a3f', '#f59e0b', '#22a35e', '#3b82f6', '#a855f7', '#ec4899', '#f2c230'], bs = [];
                for (let k = 0; k < 10; k++) { const g = c.grp(-18 + c.rr() * 36, 8 + c.rr() * 9, -12 - c.rr() * 22, 0, .8 + c.rr() * .5); c.lathe([[0, -1.2], [.7, -.9], [1.2, 0], [1.25, .6], [1, 1.2], [.5, 1.55], [0, 1.62]], c.mat(cols[k % 7], { roughness: .7 }), 0, 0, 0, 20, g); c.box(.35, .3, .35, c.mat('#8a6a44'), 0, -1.8, 0, g); bs.push([g, g.position.y, c.rr() * 6]); }
                c.anim((t) => bs.forEach(([g, y, ph]) => { g.position.y = y + Math.sin(t * .3 + ph) * .8; g.position.x += .004; if (g.position.x > 22) g.position.x = -22; }));
            },
            function istanbul(c) {
                const s = c.stone('#d8d2c6', 'concrete', [2, 2]), dm = c.mat('#7c8a96', { metalness: .45, roughness: .35 }); c.box(12, 4, 12, s, 0, 0, -10); c.cyl(2.6, 2.6, 1, s, 0, 4, -10, 32); c.dome(3, dm, 0, 5, -10, .8);
                [[0, -3.2], [0, 3.2], [-3.2, 0], [3.2, 0]].forEach(([dx, dz]) => { c.dome(2.1, dm, dx, 4, -10 + dz, .65); }); [[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]].forEach(([dx, dz]) => { c.cyl(.9, .9, .6, s, dx, 4, -10 + dz, 16); c.dome(.9, dm, dx, 4.6, -10 + dz, .8); });
                [[-7.5, -16.5], [7.5, -16.5], [-7.5, -3.5], [7.5, -3.5], [-9.5, 1], [9.5, 1]].forEach(([x, z]) => { const y = c.minaret(x, z, 11, .33, s, dm, 0); c.cyl(.42, .42, .15, s, x, 7.8, z, 14); });
                c.water(140, 14, 0, 6, '#2f6f9a', .02); c.boat(-6, 5, 0, 1.4, '#f4f1ea', false, { cabin: '#ffffff', roof: '#d8462f', sp: .5 }); c.trees('cypress', 8, 12, 18, [-Math.PI, 0]);
            },
            function pamukkale(c) {
                const wh = c.stone('#f6f4ee', 'marble_white', [3, 1], { roughness: .55 }); for (let k = 0; k < 7; k++) { const r0 = 4 + k * 1.6, y = (6 - k) * .9, s = new T.Shape(); s.absarc(0, 0, r0 + 1.6, Math.PI * .1, Math.PI * .9, false); s.absarc(0, 0, r0, Math.PI * .9, Math.PI * .1, true); const m = c.ex(s, y + .9, wh, 0, 0, -16, 0, .15); m.rotation.x = Math.PI / 2; m.position.y = y + .9;
                    const pool = c.put(c.Gm(new T.RingGeometry(r0 + .25, r0 + 1.35, 40, 1, Math.PI * 1.12, Math.PI * .76)), c.M('#5fd0d8', { roughness: .05, metalness: .1, transparent: true, opacity: .9, emissive: '#2a8f9a', emissiveIntensity: .15 }), 0, y + .98, -16); pool.rotation.x = -Math.PI / 2; c.bag.add(pool.material); }
                const mb = c.stone('#e8dcc8', 'marble_white'); c.cols(c.row(5, -12, -6, -18, -20), .3, 3.2, mb); c.cols([[9, -20], [11, -19]], .3, 2.2, mb); c.trees('round', 8, 14, 24, [-Math.PI, 0]);
            },
            function ephesus(c) {
                const mb = c.stone('#e6d8bf', 'marble_white', [2, 2]), g = c.grp(0, 0, -9); c.box(12, .8, 3, mb, 0, 0, 0, g); c.wall(11, 8, .8, [[-3.5, 1, 1.4, 2.6], [0, 1, 1.8, 3.2], [3.5, 1, 1.4, 2.6], [-3.5, 5, 1, 1.6], [0, 5, 1.2, 1.8], [3.5, 5, 1, 1.6]], mb, 0, .8, -.8, 0, g);
                c.cols(c.row(8, -4.9, 4.9, -8, -8), .3, 3.2, mb, .8); [-4.2, -1.4, 1.4, 4.2].forEach((x) => c.box(1.8, .5, 1.4, mb, x, 4.1, -8)); c.cols(c.row(8, -4.9, 4.9, -8.3, -8.3), .25, 2.6, mb, 4.6);
                [-2.8, 2.8].forEach((x) => c.ex(c.shape([[-1.1, 0], [1.1, 0], [0, .8]]), 1.2, mb, x, 7.4, -8.3, 0, .04)); c.ex(c.shape([[-1.4, 0], [1.4, 0], [1.4, .5], [-1.4, .5]]), 1.2, mb, 0, 7.4, -8.3, 0, .04);
                c.box(4, .05, 22, c.stone('#d8ccb4', 'marble_white', [2, 8]), 0, 0, 2); c.cols([[-3, 2], [-3, -1], [3, 0], [3, 4]], .25, 1.6, mb); c.trees('cypress', 8, 10, 18); c.trees('round', 8, 13, 22, [-Math.PI, 0]);
            }
        ],
        greece: [
            function santorini(c) {
                c.water(140, 50, 0, 0, '#1c74b8', -.3); c.blob([[16, 0], [15, 3], [12, 6], [8, 8], [0, 8.2]], 0, -24, (h, k) => k.set(h < .3 ? '#5a3f3a' : h < .7 ? '#8a5a44' : '#b8865e'), .12, 64, -.5, .8);
                const wh = '#f7f6f2', bl = c.mat('#1f5fbf', { roughness: .3, metalness: .1 }); for (let k = 0; k < 22; k++) { const a = -Math.PI * (.12 + (k / 22) * .76), r = 8 + c.rr() * 2.5, x = Math.cos(a) * r * 1.45, z = -24 - Math.sin(a) * r * -.6 + 5; c.house(1.5 + c.rr() * .8, 1.2 + c.rr(), 1.5, wh, wh, x, z, a + Math.PI / 2, { y: 7.6 - (r - 8) * .4, flat: true, win: false, dome: k % 5 === 2 ? '#1f5fbf' : null }); }
                const ch = c.grp(-2, 8, -14); c.box(2, 2.4, 2, c.mat(wh), 0, 0, 0, ch); c.dome(1, bl, 0, 2.4, 0, 1.1, ch); c.wall(1.4, 2.2, .3, [[-.3, .6, .45, 1], [.3, .6, .45, 1]], c.mat(wh), 2, 0, .8, 0, ch);
                c.boat(-6, -2, 0, 1.4, '#ffffff', true, { sp: .3 });
            },
            function acropolis(c) {
                c.blob([[11, 0], [10.5, 2.5], [9.5, 4], [9, 4.2], [0, 4.2]], 0, -10, (h, k, n) => k.set(h > .95 ? '#c9b99a' : n > .1 ? '#9c8c72' : '#8a7c66'), .1, 48, -.4);
                const mb = c.stone('#efe3cc', 'marble_white', [2, 2]), y = 3.8; c.box(12, .5, 6, mb, 0, y, -10); c.box(11.4, .4, 5.4, mb, 0, y + .5, -10); const top = y + .9;
                const P = []; for (let i = 0; i < 9; i++) { P.push([-5.2 + i * 1.3, -7.5]); P.push([-5.2 + i * 1.3, -12.5]); } for (let k = 1; k < 4; k++) { P.push([-5.2, -7.5 - k * 1.25]); P.push([5.2, -7.5 - k * 1.25]); } c.cols(P, .32, 4.2, mb, top);
                c.box(11.4, .9, 5.4, mb, 0, top + 4.55, -10); c.ex(c.shape([[-2.9, 0], [2.9, 0], [0, 1.1]]), .5, mb, 0, top + 5.45, -7.5, 0, .04).rotation.y = 0; c.ex(c.shape([[-2.9, 0], [2.9, 0], [0, 1.1]]), .5, mb, 0, top + 5.45, -12.5, 0, .04);
                c.trees('round', 12, 11, 22); c.trees('cypress', 6, 12, 18, [Math.PI * .1, Math.PI * .9]);
            },
            function mykonos(c) {
                c.water(140, 40, 0, 8, '#1c74b8', -.2); const wh = c.stone('#f5f3ee', 'concrete', [1, 2]), th = c.mat('#8a6a44', { roughness: .95 });
                [-7, -1.5, 4].forEach((x, i) => { const g = c.grp(x, 0, -8 - i * 1.5); c.cyl(1.3, 1.5, 5, wh, 0, 0, 0, 20, g); c.cone(1.5, 1.4, th, 0, 5, 0, 20, g); c.box(.5, .9, .1, c.mat('#1f5fbf'), 0, 0, 1.45, g); const sails = new T.Group(); sails.position.set(0, 5, 1.6); g.add(sails); for (let k = 0; k < 8; k++) { const sp = new T.Group(); sp.rotation.z = k * Math.PI / 4; sails.add(sp); c.box(.06, 2.6, .06, th, 0, 0, 0, sp); const sl = c.ex(c.shape([[0, .5], [.75, .7], [.55, 2.5], [0, 2.6]]), .01, c.mat('#fbf6ea', { side: T.DoubleSide }), 0, 0, 0, 0, 0, sp); } const ph = i; c.anim((t) => { sails.rotation.z = t * .6 + ph; }); });
                for (let k = 0; k < 10; k++) c.house(1.6 + c.rr(), 1.4 + c.rr() * .8, 1.6, '#f7f6f2', '#f7f6f2', -10 + k * 2.2, 1, 0, { flat: true, win: false, dome: k === 4 ? '#d63a2f' : null }); c.trees('round', 4, 12, 18, [-Math.PI, 0]);
            },
            function meteora(c) {
                const sd = (h, k, n) => k.set(n > .25 ? '#8f7a62' : h > .5 ? '#a08a6e' : '#7f6c56');
                [[-6, -10, 3, 13], [3, -14, 3.6, 16], [10, -9, 2.6, 11], [-14, -18, 3.2, 14], [16, -20, 3, 13]].forEach(([x, z, r, h]) => c.blob([[r * 1.2, 0], [r * 1.05, h * .4], [r * .95, h * .8], [r * .8, h * .95], [r * .4, h], [0, h]], x, z, sd, .16, 40, -.3, .5));
                const top = 15.7; c.house(2.8, 1.8, 2.4, '#e8dcc4', '#b8553e', 3, -14, .2, { y: top, rh: .8 }); c.house(1.8, 1.4, 1.8, '#e8dcc4', '#b8553e', 4.6, -13, .2, { y: top, rh: .6 }); c.cyl(.6, .6, 1, c.mat('#e8dcc4'), 1.6, top, -14, 12); c.dome(.6, c.mat('#b8553e'), 1.6, top + 1, -14);
                c.bird(2, 14, -10, 6, .3); c.trees('round', 18, 6, 22);
            }
        ],
        spain: [
            function sagrada(c) {
                const sto = c.stone('#c9a77e', 'concrete', [2, 4]), g = c.grp(0, 0, -9); c.box(10, 6, 5, sto, 0, 0, 0, g); c.wall(9, 7, .5, [[-2.6, 0, 1.8, 4.6], [0, 0, 2.2, 5.4], [2.6, 0, 1.8, 4.6]], sto, 0, 0, 2.7, 0, g);
                const sp = (x, z, h, r) => { const pr = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pr.push([r * (1 - Math.pow(t, 1.6)) + .05, t * h]); } c.lathe(pr, sto, x, 0, z, 18); for (let k = 1; k < 8; k++) c.cyl(r * (1 - Math.pow(k / 8, 1.6)) + .1, r * (1 - Math.pow(k / 8, 1.6)) + .1, .12, c.mat('#a88660'), x, k / 8 * h, z, 18); c.put(c.Gm(new T.SphereGeometry(.32, 12, 10)), c.mat('#e0b23c', { metalness: .4, roughness: .3 }), x, h + .1, z); };
                [[-3.6, -6.8, 13, 1.05], [-1.2, -7, 14.5, 1.05], [1.2, -7, 14.5, 1.05], [3.6, -6.8, 13, 1.05], [0, -11.5, 18, 1.6], [-3, -12, 15, 1.2], [3, -12, 15, 1.2]].forEach((a) => sp(a[0], a[1], a[2], a[3]));
                const cr = c.grp(8, 0, -13); const ym = c.mat('#f2c230', { metalness: .3 }); c.box(.5, 16, .5, ym, 0, 0, 0, cr); const jib = c.grp(0, 16, 0); cr.add(jib); c.box(9, .35, .35, ym, 2.5, 0, 0, jib); c.anim((t) => { jib.rotation.y = Math.sin(t * .15) * 1.2; }); c.trees('palm', 8, 9, 18); c.trees('round', 10, 13, 24);
            },
            function alhambra(c) {
                c.peak(4, -40, 22, 12, '#9c8e8a', '#f5f8fc', .6, 1.3, 1.1, 0); const rd = c.stone('#c47a52', 'brick', [6, 2]); c.blob([[14, 0], [13, 1.5], [12, 2.4], [0, 2.4]], 0, -12, '#8a7a5a', .08, 40, -.3);
                c.box(22, 4.4, 1.4, rd, 0, 2.2, -15); c.merlons(22, 0, 6.6, -14.4, 0, rd, 26, .45); [[-10, 6.4], [-2, 9], [6, 6.8], [10.5, 5.8]].forEach(([x, h]) => { c.box(3, h, 3, rd, x, 2.2, -14.8); c.merlons(3, x, 2.2 + h, -13.4, 0, rd, 4, .4); });
                c.water(3, 10, 0, -6, '#3f7f9a', .12); const w = c.stone('#efe0c4', 'concrete'); c.wall(6, 3, .4, c.arcs(6, 5, .8, 2.2, .1, true), w, 0, 0, -11.5); c.trees('cypress', 12, 4, 7, [Math.PI * .25, Math.PI * .75]); c.trees('round', 10, 12, 22);
            },
            function madrid(c) {
                const s = c.stone('#e6dcc8', 'concrete', [3, 2]), g = c.grp(0, 0, -8); c.box(14, .6, 3, s, 0, 0, 0, g); c.wall(13, 7, 2.6, [[-4.6, .6, 1.8, 3.2], [-2.2, .6, 1.8, 4.6], [0, .6, 2.2, 5.2], [2.2, .6, 1.8, 4.6], [4.6, .6, 1.8, 3.2]], s, 0, 0, 0, 0, g); c.cols(c.row(4, -5.6, 5.6, -6.6, -6.6), .3, 5.4, s, .6);
                c.box(13.4, .6, 2.8, s, 0, 7, 0, g); c.box(5, 2, 2.4, s, 0, 7.6, 0, g); c.ex(c.shape([[-2.8, 0], [2.8, 0], [0, 1]]), 2.4, s, 0, 9.6, 0, 0, .05, g); c.flag(0, 10.4, -8, ['#c60b1e', '#ffc400', '#c60b1e'], 2);
                const f = c.grp(0, 0, 2); c.cyl(3, 3.2, .7, s, 0, 0, 0, 32, f); c.water(5.6, 5.6, 0, 2, '#4a8fb0', .62); c.puffs(0, 1, 2, 1, 26, '#e6f4ff', 1.2, 2.2, 1); c.trees('round', 16, 9, 22);
            },
            function ibiza(c) {
                c.water(140, 50, 0, -2, '#1f8fb8', -.2); c.box(40, .08, 5, c.mat('#f1dfb6'), 0, 0, 3); c.blob([[11, 0], [9.5, 3], [6, 6], [0, 6.6]], 0, -16, '#a8946e', .1, 48, -.4);
                const wh = '#f7f6f2'; for (let k = 0; k < 20; k++) { const a = -Math.PI * (.1 + (k / 20) * .8), r = 3 + c.rr() * 5, x = Math.cos(a) * r * 1.4, z = -16 - Math.sin(a) * r * -.7 + 3, y = (1 - r / 10) * 5.5; c.house(1.6, 1.3 + c.rr(), 1.6, wh, wh, x, z, a, { y: Math.max(0, y), flat: true, win: false }); }
                c.box(1.6, 4.4, 1.6, c.mat('#efe6d0'), 0, 6, -16); c.cone(1.1, 1.2, c.mat('#c46a44'), 0, 10.4, -16, 4); c.merlons(9, 0, 4, -11, 0, c.stone('#d8c8a6'), 12, .4);
                c.boat(-5, -4, 0, 1.3, '#ffffff', true, { sp: .3 }); c.boat(6, -8, Math.PI, 1.2, '#ffffff', true, { sp: -.25, sc: '#ffe0c0' }); ['#e84a5f', '#3bb8ff', '#ffd23b'].forEach((cc, i) => c.umbrella(-6 + i * 5, 3, cc)); c.trees('palm', 6, 6, 10, [Math.PI * .2, Math.PI * .8]);
            }
        ],
        mexico: [
            function chichen(c) {
                const s = c.stone('#c2b08c', 'concrete', [3, 3]), sd = c.stone('#b29e78', 'concrete', [1, 4]); for (let k = 0; k < 9; k++) { const w = 13 - k * 1.15; c.box(w, .8, w, s, 0, k * .8, -7); c.box(w + .25, .12, w + .25, sd, 0, k * .8 + .7, -7); }
                [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const sg = c.grp(dx * 3.6, 0, -7 + dz * 3.6, ry); const stp = c.Gm(new T.BoxGeometry(2.6, .2, .36)), L = []; for (let k = 0; k < 24; k++) L.push([0, k * .3 + .1, 3.2 - k * .135]); const im = new T.InstancedMesh(stp, sd, L.length), m4 = new T.Matrix4(); L.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); }); im.castShadow = im.receiveShadow = true; sg.add(im); c.bag.add(im); c.box(.4, 7.4, .4, sd, -1.5, 0, 1.7, sg).rotation.x = .53; c.box(.4, 7.4, .4, sd, 1.5, 0, 1.7, sg).rotation.x = .53; });
                const t = c.grp(0, 7.2, -7); c.box(3.6, 2.4, 3.6, s, 0, 0, 0, t); c.wall(3.8, 2.4, .4, [[-1, 0, .8, 1.6], [1, 0, .8, 1.6]], s, 0, 0, 1.75, 0, t); c.box(4, .4, 4, sd, 0, 2.4, 0, t);
                [-1.5, 1.5].forEach((x) => { const h = c.put(c.Gm(new T.ConeGeometry(.5, 1.2, 6)), sd, x, .5, 1.4); h.rotation.x = Math.PI / 2; }); c.trees('round', 30, 10, 26); c.trees('palm', 6, 9, 15);
            },
            function cdmx(c) {
                c.peak(12, -44, 18, 16, '#6f6a6a', '#f5f8fc', .72, 1.2, .5, 0); c.puffs(12, 15, -44, 2, 18, '#e8e8e8', 6, 6, 2);
                const s = c.stone('#e0d8c8', 'marble_white', [1, 4]), gd = c.mat('#e0b23c', { metalness: .75, roughness: .25 }); c.box(4, 2, 4, s, 0, 0, -8); c.box(3, 1.4, 3, s, 0, 2, -8); c.cyl(.6, .7, 10, s, 0, 3.4, -8, 20); c.cyl(.9, .8, .5, s, 0, 13.4, -8, 20);
                const a = c.grp(0, 13.9, -8); c.cap(.2, .7, gd, 0, .55, 0, 0, a); c.put(c.Gm(new T.SphereGeometry(.17, 12, 8)), gd, 0, 1.25, 0, a); [-1, 1].forEach((sd2) => { const w = c.ex(c.shape([[0, 0], [.9, .5], [1.3, 1.4], [.4, .7]]), .04, gd, 0, .6, -.15, 0, 0, a); w.scale.x = sd2; }); c.cap(.05, .5, gd, .3, 1.3, 0, -.8, a);
                c.box(6, .05, 30, c.mat('#5a5a5e'), 0, 0, -4); c.skyline(10, -22, 22, -16, -24, 3, 9, ['#d8d0c0', '#c9c0b0', '#e2dbcf']); c.trees('palm', 10, 6, 12, [Math.PI * .2, Math.PI * .8]); c.trees('round', 10, 7, 14, [-Math.PI * .9, -Math.PI * .1]);
            },
            function cancun(c) {
                c.water(140, 50, 0, -22, '#27c1c1', .02); c.water(60, 6, 0, -5, '#5fe0d6', .04); c.box(60, .08, 6, c.mat('#f6ecd6', { roughness: 1 }), 0, 0, 0); const foam = c.box(60, .06, .4, c.mat('#ffffff'), 0, .03, -2.8); c.anim((t) => { foam.position.z = -2.8 + Math.sin(t * .9) * .4; });
                [[-10, 8], [0, 10], [10, 8]].forEach(([x, h]) => { for (let k = 0; k < 6; k++) c.box(8 - k * 1.1, h / 6, 4, c.facade('#f2ece0', false, 5, 1), x, k * h / 6, 6); });
                c.trees('palm', 16, 5, 9, [Math.PI * .1, Math.PI * .9]); ['#ff8a3b', '#3bb8ff', '#ff3b6b', '#ffd23b'].forEach((cc, i) => c.umbrella(-6 + i * 4, 1, cc)); c.boat(-6, -12, 0, 1.4, '#ffffff', true, { sp: .3 });
                const par = c.grp(6, 9, -14); c.put(c.Gm(new T.SphereGeometry(1.2, 16, 8, 0, TAU, 0, Math.PI / 2)), c.mat('#ff4f7a', { side: T.DoubleSide }), 0, 0, 0, par).scale.y = .4; c.anim((t) => { par.position.x = 6 + Math.sin(t * .2) * 6; });
            },
            function oaxaca(c) {
                const s = c.stone('#c9a46c', 'concrete', [2, 3]), g = c.grp(0, 0, -10); c.box(7, 6, 6, s, 0, 0, -2, g); c.wall(6, 7.5, .6, [[0, 0, 1.8, 3.4]], s, 0, 0, 1.2, 0, g); [-3.6, 3.6].forEach((x) => { c.box(2.2, 9, 2.2, s, x, 0, 1, g); c.box(1.8, 1.8, 1.8, s, x, 9, 1, g); c.dome(.9, c.mat('#e8dcc4'), x, 10.8, 1, 1.1, g); }); c.dome(2, c.mat('#e8dcc4'), 0, 6, -3, 1, g);
                const cols = ['#e84a8f', '#ffd23b', '#3bb8ff', '#ff8a3b', '#7ad07a', '#a855f7']; for (let k = 0; k < 8; k++) c.house(2.6, 2.4, 2.4, cols[k % 6], '#c46a44', -12 + k * 3.4 - (k > 3 ? 1 : 0) + (k > 3 ? 3 : 0), -2 + (k % 2) * .4, 0, { flat: true });
                const pc = ['#e84a8f', '#ffd23b', '#3bb8ff', '#7ad07a']; for (let k = 0; k < 14; k++) { const f = c.put(c.Gm(new T.PlaneGeometry(.5, .6)), c.mat(pc[k % 4], { side: T.DoubleSide }), -6 + k * .9, 5.4 - Math.sin(k / 13 * Math.PI) * .7, 0); f.castShadow = false; const ph = k; c.anim((t) => { f.rotation.x = Math.sin(t * 3 + ph) * .35; }); }
                [[-9, 4], [8, 5], [10, 3]].forEach(([x, z]) => c.cactus(x, z, 2.2));
            }
        ],
        peru: [
            function machuPicchu(c) {
                const gr = (h, k, n) => k.set(h > .9 ? '#7f8a7a' : n > .25 ? '#3f7a3a' : '#4f8a46'); c.blob([[5, 0], [4.6, 4], [3.4, 9], [2, 12.5], [.8, 14], [0, 14.4]], 3, -20, gr, .16, 48, -.3, .4); c.blob([[7, 0], [6, 3], [3.5, 6], [0, 6.6]], -12, -24, gr, .18, 40, -.3);
                const tg = c.mat('#5f9a4a'), sto = c.stone('#a49c8e', 'concrete', [1, 1]); for (let k = 0; k < 6; k++) { c.box(16 - k * 1.2, .6, 1.4, sto, -2, k * .6, 2 - k * 1.3); c.box(16 - k * 1.2, .08, 1.3, tg, -2, k * .6 + .6, 2 - k * 1.3); }
                for (let k = 0; k < 14; k++) { const x = -8 + (k % 7) * 2.2, z = -7 - ((k / 7) | 0) * 2.4, y = 3.6; c.wall(1.8, 1.3, 1.5, [[0, 0, .5, .9]], sto, x, y, z); if (k % 3 === 0) { const r = c.put(c.Gm(new T.ConeGeometry(1.25, 1, 4)), c.mat('#9a7a4a', { roughness: 1 }), x, y + 1.8, z); r.rotation.y = Math.PI / 4; } }
                c.llama(4, 3, -.5); c.llama(5.5, 4, .3); c.bird(0, 14, -14, 8, .25);
            },
            function cusco(c) {
                const s = c.stone('#a8987a', 'concrete', [2, 3]), g = c.grp(0, 0, -11); c.box(12, 7, 7, s, 0, 0, -2, g); c.wall(5, 8, .6, [[0, 0, 1.8, 3.6]], s, 0, 0, 1.6, 0, g); [-4.6, 4.6].forEach((x) => { c.box(2.6, 11, 2.6, s, x, 0, 1.2, g); c.wall(2.2, 2.2, 2.7, [[0, .2, 1, 1.6]], s, x, 8.4, 1.2, 0, g); c.dome(1.1, s, x, 11, 1.2, 1.3, g); });
                const ink = c.stone('#8a8478', 'concrete', [2, 1]); c.box(12, 1.6, 1, ink, -2, 0, -1); for (let k = 0; k < 8; k++) c.house(3, 2.8, 3, '#efe6d6', '#b8553e', -16 + k * 4.2 - (k > 3 ? -4 : 0), -18 - (k % 2) * 3, 0, { rh: 1 });
                c.cyl(1.4, 1.6, .7, s, 0, 0, 0, 20); c.cyl(.3, .3, 1.6, s, 0, .7, 0, 10); c.puffs(0, 1.8, 0, .6, 18, '#e6f4ff', 1, 1.4, .6); c.flag(-7, 0, -2, ['#e84a3f', '#f59e0b', '#f2c230', '#22a35e', '#3b82f6', '#a855f7'], 3);
            },
            function lima(c) {
                c.water(140, 50, 0, 4, '#2f7f9a', -.2); c.blob([[14, 0], [13, 3], [12.5, 5], [0, 5.2]], 0, -16, (h, k) => k.set(h > .95 ? '#6f8f4e' : '#a49278'), .06, 56, -.6, 2);
                c.skyline(12, -14, 14, -18, -24, 4, 11, ['#e2dbcf', '#c9c0b0', '#d8e2e6'].map((x) => x), false); c.root.children.slice(-12).forEach((m) => { m.position.y += 4.6; });
                const lh = c.grp(-6, 4.6, -6); for (let k = 0; k < 6; k++) c.cyl(.65 - k * .04, .65 - k * .04, 1, c.mat(k % 2 ? '#d33b2c' : '#ffffff'), 0, k, 0, 16, lh); const bm = c.put(c.Gm(new T.ConeGeometry(.6, 8, 16, 1, true).translate(0, 4, 0).rotateZ(Math.PI / 2)), c.M('#fff3c8', { transparent: true, opacity: .25, emissive: '#fff3c8', emissiveIntensity: .8, depthWrite: false, side: T.DoubleSide }), 0, 6.3, 0, lh); bm.castShadow = false; c.anim((t) => { bm.rotation.y = t * .8; });
                const pg = c.grp(4, 9, -4); c.put(c.Gm(new T.SphereGeometry(1.4, 16, 8, 0, TAU, 0, Math.PI / 3)), c.mat('#ffd23b', { side: T.DoubleSide }), 0, 0, 0, pg).scale.set(1.4, .5, .5); c.anim((t) => { pg.position.set(4 + Math.sin(t * .2) * 8, 9 + Math.sin(t * .5), -4); pg.rotation.z = Math.sin(t * .4) * .2; });
            },
            function titicaca(c) {
                c.water(140, 50, 0, -10, '#1e5f9a', .02); c.peak(-12, -40, 16, 14, '#7f8a9a', '#f5f8fc', .6, 1.3, 1.1, 0); c.peak(12, -44, 18, 16, '#77849a', '#f8fbff', .55, 1.3, 1.1, 0);
                const rd = c.mat('#d9c07a', { roughness: 1 }); [[-3, -5, 4], [5, -8, 3.2]].forEach(([x, z, r]) => { c.cyl(r, r + .2, .3, rd, x, 0, z, 28); for (let k = 0; k < 3; k++) { const hx = x + Math.cos(k * 2.1) * r * .5, hz = z + Math.sin(k * 2.1) * r * .5; const hu = c.put(c.Gm(new T.CylinderGeometry(.7, .7, 1.6, 16, 1, false, 0, Math.PI)), rd, hx, 1.1, hz); hu.rotation.z = Math.PI / 2; hu.scale.y = 1; } });
                [[-8, -2, .4], [2, -1, -.3]].forEach(([x, z, sp]) => { const g = c.grp(x, .2, z); const hb = c.cap(.4, 2.6, rd, 0, 0, 0, Math.PI / 2, g); hb.scale.set(1, 1, .6); c.cap(.18, .5, rd, 1.7, .45, 0, -.6, g); c.cap(.18, .5, rd, -1.7, .45, 0, .6, g); const ph = c.rr() * 6; c.anim((t) => { g.position.y = .2 + Math.sin(t * 1.3 + ph) * .05; g.position.x = x + Math.sin(t * .1 * sp * 3 + ph) * 3; }); });
            }
        ],
        australia: [
            function sydney(c) {
                c.water(140, 50, 0, -2, '#1f7fb6', -.15); const wh = c.stone('#f7f5ef', 'marble_white', [1, 1], { roughness: .3 }), base = c.stone('#c9a886', 'concrete', [4, 2]); c.box(14, 1.4, 6, base, 0, 0, -6);
                const sh = (x, z, s, ry, tilt) => { const m = c.put(c.Gm(new T.SphereGeometry(4, 24, 16, 0, Math.PI / 2.4, 0, Math.PI / 2)), wh, x, 1.4, z); m.scale.set(s * .55, s * 1.2, s); m.rotation.set(0, ry, tilt); m.material.side = T.DoubleSide; return m; };
                [[-4.2, 1.1], [-2.2, 1], [-.4, .9], [1.3, .8]].forEach(([x, s], i) => { sh(x, -5, s, -.9, -.25); sh(x + .6, -6, s * .85, 2.2, .2); }); [[3.6, .7], [5, .6]].forEach(([x, s]) => { sh(x, -6.5, s, -.9, -.25); sh(x + .4, -7.2, s * .85, 2.2, .2); });
                const steel = c.mat('#5a6470', { metalness: .7, roughness: .35 }); const ar = c.put(c.Gm(new T.TorusGeometry(11, .35, 8, 48, Math.PI)), steel, 14, 0, -22); ar.rotation.y = .5; const ar2 = c.put(c.Gm(new T.TorusGeometry(10, .2, 8, 48, Math.PI)), steel, 14, 0, -22); ar2.rotation.y = .5; ar2.scale.y = .9; const dk = c.box(26, .4, 1.6, steel, 14, 4, -22); dk.rotation.y = -.5; [-1, 1].forEach((sd) => c.box(1.8, 6, 1.8, c.stone('#c9b48a'), 14 + sd * Math.cos(.5) * 11, 0, -22 - sd * Math.sin(.5) * 11));
                c.boat(-8, -1, 0, 1.5, '#2f7f4a', false, { cabin: '#f2c230', sp: .5 }); c.skyline(8, -24, 0, -28, -34, 4, 10, ['#9fb3c8', '#c7d0d9']);
            },
            function uluru(c) {
                const rk = (h, k, n) => k.set(n > .3 ? '#b8532f' : h > .85 ? '#c9643a' : '#a94a2a'); c.blob([[13, 0], [12.6, 2], [11.5, 4.5], [9.5, 6], [6, 6.8], [0, 7]], 0, -22, rk, .07, 80, -.4, 2.2).scale.z = .45;
                const sp = c.mat('#b9b05a', { roughness: 1 }), L = []; for (let k = 0; k < 70; k++) L.push([(c.rr() - .5) * 40, 0, -2 - c.rr() * 14, c.rr() * 6, .5 + c.rr() * .6, .4 + c.rr() * .3]); c.inst(c.Gm(new T.SphereGeometry(.6, 8, 6).translate(0, .3, 0)), sp, L);
                c.trees('acacia', 8, 7, 18); const kg = c.grp(4, 0, 2); const br = c.mat('#b07a4a'); c.cap(.3, .4, br, 0, .9, 0, -.5, kg); c.cap(.12, .2, br, .3, 1.45, 0, 1.2, kg); c.cap(.08, .9, br, -.5, .4, 0, 1.1, kg); c.cap(.09, .5, br, .1, .3, 0, .6, kg); c.anim((t) => { const p = (t * .8) % 1; kg.position.y = Math.sin(p * Math.PI) * .7; kg.position.x = 4 + ((t * 1.2) % 20) - 10; });
            },
            function reef(c) {
                const cols = ['#ff7a6b', '#ffb347', '#e86bb3', '#f5e27a', '#7ad0c2', '#a07aff']; for (let k = 0; k < 26; k++) { const x = (c.rr() - .5) * 30, z = -2 - c.rr() * 18; c.blob([[0, 0], [.9, .1], [1.1, .5], [.7, 1], [0, 1.15]], x, z, cols[k % 6], .35, 18, -.55).scale.setScalar(.6 + c.rr() * .9); }
                c.water(140, 60, 0, -14, '#25b5c8', .3); const wm = c.root.children[c.root.children.length - 1].material; wm.opacity = .62; c.water(160, 60, 0, -60, '#1677a8', .32);
                c.blob([[4, 0], [3.6, .4], [2, .7], [0, .8]], 8, -12, '#f1e3c0', .06, 32, -.1); c.trees('palm', 0, 0, 0); [[7, -12], [9, -11.5], [8.4, -13]].forEach(([x, z]) => { c.cyl(.08, .12, 2.2, c.mat('#8a6a44'), x, .6, z, 6); c.put(c.Gm(new T.SphereGeometry(.9, 10, 6)), c.mat('#4f9a3e'), x, 3, z).scale.y = .4; });
                c.boat(-6, -6, 0, 1.4, '#ffffff', true, { sp: .3 }); const tt = c.grp(2, .2, -5); c.put(c.Gm(new T.SphereGeometry(.5, 12, 8)), c.mat('#4f7a4a'), 0, 0, 0, tt).scale.set(1, .35, .8); c.anim((t) => { tt.position.set(2 + Math.sin(t * .2) * 6, .15, -5 + Math.cos(t * .2) * 3); tt.rotation.y = -t * .2; });
            },
            function melbourne(c) {
                c.water(80, 6, 0, -1, '#5a7f8a'); const s = c.stone('#d9a86a', 'concrete', [4, 2]), cu = c.mat('#5fa58f', { metalness: .35, roughness: .45 }); const g = c.grp(-4, 0, -8); c.box(14, 4, 3, s, 0, 0, 0, g); const f = c.put(c.Gm(new T.PlaneGeometry(13.4, 3)), c.facade('#d9a86a', false, 10, 2), 0, 2, 1.52, g); f.castShadow = false; c.box(3, 6, 3, s, 0, 0, 0, g); c.cyl(1.3, 1.3, 1, s, 0, 6, 0, 20, g); c.dome(1.3, cu, 0, 7, 0, 1.1, g); c.box(1.6, 8, 1.6, s, 6.6, 0, 0, g); c.dome(.8, cu, 6.6, 8, 0, 1.2, g);
                c.tower(2.6, 17, 2.6, '#6c7a86', 8, -16, { top: '#e0b23c', spire: 1.5 }); c.skyline(10, -20, 22, -18, -26, 5, 12, ['#9fb3c8', '#c7d0d9', '#7f95ad']);
                const tr = c.grp(0, 0, 2.5, 0); const tm = c.mat('#2f8a4a'); c.box(5, 1.5, 1.4, tm, 0, .25, 0, tr); c.box(5.1, .25, 1.5, c.mat('#f2c230'), 0, 1.75, 0, tr); c.anim((t) => { tr.position.x = ((t * 1.2) % 44) - 22; });
            }
        ],
        morocco: [
            function koutoubia(c) {
                const s = c.stone('#cf8a52', 'brick', [2, 8]), tl = c.mat('#1f9b7a', { roughness: .4 }), gd = c.mat('#e0b23c', { metalness: .7, roughness: .25 }), g = c.grp(0, 0, -9);
                c.box(3.4, 12, 3.4, s, 0, 0, 0, g); [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2, ff = new T.Group(); ff.rotation.y = a; g.add(ff); [[3, 1.4], [6.2, 1.6], [9, 1.2]].forEach(([y, h]) => c.wall(1.6, h + .3, .1, [[0, 0, 1, h, true]], c.mat('#7a3f22'), 0, y, 1.72, 0, ff)); c.box(3, .3, .08, tl, 0, 11, 1.72, ff); });
                c.merlons(3.4, 0, 12, 1.55, 0, s, 4, .45).position.y += 12 - 12; c.box(1.6, 2.4, 1.6, s, 0, 12, 0, g); c.dome(.8, s, 0, 14.4, 0, 1, g); for (let k = 0; k < 3; k++) c.put(c.Gm(new T.SphereGeometry(.24 - k * .05, 12, 10)), gd, 0, 15.5 + k * .45, -9);
                c.box(14, 3.2, 6, s, -7, 0, -10); c.trees('palm', 20, 7, 20); c.box(26, 2.6, .9, c.stone('#d08a58', 'concrete', [6, 1]), 0, 0, -18);
            },
            function sahara(c) {
                for (let k = 0; k < 7; k++) c.blob([[8 + c.rr() * 4, 0], [6, 1.5], [3, 3.2 + c.rr() * 1.5], [0, 3.6 + c.rr() * 1.5]], -20 + k * 7, -14 - c.rr() * 10, '#e0a466', .05, 40, -.4, .4).scale.z = .6;
                for (let k = 0; k < 4; k++) c.camel(-6 + k * 2.4, -2, 0, .9, .45);
                [[-7, -8], [6, -6]].forEach(([x, z]) => { const t = c.ex(c.shape([[-1.8, 0], [1.8, 0], [1.2, 1.4], [-1.2, 1.4]]), 2.6, c.mat('#3a2a22', { roughness: 1 }), x, 0, z, .3, .05); c.box(.8, .8, .05, c.mat('#c0392b'), x, 0, z + 1.32); }); c.trees('palm', 4, 9, 12, [Math.PI * .3, Math.PI * .6]);
            },
            function chefchaouen(c) {
                c.peak(0, -34, 20, 16, '#8a8a7a', '#c9c2b2', .8, 1.2, .9, 0); const bl = ['#4f8fd8', '#6aa8e8', '#3a78c6', '#8ec0f0', '#5f9ae0'];
                for (let k = 0; k < 24; k++) { const row = (k / 6) | 0, x = -9 + (k % 6) * 3.6 + (row % 2) * 1.2, z = -2 - row * 3.4, y = row * 1.3; c.house(2.8, 2 + c.rr() * 1.2, 2.6, bl[k % 5], '#f4f4f0', x, z, 0, { y, flat: true }); }
                const pc = ['#e84a3f', '#f59e0b', '#22a35e']; for (let k = 0; k < 9; k++) c.cyl(.16, .12, .32, c.mat(pc[k % 3]), -6 + k * 1.4, 0, 1.6, 10); c.minaret(9, -12, 7, .4, c.stone('#e8dcc4'), c.mat('#2f8f6a'), 3.9); c.flag(-10, 3, -6, ['#c1272d'], 2);
            },
            function fes(c) {
                const g = c.grp(0, 0, -9), bl = c.stone('#2f6fb8', 'concrete', [2, 2], { roughness: .35 }); c.wall(12, 8, 2, [[-3.6, 0, 2.2, 4.4, true], [0, 0, 2.6, 5, true], [3.6, 0, 2.2, 4.4, true]], bl, 0, 0, 0, 0, g); c.box(12.4, .5, 2.2, c.mat('#2f8f6a'), 0, 8, 0, g); c.merlons(12, 0, 8.5, 0, 0, c.mat('#2f8f6a'), 14, .4).parent === g;
                [-4.6, 4.6].forEach((x) => c.minaret(x, -14, 9, .4, c.stone('#cf9a62'), c.mat('#2f8f6a'), 0));
                const vc = ['#d93a2f', '#e8b03c', '#2f8fb0', '#6a4a2a', '#f2e6c8', '#8a2f6a']; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -6 + i * 2.4, z = -1 + j * 2.2; c.cyl(1, 1, .45, c.stone('#e8dcc4', 'concrete'), x, 0, z, 18); c.cyl(.82, .82, .05, c.mat(vc[(i + j * 2) % 6], { roughness: .2 }), x, .43, z, 18); }
                c.trees('palm', 6, 12, 18, [-Math.PI, 0]);
            }
        ],
        kenya: [
            function mara(c) {
                c.trees('acacia', 18, 5, 24); c.giraffe(-4, -3, .3, 1.15); c.giraffe(-1.5, -6, -.4, 1.3); c.giraffe(6, -9, 2.6, 1); c.elephant(4, -1, -.6, 1); c.elephant(8, -4, -.9, .8);
                const gr = c.mat('#c8b05a', { roughness: 1 }), L = []; for (let k = 0; k < 120; k++) L.push([(c.rr() - .5) * 44, 0, 4 - c.rr() * 24, c.rr() * 6, .6 + c.rr() * .6, .8 + c.rr() * .8]); c.inst(c.Gm(new T.ConeGeometry(.12, .7, 4).translate(0, .35, 0)), gr, L);
                c.peak(18, -44, 16, 10, '#7a7a8a', '#f5f8fc', .82, 1.2, .5, 0); c.bird(0, 11, -8, 7, .2);
            },
            function nairobi(c) {
                const s = c.stone('#b8a088', 'concrete', [2, 6]); c.cyl(1.6, 1.6, 12, c.facade('#c8a880', false, 6, 8), 2, 0, -16, 20); c.cyl(2.4, 1.8, .5, s, 2, 12, -16, 24); c.cone(.5, 1.2, s, 2, 12.5, -16, 12); c.box(6, 3, 4, s, 2, 0, -12);
                c.skyline(12, -20, 20, -18, -24, 4, 11, ['#9fb3c8', '#c7d0d9', '#b8c4cc']); c.trees('acacia', 12, 5, 14, [Math.PI * .05, Math.PI * .95]); c.giraffe(-5, -2, .5, 1.2); c.giraffe(-2.5, -4, .2, 1.05);
                const gr = c.mat('#c8b05a', { roughness: 1 }), L = []; for (let k = 0; k < 80; k++) L.push([(c.rr() - .5) * 30, 0, 4 - c.rr() * 12, c.rr() * 6, .7, 1]); c.inst(c.Gm(new T.ConeGeometry(.12, .7, 4).translate(0, .35, 0)), gr, L);
            },
            function mtKenya(c) {
                c.peak(0, -26, 9, 18, '#5f6474', '#f5f8fc', .66, 1.9, 2.2, 0); c.peak(-7, -24, 6, 12, '#666b7a', '#f5f8fc', .7, 1.8, 2, 0); c.peak(8, -28, 7, 13, '#5c6272', '#f5f8fc', .68, 1.8, 2, 0);
                c.water(14, 6, -2, -8, '#2f6f8a', .08); const gm = c.mat('#4f6a3a', { roughness: .9 }), gs = c.mat('#7a6a4a'); [[-7, -2], [-4, 1], [5, -3], [7, 0], [3, 2]].forEach(([x, z]) => { const h = 2 + c.rr() * 2; c.cyl(.25, .3, h, gs, x, 0, z, 8); const r = c.put(c.Gm(new T.SphereGeometry(.8, 12, 8)), gm, x, h + .3, z); r.scale.y = .6; c.cap(.15, .9, gm, x, h + 1, z, 0); }); c.trees('pine', 8, 12, 20, [-Math.PI, 0]);
            },
            function mombasa(c) {
                c.water(140, 40, 0, 6, '#1f8fa6', -.15); const s = c.stone('#d8a46a', 'concrete', [6, 2]), sh = c.shape([[-6, -2], [-3, -5], [3, -5], [6, -2], [5, 3], [0, 5], [-5, 3]]); sh.holes.push(new T.Path([new T.Vector2(-4, -1.5), new T.Vector2(4, -1.5), new T.Vector2(3.5, 2), new T.Vector2(0, 3.5), new T.Vector2(-3.5, 2)].reverse()));
                const fw = c.ex(sh, 4, s, 0, 0, -9, 0, .08); fw.rotation.x = -Math.PI / 2; c.box(3, 2, 2, c.stone('#e6dcc8'), 0, 0, -9); c.flag(4, 4, -11, ['#000000', '#bb0000', '#006600'], 2.4);
                c.boat(-5, 3, 0, 1.5, '#8a5a34', true, { lateen: 1, sc: '#f4ead2', sp: .35 }); c.trees('palm', 12, 8, 16); c.box(40, .06, 3, c.mat('#f1e3c0'), 0, 0, 1);
            }
        ],
        canada: [
            function banff(c) {
                c.peak(-12, -30, 12, 18, '#6f7c90', '#f5f8fc', .58, 1.5, 1.8, 0); c.peak(2, -36, 14, 22, '#66748a', '#f5f8fc', .55, 1.6, 2, 0); c.peak(16, -30, 11, 17, '#738096', '#f5f8fc', .6, 1.5, 1.8, 0);
                c.water(60, 18, 0, -10, '#3fc1c9', .06); const cn = c.grp(-2, .12, -6); const cm = c.mat('#d33b2c', { roughness: .4 }); const h = c.cap(.3, 2.8, cm, 0, 0, 0, Math.PI / 2, cn); h.scale.set(1, 1, .55); c.anim((t) => { cn.position.x = -2 + Math.sin(t * .15) * 6; cn.rotation.y = Math.cos(t * .15) > 0 ? 0 : Math.PI; cn.position.y = .12 + Math.sin(t * 1.2) * .03; });
                c.house(4, 3, 3, '#7a5a3c', '#2f4a3a', 8, -2, -.4, { rh: 1.6 }); c.trees('pine', 46, 5, 24);
            },
            function niagara(c) {
                const rk = c.stone('#6b6a5e', 'concrete', [6, 1]), s2 = new T.Shape(); s2.absarc(0, 0, 10, Math.PI * .08, Math.PI * .92, false); s2.absarc(0, 0, 7, Math.PI * .92, Math.PI * .08, true); const cl = c.ex(s2, 5, rk, 0, 0, -8, 0, .2); cl.rotation.x = Math.PI / 2; cl.position.y = 5;
                c.fall(7.1, 4.9, Math.PI * .84, 0, .2, -8); c.water(50, 18, 0, -2, '#3f7f86', .15); c.puffs(0, .5, -6, 12, 60, '#ffffff', 3.5, 4, 5);
                c.boat(-2, -2, 0, 1.4, '#3b6fb8', false, { cabin: '#2b4a8a', roof: '#3b6fb8', sp: .25 }); c.cyl(.3, .4, 13, c.stone('#d8d8d8'), 12, 0, -14, 10); c.cyl(1.6, 1.2, 1.2, c.mat('#e0b23c', { metalness: .5 }), 12, 13, -14, 20); c.trees('pine', 20, 10, 22, [-Math.PI, 0]);
            },
            function toronto(c) {
                const cm = c.stone('#d8d4cc', 'concrete', [1, 8]), x = 0, z = -12; c.lathe([[1.4, 0], [1.2, 1], [.55, 9.5], [.4, 13.5], [0, 13.5]], cm, x, 0, z, 3); c.lathe([[0, 0], [1.4, .2], [1.6, .9], [1.2, 1.6], [0, 1.7]], c.mat('#c9c4bc', { metalness: .3 }), x, 9.6, z, 24); c.cyl(.5, .5, .6, cm, x, 12.3, z, 12); c.cyl(.06, .2, 4.4, c.mat('#d33b2c'), x, 13.5, z, 8);
                const bl = c.put(c.Gm(new T.SphereGeometry(.15, 8, 6)), c.mat('#ff3b30', { emissive: '#ff3b30', emissiveIntensity: 2 }), x, 18, z); c.anim((t) => { bl.visible = Math.sin(t * 2.5) > 0; });
                c.dome(3.6, c.mat('#c9d0d6', { metalness: .4 }), 7, 0, -10, .55); c.skyline(12, -20, 20, -16, -24, 4, 11, ['#9fb3c8', '#c7d0d9', '#7f95ad', '#b6c1cc']); c.water(140, 14, 0, 2, '#3f6f8a', .02); c.boat(-6, 2, 0, 1.3, '#ffffff', true, { sp: .4 });
            },
            function vancouver(c) {
                c.peak(-12, -40, 18, 15, '#5f6f84', '#f5f8fc', .6, 1.3, 1.2, 0); c.peak(10, -44, 20, 17, '#66748a', '#f5f8fc', .58, 1.3, 1.2, 0); c.water(140, 24, 0, -2, '#2f6f8a', .02);
                for (let k = 0; k < 11; k++) c.tower(1.6 + c.rr(), 5 + c.rr() * 8, 1.6, ['#7fa6c0', '#9ac0d4', '#6f95b0'][k % 3], -14 + k * 2.6, -16 - c.rr() * 3, {});
                const pl = c.grp(0, 8, -6); const wm = c.mat('#f4f4f0'), rm = c.mat('#d33b2c'); c.cap(.3, 2, wm, 0, 0, 0, Math.PI / 2, pl); c.box(.3, .08, 4.4, rm, .2, .3, 0, pl); c.box(.3, .5, .08, rm, -1.2, .35, 0, pl); [-1, 1].forEach((sd) => c.cap(.12, .8, wm, .1, -.8, sd * .7, Math.PI / 2, pl)); c.anim((t) => { const u = (t * .06) % 1; pl.position.set(-20 + u * 40, 8 - Math.max(0, u - .6) * 18, -6); pl.rotation.z = u > .6 ? .08 : 0; });
                const gn = c.mat('#3f7f5a', { metalness: .4 }); [-6, 6].forEach((x) => c.box(.5, 7, .5, gn, x + 14, 0, -26)); c.box(24, .3, 1, gn, 14, 3, -26); c.trees('pine', 16, 8, 20, [Math.PI * .1, Math.PI * .9]);
            }
        ],
        norway: [
            function fjords(c) {
                const ck = (h, k, n) => k.set(h > .9 ? '#e8eef6' : n > .25 ? '#3d4a58' : '#4a5a68'); c.blob([[9, 0], [8.4, 6], [7, 12], [5, 15], [0, 15.5]], -13, -18, ck, .14, 48, -.6, .5).scale.z = 2; c.blob([[9, 0], [8.4, 6], [7, 12], [5, 15], [0, 15.5]], 13, -18, ck, .14, 48, -.6, .5).scale.z = 2;
                c.water(40, 80, 0, -24, '#1d3f5c', .04); c.fall(.1, 1, 1, 0, 0, 0).visible = false; for (let k = 0; k < 3; k++) { const f = c.put(c.Gm(new T.PlaneGeometry(.5, 10)), c.M('#e6f2ff', { transparent: true, opacity: .55, emissive: '#cfe0ff', emissiveIntensity: .4 }), -5.6 + k * .5, 5, -16 + k); f.rotation.y = .9; f.castShadow = false; }
                const sh = c.grp(0, .1, -14, 0); c.ex(c.shape([[-3, .8], [-2.6, 0], [2.4, 0], [3.4, 1], [2.8, .9]]), 1.4, c.mat('#1f2a3a'), 0, 0, 0, 0, .1, sh); c.box(3, .9, 1, c.facade('#f2f2ee', true, 4, 1), -.4, .9, 0, sh); c.box(.5, .7, .5, c.mat('#c0392b'), .6, 1.8, 0, sh); c.anim((t) => { sh.position.z = -30 + ((t * .8) % 30); });
                for (let k = 0; k < 4; k++) c.house(1.8, 1.6, 1.6, '#b3312a', '#2b2b2b', -6 + k * 2.4, 1, 0, { lit: true }); c.trees('pine', 10, 6, 12, [Math.PI * .1, Math.PI * .9]);
            },
            function aurora(c) {
                const sn = c.mat('#e8f0f8', { roughness: .8 }); c.box(60, .1, 40, sn, 0, 0, -10); c.water(16, 8, 4, -6, '#9fc0d8', .12); c.house(4, 2.6, 3.2, '#7a4a2a', '#e8f0f8', -4, -5, .3, { lit: true, wc: '#3a2414' }); c.cyl(.25, .25, 1.6, c.stone('#6a6a6a'), -5, 3.4, -5, 8); c.puffs(-5, 5, -5, .4, 14, '#c8d0dc', 1.6, 4, .4);
                const pl = c.put(c.Gm(new T.SphereGeometry(.6, 12, 8)), c.mat('#ffcf86', { emissive: '#ffb050', emissiveIntensity: 2 }), -1.8, .4, -2.8); pl.scale.y = .5; c.trees('pine', 34, 6, 24); c.peak(0, -40, 20, 10, '#3d4f66', '#dfe8f2', .5, 1.2, .8, 0);
            },
            function bergen(c) {
                c.water(140, 30, 0, 6, '#1d3f5c', -.1); c.peak(0, -40, 22, 13, '#2f4a3c', '#dfe8f2', .9, 1.1, .7, 0); const cols = ['#b3312a', '#e0b13c', '#f2eee6', '#c86a2a', '#b3312a', '#e8dcc0', '#8a2a24', '#e0b13c'];
                cols.forEach((cl, k) => c.house(2.4, 3.6 + (k % 3) * .5, 4, cl, '#3a2a24', -9.6 + k * 2.6, -6, 0, { lit: true, rh: 1.6, wc: cl }));
                const sh = c.boat(0, 0, 0, 2, '#2b2b2b', true, { sc: '#f4ead2', sp: .3 }); c.trees('pine', 18, 12, 24, [-Math.PI, 0]); for (let k = 0; k < 6; k++) c.lantern(-9 + k * 3.6, 2.4, -3.6, '#ffcf86');
            },
            function lofoten(c) {
                c.water(140, 60, 0, -14, '#1d3f5c', .04); c.peak(-8, -24, 8, 16, '#3a4656', '#e8eef6', .6, 2, 2, 0); c.peak(6, -30, 10, 19, '#364252', '#e8eef6', .58, 2, 2.2, 0); c.peak(18, -22, 7, 13, '#3e4a5a', '#e8eef6', .62, 1.9, 2, 0);
                const st2 = c.mat('#4a3a2a'); for (let k = 0; k < 5; k++) { const x = -8 + k * 3.4, z = -4 - (k % 2); for (let i = 0; i < 4; i++) c.cyl(.1, .1, 1.2, st2, x - .8 + (i % 2) * 1.6, -.6, z - .6 + ((i / 2) | 0) * 1.2, 6); c.house(2.4, 1.8, 2, '#b3312a', '#2b2b2b', x, z, 0, { y: .6, lit: true, wc: '#b3312a' }); }
                for (let k = 0; k < 3; k++) { const x = 8 + k * 2.2; c.box(.12, 1.8, .12, st2, x - .8, 0, 0); c.box(.12, 1.8, .12, st2, x + .8, 0, 0); c.box(1.8, .1, .1, st2, x, 1.7, 0); for (let i = 0; i < 6; i++) c.cap(.05, .4, c.mat('#c9b48a'), x - .7 + i * .28, 1.4, 0, 0); }
                c.boat(-2, -9, 0, 1.2, '#e8e2d4', false, { cabin: '#3b6fb8', sp: .35 });
            }
        ]
    };


    /* =====================================================================
       per-frame: camera, globe, travel, diorama, storm (no allocations)
       ===================================================================== */
    function globePlace() {
        const w = st.w, h = st.h, land = w / h > 1.15, th = Math.tan(st.camera.fov * RAD / 2); let cx, cy, rad;
        if (S.mode === 'travel') { cx = w / 2; cy = h * .47; rad = Math.min(w, h) * .95; }
        else if (land) { const panel = Math.min(470, w * .42); cx = (w - panel) / 2; cy = h * .53; rad = Math.min((w - panel) * .4, h * .36); }
        else { const card = S.cardH || h * .5, top = 64, avail = Math.max(160, h - card - top - 8); cx = w / 2; cy = top + avail * .52; rad = Math.min(w * .4, avail * .42); }
        const Dd = h / (2 * rad * th); return { D: Dd, gx: (cx - w / 2) / (h / 2) * Dd * th, gy: -(cy - h / 2) / (h / 2) * Dd * th };
    }
    function dioCam() {
        const a = st.w / st.h, land = a > 1.15, dz = clamp(12 / (2 * Math.tan(st.camera.fov * RAD / 2) * a), 27, 44), visH = 2 * dz * Math.tan(st.camera.fov * RAD / 2);
        return { x: land ? -1.5 : 0, y: 3 + dz * (land ? .16 : .1), z: dz - 3, tx: land ? -1.5 : 0, ty: 4.2 - (land ? 0 : visH * .06), tz: -4 };
    }
    function frame(dt, now) {
        if (!R) return; const t = now / 1000;
        if (R.world === 'globe') globeFrame(dt, t); else dioFrame(dt, t);
        if (S.mode === 'play') playTick(dt);
    }
    function globeFrame(dt, t) {
        const V = R.V, P = globePlace(), F = S.flight;
        if (F) {
            F.t = Math.min(1, F.t + dt / F.dur); const e = F.t < .5 ? 4 * F.t * F.t * F.t : 1 - Math.pow(-2 * F.t + 2, 3) / 2;
            slerpV(F.a, F.b, e, R.v4).normalize(); const ll = v2ll(R.v4); V.tlat = clamp(ll[0] + 5, -55, 62); V.tlon = V.lon + lonD(V.lon, ll[1]); F.alt = Math.sin(Math.PI * e);
            if (F.t >= 1) { S.flight = null; F.done && F.done(); }
        }
        const k = 1 - Math.exp(-dt * (F ? 6 : 3.2));
        if (!S.drag) { V.lat += (V.tlat - V.lat) * k; V.lon += lonD(V.lon, V.tlon) * k; }
        R.spin.rotation.set(V.lat * RAD, -(90 + V.lon) * RAD, 0);
        const C = R.cam; C.D.to(P.D * (F ? 1 + .3 * F.alt : 1)); C.x.to(P.gx); C.y.to(P.gy); C.D.step(dt); C.x.step(dt); C.y.step(dt);
        st.camera.position.set(0, 0, C.D.x); st.camera.rotation.set(0, 0, 0); R.globe.position.set(C.x.x, C.y.x, 0);
        R.clouds.rotation.y += dt * .007; R.cloudSh.rotation.y = R.clouds.rotation.y - .004;
        const ps = 1 + .4 * (.5 + .5 * Math.sin(t * 4)), cur = curTrip();
        for (let i = 0; i < R.pins.length; i++) { const p = R.pins[i]; const s = p.i === cur && p.st === 'now' ? ps : p.i === S.sel ? 1.3 : 1; p.ring.scale.set(s, s, s); p.head.scale.setScalar((p.st === 'lock' ? .7 : 1) * (p.i === S.sel ? 1.25 : 1)); if (p.halo.visible) p.halo.scale.setScalar(p.i === cur ? ps * 1.1 : 1); }
        R.globe.updateMatrixWorld(true);
        /* the balloon stands upright over its port, whichever way the globe turns */
        const vb = F ? R.v4 : R.pins[cur].v, pw = R.v1.copy(vb).applyMatrix4(R.spin.matrixWorld), nr = R.v2.copy(pw).sub(R.globe.position).normalize(), up = R.v3.copy(nr).multiplyScalar(.55).add(R.up).normalize();
        const bs = F ? .07 : .055; R.balG.scale.setScalar(lerp(R.balG.scale.x, bs, 1 - Math.exp(-dt * 3))); scaleLight(R.balG);
        R.balG.position.copy(pw).addScaledVector(nr, .018).addScaledVector(up, .02 + (F ? F.alt * .09 : 0) + Math.sin(t * 1.6) * .004);
        R.balG.quaternion.setFromUnitVectors(R.up, up); R.balG.rotateY(t * .15);
        balloonTick(R.balG, dt, t);
        /* the country label */
        const tag = S.tag; if (tag) {
            const pin = R.pins[S.sel]; R.v1.set(0, .075, 0); pin.g.localToWorld(R.v1); R.v2.copy(R.v1).sub(R.globe.position).normalize(); R.v3.copy(st.camera.position).sub(R.v1).normalize();
            const vis = S.mode === 'map' && !F && R.v2.dot(R.v3) > .25;
            if (vis) { const s = st.toScreen(R.v1); tag.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-100%)`; }
            if (tag._v !== vis) { tag._v = vis; tag.classList.toggle('on', vis); }
        }
    }
    function dioFrame(dt, t) {
        const c = dioCam(), dc = R.dc; dc.z.step(dt); dc.y.step(dt);
        st.camera.position.set(c.x + Math.sin(t * .07) * .9, c.y + Math.sin(t * .11) * .25 + dc.y.x, c.z + dc.z.x + Math.sin(t * .05) * .4);
        R.v1.set(c.tx, c.ty, c.tz); st.camera.lookAt(R.v1);
        if (R.dioClouds) for (let i = 0; i < R.dioClouds.length; i++) { const k = R.dioClouds[i]; k.position.x += dt * k.userData.v; if (k.position.x > 60) k.position.x = -60; }
        const b = R.dioBal; if (b) { const h = b.userData.home; const u = b.userData; u.lift = (u.lift || 0) + ((S.lifting ? 7 : 0) - (u.lift || 0)) * Math.min(1, dt * 1.1); const hx = st.w / st.h > 1.15 ? h.x : -4.3; b.position.set(hx + Math.sin(t * .23) * 1.1, h.y + u.lift + Math.sin(t * .7) * .3, h.z + Math.cos(t * .17) * .8); b.rotation.y += dt * .12; b.rotation.z = Math.sin(t * .5) * .03; balloonTick(b, dt, t); }
        if (R.aurora) R.aurora.material.uniforms.t.value = t;
        if (R.ripT) { R.ripT.offset.x = t * .012; R.ripT.offset.y = t * .02; }
        if (R.lmAnim) for (let i = 0; i < R.lmAnim.length; i++) { try { R.lmAnim[i](t, dt); } catch (e) { R.lmAnim.splice(i--, 1); } }
        R.windU.value.set(t * (1 + S.storm * 1.6), 1 + S.storm * 2.5);
        if (R.dust) { const p = R.dust.geometry.attributes.position, a = p.array, sp = dt * (.6 + S.storm * 7); for (let i = 0; i < a.length; i += 3) { a[i] += sp * (1 + (i % 7) * .1); a[i + 1] += Math.sin(t + i) * dt * .15; if (a[i] > 20) a[i] = -20; } p.needsUpdate = true; }
        /* storm: darker sky, rain and lightning */
        const s = G.storm, tgt = S.mode === 'play' && s && !s.over && !G.busy ? 1 : 0; S.storm += (tgt - S.storm) * Math.min(1, dt * 1.2);
        skyNow(S.storm * .85); R.key.intensity = (LOOK[R.dioFor] && LOOK[R.dioFor].night ? 1.6 : 2.6) * (1 - .5 * S.storm);
        const rv = S.storm > .03; if (R.rain.visible !== rv) R.rain.visible = rv;
        if (rv) {
            R.rain.material.opacity = .4 * S.storm; const p = R.rainP, n = R.rainN, cx = st.camera.position.x, cz = st.camera.position.z - 14;
            for (let i = 0; i < n; i++) { const o = i * 6; let y = p[o + 1] - dt * 26; if (y < 0) { y += 30; p[o] = cx + (Math.random() - .5) * 50; p[o + 2] = cz + (Math.random() - .5) * 36; p[o + 3] = p[o] - .12; p[o + 5] = p[o + 2]; } p[o + 1] = y; p[o + 4] = y - .9; }
            R.rain.geometry.attributes.position.needsUpdate = true;
            if (S.storm > .6 && Math.random() < dt * .3) { S.flash = 1; bolt(); boom(); flashDom(); st.shake(.35); }
        }
        if (S.flash > 0) { S.flash -= dt * 4; const f = Math.max(0, S.flash); R.hemi.intensity = .55 + f * 3; R.boltL.intensity = f * 900; R.bolt.visible = f > .35; R.bolt.material.opacity = f; } else if (R.boltL.intensity > 0) { R.hemi.intensity = .55; R.boltL.intensity = 0; R.bolt.visible = false; }
    }

    function bolt() {
        const p = R.boltP, x0 = (Math.random() - .5) * 50, z = -30 - Math.random() * 25; let x = x0, y = 34;
        for (let i = 0; i < 24; i++) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; x += (Math.random() - .5) * 3.2; y -= 1.45; }
        R.bolt.geometry.attributes.position.needsUpdate = true; R.boltL.position.set(x0, 26, z + 8);
    }
    /* ---------- globe input: drag to turn, tap a port ---------- */
    function gDown(e) { if (S.mode !== 'map' || S.flight || !e.isPrimary) return; S.drag = { x0: e.clientX, y0: e.clientY, lat: R.V.lat, lon: R.V.lon, moved: 0 }; try { st.canvas.setPointerCapture(e.pointerId); } catch (x) { } }
    function gMove(e) {
        const d = S.drag; if (!d) return; const P = globePlace(), rp = st.h / (2 * P.D * Math.tan(st.camera.fov * RAD / 2)), sc = 57.3 / Math.max(60, rp);
        R.V.lon = d.lon - (e.clientX - d.x0) * sc; R.V.lat = clamp(d.lat + (e.clientY - d.y0) * sc, -60, 72); R.V.tlat = R.V.lat; R.V.tlon = R.V.lon;
        d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x0, e.clientY - d.y0));
    }
    function gUp(e) {
        const d = S.drag; S.drag = null; if (!d || d.moved > 8) return; const b = st.canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let best = -1, bd = 40;
        R.pins.forEach((p, i) => { R.v1.set(0, .055, 0); p.g.localToWorld(R.v1); R.v2.copy(R.v1).sub(R.globe.position).normalize(); R.v3.copy(st.camera.position).sub(R.v1).normalize(); if (R.v2.dot(R.v3) < .1) return; const s = st.toScreen(R.v1), dd = Math.hypot(s.x - px, s.y - py); if (dd < bd) { bd = dd; best = i; } });
        if (best >= 0) { G3.sfx.tap(); selectTrip(best); }
    }
    function viewTo(ll, snap) { const V = R.V; V.tlat = clamp(ll[0] + 4, -55, 62); V.tlon = V.lon + lonD(V.lon, ll[1]); if (snap) { V.lat = V.tlat; V.lon = V.tlon; } }

    /* =====================================================================
       game state, HUD and rules
       ===================================================================== */
    const S = { open: false, mode: 'map', sel: 0, flight: null, pend: null, drag: null, storm: 0, flash: 0, cardH: 0, tag: null, modal: null, fromPop: false };
    const G = { i: 0, L: null, m: null, found: new Set(), rev: new Set(), bon: new Set(), sel: [], drag: false, order: [], pick: false, clue: null, ear: null, busy: false, used: 0, wrong: 0, lastOk: 0, wind: 0, tre: [], treGot: 0, storm: null, wc: [], wR: 20, typed: false };
    let ROOT = null, UI = null, TB = null, VEIL = null; const TM = new Set(), IV = new Set();
    const q = (s) => ROOT && ROOT.querySelector(s), qa = (s) => ROOT ? ROOT.querySelectorAll(s) : [];
    const later = (fn, ms) => { const id = setTimeout(() => { TM.delete(id); if (S.open) fn(); }, ms); TM.add(id); return id; };
    const RM = () => G3.M.reduced;
    const toast = (m, ms) => { if (!ROOT) return; G3.ui.toast(ROOT, m, ms || 1800); const t = ROOT.querySelector('.g3-toast'); if (t) t.innerHTML = emo(E(m)); };

    /* springs baked into keyframes once, so tiles and cards move on the compositor */
    const KF = {};
    function sprKF(key, from, to, pre, f) {
        if (KF[key]) return KF[key]; const s = G3.spring(from, pre); s.x = from; s.v = 0; s.target = to; const out = [];
        for (let i = 0; i < 200; i++) { s.step(1 / 60); out.push(f(s.x)); if (i > 6 && Math.abs(s.x - to) < 1e-3 * Math.max(1, Math.abs(to - from)) && Math.abs(s.v) < .01) break; }
        out.push(f(to)); return (KF[key] = { kf: out.map((tr) => ({ transform: tr })), ms: out.length * 1000 / 60 });
    }
    const anim = (el, a, o) => { if (!el || RM() || !el.animate) return null; try { return el.animate(a.kf, Object.assign({ duration: a.ms, easing: 'linear', fill: 'backwards' }, o || {})); } catch (e) { return null; } };
    const FLIP = () => sprKF('flip', -100, 0, { k: 240, c: 15 }, (x) => `perspective(320px) rotateX(${x.toFixed(2)}deg)`);
    const POP = () => sprKF('pop', .55, 1, { k: 320, c: 13 }, (x) => `scale(${x.toFixed(4)})`);
    const RISE = () => sprKF('rise', 40, 0, { k: 160, c: 17 }, (x) => `translateY(${x.toFixed(2)}px) scale(${(1 - x / 400).toFixed(4)})`);
    const STAMP = () => sprKF('stamp', 2.6, 1, { k: 340, c: 22 }, (x) => `rotate(-12deg) scale(${x.toFixed(4)})`);

    function sparkle(c, cols, n) {
        if (!c || RM()) return; const r = c.getBoundingClientRect(), rb = ROOT.getBoundingClientRect(), cx = r.left + r.width / 2 - rb.left, cy = r.top + r.height / 2 - rb.top; n = R && R.low ? 4 : n || 7;
        for (let i = 0; i < n; i++) {
            const d = D.createElement('i'), a = Math.random() * TAU, dist = 22 + Math.random() * r.width * .7, col = (cols || ['#ffe08a', '#ffffff', '#7ff5df'])[i % 3];
            d.className = 'vy3-spk'; d.style.cssText = `left:${cx}px;top:${cy}px;background:${col};box-shadow:0 0 8px ${col}`; ROOT.appendChild(d);
            d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px),calc(-50% + ${Math.sin(a) * dist}px)) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 200, easing: G3.M.e.smooth }).onfinish = () => d.remove();
        }
    }
    function burst3D(n) { if (!st || RM()) return; const c = st.camera; R.v1.set(0, 0, -7).applyQuaternion(c.quaternion).add(c.position); R.v1.y -= 1.5; G3.fx.confetti(st, R.v1.clone(), { n: n || 130, speed: 4.5, colors: [G.m ? G.m.trip.c : '#ffd166', '#ffd166', '#ffffff', '#7ff5df', '#ff8fab'] }); }
    function flashDom() { if (!VEIL || RM()) return; const f = D.createElement('div'); f.className = 'vy3-flash'; ROOT.appendChild(f); f.animate([{ opacity: 0 }, { opacity: .75, offset: .08 }, { opacity: .1, offset: .3 }, { opacity: .55, offset: .4 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => f.remove(); }
    function banner(t, s) { if (!ROOT) return; const b = D.createElement('div'); b.className = 'vy3-ban'; b.innerHTML = `<b>${emo(t)}</b>${s ? `<span>${s}</span>` : ''}`; ROOT.appendChild(b); later(() => { b.classList.add('out'); later(() => b.remove(), 300); }, 2300); }
    function veil(on) { return new Promise((res) => { if (!VEIL) return res(); VEIL.style.pointerEvents = on ? 'auto' : 'none'; if (RM()) { VEIL.style.opacity = on ? '1' : '0'; return res(); } const a = VEIL.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: on ? 240 : 520, easing: on ? 'ease-in' : G3.M.e.smooth, fill: 'forwards' }); a.onfinish = () => { VEIL.style.opacity = on ? '1' : '0'; a.cancel(); res(); }; }); }
    async function toWorld(wd, trip, fn) {
        const need = R.world !== wd || (wd === 'dio' && (R.dioFor !== trip.id || R.lmFor !== (S.lmI | 0)));
        if (!need) { fn && fn(); return; }
        await veil(1); if (!S.open) return; setWorld(wd, trip);
        if (wd === 'dio') { R.dc.z.set(9).to(0); R.dc.y.set(3.5).to(0); } else { const P = globePlace(); R.cam.D.set(P.D * 1.7).to(P.D); }
        fn && fn(); later(() => veil(0), 60);
    }

    /* ---------- coins and pills ---------- */
    function addCoins(n, quiet) { const w = W(); w.coins = Math.max(0, (w.coins || 0) + n); updPills(); if (!quiet && n > 0) G3.sfx.coin(); }
    function updPills() { if (!TB) return; const w = W(); TB.pills.coins.set(fmt(w.coins)); TB.pills.stamps.set(Math.min(TRIPS.length, Math.floor(Math.min(w.lv, NPRE) / LPT)) + '/' + TRIPS.length); }
    function setBar(mode) { if (!TB) return; TB.bar.classList.toggle('play', mode === 'play'); TB.bar.classList.toggle('travel', mode === 'travel'); }

    /* ---------- MAP (start screen) ---------- */
    function renderMap() {
        S.mode = 'map'; G.busy = false; setBar('map'); const w = W(), t = TRIPS[S.sel], ti = S.sel, s0 = ti * LPT, cur = curTrip(), plus = w.lv >= NPRE, stt = plus || w.lv >= s0 + LPT ? 'done' : w.lv >= s0 ? 'now' : 'lock';
        const today = wvDay(), dDone = w.daily === today, spinOk = w.spin !== today, qn = questsReady();
        const lms = t.lm.map((l, li) => {
            const a = s0 + li * LPL, ls = w.lv >= a + LPL ? 'done' : w.lv >= a ? 'now' : 'lock'; let n = 0; for (let j = 0; j < LPL; j++) n += w.stars[a + j] || 0; const sr = Math.round(n / LPL);
            return `<button class="vy3-lm ${ls}" ${ls === 'lock' ? 'disabled' : `data-act="play" data-a="${ls === 'now' ? w.lv : a}"`}><i>${ls === 'done' ? '✓' : ls === 'now' ? '<svg viewBox="0 0 24 24"><path d="M8.5 5.5v13l10-6.5z" fill="currentColor"/></svg>' : IC.lock}</i><b>${E(l)}</b><small>${ls === 'done' ? '<em>' + '★'.repeat(sr) + '</em><u>' + '★'.repeat(3 - sr) + '</u>' : ls === 'now' ? `${(w.lv - a) + 1} of ${LPL}` : 'Locked'}</small></button>`;
        }).join('');
        const flying = !!S.flight, goTxt = flying ? `Flying to ${E(TRIPS[cur].n)}…` : plus ? `Play Voyage+ · Level ${w.lv + 1}` : `${w.prog && w.prog[w.lv] ? 'Continue' : 'Set sail'} · Level ${w.lv + 1}`;
        const status = plus ? 'World tour complete' : stt === 'done' ? 'Stamped in your passport' : stt === 'now' ? `Now exploring · Level ${w.lv + 1}` : `Locked · finish ${E(TRIPS[cur].n)} first`;
        const act = (a, ic, n, s, cls, badge) => `<button class="vy3-act ${cls || ''}" data-act="${a}"><i>${ic}</i><b>${n}</b><small>${s}</small>${badge ? `<em>${badge}</em>` : ''}</button>`;
        UI.innerHTML = `<div class="vy3-map"><div class="vy3-mcard" style="--tc:${t.c}">
            <div class="vy3-brand">${BAL_SVG}<div><b><span>Word</span><span>Voyage</span></b><span>Around the world in words</span></div></div>
            <div class="vy3-ct"><button class="vy3-ar" data-act="sel" data-a="-1" aria-label="Previous country"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="vy3-cn"><span class="vy3-fl">${flag(t)}</span><div><small class="${stt}">${status}</small><h2>${E(t.n)}</h2></div></div><button class="vy3-ar" data-act="sel" data-a="1" aria-label="Next country"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
            <div class="vy3-lms">${lms}</div>
            <button class="g3-btn pri vy3-go" ${flying ? 'disabled' : ''} data-act="play">${goTxt}</button>
            <div class="vy3-acts">${act('daily', IC.daily, 'Daily', dDone ? 'Done ✓' : '+40 coins', dDone ? 'done' : 'hot')}${act('spin', IC.spin, 'Spin', spinOk ? 'Free' : 'Tomorrow', spinOk ? 'hot' : '')}${act('quests', IC.quests, 'Quests', qn ? qn + ' ready' : 'Goals', qn ? 'hot' : '', qn)}${act('book', IC.book, 'Words', fmt(Object.keys(w.book).length))}${act('shop', IC.shop, 'Shop', 'Boosters')}${act('settings', IC.settings, 'Settings', 'Help')}</div>
            <div class="g3-bar vy3-wp"><i style="--p:${(Math.min(w.lv, NPRE) / NPRE).toFixed(4)}"></i></div><div class="vy3-wpl">${fmt(Math.min(w.lv, NPRE))} / ${NPRE} levels · ${fmt(w.words || 0)} words · ${fmt(w.bonus || 0)} bonus</div>
        </div></div>`;
        S.tag.innerHTML = `<span>${flag(t)}</span><b>${E(t.n)}</b>`; S.tag.style.setProperty('--tc', t.c);
        const card = q('.vy3-mcard'); S.cardH = ROOT.classList.contains('land') ? 0 : card.offsetHeight + 16; highlight(); updPills();
    }
    function selectTrip(i) { S.sel = (i + TRIPS.length) % TRIPS.length; viewTo(TRIPS[S.sel].ll); renderMap(); const cn = q('.vy3-cn'); anim(cn, RISE()); }
    async function toMap() {
        closeModal(); persist(); hush(); G.busy = false; G.L = null; S.sel = curTrip(); S.lifting = false;
        await toWorld('globe', null, () => {
            S.mode = 'map'; routes();
            if (S.pend) {
                const p = S.pend; S.pend = null; S.mode = 'travel'; setBar('travel'); const a = ll2v(TRIPS[p.a].ll[0], TRIPS[p.a].ll[1]), b = ll2v(TRIPS[p.b].ll[0], TRIPS[p.b].ll[1]), om = Math.acos(clamp(a.dot(b), -1, 1));
                viewTo(TRIPS[p.a].ll, true); R.V.lat = R.V.tlat = TRIPS[p.a].ll[0] + 5;
                UI.innerHTML = `<div class="vy3-trav"><small>Flying to</small><b>${flag(TRIPS[p.b])} ${E(TRIPS[p.b].n)}</b><div class="g3-bar"><i id="vy3-tp"></i></div></div>`; S.tag.classList.remove('on');
                G3.sfx.whoosh(); burnerSnd();
                const tp = q('#vy3-tp'), dur = 4 + om * 1.6;
                if (tp) { tp.style.transition = `transform ${dur}s cubic-bezier(.65,0,.35,1)`; requestAnimationFrame(() => requestAnimationFrame(() => { tp.style.setProperty('--p', 1); })); }
                S.flight = { a, b, om, t: 0, dur, alt: 0, done: () => arrive(p.b) };
            } else { viewTo(TRIPS[S.sel].ll); renderMap(); later(dailyReward, 900); }
        });
    }
    function arrive(bi) {
        S.mode = 'map'; S.sel = bi; routes(); renderMap(); G3.sfx.win(); buzz(20);
        R.v1.set(0, .06, 0); R.pins[bi].g.localToWorld(R.v1); G3.fx.sparks(st, R.v1.clone(), '#ffe08a', 40);
        toast(`${flag(TRIPS[bi])} Welcome to ${TRIPS[bi].n}!`, 2600); anim(q('.vy3-mcard'), RISE());
    }

    /* ---------- PLAY ---------- */
    const SV = (d) => `<svg class="vy3-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const IC = {
        hint: SV('<path class="f" d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/><path d="M9.5 18.5h5M10.5 21h3M12 6.5a3 3 0 0 0-3 3"/>'),
        pick: SV('<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3"/>'),
        rocket: SV('<path class="f" d="M12 2.5c3.5 2.3 5 6 4.4 10.5L14 16h-4l-2.4-3C7 8.5 8.5 4.8 12 2.5z"/><circle cx="12" cy="9" r="1.8"/><path d="M8 12.5l-3 3.3 3.4.4M16 12.5l3 3.3-3.4.4M10.5 18.5L12 21.5l1.5-3"/>'),
        clue: SV('<path class="f" d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6.5V20M5.5 9c1.5-.3 3-.2 4 .3M5.5 12.5c1.5-.3 3-.2 4 .3"/>'),
        ear: SV('<path class="f" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11"/>'),
        bottle: SV('<path class="f" d="M10 2.5h4v4.2c2 1 3 2.8 3 5V20a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20v-8.3c0-2.2 1-4 3-5z"/><path d="M10 4.6h4M7.4 13.5h9.2M9.5 16.5h3"/>'),
        daily: SV('<rect class="f" x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 14.8l2 2 4-4"/>'),
        spin: SV('<circle class="f" cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/>'),
        quests: SV('<path class="f" d="M7 3.5h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5c0 3 1.2 4.5 3 4.8M17 5.5h2.5c0 3-1.2 4.5-3 4.8M12 13.5v3.5M8.5 20.5h7l-1-3.5h-5z"/>'),
        book: SV('<path class="f" d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6M9 11h4"/>'),
        shop: SV('<path class="f" d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'),
        settings: SV('<path class="f" d="M12 2.5l2 2.3 3-.5.7 3 2.7 1.5-1.2 2.8 1.2 2.8-2.7 1.5-.7 3-3-.5-2 2.3-2-2.3-3 .5-.7-3L3.6 15l1.2-2.8L3.6 9.3l2.7-1.5.7-3 3 .5z"/><circle cx="12" cy="12" r="3"/>'),
        lock: SV('<rect class="f" x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>'),
        fire: SV('<path class="f" d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-3 1.5-4.5 2.5-6 .5 2 1.5 3 2.5 3.5-.5-3 0-6 .5-8.5z"/><path d="M12 20.5a2.6 2.6 0 0 1-2.6-2.6c0-1.7 1.6-2.6 2.6-4.4 1 1.8 2.6 2.7 2.6 4.4a2.6 2.6 0 0 1-2.6 2.6z"/>'),
        swipe: SV('<circle class="f" cx="6" cy="8" r="3"/><circle class="f" cx="18" cy="8" r="3"/><circle class="f" cx="12" cy="17" r="3"/><path d="M6 8l12 0-6 9"/>'),
        coin: SV('<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5v5"/>'),
        wind: SV('<path d="M3 8.5h11a3 3 0 1 0-3-3M3 12.5h16a3 3 0 1 1-3 3M3 16.5h7"/>'),
        storm: SV('<path class="f" d="M7 15.5a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 7.5a4 4 0 0 1 0 8z"/><path d="M12.5 13.5l-2 4h3l-2 4"/>'),
        balloon: SV('<path class="f" d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5c0 4 3.6 6.8 5 8h3c1.4-1.2 5-4 5-8A6.5 6.5 0 0 0 12 2.5z"/><path d="M10.5 17l-.5 2.5h4l-.5-2.5M10 19.5h4v2h-4z"/>'),
        flag: SV('<path d="M5 21V3.5"/><path class="f" d="M5 4h12l-2.5 4L17 12H5z"/>'),
        star: SV('<path class="f" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>'),
        gift: SV('<rect class="f" x="4" y="9" width="16" height="11.5" rx="1.5"/><path d="M3 9h18V6H3zM12 6v14.5M12 6C10.5 3 7 2.5 7 4.8 7 6 9 6 12 6zm0 0c1.5-3 5-3.5 5-1.2C17 6 15 6 12 6z"/>'),
        postcard: SV('<rect class="f" x="3" y="5.5" width="18" height="13" rx="2"/><path d="M12 8v8M5.5 9h4M5.5 12h4M15 8.5h3v3h-3z"/>'),
        words: SV('<rect class="f" x="3" y="6" width="8" height="12" rx="2"/><rect class="f" x="13" y="6" width="8" height="12" rx="2"/><path d="M5.5 15l1.5-6 1.5 6M6 13h2M15.5 9h2a1.5 1.5 0 0 1 0 3h-2zm0 3h2.3a1.5 1.5 0 0 1 0 3h-2.3z"/>'),
        cap: SV('<path class="f" d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4c1.5 1.5 3.5 2 5.5 2s4-.5 5.5-2v-4M21.5 9.5v5"/>'),
        compass: SV('<circle class="f" cx="12" cy="12" r="9"/><path class="f" d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
        chest: SV('<path class="f" d="M3.5 10h17v9.5h-17z"/><path class="f" d="M3.5 10a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4"/><path d="M3.5 13h17M11 12h2v3h-2z"/>'),
        stamp: SV('<rect class="f" x="4" y="4" width="16" height="16" rx="2"/><path d="M4 7.5h-1M4 11h-1M4 14.5h-1M20 7.5h1M20 11h1M20 14.5h1M8 15l2.5-3.5 2 2.5 1.5-2 2 3"/><circle cx="9" cy="8.5" r="1.3"/>')
    };
    const EMOK = { '💡': 'hint', '🎯': 'pick', '🚀': 'rocket', '📖': 'clue', '🔊': 'ear', '🍾': 'bottle', '📅': 'daily', '🎡': 'spin', '🏆': 'quests', '⚙️': 'settings', '⚙': 'settings', '🛍️': 'shop', '🛍': 'shop', '🔒': 'lock', '🔥': 'fire', '🪙': 'coin', '💨': 'wind', '⛈️': 'storm', '⛈': 'storm', '🛂': 'stamp', '🎈': 'balloon', '🏁': 'flag', '🌟': 'star', '🎁': 'gift', '📮': 'postcard', '🔤': 'words', '🎓': 'cap', '🧭': 'compass', '💰': 'chest' };
    const EMORE = new RegExp(Object.keys(EMOK).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    const emo = (h) => String(h).replace(EMORE, (m) => `<i class="vy3-e">${IC[EMOK[m]]}</i>`);
    const BAL_SVG = '<svg class="vy3-logo-b" viewBox="0 0 40 52" aria-hidden="true"><defs><linearGradient id="vy3bl" x1="0" x2="1"><stop offset="0" stop-color="#e2553f"/><stop offset=".5" stop-color="#ffb547"/><stop offset="1" stop-color="#c2412e"/></linearGradient></defs><path d="M20 2C9.5 2 3 9.5 3 18.5 3 27 11 33 15 38h10c4-5 12-11 12-19.5C37 9.5 30.5 2 20 2z" fill="url(#vy3bl)"/><path d="M20 2c-5 6-6 26-5 36M20 2c5 6 6 26 5 36" fill="none" stroke="rgba(255,240,210,.65)" stroke-width="1.4"/><path d="M15.5 38l1 6M24.5 38l-1 6" stroke="#5a3a1c" stroke-width="1.2"/><rect x="15.5" y="44" width="9" height="6.5" rx="1.6" fill="#8a5a2c"/></svg>';

    function boostBtn(k) { const b = BOOST[k], n = W().inv[k] || 0; return `<button class="vy3-tool ${n ? '' : 'empty'}" data-act="use" data-a="${k}" data-b="${k}" aria-label="${b.n}: ${b.d}"><span>${IC[k]}</span><em>${n || '+'}</em><small>${b.n}</small></button>`; }
    function play(i) {
        if (!data()) { toast('Puzzles could not load. Please reopen the game.'); return; }
        const w = W(); if (i == null || i === '') i = w.lv; if (i !== 'daily') { i = +i; if (i > w.lv) i = w.lv; }
        closeModal(); G3.sfx.whoosh();
        G.i = i; G.L = i === 'daily' ? genLevel(+wvDay(), 6, 8) : levelAt(i); const m = G.m = meta(i);
        G.found = new Set(); G.rev = new Set(); G.bon = new Set(); G.clue = null; G.ear = null; G.pick = false; G.sel = []; G.used = 0; G.wrong = 0; G.lastOk = 0; G.wind = 0; G.treGot = 0; G.busy = false; G.typed = false;
        G.tre = treasure(G.L, i); G.storm = m.storm ? { left: 50 + G.L.words.length * 12, beat: false, over: false, tot: 50 + G.L.words.length * 12 } : null;
        w.prog = w.prog || {}; const pc = w.prog[i];
        if (pc && pc.l === G.L.letters) { (pc.f || []).forEach((x) => G.found.add(x)); (pc.r || []).forEach((x) => G.rev.add(x)); (pc.b || []).forEach((x) => G.bon.add(x)); G.used = pc.u || 0; G.wrong = pc.x || 0; G.wind = pc.wd || 0; G.treGot = pc.tg || 0; if (pc.tr) G.tre = pc.tr; if (G.storm && pc.sl != null) { G.storm.left = pc.sl; G.storm.over = pc.so || false; } }
        G.order = shuffle(G.L.letters.split(''));
        S.sel = m.ti; S.mode = 'play'; S.storm = 0; S.lifting = false; G.combo = 0; if (R) R.dc.y.to(0);
        S.lmI = m.lmI || 0; toWorld('dio', m.trip, () => { renderPlay(); persist(); });
        if (G.storm && !G.storm.over && !pc) later(() => banner('⛈️ Storm crossing!', 'Find every word before the storm reaches you: +40 coins'), 700);
        if (!w.tut5) later(howTo, 800);
    }
    function renderPlay() {
        setBar('play'); S.tag.classList.remove('on'); const w = W(), m = G.m, lvTxt = G.i === 'daily' ? 'Daily puzzle' : 'Level ' + (G.i + 1);
        UI.innerHTML = `<div class="vy3-play${G.storm ? ' storm' : ''}" style="--tc:${m.trip.c}">
            <div class="vy3-where"><div class="vy3-wt"><small>${lvTxt} · ${flag(m.trip)} ${E(m.trip.n)}</small><b>${E(G.i === 'daily' ? m.sub : (m.lm || m.title))}${G.i !== 'daily' && m.j != null && G.i < NPRE ? ` <u>${m.j + 1}/${LPL}</u>` : ''}</b></div>
              <div class="vy3-route"><i><s id="vy3-rp"></s></i><span id="vy3-rb">${IC.balloon}</span><em>${G.storm ? IC.storm : IC.flag}</em></div>
              ${G.storm ? `<div class="vy3-storm" id="vy3-storm"><b>${IC.storm} Storm crossing</b><span id="vy3-st"></span><i></i></div>` : ''}</div>
            <div class="vy3-boardw" id="vy3-boardw"><div class="vy3-board" id="vy3-board"><div class="vy3-grid" id="vy3-grid"></div></div></div>
            <div class="vy3-mid"><div class="vy3-clue" id="vy3-clue"></div><div class="vy3-word" id="vy3-word" data-act="tapSubmit" role="status" aria-live="polite"></div></div>
            <div class="vy3-deck">
              <div class="vy3-col">${boostBtn('hint')}${boostBtn('pick')}${boostBtn('rocket')}</div>
              <div class="vy3-wheel" id="vy3-wheel"><div class="vy3-bez"></div>
                <svg class="vy3-ticks" viewBox="0 0 100 100" aria-hidden="true"><circle class="w0" cx="50" cy="50" r="47.6"/><circle class="w1" id="vy3-wind" cx="50" cy="50" r="47.6" transform="rotate(-90 50 50)"/>${Array.from({ length: 48 }, (_, k) => { const a = k / 48 * TAU, r0 = k % 12 === 0 ? 41.2 : k % 4 === 0 ? 42.4 : 43.4; return `<line x1="${(50 + Math.cos(a) * r0).toFixed(2)}" y1="${(50 + Math.sin(a) * r0).toFixed(2)}" x2="${(50 + Math.cos(a) * 44.6).toFixed(2)}" y2="${(50 + Math.sin(a) * 44.6).toFixed(2)}"/>`; }).join('')}<path class="n" d="M50 2.6 L52.8 8.6 L50 7.4 L47.2 8.6Z"/></svg>
                <div class="vy3-face"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 L55 45 L92 50 L55 55 L50 92 L45 55 L8 50 L45 45Z"/><path class="b" d="M50 22 L52.6 47.4 L78 50 L52.6 52.6 L50 78 L47.4 52.6 L22 50 L47.4 47.4Z" transform="rotate(45 50 50)"/></svg></div>
                <svg class="vy3-line" id="vy3-line"><defs><linearGradient id="vy3lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="240" y2="240"><stop offset="0" stop-color="#ff6f61"/><stop offset=".55" stop-color="#ff9e5a"/><stop offset="1" stop-color="#ffd36a"/></linearGradient></defs><polyline class="g" points=""/><polyline class="c" points=""/><polyline class="d" points=""/></svg>
                <button class="vy3-mix" data-act="shuffle" aria-label="Shuffle letters"><svg viewBox="0 0 24 24"><path d="M4 7h3.5c2 0 3 1 4.5 3.5S14.5 17 16.5 17H20M4 17h3.5c1.3 0 2.2-.5 3-1.5M14 8.5c.7-1 1.4-1.5 2.5-1.5H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/></svg></button>
              </div>
              <div class="vy3-col">${boostBtn('clue')}${boostBtn('ear')}<button class="vy3-tool vy3-bot" id="vy3-bot" data-act="bottle" aria-label="Bonus words"><span>${IC.bottle}</span><em id="vy3-botn">${w.jar || 0}/5</em><small>Bonus</small></button></div>
            </div></div>`;
        buildGrid(); buildWheel(); bindWheel(); progress(); drawWind(); stormUi(); clueUi(); updPills();
        const bw = q('#vy3-board'); anim(bw, POP(), { duration: POP().ms * 1.3 }); anim(q('.vy3-deck'), RISE(), { delay: 80 });
        if (bw && !RM()) bw.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    }
    function refreshBoosts() { Object.keys(BOOST).forEach((k) => { const b = q(`[data-b="${k}"]`); if (!b) return; const n = W().inv[k] || 0; b.classList.toggle('empty', !n); b.querySelector('em').textContent = n || '+'; }); }
    function progress() { const p = q('#vy3-rp'), b = q('#vy3-rb'); if (!p || !G.L) return; const f = G.found.size / G.L.words.length; p.style.transform = `scaleX(${f})`; if (b) b.style.transform = `translateX(calc(${(f * 100).toFixed(1)}cqw - ${(f * 22).toFixed(1)}px))`; }
    const cellEl = (k) => q(`.vy3-c[data-k="${k}"]`);
    const solved = () => { const s = new Set(); G.L.words.forEach((o) => { if (G.found.has(o.w)) cellsOf(o).forEach((c) => s.add(c)); }); return s; };
    const unsolved = () => { const sol = solved(); return [...new Set(G.L.words.flatMap(cellsOf))].filter((k) => !sol.has(k) && !G.rev.has(k)); };
    function buildGrid() {
        const g = q('#vy3-grid'), L = G.L, lt = letterAt(L); let h = '';
        Object.keys(lt).forEach((k) => { const [x, y] = k.split(',').map(Number); h += `<div class="vy3-c" data-k="${k}" style="--x:${x};--y:${y}"><i class="vy3-f"><span>${lt[k]}</span></i><em class="vy3-tr"></em></div>`; });
        g.innerHTML = h;
        g.onclick = (e) => { const c = e.target.closest('.vy3-c'); if (!c) return; if (G.pick) return pickCell(c.dataset.k); const ws = L.words.filter((o) => G.found.has(o.w) && cellsOf(o).includes(c.dataset.k)); if (ws.length) define(ws[0].w); };
        layoutGrid(); paint();
        if (!RM()) qa('.vy3-c').forEach((c) => { const x = +c.style.getPropertyValue('--x'), y = +c.style.getPropertyValue('--y'); anim(c, POP(), { delay: 60 + (x + y) * 28 }); });
    }
    function layoutGrid() {
        const b = q('#vy3-boardw'), g = q('#vy3-grid'), bd = q('#vy3-board'); if (!b || !g) return; const L = G.L, land = ROOT.classList.contains('land');
        const bw = b.clientWidth - 28, bh = b.clientHeight - 28, cs = Math.floor(Math.max(20, Math.min(bw / L.cols, bh / L.rows, land ? 96 : 62)));
        ROOT.style.setProperty('--cs', cs + 'px'); g.style.width = cs * L.cols + 'px'; g.style.height = cs * L.rows + 'px'; if (bd) bd.style.borderRadius = Math.round(cs * .42 + 10) + 'px';
    }
    function paint() {
        const sol = solved(); qa('.vy3-c').forEach((c) => { const k = c.dataset.k, on = sol.has(k), r = !on && G.rev.has(k); c.classList.toggle('on', on); c.classList.toggle('rv', r); c.classList.toggle('tre', !on && !r && G.tre.includes(k)); c.classList.toggle('cl', !!(G.clue && !on && G.clue.cells.includes(k))); });
    }
    function buildWheel() {
        const wh = q('#vy3-wheel'); if (!wh) return; wh.querySelectorAll('.vy3-l').forEach((x) => x.remove());
        G.order.forEach((ch, i) => { const d = D.createElement('div'); d.className = 'vy3-l'; d.dataset.i = i; d.innerHTML = `<b>${ch}</b>`; wh.appendChild(d); });
        layoutWheel();
    }
    function layoutWheel() {
        const wh = q('#vy3-wheel'); if (!wh) return; const S2 = wh.clientWidth, n = G.order.length, Rr = S2 * (n > 6 ? .318 : .3), ls = S2 * (n > 6 ? .2 : n > 5 ? .215 : .235); G.wR = ls / 2; G.wc = [];
        wh.querySelectorAll('.vy3-l').forEach((d, i) => { const a = -Math.PI / 2 + i / n * TAU, x = S2 / 2 + Math.cos(a) * Rr, y = S2 / 2 + Math.sin(a) * Rr; G.wc[i] = [x, y]; d.style.cssText = `left:${(x - ls / 2).toFixed(1)}px;top:${(y - ls / 2).toFixed(1)}px;width:${ls.toFixed(1)}px;height:${ls.toFixed(1)}px;font-size:${(ls * .5).toFixed(1)}px`; });
        const ln = q('#vy3-line'); if (ln) { ln.setAttribute('viewBox', `0 0 ${S2} ${S2}`); const lg = q('#vy3lg'); if (lg) { lg.setAttribute('x2', S2); lg.setAttribute('y2', S2); } ln.style.setProperty('--lw', Math.max(6, ls * .16).toFixed(1) + 'px'); } drawSel();
    }
    function hitLetter(e) { const r = q('#vy3-wheel').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (let i = 0; i < G.wc.length; i++) { const c = G.wc[i]; if (Math.hypot(c[0] - x, c[1] - y) < G.wR * 1.15) return i; } return -1; }
    function bindWheel() {
        const wh = q('#vy3-wheel'); if (!wh) return;
        wh.onpointerdown = (e) => {
            if (G.busy || G.pick || S.modal) return; const i = hitLetter(e); if (i < 0) return; e.preventDefault(); G3.sfx.unlock();
            if (W().tap) { if (G.sel[G.sel.length - 1] === i) G.sel.pop(); else if (!G.sel.includes(i)) { G.sel.push(i); note(G.sel.length - 1); buzz(5); } drawSel(); return; }
            try { wh.setPointerCapture(e.pointerId); } catch (x) { } G.drag = true; G.sel = [i]; note(0); buzz(6); drawSel(e);
        };
        wh.onpointermove = (e) => { if (!G.drag) return; const i = hitLetter(e); if (i >= 0) { if (!G.sel.includes(i)) { G.sel.push(i); note(G.sel.length - 1); buzz(5); } else if (G.sel.length > 1 && G.sel[G.sel.length - 2] === i) G.sel.pop(); } drawSel(e); };
        const up = () => { if (!G.drag) return; G.drag = false; const word = G.sel.map((i) => G.order[i]).join(''); G.pickd = G.sel.slice(); G.sel = []; drawSel(); submit(word); };
        wh.onpointerup = up; wh.onpointercancel = up; wh.onlostpointercapture = up;
    }
    let lastSel = '';
    function drawSel(e) {
        const wh = q('#vy3-wheel'); if (!wh) return; const key = G.sel.join(',');
        if (key !== lastSel) { wh.querySelectorAll('.vy3-l').forEach((d, i) => { const on = G.sel.includes(i); if (on !== d.classList.contains('on')) { d.classList.toggle('on', on); if (on) anim(d, POP(), { duration: 260 }); } }); }
        const pts = G.sel.map((i) => G.wc[i].map((v) => v.toFixed(1)).join(',')); if (e && G.drag) { const r = wh.getBoundingClientRect(); pts.push((e.clientX - r.left).toFixed(1) + ',' + (e.clientY - r.top).toFixed(1)); }
        const ps = pts.join(' '); qa('#vy3-line polyline').forEach((pl) => pl.setAttribute('points', ps));
        if (key === lastSel) return; lastSel = key;
        const wd = G.sel.map((i) => G.order[i]).join(''), p = q('#vy3-word'); if (!p) return;
        if (wd) { p.innerHTML = wd.split('').map((c) => `<b>${c}</b>`).join('') + (W().tap || G.typed ? '<i>✓</i>' : ''); p.className = 'vy3-word on' + (W().tap || G.typed ? ' tap' : ''); clearTimeout(p._t); const lb = p.lastElementChild && p.lastElementChild.tagName === 'B' ? p.lastElementChild : p.querySelector('b:last-of-type'); anim(lb, POP(), { duration: 240 }); }
        else if (!/ (ok|bad|dup|bonus)/.test(p.className)) p.className = 'vy3-word';
    }
    function tapSubmit() { if (!G.sel.length || G.drag) return; const word = G.sel.map((i) => G.order[i]).join(''); G.pickd = G.sel.slice(); G.sel = []; G.typed = false; drawSel(); submit(word); }
    function pill(t, cls) { const p = q('#vy3-word'); if (!p) return; p.innerHTML = t.toUpperCase().split('').map((c) => `<b>${c}</b>`).join(''); p.className = 'vy3-word on ' + cls; lastSel = '#'; clearTimeout(p._t); p._t = setTimeout(() => { if (!G.drag && !G.sel.length && p.isConnected) { p.className = 'vy3-word'; lastSel = ''; } }, cls === 'bad' ? 650 : 950); }
    function isBonus(w) { return w.length >= 3 && WVE.fits(w, WVE.counts(G.L.letters.toLowerCase())) && (w.length >= 4 ? dict().has(w) || POOLSET.has(w) : POOLSET.has(w)); }
    function submit(word) {
        if (!G.L || G.busy) return; const w = word.toLowerCase(); if (w.length < 2) { const p = q('#vy3-word'); if (p) p.className = 'vy3-word'; return; }
        const o = G.L.words.find((x) => x.w === w);
        if (o) { if (G.found.has(w)) { pill(word, 'dup'); G3.sfx.tick(); flash(o); toast('Already found'); return; } pill(word, 'ok'); foundWord(o, true); return; }
        if (isBonus(w)) {
            if (G.bon.has(w)) { pill(word, 'dup'); G3.sfx.tick(); toast('You already found this bonus word'); return; }
            G.bon.add(w); pill(word, 'bonus'); G3.sfx.ok(); buzz(10); learn(w); const st2 = W(); st2.bonus = (st2.bonus || 0) + 1; st2.jar = (st2.jar || 0) + 1; wind(12); flyTo(IC.bottle, q('#vy3-word'), q('#vy3-bot'));
            if (st2.jar >= 5) { st2.jar = 0; later(() => { addCoins(25); toast('🍾 Message in a bottle: +25 coins!'); }, 700); }
            const bn = q('#vy3-botn'); if (bn) bn.textContent = st2.jar + '/5'; persist(); return;
        }
        G.wrong++; G.combo = 0; pill(word, 'bad'); G3.sfx.bad(); buzz([20, 40, 20]); wind(-12);
        const wl = qa('.vy3-l'); (G.pickd || []).forEach((i, n) => { const d = wl[i]; if (!d || RM()) return; d.classList.add('bad'); d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 300, delay: n * 20, easing: 'ease-out' }); setTimeout(() => d.classList.remove('bad'), 420); });
    }
    function flash(o) { cellsOf(o).forEach((k, n) => { const c = cellEl(k); if (c && !RM()) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)', filter: 'brightness(1.3)' }, { transform: 'scale(1)' }], { duration: 380, delay: n * 45, easing: G3.M.e.bounce }); }); }
    function flyTo(txt, a, b) { if (!a || !b) return; const r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect(), rb = ROOT.getBoundingClientRect(), f = D.createElement('div'); f.className = 'vy3-fly2'; f.innerHTML = txt; f.style.cssText = `left:${r1.left + r1.width / 2 - 16 - rb.left}px;top:${r1.top - rb.top}px`; ROOT.appendChild(f); const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top - r1.top; f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(1.2)`, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: .3 }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); anim(b, POP(), { duration: 300 }); }; }
    function praise(w) {
        G.combo = (G.combo || 0) + 1; const n = w.length, c = G.combo, t = n >= 6 || c >= 5 ? 'Excellent!' : n >= 5 || c >= 4 ? 'Amazing!' : n >= 4 || c >= 2 ? 'Great!' : 'Good!';
        const bw = q('#vy3-boardw'); if (!bw) return; const old = ROOT.querySelector('.vy3-praise'); if (old) old.remove();
        const r = bw.getBoundingClientRect(), rb = ROOT.getBoundingClientRect(), e = D.createElement('div'); e.className = 'vy3-praise'; e.textContent = t; e.style.left = (r.left + r.width / 2 - rb.left) + 'px'; e.style.top = (r.top + Math.min(40, r.height * .12) - rb.top) + 'px'; ROOT.appendChild(e);
        if (RM()) { later(() => e.remove(), 900); return; }
        e.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.18) rotate(2deg)', opacity: 1, offset: .22 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: .36 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .78 }, { transform: 'translate(-50%,-90%) scale(.9)', opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => e.remove();
        coinFly(q('#vy3-word'), 2);
    }
    function coinFly(from, n) {
        if (!from || !TB || RM()) return; const pe = TB.pills.coins.el, r1 = from.getBoundingClientRect(), r2 = pe.getBoundingClientRect(), rb = ROOT.getBoundingClientRect();
        for (let k = 0; k < Math.min(5, n + 1); k++) {
            const f = D.createElement('div'); f.className = 'vy3-cfly'; f.innerHTML = COIN_SVG; f.style.cssText = `left:${r1.left + r1.width / 2 - 11 - rb.left + (k - 1) * 12}px;top:${r1.top - rb.top}px`; ROOT.appendChild(f);
            const dx = r2.left + 18 - (r1.left + r1.width / 2 + (k - 1) * 12), dy = r2.top + 6 - r1.top;
            f.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { transform: `translate(${dx * .2}px,${-40 - k * 8}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 1 }], { duration: 720, delay: 120 + k * 70, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'backwards' }).onfinish = () => { f.remove(); anim(pe, POP(), { duration: 260 }); };
        }
    }
    function foundWord(o, byYou) {
        G.found.add(o.w); const st2 = W(); st2.words = (st2.words || 0) + 1; G3.sfx.ok(); buzz(15); addCoins(2, true); learn(o.w);
        if (byYou) { praise(o.w); const now = Date.now(), quick = now - G.lastOk < 8000 && G.lastOk; G.lastOk = now; wind(22 + (quick ? 18 : 0)); if (quick) { const p = q('#vy3-word'); if (p) { const r = p.getBoundingClientRect(), rb = ROOT.getBoundingClientRect(); G3.ui.float(ROOT, r.left + r.width / 2 - rb.left, r.top - 6 - rb.top, 'Quick!', '#7ff5df'); } } }
        if (st2.say) later(() => say(o.w), 350);
        if (G.clue && G.clue.w === o.w) { G.clue = null; clueUi(); }
        const src = q('#vy3-word'), letters = src ? src.querySelectorAll('b') : [], cells = cellsOf(o), rb = ROOT.getBoundingClientRect();
        cells.forEach((k, n) => {
            const c = cellEl(k); if (!c) return; const tre = byYou && G.tre.includes(k);
            const done = () => {
                const was = c.classList.contains('on'); c.classList.add('on'); c.classList.remove('rv', 'cl', 'tre'); if (!was) { c.style.setProperty('--tilt', ((Math.random() - .5) * 2.2).toFixed(2) + 'deg'); anim(c.firstChild, FLIP()); } sparkle(c);
                if (tre) { G.tre = G.tre.filter((x) => x !== k); G.treGot++; W().st.treasure = (W().st.treasure || 0) + 1; addCoins(10); const r = c.getBoundingClientRect(); G3.ui.float(ROOT, r.left + r.width / 2 - rb.left, r.top - rb.top, '+10 coins', '#ffd166'); sparkle(c, ['#ffd166', '#f59e0b', '#fff3c4'], 10); }
            };
            if (!byYou || c.classList.contains('on') || RM()) return later(done, n * 60);
            const r = c.getBoundingClientRect(), s0 = letters[n] ? letters[n].getBoundingClientRect() : (src ? src.getBoundingClientRect() : r), f = D.createElement('div');
            f.className = 'vy3-fly'; f.textContent = o.w[n].toUpperCase(); const sz = r.width;
            f.style.cssText = `left:${r.left - rb.left}px;top:${r.top - rb.top}px;width:${sz}px;height:${r.height}px;font-size:${sz * .56}px`; ROOT.appendChild(f);
            const dx = s0.left + s0.width / 2 - (r.left + sz / 2), dy = s0.top + s0.height / 2 - (r.top + r.height / 2), sc = Math.min(1.2, s0.width / sz);
            f.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .2 }, { transform: `translate(${dx * .45}px,${dy * .45 - 40}px) scale(1.15)`, opacity: 1, offset: .45 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: 460, delay: n * 55, easing: 'cubic-bezier(.3,.1,.25,1)', fill: 'both' }).onfinish = () => { f.remove(); done(); };
        });
        progress(); persist();
        if (G.L.words.every((x) => G.found.has(x.w))) { G.busy = true; if (G.storm && !G.storm.over) G.storm.beat = true; later(winBeat, 700 + cells.length * 55); }
    }
    /* tailwind: quick words fill the sail; a full sail opens a free letter */
    function wind(n) { if (G.busy) return; G.wind = clamp(G.wind + n, 0, 100); drawWind(); if (G.wind >= 100) { G.wind = 0; later(gust, 450); later(drawWind, 300); } }
    function drawWind() { const c = q('#vy3-wind'); if (!c) return; const C = TAU * 47.6; c.style.strokeDasharray = `${(G.wind / 100 * C).toFixed(1)} ${C.toFixed(1)}`; const wh = q('#vy3-wheel'); if (wh) wh.classList.toggle('gusty', G.wind >= 70); }
    function gust() {
        if (G.busy || !G.L || S.mode !== 'play') return; const free = unsolved(); if (!free.length) return; const left = G.L.words.filter((o) => !G.found.has(o.w)), firsts = left.map((o) => cellsOf(o)[0]).filter((c) => free.includes(c));
        banner('💨 Tailwind!', 'Your sail is full: a free letter'); G3.sfx.whoosh(); reveal(firsts.length ? pick(firsts) : pick(free));
    }
    function stormUi() {
        const e = q('#vy3-storm'); if (!e || !G.storm) return; const s = G.storm, l = Math.max(0, Math.ceil(s.left)), sp = q('#vy3-st');
        e.classList.toggle('over', s.over); e.classList.toggle('late', !s.over && s.left < 20);
        if (sp) sp.textContent = s.over ? 'The storm passed' : `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`; e.style.setProperty('--p', s.over ? 0 : (s.left / s.tot).toFixed(3));
    }
    let tickAcc = 0;
    function playTick(dt) {
        const s = G.storm; if (!s || s.over || G.busy || S.modal) return; s.left -= dt; tickAcc += dt;
        if (s.left <= 0) { s.left = 0; s.over = true; G3.sfx.lose(); buzz([40, 30, 60]); if (st) st.shake(.3); flashDom(); banner('⛈️ The storm caught up', 'No storm bonus this time — finish the level anyway'); stormUi(); persist(); return; }
        if (tickAcc > .25) { tickAcc = 0; stormUi(); if (s.left < 10 && Math.ceil(s.left) !== Math.ceil(s.left + .25)) G3.sfx.tick(); }
    }
    function persist() { const w = W(); if (S.mode === 'play' && G.L && !G.busy) { w.prog = w.prog || {}; w.prog[G.i] = { l: G.L.letters, f: [...G.found], r: [...G.rev], b: [...G.bon], u: G.used, x: G.wrong, wd: G.wind, tg: G.treGot, tr: G.tre, sl: G.storm ? Math.round(G.storm.left) : null, so: G.storm ? G.storm.over : false, t: Date.now() }; const ks = Object.keys(w.prog).sort((a, b) => w.prog[b].t - w.prog[a].t); ks.slice(4).forEach((k) => delete w.prog[k]); } save(); }

    /* ---------- boosters ---------- */
    function reveal(k) {
        G.rev.add(k); if (G.tre.includes(k)) G.tre = G.tre.filter((x) => x !== k); const c = cellEl(k); if (c) { c.classList.add('rv'); c.classList.remove('tre'); anim(c.firstChild, FLIP()); sparkle(c, ['#7ff5df', '#ffffff', '#a5f3fc']); }
        const sol = solved(); G.L.words.forEach((o) => { if (!G.found.has(o.w) && cellsOf(o).every((x) => G.rev.has(x) || sol.has(x))) foundWord(o, false); }); persist();
    }
    function take(k) { const w = W(); if ((w.inv[k] || 0) < 1) { outOf(k); return false; } w.inv[k]--; G.used++; refreshBoosts(); anim(q(`[data-b="${k}"]`), POP(), { duration: 300 }); G3.sfx.pop(); buzz(12); save(); return true; }
    function use(k) {
        if (G.busy || S.mode !== 'play' || !G.L) return; const left = G.L.words.filter((o) => !G.found.has(o.w)); if (!left.length) return;
        if (k === 'pick') return pickMode();
        if (k === 'hint') { const free = unsolved(); if (!free.length) return; if (!take('hint')) return; const firsts = left.map((o) => cellsOf(o)[0]).filter((c) => free.includes(c)); reveal(firsts.length ? pick(firsts) : pick(free)); return; }
        if (k === 'rocket') { const free = shuffle(unsolved()); if (!free.length) return; if (!take('rocket')) return; rocketFx(); free.slice(0, 5).forEach((c, n) => later(() => { if (G.L && !G.rev.has(c) && !solved().has(c)) reveal(c); }, 380 + n * 160)); return; }
        if (k === 'ear') { const o = left.slice().sort((a, b) => a.w.length - b.w.length)[(Math.random() * Math.min(2, left.length)) | 0]; if (!take('ear')) return; G.ear = o; say(o.w); G.clue = { w: o.w, t: 'listen', cells: cellsOf(o) }; clueUi(); paint(); return; }
        if (k === 'clue') return clue();
    }
    function clueUi() {
        const cl = q('#vy3-clue'); if (!cl) return; const c = G.clue;
        if (!c) { cl.className = 'vy3-clue'; cl.innerHTML = ''; return; }
        cl.className = 'vy3-clue on'; cl.innerHTML = c.t === 'listen' ? `<b>${IC.ear} ${c.w.length} letters</b> Listen and find this word <button data-act="again">↻ Again</button>` : c.t === 'wait' ? `<b>${IC.clue}</b> Looking for a clue…` : `<b>${IC.clue} ${c.w.length} letters</b> ${E(c.t)}`;
    }
    function rocketFx() { const b = q('#vy3-board'); if (!b || RM()) return; const r = b.getBoundingClientRect(), rb = ROOT.getBoundingClientRect(), k = D.createElement('div'); k.className = 'vy3-rk'; k.innerHTML = IC.rocket; k.style.cssText = `left:${r.left - 40 - rb.left}px;top:${r.bottom - rb.top}px`; ROOT.appendChild(k); k.animate([{ transform: 'translate(0,0) rotate(45deg)' }, { transform: `translate(${r.width + 80}px,${-r.height}px) rotate(45deg)` }], { duration: 1000, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => k.remove(); G3.sfx.whoosh(); }
    function pickMode() { const g = q('#vy3-grid'), b = q('[data-b="pick"]'); if (G.pick) { G.pick = false; g && g.classList.remove('pick'); b && b.classList.remove('on'); return; } if ((W().inv.pick || 0) < 1) { outOf('pick'); return; } G.pick = true; g && g.classList.add('pick'); b && b.classList.add('on'); toast('🎯 Tap any empty square to open it'); }
    function pickCell(k) { if (!unsolved().includes(k)) { toast('Choose an empty square'); return; } G.pick = false; const g = q('#vy3-grid'), b = q('[data-b="pick"]'); g && g.classList.remove('pick'); b && b.classList.remove('on'); if (!take('pick')) return; reveal(k); }
    async function clue() {
        const left = G.L.words.filter((o) => !G.found.has(o.w)); if (!left.length) return;
        if (G.clue && G.clue.t !== 'listen' && G.clue.t !== 'wait') { toast('📖 ' + G.clue.t, 3200); return; }
        const o = left.slice().sort((a, b) => cellsOf(a).filter((k) => !G.rev.has(k)).length - cellsOf(b).filter((k) => !G.rev.has(k)).length || a.w.length - b.w.length)[0];
        if ((W().inv.clue || 0) < 1) { outOf('clue'); return; }
        G.clue = { w: o.w, t: 'wait', cells: [] }; clueUi();
        const d = await defineData(o.w, true); if (!S.open || S.mode !== 'play' || !G.L || !G.clue || G.clue.w !== o.w) return;
        const t = d && d.d ? d.d.replace(new RegExp('\\b' + o.w + '\\w*', 'ig'), '___') : ''; if (!t) { G.clue = null; clueUi(); const cl = q('#vy3-clue'), bt = q('.vy3-tool[data-a="clue"]'); if (bt) { bt.classList.add('nodata'); bt.setAttribute('aria-disabled', 'true'); } if (cl) { cl.className = 'vy3-clue on'; cl.innerHTML = `<b>${IC.clue}</b> No meaning for this word offline. Try Listen or Letter.`; later(() => { if (!G.clue && cl.isConnected) cl.className = 'vy3-clue'; }, 3200); } return; }
        if (!take('clue')) { G.clue = null; clueUi(); return; }
        G.clue = { w: o.w, t, cells: cellsOf(o) }; clueUi(); paint();
    }
    function shuffleW() {
        if (G.busy || S.mode !== 'play') return; let n = G.order.slice(); for (let k = 0; k < 6 && n.join('') === G.order.join(''); k++) n = shuffle(G.order); G.order = n; G.sel = []; lastSel = '#';
        const wh = q('#vy3-wheel'); G3.sfx.whoosh(); const ls = wh ? [...wh.querySelectorAll('.vy3-l')] : [];
        if (RM() || !ls.length) return buildWheel();
        ls.forEach((d) => d.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.4) rotate(120deg)', opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }));
        const face = q('.vy3-face'); if (face) face.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 520, easing: G3.M.e.smooth });
        later(() => { buildWheel(); qa('.vy3-l').forEach((d, i) => anim(d, POP(), { delay: i * 30 })); }, 180);
    }
    function outOf(k) {
        const b = BOOST[k], w = W(); G3.sfx.tap();
        modal(`<div class="vy3-out"><div class="vy3-oic">${IC[k]}</div><h2>Out of ${b.n}</h2><p>${E(b.d)}. Buy ${b.pack} more with coins.</p><div class="g3-row col"><button class="g3-btn pri" data-act="buy" data-a="${k}">Buy ×${b.pack} · ${b.price} coins</button><button class="g3-btn ghost" data-act="shop">Open the shop</button></div><p class="sm">You have ${fmt(w.coins)} coins</p></div>`);
    }
    function buy(k) {
        const w = W(), b = BOOST[k]; if (w.coins < b.price) { G3.sfx.bad(); toast(`You need ${b.price - w.coins} more coins`); return; }
        addCoins(-b.price, true); w.inv[k] = (w.inv[k] || 0) + b.pack; G3.sfx.coin(); save(); refreshBoosts(); closeModal(); toast(`${b.ic} ${b.n} ×${b.pack} added`);
    }
    function bottle() { const w = W(); modal(`<h2>🍾 Bonus words</h2><p>Real English words that are not in the crossword go into the bottle. Every 5 bonus words: <b>+25 coins</b>.</p><div class="g3-bar vy3-jar"><i style="--p:${((w.jar || 0) / 5).toFixed(2)}"></i></div><div class="vy3-chips">${[...G.bon].map((b) => `<button data-act="define" data-a="${b}">${b.toUpperCase()}</button>`).join('') || '<span class="mut">None in this level yet. Try other words with these letters!</span>'}</div><p class="sm">All bonus words: <b>${fmt(w.bonus || 0)}</b></p>`); }

    /* ---------- WIN ---------- */
    function postcard(t, li, fresh) { return `<div class="vy3-post ${fresh ? 'fresh' : ''}" style="--tc:${t.c}"><div class="p1"><small>Greetings from</small><b>${E(t.lm[li])}</b><p>${E(t.f[li])}</p></div><div class="p2"><div class="pst"><span>${flag(t)}</span></div><i>${E(t.n)}</i><svg class="pm" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24"/><path d="M2 22c10-5 18 5 28 0s18-5 28 0M2 30c10-5 18 5 28 0s18-5 28 0M2 38c10-5 18 5 28 0s18-5 28 0"/></svg></div></div>`; }
    function stampHtml(t, on, extra) { return `<div class="vy3-stamp ${on ? 'on' : ''}" style="--tc:${t.c}">${extra || ''}<span>${flag(t)}</span><b>${E(t.n)}</b><small>Word Voyage</small></div>`; }
    function winBeat() {
        if (!G.L || S.mode !== 'play') return; G3.sfx.ok(); buzz([15, 30, 15]);
        if (!RM()) qa('.vy3-c').forEach((c) => { const x = +c.style.getPropertyValue('--x'), y = +c.style.getPropertyValue('--y'); c.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.08)', filter: 'brightness(1.25)' }, { transform: 'translateY(0) scale(1)' }], { duration: 520, delay: (x + y * .5) * 55, easing: 'cubic-bezier(.3,1.4,.6,1)' }); });
        later(() => { burst3D(160); const b = q('#vy3-board'); if (b) { sparkle(b, ['#ffd36a', '#fff3c4', '#ff9e5a'], 18); } }, 300);
        S.lifting = true; if (R) R.dc.y.to(2.4);
        later(win, 1450);
    }
    function win() {
        const w = W(), i = G.i, m = G.m; G3.sfx.win(); burst3D(); buzz([20, 40, 30]);
        const stars = Math.max(1, 3 - (G.used ? 1 : 0) - (G.wrong >= 5 ? 1 : 0)); let coins = 10 + (stars === 3 ? 10 : stars === 2 ? 4 : 0); const rows = [];
        let post = null, stamp = false;
        if (i === 'daily') { if (w.daily !== wvDay()) { w.daily = wvDay(); coins += 40; w.st.dailies = (w.st.dailies || 0) + 1; rows.push(['📅 Daily puzzle', 40]); } }
        else {
            const first = i === w.lv; if ((w.stars[i] || 0) < stars) { if (stars === 3 && (w.stars[i] || 0) < 3) w.st.perfect = (w.st.perfect || 0) + 1; w.stars[i] = stars; }
            if (first) {
                w.lv++; w.st.levels = (w.st.levels || 0) + 1;
                if (i < NPRE && (i + 1) % LPL === 0) { coins += 30; rows.push(['📮 New postcard', 30]); post = { t: m.trip, li: m.lmI }; }
                if (i < NPRE && (i + 1) % LPT === 0) { coins += 60; rows.push(['🛂 Passport stamp', 60]); w.st.countries = (w.st.countries || 0) + 1; stamp = true; if (m.ti + 1 < TRIPS.length) S.pend = { a: m.ti, b: m.ti + 1 }; }
            } else coins = Math.round(coins / 3);
        }
        if (G.storm && G.storm.beat) { coins += 40; rows.push(['⛈️ Beat the storm', 40]); w.st.storms = (w.st.storms || 0) + 1; }
        if (G.treGot) rows.push(['💰 Treasure', G.treGot * 10]);
        addCoins(coins); try { if (typeof kgPoints === 'function') kgPoints(coins * 2, 'Word Voyage: ' + m.title); } catch (e) { } if (w.prog) delete w.prog[i]; save(); updPills();
        const praise = stars === 3 ? pick(['Perfect!', 'Flawless!', 'Brilliant!']) : stars === 2 ? pick(['Great job!', 'Well done!']) : 'Level complete', qn = questsReady();
        const nxt = i === 'daily' ? '' : stamp && S.pend ? `Fly to ${flag(TRIPS[S.pend.b])} ${E(TRIPS[S.pend.b].n)}` : 'Next level';
        const c = modal(`<div class="g3-stars">${[0, 1, 2].map(() => '<i></i>').join('')}</div><div class="vy3-rib"><h2>${praise}</h2></div><p class="sub">${E(m.title)} · ${E(m.sub)}${stars < 3 ? `<small>${G.used ? 'Boosters used' : 'Too many wrong words'} · 3 ★ needs no boosters and fewer than 5 mistakes</small>` : ''}</p>
            ${post ? postcard(post.t, post.li, true) : ''}${stamp ? `<div class="vy3-stampw">${stampHtml(m.trip, true, '<i class="ink"></i>')}<p>Passport stamp ${w.st.countries} of ${TRIPS.length}!</p></div>` : ''}
            <div class="vy3-earn"><b><span id="vy3-cnt">+0</span> coins</b>${rows.map((r) => `<span>${r[0]} <em>+${r[1]}</em></span>`).join('')}</div>
            <div class="vy3-lab">Words you found — tap one to learn it</div><div class="vy3-chips">${G.L.words.map((o) => `<button data-act="define" data-a="${o.w}">${o.w.toUpperCase()}</button>`).join('')}</div>
            ${G.bon.size ? `<div class="vy3-lab">Bonus words</div><div class="vy3-chips sm">${[...G.bon].map((b) => `<button data-act="define" data-a="${b}">${b.toUpperCase()}</button>`).join('')}</div>` : ''}
            ${qn ? `<button class="vy3-qr" data-act="quests">🏆 ${qn} quest reward${qn > 1 ? 's' : ''} ready</button>` : ''}
            <div class="g3-row vy3-foot">${nxt ? `<button class="g3-btn pri vy3-breathe" data-act="next">${nxt}</button>` : ''}<div class="vy3-sec"><button class="g3-btn ghost" data-act="replay">Replay</button><button class="g3-btn ghost" data-act="toMap">Map</button></div></div>`, { cls: 'vy3-win', lock: true, noX: true, keep: true });
        c.querySelectorAll('.g3-stars i').forEach((s, k) => { if (k < stars) later(() => { s.classList.add('on'); note(k * 2 + 2); G3.sfx.coin(); buzz(12); sparkle(s, ['#ffd36a', '#fff3c4', '#ffb547'], 9); }, 380 + k * 220); });
        { const cn = c.querySelector('#vy3-cnt'), t0 = performance.now() + 900, dur = 900; const step = (now) => { if (!S.open || !cn.isConnected) return; const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); cn.textContent = '+' + Math.round(coins * e); if (k < 1) requestAnimationFrame(step); else { anim(cn.parentNode, POP(), { duration: 300 }); coinFly(cn, 4); } }; if (RM()) cn.textContent = '+' + coins; else requestAnimationFrame(step); }
        c.querySelectorAll('.vy3-chips button, .vy3-earn > span').forEach((b, k) => anim(b, RISE(), { delay: 600 + k * 45 }));
        const pc = c.querySelector('.vy3-post.fresh'); if (pc) anim(pc, sprKF('card', -90, 0, { k: 150, c: 14 }, (x) => `perspective(900px) rotateY(${x.toFixed(2)}deg)`), { delay: 500 });
        const sp = c.querySelector('.vy3-stampw .vy3-stamp'); if (sp) { sp.style.opacity = '0'; later(() => { sp.style.opacity = ''; anim(sp, STAMP()); G3.sfx.thud(); buzz(30); if (st) st.shake(.12); const ink = sp.querySelector('.ink'); if (ink && !RM()) ink.animate([{ opacity: .9, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 600, easing: 'ease-out' }); }, post ? 1300 : 700); }
    }
    function next() { closeModal(); if (S.pend || G.i === 'daily') return toMap(); play(W().lv); }

    /* ---------- passport, quests, spin, streak, settings ---------- */
    function closeModal() { const s = S.modal; if (!s) return; S.modal = null; s.classList.remove('on'); setTimeout(() => s.remove(), 260); }
    function modal(html, o) {
        o = o || {}; if (S.modal) { const old = S.modal; S.modal = null; old.remove(); }
        const s = D.createElement('div'); s.className = 'g3-sheet vy3-sheet'; const c = D.createElement('div'); c.className = 'g3-card vy3-mod' + (o.cls ? ' ' + o.cls : '');
        c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true');
        c.innerHTML = (o.noX ? '' : `<button class="g3-ib vy3-mx" data-act="closeM" aria-label="Close">${G3.ui.ICON.close}</button>`) + emo(html);
        { const h2 = c.querySelector('h2'); c.setAttribute('aria-label', h2 ? h2.textContent.trim() : 'Dialog'); c.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const f = [...c.querySelectorAll('button:not([disabled]),[href],input,[tabindex]:not([tabindex="-1"])')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } }); }
        s.appendChild(c); s.addEventListener('pointerdown', (e) => { if (e.target === s && !o.lock) { s._dn = true; } }); s.addEventListener('click', (e) => { if (e.target === s && s._dn && !o.lock) closeModal(); s._dn = false; });
        ROOT.appendChild(s); S.modal = s; s._lock = !!o.lock;
        requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.add('on'); const f = c.querySelector('button:not(.vy3-mx):not([disabled])') || c.querySelector('button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 280); }));
        return c;
    }
    function passport() {
        const w = W(), done = Math.floor(Math.min(w.lv, NPRE) / LPT);
        modal(`<h2>🛂 Passport</h2><p>Finish every landmark in a country to get its stamp. Tap a stamp to read your postcards.</p><div class="vy3-pass">${TRIPS.map((t, i) => `<button class="vy3-stamp ${i < done ? 'on' : i === done ? 'now' : ''}" style="--tc:${t.c};--r:${((i * 37) % 13) - 6}deg" data-act="cards" data-a="${i}"><span>${i <= done ? flag(t) : '?'}</span><b>${i <= done ? E(t.n) : 'Locked'}</b><small>${i < done ? 'Stamped' : i === done ? 'Exploring' : (i + 1) + '/20'}</small></button>`).join('')}</div>`, { cls: 'wide' });
    }
    function cards(i) { i = +i; const w = W(), t = TRIPS[i], s0 = i * LPT; modal(`<h2>${flag(t)} ${E(t.n)} postcards</h2>${t.lm.map((l, li) => w.lv >= s0 + (li + 1) * LPL ? postcard(t, li) : `<div class="vy3-post lock"><div class="p1"><small>Locked postcard</small><b>${w.lv >= s0 ? E(l) : '???'}</b><p>Finish this landmark to get the postcard.</p></div><div class="p2"><div class="pst"><span>🔒</span></div></div></div>`).join('')}<div class="g3-row"><button class="g3-btn ghost" data-act="passport">Back to passport</button></div>`, { cls: 'wide' }); }
    function qVal(k) { const w = W(); return k === 'words' ? w.words || 0 : k === 'bonus' ? w.bonus || 0 : k === 'levels' ? w.st.levels || 0 : k === 'learned' ? Object.values(w.book).filter((b) => b.d).length : (w.st[k] || 0); }
    function questsReady() { const w = W(); let n = 0; QUESTS.forEach((qq) => { const tier = w.qc[qq.k] || 0; if (tier < qq.t.length && qVal(qq.k) >= qq.t[tier]) n++; }); return n; }
    function quests() {
        const w = W();
        modal(`<h2>🏆 Quests</h2><p>Reach a goal, then claim your coins. A new goal opens after each claim.</p><div class="vy3-ql">${QUESTS.map((qq) => {
            const tier = w.qc[qq.k] || 0, done = tier >= qq.t.length, goal = qq.t[Math.min(tier, qq.t.length - 1)], v = qVal(qq.k), ok = !done && v >= goal;
            return `<div class="vy3-qi ${ok ? 'ok' : ''} ${done ? 'fin' : ''}"><i>${qq.ic}</i><div><b>${qq.n}${done ? ' ✓' : ' · ' + fmt(goal)}</b><div class="g3-bar"><i style="--p:${Math.min(1, v / goal).toFixed(3)}"></i></div><small>${fmt(Math.min(v, goal))} / ${fmt(goal)} · step ${Math.min(tier + 1, qq.t.length)} of ${qq.t.length}</small></div>${done ? '<em>Done</em>' : `<button class="g3-btn ${ok ? 'pri' : 'ghost'}" ${ok ? '' : 'disabled'} data-act="claim" data-a="${qq.k}">${qq.r[tier]}</button>`}</div>`;
        }).join('')}</div>`, { cls: 'wide' });
    }
    function claim(k) { const w = W(), qq = QUESTS.find((x) => x.k === k), tier = w.qc[k] || 0; if (!qq || tier >= qq.t.length || qVal(k) < qq.t[tier]) return; w.qc[k] = tier + 1; addCoins(qq.r[tier]); save(); quests(); if (S.mode === 'map') renderMap(); }
    function spin() {
        const w = W(), ready = w.spin !== wvDay(), n = SPIN.length, seg = 360 / n, grad = SPIN.map((s, i) => `${s.col} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
        modal(`<h2>🎡 Lucky spin</h2><p>${ready ? 'One free spin every day.' : 'You already spun today. Come back tomorrow!'}</p><div class="vy3-sw"><div class="ptr"></div><div class="disc" id="vy3-disc" style="background:conic-gradient(${grad})">${SPIN.map((s, i) => `<span style="transform:rotate(${i * seg + seg / 2}deg)"><b>${s.c ? IC.coin + s.t : emo(s.t)}</b></span>`).join('')}</div><button class="hub" ${ready ? '' : 'disabled'} data-act="doSpin">${ready ? 'SPIN' : '✓'}</button></div><div class="mut" id="vy3-spr" style="min-height:26px"></div>`);
    }
    function doSpin() {
        const w = W(); if (w.spin === wvDay()) return; w.spin = wvDay(); save(); const n = SPIN.length, k = (Math.random() * n) | 0, seg = 360 / n, d = q('#vy3-disc'), hub = q('.vy3-sw .hub'); if (hub) hub.disabled = true; if (!d) return;
        const dur = RM() ? 400 : 4200; d.style.transition = `transform ${dur}ms cubic-bezier(.17,.67,.12,1)`; d.style.transform = `rotate(${360 * 6 + (360 - (k * seg + seg / 2))}deg)`;
        let t = 0; const iv = setInterval(() => { if (++t > 26 || !S.open) { clearInterval(iv); IV.delete(iv); return; } G3.sfx.tick(); }, 140); IV.add(iv);
        later(() => { const s = SPIN[k]; if (s.c) addCoins(s.c); else { w.inv[s.b[0]] = (w.inv[s.b[0]] || 0) + s.b[1]; refreshBoosts(); G3.sfx.ok(); } save(); const r = q('#vy3-spr'); if (r) r.innerHTML = emo(`<b class="won">You won ${s.c ? s.c + ' coins' : BOOST[s.b[0]].ic + ' ' + BOOST[s.b[0]].n + ' ×' + s.b[1]}!</b>`); if (S.mode === 'map') { renderMap(); } }, dur + 100);
    }
    function dailyReward() {
        if (S.mode !== 'map' || S.modal) return; const w = W(), today = wvDay(); w.streak = w.streak || { d: '', n: 0, got: '' }; if (w.streak.got === today) return;
        const s = w.streak; s.n = s.d === wvDay(-1) ? s.n + 1 : s.d === today ? s.n : 1; s.d = today; const day = ((s.n - 1) % 7) + 1, P = [20, 30, 40, 50, 60, 80, 150], prize = P[day - 1];
        modal(`<div class="vy3-streak"><div class="fire">${IC.fire}</div><h2>Day ${s.n} streak!</h2><p>Come back every day for bigger rewards.</p><div class="days">${P.map((p, d) => `<div class="${d + 1 < day ? 'got' : d + 1 === day ? 'now' : ''}"><small>Day ${d + 1}</small><b>${d === 6 ? '🎁' : '🪙'}</b><span>${p}</span></div>`).join('')}</div><div class="g3-row"><button class="g3-btn pri" data-act="claimDay" data-a="${prize}">Claim ${prize} coins${day === 7 ? ' + 🚀' : ''}</button></div></div>`);
        save();
    }
    function claimDay(prize) { const w = W(); if (w.streak.got === wvDay()) return closeModal(); w.streak.got = wvDay(); addCoins(+prize); if (((w.streak.n - 1) % 7) + 1 === 7) w.inv.rocket = (w.inv.rocket || 0) + 1; save(); closeModal(); if (S.mode === 'map') renderMap(); }
    function settings() {
        const w = W(), tg = (k, n, d) => `<div class="vy3-set"><div><b>${n}</b><small>${d}</small></div><button class="vy3-tg ${w[k] ? 'on' : ''}" data-act="toggle" data-a="${k}" role="switch" aria-checked="${!!w[k]}" aria-label="${n}"></button></div>`;
        modal(`<h2>⚙️ Settings</h2>${tg('hap', 'Vibration', 'Small vibrations when you play')}${tg('say', 'Say found words', 'Hear every word you find')}${tg('tap', 'Tap to type', 'Tap letters one by one, then tap the word to check it')}
            <div class="vy3-stats"><div><b>${fmt(w.words || 0)}</b><small>words</small></div><div><b>${fmt(w.bonus || 0)}</b><small>bonus</small></div><div><b>${fmt(Object.values(w.stars).reduce((a, b) => a + b, 0))}</b><small>stars</small></div><div><b>${fmt(w.st.storms || 0)}</b><small>storms</small></div></div>
            <div class="g3-row"><button class="g3-btn ghost" data-act="howTo">How to play</button></div>`);
    }
    function toggle(k) { const w = W(); w[k] = !w[k]; save(); settings(); if (k === 'tap') { G.sel = []; lastSel = '#'; drawSel(); } }
    const HOW = [
        ['swipe', 'Swipe to spell', '<b>Swipe</b> across the letters on the compass to make a word. Let go to check it.', 'Each word opens its squares in the crossword. Fill them all to fly on.'],
        ['coin', 'Treasure and tailwind', '<b>Treasure squares</b> hold coins. Find their word yourself to keep the coins (boosters lose them).', '<b>Tailwind:</b> words found quickly fill the ring around the compass. A full ring opens a free letter.'],
        ['storm', 'Storms and bonus words', '<b>Storm crossing:</b> the last level of every country has a timer. Beat the storm for +40 coins.', 'Other real words are <b>bonus words</b>. 5 bonus words = 25 coins.'],
        ['stamp', 'Souvenirs', 'Every landmark gives a <b>postcard</b>, every country a <b>passport stamp</b>.', 'Tap a found word to see its meaning and translation.']
    ];
    function howTo(pg) {
        const w = W(); w.tut5 = 1; save(); pg = +pg || 0; const h = HOW[pg], last = pg === HOW.length - 1;
        const demo = pg === 0 ? '<div class="vy3-demo"><svg viewBox="0 0 160 110"><circle cx="40" cy="34" r="17"/><circle cx="120" cy="34" r="17"/><circle cx="80" cy="84" r="17"/><polyline class="ln" points="40,34 120,34 80,84"/><text x="40" y="40">C</text><text x="120" y="40">A</text><text x="80" y="90">T</text></svg><i class="hand"></i></div>' : `<div class="vy3-hic">${IC[h[0]]}</div>`;
        const c = modal(`<div class="vy3-howc">${demo}<h2>${h[1]}</h2><p>${h[2]}</p><p>${h[3]}</p><div class="vy3-dots">${HOW.map((_, k) => `<i class="${k === pg ? 'on' : ''}"></i>`).join('')}</div><div class="g3-row">${pg ? `<button class="g3-btn ghost" data-act="howTo" data-a="${pg - 1}">Back</button>` : ''}<button class="g3-btn pri" data-act="${last ? 'closeM' : 'howTo'}" data-a="${pg + 1}">${last ? "Let's go!" : 'Next'}</button></div></div>`);
        anim(c.querySelector('.vy3-howc'), RISE());
    }
    function pauseM() {
        modal(`<h2>Paused</h2><p>${G.m ? E(G.m.title) + ' · ' + E(G.m.sub) : ''}</p><div class="g3-row col"><button class="g3-btn pri" data-act="closeM">Resume</button><button class="g3-btn ghost" data-act="howTo">How to play</button><button class="g3-btn ghost" data-act="toMap">Back to the map</button><button class="g3-btn ghost" data-act="exit">Leave the game</button></div>`);
    }

    /* ---------- word meanings ---------- */
    function learn(w) { const b = W().book; if (!b[w]) b[w] = { t: Date.now() }; }
    const trLang = () => { try { return typeof gLang === 'function' ? gLang() : 'uz'; } catch (e) { return 'uz'; } };
    async function defineData(w, quick) {
        const b = W().book, e = b[w] || (b[w] = { t: Date.now() }); if (e.d && (quick || e.tr)) return e;
        if (!e.d && navigator.onLine !== false) {
            try { const c = new AbortController(), to = setTimeout(() => c.abort(), 7000); const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w), { signal: c.signal }); clearTimeout(to); if (r.ok) { const j = await r.json(), en = j[0] || {}, mn = (en.meanings || [])[0] || {}, df = (mn.definitions || [])[0] || {}; e.p = en.phonetic || ((en.phonetics || []).find((x) => x.text) || {}).text || ''; e.pos = mn.partOfSpeech || ''; e.d = df.definition || ''; e.ex = df.example || ''; } } catch (x) { }
            if (!e.d && typeof aiKey === 'function' && typeof lrAIFetch === 'function' && aiKey()) { try { const o = await aiJSON(`Give a simple learner definition of the English word "${w}". JSON: {"pos":"part of speech","d":"definition under 16 words, without using the word itself","ex":"short example sentence"}`); e.pos = o.pos || ''; e.d = o.d || ''; e.ex = o.ex || ''; } catch (x) { } }
        }
        if (!quick && !e.tr) { const L = trLang(); if (L && L !== 'en' && typeof gGtx === 'function') { try { e.tr = await gGtx(w, L); e.trl = L; } catch (x) { } } }
        save(); return e;
    }
    async function aiJSON(prompt) { const c = new AbortController(), to = setTimeout(() => c.abort(), 30000); try { const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify({ model: typeof LR_AI_MODEL !== 'undefined' ? LR_AI_MODEL : 'gpt-4o-mini', temperature: .3, max_tokens: 200, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You are a helpful English teacher. Reply with JSON only.' }, { role: 'user', content: prompt }] }) }); if (!r.ok) throw 0; const j = await r.json(); return JSON.parse(j.choices[0].message.content); } finally { clearTimeout(to); } }
    async function define(w) {
        const c = modal(`<div class="vy3-def" id="vy3-def"><div class="dw">${E(w.toUpperCase())} <button class="g3-ib" data-act="say" data-a="${E(w)}" aria-label="Listen">${G3.ui.ICON.sound}</button></div><p class="mut">Loading the meaning…</p></div>`); say(w);
        const e = await defineData(w), dd = q('#vy3-def'); if (!dd || !c.contains(dd)) return;
        dd.innerHTML = `<div class="dw">${E(w.toUpperCase())} <button class="g3-ib" data-act="say" data-a="${E(w)}" aria-label="Listen">${G3.ui.ICON.sound}</button></div>${e.p ? `<div class="ph">${E(e.p)}</div>` : ''}${e.pos ? `<span class="pos">${E(e.pos)}</span>` : ''}${e.d ? `<p class="dd">${E(e.d)}</p>` : '<p class="mut">The meaning is not available offline. Connect to the internet to load it.</p>'}${e.ex ? `<p class="ex">“${E(e.ex)}”</p>` : ''}${e.tr ? `<div class="trn"><span>${E((e.trl || '').toUpperCase())}</span> ${E(e.tr)}</div>` : ''}`;
    }
    function book() {
        const b = W().book, ws = Object.keys(b).sort((a, c) => (b[c].t || 0) - (b[a].t || 0));
        const c = modal(`<h2>📖 My word book <small class="mut">${ws.length} words</small></h2><input class="vy3-in" placeholder="Search…" aria-label="Search words"><div class="vy3-bl">${ws.map((w) => `<button data-w="${E(w)}" data-act="define" data-a="${E(w)}"><b>${E(w.toUpperCase())}</b><span>${E((b[w].d || 'Tap to see the meaning').slice(0, 70))}</span></button>`).join('') || '<p class="mut">Words you find in the puzzles appear here, with meanings and translations.</p>'}</div>`, { cls: 'wide' });
        const inp = c.querySelector('.vy3-in'); inp.oninput = () => { const qq = inp.value.toLowerCase().trim(); c.querySelectorAll('.vy3-bl button').forEach((x) => x.style.display = !qq || x.dataset.w.includes(qq) ? '' : 'none'); };
    }

    /* ---------- shop: boosters and balloons for coins ---------- */
    function shop(tab) {
        if (S.mode === 'play') persist(); const w = W(); tab = +tab || 0;
        const item = (ic, n, d, p, act, a, extra) => `<div class="vy3-si"><i ${extra || ''}>${ic}</i><div><b>${n}</b><small>${d}</small></div>${act}</div>`;
        const buyB = (p, a, dis) => `<button class="g3-btn ${dis ? 'ghost' : 'pri'} sm" ${dis ? 'disabled' : ''} data-act="sbuy" data-a="${a}">${p} coins</button>`;
        let body = '';
        if (tab === 0) body = Object.keys(BOOST).map((k) => item(IC[k], BOOST[k].n + ' ×' + BOOST[k].pack, BOOST[k].d + ' · you have ' + (w.inv[k] || 0), BOOST[k].price, buyB(BOOST[k].price, 'b_' + k, w.coins < BOOST[k].price))).join('') + BUNDLES.map((b) => item(b.ic, b.n, Object.entries(b.g).map(([k, v]) => BOOST[k].ic + '×' + v).join(' ') + ' · was ' + b.was, b.price, buyB(b.price, 'p_' + b.id, w.coins < b.price))).join('');
        else body = SKINS.map((s) => { const own = !s.p || w.own.includes(s.id), on = (w.eq.bal || 'classic') === s.id; return item('', s.n + ' balloon', s.p ? 'Your balloon on the globe' : 'The first balloon', s.p, on ? '<em class="eq">In use</em>' : own ? `<button class="g3-btn ghost sm" data-act="sbuy" data-a="s_${s.id}">Use</button>` : buyB(s.p, 's_' + s.id, w.coins < s.p), `class="sw" style="background:linear-gradient(90deg,${s.cols.join(',')})"`); }).join('');
        modal(`<h2>🛍️ Voyage shop</h2><div class="vy3-tabs"><button class="${tab === 0 ? 'on' : ''}" data-act="shop" data-a="0">Boosters</button><button class="${tab === 1 ? 'on' : ''}" data-act="shop" data-a="1">Balloons</button></div><div class="vy3-coins">You have <b>${fmt(w.coins)}</b> coins</div><div class="vy3-sl">${body}</div><p class="sm">Earn coins for every word, level, treasure, storm, postcard and quest.</p>${Wn.WV && WV.coins ? '<div class="g3-row"><button class="g3-btn ghost" data-act="coinShop">Get more coins with a bank card</button></div>' : ''}`, { cls: 'wide' });
    }
    function sbuy(id) {
        const w = W(), kind = id.slice(0, 2), key = id.slice(2);
        if (kind === 's_') { const s = SKINS.find((x) => x.id === key); if (!s) return; const own = !s.p || w.own.includes(s.id); if (!own) { if (w.coins < s.p) { G3.sfx.bad(); return; } addCoins(-s.p, true); w.own.push(s.id); G3.sfx.coin(); } w.eq.bal = s.id; save(); skinBalloon(); shop(1); toast('🎈 ' + s.n + ' balloon'); return; }
        const price = kind === 'b_' ? BOOST[key].price : (BUNDLES.find((b) => b.id === key) || {}).price; if (!price || w.coins < price) { G3.sfx.bad(); return; }
        addCoins(-price, true); if (kind === 'b_') w.inv[key] = (w.inv[key] || 0) + BOOST[key].pack; else Object.entries(BUNDLES.find((b) => b.id === key).g).forEach(([k, v]) => w.inv[k] = (w.inv[k] || 0) + v);
        G3.sfx.coin(); save(); refreshBoosts(); shop(0); toast('Added to your boosters');
    }
    function coinShop() { closeModal(); try { if (Wn.WV && WV.coins) { WV.coins(() => { updPills(); }); const o = D.getElementById('wv'); if (o) o.style.zIndex = '9600'; return; } } catch (e) { } toast('Card payments are not available right now'); }

    const ACT = {
        play: (a) => play(a == null ? null : a), sel: (a) => selectTrip(S.sel + (+a)), daily: () => { closeModal(); play('daily'); }, spin, doSpin, quests, claim, book, define, shop, sbuy, coinShop, settings, toggle, howTo, passport, cards, claimDay,
        use, shuffle: shuffleW, tapSubmit, bottle, buy, again: () => { if (G.ear) say(G.ear.w); }, say: (a) => say(a), next, replay: () => { closeModal(); play(G.i); }, toMap: () => { toMap(); }, closeM: closeModal, pause: pauseM, exit: () => close(true)
    };

    /* =====================================================================
       styles
       ===================================================================== */
    const CSS = `
.vy3{--tc:#ffb547;--cream:#fbf3e2;--ink:#2a1d10;--glass:rgba(12,17,32,.58);--line:rgba(255,255,255,.14);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.vy3 .vy3-gl{position:absolute;inset:0}
.vy3 .vy3-ui{position:absolute;inset:0;pointer-events:none;z-index:2}
.vy3 .g3-top{z-index:4}
.vy3 .g3-top .vy3-xb{display:none}
.vy3 .g3-top.play .vy3-xb{display:grid}
.vy3 .g3-pill{cursor:pointer;transition-property:transform,background-color;transition-duration:150ms}
.vy3 .g3-pill:active{transform:scale(.95)}
.vy3 .g3-pill svg{width:20px;height:20px;flex:none}
.vy3-veil{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%,#0b1430,#03050c);opacity:0;z-index:3;pointer-events:none}
.vy3-flash{position:absolute;inset:0;background:#eef4ff;pointer-events:none;z-index:3;opacity:0;mix-blend-mode:screen}
.vy3-serif{font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif}
/* globe label */
.vy3-tag{position:absolute;left:0;top:0;z-index:2;pointer-events:none;display:flex;align-items:center;gap:6px;padding:6px 12px 6px 8px;border-radius:999px;background:rgba(10,14,28,.7);border:1px solid color-mix(in srgb,var(--tc) 60%,white);box-shadow:0 8px 24px rgba(0,0,0,.35),0 0 18px color-mix(in srgb,var(--tc) 40%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-weight:800;font-size:14px;white-space:nowrap;opacity:0;transition:opacity 220ms ease-out;margin-top:-10px}
.vy3-tag.on{opacity:1}
.vy3-tag span{font-size:18px}
.vy3-tag::after{content:'';position:absolute;left:50%;bottom:-6px;width:10px;height:10px;transform:translateX(-50%) rotate(45deg);background:rgba(10,14,28,.85);border-right:1px solid color-mix(in srgb,var(--tc) 60%,white);border-bottom:1px solid color-mix(in srgb,var(--tc) 60%,white)}
/* map card */
.vy3-map{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:0 10px calc(env(safe-area-inset-bottom,0px) + 10px);pointer-events:none}
.land .vy3-map{align-items:center;justify-content:flex-end;padding:70px 22px 22px}
.vy3-mcard{pointer-events:auto;width:min(470px,100%);padding:16px 14px 14px;border-radius:28px;background:linear-gradient(180deg,rgba(24,32,58,.74),rgba(9,13,26,.86));border:1px solid var(--line);box-shadow:0 30px 70px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);max-height:100%;overflow:auto;scrollbar-width:none}
.land .vy3-mcard{width:min(440px,40vw);padding:20px 18px 18px}
.vy3-brand{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 4px 8px}
.vy3-brand b{font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-size:25px;font-weight:800;letter-spacing:-.3px;background:linear-gradient(180deg,#fff3cf,#f1c46b 60%,#c98a2e);-webkit-background-clip:text;background-clip:text;color:transparent}
.vy3-brand span{font-size:13px;color:rgba(255,255,255,.62);font-weight:650;text-align:right}
.vy3-ct{display:flex;align-items:center;gap:8px;padding:8px;border-radius:20px;background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 30%,transparent),rgba(255,255,255,.04));box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.vy3-ar{flex:none;width:44px;height:44px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);transition-property:transform,background-color;transition-duration:150ms}
.vy3-ar:active{transform:scale(.92)}
.vy3-ar svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.vy3-cn{flex:1;display:flex;align-items:center;gap:10px;min-width:0}
.vy3-fl{font-size:34px;line-height:1;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}
.vy3-cn small{display:block;font-size:13px;font-weight:700;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vy3-cn small.now{color:#7ff5df}.vy3-cn small.done{color:#ffd36a}
.vy3-cn h2{margin:0;font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-size:24px;font-weight:800;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vy3-lms{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
.vy3-lm{appearance:none;border:0;display:grid;grid-template-columns:28px 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;text-align:left;padding:8px 10px;min-height:50px;border-radius:16px;font:inherit;color:#fff;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.09);cursor:pointer;transition-property:transform,background-color;transition-duration:150ms}
.vy3-lm:active{transform:scale(.97)}
.vy3-lm i{grid-row:1/3;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:900;background:rgba(255,255,255,.1)}
.vy3-lm b{font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vy3-lm small{font-size:13px;color:rgba(255,255,255,.6);font-weight:700}
.vy3-lm small em{font-style:normal;color:#ffd36a}.vy3-lm small u{text-decoration:none;color:rgba(255,255,255,.22)}
.vy3-lm.done i{background:linear-gradient(180deg,#ffe08a,#e8a93a);color:#3a2608}
.vy3-lm.now{background:color-mix(in srgb,var(--tc) 26%,rgba(255,255,255,.04));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--tc) 70%,white)}
.vy3-lm.now i{background:#fff;color:#0b0f1a}
.vy3-lm.lock{opacity:.5;cursor:default}
.vy3-go{width:100%;min-height:56px;font-size:18px;--g3a:color-mix(in srgb,var(--tc) 85%,white);--g3b:var(--tc);text-shadow:0 1px 2px rgba(0,0,0,.3)}
.vy3-go:disabled{opacity:.7}
.vy3-acts{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0 8px}
.vy3-act{position:relative;appearance:none;border:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 2px 6px;min-height:58px;border-radius:15px;font:inherit;color:#fff;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);cursor:pointer;transition-property:transform,background-color;transition-duration:150ms}
.vy3-act:active{transform:scale(.94)}
.vy3-act i{font-style:normal;font-size:20px;line-height:1.1}
.vy3-act b{font-size:13px;font-weight:800}
.vy3-act small{font-size:13px;color:rgba(255,255,255,.58);font-weight:700;white-space:nowrap}
.vy3-act.hot{background:rgba(127,245,223,.1);box-shadow:inset 0 0 0 1px rgba(127,245,223,.35)}
.vy3-act.hot small{color:#7ff5df}
.vy3-act.done small{color:#ffd36a}
.vy3-act em{position:absolute;top:-4px;right:-2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ef4565;font-style:normal;font-size:13px;font-weight:900;display:grid;place-items:center}
.vy3-wp{height:7px;--g3a:#f1c46b;--g3c:#7ff5df}
.vy3-wpl{margin-top:6px;font-size:13px;color:rgba(255,255,255,.6);font-weight:650;text-align:center;font-variant-numeric:tabular-nums}
.vy3-trav{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);transform:translateX(-50%);width:min(340px,86vw);padding:14px 18px 16px;border-radius:24px;text-align:center;background:rgba(10,14,28,.62);border:1px solid var(--line);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 20px 50px rgba(0,0,0,.4)}
.vy3-trav small{display:block;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6);font-weight:800}
.vy3-trav b{display:block;margin:2px 0 10px;font-family:"Iowan Old Style",Palatino,Georgia,serif;font-size:24px;font-weight:800}
.vy3-trav .g3-bar{--g3a:#f1c46b;--g3c:#ffe9b0}
/* play */
.vy3-play{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:"where" "board" "mid" "deck";gap:6px;padding:calc(env(safe-area-inset-top,0px) + 60px) 10px calc(env(safe-area-inset-bottom,0px) + 12px);pointer-events:none}
.vy3-play>*{pointer-events:auto}
.land .vy3-play{grid-template-columns:minmax(0,1fr) min(460px,38vw);grid-template-rows:auto auto minmax(0,1fr);grid-template-areas:"board where" "board mid" "board deck";column-gap:20px;row-gap:10px;padding:calc(env(safe-area-inset-top,0px) + 64px) 20px 20px}
.vy3-where{grid-area:where;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 12px;padding:8px 14px;border-radius:20px;background:var(--glass);border:1px solid var(--line);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(0,0,0,.25)}
.vy3-wt small{display:block;font-size:13px;font-weight:750;color:rgba(255,255,255,.68);white-space:nowrap}
.vy3-wt b{display:block;font-family:"Iowan Old Style",Palatino,Georgia,serif;font-size:19px;font-weight:800;white-space:nowrap}
.vy3-wt u{text-decoration:none;font-family:system-ui,sans-serif;font-size:13px;font-weight:800;padding:2px 7px;border-radius:8px;background:rgba(255,255,255,.12);vertical-align:3px}
.vy3-route{position:relative;height:26px;container-type:inline-size}
.vy3-route i{position:absolute;left:4px;right:22px;top:11px;height:5px;border-radius:3px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 6px,transparent 6px 11px)}
.vy3-route s{position:absolute;inset:0;border-radius:3px;background:linear-gradient(90deg,#f1c46b,color-mix(in srgb,var(--tc) 70%,white));transform-origin:left;transform:scaleX(0);transition:transform 600ms cubic-bezier(.22,1,.36,1)}
.vy3-route span{position:absolute;left:0;top:-2px;font-size:20px;line-height:1;transition:transform 700ms cubic-bezier(.34,1.56,.64,1);filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
.vy3-route em{position:absolute;right:0;top:2px;font-style:normal;font-size:16px}
.vy3-storm{grid-column:1/3;position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 12px;border-radius:12px;background:rgba(120,40,60,.35);box-shadow:inset 0 0 0 1px rgba(255,140,160,.35);font-size:13px;overflow:hidden}
.vy3-storm span{font-weight:900;font-variant-numeric:tabular-nums}
.vy3-storm i{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:left;transform:scaleX(var(--p,1));background:linear-gradient(90deg,#ff6b8a,#ffd36a);transition:transform 300ms linear}
.vy3-storm.late{background:rgba(200,40,70,.5);animation:vy3pulse 1s ease-in-out infinite}
.vy3-storm.over{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
@keyframes vy3pulse{50%{box-shadow:inset 0 0 0 2px #ff8fab,0 0 20px rgba(255,80,120,.5)}}
.vy3-boardw{grid-area:board;min-height:0;display:grid;place-items:center}
.vy3-board{position:relative;padding:12px;border-radius:26px;background:linear-gradient(160deg,rgba(255,255,255,.2),rgba(255,255,255,.06) 40%,rgba(255,255,255,.1));border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 60px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4),inset 0 -1px 0 rgba(0,0,0,.15);backdrop-filter:blur(12px) saturate(1.3);-webkit-backdrop-filter:blur(12px) saturate(1.3)}
.vy3-board::before{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.22) 0%,transparent 28%,transparent 70%,rgba(255,255,255,.08));pointer-events:none}
.vy3-grid{position:relative;--g:max(2px,calc(var(--cs) * .055))}
.vy3-c{position:absolute;left:calc(var(--x) * var(--cs) + var(--g));top:calc(var(--y) * var(--cs) + var(--g));width:calc(var(--cs) - var(--g) * 2);height:calc(var(--cs) - var(--g) * 2);border-radius:calc(var(--cs) * .22);cursor:pointer}
.vy3-c::before{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(12,18,34,.42),rgba(12,18,34,.3));box-shadow:inset 0 2px 6px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.16),0 1px 0 rgba(255,255,255,.18)}
.vy3-f{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:calc(var(--cs) * .54);line-height:1;color:var(--ink);background:linear-gradient(180deg,#fffaf0,#f0dfbd);box-shadow:0 calc(var(--cs) * .05) 0 #c4a36d,0 calc(var(--cs) * .1) calc(var(--cs) * .2) rgba(0,0,0,.35),inset 0 1px 0 #fff;opacity:0;transform-origin:50% 60%;backface-visibility:hidden}
.vy3-f span{transform:translateY(.02em)}
.vy3-c.on .vy3-f,.vy3-c.rv .vy3-f{opacity:1}
.vy3-c.rv .vy3-f{color:#0d6b62;background:linear-gradient(180deg,#effffb,#c6efe6);box-shadow:0 calc(var(--cs) * .05) 0 #86c7ba,0 calc(var(--cs) * .1) calc(var(--cs) * .2) rgba(0,0,0,.3),inset 0 1px 0 #fff}
.vy3-tr{position:absolute;left:50%;top:50%;width:46%;height:46%;transform:translate(-50%,-50%);border-radius:50%;display:none;background:radial-gradient(circle at 35% 30%,#fff6c8,#f5c542 45%,#b9821b);box-shadow:0 0 0 2px rgba(120,70,0,.35),0 0 14px rgba(255,200,60,.75);animation:vy3coin 2.4s ease-in-out infinite}
.vy3-tr::after{content:'';position:absolute;inset:22%;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(130,80,10,.45)}
.vy3-c.tre .vy3-tr{display:block}
@keyframes vy3coin{50%{transform:translate(-50%,-50%) scale(1.1) rotateY(30deg)}}
.vy3-c.cl::before{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tc) 60%,white),0 0 16px color-mix(in srgb,var(--tc) 70%,transparent)}
.vy3-grid.pick .vy3-c:not(.on):not(.rv)::before{box-shadow:inset 0 0 0 2px #ffd36a,0 0 14px rgba(255,211,106,.6);animation:vy3pulse 1s ease-in-out infinite}
.vy3-mid{grid-area:mid;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:50px;justify-content:center}
.vy3-clue{display:none;max-width:100%;padding:8px 12px;border-radius:14px;background:var(--glass);border:1px solid var(--line);font-size:13.5px;line-height:1.35;text-align:center;text-wrap:pretty;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.vy3-clue.on{display:block}
.vy3-clue b{color:color-mix(in srgb,var(--tc) 50%,white);margin-right:4px}
.vy3-clue button{margin-left:6px;border:0;border-radius:10px;padding:4px 10px;min-height:30px;font:inherit;font-weight:800;color:#fff;background:rgba(255,255,255,.14);cursor:pointer}
.vy3-word{display:flex;gap:4px;align-items:center;justify-content:center;min-height:46px;padding:5px 8px;border-radius:16px;opacity:0;transform:scale(.9);transition:opacity 160ms ease-out,transform 260ms cubic-bezier(.34,1.56,.64,1),background-color 200ms;cursor:pointer}
.vy3-word.on{opacity:1;transform:none;background:rgba(10,14,28,.55);box-shadow:inset 0 0 0 1px var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.vy3-word b{display:grid;place-items:center;width:34px;height:38px;border-radius:9px;font-size:22px;font-weight:900;color:var(--ink);background:linear-gradient(180deg,#fffaf0,#f0dfbd);box-shadow:0 2px 0 #c4a36d,0 4px 10px rgba(0,0,0,.3)}
.vy3-word i{font-style:normal;margin-left:4px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#22c58b;font-weight:900}
.vy3-word.ok{background:rgba(20,150,100,.55);box-shadow:0 0 0 2px #7dffc9,0 0 28px rgba(34,197,139,.5)}
.vy3-word.bad{background:rgba(190,40,70,.55);animation:vy3shake .42s cubic-bezier(.36,.07,.19,.97)}
.vy3-word.dup{background:rgba(190,140,20,.5)}
.vy3-word.bonus{background:rgba(120,70,220,.55);box-shadow:0 0 0 2px #c4a8ff,0 0 26px rgba(140,90,255,.5)}
@keyframes vy3shake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
.vy3-deck{grid-area:deck;display:grid;grid-template-columns:58px var(--ws,240px) 58px;justify-content:center;align-items:center;gap:10px}
.vy3-col{display:flex;flex-direction:column;gap:10px;align-items:center}
.vy3-tool{position:relative;appearance:none;border:0;width:58px;height:62px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:inherit;color:#fff;background:var(--glass);box-shadow:inset 0 0 0 1px var(--line),0 8px 20px rgba(0,0,0,.25);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);cursor:pointer;transition-property:transform,box-shadow;transition-duration:150ms}
.vy3-tool:active{transform:scale(.92)}
.vy3-tool span{font-size:23px;line-height:1.1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
.vy3-tool small{font-size:13px;font-weight:800;color:rgba(255,255,255,.75)}
.vy3-tool em{position:absolute;top:-5px;right:-5px;min-width:21px;height:21px;padding:0 5px;border-radius:11px;font-style:normal;font-size:13px;font-weight:900;display:grid;place-items:center;background:linear-gradient(180deg,#ffe08a,#e8a93a);color:#3a2608;box-shadow:0 2px 6px rgba(0,0,0,.35);font-variant-numeric:tabular-nums}
.vy3-tool.empty em{background:#3b82f6;color:#fff}
.vy3-tool.on{box-shadow:inset 0 0 0 2px #ffd36a,0 0 20px rgba(255,211,106,.5)}
.vy3-bot em{background:rgba(140,90,255,.95);color:#fff;min-width:30px}
/* compass wheel */
.vy3-wheel{position:relative;width:var(--ws,240px);height:var(--ws,240px);border-radius:50%;touch-action:none}
.vy3-bez{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 200deg,#7a5524,#f6dea2,#b3843f,#fff3c9,#8a6430,#e8c67c,#94692f,#f6dea2,#7a5524);box-shadow:0 20px 44px rgba(0,0,0,.5),0 4px 10px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.4)}
.vy3-bez::after{content:'';position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,#2a2014 70%,#5a4120);box-shadow:inset 0 2px 4px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.35)}
.vy3-ticks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
.vy3-ticks line{stroke:rgba(255,236,190,.55);stroke-width:.45}
.vy3-ticks .w0{fill:none;stroke:rgba(0,0,0,.35);stroke-width:1.8}
.vy3-ticks .w1{fill:none;stroke:#7ff5df;stroke-width:1.8;stroke-linecap:round;stroke-dasharray:0 400;transition:stroke-dasharray 600ms cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 0 2px #7ff5df)}
.vy3-ticks .n{fill:#e2553f;stroke:#fff3c9;stroke-width:.4}
.vy3-wheel.gusty .w1{stroke:#c6fff3;animation:vy3gust 1.1s ease-in-out infinite}
@keyframes vy3gust{50%{filter:drop-shadow(0 0 5px #7ff5df)}}
.vy3-face{position:absolute;inset:9.5%;border-radius:50%;z-index:1;background:radial-gradient(circle at 50% 28%,rgba(255,255,255,.2),rgba(255,255,255,0) 55%),radial-gradient(circle at 50% 55%,#243154,#0c1226 72%);box-shadow:inset 0 8px 22px rgba(0,0,0,.65),inset 0 -2px 0 rgba(255,255,255,.08)}
.vy3-face svg{position:absolute;inset:0;width:100%;height:100%}
.vy3-face path{fill:rgba(255,236,190,.07);stroke:rgba(255,236,190,.14);stroke-width:.4}
.vy3-face path.b{fill:rgba(255,255,255,.035)}
.vy3-line{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2}
.vy3-line polyline{fill:none;stroke-linecap:round;stroke-linejoin:round}
.vy3-line .g{stroke:color-mix(in srgb,var(--tc) 70%,#7ff5df);stroke-width:calc(var(--lw,8px) * 2.6);opacity:.4;filter:blur(5px)}
.vy3-line .c{stroke:#fffaf0;stroke-width:var(--lw,8px);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--tc) 60%,#7ff5df))}
.vy3-l{position:absolute;z-index:3;border-radius:50%;display:grid;place-items:center;font-weight:900;color:var(--ink);pointer-events:none;background:radial-gradient(circle at 38% 28%,#fffef8,#f4e6c8 55%,#d6ba86);box-shadow:0 .2em 0 #a88350,0 .35em .7em rgba(0,0,0,.45),inset 0 1px 0 #fff;transition:transform 140ms ease-out,color 140ms,background-color 140ms}
.vy3-l b{transform:translateY(.02em)}
.vy3-l.on{color:#fff;background:radial-gradient(circle at 38% 28%,color-mix(in srgb,var(--tc) 40%,white),var(--tc) 60%,color-mix(in srgb,var(--tc) 70%,black));box-shadow:0 0 0 3px rgba(255,250,240,.85),0 0 22px color-mix(in srgb,var(--tc) 80%,transparent),0 .3em .6em rgba(0,0,0,.4);transform:scale(1.06);text-shadow:0 1px 2px rgba(0,0,0,.35)}
.vy3-mix{position:absolute;z-index:3;left:50%;top:50%;width:25%;height:25%;transform:translate(-50%,-50%);border:0;border-radius:50%;display:grid;place-items:center;color:#3a2608;cursor:pointer;background:radial-gradient(circle at 38% 28%,#fff6d6,#e8c67c 55%,#a37532);box-shadow:0 4px 10px rgba(0,0,0,.45),inset 0 1px 0 #fff;transition-property:transform;transition-duration:150ms}
.vy3-mix::after{content:'';position:absolute;inset:-6px;border-radius:50%}
.vy3-mix:active{transform:translate(-50%,-50%) scale(.9)}
.vy3-mix svg{width:52%;height:52%;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
/* effects */
.vy3-fly{position:absolute;z-index:5;pointer-events:none;display:grid;place-items:center;border-radius:22%;font-weight:900;color:var(--ink);background:linear-gradient(180deg,#fffaf0,#f0dfbd);box-shadow:0 4px 0 #c4a36d,0 10px 24px rgba(0,0,0,.4);will-change:transform}
.vy3-fly2{position:absolute;z-index:5;pointer-events:none;font-size:30px}
.vy3-spk{position:absolute;z-index:5;width:7px;height:7px;border-radius:50%;pointer-events:none}
.vy3-rk{position:absolute;z-index:5;pointer-events:none;font-size:44px}
.vy3-ban{position:absolute;left:50%;top:30%;z-index:5;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 24px;border-radius:24px;background:rgba(10,14,28,.78);border:1px solid var(--line);box-shadow:0 24px 60px rgba(0,0,0,.45);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);text-align:center;pointer-events:none;animation:vy3ban .5s cubic-bezier(.34,1.56,.64,1);transition:opacity 250ms,transform 250ms;width:max-content;max-width:88vw}
.vy3-ban.out{opacity:0;transform:translate(-50%,-10px)}
.vy3-ban b{font-size:24px;font-weight:900}
.vy3-ban span{font-size:14px;color:rgba(255,255,255,.75);text-wrap:balance}
@keyframes vy3ban{0%{opacity:0;transform:translate(-50%,16px) scale(.9)}100%{opacity:1;transform:translateX(-50%)}}
.vy3 .g3-toast{z-index:8;max-width:92vw;white-space:normal;text-align:center}
/* sheets */
.vy3-sheet{z-index:6}
.vy3-mod{position:relative;max-height:calc(100% - 8px);overflow:auto;scrollbar-width:thin;text-align:center;padding:24px 18px 18px}
.vy3-mod.wide{width:min(560px,100%)}
.vy3-mod h2{font-family:"Iowan Old Style",Palatino,Georgia,serif;font-size:26px;margin:2px 36px 6px}
.vy3-mod p{text-wrap:pretty}
.vy3-mod p.sm,.vy3-mod .sm{font-size:13px;color:rgba(255,255,255,.6);margin:10px 0 0}
.vy3-mod .mut{color:rgba(255,255,255,.62);font-size:14px}
.vy3-mx{position:absolute;top:12px;right:12px;width:40px;height:40px;z-index:2}
.vy3-mod .g3-row{margin-top:14px}
.vy3-mod .g3-row.col{flex-direction:column;align-items:stretch}
.vy3-mod .g3-btn.sm{min-height:44px;padding:0 14px;font-size:14px;border-radius:14px}
.vy3-mod .g3-btn:disabled{opacity:.45}
.vy3-win h2{font-size:32px;margin:0 0 2px}
.vy3-win .sub{margin:0 0 8px;font-weight:700;color:rgba(255,255,255,.78)}
.vy3-win .sub small{display:block;margin-top:4px;font-size:13px;font-weight:600;color:rgba(255,255,255,.55)}
.vy3-earn{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0}
.vy3-earn b{width:100%;font-size:26px;font-weight:900;color:#ffd36a;font-variant-numeric:tabular-nums}
.vy3-earn>span{font-size:13px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.07);font-weight:700}
.vy3-earn>span em{font-style:normal;color:#ffd36a}
.vy3-lab{margin:10px 0 6px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.vy3-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.vy3-chips button{border:0;min-height:36px;padding:0 12px;border-radius:12px;font:inherit;font-weight:800;font-size:14px;letter-spacing:.05em;color:var(--ink);background:linear-gradient(180deg,#fffaf0,#efdfbf);box-shadow:0 2px 0 #c4a36d;cursor:pointer}
.vy3-chips.sm button{background:linear-gradient(180deg,#efe6ff,#d6c6ff);box-shadow:0 2px 0 #a38be0;font-size:13px}
.vy3-qr{margin-top:10px;border:0;padding:10px 14px;border-radius:14px;font:inherit;font-weight:800;color:#3a2608;background:linear-gradient(180deg,#ffe08a,#e8a93a);cursor:pointer}
.vy3-post{position:relative;display:grid;grid-template-columns:1fr 96px;gap:10px;text-align:left;margin:12px 0;padding:14px 14px 14px 16px;border-radius:12px;color:#3a2a18;background:linear-gradient(135deg,#fdf7ea,#f3e6cb);box-shadow:0 16px 34px rgba(0,0,0,.4),inset 0 0 0 1px rgba(120,90,50,.15);transform-origin:50% 50%}
.vy3-post::before{content:'';position:absolute;inset:6px;border-radius:8px;border:1.5px solid color-mix(in srgb,var(--tc) 55%,transparent);pointer-events:none}
.vy3-post .p1 small{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#8a6a40;font-weight:800}
.vy3-post .p1 b{display:block;font-family:"Iowan Old Style",Palatino,Georgia,serif;font-size:23px;line-height:1.15;color:color-mix(in srgb,var(--tc) 80%,black);margin:2px 0 4px}
.vy3-post .p1 p{margin:0;font-size:13.5px;line-height:1.42;color:#4a3a28;text-wrap:pretty}
.vy3-post .p2{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding-left:10px;border-left:1.5px dashed rgba(58,42,24,.28)}
.vy3-post .pst{width:64px;height:76px;display:grid;place-items:center;font-size:34px;background:#fff;box-shadow:0 0 0 3px #fff,0 0 0 4.5px color-mix(in srgb,var(--tc) 60%,white),0 4px 8px rgba(0,0,0,.2)}
.vy3-post .p2 i{font-style:normal;font-size:13px;font-weight:800;color:#6a5236;text-align:center}
.vy3-post .pm{position:absolute;right:-6px;top:38px;width:58px;height:58px;fill:none;stroke:rgba(58,42,24,.4);stroke-width:1.4;transform:rotate(-14deg)}
.vy3-post.lock{opacity:.55;filter:grayscale(.8)}
.vy3-stampw{display:flex;align-items:center;justify-content:center;gap:14px;margin:8px 0}
.vy3-stampw p{margin:0;font-weight:800;text-align:left;max-width:160px}
.vy3-stamp{position:relative;appearance:none;border:3px solid currentColor;width:104px;height:104px;border-radius:50%;display:grid;place-items:center;align-content:center;gap:0;padding:0;font:inherit;color:color-mix(in srgb,var(--tc) 55%,white);background:radial-gradient(circle,color-mix(in srgb,var(--tc) 22%,transparent),transparent 70%);transform:rotate(var(--r,-12deg));opacity:.3;filter:grayscale(1);cursor:pointer}
.vy3-stamp::before{content:'';position:absolute;inset:5px;border-radius:50%;border:1.5px dashed currentColor;opacity:.75}
.vy3-stamp span{font-size:28px;line-height:1}
.vy3-stamp b{font-size:13px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;max-width:84px;line-height:1.1}
.vy3-stamp small{font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.8}
.vy3-stamp.on{opacity:1;filter:none}
.vy3-stamp.now{opacity:.75;filter:none;border-style:dashed}
.vy3-stamp .ink{position:absolute;inset:-10px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tc) 50%,transparent),transparent 70%);opacity:0;pointer-events:none}
.vy3-pass{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px 8px;justify-items:center;margin-top:12px}
.vy3-ql{display:flex;flex-direction:column;gap:8px;margin-top:10px;text-align:left}
.vy3-qi{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.vy3-qi>i{font-style:normal;font-size:24px}
.vy3-qi b{font-size:14px}
.vy3-qi .g3-bar{height:6px;margin:5px 0 3px}
.vy3-qi small{font-size:13px;color:rgba(255,255,255,.58);font-variant-numeric:tabular-nums}
.vy3-qi em{font-style:normal;font-weight:800;color:#7ff5df;font-size:13px}
.vy3-qi .g3-btn{min-height:44px;padding:0 14px;font-size:14px;border-radius:14px}
.vy3-qi.ok{box-shadow:inset 0 0 0 1.5px rgba(127,245,223,.5)}
.vy3-qi.fin{opacity:.6}
.vy3-sw{position:relative;width:min(280px,72vw);aspect-ratio:1;margin:12px auto 6px}
.vy3-sw .disc{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 6px #f1c46b,0 0 0 9px #8a6430,0 18px 40px rgba(0,0,0,.45);overflow:hidden}
.vy3-sw .disc span{position:absolute;left:50%;top:50%;width:0;height:50%;transform-origin:0 0;display:flex;justify-content:center}
.vy3-sw .disc b{position:absolute;top:8%;transform:translateX(-50%);font-size:16px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;line-height:1}
.vy3-sw .disc b small{font-size:9px;font-weight:800}
.vy3-sw .ptr{position:absolute;left:50%;top:-14px;z-index:2;width:26px;height:30px;transform:translateX(-50%);background:linear-gradient(180deg,#fff,#ffd36a);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
.vy3-sw .hub{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);border:0;border-radius:50%;font:inherit;font-weight:900;font-size:16px;color:#3a2608;background:radial-gradient(circle at 38% 28%,#fff6d6,#e8c67c 55%,#a37532);box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 1px 0 #fff;cursor:pointer}
.vy3-mod .won{color:#ffd36a;font-size:17px}
.vy3-streak .fire{font-size:46px}
.vy3-streak .days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0}
.vy3-streak .days div{padding:6px 0;border-radius:12px;background:rgba(255,255,255,.06);display:flex;flex-direction:column;align-items:center;gap:2px}
.vy3-streak .days small{font-size:13px;color:rgba(255,255,255,.6)}
.vy3-streak .days span{font-size:13px;font-weight:900;font-variant-numeric:tabular-nums}
.vy3-streak .days .got{opacity:.45}
.vy3-streak .days .now{background:rgba(255,211,106,.18);box-shadow:inset 0 0 0 1.5px #ffd36a}
.vy3-set{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}
.vy3-set b{display:block;font-size:15px}.vy3-set small{font-size:13px;color:rgba(255,255,255,.6)}
.vy3-tg{position:relative;flex:none;width:54px;height:32px;border:0;border-radius:16px;background:rgba(255,255,255,.18);cursor:pointer;transition:background-color 200ms}
.vy3-tg::after{content:'';position:absolute;left:3px;top:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform 260ms cubic-bezier(.34,1.56,.64,1)}
.vy3-tg.on{background:#22c58b}.vy3-tg.on::after{transform:translateX(22px)}
.vy3-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px}
.vy3-stats div{padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.06)}
.vy3-stats b{display:block;font-size:19px;font-weight:900;font-variant-numeric:tabular-nums}.vy3-stats small{font-size:13px;color:rgba(255,255,255,.6)}
.vy3-how{display:grid;gap:8px;text-align:left;margin-top:8px}
.vy3-how div{display:grid;grid-template-columns:36px 1fr;gap:10px;align-items:center;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.05)}
.vy3-how i{font-style:normal;font-size:24px;text-align:center}.vy3-how p{margin:0;font-size:14px;color:rgba(255,255,255,.85)}
.vy3-def .dw{display:flex;align-items:center;justify-content:center;gap:10px;font-size:30px;font-weight:900;letter-spacing:.06em;margin-top:6px}
.vy3-def .ph{color:rgba(255,255,255,.6);margin-top:2px}
.vy3-def .pos{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.1);font-size:13px;font-style:italic}
.vy3-def .dd{font-size:16px;color:#fff;margin:10px 0 6px}
.vy3-def .ex{font-style:italic;color:rgba(255,255,255,.7)}
.vy3-def .trn{margin-top:10px;padding:10px;border-radius:14px;background:rgba(127,245,223,.1);font-weight:700}
.vy3-def .trn span{font-size:13px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.14);margin-right:6px}
.vy3-in{width:100%;min-height:44px;margin:8px 0;padding:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#fff;font:inherit;font-size:15px}
.vy3-bl{display:flex;flex-direction:column;gap:6px;text-align:left}
.vy3-bl button{border:0;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);color:#fff;font:inherit;text-align:left;cursor:pointer}
.vy3-bl b{letter-spacing:.05em}.vy3-bl span{font-size:13px;color:rgba(255,255,255,.6)}
.vy3-tabs{display:flex;gap:6px;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);margin:6px 0 10px}
.vy3-tabs button{flex:1;min-height:42px;border:0;border-radius:12px;font:inherit;font-weight:800;color:rgba(255,255,255,.7);background:transparent;cursor:pointer}
.vy3-tabs button.on{color:#0b0f1a;background:#fff}
.vy3-coins{font-size:14px;color:rgba(255,255,255,.72);margin-bottom:8px}.vy3-coins b{color:#ffd36a;font-variant-numeric:tabular-nums}
.vy3-sl{display:flex;flex-direction:column;gap:8px;text-align:left}
.vy3-si{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:rgba(255,255,255,.05)}
.vy3-si>i{font-style:normal;font-size:28px;text-align:center}
.vy3-si>i.sw{width:40px;height:40px;border-radius:50% 50% 45% 45%;box-shadow:inset 0 -6px 10px rgba(0,0,0,.25),0 3px 8px rgba(0,0,0,.3)}
.vy3-si b{display:block;font-size:14.5px}.vy3-si small{font-size:13px;color:rgba(255,255,255,.6)}
.vy3-si .eq{font-style:normal;font-weight:800;color:#7ff5df;font-size:13px}
.vy3-jar{height:12px;margin:10px 0;--g3a:#a78bfa;--g3c:#f0abfc}
.vy3-out .vy3-oic{font-size:48px}
@media (prefers-reduced-motion:reduce){.vy3-route s,.vy3-route span,.vy3-ticks .w1{transition:none}.vy3-tr{animation:none}}
.vy3.low .vy3-line .g{filter:none;opacity:.25}
.vy3.low .vy3-c::before{backdrop-filter:none;-webkit-backdrop-filter:none;background:linear-gradient(180deg,rgba(255,250,240,.42),rgba(255,250,240,.28))}
/* ===== round 1 polish overrides ===== */
.vy3{--disp:"Noto Serif Display","Noto Serif","Iowan Old Style",Georgia,serif;--sans:"Nunito","Google Sans",Roboto,system-ui,sans-serif;--coral:#ff6f61}
.vy3 .vy3-i{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.vy3 .vy3-i .f{fill:currentColor;fill-opacity:.26}
.vy3 h2,.vy3-wt b,.vy3-trav b,.vy3-post .p1 b{font-family:var(--sans)!important;font-weight:900;letter-spacing:-.2px;text-wrap:balance}
.vy3-cn h2{font-family:var(--disp)!important;font-weight:800;background:linear-gradient(180deg,#fff7de,#f3c766 60%,#d08f2f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(60,30,0,.6))}
.vy3 .g3-btn:active,.vy3-chips button:active,.vy3-tabs button:active,.vy3-qr:active,.vy3-tool:active{transform:scale(.96)}
/* brand / title hero */
.vy3-brand{justify-content:flex-start;gap:10px;align-items:center}
.vy3-brand>div{display:flex;flex-direction:column;gap:1px}
.vy3-logo-b{width:34px;height:44px;flex:none;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4));animation:vy3bob 3.2s ease-in-out infinite}
@keyframes vy3bob{50%{transform:translateY(-4px) rotate(2deg)}}
.vy3-brand b{font-family:var(--disp);font-size:30px;font-weight:800;background:linear-gradient(100deg,#c98a2e 0%,#f1c46b 22%,#fff6d8 30%,#f1c46b 38%,#c98a2e 60%,#f1c46b 80%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(70,35,0,.75)) drop-shadow(0 6px 14px rgba(0,0,0,.4));animation:vy3shine 4.5s ease-in-out infinite;line-height:1.05}
.vy3-brand span{text-align:left;font-size:13px}
@keyframes vy3shine{0%{background-position:100% 0}60%,100%{background-position:0 0}}
.vy3-go{min-height:60px;font-size:19px;font-weight:900;border-radius:20px;animation:vy3breathe 2.4s ease-in-out infinite}
.vy3-breathe{animation:vy3breathe 2.4s ease-in-out infinite}
@keyframes vy3breathe{50%{transform:scale(1.035);box-shadow:0 10px 30px color-mix(in srgb,var(--tc) 55%,transparent)}}
.vy3-hint{margin:8px 0 0;text-align:center;font-size:13px;font-weight:700;color:#ffe3a6}
.vy3-act i{display:grid;place-items:center;color:#ffd36a}
.vy3-act .vy3-i{width:24px;height:24px}
.vy3-lm i svg{width:15px;height:15px}
.vy3-lm.lock i{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.04));color:#cdd6e6}
.vy3-lm.lock i .vy3-i{width:16px;height:16px}
/* board: no grey panel, cells float on the scene */
.vy3-board{background:radial-gradient(closest-side,rgba(255,236,200,.22),rgba(255,236,200,0));border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:18px}
.vy3-board::before{display:none}
.vy3-c::before{background:linear-gradient(180deg,rgba(255,250,240,.34),rgba(255,250,240,.2));box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(80,50,20,.25),0 3px 8px rgba(60,35,10,.28);backdrop-filter:blur(6px) saturate(1.4);-webkit-backdrop-filter:blur(6px) saturate(1.4);border:1px solid rgba(255,255,255,.35)}
.vy3-f{transform:rotate(var(--tilt,0deg));background:linear-gradient(180deg,#fffdf6 0%,#fff6e2 38%,#f2dcb0 100%);box-shadow:0 calc(var(--cs)*.06) 0 #c09a5e,0 calc(var(--cs)*.12) calc(var(--cs)*.22) rgba(40,20,0,.38),inset 0 2px 0 #fff,inset 0 -2px 3px rgba(150,100,40,.18);color:#3a2410}
.vy3-f::after{content:'';position:absolute;left:8%;right:8%;top:5%;height:36%;border-radius:calc(var(--cs)*.18) calc(var(--cs)*.18) 40% 40%;background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,0));pointer-events:none}
.vy3-f span{position:relative;z-index:1;text-shadow:0 1px 0 rgba(255,255,255,.8)}
/* landscape composition */
.land .vy3-play{grid-template-columns:minmax(0,1.2fr) minmax(380px,.85fr);grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:"board where" "board ." "board mid" "board deck";column-gap:28px;padding-left:28px;padding-right:28px}
.land .vy3-deck{gap:16px}
/* praise + coin flights */
.vy3-praise{position:absolute;z-index:6;pointer-events:none;font-family:var(--sans);font-weight:900;font-size:46px;letter-spacing:.5px;white-space:nowrap;background:linear-gradient(180deg,#fffbe6,#ffd36a 55%,#ff9e3a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #8a3d0b) drop-shadow(0 0 2px #5a2400) drop-shadow(0 10px 18px rgba(0,0,0,.45));transform:translate(-50%,-50%)}
.vy3-cfly{position:absolute;z-index:7;width:22px;height:22px;pointer-events:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
.vy3-cfly svg{width:100%;height:100%}
/* wheel: brass bezel, enamel face, porcelain letters */
.vy3-bez{background:conic-gradient(from 210deg,#6e4a1c,#f7e2a6 12%,#a87a36 24%,#fff1c4 36%,#80592a 50%,#eacb82 63%,#8e6430 76%,#fbe6ad 88%,#6e4a1c);box-shadow:0 24px 50px rgba(0,0,0,.55),0 6px 12px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,250,220,.55),inset 0 2px 1px rgba(255,255,255,.6)}
.vy3-bez::after{background:radial-gradient(circle at 50% 35%,#3a2c18 60%,#1e160b);box-shadow:inset 0 3px 6px rgba(0,0,0,.7),0 1px 0 rgba(255,240,200,.45)}
.vy3-face{background:radial-gradient(circle at 50% 22%,rgba(160,200,255,.22),rgba(255,255,255,0) 50%),radial-gradient(circle at 50% 60%,#1d2b52,#0a1028 75%);box-shadow:inset 0 10px 26px rgba(0,0,0,.7),inset 0 -2px 0 rgba(255,255,255,.1),inset 0 0 0 2px rgba(255,230,170,.12)}
.vy3-face path{fill:rgba(255,226,160,.09);stroke:rgba(255,226,160,.22)}
.vy3-l{background:radial-gradient(circle at 36% 26%,#ffffff 0%,#fbf4e4 30%,#efdcb4 70%,#d9bc84 100%);box-shadow:0 .1em 0 #b58d55,0 .22em 0 #8f6a3a,0 .4em .7em rgba(0,0,0,.5),inset 0 -.08em .12em rgba(120,80,30,.25),inset 0 .06em 0 #fff;color:#3a2410}
.vy3-l::after{content:'';position:absolute;left:22%;top:10%;width:40%;height:24%;border-radius:50%;background:radial-gradient(rgba(255,255,255,.9),rgba(255,255,255,0));pointer-events:none}
.vy3-l.on{color:#fff;background:radial-gradient(circle at 36% 26%,#ffd2c4 0%,#ff8a6e 35%,#f2533f 75%,#b93424 100%);box-shadow:0 0 0 3px rgba(255,240,220,.9),0 0 26px rgba(255,111,97,.85),0 .3em .6em rgba(0,0,0,.45),inset 0 -.1em .15em rgba(100,20,10,.35);transform:scale(1.08);text-shadow:0 1px 2px rgba(90,20,10,.5)}
.vy3-l.bad{background:radial-gradient(circle at 36% 26%,#ffd0d0,#ff5a5a 55%,#b52424)!important;color:#fff}
.vy3-line .g{stroke:#ff8a5a;stroke-width:calc(var(--lw,8px)*2.8);opacity:.5;filter:blur(6px)}
.vy3-line .c{stroke:url(#vy3lg);stroke-width:var(--lw,8px);filter:drop-shadow(0 0 4px rgba(255,140,90,.9))}
.vy3-line .d{stroke:#fffbe8;stroke-width:calc(var(--lw,8px)*.42);stroke-dasharray:0 22;stroke-linecap:round;animation:vy3dash .6s linear infinite}
@keyframes vy3dash{to{stroke-dashoffset:-22}}
/* boosters: round glossy */
.vy3-tool{width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 40% 28%,rgba(120,150,220,.55),rgba(24,34,72,.88) 62%,rgba(10,14,34,.95));box-shadow:0 8px 18px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.4),0 0 0 2px rgba(255,214,120,.55)}
.vy3-tool span{color:#ffd36a;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45));display:grid;place-items:center}
.vy3-tool small{position:absolute;bottom:-17px;left:50%;transform:translateX(-50%);font-size:13px;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.8);color:#fff}
.vy3-tool em{top:-4px;right:-4px;border-radius:999px;box-shadow:0 2px 6px rgba(0,0,0,.35),0 0 0 2px rgba(10,14,34,.9)}
.vy3-col{gap:26px}
.vy3-deck{grid-template-columns:62px var(--ws,240px) 62px;margin-bottom:12px}
/* word pill: ivory chips */
.vy3-word b{background:linear-gradient(180deg,#fffdf6,#f2dcb0);box-shadow:0 2px 0 #c09a5e,0 5px 10px rgba(0,0,0,.3),inset 0 1px 0 #fff}
.vy3-word.bad{background:rgba(220,50,60,.7);box-shadow:0 0 0 2px #ff9a9a,0 0 26px rgba(255,60,60,.5)}
/* result sheet */
.vy3-win{padding-bottom:0!important}
.vy3-foot{position:sticky;bottom:0;margin:14px -18px 0!important;padding:14px 18px calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(to top,rgba(15,19,34,1) 72%,rgba(15,19,34,0));z-index:2}
.vy3-win .g3-stars i.on{animation:vy3star .55s cubic-bezier(.34,1.56,.64,1) both}
@keyframes vy3star{0%{transform:scale(2.3) rotate(-35deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0)}}
.vy3-earn b{font-variant-numeric:tabular-nums}
@media (max-width:430px){.vy3-post{grid-template-columns:1fr 74px;padding:10px 10px 10px 12px;margin:8px 0}.vy3-post .p1 b{font-size:18px}.vy3-post .p1 p{font-size:13px;line-height:1.35}.vy3-post .pst{width:52px;height:62px;font-size:26px}.vy3-stamp{width:84px;height:84px}.vy3-stamp span{font-size:22px}.vy3-stampw{margin:4px 0}.vy3-win h2{font-size:27px}.vy3-earn{margin:6px 0;gap:5px}.vy3-earn>span{font-size:13px;padding:4px 8px}.vy3-win .vy3-lab{margin:6px 0 4px}}
.vy3-streak .fire{color:#ff9e3a;display:grid;place-items:center}
.vy3-streak .fire .vy3-i{width:52px;height:52px;filter:drop-shadow(0 0 12px rgba(255,140,40,.6))}
.vy3-oic{color:#ffd36a}.vy3-oic .vy3-i{width:52px;height:52px}
.vy3-si>i .vy3-i{color:#ffd36a;width:30px;height:30px}
/* how to cards */
.vy3-howc p{margin:6px 0;font-size:15px;color:rgba(255,255,255,.86)}
.vy3-hic{color:#ffd36a;display:grid;place-items:center;margin:4px 0 6px}.vy3-hic .vy3-i{width:64px;height:64px;filter:drop-shadow(0 0 14px rgba(255,200,90,.4))}
.vy3-demo{position:relative;width:180px;height:124px;margin:0 auto 6px}
.vy3-demo svg{width:100%;height:100%}
.vy3-demo circle{fill:#fbf1dc;stroke:#c09a5e;stroke-width:2}
.vy3-demo text{font:900 18px system-ui;fill:#3a2410;text-anchor:middle}
.vy3-demo .ln{fill:none;stroke:#ff7a59;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:200;stroke-dashoffset:200;animation:vy3draw 2.2s ease-in-out infinite;opacity:.85}
@keyframes vy3draw{0%{stroke-dashoffset:200}55%,80%{stroke-dashoffset:0}100%{stroke-dashoffset:0;opacity:0}}
.vy3-demo .hand{position:absolute;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 0 6px rgba(255,255,255,.25),0 4px 10px rgba(0,0,0,.4);left:22%;top:28%;animation:vy3hand 2.2s ease-in-out infinite}
@keyframes vy3hand{0%{left:16%;top:18%}30%{left:66%;top:18%}55%,80%{left:42%;top:58%}100%{left:42%;top:58%;opacity:0}}
.vy3-dots{display:flex;justify-content:center;gap:6px;margin:12px 0 0}.vy3-dots i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.25);transition:width 250ms,background-color 250ms}.vy3-dots i.on{width:22px;background:#ffd36a}

/* ---- round 2 ---- */
.vy3-sw .disc span{top:0;height:50%;transform-origin:0 100%}
.vy3-sw .disc b{top:5%;font-size:17px;gap:2px}
.vy3-sw .disc b .vy3-i,.vy3-sw .disc b .vy3-e .vy3-i{width:22px;height:22px;stroke:#fff}
.vy3-sw .disc b .vy3-e{width:auto;height:auto;margin:0}
.vy3-sw .hub{width:26%;height:26%}
.vy3-e{display:inline-grid;place-items:center;width:1.2em;height:1.2em;vertical-align:-.24em;margin-right:.18em;font-style:normal}
.vy3-e .vy3-i,.vy3 .vy3-e .vy3-i{width:100%;height:100%}
.vy3-fly2 .vy3-i,.vy3-rk .vy3-i{width:30px;height:30px;color:#ffe9b0}
#vy3-rb .vy3-i{width:22px;height:22px;color:#ff8a5c}.vy3-route em .vy3-i{width:20px;height:20px}
.vy3-board{background:radial-gradient(closest-side,rgba(24,16,8,.34),rgba(24,16,8,0))}
.vy3-c::before,.vy3.low .vy3-c::before{background:linear-gradient(180deg,rgba(255,248,232,.8),rgba(244,230,204,.74));border:1.5px solid rgba(70,45,20,.55);box-shadow:inset 0 3px 5px rgba(70,40,10,.35),inset 0 -1px 0 rgba(255,255,255,.5),0 2px 5px rgba(30,18,6,.3);backdrop-filter:none;-webkit-backdrop-filter:none}
.vy3-win .g3-stars{position:relative;isolation:isolate;gap:10px;align-items:flex-end;margin:4px 0 6px}
.vy3-win .g3-stars::before{content:'';position:absolute;left:50%;top:55%;width:240px;height:240px;transform:translate(-50%,-50%);z-index:-1;background:repeating-conic-gradient(rgba(255,214,110,.2) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(closest-side,#000 25%,transparent);mask:radial-gradient(closest-side,#000 25%,transparent);animation:vy3rays 24s linear infinite}
@keyframes vy3rays{to{transform:translate(-50%,-50%) rotate(360deg)}}
.vy3-win .g3-stars i{position:relative;width:64px;height:64px;transform:none;opacity:1;background:linear-gradient(180deg,#b9a77a,#6f6046);filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}
.vy3-win .g3-stars i::after{content:'';position:absolute;inset:5px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:radial-gradient(circle at 50% 40%,#3b3040,#151019 75%)}
.vy3-win .g3-stars i:nth-child(2){width:80px;height:80px;margin-bottom:12px}
.vy3-win .g3-stars i.on{background:linear-gradient(180deg,#fff6c2,#e9a21a);filter:drop-shadow(0 4px 12px rgba(255,190,40,.6))}
.vy3-win .g3-stars i.on::after{inset:3px;background:linear-gradient(160deg,rgba(255,255,255,.7),rgba(255,255,255,0) 42%),linear-gradient(180deg,#ffe27a,#ffb01f 60%,#f08a00)}
.vy3-rib{position:relative;display:inline-block;margin:2px auto 6px;padding:8px 34px 10px;background:linear-gradient(180deg,#e8704f,#b8452c);border-radius:6px;box-shadow:0 6px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35)}
.vy3-rib::before,.vy3-rib::after{content:'';position:absolute;top:8px;width:22px;height:100%;background:#8f3320;z-index:-1}
.vy3-rib::before{left:-14px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)}.vy3-rib::after{right:-14px;clip-path:polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)}
.vy3-win .vy3-rib h2{margin:0;font-size:28px;color:#fff6e6;text-shadow:0 2px 0 rgba(90,20,10,.6)}
.vy3-win{text-align:center}
.vy3-sec{display:flex;gap:8px;width:100%}.vy3-sec .g3-btn{flex:1}
.vy3-foot{flex-direction:column}
.vy3-lab{margin:16px 0 8px;position:relative;z-index:1}
.vy3-chips{position:relative;z-index:0}
.vy3-chips button{min-height:44px}
.vy3 .g3-btn.pri{color:#2a1700;text-shadow:none}
.vy3 .g3-ib{min-width:44px;min-height:44px}
.vy3-tg::before{content:'';position:absolute;inset:-6px}
.vy3-tg::after{display:grid;place-items:center;font-size:14px;font-weight:900;color:#8a8f99;content:'\\2715'}
.vy3-tg.on::after{content:'\\2713';color:#14905f}
.vy3-word.bad::after{content:'\\2715';margin-left:6px;font-weight:900;font-size:20px;color:#fff}
.vy3-word.ok::after{content:'\\2713';margin-left:6px;font-weight:900;font-size:20px;color:#fff}
.vy3 .g3-toast{width:max-content;max-width:calc(100% - 24px)}
.vy3-tool.nodata{opacity:.45;filter:saturate(.3)}
.vy3-storm.late{animation:vy3late 1s ease-in-out infinite}
@keyframes vy3late{50%{box-shadow:0 0 0 3px rgba(255,70,70,.85),0 0 26px rgba(255,40,40,.65)}}
.vy3-brand{flex-direction:column;align-items:center;gap:4px;text-align:center}
.vy3-brand .vy3-logo-b{width:46px;height:60px}
.vy3-brand>div{align-items:center}
.vy3-brand b{display:flex;flex-direction:column;align-items:center;line-height:.92;font-size:40px;letter-spacing:.5px;filter:drop-shadow(0 3px 0 rgba(90,50,10,.55))}
.vy3-brand b span{font:inherit;color:inherit;text-align:center}
.vy3-brand>div>span{text-align:center;font-size:13px}
.vy3-go{min-height:64px;font-size:21px}
.vy3-tool small{bottom:-19px}
`;
    function css() { if (D.getElementById('vy3-css')) return; const s = D.createElement('style'); s.id = 'vy3-css'; s.textContent = CSS; D.head.appendChild(s); }
    const COIN_SVG = '<svg viewBox="0 0 24 24"><defs><radialGradient id="vy3cg" cx="35%" cy="30%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f5c542"/><stop offset="1" stop-color="#b9821b"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#vy3cg)"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#9a6a12" stroke-width="1.4" opacity=".6"/></svg>';
    const PASS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#9ad8ff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="rgba(154,216,255,.15)"/><circle cx="12" cy="10.5" r="3.6"/><path d="M8.4 10.5h7.2M12 6.9c1.4 1.6 1.4 5.6 0 7.2M12 6.9c-1.4 1.6-1.4 5.6 0 7.2M9 17.5h6"/></svg>';
    const GLOBE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>';

    /* =====================================================================
       open / close
       ===================================================================== */
    function layoutAll() {
        if (!ROOT || !st) return; const w = st.w, h = st.h, land = w / h > 1.15; ROOT.classList.toggle('land', land);
        let ws; if (land) ws = Math.min(w * .41 - 160, h - 330, 400); else ws = Math.min(w - 2 * 62 - 2 * 12 - 14, h * .34, 320);
        ROOT.style.setProperty('--ws', Math.max(170, Math.floor(ws)) + 'px');
        if (S.mode === 'play' && G.L) { layoutGrid(); layoutWheel(); }
        else if (S.mode === 'map') { const c = q('.vy3-mcard'); S.cardH = land || !c ? 0 : c.offsetHeight + 16; }
    }
    function onPop() { if (!S.open) return; S.fromPop = true; close(false); }
    function onKey(e) {
        if (!S.open) return; const k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (S.modal) { if (!S.modal._lock) closeModal(); } else if (S.mode === 'play') pauseM(); else close(true); return; }
        if (S.mode !== 'play' || G.busy || S.modal || (e.target && e.target.tagName === 'INPUT')) return;
        if (k === 'Enter') { e.preventDefault(); tapSubmit(); } else if (k === 'Backspace') { e.preventDefault(); G.sel.pop(); lastSel = '#'; drawSel(); } else if (k === ' ') { e.preventDefault(); shuffleW(); }
        else if (/^[a-zA-Z]$/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const ch = k.toUpperCase(), i = G.order.findIndex((c, j) => c === ch && !G.sel.includes(j)); if (i >= 0) { G.typed = true; G.sel.push(i); note(G.sel.length - 1); drawSel(); } }
    }
    function onClick(e) {
        const b = e.target.closest('[data-act]'); if (!b || !ROOT || !ROOT.contains(b) || b.disabled) return;
        const f = ACT[b.dataset.act]; if (!f) return; G3.sfx.unlock(); if (!/^(use|shuffle|tapSubmit|doSpin|claim|buy|sbuy)$/.test(b.dataset.act)) G3.sfx.tap(); f(b.dataset.a, b, e);
    }
    async function open(opts) {
        opts = opts || {}; if (S.open) return;
        if (!G3.glOk() || !data()) { try { if (typeof kgOpen === 'function') kgOpen('voyage'); } catch (e) { } return; }
        S.open = true; S.fromPop = false; S.mode = 'map'; S.flight = null; S.pend = null; S.modal = null; S.storm = 0; G.L = null; G.busy = false;
        css(); ROOT = G3.ui.root('g3-voyage', { a: '#ffb547', b: '#e07a1f', c: '#7ff5df', bg: '#03050c', label: 'Word Voyage' }); ROOT.classList.add('vy3');
        const doneL = G3.ui.loading(ROOT);
        S.prevPause = Wn.__spPause; Wn.__spPause = true;
        try { history.pushState({ g3: 'voyage' }, ''); } catch (e) { }
        addEventListener('popstate', onPop); addEventListener('keydown', onKey, true); S.offHide = G3.ui.onHide(() => { if (S.open && S.mode === 'play' && !S.modal && G.L && !G.busy) pauseM(); });
        try { await G3.load(); } catch (e) { }
        if (!S.open) return;
        if (!Wn.THREE || !Wn.THREE.WebGLRenderer) { close(false, true); try { if (typeof kgOpen === 'function') kgOpen('voyage'); } catch (e) { } return; }
        const host = D.createElement('div'); host.className = 'vy3-gl'; ROOT.appendChild(host);
        UI = D.createElement('div'); UI.className = 'vy3-ui'; ROOT.appendChild(UI);
        S.tag = D.createElement('div'); S.tag.className = 'vy3-tag'; ROOT.appendChild(S.tag);
        VEIL = D.createElement('div'); VEIL.className = 'vy3-veil'; ROOT.appendChild(VEIL);
        try { S.sel = curTrip(); init3D(host); } catch (e) { console.error(e); close(false, true); try { if (typeof kgOpen === 'function') kgOpen('voyage'); } catch (x) { } return; }
        if (R.low) ROOT.classList.add('low');
        const mk = (act, icon, label) => { const b = D.createElement('button'); b.className = 'g3-ib vy3-xb'; b.dataset.act = act; b.innerHTML = icon; b.setAttribute('aria-label', label); return b; };
        const w = W();
        TB = G3.ui.topbar(ROOT, [{ k: 'coins', icon: COIN_SVG, v: fmt(w.coins) }, { k: 'stamps', icon: PASS_SVG, v: '0/20' }], () => close(true), { extra: [mk('toMap', GLOBE_SVG, 'Back to the map'), mk('pause', G3.ui.ICON.pause, 'Pause')] });
        [['coins', () => shop(0), 'Coins and shop'], ['stamps', passport, 'Passport']].forEach(([k, fn, l]) => { const p = TB.pills[k].el; p.setAttribute('role', 'button'); p.tabIndex = 0; p.setAttribute('aria-label', l); p.onclick = () => { G3.sfx.tap(); fn(); }; p.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }; });
        ROOT.addEventListener('click', onClick);
        const cv = st.canvas; cv.addEventListener('pointerdown', gDown); cv.addEventListener('pointermove', gMove); cv.addEventListener('pointerup', gUp); cv.addEventListener('pointercancel', () => { S.drag = null; });
        layoutAll(); setWorld('globe'); routes();
        const t = TRIPS[S.sel]; viewTo(t.ll, true); R.V.lon -= 70; R.V.lat -= 12;
        renderMap(); layoutAll(); const P = globePlace(); R.cam.D.set(P.D * 2.4).to(P.D); R.cam.x.set(P.gx); R.cam.y.set(P.gy);
        doneL(); anim(q('.vy3-mcard'), RISE(), { delay: 200 });
        if (opts.daily) play('daily'); else if (opts.level != null) play(opts.level);
        else { ROOT.addEventListener('pointerdown', () => later(dailyReward, 2600), { once: true }); }
    }
    function close(fromUI, quiet) {
        if (!S.open) return; try { persist(); } catch (e) { } S.open = false;
        TM.forEach(clearTimeout); TM.clear(); IV.forEach(clearInterval); IV.clear(); hush();
        removeEventListener('popstate', onPop); removeEventListener('keydown', onKey, true); if (S.offHide) { S.offHide(); S.offHide = null; }
        try { if (st) { if (R) { st.scene.environment = R.envRoom; if (R.envSky) R.envSky.dispose(); if (R.hlTex) R.hlTex.dispose(); disposeDio(); (R.xtex || []).forEach((t) => t.dispose()); if (R.ripT) R.ripT.dispose(); if (R.leafT) R.leafT.dispose(); } st.dispose(); if (R && R.pm) R.pm.dispose(); } } catch (e) { console.error(e); }
        st = null; R = null; hlFor = null;
        if (ROOT) ROOT.remove(); ROOT = UI = TB = VEIL = null; S.modal = null; S.tag = null; S.flight = null; G.L = null; G.busy = false; S.mode = 'map';
        Wn.__spPause = S.prevPause;
        try { if (NAC) NAC.close(); } catch (e) { } NAC = null; NOUT = null;
        if (fromUI) { try { if (history.state && history.state.g3 === 'voyage') history.back(); } catch (e) { } }
        save(); try { if (typeof gmRender === 'function') gmRender(); } catch (e) { }
        if (!quiet) Wn.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'voyage' } }));
    }

    Wn.G3G = Wn.G3G || {};
    Wn.G3G.voyage = {
        open, close: () => close(true), root: '#g3-voyage',
        /* test hooks */
        _t: { S, G, W, submit, solveAll() { if (!G.L) return; G.L.words.forEach((o) => { if (!G.found.has(o.w)) submit(o.w); }); }, play, toMap, get st() { return st; } }
    };
})();
