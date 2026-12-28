
/* ===== LunaRise Classroom: teachers set homework, Luna (the AI) helps every student do it, the teacher sees everything.
   Teacher: signs in once with Google -> creates a class -> gets a link for the group -> adds homework (text, files, pictures,
   audio, a link to a mock test, a word list) -> Luna turns it into a full interactive homework -> live results per student.
   Student: opens the link -> writes their real name once -> does the homework with Luna (lessons, practice, games,
   spoken word quiz, writing, speaking, listening, reading, the mock test) -> score + XP; the teacher sees every detail.
   Data lives in the Firebase Realtime Database: /cls/<code>/{m,hw,st,sub}, files in /cf/<code>/<file>, teachers in /tch/<uid>. ===== */
(function () {
    'use strict';
    if (window.LRClass) return;
    const D = document, $ = (id) => D.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const save = () => { try { pfSave(); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' ? !!aiReady() : false; } catch (e) { return false; } };
    const key = () => { try { return aiKey(); } catch (e) { return ''; } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const num = (x, a, b, d) => { x = +x; return isFinite(x) ? clamp(x, a, b) : d; };
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const norm = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[ʻʼ‘’`´]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const SITE = (location.origin + location.pathname).replace(/index\.html?$/, '');
    const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const MAXF = 8 * 1024 * 1024, CHUNK = 180000;
    const ago = (t) => { if (!t) return ''; const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };
    const fmtDur = (s) => { s = Math.round(s || 0); return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min'; };
    const fmtSize = (b) => b < 1024 * 1024 ? Math.round(b / 1024) + ' KB' : (b / 1024 / 1024).toFixed(1) + ' MB';

    /* ---------- icons ---------- */
    const P = {
        x: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', check: 'M5 12.5 10 17.5 19 7',
        board: 'M3.5 4.5h17v11h-17zM8 20l4-4.5 4 4.5M7 8.5h6M7 11.5h9', cap: 'M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v4.5c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3V11M21.5 9v5',
        user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0', users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 20a6.5 6.5 0 0 0-3-5.5',
        link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1', copy: 'M8.5 8.5h11v11h-11zM5.5 15.5h-1v-11h11v1',
        share: 'M12 15V4M8 7.5 12 3.5l4 4M5 12v7.5h14V12', file: 'M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4', img: 'M3.5 5h17v14h-17zM3.5 15.5l5-5 4 4 3-3 5 5M15.5 9h.01',
        audio: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
        grammar: 'M4 18 8.5 6l4.5 12M5.8 14h5.4M15.2 11.6c.5-.4 1.2-.6 2-.6 1.6 0 2.6.9 2.6 2.4V18m0-3.2c-1.3 0-5 .1-5 1.8 0 .9.7 1.5 1.8 1.5 1.6 0 3.2-1.1 3.2-3.3',
        words: 'M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5', speak: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
        write: 'M4 20h16M14.5 5l3.5 3.5L9.5 17H6v-3.5z', listen: 'M4.5 15v-3a7.5 7.5 0 0 1 15 0v3M4.5 15a2 2 0 0 1 2-2h1v7h-1a2 2 0 0 1-2-2zM19.5 15a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z',
        read: 'M12 6.6C10.3 5.3 8 4.6 4.5 4.6v13c3.5 0 5.8.7 7.5 2 1.7-1.3 4-2 7.5-2v-13c-3.5 0-5.8.7-7.5 2zM12 6.6v13', mock: 'M8 4.5h8M9 3h6v3H9zM6 5.5h12V21H6zM9 11l2 2 4-4M9 17h6',
        any: 'M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z', trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13', play: 'M8 5.5v13l10.5-6.5z', pause: 'M8 5h3v14H8zM13 5h3v14h-3z',
        chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', warn: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17h.01',
        google: 'M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.1 2.7-7zM12 21.5c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5A9.5 9.5 0 0 0 12 21.5zM6.7 13.8a5.7 5.7 0 0 1 0-3.6V7.7H3.5a9.5 9.5 0 0 0 0 8.6zM12 6.3c1.4 0 2.7.5 3.7 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.7l3.2 2.5C7.4 8 9.5 6.3 12 6.3z',
        lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2', star: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z', retry: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8',
        vol: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11', cam: 'M3.5 7.5h3l1.5-2h8l1.5 2h3v11h-17zM12 10a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4z', up: 'M12 19V5M6 11l6-6 6 6'
    };
    const I = (n, cls) => '<svg class="cr-i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="' + (n === 'play' || n === 'pause' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.spark) + '"/></svg>';

    /* ---------- homework kinds ---------- */
    const KINDS = [
        ['grammar', 'Grammar', 'grammar'], ['words', 'Words', 'words'], ['speaking', 'Speaking', 'speak'], ['writing', 'Writing', 'write'],
        ['listening', 'Listening', 'listen'], ['reading', 'Reading', 'read'], ['mock', 'Mock test', 'mock'], ['any', 'Anything', 'any']
    ];
    const KIND = (k) => KINDS.find(x => x[0] === k) || KINDS[7];
    const SEC = {
        learn: ['Lesson', 'read'], cards: ['Words with Luna', 'words'], mcq: ['Practice', 'grammar'], final: ['Final test', 'mock'], fix: ['Fix the mistakes', 'write'],
        open: ['Your answers', 'write'], order: ['Build sentences', 'words'], write: ['Writing', 'write'], speak: ['Speaking', 'speak'], listen: ['Listening', 'listen'], read: ['Reading', 'read'], link: ['Outside test', 'link']
    };

    /* ---------- the database ---------- */
    const DB = { p: null, uid: '', mock: null, db: null, auth: null };
    function dbInit() {
        if (DB.p) return DB.p;
        DB.p = (async () => {
            if (LOCAL && window.__crMock) { DB.mock = window.__crMock; DB.uid = DB.mock.user().uid; return; }
            if (typeof lrFbBase !== 'function') throw { code: 'nofb' };
            DB.uid = await lrFbBase(); DB.db = firebase.database(); DB.auth = firebase.auth();
        })();
        DB.p.catch(() => { DB.p = null; });
        return DB.p;
    }
    const ref = (p) => DB.db.ref(p);
    async function get(p) { if (DB.mock) return DB.mock.get(p); const s = await ref(p).once('value'); return s.val(); }
    async function put(p, v) { if (DB.mock) return DB.mock.set(p, v); return ref(p).set(v); }
    /* a homework result that could not be sent waits on this phone and is sent again when the connection is back */
    const OUTK = 'lr_cr_outbox';
    const outGet = () => { try { const o = JSON.parse(localStorage.getItem(OUTK) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
    async function putOrQueue(p, v) { try { await put(p, v); } catch (e) { try { const o = outGet(); o[p] = v; localStorage.setItem(OUTK, JSON.stringify(o)); } catch (x) { } throw e; } }
    let outBusy = false;
    async function flushOutbox() {
        const o = outGet(), ks = Object.keys(o); if (!ks.length || outBusy || !navigator.onLine) return; outBusy = true;
        try { await dbInit(); for (const k of ks) { if (!DB.uid || k.indexOf('/sub/' + DB.uid + '/') < 0) continue; try { await put(k, o[k]); const n = outGet(); delete n[k]; localStorage.setItem(OUTK, JSON.stringify(n)); } catch (e) { } } } catch (e) { } finally { outBusy = false; }
    }
    addEventListener('online', () => { flushOutbox(); }); setTimeout(() => { flushOutbox(); }, 8000);
    async function upd(p, v) { if (DB.mock) return DB.mock.update(p, v); return ref(p).update(v); }
    function watch(p, cb) { if (DB.mock) return DB.mock.on(p, cb); const r = ref(p); const f = (s) => cb(s.val()); r.on('value', f, () => cb(null)); return () => r.off('value', f); }
    const newId = () => DB.mock ? DB.mock.key() : ref('cls').push().key;
    const TS = () => DB.mock ? Date.now() : firebase.database.ServerValue.TIMESTAMP;
    function me() {
        if (DB.mock) return DB.mock.user();
        const u = DB.auth && DB.auth.currentUser; if (!u) return null;
        return { uid: u.uid, email: u.email || '', name: u.displayName || '', photo: u.photoURL || '', google: !u.isAnonymous && !!u.email };
    }
    async function googleIn() {
        if (DB.mock) { const m = await DB.mock.google(); DB.uid = m.uid; return m; }
        const auth = DB.auth, p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
        const cu = auth.currentUser; let res;
        if (window.LRShell && window.LRShell.google) res = await window.LRShell.google(auth, cu);
        else if (cu && cu.isAnonymous) {
            try { res = await cu.linkWithPopup(p); }
            catch (e) { if (e && (e.code === 'auth/credential-already-in-use' || e.code === 'auth/email-already-in-use') && e.credential) res = await auth.signInWithCredential(e.credential); else throw e; }
        } else res = await auth.signInWithPopup(p);
        try { await res.user.getIdToken(true); } catch (e) { }
        DB.uid = res.user.uid; return me();
    }
    const WATCH = [];
    const unwatchAll = () => { while (WATCH.length) { try { WATCH.pop()(); } catch (e) { } } };

    /* ---------- the learner's saved classroom data ---------- */
    function CR() { const u = U(); if (!u.cr || typeof u.cr !== 'object') u.cr = {}; const c = u.cr; c.joined = c.joined || {}; c.prog = c.prog || {}; c.paid = c.paid || {}; return c; }

    /* ---------- AI ---------- */
    async function ai(sys, user, o) {
        o = o || {};
        for (const model of o.models || ['gpt-4o-mini', 'gpt-4o']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 60000);
            try {
                const content = o.images && o.images.length ? [{ type: 'text', text: user }].concat(o.images.map(u => ({ type: 'image_url', image_url: { url: u, detail: o.detail || 'auto' } }))) : user;
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: o.temp == null ? .5 : o.temp, max_tokens: o.max || 1500, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content }] }) });
                if (!r.ok) continue;
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) return JSON.parse(m[0]);
            } catch (e) { } finally { clearTimeout(to); }
        }
        return null;
    }
    async function whisper(blob, lang, prompt) {
        if (!aiOk() || !blob || blob.size < 1200) return '';
        const ext = /mp4|m4a|aac/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : /mpeg|mp3/.test(blob.type) ? 'mp3' : /wav/.test(blob.type) ? 'wav' : 'webm';
        for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
            try {
                const fd = new FormData(); fd.append('file', blob, 'audio.' + ext); fd.append('model', model); if (lang) fd.append('language', lang); fd.append('response_format', 'json'); if (prompt) fd.append('prompt', prompt);
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd });
                if (r.ok) { const j = await r.json(); return String(j.text || '').trim(); }
            } catch (e) { }
        }
        return '';
    }
    const lunaSay = (t) => { try { window.LC && LC.say && LC.say(String(t || ''), null, true); } catch (e) { } };
    const hush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } };

    /* ---------- files: kept in the database in small pieces ---------- */
    const fileB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
    async function shrinkImage(file, max, q) {
        try {
            const url = URL.createObjectURL(file);
            const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
            const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = D.createElement('canvas');
            c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            return await new Promise(res => c.toBlob(b => res(b || file), 'image/jpeg', q || .82));
        } catch (e) { return file; }
    }
    const dataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
    async function uploadFile(cid, f, onp) {
        const id = newId(), b64 = await fileB64(f.blob), k = Math.ceil(b64.length / CHUNK);
        await put('cf/' + cid + '/' + id + '/m', { n: f.name.slice(0, 80), m: (f.blob.type || 'application/octet-stream').slice(0, 60), s: f.blob.size, k });
        for (let i = 0; i < k; i++) { await put('cf/' + cid + '/' + id + '/c/' + i, b64.slice(i * CHUNK, (i + 1) * CHUNK)); if (onp) onp((i + 1) / k); }
        return { id, n: f.name.slice(0, 80), m: f.blob.type || '', s: f.blob.size };
    }
    const FCACHE = new Map();
    async function fileBlob(cid, fid) {
        const ck = cid + '/' + fid; if (FCACHE.has(ck)) return FCACHE.get(ck);
        const m = await get('cf/' + cid + '/' + fid + '/m'); if (!m) return null;
        const parts = []; for (let i = 0; i < m.k; i++) parts.push(await get('cf/' + cid + '/' + fid + '/c/' + i) || '');
        const bin = atob(parts.join('')), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        /* the stored type is whatever the uploader said: only known-safe types are kept, so an HTML file can never open as a page of this site */
        const t = String(m.m || '').toLowerCase(), safeT = /^(image\/(png|jpeg|webp|gif)|audio\/[a-z0-9.+-]+|video\/(mp4|webm)|application\/pdf)$/.test(t) ? t : 'application/octet-stream';
        const b = new Blob([arr], { type: safeT }); try { b.lrName = String(m.n || 'file').replace(/[\\/:*?"<>|]/g, '_').slice(0, 80); } catch (e) { } FCACHE.set(ck, b); return b;
    }
    /* reading a PDF's text for Luna (pdf.js, loaded only when a teacher adds a PDF) */
    let pdfP = null;
    function pdfLib() {
        if (pdfP) return pdfP;
        pdfP = new Promise((res, rej) => { if (window.pdfjsLib) return res(window.pdfjsLib); const s = D.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.integrity = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e'; s.crossOrigin = 'anonymous'; s.onload = () => { try { pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch (e) { } res(window.pdfjsLib); }; s.onerror = () => { pdfP = null; rej(new Error('pdf')); }; D.head.appendChild(s); });
        return pdfP;
    }
    async function pdfText(blob) {
        try {
            const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
            let out = ''; for (let i = 1; i <= Math.min(doc.numPages, 20) && out.length < 40000; i++) { const p = await doc.getPage(i), t = await p.getTextContent(); out += '\n[page ' + i + ']\n' + t.items.map(x => x.str).join(' '); }
            return out.trim();
        } catch (e) { return ''; }
    }

    /* ===================== THE SCREEN ===================== */
    let EL = null, NAV = [], VIEW = null, RET = null, OLD = null, TEA = null;
    function open(v, a) {
        if (OLD) { OLD.remove(); OLD = null; }
        if (!EL) {
            RET = D.activeElement;
            EL = D.createElement('div'); EL.id = 'cr'; EL.setAttribute('role', 'dialog'); EL.setAttribute('aria-modal', 'true'); EL.setAttribute('aria-label', 'LunaRise Classroom');
            EL.innerHTML = '<div class="cr-bg"></div><div class="cr-top" role="banner"><button type="button" class="cr-ib" data-a="back" aria-label="Back">' + I('back') + '</button><div class="cr-tt"><b id="cr-title">Classroom</b><span id="cr-sub"></span></div><div id="cr-who"></div></div><div class="cr-main" id="cr-main" tabindex="-1" role="main"></div><div id="cr-modal"></div>';
            D.body.appendChild(EL); D.documentElement.classList.add('cr-lock');
            EL.addEventListener('click', onClick); EL.addEventListener('submit', onSubmit, true); EL.addEventListener('change', onChange, true); EL.addEventListener('input', onInput, true);
            D.addEventListener('keydown', onKey); addEventListener('popstate', onPop);
            try { history.pushState({ cr: 1 }, ''); } catch (e) { }
            requestAnimationFrame(() => requestAnimationFrame(() => EL && EL.classList.add('on')));
        }
        NAV = []; go(v || startView(), a || {}, true);
        dbInit().then(() => { if (EL && VIEW && VIEW.v === 'home') paint(); }).catch(() => { });
    }
    function startView() { const c = CR(); if (c.role === 'teacher' && c.tch) return 'tHome'; if (c.role === 'student' && Object.keys(c.joined).length) return 'sHome'; return 'home'; }
    function close() {
        if (!EL) return;
        if (PL.final && PL.on) { toast('Finish the final test first, or it starts again'); }
        if (PL.on) leavePlayer();
        hush(); stopRec(); unwatchAll(); stopAudio(); PL.on = false;
        EL.classList.remove('on'); D.documentElement.classList.remove('cr-lock');
        D.removeEventListener('keydown', onKey); removeEventListener('popstate', onPop);
        const el = EL; EL = null; OLD = el; VIEW = null;
        setTimeout(() => { if (OLD !== el) return; if (TEA) TEA.stop(); el.remove(); OLD = null; }, REDUCED ? 0 : 360);
        try { if (history.state && history.state.cr) { closedAt = Date.now(); history.back(); } } catch (e) { }
        if (RET && RET.focus) try { RET.focus({ preventScroll: true }); } catch (e) { }
    }
    let closedAt = 0;
    function onPop() { if (!EL || Date.now() - closedAt < 1500) return; if (D.getElementById('dw')) return; try { history.pushState({ cr: 1 }, ''); } catch (e) { } back(); }
    function onKey(e) { if (!EL || D.getElementById('dw')) return; if (e.key === 'Escape') { if ($('cr-modal').innerHTML) { modal(''); return; } back(); } }
    function go(v, a, root) { if (VIEW && !root) NAV.push(VIEW); unwatchAll(); stopAudio(); stopRec(); VIEW = { v, a: a || {} }; paint(); const m = $('cr-main'); if (m) m.scrollTop = 0; }
    function back() {
        if (PL.on && VIEW && VIEW.v === 'sPlay') { leavePlayer(); }
        if (NAV.length) { unwatchAll(); stopAudio(); stopRec(); VIEW = NAV.pop(); paint(); } else close();
    }
    function head(title, sub) { const t = $('cr-title'), s = $('cr-sub'); if (t) t.textContent = title || 'Classroom'; if (s) s.textContent = sub || ''; }
    function paint() {
        if (!EL || !VIEW) return;
        const f = V[VIEW.v]; const m = $('cr-main');
        const who = $('cr-who'), c = CR(), mm = DB.p ? me() : null;
        if (who) who.innerHTML = c.role === 'teacher' && c.tch ? '<span class="cr-role t">' + I('board') + 'Teacher</span>' : c.role === 'student' ? '<span class="cr-role s">' + I('cap') + 'Student</span>' : '';
        m.innerHTML = '<div class="cr-wrap">' + (f ? f(VIEW.a) : '') + '</div>';
        const af = A[VIEW.v]; if (af) af(VIEW.a);
        m.querySelectorAll('.cr-tea').forEach((h, i) => { if (i) return; if (!TEA && window.LRTeacher) { try { TEA = new LRTeacher(); } catch (e) { } } if (TEA && TEA.ok) { TEA.mount(h); TEA.set('happy', 1800); } else h.classList.add('flat'); });
    }
    function modal(html) { const m = $('cr-modal'); if (!m) return; m.innerHTML = html ? '<div class="cr-mbg" data-a="mclose"></div><div class="cr-mbox" role="dialog" aria-modal="true">' + html + '</div>' : ''; }
    const V = {}, A = {};
    const busyBtn = (b, t) => { if (!b) return; b.disabled = true; b.dataset.l = b.innerHTML; b.innerHTML = '<i class="cr-spin"></i>' + esc(t || 'Please wait…'); };
    const freeBtn = (b, h) => { if (!b) return; b.disabled = false; b.innerHTML = h || b.dataset.l || ''; };
    const empty = (ic, h, p, btn) => '<div class="cr-empty"><span class="cr-eic">' + I(ic) + '</span><h3>' + esc(h) + '</h3><p>' + esc(p) + '</p>' + (btn || '') + '</div>';
    const classLink = (cid) => SITE + '?class=' + cid;

    /* ---------- home: choose a role ---------- */
    V.home = () => {
        head('Classroom', 'Homework with your teacher and Luna');
        return '<section class="cr-hero"><div class="cr-tea cr-hero-t"></div><div class="cr-hero-x"><h1 class="cr-h1">Homework your students actually finish</h1>' +
            '<p class="cr-p">Teachers add any homework: a grammar topic, words, a mock test, a file or a link. Luna turns it into lessons, practice and games, checks every answer and shows the teacher each student’s result.</p></div></section>' +
            '<div class="cr-roles"><button type="button" class="cr-rc t" data-a="asTeacher"><span class="cr-ric">' + I('board') + '</span><b>I’m a teacher</b><small>Sign in once with Google. Create a class, add homework, follow every student.</small><span class="cr-go">Continue' + I('next') + '</span></button>' +
            '<button type="button" class="cr-rc s" data-a="asStudent"><span class="cr-ric">' + I('cap') + '</span><b>I’m a student</b><small>Open the link from your teacher, or type the class code.</small><span class="cr-go">Join a class' + I('next') + '</span></button></div>';
    };
    /* ---------- teacher: sign in once with Google ---------- */
    V.tSign = () => {
        head('Teacher sign-in', 'Only teachers with a Google account');
        return '<div class="cr-narrow"><div class="cr-card cr-sign"><span class="cr-ric big">' + I('board') + '</span><h2 class="cr-h2">Sign in as a teacher</h2>' +
            '<p class="cr-p">Your Google account keeps your classes safe: only you can open them, add homework and see the results. You sign in once on this device; it is remembered.</p>' +
            '<button type="button" class="cr-btn g" data-a="google">' + I('google') + 'Continue with Google</button><p class="cr-err" id="cr-err" role="alert"></p>' +
            '<p class="cr-small">' + I('lock') + 'Students never need Google: they join with your link and their real name.</p></div></div>';
    };
    V.tProfile = (a) => {
        head('Your teacher profile', 'Students see this name');
        const m = a.me || me() || {};
        return '<div class="cr-narrow"><form class="cr-card" data-f="tprof"><h2 class="cr-h2">Welcome, ' + esc((m.name || 'teacher').split(' ')[0]) + '</h2><p class="cr-p">One time only. Students will see this on their class page.</p>' +
            '<label class="cr-lab">Your name<input class="cr-in" name="n" required maxlength="60" value="' + esc(m.name || '') + '" autocomplete="name"></label>' +
            '<label class="cr-lab">School or learning centre <em>(optional)</em><input class="cr-in" name="s" maxlength="80" placeholder="e.g. Cambridge Learning Centre"></label>' +
            '<p class="cr-small">' + I('google') + esc(m.email || '') + '</p><div class="cr-row end"><button class="cr-btn pri" type="submit">' + I('check') + 'Save and continue</button></div></form></div>';
    };
    /* ---------- teacher: classes ---------- */
    V.tHome = () => {
        const c = CR(), t = c.tch || {};
        head('My classes', t.n ? t.n + (t.s ? ' · ' + t.s : '') : 'Teacher');
        return '<div class="cr-bar"><div><h1 class="cr-h1 sm">Hello, ' + esc(String(t.n || 'teacher').split(' ')[0]) + '</h1><p class="cr-p">Each class has its own link. Send it to the group: students join with their real names.</p></div>' +
            '<button type="button" class="cr-btn pri" data-a="newClass">' + I('plus') + 'New class</button></div><div class="cr-grid" id="cr-classes"><p class="cr-think"><i class="cr-spin"></i>Loading your classes…</p></div>';
    };
    A.tHome = async () => {
        if (!(await teacherOk())) return;
        WATCH.push(watch('tch/' + DB.uid + '/c', async (list) => {
            const box = $('cr-classes'); if (!box) return;
            const ids = Object.keys(list || {}).sort((a, b) => ((list[b] || {}).t || 0) - ((list[a] || {}).t || 0));
            if (!ids.length) { box.innerHTML = empty('board', 'No classes yet', 'Create your first class, then share its link with your students.', '<button type="button" class="cr-btn pri" data-a="newClass">' + I('plus') + 'New class</button>'); return; }
            box.innerHTML = ids.map(id => { const x = list[id] || {}; return '<button type="button" class="cr-cls" data-a="openClass" data-c="' + esc(id) + '"><span class="cr-lv">' + esc(x.l || '') + '</span><b>' + esc(x.n || id) + '</b><small>Code ' + esc(id) + '</small><span class="cr-cstat" id="cr-cs-' + esc(id) + '">…</span></button>'; }).join('');
            ids.forEach(async id => { try { const [st, hw] = await Promise.all([get('cls/' + id + '/st'), get('cls/' + id + '/hw')]); const e = $('cr-cs-' + id); if (e) e.innerHTML = I('users') + Object.keys(st || {}).length + ' students · ' + I('file') + Object.keys(hw || {}).length + ' homework'; } catch (e) { } });
        }));
    };
    async function teacherOk() {
        try { await dbInit(); } catch (e) { const b = $('cr-main'); if (b) b.innerHTML = '<div class="cr-wrap">' + empty('warn', 'No connection', 'The classroom needs the internet. Check it and open the classroom again.') + '</div>'; return false; }
        const m = me(), c = CR();
        if (!m || !m.google || !c.tch || c.tch.uid !== m.uid) { go('tSign', {}, true); return false; }
        return true;
    }
    V.tNewClass = () => {
        head('New class', '');
        return '<div class="cr-narrow"><form class="cr-card" data-f="newclass"><h2 class="cr-h2">Create a class</h2>' +
            '<label class="cr-lab">Class name<input class="cr-in" name="n" required maxlength="60" placeholder="e.g. IELTS evening group"></label>' +
            '<p class="cr-lab">Level</p><div class="cr-seg" role="radiogroup">' + LEVELS.map((l, i) => '<label><input type="radio" name="l" value="' + l + '"' + (i === 2 ? ' checked' : '') + '><span>' + l + '</span></label>').join('') + '</div>' +
            '<div class="cr-row end"><button class="cr-btn pri" type="submit">' + I('plus') + 'Create class</button></div></form></div>';
    };
    async function newCode() { for (let k = 0; k < 8; k++) { let c = ''; for (let i = 0; i < 6; i++) c += AB[Math.floor(Math.random() * AB.length)]; const ex = await get('cls/' + c + '/m'); if (!ex) return c; } throw new Error('code'); }

    /* ---------- teacher: one class ---------- */
    const CL = { m: null, hw: {}, st: {}, sub: {}, tab: 'hw' };
    V.tClass = (a) => {
        CL.tab = a.tab || CL.tab || 'hw';
        head('Class', a.cid);
        const link = classLink(a.cid);
        return '<div class="cr-linkbar"><div class="cr-lk"><span>' + I('link') + '</span><div><small>Class link for your group</small><b id="cr-link">' + esc(link) + '</b></div></div>' +
            '<div class="cr-row"><button type="button" class="cr-btn" data-a="copy" data-t="' + esc(link) + '">' + I('copy') + 'Copy</button>' + (navigator.share ? '<button type="button" class="cr-btn" data-a="share" data-c="' + esc(a.cid) + '">' + I('share') + 'Share</button>' : '') + '<span class="cr-code">' + esc(a.cid) + '</span></div></div>' +
            '<nav class="cr-tabs" role="tablist">' + [['hw', 'Homework'], ['st', 'Students'], ['in', 'Insights']].map(t => '<button type="button" role="tab" data-a="tab" data-t="' + t[0] + '" aria-selected="' + (CL.tab === t[0]) + '">' + t[1] + '</button>').join('') + '</nav><div id="cr-tab"><p class="cr-think"><i class="cr-spin"></i>Loading…</p></div>';
    };
    A.tClass = async (a) => {
        if (!(await teacherOk())) return;
        const cid = a.cid, rd = () => { if (VIEW && VIEW.v === 'tClass') paintTab(cid); };
        WATCH.push(watch('cls/' + cid + '/m', (m) => { CL.m = m; if (m) head(m.n, m.l + ' · code ' + cid); rd(); }));
        WATCH.push(watch('cls/' + cid + '/hw', (v) => { CL.hw = v || {}; rd(); }));
        WATCH.push(watch('cls/' + cid + '/st', (v) => { CL.st = v || {}; rd(); }));
        WATCH.push(watch('cls/' + cid + '/sub', (v) => { CL.sub = v || {}; rd(); }));
    };
    const hwList = () => Object.keys(CL.hw).map(id => Object.assign({ id }, CL.hw[id])).sort((a, b) => (b.t || 0) - (a.t || 0));
    const stList = () => Object.keys(CL.st).map(id => Object.assign({ id }, CL.st[id])).sort((a, b) => String(a.n).localeCompare(String(b.n)));
    const subOf = (uid, hid) => ((CL.sub || {})[uid] || {})[hid] || null;
    const pctCls = (p) => p == null ? '' : p >= 85 ? 'hi' : p >= 60 ? 'mid' : 'lo';
    function paintTab(cid) {
        const box = $('cr-tab'); if (!box) return;
        EL.querySelectorAll('.cr-tabs [data-t]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === CL.tab)));
        const hws = hwList(), sts = stList();
        if (CL.tab === 'hw') {
            box.innerHTML = '<div class="cr-row end" style="margin-bottom:12px"><button type="button" class="cr-btn pri" data-a="compose" data-c="' + esc(cid) + '">' + I('plus') + 'New homework</button></div>' +
                (!hws.length ? empty('file', 'No homework yet', 'Add a grammar topic, words, a file, a picture, audio or a link to a mock test. Luna turns it into a full homework.', '') :
                    '<div class="cr-list">' + hws.map(h => {
                        const done = sts.filter(s => (subOf(s.id, h.id) || {}).done).length, sc = sts.map(s => subOf(s.id, h.id)).filter(x => x && x.done).map(x => x.pct), avg = sc.length ? Math.round(sc.reduce((p, q) => p + q, 0) / sc.length) : null;
                        return '<button type="button" class="cr-hw" data-a="openHw" data-c="' + esc(cid) + '" data-h="' + esc(h.id) + '"><span class="cr-kic">' + I(KIND(h.k)[2]) + '</span><span class="cr-hx"><b>' + esc(h.ti) + '</b><small>' + esc(KIND(h.k)[1]) + (h.due ? ' · due ' + esc(h.due) : '') + ' · ' + ago(h.t) + '</small>' +
                            '<span class="cr-prog"><i style="width:' + (sts.length ? done / sts.length * 100 : 0) + '%"></i></span></span><span class="cr-hn"><b>' + done + '/' + sts.length + '</b><small>' + (avg == null ? 'done' : 'avg ' + avg + '%') + '</small></span></button>';
                    }).join('') + '</div>');
        } else if (CL.tab === 'st') {
            box.innerHTML = !sts.length ? empty('users', 'No students yet', 'Send the class link to your group. Students appear here as soon as they join.', '<button type="button" class="cr-btn" data-a="copy" data-t="' + esc(classLink(cid)) + '">' + I('copy') + 'Copy the link</button>') :
                '<div class="cr-list">' + sts.map(s => {
                    const subs = hws.map(h => subOf(s.id, h.id)), done = subs.filter(x => x && x.done), avg = done.length ? Math.round(done.reduce((p, q) => p + q.pct, 0) / done.length) : null;
                    return '<button type="button" class="cr-st" data-a="openSt" data-c="' + esc(cid) + '" data-u="' + esc(s.id) + '"><span class="cr-av">' + esc(String(s.n || '?').trim().charAt(0).toUpperCase()) + '</span><span class="cr-hx"><b>' + esc(s.n) + '</b><small>Joined ' + ago(s.t) + (s.last ? ' · active ' + ago(s.last) : '') + '</small>' +
                        '<span class="cr-dots">' + hws.slice(0, 12).map(h => { const x = subOf(s.id, h.id); return '<i class="' + (x && x.done ? pctCls(x.pct) : x ? 'wip' : '') + '" title="' + esc(h.ti) + '"></i>'; }).join('') + '</span></span>' +
                        '<span class="cr-hn"><b class="' + pctCls(avg) + '">' + (avg == null ? '–' : avg + '%') + '</b><small>' + done.length + '/' + hws.length + ' done</small></span></button>';
                }).join('') + '</div>';
        } else {
            const rows = hws.map(h => { const sc = sts.map(s => subOf(s.id, h.id)).filter(x => x && x.done); return { h, n: sc.length, avg: sc.length ? Math.round(sc.reduce((p, q) => p + q.pct, 0) / sc.length) : null }; });
            const weak = {}; sts.forEach(s => hws.forEach(h => { const x = subOf(s.id, h.id); (x && x.weak || []).forEach(w => { const k = String(w).toLowerCase().slice(0, 60); weak[k] = (weak[k] || 0) + 1; }); }));
            const top = Object.keys(weak).sort((a, b) => weak[b] - weak[a]).slice(0, 8);
            const need = sts.map(s => { const d = hws.map(h => subOf(s.id, h.id)).filter(x => x && x.done); return { s, avg: d.length ? d.reduce((p, q) => p + q.pct, 0) / d.length : null, miss: hws.length - d.length }; }).filter(x => (x.avg != null && x.avg < 60) || x.miss >= 2).slice(0, 8);
            box.innerHTML = '<div class="cr-ins"><div class="cr-card"><h3 class="cr-h3">' + I('chart') + 'Average score per homework</h3>' + (rows.length ? '<div class="cr-bars">' + rows.slice(0, 10).map(r => '<div class="cr-brow"><span>' + esc(r.h.ti) + '</span><i><b class="' + pctCls(r.avg) + '" style="width:' + (r.avg || 0) + '%"></b></i><em>' + (r.avg == null ? '–' : r.avg + '%') + ' · ' + r.n + '</em></div>').join('') + '</div>' : '<p class="cr-p">No homework yet.</p>') + '</div>' +
                '<div class="cr-card"><h3 class="cr-h3">' + I('warn') + 'What the class finds hard</h3>' + (top.length ? '<div class="cr-chips">' + top.map(k => '<span class="cr-chip">' + esc(k) + ' <b>' + weak[k] + '</b></span>').join('') + '</div>' : '<p class="cr-p">Luna lists the hard points here when students finish homework.</p>') + '</div>' +
                '<div class="cr-card"><h3 class="cr-h3">' + I('users') + 'Students who need help</h3>' + (need.length ? '<ul class="cr-need">' + need.map(x => '<li><button type="button" data-a="openSt" data-c="' + esc(cid) + '" data-u="' + esc(x.s.id) + '"><b>' + esc(x.s.n) + '</b><span>' + (x.avg == null ? 'no homework done' : Math.round(x.avg) + '% average') + (x.miss ? ' · ' + x.miss + ' not done' : '') + '</span></button></li>').join('') + '</ul>' : '<p class="cr-p">Nobody is behind right now.</p>') + '</div>' +
                '<div class="cr-card"><h3 class="cr-h3">' + I('spark') + 'Luna’s class report</h3><div id="cr-rep"><p class="cr-p">Luna reads every result and tells you who needs help, the common mistakes and what to teach next.</p></div><div class="cr-row"><button type="button" class="cr-btn pri" data-a="classReport" data-c="' + esc(cid) + '">' + I('spark') + 'Write the report</button></div></div></div>';
        }
    }
    async function classReport(btn, cid) {
        if (!aiOk()) { toast('Luna needs the internet'); return; }
        busyBtn(btn, 'Luna is reading the results…');
        const hws = hwList(), sts = stList();
        const data = { class: CL.m && CL.m.n, level: CL.m && CL.m.l, homework: hws.map(h => ({ title: h.ti, kind: h.k })), students: sts.map(s => ({ name: s.n, results: hws.map(h => { const x = subOf(s.id, h.id); return x ? { hw: h.ti, done: !!x.done, pct: x.pct, weak: x.weak, sum: x.sum, leaves: x.lv, pastes: x.ps } : { hw: h.ti, done: false }; }) })) };
        const j = await ai('You are Luna, an experienced English teacher\'s assistant. Read the class results and write a short, practical report for the teacher. Reply JSON only: {"overview":"2-3 sentences","help":[{"name":"student","why":"short"}],"mistakes":["common problem"],"next":["what to teach or revise next"],"praise":[{"name":"student","why":"short"}],"integrity":"one sentence if any student left the app or pasted text often, else empty"}', JSON.stringify(data).slice(0, 60000), { max: 1400, temp: .4, models: ['gpt-4o-mini', 'gpt-4o'] });
        freeBtn(btn);
        const box = $('cr-rep'); if (!box) return;
        if (!j) { box.innerHTML = '<p class="cr-err">Luna could not write the report right now. Try again.</p>'; return; }
        const li = (a, f) => (Array.isArray(a) && a.length ? '<ul>' + a.slice(0, 8).map(f).join('') + '</ul>' : '<p class="cr-small">Nothing here.</p>');
        box.innerHTML = '<div class="cr-report"><p>' + esc(j.overview || '') + '</p><h4>Needs help</h4>' + li(j.help, x => '<li><b>' + esc(x.name) + '</b>: ' + esc(x.why) + '</li>') +
            '<h4>Common mistakes</h4>' + li(j.mistakes, x => '<li>' + esc(x) + '</li>') + '<h4>Teach next</h4>' + li(j.next, x => '<li>' + esc(x) + '</li>') +
            '<h4>Doing great</h4>' + li(j.praise, x => '<li><b>' + esc(x.name) + '</b>: ' + esc(x.why) + '</li>') + (j.integrity ? '<p class="cr-warn">' + I('warn') + esc(j.integrity) + '</p>' : '') + '</div>';
    }

    /* ---------- teacher: one homework and its results ---------- */
    V.tHw = (a) => {
        const h = CL.hw[a.hid]; if (!h) return empty('file', 'Homework not found', 'It may have been deleted.');
        head(h.ti, KIND(h.k)[1] + ' · ' + ((CL.m || {}).n || ''));
        const sts = stList();
        const qs = {}; sts.forEach(s => { const x = subOf(s.id, a.hid); (x && x.mis || []).forEach(m => { if (/^(Writing|Speaking|Outside test|Word order)$/.test(m.q)) return; const k = String(m.q).slice(0, 120); qs[k] = (qs[k] || 0) + 1; }); });
        const hard = Object.keys(qs).sort((p, q) => qs[q] - qs[p]).slice(0, 6);
        const pk = h.pk || {};
        return '<div class="cr-two"><div class="cr-card"><h3 class="cr-h3">' + I('users') + 'Results</h3>' + (sts.length ? '<div class="cr-table" role="table"><div class="cr-tr th" role="row"><span>Student</span><span>Status</span><span>Score</span><span>Time</span></div>' +
            sts.map(s => { const x = subOf(s.id, a.hid); return '<button type="button" class="cr-tr" role="row" data-a="openSt" data-c="' + esc(a.cid) + '" data-u="' + esc(s.id) + '"><span><b>' + esc(s.n) + '</b></span><span>' + (x && x.done ? '<em class="ok">Done</em>' : x ? '<em class="wip">' + Math.round(x.prog || 0) + '% in progress</em>' : '<em>Not started</em>') + '</span><span class="' + pctCls(x && x.done ? x.pct : null) + '">' + (x && x.done ? x.pct + '%' : '–') + '</span><span>' + (x && x.dur ? fmtDur(x.dur) : '–') + '</span></button>'; }).join('') + '</div>' : '<p class="cr-p">No students yet.</p>') + '</div>' +
            '<div class="cr-card"><h3 class="cr-h3">' + I('warn') + 'Hardest questions</h3>' + (hard.length ? '<ol class="cr-hard">' + hard.map(q => '<li><span>' + esc(q) + '</span><b>' + qs[q] + ' wrong</b></li>').join('') + '</ol>' : '<p class="cr-p">Appears when students finish.</p>') +
            '<h3 class="cr-h3" style="margin-top:18px">' + I('spark') + 'What Luna made</h3><ul class="cr-secl">' + (pk.secs || []).map(x => '<li>' + I((SEC[x.k] || SEC.learn)[1]) + '<span><b>' + esc(x.ti || (SEC[x.k] || SEC.learn)[0]) + '</b><small>' + esc(secInfo(x)) + '</small></span></li>').join('') + '</ul>' +
            (h.ins ? '<details class="cr-det"><summary>Your instructions</summary><p>' + esc(h.ins) + '</p></details>' : '') +
            '<div class="cr-row" style="margin-top:14px"><button type="button" class="cr-btn" data-a="preview" data-c="' + esc(a.cid) + '" data-h="' + esc(a.hid) + '">' + I('play') + 'Try it as a student</button><button type="button" class="cr-btn danger" data-a="delHw" data-c="' + esc(a.cid) + '" data-h="' + esc(a.hid) + '">' + I('trash') + 'Delete</button></div></div></div>';
    };
    function rerender() { if (!EL || !VIEW) return; const f = V[VIEW.v], m = $('cr-main'); if (f && m) { const st = m.scrollTop; m.innerHTML = '<div class="cr-wrap">' + f(VIEW.a) + '</div>'; m.scrollTop = st; } }
    function liveClass(cid) {
        WATCH.push(watch('cls/' + cid + '/m', (m) => { CL.m = m; }));
        WATCH.push(watch('cls/' + cid + '/hw', (v) => { CL.hw = v || {}; rerender(); }));
        WATCH.push(watch('cls/' + cid + '/st', (v) => { CL.st = v || {}; rerender(); }));
        WATCH.push(watch('cls/' + cid + '/sub', (v) => { CL.sub = v || {}; rerender(); }));
    }
    A.tHw = (a) => liveClass(a.cid);
    A.tSt = (a) => liveClass(a.cid);
    const secInfo = (x) => x.k === 'cards' ? (x.words || []).length + ' words · say them to Luna' : x.k === 'mcq' || x.k === 'final' || x.k === 'fix' || x.k === 'open' ? (x.qs || []).length + ' questions' : x.k === 'order' ? (x.sents || []).length + ' sentences' :
        x.k === 'write' ? 'at least ' + (x.min || 80) + ' words' : x.k === 'speak' ? (x.qs || []).length + ' questions, spoken' : x.k === 'listen' ? (x.qs || []).length + ' questions · audio' : x.k === 'read' ? (x.qs || []).length + ' questions' : x.k === 'link' ? 'open the test, upload the result' : 'lesson';
    /* ---------- teacher: one student ---------- */
    V.tSt = (a) => {
        const s = CL.st[a.uid]; if (!s) return empty('user', 'Student not found', '');
        head(s.n, 'Joined ' + ago(s.t));
        const hws = hwList();
        return '<div class="cr-list">' + (hws.length ? hws.map(h => {
            const x = subOf(a.uid, h.id);
            if (!x) return '<div class="cr-sr"><div class="cr-srh"><span class="cr-kic">' + I(KIND(h.k)[2]) + '</span><b>' + esc(h.ti) + '</b><em>Not started</em></div></div>';
            return '<div class="cr-sr"><div class="cr-srh"><span class="cr-kic">' + I(KIND(h.k)[2]) + '</span><b>' + esc(h.ti) + '</b><em class="' + (x.done ? pctCls(x.pct) : 'wip') + '">' + (x.done ? x.pct + '%' : Math.round(x.prog || 0) + '% in progress') + '</em></div>' +
                '<div class="cr-srs"><span>' + I('clock') + fmtDur(x.dur) + '</span>' + (x.xp ? '<span>' + I('star') + x.xp + ' XP</span>' : '') + (x.att > 1 ? '<span>' + I('retry') + x.att + ' tries on the final test</span>' : '') + (x.lv ? '<span class="bad">' + I('warn') + 'left the app ' + x.lv + '×</span>' : '') + (x.ps ? '<span class="bad">' + I('warn') + 'pasted text ' + x.ps + '×</span>' : '') + (x.sc ? '<span>' + esc(x.sc) + '</span>' : '') + '</div>' +
                (x.secs ? '<div class="cr-secs">' + Object.keys(x.secs).map(i => { const r = x.secs[i]; return '<span class="cr-sp ' + pctCls(r.p) + '">' + esc(r.t || (SEC[r.k] || SEC.learn)[0]) + ' <b>' + (r.p == null ? '✓' : r.p + '%') + '</b></span>'; }).join('') + '</div>' : '') +
                (x.sum ? '<p class="cr-sum">' + I('spark') + esc(x.sum) + '</p>' : '') + (x.weak && x.weak.length ? '<div class="cr-chips">' + x.weak.map(w => '<span class="cr-chip warn">' + esc(w) + '</span>').join('') + '</div>' : '') +
                (x.mis && x.mis.length ? '<details class="cr-det"><summary>' + x.mis.length + ' mistakes</summary><ul class="cr-mis">' + x.mis.map(m => '<li><p>' + esc(m.q) + '</p><s>' + esc(m.y) + '</s><u>' + esc(m.ok) + '</u></li>').join('') + '</ul></details>' : '') +
                (x.wr ? '<details class="cr-det"><summary>Their writing</summary><p class="cr-pre">' + esc(x.wr) + '</p></details>' : '') + (x.sp ? '<details class="cr-det"><summary>What they said</summary><p class="cr-pre">' + esc(x.sp) + '</p></details>' : '') + '</div>';
        }).join('') : empty('file', 'No homework yet', '')) + '</div><div class="cr-row" style="margin-top:16px"><button type="button" class="cr-btn danger" data-a="kick" data-c="' + esc(a.cid) + '" data-u="' + esc(a.uid) + '">' + I('trash') + 'Remove from class</button></div>';
    };

    /* ---------- teacher: new homework (Luna builds it) ---------- */
    const CP = { files: [], pack: null, busy: false };
    V.compose = (a) => {
        head('New homework', CL.m ? CL.m.n : '');
        CP.files = CP.cid === a.cid ? CP.files : []; CP.cid = a.cid; CP.pack = null;
        return '<form class="cr-compose" data-f="compose"><div class="cr-card"><div class="cr-ask"><span class="cr-ric">' + I('spark') + '</span><div><b>Ask Luna to write it</b><small>Say in a few words what you want. Luna fills in the form.</small></div></div>' +
            '<div class="cr-row"><input class="cr-in" id="cr-idea" maxlength="300" placeholder="e.g. Present Perfect vs Past Simple, B1, with a speaking part" style="flex:1"><button type="button" class="cr-btn" data-a="idea">' + I('spark') + 'Write it</button></div></div>' +
            '<div class="cr-card"><p class="cr-lab">What kind of homework?</p><div class="cr-kinds" role="radiogroup">' + KINDS.map((k, i) => '<label class="cr-kind"><input type="radio" name="k" value="' + k[0] + '"' + (i === 0 ? ' checked' : '') + '><span>' + I(k[2]) + k[1] + '</span></label>').join('') + '</div>' +
            '<label class="cr-lab">Title<input class="cr-in" name="ti" required maxlength="100" placeholder="e.g. Present Perfect"></label>' +
            '<label class="cr-lab">What should students do? Tell Luna everything<textarea class="cr-ta" name="ins" rows="5" maxlength="6000" placeholder="Topic, rules, questions, pages of the book, the text of a task… Luna follows exactly what you write."></textarea></label>' +
            '<label class="cr-lab" id="cr-wl">Words <em>(one per line or separated by commas)</em><textarea class="cr-ta" name="w" rows="3" maxlength="1500" placeholder="improve, achieve, confident…"></textarea></label>' +
            '<label class="cr-lab">Link to a test or page <em>(optional)</em><input class="cr-in" name="url" type="url" maxlength="500" placeholder="https://…"></label>' +
            '<div class="cr-lab">Files: pictures, PDF, audio, text <em>(up to 8 MB each)</em><div class="cr-drop"><input type="file" id="cr-files" multiple accept="image/*,audio/*,application/pdf,text/plain,.txt,.mp3,.m4a,.wav,.ogg"><label for="cr-files" class="cr-btn">' + I('up') + 'Add files</label><div id="cr-fl" class="cr-fl"></div></div></div>' +
            '<div class="cr-row wrap"><label class="cr-lab half">Level<select class="cr-in" name="lv">' + LEVELS.map(l => '<option' + (CL.m && CL.m.l === l ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label><label class="cr-lab half">Due date <em>(optional)</em><input class="cr-in" type="date" name="due"></label></div></div>' +
            '<div id="cr-pv"></div><div class="cr-row end sticky"><button class="cr-btn pri big" type="submit" id="cr-build">' + I('spark') + 'Build it with Luna</button></div></form>';
    };
    A.compose = () => { paintFiles(); };
    function paintFiles() { const b = $('cr-fl'); if (!b) return; b.innerHTML = CP.files.map((f, i) => '<span class="cr-fc">' + I(/^image/.test(f.blob.type) ? 'img' : /^audio/.test(f.blob.type) ? 'audio' : 'file') + '<span>' + esc(f.name) + '<small>' + fmtSize(f.blob.size) + '</small></span><button type="button" data-a="rmFile" data-i="' + i + '" aria-label="Remove ' + esc(f.name) + '">' + I('x') + '</button></span>').join(''); }
    async function addFiles(list) {
        for (const f of Array.from(list || [])) {
            if (CP.files.length >= 8) { toast('Up to 8 files'); break; }
            let blob = f;
            if (/^image\//.test(f.type) && !/gif|svg/.test(f.type)) blob = await shrinkImage(f, 1800, .84);
            if (blob.size > MAXF) { toast(f.name + ' is too big (max 8 MB)'); continue; }
            CP.files.push({ name: f.name, blob });
        }
        paintFiles();
    }
    async function idea(btn) {
        const t = ($('cr-idea').value || '').trim(); if (t.length < 4) { toast('Write what you want first'); return; }
        if (!aiOk()) { toast('Luna needs the internet'); return; }
        busyBtn(btn, 'Writing…');
        const j = await ai('You are Luna, an expert English teacher helping another teacher. Turn their short idea into homework instructions for students. Reply JSON only: {"kind":"grammar|words|speaking|writing|listening|reading|mock|any","title":"max 8 words","level":"A1-C2","instructions":"clear, complete instructions for the homework: what to learn and practise, what the final task is (max 120 words)","words":["only for word homework: 6-15 words"]}', JSON.stringify({ idea: t, class_level: CL.m && CL.m.l }), { max: 700, temp: .5 });
        freeBtn(btn);
        if (!j) { toast('Luna could not answer. Try again'); return; }
        const f = EL.querySelector('form[data-f="compose"]'); if (!f) return;
        const k = KINDS.some(x => x[0] === j.kind) ? j.kind : 'any'; const r = f.querySelector('input[name="k"][value="' + k + '"]'); if (r) r.checked = true;
        if (j.title) f.ti.value = String(j.title).slice(0, 100); if (j.instructions) f.ins.value = String(j.instructions).slice(0, 6000);
        if (Array.isArray(j.words) && j.words.length) f.w.value = j.words.map(String).join(', ');
        if (LEVELS.indexOf(j.level) >= 0) f.lv.value = j.level;
    }
    const BUILD_SYS = `You are Luna, an expert English teacher inside the LunaRise app. A teacher gave homework. Turn it into ONE complete interactive homework that the app will run with every student, so that the student truly masters it.
Follow the teacher's instructions and materials EXACTLY: same topic, same words, same questions, same texts. Never change the topic. If the material is a test (a mock test, a worksheet, exam pages), use ITS questions and answers faithfully; if no answer key is given, solve it yourself carefully.
Use only these section types (in a sensible teaching order):
{"k":"learn","ti":"title","body":"a clear, friendly explanation for the student (rules, forms, when to use, tips), max 220 words, plain text with line breaks","ex":["example sentences"]}
{"k":"cards","ti":"title","words":[{"w":"word","pos":"noun|verb|adjective|adverb|phrase","def":"simple English","ex":"example sentence with the word"}]}  (word homework: flashcards, games and a spoken quiz where the student says each meaning aloud)
{"k":"mcq","ti":"title","qs":[{"q":"question or sentence with ___","o":["options"],"a":index,"why":"short explanation"}]}  (practice with feedback)
{"k":"fix","ti":"title","qs":[{"q":"a sentence with one mistake","a":"the corrected sentence","why":"short rule"}]}
{"k":"open","ti":"title","qs":[{"q":"a task the student answers in their own words (transform, complete, answer)","hint":"short","model":"a model answer"}]}
{"k":"order","ti":"title","sents":["correct sentences of 5-12 words for a word-order game"]}
{"k":"write","ti":"title","prompt":"the writing task","min":words,"ielts":true|false,"img":"file id if the task uses a picture from the teacher"}
{"k":"speak","ti":"title","qs":["speaking questions"],"sec":seconds per answer (30-120),"ielts":true|false}
{"k":"listen","ti":"title","file":"audio file id from the teacher","plays":2,"qs":[{"q":"","o":["options"],"a":index} or {"q":"gap question","ans":"answer/also accepted"}]}
{"k":"read","ti":"title","text":"the reading passage","qs":[{"q":"","o":["options"],"a":index} or {"q":"","ans":"answer"}]}
{"k":"link","ti":"title","url":"the teacher's link","note":"what to do there"}  (only when the teacher gave a link to an outside test or page)
{"k":"final","ti":"Final test","qs":[{"q":"","o":["options"],"a":index,"why":""}]}  (8-15 mixed questions on everything; the student needs 80%)
Rules by kind: grammar -> learn, 2 or 3 practice sections (mcq, fix, order, open) with 8-12 questions each, then final. words -> cards (with every word), then mcq or order, then final. speaking -> learn (useful phrases), speak. writing -> learn (structure, useful language, a model paragraph), write. listening -> listen (needs the audio file), then a short final if it helps. reading -> read (use the teacher's text, or write one at the right level if none was given), final optional. mock -> recreate the test faithfully as read/listen/mcq/write/speak sections; if only a link was given, use link. any -> choose what fits.
Write everything in English at the class level. Questions must have exactly one correct answer. Also write "intro": 2 warm, motivating sentences Luna says to the student, and "mins": estimated minutes.
Reply with JSON only: {"intro":"","mins":20,"secs":[...]}`;
    const s_ = (x, n) => String(x == null ? '' : x).slice(0, n);
    function cleanQ(q, kind) {
        if (!q || !q.q) return null;
        if (Array.isArray(q.o)) { const o = q.o.map(x => s_(x, 160)).filter(Boolean).slice(0, 6); const a = Math.round(+q.a); if (o.length < 2 || !(a >= 0 && a < o.length)) return null; return { q: s_(q.q, 500), o, a, why: s_(q.why, 300) }; }
        if (kind === 'fix' && q.a) return { q: s_(q.q, 400), a: s_(q.a, 400), why: s_(q.why, 300) };
        if (kind === 'open') return { q: s_(q.q, 500), hint: s_(q.hint, 200), model: s_(q.model, 500) };
        if (q.ans) return { q: s_(q.q, 400), ans: s_(q.ans, 200) };
        return null;
    }
    function cleanPack(j, inp) {
        const secs = [], audio = inp.files.filter(f => /^audio/.test(f.m)), imgs = inp.files.filter(f => /^image/.test(f.m));
        (Array.isArray(j && j.secs) ? j.secs : []).forEach(x => {
            if (!x || !SEC[x.k] || secs.length >= 14) return; const o = { k: x.k, ti: s_(x.ti, 80) };
            if (x.k === 'learn') { o.body = s_(x.body, 2500); o.ex = (x.ex || []).map(e => s_(e, 200)).slice(0, 8); if (o.body.length < 20) return; }
            else if (x.k === 'cards') { o.words = (x.words || []).filter(w => w && w.w).map(w => ({ w: s_(w.w, 30).trim(), pos: s_(w.pos, 16), def: s_(w.def, 120), ex: s_(w.ex, 160) })).slice(0, 20); if (o.words.length < 2) return; }
            else if (x.k === 'mcq' || x.k === 'final' || x.k === 'fix' || x.k === 'open') { o.qs = (x.qs || []).map(q => cleanQ(q, x.k)).filter(Boolean).slice(0, 20); if (o.qs.length < 2) return; }
            else if (x.k === 'order') { o.sents = (x.sents || []).map(e => s_(e, 120).trim()).filter(e => { const n = e.split(/\s+/).length; return n >= 3 && n <= 14; }).slice(0, 8); if (o.sents.length < 2) return; }
            else if (x.k === 'write') { o.prompt = s_(x.prompt, 1500); o.min = num(x.min, 30, 400, 120); o.ielts = !!x.ielts; const im = imgs.find(f => f.id === x.img) || (x.img ? imgs[0] : null); if (im) o.img = im.id; if (o.prompt.length < 10) return; }
            else if (x.k === 'speak') { o.qs = (x.qs || []).map(q => s_(typeof q === 'string' ? q : q && q.q, 300)).filter(Boolean).slice(0, 10); o.sec = num(x.sec, 20, 180, 60); o.ielts = !!x.ielts; if (!o.qs.length) return; }
            else if (x.k === 'listen') { const f = audio.find(a => a.id === x.file) || audio[0]; if (!f) return; o.file = f.id; o.plays = num(x.plays, 1, 3, 2); o.qs = (x.qs || []).map(q => cleanQ(q, 'listen')).filter(Boolean).slice(0, 20); if (!o.qs.length) return; }
            else if (x.k === 'read') { o.text = s_(x.text, 9000); o.qs = (x.qs || []).map(q => cleanQ(q, 'read')).filter(Boolean).slice(0, 20); if (o.text.length < 80 || !o.qs.length) return; }
            else if (x.k === 'link') { const u = s_(x.url || inp.url, 500); if (!/^https?:\/\//i.test(u)) return; o.url = u; o.note = s_(x.note, 300); }
            secs.push(o);
        });
        if (inp.url && !secs.some(x => x.k === 'link') && (inp.k === 'mock' || !secs.length)) secs.push({ k: 'link', ti: 'The test', url: inp.url, note: 'Open the test, do it, then upload a screenshot of your result.' });
        if (inp.k === 'words' && inp.words.length && !secs.some(x => x.k === 'cards')) secs.unshift({ k: 'cards', ti: 'Words with Luna', words: inp.words.map(w => ({ w, pos: '', def: '', ex: '' })) });
        if (!secs.length && inp.ins) secs.push({ k: 'learn', ti: inp.ti, body: inp.ins, ex: [] }, { k: 'open', ti: 'Your answers', qs: [{ q: inp.ins.slice(0, 500), hint: '', model: '' }] });
        return { intro: s_(j && j.intro, 300), mins: num(j && j.mins, 5, 180, 20), secs };
    }
    async function build(form, btn) {
        if (CP.busy) return;
        const k = (form.querySelector('input[name="k"]:checked') || {}).value || 'any';
        const inp = { k, ti: form.ti.value.trim(), ins: form.ins.value.trim(), url: form.url.value.trim(), lv: form.lv.value, due: form.due.value, words: form.w.value.split(/[\n,;]+/).map(x => x.trim()).filter(x => /^[A-Za-z][A-Za-z' -]{0,30}$/.test(x)).slice(0, 20), files: [] };
        if (!inp.ti) { toast('Give the homework a title'); form.ti.focus(); return; }
        if (!inp.ins && !inp.words.length && !inp.url && !CP.files.length) { toast('Tell Luna what to do, or add words, a link or a file'); form.ins.focus(); return; }
        if (k === 'words' && inp.words.length < 2) { toast('Add at least 2 words'); form.w.focus(); return; }
        if (k === 'listening' && !CP.files.some(f => /^audio/.test(f.blob.type))) { toast('Add the audio file for listening'); return; }
        CP.busy = true; const pv = $('cr-pv');
        try {
            await dbInit();
            /* 1 · the files go up first, so students can open them */
            busyBtn(btn, 'Uploading files…');
            for (let i = 0; i < CP.files.length; i++) { const f = CP.files[i]; if (!f.up) f.up = await uploadFile(CP.cid, f, (p) => { btn.innerHTML = '<i class="cr-spin"></i>Uploading ' + (i + 1) + '/' + CP.files.length + ' · ' + Math.round(p * 100) + '%'; }); inp.files.push(f.up); }
            /* 2 · Luna reads everything: text, PDFs, pictures, and the audio's words */
            busyBtn(btn, 'Luna is reading your materials…');
            const mats = [], images = [];
            for (const f of CP.files) {
                const t = f.blob.type || '';
                if (/^image/.test(t)) { images.push(await dataURL(await shrinkImage(f.blob, 1280, .8))); mats.push({ id: f.up.id, name: f.name, type: 'picture (attached below, in order)' }); }
                else if (/pdf/.test(t)) mats.push({ id: f.up.id, name: f.name, type: 'pdf', text: (await pdfText(f.blob)).slice(0, 30000) });
                else if (/^text/.test(t)) mats.push({ id: f.up.id, name: f.name, type: 'text', text: (await f.blob.text()).slice(0, 30000) });
                else if (/^audio/.test(t)) { btn.innerHTML = '<i class="cr-spin"></i>Luna is listening to ' + esc(f.name) + '…'; mats.push({ id: f.up.id, name: f.name, type: 'audio', transcript: (await whisper(f.blob, 'en', 'An English listening test.')).slice(0, 20000) }); }
            }
            busyBtn(btn, 'Luna is building the homework…');
            let j = null;
            if (aiOk()) j = await ai(BUILD_SYS, JSON.stringify({ kind: inp.k, title: inp.ti, level: inp.lv, instructions: inp.ins, words: inp.words, link: inp.url || null, materials: mats }), { max: 7000, temp: .35, ms: 150000, images, detail: 'high', models: ['gpt-4o', 'gpt-4o-mini'] });
            CP.pack = cleanPack(j, inp); CP.inp = inp;
            if (!j) toast('Luna is offline: a simple homework was made. You can build it again later');
            pv.innerHTML = previewHTML(CP.pack);
            pv.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
            freeBtn(btn, I('retry') + 'Build again');
        } catch (e) { console.warn('classroom build', e); freeBtn(btn); toast('Something went wrong. Check the internet and try again'); }
        CP.busy = false;
    }
    function previewHTML(pk) {
        return '<div class="cr-card cr-pvw"><div class="cr-ask"><span class="cr-ric">' + I('check') + '</span><div><b>Luna made ' + pk.secs.length + ' parts · about ' + pk.mins + ' min</b><small>Remove anything you don’t want, then publish.</small></div></div>' +
            (pk.intro ? '<p class="cr-sum">' + I('spark') + esc(pk.intro) + '</p>' : '') +
            '<ol class="cr-secl big">' + pk.secs.map((x, i) => '<li>' + I((SEC[x.k] || SEC.learn)[1]) + '<span><b>' + esc(x.ti || (SEC[x.k] || SEC.learn)[0]) + '</b><small>' + esc((SEC[x.k] || SEC.learn)[0] + ' · ' + secInfo(x)) + '</small>' + secPeek(x) + '</span><button type="button" class="cr-ib sm" data-a="rmSec" data-i="' + i + '" aria-label="Remove this part">' + I('trash') + '</button></li>').join('') + '</ol>' +
            '<div class="cr-row end"><button type="button" class="cr-btn gold big" data-a="publish">' + I('share') + 'Publish to the class</button></div></div>';
    }
    function secPeek(x) {
        const q = (x.qs || [])[0];
        let t = x.k === 'learn' ? x.body : x.k === 'cards' ? x.words.map(w => w.w).join(', ') : x.k === 'write' ? x.prompt : x.k === 'speak' ? x.qs[0] : x.k === 'read' ? x.text : x.k === 'order' ? x.sents[0] : x.k === 'link' ? x.url : q ? q.q : '';
        t = String(t || '').replace(/\*\*/g, '');
        return t ? '<em>' + esc(String(t).slice(0, 160)) + (String(t).length > 160 ? '…' : '') + '</em>' : '';
    }
    async function publish(btn) {
        if (!CP.pack || !CP.pack.secs.length) { toast('Build it first'); return; }
        busyBtn(btn, 'Publishing…');
        const inp = CP.inp, hid = newId();
        const hw = { ti: s_(inp.ti, 100), k: inp.k, ins: s_(inp.ins, 6000), lv: inp.lv, url: s_(inp.url, 500), due: s_(inp.due, 10), files: inp.files, pk: CP.pack, t: TS() };
        try { await put('cls/' + CP.cid + '/hw/' + hid, hw); CP.files = []; CP.pack = null; toast('✓ Published. Students see it now'); NAV.pop(); go('tClass', { cid: CP.cid, tab: 'hw' }, true); }
        catch (e) { freeBtn(btn); toast('Could not publish. Check the internet'); }
    }

    /* ===================== STUDENTS ===================== */
    V.sJoin = (a) => {
        head('Join a class', '');
        return '<div class="cr-narrow"><form class="cr-card" data-f="join"><span class="cr-ric big">' + I('cap') + '</span><h2 class="cr-h2" id="cr-jh">' + (a.cid ? 'Joining class ' + esc(a.cid) : 'Join your class') + '</h2><p class="cr-p" id="cr-jp">' + (a.cid ? 'Checking the class…' : 'Type the 6-letter code from your teacher, or open their link.') + '</p>' +
            '<label class="cr-lab">Class code<input class="cr-in code" name="c" required maxlength="6" value="' + esc(a.cid || '') + '" autocapitalize="characters" autocomplete="off" placeholder="ABC234"></label>' +
            '<label class="cr-lab">Your real first and last name<input class="cr-in" name="n" required maxlength="60" autocomplete="name" placeholder="e.g. Aziza Karimova" value="' + esc(String(U().name || '').replace(/^guest( learner)?$/i, '')) + '"></label>' +
            '<p class="cr-small">' + I('lock') + 'Your teacher sees this name with all your results. You cannot change it later, so write it correctly.</p>' +
            '<p class="cr-err" id="cr-err" role="alert"></p><div class="cr-row end"><button class="cr-btn pri" type="submit">' + I('check') + 'Join the class</button></div></form></div>';
    };
    A.sJoin = async (a) => {
        if (!a.cid) return;
        try { await dbInit(); const m = await get('cls/' + a.cid + '/m'); const h = $('cr-jh'), p = $('cr-jp'); if (!m) { if (p) p.textContent = 'This class was not found. Check the link or the code.'; return; } if (h) h.textContent = m.n; if (p) p.textContent = 'Teacher: ' + (m.tn || '') + (m.s ? ' · ' + m.s : '') + ' · level ' + (m.l || ''); }
        catch (e) { const p = $('cr-jp'); if (p) p.textContent = 'No connection. Check the internet.'; }
    };
    async function join(form, btn) {
        const cid = String(form.c.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), n = String(form.n.value || '').replace(/\s+/g, ' ').trim(), err = $('cr-err');
        if (!/^[A-Z2-9]{6}$/.test(cid)) { err.textContent = 'The class code has 6 letters and numbers.'; return; }
        if (!/^[\p{L}'’.-]{2,}( [\p{L}'’.-]{2,}){1,3}$/u.test(n)) { err.textContent = 'Write your real first and last name, like “Aziza Karimova”.'; return; }
        busyBtn(btn, 'Joining…');
        try {
            await dbInit();
            const m = await get('cls/' + cid + '/m'); if (!m) { err.textContent = 'This class was not found.'; freeBtn(btn); return; }
            if (m.o === DB.uid) { err.textContent = 'This is your own class: open it as the teacher.'; freeBtn(btn); return; }
            const ex = await get('cls/' + cid + '/st/' + DB.uid);
            if (!ex) await put('cls/' + cid + '/st/' + DB.uid, { n, t: TS() });
            const c = CR(); c.role = 'student'; c.joined[cid] = { cn: m.n, tn: m.tn || '', me: ex ? ex.n : n, t: Date.now() }; save();
            try { history.replaceState(history.state, '', location.pathname); } catch (e) { }
            NAV = []; go('sClass', { cid }, true); lunaSay('Welcome to ' + m.n + ', ' + (ex ? ex.n : n).split(' ')[0] + '! Let’s do your homework together.');
        } catch (e) { freeBtn(btn); err.textContent = 'Could not join. Check the internet and try again.'; }
    }
    V.sHome = () => {
        head('My classes', 'Homework from your teachers');
        const c = CR(), ids = Object.keys(c.joined);
        return '<div class="cr-bar"><div><h1 class="cr-h1 sm">Your classes</h1><p class="cr-p">Open a class to see your homework.</p></div><button type="button" class="cr-btn" data-a="asStudent">' + I('plus') + 'Join another</button></div>' +
            (ids.length ? '<div class="cr-grid">' + ids.map(id => { const x = c.joined[id]; return '<button type="button" class="cr-cls s" data-a="sOpen" data-c="' + esc(id) + '"><b>' + esc(x.cn) + '</b><small>' + esc(x.tn ? 'Teacher: ' + x.tn : 'Code ' + id) + '</small><span class="cr-cstat">' + I('user') + esc(x.me) + '</span></button>'; }).join('') + '</div>' : empty('cap', 'No classes yet', 'Open the link from your teacher.'));
    };
    const SC = { m: null, hw: {}, sub: {} };
    V.sClass = (a) => {
        const j = CR().joined[a.cid] || {};
        head(j.cn || 'Class', j.tn ? 'Teacher: ' + j.tn : '');
        return '<section class="cr-hero sm"><div class="cr-tea cr-hero-t"></div><div class="cr-hero-x"><h1 class="cr-h1 sm">Hi, ' + esc(String(j.me || '').split(' ')[0]) + '</h1><p class="cr-p">Luna helps you with every homework and checks it for your teacher.</p><div class="cr-row" id="cr-sxp"></div></div></section><div id="cr-shw"><p class="cr-think"><i class="cr-spin"></i>Loading homework…</p></div>';
    };
    A.sClass = async (a) => {
        try { await dbInit(); } catch (e) { $('cr-shw').innerHTML = empty('warn', 'No connection', 'Check the internet.'); return; }
        const rd = () => paintSClass(a.cid);
        WATCH.push(watch('cls/' + a.cid + '/m', (m) => { SC.m = m; if (m) head(m.n, 'Teacher: ' + (m.tn || '')); }));
        WATCH.push(watch('cls/' + a.cid + '/hw', (v) => { SC.hw = v || {}; rd(); }));
        WATCH.push(watch('cls/' + a.cid + '/sub/' + DB.uid, (v) => { SC.sub = v || {}; rd(); }));
        upd('cls/' + a.cid + '/st/' + DB.uid, { last: TS() }).catch(() => { });
    };
    function paintSClass(cid) {
        const box = $('cr-shw'); if (!box) return;
        const list = Object.keys(SC.hw).map(id => Object.assign({ id }, SC.hw[id])).sort((p, q) => (q.t || 0) - (p.t || 0));
        const todo = list.filter(h => !(SC.sub[h.id] || {}).done), done = list.filter(h => (SC.sub[h.id] || {}).done);
        const xp = done.reduce((p, h) => p + ((SC.sub[h.id] || {}).xp || 0), 0), x = $('cr-sxp');
        if (x) x.innerHTML = '<span class="cr-pill">' + I('check') + done.length + ' done</span><span class="cr-pill">' + I('clock') + todo.length + ' to do</span><span class="cr-pill gold">' + I('star') + xp + ' XP</span>';
        const card = (h) => { const s = SC.sub[h.id]; return '<button type="button" class="cr-hw' + (s && s.done ? ' done' : '') + '" data-a="play" data-c="' + esc(cid) + '" data-h="' + esc(h.id) + '"><span class="cr-kic">' + I(s && s.done ? 'check' : KIND(h.k)[2]) + '</span><span class="cr-hx"><b>' + esc(h.ti) + '</b><small>' + esc(KIND(h.k)[1]) + ' · about ' + ((h.pk || {}).mins || 15) + ' min' + (h.due ? ' · due ' + esc(h.due) : '') + '</small>' + (s && !s.done ? '<span class="cr-prog"><i style="width:' + (s.prog || 0) + '%"></i></span>' : '') + '</span><span class="cr-hn">' + (s && s.done ? '<b class="' + pctCls(s.pct) + '">' + s.pct + '%</b><small>+' + (s.xp || 0) + ' XP</small>' : '<b class="go">' + (s ? 'Continue' : 'Start') + '</b>') + '</span></button>'; };
        box.innerHTML = (todo.length ? '<h3 class="cr-h3">To do</h3><div class="cr-list">' + todo.map(card).join('') + '</div>' : '') + (done.length ? '<h3 class="cr-h3">Done</h3><div class="cr-list">' + done.map(card).join('') + '</div>' : '') + (!list.length ? empty('file', 'No homework yet', 'When your teacher adds homework, it appears here.') : '');
    }

    /* ===================== THE HOMEWORK PLAYER ===================== */
    const PL = { on: false };
    const progKey = (cid, hid) => cid + '_' + hid;
    V.sPlay = (a) => {
        head('Homework', '');
        return '<div id="cr-play"><p class="cr-think"><i class="cr-spin"></i>Opening the homework…</p></div>';
    };
    A.sPlay = async (a) => {
        try { await dbInit(); } catch (e) { $('cr-play').innerHTML = empty('warn', 'No connection', 'Check the internet.'); return; }
        const hw = a.preview ? CL.hw[a.hid] : await get('cls/' + a.cid + '/hw/' + a.hid);
        if (!hw || !hw.pk || !(hw.pk.secs || []).length) { $('cr-play').innerHTML = empty('file', 'Homework not found', 'It may have been deleted.'); return; }
        const c = CR(), k = progKey(a.cid, a.hid), old = a.preview ? null : c.prog[k], sub = a.preview ? null : await get('cls/' + a.cid + '/sub/' + DB.uid + '/' + a.hid).catch(() => null);
        Object.assign(PL, { on: true, cid: a.cid, hid: a.hid, hw, pk: hw.pk, preview: !!a.preview, i: 0, res: {}, mis: [], t0: Date.now(), dur: 0, lv: 0, ps: 0, att: 0, done: false, wr: '', sp: '', gain: 0, wbest: null, wtries: 0, pend: null });
        if (old && !(sub && sub.done)) Object.assign(PL, { i: old.i || 0, res: old.res || {}, mis: old.mis || [], dur: old.dur || 0, lv: old.lv || 0, ps: old.ps || 0, att: old.att || 0, wr: old.wr || '', sp: old.sp || '' });
        if (sub && sub.done) PL.again = true;
        head(hw.ti, KIND(hw.k)[1] + (a.preview ? ' · preview' : ''));
        D.addEventListener('visibilitychange', onPlayVis);
        if (PL.i === 0 && !Object.keys(PL.res).length) paintIntro(); else paintSec();
    };
    function onPlayVis() { if (!PL.on) return; if (D.hidden) { PL.lv++; if (PL.final && PL.finalOn) { PL.finalReset = true; } persist(); } else if (PL.finalReset) { PL.finalReset = false; toast('You left the final test: it starts again'); paintSec(); } }
    function leavePlayer() { PL.dur += (Date.now() - PL.t0) / 1000; PL.t0 = Date.now(); persist(true); PL.on = false; D.removeEventListener('visibilitychange', onPlayVis); }
    function persist(remote) {
        if (PL.preview) return;
        const c = CR(); const now = Date.now(); const dur = PL.dur + (now - PL.t0) / 1000;
        c.prog[progKey(PL.cid, PL.hid)] = { i: PL.i, res: PL.res, mis: PL.mis.slice(-40), dur, lv: PL.lv, ps: PL.ps, att: PL.att, wr: PL.wr, sp: PL.sp }; save();
        if (remote && !PL.again) {
            const n = PL.pk.secs.length, d = Object.keys(PL.res).length;
            upd('cls/' + PL.cid + '/sub/' + DB.uid + '/' + PL.hid, { n: (CR().joined[PL.cid] || {}).me || '', prog: Math.round(d / n * 100), pct: 0, dur: Math.round(dur), lv: PL.lv, ps: PL.ps, t: TS() }).catch(() => { });
        }
    }
    function paintIntro() {
        const pk = PL.pk, box = $('cr-play'); if (!box) return;
        box.innerHTML = '<section class="cr-hero"><div class="cr-tea cr-hero-t"></div><div class="cr-hero-x"><h1 class="cr-h1">' + esc(PL.hw.ti) + '</h1><p class="cr-p">' + esc(pk.intro || 'Your teacher gave you this homework. I’ll help you with every step.') + '</p>' +
            '<ol class="cr-steps">' + pk.secs.map(x => '<li>' + I((SEC[x.k] || SEC.learn)[1]) + esc(x.ti || (SEC[x.k] || SEC.learn)[0]) + '</li>').join('') + '</ol></div></section>' + filesHTML() +
            '<div class="cr-row end"><button type="button" class="cr-btn pri big" data-a="begin">' + I('play') + 'Start · about ' + pk.mins + ' min</button></div>';
        paint2(); lunaSay(pk.intro || 'Let’s do this homework together.');
    }
    function filesHTML() {
        const fs = (PL.hw.files || []); const link = PL.hw.url;
        if (!fs.length && !link) return '';
        return '<div class="cr-card"><h3 class="cr-h3">' + I('file') + 'From your teacher</h3><div class="cr-fl">' + fs.map(f => '<button type="button" class="cr-fc" data-a="openFile" data-f="' + esc(f.id) + '">' + I(/^image/.test(f.m) ? 'img' : /^audio/.test(f.m) ? 'audio' : 'file') + '<span>' + esc(f.n) + '<small>' + fmtSize(f.s || 0) + '</small></span></button>').join('') +
            (link ? '<a class="cr-fc" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + I('link') + '<span>Open the link<small>' + esc(link.replace(/^https?:\/\//, '').slice(0, 40)) + '</small></span></a>' : '') + '</div></div>';
    }
    function paint2() { const h = EL && EL.querySelector('#cr-play .cr-tea'); if (h) { if (!TEA && window.LRTeacher) { try { TEA = new LRTeacher(); } catch (e) { } } if (TEA && TEA.ok) { TEA.mount(h); } else h.classList.add('flat'); } }
    const mood = (m, ms) => { if (TEA) TEA.set(m, ms || 1600); };
    function secHead(x) {
        const n = PL.pk.secs.length, i = PL.i;
        return '<div class="cr-ph"><div class="cr-pbar">' + PL.pk.secs.map((s, k) => '<i class="' + (PL.res[k] ? 'ok' : k === i ? 'now' : '') + '"></i>').join('') + '</div>' +
            '<div class="cr-phx"><div class="cr-tea mini"></div><div><small>Part ' + (i + 1) + ' of ' + n + ' · ' + esc((SEC[x.k] || SEC.learn)[0]) + '</small><h2 class="cr-h2">' + esc(x.ti || (SEC[x.k] || SEC.learn)[0]) + '</h2></div></div></div>';
    }
    function paintSec() {
        const box = $('cr-play'); if (!box || !PL.on) return;
        if (PL.i >= PL.pk.secs.length) return finish();
        const x = PL.pk.secs[PL.i]; PL.final = x.k === 'final'; PL.finalOn = false;
        box.innerHTML = secHead(x) + '<div class="cr-sec" id="cr-sec">' + (R[x.k] ? R[x.k].html(x) : '') + '</div>';
        paint2(); if (R[x.k] && R[x.k].after) R[x.k].after(x);
        const m = $('cr-main'); if (m) m.scrollTop = 0;
    }
    function secDone(r) {
        const x = PL.pk.secs[PL.i];
        PL.res[PL.i] = Object.assign({ k: x.k, t: x.ti || (SEC[x.k] || SEC.learn)[0] }, r);
        PL.i++; persist(true);
        mood(r.p == null || r.p >= 80 ? 'happy' : 'idle');
        paintSec();
    }
    const addMis = (q, y, ok) => { PL.mis.push({ q: s_(q, 200), y: s_(y, 200), ok: s_(ok, 200) }); if (PL.mis.length > 60) PL.mis.shift(); };
    const R = {};
    const nextBtn = (t) => '<div class="cr-row end"><button type="button" class="cr-btn pri big" data-a="secNext">' + esc(t || 'Next part') + I('next') + '</button></div>';
    /* lesson */
    R.learn = {
        html: (x) => '<div class="cr-learn"><div class="cr-lbody">' + esc(x.body).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>').replace(/^/, '<p>') + '</p></div>' +
            (x.ex && x.ex.length ? '<div class="cr-exs"><b>Examples</b><ul>' + x.ex.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>' : '') +
            '<div class="cr-row"><button type="button" class="cr-btn" data-a="hear">' + I('vol') + 'Listen to Luna</button></div>' + '</div>' + nextBtn('I understand, next'),
        after: (x) => { PL.learnOk = 1; }
    };
    RUNS();
    function RUNS() {
        /* words: the Daily-words engine with the teacher's words (flashcards, games, spoken quiz) */
        R.cards = {
            html: (x) => '<div class="cr-card"><p class="cr-p">Learn your teacher’s ' + x.words.length + ' words with Luna: flashcards, games, a short check and a spoken quiz where you say each meaning aloud.</p><div class="cr-chips">' + x.words.map(w => '<span class="cr-chip">' + esc(w.w) + '</span>').join('') + '</div>' +
                '<div class="cr-row"><button type="button" class="cr-btn pri big" data-a="words">' + I('cam') + 'Start with Luna</button></div><p class="cr-small" id="cr-wstat">' + (window.LRDW ? '' : 'Words practice is not available in this version.') + '</p></div>' +
                (!window.LRDW || PL.preview ? nextBtn(PL.preview ? 'Skip (preview)' : 'Next part') : ''),
        };
        /* multiple choice: practice (with feedback, extra practice under 80%) and the final test (no answers until the end) */
        R.mcq = { html: (x) => '<div id="cr-q"></div>', after: (x) => quiz(x, false) };
        R.final = { html: (x) => '<p class="cr-note">' + I('lock') + 'No answers are shown until the end. Leaving the app restarts the test. You need 80%.</p><div id="cr-q"></div>', after: (x) => { PL.finalOn = true; PL.att++; quiz(x, true); } };
        R.fix = { html: (x) => '<p class="cr-note">Each sentence has one mistake. Write the whole sentence correctly.</p><div id="cr-q"></div>', after: (x) => fixRun(x) };
        R.open = {
            html: (x) => '<form data-f="open" class="cr-open">' + x.qs.map((q, i) => '<label class="cr-lab"><span class="cr-qn">' + (i + 1) + '</span>' + esc(q.q) + (q.hint ? '<em>' + esc(q.hint) + '</em>' : '') + '<textarea class="cr-ta" name="a' + i + '" rows="2" maxlength="800" data-nopaste="1"></textarea></label>').join('') +
                '<div class="cr-row end"><button class="cr-btn pri" type="submit">' + I('spark') + 'Check with Luna</button></div><div id="cr-ores"></div></form>'
        };
        R.order = { html: (x) => '<div id="cr-bd"></div>', after: (x) => { PL.bi = 0; buildPaint(x); } };
        R.write = {
            html: (x) => '<div class="cr-card"><p class="cr-task">' + esc(x.prompt).replace(/\n/g, '<br>') + '</p>' + (x.img ? '<div class="cr-img" id="cr-wimg"><i class="cr-spin"></i></div>' : '') + '<p class="cr-small">At least ' + x.min + ' words' + (x.ielts ? ' · checked like IELTS' : '') + '. Pasting is turned off: write it yourself.</p></div>' +
                '<textarea class="cr-ta big" id="cr-wt" maxlength="6000" data-nopaste="1" placeholder="Write here…">' + esc(PL.wr || '') + '</textarea><div class="cr-row"><span class="cr-wc" id="cr-wc">0 words</span><span style="flex:1"></span><button type="button" class="cr-btn pri" data-a="wcheck">' + I('spark') + 'Check with Luna</button></div><div id="cr-wres"></div>',
            after: (x) => { wc(); if (x.img) fileBlob(PL.cid, x.img).then(b => { const e = $('cr-wimg'); if (e && b) e.innerHTML = '<img alt="The picture for the task" src="' + URL.createObjectURL(b) + '">'; }).catch(() => { }); }
        };
        R.speak = { html: (x) => '<div id="cr-spk"></div>', after: (x) => { PL.si = 0; PL.ans = []; speakPaint(x); } };
        R.listen = { html: (x) => '<div class="cr-card cr-aud"><button type="button" class="cr-play" data-a="aplay" aria-label="Play the audio">' + I('play') + '</button><div class="cr-atrack"><i id="cr-apos"></i></div><span id="cr-aleft">' + x.plays + ' plays left</span></div><form data-f="qs" id="cr-qs"></form>', after: (x) => { PL.plays = x.plays; qsForm(x); } };
        R.read = { html: (x) => '<div class="cr-two read"><div class="cr-card cr-text">' + esc(x.text).replace(/\n{2,}/g, '</p><p>').replace(/^/, '<p>') + '</p></div><form data-f="qs" id="cr-qs"></form></div>', after: (x) => qsForm(x) };
        R.link = {
            html: (x) => '<div class="cr-card"><p class="cr-p">' + esc(x.note || 'Open the test, do it carefully, then come back.') + '</p><a class="cr-btn pri big" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer" data-a="linkOpen">' + I('link') + 'Open the test</a></div>' +
                '<div class="cr-card"><h3 class="cr-h3">' + I('img') + 'Upload a screenshot of your result</h3><p class="cr-p">Luna reads your score and mistakes from the picture and sends them to your teacher.</p><div class="cr-drop"><input type="file" id="cr-proof" accept="image/*"><label for="cr-proof" class="cr-btn">' + I('up') + 'Choose the screenshot</label></div><div id="cr-lres"></div></div>' +
                '<div class="cr-row end"><button type="button" class="cr-btn" data-a="linkSkip">I can’t upload it</button></div>'
        };
    }
    /* ---- quizzes ---- */
    function quiz(x, final) {
        const Q = { qs: shuf(x.qs.map((q, i) => Object.assign({ i }, q))), i: 0, ok: 0, wrong: [], final, x, extra: false };
        PL.Q = Q; qPaint();
    }
    function qPaint() {
        const Q = PL.Q, q = Q.qs[Q.i], box = $('cr-q'); if (!box || !q) return;
        box.innerHTML = '<div class="cr-qh"><span>' + (Q.extra ? 'Extra practice · ' : '') + 'Question ' + (Q.i + 1) + '/' + Q.qs.length + '</span>' + (Q.final ? '' : '<span>' + Q.ok + ' right</span>') + '</div><div class="cr-qbar"><i style="width:' + (Q.i / Q.qs.length * 100) + '%"></i></div>' +
            (q.o ? '<p class="cr-qq">' + esc(q.q).replace('___', '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>') + '</p><div class="cr-opts">' + q.o.map((o, i) => '<button type="button" class="cr-opt" data-a="qpick" data-i="' + i + '"><em>' + String.fromCharCode(65 + i) + '</em><span>' + esc(o) + '</span></button>').join('') + '</div>'
                : '<p class="cr-qq">' + esc(q.q) + '</p><form data-f="qgap" class="cr-row"><input class="cr-in" id="cr-gap" autocomplete="off" style="flex:1"><button class="cr-btn pri" type="submit">Check</button></form>') + '<div id="cr-qf"></div>';
    }
    function qAnswer(i, typed) {
        const Q = PL.Q, q = Q.qs[Q.i]; if (Q.lock) return; Q.lock = true;
        const ok = q.o ? i === q.a : gapOk(typed, q.ans), you = q.o ? q.o[i] : typed, right = q.o ? q.o[q.a] : String(q.ans).split('/')[0];
        if (ok) Q.ok++; else { Q.wrong.push(q); addMis(q.q, you, right); }
        mood(ok ? 'happy' : 'sad', 900);
        if (Q.final) { EL.querySelectorAll('#cr-q .cr-opt').forEach(b => b.disabled = true); setTimeout(() => { Q.lock = false; qNext(); }, 450); return; }
        EL.querySelectorAll('#cr-q .cr-opt').forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
        $('cr-qf').innerHTML = '<div class="cr-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? pick(['Right!', 'Yes, exactly!', 'Correct!', 'Perfect!']) : 'The answer is “' + esc(right) + '”.') + '</b> ' + esc(q.why || '') + '</div><div class="cr-row end"><button type="button" class="cr-btn pri" data-a="qnext">' + (Q.i >= Q.qs.length - 1 ? 'Finish' : 'Next') + I('next') + '</button></div>';
        Q.lock = false; Q.answered = true;
    }
    const gapOk = (t, ans) => String(ans || '').split('/').map(norm).filter(Boolean).some(a => a === norm(t));
    async function qNext() {
        const Q = PL.Q;
        if (Q.i < Q.qs.length - 1) { Q.i++; qPaint(); return; }
        const pct = Math.round(Q.ok / Q.qs.length * 100);
        if (Q.extra) {
            if (pct >= 80) { if (Q.after === 'final') { lunaSay('Good. Now the final test again.'); return paintSec(); } return secDone({ p: Q.firstPct, m: 1, ex: 1 }); }
            return extraRound(Q, 'Still a few mistakes. One more round, you are close!');
        }
        Q.firstPct = pct;
        if (Q.final) {
            if (pct >= 80) { PL.finalOn = false; PL.bestFinal = Math.max(PL.bestFinal || 0, pct); return secDone({ p: pct, m: 1, a: PL.att }); }
            PL.finalOn = false;
            $('cr-q').innerHTML = '<div class="cr-res"><p class="cr-big lo">' + pct + '%</p><p class="cr-p">You need 80%. Look at your mistakes, practise them with Luna, then take the test again.</p><ul class="cr-mis">' + Q.wrong.map(q => '<li><p>' + esc(q.q) + '</p><u>' + esc(q.o ? q.o[q.a] : q.ans) + '</u>' + (q.why ? '<small>' + esc(q.why) + '</small>' : '') + '</li>').join('') + '</ul><div class="cr-row end"><button type="button" class="cr-btn pri" data-a="retakeFinal">' + I('retry') + 'Practise and try again</button></div></div>';
            lunaSay('You got ' + pct + ' percent. Let’s practise the hard ones and try again. You can do it!'); return;
        }
        if (pct >= 80) return secDone({ p: pct, m: 1 });
        extraRound(Q, 'You got ' + pct + '%. Luna made extra practice on your mistakes: get 80% to go on.');
    }
    async function extraRound(Q, msg) {
        const box = $('cr-q'); box.innerHTML = '<p class="cr-think"><i class="cr-spin"></i>' + esc(msg) + '</p>';
        lunaSay(msg.replace(/%/g, ' percent'));
        let qs = null;
        if (aiOk()) {
            const j = await ai('You are Luna, an English teacher. The student got these questions wrong. Make 6 NEW multiple-choice questions that practise exactly the same rules or words (new sentences, not copies), at the same level. One correct answer each. Reply JSON only: {"qs":[{"q":"","o":["",""],"a":0,"why":"short"}]}', JSON.stringify({ topic: PL.hw.ti, wrong: Q.wrong.slice(0, 8).map(q => ({ q: q.q, right: q.o ? q.o[q.a] : q.ans })) }), { max: 1400, temp: .6 });
            if (j && Array.isArray(j.qs)) qs = j.qs.map(q => cleanQ(q, 'mcq')).filter(q => q && q.o).slice(0, 8);
        }
        if (!qs || qs.length < 3) qs = shuf(Q.wrong.concat(Q.wrong)).slice(0, Math.max(4, Q.wrong.length));
        Object.assign(Q, { qs: shuf(qs), i: 0, ok: 0, wrong: [], extra: true, final: false, lock: false });
        await sleep(400); qPaint();
    }
    /* ---- fix the mistakes ---- */
    function fixRun(x) { PL.F = { qs: x.qs.slice(), i: 0, ok: 0 }; fixPaint(); }
    function fixPaint() {
        const F = PL.F, q = F.qs[F.i], box = $('cr-q'); if (!box) return;
        box.innerHTML = '<div class="cr-qh"><span>Sentence ' + (F.i + 1) + '/' + F.qs.length + '</span><span>' + F.ok + ' right</span></div><div class="cr-qbar"><i style="width:' + (F.i / F.qs.length * 100) + '%"></i></div><p class="cr-qq wrongs">' + esc(q.q) + '</p>' +
            '<form data-f="fix"><textarea class="cr-ta" id="cr-fx" rows="2" maxlength="400" data-nopaste="1">' + esc(q.q) + '</textarea><div class="cr-row end"><button class="cr-btn pri" type="submit">Check</button></div></form><div id="cr-qf"></div>';
    }
    async function fixCheck(btn) {
        const F = PL.F, q = F.qs[F.i], t = ($('cr-fx').value || '').trim(); if (!t) return;
        let ok = norm(t) === norm(q.a), why = q.why;
        if (!ok && norm(t) !== norm(q.q) && aiOk()) { busyBtn(btn, 'Checking…'); const j = await ai('You check one corrected English sentence. Is the student\'s version fully correct and does it fix the mistake (other correct wordings are fine)? Reply JSON only: {"ok":true|false,"why":"max 18 words"}', JSON.stringify({ wrong: q.q, model: q.a, student: t }), { max: 120, temp: 0 }); freeBtn(btn); if (j) { ok = !!j.ok; if (j.why) why = j.why; } }
        if (ok) F.ok++; else addMis(q.q, t, q.a);
        mood(ok ? 'happy' : 'sad', 900);
        if (!EL || !$('cr-qf')) return;   // the learner left while it was being checked
        $('cr-qf').innerHTML = '<div class="cr-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correct!' : 'Correct version: “' + esc(q.a) + '”') + '</b> ' + esc(why || '') + '</div><div class="cr-row end"><button type="button" class="cr-btn pri" data-a="fixNext">' + (F.i >= F.qs.length - 1 ? 'Finish' : 'Next') + I('next') + '</button></div>';
        const fb = EL.querySelector('form[data-f="fix"] button'); if (fb) fb.disabled = true;
    }
    function fixNext() { const F = PL.F; if (F.i < F.qs.length - 1) { F.i++; fixPaint(); } else secDone({ p: Math.round(F.ok / F.qs.length * 100) }); }
    /* ---- build sentences ---- */
    const toks = (s) => String(s).replace(/\s+/g, ' ').trim().split(' ');
    function buildPaint(x) {
        const box = $('cr-bd'), s = x.sents[PL.bi]; if (!box) return; const tk = toks(s);
        let order = shuf(tk.map((t, i) => i)); if (order.every((v, i) => v === i) && tk.length > 2) order.reverse();
        PL.ba = []; PL.btries = 0; PL.bok = PL.bi === 0 ? 0 : PL.bok;
        box.innerHTML = '<div class="cr-qh"><span>Sentence ' + (PL.bi + 1) + '/' + x.sents.length + '</span></div><div class="cr-ans" id="cr-ba"></div><div class="cr-pool" id="cr-bp">' + order.map(i => '<button type="button" class="cr-tok" data-a="bt" data-i="' + i + '">' + esc(tk[i]) + '</button>').join('') + '</div><div id="cr-bf"></div>' +
            '<div class="cr-row end"><button type="button" class="cr-btn" data-a="bclear">' + I('retry') + 'Clear</button><button type="button" class="cr-btn pri" data-a="bcheck">Check' + I('check') + '</button></div>';
    }
    function buildAns() { const x = PL.pk.secs[PL.i], tk = toks(x.sents[PL.bi]); $('cr-ba').innerHTML = PL.ba.map((i, k) => '<button type="button" class="cr-tok" data-a="bu" data-k="' + k + '">' + esc(tk[i]) + '</button>').join(''); EL.querySelectorAll('#cr-bp .cr-tok').forEach(b => b.classList.toggle('used', PL.ba.indexOf(+b.dataset.i) >= 0)); }
    function buildCheck() {
        const x = PL.pk.secs[PL.i], s = x.sents[PL.bi], tk = toks(s), a = $('cr-ba');
        if (PL.ba.length < tk.length) { toast('Use all the words'); return; }
        const got = PL.ba.map(i => tk[i]).join(' ');
        if (norm(got) === norm(s)) { if (!PL.btries) PL.bok++; a.classList.add('ok'); mood('happy', 900); setTimeout(() => { if (PL.bi < x.sents.length - 1) { PL.bi++; buildPaint(x); } else secDone({ p: Math.round(PL.bok / x.sents.length * 100) }); }, 900); }
        else { PL.btries++; a.classList.add('no'); setTimeout(() => a.classList.remove('no'), 450); if (PL.btries === 1) addMis('Word order', got, s); if (PL.btries >= 2) $('cr-bf').innerHTML = '<div class="cr-fb no">The right order: <b>' + esc(s) + '</b></div>'; }
    }
    /* ---- questions on a text or audio ---- */
    function qsForm(x) {
        const f = $('cr-qs'); if (!f) return;
        f.innerHTML = x.qs.map((q, i) => '<fieldset class="cr-fq"><legend><span class="cr-qn">' + (i + 1) + '</span>' + esc(q.q) + '</legend>' + (q.o ? q.o.map((o, k) => '<label class="cr-ro"><input type="radio" name="q' + i + '" value="' + k + '"><span>' + esc(o) + '</span></label>').join('') : '<input class="cr-in" name="q' + i + '" autocomplete="off">') + '</fieldset>').join('') +
            '<div class="cr-row end"><button class="cr-btn pri" type="submit">' + I('check') + 'Check my answers</button></div><div id="cr-qres"></div>';
    }
    function qsCheck(form) {
        const x = PL.pk.secs[PL.i]; let ok = 0; const rows = [];
        x.qs.forEach((q, i) => {
            const v = q.o ? (form.querySelector('input[name="q' + i + '"]:checked') || {}).value : (form['q' + i] || {}).value;
            const good = q.o ? +v === q.a : gapOk(v, q.ans), right = q.o ? q.o[q.a] : String(q.ans).split('/')[0], you = q.o ? (v == null ? '(no answer)' : q.o[+v]) : (v || '(no answer)');
            if (good) ok++; else { addMis(q.q, you, right); rows.push('<li><p>' + esc(q.q) + '</p><s>' + esc(you) + '</s><u>' + esc(right) + '</u></li>'); }
            const fs = form.querySelectorAll('.cr-fq')[i]; if (fs) fs.classList.add(good ? 'ok' : 'no');
        });
        const p = Math.round(ok / x.qs.length * 100);
        form.querySelectorAll('input,button[type=submit]').forEach(e => e.disabled = true); stopAudio();
        $('cr-qres').innerHTML = '<div class="cr-res"><p class="cr-big ' + pctCls(p) + '">' + ok + '/' + x.qs.length + '</p>' + (rows.length ? '<ul class="cr-mis">' + rows.join('') + '</ul>' : '<p class="cr-p">Every answer is right!</p>') + '</div>' + nextBtn();
        PL.pend = { p }; mood(p >= 70 ? 'happy' : 'sad');
        lunaSay(p >= 80 ? 'Great work! ' + ok + ' out of ' + x.qs.length + '.' : 'You got ' + ok + ' out of ' + x.qs.length + '. Look at the right answers carefully.');
    }
    /* ---- audio for listening ---- */
    const AU = { el: null, raf: 0 };
    function stopAudio() { if (AU.el) { try { AU.el.pause(); } catch (e) { } } cancelAnimationFrame(AU.raf); }
    async function aplay(btn) {
        const x = PL.pk.secs[PL.i];
        if (AU.el && !AU.el.paused) { AU.el.pause(); btn.innerHTML = I('play'); return; }
        if (AU.el && AU.el.dataset.f === x.file && AU.el.currentTime > 0 && !AU.el.ended) { AU.el.play(); btn.innerHTML = I('pause'); cancelAnimationFrame(AU.raf); const g = () => { if (!AU.el || AU.el.paused) { AU.raf = 0; return; } const e = $('cr-apos'); if (e && AU.el.duration) e.style.width = (AU.el.currentTime / AU.el.duration * 100) + '%'; AU.raf = requestAnimationFrame(g); }; g(); return; }
        if (PL.plays <= 0) { toast('No plays left'); return; }
        btn.disabled = true;
        const b = await fileBlob(PL.cid, x.file).catch(() => null); btn.disabled = false;
        if (!b) { toast('Could not open the audio'); return; }
        if (!AU.el || AU.el.dataset.f !== x.file) { AU.el = new Audio(URL.createObjectURL(b)); AU.el.dataset.f = x.file; }
        PL.plays--; $('cr-aleft').textContent = PL.plays + (PL.plays === 1 ? ' play left' : ' plays left');
        AU.el.currentTime = 0; AU.el.play().catch(() => { }); btn.innerHTML = I('pause');
        AU.el.onended = () => { btn.innerHTML = I('play'); cancelAnimationFrame(AU.raf); };
        cancelAnimationFrame(AU.raf);   // one progress loop at a time
        const f = () => { if (!AU.el || AU.el.paused) { AU.raf = 0; return; } const e = $('cr-apos'); if (e && AU.el.duration) e.style.width = (AU.el.currentTime / AU.el.duration * 100) + '%'; AU.raf = requestAnimationFrame(f); }; f();
    }
    /* ---- writing ---- */
    function wc() { const t = ($('cr-wt') || {}).value || '', n = (t.trim().match(/[A-Za-z’']+/g) || []).length, x = PL.pk.secs[PL.i], e = $('cr-wc'); if (e) { e.textContent = n + ' words' + (x && x.min ? ' / ' + x.min : ''); e.classList.toggle('ok', !!x && n >= x.min); } return n; }
    async function wcheck(btn) {
        const x = PL.pk.secs[PL.i], t = ($('cr-wt').value || '').trim(), n = wc(), out = $('cr-wres');
        if (n < Math.max(20, Math.round(x.min * .8))) { toast('Write at least ' + x.min + ' words'); return; }
        if (!aiOk()) { out.innerHTML = '<p class="cr-err">Luna needs the internet to check writing.</p>'; return; }
        busyBtn(btn, 'Luna is reading…'); PL.wr = t; persist();
        const images = []; if (x.img) { try { const b = await fileBlob(PL.cid, x.img); if (b) images.push(await dataURL(await shrinkImage(b, 1024, .8))); } catch (e) { } }
        const sys = 'You are Luna, an exact but kind English writing examiner. Check the student\'s writing for this task' + (x.ielts ? ' like an IELTS examiner (band 0-9 for Task Response/Achievement, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy)' : '') + '. Find every real mistake. ' +
            'Reply JSON only: {"score":0-10,' + (x.ielts ? '"band":0-9,"crit":{"TR":0-9,"CC":0-9,"LR":0-9,"GRA":0-9},' : '') + '"mistakes":[{"wrong":"exact words","right":"correction","why":"max 16 words"}],"good":"one specific strength","improve":"the most important thing to improve","better":"the text improved to a higher level","weak":["2-3 short weak points, e.g. articles, linking words"],"say":"2 short warm spoken sentences"}';
        const j = await ai(sys, JSON.stringify({ task: x.prompt, min_words: x.min, level: PL.hw.lv, text: t.slice(0, 6000) }), { max: 2200, temp: .25, images, models: ['gpt-4o-mini', 'gpt-4o'] });
        freeBtn(btn, I('retry') + 'Check again');
        if (!j || j.score == null) { out.innerHTML = '<p class="cr-err">Luna could not check it right now. Try again.</p>'; return; }
        const p = x.ielts && j.band != null ? Math.round(num(j.band, 0, 9, 0) / 9 * 100) : Math.round(num(j.score, 0, 10, 0) * 10);
        (j.mistakes || []).slice(0, 12).forEach(m => addMis('Writing', m.wrong, m.right));
        const best = PL.wbest && PL.wbest.p > p ? PL.wbest : { p, sc: x.ielts && j.band != null ? 'Writing band ' + num(j.band, 0, 9, 0) : 'Writing ' + num(j.score, 0, 10, 0) + '/10', weak: j.weak };
        PL.wbest = best; PL.wtries = (PL.wtries || 0) + 1;
        out.innerHTML = '<div class="cr-res"><div class="cr-score"><b class="' + pctCls(p) + '">' + (x.ielts && j.band != null ? 'Band ' + esc(j.band) : esc(j.score) + '/10') + '</b>' + (j.crit ? '<span>' + ['TR', 'CC', 'LR', 'GRA'].map(k => k + ' ' + esc(j.crit[k])).join(' · ') + '</span>' : '') + '</div>' +
            (j.good ? '<p class="cr-fb ok">' + esc(j.good) + '</p>' : '') + (j.improve ? '<p class="cr-fb no">' + esc(j.improve) + '</p>' : '') +
            ((j.mistakes || []).length ? '<ul class="cr-mis">' + j.mistakes.slice(0, 12).map(m => '<li><s>' + esc(m.wrong) + '</s><u>' + esc(m.right) + '</u><small>' + esc(m.why || '') + '</small></li>').join('') + '</ul>' : '') +
            (j.better ? '<details class="cr-det"><summary>A stronger version</summary><p class="cr-pre">' + esc(j.better) + '</p></details>' : '') + '</div>' +
            '<div class="cr-row end">' + (PL.wtries < 3 ? '<button type="button" class="cr-btn" data-a="wedit">' + I('write') + 'Improve and check again</button>' : '') + '<button type="button" class="cr-btn pri" data-a="wdone">Finish writing' + I('next') + '</button></div>';
        if (j.say) lunaSay(j.say); mood(p >= 65 ? 'happy' : 'idle');
    }
    /* ---- speaking: one question at a time, recorded, then Luna marks all answers ---- */
    const RC = { rec: null, mic: null, ch: [], t0: 0, tm: 0 };
    function stopRec() { clearInterval(RC.tm); if (RC.rec) { try { RC.rec.onstop = null; RC.rec.stop(); } catch (e) { } RC.rec = null; } if (RC.mic) { try { RC.mic.getTracks().forEach(t => t.stop()); } catch (e) { } RC.mic = null; } }
    function speakPaint(x) {
        const box = $('cr-spk'); if (!box) return; const i = PL.si, q = x.qs[i];
        if (i >= x.qs.length) { box.innerHTML = '<div class="cr-card"><p class="cr-p">All ' + x.qs.length + ' answers are recorded.</p><ul class="cr-heard">' + PL.ans.map((a, k) => '<li><b>' + esc(x.qs[k]) + '</b><span>“' + esc(a.t || '…') + '”</span></li>').join('') + '</ul><div class="cr-row end"><button type="button" class="cr-btn pri big" data-a="spGrade">' + I('spark') + 'Get Luna’s feedback</button></div><div id="cr-sres"></div></div>'; return; }
        box.innerHTML = '<div class="cr-qh"><span>Question ' + (i + 1) + '/' + x.qs.length + '</span><span>about ' + x.sec + ' s</span></div><div class="cr-qbar"><i style="width:' + (i / x.qs.length * 100) + '%"></i></div><p class="cr-qq">' + esc(q) + '</p>' +
            '<div class="cr-mic"><button type="button" class="cr-micb" data-a="rec" aria-label="Start speaking">' + I('speak') + '</button><p id="cr-mst">Tap the microphone and answer out loud</p><p class="cr-mt" id="cr-mt">0:00</p></div>' +
            '<div class="cr-row"><button type="button" class="cr-btn" data-a="hearQ">' + I('vol') + 'Hear the question</button></div>';
        lunaSay(q);
    }
    async function rec(btn) {
        const x = PL.pk.secs[PL.i];
        if (RC.rec) return recStop(x);
        if (RC.starting) return;   // a second tap while the phone asks for the microphone
        RC.starting = true;
        try { RC.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { RC.starting = false; toast('🎙 Allow the microphone to answer'); return; }
        RC.starting = false;
        const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
        try { RC.rec = new MediaRecorder(RC.mic, mime ? { mimeType: mime } : undefined); } catch (e) { stopRec(); toast('Recording is not supported here'); return; }
        RC.ch = []; RC.rec.ondataavailable = (e) => { if (e.data && e.data.size) RC.ch.push(e.data); }; RC.rec.start(400); RC.t0 = Date.now();
        btn.classList.add('on'); btn.innerHTML = I('pause'); $('cr-mst').textContent = 'Luna is listening… tap again when you finish';
        RC.tm = setInterval(() => { const s = Math.floor((Date.now() - RC.t0) / 1000), e = $('cr-mt'); if (e) e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' / ' + x.sec + ' s'; if (s > x.sec + 60) recStop(x); }, 300);
    }
    async function recStop(x) {
        const r = RC.rec; if (!r) return; RC.rec = null; clearInterval(RC.tm);
        const dur = Math.round((Date.now() - RC.t0) / 1000);
        const blob = await new Promise(res => { r.onstop = () => res(new Blob(RC.ch, { type: r.mimeType || 'audio/webm' })); try { r.stop(); } catch (e) { res(new Blob(RC.ch)); } });
        stopRec(); const st = $('cr-mst'); if (st) st.innerHTML = '<i class="cr-spin"></i>Luna is writing down what you said…';
        if (dur < 3) { speakPaint(x); const s2 = $('cr-mst'); if (s2) s2.textContent = 'Too short. Tap and answer again.'; return; }
        const t = await whisper(blob, 'en', 'An English learner answering a speaking question.');
        if (!t) { if (st) st.textContent = 'Luna could not hear words. Check the microphone and try again.'; const b = EL.querySelector('.cr-micb'); if (b) { b.classList.remove('on'); b.innerHTML = I('speak'); } return; }
        PL.ans[PL.si] = { t, d: dur }; PL.si++; speakPaint(x);
    }
    async function spGrade(btn) {
        const x = PL.pk.secs[PL.i], out = $('cr-sres');
        if (!aiOk()) { out.innerHTML = '<p class="cr-err">Luna needs the internet.</p>'; return; }
        busyBtn(btn, 'Luna is listening to your answers…');
        const sys = 'You are Luna, a warm but exact ' + (x.ielts ? 'IELTS speaking examiner' : 'English speaking teacher') + '. Judge the student\'s spoken answers (speech-to-text transcripts with durations). Mark fluency and coherence, vocabulary, grammar, and pronunciation as far as a transcript shows. Ignore missing punctuation. ' +
            'Reply JSON only: {"score":0-10,' + (x.ielts ? '"band":0-9,' : '') + '"crit":{"fluency":0-9,"vocabulary":0-9,"grammar":0-9,"pronunciation":0-9},"mistakes":[{"wrong":"words said","right":"better","why":"max 16 words"}],"good":"one strength","improve":"the most important tip","better":"one answer said at a higher level","weak":["2-3 short weak points"],"say":"2 short warm spoken sentences"}';
        const j = await ai(sys, JSON.stringify({ level: PL.hw.lv, target_seconds: x.sec, answers: x.qs.map((q, i) => ({ q, said: (PL.ans[i] || {}).t || '', seconds: (PL.ans[i] || {}).d || 0 })) }), { max: 1800, temp: .3 });
        freeBtn(btn, I('retry') + 'Again');
        if (!j || j.score == null) { out.innerHTML = '<p class="cr-err">Luna could not check it right now. Try again.</p>'; return; }
        const p = x.ielts && j.band != null ? Math.round(num(j.band, 0, 9, 0) / 9 * 100) : Math.round(num(j.score, 0, 10, 0) * 10);
        (j.mistakes || []).slice(0, 10).forEach(m => addMis('Speaking', m.wrong, m.right));
        PL.sp = PL.ans.map((a, i) => x.qs[i] + ' — ' + (a.t || '')).join('\n').slice(0, 4000);
        out.innerHTML = '<div class="cr-res"><div class="cr-score"><b class="' + pctCls(p) + '">' + (x.ielts && j.band != null ? 'Band ' + esc(j.band) : esc(j.score) + '/10') + '</b>' + (j.crit ? '<span>' + Object.keys(j.crit).map(k => esc(k) + ' ' + esc(j.crit[k])).join(' · ') + '</span>' : '') + '</div>' +
            (j.good ? '<p class="cr-fb ok">' + esc(j.good) + '</p>' : '') + (j.improve ? '<p class="cr-fb no">' + esc(j.improve) + '</p>' : '') +
            ((j.mistakes || []).length ? '<ul class="cr-mis">' + j.mistakes.slice(0, 10).map(m => '<li><s>' + esc(m.wrong) + '</s><u>' + esc(m.right) + '</u><small>' + esc(m.why || '') + '</small></li>').join('') + '</ul>' : '') +
            (j.better ? '<details class="cr-det"><summary>Say it at a higher level</summary><p class="cr-pre">' + esc(j.better) + '</p></details>' : '') + '</div>' + nextBtn('Finish speaking');
        PL.pend = { p, sc: x.ielts && j.band != null ? 'Speaking band ' + j.band : 'Speaking ' + j.score + '/10', weak: j.weak };
        if (j.say) lunaSay(j.say); mood(p >= 65 ? 'happy' : 'idle');
    }
    /* ---- open answers ---- */
    async function openCheck(form) {
        const x = PL.pk.secs[PL.i], out = $('cr-ores'), btn = form.querySelector('button[type=submit]');
        const ans = x.qs.map((q, i) => String((form['a' + i] || {}).value || '').trim());
        if (ans.filter(Boolean).length < Math.ceil(x.qs.length * .7)) { toast('Answer the questions first'); return; }
        if (!aiOk()) { out.innerHTML = '<p class="cr-err">Luna needs the internet to check these.</p>'; return; }
        busyBtn(btn, 'Luna is checking…');
        const j = await ai('You are Luna, an exact but kind English teacher. Mark each answer 0-10 for correctness and language, give a correction when needed. Reply JSON only: {"items":[{"score":0-10,"ok":true|false,"better":"corrected or model answer","why":"max 16 words"}],"weak":["2-3 short weak points"],"say":"one short warm sentence"}', JSON.stringify({ topic: PL.hw.ti, level: PL.hw.lv, qa: x.qs.map((q, i) => ({ task: q.q, model: q.model, answer: ans[i] })) }), { max: 1800, temp: .2 });
        freeBtn(btn, I('retry') + 'Check again');
        if (!j || !Array.isArray(j.items)) { out.innerHTML = '<p class="cr-err">Luna could not check it right now. Try again.</p>'; return; }
        let sum = 0; const rows = x.qs.map((q, i) => { const r = j.items[i] || {}; const sc = num(r.score, 0, 10, 0); sum += sc; if (!r.ok) addMis(q.q, ans[i], r.better || q.model); return '<li class="' + (r.ok ? 'ok' : 'no') + '"><p>' + esc(q.q) + '</p><s>' + esc(ans[i] || '(no answer)') + '</s>' + (r.ok ? '' : '<u>' + esc(r.better || '') + '</u>') + '<small>' + sc + '/10 · ' + esc(r.why || '') + '</small></li>'; });
        const p = Math.round(sum / x.qs.length * 10);
        out.innerHTML = '<div class="cr-res"><p class="cr-big ' + pctCls(p) + '">' + p + '%</p><ul class="cr-mis">' + rows.join('') + '</ul></div>' + nextBtn();
        PL.pend = { p, weak: j.weak }; if (j.say) lunaSay(j.say); mood(p >= 70 ? 'happy' : 'sad');
        form.querySelectorAll('textarea').forEach(t => t.readOnly = true);
    }
    /* ---- outside test: the screenshot is read by Luna ---- */
    async function proof(file) {
        const out = $('cr-lres'); if (!file || !/^image/.test(file.type)) return;
        out.innerHTML = '<p class="cr-think"><i class="cr-spin"></i>Luna is reading your result…</p>';
        const img = await dataURL(await shrinkImage(file, 1400, .85));
        const j = aiOk() ? await ai('You read a screenshot of an English test result. Find the score. Reply JSON only: {"found":true|false,"score_text":"e.g. 32/40 or Band 6.5","pct":0-100,"mistakes":["short descriptions of wrong answers or weak parts you can see"],"note":"one sentence"}', JSON.stringify({ test: PL.hw.ti }), { max: 600, temp: 0, images: [img], detail: 'high' }) : null;
        if (!j || !j.found) { out.innerHTML = '<p class="cr-err">Luna could not find a score in this picture. Try a clearer screenshot of the result page.</p>'; return; }
        (j.mistakes || []).slice(0, 8).forEach(m => addMis('Outside test', m, ''));
        PL.pend = { p: Math.round(num(j.pct, 0, 100, 0)), sc: s_(j.score_text, 30), weak: (j.mistakes || []).slice(0, 3) };
        out.innerHTML = '<div class="cr-res"><p class="cr-big ' + pctCls(PL.pend.p) + '">' + esc(j.score_text || PL.pend.p + '%') + '</p><p class="cr-p">' + esc(j.note || '') + '</p></div>' + nextBtn();
        lunaSay('I can see your result: ' + (j.score_text || PL.pend.p + ' percent') + '. Well done for finishing the test.');
    }

    /* ---- the end: score, XP, Luna's summary for the teacher ---- */
    async function finish() {
        const box = $('cr-play'); PL.done = true;
        const rs = Object.keys(PL.res).map(k => PL.res[k]), scored = rs.filter(r => r.p != null);
        const pct = scored.length ? Math.round(scored.reduce((p, r) => p + r.p, 0) / scored.length) : 100;
        const mastery = rs.every(r => r.p == null || r.p >= 70 || r.m);
        const xp = Math.round(pct / 100 * 80) + (mastery ? 20 : 0);
        PL.dur += (Date.now() - PL.t0) / 1000; PL.t0 = Date.now();
        box.innerHTML = '<div class="cr-res big"><div class="cr-tea cr-end-t"></div><p class="cr-think"><i class="cr-spin"></i>Luna is writing your summary…</p></div>'; paint2(); mood('happy', 4000);
        let sum = null;
        if (aiOk()) sum = await ai('You are Luna, a warm English teacher. Summarise one student\'s homework for their teacher and encourage the student. Reply JSON only: {"sum":"2 sentences for the teacher: how it went and what was hard","weak":["max 4 short weak points"],"good":"one thing the student did well","cheer":"2 short warm motivating sentences to the student"}', JSON.stringify({ homework: PL.hw.ti, kind: PL.hw.k, score: pct, parts: rs.map(r => ({ part: r.t, pct: r.p, score: r.sc })), mistakes: PL.mis.slice(-20) }), { max: 600, temp: .5 });
        const weak = (sum && Array.isArray(sum.weak) ? sum.weak : []).concat(...rs.map(r => r.weak || [])).map(w => s_(w, 60)).filter(Boolean).filter((w, i, a) => a.indexOf(w) === i).slice(0, 5);
        const scText = rs.filter(r => r.sc).map(r => r.sc).join(' · ').slice(0, 120);
        const secs = {}; rs.forEach((r, i) => { secs[i] = { k: r.k, t: s_(r.t, 60), p: r.p == null ? null : r.p }; });
        const first = !PL.again && !PL.preview;
        if (!PL.preview) {
            const c = CR(), pk = progKey(PL.cid, PL.hid);
            const paid = c.paid[pk]; const gain = paid ? 0 : xp; PL.gain = gain;
            if (gain) { try { const u = U(); u.gamePts = (u.gamePts || 0) + gain; } catch (e) { } c.paid[pk] = xp; }
            delete c.prog[pk]; save();
            if (first || !paid) {
                try {
                    await putOrQueue('cls/' + PL.cid + '/sub/' + DB.uid + '/' + PL.hid, { n: (c.joined[PL.cid] || {}).me || '', done: 1, pct, prog: 100, xp, sc: scText, secs, weak, sum: s_(sum && sum.sum, 500), mis: PL.mis.slice(-20), dur: Math.round(PL.dur), lv: PL.lv, ps: PL.ps, att: PL.att, wr: s_(PL.wr, 6000), sp: s_(PL.sp, 4000), t: TS() });
                } catch (e) { toast('Saved on this phone. It will reach your teacher when you are online'); }
            }
        }
        PL.on = false; D.removeEventListener('visibilitychange', onPlayVis);
        const cheer = (sum && sum.cheer) || (pct >= 85 ? 'Excellent work! Your teacher will be proud.' : pct >= 60 ? 'Good job. A little more practice and you will master it.' : 'You finished, and that matters. Let’s keep practising together.');
        box.innerHTML = '<div class="cr-res big"><div class="cr-tea cr-end-t"></div><p class="cr-big ' + pctCls(pct) + '">' + pct + '%</p><h2 class="cr-h2">' + (pct >= 85 ? 'Brilliant!' : pct >= 60 ? 'Well done!' : 'Homework finished') + '</h2><p class="cr-p">' + esc(cheer) + '</p>' +
            '<div class="cr-row center"><span class="cr-pill gold">' + I('star') + '+' + (PL.preview ? 0 : PL.gain || 0) + ' XP</span><span class="cr-pill">' + I('clock') + fmtDur(PL.dur) + '</span>' + (mastery ? '<span class="cr-pill ok">' + I('check') + 'Mastered</span>' : '') + '</div>' +
            '<div class="cr-secs">' + rs.map(r => '<span class="cr-sp ' + pctCls(r.p) + '">' + esc(r.t) + ' <b>' + (r.p == null ? '✓' : r.p + '%') + '</b></span>').join('') + '</div>' +
            (weak.length ? '<p class="cr-small">Practise next: ' + weak.map(esc).join(', ') + '</p>' : '') + (PL.preview ? '<p class="cr-note">This was a preview: nothing was saved.</p>' : '<p class="cr-small">' + I('check') + 'Your teacher can see your result now.</p>') +
            '<div class="cr-row center"><button type="button" class="cr-btn pri big" data-a="back">' + I('check') + 'Done</button></div></div>';
        paint2(); mood('laugh', 1800); lunaSay(cheer);
        try { if (pct >= 80) triggerConfetti(); } catch (e) { }
    }

    /* ===================== TAPS ===================== */
    async function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b || !EL || !EL.contains(b)) return;
        const a = b.dataset.a, c = CR();
        switch (a) {
            case 'back': back(); break;
            case 'mclose': modal(''); break;
            case 'asTeacher': c.role = 'teacher'; save(); if (c.tch) go('tHome'); else go('tSign'); break;
            case 'asStudent': c.role = 'student'; save(); go('sJoin', {}); break;
            case 'google': {
                const err = $('cr-err'); busyBtn(b, 'Choose your Google account…');
                try {
                    await dbInit(); const m = await googleIn();
                    if (!m || !m.google) throw { code: 'nogoogle' };
                    const p = await get('tch/' + m.uid + '/p');
                    if (p && p.n) { c.tch = { uid: m.uid, email: m.email, n: p.n, s: p.s || '' }; c.role = 'teacher'; save(); NAV = []; go('tHome', {}, true); }
                    else { freeBtn(b); go('tProfile', { me: m }, true); }
                } catch (x) {
                    freeBtn(b); const code = (x && x.code) || '';
                    err.textContent = code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? 'The Google window was closed. Try again.' : code === 'auth/popup-blocked' ? 'The browser blocked the Google window. Tap the button again.' :
                        code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed' ? 'Google sign-in is not switched on for this site yet.' : 'Could not sign in with Google. Check the internet and try again.';
                }
                break;
            }
            case 'newClass': go('tNewClass'); break;
            case 'openClass': go('tClass', { cid: b.dataset.c }); break;
            case 'tab': CL.tab = b.dataset.t; paintTab(VIEW.a.cid); break;
            case 'copy': try { await navigator.clipboard.writeText(b.dataset.t); toast('✓ Link copied. Send it to your group'); } catch (x) { modal('<h3 class="cr-h3">Copy this link</h3><input class="cr-in" readonly value="' + esc(b.dataset.t) + '" onfocus="this.select()"><div class="cr-row end"><button type="button" class="cr-btn" data-a="mclose">Close</button></div>'); } break;
            case 'share': try { await navigator.share({ title: (CL.m && CL.m.n) || 'LunaRise class', text: 'Join our class on LunaRise and do the homework with Luna: open the link and write your real name.', url: classLink(b.dataset.c) }); } catch (x) { } break;
            case 'compose': go('compose', { cid: b.dataset.c }); break;
            case 'idea': idea(b); break;
            case 'rmFile': CP.files.splice(+b.dataset.i, 1); paintFiles(); break;
            case 'rmSec': if (CP.pack) { CP.pack.secs.splice(+b.dataset.i, 1); $('cr-pv').innerHTML = CP.pack.secs.length ? previewHTML(CP.pack) : ''; } break;
            case 'publish': publish(b); break;
            case 'openHw': go('tHw', { cid: b.dataset.c, hid: b.dataset.h }); break;
            case 'openSt': go('tSt', { cid: b.dataset.c, uid: b.dataset.u }); break;
            case 'classReport': classReport(b, b.dataset.c); break;
            case 'preview': go('sPlay', { cid: b.dataset.c, hid: b.dataset.h, preview: 1 }); break;
            case 'delHw': if (b.dataset.sure) { try { await put('cls/' + b.dataset.c + '/hw/' + b.dataset.h, null); toast('Deleted'); back(); } catch (x) { toast('Could not delete'); } } else { b.dataset.sure = '1'; b.innerHTML = I('trash') + 'Tap again to delete'; } break;
            case 'kick': if (b.dataset.sure) { try { await put('cls/' + b.dataset.c + '/st/' + b.dataset.u, null); toast('Removed'); back(); } catch (x) { toast('Could not remove'); } } else { b.dataset.sure = '1'; b.innerHTML = I('trash') + 'Tap again to remove'; } break;
            case 'sOpen': go('sClass', { cid: b.dataset.c }); break;
            case 'play': go('sPlay', { cid: b.dataset.c, hid: b.dataset.h }); break;
            case 'begin': PL.t0 = Date.now(); paintSec(); break;
            case 'openFile': { busyBtn(b, 'Opening…'); const bl = await fileBlob(PL.cid, b.dataset.f).catch(() => null); freeBtn(b); if (bl) { const u = URL.createObjectURL(bl); if (/^image/.test(bl.type)) modal('<img class="cr-full" alt="" src="' + u + '"><div class="cr-row end"><button type="button" class="cr-btn" data-a="mclose">Close</button></div>'); else if (/^audio/.test(bl.type)) modal('<audio controls src="' + u + '" style="width:100%"></audio><div class="cr-row end"><button type="button" class="cr-btn" data-a="mclose">Close</button></div>'); else if (bl.type === 'application/pdf') window.open(u, '_blank', 'noopener'); else { const a = document.createElement('a'); a.href = u; a.download = bl.lrName || 'file'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } } else toast('Could not open the file'); break; }
            case 'secNext': { const x = PL.pk.secs[PL.i]; if (x.k === 'learn') secDone({ p: null }); else if (PL.pend) { const r = PL.pend; PL.pend = null; secDone(r); } else secDone({ p: null }); break; }
            case 'hear': { const x = PL.pk.secs[PL.i]; lunaSay((x.ti ? x.ti + '. ' : '') + x.body + (x.ex && x.ex.length ? ' For example: ' + x.ex.slice(0, 3).join(' ') : '')); break; }
            case 'words': {
                const x = PL.pk.secs[PL.i]; if (!window.LRDW) break;
                const sec = PL.i, cid = PL.cid, hid = PL.hid;
                LRDW.open({ id: 'cr_' + cid + '_' + hid, title: x.ti || PL.hw.ti, words: x.words, onPass: (r) => { if (PL.on && PL.cid === cid && PL.hid === hid && PL.i === sec) secDone({ p: r && r.pct != null ? r.pct : 100, m: 1 }); } });
                break;
            }
            case 'qpick': qAnswer(+b.dataset.i); break;
            case 'qnext': qNext(); break;
            case 'retakeFinal': { const x = PL.pk.secs[PL.i]; const Q = PL.Q; $('cr-q').innerHTML = ''; PL.finalOn = false; extraRound(Q, 'First a little practice on your mistakes, then the final test again.').then(() => { PL.Q.after = 'final'; }); break; }
            case 'fixNext': fixNext(); break;
            case 'bt': { const i = +b.dataset.i; if (PL.ba.indexOf(i) < 0) { PL.ba.push(i); buildAns(); } break; }
            case 'bu': PL.ba.splice(+b.dataset.k, 1); buildAns(); break;
            case 'bclear': PL.ba = []; buildAns(); break;
            case 'bcheck': buildCheck(); break;
            case 'aplay': aplay(b); break;
            case 'wcheck': wcheck(b); break;
            case 'wedit': { const t = $('cr-wt'); if (t) { t.focus(); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } break; }
            case 'wdone': { const r = PL.wbest || { p: 0 }; PL.wbest = null; PL.wtries = 0; secDone({ p: r.p, sc: r.sc, weak: r.weak }); break; }
            case 'rec': rec(b); break;
            case 'hearQ': { const x = PL.pk.secs[PL.i]; lunaSay(x.qs[PL.si]); break; }
            case 'spGrade': spGrade(b); break;
            case 'linkOpen': PL.linkOpened = 1; break;
            case 'linkSkip': secDone({ p: null, sc: 'No screenshot' }); break;
        }
    }
    function onSubmit(e) {
        const f = e.target; if (!EL || !EL.contains(f)) return; e.preventDefault();
        const k = f.dataset.f, btn = f.querySelector('button[type=submit]');
        if (k === 'tprof') saveProfile(f, btn);
        else if (k === 'newclass') createClass(f, btn);
        else if (k === 'compose') build(f, btn);
        else if (k === 'join') join(f, btn);
        else if (k === 'qgap') qAnswer(-1, ($('cr-gap') || {}).value || '');
        else if (k === 'fix') fixCheck(btn);
        else if (k === 'open') openCheck(f);
        else if (k === 'qs') qsCheck(f);
    }
    function onChange(e) {
        const t = e.target;
        if (t.id === 'cr-files') { addFiles(t.files); t.value = ''; }
        else if (t.id === 'cr-proof') { proof(t.files[0]); t.value = ''; }
        else if (t.name === 'k' && t.closest('form[data-f="compose"]')) { const wl = $('cr-wl'); if (wl) wl.classList.toggle('hl', t.value === 'words'); }
    }
    function onInput(e) { if (e.target.id === 'cr-wt') { wc(); try { PL.wr = e.target.value; } catch (x) { } } if (e.target.name === 'c' && e.target.classList.contains('code')) e.target.value = e.target.value.toUpperCase(); }
    D.addEventListener('paste', (e) => { const t = e.target; if (!EL || !t || !EL.contains(t) || !t.dataset || !t.dataset.nopaste) return; e.preventDefault(); PL.ps = (PL.ps || 0) + 1; toast('Pasting is turned off here: write it yourself 🙂'); }, true);
    D.addEventListener('drop', (e) => { const t = e.target; if (!EL || !t || !EL.contains(t) || !t.dataset || !t.dataset.nopaste) return; e.preventDefault(); }, true);
    async function saveProfile(f, btn) {
        const n = f.n.value.replace(/\s+/g, ' ').trim(), s = f.s.value.replace(/\s+/g, ' ').trim(); if (n.length < 2) { toast('Write your name'); return; }
        busyBtn(btn, 'Saving…');
        try { const m = me(); await put('tch/' + m.uid + '/p', { n: s_(n, 60), s: s_(s, 80), e: s_(m.email, 120), t: TS() }); const c = CR(); c.tch = { uid: m.uid, email: m.email, n, s }; c.role = 'teacher'; save(); NAV = []; go('tHome', {}, true); }
        catch (e) { freeBtn(btn); toast('Could not save. Check the internet'); }
    }
    async function createClass(f, btn) {
        const n = f.n.value.replace(/\s+/g, ' ').trim(), l = (f.querySelector('input[name="l"]:checked') || {}).value || 'B1'; if (n.length < 2) { toast('Write the class name'); return; }
        busyBtn(btn, 'Creating…');
        try {
            const t = CR().tch, cid = await newCode();
            await put('cls/' + cid + '/m', { o: DB.uid, n: s_(n, 60), l, tn: s_(t.n, 60), s: s_(t.s, 80), t: TS() });
            await put('tch/' + DB.uid + '/c/' + cid, { n: s_(n, 60), l, t: TS() });
            NAV.pop(); go('tClass', { cid, tab: 'st' }, false);
            setTimeout(() => modal('<span class="cr-ric big">' + I('check') + '</span><h3 class="cr-h2">Class created</h3><p class="cr-p">Send this link to your group. Students open it, write their real name and see your homework.</p><input class="cr-in" readonly value="' + esc(classLink(cid)) + '" onfocus="this.select()"><div class="cr-row end"><button type="button" class="cr-btn" data-a="copy" data-t="' + esc(classLink(cid)) + '">' + I('copy') + 'Copy</button><button type="button" class="cr-btn pri" data-a="mclose">Done</button></div>'), 200);
        } catch (e) { freeBtn(btn); toast('Could not create the class. Check the internet'); }
    }

    /* ---------- a class link opens the join screen ---------- */
    function fromLink() {
        let cid = ''; try { cid = (new URLSearchParams(location.search).get('class') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); } catch (e) { }
        if (!/^[A-Z2-9]{6}$/.test(cid)) return;
        const go2 = () => { const c = CR(); if (c.joined[cid]) { c.role = 'student'; save(); open('sClass', { cid }); } else open('sJoin', { cid }); };
        let tries = 0; const wait = () => { tries++; const busy = D.querySelector('#lr-open, .intro-on'); if (busy && tries < 20) return setTimeout(wait, 700); go2(); };
        setTimeout(wait, 1200);
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', fromLink); else fromLink();
    window.LRClass = { open: (v, a) => open(v, a), close, _pl: PL, _db: DB };
})();
