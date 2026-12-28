/* ===== LunaRise Mentors: its own full-screen app inside LunaRise =====
   Home · Explore · Live · Saved, a page for every teacher, and "Find my mentor".
   282 English teachers from YouTube, Instagram and Telegram (js/mz-data.js). A teacher on several platforms has one page.
   Live streams, new videos and photos come from the LunaRise server through LRLIVE. Saved teachers, notes and
   recently viewed teachers stay on the device (saved ones also go into the learner's profile). */
(function () {
'use strict';
if (window.MT || !window.MT_DATA) return;
const D = document, H = D.documentElement;
const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d)) return Array.isArray(v) ? v : d; if (d && typeof d === 'object') return v && typeof v === 'object' && !Array.isArray(v) ? v : d; return v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const toast = (m) => { try { showToast(m); } catch (e) { } };
const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } };
const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const ini = (n) => { const p = String(n || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
const num = (s) => { const m = /([\d.]+)\s*([KM]?)/i.exec(String(s || '')); if (!m) return 0; return parseFloat(m[1]) * (m[2].toUpperCase() === 'M' ? 1e6 : m[2].toUpperCase() === 'K' ? 1e3 : 1); };
const ago = (t) => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };

const ALL = window.MT_DATA;
const BY = {}; ALL.forEach((m) => { BY[m.id] = m; m.pl = [m.yt && 'yt', m.ig && 'ig', m.tg && 'tg'].filter(Boolean); m.pop = Math.max(num(m.tgs), num(m.igf)); m.key = (m.n + ' ' + m.ch + ' ' + m.f + ' ' + m.b + ' ' + (m.yt || '') + ' ' + (m.ig || '') + ' ' + (m.tg || '') + ' ' + m.t.join(' ')).toLowerCase(); });
const PL = { yt: { n: 'YouTube', i: 'fa-brands fa-youtube', c: '#ff4e45' }, tg: { n: 'Telegram', i: 'fa-brands fa-telegram', c: '#2aa7e0' }, ig: { n: 'Instagram', i: 'fa-brands fa-instagram', c: '#e1306c' } };
const url = (m, p) => p === 'yt' ? 'https://www.youtube.com/@' + encodeURIComponent(m.yt) : p === 'tg' ? 'https://t.me/' + encodeURIComponent(m.tg) : 'https://www.instagram.com/' + encodeURIComponent(m.ig) + '/';
const TOPICS = [['IELTS', 'fa-solid fa-award', '#f59e0b'], ['Speaking', 'fa-solid fa-comments', '#2dd4bf'], ['Pronunciation', 'fa-solid fa-microphone-lines', '#38bdf8'], ['Grammar', 'fa-solid fa-spell-check', '#a3e635'], ['Vocabulary', 'fa-solid fa-book-open', '#fb923c'], ['Listening', 'fa-solid fa-headphones', '#60a5fa'],
    ['Writing', 'fa-solid fa-pen-nib', '#f472b6'], ['CEFR', 'fa-solid fa-layer-group', '#34d399'], ['Business', 'fa-solid fa-briefcase', '#fbbf24'], ['British', 'fa-solid fa-crown', '#93c5fd'], ['American', 'fa-solid fa-flag-usa', '#fca5a5'], ['Uzbek', 'fa-solid fa-language', '#5eead4'], ['TOEFL', 'fa-solid fa-graduation-cap', '#c4b5fd'], ['Reading', 'fa-solid fa-book', '#fdba74']];

/* ---------- saved, notes, recent ---------- */
const U = () => { try { return state.user || null; } catch (e) { return null; } };
function favs() {
    const u = U(); let f = u && Array.isArray(u.mtFav) ? u.mtFav : lsJ('lr_mtfav', null); if (f && !Array.isArray(f)) f = null;
    if (!f) { /* first run: bring over teachers saved in the old Telegram and Instagram lists */
        f = []; try { ((u && u.tgFav) || []).forEach((h) => { if (BY['t_' + h]) f.push('t_' + h); }); } catch (e) { }
        try { (lsJ('lr_igfav', []) || []).forEach((h) => { const m = ALL.find((x) => x.ig && x.ig.toLowerCase() === String(h).toLowerCase()); if (m && !f.includes(m.id)) f.push(m.id); }); } catch (e) { }
        if (U()) setFavs(f);
    }
    return f.filter((id) => BY[id]);
}
function setFavs(f) { lsSet('lr_mtfav', f); const u = U(); if (u) { u.mtFav = f; try { if (typeof pfSave === 'function') pfSave(); } catch (e) { } } }
const isFav = (id) => favs().includes(id);
function toggleFav(id) { const f = favs(); const on = !f.includes(id); setFavs(on ? [id].concat(f) : f.filter((x) => x !== id)); buzz(); toast(on ? '❤ Saved to My mentors' : 'Removed from My mentors'); $$('[data-fav="' + id + '"]', root).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); if (S.tab === 'saved') paint(); }
const notes = () => lsJ('lr_mtnote', {});
const recent = () => lsJ('lr_mtrec', []).filter((id) => BY[id]);
function addRecent(id) { lsSet('lr_mtrec', [id].concat(recent().filter((x) => x !== id)).slice(0, 12)); }

/* ---------- live data and photos (LRLIVE) ---------- */
function live() {
    let d = null; try { d = window.LRLIVE && LRLIVE._d(); } catch (e) { }
    const out = { ok: !!d, at: d && d.at, yt: {}, tg: {} };
    if (d) { (d.yt || []).forEach((x) => { out.yt[String(x.h).toLowerCase()] = x; }); (d.tg || []).forEach((x) => { out.tg[String(x.h).toLowerCase()] = x; }); }
    return out;
}
function liveOf(m, L) { L = L || live(); const y = m.yt && L.yt[m.yt.toLowerCase()], t = m.tg && L.tg[m.tg.toLowerCase()]; return { y, t, on: !!((y && y.live) || (t && t.live)) }; }
function pic(m) {
    if (m.ph) return m.ph;
    try { const p = window.LRLIVE && ((m.yt && LRLIVE.pic('yt', m.yt)) || (m.tg && LRLIVE.pic('tg', m.tg))); if (p) return p; } catch (e) { }
    if (m.yt) { try { const c = localStorage.getItem('lunarise_ytphoto_v2_' + m.yt.toLowerCase()); if (c) return c; } catch (e) { } }
    if (m.tg) return 'https://t.me/i/userpic/320/' + encodeURIComponent(m.tg) + '.jpg';
    if (m.ig) return 'https://unavatar.io/instagram/' + encodeURIComponent(m.ig) + '?fallback=false';
    return 'https://unavatar.io/youtube/' + encodeURIComponent(m.yt) + '?fallback=false';
}
function ava(m, cls, L) {
    const lv = liveOf(m, L), h = hue(m.id), ring = m.pl.length > 1 ? 'multi' : m.pl[0];
    return `<span class="mz-av ${cls || ''} r-${ring}${lv.on ? ' live' : ''}" style="--h:${h}"><span class="mz-avi"><em>${esc(ini(m.n))}</em><img src="${esc(pic(m))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.naturalWidth<40?this.remove():this.classList.add('ok')" onerror="this.remove()"></span>${lv.on ? '<i class="mz-lvb">LIVE</i>' : ''}</span>`;
}
const plIcons = (m) => m.pl.map((p) => `<i class="${PL[p].i}" style="color:${PL[p].c}" title="${PL[p].n}"></i>`).join('');
const favBtn = (m) => `<button type="button" class="mz-fav${isFav(m.id) ? ' on' : ''}" data-a="fav" data-fav="${m.id}" aria-pressed="${isFav(m.id)}" aria-label="Save ${esc(m.n)}"><i class="fa-solid fa-heart"></i></button>`;
const tagRow = (m, n) => m.t.filter((t) => t !== 'Exams').slice(0, n || 3).map((t) => `<span>${esc(t)}</span>`).join('');
function card(m, L) {
    return `<div class="mz-card" role="listitem"><button type="button" class="mz-cb" data-a="open" data-id="${esc(m.id)}" aria-label="${esc(m.n)}${liveOf(m, L).on ? ', live now' : ''}, ${m.pl.map((p) => PL[p].n).join(', ')}">${ava(m, '', L)}<b>${esc(m.n)}</b><small>${esc(m.ch !== m.n ? m.ch : m.f.split('•')[0])}</small><span class="mz-tags">${tagRow(m, 2)}</span><span class="mz-pls">${plIcons(m)}${m.pop ? `<em>${esc(m.tgs || m.igf)}</em>` : ''}</span></button>${favBtn(m)}</div>`;
}
function rail(title, list, more, L) {
    if (!list.length) return '';
    return `<section class="mz-sec"><div class="mz-sh"><h3>${title}</h3>${more ? `<button type="button" class="mz-more" ${more}>See all <i class="fa-solid fa-chevron-right"></i></button>` : ''}</div><div class="mz-rail" role="list">${list.map((m) => card(m, L)).join('')}</div></section>`;
}

