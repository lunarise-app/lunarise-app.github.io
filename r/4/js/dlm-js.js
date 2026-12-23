/* Daily missions were removed at the learner's request. What stays: the "Go" button style used by the
   Daily Luna path (lr-dl.js), and a one-time clean-up of the old missions block and its saved state. */
(function () {
var D = document;
var st2 = D.createElement('style'); st2.id = 'dl6-css';
st2.textContent = '.dl4-path li.on{border-color:rgba(252,211,138,.4)}.dl6-pgo{flex:none;display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;margin-left:6px;padding:8px 12px;min-height:36px;font:inherit;font-size:13px;font-weight:800;color:#1b1530;background:linear-gradient(180deg,#ffe3a8,#fcc56b);cursor:pointer}.dl6-pgo svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.dl3-kpi>div{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02))}';
D.head.appendChild(st2);
function clean() { var h = D.getElementById('dlm-menu'); if (h) h.remove(); }
clean(); setTimeout(clean, 1500);
try { var u = window.state && state.user; if (u && u.dlm) { delete u.dlm; if (typeof saveState === 'function') saveState(); } } catch (e) { }
})();
