/* LunaRise device layer: tablets get their own app layout: a slim icon rail, and a menu button that opens the full sidebar over the page.
   Phones keep the bottom tab bar. Built from the same feature list as Explore (window.LRNAV). */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  if (H.getAttribute('data-dev') !== 'tablet') return;
  var TITLES = { dashboard: ['Hub', 'Your day at a glance'], certificates: ['Exams', 'IELTS & CEFR practice'], 'ai-chat': ['AI Tutor', 'Chat, speaking and homework help'], profile: ['Profile', 'XP, badges and settings'], dictionary: ['Dictionary', 'Look up any word or sentence'], grammar: ['Grammar', 'Rules, examples and tests'], reading: ['Reading Lab', 'Passages with exam questions'], listening: ['Audio Engine', 'Listening practice'], movies: ['Movies', 'Films and shows to learn from'], games: ['Game Zone', 'Learn while you play'], chess: ['Chess', 'Play and think in English'], club: ['Speaking Club', 'Talk to real learners'], mentors: ['Top Mentors', 'Teachers on YouTube & Telegram'] };
  var PRIMARY = [['dashboard', 'fa-compass', 'Hub'], ['certificates', 'fa-award', 'Exams'], ['dictionary', 'fa-book-open', 'Words'], ['grammar', 'fa-layer-group', 'Grammar'], ['ai-chat', 'fa-robot', 'AI Tutor'], ['club', 'fa-comments', 'Club'], ['games', 'fa-gamepad', 'Games']];
  var MARK = '<svg viewBox="0 0 1024 1024" aria-hidden="true"><defs><linearGradient id="dvM" x1=".2" y1=".1" x2=".8" y2=".95"><stop offset="0" stop-color="#fffbea"/><stop offset=".45" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient><mask id="dvC"><rect width="1024" height="1024" fill="#fff"/><circle cx="604" cy="372" r="186" fill="#000"/></mask></defs><g transform="translate(512 540) scale(1.25) translate(-512 -452)"><circle cx="512" cy="452" r="212" fill="url(#dvM)" mask="url(#dvC)"/></g></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rail = null, title = null, scrim = null;
  var SV = function (d) { return '<svg class="dv-svg" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var ICONS = {
    dashboard: SV('<circle cx="12" cy="12" r="9"/><path class="f" d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>'),
    certificates: SV('<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6"/><path class="f" d="M12 6.4l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 8.5l2-.3z"/>'),
    dictionary: SV('<path d="M12 6.5C10 5 7.2 4.6 4 5v13.2c3.2-.4 6 0 8 1.5 2-1.5 4.8-1.9 8-1.5V5c-3.2-.4-6 0-8 1.5z"/><path d="M12 6.5v13.2"/>'),
    grammar: SV('<path d="M12 3.5l8.5 4.3L12 12 3.5 7.8z"/><path d="M3.5 12L12 16.2l8.5-4.2"/><path d="M3.5 16.2L12 20.5l8.5-4.3"/>'),
    'ai-chat': SV('<path class="f" d="M12 3.2l1.6 4.3 4.3 1.6-4.3 1.6L12 15l-1.6-4.3L6.1 9.1l4.3-1.6z"/><path class="f" d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><path class="f" d="M5.5 15.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>'),
    club: SV('<path d="M4 5.5h10.5a2 2 0 012 2V13a2 2 0 01-2 2H9l-3.5 3v-3H4a2 2 0 01-2-2V7.5a2 2 0 012-2z"/><path d="M16.5 9H20a2 2 0 012 2v5.2a2 2 0 01-2 2h-1.2V21L15.6 18.2H12"/>'),
    games: SV('<path d="M7.2 7h9.6a4.7 4.7 0 014.6 5.7l-.9 4.2a2.3 2.3 0 01-3.9 1.1L14.4 16H9.6l-2.2 2a2.3 2.3 0 01-3.9-1.1l-.9-4.2A4.7 4.7 0 017.2 7z"/><path d="M8 10v3.4M6.3 11.7h3.4"/><circle class="f" cx="15.4" cy="10.6" r="1"/><circle class="f" cx="17.4" cy="12.8" r="1"/>'),
    explore: SV('<rect x="3.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="3.5"/>'),
    help: SV('<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 015.2 1c0 1.9-2.6 2.3-2.6 4"/><circle class="f" cx="12" cy="17.2" r="1.05"/>'),
    profile: SV('<circle cx="12" cy="8.2" r="4"/><path d="M4.5 20.5c.9-3.9 3.9-6 7.5-6s6.6 2.1 7.5 6"/>'),
    menu: SV('<path d="M4.5 7h15M4.5 12h15M4.5 17h9"/>'),
    close: SV('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>')
  };
  function ic(v, fa) { return ICONS[v] || '<i class="fa-solid ' + fa + '"></i>'; }

  function item(v, fa, label, extra) {
    return '<button type="button" class="dv-i" data-v="' + v + '"' + (extra || '') + '><span class="dv-ic">' + ic(v, fa) + '</span><span class="dv-l">' + esc(label) + '</span></button>';
  }
  function build() {
    if (rail || !window.LRNAV) return;
    rail = D.createElement('nav'); rail.id = 'dv-rail'; rail.setAttribute('aria-label', 'Main');
    var nav = window.LRNAV, sec = '';
    nav.groups.forEach(function (g) {
      sec += '<div class="dv-sec"><div class="dv-sh">' + esc(g.h) + '</div>' + g.l.map(function (x) {
        var k = nav.learn.indexOf(x);
        return '<button type="button" class="dv-i dv-row" data-k="' + k + '"' + (x.v ? ' data-v="' + x.v + '"' : '') + ' style="--a:' + x.c[0] + ';--b:' + x.c[1] + '"><span class="dv-ic"><i class="fa-solid ' + x.i + '"></i></span><span class="dv-l">' + esc(x.t) + '</span></button>';
      }).join('') + '</div>';
    });
    rail.innerHTML =
      '<div class="dv-top"><button type="button" class="dv-brand" data-v="dashboard" aria-label="LunaRise home"><span class="dv-mark">' + MARK + '</span><span class="dv-bt"><b>Luna<span>Rise</span></b><small>Learn English</small></span></button>' +
      '<button type="button" class="dv-tog" aria-label="Open menu" aria-expanded="false" aria-controls="dv-rail"><span class="dv-tb">' + ICONS.menu + '</span><span class="dv-tx">' + ICONS.close + '</span></button></div>' +
      '<div class="dv-main">' + PRIMARY.map(function (p) { return item(p[0], p[1], p[2]); }).join('') + '</div>' +
      '<div class="dv-all">' + item('dashboard', 'fa-compass', 'Hub') + sec + '</div>' +
      '<div class="dv-foot"><button type="button" class="dv-i dv-more" data-learn-rail="1" aria-haspopup="menu"><span class="dv-ic">' + ICONS.explore + '</span><span class="dv-l">Explore</span></button>' +
      '<button type="button" class="dv-i dv-help" data-help="1"><span class="dv-ic">' + ICONS.help + '</span><span class="dv-l">Help</span></button>' +
      item('profile', 'fa-user', 'Profile') + '</div>';
    D.body.appendChild(rail);
    scrim = D.createElement('div'); scrim.id = 'dv-scrim'; scrim.setAttribute('aria-hidden', 'true'); D.body.appendChild(scrim);
    scrim.addEventListener('click', function () { setOpen(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !e.defaultPrevented && rail.classList.contains('open')) setOpen(false); });
    rail.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('dv-tog')) { setOpen(!rail.classList.contains('open')); return; }
      setOpen(false);
      if (b.hasAttribute('data-learn-rail')) { try { nav.open(b); } catch (er) { } return; }
      if (b.hasAttribute('data-help')) { try { window.LRHS && LRHS.toggle(); } catch (er) { } return; }
      var k = b.getAttribute('data-k');
      if (k != null) { nav.run(+k); return; }
      var v = b.getAttribute('data-v'); if (v) { try { navigateTo(v); } catch (er) { } }
    });
    // the header shows where you are instead of the logo (the logo lives in the rail)
    var hd = D.querySelector('header > div'); if (hd && !D.getElementById('dv-title')) {
      title = D.createElement('div'); title.id = 'dv-title'; title.setAttribute('aria-live', 'polite');
      hd.insertBefore(title, hd.firstChild);
    }
    paint(nav.cur() || 'dashboard');
  }
  /* the full sidebar slides open over the page and closes again after a choice, a tap outside or Esc */
  function setOpen(on) {
    if (!rail) return; on = !!on;
    rail.classList.toggle('open', on); if (scrim) scrim.classList.toggle('on', on);
    var t = rail.querySelector('.dv-tog'); if (t) { t.setAttribute('aria-expanded', on ? 'true' : 'false'); t.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); }
    var was = rail.__open; rail.__open = on;
    if (on) { var c = rail.querySelector('.dv-all .on') || rail.querySelector('.dv-all button'); if (c) try { c.scrollIntoView({ block: 'nearest' }); c.focus({ preventScroll: true }); } catch (e) { } }
    else if (was && t && rail.contains(D.activeElement)) try { t.focus({ preventScroll: true }); } catch (e) { }
  }
  function paint(v) {
    if (!rail) return;
    var t = v === 'chess' ? 'games' : v;
    Array.prototype.forEach.call(rail.querySelectorAll('[data-v]'), function (b) { var on = b.getAttribute('data-v') === t && !b.classList.contains('dv-brand'); b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (title) { var T = TITLES[v] || TITLES[t] || ['LunaRise', '']; title.innerHTML = '<b>' + esc(T[0]) + '</b><small>' + esc(T[1]) + '</small>'; }
  }
  D.addEventListener('lr:view', function (e) { paint(e.detail); setOpen(false); });
  if (window.LRNAV) build(); else D.addEventListener('lr:navready', build);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', build); 
})();
