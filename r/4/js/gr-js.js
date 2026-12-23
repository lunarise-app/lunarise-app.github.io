
/* ===================== GALAXY RUSH — live space quiz (host a room · join · solo) ===================== */
(function () {
    'use strict';
    const $ = id => document.getElementById(id), E = s => escHtml(String(s == null ? '' : s)), TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const RC = ['#38bdf8', '#f472b6', '#facc15', '#34d399', '#a78bfa', '#fb923c', '#f87171', '#22d3ee'];
    const RT = [['planet', '🪐', 'Planet'], ['star', '⭐', 'Star'], ['ship', '🚀', 'Rocket'], ['meteor', '☄️', 'Meteor']];
    const TEAMS = [['Comets', '#38bdf8'], ['Nebulas', '#c084fc'], ['Meteors', '#fb923c'], ['Rockets', '#f87171'], ['Pulsars', '#facc15'], ['Quasars', '#34d399'], ['Orbits', '#22d3ee'], ['Galaxies', '#f472b6'], ['Eclipses', '#94a3b8'], ['Novas', '#a3e635']];
    const OPT = [['A', '#38bdf8', '#2563eb'], ['B', '#f472b6', '#be185d'], ['C', '#facc15', '#d97706'], ['D', '#34d399', '#059669']];
    const PTS = [20, 14, 7], QTIME = 25, MAXP = 30;
    /* power-ups: each player can use each one once per game */
    const PU = [['x2', '⚡', 'Double', 'Double XP if you are right'], ['sh', '🛡️', 'Shield', 'If you are wrong you still get 250 XP and keep your streak'], ['ff', '✂️', '50/50', 'Removes wrong answers']];
    const BOTS = ['Nova', 'Orion', 'Lyra', 'Atlas', 'Vega', 'Luna', 'Kai', 'Zara', 'Leo', 'Mira'];
    /* ---------- ready-made question sets ---------- */
    const SETS = {
        a2: ['Everyday English', 'A1–A2', [
            ['What do you use to cut paper?', 'scissors', 'spoon', 'pillow', 'ladder'], ['Which word means "very big"?', 'huge', 'tiny', 'narrow', 'quiet'], ['"I ___ breakfast at eight o\'clock."', 'have', 'has', 'having', 'haves'], ['What is the past tense of "go"?', 'went', 'goed', 'gone', 'going'],
            ['A person who teaches students is a…', 'teacher', 'doctor', 'driver', 'farmer'], ['Which sentence is correct?', 'She doesn\'t like coffee.', 'She don\'t like coffee.', 'She not like coffee.', 'She doesn\'t likes coffee.'], ['Where can you buy medicine?', 'pharmacy', 'library', 'bakery', 'stadium'], ['What is the opposite of "expensive"?', 'cheap', 'heavy', 'early', 'clean'],
            ['"There ___ two apples on the table."', 'are', 'is', 'be', 'am'], ['Which month comes after March?', 'April', 'February', 'May', 'June'], ['"I\'m hungry. I want ___ eat."', 'to', 'for', 'at', 'of'], ['What do you wear on your feet?', 'shoes', 'gloves', 'a hat', 'a scarf']]],
        b1: ['Grammar check', 'B1', [
            ['If it rains tomorrow, we ___ at home.', 'will stay', 'would stay', 'stayed', 'had stayed'], ['She has lived here ___ 2015.', 'since', 'for', 'from', 'during'], ['I ___ TV when the phone rang.', 'was watching', 'watched', 'have watched', 'am watching'], ['He asked me where ___.', 'I lived', 'did I live', 'do I live', 'I do live'],
            ['This is the ___ film I have ever seen.', 'best', 'better', 'most good', 'goodest'], ['You ___ smoke here. It is forbidden.', 'mustn\'t', 'don\'t have to', 'needn\'t', 'might'], ['The book ___ by millions of people.', 'has been read', 'has read', 'have been read', 'is reading'], ['I\'m not used ___ up early.', 'to getting', 'to get', 'getting', 'for getting'],
            ['If I ___ you, I would apologise.', 'were', 'am', 'will be', 'have been'], ['She suggested ___ to the cinema.', 'going', 'to go', 'go', 'that going'], ['We ___ finished dinner yet.', 'haven\'t', 'didn\'t', 'aren\'t', 'hadn\'t'], ['He is ___ than his brother.', 'taller', 'more tall', 'tallest', 'tall']]],
        ielts: ['IELTS vocabulary', 'B2–C1', [
            ['Which word is closest to "significant"?', 'considerable', 'trivial', 'tiny', 'rare'], ['"To mitigate" means to…', 'make less severe', 'make worse', 'ignore', 'postpone'], ['A "sustainable" solution is one that…', 'can continue without harm', 'is very expensive', 'is temporary', 'is illegal'], ['Complete: "carry out a ___"', 'survey', 'joke', 'dream', 'silence'],
            ['"Fluctuate" means to…', 'rise and fall irregularly', 'stay the same', 'disappear', 'increase steadily'], ['The opposite of "scarce" is…', 'abundant', 'limited', 'rare', 'costly'], ['"Reluctant" means…', 'unwilling', 'eager', 'confident', 'curious'], ['Which word means "to make something better"?', 'enhance', 'diminish', 'obstruct', 'postpone'],
            ['"Consequently" is closest to…', 'as a result', 'on the contrary', 'for example', 'meanwhile'], ['A "drawback" is a…', 'disadvantage', 'benefit', 'reward', 'habit'], ['"Ambiguous" describes something that is…', 'unclear in meaning', 'very simple', 'extremely large', 'well known'], ['"The government must ___ stricter laws."', 'enforce', 'bury', 'wander', 'borrow']]],
        kids: ['Kids: animals & colours', 'Kids', [
            ['Which animal says "meow"?', 'cat', 'dog', 'cow', 'duck'], ['What colour is the sun?', 'yellow', 'purple', 'black', 'green'], ['How many legs does a spider have?', 'eight', 'four', 'six', 'two'], ['Which one is a fruit?', 'banana', 'carrot', 'potato', 'onion'],
            ['What do cows give us?', 'milk', 'eggs', 'honey', 'wool'], ['Which animal can fly?', 'bird', 'fish', 'horse', 'snake'], ['Blue + yellow makes…', 'green', 'red', 'orange', 'pink'], ['Which animal is the biggest?', 'elephant', 'mouse', 'rabbit', 'cat'],
            ['We use our eyes to…', 'see', 'hear', 'smell', 'taste'], ['The opposite of "hot" is…', 'cold', 'warm', 'big', 'fast'], ['Which animal lives in the sea?', 'whale', 'camel', 'sheep', 'goat'], ['How many days are in a week?', 'seven', 'five', 'ten', 'twelve']]]
    };
    const setQs = id => SETS[id][2].map(a => ({ q: a[0], o: a.slice(1) }));
    /* ---------- state ---------- */
    const GR = { ui: 'home', role: null, room: '', solo: false, open: false, cfg: { mode: 'ind', teams: 5, tts: false, src: 'sets', setId: 'a2', qs: [], my: '', aiTopic: '', aiLevel: 'B1', aiN: 10, aiBusy: false, aiMsg: '' }, me: { name: '', type: 'planet', c: 0, team: 0 }, info: null, players: [], mode: 'ind', teams: 5, nq: 0, q: null, tEnd: 0, ans: -1, locked: false, rev: null, lb: [], end: null, connecting: false, msg: '', joined: false, lastHost: 0, hbAt: 0, acked: -1, lost: false };
    let H = null, pid = '', tickT = null, savedAward = false;
    try { GR.cfg.my = localStorage.getItem('lunarise_gr_myq') || ''; } catch (e) { }
    try { const a = JSON.parse(localStorage.getItem('lunarise_gr_ai') || 'null'); if (a && Array.isArray(a.qs) && a.qs.length >= 3) { GR.cfg.aiQs = a.qs; GR.cfg.aiTopic = a.topic || ''; GR.cfg.aiLevel = a.level || 'B1'; GR.cfg.aiMsg = '✓ ' + a.qs.length + ' questions saved from last time'; } } catch (e) { }
    const beep = (f, d, t) => { try { if (typeof chBeep === 'function') chBeep(f, d, t); } catch (e) { } };
    const myId = () => GR.solo ? 'me' : NET.pid;
    /* ---------- transport ---------- */
    function emit(o) { if (GR.solo) { const c = JSON.parse(JSON.stringify(o)); setTimeout(() => clientRecv(c), 0); } else netSend(o); }
    function toHost(o) { if (GR.solo) { o.from = 'me'; const c = JSON.parse(JSON.stringify(o)); setTimeout(() => hostRecv(c), 0); } else netSend(o); }
    const topic = room => 'lunarise/gr/v1/' + room;
    /* the first letter of the room code tells players which relay server the host is on */
    const BA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', brokers = () => (window.__NET_BROKERS || NET_URLS);
    function grCode(idx) { const L = brokers().length, c = chRoomCode(), opts = BA.split('').filter((ch, i) => i % L === ((idx % L) + L) % L); return opts[(Math.random() * opts.length) | 0] + c.slice(1); }
    const grBroker = code => { const i = BA.indexOf(String(code || '')[0]); return i < 0 ? 0 : i % brokers().length; };
    const HOSTMSG = { room: 1, welcome: 1, lobby: 1, start: 1, q: 1, rev: 1, end: 1, ack: 1, closed: 1, full: 1, bye: 1 };
    function onNet(o) { if (!o || !o.t) return; if (o.to && o.to !== NET.pid) return; if (GR.role === 'host') hostRecv(o); else clientRecv(o); }
    function onUp() { if (GR.role === 'host' && H && H.stage === 'lobby') netSend(roomMsg(), true); if (GR.role === 'player') toHost({ t: 'ping' }); }
    const roomMsg = () => ({ t: 'room', mode: GR.cfg.mode, teams: GR.cfg.teams, host: state.user.name, n: GR.cfg.qs.length });
    /* ---------- HOST engine ---------- */
    function hostNew() { H = { players: {}, order: [], stage: 'lobby', i: -1, t0: 0, qs: GR.cfg.qs.slice(), cur: null, timer: null, nxt: null, mode: GR.cfg.mode, teams: GR.cfg.teams, tts: GR.cfg.tts }; }
    const hostList = () => H.order.map(id => H.players[id]).filter(Boolean);
    function hostRecv(o) {
        if (!H) return; const id = o.from, p = H.players[id];
        if (o.t === 'join') {
            if (H.stage !== 'lobby') { emit({ t: 'closed', to: id }); return; }
            if (!p && H.order.length >= MAXP) { emit({ t: 'full', to: id }); return; }
            const np = { id, name: String(o.name || 'Player').slice(0, 18), type: RT.some(r => r[0] === o.type) ? o.type : 'planet', c: clamp(o.c | 0, 0, RC.length - 1), team: clamp(o.team | 0, 0, H.teams - 1), score: 0, streak: 0, ans: -1, at: 0, seen: Date.now(), bot: !!o.bot, ok: false, pts: 0 };
            if (!p) H.order.push(id); H.players[id] = np; emit({ t: 'welcome', to: id, mode: H.mode, teams: H.teams, n: H.qs.length }); hostLobbyEmit(); if (GR.ui === 'hlobby') render(); return;
        }
        if (!p) return; p.seen = Date.now();
        if (o.t === 'leave') { if (H.stage === 'lobby') { delete H.players[id]; H.order = H.order.filter(x => x !== id); hostLobbyEmit(); if (GR.ui === 'hlobby') render(); } return; }
        if (o.t === 'ping') { hostSync(id); return; }
        if (o.t === 'ans' && o.i === H.i) {
            if (H.stage === 'q' && p.ans < 0) { const k = o.k | 0; if (k < 0 || k >= H.cur.o.length) return; p.ans = k; p.at = clamp((Date.now() - H.t0) / 1000, 0, QTIME); const pu = o.pu; p.usedPu = p.usedPu || {}; if ((pu === 'x2' || pu === 'sh') && !p.usedPu[pu]) { p.usedPu[pu] = 1; p.pu = pu; } if (GR.solo && id === 'me') botHurry(); }
            emit({ t: 'ack', to: id, i: H.i }); if (H.stage === 'q') { hostCheck(); if (GR.ui === 'hq') hostAnsCount(); }
        }
    }
    const qMsg = () => ({ t: 'q', i: H.i, n: H.qs.length, q: H.cur.q, o: H.cur.o, x: H.cur.x, h: H.cur.h, d: Math.max(0, (H.tEnd - Date.now()) / 1000) });
    function hostSync(id) {
        if (!H || !H.players[id]) return;
        if (H.stage === 'lobby' || H.stage === 'starting') { emit({ t: 'welcome', to: id, mode: H.mode, teams: H.teams, n: H.qs.length }); hostLobbyEmit(); }
        else if (H.stage === 'q') emit(Object.assign(qMsg(), { to: id }));
        else if (H.stage === 'rev' && H.lastRev) emit(Object.assign({}, H.lastRev, { to: id }));
        else if (H.stage === 'end' && H.lastEnd) emit(Object.assign({}, H.lastEnd, { to: id }));
    }
    /* host re-sends the current state every 3 s so nobody gets stuck after a lost message */
    function hostBeat() {
        if (GR.role !== 'host' || GR.solo || !H) return; const now = Date.now(); if (now - (H.bcAt || 0) < 3000) return; H.bcAt = now;
        if (H.stage === 'lobby') hostLobbyEmit(); else if (H.stage === 'q') emit(qMsg()); else if (H.stage === 'rev' && H.lastRev) emit(H.lastRev); else if (H.stage === 'end' && H.lastEnd && now - (H.endAt || 0) < 45000) emit(H.lastEnd);
    }
    function hostLobbyEmit() { emit({ t: 'lobby', pl: hostList().map(p => [p.id, p.name, p.type, p.c, p.team]), mode: H.mode, teams: H.teams }); }
    function hostStart() {
        if (!H || !hostList().length) return showToast('Wait for at least one player'); if (H.qs.length < 3) return showToast('Add at least 3 questions');
        if (!GR.solo) { try { netClearRetained(); } catch (e) { } }
        H.stage = 'starting'; emit({ t: 'start', n: H.qs.length }); GR.ui = GR.solo ? 'pcount' : 'hcount'; GR.cd = 3; render(); beep(520, .12, 'triangle');
        let k = 3; H.cdt = setInterval(() => { k--; GR.cd = k; if (k <= 0) { clearInterval(H.cdt); hostNextQ(); } else { beep(520, .1, 'triangle'); const e = $('gr-cd'); if (e) e.textContent = k; } }, 1000);
    }
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
    function hostNextQ() {
        clearTimeout(H.nxt); H.i++; if (H.i >= H.qs.length) return hostEnd();
        const q = H.qs[H.i], opts = shuffle(q.o.map((t, k) => ({ t, ok: k === 0 })));
        H.cur = { q: q.q, o: opts.map(x => x.t), c: opts.findIndex(x => x.ok), e: q.e || '' }; hostList().forEach(p => { p.ans = -1; p.at = 0; p.pu = ''; });
        /* every 5th question is a Supernova (double points); h = the wrong answers a 50/50 removes */
        H.cur.x = H.i % 5 === 4 ? 2 : 1; H.cur.h = shuffle(H.cur.o.map((t, k) => k).filter(k => k !== H.cur.c)).slice(0, Math.max(0, H.cur.o.length - 2));
        H.stage = 'q'; H.t0 = Date.now(); H.tEnd = H.t0 + QTIME * 1000; H.bcAt = Date.now(); emit(qMsg());
        GR.ui = GR.solo ? 'pq' : 'hq'; GR.q = { i: H.i, n: H.qs.length, q: H.cur.q, o: H.cur.o, x: H.cur.x, h: H.cur.h }; GR.tEnd = H.tEnd; GR.nq = H.qs.length; GR.ans = -1; GR.locked = false; GR.rev = null; GR.arm = ''; GR.hide = []; render();
        if (H.tts) { const q = H.cur.q, sys = () => { if (!('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(q); u.lang = 'en-US'; u.rate = .92; speechSynthesis.speak(u); } catch (e) { } }; if (window.LRHV) window.LRHV.speak(q).then(ok => { if (!ok) sys(); }, sys); else sys(); }
        clearInterval(H.timer); H.timer = setInterval(hostCheck, 250); if (GR.solo) botPlan();
    }
    function botAnswer(p, i) { if (!H || H.stage !== 'q' || H.i !== i || p.ans >= 0) return; const n = H.cur.o.length, ok = Math.random() < p.skill; const k = ok ? H.cur.c : (H.cur.c + 1 + (Math.random() * (n - 1) | 0)) % n; hostRecv({ t: 'ans', from: p.id, i: H.i, k }); }
    function botPlan() { const i = H.i; hostList().filter(p => p.bot).forEach(p => setTimeout(() => botAnswer(p, i), 3000 + Math.random() * 15000)); }
    /* once you have answered in solo mode the bots hurry up, so you never wait long */
    function botHurry() { const i = H.i; hostList().filter(p => p.bot && p.ans < 0).forEach(p => setTimeout(() => botAnswer(p, i), 400 + Math.random() * 1600)); }
    function hostActive() { const now = Date.now(); return hostList().filter(p => p.bot || p.id === 'me' || now - p.seen < 25000); }
    function hostCheck() {
        if (!H || H.stage !== 'q') return; const act = hostActive(), all = act.length && act.every(p => p.ans >= 0);
        if (all || Date.now() >= H.tEnd) hostReveal();
    }
    function hostAnsCount() { const e = $('gr-acount'); if (e) { const act = hostActive(), t = hostList().filter(p => p.ans >= 0).length + ' / ' + act.length + ' answered'; if (e._t !== t) { e._t = t; e.textContent = t; } } }
    function teamScores() { const T = TEAMS.slice(0, H.teams).map((t, i) => ({ i, name: t[0], c: t[1], n: 0, sum: 0 })); hostList().forEach(p => { const t = T[p.team]; if (t) { t.n++; t.sum += p.score; } }); T.forEach(t => t.score = t.n ? Math.round(t.sum / t.n) : 0); return T; }
    function rowOf(p) { return [p.id, p.name, p.type, p.c, p.team, p.score]; }
    function hostReveal() {
        if (!H || H.stage !== 'q') return; clearInterval(H.timer); H.stage = 'rev'; const cur = H.cur, cnt = [0, 0, 0, 0], res = {};
        hostList().forEach(p => { if (p.ans >= 0) cnt[p.ans]++; const ok = p.ans === cur.c, X = cur.x || 1, saved = !ok && p.ans >= 0 && p.pu === 'sh'; p.pts = ok ? (Math.round(600 + 400 * (1 - p.at / QTIME)) + Math.min(150, p.streak * 50)) * X * (p.pu === 'x2' ? 2 : 1) : saved ? 250 * X : 0; p.ok = ok; p.score += p.pts; p.streak = ok ? p.streak + 1 : saved ? p.streak : 0; res[p.id] = [ok ? 1 : 0, p.pts, p.streak, p.ans, p.pu || '']; });
        const lb = hostList().slice().sort((a, b) => b.score - a.score).map(rowOf);
        const msg = { t: 'rev', i: H.i, n: H.qs.length, q: cur.q, o: cur.o, e: cur.e || '', c: cur.c, x: cur.x || 1, cnt, res, lb, mode: H.mode, teams: H.mode === 'team' ? teamScores().map(t => [t.i, t.score, t.n]) : null }; emit(msg);
        H.lastRev = msg; H.bcAt = Date.now(); GR.rev = msg; GR.lb = lb; GR.cnt = cnt; GR.ui = GR.solo ? 'prev' : 'hrev'; render(); if (GR.solo) soloFeedback(msg); else beep(440, .1, 'sine');
        H.nxt = setTimeout(hostNextQ, 5200);
    }
    function hostEnd() {
        clearInterval(H.timer); H.stage = 'end'; const rows = [], ps = hostList(); let places = {}, teams = null;
        if (H.mode === 'team') { const T = teamScores().filter(t => t.n).sort((a, b) => b.score - a.score); T.forEach((t, k) => { t.place = k + 1; t.pts = PTS[k] || 0; }); teams = T.map(t => [t.i, t.score, t.place, t.n, t.pts]); ps.forEach(p => { const t = T.find(x => x.i === p.team); places[p.id] = [t ? t.place : T.length, t ? t.pts : 0]; }); }
        else { ps.slice().sort((a, b) => b.score - a.score).forEach((p, k) => { places[p.id] = [k + 1, PTS[k] || 0]; }); }
        ps.slice().sort((a, b) => places[a.id][0] - places[b.id][0] || b.score - a.score).forEach(p => rows.push([p.id, p.name, p.type, p.c, p.team, p.score, places[p.id][0], places[p.id][1]]));
        const msg = { t: 'end', mode: H.mode, rows, teams, n: ps.length }; H.lastEnd = msg; H.endAt = H.bcAt = Date.now(); emit(msg); GR.end = msg; GR.ui = GR.solo ? 'pend' : 'hend'; render(); if (GR.solo) awardMe(); else try { triggerConfetti && triggerConfetti(); } catch (e) { }
        if (!GR.solo) setTimeout(() => { try { if (GR.role === 'host') netClose(); } catch (e) { } }, 60000);
    }
    /* ---------- CLIENT ---------- */
    function clientRecv(o) {
        if (o.to && o.to !== myId()) return;
        if (HOSTMSG[o.t] && !GR.solo) { GR.lastHost = Date.now(); if (GR.lost) { GR.lost = false; netBanner(); } }
        switch (o.t) {
            case 'room': if (GR.ui === 'join' && !GR.info) { GR.info = { mode: o.mode, teams: o.teams, host: o.host, n: o.n }; GR.connecting = false; GR.msg = ''; clearTimeout(GR.ct); render(); } break;
            case 'welcome': GR.joined = true; clearTimeout(GR.jt); GR.mode = o.mode; GR.teams = o.teams; GR.nq = o.n; if (GR.ui === 'join' || GR.ui === 'plobby') { GR.ui = 'plobby'; GR.msg = ''; render(); } break;
            case 'lobby': { const sig = JSON.stringify(o.pl); GR.mode = o.mode; GR.teams = o.teams; if (sig !== GR._lsig) { GR._lsig = sig; GR.players = o.pl; if (GR.ui === 'plobby') render(); sceneList(); } break; }
            case 'closed': if (GR.joined) break; clearTimeout(GR.jt); showToast('This game has already started'); GR.ui = 'join'; GR.info = null; GR.connecting = false; GR.msg = 'This game has already started — ask the host for a new code.'; render(); break;
            case 'full': clearTimeout(GR.jt); showToast('This room is full'); GR.msg = 'This room is full (30 players).'; render(); break;
            case 'start': if (GR.solo || !GR.joined) break; GR.nq = o.n; if (GR.ui === 'plobby') { GR.ui = 'pcount'; GR.cd = 3; render(); let k = 3; const iv = setInterval(() => { k--; GR.cd = k; const e = $('gr-cd'); if (e) e.textContent = Math.max(k, 1); beep(520, .1, 'triangle'); if (k <= 0) clearInterval(iv); }, 1000); } break;
            case 'q':
                if (GR.solo || !GR.joined || GR.ui === 'pend') break;
                if (GR.q && GR.q.i === o.i) { if (GR.ui === 'pq') GR.tEnd = Date.now() + o.d * 1000; break; }
                GR.q = { i: o.i, n: o.n, q: o.q, o: o.o, x: o.x || 1, h: o.h || [] }; GR.arm = ''; GR.hide = []; GR.nq = o.n; GR.tEnd = Date.now() + o.d * 1000; GR.ans = -1; GR.locked = o.d <= 0; GR.rev = null; GR.acked = -1; clearInterval(GR.ansT); GR._bt = 0; GR.ui = 'pq'; render(); break;
            case 'ack': if (GR.q && o.i === GR.q.i) { GR.acked = o.i; clearInterval(GR.ansT); if (!GR.locked) { GR.locked = true; render(); } } break;
            case 'rev':
                if (GR.solo || !GR.joined || GR.ui === 'pend') break;
                if (GR.rev && GR.rev.i === o.i && GR.ui === 'prev') break;
                if (!GR.q || GR.q.i !== o.i) { GR.q = { i: o.i, n: o.n || GR.nq, q: o.q || '', o: o.o || ['', '', '', ''] }; GR.ans = -1; }
                clearInterval(GR.ansT); GR.rev = o; GR.lb = o.lb; GR.ui = 'prev'; render(); soloFeedback(o); break;
            case 'end': if (GR.solo || !GR.joined || GR.ui === 'pend') break; clearInterval(GR.ansT); GR.end = o; GR.ui = 'pend'; render(); awardMe(); break;
            case 'bye': if (GR.solo || !GR.joined || GR.ui === 'pend') break; showToast('The host ended the game'); reset(); GR.role = 'player'; GR.ui = 'join'; GR.info = null; GR.msg = 'The host ended the game.'; render(); break;
        }
    }
    function netBanner() { const b = $('gr-net'); if (b) b.style.display = GR.lost ? '' : 'none'; }
    function netWatch() {
        if (!GR.open || GR.solo) return; const now = Date.now();
        if (GR.role === 'player' && GR.joined) {
            if (NET.ok && now - (GR.hbAt || 0) > 8000) { GR.hbAt = now; toHost({ t: 'hb' }); }
            const lost = GR.ui !== 'pend' && !!GR.lastHost && now - GR.lastHost > 15000; if (lost !== GR.lost) { GR.lost = lost; netBanner(); }
        } else if (GR.role === 'host' && H) { hostBeat(); const lost = !NET.ok; if (lost !== GR.lost) { GR.lost = lost; netBanner(); } }
    }
    function pick(k) {
        if (GR.ui !== 'pq' || GR.ans >= 0 || Date.now() > GR.tEnd) return; GR.ans = k; GR.locked = true; beep(660, .06, 'triangle');
        const i = GR.q.i, pu = GR.pu && GR.pu[GR.arm] ? GR.arm : '', send = () => toHost({ t: 'ans', i, k, pu }); if (pu) GR.pu[pu] = 0; send();
        if (!GR.solo) { let n = 0; clearInterval(GR.ansT); GR.ansT = setInterval(() => { if (GR.acked === i || !GR.q || GR.q.i !== i || GR.ui !== 'pq' || ++n > 4) { clearInterval(GR.ansT); return; } send(); }, 1500); }
        render();
    }
    function soloFeedback(o) { const r = o.res && o.res[myId()]; if (r) { beep(r[0] ? 784 : 220, .16, r[0] ? 'triangle' : 'sawtooth'); if (r[0]) SC.boost(1); } }
    function myRow() { const id = myId(); return (GR.end && GR.end.rows.find(r => r[0] === id)) || null; }
    function awardMe() {
        if (savedAward) return; savedAward = true; const r = myRow(); if (!r) return; const u = state.user; u.gr = u.gr || { played: 0, pts: 0, best: 99 }; u.gr.played++; u.gr.pts += r[7]; u.gr.best = Math.min(u.gr.best, r[6]); u.gamePts = (u.gamePts || 0) + r[7];
        try { pfFeed('game', 'Galaxy Rush · place ' + r[6] + (r[7] ? ' · +' + r[7] + ' XP' : '')); } catch (e) { } try { pfSave(); } catch (e) { }
        if (r[6] <= 3) { try { triggerConfetti && triggerConfetti(); } catch (e) { } beep(880, .25, 'triangle'); }
    }
    /* ---------- space scene (2D canvas) ---------- */
    /* constants are built once so the frame loop does not allocate: lane guides, dash patterns, star/rock outlines,
       star-streak colours (one per alpha step) and name fonts (one per pixel size) */
    const LANES = [-1, -.5, 0, .5, 1], DASH = [4, 4], NODASH = [], CRATERS = [-.3, -.1, .18, .25, .2, .14, .05, -.4, .1];
    const STARX = [], STARY = [], ROCKX = [], ROCKY = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1.15; STARX.push(Math.cos(a) * r); STARY.push(Math.sin(a) * r); }
    [1, .86, 1.04, .9, 1.02, .84, .98, .92].forEach((r, i) => { const a = i / 8 * TAU; ROCKX.push(Math.cos(a) * r); ROCKY.push(Math.sin(a) * r); });
    const STAR_COL = Array.from({ length: 76 }, (_, i) => 'rgba(200,215,255,' + (i / 100).toFixed(2) + ')');
    const NAME_FONT = Array.from({ length: 15 }, (_, i) => '800 ' + i + 'px system-ui,sans-serif');
    const byY = (a, b) => a.y - b.y;
    const SC = {
        cv: null, g: null, W: 0, H: 0, DPR: 1, K: 1, list: [], pos: {}, stars: [], t: 0, boostV: 0, sunF: .2, startF: .62, sunC: .2, startC: .62, last: 0, bg: null, me: '',
        raf: 0, loop: null, top: new Set(), dl: [], pc: {}, shc: {},
        init() {
            if (this.v3) { try { this.v3.destroy(); } catch (e) { } this.v3 = null; }
            try { if (window.GR3D) this.v3 = GR3D.create($('gr-cv')); } catch (e) { this.v3 = null; }
            if (this.v3) { const ov = $('gr-ovl'); if (ov) ov.classList.add('gr3'); if (this.onr) removeEventListener('resize', this.onr); addEventListener('resize', this.onr = () => { clearTimeout(this.rt); this.rt = setTimeout(() => { if (this.v3) this.v3.resize(); }, 150); }); return; }
            this.cv = $('gr-cv'); this.g = this.cv.getContext('2d', { alpha: false }); this.pc = {}; this.dl = [];
            const R = () => { this.W = innerWidth; this.H = innerHeight; const lite = document.body.classList.contains('lite'); this.DPR = lite ? 1 : Math.min(devicePixelRatio || 1, 1.75); this.cv.width = Math.round(this.W * this.DPR); this.cv.height = Math.round(this.H * this.DPR); this.K = clamp(Math.sqrt(this.W * this.H) / 520, .8, 1.9); this.mkbg(); };
            R(); this.rs = R; if (this.onr) removeEventListener('resize', this.onr); addEventListener('resize', this.onr = () => { clearTimeout(this.rt); this.rt = setTimeout(R, 150); });
            const n = document.body.classList.contains('lite') ? 70 : 130; this.stars = Array.from({ length: n }, () => ({ a: Math.random() * TAU, r: Math.random() * .9 + .02, s: .4 + Math.random() * 1.1 }));
        },
        /* one rAF loop per overlay; it stops while the page is hidden and restarts with a fresh clock (no time jump) */
        start() { const tk = this.tok = (this.tok || 0) + 1; this.last = 0; this.loop = ts => this.frame(ts, tk); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.loop); },
        stop() { cancelAnimationFrame(this.raf); this.raf = 0; },
        vis() { if (document.hidden) { SC.stop(); SC.last = 0; } else if (GR.open && !SC.raf && SC.loop) { SC.last = 0; SC.raf = requestAnimationFrame(SC.loop); } },
        mkbg() { const c = document.createElement('canvas'); c.width = Math.max(2, this.W); c.height = Math.max(2, this.H); const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, this.H); gr.addColorStop(0, '#02030b'); gr.addColorStop(.55, '#050a1f'); gr.addColorStop(1, '#0a1030'); g.fillStyle = gr; g.fillRect(0, 0, this.W, this.H); [[.15, .75, .5, 'rgba(60,90,255,.18)'], [.85, .35, .45, 'rgba(160,70,230,.16)'], [.5, .1, .5, 'rgba(255,150,60,.10)']].forEach(n => { const r = Math.max(this.W, this.H) * n[2], q = g.createRadialGradient(this.W * n[0], this.H * n[1], 0, this.W * n[0], this.H * n[1], r); q.addColorStop(0, n[3]); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, this.W, this.H); }); this.bg = c; this.mksun(); },
        /* the Sun's glow and disc are pre-rendered once per resize and only scaled per frame */
        mksun() {
            const R0 = 24 * this.K, D = this.DPR, mk = (r, paint) => { const c = document.createElement('canvas'), n = Math.max(2, Math.ceil(r * 2 * D)); c.width = c.height = n; const g = c.getContext('2d'); g.scale(n / (r * 2), n / (r * 2)); paint(g, r); return c; };
            this.sunGlow = mk(R0 * 6, (g, r) => { const q = g.createRadialGradient(r, r, R0 * .5, r, r, r); q.addColorStop(0, 'rgba(255,225,140,.85)'); q.addColorStop(.2, 'rgba(255,170,60,.45)'); q.addColorStop(.5, 'rgba(255,110,30,.16)'); q.addColorStop(1, 'rgba(255,90,25,0)'); g.fillStyle = q; g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill(); });
            this.sunCore = mk(R0, (g, r) => { const q = g.createRadialGradient(r - R0 * .2, r - R0 * .2, 0, r, r, R0); q.addColorStop(0, '#fffbe6'); q.addColorStop(.4, '#ffe27a'); q.addColorStop(.85, '#ffb300'); q.addColorStop(1, '#ff7a00'); g.fillStyle = q; g.beginPath(); g.arc(r, r, R0, 0, TAU); g.fill(); });
        },
        region(sun, start) { this.sunF = sun; this.startF = start; if (this.v3) this.v3.region(sun, start); },
        set(list) {
            if (this.v3) this.v3.set(list, GR.nq, this.me); this.list = list; const nq = Math.max(1, GR.nq || 10);
            list.forEach(p => { const nm = String(p.name == null ? '' : p.name); p.sn = nm.length > 10 ? nm.slice(0, 9) + '…' : nm; const o = this.pos[p.id] || (this.pos[p.id] = { cur: 0, tx: 0, born: this.t }); o.tx = clamp(p.score / (nq * 1050), 0, 1); });
            Object.keys(this.pos).forEach(k => { if (!list.some(p => p.id === k)) delete this.pos[k]; });
            this.top = new Set(list.slice().sort((a, b) => b.score - a.score).slice(0, 3).map(p => p.id));
        },
        boost(v) { this.boostV = Math.min(2.2, this.boostV + v); if (this.v3) this.v3.boost(v); },
        shade(hex, k) { const key = hex + k, hit = this.shc[key]; if (hit) return hit; const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k >= 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; } return this.shc[key] = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; },
        /* gradients per racer type + colour, built once in unit space (sprites are drawn with scale(s)) */
        paint(type, col) {
            const key = type + col, hit = this.pc[key]; if (hit) return hit;
            const g = this.g, sh = k => this.shade(col, k), al = (c, a) => c.replace('rgb', 'rgba').replace(')', ',' + a + ')'), P = {};
            if (type === 'planet') { P.ring = sh(.35); const gr = g.createRadialGradient(-.35, -.4, .1, 0, 0, 1); gr.addColorStop(0, sh(.6)); gr.addColorStop(.5, col); gr.addColorStop(1, sh(-.65)); P.body = gr; }
            else if (type === 'star') { const gl = g.createRadialGradient(0, 0, 0, 0, 0, 2.4); gl.addColorStop(0, al(sh(.4), .55)); gl.addColorStop(1, 'rgba(0,0,0,0)'); P.glow = gl; const gr = g.createRadialGradient(0, -.2, 0, 0, 0, 1.15); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, sh(.45)); gr.addColorStop(1, col); P.body = gr; P.edge = sh(-.3); }
            else if (type === 'ship') { const fg = g.createLinearGradient(0, 0, 0, 1.8); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(.3, 'rgba(255,190,70,.85)'); fg.addColorStop(1, 'rgba(255,80,20,0)'); P.flame = fg; P.wing = sh(-.1); const b = g.createLinearGradient(-.6, 0, .6, 0); b.addColorStop(0, '#cdd6e6'); b.addColorStop(.5, '#fff'); b.addColorStop(1, '#8e9ab2'); P.body = b; }
            else { const tg = g.createLinearGradient(0, 0, 0, 1); tg.addColorStop(0, 'rgba(255,230,160,.95)'); tg.addColorStop(.35, 'rgba(255,120,40,.6)'); tg.addColorStop(1, 'rgba(255,60,20,0)'); P.tail = tg; const hg = g.createRadialGradient(0, 0, .5, 0, 0, 1.8); hg.addColorStop(0, al(sh(.2), .4)); hg.addColorStop(1, 'rgba(0,0,0,0)'); P.halo = hg; const gr = g.createRadialGradient(-.3, -.3, 0, 0, 0, 1); gr.addColorStop(0, '#d6c7b2'); gr.addColorStop(.6, '#8b7355'); gr.addColorStop(1, '#3b2f22'); P.rock = gr; }
            return this.pc[key] = P;
        },
        sprite(type, col, x, y, s, t, fl) {
            const g = this.g, P = this.paint(type, col);
            g.save(); g.translate(x, y); g.scale(s, s);
            if (type === 'planet') {
                g.strokeStyle = P.ring; g.globalAlpha = .85; g.lineWidth = .2; g.beginPath(); g.ellipse(0, 0, 1.75, .5, -.4, 0, TAU); g.stroke(); g.globalAlpha = 1;
                g.fillStyle = P.body; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
                g.save(); g.beginPath(); g.rect(-2, 0, 4, 2); g.clip(); g.beginPath(); g.ellipse(0, 0, 1.75, .5, -.4, 0, TAU); g.stroke(); g.restore();
            } else if (type === 'star') {
                g.globalCompositeOperation = 'lighter'; g.fillStyle = P.glow; g.beginPath(); g.arc(0, 0, 2.4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
                g.rotate(Math.sin(t * 1.5) * .15); g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(STARX[i], STARY[i]); g.closePath();
                g.fillStyle = P.body; g.fill(); g.strokeStyle = P.edge; g.lineWidth = Math.max(1 / s, .08); g.stroke();
            } else if (type === 'ship') {
                const f = (1.1 + .5 * Math.sin(t * 22 + x)) * (1 + fl * .8);
                g.save(); g.translate(0, 1); g.scale(1, f); g.fillStyle = P.flame; g.beginPath(); g.moveTo(-.38, -.1 / f); g.lineTo(0, 1.9); g.lineTo(.38, -.1 / f); g.fill(); g.restore();
                g.fillStyle = P.wing; g.beginPath(); g.moveTo(-.55, .35); g.lineTo(-1, 1.05); g.lineTo(-.45, .9); g.closePath(); g.fill(); g.beginPath(); g.moveTo(.55, .35); g.lineTo(1, 1.05); g.lineTo(.45, .9); g.closePath(); g.fill();
                g.fillStyle = P.body; g.beginPath(); g.moveTo(0, -1.3); g.quadraticCurveTo(.75, -.3, .55, .95); g.lineTo(-.55, .95); g.quadraticCurveTo(-.75, -.3, 0, -1.3); g.fill();
                g.fillStyle = col; g.beginPath(); g.moveTo(0, -1.3); g.quadraticCurveTo(.35, -.95, .45, -.6); g.lineTo(-.45, -.6); g.quadraticCurveTo(-.35, -.95, 0, -1.3); g.fill();
                g.fillStyle = '#0b1b33'; g.beginPath(); g.arc(0, -.1, .26, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,220,255,.9)'; g.beginPath(); g.arc(-.05, -.15, .13, 0, TAU); g.fill();
            } else { /* meteor */
                const L = 2.6 + fl; g.save(); g.scale(1, L); g.fillStyle = P.tail; g.beginPath(); g.moveTo(-.85, .2 / L); g.quadraticCurveTo(0, 1.15, .85, .2 / L); g.closePath(); g.fill(); g.restore();
                g.globalCompositeOperation = 'lighter'; g.fillStyle = P.halo; g.beginPath(); g.arc(0, 0, 1.8, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
                g.rotate(t * .8); g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(ROCKX[i], ROCKY[i]); g.closePath(); g.fillStyle = P.rock; g.fill(); g.strokeStyle = col; g.lineWidth = Math.max(1 / s, .1); g.stroke();
                g.fillStyle = 'rgba(40,30,20,.55)'; for (let i = 0; i < 9; i += 3) { g.beginPath(); g.arc(CRATERS[i], CRATERS[i + 1], CRATERS[i + 2], 0, TAU); g.fill(); }
            }
            g.restore();
        },
        frame(ts, tk) {
            this.raf = 0;
            if (!GR.open || tk !== this.tok) { if (this.v3 && tk === this.tok) { this.v3.destroy(); this.v3 = null; } return; }
            if (document.hidden) { this.last = 0; return; } /* vis() restarts the loop when the page is shown again */
            this.raf = requestAnimationFrame(this.loop);
            if (this.v3) { const dt = this.last ? Math.min((ts - this.last) / 1000, .08) : .03; this.last = ts; this.v3.frame(dt, GR.ui, !!(GR.q && GR.q.x === 2 && /^(hq|pq|hrev|prev)$/.test(GR.ui))); return; } const lite = document.body.classList.contains('lite'), iv = lite ? 42 : 28; if (ts - this.last < iv) return; const dt = this.last ? Math.min((ts - this.last) / 1000, .08) : .03; this.last = ts; this.t += dt; this.draw(dt);
        },
        draw(dt) {
            const g = this.g, W = this.W, H = this.H, K = this.K, t = this.t; g.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
            this.sunC += (this.sunF - this.sunC) * .08; this.startC += (this.startF - this.startC) * .08; this.boostV *= .96;
            const cx = W / 2, sy = H * this.sunC, by = H * this.startC; g.drawImage(this.bg, 0, 0, W, H);
            /* warp stars flying outward from the Sun */
            const sp = .22 + this.boostV * .9, maxR = Math.hypot(W, H), st = this.stars, lwK = Math.min(K, 1.3);
            g.lineCap = 'round'; for (let i = 0; i < st.length; i++) { const s = st[i]; s.r += s.r * sp * dt * 1.4 + dt * .02 * s.s; if (s.r > 1) { s.r = .015 + Math.random() * .05; s.a = Math.random() * TAU; } const r0 = s.r * maxR * .7, r1 = r0 + (4 + sp * 60) * s.r * K; const cs = Math.cos(s.a), sn = Math.sin(s.a), al = Math.min(1, s.r * 2.2); g.strokeStyle = STAR_COL[Math.round(al * 75)]; g.lineWidth = (.5 + s.r * 1.5 * s.s) * lwK; g.beginPath(); g.moveTo(cx + cs * r0, sy + sn * r0 * .8); g.lineTo(cx + cs * r1, sy + sn * r1 * .8); g.stroke(); }
            /* Sun (pre-rendered glow + disc, scaled for the pulse) */
            const Rs = 24 * K * (1 + .015 * Math.sin(t * 2)), R6 = Rs * 6; g.globalCompositeOperation = 'lighter'; g.drawImage(this.sunGlow, cx - R6, sy - R6, R6 * 2, R6 * 2);
            g.fillStyle = 'rgba(255,205,110,.22)'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .05, L = Rs * (2.2 + Math.sin(t + i * 1.7)), w = Rs * .08; g.save(); g.translate(cx, sy); g.rotate(a); g.beginPath(); g.moveTo(Rs * .9, -w); g.lineTo(L + Rs, 0); g.lineTo(Rs * .9, w); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over';
            g.drawImage(this.sunCore, cx - Rs, sy - Rs, Rs * 2, Rs * 2);
            /* lanes guide */
            const list = this.list, N = list.length; if (!N) return; g.strokeStyle = 'rgba(140,170,255,.07)'; g.lineWidth = 1; g.beginPath(); const sp0 = W * .48, sp1 = W * .07; for (let k = 0; k < 5; k++) { const l = LANES[k]; g.moveTo(cx + l * sp0, by + 30 * K); g.lineTo(cx + l * sp1, sy + Rs * 1.2); } g.stroke();
            /* racers (draw records are reused between frames) */
            const base = clamp(Math.min(W * .5 / (N + 1.5), (by - sy) * .22), 9 * K, 24 * K), dl = this.dl; let n = 0;
            for (let i = 0; i < N; i++) { const p = list[i], o = this.pos[p.id]; if (!o) continue; o.cur += (o.tx - o.cur) * Math.min(1, dt * 2.2); const e = o.cur, tt = .02 + .9 * (1 - Math.pow(1 - e, 1.15)); const lane = N === 1 ? 0 : ((i + .5) / N * 2 - 1); const half = sp0 + (sp1 - sp0) * tt; const age = Math.min(1, (t - o.born) * 2.5); const d = dl[n] || (dl[n] = { p: null, x: 0, y: 0, s: 0, tt: 0, fl: 0 }); n++; d.p = p; d.x = cx + lane * half * .92 + Math.sin(t * 1.3 + i * 1.9) * 3 * K; d.y = by + (sy + Rs * 1.5 - by) * tt + Math.cos(t * 1.7 + i) * 3 * K; d.s = base * (1 - .62 * tt) * (.3 + .7 * age) * (N > 14 ? .9 : 1); d.tt = tt; d.fl = clamp((o.tx - o.cur) * 14, 0, 1.4); }
            if (dl.length !== n) dl.length = n; dl.sort(byY); if (GR.ui === 'end' || GR.ui === 'pend') return; const showAll = N <= 12, top = this.top;
            for (let k = 0; k < n; k++) {
                const d = dl[k], me = d.p.id === this.me, col = RC[d.p.c % RC.length]; if (me) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.setLineDash(DASH); g.beginPath(); g.arc(d.x, d.y, d.s * 2.1, 0, TAU); g.stroke(); g.setLineDash(NODASH); }
                this.sprite(d.p.type, col, d.x, d.y, d.s, t + d.x * .01, d.fl);
                if (showAll || me || top.has(d.p.id)) { g.font = NAME_FONT[Math.round(clamp(d.s * .95, 9, 14))]; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(3,6,20,.85)'; g.fillStyle = me ? '#fde68a' : '#e0e7ff'; const ty = d.y + d.s * (d.p.type === 'ship' ? 3.3 : d.p.type === 'meteor' ? 1.9 : 2.2) + 8; g.strokeText(d.p.sn, d.x, ty); g.fillText(d.p.sn, d.x, ty); }
            }
        }
    };
    function sceneList() {
        let L = []; if (H && GR.role === 'host') L = hostList().map(p => ({ id: p.id, name: p.name, type: p.type, c: p.c, score: p.score })); else if (GR.lb && GR.lb.length) L = GR.lb.map(r => ({ id: r[0], name: r[1], type: r[2], c: r[3], score: r[5] })); else L = GR.players.map(r => ({ id: r[0], name: r[1], type: r[2], c: r[3], score: 0 })); SC.me = myId(); SC.set(L);
    }
    /* ---------- UI ---------- */
    const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th');
    const ico = t => (RT.find(r => r[0] === t) || RT[0])[1];
    const medal = n => n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : '';
    function parseMy(txt) { const out = []; String(txt || '').split('\n').forEach(l => { const p = l.split('|').map(x => x.trim()).filter(Boolean); if (p.length >= 3 && p.length <= 5) out.push({ q: p[0], o: p.slice(1) }); }); return out; }
    function qsReady() { const c = GR.cfg; return c.src === 'sets' ? setQs(c.setId) : c.src === 'my' ? parseMy(c.my) : (c.aiQs || []); }
    function chipsRow(arr, cur, fn) { return arr.map(a => `<button class="grx-chip-b ${String(a[0]) === String(cur) ? 'on' : ''}" onclick="${fn}('${a[0]}')">${a[1]}</button>`).join(''); }
    function lbHtml(rows, limit, mine) {
        const out = []; rows.slice(0, limit).forEach((r, i) => out.push(lbRow(r, i + 1, r[0] === mine))); const mi = rows.findIndex(r => r[0] === mine); if (mi >= limit) { out.push('<div class="grx-dots">⋯</div>'); out.push(lbRow(rows[mi], mi + 1, true)); } return `<div class="grx-lbl">${out.join('')}</div>`;
    }
    const lbRow = (r, k, me) => `<div class="grx-lr ${me ? 'me' : ''}"><b class="k">${k}</b><span class="i">${ico(r[2])}</span><span class="n">${E(r[1])}${GR.mode === 'team' || (H && H.mode === 'team') ? ` <em style="color:${TEAMS[r[4] % 10][1]}">●</em>` : ''}</span><span class="s">${r[5].toLocaleString('en-US')}</span></div>`;
    function teamsHtml(t) { if (!t) return ''; const s = t.filter(x => x[2] == null || x[2] > 0).sort((a, b) => b[1] - a[1]); if (!s.length) return ''; const mx = Math.max(1, s[0][1]); return `<div class="grx-teams">${s.map((x, k) => `<div class="grx-tm"><span style="color:${TEAMS[x[0]][1]}">${TEAMS[x[0]][0]}</span><i><u style="width:${Math.max(4, x[1] / mx * 100)}%;background:${TEAMS[x[0]][1]}"></u></i><b>${x[1]}</b></div>`).join('')}</div>`; }
    /* class + enabled state of one answer button (shared by the full render and the in-place patch) */
    function optState(k, interactive) {
        const rev = GR.ui === 'prev' || GR.ui === 'hrev', hid = !!(GR.hide && GR.hide.includes(k)); let cls = '';
        if (rev) cls = k === GR.rev.c ? 'ok' : (GR.ans === k ? 'bad' : 'dim'); else if (GR.ans === k) cls = 'sel'; else if (interactive && hid) cls = 'gone'; else if (GR.locked && interactive) cls = 'dim';
        return { cls, on: interactive && !rev && GR.ans < 0 && !GR.locked && !hid, rev };
    }
    function optsHtml(interactive) {
        const q = GR.q; return `<div class="grx-opts">${q.o.map((t, k) => { const st = optState(k, interactive), rev = st.rev, cnt = rev && GR.rev && GR.rev.cnt ? GR.rev.cnt[k] : null;
            return `<button class="grx-opt ${st.cls}" style="--a:${OPT[k][1]};--b:${OPT[k][2]}" ${interactive && !rev ? `onclick="GRX.pick(${k})"` : ''}${st.on ? '' : ' disabled'}><span class="l">${OPT[k][0]}</span><span class="t">${E(t)}</span>${rev && cnt != null ? `<span class="c">${cnt}</span>` : ''}${rev && k === GR.rev.c ? '<span class="chk">✓</span>' : ''}</button>`; }).join('')}</div>`;
    }
    const qDyn = host => host ? '' : !GR.locked ? puBar() : `<div class="grx-lock">${GR.ans >= 0 ? '🔒 Answer locked — waiting for the others…' : '⏱ Time is up!'}</div>`;
    const wrapUI = (cls, inner) => `<div class="grx-scr ${cls}">${inner}</div>`;
    function puBar() { if (!GR.pu) return ''; return `<div class="grx-pu">${PU.map(p => { const has = GR.pu[p[0]], on = GR.arm === p[0], off = !has || GR.ans >= 0 || GR.locked; return `<button class="grx-pub ${on ? 'on' : ''} ${has ? '' : 'used'}" ${off ? 'disabled' : `onclick="GRX.pu('${p[0]}')"`} title="${p[3]}"><i>${p[1]}</i><b>${p[2]}</b>${on ? '<em>ON</em>' : ''}</button>`; }).join('')}</div>`; }
    function screen() {
        const u = GR.ui, c = GR.cfg;
        if (u === 'home') return wrapUI('center', `<div class="grx-logo">🚀</div><h1 class="grx-title">Galaxy Rush</h1><p class="grx-sub">The live space quiz. Answer fast and fly toward the Sun — alone, with your class, or in teams.</p>
            <div class="grx-btns"><button class="grx-big host" onclick="GRX.setup(false)"><i>🛰️</i><span><b>Host a game</b><small>Create a room · show it on the big screen</small></span></button>
            <button class="grx-big join" onclick="GRX.joinOpen()"><i>🎟️</i><span><b>Join a game</b><small>Enter the code from your teacher or friend</small></span></button>
            <button class="grx-big solo" onclick="GRX.setup(true)"><i>🧑‍🚀</i><span><b>Solo practice</b><small>Race against bots on this device</small></span></button></div>
            <div class="grx-rules"><span>⏱ 25 s per question</span><span>🏆 Top 3 earn 20 · 14 · 7 XP</span><span>👥 Teams up to 10</span><span>⚡🛡️✂️ Power-ups</span><span>☀️ Every 5th question: double XP</span></div>`);
        if (u === 'setup') {
            const n = qsReady().length, src = c.src;
            return wrapUI('col', `<button class="grx-back" onclick="GRX.home()">← Back</button><h2 class="grx-h2">${GR.solo ? 'Solo practice' : 'Set up your game'}</h2>
            ${GR.solo ? '' : `<div class="grx-card"><div class="grx-lab">Mode</div><div class="grx-row">${chipsRow([['ind', '🧑‍🚀 Individual'], ['team', '👥 Teams']], c.mode, 'GRX.mode')}</div>${c.mode === 'team' ? `<div class="grx-lab" style="margin-top:12px">Number of teams</div><div class="grx-row">${chipsRow([2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [x, x]), c.teams, 'GRX.teams')}</div>` : ''}</div>`}
            <div class="grx-card"><div class="grx-lab">Questions <b class="grx-ok">${n ? '✓ ' + n + ' ready' : 'none yet'}</b></div>
            <div class="grx-tabs">${chipsRow([['sets', '📚 Ready sets'], ['my', '✍️ My questions'], ['ai', '✨ AI maker']], src, 'GRX.src')}</div>
            ${src === 'sets' ? `<div class="grx-sets">${Object.keys(SETS).map(k => `<button class="grx-set ${c.setId === k ? 'on' : ''}" onclick="GRX.set('${k}')"><b>${SETS[k][0]}</b><small>${SETS[k][1]} · ${SETS[k][2].length} questions</small></button>`).join('')}</div>` : ''}
            ${src === 'my' ? `<p class="grx-hint">One question per line: <code>Question | correct answer | wrong | wrong | wrong</code><br>The first answer is the correct one. 2–4 answers. Players always see them shuffled.</p><textarea id="gr-my" class="grx-ta" rows="7" placeholder="What is the capital of France? | Paris | Rome | Madrid | Berlin" oninput="GRX.my(this.value)">${E(c.my)}</textarea>` : ''}
            ${src === 'ai' ? `<input id="gr-ait" class="grx-in" maxlength="80" placeholder="Topic, e.g. Travel vocabulary, Past Simple, Food…" value="${E(c.aiTopic)}" oninput="GRX.aiTopic(this.value)" onkeydown="if(event.key==='Enter')GRX.ai()"><div class="grx-lab" style="margin-top:10px">Level</div><div class="grx-row">${chipsRow(['Kids', 'A2', 'B1', 'B2', 'C1'].map(x => [x, x]), c.aiLevel, 'GRX.aiLevel')}</div><div class="grx-lab" style="margin-top:10px">Questions</div><div class="grx-row">${chipsRow([5, 10, 15, 20].map(x => [x, x]), c.aiN, 'GRX.aiN')}</div>
            <button class="grx-btn ${c.aiBusy ? 'busy' : ''}" style="margin-top:12px" onclick="GRX.ai()" ${c.aiBusy ? 'disabled' : ''}>${c.aiBusy ? 'Creating questions…' : '✨ Generate with AI'}</button><p class="grx-hint" style="margin-top:8px">${E(c.aiMsg)}</p>${(c.aiQs || []).length ? `<div class="grx-aiprev">${c.aiQs.slice(0, 4).map((x, k) => `<div><b>${k + 1}.</b> ${E(x.q)} <em>✓ ${E(x.o[0])}</em></div>`).join('')}${c.aiQs.length > 4 ? `<small>+ ${c.aiQs.length - 4} more</small>` : ''}</div>` : ''}` : ''}
            </div>
            ${GR.solo ? '' : `<div class="grx-card"><div class="grx-lab">Options</div><label class="grx-sw"><span><b>Read questions aloud</b><small>Great for listening practice on the big screen</small></span><button type="button" class="pf-switch ${c.tts ? 'on' : ''}" role="switch" aria-checked="${!!c.tts}" onclick="GRX.tts()"><i></i></button></label></div>`}
            <button class="grx-btn big" onclick="${GR.solo ? 'GRX.soloStart()' : 'GRX.create()'}" ${n >= 3 ? '' : 'disabled'}>${GR.solo ? '🚀 Start the race' : '🛰️ Create room'}</button>`);
        }
        if (u === 'wait') return wrapUI('center', `<div class="grx-spin"></div><p class="grx-sub">${E(GR.msg || 'Connecting to the game server…')}</p><button class="grx-back" style="position:static;margin-top:18px" onclick="GRX.home()">Cancel</button>`);
        if (u === 'hlobby') {
            const pl = hostList(), link = location.origin + location.pathname + '?gr=' + GR.room, team = H.mode === 'team';
            return wrapUI('col wide', `<div class="grx-hl"><div><div class="grx-lab">Join with this code</div><div class="grx-code" onclick="GRX.copy()">${GR.room}</div><div class="grx-link">Open LunaRise → Games → Galaxy Rush → Join${/^https?:$/.test(location.protocol) ? `<br><small>or open <b>${E(link.replace(/^https?:\/\//, '').slice(0, 60))}</b></small>` : ''}</div>
              <div class="grx-row" style="margin-top:12px"><button class="grx-btn sm" onclick="GRX.copy()">📋 Copy code</button><button class="grx-btn sm" onclick="GRX.share()">📤 Share link</button></div></div>
              <div class="grx-meta"><span>${team ? '👥 ' + H.teams + ' teams' : '🧑‍🚀 Individual'}</span><span>❓ ${H.qs.length} questions</span><span>⏱ 25 s each</span></div></div>
              <div class="grx-lab" style="margin-top:14px">Players <b class="grx-ok">${pl.length}</b></div>
              ${team ? `<div class="grx-tgrid">${TEAMS.slice(0, H.teams).map((t, i) => `<div class="grx-tcol" style="--tc:${t[1]}"><b>${t[0]}</b>${pl.filter(p => p.team === i).map(p => `<span>${ico(p.type)} ${E(p.name)}</span>`).join('') || '<small>empty</small>'}</div>`).join('')}</div>` : `<div class="grx-pgrid">${pl.map(p => `<div class="grx-pc" style="--pc:${RC[p.c]}"><i>${ico(p.type)}</i><b>${E(p.name)}</b></div>`).join('') || '<p class="grx-hint">Waiting for players to join…</p>'}</div>`}
              <div class="grx-spacer"></div><button class="grx-btn big" onclick="hostStartX()" ${pl.length ? '' : 'disabled'}>▶ Start game</button>`);
        }
        if (u === 'join') {
            const inf = GR.info;
            if (!inf) return wrapUI('center', `<button class="grx-back" onclick="GRX.home()">← Back</button><div class="grx-logo">🎟️</div><h2 class="grx-h2">Join a game</h2><input id="gr-code" class="grx-in code" maxlength="6" placeholder="CODE" autocapitalize="characters" autocomplete="off" value="${E(GR.room)}" oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,'')" onkeydown="if(event.key==='Enter')GRX.connect()"><button class="grx-btn big" onclick="GRX.connect()" ${GR.connecting ? 'disabled' : ''}>${GR.connecting ? 'Looking for the game…' : 'Continue'}</button><p class="grx-hint" style="margin-top:10px">${E(GR.msg)}</p>`);
            const m = GR.me; return wrapUI('col', `<button class="grx-back" onclick="GRX.home()">← Back</button><h2 class="grx-h2">${E(inf.host || 'Host')}'s game</h2><div class="grx-card"><div class="grx-lab">Your name</div><input id="gr-name" class="grx-in" maxlength="18" value="${E(m.name)}" oninput="GRX.name(this.value)" onkeydown="if(event.key==='Enter')GRX.join()">
              <div class="grx-lab" style="margin-top:14px">Choose your racer</div><div class="grx-rtypes">${RT.map(r => `<button class="grx-rt ${m.type === r[0] ? 'on' : ''}" onclick="GRX.rt('${r[0]}')"><i>${r[1]}</i><small>${r[2]}</small></button>`).join('')}</div>
              <div class="grx-dots2">${RC.map((c, i) => `<button class="${m.c === i ? 'on' : ''}" style="background:${c}" onclick="GRX.rc(${i})" aria-label="Colour ${i + 1}"></button>`).join('')}</div>
              ${inf.mode === 'team' ? `<div class="grx-lab" style="margin-top:14px">Your team</div><div class="grx-row">${TEAMS.slice(0, inf.teams).map((t, i) => `<button class="grx-chip-b ${m.team === i ? 'on' : ''}" style="--tc:${t[1]}" onclick="GRX.tm(${i})">${t[0]}</button>`).join('')}</div>` : ''}</div>
              <button class="grx-btn big" onclick="GRX.join()">🚀 Join game</button><p class="grx-hint">${E(GR.msg)}</p>`);
        }
        if (u === 'plobby') { const m = GR.players.length; return wrapUI('center', `<div class="grx-lab">You're in!</div><h2 class="grx-h2" style="margin:4px 0">Waiting for the host…</h2><p class="grx-sub">${m} player${m === 1 ? '' : 's'} in the room${GR.mode === 'team' ? ' · team ' + E(TEAMS[GR.me.team % 10][0]) : ''}. The game starts when the host presses Start.</p><button class="grx-back" style="position:static;margin-top:16px" onclick="GRX.leave()">Leave</button>`); }
        if (u === 'hcount' || u === 'pcount') return wrapUI('center', `<div class="grx-lab">Get ready</div><div id="gr-cd" class="grx-cd">${Math.max(GR.cd, 1)}</div><p class="grx-sub">Fly toward the Sun — fast answers earn more XP!</p>`);
        if (u === 'hq' || u === 'pq') {
            const q = GR.q, host = u === 'hq', rk = GR.lb.findIndex(r => r[0] === myId());
            return wrapUI('q ' + (host ? 'host' : 'play'), `<div class="grx-top"><span class="grx-chip">Q ${q.i + 1}/${q.n}</span><div class="grx-time"><i id="gr-bar"></i></div><b id="gr-sec" class="grx-sec">${QTIME}</b>${host ? '<span class="grx-chip" id="gr-acount"></span>' : (rk >= 0 ? `<span class="grx-chip">#${rk + 1}</span>` : '')}</div>
              ${q.x === 2 ? '<div class="grx-nova">☀️ Supernova question · double XP</div>' : ''}<h2 class="grx-qtext">${E(q.q)}</h2><div class="grx-spacer"></div><div id="gr-qdyn" style="display:contents">${qDyn(host)}</div>${optsHtml(!host)}${host ? `<aside class="grx-side">${lbHtml(GR.lb.length ? GR.lb : hostList().map(rowOf), 8, '')}</aside>` : ''}`);
        }
        if (u === 'hrev' || u === 'prev') {
            const o = GR.rev, host = u === 'hrev', r = o.res[myId()], me = myId();
            const msg = host ? '' : !r ? '' : r[0] ? `<div class="grx-res ok">✅ Correct! <b>+${r[1]}</b>${r[4] === 'x2' ? ' <span>⚡ double</span>' : ''}${o.x === 2 ? ' <span>☀️ supernova</span>' : ''}${r[2] > 1 ? ` <span>🔥 ${r[2]} in a row</span>` : ''}</div>` : r[4] === 'sh' && r[1] > 0 ? `<div class="grx-res sh">🛡️ Shield saved you <b>+${r[1]}</b> <span>streak kept</span></div>` : `<div class="grx-res bad">${GR.ans < 0 ? '⏱ Too slow' : '❌ Not quite'} <span>${E((GR.q.o || [])[o.c] || '')}</span></div>`;
            return wrapUI('q rev ' + (host ? 'host' : 'play'), `<div class="grx-top"><span class="grx-chip">Q ${o.i + 1}/${GR.q.n}</span><div class="grx-time"><i style="width:100%;opacity:.35"></i></div><b class="grx-sec">✓</b></div><h2 class="grx-qtext">${E(GR.q.q)}</h2>${msg}${o.e ? `<div class="grx-why">💡 ${E(o.e)}</div>` : ''}<div class="grx-spacer"></div>${optsHtml(false)}<aside class="grx-side">${o.teams ? teamsHtml(o.teams) : ''}${lbHtml(o.lb, host ? 8 : 5, me)}</aside>`);
        }
        if (u === 'hend' || u === 'pend') return endScreen(u === 'hend');
        return '';
    }
    function endScreen(host) {
        const e = GR.end, me = myId(), team = e.mode === 'team'; const ent = team ? e.teams.map(t => ({ k: t[2], n: TEAMS[t[0]][0], s: t[1], i: '👥', pts: t[4], c: TEAMS[t[0]][1] })) : e.rows.map(r => ({ k: r[6], n: r[1], s: r[5], i: ico(r[2]), pts: r[7], c: RC[r[3] % 8] }));
        const top = [2, 1, 3].map(k => ent.find(x => x.k === k)).filter(Boolean);
        if (host) return wrapUI('col wide', `<h2 class="grx-h2" style="text-align:center">🏆 ${team ? 'Winning teams' : 'Final podium'}</h2><div class="grx-podium">${top.map(x => `<div class="grx-pd p${x.k}"><div class="av" style="--pc:${x.c}">${x.i}</div><b>${E(x.n)}</b><small>${x.s.toLocaleString('en-US')} XP</small><div class="st"><span>${medal(x.k)}</span><em>+${x.pts}</em></div></div>`).join('')}</div>
            <div class="grx-card" style="margin-top:14px"><div class="grx-lab">All players</div>${e.rows.map(r => `<div class="grx-lr"><b class="k">${r[6]}</b><span class="i">${ico(r[2])}</span><span class="n">${E(r[1])}${team ? ` <em style="color:${TEAMS[r[4] % 10][1]}">● ${TEAMS[r[4] % 10][0]}</em>` : ''}</span><span class="s">${r[5].toLocaleString('en-US')}</span></div>`).join('')}</div>
            <div class="grx-row" style="margin-top:12px"><button class="grx-btn" onclick="GRX.again()">🔁 New game</button><button class="grx-btn ghost" onclick="GRX.close()">Exit</button></div>`);
        const r = e.rows.find(x => x[0] === me); if (!r) return wrapUI('center', `<h2 class="grx-h2">Game over</h2><button class="grx-btn" onclick="GRX.close()">Exit</button>`);
        const pl = r[6], tot = team ? e.teams.length : e.n, win = pl <= 3;
        return wrapUI('center', `<div class="grx-lab">${team ? 'Team ' + E(TEAMS[r[4] % 10][0]) + ' finished' : 'You finished'}</div><div class="grx-place ${win ? 'win' : ''}">${win ? medal(pl) : ''}<b>${ord(pl)}</b></div><p class="grx-sub">out of ${tot} ${team ? 'teams' : 'players'} · you scored <b>${r[5].toLocaleString('en-US')}</b></p>
          ${win ? `<div class="grx-pts">+${r[7]} XP added to your profile</div>` : `<p class="grx-hint">Only the top 3 earn points. Keep racing — you will get there!</p>`}
          <div class="grx-row" style="margin-top:16px;justify-content:center"><button class="grx-btn" onclick="GRX.${GR.solo ? 'soloAgain' : 'joinOpen'}()">${GR.solo ? '🔁 Play again' : '🎟️ Join another'}</button><button class="grx-btn ghost" onclick="GRX.close()">Exit</button></div>`);
    }
    window.hostStartX = hostStart;
    let lastUi = '', lastHtml = '', lastQKey = '';
    const qKey = () => GR.q ? GR.q.i + '|' + GR.q.q : '';
    /* while the same question stays on screen only the answer buttons and the power-up/lock strip change:
       update those nodes in place instead of rebuilding the whole panel */
    function patchQ(root) {
        const btns = root.querySelectorAll('.grx-opt'), dyn = $('gr-qdyn'), interactive = GR.ui === 'pq'; if (!dyn || btns.length !== GR.q.o.length) return false;
        for (let k = 0; k < btns.length; k++) { const b = btns[k], st = optState(k, interactive), cn = 'grx-opt ' + st.cls; if (b.className !== cn) b.className = cn; if (b.disabled === st.on) b.disabled = !st.on; }
        const h = qDyn(GR.ui === 'hq'); if (dyn._h !== h && dyn.innerHTML !== h) dyn.innerHTML = h; dyn._h = h; return true;
    }
    function render() {
        const root = $('gr-ui'); if (!root) return; const u = GR.ui, fresh = lastUi !== u, isQ = /^(hq|pq|hrev|prev)$/.test(u); lastUi = u;
        if (!fresh && (u === 'pq' || u === 'hq') && GR.q && lastQKey === qKey() && root.firstChild && patchQ(root)) lastHtml = '';
        else {
            const html = screen();
            /* identical markup (e.g. a repeated lobby update) is not written again */
            if (fresh || html !== lastHtml || !root.firstChild) {
                const keep = document.activeElement && document.activeElement.id, sel = keep && document.activeElement.selectionStart; root.innerHTML = html; lastHtml = html; root.firstChild && root.firstChild.classList.toggle('fresh', fresh);
                if (keep && $(keep) && /^gr-(my|ait|name|code)$/.test(keep)) { $(keep).focus(); try { $(keep).setSelectionRange(sel, sel); } catch (e) { } }
            }
            lastQKey = (u === 'pq' || u === 'hq') ? qKey() : '';
        }
        const wide = innerWidth >= 860; SC.region(isQ ? (wide ? .2 : .13) : .2, isQ ? (wide ? .56 : .4) : (u === 'hlobby' ? .7 : .66)); sceneList();
        const x = $('gr-x'); if (x) x.style.display = (u === 'home') ? 'none' : '';
        tick();
    }
    /* timer text / bar: written only when the shown value actually changes */
    function tick() {
        try { netWatch(); } catch (e) { }
        const u = GR.ui; if (u === 'hq' || u === 'pq') {
            const left = Math.max(0, (GR.tEnd - Date.now()) / 1000), sec = Math.ceil(left), low = left <= 5, s = $('gr-sec'), b = $('gr-bar');
            if (s) { if (s._v !== sec) { s._v = sec; s.textContent = sec; } if (s._low !== low) { s._low = low; s.classList.toggle('low', low); } }
            if (b) { const w = (left / QTIME * 100).toFixed(1) + '%'; if (b._w !== w) { b._w = w; b.style.width = w; } if (b._low !== low) { b._low = low; b.classList.toggle('low', low); } }
            if (u === 'pq' && left <= 0 && GR.ans < 0 && !GR.locked) { GR.locked = true; render(); } if (u === 'hq') hostAnsCount(); if (left <= 5 && left > 0 && sec !== GR._bt) { GR._bt = sec; beep(300 + (5 - GR._bt) * 60, .05, 'square'); }
        }
    }
    /* ---------- AI question maker ---------- */
    async function aiMake() {
        const c = GR.cfg, topic = (c.aiTopic || '').trim(); if (topic.length < 2) { c.aiMsg = 'Type a topic first.'; render(); return; } if (c.aiBusy) return; c.aiBusy = true; c.aiMsg = ''; render();
        const lvl = c.aiLevel === 'Kids' ? 'young children (very simple words, short sentences)' : 'CEFR ' + c.aiLevel;
        const prompt = `Create ${c.aiN} multiple-choice quiz questions for English learners, level ${lvl}, about: "${topic}" (the topic may be written in any language — understand it, but write everything in English).
Return ONLY JSON: {"questions":[{"q":"question, max 120 characters","answer":"the correct answer","wrong":["wrong answer","wrong answer","wrong answer"],"why":"one short sentence explaining why the answer is correct"}]}
Rules: exactly one correct answer; the wrong answers are plausible but clearly wrong; answers max 40 characters; no "all of the above"; mix question types (meaning of a word, gap-fill with ___, synonym, opposite, collocation, short situation); no duplicate questions; match the level.`;
        try {
            let txt = ''; const key = typeof aiKey === 'function' ? aiKey() : '';
            if (key) {
                const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 60000); let r;
                try { r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model: typeof LR_AI_MODEL !== 'undefined' ? LR_AI_MODEL : 'gpt-4o-mini', temperature: .8, max_tokens: 3800, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You are an expert English teacher who writes quiz questions. Output strict JSON only.' }, { role: 'user', content: prompt }] }) }); } finally { clearTimeout(to); }
                if (!r.ok) throw { code: r.status === 401 ? 'key' : r.status === 429 ? 'quota' : 'upstream' }; const j = await r.json(); txt = j.choices[0].message.content;
            } else txt = await aiCall('tutor', [{ role: 'user', content: prompt }]);
            const m = /\{[\s\S]*\}/.exec(txt), j = JSON.parse(m ? m[0] : txt), seen = {};
            const qs = (j.questions || []).map(x => {
                if (!x || typeof x.q !== 'string' || !x.q.trim()) return null; let o;
                if (x.answer != null && Array.isArray(x.wrong)) { const ans = String(x.answer).trim(); o = [ans].concat(x.wrong.map(w => String(w).trim()).filter(w => w && w.toLowerCase() !== ans.toLowerCase())); }
                else if (Array.isArray(x.o)) o = x.o.map(w => String(w).trim()); else return null;
                o = Array.from(new Set(o.filter(Boolean))).slice(0, 4); const key2 = x.q.trim().toLowerCase(); if (o.length < 2 || seen[key2]) return null; seen[key2] = 1;
                return { q: x.q.trim().slice(0, 200), o: o.map(w => w.slice(0, 80)), e: String(x.why || '').trim().slice(0, 220) };
            }).filter(Boolean);
            if (qs.length < 3) throw { code: 'bad' }; c.aiQs = qs; c.aiMsg = '✓ ' + qs.length + ' new questions ready';
            try { localStorage.setItem('lunarise_gr_ai', JSON.stringify({ topic, level: c.aiLevel, qs })); } catch (e) { }
        } catch (e) { c.aiMsg = e && e.code ? (typeof aiErrText === 'function' && e.code !== 'bad' ? aiErrText(e) : 'The AI answer was not usable. Try again.') : (e && e.name === 'AbortError' ? 'The AI took too long. Try again.' : 'Could not create questions. Check your connection and try again.'); }
        c.aiBusy = false; render();
    }
    /* ---------- public API ---------- */
    function reset(keepOpen) {
        try { if (H) { clearInterval(H.timer); clearTimeout(H.nxt); clearInterval(H.cdt); } } catch (e) { } if (GR.role === 'host' && H && !GR.solo && H.stage === 'lobby') { try { netClearRetained(); } catch (e) { } }
        if (GR.role === 'player' && !GR.solo) { try { toHost({ t: 'leave' }); } catch (e) { } }
        if (GR.role === 'host' && H && !GR.solo && H.stage !== 'end') { try { emit({ t: 'bye' }); } catch (e) { } }
        clearInterval(GR.ansT); clearTimeout(GR.ct); clearTimeout(GR.jt); GR.joined = false; GR.lastHost = 0; GR.hbAt = 0; GR.acked = -1; GR._lsig = ''; if (GR.lost) { GR.lost = false; netBanner(); }
        try { if (!GR.solo || NET.ws) netClose(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { }
        H = null; GR.pu = { x2: 1, sh: 1, ff: 1 }; GR.arm = ''; GR.hide = []; GR.role = null; GR.solo = false; GR.room = GR.room; GR.info = null; GR.players = []; GR.lb = []; GR.q = null; GR.rev = null; GR.end = null; GR.ans = -1; GR.locked = false; GR.connecting = false; GR.msg = ''; savedAward = false; GR.nq = 0; GRNET = false;
    }
    let GRNET = false; window.__grNet = () => GRNET;
    function copyText(t) {
        return new Promise(res => {
            try { if (navigator.clipboard && window.isSecureContext !== false) { navigator.clipboard.writeText(t).then(() => res(true), () => res(fb())); return; } } catch (e) { }
            res(fb());
            function fb() { try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return !!ok; } catch (e) { return false; } }
        });
    }
    const GRX = window.GRX = {
        home() { reset(); GR.room = ''; GR.ui = 'home'; render(); },
        setup(solo) { reset(); GR.solo = !!solo; GR.ui = 'setup'; render(); },
        mode(v) { GR.cfg.mode = v; render(); }, aiTopic(v) { GR.cfg.aiTopic = String(v || '').slice(0, 80); }, name(v) { GR.me.name = String(v || '').slice(0, 18); }, teams(v) { GR.cfg.teams = +v; render(); }, src(v) { GR.cfg.src = v; render(); }, set(v) { GR.cfg.setId = v; render(); }, tts() { GR.cfg.tts = !GR.cfg.tts; render(); }, aiLevel(v) { GR.cfg.aiLevel = v; render(); }, aiN(v) { GR.cfg.aiN = +v; render(); },
        my(v) { GR.cfg.my = v; try { localStorage.setItem('lunarise_gr_myq', v); } catch (e) { } const n = parseMy(v).length, b = document.querySelector('.grx-ok'); if (b) b.textContent = n ? '✓ ' + n + ' ready' : 'none yet'; const go = document.querySelector('.grx-btn.big'); if (go) go.disabled = n < 3; },
        ai: aiMake,
        async create() {
            const qs = qsReady(); if (qs.length < 3) return showToast('Add at least 3 questions'); GR.cfg.qs = shuffle(qs); reset(); GR.role = 'host'; GR.ui = 'wait'; GR.msg = 'Connecting to the game server…'; render(); GRNET = true;
            for (let k = 0; k < 4; k++) {
                let room = grCode(NET.ui); try { await netOpen(topic(room)); } catch (e) { GR.msg = 'Could not reach the game server. Check your internet connection.'; render(); return; }
                if (grBroker(room) !== NET.ui % brokers().length) { netClose(); room = grCode(NET.ui); try { await netOpen(topic(room)); } catch (e) { GR.msg = 'Could not reach the game server. Check your internet connection.'; render(); return; } }
                let taken = false; NET.onmsg = o => { if (o.t === 'room') taken = true; }; await new Promise(r => setTimeout(r, 800)); if (taken) { netClose(); continue; }
                GR.room = room; hostNew(); NET.onmsg = onNet; NET.onup = onUp; netSend(roomMsg(), true); GR.ui = 'hlobby'; GR.mode = H.mode; render(); return;
            }
            GR.msg = 'Could not create a room. Try again.'; render();
        },
        copy() { const t = GR.room; copyText(t).then(ok => showToast(ok ? 'Code ' + t + ' copied' : 'Code: ' + t)); },
        share() {
            const web = /^https?:$/.test(location.protocol), link = location.origin + location.pathname + '?gr=' + GR.room, text = 'Join my Galaxy Rush game on LunaRise! Open Games → Galaxy Rush → Join game and enter the code: ' + GR.room;
            if (navigator.share) navigator.share(web ? { title: 'Galaxy Rush', text, url: link } : { title: 'Galaxy Rush', text }).catch(() => { });
            else copyText(web ? text + ' ' + link : text).then(ok => showToast(ok ? (web ? 'Invite link copied' : 'Invite copied') : text));
        },
        joinOpen(code) { reset(); GR.role = 'player'; GR.ui = 'join'; GR.info = null; GR.room = typeof code === 'string' ? code : ''; if (!GR.me.name) GR.me.name = (state.user.name || '').slice(0, 18); render(); },
        async connect() {
            const room = ($('gr-code').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (room.length !== 6) return showToast('Enter the 6-character code');
            GR.room = room; GR.connecting = true; GR.msg = ''; render(); GRNET = true; NET.ui = grBroker(room); try { await netOpen(topic(room)); } catch (e) { GR.connecting = false; GR.msg = 'Could not reach the game server. Check your internet connection.'; render(); return; }
            NET.onmsg = onNet; NET.onup = onUp; clearTimeout(GR.ct); GR.ct = setTimeout(() => { if (GR.ui === 'join' && !GR.info) { GR.connecting = false; GR.msg = 'No open game with this code. Check the code or ask the host to create the game again.'; render(); } }, 9000);
        },
        rt(v) { GR.me.type = v; render(); }, rc(i) { GR.me.c = i; render(); }, tm(i) { GR.me.team = i; render(); },
        join() { const n = (GR.me.name || '').trim(); if (!n) { showToast('Type your name'); return; } if (GR.joined) return; GR.msg = 'Joining…'; render(); toHost({ t: 'join', name: n, type: GR.me.type, c: GR.me.c, team: GR.me.team }); clearTimeout(GR.jt); GR.jt = setTimeout(() => { if (GR.ui === 'join') { GR.msg = 'The host did not answer. Try again.'; render(); } }, 7000); },
        leave() { GRX.joinOpen(); },
        pick, again() { GR.ui = 'setup'; reset(); render(); },
        pu(id) { if (GR.ui !== 'pq' || GR.ans >= 0 || GR.locked || !GR.pu || !GR.pu[id]) return; if (id === 'ff') { GR.pu.ff = 0; GR.hide = ((GR.q && GR.q.h) || []).slice(); beep(880, .08, 'triangle'); render(); return; } GR.arm = GR.arm === id ? '' : id; beep(740, .06, 'triangle'); render(); },
        soloOpen() { GRX.setup(true); },
        soloStart() {
            const qs = qsReady(); if (qs.length < 3) return showToast('Add at least 3 questions'); GR.cfg.qs = shuffle(qs); reset(); GR.solo = true; GR.role = 'host'; GR.cfg.mode = 'ind'; hostNew(); const m = GR.me; if (!m.name) m.name = (state.user.name || 'You').slice(0, 18);
            const add = (id, name, type, c, bot, skill) => { H.players[id] = { id, name, type, c, team: 0, score: 0, streak: 0, ans: -1, at: 0, seen: Date.now(), bot, skill, ok: false, pts: 0 }; H.order.push(id); };
            add('me', m.name, m.type, m.c, false); shuffle(BOTS).slice(0, 5).forEach((n, i) => add('b' + i, n, RT[(i + 1) % 4][0], (m.c + i + 1) % 8, true, .45 + Math.random() * .4)); GR.lb = []; GR.players = []; SC.me = 'me'; GR.room = 'SOLO'; GR.ui = 'pcount'; savedAward = false; hostStart();
        },
        soloAgain() { GR.ui = 'setup'; reset(); GR.solo = true; render(); },
        close() { GRX.leaveAll(); },
        leaveAll() { if (!GR.open) return; const live = H && H.stage !== 'end' && H.stage !== 'lobby'; if (live && !confirm('Leave the game?')) return; reset(); GR.open = false; clearInterval(tickT); SC.stop(); document.removeEventListener('visibilitychange', SC.vis); const o = $('gr-ovl'); if (o) { o.id = ''; o.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); o.classList.remove('in'); o.classList.add('out'); setTimeout(() => { o.remove(); }, 460); } removeEventListener('resize', SC.onr); try { gmRender(); } catch (e) { } }
    };
    function open(ev, code) {
        if (GR.open) return; GR.open = true; const o = document.createElement('div'); o.id = 'gr-ovl'; o.className = 'gr-ovl in'; const x = ev && ev.clientX != null ? ev.clientX : innerWidth / 2, y = ev && ev.clientY != null ? ev.clientY : innerHeight / 2; o.style.setProperty('--x', x + 'px'); o.style.setProperty('--y', y + 'px');
        o.innerHTML = '<canvas id="gr-cv"></canvas><div id="gr-ui" class="grx-ui"></div><button id="gr-x" class="grx-x" onclick="GRX.close()" aria-label="Close">✕</button><div id="gr-net" class="grx-net" style="display:none">📡 Connection lost — reconnecting…</div>'; document.body.appendChild(o); SC.init(); SC.t = 0; SC.start(); document.removeEventListener('visibilitychange', SC.vis); document.addEventListener('visibilitychange', SC.vis); clearInterval(tickT); tickT = setInterval(tick, 200);
        reset(); GR.ui = 'home'; lastUi = ''; lastHtml = ''; lastQKey = ''; if (code) { GRX.joinOpen(code); } else render();
    }
    window.__GR = GR; window.grOpen = open; window.grOpenJoin = code => open(null, code);
    /* netReconnect hook: keep the room alive when the connection drops */
    const _nr = window.netReconnect; window.netReconnect = function () { if (NET.closing || NET.ok) return; if (GRNET && GR.open) { netOpen(NET.topic).then(() => { if (NET.onup) NET.onup(); }).catch(() => setTimeout(window.netReconnect, 4000)); return; } return _nr && _nr(); };
    /* Game Zone page */
    window.gmRender = function () {
        const u = state.user, g = u.gr || { played: 0, pts: 0 }, c = u.chess || { w: 0, l: 0, d: 0 }, ch = $('gm-chips');
        if (ch) ch.innerHTML = `<span class="gm-chip">🧩 ${(u.wv && u.wv.words) || 0} words found</span><span class="gm-chip">🚀 ${g.played} rushes</span><span class="gm-chip">🎈 ${(((u.kg || {}).balloon || {}).stickers || []).length} stickers</span><span class="gm-chip">🧮 ${((u.mg || {}).solved) || 0} sums</span><span class="gm-chip">🏆 ${u.gamePts || 0} XP</span><span class="gm-chip">♟️ ${c.w}W · ${c.l}L · ${c.d}D</span>`;
        try { const wv = u.wv, wl = $('gm-wv-live'); if (wl) wl.textContent = wv && wv.lv ? 'Level ' + (wv.lv + 1) + ' · ' + (wv.words || 0) + ' words' : 'New'; } catch (e) { } const a = $('gm-gr-live'); if (a) a.textContent = g.played ? g.played + ' played · ' + (u.gamePts || 0) + ' XP' : 'New'; const b = $('gm-ch-live'); if (b) b.textContent = (c.w + c.l + c.d) ? c.w + 'W · ' + c.l + 'L · ' + c.d + 'D' : '';
        try { window.kgLive && window.kgLive(); } catch (e) { }
    };
    /* join links: ?gr=CODE */
    try { const q = new URLSearchParams(location.search).get('gr'); if (q && /^[A-Z0-9]{6}$/i.test(q)) setTimeout(() => { try { navigateTo('games'); open(null, q.toUpperCase()); } catch (e) { } }, 1400); } catch (e) { }
})();

