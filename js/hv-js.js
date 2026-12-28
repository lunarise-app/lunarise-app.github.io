/* ===== Heart voice for the games: every line the games say, recorded ahead in one voice =====
   Clips live at audio/hv/<2>/<key>.mp3, where key = cyrb53 of the line in lower case (the same function the recorder used).
   A line that was not recorded is split into sentences, then parts, then words and numbers that were.
   LRHV.speak(text|list, {start, end, rate}) -> Promise<boolean> (false: nothing recorded fits, use another voice)
   LRHV.bufs(text|list) -> Promise<ArrayBuffer[]|null> for games that play through Web Audio.
   LRHV.stop(), LRHV.pre(list), LRHV.on (voice on/off is kept by each game). */
(function () {
    'use strict';
    if (window.LRHV) return;
    const W = window;
    const norm = (t) => String(t == null ? '' : t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
    function cyrb53(s, seed) {
        let h1 = 0xdeadbeef ^ (seed || 0), h2 = 0x41c6ce57 ^ (seed || 0);
        for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return 4294967296 * (2097151 & h2) + (h1 >>> 0);
    }
    const key = (t) => cyrb53(norm(t)).toString(36);
    const url = (t) => { const k = key(t); return (/\/r\/\d+\//.test(location.pathname) ? '../../' : '') + 'audio/hv/' + k.slice(0, 2) + '/' + k + '.mp3'; };

    /* ---- fetching clips: memory cache, misses remembered, a few at a time ---- */
    const mem = new Map(), miss = new Set(), wait = new Map(); let act = 0; const Q = [];
    function pump() {
        while (act < 4 && Q.length) {
            const j = Q.shift(); act++;
            fetch(url(j.t)).then((r) => (r.ok && /audio|octet/.test(r.headers.get('content-type') || 'audio')) ? r.arrayBuffer() : null).catch(() => null)
                .then((b) => { act--; if (b && b.byteLength > 200) { mem.set(j.k, b); if (mem.size > 300) mem.delete(mem.keys().next().value); } else miss.add(j.k); wait.delete(j.k); j.res(b && b.byteLength > 200 ? b : null); pump(); });
        }
    }
    function clip(t, urgent) {
        const k = key(t);
        if (mem.has(k)) return Promise.resolve(mem.get(k));
        if (miss.has(k) || !norm(t)) return Promise.resolve(null);
        if (wait.has(k)) return wait.get(k);
        const p = new Promise((res) => { const j = { t, k, res }; if (urgent) Q.unshift(j); else Q.push(j); });
        wait.set(k, p); pump(); return p;
    }
    /* a line -> recorded pieces: the whole line, else its sentences, else its parts, else its words */
    async function pieces(t, depth) {
        t = String(t || '').trim(); if (!norm(t)) return [];
        const b = await clip(t, true); if (b) return [b];
        depth = depth || 0;
        const splits = [/(?<=[.!?])\s+/, /(?<=[,;:])\s+|\s+(?=[—–-]\s)/, /\s+/];
        for (let d = depth; d < splits.length; d++) {
            const ps = t.split(splits[d]).map((x) => x.trim()).filter(Boolean);
            if (ps.length < 2) continue;
            const out = [];
            for (const p of ps) {
                const q = d === 2 ? p.replace(/^[^\w']+|[^\w']+$/g, '') : p;
                if (!q) continue;
                const r = d === 2 ? ((await clip(q, true)) ? [mem.get(key(q))] : null) : await pieces(q, d + 1);
                if (!r || !r.length) return null;
                out.push(...r);
            }
            return out;
        }
        return null;
    }
    async function bufs(text) {
        const items = (Array.isArray(text) ? text : [text]).map((x) => String(x == null ? '' : x)).filter((x) => norm(x));
        if (!items.length) return null;
        const all = [];
        for (const it of items) { const r = await pieces(it); if (!r) return null; all.push(...r); }
        return all.length ? all : null;
    }

    /* ---- playing through one audio element (works on every phone) ---- */
    let tok = 0, au = null, url0 = '';
    function stop() { tok++; if (au) { try { au.onended = au.onerror = null; au.pause(); } catch (e) { } } if (url0) { try { URL.revokeObjectURL(url0); } catch (e) { } url0 = ''; } }
    async function speak(text, o) {
        o = o || {}; stop(); const my = tok;
        const list = await bufs(text);
        if (my !== tok) return true;
        if (!list) return false;
        if (!au) { au = new Audio(); au.preload = 'auto'; }
        let i = 0, started = false;
        return new Promise((res) => {
            const fin = () => { if (url0) { try { URL.revokeObjectURL(url0); } catch (e) { } url0 = ''; } if (o.end) try { o.end(); } catch (e) { } res(true); };
            const next = () => {
                if (my !== tok) return res(true);
                if (i >= list.length) return fin();
                if (url0) { try { URL.revokeObjectURL(url0); } catch (e) { } }
                url0 = URL.createObjectURL(new Blob([list[i++]], { type: 'audio/mpeg' }));
                au.src = url0; au.playbackRate = o.rate || 1; try { au.preservesPitch = true; } catch (e) { }
                au.onended = () => setTimeout(next, i < list.length ? 70 : 0);
                au.onerror = () => fin();
                const p = au.play();
                if (!started) { started = true; if (o.start) try { o.start(); } catch (e) { } }
                if (p && p.catch) p.catch(() => { if (my === tok) fin(); });
            };
            next();
        });
    }
    function pre(list) { (Array.isArray(list) ? list : [list]).slice(0, 40).forEach((t) => { if (t) clip(String(t), false); }); }

    W.LRHV = { speak, bufs, stop, pre, key, url, norm, get busy() { return !!(au && !au.paused && !au.ended); } };
})();