/* ---------- styles ---------- */
const CSS = `
html.mz-full,html.mz-full body{overflow:hidden!important;overscroll-behavior:none}
html.mz-full #srs-chip,html.mz-full #lr-resume,html.mz-full body>nav{display:none!important}
html.mz-full #view-mentors.view-panel{animation:none!important;transform:none!important;opacity:1!important}
html.mz-full #mz{min-height:0;position:fixed;left:0;right:0;top:var(--mz-top,0px);height:var(--mz-h,100dvh);z-index:420;border-radius:0;animation:lrAppIn .26s cubic-bezier(.2,.8,.2,1) both}
#mz{--bg:#060a14;--pn:rgba(255,255,255,.045);--pn2:rgba(255,255,255,.07);--ln:rgba(255,255,255,.08);--tx:#eef2f8;--mu:#93a1b8;--ac:#2dd4bf;--ac2:#f5b84b;
 position:relative;display:flex;flex-direction:column;min-height:640px;height:80vh;scroll-padding-bottom:92px;background:radial-gradient(1200px 500px at 85% -10%,rgba(45,212,191,.10),transparent 60%),radial-gradient(900px 500px at -10% 20%,rgba(56,130,246,.10),transparent 60%),var(--bg);color:var(--tx);border-radius:24px;overflow:hidden;font-feature-settings:"ss01";-webkit-font-smoothing:antialiased}
#mz *{box-sizing:border-box}:where(#mz button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#mz :focus-visible{outline:2px solid var(--ac);outline-offset:2px;border-radius:12px}#mz h2[tabindex="-1"]:focus{outline:none}
.mz-top{flex:none;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px}
.mz-top h1{font-size:20px;font-weight:800;letter-spacing:-.02em;margin:0;flex:1;display:flex;align-items:center;gap:8px}
.mz-top h1 i{color:var(--ac);font-size:17px}
.mz-ib{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;background:var(--pn);border:1px solid var(--ln);transition:background-color .15s,transform .15s}
.mz-ib:active{transform:scale(.94)}.mz-ib:hover{background:var(--pn2)}
.mz-main{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:4px 14px calc(92px + env(safe-area-inset-bottom,0px));scrollbar-width:none;-webkit-overflow-scrolling:touch}
.mz-main::-webkit-scrollbar{display:none}
.mz-tabs{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100% - 20px);display:flex;gap:4px;padding:5px;border-radius:22px;background:rgba(12,18,32,.95);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);border:1px solid var(--ln);box-shadow:0 10px 30px rgba(0,0,0,.45);z-index:5}
.mz-tab{min-width:72px;height:50px;border-radius:17px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;font-weight:700;color:var(--mu);transition:background-color .2s,color .2s;position:relative}
.mz-tab i{font-size:16px}.mz-tab.on{background:rgba(45,212,191,.14);color:#e6fffb}.mz-tab.on i{color:var(--ac)}
.mz-tab .mz-dot{position:absolute;top:7px;right:18px;width:8px;height:8px;border-radius:50%;background:#ff4e45;box-shadow:0 0 0 3px rgba(12,18,32,.9)}
/* search */
.mz-sbox{position:relative;display:flex;align-items:center}
.mz-sbox i.fa-magnifying-glass{position:absolute;left:15px;color:var(--mu);font-size:14px;pointer-events:none}
.mz-sbox input{width:100%;height:48px;border-radius:16px;background:var(--pn);border:1px solid var(--ln);color:var(--tx);padding:0 44px 0 42px;font-size:15px;outline:none;transition:border-color .15s,background-color .15s}
.mz-sbox input:focus{border-color:rgba(45,212,191,.55);background:var(--pn2)}.mz-sbox input::placeholder{color:var(--mu)}
.mz-sbox .mz-x{position:absolute;right:6px;width:36px;height:36px;border-radius:12px;color:var(--mu)}
/* home */
.mz-hero{padding:6px 2px 14px}.mz-hero h2{font-size:26px;line-height:1.15;font-weight:850;letter-spacing:-.03em;margin:4px 0 6px;text-wrap:balance}
.mz-hero p{margin:0 0 14px;color:var(--mu);font-size:14px;text-wrap:pretty}
.mz-stats{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.mz-stat{flex:1 1 90px;padding:10px 12px;border-radius:16px;background:var(--pn);border:1px solid var(--ln)}
.mz-stat b{display:block;font-size:19px;font-weight:800;font-variant-numeric:tabular-nums}.mz-stat small{color:var(--mu);font-size:11.5px}
.mz-stat.lv b{color:#ff6b62}
.mz-sec{margin:20px 0 4px}.mz-sh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 2px 10px}
.mz-sh h3{margin:0;font-size:17px;font-weight:800;letter-spacing:-.01em}.mz-sh small{color:var(--mu);font-size:12px}
.mz-more{font-size:12.5px;font-weight:700;color:var(--ac);display:flex;align-items:center;gap:6px;padding:6px 4px;white-space:nowrap}
.mz-rail{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;margin:0 -14px;padding:2px 14px 6px;scrollbar-width:none}
.mz-rail::-webkit-scrollbar{display:none}.mz-rail .mz-card{flex:0 0 150px;scroll-snap-align:start}
.mz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.mz-card{position:relative;border-radius:20px;background:var(--pn);border:1px solid var(--ln);transition:background-color .15s,transform .15s,border-color .15s}
.mz-card:hover{background:var(--pn2);border-color:rgba(255,255,255,.13)}.mz-card:active{transform:scale(.98)}
.mz-cb{width:100%;display:flex;flex-direction:column;align-items:center;text-align:center;padding:16px 10px 12px;gap:3px;min-height:200px}
.mz-cb b{font-size:14px;font-weight:750;line-height:1.25;margin-top:8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
.mz-cb small{font-size:11.5px;color:var(--mu);line-height:1.3;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}
.mz-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:6px;min-height:20px}
.mz-tags span,.mz-chip{font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.06);color:#c9d4e5;white-space:nowrap}
.mz-pls{display:flex;align-items:center;gap:7px;margin-top:auto;padding-top:8px;font-size:13px}.mz-pls em{font-style:normal;font-size:11px;color:var(--mu);font-variant-numeric:tabular-nums}
.mz-fav{position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:rgba(255,255,255,.35);transition:color .15s,transform .15s}
.mz-fav.on{color:#ff5c7a}.mz-fav:active{transform:scale(.85)}
/* avatars: a ring in the platform's colour, pulsing when live */
.mz-av{--s:76px;position:relative;width:var(--s);height:var(--s);flex:none;border-radius:50%;padding:3px;display:block}
.mz-av.r-yt{background:linear-gradient(135deg,#ff4e45,#c4302b)}.mz-av.r-tg{background:linear-gradient(135deg,#5ec6f2,#1d8fd0)}.mz-av.r-ig{background:conic-gradient(from 200deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)}
.mz-av.r-multi{background:conic-gradient(from 0deg,#ff4e45,#e1306c,#2aa7e0,#2dd4bf,#ff4e45)}
.mz-avi{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;border:3px solid var(--bg);background:linear-gradient(135deg,hsl(var(--h),55%,38%),hsl(calc(var(--h) + 40),60%,26%))}
.mz-avi em{font-style:normal;font-weight:800;font-size:calc(var(--s) * .3);color:#fff;letter-spacing:.02em}
.mz-avi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}.mz-avi img.ok{opacity:1}
.mz-av.live{animation:mtPulse 1.8s ease-out infinite}
@keyframes mtPulse{0%{box-shadow:0 0 0 0 rgba(255,78,69,.55)}80%,100%{box-shadow:0 0 0 10px rgba(255,78,69,0)}}
.mz-lvb{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.08em;padding:2px 7px;border-radius:7px;background:#d92d20;color:#fff;border:2px solid var(--bg)}
.mz-pfh .mz-av{margin:0 auto}.mz-av.sm{--s:52px}.mz-av.xl{--s:112px;padding:4px}
/* spotlight */
.mz-spot{position:relative;display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;padding:18px;border-radius:24px;overflow:hidden;background:linear-gradient(135deg,hsla(var(--h),60%,40%,.28),rgba(255,255,255,.03));border:1px solid var(--ln)}
.mz-spot .mz-k{font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ac2)}
.mz-spot h4{margin:4px 0 4px;font-size:19px;font-weight:800;letter-spacing:-.01em}.mz-spot p{margin:0;color:#c3cede;font-size:13.5px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}
.mz-spot .mz-btns{grid-column:1/-1}
.mz-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.mz-btn{height:42px;padding:0 16px;border-radius:14px;display:inline-flex;align-items:center;gap:8px;font-size:13.5px;font-weight:750;background:var(--pn2);border:1px solid var(--ln);text-decoration:none;color:var(--tx);transition:background-color .15s,transform .15s}
.mz-btn:active{transform:scale(.96)}.mz-btn.p{background:var(--ac);color:#04201c;border-color:transparent}.mz-btn.p:hover{background:#5eead4}
.mz-btn.yt{background:#d92d20;color:#fff;border-color:transparent}.mz-btn.tg{background:#2aa7e0;color:#04131c;border-color:transparent}.mz-btn.ig{background:linear-gradient(90deg,#c2410c,#c11f6b,#8134af);color:#fff;border-color:transparent}
/* match banner, topics */
.mz-match{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:16px;border-radius:22px;background:linear-gradient(120deg,rgba(245,184,75,.16),rgba(45,212,191,.12));border:1px solid rgba(245,184,75,.25);transition:transform .15s}
.mz-match:active{transform:scale(.98)}.mz-match .mz-mi{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;background:rgba(245,184,75,.2);color:var(--ac2);font-size:20px;flex:none}
.mz-match b{display:block;font-size:15.5px;font-weight:800}.mz-match small{color:#c3cede;font-size:12.5px}.mz-match>i{margin-left:auto;color:var(--ac2)}
.mz-topics{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.mz-topic{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:13px;border-radius:18px;background:var(--pn);border:1px solid var(--ln);text-align:left;transition:background-color .15s,transform .15s}
.mz-topic:active{transform:scale(.97)}.mz-topic:hover{background:var(--pn2)}.mz-topic i{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c);font-size:15px}
.mz-topic b{font-size:13px;font-weight:750}.mz-topic small{font-size:11px;color:var(--mu);margin-top:-8px;font-variant-numeric:tabular-nums}
/* explore */
.mz-xhead{position:sticky;top:-4px;z-index:3;margin:0 -14px;padding:4px 14px 10px;isolation:isolate}/* its backdrop is the app's own background, full width and in the same place, so the bar shows no edges of its own */.mz-xhead::before{content:'';position:absolute;z-index:-1;top:-40px;bottom:0;left:50%;width:100vw;margin-left:-50vw;pointer-events:none;background:radial-gradient(1200px 500px at 85% -10%,rgba(45,212,191,.10),transparent 60%),radial-gradient(900px 500px at -10% 20%,rgba(56,130,246,.10),transparent 60%),var(--bg);background-size:100vw var(--mz-h,100dvh);background-position:0 calc(-1 * var(--mz-hd,38px));background-repeat:no-repeat;-webkit-mask-image:linear-gradient(#000 calc(100% - 10px),transparent);mask-image:linear-gradient(#000 calc(100% - 10px),transparent)}
.mz-seg{display:flex;gap:4px;padding:4px;border-radius:15px;background:var(--pn);border:1px solid var(--ln);margin-top:10px}
.mz-seg button{flex:1;height:36px;border-radius:11px;font-size:12.5px;font-weight:750;color:var(--mu);display:flex;align-items:center;justify-content:center;gap:6px;transition:background-color .15s,color .15s}
.mz-seg button.on{background:var(--pn2);color:var(--tx);box-shadow:0 1px 0 rgba(255,255,255,.06) inset}
.mz-chips{display:flex;gap:6px;overflow-x:auto;margin:10px -14px 0;padding:0 14px;scrollbar-width:none}.mz-chips::-webkit-scrollbar{display:none}
.mz-chips button{flex:none;height:34px;padding:0 13px;border-radius:999px;font-size:12.5px;font-weight:700;background:var(--pn);border:1px solid var(--ln);color:#c9d4e5;transition:background-color .15s,border-color .15s,color .15s}
.mz-chips button:focus-visible{outline-offset:-3px}.mz-chips button.on{background:rgba(45,212,191,.16);border-color:rgba(45,212,191,.5);color:#e6fffb}
.mz-xbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 2px 10px;color:var(--mu);font-size:12.5px;font-variant-numeric:tabular-nums}
.mz-xbar select{height:34px;border-radius:11px;background:var(--pn);border:1px solid var(--ln);color:var(--tx);padding:0 10px;font:inherit;font-size:12.5px}
.mz-xbar select option{background:#0d1424}
.mz-sent{height:1px}
/* empty / states */
.mz-empty{text-align:center;padding:40px 20px;color:var(--mu)}.mz-empty i{font-size:34px;color:rgba(255,255,255,.18);display:block;margin-bottom:12px}
.mz-empty b{display:block;color:var(--tx);font-size:16px;margin-bottom:4px}.mz-empty p{margin:0 auto 14px;max-width:34ch;font-size:13.5px;text-wrap:pretty}
.mz-sk{border-radius:20px;background:linear-gradient(90deg,var(--pn) 0%,var(--pn2) 50%,var(--pn) 100%);background-size:200% 100%;animation:mtSk 1.3s linear infinite;min-height:120px}
@keyframes mtSk{to{background-position:-200% 0}}
/* live */
.mz-lrow{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:10px;border-radius:18px;background:var(--pn);border:1px solid var(--ln);margin-bottom:8px;text-decoration:none;color:var(--tx);transition:background-color .15s}
.mz-lrow:hover{background:var(--pn2)}.mz-thumb{position:relative;flex:none;width:128px;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#111a2c}
.mz-thumb img{width:100%;height:100%;object-fit:cover;display:block;outline:1px solid rgba(255,255,255,.08);outline-offset:-1px}
.mz-thumb i{position:absolute;left:6px;top:6px;font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.06em;padding:2px 6px;border-radius:6px;background:#d92d20;color:#fff}.mz-thumb i.nw{background:rgba(0,0,0,.65)}
.mz-lt{min-width:0;flex:1}.mz-lt b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;line-height:1.3;font-weight:700}
.mz-lt small{display:block;color:var(--mu);font-size:12px;margin-top:4px}
.mz-bell{display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:13px;background:var(--pn);border:1px solid var(--ln);font-size:12.5px;font-weight:750}
.mz-bell.on{background:rgba(45,212,191,.14);border-color:rgba(45,212,191,.4);color:#e6fffb}
/* overlay pages: teacher page, find my mentor */
.mz-pg,.mz-pgx{position:absolute;inset:0;z-index:8;background:var(--bg);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.mz-pg.in{transform:none}.mz-pg .mz-main{padding-bottom:calc(30px + env(safe-area-inset-bottom,0px))}
.mz-pfh{position:relative;margin:-4px -14px 0;padding:22px 18px 18px;text-align:center;background:radial-gradient(420px 220px at 50% 0%,hsla(var(--h),70%,45%,.35),transparent 70%)}
.mz-pfh h2{margin:12px 0 2px;font-size:24px;font-weight:850;letter-spacing:-.02em;text-wrap:balance}.mz-pfh .mz-chn{color:var(--mu);font-size:13.5px}
.mz-nums{display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}
.mz-num{min-width:96px;padding:9px 12px;border-radius:15px;background:var(--pn);border:1px solid var(--ln)}.mz-num b{display:block;font-size:16px;font-variant-numeric:tabular-nums}.mz-num small{font-size:11px;color:var(--mu);display:flex;align-items:center;gap:5px;justify-content:center}
.mz-pfh .mz-btns{justify-content:center}
.mz-blk{margin-top:12px;padding:16px;border-radius:20px;background:var(--pn);border:1px solid var(--ln)}
.mz-blk h4{margin:0 0 10px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--mu)}
.mz-blk p{margin:0;font-size:14.5px;line-height:1.6;color:#d8e0ec;text-wrap:pretty}.mz-blk p+p{margin-top:8px}
.mz-facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.mz-fact{padding:11px 12px;border-radius:14px;background:rgba(255,255,255,.035)}.mz-fact small{display:block;font-size:11px;color:var(--mu);margin-bottom:3px}.mz-fact b{font-size:13.5px}
.mz-tagw{display:flex;flex-wrap:wrap;gap:6px}.mz-tagw button{font-size:12.5px;font-weight:700;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.06);color:#d8e0ec;border:1px solid var(--ln)}
.mz-note{width:100%;min-height:84px;resize:vertical;border-radius:14px;background:rgba(0,0,0,.25);border:1px solid var(--ln);color:var(--tx);padding:11px 12px;font:inherit;font-size:14px;line-height:1.5;outline:none}
.mz-note:focus{border-color:rgba(45,212,191,.5)}
.mz-q h2{font-size:22px;font-weight:850;letter-spacing:-.02em;margin:6px 0 4px;text-wrap:balance}.mz-q p{color:var(--mu);margin:0 0 16px;font-size:13.5px}
.mz-prog{display:flex;gap:5px;margin:4px 0 16px}.mz-prog i{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.1)}.mz-prog i.on{background:var(--ac)}
.mz-opts{display:grid;gap:8px}.mz-opt{display:flex;align-items:center;gap:12px;text-align:left;padding:14px;border-radius:17px;background:var(--pn);border:1px solid var(--ln);font-size:14.5px;font-weight:700;transition:background-color .15s,border-color .15s,transform .15s}
.mz-opt:active{transform:scale(.98)}.mz-opt i{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(45,212,191,.12);color:var(--ac);flex:none}
.mz-opt small{display:block;font-weight:500;font-size:12px;color:var(--mu);margin-top:2px}
.mz-why{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.mz-why span{font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(245,184,75,.14);color:#fcd9a0}
.mz-res{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;border-radius:18px;background:var(--pn);border:1px solid var(--ln);margin-bottom:8px}
.mz-res .mz-rk{font-size:13px;font-weight:900;color:var(--ac2);width:18px;text-align:center;flex:none}
.mz-res b{display:block;font-size:14.5px}.mz-res small{color:var(--mu);font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media (min-width:900px){
 .mz-main{padding-left:28px;padding-right:28px}.mz-top{padding-left:24px;padding-right:24px}
 .mz-inner{max-width:1100px;margin:0 auto}.mz-hero h2{font-size:32px}
 .mz-rail{margin:0 -28px;padding:2px 28px 6px}.mz-rail .mz-card{flex-basis:170px}
 .mz-grid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
 .mz-xhead{margin:0 -28px;padding:4px 28px 10px}.mz-chips{margin:10px -28px 0;padding:0 28px}
 .mz-pf2{display:grid;grid-template-columns:1.2fr 1fr;gap:12px;align-items:start}.mz-pf2 .mz-blk{margin-top:12px}
 .mz-pg .mz-main{max-width:none}.mz-pg .mz-inner{max-width:960px}
 .mz-spot{grid-template-columns:auto 1fr auto}.mz-spot .mz-btns{grid-column:auto;margin-top:0;flex-direction:column}
}
@media (prefers-reduced-motion:reduce){html.mz-full #mz,#mz *{animation:none!important;transition:none!important}}
`;

