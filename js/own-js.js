/* ===== LunaRise Console: the owner's statistics, rebuilt from scratch =====
   Every number here is counted in this file from the raw lists the LunaRise server gives the owner:
     accounts  (adm_accts: one record per signed-up learner, acct/<uid>)
     devices   (adm_dash: every phone, tablet or computer that opened LunaRise since device tracking began)
   Nothing is taken from a ready-made total, so two numbers can never disagree:
     People    = signed-up accounts + devices that never signed up
     Active    = people whose last visit is inside the period
     New       = people whose first visit is inside the period
     Came back = people seen again at least N days after their first visit
   Each number says under it what it counts. The old tools (codes, inbox, push, classes) stay one tap away. */
(function () {
    'use strict';
    if (window.LROwn) return;
    const D = document, H = D.documentElement, DAY = 864e5;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const num = (v) => { v = +v; return isFinite(v) ? v : 0; };
    const fmt = (n) => { n = Math.round(num(n)); return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : n.toLocaleString('en-US'); };
    const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
    const ts = (t) => { t = num(t); return t > 1e12 && t < 4e12 ? t : 0; };
    const ago = (t) => { t = ts(t); if (!t) return '—'; const s = (Date.now() - t) / 1000; if (s < 90) return 'now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; const d = Math.round(s / 86400); return d < 45 ? d + ' d ago' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
    const dur = (sec) => { sec = Math.round(num(sec)); if (sec < 60) return sec + ' s'; const m = Math.round(sec / 60); if (m < 60) return m + ' min'; const h = Math.floor(m / 60); return h + ' h ' + (m % 60) + ' min'; };
    const dayKey = (t) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
    const flag = (cc) => /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : '🌐';
    let CN = null; const country = (cc) => { try { CN = CN || new Intl.DisplayNames(['en'], { type: 'region' }); return CN.of(cc) || cc; } catch (e) { return cc || 'Unknown'; } };

    /* ---------- the server ---------- */
    async function cfg() {
        const db = firebase.database(); const v = (await Promise.race([db.ref('club/cfg/push').once('value'), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 15000))])).val();
        if (!v || !v.server) throw new Error('nosrv'); return v.server;
    }
    async function call(op, args, ms) {
        if (window.__ownMock) return window.__ownMock(op, args || {});
        const url = await cfg(); const u = firebase.auth().currentUser; if (!u || u.isAnonymous) throw new Error('login');
        const idToken = await u.getIdToken();
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 60000);
        let r; try { r = await fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ idToken: idToken, op: op }, args || {})), signal: ctl.signal }); }
        catch (e) { clearTimeout(to); throw new Error(ctl.signal.aborted ? 'timeout' : 'net'); }
        const j = await r.json().catch(() => null); clearTimeout(to); if (!j && ctl.signal.aborted) throw new Error('timeout'); if (!j) throw new Error('html');
        if (j.ok === false) throw new Error(j.error || 'server'); return j;
    }

    /* ---------- counting ---------- */
    const S = { tab: 'over', q: '', sort: 'seen', filt: 'all', page: 0, data: null, err: '', busy: false, at: 0, acct: {}, open: '' };
    function people(dash, accts) {
        const now = Date.now();
        const rawU = (accts && (accts.users || accts.accts || accts.list)) || [];
        const rawD = (dash && dash.devs) || [];
        /* accounts: one per uid; the same Google account twice (two devices, an old record) is one person */
        const byUid = new Map();
        rawU.forEach((u) => { if (!u || !u.uid) return; const o = byUid.get(u.uid); if (!o || ts(u.t) > ts(o.t)) byUid.set(u.uid, u); });
        const byMail = new Map(); const acc = [];
        byUid.forEach((u) => {
            const mail = String((u.g && u.g.e) || '').toLowerCase().trim();
            if (mail) { const o = byMail.get(mail); if (o) { const q = pick(u, true), nf = Math.min(o.f || q.f, q.f || o.f), nt = Math.max(o.t, q.t), keep = { f: nf, t: nt, pro: o.pro || q.pro, ban: o.ban || q.ban, tch: o.tch || q.tch, xp: Math.max(o.xp, q.xp), w: Math.max(o.w, q.w), gp: Math.max(o.gp, q.gp), lv: q.t > o.t ? (q.lv || o.lv) : (o.lv || q.lv) }; if (q.t > o.t) Object.assign(o, q); Object.assign(o, keep); return; } }
            const p = pick(u, true); acc.push(p); if (mail) byMail.set(mail, p);
        });
        /* devices that never signed up (a device of a signed-up learner is already that learner) */
        const anon = rawD.filter((d) => d && !num(d.r)).map((d) => pick(d, false));
        const all = acc.concat(anon);
        return { now: now, acc: acc, anon: anon, all: all, devTotal: rawD.length, devSigned: rawD.length - anon.length };
        function pick(x, isAcc) {
            const dv = isAcc ? (x.dev || {}) : x;
            const f = Math.min(ts(x.f) || Infinity, ts(dv.f) || Infinity), t = Math.max(ts(x.t), ts(dv.t)) || (isFinite(f) ? f : 0);
            return {
                acc: isAcc, uid: isAcc ? x.uid : '', id: isAcc ? x.uid : 'd:' + (x.id || Math.random()),
                n: String(x.n || (x.g && x.g.n) || '').slice(0, 60), mail: isAcc ? String((x.g && x.g.e) || '') : '', ph: isAcc && x.g && /^https:\/\//.test(x.g.p || '') ? x.g.p : '',
                f: isFinite(f) ? f : t, t: t, xp: num(x.xp), w: num(x.w), gp: num(x.gp), lv: /^(A1|A2|B1|B2|C1|C2)$/.test(x.lv || x.l || '') ? (x.lv || x.l) : '',
                pro: !!(x.pro || x.p), tch: !!x.tch, ban: !!x.ban, fl: Array.isArray(x.fl) ? x.fl : [],
                cc: /^[A-Z]{2}$/.test(dv.cc || '') ? dv.cc : '', ct: String(dv.ct || '').slice(0, 40),
                ty: /^(phone|tablet|laptop|desktop)$/.test(dv.ty || '') ? (dv.ty === 'desktop' ? 'laptop' : dv.ty) : 'phone',
                os: String(dv.os || '').slice(0, 20) || 'Other', mk: String(dv.dv || dv.md || '').split(' ')[0].slice(0, 20) || 'Other', model: String(dv.dv || dv.md || '').slice(0, 40),
                app: !!(dv.a || x.a), lg: String(dv.lg || '').slice(0, 8)
            };
        }
    }
    function stats(P) {
        const now = P.now, all = P.all, acc = P.acc;
        const inD = (t, d) => t >= now - d * DAY;
        const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0); const t0 = todayStart.getTime();
        const act = (arr, d) => arr.filter((p) => d === 0 ? p.t >= t0 : inD(p.t, d)).length;
        const nw = (arr, d) => arr.filter((p) => d === 0 ? p.f >= t0 : inD(p.f, d)).length;
        const ret = (n) => { const base = all.filter((p) => p.f && p.f <= now - n * DAY); return [base.length, base.filter((p) => p.t - p.f >= n * DAY).length]; };
        /* the last 30 days, day by day: first visits and last visits */
        const days = []; for (let i = 29; i >= 0; i--) { const d = new Date(t0); d.setDate(d.getDate() - i); days.push({ k: dayKey(d.getTime()), d: d, nw: 0, na: 0, seen: 0 }); }
        const idx = new Map(days.map((x, i) => [x.k, i]));
        all.forEach((p) => { const a = idx.get(dayKey(p.f)); if (a != null) { days[a].nw++; if (p.acc) days[a].na++; } const b = idx.get(dayKey(p.t)); if (b != null) days[b].seen++; });
        const count = (arr, key) => { const m = new Map(); arr.forEach((p) => { const k = key(p); if (k) m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
        return {
            people: all.length, acc: acc.length, anon: P.anon.length, google: acc.filter((p) => p.mail).length, pro: acc.filter((p) => p.pro).length,
            tch: acc.filter((p) => p.tch).length, ban: acc.filter((p) => p.ban).length, app: all.filter((p) => p.app).length,
            act: { d0: act(all, 0), d1: act(all, 1), d7: act(all, 7), d30: act(all, 30) }, actAcc: { d0: act(acc, 0), d7: act(acc, 7), d30: act(acc, 30) },
            nw: { d0: nw(all, 0), d7: nw(all, 7), d30: nw(all, 30) }, nwAcc: { d0: nw(acc, 0), d7: nw(acc, 7), d30: nw(acc, 30) },
            ret: { d1: ret(1), d7: ret(7), d30: ret(30) }, days: days,
            cc: count(all, (p) => p.cc || '??'), ct: count(all, (p) => p.ct ? p.ct + '|' + p.cc : ''), ty: count(all, (p) => p.ty), os: count(all, (p) => p.os), mk: count(all, (p) => p.mk),
            lv: count(acc, (p) => p.lv || 'Not tested'), xp: acc.reduce((s, p) => s + p.xp, 0), words: acc.reduce((s, p) => s + p.w, 0),
            conv: pct(acc.length, all.length)
        };
    }

    /* ---------- drawing ---------- */
    const I = {
        x: '<path d="M6 6l12 12M18 6L6 18"/>', re: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>', tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
        over: '<path d="M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>', gro: '<path d="M4 19l6-6 4 4 6-8"/><path d="M15 9h5v5"/>',
        ppl: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>', geo: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
        dev: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/>', srch: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', back: '<path d="M15 5l-7 7 7 7"/>', cp: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'
    };
    const ic = (k) => '<svg class="ow-oi" viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>';
    const TABS = [['over', 'Overview'], ['gro', 'Growth'], ['ppl', 'People'], ['geo', 'Places'], ['dev', 'Devices']];

    function css() {
        if (D.getElementById('own-css')) return;
        const s = D.createElement('style'); s.id = 'own-css';
        s.textContent = `
#own{position:fixed;inset:0;z-index:2147480000;display:flex;background:#0b0d14;color:#e8eaf2;font:14px/1.45 'Plus Jakarta Sans',system-ui,sans-serif;--ac:#4f8cff;--ac2:#8b7bff;--ok:#2fbf71;--warn:#f0a33a;--mut:#8b91a7;--ln:rgba(255,255,255,.07);--cd:#12151f;--cd2:#171b27;opacity:0;transform:translateY(8px);transition:opacity .22s ease,transform .22s ease}
#own.in{opacity:1;transform:none}#own *{box-sizing:border-box}#own .ow-nav,#own button,#own input,#own select,#own tr,#own .ow-det{pointer-events:auto}#own button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
#own svg.ow-oi{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#own .ow-nav{width:220px;flex:none;padding:18px 12px;border-right:1px solid var(--ln);display:flex;flex-direction:column;gap:4px;background:#0d1018}
#own .ow-brand{display:flex;align-items:center;gap:10px;padding:4px 10px 18px}#own .ow-logo{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#4f8cff,#8b7bff);font-weight:800;color:#fff}
#own .ow-brand b{display:block;font-size:15px}#own .ow-brand small{color:var(--mut);font-size:11.5px}
#own .ow-tab{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:11px;color:#b9bed0;font-weight:600;text-align:left;transition:background-color .15s,color .15s}
#own .ow-tab:hover{background:rgba(255,255,255,.04)}#own .ow-tab.on{background:rgba(79,140,255,.14);color:#fff}#own .ow-tab.on svg.ow-oi{color:#7fb0ff}
#own .ow-sp{flex:1}#own .ow-foot{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--ln);padding-top:10px}
#own .ow-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
#own .ow-top{display:flex;align-items:center;gap:10px;padding:16px 26px;border-bottom:1px solid var(--ln)}
#own .ow-top h1{margin:0;font-size:20px;font-weight:800;letter-spacing:-.01em}#own .ow-top p{margin:2px 0 0;color:var(--mut);font-size:12.5px}
#own .ow-ib{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--cd2);border:1px solid var(--ln)}#own .ow-ib:hover{background:#1d2232}
#own .ow-ib.spin svg.ow-oi{animation:oSpin .8s linear infinite}@keyframes oSpin{to{transform:rotate(360deg)}}
#own .ow-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:22px 26px 40px;scrollbar-width:none}#own .ow-body::-webkit-scrollbar{display:none}
#own .ow-g{align-items:start;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}
#own .ow-c{grid-column:span 12;background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:16px 18px;min-width:0}
#own .ow-s3{grid-column:span 3}#own .ow-s4{grid-column:span 4}#own .ow-s6{grid-column:span 6}#own .ow-s8{grid-column:span 8}
#own .ow-c h3{margin:0 0 2px;font-size:14.5px;font-weight:700}#own .ow-c .ow-d{margin:0 0 12px;color:var(--mut);font-size:12px}
#own .ow-k{display:flex;flex-direction:column;gap:2px}#own .ow-k .ow-l{color:var(--mut);font-size:12px;font-weight:600}
#own .ow-k .ow-v{font-size:30px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.15}
#own .ow-k .ow-h{color:var(--mut);font-size:11.5px}#own .ow-k .ow-v small{font-size:13px;color:var(--mut);font-weight:600;margin-left:6px}
#own .ow-tri{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}#own .ow-tri>div{background:var(--cd2);border-radius:12px;padding:10px 12px}
#own .ow-tri b{display:block;font-size:20px;font-variant-numeric:tabular-nums}#own .ow-tri span{color:var(--mut);font-size:11.5px}
#own .ow-bars{display:flex;flex-direction:column;gap:8px}#own .ow-br{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,2fr) 64px;gap:10px;align-items:center;font-size:13px}
#own .ow-br .ow-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#own .ow-br .ow-b{height:8px;border-radius:4px;background:rgba(255,255,255,.05);overflow:hidden}
#own .ow-br .ow-b i{display:block;height:100%;border-radius:4px;background:var(--ac)}#own .ow-br .ow-n{text-align:right;font-variant-numeric:tabular-nums;color:#cfd3e0}#own .ow-br .ow-n small{color:var(--mut)}
#own .ow-ch{position:relative}#own .ow-ch svg{width:100%;height:auto;display:block;overflow:visible}#own .ow-ch .ow-tip{position:absolute;pointer-events:none;background:#232838;border:1px solid var(--ln);border-radius:9px;padding:6px 9px;font-size:12px;white-space:nowrap;transform:translate(-50%,-110%);opacity:0;transition:opacity .1s}
#own .ow-lg{display:flex;gap:14px;font-size:12px;color:var(--mut);margin-bottom:8px}#own .ow-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
#own .ow-ring{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}#own .ow-ring b{font-size:22px}#own .ow-ring span{color:var(--mut);font-size:11.5px}
#own .ow-tbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
#own .ow-srch{flex:1;min-width:200px;display:flex;align-items:center;gap:8px;background:var(--cd2);border:1px solid var(--ln);border-radius:12px;padding:0 12px;height:40px}
#own .ow-srch input{flex:1;background:none;border:0;outline:none!important;box-shadow:none!important;color:#fff;font:inherit;min-width:0}
#own .ow-chip{height:34px;padding:0 13px;border-radius:999px;background:var(--cd2);border:1px solid var(--ln);font-size:12.5px;font-weight:600;color:#c7cbe0}#own .ow-chip.on{background:rgba(79,140,255,.18);border-color:rgba(79,140,255,.45);color:#fff}
#own select.ow-chip{appearance:none;padding-right:13px;outline:none}
#own table{width:100%;border-collapse:collapse;font-size:13px}#own th{text-align:left;color:var(--mut);font-weight:600;font-size:11.5px;padding:8px 10px;border-bottom:1px solid var(--ln);white-space:nowrap}
#own td{padding:9px 10px;border-bottom:1px solid var(--ln);white-space:nowrap;font-variant-numeric:tabular-nums}#own tbody tr{cursor:pointer}#own tbody tr:hover{background:rgba(255,255,255,.025)}
#own .ow-who{display:flex;align-items:center;gap:10px;min-width:0}#own .ow-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#262c40;font-weight:700;font-size:12px;flex:none;overflow:hidden}#own .ow-av img{width:100%;height:100%;object-fit:cover}
#own .ow-who b{display:block;max-width:220px;overflow:hidden;text-overflow:ellipsis}#own .ow-who small{color:var(--mut);display:block;max-width:220px;overflow:hidden;text-overflow:ellipsis}
#own .ow-tag{display:inline-block;padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;background:rgba(255,255,255,.06);color:#c7cbe0;margin-left:4px}#own .ow-tag.ow-pro{background:rgba(240,163,58,.16);color:#f6c06c}#own .ow-tag.ow-ban{background:rgba(240,80,80,.16);color:#ff9a9a}#own .ow-tag.ow-anon{background:rgba(139,145,167,.14);color:#aab0c4}
#own .ow-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:#4a5068}#own .ow-dot.on{background:var(--ok)}
#own .ow-pg{display:flex;justify-content:space-between;align-items:center;margin-top:12px;color:var(--mut);font-size:12.5px}#own .ow-pg div{display:flex;gap:8px}
#own .ow-empty,#own .ow-errb{padding:40px 20px;text-align:center;color:var(--mut)}#own .ow-errb b{display:block;color:#fff;font-size:16px;margin-bottom:6px}
#own .ow-sk{height:120px;border-radius:16px;background:linear-gradient(90deg,#12151f,#191d2a,#12151f);background-size:200% 100%;animation:oSk 1.2s linear infinite}@keyframes oSk{to{background-position:-200% 0}}
#own .ow-det{position:fixed;inset:0;z-index:3;display:flex;justify-content:flex-end;background:rgba(5,6,10,.55)}
#own .ow-det .ow-pn{width:min(520px,100%);height:100%;overflow:auto;background:#10131c;border-left:1px solid var(--ln);padding:18px 20px 40px;scrollbar-width:none;animation:oIn .22s ease}@keyframes oIn{from{transform:translateX(24px);opacity:0}}
#own .ow-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#own .ow-kv div{background:var(--cd2);border-radius:11px;padding:9px 11px}#own .ow-kv span{display:block;color:var(--mut);font-size:11px}#own .ow-kv b{font-size:15px;font-variant-numeric:tabular-nums}
#own .ow-hm{display:grid;grid-template-columns:repeat(24,1fr);gap:2px}#own .ow-hm i{aspect-ratio:1;border-radius:3px;background:var(--ac)}
#own .ow-note{font-size:12px;color:var(--mut);background:rgba(79,140,255,.07);border:1px solid rgba(79,140,255,.18);border-radius:12px;padding:10px 12px;line-height:1.5}
#own .ow-vl{list-style:none;margin:0;padding:0}#own .ow-vl li{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--ln);font-size:12.5px}#own .ow-vl li span{color:var(--mut)}
@media (max-width:899px){#own{flex-direction:column}#own .ow-nav{width:auto;flex:none;flex-direction:row;justify-content:space-around;overflow-x:auto;padding:8px 8px calc(8px + env(safe-area-inset-bottom));border-right:0;border-bottom:1px solid var(--ln);order:2}#own .ow-brand,#own .ow-sp{display:none}#own .ow-foot{flex-direction:row;border:0;padding:0}#own .ow-tab span{display:none}#own .ow-tab{flex:none}#own .ow-top{padding:12px 14px}#own .ow-body{padding:14px 12px 30px}
#own .ow-s4,#own .ow-s6,#own .ow-s8{grid-column:span 12}#own .ow-s3{grid-column:span 6}#own .ow-c{padding:14px}#own .ow-k .ow-h{font-size:11px}#own .ow-tri{grid-template-columns:repeat(2,minmax(0,1fr))}#own .ow-k .ow-v{font-size:26px}#own .ow-hide-m{display:none}}
@media (prefers-reduced-motion:reduce){#own,#own *{animation:none!important;transition:none!important}}
body.light #own{color-scheme:dark}html.own-lock,html.own-lock body{overflow:hidden!important}`;
        D.head.appendChild(s);
    }

    function kpi(label, v, hint, extra) { return '<div class="ow-c ow-s3"><div class="ow-k"><span class="ow-l">' + esc(label) + '</span><span class="ow-v">' + fmt(v) + (extra ? '<small>' + extra + '</small>' : '') + '</span><span class="ow-h">' + esc(hint) + '</span></div></div>'; }
    function bars(rows, total, max, fmtName) {
        if (!rows.length) return '<div class="ow-empty">No data yet</div>';
        const top = rows.slice(0, max || 8), m = Math.max(1, ...top.map((r) => r[1]));
        return '<div class="ow-bars">' + top.map((r) => '<div class="ow-br"><span class="ow-t">' + (fmtName ? fmtName(r[0]) : esc(r[0])) + '</span><span class="ow-b"><i style="width:' + Math.max(2, r[1] / m * 100) + '%"></i></span><span class="ow-n">' + fmt(r[1]) + ' <small>' + pct(r[1], total) + '%</small></span></div>').join('') + '</div>';
    }
    /* a 30-day chart: thin bars with a 2px gap, an optional second series as a line; hover shows the day */
    function chart(id, days, series) {
        const W = 720, Hh = 180, pl = 30, pb = 22, n = days.length, bw = (W - pl) / n;
        const mx = Math.max(1, ...series.flatMap((s) => days.map((d) => d[s.k])));
        const step = mx <= 5 ? 1 : Math.ceil(mx / 4 / Math.pow(10, Math.floor(Math.log10(mx / 4)))) * Math.pow(10, Math.floor(Math.log10(mx / 4)));
        const y = (v) => Hh - pb - v / (Math.ceil(mx / step) * step) * (Hh - pb - 8);
        let g = ''; for (let v = 0; v <= Math.ceil(mx / step) * step; v += step) g += '<line x1="' + pl + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(255,255,255,.06)"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" fill="#6f7590" font-size="10" text-anchor="end">' + v + '</text>';
        let b = '', l = '', lab = '';
        series.forEach((s, si) => {
            if (s.type === 'bar') days.forEach((d, i) => { const h = Math.max(0, Hh - pb - y(d[s.k])); if (h > 0) b += '<rect x="' + (pl + i * bw + 1) + '" y="' + y(d[s.k]) + '" width="' + Math.max(1, bw - 2) + '" height="' + h + '" rx="' + Math.min(3, (bw - 2) / 2) + '" fill="' + s.c + '"/>'; });
            else l += '<polyline fill="none" stroke="' + s.c + '" stroke-width="2" stroke-linejoin="round" points="' + days.map((d, i) => (pl + i * bw + bw / 2) + ',' + y(d[s.k])).join(' ') + '"/>' + days.map((d, i) => '<circle cx="' + (pl + i * bw + bw / 2) + '" cy="' + y(d[s.k]) + '" r="2.4" fill="' + s.c + '" stroke="#12151f" stroke-width="1.5"/>').join('');
        });
        days.forEach((d, i) => { if (i % 5 === 4 || i === n - 1) lab += '<text x="' + (pl + i * bw + bw / 2) + '" y="' + (Hh - 6) + '" fill="#6f7590" font-size="10" text-anchor="middle">' + d.d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</text>'; });
        const hit = days.map((d, i) => '<rect class="ow-hz" data-i="' + i + '" x="' + (pl + i * bw) + '" y="0" width="' + bw + '" height="' + (Hh - pb) + '" fill="transparent"/>').join('');
        const leg = series.length > 1 ? '<div class="ow-lg">' + series.map((s) => '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>').join('') + '</div>' : '';
        return leg + '<div class="ow-ch" data-ch="' + id + '"><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(series.map((s) => s.n).join(', ')) + ' per day, last 30 days">' + g + b + l + lab + hit + '</svg><div class="ow-tip"></div></div>';
    }
    function ring(v, of, label, color) {
        const p = of ? v / of : 0, r = 30, c = 2 * Math.PI * r;
        return '<div class="ow-ring"><svg viewBox="0 0 76 76" style="width:84px;height:84px"><circle cx="38" cy="38" r="' + r + '" stroke="rgba(255,255,255,.07)" stroke-width="7" fill="none"/><circle cx="38" cy="38" r="' + r + '" stroke="' + color + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * p) + ' ' + c + '" transform="rotate(-90 38 38)"/></svg><b>' + pct(v, of) + '%</b><span>' + esc(label) + '<br>' + fmt(v) + ' of ' + fmt(of) + ' people</span></div>';
    }

    function over(P, T) {
        const liveN = S.data.live;
        return '<div class="ow-g">' +
            kpi('People', T.people, 'Everyone who opened LunaRise', '') +
            kpi('Signed up', T.acc, T.conv + '% of people signed up') +
            kpi('Active · 7 days', T.act.d7, 'Opened LunaRise in the last 7 days') +
            kpi('Online now', liveN == null ? 0 : liveN, liveN == null ? 'Not reported by the server' : 'Open in the last few minutes') +
            '<div class="ow-c ow-s8"><h3>Active people per day</h3><p class="ow-d">Last 30 days · each person counted on the day of their latest visit, new people on their first day</p>' + chart('a', T.days, [{ k: 'seen', n: 'Last seen that day', c: '#4f8cff', type: 'bar' }, { k: 'nw', n: 'New that day', c: '#f0a33a', type: 'line' }]) + '</div>' +
            '<div class="ow-c ow-s4"><h3>At a glance</h3><p class="ow-d">Counted from every account and device</p><ul class="ow-vl">' +
            [['Active today', T.act.d0], ['Active · 30 days', T.act.d30], ['New today', T.nw.d0], ['New · 7 days', T.nw.d7], ['New · 30 days', T.nw.d30], ['Google accounts', T.google], ['PRO learners', T.pro], ['Teachers', T.tch], ['Opened from the app', T.app], ['Blocked', T.ban]].map((r) => '<li><span>' + r[0] + '</span><b>' + fmt(r[1]) + '</b></li>').join('') + '</ul></div>' +
            '<div class="ow-c ow-s6"><h3>Signed-up learners</h3><p class="ow-d">Only people with an account</p><div class="ow-tri"><div><b>' + fmt(T.actAcc.d0) + '</b><span>active today</span></div><div><b>' + fmt(T.actAcc.d7) + '</b><span>active · 7 days</span></div><div><b>' + fmt(T.nwAcc.d7) + '</b><span>new · 7 days</span></div><div><b>' + fmt(T.words) + '</b><span>words saved</span></div></div></div>' +
            '<div class="ow-c ow-s6"><h3>Levels</h3><p class="ow-d">Placement test result of signed-up learners</p>' + bars(T.lv, T.acc, 7) + '</div>' +
            '<div class="ow-c ow-s12"><p class="ow-note">How these are counted: <b>People</b> = ' + fmt(T.acc) + ' signed-up accounts (the same Google account on two devices is one person) + ' + fmt(T.anon) + ' devices that opened LunaRise but never signed up. ' +
            fmt(P.devTotal) + ' devices have been seen since device tracking began; learners who have not opened LunaRise since then are counted from their account. Updated ' + esc(ago(S.at)) + '.</p></div></div>';
    }
    function gro(P, T) {
        return '<div class="ow-g">' +
            '<div class="ow-c ow-s12"><h3>New people per day</h3><p class="ow-d">Last 30 days · first visit, and how many of them have an account</p>' + chart('n', T.days, [{ k: 'nw', n: 'New people', c: '#4f8cff', type: 'bar' }, { k: 'na', n: 'Of them signed up', c: '#2fbf71', type: 'line' }]) + '</div>' +
            '<div class="ow-c ow-s12"><h3>Coming back</h3><p class="ow-d">People seen again at least N days after their first visit (only people whose first visit was at least N days ago)</p><div class="ow-tri" style="grid-template-columns:repeat(3,minmax(0,1fr));background:none">' +
            ring(T.ret.d1[1], T.ret.d1[0], 'after 1 day', '#4f8cff') + ring(T.ret.d7[1], T.ret.d7[0], 'after 7 days', '#8b7bff') + ring(T.ret.d30[1], T.ret.d30[0], 'after 30 days', '#2fbf71') + '</div></div>' +
            '<div class="ow-c ow-s6"><h3>Sign-up funnel</h3><p class="ow-d">From opening LunaRise to a Google account</p>' + bars([['Opened LunaRise', T.people], ['Signed up', T.acc], ['Google account', T.google], ['PRO', T.pro]], T.people, 4) + '</div>' +
            '<div class="ow-c ow-s6"><h3>New people</h3><p class="ow-d">First visit inside the period</p><div class="ow-tri" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>' + fmt(T.nw.d0) + '</b><span>today</span></div><div><b>' + fmt(T.nw.d7) + '</b><span>7 days</span></div><div><b>' + fmt(T.nw.d30) + '</b><span>30 days</span></div></div></div>' +
            '</div>';
    }
    function listRows(P) {
        const q = S.q.trim().toLowerCase(), now = P.now;
        let a = P.all.filter((p) => S.filt === 'all' || (S.filt === 'acc' && p.acc) || (S.filt === 'anon' && !p.acc) || (S.filt === 'pro' && p.pro) || (S.filt === 'act' && p.t >= now - 7 * DAY) || (S.filt === 'new' && p.f >= now - 7 * DAY));
        if (q) a = a.filter((p) => (p.n + ' ' + p.mail + ' ' + p.ct + ' ' + country(p.cc) + ' ' + p.model + ' ' + p.lv).toLowerCase().includes(q));
        const k = { seen: (p) => -p.t, first: (p) => -p.f, xp: (p) => -p.xp, words: (p) => -p.w, name: (p) => (p.n || '~').toLowerCase() }[S.sort] || ((p) => -p.t);
        return a.slice().sort((x, y) => { const u = k(x), v = k(y); return u < v ? -1 : u > v ? 1 : 0; });
    }
    function ppl(P) {
        const rows = listRows(P), PER = 50, pages = Math.max(1, Math.ceil(rows.length / PER)); S.page = Math.min(S.page, pages - 1);
        const part = rows.slice(S.page * PER, S.page * PER + PER), live = Date.now() - 10 * 60000;
        const F = [['all', 'Everyone'], ['acc', 'Signed up'], ['anon', 'Not signed up'], ['act', 'Active · 7 days'], ['new', 'New · 7 days'], ['pro', 'PRO']];
        return '<div class="ow-c"><div class="ow-tbar"><label class="ow-srch">' + ic('srch') + '<input id="own-q" type="search" placeholder="Search name, email, city, device…" value="' + esc(S.q) + '" autocomplete="off"></label>' +
            '<select class="ow-chip" id="own-sort" aria-label="Sort"><option value="seen">Last seen</option><option value="first">First visit</option><option value="xp">Most XP</option><option value="words">Most words</option><option value="name">Name</option></select></div>' +
            '<div class="ow-tbar">' + F.map((f) => '<button type="button" class="ow-chip' + (S.filt === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>' +
            (part.length ? '<div style="overflow-x:auto"><table><thead><tr><th>Person</th><th>Last seen</th><th class="ow-hide-m">First visit</th><th>Level</th><th>XP</th><th class="ow-hide-m">Words</th><th class="ow-hide-m">Place</th><th class="ow-hide-m">Device</th></tr></thead><tbody>' +
                part.map((p) => '<tr data-id="' + esc(p.id) + '"><td><div class="ow-who"><span class="ow-av">' + (p.ph ? '<img src="' + esc(p.ph) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : esc((p.n || '?').charAt(0).toUpperCase())) + '</span><span><b>' + (p.n ? esc(p.n) : (p.acc ? 'No name' : 'Visitor')) + (p.pro ? '<span class="ow-tag ow-pro">PRO</span>' : '') + (p.ban ? '<span class="ow-tag ow-ban">Blocked</span>' : '') + (!p.acc ? '<span class="ow-tag ow-anon">No account</span>' : '') + '</b><small>' + esc(p.mail || (p.acc ? 'Account without Google' : 'Device only')) + '</small></span></div></td>' +
                    '<td><span class="ow-dot' + (p.t >= live ? ' on' : '') + '"></span>' + esc(ago(p.t)) + '</td><td class="ow-hide-m">' + esc(ago(p.f)) + '</td><td>' + esc(p.lv || '—') + '</td><td>' + fmt(p.xp) + '</td><td class="ow-hide-m">' + fmt(p.w) + '</td><td class="ow-hide-m">' + flag(p.cc) + ' ' + esc(p.ct || country(p.cc) || '—') + '</td><td class="ow-hide-m">' + esc(p.model || p.os) + (p.app ? ' · app' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="ow-empty">Nobody matches</div>') +
            '<div class="ow-pg"><span>' + fmt(rows.length) + ' people' + (pages > 1 ? ' · page ' + (S.page + 1) + ' of ' + pages : '') + '</span><div><button type="button" class="ow-chip" data-pg="-1"' + (S.page ? '' : ' disabled') + '>Previous</button><button type="button" class="ow-chip" data-pg="1"' + (S.page < pages - 1 ? '' : ' disabled') + '>Next</button></div></div></div>';
    }
    function geo(P, T) {
        return '<div class="ow-g"><div class="ow-c ow-s6"><h3>Countries</h3><p class="ow-d">Where people opened LunaRise (latest place)</p>' + bars(T.cc, T.people, 12, (c) => flag(c) + ' ' + esc(c === '??' ? 'Unknown' : country(c))) + '</div>' +
            '<div class="ow-c ow-s6"><h3>Cities</h3><p class="ow-d">Top cities</p>' + bars(T.ct, T.people, 12, (k) => { const a = k.split('|'); return flag(a[1]) + ' ' + esc(a[0]); }) + '</div></div>';
    }
    function devs(P, T) {
        return '<div class="ow-g"><div class="ow-c ow-s4"><h3>Device type</h3><p class="ow-d">Phone, tablet or computer</p>' + bars(T.ty.map((r) => [r[0].charAt(0).toUpperCase() + r[0].slice(1), r[1]]), T.people, 4) + '</div>' +
            '<div class="ow-c ow-s4"><h3>System</h3><p class="ow-d">Android, iOS, Windows…</p>' + bars(T.os, T.people, 6) + '</div>' +
            '<div class="ow-c ow-s4"><h3>App or website</h3><p class="ow-d">Opened from the Android app or a browser</p>' + bars([['Android app', T.app], ['Website', T.people - T.app]], T.people, 2) + '</div>' +
            '<div class="ow-c ow-s12"><h3>Brands</h3><p class="ow-d">Phone and computer makers</p>' + bars(T.mk, T.people, 10) + '</div></div>';
    }

    /* one person, in a side panel; the full record is fetched when it opens */
    function detail(p) {
        const a = S.acct[p.uid], load = p.acc && a === undefined;
        const r = (a && (a.a || a.acct || a)) || {}, vs = r.vs || {}, g = r.geo || {}, dv = r.dvc || {}, src = r.src || {};
        let h = '<div class="ow-det" data-close="1"><div class="ow-pn"><div class="ow-tbar" style="justify-content:space-between"><div class="ow-who"><span class="ow-av" style="width:44px;height:44px;font-size:16px">' + (p.ph ? '<img src="' + esc(p.ph) + '" alt="" referrerpolicy="no-referrer">' : esc((p.n || '?').charAt(0).toUpperCase())) + '</span><span><b style="font-size:17px">' + esc(p.n || (p.acc ? 'No name' : 'Visitor')) + '</b><small>' + esc(p.mail || (p.acc ? 'Account without Google' : 'Device only, never signed up')) + '</small></span></div><button type="button" class="ow-ib" data-close="1" aria-label="Close">' + ic('x') + '</button></div>';
        h += '<div class="ow-kv" style="margin:10px 0 14px"><div><span>Last seen</span><b>' + esc(ago(p.t)) + '</b></div><div><span>First visit</span><b>' + esc(ago(p.f)) + '</b></div><div><span>Level</span><b>' + esc(p.lv || r.lv || '—') + '</b></div><div><span>XP</span><b>' + fmt(p.xp) + '</b></div>' +
            '<div><span>Saved words</span><b>' + fmt(p.w) + '</b></div><div><span>Streak</span><b>' + fmt(r.st) + ' days</b></div><div><span>Place</span><b>' + flag(p.cc) + ' ' + esc(p.ct || country(p.cc) || '—') + '</b></div><div><span>Device</span><b>' + esc(p.model || p.os) + '</b></div></div>';
        if (load) h += '<div class="ow-sk" style="height:160px"></div>';
        else if (p.acc && a === null) h += '<p class="ow-note">The full record could not be loaded. Tap this person again to retry.</p>';
        else if (p.acc) {
            h += '<h3 style="margin:6px 0 8px;font-size:14px">Visits</h3><div class="ow-kv" style="margin-bottom:12px"><div><span>Visits</span><b>' + fmt(vs.n) + '</b></div><div><span>Days with a visit</span><b>' + fmt(vs.d) + '</b></div><div><span>Time in LunaRise</span><b>' + esc(dur(vs.sec)) + '</b></div><div><span>Came from</span><b>' + esc(src.f || '—') + '</b></div></div>';
            if (Array.isArray(vs.hr) && vs.hr.length === 24) { const hr = vs.hr.map(num), m = Math.max(1, ...hr); h += '<p class="ow-d" style="color:var(--mut);font-size:12px;margin:0 0 6px">Hours of the day they study (0–23, local time)</p><div class="ow-hm" style="margin-bottom:14px">' + hr.map((v, i) => '<i title="' + i + ':00 · ' + v + ' visits" style="opacity:' + (v ? .2 + .8 * v / m : .06) + '"></i>').join('') + '</div>'; }
            if (r.h && typeof r.h === 'object') { const ks = Object.keys(r.h).sort().slice(-14), vals = ks.map((k) => num(r.h[k])); if (ks.length > 1) { const mn = Math.min(...vals), mx = Math.max(...vals) || 1; h += '<p style="color:var(--mut);font-size:12px;margin:0 0 6px">XP over the last ' + ks.length + ' days</p><svg viewBox="0 0 300 60" style="width:100%;height:60px;margin-bottom:12px"><polyline fill="none" stroke="#4f8cff" stroke-width="2" points="' + vals.map((v, i) => (i / (vals.length - 1) * 296 + 2) + ',' + (56 - (v - mn) / Math.max(1, mx - mn) * 50)).join(' ') + '"/></svg>'; } }
            if (Array.isArray(vs.log) && vs.log.length) h += '<h3 style="margin:6px 0 4px;font-size:14px">Latest visits</h3><ul class="ow-vl" style="margin-bottom:12px">' + vs.log.filter(Array.isArray).slice(-8).reverse().map((x) => '<li><span>' + esc(new Date(num(x[0])).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + ' · ' + esc(x[2] || '') + '</span><b>' + esc(dur(x[1])) + '</b></li>').join('') + '</ul>';
            if (Array.isArray(g.pl) && g.pl.length) h += '<h3 style="margin:6px 0 4px;font-size:14px">Places</h3><ul class="ow-vl" style="margin-bottom:12px">' + g.pl.filter(Array.isArray).map((x) => '<li><span>' + flag(x[2]) + ' ' + esc([x[0], x[1]].filter(Boolean).join(', ') || country(x[2])) + '</span><b>' + esc(ago(x[4] || x[3])) + '</b></li>').join('') + '</ul>';
            if (dv && (dv.os || dv.md)) h += '<h3 style="margin:6px 0 4px;font-size:14px">Device</h3><ul class="ow-vl"><li><span>Model</span><b>' + esc([dv.mk, dv.md].filter(Boolean).join(' ') || '—') + '</b></li><li><span>System</span><b>' + esc((dv.os || '') + ' ' + (dv.osv || '')) + '</b></li><li><span>Browser</span><b>' + esc((dv.br || '') + ' ' + (dv.brv || '')) + '</b></li><li><span>Screen</span><b>' + esc(dv.sw && dv.sh ? dv.sw + '×' + dv.sh : '—') + '</b></li><li><span>Language</span><b>' + esc(dv.lg || '—') + '</b></li></ul>';
        } else h += '<p class="ow-note">This device opened LunaRise but never signed up, so there is no learning record yet.</p>';
        h += '<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">' + (p.mail ? '<button type="button" class="ow-chip" data-copy="' + esc(p.mail) + '">' + 'Copy email</button>' : '') + (p.acc ? '<button type="button" class="ow-chip" data-tools="1">Open in tools (PRO, block, message)</button>' : '') + '</div></div></div>';
        return h;
    }

    /* ---------- the window ---------- */
    let root = null;
    function shell() {
        css();
        root = D.createElement('div'); root.id = 'own'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'LunaRise Console');
        root.innerHTML = '<div class="ow-nav" role="navigation"><div class="ow-brand"><span class="ow-logo">L</span><span><b>LunaRise</b><small>Owner console</small></span></div>' +
            TABS.map((t) => '<button type="button" class="ow-tab" data-tab="' + t[0] + '">' + ic(t[0]) + '<span>' + t[1] + '</span></button>').join('') +
            '<div class="ow-sp"></div><div class="ow-foot"><button type="button" class="ow-tab" data-tools="1">' + ic('tool') + '<span>Tools</span></button></div></div>' +
            '<div class="ow-main"><div class="ow-top"><div style="flex:1;min-width:0"><h1 id="own-h"></h1><p id="own-sub"></p></div><button type="button" class="ow-ib" id="own-re" aria-label="Refresh">' + ic('re') + '</button><button type="button" class="ow-ib" id="own-x" aria-label="Close">' + ic('x') + '</button></div><div class="ow-body" id="own-b"></div></div><div id="own-det"></div>';
        D.body.appendChild(root); H.classList.add('own-lock');
        requestAnimationFrame(() => root.classList.add('in'));
        root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onChange);
        root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', () => root.querySelectorAll('.ow-tip').forEach((t) => t.style.opacity = 0));
        D.addEventListener('keydown', onKey);
    }
    function paint() {
        if (!root) return;
        const t = TABS.find((x) => x[0] === S.tab) || TABS[0];
        root.querySelectorAll('.ow-tab[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
        root.querySelector('#own-h').textContent = t[1];
        root.querySelector('#own-re').classList.toggle('spin', S.busy);
        const sub = root.querySelector('#own-sub'), body = root.querySelector('#own-b');
        if (S.err && !S.data) { sub.textContent = ''; body.innerHTML = '<div class="ow-errb"><b>' + esc(errText(S.err)) + '</b>Tap refresh to try again.</div>'; return; }
        if (!S.data) { sub.textContent = 'Counting…'; body.innerHTML = '<div class="ow-g">' + '<div class="ow-c ow-s3 ow-sk"></div>'.repeat(4) + '<div class="ow-c ow-s8 ow-sk" style="height:240px"></div><div class="ow-c ow-s4 ow-sk" style="height:240px"></div></div>'; return; }
        const P = S.data.P, T = S.data.T;
        sub.textContent = fmt(T.people) + ' people · ' + fmt(T.acc) + ' signed up · updated ' + ago(S.at) + (S.err ? ' · last refresh failed' : '');
        const keep = S.tab === 'ppl' ? D.activeElement && D.activeElement.id === 'own-q' : false, pos = keep ? D.activeElement.selectionStart : 0;
        body.innerHTML = S.tab === 'gro' ? gro(P, T) : S.tab === 'ppl' ? ppl(P) : S.tab === 'geo' ? geo(P, T) : S.tab === 'dev' ? devs(P, T) : over(P, T);
        const so = body.querySelector('#own-sort'); if (so) so.value = S.sort;
        if (keep) { const q = body.querySelector('#own-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) { } } }
        paintDet();
    }
    function paintDet() {
        const box = root && root.querySelector('#own-det'); if (!box) return;
        const p = S.open && S.data && S.data.P.all.find((x) => x.id === S.open);
        box.innerHTML = p ? detail(p) : '';
    }
    function errText(e) {
        return { nosrv: 'The LunaRise server is not set up yet', login: 'Sign in with the owner Google account', net: 'No internet connection', timeout: 'The server took too long to answer', html: 'The server sent a page instead of data', 'not admin': 'This Google account is not the owner' }[e] || ('The server said: ' + e);
    }
    async function load() {
        if (S.busy) return; S.busy = true; paint();
        try {
            const [dash, accts, st] = await Promise.all([call('adm_dash', {}), call('adm_accts', {}), call('adm_stats', {}).catch(() => null)]);
            const P = people(dash, accts), T = stats(P);
            S.data = { P: P, T: T, live: st && st.online != null ? num(st.online) : null }; S.at = Date.now(); S.err = ''; S.acct = {};
        } catch (e) { S.err = (e && e.message) || 'error'; }
        S.busy = false; paint();
    }
    async function openPerson(id) {
        S.open = id; paintDet();
        const p = S.data && S.data.P.all.find((x) => x.id === id);
        if (p && p.acc && S.acct[p.uid] == null) { if (S.acct[p.uid] === null) { S.acct[p.uid] = undefined; paintDet(); }
            try { S.acct[p.uid] = await call('adm_acct', { uid: p.uid }); } catch (e) { S.acct[p.uid] = null; }
            if (S.open === id) paintDet();
        }
    }
    function onClick(e) {
        const t = e.target.closest('button,[data-close],tr[data-id]'); if (!t) return;
        if (t.dataset.tab) { S.tab = t.dataset.tab; S.open = ''; paint(); root.querySelector('#own-b').scrollTop = 0; return; }
        if (t.id === 'own-x') return close();
        if (t.id === 'own-re') return load();
        if (t.dataset.f) { S.filt = t.dataset.f; S.page = 0; return paint(); }
        if (t.dataset.pg) { S.page = Math.max(0, S.page + +t.dataset.pg); paint(); root.querySelector('#own-b').scrollTop = 0; return; }
        if (t.dataset.copy) { try { navigator.clipboard.writeText(t.dataset.copy).then(() => { t.textContent = 'Copied'; }, () => { t.textContent = 'Copy failed'; }); } catch (x) { t.textContent = 'Copy failed'; } return; }
        if (t.dataset.tools) return tools();
        if (t.dataset.id) return openPerson(t.dataset.id);
        if (t.dataset.close && (e.target === t || t.tagName === 'BUTTON')) { S.open = ''; return paintDet(); }
    }
    function onInput(e) { if (e.target.id === 'own-q') { S.q = e.target.value; S.page = 0; clearTimeout(onInput.t); onInput.t = setTimeout(paint, 120); } }
    function onChange(e) { if (e.target.id === 'own-sort') { S.sort = e.target.value; S.page = 0; paint(); } }
    function onKey(e) { if (e.target && e.target.id === 'own-q' && e.target.value) return; if (e.key === 'Escape' && root) { if (S.open) { S.open = ''; paintDet(); } else close(); } }
    function onMove(e) {
        const z = e.target.closest && e.target.closest('.ow-hz'); if (!z || !S.data) return;
        const ch = z.closest('.ow-ch'), tip = ch.querySelector('.ow-tip'), d = S.data.T.days[+z.dataset.i]; if (!d) return;
        const box = ch.getBoundingClientRect(), r = z.getBoundingClientRect();
        const lines = ch.dataset.ch === 'n' ? ['New people: ' + d.nw, 'Of them signed up: ' + d.na] : ['Last seen that day: ' + d.seen, 'New that day: ' + d.nw];
        tip.innerHTML = '<b>' + esc(d.d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })) + '</b><br>' + lines.map(esc).join('<br>');
        tip.style.left = (r.left - box.left + r.width / 2) + 'px'; tip.style.top = '18px'; tip.style.opacity = 1;
    }
    function tools() { const L = window.LRAdmin; if (L && typeof L.__legacy === 'function') { close(); L.__legacy(); } }
    function close() {
        if (!root) return; const r = root; root = null; r.classList.remove('in'); H.classList.remove('own-lock');
        D.removeEventListener('keydown', onKey); setTimeout(() => r.remove(), 230);
    }
    function open() {
        if (root) return; S.open = ''; shell(); paint();
        if (!S.data || Date.now() - S.at > 60000) load();
    }
    window.LROwn = { open: open, close: close, _count: function (dash, accts) { const P = people(dash, accts); return { P: P, T: stats(P) }; } };

    /* the owner's "Admin" entry opens this console; the old panel stays as Tools */
    function hook() {
        const L = window.LRAdmin; if (!L || typeof L.open !== 'function') return false;
        if (L.open.__own) return true;
        const old = L.open; L.__legacy = function () { return old.apply(L, arguments); };
        const w = function () { open(); }; w.__own = 1; L.open = w; return true;
    }
    if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 60) clearInterval(t); }, 500); }
})();
