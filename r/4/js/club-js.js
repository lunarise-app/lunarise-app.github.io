
/* ============ LunaRise Speaking Club 2 — partners, friends, chats, voice messages and calls (Firebase RTDB + WebRTC) ============ */
var LR_FB = {"apiKey": "AIzaSyA4D_KBRFrykfx4qcSn_PODHkM61mdKfPc", "authDomain": "lunarise-15899.firebaseapp.com", "databaseURL": "https://lunarise-15899-default-rtdb.europe-west1.firebasedatabase.app", "projectId": "lunarise-15899", "storageBucket": "lunarise-15899.firebasestorage.app", "messagingSenderId": "876506615446", "appId": "1:876506615446:web:042b38aa5308543d6d3cb7"};      // Firebase web config (public by design; protected by the database rules)
var LR_TURN = null;    // optional TURN servers for voice on strict networks, e.g. [{urls:'turn:…',username:'…',credential:'…'}]
(function () {
    'use strict';
    const FBV = '10.14.1';
    const ROOMS = [
        { id: 'all', tag: 'All', name: 'Lobby', sub: 'Everyone, every level', h: '#a5b4fc' },
        { id: 'a2', tag: 'A2', name: 'Starters', sub: 'Simple everyday English', h: '#6ee7b7' },
        { id: 'b1', tag: 'B1', name: 'Talkers', sub: 'Daily life, travel and work', h: '#67e8f9' },
        { id: 'b2', tag: 'B2', name: 'Debaters', sub: 'Opinions, news and ideas', h: '#fcd34d' },
        { id: 'ielts', tag: 'IELTS', name: 'Speaking test', sub: 'Practise Parts 1, 2 and 3', h: '#f9a8d4' }
    ];
    const LV = ['A2', 'B1', 'B2', 'C1', 'IELTS'];
    const CC = ('UZ Uzbekistan|AF Afghanistan|DZ Algeria|AR Argentina|AM Armenia|AU Australia|AT Austria|AZ Azerbaijan|BD Bangladesh|BY Belarus|BE Belgium|BR Brazil|CA Canada|CL Chile|CN China|CO Colombia|CZ Czechia|DK Denmark|EG Egypt|ET Ethiopia|FI Finland|FR France|GE Georgia|DE Germany|GH Ghana|GR Greece|HK Hong Kong|HU Hungary|IN India|ID Indonesia|IR Iran|IQ Iraq|IE Ireland|IL Israel|IT Italy|JP Japan|JO Jordan|KZ Kazakhstan|KE Kenya|KW Kuwait|KG Kyrgyzstan|LB Lebanon|MY Malaysia|MX Mexico|MN Mongolia|MA Morocco|NP Nepal|NL Netherlands|NZ New Zealand|NG Nigeria|NO Norway|PK Pakistan|PE Peru|PH Philippines|PL Poland|PT Portugal|QA Qatar|RO Romania|RU Russia|SA Saudi Arabia|SG Singapore|ZA South Africa|KR South Korea|ES Spain|LK Sri Lanka|SE Sweden|CH Switzerland|SY Syria|TW Taiwan|TJ Tajikistan|TZ Tanzania|TH Thailand|TN Tunisia|TR Türkiye|TM Turkmenistan|AE UAE|UA Ukraine|GB United Kingdom|US United States|VN Vietnam|YE Yemen|ZZ Another country')
        .split('|').map(s => [s.slice(0, 2), s.slice(3)]);
    const ICE = ['Where are you from? What is your city famous for?', 'Do you study or work? What do you do?', 'Why are you learning English?', 'What is a typical breakfast in your country?', 'What is your favourite place in your hometown?', 'What was the last film or series you really enjoyed?', 'If you could live in any country, which would you choose?', 'What is the biggest holiday in your country?', 'What do you usually do at the weekend?', 'Who is a person that inspires you?', 'What is the best advice you have ever received?', 'City or countryside — which do you prefer?', 'What new skill would you like to learn this year?', 'Which food from your country should I try first?', 'How do people celebrate weddings where you live?', 'What is the hardest thing about English for you?', 'Tell me about a trip you will never forget.', 'Is social media good or bad for young people?', 'Should university be free for everyone?', 'Would you rather work from home or in an office?', 'What music do you listen to when you study?', 'What is something tourists always get wrong about your country?'];
    const LSICE = 'lr_club_ice';
    const ICE_SERVERS = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }, { urls: 'stun:global.stun.twilio.com:3478' }];
    const LSK = 'lr_club_me', LSB = 'lr_club_blocked', LSH = 'lr_club_calls', LSU = 'lr_club_users', LSA = 'lr_club_av', LSO = 'lr_club_reqout', LSS = 'lr_club_stats';
    const C = { v: 'off', tab: 'discover', db: null, uid: null, me: null, users: {}, av: {}, pres: {}, online: {}, fr: {}, reqIn: {}, inbox: {}, room: null, pair: null, th: null, vc: null, inc: null, timers: {}, skipped: [], buf: [], conn: null, off: 0, svc: false, perm: {} };
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    /* a value placed inside a quoted JS string in an inline handler: the HTML parser decodes &#39; back to ', so esc() alone is not enough there */
    const jq = (s) => String(s == null ? '' : s).replace(/[\\'"<>&\n\r\u2028\u2029`]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));
    /* only real base64 images may become an <img src> or a CSS url() */
    const safeImg = (d) => typeof d === 'string' && d.length < 3e6 && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(d) ? d : '';
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const flag = (c) => (c && /^[A-Z]{2}$/.test(c) && c !== 'ZZ') ? String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))) : '🌍';
    const cname = (c) => (CC.find(x => x[0] === c) || [0, 'another country'])[1];
    const hue = (u) => { let h = 0; for (const ch of String(u)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
    const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
    const now = () => Date.now() + (C.off || 0);
    const hhmm = (t) => { const d = new Date(t || Date.now()); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const dur = (s) => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
    function ago(t) {
        if (!t) return ''; const s = Math.max(0, (now() - t) / 1000);
        if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
        const d = new Date(t), y = new Date(now() - 86400000); if (d.toDateString() === y.toDateString()) return 'yesterday';
        return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
    }
    function stamp(t) { const d = new Date(t), n = new Date(now()); if (d.toDateString() === n.toDateString()) return hhmm(t); const y = new Date(now() - 86400000); if (d.toDateString() === y.toDateString()) return 'Yesterday'; if (n - d < 6 * 86400000) return d.toLocaleDateString([], { weekday: 'short' }); return d.toLocaleDateString([], { day: 'numeric', month: 'short' }); }
    function dayLabel(t) { const d = new Date(t), n = new Date(now()); if (d.toDateString() === n.toDateString()) return 'Today'; const y = new Date(now() - 86400000); if (d.toDateString() === y.toDateString()) return 'Yesterday'; return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }); }
    const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const cfg = () => { try { return (LR_FB && LR_FB.apiKey && LR_FB.databaseURL) ? LR_FB : null; } catch (e) { return null; } };
    const toast = (m) => { try { showToast(LT(m)); } catch (e) { console.log(m); } };
    const blocked = () => lsGet(LSB, []);
    const isBlocked = (u) => blocked().includes(u);
    const root = () => $('club-root');
    const dmId = (a, b) => a < b ? a + '_' + b : b + '_' + a;
    const other = (cid) => cid.split('_').find(x => x !== C.uid) || '';
    const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
    const ICONS = {
        back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
        phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>',
        end: '<svg viewBox="0 0 24 24"><path d="M3 15.5c2.5-2.6 5.6-3.9 9-3.9s6.5 1.3 9 3.9l-2.3 2.3-3.4-1.6v-2.6a12 12 0 00-6.6 0v2.6l-3.4 1.6z"/></svg>',
        mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7"/></svg>',
        micoff: '<svg viewBox="0 0 24 24"><path d="M15 10V6a3 3 0 00-5.6-1.5M9 9v2a3 3 0 004.7 2.5M5.5 11a6.5 6.5 0 0010.8 4.8M18.5 11a6.5 6.5 0 01-.6 2.7M12 17.5V21M8.5 21h7M4 4l16 16"/></svg>',
        send: '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
        more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
        addf: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M3 19.5c.7-3.4 3-5.3 6-5.3s5.3 1.9 6 5.3M18 8v6M15 11h6"/></svg>',
        friends: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M3 19.5c.7-3.4 3-5.3 6-5.3s5.3 1.9 6 5.3"/><path d="M15.5 4.8a3.3 3.3 0 010 6.4M18 14.6c1.6.7 2.6 2.4 3 4.9"/></svg>',
        chat: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 01-11.6 7.1L4 20l1-4A8 8 0 1120 12z"/></svg>',
        globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>',
        clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4-6.8 8-6.8s7 2.4 8 6.8"/></svg>',
        cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',
        trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
        play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 001.5.86l10.2-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" fill="currentColor" stroke="none"/></svg>',
        pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.3" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.3" fill="currentColor" stroke="none"/></svg>',
        search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/></svg>',
        check: '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l4.5 4.5L19.5 6.5"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        inArrow: '<svg viewBox="0 0 24 24"><path d="M17 7L7 17M7 9v8h8"/></svg>',
        outArrow: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>',
        headset: '<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/></svg>',
        shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/></svg>',
        edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
        dice: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0113.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 01-13.7 5.6L4 15M4 20v-5h5"/></svg>',
        sparkle: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
        door: '<svg viewBox="0 0 24 24"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>',
        spk: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/></svg>',
        spkoff: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 010 6"/></svg>',
        clip: '<svg viewBox="0 0 24 24"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.5-8.5a3.4 3.4 0 014.8 4.8l-8.4 8.4a1.7 1.7 0 01-2.4-2.4l7.7-7.7"/></svg>',
        image: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4.5 4"/></svg>',
        file: '<svg viewBox="0 0 24 24"><path d="M14 3.5H7a2 2 0 00-2 2v13a2 2 0 002 2h10a2 2 0 002-2V8.5z"/><path d="M14 3.5v5h5"/></svg>',
        down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
        expand: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
        video: '<svg viewBox="0 0 24 24"><rect x="3" y="6.5" width="12.5" height="11" rx="2.6"/><path d="M15.5 10.4l5-3v9.2l-5-3z"/></svg>',
        videooff: '<svg viewBox="0 0 24 24"><path d="M10 6.5h2.9a2.6 2.6 0 012.6 2.6v3.3M15.5 15.4v-.6M3.8 7.3A2.6 2.6 0 003 9.1v5.8a2.6 2.6 0 002.6 2.6h7.3M15.5 10.4l5-3v9.2l-2.4-1.4M3 3l18 18"/></svg>',
        flip: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9.2 12.2a3 3 0 015.3-1.4M14.8 13.8a3 3 0 01-5.3 1.4M14.6 9v2h-2M9.4 17v-2h2"/></svg>',
        smile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.3 14.2a4.4 4.4 0 007.4 0"/><circle cx="9" cy="9.8" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9.8" r="1" fill="currentColor" stroke="none"/></svg>',
        lang: '<svg viewBox="0 0 24 24"><path d="M4 5h9M8.5 3v2M6 5c.6 3.4 2.6 6.2 6 8M11 5c-.7 3.6-3 6.6-7 8.5"/><path d="M12.5 21l4-9 4 9M14 17.6h5"/></svg>',
        wand: '<svg viewBox="0 0 24 24"><path d="M4 20L15 9M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M20.5 9v2M19.5 10h2M9 3.5v2M8 4.5h2" stroke-width="1.6"/></svg>'
    };
    const I = (k) => ICONS[k] || '';
    /* every listener returns its own off(), so two features watching one path never cancel each other */
    function listen(ref, ev, cb, err) { ref.on(ev, cb, err); return () => { try { ref.off(ev, cb); } catch (e) { } }; }

    /* ---------- moderation: no contacts, links or swearing in the club ---------- */
    const BAD = /(^|[^\p{L}])(?:f+u+c+k\p{L}*|sh[i1]t\p{L}*|b[i1]tch\p{L}*|a+s+h[o0]le\p{L}*|dickhead\p{L}*|puss(?:y|ies)|c+u+n+t\p{L}*|wh[o0]re\p{L}*|slut\p{L}*|bastard\p{L}*|n[i1]gg\p{L}*|faggot\p{L}*|retard\p{L}*|motherf\p{L}*|сук[аиеоу]\p{L}*|бля\p{L}*|хуй\p{L}*|хуе\p{L}*|пизд\p{L}*|еба\p{L}*|ёба\p{L}*|ебл\p{L}*|мудак\p{L}*|jalab\p{L}*|qanjiq\p{L}*|sikay\p{L}*|sikaman\p{L}*|sikib\p{L}*|onangni\p{L}*|dalbayob\p{L}*|qo['’`]?toq\p{L}*)/giu;
    function scrub(t) {
        return String(t || '')
            .replace(/[\u0000-\u0009\u000b-\u001f​-‏‪-‮]/g, ' ')
            .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, '[email hidden]')
            .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link hidden]')
            .replace(/\b[\w-]+\.(?:com|ru|uz|net|org|me|io|ly|gg|xyz|tk|app|site|online)(?:\/\S*)?/gi, '[link hidden]')
            .replace(/(?:\+|\b)\d[\d\s().-]{6,}\d/g, '[number hidden]')
            .replace(/(^|[^\w])@[A-Za-z0-9_]{4,}/g, '$1[contact hidden]')
            .replace(BAD, (m, p) => p + '•'.repeat(Math.min(m.length - p.length, 8)))
            .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    }

    /* ---------- sounds: soft, short, never during a live call ---------- */
    let AC = null;
    function actx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
    function tone(freqs, step, vol, type, len) {
        if (C.vc && C.vc.st === 'live') return; const ac = actx(); if (!ac) return;
        try {
            const t0 = ac.currentTime + .02;
            freqs.forEach((f, i) => {
                const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f;
                const s = t0 + i * step, e = s + (len || step);
                g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol || .1, s + .015); g.gain.exponentialRampToValueAtTime(.0001, e);
                o.connect(g).connect(ac.destination); o.start(s); o.stop(e + .05);
            });
        } catch (e) { }
    }
    const ding = () => tone([784, 1175], .12, .08, 'sine', .3);
    const pop = () => tone([660], .07, .05, 'sine', .12);
    const sent = () => tone([880], .05, .03, 'sine', .08);
    const ringIn = () => tone([659, 784, 988, 784, 988, 1319], .13, .09, 'triangle', .22);
    const ringBack = () => tone([440], 1.1, .05, 'sine', 1.1);
    const endTone = () => tone([523, 392], .16, .07, 'sine', .25);

    /* ---------- firebase ---------- */
    function load(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); }); }
    /* one Firebase start for the whole site: the club and the daily reminders share it (and the same anonymous account) */
    let baseP = null, msgP = null;
    window.lrFbBase = function () {
        if (baseP) return baseP;
        baseP = (async () => {
            const c = cfg(); if (!c) throw { code: 'nocfg' };
            if (!window.firebase || !window.firebase.database) {
                const b = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
                if (!window.firebase) await load(b + 'firebase-app-compat.js');
                if (!window.firebase.auth) await load(b + 'firebase-auth-compat.js');
                if (!window.firebase.database) await load(b + 'firebase-database-compat.js');
            }
            if (!firebase.apps.length) firebase.initializeApp(c); if (window.lrAppCheck) await lrAppCheck();
            const auth = firebase.auth();
            if (!auth.currentUser) {
                await new Promise(res => { let un = null, done = false; const fin = () => { if (done) return; done = true; clearTimeout(to); setTimeout(() => { try { un && un(); } catch (e) { } }, 0); res(); }; const to = setTimeout(fin, 25000); un = auth.onAuthStateChanged(() => fin()); });
                if (!auth.currentUser) await auth.signInAnonymously();
            }
            return auth.currentUser.uid;
        })();
        baseP.catch(() => { baseP = null; });
        return baseP;
    };
    window.lrFbMsg = function () {
        if (msgP) return msgP;
        msgP = (window.firebase && firebase.messaging) ? Promise.resolve() : load('https://www.gstatic.com/firebasejs/' + FBV + '/firebase-messaging-compat.js');
        msgP.catch(() => { msgP = null; });
        return msgP;
    };
    let initP = null;
    function fbInit() {
        if (initP) return initP;
        initP = (async () => {
            await window.lrFbBase();
            const auth = firebase.auth();
            C.uid = auth.currentUser.uid; C.db = firebase.database(); C.TS = firebase.database.ServerValue.TIMESTAMP;
            C.db.ref('.info/serverTimeOffset').on('value', s => { C.off = +s.val() || 0; C.offOk = true; });
            C.db.ref('.info/connected').on('value', s => { const was = C.conn; C.conn = !!s.val(); if (C.conn && was === false) reconnect(); paintConn(); });
            C.db.ref('club/online').on('value', s => { C.online = s.val() || {}; paintOnline(); }, () => { });
            return true;
        })();
        initP.catch(() => { initP = null; });
        return initP;
    }
    const denied = (e) => e && (e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message || e.code || ''));
    function permWarn(what) {
        if (C.perm[what]) return; C.perm[what] = 1;
        console.warn('[club] the database rules do not allow ' + what + ' yet');
        if (what !== 'pres') toast('⚠ This club feature needs the new database rules (see the setup note).');
    }
    /* background service: presence, friends, requests, chats and calls work anywhere in the app */
    async function service() {
        if (C.svc) return true; C.me = C.me || lsGet(LSK, null); if (!C.me || !C.me.ok || !cfg()) return false;
        try { await fbInit(); } catch (e) { return false; }
        if (C.svc) return true; C.svc = true;
        loadCaches();
        presence(); publishMe(false); eBoot().catch(() => { });
        const on = (path, fn, what) => C.db.ref(path).on('value', s => fn(s.val() || {}), e => { if (denied(e)) permWarn(what); });
        on('club/pres', v => { C.pres = v; paintPresence(); }, 'pres');
        on('club/fr/' + C.uid, v => { const add = Object.keys(v).filter(u => !C.fr[u]); C.fr = v; Object.keys(v).forEach(ensureUser); if (C.frReady && add.length) add.forEach(u => { const n = (C.users[u] || {}).n; if (n) toast('🤝 ' + n + ' is now your friend'); }); C.frReady = true; paintFriendsBits(); }, 'friends');
        on('club/req/' + C.uid, v => { const add = Object.keys(v).filter(u => !C.reqIn[u] && !isBlocked(u)); C.reqIn = v; Object.keys(v).forEach(ensureUser); if (C.reqReady && add.length) { ding(); const r = v[add[0]]; toast('👋 ' + (r.n || 'Someone') + ' wants to be your friend'); } C.reqReady = true; paintFriendsBits(); }, 'requests');
        on('club/inbox/' + C.uid, v => onInbox(v), 'chats');
        C.db.ref('club/ring/' + C.uid).on('value', s => onRing(s.val()), e => { if (denied(e)) permWarn('calls'); });
        document.addEventListener('visibilitychange', () => { if (!document.hidden) presence(); });
        clearInterval(C.hbT); C.hbT = setInterval(() => { if (!document.hidden) presence(true); }, 4 * 60000);   // heartbeat keeps a live learner fresh
        pushCfg().then(() => { pushRefresh(); iceRefresh(); outqBoot(); if (C.v === 'shell' && C.tab === 'me') render(); });
        wantCheck();
        return true;
    }
    function reconnect() {
        const p = C.roomPres; C.roomPres = null; if (p) setRoomPresence(p);
        presence(true);
        if (C.pair && !C.pair.ended) C.db.ref('club/calls/' + C.pair.cid + '/end').onDisconnect().set(C.uid).catch(() => { });
        if (C.v === 'search') { const q = C.db.ref('club/q/' + C.uid); q.onDisconnect().remove(); q.set({ n: C.me.n, c: C.me.c, l: C.me.l, t: C.TS }).catch(() => { }); }
    }
    /* who is online: one small node per learner, cleared automatically when the app closes */
    /*−*/
    const isOn = (u) => { if (u === C.uid) return C.me && C.me.on !== false; const p = C.pres[u]; return !!(p && p.on === 1 && (!(p.t > 0) || now() - p.t < 12 * 60000)); };   // a device that vanished without saying goodbye drops off after 12 minutes
    const busy = (u) => { const p = C.pres[u]; return !!(p && p.on === 1 && p.s === 'call'); };
    function lastSeen(u) { const p = C.pres[u]; if (isOn(u)) return busy(u) ? 'in a call' : 'online'; return p && p.t ? 'last seen ' + ago(p.t) : 'offline'; }
    function setRoomPresence(room) {
        if (!C.db || C.roomPres === room) return;
        if (C.roomPres) { const r = C.db.ref('club/online/' + C.roomPres + '/' + C.uid); try { r.onDisconnect().cancel(); } catch (e) { } r.remove().catch(() => { }); }
        C.roomPres = room || null; if (!room) return;
        const r = C.db.ref('club/online/' + room + '/' + C.uid);
        r.onDisconnect().remove().catch(() => { });
        r.set({ n: C.me.n, c: C.me.c, l: C.me.l, t: C.TS }).catch(e => console.warn('presence', e));
    }
    function people(room) { const o = C.online[room] || {}; return Object.keys(o).filter(u => !isBlocked(u)).map(u => Object.assign({ u }, o[u])); }

    /* ---------- profiles and photos ---------- */
    function loadCaches() {
        const us = lsGet(LSU, {}); Object.keys(us).forEach(u => { if (!C.users[u]) C.users[u] = us[u]; });
        const av = lsGet(LSA, {}); Object.keys(av).forEach(u => { if (!C.av[u] && safeImg(av[u])) C.av[u] = av[u]; });
    }
    let saveT = 0;
    function saveCaches() {
        clearTimeout(saveT); saveT = setTimeout(() => {
            const keep = new Set(Object.keys(C.fr).concat(Object.keys(C.inbox).map(other)).concat(lsGet(LSH, []).map(h => h.u)));
            const us = {}, av = {}; let n = 0;
            keep.forEach(u => { if (C.users[u]) us[u] = C.users[u]; if (C.av[u] && n < 40) { av[u] = C.av[u]; n++; } });
            lsSet(LSU, us); lsSet(LSA, av);
        }, 800);
    }
    const pending = {};
    function ensureUser(u, force) {
        if (!u || !C.db || u === C.uid) return Promise.resolve(C.users[u]);
        const have = C.users[u];
        if (!force && have && have._t && Date.now() - have._t < 5 * 60000) return Promise.resolve(have);
        if (pending[u]) return pending[u];
        pending[u] = C.db.ref('club/users/' + u).once('value').then(s => {
            const v = s.val(); delete pending[u]; if (!v) return have;
            const old = C.users[u] || {}; C.users[u] = Object.assign({}, v, { _t: Date.now() });
            if (v.av && (v.av !== old.av || !C.av[u])) C.db.ref('club/av/' + u).once('value').then(a => { const d = a.val(); if (safeImg(d)) { C.av[u] = d; paintAvatar(u); saveCaches(); } }).catch(() => { });
            else if (!v.av && C.av[u]) { delete C.av[u]; }
            paintAvatar(u); paintNames(u); saveCaches(); return C.users[u];
        }).catch(() => { delete pending[u]; return have; });
        return pending[u];
    }
    function uinfo(u) { if (u === C.uid) return C.me || {}; return C.users[u] || {}; }
    function avSrc(u) { return safeImg(u === C.uid ? (C.me && C.me.a) : C.av[u]); }
    function av(u, size, o) {
        o = o || {}; const p = uinfo(u), src = avSrc(u), on = o.dot !== false && u !== C.uid && isOn(u);
        return `<span class="sc-av${on ? ' on' : ''}${o.ring ? ' sc-ringed' : ''}" style="--s:${size}px;--hu:${hue(u)}" data-av="${esc(u)}">${src ? `<img src="${src}" alt="" draggable="false">` : `<b>${esc(initials(p.n))}</b>`}${o.flag ? `<i class="sc-fl">${flag(p.c)}</i>` : ''}</span>`;
    }
    function paintAvatar(u) {
        document.querySelectorAll(`.sc-av[data-av="${CSS.escape(u)}"]`).forEach(el => {
            const src = avSrc(u), p = uinfo(u), fl = el.querySelector('.sc-fl');
            el.innerHTML = (src ? `<img src="${src}" alt="" draggable="false">` : `<b>${esc(initials(p.n))}</b>`) + (fl ? `<i class="sc-fl">${flag(p.c)}</i>` : '');
        });
    }
    function paintNames(u) { const p = uinfo(u); document.querySelectorAll(`[data-nm="${CSS.escape(u)}"]`).forEach(el => { el.textContent = p.n || 'Learner'; }); }
    /* the public part of my profile; the photo lives in its own small node */
    /*−*/

    /* ================= screens ================= */
    const TABS = [['discover', 'globe', 'Home'], ['rooms', 'door', 'Rooms'], ['practice', 'mic', 'Practice'], ['chats', 'chat', 'Chats'], ['me', 'user', 'Profile']];
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    const wide = () => innerWidth >= 900;
    /* ---------- Home ---------- */
    function tDiscover() {
        const st = stats(), ps = prStats(), mins = Math.round(((st.s || 0) + (ps.s || 0)) / 60), t = prTopic(dayIdx());
        return `<section class="cx-hero"><div class="cx-hero-in">
                <p class="cx-kick">${I('sparkle')} Live speaking practice</p>
                <h3>Speak English with real people</h3>
                <p class="cx-lead">We pair you with a learner at your level. Chat first, then switch to voice or camera when you both feel ready.</p>
                <div class="cx-cta-row"><button class="cx-cta" onclick="CLUB.find()">${I('globe')}<span>Find a partner</span></button><button class="cx-cta alt" onclick="CLUB.tab('practice')">${I('mic')}<span>Solo practice</span></button></div>
                <p class="cx-wait"><i class="sc-live"></i><span id="sc-wait"></span></p></div>
                <div class="cx-orbit" id="sc-orbit" aria-hidden="true"><div class="cx-core">${av(C.uid, 84, { dot: false })}</div><div class="sc-orb-ring" id="sc-orb-ring"></div></div></section>
            ${meterCard()}
            <div class="cx-quick">
                <button onclick="CLUB.tab('rooms')"><span class="cx-qi a">${I('door')}</span><b>Group rooms</b><small>Chat by level</small></button>
                <button onclick="CLUB.cs('chats');CLUB.tab('chats')"><span class="cx-qi b">${I('video')}</span><b>Video calls</b><small>With friends</small></button>
                <button onclick="CLUB.prGo('ielts')"><span class="cx-qi c">${I('mic')}</span><b>IELTS Part 2</b><small>Cue card timer</small></button>
                <button onclick="CLUB.tab('practice')"><span class="cx-qi d">${I('wand')}</span><b>AI feedback</b><small>Fix your English</small></button></div>
            <section class="cx-card"><div class="cx-sech"><h4>Online now</h4><span class="cx-pill" id="sc-on-n"></span></div><div class="sc-onrow" id="sc-onrow"></div></section>
            <section class="cx-card cx-daily"><p class="cx-kick sm">${I('sparkle')} Today's topic</p><h4>${esc(t.q)}</h4><p class="cx-sub">Talk for one minute and get instant feedback, or ask your partner the same question.</p>
                <div class="cx-cta-row"><button class="cx-cta sm" onclick="CLUB.prGo('quick',${dayIdx()})">${I('mic')}<span>Answer it</span></button></div></section>
            ${goalCard(ps)}
            <section class="cx-stats"><div><b>${Object.keys(C.fr).length}</b><small>Friends</small></div><div><b>${st.p || 0}</b><small>Partners met</small></div><div><b>${mins}</b><small>Minutes spoken</small></div><div><b>${ps.n || 0}</b><small>Solo sessions</small></div></section>
            <p class="sc-foot">${I('shield')}<span>Be kind and speak English. Never share your phone number, address or social media. Tap anyone to block or report them.</span></p>`;
    }
    /* ---------- Rooms ---------- */
    /*−*/
    function dayIdx() { return Math.floor(Date.now() / 864e5); }
    /* ---------- Solo practice: speak, see your words, get AI feedback ---------- */
    const LSPR = 'lr_club_pr';
    const PQ = {
        A2: [['Describe your family.', ['who is in it', 'what they do', 'what you do together']], ['What do you do every morning?', ['wake up', 'breakfast', 'how you get to work or school']], ['Talk about your best friend.', ['who', 'how you met', 'why you like them']], ['What food do you like?', ['favourite dish', 'who cooks it', 'how it tastes']], ['Describe your home.', ['where', 'rooms', 'your favourite place in it']], ['What did you do last weekend?', ['where you went', 'who with', 'how it was']]],
        B1: [['Talk about a trip you remember.', ['where', 'who with', 'what happened', 'why you remember it']], ['Is it better to study alone or with friends?', ['your opinion', 'reasons', 'an example']], ['Describe a person you admire.', ['who', 'what they do', 'why you admire them']], ['What would you change in your city?', ['the problem', 'your idea', 'who should help']], ['Talk about a skill you want to learn.', ['what', 'why', 'how you will start']], ['How do you relax after a hard day?', ['what you do', 'how long', 'does it work']]],
        B2: [['Do social networks help or harm young people?', ['both sides', 'an example', 'your conclusion']], ['Is it better to rent or to buy a home?', ['costs', 'freedom', 'your view']], ['Should university be free for everyone?', ['arguments for', 'arguments against', 'your opinion']], ['How has technology changed the way we learn?', ['past vs present', 'good effects', 'problems']], ['Describe a decision that changed your life.', ['what', 'why you chose it', 'results']], ['Will robots take our jobs?', ['which jobs', 'new jobs', 'what people should do']]],
        C1: [['To what extent should governments limit what people eat?', ['freedom', 'public health', 'a balanced view']], ['Is success mostly talent or hard work?', ['define success', 'evidence', 'your position']], ['How far should tradition be protected in a changing world?', ['what tradition gives us', 'what it costs', 'a middle way']], ['Does travelling really make people more open-minded?', ['how', 'limits', 'examples']], ['Can a short life lesson be taught in school?', ['which one', 'how', 'why it matters']]],
        IELTS: [['Describe a person who helped you learn something important.', ['who this person is', 'what they taught you', 'how they taught you', 'why it was important to you']], ['Describe a place you went to that was very quiet.', ['where it is', 'when you went', 'what you did there', 'how you felt']], ['Describe a time you were really busy.', ['when it was', 'what you had to do', 'who helped you', 'how you felt about it']], ['Describe a piece of technology you use every day.', ['what it is', 'how you use it', 'why it is useful', 'what life without it would be like']], ['Describe an interesting book or film.', ['what it is', 'what it is about', 'why you chose it', 'whether you recommend it']], ['Describe a goal you would like to achieve.', ['what it is', 'why you want it', 'what you must do', 'how you will feel']]]
    };
    const MODES = { quick: { n: 'Quick talk', d: '1 minute · everyday topics', prep: 0, talk: 60, ic: 'mic', c: 'a' }, story: { n: 'Story time', d: '2 minutes · longer answer', prep: 15, talk: 120, ic: 'chat', c: 'b' }, ielts: { n: 'IELTS Part 2', d: '1 min prep · 2 min talk', prep: 60, talk: 120, ic: 'sparkle', c: 'c' } };
    const SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
    function prStreak(ps) { const d = new Set(ps.d || []); let n = dayIdx(), k = 0; if (!d.has(n)) n--; while (d.has(n)) { k++; n--; } return k; }
    function prToday(ps) { return ps.td && ps.td.d === dayIdx() ? ps.td.s : 0; }
    function prSay() { const p = C.pr; if (!p || !p.q) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(p.q); u.lang = 'en-US'; u.rate = .92; speechSynthesis.speak(u); } catch (e) { toast('Listening is not supported in this browser'); } }
    const prStats = () => lsGet(LSPR, { n: 0, s: 0, w: 0, h: [] });
    function prPool(lv) { return PQ[lv] || PQ.B1; }
    function prTopic(i, lv) { const p = prPool(lv || (C.me && C.me.l) || 'B1'); const a = p[((i % p.length) + p.length) % p.length]; return { q: a[0], pts: a[1] }; }
    function tPractice() { return `<div id="cx-pr" class="cx-pr">${prView()}</div>`; }
    function prAfter() { if (C.pr && (C.pr.ph === 'talk' || C.pr.ph === 'prep')) { prTick(); prLt(); } }
    function prPaint() { const e = $('cx-pr'); if (e) { e.innerHTML = prView(); prAfter(); } }
    function prView() {
        const p = C.pr;
        if (!p || !p.ph || p.ph === 'pick') return prPick();
        if (p.ph === 'prep' || p.ph === 'talk') return prLive();
        if (p.ph === 'wait') return prWait();
        return prResult();
    }
    function prPick() {
        const lv = (C.pr && C.pr.lv) || (C.me && C.me.l) || 'B1', ps = prStats(), h = (ps.h || []).slice(0, 4);
        return `<div class="cx-page-h"><h3>Solo practice</h3><p>Speak out loud. We show your words, your pace and what to fix. No partner needed.</p></div>
            <div class="cx-lvs" role="radiogroup" aria-label="Level">${LV.map(x => `<button role="radio" aria-checked="${x === lv}" class="${x === lv ? 'on' : ''}" onclick="CLUB.prLv('${x}')">${x}</button>`).join('')}</div>
            <div class="cx-modes">${Object.keys(MODES).map(k => { const m = MODES[k]; return `<button class="cx-mode ${m.c}" onclick="CLUB.prGo('${k}')"><span class="cx-qi ${m.c}">${I(m.ic)}</span><span class="cx-mt"><b>${m.n}</b><small>${m.d}</small></span><span class="cx-go">${I('play')}</span></button>`; }).join('')}</div>
            ${meterCard()}
            ${goalCard(ps)}
            ${SRC ? '' : `<p class="cx-note">${I('shield')}<span>Your browser cannot turn speech into text. You can still practise: type what you would say.</span></p>`}
            <section class="cx-stats"><div><b>${ps.n || 0}</b><small>Sessions</small></div><div><b>${Math.round((ps.s || 0) / 60)}</b><small>Minutes</small></div><div><b>${ps.w || 0}</b><small>Words spoken</small></div></section>
            ${h.length ? `<section class="cx-card"><div class="cx-sech"><h4>Recent</h4></div>${h.map(x => `<div class="cx-hist"><span class="cx-score ${x.k == null ? '' : x.k >= 70 ? 'g' : x.k >= 45 ? 'y' : 'r'}">${x.k == null ? '–' : x.k}</span><span class="cx-ht"><b>${esc(x.q)}</b><small>${esc(x.m)} · ${x.w} words · ${x.p} wpm · ${ago(x.t)}</small></span></div>`).join('')}</section>` : ''}`;
    }
    function goalCard(ps) {
        const t = prToday(ps), g = 300, f = Math.min(1, t / g), st = prStreak(ps), m = Math.floor(t / 60);
        return `<section class="cx-goal"><div class="cx-gr" style="--f:${f}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" style="stroke-dashoffset:${(326.7 * (1 - f)).toFixed(1)}"/></svg><b>${m}<small>/5 min</small></b></div>
            <div class="cx-gt"><h4>${f >= 1 ? 'Daily goal done!' : 'Daily goal: 5 minutes'}</h4><p>${f >= 1 ? 'Great work. Come back tomorrow to keep your streak.' : 'Speak a little every day. Short and often works best.'}</p><span class="cx-streak${st ? ' on' : ''}">${I('sparkle')}${st} day streak</span></div></section>`;
    }
    function prLive() {
        const p = C.pr, m = MODES[p.mode], prep = p.ph === 'prep', tot = prep ? m.prep : m.talk;
        return `<div class="cx-live ${prep ? 'prep' : 'talk'}">
            <button class="cx-x" onclick="CLUB.prCancel()" aria-label="Stop and go back">${I('x')}</button>
            <p class="cx-kick sm">${prep ? 'Get ready' : 'Speak now'} · ${m.n}</p>
            <h3 class="cx-q">${esc(p.q)}</h3>
            <button class="cx-listen" onclick="CLUB.prSay()" aria-label="Listen to the question">${I('spk')}<span>Listen</span></button>
            ${p.pts && p.pts.length ? `<ul class="cx-pts">${p.pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            <div class="cx-ring" id="cx-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" id="cx-ringv"/></svg><div class="cx-rtm"><b id="cx-time">${prFmt(p.left)}</b><small>${prep ? 'preparation' : 'speaking'}</small></div></div>
            ${prep ? `<button class="cx-cta" onclick="CLUB.prSkip()"><span>I am ready</span></button>`
                : `<div class="cx-live-tx" id="cx-lt" aria-live="polite"></div>
                ${SRC ? '' : `<textarea id="cx-type" class="cx-type" rows="5" placeholder="Type what you would say…" oninput="CLUB.prType(this.value)">${esc(p.text || '')}</textarea>`}
                <div class="cx-wave ${SRC ? '' : 'off'}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                <button class="cx-cta stop" onclick="CLUB.prStop()">${I('check')}<span>Finish</span></button>`}
        </div>`;
    }
    function prWait() { return `<div class="cx-live"><div class="sc-spin" aria-hidden="true"></div><h3 class="cx-q">Checking your English…</h3><p class="cx-sub">This takes a few seconds.</p></div>`; }
    const prFmt = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    function prGo(mode, i) {
        if (!MODES[mode]) mode = 'quick';
        if (C.v !== 'shell') { if (C.v === 'room') leaveRoom(); if (C.v === 'thread') { closeThreadSubs(); C.th = null; } C.v = 'shell'; }
        if (!quotaOk()) return;
        prAbort(true); const lv = (C.pr && C.pr.lv) || (C.me && C.me.l) || 'B1';
        const ix = i == null ? Math.floor(Math.random() * 100) : i, t = prTopic(ix, mode === 'ielts' ? 'IELTS' : lv), m = MODES[mode];
        C.pr = { mode, lv, ix, q: t.q, pts: t.pts, ph: m.prep ? 'prep' : 'talk', left: m.prep || m.talk, text: '', interim: '', t0: 0, spoken: 0 };
        C.tab = 'practice'; render(); window.scrollTo(0, 0);
        if (C.pr.ph === 'talk') prBegin(); else prTimer();
    }
    function prLv(l) { C.pr = Object.assign(C.pr || {}, { lv: l, ph: 'pick' }); prPaint(); }
    function prTimer() { clearInterval(C.prT); C.prT = setInterval(() => { const p = C.pr; if (!p) return clearInterval(C.prT); p.left--; prTick(); if (p.left <= 0) { if (p.ph === 'prep') prSkip(); else prStop(); } }, 1000); }
    function prTick() {
        const p = C.pr; if (!p || !p.mode) return; const m = MODES[p.mode], tot = p.ph === 'prep' ? m.prep : m.talk;
        const tm = $('cx-time'); if (tm) tm.textContent = prFmt(p.left);
        const rg = $('cx-ringv'); if (rg) rg.style.strokeDashoffset = String(339.3 * (1 - Math.max(0, p.left) / tot));
        const rr = $('cx-ring'); if (rr) rr.classList.toggle('low', p.left <= 10);
        if (p.cap && p.ph === 'talk' && p.left === 60 && !p.w1) { p.w1 = 1; ding(); vib([120, 80, 120]); toast('⏳ 1 minute of free speaking left'); }
    }
    function prSkip() { const p = C.pr; if (!p || p.ph !== 'prep') return; clearInterval(C.prT); p.ph = 'talk'; p.left = MODES[p.mode].talk; prPaint(); prBegin(); }
    function prBegin() {
        const p = C.pr; p.t0 = Date.now(); const L = tmLeft(); if (L !== Infinity && L < p.left) { p.left = Math.max(1, Math.floor(L)); p.cap = 1; } prTimer(); vib(20);
        if (!SRC) return;
        try {
            const r = new SRC(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1; C.prR = r; p.on = true;
            r.onresult = (e) => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) p.text += (p.text ? ' ' : '') + t.trim(); else it += t; } p.interim = it; prLt(); };
            r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { p.on = false; p.deny = true; toast('Allow the microphone to use speech practice'); } };
            r.onend = () => { if (C.pr === p && p.ph === 'talk' && p.on) { try { r.start(); } catch (x) { } } };
            r.start();
        } catch (e) { p.on = false; }
    }
    function prLt() { const p = C.pr, el = $('cx-lt'); if (!p || !el) return; const t = (p.text + ' ' + (p.interim || '')).trim(); el.innerHTML = t ? esc(t.slice(-420)) + '<i class="cx-caret"></i>' : '<span class="cx-ph">' + (SRC ? 'Start talking. Your words appear here…' : 'Speak out loud, then type the main points below.') + '</span>'; el.scrollTop = el.scrollHeight; }
    function prType(v) { if (C.pr) C.pr.text = v; }
    function prAbort(quiet) { clearInterval(C.prT); const p = C.pr; if (p) p.on = false; try { C.prR && C.prR.abort(); } catch (e) { } C.prR = null; if (!quiet && p && (p.ph === 'prep' || p.ph === 'talk')) p.ph = 'pick'; }
    function prCancel() { prAbort(); C.pr = { lv: (C.pr || {}).lv, ph: 'pick' }; prPaint(); }
    async function prStop() {
        const p = C.pr; if (!p || p.ph !== 'talk') return; clearInterval(C.prT); p.on = false; try { C.prR && C.prR.stop(); } catch (e) { } C.prR = null;
        p.spoken = Math.max(1, Math.round((Date.now() - p.t0) / 1000)); const text = scrub((p.text + ' ' + (p.interim || '')).replace(/\s+/g, ' ').trim());
        p.text = text; const words = text ? text.split(/\s+/).length : 0, fill = (text.match(/\b(um+|uh+|er+|erm|you know|i mean|like)\b/gi) || []).length;
        p.words = words; p.fill = fill; p.wpm = Math.round(words / (p.spoken / 60)); p.res = null;
        if (words < 5) { p.ph = 'done'; prPaint(); return; }
        const ps = prStats(); ps.n = (ps.n || 0) + 1; ps.s = (ps.s || 0) + p.spoken; ps.w = (ps.w || 0) + words; const dn = dayIdx(); ps.d = Array.from(new Set([dn].concat(ps.d || []))).slice(0, 60); ps.td = (ps.td && ps.td.d === dn) ? { d: dn, s: ps.td.s + p.spoken } : { d: dn, s: p.spoken }; lsSet(LSPR, ps); tmAdd(p.spoken); if (p.cap && tmLeft() <= 0) setTimeout(limitSheet, 700);
        p.ph = aiOk() ? 'wait' : 'done'; prPaint();
        if (aiOk()) {
            const lv = p.mode === 'ielts' ? 'IELTS' : p.lv, q = 'Question: ' + p.q + '\nTranscript: ' + text.slice(0, 1800);
            const sys = 'You are a kind English speaking coach. The learner (level ' + lv + ') answered a spoken question; you get a speech-to-text transcript, so ignore capitalisation and punctuation. Return JSON only: {"score": integer 0-100 for fluency, grammar and vocabulary at this level, "good": ["1-2 short specific things done well"], "fixes": [{"said": "exact phrase from the transcript", "better": "corrected natural phrase", "why": "max 10 words"}], "tip": "one practical tip, max 20 words", "words": ["3 useful advanced words or phrases for this topic"]}. At most 3 fixes. Simple English. No markdown.';
            let res = null; try { res = await aiJson(sys, q); } catch (e) { try { res = await aiJson(sys, q, 'gpt-4o-mini'); } catch (x) { } }
            if (res && typeof res.score === 'number') p.res = res;
            if (C.pr === p) { p.ph = 'done'; prPaint(); }
        }
        const s2 = prStats(); s2.h = [{ q: p.q, m: MODES[p.mode].n, w: words, p: p.wpm, k: p.res ? Math.max(0, Math.min(100, Math.round(p.res.score))) : null, t: Date.now() }].concat(s2.h || []).slice(0, 12); lsSet(LSPR, s2);
    }
    function prMark(t) { return esc(t).replace(/\b(um+|uh+|er+|erm|you know|i mean|like)\b/gi, '<mark class="f">$1</mark>'); }
    function prResult() {
        const p = C.pr, r = p.res, k = r ? Math.max(0, Math.min(100, Math.round(r.score))) : null;
        if (p.words < 5) return `<div class="cx-live"><span class="cx-qi d">${I('micoff')}</span><h3 class="cx-q">We could not hear much</h3><p class="cx-sub">${p.deny ? 'The microphone is blocked. Allow it in your browser settings and try again.' : 'Speak a little louder and closer to the microphone. Try again!'}</p>
            <div class="cx-cta-row center"><button class="cx-cta" onclick="CLUB.prAgain()"><span>Try again</span></button><button class="cx-cta alt" onclick="CLUB.prCancel()"><span>Back</span></button></div></div>`;
        const pace = p.wpm < 90 ? 'a little slow' : p.wpm > 170 ? 'quite fast' : 'good pace';
        return `<div class="cx-res">
            <div class="cx-res-h"><div class="cx-big ${k == null ? '' : k >= 70 ? 'g' : k >= 45 ? 'y' : 'r'}"><b>${k == null ? '✓' : k}</b><small>${k == null ? 'done' : 'score'}</small></div><div><h3>${k == null ? 'Nice work!' : k >= 70 ? 'Great speaking!' : k >= 45 ? 'Good effort!' : 'Keep going!'}</h3><p class="cx-sub">${esc(p.q)}</p></div></div>
            <div class="cx-m4"><div><b>${p.words}</b><small>words</small></div><div><b>${p.wpm}</b><small>words/min · ${pace}</small></div><div><b>${p.fill}</b><small>filler words</small></div><div><b>${prFmt(p.spoken)}</b><small>time</small></div></div>
            ${r ? `<section class="cx-card">${(r.good || []).length ? `<div class="cx-sech"><h4>${I('check')} What went well</h4></div><ul class="cx-ul">${r.good.slice(0, 2).map(x => `<li>${esc(String(x))}</li>`).join('')}</ul>` : ''}
                ${(r.fixes || []).length ? `<div class="cx-sech"><h4>${I('wand')} Fix these</h4></div>${r.fixes.slice(0, 3).map(f => `<div class="cx-fix"><s>${esc(String(f.said || ''))}</s><b>${esc(String(f.better || ''))}</b><small>${esc(String(f.why || ''))}</small></div>`).join('')}` : ''}
                ${r.tip ? `<p class="cx-tip2">${I('sparkle')}<span>${esc(String(r.tip))}</span></p>` : ''}
                ${(r.words || []).length ? `<div class="cx-chips">${r.words.slice(0, 3).map(w => `<span>${esc(String(w))}</span>`).join('')}</div>` : ''}</section>`
                : `<p class="cx-note">${I('shield')}<span>AI feedback is not available right now. Your stats are saved.</span></p>`}
            <section class="cx-card"><div class="cx-sech"><h4>Your words</h4></div><p class="cx-tr">${prMark(p.text)}</p></section>
            <div class="cx-cta-row center"><button class="cx-cta" onclick="CLUB.prAgain()">${I('mic')}<span>Try again</span></button><button class="cx-cta alt" onclick="CLUB.prGo('${p.mode}')"><span>New topic</span></button><button class="cx-cta alt" onclick="CLUB.prCancel()"><span>Done</span></button></div>
        </div>`;
    }
    function prAgain() { const p = C.pr; if (!p) return; prGo(p.mode, p.ix); }
    /* ---------- Free speaking time: 12 minutes a day for free users, unlimited for Pro, Premium and bigger plans ---------- */
    const FREE_SEC = 12 * 60, LSTM = 'lr_club_tm';
    const paid = () => { try { return !!(state.user.isPro && (!state.user.proUntil || state.user.proUntil > Date.now())); } catch (e) { return false; } };
    const tmGet = () => { const t = lsGet(LSTM, null), d = dayIdx(); return t && t.d === d ? t : { d, s: 0 }; };
    const tmLeft = () => paid() ? Infinity : Math.max(0, FREE_SEC - tmGet().s);
    function tmAdd(sec) { if (paid() || !(sec > 0)) return; const t = tmGet(); t.s = Math.min(FREE_SEC + 60, t.s + sec); lsSet(LSTM, t); }
    function limTxt() { const l = tmLeft(); return l !== Infinity && l > 0 && l <= 60 ? ' · ' + dur(l) + ' left' : ''; }
    function quotaOk() { if (tmLeft() > 0) return true; limitSheet(); return false; }
    function upgrade() { closeSheet(); try { document.getElementById('modal-subscription').classList.remove('hidden'); } catch (e) { toast('Open Profile and tap Upgrade to go Pro'); } }
    function warnLeft() {
        ding(); vib([120, 80, 120]); toast('⏳ 1 minute of free speaking left');
        callTip(`<b>1 minute left</b> of your free speaking time. <button type="button" class="cx-tipb" onclick="CLUB.upgrade()">Go Pro</button>`, 9000, 'warn');
    }
    function limitSheet() {
        sheet(`<div class="cx-limit"><span class="cx-qi c">${I('clock')}</span><h3>Free speaking time is over</h3><p>You used your 12 free minutes for today. They come back tomorrow. Text chat is still free.</p>
            <ul><li>${I('check')}Unlimited calls and video</li><li>${I('check')}Unlimited solo practice with AI feedback</li><li>${I('check')}Included in Pro, Premium and every bigger plan</li></ul>
            <button class="cx-cta" onclick="CLUB.upgrade()"><span>Get Pro</span></button><button class="cx-cta alt" onclick="CLUB.closeSheet()"><span>Maybe later</span></button></div>`);
    }
    function meterStart(r) {
        r.mt = Date.now(); r.warn = 0; clearInterval(C.tmT);
        C.tmT = setInterval(() => {
            if (C.vc !== r) return clearInterval(C.tmT);
            if (paid()) { r.mt = Date.now(); return; }
            const n = Date.now(); if (!r.recon) tmAdd((n - r.mt) / 1000); r.mt = n;
            const l = tmLeft(); paintMeter();
            if (l > 0 && l <= 60 && !r.warn) { r.warn = 1; warnLeft(); }
            if (l <= 0) { clearInterval(C.tmT); hangup('limit'); setTimeout(limitSheet, 300); }
        }, 1000);
    }
    function meterStop(r) { clearInterval(C.tmT); if (r && r.mt && !paid()) tmAdd((Date.now() - r.mt) / 1000); if (r) r.mt = 0; }
    /*−*/
    function paintMeter() { const m = $('cx-meter'); if (m) m.outerHTML = meterCard(); }
    /* ---------- going back ---------- */
    const SUBV = ['room', 'pair', 'thread', 'search', 'vroom', 'tr'];
    /*−*/
    /*−*/
    addEventListener('popstate', (e) => {
        if (C.popSkip) { C.popSkip = 0; return; }
        if (!isClubVisible() || (e.state && e.state.sub)) return;
        if ($('sc-sheet')) return;   // a sheet is closing: only the sheet closes
        try { if (C.v === 'room') home(); else if (C.v === 'thread') back(); else if (C.v === 'pair') leave(); else if (C.v === 'search') cancel(); } catch (x) { }
    });
    function onlineList() {
        const seen = new Set(), me = C.me ? [C.me.n, C.me.c, C.me.l].join('|') : '';
        return Object.keys(C.pres).filter(u => u !== C.uid && isOn(u) && !isBlocked(u))
            .sort((a, b) => (C.fr[b] ? 1 : 0) - (C.fr[a] ? 1 : 0) || (busy(a) ? 1 : 0) - (busy(b) ? 1 : 0) || (C.pres[b].t || 0) - (C.pres[a].t || 0))
            /* one learner signed in on several devices or old accounts shows once: same name, country and level */
            .filter(u => { if (C.fr[u]) return true; const p = C.users[u]; if (!p || !p.n) return true; const k = [p.n, p.c, p.l].join('|'); if (k === me || seen.has(k)) return false; seen.add(k); return true; });
    }
    /*−*/
    /*−*/
    /* ---------- Chats ---------- */
    /*−*/
    /*−*/
    function tChats0() {
        return `<div class="sc-chats"><div class="sc-list">${alertsTip()}
                <label class="sc-search">${I('search')}<input id="sc-q" type="search" placeholder="Search friends" autocomplete="off" oninput="CLUB.filter(this.value)" value="${esc(C.q || '')}"></label>
                <div id="sc-reqs"></div><div id="sc-convs" class="sc-convs"></div></div>
                <div class="sc-pane" id="sc-pane">${wide() ? `<div class="sc-pane-empty">${I('chat')}<h4>Your chats</h4><p>Pick a friend to send a message, a voice note or start a call.</p></div>` : ''}</div></div>`;
    }
    /*−*/
    function convList() {
        const rows = new Map();
        Object.keys(C.inbox).forEach(cid => { const u = other(cid); if (!u || isBlocked(u)) return; const b = C.inbox[cid] || {}; rows.set(u, { u, cid, t: b.t || 0, x: ibText(cid, b), f: b.f, n: b.n || 0, k: b.k }); });
        Object.keys(C.fr).forEach(u => { if (!rows.has(u) && !isBlocked(u)) rows.set(u, { u, cid: dmId(C.uid, u), t: (C.fr[u] || {}).t || 0, x: '', n: 0, fresh: 1 }); });
        let list = [...rows.values()].sort((a, b) => (b.t || 0) - (a.t || 0));
        const q = (C.q || '').trim().toLowerCase(); if (q) list = list.filter(r => (uinfo(r.u).n || '').toLowerCase().includes(q));
        return list;
    }
    /*−*/
    /*−*/
    function unreadTotal() { return Object.keys(C.inbox).reduce((s, cid) => s + (isBlocked(other(cid)) ? 0 : (C.inbox[cid].n || 0)), 0) + Object.keys(C.reqIn).filter(u => !C.fr[u] && !isBlocked(u)).length; }
    function paintBadge() {
        const n = unreadTotal(), b = $('sc-badge'); if (b) { b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }
        document.querySelectorAll('.sc-hubbadge').forEach(x => x.remove());
        if (n) { const t = document.querySelector('[onclick*="navigateTo(\'club\')"]'); if (t && !t.closest('#club-root')) { const e = document.createElement('em'); e.className = 'sc-hubbadge'; e.textContent = n > 99 ? '99+' : n; t.appendChild(e); } }
    }
    /* ---------- Calls ---------- */
    /*−*/
    function logCall(o) { const h = lsGet(LSH, []); h.unshift(Object.assign({ t: Date.now() }, o)); lsSet(LSH, h.slice(0, 120)); if (C.v === 'shell' && C.tab === 'chats' && C.cs === 'calls') render(); }
    /* ---------- Profile ---------- */
    const stats = () => lsGet(LSS, { p: 0, s: 0 });
    /*−*/
    /* ---------- create / edit profile ---------- */
    /*−*/
    function draftAv(size) { const a = C.draftA, n = ($('sc-n') || {}).value || (C.me || {}).n || ''; return `<span class="sc-av" style="--s:${size}px;--hu:${hue(C.uid || n)}" id="sc-draftav">${a ? `<img src="${a}" alt="">` : `<b>${a === '' && !n ? I('cam') : esc(initials(n))}</b>`}</span>`; }

    /* ---------- matching screen ---------- */
    /*−*/
    /* ---------- chat screens (pair, room, friend) share one layout ---------- */
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    function pick3() { const a = ICE.slice().sort(() => Math.random() - .5); return a.slice(0, 3); }

    /* ---------- messages ---------- */
    function nearBottom(b) { return b.scrollHeight - b.scrollTop - b.clientHeight < 140; }
    /* a message written again in its old place (an edit saved as remove + write) goes back between its neighbours, not to the end */
    function inOrder(node) {
        const t = +node.dataset.t, b = $('sc-msgs'); if (!t || !b || node.parentNode !== b) return;
        const nx = [...b.querySelectorAll(':scope > .sc-m')].find(n => n !== node && +n.dataset.t > t); if (!nx) return;
        b.insertBefore(node, nx);
        if (C.buf) { const i = C.buf.indexOf(node), j = C.buf.indexOf(nx); if (i > -1 && j > -1) { C.buf.splice(i, 1); C.buf.splice(C.buf.indexOf(nx), 0, node); } }
    }
    function pushNode(node, keepPos) {
        C.buf = C.buf || []; C.buf.push(node); if (C.buf.length > 240) C.buf.shift();
        const b = $('sc-msgs'); if (!b) return; const stick = nearBottom(b) || node.classList.contains('me');
        if (node.classList.contains('sc-m')) { const e0 = b.querySelector('.sc-empty-m'); if (e0) e0.remove(); C.buf = C.buf.filter(n => !n.classList.contains('sc-empty-m')); }
        b.appendChild(node); while (b.children.length > 240) b.removeChild(b.firstChild);
        if (stick && !keepPos) b.scrollTop = b.scrollHeight;
    }
    function dayNode(t) { const d = document.createElement('div'); d.className = 'sc-day'; d.innerHTML = `<span>${esc(dayLabel(t))}</span>`; return d; }
    function sysMsg(t, cls) { const d = document.createElement('div'); d.className = 'sc-sys' + (cls ? ' ' + cls : ''); d.textContent = t; C.lastAuthor = null; pushNode(d); return d; }
    function bars(w, id) { const s = String(w || ''); const a = s.length >= 12 ? s.split('').map(c => +c) : Array.from({ length: 28 }, (_, i) => 2 + Math.round(6 * Math.abs(Math.sin((hue(id) + i * 37) * .13)))); return a.map(v => `<i style="--v:${Math.max(1, Math.min(9, v))}"></i>`).join(''); }
    /*−*/
    function resetMsgs() { C.buf = []; C.lastAuthor = null; C.lastDay = 0; C.lastT = 0; }
    /*−*/

    /* ---------- voice messages ---------- */
    let player = null; const vurl = {};
    async function vSrc(id, n) {
        if (vurl[id]) return vurl[id];
        let data = typeof n.v === 'string' && n.v.startsWith('data:audio/') ? n.v : null;
        if (!data && n.cid && C.db) {
            try {
                const raw = (await C.db.ref('club/' + n.src + '/' + n.cid + '/' + id).once('value')).val();
                data = await openStr(n.peer, 'voice|' + n.cid, id, n.u, raw);
            } catch (e) { data = null; }
        }
        /* only audio we made ourselves: never a web address planted in a message */
        if (typeof data !== 'string' || !data.startsWith('data:audio/')) return null;
        try { const b = await (await fetch(data)).blob(); vurl[id] = URL.createObjectURL(b); } catch (e) { return null; }
        return vurl[id];
    }
    async function playV(id) {
        const n = (C.vnotes || {})[id]; if (!n) return;
        const el = document.querySelector(`.sc-voice[data-vid="${CSS.escape(id)}"]`);
        if (player && player._id === id) { if (player.paused) player.play().catch(() => { }); else player.pause(); return; }
        if (player) { player.pause(); const o = document.querySelector(`.sc-voice[data-vid="${CSS.escape(player._id)}"]`); if (o) { o.classList.remove('on'); o.style.removeProperty('--p'); o.querySelector('.sc-vplay').innerHTML = I('play'); } player = null; }
        const btn = el && el.querySelector('.sc-vplay'); if (el && el.classList.contains('ld')) return;
        if (el && !vurl[id]) el.classList.add('ld');
        const src = await vSrc(id, n); if (el) el.classList.remove('ld');
        if (!src) return toast('⚠ Could not load this voice message. Check your internet.');
        if (player) player.pause();
        player = new Audio(src); player._id = id; player.preload = 'auto';
        const set = (on) => { if (!el) return; el.classList.toggle('on', on); el.querySelector('.sc-vplay').innerHTML = on ? I('pause') : I('play'); };
        player.onplay = () => set(true); player.onpause = () => set(false);
        player.onended = () => { set(false); if (el) el.style.setProperty('--p', 0); const t = el && el.querySelector('time'); if (t) t.textContent = dur(n.d); player = null; };
        player.ontimeupdate = () => { if (!el) return; const d = isFinite(player.duration) ? player.duration : n.d || 1; el.style.setProperty('--p', Math.min(1, player.currentTime / d).toFixed(3)); const t = el.querySelector('time'); if (t) t.textContent = dur(player.currentTime); };
        player.onerror = () => { toast('⚠ This voice message cannot play on this device'); set(false); player = null; };
        player.play().catch(() => { toast('⚠ Tap again to play'); });
    }
    const REC = { mr: null, chunks: [], t0: 0, peaks: [], raf: 0, an: null, stream: null, mime: '' };
    function recMime() { const L = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm']; try { return L.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || ''; } catch (e) { return ''; } }
    async function rec() {
        if (REC.mr || REC.starting) return; if (!window.MediaRecorder) return toast('⚠ Voice messages are not supported in this browser');
        if (C.vc) return toast('Finish the call first');
        REC.starting = true; const comp0 = $('sc-comp');
        if (comp0) { comp0.classList.add('recording', 'rec-wait'); comp0.insertAdjacentHTML('afterbegin', `<div class="sc-recbar" id="sc-recbar"><button type="button" class="sc-icb" onclick="CLUB.recCancel()" aria-label="Delete">${I('trash')}</button><i class="sc-recdot"></i><time id="sc-rect">0:00</time><span class="sc-recw" id="sc-recw"></span><span class="sc-rechint">Starting…</span></div>`); }
        let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: { ideal: 48000 } } }).catch(() => navigator.mediaDevices.getUserMedia({ audio: true })); } catch (e) { REC.starting = false; recClean(); return toast('⚠ Allow microphone access to record a voice message'); }
        if (!REC.starting) { s.getTracks().forEach(t => t.stop()); return; }
        REC.starting = false; REC.stream = s; REC.mime = recMime(); REC.chunks = []; REC.peaks = []; REC.t0 = Date.now();
        try { REC.mr = new MediaRecorder(s, Object.assign(REC.mime ? { mimeType: REC.mime } : {}, { audioBitsPerSecond: /opus/.test(REC.mime) ? 48000 : 64000 })); } catch (e) { try { REC.mr = new MediaRecorder(s); } catch (x) { s.getTracks().forEach(t => t.stop()); return toast('⚠ Could not start recording'); } }
        REC.mr.ondataavailable = (e) => { if (e.data && e.data.size) REC.chunks.push(e.data); };
        REC.mr.start(1000);
        const comp = $('sc-comp'); if (comp) { comp.classList.remove('rec-wait'); const h = comp.querySelector('.sc-rechint'); if (h) h.textContent = 'Recording'; if (!$('sc-recbar')) comp.insertAdjacentHTML('afterbegin', `<div class="sc-recbar" id="sc-recbar"><button type="button" class="sc-icb" onclick="CLUB.recCancel()" aria-label="Delete">${I('trash')}</button><i class="sc-recdot"></i><time id="sc-rect">0:00</time><span class="sc-recw" id="sc-recw"></span><span class="sc-rechint">Recording</span></div>`); }
        const sb = $('sc-sendb'); if (sb) sb.setAttribute('aria-label', 'Send voice message');
        try { const ac = actx(); const an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(s).connect(an); REC.an = an; } catch (e) { }
        const d = new Uint8Array(256); let lastS = -1; const tEl = $('sc-rect'), wEl = $('sc-recw');
        const loop = () => {
            if (!REC.mr) return; const sec = (Date.now() - REC.t0) / 1000; const whole = Math.floor(sec); if (whole !== lastS && tEl) { lastS = whole; tEl.textContent = dur(sec); }
            if (REC.an) { REC.an.getByteTimeDomainData(d); let pk = 0; for (let i = 0; i < d.length; i += 2) { const a = Math.abs(d[i] - 128); if (a > pk) pk = a; } const v = Math.min(9, Math.round(pk / 12)); REC.peaks.push(v); if (wEl) { const b = document.createElement('i'); b.style.setProperty('--v', Math.max(1, v)); wEl.appendChild(b); if (wEl.childElementCount > 48) wEl.firstElementChild.remove(); } }
            if (sec >= 60) { recSend(); return; }
            REC.raf = setTimeout(loop, 100);
        }; loop(); vib(12);
    }
    function recStop() { return new Promise(res => { const mr = REC.mr; if (!mr) return res(null); mr.onstop = () => res(new Blob(REC.chunks, { type: mr.mimeType || REC.mime || 'audio/webm' })); try { mr.stop(); } catch (e) { res(null); } }); }
    function recClean() { clearTimeout(REC.raf); REC.starting = false; if (REC.stream) REC.stream.getTracks().forEach(t => t.stop()); REC.mr = null; REC.stream = null; REC.an = null; const b = $('sc-recbar'); if (b) b.remove(); const comp = $('sc-comp'); if (comp) comp.classList.remove('recording', 'rec-wait'); }
    async function recCancel() { if (REC.starting) { REC.starting = false; return recClean(); } await recStop(); recClean(); }
    async function recSend() {
        if (!REC.mr) return; const secs = (Date.now() - REC.t0) / 1000; const blob = await recStop(); const peaks = REC.peaks.slice(); recClean();
        if (!blob || secs < .7) return toast('Hold on a bit longer to record');
        if (blob.size > 700000) return toast('⚠ That voice message is too long');
        const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.onerror = () => r(null); fr.readAsDataURL(blob); });
        if (!url) return;
        const step = Math.max(1, Math.floor(peaks.length / 28)); const w = Array.from({ length: Math.min(28, Math.max(12, Math.ceil(peaks.length / step))) }, (_, i) => Math.max(1, Math.max(...peaks.slice(i * step, i * step + step).concat([1])))).join('');
        sendVoice(url, Math.round(secs), w);
    }

    /* ================= navigation ================= */
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/
    /*−*/

    /* ================= group rooms ================= */
    /*−*/
    function leaveRoom() { if (C.rqOff) { C.rqOff(); C.rqOff = null; } C.room = null; resetMsgs(); }
    function fill(b) { const i = $('sc-x'); if (i) { i.value = b.textContent; i.focus(); grow(i); } }
    function key(e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); const f = $('sc-comp'); if (f) f.requestSubmit ? f.requestSubmit() : send({ preventDefault() { } }); } }
    /*−*/
    /*−*/

    /* ================= random partner (1-to-1) ================= */
    async function find() {
        if (!C.db) { await enter(); if (!C.db) return; }
        if (C.pair && !C.pair.ended) return go('pair');
        if (C.pair) await endPair();
        if (C.v === 'room') leaveRoom();
        if (C.th) { closeThreadSubs(); C.th = null; }
        if (C.v === 'search') return;
        C.v = 'search'; C.searchT = Date.now(); render(); window.scrollTo(0, 0); setRoomPresence('home');
        const me = C.db.ref('club/q/' + C.uid);
        try { await me.onDisconnect().remove(); await me.set({ n: C.me.n, c: C.me.c, l: C.me.l, t: C.TS }); }
        catch (e) { console.warn('queue', e); toast('⚠ Could not start the search'); C.v = 'shell'; return render(); }
        C.qmOff = listen(me.child('m'), 'value', s => { const v = s.val(); if (v && v !== 'x' && C.v === 'search') joinPair(v); });
        setTimeout(tryMatch, 300 + Math.random() * 500);
        C.timers.m = setInterval(tryMatch, 3000 + Math.random() * 1500);
        C.tried = []; C.auto = null; C.timers.dial = setTimeout(autoDial, 2200); C.timers.dialI = setInterval(autoDial, 6500);
        C.timers.late = setTimeout(() => { if (C.v === 'search') render(); }, 61000);
    }
    /* nobody else is searching: ring a learner who is online and free right now (best match first: other country, same level) */
    async function autoDial() {
        if (C.v !== 'search' || C.vc || C.inc || C.matching || C.dialing || !C.db) return;
        C.dialing = true;
        try {
            let ids = Object.keys(C.pres || {}).filter(u => u !== C.uid && isOn(u) && !busy(u) && !isBlocked(u) && !C.tried.includes(u) && !C.skipped.includes(u));
            if (!ids.length) { if (C.tried.length && Date.now() - (C.searchT || 0) > 45000) C.tried = []; return; }
            ids = ids.sort(() => Math.random() - .5).slice(0, 14);
            await Promise.all(ids.map(u => ensureUser(u)));
            if (C.v !== 'search' || C.vc || C.inc) return;
            const ok = ids.filter(u => callAllowed(u).ok && uinfo(u).w !== 'friends');
            if (!ok.length) { ids.forEach(u => C.tried.push(u)); return; }
            ok.sort((a, b) => score(uinfo(b)) - score(uinfo(a)));
            const u = ok[0]; C.tried.push(u); C.auto = { u, t: Date.now() };
            await callU(u);
        } catch (e) { console.warn('autoDial', e); }
        finally { C.dialing = false; }
    }
    function score(o) { return (o.c !== C.me.c ? 3 : 0) + (o.l === C.me.l ? 2 : 0); }
    async function tryMatch() {
        if (C.v !== 'search' || C.matching) return; C.matching = true;
        let claimed = false;
        try {
            const all = (await C.db.ref('club/q').once('value')).val() || {};
            const t = now(), bl = blocked();
            // only the learner with the larger id starts a match, so two people never grab each other at the same moment
            const cands = Object.keys(all).filter(u => u < C.uid && all[u] && !all[u].m && t - (all[u].t || 0) < 180000 && !bl.includes(u) && !C.skipped.includes(u))
                .sort((a, b) => score(all[b]) - score(all[a]) || (all[a].t || 0) - (all[b].t || 0));
            if (!cands.length || C.v !== 'search') return;
            const mine = await C.db.ref('club/q/' + C.uid + '/m').transaction(v => v === null ? 'x' : undefined);
            if (!mine.committed) return; claimed = true;
            for (const u of cands.slice(0, 4)) {
                if (C.v !== 'search') break;
                const o = all[u], cid = C.db.ref('club/calls').push().key;
                try { await C.db.ref('club/calls/' + cid + '/meta').set({ a: u, b: C.uid, t: C.TS, an: String(o.n || 'Learner').slice(0, 24), bn: C.me.n, ac: String(o.c || 'ZZ').slice(0, 3), bc: C.me.c, al: String(o.l || '').slice(0, 6), bl: C.me.l }); } catch (e) { continue; }
                let ok = false; try { ok = (await C.db.ref('club/q/' + u + '/m').transaction(v => v === null ? cid : undefined)).committed; } catch (e) { }
                if (ok) { claimed = false; joinPair(cid); return; }
                C.db.ref('club/calls/' + cid).remove().catch(() => { });
            }
        } catch (e) { console.warn('match', e); }
        finally {
            if (claimed && C.v === 'search') { try { await C.db.ref('club/q/' + C.uid + '/m').transaction(v => v === 'x' ? null : undefined); } catch (e) { } }
            C.matching = false;
        }
    }
    function stopSearch() {
        clearInterval(C.timers.m); clearTimeout(C.timers.late); clearTimeout(C.timers.dial); clearInterval(C.timers.dialI);
        if (C.auto && C.vc && C.vc.peer && C.vc.peer.uid === C.auto.u && C.vc.st !== 'live') { C.auto = null; try { hangup('cancelled'); } catch (e) { } }
        if (C.qmOff) { C.qmOff(); C.qmOff = null; }
        if (C.db) { const me = C.db.ref('club/q/' + C.uid); try { me.onDisconnect().cancel(); } catch (e) { } me.remove().catch(() => { }); }
    }
    /*−*/
    async function joinPair(cid) {
        if (C.pair && C.pair.cid === cid) return;
        stopSearch(); hideFloat();
        const base = C.db.ref('club/calls/' + cid);
        let meta = null;
        for (let i = 0; i < 8 && !meta; i++) { try { meta = (await base.child('meta').once('value')).val(); } catch (e) { } if (!meta) await sleep(400); }
        if (!meta) { toast('Could not reach your partner. Searching again…'); C.v = 'shell'; return find(); }
        const k = meta.a === C.uid ? 'b' : 'a';
        C.pair = { cid, peer: { uid: meta[k], n: meta[k + 'n'], c: meta[k + 'c'], l: meta[k + 'l'] }, ended: false, subs: [] };
        const p = C.pair.peer; ensureUser(p.uid);
        const st = stats(); st.p = (st.p || 0) + 1; lsSet(LSS, st);
        C.v = 'pair'; resetMsgs(); C.iceQ = null; render(); window.scrollTo(0, 0);
        setRoomPresence('pair');
        base.child('end').onDisconnect().set(C.uid).catch(() => { });
        sysMsg(`You're talking with ${p.n} from ${cname(p.c)} ${flag(p.c)}. Say hi!`); ding();
        const mq = base.child('m').orderByChild('t').limitToLast(120);
        let pq = Promise.resolve(); const pr = C.pair; const s1 = listen(mq, 'child_added', s => { const raw = s.val(), key = s.key; if (!raw) return; pq = pq.then(() => openMsg(p.uid, pairChat(cid), key, raw)).then(m => { if (!m || C.pair !== pr) return; m.n = m.u === C.uid ? C.me.n : p.n; m.c = m.u === C.uid ? C.me.c : p.c; pushNode(msgNode(key, m, 'pair')); if (m.u !== C.uid) pop(); }).catch(e => console.warn('[pair]', e)); });
        const s2 = listen(base.child('end'), 'value', s => { const v = s.val(); if (v && v !== C.uid && C.pair && !C.pair.ended) partnerLeft(); });
        const s3 = listen(base.child('rtc'), 'value', s => { const v = s.val() || {}; if (C.pair) C.pair.lastRtc = v; if (v.req && v.req !== C.uid && !v.acc && !v.hang && !C.vc && (!C.inc || C.inc.cid !== cid)) showIncoming({ cid, kind: 'pair', peer: { uid: p.uid, n: p.n, c: p.c } }); if (C.inc && C.inc.cid === cid && (!v.req || v.hang || v.acc) && !C.vc) hideIncoming(); });
        C.pair.subs = [s1, s2, s3];
        if (document.hidden) notifyAway('Partner found! ' + p.n + ' from ' + cname(p.c));
    }
    function partnerLeft() {
        if (!C.pair) return; C.pair.ended = true; if (C.vc && C.vc.cid === C.pair.cid) endCallLocal('Call ended.');
        if (C.inc && C.inc.cid === C.pair.cid) hideIncoming();
        if (C.v === 'pair') { const keep = C.buf; render(); C.buf = keep; } else showFloat();
    }
    async function endPair() {
        const c = C.pair; if (!c) return; C.pair = null;
        if (C.vc && C.vc.cid === c.cid) hang();
        (c.subs || []).forEach(f => f());
        const base = C.db.ref('club/calls/' + c.cid);
        try { base.child('end').onDisconnect().cancel(); } catch (e) { }
        try { if (c.ended) { const up = {}; up['calls/' + c.cid] = null; up['callv/' + c.cid] = null; await C.db.ref('club').update(up); } else await base.child('end').set(C.uid); } catch (e) { try { if (c.ended) await base.remove(); } catch (x) { } }
        if (c.peer && c.peer.uid) C.skipped = C.skipped.concat(c.peer.uid).slice(-20);
        resetMsgs();
    }
    /*−*/
    async function next() { await endPair(); C.v = 'shell'; find(); }
    function go(s) { C.v = s; render(); }
    function ice() { C.iceQ = ICE[Math.floor(Math.random() * ICE.length)]; const e = $('sc-icq'); if (e) e.textContent = C.iceQ; }
    function ask() { const i = $('sc-x'); if (i && !i.disabled) { i.value = C.iceQ || ''; i.focus(); grow(i); } ice(); }

    /* ================= friends ================= */
    async function addFriend(u) {
        closeSheet(); if (!u || u === C.uid) return; if (!C.db) return;
        if (C.fr[u]) return dm(u);
        if (C.reqIn[u]) return acceptReq(u);
        try {
            await C.db.ref('club/req/' + u + '/' + C.uid).set({ n: C.me.n, c: C.me.c, l: C.me.l, t: C.TS });
            const o = lsGet(LSO, {}); o[u] = Date.now(); lsSet(LSO, o);
            toast('✓ Friend request sent'); vib(10);
            if (C.v === 'pair') { const s = $('sc-pfb'); if (s) s.innerHTML = `<button class="sc-chipb" disabled>${I('check')}Request sent</button>`; if (C.pair && C.pair.cid) pairPush({ x: '👋 I sent you a friend request' }).catch(() => { }); }
        } catch (e) { if (denied(e)) permWarn('friends'); else toast('⚠ Could not send the request'); }
    }
    async function acceptReq(u) {
        closeSheet(); if (!C.db) return; const up = {};
        up['fr/' + C.uid + '/' + u] = { t: C.TS }; up['fr/' + u + '/' + C.uid] = { t: C.TS }; up['req/' + C.uid + '/' + u] = null;
        const o = lsGet(LSO, {}); if (o[u]) { up['req/' + u + '/' + C.uid] = null; }
        try { await C.db.ref('club').update(up); delete o[u]; lsSet(LSO, o); ding(); toast('🤝 You are now friends'); ensureUser(u, true); if (C.v === 'pair') { const s = $('sc-pfb'); if (s) s.innerHTML = `<button class="sc-chipb ok" onclick="CLUB.dm('${jq(u)}')">${I('chat')}Friends</button>`; } }
        catch (e) { if (denied(e)) permWarn('friends'); else toast('⚠ Could not accept the request'); }
    }
    async function declineReq(u) { try { await C.db.ref('club/req/' + C.uid + '/' + u).remove(); } catch (e) { } }
    async function unfriend(u) {
        closeSheet(); if (!confirm('Remove ' + (uinfo(u).n || 'this friend') + ' from your friends?')) return;
        const up = {}; up['fr/' + C.uid + '/' + u] = null; up['fr/' + u + '/' + C.uid] = null;
        try { await C.db.ref('club').update(up); } catch (e) { try { await C.db.ref('club/fr/' + C.uid + '/' + u).remove(); } catch (x) { } }
        toast('Removed from friends'); if (C.th && C.th.u === u) back();
    }
    /*−*/

    /* ================= end-to-end encryption =================
       Message text, voice notes, photos, files, chat previews and call set-up are sealed on this device with a key only
       the two people in the chat can make (see js/club-e2ee.js). The database keeps ciphertext, so nobody else can read
       a chat: not other learners, not the site owner, not the database host. */
    const E = { peers: {}, warned: {}, p: null, ok: false };
    function eBoot() {
        if (E.p) return E.p;
        E.p = (async () => {
            if (!window.LRE2E || !LRE2E.ok) throw new Error('This browser cannot encrypt messages');
            const me = await LRE2E.identity(C.uid);
            const ref = C.db.ref('club/keys/' + C.uid);
            const pub = (await ref.once('value')).val();
            if (pub && LRE2E.validJwk(pub) && (pub.x !== me.jwk.x || pub.y !== me.jwk.y)) {
                /* this account already has a key from before (another phone, or app data cleared): offer the backup first */
                let bak = null; try { bak = (await C.db.ref('club/bak/' + C.uid).once('value')).val(); } catch (e) { }
                if (bak && bak.c) { E.needRestore = bak; restoreAsk(bak); return me; }
                /* no backup: replacing the key would make this account's chats on the other device unreadable, so ask first */
                if (!E.forceKey && !(await keyReplaceAsk())) { E.needRestore = { none: 1 }; return me; }
            }
            if (!pub || pub.x !== me.jwk.x || pub.y !== me.jwk.y) await ref.set(LRE2E.publicRecord());
            E.ok = true; setTimeout(purgeOld, 8000); setTimeout(sweepExpired, 11000);
            return me;
        })();
        E.p.catch(e => { console.warn('[e2ee]', e); E.p = null; });
        return E.p;
    }
    async function peerKey(u) {
        const c = E.peers[u]; if (c && Date.now() - c.at < 600000) return c;
        const r = (await Promise.race([C.db.ref('club/keys/' + u).once('value'), sleep(12000).then(() => { throw new Error('timeout'); })])).val();
        if (!r || !LRE2E.validJwk(r)) { const e = new Error('nokey'); e.u = u; throw e; }
        const st = await LRE2E.checkPeer(u, r);
        E.peers[u] = { jwk: { x: r.x, y: r.y }, st: st.state, at: Date.now() };
        if (st.state === 'changed' && !E.warned[u]) { E.warned[u] = 1; keyChanged(u); }
        return E.peers[u];
    }
    async function chatKey(u, chat, send) {
        await eBoot(); if (E.needRestore) throw new Error('restore'); const p = await peerKey(u);
        /* nothing new is sealed to a changed key until the user has looked at it (Encryption sheet → Accept) */
        if (send && p.st === 'changed' && u !== C.uid) { keyChanged(u, true); throw new Error('changed'); }
        return LRE2E.pairKey(u, p.jwk, chat);
    }
    function keyReplaceAsk() {
        return new Promise(ok => {
            E.kra = ok;
            sheet(`<p class="sc-sh-t">${I('shield')} This account is used on another device</p>
                <p class="kc-e2-l">Your encrypted chats were set up on another phone or browser, and there is no backup. If you continue here, that device won’t be able to read new messages.</p>
                <button class="sc-btn" onclick="CLUB.keyReplace(true)">${I('check')} Use this device</button>
                <button class="sc-btn ghost" onclick="CLUB.keyReplace(false)">Not now</button>`);
        });
    }
    function keyReplace(yes) { const f = E.kra; E.kra = null; closeSheet(); if (f) f(!!yes); if (!yes) toast('🔒 Chats stay locked on this device. Open Me → Chat backup to change this.'); else if (E.needRestore && E.needRestore.none) { E.forceKey = true; E.needRestore = null; E.p = null; E.peers = {}; clearIbx(); eBoot().catch(() => { }); } }
    /* a message for the database: who and when stay readable (needed for order and ticks), everything else is sealed */
    async function sealMsg(peer, chat, id, body) {
        const k = await chatKey(peer, chat, true);
        const box = await LRE2E.seal(k, body, { chat, from: C.uid, id });
        return Object.assign({ u: C.uid, t: C.TS }, box);
    }
    async function openMsg(peer, chat, id, m) {
        if (!m || m.e !== 1) return null;
        try {
            const k = await chatKey(peer, chat);
            const o = await LRE2E.open(k, m, { chat, from: m.u, id });
            const out = (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
            delete out.u; delete out.t;
            return Object.assign(out, { u: m.u, t: m.t, sealed: 1 }, typeof m.ex === 'number' ? { ex: m.ex } : {});
        } catch (e) { return { u: m.u, t: m.t, lock: 1, x: '🔒 ' + (e && e.message === 'restore' ? 'Restore your backup to read this message' : 'This message can’t be opened on this device') }; }
    }
    async function sealStr(peer, chat, id, s) { const k = await chatKey(peer, chat, true); return 'E1:' + JSON.stringify(await LRE2E.seal(k, { s }, { chat, from: C.uid, id })); }
    async function openStr(peer, chat, id, from, v) {
        if (typeof v !== 'string' || v.slice(0, 3) !== 'E1:') throw new Error('not-sealed');
        const k = await chatKey(peer, chat); const o = await LRE2E.open(k, JSON.parse(v.slice(3)), { chat, from, id });
        if (!o || typeof o.s !== 'string') throw new Error('bad'); return o.s;
    }
    const dmChat = (cid) => 'dm|' + cid, pairChat = (cid) => 'pair|' + cid;
    /* tell the person if a friend's key changed (new phone, or someone trying to sit in the middle) */
    function keyChanged(u, sending) {
        const n = (uinfo(u) || {}).n || 'Your friend';
        if (sending) return toast('🔐 ' + n + '’s security code changed. Check it and tap Accept in the Encryption sheet before sending.');
        toast('🔐 ' + n + '’s security code changed. Check it in their chat before sharing anything private.');
        if (C.th && C.th.u === u) sysMsg('🔐 ' + n + '’s security code changed. This happens when they reinstall the app or use a new phone. Compare codes to be sure.');
    }
    /* the 60-digit code two friends can compare to be sure nobody is in the middle */
    async function safety(u) {
        try {
            await eBoot(); const p = await peerKey(u), me = LRE2E.publicRecord(); const code = await LRE2E.safetyCode(me, p.jwk);
            const n = esc((uinfo(u) || {}).n || 'your friend');
            sheet(`<p class="sc-sh-t">${I('shield')} Encryption</p>
                <p class="kc-e2-l">Messages, voice notes, photos and calls with ${n} are end-to-end encrypted. Only you two can read them — not LunaRise, not anyone else.</p>
                ${natHtml('e2e')}<pre class="kc-e2-code" aria-label="Security code">${esc(code)}</pre>
                <p class="kc-e2-l">Compare this code with ${n} (in person or on a call). If it matches, nobody is in the middle.</p>
                <button class="sc-btn" onclick="CLUB.verify('${jq(u)}')">${I('check')} The codes match</button>
                ${p.st === 'verified' ? '<p class="kc-e2-ok">✓ Verified</p>' : ''}`);
        } catch (e) { toast(e && e.message === 'nokey' ? '⏳ Your friend needs to open the new Speaking Club once' : '⚠ Could not load the security code'); }
    }
    async function verify(u) { await LRE2E.markVerified(u); if (E.peers[u]) E.peers[u].st = 'verified'; delete E.warned[u]; closeSheet(); toast('✓ Verified'); }
    /* ---------- backup of the key with a password, so a new phone can read old chats ---------- */
    function backupAsk() {
        if (E.needRestore) { if (E.needRestore.none) return keyReplaceAsk(); if (E.needRestore.c) return restoreAsk(E.needRestore); }
        sheet(`<p class="sc-sh-t">${I('shield')} Chat backup</p>
            <p class="kc-e2-l">Your chats are encrypted with a key that lives only on this phone. Set a password to keep an encrypted copy of the key, so you can read your chats on a new phone.</p>
            <p class="kc-e2-l"><b>If you forget the password, nobody can recover your chats — not even LunaRise.</b></p>${natHtml('bak')}
            <input class="sc-in" id="kc-bp1" type="password" autocomplete="new-password" placeholder="Password (at least 12 characters)" maxlength="128">
            <input class="sc-in" id="kc-bp2" type="password" autocomplete="new-password" placeholder="Repeat the password" maxlength="128">
            <button class="sc-btn" id="kc-bpgo" onclick="CLUB.backupSave()">${I('check')} Save backup</button>`);
    }
    async function backupSave() {
        const a = ($('kc-bp1') || {}).value || '', b = ($('kc-bp2') || {}).value || '';
        if (E.needRestore) return toast('Restore or replace the old key first');
        if (a.length < 12 || new Set(a).size < 6) return toast('Use at least 12 characters, not all the same (a short sentence works well)');
        if (a !== b) return toast('The passwords are not the same');
        const go = $('kc-bpgo'); if (go) { go.disabled = true; go.textContent = 'Encrypting…'; }
        try { await eBoot(); const blob = await LRE2E.backup(a); await C.db.ref('club/bak/' + C.uid).set(blob); lsSet('lr_club_bak', Date.now()); closeSheet(); toast('✓ Backup saved'); }
        catch (e) { console.warn('[bak]', e); toast('⚠ Backup not saved. Check your connection.'); if (go) { go.disabled = false; go.textContent = 'Save backup'; } }
    }
    function restoreAsk(bak) {
        sheet(`<p class="sc-sh-t">${I('shield')} Restore your chats</p>
            <p class="kc-e2-l">This account has an encrypted chat backup. Enter your backup password to read your chats on this device.</p>
            <input class="sc-in" id="kc-rp" type="password" autocomplete="current-password" placeholder="Backup password" maxlength="128">
            <button class="sc-btn" id="kc-rpgo" onclick="CLUB.restoreGo()">${I('check')} Restore</button>
            <button class="sc-btn ghost" onclick="CLUB.restoreSkip()">Start without old chats</button>`);
    }
    async function restoreGo() {
        const pw = ($('kc-rp') || {}).value || ''; const bak = E.needRestore; if (!bak || !pw) return;
        const go = $('kc-rpgo'); if (go) { go.disabled = true; go.textContent = 'Checking…'; }
        try { await LRE2E.restore(C.uid, pw, bak); E.needRestore = null; E.p = null; E.peers = {}; clearIbx(); await eBoot(); closeSheet(); toast('✓ Chats restored'); if (C.th) { const u = C.th.u; closeThreadSubs(); C.th = null; dm(u); } }
        catch (e) { toast(e && e.message === 'wrong-pass' ? '⚠ Wrong password' : '⚠ Could not restore. Try again.'); if (go) { go.disabled = false; go.textContent = 'Restore'; } }
    }
    async function restoreSkip() {
        if (!confirm('Start with a new key? Old chats on this account stay unreadable on this device.')) return;
        try { E.needRestore = null; await C.db.ref('club/keys/' + C.uid).set(LRE2E.publicRecord()); await C.db.ref('club/bak/' + C.uid).remove(); E.ok = true; clearIbx(); setTimeout(purgeOld, 4000); closeSheet(); toast('New key ready. Set a backup password in Me → Chat backup.'); }
        catch (e) { toast('⚠ Could not save. Check your connection.'); }
    }
    /* the old club kept chats in plain text: once this account is on encryption, its old plain messages are deleted */
    async function purgeOld() {
        if (lsGet('lr_club_purged', 0) >= 2) return;
        try {
            const fr = Object.keys(C.fr || {}); if (!fr.length && !C.frReady) return;
            let bad = 0;
            /* one friend at a time: a friend who blocked us must not stop the clean-up for everyone else */
            for (const u of fr) {
                try {
                    const cid = dmId(C.uid, u), s = await C.db.ref('club/dm/' + cid + '/m').once('value'), v = s.val() || {}, up = {};
                    Object.keys(v).forEach(id => { const m = v[id]; if (m && m.e !== 1) { up['dm/' + cid + '/m/' + id] = null; up['dmv/' + cid + '/' + id] = null; } });
                    const ib = (C.inbox || {})[cid]; if (ib && typeof ib.x === 'string' && ib.x.slice(0, 3) !== 'E1:') { up['inbox/' + C.uid + '/' + cid + '/x'] = null; }
                    if (Object.keys(up).length) await C.db.ref('club').update(up);
                } catch (e) { if (!denied(e)) bad++; }
            }
            if (!bad) lsSet('lr_club_purged', 2);
        } catch (e) { console.warn('[e2ee purge]', e); }
    }
    /* ---------- photos, videos and files: encrypted in 256 KB pieces ---------- */
    const CHUNK = 262144;
    async function encUpload(th, mid, blob, prog, cancelled) {
        const k = await chatKey(th.u, 'file|' + th.cid), n = Math.ceil(blob.size / CHUNK);
        for (let i = 0; i < n; i++) {
            if (cancelled()) { C.db.ref('club/dmf/' + th.cid + '/' + mid).remove().catch(() => { }); throw new Error('cancelled'); }
            const bytes = new Uint8Array(await blob.slice(i * CHUNK, Math.min(blob.size, (i + 1) * CHUNK)).arrayBuffer());
            const box = await LRE2E.sealBytes(k, bytes, { chat: 'file|' + th.cid, from: C.uid, id: mid + ':' + i });
            for (let t = 0; ; t++) { try { await C.db.ref('club/dmf/' + th.cid + '/' + mid + '/' + i).set(box); break; } catch (e) { if (t > 0 && denied(e)) break; if (t >= 3 || denied(e)) throw e; await sleep(1200 * (t + 1)); } }
            prog((i + 1) / n);
        }
        return n;
    }
    const mediaLoading = {};
    /* decrypted photos and files live in memory only while their chat is open */
    function mediaFree(cid) {
        Object.keys(MEDIA.msgs).forEach(mid => {
            const m = MEDIA.msgs[mid]; if (!m || m._cid !== cid || MEDIA.up[mid]) return;
            const id = m.f && m.f.id, url = id && MEDIA.local[id];
            if (url && m.u !== C.uid) { try { URL.revokeObjectURL(url); } catch (e) { } delete MEDIA.local[id]; }
            delete MEDIA.msgs[mid]; delete mediaLoading[mid];
        });
    }
    function mediaBlobUrl(mid) {
        const m = MEDIA.msgs[mid]; if (!m || !m.f) return Promise.reject(new Error('gone'));
        const f = m.f; if (MEDIA.local[f.id]) return Promise.resolve(MEDIA.local[f.id]);
        if (mediaLoading[mid]) return mediaLoading[mid];
        const cid = m._cid, peer = other(cid);
        mediaLoading[mid] = (async () => {
            const lim = MEDIA_MAX[f.k] || 26214400, n = Math.max(1, +f.ch || 1);
            if (n > Math.ceil(lim / CHUNK) + 1 || (+f.s || 0) > lim + 1024) throw new Error('too-big');
            const k = await chatKey(peer, 'file|' + cid), parts = [];
            for (let i = 0; i < n; i++) {
                const box = (await C.db.ref('club/dmf/' + cid + '/' + mid + '/' + i).once('value')).val();
                parts.push(await LRE2E.openBytes(k, box, { chat: 'file|' + cid, from: m.u, id: mid + ':' + i }));
            }
            const mt = f.k === 'img' ? (/^image\/(jpeg|png|gif|webp|avif)$/.test(f.mt || '') ? f.mt : 'image/jpeg') : f.k === 'vid' ? (/^video\/(mp4|webm|quicktime)$/.test(f.mt || '') ? f.mt : 'video/mp4') : 'application/octet-stream';
            const url = URL.createObjectURL(new Blob(parts, { type: mt })); MEDIA.local[f.id] = url; return url;
        })();
        mediaLoading[mid].catch(() => { delete mediaLoading[mid]; });
        return mediaLoading[mid];
    }
    /* photos in view are decrypted as they appear; videos and files when tapped */
    function mediaFill(root) {
        (root || document).querySelectorAll('[data-emid]:not([data-eon])').forEach(el => {
            el.dataset.eon = '1'; const mid = el.dataset.emid;
            mediaBlobUrl(mid).then(url => { const im = document.createElement('img'); im.alt = ''; im.src = url; el.querySelectorAll('img').forEach(x => x.remove()); el.appendChild(im); el.classList.remove('loading'); })
                .catch(() => { el.classList.add('fail'); });
        });
    }
    async function dlMedia(mid) {
        const m = MEDIA.msgs[mid]; if (!m || !m.f) return; toast('🔓 Decrypting…');
        try { const url = await mediaBlobUrl(mid); const a = document.createElement('a'); a.href = url; a.download = String(m.f.n || 'file').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120); document.body.appendChild(a); a.click(); a.remove(); }
        catch (e) { toast('⚠ Could not open this file'); }
    }

    /* ================= chat extras: reactions, edit, pin, search, disappearing messages =================
       Everything here is sealed like the messages themselves: the database only sees who and when. */
    const RX = ['❤️', '😂', '👍', '😮', '😢', '🙏'];
    const TTLS = [[0, 'Off'], [3600, '1 hour'], [86400, '1 day'], [604800, '7 days']];
    /* the few sentences a learner must understand, in their own language (English stays the main language) */
    const NAT = {
        e2e: { uz: 'Bu xabar va qo‘ng‘iroqlarni faqat siz ikkovingiz o‘qiy olasiz.', ru: 'Эти сообщения и звонки можете прочитать только вы двое.', tr: 'Bu mesajları ve aramaları yalnızca siz ikiniz okuyabilirsiniz.', kk: 'Бұл хабарлар мен қоңырауларды тек сіз екеуіңіз ғана оқи аласыздар.', ky: 'Бул билдирүүлөрдү жана чалууларды экөөңөр гана окуй аласыңар.', tg: 'Ин паёмҳо ва зангҳоро танҳо шумо ду нафар хонда метавонед.', ar: 'لا يمكن لأحد غيركما قراءة هذه الرسائل والمكالمات.', 'zh-CN': '只有你们两人能看到这些消息和通话。', ja: 'これらのメッセージと通話を読めるのはあなたたち二人だけです。', ko: '이 메시지와 통화는 두 사람만 볼 수 있습니다.', hi: 'इन संदेशों और कॉल को केवल आप दोनों ही पढ़ सकते हैं।', es: 'Solo ustedes dos pueden leer estos mensajes y llamadas.', fr: 'Vous seuls pouvez lire ces messages et appels.', de: 'Nur ihr beide könnt diese Nachrichten und Anrufe lesen.' },
        bak: { uz: 'Zaxira parolini unutsangiz, chatlaringizni hech kim tiklay olmaydi.', ru: 'Если вы забудете пароль резервной копии, никто не сможет восстановить ваши чаты.', tr: 'Yedek şifresini unutursanız, sohbetlerinizi kimse geri getiremez.', kk: 'Сақтық көшірме құпиясөзін ұмытсаңыз, чаттарыңызды ешкім қалпына келтіре алмайды.', ky: 'Камдык көчүрмөнүн сырсөзүн унутсаңыз, чаттарыңызды эч ким калыбына келтире албайт.', tg: 'Агар пароли нусхаи эҳтиётиро фаромӯш кунед, ҳеҷ кас чатҳои шуморо барқарор карда наметавонад.', ar: 'إذا نسيت كلمة مرور النسخة الاحتياطية، فلن يتمكن أحد من استعادة محادثاتك.', 'zh-CN': '如果忘记备份密码，任何人都无法恢复你的聊天记录。', ja: 'バックアップのパスワードを忘れると、誰もチャットを復元できません。', ko: '백업 비밀번호를 잊으면 아무도 채팅을 복구할 수 없습니다.', hi: 'अगर आप बैकअप पासवर्ड भूल जाते हैं, तो कोई भी आपकी चैट वापस नहीं ला सकता।', es: 'Si olvidas la contraseña de la copia de seguridad, nadie podrá recuperar tus chats.', fr: 'Si vous oubliez le mot de passe de sauvegarde, personne ne pourra récupérer vos discussions.', de: 'Wenn du das Backup-Passwort vergisst, kann niemand deine Chats wiederherstellen.' },
        room: { uz: 'Bu xonani faqat taklif qilinganlar ko‘ra oladi va unga kira oladi.', ru: 'Эту комнату видят и могут в неё войти только приглашённые.', tr: 'Bu odayı yalnızca davet edilenler görebilir ve katılabilir.', kk: 'Бұл бөлмені тек шақырылғандар ғана көріп, кіре алады.', ky: 'Бул бөлмөнү чакырылгандар гана көрүп, кире алат.', tg: 'Ин утоқро танҳо даъватшудагон дида ва ба он ворид шуда метавонанд.', ar: 'لا يمكن رؤية هذه الغرفة أو الانضمام إليها إلا للمدعوين.', 'zh-CN': '只有受邀的人才能看到并加入这个房间。', ja: 'このルームは招待された人だけが見たり参加したりできます。', ko: '초대받은 사람만 이 방을 보고 참여할 수 있습니다.', hi: 'इस रूम को केवल आमंत्रित लोग ही देख और जॉइन कर सकते हैं।', es: 'Solo las personas invitadas pueden ver y unirse a esta sala.', fr: 'Seules les personnes invitées peuvent voir ce salon et le rejoindre.', de: 'Nur eingeladene Personen können diesen Raum sehen und betreten.' },
        ttl: { uz: 'Bu chatdagi yangi xabarlar tanlangan vaqtdan keyin o‘chib ketadi.', ru: 'Новые сообщения в этом чате исчезнут через выбранное время.', tr: 'Bu sohbetteki yeni mesajlar seçilen süreden sonra kaybolur.', kk: 'Бұл чаттағы жаңа хабарлар таңдалған уақыттан кейін жоғалады.', ky: 'Бул чаттагы жаңы билдирүүлөр тандалган убакыттан кийин жоголот.', tg: 'Паёмҳои нав дар ин чат пас аз вақти интихобшуда нест мешаванд.', ar: 'ستختفي الرسائل الجديدة في هذه المحادثة بعد المدة المختارة.', 'zh-CN': '此聊天中的新消息会在所选时间后消失。', ja: 'このチャットの新しいメッセージは、選んだ時間が過ぎると消えます。', ko: '이 채팅의 새 메시지는 선택한 시간이 지나면 사라집니다.', hi: 'इस चैट के नए संदेश चुने गए समय के बाद गायब हो जाएंगे।', es: 'Los mensajes nuevos de este chat desaparecerán después del tiempo elegido.', fr: 'Les nouveaux messages de cette discussion disparaîtront après la durée choisie.', de: 'Neue Nachrichten in diesem Chat verschwinden nach der gewählten Zeit.' }
    };
    /* one line in the learner's language, plus a compact table of all 14 for anyone who wants it */
    function natHtml(k) {
        const d = NAT[k]; if (!d) return ''; const me = myLang(), r = langRow(me);
        const own = d[me] && r ? `<p class="kc-nat" lang="${esc(me)}" dir="auto"><span>${r[3]}</span>${esc(d[me])}</p>` : '';
        return own + `<details class="kc-ntab"><summary>${I('lang')} ${LE('In 14 languages')}</summary><table><tbody>${CL_LANGS.filter(x => d[x[0]]).map(x => `<tr><th scope="row" title="${esc(x[1])}">${x[3]} ${esc(x[2])}</th><td lang="${esc(x[0])}" dir="auto">${esc(d[x[0]])}</td></tr>`).join('')}</tbody></table></details>`;
    }
    const thBase = (th) => C.db.ref('club/dm/' + th.cid);

    function thMenu() {
        const th = C.th; if (!th) return; const u = th.u, q = jq(u);
        sheet(`<p class="sc-sh-t">${esc(uinfo(u).n || L('Learner'))}</p>
            <button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.srch()">${I('search')}${LE('Search this chat')}</button>
            <button class="kc-sh-b" onclick="CLUB.ttlSheet()">${I('clock')}${LE('Disappearing messages')}${th.ttl ? ` · ${LE(TTLS.find(x => x[0] === th.ttl)[1])}` : ''}</button>
            ${th.pin ? `<button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.pinGo()">${I('pin')}${LE('Go to pinned message')}<small class="kc-shx">${esc(th.pin.x || '')}</small></button><button class="kc-sh-b" onclick="CLUB.pin(null)">${I('x')}${LE('Unpin')}</button>` : ''}
            <button class="kc-sh-b" onclick="CLUB.safety('${q}')">${I('shield')}${LE('Encryption and security code')}</button>
            <button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.who('${q}')">${I('user')}${LE('View profile')}</button>
            <button class="kc-sh-b ghost" onclick="CLUB.closeSheet()">${LE('Cancel')}</button>`, 'kc-sheet');
    }
    /* ---------- reactions ---------- */
    function rxOn(th) {
        th.rx = {}; th.rxRaw = {};
        return listen(thBase(th).child('rx'), 'value', s => {
            const v = s.val() || {}, jobs = [], seq = th.rxSeq = (th.rxSeq || 0) + 1;
            Object.keys(v).forEach(mid => Object.keys(v[mid] || {}).forEach(u => {
                const raw = v[mid][u], key = mid + '|' + u; if (th.rxRaw[key] && th.rxRaw[key].raw === raw) return;
                jobs.push(openStr(other(th.cid), 'rx|' + th.cid, mid, u, raw).then(e => { th.rxRaw[key] = { raw, e: RX.includes(e) ? e : null }; }, () => { th.rxRaw[key] = { raw, e: null }; }));
            }));
            Promise.all(jobs).then(() => {
                if (C.th !== th || seq !== th.rxSeq) return; const out = {};
                Object.keys(v).forEach(mid => Object.keys(v[mid] || {}).forEach(u => { const r = th.rxRaw[mid + '|' + u]; if (r && r.e && !isBlocked(u)) (out[mid] = out[mid] || {})[u] = r.e; }));
                const touched = new Set(Object.keys(out).concat(Object.keys(th.rx))); th.rx = out; touched.forEach(rxPaint);
            });
        });
    }
    function rxHtml(mid) {
        const th = C.th, r = (th && th.rx && th.rx[mid]) || {}; const cnt = {};
        Object.keys(r).forEach(u => { cnt[r[u]] = (cnt[r[u]] || 0) + 1; });
        return Object.keys(cnt).map(e => `<button type="button" class="kc-rxc${r[C.uid] === e ? ' me' : ''}" onclick="event.stopPropagation();CLUB.mReact('${jq(mid)}','${e}')" aria-label="${esc(e)} ${cnt[e]}">${e}${cnt[e] > 1 ? `<b>${cnt[e]}</b>` : ''}</button>`).join('');
    }
    function rxPaint(mid) {
        const n = document.querySelector('#sc-msgs .sc-m[data-id="' + CSS.escape(mid) + '"]'); if (!n) return;
        let box = n.querySelector('.kc-rxs'); const h = rxHtml(mid);
        if (!h) { if (box) box.remove(); return; }
        if (!box) { box = document.createElement('div'); box.className = 'kc-rxs'; n.appendChild(box); }
        box.innerHTML = h;
    }
    async function mReact(mid, e) {
        const th = C.th; closeSheet(); if (!th || !C.db || !RX.includes(e)) return;
        const mine = th.rx && th.rx[mid] && th.rx[mid][C.uid], ref = thBase(th).child('rx/' + mid + '/' + C.uid); vib(6);
        try { if (mine === e) await ref.remove(); else await ref.set(await sealStr(th.u, 'rx|' + th.cid, mid, e)); }
        catch (er) { toast(er && er.message === 'changed' ? L('Check your friend’s new security code first') : L('Reaction not sent. Check your internet.')); }
    }

    /* ---------- stickers: big, friendly, in English ---------- */
    const STK = [['hello', '👋', 'Hello!', 260], ['thanks', '🙏', 'Thank you!', 30], ['wow', '🤩', 'Wow!', 45], ['lol', '😂', 'LOL', 50], ['love', '❤️', 'Love it!', 350],
        ['great', '👏', 'Great job!', 140], ['ok', '👌', 'Okay!', 200], ['gm', '☀️', 'Good morning!', 40], ['gn', '🌙', 'Good night!', 250], ['sorry', '🥺', 'Sorry!', 300],
        ['think', '🤔', 'Hmm…', 35], ['yes', '✅', 'Yes!', 150], ['no', '🙅', 'No way!', 0], ['party', '🎉', 'Congrats!', 320], ['cool', '😎', 'Cool!', 210],
        ['sad', '😢', 'So sad', 220], ['fire', '🔥', 'On fire!', 15], ['study', '📚', 'Let’s study!', 270], ['call', '📞', 'Call me?', 160], ['later', '⏰', 'Talk later', 190],
        ['brb', '🏃', 'Be right back', 120], ['luck', '🍀', 'Good luck!', 130], ['miss', '🫶', 'Miss you!', 330], ['sleep', '😴', 'So sleepy', 240], ['coffee', '☕', 'Coffee time', 25],
        ['ielts', '🎯', 'IELTS time!', 280], ['nice', '💯', 'Nice one!', 355], ['omg', '😱', 'OMG!', 55], ['hug', '🤗', 'Hugs!', 20], ['bye', '✌️', 'See you!', 175]];
    const STKM = {}; STK.forEach(k => { STKM[k[0]] = k; });
    const STK_IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H8a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h5l8-8V8.5A5.5 5.5 0 0 0 15.5 3Z"/><path d="M13 21v-3a5 5 0 0 1 5-5h3"/><path d="M8.5 13.5a4 4 0 0 0 5 .8"/><circle cx="9" cy="9.5" r=".6" fill="currentColor"/><circle cx="14.5" cy="9.5" r=".6" fill="currentColor"/></svg>';
    function stickers() {
        if (!C.th) return toast(L('Open a chat to send a sticker'));
        sheet(`<p class="sc-sh-t">${STK_IC} ${LE('Stickers')}</p><div class="kc-stkg">${STK.map(k => `<button type="button" class="kc-stk sm" style="--h:${k[3]}" onclick="CLUB.stkSend('${k[0]}')" aria-label="${esc(k[2])}"><span class="kc-stk-e">${k[1]}</span><b>${esc(k[2])}</b></button>`).join('')}</div>`, 'kc-sheet kc-stksheet');
    }
    function stkSend(id) { const k = STKM[id]; if (!k || !C.th) return; closeSheet(); vib(8); sendDm({ sk: id }, k[1] + ' ' + k[2]); }

    /* ---------- edit your own message ---------- */
    const EDIT_MS = 48 * 3600e3;
    function canEdit(r) { return r && r.me && r.ctx === 'dm' && !r.m.v && !r.m.sk && !(r.m.f && r.m.f.k) && (r.dec.k === 't' || r.dec.k === 'r') && now() - (r.m.t || 0) < EDIT_MS; }
    function mEdit(id) {
        const r = C.msgs[id]; if (!canEdit(r)) return; replyClear();
        C.edit = { id, dec: r.dec, m: r.m };
        const bar = $('kc-replybar'), i = $('sc-x');
        if (bar) { bar.hidden = false; bar.classList.add('edit'); bar.innerHTML = `${I('edit')}<span><b>${LE('Edit message')}</b><small>${esc(plainOf(r.dec).slice(0, 90))}</small></span><button type="button" class="kc-ib sm" onclick="CLUB.editClear()" aria-label="${LE('Cancel')}">${I('x')}</button>`; }
        if (i) { i.value = plainOf(r.dec); grow(i); i.focus(); }
    }
    function editClear(keep) { C.edit = null; const bar = $('kc-replybar'); if (bar) { bar.classList.remove('edit'); bar.hidden = true; bar.innerHTML = ''; } if (!keep) { const i = $('sc-x'); if (i) { i.value = ''; grow(i); } } }
    async function editSend(x) {
        const ed = C.edit, th = C.th; editClear(true); if (!ed || !th) return;
        const cur = C.msgs[ed.id]; if (cur && cur.dec.k === 'd') return toast(L('This message was unsent'));
        if (now() - (ed.m.t || 0) >= EDIT_MS) return toast(L('This message can’t be edited any more'));
        const body = ed.dec.k === 'r' ? encReply(ed.dec.qu, ed.dec.qx, x) : x;
        if (body === ed.m.x) return;
        /* a message still waiting on this device (the friend has not opened LunaRise yet): change the waiting copy, it goes out edited */
        { const a = outq(), o = a.find(q => q.id === ed.id && q.cid === th.cid);
          if (o) {
              o.body = Object.assign({}, o.body, { x: body.slice(0, 700), ed: 1 }); o.pv = String(x).slice(0, 80); outqSet(a);
              const n = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(ed.id) + '"]');
              if (n) { const m = Object.assign({}, o.body, { u: C.uid, t: o.t, _cid: o.cid }); delete m.vd; const nn = msgNode(ed.id, m, 'dm'); nn.classList.add('pend', 'wait'); nn.title = n.title; n.replaceWith(nn); if (C.buf) { const i = C.buf.indexOf(n); if (i > -1) C.buf[i] = nn; } }
              return;
          } }
        try {
            const msg = await sealMsg(th.u, dmChat(th.cid), ed.id, { x: body.slice(0, 700), ed: 1 });
            msg.t = ed.m.t; if (ed.m.ex) msg.ex = ed.m.ex;
            const ref = thBase(th).child('m/' + ed.id);
            try { await ref.set(msg); }
            catch (e1) {
                /* the database may refuse to change a saved message in place: then the message is taken away and written again
                   under the same name and time, so it stays where it was in the chat */
                if (!/permission/i.test(String((e1 && (e1.code || e1.message)) || ''))) throw e1;
                await ref.remove();
                try { await ref.set(msg); } catch (e2) { try { await ref.set(Object.assign({}, msg, await sealMsg(th.u, dmChat(th.cid), ed.id, { x: ed.m.x }), { t: ed.m.t })); } catch (e3) { } throw e2; }
            }
        } catch (e) { const i = $('sc-x'); if (i && !i.value) { i.value = x; grow(i); } toast(L('Could not edit. Check your internet.')); }
    }

    /* ---------- pin one message at the top of the chat ---------- */
    function pinOn(th) {
        return listen(thBase(th).child('pin'), 'value', async s => {
            const v = s.val(), seq = th.pinSeq = (th.pinSeq || 0) + 1; let pn = null;
            if (v && typeof v.s === 'string') { try { const o = JSON.parse(await openStr(th.u, 'pin|' + th.cid, 'pin', v.u, v.s)); if (o && typeof o.id === 'string') pn = { id: o.id, x: String(o.x || '').slice(0, 120), u: v.u }; } catch (e) { } }
            if (seq !== th.pinSeq) return; th.pin = pn;
            if (C.th === th) pinPaint();
        });
    }
    const pinBarOn = () => !!lsGet('lr_club_pinbar', 0);
    function setPinBar(on) { lsSet('lr_club_pinbar', on ? 1 : 0); try { pinPaint(); } catch (e) { } toast(on ? '📌 ' + L('Pinned messages show at the top of chats') : L('Pinned bar hidden. Pinned messages stay marked in the chat.')); }
    function pinPaint() {
        const b = $('kc-pinbar'), th = C.th; if (!b || !th) return;
        const pid = th.pin ? th.pin.id : '';
        document.querySelectorAll('#sc-msgs .sc-m.pinned').forEach(n => { if (n.dataset.id !== pid) n.classList.remove('pinned'); });
        if (pid) { const n = document.querySelector('#sc-msgs .sc-m[data-id="' + CSS.escape(pid) + '"]'); if (n) n.classList.add('pinned'); }
        const key = (pinBarOn() ? '1|' : '0|') + (th.pin ? th.pin.id + '|' + th.pin.x : ''); if (b.dataset.k === key) return; b.dataset.k = key;
        if (!pinBarOn()) { b.hidden = true; b.innerHTML = ''; return; }
        if (!th.pin) { b.hidden = true; b.innerHTML = ''; return; }
        b.hidden = false;
        b.innerHTML = `<button type="button" class="kc-pin-go" onclick="CLUB.pinGo()">${I('pin')}<span><b>${LE('Pinned message')}</b><small>${esc(th.pin.x || '📎')}</small></span></button><button type="button" class="kc-ib sm" onclick="CLUB.pin(null)" aria-label="${LE('Unpin')}">${I('x')}</button>`;
    }
    async function pin(id) {
        const th = C.th; closeSheet(); if (!th || !C.db) return; const ref = thBase(th).child('pin');
        try {
            if (!id) { await ref.remove(); return toast(L('Unpinned')); }
            const r = C.msgs[id]; if (!r) return; const x = r.m.v ? '🎤 ' + L('Voice message') : plainOf(r.dec) || '📎';
            await ref.set({ u: C.uid, t: C.TS, s: await sealStr(th.u, 'pin|' + th.cid, 'pin', JSON.stringify({ id, x: x.slice(0, 120) })) });
            toast('📌 ' + L('Pinned for both of you') + (pinBarOn() ? '' : ' · ' + L('find it in ⋯ menu')));
        } catch (e) { toast(L('Could not pin. Check your internet.')); }
    }
    function flashMsg(id) {
        const n = document.querySelector('#sc-msgs .sc-m[data-id="' + CSS.escape(id) + '"]'); if (!n) return false;
        n.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); return true;
    }
    function pinGo() { const th = C.th; if (th && th.pin && !flashMsg(th.pin.id)) toast(L('This message is further back in the chat')); }

    /* ---------- search inside a chat: done on this phone, over the messages it has opened ---------- */
    function srch() {
        const b = $('kc-sbar'); if (!b) return;
        if (!b.hidden) return srchClose();
        b.hidden = false; const hd = b.closest('.kc-th-hd'); if (hd) hd.classList.add('srch');
        b.innerHTML = `<button type="button" class="kc-ib" onclick="CLUB.srchClose()" aria-label="${LE('Close search')}">${I('back')}</button><label class="kc-sfield">${I('search')}<input id="kc-sq" type="text" enterkeyhint="search" placeholder="${LE('Search this chat')}" autocomplete="off" oninput="CLUB.srchRun(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();CLUB.srchStep(event.shiftKey?-1:1)}if(event.key==='Escape')CLUB.srchClose()"><span id="kc-sn" class="kc-sn"></span></label><button type="button" class="kc-ib up" onclick="CLUB.srchStep(-1)" aria-label="${LE('Previous')}">${I('chev')}</button><button type="button" class="kc-ib dn" onclick="CLUB.srchStep(1)" aria-label="${LE('Next')}">${I('chev')}</button>`;
        const i = $('kc-sq'); if (i) i.focus();
    }
    function srchRun(q) {
        q = String(q || '').trim().toLowerCase(); document.querySelectorAll('#sc-msgs .sc-m.hit').forEach(n => n.classList.remove('hit', 'cur'));
        const S = C.srch = { q, ids: [], i: -1 };
        if (q.length >= 2) document.querySelectorAll('#sc-msgs .sc-m[data-id]').forEach(n => { const r = C.msgs[n.dataset.id]; if (r && plainOf(r.dec).toLowerCase().includes(q)) { S.ids.push(n.dataset.id); n.classList.add('hit'); } });
        const sn = $('kc-sn'); if (sn) sn.textContent = q.length < 2 ? '' : S.ids.length ? '' : L('No results');
        if (S.ids.length) { S.i = S.ids.length; srchStep(-1); }
    }
    function srchStep(d) {
        const S = C.srch; if (!S || !S.ids.length) return; S.i = (S.i + d + S.ids.length) % S.ids.length;
        document.querySelectorAll('#sc-msgs .sc-m.cur').forEach(n => n.classList.remove('cur'));
        const id = S.ids[S.i], n = document.querySelector('#sc-msgs .sc-m[data-id="' + CSS.escape(id) + '"]'); if (n) n.classList.add('cur'); flashMsg(id);
        const sn = $('kc-sn'); if (sn) sn.textContent = (S.i + 1) + '/' + S.ids.length;
    }
    function srchClose() { const b = $('kc-sbar'); if (b) { b.hidden = true; b.innerHTML = ''; const hd = b.closest('.kc-th-hd'); if (hd) hd.classList.remove('srch'); } C.srch = null; document.querySelectorAll('#sc-msgs .sc-m.hit').forEach(n => n.classList.remove('hit', 'cur')); }

    /* ---------- disappearing messages ---------- */
    function ttlOn(th) {
        let first = true;
        return listen(thBase(th).child('ttl'), 'value', s => {
            const v = s.val(), sec = v && TTLS.some(x => x[0] === v.s) ? v.s : 0, old = th.ttl;
            th.ttl = sec; ttlPaint();
            if (!first && old !== sec && C.th === th) { const who = v && v.u === C.uid ? L('You') : (uinfo(th.u).n || L('Your friend')); sysMsg('⏱ ' + (sec ? L('{n} turned on disappearing messages: {t}', { n: who, t: L(TTLS.find(x => x[0] === sec)[1]) }) : L('{n} turned off disappearing messages', { n: who }))); }
            first = false;
        });
    }
    function ttlPaint() { const b = $('kc-ttlb'), th = C.th; if (!b || !th) return; b.classList.toggle('on', !!th.ttl); b.title = th.ttl ? L('Disappearing: {t}', { t: L(TTLS.find(x => x[0] === th.ttl)[1]) }) : L('Disappearing messages'); }
    function ttlSheet() {
        const th = C.th; if (!th) return;
        sheet(`<p class="sc-sh-t">${I('clock')} ${LE('Disappearing messages')}</p>
            <p class="kc-e2-l">${LE('New messages in this chat disappear for both of you after the time you choose. Messages sent before stay.')}</p>${natHtml('ttl')}
            <div class="kc-chips">${TTLS.map(x => `<button type="button" class="${(th.ttl || 0) === x[0] ? 'on' : ''}" onclick="CLUB.ttlSet(${x[0]})">${LE(x[1])}</button>`).join('')}</div>`, 'kc-sheet');
    }
    async function ttlSet(sec) {
        const th = C.th; closeSheet(); if (!th || !C.db || !TTLS.some(x => x[0] === sec)) return;
        try { await thBase(th).child('ttl').set({ s: sec, u: C.uid, t: C.TS }); } catch (e) { toast(L('Could not change it. Check your internet.')); }
    }
    /* a message whose time is up is removed from the database (by whichever of the two sees it first) and from the screen */
    function expire(th, id, ex) {
        if (!C.offOk) return false;
        const left = ex - now(); const kill = () => {
            const up = {}; up['dm/' + th.cid + '/m/' + id] = null; if (th.pin && th.pin.id === id) up['dm/' + th.cid + '/pin'] = null; up['dmv/' + th.cid + '/' + id] = null; up['dmf/' + th.cid + '/' + id] = null; up['dm/' + th.cid + '/rx/' + id] = null;
            C.db.ref('club').update(up).catch(() => { });
            const n = document.querySelector('#sc-msgs .sc-m[data-id="' + CSS.escape(id) + '"]'); if (n) { n.classList.add('gone'); setTimeout(() => n.remove(), 400); }
        };
        if (left <= 0) { kill(); return true; }
        (th.exT = th.exT || []).push(setTimeout(() => { if (C.th === th) expire(th, id, ex); }, Math.min(left + 500, 6 * 3600e3)));
        return false;
    }
    /* at start, clear what ran out while the app was closed */
    async function sweepExpired() {
        if (C.swept || !C.db) return;
        if (!C.offOk || !C.frReady) { setTimeout(sweepExpired, 15000); return; } C.swept = 1;
        for (const u of Object.keys(C.fr || {})) {
            try {
                const cid = dmId(C.uid, u), s = await C.db.ref('club/dm/' + cid + '/m').orderByChild('ex').startAt(1).endAt(now()).limitToFirst(100).once('value'), v = s.val() || {}, up = {};
                Object.keys(v).forEach(id => { up['dm/' + cid + '/m/' + id] = null; up['dmv/' + cid + '/' + id] = null; up['dmf/' + cid + '/' + id] = null; up['dm/' + cid + '/rx/' + id] = null; });
                if (Object.keys(v).length) { try { const pv = (await C.db.ref('club/dm/' + cid + '/pin').once('value')).val(); if (pv && pv.s) { const o = JSON.parse(await openStr(u, 'pin|' + cid, 'pin', pv.u, pv.s)); if (o && v[o.id]) up['dm/' + cid + '/pin'] = null; } } catch (e) { } }
                if (Object.keys(up).length) await C.db.ref('club').update(up);
            } catch (e) { }
        }
    }

    /* ================= direct messages ================= */
    /* chat-list previews are sealed too: opened here, kept only in memory */
    const IBX = {}; function clearIbx() { Object.keys(IBX).forEach(k => delete IBX[k]); }
    function ibText(cid, b) { const x = b && b.x; if (typeof x !== 'string' || !x) return ''; if (x.slice(0, 3) !== 'E1:') return ''; const c = IBX[cid]; return c && c.raw === x ? c.s : '🔒 …'; }
    function ibOpen(cid, b) {
        const x = b && b.x; if (typeof x !== 'string' || x.slice(0, 3) !== 'E1:') return Promise.resolve('');
        const c = IBX[cid]; if (c && c.raw === x) return Promise.resolve(c.s);
        return openStr(other(cid), 'ib|' + cid, 'ib', b.f, x).then(t => { IBX[cid] = { raw: x, s: t }; return t; }, () => '🔒 Encrypted message');
    }
    function onInbox(v) {
        const old = C.inbox; C.inbox = v;
        Promise.all(Object.keys(v).map(cid => ibOpen(cid, v[cid]))).then(() => { if (C.v === 'shell' && C.tab === 'chats') paintConvs(); }).catch(() => { });
        Object.keys(v).forEach(cid => {
            const b = v[cid], o = old[cid]; ensureUser(other(cid));
            if (C.inboxReady && b && b.f && b.f !== C.uid && (!o || (b.t || 0) > (o.t || 0)) && !isBlocked(other(cid))) {
                const viewing = C.th && C.th.cid === cid && (C.v === 'thread' || (C.v === 'shell' && C.tab === 'chats')) && !document.hidden && isClubVisible();
                if (!viewing) { pop(); const n = uinfo(other(cid)).n || 'A friend'; ibOpen(cid, b).then(x => toast('💬 ' + n + ': ' + String(x || '').slice(0, 60))); if (document.hidden) notifyAway(n + ' sent you a message'); }
            }
        });
        C.inboxReady = true;
        if (C.th && C.inbox[C.th.cid] && C.inbox[C.th.cid].n && isClubVisible() && !document.hidden) markRead();
        if (C.v === 'shell' && C.tab === 'chats') paintConvs();
        paintBadge();
    }
    const isClubVisible = () => { const v = $('view-club'); return !!(v && !v.classList.contains('hidden')); };
    async function dm(u) {
        closeSheet(); if (!u) return; if (!C.db) { await enter(); if (!C.db) return; }
        if (!C.fr[u]) { if (C.reqIn[u]) return acceptReq(u); return who(u); }
        try { if ($('view-club').classList.contains('hidden')) navigateTo('club'); } catch (e) { }
        if (C.v === 'room') leaveRoom();
        if (C.th && C.th.u === u && C.v !== 'pair') { if (!wide()) { C.v = 'thread'; render(); } return; }
        if (C.th) closeThreadSubs();
        C.th = { u, cid: dmId(C.uid, u), subs: [] }; ensureUser(u);
        if (wide()) { C.v = 'shell'; C.tab = 'chats'; render(); }
        else { C.v = 'thread'; resetMsgs(); render(); openThreadSubs(); }
    }
    /*−*/
    function openThreadSubs() {
        const th = C.th; if (!th || th.on) return; th.on = true; setTimeout(() => { if (C.th === th) outqPaint(th); }, 900);
        const base = C.db.ref('club/dm/' + th.cid); let first = true; const t0 = Date.now();
        const mq = base.child('m').orderByChild('t').limitToLast(150);
        th.q = Promise.resolve(); const s1 = listen(mq, 'child_added', s => { const raw = s.val(), key = s.key; if (!raw || C.th !== th) return; if (typeof raw.ex === 'number' && expire(th, key, raw.ex)) return; const late = !first; th.q = th.q.then(() => openMsg(th.u, dmChat(th.cid), key, raw)).then(m => { if (!m || C.th !== th) return; m._cid = th.cid; { const nd = msgNode(key, m, 'dm'); pushNode(nd); if (late) inOrder(nd); } mediaFill($('sc-msgs')); if (th.pin && th.pin.id === key) pinPaint(); if (late && !m.ed && m.u !== C.uid && Date.now() - t0 > 800) pop(); paintTicks(); }).catch(e => console.warn('[dm]', e)); }, e => { if (denied(e)) { sysMsg('This chat needs the new database rules.'); permWarn('chats'); } });
        setTimeout(() => { first = false; const b = $('sc-msgs'); if (b && !b.querySelector('.sc-m,.sc-ev') && C.th === th) { const p = uinfo(th.u); const d = document.createElement('div'); d.className = 'sc-hello sc-empty-m'; d.innerHTML = `${av(th.u, 72, { dot: false, flag: 1 })}<b>${esc(p.n || 'Your friend')}</b><span>You are friends. Send a message, a voice note, or call.</span>`; pushNode(d); } }, 900);
        const s2 = listen(base.child('r'), 'value', s => { th.read = s.val() || {}; paintTicks(); });
        const s3 = listen(base.child('ty/' + th.u), 'value', s => { const t = s.val(); th.typ = t && now() - t < 6000; C.typingIn = C.typingIn || {}; C.typingIn[th.cid] = th.typ; paintTyping(); clearTimeout(th.tyT); if (th.typ) th.tyT = setTimeout(() => { th.typ = false; paintTyping(); }, 6000); });
        th.subs.push(listen(mq, 'child_removed', s => { if (C.th !== th) return; const n = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(s.key) + '"]'); if (n) n.remove(); delete C.msgs[s.key]; }));
        const s4 = listen(mq, 'child_changed', s => { const raw = s.val(), key = s.key; if (!raw || C.th !== th) return; th.q = th.q.then(() => openMsg(th.u, dmChat(th.cid), key, raw)).then(m => { if (!m || C.th !== th) return; m._cid = th.cid; const old = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(key) + '"]'); if (!old) return; const nn = msgNode(key, m, 'dm'); old.replaceWith(nn); if (C.buf) { const i = C.buf.indexOf(old); if (i >= 0) C.buf[i] = nn; } mediaFill($('sc-msgs')); if (th.pin && th.pin.id === key) pinPaint(); paintTicks(); }).catch(e => console.warn('[dm]', e)); }); th.subs = [s1, s2, s3, s4, rxOn(th), pinOn(th), ttlOn(th)]; markRead(); setTimeout(() => { if (C.th === th) upsBack(th); }, 950);
    }
    function closeThreadSubs() { const th = C.th; if (!th) return; mediaFree(th.cid); (th.exT || []).forEach(clearTimeout); th.exT = []; C.srch = null; if (C.edit) editClear(true); (th.subs || []).forEach(f => f()); th.subs = []; th.on = false; clearTimeout(th.tyT); if (C.db) C.db.ref('club/dm/' + th.cid + '/ty/' + C.uid).remove().catch(() => { }); }
    function markRead() { const th = C.th; if (!th || !C.db || !C.fr[th.u]) return; const up = {}; up['dm/' + th.cid + '/r/' + C.uid] = C.TS; if (C.inbox[th.cid]) up['inbox/' + C.uid + '/' + th.cid + '/n'] = 0; C.db.ref('club').update(up).catch(() => { }); }
    /*−*/
    function paintTyping() { const t = $('sc-typing'); if (t && C.th) t.hidden = !C.th.typ; paintThread(); if (C.v === 'shell' && C.tab === 'chats') paintConvs(); }
    function paintTicks() { const th = C.th; if (!th) return; const r = (th.read || {})[th.u] || 0; document.querySelectorAll('.sc-dm .sc-m.me').forEach(n => n.classList.toggle('seen', +n.dataset.t <= r)); }
    let tyLast = 0;
    function typing(t) { grow(t); if (!C.th || !C.db) return; if (Date.now() - tyLast > 2500 && t.value.trim()) { tyLast = Date.now(); const r = C.db.ref('club/dm/' + C.th.cid + '/ty/' + C.uid); r.set(C.TS).catch(() => { }); r.onDisconnect().remove().catch(() => { }); } }
    /* voice notes: the audio goes to its own place and is downloaded only when someone presses play */
    /* a message in a random-partner chat, sealed for the two of you */
    async function pairPush(body) {
        const pr = C.pair; if (!pr || !C.db) return; const ref = C.db.ref('club/calls/' + pr.cid + '/m').push();
        await ref.set(await sealMsg(pr.peer.uid, pairChat(pr.cid), ref.key, body));
    }
    async function sendVoice(url, d, w) {
        if (C.v === 'pair' && C.pair && !C.pair.ended) {
            const cid = C.pair.cid, id = C.db.ref('club/calls/' + cid + '/m').push().key, up = {};
            const pu = C.pair.peer.uid; try { up['callv/' + cid + '/' + id] = await sealStr(pu, 'voice|' + cid, id, url); up['calls/' + cid + '/m/' + id] = await sealMsg(pu, pairChat(cid), id, { v: 'r', d, w }); } catch (e) { return toast('⚠ Could not encrypt the voice message'); } (C.pendIds = C.pendIds || new Set()).add(id);
            try { await C.db.ref('club').update(up); markSent(id); } catch (e) { markSent(id, true); if (denied(e)) permWarn('voice'); else toast('⚠ Voice message not sent. Check your connection.'); }
            return;
        }
        if (C.th) return sendDm({ v: 'r', d, w, vd: url }, '🎤 Voice message');
        toast('Open a chat to send a voice message');
    }
    function markSent(id, bad) { if (C.pendIds) C.pendIds.delete(id); const n = document.querySelector(`.sc-m[data-id="${CSS.escape(id)}"]`); if (!n) return; n.classList.remove('pend'); n.classList.toggle('fail', !!bad); }
    async function sendDm(body, pv, mid, th0, quiet) {
        const th = th0 || C.th; if (!th || !C.db) return false;
        if (!C.fr[th.u]) { toast('You need to be friends to chat'); return false; }
        const id = mid || C.db.ref('club/dm/' + th.cid + '/m').push().key, up = {}, body0 = body;
        try {
            if (body.vd) { up['dmv/' + th.cid + '/' + id] = await sealStr(th.u, 'voice|' + th.cid, id, body.vd); body = Object.assign({}, body); delete body.vd; (C.pendIds = C.pendIds || new Set()).add(id); }
            up['dm/' + th.cid + '/m/' + id] = await sealMsg(th.u, dmChat(th.cid), id, body);
            if (th.ttl) up['dm/' + th.cid + '/m/' + id].ex = now() + th.ttl * 1000;
            const pvx = await sealStr(th.u, 'ib|' + th.cid, 'ib', String(pv).slice(0, 80));
            up['dm/' + th.cid + '/ty/' + C.uid] = null; tyLast = 0;
            up['inbox/' + C.uid + '/' + th.cid] = { x: pvx, t: C.TS, f: C.uid, n: 0 };
            const ib = 'inbox/' + th.u + '/' + th.cid + '/'; up[ib + 'x'] = pvx; up[ib + 't'] = C.TS; up[ib + 'f'] = C.uid; up[ib + 'n'] = firebase.database.ServerValue.increment(1);
        } catch (e) {
            if (e && e.message === 'nokey') { if (!quiet) outqAdd(th, body0, pv, id); return false; }
            markSent(id, true); toast(e && e.message === 'nokey' ? '' : e && e.message === 'restore' ? '🔐 Restore your chat backup first (Me → Chat backup)' : '⚠ Could not encrypt the message'); return false; }
        try { await C.db.ref('club').update(up); if (th === C.th) sent(); markSent(id); return true; }
        catch (e) { markSent(id, true); if (denied(e)) permWarn('chats'); else if (!quiet) toast('⚠ Message not sent. Check your connection.'); return false; }
    }
    /* A friend who has not opened the new Club yet has no encryption key. The message waits on this device
       (never on the server unsealed) and goes out by itself the moment their key appears. */
    const OQK = () => 'lr_club_outq_' + C.uid, OQW = {}, OQM = [];
    const outq = () => { const a = lsGet(OQK(), []); return Array.isArray(a) ? a : []; };
    function outqSet(a) { try { localStorage.setItem(OQK(), JSON.stringify(a.slice(-60))); } catch (e) { lsSet(OQK(), a.slice(-8)); } }
    function outqAdd(th, body, pv, id) {
        const a = outq(); if (a.some(o => o.id === id)) return;
        a.push({ id, cid: th.cid, u: th.u, body, pv: String(pv).slice(0, 80), t: Date.now() }); outqSet(a); outqWatch(th.u); outqPaint(th);
    }
    function outqPaint(th) {
        th = th || C.th; if (!th || !$('sc-msgs')) return;
        outq().filter(o => o.cid === th.cid).forEach(o => {
            const q = '#club-root .sc-m[data-id="' + CSS.escape(o.id) + '"]'; if (document.querySelector(q)) return;
            const m = Object.assign({}, o.body, { u: C.uid, t: o.t, _cid: o.cid }); delete m.vd;
            try { pushNode(msgNode(o.id, m, 'dm')); } catch (e) { return; }
            const n = document.querySelector(q); if (n) { n.classList.add('pend', 'wait'); n.title = 'Waiting — delivered when they open LunaRise'; }
        });
    }
    function outqWatch(u) {
        if (!C.db || OQW[u]) return;
        const ref = C.db.ref('club/keys/' + u);
        const f = ref.on('value', s => { const r = s.val(); if (r && LRE2E.validJwk(r)) { delete E.peers[u]; outqFlush(u); } }, () => { });
        OQW[u] = () => ref.off('value', f);
    }
    let oqBusy = false;
    async function outqFlush(u) {
        if (oqBusy || !C.db) return; oqBusy = true;
        try {
            for (const o of outq().filter(x => !u || x.u === u)) {
                if (!C.fr[o.u]) continue;
                try { await peerKey(o.u); } catch (e) { continue; }
                const n = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(o.id) + '"]'); if (n) n.remove();
                if (await sendDm(Object.assign({}, o.body), o.pv, o.id, { u: o.u, cid: o.cid, ttl: 0 }, true)) outqSet(outq().filter(x => x.id !== o.id));
            }
            for (const j of OQM.splice(0)) { if (!u || j.th.u === u) mediaRetry(j); else OQM.push(j); }
            if (u && !outq().some(x => x.u === u) && !OQM.some(j => j.th.u === u) && OQW[u]) { OQW[u](); delete OQW[u]; }
        } finally { oqBusy = false; }
    }
    function mediaRetry(j) {
        MEDIA.up[j.mid] = j; const node = j.node;
        if (node && C.th && C.th.cid === j.th.cid && $('sc-msgs')) pushNode(node);
        upChain = upChain.then(() => run(j, node)).catch(() => { });
    }
    function outqBoot() { [...new Set(outq().map(o => o.u))].forEach(outqWatch); }
    function filter(q) { C.q = q; paintConvs(); }

    /* ================= sheets: profiles, safety ================= */
    /* a sheet is one Back step: Back closes just the sheet, not the Club */
    let scShDone = null;
    function sheet(html, cls) {
        { const o = $('sc-sheet'); if (o) { o.id = ''; o.remove(); } C.cmtOpen = null; } const bg = document.createElement('div'); bg.className = 'sc-sheet-bg'; bg.id = 'sc-sheet';
        bg.onclick = (e) => { if (e.target === bg) closeSheet(); };
        bg.innerHTML = `<div class="sc-sheet ${cls || ''}" role="dialog" aria-modal="true"><span class="sc-grab" aria-hidden="true"></span>${html}</div>`;
        document.body.appendChild(bg); requestAnimationFrame(() => bg.classList.add('in'));
        try { if (!scShDone && window.lrSheetBack) scShDone = window.lrSheetBack(() => !!$('sc-sheet'), () => { scShDone = null; closeSheet(); }); } catch (e) { }
        const f = bg.querySelector('button:not(.sc-grab)'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { }
    }
    /*−*/
    /*−*/
    function menu() {
        if (!C.pair) return; const p = C.pair.peer;
        sheet(`<p class="sc-sh-t">${flag(p.c)} ${esc(p.n)}</p>
            <button class="sc-sh-b" onclick="CLUB.closeSheet();CLUB.who('${jq(p.uid)}')">View profile</button>
            <button class="sc-sh-b" onclick="CLUB.closeSheet();CLUB.next()">Next partner</button>
            <button class="sc-sh-b" onclick="CLUB.block('${jq(p.uid)}')">Block</button>
            <button class="sc-sh-b red" onclick="CLUB.report('${jq(p.uid)}')">Report and block</button>
            <button class="sc-sh-b ghost" onclick="CLUB.closeSheet()">Cancel</button>`);
    }
    function block(u, silent) {
        closeSheet(); const b = blocked(); if (!b.includes(u)) { b.push(u); lsSet(LSB, b.slice(-300)); }
        if (C.db && u) C.db.ref('club/blk/' + C.uid + '/' + u).set(true).catch(() => { });
        document.querySelectorAll(`#sc-msgs .sc-m[data-u="${CSS.escape(u)}"]`).forEach(n => n.remove());
        C.buf = (C.buf || []).filter(n => !(n.dataset && n.dataset.u === u));
        if (!silent) toast('Blocked. You will not see them again.');
        if (C.pair && C.pair.peer.uid === u) leave();
        if (C.vc && C.vc.peer.uid === u) hang();
        if (C.th && C.th.u === u) back();
        if (C.reqIn[u]) declineReq(u);
        paintOnline(); if (C.v === 'shell') render();
    }
    function unblock(u) { lsSet(LSB, blocked().filter(x => x !== u)); if (C.db && u) C.db.ref('club/blk/' + C.uid + '/' + u).remove().catch(() => { }); blockedList(); }
    async function report(u) {
        closeSheet();
        const lines = [...document.querySelectorAll(`#sc-msgs .sc-m[data-u="${CSS.escape(u)}"] p`)].slice(-8).map(p => p.textContent).join(' | ');
        const where = C.v === 'room' ? 'room:' + C.room : C.pair ? 'pair:' + C.pair.cid : C.th ? 'dm:' + C.th.cid : C.v;
        try { await C.db.ref('club/reports').push({ by: C.uid, who: String(u).slice(0, 40), x: (where + ' — ' + lines).slice(0, 1200), t: C.TS }); } catch (e) { console.warn('report', e); }
        toast('Thank you. We received your report.'); block(u, true);
    }
    function blockedList() {
        const b = blocked(); b.forEach(u => ensureUser(u));
        sheet(`<p class="sc-sh-t">Blocked learners</p>${b.length ? `<div class="sc-blist">${b.map(u => `<div class="sc-brow">${av(u, 40, { dot: false })}<b data-nm="${esc(u)}">${esc(uinfo(u).n || 'Learner')}</b><button class="sc-btn ghost sm" onclick="CLUB.unblock('${jq(u)}')">Unblock</button></div>`).join('')}</div>` : '<p class="sc-sh-p">You have not blocked anyone.</p>'}<button class="sc-sh-b ghost" onclick="CLUB.closeSheet()">Close</button>`);
    }
    function rules() {
        sheet(`<p class="sc-sh-t">${I('shield')} Club rules and safety</p><ul class="sc-rl"><li>Speak English and be kind — everyone is learning.</li><li>Never share your phone number, address, social media or passwords. The club hides them automatically.</li><li>Only friends can message you. You choose who can call you.</li><li>Block or report anyone who makes you uncomfortable. Blocked people disappear for you.</li><li>Voice calls go directly between the two phones and are encrypted.</li><li>The club is for people aged 16 and over.</li></ul><button class="sc-sh-b ghost" onclick="CLUB.closeSheet()">Got it</button>`);
    }

    /* ================= photo: pick, crop and save a small round avatar ================= */
    function photo(draft) {
        C.photoDraft = !!draft; let hub = null; try { if (state.user && state.user.avatarSet && /^data:image\//.test(state.user.avatar || '')) hub = state.user.avatar; } catch (e) { }
        const has = draft ? !!C.draftA : !!(C.me && C.me.a);
        sheet(`<p class="sc-sh-t">Profile photo</p>
            <label class="sc-sh-b file">${I('cam')}<span>Choose a photo</span><input type="file" accept="image/*" onchange="CLUB.photoFile(this)"></label>
            ${hub ? `<button class="sc-sh-b" onclick="CLUB.photoHub()"><img src="${hub}" alt=""><span>Use my LunaRise photo</span></button>` : ''}
            ${has ? `<button class="sc-sh-b red" onclick="CLUB.photoSet('')">${I('trash')}<span>Remove photo</span></button>` : ''}
            <button class="sc-sh-b ghost" onclick="CLUB.closeSheet()">Cancel</button>`);
    }
    function photoHub() { try { cropper(state.user.avatar); } catch (e) { } }
    function photoFile(inp) {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (!/^image\//.test(f.type) && !/\.(heic|heif)$/i.test(f.name)) return toast('⚠ Please choose an image');
        const url = URL.createObjectURL(f); cropper(url, true);
    }
    function cropper(src, revoke) {
        const im = new Image();
        im.onload = () => {
            sheet(`<p class="sc-sh-t">Move and zoom</p><div class="sc-crop" id="sc-crop"><canvas id="sc-cropc" width="560" height="560"></canvas><i class="sc-crop-mask"></i></div>
                <input type="range" class="sc-zoom" id="sc-zoom" min="1" max="3" step="0.01" value="1" aria-label="Zoom">
                <div class="sc-row center"><button class="sc-btn ghost" onclick="CLUB.closeSheet()">Cancel</button><button class="sc-btn" onclick="CLUB.cropSave()">Use photo</button></div>`, 'sc-sheet-crop');
            const cv = $('sc-cropc'), g = cv.getContext('2d'), Z = $('sc-zoom'); const S = 560;
            const base = Math.max(S / im.width, S / im.height); const st = { z: 1, x: 0, y: 0 };
            const clamp = () => { const w = im.width * base * st.z, h = im.height * base * st.z; st.x = Math.min(0, Math.max(S - w, st.x)); st.y = Math.min(0, Math.max(S - h, st.y)); };
            st.x = (S - im.width * base) / 2; st.y = (S - im.height * base) / 2;
            const draw = () => { clamp(); g.fillStyle = '#0b1026'; g.fillRect(0, 0, S, S); g.drawImage(im, st.x, st.y, im.width * base * st.z, im.height * base * st.z); };
            draw();
            let drag = null; const pts = new Map(); let pinch = 0;
            cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY }; });
            cv.addEventListener('pointermove', e => {
                if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const k = S / cv.getBoundingClientRect().width;
                if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomTo(st.z * d / pinch); pinch = d; return; }
                if (drag) { st.x += (e.clientX - drag.x) * k; st.y += (e.clientY - drag.y) * k; drag = { x: e.clientX, y: e.clientY }; draw(); }
            });
            const up = e => { pts.delete(e.pointerId); pinch = 0; drag = pts.size ? { x: [...pts.values()][0][0], y: [...pts.values()][0][1] } : null; };
            cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
            cv.addEventListener('wheel', e => { e.preventDefault(); zoomTo(st.z * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); }, { passive: false });
            function zoomTo(z) { z = Math.max(1, Math.min(3, z)); const c = S / 2, f = z / st.z; st.x = c - (c - st.x) * f; st.y = c - (c - st.y) * f; st.z = z; Z.value = z; draw(); }
            Z.oninput = () => zoomTo(+Z.value);
            C.cropOut = () => { const o = document.createElement('canvas'); o.width = o.height = 192; const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(cv, 0, 0, S, S, 0, 0, 192, 192); let d = ''; try { d = o.toDataURL('image/webp', .82); } catch (e) { } if (!/^data:image\/webp/.test(d)) d = o.toDataURL('image/jpeg', .84); return d; };
            if (revoke) setTimeout(() => URL.revokeObjectURL(src), 4000);
        };
        im.onerror = () => toast('⚠ This photo could not be opened. Try a JPG or PNG.');
        im.src = src;
    }
    function cropSave() { const d = C.cropOut && C.cropOut(); if (!d) return; closeSheet(); photoSet(d); }
    function photoSet(d) {
        closeSheet();
        if (C.photoDraft || C.v === 'join') { C.draftA = d; const el = $('sc-draftav'); if (el) el.outerHTML = draftAv(104); return; }
        C.me.a = d; C.me.av = Date.now(); lsSet(LSK, C.me); publishMe(true); paintAvatar(C.uid); toast(d ? '✓ Photo updated' : 'Photo removed');
        if (C.v === 'shell') render();
    }

    /* ================= call alerts: reach friends even when LunaRise is closed =================
       The phone keeps a push token in club/push/{uid}. When you call a friend, the call server (Apps Script)
       checks that the call is real and sends a ringing alert; tapping it opens LunaRise and answers. */
    const PUSH = { cfg: null, on: false, reg: null, tok: null, busy: false, native: false };
    const LSP = 'lr_club_push', LSN = 'lr_club_ntok';
    /* the LunaRise Android app opens the site with its own push token (?ntok=…): then the app rings like a phone call */
    const nat = () => { const n = lsGet(LSN, null); return n && n.tok ? n : null; };
    const natKey = (t) => 'a' + tokKey(t).slice(1);
    async function natSave(n) {
        const k = natKey(n.tok), up = {};
        if (n.k && n.k !== k && n.uid === C.uid) up['push/' + C.uid + '/' + n.k] = null;
        up['push/' + C.uid + '/' + k] = { t: n.tok, at: C.TS, p: 'android' };
        await C.db.ref('club').update(up);
        // on this phone the app rings, so the browser alert is not needed (no double ringing)
        const s = lsGet(LSP, null);
        if (s && s.k && s.uid === C.uid) { try { await C.db.ref('club/push/' + C.uid + '/' + s.k).remove(); } catch (e) { } lsSet(LSP, null); }
        lsSet(LSN, Object.assign({}, n, { uid: C.uid, k, off: false }));
        PUSH.on = true; PUSH.native = true;
        try { await C.db.ref('club/users/' + C.uid + '/pa').set(1); } catch (e) { }
    }
    const pushSupported = () => !!(window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
    const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const shell = () => { try { return !!(window.LRShell && LRShell.askNotify && LRShell.notifyAllowed); } catch (e) { return false; } };
    const shellOk = () => { try { return !!LRShell.notifyAllowed(); } catch (e) { return true; } };
    const inApp = () => !shell() && /Telegram|Instagram|FBAN|FBAV|Line\/|; wv\)/.test(navigator.userAgent);
    const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
    async function pushCfg() {
        if (PUSH.cfg !== null) return PUSH.cfg;
        try { PUSH.cfg = (await C.db.ref('club/cfg/push').once('value')).val() || false; } catch (e) { PUSH.cfg = false; }
        return PUSH.cfg;
    }
    function tokKey(t) { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'w' + (h >>> 0).toString(36) + t.length.toString(36); }
    async function swReg() { if (PUSH.reg) return PUSH.reg; PUSH.reg = await navigator.serviceWorker.register('sw.js', { scope: './' }); return PUSH.reg; }
    async function fcmToken(cfg) {
        if (!firebase.messaging) await window.lrFbMsg();
        await swReg(); const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rj) => setTimeout(() => rj(new Error('the app worker is not ready, reload the page')), 12000))]);
        return firebase.messaging().getToken({ vapidKey: cfg.vapid, serviceWorkerRegistration: reg });
    }
    async function pushSave(tok) {
        const k = tokKey(tok), up = {};
        up['push/' + C.uid + '/' + k] = { t: tok, at: C.TS, p: 'web' };
        await C.db.ref('club').update(up);
        PUSH.on = true; PUSH.tok = tok; lsSet(LSP, { k, tok, uid: C.uid, t: Date.now() });
        try { await C.db.ref('club/users/' + C.uid + '/pa').set(1); } catch (e) { }
    }
    /* Call alerts are on by default. The browser itself must ask "Allow notifications?" once (no site can skip that).
       LunaRise first explains why, in its own sheet; the browser's question comes when the learner taps Allow there.
       Once allowed (here, in Settings, or later in the phone's settings), alerts switch on by themselves. */
    const LSOFF = 'lr_club_poff', LSASK = 'lr_club_pask';
    const help = () => { try { if (window.LRNotify) { LRNotify.help(); return true; } } catch (e) { } return false; };
    function askAlerts() {
        try {
            if (PUSH.on || nat() || lsGet(LSOFF, 0)) return;
            if (window.LRNotify) { LRNotify.prime(); return; }
            if (!pushSupported() || Notification.permission !== 'default') return;
            if (Date.now() - (+lsGet(LSASK, 0) || 0) < 20 * 3600e3) return;   // at most once a day: browsers block sites that keep asking
            lsSet(LSASK, Date.now());
            const p = Notification.requestPermission();
            if (p && p.then) p.then(r => { if (r === 'granted') autoAlerts(); else paintAlerts(); }).catch(() => { });
        } catch (e) { }
    }
    async function autoAlerts() {
        if (PUSH.on || PUSH.busy || nat() || lsGet(LSOFF, 0) || !C.db || !pushSupported() || Notification.permission !== 'granted') return;
        const cfg = await pushCfg(); if (!cfg || !cfg.vapid) return;
        PUSH.busy = true; paintAlerts();
        try { const tok = await fcmToken(cfg); if (tok) await pushSave(tok); } catch (e) { console.warn('[club push] auto', e); }
        finally { PUSH.busy = false; paintAlerts(); }
    }
    /* turned on with a tap (browsers ask for permission only after a tap) */
    async function alertsOn0() {
        lsSet(LSOFF, 0);
        // the LunaRise app: Android's own "Allow notifications?" first, then the phone's push address
        if (shell() && (!shellOk() || !nat())) { paintAlerts(); if (window.LRNotify) LRNotify.ask(); else try { LRShell.askNotify(); } catch (e) { } return; }
        if (nat()) {
            if (!C.db) { await enter(); if (!C.db) return toast('⚠ No connection to LunaRise. Check your internet and try again.'); }
            try { await natSave(nat()); toast('🔔 Call alerts are on'); } catch (e) { toast(denied(e) ? '⚠ Call alerts need the new database rules' : '⚠ Could not turn on call alerts (' + String((e && (e.code || e.message)) || e).replace(/^.*?:\s*/, '').slice(0, 70) + ')'); }
            return paintAlerts();
        }
        if (!pushSupported()) { paintAlerts(); return help() || toast(isIOS() && !standalone() ? 'On iPhone: open LunaRise in Safari, tap Share → Add to Home Screen, open it from there, then turn this on' : inApp() ? 'Open LunaRise in Chrome to turn on call alerts' : '⚠ This browser cannot show call alerts. Try Chrome.'); }
        if (Notification.permission === 'denied') { paintAlerts(); return help() || toast('⚠ Notifications are blocked for this site — allow them in the browser settings'); }
        let perm = Notification.permission;
        if (perm === 'default') perm = await Notification.requestPermission();   // first thing, while the tap still counts
        if (perm !== 'granted') { paintAlerts(); if (perm === 'denied') { if (!help()) toast('⚠ Notifications are blocked for this site — allow them in the browser settings'); } else toast('Call alerts stay off'); return; }
        if (!C.db) { await enter(); if (!C.db) return toast('⚠ No connection to LunaRise. Check your internet and try again.'); }
        const cfg = await pushCfg(); if (!cfg || !cfg.vapid) return toast('Call alerts are not set up on the server yet');
        PUSH.busy = true; paintAlerts();
        try {
            const tok = await fcmToken(cfg); if (!tok) throw new Error('no token');
            await pushSave(tok); toast('🔔 Call alerts are on');
        } catch (e) { console.warn('[club push]', e); toast(denied(e) ? '⚠ Call alerts need the new database rules' : '⚠ Could not turn on call alerts (' + String((e && (e.code || e.message)) || e).replace(/^.*?:\s*/, '').slice(0, 70) + ')'); }
        finally { PUSH.busy = false; paintAlerts(); }
    }
    async function alertsOn() {
        if (PUSH.busy && Date.now() - (PUSH.t0 || 0) < 26000) return toast('Turning on… one moment');
        PUSH.busy = false; PUSH.t0 = Date.now();
        const wd = setTimeout(() => { if (PUSH.busy) { PUSH.busy = false; paintAlerts(); toast('⚠ This is taking too long. Check your internet and try again.'); } }, 25000);
        try { await alertsOn0(); }
        catch (e) { console.warn('[club push] on', e); PUSH.busy = false; paintAlerts(); toast('⚠ Could not turn on call alerts (' + String((e && (e.code || e.message)) || e).slice(0, 70) + ')'); }
        finally { clearTimeout(wd); }
    }
    async function alertsOff() {
        lsSet(LSOFF, 1);
        const n = nat();
        if (n) {
            try { if (n.k) await C.db.ref('club/push/' + C.uid + '/' + n.k).remove(); await C.db.ref('club/users/' + C.uid + '/pa').set(0); } catch (e) { }
            lsSet(LSN, Object.assign({}, n, { off: true })); PUSH.on = false; paintAlerts(); return toast('Call alerts are off');
        }
        const s = lsGet(LSP, null);
        try { if (s && s.k) await C.db.ref('club/push/' + C.uid + '/' + s.k).remove(); await C.db.ref('club/users/' + C.uid + '/pa').set(0); } catch (e) { }
        try { if (firebase.messaging && PUSH.tok) await firebase.messaging().deleteToken(); } catch (e) { }
        PUSH.on = false; PUSH.tok = null; lsSet(LSP, null); paintAlerts(); toast('Call alerts are off');
    }
    function alerts(on) { if (on) alertsOn(); else alertsOff(); }
    /* alerts were turned on on this device by this learner (the profile keeps "pa" so friends can call while LunaRise is closed) */
    function pushWanted() { const n = nat(); if (n) return !n.off; const s = lsGet(LSP, null); return !!(s && s.uid === C.uid && pushSupported() && Notification.permission === 'granted'); }
    /* every start: keep the token fresh (browsers rotate it now and then) */
    async function pushRefresh() {
        try {
            const n = nat();
            if (n) { PUSH.native = true; if (n.off) PUSH.on = false; else { await pushCfg(); await natSave(n); } return; }
            const s = lsGet(LSP, null);
            if (pushSupported() && Notification.permission === 'granted' && (!s || s.uid !== C.uid) && !lsGet(LSOFF, 0)) { PUSH.on = false; return autoAlerts(); }
            if (!pushSupported() || Notification.permission !== 'granted' || !s || s.uid !== C.uid) { PUSH.on = false; return; }
            const cfg = await pushCfg(); if (!cfg) return;
            PUSH.on = true; PUSH.tok = s.tok;
            const tok = await fcmToken(cfg);
            if (tok && tok !== s.tok) { try { await C.db.ref('club/push/' + C.uid + '/' + s.k).remove(); } catch (e) { } await pushSave(tok); }
            else if (tok) { try { await C.db.ref('club/users/' + C.uid + '/pa').set(1); } catch (e) { } }
        } catch (e) { console.warn('[club push] refresh', e); }
        finally { paintAlerts(); }
    }
    /* relay servers for calls on strict networks (two phones on mobile data often cannot reach each other directly).
       The LunaRise server hands out short-lived ones (from Cloudflare, when that is set up there); kept here up to 12 hours. */
    let iceP = null;
    function iceExtra() { const c = lsGet(LSICE, null); return c && c.exp > Date.now() && Array.isArray(c.s) ? c.s : []; }
    function iceRefresh(force) {
        const c = lsGet(LSICE, null); if (!force && c && c.exp - Date.now() > 3 * 3600e3) return Promise.resolve();
        if (iceP) return iceP;
        iceP = pushCall('ice', {}).then(x => {
            if (x && x.ok) lsSet(LSICE, { s: Array.isArray(x.iceServers) ? x.iceServers : [], exp: Date.now() + Math.max(3600, Math.min(86400, +x.ttl || 21600)) * 1000 });
        }).catch(() => { }).finally(() => { iceP = null; });
        return iceP;
    }
    async function pushCall(op, body) {
        const cfg = await pushCfg(); if (!cfg || !cfg.server) return null;
        try {
            const idToken = await firebase.auth().currentUser.getIdToken();
            const r = await fetch(cfg.server, { method: 'POST', body: JSON.stringify(Object.assign({ op, idToken }, body)) });
            return await r.json();
        } catch (e) { console.warn('[club push]', op, e); return null; }
    }
    /* the alert on this phone stops ringing as soon as the call is handled here */
    function swStop(cid) {
        if (!cid || !('serviceWorker' in navigator)) return;
        navigator.serviceWorker.getRegistration().then(reg => { if (!reg) return; if (reg.active) reg.active.postMessage({ type: 'lr-stop', cid }); return reg.getNotifications({ tag: 'call-' + cid }).then(ns => ns.forEach(n => n.close())); }).catch(() => { });
    }
    function paintAlerts() {
        const b = $('sc-alerts'); if (b) { b.checked = PUSH.on; b.disabled = PUSH.busy; }
        const s = $('sc-alerts-s'); if (s) s.textContent = alertsHint();
        const p = $('sc-alerts-tip'); if (p && PUSH.on) p.remove();
        const row = b && b.closest('.sc-setrow'); if (row) { const nx = row.nextElementSibling, has = !!(nx && nx.classList.contains('sc-setlink')); if (PUSH.on && ANDROID && !has) row.insertAdjacentHTML('afterend', popLink()); else if (!PUSH.on && has) nx.remove(); }
    }
    function alertsHint() {
        if (PUSH.busy) return 'Turning on…';
        if (shell() && !shellOk()) return 'Notifications are off for LunaRise — tap the switch to allow them';
        if (shell() && !nat()) return 'Connecting to notifications — tap the switch to try again';
        if (PUSH.on && PUSH.native) return 'On — the LunaRise app rings like a phone call';
        if (PUSH.on) return 'On — friends can call you even when LunaRise is closed';
        if (nat()) return 'Ring like a phone call when a friend calls';
        if (!pushSupported()) return isIOS() && !standalone() ? 'iPhone: add LunaRise to the Home Screen first — tap the switch to see how' : inApp() ? 'Not in this app’s browser — tap the switch to see how to open it in Chrome' : 'Not available in this browser';
        if (window.Notification && Notification.permission === 'denied') return 'Blocked by your phone — tap the switch to see how to allow it';
        return 'Get a ringing alert when a friend calls';
    }
    function alertsRow() {
        if (PUSH.cfg === false) return '';
        return `<label class="sc-setrow"><span><b>Call alerts when LunaRise is closed</b><small id="sc-alerts-s">${esc(alertsHint())}</small></span><input type="checkbox" class="sc-sw" id="sc-alerts" ${PUSH.on ? 'checked' : ''} ${PUSH.busy ? 'disabled' : ''} onchange="CLUB.alerts(this.checked)"></label>` +
            (PUSH.on && ANDROID ? popLink() : '');
    }
    const popLink = () => `<button type="button" class="sc-setlink" onclick="CLUB.popHelp()">${I('phone')}<span>Calls don’t pop up over other apps? <b>Fix it</b></span></button>`;
    const ANDROID = /Android/i.test(navigator.userAgent);
    function popHelp() { lsSet('lr_club_ptip', 1); const t = $('sc-pop-tip'); if (t) t.remove(); try { if (window.LRNotify && LRNotify.popup) return LRNotify.popup(); } catch (e) { } toast('Open your phone Settings → Apps → Chrome → Notifications and turn on “Pop on screen”.'); }
    function popHide() { lsSet('lr_club_ptip', 1); const t = $('sc-pop-tip'); if (t) t.remove(); }
    function alertsTip() {
        if (PUSH.on && ANDROID && !lsGet('lr_club_ptip', 0) && Object.keys(C.fr).length)
            return `<div class="sc-atip" id="sc-pop-tip">${I('phone')}<span><b>Make calls pop up over other apps</b><small>Then a friend’s call shows on top of any app, with Answer and Decline.</small></span><button class="sc-btn sm" onclick="CLUB.popHelp()">Show me</button><button class="sc-icb" onclick="CLUB.popHide()" aria-label="Not now">${I('x')}</button></div>`;
        if (PUSH.on || PUSH.cfg === false || !PUSH.cfg || lsGet('lr_club_atip', 0) || !Object.keys(C.fr).length) return '';
        if (window.Notification && Notification.permission === 'denied') return '';
        return `<div class="sc-atip" id="sc-alerts-tip">${I('phone')}<span><b>Get calls even when LunaRise is closed</b><small>Your phone rings with an alert when a friend calls you.</small></span><button class="sc-btn sm" onclick="CLUB.alerts(true)">Turn on</button><button class="sc-icb" onclick="CLUB.alertsHide()" aria-label="Not now">${I('x')}</button></div>`;
    }
    function alertsHide() { lsSet('lr_club_atip', 1); const t = $('sc-alerts-tip'); if (t) t.remove(); }
    /* opened from an alert: ?call=<id>&ans=1 (Answer) or ?chat=<friend> */
    (function () {
        try {
            const q = new URLSearchParams(location.search);
            if (q.get('call')) C.want = { cid: q.get('call'), from: q.get('from') || '', ans: q.get('ans') === '1', t: Date.now() };
            if (q.get('chat')) C.wantChat = q.get('chat');
            const nt = q.get('ntok');
            if (nt && /^[A-Za-z0-9_:\-]{20,400}$/.test(nt)) { const o = lsGet(LSN, null) || {}; lsSet(LSN, Object.assign({}, o, { tok: nt, t: Date.now() })); }
            const drop = ['call', 'from', 'ans', 'chat', 'ntok'].filter(k => q.has(k));
            if (drop.length) { drop.forEach(k => q.delete(k)); const rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); }
        } catch (e) { }
    })();
    function wantCheck() {
        if (C.wantChat) { const u = C.wantChat; C.wantChat = null; setTimeout(() => { if (C.fr[u]) dm(u); else { try { navigateTo('club'); } catch (e) { } } }, 600); }
        if (C.want) { try { navigateTo('club'); } catch (e) { } setTimeout(() => { if (C.want && !C.inc && !C.vc) { C.want = null; toast('📞 That call already ended'); } }, 7000); }
    }
    /* the ring is on screen now (tab came back): tell the caller, so the phone alert stops */
    document.addEventListener('visibilitychange', () => { if (!document.hidden && C.inc && typeof C.inc.saw === 'function') C.inc.saw(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => {
        const m = e.data || {};
        if (m.type === 'lr-call') {
            try { navigateTo('club'); } catch (x) { }
            if (C.inc && C.inc.cid === m.cid) { if (m.ans) accept(); }
            else { C.want = { cid: m.cid, from: m.from, ans: !!m.ans, t: Date.now() }; if (!C.svc) service(); }
        } else if (m.type === 'lr-open' && m.from) { if (C.fr[m.from]) dm(m.from); }
    });
    /* ================= photos, videos and files in chats =================
       Picked files are checked; photos are made lighter (longest side 2048 px); then everything goes up in 4 MB pieces to the
       LunaRise server, which keeps it in Google Drive. The chat message carries a tiny preview, so it shows at once. */
    const MEDIA_MAX = { img: 8 * 1048576, vid: 25 * 1048576, file: 25 * 1048576 };   // sent encrypted in 256 KB pieces
    const kindOf = (f) => (/^image\/(jpeg|png|webp|gif|avif|bmp)$/i.test(f.type) || /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name)) ? 'img' : (/^video\//i.test(f.type) || /\.(mp4|mov|webm|m4v|3gp|mkv)$/i.test(f.name)) ? 'vid' : 'file';
    const fmtSize = (n) => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
    const dImg = (id, w) => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 1280);
    const dImg2 = (id, w) => 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w' + (w || 1280);
    const dFile = (id) => 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id);
    const dView = (id) => 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
    const extOf = (n) => { const m = /\.([a-z0-9]{1,5})$/i.exec(n || ''); return m ? m[1].toUpperCase() : 'FILE'; };
    const MEDIA = { local: {}, msgs: {}, up: {} };
    const toB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
    const canvasBlob = (cv, type, q) => new Promise(res => cv.toBlob(b => res(b), type, q));

    /* ---------- picking ---------- */
    function attach() {
        if (!C.th) return toast('Open a chat with a friend to send files');
        if (!C.fr[C.th.u]) return toast('You need to be friends to send files');
        const ab = document.querySelector('#sc-comp .sc-att');
        const old = $('sc-attm'); if (old) { old.remove(); if (ab) ab.classList.remove('open'); return; }
        const comp = $('sc-comp'); if (!comp) return; if (ab) ab.classList.add('open');
        comp.insertAdjacentHTML('beforeend', `<div class="sc-attm" id="sc-attm" role="menu">
            <button type="button" role="menuitem" onclick="CLUB.pick('media')"><span class="sc-attic g">${I('image')}</span><span><b>Photo or video</b><small>From your gallery or camera</small></span></button>
            <button type="button" role="menuitem" onclick="CLUB.pick('file')"><span class="sc-attic b">${I('file')}</span><span><b>File</b><small>PDF, documents, anything up to 25 MB</small></span></button></div>`);
        setTimeout(() => document.addEventListener('pointerdown', function off(e) { const m = $('sc-attm'); if (m && !m.contains(e.target) && !e.target.closest('.sc-att')) { m.remove(); } if (!$('sc-attm')) { const b = document.querySelector('#sc-comp .sc-att'); if (b) b.classList.remove('open'); document.removeEventListener('pointerdown', off, true); } }, true), 0);
    }
    function pick(what) {
        const m = $('sc-attm'); if (m) m.remove(); const ab = document.querySelector('#sc-comp .sc-att'); if (ab) ab.classList.remove('open');
        let inp = $('sc-file'); if (inp) inp.remove();
        inp = document.createElement('input'); inp.type = 'file'; inp.id = 'sc-file'; inp.multiple = true; inp.hidden = true;
        inp.accept = what === 'media' ? 'image/*,video/*' : '*/*';
        inp.onchange = () => { const fs = Array.from(inp.files || []); inp.remove(); if (fs.length) mediaSheet(fs); };
        document.body.appendChild(inp); inp.click();
    }
    /* ---------- the "send these?" sheet ---------- */
    let PICK = [];
    function mediaSheet(files) {
        files = files.slice(0, 10);
        const bad = files.find(f => f.size > MEDIA_MAX[kindOf(f)]);
        if (bad) { const k = kindOf(bad); toast(`⚠ “${bad.name.slice(0, 40)}” is too big. Max ${MEDIA_MAX[k] / 1048576} MB for ${k === 'vid' ? 'videos' : k === 'img' ? 'photos' : 'files'}.`); files = files.filter(f => f !== bad); if (!files.length) return; }
        PICK.forEach(p => URL.revokeObjectURL(p.url)); PICK = files.map(f => ({ f, k: kindOf(f), url: URL.createObjectURL(f) }));
        const again = !!$('sc-msheet'); closeMediaSheet(true);
        const d = document.createElement('div'); d.className = 'sc-msheet' + (again ? ' in' : ''); d.id = 'sc-msheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Send files');
        const tile = (p, i) => p.k === 'img' ? `<div class="sc-mt"><img src="${p.url}" alt=""><button type="button" class="sc-mtx" onclick="CLUB.unpick(${i})" aria-label="Remove">${I('x')}</button></div>`
            : p.k === 'vid' ? `<div class="sc-mt"><video src="${p.url}#t=0.3" muted playsinline preload="metadata"></video><span class="sc-mplay sm">${I('play')}</span><button type="button" class="sc-mtx" onclick="CLUB.unpick(${i})" aria-label="Remove">${I('x')}</button></div>`
            : `<div class="sc-mt file"><span class="sc-mfic">${esc(extOf(p.f.name))}</span><b>${esc(p.f.name)}</b><small>${fmtSize(p.f.size)}</small><button type="button" class="sc-mtx" onclick="CLUB.unpick(${i})" aria-label="Remove">${I('x')}</button></div>`;
        const n = PICK.length, what = PICK.every(p => p.k === 'img') ? (n > 1 ? n + ' photos' : 'photo') : PICK.every(p => p.k === 'vid') ? (n > 1 ? n + ' videos' : 'video') : PICK.every(p => p.k === 'file') ? (n > 1 ? n + ' files' : 'file') : n + ' items';
        d.innerHTML = `<div class="sc-mbox"><header><button type="button" class="sc-icb" onclick="CLUB.closeMediaSheet()" aria-label="Cancel">${I('x')}</button><b>Send ${what}</b><span style="width:44px"></span></header>
            <div class="sc-mgrid${n === 1 ? ' one' : ''}">${PICK.map(tile).join('')}</div>
            <div class="sc-mcap"><textarea id="sc-mcap" rows="1" maxlength="600" placeholder="Add a caption…" oninput="this.style.height='auto';this.style.height=Math.min(110,this.scrollHeight)+'px'"></textarea><button type="button" class="sc-send" onclick="CLUB.sendPicked()" aria-label="Send">${I('send')}</button></div></div>`;
        document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
        d.addEventListener('click', e => { if (e.target === d) closeMediaSheet(); });
        d.addEventListener('keydown', e => { if (e.key === 'Escape') closeMediaSheet(); });
        setTimeout(() => { const c = $('sc-mcap'); if (c && matchMedia('(pointer:fine)').matches) c.focus(); }, 80);
    }
    function unpick(i) { if (!PICK[i]) return; const cap = ($('sc-mcap') || {}).value || '', rest = PICK.filter((x, j) => j !== i).map(x => x.f); PICK.forEach(x => URL.revokeObjectURL(x.url)); PICK = []; if (!rest.length) return closeMediaSheet(); mediaSheet(rest); const c = $('sc-mcap'); if (c) c.value = cap; }
    function closeMediaSheet(now) { const d = $('sc-msheet'); if (!d) return; d.id = ''; if (now === true) return d.remove(); d.classList.remove('in'); setTimeout(() => d.remove(), 250); }
    function sendPicked() {
        const cap = scrub((($('sc-mcap') || {}).value || '').trim()).slice(0, 600);
        const items = PICK.slice(); PICK = []; closeMediaSheet();
        items.forEach((p, i) => queue(p, i === items.length - 1 ? cap : ''));
    }

    /* ---------- getting a file ready: lighter photos, a preview frame for videos ---------- */
    async function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
    async function prepImg(p) {
        const im = await loadImg(p.url); const W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) throw new Error('img');
        const tiny = document.createElement('canvas'), ts = 24 / Math.max(W, H); tiny.width = Math.max(1, Math.round(W * ts)); tiny.height = Math.max(1, Math.round(H * ts));
        tiny.getContext('2d').drawImage(im, 0, 0, tiny.width, tiny.height);
        const th = tiny.toDataURL('image/jpeg', .6);
        let blob = p.f, mt = p.f.type || 'image/jpeg', w = W, h = H, name = p.f.name || 'photo.jpg';
        if (!/gif$/i.test(mt)) {
            const sc = Math.min(1, 2048 / Math.max(W, H)); w = Math.round(W * sc); h = Math.round(H * sc);
            const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
            const out = await canvasBlob(cv, 'image/jpeg', .86);
            if (out && (out.size < p.f.size || sc < 1 || !/jpe?g$/i.test(mt))) { blob = out; mt = 'image/jpeg'; name = name.replace(/\.[^.]+$/, '') + '.jpg'; }
        }
        return { blob, meta: { k: 'img', n: name.slice(0, 120), s: blob.size, mt, w, h, th } };
    }
    async function prepVid(p) {
        const meta = { k: 'vid', n: (p.f.name || 'video.mp4').slice(0, 120), s: p.f.size, mt: p.f.type || 'video/mp4' };
        try {
            const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = p.url;
            await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; setTimeout(rej, 8000); });
            meta.d = Math.round(v.duration || 0); meta.w = v.videoWidth; meta.h = v.videoHeight;
            v.currentTime = Math.min(.5, (v.duration || 1) / 3); await new Promise(res => { v.onseeked = res; setTimeout(res, 2500); });
            const sc = 320 / Math.max(v.videoWidth || 320, v.videoHeight || 320), cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round((v.videoWidth || 320) * sc)); cv.height = Math.max(1, Math.round((v.videoHeight || 180) * sc));
            cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); meta.th = cv.toDataURL('image/jpeg', .7);
            if (meta.th.length > 29000) meta.th = cv.toDataURL('image/jpeg', .45);
            if (meta.th.length > 29000) delete meta.th;
        } catch (e) { }
        return { blob: p.f, meta };
    }

    /* ---------- sending: a bubble with progress right away, the real message when the upload is done ---------- */
    let upChain = Promise.resolve();
    function queue(p, cap) {
        const th = C.th; if (!th || !C.db) return;
        const mid = C.db.ref('club/dm/' + th.cid + '/m').push().key, job = { mid, p, cap, th, cancel: false, prog: 0 };
        MEDIA.up[mid] = job; C.lastAuthor = null;
        const node = document.createElement('div'); node.className = 'sc-m me up media mk-' + p.k + (!cap && p.k !== 'file' ? ' bare' : ''); node.dataset.id = 'up-' + mid; node.dataset.u = C.uid; node.dataset.t = Date.now();
        node.innerHTML = `<div class="sc-b">${mediaHtml(mid, { k: p.k, id: '', n: p.f.name, s: p.f.size }, cap, p.url)}<span class="sc-meta"><time>${hhmm(Date.now())}</time></span></div>`;
        job.node = node; pushNode(node);
        upChain = upChain.then(() => run(job, node)).catch(() => { });
    }
    /* coming back to a chat while something is still sending: show its progress bubble again */
    function upsBack(th) {
        const b = $('sc-msgs'); if (!b) return;
        Object.values(MEDIA.up).forEach(j => { if (j.th.cid === th.cid && j.node && !b.contains(j.node)) pushNode(j.node); });
    }
    async function run(job, node) {
        const setP = (x) => { job.prog = x; const r = node.querySelector('.sc-upr'); if (r) { r.style.setProperty('--p', Math.max(.04, x).toFixed(3)); const t = r.querySelector('b'); if (t) t.textContent = Math.round(x * 100) + '%'; } };
        try {
            if (job.cancel) throw new Error('cancelled');
            const { blob, meta } = job.p.k === 'img' ? await prepImg(job.p).catch(() => ({ blob: job.p.f, meta: { k: 'file', n: job.p.f.name, s: job.p.f.size, mt: job.p.f.type || 'application/octet-stream' } }))
                : job.p.k === 'vid' ? await prepVid(job.p) : { blob: job.p.f, meta: { k: 'file', n: (job.p.f.name || 'file').slice(0, 120), s: job.p.f.size, mt: job.p.f.type || 'application/octet-stream' } };
            if (blob.size > MEDIA_MAX[meta.k]) throw new Error('file too big');
            setP(.03);
            meta.ch = await encUpload(job.th, job.mid, blob, (x) => setP(.03 + x * .95), () => job.cancel);
            const id = job.mid; meta.id = id; meta.e = 1; meta.s = blob.size; MEDIA.local[id] = job.p.url;
            if (job.cancel) throw new Error('cancelled');
            Object.keys(meta).forEach(k => meta[k] == null && delete meta[k]);
            const pv = meta.k === 'img' ? '📷 Photo' : meta.k === 'vid' ? '🎬 Video' : '📎 ' + meta.n;
            dropNode(node); delete MEDIA.up[job.mid];
            await sendDm(Object.assign({ f: meta }, job.cap ? { x: job.cap } : {}), job.cap ? pv + ' · ' + job.cap : pv, job.mid, job.th);
        } catch (e) {
            delete MEDIA.up[job.mid]; dropNode(node);
            const m = String(e && e.message || e);
            if (m === 'cancelled') return;
            if (m === 'nokey' && !job.waited) { job.waited = 1; OQM.push(job); outqWatch(job.th.u); return; }
            console.warn('[club media]', m);
            toast(await whyFail(m, job.p.f.name));
        }
    }
    /* why a file did not go: the server is asked how it is, so the message says what to fix */
    const SRV_OLD = '⚠ Photos and files need the new LunaRise alerts server. The site owner updates it once (new version + allowFiles).';
    const SRV_DRIVE = '⚠ The LunaRise server may not save files yet. The site owner runs allowFiles once in the script editor.';
    const SRV_FIX = '⚠ The LunaRise server needs the site owner: run allowFiles in the script editor, then deploy a new version.';
    async function whyFail(m, name) {
        const nm = '“' + String(name || 'file').slice(0, 30) + '”';
        if (m === 'nosrv') return '⚠ Sending files is not set up on the server yet';
        if (/too big/.test(m)) return '⚠ That file is too big';
        if (/too many/.test(m)) return '⚠ Too many files for now. Try again later.';
        if (/join|sign in/.test(m)) return '⚠ Join the Speaking Club first';
        if (!navigator.onLine) return '⚠ You are offline. ' + nm + ' was not sent.';
        if (/unknown op/.test(m)) return SRV_OLD;
        if (/drive 40[13]|authoriz|permission|DriveApp/i.test(m)) return SRV_DRIVE;
        try { const j = await srvCall({ op: 'hello' }, 15000); if (j.files === false) return SRV_DRIVE; }
        catch (x) { const xm = String(x && x.message || x); if (/unknown op/.test(xm)) return SRV_OLD; if (/^html/.test(xm)) return SRV_FIX; if (/^(net|timeout)/.test(xm)) return '⚠ The LunaRise server did not answer, so ' + nm + ' was not sent. Try again in a minute.'; }
        return '⚠ Could not send ' + nm + '. Try again. (' + m.slice(0, 48) + ')';
    }
    /* one request to the LunaRise server (Google Apps Script): clear errors for no network, a page instead of an answer, or a slow reply */
    async function srvCall(body, ms) {
        let cfg = await pushCfg(); if (!cfg || !cfg.server) { PUSH.cfg = null; cfg = await pushCfg(); }
        if (!cfg || !cfg.server) throw new Error('nosrv');
        const u = firebase.auth().currentUser; if (!u) throw new Error('join');
        const idToken = await u.getIdToken();
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 120000);
        let r; try { r = await fetch(cfg.server, { method: 'POST', body: JSON.stringify(Object.assign({ idToken }, body)), signal: ctl.signal }); }
        catch (e) { throw new Error(ctl.signal.aborted ? 'timeout' : 'net'); } finally { clearTimeout(to); }
        const j = await r.json().catch(() => null);
        if (!j) throw new Error('html ' + r.status);
        if (!j.ok) throw new Error(j.error || 'upload');
        return j;
    }
    function dropNode(node) { if (node && node.parentNode) node.parentNode.removeChild(node); C.buf = (C.buf || []).filter(n => n !== node); }
    function cancelUp(mid) { const j = MEDIA.up[mid]; if (j) { j.cancel = true; toast('Sending cancelled'); } }
    async function upload(blob, meta, prog, cancelled) {
        const call = (body) => srvCall(body, body.op === 'up_part' ? 150000 : 45000);
        let init = null;
        for (let t = 0; !init; t++) {
            try { init = await call({ op: 'up_init', k: meta.k, name: meta.n, mime: meta.mt, size: blob.size }); }
            catch (e) { if (t >= 2 || !/^(net|timeout)/.test(e.message) || cancelled()) throw e; await sleep(1500 * (t + 1)); }
        }
        const CH = init.chunk || 4194304; let at = 0, res = null, fails = 0;
        while (at < blob.size) {
            if (cancelled()) throw new Error('cancelled');
            const d = await toB64(blob.slice(at, Math.min(blob.size, at + CH)));
            try { res = await call({ op: 'up_part', up: init.up, at, d }); fails = 0; }
            catch (e) {
                // a weak connection: wait, ask Drive how much it already has, and carry on from there
                if (++fails > 4 || /expired|not your|too big|unknown op|authoriz/i.test(e.message)) throw e;
                await sleep(1500 * fails);
                try { const st = await call({ op: 'up_stat', up: init.up }); if (st.done) { res = st; break; } at = st.next; } catch (x) { }
                continue;
            }
            if (res.done) break;
            at = res.next; prog(Math.min(1, at / blob.size));
        }
        if (!res || !res.id) throw new Error('upload');
        prog(1); return res.id;
    }

    /* ---------- in the chat ---------- */
    function mediaHtml(mid, f, x, local) {
        const id = f.id || '', ar = f.w && f.h ? Math.max(.5, Math.min(2, f.w / f.h)) : 1;
        const up = !id ? `<span class="sc-upr" style="--p:.04"><button type="button" onclick="CLUB.cancelUp('${jq(mid)}')" aria-label="Cancel sending">${I('x')}</button><b>0%</b></span>` : '';
        const cap = x ? `<p class="sc-mcapt">${esc(scrub(x)).replace(/\n/g, '<br>')}</p>` : '';
        const src = local || MEDIA.local[id];
        if (f.k === 'img') {
            const fth = safeImg(f.th), th = fth ? ` style="--ar:${ar.toFixed(3)};background-image:url('${fth}')"` : ` style="--ar:${ar.toFixed(3)}"`;
            const img = src ? `<img src="${src}" alt=""${f.w ? '' : ` onload="this.parentNode.style.setProperty('--ar',Math.max(.5,Math.min(2,this.naturalWidth/this.naturalHeight)).toFixed(3))"`}>` : '';
            if (id && f.e) return `<button type="button" class="sc-mimg${src ? '' : ' loading'}"${th}${src ? '' : ` data-emid="${esc(mid)}"`} onclick="CLUB.viewMedia('${jq(mid)}')" aria-label="Open photo">${img}</button>${cap}`;
            if (id) return `<div class="sc-mimg fail"${th}></div>${cap}`;
            return id ? `<button type="button" class="sc-mimg"${th} onclick="CLUB.viewMedia('${jq(mid)}')" aria-label="Open photo">${img}</button>${cap}` : `<div class="sc-mimg"${th}>${img}${up}</div>${cap}`;
        }
        if (f.k === 'vid') {
            const poster = safeImg(f.th);
            const st = ` style="--ar:${ar.toFixed(3)}${poster ? `;background-image:url('${poster}')` : ''}"`, inner = (!poster && src ? `<video src="${src}#t=0.3" muted playsinline preload="metadata"${f.w ? '' : ` onloadedmetadata="this.videoWidth&&this.parentNode.style.setProperty('--ar',Math.max(.5,Math.min(2,this.videoWidth/this.videoHeight)).toFixed(3))"`}></video>` : '') + (f.d ? `<span class="sc-mdur">${dur(f.d)}</span>` : '');
            return id ? `<button type="button" class="sc-mvid"${st} onclick="CLUB.viewMedia('${jq(mid)}')" aria-label="Play video">${inner}<span class="sc-mplay">${I('play')}</span></button>${cap}` : `<div class="sc-mvid"${st}>${inner}${up}</div>${cap}`;
        }
        const name = esc(f.n || 'File');
        return (id ? `<button type="button" class="sc-mfile" onclick="CLUB.dlMedia('${jq(mid)}')">` : `<div class="sc-mfile">`) +
            `<span class="sc-mfic">${esc(extOf(f.n))}</span><span class="sc-mfn"><b>${name}</b><small>${f.s ? fmtSize(Number(f.s) || 0) : ''}</small></span>${id ? `<span class="sc-mdl">${I('down')}</span>` : up}` + (id ? '</button>' : '</div>') + cap;
    }
    /* ---------- full screen: photo viewer and video player ---------- */
    function viewMedia(mid) {
        const m = MEDIA.msgs[mid]; if (!m || !m.f || !m.f.id) return;
        if (m.f.e && !MEDIA.local[m.f.id]) { toast('🔓 Decrypting…'); mediaBlobUrl(mid).then(() => viewMedia(mid), () => toast('⚠ Could not open this file')); return; }
        const f = m.f, id = f.id, local = MEDIA.local[id];
        closeViewer();
        const d = document.createElement('div'); d.className = 'sc-lb'; d.id = 'sc-lb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', f.k === 'vid' ? 'Video' : 'Photo');
        const body = f.k === 'img'
            ? `<img src="${local || dImg(id, 2048)}" alt="Photo" onerror="this.onerror=null;this.src='${jq(dImg2(id, 2048))}'">`
            : `<video src="${local || dFile(id)}" controls autoplay playsinline ${safeImg(f.th) ? `poster="${safeImg(f.th)}"` : ''} onerror="CLUB.vidFail()"></video><div class="sc-lbfail" hidden><p>This video can’t play here.</p><button type="button" class="sc-btn" onclick="CLUB.dlMedia('${jq(mid)}')">Save video</button></div>`;
        d.innerHTML = `<div class="sc-lbtop"><button type="button" class="sc-icb" onclick="CLUB.closeViewer()" aria-label="Close">${I('x')}</button><span>${m.x ? esc(scrub(m.x)).slice(0, 80) : ''}</span><button type="button" class="sc-icb" onclick="CLUB.dlMedia('${jq(mid)}')" aria-label="Save">${I('down')}</button></div><div class="sc-lbbody">${body}</div>`;
        document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
        d.addEventListener('click', e => { if (e.target.classList.contains('sc-lbbody')) closeViewer(); });
        document.addEventListener('keydown', lbKey);
        try { history.pushState({ lb: 1 }, ''); } catch (e) { }
    }
    /* Drive sometimes needs a few seconds to make a preview of a new photo: try the other address, then try again a bit later */
    function imgFail(im, id) {
        const n = +(im.dataset.n || 0) + 1; im.dataset.n = n;
        if (n === 1) { im.src = dImg2(id, 720); return; }
        if (n <= 3) { setTimeout(() => { if (im.isConnected) im.src = dImg(id, 720) + '&r=' + n; }, 4000 * n); return; }
        const b = im.closest('.sc-mimg'); im.remove(); if (b) b.classList.add('fail');
    }
    function lbKey(e) { if (e.key === 'Escape') closeViewer(); }
    function vidFail() { const f = document.querySelector('#sc-lb .sc-lbfail'); if (f) f.hidden = false; const v = document.querySelector('#sc-lb video'); if (v) v.style.display = 'none'; }
    function closeViewer(fromPop) {
        const d = $('sc-lb'); if (!d) return; d.id = ''; document.removeEventListener('keydown', lbKey);
        const v = d.querySelector('video'); if (v) { try { v.pause(); } catch (e) { } v.removeAttribute('src'); }
        d.classList.remove('in'); setTimeout(() => d.remove(), 220);
        if (!fromPop) { try { if (history.state && history.state.lb) history.back(); } catch (e) { } }
    }
    addEventListener('popstate', () => { if ($('sc-lb')) closeViewer(true); });

    /* paste a picture into the message box, or drop files on the chat */
    document.addEventListener('paste', e => {
        if (!e.target || e.target.id !== 'sc-x' || !C.th || !C.fr[C.th.u] || !$('sc-comp') || !$('sc-comp').querySelector('.sc-att')) return;
        const fs = Array.from((e.clipboardData && e.clipboardData.files) || []); if (!fs.length) return;
        e.preventDefault(); mediaSheet(fs);
    });
    document.addEventListener('dragover', e => { const t = e.target.closest && e.target.closest('.sc-dm'); if (t && t.querySelector('.sc-att') && Array.from(e.dataTransfer.types || []).includes('Files')) { e.preventDefault(); t.classList.add('drop'); } });
    document.addEventListener('dragleave', e => { const t = e.target.closest && e.target.closest('.sc-dm'); if (t && !t.contains(e.relatedTarget)) t.classList.remove('drop'); });
    document.addEventListener('drop', e => { const t = e.target.closest && e.target.closest('.sc-dm'); if (!t || !t.querySelector('.sc-att')) return; t.classList.remove('drop'); const fs = Array.from(e.dataTransfer.files || []); if (!fs.length) return; e.preventDefault(); mediaSheet(fs); });

    /* ================= AI in chats: better English before you send, a friend's message in your language =================
       The strongest model answers (GPT-4o through the LunaRise AI server, a lighter one if it is busy). Nothing is sent
       for you: you see the better sentence and choose. */
    const aiOk = () => { try { return typeof lrAIFetch === 'function' && (typeof aiReady !== 'function' || aiReady()); } catch (e) { return false; } };
    /* the learner's own language: the AI Tutor language, or the phone's language when that one is English */
    /*−*/
    function trWanted() { return myLang() !== 'en'; }
    const langName = (c) => { try { return typeof trL === 'function' ? trL(c).n : c; } catch (e) { return c; } };
    async function aiJson(sys, user, model) {
        const body = { model: model || 'gpt-4o', temperature: .2, max_tokens: 400, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] };
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
        try {
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (typeof aiKey === 'function' ? aiKey() : '') }, body: JSON.stringify(body) });
            if (!r.ok) throw new Error('ai ' + r.status);
            const j = await r.json(), t = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = t.match(/\{[\s\S]*\}/);
            return m ? JSON.parse(m[0]) : null;
        } finally { clearTimeout(to); }
    }
    /* which words changed: a small word-by-word comparison, so the new words light up */
    function marked(a, b) {
        const A = String(a).split(/(\s+)/), B = String(b).split(/(\s+)/), n = A.length, m = B.length;
        if (n * m > 40000) return esc(b);
        const k = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
        const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
        for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = k(A[i]) === k(B[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
        let i = 0, j = 0, o = '';
        while (j < m) { if (i < n && k(A[i]) === k(B[j])) { o += esc(B[j]); i++; j++; } else if (i < n && L[i + 1][j] >= L[i][j + 1]) i++; else { o += /^\s+$/.test(B[j]) ? B[j] : `<mark>${esc(B[j])}</mark>`; j++; } }
        return o;
    }
    async function fix() {
        const inp = $('sc-x'); if (!inp || inp.disabled) return; const t = inp.value.trim();
        if (!t) return ideas();
        if (!aiOk()) return toast('AI is not available right now');
        if (C.fixing) return; C.fixing = 1; const b = $('sc-fixb'); if (b) b.classList.add('busy');
        const L = myLang(), tipLang = L === 'en' ? 'simple English' : langName(L);
        const sys = 'You help an English learner write a chat message to a friend. Rewrite it in correct, natural, friendly English. Keep the meaning, the tone, the emojis and about the same length. Do not answer the message and do not add anything new. If it is already correct and natural, return it unchanged with "ok": true. Reply with JSON only: {"better": "...", "ok": true|false, "tip": "one short sentence in ' + tipLang + ' that explains the main correction (empty if ok)"}';
        let res = null;
        try { res = await aiJson(sys, t); } catch (e) { try { res = await aiJson(sys, t, 'gpt-4o-mini'); } catch (x) { } }
        C.fixing = 0; if (b) b.classList.remove('busy');
        if (!res || typeof res.better !== 'string' || !res.better.trim()) return toast('⚠ AI could not answer. Try again in a moment.');
        const better = scrub(res.better.trim()).slice(0, +(inp.getAttribute('maxlength') || 600));
        if (res.ok || better === t) { toast('✅ Your English is already good. Send it!'); return; }
        showFix(t, better, String(res.tip || '').slice(0, 220));
    }
    function showFix(orig, better, tip) {
        hideFix(); const f = $('sc-comp'); if (!f) return;
        const d = document.createElement('div'); d.className = 'sc-fix'; d.id = 'sc-fix'; d.setAttribute('role', 'status');
        d.innerHTML = `<div class="sc-fix-h">${I('wand')}<b>Better English</b><button type="button" class="sc-fix-x" onclick="CLUB.hideFix()" aria-label="Close">${I('x')}</button></div>
            <p class="sc-fix-t">${marked(orig, better)}</p>${tip ? `<small>${esc(tip)}</small>` : ''}
            <div class="sc-fix-a"><button type="button" class="sc-btn sm" onclick="CLUB.useFix()">${I('check')}Use it</button><button type="button" class="sc-btn sm ghost" onclick="CLUB.hideFix()">Keep mine</button></div>`;
        d.dataset.t = better; f.parentNode.insertBefore(d, f); requestAnimationFrame(() => d.classList.add('in'));
        const box = $('sc-msgs'); if (box) box.scrollTop = box.scrollHeight;
    }
    function hideFix() { const d = $('sc-fix'); if (d) d.remove(); }
    /* nothing written yet: three natural ways to answer, from what was said last */
    async function ideas() {
        const inp = $('sc-x'); if (!inp) return;
        const said = [...document.querySelectorAll('#sc-msgs .sc-m')].slice(-8).map(m => { const p = m.querySelector('.sc-b > p'); return p ? (m.classList.contains('me') ? 'Me: ' : 'Them: ') + p.textContent.trim().slice(0, 200) : ''; }).filter(Boolean);
        if (!aiOk()) return toast('AI is not available right now');
        if (C.fixing) return; C.fixing = 1; const b = $('sc-fixb'); if (b) b.classList.add('busy');
        const lv = (C.me && C.me.l) || 'B1';
        const sys = 'You help an English learner (level ' + lv + ') chat with a new friend from another country. Suggest 3 different short, friendly, natural messages they could send next (max 18 words each, simple ' + lv + ' English, one may ask a question). ' + (said.length ? 'Answer the last message from "Them" if there is one.' : 'It is the start of the chat: suggest openers.') + ' Reply with JSON only: {"ideas": ["...", "...", "..."]}';
        let res = null;
        try { res = await aiJson(sys, said.join('\n') || '(no messages yet)'); } catch (e) { try { res = await aiJson(sys, said.join('\n') || '(no messages yet)', 'gpt-4o-mini'); } catch (x) { } }
        C.fixing = 0; if (b) b.classList.remove('busy');
        const list = res && Array.isArray(res.ideas) ? res.ideas.map(x => scrub(String(x)).trim()).filter(Boolean).slice(0, 3) : [];
        if (!list.length) return toast('⚠ AI could not answer. Try again in a moment.');
        hideFix(); const f = $('sc-comp'); if (!f) return;
        const d = document.createElement('div'); d.className = 'sc-fix sc-ideas'; d.id = 'sc-fix';
        d.innerHTML = `<div class="sc-fix-h">${I('sparkle')}<b>${said.length ? 'Ideas for your reply' : 'Ways to start'}</b><button type="button" class="sc-fix-x" onclick="CLUB.hideFix()" aria-label="Close">${I('x')}</button></div><div class="sc-idl">${list.map((x, i) => `<button type="button" class="sc-idea" onclick="CLUB.useIdea(${i})">${esc(x)}</button>`).join('')}</div>`;
        d._ideas = list; f.parentNode.insertBefore(d, f); requestAnimationFrame(() => d.classList.add('in'));
        const box = $('sc-msgs'); if (box) box.scrollTop = box.scrollHeight;
    }
    function useIdea(i) { const d = $('sc-fix'), inp = $('sc-x'); if (!d || !inp || !d._ideas) return; inp.value = d._ideas[i] || ''; grow(inp); hideFix(); inp.focus(); vib(8); }
    function useFix() { const d = $('sc-fix'), inp = $('sc-x'); if (!d || !inp) return; inp.value = d.dataset.t || inp.value; grow(inp); hideFix(); inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { } vib(8); }
    /* translate a message you received: free and instant, with AI as the back-up */
    const TRC = new Map();
    async function trText(t, L) {
        const k = L + '|' + t; if (TRC.has(k)) return TRC.get(k);
        let out = '';
        try {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 7000);
            const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' + encodeURIComponent(L) + '&dt=t&q=' + encodeURIComponent(t), { signal: ctl.signal }); clearTimeout(to);
            const d = await r.json(); out = ((d && d[0]) || []).map(x => x && x[0] || '').join('').trim();
        } catch (e) { }
        if (!out && aiOk()) { try { const j = await aiJson('Translate the chat message into ' + langName(L) + '. Reply with JSON only: {"t": "the translation"}', t, 'gpt-4o-mini'); out = j && j.t ? String(j.t) : ''; } catch (e) { } }
        if (out) TRC.set(k, out); return out;
    }
    /*−*/

    /* ================= calls: voice for everyone, video with friends (WebRTC; signalling through the database) =================
       A friend call always carries a video line, so either side can turn the camera on or off at any moment without
       re-dialling. A small data channel tells the other side when a camera goes on or off, and carries emoji reactions.
       Random partners talk by voice only. */
    function callAllowed(u) {
        if (isBlocked(u)) return { ok: false, why: 'Blocked' };
        if (!isOn(u) && !(C.fr[u] && uinfo(u).pa === 1 && PUSH.cfg && PUSH.cfg.server)) return { ok: false, why: 'Offline' };
        if (busy(u)) return { ok: false, why: 'In a call' };
        const p = uinfo(u); if (p.w === 'friends' && !C.fr[u]) return { ok: false, why: 'Friends only' };
        return { ok: true };
    }
    async function getMic() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nomic');
        try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: { ideal: true }, noiseSuppression: { ideal: true }, autoGainControl: { ideal: true }, channelCount: { ideal: 1 }, sampleRate: { ideal: 48000 } } }); }
        catch (e) { if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) throw e; return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    }
    /* the camera: HD where the phone can take it, a lighter picture on slow phones; smooth motion first */
    const weakDev = () => document.documentElement.classList.contains('lite') && (navigator.hardwareConcurrency || 8) <= 4;
    async function getCam(facing) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
        const w = weakDev(), v = { facingMode: { ideal: facing || 'user' }, width: { ideal: w ? 640 : 1280 }, height: { ideal: w ? 480 : 720 }, frameRate: { ideal: 30, max: 30 } };
        let s;
        try { s = await navigator.mediaDevices.getUserMedia({ video: v }); }
        catch (e) { if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) throw e; s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing || 'user' } }); }
        const t = s.getVideoTracks()[0]; if (t) { try { t.contentHint = 'motion'; } catch (e) { } }
        return s;
    }
    let camCount = -1;
    function countCams() { try { navigator.mediaDevices.enumerateDevices().then(ds => { camCount = ds.filter(d => d.kind === 'videoinput').length; paintCall(); }).catch(() => { }); } catch (e) { } }
    let VAC = null;
    function vac() { try { VAC = VAC || new (window.AudioContext || window.webkitAudioContext)(); if (VAC.state === 'suspended') VAC.resume(); } catch (e) { VAC = null; } return VAC; }
    const rtcRef = (cid) => C.db.ref('club/calls/' + cid + '/rtc');
    const canVideo = (u, kind) => kind === 'direct' && !!C.fr[u];
    function newCall(o) {
        C.vc = Object.assign({ seen: {}, pend: [], st: 'ringing', muted: false, spk: lsGet(LSSPK, 0) === 1, howlN: 0, howlBin: -1, vx: false, vid: false, cam: null, facing: 'user', rcam: false, rvMuted: true, peerVer: 0, net: 0 }, o);
        presence(); vac(); showCall(); return C.vc;
    }
    async function callU(u, video) {
        closeSheet(); if (!u) return; if (!quotaOk()) return; if (!C.db) { await enter(); if (!C.db) return; }
        if (C.vc) return maxCall();
        if (C.vr) return toast('🎙️ Leave the voice room first');
        if (C.pair && !C.pair.ended && C.pair.peer.uid === u) return callPair();
        await ensureUser(u, true);
        const can = callAllowed(u); if (!can.ok) return toast(can.why === 'Offline' ? (uinfo(u).n || 'They') + (C.fr[u] && uinfo(u).pa !== 1 ? ' is offline, and their phone can’t ring yet: they haven’t allowed notifications in LunaRise' : ' is offline right now') : can.why === 'In a call' ? (uinfo(u).n || 'They') + ' is in another call' : can.why === 'Friends only' ? (uinfo(u).n || 'This learner') + ' only takes calls from friends' : 'You cannot call this learner');
        if (video && !C.fr[u]) { video = false; toast('📹 Video calls are for friends — calling by voice'); }
        let mic; try { mic = await getMic(); } catch (e) { return toast('⚠ Allow microphone access to make a call'); }
        let cam = null; if (video) { try { cam = await getCam('user'); } catch (e) { toast('📷 The camera is blocked — calling by voice. Allow the camera to use video.'); } }
        const p = uinfo(u), cid = C.db.ref('club/calls').push().key;
        const r = newCall({ cid, kind: 'direct', peer: { uid: u, n: p.n, c: p.c }, role: 'caller', mic, vx: canVideo(u, 'direct'), cam, vid: !!cam, wantV: !!cam });
        if (cam) paintVideo();
        try {
            await C.db.ref('club/calls/' + cid).set({ meta: { a: u, b: C.uid, t: C.TS, an: String(p.n || 'Learner').slice(0, 24), ac: String(p.c || 'ZZ').slice(0, 3), al: String(p.l || '').slice(0, 6), bn: C.me.n, bc: C.me.c, bl: C.me.l }, rtc: { req: C.uid, t: C.TS } });
            C.db.ref('club/calls/' + cid + '/rtc/hang').onDisconnect().set(C.uid).catch(() => { });
        } catch (e) { if (denied(e)) permWarn('calls'); endCallLocal('failed'); return; }
        try { await C.db.ref('club/ring/' + u).set({ cid, f: C.uid, n: C.me.n, c: C.me.c, t: C.TS }); C.db.ref('club/ring/' + u).onDisconnect().remove().catch(() => { }); r.ringing = true; }
        catch (e) { try { await C.db.ref('club/calls/' + cid).remove(); } catch (x) { } endCallLocal(denied(e) ? 'busy' : 'failed'); return; }
        if (C.vc !== r) return;
        listenRtc(r); ringBackLoop(r);
        // friends with call alerts get a ringing alert on their phone, even if LunaRise is closed there
        if (C.fr[u]) {
            const alert = () => {
                if (C.vc !== r || r.st !== 'ringing' || r.saw || r.pushed) return; r.pushed = true;
                pushCall('ring', { to: u, cid }).then(x => {
                    if (C.vc !== r) return;
                    if (x && x.ok && !x.sent) { if (!r.saw && r.st === 'ringing') toast('📵 ' + (p.n || 'Their') + (p.n ? '’s' : '') + ' phone can’t ring: they haven’t allowed notifications in LunaRise yet'); return; }
                    if (!(x && x.ok && x.sent)) return;
                    if (r.saw) pushCall('cancel', { to: u, cid, why: 'answered' }); else { r.alerted = true; paintCall(); }
                });
            };
            if (isOn(u)) setTimeout(alert, 3500); else alert();
        }
        r.to = setTimeout(() => { if (C.vc === r && r.st === 'ringing') { hangup('noanswer'); } }, uinfo(u).pa === 1 ? 58000 : 40000);
    }
    const vcall = (u) => callU(u, true);
    async function callPair() {
        if (!C.pair || C.pair.ended) return; if (C.vc) return maxCall(); if (!quotaOk()) return;
        let mic; try { mic = await getMic(); } catch (e) { return toast('⚠ Allow microphone access to make a voice call'); }
        if (!C.pair) { mic.getTracks().forEach(t => t.stop()); return; }
        const p = C.pair.peer, r = newCall({ cid: C.pair.cid, kind: 'pair', peer: { uid: p.uid, n: p.n, c: p.c }, role: 'caller', mic });
        try { await rtcRef(r.cid).set({ req: C.uid, t: C.TS }); } catch (e) { endCallLocal('failed'); return toast('⚠ Could not start the call'); }
        listenRtc(r); ringBackLoop(r); if (C.v === 'pair') sysMsg('Calling ' + p.n + '…');
        r.to = setTimeout(() => { if (C.vc === r && r.st === 'ringing') hangup('noanswer'); }, 40000);
    }
    function ringBackLoop(r) { const tick = () => { if (C.vc !== r || r.st !== 'ringing') return; ringBack(); r.rb = setTimeout(tick, 3200); }; r.rb = setTimeout(tick, 400); }
    /* call set-up (network addresses and the call's own encryption fingerprints) is sealed too, so nobody can sit in the middle of a call */
    const rtcSeal = (r, id, str) => sealStr(r.peer.uid, 'rtc|' + r.cid, id, str);
    const rtcOpen = (r, id, v) => openStr(r.peer.uid, 'rtc|' + r.cid, id, r.peer.uid, v);
    function listenRtc(r) { r.sub = listen(rtcRef(r.cid), 'value', s => rtcOnValue(r, s.val() || {})); }
    function rtcOnValue(r, v) {
        if (C.vc !== r) return;
        if (v.hang && v.hang !== C.uid) { endCallLocal(r.st === 'live' ? 'ended' : r.role === 'caller' ? (v.busy ? 'busy' : 'declined') : 'cancelled'); return; }
        if (r.role === 'caller' && v.seen && !r.saw) { r.saw = 1; if (r.alerted) { r.alerted = false; pushCall('cancel', { to: r.peer.uid, cid: r.cid, why: 'answered' }); paintCall(); } }
        if (r.role === 'caller' && v.acc && !r.pc) { r.st = 'connecting'; if (r.ringing) { C.db.ref('club/ring/' + r.peer.uid).onDisconnect().cancel().catch(() => { }); r.ringing = false; } if (r.alerted) { r.alerted = false; pushCall('cancel', { to: r.peer.uid, cid: r.cid, why: 'answered' }); } paintCall(); makeOffer(r); }
        if (r.role === 'callee' && v.offer && !r.gotOffer && r.pc) { r.gotOffer = true; rtcOpen(r, 'offer', v.offer).then(x => takeOffer(r, JSON.parse(x))).catch(e => { console.warn('[rtc]', e); hangup('failed'); }); }
        if (r.role === 'caller' && v.answer && !r.gotAns && r.pc) { r.gotAns = true; rtcOpen(r, 'answer', v.answer).then(x => r.pc.setRemoteDescription(JSON.parse(x))).then(() => flush(r)).catch(e => { console.warn('[rtc]', e); hangup('failed'); }); }
        const theirs = r.role === 'caller' ? v.cb : v.ca;
        if (theirs) Object.keys(theirs).sort().forEach(k => { if (!r.seen[k]) { r.seen[k] = 1; rtcOpen(r, 'ice', theirs[k]).then(x => addCand(r, JSON.parse(x))).catch(() => { delete r.seen[k]; }); } });
    }
    /* clearer voice: mono Opus with error correction and a steady bitrate */
    function tuneOpus(sdp) {
        const m = sdp.match(/a=rtpmap:(\d+) opus\/48000/i); if (!m) return sdp; const pt = m[1];
        const want = { minptime: '10', useinbandfec: '1', usedtx: '0', stereo: '0', 'sprop-stereo': '0', maxaveragebitrate: '40000', maxplaybackrate: '48000' };
        const re = new RegExp('a=fmtp:' + pt + ' ([^\\r\\n]*)');
        if (re.test(sdp)) return sdp.replace(re, (all, p) => { const kv = {}; p.split(';').forEach(x => { const [k, v] = x.trim().split('='); if (k) kv[k] = v; }); Object.assign(kv, want); return 'a=fmtp:' + pt + ' ' + Object.entries(kv).map(([k, v]) => k + '=' + v).join(';'); });
        return sdp.replace(new RegExp('(a=rtpmap:' + pt + ' opus/48000[^\\r\\n]*\\r?\\n)', 'i'), '$1a=fmtp:' + pt + ' ' + Object.entries(want).map(([k, v]) => k + '=' + v).join(';') + '\r\n');
    }
    /* video codecs: the phone's own hardware encoder first (H.264: smooth, cool, light on the battery), then VP8, VP9, AV1 */
    function prefCodecs(t) {
        try {
            if (!t || !t.setCodecPreferences || !window.RTCRtpReceiver || !RTCRtpReceiver.getCapabilities) return;
            const cs = (RTCRtpReceiver.getCapabilities('video') || {}).codecs || []; if (!cs.length) return;
            const rank = c => /h264/i.test(c.mimeType) ? (/packetization-mode=1/.test(c.sdpFmtpLine || '') ? (/profile-level-id=42e0/.test(c.sdpFmtpLine || '') ? 0 : 1) : 2) : /vp8/i.test(c.mimeType) ? 3 : /vp9/i.test(c.mimeType) ? 4 : /av1/i.test(c.mimeType) ? 5 : 9;
            t.setCodecPreferences(cs.slice().sort((a, b) => rank(a) - rank(b)));
        } catch (e) { }
    }
    function tuneVideo(r) {
        try {
            const s = r.vt && r.vt.sender; if (!s || !s.track) return; const p = s.getParameters(); if (!p.encodings || !p.encodings.length) return;
            p.encodings[0].maxBitrate = weakDev() ? 700000 : 1600000; p.encodings[0].maxFramerate = 30; p.encodings[0].priority = 'medium';
            p.degradationPreference = 'balanced'; s.setParameters(p).catch(() => { });
        } catch (e) { }
    }
    function makePc(r) {
        const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS.concat(Array.isArray(LR_TURN) ? LR_TURN : [], iceExtra()), bundlePolicy: 'max-bundle' });
        r.pc = pc; r.mic.getTracks().forEach(t => pc.addTrack(t, r.mic));
        if (r.role === 'caller') {
            if (r.vx) { try { r.vt = pc.addTransceiver('video', { direction: 'sendrecv', streams: [r.mic] }); prefCodecs(r.vt); if (r.cam) r.vt.sender.replaceTrack(r.cam.getVideoTracks()[0]).catch(() => { }); } catch (e) { r.vt = null; } }
            try { dcAttach(r, pc.createDataChannel('ctl', { ordered: true })); } catch (e) { }
        }
        pc.ondatachannel = (e) => { if (e.channel && e.channel.label === 'ctl' && C.vc === r) dcAttach(r, e.channel); };
        pc.onicecandidate = (e) => { if (e.candidate && C.vc === r) rtcSeal(r, 'ice', JSON.stringify(e.candidate)).then(x => rtcRef(r.cid).child(r.role === 'caller' ? 'ca' : 'cb').push(x)).catch(() => { }); };
        pc.ontrack = (e) => {
            if (C.vc !== r) return;
            if (e.track.kind === 'video') {
                if (!r.vx) return;   // video only between friends
                r.rvt = e.track; r.rvMuted = e.track.muted;
                e.track.onmute = () => { r.rvMuted = true; paintVideo(); }; e.track.onunmute = () => { r.rvMuted = false; paintVideo(); };
                paintVideo(); return;
            }
            let a = $('sc-audio'); if (!a) { a = document.createElement('audio'); a.id = 'sc-audio'; a.autoplay = true; a.setAttribute('playsinline', ''); document.body.appendChild(a); }
            a.srcObject = new MediaStream([e.track]); a.volume = 1; a.muted = false; a.play().catch(() => { });
            spkOff(r); if (r.spk) applySpk(r);
            guard(r, a.srcObject);
        };
        pc.onconnectionstatechange = () => {
            if (C.vc !== r) return; const s = pc.connectionState;
            if (s === 'connected' && r.st !== 'live') {
                if (C.auto && r.peer && r.peer.uid === C.auto.u) C.auto = null; if (C.v === 'search') { try { stopSearch(); C.v = 'shell'; render(); } catch (e) { } }
                r.st = 'live'; r.t0 = Date.now(); meterStart(r); clearTimeout(r.fail); clearTimeout(r.rb); paintCall(); vib(30); boostSender(r); tuneVideo(r); netWatch(r);
                if (r.kind === 'pair' && C.v === 'pair') sysMsg('Voice call connected 🎙️'); tipOnce();
                // a friend on an older LunaRise answers without the little control line: video then stays off
                if (r.vx) r.hiT = setTimeout(() => { if (C.vc === r && r.peerVer === 0) { r.peerVer = -1; if (r.vid) { camOff(r); toast('📹 ' + (r.peer.n || 'Your friend') + ' needs to update LunaRise to see video'); } paintCall(); } }, 5000);
            }
            if (s === 'disconnected' && r.st === 'live') { r.recon = true; paintCall(); r.dc0 = setTimeout(() => { if (C.vc === r && pc.connectionState !== 'connected') endCallLocal('lost'); }, 12000); }
            if (s === 'connected') { clearTimeout(r.dc0); if (r.recon) { r.recon = false; paintCall(); } }
            if (s === 'failed') endCallLocal('failed');
        };
        r.fail = setTimeout(() => { if (C.vc === r && r.st !== 'live') endCallLocal('failed'); }, 30000);
        return pc;
    }
    function boostSender(r) { try { r.pc.getSenders().forEach(s => { if (!s.track || s.track.kind !== 'audio') return; const p = s.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = 40000; p.encodings[0].priority = 'high'; p.encodings[0].networkPriority = 'high'; s.setParameters(p).catch(() => { }); }); } catch (e) { } }
    async function makeOffer(r) { try { const pc = makePc(r); const o = await pc.createOffer({ offerToReceiveAudio: true }); o.sdp = tuneOpus(o.sdp); await pc.setLocalDescription(o); await rtcRef(r.cid).update({ offer: await rtcSeal(r, 'offer', JSON.stringify(pc.localDescription)) }); } catch (e) { console.warn(e); hangup('failed'); } }
    async function takeOffer(r, o) {
        try {
            const pc = r.pc; await pc.setRemoteDescription(o);
            if (r.vx) {
                const t = pc.getTransceivers().find(x => x.receiver && x.receiver.track && x.receiver.track.kind === 'video');
                if (t) { r.vt = t; try { t.direction = 'sendrecv'; } catch (e) { } try { if (t.sender.setStreams) t.sender.setStreams(r.mic); } catch (e) { } prefCodecs(t); if (r.cam) await t.sender.replaceTrack(r.cam.getVideoTracks()[0]).catch(() => { }); }
                else { r.peerVer = -1; if (r.vid) camOff(r); }
            }
            const a = await pc.createAnswer(); a.sdp = tuneOpus(a.sdp); await pc.setLocalDescription(a); await rtcRef(r.cid).update({ answer: await rtcSeal(r, 'answer', JSON.stringify(pc.localDescription)) }); flush(r); paintCall();
        } catch (e) { console.warn(e); hangup('failed'); }
    }
    function addCand(r, c) { if (r.pc && r.pc.remoteDescription) r.pc.addIceCandidate(c).catch(() => { }); else r.pend.push(c); }
    function flush(r) { if (!r.pc) return; r.pend.splice(0).forEach(c => r.pc.addIceCandidate(c).catch(() => { })); }
    /* the little control line between the two phones: camera on/off and emoji reactions */
    const REACT = ['👍', '😂', '❤️', '👏', '😮', '🎉'];
    function dcAttach(r, ch) {
        r.dc = ch;
        const hi = () => dcSend(r, { t: 'hi', v: 2, cam: !!r.vid, away: !!document.hidden });
        ch.onopen = hi; if (ch.readyState === 'open') hi();
        ch.onmessage = (e) => { let m = null; try { m = JSON.parse(e.data); } catch (x) { } if (m && C.vc === r) dcOn(r, m); };
    }
    function dcSend(r, m) { try { if (r && r.dc && r.dc.readyState === 'open') r.dc.send(JSON.stringify(m)); } catch (e) { } }
    function dcOn(r, m) {
        if (m.t === 'hi') { const was = r.peerVer; r.peerVer = 1; clearTimeout(r.hiT); r.rcam = !!m.cam; r.raway = !!m.away; paintVideo(); if (was !== 1) paintCall(); }
        else if (m.t === 'cam') {
            const on = !!m.on, was = r.rcam; r.rcam = on; r.raway = !!m.away; paintVideo();
            if (on && !was && !r.vid && r.vx && !r.askedCam) { r.askedCam = 1; callTip(`${I('video')}<span>${esc(r.peer.n || 'Your friend')} turned on the camera.</span><button type="button" onclick="CLUB.cam()">Turn on mine</button>`, 7000); }
        }
        else if (m.t === 'rx' && REACT.includes(m.e)) floatReact(m.e, false);
    }
    /* camera on / off, front / back */
    async function cam() {
        const r = C.vc; if (!r) return;
        if (!r.vx) return toast(r.kind === 'pair' ? '📹 Video is for friends. Add each other as friends, then call with video.' : '📹 Video calls are for friends');
        if (r.peerVer === -1) return toast('📹 ' + (r.peer.n || 'Your friend') + ' needs to update LunaRise for video');
        if (r.vid) return camOff(r);
        if (r.camBusy) return; r.camBusy = true; paintCall();
        let s = null; try { s = await getCam(r.facing); } catch (e) { toast(e && e.name === 'NotAllowedError' ? '⚠ Allow camera access to turn on video' : '⚠ The camera is busy or missing'); }
        r.camBusy = false;
        if (!s) return paintCall();
        if (C.vc !== r) { s.getTracks().forEach(t => t.stop()); return; }
        r.cam = s; r.vid = true;
        if (r.vt) { await r.vt.sender.replaceTrack(s.getVideoTracks()[0]).catch(() => { }); tuneVideo(r); }
        if (!r.spkAuto && !r.spk && $('sc-call') && !$('sc-call').classList.contains('min')) { r.spkAuto = 1; r.spk = true; applySpk(r); }   // a phone held at arm's length needs the loudspeaker
        dcSend(r, { t: 'cam', on: true }); paintVideo(); paintCall(); vib(10);
        if (camCount < 0) countCams();
    }
    function camOff(r, away) {
        if (r.cam) r.cam.getTracks().forEach(t => t.stop()); r.cam = null; r.vid = false;
        if (r.vt) r.vt.sender.replaceTrack(null).catch(() => { });
        dcSend(r, { t: 'cam', on: false, away: !!away }); paintVideo(); paintCall();
    }
    async function flip() {
        const r = C.vc; if (!r || !r.vid || r.camBusy) return; r.camBusy = true;
        const f = r.facing === 'user' ? 'environment' : 'user', old = r.cam;
        if (old) old.getTracks().forEach(t => t.stop());   // many phones open only one camera at a time
        let s = null; try { s = await getCam(f); } catch (e) { try { s = await getCam(r.facing); } catch (x) { } toast('This device has only one camera'); }
        r.camBusy = false; if (C.vc !== r) { if (s) s.getTracks().forEach(t => t.stop()); return; }
        if (!s) { r.cam = null; r.vid = false; dcSend(r, { t: 'cam', on: false }); paintVideo(); return paintCall(); }
        if (s.getVideoTracks()[0] && (s.getVideoTracks()[0].getSettings().facingMode || f) === f) r.facing = f;
        r.cam = s; if (r.vt) { await r.vt.sender.replaceTrack(s.getVideoTracks()[0]).catch(() => { }); tuneVideo(r); }
        paintVideo(); vib(10);
    }
    /* leaving the app turns the camera off for a moment (the phone stops it anyway) and back on when you return */
    document.addEventListener('visibilitychange', () => {
        const r = C.vc; if (!r || r.st !== 'live') return;
        if (document.hidden && r.vid) { r.camAway = true; camOff(r, true); }
        else if (!document.hidden && r.camAway) { r.camAway = false; cam(); }
    });
    /* emoji reactions float up on both screens */
    function react(e) { const r = C.vc; if (!r || !REACT.includes(e)) return; dcSend(r, { t: 'rx', e }); floatReact(e, true); const m = $('sc-rxbar'); if (m) m.classList.remove('open'); vib(8); }
    function rxMenu() { const m = $('sc-rxbar'); if (m) m.classList.toggle('open'); wakeUi(); }
    function floatReact(e, mine) {
        const d = $('sc-call'); if (!d || d.classList.contains('min')) return;
        const s = document.createElement('span'); s.className = 'sc-fx' + (mine ? ' me' : ''); s.textContent = e;
        s.style.setProperty('--x', (mine ? 62 : 20) + Math.random() * 18 + '%'); d.appendChild(s); setTimeout(() => s.remove(), 2600);
    }
    /* connection quality: three bars from the round trip and lost packets, checked every two seconds */
    function netWatch(r) {
        let lastL = 0, lastR = 0, poorN = 0;
        r.nw = setInterval(async () => {
            if (C.vc !== r || !r.pc) return clearInterval(r.nw);
            try {
                const st = await r.pc.getStats(); let rtt = 0, lost = 0, recv = 0;
                st.forEach(x => {
                    if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded' && x.currentRoundTripTime != null) rtt = x.currentRoundTripTime;
                    if (x.type === 'inbound-rtp' && x.kind === 'audio') { lost += x.packetsLost || 0; recv += x.packetsReceived || 0; }
                });
                const dl = lost - lastL, dr = recv - lastR; lastL = lost; lastR = recv;
                const loss = dl + dr > 0 ? dl / (dl + dr) : 0;
                const q = rtt > .6 || loss > .08 ? 1 : rtt > .3 || loss > .025 ? 2 : 3;
                if (q !== r.net) { r.net = q; paintNet(); }
                poorN = q === 1 ? poorN + 1 : 0;
                if (poorN === 3) callTip(`${I('shield')}<span>Weak connection. ${r.vid || r.rcam ? 'Video gets lighter so the voice stays clear.' : 'Move closer to Wi-Fi if you can.'}</span>`, 5000, 'warn');
            } catch (e) { }
        }, 2000);
    }
    function paintNet() { const n = $('sc-net'); if (!n) return; const r = C.vc; n.dataset.q = r && r.st === 'live' ? r.net : 0; n.setAttribute('aria-label', ['', 'Weak connection', 'Fair connection', 'Good connection'][r && r.net || 0] || 'Connecting'); }
    /* echo guard: if the two phones start to howl (feedback), briefly silence the loop and suggest headphones */
    function guard(r, remote) {
        const ac = vac(); if (!ac || r.gd) return;
        try {
            const mk = (st) => { const an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .2; ac.createMediaStreamSource(st).connect(an); return an; };
            const anR = mk(remote), anL = mk(r.mic); const fb = new Float32Array(anR.frequencyBinCount), td = new Uint8Array(anR.fftSize);
            const binHz = ac.sampleRate / anR.fftSize, lo = Math.floor(300 / binHz), hi = Math.min(fb.length - 1, Math.ceil(5000 / binHz));
            const st = { R: { n: 0, b: -1 }, L: { n: 0, b: -1 } };
            const check = (an, s) => { an.getFloatFrequencyData(fb); let mx = -Infinity, mi = 0; const arr = []; for (let i = lo; i < hi; i++) { const v = fb[i]; arr.push(v); if (v > mx) { mx = v; mi = i; } } arr.sort((a, b) => a - b); const med = arr[arr.length >> 1]; const tonal = mx > -40 && mx - med > 34; if (tonal && Math.abs(mi - s.b) <= 1) s.n++; else { s.n = tonal ? 1 : 0; s.b = mi; } return s.n >= 5; };
            let lvLast = -1;
            r.gd = setInterval(() => {
                if (C.vc !== r) return clearInterval(r.gd);
                anR.getByteTimeDomainData(td); let pk = 0; for (const x of td) pk = Math.max(pk, Math.abs(x - 128)); const lv = Math.round(Math.min(1, pk / 70) * 20) / 20;
                if (lv !== lvLast) { lvLast = lv; const a0 = $('sc-call-av'); if (a0 && !$('sc-call').classList.contains('min')) a0.style.setProperty('--lv', lv); }
                if (r.st === 'live' && (check(anR, st.R) || check(anL, st.L))) { st.R.n = st.L.n = 0; duck(r); }
            }, 90);
        } catch (e) { }
    }
    function duck(r) {
        if (Date.now() - (r.duckT || 0) < 1500) return; r.duckT = Date.now();
        if (r.spkN) { r.spkN.g.gain.value = 0; setTimeout(() => { if (C.vc === r && r.spkN) r.spkN.g.gain.value = SPK_GAIN; }, 900); return; }
        const a = $('sc-audio'); if (a) { a.muted = true; setTimeout(() => { if (C.vc === r && !r.spkN) a.muted = false; }, 900); }
        const t = r.mic && r.mic.getAudioTracks()[0]; if (t && !r.muted) { t.enabled = false; setTimeout(() => { if (C.vc === r && !r.muted) t.enabled = true; }, 650); }
        callTip(`${I('headset')}<span>Echo stopped. Use headphones, or keep the phones far apart.</span>`, 5000, 'warn');
        r.ducks = (r.ducks || 0) + 1;
    }
    function callTip(html, ms, cls) { const tip = $('sc-call-tip'); if (!tip) return; tip.innerHTML = html; tip.className = 'sc-call-tip show' + (cls ? ' ' + cls : ''); clearTimeout(C.timers.tip); C.timers.tip = setTimeout(() => tip.classList.remove('show'), ms || 5000); }
    function tipOnce() { const r = C.vc; setTimeout(() => { if (C.vc !== r || r.vid || r.rcam || r.ducks) return; callTip(`${I('headset')}<span>For the clearest sound, use headphones.</span>`, 5000); }, 1600); }
    /* incoming calls */
    function onRing(v) {
        if (!v) { if (C.inc && C.inc.kind === 'direct' && !C.inc.answered) { const p = C.inc.peer; logCall({ u: p.uid, n: p.n, c: p.c, dir: 'in', s: 'missed' }); toast('📞 Missed call from ' + (p.n || 'a learner')); hideIncoming(); } return; }
        if (!v.cid || v.f === C.uid) return;
        if (C.inc && C.inc.cid === v.cid) return; if (C.vc && C.vc.cid === v.cid) return;
        const ringRef = C.db.ref('club/ring/' + C.uid);
        const refuse = (busyFlag) => { rtcRef(v.cid).update(busyFlag ? { hang: C.uid, busy: 1 } : { hang: C.uid }).catch(() => { }); ringRef.remove().catch(() => { }); };
        if (isBlocked(v.f) || (C.me.w === 'friends' && !C.fr[v.f])) return refuse(false);
        if (now() - (v.t || 0) > 60000) return ringRef.remove().catch(() => { });
        if (C.vc || C.inc) { refuse(true); logCall({ u: v.f, n: v.n, c: v.c, dir: 'in', s: 'missed' }); toast('📞 ' + (v.n || 'Someone') + ' called while you were busy'); return; }
        ensureUser(v.f);
        showIncoming({ cid: v.cid, kind: 'direct', peer: { uid: v.f, n: v.n, c: v.c } });
        C.inc.saw = () => { if (C.inc && C.inc.cid === v.cid && !C.inc.sawDone && !document.hidden) { C.inc.sawDone = 1; rtcRef(v.cid).update({ seen: C.uid }).catch(() => { }); } };
        C.inc.saw();
        C.inc.sub = listen(rtcRef(v.cid), 'value', s => { const x = s.val() || {}; if (C.inc && C.inc.cid === v.cid && x.hang && x.hang !== C.uid && !C.inc.answered) { const p = C.inc.peer; logCall({ u: p.uid, n: p.n, c: p.c, dir: 'in', s: 'missed' }); toast('📞 Missed call from ' + (p.n || 'a learner')); hideIncoming(); ringRef.remove().catch(() => { }); } });
    }
    function showIncoming(inc) {
        if (C.inc) return; C.inc = inc; const p = inc.peer, u = p.uid, info = Object.assign({}, p, uinfo(u)); const src = avSrc(u), vOk = canVideo(u, inc.kind);
        const d = document.createElement('div'); d.className = 'sc-inc'; d.id = 'sc-inc'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'Incoming call');
        d.innerHTML = `<div class="sc-call-bg"${src ? ` style="--img:url('${src}')"` : ''}></div>
            <div class="sc-call-top"><span class="sc-enc">${I(vOk ? 'video' : 'phone')}${vOk ? 'LunaRise call · voice or video' : 'LunaRise voice call'}</span></div>
            <div class="sc-call-mid"><div class="sc-call-av sc-ringing">${av(u, 136, { dot: false })}<i></i><i></i><i></i></div><h3>${esc(info.n || 'Learner')} <span>${flag(info.c)}</span></h3><p>${C.fr[u] ? 'Friend' : inc.kind === 'pair' ? 'Your partner' : 'Learner'} · ${esc(cname(info.c))}</p></div>
            <div class="sc-inc-acts${vOk ? ' three' : ''}"><button class="sc-round red" onclick="CLUB.decline()">${I('end')}<span>Decline</span></button>${vOk ? `<button class="sc-round green" onclick="CLUB.accept()">${I('phone')}<span>Voice</span></button><button class="sc-round green pulse" onclick="CLUB.accept(true)">${I('video')}<span>Video</span></button>` : `<button class="sc-round green pulse" onclick="CLUB.accept()">${I('phone')}<span>Accept</span></button>`}</div>`;
        document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in')); oncall(true);
        const ring = () => { if (C.inc === inc) { ringIn(); vib([300, 150, 300]); } }; ring(); C.timers.ring = setInterval(ring, 2600);
        if (document.hidden) notifyAway((info.n || 'Someone') + ' is calling you');
        if (C.want && C.want.cid === inc.cid) { const w = C.want; C.want = null; try { navigateTo('club'); } catch (e) { } if (w.ans) setTimeout(() => { if (C.inc === inc) accept(); }, 500); }
    }
    function hideIncoming() { clearInterval(C.timers.ring); const inc = C.inc; C.inc = null; if (inc) swStop(inc.cid); if (inc && inc.sub) inc.sub(); const d = $('sc-inc'); if (d) { d.classList.remove('in'); setTimeout(() => d.remove(), 250); } if (!C.vc) oncall(false); }
    async function accept(video) {
        const inc = C.inc; if (!inc || C.vc) return; if (!quotaOk()) return decline(); inc.answered = true; clearInterval(C.timers.ring); vac();
        if (C.vr) { try { vrLeave(); } catch (e) { } }   // answering a call takes you out of the voice room: never two microphones at once
        let mic; try { mic = await getMic(); } catch (e) { toast('⚠ Allow microphone access to answer'); return decline(); }
        const vx = canVideo(inc.peer.uid, inc.kind);
        let cam = null; if (video === true && vx) { try { cam = await getCam('user'); } catch (e) { toast('📷 The camera is blocked — answering by voice'); } }
        hideIncoming();
        const r = newCall({ cid: inc.cid, kind: inc.kind, peer: inc.peer, role: 'callee', mic, st: 'connecting', vx, cam, vid: !!cam });
        makePc(r); listenRtc(r); if (cam) paintVideo();
        try { await rtcRef(r.cid).update({ acc: C.uid }); C.db.ref('club/calls/' + r.cid + '/rtc/hang').onDisconnect().set(C.uid).catch(() => { }); } catch (e) { endCallLocal('failed'); }
        if (inc.kind === 'direct') C.db.ref('club/ring/' + C.uid).remove().catch(() => { });
        paintCall();
    }
    function decline() {
        const inc = C.inc; if (!inc) return; inc.answered = true;
        rtcRef(inc.cid).update({ hang: C.uid }).catch(() => { });
        if (inc.kind === 'direct') C.db.ref('club/ring/' + C.uid).remove().catch(() => { });
        logCall({ u: inc.peer.uid, n: inc.peer.n, c: inc.peer.c, dir: 'in', s: 'declined' }); hideIncoming();
    }
    function hangup(reason) { const r = C.vc; if (!r) return; rtcRef(r.cid).update({ hang: C.uid }).catch(() => { }); endCallLocal(reason || 'ended'); }
    function hang() { hangup('ended'); }
    function endCallLocal(reason) {
        const r = C.vc; if (!r) return; C.vc = null; meterStop(r);
        clearTimeout(r.to); clearTimeout(r.fail); clearTimeout(r.rb); clearTimeout(r.dc0); clearTimeout(r.hiT); clearInterval(r.gd); clearInterval(r.nw); clearInterval(C.timers.clock); clearTimeout(C.timers.ui);
        if (r.sub) r.sub(); try { r.dc && r.dc.close(); } catch (e) { } try { r.pc && r.pc.close(); } catch (e) { }
        if (r.mic) r.mic.getTracks().forEach(t => t.stop());
        if (r.cam) r.cam.getTracks().forEach(t => t.stop());
        spkOff(r); const a = $('sc-audio'); if (a) { a.srcObject = null; a.remove(); }
        const mini = $('sc-mini'); if (mini) mini.remove();
        if (C.auto && r.peer && r.peer.uid === C.auto.u) C.auto = null;
        const secs = r.t0 ? Math.round((Date.now() - r.t0) / 1000) : 0, p = r.peer, wasV = !!(r.usedV || r.vid);
        if (r.ringing) { C.db.ref('club/ring/' + p.uid).remove().catch(() => { }); try { C.db.ref('club/ring/' + p.uid).onDisconnect().cancel(); } catch (e) { } }
        try { C.db.ref('club/calls/' + r.cid + '/rtc/hang').onDisconnect().cancel(); } catch (e) { }
        const s = secs ? 'ok' : r.role === 'caller' ? (reason === 'busy' ? 'busy' : reason === 'declined' ? 'declined' : 'noanswer') : 'missed';
        if (!(r.role === 'callee' && !secs && reason === 'ended')) logCall({ u: p.uid, n: p.n, c: p.c, dir: r.role === 'caller' ? 'out' : 'in', s, d: secs, v: wasV ? 1 : 0 });
        if (secs) { const st = stats(); st.s = (st.s || 0) + secs; lsSet(LSS, st); }
        if (r.kind === 'direct' && r.role === 'caller' && C.fr[p.uid]) callEvent(p.uid, secs ? { k: 'call', d: secs } : { k: 'missed' }, secs ? (wasV ? '📹 Video call · ' : '📞 Voice call · ') + dur(secs) : (wasV ? '📹 Missed video call' : '📞 Missed call'));
        if (r.kind === 'direct' && r.role === 'caller' && r.alerted && !secs && reason !== 'declined' && reason !== 'busy') pushCall('cancel', { to: p.uid, cid: r.cid, why: 'missed' });
        if (r.kind === 'direct' && r.role === 'caller') setTimeout(() => C.db.ref('club/calls/' + r.cid).remove().catch(() => { }), r.alerted ? 25000 : 6000);
        if (r.kind === 'pair' && C.pair && C.v === 'pair') sysMsg(secs ? 'Call ended · ' + dur(secs) : reason === 'declined' ? (p.n || 'Your partner') + ' declined the call.' : reason === 'noanswer' ? 'No answer.' : 'Call ended.');
        const lab = { limit: 'Free speaking time is over', ended: secs ? 'Call ended · ' + dur(secs) : 'Call ended', busy: (p.n || 'They') + ' is busy', declined: 'Call declined', noanswer: 'No answer', cancelled: 'Call cancelled', failed: 'Could not connect on this network', lost: 'Connection lost' }[reason] || 'Call ended';
        endTone(); presence(); closeCallUI(lab);
        if (reason === 'failed') toast('⚠ The call could not connect. Try Wi-Fi, or keep chatting by text.');
    }
    async function callEvent(u, body, pv) {
        const cid = dmId(C.uid, u), id = C.db.ref('club/dm/' + cid + '/m').push().key, up = {};
        try { up['dm/' + cid + '/m/' + id] = await sealMsg(u, dmChat(cid), id, body); pv = await sealStr(u, 'ib|' + cid, 'ib', String(pv).slice(0, 80)); } catch (e) { return; }
        up['inbox/' + C.uid + '/' + cid] = { x: pv, t: C.TS, f: C.uid, n: 0 };
        const ib = 'inbox/' + u + '/' + cid + '/'; up[ib + 'x'] = pv; up[ib + 't'] = C.TS; up[ib + 'f'] = C.uid; if (body.k === 'missed') up[ib + 'n'] = firebase.database.ServerValue.increment(1);
        try { await C.db.ref('club').update(up); } catch (e) { }
    }
    function mute() { const r = C.vc; if (!r || !r.mic) return; const t = r.mic.getAudioTracks()[0]; if (!t) return; r.muted = !r.muted; t.enabled = !r.muted; paintCall(); vib(8); }
    /* speaker: louder sound for a quiet phone. Where the browser lets a page choose the output, it picks the loudspeaker;
       everywhere the voice also goes through a gentle limiter and is lifted about two times, so it stays clear, not distorted */
    const LSSPK = 'lr_club_spk', SPK_GAIN = 2.2;
    function speaker() {
        const r = C.vc; if (!r) return;
        r.spk = !r.spk; r.spkAuto = 1; lsSet(LSSPK, r.spk ? 1 : 0);
        if (r.spk) applySpk(r); else spkOff(r);
        paintCall(); vib(10);
    }
    function applySpk(r) {
        const a = $('sc-audio'); if (!a || !a.srcObject) return;
        try {
            if (a.setSinkId && navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(ds => {
                const outs = ds.filter(d => d.kind === 'audiooutput'); if (outs.length < 2 || C.vc !== r) return;
                const sp = outs.find(d => /speaker|loud|динамик/i.test(d.label) && !/head|ear|bluetooth|наушник/i.test(d.label));
                if (sp && r.spk) a.setSinkId(sp.deviceId).catch(() => { });
            }).catch(() => { });
        } catch (e) { }
        const ac = vac(); if (!ac || r.spkN) return;
        try {
            const src = ac.createMediaStreamSource(a.srcObject), comp = ac.createDynamicsCompressor(), g = ac.createGain();
            comp.threshold.value = -26; comp.knee.value = 16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
            g.gain.value = SPK_GAIN; src.connect(comp); comp.connect(g); g.connect(ac.destination);
            r.spkN = { src, comp, g }; a.muted = true;   // the page plays it through the louder path instead
        } catch (e) { r.spkN = null; a.muted = false; }
    }
    function spkOff(r) {
        if (r && r.spkN) { try { r.spkN.g.disconnect(); r.spkN.comp.disconnect(); r.spkN.src.disconnect(); } catch (e) { } r.spkN = null; }
        const a = $('sc-audio'); if (a && C.vc === r) { a.muted = false; if (a.setSinkId && r && !r.spk) a.setSinkId('').catch(() => { }); }
    }
    /* ================= the call screen =================
       Voice: the photo, the name, a timer and rings that follow the voice. Video: the friend's picture fills the screen,
       your own picture sits in a corner (drag it, or tap it to swap), the buttons hide after a few seconds. */
    function oncall(on) { document.body.classList.toggle('sc-oncall', !!on); }   // the moving background rests behind a call
    function showCall() {
        let d = $('sc-call'); const r = C.vc; if (!r) return; const p = r.peer, u = p.uid, info = Object.assign({}, p, uinfo(u)), src = avSrc(u);
        if (!d) { d = document.createElement('div'); d.id = 'sc-call'; d.className = 'sc-call'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Call'); document.body.appendChild(d); }
        d.classList.remove('min', 'out');
        d.innerHTML = `<div class="sc-call-bg"${src ? ` style="--img:url('${src}')"` : ''}></div>
            <video class="sc-rv" id="sc-rv" autoplay playsinline muted></video>
            <div class="sc-call-shade"></div>
            <div class="sc-call-top"><button class="sc-icb" onclick="CLUB.minCall()" aria-label="Minimise">${I('back')}</button>
                <div class="sc-call-hd"><b>${esc(info.n || 'Learner')} <span>${flag(info.c)}</span></b><small><i class="sc-net" id="sc-net" data-q="0"><i></i><i></i><i></i></i><em class="sc-enc2">${I('shield')}Encrypted</em><span id="sc-call-st2"></span></small></div>
                <button class="sc-icb" id="sc-rxb" onclick="CLUB.rxMenu()" aria-label="Send a reaction">${I('smile')}</button></div>
            <div class="sc-rxbar" id="sc-rxbar">${REACT.map(e => `<button type="button" onclick="CLUB.react('${e}')">${e}</button>`).join('')}</div>
            <div class="sc-call-mid"><div class="sc-call-av" id="sc-call-av">${av(u, 148, { dot: false })}<i></i><i></i><i></i></div><h3>${esc(info.n || 'Learner')} <span>${flag(info.c)}</span></h3><p id="sc-call-st">Calling…</p></div>
            <div class="sc-lvw" id="sc-lvw" role="button" tabindex="0" aria-label="Your camera. Tap to swap, drag to move"><video id="sc-lv" autoplay playsinline muted></video></div>
            <div class="sc-call-tip" id="sc-call-tip"></div>
            <div class="sc-dock" id="sc-dock">
                <button class="sc-cbtn" id="sc-mute" onclick="CLUB.mute()">${I('mic')}<span>Mute</span></button>
                <button class="sc-cbtn" id="sc-camb" onclick="CLUB.cam()">${I('videooff')}<span>Camera</span></button>
                <button class="sc-cbtn" id="sc-flip" onclick="CLUB.flip()" hidden>${I('flip')}<span>Flip</span></button>
                <button class="sc-cbtn" id="sc-spk" onclick="CLUB.speaker()" aria-pressed="false">${I('spk')}<span>Speaker</span></button>
                <button class="sc-cbtn" onclick="CLUB.callChat()">${I('chat')}<span>Chat</span></button>
                <button class="sc-cbtn red" onclick="CLUB.hang()">${I('end')}<span>End</span></button></div>`;
        d.onclick = (e) => { if (!d.classList.contains('vmode') || e.target.closest('button,.sc-lvw,.sc-rxbar')) return wakeUi(); d.classList.toggle('calm'); if (!d.classList.contains('calm')) wakeUi(); };
        dragPip(d.querySelector('#sc-lvw'));
        requestAnimationFrame(() => d.classList.add('in')); oncall(true); paintCall(); paintVideo(); paintCallPill(); paintNet();
    }
    /* the own-camera tile: drag it to any corner; tap to swap big and small */
    function dragPip(el) {
        if (!el) return; let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, on = false;
        el.addEventListener('pointerdown', e => { on = true; moved = false; sx = e.clientX; sy = e.clientY; const r = el.getBoundingClientRect(); ox = r.left; oy = r.top; try { el.setPointerCapture(e.pointerId); } catch (x) { } });
        el.addEventListener('pointermove', e => { if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; el.classList.add('drag'); el.style.transform = `translate(${dx}px,${dy}px)`; });
        const up = e => {
            if (!on) return; on = false; el.classList.remove('drag');
            if (!moved) { const d = $('sc-call'); if (d && d.classList.contains('rv') && d.classList.contains('lv')) { d.classList.toggle('swap'); paintVideo(); } return; }
            const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            el.dataset.c = (cy < innerHeight / 2 ? 't' : 'b') + (cx < innerWidth / 2 ? 'l' : 'r'); el.style.transform = '';
        };
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const d = $('sc-call'); if (d && d.classList.contains('rv') && d.classList.contains('lv')) { d.classList.toggle('swap'); paintVideo(); } } });
    }
    function wakeUi() { const d = $('sc-call'); if (!d) return; d.classList.remove('calm'); clearTimeout(C.timers.ui); if (d.classList.contains('vmode')) C.timers.ui = setTimeout(() => { const x = $('sc-call'); const m = $('sc-rxbar'); if (x && x.classList.contains('vmode') && !(m && m.classList.contains('open'))) x.classList.add('calm'); }, 4500); }
    const remoteOn = (r) => !!(r && r.vx && r.rvt && r.rvt.readyState === 'live' && (r.peerVer === 1 ? r.rcam && !r.rvMuted : !r.rvMuted));
    function paintVideo() {
        const r = C.vc, d = $('sc-call'); if (!r || !d) return paintMini();
        const ro = remoteOn(r), lo = !!(r.vid && r.cam), pre = lo && !ro && r.st !== 'live';   // ringing with the camera on: your own picture fills the screen
        if (ro || lo) r.usedV = true;
        const was = d.classList.contains('vmode');
        if (!(ro && lo)) d.classList.remove('swap');
        const swap = d.classList.contains('swap');
        d.classList.toggle('rv', ro || pre); d.classList.toggle('lv', lo && !pre); d.classList.toggle('vmode', ro || lo); d.classList.toggle('pre', pre);
        d.classList.toggle('mirror', lo && !swap && !pre && r.facing === 'user'); d.classList.toggle('mirror-big', lo && (swap || pre) && r.facing === 'user');
        d.classList.toggle('raway', !ro && r.peerVer === 1 && !!r.raway);
        const rv = $('sc-rv'), lv = $('sc-lv');
        const want = (el, track) => { if (!el) return; const cur = el.srcObject && el.srcObject.getVideoTracks()[0]; if (!track) { if (el.srcObject) el.srcObject = null; return; } if (cur !== track) { el.srcObject = new MediaStream([track]); el.play().catch(() => { }); } };
        const rt = ro ? r.rvt : null, lt = lo ? r.cam.getVideoTracks()[0] : null;
        if (pre) { want(rv, lt); want(lv, null); } else { want(rv, swap ? lt : rt); want(lv, swap ? rt : lt); }
        if ((ro || lo) && !was) wakeUi(); if (!(ro || lo)) { d.classList.remove('calm'); clearTimeout(C.timers.ui); }
        paintMini();
    }
    function paintCall() {
        const r = C.vc, d = $('sc-call'); if (!r || !d) return paintCallPill();
        d.dataset.st = r.st; const st = $('sc-call-st'), st2 = $('sc-call-st2'), m = $('sc-mute');
        if (m) { m.classList.toggle('on', !!r.muted); m.innerHTML = (r.muted ? I('micoff') : I('mic')) + `<span>${r.muted ? 'Unmute' : 'Mute'}</span>`; m.setAttribute('aria-pressed', r.muted ? 'true' : 'false'); }
        const sk = $('sc-spk'); if (sk) { sk.classList.toggle('on', !!r.spk); sk.setAttribute('aria-pressed', r.spk ? 'true' : 'false'); }
        const cb = $('sc-camb'), vOk = r.vx && r.peerVer !== -1 && !(r.pc && r.role === 'callee' && r.gotOffer && !r.vt);
        if (cb) { cb.hidden = !r.vx; cb.disabled = !!r.camBusy || !vOk; cb.classList.toggle('on', !!r.vid); cb.setAttribute('aria-pressed', r.vid ? 'true' : 'false'); cb.innerHTML = (r.vid ? I('video') : I('videooff')) + `<span>${r.vid ? 'Camera on' : 'Camera'}</span>`; }
        const fl = $('sc-flip'); if (fl) fl.hidden = !(r.vid && camCount !== 1);
        const rx = $('sc-rxb'); if (rx) rx.hidden = r.st !== 'live';
        clearInterval(C.timers.clock);
        const lab = r.st === 'live' ? (r.recon ? 'Reconnecting…' : null) : r.st === 'ringing' ? (r.role === 'caller' ? (isOn(r.peer.uid) || r.kind === 'pair' ? 'Ringing…' : r.alerted ? 'Ringing on their phone…' : 'Calling…') : 'Connecting…') : 'Connecting…';
        const t = () => lab || dur((Date.now() - r.t0) / 1000);
        if (st) st.textContent = t(); if (st2) st2.textContent = t();
        if (r.st === 'live') C.timers.clock = setInterval(() => { if (C.vc !== r) return clearInterval(C.timers.clock); if (r.recon) return; const x = dur((Date.now() - r.t0) / 1000) + limTxt(); const e = $('sc-call-st'); if (e) e.textContent = x; const e2 = $('sc-call-st2'); if (e2) e2.textContent = x; const pt = $('sc-cp-t'); if (pt) pt.textContent = x; }, 500);
        paintNet(); paintCallPill(); paintVideo();
    }
    function closeCallUI(lab) {
        const d = $('sc-call'); oncall(false); paintCallPill();
        if (!d) return; d.classList.remove('min', 'vmode', 'rv', 'lv', 'calm'); const st = $('sc-call-st'); if (st) st.textContent = lab; d.dataset.st = 'ended';
        d.querySelectorAll('video').forEach(v => { v.srcObject = null; });
        d.querySelectorAll('button').forEach(b => b.disabled = true);
        setTimeout(() => { d.classList.add('out'); setTimeout(() => { if (!C.vc) d.remove(); }, 400); }, 1300);
    }
    function minCall() { const d = $('sc-call'); if (d) { d.classList.add('min'); oncall(false); } paintCallPill(); paintMini(); }
    function maxCall() { const d = $('sc-call'); if (d) { d.classList.remove('min'); oncall(true); paintCallPill(); paintVideo(); wakeUi(); } else if (C.vc) showCall(); }
    function callChat() { const r = C.vc; if (!r) return; minCall(); if (r.kind === 'pair' && C.pair) { try { navigateTo('club'); } catch (e) { } go('pair'); } else if (C.fr[r.peer.uid]) dm(r.peer.uid); else { try { navigateTo('club'); } catch (e) { } who(r.peer.uid); } }
    function paintCallPill() {
        const r = C.vc, d = $('sc-call'), show = !!(r && d && d.classList.contains('min'));
        let p = $('sc-callpill');
        if (!show) { if (p) p.remove(); return; }
        if (!p) { p = document.createElement('button'); p.id = 'sc-callpill'; p.className = 'sc-callpill'; p.onclick = maxCall; document.body.appendChild(p); }
        p.innerHTML = `<i></i><span id="sc-cp-t">${r.st === 'live' ? dur((Date.now() - r.t0) / 1000) : 'Calling…'}</span><b>${esc(r.peer.n || '')}</b>`;
    }
    /* minimised with the friend's camera on: a small live picture stays on screen; tap it to go back */
    function paintMini() {
        const r = C.vc, d = $('sc-call'), show = !!(r && d && d.classList.contains('min') && remoteOn(r));
        let m = $('sc-mini');
        if (!show) { if (m) m.remove(); return; }
        if (!m) { m = document.createElement('button'); m.id = 'sc-mini'; m.className = 'sc-mini'; m.setAttribute('aria-label', 'Back to the video call'); m.innerHTML = '<video autoplay playsinline muted></video>'; m.onclick = maxCall; document.body.appendChild(m); }
        const v = m.querySelector('video'); if (!v.srcObject || v.srcObject.getVideoTracks()[0] !== r.rvt) { v.srcObject = new MediaStream([r.rvt]); v.play().catch(() => { }); }
    }

    /* ================= small painters ================= */
    function totalOnline() { const pn = onlineList().length + (isOn(C.uid) ? 1 : 0); if (Object.keys(C.pres).length) return pn; const s = new Set(); Object.keys(C.online || {}).forEach(r => Object.keys(C.online[r] || {}).forEach(u => s.add(u))); return s.size; }
    /*−*/
    /*−*/
    function paintConn() { const e = $('sc-conn'); if (e) e.hidden = C.conn !== false; }
    function showFloat() {
        if (!C.pair && C.v !== 'search') return hideFloat();
        let f = $('sc-float'); if (!f) { f = document.createElement('button'); f.id = 'sc-float'; f.className = 'sc-float'; f.onclick = () => { try { navigateTo('club'); } catch (e) { } }; document.body.appendChild(f); }
        f.innerHTML = C.pair ? `<i></i>${C.pair.ended ? 'Chat ended — open' : 'Chat with ' + esc(C.pair.peer.n)}` : `<i></i>Finding a partner…`;
    }
    function hideFloat() { const f = $('sc-float'); if (f) f.remove(); }
    function notifyAway(t) { try { if (C.titleT) return; const o = document.title; let k = 0; C.titleT = setInterval(() => { document.title = (k++ % 2) ? o : '● ' + t; }, 1000); const back = () => { clearInterval(C.titleT); C.titleT = 0; document.title = o; document.removeEventListener('visibilitychange', back); }; document.addEventListener('visibilitychange', back); } catch (e) { } }
    /*−*/

    window.addEventListener('resize', () => { if (C.v === 'room' || C.v === 'pair' || C.v === 'thread') fit(); clearTimeout(C.rsT); C.rsT = setTimeout(() => { if (C.v === 'shell' && C.tab === 'chats' && C.th && !$('sc-pane')) render(); else if (C.v === 'thread' && wide()) { C.v = 'shell'; C.tab = 'chats'; render(); } else if (C.v === 'shell' && C.tab === 'chats' && C.th && !wide()) { C.v = 'thread'; closeThreadSubs(); resetMsgs(); render(); openThreadSubs(); } }, 250); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (C.v === 'room' || C.v === 'pair' || C.v === 'thread') { fit(); const b = $('sc-msgs'); if (b) b.scrollTop = b.scrollHeight; } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('sc-sheet')) closeSheet(); else if (C.vc && $('sc-call') && !$('sc-call').classList.contains('min')) minCall(); } });
    window.addEventListener('pagehide', () => { if (C.vc) hangup('ended'); });
    /* start the background service a moment after the app opens, so friends can reach you anywhere in the app */
    setTimeout(() => { const m = lsGet(LSK, null); if (m && m.ok && cfg()) service().then(() => { paintBadge(); }); }, (C.want || C.wantChat) ? 60 : 3500);


    /* =====================================================================================================
       LunaRise Speaking Club 3 — rebuilt from the ground up.
       Five places, one tap apart: Chats · Partners · Moments · Voice rooms · Me.
       English is the main language of the club; the whole interface also speaks 14 more languages.
       Calls, presence, friends and chats keep the same database layout, so nobody loses a friend or a chat.
       ===================================================================================================== */
    Object.assign(ICONS, {
        heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
        comment: '<svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.1A8.5 8.5 0 1 1 21 12z"/></svg>',
        reply: '<svg viewBox="0 0 24 24"><path d="M10 8 4 13l6 5"/><path d="M4 13h10a6 6 0 0 1 6 6v1"/></svg>',
        copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
        swap: '<svg viewBox="0 0 24 24"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
        eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
        bookmark: '<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>',
        pin: '<svg viewBox="0 0 24 24"><path d="M9.5 3.5h5l-.8 5.2 3.3 3.3v1.5H7v-1.5l3.3-3.3zM12 13.5V21"/></svg>',
        pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
        hand: '<svg viewBox="0 0 24 24"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5v-6a1.5 1.5 0 0 1 3 0V11"/><path d="M14 10.5V6a1.5 1.5 0 0 1 3 0v7"/><path d="M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.2 16a1.6 1.6 0 0 1 2.4-2.1L8 16"/></svg>',
        plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
        crown: '<svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',
        planet: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5"/><path d="M4.2 15.6C1.6 18.2.9 20.4 2 21.5c1.8 1.8 7.4-1.2 12.6-6.4S22.8 4.3 21 2.5c-1.1-1.1-3.3-.4-5.9 2.2"/></svg>',
        waves: '<svg viewBox="0 0 24 24"><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/></svg>',
        users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17.5 14.2c2.3.4 3.7 2 4 4.3"/></svg>',
        gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
        flame: '<svg viewBox="0 0 24 24"><path d="M12 21.5c-4 0-6.5-2.7-6.5-6.3 0-4.2 4-6.3 4.6-11.7 3.4 2 6.4 5.9 6.4 9.2.7-.6 1.2-1.7 1.3-2.9 1.4 1.4 2.2 3.4 2.2 5.4 0 3.6-3 6.3-8 6.3z"/></svg>',
        book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
        exit: '<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg>',
        chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
        bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
        quote: '<svg viewBox="0 0 24 24"><path d="M7 17c-2 0-3-1.5-3-3.5C4 9.5 7 7 9.5 6.5M17 17c-2 0-3-1.5-3-3.5 0-4 3-6.5 5.5-7"/></svg>',
        info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
        textlines: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 11h16M4 16h10"/></svg>',
        smile2: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/></svg>'
    });

    /* ---------- one dictionary: English is the key, 14 languages follow ---------- */
    const CL_LANGS = [['en', 'English', 'English', '🇬🇧'], ['uz', 'Uzbek', 'Oʻzbekcha', '🇺🇿'], ['ru', 'Russian', 'Русский', '🇷🇺'], ['tr', 'Turkish', 'Türkçe', '🇹🇷'], ['kk', 'Kazakh', 'Қазақ тілі', '🇰🇿'], ['ky', 'Kyrgyz', 'Кыргызча', '🇰🇬'], ['tg', 'Tajik', 'Тоҷикӣ', '🇹🇯'], ['ar', 'Arabic', 'العربية', '🇸🇦'], ['zh-CN', 'Chinese', '中文', '🇨🇳'], ['ja', 'Japanese', '日本語', '🇯🇵'], ['ko', 'Korean', '한국어', '🇰🇷'], ['hi', 'Hindi', 'हिन्दी', '🇮🇳'], ['es', 'Spanish', 'Español', '🇪🇸'], ['fr', 'French', 'Français', '🇫🇷'], ['de', 'German', 'Deutsch', '🇩🇪']];
    const LSCL = 'lr_club_lang';
    let CLL = (() => { const v = lsGet(LSCL, null); return CL_LANGS.some(x => x[0] === v) ? v : 'en'; })();
    const clIdx = () => CL_LANGS.findIndex(x => x[0] === CLL);
    function L(s, o) {
        let out = s;
        if (o) out = out.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
        return out;
    }
    const LE = (s, o) => esc(L(s, o));
    const langRow = (c) => CL_LANGS.find(x => x[0] === c);
    const COUNTRY_LANG = { UZ: 'uz', RU: 'ru', BY: 'ru', TR: 'tr', KZ: 'kk', KG: 'ky', TJ: 'tg', SA: 'ar', AE: 'ar', EG: 'ar', JO: 'ar', IQ: 'ar', SY: 'ar', LB: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', KW: 'ar', QA: 'ar', YE: 'ar', CN: 'zh-CN', TW: 'zh-CN', HK: 'zh-CN', JP: 'ja', KR: 'ko', IN: 'hi', ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', FR: 'fr', BE: 'fr', DE: 'de', AT: 'de', CH: 'de', US: 'en', GB: 'en', AU: 'en', CA: 'en', IE: 'en', NZ: 'en' };
    const natOf = (p) => (p && p.nl && langRow(p.nl)) ? p.nl : COUNTRY_LANG[(p && p.c) || ''] || '';
    function natLabel(p) { const c = natOf(p); const r = langRow(c); return r ? r[2] : ''; }
    const INTERESTS = ['Travel', 'Music', 'Movies', 'Books', 'Sport', 'Food', 'Tech', 'Art', 'Games', 'Science', 'Business', 'Fashion', 'Nature', 'IELTS'];
    const INT_IC = { Travel: '✈️', Music: '🎧', Movies: '🎬', Books: '📚', Sport: '⚽', Food: '🍜', Tech: '💻', Art: '🎨', Games: '🎮', Science: '🔬', Business: '💼', Fashion: '👗', Nature: '🌿', IELTS: '🎯' };
    const intsOf = (p) => String((p && p.i) || '').split(',').map(s => s.trim()).filter(x => INTERESTS.includes(x)).slice(0, 5);
    const LV_INFO = { A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-intermediate', C1: 'Advanced', IELTS: 'IELTS prep' };
    const lvDots = (l) => { const k = { A2: 2, B1: 3, B2: 4, C1: 5, IELTS: 4 }[l] || 3; return `<span class="kc-dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</span>`; };
    function setClubLang(c) {
        if (!langRow(c) || c === 'en') return; CLL = c; lsSet(LSCL, c); closeSheet();
        try { if (C.me) { C.me.nl = c; lsSet(LSK, C.me); publishMe(false); } } catch (e) { }
        render(); toast(langRow(c)[3] + ' ' + langRow(c)[2]);
    }
    function langSheet() {
        sheet(`<p class="sc-sh-t">${I('lang')} Translation language</p><p class="kc-sh-sub">The club stays in English. Messages and posts are translated into this language when you tap Translate.</p>
            <div class="kc-langs kc-lgrid">${CL_LANGS.filter(x => x[0] !== 'en').map(x => `<button class="${x[0] === myLang() ? 'on' : ''}" onclick="CLUB.setLang('${x[0]}')"><span class="kc-lf">${x[3]}</span><b>${esc(x[2])}</b></button>`).join('')}</div>`, 'kc-sheet');
    }
    /* the learner's own language: what they told the club, else the AI Tutor's, else the phone's */
    function myLang() {
        const n = C.me && C.me.nl; if (n && n !== 'en' && n !== 'xx') return n;
        if (CLL !== 'en') return CLL;
        let c = 'en'; try { c = typeof aiLang === 'function' ? aiLang() : 'en'; } catch (e) { }
        if (c === 'en') { try { const m = window.LRLP && LRLP.main && LRLP.main(); if (m) c = m; } catch (e) { } }
        if (c === 'en') { const n2 = String(navigator.language || '').slice(0, 2).toLowerCase(); if (/^[a-z]{2}$/.test(n2) && n2 !== 'en') c = n2; }
        return c;
    }

    /* ---------- the club is its own full-screen app inside LunaRise ---------- */
    const inCard = () => { const v = $('view-club'); return !!(v && v.closest('.lyt-card,.lyt-stage')); };
    function frameMode() {
        const full = isClubVisible() && !inCard();
        document.documentElement.classList.toggle('lrc-full', full);
        const r = root(); if (r) r.classList.toggle('lrc-card', !full);
        /* sized on the next frame (CSS falls back to 100dvh until then): reading the visual viewport here forced a full layout on every render */
        requestAnimationFrame(vvFit);
    }
    function vvFit() {
        const r = root(); if (!r) return; const vv = window.visualViewport;
        if (!document.documentElement.classList.contains('lrc-full') || !vv) { r.style.removeProperty('--kc-h'); r.style.removeProperty('--kc-top'); return; }
        r.style.setProperty('--kc-h', Math.round(vv.height) + 'px'); r.style.setProperty('--kc-top', Math.round(vv.offsetTop) + 'px');
    }
    if (window.visualViewport) { visualViewport.addEventListener('resize', () => { vvFit(); const b = $('sc-msgs'); if (b && document.activeElement && document.activeElement.id === 'sc-x') b.scrollTop = b.scrollHeight; }); visualViewport.addEventListener('scroll', vvFit); }
    function fit() { vvFit(); }
    const TABS3 = [['chats', 'chat', 'Chats'], ['partners', 'users', 'Partners'], ['moments', 'planet', 'Moments'], ['rooms', 'waves', 'Rooms'], ['me', 'user', 'Me']];

    function render() {
        const el = root(); if (!el) return;
        const s = C.v; el.dir = 'ltr'; el.lang = 'en';
        if (C.v !== 'vroom' && C.tab !== 'moments') moOff();
        el.innerHTML = s === 'nocfg' ? vNote(L('Speaking Club'), L('Live chat with learners from other countries is opening soon.'))
            : s === 'loading' ? `<div class="lc kc-solo"><div class="kc-note"><div class="kc-spin" aria-hidden="true"></div><p>${LE('Connecting to the club…')}</p></div></div>`
                : s === 'error' ? vNote(L("Can't reach the club"), L('Check your internet connection and try again.'), `<button class="kc-btn" onclick="CLUB.enter(true)">${LE('Try again')}</button>`)
                    : s === 'join' ? vJoin() : s === 'room' ? vRoom() : s === 'search' ? vSearch() : s === 'pair' ? vPair() : s === 'thread' ? vThreadPage() : s === 'vroom' ? vrView() : s === 'tr' ? vTr() : vShell();
        frameMode();
        if (s === 'shell') afterShell();
        if (s === 'thread' && C.th && !C.th.on) { resetMsgs(); openThreadSubs(); }
        else if (s === 'pair' || s === 'thread' || s === 'room') { const box = $('sc-msgs'); if (box) { (C.buf || []).forEach(n => box.appendChild(n)); box.scrollTop = box.scrollHeight; } }
        if (s === 'thread' && C.th) paintThread();
        if (s === 'vroom') vrAfter();
        paintOnline(); paintConn(); paintCallPill(); histSync(s); paintBadge();
    }
    function vNote(h, p, extra) { return `<div class="lc kc-solo"><header class="kc-top"><button class="kc-ib" onclick="CLUB.exit()" aria-label="${LE('Back')}">${I('back')}</button><h1>${LE('Speaking Club')}</h1></header><div class="kc-note"><h2>${esc(h)}</h2><p>${esc(p)}</p>${extra || ''}</div></div>`; }
    function topActions() {
        if (C.tab === 'chats') return `<button class="kc-ib" onclick="CLUB.tab('partners')" aria-label="${LE('Find people')}">${I('addf')}</button>`;
        if (C.tab === 'moments') return `<button class="kc-ib accent" onclick="CLUB.moNew()" aria-label="${LE('New moment')}">${I('plus')}</button>`;
        if (C.tab === 'rooms') return `<button class="kc-ib accent" onclick="CLUB.vrNew()" aria-label="${LE('Create a room')}">${I('plus')}</button>`;
        if (C.tab === 'me') return `<button class="kc-ib" onclick="CLUB.langSheet()" aria-label="Translation language">${I('lang')}</button>`;
        return `<button class="kc-ib" onclick="CLUB.langSheet()" aria-label="Translation language">${I('lang')}</button>`;
    }
    function vShell() {
        if (!C.tab || C.tab === 'discover') C.tab = Object.keys(C.fr).length || Object.keys(lsGet(LSU, {})).length ? 'chats' : 'partners';
        const t = C.tab = TABS3.some(x => x[0] === C.tab) || C.tab === 'practice' ? C.tab : 'chats';
        const title = t === 'practice' ? L('Solo practice') : L((TABS3.find(x => x[0] === t) || TABS3[0])[2]);
        const body = t === 'partners' ? tPartners() : t === 'moments' ? tMoments() : t === 'rooms' ? tRooms() : t === 'me' ? tMe() : t === 'practice' ? tPractice() : tChats();
        return `<div class="lc" data-tab="${t}">
            <header class="kc-top">
                ${t === 'practice' ? `<button class="kc-ib" onclick="CLUB.tab('chats')" aria-label="${LE('Back')}">${I('back')}</button>` : `<button class="kc-ib" onclick="CLUB.exit()" aria-label="${LE('Back to LunaRise')}">${I('back')}</button>`}
                <div class="kc-ttl"><h1>${esc(title)}</h1><p><i class="kc-live"></i><b id="sc-total">0</b> <span id="sc-total-l">${LE('online')}</span><span class="kc-offl" id="sc-conn" hidden> · ${LE('reconnecting…')}</span></p></div>
                ${topActions()}
                <button class="kc-meb" onclick="CLUB.tab('me')" aria-label="${LE('My profile')}">${av(C.uid, 36, { dot: false })}</button>
            </header>
            <main class="kc-body" id="sc-body">${body}</main>
            <nav class="kc-tabs" role="tablist">${TABS3.map(x => `<button role="tab" aria-selected="${x[0] === t}" class="${x[0] === t ? 'on' : ''}" onclick="CLUB.tab('${x[0]}')"><span class="kc-ti">${I(x[1])}${x[0] === 'chats' ? '<em id="sc-badge" hidden></em>' : ''}</span><span class="kc-tl">${LE(x[2])}</span></button>`).join('')}</nav>
        </div>`;
    }
    function afterShell() {
        const t = C.tab;
        if (t === 'chats' && C.cs !== 'calls') { paintReqs(); paintOnStrip(); paintConvs(); if (wide() && C.th) mountPaneThread(); }
        if (t === 'partners') paintPartners();
        if (t === 'moments') moOn();
        if (t === 'rooms') { vrListOn(); paintRooms(); }
        if (t === 'practice') prAfter();
        const b = $('sc-body'); if (b && C.keepScroll != null) { b.scrollTop = C.keepScroll; C.keepScroll = null; }
    }
    function tab(t) {
        if (C.tab === 'practice' && t !== 'practice') { try { prAbort(); } catch (e) { } }
        if (C.v === 'vroom') { C.tab = t; C.v = 'shell'; render(); return; }
        if (C.v !== 'shell') { if (C.v === 'room') leaveRoom(); if (C.v === 'thread') { closeThreadSubs(); C.th = null; } C.v = 'shell'; }
        if (t !== 'chats' && C.th && wide()) { closeThreadSubs(); C.th = null; }
        C.tab = t; render(); const b = $('sc-body'); if (b) b.scrollTop = 0;
    }
    function home() { if (C.v === 'room') leaveRoom(); if (C.th) { closeThreadSubs(); C.th = null; } C.v = 'shell'; C.tab = C.tab && C.tab !== 'practice' ? C.tab : 'chats'; setRoomPresence('home'); render(); }
    function back() { if (C.th) { closeThreadSubs(); C.th = null; } C.v = 'shell'; C.tab = 'chats'; render(); }
    function exit() {
        try { if (C.v === 'tr') return trClose(); if (C.v === 'thread') return back(); if (C.v === 'room') return home(); } catch (e) { }
        closeSheet(); document.documentElement.classList.remove('lrc-full');
        const r = document.documentElement; r.style.removeProperty('--kc-h'); r.style.removeProperty('--kc-top');
        C.hv = null;
        /* the Club's own Back works like the phone's Back, so a later Back does not open the Club again */
        if (window.navBack) window.navBack(); else navigateTo('dashboard');
        const top = () => { try { window.scrollTo(0, 0); document.scrollingElement && (document.scrollingElement.scrollTop = 0); document.body.scrollTop = 0; } catch (e) { } };
        top(); requestAnimationFrame(top); setTimeout(top, 120); setTimeout(top, 400);
    }
    function histSync(s) {
        try {
            const was = SUBV.includes(C.hv), now = SUBV.includes(s); C.hv = s; if (!isClubVisible()) return;
            const st = history.state || {};
            if (now && !was && !st.sub) history.pushState({ v: 'club', sub: s, i: (st.i || 0) + 1 }, '');
            else if (!now && was && st.sub) { C.popSkip = 1; history.back(); }
        } catch (e) { }
    }
    addEventListener('popstate', (e) => { if (C.popSkip || !isClubVisible() || (e.state && e.state.sub) || $('sc-sheet')) return; try { if (C.v === 'vroom') vrMin(); else if (C.v === 'tr') trClose(); } catch (x) { } });

    /* ---------- presence, counts and badges ---------- */
    function presence(force) {
        if (!C.db || !C.me) return;
        const ref = C.db.ref('club/pres/' + C.uid), show = C.me.on !== false;
        const st = (C.vc || (C.vr && C.vr.rid)) ? 'call' : 'free', key = show + st;
        if (!force && C.presKey === key) return; C.presKey = key;
        ref.onDisconnect().set({ on: 0, t: C.TS }).catch(() => { });
        ref.set(show ? { on: 1, s: st, t: C.TS } : { on: 0, t: C.TS }).catch(e => { if (denied(e)) permWarn('pres'); });
    }
    function paintOnline() {
        const t = $('sc-total'); if (t) { const n = totalOnline(); t.textContent = n; const l = $('sc-total-l'); if (l) l.textContent = L('online'); }
    }
    let ppT = 0;
    function paintPresence() {
        paintOnline(); presence();
        clearTimeout(ppT); ppT = setTimeout(() => {
            if (C.v === 'shell' && C.tab === 'partners') paintPartners(true);
            if (C.v === 'shell' && C.tab === 'chats') paintOnStrip();
            document.querySelectorAll('.sc-av[data-av]').forEach(el => { const u = el.dataset.av; if (u !== C.uid && !el.closest('.sc-call,.sc-inc')) el.classList.toggle('on', isOn(u)); });
            if (C.th) paintThread();
        }, 250);
    }
    function paintFriendsBits() {
        if (C.v === 'shell' && C.tab === 'chats') { paintReqs(); paintOnStrip(); paintConvs(); }
        if (C.v === 'shell' && C.tab === 'me') { const s = $('kc-st-fr'); if (s) s.textContent = Object.keys(C.fr).length; }
        if (C.v === 'shell' && C.tab === 'partners') paintPartners(true);
        if (C.v === 'pair' && C.pair) { const u = C.pair.peer.uid, s = $('sc-pfb'); if (s) s.innerHTML = pairFriendBtn(u); }
        if (C.th) { const comp = document.querySelector('.kc-thread .sc-comp'); const fr = !!C.fr[C.th.u]; if (comp && comp.classList.contains('off') === fr) { const n = document.createElement('div'); n.innerHTML = fr ? composer({ voice: 1, attach: 1 }) : composer({ off: L('You are no longer friends. Add each other again to chat.') }); comp.replaceWith(n.firstElementChild); } }
        paintBadge();
    }
    function liveText() { const n = totalOnline(); const u = unreadTotal(); return u ? L('{u} new · {n} online', { u, n: n || 0 }) : n ? L('{n} learners online', { n }) : L('Chats, partners and voice rooms'); }

    /* ---------- profile: what other learners see ---------- */
    async function publishMe(withPhoto) {
        if (!C.db || !C.me) return;
        const m = C.me, pub = { n: m.n, c: m.c, l: m.l, b: m.b || '', w: m.w || 'all', av: m.a ? (m.av || 1) : 0, t: C.TS };
        if (PUSH.on || pushWanted()) pub.pa = 1;
        try {
            if (withPhoto !== false) { if (m.a) await C.db.ref('club/av/' + C.uid).set(m.a); else await C.db.ref('club/av/' + C.uid).remove(); }
            const ext = Object.assign({}, pub); if (m.nl) ext.nl = m.nl; if (m.i) ext.i = m.i;
            try { await C.db.ref('club/users/' + C.uid).set(ext); }
            catch (e) { if (!denied(e) || ext === pub) throw e; await C.db.ref('club/users/' + C.uid).set(pub); try { await C.db.ref('club/ux/' + C.uid).set({ nl: m.nl || '', i: m.i || '' }); } catch (x) { } }
        } catch (e) { if (denied(e)) permWarn('profiles'); }
    }
    /* profile extras (languages, interests) may live in their own small node on older database rules */
    const uxDone = {};
    function uxLoad(u) {
        if (!C.db || uxDone[u] || u === C.uid) return; uxDone[u] = 1;
        C.db.ref('club/ux/' + u).once('value').then(s => { const v = s.val(); if (!v) return; const p = C.users[u] = Object.assign(C.users[u] || {}, { nl: v.nl || (C.users[u] || {}).nl, i: v.i || (C.users[u] || {}).i }); if (p && C.v === 'shell' && C.tab === 'partners') paintPartners(true); }).catch(() => { });
    }

    /* =================== Chats =================== */
    function cs(v) { C.cs = v === 'calls' ? 'calls' : 'chats'; if (C.v === 'shell' && C.tab === 'chats') render(); }
    function tChats() {
        const calls = C.cs === 'calls';
        const list = `<div class="kc-list">
            <label class="kc-search">${I('search')}<input id="sc-q" type="search" placeholder="${LE('Search chats')}" autocomplete="off" oninput="CLUB.filter(this.value)" value="${esc(C.q || '')}"></label>
            <div class="kc-tools">
                <button onclick="CLUB.tab('partners')"><span class="kc-tl-i g1">${I('users')}</span><b>${LE('Partners')}</b></button>
                <button onclick="CLUB.trSheet()"><span class="kc-tl-i g2">${I('lang')}</span><b>${LE('Translate')}</b></button>
                <button onclick="CLUB.tab('practice')"><span class="kc-tl-i g3">${I('mic')}</span><b>${LE('Practice')}</b></button>
                <button onclick="CLUB.savedSheet()"><span class="kc-tl-i g4">${I('bookmark')}</span><b>${LE('Saved')}</b></button>
            </div>
            ${alertsTip()}
            <div class="kc-seg" role="tablist"><button role="tab" aria-selected="${!calls}" class="${!calls ? 'on' : ''}" onclick="CLUB.cs('chats')">${LE('Chats')}</button><button role="tab" aria-selected="${calls}" class="${calls ? 'on' : ''}" onclick="CLUB.cs('calls')">${LE('Calls')}</button></div>
            ${calls ? tCalls() : `<div id="sc-reqs"></div><div id="kc-onstrip"></div><div id="sc-convs" class="kc-convs"></div>`}
        </div>`;
        if (!wide()) return list;
        return `<div class="kc-split">${list}<div class="kc-pane" id="sc-pane">${`<div class="kc-pane-empty">${I('chat')}<h3>${LE('Your chats')}</h3><p>${LE('Pick a friend to send a message, a voice note or start a call.')}</p></div>`}</div></div>`;
    }
    function paintReqs() {
        const el = $('sc-reqs'); if (!el) return; const ks = Object.keys(C.reqIn).filter(u => !isBlocked(u) && !C.fr[u]);
        el.innerHTML = ks.length ? `<section class="kc-reqs"><h4>${LE('Friend requests')} <em>${ks.length}</em></h4>${ks.map(u => { const r = C.reqIn[u] || {}, p = Object.assign({ n: r.n, c: r.c, l: r.l }, uinfo(u)); return `<div class="kc-req">${av(u, 46, { flag: 1 })}<button class="kc-req-t" onclick="CLUB.who('${jq(u)}')"><b data-nm="${esc(u)}">${esc(p.n || L('Learner'))}</b><small>${flag(p.c)} ${esc(cname(p.c))}${p.l ? ' · ' + esc(p.l) : ''}</small></button><button class="kc-btn sm" onclick="CLUB.acceptReq('${jq(u)}')">${LE('Accept')}</button><button class="kc-ib sm" onclick="CLUB.declineReq('${jq(u)}');this.closest('.kc-req').remove()" aria-label="${LE('Decline')}">${I('x')}</button></div>`; }).join('')}</section>` : '';
    }
    function paintOnStrip() {
        const el = $('kc-onstrip'); if (!el) return;
        const fr = Object.keys(C.fr).filter(u => isOn(u) && !isBlocked(u));
        const more = onlineList().filter(u => !C.fr[u]).slice(0, Math.max(0, 10 - fr.length));
        const all = fr.concat(more).slice(0, 14);
        if (!all.length) { el.innerHTML = ''; return; }
        all.forEach(u => ensureUser(u));
        el.innerHTML = `<section class="kc-strip"><h4>${LE('Online now')}</h4><div class="kc-strip-row">${all.map(u => { const p = uinfo(u); return `<button class="kc-sp${busy(u) ? ' busy' : ''}" onclick="CLUB.who('${jq(u)}')">${av(u, 54, { flag: 1 })}<b data-nm="${esc(u)}">${esc((p.n || L('Learner')).split(' ')[0])}</b>${C.fr[u] ? '' : `<small>${esc(p.l || '')}</small>`}</button>`; }).join('')}</div></section>`;
    }
    function preview(r) {
        if (C.typingIn && C.typingIn[r.cid]) return `<i class="kc-typ">${LE('typing…')}</i>`;
        if (r.fresh || !r.x) return `<i>${LE('Say hello')} 👋</i>`;
        const mine = r.f === C.uid ? `<span class="kc-you">${LE('You')}: </span>` : '';
        return mine + esc(decPreview(r.x));
    }
    function paintConvs() {
        const el = $('sc-convs'); if (!el) return; const list = convList();
        if (!list.length) {
            el.innerHTML = C.q ? `<p class="kc-none">${LE('No chats match “{q}”.', { q: C.q })}</p>`
                : `<div class="kc-empty">${I('friends')}<h3>${LE('No friends yet')}</h3><p>${LE('Find a partner, say hi and add them as a friend. Your chats appear here.')}</p><button class="kc-btn" onclick="CLUB.tab('partners')">${I('users')}<span>${LE('Find partners')}</span></button></div>`;
            return;
        }
        el.innerHTML = list.map(r => { const p = uinfo(r.u), sel = C.th && C.th.u === r.u && wide(); return `<button class="kc-conv${r.n ? ' un' : ''}${sel ? ' sel' : ''}" data-u="${esc(r.u)}" onclick="CLUB.dm('${jq(r.u)}')">${av(r.u, 52)}<span class="kc-cv-m"><span class="kc-cv-t"><b data-nm="${esc(r.u)}">${esc(p.n || L('Learner'))}</b><i>${flag(p.c)}</i>${p.l ? `<span class="kc-lv">${esc(p.l)}</span>` : ''}<time>${r.t && !r.fresh ? esc(ago2(r.t)) : ''}</time></span><span class="kc-cv-p"><span>${preview(r)}</span>${r.n ? `<em>${r.n > 99 ? '99+' : r.n}</em>` : ''}</span></span></button>`; }).join('');
        list.forEach(r => ensureUser(r.u));
    }
    function ago2(t) {
        if (!t) return ''; const s = Math.max(0, (now() - t) / 1000);
        if (s < 60) return L('now'); if (s < 3600) return L('{n} min', { n: Math.floor(s / 60) }); const d = new Date(t), n = new Date(now());
        if (d.toDateString() === n.toDateString()) return hhmm(t);
        if (s < 7 * 86400) { try { return d.toLocaleDateString('en', { weekday: 'short' }); } catch (e) { } }
        try { return d.toLocaleDateString('en', { day: 'numeric', month: 'short' }); } catch (e) { return d.toLocaleDateString(); }
    }
    function tCalls() {
        const h = lsGet(LSH, []).filter(x => !isBlocked(x.u)).slice(0, 80);
        if (!h.length) return `<div class="kc-empty">${I('phone')}<h3>${LE('No calls yet')}</h3><p>${LE('Call a friend or anyone who is online. Your calls show up here.')}</p><button class="kc-btn" onclick="CLUB.tab('partners')">${LE("See who's online")}</button></div>`;
        h.forEach(x => ensureUser(x.u));
        return `<div class="kc-calls">${h.map(x => { const p = Object.assign({ n: x.n, c: x.c }, uinfo(x.u)); const miss = x.s === 'missed' || x.s === 'declined' || x.s === 'noanswer'; const lab = x.s === 'missed' ? L('Missed') : x.s === 'declined' ? L('Declined') : x.s === 'noanswer' ? L('No answer') : x.dir === 'in' ? L('Incoming') : L('Outgoing'); return `<div class="kc-call${miss ? ' miss' : ''}">${av(x.u, 46)}<button class="kc-call-t" onclick="CLUB.who('${jq(x.u)}')"><b data-nm="${esc(x.u)}">${esc(p.n || L('Learner'))}</b><small>${I(x.dir === 'in' ? 'inArrow' : 'outArrow')}${esc(lab)}${x.d ? ' · ' + dur(x.d) : ''} · ${esc(ago2(x.t))}</small></button><button class="kc-ib green" onclick="CLUB.callU('${jq(x.u)}')" aria-label="${LE('Call')}">${I('phone')}</button></div>`; }).join('')}</div>`;
    }
    function mountPaneThread() {
        const pane = $('sc-pane'); if (!pane || !C.th) return;
        if (C.th.on) closeThreadSubs();
        pane.innerHTML = threadInner(C.th.u); resetMsgs(); openThreadSubs(); paintThread();
        document.querySelectorAll('.kc-conv').forEach(b => b.classList.toggle('sel', b.dataset.u === C.th.u));
    }

    /* =================== Partners =================== */
    const PF = [['all', 'All'], ['online', 'Online'], ['level', 'My level'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1'], ['IELTS', 'IELTS']];
    function tPartners() {
        const f = C.pf || 'all', n = totalOnline();
        return `<section class="kc-hero">
                <div class="kc-hero-t"><p class="kc-kick">${I('sparkle')} ${LE('Practise with real people')}</p><h2>${LE('Find your English partner')}</h2><p>${LE('Learners from every country, online right now. Tap a card to say hi, or call someone in one tap.')}</p>
                <div class="kc-hero-b"><button class="kc-btn big" onclick="CLUB.callNow()">${I('phone')}<span>${LE('Call someone now')}</span></button><button class="kc-btn big alt" onclick="CLUB.find()">${I('dice')}<span>${LE('Random chat')}</span></button></div></div>
                <div class="kc-hero-orb" aria-hidden="true"><span class="kc-orb-n"><b>${n}</b><small>${LE('online')}</small></span>${onlineList().slice(0, 6).map((u, i) => `<span class="kc-orb-a" style="--i:${i}">${av(u, 38, { dot: false })}</span>`).join('')}</div>
            </section>
            <div class="kc-chips" role="radiogroup" aria-label="${LE('Filter')}">${PF.map(x => `<button role="radio" aria-checked="${x[0] === f}" class="${x[0] === f ? 'on' : ''}" onclick="CLUB.pf('${x[0]}')">${x[0] === 'online' ? '<i class="kc-live"></i>' : ''}${LE(x[1])}</button>`).join('')}</div>
            <label class="kc-search">${I('search')}<input type="search" placeholder="${LE('Search by name or country')}" autocomplete="off" value="${esc(C.pq || '')}" oninput="CLUB.pq(this.value)"></label>
            <div class="kc-grid" id="kc-grid"></div>
            <p class="kc-foot">${I('shield')}<span>${LE('Be kind and speak English. Never share your phone number, address or social media. Tap anyone to block or report them.')}</span></p>`;
    }
    function partnerList() {
        const seen = new Set(), out = [];
        const add = (u) => { if (!u || u === C.uid || seen.has(u) || isBlocked(u)) return; seen.add(u); out.push(u); };
        onlineList().forEach(add);
        Object.keys(C.pres).filter(u => C.pres[u] && C.pres[u].t).sort((a, b) => (C.pres[b].t || 0) - (C.pres[a].t || 0)).forEach(add);
        Object.keys(C.fr).forEach(add);
        let list = out; const f = C.pf || 'all', my = (C.me && C.me.l) || 'B1';
        if (f === 'online') list = list.filter(u => isOn(u));
        else if (f === 'level') list = list.filter(u => uinfo(u).l === my);
        else if (LV.includes(f)) list = list.filter(u => uinfo(u).l === f);
        const q = (C.pq || '').trim().toLowerCase();
        if (q) list = list.filter(u => { const p = uinfo(u); return (p.n || '').toLowerCase().includes(q) || cname(p.c).toLowerCase().includes(q) || (natLabel(p) || '').toLowerCase().includes(q); });
        return list;
    }
    function pCard(u) {
        const p = uinfo(u), on = isOn(u), b = busy(u), can = callAllowed(u), fr = !!C.fr[u], out = lsGet(LSO, {})[u], ints = intsOf(p), nat = natLabel(p);
        const st = b ? `<span class="kc-pst busy">${LE('In a call')}</span>` : on ? `<span class="kc-pst on"><i></i>${LE('Online')}</span>` : `<span class="kc-pst">${esc(lastSeenL(u))}</span>`;
        const act = fr ? `<button class="kc-pa" onclick="event.stopPropagation();CLUB.dm('${jq(u)}')">${I('chat')}<span>${LE('Message')}</span></button>`
            : C.reqIn[u] ? `<button class="kc-pa blue" onclick="event.stopPropagation();CLUB.acceptReq('${jq(u)}')">${I('check')}<span>${LE('Accept')}</span></button>`
                : out ? `<button class="kc-pa" disabled>${I('check')}<span>${LE('Sent')}</span></button>`
                    : `<button class="kc-pa blue" onclick="event.stopPropagation();CLUB.addFriend('${jq(u)}')">${I('addf')}<span>${LE('Say hi')}</span></button>`;
        return `<article class="kc-pc${on ? ' on' : ''}" style="--hu:${hue(u)}" onclick="CLUB.who('${jq(u)}')" tabindex="0" onkeydown="if(event.key==='Enter')CLUB.who('${jq(u)}')">
            <div class="kc-pc-top">${av(u, 72, { flag: 1, dot: false })}${st}</div>
            <h3><span data-nm="${esc(u)}">${esc(p.n || L('Learner'))}</span></h3>
            <p class="kc-pc-c">${flag(p.c)} ${esc(cname(p.c))}</p>
            <div class="kc-langbar"><span class="kc-lb nat">${esc(nat || '—')}<i class="kc-bar full"></i></span><span class="kc-swap">⇄</span><span class="kc-lb en">EN ${p.l ? `<b>${esc(p.l)}</b>` : ''}${lvDots(p.l)}</span></div>
            ${p.b ? `<p class="kc-pc-b">${esc(p.b)}</p>` : `<p class="kc-pc-b none">${LE('Learning English · {lv}', { lv: L(LV_INFO[p.l] || 'Intermediate') })}</p>`}
            ${ints.length ? `<div class="kc-ints">${ints.map(x => `<span>${INT_IC[x]} ${LE(x)}</span>`).join('')}</div>` : ''}
            <div class="kc-pc-a">${act}<button class="kc-pa green" onclick="event.stopPropagation();CLUB.callU('${jq(u)}')" ${can.ok ? '' : 'disabled'} aria-label="${LE('Voice call')}">${I('phone')}<span>${can.ok ? LE('Call') : LE(can.why)}</span></button></div>
        </article>`;
    }
    function paintPartners(soft) {
        const g = $('kc-grid'); if (!g) return;
        const list = partnerList(), lim = C.plim || 40;
        list.slice(0, lim).forEach(u => { ensureUser(u); uxLoad(u); });
        const html = list.length ? list.slice(0, lim).map(pCard).join('') + (list.length > lim ? `<button class="kc-btn ghost wide kc-more" onclick="CLUB.pmore()">${LE('Show more')}</button>` : '')
            : `<div class="kc-empty">${I('globe')}<h3>${LE('Nobody here yet')}</h3><p>${C.pf && C.pf !== 'all' ? LE('Try another filter.') : LE('Be the first one online. Try Random chat — we match you as soon as someone joins.')}</p></div>`;
        if (soft && g.innerHTML === html) return; g.innerHTML = html;
    }
    function lastSeenL(u) { const p = C.pres[u]; if (isOn(u)) return busy(u) ? L('In a call') : L('Online'); return p && p.t ? L('Seen {t}', { t: ago2(p.t) }) : L('Offline'); }
    function pf(f) { C.pf = f; C.plim = 40; document.querySelectorAll('.kc-chips button').forEach(b => { const on = b.getAttribute('onclick').indexOf("'" + f + "'") > 0; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); paintPartners(); }
    let pqT = 0;
    function pq(v) { C.pq = v; clearTimeout(pqT); pqT = setTimeout(() => paintPartners(), 120); }
    function pmore() { C.plim = (C.plim || 40) + 40; paintPartners(); }
    /* one tap: call a learner who is online, free and open to calls — friends and people at my level first */
    async function callNow() {
        if (!C.db) { await enter(); if (!C.db) return; }
        const my = (C.me && C.me.l) || 'B1';
        const list = onlineList().filter(u => !busy(u) && callAllowed(u).ok);
        if (!list.length) { toast(L('Nobody is free to call right now. Try Random chat.')); return; }
        list.sort((a, b) => (C.fr[b] ? 2 : 0) + (uinfo(b).l === my ? 1 : 0) - (C.fr[a] ? 2 : 0) - (uinfo(a).l === my ? 1 : 0) + (Math.random() - .5) * .6);
        const u = list[0]; await ensureUser(u);
        const p = uinfo(u);
        sheet(`<div class="kc-ps">${av(u, 96, { flag: 1, ring: 1 })}<h3>${esc(p.n || L('Learner'))}</h3><p class="kc-ps-m">${flag(p.c)} ${esc(cname(p.c))}${p.l ? ` · <span class="kc-lv">${esc(p.l)}</span>` : ''}</p>${p.b ? `<p class="kc-ps-bio">“${esc(p.b)}”</p>` : ''}
            <div class="kc-acts"><button class="kc-act green" onclick="CLUB.closeSheet();CLUB.callU('${jq(u)}')">${I('phone')}<span>${LE('Call {n}', { n: esc((p.n || '').split(' ')[0] || L('them')) })}</span></button><button class="kc-act" onclick="CLUB.callNow()">${I('dice')}<span>${LE('Someone else')}</span></button></div></div>`, 'kc-sheet');
    }

    /* =================== Me =================== */
    function tMe() {
        const m = C.me, st = stats(), fr = Object.keys(C.fr).length, ps = prStats(), mins = Math.round(((st.s || 0) + (ps.s || 0)) / 60), nat = natLabel(m), mo = Object.values(C.moAll || {}).filter(x => x && x.u === C.uid).length;
        const lang = langRow(myLang()) || langRow('uz');
        return `<section class="kc-prof" style="--hu:${hue(C.uid)}">
                <button class="kc-avedit" onclick="CLUB.photo()" aria-label="${LE('Change your photo')}">${av(C.uid, 108, { dot: false })}<i>${I('cam')}</i></button>
                <h2>${esc(m.n)} <span>${flag(m.c)}</span></h2>
                <p class="kc-prof-m">${esc(cname(m.c))} · <span class="kc-lv">${esc(m.l)}</span></p>
                <div class="kc-langbar big"><span class="kc-lb nat">${esc(nat || L('My language'))}<i class="kc-bar full"></i></span><span class="kc-swap">⇄</span><span class="kc-lb en">English <b>${esc(m.l)}</b>${lvDots(m.l)}</span></div>
                <p class="kc-bio${m.b ? '' : ' none'}" onclick="CLUB.edit()">${m.b ? esc(m.b) : LE('Add a few words about you')}</p>
                ${intsOf(m).length ? `<div class="kc-ints c">${intsOf(m).map(x => `<span>${INT_IC[x]} ${LE(x)}</span>`).join('')}</div>` : ''}
                <button class="kc-btn ghost sm" onclick="CLUB.edit()">${I('edit')}<span>${LE('Edit profile')}</span></button><button class="kc-btn ghost sm" onclick="CLUB.who(CLUB._uid())">${I('eye')}<span>Public view</span></button>
            </section>
            <section class="kc-stats"><div><b id="kc-st-fr">${fr}</b><small>${LE('Friends')}</small></div><div><b>${st.p || 0}</b><small>${LE('Partners met')}</small></div><div><b>${mins}</b><small>${LE('Minutes')}</small></div><div><b>${mo}</b><small>${LE('Moments')}</small></div></section>
            ${meterCard()}
            <section class="kc-set">
                <button class="kc-row" onclick="CLUB.langSheet()"><span class="kc-ri a">${I('lang')}</span><span class="kc-rt"><b>Translation language</b><small>${lang ? lang[3] + ' ' + esc(lang[2]) : 'English'}</small></span>${I('chev')}</button>
                <div class="kc-row"><span class="kc-ri b">${I('phone')}</span><span class="kc-rt"><b>${LE('Who can call me')}</b><small>${LE('Friends always can')}</small></span><div class="kc-seg sm" role="radiogroup"><button role="radio" aria-checked="${m.w !== 'friends'}" class="${m.w !== 'friends' ? 'on' : ''}" onclick="CLUB.setW('all')">${LE('Everyone')}</button><button role="radio" aria-checked="${m.w === 'friends'}" class="${m.w === 'friends' ? 'on' : ''}" onclick="CLUB.setW('friends')">${LE('Friends')}</button></div></div>
                <label class="kc-row"><span class="kc-ri c">${I('globe')}</span><span class="kc-rt"><b>${LE('Show me as online')}</b><small>${LE('Others can see you and call you')}</small></span><input type="checkbox" class="kc-sw" ${m.on !== false ? 'checked' : ''} onchange="CLUB.setOn(this.checked)"></label>
                ${alertsRow()}
                <button class="kc-row" onclick="CLUB.tab('practice')"><span class="kc-ri d">${I('mic')}</span><span class="kc-rt"><b>${LE('Solo practice')}</b><small>${LE('Speak and get AI feedback')}</small></span>${I('chev')}</button>
                <button class="kc-row" onclick="CLUB.savedSheet()"><span class="kc-ri a">${I('bookmark')}</span><span class="kc-rt"><b>${LE('Saved phrases')}</b><small>${LE('Words and corrections you kept')}</small></span><em>${savedList().length}</em></button>
                <button class="kc-row" onclick="CLUB.blockedList()"><span class="kc-ri e">${I('shield')}</span><span class="kc-rt"><b>${LE('Blocked learners')}</b><small>${LE('People you will not see again')}</small></span><em>${blocked().length}</em></button>
                <label class="kc-row"><span class="kc-ri b">${I('pin')}</span><span class="kc-rt"><b>${LE('Pinned message bar')}</b><small>${LE('Show the pinned message at the top of each chat')}</small></span><input type="checkbox" class="kc-sw" ${pinBarOn() ? 'checked' : ''} onchange="CLUB.setPinBar(this.checked)"></label>
                <button class="kc-row" onclick="CLUB.backupAsk()"><span class="kc-ri c">${I('shield')}</span><span class="kc-rt"><b>${LE('Chat backup')}</b><small>${lsGet('lr_club_bak', 0) ? LE('Encrypted backup is on') : LE('Set a password to keep your chats on a new phone')}</small></span>${I('chev')}</button>
                <button class="kc-row" onclick="CLUB.rules()"><span class="kc-ri b">${I('info')}</span><span class="kc-rt"><b>${LE('Club rules and safety')}</b><small>${LE('How to stay safe in the club')}</small></span>${I('chev')}</button>
            </section>`;
    }
    function setW(w) { C.me.w = w; lsSet(LSK, C.me); publishMe(false); render(); }
    function setOn(on) { C.me.on = !!on; lsSet(LSK, C.me); presence(true); toast(on ? L('Others can see you online') : L('You are hidden. Friends cannot see you online')); }

    /* ---------- join and edit ---------- */
    function vJoin() {
        const m = C.me || {}; let u = {}; try { u = state.user || {}; } catch (e) { }
        const n = m.n || (u.name && u.name !== 'Guest Learner' ? String(u.name).slice(0, 20) : '');
        const guessC = m.c || (() => { const r = (navigator.language || '').split('-')[1]; return r && CC.some(x => x[0] === r.toUpperCase()) ? r.toUpperCase() : 'UZ'; })();
        const lv = m.l || (/ielts/i.test(u.target || '') ? 'IELTS' : 'B1');
        const nl = m.nl || (() => { try { const x = window.LRLP && LRLP.main && LRLP.main(); if (langRow(x)) return x; } catch (e) { } return COUNTRY_LANG[guessC] || (CLL !== 'en' ? CLL : 'uz'); })();
        if (!C.draftA && C.draftA !== '') C.draftA = m.a || '';
        if (!C.draftI) C.draftI = intsOf(m);
        const editing = !!m.ok;
        return `<div class="lc kc-solo"><header class="kc-top">${editing ? `<button type="button" class="kc-ib" onclick="CLUB.cancelEdit()" aria-label="${LE('Back')}">${I('back')}</button>` : `<button type="button" class="kc-ib" onclick="CLUB.exit()" aria-label="${LE('Back')}">${I('back')}</button>`}<h1>${editing ? LE('Edit profile') : LE('Speaking Club')}</h1><button type="button" class="kc-ib" onclick="CLUB.langSheet()" aria-label="Translation language">${I('lang')}</button></header>
            <main class="kc-body"><form class="kc-join" onsubmit="CLUB.join(event)">
            ${editing ? '' : `<div class="kc-join-hero"><div class="kc-join-art" aria-hidden="true">${['🇺🇿', '🇬🇧', '🇹🇷', '🇯🇵', '🇧🇷', '🇰🇿', '🇪🇸', '🇮🇳'].map((f, i) => `<span style="--i:${i}">${f}</span>`).join('')}</div><h2>${LE('Talk with the world in English')}</h2><p>${LE('Chats, calls, voice rooms and moments with learners from 80+ countries. Free to join.')}</p></div>`}
            <button type="button" class="kc-avedit" onclick="CLUB.photo(true)" aria-label="${LE('Add a photo')}">${draftAv(96)}<i>${I('cam')}</i></button>
            <label class="kc-f"><span>${LE('Your name')}</span><input id="sc-n" maxlength="20" autocomplete="nickname" value="${esc(n)}" placeholder="${LE('e.g. Aziz')}" required></label>
            <div class="kc-f2"><label class="kc-f"><span>${LE('Country')}</span><select id="sc-c">${CC.map(x => `<option value="${x[0]}"${x[0] === guessC ? ' selected' : ''}>${flag(x[0])} ${esc(x[1])}</option>`).join('')}</select></label>
                <label class="kc-f"><span>${LE('My language')}</span><select id="sc-nl">${CL_LANGS.map(x => `<option value="${x[0]}"${x[0] === nl ? ' selected' : ''}>${x[3]} ${esc(x[2])}</option>`).join('')}<option value="xx"${nl === 'xx' ? ' selected' : ''}>🌍 ${LE('Another language')}</option></select></label></div>
            <div class="kc-f"><span>${LE('Your English level')}</span><div class="kc-lvpick" role="radiogroup">${LV.map(x => `<button type="button" role="radio" aria-checked="${x === lv}" class="${x === lv ? 'on' : ''}" onclick="CLUB.pickLv(this)"><b>${x}</b><small>${LE(LV_INFO[x])}</small></button>`).join('')}</div></div>
            <div class="kc-f"><span>${LE('Interests')} <em>${LE('up to 5')}</em></span><div class="kc-intpick">${INTERESTS.map(x => `<button type="button" class="${C.draftI.includes(x) ? 'on' : ''}" onclick="CLUB.pickInt(this,'${x}')">${INT_IC[x]} ${LE(x)}</button>`).join('')}</div></div>
            <label class="kc-f"><span>${LE('About me')} <em>${LE('optional')}</em></span><textarea id="sc-b" maxlength="120" rows="2" placeholder="${LE('e.g. Medical student from Tashkent. I love football and travel.')}">${esc(m.b || '')}</textarea></label>
            ${editing ? '' : `<div class="kc-rules"><b>${I('shield')} ${LE('Club rules')}</b><ul><li>${LE('Speak English and be kind — everyone is learning.')}</li><li>${LE('Never share your phone number, address, social media or passwords.')}</li><li>${LE('Block or report anyone who makes you uncomfortable.')}</li></ul></div>
            <label class="kc-chk"><input type="checkbox" id="sc-ok"${m.ok ? ' checked' : ''}><span>${LE('I agree to the club rules')}</span></label>`}
            <p class="kc-err" id="sc-jerr" role="alert"></p>
            <button class="kc-btn big wide">${editing ? LE('Save changes') : LE('Join the club')}</button>
        </form></main></div>`;
    }
    function pickLv(b) { b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); }
    function pickInt(b, x) {
        const a = C.draftI || (C.draftI = []); const i = a.indexOf(x);
        if (i >= 0) a.splice(i, 1); else { if (a.length >= 5) return toast(L('Choose up to 5')); a.push(x); }
        b.classList.toggle('on', a.includes(x)); vib(6);
    }
    function join(e) {
        e.preventDefault();
        const n = scrub(($('sc-n').value || '').replace(/\s+/g, ' ').trim()).slice(0, 20);
        const c = $('sc-c').value; const on = document.querySelector('.kc-lvpick .on b'); const l = on ? on.textContent : 'B1';
        const nl = ($('sc-nl') || {}).value || '';
        const b = scrub(($('sc-b').value || '').replace(/\s+/g, ' ').trim()).slice(0, 120);
        const err = (t) => { const x = $('sc-jerr'); if (x) x.textContent = t; };
        if (n.length < 2 || /[•\[\]]/.test(n)) return err(L('Please enter a real first name (2–20 letters).'));
        const ok = $('sc-ok'); if (ok && !ok.checked) return err(L('Please agree to the club rules.'));
        const prev = C.me || {}; const a = C.draftA != null ? C.draftA : (prev.a || '');
        const i = (C.draftI || []).filter(x => INTERESTS.includes(x)).slice(0, 5).join(',');
        C.me = Object.assign({}, prev, { n, c, l, b, a, nl, i, ok: 1, av: a !== (prev.a || '') ? Date.now() : (prev.av || (a ? 1 : 0)) }); C.draftA = null; C.draftI = null; lsSet(LSK, C.me);
        const editing = !!prev.ok;
        if (C.db) { publishMe(a !== (prev.a || '')); if (C.roomPres) { const p = C.roomPres; C.roomPres = null; setRoomPresence(p); } }
        if (editing) { C.v = 'shell'; C.tab = 'me'; toast('✓ ' + L('Profile saved')); render(); }
        else { C.v = 'loading'; C.tab = 'partners'; render(); enter(true).then(() => { if (C.db) publishMe(true); }); }
    }
    function cancelEdit() { C.draftA = null; C.draftI = null; C.v = 'shell'; C.tab = 'me'; render(); }
    function edit() { C.draftA = (C.me || {}).a || ''; C.draftI = intsOf(C.me); C.v = 'join'; render(); }

    /* ---------- someone's profile ---------- */
    async function who(u) {
        if (!u) return; const self = u === C.uid;
        const draw = () => {
            if (self) { const me = C.me || {}; C.users[u] = Object.assign(C.users[u] || {}, { n: me.n, c: me.c, l: me.l, b: me.b, i: me.i, nl: me.nl, a: me.a }); }
            const p = uinfo(u), fr = !!C.fr[u], out = lsGet(LSO, {})[u], inReq = C.reqIn[u], can = callAllowed(u), ints = intsOf(p), nat = natLabel(p);
            const act = fr ? `<button class="kc-act" onclick="CLUB.dm('${jq(u)}')">${I('chat')}<span>${LE('Message')}</span></button>`
                : inReq ? `<button class="kc-act blue" onclick="CLUB.acceptReq('${jq(u)}')">${I('check')}<span>${LE('Accept friend')}</span></button>`
                    : out ? `<button class="kc-act" disabled>${I('check')}<span>${LE('Request sent')}</span></button>`
                        : `<button class="kc-act blue" onclick="CLUB.addFriend('${jq(u)}')">${I('addf')}<span>${LE('Add friend')}</span></button>`;
            return `<div class="kc-ps" style="--hu:${hue(u)}">${av(u, 104, { flag: 1, ring: 1 })}<h3><span data-nm="${esc(u)}">${esc(p.n || L('Learner'))}</span></h3>
                <p class="kc-ps-m">${flag(p.c)} ${esc(cname(p.c))}${p.l ? ` · <span class="kc-lv">${esc(p.l)}</span>` : ''}</p>
                <p class="kc-ps-st${isOn(u) ? ' on' : ''}"><i></i>${esc(lastSeenL(u))}${fr ? ' · ' + LE('friend') : ''}</p>
                <div class="kc-langbar"><span class="kc-lb nat">${esc(nat || '—')}<i class="kc-bar full"></i></span><span class="kc-swap">⇄</span><span class="kc-lb en">EN ${p.l ? `<b>${esc(p.l)}</b>` : ''}${lvDots(p.l)}</span></div>
                ${p.b ? `<p class="kc-ps-bio">“${esc(p.b)}”</p>` : ''}
                ${ints.length ? `<div class="kc-ints c">${ints.map(x => `<span>${INT_IC[x]} ${LE(x)}</span>`).join('')}</div>` : ''}
                ${self ? `<p class="kc-ps-self">${I('eye')} This is how other learners see your profile.</p>` : ''}
                <div id="kc-ps-mo" class="kc-ps-mo">${psMoHtml(u)}</div>
                ${self ? `<div class="kc-acts"><button class="kc-act blue" onclick="CLUB.closeSheet();CLUB.edit()">${I('edit')}<span>Edit profile</span></button></div>` : `<div class="kc-acts${fr ? ' three' : ''}"><button class="kc-act green" onclick="CLUB.closeSheet();CLUB.callU('${jq(u)}')" ${can.ok ? '' : 'disabled'}>${I('phone')}<span>${can.ok ? LE('Voice call') : LE(can.why)}</span></button>${fr ? `<button class="kc-act green" onclick="CLUB.closeSheet();CLUB.vcall('${jq(u)}')" ${can.ok ? '' : 'disabled'}>${I('video')}<span>${LE('Video')}</span></button>` : ''}${act}</div>`}
                ${self ? '' : `<div class="kc-ps-more">${fr ? `<button onclick="CLUB.unfriend('${jq(u)}')">${LE('Remove friend')}</button>` : ''}<button onclick="CLUB.block('${jq(u)}')">${LE('Block')}</button><button class="red" onclick="CLUB.report('${jq(u)}')">${LE('Report')}</button></div>`}</div>`;
        };
        sheet(draw(), 'kc-sheet'); C.sheetU = u; uxLoad(u); psMoLoad(u);
        await ensureUser(u, true);
        const sh = document.querySelector('#sc-sheet .sc-sheet'); if (sh && C.sheetU === u) sh.innerHTML = '<span class="sc-grab" aria-hidden="true"></span>' + draw();
    }

    const PSMO = {};
    function psMoHtml(u) {
        const l = PSMO[u] || (C.moAll ? Object.keys(C.moAll).map(k => Object.assign({ id: k }, C.moAll[k])).filter(p => p.u === u) : null);
        if (!l) return '';
        if (!l.length) return `<h4>Moments</h4><p class="kc-ps-none">No moments yet.</p>`;
        return `<h4>Moments <em>${l.length}</em></h4>${l.sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 4).map(p => `<button class="kc-ps-mi" onclick="CLUB.closeSheet();CLUB.tab('moments')"><span>${esc(String(p.x || (p.v ? '🎤 Voice moment' : '📷 Photo')).slice(0, 140))}</span><small>${esc(ago(p.t))}</small></button>`).join('')}`;
    }
    async function psMoLoad(u) {
        if (!C.db || PSMO[u]) return;
        try {
            const v = (await C.db.ref('club/mo').orderByChild('u').startAt(u).endAt(u).limitToLast(12).once('value')).val() || {};
            PSMO[u] = Object.keys(v).map(k => Object.assign({ id: k }, v[k])).filter(p => p.u === u);
            setTimeout(() => { delete PSMO[u]; }, 60000);
            const box = $('kc-ps-mo'); if (box && C.sheetU === u) box.innerHTML = psMoHtml(u);
        } catch (e) { }
    }

    /* ---------- random partner: matching screen and the 1-to-1 chat ---------- */
    function vSearch() {
        const late = Date.now() - (C.searchT || 0) > 60000, fl = ['TR', 'BR', 'IN', 'KZ', 'VN', 'EG', 'ID', 'PL', 'MX', 'JP'];
        return `<div class="lc kc-solo"><header class="kc-top"><button class="kc-ib" onclick="CLUB.cancel()" aria-label="${LE('Cancel')}">${I('x')}</button><h1>${LE('Random chat')}</h1></header>
            <div class="kc-seek"><div class="kc-radar" aria-hidden="true"><i></i><i></i><i></i>${av(C.uid, 96, { dot: false })}${fl.map((c, i) => `<span style="--i:${i}">${flag(c)}</span>`).join('')}</div>
            <h2>${late ? LE('Still looking…') : LE('Finding someone to talk to')}</h2>
            <p>${late ? LE('Not many learners are free right now. Keep waiting, or join a voice room.') : LE('We look for a learner from another country at your level. This usually takes under a minute.')}</p>
            <div class="kc-row-b"><button class="kc-btn ghost" onclick="CLUB.cancel()">${LE('Cancel')}</button>${late ? `<button class="kc-btn" onclick="CLUB.cancel();CLUB.tab('rooms')">${LE('Voice rooms')}</button>` : ''}</div></div></div>`;
    }
    function cancel() { stopSearch(); hideFloat(); home(); }
    async function leave() { await endPair(); hideFloat(); home(); }
    function pairFriendBtn(u) {
        const fr = u && C.fr[u], out = u && (lsGet(LSO, {})[u]), inReq = u && C.reqIn[u], ended = C.pair && C.pair.ended;
        return fr ? `<button class="kc-chipb ok" onclick="CLUB.dm('${jq(u)}')">${I('chat')}${LE('Friends')}</button>`
            : inReq ? `<button class="kc-chipb" onclick="CLUB.acceptReq('${jq(u)}')">${I('check')}${LE('Accept')}</button>`
                : out ? `<button class="kc-chipb" disabled>${I('check')}${LE('Sent')}</button>`
                    : `<button class="kc-chipb" onclick="CLUB.addFriend('${jq(u)}')" ${ended ? 'disabled' : ''}>${I('addf')}${LE('Add friend')}</button>`;
    }
    function vPair() {
        const pr = C.pair || {}, p = pr.peer || {}, u = p.uid, ended = pr.ended;
        return `<div class="lc kc-solo"><div class="kc-thread sc-pairchat">
            <header class="kc-th-hd"><button class="kc-ib" onclick="CLUB.leave()" aria-label="${LE('Leave this chat')}">${I('back')}</button>
                <button class="kc-th-who" onclick="CLUB.who('${jq(u)}')">${av(u, 40, { flag: 1 })}<span><b data-nm="${esc(u)}">${esc(p.n || L('Partner'))}</b><small>${esc(cname(p.c))}${p.l ? ' · ' + esc(p.l) : ''}</small></span></button>
                <span id="sc-pfb">${pairFriendBtn(u)}</span>
                <button class="kc-ib green" onclick="CLUB.callPair()" aria-label="${LE('Voice call')}"${ended ? ' disabled' : ''}>${I('phone')}</button>
                <button class="kc-ib" onclick="CLUB.menu()" aria-label="${LE('More')}">${I('more')}</button></header>
            <div class="kc-msgs" id="sc-msgs" aria-live="polite"></div>
            ${ended ? `<div class="kc-endbar"><p>${LE('{n} left the chat.', { n: esc(p.n || L('Your partner')) })}</p><div class="kc-row-b">${C.fr[u] ? '' : `<button class="kc-btn ghost" onclick="CLUB.addFriend('${jq(u)}')">${I('addf')}<span>${LE('Add friend')}</span></button>`}<button class="kc-btn" onclick="CLUB.next()">${LE('Find a new partner')}</button></div></div>`
                : `<div class="kc-icecard"><span class="kc-ick">${LE('Icebreaker')}</span><span class="kc-icq" id="sc-icq">${esc(C.iceQ || (C.iceQ = ICE[Math.floor(Math.random() * ICE.length)]))}</span><button type="button" onclick="CLUB.ask()">${LE('Ask')}</button><button type="button" class="kc-ib sm" onclick="CLUB.ice()" aria-label="${LE('Another question')}">${I('dice')}</button></div>`}
            ${composer(ended ? { off: L('Chat ended') } : { max: 300, ph: L('Message in English…'), voice: 1 })}
        </div></div>`;
    }
    /* the old text rooms became voice rooms */
    function vRoom() { C.v = 'shell'; C.tab = 'rooms'; return vShell(); }
    function open() { tab('rooms'); }
    function tRooms() { return vrListHtml(); }
    function paintRooms() { vrPaintList(); }
    function paintOnRow() { if (C.v === 'shell' && C.tab === 'partners') paintPartners(true); }

    /* ---------- the older parts of the club (calls, alerts, practice, toasts) speak the chosen language too ---------- */
    function LT(m) {
        return m;
        const s = String(m), D = window.LRCL_I18N; if (!D) return s;
        const mm = /^(\s*)([^\p{L}\p{N}]*?)([\p{L}\p{N}][\s\S]*?)(\s*)$/u.exec(s); if (!mm || !D[mm[3]]) return s;
        const t = L(mm[3]); return t === mm[3] ? s : mm[1] + mm[2] + t + mm[4];
    }
    const LT_SKIP = '.sc-b,.kc-b,.kc-mo-x,.kc-cmts,.kc-vr-chat,[data-nm],.kc-mq,.kc-sv,.kc-tr-out,.kc-trx,.kc-langs,.kc-icq,#kc-vr-q,textarea,select,script,style';
    const LT_ZONE = '#club-root,.sc-sheet-bg,.sc-call,.sc-inc,.sc-callpill,.sc-float,.kc-vrpill';
    const LT_ATTR = ['aria-label', 'placeholder', 'title'];
    function trAttr(el) { for (const a of LT_ATTR) { const v = el.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const t = LT(v); if (t !== v) el.setAttribute(a, t); } } }
    function trDom(root) {
        if (CLL === 'en' || !window.LRCL_I18N || !root) return;
        if (root.nodeType === 3) { const p = root.parentElement; if (p && !p.closest(LT_SKIP)) { const v = root.nodeValue, t = LT(v); if (t !== v) root.nodeValue = t; } return; }
        if (root.nodeType !== 1 || root.closest(LT_SKIP)) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (/[A-Za-z]/.test(n.nodeValue) && !n.parentElement.closest(LT_SKIP)) ? 1 : 3 });
        let n; while ((n = w.nextNode())) { const v = n.nodeValue, t = LT(v); if (t !== v) n.nodeValue = t; }
        trAttr(root); root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(trAttr);
    }
    try {
        new MutationObserver(list => {
            return;
            for (const r of list) r.addedNodes.forEach(n => {
                if (n.nodeType === 3) { const p = n.parentElement; if (p && p.closest(LT_ZONE)) trDom(n); }
                else if (n.nodeType === 1 && (n.closest(LT_ZONE) || n.querySelector(LT_ZONE))) trDom(n);
            });
        }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) { }
    function meterCard() {
        if (paid()) return `<section class="cx-meter pro" id="cx-meter"><span class="cx-qi d">${I('sparkle')}</span><div><h4>${LE('Unlimited speaking')}</h4><p>${LE('Your plan has no daily limit for calls or practice.')}</p></div></section>`;
        const l = tmLeft(), f = 1 - l / FREE_SEC;
        return `<section class="cx-meter${l <= 60 ? ' low' : ''}" id="cx-meter"><span class="cx-qi ${l ? 'b' : 'c'}">${I('clock')}</span><div class="cx-mb"><h4>${l ? LE('{t} free speaking left today', { t: dur(Math.ceil(l)) }) : LE('Free time is over for today')}</h4><div class="cx-bar"><i style="width:${Math.round(f * 100)}%"></i></div><p>${LE('Calls and solo practice share 12 free minutes a day. Pro is unlimited.')}</p></div><button class="cx-cta sm" onclick="CLUB.upgrade()"><span>${LE('Go Pro')}</span></button></section>`;
    }

    /* =================== chat screens and learning tools =================== */
    /* replies, corrections and unsent messages travel inside the text itself, so every database rule that accepts
       a chat message accepts these too: ⁣C⁣original⁣fixed · ⁣R⁣uid⁣quote⁣text · ⁣D */
    const SEP = '⁣';
    const encCorr = (o, f) => SEP + 'C' + SEP + String(o).slice(0, 260) + SEP + String(f).slice(0, 300);
    const encReply = (u, q, x) => SEP + 'R' + SEP + u + SEP + String(q).replace(new RegExp(SEP, 'g'), '').slice(0, 90) + SEP + x;
    function decMsg(x) {
        x = String(x == null ? '' : x); if (x.charAt(0) !== SEP) return { k: 't', x };
        const p = x.split(SEP);
        if (p[1] === 'C' && p.length >= 4) return { k: 'c', o: p[2], f: p.slice(3).join(' ') };
        if (p[1] === 'R' && p.length >= 5) return { k: 'r', qu: p[2], qx: p[3], x: p.slice(4).join(' ') };
        if (p[1] === 'D') return { k: 'd' };
        return { k: 't', x: x.replace(new RegExp(SEP, 'g'), '') };
    }
    function decPreview(x) { const d = decMsg(x); return d.k === 'c' ? '✎ ' + d.f : d.k === 'r' ? d.x : d.k === 'd' ? '' : d.x; }
    const plainOf = (d) => d.k === 'c' ? d.f : d.k === 'd' ? '' : d.x || '';

    function threadInner(u) {
        const p = uinfo(u), fr = !!C.fr[u];
        return `<div class="kc-thread sc-dm" data-u="${esc(u)}">
            <header class="kc-th-hd"><button class="kc-ib sc-thback" onclick="CLUB.back()" aria-label="${LE('Back to chats')}">${I('back')}</button>
                <button class="kc-th-who" onclick="CLUB.who('${jq(u)}')">${av(u, 40)}<span><b><span data-nm="${esc(u)}">${esc(p.n || L('Learner'))}</span> <i>${flag(p.c)}</i><em class="kc-ttlb" id="kc-ttlb" aria-hidden="true">${I('clock')}</em>${p.l ? ` <em class="kc-lv">${esc(p.l)}</em>` : ''}</b><small id="sc-th-st">${esc(lastSeenL(u))}</small></span></button>
                ${fr ? `<button class="kc-ib green" onclick="CLUB.vcall('${jq(u)}')" aria-label="${LE('Video call')}" title="${LE('Video call')}">${I('video')}</button>` : ''}<button class="kc-ib green" onclick="CLUB.callU('${jq(u)}')" aria-label="${LE('Voice call')}" title="${LE('Voice call')}">${I('phone')}</button>
                <button class="kc-ib" onclick="CLUB.thMenu()" aria-label="${LE('More')}">${I('more')}</button>
                <div class="kc-hsrch" id="kc-sbar" hidden></div></header>
            <div class="kc-pinbar" id="kc-pinbar" hidden></div>
            <div class="kc-msgs" id="sc-msgs" aria-live="polite"></div>
            <div class="sc-typing kc-typing" id="sc-typing" hidden><span><i></i><i></i><i></i></span></div>
            ${fr ? composer({ voice: 1, attach: 1 }) : composer({ off: L('You are no longer friends. Add each other again to chat.') })}
        </div>`;
    }
    function vThreadPage() { return `<div class="lc kc-solo">${C.th ? threadInner(C.th.u) : ''}</div>`; }
    function composer(o) {
        o = o || {};
        if (o.off) return `<div class="sc-comp kc-comp off"><p>${esc(o.off)}</p></div>`;
        return `<form class="sc-comp kc-comp" id="sc-comp" onsubmit="CLUB.send(event)" autocomplete="off">
            <div id="kc-replybar" class="kc-replybar" hidden></div>
            <div class="kc-comp-row">
            ${o.attach ? `<button type="button" class="kc-cb sc-att" onclick="CLUB.attach()" aria-label="${LE('Send a photo, video or file')}">${I('plus')}</button>` : ''}
            <div class="kc-comp-in"><textarea id="sc-x" rows="1" maxlength="${o.max || 600}" placeholder="${esc(o.ph || L('Message'))}" oninput="CLUB.typing(this)" onkeydown="CLUB.key(event)" enterkeyhint="send"></textarea>
                ${o.attach ? `<button type="button" class="kc-cb sm" id="kc-stkb" onclick="CLUB.stickers()" aria-label="${LE('Stickers')}" title="${LE('Stickers')}">${STK_IC}</button>` : ''}
                <button type="button" class="kc-cb sm" id="kc-trb" onclick="CLUB.trDraft()" aria-label="${LE('Write in your language, send in English')}" title="${LE('Write in your language, send in English')}">${I('lang')}</button>
                <button type="button" class="kc-cb sm sc-fixb" id="sc-fixb" onclick="CLUB.fix()" aria-label="${LE('AI: better English, or reply ideas')}" title="${LE('AI: better English, or reply ideas')}">${I('wand')}</button></div>
            ${o.voice ? `<button type="button" class="kc-cb mic sc-rec" id="sc-recb" onclick="CLUB.rec()" aria-label="${LE('Record a voice message')}">${I('mic')}</button>` : ''}
            <button class="kc-cb send sc-send" id="sc-sendb" aria-label="${LE('Send')}">${I('send')}</button></div></form>`;
    }
    function paintThread() { const th = C.th; if (!th) return; pinPaint(); ttlPaint(); const s = $('sc-th-st'); if (s) { s.textContent = th.typ ? L('typing…') : lastSeenL(th.u); s.classList.toggle('on', isOn(th.u) || !!th.typ); } }
    function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(132, t.scrollHeight) + 'px'; const f = $('sc-comp'); if (f) f.classList.toggle('has-text', !!t.value.trim()); }

    /* ---------- one message ---------- */
    C.msgs = {};
    function msgNode(id, m, ctx) {
        const me = m.u === C.uid;
        if (m.t && (!C.lastDay || new Date(C.lastDay).toDateString() !== new Date(m.t).toDateString())) { C.lastDay = m.t; C.lastAuthor = null; pushNode(dayNode(m.t)); }
        if (m.k === 'call' || m.k === 'missed') {
            const d = document.createElement('div'); d.className = 'kc-ev' + (m.k === 'missed' ? ' miss' : ''); d.dataset.id = id;
            d.innerHTML = `${I('phone')}<span>${m.k === 'missed' ? (me ? LE('Call not answered') : LE('Missed call')) : (me ? LE('Outgoing call') : LE('Incoming call')) + ' · ' + dur(m.d)}</span><time>${hhmm(m.t)}</time>`;
            C.lastAuthor = null; return d;
        }
        const cont = C.lastAuthor === m.u && m.t - (C.lastT || 0) < 300000; C.lastAuthor = m.u; C.lastT = m.t;
        const dec = (m.f && m.f.k) || m.v ? { k: 't', x: m.x || '' } : decMsg(m.x);
        C.msgs[id] = { m, dec, me, ctx };
        const d = document.createElement('div'); d.className = 'sc-m kc-m' + (me ? ' me' : '') + (cont ? ' cont' : '') + (me && C.pendIds && C.pendIds.has(id) ? ' pend' : '') + (dec.k === 'c' ? ' corr' : '') + (dec.k === 'd' ? ' del' : ''); d.dataset.u = m.u; d.dataset.id = id; d.dataset.t = m.t || 0;
        const showAv = ctx === 'room' && !me;
        const name = showAv && !cont ? `<button class="kc-nm" style="--hu:${hue(m.u)}" onclick="CLUB.who('${jq(m.u)}')"><span data-nm="${esc(m.u)}">${esc(m.n || uinfo(m.u).n || L('Learner'))}</span></button>` : '';
        const tick = me && ctx === 'dm' ? `<span class="sc-tk" aria-label="${LE('sent')}">${I('check')}${I('check')}</span>` : '';
        let body;
        if (m.f && typeof m.f === 'object' && !['img', 'vid', 'file'].includes(m.f.k)) m.f = null;
        if (m.sk && STKM[m.sk] && !(m.f && m.f.k)) { const k = STKM[m.sk]; body = `<div class="kc-stk" style="--h:${k[3]}"><span class="kc-stk-e">${k[1]}</span><b>${esc(k[2])}</b></div>`; d.classList.add('stk', 'bare'); }
        else if (m.f && m.f.k && ctx === 'dm') { MEDIA.msgs[id] = m; body = mediaHtml(id, m.f, m.x); d.classList.add('media', 'mk-' + m.f.k); if (!m.x && m.f.k !== 'file') d.classList.add('bare'); }
        else if (m.v) {
            const tx = vttGet(id);
            body = `<div class="sc-voice kc-voice" data-vid="${esc(id)}"><button type="button" class="sc-vplay" onclick="event.stopPropagation();CLUB.playV('${jq(id)}')" aria-label="${LE('Play voice message')}">${I('play')}</button><span class="sc-wave">${bars(m.w, id)}</span><time>${dur(m.d)}</time></div>`
                + (tx ? `<p class="kc-vtx">${esc(tx)}</p>` : `<button type="button" class="kc-vttb" onclick="event.stopPropagation();CLUB.vtt('${jq(id)}')">${I('textlines')}${LE('Text')}</button>`);
        }
        else if (dec.k === 'd') body = `<p class="kc-delt">${I('x')} ${LE('Message deleted')}</p>`;
        else if (dec.k === 'c') body = `<div class="kc-corr"><span class="kc-corr-h">${I('pen')} ${me ? LE('You corrected') : LE('Correction for you')}</span><s>${esc(scrub(dec.o))}</s><p>${marked(dec.o, scrub(dec.f))}</p></div>`;
        else if (dec.k === 'r') { const qn = dec.qu === C.uid ? L('You') : (uinfo(dec.qu).n || L('Learner')); body = `<div class="kc-quote"><b>${esc(qn)}</b><span>${esc(dec.qx)}</span></div><p>${esc(scrub(dec.x)).replace(/\n/g, '<br>')}</p>`; }
        else body = `<p>${esc(scrub(dec.x)).replace(/\n/g, '<br>')}</p>`;
        const can = dec.k !== 'd';
        d.innerHTML = (showAv ? `<span class="kc-mav">${cont ? '' : av(m.u, 30, { dot: false })}</span>` : '') + `<div class="sc-b kc-b"${can ? ` onclick="CLUB.mMenu('${jq(id)}')" oncontextmenu="event.preventDefault();CLUB.mMenu('${jq(id)}')"` : ''}>${name}${body}<span class="kc-meta"><i class="kc-pini" aria-label="${LE('Pinned')}">${I('pin')}</i>${m.ex ? `<i class="kc-exi" title="${LE('Disappearing')}">${I('clock')}</i>` : ''}${m.ed && dec.k !== 'd' ? `<i class="kc-edl" title="${LE('edited')}" aria-label="${LE('edited')}">${I('pen')}</i>` : ''}<time>${hhmm(m.t)}</time>${tick}</span></div>${ctx === 'dm' ? `<div class="kc-rxs">${rxHtml(id)}</div>` : ''}`;
        if (m.v) { C.vnotes = C.vnotes || {}; C.vnotes[id] = { v: m.v, d: m.d, u: m.u, src: ctx === 'pair' ? 'callv' : 'dmv', cid: ctx === 'pair' ? (C.pair && C.pair.cid) : (C.th && C.th.cid), peer: ctx === 'pair' ? (C.pair && C.pair.peer.uid) : (C.th && C.th.u) }; }
        if (ctx === 'room' && !me) ensureUser(m.u);
        if (dec.k === 'd') { d.hidden = true; d.classList.add('gone'); C.lastAuthor = null; }   // unsent: gone for both, no trace left
        return d;
    }
    /* the action sheet: everything a learner can do with a message */
    function mMenu(id) {
        const r = C.msgs[id]; if (!r) return; const { m, dec, me, ctx } = r; const txt = plainOf(dec), voice = !!m.v, media = !!(m.f && m.f.k);
        if (window.getSelection && String(window.getSelection()).trim().length > 1) return;
        const canRecall = me && ctx === 'dm' && dec.k !== 'd';
        const b = (ic, t, fn, cls) => `<button class="kc-mi${cls ? ' ' + cls : ''}" onclick="CLUB.closeSheet();${fn}">${I(ic)}<span>${LE(t)}</span></button>`;
        const q = jq(id);
        const pinned = ctx === 'dm' && C.th && C.th.pin && C.th.pin.id === id, mr = ctx === 'dm' && C.th && C.th.rx && C.th.rx[id] && C.th.rx[id][C.uid];
        sheet(`${ctx === 'dm' && dec.k !== 'd' ? `<div class="kc-rxpick" role="group" aria-label="${LE('React')}">${RX.map(e => `<button type="button" class="${mr === e ? 'on' : ''}" onclick="CLUB.mReact('${q}','${e}')">${e}</button>`).join('')}</div>` : ''}${txt ? `<p class="kc-mq">${esc(txt.slice(0, 220))}</p>` : ''}<div class="kc-mgrid">
            ${b('reply', 'Reply', `CLUB.mReply('${q}')`)}
            ${txt ? b('copy', 'Copy', `CLUB.mCopy('${q}')`) : ''}
            ${txt ? b('spk', 'Listen', `CLUB.mListen('${q}')`) : ''}
            ${txt ? b('lang', 'Translate', `CLUB.tr('${q}')`) : ''}
            ${txt && !me && (ctx === 'dm' || ctx === 'pair') && dec.k !== 'c' ? b('pen', 'Correct', `CLUB.mCorrect('${q}')`, 'hot') : ''}
            ${txt ? b('wand', 'AI grammar', `CLUB.mExplain('${q}')`) : ''}
            ${voice ? b('textlines', 'Voice to text', `CLUB.vtt('${q}')`) : ''}
            ${txt ? b('bookmark', 'Save', `CLUB.mSave('${q}')`) : ''}
            ${canEdit(r) ? b('edit', 'Edit', `CLUB.mEdit('${q}')`) : ''}
            ${ctx === 'dm' && dec.k !== 'd' ? b('pin', pinned ? 'Unpin' : 'Pin', pinned ? `CLUB.pin(null)` : `CLUB.pin('${q}')`) : ''}
            ${canRecall ? b('trash', 'Delete for everyone', `CLUB.mRecall('${q}')`, 'red') : ''}
        </div>`, 'kc-sheet kc-msheet');
    }
    function mReply(id) {
        const r = C.msgs[id]; if (!r) return; if (C.edit) editClear(); const t = r.m.v ? '🎤 ' + L('Voice message') : plainOf(r.dec) || '📎';
        C.reply = { id, u: r.m.u, x: t.slice(0, 90) };
        const bar = $('kc-replybar'); if (bar) { bar.hidden = false; bar.innerHTML = `${I('reply')}<span><b>${esc(r.m.u === C.uid ? L('You') : (uinfo(r.m.u).n || L('Learner')))}</b><small>${esc(C.reply.x)}</small></span><button type="button" class="kc-ib sm" onclick="CLUB.replyClear()" aria-label="${LE('Cancel')}">${I('x')}</button>`; }
        const i = $('sc-x'); if (i) i.focus();
    }
    function replyClear() { C.reply = null; const bar = $('kc-replybar'); if (bar) { bar.hidden = true; bar.innerHTML = ''; } }
    async function mCopy(id) { const r = C.msgs[id]; if (!r) return; const t = plainOf(r.dec); try { await navigator.clipboard.writeText(t); toast('✓ ' + L('Copied')); } catch (e) { toast(t.slice(0, 80)); } }
    function speak(t, lang) {
        try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).slice(0, 400)); u.lang = lang || 'en-US'; u.rate = .95; const vs = speechSynthesis.getVoices(); const v = vs.find(x => /^en(-|_)(US|GB)/i.test(x.lang) && /natural|google|samantha|daniel|aria|jenny/i.test(x.name)) || vs.find(x => /^en/i.test(x.lang)); if (v && (!lang || /^en/.test(lang))) u.voice = v; speechSynthesis.speak(u); }
        catch (e) { toast(L('Listening is not supported in this browser')); }
    }
    function mListen(id) { const r = C.msgs[id]; if (r) speak(plainOf(r.dec)); }
    async function tr(id) {
        const r = C.msgs[id]; const m = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(id) + '"]'); if (!r || !m) return;
        const old = m.querySelector('.kc-trx'); if (old) { old.remove(); return; }
        const t = plainOf(r.dec); if (!t) return;
        let L2 = myLang(); const enLike = /^[\x00-\x7F’‘“”–—…]*$/.test(t);
        if (L2 === 'en' && enLike) return toast(L('Choose your language in Me → App language to translate messages'));
        if (!enLike && L2 !== 'en' && r.me) L2 = 'en';
        const b = m.querySelector('.kc-b'); if (b) b.classList.add('busy');
        const out = await trText(t, enLike ? L2 : (L2 === 'en' ? 'en' : L2));
        if (b) b.classList.remove('busy');
        if (!out) return toast(L('Could not translate right now'));
        const x = document.createElement('p'); x.className = 'kc-trx'; x.lang = L2; x.textContent = out;
        const meta = m.querySelector('.kc-meta'); if (meta) meta.before(x);
    }
    function mCorrect(id) {
        const r = C.msgs[id]; if (!r) return; const t = plainOf(r.dec);
        C.corr = { id, o: t };
        sheet(`<p class="sc-sh-t">${I('pen')} ${LE('Correct this message')}</p><p class="kc-sh-sub">${LE('Fix the mistakes. Your friend sees the old and the new words.')}</p>
            <s class="kc-corr-o">${esc(t)}</s>
            <textarea id="kc-corr-x" class="kc-ta" rows="3" maxlength="300" oninput="CLUB.corrPrev()">${esc(t)}</textarea>
            <p class="kc-corr-p" id="kc-corr-p">${esc(t)}</p>
            <div class="kc-row-b"><button class="kc-btn ghost" onclick="CLUB.corrAI()">${I('wand')}<span>${LE('Ask AI')}</span></button><button class="kc-btn" onclick="CLUB.corrSend()">${I('send')}<span>${LE('Send correction')}</span></button></div>`, 'kc-sheet');
        setTimeout(() => { const x = $('kc-corr-x'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 80);
    }
    function corrPrev() { const x = $('kc-corr-x'), p = $('kc-corr-p'); if (x && p && C.corr) p.innerHTML = marked(C.corr.o, x.value); }
    async function corrAI() {
        if (!C.corr || !aiOk()) return toast(L('AI is not available right now'));
        const x = $('kc-corr-x'); if (x) x.classList.add('busy');
        let res = null; const sys = 'Correct the grammar, spelling and word choice of this chat message written by an English learner. Keep the meaning, tone and emojis. Change as little as possible. Reply with JSON only: {"better": "the corrected message"}';
        try { res = await aiJson(sys, C.corr.o); } catch (e) { try { res = await aiJson(sys, C.corr.o, 'gpt-4o-mini'); } catch (y) { } }
        if (x) x.classList.remove('busy');
        if (!res || !res.better) return toast(L('AI could not answer. Try again in a moment.'));
        if (x) { x.value = scrub(res.better).slice(0, 300); corrPrev(); }
    }
    async function corrSend() {
        const x = $('kc-corr-x'); if (!x || !C.corr) return; const f = scrub(x.value.trim()).slice(0, 300), o = C.corr.o;
        if (!f || f === o) return toast(L('Change something first'));
        closeSheet(); const body = encCorr(o, f);
        try {
            if (C.th && C.v !== 'pair') await sendDm({ x: body.slice(0, 600) }, '✎ ' + f);
            else if (C.pair && !C.pair.ended) { await pairPush({ x: body.slice(0, 300) }); sent(); }
            vib(10);
        } catch (e) { toast(L('Message not sent. Try again.')); }
    }
    async function mExplain(id) {
        const r = C.msgs[id]; if (!r) return; const t = plainOf(r.dec); if (!t) return;
        if (!aiOk()) return toast(L('AI is not available right now'));
        const lang = myLang(), ln = lang === 'en' ? 'simple English' : langName(lang);
        sheet(`<p class="sc-sh-t">${I('wand')} ${LE('AI grammar')}</p><p class="kc-mq">${esc(t)}</p><div class="kc-ai" id="kc-ai"><div class="kc-spin sm"></div><span>${LE('Checking…')}</span></div>`, 'kc-sheet');
        const sys = 'You are a kind English teacher. Check this chat message written by a learner. Reply with JSON only: {"ok": true or false, "better": "the corrected, natural sentence", "points": [{"wrong": "...", "right": "...", "why": "a very short reason in ' + ln + '"}], "tip": "one short useful tip in ' + ln + '"}. Use at most 3 points. If it is already correct, ok is true, points is empty, and the tip teaches one nice alternative phrase.';
        let res = null; try { res = await aiJson(sys, t); } catch (e) { try { res = await aiJson(sys, t, 'gpt-4o-mini'); } catch (y) { } }
        const box = $('kc-ai'); if (!box) return;
        if (!res) { box.innerHTML = `<p>${LE('AI could not answer. Try again in a moment.')}</p>`; return; }
        const pts = Array.isArray(res.points) ? res.points.slice(0, 3) : [];
        box.innerHTML = `${res.ok ? `<p class="kc-ok">${I('check')} ${LE('This sentence is correct!')}</p>` : `<p class="kc-better">${marked(t, scrub(String(res.better || t)))}</p>`}
            ${pts.map(p => `<div class="kc-pt"><s>${esc(String(p.wrong || ''))}</s><b>${esc(String(p.right || ''))}</b><small>${esc(String(p.why || ''))}</small></div>`).join('')}
            ${res.tip ? `<p class="kc-tip">${I('sparkle')}<span>${esc(String(res.tip))}</span></p>` : ''}
            <div class="kc-row-b"><button class="kc-btn ghost sm" onclick="CLUB.speak(${esc(JSON.stringify(String(res.better || t)))})">${I('spk')}<span>${LE('Listen')}</span></button><button class="kc-btn sm" onclick="CLUB.saveText(${esc(JSON.stringify(String(res.better || t)))})">${I('bookmark')}<span>${LE('Save')}</span></button></div>`;
    }
    /* saved phrases: kept on this phone */
    const LSSV = 'lr_club_saved';
    const savedList = () => lsGet(LSSV, []);
    function saveText(t, note) {
        t = String(t || '').trim(); if (!t) return; const a = savedList().filter(x => x.x !== t); a.unshift({ x: t.slice(0, 400), n: note || '', t: Date.now() }); lsSet(LSSV, a.slice(0, 300)); vib(8);
        /* a word or a short phrase also goes to My words, the Dictionary and the flashcards */
        let inW = false; try { const s = t.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); if (window.lrSaveWord && /^[A-Za-z][A-Za-z'’ -]{0,39}$/.test(s) && s.split(/\s+/).length <= 4) inW = window.lrSaveWord(s) !== 'bad'; } catch (e) { }
        toast('✓ ' + L('Saved') + (inW ? ' · My words' : ''));
    }
    function mSave(id) { const r = C.msgs[id]; if (!r) return; const tr2 = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(id) + '"] .kc-trx'); saveText(plainOf(r.dec), tr2 ? tr2.textContent : ''); }
    function savedSheet() {
        const a = savedList();
        sheet(`<p class="sc-sh-t">${I('bookmark')} ${LE('Saved phrases')}</p>${a.length ? `<div class="kc-saved">${a.map((x, i) => `<div class="kc-sv"><p>${esc(x.x)}${x.n ? `<small>${esc(x.n)}</small>` : ''}</p><button class="kc-ib sm" onclick="CLUB.speak(${esc(JSON.stringify(x.x))})" aria-label="${LE('Listen')}">${I('spk')}</button><button class="kc-ib sm" onclick="CLUB.unsave(${i})" aria-label="${LE('Delete')}">${I('trash')}</button></div>`).join('')}</div>`
            : `<div class="kc-empty sm">${I('bookmark')}<p>${LE('Tap any message and choose Save. Useful phrases and corrections stay here.')}</p></div>`}`, 'kc-sheet');
    }
    function unsave(i) { const a = savedList(); a.splice(i, 1); lsSet(LSSV, a); savedSheet(); }
    async function mRecall(id) {
        const r = C.msgs[id]; if (!r || !C.th) return;
        try {
            { const th = C.th, up = {}; up['dm/' + th.cid + '/m/' + id] = null; if (r.m.v) up['dmv/' + th.cid + '/' + id] = null; if (th.pin && th.pin.id === id) up['dm/' + th.cid + '/pin'] = null; up['dm/' + th.cid + '/rx/' + id] = null; up['dmv/' + th.cid + '/' + id] = null; up['dmf/' + th.cid + '/' + id] = null; await C.db.ref('club').update(up); }
            const n = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(id) + '"]');
            if (n) n.remove(); delete C.msgs[id];
            try { if ((C.inbox[C.th.cid] || {}).f === C.uid) { const th = C.th, d = await sealStr(th.u, 'ib|' + th.cid, 'ib', SEP + 'D'), up = {}; up['inbox/' + C.uid + '/' + th.cid + '/x'] = d; up['inbox/' + th.u + '/' + th.cid + '/x'] = d; C.db.ref('club').update(up).catch(() => { }); } } catch (e) { }
            toast(L('Deleted for everyone'));
        } catch (e) { toast(L('This message cannot be unsent any more')); }
    }
    /* write in your own language, send in English */
    async function trDraft() {
        const inp = $('sc-x'); if (!inp) return; const t = inp.value.trim();
        if (!t) { toast(L('Type in your language, then tap 🌐 to get English')); inp.focus(); return; }
        const b = $('kc-trb'); if (b) b.classList.add('busy');
        const out = await trText(t, 'en'); if (b) b.classList.remove('busy');
        if (!out) return toast(L('Could not translate right now'));
        if (out.trim().toLowerCase() === t.toLowerCase()) return toast('✓ ' + L('This is already English'));
        hideFix(); const f = $('sc-comp'); if (!f) return;
        const d = document.createElement('div'); d.className = 'sc-fix kc-card-in'; d.id = 'sc-fix';
        d.innerHTML = `<div class="sc-fix-h">${I('lang')}<b>${LE('In English')}</b><button type="button" class="sc-fix-x" onclick="CLUB.hideFix()" aria-label="${LE('Close')}">${I('x')}</button></div><p class="sc-fix-t">${esc(out)}</p>
            <div class="sc-fix-a"><button type="button" class="kc-btn sm" onclick="CLUB.useFix()">${I('check')}${LE('Use it')}</button><button type="button" class="kc-btn sm ghost" onclick="CLUB.speak(${esc(JSON.stringify(out))})">${I('spk')}${LE('Listen')}</button></div>`;
        d.dataset.t = out; f.parentNode.insertBefore(d, f); requestAnimationFrame(() => d.classList.add('in'));
        const box = $('sc-msgs'); if (box) box.scrollTop = box.scrollHeight;
    }
    /* =================== Translator: English ⇄ 14 languages, its own screen =================== */
    const LSTRH = 'lr_club_trh';
    const trOther = () => { const c = C.trL || myLang(); return langRow(c) && c !== 'en' ? c : 'uz'; };
    const trFrom = () => C.trDir === 'fromEn' ? 'en' : trOther();
    const trTo = () => C.trDir === 'fromEn' ? trOther() : 'en';
    const trChip = (c) => { const r = langRow(c); return `<span class="kc-lf">${r ? r[3] : '🌐'}</span><b>${esc(r ? (c === 'en' ? 'English' : r[1]) : c)}</b>`; };
    const SPKL = { en: 'en-US', uz: 'uz-UZ', ru: 'ru-RU', tr: 'tr-TR', kk: 'kk-KZ', ky: 'ky-KG', tg: 'tg-TJ', ar: 'ar-SA', 'zh-CN': 'zh-CN', ja: 'ja-JP', ko: 'ko-KR', hi: 'hi-IN', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' };
    function trSheet(dir) {
        closeSheet(); C.trDir = dir === 'fromEn' ? 'fromEn' : dir === 'toEn' ? 'toEn' : (C.trDir || 'toEn');
        C.trBack = C.v === 'tr' ? C.trBack : C.v; C.trPk = 0; C.v = 'tr'; render();
    }
    function vTr() {
        const from = trFrom(), to = trTo(), x = C.trX || '', h = lsGet(LSTRH, []) || [];
        const oth = trOther();
        return `<div class="lc kc-solo kc-trp"><header class="kc-top"><button class="kc-ib" onclick="CLUB.trClose()" aria-label="Back">${I('back')}</button><h1>Translator</h1></header>
            <div class="kc-trp-b" id="sc-body">
            <div class="kc-trp-langs" role="group" aria-label="Languages">
                <button class="kc-trp-l${from !== 'en' ? ' pick' : ''}" onclick="CLUB.trPick()" ${from === 'en' ? 'tabindex="-1"' : ''}>${trChip(from)}${from !== 'en' ? '<i class="kc-car"></i>' : ''}</button>
                <button class="kc-trp-sw" onclick="CLUB.trSwap()" aria-label="Swap languages">${I('swap')}</button>
                <button class="kc-trp-l${to !== 'en' ? ' pick' : ''}" onclick="CLUB.trPick()" ${to === 'en' ? 'tabindex="-1"' : ''}>${trChip(to)}${to !== 'en' ? '<i class="kc-car"></i>' : ''}</button>
            </div>
            <div class="kc-trp-grid${C.trPk ? ' open' : ''}" id="kc-trp-grid"><div class="kc-langs kc-lgrid">${CL_LANGS.filter(l => l[0] !== 'en').map(l => `<button class="${l[0] === oth ? 'on' : ''}" onclick="CLUB.trSetL('${l[0]}')"><span class="kc-lf">${l[3]}</span><b>${esc(l[1])}</b></button>`).join('')}</div></div>
            <div class="kc-trp-card">
                <div class="kc-trp-h"><span>${esc(from === 'en' ? 'English' : langRow(from)[1])}</span><button class="kc-trp-x" onclick="CLUB.trClear()" aria-label="Clear" ${x ? '' : 'hidden'} id="kc-trp-x">${I('x')}</button></div>
                <textarea id="kc-tr-in" rows="4" maxlength="1000" dir="auto" placeholder="${from === 'en' ? 'Type in English' : 'Type in ' + esc(langRow(from)[1])}" oninput="CLUB.trIn(this)">${esc(x)}</textarea>
                <div class="kc-trp-f">${(window.SpeechRecognition || window.webkitSpeechRecognition) ? `<button class="kc-trp-t" id="kc-trp-mic" onclick="CLUB.trMic()" aria-label="Speak">${I('mic')}</button>` : ''}<button class="kc-trp-t" onclick="CLUB.trPaste()" aria-label="Paste">${I('copy')}</button><span id="kc-trp-n">${x.length}/1000</span></div>
            </div>
            <div class="kc-trp-card out" id="kc-tr-out">
                <div class="kc-trp-h"><span>${esc(to === 'en' ? 'English' : langRow(to)[1])}</span><i class="kc-spin sm" id="kc-trp-sp" hidden></i></div>
                <p id="kc-tr-res" class="kc-trp-r${C.trO ? '' : ' ph'}" dir="auto">${C.trO ? esc(C.trO) : 'Translation appears here'}</p>
                <div class="kc-trp-a" id="kc-trp-a" ${C.trO ? '' : 'hidden'}><button class="kc-btn ghost sm" onclick="CLUB.trAct('say')">${I('spk')}<span>Listen</span></button><button class="kc-btn ghost sm" onclick="CLUB.trAct('copy')">${I('copy')}<span>Copy</span></button><button class="kc-btn sm" onclick="CLUB.trAct('save')">${I('bookmark')}<span>Save</span></button></div>
            </div>
            ${h.length ? `<section class="kc-trp-hist"><h4>Recent<button onclick="CLUB.trHistClr()">Clear</button></h4>${h.map((e, i) => `<button class="kc-trp-he" onclick="CLUB.trHist(${i})"><small>${(langRow(e.f) || ['', '', '', '🌐'])[3]} → ${(langRow(e.to) || ['', '', '', '🌐'])[3]}</small><b>${esc(e.s)}</b><span>${esc(e.o)}</span></button>`).join('')}</section>` : ''}
            </div></div>`;
    }
    function trClose() { trMicStop(); C.v = C.trBack && !['tr', 'loading', 'join'].includes(C.trBack) ? C.trBack : 'shell'; if (C.v === 'thread' && !C.th) C.v = 'shell'; render(); }
    function trPick() { C.trPk = !C.trPk; const g = $('kc-trp-grid'); if (g) g.classList.toggle('open', !!C.trPk); }
    function trSetL(c) { if (!langRow(c) || c === 'en') return; C.trL = c; C.trPk = 0; C.trO = ''; render(); if (C.trX) trGo(); }
    function trSwap() { trMicStop(); C.trDir = C.trDir === 'fromEn' ? 'toEn' : 'fromEn'; if (C.trO) { C.trX = C.trO; C.trO = ''; } render(); if (C.trX) trGo(); }
    function trIn(t) {
        C.trX = t.value; const n = $('kc-trp-n'); if (n) n.textContent = t.value.length + '/1000';
        const xb = $('kc-trp-x'); if (xb) xb.hidden = !t.value;
        clearTimeout(C.trT); if (!t.value.trim()) { C.trO = ''; trPaintOut(); return; }
        C.trT = setTimeout(trGo, 650);
    }
    function trClear() { C.trX = ''; C.trO = ''; const t = $('kc-tr-in'); if (t) { t.value = ''; t.focus(); trIn(t); } }
    async function trPaste() { try { const s = await navigator.clipboard.readText(); const t = $('kc-tr-in'); if (s && t) { t.value = (t.value + ' ' + s).trim().slice(0, 1000); trIn(t); } } catch (e) { toast('Paste is blocked here. Long-press the box to paste.'); } }
    function trPaintOut(busy) {
        const r = $('kc-tr-res'), a = $('kc-trp-a'), sp = $('kc-trp-sp'); if (sp) sp.hidden = !busy;
        if (r) { r.textContent = C.trO || (busy ? '' : 'Translation appears here'); r.classList.toggle('ph', !C.trO); }
        if (a) a.hidden = !C.trO;
    }
    async function trGo() {
        clearTimeout(C.trT); const t = (C.trX || '').trim(); if (!t) return;
        const to = trTo(), from = trFrom(), seq = (C.trSeq = (C.trSeq || 0) + 1);
        trPaintOut(true);
        const out = await trText(t, to);
        if (seq !== C.trSeq || C.v !== 'tr') return;
        if (!out) { C.trO = ''; trPaintOut(); const r = $('kc-tr-res'); if (r) r.textContent = 'Could not translate right now. Check your connection.'; return; }
        C.trO = out; trPaintOut();
        clearTimeout(C.trHT); C.trHT = setTimeout(() => {
            if (C.trO !== out) return;
            let h = (lsGet(LSTRH, []) || []).filter(e => e.s !== t); h.unshift({ s: t.slice(0, 300), o: out.slice(0, 300), f: from, to }); lsSet(LSTRH, h.slice(0, 15));
        }, 1500);
    }
    function trHist(i) { const e = (lsGet(LSTRH, []) || [])[i]; if (!e) return; C.trDir = e.f === 'en' ? 'fromEn' : 'toEn'; C.trL = e.f === 'en' ? e.to : e.f; C.trX = e.s; C.trO = e.o; render(); }
    function trHistClr() { lsSet(LSTRH, []); render(); }
    function trAct(k) {
        const out = C.trO, src = (C.trX || '').trim(), to = trTo(); if (!out) return;
        if (k === 'say') return speak(out, SPKL[to] || to);
        if (k === 'copy') { try { navigator.clipboard.writeText(out); toast('Copied'); } catch (e) { } return; }
        if (k === 'save') saveText(to === 'en' ? out : src, to === 'en' ? src : out);
    }
    let TRMIC = null;
    function trMicStop() { try { if (TRMIC) TRMIC.stop(); } catch (e) { } TRMIC = null; const b = $('kc-trp-mic'); if (b) b.classList.remove('rec'); }
    function trMic() {
        if (TRMIC) return trMicStop();
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
        const r = new SR(); r.lang = SPKL[trFrom()] || trFrom(); r.interimResults = true; r.continuous = false;
        const t = $('kc-tr-in'), base = t ? t.value.trim() : '';
        r.onresult = (e) => { let s = ''; for (const res of e.results) s += res[0].transcript; if (t) { t.value = (base ? base + ' ' : '') + s; trIn(t); } };
        r.onend = () => trMicStop(); r.onerror = () => trMicStop();
        try { r.start(); TRMIC = r; const b = $('kc-trp-mic'); if (b) b.classList.add('rec'); } catch (e) { TRMIC = null; }
    }
    /* voice to text: a voice message becomes words, once, and stays on this phone */
    const LSVT = 'lr_club_vtt';
    const vttGet = (id) => (lsGet(LSVT, {}) || {})[id] || '';
    async function vtt(id) {
        const n = (C.vnotes || {})[id]; if (!n) return; if (vttGet(id)) return;
        const node = document.querySelector('#club-root .sc-m[data-id="' + CSS.escape(id) + '"]'); const btn = node && node.querySelector('.kc-vttb');
        let key = ''; try { key = typeof aiKey === 'function' ? aiKey() : ''; } catch (e) { }
        if (!key || typeof lrAIFetch !== 'function') return toast(L('AI is not available right now'));
        if (btn) { btn.classList.add('busy'); btn.disabled = true; }
        let text = '';
        try {
            const src = await vSrc(id, n); const blob = await (await fetch(src)).blob();
            const ext = /mp4|m4a/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
            for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
                try { const fd = new FormData(); fd.append('file', blob, 'voice.' + ext); fd.append('model', model); fd.append('response_format', 'json'); const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd }); if (r.ok) { const j = await r.json(); text = String(j.text || '').trim(); break; } } catch (e) { }
            }
        } catch (e) { }
        if (btn) { btn.classList.remove('busy'); btn.disabled = false; }
        if (!text) return toast(L('Could not hear the words in this voice message'));
        const all = lsGet(LSVT, {}) || {}; all[id] = scrub(text).slice(0, 600); const ks = Object.keys(all); if (ks.length > 300) delete all[ks[0]]; lsSet(LSVT, all);
        if (btn) { const p = document.createElement('p'); p.className = 'kc-vtx'; p.textContent = all[id]; btn.replaceWith(p); }
        if (C.msgs[id]) C.msgs[id].dec = { k: 't', x: all[id] };
    }
    /* sending: replies ride inside the text */
    async function send(e) {
        e.preventDefault(); if (REC.mr) return recSend();
        const inp = $('sc-x'); if (!inp || inp.disabled) return;
        const raw = inp.value.trim(); if (!raw) return;
        if (Date.now() - (C.lastSend || 0) < 450) return;
        const pair = C.v === 'pair' && C.pair && !C.pair.ended, dmMode = !!(C.th && (C.v === 'thread' || (C.v === 'shell' && C.tab === 'chats')));
        const max = pair ? 300 : 600, rp = C.reply;
        let x = scrub(raw); if (!x) return;
        if (C.edit && !(C.th && C.v !== 'pair')) editClear(true);
        let body = rp ? encReply(rp.u, rp.x, x) : x; if (body.length > max) { x = x.slice(0, max - (body.length - x.length)); body = rp ? encReply(rp.u, rp.x, x) : x.slice(0, max); }
        C.lastSend = Date.now(); inp.value = ''; grow(inp); inp.focus(); hideFix(); if (!C.edit) replyClear();
        try {
            if (dmMode && C.edit) return editSend(x);
            if (dmMode) return sendDm({ x: body }, x);
            if (pair) { await pairPush({ x: body }); sent(); }
        } catch (er) { console.warn('send', er); inp.value = raw; grow(inp); toast(L('Message not sent. Try again.')); }
    }

    /* =================== Moments: short posts in English — text, a photo, a voice note =================== */
    const MOTAGS = [['life', 'Daily life', '☀️'], ['travel', 'Travel', '✈️'], ['food', 'Food', '🍜'], ['study', 'Study', '📚'], ['ielts', 'IELTS', '🎯'], ['music', 'Music', '🎧'], ['movies', 'Movies', '🎬'], ['q', 'Question', '❓']];
    const MOIMG = {}, MOV = {};
    function tMoments() {
        const f = C.mf || 'all', q = prTopic(dayIdx(), (C.me && C.me.l) || 'B1');
        return `<div class="kc-seg" role="tablist">${[['all', 'For you'], ['friends', 'Friends'], ['mine', 'Mine']].map(x => `<button role="tab" aria-selected="${x[0] === f}" class="${x[0] === f ? 'on' : ''}" onclick="CLUB.mf('${x[0]}')">${LE(x[1])}</button>`).join('')}</div>
            <button class="kc-newmo" onclick="CLUB.moNew()">${av(C.uid, 40, { dot: false })}<span>${LE('Share a moment in English…')}</span><i>${I('image')}</i><i>${I('mic')}</i></button>
            <section class="kc-qday"><p class="kc-kick">${I('sparkle')} ${LE("Today's question")}</p><h3>${esc(q.q)}</h3><button class="kc-btn sm" onclick="CLUB.moNew(1)">${I('pen')}<span>${LE('Answer in a moment')}</span></button></section>
            <div id="kc-feed" class="kc-feed"><div class="kc-skel"></div><div class="kc-skel"></div></div>`;
    }
    function mf(f) { C.mf = f; document.querySelectorAll('[data-tab="moments"] .kc-seg button').forEach(b => { const on = b.getAttribute('onclick').indexOf("'" + f + "'") > 0; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); moPaint(); }
    function moOn() {
        if (!C.db) return;
        if (C.moOff) return moPaint();
        const q = C.db.ref('club/mo').orderByChild('t').limitToLast(80);
        const fn = s => { C.moAll = s.val() || {}; C.moErr = null; moPaint(); };
        q.on('value', fn, e => { C.moErr = denied(e) ? 'rules' : 'net'; console.warn('[club] moments', e && e.code); moPaint(); });
        C.moOff = () => q.off('value', fn);
        if (C.moAll) moPaint();
    }
    function moOff() {
        if (C.moOff) { try { C.moOff(); } catch (e) { } C.moOff = null; }
        Object.keys(C.moL || {}).forEach(k => { try { C.moL[k](); } catch (e) { } }); C.moL = {};
    }
    function moPosts() {
        const f = C.mf || 'all';
        let a = Object.keys(C.moAll || {}).map(k => Object.assign({ id: k }, C.moAll[k])).filter(p => p && p.u && !isBlocked(p.u));
        if (f === 'friends') a = a.filter(p => C.fr[p.u]); else if (f === 'mine') a = a.filter(p => p.u === C.uid);
        return a.sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 60);
    }
    function moPaint() {
        const el = $('kc-feed'); if (!el) return;
        if (C.moErr === 'rules') { el.innerHTML = `<div class="kc-empty">${I('planet')}<h3>${LE('Moments are opening soon')}</h3><p>${LE('This part of the club is being switched on. Chats, calls and voice rooms already work.')}</p></div>`; return; }
        if (!C.moAll) return;
        const posts = moPosts();
        if (!posts.length) { el.innerHTML = `<div class="kc-empty">${I('planet')}<h3>${C.mf === 'mine' ? LE('You have not shared anything yet') : C.mf === 'friends' ? LE('No moments from friends yet') : LE('No moments yet')}</h3><p>${LE('Share a photo, a voice note or a few sentences about your day. Others can like it and correct your English.')}</p><button class="kc-btn" onclick="CLUB.moNew()">${I('plus')}<span>${LE('New moment')}</span></button></div>`; return; }
        el.innerHTML = posts.map(moCard).join('');
        posts.forEach(p => { ensureUser(p.u); moWatch(p.id); if (p.im) moImg(p.id); });
        Object.keys(C.moL || {}).forEach(k => { if (!posts.some(p => p.id === k)) { try { C.moL[k](); } catch (e) { } delete C.moL[k]; } });
    }
    function tagHtml(tg) { const t = MOTAGS.find(x => x[0] === tg); return t ? `<span class="kc-tag">${t[2]} ${LE(t[1])}</span>` : ''; }
    function moCard(p) {
        const me = p.u === C.uid, u = p.u, info = Object.assign({ n: p.n, c: p.c, l: p.l }, uinfo(u));
        return `<article class="kc-mo" data-mo="${esc(p.id)}">
            <header><button class="kc-mo-who" onclick="CLUB.who('${jq(u)}')">${av(u, 42, { flag: 1 })}<span><b data-nm="${esc(u)}">${esc(info.n || L('Learner'))}</b><small>${flag(info.c)} ${esc(cname(info.c))}${info.l ? ` · <em class="kc-lv">${esc(info.l)}</em>` : ''} · ${esc(ago2(p.t))}</small></span></button>
                <button class="kc-ib sm" onclick="CLUB.moMenu('${jq(p.id)}')" aria-label="${LE('More')}">${I('more')}</button></header>
            ${p.x ? `<p class="kc-mo-x">${esc(scrub(p.x)).replace(/\n/g, '<br>')}</p>` : ''}
            ${p.v ? `<button class="kc-mo-v" onclick="CLUB.moPlay('${jq(p.id)}')" data-mov="${esc(p.id)}"><span class="kc-mo-vp">${I('play')}</span><span class="sc-wave">${bars(p.w, p.id)}</span><time>${dur(p.d)}</time></button>` : ''}
            ${p.im ? `<button class="kc-mo-img" onclick="CLUB.moView('${jq(p.id)}')" aria-label="${LE('Open photo')}"><img data-mop="${esc(p.id)}" alt="" ${MOIMG[p.id] ? `src="${MOIMG[p.id]}"` : ''}></button>` : ''}
            ${p.tg ? `<div class="kc-mo-tags">${tagHtml(p.tg)}</div>` : ''}
            <footer>
                <button class="kc-mo-a lk" onclick="CLUB.moLike('${jq(p.id)}')" aria-label="${LE('Like')}">${I('heart')}<b data-lk>0</b></button>
                <button class="kc-mo-a" onclick="CLUB.moCmts('${jq(p.id)}')" aria-label="${LE('Comments')}">${I('comment')}<b data-nc>0</b></button>
                ${!me && p.x ? `<button class="kc-mo-a hot" onclick="CLUB.moCorrect('${jq(p.id)}')">${I('pen')}<span>${LE('Correct')}</span></button>` : ''}
                ${p.x ? `<button class="kc-mo-a" onclick="CLUB.moTr('${jq(p.id)}')" aria-label="${LE('Translate')}">${I('lang')}</button><button class="kc-mo-a" onclick="CLUB.moSay('${jq(p.id)}')" aria-label="${LE('Listen')}">${I('spk')}</button>` : ''}
            </footer></article>`;
    }
    function moWatch(id) {
        C.moL = C.moL || {}; if (C.moL[id] || !C.db) return;
        const lr = C.db.ref('club/mol/' + id), cr = C.db.ref('club/moc/' + id);
        const fl = s => { const v = s.val() || {}; const n = Object.keys(v).length, mine = !!v[C.uid]; const card = document.querySelector(`.kc-mo[data-mo="${CSS.escape(id)}"]`); if (!card) return; const b = card.querySelector('.lk'); b.classList.toggle('on', mine); b.querySelector('[data-lk]').textContent = n || ''; };
        const fc = s => { const v = s.val() || {}; C.moC = C.moC || {}; C.moC[id] = v; const card = document.querySelector(`.kc-mo[data-mo="${CSS.escape(id)}"]`); if (card) { const n = Object.keys(v).length; card.querySelector('[data-nc]').textContent = n || ''; } if (C.cmtOpen === id) moCmtPaint(id); };
        lr.on('value', fl, () => { }); cr.on('value', fc, () => { });
        C.moL[id] = () => { lr.off('value', fl); cr.off('value', fc); };
    }
    async function moImg(id) {
        if (MOIMG[id]) { document.querySelectorAll(`img[data-mop="${CSS.escape(id)}"]`).forEach(i => { if (!i.src) i.src = MOIMG[id]; }); return; }
        if (MOIMG['_' + id]) return; MOIMG['_' + id] = 1;
        try { const d = (await C.db.ref('club/mop/' + id).once('value')).val(); if (safeImg(d)) { MOIMG[id] = d; document.querySelectorAll(`img[data-mop="${CSS.escape(id)}"]`).forEach(i => { i.src = d; }); } } catch (e) { }
    }
    function moView(id) { const d = MOIMG[id]; if (!d) return; sheet(`<img class="kc-mo-full" src="${d}" alt="">`, 'kc-sheet kc-photo'); }
    let moPlayer = null;
    async function moPlay(id) {
        const b = document.querySelector(`[data-mov="${CSS.escape(id)}"]`);
        if (moPlayer && moPlayer._id === id) { if (moPlayer.paused) moPlayer.play().catch(() => { }); else moPlayer.pause(); return; }
        if (moPlayer) { moPlayer.pause(); moPlayer = null; }
        if (!MOV[id]) { if (b) b.classList.add('ld'); try { const d = (await C.db.ref('club/mov/' + id).once('value')).val(); if (typeof d === 'string' && d.startsWith('data:audio/')) { const bl = await (await fetch(d)).blob(); MOV[id] = URL.createObjectURL(bl); } } catch (e) { } if (b) b.classList.remove('ld'); }
        if (!MOV[id]) return toast(L('Could not load this voice note'));
        const a = new Audio(MOV[id]); a._id = id; moPlayer = a; const p = C.moAll && C.moAll[id];
        const set = (on) => { if (!b) return; b.classList.toggle('on', on); b.querySelector('.kc-mo-vp').innerHTML = on ? I('pause') : I('play'); };
        a.onplay = () => set(true); a.onpause = () => set(false); a.onended = () => { set(false); if (b) b.style.setProperty('--p', 0); moPlayer = null; };
        a.ontimeupdate = () => { if (b) b.style.setProperty('--p', Math.min(1, a.currentTime / (isFinite(a.duration) ? a.duration : (p && p.d) || 1)).toFixed(3)); };
        a.play().catch(() => toast(L('Tap again to play')));
    }
    async function moLike(id) {
        if (!C.db) return; const card = document.querySelector(`.kc-mo[data-mo="${CSS.escape(id)}"] .lk`); const on = card && card.classList.contains('on');
        const r = C.db.ref('club/mol/' + id + '/' + C.uid);
        if (card) { card.classList.toggle('on', !on); card.classList.add('pop'); setTimeout(() => card.classList.remove('pop'), 400); } vib(8);
        try { if (on) await r.remove(); else await r.set(1); } catch (e) { if (card) card.classList.toggle('on', on); toast(denied(e) ? L('Moments are opening soon') : L('Check your internet connection and try again.')); }
    }
    async function moTr(id) {
        const p = C.moAll && C.moAll[id]; const card = document.querySelector(`.kc-mo[data-mo="${CSS.escape(id)}"]`); if (!p || !card) return;
        const old = card.querySelector('.kc-trx'); if (old) return old.remove();
        const to = myLang(); if (to === 'en') return toast(L('Choose your language in Me → App language to translate messages'));
        const out = await trText(p.x, to); if (!out) return toast(L('Could not translate right now'));
        const x = document.createElement('p'); x.className = 'kc-trx'; x.textContent = out; card.querySelector('.kc-mo-x').after(x);
    }
    function moSay(id) { const p = C.moAll && C.moAll[id]; if (p && p.x) speak(p.x); }
    function moMenu(id) {
        const p = C.moAll && C.moAll[id]; if (!p) return; const me = p.u === C.uid;
        sheet(`<p class="sc-sh-t">${LE('Moment')}</p>
            ${p.x ? `<button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.saveText(${esc(JSON.stringify(p.x))})">${I('bookmark')}${LE('Save text')}</button>` : ''}
            ${me ? `<button class="kc-sh-b red" onclick="CLUB.moDel('${jq(id)}')">${I('trash')}${LE('Delete')}</button>` : `<button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.who('${jq(p.u)}')">${I('user')}${LE('View profile')}</button><button class="kc-sh-b" onclick="CLUB.block('${jq(p.u)}');CLUB.moRefresh()">${I('shield')}${LE('Block')}</button><button class="kc-sh-b red" onclick="CLUB.moReport('${jq(id)}')">${I('info')}${LE('Report')}</button>`}
            <button class="kc-sh-b ghost" onclick="CLUB.closeSheet()">${LE('Cancel')}</button>`, 'kc-sheet');
    }
    async function moDel(id) {
        closeSheet(); if (!confirm(L('Delete this moment?'))) return;
        const up = {}; ['mo', 'mop', 'mov', 'mol', 'moc'].forEach(k => { up[k + '/' + id] = null; });
        try { await C.db.ref('club').update(up); toast(L('Deleted')); } catch (e) { try { await C.db.ref('club/mo/' + id).remove(); toast(L('Deleted')); } catch (x) { toast(L('Could not delete. Try again.')); } }
    }
    async function moReport(id) {
        closeSheet(); const p = C.moAll && C.moAll[id]; if (!p) return;
        try { await C.db.ref('club/reports').push({ by: C.uid, who: String(p.u).slice(0, 40), x: ('moment:' + id + ' — ' + (p.x || '')).slice(0, 1200), t: C.TS }); } catch (e) { }
        toast(L('Thank you. We received your report.'));
    }
    function moRefresh() { moPaint(); }
    /* comments and corrections */
    function moCmts(id) {
        const p = C.moAll && C.moAll[id];
        sheet(`<p class="sc-sh-t">${I('comment')} ${LE('Comments')}</p>${p && p.x ? `<p class="kc-mq">${esc(p.x.slice(0, 200))}</p>` : ''}<div class="kc-cmts" id="kc-cmts"></div>
            <form class="kc-cmt-f" onsubmit="CLUB.moCmt(event,'${jq(id)}')"><input id="kc-cmt-x" maxlength="300" placeholder="${LE('Write a comment in English…')}" autocomplete="off" enterkeyhint="send">${p && p.x && p.u !== C.uid ? `<button type="button" class="kc-ib sm" onclick="CLUB.moCorrect('${jq(id)}')" aria-label="${LE('Correct')}">${I('pen')}</button>` : ''}<button class="kc-ib accent" aria-label="${LE('Send')}">${I('send')}</button></form>`, 'kc-sheet kc-cmtsheet');
        C.cmtOpen = id; moWatch(id); moCmtPaint(id);
    }
    function moCmtPaint(id) {
        const el = $('kc-cmts'); if (!el || C.cmtOpen !== id) return; const v = (C.moC || {})[id] || {};
        const a = Object.keys(v).map(k => Object.assign({ k }, v[k])).filter(c => c && !isBlocked(c.u)).sort((x, y) => (x.t || 0) - (y.t || 0));
        a.forEach(c => ensureUser(c.u));
        el.innerHTML = a.length ? a.map(c => `<div class="kc-cmt">${av(c.u, 34, { dot: false })}<div><b data-nm="${esc(c.u)}">${esc(uinfo(c.u).n || c.n || L('Learner'))}</b><time>${esc(ago2(c.t))}</time>${c.o ? `<div class="kc-corr"><span class="kc-corr-h">${I('pen')} ${LE('Correction')}</span><s>${esc(c.o)}</s><p>${marked(c.o, scrub(c.x))}</p></div>` : `<p>${esc(scrub(c.x))}</p>`}</div>${c.u === C.uid ? `<button class="kc-ib sm" onclick="CLUB.moCmtDel('${jq(id)}','${jq(c.k)}')" aria-label="${LE('Delete')}">${I('trash')}</button>` : ''}</div>`).join('')
            : `<p class="kc-none">${LE('No comments yet. Be the first!')}</p>`;
        el.scrollTop = el.scrollHeight;
    }
    async function moCmt(e, id) {
        e.preventDefault(); const i = $('kc-cmt-x'); if (!i) return; const x = scrub(i.value.trim()).slice(0, 300); if (!x) return;
        i.value = '';
        try { await C.db.ref('club/moc/' + id).push({ u: C.uid, n: C.me.n, c: C.me.c, x, t: C.TS }); sent(); } catch (er) { i.value = x; toast(denied(er) ? L('Moments are opening soon') : L('Message not sent. Try again.')); }
    }
    async function moCmtDel(id, k) { try { await C.db.ref('club/moc/' + id + '/' + k).remove(); } catch (e) { } }
    function moCorrect(id) {
        const p = C.moAll && C.moAll[id]; if (!p || !p.x) return;
        C.corr = { mo: id, o: p.x.slice(0, 300) };
        sheet(`<p class="sc-sh-t">${I('pen')} ${LE('Correct this moment')}</p><p class="kc-sh-sub">${LE('Help {n} with their English. Fix the mistakes and send.', { n: esc(uinfo(p.u).n || p.n || L('them')) })}</p>
            <s class="kc-corr-o">${esc(C.corr.o)}</s><textarea id="kc-corr-x" class="kc-ta" rows="4" maxlength="300" oninput="CLUB.corrPrev()">${esc(C.corr.o)}</textarea><p class="kc-corr-p" id="kc-corr-p">${esc(C.corr.o)}</p>
            <div class="kc-row-b"><button class="kc-btn ghost" onclick="CLUB.corrAI()">${I('wand')}<span>${LE('Ask AI')}</span></button><button class="kc-btn" onclick="CLUB.moCorrSend()">${I('send')}<span>${LE('Send correction')}</span></button></div>`, 'kc-sheet');
    }
    async function moCorrSend() {
        const x = $('kc-corr-x'); if (!x || !C.corr || !C.corr.mo) return; const f = scrub(x.value.trim()).slice(0, 300), o = C.corr.o, id = C.corr.mo;
        if (!f || f === o) return toast(L('Change something first'));
        try { await C.db.ref('club/moc/' + id).push({ u: C.uid, n: C.me.n, c: C.me.c, x: f, o, t: C.TS }); toast('✓ ' + L('Correction sent')); moCmts(id); } catch (e) { toast(denied(e) ? L('Moments are opening soon') : L('Message not sent. Try again.')); }
    }
    /* the composer */
    const MREC = { mr: null, chunks: [], t0: 0, stream: null, T: 0 };
    function moNew(withQ) {
        if (!C.db) return;
        C.mod = { x: withQ ? '' : (C.mod && C.mod.x) || '', tg: withQ ? 'q' : (C.mod && C.mod.tg) || '', img: (C.mod && !withQ && C.mod.img) || '', v: null };
        const q = withQ ? prTopic(dayIdx(), (C.me && C.me.l) || 'B1').q : '';
        sheet(`<div class="kc-moc"><div class="kc-moc-h">${av(C.uid, 40, { dot: false })}<span><b>${esc(C.me.n)}</b><small>${LE('Everyone in the club can see this')}</small></span></div>
            ${q ? `<p class="kc-moc-q">${I('sparkle')} ${esc(q)}</p>` : ''}
            <textarea id="kc-mo-x" class="kc-ta big" rows="5" maxlength="600" placeholder="${LE("What's new? Write in English…")}" oninput="CLUB.moTxt(this)">${esc(C.mod.x)}</textarea>
            <div class="kc-moc-media" id="kc-moc-media"></div>
            <div class="kc-chips sm">${MOTAGS.map(t => `<button type="button" class="${C.mod.tg === t[0] ? 'on' : ''}" onclick="CLUB.moTag(this,'${t[0]}')">${t[2]} ${LE(t[1])}</button>`).join('')}</div>
            <div class="kc-fix-slot" id="kc-mo-fix"></div>
            <div class="kc-moc-bar"><label class="kc-cb" aria-label="${LE('Add a photo')}">${I('image')}<input type="file" accept="image/*" hidden onchange="CLUB.moPhoto(this)"></label><button type="button" class="kc-cb" id="kc-mo-rec" onclick="CLUB.moRec()" aria-label="${LE('Record a voice note')}">${I('mic')}</button><button type="button" class="kc-cb" onclick="CLUB.moFix()" aria-label="${LE('Check my English')}">${I('wand')}</button><span class="kc-moc-n" id="kc-mo-n">${C.mod.x.length}/600</span><button type="button" class="kc-btn" id="kc-mo-post" onclick="CLUB.moPost()">${LE('Post')}</button></div></div>`, 'kc-sheet kc-mocsheet');
        moMedia(); setTimeout(() => { const t = $('kc-mo-x'); if (t) t.focus(); }, 120);
    }
    function moTxt(t) { C.mod.x = t.value; const n = $('kc-mo-n'); if (n) n.textContent = t.value.length + '/600'; }
    function moTag(b, t) { C.mod.tg = C.mod.tg === t ? '' : t; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b && C.mod.tg === t)); }
    function moMedia() {
        const el = $('kc-moc-media'); if (!el || !C.mod) return;
        el.innerHTML = (C.mod.img ? `<div class="kc-moc-img"><img src="${C.mod.img}" alt=""><button type="button" class="kc-ib sm" onclick="CLUB.moUnpick('img')" aria-label="${LE('Delete')}">${I('x')}</button></div>` : '')
            + (C.mod.v ? `<div class="kc-moc-v">${I('mic')}<span>${LE('Voice note')} · ${dur(C.mod.v.d)}</span><button type="button" class="kc-ib sm" onclick="CLUB.moUnpick('v')" aria-label="${LE('Delete')}">${I('x')}</button></div>` : '');
    }
    function moUnpick(k) { if (C.mod) C.mod[k] = k === 'img' ? '' : null; moMedia(); }
    function shrinkImg(file) {
        return new Promise((res) => {
            const url = URL.createObjectURL(file), im = new Image();
            im.onload = () => {
                const out = (mx, q) => { const s = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
                let d = out(1080, .8); if (d.length > 420000) d = out(900, .68); if (d.length > 420000) d = out(720, .6);
                URL.revokeObjectURL(url); res(d.length <= 520000 ? d : '');
            };
            im.onerror = () => { URL.revokeObjectURL(url); res(''); }; im.src = url;
        });
    }
    async function moPhoto(inp) { const f = inp.files && inp.files[0]; if (!f) return; if (!/^image\//.test(f.type)) return toast(L('Please choose a photo')); const d = await shrinkImg(f); if (!d) return toast(L('This photo is too big')); C.mod.img = d; moMedia(); }
    async function moRec() {
        const b = $('kc-mo-rec');
        if (MREC.mr) { MREC.mr.stop(); return; }
        if (!window.MediaRecorder) return toast(L('Voice notes are not supported in this browser'));
        let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return toast(L('Allow the microphone to record')); }
        const mime = recMime(); MREC.stream = s; MREC.chunks = []; MREC.t0 = Date.now();
        try { MREC.mr = new MediaRecorder(s, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : {}); } catch (e) { MREC.mr = new MediaRecorder(s); }
        MREC.mr.ondataavailable = e => { if (e.data && e.data.size) MREC.chunks.push(e.data); };
        MREC.mr.onstop = async () => {
            clearInterval(MREC.T); const secs = Math.round((Date.now() - MREC.t0) / 1000); s.getTracks().forEach(t => t.stop());
            const blob = new Blob(MREC.chunks, { type: MREC.mr.mimeType || mime || 'audio/webm' }); MREC.mr = null;
            if (b) { b.classList.remove('rec'); b.innerHTML = I('mic'); }
            if (secs < 1) return toast(L('Hold on a bit longer to record'));
            if (blob.size > 600000) return toast(L('That voice note is too long'));
            const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.onerror = () => r(null); fr.readAsDataURL(blob); });
            if (url && C.mod) { C.mod.v = { url, d: secs, w: Array.from({ length: 28 }, (_, i) => 2 + Math.round(6 * Math.abs(Math.sin(i * .7 + secs)))).join('') }; moMedia(); }
        };
        MREC.mr.start(500); if (b) { b.classList.add('rec'); }
        MREC.T = setInterval(() => { const sec = (Date.now() - MREC.t0) / 1000; if (b) b.innerHTML = `<i class="kc-recdot"></i><small>${dur(sec)}</small>`; if (sec >= 60 && MREC.mr) MREC.mr.stop(); }, 250);
    }
    async function moFix() {
        const t = (($('kc-mo-x') || {}).value || '').trim(); if (!t) return toast(L('Write something first'));
        if (!aiOk()) return toast(L('AI is not available right now'));
        const slot = $('kc-mo-fix'); if (slot) slot.innerHTML = `<div class="kc-ai"><div class="kc-spin sm"></div><span>${LE('Checking…')}</span></div>`;
        const sys = 'Correct the grammar, spelling and word choice of this short social post written by an English learner. Keep the meaning, the tone, the emojis and the length. Reply with JSON only: {"ok": true if it was already correct, "better": "the corrected post"}';
        let res = null; try { res = await aiJson(sys, t); } catch (e) { try { res = await aiJson(sys, t, 'gpt-4o-mini'); } catch (y) { } }
        if (!slot) return;
        if (!res || !res.better) { slot.innerHTML = `<p class="kc-none">${LE('AI could not answer. Try again in a moment.')}</p>`; return; }
        if (res.ok || res.better.trim() === t) { slot.innerHTML = `<p class="kc-ok">${I('check')} ${LE('Your English is already good. Post it!')}</p>`; return; }
        C.mod.fix = scrub(res.better).slice(0, 600);
        slot.innerHTML = `<div class="kc-fixc"><p>${marked(t, C.mod.fix)}</p><div class="kc-row-b"><button type="button" class="kc-btn sm" onclick="CLUB.moUseFix()">${I('check')}<span>${LE('Use it')}</span></button><button type="button" class="kc-btn sm ghost" onclick="document.getElementById('kc-mo-fix').innerHTML=''">${LE('Keep mine')}</button></div></div>`;
    }
    function moUseFix() { const t = $('kc-mo-x'); if (t && C.mod && C.mod.fix) { t.value = C.mod.fix; moTxt(t); } const s = $('kc-mo-fix'); if (s) s.innerHTML = ''; }
    async function moPost() {
        if (!C.db || !C.mod) return; if (MREC.mr) return toast(L('Stop the recording first'));
        const x = scrub((($('kc-mo-x') || {}).value || '').trim()).slice(0, 600);
        if (x.length < 3 && !C.mod.img && !C.mod.v) return toast(L('Write something first'));
        if (Date.now() - (C.moLast || 0) < 30000) return toast(L('Wait a little before posting again'));
        const b = $('kc-mo-post'); if (b) { b.disabled = true; b.classList.add('busy'); }
        const id = C.db.ref('club/mo').push().key, up = {};
        up['mo/' + id] = { u: C.uid, n: C.me.n, c: C.me.c, l: C.me.l, x, tg: C.mod.tg || '', im: C.mod.img ? 1 : 0, v: C.mod.v ? 1 : 0, d: C.mod.v ? C.mod.v.d : 0, w: C.mod.v ? C.mod.v.w : '', t: C.TS };
        if (C.mod.img) up['mop/' + id] = C.mod.img; if (C.mod.v) up['mov/' + id] = C.mod.v.url;
        try {
            await C.db.ref('club').update(up); if (C.mod.img) MOIMG[id] = C.mod.img;
            C.moLast = Date.now(); C.mod = null; closeSheet(); toast('✓ ' + L('Posted')); ding();
            if (C.v !== 'shell' || C.tab !== 'moments') { C.v = 'shell'; C.tab = 'moments'; render(); }
        } catch (e) { if (b) { b.disabled = false; b.classList.remove('busy'); } toast(denied(e) ? L('Moments are opening soon') : L('Could not post. Check your internet.')); }
    }

    /* =================== Voice rooms: live audio for up to 8 speakers and 8 listeners ===================
       Every learner on a seat sends one Opus stream to each person in the room (a small mesh, WebRTC).
       Listeners only receive. Seats, hands and mute live in club/vrp; signalling goes through club/vrs. */
    /* Rooms are private. Only invited people can find a room, see who is in it, read its chat or join.
       The host makes a random room key. Each invite carries that key, sealed for the new member with the
       pairwise key of inviter and invitee (club/vrk/{rid}/{uid}). The room's name, topic and chat are sealed
       with the room key; call set-up between two people is sealed with their pairwise key.
       When the host removes someone, a new room key is made and handed to everyone who stays. */
    const VR_SEATS = 8, VR_MAX = 16, VR_MEMBERS = 50, VR_EMO = ['☕', '🎯', '🌱', '⚡', '🎬', '✈️', '🎮', '📚', '💬', '🎵', '⚽', '🍜'], VR_RX = ['👏', '😂', '❤️', '🔥', '👍', '😮'];
    const GRADS = ['#f59e0b,#ef4444', '#ec4899,#8b5cf6', '#10b981,#06b6d4', '#6366f1,#0ea5e9', '#f43f5e,#a855f7', '#14b8a6,#3b82f6'];
    const VRK = {}, vrkChat = (rid) => 'vrk|' + rid, vrChat = (rid) => 'vr|' + rid, vrsChat = (rid) => 'vrs|' + rid;
    /* the room key: from memory, or unwrapped from my invite */
    async function vrKey(rid, fresh) {
        if (VRK[rid] && !fresh) return VRK[rid];
        await eBoot(); if (E.needRestore) throw new Error('restore');
        const w = (await C.db.ref('club/vrk/' + rid + '/' + C.uid).once('value')).val();
        if (!w || typeof w.b !== 'string' || !w.k) throw new Error('notmember');
        const pk = await chatKey(w.b, vrkChat(rid));
        const k = await LRE2E.unwrap(w.k, pk, { chat: vrkChat(rid), from: w.b, id: C.uid }, true);
        return (VRK[rid] = { k, kv: w.kv || 0 });
    }
    async function vrWrap(rid, key, kv, u) {
        const pk = await chatKey(u, vrkChat(rid));
        return { b: C.uid, k: await LRE2E.wrapFor(key, pk, { chat: vrkChat(rid), from: C.uid, id: u }), kv, t: C.TS };
    }
    const vrSealMeta = (rid, key, o) => LRE2E.seal(key, o, { chat: vrChat(rid), from: C.uid, id: 'meta' });
    function vrMeta(rid) {
        const m = (C.vrIdx || {})[rid]; if (!m) return null;
        const g = GRADS[hue(rid) % GRADS.length];
        if (m.lock) return { id: rid, lock: 1, ti: L('Private room'), tp: m.lock === 'restore' ? L('Restore your chat backup to open this room') : L('This room can’t be opened on this device'), lv: 'All', e: '🔒', g, h: m.h, t: m.t };
        return { id: rid, ti: String(m.ti || 'Room').slice(0, 40), tp: String(m.tp || '').slice(0, 80), lv: ['All', 'A2', 'B1', 'B2', 'C1', 'IELTS'].includes(m.lv) ? m.lv : 'All', e: VR_EMO.includes(m.e) ? m.e : '💬', g, h: m.h, hn: String(m.hn || '').slice(0, 40), t: m.t };
    }
    const vrTitle = (m) => m.ti, vrTopic = (m) => m.tp;
    function vrListOn() {
        if (C.vrLOff || !C.db) return;
        C.vrIdx = C.vrIdx || {}; C.vrPs = C.vrPs || {}; const subs = {}, ref = C.db.ref('club/vrin/' + C.uid);
        const f = s => {
            const v = s.val() || {}; C.vrErr = null;
            Object.keys(subs).forEach(rid => { if (!v[rid]) { subs[rid](); delete subs[rid]; delete C.vrIdx[rid]; delete C.vrPs[rid]; delete VRK[rid]; } });
            Object.keys(v).forEach(rid => {
                if (subs[rid]) return; subs[rid] = vrWatch(rid);
                const by = v[rid] && v[rid].b; if (C.vrInReady && by && by !== C.uid && !isBlocked(by)) { ensureUser(by); setTimeout(() => toast('🎙️ ' + LE('{n} invited you to a voice room', { n: (uinfo(by).n || L('A friend')) })), 600); }
            });
            C.vrInReady = true; vrPaintList();
        };
        ref.on('value', f, e => { if (denied(e)) { C.vrErr = 'rules'; vrPaintList(); } });
        C.vrLOff = () => { ref.off('value', f); Object.keys(subs).forEach(k => subs[k]()); C.vrInReady = false; };
    }
    function vrWatch(rid) {
        const a = C.db.ref('club/vri/' + rid), b = C.db.ref('club/vrp/' + rid);
        const fa = async s => {
            const v = s.val(); if (!v || !v.m) { delete C.vrIdx[rid]; vrPaintList(); return; }
            try {
                let kk = await vrKey(rid); if ((v.kv || 0) !== kk.kv) kk = await vrKey(rid, true);
                const o = await LRE2E.open(kk.k, v.m, { chat: vrChat(rid), from: v.h, id: 'meta' });
                C.vrIdx[rid] = { ti: o.ti, tp: o.tp, lv: o.lv, e: o.e, hn: o.hn, h: v.h, t: v.t };
                if (C.vr && C.vr.rid === rid) { C.vr.meta = vrMeta(rid); const h = document.querySelector('.kc-vr .kc-ttl h1'); if (h) h.textContent = C.vr.meta.e + ' ' + C.vr.meta.ti; }
            } catch (e) { C.vrIdx[rid] = { lock: e && e.message === 'restore' ? 'restore' : 1, h: v.h, t: v.t }; }
            vrPaintList();
        };
        const fb = s => { C.vrPs[rid] = s.val() || {}; vrPaintList(); };
        a.on('value', fa, () => { }); b.on('value', fb, () => { });
        return () => { a.off('value', fa); b.off('value', fb); };
    }
    function vrRooms() {
        const ps = C.vrPs || {};
        return Object.keys(C.vrIdx || {}).map(vrMeta).filter(Boolean)
            .map(m => ({ m, ps: Object.keys(ps[m.id] || {}).filter(u => !isBlocked(u)).map(u => Object.assign({ u }, ps[m.id][u])) }))
            .sort((a, b) => b.ps.length - a.ps.length || (b.m.t || 0) - (a.m.t || 0));
    }
    function vrListHtml() {
        return `<section class="kc-hero vr"><div class="kc-hero-t"><p class="kc-kick">${I('shield')} ${LE('Private and encrypted')}</p><h2>${LE('Voice rooms')}</h2><p>${LE('Make a room for your friends. Only people you invite can find it, see who is inside, read the chat or join.')}</p>
            <div class="kc-hero-b"><button class="kc-btn big" onclick="CLUB.vrNew()">${I('plus')}<span>${LE('Create a room')}</span></button></div></div>
            <div class="kc-hero-eq" aria-hidden="true">${'<i></i>'.repeat(9)}</div></section>
            <div class="kc-rooms" id="kc-rooms"></div>`;
    }
    function vrPaintList() {
        const el = $('kc-rooms'); if (!el) return;
        if (C.vrErr === 'rules') { el.innerHTML = `<div class="kc-empty">${I('waves')}<h3>${LE('Voice rooms are opening soon')}</h3><p>${LE('This part of the club is being switched on. Chats and calls already work.')}</p></div>`; return; }
        const list = vrRooms();
        if (!list.length) { el.innerHTML = `<div class="kc-empty">${I('users')}<h3>${LE('No rooms yet')}</h3><p>${LE('Create a room and invite your friends. Rooms you are invited to appear here.')}</p></div>`; return; }
        el.innerHTML = list.map(({ m, ps }) => {
            const n = ps.length, sp = ps.filter(p => p.s >= 0).length, mine = C.vr && C.vr.rid === m.id;
            ps.slice(0, 5).forEach(p => ensureUser(p.u));
            return `<button class="kc-room${n ? ' live' : ''}${mine ? ' mine' : ''}" style="--g:linear-gradient(135deg,${m.g})" onclick="CLUB.vrJoin('${jq(m.id)}')">
                <span class="kc-room-e">${esc(m.e)}</span>
                <span class="kc-room-t"><b>${esc(vrTitle(m))}</b><small>${esc(vrTopic(m))}</small>
                    <span class="kc-room-m"><span class="kc-lv">${esc(m.lv === 'All' ? L('All levels') : m.lv)}</span>${m.lock ? '' : `<span class="kc-room-h">${m.h === C.uid ? I('crown') + ' ' + LE('Your room') : I('shield') + ' ' + esc(m.hn || '')}</span>`}</span></span>
                <span class="kc-room-r">${n ? `<span class="kc-faces">${ps.slice(0, 4).map(p => av(p.u, 26, { dot: false })).join('')}</span><em><i class="kc-live"></i>${n}${sp ? ` · ${I('mic')}${sp}` : ''}</em>` : `<em class="idle">${LE('Quiet now')}</em>`}<span class="kc-room-go">${mine ? LE('Open') : LE('Join')}</span></span></button>`;
        }).join('');
    }
    function vrQuick() { vrNew(); }
    function vrNew() {
        if (!C.db) return; C.vrDraft = { e: '💬', lv: 'All' };
        sheet(`<p class="sc-sh-t">${I('waves')} ${LE('Create a room')}</p>
            <p class="kc-e2-l">${I('shield')} ${LE('Private: only people you invite can see and join it.')}</p>${natHtml('room')}
            <label class="kc-f"><span>${LE('Room name')}</span><input id="kc-vr-ti" maxlength="40" placeholder="${LE('e.g. Weekend plans')}"></label>
            <label class="kc-f"><span>${LE('What will you talk about?')}</span><input id="kc-vr-tp" maxlength="80" placeholder="${LE('e.g. Hobbies, films, travel tips')}"></label>
            <div class="kc-f"><span>${LE('Level')}</span><div class="kc-chips sm">${['All', 'A2', 'B1', 'B2', 'C1', 'IELTS'].map(x => `<button type="button" class="${x === 'All' ? 'on' : ''}" onclick="CLUB.vrPick(this,'lv','${x}')">${x === 'All' ? LE('All levels') : x}</button>`).join('')}</div></div>
            <div class="kc-f"><span>${LE('Icon')}</span><div class="kc-emos">${VR_EMO.map(x => `<button type="button" class="${x === '💬' ? 'on' : ''}" onclick="CLUB.vrPick(this,'e','${x}')">${x}</button>`).join('')}</div></div>
            <button class="kc-btn big wide" id="kc-vr-go" onclick="CLUB.vrCreate()">${I('mic')}<span>${LE('Start the room')}</span></button>`, 'kc-sheet');
        setTimeout(() => { const i = $('kc-vr-ti'); if (i) i.focus(); }, 100);
    }
    function vrPick(b, k, v) { C.vrDraft[k] = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
    function vrErrToast(e) {
        const m = e && e.message;
        toast(m === 'restore' ? L('Restore your chat backup first') : m === 'nokey' ? L('Your friend needs to open the latest version of the app first') : m === 'notmember' ? L('You are not in this room any more') : denied(e) ? L('Voice rooms are opening soon') : L('Something went wrong. Check your internet.'));
    }
    async function vrCreate() {
        const ti = scrub((($('kc-vr-ti') || {}).value || '').trim()).slice(0, 40), tp = scrub((($('kc-vr-tp') || {}).value || '').trim()).slice(0, 80);
        if (ti.length < 3) return toast(L('Give the room a name'));
        const go = $('kc-vr-go'); if (go) { if (go.disabled) return; go.disabled = true; }
        const id = C.db.ref('club/vri').push().key, d = C.vrDraft || {}, o = { ti, tp, lv: d.lv || 'All', e: d.e || '💬', hn: C.me.n };
        try {
            const key = await LRE2E.newSenderKey(), kv = Date.now();
            const up = {}; up['vrk/' + id + '/' + C.uid] = await vrWrap(id, key, kv, C.uid); up['vrin/' + C.uid + '/' + id] = { b: C.uid, t: C.TS };
            await C.db.ref('club').update(up);
            await C.db.ref('club/vri/' + id).set({ h: C.uid, t: C.TS, kv, m: await vrSealMeta(id, key, o) });
            VRK[id] = { k: key, kv };
        } catch (e) { if (go) go.disabled = false; return vrErrToast(e); }
        C.vrIdx = Object.assign({}, C.vrIdx, { [id]: Object.assign({ h: C.uid, t: now() }, o) });
        closeSheet(); await vrJoin(id); setTimeout(() => { if (C.vr && C.vr.rid === id) { vrSeat(0); vrInvite(); } }, 400);
    }

    /* ---------- members: invite, remove, leave for good ---------- */
    async function vrMembers(rid) { return (await C.db.ref('club/vrk/' + rid).once('value')).val() || {}; }
    async function vrInvite() {
        const r = C.vr; if (!r) return;
        let mem = {}; try { mem = await vrMembers(r.rid); } catch (e) { return vrErrToast(e); }
        if (C.vr !== r) return; r.mem = mem;
        const host = r.meta.h === C.uid, fr = Object.keys(C.fr || {}).filter(u => !isBlocked(u) && !mem[u]), ms = Object.keys(mem).filter(u => u !== C.uid);
        fr.concat(ms).forEach(u => ensureUser(u));
        const row = (u, btn) => `<div class="kc-mrow">${av(u, 36, { dot: false })}<span>${esc(uinfo(u).n || L('Learner'))}${r.meta.h === u ? ' ' + I('crown') : ''}</span>${btn}</div>`;
        sheet(`<p class="sc-sh-t">${I('users')} ${LE('People in this room')}</p>
            <p class="kc-e2-l">${I('shield')} ${LE('Only invited people can find this room. Invite friends below.')}</p>
            <h4 class="kc-mh">${LE('Invite friends')}</h4>
            ${fr.length ? fr.map(u => row(u, `<button class="kc-btn sm" onclick="CLUB.vrInviteGo('${jq(u)}',this)">${LE('Invite')}</button>`)).join('') : `<p class="kc-mnone">${LE('All your friends are already here. Add more friends in Partners.')}</p>`}
            <h4 class="kc-mh">${LE('Members')} · ${Object.keys(mem).length}</h4>
            ${row(C.uid, `<em>${LE('You')}</em>`)}
            ${ms.map(u => row(u, host ? `<button class="kc-btn sm alt" onclick="CLUB.vrKick('${jq(u)}',this)">${LE('Remove')}</button>` : '')).join('')}
            <button class="kc-sh-b red" onclick="CLUB.vrForget()">${I('trash')}${host ? LE('Delete this room') : LE('Leave this room for good')}</button>`, 'kc-sheet');
    }
    async function vrInviteGo(u, b) {
        const r = C.vr; if (!r || !u) return; if (b) b.disabled = true;
        try {
            if (Object.keys(r.mem || {}).length >= VR_MEMBERS) throw Object.assign(new Error('full'), {});
            const kk = await vrKey(r.rid), up = {};
            up['vrk/' + r.rid + '/' + u] = await vrWrap(r.rid, kk.k, kk.kv, u); up['vrin/' + u + '/' + r.rid] = { b: C.uid, t: C.TS };
            await C.db.ref('club').update(up);
            (r.mem = r.mem || {})[u] = 1;
            if (b) { b.textContent = L('Invited'); b.classList.add('alt'); }
            vrChatSys(LE('{n} was invited', { n: uinfo(u).n || L('Learner') }));
        } catch (e) { if (b) b.disabled = false; if (e && e.message === 'full') return toast(L('This room is full')); vrErrToast(e); }
    }
    /* the host removes someone: a fresh key for everyone who stays, so the removed person can't read on */
    async function vrKick(u, b) {
        const r = C.vr; if (!r || r.meta.h !== C.uid || u === C.uid) return; if (b) b.disabled = true;
        try {
            const mem = await vrMembers(r.rid), key = await LRE2E.newSenderKey(), kv = Date.now(), up = {};
            for (const m of Object.keys(mem)) { if (m !== u) up['vrk/' + r.rid + '/' + m] = await vrWrap(r.rid, key, kv, m); }
            up['vrk/' + r.rid + '/' + u] = null; up['vrin/' + u + '/' + r.rid] = null; up['vrp/' + r.rid + '/' + u] = null; up['vrm/' + r.rid] = null;
            const o = C.vrIdx[r.rid] || {}; up['vri/' + r.rid] = { h: C.uid, t: C.TS, kv, m: await vrSealMeta(r.rid, key, { ti: o.ti || r.meta.ti, tp: o.tp || r.meta.tp, lv: o.lv || r.meta.lv, e: o.e || r.meta.e, hn: C.me.n }) };
            await C.db.ref('club').update(up);
            VRK[r.rid] = { k: key, kv }; delete (r.mem || {})[u]; vrDrop(u, true);
            if (b) { const row = b.closest('.kc-mrow'); if (row) row.remove(); }
            vrChatSys(LE('{n} was removed. The room has a new key.', { n: uinfo(u).n || L('Learner') }));
        } catch (e) { if (b) b.disabled = false; vrErrToast(e); }
    }
    async function vrForget() {
        const r = C.vr; if (!r) return; const rid = r.rid, host = r.meta.h === C.uid;
        if (!confirm(host ? L('Delete this room for everyone?') : L('Leave this room? You will need a new invite to come back.'))) return;
        closeSheet();
        let mem = {}; if (host) { try { mem = await vrMembers(rid); } catch (e) { } }
        await vrLeave(true);
        const up = {};
        if (host) { Object.keys(mem).forEach(u => { up['vrin/' + u + '/' + rid] = null; }); up['vri/' + rid] = null; up['vrm/' + rid] = null; up['vrp/' + rid] = null; up['vrk/' + rid] = null; }
        else { up['vrk/' + rid + '/' + C.uid] = null; up['vrin/' + C.uid + '/' + rid] = null; }
        try { await C.db.ref('club').update(up); } catch (e) { vrErrToast(e); }
        delete VRK[rid]; if (C.vrIdx) delete C.vrIdx[rid]; C.v = 'shell'; C.tab = 'rooms'; render();
    }

    /* ---------- joining, leaving ---------- */
    async function vrJoin(rid) {
        if (!C.db) { await enter(); if (!C.db) return; }
        if (C.vr && C.vr.rid === rid) { C.v = 'vroom'; render(); return; }
        if (C.vc) return toast(L('Finish the call first'));
        const meta = vrMeta(rid); if (!meta) return toast(L('This room has ended'));
        if (meta.lock) return toast(meta.tp);
        try { await vrKey(rid); } catch (e) { return vrErrToast(e); }
        const n = Object.keys((C.vrPs || {})[rid] || {}).length; if (n >= VR_MAX) return toast(L('This room is full. Try another one.'));
        if (C.vr) await vrLeave(true);
        if (C.pair && !C.pair.ended) await endPair(); if (C.v === 'search') stopSearch();
        if (C.th) { closeThreadSubs(); C.th = null; }
        actx();
        const r = C.vr = { rid, meta, ps: {}, peers: new Map(), t0: Date.now(), offs: [], seat: -1, mu: 1, hd: 0, chat: [], seen: {}, q: Math.floor(Math.random() * ICE.length) };
        /* the inbox is cleared and heard before anyone can see us: an offer sent the moment we appear is never lost */
        const inbox = C.db.ref('club/vrs/' + rid + '/' + C.uid);
        try { await inbox.remove(); inbox.onDisconnect().remove(); } catch (e) { }
        r.iq = Promise.resolve();
        r.offs.push(listen(inbox, 'child_added', s => {
            const m = s.val(), k = s.key; s.ref.remove().catch(() => { });
            if (!m || typeof m.f !== 'string' || m.f === C.uid || isBlocked(m.f)) return;
            r.iq = r.iq.then(async () => { if (C.vr !== r) return; const o = JSON.parse(await openStr(m.f, vrsChat(rid), k, m.f, m.s)); if (o && typeof o === 'object') await vrSig(Object.assign(o, { f: m.f })); }).catch(e => console.warn('[vr] open signal', e && e.message));
        }));
        const base = 'club/vrp/' + rid + '/' + C.uid, me = C.db.ref(base);
        try { await me.onDisconnect().remove(); await me.set({ n: C.me.n, c: C.me.c, l: C.me.l, s: -1, mu: 1, hd: 0, t: C.TS }); }
        catch (e) { r.offs.forEach(f => { try { f(); } catch (x) { } }); C.vr = null; return toast(denied(e) ? L('Voice rooms are opening soon') : L('Could not join. Check your internet.')); }
        r.offs.push(listen(C.db.ref('club/vrp/' + rid), 'value', s => { if (C.vr !== r) return; const old = r.ps; r.ps = s.val() || {}; vrDiff(old, r.ps); vrSync(); vrPaintStage(); }));
        r.cq = Promise.resolve();
        r.offs.push(listen(C.db.ref('club/vrm/' + rid).orderByChild('t').limitToLast(40), 'child_added', s => {
            if (C.vr !== r) return; const m = s.val(), id = s.key; if (!m || m.e !== 1 || typeof m.u !== 'string' || isBlocked(m.u)) return;
            r.cq = r.cq.then(async () => {
                const ctx = { chat: vrChat(rid), from: m.u, id }; let o;
                try { o = await LRE2E.open((await vrKey(rid)).k, m, ctx); } catch (e) { o = await LRE2E.open((await vrKey(rid, true)).k, m, ctx); }
                if (C.vr === r && o) vrChatAdd({ id, u: m.u, t: m.t, n: o.n, x: o.x });
            }).catch(() => { });
        }));
        r.offs.push(listen(C.db.ref('club/vrk/' + rid + '/' + C.uid), 'value', s => { if (C.vr === r && !s.exists() && Date.now() - r.t0 > 2000) { vrLeave(); toast(L('You are not in this room any more')); } }));
        r.offs.push(listen(C.db.ref('club/vrx/' + rid), 'child_added', s => { const m = s.val(); if (C.vr === r && m && m.u !== C.uid && (m.t || 0) > now() - 8000) vrFloat(m.e, m.u); }));
        r.lvlT = setInterval(vrLevels, 140);
        r.mtT = setInterval(vrMeter, 1000);
        C.v = 'vroom'; render(); presence(true); vrPill();
    }
    async function vrLeave(quiet) {
        const r = C.vr; if (!r) return; C.vr = null;
        r.offs.forEach(f => { try { f(); } catch (e) { } }); clearInterval(r.lvlT); clearInterval(r.mtT);
        r.peers.forEach((p, u) => vrDrop(u, true, r));
        if (r.stream) r.stream.getTracks().forEach(t => t.stop());
        const rid = r.rid, me = C.db.ref('club/vrp/' + rid + '/' + C.uid);
        try { me.onDisconnect().cancel(); } catch (e) { }
        try { await me.remove(); } catch (e) { }
        try { const ib = C.db.ref('club/vrs/' + rid + '/' + C.uid); ib.onDisconnect().cancel(); ib.remove().catch(() => { }); } catch (e) { }
        const au = $('kc-vr-audio'); if (au && !C.vr) au.innerHTML = '';
        presence(true); vrPill(); endTone();
        if (!quiet) { C.v = 'shell'; C.tab = 'rooms'; render(); }
    }
    function vrMin() { if (!C.vr) return; C.v = 'shell'; C.tab = 'rooms'; render(); }
    function vrPill() {
        let p = $('kc-vrpill'); const show = C.vr && !(C.v === 'vroom' && isClubVisible());
        if (!show) { if (p) p.remove(); return; }
        if (!p) { p = document.createElement('div'); p.id = 'kc-vrpill'; p.className = 'kc-vrpill'; document.body.appendChild(p); }
        const m = C.vr.meta, n = Object.keys(C.vr.ps || {}).length;
        p.innerHTML = `<button class="kc-vrp-o" onclick="CLUB.vrOpen()"><span class="kc-vrp-eq"><i></i><i></i><i></i></span><span><b>${esc(m.e)} ${esc(vrTitle(m))}</b><small>${LE('{n} in the room', { n })}${C.vr.seat >= 0 ? ' · ' + (C.vr.mu ? LE('muted') : LE('on the mic')) : ''}</small></span></button>${C.vr.seat >= 0 ? `<button class="kc-ib sm" onclick="CLUB.vrMute()" aria-label="${LE('Microphone')}">${I(C.vr.mu ? 'micoff' : 'mic')}</button>` : ''}<button class="kc-ib sm red" onclick="CLUB.vrLeave()" aria-label="${LE('Leave')}">${I('x')}</button>`;
    }
    function vrOpen() { try { if (!isClubVisible()) navigateTo('club'); } catch (e) { } C.v = 'vroom'; render(); }
    function vrDiff(a, b) {
        const r = C.vr; if (!r || Date.now() - r.t0 < 1500) return;
        Object.keys(b).forEach(u => { if (!a[u] && u !== C.uid) { vrChatSys(L('{n} joined', { n: (b[u] || {}).n || L('Someone') })); pop(); } else if (a[u] && b[u] && a[u].s < 0 && b[u].s >= 0 && u !== C.uid) vrChatSys(L('{n} took a seat', { n: b[u].n || L('Someone') })); else if (a[u] && b[u] && !a[u].hd && b[u].hd && u !== C.uid) { vrChatSys('✋ ' + L('{n} raised a hand', { n: b[u].n || L('Someone') })); ding(); } });
        Object.keys(a).forEach(u => { if (!b[u] && u !== C.uid) vrChatSys(L('{n} left', { n: (a[u] || {}).n || L('Someone') })); });
    }

    /* ---------- the audio mesh ---------- */
    function vrSync() {
        const r = C.vr; if (!r) return; const ps = r.ps;
        if (!ps[C.uid] && Date.now() - r.t0 > 3000 && C.conn !== false) { C.db.ref('club/vrp/' + r.rid + '/' + C.uid).set({ n: C.me.n, c: C.me.c, l: C.me.l, s: r.seat, mu: r.mu, hd: r.hd, t: C.TS }).catch(() => { }); }
        const mine = r.seat >= 0;
        Object.keys(ps).forEach(u => { if (u === C.uid || isBlocked(u)) return; const need = mine || (ps[u] && ps[u].s >= 0); if (need && !r.peers.has(u)) vrPeer(u); else if (!need && r.peers.has(u)) vrDrop(u, true); });
        r.peers.forEach((p, u) => { if (!ps[u]) vrDrop(u, true); });
        if (mine) { const clash = Object.keys(ps).find(u => u !== C.uid && ps[u] && ps[u].s === r.seat && u < C.uid); if (clash) { toast(L('Someone took that seat')); vrSeat(-1); } }
    }
    function vrPeer(u) {
        const r = C.vr; if (!r) return null;
        let pc; try { pc = new RTCPeerConnection({ iceServers: ICE_SERVERS.concat(Array.isArray(LR_TURN) ? LR_TURN : [], iceExtra()) }); } catch (e) { return null; }
        /* the side that offers owns the audio line; the side that answers takes the line from the offer */
        const off = C.uid < u, tx = off ? pc.addTransceiver('audio', { direction: 'sendrecv' }) : null;
        const p = { u, pc, tx, pend: [], off, audio: null, an: null };
        r.peers.set(u, p);
        if (tx && r.track && r.seat >= 0) tx.sender.replaceTrack(r.track).catch(() => { });
        pc.ontrack = e => vrAudio(p, (e.streams && e.streams[0]) || new MediaStream([e.track]));
        pc.onicecandidate = e => { if (e.candidate) vrSend(u, { k: 'c', d: JSON.stringify(e.candidate.toJSON()) }); };
        pc.onconnectionstatechange = () => { const s = pc.connectionState; if ((s === 'failed' || s === 'disconnected') && p.off) { clearTimeout(p.rt); p.rt = setTimeout(() => { if (C.vr === r && r.peers.get(u) === p && /failed|disconnected/.test(pc.connectionState)) { vrDrop(u, true); vrSync(); } }, s === 'failed' ? 600 : 5000); } };
        if (p.off) {
            vrOffer(p);
            /* no answer in time (a lost message, a sleeping phone): start this link again */
            p.wd = setTimeout(() => { if (C.vr === r && r.peers.get(u) === p && pc.connectionState !== 'connected') { vrDrop(u, true); vrSync(); } }, 12000);
        }
        return p;
    }
    async function vrOffer(p) { try { const o = await p.pc.createOffer(); await p.pc.setLocalDescription(o); vrSend(p.u, { k: 'o', d: p.pc.localDescription.sdp }); } catch (e) { console.warn('[vr] offer', e); } }
    /* sealed for that one person, and sent in order (an ICE candidate must not overtake its offer) */
    function vrSend(to, m) {
        const r = C.vr; if (!r || !C.db) return; r.sq = r.sq || {};
        r.sq[to] = (r.sq[to] || Promise.resolve()).then(async () => {
            if (C.vr !== r) return; const ref = C.db.ref('club/vrs/' + r.rid + '/' + to).push();
            const s = await sealStr(to, vrsChat(r.rid), ref.key, JSON.stringify(m)); if (C.vr !== r) return;
            await ref.set({ f: C.uid, t: C.TS, s });
        }).catch(e => console.warn('[vr] send', e && e.message));
    }
    function vrFlush(p) { const a = p.pend.splice(0); a.forEach(c => p.pc.addIceCandidate(c).catch(() => { })); }
    async function vrSig(m) {
        const r = C.vr; if (!r || !m || !m.f || m.f === C.uid || isBlocked(m.f)) return;
        let p = r.peers.get(m.f);
        try {
            if (m.k === 'o') {
                if (p && (p.off || p.pc.remoteDescription)) { vrDrop(m.f, true); p = null; }
                if (!p) p = vrPeer(m.f); if (!p) return;
                await p.pc.setRemoteDescription({ type: 'offer', sdp: m.d });
                const t = p.pc.getTransceivers().find(x => x.receiver && x.receiver.track && x.receiver.track.kind === 'audio');
                if (t) { try { t.direction = 'sendrecv'; } catch (e) { } p.tx = t; if (r.track && r.seat >= 0) t.sender.replaceTrack(r.track).catch(() => { }); }
                const a = await p.pc.createAnswer(); await p.pc.setLocalDescription(a);
                vrSend(m.f, { k: 'a', d: p.pc.localDescription.sdp }); vrFlush(p);
            } else if (m.k === 'a') { if (!p || !p.off || p.pc.signalingState !== 'have-local-offer') return; await p.pc.setRemoteDescription({ type: 'answer', sdp: m.d }); vrFlush(p); }
            else if (m.k === 'c') { if (!p) return; const c = typeof m.d === 'string' ? JSON.parse(m.d) : m.d; if (p.pc.remoteDescription) p.pc.addIceCandidate(c).catch(() => { }); else p.pend.push(c); }
        } catch (e) { console.warn('[vr] signal', m.k, e); }
    }
    function vrDrop(u, quiet, r0) {
        const r = r0 || C.vr; if (!r) return; const p = r.peers.get(u); if (!p) return;
        r.peers.delete(u); clearTimeout(p.rt); clearTimeout(p.wd);
        try { p.pc.close(); } catch (e) { } if (p.audio) { try { p.audio.srcObject = null; p.audio.remove(); } catch (e) { } }
        try { p.src && p.src.disconnect(); } catch (e) { }
    }
    function vrAudio(p, st) {
        let box = $('kc-vr-audio'); if (!box) { box = document.createElement('div'); box.id = 'kc-vr-audio'; box.hidden = true; document.body.appendChild(box); }
        if (!p.audio) { p.audio = document.createElement('audio'); p.audio.autoplay = true; p.audio.setAttribute('playsinline', ''); box.appendChild(p.audio); }
        p.audio.srcObject = st; p.audio.play().catch(() => { const b = $('kc-vr-tap'); if (b) b.hidden = false; });
        try { const ac = actx(); if (ac) { p.src = ac.createMediaStreamSource(st); p.an = ac.createAnalyser(); p.an.fftSize = 256; p.src.connect(p.an); } } catch (e) { }
    }
    function vrTapAudio() { document.querySelectorAll('#kc-vr-audio audio').forEach(a => a.play().catch(() => { })); actx(); const b = $('kc-vr-tap'); if (b) b.hidden = true; }
    const lvBuf = new Uint8Array(128);
    function level(an) { if (!an) return 0; an.getByteTimeDomainData(lvBuf); let s = 0; for (let i = 0; i < lvBuf.length; i++) { const v = (lvBuf[i] - 128) / 128; s += v * v; } return Math.sqrt(s / lvBuf.length); }
    function vrLevels() {
        const r = C.vr; if (!r || C.v !== 'vroom' || document.hidden) return;
        const set = (u, on) => { const el = document.querySelector(`.kc-seat[data-u="${CSS.escape(u)}"]`); if (el) el.classList.toggle('talk', on); };
        r.peers.forEach((p, u) => { const ps = r.ps[u]; set(u, !!(ps && ps.s >= 0 && !ps.mu && level(p.an) > .035)); });
        set(C.uid, r.seat >= 0 && !r.mu && level(r.an) > .035);
    }
    function vrMeter() {
        const r = C.vr; if (!r || r.seat < 0 || paid()) return; tmAdd(1);
        const l = tmLeft(); if (l > 0 && l <= 60 && !r.warn) { r.warn = 1; toast('⏳ ' + L('1 minute of free speaking left')); }
        if (l <= 0) { vrSeat(-1); setTimeout(limitSheet, 300); }
    }

    /* ---------- seats, mic, hands, reactions ---------- */
    async function vrSeat(i) {
        const r = C.vr; if (!r) return; const ref = C.db.ref('club/vrp/' + r.rid + '/' + C.uid);
        if (i < 0) {
            r.seat = -1; r.mu = 1; if (r.stream) r.stream.getTracks().forEach(t => t.stop()); r.stream = null; r.track = null; r.an = null;
            r.peers.forEach(p => { if (p.tx) p.tx.sender.replaceTrack(null).catch(() => { }); });
            ref.update({ s: -1, mu: 1 }).catch(() => { }); vrSync(); vrPaintStage(); vrPill(); return;
        }
        if (Object.keys(r.ps).some(u => u !== C.uid && r.ps[u] && r.ps[u].s === i)) return toast(L('This seat is taken'));
        if (r.seat >= 0) { r.seat = i; ref.update({ s: i }).catch(() => { }); vrPaintStage(); return; }
        if (!quotaOk()) return;
        let s; try { s = await getMic(); } catch (e) { return toast(L('Allow the microphone to speak')); }
        if (C.vr !== r) { s.getTracks().forEach(t => t.stop()); return; }
        r.stream = s; r.track = s.getAudioTracks()[0]; r.track.enabled = true; r.seat = i; r.mu = 0; r.hd = 0;
        try { const ac = actx(); const src = ac.createMediaStreamSource(s); r.an = ac.createAnalyser(); r.an.fftSize = 256; src.connect(r.an); } catch (e) { }
        r.peers.forEach(p => { if (p.tx) p.tx.sender.replaceTrack(r.track).catch(() => { }); });
        ref.update({ s: i, mu: 0, hd: 0 }).catch(() => { });
        vrSync(); vrPaintStage(); vrPill(); vib(15);
    }
    function vrMute() {
        const r = C.vr; if (!r || r.seat < 0 || !r.track) return; r.mu = r.mu ? 0 : 1; r.track.enabled = !r.mu;
        C.db.ref('club/vrp/' + r.rid + '/' + C.uid).update({ mu: r.mu }).catch(() => { }); vrPaintStage(); vrPill(); vib(8);
    }
    function vrHand() { const r = C.vr; if (!r) return; r.hd = r.hd ? 0 : 1; C.db.ref('club/vrp/' + r.rid + '/' + C.uid).update({ hd: r.hd }).catch(() => { }); vrPaintStage(); if (r.hd) toast('✋ ' + L('Hand raised. A speaker can invite you, or take a free seat.')); }
    function vrSeatTap(i) {
        const r = C.vr; if (!r) return; const u = Object.keys(r.ps).find(x => r.ps[x] && r.ps[x].s === i);
        if (!u) return vrSeat(i);
        if (u === C.uid) return sheet(`<p class="sc-sh-t">${LE('Your seat')}</p><button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.vrMute()">${I(r.mu ? 'mic' : 'micoff')}${r.mu ? LE('Unmute') : LE('Mute')}</button><button class="kc-sh-b" onclick="CLUB.closeSheet();CLUB.vrSeat(-1)">${I('exit')}${LE('Leave the seat')}</button><button class="kc-sh-b ghost" onclick="CLUB.closeSheet()">${LE('Cancel')}</button>`, 'kc-sheet');
        who(u);
    }
    function vrReact(e) {
        const r = C.vr; if (!r) return; closeSheet(); vrFloat(e, C.uid); vib(6);
        const ref = C.db.ref('club/vrx/' + r.rid).push(); ref.set({ u: C.uid, e, t: C.TS }).then(() => setTimeout(() => ref.remove().catch(() => { }), 8000)).catch(() => { });
    }
    function vrRxSheet() { sheet(`<p class="sc-sh-t">${LE('React')}</p><div class="kc-rx">${VR_RX.map(e => `<button onclick="CLUB.vrReact('${e}')">${e}</button>`).join('')}</div>`, 'kc-sheet'); }
    function vrFloat(e, u) {
        if (!VR_RX.includes(e)) return; const fx = $('kc-vr-fx'); if (!fx) return;
        const seat = document.querySelector(`.kc-seat[data-u="${CSS.escape(u)}"]`), box = fx.getBoundingClientRect();
        const s = document.createElement('span'); s.className = 'kc-fxe'; s.textContent = e;
        if (seat) { const b = seat.getBoundingClientRect(); s.style.left = (b.left - box.left + b.width / 2) + 'px'; s.style.top = (b.top - box.top + 10) + 'px'; } else { s.style.left = (20 + Math.random() * 60) + '%'; s.style.top = '60%'; }
        fx.appendChild(s); setTimeout(() => s.remove(), 1900);
    }
    function vrTopicNext() { const r = C.vr; if (!r) return; r.q = (r.q + 1 + Math.floor(Math.random() * 5)) % ICE.length; const q = $('kc-vr-q'); if (q) q.textContent = ICE[r.q]; }

    /* ---------- chat inside the room ---------- */
    function vrChatAdd(m) {
        const r = C.vr; if (!r) return; const k = m.id || ((m.u || '') + (m.t || '') + (m.x || '')); if (r.seen[k]) return; r.seen[k] = 1;
        r.chat.push({ u: m.u, n: m.n, x: scrub(String(m.x || '')).slice(0, 200), t: m.t }); if (r.chat.length > 60) r.chat.shift();
        const box = $('kc-vr-chat'); if (box) { box.insertAdjacentHTML('beforeend', vrLine(r.chat[r.chat.length - 1])); box.scrollTop = box.scrollHeight; }
    }
    function vrChatSys(x) { const r = C.vr; if (!r) return; r.chat.push({ sys: 1, x }); if (r.chat.length > 60) r.chat.shift(); const box = $('kc-vr-chat'); if (box) { box.insertAdjacentHTML('beforeend', vrLine(r.chat[r.chat.length - 1])); box.scrollTop = box.scrollHeight; } }
    function vrLine(c) { return c.sys ? `<p class="kc-vr-sys">${esc(c.x)}</p>` : `<p class="kc-vr-ln"><b style="--hu:${hue(c.u)}" onclick="CLUB.who('${jq(c.u)}')">${esc(c.n || L('Learner'))}</b> ${esc(c.x)}</p>`; }
    async function vrChatSend(e) {
        e.preventDefault(); const r = C.vr, i = $('kc-vr-x'); if (!r || !i) return; const x = scrub(i.value.trim()).slice(0, 200); if (!x) return;
        if (Date.now() - (r.lastMsg || 0) < 800) return; r.lastMsg = Date.now(); i.value = '';
        try {
            const ref = C.db.ref('club/vrm/' + r.rid).push(), kk = await vrKey(r.rid);
            const box = await LRE2E.seal(kk.k, { n: C.me.n, x }, { chat: vrChat(r.rid), from: C.uid, id: ref.key });
            await ref.set(Object.assign({ u: C.uid, t: C.TS }, box));
        } catch (er) { i.value = x; toast(L('Message not sent. Try again.')); }
    }

    /* ---------- the room screen ---------- */
    function vrView() {
        const r = C.vr; if (!r) { C.v = 'shell'; C.tab = 'rooms'; return vShell(); }
        const m = r.meta;
        return `<div class="lc kc-solo kc-vr" style="--g:linear-gradient(135deg,${m.g})">
            <header class="kc-top"><button class="kc-ib" onclick="CLUB.vrMin()" aria-label="${LE('Minimise')}">${I('down')}</button>
                <div class="kc-ttl"><h1>${esc(m.e)} ${esc(vrTitle(m))}</h1><p id="kc-vr-sub">${esc(vrTopic(m))}</p></div>
                <button class="kc-ib" onclick="CLUB.vrInvite()" aria-label="${LE('People and invites')}">${I('users')}</button>
                <button class="kc-ib red" onclick="CLUB.vrLeave()" aria-label="${LE('Leave')}">${I('exit')}</button></header>
            <main class="kc-vr-main">
                <button class="kc-vr-tap" id="kc-vr-tap" hidden onclick="CLUB.vrTapAudio()">${I('spk')} ${LE('Tap to hear the room')}</button>
                <section class="kc-vr-topic"><span>${I('sparkle')} ${LE('Talk about')}</span><p id="kc-vr-q">${esc(ICE[r.q] || ICE[0])}</p><button class="kc-ib sm" onclick="CLUB.vrTopicNext()" aria-label="${LE('Another question')}">${I('dice')}</button></section>
                <section class="kc-vr-stage" id="kc-vr-stage"></section>
                <section class="kc-vr-aud"><h4 id="kc-vr-audh"></h4><div id="kc-vr-aud" class="kc-vr-audl"></div></section>
                <section class="kc-vr-chat" id="kc-vr-chat" aria-live="polite"></section>
            </main>
            <footer class="kc-vr-bar">
                <form class="kc-vr-f" onsubmit="CLUB.vrChatSend(event)"><input id="kc-vr-x" maxlength="200" placeholder="${LE('Say something…')}" autocomplete="off" enterkeyhint="send"><button class="kc-ib sm" aria-label="${LE('Send')}">${I('send')}</button></form>
                <button class="kc-ib" onclick="CLUB.vrRxSheet()" aria-label="${LE('React')}">${I('smile2')}</button>
                <span id="kc-vr-mic"></span>
            </footer>
            <div class="kc-vr-fx" id="kc-vr-fx" aria-hidden="true"></div>
        </div>`;
    }
    function vrAfter() { const r = C.vr; if (!r) return; vrPaintStage(); const box = $('kc-vr-chat'); if (box) { box.innerHTML = r.chat.length ? r.chat.map(vrLine).join('') : `<p class="kc-vr-sys">${LE('Welcome! Be kind and speak English. Tap a free seat to speak.')}</p>`; box.scrollTop = box.scrollHeight; } vrPill(); }
    function vrPaintStage() {
        const r = C.vr; if (!r) return; const st = $('kc-vr-stage'); if (!st) { vrPill(); return; }
        const ps = r.ps, bySeat = {}; Object.keys(ps).forEach(u => { const p = ps[u]; if (p && p.s >= 0 && p.s < VR_SEATS && !isBlocked(u) && !bySeat[p.s]) bySeat[p.s] = u; });
        if (r.seat >= 0) bySeat[r.seat] = C.uid;
        st.innerHTML = Array.from({ length: VR_SEATS }, (_, i) => {
            const u = bySeat[i]; if (!u) return `<button class="kc-seat free" data-s="${i}" onclick="CLUB.vrSeatTap(${i})" aria-label="${LE('Take seat {n}', { n: i + 1 })}"><span class="kc-seat-av">${I('plus')}</span><b>${r.seat >= 0 ? LE('Move here') : LE('Free seat')}</b></button>`;
            const p = u === C.uid ? { n: C.me.n, c: C.me.c, mu: r.mu } : (ps[u] || {}); const host = r.meta.h === u;
            ensureUser(u);
            return `<button class="kc-seat${u === C.uid ? ' me' : ''}${p.mu ? ' muted' : ''}" data-u="${esc(u)}" data-s="${i}" onclick="CLUB.vrSeatTap(${i})"><span class="kc-seat-av">${av(u, 64, { dot: false, flag: 1 })}${p.mu ? `<i class="kc-seat-mu">${I('micoff')}</i>` : ''}${host ? `<i class="kc-seat-host">${I('crown')}</i>` : ''}</span><b>${esc((u === C.uid ? L('You') : (uinfo(u).n || p.n || L('Learner'))).split(' ')[0])}</b></button>`;
        }).join('');
        const aud = Object.keys(ps).filter(u => !isBlocked(u) && !(ps[u] && ps[u].s >= 0) && u !== C.uid);
        if (r.seat < 0) aud.unshift(C.uid);
        const h = $('kc-vr-audh'); if (h) h.textContent = L('Listening · {n}', { n: aud.length });
        const al = $('kc-vr-aud'); if (al) al.innerHTML = aud.map(u => { const p = u === C.uid ? { n: C.me.n, hd: r.hd } : ps[u] || {}; return `<button class="kc-vr-l${p.hd ? ' hand' : ''}" onclick="CLUB.who('${jq(u)}')">${av(u, 40, { dot: false })}${p.hd ? `<i>✋</i>` : ''}<small>${esc((u === C.uid ? L('You') : (uinfo(u).n || p.n || '')).split(' ')[0])}</small></button>`; }).join('') || `<p class="kc-none">${LE('Nobody is only listening')}</p>`;
        const free = Array.from({ length: VR_SEATS }, (_, i) => i).filter(i => !bySeat[i]);
        const mic = $('kc-vr-mic'); if (mic) mic.innerHTML = r.seat >= 0 ? `<button class="kc-vr-mb${r.mu ? ' off' : ''}" onclick="CLUB.vrMute()" aria-label="${r.mu ? LE('Unmute') : LE('Mute')}">${I(r.mu ? 'micoff' : 'mic')}</button>`
            : free.length ? `<button class="kc-btn sm" onclick="CLUB.vrSeat(${free[0]})">${I('mic')}<span>${LE('Speak')}</span></button>` : `<button class="kc-ib${r.hd ? ' on' : ''}" onclick="CLUB.vrHand()" aria-label="${LE('Raise hand')}">${I('hand')}</button>`;
        const sub = $('kc-vr-sub'); if (sub) sub.textContent = vrTopic(r.meta) ? vrTopic(r.meta) + ' · ' + L('{n} in the room', { n: Object.keys(ps).length }) : L('{n} in the room', { n: Object.keys(ps).length });
        vrPill();
    }

    /* =================== coming and going =================== */
    async function enter(force) {
        hideFloat();
        if (!cfg()) { C.v = 'nocfg'; return render(); }
        C.me = lsGet(LSK, null);
        if (!C.me || !C.me.ok) { C.v = 'join'; return render(); }
        if (!force && ['room', 'pair', 'search', 'thread', 'vroom'].includes(C.v) && C.db) return render();
        if (!C.db || force) { C.v = 'loading'; render(); }
        try {
            await fbInit(); await service();
            C.v = C.vr ? 'vroom' : C.v === 'thread' && C.th ? 'thread' : 'shell'; setRoomPresence('home'); render();
            setTimeout(() => { try { if (isClubVisible()) askAlerts(); } catch (x) { } }, 1200);
        } catch (e) { C.v = e && e.code === 'nocfg' ? 'nocfg' : 'error'; console.warn('club', e); render(); }
    }
    function away() {
        try { prAbort(); } catch (e) { }
        document.documentElement.classList.remove('lrc-full');
        if (C.v === 'pair' || C.v === 'search') showFloat();
        else if (C.db) setRoomPresence(null);
        if (C.th) closeThreadSubs();
        if (REC.mr) recCancel();
        moOff(); if (C.vrLOff && !C.vr) { C.vrLOff(); C.vrLOff = null; }
        closeSheet(); setTimeout(vrPill, 60);
    }
    function closeSheet() {
        const s = $('sc-sheet'); if (s) { s.classList.remove('in'); s.id = ''; setTimeout(() => s.remove(), 260); }
        C.cmtOpen = null; if (MREC.mr) { try { MREC.mr.stop(); } catch (e) { } }
        if (scShDone) { const d = scShDone; scShDone = null; try { d(); } catch (e) { } }
    }
    const toastL = (s) => toast(L(s));
    window.addEventListener('resize', () => { clearTimeout(C.rs3); C.rs3 = setTimeout(() => { if (!isClubVisible()) return; frameMode(); const w = wide(); if (C.wasWide !== undefined && C.wasWide !== w && C.v === 'shell' && C.tab === 'chats') render(); C.wasWide = w; }, 200); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && C.vr) vrSync(); });

    window.CLUB = { exit, upgrade, _tm: { add: tmAdd, left: tmLeft, start: meterStart }, cs, prSay, prGo, prLv, prSkip, prStop, prCancel, prAgain, prType, enter, away, tab, home, back, join, cancelEdit, pickLv, edit, setW, setOn, open, fill, key, send, typing, find, cancel, leave, next, ice, ask, addFriend, acceptReq, declineReq, unfriend, dm, filter, who, menu, block, unblock, report, blockedList, rules, closeSheet, photo, photoHub, photoFile, cropSave, photoSet, rec, recCancel, playV, callU, vcall, callPair, accept, decline, hang, mute, cam, flip, react, rxMenu, fix, hideFix, useFix, useIdea, tr, minCall, maxCall, callChat, speaker, attach, pick, unpick, closeMediaSheet, sendPicked, cancelUp, viewMedia, closeViewer, vidFail, imgFail, liveText, alerts, alertsHide, popHelp, popHide, alertsAuto: () => (nat() ? (C.db && !lsGet(LSOFF, 0) ? pushRefresh() : 0) : autoAlerts()), _C: C, _push: PUSH, _scrub: scrub, _tuneOpus: tuneOpus, _media: MEDIA };
    Object.assign(window.CLUB, {
        setLang: setClubLang, langSheet, pf, pq, pmore, callNow, pickInt, toastL, speak, saveText, savedSheet, unsave, trSheet, trGo, trClose, trPick, trSetL, trSwap, trIn, trClear, trPaste, trHist, trHistClr, trAct, trMic, trDraft, vtt,
        mMenu, stickers, stkSend, mReply, replyClear, mCopy, mListen, mCorrect, corrPrev, corrAI, corrSend, mExplain, mSave, mRecall,
        mf, moNew, moTxt, moTag, moUnpick, moPhoto, moRec, moFix, moUseFix, moPost, moLike, moCmts, moCmt, moCmtDel, moCorrect, moCorrSend, moTr, moSay, moMenu, moDel, moReport, moRefresh, moView, moPlay,
        vrJoin, vrLeave, vrMin, vrOpen, vrNew, vrPick, vrCreate, vrQuick, vrInvite, vrInviteGo, vrKick, vrForget, vrSeat, vrSeatTap, vrMute, vrHand, vrReact, vrRxSheet, vrTopicNext, vrChatSend, vrTapAudio,
        safety, verify, keyReplace, mReact, mEdit, editClear, pin, pinGo, setPinBar, srch, srchRun, srchStep, srchClose, ttlSheet, ttlSet, thMenu, backupAsk, backupSave, restoreGo, restoreSkip, dlMedia,
        _L: L, _lang: () => CLL, _vr: () => C.vr, _uid: () => C.uid, _e2e: () => E
    });
})();