/* ---------- shell ---------- */
let root = null, main = null;
const S = { tab: (() => { try { return sessionStorage.getItem('lr_mt_tab') || 'home'; } catch (e) { return 'home'; } })(), q: '', pl: 'all', topic: '', sort: 'rec', shown: 0, list: [] };
function shell() {
    if (!D.getElementById('mz-css')) { const st = D.createElement('style'); st.id = 'mz-css'; st.textContent = CSS; D.head.appendChild(st); }
    root = D.createElement('div'); root.id = 'mz'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Mentors');
    root.innerHTML = `<header class="mz-top"><button type="button" class="mz-ib" data-a="leave" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><h1><i class="fa-solid fa-user-graduate"></i><span id="mz-title">Mentors</span></h1><button type="button" class="mz-ib" data-a="match" aria-label="Find my mentor"><i class="fa-solid fa-wand-magic-sparkles"></i></button></header>
        <main class="mz-main" id="mz-main"></main>
        <nav class="mz-tabs" aria-label="Mentors sections">${[['home', 'fa-solid fa-house', 'Home'], ['explore', 'fa-solid fa-compass', 'Explore'], ['live', 'fa-solid fa-tower-broadcast', 'Live'], ['saved', 'fa-solid fa-heart', 'Saved']].map(([t, i, n]) => `<button type="button" class="mz-tab" data-a="tab" data-t="${t}"><i class="${i}"></i>${n}${t === 'live' ? '<span class="mz-dot" id="mz-ldot" role="img" aria-label="live now" hidden></span>' : ''}</button>`).join('')}</nav>`;
    main = $('#mz-main', root);
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    return root;
}
function setTab(t) {
    if (!['home', 'explore', 'live', 'saved'].includes(t)) t = 'home';
    S.tab = t; try { sessionStorage.setItem('lr_mt_tab', t); } catch (e) { }
    $$('.mz-tab', root).forEach((b) => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    $('#mz-title', root).textContent = { home: 'Mentors', explore: 'Explore', live: 'Live & new', saved: 'My mentors' }[t];
    paint(); main.scrollTop = 0;
    if (t === 'live') { try { Promise.resolve(window.LRLIVE && LRLIVE.load()).then(() => { if (S.tab === 'live' && !$('.mz-pg', root)) paintLive(); }, () => { }); } catch (e) { } setTimeout(() => { if (S.tab === 'live') paintLive(); }, 2500); }
}
function paint() {
    if (!root) return;
    if (S.tab === 'home') paintHome(); else if (S.tab === 'explore') paintExplore(); else if (S.tab === 'live') paintLive(); else paintSaved();
    dot();
}
function dot() { const L = live(), n = ALL.filter((m) => liveOf(m, L).on).length, d = $('#mz-ldot', root); if (d) d.hidden = !n; return n; }
const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);

