/* ===== LunaRise Games 2.0 · Word Dash =====
   A realistic 3D metro run at golden hour: rails and sleepers, tunnels and open sky, trains,
   barriers and stations. Spell the target word by running through its glowing letter blocks in order.
   Content, rules, missions, levels, shop and saved progress are the same as the first Word Dash
   (state.user.kg.dash); only the look, motion and interface are new. Needs js/g3-kit.js + three.js. */
(function () {
    'use strict';
    if (window.G3G && window.G3G.dash) return;
    const W = window, D = document;

    /* ---------- words: emoji · English · Uzbek (kept exactly from the first version) ---------- */
    const WL = ("🐱 cat mushuk|🐶 dog it|🐮 cow sigir|🦊 fox tulki|🦉 owl boyqush|🐝 bee ari|🐜 ant chumoli|🐷 pig cho'chqa|🐔 hen tovuq|☀️ sun quyosh|🥚 egg tuxum|🍵 tea choy|🚌 bus avtobus|🚗 car mashina|🔑 key kalit|🛏️ bed karavot|🧢 cap kepka|🖊️ pen ruchka|📦 box quti|🗺️ map xarita|👁️ eye ko'z|👂 ear quloq|✋ hand qo'l|🦶 foot oyoq|🌙 moon oy|⭐ star yulduz|🐟 fish baliq|🐸 frog qurbaqa|🦆 duck o'rdak|🐻 bear ayiq|🦁 lion sher|🐺 wolf bo'ri|🐐 goat echki|🥛 milk sut|🎂 cake tort|🍚 rice guruch|🌳 tree daraxt|🌧️ rain yomg'ir|❄️ snow qor|🔥 fire olov|📖 book kitob|🚪 door eshik|⚽ ball to'p|🚢 ship kema|👃 nose burun|🔔 bell qo'ng'iroq|💡 lamp chiroq|💍 ring uzuk|🐦 bird qush|👑 king qirol|" +
        "🍎 apple olma|🍇 grapes uzum|🍑 peach shaftoli|🍒 cherry gilos|🥕 carrot sabzi|🧅 onion piyoz|🍅 tomato pomidor|🍞 bread non|🧀 cheese pishloq|🍯 honey asal|🍬 candy konfet|💧 water suv|🐴 horse ot|🐑 sheep qo'y|🐫 camel tuya|🐯 tiger yo'lbars|🐍 snake ilon|🐳 whale kit|🦈 shark akula|🐭 mouse sichqon|🐰 rabbit quyon|🐒 monkey maymun|🐢 turtle toshbaqa|🕷️ spider o'rgimchak|✏️ pencil qalam|📏 ruler chizg'ich|🪑 chair stul|⏰ clock soat|📱 phone telefon|🏠 house uy|🏫 school maktab|🚂 train poyezd|✈️ plane samolyot|🚀 rocket raketa|☁️ cloud bulut|🌸 flower gul|🏞️ river daryo|❤️ heart yurak|🦷 tooth tish|👄 mouth og'iz|🧦 socks paypoq|👟 shoes poyabzal|🧤 gloves qo'lqop|💵 money pul|🎵 music musiqa|👻 ghost arvoh|👸 queen malika|🍌 banana banan|🩺 doctor shifokor|🏝️ island orol|🌻 garden bog'|" +
        "🐘 elephant fil|🦒 giraffe jirafa|🐬 dolphin delfin|🐧 penguin pingvin|🦋 butterfly kapalak|🐊 crocodile timsoh|🍉 watermelon tarvuz|🍓 strawberry qulupnay|🥒 cucumber bodring|🍫 chocolate shokolad|✂️ scissors qaychi|💻 computer kompyuter|☂️ umbrella soyabon|👓 glasses ko'zoynak|🌈 rainbow kamalak|⚡ lightning chaqmoq|🚲 bicycle velosiped|🚁 helicopter vertolyot|🏥 hospital kasalxona|🎁 present sovg'a|🍳 kitchen oshxona|🐙 octopus sakkizoyoq|⛰️ mountain tog'|🥔 potato kartoshka|🧑‍🏫 teacher o'qituvchi|🐿️ squirrel olmaxon")
        .split('|').map(s => { const p = s.split(' '); return { em: p[0], en: p[1].toUpperCase(), uz: p.slice(2).join(' ') }; });
    const tierOf = w => w.en.length <= 4 ? 0 : w.en.length <= 6 ? 1 : 2;
    const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const CONF = { A: 'EOU', B: 'DP', C: 'KS', D: 'BT', E: 'AI', F: 'PV', G: 'JQ', H: 'NK', I: 'EY', J: 'G', K: 'CX', L: 'IT', M: 'NW', N: 'MH', O: 'AU', P: 'BQ', Q: 'OP', R: 'LN', S: 'CZ', T: 'DF', U: 'OV', V: 'WU', W: 'VM', X: 'KZ', Y: 'IJ', Z: 'SX' };
    /* shop data (ids kept from the first version, so old purchases carry over) */
    const SKINS = [
        { id: 'blue', n: 'Titan', price: 0, sk: 'titan', d: 'White and orange armour, red visor' },
        { id: 'alex', n: 'Alex', price: 300, kind: 'boy', d: 'Jacket, jeans and sneakers' },
        { id: 'ninja', n: 'Shadow', price: 250, sk: 'stealth', d: 'Black armour, cyan eyes' },
        { id: 'astro', n: 'Arctic', price: 400, sk: 'arctic', d: 'White armour, ice-blue glow' },
        { id: 'princess', n: 'Ruby', price: 600, sk: 'ruby', d: 'Deep red with gold light' },
        { id: 'dino', n: 'Jade', price: 900, sk: 'jade', d: 'Green armour, lime glow' },
        { id: 'gold', n: 'Golden', price: 2000, sk: 'gold', d: 'Solid gold. Pure style.' }
    ];
    const SK = {
        titan: { armor: '#ece6dc', dark: '#262a33', joint: '#3d434e', glow: '#ff5a3c', acc: '#ff8a3d' }, stealth: { armor: '#2a2e35', dark: '#111316', joint: '#30353d', glow: '#22d3ee' },
        arctic: { armor: '#e6ebf0', dark: '#4b5563', joint: '#8f99a6', glow: '#38bdf8' }, ruby: { armor: '#8f1630', dark: '#24090f', joint: '#4a1f29', glow: '#fde047' },
        jade: { armor: '#1f6b4a', dark: '#0d241a', joint: '#31503f', glow: '#a3e635' }, gold: { armor: '#c99a3a', dark: '#2e2410', joint: '#7c6430', glow: '#ffffff' }
    };
    const BOOSTS = [
        { id: 'shield', kind: 'use', ic: '🛡️', n: 'Shield start', d: 'Begin the run with a shield', p: 60, max: 20 },
        { id: 'magnet', kind: 'use', ic: '🧲', n: 'Magnet start', d: 'Begin the run with a coin magnet', p: 50, max: 20 },
        { id: 'x2', kind: 'use', ic: '💰', n: 'Double score start', d: '2× score for the first 30 seconds', p: 80, max: 20 },
        { id: 'heart', kind: 'use', ic: '💚', n: 'Extra save', d: 'One more second chance in a run', p: 90, max: 20 },
        { id: 'glass', kind: 'use', ic: '🔎', n: 'Word lens', d: 'The right letter glows for 3 words', p: 70, max: 20 }
    ];
    const POW = {
        magnet: { ic: '🧲', n: 'Coin magnet', base: 9, step: 2.5, col: '#e5383b' },
        jump: { ic: '👟', n: 'Super jump', base: 10, step: 2.5, col: '#22c3e6' },
        x2: { ic: '2×', n: '2× score', base: 12, step: 3, col: '#ffc62e' },
        shield: { ic: '🛡️', n: 'Shield', base: 18, step: 4, col: '#5b8cff' }
    };
    const UPC = [150, 300, 600, 1100, 1800];
    const MT = [
        { k: 'spell', run: 1, n: 'Spell {t} words in one run', t: l => 2 + Math.floor(l * .7) },
        { k: 'coins', n: 'Collect {t} coins', t: l => 150 + l * 75 },
        { k: 'jump', n: 'Jump over {t} hurdles', t: l => 8 + l * 4 },
        { k: 'roll', n: 'Roll under {t} barriers', t: l => 6 + l * 3 },
        { k: 'roof', n: 'Run {t} m on train roofs', t: l => 120 + l * 60 },
        { k: 'score', run: 1, n: 'Score {t} in one run', t: l => 2000 + l * 2500 },
        { k: 'dist', run: 1, n: 'Run {t} m in one run', t: l => 500 + l * 250 },
        { k: 'perfect', n: 'Spell {t} words with no mistakes', t: l => 2 + l },
        { k: 'power', n: 'Pick up {t} power-ups', t: l => 3 + l },
        { k: 'long', run: 1, n: 'Spell a word with {t} or more letters', t: l => Math.min(8, 4 + Math.floor(l / 2)) }
    ];
    const WLX = () => { try { if (W.LRMY && LRMY.on() && LRMY.dash().length >= 4) return LRMY.dash(); } catch (e) { } return WL; };

    /* ---------- world constants (same feel as the first version) ---------- */
    const LX = [-2.6, 0, 2.6], TOP = 3.05, RL = 7.2, CARL = 12, VIEW = 125, GRAV = 36, JV = 12, JV2 = 17.5, ROLL = .62, SEG = 24, NSEG = 8, BASE = 15, VMAX = 32;
    const TAU = Math.PI * 2;

    /* ---------- small utils ---------- */
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const lerp = (a, b, t) => a + (b - a) * t;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = a => a[(Math.random() * a.length) | 0];
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    function seeded(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
    const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const NF = (n) => { try { return Math.floor(n).toLocaleString('en-US'); } catch (e) { return String(Math.floor(n)); } };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const uzOf = (w) => { try { if (typeof W.lrgS === 'function') { const t = W.lrgS(w.en, w.uz); if (t) return String(t); } } catch (e) { } return w.uz; };
    const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    /* ---------- progress: state.user.kg.dash, same shape as before ---------- */
    function KDd() {
        try { if (typeof W.KD === 'function') return W.KD('dash'); } catch (e) { }
        let u = null; try { u = (typeof state !== 'undefined' && state) ? state.user : (W.state && W.state.user); } catch (e) { u = null; } // eslint-disable-line no-undef
        if (!u) { W.__kgMem = W.__kgMem || {}; u = W.__kgMem; }
        u.kg = u.kg || {}; u.kg.dash = u.kg.dash || {}; return u.kg.dash;
    }
    function Dd() {
        const d = KDd(); d.best = d.best || 0; d.bank = d.bank || 0; d.skins = d.skins || ['blue']; d.skin = d.skin || 'blue'; d.runs = d.runs || 0; d.inv = d.inv || {}; d.use = d.use || {};
        d.lvl = d.lvl || 0; d.up = d.up || {}; d.words = d.words || {}; d.tut = d.tut || 0;
        if (!d.ms || d.ms.lvl !== d.lvl) d.ms = { lvl: d.lvl, p: [0, 0, 0], done: [0, 0, 0] };
        return d;
    }
    function save() { try { if (typeof W.kgSave === 'function') { W.kgSave(); return; } } catch (e) { } try { if (typeof W.pfSave === 'function') W.pfSave(); } catch (e) { } }
    function points(n, label) {
        try { if (typeof W.kgPoints === 'function') { W.kgPoints(n, label); return; } } catch (e) { }
        try { const u = (typeof state !== 'undefined' && state) ? state.user : (W.state && W.state.user); if (u) { u.gamePts = (u.gamePts || 0) + Math.max(0, Math.round(n)); if (label && typeof W.pfFeed === 'function') W.pfFeed('game', label); } } catch (e) { } // eslint-disable-line no-undef
    }
    function streak(d) {
        try { if (typeof W.streakHit === 'function') return W.streakHit(d); } catch (e) { }
        const t = dayKey(); d.streak = d.streak || { d: '', n: 0 }; if (d.streak.d === t) return d.streak.n;
        const y = new Date(); y.setDate(y.getDate() - 1); const yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
        d.streak.n = d.streak.d === yk ? d.streak.n + 1 : 1; d.streak.d = t; return d.streak.n;
    }
    const dur = k => POW[k].base + POW[k].step * (Dd().up[k] || 0);

    /* ---------- voice: Heart clips first, English speech synthesis as fallback ---------- */
    let voiceOn = true;
    function tts(t) {
        try {
            const s = W.speechSynthesis; if (!s || !voiceOn) return; s.cancel();
            const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .95;
            const vs = s.getVoices ? s.getVoices() : []; const v = vs.find(x => /^en[-_]US/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)); if (v) u.voice = v;
            s.speak(u);
        } catch (e) { }
    }
    function speak(t) {
        if (!voiceOn) return;
        try { if (W.LRHV && typeof LRHV.speak === 'function') { Promise.resolve(LRHV.speak(t)).then(ok => { if (!ok && voiceOn) tts(t); }).catch(() => tts(t)); return; } } catch (e) { }
        tts(t);
    }
    function hush() { try { if (W.LRHV && LRHV.stop) LRHV.stop(); } catch (e) { } try { if (W.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } }

    /* ---------- HUD + menu styles (on top of the kit's glass look) ---------- */
    const CSS = `
#g3-dash{--g3a:#ff8a3d;--g3b:#e8541a;--g3c:#ffd166;background:#1a1220}
#g3-dash .g3-top{z-index:6}
#g3-dash .wd-hide{display:none!important}
.wd-tb{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:none;justify-content:space-between;padding:0 12px;pointer-events:none;z-index:4}.wd-tb.on{display:flex}.wd-tb button{pointer-events:auto;width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(255,255,255,.45);background:rgba(16,18,30,.5);color:#fff;display:grid;place-items:center;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.wd-tb button:active{transform:scale(.92)}.wd-tb .wd-svi{width:26px;height:26px}
.wd-tog{display:block;margin:12px auto 0;padding:10px 16px;min-height:44px;border-radius:99px;border:1.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:14px}
.wd-board.wd-under{opacity:0;transform:translate(-50%,-8px);transition:opacity .2s,transform .2s}
.wd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.wd-svi{width:22px;height:22px;flex:none;vertical-align:middle}
.wd-sign .em,.wd-ban .em,.wd-wl .em,.wd-q span{display:grid;place-items:center;flex:none;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffaf0,#f3e3c4 60%,#d9bf8e);box-shadow:inset 0 0 0 2px rgba(255,255,255,.7),inset 0 -3px 6px rgba(120,80,30,.25),0 0 0 2px #b8862e,0 4px 10px rgba(0,0,0,.35)}
.wd-sign .em{width:48px;height:48px;font-size:28px!important;margin:0 2px}.wd-sign .em.ic{color:#1f6f78}.wd-sign .em.ic .wd-svi{width:28px;height:28px}
.wd-wl .em{width:34px;height:34px;font-size:19px!important}.wd-q span{width:88px;height:88px;font-size:50px!important}
.wd-ban .em{width:60px;height:60px;font-size:36px!important}
.wd-ban b i{display:inline-block;font-style:normal}.wd-ban.on b i{animation:wdlb .5s cubic-bezier(.34,1.56,.64,1) both}@keyframes wdlb{0%{transform:translateY(14px) scale(.6);opacity:0}100%{transform:none;opacity:1}}
.wd-chip.ok::after,.wd-chip.no::after{position:absolute;left:auto;bottom:auto;right:-5px;top:-6px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:900;color:#fff;box-shadow:0 0 0 2px rgba(10,12,22,.8)}
.wd-chip.ok::after{content:'✓';background:#16a56f}.wd-chip.no::after{content:'✕';background:#d2264a}
.wd-x{position:absolute;z-index:6;pointer-events:none;font-size:40px;font-weight:950;color:#ff3a55;-webkit-text-stroke:2px #fff;paint-order:stroke fill;text-shadow:0 4px 14px rgba(0,0,0,.4);transform:translate(-50%,-50%)}
.wd-why{text-align:center;margin:-2px 0 8px;font-size:14px;font-weight:700;color:#ffd9a0}
.wd-dock button .wd-svi,.wd-dock svg{width:24px;height:24px}.wd-seg .wd-svi,.wd-seg svg{width:18px;height:18px;margin-right:6px}
.wd-ms>div>i .wd-svi{width:20px;height:20px}.wd-how i .wd-svi{width:22px;height:22px}.wd-gift .g .wd-svi{width:30px;height:30px;color:#ffd166}.wd-it i .wd-svi{width:30px;height:30px;color:#ffd166}
.wd-pw i .wd-svi{width:20px;height:20px}.wd-load button .wd-svi{width:26px;height:26px;color:#ffd166}
.wd-it em .cn,.wd-ms em .cn{display:inline-block;width:14px;height:14px;margin-right:4px;vertical-align:-2px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffcf3d 40%,#c98a00 100%)}

.wd-pill{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px 0 6px;border-radius:999px;background:rgba(14,16,26,.55);border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 20px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);font-weight:850;font-size:16px;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.wd-pill.co{padding-left:8px}
.wd-pill .cn{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffcf3d 40%,#c98a00 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 2px 6px rgba(201,138,0,.5)}
.wd-mx{min-width:34px;height:28px;padding:0 8px;border-radius:999px;display:grid;place-items:center;font-size:14px;font-weight:900;color:#1b1206;background:linear-gradient(180deg,#ffe08a,#ffb02e);box-shadow:0 2px 8px rgba(255,170,40,.45),inset 0 1px 0 rgba(255,255,255,.6)}
.wd-mx.hot{background:linear-gradient(180deg,#fff,#ffd34d);box-shadow:0 0 0 2px #fff6,0 0 18px #ffd34d}
.wd-board{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translateX(-50%);width:min(560px,calc(100% - 20px));display:flex;flex-direction:column;align-items:center;gap:0;pointer-events:none;z-index:4}
.wd-sign{display:flex;align-items:center;gap:10px;width:100%;padding:8px 8px 8px 12px;border-radius:22px;background:linear-gradient(180deg,rgba(18,22,36,.72),rgba(10,12,22,.62));border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 30px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4);transition-property:opacity,transform;transition-duration:260ms;transition-timing-function:cubic-bezier(.22,1,.36,1)}
.wd-sign .em{font-size:34px;line-height:1;width:44px;text-align:center;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}
.wd-sign .tx{flex:1;min-width:0;display:flex;flex-direction:column}
.wd-sign small{font-size:13px;font-weight:800;letter-spacing:.9px;text-transform:uppercase;color:#ffcf8a}
.wd-sign b{font-size:20px;font-weight:850;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wd-ib{pointer-events:auto;width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;border:0;color:#fff;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);cursor:pointer;transition-property:transform,background-color;transition-duration:150ms;transition-timing-function:ease-out}
.wd-ib:active{transform:scale(.92)}.wd-ib svg{width:20px;height:20px}
.wd-ib:focus-visible{outline:3px solid #9ad8ff;outline-offset:2px}
.wd-board.wait .wd-sign{opacity:.86}
.wd-board:not(.wait) .wd-sign{border-radius:22px 22px 18px 18px;position:relative;z-index:1}
.wd-chips{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;max-width:calc(100% - 28px);margin-top:-6px;padding:14px 10px 10px;border-radius:0 0 20px 20px;background:linear-gradient(180deg,rgba(10,12,22,.62),rgba(18,22,36,.72));border:1px solid rgba(255,255,255,.14);border-top:0;box-shadow:0 14px 30px rgba(0,0,0,.28);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4)}
.wd-chip{position:relative;width:40px;height:50px;border-radius:12px;display:grid;place-items:center;font-size:25px;font-weight:900;color:#fff;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.18);transition-property:transform,background-color,box-shadow,border-color;transition-duration:220ms;transition-timing-function:cubic-bezier(.22,1,.36,1)}
.wd-chip:empty::after{content:'';position:absolute;left:10px;right:10px;bottom:9px;height:3px;border-radius:3px;background:rgba(255,255,255,.4)}
.wd-chips.n7 .wd-chip,.wd-chips.n8 .wd-chip{width:34px;height:46px;font-size:22px}.wd-chips.n9 .wd-chip,.wd-chips.n10 .wd-chip{width:29px;height:42px;font-size:19px}
.wd-fly{position:absolute;z-index:6;pointer-events:none;width:44px;height:52px;border-radius:12px;display:grid;place-items:center;font-size:28px;font-weight:950;color:#2a1500;background:linear-gradient(180deg,#fff3c4,#ffbf3a);box-shadow:0 0 0 2px #fff8,0 0 30px rgba(255,190,60,.8);transform:translate(-50%,-50%)}
.wd-fly.mx{width:auto;height:30px;padding:0 10px;border-radius:99px;font-size:17px}
.wd-chip.nx{border-color:#ffd166;box-shadow:0 0 0 2px rgba(255,209,102,.35),0 0 18px rgba(255,190,80,.45);animation:wdnx 1.4s ease-in-out infinite}
.wd-chip.ok{background:linear-gradient(180deg,#2fd396,#119a6a);border-color:#8affd0;animation:wdok .5s cubic-bezier(.34,1.56,.64,1)}
.wd-chip.no{background:linear-gradient(180deg,#ff5a76,#c8213f);border-color:#ffb0bf;animation:wdno .42s cubic-bezier(.36,.07,.19,.97)}
.wd-chip.gh{color:rgba(255,255,255,.7)}
.wd-chips.done .wd-chip{background:linear-gradient(180deg,#ffe27a,#ffad1f);color:#2a1700;border-color:#fff3c2}
@keyframes wdnx{50%{box-shadow:0 0 0 2px rgba(255,209,102,.6),0 0 26px rgba(255,190,80,.7)}}
@keyframes wdok{0%{transform:scale(.7)}60%{transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes wdno{0%,100%{transform:none}16%,50%,83%{transform:translateX(-6px)}33%,66%{transform:translateX(6px)}}
.wd-pw{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;gap:8px;pointer-events:none;z-index:4}
.wd-pw div{display:flex;align-items:center;gap:8px;height:38px;padding:0 12px 0 8px;border-radius:999px;background:rgba(14,16,26,.6);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-weight:900}
.wd-pw i{font-style:normal;font-size:18px;width:24px;text-align:center}
.wd-pw u{display:block;width:70px;height:6px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden}
.wd-pw s{display:block;height:100%;background:var(--c);transform-origin:left;border-radius:inherit}
.wd-hint{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);transform:translate(-50%,12px);display:flex;align-items:center;gap:10px;padding:10px 18px 10px 12px;border-radius:999px;background:rgba(14,16,26,.7);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:800;font-size:16px;opacity:0;transition:opacity 220ms ease-out,transform 420ms cubic-bezier(.34,1.56,.64,1);pointer-events:none;white-space:nowrap;z-index:4}
.wd-hint.on{opacity:1;transform:translate(-50%,0)}
.wd-hint .ar{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#ffb35c,#f06d22);font-size:17px;font-style:normal}
.wd-hint .ar.up{animation:wdup 1s ease-in-out infinite}.wd-hint .ar.down{animation:wddn 1s ease-in-out infinite}.wd-hint .ar.left{animation:wdlf 1s ease-in-out infinite}.wd-hint .ar.right{animation:wdrt 1s ease-in-out infinite}
@keyframes wdup{50%{transform:translateY(-5px)}}@keyframes wddn{50%{transform:translateY(5px)}}@keyframes wdlf{50%{transform:translateX(-5px)}}@keyframes wdrt{50%{transform:translateX(5px)}}
.wd-ban{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translate(-50%,0) scale(.7);overflow:hidden;display:flex;align-items:center;gap:14px;padding:14px 20px 14px 16px;border-radius:26px;background:linear-gradient(180deg,rgba(30,36,58,.88),rgba(14,18,30,.9));border:1px solid rgba(255,214,120,.4);box-shadow:0 24px 60px rgba(0,0,0,.45),0 0 40px rgba(255,180,60,.25);opacity:0;pointer-events:none;transition:opacity 200ms ease-out,transform 520ms cubic-bezier(.34,1.56,.64,1);z-index:5;white-space:nowrap}
.wd-ban.on{opacity:1;transform:translate(-50%,0) scale(1)}
.wd-ban::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,240,200,.45) 50%,transparent 65%);transform:translateX(-110%);pointer-events:none}
.wd-ban.on::after{animation:wdsw 900ms 180ms cubic-bezier(.4,0,.2,1)}@keyframes wdsw{to{transform:translateX(110%)}}
.wd-ban b{background:linear-gradient(180deg,#fff,#ffd98a);-webkit-background-clip:text;background-clip:text;color:transparent}
.wd-ban .em{font-size:44px}.wd-ban b{display:block;font-size:30px;font-weight:900;letter-spacing:2px}.wd-ban small{display:block;color:rgba(255,255,255,.7);font-size:14px;font-weight:700}
.wd-ban em{font-style:normal;font-size:26px;font-weight:900;color:#ffd166;margin-left:6px}
.wd-chase{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 10px rgba(255,40,60,.0);transition:box-shadow 300ms;z-index:3}
.wd-chase.on{animation:wdch .9s ease-in-out infinite}
@keyframes wdch{50%{box-shadow:inset 0 0 120px 24px rgba(255,40,60,.45)}}
.wd-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:7;transition:opacity 500ms ease-out}
.wd-flash.on{opacity:.75;transition:none}
.wd-flash.red{background:radial-gradient(ellipse 80% 75% at 50% 50%,rgba(255,40,60,0) 55%,rgba(255,30,55,.35))}.wd-flash.red.on{opacity:1}
.wd-speed{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 55%,transparent 60%,rgba(255,240,220,.10));opacity:0;transition:opacity 400ms;z-index:2}
.wd-speed.on{opacity:1}
/* menu */
.wd-menu{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 64px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);pointer-events:none;z-index:4;opacity:0;transition:opacity 300ms ease-out}
.wd-menu.on{opacity:1}
.wd-menu>*{pointer-events:auto}
.wd-mt{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.wd-lv{display:flex;align-items:center;gap:10px;padding:6px 14px 6px 6px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(14,16,26,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;font:inherit;cursor:pointer;text-align:left;min-height:52px;transition-property:transform;transition-duration:150ms}
.wd-lv:active{transform:scale(.96)}
.wd-lv svg{width:42px;height:42px;flex:none}.wd-lv .bg{fill:none;stroke:rgba(255,255,255,.16);stroke-width:4}.wd-lv .fg{fill:none;stroke:#ffd166;stroke-width:4;stroke-linecap:round;transform:rotate(-90deg);transform-origin:20px 20px}
.wd-lv text{fill:#fff;font-weight:900;font-size:15px;text-anchor:middle}
.wd-lv small{display:block;font-size:12px;color:rgba(255,255,255,.65);font-weight:700}.wd-lv b{display:block;font-size:16px;font-weight:850;font-variant-numeric:tabular-nums}
.wd-bank{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 10px;border-radius:999px;background:rgba(14,16,26,.55);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:900;font-size:17px;font-variant-numeric:tabular-nums}
.wd-bank .cn{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffcf3d 40%,#c98a00 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}
.wd-mb{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(520px,100%);margin:0 auto}
.wd-logo{text-align:center;margin-top:18px}
.wd-logo h1{margin:0;font-size:clamp(50px,13.5vw,84px);line-height:.88;font-weight:950;letter-spacing:-2px;font-style:italic;text-transform:uppercase;background:linear-gradient(100deg,transparent 42%,rgba(255,255,255,.95) 50%,transparent 58%) no-repeat,linear-gradient(180deg,#fffaf0 8%,#ffd27a 52%,#ff8a3d 92%);background-size:260% 100%,100% 100%;background-position:160% 0,0 0;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #6a2408) drop-shadow(0 12px 26px rgba(0,0,0,.5));animation:wdsh 4.2s 1s ease-in-out infinite}
@keyframes wdsh{0%,55%{background-position:160% 0,0 0}100%{background-position:-60% 0,0 0}}
.wd-logo .ln{display:flex;justify-content:center;margin:8px 0 8px}.wd-logo .ln svg{width:190px;height:16px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
.wd-logo p{display:inline-block;margin:0;padding:5px 14px;border-radius:99px;background:rgba(20,14,24,.45);color:#fff;font-weight:750;font-size:15px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.wd-load{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.wd-load button{position:relative;width:52px;height:52px;border-radius:16px;border:0;font-size:24px;color:#fff;background:rgba(14,16,26,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);opacity:.55;cursor:pointer;transition-property:transform,opacity,box-shadow;transition-duration:160ms}
.wd-load button.on{opacity:1;box-shadow:inset 0 0 0 2px #ffd166,0 0 18px rgba(255,209,102,.35)}
.wd-load button:active{transform:scale(.92)}
.wd-load em{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#ffd166;color:#241500;font-size:12px;font-weight:900;font-style:normal;display:grid;place-items:center}
.wd-play{width:100%;min-height:64px;font-size:21px!important;letter-spacing:.4px;border-radius:22px!important}
.wd-play:not(:active){animation:wdbr 1.6s ease-in-out infinite}
@keyframes wdbr{50%{transform:scale(1.04)}}
#g3-dash button:focus:not(:focus-visible){outline:none}.wd-end .g3-stars i:not(.on){transform:scale(.78);opacity:.6}.wd-end .g3-stars i:nth-child(2):not(.on){transform:translateY(-12px) scale(.86)}#g3-dash .g3-btn.pri:focus-visible{outline:2px solid rgba(255,255,255,.9);outline-offset:3px}
.wd-dock{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%}
.wd-dock button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:64px;border-radius:18px;border:0;color:#fff;font:inherit;font-size:13px;font-weight:800;background:rgba(14,16,26,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 8px 20px rgba(0,0,0,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);cursor:pointer;transition-property:transform,background-color;transition-duration:150ms}
.wd-dock button:active{transform:scale(.95)}.wd-dock svg{width:24px;height:24px}
.wd-dock u{position:absolute;right:8px;top:6px;text-decoration:none;font-size:13px;font-weight:900;padding:1px 6px;border-radius:9px;background:#ffd166;color:#241500}
@media (orientation:landscape) and (min-width:900px){
 .wd-menu{flex-direction:row;align-items:flex-end;padding-left:28px;padding-right:28px}
 .wd-mt{position:absolute;left:28px;right:28px;top:calc(env(safe-area-inset-top,0px) + 64px)}
 .wd-mb{margin:0 0 0 auto;width:440px}
 .wd-logo{position:absolute;left:44px;top:calc(env(safe-area-inset-top,0px) + 150px);text-align:left;margin:0}.wd-logo .ln{justify-content:flex-start}.wd-logo h1{font-size:clamp(64px,7.4vw,104px)}.wd-logo p{font-size:17px}
}
/* panels */
.wd-sheet{position:absolute;inset:0;display:grid;place-items:center;padding:16px;background:radial-gradient(120% 80% at 50% 0%,rgba(20,24,40,.35),rgba(3,5,10,.72));backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;transition:opacity 240ms ease-out;z-index:8}
.wd-sheet.on{opacity:1}
.wd-card{width:min(560px,100%);max-height:calc(100% - 8px);overflow:auto;overscroll-behavior:contain;padding:22px 18px 18px;border-radius:30px;background:linear-gradient(180deg,rgba(32,36,58,.92),rgba(14,16,28,.94));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.14);transform:translateY(22px) scale(.97);opacity:0;transition:transform 480ms cubic-bezier(.34,1.56,.64,1),opacity 220ms ease-out;scrollbar-width:thin}
.wd-sheet.on .wd-card{transform:none;opacity:1}
.wd-card h2:focus{outline:none}.wd-card h2{margin:2px 0 6px;font-size:26px;font-weight:900;letter-spacing:-.3px;text-align:center;text-wrap:balance}
.wd-card p.sub{margin:0 0 14px;text-align:center;color:rgba(255,255,255,.7);font-size:15px;line-height:1.45;text-wrap:pretty}
.wd-card .g3-row{margin-top:14px}
.wd-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);margin:10px 0}
.wd-seg button{min-height:44px;border:0;border-radius:12px;background:transparent;color:rgba(255,255,255,.75);font:inherit;font-weight:800;font-size:14px;cursor:pointer;transition-property:background-color,color;transition-duration:160ms}
.wd-seg button.on{background:rgba(255,255,255,.14);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
.wd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.wd-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 10px 10px;border-radius:20px;border:0;color:#fff;font:inherit;text-align:center;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);cursor:pointer;transition-property:transform,box-shadow,background-color;transition-duration:150ms}
.wd-it:active{transform:scale(.96)}
.wd-it.on{box-shadow:inset 0 0 0 2px #5ef0c3,0 0 20px rgba(94,240,195,.2)}
.wd-it.poor{opacity:.62}.wd-it.lock{opacity:.55}
.wd-it i{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;font-size:28px;font-style:normal;background:rgba(255,255,255,.08)}
.wd-it i.pic{width:84px;height:84px;border-radius:20px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 8px 18px rgba(0,0,0,.3)}
.wd-it b{font-size:15px;font-weight:850}.wd-it small{font-size:12px;color:rgba(255,255,255,.62);line-height:1.3;min-height:30px;text-wrap:pretty}
.wd-it em{font-style:normal;margin-top:2px;padding:4px 12px;border-radius:99px;background:rgba(255,209,102,.16);color:#ffd166;font-weight:900;font-size:13px;font-variant-numeric:tabular-nums}
.wd-it.on em{background:rgba(94,240,195,.16);color:#5ef0c3}
.wd-it u{position:absolute;right:8px;top:8px;text-decoration:none;font-size:12px;font-weight:900;padding:2px 7px;border-radius:9px;background:#ffd166;color:#241500}.wd-it u.z{background:rgba(255,255,255,.12);color:rgba(255,255,255,.6)}
.wd-gift{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 14px 8px 10px;border-radius:18px;border:0;color:#fff;font:inherit;text-align:left;cursor:pointer;background:linear-gradient(90deg,rgba(255,138,61,.28),rgba(255,209,102,.18));box-shadow:inset 0 0 0 1px rgba(255,209,102,.35)}
.wd-gift.off{background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);opacity:.7}
.wd-gift span.g{font-size:28px}.wd-gift b{display:block;font-weight:850}.wd-gift small{color:rgba(255,255,255,.65)}.wd-gift em{margin-left:auto;font-style:normal;font-weight:900;color:#ffd166}
.wd-bal{display:flex;justify-content:center;margin:-2px 0 8px}
.wd-note{font-size:13px;color:rgba(255,255,255,.6);text-align:center;margin:4px 0 10px;text-wrap:pretty}
.wd-ms{display:flex;flex-direction:column;gap:8px;text-align:left}
.wd-ms>div{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.wd-ms>div.ok{box-shadow:inset 0 0 0 1px rgba(94,240,195,.45);background:rgba(94,240,195,.08)}
.wd-ms>div>i{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-style:normal;font-weight:900;background:rgba(255,255,255,.08);flex:none}
.wd-ms>div.ok>i{background:#22c58b}
.wd-ms span{flex:1;min-width:0}.wd-ms b{display:block;font-size:14px;font-weight:800;text-wrap:pretty}
.wd-ms .g3-bar{margin:6px 0 4px;height:6px}
.wd-ms small{font-size:12px;color:rgba(255,255,255,.6);font-variant-numeric:tabular-nums}
.wd-ms em{font-style:normal;font-weight:900;font-size:13px;color:#ffd166;white-space:nowrap}
.wd-how{display:flex;flex-direction:column;gap:8px;text-align:left}
.wd-how div{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05)}
.wd-how i{width:40px;height:40px;flex:none;border-radius:12px;display:grid;place-items:center;font-style:normal;font-size:20px;font-weight:900;background:rgba(255,138,61,.18);color:#ffc48a}
.wd-how b{display:block;font-size:15px}.wd-how span{font-size:13px;color:rgba(255,255,255,.7);line-height:1.4;text-wrap:pretty}
.wd-fine{font-size:12px;color:rgba(255,255,255,.5);text-align:center;margin:10px 0 0}
.wd-q{display:flex;flex-direction:column;align-items:center;gap:4px;margin:6px 0 14px}
.wd-q span{font-size:56px;line-height:1.1}.wd-q b{font-size:24px;font-weight:900}
.wd-opts{display:grid;gap:10px}
.wd-tmw{display:flex;align-items:center;gap:10px;margin:14px 0 4px}.wd-tmw .wd-tm{flex:1;margin:0}.wd-tn{min-width:28px;text-align:center;font-size:22px;font-weight:950;font-variant-numeric:tabular-nums;color:#ffd166}
.wd-tmw.low .wd-tn{color:#ff6b7d;animation:wdpl .5s ease-in-out infinite}.wd-tmw.low .wd-tm s{background:linear-gradient(90deg,#ff3a55,#ff8a8a)}@keyframes wdpl{50%{transform:scale(1.25)}}
.wd-pop .wd-card{transform:translateY(70px) scale(.9)}
.wd-end .g3-stars{gap:4px;margin:0 0 6px}.wd-end .g3-stars i{width:68px;height:68px}.wd-end .g3-stars i:nth-child(2){transform:translateY(-10px) scale(.4)}.wd-end .g3-stars i:nth-child(2).on{transform:translateY(-12px) scale(1.12)}.wd-end .g3-stars i.on{animation:wdst .55s cubic-bezier(.34,1.56,.64,1)}@keyframes wdst{0%{scale:.3;rotate:-25deg}70%{scale:1.2}100%{scale:1;rotate:0deg}}
.wd-big.best{background:linear-gradient(180deg,#fff,#ffcf5a);-webkit-background-clip:text;background-clip:text;color:transparent}
.wd-tm{height:8px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin:14px 0 4px}
.wd-tm s{display:block;height:100%;background:linear-gradient(90deg,#ff8a3d,#ffd166);transform-origin:left;border-radius:inherit}
.wd-big{font-size:54px;font-weight:950;text-align:center;font-variant-numeric:tabular-nums;letter-spacing:-1px;line-height:1;margin:4px 0}
.wd-sub2{text-align:center;color:rgba(255,255,255,.65);font-size:14px;font-weight:700;margin-bottom:12px;font-variant-numeric:tabular-nums}
.wd-new{display:inline-block;margin-left:8px;padding:3px 10px;border-radius:99px;background:linear-gradient(180deg,#ffe27a,#ffb01f);color:#2a1700;font-size:12px;font-weight:900;vertical-align:middle}
.wd-wl{display:flex;flex-direction:column;gap:6px;margin:4px 0 12px}
.wd-wl div{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.05)}
.wd-wl .em{font-size:24px}.wd-wl b{font-weight:850;font-size:16px}.wd-wl small{color:rgba(255,255,255,.6);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wd-wl i{font-style:normal;color:#ffc62e;letter-spacing:1px;white-space:nowrap}.wd-wl i s{text-decoration:none;color:rgba(255,255,255,.2)}
.wd-lab{font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.55);margin:8px 0 8px;text-align:left}
.wd-card .g3-stats{text-align:center}
.wd-end .wd-card{display:flex;flex-direction:column;overflow:hidden;padding-bottom:16px}.wd-scr{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:22px 2px 18px;margin:-22px -2px 0;-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 26px),transparent);scrollbar-width:thin}.wd-end .wd-card>.g3-row{flex:none;margin-top:8px}
.wd-none{text-align:center;color:rgba(255,255,255,.65);font-size:14px;margin:0 0 12px;text-wrap:pretty}
@media (prefers-reduced-motion:reduce){.wd-play:not(:active){animation:none}.wd-chip.nx{animation:none}.wd-card{transition:opacity 150ms}.wd-ban{transition:opacity 150ms}}
@media (max-height:620px){.wd-board{top:calc(env(safe-area-inset-top,0px) + 56px)}.wd-sign .em{font-size:28px}.wd-chip{height:38px}}
`;
    const SVP = {
        shield: '<path d="M12 3l7 3v5.2c0 4.4-3 8-7 9.8-4-1.8-7-5.4-7-9.8V6z" fill="currentColor" fill-opacity=".25"/><path d="M12 3l7 3v5.2c0 4.4-3 8-7 9.8-4-1.8-7-5.4-7-9.8V6z"/><path d="M9 12l2 2 4-4"/>',
        magnet: '<path d="M6 4h4v7a2 2 0 004 0V4h4v7a6 6 0 01-12 0z" fill="currentColor" fill-opacity=".25"/><path d="M6 4h4v7a2 2 0 004 0V4h4v7a6 6 0 01-12 0z"/><path d="M6 8h4M14 8h4"/>',
        x2: '<rect x="3" y="5" width="18" height="14" rx="5" fill="currentColor" fill-opacity=".2"/><path d="M7 10l4 4M11 10l-4 4M14 10.2a1.9 1.9 0 013.6.8c0 1.4-3.6 2.6-3.6 3h3.8"/>',
        heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.4a4.2 4.2 0 017.5 2.4C19.5 15.4 12 20 12 20z" fill="currentColor" fill-opacity=".25"/><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.4a4.2 4.2 0 017.5 2.4C19.5 15.4 12 20 12 20z"/>',
        lens: '<circle cx="10.5" cy="10.5" r="6" fill="currentColor" fill-opacity=".2"/><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8.5 8.5a3 3 0 013-1"/>',
        jump: '<path d="M12 3l6 7h-3.5v5h-5v-5H6z" fill="currentColor" fill-opacity=".25"/><path d="M12 3l6 7h-3.5v5h-5v-5H6z"/><path d="M7 20h10"/>',
        target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
        gift: '<rect x="4" y="9" width="16" height="11" rx="2" fill="currentColor" fill-opacity=".2"/><rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
        bolt: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z" fill="currentColor" fill-opacity=".25"/><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
        up: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".2"/><path d="M12 17V7M7.5 11.5L12 7l4.5 4.5"/>',
        train: '<rect x="5" y="3" width="14" height="14" rx="4" fill="currentColor" fill-opacity=".2"/><rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 10h14M9 14h.01M15 14h.01M8 21l2-4M16 21l-2-4"/>',
        drone: '<rect x="8" y="10" width="8" height="5" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M8 12H4M16 12h4M4 8.5h0"/><ellipse cx="4" cy="9" rx="3" ry="1"/><ellipse cx="20" cy="9" rx="3" ry="1"/><path d="M4 9v3M20 9v3M10 17.5h4"/>',
        letters: '<path d="M3 18l4.5-12L12 18M4.7 14h5.6"/><path d="M15 11.5a2.8 2.8 0 015.5.5v6M20.5 14.5c-2 0-5 .2-5 2 0 2.2 4 1.8 5-.5"/>',
        swap: '<path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5"/>',
        check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
        star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>'
    };
    const svi = (k) => `<svg class="wd-svi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVP[k] || ''}</svg>`;
    const BIC = { shield: 'shield', magnet: 'magnet', x2: 'x2', heart: 'heart', glass: 'lens', jump: 'jump' };
    const CNI = '<span class="cn" aria-hidden="true"></span>';
    const ICO = {
        say: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
        skip: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5.5v13a1 1 0 001.6.8l8.4-6.5a1 1 0 000-1.6L6.6 4.7A1 1 0 005 5.5z"/><rect x="16.5" y="5" width="2.6" height="14" rx="1.2"/></svg>',
        bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="4"/><path d="M12 3v4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
        target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
        cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.3 11h10.2l2-8H6.3"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/></svg>',
        help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 015 .9c0 1.7-2.5 2.3-2.5 3.8M12 17h.01"/></svg>'
    };
    function css() { if (D.getElementById('wd-css')) return; const s = D.createElement('style'); s.id = 'wd-css'; s.textContent = CSS; D.head.appendChild(s); }

    /* =====================================================================
       3D world: textures, materials, shared geometry, pooled track segments
       ===================================================================== */
    let T3 = null, st = null, scene = null, cam = null, LOW = false, HIGH = false;
    let owned = [];
    const own = (x) => { owned.push(x); return x; };
    const cnv = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; };
    function ctex(c, rep, rx, ry) {
        const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = HIGH ? 8 : 4;
        if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx); }
        return own(t);
    }
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    function speckle(x, w, h, n, a0, a1, light) {
        for (let i = 0; i < n; i++) { const k = Math.random(); x.fillStyle = light ? `rgba(255,255,255,${(a0 + k * (a1 - a0)).toFixed(3)})` : `rgba(0,0,0,${(a0 + k * (a1 - a0)).toFixed(3)})`; const s = 1 + Math.random() * 2; x.fillRect(Math.random() * w, Math.random() * h, s, s); }
    }
    function blots(x, w, h, n, col, r0, r1) {
        for (let i = 0; i < n; i++) { const cx = Math.random() * w, cy = Math.random() * h, r = r0 + Math.random() * (r1 - r0), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    }
    /* glass pane with a warm interior and a diagonal reflection */
    function glass(x, a, b, w, h, r, warm) {
        const g = x.createLinearGradient(a, b, a, b + h); g.addColorStop(0, warm ? '#6b5a58' : '#3a4656'); g.addColorStop(.35, warm ? '#2c2f3a' : '#1d2632'); g.addColorStop(1, '#0b0f15');
        x.fillStyle = g; rr(x, a, b, w, h, r); x.fill(); x.save(); rr(x, a, b, w, h, r); x.clip();
        x.fillStyle = 'rgba(255,214,170,.16)'; x.beginPath(); x.moveTo(a + w * .15, b); x.lineTo(a + w * .42, b); x.lineTo(a + w * .12, b + h); x.lineTo(a - w * .15, b + h); x.fill();
        x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(a, b, w, h * .12); x.restore();
    }

    const TX = {};
    function makeTextures() {
        /* gravel ballast */
        let c = cnv(256, 256), x = c.getContext('2d');
        x.fillStyle = '#5d564e'; x.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1500; i++) {
            const r = 1.5 + Math.random() * 3.4, cx = Math.random() * 256, cy = Math.random() * 256, k = 60 + Math.random() * 110, gr = x.createRadialGradient(cx - r * .35, cy - r * .35, .4, cx, cy, r);
            gr.addColorStop(0, `rgb(${k + 50 | 0},${k + 44 | 0},${k + 36 | 0})`); gr.addColorStop(1, `rgb(${k * .45 | 0},${k * .42 | 0},${k * .38 | 0})`); x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy, r, r * (.55 + Math.random() * .45), Math.random() * 3, 0, TAU); x.fill();
        }
        blots(x, 256, 256, 26, 'rgba(60,34,18,.18)', 8, 26);
        TX.gravel = ctex(c, true);
        /* concrete */
        c = cnv(256, 256); x = c.getContext('2d'); x.fillStyle = '#a7a49e'; x.fillRect(0, 0, 256, 256);
        blots(x, 256, 256, 40, 'rgba(70,64,58,.12)', 10, 40); speckle(x, 256, 256, 2600, .03, .12); speckle(x, 256, 256, 900, .03, .1, true);
        TX.conc = ctex(c, true);
        /* asphalt street */
        c = cnv(256, 256); x = c.getContext('2d'); x.fillStyle = '#34343a'; x.fillRect(0, 0, 256, 256);
        speckle(x, 256, 256, 4200, .04, .18); speckle(x, 256, 256, 1500, .03, .1, true); blots(x, 256, 256, 18, 'rgba(0,0,0,.2)', 12, 40);
        TX.asph = ctex(c, true);
        /* tunnel concrete panels with grime near the floor */
        c = cnv(256, 256); x = c.getContext('2d'); let g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8d8a85'); g.addColorStop(1, '#6f6a64'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
        speckle(x, 256, 256, 3000, .03, .12); blots(x, 256, 256, 22, 'rgba(40,30,22,.16)', 10, 50);
        x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 0, 256, 3); x.fillRect(0, 0, 3, 256); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 3, 256, 2); x.fillRect(3, 0, 2, 256);
        TX.tun = ctex(c, true);
        /* platform tiles */
        c = cnv(256, 256); x = c.getContext('2d'); x.fillStyle = '#c9c4bb'; x.fillRect(0, 0, 256, 256);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = 190 + Math.random() * 22 | 0; x.fillStyle = `rgb(${v},${v - 4},${v - 10})`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
        speckle(x, 256, 256, 1600, .02, .08);
        TX.plat = ctex(c, true);
        /* hazard stripes */
        c = cnv(128, 128); x = c.getContext('2d'); x.fillStyle = '#f2b616'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#16181c';
        for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 32 + 128, 128); x.lineTo(i * 64 + 128, 128); x.fill(); }
        speckle(x, 128, 128, 500, .03, .12);
        TX.hz = ctex(c, true);
        /* barrier boards: red and white chevrons (k=1 adds a 'duck' arrow) */
        TX.board = [0, 1].map(k => {
            const c2 = cnv(512, 128), y = c2.getContext('2d'); y.fillStyle = '#f4f4f2'; y.fillRect(0, 0, 512, 128); y.fillStyle = '#d8212f';
            for (let i = -1; i < 9; i++) { y.beginPath(); y.moveTo(i * 72, 128); y.lineTo(i * 72 + 36, 128); y.lineTo(i * 72 + 36 + 102, 0); y.lineTo(i * 72 + 102, 0); y.fill(); }
            if (k) { y.fillStyle = '#ffffff'; rr(y, 196, 10, 120, 108, 18); y.fill(); y.fillStyle = '#d8212f'; y.beginPath(); y.moveTo(220, 34); y.lineTo(292, 34); y.lineTo(256, 96); y.fill(); }
            speckle(y, 512, 128, 900, .02, .08);
            return ctex(c2);
        });
        /* ramp: steel grating with yellow edges */
        c = cnv(256, 256); x = c.getContext('2d'); x.fillStyle = '#7d848c'; x.fillRect(0, 0, 256, 256);
        for (let j = 6; j < 256; j += 16) for (let i = 36 + ((j / 16) % 2) * 8; i < 220; i += 16) { x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(i, j, 9, 3); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i, j + 3, 9, 2); }
        [[0, 30], [226, 30]].forEach(([a, ww]) => { x.fillStyle = '#f2b616'; x.fillRect(a, 0, ww, 256); x.fillStyle = '#16181c'; for (let j = -40; j < 256; j += 40) { x.beginPath(); x.moveTo(a, j); x.lineTo(a + ww, j + 20); x.lineTo(a + ww, j + 40); x.lineTo(a, j + 20); x.fill(); } });
        TX.ramp = ctex(c, true);
        /* soft round glow + contact shadow */
        c = cnv(128, 128); x = c.getContext('2d'); g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
        TX.glow = ctex(c);
        c = cnv(64, 64); x = c.getContext('2d'); g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
        TX.blob = ctex(c);
        /* mystery box */
        c = cnv(128, 128); x = c.getContext('2d'); g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#9a5cff'); g.addColorStop(1, '#4219b8'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
        x.strokeStyle = '#ffc62e'; x.lineWidth = 9; x.strokeRect(6, 6, 116, 116); x.fillStyle = '#fff'; x.font = '900 86px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 64, 70);
        TX.box = ctex(c);
        /* facades: 4 window columns x 16 floors (64 m) per repeat, ground floor = shopfronts.
           map = colour, emissive = lit windows, rough = glass is glossy (reflects the sunset env), walls are matte.
           The top strip (never on a wall) holds two flat swatches for cornices / roof props. */
        TX.fac = []; TX.facE = []; TX.facR = [];
        const FAC = [
            { base: '#94503a', trim: '#e6dccb', kind: 'brick', aw: ['#c8323a', '#f4efe6'] },
            { base: '#dcc9a6', trim: '#f5ecda', kind: 'arch', aw: ['#2a6e58', '#f2eadb'] },
            { base: '#3b5873', trim: '#9fb6c9', kind: 'glass', aw: ['#1f2a36', '#46657f'] },
            { base: '#aaa69f', trim: '#d9d6d0', kind: 'balc', aw: ['#e08a1e', '#fff3dc'] },
            { base: '#bd6c45', trim: '#f0e2cc', kind: 'shut', aw: ['#2f5fa8', '#f1ede4'] }
        ];
        FAC.forEach((F) => {
            const a = cnv(256, 1024), b = cnv(256, 1024), r = cnv(256, 1024), xa = a.getContext('2d'), xb = b.getContext('2d'), xr = r.getContext('2d');
            xa.fillStyle = F.base; xa.fillRect(0, 0, 256, 1024); xb.fillStyle = '#000'; xb.fillRect(0, 0, 256, 1024); xr.fillStyle = F.kind === 'glass' ? '#5a5a5a' : '#e8e8e8'; xr.fillRect(0, 0, 256, 1024);
            if (F.kind === 'brick') { for (let j = 0; j < 1024; j += 8) { xa.fillStyle = 'rgba(0,0,0,.13)'; xa.fillRect(0, j, 256, 1); for (let i = (j / 8 % 2) * 8; i < 256; i += 16) xa.fillRect(i, j, 1, 8); } for (let i = 0; i < 260; i++) { xa.fillStyle = `rgba(${Math.random() < .5 ? '255,220,190' : '60,20,10'},${(.04 + Math.random() * .08).toFixed(2)})`; xa.fillRect((Math.random() * 16 | 0) * 16, (Math.random() * 128 | 0) * 8, 16, 8); } }
            speckle(xa, 256, 1024, 5000, .02, .08); blots(xa, 256, 1024, 30, 'rgba(0,0,0,.08)', 20, 70);
            /* dirt streaks under sills */
            const win = (wx, wy, ww, wh, arch) => {
                const lit = Math.random() < (F.kind === 'glass' ? .12 : .16);
                const path = (x) => { x.beginPath(); if (arch) { x.moveTo(wx, wy + wh); x.lineTo(wx, wy + ww / 2); x.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); x.lineTo(wx + ww, wy + wh); x.closePath(); } else x.rect(wx, wy, ww, wh); };
                if (lit) {
                    const hue = Math.random() < .8 ? ['#ffd59a', '#ffa955'] : ['#e6f3ff', '#a8ccff'];
                    let gg = xa.createLinearGradient(0, wy, 0, wy + wh); gg.addColorStop(0, hue[0]); gg.addColorStop(1, hue[1]); xa.fillStyle = gg; path(xa); xa.fill();
                    gg = xb.createLinearGradient(0, wy, 0, wy + wh); gg.addColorStop(0, hue[0]); gg.addColorStop(1, hue[1]); xb.fillStyle = gg; xb.globalAlpha = .45 + Math.random() * .4; path(xb); xb.fill(); xb.globalAlpha = 1;
                    if (Math.random() < .6) { xa.fillStyle = 'rgba(70,35,15,.4)'; xa.fillRect(wx + ww * .5, wy, ww * .5, wh); xb.fillStyle = 'rgba(0,0,0,.55)'; xb.fillRect(wx + ww * .5, wy, ww * .5, wh); }
                } else {
                    /* glass that mirrors the golden sky: warm top, cool deep bottom, a diagonal glint */
                    const gg = xa.createLinearGradient(0, wy, 0, wy + wh); gg.addColorStop(0, '#f6c79a'); gg.addColorStop(.45, '#8d8fa8'); gg.addColorStop(1, '#2c3448'); xa.fillStyle = gg; path(xa); xa.fill();
                    xa.save(); path(xa); xa.clip(); xa.fillStyle = 'rgba(255,240,215,.28)'; xa.beginPath(); xa.moveTo(wx + ww * .15, wy + wh); xa.lineTo(wx + ww * .45, wy + wh); xa.lineTo(wx + ww * .95, wy); xa.lineTo(wx + ww * .65, wy); xa.fill(); xa.restore();
                }
                xr.fillStyle = '#262626'; path(xr); xr.fill();
            };
            for (let fl = 0; fl < 15; fl++) {
                const y0 = fl * 64;
                if (F.kind === 'arch' && fl % 3 === 2) { xa.fillStyle = F.trim; xa.fillRect(0, y0 + 56, 256, 8); xa.fillStyle = 'rgba(0,0,0,.18)'; xa.fillRect(0, y0 + 63, 256, 2); }
                if (F.kind === 'glass') { xa.fillStyle = 'rgba(16,24,34,.9)'; xa.fillRect(0, y0 + 50, 256, 14); }
                for (let col = 0; col < 4; col++) {
                    const x0 = col * 64;
                    if (F.kind === 'glass') { win(x0 + 3, y0 + 3, 58, 46); xa.fillStyle = '#1b2430'; xa.fillRect(x0, y0, 3, 64); xa.fillRect(x0 + 31, y0, 2, 50); continue; }
                    if (F.kind === 'brick') { xa.fillStyle = F.trim; xa.fillRect(x0 + 13, y0 + 9, 38, 4); xa.fillRect(x0 + 12, y0 + 52, 40, 5); xa.fillStyle = 'rgba(0,0,0,.25)'; xa.fillRect(x0 + 12, y0 + 57, 40, 2); win(x0 + 16, y0 + 13, 32, 39); xa.fillStyle = '#f2ede4'; xa.fillRect(x0 + 31, y0 + 13, 2, 39); xa.fillRect(x0 + 16, y0 + 29, 32, 2); }
                    else if (F.kind === 'arch') { xa.fillStyle = F.trim; xa.beginPath(); xa.moveTo(x0 + 15, y0 + 54); xa.lineTo(x0 + 15, y0 + 24); xa.arc(x0 + 32, y0 + 24, 17, Math.PI, 0); xa.lineTo(x0 + 49, y0 + 54); xa.fill(); win(x0 + 18, y0 + 10, 28, 42, true); xa.fillStyle = F.trim; xa.fillRect(x0 + 12, y0 + 52, 40, 4); }
                    else if (F.kind === 'balc') { win(x0 + 6, y0 + 8, 52, 38); xa.fillStyle = '#8a8680'; xa.fillRect(x0, y0 + 50, 64, 6); xa.fillStyle = 'rgba(30,32,36,.85)'; xa.fillRect(x0 + 2, y0 + 38, 60, 2); for (let i = x0 + 4; i < x0 + 62; i += 5) xa.fillRect(i, y0 + 38, 1, 12); xa.fillStyle = 'rgba(0,0,0,.22)'; xa.fillRect(x0, y0 + 56, 64, 3); }
                    else { xa.fillStyle = F.trim; xa.fillRect(x0 + 18, y0 + 10, 28, 44); win(x0 + 21, y0 + 12, 22, 38); xa.fillStyle = '#2f6b4a'; [x0 + 9, x0 + 45].forEach(sx => { xa.fillRect(sx, y0 + 11, 10, 40); xa.fillStyle = 'rgba(0,0,0,.25)'; for (let j = y0 + 14; j < y0 + 50; j += 4) xa.fillRect(sx, j, 10, 1); xa.fillStyle = '#2f6b4a'; }); xa.fillStyle = F.trim; xa.fillRect(x0 + 16, y0 + 52, 32, 4); }
                    if (Math.random() < .5) { const g2 = xa.createLinearGradient(0, y0 + 58, 0, y0 + 64 + 30); g2.addColorStop(0, 'rgba(30,20,10,.14)'); g2.addColorStop(1, 'rgba(30,20,10,0)'); xa.fillStyle = g2; xa.fillRect(x0 + 18, y0 + 58, 28, 36); }
                }
            }
            /* ground floor: shopfronts with striped awnings and lit windows */
            const gy = 960; xa.fillStyle = '#2a2b2f'; xa.fillRect(0, gy, 256, 64); xr.fillStyle = '#d0d0d0'; xr.fillRect(0, gy, 256, 64);
            for (let col = 0; col < 4; col++) {
                const x0 = col * 64; let gg = xa.createLinearGradient(0, gy + 22, 0, gy + 62); gg.addColorStop(0, '#ffe2b0'); gg.addColorStop(1, '#d9894a'); xa.fillStyle = gg; xa.fillRect(x0 + 5, gy + 22, 54, 40);
                xa.fillStyle = 'rgba(40,20,10,.5)'; for (let i = 0; i < 4; i++) xa.fillRect(x0 + 8 + i * 13, gy + 44 + (i % 2) * 6, 9, 18 - (i % 2) * 6);
                gg = xb.createLinearGradient(0, gy + 22, 0, gy + 62); gg.addColorStop(0, '#ffdcaa'); gg.addColorStop(1, '#c87a3c'); xb.fillStyle = gg; xb.fillRect(x0 + 5, gy + 22, 54, 40);
                xr.fillStyle = '#303030'; xr.fillRect(x0 + 5, gy + 22, 54, 40);
                for (let i = 0; i < 8; i++) { xa.fillStyle = F.aw[i % 2]; xa.beginPath(); xa.moveTo(x0 + i * 8, gy + 4); xa.lineTo(x0 + i * 8 + 8, gy + 4); xa.lineTo(x0 + i * 8 + 9, gy + 18); xa.lineTo(x0 + i * 8 - 1, gy + 18); xa.fill(); }
                xa.fillStyle = 'rgba(0,0,0,.3)'; xa.fillRect(x0, gy + 18, 64, 3);
            }
            /* swatches: trim (u .25) and dark roof metal (u .75), v ~ .985 */
            xa.fillStyle = F.trim; xa.fillRect(0, 0, 128, 32); xa.fillStyle = '#4a4744'; xa.fillRect(128, 0, 128, 32); xr.fillStyle = '#d8d8d8'; xr.fillRect(0, 0, 256, 32); xb.fillStyle = '#000'; xb.fillRect(0, 0, 256, 32);
            TX.fac.push(ctex(a, true)); TX.facE.push(ctex(b, true)); const rt = ctex(r, true); rt.colorSpace = T3.NoColorSpace; TX.facR.push(rt);
        });
        /* skyline silhouettes for two parallax layers: warm haze, the far one almost dissolved in the light */
        TX.sky = [0, 1].map(L => {
            const c2 = cnv(2048, 512), y = c2.getContext('2d'); y.clearRect(0, 0, 2048, 512);
            const col = L ? '#a06f6c' : '#d29a88', win = 'rgba(255,214,160,';
            let px = 0; while (px < 2048) {
                const w = 50 + Math.random() * (L ? 110 : 140), h = (L ? 110 : 140) + Math.random() * (L ? 240 : 280), top = 512 - h;
                y.fillStyle = col; y.fillRect(px, top, w, h);
                if (Math.random() < .3) { y.fillRect(px + w * .45, top - 30 - Math.random() * 40, 3, 70); }
                if (Math.random() < .25) { y.beginPath(); y.moveTo(px, top); y.lineTo(px + w / 2, top - 26); y.lineTo(px + w, top); y.fill(); }
                if (L) for (let j = top + 10; j < 470; j += 12) for (let i = px + 6; i < px + w - 6; i += 9) if (Math.random() < .035) { y.fillStyle = win + (.3 + Math.random() * .4).toFixed(2) + ')'; y.fillRect(i, j, 4, 5); }
                px += w + (Math.random() < .3 ? Math.random() * 30 : 0);
            }
            /* aerial haze: the base of the skyline melts into the horizon colour */
            y.globalCompositeOperation = 'source-atop'; const hg = y.createLinearGradient(0, 120, 0, 512); hg.addColorStop(0, 'rgba(240,180,140,0)'); hg.addColorStop(1, L ? 'rgba(236,170,128,.72)' : 'rgba(244,184,140,.9)'); y.fillStyle = hg; y.fillRect(0, 0, 2048, 512); y.globalCompositeOperation = 'source-over';
            const t = ctex(c2, true); t.repeat.set(L ? 3 : 2, 1); t.wrapT = T3.ClampToEdgeWrapping; return t;
        });
        /* tactile platform edge: yellow with raised grooves */
        c = cnv(64, 64); x = c.getContext('2d'); x.fillStyle = '#e9b913'; x.fillRect(0, 0, 64, 64); for (let j = 4; j < 64; j += 8) { x.fillStyle = '#ffd84a'; x.fillRect(0, j, 64, 3); x.fillStyle = '#9c7a06'; x.fillRect(0, j + 3, 64, 2); } speckle(x, 64, 64, 200, .03, .1); TX.tact = ctex(c, true);
        /* rectangular soft shadow (under trains) + vertical beam fade + light shaft */
        c = cnv(64, 256); x = c.getContext('2d'); x.filter = 'blur(10px)'; x.fillStyle = 'rgba(0,0,0,.9)'; x.fillRect(14, 16, 36, 224); x.filter = 'none'; TX.blobR = ctex(c);
        c = cnv(16, 256); x = c.getContext('2d'); g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 16, 256); TX.beam = ctex(c);
        c = cnv(64, 256); x = c.getContext('2d'); for (let i = 0; i < 64; i++) { const k = Math.exp(-Math.pow((i - 32) / 13, 2)); g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, `rgba(255,255,255,${(k * .9).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i, 0, 1, 256); } TX.ray = ctex(c);
        /* lit advertising light boxes for the stations (original art) */
        TX.ads = [0, 1, 2].map(k => {
            const c2 = cnv(512, 288), y = c2.getContext('2d');
            if (k === 0) { let gg = y.createLinearGradient(0, 0, 512, 288); gg.addColorStop(0, '#ff8a3d'); gg.addColorStop(1, '#e8341a'); y.fillStyle = gg; y.fillRect(0, 0, 512, 288); y.fillStyle = '#fff'; y.font = '900 52px system-ui,sans-serif'; y.fillText('1 new word', 36, 110); y.font = '900 52px system-ui,sans-serif'; y.fillText('every day!', 36, 172); y.font = '700 26px system-ui,sans-serif'; y.fillStyle = '#ffe9c8'; y.fillText('LunaRise English', 38, 234); y.fillStyle = '#fff3c4'; rr(y, 360, 70, 120, 150, 14); y.fill(); y.fillStyle = '#e8541a'; y.font = '900 80px system-ui,sans-serif'; y.fillText('Aa', 366, 172); }
            else if (k === 1) { y.fillStyle = '#1f9d6a'; y.fillRect(0, 0, 512, 288); y.fillStyle = '#ffb02e'; y.beginPath(); y.arc(380, 150, 92, 0, TAU); y.fill(); y.fillStyle = '#ffd36b'; y.beginPath(); y.arc(352, 118, 30, 0, TAU); y.fill(); y.fillStyle = '#2e7d32'; y.beginPath(); y.ellipse(392, 52, 30, 14, -.5, 0, TAU); y.fill(); y.fillStyle = '#fff'; y.font = '900 56px system-ui,sans-serif'; y.fillText('Fresh', 34, 120); y.fillText('juice', 34, 184); y.font = '700 24px system-ui,sans-serif'; y.fillStyle = '#d8ffe9'; y.fillText('Platform kiosk · 2 min', 36, 240); }
            else { y.fillStyle = '#f4f1ea'; y.fillRect(0, 0, 512, 288); y.fillStyle = '#1c4fb8'; y.fillRect(0, 0, 512, 56); y.fillStyle = '#fff'; y.font = '900 30px system-ui,sans-serif'; y.fillText('Metro map · Line 2', 24, 38); y.lineWidth = 10; y.lineCap = 'round'; [['#e5383b', 90], ['#1fa463', 160], ['#2d7ff9', 230]].forEach(([cc, yy], i) => { y.strokeStyle = cc; y.beginPath(); y.moveTo(30, yy); y.lineTo(200 + i * 30, yy); y.lineTo(260 + i * 30, 120 + i * 20); y.lineTo(480, 120 + i * 20); y.stroke(); for (let s = 0; s < 5; s++) { y.fillStyle = '#fff'; y.beginPath(); y.arc(60 + s * 90 * (s < 2 ? 1 : 1.05), s < 2 ? yy : 120 + i * 20, 8, 0, TAU); y.fill(); y.strokeStyle = cc; y.lineWidth = 4; y.stroke(); y.lineWidth = 10; } }); }
            return ctex(c2);
        });
        /* station name board */
        c = cnv(512, 128); x = c.getContext('2d'); x.fillStyle = '#f4f4f0'; rr(x, 0, 0, 512, 128, 20); x.fill(); x.fillStyle = '#1c4fb8'; rr(x, 6, 6, 500, 116, 16); x.fill(); x.fillStyle = '#fff'; x.font = '800 54px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ABC Square', 256, 66);
        x.fillStyle = '#ffc62e'; x.beginPath(); x.arc(54, 64, 30, 0, TAU); x.fill(); x.fillStyle = '#1c4fb8'; x.font = '900 36px system-ui,sans-serif'; x.fillText('M', 54, 66);
        TX.sign = ctex(c);
        /* tunnel portal sign */
        c = cnv(512, 128); x = c.getContext('2d'); x.fillStyle = '#121418'; rr(x, 4, 4, 504, 120, 14); x.fill(); x.fillStyle = '#ffb347'; x.font = '900 70px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('METRO', 256, 68);
        TX.metro = ctex(c);
    }
    /* letter faces, made on demand and cached */
    const LT = {};
    /* all 26 letter cards in one atlas, drawn by ONE instanced mesh (aL = letter index per instance) */
    let TOKI = null, TOKA = null, TOKB = null;
    function letterAtlas() {
        const c = cnv(192 * 8, 192 * 4), x = c.getContext('2d');
        for (let i = 0; i < 26; i++) { x.save(); x.translate((i % 8) * 192, ((i / 8) | 0) * 192); drawCard(x, AZ[i]); x.restore(); }
        const m = own(new T3.MeshBasicMaterial({ map: ctex(c), transparent: true, depthWrite: false, toneMapped: false, fog: false, color: 0xe6e6e6 }));
        m.onBeforeCompile = s => { s.vertexShader = 'attribute float aL;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + mod(aL, 8.)) / 8., (uv.y + 3. - floor(aL / 8.)) / 4.);'); };
        const N = 32; TOKA = new T3.InstancedBufferAttribute(new Float32Array(N), 1); TOKA.setUsage(T3.DynamicDrawUsage); GEO.face.setAttribute('aL', TOKA);
        TOKB = LOW ? null : [MAT.tok, MAT.tokHint, MAT.tokBad].map(mm => { const im = new T3.InstancedMesh(GEO.tok, mm, N); im.instanceMatrix.setUsage(T3.DynamicDrawUsage); im.count = 0; im.visible = false; im.frustumCulled = false; scene.add(im); return { im, m: mm, n: 0 }; });
        TOKI = new T3.InstancedMesh(GEO.face, m, N); TOKI.instanceMatrix.setUsage(T3.DynamicDrawUsage); TOKI.count = 0; TOKI.frustumCulled = false; TOKI.renderOrder = 3; scene.add(TOKI);
    }
    function drawCard(x, ch) {
        const rr = (a, r) => { x.beginPath(); x.moveTo(a + r, a); x.arcTo(192 - a, a, 192 - a, 192 - a, r); x.arcTo(192 - a, 192 - a, a, 192 - a, r); x.arcTo(a, 192 - a, a, a, r); x.arcTo(a, a, 192 - a, a, r); x.closePath(); };
        if (LOW) { rr(0, 40); x.fillStyle = '#1c2a5a'; x.fill(); rr(11, 30); x.fillStyle = '#ffb25b'; x.fill(); rr(19, 24); } else { rr(4, 34); x.fillStyle = '#ffb25b'; x.fill(); rr(13, 27); } const bg = x.createLinearGradient(0, 13, 0, 179); bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#f1e2c4'); x.fillStyle = bg; x.fill();
        x.font = '900 128px system-ui,-apple-system,Segoe UI,Roboto,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
        x.fillStyle = '#16204a'; x.fillText(ch, 96, 104);
    }
    function letterMat(ch) {
        if (LT[ch]) return LT[ch];
        const c = cnv(192, 192), x = c.getContext('2d'); drawCard(x, ch);
        const m = own(new T3.MeshBasicMaterial({ map: ctex(c), transparent: true, depthWrite: false, toneMapped: false, fog: false, color: 0xe6e6e6 }));
        LT[ch] = m; return m;
    }
    /* metro car liveries: side + front art, emissive art for the lit windows */
    const LIV = [
        { id: 'silver', body: '#c3c8cf', stripe: '#d62f3c', stripe2: '#20242b', front: '#f2c230', met: .75, rough: .3 },
        { id: 'white', body: '#eceff3', stripe: '#1f66d8', stripe2: '#69b4ff', front: '#1f66d8', met: .1, rough: .26 },
        { id: 'green', body: '#2c7a4e', stripe: '#f3c933', stripe2: '#f5f5f0', front: '#f3c933', met: .1, rough: .3 },
        { id: 'freight', body: '#9c4a2c', freight: 1, stripe: '#e8e2d6', stripe2: '#5a2a18', front: '#9c4a2c', met: .2, rough: .6 }
    ];
    function liveryArt(L) {
        const s = cnv(1024, 256), se = cnv(1024, 256), x = s.getContext('2d'), xe = se.getContext('2d');
        x.clearRect(0, 0, 1024, 256); xe.fillStyle = '#000'; xe.fillRect(0, 0, 1024, 256);
        if (L.freight) {
            x.fillStyle = L.body; x.fillRect(0, 0, 1024, 256);
            for (let i = 0; i < 1024; i += 34) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(i, 8, 5, 236); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i + 5, 8, 3, 236); }
            x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(372, 24, 280, 214); x.fillStyle = L.body; x.fillRect(380, 30, 264, 202);
            for (let i = 380; i < 644; i += 22) { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(i, 30, 4, 202); }
            x.fillStyle = L.stripe; x.font = '900 46px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillText('LR CARGO', 70, 120); x.fillRect(60, 180, 140, 18);
            blots(x, 1024, 256, 40, 'rgba(60,30,10,.18)', 10, 50);
        } else {
            const doors = [.16, .5, .84].map(u => u * 1024), dw = 84, wins = [];
            let prev = 0; doors.forEach(dc => { const a = prev + 14, b = dc - dw / 2 - 14, m = (a + b) / 2; wins.push([a, m - 6], [m + 6, b]); prev = dc + dw / 2; }); wins.push([prev + 14, (prev + 1010) / 2 - 6], [(prev + 1010) / 2 + 6, 1010]);
            wins.forEach(([a, b]) => { glass(x, a, 46, b - a, 84, 10, true); const lit = xe.createLinearGradient(0, 46, 0, 130); lit.addColorStop(0, 'rgba(255,214,160,.65)'); lit.addColorStop(1, 'rgba(255,170,90,.25)'); xe.fillStyle = lit; rr(xe, a + 2, 48, b - a - 4, 80, 9); xe.fill(); });
            x.fillStyle = L.stripe; x.fillRect(0, 150, 1024, 22); x.fillStyle = L.stripe2; x.fillRect(0, 176, 1024, 6);
            doors.forEach(dc => {
                const a = dc - dw / 2; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a - 3, 22, dw + 6, 224); x.fillStyle = L.body; x.fillRect(a, 25, dw, 218);
                x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(a, 25, dw, 10); glass(x, a + 8, 42, dw / 2 - 12, 108, 6, true); glass(x, dc + 4, 42, dw / 2 - 12, 108, 6, true);
                xe.fillStyle = 'rgba(255,200,140,.45)'; xe.fillRect(a + 9, 44, dw / 2 - 14, 104); xe.fillRect(dc + 5, 44, dw / 2 - 14, 104);
                x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(dc - 1, 25, 2, 218); x.fillStyle = L.stripe; x.fillRect(a, 150, dw, 22); x.fillStyle = '#ffb347'; x.fillRect(dc - 8, 12, 16, 6); xe.fillStyle = '#ffb347'; xe.fillRect(dc - 8, 12, 16, 6);
            });
            blots(x, 1024, 256, 22, 'rgba(70,52,40,.12)', 10, 40);
            x.fillStyle = 'rgba(40,30,22,.22)'; x.fillRect(0, 226, 1024, 30);
        }
        const f = cnv(256, 256), fe = cnv(256, 256), y = f.getContext('2d'), ye = fe.getContext('2d');
        ye.fillStyle = '#000'; ye.fillRect(0, 0, 256, 256);
        y.fillStyle = L.body; rr(y, 0, 0, 256, 256, 40); y.fill();
        if (L.freight) { for (let i = 0; i < 256; i += 26) { y.fillStyle = 'rgba(0,0,0,.2)'; y.fillRect(i, 10, 4, 236); } y.fillStyle = '#2b2b2b'; for (let j = 60; j < 220; j += 28) y.fillRect(40, j, 40, 5); }
        else {
            y.fillStyle = L.front; y.fillRect(0, 160, 256, 96); y.fillStyle = 'rgba(0,0,0,.25)'; y.fillRect(0, 156, 256, 5);
            y.fillStyle = '#11151b'; rr(y, 70, 14, 116, 26, 5); y.fill(); ye.fillStyle = '#ffae2b'; ye.font = '800 19px system-ui,sans-serif'; ye.textAlign = 'center'; ye.textBaseline = 'middle'; ye.fillText('3  CITY', 128, 28);
            y.fillStyle = '#ffae2b'; y.font = '800 19px system-ui,sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('3  CITY', 128, 28);
            glass(y, 18, 48, 220, 100, 20, false); y.fillStyle = 'rgba(0,0,0,.5)'; y.fillRect(126, 48, 4, 100);
        }
        return { side: ctex(s), sideE: ctex(se), front: ctex(f), frontE: ctex(fe) };
    }

    /* ---------- geometry helpers ---------- */
    /* box with world-scaled UVs (cell = metres per texture repeat), placed by its centre */
    function bx(w, h, d, x, y, z, cell) {
        const g = new T3.BoxGeometry(w, h, d); const uv = g.attributes.uv, c = cell || 1;
        const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
        for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / c, uv.getY(k) * dims[f][1] / c); }
        g.translate(x || 0, y || 0, z || 0); return g;
    }
    function cyl(r0, r1, h, seg, x, y, z, rx, rz) { const g = new T3.CylinderGeometry(r0, r1, h, seg || 12); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x || 0, y || 0, z || 0); return g; }
    function rbox(w, h, d, r, x, y, z) { const g = new T3.RoundedBoxGeometry(w, h, d, 3, r); g.translate(x || 0, y || 0, z || 0); return g; }
    function merge(list) {
        const ok = list.map(g => { const n = g.index ? g : g; if (!n.attributes.uv) { n.setAttribute('uv', new T3.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); } return n.index ? n.toNonIndexed() : n; });
        const m = T3.mergeGeometries(ok, false); list.forEach(g => g.dispose()); ok.forEach(g => g.dispose()); return own(m);
    }
    /* ballast trapezoid along z for one lane */
    function ballast(xc, len, wt, wb, h, cell) {
        const a = wt / 2, b = wb / 2, z0 = -len / 2, z1 = len / 2, P = [], U = [], N = [];
        const quad = (p, q, r, s, n, uv) => { P.push(...p, ...q, ...r, ...p, ...r, ...s); for (let i = 0; i < 6; i++) N.push(...n); U.push(uv[0], uv[1], uv[2], uv[3], uv[4], uv[5], uv[0], uv[1], uv[4], uv[5], uv[6], uv[7]); };
        const l = Math.hypot(h, b - a), nx = h / l, ny = (b - a) / l;
        quad([xc - a, h, z1], [xc + a, h, z1], [xc + a, h, z0], [xc - a, h, z0], [0, 1, 0], [(xc - a) / cell, -z1 / cell, (xc + a) / cell, -z1 / cell, (xc + a) / cell, -z0 / cell, (xc - a) / cell, -z0 / cell]);
        quad([xc + a, h, z1], [xc + b, 0, z1], [xc + b, 0, z0], [xc + a, h, z0], [nx, ny, 0], [0, -z1 / cell, .3, -z1 / cell, .3, -z0 / cell, 0, -z0 / cell]);
        quad([xc - a, h, z0], [xc - b, 0, z0], [xc - b, 0, z1], [xc - a, h, z1], [-nx, ny, 0], [0, z0 / cell, .3, z0 / cell, .3, z1 / cell, 0, z1 / cell]);
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); return g;
    }
    /* cut-and-cover tunnel shell: straight walls + round vault, normals facing in */
    function tunnelGeo(R, wallH, len, cell) {
        const prof = []; prof.push([R, 0], [R, wallH]); const A = 18; for (let i = 1; i < A; i++) { const t = i / A * Math.PI; prof.push([R * Math.cos(t), wallH + R * Math.sin(t)]); } prof.push([-R, wallH], [-R, 0]);
        const P = [], N = [], U = [], I = []; let acc = 0; const L = [0];
        for (let i = 1; i < prof.length; i++) { acc += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]); L.push(acc); }
        prof.forEach((p, i) => {
            const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1; const nx = -ty / tl, ny = tx / tl;
            [len / 2, -len / 2].forEach(z => { P.push(p[0], p[1], z); N.push(nx, ny, 0); U.push(L[i] / cell, -z / cell); });
        });
        for (let i = 0; i < prof.length - 1; i++) { const o = i * 2; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I);
        return g;
    }
    function bldGeo(wx, h, wz) {
        const g = new T3.BoxGeometry(wx, h, wz), uv = g.attributes.uv, CW = 16, CH = 64;
        const dims = [[wz, h], [wz, h], [wx, wz], [wx, wz], [wx, h], [wx, h]];
        for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; const top = f === 2 || f === 3; uv.setXY(k, top ? .75 : uv.getX(k) * dims[f][0] / CW, top ? .985 : uv.getY(k) * dims[f][1] / CH); }
        g.translate(0, h / 2, 0);
        const flat = (geo, u) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, .985); return geo; };
        const parts = [g, flat(bx(wx + .5, .55, wz + .5, 0, h + .02, 0), .25), flat(bx(wx + .2, .18, wz + .2, 0, h - 1.2, 0), .25)];
        /* parapet walls */
        parts.push(flat(bx(wx, .7, .18, 0, h + .6, wz / 2 - .1), .25), flat(bx(wx, .7, .18, 0, h + .6, -wz / 2 + .1), .25), flat(bx(.18, .7, wz, wx / 2 - .1, h + .6, 0), .25), flat(bx(.18, .7, wz, -wx / 2 + .1, h + .6, 0), .25));
        /* roof props: water tank, AC boxes, antenna */
        const r = Math.random;
        if (r() < .6) { const tx = (r() - .5) * wx * .5, tz = (r() - .5) * wz * .5; parts.push(flat(cyl(1.0, 1.0, 1.9, 14, tx, h + 2.1, tz), .75), flat(cyl(1.08, .2, .6, 14, tx, h + 3.35, tz), .75)); [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]].forEach(p => parts.push(flat(bx(.1, 1.1, .1, tx + p[0], h + .6, tz + p[1]), .75))); }
        for (let i = 0, n = 1 + (r() * 3 | 0); i < n; i++) parts.push(flat(bx(1.1, .7, 1.1, (r() - .5) * wx * .6, h + .35, (r() - .5) * wz * .6), i % 2 ? .25 : .75));
        if (r() < .45) parts.push(flat(cyl(.05, .07, 4 + r() * 3, 6, (r() - .5) * wx * .6, h + 2.5, (r() - .5) * wz * .6), .75));
        const m = merge(parts); m.userData.w = wx; return m;
    }

    /* =====================================================================
       Build everything once per open
       ===================================================================== */
    const MAT = {}, GEO = {};
    let LV = [];          // livery materials
    let SEGS = [], BPROTO = [], BPAIR = [], BAWN = [], segN = 0;
    let dust = null, rim = null, fill = null, ENVI = .55, SUND = null;
    let sky = null, skyL = [], sun = null, hemi = null, tunLight = null, fogC = null, streaks = null, STREAK = null, drone = null;
    const CFOG = { open: null, tun: null };
    /* material tiers: low = Lambert (cheap per pixel), mid = Standard, high = Physical */
    const LAMK = ['map', 'color', 'emissive', 'emissiveMap', 'emissiveIntensity', 'vertexColors', 'transparent', 'opacity', 'depthWrite', 'depthTest', 'fog', 'side', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'toneMapped', 'alphaTest', 'blending', 'flatShading'];
    const PHX = ['clearcoat', 'clearcoatRoughness', 'sheen', 'sheenColor', 'sheenRoughness', 'transmission', 'ior', 'specularIntensity', 'specularColor'];
    function lamO(o) { const r = {}; for (const k of LAMK) if (o[k] !== undefined) r[k] = o[k]; return r; }
    function stdO(o) { const r = {}; for (const k in o) if (PHX.indexOf(k) < 0) r[k] = o[k]; return r; }
    function matT(o, ph) { return HIGH && ph ? new T3.MeshPhysicalMaterial(o) : LOW ? new T3.MeshLambertMaterial(lamO(o)) : new T3.MeshStandardMaterial(ph ? stdO(o) : o); }
    function std(o) { return own(matT(o, false)); }
    function phys(o) { return own(matT(o, true)); }
    function buildMaterials() {
        MAT.gravel = std({ map: TX.gravel, roughness: .96, metalness: 0, color: 0xeae2d6 });
        MAT.conc = std({ map: TX.conc, roughness: .9, color: 0xe8e4de, vertexColors: true });
        MAT.sleeper = std({ map: TX.conc, roughness: .85, color: 0xc4bdb3, vertexColors: true });
        MAT.steel = std({ color: 0x8b9097, metalness: .9, roughness: .32 });
        MAT.railTop = std({ color: 0xc9c2ba, metalness: .9, roughness: .34 });
        MAT.dark = std({ color: 0x2c3036, metalness: .6, roughness: .5 });
        MAT.asph = std({ map: TX.asph, roughness: .95, color: 0xcfcfd4 });
        MAT.lamp = own(new T3.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false }));
        MAT.tun = std({ map: TX.tun, roughness: .92, color: 0xbdb7ae });
        MAT.tunLight = own(new T3.MeshBasicMaterial({ color: 0xffb347, toneMapped: false }));
        MAT.tunPool = own(new T3.MeshBasicMaterial({ map: TX.glow, color: 0xff9a3a, transparent: true, opacity: .32, depthWrite: false, blending: T3.AdditiveBlending }));
        MAT.plat = std({ map: TX.plat, roughness: .38, color: 0xffffff });
        MAT.yellow = std({ map: TX.tact, bumpMap: TX.tact, bumpScale: 2, roughness: .55 });
        MAT.ad = TX.ads.map(t => std({ map: t, roughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .75 }));
        MAT.ray = own(new T3.MeshBasicMaterial({ map: TX.ray, color: 0xffc58a, transparent: true, opacity: .05, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }));
        MAT.beam = own(new T3.MeshBasicMaterial({ map: TX.beam, color: 0xffd27a, transparent: true, opacity: .25, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }));
        MAT.carBlob = own(new T3.MeshBasicMaterial({ map: TX.blobR, transparent: true, depthWrite: false, opacity: LOW ? .62 : .4, polygonOffset: true, polygonOffsetFactor: -2 }));
        MAT.canopy = std({ color: 0x39404a, metalness: .5, roughness: .45 });
        MAT.white = std({ color: 0xe9ecef, roughness: .4, metalness: .2 });
        MAT.sign = std({ map: TX.sign, roughness: .35, emissive: 0xffffff, emissiveMap: TX.sign, emissiveIntensity: .35 });
        MAT.metro = std({ map: TX.metro, roughness: .4, emissive: 0xffffff, emissiveMap: TX.metro, emissiveIntensity: .9 });
        MAT.hglow = own(new T3.MeshBasicMaterial({ map: TX.glow, color: 0xffd9a0, transparent: true, opacity: .8, depthWrite: false, blending: T3.AdditiveBlending }));
        MAT.star = own(new T3.MeshBasicMaterial({ color: 0xffd24a, toneMapped: false }));
        MAT.pring = own(new T3.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .9, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }));
        { const c = cnv(4, 64), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(.18, 'rgba(0,0,0,.12)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64); TX.ao = ctex(c); }
        MAT.ao = own(new T3.MeshBasicMaterial({ map: TX.ao, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        MAT.awnV = std({ vertexColors: true, roughness: .7, side: T3.DoubleSide });
        MAT.metV = std({ vertexColors: true, metalness: .85, roughness: .34 });
        MAT.trk = std({ vertexColors: true, roughness: .6, metalness: .35 });
        MAT.prop = std({ vertexColors: true, roughness: .8, metalness: .05 });
        MAT.awn = ['#c8402e', '#2f7f8d', '#e3a33a', '#4b5a78', '#e9e2d3'].map(c => std({ color: c, roughness: .7, side: T3.DoubleSide }));
        MAT.bld = []; TX.fac.forEach((t, i) => ['#ffffff', i === 2 ? '#d8e6f2' : '#f0e0cf'].forEach(tint => MAT.bld.push(std({ map: t, color: tint, emissive: 0xffffff, emissiveMap: TX.facE[i], emissiveIntensity: .62, roughnessMap: TX.facR[i], roughness: 1, metalness: i === 2 ? .3 : .05 }))));
        MAT.bld.slice().forEach((m, i) => { const u = m.clone(); u.emissiveIntensity = .14; u.color.multiplyScalar(i % 2 ? .82 : .9); own(u); MAT.bld.push(u); });
        MAT.board = TX.board.map(t => phys({ map: t, roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }));
        MAT.post = std({ color: 0x666d76, metalness: .85, roughness: .35 });
        MAT.amber = own(new T3.MeshBasicMaterial({ color: 0xffae1a, toneMapped: false }));
        MAT.red = own(new T3.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false }));
        MAT.block = phys({ color: 0x8a2424, metalness: .35, roughness: .42, clearcoat: .5 });
        MAT.hz = std({ map: TX.hz, roughness: .6 });
        MAT.ramp = std({ map: TX.ramp, roughness: .5, metalness: .55 });
        MAT.coin = std({ color: 0xffc93c, metalness: 1, roughness: .2, emissive: 0x9a5c00, emissiveIntensity: .6 });
        MAT.tok = phys({ color: 0x1c2a5a, emissive: 0x1a2c6a, emissiveIntensity: .55, roughness: .3, metalness: .3, clearcoat: 1, clearcoatRoughness: .12, fog: false });
        MAT.bring = own(new T3.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: .55, depthWrite: false, blending: T3.AdditiveBlending }));
        MAT.tokHint = phys({ color: 0x3a4a8a, emissive: 0xffa630, emissiveIntensity: .7, fog: false, roughness: .15, metalness: .2, clearcoat: 1 });
        MAT.tokBad = phys({ color: 0xff4a5c, emissive: 0xff1030, emissiveIntensity: 1.3, roughness: .2, clearcoat: 1, fog: false });
        MAT.tokGlow = own(new T3.SpriteMaterial({ map: TX.glow, color: 0x9fb4ff, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: .32, fog: false }));
        MAT.tokGlowH = own(new T3.SpriteMaterial({ map: TX.glow, color: 0xfff0a0, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: .95 }));
        MAT.box = phys({ map: TX.box, roughness: .3, clearcoat: .9, emissive: 0x3a1a90, emissiveIntensity: .35 });
        MAT.boxGlow = own(new T3.SpriteMaterial({ map: TX.glow, color: 0xb07cff, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: .55 }));
        MAT.blob = own(new T3.MeshBasicMaterial({ map: TX.blob, transparent: true, depthWrite: false, opacity: .35 }));
        MAT.head = own(new T3.MeshBasicMaterial({ color: 0xfff4dc, toneMapped: false }));
        MAT.tail = own(new T3.MeshBasicMaterial({ color: 0xff2a20, toneMapped: false }));
        LV = LIV.map(L => {
            const A = liveryArt(L), bodyC = new T3.Color(L.body);
            return {
                L,
                body: phys({ color: bodyC, metalness: L.met, roughness: L.rough, clearcoat: L.freight ? .1 : .8, clearcoatRoughness: .2 }),
                side: std({ map: A.side, transparent: true, alphaTest: .4, emissive: 0xffffff, emissiveMap: A.sideE, emissiveIntensity: 1, roughness: .25, metalness: L.freight ? .1 : .35 }),
                front: std({ map: A.front, transparent: true, alphaTest: .4, emissive: 0xffffff, emissiveMap: A.frontE, emissiveIntensity: 1, roughness: .22, metalness: .2 }),
                roof: std({ color: new T3.Color(L.freight ? '#6f3a24' : '#8d939b'), metalness: .6, roughness: .5 })
            };
        });
    }
    function buildGeometry() {
        /* track bed + 3 ballast shoulders */
        const bed = [bx(8.8, .5, SEG, 0, -.25, 0, 3)]; LX.forEach(x => bed.push(ballast(x, SEG, 2.7, 3.5, .2, 3)));
        GEO.bed = merge(bed);
        /* chamfered concrete sleepers: octagon profile extruded across the track, small random yaw */
        const sp = new T3.Shape(), q = .14, qh = .08, ch = .035; sp.moveTo(-q + ch, -qh); sp.lineTo(q - ch, -qh); sp.lineTo(q, -qh + ch); sp.lineTo(q, qh - ch); sp.lineTo(q - ch, qh); sp.lineTo(-q + ch, qh); sp.lineTo(-q, qh - ch); sp.lineTo(-q, -qh + ch); sp.closePath();
        const slp = () => { const g = new T3.ExtrudeGeometry(sp, { depth: 2.5, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -1.25); g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .8, uv.getY(i) * .8); return g; };
        const sl = []; LX.forEach(x => { for (let z = -SEG / 2 + .3; z < SEG / 2; z += LOW ? .75 : .6) { const g = LOW ? bx(2.5, .16, .28, 0, 0, 0, 1) : slp(); g.rotateY((Math.random() - .5) * .07); g.translate(x + (Math.random() - .5) * .04, .28, z + (Math.random() - .5) * .05); sl.push(g); } });
        sl.push(bx(.36, .55, SEG, -4.55, .27, 0, 2), bx(.36, .55, SEG, 4.55, .27, 0, 2));
        /* per-sleeper tint jitter (weathering) */
        sl.forEach((g, i) => { const n = g.attributes.position.count, k = i >= sl.length - 2 ? 1 : .8 + Math.random() * .28, wa = Math.random() * .06, C = new Float32Array(n * 3); for (let j = 0; j < n; j++) { C[j * 3] = k + wa; C[j * 3 + 1] = k; C[j * 3 + 2] = k - wa; } g.setAttribute('color', new T3.BufferAttribute(C, 3)); });
        GEO.conc = merge(sl);
        const rl = [], rt = []; LX.forEach(x => [-.75, .75].forEach(r => { rl.push(bx(.2, .03, SEG, x + r, .375, 0), cyl(.045, .045, SEG, 8, x + r, .385, 0, Math.PI / 2), bx(.045, .1, SEG, x + r, .44, 0)); rt.push(bx(.11, .06, SEG, x + r, .5, 0), bx(.08, .015, SEG, x + r, .535, 0)); }));
        /* fastener plates + clips on every second sleeper (mid/high) */
        if (!LOW) LX.forEach(x => { for (let z = -SEG / 2 + .3; z < SEG / 2; z += 1.2) [-.75, .75].forEach(r => { rl.push(bx(.34, .05, .2, x + r, .385, z)); }); });
        GEO.railTop = merge(rt);
        /* catenary: slim masts, a light cross beam, a straight contact wire and a sagging messenger wire */
        const cp = [], c1 = [];
        [-1, 1].forEach(s => { cp.push(cyl(.075, .095, 7.7, 8, s * 5.05, 3.85, -6)); cp.push(bx(.36, .3, .36, s * 5.05, .15, -6)); });
        cp.push(bx(10.3, .07, .07, 0, 7.62, -6), bx(10.3, .04, .04, 0, 7.36, -6));
        c1.push(cyl(.07, .1, 8.1, 8, 5.05, 4.05, -6), bx(.4, .3, .4, 5.05, .15, -6), bx(8.6, .06, .06, .85, 7.62, -6), cyl(.02, .02, 3.2, 4, 3.4, 6.5, -6, 0, .62));
        const sagY = (z) => { let d = Math.abs(z + 6); d = Math.min(d, Math.abs(z - 18), Math.abs(z + 30)); return 7.5 - .42 * (1 - Math.pow((d - 12) / 12, 2)); };
        LX.forEach(x => {
            rl.push(bx(.028, .028, SEG, x, 6.95, 0));
            for (let i = 0; i < 12; i++) { const z0 = -SEG / 2 + i * 2, z1 = z0 + 2, y0 = sagY(z0), y1 = sagY(z1), mz = (z0 + z1) / 2, my = (y0 + y1) / 2; const sg = bx(.024, .024, 2.02, 0, 0, 0); sg.rotateX(Math.atan2(y1 - y0, 2)); sg.translate(x, my, mz); rl.push(sg); }
            for (let z = -SEG / 2 + 1; z < SEG / 2; z += 4) { const yy = sagY(z), hh = yy - 6.95; rl.push(bx(.012, hh, .012, x, 6.95 + hh / 2, z)); }
            const dr = bx(.04, .62, .04, x, 7.3, -6); cp.push(dr); c1.push(dr.clone());
        });
        GEO.steel = merge(rl); GEO.catP = merge(cp); GEO.cat1 = merge(c1);
        GEO.street = merge([bx(58, .1, SEG, -33.7, -.05, 0, 6), bx(58, .1, SEG, 33.7, -.05, 0, 6)]);
        GEO.walk = merge([bx(3.4, .2, SEG, -6.6, .1, 0, 2), bx(3.4, .2, SEG, 6.6, .1, 0, 2), bx(.25, 1.1, SEG, -4.9, .55, 0, 2), bx(.25, 1.1, SEG, 4.9, .55, 0, 2)]);
        const lp = []; [-1, 1].forEach(s => { lp.push(cyl(.07, .09, 5.6, 8, s * 7.6, 2.8, 4)); lp.push(bx(1.4, .1, .1, s * 7.0, 5.55, 4)); }); GEO.lampPole = merge(lp);
        GEO.lampHead = merge([bx(.55, .1, .3, -6.4, 5.48, 4), bx(.55, .1, .3, 6.4, 5.48, 4)]);
        /* tunnel */
        const tg = tunnelGeo(6.8, 5, SEG, 4); GEO.tun = own(tg);
        const tl = []; [-1, 1].forEach(s => { for (let z = -SEG / 2 + 1.5; z < SEG / 2; z += 3) tl.push(bx(.08, .12, 1.3, s * 6.7, 4.4, z)); }); GEO.tunLight = merge(tl);
        const tp = []; [-1, 1].forEach(s => { for (let z = -SEG / 2 + 1.5; z < SEG / 2; z += 3) { const a = new T3.PlaneGeometry(3.2, 2.6); a.rotateX(-Math.PI / 2); a.translate(s * 3.9, .36, z); tp.push(a); const b = new T3.PlaneGeometry(2.6, 3.4); b.rotateY(-s * Math.PI / 2); b.translate(s * 6.62, 3.4, z); tp.push(b); } }); GEO.tunPool = merge(tp);
        GEO.tunTray = merge([bx(.5, .08, SEG, -6.5, 3.1, 0, 2), bx(.5, .08, SEG, 6.5, 3.1, 0, 2), bx(.5, .08, SEG, -6.5, 2.4, 0, 2), bx(.5, .08, SEG, 6.5, 2.4, 0, 2)]);
        /* portal: big wall with the tunnel-shaped opening */
        const sh = new T3.Shape(); sh.moveTo(-60, -1); sh.lineTo(60, -1); sh.lineTo(60, 24); sh.lineTo(-60, 24); sh.lineTo(-60, -1);
        const hole = new T3.Path(); hole.moveTo(6.8, -1); hole.lineTo(6.8, 5); hole.absarc(0, 5, 6.8, 0, Math.PI, false); hole.lineTo(-6.8, -1); hole.lineTo(6.8, -1); sh.holes.push(hole);
        const pg = new T3.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false, curveSegments: 18 }); pg.translate(0, 0, SEG / 2 - 1.5);
        const puv = pg.attributes.uv; for (let i = 0; i < puv.count; i++) puv.setXY(i, puv.getX(i) / 4, puv.getY(i) / 4);
        GEO.portal = own(pg);
        GEO.metro = own(new T3.PlaneGeometry(6, 1.5)); GEO.metro.translate(0, 13.6, SEG / 2 + .02);
        /* station */
        GEO.plat = merge([bx(5.2, 1.05, SEG, -7.05, .525, 0, 2), bx(5.2, 1.05, SEG, 7.05, .525, 0, 2)]);
        { const a = new T3.PlaneGeometry(SEG, .75), b = new T3.PlaneGeometry(SEG, .75); a.rotateY(Math.PI / 2); a.translate(-4.43, .675, 0); b.rotateY(-Math.PI / 2); b.translate(4.43, .675, 0); const h = new T3.PlaneGeometry(SEG, .22); h.rotateY(Math.PI / 2); h.rotateZ(0); h.translate(-4.43, .98, 0); GEO.platAO = merge([a, b]); h.dispose(); }
        GEO.pyel = merge([bx(.35, .02, SEG, -4.65, 1.06, 0), bx(.35, .02, SEG, 4.65, 1.06, 0)]);
        const pil = []; [-1, 1].forEach(s => { for (let z = -SEG / 2 + 4; z < SEG / 2; z += 8) pil.push(cyl(.22, .22, 4.6, 14, s * 8, 3.35, z)); }); GEO.pillar = merge(pil);
        GEO.canopy = merge([bx(5.6, .3, SEG, -7.3, 5.75, 0, 2), bx(5.6, .3, SEG, 7.3, 5.75, 0, 2)]);
        const cl = []; [-1, 1].forEach(s => { for (let z = -SEG / 2 + 2; z < SEG / 2; z += 4) cl.push(bx(.3, .05, 2.6, s * 6.4, 5.58, z)); }); GEO.canLight = merge(cl);
        GEO.sign = merge([new T3.PlaneGeometry(3.6, .9).translate(-7.4, 4.55, .07), new T3.PlaneGeometry(3.6, .9).translate(7.4, 4.55, .07)]);
        GEO.signF = merge([bx(3.8, 1.04, .12, -7.4, 4.55, 0), bx(3.8, 1.04, .12, 7.4, 4.55, 0), bx(.05, .7, .05, -8.6, 5.3, 0), bx(.05, .7, .05, -6.2, 5.3, 0), bx(.05, .7, .05, 8.6, 5.3, 0), bx(.05, .7, .05, 6.2, 5.3, 0),
            bx(.14, 2.3, 3.8, -9.62, 2.45, 4), bx(.14, 2.3, 3.8, 9.62, 2.45, -4), bx(.12, 1.3, .12, -9.62, 1.3, 2.4), bx(.12, 1.3, .12, -9.62, 1.3, 5.6), bx(.12, 1.3, .12, 9.62, 1.3, -2.4), bx(.12, 1.3, .12, 9.62, 1.3, -5.6)]);
        GEO.adL = own(new T3.PlaneGeometry(3.5, 1.97).rotateY(Math.PI / 2).translate(-9.53, 2.45, 4)); GEO.adR = own(new T3.PlaneGeometry(3.5, 1.97).rotateY(-Math.PI / 2).translate(9.53, 2.45, -4));
        /* buildings */
        /* street-side prop strips (trees, kiosks, fences, billboards) — vertex coloured, one draw each */
        const vc = (g, hex, j) => { const c = new T3.Color(hex), n = g.attributes.position.count, C = new Float32Array(n * 3), k = 1 + (Math.random() - .5) * (j || 0); for (let i = 0; i < n; i++) { C[i * 3] = c.r * k; C[i * 3 + 1] = c.g * k; C[i * 3 + 2] = c.b * k; } g.setAttribute('color', new T3.BufferAttribute(C, 3)); return g; };
        const ico = (r, x, y, z) => { const g = new T3.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; };
        GEO.props = [0, 1, 2, 3].map(v => {
            const P = [], r = Math.random;
            for (let z = -10 + r() * 3; z < 11; z += 5 + r() * 4) { if (r() < .25) continue; const s = .8 + r() * .5;
                P.push(vc(cyl(.08 * s, .12 * s, 2.4 * s, 6, -7.7, 1.2 * s + .2, z), '#5a4030'), vc(ico(1.05 * s, -7.7, 3.1 * s + .2, z), pick(['#4f7d3a', '#5d8a40', '#6b8f3a', '#3f6e3a']), .2), vc(ico(.7 * s, -7.5 + r() * .4 - .2, 3.9 * s + .2, z + .3), '#6f9a45', .2), vc(cyl(.5, .5, .12, 10, -7.7, .26, z), '#7d6a58'), vc(cyl(1.25 * s, 1.25 * s, .02, 14, -7.5, .205, z + .2), '#6e665d')); }
            const kc = ['#c8553d', '#2f8f9d', '#e0a43a', '#55627a'][v], kz = -6 + r() * 8;
            if (v !== 3) { P.push(vc(bx(1.7, 2.3, 2.4, -10.6, 1.15, kz), kc), vc(bx(.04, 1.1, 1.9, -9.73, 1.35, kz), '#f6e6c4'), vc(bx(1.0, .09, 2.8, -9.4, 2.35, kz), v === 1 ? '#f2efe6' : '#d23c3c'), vc(bx(1.9, .12, 2.6, -10.6, 2.36, kz), '#3a3a40')); }
            const fz = v % 2 ? 4 : -9; for (let z = 0; z <= 8; z += 1.6) P.push(vc(bx(.08, 1.1, .08, -12.1, .55, fz + z), '#3a3f47'));
            P.push(vc(bx(.05, .06, 8.1, -12.1, .95, fz + 4), '#3a3f47'), vc(bx(.05, .06, 8.1, -12.1, .45, fz + 4), '#3a3f47'));
            if (v >= 2) { const bz = v === 2 ? 6 : -2; P.push(vc(cyl(.12, .14, 6.2, 8, -11.4, 3.1, bz - 1.6), '#59606b'), vc(cyl(.12, .14, 6.2, 8, -11.4, 3.1, bz + 1.6), '#59606b'), vc(bx(.25, 2.6, 5.2, -11.4, 7, bz), '#2a2e36'), vc(bx(.06, 2.3, 4.9, -11.24, 7, bz), v === 2 ? '#ffd27a' : '#9fd3e8'), vc(bx(.06, .5, 4.9, -11.2, 6.2, bz), '#e8541a')); }
            return merge(P);
        });
        GEO.chunk = own(new T3.OctahedronGeometry(.13, 0)); GEO.chunk.scale(1.5, 1.5, .6);
        GEO.pring = own(new T3.RingGeometry(.7, .86, 36));
        { const N = []; [-1, 1].forEach(s => { N.push(vc(bx(.34, .2, SEG, s * 4.62, .66, 0), '#6b6f76'), vc(bx(.3, .04, SEG, s * 4.62, .77, 0), '#8c9098'), vc(cyl(.06, .06, SEG, 8, s * 4.38, .5, 0, Math.PI / 2), '#3d4a5c'));
            for (let z = -SEG / 2 + 2; z < SEG / 2; z += 4) N.push(vc(bx(.06, .36, .06, s * 4.4, .55, z), '#3a3f47')); });
          N.push(vc(cyl(.07, .08, 3.4, 8, -4.7, 1.7, 4), '#2b2f36'), vc(bx(.36, .8, .26, -4.7, 3.4, 4), '#1d2026'), vc(ico(.09, -4.7, 3.62, 4.14), '#ff4a3a'), vc(ico(.09, -4.7, 3.3, 4.14), '#3dff8a'), vc(bx(.5, .5, .04, -4.7, 3.4, 3.86), '#111317'));
          GEO.near = merge(N);
          if (LOW) GEO.staLow = merge([vc(GEO.plat.clone(), '#d6d0c6'), vc(GEO.pyel.clone(), '#e9b913'), vc(GEO.pillar.clone(), '#e3e6ea'), vc(GEO.canopy.clone(), '#39404a'), vc(GEO.signF.clone(), '#2c3036'), vc(GEO.canLight.clone(), '#fff4d8')]);
          { GEO.propsLow = [0, 1, 2, 3].map(i => merge([GEO.props[i].clone(), GEO.props[(i + 1) % 4].clone().rotateY(Math.PI), vc(GEO.lampPole.clone(), '#2b2f36'), vc(GEO.lampHead.clone(), '#fff1c8')])); if (!LOW) GEO.sw = merge([vc(GEO.street.clone(), '#6d6b72'), vc(GEO.walk.clone(), '#ffffff')]);
          if (LOW) GEO.swLow = merge([vc(GEO.street.clone(), '#56555c'), vc(GEO.walk.clone(), '#b5ada3')]); else GEO.metal = merge([vc(GEO.steel.clone(), '#8b9097'), vc(GEO.railTop.clone(), '#c9c2ba'), GEO.near.clone()]); }
          if (LOW) { const cl = (g, c) => { const q = g.clone(); if (c) vc(q, c); return q; }; GEO.trackLow = merge([cl(GEO.bed, '#b3aa9f'), cl(GEO.conc), cl(GEO.steel, '#858b93'), cl(GEO.railTop, '#d2cbc2'), cl(GEO.near)]); } }
          /* one draw per street chunk: track + catenary (+ street, props or platform), in every variant a chunk can take */
          if (LOW) { GEO.lowV = {}; ['P', '1'].forEach(c => { const base = () => [GEO.trackLow.clone(), vc((c === 'P' ? GEO.catP : GEO.cat1).clone(), '#8b9097')]; GEO.propsLow.forEach((p, i) => { GEO.lowV[c + i] = merge([...base(), GEO.swLow.clone(), p.clone()]); }); GEO.lowV[c + 's'] = merge([...base(), GEO.swLow.clone(), GEO.staLow.clone()]); GEO.lowV[c + 't'] = merge(base()); }); }
          else GEO.metalV = ['P', '1'].map(c => merge([GEO.metal.clone(), vc((c === 'P' ? GEO.catP : GEO.cat1).clone(), '#8b9097')]));
          /* sleepers share the street's concrete texture: tint them into vertex colour and draw them with the street (tunnels: sleepers alone) */
          if (!LOW) { const a = new T3.Color(0xc4bdb3), b = new T3.Color(0xe8e4de), cc = GEO.conc.clone(); if (!cc.attributes.color) vc(cc, '#ffffff'); const C = cc.attributes.color; for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) * a.r / b.r, C.getY(i) * a.g / b.g, C.getZ(i) * a.b / b.b); GEO.concT = own(cc); GEO.swc = merge([GEO.sw.clone(), cc.clone()]); }
        GEO.awn = own(new T3.BoxGeometry(1.5, .1, 1)); GEO.awn.translate(.75, 0, 0);
        for (const k in GEO) if (GEO[k] && GEO[k].isBufferGeometry) GEO[k].name = k;
        BPROTO = [[10, 14, 10], [11, 22, 11], [9, 30, 10], [10, 18, 11], [11, 38, 10], [10, 26, 11], [9, 46, 10], [12, 12, 10], [8, 34, 10], [11, 20, 11]].map(p => bldGeo(p[0], p[1], p[2]));
        /* buildings pre-merged in pairs (one draw per street side) + their awnings as one vertex-coloured draw */
        BAWN = []; BPAIR = Array.from({ length: LOW ? 8 : 12 }, (_, i) => {
            const a = BPROTO[(i * 3) % 10], b = BPROTO[(i * 7 + 2) % 10], L = [], A = [], put = (p, zc) => { const xo = -(12.5 + p.userData.w / 2 + Math.random() * 2.5), z = zc + rnd(-1.4, 1.4); L.push(p.clone().translate(xo, 0, z));
                if (!LOW && Math.random() < .6) { const g = new T3.BoxGeometry(1.5, .1, 3 + Math.random() * 4); g.translate(.75, 0, 0); g.rotateZ(-.32); g.translate(xo + p.userData.w / 2, 3.7 + Math.random() * .4, z); A.push(vc(g, pick(['#c8402e', '#2f7f8d', '#e3a33a', '#4b5a78', '#e9e2d3']))); } };
            put(a, SEG / 4); if (i % 4 !== 3) put(b, -SEG / 4);
            BAWN.push(A.length ? merge(A) : null); return merge(L);
        });
        /* both street sides in one draw: pair i on the left, pair j turned round on the right */
        { const n = BPAIR.length, P2 = [], A2 = [];
          for (let i = 0; i < n; i++) { const j = (i + 5) % n; P2.push(merge([BPAIR[i].clone(), BPAIR[j].clone().rotateY(Math.PI)])); const aw = []; if (BAWN[i]) aw.push(BAWN[i].clone()); if (BAWN[j]) aw.push(BAWN[j].clone().rotateY(Math.PI)); A2.push(aw.length ? merge(aw) : null); }
          BPAIR = P2; BAWN = A2; }
        /* obstacles */
        GEO.coin = (() => { const pts = [[0, -.07], [.38, -.07], [.4, -.055], [.44, -.075], [.49, -.06], [.5, -.035], [.5, .035], [.49, .06], [.44, .075], [.4, .055], [.38, .07], [0, .07]].map(p => new T3.Vector2(p[0] * .82, p[1] * 1.15)); const g = new T3.LatheGeometry(LOW ? [pts[0], pts[1], pts[5], pts[6], pts[10], pts[11]] : pts, LOW ? 12 : 16); g.rotateX(Math.PI / 2); return own(g); })();
        GEO.tok = own(new T3.RoundedBoxGeometry(1.62, 1.62, .4, 4, .26));
        GEO.face = own(new T3.PlaneGeometry(LOW ? 1.62 : 1.4, LOW ? 1.62 : 1.4)); GEO.face.translate(0, 0, .215);
        GEO.beam = own(new T3.CylinderGeometry(.5, .62, 1.3, 20, 1, true)); GEO.beam.translate(0, .65 - 2.35, -.5); GEO.bring = own(new T3.RingGeometry(.62, .86, 28)); GEO.bring.rotateX(-Math.PI / 2); GEO.bring.translate(0, .03 - 2.35, -.5);
        GEO.carBlob = own(new T3.PlaneGeometry(3.1, CARL + .4)); GEO.carBlob.rotateX(-Math.PI / 2); GEO.carBlob.translate(0, .37, -(CARL - .4) / 2);
        GEO.ray = merge([new T3.PlaneGeometry(4.5, 38).translate(0, -19, 0), new T3.PlaneGeometry(4.5, 38).rotateY(Math.PI / 2).translate(0, -19, 0)]);
        GEO.box = own(new T3.RoundedBoxGeometry(.9, .9, .9, 4, .13));
        GEO.hurBoard = own(rbox(2.2, .42, .12, .05, 0, .88, 0));
        GEO.hurPost = merge([cyl(.055, .055, 1.12, 10, -1.06, .56, 0), cyl(.055, .055, 1.12, 10, 1.06, .56, 0), bx(.5, .06, .3, -1.06, .03, 0), bx(.5, .06, .3, 1.06, .03, 0)]);
        GEO.barBoard = own(rbox(2.36, .52, .12, .06, 0, 2.3, 0));
        GEO.barPost = merge([cyl(.06, .06, 2.7, 10, -1.14, 1.35, 0), cyl(.06, .06, 2.7, 10, 1.14, 1.35, 0), bx(.5, .06, .3, -1.14, .03, 0), bx(.5, .06, .3, 1.14, .03, 0)]);
        GEO.blk = own(rbox(2.15, 1.7, 1.05, .12, 0, .85, -.55));
        GEO.blkHz = own(new T3.PlaneGeometry(2.0, .44)); GEO.blkHz.translate(0, 1.25, .005);
        GEO.lampS = own(new T3.SphereGeometry(.09, 12, 8));
        /* metro car */
        const S = new T3.Shape(), hw = 1.07; S.moveTo(-hw, .45); S.lineTo(hw, .45); S.lineTo(hw, 2.48); S.bezierCurveTo(hw, 2.86, .62, 2.97, 0, 2.97); S.bezierCurveTo(-.62, 2.97, -hw, 2.86, -hw, 2.48); S.lineTo(-hw, .45);
        const depth = CARL - .4 - .24, cb = new T3.ExtrudeGeometry(S, { depth, bevelEnabled: true, bevelThickness: .12, bevelSize: .08, bevelSegments: 3, curveSegments: 12 });
        cb.translate(0, 0, -(depth + .12)); cb.computeVertexNormals(); GEO.car = own(cb);
        const sideL = CARL - 1.2; GEO.sideR = own(new T3.PlaneGeometry(sideL, 2.05)); GEO.sideR.rotateY(Math.PI / 2); GEO.sideR.translate(1.158, 1.5, -(CARL - .4) / 2);
        GEO.sideL = own(new T3.PlaneGeometry(sideL, 2.05)); GEO.sideL.rotateY(-Math.PI / 2); GEO.sideL.translate(-1.158, 1.5, -(CARL - .4) / 2);
        GEO.sides = merge([GEO.sideR.clone(), GEO.sideL.clone()]);
        GEO.front = own(new T3.PlaneGeometry(2.1, 2.5)); GEO.front.translate(0, 1.7, .005);
        GEO.back = own(new T3.PlaneGeometry(2.1, 2.5)); GEO.back.rotateY(Math.PI); GEO.back.translate(0, 1.7, -(CARL - .4) - .005);
        const gear = [bx(2.0, .3, CARL - 1.4, 0, .32, -(CARL - .4) / 2)];
        [.17, .83].forEach(f => { const zc = -(CARL - .4) * f; gear.push(bx(2.1, .28, 2.6, 0, .38, zc)); [-1, 1].forEach(sx => [-.8, .8].forEach(dz => gear.push(cyl(.34, .34, .14, 18, sx * 1.0, .36, zc + dz, 0, Math.PI / 2)))); });
        GEO.gear = merge(gear);
        const pz = -(CARL - .4) / 2, pan = [rbox(1.1, .26, 1.8, .08, 0, 2.98, -3), rbox(1.1, .26, 1.8, .08, 0, 2.98, -(CARL - .4) + 3), bx(.9, .1, .7, 0, 3.02, pz)];
        [-1, 1].forEach(s => { const a = cyl(.025, .025, 1.05, 5, 0, 0, 0, 0, 0); a.rotateX(s * .9); a.translate(0, 3.42, pz + s * .3); pan.push(a); pan.push(cyl(.02, .02, 1.3, 5, 0, 3.78, pz + s * .08, 0, Math.PI / 2)); });
        pan.push(bx(1.5, .04, .1, 0, 3.86, pz));
        GEO.roofU = merge(pan);
        /* low: body + roof + running gear of each livery in one vertex-coloured draw */
        if (LOW) { GEO.hurPL = merge([vc(GEO.hurPost.clone(), MAT.post.color), vc(GEO.lampS.clone().translate(-1.06, 1.18, 0), '#ffc24a')]); GEO.barPL = merge([vc(GEO.barPost.clone(), MAT.post.color), vc(GEO.lampS.clone().translate(1.14, 2.75, 0), '#ffc24a')]); }
        if (LOW) GEO.carLow = LV.map(v => merge([vc(GEO.car.clone(), v.body.color), vc(GEO.roofU.clone(), v.roof.color), vc(GEO.gear.clone(), '#2c3036')]));
        GEO.hglow = merge([new T3.PlaneGeometry(1.1, 1.1).translate(-.72, .95, .06), new T3.PlaneGeometry(1.1, 1.1).translate(.72, .95, .06)]);
        GEO.lights = merge([new T3.CircleGeometry(.13, 16).translate(-.72, .95, .02), new T3.CircleGeometry(.13, 16).translate(.72, .95, .02)]);
        /* ramp wedge + legs */
        const h = TOP - .03, w = 1.12, P = [], N = [], U = [], l = Math.hypot(RL, h), ny = RL / l, nz = h / l;
        const pushQ = (a, b, c, d, n, uv) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) N.push(...n); U.push(uv[0], uv[1], uv[2], uv[3], uv[4], uv[5], uv[0], uv[1], uv[4], uv[5], uv[6], uv[7]); };
        pushQ([-w, 0, RL], [w, 0, RL], [w, h, 0], [-w, h, 0], [0, ny, nz], [0, 0, 1, 0, 1, l / 2.5, 0, l / 2.5]);
        [-1, 1].forEach(sd => { const tri = sd > 0 ? [[w, 0, RL], [w, 0, 0], [w, h, 0]] : [[-w, 0, RL], [-w, h, 0], [-w, 0, 0]]; tri.forEach(p => { P.push(...p); N.push(sd, 0, 0); U.push(.05, p[1] / 4); }); });
        pushQ([w, 0, 0], [-w, 0, 0], [-w, h, 0], [w, h, 0], [0, 0, -1], [.1, 0, .9, 0, .9, .5, .1, .5]);
        const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); rg.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); rg.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); GEO.ramp = own(rg);
        const legs = []; [.3, .62].forEach(f => { const z = RL * f, yy = h * (1 - f) - .05; [-1, 1].forEach(sd => legs.push(bx(.12, yy, .12, sd * .95, yy / 2, z))); legs.push(bx(1.9, .12, .1, 0, yy - .06, z)); }); GEO.rampLegs = merge(legs);
        GEO.blob = own(new T3.PlaneGeometry(1.4, 1.4)); GEO.blob.rotateX(-Math.PI / 2);
    }
    const mesh = (g, m, cast, recv) => { const o = new T3.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = !!recv; o.matrixAutoUpdate = true; return o; };

    /* ---------- track segment pool ---------- */
    let planKind = 'open', planLeft = 8, lastKind = 'open';
    function nextKind() {
        if (planLeft <= 0) {
            const r = Math.random();
            if (planKind !== 'open') { planKind = 'open'; planLeft = 5 + (Math.random() * 6 | 0); }
            else if (r < .5) { planKind = 'tunnel'; planLeft = 4 + (Math.random() * 4 | 0); }
            else if (r < .8) { planKind = 'station'; planLeft = 2; }
            else planLeft = 4 + (Math.random() * 4 | 0);
        }
        planLeft--; return planKind;
    }
    function buildSeg() {
        const g = new T3.Group(), s = { g, k: 0, kind: 'open' }; g.name = 'seg';
        if (LOW) { s.trk = mesh(GEO.lowV.P0, MAT.trk); g.add(s.trk); } else { s.met = mesh(GEO.metalV[0], MAT.metV, false, true); s.cc = mesh(GEO.swc, MAT.conc, false, true); g.add(mesh(GEO.bed, MAT.gravel, false, true), s.cc, s.met); }
        s.open = new T3.Group(); s.lh = mesh(GEO.lampHead, MAT.lamp);
        if (LOW) { s.lp = null; } else { s.lp = null; }
        s.b = []; s.aw = []; if (true) { [0].forEach(i => { const m = mesh(BPAIR[0], MAT.bld[0], false, !LOW); m.rotation.y = i * Math.PI; s.b.push(m); s.open.add(m); if (!LOW) { const a = mesh(BAWN.find(x => x) || GEO.awn, MAT.awnV); a.rotation.y = i * Math.PI; s.aw.push(a); s.open.add(a); } }); } else for (let i = 0; i < 4; i++) { const m = mesh(BPROTO[0], MAT.bld[0], false, !LOW); m.aw = mesh(GEO.awn, MAT.awn[0]); if (!LOW) m.add(m.aw); s.b.push(m); s.open.add(m); }
        s.pr = LOW ? [] : [mesh(GEO.propsLow[0], MAT.prop, false, true)]; if (s.pr[1]) s.pr[1].rotation.y = Math.PI; s.pr.forEach(p => s.open.add(p));
        
        if (!LOW) { s.ray = mesh(GEO.ray, MAT.ray); s.ray.quaternion.setFromUnitVectors(new T3.Vector3(0, -1, 0), new T3.Vector3().copy(SUND).negate()); s.ray.renderOrder = 4; s.open.add(s.ray); }
        s.tun = new T3.Group(); s.tun.add(mesh(GEO.tun, MAT.tun, false, true), mesh(GEO.tunLight, MAT.tunLight), mesh(GEO.tunTray, MAT.dark), mesh(GEO.tunPool, MAT.tunPool));
        s.portal = new T3.Group(); s.portal.add(mesh(GEO.portal, MAT.tun, false, true), mesh(GEO.metro, MAT.metro));
        s.sta = new T3.Group(); if (LOW) s.sta.add(mesh(GEO.platAO, MAT.ao), mesh(GEO.sign, MAT.sign)); else s.sta.add(mesh(GEO.plat, MAT.plat, false, true), mesh(GEO.platAO, MAT.ao), mesh(GEO.pyel, MAT.yellow), mesh(GEO.pillar, MAT.white), mesh(GEO.canopy, MAT.canopy), mesh(GEO.canLight, MAT.lamp), mesh(GEO.sign, MAT.sign), mesh(GEO.signF, MAT.dark, !LOW)); s.adL = mesh(GEO.adL, MAT.ad[0]); s.adR = mesh(GEO.adR, MAT.ad[1]); s.sta.add(s.adL, s.adR);
        g.add(s.open, s.tun, s.portal, s.sta);
        scene.add(g); return s;
    }
    function decorate(s, kind) {
        s.kind = kind; s.open.visible = kind !== 'tunnel'; s.tun.visible = kind === 'tunnel'; s.portal.visible = kind === 'tunnel' && lastKind !== 'tunnel'; s.sta.visible = kind === 'station';
        s.lh.visible = kind === 'open'; if (s.lp) s.lp.visible = kind === 'open';
        if (true) s.b.forEach((m, j) => { const pi = (Math.random() * BPAIR.length) | 0; m.geometry = BPAIR[pi]; m.material = MAT.bld[(Math.random() * MAT.bld.length) | 0]; m.visible = kind !== 'tunnel'; const a = s.aw[j]; if (a) { a.visible = m.visible && !!BAWN[pi]; if (BAWN[pi]) a.geometry = BAWN[pi]; } });
        else for (let i = 0; i < 4; i++) {
            const m = s.b[i], side = i < 2 ? -1 : 1, pi = (Math.random() * BPROTO.length) | 0; m.geometry = BPROTO[pi]; m.material = MAT.bld[(Math.random() * MAT.bld.length) | 0];
            const dx = m.geometry.userData.w; m.position.set(side * (12.5 + dx / 2 + Math.random() * 2.5), 0, (i % 2 ? -SEG / 4 : SEG / 4) + rnd(-1.4, 1.4));
            m.visible = kind !== 'tunnel' && Math.random() > .22;
            m.aw.visible = Math.random() < .55; m.aw.material = pick(MAT.awn); m.aw.position.set(-side * dx / 2, 3.7 + Math.random() * .4, 0); m.aw.rotation.set(0, side > 0 ? Math.PI : 0, -.32); m.aw.scale.set(1, 1, 3 + Math.random() * 4);
        }
        segN++; const cp = segN % 2 === 0; if (s.met) { s.met.geometry = GEO.metalV[cp ? 0 : 1]; s.cc.geometry = kind === 'tunnel' ? GEO.concT : GEO.swc; } if (s.trk) s.trk.geometry = GEO.lowV[(cp ? 'P' : '1') + (kind === 'open' ? (Math.random() * 4) | 0 : kind === 'station' ? 's' : 't')];
        s.pr.forEach(p => { p.visible = kind === 'open' && !QS.dg; p.geometry = pick(GEO.propsLow); });
        if (s.ray) { s.ray.visible = kind === 'open' && !QS.dg && Math.random() < .7; s.ray.position.set(-9.5 - Math.random() * 3, rnd(7, 12), rnd(-8, 8)); }
        if (kind === 'station') { s.adL.material = pick(MAT.ad); s.adR.material = pick(MAT.ad); }
        lastKind = kind;
    }
    function buildSky() {
        const top = new T3.Color('#3c69a8'), mid = new T3.Color('#e2a59c'), hor = new T3.Color('#ffc994'), sunC = new T3.Color('#fff0c8');
        const m = own(new T3.ShaderMaterial({
            side: T3.BackSide, depthWrite: false, fog: false,
            uniforms: { top: { value: top }, mid: { value: mid }, hor: { value: hor }, sunC: { value: sunC }, sunD: { value: SUND }, dark: { value: 0 }, fogC: { value: new T3.Color('#e7a27c') } },
            vertexShader: 'varying vec3 vw;void main(){vw=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: 'uniform vec3 top;uniform vec3 mid;uniform vec3 hor;uniform vec3 sunC;uniform vec3 sunD;uniform vec3 fogC;uniform float dark;varying vec3 vw;void main(){vec3 d=normalize(vw);float h=d.y;vec3 c=mix(hor,mid,smoothstep(.0,.3,h));c=mix(c,top,smoothstep(.25,.9,h));float s=max(dot(d,sunD),0.);c=mix(c,fogC,(1.-smoothstep(-.02,.14,h))*.75);c+=sunC*(smoothstep(.9994,.9998,s)*2.6+pow(s,320.)*.7+pow(s,28.)*.27+pow(s,5.)*.12);c=mix(c,fogC,smoothstep(.0,-.08,h));c*=1.-dark*.6;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
        }));
        sky = new T3.Mesh(own(new T3.SphereGeometry(320, 32, 16)), m); sky.renderOrder = -2; sky.frustumCulled = false; scene.add(sky);
        skyL = (LOW ? [0, 1] : [0, 1, 2]).map(L => {
            const R = [250, 175, 128][L], H = [110, 70, 52][L], g = own(new T3.CylinderGeometry(R, R, H, 48, 1, true, Math.PI - 1.9, 3.8));
            const tx = L === 2 ? own(TX.sky[1].clone()) : TX.sky[L]; if (L === 2) { tx.repeat.set(1.4, 1); tx.offset.x = .37; tx.needsUpdate = true; }
            const mm = own(new T3.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, side: T3.BackSide, color: L === 2 ? 0x9a8f9e : 0xffffff }));
            const o = new T3.Mesh(g, mm); o.position.y = H / 2 - 6; o.renderOrder = -1; o.frustumCulled = false; scene.add(o); return o;
        });
        /* floating dust in the low sun (mid/high) */
        if (!LOW && !G3.REDUCED) {
            const N = 110, P = new Float32Array(N * 3); for (let i = 0; i < N; i++) { P[i * 3] = rnd(-9, 9); P[i * 3 + 1] = rnd(.3, 6); P[i * 3 + 2] = rnd(-26, 6); }
            const gg = new T3.BufferGeometry(); gg.setAttribute('position', new T3.BufferAttribute(P, 3).setUsage(T3.DynamicDrawUsage));
            const pm = own(new T3.PointsMaterial({ size: .07, map: TX.glow, color: 0xffd9a8, transparent: true, opacity: .55, depthWrite: false, blending: T3.AdditiveBlending, sizeAttenuation: true }));
            dust = new T3.Points(own(gg), pm); dust.frustumCulled = false; dust.renderOrder = 6; scene.add(dust); dust.userData.P = P;
        }
    }
    function buildLights() {
        hemi = new T3.HemisphereLight(0xffc9a0, 0x3a2a2a, .42); scene.add(hemi);
        /* golden-hour key light low in front of the runner, matching the sun in the sky: long shadows run toward the camera */
        sun = new T3.DirectionalLight(0xffb46b, 3.2);
        if (st.renderer.shadowMap.enabled) {
            sun.castShadow = true; const S = HIGH ? 2048 : 1024; sun.shadow.mapSize.set(S, S); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
            const c = sun.shadow.camera; c.left = -17; c.right = 17; c.top = 11; c.bottom = -9; c.near = 5; c.far = 110; sun.shadow.radius = 3;
        }
        scene.add(sun, sun.target);
        /* cool sky fill from behind the camera: warm/cool contrast on everything facing us */
        fill = new T3.DirectionalLight(0x9db8ff, 1.45); fill.position.set(7, 9, 14); scene.add(fill);
        rim = new T3.DirectionalLight(0x7fa6ff, 1.6); rim.position.set(-6, 5, -9); if (!LOW) scene.add(rim);
        tunLight = new T3.PointLight(0xffb060, 0, 26, 1.6); tunLight.position.set(0, 4.3, -2); scene.add(tunLight);
        CFOG.open = new T3.Color('#e7a27c'); CFOG.tun = new T3.Color('#1c120c'); fogC = new T3.Color().copy(CFOG.open);
        scene.fog = new T3.Fog(fogC, 18, 150); scene.environmentIntensity = ENVI;
    }
    function buildStreaks() {
        const N = G3.REDUCED ? 0 : LOW ? 18 : 44; if (!N) return;
        STREAK = { N, P: new Float32Array(N * 3), dummy: new T3.Object3D() };
        const m = own(new T3.MeshBasicMaterial({ color: 0xfff1de, transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, fog: false }));
        streaks = new T3.InstancedMesh(own(new T3.BoxGeometry(.02, .02, 2.6)), m, N); streaks.frustumCulled = false; streaks.renderOrder = 5;
        for (let i = 0; i < N; i++) respawnStreak(i, true);
        scene.add(streaks);
    }
    function respawnStreak(i, any) {
        const P = STREAK.P; let x = rnd(-8, 8); if (Math.abs(x) < 1.8) x = Math.sign(x || 1) * rnd(1.8, 8);
        P[i * 3] = x; P[i * 3 + 1] = rnd(.4, 6.5); P[i * 3 + 2] = any ? rnd(-45, 6) : rnd(-50, -35);
    }
    function buildDrone() {
        const g = new T3.Group(), dc = (q, c) => { const n = q.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } q.setAttribute('color', new T3.BufferAttribute(C, 3)); return q; };
        g.add(mesh(merge([dc(new T3.RoundedBoxGeometry(.55, .2, .55, 2, .06), MAT.dark.color), dc(merge([bx(1.1, .05, .07, 0, 0, 0), bx(.07, .05, 1.1, 0, 0, 0)]).rotateY(Math.PI / 4), MAT.post.color)]), MAT.prop, !LOW));
        const rot = own(new T3.MeshBasicMaterial({ color: 0xcfd6e0, transparent: true, opacity: .35, depthWrite: false }));
        const R = []; g.add(new T3.Mesh(merge([[.39, .39], [-.39, .39], [.39, -.39], [-.39, -.39]].map(p => new T3.CylinderGeometry(.24, .24, .01, 20).translate(p[0], .06, p[1]))), rot));
        const lr = new T3.Mesh(GEO.lampS, own(new T3.MeshBasicMaterial({ color: 0xff3040, toneMapped: false }))); lr.position.set(-.2, -.05, .3); g.add(lr);
        const lb = new T3.Mesh(GEO.lampS, own(new T3.MeshBasicMaterial({ color: 0x3a7bff, toneMapped: false }))); lb.position.set(.2, -.05, .3); g.add(lb);
        g.position.set(2.3, 3.5, 18); scene.add(g); drone = { g, R, lr, lb };
    }

    /* =====================================================================
       Pooled obstacles, pickups and particles (nothing is created per frame)
       ===================================================================== */
    const POOL = { car: [], ramp: [], hurdle: [], bar: [], block: [], tok: [], box: [] };
    function take(kind) { const p = POOL[kind]; for (let i = 0; i < p.length; i++) if (!p[i].busy) { p[i].busy = true; p[i].g.visible = true; return p[i]; } const it = MAKE[kind](); it.g.name = kind; if (INK[kind]) instKind(it, kind); it.busy = true; it.g.visible = true; p.push(it); return it; }
    /* barriers and ramps: every part of every copy is drawn by one InstancedMesh per part (the groups only carry the transform) */
    const INK = { hurdle: 1, bar: 1, block: 1, ramp: 1, car: 1 }; let IPL = null, IM4 = null; const CK = ['car0', 'car1', 'car2', 'car3', 'car4', 'car5', 'car6', 'car7'];
    function instKind(it, kind) {
        if (!IPL) { IPL = {}; IM4 = new T3.Matrix4(); }
        const ch = kind === 'car' ? [it.body, it.sR, it.fr, it.bk, it.sh, it.gear, it.roof].filter(Boolean) : it.g.children.slice();
        it.parts = ch; ch.forEach(c => it.g.remove(c));
    }
    /* key: one set of instanced meshes per kind (per livery for cars), built from the first copy that uses it */
    function instPut(it, key) {
        if (!IPL || !it.parts || !it.g.visible) return; key = key || it.g.name; let P = IPL[key];
        if (!P) P = IPL[key] = it.parts.map(c => { const N = it.g.name === 'car' ? 48 : 32, im = new T3.InstancedMesh(c.geometry, c.material, N); im.instanceMatrix.setUsage(T3.DynamicDrawUsage); im.count = 0; im.visible = false; im.frustumCulled = true; im.castShadow = c.castShadow; im.receiveShadow = c.receiveShadow; im.renderOrder = c.renderOrder; scene.add(im); return { im, n: 0, N }; });
        const g = it.g; g.updateMatrix();
        for (let j = 0; j < P.length; j++) { const p = P[j], c = it.parts[j]; if (!c.visible || p.n >= p.N) continue; c.updateMatrix(); IM4.multiplyMatrices(g.matrix, c.matrix); p.im.setMatrixAt(p.n++, IM4); }
    }
    function instBegin() { if (IPL) for (const k in IPL) { const P = IPL[k]; for (let j = 0; j < P.length; j++) P[j].n = 0; } }
    function instEnd() { if (IPL) for (const k in IPL) { const P = IPL[k]; for (let j = 0; j < P.length; j++) { const p = P[j]; if (p.im.count !== p.n || p.n) { p.im.count = p.n; p.im.visible = p.n > 0; p.im.instanceMatrix.needsUpdate = true; if (p.n) p.im.computeBoundingSphere(); } } } }
    function give(it) { if (!it) return; it.busy = false; it.g.visible = false; it.g.scale.set(1, 1, 1); }
    const bblob = (sx, sz) => { const b = mesh(GEO.blob, MAT.carBlob); b.scale.set(sx, 1, sz); b.position.y = .55; b.renderOrder = 1; return b; };
    const MAKE = {
        car() {
            const g = new T3.Group(), L = LV[0];
            const body = LOW ? mesh(GEO.carLow[0], MAT.prop) : mesh(GEO.car, L.body, true, true), sR = mesh(GEO.sides, L.side), sL = sR, fr = mesh(GEO.front, L.front), bk = mesh(GEO.back, L.front);
            const gear = LOW ? null : mesh(GEO.gear, MAT.dark), roof = LOW ? null : mesh(GEO.roofU, L.roof), lt = mesh(GEO.lights, MAT.tail), hg1 = mesh(GEO.hglow, MAT.hglow), hg2 = hg1, sh = mesh(GEO.carBlob, MAT.carBlob); sh.renderOrder = 1;
            hg1.renderOrder = 4; g.add(sh, body, sR, fr, bk, lt, hg1); if (!LOW) g.add(gear, roof); g.visible = false; scene.add(g); return { g, body, sR, sL, fr, bk, roof, gear, lt, hg1, hg2, sh };
        },
        ramp() { const g = new T3.Group(); g.add(mesh(GEO.ramp, MAT.ramp, !LOW, true), mesh(GEO.rampLegs, MAT.post)); g.visible = false; scene.add(g); return { g }; },
        hurdle() { const g = new T3.Group(), lamp = LOW ? new T3.Object3D() : mesh(GEO.lampS, MAT.amber); lamp.position.set(-1.06, 1.18, 0); g.add(bblob(1.9, .8), mesh(GEO.hurBoard, MAT.board[0], !LOW), (LOW ? mesh(GEO.hurPL, MAT.prop) : mesh(GEO.hurPost, MAT.post, true)), lamp); g.visible = false; scene.add(g); return { g, lamp }; },
        bar() { const g = new T3.Group(), lamp = LOW ? new T3.Object3D() : mesh(GEO.lampS, MAT.amber); lamp.position.set(1.14, 2.75, 0); g.add(bblob(2.1, .8), mesh(GEO.barBoard, MAT.board[1], !LOW), (LOW ? mesh(GEO.barPL, MAT.prop) : mesh(GEO.barPost, MAT.post, true)), lamp); g.visible = false; scene.add(g); return { g, lamp }; },
        block() { const g = new T3.Group(), lamp = mesh(GEO.lampS, MAT.red); lamp.position.set(0, 1.8, -.55); lamp.scale.setScalar(1.2); g.add(bblob(2.2, 1.9), mesh(GEO.blk, MAT.block, true, true), mesh(GEO.blkHz, MAT.hz), lamp); g.visible = false; scene.add(g); return { g, lamp }; },
        tok() {
            const g = new T3.Group(), body = mesh(GEO.tok, MAT.tok), face = new T3.Object3D(), glow = new T3.Sprite(MAT.tokGlow), beam = mesh(GEO.beam, MAT.beam); beam.add(mesh(GEO.bring, MAT.bring));
            glow.scale.set(3.2, 3.2, 1); glow.position.z = -.35; glow.visible = !LOW; body.visible = !LOW; face.renderOrder = 3; beam.renderOrder = 4; beam.visible = false; g.add(glow, beam); g.visible = false; scene.add(g); return { g, body, face, glow, beam };
        },
        box() { const g = new T3.Group(), m = mesh(GEO.box, MAT.box), glow = new T3.Sprite(MAT.boxGlow); glow.scale.set(2.4, 2.4, 1); g.add(glow, m); g.visible = false; scene.add(g); return { g, m }; }
    };
    /* coins: one instanced mesh */
    let COIN = null;
    function buildCoins() {
        const N = 220, im = new T3.InstancedMesh(GEO.coin, MAT.coin, N); im.frustumCulled = false; im.castShadow = false;
        const dm = new T3.Object3D(), free = []; dm.scale.setScalar(0); dm.updateMatrix();
        for (let i = N - 1; i >= 0; i--) { im.setMatrixAt(i, dm.matrix); free.push(i); }
        im.instanceMatrix.setUsage(T3.DynamicDrawUsage); scene.add(im); COIN = { im, free, dm, zero: dm.matrix.clone() };
    }
    /* particles: one additive point cloud used as a ring buffer */
    let PF = null;
    function buildParticles() {
        const N = LOW ? 160 : 420, g = new T3.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) P[i * 3 + 1] = -99;
        g.setAttribute('position', new T3.BufferAttribute(P, 3).setUsage(T3.DynamicDrawUsage)); g.setAttribute('color', new T3.BufferAttribute(C, 3).setUsage(T3.DynamicDrawUsage));
        const m = own(new T3.PointsMaterial({ size: LOW ? .16 : .13, map: TX.glow, vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, sizeAttenuation: true, fog: false }));
        const pts = new T3.Points(own(g), m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
        PF = { N, P, C, V: new Float32Array(N * 3), B: new Float32Array(N * 3), L: new Float32Array(N), ML: new Float32Array(N), G: new Float32Array(N), head: 0, alive: 0, g };
    }
    const tmpC = { r: 0, g: 0, b: 0 };
    function hexRGB(h) { tmpC.r = ((h >> 16) & 255) / 255; tmpC.g = ((h >> 8) & 255) / 255; tmpC.b = (h & 255) / 255; return tmpC; }
    function emit(x, y, z, hex, n, sp, up, life, grav) {
        if (!PF || G3.REDUCED) return; if (LOW) n = Math.ceil(n * .5); const c = hexRGB(hex);
        for (let k = 0; k < n; k++) {
            const i = PF.head; PF.head = (PF.head + 1) % PF.N;
            const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - u * u), s = sp * (.35 + Math.random() * .65);
            PF.P[i * 3] = x; PF.P[i * 3 + 1] = y; PF.P[i * 3 + 2] = z;
            PF.V[i * 3] = r * Math.cos(a) * s; PF.V[i * 3 + 1] = Math.abs(u) * s * (up || 1) + (up || 0) * 1.5; PF.V[i * 3 + 2] = r * Math.sin(a) * s;
            const lf = (life || .7) * (.6 + Math.random() * .4); PF.L[i] = PF.ML[i] = lf; PF.G[i] = grav == null ? 7 : grav;
            const j = .75 + Math.random() * .25; PF.B[i * 3] = c.r * j; PF.B[i * 3 + 1] = c.g * j; PF.B[i * 3 + 2] = c.b * j;
        }
        PF.alive = 1.2;
    }
    /* chunky shards (gold stars / red chunks) + an expanding pickup ring */
    let CHK = null, PRING = null;
    function chunks(x, y, z, mat, n, sp, sc) {
        if (G3.REDUCED || !scene) return;
        if (!CHK) { CHK = { im: {}, list: [], d: new T3.Object3D() }; }
        let im = CHK.im[mat.uuid]; if (!im) { im = CHK.im[mat.uuid] = new T3.InstancedMesh(GEO.chunk, mat, 12); im.count = 0; im.frustumCulled = false; scene.add(im); im.P = []; for (let i = 0; i < 12; i++) im.P.push({ p: new T3.Vector3(), v: new T3.Vector3(), r: new T3.Euler(), w: new T3.Vector3(), l: 0, s: 1 }); CHK.list.push(im); }
        for (let k = 0; k < n; k++) { const c = im.P.find(q => q.l <= 0); if (!c) break; c.p.set(x, y, z); const a = k / n * TAU + Math.random() * .4; c.v.set(Math.cos(a) * sp, Math.random() * sp * .6 + 2, Math.sin(a) * sp * .5); c.w.set(Math.random() * 12, Math.random() * 12, Math.random() * 6); c.l = .75; c.s = sc || 1; }
    }
    function ringPop(x, y, z) {
        if (G3.REDUCED || !scene) return;
        if (!PRING) { PRING = new T3.Mesh(GEO.pring, MAT.pring); PRING.renderOrder = 5; scene.add(PRING); }
        PRING.position.set(x, y, z); PRING.t = 0; PRING.visible = true;
    }
    function stepChunks(dt, worldV) {
        if (CHK) for (const im of CHK.list) { let j = 0; const d = CHK.d; for (const c of im.P) { if (c.l <= 0) continue; c.l -= dt; if (c.l <= 0) continue; c.v.y -= 11 * dt; c.p.x += c.v.x * dt; c.p.y = Math.max(.45, c.p.y + c.v.y * dt); c.p.z += (c.v.z + worldV) * dt; c.r.x += c.w.x * dt; c.r.y += c.w.y * dt; d.position.copy(c.p); d.rotation.copy(c.r); d.scale.setScalar(c.s * Math.min(1, c.l / .3)); d.updateMatrix(); im.setMatrixAt(j++, d.matrix); } im.count = j; if (j) im.instanceMatrix.needsUpdate = true; }
        if (PRING && PRING.visible) { PRING.t += dt; const k = PRING.t / .32; if (k >= 1) PRING.visible = false; else { PRING.scale.setScalar(.6 + k * 2.4); PRING.material.opacity = (1 - k) * .9; PRING.position.z += worldV * dt; } }
    }
    function stepParticles(dt, worldV) {
        stepChunks(dt, worldV);
        if (!PF || PF.alive <= 0) return; PF.alive -= dt;
        const P = PF.P, V = PF.V, C = PF.C, B = PF.B, L = PF.L;
        for (let i = 0; i < PF.N; i++) {
            if (L[i] <= 0) { if (C[i * 3] !== 0) { C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 0; P[i * 3 + 1] = -99; } continue; }
            L[i] -= dt; const k = Math.max(0, L[i] / PF.ML[i]);
            V[i * 3 + 1] -= PF.G[i] * dt; V[i * 3] *= .97; V[i * 3 + 2] *= .97;
            P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] += V[i * 3 + 1] * dt; P[i * 3 + 2] += (V[i * 3 + 2] + worldV) * dt;
            C[i * 3] = B[i * 3] * k; C[i * 3 + 1] = B[i * 3 + 1] * k; C[i * 3 + 2] = B[i * 3 + 2] * k;
        }
        PF.g.attributes.position.needsUpdate = true; PF.g.attributes.color.needsUpdate = true;
    }

    /* =====================================================================
       Game state + rules (ported 1:1 from the first Word Dash)
       ===================================================================== */
    const S = { mode: 'menu', objs: [], segs: [], dist: 0, speed: 0, lane: 1, x: 0, y: 0, vy: 0, roll: 0, pow: {}, powMax: {}, stats: {}, ts: 1, t: 0, camY: 0, paused: false };
    let root = null, ui = {}, RN = null;   // DOM root, HUD refs, runner rig
    const tmpV = { x: 0, y: 0 };
    let V3 = null;
    function proj(x, y, z) { V3.set(x, y, z).project(cam); tmpV.x = (V3.x + 1) / 2 * st.w; tmpV.y = (1 - V3.y) / 2 * st.h; return V3.z < 1 ? tmpV : null; }
    function addObj(o) { S.objs.push(o); return o; }
    function drop(o) {
        if (o.k === 'train') { for (let i = 0; i < o.cars.length; i++) give(o.cars[i]); give(o.rampIt); }
        else if (o.k === 'coin') { if (o.idx >= 0) { COIN.im.setMatrixAt(o.idx, COIN.zero); COIN.free.push(o.idx); COIN.dirty = true; o.idx = -1; } }
        else give(o.it);
    }
    const solidHit = (l, a, b) => { for (const o of S.objs) if (o.solid && !o.gone && o.lane === l && o.dn < b && o.df > a) return true; return false; };
    const anyHit = (l, a, b) => { for (const o of S.objs) if (!o.gone && o.lane === l && o.dn - (o.ramp ? RL : 0) < b && (o.df != null ? o.df : o.dn) > a) return true; return false; };
    const resv = l => S.mv && S.mv.lane === l;
    function corridor(l, a, b) { for (let m = 0; m < 3; m++) if (m !== l && !resv(m) && !solidHit(m, a - 18, b + 18)) return true; return false; }
    const canSolid = (l, a, b) => !resv(l) && !anyHit(l, a - 3, b + 3) && corridor(l, a, b);
    function train(lane, dn, cars, liv, o) {
        o = o || {}; const len = cars * CARL - .4, ob = { k: 'train', lane, dn, len, df: dn + len, top: TOP, solid: true, v: o.v || 0, cars: [], liv, rampIt: null };
        for (let k = 0; k < cars; k++) {
            const c = take('car'), L = LV[liv]; c.liv = liv; if (LOW) c.body.geometry = GEO.carLow[liv]; else c.body.material = L.body; c.sR.material = c.sL.material = L.side; c.fr.material = c.bk.material = L.front; if (c.roof) c.roof.material = L.roof;
            c.fr.visible = k === 0; c.lt.visible = k === 0; c.lt.material = ob.v ? MAT.head : MAT.tail; c.hg1.visible = c.hg2.visible = k === 0 && !!ob.v; c.bk.visible = k === cars - 1; ob.cars.push(c);
            /* one contact shadow for the whole train, stretched under every car */
            c.sh.visible = k === 0; if (k === 0) { const s = (cars * CARL + .4) / (CARL + .4); c.sh.scale.set(1, 1, s); c.sh.position.z = -(cars * CARL - .4) / 2 + s * (CARL - .4) / 2; }
        }
        if (o.ramp) { ob.ramp = true; ob.rampIt = take('ramp'); }
        return addObj(ob);
    }
    const barNear = (l, d) => S.objs.some(o => o.k === 'bar' && !o.gone && o.lane === l && Math.abs(o.dn - d) < 18);
    const letNear = (l, d) => S.objs.some(o => o.k === 'let' && !o.gone && o.lane === l && Math.abs(o.dn - d) < 18);
    function barrier(k, lane, d) { if (k === 'bar' && letNear(lane, d)) k = 'hurdle'; const it = take(k); return addObj({ k, lane, dn: d, it }); }
    function block(lane, d) { const it = take('block'); return addObj({ k: 'block', lane, dn: d, df: d + 1.1, len: 1.1, top: 1.75, solid: true, it }); }
    function coin(lane, d, y) { if (!COIN.free.length) return null; return addObj({ k: 'coin', lane, dn: d, y, idx: COIN.free.pop(), ph: Math.random() * TAU, pull: 0 }); }
    function coinLine(lane, d, n, yf) { for (let i = 0; i < n; i++) coin(lane, d + i * 2.3, yf ? yf(i) : 1.0); }
    function letterTok(lane, d, ch, row, y) {
        const it = take('tok'); it.li = Math.max(0, AZ.indexOf(ch)); it.body.material = MAT.tok; it.glow.material = MAT.tokGlow; it.beam.visible = false;
        const o = addObj({ k: 'let', lane, dn: d, y, ch, row, it, hint: false, sp: 0 }); row.tokens.push(o); return o;
    }
    function mbox(lane, d) { const it = take('box'); return addObj({ k: 'box', lane, dn: d, y: 1.25, it }); }
    function mvTick() {
        if (S.tutQ && S.tutQ.length) return;
        if (!S.mv) {
            if (S.dist > 380 && Math.random() < .004 + .004 * clamp(S.dist / 3000, 0, 1)) { const l = (Math.random() * 3) | 0; let ok = false; for (let m = 0; m < 3; m++) if (m !== l && !solidHit(m, S.dist, S.dist + VIEW + 60)) ok = true; if (ok) S.mv = { lane: l, t: 0 }; }
            return;
        }
        S.mv.t++; const l = S.mv.lane; let busy = false;
        for (const o of S.objs) if (!o.gone && o.lane === l && (o.df != null ? o.df : o.dn) > S.dist - 1) { busy = true; break; }
        if (!busy) { const lv = clamp(S.dist / 3000, 0, 1); train(l, S.dist + VIEW, 2 + (Math.random() < .5 ? 1 : 0), (Math.random() * 3) | 0, { v: 8 + 6 * lv }); S.mv = null; }
        else if (S.mv.t > 900) S.mv = null;
    }
    function genRow(d, gap) {
        S.rowN++;
        if (S.tutQ && S.tutQ.length) { if (d >= S.tutQ[0].d) tutRow(S.tutQ.shift()); return; }
        const lv = clamp(S.dist / 3000, 0, 1), free = [0, 1, 2].filter(l => !resv(l) && !anyHit(l, d - 4, d + 4));
        if (S.word && S.got < S.word.en.length) { const dm = d + gap * .5, fm = [0, 1, 2].filter(l => !resv(l) && !anyHit(l, dm - 5, dm + 5)); if (fm.length) letterRow(dm, fm); }
        if (!free.length) return;
        const r = Math.random();
        if (r < .3) trainRow(d, lv, free);
        else if (r < .62) barrierRow(d, free, lv);
        else if (r < .75 + lv * .05) blockRow(d, free, lv);
        else { const l = pick(free); if (!anyHit(l, d - 2, d + 20)) coinLine(l, d, 8); }
        if (Math.random() < .09 && S.dist - S.lastBox > 200) { const f = free.filter(l => !anyHit(l, d + 6, d + 10)); if (f.length) { mbox(pick(f), d + 8); S.lastBox = S.dist; } }
    }
    function trainRow(d, lv, free) {
        const lanes = shuffle([0, 1, 2]); let placed = 0;
        for (const l of lanes) {
            if (placed >= (Math.random() < .3 + lv * .3 ? 2 : 1)) break;
            const cars = 1 + ((Math.random() * (1 + lv * 2.2)) | 0), len = Math.min(3, cars) * CARL - .4;
            if (!canSolid(l, d, d + len)) continue;
            const ramp = Math.random() < .45 && !anyHit(l, d - RL - 3, d);
            train(l, d, Math.min(3, cars), Math.random() < .25 ? 3 : (Math.random() * 3) | 0, { ramp }); placed++;
            if (ramp && Math.random() < .75) coinLine(l, d - RL + 1, Math.floor((RL + len) / 2.3), i => { const dd = d - RL + 1 + i * 2.3; return dd < d ? TOP * (dd - (d - RL)) / RL + .95 : TOP + .95; });
        }
        free.filter(l => !anyHit(l, d - 3, d + 3)).forEach(l => { if (Math.random() < .45) { if (!anyHit(l, d, d + 18)) coinLine(l, d, 7); } else if (Math.random() < .25 + lv * .3) barrier(Math.random() < .55 ? 'hurdle' : 'bar', l, d + 4); });
    }
    function barrierRow(d, free) {
        let n = 0; free.forEach(l => { const r = Math.random(); if (r < .44) { barrier('hurdle', l, d); n++; if (Math.random() < .4) coinLine(l, d - 4.6, 5, i => 1.05 + 1.25 * (1 - Math.pow((i - 2) / 2.3, 2))); } else if (r < .8) { barrier('bar', l, d); n++; } });
        if (!n) barrier(Math.random() < .5 ? 'hurdle' : 'bar', pick(free), d);
    }
    function blockRow(d, free, lv) {
        let n = 0; shuffle(free).forEach(l => { if (n < (lv > .3 && Math.random() < .5 ? 2 : 1) && canSolid(l, d, d + 1.1)) { block(l, d); n++; } });
        const f = free.filter(l => !anyHit(l, d - 2, d + 16)); if (f.length && Math.random() < .6) coinLine(pick(f), d - 2, 6);
    }
    function letterRow(d, free) {
        const w = S.word; if (!w) return false; const need = w.en[S.got], dec = S.spelled === 0 && S.got < 2 ? 1 : 2;
        const lanes = shuffle(free.filter(l => !anyHit(l, d - 5, d + 5) && !barNear(l, d))); if (!lanes.length) return false;
        const use = lanes.slice(0, Math.min(lanes.length, dec + 1)), L = rowLetters(need, use.length), row = { id: ++S.rowId, res: null, tokens: [], need };
        use.forEach((l, i) => letterTok(l, d, L[i], row, 2.35));
        S.need = false; S.letRow = S.rowN; return true;
    }
    /* a new word: put letter rows into the stretch of track that is already built */
    function fillLetters() { if (S.tutQ && S.tutQ.length) return; for (let d = S.dist + 34; d < S.nextRow - 8; d += 27) { if (S.objs.some(o => o.k === 'let' && !o.gone && Math.abs(o.dn - d) < 10)) continue; const f = [0, 1, 2].filter(l => !resv(l) && !anyHit(l, d - 5, d + 5)); if (f.length) letterRow(d, f); } }
    /* the right letter plus look-alike decoys, in random order */
    function rowLetters(need, n) { const out = [need]; while (out.length < n) { const c = Math.random() < .6 ? pick((CONF[need] || AZ).split('')) : pick(AZ.split('')); if (out.indexOf(c) < 0) out.push(c); } return shuffle(out); }
    /* after a letter is taken: rows far ahead switch to the next letter, near rows without it fade away */
    function retarget(done) {
        const need = !done && S.word ? S.word.en[S.got] : null, rows = new Map();
        S.objs.forEach(o => { if (o.k === 'let' && !o.gone && !o.fade && !o.row.res) rows.set(o.row, 1); });
        rows.forEach((_, row) => {
            const mn = Math.min(...row.tokens.map(t => t.dn - S.dist));
            if (need && mn > 22) { const L = rowLetters(need, row.tokens.length); row.need = need; row.tokens.forEach((t, i) => { t.ch = L[i]; t.it.li = Math.max(0, AZ.indexOf(L[i])); t.sp = 1; }); }
            else if (!need || row.tokens.every(t => t.ch !== need)) { row.res = 'skip'; row.tokens.forEach(t => { t.fade = t.fade || 1; }); }
        });
    }
    /* first run: a short guided start (jump, roll, change track, grab a letter) */
    function tutRow(q) {
        if (q.k === 'hurdle' || q.k === 'bar') [0, 1, 2].forEach(l => { const o = barrier(q.k, l, q.d); if (l === 1) o.tut = q.k; });
        else if (q.k === 'side') { [1, 2].forEach(l => { const o = block(l, q.d); o.tut = 'side'; }); coinLine(0, q.d - 10, 6); }
    }
    /* ---------- word hunt ---------- */
    function nextWord() {
        const d = Dd(), n = S.spelled, tiers = n < 2 ? [0] : n < 4 ? [0, 1] : n < 7 ? [1] : n < 10 ? [1, 2] : [1, 2, 2], t = pick(tiers);
        let c = WLX().filter(w => tierOf(w) === t && !S.used[w.en]); if (!c.length) c = WLX().filter(w => tierOf(w) === t);
        if (!c.length) c = WLX().slice(); c = c.map(w => ({ w, k: (d.words[w.en] || 0) + Math.random() * 1.5 })).sort((a, b) => a.k - b.k).slice(0, 8);
        const w = pick(c).w; S.used[w.en] = 1; S.word = w; S.got = 0; S.wmiss = 0; S.missAt = 0; S.need = true; S.lensOn = S.lens > 0; if (S.lens > 0) S.lens--;
        board(); say(); fillLetters();
    }
    function say() { if (S.word) speak(S.word.en.toLowerCase()); }
    function letterTone(k) { const f = 660 * Math.pow(2, Math.min(12, k * 2) / 12); try { G3.sfx.tick(); } catch (e) { } toneF(f, .25, 'sine', .2); toneF(f * 2, .18, 'sine', .06, .03); toneF(f * 1.5, .3, 'triangle', .08, .07); }
    let AC = null;
    function toneF(f, d, type, v, delay) {
        if (G3.sfx.muted) return; try {
            AC = AC || new (W.AudioContext || W.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume().catch(() => { });
            const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .6, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .05);
        } catch (e) { }
    }
    function horn() {
        if (G3.sfx.muted) return; try {
            AC = AC || new (W.AudioContext || W.webkitAudioContext)(); const t = AC.currentTime, f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 1500;
            g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .08); g.gain.setValueAtTime(.07, t + .75); g.gain.exponentialRampToValueAtTime(.0001, t + 1.15); f.connect(g); g.connect(AC.destination);
            [311, 370, 466].forEach(fr => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 1.2); });
        } catch (e) { }
    }
    function beep() { toneF(1180, .09, 'square', .04); toneF(880, .09, 'square', .04, .12); }
    function takeLetter(o) {
        const row = o.row; row.res = o.ch; for (const x of row.tokens) if (x !== o) x.fade = 1;
        o.gone = true; o.pop = 1; const w = S.word, need = w ? w.en[S.got] : null; if (!w) return;
        const wz = S.dist - o.dn, p = proj(LX[o.lane], o.y, wz);
        if (o.ch === need) {
            S.got++; S.missAt = 0; S.score += 20 * S.mult; letterTone(S.got); G3.buzz(12);
            if (ui.live) ui.live.textContent = `${o.ch} correct`;
            if (p && S.got < w.en.length && !G3.REDUCED) flyLetter(p.x, p.y, S.got - 1, o.ch); else flap(S.got - 1, 'ok');
            emit(LX[o.lane], o.y, wz, 0xffe08a, 30, 6.5, 1.2, .8); chunks(LX[o.lane], o.y, wz, MAT.star, LOW ? 5 : 8, 4.5, 1); ringPop(LX[o.lane], o.y, wz); if (RN) RN.vf = .3;
            if (S.got >= w.en.length) wordDone(); else { S.need = true; retarget(); }
        } else {
            S.wmiss++; S.missAt++; if (S.missAt === 1) setTimeout(say, 450); if (ui.live) ui.live.textContent = `${o.ch} is not the next letter`; G3.sfx.bad(); G3.buzz([18, 40, 18]); flap(S.got, 'no', o.ch); st.shake(.26); S.need = true;
            o.it.body.material = MAT.tokBad; o.it.glow.material = MAT.tokGlowH; o.bad = 1;
            emit(LX[o.lane], o.y, wz, 0xff3a4e, 20, 7.5, 1, .75, 11); chunks(LX[o.lane], o.y, wz, MAT.tokBad, 8, 5, .9);
            if (RN) { RN.sq.x = .86; RN.sq.v = 0; } S.hitT = .25;
            const q = proj(S.x, S.y + 3.1, 0); if (q && root) { const xe = el('div', 'wd-x', '✕'); xe.style.left = q.x + 'px'; xe.style.top = q.y + 'px'; root.appendChild(xe); xe.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => xe.remove(); }
            const f = ui.flash; if (f) { f.className = 'wd-flash red on'; setTimeout(() => { if (f.isConnected) f.className = 'wd-flash red'; }, 120); }
        }
    }
    function wordDone() {
        const w = S.word, d = Dd(), perfect = S.wmiss === 0; S.spelled++; S.mult = Math.min(30, S.mult + 1);
        S.doneW.push({ w, miss: S.wmiss }); d.words[w.en] = (d.words[w.en] || 0) + 1; S.coins += w.en.length * 2; S.score += 100 * w.en.length * S.mult;
        G3.sfx.win(); banner(w, perfect); xHud(true); { const fr = 523 * Math.pow(2, Math.min(12, S.mult - 1) / 12); toneF(fr, .12, 'triangle', .05, .3); toneF(fr * 1.5, .16, 'triangle', .05, .42); } S.word = null; S.need = false; retarget(true); board(); S.fovKick = Math.max(S.fovKick, 5);
        try { G3.fx.confetti(st, { x: S.x, y: S.y + 2.4, z: -5 }, { n: 90, speed: 5 }); } catch (e) { }
        speak(w.en.toLowerCase() + '!');
        mev('spell', S.spelled); mev('long', w.en.length); if (perfect) mev('perfect', 1);
        clearTimeout(S.wT); S.wT = setTimeout(() => { if (S.mode === 'play' || S.mode === 'intro') nextWord(); }, 1500);
    }
    /* ---------- missions ---------- */
    let msC = null;
    function msList() {
        const d = Dd(); if (!msC || msC.lvl !== d.lvl) { const r = seeded(d.lvl * 977 + 13), pool = MT.slice(), out = []; while (out.length < 3) out.push(pool.splice((r() * pool.length) | 0, 1)[0]); msC = { lvl: d.lvl, l: out }; }
        return msC.l.map((m, i) => Object.assign({}, m, { t: m.t(d.lvl), i, p: d.ms.p[i] || 0, done: !!d.ms.done[i] }));
    }
    const mRew = l => 40 + l * 15;
    function mev(k, v) {
        if (S.mode === 'menu' || S.mode === 'shop') return; const d = Dd(); let ch = false;
        msList().forEach(m => {
            if (m.k !== k || m.done) return; const p = m.run ? Math.max(m.p, v) : m.p + v; d.ms.p[m.i] = p;
            if (p >= m.t) { d.ms.done[m.i] = 1; d.bank += mRew(d.lvl); S.msNew++; ch = true; G3.sfx.coin(); toast(`🎯 Mission done · +${mRew(d.lvl)} coins`, 2400); }
        });
        if (ch && d.ms.done.every(Boolean)) {
            d.lvl++; d.ms = { lvl: d.lvl, p: [0, 0, 0], done: [0, 0, 0] }; const bonus = 100 + 50 * d.lvl; d.bank += bonus; S.mult = Math.min(30, S.mult + 1); xHud(true);
            setTimeout(() => { if (!root) return; toast(`⭐ Level ${d.lvl + 1}! Runs now start at ×${1 + d.lvl} · +${bonus} coins`, 3000); try { G3.fx.confetti(st, { x: S.x, y: S.y + 3, z: -6 }, { n: 120 }); } catch (e) { } }, 2500);
        }
        save();
    }

    /* =====================================================================
       Runner: a procedural rig (robot armour or Alex) with a real run cycle
       ===================================================================== */
    function buildRunner(skinId) {
        const sk = SKINS.find(x => x.id === skinId) || SKINS[0], boy = sk.kind === 'boy', K = boy ? null : (SK[sk.sk] || SK.titan);
        const mats = [];
        const pm = (o) => { const m = HIGH ? new T3.MeshPhysicalMaterial(o) : new T3.MeshStandardMaterial(stdO(o)); mats.push(m); return m; };
        const glowC = new T3.Color(boy ? '#7cc4ff' : K.glow);
        const M = boy ? {
            skin: pm({ color: '#f0c39d', roughness: .55, sheen: .4, sheenColor: new T3.Color('#ffd9c2') }),
            top: pm({ color: '#1c1e22', roughness: .6, sheen: .6, sheenColor: new T3.Color('#5a6070') }),
            legs: pm({ color: '#28477c', roughness: .75, sheen: .5, sheenColor: new T3.Color('#8fb0e8') }),
            shoe: pm({ color: '#f4f4f2', roughness: .4, clearcoat: .4 }), sole: pm({ color: '#d84a2a', roughness: .5 }),
            hair: pm({ color: '#2a1a12', roughness: .5, sheen: .8, sheenColor: new T3.Color('#6a4630') }),
            glow: pm({ color: '#ff8a3d', emissive: '#ff8a3d', emissiveIntensity: .6, roughness: .4 })
        } : {
            armor: pm({ color: K.armor, metalness: .22, roughness: .32, clearcoat: 1, clearcoatRoughness: .1 }),
            dark: pm({ color: K.dark, metalness: .5, roughness: .45 }),
            joint: pm({ color: K.joint, metalness: .85, roughness: .35 }),
            glow: pm({ color: glowC, emissive: glowC, emissiveIntensity: 2.2, roughness: .3, toneMapped: false }),
            acc: pm({ color: K.acc || K.armor, emissive: K.acc || K.armor, emissiveIntensity: K.acc ? .22 : .06, metalness: .2, roughness: .36, clearcoat: .8, clearcoatRoughness: .2 })
        };
        const G = [];
        const cap = (r, l, m) => { const g = new T3.CapsuleGeometry(r, l, HIGH ? 6 : LOW ? 3 : 4, HIGH ? 14 : LOW ? 9 : 11); G.push(g); const o = new T3.Mesh(g, m); o.castShadow = true; return o; };
        const sph = (r, m, sx, sy, sz) => { const g = new T3.SphereGeometry(r, HIGH ? 24 : LOW ? 12 : 16, HIGH ? 16 : LOW ? 8 : 11); G.push(g); const o = new T3.Mesh(g, m); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; return o; };
        const rb = (w, h, d, r, m) => { const g = new T3.RoundedBoxGeometry(w, h, d, HIGH ? 3 : 2, r); G.push(g); const o = new T3.Mesh(g, m); o.castShadow = true; return o; };
        const grp = (x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); return g; };
        const rootG = grp(), squash = grp(), piv = grp(0, 1.0, 0); rootG.add(squash); squash.add(piv);
        const hips = grp(); piv.add(hips);
        const torso = grp(0, .06, 0); hips.add(torso);
        const A = boy ? M.top : M.armor, J = boy ? M.top : M.joint, Lg = boy ? M.legs : M.armor, Ft = boy ? M.shoe : M.dark;
        hips.add(sph(.15, boy ? M.legs : M.dark, 1.3, .8, .95));
        const chest = boy ? cap(.2, .24, M.top) : rb(.5, .5, .32, .12, M.armor); chest.position.y = .3; if (boy) chest.scale.set(1.15, 1, .8); torso.add(chest);
        const ab = boy ? cap(.16, .08, M.top) : rb(.36, .2, .26, .08, M.dark); ab.position.y = .08; torso.add(ab);
        /* back detail the camera sees: a glowing spine strip / a backpack */
        if (boy) { const bp = rb(.34, .36, .16, .07, M.glow); bp.position.set(0, .3, .2); torso.add(bp); const st2 = rb(.36, .05, .17, .02, M.top); st2.position.set(0, .3, .2); torso.add(st2); }
        else { const sp = rb(.08, .34, .05, .025, M.glow); sp.position.set(0, .3, .175); torso.add(sp); const pk = rb(.3, .26, .1, .05, M.dark); pk.position.set(0, .34, .19); torso.add(pk); sp.position.z = .25; }
        if (!boy) {
            const yoke = rb(.62, .12, .34, .05, M.dark); yoke.position.y = .52; torso.add(yoke);
            const pk2 = rb(.36, .4, .16, .06, M.armor); pk2.position.set(0, .32, .24); torso.add(pk2);
            const gs = rb(.05, .3, .04, .02, M.glow); gs.position.set(-.1, .32, .325); torso.add(gs); const gs2 = gs.clone(); gs2.position.x = .1; torso.add(gs2);
            const belt = rb(.42, .07, .3, .03, M.acc); belt.position.y = -.02; torso.add(belt);
        }
        let visM = null; const neck = grp(0, .58, 0); torso.add(neck);
        const head = grp(0, .17, 0); neck.add(head);
        if (boy) {
            head.add(sph(.16, M.skin, 1, 1.1, 1.02));
            const hair = sph(.168, M.hair, 1.04, .9, 1.06); hair.position.set(0, .05, .02); head.add(hair);
            const ear1 = sph(.04, M.skin, .6, 1, 1); ear1.position.set(-.16, 0, 0); head.add(ear1); const ear2 = ear1.clone(); ear2.position.x = .16; head.add(ear2);
        } else {
            const hd = rb(.32, .3, .32, .12, M.armor); head.add(hd);
            const vis = rb(.26, .08, .05, .03, M.glow); vis.position.set(0, .02, -.16); head.add(vis); visM = vis;
            [-1, 1].forEach(s => { const e = rb(.05, .12, .1, .02, M.glow); e.position.set(s * .17, 0, 0); head.add(e); });
            const ant = cap(.012, .14, M.joint); ant.position.set(.08, .22, .05); head.add(ant);
            const bv = rb(.24, .07, .04, .02, M.glow); bv.position.set(0, .03, .162); head.add(bv); const tip = sph(.03, M.glow); tip.position.set(.08, .31, .05); head.add(tip);
        }
        const mkArm = (s) => {
            const sh = grp(s * .3, .5, 0); torso.add(sh); sh.add(sph(.085, J));
            const up = cap(boy ? .068 : .085, .2, A); up.position.y = -.17; sh.add(up);
            if (!boy) { const pad = sph(.15, M.acc, 1.05, .8, 1.05); pad.position.set(s * .03, .05, 0); sh.add(pad); }
            const el = grp(0, -.33, 0); sh.add(el); el.add(sph(.06, boy ? M.top : M.joint));
            const fo = boy ? cap(.058, .18, M.skin) : rb(.17, .26, .18, .07, M.armor); fo.position.y = -.15; el.add(fo);
            if (!boy) { const cf = rb(.19, .06, .2, .025, M.acc); cf.position.y = -.24; el.add(cf); }
            const hand = sph(.06, boy ? M.skin : M.dark, 1, 1.1, 1); hand.position.y = -.29; el.add(hand);
            return { sh, el };
        };
        const mkLeg = (s) => {
            const hp = grp(s * .12, -.04, 0); hips.add(hp);
            const th = cap(boy ? .09 : .1, .26, Lg); th.position.y = -.22; hp.add(th);
            const kn = grp(0, -.45, 0); hp.add(kn); kn.add(sph(.075, boy ? M.legs : M.joint));
            const sh = cap(boy ? .075 : .085, .28, Lg); sh.position.y = -.22; kn.add(sh);
            if (!boy) { const sg = rb(.17, .24, .17, .06, M.armor); sg.position.set(0, -.3, .01); kn.add(sg); }
            const an = grp(0, -.46, 0); kn.add(an);
            const ft = boy ? rb(.14, .1, .28, .045, Ft) : rb(.19, .15, .34, .06, M.acc); ft.position.set(0, boy ? -.02 : -.01, -.06); an.add(ft);
            if (boy) { const so = rb(.15, .035, .29, .015, M.sole); so.position.set(0, -.07, -.06); an.add(so); }
            else { const tg = rb(.1, .03, .05, .01, M.glow); tg.position.set(0, 0, .09); an.add(tg); }
            return { hp, kn, an };
        };
        const aL = mkArm(-1), aR = mkArm(1), lL = mkLeg(-1), lR = mkLeg(1);
        /* shield bubble, super-jump ring, contact shadow */
        const bubM = new T3.MeshStandardMaterial({ color: '#9cc8ff', emissive: '#5b8cff', emissiveIntensity: .5, transparent: true, opacity: .18, roughness: .1, depthWrite: false, side: T3.DoubleSide }); mats.push(bubM);
        const bg = new T3.SphereGeometry(1.1, 32, 20); G.push(bg); const bub = new T3.Mesh(bg, bubM); bub.position.y = 1.05; bub.visible = false; rootG.add(bub);
        const ringM = new T3.MeshBasicMaterial({ color: '#22c3e6', toneMapped: false, transparent: true, opacity: .9 }); mats.push(ringM);
        const rgG = new T3.TorusGeometry(.55, .035, 8, 40); G.push(rgG); const ring = new T3.Mesh(rgG, ringM); ring.rotation.x = Math.PI / 2; ring.position.y = .06; ring.visible = false; rootG.add(ring);
        const blob = new T3.Mesh(GEO.blob, MAT.blob); blob.position.y = .03; blob.renderOrder = 1; rootG.add(blob);
        const stars = grp(0, 2.05, 0); [0, 1, 2].forEach(i => { const m = new T3.Mesh(GEO.chunk, MAT.star); m.position.set(Math.cos(i * TAU / 3) * .38, 0, Math.sin(i * TAU / 3) * .38); m.scale.setScalar(.8); stars.add(m); }); stars.visible = false; rootG.add(stars);
        /* merge same-material parts per bone group: far fewer draw calls */
        const keep = new Set([visM, bub, ring, blob]), bodyM = pm({ vertexColors: true, metalness: boy ? 0 : .25, roughness: boy ? .6 : .36, clearcoat: boy ? 0 : .7, clearcoatRoughness: .15, sheen: boy ? .4 : 0 });
        /* every bone group's parts go into ONE skinned mesh per material (bones = the pose groups): 2 draw calls for the whole body */
        const BONES = [], SKG = new Map();
        const mk = (gn) => {
            if (gn === stars) return; const by = new Map();
            gn.children.forEach(ch => { if (ch.isMesh && !keep.has(ch) && !ch.children.length) { const k = ch.material === M.glow ? M.glow : bodyM; if (!by.has(k)) by.set(k, []); by.get(k).push(ch); } });
            by.forEach((arr, m) => { const gs = arr.map(o => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); const c = o.material.color, n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } g.setAttribute('color', new T3.BufferAttribute(C, 3)); return g; }); let bi = BONES.indexOf(gn); if (bi < 0) { bi = BONES.length; BONES.push(gn); } gs.forEach(g => { const n = g.attributes.position.count, I = new Uint16Array(n * 4), Wt = new Float32Array(n * 4); for (let i = 0; i < n; i++) { I[i * 4] = bi; Wt[i * 4] = 1; } g.setAttribute('skinIndex', new T3.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T3.BufferAttribute(Wt, 4)); }); if (!SKG.has(m)) SKG.set(m, []); SKG.get(m).push(...gs); arr.forEach(o => gn.remove(o)); });
            gn.children.forEach(ch => { if (!ch.isMesh) mk(ch); });
        };
        mk(rootG);
        rootG.updateMatrixWorld(true); const skel = new T3.Skeleton(BONES, BONES.map(() => new T3.Matrix4()));
        SKG.forEach((gs, m) => { const mg = T3.mergeGeometries(gs, false); gs.forEach(g => g.dispose()); if (!mg) return; G.push(mg); const sm = new T3.SkinnedMesh(mg, m); sm.bind(skel, new T3.Matrix4()); sm.frustumCulled = false; sm.castShadow = m !== M.glow; rootG.add(sm); });
        rootG.scale.setScalar(1.28); rootG.name = 'run'; scene.add(rootG);
        return { visM, stars, gm: M.glow, vf: 0, root: rootG, squash, piv, hips, torso, neck, head, aL, aR, lL, lR, bub, ring, blob, mats, G, ph: 0, wAir: 0, wTuck: 0, wHit: 0, wIdle: 1, sq: G3.spring(1, 'bouncy'), lean: 0, boy, lastS: 0, wRun: 0 };
    }
    function disposeRunner(r) { if (!r) return; scene.remove(r.root); r.G.forEach(g => g.dispose()); r.mats.forEach(m => m.dispose()); }
    function reskin() { const old = RN; RN = buildRunner(Dd().skin); if (old) { RN.root.position.copy(old.root.position); RN.root.rotation.copy(old.root.rotation); disposeRunner(old); } }

    /* pose: blend run / air / tuck / hit / idle — all numbers, no allocation */
    function poseRunner(dt, t, live) {
        const R = RN; if (!R) return;
        const k = (target, cur, sp) => cur + (target - cur) * Math.min(1, dt * sp);
        const air = live && S.air && S.roll <= 0, tuck = live && S.roll > 0, hitP = (S.mode === 'crash' || S.mode === 'save' || S.mode === 'saveWait' || (S.mode === 'over' && !S.won)) ? 1 : (live && S.hitT > 0 ? .5 : 0);
        const idle = !live && !hitP;
        R.wAir = k(air ? 1 : 0, R.wAir, 12); R.wTuck = k(tuck ? 1 : 0, R.wTuck, 18); R.wHit = k(hitP, R.wHit, 8); R.wIdle = k(idle ? 1 : 0, R.wIdle, 6);
        const spd = live ? S.speed : 0; R.ph += dt * (live ? 4.2 + spd * .36 : 0);
        const ph = R.ph, s = Math.sin(ph), c = Math.cos(ph);
        /* run cycle */
        let thL = s * .95, thR = -s * .95;
        let knL = -(.2 + 1.25 * Math.max(0, c)), knR = -(.2 + 1.25 * Math.max(0, -c));
        let anL = .25 * Math.max(0, -s) - .1, anR = .25 * Math.max(0, s) - .1;
        let shL = -s * .85, shR = s * .85, elL = 1.25 + .25 * s, elR = 1.25 - .25 * s;
        let tor = -.24, twist = s * .14, bob = Math.abs(s) * .085 - .03, headX = .12;
        /* idle / menu: breathing + a friendly wave */
        const br = Math.sin(t * 1.8);
        const wave = S.waveT > 0 ? Math.sin(Math.min(1, (1.6 - S.waveT) * 3) * Math.PI / 2) : 0;
        const iTh = .04, iKn = -.08, iSh = .05, iThR = .2, iKnR = -.4, iEl = .3 + br * .03, iTor = .02 + br * .015;
        const iShR = lerp(-.05, 2.7, wave), iElR = lerp(.3, .5 + Math.sin(t * 12) * .45, wave);
        const wi = R.wIdle;
        thL = lerp(thL, iTh, wi); thR = lerp(thR, iThR, wi); knL = lerp(knL, iKn, wi); knR = lerp(knR, iKnR, wi); anL = lerp(anL, 0, wi); anR = lerp(anR, 0, wi);
        shL = lerp(shL, iSh, wi); shR = lerp(shR, iShR, wi); elL = lerp(elL, iEl, wi); elR = lerp(elR, iElR, wi); tor = lerp(tor, iTor, wi); twist = lerp(twist, Math.sin(t * .7) * .08, wi); bob = lerp(bob, br * .012, wi); headX = lerp(headX, Math.sin(t * .9) * .05, wi);
        /* jump: one knee up, arms reach */
        const wa = R.wAir, up = clamp(S.vy / 12, -1, 1);
        thL = lerp(thL, 1.15, wa); knL = lerp(knL, -1.5, wa); thR = lerp(thR, -.35 + up * .2, wa); knR = lerp(knR, -.55, wa);
        shL = lerp(shL, 1.9 + up * .6, wa); shR = lerp(shR, 2.1 + up * .5, wa); elL = lerp(elL, .9, wa); elR = lerp(elR, .7, wa); tor = lerp(tor, -.12, wa);
        const apx = wa * (1 - clamp(Math.abs(S.vy) / 6, 0, 1)); thR = lerp(thR, .95, apx); knR = lerp(knR, -1.7, apx); thL = lerp(thL, 1.45, apx); tor = lerp(tor, -.32, apx);
        /* roll: tight tuck */
        const wt = R.wTuck;
        thL = lerp(thL, 2.1, wt); thR = lerp(thR, 2.1, wt); knL = lerp(knL, -2.3, wt); knR = lerp(knR, -2.3, wt); shL = lerp(shL, 1.3, wt); shR = lerp(shR, 1.3, wt); elL = lerp(elL, 1.9, wt); elR = lerp(elR, 1.9, wt); tor = lerp(tor, -.9, wt); headX = lerp(headX, -.4, wt);
        /* hit: knocked back, arms out */
        const wh = R.wHit;
        const sit = live ? 0 : wh, ws = live ? wh : 0;
        thL = lerp(thL, .5, ws); thR = lerp(thR, .1, ws); knL = lerp(knL, -.6, ws); knR = lerp(knR, -.3, ws); shL = lerp(shL, 1.9, ws); shR = lerp(shR, 2.2, ws); elL = lerp(elL, .4, ws); elR = lerp(elR, .5, ws); tor = lerp(tor, .45, ws); headX = lerp(headX, .35, ws);
        thL = lerp(thL, 1.5, sit); thR = lerp(thR, 1.3, sit); knL = lerp(knL, -.25, sit); knR = lerp(knR, -.55, sit); shL = lerp(shL, -.55, sit); shR = lerp(shR, -.45, sit); elL = lerp(elL, .25, sit); elR = lerp(elR, .35, sit); tor = lerp(tor, .22, sit); headX = lerp(headX, .3 + Math.sin(t * 2.2) * .06, sit);
        R.lL.hp.rotation.x = thL; R.lR.hp.rotation.x = thR; R.lL.kn.rotation.x = knL; R.lR.kn.rotation.x = knR; R.lL.an.rotation.x = anL; R.lR.an.rotation.x = anR;
        R.aL.sh.rotation.x = shL; R.aR.sh.rotation.x = shR; R.aL.el.rotation.x = elL; R.aR.el.rotation.x = elR;
        R.aL.sh.rotation.z = lerp(-.12, live ? -.9 : -.3, wh) - wave * 0; R.aR.sh.rotation.z = lerp(.12, live ? .9 : .3, wh) + wave * .4;
        R.torso.rotation.x = tor; R.torso.rotation.y = twist; R.hips.rotation.y = -twist * .6; R.head.rotation.x = headX; R.head.rotation.y = -twist * .5;
        /* body root: bob, roll spin, crash fall */
        let py = 1.0 + bob * (1 - wa) * (1 - wt), rx = 0;
        if (S.roll > 0 && live) { const p = 1 - S.roll / ROLL; rx = -easeIO(p) * TAU; py = 1 - .45 * Math.sin(p * Math.PI); }
        else if (S.flip && S.air && live) { rx = -easeIO(clamp(S.airT / .8, 0, 1)) * TAU; }
        if (wh > .01 && !live) { const f = clamp(S.crashT / .7, 0, 1), e = easeIO(f); rx = (G3.REDUCED ? 0 : TAU * e) * wh; py = lerp(1, .5, e * wh) + Math.sin(f * Math.PI) * .55 * wh; }
        R.wRun = k(live && !S.air && S.roll <= 0 && !hitP ? 1 : 0, R.wRun, 8); rx -= .2 * R.wRun * (1 - wh);
        R.piv.position.y = py; R.piv.rotation.x = rx;
        if (live && R.wRun > .5 && S.mode === 'play') { const sg = s > 0 ? 1 : -1; if (sg !== R.lastS) { R.lastS = sg; emit(S.x + sg * .2, S.y + .06, .25, 0xd9c3a6, 2, 1.3, .45, .38, 2.5); } }
        /* squash & stretch */
        R.sq.step(dt); const sy = clamp(R.sq.x, .6, 1.4), sx = 1 / Math.sqrt(sy); R.squash.scale.set(sx, sy, sx);
        /* extras */
        if (R.visM) R.visM.scale.y = (t % 3.3) < .13 ? .15 : 1;
        R.stars.visible = R.wHit > .8 && S.mode !== 'over' && !G3.REDUCED; if (R.stars.visible) { R.stars.rotation.y = t * 3.2; R.stars.children.forEach((m, i) => { m.rotation.z = t * 4 + i; m.position.y = Math.sin(t * 5 + i * 2) * .06; }); }
        const invP = live && S.inv > 0; R.bub.visible = live && (S.pow.shield > 0 || invP); if (R.bub.visible) { R.bub.material.opacity = invP && S.pow.shield <= 0 ? .05 + .07 * (.5 + .5 * Math.sin(t * 16)) : .16 + Math.sin(t * 5) * .05; R.bub.rotation.y = t; }
        R.ring.visible = live && S.pow.jump > 0; if (R.ring.visible) { R.ring.rotation.z = t * 3; R.ring.material.opacity = .65 + Math.sin(t * 9) * .3; }
        const hAbove = Math.max(0, S.y - (S.ground || 0)); R.blob.position.y = ((S.ground || 0) - S.y) / 1.28 + .03; R.blob.material.opacity = .38 * (1 - Math.min(.85, hAbove / 2.5)); const bs = 1 + hAbove * .25; R.blob.scale.set(bs, 1, bs);
        if (R.vf > 0) { R.vf = Math.max(0, R.vf - dt); R.gm.emissiveIntensity = (R.gm.userData.e0 != null ? R.gm.userData.e0 : 2.2) + R.vf * 12; } else if (R.gm.userData.vfOn) R.gm.emissiveIntensity = R.gm.userData.e0 != null ? R.gm.userData.e0 : 2.2; R.gm.userData.vfOn = R.vf > 0;
        R.root.visible = true; const pulse = invP ? .5 + .5 * Math.sin(t * 16) : 0; if (pulse !== R.lastPulse) { R.lastPulse = pulse; R.mats.forEach(m => { if (m === R.bub.material || !m.emissive) return; if (m.userData.e0 == null) { m.userData.e0 = m.emissiveIntensity; m.userData.c0 = m.emissive.getHex(); } if (invP) { m.emissive.setHex(m.userData.c0 || 0x7fa6ff); if (!m.userData.c0) m.emissive.setHex(0x7fa6ff); m.emissiveIntensity = m.userData.e0 + pulse * .55; } else { m.emissive.setHex(m.userData.c0); m.emissiveIntensity = m.userData.e0; } }); }
    }

    /* =====================================================================
       Simulation
       ===================================================================== */
    function surf() {
        let s = 0; for (const o of S.objs) { if (!o.solid || o.gone || o.ghost || Math.abs(S.x - LX[o.lane]) > 1.2) continue; let h = -1; if (S.dist >= o.dn - .25 && S.dist <= o.df + .25) h = o.top; else if (o.ramp && S.dist >= o.dn - RL && S.dist < o.dn - .25) h = o.top * (S.dist - (o.dn - RL)) / RL; if (h > s && h <= S.y + .6) s = h; }
        return s;
    }
    function physics(dt) {
        S.x += (LX[S.lane] - S.x) * Math.min(1, dt * 16);
        const sf = surf();
        if (S.y > sf + .001 || S.vy > 0) {
            S.vy -= GRAV * (S.dive ? 2.6 : 1) * dt; S.y += S.vy * dt; S.airT += dt;
            if (S.y <= sf) { const fall = -S.vy; S.y = sf; S.vy = 0; S.dive = false; S.flip = 0; S.airT = 0; if (S.rollQ) { S.rollQ = false; S.roll = ROLL; } land(fall); }
        } else { S.y = sf; S.vy = 0; S.airT = 0; }
        S.ground = sf; S.air = S.y > sf + .05;
    }
    function land(fall) {
        if (RN && fall > 4) { RN.sq.x = 1 - Math.min(.3, fall * .02); RN.sq.v = 0; S.dip = Math.min(.22, fall * .015); }
        if (fall > 7) { emit(S.x, S.y + .08, .2, 0xe0d0b8, 16, 3.2, .25, .45, 1.5); if (fall > 10) G3.sfx.thud(); }
    }
    function interact() {
        for (const o of S.objs) {
            if (S.mode !== 'play') return; if (o.gone) continue;
            const rel = o.dn - S.dist, prev = o.rel == null ? rel + .5 : o.rel; o.rel = rel; const dx = Math.abs(S.x - LX[o.lane]);
            if (S.tut && o.tut && !o.tutDone && rel < (o.tut === 'side' ? 9 : Math.max(3, S.speed * .42)) && rel > 0) { o.tutDone = true; S.tutHold = o.tut; S.ts = .04; hint(o.tut === 'hurdle' ? 'Swipe up to jump' : o.tut === 'bar' ? 'Swipe down to roll' : 'Swipe left to change track', o.tut === 'hurdle' ? 'up' : o.tut === 'bar' ? 'down' : 'left'); if (o.tut === 'side' && S.lane === 0) tutGo(); }
            if (o.solid) { if (!o.ghost && dx < 1.2 && prev > .25 && rel <= .25 && S.y < o.top - .5) hit(o); if (o.v && !o.horn && rel < 85) { o.horn = 1; horn(); } continue; }
            if (o.k === 'hurdle' || o.k === 'bar') { if (!o.done && prev > 0 && rel <= 0) { o.done = true; if (dx < 1.05) { if (o.k === 'hurdle') { if (S.y > .9) { S.stats.jump++; mev('jump', 1); } else hit(o); } else { if ((S.roll > 0 && S.y < .5) || S.y > 2.55) { S.stats.roll++; mev('roll', 1); } else hit(o); } } } continue; }
            const near = dx < 1.05 && rel < 1 && prev > -1 && Math.abs(o.y - (S.y + 1)) < (o.k === 'let' ? 1.65 : 1.35);
            if (o.k === 'coin') { if (o.pull) continue; if (S.pow.magnet > 0 && rel < 18 && rel > -1) { o.pull = .001; continue; } if (near) getCoin(o); continue; }
            if (o.k === 'let') { if (o.fade) continue; if (S.tut && !S.tutLet && rel < 34) { S.tutLet = 1; hint('Grab the letters of the word, in order', 'none'); setTimeout(() => { if (!S.tutHold) hint(''); }, 2800); } if (!o.row.res && near) takeLetter(o); else if (!o.row.res && rel < -2.5 && o.row.tokens.every(x => x.rel != null && x.rel < -2.5)) { o.row.res = 'miss'; S.need = true; S.missAt++; if (S.missAt === 1) say(); } continue; }
            if (o.k === 'box') { if (near) getBox(o); }
        }
    }
    function getCoin(o) {
        o.gone = true; S.coins++; S.stats.coins++; mev('coins', 1); G3.sfx.coin();
        const z = S.dist - o.dn; emit(o.pull ? S.x : LX[o.lane], o.pull ? S.y + 1 : o.y, o.pull ? 0 : z, 0xffd44a, 6, 2.4, .8, .35, 3);
    }
    function getBox(o) {
        o.gone = true; const z = S.dist - o.dn; emit(LX[o.lane], 1.25, z, 0xb07cff, 30, 6, 1, .8); emit(LX[o.lane], 1.25, z, 0xffc62e, 20, 5, 1, .7); G3.sfx.pop();
        const r = Math.random(); if (r < .3) pw('magnet'); else if (r < .56) pw('jump'); else if (r < .78) pw('x2'); else if (r < .94) pw('shield'); else { const c = pick([15, 20, 30]); S.coins += c; G3.sfx.win(); toast(`🪙 +${c} coins!`, 1300); }
    }
    function step(dt) {
        if (S.mode === 'intro') { S.introT += dt; S.speed = BASE * Math.min(1, S.introT / .55); if (S.introT > .55) S.mode = 'play'; }
        else S.speed = (S.tut && S.tutQ && (S.tutQ.length || S.dist < 190) ? 14 : Math.min(VMAX, BASE + (VMAX - BASE) * (1 - Math.exp(-S.dist / 2600)))) * (S.slowT > 0 ? .72 : 1);
        const adv = S.speed * dt; S.dist += adv;
        for (const o of S.objs) if (o.v) { o.dn -= o.v * dt; o.df = o.dn + o.len; }
        for (const k in S.pow) if (S.pow[k] > 0) { S.pow[k] = Math.max(0, S.pow[k] - dt); if (!S.pow[k] && k === 'x2') xHud(); }
        S.inv = Math.max(0, S.inv - dt); S.chase = Math.max(0, S.chase - dt); if (!S.chase) S.stum = 0; S.slowT -= dt; S.hitT -= dt; S.roll = Math.max(0, S.roll - dt);
        physics(dt);
        S.score += adv * S.mult * (S.pow.x2 > 0 ? 2 : 1);
        if (S.y > 2.5 && !S.air) { S.stats.roof += adv; S.roofAcc = (S.roofAcc || 0) + adv; if (S.roofAcc > 10) { mev('roof', S.roofAcc); S.roofAcc = 0; } }
        while (S.nextRow < S.dist + VIEW) { const gap = 14 + S.speed * .7 + rnd(0, 6); genRow(S.nextRow, gap); S.nextRow += gap; }
        mvTick(); interact();
        for (let i = S.objs.length - 1; i >= 0; i--) { const o = S.objs[i]; if ((o.df != null ? o.df : o.dn) < S.dist - 14 || (o.gone && !o.fade && o.k !== 'let') || (o.fade && o.fade > 1.4) || (o.k === 'let' && o.gone && o.pop > 1.35)) { drop(o); S.objs.splice(i, 1); } }
        S.mAcc = (S.mAcc || 0) + dt; if (S.mAcc > 1.5) { S.mAcc = 0; mev('dist', S.dist); mev('score', S.score); }
    }

    /* =====================================================================
       Per frame: world placement, runner, camera, light, streaks
       ===================================================================== */
    let camPos = null, camTgt = null, camLook = null, port = true, fovBase = 60;
    let tunF = 0, lampOn = true, hudAcc = 0;
    /* ---------- adaptive quality: level = [tier, pixel-ratio cap]; remembered in g3_dash_q ---------- */
    const QL = [['low', .75], ['low', .85], ['low', 1], ['mid', .85], ['mid', 1], ['mid', 1.25], ['high', 1], ['high', 1.25], ['high', 1.5]], QTI = { low: 0, mid: 1, high: 2 }, QMAX = [2, 5, 8];
    const SKYV = [.00004, .00011, .0002];
    const QS = { lv: 8, bt: 2, dg: 0, cap: 1.5, on: true, pt: 0, acc: 0, n: 0, win: 0, first: true, fast: 0, lastUp: -1e9, skip: 0, sf: 99, sh0: false, cull: -130, fogF: 150, steps: 0 };
    function qTier() {
        let t = G3.tier(); const wv = /\bwv\b/.test(navigator.userAgent || '') || /[?&]shell=wv\b/.test(W.location.search);
        if (wv && t === 'high') t = 'mid';
        const bi = QTI[t] | 0; let lv = QMAX[bi], s = null;
        try { s = W.localStorage.getItem('g3_dash_q'); } catch (e) { }
        if (s != null && s !== '' && isFinite(+s)) lv = Math.max(0, Math.min(lv, +s | 0));
        QS.lv = lv; QS.on = !/[?&]dashq=0\b/.test(W.location.search); QS.first = true; QS.acc = QS.n = QS.win = QS.fast = QS.pt = QS.skip = QS.steps = 0; QS.lastUp = -1e9; QS.sf = 99;
        return QL[lv][0];
    }
    function qSave(v) { try { W.localStorage.setItem('g3_dash_q', String(v)); } catch (e) { } }
    function qInit() {
        const r = st.renderer, C = st.composer; QS.bt = QTI[st.tier] | 0; if (QS.lv > QMAX[QS.bt]) QS.lv = QMAX[QS.bt]; QS.sh0 = r.shadowMap.enabled;
        const sp = r.setPixelRatio.bind(r); r.setPixelRatio = v => sp(Math.min(v, QS.cap));
        if (C) { const cp = C.setPixelRatio.bind(C), cr = C.render.bind(C); C.setPixelRatio = v => cp(Math.min(v, QS.cap)); C.render = d => { if (QS.dg) { r.setRenderTarget(null); r.render(scene, cam); } else cr(d); }; }
        if (QS.sh0) r.shadowMap.autoUpdate = false;
        qApply();
    }
    /* a lower level: lower pixel ratio first; below the built tier: no shadows, no post, shorter fog and view, no props */
    function qApply() {
        const r = st.renderer, L = QL[QS.lv], dpr = Math.min(W.devicePixelRatio || 1, L[1]);
        QS.cap = L[1]; QS.dg = Math.max(0, QS.bt - QTI[L[0]]);
        r.setPixelRatio(dpr); if (st.composer) st.composer.setPixelRatio(dpr);
        if (sun) sun.castShadow = QS.sh0 && !QS.dg; r.shadowMap.needsUpdate = true;
        QS.cull = LOW ? -80 : QS.dg ? -95 : -130; QS.fogF = LOW ? 84 : QS.dg ? 100 : 150;
        if (QS.dg) for (let i = 0; i < SEGS.length; i++) { const s = SEGS[i]; if (s.ray) s.ray.visible = false; for (let j = 0; j < s.pr.length; j++) s.pr[j].visible = false; }
    }
    function qTick(now) {
        if (QS.sh0 && ++QS.sf >= (HIGH ? 2 : 3)) { QS.sf = 0; st.renderer.shadowMap.needsUpdate = true; }
        const ms = now - (QS.pt || now); QS.pt = now;
        if (!QS.on || S.mode !== 'play' || S.paused || D.hidden || ms <= 0 || ms > 200) return;
        QS.acc += ms; QS.n++; QS.win += ms;
        const W0 = QS.first ? 3000 : 2000; if (QS.win < W0) return;
        const avg = QS.acc / QS.n; QS.acc = QS.n = QS.win = 0; QS.first = false; QS.avg = avg;
        if (QS.skip) { QS.skip = 0; return; }
        if (avg > 20) { QS.fast = 0; if (QS.lv > 0) { QS.lv--; QS.skip = 1; QS.steps++; qApply(); qSave(QS.lv); } }
        else if (avg < 13.5) {
            QS.fast += W0; if (QS.fast < 10000 || now - QS.lastUp < 10000) return; QS.fast = 0; QS.lastUp = now;
            if (QS.lv < QMAX[QS.bt]) { QS.lv++; QS.skip = 1; QS.steps++; qApply(); qSave(QS.lv); } else if (QS.lv < 8) qSave(QS.lv + 1);
        } else QS.fast = 0;
    }
    function frame(dt, now) {
        if (!root) return;
        qTick(now);
        const t = now / 1000; S.t = t;
        const live = (S.mode === 'play' || S.mode === 'intro') && !S.paused;
        if (live) { const sdt = dt * S.ts, n = Math.min(5, Math.max(1, Math.ceil(sdt / .018))); for (let i = 0; i < n && (S.mode === 'play' || S.mode === 'intro'); i++) step(sdt / n); }
        else if (S.mode === 'crash') { S.crashT += dt; if (S.crashT > 1.35) offerSave(); }
        else if (S.mode === 'save' && !S.paused) { S.saveT -= dt; if (ui.tm) { ui.tm.style.transform = `scaleX(${clamp(S.saveT / 7, 0, 1)})`; const n = Math.max(0, Math.ceil(S.saveT)); if (ui.tn && ui.tn.textContent !== '' + n) { ui.tn.textContent = n; ui.tmw.classList.toggle('low', S.saveT < 2); } } if (S.saveT <= 0) { S.mode = 'saveWait'; G3.sfx.bad(); setTimeout(over, 300); } }
        if (S.waveT > 0) S.waveT -= dt;
        if (S.mode === 'menu' && !G3.REDUCED) {
            let o = S.mtr; if (o && S.objs.indexOf(o) < 0) o = S.mtr = null; S.mtT = (S.mtT || 0) - dt;
            if (!o) { if (S.mtT <= 0) { S.mtr = train(2, 150, 3, 1 + ((Math.random() * 3) | 0), { v: 24 }); S.mtT = 6; } }
            else { o.dn -= o.v * dt; o.df = o.dn + o.len; if (o.df < -25) { const i = S.objs.indexOf(o); if (i >= 0) { drop(o); S.objs.splice(i, 1); } S.mtr = null; } }
        }
        const stop = S.mode === 'crash' && S.crashT < .07, slow = S.mode === 'crash' && S.crashT < .9 ? .25 : 1;
        const adt = stop ? 0 : live ? dt * S.ts : (S.mode === 'menu' || S.mode === 'shop' ? dt : dt * .25);
        world(adt, t, stop ? 0 : dt * slow);
        poseRunner(stop ? 0 : live ? dt * Math.max(S.ts, .05) : dt * (S.mode === 'crash' ? .6 : 1), t, live || S.mode === 'intro');
        camera(dt, t);
        stepParticles(stop ? 0 : dt * slow, live ? S.speed * .55 : 0);
        if (live) hudTick(dt);
    }
    function world(dt, t, rdt) {
        const SEGN = SEGS.length;
        for (let i = 0; i < SEGN; i++) { const s = SEGS[i]; let z = S.dist - (s.k * SEG + SEG / 2); if (z - SEG / 2 > 14) { s.k += SEGN; decorate(s, nextKind()); z = S.dist - (s.k * SEG + SEG / 2); } s.g.position.z = z; s.g.visible = z + SEG / 2 > QS.cull; }
        /* letters, coins, boxes, barriers, trains */
        const blink = Math.sin(t * 7) > 0; if (blink !== lampOn) { lampOn = blink; }
        if (TOKB) { TOKB[0].n = TOKB[1].n = TOKB[2].n = 0; } instBegin(); const px = S.x, py = S.y + 1; let tn = 0, coinDirty = COIN.dirty; COIN.dirty = false; const dm = COIN.dm; let cMax = -1;
        for (const o of S.objs) {
            const z = S.dist - o.dn;
            if (o.k === 'coin') {
                if (o.idx < 0) continue;
                if (o.gone) { COIN.im.setMatrixAt(o.idx, COIN.zero); coinDirty = true; continue; }
                let x = LX[o.lane], y = o.y, zz = z;
                if (o.pull) { o.pull = Math.min(1, o.pull + rdt * 4); const k = easeIO(o.pull); x = lerp(x, px, k); y = lerp(y, py, k); zz = lerp(z, 0, k); if (o.pull >= 1 && !o.gone) { getCoin(o); COIN.im.setMatrixAt(o.idx, COIN.zero); coinDirty = true; continue; } }
                if (zz < (LOW ? -78 : -VIEW - 10) || (zz > (S.mode === 'crash' || S.mode === 'save' || S.mode === 'saveWait' ? -5 : 1.6) && !o.pull)) { COIN.im.setMatrixAt(o.idx, COIN.zero); coinDirty = true; continue; }
                if (o.idx > cMax) cMax = o.idx; dm.position.set(x, y, zz); dm.rotation.set(0, t * 4.5 + o.ph, 0); dm.scale.setScalar(1); dm.updateMatrix(); COIN.im.setMatrixAt(o.idx, dm.matrix); coinDirty = true;
            } else if (o.k === 'train') {
                const x = LX[o.lane];
                for (let k = 0; k < o.cars.length; k++) { const c = o.cars[k], cz = z - k * CARL; c.g.position.set(x, 0, cz); if (cz > QS.cull && cz - CARL < 8) instPut(c, CK[c.liv]); }
                if (o.rampIt) { o.rampIt.g.position.set(x, 0, z); instPut(o.rampIt); }
            } else if (o.k === 'let') {
                const it = o.it, g = it.g; g.position.set(LX[o.lane], o.y + Math.sin(t * 3 + o.dn) * .1, z);
                g.rotation.y = Math.sin(t * 1.7 + o.dn) * .3; g.rotation.x = Math.sin(t * 1.3 + o.dn) * .08;
                const nxt = S.word && o.ch === S.word.en[S.got] && !o.row.res && !o.gone, hint = nxt && S.lensOn, bm = nxt && (S.lensOn || S.missAt >= 2 || (S.early && S.spelled < 1 && S.got < 2));
                if (hint !== o.hint) { o.hint = hint; it.body.material = hint ? MAT.tokHint : MAT.tok; it.glow.material = hint ? MAT.tokGlowH : MAT.tokGlow; }
                if (bm !== o.bm) { o.bm = bm; it.beam.visible = bm; if (!hint) it.glow.material = bm ? MAT.tokGlowH : MAT.tokGlow; }
                it.glow.visible = !LOW && (hint || bm || o.bad);
                g.visible = !((z > 2.2 && !o.gone) || (LOW && z < -78));
                if (o.sp > 0) { o.sp = Math.max(0, o.sp - rdt * 3); g.rotation.y += o.sp * TAU; }
                if (o.gone) { o.pop = (o.pop || 1) + rdt * 2.5; const p = o.pop - 1, s = p < .15 ? 1 + p / .15 * .25 : 1.25 - (p - .15) * .6; g.scale.set(s * (1 - p * .7), s * (1 - p * .7), s * (1 - p * .7)); g.position.y += p * 1.5; if (p > .3) g.visible = false; }
                else if (o.fade) { o.fade += rdt * 2.2; const s = Math.max(.01, 1 - (o.fade - 1) / .4); g.scale.set(s, s, s); }
                else { const dz = -z, s = (1 + clamp((dz - 20) / 40, 0, 1) * .8) * (o.bm ? 1 + Math.sin(t * 7) * .04 : 1); g.scale.set(s, s, s); if (o.bm) { it.beam.rotation.y = t * .5; it.beam.scale.setScalar(1 / s); } }
                if (g.visible && tn < 32) { g.updateMatrix(); TOKI.setMatrixAt(tn, g.matrix); TOKA.array[tn] = it.li || 0; tn++; if (TOKB && it.body.visible) { const bm = it.body.material, B = bm === MAT.tokHint ? TOKB[1] : bm === MAT.tokBad ? TOKB[2] : TOKB[0]; B.im.setMatrixAt(B.n++, g.matrix); } }
            } else if (o.k === 'box') {
                const g = o.it.g; g.position.set(LX[o.lane], 1.25 + Math.sin(t * 3 + o.dn) * .12, z); o.it.m.rotation.y += dt * 2; o.it.m.rotation.x = Math.sin(t * 2) * .25;
                if (o.gone) g.visible = false;
            } else {
                const g = o.it.g; g.position.set(LX[o.lane], 0, z); o.it.lamp.visible = lampOn; if (o.knock) { o.knock = Math.min(1, o.knock + rdt * 3.2); const kk = 1 - Math.pow(1 - o.knock, 3); g.rotation.x = -kk * 1.35; g.position.z = z - kk * .5; } else if (g.rotation.x) g.rotation.x = 0;
                if (o.ghost) g.visible = false;
                if (z > QS.cull) instPut(o.it);
            }
        }
        instEnd();
        if (TOKB) for (let j = 0; j < 3; j++) { const B = TOKB[j]; B.im.count = B.n; B.im.visible = B.n > 0; if (B.n) B.im.instanceMatrix.needsUpdate = true; } if (TOKI) { TOKI.count = tn; TOKI.visible = tn > 0; if (tn) { TOKI.instanceMatrix.needsUpdate = true; TOKA.needsUpdate = true; } } if (coinDirty) COIN.im.instanceMatrix.needsUpdate = true; COIN.im.count = cMax + 1;
        /* lights: key light follows the runner; fog + light shift inside tunnels */
        sun.target.position.set(S.x * .5, 0, -15); sun.position.copy(SUND).multiplyScalar(60).add(sun.target.position);
        let inT = 0; for (let i = 0; i < SEGN; i++) { const s = SEGS[i]; if (s.kind !== 'tunnel') continue; const z0 = s.g.position.z; if (Math.abs(z0 - 4) < SEG / 2) { inT = 1; break; } }
        tunF += (inT - tunF) * Math.min(1, rdt * 2.6);
        fogC.copy(CFOG.open).lerp(CFOG.tun, tunF); scene.fog.color.copy(fogC); scene.fog.near = lerp(LOW ? 14 : 18, 8, tunF); scene.fog.far = lerp(QS.fogF, LOW ? 72 : Math.min(120, QS.fogF), tunF);
        sun.intensity = lerp(3.2, .3, tunF); hemi.intensity = lerp(.42, .22, tunF); fill.intensity = lerp(1.45, .3, tunF); rim.intensity = lerp(1.6, .5, tunF); scene.environmentIntensity = lerp(ENVI, .25, tunF);
        tunLight.intensity = tunF * (28 + Math.sin(S.dist * TAU / 6) * 14); tunLight.position.set(S.x, 4.3, -1.5);
        sky.material.uniforms.dark.value = tunF; sky.position.copy(cam.position);
        for (let i = 0; i < skyL.length; i++) { const o = skyL[i]; o.position.x = cam.position.x; o.position.z = cam.position.z; o.visible = tunF < .98; o.material.map.offset.x = (i === 2 ? .37 : 0) - S.dist * SKYV[i]; }
        /* dust motes drifting in the sun, carried past by the run */
        if (dust) {
            const P = dust.userData.P, v = (S.mode === 'play' || S.mode === 'intro') && !S.paused ? S.speed : 1.2;
            for (let i = 0; i < P.length; i += 3) { P[i + 2] += v * dt * .9; P[i] += Math.sin(t * .7 + i) * dt * .15; P[i + 1] += Math.cos(t * .5 + i) * dt * .1; if (P[i + 2] > 6) { P[i + 2] = -26; P[i] = rnd(-9, 9); P[i + 1] = rnd(.3, 6); } }
            dust.position.set(cam.position.x * .8, 0, 0); dust.geometry.attributes.position.needsUpdate = true; dust.visible = tunF < .9;
        }
        /* motion streaks */
        if (streaks) {
            const sp = (S.mode === 'play' || S.mode === 'intro') && !S.paused ? S.speed : 0, a = clamp((sp - 17) / 14, 0, 1) * .32 + (S.pow.jump > 0 && S.air ? .2 : 0) + tunF * clamp(sp / 20, 0, 1) * .15;
            streaks.material.opacity += (a - streaks.material.opacity) * Math.min(1, rdt * 4);
            if (streaks.material.opacity > .01) {
                const P = STREAK.P, d2 = STREAK.dummy, cz = cam.position.z, cx = cam.position.x;
                for (let i = 0; i < STREAK.N; i++) { P[i * 3 + 2] += sp * dt * 1.7; if (P[i * 3 + 2] > 6) respawnStreak(i, false); d2.position.set(P[i * 3] + cx, P[i * 3 + 1], P[i * 3 + 2] + cz - 8); d2.scale.set(1, 1, .6 + sp / 20); d2.updateMatrix(); streaks.setMatrixAt(i, d2.matrix); }
                streaks.instanceMatrix.needsUpdate = true; streaks.visible = true;
            } else streaks.visible = false;
        }
        /* runner placement + lean */
        if (RN) {
            const live = S.mode === 'play' || S.mode === 'intro', menuish = S.mode === 'menu' || S.mode === 'shop';
            RN.root.position.set(S.x, S.y, 0);
            const wantY = menuish ? .55 + Math.sin(t * .5) * .12 : 0;
            const ry = RN.root.rotation.y, dy = wantY - ry; RN.root.rotation.y = ry + dy * Math.min(1, rdt * (S.mode === 'intro' ? 7 : 5));
            const lean = live ? clamp((S.x - LX[S.lane]) * .14, -.17, .17) : 0; RN.lean += (lean - RN.lean) * Math.min(1, rdt * 12); RN.root.rotation.z = RN.lean;
        }
        /* drone */
        if (drone) {
            const live = S.mode === 'play' || S.mode === 'intro', menuish = S.mode === 'menu' || S.mode === 'shop', crashish = S.mode === 'crash' || S.mode === 'save' || S.mode === 'saveWait';
            const dz = menuish ? -3.4 : S.chase > 0 && S.stum > 0 && (live || S.mode === 'crash') ? 3.1 : crashish ? 2.4 : 22;
            const dxp = menuish ? 2.4 : S.x + 1.05, dyp = menuish ? 3.4 : (crashish ? 1.6 : .95) + S.y, k = Math.min(1, rdt * (dz > 10 ? .9 : 3)), p = drone.g.position;
            p.x += (dxp - p.x) * k; p.y += (dyp + Math.sin(t * 2.4) * .12 - p.y) * k; p.z += (dz - p.z) * k;
            drone.g.rotation.y = menuish ? Math.sin(t * .7) * .6 : Math.PI; drone.g.rotation.z = Math.sin(t * 1.9) * .08;
            const bl = Math.floor(t * 6) % 2; drone.lr.visible = !!bl; drone.lb.visible = !bl;
            drone.g.visible = p.z < 18;
            if (live && S.chase > 0 && S.stum > 0) { S.beepT = (S.beepT || 0) - rdt; if (S.beepT <= 0) { S.beepT = .9; beep(); } }
        }
    }
    function layout() {
        const asp = st.w / Math.max(1, st.h); port = asp < 1;
        fovBase = port ? clamp(64 + (0.6 - asp) * 30, 62, 74) : asp > 1.7 ? 50 : 55;
    }
    function camera(dt, t) {
        const run = !(S.mode === 'menu' || S.mode === 'shop'); S.camY += (S.y - S.camY) * Math.min(1, dt * 5);
        S.dip = Math.max(0, (S.dip || 0) - dt * .9); S.roofL = (S.roofL || 0) + ((S.camY > 2 ? 1 : 0) - (S.roofL || 0)) * Math.min(1, dt * 3);
        let k;
        if (!run) {
            const a = Math.sin(t * .18) * .35, R = port ? 8.6 : 7.6, push = Math.sin(t * .11) * .4;
            camPos.set(Math.sin(a) * (R - push) + .6, 2.7 + Math.sin(t * .23) * .12, -Math.cos(a) * (R - push)); camTgt.set(port ? 0 : -1.9, port ? 1.75 : 1.45, 0); k = 1 - Math.exp(-dt * 2.2);
        } else if (S.mode === 'crash' || S.mode === 'save' || S.mode === 'saveWait' || S.mode === 'over') {
            /* crash beat: the camera swings round the fall and pulls back */
            const e = easeIO(clamp(S.crashT / 1.3, 0, 1)), ang = .12 + e * .32 + (S.mode === 'crash' ? 0 : Math.sin(t * .3) * .05), r = 5.4 + e * 1.8;
            camPos.set(S.x + Math.sin(ang) * r, 2.1 + S.camY + e * .7, Math.cos(ang) * r - .6); camTgt.set(S.x, .95 + S.camY, -1); k = 1 - Math.exp(-dt * 3.2);
        } else {
            const h = port ? 3.8 : 3.25, d = port ? 7.9 : 6.9, rl = S.roofL;
            camPos.set(S.x * .6, h + S.camY * .9 + rl * .7 - S.dip, d + rl * 1.6); camTgt.set(S.x * .5, 1.3 + S.camY * .8, -14);
            k = 1 - Math.exp(-dt * (S.mode === 'intro' ? 2.6 : 7));
        }
        cam.position.lerp(camPos, k); camLook.lerp(camTgt, k); cam.lookAt(camLook);
        if (run && !G3.REDUCED) cam.rotateZ((S.x - LX[S.lane]) * .014);
        S.fovKick = Math.max(0, (S.fovKick || 0) - dt * 6);
        const sf = clamp((S.speed - BASE) / (VMAX - BASE), 0, 1);
        const f = run ? fovBase * (1 + sf * .1 + (S.pow.jump > 0 && S.air ? .05 : 0)) + (G3.REDUCED ? 0 : S.fovKick) : (port ? 58 : 44);
        if (Math.abs(cam.fov - f) > .01) { cam.fov += (f - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
    }

    /* =====================================================================
       HUD
       ===================================================================== */
    const toast = (m, ms) => { if (root) G3.ui.toast(root, String(m).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim(), ms); };
    const el = (tag, cls, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    function buildHud() {
        const pb = el('button', 'g3-ib', G3.ui.ICON.pause); pb.setAttribute('aria-label', 'Pause'); pb.dataset.a = 'pause';
        const tb = G3.ui.topbar(root, [], () => closeUi(), { extra: [pb] }); ui.bar = tb.bar; ui.pb = pb;
        const sc = el('div', 'wd-pill', '<span class="wd-mx">×1</span><b>0</b>'); sc.setAttribute('role', 'group'); sc.setAttribute('aria-label', 'Score and multiplier');
        const co = el('div', 'wd-pill co', '<span class="cn"></span><b>0</b>'); co.setAttribute('role', 'group'); co.setAttribute('aria-label', 'Coins');
        tb.bar.insertBefore(co, tb.bar.children[1]); tb.bar.insertBefore(sc, co);
        ui.sc = sc.querySelector('b'); ui.mx = sc.querySelector('.wd-mx'); ui.co = co.querySelector('b'); ui.scP = sc; ui.coP = co;
        ui.board = el('div', 'wd-board'); ui.pw = el('div', 'wd-pw'); ui.hint = el('div', 'wd-hint'); ui.ban = el('div', 'wd-ban');
        ui.chase = el('div', 'wd-chase'); ui.flash = el('div', 'wd-flash'); ui.speed = el('div', 'wd-speed');
        ui.live = el('div', 'wd-sr'); ui.live.setAttribute('aria-live', 'polite'); root.appendChild(ui.live);
        ui.ban.setAttribute('aria-live', 'polite'); ui.hint.setAttribute('role', 'status');
        ui.tb = el('div', 'wd-tb', `<button data-a="tb:l" aria-label="Move left">${svi('swap').replace('M4 9h14l-3.5-3.5M20 15H6l3.5 3.5', 'M15 5l-7 7 7 7')}</button><button data-a="tb:j" aria-label="Jump">${svi('jump')}</button><button data-a="tb:r" aria-label="Roll" style="transform:scaleY(-1)">${svi('jump')}</button><button data-a="tb:rt" aria-label="Move right">${svi('swap').replace('M4 9h14l-3.5-3.5M20 15H6l3.5 3.5', 'M9 5l7 7-7 7')}</button>`);
        [ui.speed, ui.chase, ui.board, ui.pw, ui.hint, ui.ban, ui.flash, ui.tb].forEach(e => root.appendChild(e));
        liveHud(false);
    }
    function liveHud(on) {
        [ui.scP, ui.coP, ui.pb, ui.board, ui.pw].forEach(e => e && e.classList.toggle('wd-hide', !on)); if (ui.tb) ui.tb.classList.toggle('on', !!(on && Dd().btns));
        if (!on) { ui.hint.className = 'wd-hint'; ui.chase.classList.remove('on'); ui.speed.classList.remove('on'); ui.pwSig = null; ui.pw.innerHTML = ''; }
        ui.hs = -1; ui.hc = -1;
    }
    function board() {
        const e = ui.board; if (!e) return; const w = S.word;
        if (!w) { e.className = 'wd-board wait'; e.innerHTML = '<div class="wd-sign"><span class="em ic">' + svi('train') + '</span><span class="tx"><small>Next word</small><b>Get ready…</b></span></div>'; return; }
        e.className = 'wd-board'; const n = w.en.length;
        e.innerHTML = `<div class="wd-sign"><span class="em">${w.em}</span><span class="tx"><small>Spell in English</small><b>${esc(uzOf(w))}</b></span><button class="wd-ib" data-a="say" aria-label="Hear the word again">${ICO.say}</button><button class="wd-ib" data-a="skip" aria-label="Skip this word">${ICO.skip}</button></div>` +
            `<div class="wd-chips n${n}">${[...w.en].map((c, i) => `<b class="wd-chip ${i < S.got ? 'ok' : i === S.got ? 'nx' : ''}">${i < S.got ? c : ''}</b>`).join('')}</div>`;
    }
    function flap(i, stt, ch) {
        const e = ui.board; if (!e || !S.word) return; const box = e.querySelector('.wd-chips'), tiles = e.querySelectorAll('.wd-chip'), t = tiles[i]; if (!t) return;
        if (stt === 'ok') { t.textContent = S.word.en[i]; t.className = 'wd-chip'; void t.offsetWidth; t.className = 'wd-chip ok'; if (tiles[i + 1]) tiles[i + 1].className = 'wd-chip nx'; if (S.got >= S.word.en.length && box) box.classList.add('done'); }
        else { t.textContent = ch; t.className = 'wd-chip'; void t.offsetWidth; t.className = 'wd-chip nx no'; setTimeout(() => { if (t.isConnected && t.classList.contains('no')) { t.classList.remove('no'); t.textContent = S.missAt >= 2 && S.word ? S.word.en[i] : ''; if (S.missAt >= 2) t.classList.add('gh'); } }, 650); }
    }
    /* a copy of the picked letter flies from the 3D token into its slot */
    function flyLetter(x, y, i, ch) {
        const tiles = ui.board ? ui.board.querySelectorAll('.wd-chip') : [], t = tiles[i];
        if (!t) { flap(i, 'ok'); return; }
        const rb = root.getBoundingClientRect(), tr = t.getBoundingClientRect(), tx = tr.left - rb.left + tr.width / 2, ty = tr.top - rb.top + tr.height / 2;
        const e = el('b', 'wd-fly', esc(ch)); e.style.left = x + 'px'; e.style.top = y + 'px'; root.appendChild(e);
        if (tiles[i + 1]) tiles[i + 1].className = 'wd-chip nx'; t.classList.remove('nx');
        const a = e.animate([{ transform: 'translate(-50%,-50%) scale(1.5)', opacity: .9 }, { transform: `translate(calc(-50% + ${((tx - x) * .55).toFixed(1)}px),calc(-50% + ${((ty - y) * .45 - 40).toFixed(1)}px)) scale(1.35)`, opacity: 1, offset: .5 }, { transform: `translate(calc(-50% + ${(tx - x).toFixed(1)}px),calc(-50% + ${(ty - y).toFixed(1)}px)) scale(.9)`, opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' });
        a.onfinish = () => { e.remove(); if (S.word && S.got > i) flap(i, 'ok'); };
    }
    function flyTo(from, to, html, cls) {
        if (!from || !to || G3.REDUCED) return; const rb = root.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        const e = el('b', 'wd-fly ' + (cls || ''), html); const x = a.left - rb.left + a.width / 2, y = a.top - rb.top + a.height / 2; e.style.left = x + 'px'; e.style.top = y + 'px'; root.appendChild(e);
        const dx = b.left - rb.left + b.width / 2 - x, dy = b.top - rb.top + b.height / 2 - y;
        e.animate([{ transform: 'translate(-50%,-50%) scale(1.2)' }, { transform: `translate(calc(-50% + ${dx.toFixed(1)}px),calc(-50% + ${dy.toFixed(1)}px)) scale(.6)`, opacity: .9 }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { e.remove(); xHud(true); };
    }
    function xHud(pop) {
        if (!ui.mx) return; const v = '×' + (S.pow.x2 > 0 ? S.mult * 2 : S.mult); if (ui.mx.textContent !== v) ui.mx.textContent = v; ui.mx.classList.toggle('hot', S.pow.x2 > 0);
        if (pop && !G3.REDUCED) ui.mx.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 420, easing: G3.M.e.bounce });
    }
    function banner(w, perfect) {
        const e = ui.ban; e.innerHTML = `<span class="em">${w.em}</span><span><b>${[...w.en].map((c, i) => `<i style="animation-delay:${120 + i * 55}ms">${esc(c)}</i>`).join('')}</b><small>${esc(uzOf(w))}${perfect ? ' · perfect' : ''}</small></span><em>×${S.mult}</em>`;
        e.className = 'wd-ban'; void e.offsetWidth; e.className = 'wd-ban on'; if (ui.board) ui.board.classList.add('wd-under'); clearTimeout(e._t); e._t = setTimeout(() => { e.className = 'wd-ban'; if (ui.board) ui.board.classList.remove('wd-under'); }, 2100);
        clearTimeout(e._f); e._f = setTimeout(() => { if (root && e.classList.contains('on')) flyTo(e.querySelector('em'), ui.mx, '×' + S.mult, 'mx'); }, 900);
    }
    function hint(txt, dir) {
        const e = ui.hint; if (!e) return; if (!txt) { e.className = 'wd-hint'; return; }
        const ar = { up: '↑', down: '↓', left: '←', right: '→', none: '✦' }[dir] || '✦';
        e.innerHTML = `<i class="ar ${dir || ''}">${ar}</i><b>${esc(txt)}</b>`; e.className = 'wd-hint on';
    }
    function hudTick(dt) {
        if (S.coins !== ui.hc) { ui.hc = S.coins; ui.co.textContent = S.coins; const n = performance.now(); if (!G3.REDUCED && n - (ui.coT || 0) > 140) { ui.coT = n; ui.coP.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' }); } }
        hudAcc += dt; if (hudAcc < .1) return; hudAcc = 0;
        const sc = Math.floor(S.score); if (sc !== ui.hs) { ui.hs = sc; ui.sc.textContent = NF(sc); }
        let sig = ''; for (const k in POW) if (S.pow[k] > 0) sig += k;
        if (sig !== ui.pwSig) { ui.pwSig = sig; ui.pw.innerHTML = Object.keys(POW).filter(k => S.pow[k] > 0).map(k => `<div style="--c:${POW[k].col}"><i style="color:${POW[k].col}">${svi(BIC[k])}</i><u><s data-k="${k}"></s></u></div>`).join(''); ui.pwS = ui.pw.querySelectorAll('s'); xHud(); }
        if (ui.pwS) ui.pwS.forEach(s => { const k = s.dataset.k; s.style.transform = `scaleX(${clamp(S.pow[k] / (S.powMax[k] || 1), 0, 1).toFixed(3)})`; });
        ui.speed.classList.toggle('on', (S.mode === 'play' && S.speed > 25) || (S.pow.jump > 0 && S.air));
        ui.chase.classList.toggle('on', S.chase > 0 && S.mode === 'play' && S.stum > 0);
    }

    /* =====================================================================
       Panels (menu, shop, missions, how to play, second chance, results)
       ===================================================================== */
    let sheet = null, kbd = false;
    function panel(html, cls) {
        hidePanel(true); const s = el('div', 'wd-sheet' + (cls ? ' ' + cls : '')), c = el('div', 'wd-card', html); c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true');
        s.appendChild(c); root.appendChild(s); sheet = s;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (!s.isConnected) return; s.classList.add('on'); const h = c.querySelector('h2'), f = kbd ? c.querySelector('button.pri, button') : h; if (h) h.tabIndex = -1; if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { } }, 280); }));
        return c;
    }
    function hidePanel(now) { const s = sheet; sheet = null; if (!s) return; if (now) { s.remove(); return; } s.classList.remove('on'); setTimeout(() => s.remove(), 240); }
    function menuEl() {
        if (ui.menu) ui.menu.remove();
        const d = Dd(), ms = msList(), nd = ms.filter(m => m.done).length, own2 = BOOSTS.filter(b => d.inv[b.id] > 0), C = 2 * Math.PI * 17;
        const m = el('div', 'wd-menu', `<div class="wd-tp"><div class="wd-mt"><button class="wd-lv" data-a="missions" aria-label="Missions and level"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="bg"/><circle cx="20" cy="20" r="17" class="fg" style="stroke-dasharray:${(C * nd / 3).toFixed(1)} ${C.toFixed(1)}"/><text x="20" y="25">${d.lvl + 1}</text></svg><span><small>Level ${d.lvl + 1} · ${nd}/3 missions</small><b>Best ${NF(d.best)}</b></span></button><div class="wd-bank" aria-label="Coins"><span class="cn"></span>${NF(d.bank)}</div></div><div class="wd-logo"><h1>Word<br>Dash</h1><div class="ln"><svg viewBox="0 0 190 16" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<rect x="${3 + i * 11.6}" y="2" width="6" height="12" rx="1.5" fill="#7a3a14"/>`).join('')}<rect x="0" y="3.5" width="190" height="3" rx="1.5" fill="#ffd27a"/><rect x="0" y="9.5" width="190" height="3" rx="1.5" fill="#ffb25b"/></svg></div><p>Metro rush · spell words on the run</p></div></div>
            <div class="wd-mb">${own2.length ? `<div class="wd-load" aria-label="Boosts for the next run">${own2.map(b => `<button class="${d.use[b.id] !== false ? 'on' : ''}" data-a="tog:${b.id}" aria-label="${esc(b.n)}" aria-pressed="${d.use[b.id] !== false}">${svi(BIC[b.id])}<em>${d.inv[b.id]}</em></button>`).join('')}</div>` : ''}
                <button class="g3-btn pri wd-play" data-a="start">Tap to run</button>
                <div class="wd-dock"><button data-a="shop:2">${ICO.bot}<span>Runners</span></button><button data-a="missions">${ICO.target}<span>Missions</span><u>${nd}/3</u></button><button data-a="shop:0">${ICO.cart}<span>Shop</span></button><button data-a="how">${ICO.help}<span>How to play</span></button></div></div>`);
        root.appendChild(m); ui.menu = m; requestAnimationFrame(() => m.classList.add('on'));
    }
    function msHtml(list) {
        const d = Dd();
        return `<div class="wd-ms">${list.map(m => `<div class="${m.done ? 'ok' : ''}"><i>${m.done ? svi('check') : svi('target')}</i><span><b>${esc(m.n.replace('{t}', NF(m.t)))}</b><div class="g3-bar" style="--p:${clamp(m.p / m.t, 0, 1).toFixed(3)}"><i></i></div><small>${m.done ? 'Done' : `${NF(Math.min(m.p, m.t))} / ${NF(m.t)}`}${m.run ? ' · in one run' : ''}</small></span><em>+${mRew(d.lvl)} ${CNI}</em></div>`).join('')}</div>`;
    }
    function missions() {
        S.mode = 'shop'; const d = Dd();
        panel(`<h2>Missions</h2><p class="sub">Finish all three to reach level ${d.lvl + 2}. Every level adds +1 to the multiplier you start each run with.</p>${msHtml(msList())}<div class="g3-row"><button class="g3-btn pri" data-a="back">Back</button></div>`);
    }
    function how() {
        S.mode = 'shop';
        panel(`<h2>How to play</h2><div class="wd-how">
            <div><i>${svi('swap')}</i><span><b>Swipe left or right</b>Change track. Don't run into a train.</span></div>
            <div><i>${svi('jump')}</i><span><b>Swipe up</b>Jump over low hurdles.</span></div>
            <div><i style="transform:scaleY(-1)">${svi('jump')}</i><span><b>Swipe down</b>Roll under high barriers. In the air it pulls you down fast.</span></div>
            <div><i>${svi('letters')}</i><span><b>Spell the word</b>You hear a word and see it in Uzbek. Grab its English letters in the right order. Each finished word adds +1 to your multiplier.</span></div>
            <div><i>${svi('train')}</i><span><b>Ramps</b>Run up a ramp to ride along the train roofs.</span></div>
            <div><i>${svi('gift')}</i><span><b>Mystery boxes</b>Coin magnet, super jump, 2× score or a shield.</span></div>
            <div><i>${svi('drone')}</i><span><b>Patrol drone</b>Bump into the side of a train and the drone comes close. Bump again quickly and it catches you.</span></div>
            <div><i>${svi('heart')}</i><span><b>Second chance</b>After a crash, pick the right English word to keep running.</span></div></div>
            <p class="wd-fine">Keyboard: arrow keys or W A S D, Space to jump, P to pause.</p><div class="g3-row"><button class="g3-btn pri" data-a="back">Back</button></div>`);
    }
    let shopTab = 0;
    function shopItems(tab) {
        const d = Dd();
        if (tab === 0) return BOOSTS.map(b => ({ id: b.id, kind: 'use', ic: svi(BIC[b.id]), n: b.n, d: b.d, p: b.p, max: b.max }));
        if (tab === 1) return Object.keys(POW).map(k => { const lv = d.up[k] || 0; return { id: 'up_' + k, k, kind: 'now', ic: svi(BIC[k]), n: `${POW[k].n} · ${lv}/5`, d: lv >= 5 ? `${dur(k)} s · top level` : `${dur(k)} s → ${dur(k) + POW[k].step} s`, p: lv >= 5 ? 0 : UPC[lv], lock: lv >= 5 }; });
        return SKINS.map(x => { const u = PORT[x.id], bg = u ? `center/cover url(${u})` : x.kind === 'boy' ? 'linear-gradient(160deg,#f0c39d,#1c1e22 55%,#28477c)' : `linear-gradient(160deg,${SK[x.sk].armor},${SK[x.sk].dark} 70%,${SK[x.sk].glow})`; return { id: x.id, kind: 'look', ic: u ? '' : x.kind === 'boy' ? '🧑' : '🤖', bg, n: x.n, d: x.d, p: x.price, pic: !!u }; });
    }
    /* runner portraits: each rig is rendered once into a corner of the canvas and copied out (cached until close) */
    const PORT = {};
    function portraits() {
        if (PORT._done || !st) return; PORT._done = 1;
        const r = st.renderer, P = 128, dpr = r.getPixelRatio(), cv = r.domElement;
        try {
            const sc = new T3.Scene(); sc.background = new T3.Color('#3a2a3e'); sc.environment = scene.environment; sc.environmentIntensity = 1;
            const hm = new T3.HemisphereLight(0xffd9b8, 0x2a1c2c, 1.1), kl = new T3.DirectionalLight(0xffc890, 3.4), rl = new T3.DirectionalLight(0x8fb2ff, 2.2);
            kl.position.set(-2.5, 3.5, -3); rl.position.set(2.5, 2.5, 3); sc.add(hm, kl, rl);
            const pc = new T3.PerspectiveCamera(26, 1, .1, 30); pc.position.set(1.15, 2.3, -3.0); pc.lookAt(0, 1.98, 0);
            const c2 = cnv(P, P), x = c2.getContext('2d');
            r.setRenderTarget(null); r.setScissorTest(true);
            SKINS.forEach(k => {
                const R = buildRunner(k.id); scene.remove(R.root); R.blob.visible = false; R.root.rotation.y = .5; R.aR.sh.rotation.z = .25; R.aL.sh.rotation.z = -.25; R.aL.el.rotation.x = R.aR.el.rotation.x = .35; R.head.rotation.y = .3;
                const kc = k.kind === 'boy' ? '#7cc4ff' : (SK[k.sk] || SK.titan).glow; sc.background = new T3.Color('#1c2038').lerp(new T3.Color(kc), .32);
                sc.add(R.root); r.setViewport(0, 0, P, P); r.setScissor(0, 0, P, P); r.render(sc, pc);
                x.clearRect(0, 0, P, P); x.drawImage(cv, 0, cv.height - P * dpr, P * dpr, P * dpr, 0, 0, P, P); const fg = x.createLinearGradient(0, P * .62, 0, P); fg.addColorStop(0, 'rgba(14,16,28,0)'); fg.addColorStop(1, 'rgba(14,16,28,.85)'); x.fillStyle = fg; x.fillRect(0, P * .62, P, P * .38); PORT[k.id] = c2.toDataURL('image/png');
                sc.remove(R.root); disposeRunner(R);
            });
        } catch (e) { }
        r.setScissorTest(false); r.setViewport(0, 0, st.w, st.h);
    }
    function shop(tab) {
        if (tab != null) shopTab = tab; if (shopTab === 2) portraits(); S.mode = 'shop'; const d = Dd(), coins = d.bank || 0, giftOk = d.gift !== dayKey();
        const NOTE = ['Boosts switch on at the start of your next run.', 'Power-ups from mystery boxes last longer.', 'Tap a runner you own to play as them.'];
        const card = it => {
            const have = (d.inv || {})[it.id] || 0, own2 = it.kind === 'look' && (!it.p || d.skins.indexOf(it.id) >= 0), on = it.kind === 'look' && d.skin === it.id;
            const price = it.p ? `${CNI}${NF(it.p)}` : 'Free', tag = it.kind === 'look' ? (on ? '✓ Using' : own2 ? 'Use' : price) : it.lock ? 'Max' : price;
            return `<button class="wd-it ${on ? 'on' : ''} ${!own2 && !on && it.p > coins ? 'poor' : ''} ${it.lock ? 'lock' : ''}" data-a="buy:${it.id}"><i class="${it.pic ? 'pic' : ''}" style="${it.bg ? 'background:' + it.bg : ''}">${it.ic}</i><b>${esc(it.n)}</b><small>${esc(it.d || '')}</small><em>${tag}</em>${it.kind === 'use' ? `<u class="${have ? '' : 'z'}">×${have}</u>` : ''}</button>`;
        };
        const keep = sheet && sheet.querySelector('.wd-card') && sheet.dataset.k === 'shop' ? sheet.querySelector('.wd-card').scrollTop : 0;
        const c = panel(`<h2>Metro shop</h2><div class="wd-bal"><div class="wd-bank"><span class="cn"></span>${NF(coins)}</div></div>
            <button class="wd-gift ${giftOk ? '' : 'off'}" data-a="gift"><span class="g">${svi('gift')}</span><span><b>${giftOk ? 'Free daily gift' : 'Gift collected today'}</b><small>${giftOk ? 'Tap to open: +60 coins' : 'Come back tomorrow for a new gift'}</small></span>${giftOk ? '<em>OPEN</em>' : ''}</button>
            <div class="wd-seg" role="tablist">${[svi('bolt') + 'Boosts', svi('up') + 'Upgrades', ICO.bot.replace('<svg', '<svg class="wd-svi"') + 'Runners'].map((n, i) => `<button role="tab" aria-selected="${i === shopTab}" class="${i === shopTab ? 'on' : ''}" data-a="tab:${i}">${n}</button>`).join('')}</div>
            <p class="wd-note">${NOTE[shopTab]}</p><div class="wd-grid">${shopItems(shopTab).map(card).join('')}</div>
            <p class="wd-note">Earn coins on the tracks, from finished words, mystery boxes and missions.</p><div class="g3-row"><button class="g3-btn pri" data-a="back">Back</button></div>`);
        sheet.dataset.k = 'shop'; sheet.classList.add('on'); c.scrollTop = keep;
    }
    function shopAct(id) {
        const d = Dd(), it = [0, 1, 2].reduce((a, t) => a || shopItems(t).find(x => x.id === id), null); if (!it) return;
        const coins = d.bank || 0, need = n => { G3.sfx.bad(); toast(`You need 🪙 ${n - coins} more`); };
        if (it.kind === 'look') {
            const own2 = !it.p || d.skins.indexOf(it.id) >= 0;
            if (own2) { if (d.skin === it.id) return; G3.sfx.tap(); }
            else { if (coins < it.p) return need(it.p); d.bank = coins - it.p; d.skins.push(it.id); G3.sfx.win(); toast(`🎉 ${it.n} unlocked!`); }
            d.skin = it.id; save(); reskin(); RN.sq.x = 1.25; S.waveT = 1.6;
        } else if (it.kind === 'now') {
            if (it.lock) { G3.sfx.tap(); toast('This upgrade is at the top level'); return; }
            if (coins < it.p) return need(it.p); d.bank = coins - it.p; G3.sfx.coin(); d.up[it.k] = (d.up[it.k] || 0) + 1; toast(`Upgraded to ${dur(it.k)} s`, 1400);
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); toast(`You can hold up to ${it.max}`); return; }
            if (coins < it.p) return need(it.p); d.bank = coins - it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); toast(`${it.n} +1`, 1200);
        }
        save(); shop();
    }
    function gift() {
        const d = Dd(), t = dayKey(); if (d.gift === t) { G3.sfx.tap(); toast('Your next gift is ready tomorrow 🎁'); return; }
        d.gift = t; d.bank = (d.bank || 0) + 60; G3.sfx.win(); toast('🎁 +60 coins!'); try { G3.fx.confetti(st, { x: 0, y: 2.2, z: 0 }, { n: 80 }); } catch (e) { } save(); shop();
    }

    /* =====================================================================
       Flow
       ===================================================================== */
    function resetWorld() {
        for (const o of S.objs) drop(o); S.objs = []; S.dist = 0; S.mv = null;
        planKind = 'open'; planLeft = 9; lastKind = 'open';
        SEGS.forEach((s, i) => { s.k = i - 1; decorate(s, nextKind()); });
        if (st && st.w > st.h) train(0, 30, 1, 0, {}); else train(0, 3, 2, 0, {}); barrier('hurdle', 1, 17); coinLine(1, 6, 4); S.mtr = null; S.mtT = 1.5;
        Object.assign(S, { lane: 1, x: 0, y: 0, vy: 0, roll: 0, air: false, camY: 0, ground: 0, crashT: 0, flip: 0, airT: 0, inv: 0, chase: 0, stum: 0, hitT: 0, pow: { magnet: 0, jump: 0, x2: 0, shield: 0 } });
        if (drone) drone.g.position.set(2.3, 3.5, -3);
        if (RN) { RN.root.rotation.set(0, 0, 0); RN.piv.rotation.set(0, 0, 0); RN.wHit = 0; }
    }
    function menu() {
        S.mode = 'menu'; S.paused = false; clearTimeout(S.wT); hidePanel(true); resetWorld(); liveHud(false); menuEl();
    }
    function backToMenu() { hidePanel(); if (S.mode === 'shop') { S.mode = 'menu'; menuEl(); } else menu(); }
    function start() {
        hidePanel(true); if (ui.menu) { ui.menu.remove(); ui.menu = null; } clearTimeout(S.wT); const d = Dd(); G3.sfx.unlock();
        if (S.mode !== 'menu' && S.mode !== 'shop') resetWorld();
        Object.assign(S, {
            mode: 'intro', introT: 0, speed: 0, score: 0, coins: 0, mult: 1 + d.lvl, spelled: 0, doneW: [], used: {}, word: null, got: 0, need: false, rowN: 0, letRow: -9, rowId: 0, nextRow: 40, lastBox: 0, mv: null,
            pow: { magnet: 0, jump: 0, x2: 0, shield: 0 }, powMax: {}, inv: 0, chase: 2.4, stum: 0, slowT: 0, hitT: 0, ts: 1, saves: 1, savedN: 0, msNew: 0, lens: 0, lensOn: false, dive: false, rollQ: false, flip: 0, airT: 0, won: false, crashT: 0,
            stats: { jump: 0, roll: 0, roof: 0, coins: 0, power: 0 }, early: !d.tut, missAt: 0, dip: 0, tut: !d.tut, tutQ: null, tutHold: null, tutLet: 0, ground: 0, roofAcc: 0, paused: false, fovKick: 3
        });
        const on = []; BOOSTS.forEach(b => { if (d.inv[b.id] > 0 && d.use[b.id] !== false) { d.inv[b.id]--; on.push(b.n); if (b.id === 'shield') pw('shield', true); if (b.id === 'magnet') pw('magnet', true); if (b.id === 'x2') { S.pow.x2 = S.powMax.x2 = 30; } if (b.id === 'heart') S.saves++; if (b.id === 'glass') S.lens = 3; } });
        if (on.length) { save(); setTimeout(() => { if (root) toast('Boosts on: ' + on.join(', '), 1800); }, 300); }
        if (S.tut) { S.tutQ = [{ k: 'hurdle', d: 44 }, { k: 'bar', d: 84 }, { k: 'side', d: 124 }]; S.nextRow = 44; }
        liveHud(true); board(); xHud(); G3.sfx.whoosh();
        if (!S.tut) { hint('Swipe ← → to switch · ↑ jump · ↓ roll', 'none'); setTimeout(() => { if (S.mode === 'play' && !S.tutHold) hint(''); }, 2600); }
        clearTimeout(S.wT); S.wT = setTimeout(() => { if (S.mode === 'play' || S.mode === 'intro') nextWord(); }, 900);
    }
    function pw(k, quiet) {
        const t = dur(k); S.pow[k] = t; S.powMax[k] = t;
        if (!quiet) { S.stats.power++; mev('power', 1); G3.sfx.ok(); toast(`${POW[k].n}!`, 1300); S.fovKick = Math.max(S.fovKick, 4); }
        xHud(k === 'x2');
    }
    function hit(o) {
        if (S.inv > 0 || S.mode !== 'play') return;
        if (S.pow.shield > 0) { S.pow.shield = 0; S.inv = 1.4; st.shake(.35); G3.sfx.thud(); o.ghost = true; emit(S.x, S.y + 1.2, 0, 0x9cc8ff, 40, 7, 1, .7); toast('🛡️ Your shield saved you!', 1400); return; }
        crash(o);
    }
    function stumble() {
        if (S.inv > 0) return; G3.sfx.thud(); st.shake(.3); S.hitT = .45; S.slowT = .5; G3.buzz(30);
        if (S.chase > 0 && S.stum > 0) { crash(); return; }
        S.stum++; S.chase = 6.5; beep();
    }
    function crash(o) {
        if (o && o.dn != null && Math.abs(o.dn - S.dist) < 1.2) { S.dist = Math.min(S.dist, o.dn - (o.solid ? .5 : .62)); if (!o.solid && o.it) o.knock = .001; }
        S.mode = 'crash'; S.crashT = 0; st.shake(.6); G3.sfx.thud(); G3.sfx.lose(); G3.buzz([40, 30, 60]); hint(''); ui.chase.classList.remove('on'); ui.speed.classList.remove('on');
        emit(S.x, S.y + 1.2, -.6, 0xffffff, 26, 7, 1, .6); emit(S.x, S.y + .9, -.6, 0xffb26b, 34, 8, .9, .9, 12); emit(S.x, S.y + .2, -.4, 0xcdbba4, 22, 3.4, .4, 1, 2);
        const f = ui.flash; f.className = 'wd-flash red on'; setTimeout(() => { if (f.isConnected) f.className = 'wd-flash red'; }, 140);
    }
    function offerSave() {
        if (S.saves <= 0) { over(); return; }
        const L = WLX(), pool = S.doneW.length ? S.doneW.map(x => x.w) : (L.filter(w => tierOf(w) < 2).length ? L.filter(w => tierOf(w) < 2) : L), w = pick(pool), near = L.filter(x => x.en !== w.en && Math.abs(x.en.length - w.en.length) < 3), others = shuffle(near.length >= 2 ? near : L.filter(x => x.en !== w.en)).slice(0, 2);
        S.mode = 'save'; S.saveT = 7; S.saveQ = { w, opts: shuffle([w].concat(others)).map(x => x.en) };
        const c = panel(`<h2>Second chance</h2><p class="sub">Pick the English word to keep running.</p><div class="wd-q"><span>${w.em}</span><b>${esc(uzOf(w))}</b></div><div class="wd-opts">${S.saveQ.opts.map((o, i) => `<button class="g3-opt" data-a="ans:${i}">${esc(o.toLowerCase())}</button>`).join('')}</div><div class="wd-tmw"><div class="wd-tm"><s></s></div><b class="wd-tn">7</b></div><div class="g3-row"><button class="g3-btn ghost" data-a="giveup">No thanks</button></div>`, 'wd-pop');
        ui.tm = c.querySelector('.wd-tm s'); ui.tn = c.querySelector('.wd-tn'); ui.tmw = c.querySelector('.wd-tmw');
    }
    function answer(i) {
        if (S.mode !== 'save') return; const q = S.saveQ, ok = q.opts[i] === q.w.en, bs = sheet ? sheet.querySelectorAll('.wd-opts button') : [];
        bs.forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.w.en) b.classList.add('ok'); else if (j === i) b.classList.add('no'); });
        S.mode = 'saveWait'; if (ok) { G3.sfx.ok(); speak(q.w.en.toLowerCase()); setTimeout(revive, 700); } else { G3.sfx.bad(); setTimeout(over, 1000); }
    }
    function revive() {
        if (!root) return; S.saves--; S.savedN++; hidePanel(); ui.tm = null;
        S.objs.forEach(o => { const a = o.dn - (o.ramp ? RL : 0), b = o.df != null ? o.df : o.dn; if (b > S.dist - 3 && a < S.dist + 40 && (o.solid || o.k === 'hurdle' || o.k === 'bar')) { o.gone = true; if (o.k === 'train') { o.cars.forEach(c => { c.g.visible = false; }); if (o.rampIt) o.rampIt.g.visible = false; } else if (o.it) o.it.g.visible = false; } });
        if (S.mv) S.mv = null; S.y = 0; S.vy = 0; S.roll = 0; S.inv = 2.2; S.chase = 0; S.stum = 0; S.mode = 'play'; S.crashT = 0; G3.sfx.whoosh(); xHud(); S.fovKick = 5;
        if (RN) { RN.wHit = 0; RN.piv.rotation.x = 0; }
    }
    function over() {
        if (!root || S.mode === 'over') return; S.mode = 'over'; clearTimeout(S.wT); hidePanel(true); liveHud(false); G3.sfx.lose();
        const d = Dd(), dist = Math.floor(S.dist), score = Math.floor(S.score);
        mev('score', score); mev('dist', dist); if (S.roofAcc > 0) mev('roof', S.roofAcc); S.roofAcc = 0;
        const best = score > d.best; if (best) d.best = score; S.won = best; d.bank += S.coins; d.runs++; if (S.tut || d.runs > 0) d.tut = 1; streak(d);
        points(Math.round(score / 40) + S.spelled * 5, `Word Dash · ${score} XP · ${S.spelled} word${S.spelled === 1 ? '' : 's'} spelled`); save();
        const stars = S.spelled >= 6 ? 3 : S.spelled >= 3 ? 2 : S.spelled >= 1 ? 1 : 0, ws = m => m === 0 ? 3 : m === 1 ? 2 : 1;
        const canShare = (W.KGX && typeof KGX.share === 'function') || !!navigator.share;
        const nextS = stars >= 3 ? 'Top run: 3 stars!' : `Spell ${[1, 3, 6][stars]} word${[1, 3, 6][stars] === 1 ? '' : 's'} in a run for ${stars + 1} star${stars ? 's' : ''}`;
        const c = panel(`<div class="wd-scr"><div class="g3-stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map(() => '<i></i>').join('')}</div><h2>${best ? 'New best!' : stars >= 2 ? 'Great run!' : 'Run over'}</h2><p class="wd-why">${nextS}</p>
            <div class="wd-big" data-v="${score}">0</div><div class="wd-sub2">Best ${NF(d.best)} · multiplier ×${S.mult}</div>
            <div class="g3-stats"><div><b>${NF(dist)} m</b><span>Distance</span></div><div><b>+${S.coins}</b><span>Coins</span></div><div><b>${S.spelled}</b><span>Words</span></div></div>
            ${S.doneW.length ? `<div class="wd-wl">${S.doneW.map(x => `<div><span class="em">${x.w.em}</span><b>${esc(x.w.en.toLowerCase())}</b><small>${esc(uzOf(x.w))}</small><i>${'★'.repeat(ws(x.miss))}<s>${'★'.repeat(3 - ws(x.miss))}</s></i></div>`).join('')}</div>` : ''}
            <div class="wd-lab">Missions · level ${d.lvl + 1}</div>${msHtml(msList())}</div>
            <div class="g3-row"><button class="g3-btn pri" data-a="again">Run again</button>${canShare ? '<button class="g3-btn ghost" data-a="share">Share</button>' : ''}<button class="g3-btn ghost" data-a="menu">Menu</button></div>`, 'wd-end');
        c.querySelectorAll('.wd-scr .g3-stars i').length;
        c.querySelectorAll('.wd-scr .g3-stars i').forEach((s2, i) => { if (i < stars) setTimeout(() => { if (!s2.isConnected) return; s2.classList.add('on'); G3.sfx.coin(); G3.buzz(12); }, 420 + i * 260); });
        const big = c.querySelector('.wd-big'), t0 = performance.now(), D2 = G3.REDUCED ? 1 : 1100;
        const cnt = () => { if (!big.isConnected) return; const p = Math.min(1, (performance.now() - t0) / D2), e = 1 - Math.pow(1 - p, 3); big.textContent = NF(Math.round(score * e)); if (p < 1) requestAnimationFrame(cnt); else if (best) big.classList.add('best'); };
        requestAnimationFrame(cnt);
        if (best || stars >= 2) setTimeout(() => { try { if (root) G3.fx.confetti(st, { x: S.x, y: S.y + 2.5, z: -1 }, { n: 110 }); } catch (e) { } }, 600);
    }
    function share() {
        const d = Dd(), sc = Math.floor(S.score), text = `I scored ${sc} in Word Dash on LunaRise 🚆 and spelled ${S.spelled} English word${S.spelled === 1 ? '' : 's'} on the run. Can you beat me?`;
        try { if (W.KGX && typeof KGX.share === 'function') { KGX.share({ text, game: 'Word Dash', score: sc, emoji: '🚆', lines: [`${S.spelled} words spelled`, `${Math.floor(S.dist)} m · best ${d.best}`], colors: ['#0c1838', '#2d7ff9', '#ffc62e'] }); return; } } catch (e) { }
        try { if (navigator.share) navigator.share({ text }).catch(() => { }); } catch (e) { }
    }
    function pause() {
        if (S.paused || !(S.mode === 'play' || S.mode === 'intro')) return; S.paused = true; hint('');
        panel(`<h2>Paused</h2><p class="sub">${S.word ? `Spelling: ${esc(uzOf(S.word))} ${S.word.em}` : 'Take a breath.'}</p><div class="g3-row"><button class="g3-btn pri" data-a="resume">Resume</button><button class="g3-btn ghost" data-a="quit">Quit run</button></div><button class="wd-tog" data-a="btns" aria-pressed="${!!Dd().btns}">On-screen buttons: <b>${Dd().btns ? 'On' : 'Off'}</b></button>`);
    }
    function resume() { if (!S.paused) return; hidePanel(); S.paused = false; S.ts = S.tutHold ? .04 : 1; G3.sfx.whoosh(); if (S.tutHold) hint(S.tutHold === 'hurdle' ? 'Swipe up to jump' : S.tutHold === 'bar' ? 'Swipe down to roll' : 'Swipe left to change track', S.tutHold === 'hurdle' ? 'up' : S.tutHold === 'bar' ? 'down' : 'left'); }
    function skip() {
        if (!S.word || (S.mode !== 'play' && S.mode !== 'intro')) return; G3.sfx.tap(); const w = S.word; S.mult = 1; xHud(true);
        toast('Skipped: ' + w.en + ' = ' + uzOf(w)); S.word = null; S.need = false; retarget(true); board(); clearTimeout(S.wT);
        S.wT = setTimeout(() => { if (S.mode === 'play' || S.mode === 'intro') nextWord(); }, 1100);
    }

    /* ---------- controls ---------- */
    function move(dir) {
        if (S.mode !== 'play' && S.mode !== 'intro' || S.paused) return; const l = S.lane + dir;
        if (l < 0 || l > 2) { st.shake(.1); G3.sfx.tap(); return; }
        const o = S.objs.find(o => o.solid && !o.gone && !o.ghost && o.lane === l && S.dist > o.dn - .3 && S.dist < o.df + .2 && S.y < o.top - .4);
        if (o) { S.x += dir * .5; stumble(); return; }
        S.lane = l; G3.sfx.whoosh(); if (!S.air) emit(S.x - dir * .3, S.y + .08, .1, 0xd9c3a6, 7, 2.2, .3, .42, 3); if (RN) { RN.sq.x = .93; RN.sq.v = 0; } if (S.tutHold === 'side' && l === 0) tutGo();
    }
    function jump() {
        if (S.mode !== 'play' || S.paused) return; if (S.air || S.y > S.ground + .05) return;
        S.roll = 0; const sj = S.pow.jump > 0; S.vy = sj ? JV2 : JV; S.flip = sj ? 1 : 0; S.airT = 0; G3.sfx.tap(); if (RN) { RN.sq.x = .84; RN.sq.v = 9; } emit(S.x, S.y + .08, .2, 0xd9c3a6, 8, 2.4, .35, .45, 3);
        if (sj) S.fovKick = Math.max(S.fovKick, 3); if (S.tutHold === 'hurdle') tutGo();
    }
    function roll() {
        if (S.mode !== 'play' || S.paused) return;
        if (S.air) { S.dive = true; S.rollQ = true; S.vy = Math.min(S.vy, -6); S.flip = 0; } else { S.roll = ROLL; if (RN) { RN.sq.x = .82; RN.sq.v = 0; } }
        G3.sfx.whoosh(); if (S.tutHold === 'bar') tutGo();
    }
    function tutGo() { S.tutHold = null; S.ts = 1; hint(''); }
    let sw = null;
    const uiHit = e => e.target && e.target.closest && e.target.closest('button,.wd-card,.wd-sheet,a,input');
    function onDown(e) { kbd = false; if (uiHit(e)) return; G3.sfx.unlock(); sw = { x: e.clientX, y: e.clientY, t: performance.now(), used: false }; if ((S.mode === 'menu') && !(S.waveT > 0)) { S.waveT = 1.6; G3.sfx.pop(); if (RN) { RN.sq.x = 1.15; } } }
    function onMove(e) { const s = sw; if (!s || s.used) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; s.used = true; if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1); else if (dy < 0) jump(); else roll(); }
    function onUp(e) { const s = sw; sw = null; if (!s || s.used || S.mode !== 'play' || S.paused) return; if (performance.now() - s.t > 400) return; const w = st.w; const x = e.clientX - root.getBoundingClientRect().left; if (x < w * .33) move(-1); else if (x > w * .67) move(1); else jump(); }
    function onKey(e) { if (e.key === 'Tab' || e.key === 'Enter') kbd = true;
        if (!root) return; const k = e.key;
        if (k === 'Escape') {
            e.preventDefault();
            if (S.mode === 'play' || S.mode === 'intro') { if (S.paused) resume(); else pause(); }
            else if (S.mode === 'shop') backToMenu();
            else if (S.mode === 'menu') closeUi();
            return;
        }
        if ((k === 'p' || k === 'P') && (S.mode === 'play' || S.mode === 'intro')) { e.preventDefault(); if (S.paused) resume(); else pause(); return; }
        if (S.mode !== 'play' && S.mode !== 'intro' || S.paused) return;
        let used = true;
        if (k === 'ArrowLeft' || k === 'a' || k === 'A') move(-1); else if (k === 'ArrowRight' || k === 'd' || k === 'D') move(1);
        else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') jump(); else if (k === 'ArrowDown' || k === 's' || k === 'S') roll(); else used = false;
        if (used) { e.preventDefault(); e.stopPropagation(); }
    }
    function onClick(e) {
        const b = e.target.closest && e.target.closest('[data-a]'); if (!b || !root.contains(b)) return;
        const a = b.dataset.a, [cmd, arg] = a.split(':');
        if (cmd !== 'buy' && cmd !== 'ans') G3.sfx.tap();
        switch (cmd) {
            case 'start': start(); break;
            case 'again': start(); break;
            case 'menu': menu(); break;
            case 'quit': hidePanel(true); menu(); break;
            case 'back': backToMenu(); break;
            case 'missions': if (ui.menu) { ui.menu.remove(); ui.menu = null; } missions(); break;
            case 'how': if (ui.menu) { ui.menu.remove(); ui.menu = null; } how(); break;
            case 'shop': if (ui.menu) { ui.menu.remove(); ui.menu = null; } shop(+arg); break;
            case 'tab': shopTab = +arg; shop(); break;
            case 'buy': shopAct(arg); break;
            case 'gift': gift(); break;
            case 'tog': { const d = Dd(); d.use[arg] = d.use[arg] === false; save(); menuEl(); break; }
            case 'ans': answer(+arg); break;
            case 'giveup': if (S.mode === 'save') { S.mode = 'saveWait'; over(); } break;
            case 'share': share(); break;
            case 'pause': pause(); break;
            case 'resume': resume(); break;
            case 'btns': { const d = Dd(); d.btns = !d.btns; save(); const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', '' + d.btns); b.querySelector('b').textContent = d.btns ? 'On' : 'Off'; } if (ui.tb) ui.tb.classList.toggle('on', d.btns); break; }
            case 'tb': if ((S.mode === 'play' || S.mode === 'intro') && !S.paused) { G3.sfx.unlock(); if (arg === 'l') move(-1); else if (arg === 'rt') move(1); else if (arg === 'j') jump(); else roll(); } break;
            case 'say': say(); break;
            case 'skip': skip(); break;
        }
    }
    function onVis() { if (D.hidden && (S.mode === 'play' || S.mode === 'intro')) pause(); }

    /* =====================================================================
       Open / close
       ===================================================================== */
    let prevPause, pushed = false, unf = null;
    function onPop() { if (root) close(true); }
    function init3D() {
        T3 = W.THREE; owned = [];
        const tr = qTier(); LOW = tr === 'low'; HIGH = tr === 'high';
        /* no canvas MSAA below high (mid already renders into a multisampled target): the kit always asks for it, so ask the renderer directly */
        const WR = T3.WebGLRenderer; let aa = false;
        if (!HIGH) try { T3.WebGLRenderer = function (p) { return new WR(Object.assign({}, p, { antialias: false })); }; aa = T3.WebGLRenderer !== WR; } catch (e) { }
        try { st = G3.stage(root, { tier: tr, fov: 60, far: 700, near: .1, exposure: 1.0, envIntensity: .55, post: true, bloom: { strength: .25, radius: .4, threshold: .92 }, vignette: { offset: 1.0, darkness: 1.1 } }); } finally { if (aa) try { T3.WebGLRenderer = WR; } catch (e) { } }
        scene = st.scene; cam = st.camera; V3 = new T3.Vector3(); camPos = new T3.Vector3(1.2, 1.75, -5); camTgt = new T3.Vector3(0, 1.3, 0); camLook = new T3.Vector3(0, 1.3, 0);
        cam.position.copy(camPos); cam.lookAt(camLook);
        st.canvas.setAttribute('aria-hidden', 'true');
        SUND = new T3.Vector3(-.38, .17, -1).normalize(); makeTextures(); buildMaterials(); buildGeometry(); buildSky(); buildLights();
        qInit(); SEGS = []; planKind = 'open'; planLeft = 9; lastKind = 'open';
        for (let i = 0; i < NSEG; i++) { const s = buildSeg(); s.k = i - 1; decorate(s, nextKind()); SEGS.push(s); }
        buildCoins(); buildParticles(); buildStreaks(); buildDrone();
        RN = buildRunner(Dd().skin);
        /* pre-warm the pools so the first minute of running never builds anything */
        const warm = { car: 9, ramp: 3, hurdle: 6, bar: 6, block: 4, tok: 12, box: 2 }, list = [];
        for (const k in warm) for (let i = 0; i < warm[k]; i++) { const it = take(k); it.g.position.set(0, 0, -30 - i); list.push(it); }
        letterAtlas();
        try { st.renderer.compile(scene, cam); } catch (e) { }
        list.forEach(give);
        st.onResize = () => layout(); layout();
        addGrade(); loadAssets(st);
        unf = st.add(frame);
    }
    /* colour grade (mid/high): warm highlights, teal shadows, a touch more contrast and saturation */
    function addGrade() {
        const C = st.composer; if (!C || !T3.ShaderPass) return;
        try {
            const p = new T3.ShaderPass({
                uniforms: { tDiffuse: { value: null } },
                vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 x=c.rgb;float l=dot(x,vec3(.2126,.7152,.0722));x+=vec3(-.025,.006,.03)*(1.-smoothstep(0.,.55,l))+vec3(.035,.012,-.03)*smoothstep(.4,1.,l);x=mix(vec3(l),x,1.1);x=(x-.5)*1.06+.5;gl_FragColor=vec4(clamp(x,0.,1.),c.a);}'
            });
            const i = C.passes.findIndex(q => q.isOutputPass || (q.constructor && q.constructor.name === 'OutputPass'));
            C.insertPass(p, i >= 0 ? i + 1 : C.passes.length);
        } catch (e) { }
    }
    /* real CC0 assets: sunset environment light + PBR detail maps (the procedural look stays if they are missing) */
    function loadAssets(stRef) {
        const alive = () => st === stRef && root;
        try {
            G3.env(stRef, 'sunset', { intensity: .7, rotation: 1.91 }).then(ok => { if (ok && alive()) ENVI = .7; }).catch(() => { });
            const nm = (mat, name, rep, sc) => G3.pbr(T3, name, { repeat: rep }).then(p => {
                if (!p || !alive()) { if (p) for (const k in p) p[k].dispose(); return; }
                (Array.isArray(mat) ? mat : [mat]).forEach(m => { m.normalMap = p.normalMap || null; m.normalScale.set(sc, sc); m.needsUpdate = true; });
                own(p.normalMap); if (p.map) p.map.dispose(); if (p.roughnessMap) p.roughnessMap.dispose();
            }).catch(() => { });
            nm(MAT.sleeper, 'concrete', [1, 1], .8); nm([MAT.conc, MAT.tun], 'concrete', [.5, .5], .7); nm(MAT.plat, 'concrete', [.5, .5], .45);
            nm(MAT.bld.filter((m, i) => i < 2), 'brick', [8, 32], .7); nm(MAT.bld.filter((m, i) => i >= 2), 'concrete', [5, 20], .55);
            G3.pbr(T3, 'asphalt', { repeat: [1, 1] }).then(p => { if (!p || !alive()) { if (p) for (const k in p) p[k].dispose(); return; } MAT.asph.normalMap = own(p.normalMap); MAT.asph.roughnessMap = own(p.roughnessMap); MAT.asph.needsUpdate = true; if (p.map) p.map.dispose(); }).catch(() => { });
        } catch (e) { }
    }
    async function open(opts) {
        if (root) return;
        if (!G3.glOk()) { if (typeof W.kgOpen === 'function') W.kgOpen('dash'); return; }
        css(); G3.ui.css();
        root = G3.ui.root('g3-dash', { label: 'Word Dash', a: '#b84a0a', b: '#933800', c: '#ffd166' });
        const stopL = G3.ui.loading(root);
        prevPause = W.__spPause; W.__spPause = true;
        try { history.pushState({ g3: 'dash' }, ''); pushed = true; } catch (e) { pushed = false; }
        W.addEventListener('popstate', onPop);
        try { await G3.load(); } catch (e) { stopL(); close(false); if (typeof W.kgOpen === 'function') W.kgOpen('dash'); return; }
        if (!root) return;
        try { init3D(); } catch (e) { console.error(e); stopL(); close(false); if (typeof W.kgOpen === 'function') W.kgOpen('dash'); return; }
        stopL(); buildHud();
        root.addEventListener('pointerdown', onDown); root.addEventListener('pointermove', onMove); root.addEventListener('pointerup', onUp); root.addEventListener('pointercancel', () => { sw = null; });
        root.addEventListener('click', onClick); W.addEventListener('keydown', onKey, true); D.addEventListener('visibilitychange', onVis);
        voiceOn = true; menu(); st.start();
        if (opts && opts.autostart) start();
    }
    function closeUi() { close(false); }
    function close(fromPop) {
        if (!root) return;
        clearTimeout(S.wT); voiceOn = false; hush();
        W.removeEventListener('popstate', onPop); W.removeEventListener('keydown', onKey, true); D.removeEventListener('visibilitychange', onVis);
        try { if (unf) unf(); unf = null; if (RN) disposeRunner(RN); RN = null; if (st) st.dispose(); } catch (e) { console.error(e); }
        owned.forEach(x => { try { x.dispose && x.dispose(); } catch (e) { } }); owned = [];
        for (const k in POOL) POOL[k] = []; for (const k in LT) delete LT[k];
        for (const k in PORT) delete PORT[k]; SEGS = []; S.objs = []; S.mode = 'menu'; S.paused = false; COIN = null; PF = null; CHK = null; PRING = null; TOKI = null; TOKA = null; TOKB = null; IPL = null; streaks = null; STREAK = null; drone = null; sky = null; skyL = []; st = null; scene = null; cam = null; sheet = null;
        const r = root; root = null; ui = {}; r.remove();
        W.__spPause = prevPause;
        if (pushed && !fromPop) { pushed = false; try { if (history.state && history.state.g3 === 'dash') history.back(); } catch (e) { } }
        pushed = false;
        try { if (typeof W.gmRender === 'function') W.gmRender(); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'dash' } }));
    }

    W.G3G = W.G3G || {};
    W.G3G.dash = { open, close: () => close(false), root: '#g3-dash', _s: S, _words: WL, get _st() { return st; } };
})();
