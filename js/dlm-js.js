/* ================= Daily Luna · Today's missions =================
   Six fresh missions every day, one from each area of LunaRise (grammar, exam practice, a game,
   films / music / books, speaking, words). Every mission has a Go button that opens the exact
   place: the grammar topic, mock test section, writing task, game, film page, music player…
   English is the main language; nothing here needs translating. */
(function () {
'use strict';
var D = document, W = window;
function U() { var u = null; try { u = state.user; } catch (e) { } return u || W.__dlmU || (W.__dlmU = {}); }
function save() { try { pfSave(); } catch (e) { } }
function today() { var d = new Date(), o = d.getTimezoneOffset() * 6e4; return new Date(d.getTime() - o).toISOString().slice(0, 10); }
function hash(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pick(a, r) { return a[Math.floor(r() * a.length)]; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(t) { try { showToast(t); } catch (e) { } }
function later(f, ms) { setTimeout(function () { try { f(); } catch (e) { console.warn('[missions]', e); } }, ms || 0); }
function exam() { var u = U(); if (u.exam === 'cefr' || /cefr|multilevel/i.test(String(u.target || ''))) return 'cefr'; return 'ielts'; }
function lvl() { try { var d = W.DL && DL.state(); if (d && d.sk) { var s = 0, n = 0; for (var k in d.sk) { s += d.sk[k]; n++; } var v = n ? s / n : 50; return v < 36 ? 0 : v < 62 ? 1 : 2; } } catch (e) { } return 1; }

/* ---------- where each mission goes ---------- */
function nav(v) { try { navigateTo(v); } catch (e) { } }
function cert(ex, skill, then) { nav('certificates'); later(function () { certGo(ex); if (skill) certSkill(skill); if (then) later(then, 60); }, 120); }
var GO = {
    g: function (a) { nav('grammar'); later(function () { openGrammarLesson(+a[1]); }, 320); },
    gm: function () { nav('grammar'); later(function () { GX.mix(); }, 320); },
    l: function (a) { cert(a[1], 'listening', function () { var mi = +a[2], m = null; try { m = luxBuild(luxMocks(a[1])[mi]); } catch (e) { } var n = m && m.parts ? m.parts.length : 4; luxStart(mi, Math.min(+a[3], Math.max(0, n - 1))); }); },
    r: function (a) { cert(a[1], 'reading', function () { var mi = +a[2], m = null; try { m = rdMocks(a[1])[mi]; } catch (e) { } var n = m && m.parts ? m.parts.length : 3; rdStart(mi, Math.min(+a[3], Math.max(0, n - 1))); }); },
    w: function (a) { cert(/^c/.test(a[1]) ? 'cefr' : 'ielts', 'writing', function () { WSX.open(a[1]); }); },
    s: function (a) { cert(a[1], null, function () { SPK._open(a[1], +a[2]); }); },
    sm: function () { cert(exam(), null, function () { SPK.mini(); }); },
    fm: function () { LRFM.open(); },
    k: function (a) { kgOpen(a[1]); },
    lf: function () { LRLF.open(); },
    ch: function () { nav('chess'); },
    gz: function () { nav('games'); },
    mv: function () { nav('movies'); },
    mu: function () { muOpen(); },
    ml: function () { ML.open(); },
    mn: function () { nav('mentors'); },
    tu: function () { nav('ai-chat'); },
    cl: function () { nav('club'); },
    sf: function () { SFL.open(); },
    dc: function () { nav('dictionary'); },
    sw: function () { showSavedWords(); },
    wf: function () { WF.open(); },
    lab: function () { LAB.apps.home(); },
    rl: function () { nav('reading'); }
};

/* ---------- the mission catalogue: thousands of combinations, written for real use ---------- */
var GT = null;
function gTitle(id) { try { if (!GT) { GT = {}; grammarModules.forEach(function (m) { GT[m.id] = m.title; }); } return GT[id] || 'Grammar topic'; } catch (e) { return 'Grammar topic'; } }
var GAMES = [['dash', 'Word Dash', 'Spell words at speed before time runs out'], ['typer', 'Neon Typer', 'Type the missing word in real sentences'], ['swipe', 'Real or Wrong?', 'Swipe: is the sentence correct English?'], ['voyage', 'Word Voyage', 'Sail through levels by finding words']];
var FILM = ['Watch one trailer with English subtitles. Write down 3 new words.', 'Pick a film you know. Watch its trailer and repeat two lines aloud.', 'Watch a trailer twice: once with subtitles, once without.', 'Find a comedy trailer and tell Luna what it is about in 3 sentences.'];
var MUSIC = ['Play one song and sing along with the chorus.', 'Listen to a song and catch 5 words you understand.', 'Put on lo-fi music and study for 10 minutes.', 'Play your favourite song and look up one phrase from it.'];
var BOOK = ['Read one page of a real book. Tap any word you do not know.', 'Read a short chapter and save 5 new words.', 'Read for 10 minutes, then summarise it in one sentence.'];
var TUTOR = ['Tell the AI Tutor about your day in 5 messages.', 'Ask the AI Tutor to explain one grammar rule you find hard.', 'Practise a job interview with the AI Tutor.', 'Ask the AI Tutor for 5 useful phrases for travelling.', 'Debate a topic with the AI Tutor: is social media good for us?'];
var CLUB = ['Say hello in the Speaking Club and ask one question.', 'Join a voice room for 5 minutes and listen.', 'Post a Moment about your weekend in English.'];
var DICT = ['Look up 5 words you heard today and save them.', 'Find 3 synonyms for “important” in the Dictionary.', 'Look up a phrasal verb and listen to its pronunciation.'];
function mk(id) {
    var a = id.split(':'), k = a[0], ex = a[1], r = rng(hash(id + today())), m = { id: id, k: k };
    switch (k) {
        case 'g': return Object.assign(m, { cat: 'Grammar', ic: '📐', c: '#8b5cf6,#6366f1', t: gTitle(+a[1]), s: 'Lesson with examples, then a quick quiz', min: 8, xp: 25 });
        case 'gm': return Object.assign(m, { cat: 'Grammar', ic: '🧩', c: '#8b5cf6,#ec4899', t: 'Mixed grammar quiz', s: '10 questions from all topics at your level', min: 6, xp: 25 });
        case 'l': return Object.assign(m, { cat: ex === 'ielts' ? 'IELTS Listening' : 'CEFR Listening', ic: '🎧', c: '#06b6d4,#3b82f6', t: 'Mock ' + (+a[2] + 1) + ' · ' + (ex === 'ielts' ? 'Section ' : 'Part ') + (+a[3] + 1), s: 'Real exam audio and questions, marked instantly', min: 8, xp: 35 });
        case 'r': return Object.assign(m, { cat: ex === 'ielts' ? 'IELTS Reading' : 'CEFR Reading', ic: '📖', c: '#f43f5e,#fb923c', t: 'Mock ' + (+a[2] + 1) + ' · ' + (ex === 'ielts' ? 'Passage ' : 'Part ') + (+a[3] + 1), s: 'One exam passage with all its questions', min: 15, xp: 35 });
        case 'w': return Object.assign(m, { cat: 'Writing', ic: '✍️', c: '#f59e0b,#ef4444', t: { t1a: 'IELTS Task 1 · describe a chart', t1g: 'IELTS Task 1 · write a letter', t2: 'IELTS Task 2 · essay', c11: 'CEFR Task 1.1 · informal email', c2: 'CEFR Task 2 · essay / post' }[ex] || 'Writing task', s: 'Write it, then get an examiner-style band and corrections', min: ex === 't2' || ex === 'c2' ? 40 : 20, xp: 50 });
        case 's': return Object.assign(m, { cat: ex === 'ielts' ? 'IELTS Speaking' : 'CEFR Speaking', ic: '🎙️', c: '#10b981,#06b6d4', t: 'Speaking test · Part ' + a[2], s: 'Luna is your examiner. You get a real band at the end', min: a[2] === '2' ? 5 : 6, xp: 45 });
        case 'sm': return Object.assign(m, { cat: 'Speaking', ic: '⏱️', c: '#10b981,#22d3ee', t: '1-minute speaking challenge', s: 'One question, one minute, instant feedback', min: 2, xp: 20 });
        case 'fm': return Object.assign(m, { cat: 'Full Mock', ic: '🏆', c: '#f59e0b,#a855f7', t: 'IELTS Full Mock Test', s: 'All four skills, a real overall band', min: 160, xp: 150 });
        case 'k': var g = GAMES.filter(function (x) { return x[0] === a[1]; })[0] || GAMES[0]; return Object.assign(m, { cat: 'Game', ic: '🎮', c: '#8b5cf6,#d946ef', t: g[1], s: g[2], min: 5, xp: 20 });
        case 'lf': return Object.assign(m, { cat: 'Game', ic: '👂', c: '#22d3ee,#8b5cf6', t: 'Listen & Find', s: 'Hear a word, tap the right picture', min: 4, xp: 15 });
        case 'ch': return Object.assign(m, { cat: 'Game', ic: '♟️', c: '#64748b,#22d3ee', t: 'Chess Arena', s: 'Play one game of chess', min: 10, xp: 15 });
        case 'mv': return Object.assign(m, { cat: 'Movies', ic: '🎬', c: '#ec4899,#f43f5e', t: 'Film time', s: pick(FILM, r), min: 6, xp: 20 });
        case 'mu': return Object.assign(m, { cat: 'Music', ic: '🎵', c: '#14b8a6,#6366f1', t: 'Music break', s: pick(MUSIC, r), min: 5, xp: 15 });
        case 'ml': return Object.assign(m, { cat: 'Books', ic: '📚', c: '#0ea5e9,#6366f1', t: 'Moon Library', s: pick(BOOK, r), min: 10, xp: 25 });
        case 'mn': return Object.assign(m, { cat: 'Mentors', ic: '🧑‍🏫', c: '#a855f7,#6366f1', t: 'Learn from a top mentor', s: 'Watch one short lesson from a top English teacher', min: 10, xp: 15 });
        case 'tu': return Object.assign(m, { cat: 'AI Tutor', ic: '🤖', c: '#10b981,#06b6d4', t: 'Chat with your AI Tutor', s: pick(TUTOR, r), min: 6, xp: 25 });
        case 'cl': return Object.assign(m, { cat: 'Speaking Club', ic: '💬', c: '#ec4899,#8b5cf6', t: 'Speaking Club', s: pick(CLUB, r), min: 5, xp: 20 });
        case 'sf': return Object.assign(m, { cat: 'Speaking', ic: '🪄', c: '#f472b6,#818cf8', t: 'Suflyor practice', s: 'Answer a real question; Luna whispers the words you need', min: 5, xp: 25 });
        case 'dc': return Object.assign(m, { cat: 'Dictionary', ic: '🔎', c: '#f59e0b,#f97316', t: 'Word hunt', s: pick(DICT, r), min: 4, xp: 15 });
        case 'sw': return Object.assign(m, { cat: 'My words', ic: '⭐', c: '#fb923c,#ec4899', t: 'Review your saved words', s: 'Flip the flashcards and mark the ones you know', min: 5, xp: 20 });
        case 'wf': return Object.assign(m, { cat: 'Word Forge', ic: '🔨', c: '#38bdf8,#6366f1', t: 'Word Forge', s: 'Learn your own word list with smart practice', min: 6, xp: 20 });
        case 'lab': return Object.assign(m, { cat: 'English Lab', ic: '🧪', c: '#3b82f6,#06b6d4', t: 'Fix your old mistakes', s: 'Your Error Bank brings back what you got wrong', min: 5, xp: 20 });
        case 'rl': return Object.assign(m, { cat: 'Reading Lab', ic: '📰', c: '#f43f5e,#fb923c', t: 'Reading Lab passage', s: 'Read one passage and answer its questions', min: 10, xp: 25 });
        case 'gz': return Object.assign(m, { cat: 'Game', ic: '🕹️', c: '#8b5cf6,#d946ef', t: 'Game Zone', s: 'Pick any English game and beat your best score', min: 6, xp: 15 });
    }
    return null;
}
/* one mission from each area; the mix changes every day and follows the learner's exam and level */
function slots(r, ex) {
    var GN = 189, LN = 80, RN = 80; try { GN = grammarModules.length || GN; } catch (e) { } try { LN = luxMocks(ex).length || LN; RN = rdMocks(ex).length || RN; } catch (e) { }
    var L = lvl(), gid = L === 0 ? 1 + Math.floor(r() * 20) : L === 1 ? (r() < .5 ? 1 + Math.floor(r() * 20) : Math.min(GN, 21 + Math.floor(r() * 90))) : Math.min(GN, 21 + Math.floor(r() * Math.max(1, GN - 20)));
    var mock = Math.floor(r() * LN), wsec = ex === 'ielts' ? pick(['t2', 't1a', 't1g', 't2'], r) : pick(['c11', 'c2'], r);
    var dow = new Date().getDay();
    var examPool = ['l:' + ex + ':' + mock + ':' + Math.floor(r() * 4), 'r:' + ex + ':' + Math.floor(r() * RN) + ':' + Math.floor(r() * 3), 'w:' + wsec, 's:' + ex + ':' + (1 + Math.floor(r() * 3))];
    var exam1 = dow === 0 && ex === 'ielts' && L === 2 ? 'fm' : pick(examPool, r), exam2 = pick(examPool.filter(function (x) { return x !== exam1; }), r);
    return [
        [r() < .8 ? 'g:' + gid : 'gm', 'g:' + (1 + Math.floor(r() * GN))],
        [exam1, exam2],
        [pick(['k:dash', 'k:typer', 'k:swipe', 'k:voyage', 'lf', 'ch', 'gz'], r), pick(['k:dash', 'k:typer', 'k:swipe', 'k:voyage'], r)],
        [pick(['mv', 'mu', 'ml', 'mv', 'mn'], r), pick(['mu', 'ml', 'rl'], r)],
        [pick(['tu', 'cl', 'sf', 'sm', 'tu'], r), pick(['sm', 'sf', 'cl'], r)],
        [pick(['dc', 'sw', 'wf', 'lab'], r), pick(['lab', 'sw', 'wf'], r)]
    ];
}
function S() {
    var u = U(), t = today(), d = u.dlm;
    if (!d || d.day !== t) {
        var r = rng(hash(t + '|' + (u.name || '') + '|' + (u.regAt || ''))), sl = slots(r, exam()), main = [], extra = [];
        sl.forEach(function (p) { main.push(p[0]); if (p[1] !== p[0]) extra.push(p[1]); });
        d = u.dlm = { day: t, list: main, extra: extra.filter(function (x) { return main.indexOf(x) < 0; }), done: {}, go: {}, more: 0, sw: 0, bonus: 0, tot: (d && d.tot) || 0, streak: d ? (d.all === yday() ? d.streak || 0 : 0) : 0, all: d && d.all };
        save();
    }
    ['list', 'extra'].forEach(function (k) { if (d[k] && d[k].indexOf('dp') >= 0) { d[k] = d[k].map(function (x) { return x !== 'dp' ? x : (d.list.concat(d.extra).indexOf('wf') < 0 ? 'wf' : d.list.concat(d.extra).indexOf('sw') < 0 ? 'sw' : 'dc'); }); if (d.done) delete d.done.dp; if (d.go) delete d.go.dp; save(); } });
    return d;
}
function yday() { var x = new Date(); x.setDate(x.getDate() - 1); var o = x.getTimezoneOffset() * 6e4; return new Date(x.getTime() - o).toISOString().slice(0, 10); }
function shown(d) { return d.more ? d.list.concat(d.extra) : d.list; }

/* ---------- finishing a mission: the learner really went there and spent time on it ----------
   Time counts only while the mission's feature covers the Hub (another view or an overlay is open)
   and the tab is visible, so tapping Go and staying on the Hub earns nothing. */
var MINSTAY = 40000, TICK = 5000, last = null, rendered = '';
function menuOpen() { var dr = D.getElementById('pf-drawer'); return !!(dr && dr.classList.contains('open')); }
function away() {
    if (D.hidden || menuOpen()) return false;
    var v = D.getElementById('view-dashboard'); if (!v || v.classList.contains('hidden')) return true;
    var e = D.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!(e && !e.closest('#view-dashboard'));
}
function settle() {
    var d = S(), now = Date.now(), got = 0; d.aw = d.aw || {};
    Object.keys(d.go).forEach(function (id) { if (!d.done[id] && (d.aw[id] || 0) >= MINSTAY && shown(d).indexOf(id) >= 0) { d.done[id] = now; var m = mk(id); got += m ? m.xp : 15; d.tot = (d.tot || 0) + 1; } });
    if (!got) return false;
    var all = d.list.every(function (id) { return d.done[id]; });
    if (all && !d.bonus) { d.bonus = 1; got += 60; d.streak = (d.all === yday() ? (d.streak || 0) : 0) + 1; d.all = d.day; later(function () { toast('All 6 missions done! +60 bonus XP 🌕'); try { triggerConfetti(); } catch (e) { } }, 400); }
    try { var u = U(); u.gamePts = (u.gamePts || 0) + got; } catch (e) { }
    save();
    try { if (W.DL && DL.addXP) DL.addXP(got); } catch (e) { }
    return true;
}
function go(id) {
    var a = id.split(':'), f = GO[a[0]]; if (!f) return;
    var d = S(); if (shown(d).indexOf(id) < 0) { toast('This mission is not on today\'s list any more.'); paint(); return; }
    try { if (typeof pfDrawer === 'function') pfDrawer(false); } catch (e) { }
    try { f(a); } catch (e) { console.warn('[missions]', e); toast('Could not open this yet. Please try again.'); return; }
    if (!d.done[id]) { d.go[id] = d.go[id] || Date.now(); last = id; save(); }
}
function swap(id) {
    var d = S(); if (d.sw >= 3) { toast('You can swap 3 missions a day.'); return; }
    var i = d.list.indexOf(id); if (i < 0 || d.done[id]) return;
    var taken = d.list.concat(d.extra), n = null;
    for (var t = 0; t < 12 && !n; t++) { var sl = slots(rng(hash(id + Date.now() + t)), exam())[i]; n = sl.filter(function (x) { return taken.indexOf(x) < 0; })[0] || null; }
    if (!n) { toast('No other mission for this area today.'); return; }
    d.list[i] = n; d.sw++; delete d.go[id]; if (d.aw) delete d.aw[id]; if (last === id) last = null; save(); paint();
}

/* ---------- the panel inside the Daily Luna card ---------- */
function html() {
    var d = S(), ids = shown(d), n = d.list.length, dn = d.list.filter(function (x) { return d.done[x]; }).length, pc = n ? dn / n : 0;
    var rows = ids.map(function (id) {
        var m = mk(id); if (!m) return '';
        var dnI = !!d.done[id], on = !dnI && d.go[id];
        return '<div class="dlm-i' + (dnI ? ' dn' : '') + (on ? ' on' : '') + '" style="--g:linear-gradient(135deg,' + m.c + ')"><span class="dlm-ic" aria-hidden="true">' + m.ic + '</span>' +
            '<span class="dlm-tx"><small>' + esc(m.cat) + ' · ' + m.min + ' min · +' + m.xp + ' XP</small><b>' + esc(m.t) + '</b><em>' + esc(m.s) + '</em></span>' +
            '<span class="dlm-ac">' + (dnI ? '<i class="dlm-ok" aria-label="Done">✓</i>' : '<button type="button" class="dlm-go" data-dlm="go" data-id="' + esc(id) + '">' + (on ? 'Back in' : 'Go') + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' + (d.list.indexOf(id) >= 0 && d.sw < 3 ? '<button type="button" class="dlm-sw" data-dlm="swap" data-id="' + esc(id) + '" aria-label="Swap this mission">↻</button>' : '')) + '</span></div>';
    }).join('');
    return '<section class="dlm" aria-label="Today’s missions"><div class="dlm-h"><div><p>Today’s missions</p><h3>' + (dn >= n ? 'All done — brilliant! 🌕' : dn + ' of ' + n + ' done') + '</h3><small>Tap Go: Luna opens the exact lesson, test or game. Spend a little time there to complete it.</small></div>' +
        '<div class="dlm-ring" style="--p:' + (pc * 100).toFixed(1) + '"><b>' + dn + '/' + n + '</b></div></div>' +
        '<div class="dlm-l">' + rows + '</div>' +
        '<div class="dlm-f"><span>🔥 ' + (d.streak || 0) + '-day mission streak · ' + (d.tot || 0) + ' completed</span>' + (d.more ? '' : '<button type="button" class="dlm-more" data-dlm="more">+ ' + d.extra.length + ' bonus missions</button>') + '</div></section>';
}
function safeHtml() { try { rendered = S().day; return html(); } catch (e) { console.warn('[missions]', e); return ''; } }
/* the missions panel lives in the side menu (☰ dashboard), right under the Daily Task card */
function mount() {
    var m = D.getElementById('pf-dmenu'); if (!m) return null;
    var h = D.getElementById('dlm-menu');
    if (!h) { h = D.createElement('div'); h.id = 'dlm-menu'; }
    var after = D.getElementById('dp-card') || m.querySelector('.pf-duser');
    if (after && after.parentNode === m) { if (after.nextSibling !== h) m.insertBefore(h, after.nextSibling); }
    else if (h.parentNode !== m) m.insertBefore(h, m.firstChild);
    return h;
}
function paint() { var h = mount(); if (h) h.innerHTML = safeHtml(); }
function check() { var ch = false; try { ch = settle() || (rendered && S().day !== rendered); } catch (e) { } if (ch) { paint(); try { DL.refresh(); } catch (e) { } } }

D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dlm]'); if (!b) return;
    var k = b.getAttribute('data-dlm'), id = b.getAttribute('data-id');
    if (k === 'go') go(id); else if (k === 'swap') swap(id); else if (k === 'more') { S().more = 1; save(); paint(); }
});
D.addEventListener('lr:view', function (e) { if (e.detail === 'dashboard') later(check, 300); });
D.addEventListener('visibilitychange', function () { if (!D.hidden) later(check, 300); });
setInterval(function () {
    if (D.hidden) return;
    if (last) { var d = S(); if (d.go[last] && !d.done[last]) { if (away()) { d.aw = d.aw || {}; d.aw[last] = (d.aw[last] || 0) + TICK; } } else last = null; }
    if (!away()) check();
}, TICK);

/* styles */
var st = D.createElement('style'); st.id = 'dlm-css';
st.textContent = '.dlm{margin:16px 0 6px;padding:16px;border-radius:24px;background:linear-gradient(160deg,rgba(99,102,241,.16),rgba(15,23,42,.35));border:1px solid rgba(255,255,255,.09);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}' +
    '.dlm-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.dlm-h p{margin:0;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#fcd38a}.dlm-h h3{margin:3px 0 2px;font-size:19px;font-weight:800;color:#fff}.dlm-h small{font-size:12px;color:#a5b0d6}' +
    '.dlm-ring{--p:0;flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#fcd38a calc(var(--p)*1%),rgba(255,255,255,.1) 0);position:relative}.dlm-ring:before{content:"";position:absolute;inset:6px;border-radius:50%;background:#141a3a}.dlm-ring b{position:relative;font-size:14px;color:#fff}' +
    '.dlm-l{display:grid;grid-template-columns:1fr;gap:10px}@media(min-width:760px){.dlm-l{grid-template-columns:1fr 1fr}}' +
    '.dlm-i{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);transition:transform .18s,border-color .18s,background .18s;min-width:0}.dlm-i:hover{border-color:rgba(252,211,138,.35);background:rgba(255,255,255,.075)}' +
    '.dlm-i.on{border-color:rgba(34,211,238,.45)}.dlm-i.dn{opacity:.62}.dlm-i.dn b{text-decoration:line-through;text-decoration-color:rgba(255,255,255,.35)}' +
    '.dlm-ic{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:23px;background:var(--g);box-shadow:0 8px 18px -10px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.25)}' +
    '.dlm-tx{flex:1;min-width:0;display:flex;flex-direction:column}.dlm-tx small{font-size:10.5px;font-weight:700;letter-spacing:.02em;color:#9aa6d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlm-tx b{font-size:14.5px;color:#fff;line-height:1.25;margin:2px 0 1px}.dlm-tx em{font-style:normal;font-size:12px;color:#b7c0e3;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.dlm-ac{flex:none;display:flex;align-items:center;gap:6px}.dlm-go{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:9px 14px;font:inherit;font-size:13px;font-weight:800;color:#1b1530;background:linear-gradient(180deg,#ffe3a8,#fcc56b);box-shadow:0 6px 16px -8px rgba(252,197,107,.8);cursor:pointer}.dlm-go svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.dlm-go:active{transform:scale(.96)}' +
    '.dlm-i.on .dlm-go{background:linear-gradient(180deg,#a5f3fc,#22d3ee)}.dlm-sw{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#c7d0f0;font-size:15px;cursor:pointer}.dlm-ok{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;color:#052e1a;background:linear-gradient(180deg,#86efac,#22c55e)}' +
    '.dlm-f{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:12px;color:#a5b0d6}.dlm-more{border:1px dashed rgba(252,211,138,.5);background:transparent;color:#fcd38a;border-radius:999px;padding:7px 12px;font:inherit;font-size:12px;font-weight:800;cursor:pointer}' +
    'html.light .dlm,body.light .dlm{background:linear-gradient(160deg,rgba(99,102,241,.08),rgba(255,255,255,.7));border-color:rgba(15,23,42,.08)}html.light .dlm-h h3,html.light .dlm-tx b,body.light .dlm-h h3,body.light .dlm-tx b{color:#0f172a}html.light .dlm-ring:before,body.light .dlm-ring:before{background:#fff}html.light .dlm-ring b,body.light .dlm-ring b{color:#0f172a}' +
    '#dlm-menu .dlm{margin:0 0 14px;padding:14px 12px;border-radius:22px}#dlm-menu .dlm-l{grid-template-columns:1fr}#dlm-menu .dlm-h h3{font-size:17px}#dlm-menu .dlm-ring{width:50px;height:50px}#dlm-menu .dlm-i{flex-wrap:wrap;gap:10px 12px}#dlm-menu .dlm-ac{width:100%;padding-left:58px;box-sizing:border-box}#dlm-menu .dlm-go{flex:1;justify-content:center;padding:10px 14px}#dlm-menu .dlm-i.dn{flex-wrap:nowrap}#dlm-menu .dlm-i.dn .dlm-ac{width:auto;padding:0}#dlm-menu .dlm-tx em{-webkit-line-clamp:3}' +
    '@media(max-width:560px){.dlm{padding:14px 12px}.dlm-i{flex-wrap:wrap;gap:10px 12px}.dlm-tx em{-webkit-line-clamp:3}.dlm-ac{width:100%;padding-left:58px;box-sizing:border-box}.dlm-go{flex:1;justify-content:center;padding:10px 14px}.dlm-i.dn{flex-wrap:nowrap}.dlm-i.dn .dlm-ac{width:auto;padding:0}}' +
    'html.light .dlm-h p,body.light .dlm-h p,html.light .dlm-more,body.light .dlm-more{color:#b45309;border-color:rgba(180,83,9,.45)}html.light .dlm-h small,body.light .dlm-h small,html.light .dlm-tx small,body.light .dlm-tx small,html.light .dlm-f,body.light .dlm-f{color:#475569}html.light .dlm-tx em,body.light .dlm-tx em{color:#334155}html.light .dlm-i,body.light .dlm-i{background:rgba(255,255,255,.75);border-color:rgba(15,23,42,.08)}html.light .dlm-sw,body.light .dlm-sw{color:#334155;border-color:rgba(15,23,42,.15);background:rgba(15,23,42,.04)}' +
    '@media(prefers-reduced-motion:reduce){.dlm-i{transition:none}}';
D.head.appendChild(st);

var st2 = D.createElement('style'); st2.id = 'dl6-css';
st2.textContent = '.dl4-path li.on{border-color:rgba(252,211,138,.4)}.dl6-pgo{flex:none;display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;margin-left:6px;padding:8px 12px;min-height:36px;font:inherit;font-size:13px;font-weight:800;color:#1b1530;background:linear-gradient(180deg,#ffe3a8,#fcc56b);cursor:pointer}.dl6-pgo svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.dl3-kpi>div{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02))}';
D.head.appendChild(st2);


W.DLM = { html: safeHtml, go: go, check: check, state: S, _mk: mk, _GO: GO };
later(function () { paint(); if (W.DL && DL.refresh && D.getElementById("lc-card")) DL.refresh(); }, 0);
/* repaint whenever the menu opens, and keep the panel in place if the menu is rebuilt */
(function hook(n) { var f = W.pfDrawer; if (typeof f !== 'function') { if (n < 40) setTimeout(function () { hook(n + 1); }, 500); return; } if (f.__dlm) return; var g = function (o) { var r = f.apply(this, arguments); if (o) { try { check(); paint(); } catch (e) { } } return r; }; g.__dlm = 1; try { W.pfDrawer = g; } catch (e) { } })(0);
setTimeout(paint, 3000);
})();