/* ---------- Home ---------- */
function paintHome() {
    const L = live(), nLive = ALL.filter((m) => liveOf(m, L).on).length;
    const withPic = ALL.filter((m) => m.yt && m.b.length > 60);
    const spot = withPic[day() % withPic.length];
    const lv = ALL.filter((m) => liveOf(m, L).on).concat(ALL.filter((m) => { const x = liveOf(m, L); return !x.on && x.y && x.y.nv && Date.now() - x.y.nv.t < 3 * 864e5; }).sort((a, b) => liveOf(b, L).y.nv.t - liveOf(a, L).y.nv.t)).slice(0, 14);
    const tc = (t) => ALL.filter((m) => m.t.includes(t)).length;
    const rec = recent().map((id) => BY[id]);
    const pick = (f, n, seed) => { const l = ALL.filter(f); const s = (day() * 7 + (seed || 0)) % Math.max(1, l.length); return l.slice(s).concat(l.slice(0, s)).slice(0, n || 12); };
    main.innerHTML = `<div class="mz-inner">
        <div class="mz-hero"><h2>Learn from the best English teachers</h2><p>${ALL.length} teachers on YouTube, Telegram and Instagram, all in one place.</p>
            <label class="mz-sbox"><i class="fa-solid fa-magnifying-glass"></i><input type="search" id="mz-hq" placeholder="Search teachers, channels or topics" autocomplete="off" aria-label="Search teachers"></label>
            <div class="mz-stats"><div class="mz-stat"><b>${ALL.length}</b><small>teachers</small></div><div class="mz-stat"><b>${favs().length}</b><small>saved by you</small></div><div class="mz-stat${nLive ? ' lv' : ''}"><b>${L.ok ? nLive : '–'}</b><small>live now</small></div></div></div>
        ${lv.length ? `<section class="mz-sec"><div class="mz-sh"><h3>${nLive ? '<span style="color:#ff6b62">●</span> Live now & new' : 'New videos'}</h3><button type="button" class="mz-more" data-a="tab" data-t="live">See all <i class="fa-solid fa-chevron-right"></i></button></div><div class="mz-rail" role="list">${lv.map((m) => card(m, L)).join('')}</div></section>` : ''}
        ${spot ? `<section class="mz-sec"><div class="mz-spot" style="--h:${hue(spot.id)}">${ava(spot, 'xl', L)}<div><span class="mz-k">Teacher of the day</span><h4>${esc(spot.n)}</h4><p>${esc(spot.b)}</p></div><div class="mz-btns"><button type="button" class="mz-btn p" data-a="open" data-id="${spot.id}"><i class="fa-solid fa-user"></i> View profile</button><a class="mz-btn ${spot.pl[0]}" href="${esc(url(spot, spot.pl[0]))}" target="_blank" rel="noopener"><i class="${PL[spot.pl[0]].i}"></i> Open ${PL[spot.pl[0]].n}</a></div></div></section>` : ''}
        <section class="mz-sec"><button type="button" class="mz-match" data-a="match"><span class="mz-mi"><i class="fa-solid fa-wand-magic-sparkles"></i></span><span><b>Find my mentor</b><small>Answer 4 quick questions and get teachers that fit your goal.</small></span><i class="fa-solid fa-chevron-right"></i></button></section>
        ${rec.length ? rail('Recently viewed', rec, '', L) : ''}
        <section class="mz-sec"><div class="mz-sh"><h3>Browse by topic</h3></div><div class="mz-topics">${TOPICS.map(([t, i, c]) => `<button type="button" class="mz-topic" data-a="topic" data-t="${t}" style="--c:${c}"><i class="${i}"></i><b>${t === 'Uzbek' ? 'In Uzbek' : t === 'British' ? 'British English' : t === 'American' ? 'American English' : t}</b><small>${tc(t)} teachers</small></button>`).join('')}</div></section>
        ${rail('<i class="fa-brands fa-youtube" style="color:#ff4e45"></i> Top on YouTube', pick((m) => !!m.yt, 12, 1), 'data-a="seeall" data-pl="yt"', L)}
        ${rail('<i class="fa-solid fa-award" style="color:#f59e0b"></i> IELTS coaches', pick((m) => m.t.includes('IELTS'), 12, 2), 'data-a="topic" data-t="IELTS"', L)}
        ${rail('<i class="fa-brands fa-telegram" style="color:#2aa7e0"></i> Telegram channels', ALL.filter((m) => m.tg).sort((a, b) => b.pop - a.pop).slice(0, 12), 'data-a="seeall" data-pl="tg"', L)}
        ${rail('<i class="fa-brands fa-instagram" style="color:#e1306c"></i> Daily lessons on Instagram', ALL.filter((m) => m.ig).sort((a, b) => b.pop - a.pop).slice(0, 12), 'data-a="seeall" data-pl="ig"', L)}
        ${rail('<i class="fa-solid fa-microphone-lines" style="color:#38bdf8"></i> Speak clearly', pick((m) => m.t.includes('Pronunciation'), 12, 3), 'data-a="topic" data-t="Pronunciation"', L)}
        ${rail('On more than one platform', ALL.filter((m) => m.pl.length > 1), '', L)}
    </div>`;
}

