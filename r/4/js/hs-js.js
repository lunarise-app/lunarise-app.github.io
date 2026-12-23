
/* ===== Help & feedback (bottom of Profile): report a bug, suggest a feature, say something nice, chat with support =====
   Everything goes to the LunaRise server, which keeps it where only the owner can read it (admin panel → Inbox)
   and alerts the owner's phone at once. Messages that cannot be sent (offline) wait on this device and go later. */
(function () {
    'use strict';
    if (window.LRHS) return;
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
    const DB = String((window.LR_FB || {}).databaseURL || '').replace(/\/$/, '');
    const VER = 'web74';
    const KINDS = {
        bug: { ic: '🐞', t: 'Report a bug', s: 'Something broken, slow or wrong', h: 'Report a bug', q: 'What went wrong?', ph: 'For example: the Listen button in Reading does nothing on my phone.', q2: 'What did you expect to happen? (optional)', ph2: 'It should read the text aloud.' },
        idea: { ic: '💡', t: 'Suggest a feature', s: 'What would make you happy?', h: 'Suggest a feature', q: 'What feature would make you happy?', ph: 'For example: a Speaking game with friends.', q2: 'What should it do?', ph2: 'Two people get the same question, speak for 1 minute, and the AI gives both a score.' },
        love: { ic: '❤️', t: 'Say something nice', s: 'Tell us what you love', h: 'Say something nice', q: 'What do you like about LunaRise?', ph: 'For example: the Daily words with Luna help me every morning.', rate: 1 },
        sup: { ic: '🛟', t: 'Chat with support', s: 'Ask us anything, we reply here' }
    };
    const PAGES = [['dashboard', 'Hub'], ['certificates', 'Exams'], ['reading', 'Reading'], ['dictionary', 'Dictionary'], ['grammar', 'Grammar'], ['games', 'Games'], ['ai-chat', 'AI Tutor'], ['movies', 'Movies'], ['club', 'Speaking Club'], ['profile', 'Profile'], ['other', 'Other']];
    const TOPICS = ["I can't sign in", 'PRO and payments', 'My progress is gone', 'The app is slow', 'Something else'];
    let lastView = 'dashboard';
    try { const nv = window.navigateTo; if (typeof nv === 'function') window.navigateTo = function (v) { if (v && v !== 'profile') lastView = v; return nv.apply(this, arguments); }; } catch (e) { }

    /* ---------- the server ---------- */
    let srvP = null;
    const server = () => srvP || (srvP = fetch(DB + '/club/cfg/push/server.json').then(r => r.ok ? r.json() : null).then(s => typeof s === 'string' && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,120}\/exec$/.test(s) ? s : null).catch(() => null).then(s => { if (!s) srvP = null; return s; }));
    async function call(body, ms) {
        const url = await server(); if (!url) throw new Error('nosrv');
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 25000);
        let r; try { r = await fetch(url, { method: 'POST', body: JSON.stringify(body), signal: ctl.signal }); } catch (e) { throw new Error('net'); } finally { clearTimeout(to); }
        const j = await r.json().catch(() => null); if (!j) throw new Error('html');
        if (!j.ok) throw new Error(j.error || 'fail');
        return j;
    }
    function me() {
        const u = U(), g = u.google || {};
        let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
        let d = ''; try { d = promoDevice(); } catch (e) { }
        const n = String(u.name || u.first || '').trim();
        return { name: /^(guest|learner)$/i.test(n) ? '' : n.slice(0, 60), email: g.email || '', device: d, zone: z, ua: navigator.userAgent.slice(0, 160), ver: VER };
    }
    function supKey() {
        const u = U(); let k = u.supK || LS.get('lr_sup_k', '');
        if (!/^[A-Za-z0-9_-]{16,64}$/.test(k || '')) { const a = new Uint8Array(18); crypto.getRandomValues(a); k = Array.from(a, b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b % 64]).join(''); }
        if (u.supK !== k) { u.supK = k; try { pfSave(); } catch (e) { } }
        LS.set('lr_sup_k', k); return k;
    }

    /* ---------- messages that wait for the internet ---------- */
    async function flush() {
        const q = LS.get('lr_hs_q', []); if (!q.length || !navigator.onLine) return;
        const left = [];
        for (const it of q) { try { await call(it.body); markSent(it.lid); } catch (e) { if (/net|nosrv|html/.test(e.message)) left.push(it); } }
        LS.set('lr_hs_q', left); paint();
    }
    addEventListener('online', () => setTimeout(flush, 1500));
    function markSent(lid) { const h = LS.get('lr_hs_hist', []), x = h.find(y => y.lid === lid); if (x) { x.sent = 1; LS.set('lr_hs_hist', h); } }

    /* ---------- the Profile section ---------- */
    const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : Math.floor(s / 86400) + ' d ago'; };
    const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    let unread = LS.get('lr_sup_ur', 0);
    function paint() {
        try { brandDot(); } catch (e) { }
        const host = $('hs-root'); if (!host) return;
        const hist = LS.get('lr_hs_hist', []).slice(0, 4);
        host.innerHTML = `<section class="hs" aria-labelledby="hs-h">
            <div class="hs-head"><span class="hs-badge" aria-hidden="true">✦</span><div><h3 id="hs-h">Help us make LunaRise better</h3><p>Found a bug? Dream of a new feature? Need help? Every message goes straight to the LunaRise team.</p></div></div>
            <div class="hs-grid">
                ${['bug', 'idea', 'sup', 'love'].map(k => `<button type="button" class="hs-tile hs-${k}" data-hs="${k}"><span class="hs-ic" aria-hidden="true">${KINDS[k].ic}</span><b>${KINDS[k].t}</b><small>${KINDS[k].s}</small>${k === 'sup' && unread ? `<em class="hs-dot">${unread} new</em>` : ''}</button>`).join('')}
            </div>
            ${hist.length ? `<div class="hs-hist"><h4>Your messages</h4>${hist.map(h => `<div class="hs-hi"><span>${KINDS[h.k] ? KINDS[h.k].ic : '💬'}</span><p>${esc(h.x)}</p><small>${h.sent ? 'Sent ✓' : 'Waiting for internet…'} · ${ago(h.t)}</small></div>`).join('')}</div>` : ''}
            <p class="hs-foot">We read everything. Replies to support chats appear right here in the Support Center.</p></section>`;
    }
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-hs]'); if (!b) return; const k = b.dataset.hs; if (k === 'sup') openChat(); else openForm(k); });

    /* ---------- the form (bug · idea · praise) ---------- */
    let sheet = null;
    function shell(inner, cls) {
        closeSheet(true);
        sheet = document.createElement('div'); sheet.id = 'hs-sheet'; sheet.className = 'hs-sh ' + (cls || ''); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
        sheet.innerHTML = `<div class="hs-bd" data-hx="close"></div><div class="hs-card" tabindex="-1"><i class="hs-grab" aria-hidden="true"></i>${inner}</div>`;
        document.body.appendChild(sheet); document.documentElement.classList.add('hs-lock');
        requestAnimationFrame(() => requestAnimationFrame(() => sheet && sheet.classList.add('in')));
        try { history.pushState({ hs: 1 }, ''); } catch (e) { }
        return sheet;
    }
    function closeSheet(quiet) {
        clearInterval(pollT); pollT = 0;
        if (!sheet) return; const s = sheet; sheet = null; s.classList.remove('in'); document.documentElement.classList.remove('hs-lock');
        setTimeout(() => s.remove(), 320);
        if (!quiet && history.state && history.state.hs) try { history.back(); } catch (e) { }
    }
    addEventListener('popstate', () => { if (sheet) closeSheet(true); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet) closeSheet(); });
    function openForm(k) {
        const K = KINDS[k], pg = PAGES.find(p => p[0] === lastView) ? lastView : 'other';
        const s = shell(`<header class="hs-sh-h"><span class="hs-ic big" aria-hidden="true">${K.ic}</span><div><h3>${K.h}</h3><p>${k === 'bug' ? 'Tell us what happened. We fix bugs fast.' : k === 'idea' ? 'The best ideas from learners go into LunaRise.' : 'It makes our day!'}</p></div><button type="button" class="hs-x" data-hx="close" aria-label="Close">✕</button></header>
            <form class="hs-form" novalidate>
                ${K.rate ? `<div class="hs-rate" role="radiogroup" aria-label="Your rating">${['😕', '🙂', '😊', '😍', '🤩'].map((f, i) => `<button type="button" role="radio" aria-checked="${i === 4}" class="${i === 4 ? 'on' : ''}" data-rate="${i + 1}" aria-label="${i + 1} of 5">${f}</button>`).join('')}</div>` : ''}
                ${k === 'bug' ? `<label class="hs-l">Where?</label><div class="hs-chips" role="radiogroup">${PAGES.map(p => `<button type="button" role="radio" aria-checked="${p[0] === pg}" class="${p[0] === pg ? 'on' : ''}" data-pg="${p[0]}">${p[1]}</button>`).join('')}</div>` : ''}
                <label class="hs-l" for="hs-t">${K.q}</label>
                <textarea id="hs-t" class="hs-ta lq-raw" rows="4" maxlength="2000" placeholder="${esc(K.ph)}"></textarea>
                ${K.q2 ? `<label class="hs-l" for="hs-w">${K.q2}</label><textarea id="hs-w" class="hs-ta lq-raw" rows="3" maxlength="1000" placeholder="${esc(K.ph2)}"></textarea>` : ''}
                <p class="hs-auto">🔒 Only the LunaRise team sees this.${k === 'bug' ? ' We add your device and browser so we can find the bug.' : ''}</p>
                <button type="submit" class="hs-send" disabled><span>Send</span></button>
            </form>`);
        const t = s.querySelector('#hs-t'), b = s.querySelector('.hs-send'), w = s.querySelector('#hs-w');
        let rate = 5, page = pg;
        t.addEventListener('input', () => { b.disabled = t.value.trim().length < 3; });
        s.addEventListener('click', (e) => {
            const x = e.target.closest('[data-hx]'); if (x) return closeSheet();
            const r = e.target.closest('[data-rate]'); if (r) { rate = +r.dataset.rate; s.querySelectorAll('[data-rate]').forEach(y => { y.classList.toggle('on', y === r); y.setAttribute('aria-checked', y === r); }); }
            const p = e.target.closest('[data-pg]'); if (p) { page = p.dataset.pg; s.querySelectorAll('[data-pg]').forEach(y => { y.classList.toggle('on', y === p); y.setAttribute('aria-checked', y === p); }); }
        });
        s.querySelector('form').addEventListener('submit', async (e) => {
            e.preventDefault(); const text = t.value.trim(); if (text.length < 3) return;
            const body = Object.assign({ op: 'fb_send', kind: k, text, what: w ? w.value.trim() : '', rate: K.rate ? rate : 0, page: k === 'bug' ? page : '' }, me());
            const lid = Date.now().toString(36), h = LS.get('lr_hs_hist', []); h.unshift({ lid, k, x: text.slice(0, 120), t: Date.now(), sent: 0 }); LS.set('lr_hs_hist', h.slice(0, 20));
            b.disabled = true; b.classList.add('busy'); b.innerHTML = '<i class="hs-spin"></i><span>Sending…</span>';
            let ok = false, wait = false;
            try { await call(body); ok = true; markSent(lid); }
            catch (er) { if (/net|nosrv|html/.test(er.message)) { wait = true; const q = LS.get('lr_hs_q', []); q.push({ lid, body }); LS.set('lr_hs_q', q.slice(-20)); } else if (/too many/.test(er.message)) toast('Too many messages. Try again in an hour.'); else toast('Could not send. Try again.'); }
            if (!ok && !wait) { b.disabled = false; b.classList.remove('busy'); b.innerHTML = '<span>Send</span>'; return; }
            s.querySelector('.hs-card').innerHTML = `<div class="hs-done"><div class="hs-burst" aria-hidden="true">${K.ic}</div><h3>${ok ? 'Thank you!' : 'Saved'}</h3><p>${ok ? (k === 'bug' ? 'We got your report and will fix it as soon as we can.' : k === 'idea' ? 'Great idea! We read every one, and the best go into LunaRise.' : 'This made our day. Thank you for learning with us 💜') : 'You are offline. It will be sent automatically when the internet is back.'}</p><button type="button" class="hs-send" data-hx="close"><span>Done</span></button></div>`;
            paint(); try { triggerConfetti(); } catch (x) { }
        });
        setTimeout(() => { try { t.focus({ preventScroll: true }); } catch (e) { } }, 380);
    }

    /* ---------- support chat ---------- */
    let msgs = LS.get('lr_sup_m', []), pollT = 0, busy = false;
    function bubbles() {
        if (!msgs.length) return `<div class="hs-empty"><div class="hs-ava big" aria-hidden="true">🌙</div><h4>Hi! How can we help?</h4><p>Write your question and the LunaRise team will answer here. Pick a topic to start:</p><div class="hs-chips">${TOPICS.map(t => `<button type="button" data-topic="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
        let last = '';
        return msgs.map(m => {
            const d = new Date(m.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), sep = d !== last ? `<p class="hs-day">${d}</p>` : ''; last = d;
            return sep + `<div class="hs-msg ${m.f === 'a' ? 'them' : 'mine'}${m.p ? ' pending' : ''}">${m.f === 'a' ? '<span class="hs-ava" aria-hidden="true">🌙</span>' : ''}<div><p>${esc(m.x).replace(/\n/g, '<br>')}</p><small>${new Date(m.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}${m.f === 'u' ? (m.p ? ' · sending' : ' · ✓') : ''}</small></div></div>`;
        }).join('');
    }
    function paintChat(stick) {
        const box = sheet && sheet.querySelector('.hs-msgs'); if (!box) return;
        const near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
        box.innerHTML = bubbles();
        if (stick || near) box.scrollTop = box.scrollHeight;
    }
    async function pull(read) {
        if (busy) return; busy = true;
        try {
            const j = await call({ op: 'sup_get', sk: supKey(), read: read ? 1 : 0 }, 20000);
            const pend = msgs.filter(m => m.p);
            msgs = (j.msgs || []).concat(pend); try { saveMsgs(); } catch (e) { }
            unread = read ? 0 : (j.unread || 0); LS.set('lr_sup_ur', unread);
            paintChat(); paint(); try { popPaint(false); } catch (e) { }
        } catch (e) { }
        busy = false;
    }
    function openChat() {
        const s = shell(`<header class="hs-sh-h chat"><span class="hs-ava big" aria-hidden="true">🌙</span><div><h3>LunaRise Support</h3><p><i class="hs-on"></i>We usually reply within a few hours</p></div><button type="button" class="hs-x" data-hx="close" aria-label="Close">✕</button></header>
            <div class="hs-msgs" aria-live="polite">${bubbles()}</div>
            <form class="hs-bar"><textarea class="hs-in lq-raw" rows="1" maxlength="2000" placeholder="Write a message…" aria-label="Message"></textarea><button type="submit" class="hs-go" aria-label="Send" disabled><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg></button></form>`, 'chat');
        const inp = s.querySelector('.hs-in'), go = s.querySelector('.hs-go');
        const fit = () => { inp.style.height = 'auto'; inp.style.height = Math.min(120, inp.scrollHeight) + 'px'; go.disabled = !inp.value.trim(); };
        inp.addEventListener('input', fit);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); s.querySelector('.hs-bar').requestSubmit(); } });
        s.addEventListener('click', (e) => {
            if (e.target.closest('[data-hx]')) return closeSheet();
            const tp = e.target.closest('[data-topic]'); if (tp) { inp.value = tp.dataset.topic + ': '; fit(); inp.focus(); }
        });
        s.querySelector('.hs-bar').addEventListener('submit', async (e) => {
            e.preventDefault(); const text = inp.value.trim(); if (!text) return;
            const m = { f: 'u', x: text, t: Date.now(), p: 1 }; msgs.push(m); inp.value = ''; fit(); paintChat(true);
            try { const j = await call(Object.assign({ op: 'sup_send', sk: supKey(), text }, me())); m.p = 0; m.id = j.id; m.t = j.t || m.t; LS.set('lr_sup_m', msgs.slice(-200)); }
            catch (er) { msgs = msgs.filter(x => x !== m); inp.value = text; fit(); toast(/too many/.test(er.message) ? 'Too many messages. Try again later.' : 'Could not send. Check your internet.'); }
            paintChat(true);
        });
        setTimeout(() => { paintChat(true); }, 50);
        pull(true); pollT = setInterval(() => { if (!document.hidden) pull(true); }, 10000);
    }

    /* replies from support: checked when Profile opens (at most once a minute) */
    let lastPull = 0;
    function check() { if (!LS.get('lr_sup_m', []).length || Date.now() - lastPull < 60000 || sheet) return; lastPull = Date.now(); pull(false); }
    if (typeof window.renderProfile === 'function') { const rp = window.renderProfile; window.renderProfile = function () { const r = rp.apply(this, arguments); try { paint(); check(); flush(); } catch (e) { } return r; }; }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();

    /* ---------- the Support Center: a side panel that opens from the LunaRise name. One chat: write anything, attach a photo. ---------- */
    let pop = null, att = '', lb = null, popPoll = 0;
    const imgs = {}, imgBusy = {};
    const SEND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4l17.4-7.9a.6.6 0 000-1.1L3.4 3.6a.6.6 0 00-.8.7L4.9 11l8.6 1-8.6 1-2.3 6.7a.6.6 0 00.8.7z" fill="currentColor"/></svg>';
    const IMG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="9" cy="10" r="1.7" fill="currentColor"/><path d="M4.5 17.5l4.6-4.6a1.4 1.4 0 012 0l2.4 2.4 2-2a1.4 1.4 0 012 0l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function brandDot() { const b = $('lr-brand'); if (b) b.classList.toggle('hp-unread', !!unread); }
    function saveMsgs() { LS.set('lr_sup_m', msgs.slice(-200).map(m => { const o = Object.assign({}, m); delete o.lid; return o; })); }
    function compress(file) {
        return new Promise((res, rej) => {
            const fr = new FileReader(); fr.onerror = () => rej(new Error('read'));
            fr.onload = () => {
                const im = new Image(); im.onerror = () => rej(new Error('img'));
                im.onload = () => {
                    const tries = [[1100, .78], [1100, .62], [900, .55], [720, .5], [560, .45]];
                    for (const [mx, q] of tries) {
                        const sc = Math.min(1, mx / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
                        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
                        const d = c.toDataURL('image/jpeg', q); if (d.length <= 300000) return res(d);
                    }
                    rej(new Error('big'));
                };
                im.src = fr.result;
            };
            fr.readAsDataURL(file);
        });
    }
    function loadImg(m) {
        if (!m.id || imgs[m.id] || imgBusy[m.id]) return; imgBusy[m.id] = 1;
        call({ op: 'sup_img', sk: supKey(), id: m.id }, 30000).then(j => { imgs[m.id] = j.im; }).catch(() => { imgs[m.id] = ''; }).then(() => { delete imgBusy[m.id]; popPaint(false); });
    }
    function popBubbles() {
        if (!msgs.length) return `<div class="hp-empty"><div class="hp-moon" aria-hidden="true">🌙</div><h3>Hi! How can we help?</h3><p>Write us anything: a question, a problem, an idea or just a hello. You can attach a photo too. We read every message.</p></div>`;
        let last = '';
        return msgs.map(m => {
            const d = new Date(m.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), sep = d !== last ? `<p class="hp-day">${d}</p>` : ''; last = d;
            const key = m.lid || m.id, src = key && imgs[key], pic = m.hi ? (src ? `<img class="hp-pic" src="${src}" alt="Photo" data-hp="zoom">` : (imgs[key] === '' ? '<div class="hp-pic off">Photo unavailable</div>' : '<div class="hp-pic wait"></div>')) : '';
            if (m.hi && m.id && src == null) loadImg(m);
            const tm = new Date(m.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            return sep + `<div class="hp-msg ${m.f === 'a' ? 'them' : 'mine'}${m.p ? ' pending' : ''}">${m.f === 'a' ? '<span class="hp-ava" aria-hidden="true">🌙</span>' : ''}<div class="hp-bub">${pic}${m.x ? `<p>${esc(m.x).replace(/\n/g, '<br>')}</p>` : ''}<small>${tm}${m.f === 'u' ? (m.p ? ' · sending' : ' · ✓') : ''}</small></div></div>`;
        }).join('');
    }
    function popPaint(stick) {
        const box = pop && pop.querySelector('.hp-msgs'); if (!box) return;
        const near = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
        box.innerHTML = popBubbles(); if (stick || near) box.scrollTop = box.scrollHeight;
    }
    function popOpen() {
        if (pop) return;
        pop = document.createElement('div'); pop.id = 'hs-pop'; pop.className = 'hp'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Support Center');
        pop.innerHTML = `<div class="hp-bd" data-hp="close"></div>
            <section class="hp-card">
                <header class="hp-top"><span class="hp-badge" aria-hidden="true">✦</span><div><h2>Support Center</h2><p><i class="hp-dot" aria-hidden="true"></i>We usually reply within a few hours</p></div><button type="button" class="hp-x" data-hp="close" aria-label="Close Support Center"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></header>
                <div class="hp-msgs" aria-live="polite"></div>
                <form class="hp-comp" autocomplete="off">
                    <div class="hp-prev" hidden><img alt="Photo to send"><button type="button" data-hp="rm" aria-label="Remove photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>
                    <div class="hp-row">
                        <button type="button" class="hp-att" data-hp="att" aria-label="Attach a photo" title="Attach a photo">${IMG_SVG}</button>
                        <textarea class="hp-in lq-raw" rows="1" maxlength="2000" placeholder="Write a message…" aria-label="Message"></textarea>
                        <button type="submit" class="hp-go" aria-label="Send" disabled>${SEND_SVG}</button>
                    </div>
                    <input type="file" accept="image/*" hidden>
                </form>
            </section>`;
        document.body.appendChild(pop);
        const f = pop.querySelector('.hp-comp'), inp = f.querySelector('.hp-in'), go = f.querySelector('.hp-go'), fi = f.querySelector('input[type=file]'), pv = f.querySelector('.hp-prev');
        const fit = () => { inp.style.height = 'auto'; inp.style.height = Math.min(130, inp.scrollHeight) + 'px'; go.disabled = !(inp.value.trim() || att); };
        const setAtt = (d) => { att = d || ''; pv.hidden = !att; if (att) pv.querySelector('img').src = att; fit(); };
        inp.addEventListener('input', fit);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); f.requestSubmit(); } });
        f.addEventListener('click', (e) => { const b = e.target.closest('[data-hp]'); if (!b) return; if (b.dataset.hp === 'att') fi.click(); else if (b.dataset.hp === 'rm') setAtt(''); });
        fi.addEventListener('change', async () => {
            const file = fi.files && fi.files[0]; fi.value = ''; if (!file) return;
            if (!/^image\//.test(file.type)) return toast('Please choose a photo.');
            go.disabled = true;
            try { setAtt(await compress(file)); } catch (er) { toast('Could not use this photo. Try another one.'); fit(); }
        });
        f.addEventListener('submit', async (e) => {
            e.preventDefault(); const text = inp.value.trim(), a = att; if (!text && !a) return;
            const m = { f: 'u', x: text, t: Date.now(), p: 1, lid: 'l' + Date.now() }; if (a) { m.hi = 1; imgs[m.lid] = a; }
            msgs.push(m); inp.value = ''; setAtt(''); popPaint(true);
            try { const j = await call(Object.assign({ op: 'sup_send', sk: supKey(), text, img: a || undefined }, me()), 60000); m.p = 0; m.id = j.id; m.t = j.t || m.t; if (a) imgs[j.id] = a; saveMsgs(); }
            catch (er) { msgs = msgs.filter(x => x !== m); inp.value = text; setAtt(a); toast(/too many/.test(er.message) ? 'Too many messages. Try again later.' : 'Could not send. Check your internet.'); }
            popPaint(true);
        });
        pop.addEventListener('click', (e) => { const z = e.target.closest('[data-hp="zoom"]'); if (z) zoom(z.src); });
        popPaint(true); fit();
        const b = $('lr-brand'); if (b) { b.setAttribute('aria-expanded', 'true'); b.classList.add('hp-on'); }
        requestAnimationFrame(() => requestAnimationFrame(() => pop && pop.classList.add('in')));
        pull(true); popPoll = setInterval(() => { if (!document.hidden) pull(true); }, 10000);
        setTimeout(() => { try { if (matchMedia('(pointer:fine)').matches) inp.focus({ preventScroll: true }); } catch (e) { } }, 380);
    }
    function zoom(src) { if (lb) return; lb = document.createElement('div'); lb.className = 'hp-lb'; lb.innerHTML = `<img src="${src}" alt="Photo">`; lb.addEventListener('click', unzoom); document.body.appendChild(lb); }
    function unzoom() { if (lb) { lb.remove(); lb = null; } }
    function popClose() {
        if (!pop) return; unzoom(); clearInterval(popPoll); att = ''; const p = pop; pop = null; p.classList.remove('in');
        const b = $('lr-brand'); if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('hp-on'); }
        setTimeout(() => p.remove(), 300);
    }
    function popToggle() { pop ? popClose() : popOpen(); }
    document.addEventListener('click', (e) => { if (e.target.closest('[data-hp="close"]')) popClose(); });
    addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (lb) { unzoom(); e.stopPropagation(); } else if (pop && !sheet) popClose(); }, true);
    setTimeout(() => { if (msgs.length) pull(false); }, 6000);
    setInterval(() => { if (!document.hidden && msgs.length && !pop) pull(false); }, 180000);
    window.LRHS = { open: openForm, chat: popOpen, toggle: popToggle, close: popClose, _call: call };
})();
