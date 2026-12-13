/* Parallel Universe — entry. window.PUAir.open() shows the game full screen over the app:
   a loading screen, Luna's briefing (who you are, where you fly, what to do), then the airport. */
import { AirportGame } from './game.js';
import { audio, VOICES } from './talk.js';

const BRIEF = {
    en: "Welcome to LunaRise International Airport! Today you are flying to London on Luna Air flight LA 214 at 14:35. First, find your flight on the departures board and check in at zone A. Then go through security and passport control to the departure lounge. Speak English with everyone — I'm right here if you need help.",
    uz: "LunaRise xalqaro aeroportiga xush kelibsiz! Bugun siz Luna Air kompaniyasining LA 214 reysida soat 14:35 da Londonga uchasiz. Avval uchish jadvalidan reysingizni toping va A zonasida ro'yxatdan o'ting. Keyin xavfsizlik va pasport nazoratidan o'tib, kutish zaliga boring. Hammaga ingliz tilida gapiring — yordam kerak bo'lsa, men shu yerdaman."
};

let cur = null;
function el(tag, css, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }

async function open(opts) {
    opts = opts || {};
    if (cur) return cur;
    const base = opts.base || (document.querySelector('script[src*="pu-air.js"]') ? new URL('.', document.querySelector('script[src*="pu-air.js"]').src.replace(/js\/[^/]*$/, '')).href : '/');
    const host = el('div', 'position:fixed;inset:0;z-index:2147483000;background:#0b1426;overflow:hidden;touch-action:none;overscroll-behavior:none');
    host.id = 'pu-root'; document.body.appendChild(host);
    const prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const prevPause = window.__spPause; window.__spPause = true;
    try { window.LRGL && LRGL.hold && LRGL.hold(true); } catch (e) { }
    const load = el('div', 'position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;font-family:"Plus Jakarta Sans",system-ui,sans-serif;background:radial-gradient(120% 80% at 50% 0%,#24427a,#0b1426 70%)',
        `<div style="font:700 11px/1 system-ui;letter-spacing:3px;color:#ffd21f;text-transform:uppercase">Parallel Universe</div><div style="font:900 30px/1.1 'Plus Jakarta Sans',system-ui;text-align:center">✈ LunaRise International<br>Airport</div>
<div style="width:220px;height:6px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden"><i id="pu-lb" style="display:block;height:100%;width:6%;background:linear-gradient(90deg,#ffd21f,#ff9f1a);transition:width .4s"></i></div><div id="pu-lt" style="font:600 13px system-ui;opacity:.75">Terminal qurilmoqda…</div>`);
    host.appendChild(load);
    const g = new AirportGame(host, { base, gender: opts.gender || localStorage.getItem('pu_gender') || 'm', q: opts.q, onExit: () => close() });
    const state = cur = { g, host, prevOv, prevPause };
    try {
        await g.init(p => { const b = load.querySelector('#pu-lb'); if (b) b.style.width = Math.round(10 + p * 90) + '%'; const t = load.querySelector('#pu-lt'); if (t) t.textContent = p < .4 ? 'Terminal qurilmoqda…' : p < .9 ? "Odamlar yo'lga chiqmoqda…" : 'Tayyor!'; });
    } catch (e) {
        console.error(e); load.querySelector('#pu-lt').textContent = "Yuklab bo'lmadi. Internetni tekshirib, qaytadan urinib ko'ring.";
        const b = el('button', 'margin-top:8px;border:0;border-radius:14px;padding:12px 20px;font:800 15px system-ui;background:#fff;color:#13233f', 'Yopish'); b.onclick = () => close(); load.appendChild(b); return state;
    }
    if (opts.auto) { load.remove(); g.paused = false; return state; }
    /* Luna's briefing */
    load.innerHTML = `<div style="width:min(460px,92vw);background:rgba(9,16,32,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.5)">
<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><div style="width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#ffd21f 45%,#ff9f1a);box-shadow:0 0 24px rgba(255,210,31,.6)"></div><div><div style="font:800 16px system-ui">Luna</div><div style="font:600 12px system-ui;opacity:.7">Your guide</div></div></div>
<div style="font:700 16px/1.45 'Plus Jakarta Sans',system-ui">${BRIEF.en}</div><div style="font:500 13px/1.45 system-ui;opacity:.7;margin-top:8px">${BRIEF.uz}</div>
<div style="margin-top:16px;font:700 12px system-ui;opacity:.8">Kim bo'lib o'ynaysiz?</div>
<div style="display:flex;gap:8px;margin-top:8px"><button data-gd="m" style="flex:1;border-radius:14px;padding:11px;font:800 14px system-ui;cursor:pointer">👨 Erkak</button><button data-gd="f" style="flex:1;border-radius:14px;padding:11px;font:800 14px system-ui;cursor:pointer">👩 Ayol</button></div>
<button id="pu-go" style="margin-top:14px;width:100%;border:0;border-radius:16px;padding:15px;font:900 16px system-ui;background:linear-gradient(135deg,#ffd21f,#ff9f1a);color:#13233f;cursor:pointer;box-shadow:0 10px 30px rgba(255,170,0,.4)">Boshlash ✈</button></div>`;
    load.style.background = 'rgba(4,8,18,.45)';
    const gd = () => load.querySelectorAll('[data-gd]').forEach(b => { const on = b.dataset.gd === (localStorage.getItem('pu_gender') || 'm'); b.style.border = on ? '2px solid #ffd21f' : '1px solid rgba(255,255,255,.25)'; b.style.background = on ? 'rgba(255,210,31,.15)' : 'rgba(255,255,255,.06)'; b.style.color = '#fff'; });
    gd();
    load.querySelectorAll('[data-gd]').forEach(b => b.onclick = async () => {
        const v = b.dataset.gd; if (v === (localStorage.getItem('pu_gender') || 'm')) return; localStorage.setItem('pu_gender', v); gd();
        await g.swapPlayer(v);
    });
    load.querySelector('#pu-go').onclick = () => {
        audio(); load.remove(); g.paused = false;
        g.voice.speak('luna', BRIEF.en, null, { silent: true });
    };
    return state;
}
function close() {
    if (!cur) return; const s = cur; cur = null;
    try { s.g.stop(); } catch (e) { }
    s.host.remove(); document.body.style.overflow = s.prevOv;
    /* the background sleeps while the game runs; wake it whatever the scroll handlers saved meanwhile */
    const sky = document.documentElement.classList.contains('th-space');
    window.__spPause = sky ? false : s.prevPause;
    try { window.LRGL && LRGL.hold && LRGL.hold(false); } catch (e) { }
    try { if (sky && window.LRSPACE) LRSPACE.show(true); } catch (e) { }
}
window.PUAir = { open, close, VOICES };
if (window.__PU_PREVIEW) {
    const q = new URLSearchParams(location.search);
    open({ base: '/', auto: q.has('auto'), q: +q.get('q') || undefined }).then(s => { window.__G = s.g; window.__ready = 1; });
}