/* ---------- Explore ---------- */
function filtered() {
    const q = S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let l = ALL.filter((m) => (S.pl === 'all' || m[S.pl]) && (!S.topic || m.t.includes(S.topic)) && q.every((w) => m.key.includes(w)));
    if (S.sort === 'az') l = l.slice().sort((a, b) => a.n.localeCompare(b.n));
    else if (S.sort === 'pop') l = l.slice().sort((a, b) => b.pop - a.pop);
    else if (q.length) l = l.slice().sort((a, b) => (b.n.toLowerCase().includes(q[0]) ? 1 : 0) - (a.n.toLowerCase().includes(q[0]) ? 1 : 0));
    return l;
}
function paintExplore() {
    main.innerHTML = `<div class="mz-inner"><div class="mz-xhead">
        <label class="mz-sbox"><i class="fa-solid fa-magnifying-glass"></i><input type="search" id="mz-q" value="${esc(S.q)}" placeholder="Search ${ALL.length} teachers" autocomplete="off" aria-label="Search teachers">${S.q ? '<button type="button" class="mz-x" data-a="clearq" aria-label="Clear search"><i class="fa-solid fa-xmark"></i></button>' : ''}</label>
        <div class="mz-seg" role="group" aria-label="Platform">${[['all', 'All', ''], ['yt', 'YouTube', PL.yt.i], ['tg', 'Telegram', PL.tg.i], ['ig', 'Instagram', PL.ig.i]].map(([k, n, i]) => `<button type="button" class="${S.pl === k ? 'on' : ''}" aria-pressed="${S.pl === k}" data-a="pl" data-p="${k}">${i ? `<i class="${i}" style="color:${PL[k].c}"></i>` : ''}<span>${n}</span></button>`).join('')}</div>
        <div class="mz-chips">${[['', 'All topics']].concat(TOPICS.map((t) => [t[0], t[0] === 'Uzbek' ? 'In Uzbek' : t[0]])).map(([k, n]) => `<button type="button" class="${S.topic === k ? 'on' : ''}" aria-pressed="${S.topic === k}" data-a="chip" data-t="${k}">${esc(n)}</button>`).join('')}</div>
        </div><div class="mz-xbar"><span id="mz-count" role="status"></span><select id="mz-sort" aria-label="Sort"><option value="rec">Recommended</option><option value="pop">Most followers</option><option value="az">A to Z</option></select></div>
        <div class="mz-grid" id="mz-grid" role="list"></div><div class="mz-sent" id="mz-sent"></div></div>`;
    $('#mz-sort', root).value = S.sort;
    grid();
}
let io = null;
function grid() {
    S.list = filtered(); S.shown = 0;
    const g = $('#mz-grid', root), c = $('#mz-count', root); if (!g) return;
    c.textContent = S.list.length + (S.list.length === 1 ? ' teacher' : ' teachers');
    g.innerHTML = ''; g.className = 'mz-grid'; g.setAttribute('role', 'list');
    if (!S.list.length) { g.className = 'mz-empty'; g.removeAttribute('role'); g.innerHTML = `<i class="fa-solid fa-user-slash"></i><b>No teachers found</b><p>Try another word, or clear the topic and platform filters.</p><button type="button" class="mz-btn" data-a="reset"><i class="fa-solid fa-rotate-left"></i> Clear filters</button>`; return; }
    more();
    if (io) io.disconnect();
    io = new IntersectionObserver((e) => { if (e[0].isIntersecting) more(); }, { root: main, rootMargin: '600px' });
    const s = $('#mz-sent', root); if (s) io.observe(s);
}
function more() { const g = $('#mz-grid', root); if (!g || S.shown >= S.list.length) return; const L = live(); g.insertAdjacentHTML('beforeend', S.list.slice(S.shown, S.shown + 36).map((m) => card(m, L)).join('')); S.shown += 36; }

