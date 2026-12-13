/* LunaRise device layer: tablets get their own app layout (side rail in portrait, full sidebar in landscape).
   Phones keep the bottom tab bar. Built from the same feature list as Explore (window.LRNAV). */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  if (H.getAttribute('data-dev') !== 'tablet') return;
  var TITLES = { dashboard: ['Hub', 'Your day at a glance'], certificates: ['Exams', 'IELTS & CEFR practice'], 'ai-chat': ['AI Tutor', 'Chat, speaking and homework help'], profile: ['Profile', 'XP, badges and settings'], dictionary: ['Dictionary', 'Look up any word or sentence'], grammar: ['Grammar', 'Rules, examples and tests'], reading: ['Reading Lab', 'Passages with exam questions'], listening: ['Audio Engine', 'Listening practice'], movies: ['Movies', 'Films and shows to learn from'], games: ['Game Zone', 'Learn while you play'], chess: ['Chess', 'Play and think in English'], club: ['Speaking Club', 'Talk to real learners'], mentors: ['Top Mentors', 'Teachers on YouTube & Telegram'] };
  var PRIMARY = [['dashboard', 'fa-compass', 'Hub'], ['certificates', 'fa-award', 'Exams'], ['dictionary', 'fa-book-open', 'Words'], ['grammar', 'fa-layer-group', 'Grammar'], ['ai-chat', 'fa-robot', 'AI Tutor'], ['club', 'fa-comments', 'Club'], ['games', 'fa-gamepad', 'Games']];
  var MARK = '<svg viewBox="0 0 1024 1024" aria-hidden="true"><defs><linearGradient id="dvM" x1=".2" y1=".1" x2=".8" y2=".95"><stop offset="0" stop-color="#fffbea"/><stop offset=".45" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient><mask id="dvC"><rect width="1024" height="1024" fill="#fff"/><circle cx="604" cy="372" r="186" fill="#000"/></mask></defs><g transform="translate(512 540) scale(1.25) translate(-512 -452)"><circle cx="512" cy="452" r="212" fill="url(#dvM)" mask="url(#dvC)"/></g></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rail = null, title = null;

  function item(v, ic, label, extra) {
    return '<button type="button" class="dv-i" data-v="' + v + '"' + (extra || '') + '><span class="dv-ic"><i class="fa-solid ' + ic + '"></i></span><span class="dv-l">' + esc(label) + '</span></button>';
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
      '<button type="button" class="dv-brand" data-v="dashboard" aria-label="LunaRise home"><span class="dv-mark">' + MARK + '</span><span class="dv-bt"><b>Luna<span>Rise</span></b><small>Learn English</small></span></button>' +
      '<div class="dv-main">' + PRIMARY.map(function (p) { return item(p[0], p[1], p[2]); }).join('') + '</div>' +
      '<div class="dv-all">' + item('dashboard', 'fa-compass', 'Hub') + sec + '</div>' +
      '<div class="dv-foot"><button type="button" class="dv-i dv-more" data-learn-rail="1" aria-haspopup="menu"><span class="dv-ic"><i class="fa-solid fa-grip"></i></span><span class="dv-l">Explore</span></button>' +
      '<button type="button" class="dv-i dv-help" data-help="1"><span class="dv-ic"><i class="fa-solid fa-life-ring"></i></span><span class="dv-l">Help</span></button>' +
      item('profile', 'fa-user', 'Profile') + '</div>';
    D.body.appendChild(rail);
    rail.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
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
  function paint(v) {
    if (!rail) return;
    var t = v === 'chess' ? 'games' : v;
    Array.prototype.forEach.call(rail.querySelectorAll('[data-v]'), function (b) { var on = b.getAttribute('data-v') === t && !b.classList.contains('dv-brand'); b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (title) { var T = TITLES[v] || TITLES[t] || ['LunaRise', '']; title.innerHTML = '<b>' + esc(T[0]) + '</b><small>' + esc(T[1]) + '</small>'; }
  }
  D.addEventListener('lr:view', function (e) { paint(e.detail); });
  if (window.LRNAV) build(); else D.addEventListener('lr:navready', build);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', build); 
})();
