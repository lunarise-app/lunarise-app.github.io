/* ===== LunaRise Console — the owner's admin panel, rebuilt from scratch (liquid glass).
   Every section shows its own numbers: Overview, People, Women & Men, Places, Devices, Visits, Growth, Features,
   Visitors, Inbox, Teachers, Announce, Promo codes, System. It talks only to the LunaRise server through the
   owner's checked Google sign-in (window.LRADM_H.adm); nothing here can read the database by itself.
   Each learner's full record (visits, place, device, woman/man) is read once with adm_acct and kept in this
   browser (IndexedDB), then refreshed only for people who were active again. ===== */
(function () {
  'use strict';
  var H = null, A = null, tab = 'overview', timer = 0, busy = false, armed = '', armT = 0;
  var D = { stats: null, dash: null, accts: null, promos: null, vis: null, errs: {} };
  var S = { th: 'dark', rng: 30, q: '', seg: 'all', sx: '', cc: '', sort: 'seen', dir: 0, pn: 60, sel: {}, dr: null, drA: null, plc: 'acc', plcC: '', plcR: '', vq: '', vf: 'all', vn: 60, pf: 'all', pq: '', plan: 365, made: [], madeDays: 0, an: { k: 'update', t: '', b: '', d: 7, pt: '', pb: '' }, reach: null, why: '', cmd: false, cq: '', cmi: 0, lat: 0, last: 0, dtab: 'about' };
  var CH = {};
  var LSG = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSS = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { n = +n || 0; return n.toLocaleString('en-US'); };
  var N = function (v) { v = +v; return isFinite(v) ? v : 0; };
  var pc = function (a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; };
  var sum = function (a) { return a.reduce(function (s, x) { return s + (+x || 0); }, 0); };
  var DAY = 864e5, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var p2 = function (n) { return ('0' + n).slice(-2); };
  function dS(t) { if (!t) return '–'; var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function dT(t) { if (!t) return '–'; var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ', ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function hm(t) { var d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function ago(t) { if (!t) return 'never'; var s = Math.max(0, (Date.now() - t) / 1000); if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; if (s < 86400 * 30) return Math.round(s / 86400) + ' d ago'; return dS(t); }
  function dur(sec) { sec = Math.round(+sec || 0); if (sec < 60) return sec + ' s'; var m = Math.round(sec / 60); if (m < 60) return m + ' min'; var h = Math.floor(m / 60); return h + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); }
  function dk(k) { k = String(k); return +k.slice(6, 8) + ' ' + MON[+k.slice(4, 6) - 1]; }
  function dayLab(t) { var d = new Date(t), n = new Date(), a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), df = Math.round((b - a) / DAY); return df === 0 ? 'Today' : df === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function flag(cc) { if (!/^[A-Z]{2}$/.test(cc || '')) return '🌐'; return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)); }
  var RN = null;
  function cname(cc) { if (!cc || cc === '??' || cc === 'Unknown') return 'Unknown'; try { RN = RN || new Intl.DisplayNames(['en'], { type: 'region' }); return RN.of(cc) || cc; } catch (e) { return cc; } }
  function hue(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function pretty(k) { k = String(k || '').replace(/[-_]+/g, ' ').trim(); return k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Unknown'; }
  function errMsg(e) { var m = String(e && e.message || e); return /not admin/.test(m) ? 'Not allowed: sign in with the owner Google account' : /unknown op/.test(m) ? 'The LunaRise server needs an update for this' : m; }
  function say(m) { if (!A) return; var o = A.querySelector('.x5-toast'); if (o) o.remove(); var t = document.createElement('div'); t.className = 'x5-toast'; t.setAttribute('role', 'status'); t.textContent = m; A.appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, 2600); }

  /* ---------- icons ---------- */
  var IC = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c.6-3.6 3.2-5.4 6.5-5.4s5.9 1.8 6.5 5.4"/><path d="M16 4.8a3.2 3.2 0 0 1 0 6.2M18 14.8c2 .6 3.2 2.2 3.6 5"/>',
    gender: '<circle cx="8.5" cy="9" r="4.2"/><path d="M8.5 13.2V20M6 17h5"/><circle cx="16" cy="14" r="3.6"/><path d="M18.6 11.4L21.5 8.5M19 8.5h2.5V11"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', tablet: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M11 18h2"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.6"/><path d="M2.5 19h19"/>', devices: '<rect x="2.5" y="5" width="13" height="10" rx="1.5"/><path d="M1.5 18.5h15"/><rect x="16.5" y="8" width="5.5" height="11" rx="1.4"/>',
    pulse: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>', trend: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>', mega: '<path d="M3 10v4h4l7 5V5L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/><path d="M14 6v12" stroke-dasharray="2 3"/>', shield: '<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', ref: '<path d="M20 11a8 8 0 1 0-2.3 6M20 4v7h-7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', back: '<path d="M15 5l-7 7 7 7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    door: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'
  };
  var ic = function (n, c) { return '<svg class="x5-i ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };

  /* ---------- colours: one validated categorical order (dark and light steps), women/men keep one colour each ---------- */
  var COL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)'];
  var WOM = 'var(--sw)', MEN = 'var(--sm)', UNK = 'var(--su)';

  /* ---------- learner records: read once, kept in IndexedDB, refreshed when the learner was active again ---------- */
  var P = {}, PQ = { run: 0, done: 0, total: 0, fail: 0, stop: 0 };
  var idb = null;
  function db() {
    if (idb) return idb;
    idb = new Promise(function (res) { try { var r = indexedDB.open('lr_console', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } });
    return idb;
  }
  function pLoad() { return db().then(function (d) { if (!d) return; return new Promise(function (res) { var o = {}, tx = d.transaction('p', 'readonly'), cur = tx.objectStore('p').openCursor(); cur.onsuccess = function () { var c = cur.result; if (c) { if (c.value && c.value.a) { c.value.a = cleanRec(c.value.a); o[c.key] = c.value; } c.continue(); } else { P = Object.assign(o, P); res(); } }; cur.onerror = function () { res(); }; }); }); }
  function pPut(uid, v) { db().then(function (d) { if (!d) return; try { d.transaction('p', 'readwrite').objectStore('p').put(v, uid); } catch (e) { } }); }
  function pClear() { P = {}; db().then(function (d) { if (d) try { d.transaction('p', 'readwrite').objectStore('p').clear(); } catch (e) { } }); }
  function stale(u) { var c = P[u.uid]; if (!c || !c.a) return true; if ((u.t || 0) > (c.ut || 0) + 5 * 60000) return true; return Date.now() - c.t > 12 * 36e5 && Date.now() - (u.t || 0) < 3 * DAY; }
  function calm() { if (!A || S.dr || S.cmd) return false; var e = document.activeElement; return !(e && A.contains(e) && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)); }
  function enrich() {
    if (PQ.run || !H || !D.accts) return;
    var L = (D.accts.users || []).filter(stale).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    if (!L.length) return;
    var run = PQ.id = (PQ.id || 0) + 1;
    PQ.run = 1; PQ.done = 0; PQ.fail = 0; PQ.total = L.length; PQ.stop = 0; var i = 0, last = 0;
    function next() {
      if (PQ.stop || !A || run !== PQ.id) return Promise.resolve();
      var u = L[i++]; if (!u) return Promise.resolve();
      return H.adm('adm_acct', { uid: u.uid }, 30000).then(function (j) {
        if (run !== PQ.id) return; var a = j && j.a; P[u.uid] = { t: Date.now(), ut: u.t || 0, a: a && typeof a === 'object' ? slim(a) : {} }; pPut(u.uid, P[u.uid]); PQ.done++;
      }, function () { PQ.fail++; PQ.done++; }).then(function () {
        if (Date.now() - last > 1500) { last = Date.now(); RCX = null; if (/people|gender|places|devices|visits|overview/.test(tab) && calm()) paint(true); else progress(); }
        return next();
      });
    }
    Promise.all([next(), next(), next(), next()]).then(function () { if (run !== PQ.id) return; PQ.run = 0; RCX = null; if (A) { if (calm()) paint(true); else progress(); if (PQ.done && !PQ.fail) say('All learner profiles are up to date'); } });
  }
  function numArr(a, n) { return Array.isArray(a) ? a.slice(0, n).map(N) : []; }
  function cleanRec(o) {
    if (o.vs && typeof o.vs === 'object') { var v = o.vs; o.vs = { n: N(v.n), f: N(v.f), l: N(v.l), sec: N(v.sec), d: N(v.d), hr: numArr(v.hr, 24), wd: numArr(v.wd, 7), log: Array.isArray(v.log) ? v.log.slice(-40).filter(Array.isArray).map(function (e) { return [N(e[0]), N(e[1]), String(e[2] == null ? '' : e[2]).slice(0, 40)]; }) : [] }; } else delete o.vs;
    if (o.dvc && typeof o.dvc === 'object') { ['dpr', 'mem', 'cpu', 'sw', 'sh'].forEach(function (k) { if (o.dvc[k] != null) o.dvc[k] = N(o.dvc[k]); }); } else delete o.dvc;
    if (o.geo && typeof o.geo === 'object') { o.geo.t = N(o.geo.t); o.geo.pl = Array.isArray(o.geo.pl) ? o.geo.pl.slice(0, 6).filter(Array.isArray).map(function (p) { return [p[0], p[1], p[2], N(p[3]), N(p[4])]; }) : []; if (!/^[A-Z]{2}$/.test(String(o.geo.cc || ''))) o.geo.cc = ''; } else delete o.geo;
    ['xp', 'w', 'st', 'kn', 'gp', 'lc', 'ai'].forEach(function (k) { if (o[k] != null) o[k] = N(o[k]); });
    if (o.fm && typeof o.fm === 'object') o.fm = { n: N(o.fm.n), b: N(o.fm.b) }; else delete o.fm;
    if (o.dw && typeof o.dw === 'object') o.dw = { l: N(o.dw.l) }; else delete o.dw;
    if (o.h && typeof o.h === 'object') { var h = {}; Object.keys(o.h).filter(function (k) { return /^\d{8}$/.test(k); }).forEach(function (k) { h[k] = N(o.h[k]); }); o.h = h; } else delete o.h;
    if (o.sx !== 'f' && o.sx !== 'm') delete o.sx;
    return o;
  }
  function slim(a) { var o = {}; ['sx', 'vs', 'geo', 'dvc', 'src', 'lv', 'tg', 'xp', 'w', 'st', 'kn', 'h', 'gp', 'pro', 'dw', 'fm', 'cr', 'lc', 'ai', 'aid', 'v', 'a', 'r', 'f', 't', 'n', 'g'].forEach(function (k) { if (a[k] != null) o[k] = a[k]; }); return cleanRec(o); }
  function progress() { var el = A && A.querySelector('.x5-sync'); if (el) el.outerHTML = syncChip(); }
  function syncChip() {
    if (!PQ.run) return '<span class="x5-sync"></span>';
    var p = PQ.total ? Math.round(PQ.done / PQ.total * 100) : 0;
    return '<span class="x5-sync on" title="Reading every learner’s record once; after that only active people are refreshed"><i style="--p:' + p + '%"></i>Reading learner profiles ' + fmt(PQ.done) + ' / ' + fmt(PQ.total) + '</span>';
  }

  /* ---------- one place to look up what we know about a learner ---------- */
  function X(u) { var c = P[u.uid]; return (c && c.a) || {}; }
  function sexOf(u) { var s = u.sx || X(u).sx; return s === 'f' || s === 'm' ? s : ''; }
  function sexName(s) { return s === 'f' ? 'Woman' : s === 'm' ? 'Man' : 'Not answered'; }
  function geoOf(u) { var g = X(u).geo, d = u.dev || {}; if (g && g.cc) return { cc: g.cc, rg: g.rg || '', ci: g.ci || d.ct || '', tz: g.tz || d.z || '', pl: g.pl || [], t: g.t }; return { cc: d.cc && d.cc !== '??' ? d.cc : '', rg: '', ci: d.ct || '', tz: d.z || '', pl: [] }; }
  function dvcOf(u) {
    var x = X(u).dvc, d = u.dev || {};
    if (x && x.os) return { ty: x.ty || '', os: x.os, osv: x.osv || '', br: x.br || '', brv: x.brv || '', mk: x.mk || '', md: x.md || '', scr: x.sw ? x.sw + '×' + x.sh : '', dpr: x.dpr, lg: x.lg || d.lg || '', mem: x.mem, cpu: x.cpu, app: x.app || (d.a ? 'android' : 'web'), name: devName(x) };
    return { ty: d.ty || '', os: d.os || '', osv: String(d.osv || '').replace(/^\D+/, ''), br: d.br || '', mk: '', md: d.md || '', scr: d.sc || '', lg: d.lg || '', app: d.a ? 'app' : 'web', name: d.dv || '' };
  }
  function devName(x) { if (x.mk === 'Apple') return x.md || 'Apple'; if (x.mk && x.md) return String(x.md).toLowerCase().indexOf(String(x.mk).toLowerCase()) === 0 ? x.md : x.mk + ' ' + x.md; if (x.md) return x.md; return (x.os || 'Device') + (x.ty === 'computer' ? ' computer' : x.ty ? ' ' + x.ty : ''); }
  function visOf(u) { var v = X(u).vs; return v && v.n ? v : null; }
  function srcOf(u) { return X(u).src || null; }
  function uname(u) { return u.n || (u.g && u.g.n) || 'Learner'; }
  function online(u) { return Date.now() - (u.t || 0) < 240000; }
  function avatar(u, big) { var nm = uname(u); return '<span class="x5-av' + (big ? ' big' : '') + '" style="--h:' + hue(u.uid || nm) + '">' + (u.g && typeof u.g.p === 'string' && /^https:\/\/lh\d\.googleusercontent\.com\//.test(u.g.p) ? '<img src="' + esc(u.g.p) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : esc(nm.charAt(0).toUpperCase())) + (online(u) ? '<i class="on"></i>' : '') + '</span>'; }
  function devIc(ty) { return ty === 'phone' ? 'phone' : ty === 'tablet' ? 'tablet' : 'laptop'; }
  function place(g) { var p = [g.ci, g.rg].filter(Boolean); if (p.length === 2 && p[0] === p[1]) p.pop(); return (g.cc ? flag(g.cc) + ' ' : '') + esc(p.concat(g.cc ? [cname(g.cc)] : []).join(', ') || 'Unknown'); }
  function eng(u) {
    var d = (Date.now() - (u.t || 0)) / DAY, rec = d < 1 ? 40 : d < 3 ? 32 : d < 7 ? 22 : d < 14 ? 12 : d < 30 ? 5 : 0;
    var xp = Math.min(30, Math.log10((u.xp || 0) + 1) * 8), w = Math.min(20, Math.log10((u.w || 0) + 1) * 7), g = Math.min(10, Math.log10((u.gp || 0) + 1) * 4);
    var s = Math.max(0, Math.min(100, Math.round(rec + xp + w + g))), lab, cls;
    if (d > 14 && (u.xp || 0) >= 300) { lab = 'At risk'; cls = 'r'; } else if (s >= 70) { lab = 'Power user'; cls = 'g'; } else if (s >= 45) { lab = 'Active'; cls = 'v'; } else if (s >= 20) { lab = 'Casual'; cls = 'b'; } else { lab = 'Dormant'; cls = ''; }
    return { s: s, lab: lab, cls: cls };
  }
  function ACC() { return (D.accts && D.accts.users) || []; }

  /* ---------- private notes, stars and the owner's own action log (this browser only) ---------- */
  var LOGK = 'lr_a4_log', NOTEK = 'lr_a4_notes', STARK = 'lr_a4_star', NS = { star: {}, note: {} };
  function jget(k, d) { try { return JSON.parse(LSG(k) || 'null') || d; } catch (e) { return d; } }
  function reloadNS() { NS.star = jget(STARK, {}); NS.note = jget(NOTEK, {}); }
  function logA(text, uid) { var l = jget(LOGK, []); l.unshift({ t: Date.now(), x: text, u: uid || '' }); LSS(LOGK, JSON.stringify(l.slice(0, 300))); }
  function nameOf(id) { var u = ACC().filter(function (x) { return x.uid === id; })[0]; return u ? uname(u) : 'a learner'; }

  /* ================= derived numbers ================= */
  var RC = { src: null, v: null };
  function cnt(list, key, cap) {
    var m = {}; list.forEach(function (d) { var k = key(d) || 'Unknown'; var o = m[k] || (m[k] = { k: k, v: 0, g: 0, p: 0 }); o.v++; if (d.r) o.g++; if (d.p > 0) o.p++; });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.v - a.v || (a.k < b.k ? -1 : 1); }).slice(0, cap || 60);
  }
  /* devices: every real device that opened LunaRise (adm_dash) */
  function R() {
    var d = D.dash; if (!d) return null; if (RC.src === d) return RC.v;
    var now = d.now || Date.now(), L = d.devs || [], o = { d: d, now: now, L: L, total: L.length };
    var n = function (f) { var c = 0; for (var i = 0; i < L.length; i++) if (f(L[i])) c++; return c; };
    o.signed = n(function (x) { return x.r; }); o.anon = o.total - o.signed; o.pro = n(function (x) { return x.p > 0; }); o.app = n(function (x) { return x.a; });
    o.online = n(function (x) { return x.t > now - 3e5; }); o.d1 = n(function (x) { return x.t > now - DAY; }); o.d7 = n(function (x) { return x.t > now - 7 * DAY; }); o.d30 = n(function (x) { return x.t > now - 30 * DAY; });
    o.new7 = n(function (x) { return x.f > now - 7 * DAY; }); o.newP7 = n(function (x) { return x.f > now - 14 * DAY && x.f <= now - 7 * DAY; });
    o.su7 = n(function (x) { return x.r && x.f > now - 7 * DAY; }); o.suP7 = n(function (x) { return x.r && x.f > now - 14 * DAY && x.f <= now - 7 * DAY; });
    var old = L.filter(function (x) { return x.f && x.f < now - 7 * DAY; }); o.coh = old.length; o.ret = old.filter(function (x) { return x.t - x.f > DAY; }).length;
    o.days = d.days || []; o.lab = o.days.map(function (k) { return dk(k[0]); });
    var D7 = o.days.slice(-7), P7 = o.days.slice(-14, -7);
    o.vis7 = sum(D7.map(function (x) { return x[2]; })); o.visP7 = sum(P7.map(function (x) { return x[2]; }));
    var tw = sum(D7.map(function (x) { return x[6]; })); o.avg = tw ? Math.round(sum(D7.map(function (x) { return x[5] * x[6]; })) / tw * 10) / 10 : 0;
    var last = o.days[o.days.length - 1] || []; o.today = last[1] || 0; o.todayNew = last[3] || 0; o.todaySu = last[4] || 0; o.todayVis = last[2] || 0;
    o.dev = cnt(L, function (x) { return x.dv; }, 40); o.os = cnt(L, function (x) { return x.os; }, 12); o.br = cnt(L, function (x) { return x.br; }, 12);
    o.osv = cnt(L.filter(function (x) { return x.os; }), function (x) { return x.os + (x.osv ? ' ' + String(x.osv).replace(/^\D+/, '').split('.')[0] : ''); }, 12);
    o.md = cnt(L.filter(function (x) { return x.md; }), function (x) { return x.md; }, 15); o.sc = cnt(L.filter(function (x) { return x.sc; }), function (x) { return x.sc; }, 10);
    o.ty = cnt(L, function (x) { return x.ty; }, 6); o.cc = cnt(L, function (x) { return x.cc && x.cc !== '??' ? x.cc : ''; }, 80); o.lg = cnt(L, function (x) { return String(x.lg || '').toLowerCase().slice(0, 2); }, 12);
    o.ct = cnt(L.filter(function (x) { return x.ct; }), function (x) { return x.ct + '|' + (x.cc || ''); }, 30);
    o.lv = cnt(L.filter(function (x) { return x.l; }), function (x) { return x.l; }, 6).sort(function (a, b) { return a.k < b.k ? -1 : 1; });
    var hrs = new Array(24).fill(0), wk = new Array(7).fill(0); (d.heat || []).forEach(function (r, i) { (r || []).forEach(function (v, h) { hrs[h] += v; wk[i] += v; }); });
    o.hrs = hrs; o.wk = wk; o.heat = d.heat || [];
    RC.src = d; RC.v = o; return o;
  }
  /* learners: signed-up accounts plus what their own records say */
  var RCX = null;
  function RX() {
    if (RCX && RCX.src === D.accts) return RCX;
    var L = ACC(), now = Date.now(), o = { src: D.accts, L: L, total: L.length, f: 0, m: 0, u: 0, known: 0 };
    o.byCc = {}; o.byRg = {}; o.byCi = {}; o.byDev = {}; o.byOs = {}; o.byBr = {}; o.byTy = {}; o.byMk = {}; o.byLv = {}; o.bySrc = {}; o.byApp = {};
    o.hr = new Array(24).fill(0); o.wd = new Array(7).fill(0); o.visits = 0; o.sec = 0; o.withVis = 0; o.sess = []; o.vlist = [];
    var add = function (m, k, s) { if (!k) k = 'Unknown'; var r = m[k] || (m[k] = { k: k, v: 0, f: 0, m: 0 }); r.v++; if (s === 'f') r.f++; else if (s === 'm') r.m++; };
    L.forEach(function (u) {
      var s = sexOf(u), g = geoOf(u), dv = dvcOf(u), v = visOf(u), sr = srcOf(u), x = X(u);
      if (s === 'f') o.f++; else if (s === 'm') o.m++; else o.u++;
      if (P[u.uid]) o.known++;
      add(o.byCc, g.cc, s); if (g.cc) add(o.byRg, g.cc + '|' + (g.rg || 'Unknown region'), s); if (g.cc && g.ci) add(o.byCi, g.cc + '|' + (g.rg || '') + '|' + g.ci, s);
      add(o.byDev, dv.name, s); add(o.byOs, dv.os ? dv.os + (dv.osv ? ' ' + String(dv.osv).split('.')[0] : '') : '', s); add(o.byBr, dv.br, s); add(o.byTy, dv.ty, s); add(o.byMk, dv.mk, s);
      add(o.byLv, u.lv || x.lv || 'No test', s); add(o.byApp, /android|app/.test(dv.app) ? 'Android app' : dv.app === 'installed' ? 'Installed (PWA)' : 'Website', s);
      if (sr && sr.f) add(o.bySrc, sr.f, s);
      if (v) {
        o.withVis++; o.visits += v.n || 0; o.sec += v.sec || 0;
        (v.hr || []).forEach(function (c, i) { o.hr[i] += +c || 0; }); (v.wd || []).forEach(function (c, i) { o.wd[i] += +c || 0; });
        (v.log || []).forEach(function (e) { o.sess.push(+e[1] || 0); o.vlist.push({ t: e[0], s: e[1], src: e[2], u: u }); });
      }
    });
    o.vlist.sort(function (a, b) { return b.t - a.t; });
    var list = function (m) { return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.v - a.v || (a.k < b.k ? -1 : 1); }); };
    ['byCc', 'byRg', 'byCi', 'byDev', 'byOs', 'byBr', 'byTy', 'byMk', 'byLv', 'bySrc', 'byApp'].forEach(function (k) { o[k + 'L'] = list(o[k]); });
    o.new7f = L.filter(function (u) { return now - u.f < 7 * DAY && sexOf(u) === 'f'; }).length; o.new7m = L.filter(function (u) { return now - u.f < 7 * DAY && sexOf(u) === 'm'; }).length;
    RCX = o; return o;
  }

  /* ================= charts (drawn at the real width, with hover read-outs) ================= */
  var TIP = null;
  function niceMax(v) { if (v <= 4) return 4; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function chart(type, spec) { var id = 'c' + Object.keys(CH).length; CH[id] = { type: type, spec: spec }; return '<div class="x5-ch" data-ch="' + id + '" style="height:' + (spec.h || 220) + 'px" role="img" aria-label="' + esc(spec.label || 'Chart') + '"></div>' + (spec.series && spec.series.length > 1 ? legend(spec.series) : ''); }
  function legend(series) { return '<div class="x5-lg">' + series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>'; }
  function drawAll() { if (!A) return; A.querySelectorAll('.x5-ch[data-ch]').forEach(function (el) { var c = CH[el.getAttribute('data-ch')]; if (c) draw(el, c); }); }
  function draw(el, c) {
    var W = Math.max(200, el.clientWidth), Hh = el.clientHeight, sp = c.spec, pad = { l: 38, r: 10, t: 12, b: 26 };
    if (c.type === 'line' || c.type === 'bars') {
      var labs = sp.labels || [], n = labs.length, ser = sp.series, mx = niceMax(Math.max.apply(null, [1].concat(ser.map(function (s) { return Math.max.apply(null, s.v.concat([0])); }))));
      var iw = W - pad.l - pad.r, ih = Hh - pad.t - pad.b, x = function (i) { return pad.l + (c.type === 'bars' ? (i + .5) * iw / Math.max(1, n) : n > 1 ? i * iw / (n - 1) : iw / 2); }, y = function (v) { return pad.t + ih - (v / mx) * ih; };
      var g = '';
      for (var k = 0; k <= 4; k++) { var vv = mx * k / 4, yy = y(vv); g += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (pad.l - 8) + '" y="' + (yy + 4) + '" class="ax" text-anchor="end">' + (vv >= 1000 ? Math.round(vv / 100) / 10 + 'k' : Math.round(vv * 10) / 10) + '</text>'; }
      var step = c.type === 'bars' && n <= 8 ? 1 : Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 54))));
      labs.forEach(function (l, i) { if (i % step === 0 || i === n - 1 && c.type === 'bars') g += '<text x="' + x(i) + '" y="' + (Hh - 8) + '" class="ax" text-anchor="middle">' + esc(l) + '</text>'; });
      if (c.type === 'line') {
        ser.forEach(function (s, si) {
          var pts = s.v.map(function (v, i) { return x(i).toFixed(1) + ',' + y(+v || 0).toFixed(1); });
          if (si === 0 && ser.length <= 2) g += '<path d="M' + pad.l + ',' + y(0) + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + 'Z" fill="' + s.c + '" opacity=".12"/>';
          g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s.c + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
          if (n <= 40) s.v.forEach(function (v, i) { if (i === n - 1) g += '<circle cx="' + x(i) + '" cy="' + y(+v || 0) + '" r="4" fill="' + s.c + '" stroke="var(--pn0)" stroke-width="2"/>'; });
        });
        g += '<line class="xh" x1="0" x2="0" y1="' + pad.t + '" y2="' + (pad.t + ih) + '" style="display:none"/><rect class="hit" x="' + pad.l + '" y="' + pad.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/>';
        c.geo = { x: x, n: n, pad: pad, iw: iw };
      } else {
        var bw = Math.max(3, Math.min(34, iw / Math.max(1, n) - 4)), s0 = ser[0];
        s0.v.forEach(function (v, i) { var yy = y(+v || 0), hh = pad.t + ih - yy; g += '<rect x="' + (x(i) - bw / 2) + '" y="' + yy + '" width="' + bw + '" height="' + Math.max(0, hh) + '" rx="' + Math.min(4, bw / 2) + '" fill="' + s0.c + '"/><rect x="' + (x(i) - iw / n / 2) + '" y="' + pad.t + '" width="' + iw / n + '" height="' + ih + '" fill="transparent" data-tip="' + esc(labs[i] + '|' + s0.n + ': ' + fmt(v)) + '"/>'; });
      }
      el.innerHTML = '<svg width="' + W + '" height="' + Hh + '" viewBox="0 0 ' + W + ' ' + Hh + '">' + g + '</svg>';
      if (c.type === 'line') { var svg = el.firstChild, xh = svg.querySelector('.xh'), hit = svg.querySelector('.hit'); hit.addEventListener('pointermove', function (e) { var r = svg.getBoundingClientRect(), px = e.clientX - r.left, i = Math.max(0, Math.min(n - 1, Math.round((px - pad.l) / (iw / Math.max(1, n - 1))))); xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.style.display = ''; tip(e, '<b>' + esc(labs[i]) + '</b>' + ser.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '<em>' + fmt(s.v[i]) + '</em></span>'; }).join('')); }); hit.addEventListener('pointerleave', function () { xh.style.display = 'none'; untip(); }); }
    } else if (c.type === 'heat') {
      var m = sp.m || [], mxh = Math.max.apply(null, [1].concat(m.map(function (r) { return Math.max.apply(null, (r || []).concat([0])); }))), lw = 34, cw = (W - lw) / 24, chh = (Hh - 20) / 7, hs = '';
      for (var r = 0; r < 7; r++) { hs += '<text x="0" y="' + (r * chh + chh / 2 + 4) + '" class="ax">' + WD[r] + '</text>'; for (var h = 0; h < 24; h++) { var v2 = ((m[r] || [])[h]) || 0, a = v2 ? .15 + .85 * v2 / mxh : .05; hs += '<rect x="' + (lw + h * cw + 1) + '" y="' + (r * chh + 1) + '" width="' + Math.max(1, cw - 2) + '" height="' + Math.max(1, chh - 2) + '" rx="3" fill="var(--s1)" fill-opacity="' + a.toFixed(2) + '" data-tip="' + WD[r] + ' ' + p2(h) + ':00|' + fmt(v2) + ' ' + (sp.unit || 'visits') + '"/>'; } }
      for (var h2 = 0; h2 < 24; h2 += (W < 500 ? 6 : 3)) hs += '<text x="' + (lw + h2 * cw + cw / 2) + '" y="' + (Hh - 4) + '" class="ax" text-anchor="middle">' + p2(h2) + '</text>';
      el.innerHTML = '<svg width="' + W + '" height="' + Hh + '" viewBox="0 0 ' + W + ' ' + Hh + '">' + hs + '</svg>';
    }
  }
  function tip(e, html) { if (!TIP) { TIP = document.createElement('div'); TIP.className = 'x5-tip'; A.appendChild(TIP); } TIP.innerHTML = html; TIP.style.display = 'block'; var w = TIP.offsetWidth, h = TIP.offsetHeight, x = e.clientX + 14, y = e.clientY - h - 12; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y < 8) y = e.clientY + 16; TIP.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function untip() { if (TIP) TIP.style.display = 'none'; }
  function onTipMove(e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { if (!(e.target.classList && e.target.classList.contains('hit'))) untip(); return; } var p = t.getAttribute('data-tip').split('|'); tip(e, '<b>' + esc(p[0]) + '</b>' + (p[1] ? '<span>' + esc(p[1]) + '</span>' : '')); }

  /* small pieces */
  function spark(v, c) { v = (v || []).map(function (x) { return +x || 0; }); if (v.length < 2) return ''; var mx = Math.max.apply(null, v.concat([1])), w = 100, h = 28; return '<svg class="x5-sp" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + v.map(function (x, i) { return (i * w / (v.length - 1)).toFixed(1) + ',' + (h - 2 - x / mx * (h - 4)).toFixed(1); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>'; }
  function kpi(t, icn, col, val, sub, sp) { return '<div class="x5-k" style="--kc:' + col + '"><div class="t"><i>' + ic(icn) + '</i><span>' + t + '</span></div><div class="v">' + val + '</div><div class="d">' + (sub || '') + '</div>' + (sp ? spark(sp, col) : '') + '</div>'; }
  function dlt(cur, prev, what) { if (!prev && !cur) return '<span>no change ' + (what || '') + '</span>'; if (!prev) return '<span class="up">▲ new</span> <span>' + (what || '') + '</span>'; var p = Math.round((cur - prev) / prev * 100); return '<span class="' + (p >= 0 ? 'up' : 'dn') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%</span> <span>' + (what || '') + '</span>'; }
  function donut(items, cap, unit) {
    items = items.filter(function (x) { return x.v > 0; }); var tot = sum(items.map(function (x) { return x.v; })); if (!tot) return '<div class="x5-em">No data yet</div>';
    var r = 42, C = 2 * Math.PI * r, off = 0, arcs = items.map(function (x) { var len = x.v / tot * C, gap = items.length > 1 ? Math.min(2, len / 3) : 0, s = '<circle r="' + r + '" cx="60" cy="60" fill="none" stroke="' + x.c + '" stroke-width="14" stroke-dasharray="' + Math.max(0, len - gap) + ' ' + (C - len + gap) + '" stroke-dashoffset="' + (-off) + '" data-tip="' + esc(x.k + '|' + fmt(x.v) + ' ' + unit + ' · ' + pc(x.v, tot) + '%') + '"/>'; off += len; return s; }).join('');
    return '<div class="x5-dn"><svg viewBox="0 0 120 120" role="img" aria-label="' + esc(cap) + '"><g transform="rotate(-90 60 60)">' + arcs + '</g><text x="60" y="58" text-anchor="middle" class="dv">' + fmt(tot) + '</text><text x="60" y="74" text-anchor="middle" class="ax">' + esc(unit) + '</text></svg><div class="x5-dl">' + items.map(function (x) { return '<div><i style="background:' + x.c + '"></i><span>' + esc(x.k) + '</span><b>' + fmt(x.v) + '</b><em>' + pc(x.v, tot) + '%</em></div>'; }).join('') + '</div></div>';
  }
  function bars(rows, o) {
    o = o || {}; if (!rows.length) return '<div class="x5-em">' + (o.empty || 'No data yet') + '</div>';
    var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    return '<div class="x5-bl">' + rows.map(function (r, i) {
      var split = r.f != null && (r.f || r.m) ? '<i class="fm"><b style="width:' + pc(r.f, r.v) + '%;background:' + WOM + '"></b><b style="width:' + pc(r.m, r.v) + '%;background:' + MEN + '"></b></i>' : '';
      return '<div class="r' + (r.a ? ' cl' : '') + '"' + (r.a ? ' data-a="' + r.a + '" data-v="' + esc(r.av) + '"' : '') + ' data-tip="' + esc(r.k + '|' + fmt(r.v) + (o.unit ? ' ' + o.unit : '') + (r.f != null ? ' · ' + fmt(r.f) + ' women, ' + fmt(r.m) + ' men' : '')) + '"><div class="l">' + (r.pre || '') + '<span>' + esc(r.k) + '</span><b>' + fmt(r.v) + '</b>' + (r.s ? '<em>' + r.s + '</em>' : '') + '</div><div class="t"><i style="width:' + Math.max(2, r.v / mx * 100) + '%;background:' + (r.c || COL[i % 8]) + '"></i></div>' + split + '</div>';
    }).join('') + '</div>';
  }
  function ring(p, label, col) { var r = 34, C = 2 * Math.PI * r; return '<div class="x5-ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + r + '" fill="none" class="tr" stroke-width="9"/><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (C * Math.min(100, p) / 100) + ' ' + C + '" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" class="dv">' + p + '%</text></svg><span>' + label + '</span></div>'; }
  function funnel(steps) { var mx = (steps[0] || [0, 1])[1] || 1; return '<div class="x5-fn">' + steps.map(function (s, i) { return '<div data-tip="' + esc(s[0] + '|' + fmt(s[1]) + ' · ' + pc(s[1], mx) + '% of the first step') + '"><span>' + esc(s[0]) + '</span><i><b style="width:' + Math.max(2, pc(s[1], mx)) + '%;background:' + COL[i % 8] + '"></b></i><em>' + fmt(s[1]) + '</em></div>'; }).join('') + '</div>'; }
  function split(f, m, u) { var t = f + m + u || 1; return '<div class="x5-split" role="img" aria-label="' + f + ' women, ' + m + ' men, ' + u + ' not answered"><i style="width:' + pc(f, t) + '%;background:' + WOM + '" data-tip="Women|' + fmt(f) + ' · ' + pc(f, t) + '%"></i><i style="width:' + pc(m, t) + '%;background:' + MEN + '" data-tip="Men|' + fmt(m) + ' · ' + pc(m, t) + '%"></i><i style="width:' + pc(u, t) + '%;background:' + UNK + '" data-tip="Not answered|' + fmt(u) + ' · ' + pc(u, t) + '%"></i></div>'; }
  function table(cols, rows, cls) { return '<div class="x5-tw"><table class="x5-t ' + (cls || '') + '"><thead><tr>' + cols.map(function (c) { return '<th class="' + (c[1] || '') + '">' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
  function card(cls, title, sub, body, right) { return '<section class="x5-c ' + (cls || '') + '"><header><div><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right || '') + '</header>' + body + '</section>'; }
  function head(t, p, r) { return '<div class="x5-hd"><div><h2>' + t + '</h2><p>' + p + '</p></div><div class="r">' + (r || '') + '</div></div>'; }
  function btn(a, label, o) { o = o || {}; return '<button type="button" class="x5-b' + (o.cls ? ' ' + o.cls : '') + (armed && armed === o.arm ? ' armed' : '') + '" data-a="' + a + '"' + (o.v != null ? ' data-v="' + esc(o.v) + '"' : '') + (o.id != null ? ' data-id="' + esc(o.id) + '"' : '') + (o.dis ? ' disabled' : '') + (o.lab ? ' aria-label="' + esc(o.lab) + '"' : '') + '>' + (o.i ? ic(o.i) : '') + (armed && armed === o.arm ? (o.armTx || 'Tap again to confirm') : label) + '</button>'; }
  function chips(list, cur, act) { return '<div class="x5-chips" role="tablist">' + list.map(function (c) { return '<button type="button" role="tab" aria-selected="' + (cur === c[0]) + '" class="x5-chip' + (cur === c[0] ? ' on' : '') + '" data-a="' + act + '" data-v="' + esc(c[0]) + '">' + c[1] + (c[2] != null ? '<b>' + fmt(c[2]) + '</b>' : '') + '</button>'; }).join('') + '</div>'; }
  function skel(n) { var s = ''; for (var i = 0; i < (n || 4); i++) s += '<div class="x5-sk"></div>'; return '<div class="x5-kg">' + s + '</div><div class="x5-sk tall"></div>'; }
  function needDash() { return D.errs.dash ? '<div class="x5-warn"><b>Could not load the statistics.</b> ' + esc(D.errs.dash) + '</div>' : skel(4); }
  function rng() { return chips([[7, '7 days'], [14, '14 days'], [30, '30 days']].map(function (x) { return [x[0], x[1]]; }), S.rng, 'rng'); }

  /* ================= sections ================= */
  function ovw() {
    var r = R(), x = RX(); if (!r) return head('Overview', 'How LunaRise is doing right now') + needDash();
    var k = S.rng, sl = function (i) { return r.days.slice(-k).map(function (d) { return d[i]; }); }, lab = r.lab.slice(-k), hr = new Date().getHours();
    var nm = ''; try { var me = (window.state && state.user) || {}; nm = String((me.google && me.google.name) || me.first || '').split(/\s+/)[0]; } catch (e) { }
    var ins = [], pk = 0; r.hrs.forEach(function (v, i) { if (v > r.hrs[pk]) pk = i; });
    if (r.hrs[pk]) ins.push('Busiest hour is <b>' + p2(pk) + ':00</b> (Tashkent time).');
    var tc = r.cc.filter(function (c) { return c.k !== 'Unknown'; })[0]; if (tc) ins.push('Most people are in <b>' + flag(tc.k) + ' ' + esc(cname(tc.k)) + '</b> (' + pc(tc.v, r.total) + '% of devices).');
    if (x.f + x.m) ins.push('<b>' + pc(x.f, x.f + x.m) + '%</b> of learners who answered are women, <b>' + pc(x.m, x.f + x.m) + '%</b> men.');
    var tr = x.byRgL.filter(function (z) { return !/Unknown/.test(z.k); })[0]; if (tr) ins.push('Top region: <b>' + esc(tr.k.split('|')[1]) + '</b> with ' + fmt(tr.v) + ' learners.');
    if (r.coh) ins.push('<b>' + pc(r.ret, r.coh) + '%</b> of devices older than a week came back after their first day.');
    if (x.withVis) ins.push('A learner opens LunaRise <b>' + (Math.round(x.visits / x.withVis * 10) / 10) + '</b> times on average and spends <b>' + dur(x.sec / Math.max(1, x.visits)) + '</b> per visit.');
    var hero = '<div class="x5-hero"><div class="big"><small>People who opened LunaRise</small><b>' + fmt(r.total) + '</b><span><i class="live"></i>' + fmt(r.online) + ' online now · ' + fmt(r.today) + ' active today</span></div><div class="hs">' +
      '<div><b>' + fmt(x.total) + '</b><span>signed up</span></div><div><b style="color:' + WOM + '">' + fmt(x.f) + '</b><span>women</span></div><div><b style="color:' + MEN + '">' + fmt(x.m) + '</b><span>men</span></div><div><b>' + pc(r.signed, r.total) + '%</b><span>sign-up rate</span></div></div>' + split(x.f, x.m, x.u) + '</div>';
    var kp = '<div class="x5-kg">' + kpi('Active today', 'bolt', 'var(--s1)', fmt(r.today), '<span>' + fmt(r.todayNew) + ' new · ' + fmt(r.todayVis) + ' visits</span>', r.days.slice(-14).map(function (d) { return d[1]; })) +
      kpi('Active this week', 'users', 'var(--s3)', fmt(r.d7), '<span>' + pc(r.d7, r.total) + '% of everyone</span>') +
      kpi('New people · 7 days', 'plus', 'var(--s2)', fmt(r.new7), dlt(r.new7, r.newP7, 'vs week before'), r.days.slice(-14).map(function (d) { return d[3]; })) +
      kpi('Sign-ups · 7 days', 'check', 'var(--s6)', fmt(r.su7), dlt(r.su7, r.suP7, 'vs week before'), r.days.slice(-14).map(function (d) { return d[4]; })) +
      kpi('Visits · 7 days', 'eye', 'var(--s7)', fmt(r.vis7), dlt(r.vis7, r.visP7, 'vs week before'), r.days.slice(-14).map(function (d) { return d[2]; })) +
      kpi('Time per day', 'clock', 'var(--s4)', r.avg ? r.avg + ' min' : '–', '<span>per active person, 7 days</span>') +
      kpi('PRO', 'crown', 'var(--s4)', fmt(r.pro), '<span>' + pc(r.pro, r.total) + '% of everyone</span>') +
      kpi('Android app', 'phone', 'var(--s5)', fmt(r.app), '<span>' + pc(r.app, r.total) + '% use the app</span>') + '</div>';
    var newest = ACC().slice().sort(function (a, b) { return (b.f || 0) - (a.f || 0); }).slice(0, 6).map(function (u) { var g = geoOf(u), dv = dvcOf(u); return '<button type="button" class="x5-pr" data-a="user" data-id="' + esc(u.uid) + '">' + avatar(u) + '<span class="w"><b>' + esc(uname(u)) + ' ' + sexBadge(sexOf(u)) + '</b><small>' + place(g) + (dv.name ? ' · ' + esc(dv.name) : '') + '</small></span><small>' + ago(u.f) + '</small></button>'; }).join('');
    var feat = (r.d.feat || []).slice(0, 6).map(function (f, i) { return { k: fname(f[0]), v: f[1], c: COL[i % 8] }; });
    var cc = r.cc.filter(function (c) { return c.k !== 'Unknown'; }).slice(0, 6).map(function (c, i) { return { k: cname(c.k), v: c.v, s: pc(c.v, r.total) + '%', c: COL[i % 8], pre: '<span class="x5-fl">' + flag(c.k) + '</span>', a: 'gocc', av: c.k }; });
    return head((hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (nm ? ', ' + esc(nm) : ''), 'Everything important about LunaRise on one page · refreshes by itself', rng() + syncChip()) + hero + kp +
      '<div class="x5-g">' +
      card('s8', 'People per day', 'Active people, brand-new people and sign-ups · Tashkent time', chart('line', { labels: lab, series: [{ n: 'Active', c: 'var(--s1)', v: sl(1) }, { n: 'New', c: 'var(--s2)', v: sl(3) }, { n: 'Signed up', c: 'var(--s3)', v: sl(4) }], h: 240, label: 'People per day' })) +
      card('s4', 'What the numbers say', 'Read from the live data', '<div class="x5-ins">' + (ins.length ? ins.map(function (t) { return '<p>' + t + '</p>'; }).join('') : '<p>Insights appear as people use LunaRise.</p>') + '</div>') +
      card('s4', 'Women and men', 'Learners who answered', donut([{ k: 'Women', v: x.f, c: WOM }, { k: 'Men', v: x.m, c: MEN }, { k: 'Not answered', v: x.u, c: UNK }], 'Women and men', 'learners'), btn('tab', 'Details', { v: 'gender', cls: 'sm' })) +
      card('s4', 'Top countries', 'Where people open LunaRise', bars(cc), btn('tab', 'Places', { v: 'places', cls: 'sm' })) +
      card('s4', 'Most opened', 'Sections people used · 7 days', bars(feat), btn('tab', 'All', { v: 'features', cls: 'sm' })) +
      card('s6', 'Needs attention', 'Worth a look today', alerts()) +
      card('s6', 'Newest learners', 'Who signed up last', '<div class="x5-pl">' + (newest || '<div class="x5-em">' + esc(D.errs.accts || 'No sign-ups yet') + '</div>') + '</div>', btn('tab', 'All people', { v: 'people', cls: 'sm' })) +
      card('s12', 'When people come', 'Each square is one weekday and hour · darker means more · last 14 days, Tashkent time', chart('heat', { m: r.heat, h: 230, label: 'Visits by weekday and hour' })) + '</div>';
  }
  function sexBadge(s) { return s ? '<span class="x5-sx ' + s + '" title="' + sexName(s) + '">' + (s === 'f' ? '♀' : '♂') + '</span>' : ''; }
  function alerts() {
    var out = [], L = ACC(), Pc = (D.promos && D.promos.codes) || [], now = Date.now();
    var fl = L.filter(function (u) { return u.fl && u.fl.length; }).length; if (fl) out.push(['r', fl + (fl === 1 ? ' person needs' : ' people need') + ' a look (unusual activity)', 'seg', 'flag', 'Review']);
    var rk = L.filter(function (u) { return eng(u).lab === 'At risk'; }).length; if (rk) out.push(['y', rk + ' engaged learner' + (rk > 1 ? 's have' : ' has') + ' not come back for 2+ weeks', 'seg', 'risk', 'See who']);
    var nw = L.filter(function (u) { return now - u.f < DAY; }).length; if (nw) out.push(['g', nw + ' new sign-up' + (nw > 1 ? 's' : '') + ' in the last 24 hours', 'seg', 'new7', 'View']);
    var ex = Pc.filter(function (c) { return c.st === 'ready' && c.vu && c.vu > now && c.vu - now < 3 * DAY; }).length; if (ex) out.push(['y', ex + ' unused promo code' + (ex > 1 ? 's expire' : ' expires') + ' within 3 days', 'tab', 'promo', 'Open']);
    var ib = ibCounts(); if (ib.fb + ib.sup) out.push(['b', (ib.fb ? ib.fb + ' new feedback' : '') + (ib.fb && ib.sup ? ' and ' : '') + (ib.sup ? ib.sup + ' support chat' + (ib.sup > 1 ? 's' : '') + ' waiting' : ''), 'tab', 'inbox', 'Open']);
    var er = Object.keys(D.errs); if (er.length) out.push(['r', 'Some data could not load (' + er.join(', ') + ')', 'tab', 'system', 'Details']);
    if (!out.length) out.push(['g', 'All clear. Nothing needs your attention.']);
    return '<div class="x5-al">' + out.map(function (x) { return '<div class="' + x[0] + '"><i></i><span>' + esc(x[1]) + '</span>' + (x[2] ? btn(x[2], x[4], { v: x[3], cls: 'sm' }) : '') + '</div>'; }).join('') + '</div>';
  }

  /* ----- People ----- */
  var SEG = {
    all: ['Everyone', function () { return true; }], online: ['Online', online], new7: ['New 7 days', function (u) { return Date.now() - u.f < 7 * DAY; }], act: ['Active 7 days', function (u) { return Date.now() - u.t < 7 * DAY; }],
    pro: ['PRO', function (u) { return u.pro; }], google: ['Google', function (u) { return !!u.g; }], teach: ['Teachers', function (u) { return u.tch; }], power: ['Power users', function (u) { return eng(u).lab === 'Power user'; }],
    risk: ['At risk', function (u) { return eng(u).lab === 'At risk'; }], flag: ['Needs a look', function (u) { return u.fl && u.fl.length; }], ban: ['Banned', function (u) { return u.ban; }], star: ['★ Starred', function (u) { return !!NS.star[u.uid]; }]
  };
  function pList() {
    var q = S.q.trim().toLowerCase(), f = (SEG[S.seg] || SEG.all)[1];
    var L = ACC().filter(f).filter(function (u) {
      if (S.sx && (S.sx === 'u' ? sexOf(u) : sexOf(u) !== S.sx)) return false;
      var g = geoOf(u); if (S.cc && g.cc !== S.cc) return false;
      if (!q) return true; var dv = dvcOf(u);
      return (uname(u) + ' ' + (u.g ? u.g.e + ' ' + u.g.n : '') + ' ' + u.uid + ' ' + dv.name + ' ' + dv.os + ' ' + dv.br + ' ' + cname(g.cc) + ' ' + g.rg + ' ' + g.ci + ' ' + (NS.note[u.uid] || '')).toLowerCase().indexOf(q) > -1;
    });
    var k = S.sort, dir = S.dir ? -1 : 1, key = { seen: function (u) { return u.t || 0; }, joined: function (u) { return u.f || 0; }, xp: function (u) { return u.xp || 0; }, visits: function (u) { var v = visOf(u); return v ? v.n : 0; }, time: function (u) { var v = visOf(u); return v ? v.sec : 0; }, score: function (u) { return eng(u).s; } }[k];
    return L.sort(k === 'name' ? function (a, b) { return uname(a).localeCompare(uname(b)) * dir; } : function (a, b) { return (key(b) - key(a)) * dir; });
  }
  function people() {
    if (!D.accts) return head('People', 'Everyone who signed up') + (D.errs.accts ? '<div class="x5-warn">' + esc(D.errs.accts) + '</div>' : skel(4));
    var x = RX(), L = ACC(), all = pList(), now = Date.now();
    var kp = '<div class="x5-kg">' + kpi('Learners', 'users', 'var(--s1)', fmt(L.length), '<span>' + fmt(L.filter(SEG.google[1]).length) + ' with Google</span>') + kpi('Women', 'gender', WOM, fmt(x.f), '<span>' + pc(x.f, L.length) + '% of learners</span>') + kpi('Men', 'gender', MEN, fmt(x.m), '<span>' + pc(x.m, L.length) + '% of learners</span>') + kpi('Online now', 'pulse', 'var(--s3)', fmt(L.filter(online).length), '<span>' + fmt(L.filter(function (u) { return now - u.t < DAY; }).length) + ' today</span>') + '</div>';
    var segs = chips(Object.keys(SEG).map(function (k) { return [k, SEG[k][0], L.filter(SEG[k][1]).length]; }), S.seg, 'seg');
    var ccs = x.byCcL.filter(function (c) { return c.k !== 'Unknown'; });
    var filt = '<div class="x5-fr"><label class="x5-se">' + ic('search') + '<input id="x5-q" type="search" placeholder="Search name, e-mail, city, device…" value="' + esc(S.q) + '" autocomplete="off"></label>' +
      '<select class="x5-sel" data-a="sx" aria-label="Woman or man"><option value="">Women and men</option><option value="f"' + (S.sx === 'f' ? ' selected' : '') + '>Women (' + x.f + ')</option><option value="m"' + (S.sx === 'm' ? ' selected' : '') + '>Men (' + x.m + ')</option><option value="u"' + (S.sx === 'u' ? ' selected' : '') + '>Not answered (' + x.u + ')</option></select>' +
      '<select class="x5-sel" data-a="cc" aria-label="Country"><option value="">All countries</option>' + ccs.map(function (c) { return '<option value="' + esc(c.k) + '"' + (S.cc === c.k ? ' selected' : '') + '>' + flag(c.k) + ' ' + esc(cname(c.k)) + ' (' + c.v + ')</option>'; }).join('') + '</select>' +
      '<select class="x5-sel" data-a="sort" aria-label="Sort"><option value="seen"' + (S.sort === 'seen' ? ' selected' : '') + '>Last seen</option><option value="joined"' + (S.sort === 'joined' ? ' selected' : '') + '>Newest</option><option value="visits"' + (S.sort === 'visits' ? ' selected' : '') + '>Most visits</option><option value="time"' + (S.sort === 'time' ? ' selected' : '') + '>Most time</option><option value="xp"' + (S.sort === 'xp' ? ' selected' : '') + '>Most XP</option><option value="score"' + (S.sort === 'score' ? ' selected' : '') + '>Engagement</option><option value="name"' + (S.sort === 'name' ? ' selected' : '') + '>Name</option></select></div>';
    var rows = all.slice(0, S.pn).map(function (u) {
      var g = geoOf(u), dv = dvcOf(u), v = visOf(u), e = eng(u), sel = !!S.sel[u.uid];
      return '<tr class="cl' + (sel ? ' sel' : '') + '" data-a="user" data-id="' + esc(u.uid) + '"><td class="ck"><button type="button" class="x5-cb' + (sel ? ' on' : '') + '" data-a="sel" data-id="' + esc(u.uid) + '" aria-label="Select ' + esc(uname(u)) + '">' + (sel ? ic('check') : '') + '</button></td>' +
        '<td><div class="x5-nm">' + avatar(u) + '<div><b>' + esc(uname(u)) + ' ' + sexBadge(sexOf(u)) + (NS.star[u.uid] ? ' <span class="x5-star">★</span>' : '') + '</b><small>' + esc(u.g ? u.g.e : 'no Google') + '</small></div></div></td>' +
        '<td>' + (g.cc ? '<span class="x5-pl1">' + place(g) + '</span>' : '<span class="mu">–</span>') + '</td>' +
        '<td>' + (dv.name ? '<span class="x5-dv">' + ic(devIc(dv.ty)) + '<span><b>' + esc(dv.name) + '</b><small>' + esc([dv.os + (dv.osv ? ' ' + dv.osv : ''), dv.br].filter(Boolean).join(' · ')) + '</small></span></span>' : '<span class="mu">–</span>') + '</td>' +
        '<td class="r">' + (v ? '<b>' + fmt(v.n) + '</b><small>' + dur(v.sec) + '</small>' : '<span class="mu">–</span>') + '</td>' +
        '<td><span class="x5-tag ' + e.cls + '">' + e.lab + '</span></td><td class="r">' + fmt(u.xp) + '</td><td>' + (online(u) ? '<span class="up">● online</span>' : ago(u.t)) + '</td><td>' + dS(u.f) + '</td>' +
        '<td>' + (u.pro ? '<span class="x5-tag y">PRO</span> ' : '') + (u.tch ? '<span class="x5-tag b">Teacher</span> ' : '') + (u.ban ? '<span class="x5-tag r">Banned</span>' : '') + (u.fl && u.fl.length ? '<span class="x5-tag r">⚠ ' + u.fl.length + '</span>' : '') + '</td></tr>';
    });
    var allSel = all.length && all.slice(0, S.pn).every(function (u) { return S.sel[u.uid]; });
    var tb = rows.length ? table(['<button type="button" class="x5-cb' + (allSel ? ' on' : '') + '" data-a="selall" aria-label="Select all">' + (allSel ? ic('check') : '') + '</button>', 'ck'].length ? [['<button type="button" class="x5-cb' + (allSel ? ' on' : '') + '" data-a="selall" aria-label="Select all">' + (allSel ? ic('check') : '') + '</button>', 'ck'], ['Person'], ['Place'], ['Device'], ['Visits', 'r'], ['Engagement'], ['XP', 'r'], ['Last seen'], ['Joined'], ['Status']] : [], rows, 'ppl') : '<div class="x5-em">Nobody matches.</div>';
    return head('People', fmt(all.length) + ' of ' + fmt(L.length) + ' learners · tap a person for everything about them', syncChip() + btn('csvu', 'Export CSV', { i: 'dl' })) + kp + bulkBar() +
      '<section class="x5-c">' + segs + filt + tb + (all.length > S.pn ? '<div class="x5-more">' + btn('more', 'Show more · ' + fmt(all.length - S.pn) + ' left') + '</div>' : '') + '</section>';
  }
  function bulkBar() {
    var ids = Object.keys(S.sel).filter(function (k) { return S.sel[k]; }); if (!ids.length) return '';
    return '<div class="x5-bulk"><b>' + ids.length + ' selected</b>' + btn('bgift', 'Give 30 days PRO', { v: 30, cls: 'sm', i: 'crown', arm: 'bg30' }) + btn('bgift', 'Give 1 year PRO', { v: 365, cls: 'sm', i: 'crown', arm: 'bg365' }) +
      '<input class="x5-in" id="x5-bm" maxlength="300" placeholder="Message to everyone selected…" value="' + esc(S.bm || '') + '">' + btn('bmsg', 'Send', { cls: 'sm', i: 'send', arm: 'bm' }) + btn('bstar', '★ Star', { cls: 'sm' }) + btn('bcsv', 'Export', { cls: 'sm', i: 'dl' }) + btn('bclr', 'Clear', { cls: 'sm' }) + '</div>';
  }
  function csv(name, hd, rows) {
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var txt = [hd].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\n');
    try { var b = new Blob(['\ufeff' + txt], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 1500); say('Saved ' + name); } catch (e) { cp(txt, 'Copied as text'); }
  }
  function csvPeople(L, name) {
    csv(name, ['Name', 'E-mail', 'Woman/Man', 'Country', 'Region', 'City', 'Device', 'System', 'Browser', 'Type', 'Visits', 'Days visited', 'Time spent (min)', 'First visit', 'Last visit', 'Came from', 'Level', 'XP', 'Words', 'Engagement', 'Joined', 'Last seen', 'PRO', 'Teacher', 'Banned', 'Note'],
      L.map(function (u) { var g = geoOf(u), dv = dvcOf(u), v = visOf(u) || {}, sr = srcOf(u) || {}; return [uname(u), u.g ? u.g.e : '', sexName(sexOf(u)), g.cc ? cname(g.cc) : '', g.rg, g.ci, dv.name, (dv.os + ' ' + (dv.osv || '')).trim(), dv.br, dv.ty, v.n || '', v.d || '', v.sec ? Math.round(v.sec / 60) : '', v.f ? new Date(v.f).toISOString().slice(0, 16).replace('T', ' ') : '', v.l ? new Date(v.l).toISOString().slice(0, 16).replace('T', ' ') : '', sr.f || '', u.lv || '', u.xp, u.w, eng(u).s, u.f ? new Date(u.f).toISOString().slice(0, 10) : '', u.t ? new Date(u.t).toISOString().slice(0, 16).replace('T', ' ') : '', u.pro ? 'yes' : '', u.tch ? 'yes' : '', u.ban ? 'yes' : '', NS.note[u.uid] || '']; }));
  }

  /* ----- one person: everything we know ----- */
  function openUser(id) {
    if (!ACC().some(function (x) { return x.uid === id; })) return;
    armed = ''; clearTimeout(armT); S.dr = id; S.drA = null; S.dtab = 'about'; drawer();
    H.adm('adm_acct', { uid: id }, 30000).then(function (j) { if (j && j.a) { var u = ACC().filter(function (x) { return x.uid === id; })[0]; P[id] = { t: Date.now(), ut: u ? u.t || 0 : 0, a: slim(j.a) }; pPut(id, P[id]); RCX = null; } if (S.dr === id) { S.drA = j || {}; drawer(); } }, function (e) { if (S.dr === id) { S.drA = { err: errMsg(e) }; drawer(); } });
  }
  function kv(k, v) { return '<div><small>' + k + '</small><b>' + (v || '–') + '</b></div>'; }
  function drawer() {
    var el = A.querySelector('.x5-dr'); if (!S.dr) { el.classList.remove('in'); el.setAttribute('aria-hidden', 'true'); untip(); return; }
    var u = ACC().filter(function (x) { return x.uid === S.dr; })[0]; if (!u) return;
    var x = X(u), g = geoOf(u), dv = dvcOf(u), v = visOf(u), sr = srcOf(u), e = eng(u), s = sexOf(u), j = S.drA || {};
    var tabs = chips([['about', 'Overview'], ['visits', 'Visits'], ['place', 'Place & device'], ['learn', 'Learning'], ['act', 'Actions']], S.dtab, 'dtab');
    var body = '';
    if (S.dtab === 'about') {
      body = '<div class="x5-kg sm">' + kpi('Visits', 'door', 'var(--s1)', v ? fmt(v.n) : '–', v ? '<span>on ' + fmt(v.d) + ' different days</span>' : '<span>appears after their next visit</span>') + kpi('Time in LunaRise', 'clock', 'var(--s3)', v ? dur(v.sec) : '–', v && v.n ? '<span>' + dur(v.sec / v.n) + ' per visit</span>' : '') + kpi('Engagement', 'pulse', 'var(--s7)', e.s + '/100', '<span class="x5-tag ' + e.cls + '">' + e.lab + '</span>') + kpi('XP', 'star', 'var(--s4)', fmt(u.xp), '<span>' + fmt(u.w) + ' words saved</span>') + '</div>' +
        '<div class="x5-kv">' + kv('Woman or man', s ? sexBadge(s) + ' ' + sexName(s) : 'Not answered yet') + kv('Lives in', g.cc ? place(g) : '') + kv('Device', dv.name ? esc(dv.name) : '') + kv('Came from', sr ? esc(sr.f || '') + (sr.ref ? ' <small>(' + esc(sr.ref) + ')</small>' : '') : '') + kv('Joined', dS(u.f)) + kv('First visit', v ? dT(v.f) : '') + kv('Last seen', online(u) ? '<span class="up">● online now</span>' : dT(u.t) + ' · ' + ago(u.t)) + kv('Level test', esc(u.lv || x.lv || 'not taken')) + kv('Goal', esc(x.tg || '')) + kv('Google account', u.g ? esc(u.g.e) : 'No') + '</div>' +
        (u.fl && u.fl.length ? '<div class="x5-warn"><b>Needs a look</b><ul>' + u.fl.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' : '') +
        '<h4>Private note</h4><textarea class="x5-in ta" id="x5-note" rows="3" maxlength="500" placeholder="Only you see this. Saved in this browser.">' + esc(NS.note[u.uid] || '') + '</textarea>' +
        '<div class="x5-row">' + btn('star', NS.star[u.uid] ? '★ Starred' : '☆ Star', { id: u.uid, cls: 'sm' }) + (u.g && u.g.e ? btn('copyv', 'Copy e-mail', { v: u.g.e, cls: 'sm', i: 'copy' }) : '') + btn('copyv', 'Copy ID', { v: u.uid, cls: 'sm', i: 'copy' }) + '</div>';
    } else if (S.dtab === 'visits') {
      if (!v) body = '<div class="x5-em">' + (S.drA ? 'No visit log yet. It starts the next time this learner opens the updated LunaRise.' : 'Loading…') + '</div>';
      else {
        var lg = (v.log || []).slice().reverse(), last = '', rows = '';
        lg.forEach(function (z) { var dl = dayLab(z[0]); if (dl !== last) { rows += '<div class="x5-day">' + esc(dl) + '</div>'; last = dl; } rows += '<div class="x5-vr"><b>' + hm(z[0]) + '</b><span>' + (z[1] ? 'stayed ' + dur(z[1]) : 'short visit') + '</span><em>' + esc(z[2] || '') + '</em></div>'; });
        var ph = 0; (v.hr || []).forEach(function (c, i) { if (c > (v.hr[ph] || 0)) ph = i; });
        body = '<div class="x5-kg sm">' + kpi('Visits', 'door', 'var(--s1)', fmt(v.n), '<span>since ' + dS(v.f) + '</span>') + kpi('Days visited', 'clock', 'var(--s3)', fmt(v.d), '<span>' + Math.min(100, pc(v.d, Math.max(1, Math.ceil((Date.now() - (v.f || Date.now())) / DAY)))) + '% of days since joining</span>') + kpi('Usual time', 'sun', 'var(--s4)', p2(ph) + ':00', '<span>their busiest hour</span>') + kpi('Last visit', 'eye', 'var(--s7)', ago(v.l), '<span>' + dT(v.l) + '</span>') + '</div>' +
          '<h4>Hours they visit</h4>' + chart('bars', { labels: (v.hr || []).map(function (_, i) { return p2(i); }), series: [{ n: 'Visits', c: 'var(--s1)', v: v.hr || [] }], h: 150, label: 'Visits by hour' }) +
          '<h4>Weekdays</h4>' + chart('bars', { labels: WD, series: [{ n: 'Visits', c: 'var(--s3)', v: v.wd || [] }], h: 130, label: 'Visits by weekday' }) +
          '<h4>Every visit (latest ' + lg.length + ')</h4><div class="x5-vl">' + rows + '</div>';
      }
    } else if (S.dtab === 'place') {
      var pl = (g.pl || []).map(function (p) { return '<div class="x5-vr"><b>' + place({ ci: p[0], rg: p[1], cc: p[2] }) + '</b><span>first ' + dS(p[3]) + '</span><em>last ' + ago(p[4]) + '</em></div>'; }).join('');
      body = '<h4>Location</h4><div class="x5-kv">' + kv('Country', g.cc ? flag(g.cc) + ' ' + esc(cname(g.cc)) : '') + kv('Region / state', esc(g.rg)) + kv('City', esc(g.ci)) + kv('Time zone', esc(g.tz)) + kv('Updated', g.t ? ago(g.t) : '') + '</div>' + (pl ? '<h4>Places they opened LunaRise from</h4><div class="x5-vl">' + pl + '</div>' : '') +
        '<h4>Device</h4><div class="x5-kv">' + kv('Device', esc(dv.name)) + kv('Maker', esc(dv.mk)) + kv('Model', esc(dv.md)) + kv('Type', esc(pretty(dv.ty))) + kv('System', esc((dv.os || '') + (dv.osv ? ' ' + dv.osv : ''))) + kv('Browser', esc((dv.br || '') + (dv.brv ? ' ' + dv.brv : ''))) + kv('Screen', esc(dv.scr) + (dv.dpr ? ' <small>@' + N(dv.dpr) + 'x</small>' : '')) + kv('Memory', dv.mem ? N(dv.mem) + ' GB' : '') + kv('Processor cores', dv.cpu ? String(N(dv.cpu)) : '') + kv('Language', esc(dv.lg)) + kv('Opens LunaRise in', dv.app === 'android' || dv.app === 'app' ? 'Android app' : dv.app === 'installed' ? 'Installed web app' : 'Browser') + kv('Site version', esc(x.v || (u.dev || {}).v || '')) + '</div>' +
        '<p class="x5-sub">Place comes from the network the device uses (no exact address). It may show a nearby city.</p>';
    } else if (S.dtab === 'learn') {
      var hs = x.h ? Object.keys(x.h).sort().slice(-30) : [];
      body = '<div class="x5-kv">' + kv('Level test', esc(u.lv || x.lv || 'not taken')) + kv('Goal', esc(x.tg || '')) + kv('XP', fmt(u.xp)) + kv('Words saved', fmt(u.w)) + kv('Words known', fmt(x.kn)) + kv('Streak', x.st != null ? fmt(x.st) + ' days' : '') + kv('Game XP', fmt(u.gp)) + kv('Daily words learned', x.dw ? fmt(x.dw.l) : '') + kv('Full mocks', x.fm ? N(x.fm.n) + (x.fm.b ? ' · best band ' + N(x.fm.b) : '') : '') + kv('Today’s plan done', x.lc != null ? N(x.lc) + '%' : '') + kv('AI requests today', x.ai ? fmt(x.ai) : '') + kv('PRO', u.pro ? 'Yes' : 'No') + '</div>' +
        (hs.length > 1 ? '<h4>XP over time</h4>' + chart('line', { labels: hs.map(function (k) { return k.slice(6, 8) + '.' + k.slice(4, 6); }), series: [{ n: 'XP', c: 'var(--s1)', v: hs.map(function (k) { return +x.h[k] || 0; }) }], h: 160, label: 'XP over time' }) : '') +
        (j.joined && j.joined.length ? '<h4>Classes</h4><div class="x5-kv">' + j.joined.map(function (c) { return kv(esc(c.n || c.code), c.sub ? N(c.sub.done) + '/' + N(c.hw) + ' homework' + (c.sub.avg != null ? ' · avg ' + N(c.sub.avg) + '%' : '') : ''); }).join('') + '</div>' : '');
    } else {
      body = '<h4>PRO</h4><div class="x5-row">' + [[7, '7 days'], [30, '1 month'], [90, '3 months'], [365, '1 year']].map(function (p) { return btn('gift', 'Give ' + p[1], { v: p[0], cls: 'sm', i: 'crown' }); }).join('') + (u.pro ? btn('unpro', 'Remove PRO', { cls: 'sm', arm: 'unpro' }) : '') + '</div>' +
        '<h4>Message</h4><div class="x5-row nw"><input class="x5-in" id="x5-msg" maxlength="300" placeholder="They see it next time they open LunaRise">' + btn('msg', 'Send', { cls: 'sm pri', i: 'send' }) + '</div>' +
        '<h4>Game XP</h4><div class="x5-row nw"><input class="x5-in" id="x5-gp" type="number" min="0" placeholder="Set game XP to…">' + btn('setxp', 'Set', { cls: 'sm' }) + '</div>' +
        '<h4>Account</h4>' + (u.ban ? '' : '<input class="x5-in" id="x5-why" maxlength="200" placeholder="Reason shown to the learner if you block" value="' + esc(S.why) + '">') + '<div class="x5-row">' + btn(u.ban ? 'unban' : 'ban', u.ban ? 'Unblock' : 'Block', { cls: 'sm bad', arm: 'ban' }) + btn('reset', 'Reset progress', { cls: 'sm bad', arm: 'reset', armTx: 'Tap again: all progress is erased' }) + '</div>' + trail(u);
    }
    var ob = el.querySelector('.x5-db'), osc = ob && el.getAttribute('data-k') === S.dr + '|' + S.dtab ? ob.scrollTop : 0; el.setAttribute('data-k', S.dr + '|' + S.dtab);
    var ae = document.activeElement, aid = ae && el.contains(ae) && ae.id, apos = ae && ae.selectionStart;
    el.innerHTML = '<div class="x5-dp" role="dialog" aria-modal="true" aria-label="' + esc(uname(u)) + '"><div class="x5-dh">' + avatar(u, 1) + '<div class="w"><h3>' + esc(uname(u)) + ' ' + sexBadge(s) + '</h3><p>' + (g.cc ? place(g) : esc(u.g ? u.g.e : 'No Google account')) + '</p><div class="x5-row">' + (online(u) ? '<span class="x5-tag g">online</span>' : '') + (u.pro ? '<span class="x5-tag y">PRO</span>' : '') + (u.tch ? '<span class="x5-tag b">Teacher</span>' : '') + (u.ban ? '<span class="x5-tag r">Blocked</span>' : '') + '<span class="x5-tag ' + e.cls + '">' + e.lab + '</span></div></div>' + btn('dclose', '', { i: 'x', cls: 'ic', lab: 'Close' }) + '</div>' + tabs +
      (S.drA && S.drA.err ? '<div class="x5-warn">Could not load the full record: ' + esc(S.drA.err) + '</div>' : '') + '<div class="x5-db">' + body + '</div></div>';
    el.classList.add('in'); el.setAttribute('aria-hidden', 'false'); drawAll();
    var nb2 = el.querySelector('.x5-db'); if (nb2) nb2.scrollTop = osc; if (aid) { var fe = el.querySelector('#' + aid); if (fe) { fe.focus(); try { fe.setSelectionRange(apos, apos); } catch (x) { } } }
  }
  function trail(u) { var L = jget(LOGK, []).filter(function (l) { return l.u === u.uid; }).slice(0, 8); if (!L.length) return ''; return '<h4>What you did</h4><div class="x5-vl">' + L.map(function (l) { return '<div class="x5-vr"><b>' + esc(l.x) + '</b><em>' + dT(l.t) + '</em></div>'; }).join('') + '</div>'; }

  /* ----- Women & men ----- */
  function gender() {
    if (!D.accts) return head('Women & men', 'Who learns with LunaRise') + skel(4);
    var x = RX(), ans = x.f + x.m, L = ACC();
    var byKey = function (m, cap, lab) { return m.filter(function (r) { return r.k !== 'Unknown' && (r.f + r.m); }).slice(0, cap || 10).map(function (r) { return { k: lab ? lab(r.k) : r.k, v: r.v, f: r.f, m: r.m, c: 'var(--s7)' }; }); };
    var trend = function () { var days = 30, lab = [], f = [], m = [], now = new Date(); now.setHours(0, 0, 0, 0); for (var i = days - 1; i >= 0; i--) { var a = now.getTime() - i * DAY, b = a + DAY; lab.push(dS(a).replace(/ \d{4}$/, '')); f.push(L.filter(function (u) { return u.f >= a && u.f < b && sexOf(u) === 'f'; }).length); m.push(L.filter(function (u) { return u.f >= a && u.f < b && sexOf(u) === 'm'; }).length); } return chart('line', { labels: lab, series: [{ n: 'Women', c: WOM, v: f }, { n: 'Men', c: MEN, v: m }], h: 220, label: 'New women and men per day' }); };
    var avg = function (s) { var A2 = L.filter(function (u) { return sexOf(u) === s; }); if (!A2.length) return null; var vv = A2.map(visOf).filter(Boolean); return { n: A2.length, xp: Math.round(sum(A2.map(function (u) { return u.xp || 0; })) / A2.length), w: Math.round(sum(A2.map(function (u) { return u.w || 0; })) / A2.length), vis: vv.length ? Math.round(sum(vv.map(function (z) { return z.n; })) / vv.length * 10) / 10 : 0, sec: vv.length ? sum(vv.map(function (z) { return z.sec; })) / Math.max(1, sum(vv.map(function (z) { return z.n; }))) : 0, pro: A2.filter(function (u) { return u.pro; }).length, act: A2.filter(function (u) { return Date.now() - u.t < 7 * DAY; }).length }; };
    var af = avg('f'), am = avg('m');
    var cmp = function (lab, a, b, f2) { return '<tr><td>' + lab + '</td><td class="r">' + (a ? f2(a) : '–') + '</td><td class="r">' + (b ? f2(b) : '–') + '</td></tr>'; };
    return head('Women & men', fmt(ans) + ' of ' + fmt(L.length) + ' learners answered · asked at sign-up, before the level test', syncChip()) +
      '<div class="x5-kg">' + kpi('Women', 'gender', WOM, fmt(x.f), '<span>' + pc(x.f, ans) + '% of those who answered</span>') + kpi('Men', 'gender', MEN, fmt(x.m), '<span>' + pc(x.m, ans) + '% of those who answered</span>') + kpi('Not answered', 'users', UNK, fmt(x.u), '<span>older accounts are asked once</span>') + kpi('New this week', 'plus', 'var(--s3)', fmt(x.new7f + x.new7m), '<span>' + fmt(x.new7f) + ' women · ' + fmt(x.new7m) + ' men</span>') + '</div>' +
      '<div class="x5-g">' + card('s5', 'The split', 'Every learner', donut([{ k: 'Women', v: x.f, c: WOM }, { k: 'Men', v: x.m, c: MEN }, { k: 'Not answered', v: x.u, c: UNK }], 'Women and men', 'learners')) +
      card('s7', 'Women and men side by side', 'Averages per learner', table([['Average'], ['<span style="color:' + WOM + '">Women</span>', 'r'], ['<span style="color:' + MEN + '">Men</span>', 'r']], [cmp('Learners', af, am, function (z) { return fmt(z.n); }), cmp('Active this week', af, am, function (z) { return fmt(z.act) + ' (' + pc(z.act, z.n) + '%)'; }), cmp('Visits per learner', af, am, function (z) { return z.vis; }), cmp('Time per visit', af, am, function (z) { return dur(z.sec); }), cmp('XP per learner', af, am, function (z) { return fmt(z.xp); }), cmp('Words saved', af, am, function (z) { return fmt(z.w); }), cmp('PRO', af, am, function (z) { return fmt(z.pro) + ' (' + pc(z.pro, z.n) + '%)'; })])) +
      card('s12', 'New women and men per day', 'Last 30 days, by sign-up date', trend()) +
      card('s6', 'By country', 'Bar = learners · pink/blue strip = women/men', bars(byKey(x.byCcL, 10, function (k) { return flag(k) + ' ' + cname(k); }))) +
      card('s6', 'By region', 'Top regions and states', bars(byKey(x.byRgL, 10, function (k) { var p = k.split('|'); return flag(p[0]) + ' ' + p[1]; }))) +
      card('s6', 'By English level', 'Placement test result', bars(byKey(x.byLvL, 8))) +
      card('s6', 'By device', 'What women and men use', bars(byKey(x.byDevL, 8))) +
      card('s6', 'By type', 'Phone, tablet or computer', bars(byKey(x.byTyL, 4, pretty))) +
      card('s6', 'By how they came', 'First visit source', bars(byKey(x.bySrcL, 8))) + '</div>';
  }

  /* ----- Places ----- */
  function places() {
    var x = RX(), r = R(), w = S.plc;
    var seg = chips([['acc', 'Learners (country, region, city)'], ['dev', 'All devices (country, city)']], w, 'plc');
    if (w === 'dev') {
      if (!r) return head('Places', 'Where people open LunaRise from') + seg + needDash();
      var ccs = r.cc.filter(function (c) { return c.k !== 'Unknown'; }), unk = r.total - sum(ccs.map(function (c) { return c.v; }));
      return head('Places', fmt(r.total - unk) + ' of ' + fmt(r.total) + ' devices located', seg) + '<div class="x5-kg">' + kpi('Countries', 'globe', 'var(--s1)', fmt(ccs.length), '<span>with at least one device</span>') + kpi('Cities', 'pin', 'var(--s3)', fmt(r.ct.length), '<span>top 30 shown</span>') + kpi('Top country', 'flag', 'var(--s2)', ccs[0] ? flag(ccs[0].k) + ' ' + esc(cname(ccs[0].k)) : '–', ccs[0] ? '<span>' + pc(ccs[0].v, r.total) + '% of devices</span>' : '') + kpi('Not located yet', 'eye', UNK, fmt(unk), '<span>older visits</span>') + '</div>' +
        '<div class="x5-g">' + card('s7', 'Countries', 'Devices, signed up and PRO', table([['Country'], ['Devices', 'r'], ['Share', 'r'], ['Signed up', 'r'], ['PRO', 'r']], ccs.slice(0, 40).map(function (c) { return '<tr><td><span class="x5-fl">' + flag(c.k) + '</span> <b>' + esc(cname(c.k)) + '</b></td><td class="r">' + fmt(c.v) + '</td><td class="r">' + pc(c.v, r.total) + '%</td><td class="r">' + fmt(c.g) + '</td><td class="r">' + fmt(c.p) + '</td></tr>'; }))) +
        card('s5', 'Cities', 'From the network location', bars(r.ct.slice(0, 15).map(function (c, i) { var p = c.k.split('|'); return { k: p[0], v: c.v, pre: '<span class="x5-fl">' + flag(p[1]) + '</span>', c: COL[i % 8] }; }))) + '</div>';
    }
    if (!D.accts) return head('Places', 'Where learners live') + seg + skel(4);
    var cc = S.plcC, rg = S.plcR, crumbs = '<div class="x5-crumb"><button type="button" data-a="plcC" data-v="">All countries</button>' + (cc ? ' › <button type="button" data-a="plcR" data-v="">' + flag(cc) + ' ' + esc(cname(cc)) + '</button>' : '') + (rg ? ' › <b>' + esc(rg) + '</b>' : '') + '</div>';
    var tot = x.total, rows, title, sub;
    if (!cc) { rows = x.byCcL.filter(function (c) { return c.k !== 'Unknown'; }).map(function (c) { return { k: cname(c.k), pre: '<span class="x5-fl">' + flag(c.k) + '</span>', v: c.v, f: c.f, m: c.m, a: 'plcC', av: c.k, s: pc(c.v, tot) + '%', c: 'var(--s1)' }; }); title = 'Countries'; sub = 'Tap a country to see its regions'; }
    else if (!rg) { rows = x.byRgL.filter(function (c) { return c.k.indexOf(cc + '|') === 0; }).map(function (c) { var n = c.k.split('|')[1]; return { k: n, v: c.v, f: c.f, m: c.m, a: 'plcR', av: n, c: 'var(--s3)' }; }); title = 'Regions in ' + esc(cname(cc)); sub = 'Tap a region to see its cities'; }
    else { rows = x.byCiL.filter(function (c) { var p = c.k.split('|'); return p[0] === cc && (p[1] || 'Unknown region') === rg; }).map(function (c) { return { k: c.k.split('|')[2], v: c.v, f: c.f, m: c.m, c: 'var(--s2)' }; }); title = 'Cities in ' + esc(rg); sub = 'Learners per city'; }
    var who = ACC().filter(function (u) { var g = geoOf(u); return cc && g.cc === cc && (!rg || (g.rg || 'Unknown region') === rg); }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, 30);
    var located = x.byCcL.filter(function (c) { return c.k !== 'Unknown'; }), regions = x.byRgL.filter(function (c) { return !/\|Unknown region$/.test(c.k); });
    return head('Places', fmt(sum(located.map(function (c) { return c.v; }))) + ' of ' + fmt(tot) + ' learners located · country → region → city', seg + syncChip()) +
      '<div class="x5-kg">' + kpi('Countries', 'globe', 'var(--s1)', fmt(located.length), '<span>learners live in</span>') + kpi('Regions / states', 'pin', 'var(--s3)', fmt(regions.length), '<span>' + (regions[0] ? 'top: ' + esc(regions[0].k.split('|')[1]) : 'appear after visits') + '</span>') + kpi('Cities', 'pin', 'var(--s2)', fmt(x.byCiL.length), '<span>' + (x.byCiL[0] ? 'top: ' + esc(x.byCiL[0].k.split('|')[2]) : '') + '</span>') + kpi('Top country', 'flag', 'var(--s6)', located[0] ? flag(located[0].k) + ' ' + esc(cname(located[0].k)) : '–', located[0] ? '<span>' + pc(located[0].v, tot) + '% of learners</span>' : '') + '</div>' +
      '<div class="x5-g">' + card('s7', title, sub, crumbs + bars(rows, { unit: 'learners', empty: 'Places appear as learners open the updated LunaRise.' })) +
      card('s5', cc ? 'Learners here' : 'Top cities', cc ? 'Most recently active first' : 'All countries', cc ? '<div class="x5-pl">' + (who.map(function (u) { return '<button type="button" class="x5-pr" data-a="user" data-id="' + esc(u.uid) + '">' + avatar(u) + '<span class="w"><b>' + esc(uname(u)) + ' ' + sexBadge(sexOf(u)) + '</b><small>' + place(geoOf(u)) + '</small></span><small>' + ago(u.t) + '</small></button>'; }).join('') || '<div class="x5-em">Nobody yet</div>') + '</div>' : bars(x.byCiL.slice(0, 12).map(function (c, i) { var p = c.k.split('|'); return { k: p[2] + (p[1] && p[1] !== p[2] ? ', ' + p[1] : ''), v: c.v, f: c.f, m: c.m, pre: '<span class="x5-fl">' + flag(p[0]) + '</span>', c: COL[i % 8] }; }))) + '</div>';
  }

  /* ----- Devices ----- */
  function devices() {
    var r = R(), x = RX(); if (!r) return head('Devices', 'What people open LunaRise on') + needDash();
    var LGN = { uz: 'Uzbek', ru: 'Russian', en: 'English', tr: 'Turkish', kk: 'Kazakh', ky: 'Kyrgyz', tg: 'Tajik', ar: 'Arabic', fa: 'Persian', uk: 'Ukrainian', de: 'German', fr: 'French', es: 'Spanish', zh: 'Chinese', ko: 'Korean', hi: 'Hindi' };
    var rows = function (a, cap, lab) { return a.slice(0, cap || 8).map(function (z, i) { return { k: lab ? lab(z.k) : z.k, v: z.v, s: pc(z.v, r.total) + '%', c: COL[i % 8] }; }); };
    var ty = function (k) { var a = r.ty.filter(function (z) { return z.k === k; })[0]; return a ? a.v : 0; };
    return head('Devices', fmt(r.total) + ' real devices · phones, tablets and computers', btn('csvdev', 'Export CSV', { i: 'dl' })) +
      '<div class="x5-kg">' + kpi('Phones', 'phone', 'var(--s1)', fmt(ty('phone')), '<span>' + pc(ty('phone'), r.total) + '% of devices</span>') + kpi('Tablets', 'tablet', 'var(--s3)', fmt(ty('tablet')), '<span>' + pc(ty('tablet'), r.total) + '%</span>') + kpi('Computers', 'laptop', 'var(--s2)', fmt(ty('laptop') + ty('computer') + ty('desktop')), '<span>' + pc(ty('laptop') + ty('computer') + ty('desktop'), r.total) + '%</span>') + kpi('Android app', 'devices', 'var(--s6)', fmt(r.app), '<span>' + pc(r.app, r.total) + '% use the app</span>') + '</div>' +
      '<div class="x5-g">' + card('s5', 'Device type', 'Phone, tablet or computer', donut(r.ty.map(function (z, i) { return { k: pretty(z.k), v: z.v, c: COL[i] }; }), 'Device type', 'devices')) +
      card('s7', 'Top devices', 'Devices, how many signed up, how many have PRO', table([['Device'], ['Devices', 'r'], ['Share', 'r'], ['Signed up', 'r'], ['PRO', 'r']], r.dev.slice(0, 14).map(function (z) { return '<tr><td><b>' + esc(z.k) + '</b></td><td class="r">' + fmt(z.v) + '</td><td class="r">' + pc(z.v, r.total) + '%</td><td class="r">' + fmt(z.g) + '</td><td class="r">' + fmt(z.p) + '</td></tr>'; }))) +
      card('s4', 'Operating system', '', bars(rows(r.os))) + card('s4', 'System version', '', bars(rows(r.osv))) + card('s4', 'Browser', '', bars(rows(r.br))) +
      card('s4', 'Phone models', 'Exact model codes', bars(rows(r.md, 10))) + card('s4', 'Screen sizes', '', bars(rows(r.sc))) + card('s4', 'Device language', '', bars(rows(r.lg, 8, function (k) { return LGN[k] || (k === 'Unknown' ? k : k.toUpperCase()); }))) +
      card('s6', 'Learners’ phone makers', 'From signed-up learners’ own records', bars(x.byMkL.filter(function (z) { return z.k !== 'Unknown'; }).slice(0, 8).map(function (z, i) { return { k: z.k, v: z.v, f: z.f, m: z.m, c: COL[i % 8] }; }), { empty: 'Appears after learners open the updated LunaRise' })) +
      card('s6', 'How learners open LunaRise', 'App, installed web app or browser', bars(x.byAppL.map(function (z, i) { return { k: z.k, v: z.v, f: z.f, m: z.m, c: COL[i % 8] }; }))) + '</div>';
  }

  /* ----- Visits ----- */
  function visits() {
    var r = R(), x = RX(); if (!r) return head('Visits', 'How often and when people come') + needDash();
    var k = S.rng, lab = r.lab.slice(-k), vis = r.days.slice(-k).map(function (d) { return d[2]; });
    var ses = x.sess, bk = [['< 1 min', 0, 60], ['1–5 min', 60, 300], ['5–15 min', 300, 900], ['15–30 min', 900, 1800], ['30–60 min', 1800, 3600], ['1 h +', 3600, 1e9]].map(function (b) { return [b[0], ses.filter(function (s) { return s >= b[1] && s < b[2]; }).length]; });
    var freq = ACC().filter(visOf).sort(function (a, b) { return visOf(b).n - visOf(a).n; }).slice(0, 10);
    var feed = x.vlist.slice(0, 40), last = '', fh = '';
    feed.forEach(function (z) { var dl = dayLab(z.t); if (dl !== last) { fh += '<div class="x5-day">' + esc(dl) + '</div>'; last = dl; } fh += '<button type="button" class="x5-vr cl" data-a="user" data-id="' + esc(z.u.uid) + '"><b>' + hm(z.t) + '</b><span>' + esc(uname(z.u)) + ' ' + sexBadge(sexOf(z.u)) + '</span><em>' + (z.s ? dur(z.s) : 'short') + ' · ' + esc(z.src || '') + '</em></button>'; });
    var pk = 0; x.hr.forEach(function (v, i) { if (v > x.hr[pk]) pk = i; });
    return head('Visits', 'How often, when and how long people use LunaRise', rng() + syncChip()) +
      '<div class="x5-kg">' + kpi('Visits today', 'eye', 'var(--s1)', fmt(r.todayVis), '<span>' + fmt(r.today) + ' people</span>', r.days.slice(-14).map(function (d) { return d[2]; })) + kpi('Visits · 7 days', 'door', 'var(--s3)', fmt(r.vis7), dlt(r.vis7, r.visP7, 'vs week before')) + kpi('Visits per learner', 'users', 'var(--s7)', x.withVis ? String(Math.round(x.visits / x.withVis * 10) / 10) : '–', '<span>' + fmt(x.visits) + ' visits by ' + fmt(x.withVis) + ' learners</span>') + kpi('Time per visit', 'clock', 'var(--s4)', x.visits ? dur(x.sec / x.visits) : '–', '<span>' + (x.sec ? dur(x.sec) + ' in total' : 'learners’ records') + '</span>') + '</div>' +
      '<div class="x5-g">' + card('s8', 'Visits per day', 'Every time someone opens LunaRise', chart('line', { labels: lab, series: [{ n: 'Visits', c: 'var(--s1)', v: vis }, { n: 'People', c: 'var(--s3)', v: r.days.slice(-k).map(function (d) { return d[1]; }) }], h: 240, label: 'Visits per day' })) +
      card('s4', 'How long a visit lasts', 'Learners’ last visits', chart('bars', { labels: bk.map(function (b) { return b[0]; }), series: [{ n: 'Visits', c: 'var(--s7)', v: bk.map(function (b) { return b[1]; }) }], h: 240, label: 'Visit length' })) +
      card('s6', 'Hours', 'All devices · last 14 days · Tashkent time', chart('bars', { labels: r.hrs.map(function (_, i) { return p2(i); }), series: [{ n: 'Visits', c: 'var(--s1)', v: r.hrs }], h: 200, label: 'Visits by hour' })) +
      card('s6', 'Weekdays', 'All devices · last 14 days', chart('bars', { labels: WD, series: [{ n: 'Visits', c: 'var(--s3)', v: r.wk }], h: 200, label: 'Visits by weekday' })) +
      card('s4', 'How they came', 'First visit of each learner', bars(x.bySrcL.slice(0, 8).map(function (z, i) { return { k: z.k, v: z.v, f: z.f, m: z.m, c: COL[i % 8] }; }), { empty: 'Appears after learners open the updated LunaRise' })) +
      card('s4', 'Learners’ favourite hour', 'From their own visit logs', x.withVis ? '<div class="x5-bigstat"><b>' + p2(pk) + ':00</b><span>most visits start in this hour (their local time)</span></div>' + chart('bars', { labels: x.hr.map(function (_, i) { return p2(i); }), series: [{ n: 'Visits', c: 'var(--s4)', v: x.hr }], h: 140, label: 'Learner visits by hour' }) : '<div class="x5-em">Appears after learners open the updated LunaRise</div>') +
      card('s4', 'Most frequent visitors', 'Learners who come most often', '<div class="x5-pl">' + (freq.map(function (u, i) { var v = visOf(u); return '<button type="button" class="x5-pr" data-a="user" data-id="' + esc(u.uid) + '"><span class="x5-rk">' + (i + 1) + '</span>' + avatar(u) + '<span class="w"><b>' + esc(uname(u)) + '</b><small>' + fmt(v.n) + ' visits · ' + dur(v.sec) + '</small></span></button>'; }).join('') || '<div class="x5-em">No visit logs yet</div>') + '</div>') +
      card('s12', 'Latest visits', 'Who opened LunaRise, when, for how long, and how they came', fh ? '<div class="x5-vl tall">' + fh + '</div>' : '<div class="x5-em">Visit logs appear as learners open the updated LunaRise.</div>') + '</div>';
  }

  /* ----- Growth ----- */
  function growth() {
    var r = R(); if (!r) return head('Growth', 'Sign-ups and who comes back') + needDash();
    var k = S.rng, lab = r.lab.slice(-k), sl = function (i) { return r.days.slice(-k).map(function (d) { return d[i]; }); };
    var cum = [], c = r.total; for (var i = r.days.length - 1; i >= 0; i--) { cum[i] = c; c -= r.days[i][3] || 0; } cum = cum.slice(-k);
    var wk = function (n, a, b) { return '<tr><td><b>' + n + '</b></td><td class="r">' + fmt(a) + '</td><td class="r">' + fmt(b) + '</td><td class="r">' + (b ? '<span class="' + (a >= b ? 'up">▲ ' : 'dn">▼ ') + Math.abs(Math.round((a - b) / b * 100)) + '%</span>' : '–') + '</td></tr>'; };
    return head('Growth', 'New people, sign-ups and how many stay', rng()) +
      '<div class="x5-kg">' + kpi('Everyone', 'users', 'var(--s1)', fmt(r.total), '<span>devices that ever opened LunaRise</span>', cum) + kpi('New · 7 days', 'plus', 'var(--s2)', fmt(r.new7), dlt(r.new7, r.newP7, 'vs week before')) + kpi('Sign-ups · 7 days', 'check', 'var(--s3)', fmt(r.su7), dlt(r.su7, r.suP7, 'vs week before')) + kpi('Came back', 'route', 'var(--s7)', (r.coh ? pc(r.ret, r.coh) : 0) + '%', '<span>of devices older than a week</span>') + '</div>' +
      '<div class="x5-g">' + card('s8', 'New people and sign-ups', 'By the day a device first opened LunaRise', chart('line', { labels: lab, series: [{ n: 'New people', c: 'var(--s2)', v: sl(3) }, { n: 'Signed up', c: 'var(--s3)', v: sl(4) }], h: 240, label: 'New people and sign-ups' })) +
      card('s4', 'Who stays', '', '<div class="x5-rings">' + ring(r.coh ? pc(r.ret, r.coh) : 0, 'came back after day 1', 'var(--s3)') + ring(pc(r.d7, r.total), 'active in 7 days', 'var(--s1)') + ring(r.d30 ? pc(r.today, r.d30) : 0, 'daily ÷ monthly', 'var(--s7)') + '</div>') +
      card('s7', 'Total people', 'Growing day by day', chart('line', { labels: lab, series: [{ n: 'Total', c: 'var(--s6)', v: cum }], h: 220, label: 'Total people' })) +
      card('s5', 'Journey', 'From first visit to PRO', funnel([['Opened LunaRise', r.total], ['Came back later', r.L.filter(function (z) { return z.f && z.t - z.f > DAY; }).length], ['Signed up', r.signed], ['Uses the app', r.app], ['Has PRO', r.pro]])) +
      card('s6', 'This week vs last week', '', table([['Metric'], ['This week', 'r'], ['Last week', 'r'], ['Change', 'r']], [wk('New people', r.new7, r.newP7), wk('Sign-ups', r.su7, r.suP7), wk('Visits', r.vis7, r.visP7)])) +
      card('s6', 'English level', 'Placement test results', bars(r.lv.map(function (z, i) { return { k: z.k, v: z.v, c: COL[i % 8] }; }), { empty: 'No level tests yet' })) + '</div>';
  }

  /* ----- Features ----- */
  var FN = { dashboard: 'Hub', certificates: 'Exams', dictionary: 'Dictionary', grammar: 'Grammar', games: 'Games', chess: 'Chess', reading: 'Reading Lab', 'ai-chat': 'AI Tutor', profile: 'Profile', movies: 'Movies', club: 'Speaking Club', listening: 'Listening', mentors: 'Mentors', books: 'Moon Library', premium: 'PRO' };
  function fname(f) { return FN[f] || pretty(f); }
  function features() {
    var r = R(); if (!r) return head('Features', 'What people open') + needDash();
    var ft = r.d.feat || [], tot = sum(ft.map(function (f) { return f[1]; }));
    return head('Features', 'Which parts of LunaRise people open · last 7 days') +
      '<div class="x5-kg">' + kpi('Sections opened', 'grid', 'var(--s1)', fmt(tot), '<span>page views · 7 days</span>') + kpi('Most used', 'star', 'var(--s4)', ft[0] ? esc(fname(ft[0][0])) : '–', ft[0] ? '<span>' + pc(ft[0][1], tot) + '% of views</span>' : '') + kpi('Sections used', 'sliders', 'var(--s3)', fmt(ft.length), '<span>different sections</span>') + kpi('Per active person', 'users', 'var(--s7)', r.d7 ? String(Math.round(tot / r.d7 * 10) / 10) : '–', '<span>views in 7 days</span>') + '</div>' +
      '<div class="x5-g">' + card('s7', 'Most opened', 'Share of all page views', bars(ft.map(function (f, i) { return { k: fname(f[0]), v: f[1], s: pc(f[1], tot) + '%', c: COL[i % 8] }; }))) +
      card('s5', 'Share', 'Top sections', donut(ft.slice(0, 7).map(function (f, i) { return { k: fname(f[0]), v: f[1], c: COL[i] }; }).concat(ft.length > 7 ? [{ k: 'Other', v: sum(ft.slice(7).map(function (f) { return f[1]; })), c: UNK }] : []), 'Sections', 'views')) + '</div>';
  }

  /* ----- Visitors (every device) ----- */
  function vList() {
    var r = R(); if (!r) return []; var q = S.vq.trim().toLowerCase(), now = r.now;
    var F = { all: function () { return true; }, signed: function (x) { return x.r; }, visitor: function (x) { return !x.r; }, pro: function (x) { return x.p > 0; }, app: function (x) { return x.a; }, online: function (x) { return x.t > now - 3e5; }, today: function (x) { return x.t > now - DAY; } };
    return r.L.filter(F[S.vf] || F.all).filter(function (x) { return !q || [x.dv, x.n, x.md, x.os, x.br, x.cc ? cname(x.cc) : '', x.ct, x.id].filter(Boolean).join(' ').toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
  }
  function visitors() {
    var r = R(); if (!r) return head('Visitors', 'Every device') + needDash();
    var now = r.now, L = vList();
    var rows = L.slice(0, S.vn).map(function (x) {
      return '<tr><td><span class="x5-dv">' + ic(devIc(x.ty)) + '<span><b>' + esc(x.n || x.dv || 'Device') + '</b><small>' + esc([x.n ? x.dv : '', x.md && x.md !== x.dv ? x.md : '', x.os ? x.os + (x.osv ? ' ' + String(x.osv).replace(/^\D+/, '') : '') : '', x.br].filter(Boolean).join(' · ')) + '</small></span></span></td><td>' + (x.cc ? '<span class="x5-fl">' + flag(x.cc) + '</span> ' + esc(x.ct ? x.ct + ', ' + cname(x.cc) : cname(x.cc)) : '–') + '</td><td>' + (x.p > 0 ? '<span class="x5-tag y">PRO</span>' : x.r ? '<span class="x5-tag g">Signed up</span>' : '<span class="x5-tag">Visitor</span>') + (x.a ? ' <span class="x5-tag b">App</span>' : '') + '</td><td class="r">' + (x.xp ? fmt(x.xp) : '–') + '</td><td>' + dS(x.f) + '</td><td>' + (x.t > now - 3e5 ? '<span class="up">● online</span>' : ago(x.t)) + '</td></tr>';
    });
    return head('Visitors', fmt(L.length) + ' of ' + fmt(r.total) + ' devices · everyone, signed up or not', btn('csvdev', 'Export CSV', { i: 'dl' })) +
      '<section class="x5-c">' + chips([['all', 'All', r.total], ['online', 'Online', r.online], ['today', 'Today', r.d1], ['signed', 'Signed up', r.signed], ['visitor', 'Visitors only', r.anon], ['pro', 'PRO', r.pro], ['app', 'App', r.app]], S.vf, 'vf') +
      '<div class="x5-fr"><label class="x5-se">' + ic('search') + '<input id="x5-vq" type="search" placeholder="Search device, name, country, city…" value="' + esc(S.vq) + '" autocomplete="off"></label></div>' +
      (rows.length ? table([['Device'], ['Place'], ['Status'], ['XP', 'r'], ['First seen'], ['Last seen']], rows) : '<div class="x5-em">No devices match.</div>') + (L.length > S.vn ? '<div class="x5-more">' + btn('vmore', 'Show more · ' + fmt(L.length - S.vn) + ' left') + '</div>' : '') + '</section>';
  }

  /* ----- Inbox ----- */
  var IB = { d: null, at: 0, busy: 0, view: 'fb', f: 'all', th: '', thd: null, al: '', draft: '' };
  var KINDS = { bug: ['Bug', 'r'], idea: ['Idea', 'y'], love: ['Praise', 'g'], other: ['Note', 'b'] };
  var PAGEN = { dashboard: 'Hub', certificates: 'Exams', reading: 'Reading', dictionary: 'Dictionary', grammar: 'Grammar', games: 'Games', 'ai-chat': 'AI Tutor', movies: 'Movies', club: 'Speaking Club', profile: 'Profile', other: 'Other' };
  function tzPlace(z) { z = String(z || ''); return !z || z === 'Unknown' ? '' : z.split('/').pop().replace(/_/g, ' '); }
  function uaName(ua) { ua = String(ua || ''); return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : ''; }
  function ibWho(x) { return x.n || (x.e ? String(x.e).split('@')[0] : '') || 'Guest'; }
  function ibAv(x) { return avatar({ uid: x.d || x.id, n: ibWho(x) }); }
  function fullT(t) { return t ? new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–'; }
  function ibMeta(x) { return [x.e ? esc(x.e) : '', esc(tzPlace(x.z)), esc(uaName(x.ua)), x.d ? '#' + esc(String(x.d).slice(0, 6)) : ''].filter(Boolean).map(function (m) { return '<span>' + m + '</span>'; }).join(''); }
  function ibCounts() { var d = IB.d || {}; return { fb: (d.fb || []).filter(function (x) { return x.st === 'new'; }).length, sup: (d.sup || []).filter(function (t) { return +t.un > 0; }).length }; }
  function navBadge() { if (!A) return; var c = ibCounts(), n = c.fb + c.sup; A.querySelectorAll('[data-v=inbox] .n').forEach(function (e) { e.textContent = n ? (n > 99 ? '99+' : n) : ''; }); }
  function ibLoad(force, quiet) {
    if (!H || IB.busy || (!force && IB.d && Date.now() - IB.at < 25000)) return Promise.resolve();
    IB.busy = 1; var wasShown = !!(A && tab === 'inbox' && IB.d && !IB.d.err && A.querySelector('.x5-wrap[data-t=inbox] .x5-c'));
    return H.adm('adm_inbox', {}, 40000).then(function (d) { IB.d = d || {}; IB.at = Date.now(); }).catch(function (e) { IB.d = { err: errMsg(e) }; }).then(function () { IB.busy = 0; navBadge(); if (A && tab === 'inbox' && (!quiet || !wasShown)) { if (calm() || !wasShown) paint(true); } if (A && tab === 'inbox' && IB.th && !quiet) ibThreadQuiet(IB.th); });
  }
  function ibThreadQuiet(th) { H.adm('adm_sup', { th: th }).then(function (d) { if (!A || IB.th !== th || !d || !d.msgs) return; var old = IB.thd && IB.thd.msgs ? IB.thd.msgs.length : -1; IB.thd = d; if (d.msgs.length !== old && calm()) { paint(true); var b = A.querySelector('.x5-thread'); if (b) b.scrollTop = b.scrollHeight; } }, function () { }); }
  function ibThread(th) {
    IB.thd = { loading: 1 }; paint(true);
    return H.adm('adm_sup', { th: th }).then(function (d) { if (IB.th !== th) return; IB.thd = d || {}; var t = ((IB.d || {}).sup || []).filter(function (x) { return x.id === th; })[0]; if (t) t.un = 0; navBadge(); }).catch(function (e) { IB.thd = { err: errMsg(e) }; }).then(function () { paint(true); var b = A && A.querySelector('.x5-thread'); if (b) b.scrollTop = b.scrollHeight; });
  }
  function alertsHere() { try { return !!LSG('lr_ib_tok') && Notification.permission === 'granted'; } catch (x) { return false; } }
  async function alertsOn() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) { IB.al = 'This browser cannot show alerts. Open LunaRise in Chrome, or install the app.'; return paint(true); }
    IB.al = 'Turning on…'; paint(true);
    try {
      var perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') throw new Error('Alerts are blocked. Allow notifications for this site in the browser settings.');
      var DBU = String((window.LR_FB || {}).databaseURL || '').replace(/\/$/, '');
      if (!/^https:\/\//.test(DBU)) throw new Error('Firebase is not ready. Reload the page and try again.');
      var cfg = await fetch(DBU + '/club/cfg/push.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      if (!cfg || !cfg.vapid) throw new Error('Push is not set up on the server yet.');
      if (!window.firebase || !firebase.apps || !firebase.apps.length) throw new Error('Firebase is not ready. Reload the page and try again.');
      await window.lrFbMsg();
      var reg = await navigator.serviceWorker.register('sw.js', { scope: './' });
      var tok = await firebase.messaging().getToken({ vapidKey: cfg.vapid, serviceWorkerRegistration: reg });
      if (!tok) throw new Error('No token from the browser.');
      await H.adm('adm_tok', { tok: tok }); LSS('lr_ib_tok', tok); IB.al = 'on'; say('Alerts are on for this device');
    } catch (x) { IB.al = String(x.message || x); }
    paint(true);
  }
  function inbox() {
    var sub = 'Feedback and support chats from learners';
    if (!IB.d) { ibLoad(); return head('Inbox', sub) + skel(4); }
    if (IB.d.err) return head('Inbox', sub) + '<div class="x5-warn"><b>Could not load the inbox.</b> ' + esc(IB.d.err) + '</div>' + btn('ibreload', 'Try again', { i: 'ref' });
    var c = ibCounts(), d = IB.d, here = alertsHere(), fb = d.fb || [], sp = d.sup || [];
    var al = '<div class="x5-alrt' + (here ? ' on' : '') + '"><i>' + ic('bell') + '</i><div><b>' + (here ? 'Alerts are on for this device' : 'Get an alert for every new message') + '</b><small>' + (IB.al && IB.al !== 'on' ? esc(IB.al) : here ? 'A notification arrives the moment someone writes.' : 'Allow notifications on this phone or tablet to hear about new messages at once.') + '</small></div>' + (here ? '' : btn('ibalerts', 'Turn on', { cls: 'sm pri' })) + '</div>';
    var kp = '<div class="x5-kg">' + kpi('New feedback', 'chat', 'var(--s1)', fmt(c.fb), '<span>' + fmt(fb.length) + ' in total</span>') + kpi('Chats waiting', 'send', 'var(--s3)', fmt(c.sup), '<span>' + fmt(sp.length) + ' chats in total</span>') + kpi('Open bugs', 'bolt', 'var(--s8)', fmt(fb.filter(function (x) { return x.k === 'bug' && x.st !== 'done'; }).length), '<span>not marked done</span>') + kpi('Ideas', 'star', 'var(--s4)', fmt(fb.filter(function (x) { return x.k === 'idea'; }).length), '<span>from learners</span>') + '</div>';
    var seg = chips([['fb', 'Feedback', c.fb || null], ['sup', 'Support chats', c.sup || null]].map(function (x) { return x[2] == null ? [x[0], x[1]] : x; }), IB.view, 'ibv');
    return head('Inbox', sub, seg + btn('ibreload', 'Refresh', { i: 'ref' })) + al + kp + '<section class="x5-c">' + (IB.view === 'fb' ? ibFb() : IB.th ? ibTh() : ibSup()) + '</section>';
  }
  function ibFb() {
    var all = IB.d.fb || [], F = [['all', 'All'], ['new', 'New'], ['bug', 'Bugs'], ['idea', 'Ideas'], ['love', 'Praise'], ['other', 'Notes'], ['done', 'Done']];
    var test = function (k) { return function (x) { return k === 'all' ? 1 : k === 'new' ? x.st === 'new' : k === 'done' ? x.st === 'done' : x.k === k; }; };
    var ch = chips(F.map(function (f) { return [f[0], f[1], all.filter(test(f[0])).length]; }), IB.f, 'ibf'), L = all.filter(test(IB.f));
    if (!L.length) return ch + '<div class="x5-em">' + (all.length ? 'Nothing here.' : 'No messages yet. They appear here as soon as learners write from their Profile.') + '</div>';
    return ch + '<div class="x5-fb">' + L.map(function (x) {
      var k = KINDS[x.k] || KINDS.other;
      return '<article class="' + (x.st === 'new' ? 'new' : x.st === 'done' ? 'done' : '') + '"><header>' + ibAv(x) + '<div class="w"><b>' + esc(ibWho(x)) + '</b><small>' + fullT(x.t) + ' · ' + ago(x.t) + '</small></div><span class="x5-tag ' + k[1] + '">' + k[0] + '</span></header>' +
        (x.r ? '<p class="rt">' + '★'.repeat(Math.min(5, x.r)) + '<span>' + '★'.repeat(Math.max(0, 5 - x.r)) + '</span></p>' : '') + '<p class="tx">' + esc(x.x).replace(/\n/g, '<br>') + '</p>' +
        (x.w ? '<div class="wh"><small>' + (x.k === 'idea' ? 'What it should do' : 'Expected') + '</small><p>' + esc(x.w).replace(/\n/g, '<br>') + '</p></div>' : '') +
        '<div class="mt">' + (x.pg ? '<span>' + esc(PAGEN[x.pg] || x.pg) + '</span>' : '') + ibMeta(x) + '</div><footer>' +
        (x.st === 'done' ? btn('ibs', 'Reopen', { v: 'new', id: x.id, cls: 'sm' }) : btn('ibs', 'Done', { v: 'done', id: x.id, cls: 'sm pri', i: 'check' })) + (x.e ? btn('copyv', 'E-mail', { v: x.e, cls: 'sm', i: 'copy' }) : '') + btn('ibs', 'Delete', { v: 'del', id: x.id, cls: 'sm bad', i: 'trash', arm: 'ibdel' + x.id }) + '</footer></article>';
    }).join('') + '</div>';
  }
  function ibSup() {
    var L = IB.d.sup || []; if (!L.length) return '<div class="x5-em">No support chats yet. When a learner taps “Chat with support” in Profile, the chat appears here.</div>';
    return '<div class="x5-pl">' + L.map(function (t) { return '<button type="button" class="x5-pr' + (+t.un ? ' un' : '') + '" data-a="ibt" data-id="' + esc(t.id) + '">' + ibAv(t) + '<span class="w"><b>' + esc(ibWho(t)) + (+t.un ? ' <span class="x5-tag v">' + (+t.un) + ' new</span>' : '') + '</b><small>' + (t.lf === 'a' ? 'You: ' : '') + esc(t.last || '') + '</small></span><small>' + ago(t.t) + '</small></button>'; }).join('') + '</div>';
  }
  function ibTh() {
    var t = ((IB.d || {}).sup || []).filter(function (x) { return x.id === IB.th; })[0] || { id: IB.th }, d = IB.thd || {};
    var hd = '<div class="x5-thh">' + btn('ibback', '', { i: 'back', cls: 'ic', lab: 'Back' }) + ibAv(t) + '<div><b>' + esc(ibWho(t)) + '</b><small>Started ' + fullT(t.f || t.t) + '</small></div></div><div class="x5-meta">' + ibMeta(t) + '</div>';
    if (d.loading) return hd + '<div class="x5-sk tall"></div>'; if (d.err) return hd + '<div class="x5-warn">' + esc(d.err) + '</div>';
    var last = '', ms = (d.msgs || []).map(function (m) { var dy = new Date(m.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), sp = dy !== last ? '<div class="x5-day">' + dy + '</div>' : ''; last = dy; var im = typeof m.im === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.im) ? '<img class="x5-pic" src="' + m.im + '" alt="Photo from the learner">' : ''; return sp + '<div class="x5-bub' + (m.f === 'a' ? ' me' : '') + '">' + im + (m.x ? '<p>' + esc(m.x).replace(/\n/g, '<br>') + '</p>' : '') + '<small>' + hm(m.t) + '</small></div>'; }).join('');
    return hd + '<div class="x5-thread">' + (ms || '<div class="x5-em">No messages.</div>') + '</div><div class="x5-rp"><textarea class="x5-in ta" id="x5-ibr" rows="2" maxlength="2000" placeholder="Reply to ' + esc(ibWho(t)) + '… they see it in their Profile">' + esc(IB.draft) + '</textarea>' + btn('ibsend', 'Send', { cls: 'pri', i: 'send' }) + '</div><div class="x5-row">' + btn('thdel', 'Delete chat', { cls: 'sm bad', i: 'trash', arm: 'thdel', armTx: 'Tap again to delete this chat' }) + '</div>';
  }

  /* ----- Teachers ----- */
  var TC = { d: null, busy: 0, open: '', copen: '', cls: {} };
  function tcLoad(force) { if (!H || TC.busy || (!force && TC.d && !TC.d.err)) return; TC.busy = 1; H.adm('adm_tchs', {}, 90000).then(function (d) { TC.d = d || {}; }).catch(function (e) { TC.d = { err: errMsg(e) }; }).then(function () { TC.busy = 0; if (A && tab === 'teachers') paint(true); }); }
  function clsLoad(code) { TC.cls[code] = { loading: 1 }; H.adm('adm_class', { code: code }).then(function (d) { TC.cls[code] = d || {}; }).catch(function (e) { TC.cls[code] = { err: errMsg(e) }; }).then(function () { if (A && tab === 'teachers') paint(true); }); }
  function pl(n, w) { return fmt(n) + ' ' + (n === 1 ? w : w === 'class' ? 'classes' : w + 's'); }
  function teachers() {
    var sub = 'Teachers, their classes and every student’s homework';
    if (!TC.d) { tcLoad(); return head('Teachers', sub) + skel(4); }
    if (TC.d.err) return head('Teachers', sub) + '<div class="x5-warn"><b>Could not load teachers.</b> ' + esc(TC.d.err) + '</div>' + btn('tcreload', 'Try again', { i: 'ref' });
    var L = TC.d.teachers || [], cl = 0, st = 0, hw = 0, fast = 0;
    L.forEach(function (t) { (t.classes || []).forEach(function (c) { cl++; st += c.st || 0; hw += c.hw || 0; fast += c.fast || 0; }); });
    var kp = '<div class="x5-kg">' + kpi('Teachers', 'cap', 'var(--s1)', fmt(L.length), '<span>signed in with Google</span>') + kpi('Classes', 'users', 'var(--s3)', fmt(cl), '<span>all teachers</span>') + kpi('Students', 'star', 'var(--s7)', fmt(st), '<span>' + fmt(hw) + ' homework given</span>') + kpi('Too fast', 'bolt', 'var(--s8)', fmt(fast), '<span>possible cheating signs</span>') + '</div>';
    var rows = L.map(function (t) {
      var op = TC.open === t.uid, cs = t.classes || [], sn = cs.reduce(function (a, c) { return a + (c.st || 0); }, 0), hn = cs.reduce(function (a, c) { return a + (c.hw || 0); }, 0);
      return '<div class="x5-tc' + (op ? ' open' : '') + '"><button type="button" class="x5-pr" data-a="topen" data-id="' + esc(t.uid) + '">' + avatar({ uid: t.uid, n: t.n, g: t.g }) + '<span class="w"><b>' + esc(t.n || 'Teacher') + (t.ban ? ' <span class="x5-tag r">Blocked</span>' : '') + '</b><small>' + esc(t.e || '–') + (t.s ? ' · ' + esc(t.s) : '') + '</small></span><span class="x5-tag v">' + pl(cs.length, 'class') + '</span><span class="x5-tag">' + pl(sn, 'student') + '</span><span class="x5-tag">' + fmt(hn) + ' homework</span></button>' +
        (op ? '<div class="x5-tcb"><p class="x5-sub">Teacher since ' + dS(t.t) + ' · <button type="button" class="x5-lk" data-a="user" data-id="' + esc(t.uid) + '">Open account</button></p>' + (cs.length ? cs.map(clsRow).join('') : '<div class="x5-em">No classes yet.</div>') + '</div>' : '') + '</div>';
    }).join('');
    return head('Teachers', sub, btn('tcreload', 'Refresh', { i: 'ref' })) + kp + '<section class="x5-c">' + (rows || '<div class="x5-em">No teachers yet. A teacher signs in with Google and makes a class.</div>') + '</section>';
  }
  function clsRow(c) { var op = TC.copen === c.code; return '<div class="x5-cls' + (op ? ' open' : '') + '"><button type="button" class="x5-clh" data-a="copen" data-id="' + esc(c.code) + '"><b>' + esc(c.n) + '</b><span><span class="x5-code">' + esc(c.code) + '</span> ' + esc(c.l || '') + ' · ' + pl(c.st || 0, 'student') + ' · ' + fmt(c.hw || 0) + ' homework' + (c.fast ? ' · <em class="dn">' + N(c.fast) + ' too fast</em>' : '') + '</span></button>' + (op ? clsDetail(c.code) : '') + '</div>'; }
  function clsDetail(code) {
    var j = TC.cls[code]; if (!j) { clsLoad(code); return '<div class="x5-sk"></div>'; } if (j.loading) return '<div class="x5-sk"></div>'; if (j.err) return '<div class="x5-warn">Could not load this class. ' + esc(j.err) + '</div>';
    var hw = j.hw || [], st = j.st || [];
    var th = [['Student']].concat(hw.map(function (h) { return [esc(String(h.ti || '').slice(0, 18))]; })).concat([['Average', 'r']]);
    var tb = st.map(function (s) { var cells = hw.map(function (h) { var x = (s.sub || {})[h.id]; if (!x) return '<td class="mu">–</td>'; return '<td class="' + (x.done ? 'ok' : 'pr') + (x.fast ? ' fast' : '') + '" title="' + (x.done ? 'Done' : 'In progress ' + N(x.prog) + '%') + (x.dur ? ' · ' + Math.round(N(x.dur) / 60) + ' min' : '') + (x.att ? ' · ' + N(x.att) + ' tries' : '') + (x.fast ? ' · too fast' : '') + '">' + (x.done ? (x.pct != null ? N(x.pct) + '%' : '✓') : N(x.prog) + '%…') + (x.fast ? ' ⚠' : '') + '</td>'; }).join(''); return '<tr><td><b>' + esc(s.n) + '</b><small>' + (s.last ? ago(s.last) : 'joined ' + dS(s.t)) + '</small></td>' + cells + '<td class="r"><b>' + (s.avg != null ? N(s.avg) + '%' : '–') + '</b></td></tr>'; });
    return '<div class="x5-cd"><p class="x5-sub">Teacher ' + esc((j.m && j.m.tn) || '') + ' · made ' + dS(j.m && j.m.t) + ' · ⚠ finished much faster than the homework needs</p>' + (tb.length ? table(th, tb, 'cls') : '<div class="x5-em">No students yet</div>') + '<div class="x5-row">' + btn('copyv', 'Copy class link', { v: location.origin + location.pathname + '?class=' + code, cls: 'sm', i: 'link' }) + btn('cdel', 'Delete class', { id: code, cls: 'sm bad', i: 'trash', arm: 'cdel' + code, armTx: 'Tap again: class and work are deleted' }) + '</div></div>';
  }

  /* ----- Announce ----- */
  function reachLoad() { if (S.reach || !H) return; S.reach = { loading: 1 }; H.adm('adm_push', { dry: 1 }).then(function (r) { S.reach = r || {}; }).catch(function (e) { S.reach = { err: errMsg(e) }; }).then(function () { if (A && tab === 'announce') paint(true); }); }
  function announce() {
    reachLoad();
    var st = D.stats || {}, n = st.news && st.news.until > Date.now() ? st.news : null, a = S.an, r = S.reach || {};
    var KS = [['update', 'Update'], ['event', 'Event'], ['gift', 'Gift'], ['info', 'News']];
    var live = n ? '<div class="x5-live"><div><b>Showing now:</b> ' + esc(n.title) + ' <small>until ' + dS(n.until) + '</small></div>' + btn('unnews', 'Remove', { cls: 'sm bad', arm: 'unnews' }) + '</div>' : '';
    var pre = '<div class="x5-prev"><small>Preview</small><div><span class="x5-tag v">' + esc((KS.filter(function (k) { return k[0] === a.k; })[0] || KS[0])[1]) + '</span><b>' + esc(a.t || 'Your title appears here') + '</b><p>' + esc(a.b || 'A few friendly sentences for everyone who opens LunaRise.') + '</p></div></div>';
    var reach = r.loading ? 'Checking who can receive it…' : r.err ? esc(r.err) : fmt(r.people) + ' people · ' + fmt(r.devices) + ' devices allow notifications';
    return head('Announce', 'Tell everyone something: a pop-up inside LunaRise, or a phone notification') +
      '<div class="x5-kg">' + kpi('Can be notified', 'bell', 'var(--s1)', r.people != null ? fmt(r.people) : '…', '<span>' + (r.devices != null ? fmt(r.devices) + ' devices' : 'people') + '</span>') + kpi('Pop-up', 'mega', 'var(--s3)', n ? 'Live' : 'None', '<span>' + (n ? 'until ' + dS(n.until) : 'nothing showing') + '</span>') + '</div>' +
      '<div class="x5-g">' + card('s6', 'Pop-up announcement', 'Shown inside LunaRise to everyone', live + chips(KS, a.k, 'nk') + '<label class="x5-lb">Title<input class="x5-in" id="x5-nt" maxlength="70" placeholder="New: Daily Challenge is here" value="' + esc(a.t) + '"></label><label class="x5-lb">Message<textarea class="x5-in ta" id="x5-nb" rows="3" maxlength="500" placeholder="A few friendly sentences…">' + esc(a.b) + '</textarea></label><label class="x5-lb">Show for (days)<input class="x5-in" id="x5-nd" type="number" min="1" max="30" value="' + esc(a.d) + '" style="max-width:120px"></label>' + pre + '<div class="x5-row">' + btn('pubnews', 'Publish', { cls: 'pri', i: 'mega' }) + '</div>') +
      card('s6', 'Phone notification', reach, '<label class="x5-lb">Title<input class="x5-in" id="x5-pt" maxlength="60" value="' + esc(a.pt) + '"></label><label class="x5-lb">Message<textarea class="x5-in ta" id="x5-pb" rows="3" maxlength="160">' + esc(a.pb) + '</textarea></label><div class="x5-row">' + btn('push', 'Send to everyone', { cls: 'pri', i: 'bell', arm: 'push', armTx: 'Tap again to send to everyone' }) + '</div><p class="x5-sub">Reaches phones that allowed notifications. Use it for real news, not every day.</p>') + '</div>';
  }

  /* ----- Promo codes ----- */
  var PLANS = [[7, '7 days', ''], [30, '1 month', '30 days'], [90, '3 months', '90 days'], [180, '6 months', '180 days'], [365, '1 year', '365 days'], [730, '2 years', '730 days'], [-1, 'Custom', 'days']];
  function pLabel(d) { return d >= 720 ? Math.round(d / 365) + ' years' : d >= 360 ? '1 year' : (d >= 28 && d <= 31) ? '1 month' : (d >= 88 && d <= 93) ? '3 months' : (d >= 175 && d <= 190) ? '6 months' : d === 1 ? '1 day' : d + ' days'; }
  function inviteLink(code) { return location.origin + location.pathname.replace(/[^/]*$/, '') + '?promo=' + encodeURIComponent(code); }
  function promo() {
    var Pm = D.promos, sm = (Pm && Pm.sum) || { made: 0, ready: 0, used: 0, expired: 0, ended: 0, days: 0 }, list = (Pm && Pm.codes) || [], f = S.pf, q = S.pq.trim().toLowerCase();
    var L = list.filter(function (c) { return (f === 'all' || (f === 'used' ? (c.st === 'used' || c.st === 'ended') : c.st === f)) && (!q || (c.code + ' ' + (c.n || '') + ' ' + (c.who ? (c.who.n || '') + ' ' + (c.who.e || '') : '')).toLowerCase().indexOf(q) > -1); });
    var plan = '<div class="x5-plans">' + PLANS.map(function (p) { return '<button type="button" data-a="plan" data-v="' + p[0] + '" class="' + (S.plan === p[0] ? 'on' : '') + '">' + p[1] + '<small>' + p[2] + '</small></button>'; }).join('') + '</div>';
    var cust = S.plan === -1 ? '<label class="x5-lb">Length in days (1–3650)<input class="x5-in" id="x5-cd" type="number" inputmode="numeric" min="1" max="3650" value="' + (S.cd || 14) + '"></label>' : '';
    var made = S.made.length ? '<div class="x5-codes">' + S.made.map(function (c) { return '<div><span class="x5-code">' + esc(c) + '</span>' + btn('cp', 'Copy', { v: c, cls: 'sm', i: 'copy' }) + btn('cl', 'Link', { v: c, cls: 'sm', i: 'link' }) + '</div>'; }).join('') + '<div class="x5-row">' + btn('cpall', 'Copy all', { i: 'copy' }) + (navigator.share ? btn('shr', 'Share', { i: 'send' }) : '') + '</div><p class="x5-sub">Each code gives <b>' + pLabel(S.madeDays) + '</b> of PRO to the first person who enters it.</p></div>' : '';
    var create = card('s5', 'Create promo codes', 'When someone enters a code, PRO starts', '<label class="x5-lbl">PRO length</label>' + plan + cust +
      '<div class="x5-f2"><label class="x5-lb">How many codes<input class="x5-in" id="x5-n" type="number" inputmode="numeric" min="1" max="100" value="' + (S.n || 1) + '"></label><label class="x5-lb">Code can be used for<select class="x5-sel" id="x5-vu"><option value="0">No time limit</option><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option></select></label></div>' +
      '<div class="x5-f2"><label class="x5-lb">Who is it for? (only you see this)<input class="x5-in" id="x5-pnote" maxlength="40" placeholder="e.g. Aziza, Instagram giveaway" value="' + esc(S.note || '') + '"></label><label class="x5-lb">Your own code name (optional)<input class="x5-in" id="x5-cu" maxlength="24" placeholder="e.g. WELCOME-2026" value="' + esc(S.cu || '') + '" style="text-transform:uppercase"></label></div>' +
      '<div class="x5-row">' + btn('make', 'Create code', { cls: 'pri wide', i: 'plus' }) + '</div>' + made);
    var rows = L.slice(0, 200).map(function (c) {
      var stt = c.st === 'ready' ? '<span class="x5-tag g">Ready</span>' : c.st === 'used' ? '<span class="x5-tag v">Redeemed</span>' : c.st === 'ended' ? '<span class="x5-tag">PRO ended</span>' : '<span class="x5-tag">Expired</span>';
      return '<tr><td><span class="x5-code">' + esc(c.code) + '</span>' + (c.n ? '<small>' + esc(c.n) + '</small>' : '') + '</td><td>' + pLabel(c.d) + '</td><td>' + stt + '</td><td>' + (c.who ? '<b>' + esc(c.who.n || c.who.e || 'Learner') + '</b>' + (c.who.e ? '<small>' + esc(c.who.e) + '</small>' : '') : c.dev ? '<span class="mu">device ' + esc(c.dev) + '</span>' : '<span class="mu">–</span>') + '</td><td>' + (c.at ? dT(c.at) : c.vu ? 'valid until ' + dS(c.vu) : '–') + '</td><td class="r nw">' + btn('cp', '', { v: c.code, cls: 'sm ic', i: 'copy', lab: 'Copy' }) + btn('cl', '', { v: c.code, cls: 'sm ic', i: 'link', lab: 'Copy link' }) + (c.st === 'ready' ? btn('del', '', { v: c.code, cls: 'sm ic bad', i: 'trash', lab: 'Delete', arm: 'del:' + c.code, armTx: 'Sure?' }) : '') + '</td></tr>';
    });
    return head('Promo codes', fmt(sm.made) + ' codes made · ' + fmt(sm.days) + ' PRO days given away') +
      '<div class="x5-kg">' + kpi('Ready', 'ticket', 'var(--s3)', fmt(sm.ready), '<span>not used yet</span>') + kpi('Redeemed', 'check', 'var(--s1)', fmt((sm.used || 0) + (sm.ended || 0)), '<span>' + pc((sm.used || 0) + (sm.ended || 0), sm.made) + '% of codes</span>') + kpi('Expired', 'clock', UNK, fmt(sm.expired), '<span>never used</span>') + kpi('PRO days given', 'crown', 'var(--s4)', fmt(sm.days), '<span>in total</span>') + '</div>' +
      '<div class="x5-g">' + create + card('s7', 'Status', 'All codes', donut([{ k: 'Ready', v: sm.ready, c: 'var(--s3)' }, { k: 'Redeemed', v: (sm.used || 0) + (sm.ended || 0), c: 'var(--s1)' }, { k: 'Expired', v: sm.expired, c: UNK }], 'Promo codes', 'codes')) +
      card('s12', 'All codes', 'Newest first', '<div class="x5-fr"><label class="x5-se">' + ic('search') + '<input id="x5-pq" type="search" placeholder="Search code, note or person" value="' + esc(S.pq) + '" autocomplete="off"></label>' + chips([['all', 'All', list.length], ['ready', 'Ready', sm.ready], ['used', 'Redeemed', (sm.used || 0) + (sm.ended || 0)], ['expired', 'Expired', sm.expired]], f, 'pf') + '</div>' + (rows.length ? table([['Code'], ['PRO'], ['Status'], ['Redeemed by'], ['When'], ['', 'r']], rows) : '<div class="x5-em">' + (D.errs.promos ? esc(D.errs.promos) : 'No codes here yet.') + '</div>'), btn('csvp', 'CSV', { cls: 'sm', i: 'dl' })) + '</div>';
  }

  /* ----- System ----- */
  var SWS = [['freePlans', 'Plan buttons give PRO for free', 'While payments are not connected, the 1/3/6/12-month buttons open PRO without paying.'], ['coachNag', 'Luna Coach reminders', 'The friendly reminder to finish today’s plan.'], ['installBar', '“Install the app” bar', 'The bar at the top of the website that installs LunaRise.']];
  function system() {
    var st = D.stats || {}, f = st.flags || {}, v = (D.dash && D.dash.v) || st.v || 0, errs = Object.keys(D.errs), known = Object.keys(P).length;
    var row = function (k, val, cls) { return '<div class="x5-sr"><span>' + k + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + val + '</b></div>'; };
    return head('System', 'Server, switches and tools') +
      '<div class="x5-g">' + card('s6', 'Server', 'The LunaRise server behind this console', row('Version', v ? 'v' + v : 'unknown') + row('Response time', S.lat ? S.lat + ' ms' : '–') + row('Last refreshed', S.last ? ago(S.last) : '–') + row('Status', errs.length ? '⚠ ' + errs.length + ' part(s) did not load' : '✓ Everything loaded', errs.length ? 'dn' : 'up') + (errs.length ? '<div class="x5-warn"><b>Could not load:</b> ' + errs.map(function (k) { return esc(k) + ' (' + esc(D.errs[k]) + ')'; }).join(' · ') + '</div>' : '')) +
      card('s6', 'Learner records', 'Read once, kept in this browser', row('Learners', fmt(ACC().length)) + row('Records read', fmt(known)) + row('Reading now', PQ.run ? fmt(PQ.done) + ' / ' + fmt(PQ.total) : 'no') + row('Failed last time', fmt(PQ.fail)) + '<div class="x5-row">' + btn('resync', 'Read all again', { i: 'ref', cls: 'sm' }) + btn('clrrec', 'Forget stored records', { i: 'trash', cls: 'sm bad', arm: 'clrrec' }) + '</div>') +
      card('s6', 'Site switches', 'Apply to everyone who uses LunaRise', SWS.map(function (w) { var on = f[w[0]] !== false; return '<div class="x5-sw"><div><b>' + w[1] + '</b><small>' + w[2] + '</small></div><button type="button" class="x5-tgl" role="switch" aria-checked="' + on + '" data-a="flag" data-v="' + w[0] + '" aria-label="' + esc(w[1]) + '"></button></div>'; }).join('')) +
      card('s6', 'Tools', 'Backups and exports', '<div class="x5-row">' + btn('ref', 'Refresh all data', { i: 'ref' }) + btn('backup', 'Download full backup', { i: 'dl' }) + btn('csvu', 'Export all learners', { i: 'dl' }) + btn('clrlog', 'Clear my action log', { i: 'trash' }) + '</div><p class="x5-sub">Notes, stars and your action log stay in this browser; the backup file includes them.</p>') +
      card('s12', 'Your recent actions', 'Saved in this browser', (function () { var L = jget(LOGK, []).slice(0, 30); return L.length ? '<div class="x5-vl">' + L.map(function (l) { return '<div class="x5-vr"><b>' + esc(l.x) + '</b><em>' + dT(l.t) + '</em></div>'; }).join('') + '</div>' : '<div class="x5-em">Nothing yet.</div>'; })()) + '</div>';
  }

  /* ================= shell ================= */
  /* 8 sections in the menu; the bigger ones hold a few pages switched with chips at the top */
  var GROUPS = [['overview', 'Overview', 'grid', ['overview']], ['people', 'People', 'users', ['people', 'visitors']], ['audience', 'Audience', 'globe', ['gender', 'places', 'devices']], ['activity', 'Activity', 'pulse', ['visits', 'growth', 'features']], ['inbox', 'Inbox', 'chat', ['inbox']], ['teachers', 'Teachers', 'cap', ['teachers']], ['promo', 'Promo codes', 'ticket', ['promo']], ['settings', 'Settings', 'sliders', ['announce', 'system']]];
  var SUBN = { overview: 'Overview', people: 'Learners', visitors: 'All devices', gender: 'Women & men', places: 'Places', devices: 'Devices', visits: 'Visits', growth: 'Growth', features: 'Features', inbox: 'Inbox', teachers: 'Teachers', promo: 'Promo codes', announce: 'Announce', system: 'Server & tools' };
  var TABS = []; GROUPS.forEach(function (g) { g[3].forEach(function (l) { TABS.push([l, g[3].length > 1 ? g[1] + ' · ' + SUBN[l] : g[1], g[2]]); }); });
  var ALIAS = { users: 'people' }, LASTSUB = {};
  function grpOf(l) { return GROUPS.filter(function (g) { return g[3].indexOf(l) > -1; })[0] || GROUPS[0]; }
  function subnav() { var g = grpOf(tab); return g[3].length > 1 ? '<div class="x5-subnav">' + chips(g[3].map(function (l) { return [l, SUBN[l]]; }), tab, 'sub') + '</div>' : ''; }
  function paint(keep) {
    if (!A) return; var b = A.querySelector('#x5-body'), top = keep ? b.scrollTop : 0; CH = {}; untip();
    reloadNS();
    var fn = { overview: ovw, people: people, gender: gender, places: places, devices: devices, visits: visits, growth: growth, features: features, visitors: visitors, inbox: inbox, teachers: teachers, announce: announce, promo: promo, system: system }[tab] || ovw;
    var html; try { html = fn(); } catch (e) { html = '<div class="x5-warn"><b>This section could not be drawn.</b> ' + esc(e && e.message || e) + '</div>'; try { console.error(e); } catch (x) { } }
    var ae = document.activeElement, aid = ae && ae.id, pos = ae && ae.selectionStart;
    b.innerHTML = '<div class="x5-wrap" data-t="' + tab + '">' + authWarn() + subnav() + html + '</div>'; b.scrollTop = top;
    A.querySelectorAll('.x5-nb').forEach(function (n) { var on = n.getAttribute('data-v') === grpOf(tab)[0]; n.classList.toggle('on', on); if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    var tt = A.querySelector('.x5-top h1'); if (tt) tt.textContent = grpOf(tab)[1];
    A.querySelectorAll('[data-v=people] .n').forEach(function (n) { n.textContent = D.accts ? fmt(ACC().length) : ''; });
    navBadge();
    if (aid) { var e2 = A.querySelector('#' + aid); if (e2 && e2.focus) { e2.focus(); try { e2.setSelectionRange(pos, pos); } catch (x) { } } }
    drawAll(); if (S.dr) drawer();
    var nb = A.querySelector('.x5-nb.on'); if (nb && nb.scrollIntoView && innerWidth < 900) nb.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function authWarn() { var bad = Object.keys(D.errs).some(function (k) { return /Not allowed/.test(D.errs[k]); }); return bad ? '<div class="x5-warn"><b>Your sign-in needs refreshing.</b> Choose the owner Google account. ' + btn('relog', 'Sign in again', { cls: 'sm' }) + '</div>' : ''; }
  function loadAll(quiet) {
    if (busy || !H) return Promise.resolve(); busy = true; var t0 = Date.now(), rb = A && A.querySelector('.x5-top [data-a=ref]'); if (rb) rb.classList.add('spin');
    var calls = [['stats', 'adm_stats'], ['dash', 'adm_dash'], ['accts', 'adm_accts'], ['promos', 'adm_promos']];
    return Promise.all(calls.map(function (c) { return H.adm(c[1]).then(function (j) { D[c[0]] = j; delete D.errs[c[0]]; }, function (e) { D.errs[c[0]] = errMsg(e); }); })).then(function () {
      busy = false; S.lat = Date.now() - t0; S.last = Date.now(); RCX = null; if (rb) rb.classList.remove('spin');
      var u = A && A.querySelector('#x5-upd'); if (u) u.textContent = 'Updated ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      try { LSS('lr_x5_cache', JSON.stringify({ t: Date.now(), s: D.stats })); } catch (e) { }
      if (!quiet || !S.dr) paint(true); enrich();
    });
  }
  function open(h, start) {
    if (A) { if (start) go(start); return; } H = h || window.LRADM_H; if (!H || !H.adm) return;
    S.th = LSG('lr_x5_th') === 'light' ? 'light' : 'dark'; tab = ALIAS[start] || start || LSG('lr_x5_tab') || 'overview'; var sg = GROUPS.filter(function (g) { return g[0] === tab && g[3].indexOf(tab) < 0; })[0]; if (sg) tab = sg[3][0]; if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'overview'; LASTSUB[grpOf(tab)[0]] = tab;
    css();
    A = document.createElement('div'); A.id = 'adm4'; A.className = 'x5'; A.setAttribute('data-th', S.th); A.setAttribute('role', 'dialog'); A.setAttribute('aria-modal', 'true'); A.setAttribute('aria-label', 'LunaRise console');
    A.innerHTML = '<div class="x5-bg" aria-hidden="true"><i></i><i></i><i></i></div><aside class="x5-side"><div class="x5-brand"><span class="x5-logo">' + ic('moon') + '</span><div><b>LunaRise</b><small>Console</small></div></div><nav class="x5-nav" aria-label="Sections">' + GROUPS.map(function (t) { return '<button type="button" class="x5-nb" data-a="nav" data-v="' + t[0] + '">' + ic(t[2]) + '<span class="tx">' + t[1] + '</span><span class="n"></span></button>'; }).join('') + '</nav><div class="x5-sfoot">' + btn('close', 'Close console', { i: 'x', cls: 'ghost' }) + '</div></aside>' +
      '<div class="x5-main"><header class="x5-top"><h1>Overview</h1><span class="x5-upd"><i></i><span id="x5-upd">Loading…</span></span><span class="sp"></span>' + btn('cmd', '<span class="tx">Search</span><kbd>⌘K</kbd>', { i: 'search', cls: 'srch', lab: 'Search people and actions' }) + btn('theme', '', { i: S.th === 'dark' ? 'sun' : 'moon', cls: 'ic', lab: 'Switch theme' }) + btn('ref', '', { i: 'ref', cls: 'ic', lab: 'Refresh' }) + btn('close', '', { i: 'x', cls: 'ic', lab: 'Close' }) + '</header><div class="x5-body" id="x5-body"><div class="x5-wrap">' + skel(4) + '</div></div></div><div class="x5-dr" aria-hidden="true"></div>';
    document.body.appendChild(A); document.documentElement.classList.add('a4-open'); requestAnimationFrame(function () { A.classList.add('in'); });
    A.addEventListener('click', onClick); A.addEventListener('input', onInput); A.addEventListener('change', onInput); A.addEventListener('pointermove', onTipMove); A.addEventListener('pointerleave', untip); document.addEventListener('keydown', onKey); addEventListener('resize', onResize);
    A.addEventListener('pointermove', glint, { passive: true });
    try { H.markOwner && H.markOwner(); } catch (e) { }
    try { var c = JSON.parse(LSG('lr_x5_cache') || 'null'); if (c && Date.now() - c.t < 7 * DAY) { D.stats = c.s; } } catch (e) { }
    pLoad().then(function () { RCX = null; if (A && D.accts) paint(true); });
    paint(); loadAll(); ibLoad(true, true);
    timer = setInterval(function () { if (document.hidden || !A) return; if (calm() && /overview|growth|features|visitors|visits|devices|people|gender|places/.test(tab)) loadAll(true); ibLoad(true, tab !== 'inbox'); }, 45000);
    try { history.pushState({ adm4: 1 }, ''); } catch (e) { }
  }
  function close(fromPop) { fromPop = fromPop === true; if (!A) return; clearInterval(timer); PQ.stop = 1; document.removeEventListener('keydown', onKey); removeEventListener('resize', onResize); var a = A; A = null; TIP = null; S.dr = null; S.cmd = false; armed = ''; clearTimeout(armT); a.classList.remove('in'); try { if (!fromPop && history.state && history.state.adm4) history.back(); } catch (e) { } document.documentElement.classList.remove('a4-open'); setTimeout(function () { a.remove(); }, 260); }
  function go(t) { t = ALIAS[t] || t; var g = TABS.some(function (x) { return x[0] === t; }) ? null : GROUPS.filter(function (x) { return x[0] === t; })[0]; tab = g ? (LASTSUB[g[0]] || g[3][0]) : t; if (!TABS.some(function (x) { return x[0] === tab; })) tab = 'overview'; LASTSUB[grpOf(tab)[0]] = tab; LSS('lr_x5_tab', tab); S.dr = null; armed = ''; paint(); var b = A && A.querySelector('#x5-body'); if (b) b.scrollTop = 0; closeNav(); }
  var rsT = 0; function onResize() { clearTimeout(rsT); rsT = setTimeout(drawAll, 120); }
  var glT = 0; function glint(e) { if (glT) return; glT = requestAnimationFrame(function () { glT = 0; var b = e.target.closest && e.target.closest('.x5-b,.x5-chip,.x5-nb,.x5-c'); if (!b) return; var r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }); }
  function closeNav() { if (A) A.classList.remove('nav'); }

  /* ----- command palette ----- */
  function cmItems() {
    var q = S.cq.trim().toLowerCase(), out = [], hit = function (t) { return !q || t.toLowerCase().indexOf(q) > -1; };
    if (q) ACC().filter(function (u) { var g = geoOf(u); return (uname(u) + ' ' + (u.g ? u.g.e : '') + ' ' + u.uid + ' ' + g.ci + ' ' + g.rg + ' ' + cname(g.cc) + ' ' + (NS.note[u.uid] || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 8).forEach(function (u) { out.push({ g: 'People', t: uname(u), s: (u.g ? u.g.e : '') + (geoOf(u).cc ? ' · ' + geoOf(u).ci : ''), u: u.uid, av: u }); });
    if (q) ((D.promos && D.promos.codes) || []).filter(function (c) { return (c.code + ' ' + (c.n || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 4).forEach(function (c) { out.push({ g: 'Promo codes', t: c.code, s: (c.n || '') + ' · ' + c.st, run: 'code:' + c.code, i: 'ticket' }); });
    TABS.forEach(function (t) { if (hit(t[1])) out.push({ g: 'Go to', t: t[1], run: 'tab:' + t[0], i: t[2] }); });
    [['Export all learners (CSV)', 'csvu', 'dl'], ['Refresh data', 'ref', 'ref'], ['Switch theme', 'theme', 'sun']].forEach(function (a) { if (hit(a[0])) out.push({ g: 'Actions', t: a[0], run: a[1], i: a[2] }); });
    return out.slice(0, 16);
  }
  function cmPaint() {
    var el = A && A.querySelector('.x5-cml'); if (!el) return; var it = cmItems(); S.cmi = Math.min(S.cmi, Math.max(0, it.length - 1)); var last = '';
    el.innerHTML = it.length ? it.map(function (x, i) { var h = x.g !== last ? '<div class="x5-cg">' + x.g + '</div>' : ''; last = x.g; return h + '<button type="button" role="option" aria-selected="' + (i === S.cmi) + '" class="x5-ci' + (i === S.cmi ? ' on' : '') + '" data-a="cmrun" data-v="' + i + '">' + (x.av ? avatar(x.av) : '<i class="ci">' + ic(x.i || 'grid') + '</i>') + '<span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span></button>'; }).join('') : '<div class="x5-em">No matches</div>';
    var on = el.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  function cmOpen() {
    if (!A) return; S.cmd = true; S.cq = ''; S.cmi = 0; var o = A.querySelector('.x5-cm');
    if (!o) { o = document.createElement('div'); o.className = 'x5-cm'; o.innerHTML = '<div class="x5-cmb" role="dialog" aria-label="Search"><label class="x5-se big">' + ic('search') + '<input id="x5-cmq" type="search" placeholder="Search people, cities, promo codes or sections…" autocomplete="off" role="combobox" aria-expanded="true"></label><div class="x5-cml" role="listbox"></div><div class="x5-cmf"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>'; A.appendChild(o); }
    o.classList.add('in'); var i = o.querySelector('#x5-cmq'); i.value = ''; cmPaint(); setTimeout(function () { i.focus(); }, 30);
  }
  function cmClose() { S.cmd = false; var o = A && A.querySelector('.x5-cm'); if (o) o.classList.remove('in'); }
  function cmRun(i) { var x = cmItems()[i]; if (!x) return; cmClose(); if (x.u) return openUser(x.u); var r = x.run; if (r.indexOf('tab:') === 0) return go(r.slice(4)); if (r.indexOf('code:') === 0) { S.pq = r.slice(5); S.pf = 'all'; return go('promo'); } fire(r); }
  function fire(a, v) { var b = document.createElement('button'); b.setAttribute('data-a', a); if (v != null) b.setAttribute('data-v', v); b.style.display = 'none'; A.appendChild(b); b.click(); b.remove(); }
  function onKey(e) {
    if (!A) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); return S.cmd ? cmClose() : cmOpen(); }
    if (S.cmd) { var n = cmItems().length; if (e.key === 'ArrowDown') { e.preventDefault(); S.cmi = Math.min(n - 1, S.cmi + 1); return cmPaint(); } if (e.key === 'ArrowUp') { e.preventDefault(); S.cmi = Math.max(0, S.cmi - 1); return cmPaint(); } if (e.key === 'Enter') { e.preventDefault(); return cmRun(S.cmi); } if (e.key === 'Escape') return cmClose(); return; }
    var tg = e.target && e.target.tagName; if (e.key === '/' && tg !== 'INPUT' && tg !== 'TEXTAREA' && tg !== 'SELECT') { e.preventDefault(); return cmOpen(); }
    if (e.key === 'Escape') { if (A.classList.contains('nav')) return closeNav(); if (S.dr) { S.dr = null; armed = ''; drawer(); } else close(); }
  }
  addEventListener('popstate', function () { if (A) close(true); });
  function arm(k) { if (armed === k) { armed = ''; clearTimeout(armT); return true; } armed = k; clearTimeout(armT); armT = setTimeout(function () { armed = ''; if (A) { paint(true); } }, 3500); paint(true); return false; }
  function onInput(e) {
    var t = e.target, id = t.id, da = t.getAttribute('data-a');
    if (id === 'x5-ibr') { IB.draft = t.value; return; }
    if (id === 'x5-nt') { S.an.t = t.value; return; } if (id === 'x5-nb') { S.an.b = t.value; return; } if (id === 'x5-nd') { S.an.d = t.value; return; } if (id === 'x5-pt') { S.an.pt = t.value; return; } if (id === 'x5-pb') { S.an.pb = t.value; return; }
    if (id === 'x5-why') { S.why = t.value; return; }
    if (id === 'x5-bm') { S.bm = t.value; return; }
    if (id === 'x5-cmq') { S.cq = t.value; S.cmi = 0; return cmPaint(); }
    if (id === 'x5-note' && S.dr) { var nn = jget(NOTEK, {}); if (t.value.trim()) nn[S.dr] = t.value; else delete nn[S.dr]; LSS(NOTEK, JSON.stringify(nn)); reloadNS(); return; }
    if (id === 'x5-q') { S.q = t.value; S.pn = 60; return paint(true); } if (id === 'x5-vq') { S.vq = t.value; S.vn = 60; return paint(true); } if (id === 'x5-pq') { S.pq = t.value; return paint(true); }
    if (e.type === 'change' && t.tagName === 'SELECT' && da) { if (da === 'sx') S.sx = t.value; else if (da === 'cc') S.cc = t.value; else if (da === 'sort') { S.sort = t.value; S.dir = 0; } S.pn = 60; return paint(true); }
    if (id === 'x5-cd') S.cd = t.value; else if (id === 'x5-pnote') S.note = t.value; else if (id === 'x5-cu') S.cu = t.value.toUpperCase(); else if (id === 'x5-n') S.n = t.value;
  }
  function cp(t, m) { try { if (H.copy) return H.copy(t, m); navigator.clipboard.writeText(t).then(function () { say(m || 'Copied'); }, function () { say('Could not copy'); }); } catch (e) { say('Could not copy'); } }
  function cur() { return S.dr; }
  function selUsers() { return ACC().filter(function (u) { return S.sel[u.uid]; }); }
  async function bulk(label, fn) { var L = selUsers(), ok = 0, bad = 0; for (var i = 0; i < L.length; i++) { say(label + ' ' + (i + 1) + '/' + L.length + '…'); try { await fn(L[i]); ok++; } catch (e) { bad++; } } say(label + ': ' + ok + ' done' + (bad ? ' · ' + bad + ' failed' : '')); return ok; }
  async function reAccts() { try { D.accts = await H.adm('adm_accts'); RCX = null; } catch (e) { } paint(true); }
  async function onClick(e) {
    if (e.target === A.querySelector('.x5-dr')) { S.dr = null; armed = ''; return drawer(); }
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT' || b.disabled) return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v'), id = b.getAttribute('data-id');
    if (a === 'sel') e.stopPropagation();
    try {
      switch (a) {
        case 'close': return close();
        case 'tab': return go(v);
        case 'nav': { var gg = GROUPS.filter(function (x) { return x[0] === v; })[0]; return go(gg ? (LASTSUB[v] || gg[3][0]) : v); }
        case 'sub': tab = v; LASTSUB[grpOf(v)[0]] = v; LSS('lr_x5_tab', tab); S.dr = null; armed = ''; return paint();
        case 'menu': return A.classList.toggle('nav');
        case 'ref': D.vis = null; S.reach = null; TC.d = null; TC.cls = {}; ibLoad(true, tab !== 'inbox'); return loadAll();
        case 'theme': S.th = S.th === 'dark' ? 'light' : 'dark'; LSS('lr_x5_th', S.th); A.setAttribute('data-th', S.th); A.querySelectorAll('[data-a=theme]').forEach(function (n) { var s = n.querySelector('svg'); if (s) s.innerHTML = S.th === 'dark' ? IC.sun : IC.moon; var tx = n.lastChild; if (tx && tx.nodeType === 3) tx.textContent = S.th === 'dark' ? 'Light mode' : 'Dark mode'; }); return;
        case 'rng': S.rng = +v; return paint(true);
        case 'cmd': return cmOpen();
        case 'cmrun': return cmRun(+v);
        case 'user': return openUser(id);
        case 'dclose': S.dr = null; armed = ''; return drawer();
        case 'dtab': S.dtab = v; armed = ''; drawer(); var db2 = A.querySelector('.x5-db'); if (db2) db2.scrollTop = 0; return;
        case 'seg': if (tab !== 'people') { tab = 'people'; LASTSUB.people = 'people'; LSS('lr_x5_tab', tab); S.q = ''; S.sx = ''; S.cc = ''; } S.seg = v; S.pn = 60; return paint();
        case 'gocc': tab = 'places'; LASTSUB.audience = 'places'; S.plc = 'acc'; S.plcC = v; S.plcR = ''; LSS('lr_x5_tab', tab); return paint();
        case 'plc': S.plc = v; return paint(true);
        case 'plcC': S.plcC = v || ''; S.plcR = ''; return paint(true);
        case 'plcR': S.plcR = v || ''; return paint(true);
        case 'more': S.pn += 100; return paint(true);
        case 'vmore': S.vn += 100; return paint(true);
        case 'vf': S.vf = v; S.vn = 60; return paint(true);
        case 'sel': S.sel[id] = !S.sel[id]; if (!S.sel[id]) delete S.sel[id]; return paint(true);
        case 'selall': { var vis = pList().slice(0, S.pn), on = vis.length && vis.every(function (u) { return S.sel[u.uid]; }); vis.forEach(function (u) { if (on) delete S.sel[u.uid]; else S.sel[u.uid] = true; }); return paint(true); }
        case 'bclr': S.sel = {}; armed = ''; return paint(true);
        case 'bstar': { var sm = jget(STARK, {}); selUsers().forEach(function (u) { sm[u.uid] = 1; }); LSS(STARK, JSON.stringify(sm)); say('Starred ' + selUsers().length + ' people'); return paint(true); }
        case 'bcsv': return csvPeople(selUsers(), 'lunarise-selected-learners.csv');
        case 'bgift': { if (!arm('bg' + v)) return; var okG = await bulk('Giving PRO', function (u) { return H.adm('adm_ctl', { uid: u.uid, what: 'pro', days: +v }); }); logA('Gave ' + pLabel(+v) + ' PRO to ' + okG + ' people'); S.sel = {}; return reAccts(); }
        case 'bmsg': { var txt = String(S.bm || ''); if (txt.trim().length < 2) return say('Write a message first'); if (!arm('bm')) return; var okM = await bulk('Sending', function (u) { return H.adm('adm_ctl', { uid: u.uid, what: 'msg', text: txt }); }); logA('Messaged ' + okM + ' people: “' + txt.slice(0, 60) + '”'); S.sel = {}; return paint(true); }
        case 'star': { var s2 = jget(STARK, {}); if (s2[id]) delete s2[id]; else s2[id] = 1; LSS(STARK, JSON.stringify(s2)); reloadNS(); return drawer(); }
        case 'copyv': return cp(v, 'Copied');
        case 'csvu': return tab === 'people' ? csvPeople(pList(), 'lunarise-learners.csv') : csvPeople(ACC(), 'lunarise-all-learners.csv');
        case 'csvdev': { var L = vList(); if (!L.length) return say('Nothing to export'); return csv('lunarise-devices.csv', ['Device', 'Name', 'Signed up', 'PRO', 'App', 'Country', 'City', 'System', 'Browser', 'Type', 'Language', 'XP', 'First seen', 'Last seen'], L.map(function (x) { return [x.dv, x.n, x.r ? 'yes' : 'no', x.p > 0 ? 'yes' : 'no', x.a ? 'yes' : 'no', cname(x.cc), x.ct, (x.os || '') + (x.osv ? ' ' + x.osv : ''), x.br, x.ty, x.lg, x.xp, x.f ? new Date(x.f).toISOString() : '', x.t ? new Date(x.t).toISOString() : '']; })); }
        case 'gift': { var u0 = cur(); await H.adm('adm_ctl', { uid: u0, what: 'pro', days: +v }); say('🎁 ' + pLabel(+v) + ' of PRO sent'); logA('Gave ' + pLabel(+v) + ' PRO to ' + nameOf(u0), u0); return reAccts(); }
        case 'unpro': if (!arm('unpro')) return; await H.adm('adm_ctl', { uid: cur(), what: 'unpro' }); say('PRO removed'); logA('Removed PRO from ' + nameOf(cur()), cur()); return reAccts();
        case 'ban': if (!arm('ban')) return; await H.adm('adm_ctl', { uid: cur(), what: 'ban', reason: String(S.why || '').trim() }); say('Blocked'); logA('Blocked ' + nameOf(cur()), cur()); return reAccts();
        case 'unban': await H.adm('adm_ctl', { uid: cur(), what: 'unban' }); say('Unblocked'); logA('Unblocked ' + nameOf(cur()), cur()); return reAccts();
        case 'reset': if (!arm('reset')) return; await H.adm('adm_ctl', { uid: cur(), what: 'reset' }); say('Progress reset'); logA('Reset progress of ' + nameOf(cur()), cur()); return reAccts();
        case 'msg': { var m = A.querySelector('#x5-msg'); if (!m || m.value.trim().length < 2) return say('Write a message first'); await H.adm('adm_ctl', { uid: cur(), what: 'msg', text: m.value }); logA('Messaged ' + nameOf(cur()) + ': “' + m.value.slice(0, 60) + '”', cur()); m.value = ''; return say('Message sent'); }
        case 'setxp': { var gv = A.querySelector('#x5-gp'); if (!gv || gv.value === '' || !(+gv.value >= 0)) return say('Write a number'); await H.adm('adm_ctl', { uid: cur(), what: 'xp', set: Math.round(+gv.value) }); logA('Set game XP of ' + nameOf(cur()) + ' to ' + Math.round(+gv.value), cur()); say('Game XP set'); return reAccts(); }
        case 'ibv': IB.view = v; IB.th = ''; IB.thd = null; return paint(true);
        case 'ibf': IB.f = v; return paint(true);
        case 'ibreload': IB.d = null; return paint(true);
        case 'ibalerts': return alertsOn();
        case 'ibt': IB.th = id; IB.draft = ''; return ibThread(id);
        case 'ibback': IB.th = ''; IB.thd = null; return paint(true);
        case 'ibs': {
          var it = ((IB.d || {}).fb || []).filter(function (x) { return x.id === id; })[0]; if (!it) return;
          if (v === 'del' && !arm('ibdel' + id)) return;
          if (v === 'del') IB.d.fb = IB.d.fb.filter(function (x) { return x !== it; }); else it.st = v; armed = ''; paint(true);
          try { await H.adm('adm_fb_set', { id: id, st: v }); say(v === 'del' ? 'Deleted' : v === 'done' ? 'Marked as done' : 'Reopened'); } catch (x2) { say('Could not save. Try again.'); IB.d = null; paint(true); }
          return;
        }
        case 'ibsend': {
          var rt = A.querySelector('#x5-ibr'), tx = rt && rt.value.trim(); if (!tx || !IB.th) return say('Write a reply first'); b.disabled = true;
          try { await H.adm('adm_sup_reply', { th: IB.th, text: tx }); if (IB.thd && IB.thd.msgs) IB.thd.msgs.push({ f: 'a', x: tx, t: Date.now() }); var th0 = (IB.d.sup || []).filter(function (x) { return x.id === IB.th; })[0]; if (th0) { th0.last = tx; th0.lf = 'a'; th0.t = Date.now(); } IB.draft = ''; logA('Replied in a support chat'); paint(true); var tb = A.querySelector('.x5-thread'); if (tb) tb.scrollTop = tb.scrollHeight; } catch (x3) { b.disabled = false; say('Could not send: ' + errMsg(x3)); }
          return;
        }
        case 'thdel': { if (!arm('thdel')) return; var tid = IB.th; IB.d.sup = (IB.d.sup || []).filter(function (x) { return x.id !== tid; }); IB.th = ''; IB.thd = null; paint(true); try { await H.adm('adm_sup', { th: tid, del: 1 }); say('Chat deleted'); } catch (x4) { say('Could not delete'); IB.d = null; paint(true); } return; }
        case 'tcreload': TC.d = null; TC.cls = {}; return paint(true);
        case 'topen': TC.open = TC.open === id ? '' : id; return paint(true);
        case 'copen': TC.copen = TC.copen === id ? '' : id; return paint(true);
        case 'cdel': { if (!arm('cdel' + id)) return; await H.adm('adm_cls_del', { code: id }); say('Class ' + id + ' deleted'); logA('Deleted class ' + id); delete TC.cls[id]; TC.copen = ''; TC.d = null; return paint(true); }
        case 'nk': S.an.k = v; return paint(true);
        case 'pubnews': { var an = S.an; if (!String(an.t).trim()) return say('Add a title'); var jn = await H.adm('adm_news', { kind: an.k, title: an.t.trim(), body: an.b, btn: '', link: '', days: Math.max(1, Math.min(30, +an.d || 7)) }); D.stats = D.stats || {}; D.stats.news = jn && jn.news; logA('Published announcement: ' + an.t.trim().slice(0, 50)); S.an.t = ''; S.an.b = ''; say('Published'); return paint(true); }
        case 'unnews': { if (!arm('unnews')) return; await H.adm('adm_news', { clear: 1 }); if (D.stats) D.stats.news = null; logA('Removed the announcement'); say('Removed'); return paint(true); }
        case 'push': { var pt = String(S.an.pt).trim(), pb = String(S.an.pb).trim(); if (!pt || !pb) return say('Add a title and a message'); if (!arm('push')) return; var jp = await H.adm('adm_push', { title: pt, body: pb }, 120000) || {}; logA('Sent notification “' + pt.slice(0, 40) + '” to ' + fmt(jp.sent) + ' devices'); S.an.pt = ''; S.an.pb = ''; say('Sent to ' + fmt(jp.sent) + ' of ' + fmt(jp.devices) + ' devices'); return paint(true); }
        case 'flag': {
          var f0 = (D.stats || {}).flags || {}, on0 = f0[v] === false, o0 = {}; o0[v] = on0; b.setAttribute('aria-checked', String(on0));
          try { var jf = await H.adm('adm_flags', { flags: o0 }); D.stats = D.stats || {}; D.stats.flags = jf && jf.flags; H.applyFlags && H.applyFlags(jf.flags); logA((on0 ? 'Switched on ' : 'Switched off ') + v); say(on0 ? 'Switched on' : 'Switched off'); } catch (x5) { b.setAttribute('aria-checked', String(!on0)); say(errMsg(x5)); }
          return;
        }
        case 'plan': S.plan = +v; return paint(true);
        case 'pf': S.pf = v; return paint(true);
        case 'cp': return cp(v, v + ' copied');
        case 'cl': return cp(inviteLink(v), 'Invite link copied');
        case 'cpall': return cp(S.made.join('\n'), S.made.length + ' codes copied');
        case 'shr': try { await navigator.share({ title: 'LunaRise PRO', text: 'Your LunaRise PRO code (' + pLabel(S.madeDays) + '): ' + S.made.join(', ') + '\nTap to open: ' + inviteLink(S.made[0]) }); } catch (x) { } return;
        case 'del': if (!arm('del:' + v)) return; await H.adm('adm_code_del', { code: v }); say(v + ' deleted'); D.promos = await H.adm('adm_promos'); return paint(true);
        case 'csvp': return csv('lunarise-promo-codes.csv', ['Code', 'Note', 'PRO days', 'Status', 'Created', 'Valid until', 'Redeemed', 'Redeemed by', 'E-mail'], ((D.promos && D.promos.codes) || []).map(function (c) { return [c.code, c.n, c.d, c.st, c.c ? new Date(c.c).toISOString().slice(0, 10) : '', c.vu ? new Date(c.vu).toISOString().slice(0, 10) : '', c.at ? new Date(c.at).toISOString().slice(0, 16).replace('T', ' ') : '', c.who ? c.who.n : '', c.who ? c.who.e : '']; }));
        case 'make': {
          var cdv = Math.floor(+((A.querySelector('#x5-cd') || {}).value)); if (S.plan === -1 && !(cdv >= 1 && cdv <= 3650)) return say('Enter a length from 1 to 3650 days'); var days = S.plan === -1 ? cdv : S.plan;
          var cu = ((A.querySelector('#x5-cu') || {}).value || '').trim().toUpperCase().replace(/\s+/g, ''), n = Math.max(1, Math.min(100, Math.floor(+((A.querySelector('#x5-n') || {}).value) || 1))), vu = +((A.querySelector('#x5-vu') || {}).value) || 0, note = (A.querySelector('#x5-pnote') || {}).value || '';
          if (cu && !/^[A-Z0-9][A-Z0-9_-]{3,23}$/.test(cu)) return say('Code name: 4–24 letters or digits');
          b.disabled = true; var j2; try { j2 = await H.adm('adm_codes', { n: cu ? 1 : n, days: days, valid: vu, note: note, custom: cu }); } catch (x) { b.disabled = false; return say(String(x.message) === 'exists' ? 'That code name already exists' : '⚠ ' + errMsg(x)); }
          b.disabled = false; S.made = (j2 && j2.codes) || []; S.madeDays = days; S.cu = ''; S.note = ''; say(S.made.length + ' code' + (S.made.length > 1 ? 's' : '') + ' created'); logA('Created ' + S.made.length + ' promo code' + (S.made.length > 1 ? 's' : '') + ' (' + pLabel(days) + ')' + (note ? ' for ' + note : '')); try { D.promos = await H.adm('adm_promos'); } catch (x) { } return paint(true);
        }
        case 'resync': Object.keys(P).forEach(function (k) { P[k].ut = -1; P[k].t = 0; }); PQ.id = (PQ.id || 0) + 1; PQ.run = 0; enrich(); say('Reading every learner again'); return paint(true);
        case 'clrrec': if (!arm('clrrec')) return; PQ.id = (PQ.id || 0) + 1; PQ.run = 0; pClear(); RCX = null; say('Stored records forgotten'); setTimeout(enrich, 300); return paint(true);
        case 'clrlog': LSS(LOGK, '[]'); say('Log cleared'); return paint(true);
        case 'relog': if (H.relog) H.relog().then(function () { loadAll(); }); return;
        case 'backup': { var bk = JSON.stringify({ at: new Date().toISOString(), stats: D.stats, dash: D.dash, accts: D.accts, promos: D.promos, records: P, notes: NS.note, stars: NS.star, log: jget(LOGK, []) }); try { var bb = new Blob([bk], { type: 'application/json' }), aa = document.createElement('a'); aa.href = URL.createObjectURL(bb); aa.download = 'lunarise-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(aa); aa.click(); setTimeout(function () { aa.remove(); URL.revokeObjectURL(aa.href); }, 1500); say('Backup saved'); } catch (x) { cp(bk, 'Backup copied as text'); } return; }
      }
    } catch (x) { say('⚠ ' + errMsg(x)); }
  }

  /* ================= look: liquid glass ================= */
  function css() {
    if (document.getElementById('x5-css')) return;
    var s = document.createElement('style'); s.id = 'x5-css';
    s.textContent = [
      '#adm4.x5{--bg0:#070914;--pn0:#10142a;--tx:#f2f4ff;--mu:#a7afcf;--mu2:#7480a6;--ln:rgba(255,255,255,.10);--ln2:rgba(255,255,255,.18);--gl:rgba(255,255,255,.075);--gl2:rgba(255,255,255,.14);--hi:rgba(255,255,255,.34);--sh:0 24px 60px -28px rgba(0,0,0,.75);--ac:#8f86ff;--up:#3fd68a;--dn:#ff7b7b;',
      '--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef;--s8:#eb6263;--sw:#ef6fa6;--sm:#4f9cf0;--su:#5d6683;',
      'position:fixed;inset:0;z-index:2147482000;display:flex;color:var(--tx);background:var(--bg0);font:14px/1.45 Outfit,Inter,system-ui,-apple-system,sans-serif;opacity:0;transform:scale(.985);transition:opacity .28s,transform .35s cubic-bezier(.2,.8,.2,1);-webkit-font-smoothing:antialiased;color-scheme:dark}',
      '#adm4.x5[data-th=light]{--bg0:#eef1fb;--pn0:#fff;--tx:#141832;--mu:#4f5a80;--mu2:#7d86a8;--ln:rgba(20,26,60,.09);--ln2:rgba(20,26,60,.16);--gl:rgba(255,255,255,.62);--gl2:rgba(255,255,255,.85);--hi:rgba(255,255,255,.95);--sh:0 20px 50px -30px rgba(30,40,90,.45);--ac:#5546e0;--up:#0f9a55;--dn:#d43c3c;--s1:#257de0;--s2:#f47230;--s3:#00a37f;--s4:#c98a00;--s5:#e2558f;--s6:#008a17;--s7:#6a4ce2;--s8:#ec4647;--sw:#df4f8e;--sm:#2f7fdc;--su:#a3abc4;color-scheme:light}',
      'html body #adm4.x5 :is(header,nav,main,aside){opacity:1!important;pointer-events:auto!important}html body #adm4.x5 :is(input,textarea,select):focus{box-shadow:none!important}html body #adm4 .x5-se input:focus{border-color:transparent!important}html body #adm4 .x5-in:focus,html body #adm4 .x5-sel:focus{border-color:var(--ac)!important;box-shadow:0 0 0 3px rgba(143,134,255,.2)!important}',
      '#adm4.x5.in{opacity:1;transform:none}#adm4.x5 *{box-sizing:border-box}html.a4-open,html.a4-open body{overflow:hidden!important}',
      '#adm4 :where(button){font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}#adm4 .x5-i{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '#adm4 .x5-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}#adm4 .x5-bg i{position:absolute;width:60vmax;height:60vmax;border-radius:50%;filter:blur(70px);opacity:.55}',
      '#adm4 .x5-bg i:nth-child(1){left:-18vmax;top:-22vmax;background:radial-gradient(circle,#4b3cff 0,transparent 65%)}#adm4 .x5-bg i:nth-child(2){right:-20vmax;top:10vh;background:radial-gradient(circle,#0f8bd6 0,transparent 62%);opacity:.4}#adm4 .x5-bg i:nth-child(3){left:20vw;bottom:-30vmax;background:radial-gradient(circle,#c2338f 0,transparent 62%);opacity:.32}',
      '#adm4[data-th=light] .x5-bg i{opacity:.28}',
      /* glass */
      '#adm4 .x5-side,#adm4 .x5-top,#adm4 .x5-dp,#adm4 .x5-cmb,#adm4 .x5-bulk,#adm4 .x5-tip,#adm4 .x5-toast{background:linear-gradient(150deg,var(--gl2),var(--gl));border:1px solid var(--ln2);box-shadow:inset 0 1px 0 var(--hi),var(--sh);-webkit-backdrop-filter:blur(28px) saturate(175%);backdrop-filter:blur(28px) saturate(175%)}',
      '#adm4 .x5-side{position:relative;z-index:3;width:240px;flex:none;margin:12px 0 12px 12px;border-radius:26px;display:flex;flex-direction:column;padding:14px 10px;overflow:hidden}',
      '#adm4 .x5-brand{display:flex;align-items:center;gap:10px;padding:6px 8px 14px}#adm4 .x5-brand b{display:block;font-size:16.5px;letter-spacing:-.01em}#adm4 .x5-brand small{color:var(--mu);font-size:12px}',
      '#adm4 .x5-logo{display:grid;place-items:center;width:38px;height:38px;border-radius:13px;background:linear-gradient(140deg,#a99bff,#5b47ff);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 10px 24px -10px #5b47ff}#adm4 .x5-logo .x5-i{fill:currentColor;stroke:none}',
      '#adm4 .x5-nav{flex:1;overflow:auto;display:flex;flex-direction:column;gap:2px;scrollbar-width:none}#adm4 .x5-nav::-webkit-scrollbar{display:none}',
      '#adm4 .x5-nb{position:relative;display:flex;align-items:center;gap:11px;width:100%;padding:9px 12px;border-radius:14px;color:var(--mu);font-weight:500;text-align:left;transition:background .2s,color .2s}#adm4 .x5-nb:hover{color:var(--tx);background:var(--gl)}',
      '#adm4 .x5-nb.on{color:var(--tx);background:radial-gradient(120% 140% at var(--mx,30%) var(--my,0%),rgba(255,255,255,.22),rgba(255,255,255,.06) 60%);box-shadow:inset 0 1px 0 var(--hi),inset 0 0 0 1px var(--ln2)}#adm4 .x5-nb.on .x5-i{color:var(--ac)}',
      '#adm4 .x5-nb .tx{flex:1}#adm4 .x5-nb .n{font-size:11.5px;font-weight:700;color:var(--mu2)}#adm4 .x5-nb[data-v=inbox] .n:not(:empty){color:#fff;background:#ef4b6a;border-radius:99px;padding:1px 7px}',
      '#adm4 .x5-sfoot{display:flex;flex-direction:column;gap:4px;padding-top:10px;border-top:1px solid var(--ln)}#adm4 .x5-sfoot .x5-b{justify-content:flex-start}',
      '#adm4 .x5-main{position:relative;z-index:2;flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}',
      '#adm4 .x5-top{display:flex;align-items:center;gap:8px;margin:12px 12px 0;padding:8px 10px 8px 18px;border-radius:22px}#adm4 .x5-top h1{margin:0;font-size:19px;font-weight:700;letter-spacing:-.01em}#adm4 .x5-top .sp{flex:1}',
      '#adm4 .x5-upd{display:flex;align-items:center;gap:6px;color:var(--mu);font-size:12.5px}#adm4 .x5-upd i,#adm4 .live{width:8px;height:8px;border-radius:50%;background:var(--up);box-shadow:0 0 0 0 var(--up);animation:x5p 2.2s infinite}@keyframes x5p{0%{box-shadow:0 0 0 0 rgba(63,214,138,.55)}70%{box-shadow:0 0 0 9px rgba(63,214,138,0)}100%{box-shadow:0 0 0 0 rgba(63,214,138,0)}}',
      '#adm4 .x5-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}#adm4 .x5-wrap{max-width:1360px;margin:0 auto;padding:18px 18px 90px}',
      /* liquid buttons */
      '#adm4 .x5-b{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:8px 15px;border-radius:999px;font-weight:600;font-size:13.5px;white-space:nowrap;color:var(--tx);background:linear-gradient(160deg,var(--gl2),var(--gl));border:1px solid var(--ln2);box-shadow:inset 0 1px 0 var(--hi),inset 0 -1px 0 rgba(0,0,0,.12),0 6px 18px -10px rgba(0,0,0,.55);overflow:hidden;transition:transform .18s cubic-bezier(.3,1.6,.5,1),box-shadow .2s,background .2s}',
      '#adm4 .x5-b::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(90px 60px at var(--mx,50%) var(--my,0%),rgba(255,255,255,.38),transparent 70%);opacity:0;transition:opacity .25s}#adm4 .x5-b:hover::before{opacity:1}',
      '#adm4 .x5-b::after{content:"";position:absolute;left:12%;right:12%;top:1px;height:45%;border-radius:999px;background:linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,0));pointer-events:none}',
      '#adm4 .x5-b:hover{transform:translateY(-1px)}#adm4 .x5-b:active{transform:scale(.95)}#adm4 .x5-b:disabled{opacity:.5;pointer-events:none}',
      '#adm4 .x5-b.pri{color:#fff;border-color:rgba(255,255,255,.3);background:linear-gradient(160deg,#9d8fff,#5b47ff 55%,#4334d6);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 12px 26px -12px #5b47ff}',
      '#adm4 .x5-b.bad{color:#ffb4b4;background:linear-gradient(160deg,rgba(255,90,90,.22),rgba(255,90,90,.08));border-color:rgba(255,120,120,.35)}#adm4[data-th=light] .x5-b.bad{color:#c22d2d}',
      '#adm4 .x5-b.armed{color:#fff;background:linear-gradient(160deg,#ff7a7a,#d93a3a);animation:x5sh .35s}@keyframes x5sh{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}',
      '#adm4 .x5-b.sm{min-height:32px;padding:6px 12px;font-size:12.5px}#adm4 .x5-b.ic{width:38px;padding:0}#adm4 .x5-b.sm.ic{width:32px}#adm4 .x5-b.wide{width:100%;min-height:46px}',
      '#adm4 .x5-b.ghost{background:none;border-color:transparent;box-shadow:none;color:var(--mu);font-weight:500}#adm4 .x5-b.ghost::after{display:none}#adm4 .x5-b.ghost:hover{background:var(--gl);color:var(--tx)}',
      '#adm4 .x5-b.srch{min-width:200px;justify-content:flex-start;color:var(--mu);font-weight:500}#adm4 .x5-b.srch kbd{margin-left:auto}#adm4 kbd{font:600 11px ui-monospace,monospace;padding:2px 6px;border-radius:6px;border:1px solid var(--ln2);background:var(--gl);color:var(--mu)}',
      '#adm4 .spin .x5-i{animation:x5r .9s linear infinite}@keyframes x5r{to{transform:rotate(360deg)}}',
      '#adm4 .x5-b:focus-visible,#adm4 .x5-nb:focus-visible,#adm4 .x5-chip:focus-visible,#adm4 .x5-pr:focus-visible,#adm4 tr.cl:focus-visible{outline:2px solid var(--ac);outline-offset:2px}',
      /* chips */
      '#adm4 .x5-chips{display:flex;flex-wrap:wrap;gap:6px}#adm4 .x5-chip{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;color:var(--mu);font-weight:600;font-size:12.5px;background:var(--gl);border:1px solid var(--ln);transition:all .2s}',
      '#adm4 .x5-chip b{font-weight:700;color:var(--mu2)}#adm4 .x5-chip:hover{color:var(--tx)}#adm4 .x5-chip.on{color:var(--tx);background:radial-gradient(120% 160% at var(--mx,50%) 0,rgba(255,255,255,.3),rgba(143,134,255,.22) 70%);border-color:rgba(160,150,255,.55);box-shadow:inset 0 1px 0 var(--hi)}#adm4 .x5-chip.on b{color:var(--tx)}',
      /* header + grid + cards */
      '#adm4 .x5-subnav{margin:0 0 14px}#adm4 .x5-subnav .x5-chip{padding:9px 16px;font-size:13.5px}',
      '#adm4 .x5-hd{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin:6px 2px 16px}#adm4 .x5-hd h2{margin:0;font-size:clamp(24px,3.2vw,32px);font-weight:700;letter-spacing:-.025em}#adm4 .x5-hd p{margin:4px 0 0;color:var(--mu)}#adm4 .x5-hd .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '#adm4 .x5-g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;align-items:start}#adm4 .x5-g>.x5-c{margin-top:0!important}#adm4 .x5-c{grid-column:span 12;min-width:0;padding:18px;border-radius:24px;background:linear-gradient(160deg,var(--gl2),var(--gl) 40%,rgba(255,255,255,.03));border:1px solid var(--ln);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),var(--sh)}',
      '#adm4[data-th=light] .x5-c{background:linear-gradient(160deg,#fff,rgba(255,255,255,.75))}',
      '#adm4 .x5-c.s3{grid-column:span 3}#adm4 .x5-c.s4{grid-column:span 4}#adm4 .x5-c.s5{grid-column:span 5}#adm4 .x5-c.s6{grid-column:span 6}#adm4 .x5-c.s7{grid-column:span 7}#adm4 .x5-c.s8{grid-column:span 8}',
      '#adm4 .x5-c>header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px}#adm4 .x5-c h3{margin:0;font-size:15.5px;font-weight:650}#adm4 .x5-c header p{margin:2px 0 0;color:var(--mu);font-size:12.5px}',
      '#adm4 .x5-c+.x5-c,#adm4 .x5-kg+.x5-c,#adm4 .x5-kg+.x5-g,#adm4 .x5-hero+.x5-kg,#adm4 .x5-alrt+.x5-kg,#adm4 .x5-bulk+.x5-c{margin-top:14px}',
      '#adm4 .x5-kg{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}#adm4 .x5-kg.sm{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:12px}',
      '#adm4 .x5-k{position:relative;overflow:hidden;padding:15px 16px 12px;border-radius:22px;background:linear-gradient(160deg,var(--gl2),var(--gl));border:1px solid var(--ln);box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}',
      '#adm4 .x5-k::before{content:"";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:var(--kc);opacity:.14;filter:blur(18px)}',
      '#adm4 .x5-k .t{display:flex;align-items:center;gap:8px;color:var(--mu);font-size:12.5px;font-weight:600}#adm4 .x5-k .t i{display:grid;place-items:center;width:28px;height:28px;border-radius:10px;color:var(--kc);background:color-mix(in srgb,var(--kc) 16%,transparent)}#adm4 .x5-k .t .x5-i{width:16px;height:16px}',
      '#adm4 .x5-k .v{margin:8px 0 2px;font-size:clamp(22px,2.6vw,30px);font-weight:750;letter-spacing:-.025em;line-height:1.1;font-variant-numeric:tabular-nums}#adm4 .x5-k .d{font-size:12px;color:var(--mu)}#adm4 .x5-sp{display:block;width:100%;height:28px;margin-top:8px}',
      '#adm4 .up{color:var(--up);font-weight:650}#adm4 .dn{color:var(--dn);font-weight:650}#adm4 .mu{color:var(--mu2)}',
      '#adm4 .x5-hero{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;padding:24px 26px;margin-bottom:14px;border-radius:28px;background:radial-gradient(120% 140% at 0 0,rgba(143,134,255,.34),transparent 55%),radial-gradient(100% 120% at 100% 100%,rgba(0,168,136,.18),transparent 60%),linear-gradient(160deg,var(--gl2),var(--gl));border:1px solid var(--ln2);box-shadow:inset 0 1px 0 var(--hi),var(--sh)}',
      '#adm4 .x5-hero .big small{display:block;color:var(--mu);font-weight:600}#adm4 .x5-hero .big b{display:block;font-size:clamp(44px,7vw,70px);font-weight:800;letter-spacing:-.04em;line-height:1.02;margin:4px 0}#adm4 .x5-hero .big span{display:flex;align-items:center;gap:8px;color:var(--mu)}',
      '#adm4 .x5-hero .hs{display:flex;flex-wrap:wrap;gap:10px}#adm4 .x5-hero .hs div{min-width:96px;padding:12px 16px;border-radius:18px;background:var(--gl);border:1px solid var(--ln);text-align:center}#adm4 .x5-hero .hs b{display:block;font-size:22px;font-weight:750}#adm4 .x5-hero .hs span{font-size:11.5px;color:var(--mu)}',
      '#adm4 .x5-split{display:flex;width:100%;height:10px;border-radius:99px;overflow:hidden;gap:2px;background:var(--gl)}#adm4 .x5-split i{display:block;height:100%;min-width:0}#adm4 .x5-split i:first-child{border-radius:99px 0 0 99px}#adm4 .x5-split i:last-child{border-radius:0 99px 99px 0}',
      /* charts */
      '#adm4 .x5-ch{position:relative;width:100%}#adm4 .x5-ch svg{display:block}#adm4 .gl{stroke:var(--ln);stroke-width:1}#adm4 .ax{fill:var(--mu2);font-size:11px;font-family:inherit}#adm4 .xh{stroke:var(--mu2);stroke-width:1;stroke-dasharray:3 3}#adm4 .dv{fill:var(--tx);font-size:18px;font-weight:750;font-family:inherit}#adm4 .tr{stroke:var(--gl2)}',
      '#adm4 .x5-lg{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;color:var(--mu);font-size:12.5px}#adm4 .x5-lg span{display:inline-flex;align-items:center;gap:6px}#adm4 .x5-lg i{width:10px;height:10px;border-radius:3px}',
      '#adm4 .x5-tip{position:fixed;left:0;top:0;z-index:30;display:none;min-width:140px;padding:9px 12px;border-radius:14px;font-size:12.5px;pointer-events:none}#adm4 .x5-tip b{display:block;margin-bottom:3px}#adm4 .x5-tip span{display:flex;align-items:center;gap:6px;color:var(--mu)}#adm4 .x5-tip span i{width:8px;height:8px;border-radius:2px}#adm4 .x5-tip em{margin-left:auto;padding-left:12px;font-style:normal;font-weight:700;color:var(--tx)}',
      '#adm4 .x5-dn{display:flex;align-items:center;gap:18px;flex-wrap:wrap}#adm4 .x5-dn svg{width:150px;height:150px;flex:none}#adm4 .x5-dn circle[data-tip]{cursor:pointer;transition:stroke-width .2s}#adm4 .x5-dn circle[data-tip]:hover{stroke-width:17}',
      '#adm4 .x5-dl{flex:1;min-width:150px;display:flex;flex-direction:column;gap:7px}#adm4 .x5-dl div{display:flex;align-items:center;gap:8px;font-size:13px}#adm4 .x5-dl i{width:10px;height:10px;border-radius:3px;flex:none}#adm4 .x5-dl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#adm4 .x5-dl em{font-style:normal;color:var(--mu2);width:48px;text-align:right}',
      '#adm4 .x5-bl{display:flex;flex-direction:column;gap:10px}#adm4 .x5-bl .r.cl{cursor:pointer;border-radius:10px;margin:-4px;padding:4px}#adm4 .x5-bl .r.cl:hover{background:var(--gl)}#adm4 .x5-bl .l{display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:5px}#adm4 .x5-bl .l span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#adm4 .x5-bl .l b{font-variant-numeric:tabular-nums}#adm4 .x5-bl .l em{font-style:normal;color:var(--mu2);font-size:12px;min-width:44px;text-align:right}',
      '#adm4 .x5-bl .t{height:8px;border-radius:99px;background:var(--gl)}#adm4 .x5-bl .t i{display:block;height:100%;border-radius:99px;transition:width .6s cubic-bezier(.2,.8,.2,1)}#adm4 .x5-bl .fm{display:flex;gap:2px;height:4px;margin-top:3px}#adm4 .x5-bl .fm b{display:block;height:100%;border-radius:99px}',
      '#adm4 .x5-ring{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12.5px;color:var(--mu)}#adm4 .x5-ring svg{width:96px;height:96px}#adm4 .x5-rings{display:flex;flex-wrap:wrap;justify-content:space-around;gap:10px}',
      '#adm4 .x5-fn{display:flex;flex-direction:column;gap:10px}#adm4 .x5-fn div{display:grid;grid-template-columns:minmax(0,130px) 1fr 60px;align-items:center;gap:10px;font-size:13px}#adm4 .x5-fn i{height:12px;border-radius:99px;background:var(--gl)}#adm4 .x5-fn i b{display:block;height:100%;border-radius:99px}#adm4 .x5-fn em{font-style:normal;font-weight:700;text-align:right}',
      '#adm4 .x5-ins p{margin:0 0 8px;padding:10px 12px;border-radius:14px;background:var(--gl);color:var(--mu);font-size:13px}#adm4 .x5-ins b{color:var(--tx)}#adm4 .x5-bigstat b{display:block;font-size:34px;font-weight:800}#adm4 .x5-bigstat span{color:var(--mu);font-size:12.5px}',
      /* lists, tables */
      '#adm4 .x5-al{display:flex;flex-direction:column;gap:8px}#adm4 .x5-al div{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--gl);font-size:13px}#adm4 .x5-al div>i{width:8px;height:8px;border-radius:50%;flex:none;background:var(--mu2)}#adm4 .x5-al .r>i{background:var(--dn)}#adm4 .x5-al .y>i{background:#f2b33d}#adm4 .x5-al .g>i{background:var(--up)}#adm4 .x5-al .b>i{background:var(--s1)}#adm4 .x5-al span{flex:1}',
      '#adm4 .x5-pl{display:flex;flex-direction:column;gap:4px}#adm4 .x5-pr{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:14px;text-align:left;transition:background .2s}#adm4 .x5-pr:hover{background:var(--gl)}#adm4 .x5-pr.un{background:rgba(143,134,255,.12)}#adm4 .x5-pr .w{flex:1;min-width:0}#adm4 .x5-pr .w b{display:block;font-weight:600}#adm4 .x5-pr small{color:var(--mu);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}',
      '#adm4 .x5-rk{width:22px;text-align:center;color:var(--mu2);font-weight:700}#adm4 .x5-av{position:relative;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;font-weight:700;color:#fff;background:linear-gradient(140deg,hsl(var(--h) 70% 62%),hsl(calc(var(--h) + 40) 65% 45%))}#adm4 .x5-av img{width:100%;height:100%;border-radius:50%;object-fit:cover}#adm4 .x5-av.big{width:56px;height:56px;font-size:22px}#adm4 .x5-av .on{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:var(--up);border:2px solid var(--pn0)}',
      '#adm4 .x5-sx{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;font-size:11px;font-weight:700;vertical-align:1px}#adm4 .x5-sx.f{color:var(--sw);background:color-mix(in srgb,var(--sw) 18%,transparent)}#adm4 .x5-sx.m{color:var(--sm);background:color-mix(in srgb,var(--sm) 18%,transparent)}#adm4 .x5-star{color:#f2b33d}',
      '#adm4 .x5-tag{display:inline-flex;align-items:center;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:650;background:var(--gl);border:1px solid var(--ln);color:var(--mu);white-space:nowrap}#adm4 .x5-tag.g{color:var(--up);background:rgba(63,214,138,.12);border-color:rgba(63,214,138,.3)}#adm4 .x5-tag.y{color:#f2b33d;background:rgba(242,179,61,.12);border-color:rgba(242,179,61,.3)}#adm4 .x5-tag.r{color:var(--dn);background:rgba(255,123,123,.12);border-color:rgba(255,123,123,.3)}#adm4 .x5-tag.v{color:#b3aaff;background:rgba(143,134,255,.14);border-color:rgba(143,134,255,.35)}#adm4 .x5-tag.b{color:#7cc0ff;background:rgba(51,140,237,.14);border-color:rgba(51,140,237,.3)}',
      '#adm4[data-th=light] .x5-tag.v{color:#5546e0}#adm4[data-th=light] .x5-tag.b{color:#1f6cc4}#adm4[data-th=light] .x5-tag.y{color:#9a6a00}',
      '#adm4 .x5-tw{overflow:auto;margin:0 -4px;-webkit-overflow-scrolling:touch}#adm4 .x5-t{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}#adm4 .x5-t th{position:sticky;top:0;text-align:left;font-size:11.5px;font-weight:650;color:var(--mu2);text-transform:uppercase;letter-spacing:.04em;padding:8px 10px;border-bottom:1px solid var(--ln);white-space:nowrap}',
      '#adm4 .x5-t td{padding:9px 10px;border-bottom:1px solid var(--ln);vertical-align:middle}#adm4 .x5-t td small{display:block;color:var(--mu2);font-size:11.5px}#adm4 .x5-t .r{text-align:right}#adm4 .x5-t .nw{white-space:nowrap}#adm4 .x5-t .nw .x5-b{margin-left:4px}#adm4 .x5-t tr.cl{cursor:pointer}#adm4 .x5-t tr.cl:hover td{background:var(--gl)}#adm4 .x5-t tr.sel td{background:rgba(143,134,255,.1)}#adm4 .x5-t .ck{width:36px}#adm4 .x5-t.ppl td{white-space:nowrap}',
      '#adm4 .x5-t.cls td.ok{color:var(--up)}#adm4 .x5-t.cls td.pr{color:#f2b33d}#adm4 .x5-t.cls td.fast{background:rgba(255,123,123,.1)}',
      '#adm4 .x5-nm{display:flex;align-items:center;gap:10px;min-width:200px}#adm4 .x5-nm b{display:block;font-weight:600}#adm4 .x5-dv{display:inline-flex;align-items:center;gap:8px}#adm4 .x5-dv b{display:block;font-weight:600}#adm4 .x5-dv .x5-i{color:var(--mu)}#adm4 .x5-pl1{white-space:nowrap}#adm4 .x5-fl{font-size:16px}',
      '#adm4 .x5-cb{display:grid;place-items:center;width:20px;height:20px;border-radius:6px;border:1.5px solid var(--ln2);background:var(--gl)}#adm4 .x5-cb.on{background:var(--ac);border-color:var(--ac);color:#fff}#adm4 .x5-cb .x5-i{width:13px;height:13px;stroke-width:3}',
      '#adm4 .x5-fr{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#adm4 .x5-se{flex:1;min-width:220px;display:flex;align-items:center;gap:8px;padding:0 14px;border-radius:999px;background:var(--gl);border:1px solid var(--ln);color:var(--mu)}#adm4 .x5-se input{flex:1;min-width:0;height:40px;border:0;background:none;color:var(--tx);font:inherit;outline:none}#adm4 .x5-se:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px rgba(143,134,255,.2)}#adm4 .x5-se.big input{height:52px;font-size:16px}',
      '#adm4 .x5-in,#adm4 .x5-sel{width:100%;min-height:40px;padding:9px 14px;border-radius:14px;border:1px solid var(--ln);background:var(--gl);color:var(--tx);font:inherit;outline:none}#adm4 .x5-in:focus,#adm4 .x5-sel:focus{border-color:var(--ac);box-shadow:0 0 0 3px rgba(143,134,255,.2)}#adm4 .x5-sel{width:auto;border-radius:999px;padding-right:30px}#adm4 .x5-sel option{background:var(--pn0);color:var(--tx)}#adm4 .x5-in.ta{resize:vertical;min-height:80px}',
      '#adm4 .x5-lb{display:flex;flex-direction:column;gap:6px;margin:10px 0;font-size:12.5px;font-weight:600;color:var(--mu)}#adm4 .x5-lbl{display:block;font-size:12.5px;font-weight:600;color:var(--mu);margin:2px 0 8px}#adm4 .x5-f2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '#adm4 .x5-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0}#adm4 .x5-row.nw{flex-wrap:nowrap}#adm4 .x5-more{text-align:center;margin-top:14px}#adm4 .x5-em{padding:26px 10px;text-align:center;color:var(--mu)}#adm4 .x5-sub{color:var(--mu);font-size:12.5px;margin:10px 0 0}',
      '#adm4 .x5-warn{margin:0 0 14px;padding:12px 14px;border-radius:16px;background:rgba(242,179,61,.12);border:1px solid rgba(242,179,61,.3);font-size:13px}#adm4 .x5-warn ul{margin:6px 0 0 18px;padding:0}',
      '#adm4 .x5-sk{height:110px;border-radius:22px;background:linear-gradient(90deg,var(--gl) 25%,var(--gl2) 50%,var(--gl) 75%);background-size:300% 100%;animation:x5sk 1.4s infinite}#adm4 .x5-sk.tall{height:280px;margin-top:14px}@keyframes x5sk{to{background-position:-150% 0}}',
      '#adm4 .x5-sync{display:none}#adm4 .x5-sync.on{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;font-size:12px;color:var(--mu);background:var(--gl);border:1px solid var(--ln)}#adm4 .x5-sync i{width:44px;height:5px;border-radius:9px;background:linear-gradient(90deg,var(--ac) var(--p),var(--gl2) var(--p))}',
      '#adm4 .x5-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:12px;color:var(--mu);font-size:13px}#adm4 .x5-crumb button{color:var(--ac);font-weight:600}',
      '#adm4 .x5-bulk{position:sticky;top:0;z-index:4;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-radius:20px}#adm4 .x5-bulk .x5-in{flex:1;min-width:180px;min-height:32px;padding:6px 12px}',
      '#adm4 .x5-vl{display:flex;flex-direction:column;max-height:420px;overflow:auto}#adm4 .x5-vl.tall{max-height:560px}#adm4 .x5-vr{display:flex;align-items:center;gap:12px;width:100%;padding:8px 6px;border-bottom:1px solid var(--ln);font-size:13px;text-align:left}#adm4 .x5-vr.cl:hover{background:var(--gl)}#adm4 .x5-vr b{min-width:52px;font-variant-numeric:tabular-nums}#adm4 .x5-vr span{flex:1;min-width:0}#adm4 .x5-vr em{font-style:normal;color:var(--mu2);font-size:12px;text-align:right;white-space:nowrap}',
      '#adm4 .x5-day{position:sticky;top:0;padding:10px 6px 4px;font-size:11.5px;font-weight:700;color:var(--mu2);text-transform:uppercase;letter-spacing:.05em;background:linear-gradient(var(--pn0),transparent)}#adm4[data-th=dark] .x5-day{background:none}',
      /* drawer */
      '#adm4 .x5-dr{position:fixed;inset:0;z-index:10;background:rgba(4,6,16,.45);opacity:0;pointer-events:none;transition:opacity .3s}#adm4 .x5-dr.in{opacity:1;pointer-events:auto}',
      '#adm4 .x5-dp{position:absolute;right:12px;top:12px;bottom:12px;width:min(560px,calc(100% - 24px));border-radius:28px;display:flex;flex-direction:column;overflow:hidden;transform:translateX(30px);opacity:.4;transition:transform .4s cubic-bezier(.2,.9,.2,1),opacity .3s}#adm4 .x5-dr.in .x5-dp{transform:none;opacity:1}',
      '#adm4[data-th=dark] .x5-dp{background:linear-gradient(160deg,rgba(30,34,62,.985),rgba(15,18,38,.99))}#adm4[data-th=light] .x5-dp{background:linear-gradient(160deg,#fff,#f4f6fd)}#adm4 .x5-dh{display:flex;align-items:flex-start;gap:14px;padding:18px 18px 12px}#adm4 .x5-dh .w{flex:1;min-width:0}#adm4 .x5-dh h3{margin:0;font-size:20px}#adm4 .x5-dh p{margin:2px 0 0;color:var(--mu)}#adm4 .x5-dh .x5-row{margin-top:8px}',
      '#adm4 .x5-dp>.x5-chips{padding:0 18px 12px;border-bottom:1px solid var(--ln);flex-wrap:nowrap;overflow:auto;scrollbar-width:none}#adm4 .x5-dp>.x5-chips::-webkit-scrollbar{display:none}#adm4 .x5-dp>.x5-chips .x5-chip{flex:none}#adm4 .x5-dp>.x5-warn{margin:10px 18px 0}',
      '#adm4 .x5-db{flex:1;overflow:auto;padding:16px 18px 28px}#adm4 .x5-db h4{margin:18px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mu2)}',
      '#adm4 .x5-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}#adm4 .x5-kv div{padding:10px 12px;border-radius:14px;background:var(--gl);border:1px solid var(--ln);min-width:0}#adm4 .x5-kv small{display:block;color:var(--mu2);font-size:11.5px}#adm4 .x5-kv b{display:block;font-weight:600;overflow-wrap:anywhere}#adm4 .x5-kv b small{display:inline}',
      /* inbox, teachers, promo, system */
      '#adm4 .x5-alrt{display:flex;align-items:center;gap:12px;padding:12px 14px;margin-bottom:14px;border-radius:18px;background:var(--gl);border:1px solid var(--ln)}#adm4 .x5-alrt>i{display:grid;place-items:center;width:36px;height:36px;border-radius:12px;background:rgba(143,134,255,.18);color:var(--ac)}#adm4 .x5-alrt div{flex:1}#adm4 .x5-alrt b{display:block}#adm4 .x5-alrt small{color:var(--mu)}#adm4 .x5-alrt.on>i{background:rgba(63,214,138,.18);color:var(--up)}',
      '#adm4 .x5-fb{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:12px}#adm4 .x5-fb article{padding:14px;border-radius:18px;background:var(--gl);border:1px solid var(--ln)}#adm4 .x5-fb article.new{border-color:rgba(143,134,255,.5);box-shadow:0 0 0 3px rgba(143,134,255,.1)}#adm4 .x5-fb article.done{opacity:.62}',
      '#adm4 .x5-fb header{display:flex;align-items:center;gap:10px}#adm4 .x5-fb header .w{flex:1;min-width:0}#adm4 .x5-fb header b{display:block}#adm4 .x5-fb header small{color:var(--mu);font-size:12px}#adm4 .x5-fb .tx{margin:10px 0;white-space:normal;overflow-wrap:anywhere}#adm4 .x5-fb .rt{margin:8px 0 0;color:#f2b33d}#adm4 .x5-fb .rt span{color:var(--gl2)}',
      '#adm4 .x5-fb .wh{padding:8px 10px;border-radius:12px;background:var(--gl)}#adm4 .x5-fb .wh small{color:var(--mu2)}#adm4 .x5-fb .wh p{margin:2px 0 0}#adm4 .x5-fb .mt,#adm4 .x5-meta{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;font-size:11.5px;color:var(--mu)}#adm4 .x5-fb .mt span,#adm4 .x5-meta span{padding:2px 8px;border-radius:99px;background:var(--gl)}#adm4 .x5-fb footer{display:flex;flex-wrap:wrap;gap:6px}',
      '#adm4 .x5-thh{display:flex;align-items:center;gap:10px}#adm4 .x5-thh b{display:block}#adm4 .x5-thh small{color:var(--mu)}#adm4 .x5-thread{max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:8px 2px}#adm4 .x5-bub{max-width:78%;padding:9px 13px;border-radius:18px 18px 18px 6px;background:var(--gl2);align-self:flex-start}#adm4 .x5-bub.me{align-self:flex-end;border-radius:18px 18px 6px 18px;background:linear-gradient(160deg,#8e80ff,#5b47ff);color:#fff}#adm4 .x5-bub p{margin:0;overflow-wrap:anywhere}#adm4 .x5-bub small{display:block;text-align:right;font-size:11px;opacity:.7}#adm4 .x5-pic{max-width:240px;border-radius:12px;display:block;margin-bottom:6px}',
      '#adm4 .x5-rp{display:flex;gap:8px;align-items:flex-end;margin-top:10px}#adm4 .x5-rp .x5-in{flex:1}',
      '#adm4 .x5-tc{border-bottom:1px solid var(--ln)}#adm4 .x5-tc .x5-pr{flex-wrap:wrap}#adm4 .x5-tcb{padding:4px 10px 14px}#adm4 .x5-cls{margin-top:8px;border-radius:14px;background:var(--gl);border:1px solid var(--ln)}#adm4 .x5-clh{display:flex;flex-direction:column;gap:2px;width:100%;padding:10px 12px;text-align:left}#adm4 .x5-clh span{color:var(--mu);font-size:12.5px}#adm4 .x5-cd{padding:0 12px 12px}#adm4 .x5-lk{color:var(--ac);font-weight:600}',
      '#adm4 .x5-code{font:700 13px ui-monospace,monospace;letter-spacing:.04em;padding:3px 8px;border-radius:8px;background:var(--gl2)}#adm4 .x5-plans{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}#adm4 .x5-plans button{padding:10px;border-radius:16px;background:var(--gl);border:1px solid var(--ln);font-weight:650;text-align:center}#adm4 .x5-plans small{display:block;color:var(--mu2);font-weight:500;font-size:11px}#adm4 .x5-plans button.on{border-color:var(--ac);background:rgba(143,134,255,.18);box-shadow:inset 0 1px 0 var(--hi)}',
      '#adm4 .x5-codes{margin-top:14px;padding:12px;border-radius:16px;background:var(--gl);border:1px solid var(--ln)}#adm4 .x5-codes>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:6px}#adm4 .x5-live{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:12px;border-radius:14px;background:rgba(63,214,138,.1);border:1px solid rgba(63,214,138,.3)}',
      '#adm4 .x5-prev{margin-top:12px}#adm4 .x5-prev small{color:var(--mu2)}#adm4 .x5-prev>div{margin-top:6px;padding:14px;border-radius:18px;background:var(--gl);border:1px dashed var(--ln2)}#adm4 .x5-prev b{display:block;margin:8px 0 4px;font-size:16px}#adm4 .x5-prev p{margin:0;color:var(--mu)}',
      '#adm4 .x5-sr{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--ln);font-size:13px}#adm4 .x5-sr span{color:var(--mu)}#adm4 .x5-sw{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--ln)}#adm4 .x5-sw div{flex:1}#adm4 .x5-sw b{display:block}#adm4 .x5-sw small{color:var(--mu)}',
      '#adm4 .x5-tgl{position:relative;flex:none;width:52px;height:31px;border-radius:99px;background:var(--gl2);border:1px solid var(--ln2);transition:background .25s}#adm4 .x5-tgl::after{content:"";position:absolute;left:3px;top:3px;width:23px;height:23px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.3);transition:transform .3s cubic-bezier(.3,1.5,.5,1)}#adm4 .x5-tgl[aria-checked=true]{background:linear-gradient(160deg,#4fe19a,#1fae64)}#adm4 .x5-tgl[aria-checked=true]::after{transform:translateX(21px)}',
      /* palette, toast */
      '#adm4 .x5-cm{position:fixed;inset:0;z-index:20;display:none;align-items:flex-start;justify-content:center;padding:10vh 14px 14px;background:rgba(4,6,16,.5)}#adm4 .x5-cm.in{display:flex}#adm4 .x5-cmb{width:min(620px,100%);border-radius:26px;padding:10px;animation:x5in .25s cubic-bezier(.2,.9,.2,1)}@keyframes x5in{from{transform:translateY(-10px) scale(.98);opacity:0}}',
      '#adm4[data-th=dark] .x5-cmb{background:linear-gradient(160deg,rgba(30,34,62,.985),rgba(15,18,38,.99))}#adm4[data-th=light] .x5-cmb{background:#fff}#adm4 .x5-cml{max-height:50vh;overflow:auto;margin-top:8px}#adm4 .x5-cg{padding:8px 10px 4px;font-size:11px;font-weight:700;color:var(--mu2);text-transform:uppercase;letter-spacing:.06em}#adm4 .x5-ci{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:14px;text-align:left}#adm4 .x5-ci.on{background:var(--gl2)}#adm4 .x5-ci .ci{display:grid;place-items:center;width:36px;height:36px;border-radius:12px;background:var(--gl)}#adm4 .x5-ci b{display:block}#adm4 .x5-ci small{color:var(--mu);font-size:12px}#adm4 .x5-cmf{display:flex;gap:14px;padding:8px 10px 2px;font-size:11.5px;color:var(--mu2)}',
      '#adm4 .x5-toast{position:fixed;left:50%;bottom:24px;z-index:40;transform:translateX(-50%);padding:11px 18px;border-radius:999px;font-weight:600;animation:x5in .3s}#adm4 .x5-toast.out{opacity:0;transition:opacity .3s}',
      /* small screens: the sidebar becomes a floating glass tab bar */
      '#adm4 .x5-top .x5-b[data-a=close]{display:none}',
      '@media (max-width:1100px){#adm4 .x5-c.s3,#adm4 .x5-c.s4{grid-column:span 6}#adm4 .x5-c.s5,#adm4 .x5-c.s7,#adm4 .x5-c.s8{grid-column:span 12}}',
      '@media (max-width:900px){#adm4.x5{flex-direction:column-reverse}#adm4 .x5-side{position:fixed;left:10px;right:10px;bottom:10px;width:auto;margin:0;padding:6px;border-radius:24px;flex-direction:row}#adm4 .x5-brand,#adm4 .x5-sfoot{display:none}',
      '#adm4 .x5-side{background:linear-gradient(160deg,rgba(40,44,80,.9),rgba(14,16,34,.92))}#adm4[data-th=light] .x5-side{background:rgba(255,255,255,.92)}#adm4 .x5-nb:not([data-v=inbox]) .n{display:none}#adm4 .x5-nav{flex-direction:row;overflow-x:auto;gap:2px;scroll-snap-type:x proximity}#adm4 .x5-nb{flex:none;flex-direction:column;gap:2px;width:auto;min-width:68px;padding:7px 8px;font-size:10.5px;text-align:center;scroll-snap-align:center}#adm4 .x5-nb .n{position:absolute;top:2px;right:6px;font-size:9.5px}#adm4 .x5-nb .n:empty{display:none}',
      '#adm4 .x5-top{margin:10px 10px 0;padding-left:14px}#adm4 .x5-top .x5-b[data-a=close]{display:inline-flex}#adm4 .x5-b.srch{min-width:0;width:38px;padding:0}#adm4 .x5-b.srch .tx,#adm4 .x5-b.srch kbd,#adm4 .x5-upd{display:none}#adm4 .x5-wrap{padding:14px 12px 110px}}',
      '@media (max-width:640px){#adm4 .x5-c.s3,#adm4 .x5-c.s4,#adm4 .x5-c.s6{grid-column:span 12}#adm4 .x5-kg{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#adm4 .x5-k{padding:12px 13px 10px;border-radius:18px}#adm4 .x5-c{padding:14px;border-radius:20px}#adm4 .x5-hero{padding:18px}#adm4 .x5-hero .hs div{flex:1;min-width:70px;padding:10px}',
      '#adm4 .x5-dp{left:0;right:0;bottom:0;top:auto;width:100%;max-height:92vh;height:92vh;border-radius:28px 28px 0 0;transform:translateY(40px)}#adm4 .x5-f2{grid-template-columns:1fr}#adm4 .x5-fr .x5-sel{flex:1}#adm4 .x5-t.ppl th:nth-child(6),#adm4 .x5-t.ppl td:nth-child(6),#adm4 .x5-t.ppl th:nth-child(9),#adm4 .x5-t.ppl td:nth-child(9){display:none}}',
      '@media (prefers-reduced-motion:reduce){#adm4 *,#adm4 *::before,#adm4 *::after{animation:none!important;transition:none!important}}',
      '@media (forced-colors:active){#adm4 .x5-b,#adm4 .x5-c,#adm4 .x5-chip{border:1px solid CanvasText}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  window.LRADM4 = {
    open: open, close: close,
    go: function (t, h) { if (!A) return open(h || window.LRADM_H, t); go(t); },
    _ib: IB,
    refreshInbox: function () { if (A) ibLoad(true, tab !== 'inbox'); },
    _set: function (d) { D = Object.assign(D, d); RC.src = null; RCX = null; if (A) paint(); },
    _rec: function (o) { P = Object.assign(P, o); RCX = null; if (A) paint(true); },
    _tab: function (t) { go(t); },
    _state: function () { return { D: D, S: S, tab: tab, P: P, PQ: PQ }; }
  };
})();