/* ---------- Live ---------- */
function paintLive() {
    const L = live(), on = (() => { try { return JSON.parse(localStorage.getItem('lr_ta')) !== 0; } catch (e) { return true; } })();
    const bell = `<button type="button" class="mz-bell${on ? ' on' : ''}" data-lvbell data-a="bell"><i class="fa-solid ${on ? 'fa-bell' : 'fa-bell-slash'}"></i>${on ? 'Alerts on' : 'Alerts off'}</button>`;
    let body;
    if (!L.ok) body = `<div class="mz-sk" style="min-height:84px;margin-bottom:8px"></div>`.repeat(4);
    else {
        const ls = [], nv = [];
        ALL.forEach((m) => { const x = liveOf(m, L); if (x.y && x.y.live) ls.push({ m, v: x.y.live, k: 'yt' }); if (x.t && x.t.live) ls.push({ m, v: x.t.live, k: 'tg' }); if (x.y && x.y.nv && !x.y.live) nv.push({ m, v: x.y.nv }); });
        nv.sort((a, b) => b.v.t - a.v.t);
        const row = (it, isLive) => { const u = it.k === 'tg' ? 'https://t.me/' + encodeURIComponent(it.m.tg) + '?livestream' : 'https://www.youtube.com/watch?v=' + encodeURIComponent(it.v.v);
            const th = it.k === 'tg' ? `<span class="mz-thumb" style="display:grid;place-items:center;background:linear-gradient(135deg,#1d8fd0,#0b3b5c)"><i>LIVE</i><span style="font-size:28px;color:#fff"><span class="${PL.tg.i}"></span></span></span>` : `<span class="mz-thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(it.v.v)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><i class="${isLive ? '' : 'nw'}">${isLive ? 'LIVE' : 'NEW'}</i></span>`;
            return `<a class="mz-lrow" href="${esc(u)}" target="_blank" rel="noopener">${th}<span class="mz-lt"><b>${esc(it.v.s || (isLive ? 'Live stream' : 'New video'))}</b><small>${esc(it.m.n)} · ${isLive ? (it.v.w ? Number(it.v.w).toLocaleString() + ' watching' : 'live ' + ago(it.v.t)) : ago(it.v.t)}</small></span></a>`; };
        body = (ls.length ? `<div class="mz-sh" style="margin-top:6px"><h3><span style="color:#ff6b62">●</span> Live now · ${ls.length}</h3></div>${ls.map((x) => row(x, 1)).join('')}` : `<div class="mz-empty" style="padding:26px 16px"><i class="fa-regular fa-moon"></i><b>No one is live right now</b><p>${on ? 'We will send you an alert when a teacher starts a stream or posts a new video.' : 'Turn on alerts to hear when a teacher goes live.'}</p></div>`)
            + (nv.length ? `<div class="mz-sh" style="margin-top:18px"><h3>New videos</h3><small>${nv.length}</small></div>${nv.slice(0, 40).map((x) => row(x, 0)).join('')}` : '');
    }
    main.innerHTML = `<div class="mz-inner"><div class="mz-sh" style="margin-top:6px"><small>${L.ok && L.at ? 'Updated ' + ago(L.at) : navigator.onLine === false ? 'You are offline' : 'Loading…'}</small><span style="display:flex;gap:8px">${bell}<button type="button" class="mz-ib" data-a="reload" aria-label="Refresh"><i class="fa-solid fa-rotate"></i></button></span></div>${body}
        ${L.ok || navigator.onLine !== false ? '' : '<div class="mz-empty"><i class="fa-solid fa-wifi"></i><b>No internet</b><p>Live streams and new videos show when you are back online.</p></div>'}</div>`;
}

/* ---------- Saved ---------- */
function paintSaved() {
    const f = favs().map((id) => BY[id]), n = notes(), L = live();
    if (!f.length) { main.innerHTML = `<div class="mz-inner"><div class="mz-empty" style="padding-top:60px"><i class="fa-regular fa-heart"></i><b>No saved teachers yet</b><p>Tap the heart on any teacher to keep them here, with your own notes.</p><button type="button" class="mz-btn p" data-a="tab" data-t="explore"><i class="fa-solid fa-compass"></i> Explore teachers</button></div></div>`; return; }
    main.innerHTML = `<div class="mz-inner"><div class="mz-sh" style="margin-top:6px"><h3>${f.length} saved</h3><small>Your notes stay on this device</small></div>
        ${f.map((m) => `<div class="mz-res" style="position:relative"><button type="button" data-a="open" data-id="${m.id}" style="display:flex;gap:12px;align-items:center;flex:1;min-width:0;text-align:left">${ava(m, 'sm', L)}<span style="min-width:0"><b>${esc(m.n)}</b><small>${esc(n[m.id] ? '📝 ' + n[m.id] : m.f)}</small><span class="mz-pls" style="padding-top:4px">${plIcons(m)}</span></span></button>${favBtn(m).replace('class="mz-fav', 'style="position:static" class="mz-fav')}</div>`).join('')}</div>`;
}

/* ---------- a teacher's page ---------- */
let pgDone = null;
function levels(m) { const t = m.t; if (t.includes('Beginners')) return 'Beginner to intermediate (A1–B1)'; if (t.includes('Advanced')) return 'Upper-intermediate to advanced (B2–C2)'; if (t.some((x) => ['IELTS', 'TOEFL', 'SAT', 'CEFR'].includes(x))) return 'Intermediate and up (B1–C1)'; return 'Most levels (A2–C1)'; }
function goodFor(m) { const t = m.t, g = []; if (t.includes('IELTS')) g.push('IELTS preparation'); if (t.includes('CEFR')) g.push('CEFR / Multilevel exam'); if (t.includes('TOEFL')) g.push('TOEFL'); if (t.includes('Speaking')) g.push('Speaking with confidence'); if (t.includes('Pronunciation')) g.push('Clear pronunciation'); if (t.includes('Grammar')) g.push('Grammar'); if (t.includes('Vocabulary')) g.push('New words and phrases'); if (t.includes('Listening')) g.push('Listening practice'); if (t.includes('Writing')) g.push('Writing'); if (t.includes('Business')) g.push('English for work'); return g.length ? g : ['General English']; }
function similar(m) { return ALL.filter((x) => x.id !== m.id).map((x) => ({ x, s: x.t.filter((t) => m.t.includes(t)).length * 2 + (x.pl.some((p) => m.pl.includes(p)) ? 1 : 0) + (x.lang === m.lang ? 1 : 0) })).filter((o) => o.s > 2).sort((a, b) => b.s - a.s || (hue(a.x.id + m.id) - hue(b.x.id + m.id))).slice(0, 12).map((o) => o.x); }
function openPg(html, cls) {
    const old = $('.mz-pg', root); if (old) old.remove();
    const pg = D.createElement('section'); pg.className = 'mz-pg ' + (cls || ''); pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true');
    pg.innerHTML = html; root.appendChild(pg); requestAnimationFrame(() => pg.classList.add('in'));
    if (!pgDone && window.lrSheetBack) pgDone = window.lrSheetBack(() => !!$('.mz-pg', root), () => { pgDone = null; shutPg(); });
    bg(true); focusPg(pg);
    return pg;
}
let opener = null;
function bg(off) { Array.from(root.children).forEach((c) => { if (!c.classList.contains('mz-pg')) c.inert = off; }); }
function focusPg(pg) { const h = $('.mz-q h2, .mz-pfh h2', pg); pg.setAttribute('aria-label', h ? h.textContent : 'Mentors'); if (h) h.tabIndex = -1; const t = h || $('.mz-ib', pg); if (t) try { t.focus({ preventScroll: true }); } catch (e) { } }
function shutPg() { const pg = $('.mz-pg', root); if (!pg) return; bg(false); pg.inert = true; pg.classList.remove('mz-pg'); pg.classList.add('mz-pgx'); pg.style.transform = 'translateX(100%)'; setTimeout(() => pg.remove(), 320); if (S.tab === 'saved' || S.tab === 'home') paint();
    const o = opener; opener = null; if (o) { const t = o.isConnected ? o : $('[data-a="' + o.dataset.a + '"]' + (o.dataset.id ? '[data-id="' + o.dataset.id + '"]' : ''), root); if (t) try { t.focus({ preventScroll: true }); } catch (e) { } } }
