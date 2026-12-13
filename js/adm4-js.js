/* LunaRise Admin 4 — analytics console (devices, countries, people, growth, promo codes) */
(function () {
  'use strict';
  var H = null, A = null, tab = 'overview', timer = 0, uid = 0, armed = '', armT = 0, busy = false;
  var D = { stats: null, ana: null, accts: null, promos: null, vis: null, errs: {} };
  var S = { rng: 14, uf: 'all', uq: '', us: 'seen', ud: '', uc: '', uw: 'accounts', pn: 50, pf: 'all', pq: '', ur: 0, sel: {}, an: { k: 'update', t: '', b: '', d: 7, pt: '', pb: '' }, reach: null, why: '', gp: '', ua: 'all', cmd: false, cq: '', cmi: 0, lat: 0, lastLoad: 0, open: '', plan: 365, made: [], madeDays: 365, theme: 'dark', dr: null, drA: null };
  var CH = {};
  var COL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--c7)', 'var(--c8)'];
  var LSG = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSS = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { n = +n || 0; return n.toLocaleString('en-US'); };
  var pc = function (a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; };
  var sum = function (a) { return a.reduce(function (s, x) { return s + (+x || 0); }, 0); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dS(t) { if (!t) return '–'; var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function dT(t) { if (!t) return '–'; var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function ago(t) { if (!t) return 'never'; var s = Math.max(0, (Date.now() - t) / 1000); if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; if (s < 86400 * 30) return Math.round(s / 86400) + ' d ago'; return dS(t); }
  function dk(k) { return +k.slice(6, 8) + ' ' + MON[+k.slice(4, 6) - 1]; }
  function flag(cc) { if (!/^[A-Z]{2}$/.test(cc || '')) return '🌐'; return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)); }
  var RN = null;
  function cname(cc) { if (!cc || cc === '??') return 'Unknown'; try { RN = RN || new Intl.DisplayNames(['en'], { type: 'region' }); return RN.of(cc) || cc; } catch (e) { return cc; } }
  function hue(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function say(m) { if (!A) return; var o = A.querySelector('.a4-toast'); if (o) o.remove(); var t = document.createElement('div'); t.className = 'a4-toast'; t.textContent = m; A.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function errMsg(e) { var m = String(e && e.message || e); return /not admin/.test(m) ? 'Not allowed: sign in with the owner Google account' : /unknown op/.test(m) ? 'Update the LunaRise server file to v17 first' : m; }
  var IC = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c.6-3.6 3.2-5.4 6.5-5.4s5.9 1.8 6.5 5.4"/><path d="M16 4.8a3.2 3.2 0 0 1 0 6.2M18 14.8c2 .6 3.2 2.2 3.6 5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/><path d="M14 6v12" stroke-dasharray="2 3"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', ref: '<path d="M20 11a8 8 0 1 0-2.3 6M20 4v7h-7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', tablet: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M11 18h2"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.6"/><path d="M2.5 19h19"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', mega: '<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>', cap: '<path d="M2 9l10-5 10 5-10 5L2 9zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16zM10 21h4"/>', chat: '<path d="M4 5h16v11H9l-5 4V5z"/>', back: '<path d="M15 5l-7 7 7 7"/>'
  };
  var ic = function (n, c) { return '<svg class="ico ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };

  /* ---------- charts ---------- */
  function niceMax(v) { if (v <= 4) return 4; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  function spark(v, c) {
    var h = 34, n = v.length; if (n < 2) return '<svg class="a4-sp" viewBox="0 0 100 34"></svg>';
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v); if (mx === mn) { mx += 1; mn -= 1; }
    var d = v.map(function (y, i) { return (i ? 'L' : 'M') + (i / (n - 1) * 100).toFixed(1) + ' ' + (h - 4 - (y - mn) / (mx - mn) * (h - 9)).toFixed(1); }).join(''), id = 'sg' + (uid++);
    return '<svg class="a4-sp" viewBox="0 0 100 ' + h + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:' + c + ';stop-opacity:.34"/><stop offset="1" style="stop-color:' + c + ';stop-opacity:0"/></linearGradient></defs><path d="' + d + 'L100 ' + h + 'L0 ' + h + 'Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" style="stroke:' + c + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function lineC(id, labels, series, o) {
    o = o || {}; var W = 640, Hh = o.h || 220, pl = 36, pr = 10, pt = 10, pb = 26, all = [], n = labels.length;
    series.forEach(function (s) { all = all.concat(s.v); });
    var mx = niceMax(Math.max.apply(null, all.concat([1]))), X = function (i) { return pl + (n < 2 ? 0 : i / (n - 1) * (W - pl - pr)); }, Y = function (v) { return pt + (1 - v / mx) * (Hh - pt - pb); };
    var g = '', k;
    for (k = 0; k <= 4; k++) { var yy = pt + k / 4 * (Hh - pt - pb); g += '<line class="gl" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (pl - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + fmt(Math.round(mx * (1 - k / 4))) + '</text>'; }
    var step = Math.max(1, Math.ceil(n / 7)); for (var i = 0; i < n; i += step) g += '<text x="' + X(i) + '" y="' + (Hh - 7) + '" text-anchor="middle">' + esc(labels[i]) + '</text>';
    var body = '', gid = 'lg' + (uid++);
    series.forEach(function (s, si) {
      var d = s.v.map(function (y, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1); }).join('');
      if (si === 0 && o.area !== false && n > 1) body += '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:' + s.c + ';stop-opacity:.3"/><stop offset="1" style="stop-color:' + s.c + ';stop-opacity:0"/></linearGradient></defs><path d="' + d + 'L' + X(n - 1) + ' ' + (Hh - pb) + 'L' + X(0) + ' ' + (Hh - pb) + 'Z" fill="url(#' + gid + ')"/>';
      body += '<path d="' + d + '" fill="none" style="stroke:' + s.c + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      if (n <= 16) s.v.forEach(function (y, i) { body += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(y).toFixed(1) + '" r="2.6" style="fill:' + s.c + '"/>'; });
    });
    CH[id] = { labels: labels, series: series, W: W, X: X, n: n };
    return '<div class="a4-chw" data-ch="' + id + '"><svg class="a4-chs" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(o.label || 'Chart') + '">' + g + body + '</svg><i class="a4-cx"></i><div class="a4-tp" hidden></div></div>' +
      (series.length > 1 || o.legend ? '<div class="a4-lg">' + series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>' : '');
  }
  function barsC(id, labels, vals, color, o) {
    o = o || {}; var W = 640, Hh = o.h || 170, pl = 30, pr = 6, pt = 8, pb = 24, n = labels.length, mx = niceMax(Math.max.apply(null, vals.concat([1]))), bw = (W - pl - pr) / n, g = '', b = '';
    for (var k = 0; k <= 3; k++) { var yy = pt + k / 3 * (Hh - pt - pb); g += '<line class="gl" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (pl - 5) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + fmt(Math.round(mx * (1 - k / 3))) + '</text>'; }
    vals.forEach(function (v, i) { var h = v / mx * (Hh - pt - pb), x = pl + i * bw + bw * .16; b += '<rect x="' + x.toFixed(1) + '" y="' + (Hh - pb - h).toFixed(1) + '" width="' + (bw * .68).toFixed(1) + '" height="' + Math.max(h, v ? 2 : 0).toFixed(1) + '" rx="4" style="fill:' + color + '"/>'; });
    var step = Math.max(1, Math.ceil(n / (o.lab || 8))); for (var i = 0; i < n; i += step) g += '<text x="' + (pl + i * bw + bw / 2).toFixed(1) + '" y="' + (Hh - 7) + '" text-anchor="middle">' + esc(labels[i]) + '</text>';
    CH[id] = { labels: labels, series: [{ n: o.name || 'Value', c: color, v: vals }], W: W, X: function (i) { return pl + i * bw + bw / 2; }, n: n };
    return '<div class="a4-chw" data-ch="' + id + '"><svg class="a4-chs" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(o.label || 'Chart') + '">' + g + b + '</svg><i class="a4-cx"></i><div class="a4-tp" hidden></div></div>';
  }
  function donut(items, cap, sub) {
    var tot = sum(items.map(function (x) { return x.v; })) || 1, off = 25, c = '';
    items.forEach(function (x) { var p = x.v / tot * 100; if (p <= 0) return; c += '<circle cx="18" cy="18" r="15.9155" fill="none" style="stroke:' + x.c + '" stroke-width="4.2" stroke-dasharray="' + Math.max(p - (items.length > 1 ? .7 : 0), .1).toFixed(2) + ' ' + (100 - Math.max(p - (items.length > 1 ? .7 : 0), .1)).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>'; off -= p; });
    var s = '<svg viewBox="0 0 36 36" role="img" aria-label="' + esc(cap) + '"><circle cx="18" cy="18" r="15.9155" fill="none" style="stroke:var(--pn2)" stroke-width="4.2"/>' + c + '<text class="ct" x="18" y="19.6" text-anchor="middle">' + fmt(tot === 1 && !items.length ? 0 : sum(items.map(function (x) { return x.v; }))) + '</text><text class="cs" x="18" y="24" text-anchor="middle">' + esc(sub || 'total') + '</text></svg>';
    var l = '<div class="a4-dl">' + items.map(function (x) { return '<div><i style="background:' + x.c + '"></i><span>' + esc(x.k) + '</span><b>' + fmt(x.v) + '</b><em>' + Math.round(x.v / tot * 100) + '%</em></div>'; }).join('') + '</div>';
    return '<div class="a4-dn2">' + s + l + '</div>';
  }
  function ring(p, label, color) {
    var r = 15.9155, d = Math.max(0, Math.min(100, p));
    return '<div class="a4-rg"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="' + r + '" fill="none" style="stroke:var(--pn2)" stroke-width="3.4"/><circle cx="18" cy="18" r="' + r + '" fill="none" style="stroke:' + (color || 'var(--c1)') + '" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="' + d.toFixed(1) + ' ' + (100 - d).toFixed(1) + '"/></svg><div class="m"><div><b>' + (Math.round(p * 10) / 10) + '%</b><small>' + esc(label) + '</small></div></div></div>';
  }
  function badge(k, i) { return '<span class="a4-bdg" style="--bc:' + COL[i % 8] + '">' + esc(String(k).charAt(0).toUpperCase()) + '</span>'; }
  function barList(rows, o) {
    o = o || {}; var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    if (!rows.length) return '<div class="a4-em">No data yet</div>';
    return '<div class="a4-bl">' + rows.map(function (r, i) { return '<div class="a4-bi" style="--bc:' + (r.c || o.c || COL[i % 8]) + '"><div class="l">' + (r.pre || '') + '<span>' + esc(r.k) + '</span></div><div class="b"><i style="width:' + Math.max(2, r.v / mx * 100).toFixed(1) + '%"></i></div><div class="n">' + fmt(r.v) + (r.s != null ? '<small>' + r.s + '</small>' : '') + '</div></div>'; }).join('') + '</div>';
  }
  function funnel(steps) {
    var top = steps[0][1] || 1;
    return '<div class="a4-fn">' + steps.map(function (s, i) { var w = Math.max(5, s[1] / top * 100), prev = i ? steps[i - 1][1] : 0; return '<div class="a4-fr"><span>' + esc(s[0]) + '</span><div class="b"><i style="width:' + w.toFixed(1) + '%;--bc:' + COL[i % 8] + '">' + fmt(s[1]) + '</i></div><span class="p"><b>' + pc(s[1], top) + '%</b>' + (i ? '<br>' + pc(s[1], prev) + '% of prev' : '') + '</span></div>'; }).join('') + '</div>';
  }
  function heat(m) {
    var mx = 0; m.forEach(function (r) { r.forEach(function (v) { if (v > mx) mx = v; }); });
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], h = '<div class="a4-hm"><span></span>';
    for (var i = 0; i < 24; i++) h += '<span>' + (i % 3 === 0 ? i : '') + '</span>';
    m.forEach(function (r, d) { h += '<span class="d">' + days[d] + '</span>'; r.forEach(function (v, i) { h += v ? '<i style="--o:' + (.18 + .82 * v / (mx || 1)).toFixed(2) + '" title="' + days[d] + ' ' + i + ':00 · ' + v + ' visits"></i>' : '<i class="z" title="' + days[d] + ' ' + i + ':00 · none"></i>'; }); });
    return h + '</div>';
  }
  function bindCharts() {
    if (!A) return;
    A.querySelectorAll('.a4-chw').forEach(function (w) {
      var cfg = CH[w.getAttribute('data-ch')], tp = w.querySelector('.a4-tp'), cx = w.querySelector('.a4-cx'); if (!cfg) return;
      function mv(e) {
        var r = w.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width * cfg.W, best = 0, bd = 1e9;
        for (var i = 0; i < cfg.n; i++) { var d = Math.abs(cfg.X(i) - fx); if (d < bd) { bd = d; best = i; } }
        var px = cfg.X(best) / cfg.W * r.width;
        tp.innerHTML = '<b>' + esc(cfg.labels[best]) + '</b>' + cfg.series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '<em>' + fmt(s.v[best]) + '</em></span>'; }).join('');
        tp.hidden = false; cx.style.display = 'block'; cx.style.left = px + 'px'; var tw = tp.offsetWidth; tp.style.left = Math.max(0, Math.min(r.width - tw, px + 12 + tw > r.width ? px - tw - 12 : px + 12)) + 'px';
      }
      w.addEventListener('pointermove', mv); w.addEventListener('pointerdown', mv);
      w.addEventListener('pointerleave', function () { tp.hidden = true; cx.style.display = 'none'; });
    });
  }

  /* ---------- data ---------- */
  var ST = function () { return D.stats || {}; }, AN = function () { return D.ana || null; };

  function loadAll(quiet) {
    if (busy) return Promise.resolve(); busy = true; var t0 = Date.now(); var b = A && A.querySelector('[data-a=ref]'); if (b) b.classList.add('sp');
    var calls = [['stats', 'adm_stats'], ['dash', 'adm_dash'], ['accts', 'adm_accts'], ['promos', 'adm_promos']];
    return Promise.all(calls.map(function (c) {
      return H.adm(c[1], c[2]).then(function (j) { D[c[0]] = j; delete D.errs[c[0]]; }, function (e) { D.errs[c[0]] = errMsg(e); });
    })).then(function () {
      busy = false; S.lat = Date.now() - t0; S.lastLoad = Date.now(); if (b) b.classList.remove('sp'); var u = A && A.querySelector('#a4-upd'); if (u) u.innerHTML = '<i></i>Updated ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      var lv = A && A.querySelector('.a4-live'); if (lv) lv.classList.toggle('off', !D.stats && !D.dash);
      try { LSS('lr_a4_cache', JSON.stringify({ t: Date.now(), s: D.stats, p: D.promos })); } catch (e) { }
      if (!quiet || !S.dr) paint(true);
    });
  }
  function loadVis() { if (D.vis) return; H.adm('adm_users', { limit: 500 }).then(function (j) { D.vis = j; if (tab === 'users') paint(true); }, function (e) { D.vis = { users: [], err: errMsg(e) }; if (tab === 'users') paint(true); }); }

  /* ---------- shared bits ---------- */
  function needV17() { return (D.errs.ana || D.errs.promos) ? '<div class="a4-warn"><b>Server update needed.</b> Devices, countries and promo history come from the new LunaRise server file (v17). Paste <b>push_server_v17.gs</b> into Apps Script, then Deploy → Manage deployments → ✏️ → New version. Everything else works already.</div>' : ''; }
  function head(t, p, r) { return '<div class="a4-hi"><div><h2>' + t + '</h2><p>' + p + '</p></div><div class="r">' + (r || '') + '</div></div>'; }
  function kpi(t, ico, col, val, d, sp) { return '<div class="a4-k" style="--kc:' + col + '"><div class="t"><i>' + ic(ico) + '</i>' + t + '</div><div class="v">' + val + '</div><div class="d">' + (d || '') + '</div>' + (sp ? spark(sp, col) : '') + '</div>'; }
  function delta(cur, prev, unit) {
    if (!prev && !cur) return '<span>no change</span>'; if (!prev) return '<span class="a4-up">▲ new</span>';
    var p = Math.round((cur - prev) / prev * 100); return '<span class="' + (p >= 0 ? 'a4-up' : 'a4-dn') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%</span><span>vs previous 7 ' + (unit || 'days') + '</span>';
  }
  function dvIcon(r) { return r === 'phone' ? 'phone' : r === 'tablet' ? 'tablet' : 'laptop'; }
  function devType(dv) { return /iphone|android phone|samsung|xiaomi|pixel|huawei|oppo|vivo|realme|honor|motorola|oneplus|infinix|tecno|nokia|sony|lenovo/i.test(dv) ? 'phone' : /ipad|tablet/i.test(dv) ? 'tablet' : 'laptop'; }
  function rowsFrom(list, cap, sx) { return (list || []).slice(0, cap).map(function (r, i) { return { k: sx ? sx(r[0]) : r[0], v: r[1], s: r[2] != null ? (r[2] ? r[2] + ' G' : '') : null, c: COL[i % 8], pre: badge(r[0], i) }; }); }
  function sumDays(arr, from, to, idx) { var s = 0; for (var i = from; i < to; i++) s += +((arr[i] || [])[idx]) || 0; return s; }

  /* ---------- overview ---------- */
  function insights() {
    var out = [], s = ST(), a = AN(), n;
    if (a) {
      var dv = a.dev || []; if (dv.length && a.visitors) out.push('<b>' + esc(dv[0][0]) + '</b> is the most used device (' + pc(dv[0][1], a.visitors) + '% of visitors).');
      var cc = (a.cc || []).filter(function (x) { return x[0] !== '??'; }); if (cc.length && a.geoKnown) out.push('Most visitors come from <b>' + esc(cname(cc[0][0])) + '</b> (' + pc(cc[0][1], a.geoKnown) + '% of those located).');
      if (cc.length > 1) out.push('<b>' + cc.length + '</b> countries have visited so far.');
      var hm = a.heat || [], best = 0, bi = -1, tot = []; for (var h = 0; h < 24; h++) { var t = 0; hm.forEach(function (r) { t += r[h] || 0; }); tot.push(t); if (t > best) { best = t; bi = h; } }
      if (bi >= 0) out.push('Busiest hour is <b>' + ('0' + bi).slice(-2) + ':00</b> (Tashkent time).');
      if (a.ret && a.ret.d7 && a.ret.d7[0] >= 5) out.push('<b>' + pc(a.ret.d7[1], a.ret.d7[0]) + '%</b> of people come back after a week.');
      var days = a.days || []; var w1 = sumDays(days, 23, 30, 3), w0 = sumDays(days, 16, 23, 3); if (w1 || w0) out.push('<b>' + w1 + '</b> Google sign-ups in the last 7 days' + (w0 ? ' (' + (w1 >= w0 ? '+' : '') + (w1 - w0) + ' vs the week before)' : '') + '.');
    }
    var ac = s.acct; if (ac && ac.flagged) out.push('<b>' + ac.flagged + '</b> account' + (ac.flagged > 1 ? 's need' : ' needs') + ' a look (see Users → Needs a look).');
    var pr = D.promos && D.promos.sum; if (pr && pr.ready) out.push('<b>' + pr.ready + '</b> promo code' + (pr.ready > 1 ? 's are' : ' is') + ' ready and not used yet.');
    if (!out.length) out.push('Insights appear as people use LunaRise.');
    return out.slice(0, 6).map(function (x) { return '<div><i></i><span>' + x + '</span></div>'; }).join('');
  }
  function ovw() {
    var s = ST(), a = AN(), days = s.days || [], dayP = days.map(function (x) { return x[1]; }), ad = a ? a.days : [], hr = new Date().getHours();
    var nm = ''; try { var u = (window.state && state.user) || {}; nm = String((u.google && u.google.name) || u.first || '').split(/\s+/)[0]; } catch (e) { }
    var vis = a ? a.visitors : (s.all || 0), acc = a ? a.accounts : (s.acct ? s.acct.n : s.reg || 0), gg = a ? a.google : 0;
    var gAcc = a && a.funnel ? a.funnel[4][1] : (s.acct ? s.acct.google : 0);
    var newv = ad.map(function (x) { return x[1]; }), sg = ad.map(function (x) { return x[2]; }), gs = ad.map(function (x) { return x[3]; });
    var ks = '<div class="a4-kg">' +
      kpi('Visitors', 'eye', 'var(--c1)', fmt(vis), a ? delta(sumDays(ad, 23, 30, 1), sumDays(ad, 16, 23, 1)) + '' : '<span>all devices</span>', newv.slice(-14)) +
      kpi('Online now', 'bolt', 'var(--c2)', fmt(s.online || (a && a.online) || 0), '<span>' + fmt(s.onlineApp || 0) + ' in the app · ' + fmt(Math.max(0, (s.online || 0) - (s.onlineApp || 0))) + ' on the web</span>') +
      kpi('Active today', 'clock', 'var(--c5)', fmt(s.today || 0), '<span>' + fmt(s.visitsToday || 0) + ' visits · ' + fmt(s.newToday || 0) + ' new</span>', dayP.slice(-14)) +
      kpi('Signed up', 'users', 'var(--c3)', fmt(acc), a ? delta(sumDays(ad, 23, 30, 2), sumDays(ad, 16, 23, 2)) : '', sg.slice(-14)) +
      kpi('Google sign-ups', 'shield', 'var(--c4)', fmt(gAcc), a ? '<span>' + pc(gAcc, acc) + '% of accounts</span>' : '', gs.slice(-14)) +
      kpi('PRO members', 'crown', 'var(--c6)', fmt(s.pro || (a && a.pro) || 0), '<span>' + fmt(s.proPromo || 0) + ' promo · ' + fmt(s.proPlan || 0) + ' paid · ' + fmt(s.proGift || 0) + ' gift</span>') +
      kpi('Avg time / day', 'clock', 'var(--c7)', (days.length && days[days.length - 1][4] ? days[days.length - 1][4] : 0) + ' min', '<span>per active person today</span>', days.map(function (x) { return x[4]; }).slice(-14)) +
      kpi('Conversion', 'trend', 'var(--c2)', pc(acc, vis) + '%', '<span>visitor → account</span>') + '</div>';
    var rng = S.rng, lab = ad.slice(-rng).map(function (x) { return dk(x[0]); });
    var chart = '<div class="a4-c s8"><div class="a4-h"><div><h3>People per day</h3><p>New visitors, sign-ups and active people · Tashkent time</p></div><div class="a4-seg">' + [7, 14, 30].map(function (r) { return '<button type="button" data-a="rng" data-v="' + r + '" class="' + (S.rng === r ? 'on' : '') + '">' + r + 'd</button>'; }).join('') + '</div></div>' +
      (ad.length ? lineC('main', lab, [{ n: 'Active', c: 'var(--c1)', v: ad.slice(-rng).map(function (x) { return x[4]; }) }, { n: 'New visitors', c: 'var(--c2)', v: ad.slice(-rng).map(function (x) { return x[1]; }) }, { n: 'Sign-ups', c: 'var(--c3)', v: ad.slice(-rng).map(function (x) { return x[2]; }) }], { label: 'People per day' }) :
        (days.length ? lineC('main', days.slice(-rng).map(function (x) { return dk(x[0]); }), [{ n: 'Active', c: 'var(--c1)', v: days.slice(-rng).map(function (x) { return x[1]; }) }, { n: 'New', c: 'var(--c2)', v: days.slice(-rng).map(function (x) { return x[3]; }) }], { label: 'People per day' }) : '<div class="a4-em">Loading…</div>')) + '</div>';
    var ins = '<div class="a4-c s4"><div class="a4-h"><div><h3>Insights</h3><p>What the numbers say right now</p></div></div><div class="a4-dn2" style="justify-content:center">' + ring(pc(acc, vis), 'signed up', 'var(--c1)') + '</div><div class="a4-ins">' + insights() + '</div></div>';
    var dev = a ? '<div class="a4-c s4 h"><div class="a4-h"><div><h3>Devices</h3><p>What people open LunaRise on</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="audience">All</button></div>' + donut((a.dev || []).slice(0, 6).map(function (r, i) { return { k: r[0], v: r[1], c: COL[i] }; }), 'Devices', 'visitors') + '</div>' : '<div class="a4-c s4 h"><h3>Devices</h3><div class="a4-em">' + esc(D.errs.ana || 'Loading…') + '</div></div>';
    var geo = a ? '<div class="a4-c s4 h"><div class="a4-h"><div><h3>Countries</h3><p>Where people open it from</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="audience">All</button></div>' + barList((a.cc || []).slice(0, 6).map(function (r, i) { return { k: cname(r[0]), v: r[1], s: pc(r[1], a.visitors) + '%', c: COL[i], pre: '<span class="a4-fl">' + flag(r[0]) + '</span>' }; })) + '</div>' : '<div class="a4-c s4 h"><h3>Countries</h3><div class="a4-em">' + esc(D.errs.ana || 'Loading…') + '</div></div>';
    var fun = '<div class="a4-c s4"><div class="a4-h"><div><h3>Journey</h3><p>From first visit to PRO</p></div></div>' + (a && a.funnel ? funnel(a.funnel) : '<div class="a4-em">' + esc(D.errs.ana || 'Loading…') + '</div>') + '</div>';
    var hm = '<div class="a4-c s8"><div class="a4-h"><div><h3>When people come</h3><p>Visits by weekday and hour · last 14 days · Tashkent time</p></div></div>' + (a && a.heat ? heat(a.heat) : '<div class="a4-em">' + esc(D.errs.ana || 'Loading…') + '</div>') + '</div>';
    var on = '<div class="a4-c s4"><div class="a4-h"><div><h3>Live now</h3><p>People active in the last 4 minutes</p></div></div>' + (a ? onlineList(a) : '<div class="a4-em">…</div>') + '</div>';
    var last = lastG();
    var feat = '<div class="a4-c s6"><div class="a4-h"><div><h3>Most opened sections</h3><p>Last 7 days</p></div></div>' + barList((s.feat || []).slice(0, 8).map(function (r, i) { return { k: r[0].replace(/-/g, ' '), v: r[1], c: 'var(--c' + (i % 2 ? 5 : 1) + ')' }; })) + '</div>';
    return head((hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (nm ? ', ' + esc(nm) : ''), 'Here is how LunaRise is doing · numbers update by themselves', '<button type="button" class="a4-btn" data-a="cmd">' + ic('search') + 'Find a person</button><button type="button" class="a4-btn" data-a="snap">' + ic('copy') + 'Copy snapshot</button>') + needV17() + ks + '<div class="a4-g">' + chart + ins + alerts() + topLearners() + dev + geo + fun + hm + on + last + feat + '</div>';
  }
  function onlineList(a) {
    var m = a.onlineCc || {}, rows = Object.keys(m).map(function (k) { return { k: cname(k), v: m[k], c: 'var(--c2)', pre: '<span class="a4-fl">' + flag(k) + '</span>' }; }).sort(function (x, y) { return y.v - x.v; }).slice(0, 6);
    return '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:10px"><b style="font:700 32px \'Outfit\',sans-serif">' + fmt(a.online) + '</b><span style="color:var(--mu2)">online</span></div>' + (rows.length ? barList(rows) : '<div class="a4-em">Nobody right now</div>');
  }
  function lastG() {
    var U = (D.accts && D.accts.users || []).filter(function (u) { return u.g; }).sort(function (x, y) { return y.f - x.f; }).slice(0, 6);
    return '<div class="a4-c s6"><div class="a4-h"><div><h3>Newest Google sign-ups</h3><p>People who joined with Google</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="users">All users</button></div>' +
      (U.length ? '<div class="a4-tl">' + U.map(function (u) { return '<div data-a="user" data-id="' + esc(u.uid) + '" style="cursor:pointer">' + avatar(u) + '<div style="flex:1;min-width:0"><b>' + esc(u.n || (u.g && u.g.n) || 'Learner') + '</b><small>' + esc(u.dev ? u.dev.dv + (u.dev.cc ? ' · ' + flag(u.dev.cc) + ' ' + cname(u.dev.cc) : '') : u.g.e) + '</small></div><small>' + ago(u.f) + '</small></div>'; }).join('') + '</div>' : '<div class="a4-em">' + esc(D.errs.accts || 'No Google sign-ups yet') + '</div>') + '</div>';
  }
  function avatar(u) { var nm = u.n || (u.g && u.g.n) || 'L'; return '<span class="a4-av" style="--h:' + hue(u.uid || nm) + '">' + (u.g && typeof u.g.p === 'string' && /^https:\/\/lh\d\.googleusercontent\.com\//.test(u.g.p) ? '<img src="' + esc(u.g.p) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : esc(nm.charAt(0).toUpperCase())) + '</span>'; }

  /* ---------- v5: notes, stars, audit log, engagement ---------- */
  var SRV = 28, LOGK = 'lr_a4_log', NOTEK = 'lr_a4_notes', STARK = 'lr_a4_star', NS = { star: {}, note: {} };
  function jget(k, d) { try { return JSON.parse(LSG(k) || 'null') || d; } catch (e) { return d; } }
  function reloadNS() { NS.star = jget(STARK, {}); NS.note = jget(NOTEK, {}); }
  function logA(kind, text, uid) { var l = jget(LOGK, []); l.unshift({ t: Date.now(), k: kind, x: text, u: uid || '' }); LSS(LOGK, JSON.stringify(l.slice(0, 300))); }
  function uname(u) { return u.n || (u.g && u.g.n) || 'Learner'; }
  function nameOf(id) { var u = ((D.accts && D.accts.users) || []).filter(function (x) { return x.uid === id; })[0]; return u ? uname(u) : 'a learner'; }
  function eng(u) {
    var d = (Date.now() - (u.t || 0)) / 864e5, rec = d < 1 ? 40 : d < 3 ? 32 : d < 7 ? 22 : d < 14 ? 12 : d < 30 ? 5 : 0;
    var xp = Math.min(30, Math.log10((u.xp || 0) + 1) * 8), w = Math.min(20, Math.log10((u.w || 0) + 1) * 7), g = Math.min(10, Math.log10((u.gp || 0) + 1) * 4);
    return Math.max(0, Math.min(100, Math.round(rec + xp + w + g)));
  }
  function engInfo(u) {
    var s = eng(u), d = (Date.now() - (u.t || 0)) / 864e5, lab, cls;
    if (d > 14 && (u.xp || 0) >= 300) { lab = 'At risk'; cls = 'r'; } else if (s >= 70) { lab = 'Power user'; cls = 'g'; } else if (s >= 45) { lab = 'Active'; cls = 'v'; } else if (s >= 20) { lab = 'Casual'; cls = 'b'; } else { lab = 'Dormant'; cls = ''; }
    return { s: s, lab: lab, cls: cls };
  }
  function dayLab(t) { var d = new Date(t), n = new Date(), a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), df = Math.round((b - a) / 864e5); return df === 0 ? 'Today' : df === 1 ? 'Yesterday' : dS(t); }
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function selUsers() { return ((D.accts && D.accts.users) || []).filter(function (u) { return S.sel[u.uid]; }); }
  function selCount() { return Object.keys(S.sel).filter(function (k) { return S.sel[k]; }).length; }
  async function bulk(label, fn) { var L = selUsers(), ok = 0, bad = 0; for (var i = 0; i < L.length; i++) { say(label + ' ' + (i + 1) + '/' + L.length + '…'); try { await fn(L[i]); ok++; } catch (e) { bad++; } } say(label + ': ' + ok + ' done' + (bad ? ' · ' + bad + ' failed' : '')); return ok; }
  function bulkBar() {
    var n = selCount(); if (!n) return '';
    return '<div class="a4-bulk"><b>' + n + ' selected</b><span class="sp"></span>' +
      [[30, '30 days'], [365, '1 year']].map(function (p) { return '<button type="button" class="a4-btn sm' + (armed === 'bg' + p[0] ? ' armed' : '') + '" data-a="bgift" data-v="' + p[0] + '">' + ic('crown') + (armed === 'bg' + p[0] ? 'Tap again' : 'Give ' + p[1] + ' PRO') + '</button>'; }).join('') +
      '<input class="a4-in" id="a4-bm" maxlength="300" placeholder="Message to all selected…"><button type="button" class="a4-btn sm' + (armed === 'bm' ? ' armed' : '') + '" data-a="bmsg">' + ic('send') + (armed === 'bm' ? 'Tap again' : 'Send') + '</button>' +
      '<button type="button" class="a4-btn sm" data-a="bstar">★ Star</button><button type="button" class="a4-btn sm" data-a="bcsv">' + ic('dl') + 'Export</button><button type="button" class="a4-btn sm" data-a="bclr">Clear</button></div>';
  }
  function csvUsers(L, name) {
    return csv(name, ['Name', 'E-mail', 'Google', 'Device', 'Model', 'System', 'Browser', 'Country', 'City', 'Language', 'Level', 'XP', 'Words', 'Game XP', 'Engagement', 'Segment', 'Joined', 'Last seen', 'PRO', 'Teacher', 'Banned', 'Note'], L.map(function (u) { var d = u.dev || {}, e = engInfo(u); return [uname(u), u.g ? u.g.e : '', u.g ? 'yes' : 'no', d.dv || '', d.md || '', ((d.os || '') + ' ' + (d.osv || '')).trim(), d.br || '', d.cc ? cname(d.cc) : '', d.ct || '', d.lg || '', u.lv || '', u.xp, u.w, u.gp, e.s, e.lab, u.f ? new Date(u.f).toISOString().slice(0, 10) : '', u.t ? new Date(u.t).toISOString().slice(0, 16).replace('T', ' ') : '', u.pro ? 'yes' : '', u.tch ? 'yes' : '', u.ban ? 'yes' : '', NS.note[u.uid] || '']; }));
  }

  /* ---------- v5: activity feed ---------- */
  function events() {
    var ev = [], L = (D.accts && D.accts.users) || [];
    L.forEach(function (u) {
      if (u.f) ev.push({ t: u.f, k: 'join', u: u.uid, x: '<b>' + esc(uname(u)) + '</b> joined' + (u.g ? ' with Google' : '') + (u.dev && u.dev.cc ? ' from ' + flag(u.dev.cc) + ' ' + esc(cname(u.dev.cc)) : '') + (u.dev ? ' · ' + esc(u.dev.dv) : '') });
      if (u.fl && u.fl.length) ev.push({ t: u.t || Date.now(), k: 'alert', u: u.uid, x: '<b>' + esc(uname(u)) + '</b> needs a look: ' + esc(u.fl[0]) });
    });
    ((D.promos && D.promos.codes) || []).forEach(function (c) {
      if (c.at) ev.push({ t: c.at, k: 'promo', u: c.who && c.who.uid, x: '<b>' + esc(c.who ? (c.who.n || c.who.e || 'Someone') : 'Someone') + '</b> redeemed <span class="a4-code">' + esc(c.code) + '</span> · ' + pLabel(c.d) + ' PRO' });
      if (c.c) ev.push({ t: c.c, k: 'code', x: 'Promo code <span class="a4-code">' + esc(c.code) + '</span> created' + (c.n ? ' for ' + esc(c.n) : '') });
    });
    jget(LOGK, []).forEach(function (l) { ev.push({ t: l.t, k: 'admin', u: l.u, x: 'You: ' + esc(l.x) }); });
    return ev.sort(function (a, b) { return b.t - a.t; });
  }
  var EVI = { join: ['users', 'var(--c2)'], promo: ['ticket', 'var(--c3)'], code: ['plus', 'var(--c5)'], admin: ['shield', 'var(--c1)'], alert: ['bolt', 'var(--bad)'] };

  /* ---------- v6: the hourly report (written by the server every hour, even while you are away) ---------- */
  var FNAME = { dashboard: 'Hub', certificates: 'Exams', dictionary: 'Dictionary', grammar: 'Grammar', games: 'Games', chess: 'Chess', reading: 'Reading Lab', 'ai-chat': 'AI Tutor', profile: 'Profile', movies: 'Movies', club: 'Speaking Club', listening: 'Listening', mentors: 'Mentors', books: 'Moon Library', premium: 'PRO' };
  function fname(f) { return FNAME[f] || (String(f).charAt(0).toUpperCase() + String(f).slice(1).replace(/[-_]/g, ' ')); }
  function LG() { return (D.log && D.log.log) || []; }
  function sumLog(from) { var o = { n: 0, nw: 0, bk: 0, su: 0, pr: 0, lt: 0, mn: 0 }; LG().forEach(function (r) { if (r.first || !(r.t > from)) return; o.n++; o.nw += r.nw || 0; o.bk += r.bk || 0; o.su += r.su || 0; o.pr += r.pr || 0; o.lt += r.lt || 0; o.mn += r.mn || 0; }); return o; }
  function plural(n, a, b) { return fmt(n) + ' ' + (n === 1 ? a : (b || a + 's')); }
  function evText(e) {
    var who = e.n ? '<b>' + esc(e.n) + '</b>' : 'Someone', where = [e.ct, cname(e.c)].filter(function (x) { return x && x !== 'Unknown'; }).join(', ');
    var tx = e.k === 'join' ? who + ' signed up' : e.k === 'pro' ? who + ' got PRO' + (e.p === 2 ? ' with a promo code' : e.p === 3 ? ' as a gift' : '') : e.k === 'test' ? who + ' finished the level test' : 'New visitor';
    return tx + '<small>' + esc(e.d || 'Unknown device') + (e.a ? ' · app' : ' · website') + (where ? ' · ' + esc(where) : '') + (e.h ? ' · real person ✓' : ' · still being checked') + '</small>';
  }
  function hrChips(r) {
    var c = []; c.push('<span class="a4-hc"><b>' + fmt(r.act || 0) + '</b> active</span>');
    if (r.nw) c.push('<span class="a4-hc g"><b>' + fmt(r.nw) + '</b> new</span>'); if (r.bk) c.push('<span class="a4-hc"><b>' + fmt(r.bk) + '</b> came back</span>');
    if (r.su) c.push('<span class="a4-hc g"><b>' + fmt(r.su) + '</b> signed up</span>'); if (r.pr) c.push('<span class="a4-hc y"><b>' + fmt(r.pr) + '</b> got PRO</span>'); if (r.lt) c.push('<span class="a4-hc"><b>' + fmt(r.lt) + '</b> level test</span>');
    if (r.mn) c.push('<span class="a4-hc">~<b>' + fmt(r.mn) + '</b> min learning</span>'); return c.join('');
  }
  function hrStrip() {
    var L = LG(); if (!L.length) return D.errs.log ? needV19() : '';
    var o = sumLog(Date.now() - 864e5), last = L[0];
    return '<div class="a4-c a4-hs"><div class="a4-h"><div><h3>Last 24 hours</h3><p>Updated by the server every hour · last run ' + ago(last.t) + '</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="activity">Hourly report</button></div><div class="a4-hcs">' +
      '<span class="a4-hc g"><b>' + fmt(o.nw) + '</b> new visitors</span><span class="a4-hc"><b>' + fmt(o.bk) + '</b> returns</span><span class="a4-hc g"><b>' + fmt(o.su) + '</b> sign-ups</span><span class="a4-hc y"><b>' + fmt(o.pr) + '</b> PRO</span><span class="a4-hc"><b>' + fmt(last.on || 0) + '</b> online now</span></div></div>';
  }
  function authWarn() { var bad = Object.keys(D.errs).some(function (k) { return /Not allowed/.test(D.errs[k]); }); return bad ? '<div class="a4-warn"><b>Your sign-in needs refreshing.</b> Tap the button and choose the owner Google account. <button type="button" class="a4-btn sm" data-a="relog">Sign in again</button></div>' : ''; }
  function needV19() { return '<div class="a4-warn"><b>Hourly report needs the new server file (v19).</b> Paste <b>push_server_v19.gs</b> into Apps Script, then Deploy → Manage deployments → Edit → New version → Deploy. After that it updates itself every hour.</div>'; }
  function hourly() {
    if (D.errs.log) return needV19(); var L = LG(); if (!L.length) return '<div class="a4-c"><div class="a4-em">The first hourly report is being prepared. Check back in a moment.</div></div>';
    var last = L[0], since = S.since || 0, away = since ? sumLog(since) : null, h = '';
    if (away && away.n) h += '<div class="a4-c a4-aw"><div class="a4-h"><div><h3>Since your last visit</h3><p>You were away for ' + ago(since).replace(' ago', '') + ' · here is what changed</p></div></div><div class="a4-hcs">' +
      '<span class="a4-hc g"><b>' + fmt(away.nw) + '</b> new visitors</span><span class="a4-hc"><b>' + fmt(away.bk) + '</b> returns</span><span class="a4-hc g"><b>' + fmt(away.su) + '</b> sign-ups</span><span class="a4-hc y"><b>' + fmt(away.pr) + '</b> got PRO</span><span class="a4-hc"><b>' + fmt(away.lt) + '</b> level tests</span><span class="a4-hc">~<b>' + fmt(away.mn) + '</b> min learning</span></div></div>';
    var st = D.log.trig ? '<span class="a4-hst on"><i></i>Updates itself every hour · last run ' + ago(last.t) + '</span>' : '<span class="a4-hst"><i></i>Hourly trigger is not on yet. Opening this tab switches it on.</span>';
    var rows = L.slice(0, 48).map(function (r) {
      var k = String(r.k), open = S.hx && S.hx[k], dl = dayLab(r.t), ev = (r.ev || []);
      var fe = (r.fe || []).map(function (f) { return esc(fname(f[0])) + ' <b>' + fmt(f[1]) + '</b>'; }).join(' · ');
      return '<div class="a4-hr' + (open ? ' open' : '') + '"><button type="button" class="a4-hr-h" data-a="hrx" data-v="' + esc(k) + '"><span class="a4-hr-t"><b>' + hm(r.since || (r.t - 36e5)) + ' – ' + hm(r.t) + '</b><small>' + esc(dl) + '</small></span>' +
        '<span class="a4-hr-c">' + (r.first ? '<span class="a4-hc">First snapshot: counting starts here</span>' : hrChips(r)) + '</span><span class="a4-hr-x">' + (ev.length ? fmt(ev.length) + (ev.length === 1 ? ' event' : ' events') : '') + '</span></button>' +
        (open ? '<div class="a4-hr-b">' + (fe ? '<div class="a4-hr-f">Most used: ' + fe + '</div>' : '') + (ev.length ? ev.map(function (e) { return '<div class="a4-hr-e k-' + esc(e.k) + '"><i></i><span>' + evText(e) + '</span></div>'; }).join('') : '<div class="a4-hr-f">Nothing notable this hour.</div>') + '<div class="a4-hr-f">' + fmt(r.all || 0) + ' people in total · ' + fmt(r.hu || 0) + ' active confirmed as real · ' + fmt(r.app || 0) + ' on the app, ' + fmt(r.web || 0) + ' on the website</div></div>' : '') + '</div>';
    }).join('');
    var sp = L.slice(0, 24).reverse().map(function (r) { return r.act || 0; });
    return '<div class="a4-kg">' + kpi('Online now', 'users', 'var(--c2)', fmt(last.on || 0), '<span>' + fmt(last.act || 0) + ' active last hour</span>', sp) + kpi('People in total', 'globe', 'var(--c1)', fmt(last.all || 0), '<span>' + fmt(last.reg || 0) + ' signed up</span>') + kpi('PRO', 'crown', 'var(--c3)', fmt(last.pro || 0), '<span>' + fmt(last.pr || 0) + ' new last hour</span>') + kpi('Real people', 'shield', 'var(--c5)', fmt(last.hu || 0), '<span>confirmed active last hour</span>') + '</div>' + h +
      '<div class="a4-c"><div class="a4-h"><div><h3>Hourly report</h3><p>What changed each hour: who came, who signed up, what they used</p></div></div><div style="margin-top:10px">' + st + '</div><div class="a4-hrs">' + rows + '</div></div>';
  }
  function act() {
    var ev = events(), f = S.ua, F = { all: ['All', function () { return true; }], join: ['Sign-ups', function (e) { return e.k === 'join'; }], promo: ['Promo', function (e) { return e.k === 'promo' || e.k === 'code'; }], admin: ['My actions', function (e) { return e.k === 'admin'; }], alert: ['Alerts', function (e) { return e.k === 'alert'; }] };
    var chips = Object.keys(F).map(function (k) { return '<button type="button" class="a4-chip' + (f === k ? ' on' : '') + '" data-a="ua" data-v="' + k + '">' + F[k][0] + '<b>' + ev.filter(F[k][1]).length + '</b></button>'; }).join('');
    var L = ev.filter((F[f] || F.all)[1]).slice(0, 150), last = '', h = '';
    L.forEach(function (e) { var dl = dayLab(e.t); if (dl !== last) { h += '<div class="a4-day">' + esc(dl) + '</div>'; last = dl; } var m = EVI[e.k] || EVI.join; h += '<div class="a4-ev' + (e.u ? ' cl' : '') + '"' + (e.u ? ' data-a="user" data-id="' + esc(e.u) + '"' : '') + ' style="--ec:' + m[1] + '"><i>' + ic(m[0]) + '</i><div class="tx">' + e.x + '</div><small>' + hm(e.t) + ' · ' + ago(e.t) + '</small></div>'; });
    var s = ST(), ac = s.acct || {};
    return head('Activity', 'Sign-ups, promo codes and everything you did · newest first', '<button type="button" class="a4-btn" data-a="clrlog">' + ic('trash') + 'Clear my log</button>') + needV17() + hourly() +
      '<div class="a4-kg">' + kpi('Joined today', 'users', 'var(--c2)', fmt(((D.accts && D.accts.users) || []).filter(function (u) { return Date.now() - u.f < 864e5; }).length), '<span>' + fmt(s.new7 || 0) + ' in 7 days</span>') + kpi('Promo redeemed', 'ticket', 'var(--c3)', fmt(((D.promos && D.promos.codes) || []).filter(function (c) { return c.at && Date.now() - c.at < 7 * 864e5; }).length), '<span>last 7 days</span>') + kpi('Need a look', 'bolt', 'var(--bad)', fmt(ac.flagged || ev.filter(function (e) { return e.k === 'alert'; }).length), '<span>unusual activity</span>') + kpi('My actions', 'shield', 'var(--c1)', fmt(jget(LOGK, []).length), '<span>saved on this device</span>') + '</div>' +
      '<div class="a4-c"><div class="a4-row" style="margin-bottom:12px"><div class="a4-chips">' + chips + '</div></div>' + (h ? '<div class="a4-feed">' + h + '</div>' : '<div class="a4-em">Nothing here yet.</div>') + '</div>';
  }

  /* ---------- v5: system ---------- */
  function sys() {
    var s = ST(), a = AN(), v = (D.dash && D.dash.v) || s.v || (a && a.v) || 0, ok = v >= SRV, errs = Object.keys(D.errs), cache = 0; try { cache = (LSG('lr_a4_cache') || '').length; } catch (e) { }
    var row = function (k, val, cls) { return '<div class="a4-sr2"><span>' + k + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + val + '</b></div>'; };
    var srv = '<div class="a4-c s6"><div class="a4-h"><div><h3>Server</h3><p>The Apps Script that powers sign-ups, codes and stats</p></div></div>' +
      row('Version', v ? 'v' + v : 'unknown') + row('Latest version', 'v' + SRV) + row('Status', v ? (ok ? '✓ Up to date' : '⚠ Update available') : '–', ok ? 'g' : 'y') + row('Response time', S.lat ? S.lat + ' ms' : '–') + row('Last refreshed', S.lastLoad ? ago(S.lastLoad) : '–') +
      (v && !ok ? '<div class="a4-warn" style="margin-top:12px"><b>How to update:</b> open the Apps Script project, replace all code with the <b>copy_server28</b> file, then Deploy → Manage deployments → Edit → New version → Deploy.</div>' : '') + '</div>';
    var data = '<div class="a4-c s6"><div class="a4-h"><div><h3>Data</h3><p>What this console is looking at</p></div></div>' +
      row('Google accounts (management only)', fmt(D.accts ? (D.accts.users || []).length : 0)) + row('Real devices', fmt(R() ? R().total : 0)) + row('Skipped (owner, tests, never used)', fmt(D.dash ? D.dash.skipped : 0)) + row('Promo codes', fmt(D.promos && D.promos.codes ? D.promos.codes.length : 0)) + row('Activity events', fmt(events().length)) +
      row('Private notes', fmt(Object.keys(NS.note).length)) + row('Starred people', fmt(Object.keys(NS.star).length)) + row('Cached data', Math.round(cache / 1024) + ' KB') +
      (errs.length ? '<div class="a4-warn" style="margin-top:12px"><b>Could not load:</b> ' + errs.map(function (k) { return esc(k) + ' (' + esc(D.errs[k]) + ')'; }).join(' · ') + '</div>' : '') + '</div>';
    var tools = '<div class="a4-c s6"><div class="a4-h"><div><h3>Tools</h3><p>Backups and housekeeping</p></div></div><div class="a4-tg">' +
      '<button type="button" class="a4-btn" data-a="ref">' + ic('ref') + 'Refresh all data</button><button type="button" class="a4-btn" data-a="backup">' + ic('dl') + 'Download full backup</button><button type="button" class="a4-btn" data-a="tab" data-v="inbox">' + ic('chat') + 'Open inbox</button><button type="button" class="a4-btn" data-a="clrcache">' + ic('trash') + 'Clear cached data</button><button type="button" class="a4-btn" data-a="csvu">' + ic('dl') + 'Export all users</button></div><p class="a4-sub" style="margin:12px 0 0">Notes, stars and your action log are stored only in this browser. The backup file includes them.</p></div>';
    var keys = [['Ctrl / ⌘ + K', 'Search people, codes and actions'], ['/', 'Open search'], ['Esc', 'Close panel or search'], ['↑ ↓ Enter', 'Move and choose in search']];
    var kb = '<div class="a4-c s6"><div class="a4-h"><div><h3>Shortcuts</h3><p>Faster ways to move around</p></div></div>' + keys.map(function (k) { return row('<kbd>' + k[0] + '</kbd>', k[1]); }).join('') + '</div>';
    return head('System', 'Server health, site switches and tools') + '<div class="a4-g">' + srv + data + switches() + tools + kb + '</div>';
  }

  /* ---------- v5: overview extras ---------- */
  function alerts() {
    var out = [], L = (D.accts && D.accts.users) || [], P = (D.promos && D.promos.codes) || [], now = Date.now();
    var v = (D.dash && D.dash.v) || ST().v || (AN() && AN().v) || 0; if (v && v < SRV) out.push({ c: 'y', t: 'Server update available (running v' + v + ', latest v' + SRV + ')', a: 'tab', v: 'system', b: 'How' });
    var fl = L.filter(function (u) { return u.fl && u.fl.length; }).length; if (fl) out.push({ c: 'r', t: fl + (fl === 1 ? ' person needs' : ' people need') + ' a look (unusual activity)', a: 'seg', v: 'flag', b: 'Review' });
    var rk = L.filter(function (u) { return engInfo(u).lab === 'At risk'; }).length; if (rk) out.push({ c: 'y', t: rk + ' engaged learner' + (rk > 1 ? 's have' : ' has') + ' not visited for 2+ weeks', a: 'seg', v: 'risk', b: 'See who' });
    var ex = P.filter(function (c) { return c.st === 'ready' && c.vu && c.vu > now && c.vu - now < 3 * 864e5; }).length; if (ex) out.push({ c: 'y', t: ex + ' unused promo code' + (ex > 1 ? 's expire' : ' expires') + ' within 3 days', a: 'tab', v: 'promo', b: 'Open' });
    var old = P.filter(function (c) { return c.st === 'ready' && !c.vu && c.c && now - c.c > 30 * 864e5; }).length; if (old) out.push({ c: '', t: old + ' promo code' + (old > 1 ? 's' : '') + ' unused for 30+ days', a: 'tab', v: 'promo', b: 'Open' });
    var nw = L.filter(function (u) { return now - u.f < 864e5; }).length; if (nw) out.push({ c: 'g', t: nw + ' new sign-up' + (nw > 1 ? 's' : '') + ' in the last 24 hours', a: 'seg', v: 'new7', b: 'View' });
    var er = Object.keys(D.errs); if (er.length) out.push({ c: 'r', t: 'Some data could not load (' + er.join(', ') + ')', a: 'tab', v: 'system', b: 'Details' });
    if (!out.length) out.push({ c: 'g', t: 'All clear. Nothing needs your attention.', a: '', v: '', b: '' });
    return '<div class="a4-c s6"><div class="a4-h"><div><h3>Needs attention</h3><p>Things worth a look today</p></div></div><div class="a4-al">' + out.map(function (x) { return '<div class="' + x.c + '"><i></i><span>' + esc(x.t) + '</span>' + (x.a ? '<button type="button" class="a4-btn sm" data-a="' + (x.a === 'seg' ? 'seg' : 'tab') + '" data-v="' + x.v + '">' + x.b + '</button>' : '') + '</div>'; }).join('') + '</div></div>';
  }
  function topLearners() {
    var L = ((D.accts && D.accts.users) || []).slice().sort(function (a, b) { return (b.xp || 0) - (a.xp || 0); }).slice(0, 6), mx = Math.max.apply(null, L.map(function (u) { return u.xp || 0; }).concat([1]));
    return '<div class="a4-c s6"><div class="a4-h"><div><h3>Top learners</h3><p>Most XP of everyone</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="users">All users</button></div>' + (L.length ? '<div class="a4-tl">' + L.map(function (u, i) { return '<div data-a="user" data-id="' + esc(u.uid) + '" style="cursor:pointer"><span class="a4-rk">' + (i + 1) + '</span>' + avatar(u) + '<div style="flex:1;min-width:0"><b>' + esc(uname(u)) + '</b><div class="a4-mb"><i style="width:' + Math.max(4, Math.round((u.xp || 0) / mx * 100)) + '%"></i></div></div><b class="a4-xp">' + fmt(u.xp) + ' XP</b></div>'; }).join('') + '</div>' : '<div class="a4-em">' + esc(D.errs.accts || 'No learners yet') + '</div>') + '</div>';
  }

  /* ---------- v5: command palette ---------- */
  function cmItems() {
    var q = S.cq.trim().toLowerCase(), out = [], hit = function (t) { return !q || t.toLowerCase().indexOf(q) > -1; };
    var acts = TABS.map(function (t) { return ['Go to ' + t[1], 'tab:' + t[0], t[2]]; }).concat([['Create promo code', 'tab:promo', 'plus'], ['Export all users (CSV)', 'csvu', 'dl'], ['Refresh data', 'ref', 'ref'], ['Switch theme', 'theme', 'sun'], ['Open inbox', 'tab:inbox', 'chat']]);
    var people = [], codes = [];
    if (q) {
      people = ((D.accts && D.accts.users) || []).filter(function (u) { return ((uname(u)) + ' ' + (u.g ? u.g.e : '') + ' ' + u.uid + ' ' + (u.dev ? u.dev.dv + ' ' + u.dev.md + ' ' + cname(u.dev.cc) + ' ' + (u.dev.ct || '') : '') + ' ' + (NS.note[u.uid] || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 7).map(function (u) { return { g: 'People', t: uname(u), s: (u.g ? u.g.e : 'no Google') + (u.dev ? ' · ' + u.dev.dv : ''), u: u.uid, av: u }; });
      codes = ((D.promos && D.promos.codes) || []).filter(function (c) { return (c.code + ' ' + (c.n || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 4).map(function (c) { return { g: 'Promo codes', t: c.code, s: (c.n || '') + ' · ' + c.st, run: 'code:' + c.code, i: 'ticket' }; });
    }
    var ac = acts.filter(function (a) { return hit(a[0]); }).map(function (a) { return { g: 'Actions', t: a[0], run: a[1], i: a[2] }; });
    return people.concat(codes).concat(ac).slice(0, 14);
  }
  function cmPaint() {
    var el = A && A.querySelector('.a4-cml'); if (!el) return; var it = cmItems(); S.cmi = Math.min(S.cmi, Math.max(0, it.length - 1)); var last = '';
    el.innerHTML = it.length ? it.map(function (x, i) { var h = x.g !== last ? '<div class="a4-cg">' + x.g + '</div>' : ''; last = x.g; return h + '<button type="button" class="a4-ci' + (i === S.cmi ? ' on' : '') + '" data-a="cmrun" data-v="' + i + '">' + (x.av ? avatar(x.av) : '<i class="ci">' + ic(x.i || 'grid') + '</i>') + '<span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span></button>'; }).join('') : '<div class="a4-em">No matches</div>';
    var on = el.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  function cmOpen() {
    if (!A) return; S.cmd = true; S.cq = ''; S.cmi = 0; var o = A.querySelector('.a4-cm'); if (!o) { o = document.createElement('div'); o.className = 'a4-cm'; o.innerHTML = '<div class="a4-cmb" role="dialog" aria-label="Search"><label class="a4-cms">' + ic('search') + '<input class="a4-in" id="a4-cmq" type="search" placeholder="Search people, promo codes or actions…" autocomplete="off"></label><div class="a4-cml"></div><div class="a4-cmf"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>'; A.appendChild(o); }
    o.classList.add('in'); var i = o.querySelector('#a4-cmq'); i.value = ''; cmPaint(); setTimeout(function () { i.focus(); }, 30);
  }
  function cmClose() { S.cmd = false; var o = A && A.querySelector('.a4-cm'); if (o) o.classList.remove('in'); }
  function cmRun(i) {
    var x = cmItems()[i]; if (!x) return; cmClose();
    if (x.u) return openUser(x.u);
    var r = x.run; if (r.indexOf('tab:') === 0) return fire('tab', r.slice(4));
    if (r.indexOf('code:') === 0) { S.pq = r.slice(5); S.pf = 'all'; return fire('tab', 'promo'); }
    fire(r);
  }
  function fire(a, v) { var b = document.createElement('button'); b.setAttribute('data-a', a); if (v != null) b.setAttribute('data-v', v); A.appendChild(b); b.click(); b.remove(); }

  /* ---------- v6: inbox (feedback + support chats) ---------- */
  var IB = { d: null, at: 0, busy: 0, view: 'fb', f: 'all', th: '', thd: null, al: '', draft: '' };
  var KINDS = { bug: ['Bug', 'r'], idea: ['Idea', 'y'], love: ['Praise', 'g'], other: ['Note', 'b'] };
  var PAGEN = { dashboard: 'Hub', certificates: 'Exams', reading: 'Reading', dictionary: 'Dictionary', grammar: 'Grammar', games: 'Games', 'ai-chat': 'AI Tutor', movies: 'Movies', club: 'Speaking Club', profile: 'Profile', other: 'Other' };
  function tzPlace(z) { z = String(z || ''); return !z || z === 'Unknown' ? 'Unknown' : z.split('/').pop().replace(/_/g, ' '); }
  function uaName(ua) { ua = String(ua || ''); return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Device'; }
  function ibWho(x) { return x.n || (x.e ? String(x.e).split('@')[0] : '') || 'Guest'; }
  function ibAv(x) { return avatar({ uid: x.d || x.id, n: ibWho(x) }); }
  function fullT(t) { return t ? new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–'; }
  function ibMeta(x) { return [x.e ? esc(x.e) : '', esc(tzPlace(x.z)), esc(uaName(x.ua)), x.d ? '#' + esc(String(x.d).slice(0, 6)) : ''].filter(Boolean).map(function (m) { return '<span>' + m + '</span>'; }).join(''); }
  function ibCounts() { var d = IB.d || {}; return { fb: (d.fb || []).filter(function (x) { return x.st === 'new'; }).length, sup: (d.sup || []).filter(function (t) { return +t.un > 0; }).length }; }
  function navBadge() { if (!A) return; var c = ibCounts(), n = c.fb + c.sup, e = A.querySelector('[data-v=inbox] .n'); if (e) e.textContent = n ? (n > 99 ? '99+' : n) : ''; }
  function ibLoad(force, quiet) {
    if (!H || IB.busy || (!force && IB.d && Date.now() - IB.at < 25000)) return Promise.resolve();
    IB.busy = 1;
    return H.adm('adm_inbox', {}, 40000).then(function (d) { IB.d = d; IB.at = Date.now(); }).catch(function (e) { IB.d = { err: errMsg(e) }; }).then(function () { IB.busy = 0; navBadge(); if (A && tab === 'inbox' && !quiet) paint(true); });
  }
  function ibThread(th) {
    IB.thd = { loading: 1 }; paint(true);
    return H.adm('adm_sup', { th: th }).then(function (d) { IB.thd = d; var t = ((IB.d || {}).sup || []).filter(function (x) { return x.id === th; })[0]; if (t) t.un = 0; navBadge(); }).catch(function (e) { IB.thd = { err: errMsg(e) }; }).then(function () { paint(true); var b = A && A.querySelector('.a4-thread'); if (b) b.scrollTop = b.scrollHeight; });
  }
  function alertsHere() { try { return !!LSG('lr_ib_tok') && Notification.permission === 'granted'; } catch (x) { return false; } }
  async function alertsOn() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) { IB.al = 'This browser cannot show alerts. Open LunaRise in Chrome, or install the app.'; return paint(true); }
    IB.al = 'Turning on…'; paint(true);
    try {
      var perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') throw new Error('Alerts are blocked. Allow notifications for this site in the browser settings.');
      var DBU = String((window.LR_FB || {}).databaseURL || '').replace(/\/$/, '');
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
    if (!IB.d) { ibLoad(); return head('Inbox', sub) + '<div class="a4-kg"><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div></div>'; }
    if (IB.d.err) return head('Inbox', sub) + '<div class="a4-warn"><b>Could not load the inbox.</b> ' + esc(IB.d.err) + '</div><p><button type="button" class="a4-btn" data-a="ibreload">' + ic('ref') + 'Try again</button></p>';
    var c = ibCounts(), d = IB.d, here = alertsHere(), fbn = (d.fb || []).length, sn = (d.sup || []).length;
    var al = '<div class="a4-alrt' + (here ? ' on' : '') + '"><i>' + ic('bell') + '</i><div><b>' + (here ? 'Alerts are on for this device' : 'Get an alert for every new message') + '</b><small>' + (IB.al && IB.al !== 'on' ? esc(IB.al) : here ? 'A notification arrives the moment someone writes.' : 'Allow notifications on this phone or tablet to hear about new messages at once.') + '</small></div>' + (here ? '' : '<button type="button" class="a4-btn sm pri" data-a="ibalerts">Turn on</button>') + '</div>';
    var kp = '<div class="a4-kg">' + kpi('New feedback', 'chat', 'var(--c4)', fmt(c.fb), '<span>' + fmt(fbn) + ' in total</span>') + kpi('Chats waiting', 'send', 'var(--c3)', fmt(c.sup), '<span>' + fmt(sn) + ' chats in total</span>') + kpi('Bugs open', 'bolt', 'var(--bad)', fmt((d.fb || []).filter(function (x) { return x.k === 'bug' && x.st !== 'done'; }).length), '<span>not marked done</span>') + kpi('Ideas', 'star', 'var(--c5)', fmt((d.fb || []).filter(function (x) { return x.k === 'idea'; }).length), '<span>from learners</span>') + '</div>';
    var seg = '<div class="a4-seg">' + [['fb', 'Feedback' + (c.fb ? ' · ' + c.fb : '')], ['sup', 'Support chats' + (c.sup ? ' · ' + c.sup : '')]].map(function (x) { return '<button type="button" data-a="ibv" data-v="' + x[0] + '" class="' + (IB.view === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    return head('Inbox', sub, seg + '<button type="button" class="a4-btn" data-a="ibreload">' + ic('ref') + 'Refresh</button>') + al + kp + '<div class="a4-c">' + (IB.view === 'fb' ? ibFb() : IB.th ? ibTh() : ibSup()) + '</div>';
  }
  function ibFb() {
    var all = IB.d.fb || [], F = [['all', 'All'], ['new', 'New'], ['bug', 'Bugs'], ['idea', 'Ideas'], ['love', 'Praise'], ['other', 'Notes'], ['done', 'Done']];
    var test = function (k) { return function (x) { return k === 'all' ? 1 : k === 'new' ? x.st === 'new' : k === 'done' ? x.st === 'done' : x.k === k; }; };
    var chips = '<div class="a4-chips" style="margin-bottom:14px">' + F.map(function (f) { return '<button type="button" class="a4-chip' + (IB.f === f[0] ? ' on' : '') + '" data-a="ibf" data-v="' + f[0] + '">' + f[1] + '<b>' + all.filter(test(f[0])).length + '</b></button>'; }).join('') + '</div>';
    var L = all.filter(test(IB.f));
    if (!L.length) return chips + '<div class="a4-em">' + (all.length ? 'Nothing here.' : 'No messages yet. They appear here as soon as learners write from their Profile.') + '</div>';
    return chips + '<div class="a4-ibl">' + L.map(function (x) {
      var k = KINDS[x.k] || KINDS.other, ar = armed === 'ibdel' + x.id;
      return '<article class="a4-ib2' + (x.st === 'new' ? ' new' : '') + (x.st === 'done' ? ' done' : '') + '"><header>' + ibAv(x) + '<div class="w"><b>' + esc(ibWho(x)) + '</b><small>' + fullT(x.t) + ' · ' + ago(x.t) + '</small></div><span class="a4-tag ' + k[1] + '">' + k[0] + '</span></header>' +
        (x.r ? '<p class="rt">' + '★'.repeat(x.r) + '<span>' + '★'.repeat(5 - x.r) + '</span></p>' : '') + '<p class="tx">' + esc(x.x).replace(/\n/g, '<br>') + '</p>' +
        (x.w ? '<div class="wh"><small>' + (x.k === 'idea' ? 'What it should do' : 'Expected') + '</small><p>' + esc(x.w).replace(/\n/g, '<br>') + '</p></div>' : '') +
        '<div class="mt">' + (x.pg ? '<span>' + esc(PAGEN[x.pg] || x.pg) + '</span>' : '') + ibMeta(x) + '</div><footer>' +
        (x.st === 'done' ? '<button type="button" class="a4-btn sm" data-a="ibs" data-v="new" data-id="' + esc(x.id) + '">Reopen</button>' : '<button type="button" class="a4-btn sm pri" data-a="ibs" data-v="done" data-id="' + esc(x.id) + '">' + ic('check') + 'Done</button>') +
        (x.e ? '<button type="button" class="a4-btn sm" data-a="copyv" data-v="' + esc(x.e) + '">' + ic('copy') + 'E-mail</button>' : '') +
        '<button type="button" class="a4-btn sm bad' + (ar ? ' armed' : '') + '" data-a="ibs" data-v="del" data-id="' + esc(x.id) + '">' + (ar ? 'Tap again' : ic('trash') + 'Delete') + '</button></footer></article>';
    }).join('') + '</div>';
  }
  function ibSup() {
    var L = IB.d.sup || []; if (!L.length) return '<div class="a4-em">No support chats yet. When a learner taps "Chat with support" in Profile, the chat appears here.</div>';
    return '<div class="a4-ths">' + L.map(function (t) { return '<button type="button" class="a4-th' + (+t.un ? ' un' : '') + '" data-a="ibt" data-id="' + esc(t.id) + '">' + ibAv(t) + '<div><b>' + esc(ibWho(t)) + (+t.un ? ' <span class="a4-tag v">' + t.un + ' new</span>' : '') + '</b><p>' + (t.lf === 'a' ? '<i>You:</i> ' : '') + esc(t.last || '') + '</p><small>' + fullT(t.t) + ' · ' + ago(t.t) + '</small></div></button>'; }).join('') + '</div>';
  }
  function ibTh() {
    var t = ((IB.d || {}).sup || []).filter(function (x) { return x.id === IB.th; })[0] || { id: IB.th }, d = IB.thd || {};
    var hd = '<div class="a4-thh"><button type="button" class="a4-ib" data-a="ibback" aria-label="Back">' + ic('back') + '</button>' + ibAv(t) + '<div><b>' + esc(ibWho(t)) + '</b><small>Started ' + fullT(t.f || t.t) + '</small></div></div><div class="a4-ibm">' + ibMeta(t) + '</div>';
    if (d.loading) return hd + '<div class="a4-sk" style="height:120px"></div>'; if (d.err) return hd + '<div class="a4-warn">' + esc(d.err) + '</div>';
    var last = '', ms = (d.msgs || []).map(function (m) { var dy = new Date(m.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), sp = dy !== last ? '<div class="a4-day">' + dy + '</div>' : ''; last = dy; return sp + '<div class="a4-bub' + (m.f === 'a' ? ' me' : '') + '">' + (m.im ? '<img class="a4-pic" src="' + m.im + '" alt="Photo from the user" onclick="this.classList.toggle(\'big\')">' : '') + (m.x ? '<p>' + esc(m.x).replace(/\n/g, '<br>') + '</p>' : '') + '<small>' + hm(m.t) + '</small></div>'; }).join('');
    var ar = armed === 'thdel';
    return hd + '<div class="a4-thread">' + (ms || '<div class="a4-em">No messages.</div>') + '</div><div class="a4-rp"><textarea class="a4-in a4-ta" id="a4-ibr" rows="2" maxlength="2000" placeholder="Reply to ' + esc(ibWho(t)) + '… they see it in their Profile">' + esc(IB.draft) + '</textarea><button type="button" class="a4-btn pri" data-a="ibsend">' + ic('send') + 'Send</button></div><p><button type="button" class="a4-btn sm bad' + (ar ? ' armed' : '') + '" data-a="thdel">' + (ar ? 'Tap again to delete this chat' : ic('trash') + 'Delete chat') + '</button></p>';
  }

  /* ---------- v6: teachers and classes ---------- */
  var TC = { d: null, busy: 0, open: '', copen: '', cls: {} };
  function tcLoad(force) {
    if (!H || TC.busy || (!force && TC.d && !TC.d.err)) return;
    TC.busy = 1; H.adm('adm_tchs', {}, 90000).then(function (d) { TC.d = d; }).catch(function (e) { TC.d = { err: errMsg(e) }; }).then(function () { TC.busy = 0; if (A && tab === 'teachers') paint(true); });
  }
  function clsLoad(code) {
    TC.cls[code] = { loading: 1 }; paint(true);
    H.adm('adm_class', { code: code }).then(function (d) { TC.cls[code] = d; }).catch(function (e) { TC.cls[code] = { err: errMsg(e) }; }).then(function () { if (A && tab === 'teachers') paint(true); });
  }
  function plural(n, w) { return fmt(n) + ' ' + (n === 1 ? w : w === 'class' ? 'classes' : w + 's'); }
  function teachers() {
    var sub = 'Teachers, their classes and every student’s homework';
    if (!TC.d) { tcLoad(); return head('Teachers', sub) + '<div class="a4-kg"><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div></div>'; }
    if (TC.d.err) return head('Teachers', sub) + '<div class="a4-warn"><b>Could not load teachers.</b> ' + esc(TC.d.err) + '</div><p><button type="button" class="a4-btn" data-a="tcreload">' + ic('ref') + 'Try again</button></p>';
    var L = TC.d.teachers || [], cl = 0, st = 0, hw = 0, fast = 0;
    L.forEach(function (t) { (t.classes || []).forEach(function (c) { cl++; st += c.st || 0; hw += c.hw || 0; fast += c.fast || 0; }); });
    var kp = '<div class="a4-kg">' + kpi('Teachers', 'cap', 'var(--c1)', fmt(L.length), '<span>sign in with Google</span>') + kpi('Classes', 'users', 'var(--c2)', fmt(cl), '<span>all teachers together</span>') + kpi('Students', 'star', 'var(--c3)', fmt(st), '<span>joined a class</span>') + kpi('Too fast', 'bolt', 'var(--bad)', fmt(fast), '<span>possible cheating signs</span>') + '</div>';
    var rows = L.map(function (t) {
      var op = TC.open === t.uid, cs = t.classes || [], sn = cs.reduce(function (a, c) { return a + (c.st || 0); }, 0), hn = cs.reduce(function (a, c) { return a + (c.hw || 0); }, 0);
      return '<div class="a4-tcr' + (op ? ' open' : '') + '"><button type="button" class="a4-tch" data-a="topen" data-id="' + esc(t.uid) + '">' + avatar({ uid: t.uid, n: t.n, g: t.g }) + '<div class="w"><b>' + esc(t.n || 'Teacher') + (t.ban ? ' <span class="a4-tag r">Blocked</span>' : '') + '</b><small>' + esc(t.e || '–') + (t.s ? ' · ' + esc(t.s) : '') + '</small></div><span class="a4-tag v">' + plural(cs.length, 'class') + '</span><span class="a4-tag">' + plural(sn, 'student') + '</span><span class="a4-tag">' + fmt(hn) + ' homework</span></button>' +
        (op ? '<div class="a4-tcb"><p class="a4-sub">Teacher since ' + dS(t.t) + ' · <button type="button" class="a4-lk" data-a="user" data-id="' + esc(t.uid) + '">Open account</button></p>' + (cs.length ? cs.map(clsRow).join('') : '<div class="a4-em">No classes yet.</div>') + '</div>' : '') + '</div>';
    }).join('');
    return head('Teachers', sub) + kp + '<div class="a4-c">' + (rows || '<div class="a4-em">No teachers yet. A teacher signs in with Google and makes a class.</div>') + '</div>';
  }
  function clsRow(c) {
    var op = TC.copen === c.code;
    return '<div class="a4-cls' + (op ? ' open' : '') + '"><button type="button" class="a4-clh" data-a="copen" data-id="' + esc(c.code) + '"><b>' + esc(c.n) + '</b><span><span class="a4-code">' + esc(c.code) + '</span> ' + esc(c.l || '') + ' · ' + plural(c.st || 0, 'student') + ' · ' + fmt(c.hw || 0) + ' homework' + (c.fast ? ' · <em class="r">' + c.fast + ' too fast</em>' : '') + '</span></button>' + (op ? clsDetail(c.code) : '') + '</div>';
  }
  function clsDetail(code) {
    var j = TC.cls[code]; if (!j) { clsLoad(code); return '<div class="a4-sk" style="height:90px;margin:10px"></div>'; } if (j.loading) return '<div class="a4-sk" style="height:90px;margin:10px"></div>'; if (j.err) return '<div class="a4-warn" style="margin:10px">Could not load this class. ' + esc(j.err) + '</div>';
    var hw = j.hw || [], st = j.st || [];
    var th = '<tr><th>Student</th>' + hw.map(function (h) { return '<th title="' + esc(h.ti) + '">' + esc(String(h.ti || '').slice(0, 18)) + '</th>'; }).join('') + '<th>Average</th></tr>';
    var tb = st.map(function (s) { var cells = hw.map(function (h) { var x = (s.sub || {})[h.id]; if (!x) return '<td class="na">–</td>'; return '<td class="' + (x.done ? 'ok' : 'pr') + (x.fast ? ' fast' : '') + '" title="' + (x.done ? 'Done' : 'In progress ' + (x.prog || 0) + '%') + (x.dur ? ' · ' + Math.round(x.dur / 60) + ' min' : '') + (x.att ? ' · ' + x.att + ' tries' : '') + (x.fast ? ' · too fast for this homework' : '') + '">' + (x.done ? (x.pct != null ? x.pct + '%' : '✓') : (x.prog || 0) + '%…') + (x.fast ? ' ⚠' : '') + '</td>'; }).join(''); return '<tr><td><b>' + esc(s.n) + '</b><small>' + (s.last ? ago(s.last) : 'joined ' + dS(s.t)) + '</small></td>' + cells + '<td><b>' + (s.avg != null ? s.avg + '%' : '–') + '</b></td></tr>'; }).join('') || '<tr><td colspan="' + (hw.length + 2) + '" class="na">No students yet</td></tr>';
    var ar = armed === 'cdel' + code;
    return '<div class="a4-cd"><p class="a4-sub">Teacher ' + esc((j.m && j.m.tn) || '') + ' · made ' + dS(j.m && j.m.t) + ' · ⚠ finished much faster than the homework needs</p><div class="a4-tw"><table class="a4-t a4-ct"><thead>' + th + '</thead><tbody>' + tb + '</tbody></table></div><div class="a4-row" style="margin-top:12px"><button type="button" class="a4-btn sm" data-a="copyv" data-v="' + esc(location.origin + location.pathname + '?class=' + code) + '">' + ic('link') + 'Copy class link</button><button type="button" class="a4-btn sm bad' + (ar ? ' armed' : '') + '" data-a="cdel" data-id="' + esc(code) + '">' + (ar ? 'Tap again: class and work are deleted' : ic('trash') + 'Delete class') + '</button></div></div>';
  }

  /* ---------- v6: announce (pop-up + notification) ---------- */
  function reachLoad() { if (S.reach || !H) return; S.reach = { loading: 1 }; H.adm('adm_push', { dry: 1 }).then(function (r) { S.reach = r; }).catch(function (e) { S.reach = { err: errMsg(e) }; }).then(function () { if (A && tab === 'announce') paint(true); }); }
  function announce() {
    reachLoad();
    var n = ST().news && ST().news.until > Date.now() ? ST().news : null, a = S.an, r = S.reach || {};
    var KS = [['update', 'Update'], ['event', 'Event'], ['gift', 'Gift'], ['info', 'News']];
    var live = n ? '<div class="a4-live2"><div><b>Showing now:</b> ' + esc(n.title) + ' <small>until ' + dS(n.until) + '</small></div><button type="button" class="a4-btn sm bad' + (armed === 'unnews' ? ' armed' : '') + '" data-a="unnews">' + (armed === 'unnews' ? 'Tap again' : 'Remove') + '</button></div>' : '';
    var pre = '<div class="a4-prev"><small>Preview</small><div class="a4-pc"><span class="a4-tag v">' + esc((KS.filter(function (k) { return k[0] === a.k; })[0] || KS[0])[1]) + '</span><b>' + esc(a.t || 'Your title appears here') + '</b><p>' + esc(a.b || 'A few friendly sentences for everyone who opens LunaRise.') + '</p></div></div>';
    var pop = '<div class="a4-c s6"><div class="a4-h"><div><h3>Pop-up announcement</h3><p>Shown inside LunaRise to everyone</p></div></div>' + live +
      '<div class="a4-chips" style="margin-bottom:12px">' + KS.map(function (k) { return '<button type="button" class="a4-chip' + (a.k === k[0] ? ' on' : '') + '" data-a="nk" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<label class="a4-lb">Title<input class="a4-in" id="a4-nt" maxlength="70" placeholder="New: Daily Challenge is here" value="' + esc(a.t) + '"></label><label class="a4-lb">Message<textarea class="a4-in a4-ta" id="a4-nb" rows="3" maxlength="500" placeholder="A few friendly sentences…">' + esc(a.b) + '</textarea></label><label class="a4-lb">Show for (days)<input class="a4-in" id="a4-nd" type="number" min="1" max="30" value="' + esc(a.d) + '" style="max-width:120px"></label>' + pre +
      '<p><button type="button" class="a4-btn pri" data-a="pubnews">' + ic('mega') + 'Publish</button></p></div>';
    var reach = r.loading ? 'Checking who can receive it…' : r.err ? esc(r.err) : fmt(r.people) + ' people · ' + fmt(r.devices) + ' devices allow notifications';
    var push = '<div class="a4-c s6"><div class="a4-h"><div><h3>Notification</h3><p>' + reach + '</p></div></div><label class="a4-lb">Title<input class="a4-in" id="a4-pt" maxlength="60" value="' + esc(a.pt) + '"></label><label class="a4-lb">Message<textarea class="a4-in a4-ta" id="a4-pb" rows="3" maxlength="160">' + esc(a.pb) + '</textarea></label><p><button type="button" class="a4-btn pri' + (armed === 'push' ? ' armed' : '') + '" data-a="push">' + ic('bell') + (armed === 'push' ? 'Tap again to send to everyone' : 'Send to everyone') + '</button></p><p class="a4-sub">Notifications reach phones that allowed them. Use it for real news, not every day.</p></div>';
    return head('Announce', 'Tell everyone something: a pop-up inside LunaRise, or a notification') + '<div class="a4-g">' + pop + push + '</div>';
  }

  /* ---------- v6: site switches ---------- */
  var SWS = [['freePlans', 'Plan buttons give PRO for free', 'While payments are not connected, the 1/3/6/12-month buttons open PRO without paying.'], ['coachNag', 'Luna Coach reminders', 'The friendly reminder to finish today’s plan.'], ['installBar', '"Install the app" bar', 'The bar at the top of the website that installs LunaRise.']];
  function switches() {
    var f = ST().flags || {};
    return '<div class="a4-c s6"><div class="a4-h"><div><h3>Site switches</h3><p>Apply to everyone who uses LunaRise</p></div></div>' + SWS.map(function (w) { var on = f[w[0]] !== false; return '<div class="a4-sw"><div><b>' + w[1] + '</b><small>' + w[2] + '</small></div><button type="button" class="a4-tgl" role="switch" aria-checked="' + on + '" data-a="flag" data-v="' + w[0] + '" aria-label="' + esc(w[1]) + '"></button></div>'; }).join('') + '</div>';
  }

  /* ---------- audience ---------- */
  function table(cols, rows) { return '<div class="a4-tw"><table class="a4-t"><thead><tr>' + cols.map(function (c) { return '<th class="' + (c[1] || '') + '">' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
  function aud() {
    var a = AN(); if (!a) return head('Audience', 'Devices, countries and languages') + needV17() + (D.errs.ana ? '' : '<div class="a4-sk"></div>');
    var tot = a.visitors || 1, dvr = (a.dev || []).map(function (r, i) { return '<tr><td><span class="a4-dv">' + badge(r[0], i) + '<b>' + esc(r[0]) + '</b></span></td><td class="r">' + fmt(r[1]) + '</td><td class="r">' + pc(r[1], tot) + '%</td><td class="r">' + fmt(r[2]) + '</td><td class="r">' + fmt(r[3]) + '</td></tr>'; });
    var ccr = (a.cc || []).filter(function (r) { return r[0] !== '??'; }).map(function (r, i) { return '<tr><td><span class="a4-dv"><span class="a4-fl">' + flag(r[0]) + '</span><b>' + esc(cname(r[0])) + '</b> <span style="color:var(--mu2)">' + esc(r[0]) + '</span></span></td><td class="r">' + fmt(r[1]) + '</td><td class="r">' + pc(r[1], a.geoKnown || tot) + '%</td><td class="r">' + fmt(r[2]) + '</td><td class="r">' + fmt(r[3]) + '</td></tr>'; });
    var unk = (a.cc || []).filter(function (r) { return r[0] === '??'; })[0];
    return head('Audience', 'Which devices and countries people use LunaRise from · ' + fmt(a.visitors) + ' visitors', '<button type="button" class="a4-btn" data-a="csvaud">' + ic('dl') + 'Export CSV</button>') + needV17() +
      '<div class="a4-g">' +
      '<div class="a4-c s5"><div class="a4-h"><div><h3>Devices</h3><p>iPhone, Samsung, Windows, Mac and more</p></div></div>' + donut((a.dev || []).slice(0, 8).map(function (r, i) { return { k: r[0], v: r[1], c: COL[i] }; }), 'Devices', 'visitors') + '</div>' +
      '<div class="a4-c s7"><div class="a4-h"><div><h3>Device breakdown</h3><p>Visitors, Google sign-ups and PRO per device</p></div></div>' + table([['Device'], ['Visitors', 'r'], ['Share', 'r'], ['Google', 'r'], ['PRO', 'r']], dvr) + '<p class="a4-sub" style="margin:10px 0 0">Mac shows as one group: a browser cannot tell a MacBook from an iMac. ' + fmt(tot - a.devKnown) + ' older visits have no device info yet.</p></div>' +
      '<div class="a4-c s4 h"><h3>Operating system</h3><p class="a4-sub">&nbsp;</p>' + barList(rowsFrom(a.os, 8)) + '</div>' +
      '<div class="a4-c s4 h"><h3>Browser</h3><p class="a4-sub">&nbsp;</p>' + barList(rowsFrom(a.br, 8)) + '</div>' +
      '<div class="a4-c s4"><h3>Type</h3><p class="a4-sub">&nbsp;</p>' + donut((a.ty || []).map(function (r, i) { return { k: r[0].charAt(0).toUpperCase() + r[0].slice(1), v: r[1], c: COL[i] }; }), 'Device type', 'visitors') + '</div>' +
      '<div class="a4-c s7"><div class="a4-h"><div><h3>Countries</h3><p>' + fmt(a.geoKnown) + ' of ' + fmt(a.visitors) + ' visitors located' + (unk ? ' · ' + fmt(unk[1]) + ' not yet' : '') + '</p></div></div>' + (ccr.length ? table([['Country'], ['Visitors', 'r'], ['Share', 'r'], ['Google', 'r'], ['PRO', 'r']], ccr.slice(0, 25)) : '<div class="a4-em">Countries appear after people open the updated site.</div>') + '</div>' +
      '<div class="a4-c s5"><div class="a4-h"><div><h3>Top cities</h3><p>From the visitor\'s network location</p></div></div>' + barList((a.city || []).slice(0, 10).map(function (r, i) { var p = String(r[0]).split('|'); return { k: p[0], v: r[1], pre: '<span class="a4-fl">' + flag(p[1]) + '</span>', c: COL[i % 8] }; })) + '</div>' +
      '<div class="a4-c s3 h"><h3>Phone models</h3><p class="a4-sub">Android model codes</p>' + barList(rowsFrom(a.model, 8)) + '</div>' +
      '<div class="a4-c s3 h"><h3>System versions</h3><p class="a4-sub">&nbsp;</p>' + barList(rowsFrom(a.osv, 8)) + '</div>' +
      '<div class="a4-c s3 h"><h3>Screen sizes</h3><p class="a4-sub">&nbsp;</p>' + barList(rowsFrom(a.sc, 8)) + '</div>' +
      '<div class="a4-c s3 h"><h3>Languages</h3><p class="a4-sub">Browser language</p>' + barList(rowsFrom(a.lg, 8)) + '</div></div>';
  }

  /* ---------- users ---------- */
  var UF = { all: ['All', function () { return true; }], google: ['Google', function (u) { return !!u.g; }], pro: ['PRO', function (u) { return u.pro; }], act: ['Active 7d', function (u) { return Date.now() - u.t < 7 * 864e5; }], teach: ['Teachers', function (u) { return u.tch; }], flag: ['Needs a look', function (u) { return u.fl && u.fl.length; }], new7: ['New 7d', function (u) { return Date.now() - u.f < 7 * 864e5; }], power: ['Power users', function (u) { return engInfo(u).lab === 'Power user'; }], risk: ['At risk', function (u) { return engInfo(u).lab === 'At risk'; }], star: ['★ Starred', function (u) { return !!NS.star[u.uid]; }], note: ['Has note', function (u) { return !!NS.note[u.uid]; }], ban: ['Banned', function (u) { return u.ban; }] };
  function uList() {
    var L = (D.accts && D.accts.users) || [], q = S.uq.trim().toLowerCase(), f = UF[S.uf] || UF.all;
    L = L.filter(f[1]).filter(function (u) {
      if (S.ud && (!u.dev || u.dev.dv !== S.ud)) return false; if (S.uc && (!u.dev || u.dev.cc !== S.uc)) return false;
      return !q || ((u.n || '') + ' ' + (u.g ? u.g.e + ' ' + u.g.n : '') + ' ' + u.uid + ' ' + (u.dev ? u.dev.dv + ' ' + u.dev.md + ' ' + cname(u.dev.cc) + ' ' + u.dev.ct : '')).toLowerCase().indexOf(q) > -1;
    });
    var k = S.us, dir = S.ur ? -1 : 1; return L.slice().sort(function (x, y) { var r = k === 'xp' ? y.xp - x.xp : k === 'joined' ? y.f - x.f : k === 'words' ? (y.w || 0) - (x.w || 0) : k === 'score' ? eng(y) - eng(x) : k === 'name' ? uname(x).localeCompare(uname(y)) : y.t - x.t; return k === 'name' ? r * dir : r * dir; });
  }
  function urow(u) {
    var d = u.dev, on = Date.now() - u.t < 240000, e = engInfo(u), sel = !!S.sel[u.uid], st = !!NS.star[u.uid], nt = !!NS.note[u.uid];
    return '<tr class="cl' + (sel ? ' sel' : '') + '" data-a="user" data-id="' + esc(u.uid) + '"><td class="ck"><button type="button" class="a4-cb' + (sel ? ' on' : '') + '" data-a="sel" data-id="' + esc(u.uid) + '" aria-label="Select">' + (sel ? ic('check') : '') + '</button></td><td><div class="nm">' + avatar(u) + '<div><b>' + esc(uname(u)) + (on ? ' <span class="a4-tag g">online</span>' : '') + (st ? ' <span class="a4-st">★</span>' : '') + (nt ? ' <span class="a4-nt" title="Has a private note">✎</span>' : '') + '</b><small>' + esc(u.g ? u.g.e : 'no Google') + '</small></div></div></td>' +
      '<td>' + (d ? '<span class="a4-dv">' + ic(dvIcon(d.ty || devType(d.dv)), '') + '<span><b style="font-weight:600">' + esc(d.dv) + '</b>' + (d.md ? '<small style="display:block;color:var(--mu2);font-size:11px">' + esc(d.md) + '</small>' : '') + '</span></span>' : '<span style="color:var(--mu2)">–</span>') + '</td>' +
      '<td>' + (d && d.cc ? '<span class="a4-dv"><span class="a4-fl">' + flag(d.cc) + '</span>' + esc(cname(d.cc)) + (d.ct ? '<small style="color:var(--mu2)"> · ' + esc(d.ct) + '</small>' : '') + '</span>' : '<span style="color:var(--mu2)">–</span>') + '</td>' +
      '<td>' + (u.lv ? '<span class="a4-tag v">' + esc(u.lv) + '</span>' : '<span style="color:var(--mu2)">–</span>') + '</td>' +
      '<td><div class="a4-es"><span class="a4-eb"><i style="width:' + e.s + '%" class="' + e.cls + '"></i></span><b>' + e.s + '</b></div><small class="a4-el ' + e.cls + '">' + e.lab + '</small></td>' +
      '<td class="r">' + fmt(u.xp) + '</td><td>' + ago(u.t) + '</td><td>' + dS(u.f) + '</td>' +
      '<td>' + (u.pro ? '<span class="a4-tag y">PRO</span> ' : '') + (u.tch ? '<span class="a4-tag b">Teacher</span> ' : '') + (u.ban ? '<span class="a4-tag r">Banned</span> ' : '') + (u.fl && u.fl.length ? '<span class="a4-tag r">⚠ ' + u.fl.length + '</span>' : '') + '</td></tr>';
  }
  function utable(rows, all) {
    var th = function (k, t, c) { var on = S.us === k; return '<th class="' + (c || '') + ' so"><button type="button" data-a="sort" data-v="' + k + '" class="' + (on ? 'on' : '') + '">' + t + (on ? (S.ur ? ' ↑' : ' ↓') : '') + '</button></th>'; };
    var allSel = all.length && all.slice(0, S.pn).every(function (u) { return S.sel[u.uid]; });
    return '<div class="a4-tw"><table class="a4-t"><thead><tr><th class="ck"><button type="button" class="a4-cb' + (allSel ? ' on' : '') + '" data-a="selall" aria-label="Select all">' + (allSel ? ic('check') : '') + '</button></th>' + th('name', 'Person') + '<th>Device</th><th>Country</th><th>Level</th>' + th('score', 'Engagement') + th('xp', 'XP', 'r') + th('seen', 'Last seen') + th('joined', 'Joined') + '<th>Status</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function users() {
    var accts = D.accts, ac = ST().acct || {};
    var seg = '<div class="a4-seg"><button type="button" data-a="uw" data-v="accounts" class="' + (S.uw === 'accounts' ? 'on' : '') + '">Accounts</button><button type="button" data-a="uw" data-v="visitors" class="' + (S.uw === 'visitors' ? 'on' : '') + '">All visitors</button></div>';
    if (S.uw === 'visitors') return visitors(seg);
    if (!accts) return head('Users', 'Everyone who signed up', seg) + (D.errs.accts ? '<div class="a4-warn">' + esc(D.errs.accts) + '</div>' : '<div class="a4-sk"></div>');
    var L = (accts.users || []), all = uList(), devs = {}, ccs = {};
    L.forEach(function (u) { if (u.dev) { devs[u.dev.dv] = (devs[u.dev.dv] || 0) + 1; if (u.dev.cc) ccs[u.dev.cc] = (ccs[u.dev.cc] || 0) + 1; } });
    var chips = Object.keys(UF).map(function (k) { return '<button type="button" class="a4-chip' + (S.uf === k ? ' on' : '') + '" data-a="uf" data-v="' + k + '">' + UF[k][0] + '<b>' + L.filter(UF[k][1]).length + '</b></button>'; }).join('');
    var dOpts = '<option value="">All devices</option>' + Object.keys(devs).sort().map(function (k) { return '<option' + (S.ud === k ? ' selected' : '') + ' value="' + esc(k) + '">' + esc(k) + ' (' + devs[k] + ')</option>'; }).join('');
    var cOpts = '<option value="">All countries</option>' + Object.keys(ccs).sort(function (x, y) { return ccs[y] - ccs[x]; }).map(function (k) { return '<option' + (S.uc === k ? ' selected' : '') + ' value="' + k + '">' + flag(k) + ' ' + esc(cname(k)) + ' (' + ccs[k] + ')</option>'; }).join('');
    var gmix = L.filter(UF.google[1]);
    var kp = '<div class="a4-kg">' + kpi('Accounts', 'users', 'var(--c1)', fmt(L.length), '<span>' + fmt(gmix.length) + ' with Google</span>') + kpi('Active 7 days', 'bolt', 'var(--c2)', fmt(ac.active7 || L.filter(UF.act[1]).length), '<span>' + fmt(ac.active1 || 0) + ' today</span>') + kpi('PRO', 'crown', 'var(--c3)', fmt(L.filter(UF.pro[1]).length), '<span>' + pc(L.filter(UF.pro[1]).length, L.length) + '% of accounts</span>') + kpi('Teachers', 'star', 'var(--c4)', fmt(ac.teachers || L.filter(UF.teach[1]).length), '<span>' + fmt(ac.cls || 0) + ' classes · ' + fmt(ac.students || 0) + ' students</span>') + '</div>';
    var tb = all.slice(0, S.pn).map(urow);
    return head('Users', 'Everyone who signed up · tap a person for full details, or tick several for bulk actions', seg + '<button type="button" class="a4-btn" data-a="csvu">' + ic('dl') + 'Export CSV</button>') + needV17() + kp +
      '<div class="a4-c"><div class="a4-row" style="margin-bottom:12px"><label class="a4-sr">' + ic('search') + '<input class="a4-in" id="a4-uq" type="search" placeholder="Search name, e-mail, device, country…" value="' + esc(S.uq) + '" autocomplete="off"></label><select class="a4-sel" data-a="ud" style="width:auto">' + dOpts + '</select><select class="a4-sel" data-a="uc" style="width:auto">' + cOpts + '</select><select class="a4-sel" data-a="us" style="width:auto"><option value="seen"' + (S.us === 'seen' ? ' selected' : '') + '>Last seen</option><option value="joined"' + (S.us === 'joined' ? ' selected' : '') + '>Newest</option><option value="xp"' + (S.us === 'xp' ? ' selected' : '') + '>Most XP</option><option value="score"' + (S.us === 'score' ? ' selected' : '') + '>Engagement</option><option value="words"' + (S.us === 'words' ? ' selected' : '') + '>Most words</option><option value="name"' + (S.us === 'name' ? ' selected' : '') + '>Name</option></select></div><div class="a4-chips" style="margin-bottom:12px">' + chips + '</div>' + bulkBar() +
      (tb.length ? utable(tb, all) + (all.length > S.pn ? '<div style="text-align:center;margin-top:12px"><button type="button" class="a4-btn" data-a="more">Show more (' + (all.length - S.pn) + ' left)</button></div>' : '') : '<div class="a4-em">Nobody matches.</div>') + '</div>';
  }
  function visitors(seg) {
    var V = D.vis; if (!V) { loadVis(); return head('All visitors', 'Every device that opened LunaRise', seg) + '<div class="a4-sk"></div>'; }
    if (V.err) return head('All visitors', '', seg) + '<div class="a4-warn">' + esc(V.err) + '</div>';
    var q = S.uq.trim().toLowerCase(), L = (V.users || []).filter(function (u) { return !q || (u.id + ' ' + (u.dv || '') + ' ' + cname(u.cc) + ' ' + (u.ct || '') + ' ' + (u.n || '')).toLowerCase().indexOf(q) > -1; });
    var rows = L.slice(0, S.pn).map(function (u) {
      return '<tr><td><b>' + esc(u.n || 'Guest') + '</b> <span style="color:var(--mu2)">' + esc(String(u.id).slice(0, 6)) + '</span></td><td>' + esc(u.dv || '–') + (u.md ? '<small style="display:block;color:var(--mu2);font-size:11px">' + esc(u.md) + '</small>' : '') + '</td><td>' + esc(u.os || '–') + (u.osv ? ' <small style="color:var(--mu2)">' + esc(u.osv.replace(/^\D+/, '')) + '</small>' : '') + '</td><td>' + esc(u.br || '–') + '</td><td>' + (u.cc ? flag(u.cc) + ' ' + esc(cname(u.cc)) + (u.ct ? '<small style="color:var(--mu2)"> · ' + esc(u.ct) + '</small>' : '') : '–') + '</td><td>' + (u.a ? 'App' : 'Web') + '</td><td>' + dS(u.f) + '</td><td>' + ago(u.t) + '</td><td>' + (u.r ? '<span class="a4-tag g">signed up</span> ' : '') + (u.p ? '<span class="a4-tag y">PRO</span>' : '') + '</td></tr>';
    });
    return head('All visitors', fmt(V.total) + ' devices · most recent ' + fmt((V.users || []).length) + ' shown', seg) +
      '<div class="a4-c"><div class="a4-row" style="margin-bottom:12px"><label class="a4-sr">' + ic('search') + '<input class="a4-in" id="a4-uq" type="search" placeholder="Search device, country, name…" value="' + esc(S.uq) + '" autocomplete="off"></label></div>' +
      (rows.length ? table([['Visitor'], ['Device'], ['System'], ['Browser'], ['Country'], ['Via'], ['First seen'], ['Last seen'], ['Status']], rows) : '<div class="a4-em">Nobody matches.</div>') + '</div>';
  }
  function openUser(id) {
    var u = ((D.accts && D.accts.users) || []).filter(function (x) { return x.uid === id; })[0]; if (!u) return;
    S.dr = id; S.drA = null; drawer(); H.adm('adm_acct', { uid: id }).then(function (j) { if (S.dr === id) { S.drA = j; drawer(); } }, function () { });
  }
  function engBlock(u) {
    var e = engInfo(u), days = Math.max(0, Math.round((Date.now() - (u.f || Date.now())) / 864e5)), lvl = Math.floor(Math.sqrt((u.xp || 0) / 50)) + 1;
    return '<div class="a4-eng"><div class="a4-ering" style="--p:' + e.s + '"><b>' + e.s + '</b><small>score</small></div><div style="flex:1;min-width:0"><div class="a4-row"><span class="a4-tag ' + e.cls + '">' + e.lab + '</span><span class="a4-tag">Level ' + lvl + '</span></div><p class="a4-sub" style="margin:6px 0 0">' + (days ? 'Member for ' + days + ' day' + (days > 1 ? 's' : '') + ' · ' : 'Joined today · ') + 'last seen ' + ago(u.t) + '. Score mixes recent visits, XP, words and game points.</p></div></div>' +
      '<div class="a4-row" style="margin-bottom:6px"><button type="button" class="a4-btn sm" data-a="star" data-id="' + esc(u.uid) + '">' + (NS.star[u.uid] ? '★ Starred' : '☆ Star') + '</button>' + (u.g && u.g.e ? '<button type="button" class="a4-btn sm" data-a="copyv" data-v="' + esc(u.g.e) + '">' + ic('copy') + 'E-mail</button>' : '') + '<button type="button" class="a4-btn sm" data-a="copyv" data-v="' + esc(u.uid) + '">' + ic('copy') + 'ID</button></div>';
  }
  function notesBlock(u) { return '<div class="a4-sec">Private note</div><textarea class="a4-in a4-ta" id="a4-unote" rows="3" maxlength="500" placeholder="Only you see this. Saved on this device.">' + esc(NS.note[u.uid] || '') + '</textarea>'; }
  function trail(u) {
    var L = jget(LOGK, []).filter(function (l) { return l.u === u.uid; }).slice(0, 8); if (!L.length) return '';
    return '<div class="a4-sec">Your actions on this person</div><div class="a4-tl">' + L.map(function (l) { return '<div><div style="flex:1"><b style="font-weight:600">' + esc(l.x) + '</b><small>' + dT(l.t) + '</small></div></div>'; }).join('') + '</div>';
  }

  function drawer() {
    var el = A.querySelector('.a4-dr'); if (!S.dr) { el.classList.remove('in'); return; }
    var u = ((D.accts && D.accts.users) || []).filter(function (x) { return x.uid === S.dr; })[0]; if (!u) return;
    var d = u.dev || {}, x = S.drA && S.drA.a || {}, hist = x.h ? Object.keys(x.h).sort().slice(-30) : [];
    var kv = function (k, v) { return '<div><small>' + k + '</small><b>' + (v || '–') + '</b></div>'; };
    var nm = u.n || (u.g && u.g.n) || 'Learner';
    el.innerHTML = '<div class="a4-dp" role="dialog" aria-label="Person details"><div class="a4-dh">' + avatar(u) + '<div style="flex:1;min-width:0"><h3>' + esc(nm) + '</h3><p>' + esc(u.g ? u.g.e : 'No Google account') + '</p><div class="a4-row" style="margin-top:6px">' + (Date.now() - u.t < 240000 ? '<span class="a4-tag g">online</span>' : '') + (u.pro ? '<span class="a4-tag y">PRO</span>' : '') + (u.tch ? '<span class="a4-tag b">Teacher</span>' : '') + (u.ban ? '<span class="a4-tag r">Banned</span>' : '') + (u.g ? '<span class="a4-tag v">Google</span>' : '') + '</div></div><button type="button" class="a4-ib" data-a="dclose" aria-label="Close">' + ic('x') + '</button></div><div class="a4-db">' +
      engBlock(u) + '<div class="a4-sec">Device & location</div><div class="a4-kv">' + kv('Device', esc(d.dv) + (d.md ? ' · ' + esc(d.md) : '')) + kv('System', esc((d.os || '') + (d.osv ? ' ' + d.osv.replace(/^\D+/, '') : ''))) + kv('Browser', esc(d.br)) + kv('Screen', esc(d.sc) + (d.ty ? ' · ' + esc(d.ty) : '')) + kv('Country', d.cc ? flag(d.cc) + ' ' + esc(cname(d.cc)) : '') + kv('City', esc(d.ct)) + kv('Language', esc(d.lg)) + kv('Time zone', esc(d.z)) + kv('Opened via', d.a ? 'Installed app' : d.dv ? 'Website' : '') + kv('Site version', esc(d.v)) + '</div>' +
      '<div class="a4-sec">Learning</div><div class="a4-kv">' + kv('Joined', dS(u.f)) + kv('Last seen', ago(u.t)) + kv('Level test', esc(u.lv || 'not taken')) + kv('XP', fmt(u.xp)) + kv('Words', fmt(u.w)) + kv('Game XP', fmt(u.gp)) + (x.ai ? kv('AI requests today', fmt(x.ai)) : '') + (x.fm && x.fm.n ? kv('Full mocks', x.fm.n + (x.fm.b ? ' · best band ' + x.fm.b : '')) : '') + '</div>' +
      (hist.length > 1 ? '<div class="a4-c" style="padding:14px"><div class="a4-h" style="margin:0 0 6px"><div><h3 style="font-size:13px">XP over time</h3></div></div>' + lineC('xp', hist.map(function (k) { return k.slice(6, 8) + '.' + k.slice(4, 6); }), [{ n: 'XP', c: 'var(--c1)', v: hist.map(function (k) { return +x.h[k] || 0; }) }], { h: 130, label: 'XP' }) + '</div>' : (S.drA ? '' : '<div class="a4-sk" style="height:60px"></div>')) +
      (u.fl && u.fl.length ? '<div class="a4-warn"><b>Needs a look</b><ul style="margin:6px 0 0 18px;padding:0">' + u.fl.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' : '') +
      (S.drA && S.drA.joined && S.drA.joined.length ? '<div class="a4-sec">Classes joined</div><div class="a4-kv">' + S.drA.joined.map(function (c) { return kv(esc(c.n || c.code), (c.sub ? c.sub.done + '/' + c.hw + ' homework' + (c.sub.avg != null ? ' · avg ' + c.sub.avg + '%' : '') : '')); }).join('') + '</div>' : '') +
      notesBlock(u) + '<div class="a4-sec">Actions</div><div class="a4-row">' + [[7, '7 days'], [30, '30 days'], [90, '3 months'], [365, '1 year']].map(function (p) { return '<button type="button" class="a4-btn" data-a="gift" data-v="' + p[0] + '">' + ic('crown') + 'Give ' + p[1] + ' PRO</button>'; }).join('') + (u.pro ? '<button type="button" class="a4-btn' + (armed === 'unpro' ? ' armed' : '') + '" data-a="unpro">' + (armed === 'unpro' ? 'Tap again' : 'Remove PRO') + '</button>' : '') + '<button type="button" class="a4-btn bad' + (armed === 'ban' ? ' armed' : '') + '" data-a="' + (u.ban ? 'unban' : 'ban') + '">' + (armed === 'ban' ? 'Tap again to confirm' : u.ban ? 'Unban' : 'Ban') + '</button></div>' +
      '<div class="a4-sec">Advanced</div><div class="a4-row" style="flex-wrap:nowrap"><input class="a4-in" id="a4-gp" type="number" min="0" placeholder="Set game XP to…" value="' + esc(S.gp) + '"><button type="button" class="a4-btn" data-a="setxp">Set</button></div>' + (u.ban ? '' : '<div class="a4-row" style="flex-wrap:nowrap"><input class="a4-in" id="a4-why" maxlength="200" placeholder="Reason shown to the learner if you ban" value="' + esc(S.why) + '"></div>') + '<div class="a4-row"><button type="button" class="a4-btn bad' + (armed === 'reset' ? ' armed' : '') + '" data-a="reset">' + (armed === 'reset' ? 'Tap again: all progress is erased' : 'Reset progress') + '</button></div><div class="a4-sec">Message</div><div class="a4-row" style="flex-wrap:nowrap"><input class="a4-in" id="a4-msg" maxlength="300" placeholder="Send a message to this learner"><button type="button" class="a4-btn pri" data-a="msg">' + ic('send') + 'Send</button></div>' + trail(u) + '</div></div>';
    el.classList.add('in'); bindCharts();
  }

  /* ---------- growth ---------- */
  function gro() {
    var a = AN(), s = ST(); if (!a) return head('Growth', 'Retention, journey and activity') + needV17() + (D.errs.ana ? '' : '<div class="a4-sk"></div>');
    var r = a.ret || {}, ad = a.days || [], lab = ad.map(function (x) { return dk(x[0]); });
    var rg = function (k, t) { var v = r[k] || [0, 0]; return '<div style="text-align:center">' + ring(pc(v[1], v[0]), t, 'var(--c' + (k === 'd1' ? 1 : k === 'd7' ? 2 : 3) + ')') + '<p class="a4-sub" style="margin-top:8px">' + fmt(v[1]) + ' of ' + fmt(v[0]) + ' people</p></div>'; };
    var hours = s.hours7 || [], lv = s.levels || {}, lvK = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    return head('Growth', 'How people find, join and stay · last 30 days', '<button type="button" class="a4-btn" data-a="snap">' + ic('copy') + 'Copy snapshot</button>') + needV17() + '<div class="a4-g">' +
      '<div class="a4-c s12"><div class="a4-h"><div><h3>Retention</h3><p>People who were seen again at least N days after their first visit</p></div></div><div class="a4-f2" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + rg('d1', 'came back after 1 day') + rg('d7', 'after 7 days') + rg('d30', 'after 30 days') + '</div></div>' +
      '<div class="a4-c s8"><div class="a4-h"><div><h3>Growth per day</h3><p>New visitors, sign-ups and Google sign-ups</p></div></div>' + lineC('gr', lab, [{ n: 'New visitors', c: 'var(--c1)', v: ad.map(function (x) { return x[1]; }) }, { n: 'Sign-ups', c: 'var(--c3)', v: ad.map(function (x) { return x[2]; }) }, { n: 'Google', c: 'var(--c4)', v: ad.map(function (x) { return x[3]; }) }], { label: 'Growth per day' }) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Journey</h3><p>Visit to PRO</p></div></div>' + funnel(a.funnel || []) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Active people per day</h3><p>Seen at least once that day</p></div></div>' + barsC('act', lab, ad.map(function (x) { return x[4]; }), 'var(--c5)', { name: 'Active', lab: 7, label: 'Active people per day' }) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Time of day</h3><p>People active per hour · last 7 days · Tashkent time</p></div></div>' + barsC('hrs', hours.map(function (_, i) { return i + ':00'; }), hours, 'var(--c2)', { name: 'Visits', lab: 8, label: 'Time of day' }) + '</div>' +
      '<div class="a4-c s8"><div class="a4-h"><div><h3>When people come</h3><p>Weekday and hour · last 14 days</p></div></div>' + heat(a.heat || []) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Level test results</h3><p>People who took the placement test</p></div></div>' + barList(lvK.filter(function (k) { return lv[k]; }).map(function (k, i) { return { k: k, v: lv[k], c: COL[i] }; })) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Site versions</h3><p>What people are running</p></div></div>' + barList(rowsFrom(a.ver, 6)) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Reach</h3><p>People you can notify</p></div></div><div class="a4-kv"><div><small>Allowed notifications</small><b>' + fmt(s.reach || 0) + '</b></div><div><small>Speaking Club members</small><b>' + fmt((s.club || {}).members || 0) + '</b></div><div><small>Club online now</small><b>' + fmt((s.club || {}).online || 0) + '</b></div><div><small>Total XP earned</small><b>' + fmt((s.acct || {}).xp || 0) + '</b></div></div></div></div>';
  }

  /* ---------- promo ---------- */
  var PLANS = [[7, '7 days', ''], [30, '1 month', '30 days'], [90, '3 months', '90 days'], [180, '6 months', '180 days'], [365, '1 year', '365 days'], [730, '2 years', '730 days'], [-1, 'Custom', 'days']];
  function pLabel(d) { return d >= 720 ? Math.round(d / 365) + ' years' : d >= 360 ? '1 year' : (d >= 28 && d <= 31) ? '1 month' : (d >= 88 && d <= 93) ? '3 months' : (d >= 175 && d <= 190) ? '6 months' : d === 1 ? '1 day' : d + ' days'; }
  function inviteLink(code) { return location.origin + location.pathname.replace(/[^/]*$/, '') + '?promo=' + encodeURIComponent(code); }
  function promo() {
    var P = D.promos, sm = (P && P.sum) || { made: 0, ready: 0, used: 0, expired: 0, ended: 0, days: 0 }, list = (P && P.codes) || [];
    var f = S.pf, q = S.pq.trim().toLowerCase();
    var L = list.filter(function (c) { return (f === 'all' || (f === 'used' ? (c.st === 'used' || c.st === 'ended') : c.st === f)) && (!q || (c.code + ' ' + c.n + ' ' + (c.who ? c.who.n + ' ' + c.who.e : '')).toLowerCase().indexOf(q) > -1); });
    var plan = '<div class="a4-pl">' + PLANS.map(function (p) { return '<button type="button" data-a="plan" data-v="' + p[0] + '" class="' + (S.plan === p[0] ? 'on' : '') + '">' + p[1] + '<small>' + p[2] + '</small></button>'; }).join('') + '</div>';
    var cust = S.plan === -1 ? '<div style="margin-top:10px"><label class="a4-lbl" for="a4-cd">Length in days (1–3650)</label><input class="a4-in" id="a4-cd" type="number" inputmode="numeric" min="1" max="3650" value="' + (S.cd || 14) + '"></div>' : '';
    var made = S.made.length ? '<div class="a4-codes">' + S.made.map(function (c) { return '<div><span class="a4-code">' + esc(c) + '</span><button type="button" class="a4-btn sm" data-a="cp" data-v="' + esc(c) + '">' + ic('copy') + 'Copy</button><button type="button" class="a4-btn sm" data-a="cl" data-v="' + esc(c) + '">' + ic('link') + 'Link</button></div>'; }).join('') + '<div class="a4-row" style="margin-top:6px"><button type="button" class="a4-btn" data-a="cpall">' + ic('copy') + 'Copy all</button>' + (navigator.share ? '<button type="button" class="a4-btn" data-a="shr">' + ic('send') + 'Share</button>' : '') + '</div><p class="a4-sub" style="margin:6px 0 0">Each code gives <b>' + pLabel(S.madeDays) + '</b> of PRO to the first person who enters it. The link opens LunaRise with the code filled in.</p></div>' : '';
    var create = '<div class="a4-c s5"><div class="a4-h"><div><h3>Create promo codes</h3><p>Give a code to someone — when they enter it, PRO starts</p></div></div><label class="a4-lbl">PRO length</label>' + plan + cust +
      '<div class="a4-f2" style="margin-top:14px"><div><label class="a4-lbl" for="a4-n">How many codes</label><div class="a4-n"><button type="button" class="a4-btn sm" data-a="nm">−</button><input class="a4-in" id="a4-n" type="number" inputmode="numeric" min="1" max="100" value="' + (S.n || 1) + '"><button type="button" class="a4-btn sm" data-a="np">+</button></div></div><div><label class="a4-lbl" for="a4-vu">Code can be used for</label><select class="a4-sel" id="a4-vu"><option value="0">No time limit</option><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option></select></div></div>' +
      '<div class="a4-f2" style="margin-top:12px"><div><label class="a4-lbl" for="a4-note">Who is it for? (only you see this)</label><input class="a4-in" id="a4-note" maxlength="40" placeholder="e.g. Aziza, Instagram giveaway" value="' + esc(S.note || '') + '"></div><div><label class="a4-lbl" for="a4-cu">Your own code name (optional)</label><input class="a4-in" id="a4-cu" maxlength="24" placeholder="e.g. WELCOME-2026" value="' + esc(S.cu || '') + '" style="text-transform:uppercase"></div></div>' +
      '<div style="margin-top:14px"><button type="button" class="a4-btn pri" data-a="make" style="width:100%;justify-content:center;padding:12px">' + ic('plus') + 'Create code' + '</button></div>' + made + '</div>';
    var kp = '<div class="a4-c s7"><div class="a4-h"><div><h3>Promo overview</h3><p>' + fmt(sm.made) + ' codes made · ' + fmt(sm.days) + ' PRO days given away</p></div></div><div class="a4-dn2">' + donut([{ k: 'Ready', v: sm.ready, c: 'var(--c2)' }, { k: 'Redeemed', v: sm.used + sm.ended, c: 'var(--c1)' }, { k: 'Expired', v: sm.expired, c: 'var(--c8)' }], 'Promo codes', 'codes') + '</div></div>';
    var chips = [['all', 'All', list.length], ['ready', 'Ready', sm.ready], ['used', 'Redeemed', sm.used + sm.ended], ['expired', 'Expired', sm.expired]].map(function (c) { return '<button type="button" class="a4-chip' + (f === c[0] ? ' on' : '') + '" data-a="pf" data-v="' + c[0] + '">' + c[1] + '<b>' + c[2] + '</b></button>'; }).join('');
    var rows = L.slice(0, 200).map(function (c) {
      var stt = c.st === 'ready' ? '<span class="a4-tag g">Ready</span>' : c.st === 'used' ? '<span class="a4-tag v">Redeemed</span>' : c.st === 'ended' ? '<span class="a4-tag">PRO ended</span>' : '<span class="a4-tag">Expired</span>';
      return '<tr><td><span class="a4-code">' + esc(c.code) + '</span>' + (c.n ? '<small style="display:block;color:var(--mu2);font-size:11.5px">' + esc(c.n) + '</small>' : '') + '</td><td>' + pLabel(c.d) + '</td><td>' + stt + '</td><td>' + (c.who ? '<b style="font-weight:600">' + esc(c.who.n || c.who.e || 'Learner') + '</b>' + (c.who.e ? '<small style="display:block;color:var(--mu2);font-size:11.5px">' + esc(c.who.e) + '</small>' : '') : c.dev ? '<span style="color:var(--mu2)">device ' + esc(c.dev) + '</span>' : '<span style="color:var(--mu2)">–</span>') + '</td><td>' + (c.at ? dT(c.at) : c.vu ? 'valid until ' + dS(c.vu) : '–') + '</td><td class="r"><button type="button" class="a4-btn sm" data-a="cp" data-v="' + esc(c.code) + '" aria-label="Copy">' + ic('copy') + '</button> <button type="button" class="a4-btn sm" data-a="cl" data-v="' + esc(c.code) + '" aria-label="Copy link">' + ic('link') + '</button>' + (c.st === 'ready' ? ' <button type="button" class="a4-btn sm bad' + (armed === 'del:' + c.code ? ' armed' : '') + '" data-a="del" data-v="' + esc(c.code) + '" aria-label="Delete">' + (armed === 'del:' + c.code ? 'Sure?' : ic('trash')) + '</button>' : '') + '</td></tr>';
    });
    var tb = '<div class="a4-c s12"><div class="a4-h"><div><h3>All codes</h3><p>Newest first</p></div><button type="button" class="a4-btn sm" data-a="csvp">' + ic('dl') + 'CSV</button></div><div class="a4-row" style="margin-bottom:12px"><label class="a4-cms">' + ic('search') + '<input class="a4-in" id="a4-pq" type="search" placeholder="Search code, note or person" value="' + esc(S.pq) + '" autocomplete="off"></label><div class="a4-chips">' + chips + '</div></div>' + (rows.length ? table([['Code'], ['PRO'], ['Status'], ['Redeemed by'], ['When'], ['', 'r']], rows) : '<div class="a4-em">' + (D.errs.promos ? esc(D.errs.promos) : 'No codes here yet.') + '</div>') + '</div>';
    return head('Promo codes', 'Create a code, send it to someone, and PRO starts when they enter it') + needV17() + '<div class="a4-g">' + create + kp + tb + '</div>';
  }

  /* ---------- csv ---------- */
  function csv(name, head, rows) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var txt = [head].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\n');
    try { var b = new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 1500); say('Saved ' + name); }
    catch (e) { cp(txt, 'Copied as text'); }
  }
  function cp(t, m) { try { H.copy ? H.copy(t, m) : navigator.clipboard.writeText(t).then(function () { say(m || 'Copied'); }); } catch (e) { try { navigator.clipboard.writeText(t); say(m || 'Copied'); } catch (x) { } } }

  /* ---------- paint ---------- */
  var TABS = [['overview', 'Overview', 'grid'], ['audience', 'Audience', 'globe'], ['visitors', 'Visitors', 'eye'], ['growth', 'Growth', 'trend'], ['activity', 'Features', 'bolt'], ['users', 'Accounts', 'users'], ['inbox', 'Inbox', 'chat'], ['teachers', 'Teachers', 'cap'], ['announce', 'Announce', 'mega'], ['promo', 'Promo codes', 'ticket'], ['system', 'System', 'shield']];
  function paint(keep) {
    if (!A) return; var b = A.querySelector('#a4-body'), top = keep ? b.scrollTop : 0; CH = {};
    reloadNS(); var html = tab === 'overview' ? ovw5() : tab === 'audience' ? aud5() : tab === 'visitors' ? vis5() : tab === 'users' ? users() : tab === 'growth' ? gro5() : tab === 'activity' ? act5() : tab === 'inbox' ? inbox() : tab === 'teachers' ? teachers() : tab === 'announce' ? announce() : tab === 'system' ? sys() : promo();
    var ae = document.activeElement, aid = ae && ae.id, pos = ae && ae.selectionStart;
    if (ae && b.contains(ae) && ae.blur) { try { ae.blur(); } catch (x) { } }
    b.innerHTML = '<div class="a4-wrap">' + authWarn() + html + '</div>'; b.scrollTop = top; bindCharts();
    A.querySelectorAll('.a4-nb').forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-v') === tab); });
    var n1 = A.querySelector('[data-v=users] .n'); if (n1) n1.textContent = D.accts ? fmt((D.accts.users || []).length) : '';
    navBadge(); var n2 = A.querySelector('[data-v=promo] .n'); if (n2) n2.textContent = D.promos && D.promos.sum ? fmt(D.promos.sum.ready) : '';
    if (aid) { var e = A.querySelector('#' + aid); if (e && e.focus) { e.focus(); try { e.setSelectionRange(pos, pos); } catch (x) { } } }
    if (S.dr) drawer();
  }
  function open(h, start) {
    if (A) return; H = h || window.LRADM_H; if (!H || !H.adm) return;
    S.theme = LSG('lr_a4_th') === 'light' ? 'light' : 'dark'; tab = LSG('lr_a4_tab') || 'overview'; if (start) tab = start; if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'overview';
    A = document.createElement('div'); A.id = 'adm4'; A.setAttribute('data-th', S.theme); A.setAttribute('role', 'dialog'); A.setAttribute('aria-modal', 'true'); A.setAttribute('aria-label', 'LunaRise admin');
    A.innerHTML = '<aside class="a4-side"><div class="a4-brand"><span class="a4-logo">' + ic('crown') + '</span><div><b>LunaRise</b><small>Admin console</small></div></div><nav class="a4-nav" aria-label="Sections">' + TABS.map(function (t) { return '<button type="button" class="a4-nb" data-a="tab" data-v="' + t[0] + '">' + ic(t[2]) + '<span class="tx">' + t[1].replace(' codes', '') + '</span><span class="n"></span></button>'; }).join('') + '</nav><div class="a4-sp"></div><div class="a4-sep"></div>' +
      '<button type="button" class="a4-nb x" data-a="theme">' + ic(S.theme === 'dark' ? 'sun' : 'moon') + '<span class="tx">' + (S.theme === 'dark' ? 'Light mode' : 'Dark mode') + '</span></button><button type="button" class="a4-nb x" data-a="close">' + ic('x') + '<span class="tx">Close</span></button></aside>' +
      '<div class="a4-main"><header class="a4-top"><h1>Admin</h1><span class="a4-live"><i></i><span id="a4-upd">Loading…</span></span><span style="flex:1"></span><button type="button" class="a4-sbtn" data-a="cmd" aria-label="Search">' + ic('search') + '<span>Search people, codes, actions</span><kbd>⌘K</kbd></button><button type="button" class="a4-ib tl" data-a="theme" aria-label="Switch theme">' + ic('sun') + '</button><button type="button" class="a4-ib" data-a="ref" aria-label="Refresh">' + ic('ref') + '</button><button type="button" class="a4-ib tl" data-a="close" aria-label="Close">' + ic('x') + '</button></header><div class="a4-body" id="a4-body"><div class="a4-wrap"><div class="a4-kg"><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div><div class="a4-sk"></div></div></div></div></div><div class="a4-dr"></div>';
    document.body.appendChild(A); document.documentElement.classList.add('a4-open'); requestAnimationFrame(function () { A.classList.add('in'); });
    A.addEventListener('click', onClick); A.addEventListener('input', onInput); A.addEventListener('change', onInput); document.addEventListener('keydown', onKey);
    try { H.markOwner && H.markOwner(); } catch (e) { }
    try { var c = JSON.parse(LSG('lr_a4_cache') || 'null'); if (c && Date.now() - c.t < 7 * 864e5) { D.stats = c.s; D.promos = c.p; paint(); } } catch (e) { }
    try { S.since = +LSG('lr_a4_last') || 0; if (!S.since || Date.now() - S.since > 20 * 60000) LSS('lr_a4_last', String(Date.now())); } catch (e) { }
    loadAll(); ibLoad(true, true); timer = setInterval(function () { if (document.hidden) return; if (!S.dr && /overview|audience|growth|activity/.test(tab)) loadAll(true); if (tab === 'inbox') ibLoad(true); else ibLoad(true, true); }, 45000);
    try { history.pushState({ adm4: 1 }, ''); } catch (e) { }
  }
  function close() { if (!A) return; clearInterval(timer); document.removeEventListener('keydown', onKey); var a = A; A = null; S.dr = null; a.classList.remove('in'); document.documentElement.classList.remove('a4-open'); setTimeout(function () { a.remove(); }, 250); }
  function onKey(e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); return S.cmd ? cmClose() : cmOpen(); }
    if (S.cmd) {
      var n = cmItems().length;
      if (e.key === 'ArrowDown') { e.preventDefault(); S.cmi = Math.min(n - 1, S.cmi + 1); return cmPaint(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); S.cmi = Math.max(0, S.cmi - 1); return cmPaint(); }
      if (e.key === 'Enter') { e.preventDefault(); return cmRun(S.cmi); }
      if (e.key === 'Escape') return cmClose();
      return;
    }
    var tg = e.target && e.target.tagName; if (e.key === '/' && tg !== 'INPUT' && tg !== 'TEXTAREA' && tg !== 'SELECT') { e.preventDefault(); return cmOpen(); }
    if (e.key === 'Escape') { if (S.dr) { S.dr = null; drawer(); } else close(); } }
  addEventListener('popstate', function () { if (A) close(); });
  function arm(k) { if (armed === k) { armed = ''; clearTimeout(armT); return true; } armed = k; clearTimeout(armT); armT = setTimeout(function () { armed = ''; paint(true); }, 3500); paint(true); return false; }
  function onInput(e) {
    var t = e.target, id = t.id;
    if (id === 'a4-ibr') { IB.draft = t.value; return; }
    if (id === 'a4-nt') { S.an.t = t.value; return; } if (id === 'a4-nb') { S.an.b = t.value; return; } if (id === 'a4-nd') { S.an.d = t.value; return; } if (id === 'a4-pt') { S.an.pt = t.value; return; } if (id === 'a4-pb') { S.an.pb = t.value; return; }
    if (id === 'a4-why') { S.why = t.value; return; } if (id === 'a4-gp') { S.gp = t.value; return; }
    if (id === 'a4-cmq') { S.cq = t.value; S.cmi = 0; return cmPaint(); }
    if (id === 'a4-unote') { var nn = jget(NOTEK, {}); if (t.value.trim()) nn[S.dr] = t.value; else delete nn[S.dr]; LSS(NOTEK, JSON.stringify(nn)); reloadNS(); return; }
    if (id === 'a4-vq') { S5.q = t.value; S5.n = 60; return paint(true); } if (t.getAttribute('data-a') === 'vs') { S5.s = t.value; return paint(true); }
    if (id === 'a4-uq') { S.uq = t.value; S.pn = 50; paint(true); } else if (id === 'a4-pq') { S.pq = t.value; paint(true); }
    else if (t.getAttribute('data-a') === 'ud') { S.ud = t.value; S.pn = 50; paint(true); } else if (t.getAttribute('data-a') === 'uc') { S.uc = t.value; S.pn = 50; paint(true); } else if (t.getAttribute('data-a') === 'us') { S.us = t.value; paint(true); }
    else if (id === 'a4-cd') S.cd = t.value; else if (id === 'a4-note') S.note = t.value; else if (id === 'a4-cu') S.cu = t.value.toUpperCase(); else if (id === 'a4-n') S.n = t.value;
  }
  function curUser() { return S.dr; }
  async function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') { if (e.target.classList && e.target.classList.contains('a4-dr')) { S.dr = null; drawer(); } return; }
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v'), id = b.getAttribute('data-id');
    try {
      switch (a) {
        case 'close': return close();
        case 'r5': S5.r = +v; return paint(true);
        case 'vf': S5.f = v; S5.n = 60; return paint(true);
        case 'vmore': S5.n += 100; return paint(true);
        case 'csv5': return csv5();
        case 'ibv': IB.view = v; IB.th = ''; IB.thd = null; return paint(true);
        case 'ibf': IB.f = v; return paint(true);
        case 'ibreload': IB.d = null; return paint(true);
        case 'ibalerts': return alertsOn();
        case 'ibt': IB.th = id; IB.draft = ''; return ibThread(id);
        case 'ibback': IB.th = ''; IB.thd = null; return paint(true);
        case 'ibs': {
          var it = (IB.d.fb || []).filter(function (x) { return x.id === id; })[0]; if (!it) return;
          if (v === 'del' && !arm('ibdel' + id)) return;
          if (v === 'del') IB.d.fb = IB.d.fb.filter(function (x) { return x !== it; }); else it.st = v;
          armed = ''; paint(true);
          try { await H.adm('adm_fb_set', { id: id, st: v }); say(v === 'del' ? 'Deleted' : v === 'done' ? 'Marked as done' : 'Reopened'); } catch (x2) { say('Could not save. Try again.'); IB.d = null; paint(true); }
          return;
        }
        case 'ibsend': {
          var rt = A.querySelector('#a4-ibr'), tx = rt && rt.value.trim(); if (!tx || !IB.th) return say('Write a reply first');
          b.disabled = true;
          try { await H.adm('adm_sup_reply', { th: IB.th, text: tx }); if (IB.thd && IB.thd.msgs) IB.thd.msgs.push({ f: 'a', x: tx, t: Date.now() }); var th0 = (IB.d.sup || []).filter(function (x) { return x.id === IB.th; })[0]; if (th0) { th0.last = tx; th0.lf = 'a'; th0.t = Date.now(); } IB.draft = ''; logA('msg', 'Replied in support chat'); paint(true); var tb = A.querySelector('.a4-thread'); if (tb) tb.scrollTop = tb.scrollHeight; } catch (x3) { b.disabled = false; say('Could not send: ' + errMsg(x3)); }
          return;
        }
        case 'thdel': { if (!arm('thdel')) return; var tid = IB.th; IB.d.sup = (IB.d.sup || []).filter(function (x) { return x.id !== tid; }); IB.th = ''; IB.thd = null; paint(true); try { await H.adm('adm_sup', { th: tid, del: 1 }); say('Chat deleted'); } catch (x4) { say('Could not delete'); IB.d = null; paint(true); } return; }
        case 'tcreload': TC.d = null; TC.cls = {}; return paint(true);
        case 'topen': TC.open = TC.open === id ? '' : id; return paint(true);
        case 'copen': TC.copen = TC.copen === id ? '' : id; return paint(true);
        case 'cdel': { if (!arm('cdel' + id)) return; await H.adm('adm_cls_del', { code: id }); say('Class ' + id + ' deleted'); logA('class', 'Deleted class ' + id); delete TC.cls[id]; TC.copen = ''; TC.d = null; return paint(true); }
        case 'nk': S.an.k = v; return paint(true);
        case 'pubnews': {
          var an = S.an; if (!String(an.t).trim()) return say('Add a title');
          var jn = await H.adm('adm_news', { kind: an.k, title: an.t.trim(), body: an.b, btn: '', link: '', days: +an.d || 7 }); D.stats = D.stats || {}; D.stats.news = jn.news; logA('news', 'Published announcement: ' + an.t.trim().slice(0, 50)); S.an.t = ''; S.an.b = ''; say('Published'); return paint(true);
        }
        case 'unnews': { if (!arm('unnews')) return; await H.adm('adm_news', { clear: 1 }); if (D.stats) D.stats.news = null; logA('news', 'Removed the announcement'); say('Removed'); return paint(true); }
        case 'push': {
          var pt = String(S.an.pt).trim(), pb = String(S.an.pb).trim(); if (!pt || !pb) return say('Add a title and a message'); if (!arm('push')) return;
          var jp = await H.adm('adm_push', { title: pt, body: pb }, 120000); logA('push', 'Sent notification “' + pt.slice(0, 40) + '” to ' + fmt(jp.sent) + ' devices'); S.an.pt = ''; S.an.pb = ''; say('Sent to ' + fmt(jp.sent) + ' of ' + fmt(jp.devices) + ' devices'); return paint(true);
        }
        case 'flag': {
          var f0 = ST().flags || {}, on0 = f0[v] === false, o0 = {}; o0[v] = on0; b.setAttribute('aria-checked', String(on0));
          try { var jf = await H.adm('adm_flags', { flags: o0 }); D.stats.flags = jf.flags; H.applyFlags && H.applyFlags(jf.flags); logA('flag', (on0 ? 'Switched on ' : 'Switched off ') + v); say(on0 ? 'Switched on' : 'Switched off'); } catch (x5) { b.setAttribute('aria-checked', String(!on0)); say(errMsg(x5)); }
          return;
        }
        case 'setxp': { var gv = A.querySelector('#a4-gp'); if (!gv || gv.value === '' || !(+gv.value >= 0)) return say('Write a number'); await H.adm('adm_ctl', { uid: curUser(), what: 'xp', set: Math.round(+gv.value) }); logA('xp', 'Set game XP of ' + nameOf(curUser()) + ' to ' + Math.round(+gv.value), curUser()); say('Game XP set'); D.accts = await H.adm('adm_accts'); return paint(true); }
        case 'reset': { if (!arm('reset')) return; await H.adm('adm_ctl', { uid: curUser(), what: 'reset' }); logA('reset', 'Reset progress of ' + nameOf(curUser()), curUser()); say('Progress reset'); D.accts = await H.adm('adm_accts'); return paint(true); }

        case 'tab': tab = v; LSS('lr_a4_tab', v); S.dr = null; armed = ''; paint(); A.querySelector('#a4-body').scrollTop = 0; return;
        case 'ref': D.vis = null; S.reach = null; TC.d = null; TC.cls = {}; ibLoad(true, true); return loadAll();
        case 'theme': S.theme = S.theme === 'dark' ? 'light' : 'dark'; LSS('lr_a4_th', S.theme); A.setAttribute('data-th', S.theme); A.querySelectorAll('[data-a=theme]').forEach(function (n) { var tx = n.querySelector('.tx'); if (tx) tx.textContent = S.theme === 'dark' ? 'Light mode' : 'Dark mode'; var s = n.querySelector('svg'); if (s) s.innerHTML = S.theme === 'dark' ? IC.sun : IC.moon; }); return;
        case 'rng': S.rng = +v; return paint(true);
        case 'snap': return cp(JSON.stringify({ stats: D.stats, ana: D.ana, promos: D.promos && D.promos.sum }, null, 1), 'Snapshot copied');
        case 'uw': S.uw = v; S.pn = 50; return paint();
        case 'uf': S.uf = v; S.pn = 50; return paint(true);
        case 'more': S.pn += 100; return paint(true);
        case 'user': return openUser(id);
        case 'cmd': return cmOpen();
        case 'cmrun': return cmRun(+v);
        case 'sel': { S.sel[id] = !S.sel[id]; if (!S.sel[id]) delete S.sel[id]; return paint(true); }
        case 'selall': { var vis0 = uList().slice(0, S.pn), allOn = vis0.length && vis0.every(function (u) { return S.sel[u.uid]; }); vis0.forEach(function (u) { if (allOn) delete S.sel[u.uid]; else S.sel[u.uid] = true; }); return paint(true); }
        case 'bclr': S.sel = {}; armed = ''; return paint(true);
        case 'sort': if (S.us === v) S.ur = S.ur ? 0 : 1; else { S.us = v; S.ur = v === 'name' ? 0 : 0; } return paint(true);
        case 'seg': tab = 'users'; LSS('lr_a4_tab', 'users'); S.uw = 'accounts'; S.uf = v; S.pn = 50; S.uq = ''; S.ud = ''; S.uc = ''; return paint();
        case 'star': { var sm = jget(STARK, {}); if (sm[id]) delete sm[id]; else sm[id] = 1; LSS(STARK, JSON.stringify(sm)); reloadNS(); return paint(true); }
        case 'bstar': { var sm2 = jget(STARK, {}); selUsers().forEach(function (u) { sm2[u.uid] = 1; }); LSS(STARK, JSON.stringify(sm2)); reloadNS(); say('Starred ' + selCount() + ' people'); return paint(true); }
        case 'copyv': return cp(v, 'Copied');
        case 'ua': S.ua = v; return paint(true);
        case 'relog': if (H.relog) H.relog().then(function () { loadAll(); }); return;
        case 'hrx': S.hx = S.hx || {}; S.hx[v] = !S.hx[v]; return paint(true);
        case 'bcsv': return csvUsers(selUsers(), 'lunarise-selected-users.csv');
        case 'bgift': { if (!arm('bg' + v)) return; var nG = selCount(); var okG = await bulk('Giving PRO', function (u) { return H.adm('adm_ctl', { uid: u.uid, what: 'pro', days: +v }); }); logA('pro', 'Gave ' + pLabel(+v) + ' PRO to ' + okG + ' people (bulk)'); D.accts = await H.adm('adm_accts'); S.sel = {}; return paint(true); }
        case 'bmsg': { var bm = A.querySelector('#a4-bm'); if (!bm || bm.value.trim().length < 2) return say('Write a message first'); if (!arm('bm')) return; var txt = bm.value; var okM = await bulk('Sending', function (u) { return H.adm('adm_ctl', { uid: u.uid, what: 'msg', text: txt }); }); logA('msg', 'Messaged ' + okM + ' people: “' + txt.slice(0, 60) + '”'); S.sel = {}; return paint(true); }
        case 'clrlog': LSS(LOGK, '[]'); say('Log cleared'); return paint(true);
        case 'clrcache': try { localStorage.removeItem('lr_a4_cache'); } catch (x) { } return say('Cached data cleared');
        case 'backup': { var bk = JSON.stringify({ at: new Date().toISOString(), stats: D.stats, ana: D.ana, accts: D.accts, promos: D.promos, notes: NS.note, stars: NS.star, log: jget(LOGK, []) }, null, 1); try { var bb = new Blob([bk], { type: 'application/json' }), aa = document.createElement('a'); aa.href = URL.createObjectURL(bb); aa.download = 'lunarise-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(aa); aa.click(); setTimeout(function () { aa.remove(); URL.revokeObjectURL(aa.href); }, 1500); say('Backup saved'); } catch (x) { cp(bk, 'Backup copied as text'); } return; }
        case 'dclose': S.dr = null; armed = ''; return drawer();
        case 'gift': { var uid0 = curUser(); await H.adm('adm_ctl', { uid: uid0, what: 'pro', days: +v }); say('🎁 ' + (+v >= 365 ? '1 year' : v + ' days') + ' of PRO sent'); logA('pro', 'Gave ' + pLabel(+v) + ' PRO to ' + nameOf(uid0), uid0); var j = await H.adm('adm_accts'); D.accts = j; return paint(true); }
        case 'unpro': if (!arm('unpro')) return; await H.adm('adm_ctl', { uid: curUser(), what: 'unpro' }); say('PRO removed'); logA('pro', 'Removed PRO from ' + nameOf(curUser()), curUser()); D.accts = await H.adm('adm_accts'); return paint(true);
        case 'ban': if (!arm('ban')) return; await H.adm('adm_ctl', { uid: curUser(), what: 'ban', reason: String(S.why || '').trim() }); say('Banned'); logA('ban', 'Banned ' + nameOf(curUser()), curUser()); D.accts = await H.adm('adm_accts'); return paint(true);
        case 'unban': await H.adm('adm_ctl', { uid: curUser(), what: 'unban' }); say('Unbanned'); logA('ban', 'Unbanned ' + nameOf(curUser()), curUser()); D.accts = await H.adm('adm_accts'); return paint(true);
        case 'msg': { var m = A.querySelector('#a4-msg'); if (!m || m.value.trim().length < 2) return say('Write a message first'); await H.adm('adm_ctl', { uid: curUser(), what: 'msg', text: m.value }); logA('msg', 'Messaged ' + nameOf(curUser()) + ': “' + m.value.slice(0, 60) + '”', curUser()); m.value = ''; return say('Message sent'); }
        case 'csvu': return csvUsers(uList(), 'lunarise-users.csv');
        case 'csvaud': { var an = AN(); if (!an) return; var rows = []; (an.dev || []).forEach(function (r) { rows.push(['Device', r[0], r[1], r[2], r[3]]); }); (an.cc || []).forEach(function (r) { rows.push(['Country', cname(r[0]), r[1], r[2], r[3]]); }); (an.os || []).forEach(function (r) { rows.push(['System', r[0], r[1], r[2], r[3]]); }); (an.br || []).forEach(function (r) { rows.push(['Browser', r[0], r[1], r[2], r[3]]); }); return csv('lunarise-audience.csv', ['Group', 'Name', 'Visitors', 'Google', 'PRO'], rows); }
        case 'csvp': return csv('lunarise-promo-codes.csv', ['Code', 'Note', 'PRO days', 'Status', 'Created', 'Valid until', 'Redeemed', 'Redeemed by', 'E-mail'], ((D.promos && D.promos.codes) || []).map(function (c) { return [c.code, c.n, c.d, c.st, c.c ? new Date(c.c).toISOString().slice(0, 10) : '', c.vu ? new Date(c.vu).toISOString().slice(0, 10) : '', c.at ? new Date(c.at).toISOString().slice(0, 16).replace('T', ' ') : '', c.who ? c.who.n : '', c.who ? c.who.e : '']; }));
        case 'plan': S.plan = +v; return paint(true);
        case 'pf': S.pf = v; return paint(true);
        case 'nm': case 'np': { var i = A.querySelector('#a4-n'); S.n = Math.max(1, Math.min(100, (+i.value || 1) + (a === 'np' ? 1 : -1))); i.value = S.n; return; }
        case 'cp': return cp(v, v + ' copied');
        case 'cl': return cp(inviteLink(v), 'Invite link copied');
        case 'cpall': return cp(S.made.join('\n'), S.made.length + ' codes copied');
        case 'shr': try { await navigator.share({ title: 'LunaRise PRO', text: 'Your LunaRise PRO code (' + pLabel(S.madeDays) + '): ' + S.made.join(', ') + '\nTap to open: ' + inviteLink(S.made[0]) }); } catch (x) { } return;
        case 'del': if (!arm('del:' + v)) return; await H.adm('adm_code_del', { code: v }); say(v + ' deleted'); D.promos = await H.adm('adm_promos'); return paint(true);
        case 'make': {
          var days = S.plan === -1 ? Math.max(1, Math.min(3650, Math.floor(+((A.querySelector('#a4-cd') || {}).value) || 0))) : S.plan; if (!days) return say('Enter the number of days');
          var cu = (A.querySelector('#a4-cu') || {}).value || '', n = Math.max(1, Math.min(100, Math.floor(+((A.querySelector('#a4-n') || {}).value) || 1))), vu = +((A.querySelector('#a4-vu') || {}).value) || 0, note = (A.querySelector('#a4-note') || {}).value || '';
          cu = cu.trim().toUpperCase().replace(/\s+/g, ''); if (cu && !/^[A-Z0-9][A-Z0-9_-]{3,23}$/.test(cu)) return say('Code name: 4–24 letters or digits');
          b.disabled = true; var j2; try { j2 = await H.adm('adm_codes', { n: cu ? 1 : n, days: days, valid: vu, note: note, custom: cu }); } catch (x) { b.disabled = false; return say(String(x.message) === 'exists' ? 'That code name already exists' : '⚠ ' + errMsg(x)); }
          b.disabled = false; S.made = j2.codes || []; S.madeDays = days; S.cu = ''; say(S.made.length + ' code' + (S.made.length > 1 ? 's' : '') + ' created'); logA('code', 'Created ' + S.made.length + ' promo code' + (S.made.length > 1 ? 's' : '') + ' (' + pLabel(days) + ')' + (note ? ' for ' + note : '')); try { D.promos = await H.adm('adm_promos'); } catch (x) { } return paint(true);
        }
      }
    } catch (x) { say('⚠ ' + errMsg(x)); }
  }
  /* ================= v28: every number comes from ONE list of real devices (adm_dash) ================= */
  var S5 = { f: 'all', s: 't', q: '', n: 60, r: 30 }, RC = { src: null, v: null };
  var DAYMS = 864e5;
  function cnt(list, key, cap) {
    var m = {}; list.forEach(function (d) { var k = key(d) || 'Unknown'; var o = m[k] || (m[k] = { k: k, v: 0, g: 0, p: 0 }); o.v++; if (d.r) o.g++; if (d.p > 0) o.p++; });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.v - a.v || (a.k < b.k ? -1 : 1); }).slice(0, cap || 50);
  }
  function R() {
    var d = D.dash; if (!d) return null; if (RC.src === d) return RC.v;
    var now = d.now || Date.now(), L = d.devs || [], o = { d: d, now: now, L: L, total: L.length };
    function n(f) { var c = 0; for (var i = 0; i < L.length; i++) if (f(L[i])) c++; return c; }
    o.signed = n(function (x) { return x.r; }); o.anon = o.total - o.signed;
    o.pro = n(function (x) { return x.p > 0; }); o.app = n(function (x) { return x.a; });
    o.online = n(function (x) { return x.t > now - 3e5; });
    o.d7 = n(function (x) { return x.t > now - 7 * DAYMS; }); o.d30 = n(function (x) { return x.t > now - 30 * DAYMS; });
    o.new7 = n(function (x) { return x.f > now - 7 * DAYMS; });
    o.newP7 = n(function (x) { return x.f > now - 14 * DAYMS && x.f <= now - 7 * DAYMS; });
    o.su7 = n(function (x) { return x.r && x.f > now - 7 * DAYMS; });
    o.suP7 = n(function (x) { return x.r && x.f > now - 14 * DAYMS && x.f <= now - 7 * DAYMS; });
    var old = L.filter(function (x) { return x.f && x.f < now - 7 * DAYMS; });
    o.coh = old.length; o.ret = old.filter(function (x) { return x.t - x.f > DAYMS; }).length;
    o.days = d.days || []; o.lab = o.days.map(function (k) { return dk(k[0]); });
    var D7 = o.days.slice(-7), P7 = o.days.slice(-14, -7);
    o.vis7 = sum(D7.map(function (x) { return x[2]; })); o.visP7 = sum(P7.map(function (x) { return x[2]; }));
    var tw = sum(D7.map(function (x) { return x[6]; })); o.avg = tw ? Math.round(sum(D7.map(function (x) { return x[5] * x[6]; })) / tw * 10) / 10 : 0;
    var last = o.days[o.days.length - 1] || []; o.today = last[1] || 0; o.todayNew = last[3] || 0; o.todaySu = last[4] || 0;
    o.dev = cnt(L, function (x) { return x.dv; }, 40); o.os = cnt(L, function (x) { return x.os; }, 12); o.br = cnt(L, function (x) { return x.br; }, 12);
    o.ty = cnt(L, function (x) { return x.ty; }, 6); o.cc = cnt(L, function (x) { return x.cc; }, 60); o.lg = cnt(L, function (x) { return String(x.lg || '').toLowerCase(); }, 12);
    o.lv = cnt(L.filter(function (x) { return x.l; }), function (x) { return x.l; }, 6).sort(function (a, b) { return a.k < b.k ? -1 : 1; });
    var hrs = new Array(24).fill(0), wk = new Array(7).fill(0); (d.heat || []).forEach(function (r, i) { r.forEach(function (v, h) { hrs[h] += v; wk[i] += v; }); });
    o.hrs = hrs; o.wk = wk; o.heat = d.heat || [];
    RC.src = d; RC.v = o; return o;
  }
  function needDash() {
    if (D.errs.dash) return '<div class="a4-warn"><b>Server update needed.</b> The new statistics come from the new LunaRise server file (v28). Open Apps Script, replace all code with <b>copy_server28.html</b> content, then Deploy → Manage deployments → ✏️ → New version → Deploy.<br><small>' + esc(D.errs.dash) + '</small></div>';
    return '<div class="a4-sk"></div><div class="a4-sk" style="margin-top:14px"></div>';
  }
  function dlt(cur, prev, what) {
    if (!prev && !cur) return '<span>no change</span>'; if (!prev) return '<span class="a4-up">▲ ' + fmt(cur) + ' new</span><span>' + what + '</span>';
    var p = Math.round((cur - prev) / prev * 100); return '<span class="' + (p >= 0 ? 'a4-up' : 'a4-dn') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%</span><span>' + what + '</span>';
  }
  function pretty(k) { k = String(k || '').replace(/[-_]+/g, ' ').trim(); return k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Unknown'; }
  function hh(h) { return ('0' + h).slice(-2) + ':00'; }
  function badge5(d, i) { return badge(d.k, i); }
  function sorted(a) { return a.slice().sort(function (x, y) { return y.v - x.v; }); }

  function ovw5() {
    var r = R(); if (!r) return head('Overview', 'Real devices only') + needDash();
    var k = S5.r, sl = function (i) { return r.days.slice(-k).map(function (x) { return x[i]; }); }, lab = r.lab.slice(-k);
    var rng = '<div class="a4-chips">' + [7, 14, 30].map(function (n) { return '<button type="button" class="a4-chip' + (k === n ? ' on' : '') + '" data-a="r5" data-v="' + n + '">' + n + ' days</button>'; }).join('') + '</div>';
    var ins = [];
    if (r.new7 || r.newP7) ins.push(r.new7 >= r.newP7 ? '<b>' + fmt(r.new7) + '</b> new devices this week' + (r.newP7 ? ', ' + Math.round((r.new7 - r.newP7) / r.newP7 * 100) + '% more than last week.' : '.') : '<b>' + fmt(r.new7) + '</b> new devices this week, ' + Math.round((r.newP7 - r.new7) / r.newP7 * 100) + '% fewer than last week.');
    var pk = 0; r.hrs.forEach(function (v, i) { if (v > r.hrs[pk]) pk = i; }); if (r.hrs[pk] > 0) ins.push('Busiest hour is <b>' + hh(pk) + '</b> (Tashkent time).');
    if (r.total) ins.push('<b>' + pc(r.signed, r.total) + '%</b> of devices have signed up' + (r.coh ? ', and <b>' + pc(r.ret, r.coh) + '%</b> of devices older than a week came back.' : '.'));
    var topc = r.cc.filter(function (x) { return x.k !== '??' && x.k !== 'Unknown'; })[0]; if (topc) ins.push('Most devices are in <b>' + esc(cname(topc.k)) + '</b> (' + pc(topc.v, r.total) + '%).');
    var feat = (r.d.feat || []).slice(0, 6).map(function (f, i) { return { k: pretty(f[0]), v: f[1], c: COL[i % 8] }; });
    var cc5 = r.cc.filter(function (x) { return x.k !== '??' && x.k !== 'Unknown'; }).slice(0, 6).map(function (x, i) { return { k: cname(x.k), v: x.v, c: COL[i % 8], pre: '<span class="a4-fl">' + flag(x.k) + '</span>' }; });
    var dv5 = r.dev.slice(0, 6).map(function (x, i) { return { k: x.k, v: x.v, c: COL[i % 8], pre: badge(x.k, i) }; });
    return head('Overview', fmt(r.total) + ' real devices · numbers refresh every 45 seconds', rng + '<button type="button" class="a4-btn" data-a="ref">' + ic('ref') + 'Refresh</button>') +
      '<div class="a5-hero"><div><small>Devices that opened LunaRise</small><b>' + fmt(r.total) + '</b><span>' + fmt(r.online) + ' online now · ' + fmt(r.today) + ' active today</span></div>' +
      '<div class="a5-hs"><div><b>' + fmt(r.signed) + '</b><span>signed up</span></div><div><b>' + fmt(r.anon) + '</b><span>visitors only</span></div><div><b>' + pc(r.signed, r.total) + '%</b><span>sign-up rate</span></div></div></div>' +
      '<div class="a4-kg">' +
      kpi('Active today', 'bolt', 'var(--c2)', fmt(r.today), '<span>' + fmt(r.todayNew) + ' of them new</span>', r.days.slice(-14).map(function (x) { return x[1]; })) +
      kpi('Active this week', 'users', 'var(--c1)', fmt(r.d7), '<span>' + pc(r.d7, r.total) + '% of all devices</span>') +
      kpi('New devices (7 days)', 'plus', 'var(--c5)', fmt(r.new7), dlt(r.new7, r.newP7, 'vs previous 7 days'), r.days.slice(-14).map(function (x) { return x[3]; })) +
      kpi('Sign-ups (7 days)', 'check', 'var(--c3)', fmt(r.su7), dlt(r.su7, r.suP7, 'vs previous 7 days'), r.days.slice(-14).map(function (x) { return x[4]; })) +
      kpi('Visits (7 days)', 'eye', 'var(--c4)', fmt(r.vis7), dlt(r.vis7, r.visP7, 'vs previous 7 days'), r.days.slice(-14).map(function (x) { return x[2]; })) +
      kpi('Avg. time per day', 'clock', 'var(--c6)', r.avg ? r.avg + ' min' : '–', '<span>per active device, 7 days</span>') +
      kpi('PRO devices', 'crown', 'var(--c3)', fmt(r.pro), '<span>' + pc(r.pro, r.total) + '% of devices</span>') +
      kpi('App installed', 'phone', 'var(--c7)', fmt(r.app), '<span>' + pc(r.app, r.total) + '% of devices</span>') + '</div>' +
      '<div class="a4-g">' +
      '<div class="a4-c s8"><div class="a4-h"><div><h3>Devices over time</h3><p>Active devices per day and brand-new devices</p></div></div>' + lineC('o1', lab, [{ n: 'Active devices', c: 'var(--c1)', v: sl(1) }, { n: 'New devices', c: 'var(--c2)', v: sl(3) }], { label: 'Active and new devices per day' }) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Who they are</h3><p>Signed up or just visiting</p></div></div>' + donut([{ k: 'Signed up', v: r.signed, c: 'var(--c2)' }, { k: 'Visitors only', v: r.anon, c: 'var(--c1)' }], 'Signed up and visitors', 'devices') + (ins.length ? '<div class="a5-in">' + ins.slice(0, 2).map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Top devices</h3><p>What people use</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="audience">All</button></div>' + barList(dv5) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Top countries</h3><p>Where devices are</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="audience">All</button></div>' + barList(cc5) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Most used (7 days)</h3><p>Pages people opened</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="activity">All</button></div>' + barList(feat) + '</div>' +
      (ins.length > 2 ? '<div class="a4-c s12"><div class="a5-in wide">' + ins.slice(2).map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div></div>' : '') + '</div>';
  }

  function aud5() {
    var r = R(); if (!r) return head('Audience', 'Devices, countries and languages') + needDash();
    var tot = r.total || 1, dvr = r.dev.slice(0, 14).map(function (x, i) { return '<tr><td><span class="a4-dv">' + badge(x.k, i) + '<b>' + esc(x.k) + '</b></span></td><td class="r">' + fmt(x.v) + '</td><td class="r">' + pc(x.v, tot) + '%</td><td class="r">' + fmt(x.g) + '</td><td class="r">' + fmt(x.p) + '</td></tr>'; });
    var ccs = r.cc.filter(function (x) { return x.k !== '??' && x.k !== 'Unknown'; }), unk = r.total - sum(ccs.map(function (x) { return x.v; }));
    var ccr = ccs.slice(0, 15).map(function (x) { return '<tr><td><span class="a4-dv"><span class="a4-fl">' + flag(x.k) + '</span><b>' + esc(cname(x.k)) + '</b></span></td><td class="r">' + fmt(x.v) + '</td><td class="r">' + pc(x.v, tot) + '%</td><td class="r">' + fmt(x.g) + '</td></tr>'; });
    var LGN = { uz: 'Uzbek', ru: 'Russian', en: 'English', tr: 'Turkish', kk: 'Kazakh', ky: 'Kyrgyz', tg: 'Tajik', ar: 'Arabic', fa: 'Persian', uk: 'Ukrainian', de: 'German', fr: 'French', es: 'Spanish' };
    var lgr = r.lg.map(function (x, i) { return { k: x.k === 'Unknown' ? 'Unknown' : (LGN[x.k] || x.k.toUpperCase()), v: x.v, c: COL[i % 8], pre: badge(x.k, i) }; });
    var lvr = r.lv.map(function (x, i) { return { k: x.k, v: x.v, c: COL[i % 8] }; });
    var sub = function (a) { return a.map(function (x, i) { return { k: x.k, v: x.v, s: x.g ? x.g : '', c: COL[i % 8], pre: badge(x.k, i) }; }); };
    return head('Audience', fmt(r.total) + ' real devices · which devices, countries and languages they use', '<button type="button" class="a4-btn" data-a="csv5">' + ic('dl') + 'Export CSV</button>') +
      '<div class="a4-g">' +
      '<div class="a4-c s5"><div class="a4-h"><div><h3>Devices</h3><p>iPhone, Samsung, Windows and more</p></div></div>' + donut(r.dev.slice(0, 8).map(function (x, i) { return { k: x.k, v: x.v, c: COL[i] }; }), 'Devices', 'devices') + '</div>' +
      '<div class="a4-c s7"><div class="a4-h"><div><h3>Device breakdown</h3><p>Devices, how many signed up and how many have PRO</p></div></div>' + table([['Device'], ['Devices', 'r'], ['Share', 'r'], ['Signed up', 'r'], ['PRO', 'r']], dvr) + '</div>' +
      '<div class="a4-c s4"><h3>Operating system</h3><p class="a4-sub">&nbsp;</p>' + barList(sub(r.os)) + '</div>' +
      '<div class="a4-c s4"><h3>Browser</h3><p class="a4-sub">&nbsp;</p>' + barList(sub(r.br)) + '</div>' +
      '<div class="a4-c s4"><h3>Type</h3><p class="a4-sub">&nbsp;</p>' + donut(r.ty.map(function (x, i) { return { k: pretty(x.k), v: x.v, c: COL[i] }; }), 'Device type', 'devices') + '</div>' +
      '<div class="a4-c s7"><div class="a4-h"><div><h3>Countries</h3><p>' + fmt(r.total - unk) + ' of ' + fmt(r.total) + ' devices located' + (unk ? ' · ' + fmt(unk) + ' not yet' : '') + '</p></div></div>' + (ccr.length ? table([['Country'], ['Devices', 'r'], ['Share', 'r'], ['Signed up', 'r']], ccr) : '<div class="a4-em">Countries appear as devices open the app.</div>') + '</div>' +
      '<div class="a4-c s5"><h3>App language</h3><p class="a4-sub">Language the device uses</p>' + barList(lgr) + '</div>' +
      '<div class="a4-c s12"><h3>English level</h3><p class="a4-sub">Level devices reached in the placement test</p>' + barList(lvr) + '</div></div>';
  }

  function vList() {
    var r = R(); if (!r) return []; var q = S5.q.trim().toLowerCase(), now = r.now;
    var F = { all: function () { return true; }, signed: function (x) { return x.r; }, visitor: function (x) { return !x.r; }, pro: function (x) { return x.p > 0; }, app: function (x) { return x.a; }, online: function (x) { return x.t > now - 3e5; }, today: function (x) { return x.t > now - DAYMS; } };
    var L = r.L.filter(F[S5.f] || F.all).filter(function (x) { return !q || (x.dv + ' ' + x.n + ' ' + x.md + ' ' + x.os + ' ' + x.br + ' ' + x.cc + ' ' + cname(x.cc) + ' ' + x.ct + ' ' + x.id).toLowerCase().indexOf(q) >= 0; });
    var s = S5.s, key = { t: function (x) { return x.t; }, f: function (x) { return x.f; }, xp: function (x) { return x.xp; } }[s] || function (x) { return x.t; };
    return L.sort(function (a, b) { return key(b) - key(a); });
  }
  function vis5() {
    var r = R(); if (!r) return head('Visitors', 'Every real device') + needDash();
    var now = r.now, F = [['all', 'All', r.total], ['signed', 'Signed up', r.signed], ['visitor', 'Visitors only', r.anon], ['pro', 'PRO', r.pro], ['app', 'App installed', r.app], ['today', 'Active today', r.L.filter(function (x) { return x.t > now - DAYMS; }).length], ['online', 'Online now', r.online]];
    var chips = F.map(function (f) { return '<button type="button" class="a4-chip' + (S5.f === f[0] ? ' on' : '') + '" data-a="vf" data-v="' + f[0] + '">' + f[1] + '<b>' + fmt(f[2]) + '</b></button>'; }).join('');
    var L = vList(), rows = L.slice(0, S5.n).map(function (x, i) {
      var st = x.p > 0 ? '<span class="a5-st pro">PRO</span>' : x.r ? '<span class="a5-st on">Signed up</span>' : '<span class="a5-st">Visitor</span>';
      var place = (x.cc ? '<span class="a4-fl">' + flag(x.cc) + '</span> ' + esc(x.ct || cname(x.cc)) : '–');
      return '<tr><td><span class="a4-dv">' + badge(x.dv || '?', i) + '<span><b>' + esc(x.n || x.dv || 'Device') + '</b><br><small style="color:var(--mu2)">' + esc((x.n ? x.dv : '') + (x.md && x.md !== x.dv ? ' ' + x.md : '') + (x.os ? ' · ' + x.os + (x.osv ? ' ' + x.osv : '') : '') + (x.br ? ' · ' + x.br : '')) + '</small></span></span></td><td>' + place + '</td><td>' + st + (x.a ? ' <span class="a5-st">App</span>' : '') + '</td><td class="r">' + (x.xp ? fmt(x.xp) : '–') + '</td><td class="r">' + dS(x.f) + '</td><td class="r">' + (x.t > now - 3e5 ? '<span class="a4-up">● online</span>' : ago(x.t)) + '</td></tr>';
    });
    return head('Visitors', fmt(L.length) + ' of ' + fmt(r.total) + ' real devices', '<button type="button" class="a4-btn" data-a="csv5">' + ic('dl') + 'Export CSV</button>') +
      '<div class="a4-c"><div class="a4-row" style="margin-bottom:12px;gap:10px;flex-wrap:wrap"><div class="a4-chips">' + chips + '</div></div>' +
      '<div class="a4-row" style="margin-bottom:12px;gap:10px"><input id="a4-vq" class="a4-in" type="search" placeholder="Search device, name, country…" value="' + esc(S5.q) + '" style="flex:1;min-width:0"><select class="a4-sel" data-a="vs" style="width:auto"><option value="t"' + (S5.s === 't' ? ' selected' : '') + '>Last seen</option><option value="f"' + (S5.s === 'f' ? ' selected' : '') + '>First seen</option><option value="xp"' + (S5.s === 'xp' ? ' selected' : '') + '>Most XP</option></select></div>' +
      (rows.length ? '<div class="a5vt">' + table([['Device'], ['Place'], ['Status'], ['XP', 'r'], ['First seen', 'r'], ['Last seen', 'r']], rows) + '</div>' : '<div class="a4-em">No devices match.</div>') +
      (L.length > S5.n ? '<div style="text-align:center;margin-top:12px"><button type="button" class="a4-btn" data-a="vmore">Show more (' + fmt(L.length - S5.n) + ' left)</button></div>' : '') + '</div>' +
      (r.d.total > r.L.length ? '<p class="a4-sub" style="margin-top:10px">Showing the ' + fmt(r.L.length) + ' most recent of ' + fmt(r.d.total) + ' devices.</p>' : '');
  }

  function gro5() {
    var r = R(); if (!r) return head('Growth', 'Sign-ups, retention and busy hours') + needDash();
    var k = S5.r, sl = function (i) { return r.days.slice(-k).map(function (x) { return x[i]; }); }, lab = r.lab.slice(-k);
    var cum = [], c = r.total; for (var i = r.days.length - 1; i >= 0; i--) { cum[i] = c; c -= r.days[i][3] || 0; } cum = cum.slice(-k);
    var rng = '<div class="a4-chips">' + [7, 14, 30].map(function (n) { return '<button type="button" class="a4-chip' + (k === n ? ' on' : '') + '" data-a="r5" data-v="' + n + '">' + n + ' days</button>'; }).join('') + '</div>';
    var fun = funnel([['Opened the app', r.total], ['Came back later', r.L.filter(function (x) { return x.t - x.f > DAYMS && x.f; }).length], ['Signed up', r.signed], ['Installed the app', r.app], ['Has PRO', r.pro]]);
    var stick = r.d30 ? pc(r.today, r.d30) : 0;
    var wl = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hasHeat = sum(r.hrs) > 0;
    var wkRow = function (n, a, b) { return '<tr><td><b>' + n + '</b></td><td class="r">' + fmt(a) + '</td><td class="r">' + fmt(b) + '</td><td class="r">' + (b ? (a >= b ? '<span class="a4-up">▲ ' : '<span class="a4-dn">▼ ') + Math.abs(Math.round((a - b) / b * 100)) + '%</span>' : '–') + '</td></tr>'; };
    return head('Growth', 'New devices, sign-ups and how many come back', rng) +
      '<div class="a4-g">' +
      '<div class="a4-c s8"><div class="a4-h"><div><h3>New devices and sign-ups</h3><p>By the day the device first opened LunaRise</p></div></div>' + lineC('g1', lab, [{ n: 'New devices', c: 'var(--c2)', v: sl(3) }, { n: 'Signed up', c: 'var(--c3)', v: sl(4) }], { label: 'New devices and sign-ups per day' }) + '</div>' +
      '<div class="a4-c s4"><div class="a4-h"><div><h3>Retention</h3><p>Do people come back?</p></div></div><div class="a5-rings">' + ring(r.coh ? pc(r.ret, r.coh) : 0, 'came back', 'var(--c2)') + ring(pc(r.d7, r.total), 'active 7 days', 'var(--c1)') + ring(stick, 'daily / monthly', 'var(--c3)') + '</div><p class="a4-sub">“Came back” counts devices older than a week that returned after their first day.</p></div>' +
      '<div class="a4-c s7"><div class="a4-h"><div><h3>Total devices</h3><p>All real devices, growing day by day</p></div></div>' + lineC('g2', lab, [{ n: 'Total devices', c: 'var(--c5)', v: cum }], { label: 'Total devices' }) + '</div>' +
      '<div class="a4-c s5"><div class="a4-h"><div><h3>Journey</h3><p>From first visit to PRO</p></div></div>' + fun + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>This week vs last week</h3><p>Same numbers, side by side</p></div></div>' + table([['Metric'], ['This week', 'r'], ['Last week', 'r'], ['Change', 'r']], [wkRow('New devices', r.new7, r.newP7), wkRow('Sign-ups', r.su7, r.suP7), wkRow('Visits', r.vis7, r.visP7)]) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Busy hours</h3><p>Visits by hour, last 14 days (Tashkent time)</p></div></div>' + (hasHeat ? barsC('g3', r.hrs.map(function (v, i) { return String(i); }), r.hrs, 'var(--c1)', { name: 'Visits', label: 'Visits by hour', lab: 12 }) : '<div class="a4-em">Appears after a few days of visits.</div>') + '</div>' +
      '<div class="a4-c s12"><div class="a4-h"><div><h3>When people visit</h3><p>Each square is one weekday and hour · darker means more devices</p></div></div>' + (hasHeat ? heat(r.heat) : '<div class="a4-em">Appears after a few days of visits.</div>') + '</div>' +
      '<div class="a4-c s12"><div class="a4-h"><div><h3>Visits by weekday</h3><p>Last 14 days</p></div></div>' + barsC('g4', wl, r.wk, 'var(--c4)', { name: 'Visits', label: 'Visits by weekday', h: 150 }) + '</div></div>';
  }

  function act5() {
    var r = R(); if (!r) return head('Features', 'What people open') + needDash();
    var ft = (r.d.feat || []), tot = sum(ft.map(function (f) { return f[1]; })), rows = ft.map(function (f, i) { return { k: pretty(f[0]), v: f[1], s: tot ? pc(f[1], tot) + '%' : '', c: COL[i % 8], pre: badge(f[0], i) }; });
    var rec = r.L.slice(0, 25).map(function (x, i) { return '<div class="a4-ev" style="--ec:' + COL[i % 8] + '"><i>' + ic(x.ty === 'phone' ? 'phone' : x.ty === 'tablet' ? 'tablet' : 'laptop') + '</i><div class="tx"><b>' + esc(x.n || x.dv || 'Device') + '</b> ' + (x.r ? '<span class="a5-st on">Signed up</span>' : '<span class="a5-st">Visitor</span>') + ' <span style="color:var(--mu2)">' + esc((x.n ? x.dv + ' · ' : '') + (x.cc ? flag(x.cc) + ' ' + (x.ct || cname(x.cc)) : '')) + '</span></div><small>' + (x.t > r.now - 3e5 ? 'online now' : ago(x.t)) + '</small></div>'; }).join('');
    var wl = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return head('Features', 'Which parts of LunaRise people open · last 7 days') +
      '<div class="a4-g"><div class="a4-c s6"><div class="a4-h"><div><h3>Most opened</h3><p>Page views by real devices</p></div></div>' + barList(rows) + '</div>' +
      '<div class="a4-c s6"><div class="a4-h"><div><h3>Latest devices</h3><p>Newest activity first</p></div><button type="button" class="a4-btn sm" data-a="tab" data-v="visitors">All</button></div><div class="a4-feed">' + (rec || '<div class="a4-em">No devices yet.</div>') + '</div></div>' +
      '<div class="a4-c s12"><div class="a4-h"><div><h3>Visits by weekday</h3><p>Last 14 days</p></div></div>' + barsC('f1', wl, r.wk, 'var(--c4)', { name: 'Visits', label: 'Visits by weekday', h: 150 }) + '</div></div>';
  }
  function csv5() {
    var L = vList(); if (!L.length) return say('Nothing to export');
    csv('lunarise-devices.csv', ['Device', 'Name', 'Signed up', 'PRO', 'App', 'Country', 'City', 'OS', 'Browser', 'Type', 'Language', 'XP', 'First seen', 'Last seen'], L.map(function (x) { return [x.dv, x.n, x.r ? 'yes' : 'no', x.p > 0 ? 'yes' : 'no', x.a ? 'yes' : 'no', cname(x.cc), x.ct, x.os + (x.osv ? ' ' + x.osv : ''), x.br, x.ty, x.lg, x.xp, x.f ? new Date(x.f).toISOString() : '', x.t ? new Date(x.t).toISOString() : '']; }));
  }
  window.LRADM4 = { open: open, close: close, go: function (t, h) { if (!A) return open(h || window.LRADM_H, t); tab = t; LSS('lr_a4_tab', t); S.dr = null; paint(); }, _ib: IB, refreshInbox: function () { if (A) ibLoad(true, tab !== 'inbox'); }, _set: function (d) { D = Object.assign(D, d); if (A) paint(); }, _tab: function (t) { tab = t; if (A) paint(); }, _state: function () { return { D: D, S: S, tab: tab }; } };
})();