function closePg() { shutPg(); const d = pgDone; pgDone = null; try { d && d(); } catch (e) { } }
function profile(id) {
    const m = BY[id]; if (!m) return; addRecent(id);
    const L = live(), lv = liveOf(m, L), note = notes()[id] || '';
    const counts = m.pl.map((p) => `<span class="mz-num"><b>${p === 'tg' ? esc(m.tgs || '—') : p === 'ig' ? esc(m.igf || '—') : '@' + esc(m.yt)}</b><small><i class="${PL[p].i}" style="color:${PL[p].c}"></i>${p === 'yt' ? 'YouTube' : p === 'tg' ? 'subscribers' : 'followers'}</small></span>`).join('');
    const latest = lv.y && lv.y.live ? { v: lv.y.live, k: 'live' } : lv.y && lv.y.nv ? { v: lv.y.nv, k: 'new' } : null;
    const sim = similar(m);
    openPg(`<header class="mz-top"><button type="button" class="mz-ib" data-a="pgback" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><span style="flex:1"></span><button type="button" class="mz-ib" data-a="share" data-id="${m.id}" aria-label="Share"><i class="fa-solid fa-arrow-up-from-bracket"></i></button>${favBtn(m).replace('class="mz-fav', 'style="position:static" class="mz-ib mz-fav')}</header>
        <div class="mz-main"><div class="mz-inner"><div class="mz-pfh" style="--h:${hue(m.id)}">${ava(m, 'xl', L)}<h2>${esc(m.n)}</h2><div class="mz-chn">${esc(m.ch)}</div>
            <div class="mz-nums">${counts}</div>
            <div class="mz-btns">${m.pl.map((p) => `<a class="mz-btn ${p}" href="${esc(url(m, p))}" target="_blank" rel="noopener"><i class="${PL[p].i}"></i> ${lv.on && ((p === 'yt' && lv.y && lv.y.live) || (p === 'tg' && lv.t && lv.t.live)) ? 'Watch live' : 'Open ' + PL[p].n}</a>`).join('')}</div></div>
        <div class="mz-pf2"><div>
            <div class="mz-blk"><h4>About</h4><p>${esc(m.b)}</p>${m.b2 && m.b2 !== m.b ? `<p>${esc(m.b2)}</p>` : ''}</div>
            ${latest ? `<div class="mz-blk"><h4>${latest.k === 'live' ? '<span style="color:#ff6b62">●</span> Live now' : 'Latest video'}</h4><a class="mz-lrow" style="margin:0" href="https://www.youtube.com/watch?v=${encodeURIComponent(latest.v.v)}" target="_blank" rel="noopener"><span class="mz-thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(latest.v.v)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><i class="${latest.k === 'live' ? '' : 'nw'}">${latest.k === 'live' ? 'LIVE' : 'NEW'}</i></span><span class="mz-lt"><b>${esc(latest.v.s || 'Watch on YouTube')}</b><small>${esc(ago(latest.v.t))}</small></span></a></div>` : ''}
            <div class="mz-blk"><h4>What they teach</h4><div class="mz-tagw">${m.t.filter((t) => t !== 'Exams').map((t) => `<button type="button" data-a="topic" data-t="${esc(t)}">${esc(t === 'Uzbek' ? 'In Uzbek' : t)}</button>`).join('') || `<span class="mz-chip">${esc(m.f)}</span>`}</div><p style="margin-top:10px;font-size:13px;color:var(--mu)">${esc(m.f)}</p></div>
        </div><div>
            <div class="mz-blk"><h4>At a glance</h4><div class="mz-facts">
                <div class="mz-fact"><small>Good for</small><b>${esc(goodFor(m).slice(0, 3).join(', '))}</b></div>
                <div class="mz-fact"><small>Suggested level</small><b>${esc(levels(m))}</b></div>
                <div class="mz-fact"><small>Teaches in</small><b>${m.t.includes('Uzbek') ? 'Uzbek and English' : m.t.includes('Russian') ? 'Russian and English' : 'English'}</b></div>
                <div class="mz-fact"><small>Accent</small><b>${m.t.includes('British') ? 'British' : m.t.includes('American') ? 'American' : m.t.includes('Australian') ? 'Australian' : 'Not stated'}</b></div>
                <div class="mz-fact"><small>Platforms</small><b>${m.pl.map((p) => PL[p].n).join(', ')}</b></div>
                <div class="mz-fact"><small>Format</small><b>${m.pl.includes('yt') ? 'Video lessons' : m.pl.includes('ig') ? 'Short daily lessons' : 'Posts, voice notes, tests'}</b></div>
            </div><p style="margin-top:10px;font-size:11.5px;color:var(--mu)">Level and accent are read from the teacher's own description.</p></div>
            <div class="mz-blk"><h4>My note</h4><textarea class="mz-note" id="mz-note" data-id="${m.id}" placeholder="What did you learn? Which video to watch next?" aria-label="My note about ${esc(m.n)}">${esc(note)}</textarea></div>
        </div></div>
        ${sim.length ? rail('Similar teachers', sim, '', L) : ''}
        </div></div>`, 'mz-pfp');
}

/* ---------- Find my mentor ---------- */
const QS = [
    { k: 'goal', q: 'What do you want most?', o: [['IELTS', 'fa-solid fa-award', 'A higher IELTS band'], ['CEFR', 'fa-solid fa-layer-group', 'CEFR / Multilevel exam'], ['Speaking', 'fa-solid fa-comments', 'Speak fluently'], ['Pronunciation', 'fa-solid fa-microphone-lines', 'Clear pronunciation'], ['Grammar', 'fa-solid fa-spell-check', 'Grammar that sticks'], ['Vocabulary', 'fa-solid fa-book-open', 'More words and phrases'], ['Business', 'fa-solid fa-briefcase', 'English for work']] },
    { k: 'lvl', q: 'What is your level?', o: [['Beginners', 'fa-solid fa-seedling', 'Beginner (A1–A2)'], ['mid', 'fa-solid fa-signal', 'Intermediate (B1–B2)'], ['Advanced', 'fa-solid fa-mountain', 'Advanced (C1–C2)']] },
    { k: 'lang', q: 'Explanations in Uzbek are…', o: [['uz', 'fa-solid fa-language', 'Helpful for me'], ['en', 'fa-solid fa-globe', 'Not needed: English only'], ['any', 'fa-solid fa-shuffle', 'Either is fine']] },
    { k: 'pl', q: 'Where do you like to learn?', o: [['yt', PL.yt.i, 'YouTube videos'], ['tg', PL.tg.i, 'Telegram channels'], ['ig', PL.ig.i, 'Short Instagram lessons'], ['all', 'fa-solid fa-border-all', 'Anywhere']] }];
let QA = {};
function match(step) {
    step = step || 0; if (step === 0) QA = {};
    if (step >= QS.length) return results();
    const s = QS[step];
    const html = `<header class="mz-top"><button type="button" class="mz-ib" data-a="${step ? 'qprev' : 'pgback'}" data-s="${step}" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><h1 style="font-size:16px"><i class="fa-solid fa-wand-magic-sparkles"></i>Find my mentor</h1></header>
        <div class="mz-main"><div class="mz-inner mz-q" style="max-width:620px"><div class="mz-prog">${QS.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><p style="margin:0">Question ${step + 1} of ${QS.length}</p><h2>${s.q}</h2><div class="mz-opts" style="margin-top:14px">${s.o.map(([v, i, n]) => `<button type="button" class="mz-opt" data-a="qans" data-s="${step}" data-v="${v}"><i class="${i}"></i><span>${n}</span></button>`).join('')}</div></div></div>`;
    const pg = $('.mz-pg.mz-mq', root);
    if (pg) { pg.innerHTML = html; focusPg(pg); } else openPg(html, 'mz-mq');
}
function results() {
    const L = live();
    const sc = ALL.filter((m) => QA.pl === 'all' || m[QA.pl]).map((m) => {
        let s = 0; const why = [];
        if (m.t.includes(QA.goal)) { s += 6; why.push(QA.goal); } else if (QA.goal === 'Speaking' && m.t.includes('Pronunciation')) s += 2; else if (QA.goal === 'CEFR' && m.t.includes('IELTS')) s += 2;
        if (QA.lvl === 'Beginners' && m.t.includes('Beginners')) { s += 3; why.push('Beginners'); } if (QA.lvl === 'Advanced' && m.t.includes('Advanced')) { s += 3; why.push('Advanced'); } if (QA.lvl === 'Beginners' && m.t.includes('Advanced')) s -= 3;
        if (QA.lang === 'uz' && m.t.includes('Uzbek')) { s += 3; why.push('Explains in Uzbek'); } if (QA.lang === 'en' && m.t.includes('Uzbek')) s -= 4;
        if (m.t.includes('Speaking') && QA.goal !== 'Speaking') s += 0.5;
        if (liveOf(m, L).on) { s += 1; why.push('Live now'); }
        s += Math.min(1.5, m.pop / 1e6) + (m.pl.length > 1 ? 0.5 : 0);
        return { m, s, why };
    }).filter((o) => o.s > 2).sort((a, b) => b.s - a.s).slice(0, 10);
    const html = `<header class="mz-top"><button type="button" class="mz-ib" data-a="pgback" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><h1 style="font-size:16px"><i class="fa-solid fa-wand-magic-sparkles"></i>Your mentors</h1><button type="button" class="mz-ib" data-a="match" aria-label="Start again"><i class="fa-solid fa-rotate-left"></i></button></header>
        <div class="mz-main"><div class="mz-inner mz-q" style="max-width:720px"><h2>${sc.length ? 'Teachers that fit you' : 'No close match'}</h2><p>${sc.length ? 'Ranked by your goal, level and where you like to learn. Save the ones you like.' : 'Try "Anywhere" or another goal.'}</p>
        ${sc.map((o, i) => `<div class="mz-res"><span class="mz-rk">${i + 1}</span><button type="button" data-a="open" data-id="${o.m.id}" style="display:flex;gap:12px;align-items:center;flex:1;min-width:0;text-align:left">${ava(o.m, 'sm', L)}<span style="min-width:0"><b>${esc(o.m.n)}</b><small>${esc(o.m.b)}</small><span class="mz-why">${o.why.map((w) => `<span>${esc(w)}</span>`).join('')}<span style="background:rgba(255,255,255,.06);color:#c9d4e5">${o.m.pl.map((p) => PL[p].n).join(' · ')}</span></span></span></button>${favBtn(o.m).replace('class="mz-fav', 'style="position:static" class="mz-fav')}</div>`).join('')}
        ${sc.length ? '' : '<button type="button" class="mz-btn p" data-a="match"><i class="fa-solid fa-rotate-left"></i> Start again</button>'}</div></div>`;
    const pg = $('.mz-pg.mz-mq', root); if (pg) { pg.innerHTML = html; focusPg(pg); } else openPg(html, 'mz-mq');
    try { lsSet('lr_mtmatch', QA); } catch (e) { }
}

/* ---------- events ---------- */
function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return;
    const a = b.dataset.a; if (!b.closest('.mz-pg') && !opener) opener = b;
    switch (a) {
        case 'leave': try { if (window.navBack) window.navBack(); else navigateTo('dashboard'); } catch (x) { } break;
        case 'tab': if ($('.mz-pg', root)) closePg(); setTab(b.dataset.t); break;
        case 'open': e.preventDefault(); profile(b.dataset.id); break;
        case 'fav': e.preventDefault(); e.stopPropagation(); toggleFav(b.dataset.fav); break;
        case 'pgback': closePg(); break;
        case 'topic': if ($('.mz-pg', root)) closePg(); S.topic = b.dataset.t; S.pl = 'all'; S.q = ''; setTab('explore'); break;
        case 'seeall': S.pl = b.dataset.pl; S.topic = ''; S.q = ''; setTab('explore'); break;
        case 'pl': S.pl = b.dataset.p; $$('.mz-seg button', root).forEach((x) => { const on = x.dataset.p === S.pl; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); grid(); break;
        case 'chip': S.topic = b.dataset.t; $$('.mz-chips button', root).forEach((x) => { const on = x.dataset.t === S.topic; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); grid(); break;
        case 'clearq': S.q = ''; paintExplore(); { const i = $('#mz-q', root); if (i) i.focus(); } break;
        case 'reset': S.q = ''; S.topic = ''; S.pl = 'all'; S.sort = 'rec'; paintExplore(); break;
        case 'match': { const pg = $('.mz-pg', root); if (pg) pg.remove(); match(0); break; }
        case 'qans': QA[QS[+b.dataset.s].k] = b.dataset.v; buzz(); match(+b.dataset.s + 1); break;
        case 'qprev': match(+b.dataset.s - 1); break;
        case 'bell': setTimeout(paintLive, 60); break;   /* the app-wide [data-lvbell] handler switches the alerts */
        case 'reload': try { window.LRLIVE && LRLIVE.load(true); } catch (x) { } toast('Checking who is live…'); setTimeout(() => { if (S.tab === 'live') paintLive(); }, 3000); break;
        case 'share': { const m = BY[b.dataset.id]; if (!m) break; const u = url(m, m.pl[0]), t = m.n + ' — English teacher on ' + PL[m.pl[0]].n;
            if (navigator.share) navigator.share({ title: t, text: t + ' (found on LunaRise)', url: u }).catch(() => { });
            else { try { navigator.clipboard.writeText(u); toast('Link copied'); } catch (x) { } } break; }
    }
}
let qT = 0, nT = 0;
function onInput(e) {
    const t = e.target;
    if (t.id === 'mz-hq') { if (e.type === 'input') return; }
    if (t.id === 'mz-q') { S.q = t.value; clearTimeout(qT); qT = setTimeout(() => { if (S.tab !== 'explore') return; grid(); const x = $('.mz-x', root); if (!!S.q !== !!x) { const pos = t.selectionStart; paintExplore(); const i = $('#mz-q', root); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (y) { } } } }, 160); }
    if (t.id === 'mz-sort') { S.sort = t.value; grid(); }
    if (t.id === 'mz-note') { clearTimeout(nT); nT = setTimeout(() => { const n = notes(); const v = t.value.trim(); if (v) n[t.dataset.id] = v.slice(0, 2000); else delete n[t.dataset.id]; lsSet('lr_mtnote', n); }, 350); }
}
D.addEventListener('keydown', (e) => {
    if (!root || !visible()) return;
    if (e.key === 'Escape' && $('.mz-pg', root)) { closePg(); e.stopPropagation(); }
    if (e.key === 'Enter' && e.target && e.target.id === 'mz-hq') { S.q = e.target.value; S.topic = ''; S.pl = 'all'; setTab('explore'); const i = $('#mz-q', root); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (x) { } } }
}, true);
/* home search: typing jumps to Explore with the words kept */
D.addEventListener('input', (e) => { if (e.target && e.target.id === 'mz-hq' && root && root.contains(e.target)) { S.q = e.target.value; S.topic = ''; S.pl = 'all'; setTab('explore'); const i = $('#mz-q', root); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (x) { } } } });

/* ---------- full screen, like a separate app ---------- */
const view = () => D.getElementById('view-mentors');
const visible = () => { const v = view(); return !!(v && !v.classList.contains('hidden')); };
const inCard = () => { const v = view(); return !!(v && v.closest('.lyt-card,.lyt-stage')); };
let wasVis = false;
function frame() {
    const vis = visible(), full = vis && !inCard();
    H.classList.toggle('mz-full', full);
    if (vis && !wasVis) { paint(); try { window.LRLIVE && LRLIVE.load(); } catch (e) { } setTimeout(() => { if (visible()) { dot(); if (S.tab === 'live') paintLive(); } }, 3000); }
    if (!vis && $('.mz-pg', root)) { const pg = $('.mz-pg', root); pg.remove(); bg(false); opener = null; const d = pgDone; pgDone = null; try { d && d(true); } catch (e) { } }
    wasVis = vis; requestAnimationFrame(fit);
}
function fit() {
    if (!root) return; const vv = window.visualViewport;
    if (!H.classList.contains('mz-full') || !vv) { root.style.removeProperty('--mz-h'); root.style.removeProperty('--mz-top'); return; }
    root.style.setProperty('--mz-h', Math.round(vv.height) + 'px'); root.style.setProperty('--mz-top', Math.round(vv.offsetTop) + 'px');
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
setInterval(() => { if (root && visible() && !D.hidden) { dot(); const at = live().at; if (S.tab === 'live' && !$('.mz-pg', root) && at !== lastAt && !main.contains(D.activeElement)) { lastAt = at; paintLive(); } } }, 30000);
let lastAt;

function build() {
    const sec = view(); if (!sec) return;
    window._mtR = 1;   /* the old Mentors grid is not drawn any more */
    Array.from(sec.children).forEach((c) => { if (!/^lv-/.test(c.id || '')) c.remove(); });
    sec.appendChild(shell());
    setTab(S.tab);
    new MutationObserver(frame).observe(sec, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', frame);
    frame();
}
window.MT = { open: (id) => { try { navigateTo('mentors'); } catch (e) { } if (id && BY[id]) setTimeout(() => profile(id), 60); }, data: ALL, _s: S };
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', build); else build();
})();
